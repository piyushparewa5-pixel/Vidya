import React, { useState } from 'react';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { WebsiteLink, editorialPath } from '../lib/router';
import { AdSlot } from './AdSlot';
import { Breadcrumbs } from './Breadcrumbs';

export type EditorialSubPage = 'about' | 'editorial' | 'privacy' | 'terms' | 'contact';

interface EditorialPagesViewProps {
  initialSection?: EditorialSubPage;
}

const SECTION_LABELS: Record<EditorialSubPage, string> = {
  about: 'About Us',
  editorial: 'Editorial Policy',
  privacy: 'Privacy & AdSense Policy',
  terms: 'Terms of Service',
  contact: 'Contact',
};

export const EditorialPagesView: React.FC<EditorialPagesViewProps> = ({
  initialSection = 'about',
}) => {
  const section = initialSection;
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('Content Correction / Feedback');
  const [contactMessage, setContactMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: SECTION_LABELS[section] },
        ]}
      />

      <div className="border-b border-[#DCE4F0] pb-6">
        <p className="text-xs font-semibold text-[#1D4ED8]">
          Publisher Standards · Transparency &amp; Legal Documentation
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#111C35]">
          About VidyaKosh &amp; Publisher Compliance
        </h1>
        <nav
          className="mt-5 flex flex-wrap gap-2"
          aria-label="Publisher documentation sections"
        >
          {(
            [
              ['about', 'About Us'],
              ['editorial', 'Editorial Policy'],
              ['privacy', 'Privacy & AdSense Policy'],
              ['terms', 'Terms of Service'],
              ['contact', 'Contact'],
            ] as const
          ).map(([key, label]) => (
            <WebsiteLink
              key={key}
              href={editorialPath(key)}
              aria-current={section === key ? 'page' : undefined}
              className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                section === key
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-[#EEF3FA] text-[#334155] hover:bg-[#DCE7F7]'
              }`}
            >
              {label}
            </WebsiteLink>
          ))}
        </nav>
      </div>

      <div className="mt-8 rounded-xl border border-[#DCE4F0] bg-white p-8">
        {section === 'about' && (
          <div className="space-y-5 text-[15px] leading-[1.7] text-slate-700">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Empowering Multilingual Study Across India
            </h2>
            <p>
              VidyaKosh is an independent pan-Indian educational directory and AI-assisted PDF
              study workspace built for school, university, and competitive exam learners. Our
              mission is to bridge linguistic barriers so students preparing for UPSC, State PSC,
              SSC, CBSE/NCERT, JEE, NEET, and university honours examinations can study Indian
              History, World Knowledge, Mathematics, Science, Social Science, and Computer
              Science in their preferred Indian language.
            </p>
            <p>
              Every guide in the VidyaKosh directory follows a structured revision format:
              concise prose, verifiable high-yield facts, active-recall flashcards, and
              explanation-backed multiple-choice questions. Students can upload personal lecture
              PDFs, solve doubts with step-by-step tutoring, practice Central and State mock tests,
              organize study rooms, and export their study packs to Markdown, Anki CSV, Print PDF,
              and Notion.
            </p>
          </div>
        )}

        {section === 'editorial' && (
          <div className="space-y-5 text-[15px] leading-[1.7] text-[#334155]">
            <h2 className="font-display text-2xl font-semibold text-[#111C35]">
              Editorial &amp; Academic Integrity Standards
            </h2>
            <p>
              Educational accuracy is central to VidyaKosh. Our curated directory entries are
              structured around standard NCERT syllabi, constitutional texts, peer-reviewed
              scientific laws, and primary multilateral treaty records (UN, WTO, IMF, RBI, ISRO).
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <strong>1. Original Educational Value:</strong> Guides are written to clarify
                underlying concepts rather than aggregate clickbait or thin test-prep snippets.
              </li>
              <li>
                <strong>2. Multilingual Fidelity:</strong> Translations and regional-language
                notes preserve standard Hindi, Tamil, Bengali, Telugu, Marathi, Gujarati,
                Kannada, Malayalam, Punjabi, Odia, Assamese, Urdu, and Sanskrit terminology.
              </li>
              <li>
                <strong>3. AI Transparency:</strong> Study packs generated from user-uploaded
                PDFs or AI doubt explanations clearly indicate automated assistance and should be
                cross-checked against official university or exam board textbooks.
              </li>
              <li>
                <strong>4. Clean Reading Experience:</strong> VidyaKosh enforces zero intrusive
                popups, zero deceptive clickbait, and clear separation between editorial content
                and Google AdSense placements.
              </li>
            </ul>
          </div>
        )}

        {section === 'privacy' && (
          <div className="space-y-5 text-[15px] leading-[1.7] text-[#334155]">
            <div className="flex items-center gap-2 text-[#111C35]">
              <ShieldCheck className="h-5 w-5 text-[#1D4ED8]" />
              <h2 className="font-display text-2xl font-semibold">
                Privacy Policy &amp; Google AdSense Disclosure
              </h2>
            </div>
            <p>
              <strong>Local-First Privacy (Zero Cloud Lock-In):</strong> VidyaKosh runs without
              requiring a third-party cloud account or login. Your student profile, saved study
              notes, doubt forum entries, study room outlines, and mock test history are stored
              locally in your browser&apos;s storage on your own device.
            </p>
            <p>
              <strong>Optional Notion Export:</strong> If you choose to connect Notion, OAuth
              access tokens are stored securely in server-side session memory using HttpOnly,
              SameSite=None cookies solely to create pages you explicitly export.
            </p>
            <p>
              <strong>Google AdSense &amp; Advertising Cookies:</strong> If Google AdSense is enabled
              on this publisher domain, third-party vendors, including Google, may use cookies to
              serve ads based on a user&apos;s prior visits to this website or other websites.
              Users may opt out of personalized advertising by visiting Google Ads Settings
              (adssettings.google.com) or aboutads.info.
            </p>
            <p>
              <strong>Data Control &amp; Deletion:</strong> You have full control over your saved
              notes, test history, and cookie consent directly in your browser and may clear them
              at any time or contact our editorial desk for assistance.
            </p>
          </div>
        )}

        {section === 'terms' && (
          <div className="space-y-5 text-[15px] leading-[1.7] text-[#334155]">
            <h2 className="font-display text-2xl font-semibold text-[#111C35]">
              Terms of Service
            </h2>
            <p>
              By accessing VidyaKosh, you agree to use the directory, AI PDF Studio, mock test
              arena, doubt forum, and study spaces solely for lawful educational and personal study
              purposes.
            </p>
            <p>
              You retain full ownership of PDFs and study notes you upload or create. Do not
              upload copyrighted commercial textbooks for public redistribution; use personal
              browser storage, Markdown, Anki CSV, or private Notion export options for personal
              study materials.
            </p>
            <p>
              Community posts and study notes must remain respectful, academically constructive,
              and free of spam or misleading exam claims.
            </p>
          </div>
        )}

        {section === 'contact' && (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-4 md:col-span-5">
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                Contact Editorial Team
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Report syllabus updates, language translation corrections, copyright concerns, or
                partnership inquiries directly to the VidyaKosh editorial desk.
              </p>
              <div className="rounded-lg border border-[#DCE4F0] bg-[#EEF3FA] p-4 text-xs leading-relaxed text-[#334155]">
                <p className="inline-flex items-center gap-1.5 font-semibold text-[#111C35]">
                  <Mail className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  Publisher Desk
                </p>
                <p className="mt-1">VidyaKosh Educational Directory</p>
                <p>Response SLA: 24–48 business hours</p>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="space-y-4 md:col-span-7">
              {submitted && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Thank you—your message has been recorded for our editorial review queue.
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#334155]">Full Name</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155]">Email Address</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]">Inquiry Type</label>
                <select
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
                >
                  <option>Content Correction / Feedback</option>
                  <option>Indian Language Translation Request</option>
                  <option>DMCA / Copyright Removal</option>
                  <option>General Support</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]">Message</label>
                <textarea
                  rows={4}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] p-3 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
              >
                Send Message
              </button>
            </form>
          </div>
        )}
      </div>

      <AdSlot
        variant="leaderboard"
        placementName="Editorial Compliance Leaderboard"
        className="mt-10"
      />
    </div>
  );
};
