export interface LocalStudentProfile {
  displayName: string;
  preferredLanguage: string;
  examTarget: string;
}

export interface LocalStudyNote {
  id: string;
  title: string;
  subject: string;
  topic: string;
  language: string;
  examFocus: string;
  summary: string;
  keyPoints: string[];
  examTips: string[];
  flashcards: Array<{
    front: string;
    back: string;
    difficulty: 'Core' | 'Intermediate' | 'Exam Crucial';
  }>;
  mcqs: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  visibility: 'private' | 'public';
  authorName: string;
  createdAtMs: number;
}

export interface LocalDoubtReply {
  id: string;
  authorName: string;
  body: string;
  createdAtMs: number;
}

export interface LocalDoubtRecord {
  id: string;
  title: string;
  question: string;
  subject: string;
  topic: string;
  language: string;
  examFocus: string;
  aiSummary: string;
  status: 'open' | 'resolved';
  authorName: string;
  replies: LocalDoubtReply[];
  createdAtMs: number;
}

export interface LocalRoomMessage {
  id: string;
  authorName: string;
  language: string;
  text: string;
  kind: 'note' | 'question' | 'resource';
  createdAtMs: number;
}

export interface LocalStudyRoom {
  id: string;
  title: string;
  subject: string;
  language: string;
  examFocus: string;
  description: string;
  sharedOutline: string;
  ownerName: string;
  messages: LocalRoomMessage[];
  updatedAtMs: number;
}

export interface LocalExamAttempt {
  id: string;
  examName: string;
  examTier: 'central' | 'state';
  subjectFocus: string;
  language: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  netScore: number;
  maxScore: number;
  questionStems: string[];
  createdAtMs: number;
}

export interface LocalExamAccountState {
  freeTestsUsed: number;
  singleTestCredits: number;
  activePlan: 'free' | 'state_monthly' | 'central_monthly';
  planExpiresAtMs: number;
  totalTestsTaken: number;
}

const PROFILE_KEY = 'vidyakosh_student_profile_v1';
const NOTES_KEY = 'vidyakosh_study_notes_v1';
const DOUBTS_KEY = 'vidyakosh_doubts_v1';
const ROOMS_KEY = 'vidyakosh_study_rooms_v1';
const ATTEMPTS_KEY = 'vidyakosh_exam_attempts_v1';
const EXAM_ACCOUNT_KEY = 'vidyakosh_exam_account_v1';

const DEFAULT_EXAM_ACCOUNT: LocalExamAccountState = {
  freeTestsUsed: 0,
  singleTestCredits: 0,
  activePlan: 'free',
  planExpiresAtMs: 0,
  totalTestsTaken: 0,
};

const DEFAULT_PROFILE: LocalStudentProfile = {
  displayName: 'Student Learner',
  preferredLanguage: 'English',
  examTarget: 'UPSC / State PSC',
};

