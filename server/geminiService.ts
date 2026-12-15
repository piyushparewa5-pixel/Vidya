import { GoogleGenAI } from '@google/genai';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export interface GeneratedFlashcard {
  front: string;
  back: string;
  difficulty: 'Core' | 'Intermediate' | 'Exam Crucial';
}

export interface GeneratedMcq {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyPackResult {
  title: string;
  summary: string;
  keyPoints: string[];
  examTips: string[];
  flashcards: GeneratedFlashcard[];
  mcqs: GeneratedMcq[];
}

export interface DoubtResolutionResult {
  directAnswer: string;
  stepByStepExplanation: string[];
  keyTakeaway: string;
  relatedTopics: string[];
  practiceQuestion: {
    question: string;
    answer: string;
  };
}

export async function analyzeStudyDocument(params: {
  title?: string;
  subject: string;
  language: string;
  examFocus: string;
  textContent?: string;
  pdfBase64?: string;
}): Promise<StudyPackResult> {
  const ai = getGeminiClient();

  const promptText = [
    `Analyze the provided study material for an Indian student preparing for ${params.examFocus} in the subject "${params.subject}".`,
    `Write ALL outputs (title, summary, keyPoints, examTips, flashcards, mcqs, and explanations) strictly in "${params.language}" (using authentic, natural academic terminology in that language's script; if English, use clear academic English).`,
    params.title ? `Document title hint: ${params.title}` : '',
    `Requirements:`,
    `1. Create a concise, structured executive summary (2-3 crisp paragraphs).`,
    `2. Extract 6 to 8 high-yield key points / facts / formulas / historical timelines.`,
    `3. Provide 3 practical exam-taking tips specific to ${params.examFocus}.`,
    `4. Create 8 active-recall flashcards with difficulty ("Core", "Intermediate", or "Exam Crucial").`,
    `5. Create 5 conceptual and exam-grade multiple-choice questions (each with exactly 4 options, 0-based correctIndex, and a clear explanation).`,
  ]
    .filter(Boolean)
    .join('\n');

  const inputBlocks: Array<
    | { type: 'document'; mime_type: string; data: string }
    | { type: 'text'; text: string }
  > = [];

  if (params.pdfBase64) {
    inputBlocks.push({
      type: 'document',
      mime_type: 'application/pdf',
      data: params.pdfBase64,
    });
  }

  const combinedText = params.textContent
    ? `${promptText}\n\nStudy Material Text:\n${params.textContent.slice(0, 80000)}`
    : promptText;

  inputBlocks.push({
    type: 'text',
    text: combinedText,
  });

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: inputBlocks,
    system_instruction:
      'You are an expert pan-Indian academic educator and curriculum designer specializing in NCERT, UPSC, JEE, NEET, SSC, State PSC, and World Knowledge exams across all Indian languages. Always respond with accurate, exam-verified educational content matching the requested JSON schema.',
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          summary: { type: 'string' },
          keyPoints: {
            type: 'array',
            items: { type: 'string' },
          },
          examTips: {
            type: 'array',
            items: { type: 'string' },
          },
          flashcards: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                front: { type: 'string' },
                back: { type: 'string' },
                difficulty: {
                  type: 'string',
                  enum: ['Core', 'Intermediate', 'Exam Crucial'],
                },
              },
              required: ['front', 'back', 'difficulty'],
            },
          },
          mcqs: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                options: {
                  type: 'array',
                  items: { type: 'string' },
                },
                correctIndex: { type: 'integer' },
                explanation: { type: 'string' },
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
        required: ['title', 'summary', 'keyPoints', 'examTips', 'flashcards', 'mcqs'],
      },
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error('The AI service returned an empty study pack. Please try again.');
  }
  const parsed = JSON.parse(raw) as StudyPackResult;
  return {
    title: parsed.title || params.title || `${params.subject} Study Pack`,
    summary: parsed.summary || '',
    keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints.slice(0, 12) : [],
    examTips: Array.isArray(parsed.examTips) ? parsed.examTips.slice(0, 5) : [],
    flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards.slice(0, 12) : [],
    mcqs: Array.isArray(parsed.mcqs)
      ? parsed.mcqs.slice(0, 10).map((q) => ({
          question: q.question,
          options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
          correctIndex: typeof q.correctIndex === 'number' ? Math.min(Math.max(0, q.correctIndex), 3) : 0,
          explanation: q.explanation || '',
        }))
      : [],
  };
}

export async function solveStudentDoubt(params: {
  question: string;
  subject: string;
  topic: string;
  language: string;
  examFocus: string;
}): Promise<DoubtResolutionResult> {
  const ai = getGeminiClient();

  const prompt = [
    `A student preparing for ${params.examFocus} has a doubt in "${params.subject}"${params.topic ? ` (Topic: ${params.topic})` : ''}.`,
    `Student's question: ${params.question}`,
    `Respond completely in "${params.language}" with clear, accurate, step-by-step pedagogical reasoning suitable for Indian board and competitive exams.`,
  ].join('\n\n');

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: prompt,
    system_instruction:
      'You are an experienced Indian academic tutor helping students resolve conceptual doubts across Indian History, Mathematics, Science, Social Science, World Knowledge (GK), and Computer Science in any Indian language. Be accurate, clear, and concise.',
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          directAnswer: { type: 'string' },
          stepByStepExplanation: {
            type: 'array',
            items: { type: 'string' },
          },
          keyTakeaway: { type: 'string' },
          relatedTopics: {
            type: 'array',
            items: { type: 'string' },
          },
          practiceQuestion: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              answer: { type: 'string' },
            },
            required: ['question', 'answer'],
          },
        },
        required: [
          'directAnswer',
          'stepByStepExplanation',
          'keyTakeaway',
          'relatedTopics',
          'practiceQuestion',
        ],
      },
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error('The AI tutor returned an empty response. Please try again.');
  }
  return JSON.parse(raw) as DoubtResolutionResult;
}

