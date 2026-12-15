import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Globe2,
  HelpCircle,
  Languages,
  MessageSquare,
  RotateCw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  DIRECTORY_GUIDES,
  DirectoryGuide,
  EXAM_FOCUSES,
  HERO_EDITORIAL_IMAGE,
  INDIAN_LANGUAGES,
  SUBJECTS,
} from '../data/directoryCatalog';
import {
  ExportableStudyPack,
  buildStudyPackMarkdown,
  downloadTextFile,
  exportFlashcardsCsv,
} from '../lib/exportUtils';
import { getSavedStudyNotes } from '../lib/localStore';
import {
  WebsiteLink,
  WebsiteRoute,
  buildGuidesUrl,
  navigate,
  updatePageMeta,
} from '../lib/router';
import { AdSlot } from './AdSlot';
import { Breadcrumbs } from './Breadcrumbs';

interface DirectoryViewProps {
  route: Extract<WebsiteRoute, { page: 'home' | 'guides' | 'guide' }>;
  onOpenInStudio: (pack: ExportableStudyPack) => void;
}

const SUBJECT_DESCRIPTIONS: Record<string, string> = {
  'Indian History':
    'Indus Valley, Mauryan & Gupta polity, Bhakti-Sufi traditions, Freedom Struggle, and Constitutional landmarks.',
  'World Knowledge (GK)':
    'UN headquarters, Bretton Woods institutions, maritime straits, treaties, space missions, and world geography.',
  Mathematics:
    'Calculus, trigonometry, coordinate geometry, probability, linear algebra, and Vedic-competitive shortcuts.',
  Science:
    'NCERT Physics, Organic & Physical Chemistry, Human Physiology, Genetics, ISRO satellites, and ecology.',
  'Social Science':
    'Indian Constitution, fundamental rights, Parliament, monsoon climate, monetary policy, and Union Budget.',
  'Computer Science':
    'Data structures, algorithms, DBMS normalization, operating systems, computer networks, and Python/SQL.',
};

const WEBSITE_FAQS = [
  {
    q: 'Are VidyaKosh study guides and the AI PDF Studio free to use?',
    a: 'Yes. All curated study guides across Indian History, World Knowledge, Math, Science, and Social Science, along with the AI PDF Note Studio, Doubt Forum, and Study Rooms, are 100% free with zero Google Cloud login required.',
  },
  {
    q: 'Which Indian languages are supported across notes, doubts, and mock tests?',
    a: 'VidyaKosh supports 14 Indian study languages: English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese, Urdu, and Sanskrit.',
  },
  {
    q: 'How does the Mock Test Arena subscription work after the 3 free tests?',
    a: 'Every learner gets 3 complete AI-generated mock tests free across UPSC, NEET, JEE, SSC, or State PSC. After the 3 free tests, you can unlock a single test for ₹10, a State Exams Monthly Pass for ₹150/month, or a Central + State Exams Pass (UPSC, NEET, JEE, SSC) for ₹200/month.',
  },
  {
    q: 'Can I export generated flashcards and summaries to Notion or Anki?',
    a: 'Yes. Every directory guide and AI PDF Studio study pack can be exported as clean Markdown (.md), Anki-ready flashcards (.csv), Print-ready PDF, or pushed directly into a Notion page via optional Notion workspace authorization.',
  },
];

