import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import { EXAM_FOCUSES, INDIAN_LANGUAGES, SUBJECTS } from '../data/directoryCatalog';
import {
  LocalDoubtRecord,
  generateLocalId,
  getDoubts,
  saveDoubts,
} from '../lib/localStore';
import { buildGuidesUrl, WebsiteLink } from '../lib/router';
import { AdSlot } from './AdSlot';
import { Breadcrumbs } from './Breadcrumbs';

interface DoubtResolution {
  directAnswer: string;
  stepByStepExplanation: string[];
  keyTakeaway: string;
  relatedTopics: string[];
  practiceQuestion: {
    question: string;
    answer: string;
  };
}

interface DoubtsViewProps {
  studentName: string;
  onUpdateStudentName?: (name: string) => void;
  defaultLanguage?: string;
}

export const DoubtsView: React.FC<DoubtsViewProps> = ({
  studentName,
  onUpdateStudentName,
  defaultLanguage = 'English',
}) => {
  const [title, setTitle] = useState('');
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState<string>('Indian History');
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState<string>(defaultLanguage);
  const [examFocus, setExamFocus] = useState<string>('UPSC / State PSC');

  const [solvingAi, setSolvingAi] = useState(false);
  const [aiResult, setAiResult] = useState<DoubtResolution | null>(null);
  const [showPracticeAns, setShowPracticeAns] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [doubts, setDoubts] = useState<LocalDoubtRecord[]>(() => getDoubts());
  const [filterQuery, setFilterQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('All');

  const [expandedDoubtId, setExpandedDoubtId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const handleSolveWithAi = async () => {
    setErrorMsg(null);
    setStatusNotice(null);
    if (question.trim().length < 6) {
      setErrorMsg('Please write your academic question (at least 6 characters).');
      return;
    }
    setSolvingAi(true);
    setShowPracticeAns(false);
    try {
      const res = await fetch('/api/ai/solve-doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          subject,
          topic: topic.trim(),
          language,
          examFocus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not resolve doubt.');
      }
      setAiResult(data as DoubtResolution);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'AI explanation failed.');
    } finally {
      setSolvingAi(false);
    }
  };

  const handlePublishDoubt = () => {
    setErrorMsg(null);
    setStatusNotice(null);
    const cleanTitle = (title.trim() || question.trim().slice(0, 80)).slice(0, 180);
    if (cleanTitle.length < 4 || question.trim().length < 6) {
      setErrorMsg('Please provide both a short title (min 4 chars) and your full question.');
      return;
    }

    const aiSummaryText = aiResult
      ? `${aiResult.directAnswer}\n\nKey Takeaway: ${aiResult.keyTakeaway}`
      : '';

    const newDoubt: LocalDoubtRecord = {
      id: generateLocalId('doubt'),
      title: cleanTitle,
      question: question.trim().slice(0, 3000),
      subject: subject.slice(0, 80),
      topic: topic.trim().slice(0, 120),
      language: language.slice(0, 50),
      examFocus: examFocus.slice(0, 80),
      aiSummary: aiSummaryText.slice(0, 6000),
      status: 'open',
      authorName: (studentName || 'Student').slice(0, 60),
      replies: [],
      createdAtMs: Date.now(),
    };

    const next = [newDoubt, ...doubts];
    setDoubts(next);
    saveDoubts(next);
    setTitle('');
    setQuestion('');
    setTopic('');
    setAiResult(null);
    setExpandedDoubtId(newDoubt.id);
    setStatusNotice('Your doubt has been posted to the Student Doubt Forum.');
  };

  const handleToggleDoubt = (doubtId: string) => {
    if (expandedDoubtId === doubtId) {
      setExpandedDoubtId(null);
      return;
    }
    setExpandedDoubtId(doubtId);
    setReplyDraft('');
  };

  const handlePostReply = (doubtId: string) => {
    const clean = replyDraft.trim();
    if (clean.length < 2) return;
    const next = doubts.map((d) =>
      d.id === doubtId
        ? {
            ...d,
            replies: [
              ...d.replies,
              {
                id: generateLocalId('reply'),
                authorName: (studentName || 'Student').slice(0, 60),
                body: clean.slice(0, 2500),
                createdAtMs: Date.now(),
              },
            ],
          }
        : d,
    );
    setDoubts(next);
    saveDoubts(next);
    setReplyDraft('');
  };

  const handleMarkResolved = (doubtId: string) => {
    const next = doubts.map((d) =>
      d.id === doubtId ? { ...d, status: 'resolved' as const } : d,
    );
    setDoubts(next);
    saveDoubts(next);
  };

  const filteredDoubts = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return doubts.filter((d) => {
      if (filterSubject !== 'All' && d.subject !== filterSubject) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.question.toLowerCase().includes(q) ||
        d.topic.toLowerCase().includes(q) ||
        d.language.toLowerCase().includes(q)
      );
    });
  }, [doubts, filterQuery, filterSubject]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Academic Doubt Forum' },
        ]}
      />
      <div className="border-b border-[#DCE4F0] pb-6">
        <p className="text-xs font-semibold text-[#1D4ED8]">
          Free Multilingual AI Tutor &amp; Q&amp;A Forum
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#111C35]">
          Ask Academic Doubts Across Every Subject &amp; Language
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52607A]">
          Ask questions on Indian History, World GK, Mathematics, Science, or Social Science
          in any Indian language. Get instant step-by-step explanations or save questions to your board.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Ask Doubt Composer */}
        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
            <h2 className="text-base font-semibold text-[#111C35]">
              Ask a New Doubt
            </h2>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
              >
                {errorMsg}
              </div>
            )}
            {statusNotice && (
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                {statusNotice}
              </div>
            )}

            <div className="mt-4 space-y-3.5">
              {onUpdateStudentName && (
                <div>
                  <label className="block text-xs font-medium text-[#334155]">
                    Your Name (Shown on Forum Posts)
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => onUpdateStudentName(e.target.value)}
                    placeholder="e.g., Ananya Verma"
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#334155]">
                  Short Doubt Headline
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Difference between Strait of Hormuz and Bab-el-Mandeb?"
                  className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#334155]">
                    Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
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
                    Answer Language
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
                  >
                    {INDIAN_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label} ({l.nativeName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#334155]">
                    Topic / Chapter (Optional)
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., World Straits, Optics"
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155]">
                    Exam Focus
                  </label>
                  <select
                    value={examFocus}
                    onChange={(e) => setExamFocus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
                  >
                    {EXAM_FOCUSES.map((ex) => (
                      <option key={ex} value={ex}>
                        {ex}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155]">
                  Your Question (Write in any language)
                </label>
                <textarea
                  rows={4}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Explain your exact doubt, formula step, or historical confusion..."
                  className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] p-3 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void handleSolveWithAi()}
                  disabled={solvingAi}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:bg-blue-300 whitespace-nowrap"
                >
                  {solvingAi ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Solving...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Get AI Explanation
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handlePublishDoubt}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-4 py-2.5 text-sm font-medium text-[#111C35] hover:bg-[#E7EEF8] whitespace-nowrap"
                >
                  Post to Forum
                </button>
              </div>
            </div>
          </div>

          {/* Instant AI Tutor Output */}
          {aiResult && (
            <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
              <p className="text-xs font-semibold text-[#1D4ED8]">
                AI Tutor Explanation · {language}
              </p>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#111C35]">
                {aiResult.directAnswer}
              </p>

              <ol className="mt-4 space-y-2 border-t border-[#E6ECF5] pt-4 text-sm text-[#334155]">
                {aiResult.stepByStepExplanation.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs tabular-nums font-semibold text-[#1D4ED8]">
                      {idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-4 rounded-lg bg-[#EEF3FA] p-3.5 text-xs leading-relaxed text-[#334155]">
                <strong className="text-[#111C35]">Key Takeaway:</strong>{' '}
                {aiResult.keyTakeaway}
              </div>

              {aiResult.practiceQuestion?.question && (
                <div className="mt-4 border-t border-[#E6ECF5] pt-4">
                  <p className="text-xs font-semibold text-[#111C35]">
                    Quick Check: {aiResult.practiceQuestion.question}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowPracticeAns((s) => !s)}
                    className="mt-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    {showPracticeAns ? 'Hide Answer' : 'Reveal Answer'}
                  </button>
                  {showPracticeAns && (
                    <p className="mt-1.5 text-xs text-emerald-800">
                      {aiResult.practiceQuestion.answer}
                    </p>
                  )}
                </div>
              )}

              {aiResult.relatedTopics.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6ECF5] pt-3 text-xs">
                  <span className="text-[#52607A]">Explore next:</span>
                  {aiResult.relatedTopics.map((rt) => (
                    <WebsiteLink
                      key={rt}
                      href={buildGuidesUrl({ query: rt })}
                      className="font-medium text-[#1D4ED8] hover:underline"
                    >
                      {rt}
                    </WebsiteLink>
                  ))}
                </div>
              )}
            </div>
          )}

          <AdSlot variant="sidebar" placementName="Doubt Tutor Sidebar" />
        </section>

        {/* Right: Community Doubt Board */}
        <section className="lg:col-span-7">
          <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#DCE4F0] bg-white p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Search student doubts by topic or language..."
                className="w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] py-2 pl-9 pr-3 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
            >
              <option value="All">All Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {filteredDoubts.length === 0 ? (
            <div className="rounded-xl border border-[#DCE4F0] bg-white p-10 text-center">
              <MessageSquare className="mx-auto h-9 w-9 text-[#93C5FD]" />
              <h3 className="mt-3 text-base font-semibold text-[#111C35]">
                No doubts posted matching this filter yet
              </h3>
              <p className="mt-1.5 text-sm text-[#52607A]">
                Ask a question using the composer on the left.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDoubts.map((doubt) => {
                const isExpanded = expandedDoubtId === doubt.id;
                return (
                  <article
                    key={doubt.id}
                    className="rounded-xl border border-[#DCE4F0] bg-white p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52607A]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#1D4ED8]">{doubt.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>{doubt.language}</span>
                        <span aria-hidden="true">·</span>
                        <span>{doubt.examFocus}</span>
                        <span aria-hidden="true">·</span>
                        <span>Asked by {doubt.authorName}</span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          doubt.status === 'resolved'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {doubt.status === 'resolved' && (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {doubt.status === 'resolved' ? 'Resolved' : 'Open Doubt'}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold text-[#111C35]">
                      <button
                        type="button"
                        onClick={() => handleToggleDoubt(doubt.id)}
                        className="text-left hover:text-[#1D4ED8]"
                      >
                        {doubt.title}
                      </button>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                      {doubt.question}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E6ECF5] pt-3 text-xs">
                      <span className="font-mono tabular-nums text-[#52607A]">
                        {doubt.replies.length} peer replies
                      </span>
                      <div className="flex items-center gap-4">
                        {doubt.status !== 'resolved' && (
                          <button
                            type="button"
                            onClick={() => handleMarkResolved(doubt.id)}
                            className="font-semibold text-[#0D9488] hover:underline"
                          >
                            Mark Resolved
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleDoubt(doubt.id)}
                          className="font-semibold text-[#1D4ED8] hover:underline"
                        >
                          {isExpanded ? 'Hide Discussion' : 'View Answers & Reply'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 space-y-4 border-t border-[#DCE4F0] pt-4">
                        {doubt.aiSummary && (
                          <div className="rounded-lg border border-[#DCE4F0] bg-[#EEF3FA] p-4 text-xs leading-relaxed text-[#334155]">
                            <p className="font-semibold text-[#111C35]">
                              Saved AI Tutor Note:
                            </p>
                            <p className="mt-1 whitespace-pre-line">{doubt.aiSummary}</p>
                          </div>
                        )}

                        <div className="space-y-2.5">
                          {doubt.replies.length === 0 ? (
                            <p className="text-xs text-[#52607A]">
                              No replies yet. Add a solution or memory tip below.
                            </p>
                          ) : (
                            doubt.replies.map((r) => (
                              <div
                                key={r.id}
                                className="rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] p-3 text-sm"
                              >
                                <p className="text-xs font-semibold text-[#1D4ED8]">
                                  {r.authorName}
                                </p>
                                <p className="mt-1 text-[#111C35]">{r.body}</p>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="Write a helpful explanation..."
                            className="flex-1 rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handlePostReply(doubt.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                          >
                            <Send className="h-3.5 w-3.5" />
                            Reply
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          <AdSlot
            variant="infeed"
            placementName="Doubt Forum Feed"
            className="mt-8"
          />
        </section>
      </div>
    </div>
  );
};
