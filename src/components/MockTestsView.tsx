import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Flag,
  IndianRupee,
  Loader2,
  Lock,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { INDIAN_LANGUAGES } from '../data/directoryCatalog';
import {
  ALL_EXAMS,
  CENTRAL_EXAMS,
  CENTRAL_MONTHLY_PRICE_INR,
  CURATED_CENTRAL_QUESTIONS,
  ExamDefinition,
  FREE_TRIAL_LIMIT,
  SINGLE_TEST_PRICE_INR,
  STATE_EXAMS,
  STATE_MONTHLY_PRICE_INR,
} from '../data/examCatalog';
import { downloadTextFile } from '../lib/exportUtils';
import {
  LocalExamAccountState,
  LocalExamAttempt,
  clearExamAttempts,
  generateLocalId,
  getExamAccountState,
  getExamAttempts,
  recordExamAttempt,
  saveExamAccountState,
} from '../lib/localStore';
import { AdSlot } from './AdSlot';
import { Breadcrumbs } from './Breadcrumbs';

interface GeneratedQuestion {
  question: string;
  topicTag: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Core' | 'Moderate' | 'Exam Hard';
}

interface ActiveTestSession {
  testTitle: string;
  examPatternNote: string;
  exam: ExamDefinition;
  subjectFocus: string;
  language: string;
  questions: GeneratedQuestion[];
}

interface MockTestsViewProps {
  defaultLanguage?: string;
}

const SEEN_STEMS_KEY = 'vidyakosh_seen_question_stems_v1';