export interface GeneratedExamQuestion {
  question: string;
  topicTag: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Core' | 'Moderate' | 'Exam Hard';
}

export interface GeneratedExamTestResult {
  testTitle: string;
  examPatternNote: string;
  questions: GeneratedExamQuestion[];
}

export async function generateUniqueExamTest(params: {
  examName: string;
  examTier: 'central' | 'state';
  subjectFocus: string;
  language: string;
  questionCount: number;
  difficulty: string;
  nonceSeed: string;
  randomIntSeed: number;
  excludeStems: string[];
}): Promise<GeneratedExamTestResult> {
  const ai = getGeminiClient();

  const exclusionBlock =
    params.excludeStems.length > 0
      ? `\nCRITICAL UNIQUENESS RULE: Do NOT repeat or closely paraphrase any of these previously asked questions:\n${params.excludeStems
          .slice(0, 35)
          .map((s, i) => `${i + 1}. ${s.slice(0, 140)}`)
          .join('\n')}`
      : '';

  const examStyleHint =
    params.examName.includes('UPSC')
      ? 'Use authentic UPSC Prelims Civil Services style including multi-statement ("Consider the following statements..."), match-the-pairs, and conceptual traps.'
      : params.examName.includes('NEET')
        ? 'Use authentic NTA NEET-UG NCERT Class 11 & 12 medical entrance style with exact biological terms, chemical mechanisms, and physics numericals.'
        : params.examName.includes('JEE')
          ? 'Use authentic NTA JEE Main/Advanced analytical problem-solving style with crisp mathematical expressions, physics equations, and organic/physical chemistry.'
          : params.examTier === 'state'
            ? 'Use authentic Indian State PSC Prelims style combining General Studies, Indian History, Science, Polity, World GK, and regional context.'
            : 'Use authentic Indian Central Government / University entrance style (SSC CGL, RRB, CUET, NDA/CDS) balancing World Knowledge, Indian History, Math, Science, and Polity.';

  const prompt = [
    `Generate a brand-new, unique mock test paper of exactly ${params.questionCount} multiple-choice questions for "${params.examName}" (${params.examTier.toUpperCase()} level exam).`,
    `Subject focus: "${params.subjectFocus}". Difficulty: "${params.difficulty}".`,
    `Output Language: Write EVERY field (testTitle, examPatternNote, question, topicTag, options, explanation) strictly in "${params.language}".`,
    `Unique Test Generation Token: ${params.nonceSeed} (Seed #${params.randomIntSeed}). Create completely fresh angles, sub-topics, numerical values, and historical/scientific scenarios.`,
    examStyleHint,
    exclusionBlock,
  ]
    .filter(Boolean)
    .join('\n\n');

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: prompt,
    system_instruction:
      'You are a senior Indian competitive examination paper setter (UPSC, NTA NEET/JEE, SSC, and State PSC boards). Every generated test must be 100% original, factually accurate, free of duplicate questions, and written cleanly in the requested Indian language.',
    generation_config: {
      seed: params.randomIntSeed,
    },
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          testTitle: { type: 'string' },
          examPatternNote: { type: 'string' },
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                topicTag: { type: 'string' },
                options: {
                  type: 'array',
                  items: { type: 'string' },
                },
                correctIndex: { type: 'integer' },
                explanation: { type: 'string' },
                difficulty: {
                  type: 'string',
                  enum: ['Core', 'Moderate', 'Exam Hard'],
                },
              },
              required: [
                'question',
                'topicTag',
                'options',
                'correctIndex',
                'explanation',
                'difficulty',
              ],
            },
          },
        },
        required: ['testTitle', 'examPatternNote', 'questions'],
      },
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error('The AI exam generator returned an empty test paper. Please retry.');
  }
  const parsed = JSON.parse(raw) as GeneratedExamTestResult;
  return {
    testTitle: parsed.testTitle || `${params.examName} Mock Test`,
    examPatternNote: parsed.examPatternNote || '',
    questions: Array.isArray(parsed.questions)
      ? parsed.questions.slice(0, params.questionCount).map((q) => ({
          question: q.question,
          topicTag: q.topicTag || params.subjectFocus,
          options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
          correctIndex:
            typeof q.correctIndex === 'number'
              ? Math.min(Math.max(0, q.correctIndex), 3)
              : 0,
          explanation: q.explanation || '',
          difficulty:
            q.difficulty === 'Core' || q.difficulty === 'Exam Hard'
              ? q.difficulty
              : 'Moderate',
        }))
      : [],
  };
}

