import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Loader2,
  Printer,
  RotateCw,
  Save,
  Sparkles,
  Upload,
} from 'lucide-react';
import { EXAM_FOCUSES, INDIAN_LANGUAGES, SUBJECTS } from '../data/directoryCatalog';
import {
  ExportableStudyPack,
  buildStudyPackMarkdown,
  downloadTextFile,
  exportFlashcardsCsv,
} from '../lib/exportUtils';
import { generateLocalId, saveStudyNote } from '../lib/localStore';
import { AdSlot } from './AdSlot';
import { Breadcrumbs } from './Breadcrumbs';

interface PdfStudioViewProps {
  studentName: string;
  onUpdateStudentName?: (name: string) => void;
  defaultLanguage?: string;
  initialPack: ExportableStudyPack | null;
}

interface NotionPageItem {
  id: string;
  title: string;
  url: string;
}

type InputSourceMode = 'upload' | 'paste';
type OutputViewMode = 'summary' | 'flashcards' | 'quiz';

export const PdfStudioView: React.FC<PdfStudioViewProps> = ({
  studentName,
  onUpdateStudentName,
  defaultLanguage = 'English',
  initialPack,
}) => {
  const [sourceMode, setSourceMode] = useState<InputSourceMode>('upload');
  const [outputMode, setOutputViewMode] = useState<OutputViewMode>('summary');

  const [docTitle, setDocTitle] = useState('');
  const [subject, setSubject] = useState<string>('Indian History');
  const [language, setLanguage] = useState<string>(defaultLanguage);
  const [examFocus, setExamFocus] = useState<string>('UPSC / State PSC');
  const [pastedText, setPastedText] = useState('');

  const [selectedPdfName, setSelectedPdfName] = useState<string | null>(null);
  const [selectedPdfBase64, setSelectedPdfBase64] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [studyPack, setStudyPack] = useState<ExportableStudyPack | null>(initialPack);

  // Flashcards & Quiz state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // Notion OAuth & Export State
  const [notionConnected, setNotionConnected] = useState(false);
  const [notionWorkspace, setNotionWorkspace] = useState<string | null>(null);
  const [notionConfigured, setNotionConfigured] = useState(true);
  const [notionConnecting, setNotionConnecting] = useState(false);
  const [notionPages, setNotionPages] = useState<NotionPageItem[]>([]);
  const [selectedNotionPageId, setSelectedNotionPageId] = useState('');
  const [loadingNotionPages, setLoadingNotionPages] = useState(false);
  const [exportingNotion, setExportingNotion] = useState(false);
  const [notionError, setNotionError] = useState<string | null>(null);
  const [notionExportUrl, setNotionExportUrl] = useState<string | null>(null);

  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialPack) {
      setStudyPack(initialPack);
      setDocTitle(initialPack.title);
      setSubject(initialPack.subject);
      setLanguage(initialPack.language);
      setExamFocus(initialPack.examFocus);
      setPastedText(initialPack.summary);
      setCardIndex(0);
      setCardFlipped(false);
      setMasteredCards({});
      setQuizAnswers({});
    }
  }, [initialPack]);

  const checkNotionStatus = async () => {
    try {
      const res = await fetch('/api/notion/status', { credentials: 'include' });
      if (res.ok) {
        const data = (await res.json()) as {
          connected: boolean;
          workspaceName: string | null;
          configured: boolean;
        };
        setNotionConnected(data.connected);
        setNotionWorkspace(data.workspaceName);
        setNotionConfigured(data.configured);
      }
    } catch {
      // Ignore transient status error
    }
  };

  useEffect(() => {
    void checkNotionStatus();
  }, []);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!popupRef.current || event.source !== popupRef.current) return;
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setNotionConnecting(false);
        setNotionError(null);
        void checkNotionStatus();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setNotionConnecting(false);
        setNotionError(event.data.error || 'Notion connection failed.');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      if (file.size > 15 * 1024 * 1024) {
        setErrorMsg('Please select a PDF file smaller than 15 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        setSelectedPdfName(file.name);
        setSelectedPdfBase64(base64);
        if (!docTitle) setDocTitle(file.name.replace(/\.pdf$/i, ''));
      };
      reader.readAsDataURL(file);
    } else if (
      file.type.startsWith('text/') ||
      file.name.toLowerCase().endsWith('.md') ||
      file.name.toLowerCase().endsWith('.txt')
    ) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        setPastedText(text);
        setSelectedPdfName(file.name);
        setSelectedPdfBase64(null);
        if (!docTitle) setDocTitle(file.name.replace(/\.(txt|md)$/i, ''));
      };
      reader.readAsText(file);
    } else {
      setErrorMsg('Supported files: PDF (.pdf), Markdown (.md), or Plain Text (.txt).');
    }
  };

  const runAiGeneration = async (payload: {
    title?: string;
    pdfBase64?: string;
    textContent?: string;
  }) => {
    setIsGenerating(true);
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/ai/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: payload.title || docTitle || undefined,
          subject,
          language,
          examFocus,
          pdfBase64: payload.pdfBase64,
          textContent: payload.textContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate study pack.');
      }
      const generated: ExportableStudyPack = {
        title: data.title,
        subject,
        topic: payload.title || subject,
        language,
        examFocus,
        summary: data.summary,
        keyPoints: data.keyPoints || [],
        examTips: data.examTips || [],
        flashcards: data.flashcards || [],
        mcqs: data.mcqs || [],
      };
      setStudyPack(generated);
      setDocTitle(generated.title);
      setCardIndex(0);
      setCardFlipped(false);
      setMasteredCards({});
      setQuizAnswers({});
      setOutputViewMode('summary');
      setStatusNotice(
        `Generated summary, ${generated.flashcards.length} flashcards, and ${generated.mcqs.length} MCQs in ${language}.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateFromCurrentInput = () => {
    if (selectedPdfBase64) {
      void runAiGeneration({
        title: docTitle || selectedPdfName || undefined,
        pdfBase64: selectedPdfBase64,
        textContent: pastedText || undefined,
      });
      return;
    }
    if (pastedText.trim().length >= 20) {
      void runAiGeneration({
        title: docTitle || undefined,
        textContent: pastedText.trim(),
      });
      return;
    }
    setErrorMsg('Upload a PDF/text file or paste at least 20 characters of lecture notes first.');
  };

  const handleSaveLocally = (visibility: 'private' | 'public') => {
    if (!studyPack) return;
    setErrorMsg(null);
    saveStudyNote({
      id: generateLocalId('note'),
      title: studyPack.title.slice(0, 180),
      subject: studyPack.subject.slice(0, 80),
      topic: (studyPack.topic || studyPack.subject).slice(0, 140),
      language: studyPack.language.slice(0, 50),
      examFocus: studyPack.examFocus.slice(0, 80),
      summary: studyPack.summary.slice(0, 8000),
      keyPoints: studyPack.keyPoints.slice(0, 15),
      examTips: studyPack.examTips.slice(0, 8),
      flashcards: studyPack.flashcards.slice(0, 15).map((f) => ({
        front: f.front,
        back: f.back,
        difficulty:
          f.difficulty === 'Intermediate' || f.difficulty === 'Exam Crucial'
            ? f.difficulty
            : 'Core',
      })),
      mcqs: studyPack.mcqs.slice(0, 12),
      visibility,
      authorName: studentName || 'Student Contributor',
      createdAtMs: Date.now(),
    });
    setStatusNotice(
      visibility === 'public'
        ? 'Published to your Student Directory cleanly at zero cost.'
        : 'Saved privately to your browser library.',
    );
  };

  const handleConnectNotion = async () => {
    setNotionError(null);
    setNotionConnecting(true);
    try {
      const resp = await fetch('/api/notion/auth/url', { credentials: 'include' });
      const data = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !data.url) {
        throw new Error(data.error || 'Could not initialize Notion connection.');
      }
      const popup = window.open(data.url, 'notion_oauth_popup', 'width=600,height=700');
      if (!popup) {
        setNotionConnecting(false);
        setNotionError('Please allow popups for this site to connect Notion.');
        return;
      }
      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setNotionConnecting(false);
        await checkNotionStatus();
      }, 500);
    } catch (err) {
      setNotionConnecting(false);
      setNotionError(err instanceof Error ? err.message : 'Notion connection failed.');
    }
  };

  const handleLoadNotionPages = async () => {
    setLoadingNotionPages(true);
    setNotionError(null);
    try {
      const resp = await fetch('/api/notion/pages', {
        method: 'POST',
        credentials: 'include',
      });
      const data = (await resp.json()) as { pages?: NotionPageItem[]; error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to load Notion pages.');
      }
      setNotionPages(data.pages ?? []);
      if (data.pages && data.pages.length > 0 && !selectedNotionPageId) {
        setSelectedNotionPageId(data.pages[0].id);
      }
    } catch (err) {
      setNotionError(err instanceof Error ? err.message : 'Failed to fetch Notion pages.');
    } finally {
      setLoadingNotionPages(false);
    }
  };

  const handleExportToNotion = async () => {
    if (!studyPack || !selectedNotionPageId) return;
    setExportingNotion(true);
    setNotionError(null);
    setNotionExportUrl(null);
    try {
      const resp = await fetch('/api/notion/export', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentPageId: selectedNotionPageId,
          ...studyPack,
        }),
      });
      const data = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to export to Notion.');
      }
      setNotionExportUrl(data.url || null);
      setStatusNotice('Study pack exported as a new Notion page.');
    } catch (err) {
      setNotionError(err instanceof Error ? err.message : 'Export to Notion failed.');
    } finally {
      setExportingNotion(false);
    }
  };

  const handleDisconnectNotion = async () => {
    await fetch('/api/notion/logout', { method: 'POST', credentials: 'include' });
    setNotionConnected(false);
    setNotionWorkspace(null);
    setNotionPages([]);
    setSelectedNotionPageId('');
  };

  const quizScore = studyPack
    ? studyPack.mcqs.reduce(
        (acc, q, idx) => (quizAnswers[idx] === q.correctIndex ? acc + 1 : acc),
        0,
      )
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'AI PDF & Note Studio' },
        ]}
      />
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE4F0] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            100% Free Multilingual PDF Note Maker · Local-First Study Workspace
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#111C35]">
            AI PDF &amp; Lecture Note Studio
          </h1>
        </div>
        {studyPack && (
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${studyPack.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'notes'}.md`,
                  buildStudyPackMarkdown(studyPack),
                  'text/markdown;charset=utf-8',
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2 text-xs font-medium text-[#111C35] hover:bg-[#EEF3FA] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Markdown
            </button>
            <button
              type="button"
              onClick={() =>
                exportFlashcardsCsv(studyPack.title, studyPack.subject, studyPack.flashcards)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2 text-xs font-medium text-[#111C35] hover:bg-[#EEF3FA] whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5 text-[#0D9488]" />
              Anki CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2 text-xs font-medium text-[#111C35] hover:bg-[#EEF3FA] whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5 text-[#52607A]" />
              Print / PDF
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Input & Integrations Column */}
        <section className="space-y-6 lg:col-span-4 no-print">
          <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#EEF3FA] p-1">
              <button
                type="button"
                onClick={() => setSourceMode('upload')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  sourceMode === 'upload'
                    ? 'bg-white text-[#1D4ED8] shadow-xs font-semibold'
                    : 'text-[#52607A] hover:text-[#111C35]'
                }`}
              >
                Upload PDF / File
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('paste')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  sourceMode === 'paste'
                    ? 'bg-white text-[#1D4ED8] shadow-xs font-semibold'
                    : 'text-[#52607A] hover:text-[#111C35]'
                }`}
              >
                Paste Notes
              </button>
            </div>

            {/* Target Subject, Language, Exam */}
            <div className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#334155]">
                  Note Title (Optional)
                </label>
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g., Mauryan Administration Chapter 4"
                  className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>

              {onUpdateStudentName && (
                <div>
                  <label className="block text-xs font-medium text-[#334155]">
                    Contributor Name (For Saved Notes)
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => onUpdateStudentName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div>
                  <label className="block text-xs font-medium text-[#334155]">
                    Output Language (Across India)
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {INDIAN_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label} — {lang.nativeName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155]">
                    Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155]">
                    Exam Focus
                  </label>
                  <select
                    value={examFocus}
                    onChange={(e) => setExamFocus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {EXAM_FOCUSES.map((ex) => (
                      <option key={ex} value={ex}>
                        {ex}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {sourceMode === 'upload' && (
              <div className="mt-5">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#C7D4EA] bg-[#F4F7FB] px-4 py-7 text-center transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF]/60">
                  <Upload className="h-6 w-6 text-[#1D4ED8]" />
                  <span className="mt-2 text-sm font-medium text-[#111C35]">
                    {selectedPdfName ? selectedPdfName : 'Choose PDF, TXT, or MD file'}
                  </span>
                  <span className="mt-1 text-xs text-[#52607A]">
                    Up to 15 MB · Scanned &amp; regional-script PDFs supported
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleGenerateFromCurrentInput}
                  disabled={isGenerating}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:bg-blue-300"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing Document...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Notes, Flashcards &amp; MCQs
                    </>
                  )}
                </button>
              </div>
            )}

            {sourceMode === 'paste' && (
              <div className="mt-5">
                <label className="block text-xs font-medium text-[#334155]">
                  Paste Chapter Text or Lecture Transcript
                </label>
                <textarea
                  rows={7}
                  value={pastedText}
                  onChange={(e) => {
                    setPastedText(e.target.value);
                    setSelectedPdfBase64(null);
                  }}
                  placeholder="Paste textbook paragraphs, NCERT notes, or world GK articles in any language..."
                  className="mt-1.5 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] p-3 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleGenerateFromCurrentInput}
                  disabled={isGenerating}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:bg-blue-300"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating in {language}...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Study Pack
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Notion Integration Card */}
          <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#111C35]">
              Notion Workspace Sync (Optional)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#52607A]">
              Export summaries, toggleable flashcards, and MCQ quizzes directly into a Notion page.
            </p>

            {!notionConnected ? (
              <div className="mt-4 space-y-3">
                <button
                  type="button"
                  onClick={handleConnectNotion}
                  disabled={notionConnecting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#C7D4EA] bg-white px-4 py-2 text-xs font-semibold text-[#111C35] hover:bg-[#F4F7FB] disabled:opacity-60"
                >
                  {notionConnecting ? 'Waiting for Notion...' : 'Connect Notion Workspace'}
                </button>
                {!notionConfigured && (
                  <p className="text-[11px] leading-relaxed text-[#52607A]">
                    To enable live Notion OAuth, configure <code className="font-mono">NOTION_CLIENT_ID</code> and{' '}
                    <code className="font-mono">NOTION_CLIENT_SECRET</code> in environment secrets.
                  </p>
                )}
                {notionError && (
                  <p role="alert" className="text-xs text-red-600">
                    {notionError}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-emerald-700">
                    Connected: {notionWorkspace}
                  </span>
                  <button
                    type="button"
                    onClick={handleDisconnectNotion}
                    className="text-[#52607A] hover:text-[#111C35] hover:underline"
                  >
                    Disconnect
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleLoadNotionPages}
                  disabled={loadingNotionPages}
                  className="w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-1.5 text-xs font-medium text-[#111C35] hover:bg-[#EEF3FA]"
                >
                  {loadingNotionPages ? 'Loading pages...' : 'Load Notion Target Pages'}
                </button>

                {notionPages.length > 0 && (
                  <select
                    value={selectedNotionPageId}
                    onChange={(e) => setSelectedNotionPageId(e.target.value)}
                    className="w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-xs text-[#111C35]"
                  >
                    {notionPages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                )}

                {studyPack && selectedNotionPageId && (
                  <button
                    type="button"
                    onClick={handleExportToNotion}
                    disabled={exportingNotion}
                    className="w-full rounded-lg bg-[#1D4ED8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
                  >
                    {exportingNotion ? 'Exporting...' : 'Export Current Pack to Notion'}
                  </button>
                )}

                {notionExportUrl && (
                  <p className="text-xs text-emerald-700">
                    Page created in Notion ({notionExportUrl}).
                  </p>
                )}
                {notionError && <p className="text-xs text-red-600">{notionError}</p>}
              </div>
            )}
          </div>

          <AdSlot variant="sidebar" placementName="PDF Studio Sidebar" />
        </section>

        {/* Right Interactive Study Pack Stage */}
        <section className="lg:col-span-8">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-800"
            >
              {errorMsg}
            </div>
          )}
          {statusNotice && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-900">
              {statusNotice}
            </div>
          )}

          {!studyPack ? (
            <div className="flex min-h-[520px] flex-col items-center justify-center rounded-xl border border-[#DCE4F0] bg-white p-10 text-center">
              <FileText className="h-11 w-11 text-[#93C5FD]" />
              <h2 className="mt-4 font-display text-2xl font-semibold text-[#111C35]">
                Ready to transform your PDF or notes
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#52607A]">
                Upload a textbook chapter PDF or paste notes on the left. Choose any Indian language
                and generate structured summaries, active-recall flashcards, and exam MCQs—100% free.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-[#DCE4F0] bg-white">
              {/* Studio Output Header & Persistence Actions */}
              <div className="border-b border-[#DCE4F0] p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#52607A]">
                      <span className="font-semibold text-[#1D4ED8]">{studyPack.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{studyPack.language}</span>
                      <span aria-hidden="true">·</span>
                      <span>{studyPack.examFocus}</span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-semibold text-[#111C35]">
                      {studyPack.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 no-print">
                    <button
                      type="button"
                      onClick={() => handleSaveLocally('private')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-3 py-1.5 text-xs font-medium text-[#111C35] hover:bg-[#EEF3FA] whitespace-nowrap shrink-0"
                    >
                      <Save className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      Save to Browser
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveLocally('public')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F766E] whitespace-nowrap shrink-0"
                    >
                      Add to Directory
                    </button>
                  </div>
                </div>

                {/* Output Mode Switcher */}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-[#E6ECF5] pt-4 no-print">
                  <button
                    type="button"
                    onClick={() => setOutputViewMode('summary')}
                    className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      outputMode === 'summary'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#EEF3FA] text-[#334155] hover:text-[#111C35]'
                    }`}
                  >
                    Notes &amp; Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutputViewMode('flashcards')}
                    className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      outputMode === 'flashcards'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#EEF3FA] text-[#334155] hover:text-[#111C35]'
                    }`}
                  >
                    Flashcards ({studyPack.flashcards.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutputViewMode('quiz')}
                    className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      outputMode === 'quiz'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#EEF3FA] text-[#334155] hover:text-[#111C35]'
                    }`}
                  >
                    MCQ Quiz ({studyPack.mcqs.length})
                  </button>
                </div>
              </div>

              {/* Output Body */}
              <div className="p-6 sm:p-8">
                {outputMode === 'summary' && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-sm font-semibold text-[#111C35]">
                        Executive Summary
                      </h3>
                      <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.7] text-[#334155]">
                        {studyPack.summary}
                      </p>
                    </div>

                    {studyPack.keyPoints.length > 0 && (
                      <div className="border-t border-[#DCE4F0] pt-6">
                        <h3 className="text-sm font-semibold text-[#111C35]">
                          High-Yield Key Concepts &amp; Facts
                        </h3>
                        <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#334155]">
                          {studyPack.keyPoints.map((kp, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <span className="mt-0.5 font-mono text-xs tabular-nums font-semibold text-[#1D4ED8]">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {studyPack.examTips.length > 0 && (
                      <div className="rounded-xl border border-[#DCE4F0] bg-[#EEF3FA] p-5">
                        <h3 className="text-sm font-semibold text-[#111C35]">
                          Exam Revision Pointers ({studyPack.examFocus})
                        </h3>
                        <ul className="mt-2.5 space-y-2 text-sm text-[#334155]">
                          {studyPack.examTips.map((tip, idx) => (
                            <li key={idx}>• {tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {outputMode === 'flashcards' && (
                  <div>
                    {studyPack.flashcards.length === 0 ? (
                      <p className="text-sm text-[#52607A]">No flashcards generated.</p>
                    ) : (
                      <div className="mx-auto max-w-xl">
                        <div className="mb-4 flex items-center justify-between text-xs text-[#52607A]">
                          <span className="font-mono tabular-nums">
                            Card {cardIndex + 1} of {studyPack.flashcards.length}
                          </span>
                          <span className="font-mono tabular-nums">
                            Mastered: {Object.values(masteredCards).filter(Boolean).length} /{' '}
                            {studyPack.flashcards.length}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setCardFlipped((f) => !f)}
                          className={`flex min-h-[240px] w-full flex-col justify-between rounded-xl border p-8 text-left transition-colors ${
                            cardFlipped
                              ? 'border-[#0D9488] bg-[#F0FDFA]'
                              : 'border-[#DCE4F0] bg-[#F4F7FB] hover:border-[#1D4ED8]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs text-[#52607A]">
                            <span>{cardFlipped ? 'Answer' : 'Prompt'}</span>
                            <span>{studyPack.flashcards[cardIndex]?.difficulty}</span>
                          </div>
                          <p className="my-6 font-display text-xl font-medium leading-relaxed text-[#111C35]">
                            {cardFlipped
                              ? studyPack.flashcards[cardIndex]?.back
                              : studyPack.flashcards[cardIndex]?.front}
                          </p>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                            <RotateCw className="h-3.5 w-3.5" />
                            Click card to flip
                          </span>
                        </button>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setCardIndex((i) => Math.max(0, i - 1));
                                setCardFlipped(false);
                              }}
                              disabled={cardIndex === 0}
                              className="rounded-lg border border-[#DCE4F0] bg-white px-4 py-2 text-xs font-medium text-[#111C35] disabled:opacity-40"
                            >
                              Previous
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCardIndex((i) =>
                                  Math.min(studyPack.flashcards.length - 1, i + 1),
                                );
                                setCardFlipped(false);
                              }}
                              disabled={cardIndex >= studyPack.flashcards.length - 1}
                              className="rounded-lg border border-[#DCE4F0] bg-white px-4 py-2 text-xs font-medium text-[#111C35] disabled:opacity-40"
                            >
                              Next
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setMasteredCards((prev) => ({
                                ...prev,
                                [cardIndex]: !prev[cardIndex],
                              }))
                            }
                            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                              masteredCards[cardIndex]
                                ? 'bg-[#0D9488] text-white'
                                : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                            }`}
                          >
                            {masteredCards[cardIndex] ? 'Mastered ✓' : 'Mark as Mastered'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {outputMode === 'quiz' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-[#DCE4F0] pb-4">
                      <span className="text-sm font-medium text-[#334155]">
                        Interactive Practice Check
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#111C35]">
                        Score: {quizScore} / {studyPack.mcqs.length}
                      </span>
                    </div>

                    {studyPack.mcqs.map((q, qIdx) => {
                      const chosen = quizAnswers[qIdx];
                      const answered = chosen !== undefined;
                      return (
                        <div
                          key={qIdx}
                          className="rounded-xl border border-[#DCE4F0] bg-[#F8FAFF] p-5"
                        >
                          <p className="text-sm font-semibold text-[#111C35]">
                            <span className="mr-2 font-mono tabular-nums text-[#1D4ED8]">
                              Q{qIdx + 1}.
                            </span>
                            {q.question}
                          </p>
                          <div className="mt-3 space-y-2">
                            {q.options.map((opt, oIdx) => {
                              const isCorrect = q.correctIndex === oIdx;
                              const isChosen = chosen === oIdx;
                              let cls =
                                'border-[#DCE4F0] bg-white text-[#111C35] hover:border-[#93C5FD]';
                              if (answered) {
                                if (isCorrect) {
                                  cls =
                                    'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                                } else if (isChosen) {
                                  cls = 'border-red-500 bg-red-50 text-red-950';
                                }
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() =>
                                    setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                  }
                                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm ${cls}`}
                                >
                                  <span>
                                    <span className="mr-2 font-mono text-xs text-[#52607A]">
                                      {String.fromCharCode(65 + oIdx)}.
                                    </span>
                                    {opt}
                                  </span>
                                  {answered && isCorrect && (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                      <CheckCircle2 className="h-4 w-4" />
                                      Correct
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          {answered && (
                            <p className="mt-3 text-xs leading-relaxed text-[#52607A]">
                              <strong className="text-[#111C35]">Explanation:</strong>{' '}
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      <AdSlot
        variant="leaderboard"
        placementName="PDF Studio Bottom Leaderboard"
        className="mt-10"
      />
    </div>
  );
};
