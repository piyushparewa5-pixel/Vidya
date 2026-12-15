import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  analyzeStudyDocument,
  generateUniqueExamTest,
  solveStudentDoubt,
} from './server/geminiService.ts';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  deleteSessionToken,
  getRedirectUri,
  getSessionEntry,
  isAllowedRequestOrigin,
  renderOAuthCallbackHtml,
  saveSessionToken,
} from './server/oauthHelpers.ts';

dotenv.config();

const NOTION_AUTHORIZE_URL = 'https://api.notion.com/v1/oauth/authorize';
const NOTION_TOKEN_URL = 'https://api.notion.com/v1/oauth/token';
const NOTION_API_VERSION = '2022-06-28';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '25mb' }));
app.use(cookieParser());

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

// --- AI Study Studio & Doubt Solver Endpoints ---

app.post('/api/ai/analyze-document', async (req, res) => {
  try {
    const body = req.body as {
      title?: unknown;
      subject?: unknown;
      language?: unknown;
      examFocus?: unknown;
      textContent?: unknown;
      pdfBase64?: unknown;
    };

    const subject = typeof body.subject === 'string' && body.subject.trim()
      ? body.subject.trim().slice(0, 100)
      : 'General Studies';
    const language = typeof body.language === 'string' && body.language.trim()
      ? body.language.trim().slice(0, 60)
      : 'English';
    const examFocus = typeof body.examFocus === 'string' && body.examFocus.trim()
      ? body.examFocus.trim().slice(0, 80)
      : 'UPSC / State PSC';
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 160) : undefined;
    const textContent = typeof body.textContent === 'string' ? body.textContent.trim() : undefined;
    const pdfBase64 = typeof body.pdfBase64 === 'string' ? body.pdfBase64.trim() : undefined;

    if (!textContent && !pdfBase64) {
      res.status(400).json({ error: 'Please upload a PDF file or enter study notes text to analyze.' });
      return;
    }

    if (pdfBase64 && pdfBase64.length > 20 * 1024 * 1024) {
      res.status(400).json({ error: 'PDF exceeds the 15 MB processing limit.' });
      return;
    }

    const result = await analyzeStudyDocument({
      title,
      subject,
      language,
      examFocus,
      textContent,
      pdfBase64,
    });

    res.json(result);
  } catch (err) {
    console.error('Analyze document error:', err);
    const message = err instanceof Error ? err.message : 'Failed to analyze document with Gemini AI.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/solve-doubt', async (req, res) => {
  try {
    const body = req.body as {
      question?: unknown;
      subject?: unknown;
      topic?: unknown;
      language?: unknown;
      examFocus?: unknown;
    };

    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (question.length < 6 || question.length > 3000) {
      res.status(400).json({ error: 'Please enter a clear academic question between 6 and 3,000 characters.' });
      return;
    }

    const subject = typeof body.subject === 'string' && body.subject.trim()
      ? body.subject.trim().slice(0, 100)
      : 'General Studies';
    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 120) : '';
    const language = typeof body.language === 'string' && body.language.trim()
      ? body.language.trim().slice(0, 60)
      : 'English';
    const examFocus = typeof body.examFocus === 'string' && body.examFocus.trim()
      ? body.examFocus.trim().slice(0, 80)
      : 'Board & Competitive Exams';

    const result = await solveStudentDoubt({
      question,
      subject,
      topic,
      language,
      examFocus,
    });

    res.json(result);
  } catch (err) {
    console.error('Solve doubt error:', err);
    const message = err instanceof Error ? err.message : 'Failed to generate doubt explanation.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/generate-exam-test', async (req, res) => {
  try {
    const body = req.body as {
      examName?: unknown;
      examTier?: unknown;
      subjectFocus?: unknown;
      language?: unknown;
      questionCount?: unknown;
      difficulty?: unknown;
      excludeStems?: unknown;
    };

    const examName =
      typeof body.examName === 'string' && body.examName.trim()
        ? body.examName.trim().slice(0, 120)
        : 'UPSC Civil Services (Prelims GS)';
    const examTier = body.examTier === 'state' ? 'state' : 'central';
    const subjectFocus =
      typeof body.subjectFocus === 'string' && body.subjectFocus.trim()
        ? body.subjectFocus.trim().slice(0, 100)
        : 'Mixed Full Paper';
    const language =
      typeof body.language === 'string' && body.language.trim()
        ? body.language.trim().slice(0, 50)
        : 'English';
    const rawCount = typeof body.questionCount === 'number' ? body.questionCount : 10;
    const questionCount = [5, 10, 15].includes(rawCount) ? rawCount : 10;
    const difficulty =
      body.difficulty === 'High Difficulty' ? 'High Difficulty' : 'Standard Exam';
    const excludeStems = Array.isArray(body.excludeStems)
      ? body.excludeStems
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .slice(0, 40)
      : [];

    const nonceSeed = crypto.randomUUID();
    const randomIntSeed = crypto.randomInt(1000, 2_000_000_000);

    const testResult = await generateUniqueExamTest({
      examName,
      examTier,
      subjectFocus,
      language,
      questionCount,
      difficulty,
      nonceSeed,
      randomIntSeed,
      excludeStems,
    });

    res.json(testResult);
  } catch (err) {
    console.error('Generate exam test error:', err);
    const message =
      err instanceof Error ? err.message : 'Failed to generate unique AI mock test.';
    res.status(500).json({ error: message });
  }
});

// --- Notion 3P OAuth 2.0 Endpoints ---

app.get('/api/notion/auth/url', (_req, res) => {
  const clientId = process.env['NOTION_CLIENT_ID'];
  if (!clientId) {
    res.status(500).json({
      error: 'NOTION_CLIENT_ID is not configured in AI Studio Settings > Secrets.',
    });
    return;
  }

  const { state, nonce } = createOAuthState();
  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    owner: 'user',
    redirect_uri: getRedirectUri('/auth/callback'),
    state,
  });

  res.json({ url: `${NOTION_AUTHORIZE_URL}?${params.toString()}` });
});