const SEED_DOUBTS: LocalDoubtRecord[] = [
  {
    id: 'seed-doubt-1',
    title: 'Difference between Strait of Hormuz and Bab-el-Mandeb in World Geography?',
    question:
      'In UPSC Prelims and SSC CGL World Knowledge questions, I often confuse which seas are connected by the Strait of Hormuz vs Bab-el-Mandeb. Can someone share a simple memory trick?',
    subject: 'World Knowledge (GK)',
    topic: 'World Straits & Maritime Chokepoints',
    language: 'English',
    examFocus: 'UPSC / State PSC',
    aiSummary:
      'Strait of Hormuz connects the Persian Gulf with the Gulf of Oman (Arabian Sea). Bab-el-Mandeb connects the Red Sea with the Gulf of Aden (Indian Ocean).\n\nKey Takeaway: Remember "H-P-O" (Hormuz: Persian to Oman) and "B-R-A" (Bab-el-Mandeb: Red Sea to Aden).',
    status: 'resolved',
    authorName: 'Ananya Verma',
    replies: [
      {
        id: 'seed-reply-1',
        authorName: 'Rohan Kulkarni',
        body: 'Also remember Suez Canal sits at the northern end of the Red Sea connecting to the Mediterranean, while Bab-el-Mandeb is at the southern exit of the Red Sea!',
        createdAtMs: Date.now() - 86400000 * 2,
      },
    ],
    createdAtMs: Date.now() - 86400000 * 3,
  },
  {
    id: 'seed-doubt-2',
    title: 'Why did Non-Cooperation Movement stop right after Chauri Chaura (1922)?',
    question:
      'Was Chauri Chaura the only reason Mahatma Gandhi withdrew the Non-Cooperation Movement in February 1922, or were there organizational factors too?',
    subject: 'Indian History',
    topic: 'Gandhian Era & National Movement',
    language: 'Hindi',
    examFocus: 'UPSC / State PSC',
    aiSummary:
      'The immediate trigger was the violent incident at Chauri Chaura (Gorakhpur, UP) on 5 February 1922, where 22 policemen died. Gandhi believed the masses were not yet trained in strict non-violence (Ahimsa) and feared severe British repression would crush the movement.\n\nKey Takeaway: Bardoli Resolution (Feb 1922) formally suspended the movement so constructive work could rebuild discipline.',
    status: 'open',
    authorName: 'Prashant Tiwari',
    replies: [],
    createdAtMs: Date.now() - 86400000,
  },
];

const SEED_ROOMS: LocalStudyRoom[] = [
  {
    id: 'seed-room-upsc',
    title: 'UPSC & State PSC — Indian History & World GK',
    subject: 'Indian History',
    language: 'English',
    examFocus: 'UPSC / State PSC',
    description:
      'Collaborative revision outline for Modern Indian History, Constitutional Acts, and UN/World Geography chokepoints.',
    sharedOutline:
      'Shared Revision Outline — Modern History & World GK\n\n1. Constitutional Landmarks\n- Regulating Act 1773 -> Governor-General of Bengal\n- Charter Act 1833 -> Governor-General of India\n- GoI Act 1935 -> Provincial Autonomy & Federal Court\n\n2. World Organizations Headquarters\n- ILO, WHO, WTO, WMO -> Geneva, Switzerland\n- UNESCO -> Paris | FAO -> Rome | IAEA -> Vienna',
    ownerName: 'VidyaKosh Study Circle',
    messages: [
      {
        id: 'seed-msg-1',
        authorName: 'Meera Nair',
        language: 'English',
        kind: 'note',
        text: 'Tip: Revise all 5-year plans alongside Green Revolution milestones before attempting State PSC Polity/Economy papers.',
        createdAtMs: Date.now() - 3600000 * 4,
      },
    ],
    updatedAtMs: Date.now() - 3600000 * 2,
  },
  {
    id: 'seed-room-jee-neet',
    title: 'NEET & JEE Sprint — NCERT Physics, Chemistry & Bio',
    subject: 'Science',
    language: 'Hindi',
    examFocus: 'JEE / NEET',
    description:
      'Daily formula checklist, organic name reactions, and NCERT Class 11-12 Biology high-yield diagrams.',
    sharedOutline:
      'High-Yield Formulas & NCERT Pointers\n\n1. Electrostatics & Mechanics\n- Null point for opposite charges lies outside the smaller magnitude charge.\n\n2. Biology & Biomolecules\n- DNA synthesis on both leading & lagging strands is always 5′ -> 3′.',
    ownerName: 'Kabir Joshi',
    messages: [
      {
        id: 'seed-msg-2',
        authorName: 'Sneha Reddy',
        language: 'Hindi',
        kind: 'resource',
        text: 'Use the AI Mock Test Arena for 10-question NEET Biology rapid drills with instant NCERT explanations.',
        createdAtMs: Date.now() - 3600000 * 2,
      },
    ],
    updatedAtMs: Date.now() - 3600000,
  },
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restriction
  }
}

