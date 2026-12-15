export type ExamTier = 'central' | 'state';

export interface ExamDefinition {
  id: string;
  name: string;
  shortName: string;
  tier: ExamTier;
  conductingBody: string;
  positiveMark: number;
  negativeMark: number;
  minutesPer10Q: number;
  subjects: string[];
  description: string;
}

export interface CuratedExamQuestion {
  id: string;
  examId: string;
  examName: string;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const FREE_TRIAL_LIMIT = 3;
export const SINGLE_TEST_PRICE_INR = 10;
export const STATE_MONTHLY_PRICE_INR = 150;
export const CENTRAL_MONTHLY_PRICE_INR = 200;

export const CENTRAL_EXAMS: ExamDefinition[] = [
  {
    id: 'upsc-cse',
    name: 'UPSC Civil Services (Prelims GS)',
    shortName: 'UPSC CSE',
    tier: 'central',
    conductingBody: 'Union Public Service Commission',
    positiveMark: 2,
    negativeMark: 0.66,
    minutesPer10Q: 12,
    subjects: [
      'Mixed Full Paper',
      'Indian History & Culture',
      'Indian Polity & Constitution',
      'World Knowledge & International Relations',
      'Indian & World Geography',
      'Economy & Environment',
    ],
    description:
      'Statement-based and conceptual multi-disciplinary questions modeled on UPSC GS Paper I.',
  },
  {
    id: 'neet-ug',
    name: 'NEET-UG Medical Entrance',
    shortName: 'NEET-UG',
    tier: 'central',
    conductingBody: 'National Testing Agency (NTA)',
    positiveMark: 4,
    negativeMark: 1,
    minutesPer10Q: 10,
    subjects: [
      'Mixed Full Paper',
      'Biology (Botany & Zoology)',
      'Organic & Inorganic Chemistry',
      'Physics (Mechanics & Optics)',
    ],
    description:
      'NCERT Class 11–12 line-by-line conceptual, assertion-reason, and numerical medical questions.',
  },
  {
    id: 'jee-main',
    name: 'JEE Main & Advanced (Engineering)',
    shortName: 'JEE Main/Adv',
    tier: 'central',
    conductingBody: 'National Testing Agency (NTA)',
    positiveMark: 4,
    negativeMark: 1,
    minutesPer10Q: 15,
    subjects: [
      'Mixed Full Paper',
      'Mathematics (Calculus & Algebra)',
      'Physics (Electromagnetism & Modern Physics)',
      'Chemistry (Physical & Organic)',
    ],
    description:
      'Analytical multi-concept engineering problems across Calculus, Mechanics, Thermodynamics, and Chemical Kinetics.',
  },
  {
    id: 'ssc-cgl',
    name: 'SSC CGL / CHSL & RRB NTPC',
    shortName: 'SSC / RRB',
    tier: 'central',
    conductingBody: 'Staff Selection Commission / RRB',
    positiveMark: 2,
    negativeMark: 0.5,
    minutesPer10Q: 8,
    subjects: [
      'Mixed Full Paper',
      'World Knowledge & Static GK',
      'Quantitative Aptitude',
      'General Intelligence & Reasoning',
      'General Science & Polity',
    ],
    description:
      'High-speed quantitative, reasoning, static GK, and world organization questions for central government recruitment.',
  },
  {
    id: 'cuet-nda',
    name: 'CUET-UG / NDA & CDS Defence',
    shortName: 'CUET / NDA / CDS',
    tier: 'central',
    conductingBody: 'NTA / UPSC Defence',
    positiveMark: 5,
    negativeMark: 1,
    minutesPer10Q: 10,
    subjects: [
      'Mixed Full Paper',
      'Indian History & Freedom Struggle',
      'World Geography & Defence GK',
      'Mathematics & Science',
      'Social Science & Economics',
    ],
    description:
      'Central university admission and defence academy general ability & domain practice sets.',
  },
];

export const STATE_EXAMS: ExamDefinition[] = [
  {
    id: 'uppsc-pcs',
    name: 'UPPSC PCS (Uttar Pradesh State PSC)',
    shortName: 'UPPSC PCS',
    tier: 'state',
    conductingBody: 'Uttar Pradesh Public Service Commission',
    positiveMark: 1.33,
    negativeMark: 0.44,
    minutesPer10Q: 10,
    subjects: [
      'Mixed Full Paper',
      'Indian History & UP Heritage',
      'Polity, Governance & Economy',
      'Science & Environment',
      'World Knowledge & Current Affairs',
    ],
    description:
      'Combined State/Upper Subordinate Prelims practice in Hindi, English, or Urdu.',
  },
  {
    id: 'bpsc-cce',
    name: 'BPSC Combined Competitive Exam',
    shortName: 'BPSC',
    tier: 'state',
    conductingBody: 'Bihar Public Service Commission',
    positiveMark: 1,
    negativeMark: 0.33,
    minutesPer10Q: 10,
    subjects: [
      'Mixed Full Paper',
      'Modern Indian History & Bihar GK',
      'General Science',
      'Polity & Geography',
      'Mathematics & Reasoning',
    ],
    description:
      'Structured Prelims questions aligned to BPSC CCE pattern across History, Science, and Polity.',
  },
  {
    id: 'rpsc-ras',
    name: 'RPSC RAS & MPPSC State Service',
    shortName: 'RPSC / MPPSC',
    tier: 'state',
    conductingBody: 'State Public Service Commissions',
    positiveMark: 1.33,
    negativeMark: 0.44,
    minutesPer10Q: 10,
    subjects: [
      'Mixed Full Paper',
      'Indian & Regional History',
      'Geography & World Knowledge',
      'Science & Technology',
      'Constitution & Public Policy',
    ],
    description:
      'State civil services practice covering constitutional bodies, regional geography, and general studies.',
  },
  {
    id: 'tnpsc-wbcs-mpsc',
    name: 'TNPSC / WBCS / MPSC / KPSC State Exams',
    shortName: 'TNPSC / WBCS / MPSC',
    tier: 'state',
    conductingBody: 'State Commissions (TN, WB, MH, KA)',
    positiveMark: 1.5,
    negativeMark: 0,
    minutesPer10Q: 10,
    subjects: [
      'Mixed Full Paper',
      'Indian History & State Reform Movements',
      'Science & Mathematics',
      'World GK & Indian Economy',
      'Social Science & Civics',
    ],
    description:
      'Multilingual state PSC preparation in Tamil, Bengali, Marathi, Kannada, Telugu, Gujarati, Malayalam, and English.',
  },
];

export const ALL_EXAMS: ExamDefinition[] = [...CENTRAL_EXAMS, ...STATE_EXAMS];

export const CURATED_CENTRAL_QUESTIONS: CuratedExamQuestion[] = [
  {
    id: 'cur-upsc-1',
    examId: 'upsc-cse',
    examName: 'UPSC CSE Prelims',
    subject: 'Indian Polity & History',
    question:
      'Consider the following statements regarding the Government of India Act, 1935:\n1. It provided for the establishment of an All-India Federation.\n2. It abolished dyarchy in the provinces and introduced provincial autonomy.\nWhich of the statements given above is/are correct?',
    options: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    correctIndex: 2,
    explanation:
      'The Government of India Act, 1935 proposed an All-India Federation (which never came into being as princely states did not join) and replaced provincial dyarchy with provincial autonomy while introducing dyarchy at the Centre.',
  },
  {
    id: 'cur-upsc-2',
    examId: 'upsc-cse',
    examName: 'UPSC CSE Prelims',
    subject: 'World Knowledge & IR',
    question:
      'Which of the following countries border the Red Sea?\n1. Egypt\n2. Saudi Arabia\n3. Yemen\n4. Oman\nSelect the correct answer:',
    options: ['1, 2 and 3 only', '1 and 4 only', '2, 3 and 4 only', '1, 2, 3 and 4'],
    correctIndex: 0,
    explanation:
      'Egypt, Sudan, Eritrea, Djibouti, Saudi Arabia, and Yemen border the Red Sea. Oman borders the Arabian Sea and Gulf of Oman, not the Red Sea.',
  },
  {
    id: 'cur-neet-1',
    examId: 'neet-ug',
    examName: 'NEET-UG',
    subject: 'Biology',
    question:
      'During DNA replication in prokaryotes and eukaryotes, Okazaki fragments are synthesized on the lagging strand in which direction?',
    options: [
      '3′ → 5′ away from the replication fork',
      '5′ → 3′ away from the replication fork',
      '3′ → 5′ toward the replication fork',
      '5′ → 3′ toward the replication fork',
    ],
    correctIndex: 1,
    explanation:
      'DNA polymerase always catalyzes nucleotide addition in the 5′ → 3′ direction. On the lagging strand template, synthesis proceeds discontinuously as Okazaki fragments in the 5′ → 3′ direction away from the replication fork.',
  },
  {
    id: 'cur-neet-2',
    examId: 'neet-ug',
    examName: 'NEET-UG',
    subject: 'Chemistry',
    question:
      'Which of the following compounds exhibits the highest boiling point due to intermolecular hydrogen bonding?',
    options: ['H₂S', 'H₂Se', 'H₂O', 'H₂Te'],
    correctIndex: 2,
    explanation:
      'Water (H₂O) forms strong three-dimensional intermolecular hydrogen bonds due to high electronegativity and small atomic radius of oxygen, giving it an anomalously high boiling point (373 K).',
  },
  {
    id: 'cur-jee-1',
    examId: 'jee-main',
    examName: 'JEE Main',
    subject: 'Mathematics',
    question:
      'If f(x) = ∫₀ˣ (t² − 5t + 6) dt, then the local maximum of f(x) occurs at:',
    options: ['x = 2', 'x = 3', 'x = 5/2', 'x = 0'],
    correctIndex: 0,
    explanation:
      'By Newton-Leibniz rule, f′(x) = x² − 5x + 6 = (x − 2)(x − 3). f″(x) = 2x − 5. At x = 2, f″(2) = −1 < 0, so f(x) attains a local maximum at x = 2.',
  },
  {
    id: 'cur-jee-2',
    examId: 'jee-main',
    examName: 'JEE Main',
    subject: 'Physics',
    question:
      'Two point charges +4q and −q are placed at distance d apart. Where on the line joining them is the net electric field zero?',
    options: [
      'Between the charges at distance d/3 from −q',
      'Outside −q at distance d from −q',
      'Outside +4q at distance d from +4q',
      'Midway between the two charges',
    ],
    correctIndex: 1,
    explanation:
      'For opposite charges, the null point lies outside the smaller magnitude charge (−q). Setting k(4q)/(d + x)² = k(q)/x² gives 2x = d + x ⇒ x = d from −q.',
  },
  {
    id: 'cur-ssc-1',
    examId: 'ssc-cgl',
    examName: 'SSC CGL / RRB',
    subject: 'World Knowledge (GK)',
    question:
      'The headquarters of the International Labour Organization (ILO) and the World Meteorological Organization (WMO) are located in:',
    options: ['Vienna, Austria', 'Geneva, Switzerland', 'Paris, France', 'Rome, Italy'],
    correctIndex: 1,
    explanation:
      'Both ILO (founded 1919) and WMO are headquartered in Geneva, Switzerland.',
  },
];