app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  if (error || !code || !consumeOAuthState(state, stateNonce)) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, error || 'Invalid or expired OAuth state'));
    return;
  }

  const clientId = process.env['NOTION_CLIENT_ID'] || '';
  const clientSecret = process.env['NOTION_CLIENT_SECRET'] || '';
  if (!clientId || !clientSecret) {
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Notion credentials are not configured on the server.'));
    return;
  }

  try {
    const basicCreds = Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64');
    const tokenResp = await fetch(NOTION_TOKEN_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicCreds}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        code,
        redirect_uri: getRedirectUri('/auth/callback'),
      }),
    });

    const tokenData = (await tokenResp.json()) as {
      access_token?: string;
      workspace_name?: string;
      workspace_icon?: string | null;
      error?: string;
      error_description?: string;
    };

    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'Notion token exchange failed');
    }

    const sessionId = crypto.randomBytes(32).toString('hex');
    saveSessionToken(
      sessionId,
      tokenData.access_token,
      tokenData.workspace_name || 'Connected Notion Workspace',
      tokenData.workspace_icon,
    );

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true));
  } catch (err) {
    console.error('Notion callback error:', err);
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Notion token exchange failed'));
  }
});

app.get('/api/notion/status', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSessionEntry(sid);
  const configured = Boolean(process.env['NOTION_CLIENT_ID'] && process.env['NOTION_CLIENT_SECRET']);
  res.json({
    connected: Boolean(session),
    workspaceName: session?.workspaceName ?? null,
    configured,
  });
});

app.post('/api/notion/logout', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  deleteSessionToken(sid);
  res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
  res.json({ ok: true });
});

app.post('/api/notion/pages', async (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSessionEntry(sid);
  if (!session) {
    res.status(401).json({ error: 'Not connected to Notion.' });
    return;
  }

  try {
    const searchResp = await fetch('https://api.notion.com/v1/search', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'Notion-Version': NOTION_API_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        filter: { value: 'page', property: 'object' },
        page_size: 20,
      }),
    });

    const data = (await searchResp.json()) as {
      results?: Array<{
        id: string;
        url?: string;
        properties?: Record<string, { type?: string; title?: Array<{ plain_text?: string }> }>;
      }>;
      message?: string;
    };

    if (!searchResp.ok) {
      res.status(searchResp.status).json({ error: data.message || 'Failed to fetch Notion pages.' });
      return;
    }

    const pages = (data.results ?? []).map((p) => {
      let pageTitle = 'Untitled Page';
      if (p.properties) {
        for (const prop of Object.values(p.properties)) {
          if (prop.type === 'title' && Array.isArray(prop.title) && prop.title.length > 0) {
            pageTitle = prop.title.map((t) => t.plain_text || '').join('') || 'Untitled Page';
            break;
          }
        }
      }
      return { id: p.id, title: pageTitle, url: p.url || '' };
    });

    res.json({ pages });
  } catch (err) {
    console.error('Notion pages search error:', err);
    res.status(500).json({ error: 'Failed to search Notion pages.' });
  }
});