export function generateLocalId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'item';
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  return `${cleanPrefix}_${Date.now()}_${rand}`;
}

export function getStudentProfile(): LocalStudentProfile {
  const loaded = safeRead<Partial<LocalStudentProfile>>(PROFILE_KEY, DEFAULT_PROFILE);
  return {
    displayName: (loaded.displayName || DEFAULT_PROFILE.displayName).slice(0, 60),
    preferredLanguage: loaded.preferredLanguage || DEFAULT_PROFILE.preferredLanguage,
    examTarget: loaded.examTarget || DEFAULT_PROFILE.examTarget,
  };
}

export function saveStudentProfile(profile: LocalStudentProfile): LocalStudentProfile {
  const clean: LocalStudentProfile = {
    displayName: profile.displayName.trim().slice(0, 60) || DEFAULT_PROFILE.displayName,
    preferredLanguage: profile.preferredLanguage || 'English',
    examTarget: profile.examTarget || 'UPSC / State PSC',
  };
  safeWrite(PROFILE_KEY, clean);
  return clean;
}

export function getSavedStudyNotes(): LocalStudyNote[] {
  const notes = safeRead<LocalStudyNote[]>(NOTES_KEY, []);
  return Array.isArray(notes) ? notes : [];
}

export function saveStudyNote(note: LocalStudyNote): LocalStudyNote[] {
  const existing = getSavedStudyNotes();
  const next = [note, ...existing.filter((n) => n.id !== note.id)].slice(0, 60);
  safeWrite(NOTES_KEY, next);
  return next;
}

export function getDoubts(): LocalDoubtRecord[] {
  const stored = safeRead<LocalDoubtRecord[] | null>(DOUBTS_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) return stored;
  safeWrite(DOUBTS_KEY, SEED_DOUBTS);
  return SEED_DOUBTS;
}

export function saveDoubts(doubts: LocalDoubtRecord[]): void {
  safeWrite(DOUBTS_KEY, doubts.slice(0, 80));
}

export function getStudyRooms(): LocalStudyRoom[] {
  const stored = safeRead<LocalStudyRoom[] | null>(ROOMS_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) return stored;
  safeWrite(ROOMS_KEY, SEED_ROOMS);
  return SEED_ROOMS;
}

export function saveStudyRooms(rooms: LocalStudyRoom[]): void {
  safeWrite(ROOMS_KEY, rooms.slice(0, 40));
}

export function getExamAttempts(): LocalExamAttempt[] {
  const list = safeRead<LocalExamAttempt[]>(ATTEMPTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function recordExamAttempt(attempt: LocalExamAttempt): LocalExamAttempt[] {
  const existing = getExamAttempts();
  const next = [attempt, ...existing].slice(0, 50);
  safeWrite(ATTEMPTS_KEY, next);
  return next;
}

export function clearExamAttempts(): void {
  safeWrite(ATTEMPTS_KEY, []);
}

export function getExamAccountState(): LocalExamAccountState {
  const loaded = safeRead<Partial<LocalExamAccountState>>(
    EXAM_ACCOUNT_KEY,
    DEFAULT_EXAM_ACCOUNT,
  );
  return {
    freeTestsUsed: Math.max(0, Number(loaded.freeTestsUsed || 0)),
    singleTestCredits: Math.max(0, Number(loaded.singleTestCredits || 0)),
    activePlan:
      loaded.activePlan === 'central_monthly' || loaded.activePlan === 'state_monthly'
        ? loaded.activePlan
        : 'free',
    planExpiresAtMs: Number(loaded.planExpiresAtMs || 0),
    totalTestsTaken: Math.max(0, Number(loaded.totalTestsTaken || 0)),
  };
}

export function saveExamAccountState(state: LocalExamAccountState): void {
  safeWrite(EXAM_ACCOUNT_KEY, state);
}