export const MockTestsView: React.FC<MockTestsViewProps> = ({
  defaultLanguage = 'English',
}) => {
  const [subView, setSubView] = useState<'arena' | 'bank'>('arena');
  const [tierFilter, setTierFilter] = useState<'all' | 'central' | 'state'>('all');
  const [selectedExamId, setSelectedExamId] = useState<string>(CENTRAL_EXAMS[0].id);
  const [subjectFocus, setSubjectFocus] = useState<string>(CENTRAL_EXAMS[0].subjects[0]);
  const [language, setLanguage] = useState<string>(defaultLanguage);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<'Standard Exam' | 'High Difficulty'>(
    'Standard Exam',
  );

  const [account, setAccount] = useState<LocalExamAccountState>(() =>
    getExamAccountState(),
  );
  const [attempts, setAttempts] = useState<LocalExamAttempt[]>(() => getExamAttempts());
  const [seenStems, setSeenStems] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEEN_STEMS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 40) : [];
    } catch {
      return [];
    }
  });

  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  // Active exam session state
  const [activeTest, setActiveTest] = useState<ActiveTestSession | null>(null);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [testSubmitted, setTestSubmitted] = useState(false);

  // Plan Upgrade Modal
  const [showPlanModal, setShowPlanModal] = useState(false);

  // Curated question bank filter
  const [bankExamFilter, setBankExamFilter] = useState<string>('all');
  const [bankAnswers, setBankAnswers] = useState<Record<string, number>>({});

  const selectedExam = useMemo(
    () => ALL_EXAMS.find((e) => e.id === selectedExamId) ?? CENTRAL_EXAMS[0],
    [selectedExamId],
  );

  const handleSelectExam = (exam: ExamDefinition) => {
    setSelectedExamId(exam.id);
    setSubjectFocus(exam.subjects[0]);
  };

  // Active exam countdown timer
  useEffect(() => {
    if (!activeTest || testSubmitted || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTest, testSubmitted, secondsLeft]);

  useEffect(() => {
    if (activeTest && !testSubmitted && secondsLeft === 0) {
      handleSubmitTest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, activeTest, testSubmitted]);

  const nowMs = Date.now();
  const hasActiveCentralPass =
    account.activePlan === 'central_monthly' && account.planExpiresAtMs > nowMs;
  const hasActiveStatePass =
    (account.activePlan === 'state_monthly' || account.activePlan === 'central_monthly') &&
    account.planExpiresAtMs > nowMs;

  const freeTestsRemaining = Math.max(0, FREE_TRIAL_LIMIT - account.freeTestsUsed);

  const canTakeSelectedExam = (): {
    allowed: boolean;
    source: 'free' | 'central_monthly' | 'state_monthly' | 'single_credit' | 'blocked';
  } => {
    if (freeTestsRemaining > 0) return { allowed: true, source: 'free' };
    if (selectedExam.tier === 'central' && hasActiveCentralPass) {
      return { allowed: true, source: 'central_monthly' };
    }
    if (selectedExam.tier === 'state' && hasActiveStatePass) {
      return { allowed: true, source: 'state_monthly' };
    }
    if (account.singleTestCredits > 0) {
      return { allowed: true, source: 'single_credit' };
    }
    return { allowed: false, source: 'blocked' };
  };

  const handleStartTest = async () => {
    setErrorMsg(null);
    setNoticeMsg(null);

    const entitlement = canTakeSelectedExam();
    if (!entitlement.allowed) {
      setShowPlanModal(true);
      return;
    }

    setGenerating(true);
    try {
      const excludeList = [
        ...attempts.flatMap((a) => a.questionStems),
        ...seenStems,
      ].slice(0, 35);

      const res = await fetch('/api/ai/generate-exam-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examName: selectedExam.name,
          examTier: selectedExam.tier,
          subjectFocus,
          language,
          questionCount,
          difficulty,
          excludeStems: excludeList,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate mock test.');
      }

      const generatedQuestions: GeneratedQuestion[] = Array.isArray(data.questions)
        ? data.questions
        : [];
      if (generatedQuestions.length === 0) {
        throw new Error('No questions were generated. Please try again.');
      }

      // Deduct test usage cleanly in browser localStorage
      const nextAccount: LocalExamAccountState = {
        ...account,
        freeTestsUsed:
          entitlement.source === 'free'
            ? Math.min(FREE_TRIAL_LIMIT, account.freeTestsUsed + 1)
            : account.freeTestsUsed,
        singleTestCredits:
          entitlement.source === 'single_credit'
            ? Math.max(0, account.singleTestCredits - 1)
            : account.singleTestCredits,
        totalTestsTaken: account.totalTestsTaken + 1,
      };
      setAccount(nextAccount);
      saveExamAccountState(nextAccount);

      const newStems = generatedQuestions.map((q) => q.question.slice(0, 140));
      const updatedStems = [...newStems, ...seenStems].slice(0, 40);
      setSeenStems(updatedStems);
      try {
        localStorage.setItem(SEEN_STEMS_KEY, JSON.stringify(updatedStems));
      } catch {
        // Ignore storage failure
      }

      setActiveTest({
        testTitle: data.testTitle || `${selectedExam.shortName} Mock Test`,
        examPatternNote: data.examPatternNote || '',
        exam: selectedExam,
        subjectFocus,
        language,
        questions: generatedQuestions,
      });
      setCurrentQIdx(0);
      setAnswers({});
      setFlagged({});
      setTestSubmitted(false);
      setSecondsLeft(
        Math.round((selectedExam.minutesPer10Q * generatedQuestions.length) / 10) * 60,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Test generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const computeResults = (session: ActiveTestSession) => {
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    session.questions.forEach((q, idx) => {
      const chosen = answers[idx];
      if (chosen === undefined) {
        skippedCount += 1;
      } else if (chosen === q.correctIndex) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
    });
    const rawScore =
      correctCount * session.exam.positiveMark - wrongCount * session.exam.negativeMark;
    const netScore = Math.round(rawScore * 100) / 100;
    const maxScore = Math.round(session.questions.length * session.exam.positiveMark * 100) / 100;
    return { correctCount, wrongCount, skippedCount, netScore, maxScore };
  };

  const handleSubmitTest = () => {
    if (!activeTest || testSubmitted) return;
    setTestSubmitted(true);
    const stats = computeResults(activeTest);

    const attempt: LocalExamAttempt = {
      id: generateLocalId('attempt'),
      examName: activeTest.exam.name,
      examTier: activeTest.exam.tier,
      subjectFocus: activeTest.subjectFocus,
      language: activeTest.language,
      totalQuestions: activeTest.questions.length,
      correctCount: stats.correctCount,
      wrongCount: stats.wrongCount,
      netScore: stats.netScore,
      maxScore: stats.maxScore,
      questionStems: activeTest.questions.map((q) => q.question.slice(0, 140)).slice(0, 20),
      createdAtMs: Date.now(),
    };
    const nextAttempts = recordExamAttempt(attempt);
    setAttempts(nextAttempts);
  };

  const handleActivatePlan = (planType: 'single' | 'state_monthly' | 'central_monthly') => {
    setErrorMsg(null);
    const thirtyDaysMs = Date.now() + 30 * 24 * 60 * 60 * 1000;
    const next: LocalExamAccountState = {
      ...account,
      singleTestCredits:
        planType === 'single'
          ? account.singleTestCredits + 1
          : account.singleTestCredits,
      activePlan:
        planType === 'central_monthly'
          ? 'central_monthly'
          : planType === 'state_monthly' && account.activePlan !== 'central_monthly'
            ? 'state_monthly'
            : account.activePlan,
      planExpiresAtMs:
        planType === 'central_monthly' || planType === 'state_monthly'
          ? thirtyDaysMs
          : account.planExpiresAtMs,
    };

    saveExamAccountState(next);
    setAccount(next);
    setShowPlanModal(false);
    setNoticeMsg(
      planType === 'single'
        ? '₹10 Single Test Credit added to your browser pass.'
        : planType === 'state_monthly'
          ? '₹150/month State Exams Pass activated for 30 days.'
          : '₹200/month Central Exams Pass (UPSC, NEET, JEE + State) activated for 30 days.',
    );
  };

  const handleClearHistory = () => {
    clearExamAttempts();
    setAttempts([]);
    setNoticeMsg('Attempt history cleared.');
  };

  const handleExportActiveTest = () => {
    if (!activeTest) return;
    const stats = computeResults(activeTest);
    const lines = [
      `# ${activeTest.testTitle}`,
      `Exam: ${activeTest.exam.name} · Subject: ${activeTest.subjectFocus} · Language: ${activeTest.language}`,
      testSubmitted
        ? `Score: ${stats.netScore} / ${stats.maxScore} (${stats.correctCount} Correct, ${stats.wrongCount} Wrong)`
        : '',
      '',
      ...activeTest.questions.flatMap((q, i) => [
        `## Q${i + 1}. ${q.question}`,
        ...q.options.map((o, oi) => `- ${String.fromCharCode(65 + oi)}) ${o}`),
        `> **Correct Answer:** ${String.fromCharCode(65 + q.correctIndex)} — ${q.explanation}`,
        '',
      ]),
    ];
    downloadTextFile(
      `${activeTest.exam.id}-ai-test.md`,
      lines.join('\n'),
      'text/markdown;charset=utf-8',
    );
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const visibleExams = useMemo(() => {
    if (tierFilter === 'central') return CENTRAL_EXAMS;
    if (tierFilter === 'state') return STATE_EXAMS;
    return ALL_EXAMS;
  }, [tierFilter]);

  const filteredBankQuestions = useMemo(() => {
    if (bankExamFilter === 'all') return CURATED_CENTRAL_QUESTIONS;
    return CURATED_CENTRAL_QUESTIONS.filter((q) => q.examId === bankExamFilter);
  }, [bankExamFilter]);

  // Render Active Timed Exam Runner
  if (activeTest) {
    const currentQ = activeTest.questions[currentQIdx];
    const stats = computeResults(activeTest);

    return (
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Mock Tests Arena', href: '/mock-tests' },
            { label: activeTest.testTitle },
          ]}
        />
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4F0] pb-5">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8]">
              {activeTest.exam.name} · {activeTest.subjectFocus} · {activeTest.language}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-[#111C35]">
              {activeTest.testTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#DCE4F0] bg-white px-4 py-2 font-mono text-sm font-semibold tabular-nums text-[#111C35]">
              <Clock className="h-4 w-4 text-[#1D4ED8]" />
              {testSubmitted ? 'Submitted' : formatTimer(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={handleExportActiveTest}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2 text-xs font-medium text-[#111C35] hover:bg-[#EEF3FA]"
            >
              <Download className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Export Paper
            </button>
            <button
              type="button"
              onClick={() => setActiveTest(null)}
              className="rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2 text-xs font-medium text-[#111C35] hover:bg-[#EEF3FA]"
            >
              Exit Arena
            </button>
          </div>
        </div>

        {testSubmitted && (
          <section className="mt-6 rounded-xl border border-[#DCE4F0] bg-white p-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-[#52607A]">Net Score</p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#111C35]">
                  {stats.netScore} / {stats.maxScore}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#52607A]">Correct</p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
                  {stats.correctCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#52607A]">Wrong (−{activeTest.exam.negativeMark})</p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-red-700">
                  {stats.wrongCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#52607A]">Unattempted</p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#334155]">
                  {stats.skippedCount}
                </p>
              </div>
            </div>
          </section>
        )}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {!testSubmitted && currentQ ? (
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4 border-b border-[#E6ECF5] pb-4 text-xs text-[#52607A]">
                  <span className="font-mono tabular-nums font-semibold text-[#1D4ED8]">
                    Question {currentQIdx + 1} of {activeTest.questions.length}
                  </span>
                  <span>
                    {currentQ.topicTag} · {currentQ.difficulty} · +{activeTest.exam.positiveMark} / −
                    {activeTest.exam.negativeMark}
                  </span>
                </div>

                <p className="mt-5 whitespace-pre-line text-base font-medium leading-relaxed text-[#111C35]">
                  {currentQ.question}
                </p>

                <div className="mt-6 space-y-2.5">
                  {currentQ.options.map((opt, oIdx) => {
                    const selected = answers[currentQIdx] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQIdx]: oIdx }))
                        }
                        className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                          selected
                            ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#111C35] font-medium'
                            : 'border-[#DCE4F0] bg-[#F8FAFF] text-[#111C35] hover:border-[#93C5FD]'
                        }`}
                      >
                        <span className="font-mono text-xs text-[#52607A]">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6ECF5] pt-5">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentQIdx((i) => Math.max(0, i - 1))}
                      disabled={currentQIdx === 0}
                      className="rounded-lg border border-[#DCE4F0] bg-white px-4 py-2 text-xs font-medium text-[#111C35] disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFlagged((prev) => ({ ...prev, [currentQIdx]: !prev[currentQIdx] }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                        flagged[currentQIdx]
                          ? 'border-amber-500 bg-amber-50 text-amber-800'
                          : 'border-[#DCE4F0] bg-white text-[#111C35]'
                      }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      {flagged[currentQIdx] ? 'Flagged' : 'Mark Review'}
                    </button>
                    {answers[currentQIdx] !== undefined && (
                      <button
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => {
                            const copy = { ...prev };
                            delete copy[currentQIdx];
                            return copy;
                          })
                        }
                        className="rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2 text-xs font-medium text-[#52607A] hover:bg-[#EEF3FA]"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {currentQIdx < activeTest.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentQIdx((i) => i + 1)}
                      className="rounded-lg bg-[#1D4ED8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                    >
                      Save &amp; Next
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitTest}
                      className="rounded-lg bg-[#0D9488] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
                    >
                      Submit Mock Test
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Full Answer Key & Detailed Solutions after submission */
              <div className="space-y-4">
                {activeTest.questions.map((q, qIdx) => {
                  const chosen = answers[qIdx];
                  const isCorrect = chosen === q.correctIndex;
                  const isSkipped = chosen === undefined;
                  return (
                    <article
                      key={qIdx}
                      className="rounded-xl border border-[#DCE4F0] bg-white p-6"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold tabular-nums text-[#334155]">
                          Question {qIdx + 1} · {q.topicTag}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isSkipped
                              ? 'text-[#52607A]'
                              : isCorrect
                                ? 'text-emerald-700'
                                : 'text-red-700'
                          }`}
                        >
                          {isSkipped ? (
                            'Unattempted'
                          ) : isCorrect ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Correct (+{activeTest.exam.positiveMark})
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              Incorrect (−{activeTest.exam.negativeMark})
                            </>
                          )}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-line text-sm font-medium text-[#111C35]">
                        {q.question}
                      </p>

                      <div className="mt-3 space-y-1.5 text-sm">
                        {q.options.map((opt, oIdx) => {
                          const right = q.correctIndex === oIdx;
                          const picked = chosen === oIdx;
                          return (
                            <div
                              key={oIdx}
                              className={`rounded-lg border px-3.5 py-2 ${
                                right
                                  ? 'border-emerald-600 bg-emerald-50 font-medium text-emerald-950'
                                  : picked
                                    ? 'border-red-500 bg-red-50 text-red-950'
                                    : 'border-[#DCE4F0] bg-[#F8FAFF] text-[#334155]'
                              }`}
                            >
                              <span className="mr-2 font-mono text-xs text-[#52607A]">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              {opt}
                            </div>
                          );
                        })}
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-[#52607A]">
                        <strong className="text-[#111C35]">Solution:</strong> {q.explanation}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Question Palette */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-[#DCE4F0] bg-white p-5">
              <h2 className="text-sm font-semibold text-[#111C35]">
                Question Palette
              </h2>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {activeTest.questions.map((_, idx) => {
                  const isCurrent = idx === currentQIdx && !testSubmitted;
                  const isAnswered = answers[idx] !== undefined;
                  const isFlagged = flagged[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentQIdx(idx)}
                      disabled={testSubmitted}
                      className={`h-10 rounded-lg border font-mono text-xs font-medium tabular-nums ${
                        isCurrent
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : isFlagged
                            ? 'border-amber-500 bg-amber-50 text-amber-900'
                            : isAnswered
                              ? 'border-[#0D9488] bg-[#F0FDFA] text-teal-900'
                              : 'border-[#DCE4F0] bg-[#F4F7FB] text-[#334155]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {!testSubmitted && (
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  className="mt-5 w-full rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Finish &amp; Score Test
                </button>
              )}
            </div>

            <div className="rounded-xl border border-[#DCE4F0] bg-[#EEF3FA] p-5 text-xs leading-relaxed text-[#334155]">
              <p className="font-semibold text-[#111C35]">Exam Pattern Notes</p>
              <p className="mt-1.5">
                {activeTest.examPatternNote ||
                  `Official marking scheme applied: +${activeTest.exam.positiveMark} for each right answer, −${activeTest.exam.negativeMark} for each wrong answer.`}
              </p>
            </div>

            <AdSlot variant="sidebar" placementName="Mock Test Runner Sidebar" />
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'UPSC, NEET, JEE & State Mock Tests' },
        ]}
      />
      {/* Header & Sub-View Toggle */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE4F0] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Central &amp; State Exams · Fresh AI-Generated Questions Every Attempt
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#111C35]">
            UPSC, NEET, JEE &amp; State Exam Mock Test Arena
          </h1>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#EEF3FA] p-1">
          <button
            type="button"
            onClick={() => setSubView('arena')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              subView === 'arena'
                ? 'bg-white text-[#1D4ED8] shadow-xs font-semibold'
                : 'text-[#52607A] hover:text-[#111C35]'
            }`}
          >
            AI Dynamic Mock Tests
          </button>
          <button
            type="button"
            onClick={() => setSubView('bank')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              subView === 'bank'
                ? 'bg-white text-[#1D4ED8] shadow-xs font-semibold'
                : 'text-[#52607A] hover:text-[#111C35]'
            }`}
          >
            Central Exam Question Bank
          </button>
        </div>
      </div>

      {/* Quota & Active Plan Bar */}
      <section className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#DCE4F0] bg-gradient-to-r from-white via-[#F9FBFF] to-[#EEF4FF] p-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs text-[#52607A]">Free Starter Tests</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1D4ED8]">
            {`${freeTestsRemaining} / ${FREE_TRIAL_LIMIT}`}
          </p>
          <p className="mt-0.5 text-xs text-[#52607A]">First 3 AI tests free</p>
        </div>

        <div>
          <p className="text-xs text-[#52607A]">Single Test Credits (₹10)</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0D9488]">
            {account.singleTestCredits}
          </p>
          <p className="mt-0.5 text-xs text-[#52607A]">Valid for Central or State</p>
        </div>

        <div>
          <p className="text-xs text-[#52607A]">Active Monthly Pass</p>
          <p className="mt-1 text-base font-semibold text-[#111C35]">
            {hasActiveCentralPass
              ? 'Central + State Pass (₹200/mo)'
              : hasActiveStatePass
                ? 'State Exams Pass (₹150/mo)'
                : 'None Active'}
          </p>
          <p className="mt-0.5 text-xs text-[#52607A]">
            {hasActiveCentralPass || hasActiveStatePass
              ? 'Unlimited unique AI tests unlocked'
              : 'Subscribe anytime after 3 free tests'}
          </p>
        </div>

        <div className="flex flex-col justify-center gap-2">
          <button
            type="button"
            onClick={() => setShowPlanModal(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap"
          >
            <IndianRupee className="h-3.5 w-3.5" />
            View Plans (₹10 / ₹150 / ₹200)
          </button>
          <p className="text-center text-xs text-[#52607A]">
            Saved locally · Zero cloud setup required
          </p>
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-800"
        >
          {errorMsg}
        </div>
      )}
      {noticeMsg && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-900">
          {noticeMsg}
        </div>
      )}

      {subView === 'bank' ? (
        /* Curated Central Exam Question Bank */
        <section className="mt-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#111C35]">
                Central Level Exam Practice Bank (UPSC, NEET, JEE, SSC)
              </h2>
              <p className="mt-1 text-sm text-[#52607A]">
                Solve benchmark central exam questions with instant step-by-step explanations.
              </p>
            </div>
            <select
              value={bankExamFilter}
              onChange={(e) => setBankExamFilter(e.target.value)}
              className="rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2 text-sm text-[#111C35]"
            >
              <option value="all">All Central Exams</option>
              {CENTRAL_EXAMS.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.shortName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-5">
            {filteredBankQuestions.map((q) => {
              const chosen = bankAnswers[q.id];
              const answered = chosen !== undefined;
              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-[#DCE4F0] bg-white p-6"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#52607A]">
                    <span className="font-semibold text-[#1D4ED8]">{q.examName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.subject}</span>
                  </div>
                  <p className="mt-2.5 whitespace-pre-line text-sm font-medium leading-relaxed text-[#111C35]">
                    {q.question}
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => {
                      const isRight = q.correctIndex === idx;
                      const isPicked = chosen === idx;
                      let cls =
                        'border-[#DCE4F0] bg-[#F8FAFF] text-[#111C35] hover:border-[#93C5FD]';
                      if (answered) {
                        if (isRight) {
                          cls =
                            'border-emerald-600 bg-emerald-50 font-medium text-emerald-950';
                        } else if (isPicked) {
                          cls = 'border-red-500 bg-red-50 text-red-950';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setBankAnswers((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className={`rounded-lg border px-4 py-2.5 text-left text-sm ${cls}`}
                        >
                          <span className="mr-2 font-mono text-xs text-[#52607A]">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p className="mt-3 text-xs leading-relaxed text-[#52607A]">
                      <strong className="text-[#111C35]">Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        /* AI Dynamic Test Configurator + Pricing Tiers + History */
        <div className="mt-8 space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Exam Selector */}
            <section className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-[#111C35]">
                  1. Choose Central or State Exam
                </h2>
                <div className="flex items-center gap-1 rounded-lg bg-[#EEF3FA] p-1">
                  {(
                    [
                      ['all', 'All Exams'],
                      ['central', 'Central (₹200/mo)'],
                      ['state', 'State (₹150/mo)'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTierFilter(key)}
                      className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap ${
                        tierFilter === key
                          ? 'bg-white text-[#1D4ED8] shadow-xs font-semibold'
                          : 'text-[#52607A] hover:text-[#111C35]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {visibleExams.map((exam) => {
                  const isSelected = exam.id === selectedExam.id;
                  return (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => handleSelectExam(exam)}
                      className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                          : 'border-[#DCE4F0] bg-white hover:border-[#93C5FD]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#52607A]">
                          <span className={exam.tier === 'central' ? 'font-semibold text-[#1D4ED8]' : 'font-semibold text-[#0D9488]'}>
                            {exam.tier === 'central' ? 'Central Level' : 'State Level'}
                          </span>
                          <span className="font-mono tabular-nums">
                            +{exam.positiveMark} / −{exam.negativeMark}
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-base font-semibold text-[#111C35]">
                          {exam.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#52607A]">
                          {exam.description}
                        </p>
                      </div>
                      <p className="mt-3 text-[11px] text-[#52607A]">
                        {exam.conductingBody}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Right: AI Test Configuration & Launch */}
            <section className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
                <h2 className="font-display text-xl font-semibold text-[#111C35]">
                  2. Configure Unique AI Test
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#52607A]">
                  Selected: <strong className="text-[#111C35]">{selectedExam.name}</strong>.
                  Every run generates fresh, non-repeating questions.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155]">
                      Subject / Paper Focus
                    </label>
                    <select
                      value={subjectFocus}
                      onChange={(e) => setSubjectFocus(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
                    >
                      {selectedExam.subjects.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155]">
                      Test Language (All Indian Languages)
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
                    >
                      {INDIAN_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.label} — {l.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#334155]">
                        Questions
                      </label>
                      <select
                        value={questionCount}
                        onChange={(e) => setQuestionCount(Number(e.target.value))}
                        className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
                      >
                        <option value={5}>5 Questions</option>
                        <option value={10}>10 Questions</option>
                        <option value={15}>15 Questions</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#334155]">
                        Difficulty
                      </label>
                      <select
                        value={difficulty}
                        onChange={(e) =>
                          setDifficulty(
                            e.target.value as 'Standard Exam' | 'High Difficulty',
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
                      >
                        <option value="Standard Exam">Standard Exam</option>
                        <option value="High Difficulty">High Difficulty</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#E6ECF5] pt-5">
                  {canTakeSelectedExam().allowed ? (
                    <button
                      type="button"
                      onClick={() => void handleStartTest()}
                      disabled={generating}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:bg-blue-300"
                    >
                      {generating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Generating Unique {selectedExam.shortName} Paper...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          {freeTestsRemaining > 0
                            ? `Start Free AI Test (${freeTestsRemaining} free left)`
                            : `Start ${selectedExam.shortName} AI Test`}
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowPlanModal(true)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B45309]"
                    >
                      <Lock className="h-4 w-4" />
                      3 Free Tests Used — Unlock for ₹10 or Monthly Pass
                    </button>
                  )}
                </div>
              </div>

              {/* Recent Attempt History */}
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#111C35]">
                    Your Recent Test Attempts
                  </h3>
                  {attempts.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#52607A] hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>
                {attempts.length === 0 ? (
                  <p className="mt-2 text-xs text-[#52607A]">
                    No completed tests yet. Your scores and attempted topics will appear here.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {attempts.slice(0, 6).map((att) => (
                      <li
                        key={att.id}
                        className="flex items-center justify-between border-b border-[#E6ECF5] pb-2 text-xs last:border-0 last:pb-0"
                      >
                        <div className="min-w-0 pr-3">
                          <p className="truncate font-medium text-[#111C35]">{att.examName}</p>
                          <p className="text-[#52607A]">
                            {att.subjectFocus} · {att.language}
                          </p>
                        </div>
                        <span className="font-mono font-semibold tabular-nums text-[#1D4ED8] whitespace-nowrap">
                          {att.netScore} / {att.maxScore}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <AdSlot variant="sidebar" placementName="Mock Tests Arena Sidebar" />
            </section>
          </div>

          <AdSlot
            variant="leaderboard"
            placementName="Mock Tests Arena Leaderboard"
          />

          {/* Clear 3-Tier INR Subscription Pricing Section */}
          <section className="border-t border-[#DCE4F0] pt-10">
            <h2 className="font-display text-2xl font-semibold text-[#111C35]">
              Transparent Exam Pass Pricing (After 3 Free Tests)
            </h2>
            <p className="mt-1 text-sm text-[#52607A]">
              Every learner gets 3 full AI-generated mock tests free across any Central or State exam.
              Select a single test credit or monthly pass below with zero cloud sign-in required.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Pay Per Test ₹10 */}
              <div className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-white p-6">
                <div>
                  <p className="text-xs font-medium text-[#52607A]">For occasional mock checks</p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#111C35]">
                    Single AI Test Pass
                  </h3>
                  <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#111C35]">
                    ₹{SINGLE_TEST_PRICE_INR}
                    <span className="ml-1 font-sans text-xs font-normal text-[#52607A]">
                      / test
                    </span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-[#334155]">
                    <li>• 1 unique AI-generated mock test</li>
                    <li>• Works for any Central or State exam</li>
                    <li>• Available in all 14 Indian languages</li>
                    <li>• Official negative marking &amp; solutions</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => handleActivatePlan('single')}
                  className="mt-6 w-full rounded-lg border border-[#C7D4EA] bg-[#F4F7FB] px-4 py-2.5 text-xs font-semibold text-[#111C35] hover:bg-[#E7EEF8]"
                >
                  Add 1 Test Credit (₹10)
                </button>
              </div>

              {/* State Monthly ₹150 */}
              <div className="flex flex-col justify-between rounded-xl border border-[#0D9488] bg-white p-6">
                <div>
                  <p className="text-xs font-semibold text-[#0D9488]">
                    For State PSC &amp; State Board learners
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#111C35]">
                    State Exams Monthly
                  </h3>
                  <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#111C35]">
                    ₹{STATE_MONTHLY_PRICE_INR}
                    <span className="ml-1 font-sans text-xs font-normal text-[#52607A]">
                      / month
                    </span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-[#334155]">
                    <li>• Unlimited AI mock tests for State exams</li>
                    <li>• Covers UPPSC, BPSC, RPSC, MPPSC, TNPSC, WBCS, MPSC</li>
                    <li>• Unique questions every attempt for 30 days</li>
                    <li>• All 14 regional languages supported</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => handleActivatePlan('state_monthly')}
                  className="mt-6 w-full rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0F766E]"
                >
                  Activate State Pass (₹150/mo)
                </button>
              </div>

              {/* Central Monthly ₹200 */}
              <div className="flex flex-col justify-between rounded-xl border border-[#1D4ED8] bg-[#F8FAFF] p-6">
                <div>
                  <p className="text-xs font-semibold text-[#1D4ED8]">
                    For UPSC, NEET, JEE &amp; All-India aspirants
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#111C35]">
                    Central + All Exams Monthly
                  </h3>
                  <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#111C35]">
                    ₹{CENTRAL_MONTHLY_PRICE_INR}
                    <span className="ml-1 font-sans text-xs font-normal text-[#52607A]">
                      / month
                    </span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-[#334155]">
                    <li>• Unlimited UPSC CSE, NEET-UG &amp; JEE Main/Adv tests</li>
                    <li>• Includes SSC CGL, RRB, CUET, NDA &amp; CDS</li>
                    <li>• Includes all State-level exams too</li>
                    <li>• Non-repeating AI papers + Markdown exports</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => handleActivatePlan('central_monthly')}
                  className="mt-6 w-full rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Activate Central Pass (₹200/mo)
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Plan Selection / Unlock Modal */}
      {showPlanModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
        >
          <div className="w-full max-w-2xl rounded-xl border border-[#DCE4F0] bg-white p-6 shadow-xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="plan-modal-title"
                  className="font-display text-2xl font-semibold text-[#111C35]"
                >
                  Choose an Exam Pass to Continue
                </h2>
                <p className="mt-1 text-sm text-[#52607A]">
                  {freeTestsRemaining > 0
                    ? `You still have ${freeTestsRemaining} free test(s) remaining, or you can pre-activate a monthly pass.`
                    : 'Your 3 free starter tests are complete. Select a ₹10 single test or a monthly pass below.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPlanModal(false)}
                className="rounded-lg border border-[#DCE4F0] px-3 py-1.5 text-xs font-medium text-[#52607A] hover:bg-[#F4F7FB]"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => handleActivatePlan('single')}
                className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] p-4 text-left hover:border-[#1D4ED8]"
              >
                <div>
                  <Award className="h-5 w-5 text-[#111C35]" />
                  <p className="mt-2 text-sm font-semibold text-[#111C35]">1 Test Pass</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#111C35]">
                    ₹10
                  </p>
                  <p className="mt-1 text-xs text-[#52607A]">Any single Central or State test</p>
                </div>
                <span className="mt-4 text-xs font-semibold text-[#1D4ED8]">Select ₹10 →</span>
              </button>

              <button
                type="button"
                onClick={() => handleActivatePlan('state_monthly')}
                className="flex flex-col justify-between rounded-xl border border-[#0D9488] p-4 text-left hover:bg-[#F0FDFA]"
              >
                <div>
                  <BookOpen className="h-5 w-5 text-[#0D9488]" />
                  <p className="mt-2 text-sm font-semibold text-[#111C35]">State Monthly</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#111C35]">
                    ₹150/mo
                  </p>
                  <p className="mt-1 text-xs text-[#52607A]">Unlimited State PSC &amp; Board exams</p>
                </div>
                <span className="mt-4 text-xs font-semibold text-[#0D9488]">Select ₹150 →</span>
              </button>

              <button
                type="button"
                onClick={() => handleActivatePlan('central_monthly')}
                className="flex flex-col justify-between rounded-xl border border-[#1D4ED8] bg-[#EFF6FF]/60 p-4 text-left hover:bg-[#EFF6FF]"
              >
                <div>
                  <Sparkles className="h-5 w-5 text-[#1D4ED8]" />
                  <p className="mt-2 text-sm font-semibold text-[#111C35]">Central + All</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#111C35]">
                    ₹200/mo
                  </p>
                  <p className="mt-1 text-xs text-[#52607A]">
                    Unlimited UPSC, NEET, JEE, SSC &amp; State exams
                  </p>
                </div>
                <span className="mt-4 text-xs font-semibold text-[#1D4ED8]">Select ₹200 →</span>
              </button>
            </div>
            <p className="mt-4 text-xs text-[#52607A]">
              Preview mode: selecting a pass updates your VidyaKosh quota locally in your browser with no live payment charge or cloud account required.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