app.post('/api/notion/export', async (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSessionEntry(sid);
  if (!session) {
    res.status(401).json({ error: 'Please connect Notion before exporting.' });
    return;
  }

  const body = req.body as {
    parentPageId?: unknown;
    title?: unknown;
    subject?: unknown;
    language?: unknown;
    summary?: unknown;
    keyPoints?: unknown;
    flashcards?: unknown;
    mcqs?: unknown;
  };

  const parentPageId = typeof body.parentPageId === 'string' ? body.parentPageId.trim() : '';
  if (!parentPageId || !/^[a-zA-Z0-9-]+$/.test(parentPageId)) {
    res.status(400).json({ error: 'Please select a valid Notion parent page.' });
    return;
  }

  const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim().slice(0, 180) : 'VidyaKosh Study Notes';
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 80) : 'General';
  const language = typeof body.language === 'string' ? body.language.trim().slice(0, 60) : 'English';
  const summary = typeof body.summary === 'string' ? body.summary.slice(0, 1900) : '';
  const keyPoints = Array.isArray(body.keyPoints)
    ? body.keyPoints.filter((k): k is string => typeof k === 'string').slice(0, 15)
    : [];
  const flashcards = Array.isArray(body.flashcards)
    ? body.flashcards.slice(0, 15) as Array<{ front?: string; back?: string }>
    : [];
  const mcqs = Array.isArray(body.mcqs)
    ? body.mcqs.slice(0, 10) as Array<{ question?: string; options?: string[]; correctIndex?: number; explanation?: string }>
    : [];

  const children: Array<Record<string, unknown>> = [
    {
      object: 'block',
      type: 'callout',
      callout: {
        rich_text: [
          {
            type: 'text',
            text: { content: `Subject: ${subject} · Language: ${language} · Exported from VidyaKosh` },
          },
        ],
      },
    },
    {
      object: 'block',
      type: 'heading_2',
      heading_2: { rich_text: [{ type: 'text', text: { content: 'Executive Summary' } }] },
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: { rich_text: [{ type: 'text', text: { content: summary || 'No summary provided.' } }] },
    },
  ];

  if (keyPoints.length > 0) {
    children.push({
      object: 'block',
      type: 'heading_2',
      heading_2: { rich_text: [{ type: 'text', text: { content: 'Key Concepts & Exam Facts' } }] },
    });
    for (const kp of keyPoints) {
      children.push({
        object: 'block',
        type: 'bulleted_list_item',
        bulleted_list_item: { rich_text: [{ type: 'text', text: { content: kp.slice(0, 1900) } }] },
      });
    }
  }

  if (flashcards.length > 0) {
    children.push({
      object: 'block',
      type: 'heading_2',
      heading_2: { rich_text: [{ type: 'text', text: { content: 'Active Recall Flashcards' } }] },
    });
    for (const fc of flashcards) {
      children.push({
        object: 'block',
        type: 'toggle',
        toggle: {
          rich_text: [{ type: 'text', text: { content: String(fc.front || '').slice(0, 1800) } }],
          children: [
            {
              object: 'block',
              type: 'paragraph',
              paragraph: {
                rich_text: [{ type: 'text', text: { content: String(fc.back || '').slice(0, 1800) } }],
              },
            },
          ],
        },
      });
    }
  }

  if (mcqs.length > 0) {
    children.push({
      object: 'block',
      type: 'heading_2',
      heading_2: { rich_text: [{ type: 'text', text: { content: 'Practice MCQs' } }] },
    });
    for (const [idx, q] of mcqs.entries()) {
      const opts = Array.isArray(q.options) ? q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('   ') : '';
      const ansLetter = typeof q.correctIndex === 'number' ? String.fromCharCode(65 + q.correctIndex) : 'A';
      children.push({
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [
            {
              type: 'text',
              text: {
                content: `Q${idx + 1}. ${String(q.question || '')}\n${opts}\nAnswer: ${ansLetter} — ${String(q.explanation || '')}`.slice(0, 1900),
              },
            },
          ],
        },
      });
    }
  }

  try {
    const createResp = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'Notion-Version': NOTION_API_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        parent: { page_id: parentPageId },
        properties: {
          title: {
            title: [{ text: { content: title } }],
          },
        },
        children: children.slice(0, 95),
      }),
    });

    const created = (await createResp.json()) as { id?: string; url?: string; message?: string };
    if (!createResp.ok || !created.id) {
      res.status(createResp.status).json({ error: created.message || 'Failed to create Notion page.' });
      return;
    }

    res.json({ id: created.id, url: created.url });
  } catch (err) {
    console.error('Notion export error:', err);
    res.status(500).json({ error: 'Failed to export study pack to Notion.' });
  }
});

// --- Vite Middleware / Static Production Serving ---

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