export const DirectoryView: React.FC<DirectoryViewProps> = ({ route, onOpenInStudio }) => {
  const [searchQuery, setSearchQuery] = useState(
    route.page === 'guides' ? route.query || '' : '',
  );
  const [selectedSubject, setSelectedSubject] = useState<string>(
    route.page === 'guides' ? route.subject || 'All' : 'All',
  );
  const [selectedLanguage, setSelectedLanguage] = useState<string>(
    route.page === 'guides' ? route.language || 'All' : 'All',
  );
  const [selectedExam, setSelectedExam] = useState<string>(
    route.page === 'guides' ? route.exam || 'All' : 'All',
  );

  const [homeQuickSearch, setHomeQuickSearch] = useState('');
  const [flippedCardIdx, setFlippedCardIdx] = useState<number | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [cardImgFailed, setCardImgFailed] = useState<Record<string, boolean>>({});
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Sync URL query params into filter controls when on /guides
  useEffect(() => {
    if (route.page === 'guides') {
      setSearchQuery(route.query || '');
      setSelectedSubject(route.subject || 'All');
      setSelectedLanguage(route.language || 'All');
      setSelectedExam(route.exam || 'All');
    }
  }, [route]);

  const communityNotes = useMemo(
    () => getSavedStudyNotes().filter((n) => n.visibility === 'public'),
    [],
  );

  const allGuides = useMemo<DirectoryGuide[]>(() => {
    const convertedCommunity: DirectoryGuide[] = communityNotes.map((n) => ({
      id: n.id,
      title: n.title,
      subject: (SUBJECTS.includes(n.subject as (typeof SUBJECTS)[number])
        ? n.subject
        : 'Social Science') as DirectoryGuide['subject'],
      topic: `${n.topic || n.subject} · Contributed by ${n.authorName}`,
      language: n.language,
      examFocus: (EXAM_FOCUSES.includes(n.examFocus as (typeof EXAM_FOCUSES)[number])
        ? n.examFocus
        : 'UPSC / State PSC') as DirectoryGuide['examFocus'],
      readTime: `${Math.max(3, Math.ceil(n.summary.length / 600))} min read`,
      overview: n.summary,
      sections: [{ heading: 'Study Notes Summary', body: n.summary }],
      keyPoints: n.keyPoints,
      examTips: n.examTips,
      flashcards: n.flashcards,
      mcqs: n.mcqs,
    }));
    return [...convertedCommunity, ...DIRECTORY_GUIDES];
  }, [communityNotes]);

  const activeGuide = useMemo(() => {
    if (route.page !== 'guide') return null;
    return allGuides.find((g) => g.id === route.id) || null;
  }, [route, allGuides]);

  // Reset per-article interactive state & update browser title when viewing a guide page
  useEffect(() => {
    if (route.page === 'guide' && activeGuide) {
      setFlippedCardIdx(null);
      setSelectedAnswers({});
      updatePageMeta(
        `${activeGuide.title} (${activeGuide.subject}) — VidyaKosh`,
        activeGuide.overview.slice(0, 155),
      );
    }
  }, [route.page, activeGuide]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGuides.filter((g) => {
      if (selectedSubject !== 'All' && g.subject !== selectedSubject) return false;
      if (selectedLanguage !== 'All' && g.language !== selectedLanguage) return false;
      if (selectedExam !== 'All' && g.examFocus !== selectedExam) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.topic.toLowerCase().includes(q) ||
        g.subject.toLowerCase().includes(q) ||
        g.overview.toLowerCase().includes(q) ||
        g.language.toLowerCase().includes(q)
      );
    });
  }, [allGuides, searchQuery, selectedSubject, selectedLanguage, selectedExam]);

  const syncGuidesFiltersToUrl = (next: {
    subject?: string;
    language?: string;
    exam?: string;
    query?: string;
  }) => {
    const merged = {
      subject: next.subject ?? selectedSubject,
      language: next.language ?? selectedLanguage,
      exam: next.exam ?? selectedExam,
      query: next.query ?? searchQuery,
    };
    navigate(buildGuidesUrl(merged), { replace: true, preserveScroll: true });
  };

  const handleSendGuideToStudio = (guide: DirectoryGuide) => {
    onOpenInStudio({
      title: guide.title,
      subject: guide.subject,
      topic: guide.topic,
      language: guide.language,
      examFocus: guide.examFocus,
      summary: `${guide.overview}\n\n${guide.sections.map((s) => `${s.heading}: ${s.body}`).join('\n\n')}`,
      keyPoints: guide.keyPoints,
      examTips: guide.examTips,
      flashcards: guide.flashcards,
      mcqs: guide.mcqs,
    });
  };

  const handleHomeSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(buildGuidesUrl({ query: homeQuickSearch }));
  };

  // =========================================================================
  // 1. DEDICATED STUDY GUIDE ARTICLE PAGE (/guide/:id)
  // =========================================================================
  if (route.page === 'guide') {
    if (!activeGuide) {
      return (
        <div className="mx-auto max-w-4xl px-6 py-12">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Study Guides', href: '/guides' },
              { label: 'Guide Not Found' },
            ]}
          />
          <div className="rounded-xl border border-[#DCE4F0] bg-white p-10 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-[#1D4ED8]" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-[#111C35]">
              Study Guide Not Found
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#52607A]">
              This guide URL does not match a published entry in your local library or directory.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <WebsiteLink
                href="/guides"
                className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
              >
                Browse All Study Guides
              </WebsiteLink>
              <WebsiteLink
                href="/"
                className="rounded-lg border border-[#DCE4F0] bg-white px-5 py-2.5 text-sm font-medium text-[#111C35] hover:bg-[#EEF3FA]"
              >
                Return Home
              </WebsiteLink>
            </div>
          </div>
        </div>
      );
    }

    const relatedGuides = allGuides
      .filter((g) => g.id !== activeGuide.id)
      .sort((a, b) => Number(b.subject === activeGuide.subject) - Number(a.subject === activeGuide.subject))
      .slice(0, 3);

    return (
      <article className="mx-auto max-w-6xl px-6 py-10">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Study Guides', href: '/guides' },
            {
              label: activeGuide.subject,
              href: buildGuidesUrl({ subject: activeGuide.subject }),
            },
            { label: activeGuide.title },
          ]}
        />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4F0] pb-6">
          <WebsiteLink
            href="/guides"
            className="text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
          >
            ← All Study Guides
          </WebsiteLink>

          <div className="flex flex-wrap items-center gap-3 no-print">
            <button
              type="button"
              onClick={() => {
                const md = buildStudyPackMarkdown({
                  title: activeGuide.title,
                  subject: activeGuide.subject,
                  topic: activeGuide.topic,
                  language: activeGuide.language,
                  examFocus: activeGuide.examFocus,
                  summary: activeGuide.overview,
                  keyPoints: activeGuide.keyPoints,
                  examTips: activeGuide.examTips,
                  flashcards: activeGuide.flashcards,
                  mcqs: activeGuide.mcqs,
                });
                downloadTextFile(`${activeGuide.id}.md`, md, 'text/markdown;charset=utf-8');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#DCE4F0] bg-white px-4 py-2 text-sm font-medium text-[#111C35] hover:bg-[#EEF3FA] whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 text-[#1D4ED8]" />
              Export Markdown
            </button>
            {activeGuide.flashcards.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  exportFlashcardsCsv(
                    activeGuide.title,
                    activeGuide.subject,
                    activeGuide.flashcards,
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-[#DCE4F0] bg-white px-4 py-2 text-sm font-medium text-[#111C35] hover:bg-[#EEF3FA] whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4 text-[#0D9488]" />
                Anki CSV
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSendGuideToStudio(activeGuide)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
            >
              <Languages className="h-4 w-4" />
              Translate in Studio
            </button>
          </div>
        </div>

        <header className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#52607A]">
            <WebsiteLink
              href={buildGuidesUrl({ subject: activeGuide.subject })}
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              {activeGuide.subject}
            </WebsiteLink>
            <span aria-hidden="true">·</span>
            <WebsiteLink
              href={buildGuidesUrl({ language: activeGuide.language })}
              className="hover:text-[#1D4ED8] hover:underline"
            >
              {activeGuide.language}
            </WebsiteLink>
            <span aria-hidden="true">·</span>
            <span>{activeGuide.examFocus}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{activeGuide.readTime}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#111C35] sm:text-4xl">
            {activeGuide.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#334155]">
            {activeGuide.overview}
          </p>
        </header>

        {/* Article Jump Links / Table of Contents */}
        {activeGuide.sections.length > 1 && (
          <nav
            aria-label="Article table of contents"
            className="mt-6 rounded-xl border border-[#DCE4F0] bg-white px-5 py-4 no-print"
          >
            <p className="text-xs font-semibold text-[#111C35]">In This Study Guide</p>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-[#1D4ED8]">
              {activeGuide.sections.map((sec, idx) => (
                <li key={sec.heading}>
                  <a href={`#guide-sec-${idx}`} className="hover:underline">
                    {idx + 1}. {sec.heading}
                  </a>
                </li>
              ))}
              {activeGuide.flashcards.length > 0 && (
                <li>
                  <a href="#guide-flashcards" className="hover:underline">
                    Active Recall Flashcards ({activeGuide.flashcards.length})
                  </a>
                </li>
              )}
              {activeGuide.mcqs.length > 0 && (
                <li>
                  <a href="#guide-mcqs" className="hover:underline">
                    Exam Practice Questions ({activeGuide.mcqs.length})
                  </a>
                </li>
              )}
            </ul>
          </nav>
        )}

        {activeGuide.image && (
          <div className="mt-8 overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EEF3FA]">
            <img
              src={activeGuide.image}
              alt={activeGuide.title}
              referrerPolicy="no-referrer"
              className="h-72 w-full object-cover"
            />
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {activeGuide.sections.map((sec, idx) => (
              <section
                id={`guide-sec-${idx}`}
                key={sec.heading}
                className="border-t border-[#DCE4F0] pt-6"
              >
                <h2 className="font-display text-2xl font-semibold text-[#111C35]">
                  {sec.heading}
                </h2>
                <p className="mt-3 text-[15.5px] leading-[1.75] text-[#334155]">
                  {sec.body}
                </p>
              </section>
            ))}

            {activeGuide.flashcards.length > 0 && (
              <section id="guide-flashcards" className="border-t border-[#DCE4F0] pt-8">
                <h2 className="font-display text-2xl font-semibold text-[#111C35]">
                  Active Recall Flashcards
                </h2>
                <p className="mt-1 text-sm text-[#52607A]">
                  Select any card to reveal the verified answer.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {activeGuide.flashcards.map((fc, idx) => {
                    const isFlipped = flippedCardIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFlippedCardIdx(isFlipped ? null : idx)}
                        className={`flex min-h-[168px] flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                          isFlipped
                            ? 'border-[#0D9488] bg-[#F0FDFA]'
                            : 'border-[#DCE4F0] bg-white hover:border-[#1D4ED8]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-[#52607A]">
                          <span className="font-mono tabular-nums">
                            Card {idx + 1} / {activeGuide.flashcards.length}
                          </span>
                          <span>{fc.difficulty}</span>
                        </div>
                        <p className="my-3 text-sm font-medium leading-relaxed text-[#111C35]">
                          {isFlipped ? fc.back : fc.front}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                          <RotateCw className="h-3.5 w-3.5" />
                          {isFlipped ? 'Showing Answer · Tap to flip' : 'Tap to reveal answer'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {activeGuide.mcqs.length > 0 && (
              <section id="guide-mcqs" className="border-t border-[#DCE4F0] pt-8">
                <h2 className="font-display text-2xl font-semibold text-[#111C35]">
                  Exam Practice Questions
                </h2>
                <div className="mt-5 space-y-6">
                  {activeGuide.mcqs.map((q, qIdx) => {
                    const chosen = selectedAnswers[qIdx];
                    const hasAnswered = chosen !== undefined;
                    return (
                      <div
                        key={qIdx}
                        className="rounded-xl border border-[#DCE4F0] bg-white p-6"
                      >
                        <p className="text-sm font-semibold text-[#111C35]">
                          <span className="mr-2 font-mono tabular-nums text-[#1D4ED8]">
                            Q{qIdx + 1}.
                          </span>
                          {q.question}
                        </p>
                        <div className="mt-4 space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const isSelected = chosen === oIdx;
                            const isCorrect = q.correctIndex === oIdx;
                            let stateStyle =
                              'border-[#DCE4F0] bg-[#F8FAFF] text-[#111C35] hover:border-[#93C5FD]';
                            if (hasAnswered) {
                              if (isCorrect) {
                                stateStyle =
                                  'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                              } else if (isSelected && !isCorrect) {
                                stateStyle = 'border-red-500 bg-red-50 text-red-950';
                              }
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() =>
                                  setSelectedAnswers((prev) => ({
                                    ...prev,
                                    [qIdx]: oIdx,
                                  }))
                                }
                                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${stateStyle}`}
                              >
                                <span>
                                  <span className="mr-2 font-mono text-xs text-[#52607A]">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  {opt}
                                </span>
                                {hasAnswered && isCorrect && (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                    <CheckCircle2 className="h-4 w-4" />
                                    Correct
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {hasAnswered && (
                          <p className="mt-4 text-xs leading-relaxed text-[#52607A]">
                            <strong className="text-[#111C35]">Explanation:</strong>{' '}
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <AdSlot
              variant="infeed"
              placementName="Study Guide Article Bottom"
              className="pt-4"
            />
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
              <h3 className="text-sm font-semibold text-[#111C35]">
                High-Yield Revision Facts
              </h3>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#334155]">
                {activeGuide.keyPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1 font-mono text-xs tabular-nums font-semibold text-[#1D4ED8]">
                      0{idx + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {activeGuide.examTips.length > 0 && (
              <div className="rounded-xl border border-[#DCE4F0] bg-[#EEF3FA] p-6">
                <h3 className="text-sm font-semibold text-[#111C35]">
                  Exam Strategy Notes
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#334155]">
                  {activeGuide.examTips.map((tip, idx) => (
                    <li key={idx}>• {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <AdSlot variant="sidebar" placementName="Study Guide Sidebar" />

            {/* Related Articles Links */}
            <div className="rounded-xl border border-[#DCE4F0] bg-white p-6 no-print">
              <h3 className="text-sm font-semibold text-[#111C35]">Related Study Guides</h3>
              <ul className="mt-4 space-y-3.5">
                {relatedGuides.map((rel) => (
                  <li key={rel.id} className="border-b border-[#E6ECF5] pb-3 last:border-0 last:pb-0">
                    <p className="text-[11px] font-medium text-[#1D4ED8]">
                      {rel.subject} · {rel.language}
                    </p>
                    <WebsiteLink
                      href={`/guide/${encodeURIComponent(rel.id)}`}
                      className="mt-0.5 block text-sm font-semibold text-[#111C35] hover:text-[#1D4ED8] hover:underline"
                    >
                      {rel.title}
                    </WebsiteLink>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </article>
    );
  }

  // =========================================================================
  // 2. FULL DIRECTORY INDEX PAGE (/guides)
  // =========================================================================
  if (route.page === 'guides') {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Study Guides Directory' },
          ]}
        />

        <div className="border-b border-[#DCE4F0] pb-6">
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Multilingual Academic Index · 6 Core Subjects · 14 Indian Languages
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#111C35] sm:text-4xl">
            Browse Study Guides &amp; Exam Notes
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52607A]">
            Search curated study guides across Indian History, World Knowledge, Mathematics,
            Science, Social Science, and Computer Science—complete with flashcards and practice MCQs.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <section className="mt-8 rounded-xl border border-[#DCE4F0] bg-white p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  syncGuidesFiltersToUrl({ query: val });
                }}
                placeholder="Search topics: Mauryan Empire, UN headquarters, Calculus, Fundamental Rights, Monsoon..."
                aria-label="Search study topics"
                className="w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] py-2.5 pl-10 pr-4 text-sm text-[#111C35] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedLanguage}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedLanguage(val);
                  syncGuidesFiltersToUrl({ language: val });
                }}
                aria-label="Filter by Indian language"
                className="rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2.5 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="All">All Indian Languages</option>
                {INDIAN_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label} ({lang.nativeName})
                  </option>
                ))}
              </select>

              <select
                value={selectedExam}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedExam(val);
                  syncGuidesFiltersToUrl({ exam: val });
                }}
                aria-label="Filter by Indian exam"
                className="rounded-lg border border-[#DCE4F0] bg-white px-3.5 py-2.5 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="All">All Exams &amp; Boards</option>
                {EXAM_FOCUSES.map((exam) => (
                  <option key={exam} value={exam}>
                    {exam}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#E6ECF5] pt-4"
            role="tablist"
            aria-label="Filter by subject"
          >
            {['All', ...SUBJECTS].map((subj) => {
              const active = selectedSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedSubject(subj);
                    syncGuidesFiltersToUrl({ subject: subj });
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#EEF3FA] text-[#334155] hover:bg-[#DCE7F7] hover:text-[#111C35]'
                  }`}
                >
                  {subj === 'All' ? 'All Subjects' : subj}
                </button>
              );
            })}
          </div>
        </section>

        <AdSlot
          variant="leaderboard"
          placementName="Directory Index Leaderboard"
          className="mt-8"
        />

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#52607A]">
              Showing{' '}
              <span className="font-mono tabular-nums font-semibold text-[#1D4ED8]">
                {filteredGuides.length}
              </span>{' '}
              verified study guides
            </p>
            {(searchQuery ||
              selectedSubject !== 'All' ||
              selectedLanguage !== 'All' ||
              selectedExam !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSubject('All');
                  setSelectedLanguage('All');
                  setSelectedExam('All');
                  navigate('/guides', { replace: true, preserveScroll: true });
                }}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                Reset All Filters
              </button>
            )}
          </div>

          {filteredGuides.length === 0 ? (
            <div className="mt-6 rounded-xl border border-[#DCE4F0] bg-white p-10 text-center">
              <Globe2 className="mx-auto h-9 w-9 text-[#1D4ED8]" />
              <h2 className="mt-3 text-base font-semibold text-[#111C35]">
                No guides match this exact topic or language filter yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#52607A]">
                Instantly generate a study pack in{' '}
                {selectedLanguage === 'All' ? 'any Indian language' : selectedLanguage} using the
                AI PDF Studio or ask a question in the Doubt Forum.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSubject('All');
                    setSelectedLanguage('All');
                    setSelectedExam('All');
                    navigate('/guides', { replace: true, preserveScroll: true });
                  }}
                  className="rounded-lg border border-[#DCE4F0] bg-white px-4 py-2 text-sm font-medium text-[#111C35] hover:bg-[#EEF3FA]"
                >
                  Clear Filters
                </button>
                <WebsiteLink
                  href="/pdf-studio"
                  className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Create with AI Studio
                </WebsiteLink>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredGuides.map((guide) => (
                <article
                  key={guide.id}
                  className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-white transition-colors hover:border-[#93C5FD]"
                >
                  <div>
                    {guide.image && !cardImgFailed[guide.id] && (
                      <WebsiteLink
                        href={`/guide/${encodeURIComponent(guide.id)}`}
                        className="block overflow-hidden rounded-t-xl border-b border-[#DCE4F0] bg-[#EEF3FA]"
                      >
                        <img
                          src={guide.image}
                          alt={guide.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setCardImgFailed((prev) => ({ ...prev, [guide.id]: true }))
                          }
                          className="h-44 w-full object-cover"
                        />
                      </WebsiteLink>
                    )}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#52607A]">
                        <span className="font-semibold text-[#1D4ED8]">{guide.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>{guide.language}</span>
                        <span aria-hidden="true">·</span>
                        <span>{guide.examFocus}</span>
                      </div>
                      <h2 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#111C35]">
                        <WebsiteLink
                          href={`/guide/${encodeURIComponent(guide.id)}`}
                          className="hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:underline"
                        >
                          {guide.title}
                        </WebsiteLink>
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#52607A]">
                        {guide.overview}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E6ECF5] px-6 py-4 text-xs">
                    <span className="font-mono tabular-nums text-[#52607A]">
                      {guide.flashcards.length} flashcards · {guide.mcqs.length} MCQs
                    </span>
                    <WebsiteLink
                      href={`/guide/${encodeURIComponent(guide.id)}`}
                      className="font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                    >
                      Read Guide →
                    </WebsiteLink>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // 3. EDITORIAL WEBSITE HOMEPAGE (/)
  // =========================================================================
  const featuredGuides = allGuides.slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Hero Editorial Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF] p-8 lg:col-span-7 lg:p-10">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Pan-Indian Multilingual Student Directory · PDF Notes &amp; Exam Prep
            </p>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#111C35] sm:text-5xl">
              India&apos;s multilingual study directory for PDF notes, flashcards, and exam prep.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#52607A]">
              Read verified study guides across Indian History, World Knowledge, Mathematics,
              Science, and Social Science in 14 Indian languages—or upload lecture PDFs to auto-build
              summaries, solve doubts, practice UPSC/NEET/JEE mock tests, and export to Notion or Anki.
            </p>

            {/* Website Search Bar directly in Hero */}
            <form onSubmit={handleHomeSearchSubmit} className="mt-6 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={homeQuickSearch}
                  onChange={(e) => setHomeQuickSearch(e.target.value)}
                  placeholder="Search study topics: Ashoka, UN Headquarters, Trigonometry, Monsoon..."
                  aria-label="Search VidyaKosh directory"
                  className="w-full rounded-lg border border-[#C7D4EA] bg-white py-2.5 pl-10 pr-4 text-sm text-[#111C35] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </form>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <WebsiteLink
              href="/guides"
              className="inline-flex items-center gap-2 rounded-lg bg-[#111C35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E2B4A] whitespace-nowrap shrink-0"
            >
              Browse All Guides
              <ArrowRight className="h-4 w-4" />
            </WebsiteLink>
            <WebsiteLink
              href="/mock-tests"
              className="inline-flex items-center gap-2 rounded-lg border border-[#C7D4EA] bg-white px-5 py-2.5 text-sm font-semibold text-[#111C35] transition-colors hover:bg-[#EEF3FA] whitespace-nowrap shrink-0"
            >
              Practice UPSC, NEET &amp; JEE Tests
            </WebsiteLink>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EEF3FA] lg:col-span-5">
          {!heroImgFailed ? (
            <img
              src={HERO_EDITORIAL_IMAGE}
              alt="Indian university student organizing study notes and textbooks"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-72 w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-[#EEF3FA] p-8 text-center">
              <BookOpen className="h-10 w-10 text-[#1D4ED8]" />
              <p className="mt-3 font-display text-lg font-medium text-[#111C35]">
                VidyaKosh Academic Archive
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column Overview Strip */}
      <section className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[#DCE4F0] bg-white p-6 md:grid-cols-4">
        <div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#1D4ED8]">14</p>
          <p className="mt-1 text-xs text-[#52607A]">Indian Languages + English</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#0D9488]">6</p>
          <p className="mt-1 text-xs text-[#52607A]">Core Exam &amp; Board Disciplines</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#D97706]">
            {allGuides.length}
          </p>
          <p className="mt-1 text-xs text-[#52607A]">Curated &amp; Saved Study Guides</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#111C35]">3 Free</p>
          <p className="mt-1 text-xs text-[#52607A]">Starter UPSC/NEET/JEE Mock Tests</p>
        </div>
      </section>

      {/* Browse by Subject Directory Cards */}
      <section className="mt-12 border-t border-[#DCE4F0] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#111C35] sm:text-3xl">
              Explore Study Directory by Subject
            </h2>
            <p className="mt-1.5 text-sm text-[#52607A]">
              Structured syllabus guides written for NCERT boards, university degrees, and national competitive exams.
            </p>
          </div>
          <WebsiteLink
            href="/guides"
            className="text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
          >
            View Full Index →
          </WebsiteLink>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SUBJECTS.map((subj) => {
            const count = allGuides.filter((g) => g.subject === subj).length;
            return (
              <WebsiteLink
                key={subj}
                href={buildGuidesUrl({ subject: subj })}
                className="group flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-white p-6 transition-colors hover:border-[#1D4ED8] hover:bg-[#F9FBFF]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#111C35] group-hover:text-[#1D4ED8]">
                      {subj}
                    </h3>
                    <span className="font-mono text-xs tabular-nums font-medium text-[#1D4ED8]">
                      {count} guides
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#52607A]">
                    {SUBJECT_DESCRIPTIONS[subj]}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8]">
                  Browse {subj} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </WebsiteLink>
            );
          })}
        </div>
      </section>

      {/* Regional Language Quick Directory */}
      <section className="mt-12 border-t border-[#DCE4F0] pt-10">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#111C35]">
            Study Across 14 Indian Languages
          </h2>
          <p className="mt-1 text-sm text-[#52607A]">
            Choose any Indian language to filter published study guides or translate uploaded PDFs inside the Studio.
          </p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
          {INDIAN_LANGUAGES.map((lang) => (
            <WebsiteLink
              key={lang.code}
              href={buildGuidesUrl({ language: lang.code })}
              className="rounded-lg border border-[#DCE4F0] bg-white p-3 text-left transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF]"
            >
              <p className="text-sm font-semibold text-[#111C35]">{lang.nativeName}</p>
              <p className="mt-0.5 text-xs text-[#52607A]">{lang.label}</p>
            </WebsiteLink>
          ))}
        </div>
      </section>

      {/* AdSense-Compliant Mid-Page Leaderboard */}
      <AdSlot
        variant="leaderboard"
        placementName="Homepage Mid-Page Leaderboard"
        className="mt-12"
      />

      {/* Featured Study Guides Section */}
      <section className="mt-12 border-t border-[#DCE4F0] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#111C35] sm:text-3xl">
              Featured Revision Guides &amp; World Knowledge
            </h2>
            <p className="mt-1.5 text-sm text-[#52607A]">
              Every guide includes verified high-yield facts, active-recall flashcards, and exam practice MCQs.
            </p>
          </div>
          <WebsiteLink
            href="/guides"
            className="text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
          >
            See All {allGuides.length} Guides →
          </WebsiteLink>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredGuides.map((guide) => (
            <article
              key={guide.id}
              className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-white transition-colors hover:border-[#93C5FD]"
            >
              <div>
                {guide.image && !cardImgFailed[guide.id] && (
                  <WebsiteLink
                    href={`/guide/${encodeURIComponent(guide.id)}`}
                    className="block overflow-hidden rounded-t-xl border-b border-[#DCE4F0] bg-[#EEF3FA]"
                  >
                    <img
                      src={guide.image}
                      alt={guide.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setCardImgFailed((prev) => ({ ...prev, [guide.id]: true }))
                      }
                      className="h-44 w-full object-cover"
                    />
                  </WebsiteLink>
                )}
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#52607A]">
                    <span className="font-semibold text-[#1D4ED8]">{guide.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.examFocus}</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#111C35]">
                    <WebsiteLink
                      href={`/guide/${encodeURIComponent(guide.id)}`}
                      className="hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:underline"
                    >
                      {guide.title}
                    </WebsiteLink>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#52607A]">
                    {guide.overview}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E6ECF5] px-6 py-4 text-xs">
                <span className="font-mono tabular-nums text-[#52607A]">
                  {guide.flashcards.length} flashcards · {guide.mcqs.length} MCQs
                </span>
                <WebsiteLink
                  href={`/guide/${encodeURIComponent(guide.id)}`}
                  className="font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                >
                  Read Guide →
                </WebsiteLink>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Portal Tools & Exam Subscriptions Showcase */}
      <section className="mt-14 border-t border-[#DCE4F0] pt-10">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-[#111C35] sm:text-3xl">
            Complete Exam &amp; Study Portal Tools
          </h2>
          <p className="mt-1.5 text-sm text-[#52607A]">
            Move from reading static notes to timed UPSC/NEET/JEE mock exams, automated PDF study packs, and collaborative peer rooms.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Featured Mock Tests & Subscriptions Block */}
          <div className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0FDFA] p-7 lg:col-span-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
                <Award className="h-4 w-4" />
                Central &amp; State Competitive Exam Arena
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold text-[#111C35]">
                AI Mock Tests for UPSC, NEET, JEE, SSC &amp; State PSC
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                Every test generates non-repeating exam-pattern questions with negative marking and
                detailed explanations in any Indian language. Start with <strong>3 free tests</strong>,
                then continue with flexible local passes: <strong>₹10</strong> single test,{' '}
                <strong>₹150/month</strong> State Exams Pass, or <strong>₹200/month</strong> Central +
                State Exams Pass.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <WebsiteLink
                href="/mock-tests"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
              >
                Open Mock Test Arena
                <ArrowRight className="h-4 w-4" />
              </WebsiteLink>
              <span className="font-mono text-xs font-medium text-[#0D9488]">
                3 Free Starter Tests Included
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-6">
            <div className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-white p-6">
              <div>
                <Sparkles className="h-5 w-5 text-[#1D4ED8]" />
                <h3 className="mt-3 font-display text-lg font-semibold text-[#111C35]">
                  AI PDF &amp; Note Studio
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52607A]">
                  Upload textbook PDFs up to 15 MB to create multilingual summaries, flashcards, and
                  quizzes. Export to Markdown, Anki CSV, Print PDF, or Notion.
                </p>
              </div>
              <WebsiteLink
                href="/pdf-studio"
                className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                Open PDF Studio →
              </WebsiteLink>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-white p-6">
              <div>
                <MessageSquare className="h-5 w-5 text-[#0D9488]" />
                <h3 className="mt-3 font-display text-lg font-semibold text-[#111C35]">
                  Multilingual Doubt Forum
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52607A]">
                  Ask concept questions in Hindi, Tamil, Bengali, English, or any regional script for
                  step-by-step tutor breakdowns and peer replies.
                </p>
              </div>
              <WebsiteLink
                href="/doubts"
                className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                Ask a Doubt →
              </WebsiteLink>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#DCE4F0] bg-white p-6 sm:col-span-2">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#D97706]">
                    <Users className="h-4 w-4" />
                    Collaborative Study Spaces
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#111C35]">
                    Shared Revision Outlines &amp; Study Focus Timer
                  </h3>
                  <p className="mt-1 text-sm text-[#52607A]">
                    Organize subject study rooms, edit shared chapter outlines, and run 25-minute Pomodoro sprints.
                  </p>
                </div>
                <WebsiteLink
                  href="/study-rooms"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-4 py-2 text-xs font-semibold text-[#111C35] hover:bg-[#E7EEF8] whitespace-nowrap shrink-0"
                >
                  Enter Study Rooms →
                </WebsiteLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial FAQ Section for Website Depth & AdSense Quality */}
      <section className="mt-14 border-t border-[#DCE4F0] pt-10">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
          <HelpCircle className="h-4 w-4" />
          Student Guide &amp; Platform FAQ
        </div>
        <h2 className="mt-2 font-display text-2xl font-semibold text-[#111C35]">
          Frequently Asked Questions
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {WEBSITE_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl border border-[#DCE4F0] bg-white p-5"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 text-left"
                >
                  <span className="font-display text-base font-semibold text-[#111C35]">
                    {item.q}
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#1D4ED8] shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm leading-relaxed text-[#52607A]">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom AdSense Leaderboard */}
      <AdSlot
        variant="leaderboard"
        placementName="Homepage Footer Leaderboard"
        className="mt-12"
      />
    </div>
  );
};
