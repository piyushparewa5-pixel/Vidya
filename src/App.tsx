/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { DirectoryView } from './components/DirectoryView';
import { DoubtsView } from './components/DoubtsView';
import { EditorialPagesView } from './components/EditorialPagesView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MockTestsView } from './components/MockTestsView';
import { PdfStudioView } from './components/PdfStudioView';
import { StudyRoomsView } from './components/StudyRoomsView';
import { SUBJECTS } from './data/directoryCatalog';
import { ExportableStudyPack } from './lib/exportUtils';
import {
  LocalStudentProfile,
  getStudentProfile,
  saveStudentProfile,
} from './lib/localStore';
import {
  WebsiteLink,
  buildGuidesUrl,
  editorialPath,
  navigate,
  updatePageMeta,
  useWebsiteRoute,
} from './lib/router';

export default function App() {
  const route = useWebsiteRoute();
  const [studioInitialPack, setStudioInitialPack] = useState<ExportableStudyPack | null>(null);
  const [profile, setProfile] = useState<LocalStudentProfile>(() => getStudentProfile());

  const handleUpdateStudentName = (newName: string) => {
    const updated = saveStudentProfile({
      ...profile,
      displayName: newName,
    });
    setProfile(updated);
  };

  const openGuideInStudio = (pack: ExportableStudyPack) => {
    setStudioInitialPack(pack);
    navigate('/pdf-studio');
  };

  useEffect(() => {
    switch (route.page) {
      case 'home':
        updatePageMeta(
          'VidyaKosh — Multilingual Student Notes Directory, Mock Tests & AI PDF Studio',
          'Free Indian educational directory covering Indian History, World GK, Science, Math & Social Science across 14 Indian languages, plus AI PDF notes and UPSC/NEET/JEE mock tests.',
        );
        break;
      case 'guides':
        updatePageMeta(
          route.subject
            ? `${route.subject} Study Guides — VidyaKosh`
            : 'All Study Guides & Multilingual Directory — VidyaKosh',
          'Browse structured NCERT and competitive exam study guides, flashcards, and MCQs across all Indian languages.',
        );
        break;
      case 'guide':
        updatePageMeta(
          'Study Guide — VidyaKosh',
          'Full structured revision notes, flashcards, high-yield exam facts, and practice MCQs.',
        );
        break;
      case 'mock-tests':
        updatePageMeta(
          'UPSC, NEET, JEE & State Exam Mock Tests — VidyaKosh',
          'Attempt unique AI-generated Central and State exam mock tests in 14 Indian languages with 3 free starter tests.',
        );
        break;
      case 'pdf-studio':
        updatePageMeta(
          'AI PDF & Lecture Note Studio — VidyaKosh',
          'Upload textbook PDFs to auto-generate summaries, flashcards, and MCQs with Markdown, Anki CSV, Print PDF, and Notion export.',
        );
        break;
      case 'doubts':
        updatePageMeta(
          'Ask Academic Doubts & Multilingual Q&A Forum — VidyaKosh',
          'Solve school, university, and competitive exam doubts with step-by-step explanations in any Indian language.',
        );
        break;
      case 'study-rooms':
        updatePageMeta(
          'Collaborative Study Rooms & Focus Timer — VidyaKosh',
          'Organize shared subject revision outlines, study circles, and focused Pomodoro sessions.',
        );
        break;
      case 'editorial': {
        const sectionTitles: Record<typeof route.section, string> = {
          about: 'About VidyaKosh — Multilingual Indian Education Directory',
          editorial: 'Editorial & Academic Integrity Policy — VidyaKosh',
          privacy: 'Privacy Policy & Google AdSense Disclosure — VidyaKosh',
          terms: 'Terms of Service — VidyaKosh',
          contact: 'Contact Editorial Desk — VidyaKosh',
        };
        updatePageMeta(sectionTitles[route.section]);
        break;
      }
    }
  }, [route]);

  const navItems: Array<{ href: string; label: string; active: boolean }> = [
    {
      href: '/guides',
      label: 'Study Guides',
      active: route.page === 'guides' || route.page === 'guide',
    },
    {
      href: '/mock-tests',
      label: 'Mock Tests',
      active: route.page === 'mock-tests',
    },
    {
      href: '/pdf-studio',
      label: 'PDF Studio',
      active: route.page === 'pdf-studio',
    },
    {
      href: '/doubts',
      label: 'Doubt Forum',
      active: route.page === 'doubts',
    },
    {
      href: '/study-rooms',
      label: 'Study Rooms',
      active: route.page === 'study-rooms',
    },
  ];

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-[#111C35]">
        {/* Editorial Website Header — Strict 3-Zone Top Bar */}
        <header className="border-b border-[#DCE4F0] bg-white no-print">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
            {/* Zone 1: Single text wordmark */}
            <WebsiteLink
              href="/"
              className="font-display text-2xl font-bold tracking-tight text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              VidyaKosh
            </WebsiteLink>

            {/* Zone 2: 5 concise single-line website navigation links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52607A]"
            >
              {navItems.map((item) => (
                <WebsiteLink
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap shrink-0 transition-colors ${
                    item.active
                      ? 'font-semibold text-[#1D4ED8] underline decoration-[#1D4ED8] decoration-2 underline-offset-8'
                      : 'hover:text-[#1D4ED8]'
                  }`}
                >
                  {item.label}
                </WebsiteLink>
              ))}
            </nav>

            {/* Zone 3: 1 primary website CTA link */}
            <div className="flex items-center shrink-0">
              <WebsiteLink
                href="/pdf-studio"
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
              >
                Upload PDF
              </WebsiteLink>
            </div>
          </div>

          {/* Mobile navigation strip */}
          <nav
            aria-label="Mobile navigation"
            className="flex items-center gap-5 overflow-x-auto border-t border-[#E6ECF5] px-6 py-2.5 text-xs font-medium text-[#52607A] md:hidden"
          >
            <WebsiteLink
              href="/"
              className={`whitespace-nowrap shrink-0 ${
                route.page === 'home' ? 'font-semibold text-[#1D4ED8]' : ''
              }`}
            >
              Home
            </WebsiteLink>
            {navItems.map((item) => (
              <WebsiteLink
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap shrink-0 ${
                  item.active ? 'font-semibold text-[#1D4ED8]' : ''
                }`}
              >
                {item.label}
              </WebsiteLink>
            ))}
          </nav>
        </header>

        <main className="flex-1">
          {(route.page === 'home' || route.page === 'guides' || route.page === 'guide') && (
            <DirectoryView route={route} onOpenInStudio={openGuideInStudio} />
          )}

          {route.page === 'mock-tests' && (
            <MockTestsView defaultLanguage={profile.preferredLanguage} />
          )}

          {route.page === 'pdf-studio' && (
            <PdfStudioView
              studentName={profile.displayName}
              onUpdateStudentName={handleUpdateStudentName}
              defaultLanguage={profile.preferredLanguage}
              initialPack={studioInitialPack}
            />
          )}

          {route.page === 'doubts' && (
            <DoubtsView
              studentName={profile.displayName}
              onUpdateStudentName={handleUpdateStudentName}
              defaultLanguage={profile.preferredLanguage}
            />
          )}

          {route.page === 'study-rooms' && (
            <StudyRoomsView
              studentName={profile.displayName}
              onUpdateStudentName={handleUpdateStudentName}
              defaultLanguage={profile.preferredLanguage}
            />
          )}

          {route.page === 'editorial' && (
            <EditorialPagesView key={route.section} initialSection={route.section} />
          )}
        </main>

        {/* Full 4-Column Website Sitemap & AdSense-Compliant Publisher Footer */}
        <footer className="mt-16 border-t border-[#1E2B4A] bg-[#111C35] text-white no-print">
          <div className="mx-auto max-w-7xl px-6 py-12">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <WebsiteLink
                  href="/"
                  className="font-display text-xl font-semibold text-white hover:underline"
                >
                  VidyaKosh
                </WebsiteLink>
                <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-300">
                  Pan-Indian multilingual student directory and AI-assisted study portal covering
                  Indian History, World Knowledge, Science, Mathematics, and competitive exam prep
                  across 14 Indian languages—free of Google Cloud lock-in with local-first privacy.
                </p>
              </div>

              <div className="lg:col-span-3">
                <h2 className="font-sans text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Study Subjects
                </h2>
                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                  {SUBJECTS.map((subj) => (
                    <li key={subj}>
                      <WebsiteLink
                        href={buildGuidesUrl({ subject: subj })}
                        className="hover:text-white hover:underline"
                      >
                        {subj}
                      </WebsiteLink>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-3">
                <h2 className="font-sans text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Exam Prep &amp; Tools
                </h2>
                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                  <li>
                    <WebsiteLink href="/guides" className="hover:text-white hover:underline">
                      Browse All Study Guides
                    </WebsiteLink>
                  </li>
                  <li>
                    <WebsiteLink href="/mock-tests" className="hover:text-white hover:underline">
                      UPSC, NEET, JEE &amp; State Mock Tests
                    </WebsiteLink>
                  </li>
                  <li>
                    <WebsiteLink href="/pdf-studio" className="hover:text-white hover:underline">
                      AI PDF &amp; Lecture Note Studio
                    </WebsiteLink>
                  </li>
                  <li>
                    <WebsiteLink href="/doubts" className="hover:text-white hover:underline">
                      Multilingual Academic Doubt Forum
                    </WebsiteLink>
                  </li>
                  <li>
                    <WebsiteLink href="/study-rooms" className="hover:text-white hover:underline">
                      Collaborative Study Rooms
                    </WebsiteLink>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-2">
                <h2 className="font-sans text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Publisher &amp; Legal
                </h2>
                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                  <li>
                    <WebsiteLink
                      href={editorialPath('about')}
                      className="hover:text-white hover:underline"
                    >
                      About Us
                    </WebsiteLink>
                  </li>
                  <li>
                    <WebsiteLink
                      href={editorialPath('editorial')}
                      className="hover:text-white hover:underline"
                    >
                      Editorial Policy
                    </WebsiteLink>
                  </li>
                  <li>
                    <WebsiteLink
                      href={editorialPath('privacy')}
                      className="hover:text-white hover:underline"
                    >
                      Privacy &amp; AdSense Policy
                    </WebsiteLink>
                  </li>
                  <li>
                    <WebsiteLink
                      href={editorialPath('terms')}
                      className="hover:text-white hover:underline"
                    >
                      Terms of Service
                    </WebsiteLink>
                  </li>
                  <li>
                    <WebsiteLink
                      href={editorialPath('contact')}
                      className="hover:text-white hover:underline"
                    >
                      Contact Us
                    </WebsiteLink>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#1E2B4A] pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
              <p>
                © {new Date().getFullYear()} VidyaKosh Educational Directory. Built for students
                across India.
              </p>
              <p>
                Local-first privacy · Supports Markdown, Anki CSV, Print PDF &amp; Notion Export
              </p>
            </div>
          </div>
        </footer>

        <CookieConsentBanner />
      </div>
    </ErrorBoundary>
  );
}
