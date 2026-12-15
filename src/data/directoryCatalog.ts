export interface LanguageOption {
  code: string;
  label: string;
  nativeName: string;
  regionHint: string;
}

export const INDIAN_LANGUAGES: LanguageOption[] = [
  { code: 'English', label: 'English', nativeName: 'English', regionHint: 'All-India Medium' },
  { code: 'Hindi', label: 'Hindi', nativeName: 'हिन्दी', regionHint: 'North & Central India' },
  { code: 'Bengali', label: 'Bengali', nativeName: 'বাংলা', regionHint: 'West Bengal & Tripura' },
  { code: 'Tamil', label: 'Tamil', nativeName: 'தமிழ்', regionHint: 'Tamil Nadu & Puducherry' },
  { code: 'Telugu', label: 'Telugu', nativeName: 'తెలుగు', regionHint: 'Andhra Pradesh & Telangana' },
  { code: 'Marathi', label: 'Marathi', nativeName: 'मराठी', regionHint: 'Maharashtra & Goa' },
  { code: 'Gujarati', label: 'Gujarati', nativeName: 'ગુજરાતી', regionHint: 'Gujarat' },
  { code: 'Kannada', label: 'Kannada', nativeName: 'ಕನ್ನಡ', regionHint: 'Karnataka' },
  { code: 'Malayalam', label: 'Malayalam', nativeName: 'മലയാളം', regionHint: 'Kerala' },
  { code: 'Punjabi', label: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', regionHint: 'Punjab & Chandigarh' },
  { code: 'Odia', label: 'Odia', nativeName: 'ଓଡ଼ିଆ', regionHint: 'Odisha' },
  { code: 'Assamese', label: 'Assamese', nativeName: 'অসমীয়া', regionHint: 'Assam & Northeast' },
  { code: 'Urdu', label: 'Urdu', nativeName: 'اردو', regionHint: 'Pan-India Schedule VIII' },
  { code: 'Sanskrit', label: 'Sanskrit', nativeName: 'संस्कृतम्', regionHint: 'Classical & NCERT' },
];

export const SUBJECTS = [
  'Indian History',
  'World Knowledge (GK)',
  'Mathematics',
  'Science',
  'Social Science',
  'Computer Science',
] as const;

export type SubjectName = (typeof SUBJECTS)[number];

export const EXAM_FOCUSES = [
  'UPSC / State PSC',
  'CBSE / NCERT',
  'JEE / NEET',
  'SSC / Banking / CUET',
  'University & Honours',
] as const;

export type ExamFocus = (typeof EXAM_FOCUSES)[number];

export interface DirectoryGuide {
  id: string;
  title: string;
  subject: SubjectName;
  topic: string;
  language: string;
  examFocus: ExamFocus;
  readTime: string;
  image?: string;
  overview: string;
  sections: Array<{ heading: string; body: string }>;
  keyPoints: string[];
  examTips: string[];
  flashcards: Array<{ front: string; back: string; difficulty: 'Core' | 'Intermediate' | 'Exam Crucial' }>;
  mcqs: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export const HERO_EDITORIAL_IMAGE = '/src/assets/images/hero_study_editorial_1797343251915.jpg';
export const HISTORY_EDITORIAL_IMAGE = '/src/assets/images/subject_indian_history_1797343250305.jpg';
export const STEM_EDITORIAL_IMAGE = '/src/assets/images/subject_stem_notes_1797343250828.jpg';
export const COLLAB_ROOM_IMAGE = '/src/assets/images/collab_study_room_1797343252332.jpg';

export const DIRECTORY_GUIDES: DirectoryGuide[] = [
  {
    id: 'indus-maurya-statecraft',
    title: 'Indus Valley Urbanism & Mauryan Statecraft',
    subject: 'Indian History',
    topic: 'Ancient India · Harappa, Ashoka & Kautilya',
    language: 'English',
    examFocus: 'UPSC / State PSC',
    readTime: '7 min read',
    image: HISTORY_EDITORIAL_IMAGE,
    overview:
      'From the grid-planned citadels of Mohenjo-daro and Dholavira to the centralised administrative apparatus of the Mauryan Empire under Chandragupta and Ashoka, ancient Indian polity established enduring benchmarks in urban sanitation, standardized weights, epigraphy, and state ethics.',
    sections: [
      {
        heading: 'Harappan Town Planning & Trade Networks',
        body: 'Mature Harappan centres (c. 2600–1900 BCE) were divided into a raised western Citadel and a Lower Town laid out along cardinal grid streets. Baked bricks in a standardized 4:2:1 ratio, covered corbelled drains, the Great Bath at Mohenjo-daro, and the tidal dockyard at Lothal demonstrate advanced civic engineering. Dilmun (Bahrain), Magan (Oman), and Meluhha (Indus region) attest to maritime trade with Mesopotamia.',
      },
      {
        heading: 'Mauryan Administration & Ashokan Dhamma',
        body: 'Following the Nanda overthrow (321 BCE), Chandragupta Maurya consolidated northern and western India with guidance from Kautilya, whose Arthashastra outlines the Saptanga (seven-limb) theory of the state. Ashoka’s Major and Minor Rock Edicts—inscribed primarily in Prakrit using Brahmi script (and Kharosthi in the northwest)—articulate Dhamma as civic tolerance, non-violence, and welfare administration through Dhamma Mahamattas.',
      },
    ],
    keyPoints: [
      'Dholavira (Gujarat) uniquely featured a three-tier town division and monumental stone reservoirs.',
      'Binary and decimal weight systems made of chert cubes unified Harappan commerce.',
      'James Prinsep deciphered the Brahmi and Kharosthi scripts in 1837.',
      'Major Rock Edict XIII documents the Kalinga War and Ashoka’s turn from Bherighosha to Dhammaghosha.',
      'Mauryan provinces were governed from Taxila, Ujjayini, Tosali, and Suvarnagiri.',
    ],
    examTips: [
      'Always map Harappan sites to their river basins (e.g., Kalibangan on Ghaggar, Lothal on Bhogava).',
      'Distinguish between Ashoka’s personal Buddhist faith (Bhabru Edict) and public Dhamma policy.',
    ],
    flashcards: [
      {
        front: 'Which Harappan site is noted for a tidal dockyard and bead-making factory?',
        back: 'Lothal in Gujarat (on the Bhogava river near the Gulf of Khambhat).',
        difficulty: 'Core',
      },
      {
        front: 'What are the seven limbs (Saptanga) in Kautilya’s Arthashastra?',
        back: 'Swami (King), Amatya (Ministers), Janapada (Territory/People), Durga (Fort), Kosha (Treasury), Danda (Army), and Mitra (Ally).',
        difficulty: 'Exam Crucial',
      },
      {
        front: 'Which Ashokan edict mentions the Kalinga War and remorse?',
        back: 'Major Rock Edict XIII.',
        difficulty: 'Core',
      },
    ],
    mcqs: [
      {
        question: 'Which pair of Indus Valley sites and modern Indian states is correctly matched?',
        options: [
          'Banawali — Rajasthan',
          'Rakhigarhi — Haryana',
          'Dholavira — Punjab',
          'Alamgirpur — Gujarat',
        ],
        correctIndex: 1,
        explanation:
          'Rakhigarhi is located in Hisar district, Haryana. Banawali is also in Haryana, Dholavira is in Gujarat, and Alamgirpur is in Uttar Pradesh.',
      },
      {
        question: 'In which script were Ashoka’s Kandahar bilingual edicts written?',
        options: ['Brahmi and Tamil', 'Greek and Aramaic', 'Devanagari and Pali', 'Grantha and Kharosthi'],
        correctIndex: 1,
        explanation:
          'The Kandahar edicts (Shar-i-Kuna) in Afghanistan were inscribed in Greek and Aramaic to reach northwestern populations.',
      },
    ],
  },
  {
    id: 'indian-freedom-movement-hindi',
    title: 'भारतीय स्वतंत्रता संग्राम: 1857 से 1947 तक प्रमुख चरण',
    subject: 'Indian History',
    topic: 'Modern India · 1857 Revolt, Gandhian Era & Independence',
    language: 'Hindi',
    examFocus: 'UPSC / State PSC',
    readTime: '6 min read',
    overview:
      '1857 के प्रथम स्वतंत्रता संग्राम से लेकर 1947 में भारत की स्वतंत्रता तक का इतिहास भारतीय राष्ट्रीय चेतना के क्रमिक विकास को दर्शाता है। इसमें सामाजिक-धार्मिक सुधार आंदोलन, भारतीय राष्ट्रीय कांग्रेस की स्थापना, स्वदेशी आंदोलन और गांधीवादी जन-आंदोलनों की निर्णायक भूमिका रही।',
    sections: [
      {
        heading: '1857 का विद्रोह एवं कांग्रेस का उदय (1885–1905)',
        body: '10 मई 1857 को मेरठ से प्रारंभ हुआ विद्रोह दिल्ली, कानपुर, लखनऊ, झांसी और जगदीशपुर तक फैला। 1858 के भारत शासन अधिनियम के बाद सत्ता ईस्ट इंडिया कंपनी से ब्रिटिश क्राउन को हस्तांतरित हुई। 28 दिसंबर 1885 को बंबई में ए.ओ. ह्यूम के सहयोग से व्योमेश चंद्र बनर्जी की अध्यक्षता में भारतीय राष्ट्रीय कांग्रेस की स्थापना हुई।',
      },
      {
        heading: 'गांधीवादी जन-आंदोलन (1917–1947)',
        body: 'चंपारण सत्याग्रह (1917), खेड़ा व अहमदाबाद मिल हड़ताल (1918) के बाद महात्मा गांधी ने असहयोग आंदोलन (1920–22), सविनय अवज्ञा व दांडी मार्च (1930) तथा भारत छोड़ो आंदोलन (8 अगस्त 1942) का नेतृत्व किया। सुभाष चंद्र बोस की आज़ाद हिंद फौज और नौसेना विद्रोह (1946) ने ब्रिटिश शासन की नींव हिला दी।',
      },
    ],
    keyPoints: [
      'बंगाल विभाजन (1905) के विरोध में स्वदेशी एवं बहिष्कार आंदोलन प्रारंभ हुआ।',
      '1929 के लाहौर अधिवेशन (अध्यक्ष: जवाहरलाल नेहरू) में पूर्ण स्वराज का प्रस्ताव पारित हुआ।',
      '12 मार्च 1930 को साबरमती आश्रम से दांडी तक 240 मील की नमक यात्रा शुरू हुई।',
      '1942 के भारत छोड़ो आंदोलन में गांधीजी ने "करो या मरो" का नारा दिया।',
    ],
    examTips: [
      'प्रमुख कांग्रेस अधिवेशनों के वर्ष, स्थान और अध्यक्ष की कालानुक्रमिक तालिका बनाकर याद करें।',
      '1919 और 1935 के अधिनियमों के बीच द्वैध शासन (Dyarchy) के अंतर पर विशेष ध्यान दें।',
    ],
    flashcards: [
      {
        front: 'भारतीय राष्ट्रीय कांग्रेस के किस अधिवेशन में "पूर्ण स्वराज" का लक्ष्य घोषित किया गया?',
        back: 'लाहौर अधिवेशन, दिसंबर 1929 (अध्यक्ष: पंडित जवाहरलाल नेहरू)।',
        difficulty: 'Core',
      },
      {
        front: 'चंपारण सत्याग्रह (1917) किस कृषि प्रणाली के विरुद्ध था?',
        back: 'तीनकठिया प्रणाली (जिसमें किसानों को अपनी भूमि के 3/20वें हिस्से पर नील की खेती करनी पड़ती थी)।',
        difficulty: 'Exam Crucial',
      },
    ],
    mcqs: [
      {
        question: 'असहयोग आंदोलन को किस घटना के बाद स्थगित किया गया था?',
        options: ['जालियांवाला बाग हत्याकांड', 'चौरी-चौरा घटना (1922)', 'काकोरी कांड', 'गांधी-इरविन समझौता'],
        correctIndex: 1,
        explanation: '5 फरवरी 1922 को गोरखपुर के चौरी-चौरा में हुई हिंसक घटना के बाद गांधीजी ने असहयोग आंदोलन वापस ले लिया।',
      },
    ],
  },
  {
    id: 'world-gk-international-orgs',
    title: 'United Nations, Bretton Woods & Global Groupings for Indian Exams',
    subject: 'World Knowledge (GK)',
    topic: 'International Organizations · UN, IMF, BRICS, G20 & ASEAN',
    language: 'English',
    examFocus: 'SSC / Banking / CUET',
    readTime: '8 min read',
    overview:
      'World Knowledge questions in UPSC Prelims, SSC CGL, CDS, Banking, and CUET frequently test the headquarters, founding treaties, voting mechanisms, and India’s membership status across major international institutions and multilateral groupings.',
    sections: [
      {
        heading: 'The United Nations System & Specialized Agencies',
        body: 'Established on 24 October 1945 via the San Francisco Charter, the UN operates through six principal organs: General Assembly, Security Council (5 permanent veto members: USA, UK, France, Russia, China + 10 elected two-year members), ECOSOC, Secretariat, International Court of Justice (seated at The Hague, Netherlands—the only principal organ outside New York), and the Trusteeship Council.',
      },
      {
        heading: 'Bretton Woods Twins, WTO & Regional Blocs',
        body: 'The 1944 Bretton Woods Conference created the IMF (Washington, D.C., managing balance-of-payments stability and Special Drawing Rights) and the World Bank (IBRD/IDA). The World Trade Organization (Geneva, 1995) succeeded GATT via the Marrakesh Agreement. India is a founding member of BRICS and G20 (hosting the 2023 New Delhi Summit where the African Union joined G20), and a member of SCO and Quad, while holding Dialogue Partner status with ASEAN.',
      },
    ],
    keyPoints: [
      'UNESCO HQ: Paris · WHO & ILO & WTO HQ: Geneva · FAO & WFP HQ: Rome · IAEA HQ: Vienna.',
      'ICJ (The Hague) has 15 judges elected for 9-year terms.',
      'BRICS expanded in 2024–2025 to include Egypt, Ethiopia, Iran, UAE, and Indonesia alongside Brazil, Russia, India, China, South Africa.',
      'New Development Bank (BRICS Bank) is headquartered in Shanghai; AIIB is headquartered in Beijing.',
      'SAARC (est. 1985, Dhaka Charter) has its Secretariat in Kathmandu, Nepal.',
    ],
    examTips: [
      'Group agencies by city (Geneva = Trade/Health/Labour/Meteorology; Vienna = Atomic Energy/Industrial Dev; Rome = Food/Agriculture).',
      'Memorize India’s exact membership status: Member of Quad, SCO, BRICS, G20, BIMSTEC; NOT a member of ASEAN or NATO or APEC.',
    ],
    flashcards: [
      {
        front: 'Which is the only principal organ of the United Nations NOT located in New York?',
        back: 'The International Court of Justice (ICJ), located at the Peace Palace in The Hague, Netherlands.',
        difficulty: 'Core',
      },
      {
        front: 'Through which agreement was the World Trade Organization (WTO) established in 1995?',
        back: 'The Marrakesh Agreement (signed in 1994, replacing GATT).',
        difficulty: 'Exam Crucial',
      },
      {
        front: 'Where is the headquarters of BIMSTEC located?',
        back: 'Dhaka, Bangladesh (established in 1997 via the Bangkok Declaration).',
        difficulty: 'Intermediate',
      },
    ],
    mcqs: [
      {
        question: 'Which city hosts the headquarters of the International Atomic Energy Agency (IAEA) and OPEC?',
        options: ['Geneva', 'Vienna', 'Brussels', 'Nairobi'],
        correctIndex: 1,
        explanation:
          'Both IAEA and OPEC are headquartered in Vienna, Austria. Nairobi hosts UNEP and UN-Habitat.',
      },
      {
        question: 'Which regional bloc joined the G20 as a permanent member during India’s 2023 New Delhi Presidency?',
        options: ['ASEAN', 'African Union', 'Mercosur', 'Arab League'],
        correctIndex: 1,
        explanation:
          'At the 2023 G20 New Delhi Summit, the 55-member African Union was inducted as a permanent member of the G20.',
      },
    ],
  },
  {
    id: 'world-geography-straits-canals',
    title: 'World Geography: Strategic Straits, Canals, Deserts & Capitals',
    subject: 'World Knowledge (GK)',
    topic: 'World Physical & Political Geography for Competitive Exams',
    language: 'English',
    examFocus: 'UPSC / State PSC',
    readTime: '6 min read',
    overview:
      'World physical geography is a staple across Indian civil services and railway/SSC examinations. Understanding maritime choke points, transcontinental mountain chains, ocean currents, and sovereign capitals sharpens both static GK and geopolitical current affairs.',
    sections: [
      {
        heading: 'Strategic Maritime Straits & Canals',
        body: 'The Strait of Malacca (between Malay Peninsula and Sumatra) links the Indian Ocean to the South China Sea. The Strait of Hormuz connects the Persian Gulf with the Gulf of Oman, while Bab-el-Mandeb joins the Red Sea to the Gulf of Aden. The Suez Canal (Egypt, opened 1869) links the Mediterranean and Red Seas; the Panama Canal links the Atlantic and Pacific Oceans.',
      },
      {
        heading: 'Major Mountain Systems, Grasslands & Deserts',
        body: 'Young fold mountains include the Himalayas, Alps, Andes (longest continental range), and Rockies. Temperate grasslands carry regional names frequently tested in exams: Steppes (Eurasia), Prairies (North America), Pampas (Argentina), Veld (South Africa), and Downs (Australia). Key cold currents include Humboldt/Peru, Benguela, and Oyashio.',
      },
    ],
    keyPoints: [
      'Bering Strait separates Asia (Russia) and North America (USA) and aligns near the International Date Line.',
      'Strait of Gibraltar separates Spain (Europe) and Morocco (Africa), connecting the Atlantic to the Mediterranean.',
      'Atacama Desert (Chile) is the driest non-polar desert on Earth due to the cold Humboldt Current.',
      'Lake Baikal (Siberia, Russia) is the deepest freshwater lake in the world.',
    ],
    examTips: [
      'Always read straits in pairs: what water bodies they connect AND what landmasses they separate.',
      'Pair every desert with the ocean current or rain-shadow mountain chain responsible for its aridity.',
    ],
    flashcards: [
      {
        front: 'Which strait connects the Red Sea to the Gulf of Aden?',
        back: 'Bab-el-Mandeb Strait (between Yemen on the Arabian Peninsula and Djibouti/Eritrea in the Horn of Africa).',
        difficulty: 'Exam Crucial',
      },
      {
        front: 'What are the temperate grasslands of South Africa and Argentina called?',
        back: 'Veld (South Africa) and Pampas (Argentina/Uruguay).',
        difficulty: 'Core',
      },
    ],
    mcqs: [
      {
        question: 'Which canal connects the Atlantic Ocean and the Pacific Ocean across Central America?',
        options: ['Kiel Canal', 'Suez Canal', 'Panama Canal', 'Erie Canal'],
        correctIndex: 2,
        explanation: 'The Panama Canal connects the Caribbean Sea (Atlantic) to the Gulf of Panama (Pacific).',
      },
    ],
  },
  {
    id: 'world-history-revolutions',
    title: 'World History: Industrial Revolution, French Revolution & Cold War',
    subject: 'World Knowledge (GK)',
    topic: 'Modern World History · Revolutions, World Wars & Decolonization',
    language: 'English',
    examFocus: 'CBSE / NCERT',
    readTime: '7 min read',
    overview:
      'From the storming of the Bastille in 1789 and Britain’s mechanized textile mills to the ideological bipolarity of the Cold War, modern world history explains the constitutional ideals, economic systems, and international borders studied in NCERT Class 9–12 and UPSC Mains.',
    sections: [
      {
        heading: 'The French Revolution (1789) & Industrial Transformation',
        body: 'Driven by fiscal crisis, the rigid Three Estates hierarchy, and Enlightenment ideas of Rousseau, Montesquieu, and Voltaire, the French Revolution proclaimed the Declaration of the Rights of Man and Citizen ("Liberty, Equality, Fraternity"). Simultaneously, Britain’s First Industrial Revolution—powered by coal, iron, steam engines (James Watt), and the Spinning Jenny—reshaped global labour and colonial trade.',
      },
      {
        heading: 'World Wars, Non-Aligned Movement & Cold War (1945–1991)',
        body: 'The Treaty of Versailles (1919) failed to secure lasting peace, culminating in World War II (1939–1945). Post-war decolonization across Asia and Africa coincided with the US–USSR Cold War. India, alongside Yugoslavia, Egypt, Indonesia, and Ghana, pioneered the Non-Aligned Movement (NAM, Belgrade 1961) to preserve sovereign foreign policy.',
      },
    ],
    keyPoints: [
      'Montesquieu’s "The Spirit of the Laws" proposed separation of powers into legislative, executive, and judicial branches.',
      '1917 Russian Revolution led to the formation of the USSR; 1929 Great Depression began with the Wall Street Crash.',
      'Marshall Plan (1948) financed Western European post-war reconstruction.',
      'Bandung Conference (1955) laid the Afro-Asian foundation for the 1961 Belgrade NAM Summit.',
    ],
    examTips: [
      'Connect French Enlightenment thinkers directly to articles of the Indian Constitution (e.g., Liberty, Equality, Fraternity in the Preamble).',
    ],
    flashcards: [
      {
        front: 'In which year and city was the first formal Summit of the Non-Aligned Movement (NAM) held?',
        back: '1961 in Belgrade (Yugoslavia), following the 1955 Bandung Conference.',
        difficulty: 'Core',
      },
      {
        front: 'Which French philosopher wrote "The Social Contract"?',
        back: 'Jean-Jacques Rousseau (1762), arguing that sovereignty rests with the general will of the people.',
        difficulty: 'Core',
      },
    ],
    mcqs: [
      {
        question: 'Which treaty formally ended World War I between the Allied Powers and Germany?',
        options: ['Treaty of Westphalia', 'Treaty of Versailles', 'Treaty of Brest-Litovsk', 'Treaty of Ghent'],
        correctIndex: 1,
        explanation: 'The Treaty of Versailles was signed on 28 June 1919, imposing territorial and reparation terms on Germany.',
      },
    ],
  },
  {
    id: 'calculus-limits-integrals',
    title: 'Differential & Integral Calculus: Limits, Continuity & Definite Integrals',
    subject: 'Mathematics',
    topic: 'Calculus · Continuity, Maxima-Minima & King’s Property',
    language: 'English',
    examFocus: 'JEE / NEET',
    readTime: '7 min read',
    image: STEM_EDITORIAL_IMAGE,
    overview:
      'Calculus forms over 35% of JEE Main and Advanced Mathematics and underpins NCERT Class 12 Mathematics. Mastering epsilon-delta intuition, L’Hôpital’s rule boundaries, monotonicity, and symmetry properties of definite integrals unlocks high-speed accuracy.',
    sections: [
      {
        heading: 'Limits, Continuity & Differentiability',
        body: 'A function f(x) is continuous at x = a iff lim(x→a⁻) f(x) = lim(x→a⁺) f(x) = f(a). Differentiability implies continuity, though the converse fails at sharp corners such as f(x) = |x| at x = 0. Standard indeterminate forms (0/0, ∞/∞, 1^∞) are resolved cleanly using Taylor expansions or L’Hôpital’s rule.',
      },
      {
        heading: 'Definite Integration & King’s Property',
        body: 'By the Fundamental Theorem of Calculus, ∫ₐᵇ f(x) dx = F(b) − F(a). King’s Property—∫ₐᵇ f(x) dx = ∫ₐᵇ f(a + b − x) dx—often eliminates trigonometric or logarithmic asymmetry in a single substitution, while Leibniz’s rule differentiates under the integral sign with variable limits.',
      },
    ],
    keyPoints: [
      'For 1^∞ form: lim f(x)^g(x) = exp(lim g(x)·(f(x) − 1)).',
      'Mean Value Theorem (Lagrange): f′(c) = [f(b) − f(a)] / (b − a) for continuous on [a,b], differentiable on (a,b).',
      'Even/odd symmetry: ∫₋ₐᵃ f(x) dx = 0 when f(x) is odd, and 2∫₀ᵃ f(x) dx when f(x) is even.',
    ],
    examTips: [
      'Check differentiability at piecewise boundaries and points where expressions inside |·| vanish.',
      'Prefer Maclaurin series (sin x, cos x, eˣ, ln(1+x)) over repeated L’Hôpital differentiation to avoid algebraic slips.',
    ],
    flashcards: [
      {
        front: 'State King’s Property for definite integrals.',
        back: '∫ₐᵇ f(x) dx = ∫ₐᵇ f(a + b − x) dx.',
        difficulty: 'Core',
      },
      {
        front: 'Give an example of a function continuous everywhere but not differentiable at x = 0.',
        back: 'f(x) = |x| (left-hand derivative = −1, right-hand derivative = +1).',
        difficulty: 'Core',
      },
    ],
    mcqs: [
      {
        question: 'What is the value of ∫₋₂² (x³ + sin x) dx?',
        options: ['4', '2', '0', '−2'],
        correctIndex: 2,
        explanation: 'Both x³ and sin x are odd functions, so their sum is odd. Integrating an odd function over symmetric limits [−2, 2] yields 0.',
      },
    ],
  },
  {
    id: 'science-thermodynamics-isro',
    title: 'Thermodynamics, Electromagnetism & ISRO Space Missions',
    subject: 'Science',
    topic: 'Physics & Space Science · Laws of Thermodynamics & Chandrayaan',
    language: 'English',
    examFocus: 'JEE / NEET',
    readTime: '6 min read',
    overview:
      'Connecting classical physics principles—laws of thermodynamics, Carnot efficiency, and electromagnetic induction—with India’s modern scientific milestones such as Chandrayaan-3, Aditya-L1, and Gaganyaan bridges competitive STEM preparation and general science literacy.',
    sections: [
      {
        heading: 'Thermodynamic Laws & Reversible Engines',
        body: 'The First Law (dQ = dU + dW) expresses energy conservation, where internal energy U of an ideal gas depends strictly on absolute temperature T. The Second Law governs entropy and bounds any heat engine’s efficiency below the Carnot limit η = 1 − T_cold / T_hot (temperatures in Kelvin).',
      },
      {
        heading: 'ISRO Launch Vehicles & Deep-Space Milestones',
        body: 'PSLV (Polar Satellite Launch Vehicle) serves as India’s reliable workhorse for sun-synchronous orbits, while LVM3 (formerly GSLV Mk-III) uses a cryogenic upper stage (CE-20) for heavy geostationary and lunar payloads. Chandrayaan-3 achieved India’s historic lunar south-polar soft landing (Shiv Shakti Point, 23 August 2023), followed by Aditya-L1 at the Sun–Earth Lagrange Point L1.',
      },
    ],
    keyPoints: [
      'Isothermal process: ΔT = 0 ⇒ ΔU = 0; Adiabatic process: dQ = 0 ⇒ PV^γ = constant.',
      'Faraday’s Law: Induced EMF ε = −dΦ_B / dt; Lenz’s law reflects conservation of energy.',
      'National Space Day in India is observed on 23 August commemorating Chandrayaan-3.',
    ],
    examTips: [
      'Always convert Celsius to Kelvin before computing Carnot efficiency or ideal gas ratios.',
    ],
    flashcards: [
      {
        front: 'Which Lagrange point hosts India’s solar observatory Aditya-L1?',
        back: 'Sun–Earth Lagrange Point L1 (approx. 1.5 million km from Earth toward the Sun).',
        difficulty: 'Exam Crucial',
      },
      {
        front: 'What is the Carnot efficiency of an engine operating between 600 K and 300 K?',
        back: 'η = 1 − (300 / 600) = 0.50 (50%).',
        difficulty: 'Core',
      },
    ],
    mcqs: [
      {
        question: 'In an adiabatic expansion of an ideal gas, which physical quantity decreases?',
        options: ['Entropy', 'Temperature', 'Specific heat ratio γ', 'Number of moles'],
        correctIndex: 1,
        explanation: 'Since dQ = 0, positive expansion work dW > 0 comes from internal energy (dU = −dW < 0), lowering temperature.',
      },
    ],
  },
  {
    id: 'indian-constitution-polity',
    title: 'Constitution of India: Fundamental Rights, DPSP & Federal Structure',
    subject: 'Social Science',
    topic: 'Indian Polity · Articles 12–51, Writs & Constitutional Amendments',
    language: 'English',
    examFocus: 'UPSC / State PSC',
    readTime: '8 min read',
    overview:
      'Adopted on 26 November 1949 and enforced on 26 January 1950, the Constitution of India balances enforceable individual Fundamental Rights (Part III) with socio-economic Directive Principles of State Policy (Part IV) within a quasi-federal parliamentary democracy.',
    sections: [
      {
        heading: 'Fundamental Rights (Articles 12–35) & Constitutional Remedies',
        body: 'Part III guarantees six Fundamental Rights: Right to Equality (Arts 14–18), Right to Freedom (Arts 19–22), Right against Exploitation (Arts 23–24), Freedom of Religion (Arts 25–28), Cultural and Educational Rights (Arts 29–30), and Right to Constitutional Remedies (Art 32—called the "heart and soul" by Dr. B.R. Ambedkar). Five writs—Habeas Corpus, Mandamus, Prohibition, Certiorari, and Quo Warranto—enforce these rights.',
      },
      {
        heading: 'Directive Principles, Fundamental Duties & Basic Structure',
        body: 'Part IV (Arts 36–51, inspired by the Irish Constitution) guides governance toward social and economic democracy, while Part IV-A (Art 51A, added by the 42nd Amendment 1976 via the Swaran Singh Committee) lists Fundamental Duties. In Kesavananda Bharati v. State of Kerala (1973), a 13-judge Supreme Court bench held that Parliament cannot alter the Constitution’s "Basic Structure."',
      },
    ],
    keyPoints: [
      '44th Amendment (1978) moved Right to Property from Fundamental Rights (Art 31) to a legal right under Art 300A.',
      'Article 21A (86th Amendment, 2002) guarantees free and compulsory education for ages 6–14.',
      '73rd & 74th Constitutional Amendments (1992) gave constitutional status to Panchayati Raj and Municipalities.',
      'Schedule VII divides powers across Union, State, and Concurrent Lists.',
    ],
    examTips: [
      'Distinguish Article 32 (Supreme Court writ jurisdiction — itself a Fundamental Right) from Article 226 (High Court writ jurisdiction — wider scope covering legal rights too).',
    ],
    flashcards: [
      {
        front: 'Which Supreme Court writ is issued to inquire into the legality of a person holding a public office?',
        back: 'Quo Warranto ("by what authority").',
        difficulty: 'Exam Crucial',
      },
      {
        front: 'Which landmark 1973 Supreme Court judgment established the Basic Structure Doctrine?',
        back: 'Kesavananda Bharati v. State of Kerala (1973).',
        difficulty: 'Core',
      },
    ],
    mcqs: [
      {
        question: 'Which Constitutional Amendment added Fundamental Duties (Article 51A) to the Constitution of India?',
        options: ['42nd Amendment, 1976', '44th Amendment, 1978', '73rd Amendment, 1992', '86th Amendment, 2002'],
        correctIndex: 0,
        explanation: 'Based on the Swaran Singh Committee recommendations, the 42nd Amendment Act (1976) inserted Part IV-A and Article 51A.',
      },
    ],
  },
  {
    id: 'social-science-monsoon-rbi',
    title: 'Indian Monsoon System, River Basins & RBI Monetary Policy',
    subject: 'Social Science',
    topic: 'Indian Geography & Economy · ITCZ, Himalayan Rivers & Repo Tools',
    language: 'English',
    examFocus: 'CBSE / NCERT',
    readTime: '6 min read',
    overview:
      'Understanding India’s socio-economic geography requires linking seasonal atmospheric dynamics—such as the Inter-Tropical Convergence Zone (ITCZ) shift and El Niño—with perennial Himalayan river systems and the Reserve Bank of India’s inflation-targeting monetary instruments.',
    sections: [
      {
        heading: 'Mechanism of the Indian Monsoon & Drainage Systems',
        body: 'During summer, intense heating over the Tibetan Plateau shifts the ITCZ northward, drawing moisture-laden South-West Monsoon winds across the Arabian Sea and Bay of Bengal branches. India’s drainage splits into snow-fed perennial Himalayan rivers (Indus, Ganga, Brahmaputra) and rain-fed Peninsular rivers (Godavari—largest Peninsular basin, Krishna, Kaveri, plus west-flowing Narmada and Tapi in rift valleys).',
      },
      {
        heading: 'Reserve Bank of India & Monetary Policy Committee (MPC)',
        body: 'Established under the RBI Act, 1934 (nationalized 1949), the RBI sets policy rates through its six-member Monetary Policy Committee targeting CPI inflation at 4% (±2%). Quantitative tools include Repo Rate, Reverse Repo / SDF, Cash Reserve Ratio (CRR), Statutory Liquidity Ratio (SLR), and Open Market Operations (OMO).',
      },
    ],
    keyPoints: [
      'Narmada and Tapi flow westward into the Arabian Sea through rift valleys and form estuaries, not deltas.',
      'Tamil Nadu’s Coromandel Coast receives peak rainfall from the Retreating (North-East) Monsoon in October–December.',
      'Raising the Repo Rate tightens liquidity to curb inflation; lowering it stimulates borrowing and growth.',
    ],
    examTips: [
      'Compare East-flowing delta rivers (Mahanadi, Godavari, Krishna, Kaveri) with West-flowing estuary rivers.',
    ],
    flashcards: [
      {
        front: 'Which is the largest Peninsular river basin in India, often called "Dakshin Ganga"?',
        back: 'The Godavari River (originating at Trimbakeshwar, Maharashtra).',
        difficulty: 'Core',
      },
      {
        front: 'What is India’s official CPI inflation target band under the Monetary Policy Framework?',
        back: '4% with a tolerance band of ±2% (i.e., 2% to 6%).',
        difficulty: 'Exam Crucial',
      },
    ],
    mcqs: [
      {
        question: 'Which pair of Indian rivers flows westward into the Arabian Sea through rift valleys?',
        options: ['Godavari and Krishna', 'Narmada and Tapi', 'Mahanadi and Brahmani', 'Kaveri and Vaigai'],
        correctIndex: 1,
        explanation: 'The Narmada and Tapi flow westward through structural rift valleys between the Vindhya, Satpura, and Ajanta ranges.',
      },
    ],
  },
  {
    id: 'tamil-sangam-literature-science',
    title: 'தமிழ் இலக்கியம் & அறிவியல் அடிப்படைகள்: சங்க காலம் முதல் நவீன அறிவியல் வரை',
    subject: 'Indian History',
    topic: 'South Indian Heritage · Sangam Polity, Chola Administration & Science',
    language: 'Tamil',
    examFocus: 'UPSC / State PSC',
    readTime: '5 min read',
    overview:
      'தென்னிந்திய வரலாற்றில் சங்க காலத் திணை இலக்கியங்கள், சேர-சோழ-பாண்டியர் ஆட்சி முறை, மற்றும் பிற்காலச் சோழர்களின் குடவோலைத் தேர்தல் முறை ஆகியவை இந்திய ஜனநாயக மற்றும் பண்பாட்டு மரபின் முக்கியச் சான்றுகளாகும்.',
    sections: [
      {
        heading: 'சங்க இலக்கியமும் ஐந்திணை வாழ்வியலும்',
        body: 'எட்டுத்தொகை மற்றும் பத்துப்பாட்டு நூல்கள் சங்க கால சமூக, வணிக வாழ்க்கையைப் படம் பிடித்துக் காட்டுகின்றன. குறிஞ்சி, முல்லை, மருதம், நெய்தல், பாலை என நிலத்தை ஐந்து திணைகளாகப் பிரித்து வாழ்க்கை முறை வகுக்கப்பட்டது. முசிறி மற்றும் பூம்புகார் துறைமுகங்கள் ரோமானியப் பேரரசுடன் கடல் வணிகத்தில் சிறந்து விளங்கின.',
      },
      {
        heading: 'உத்திரமேரூர் கல்வெட்டும் குடவோலை முறையும்',
        body: 'முதலாம் பராந்தக சோழன் காலத்து உத்திரமேரூர் கல்வெட்டு (காஞ்சிபுரம் மாவட்டம்) கிராம சபை உறுப்பினர்களைத் தேர்ந்தெடுக்கும் குடவோலை (Kudavolai) தேர்தல் முறை, தகுதிகள் மற்றும் பொறுப்புகளைத் தெளிவாக விவரிக்கிறது.',
      },
    ],
    keyPoints: [
      'உத்திரமேரூர் கல்வெட்டு உள்ளாட்சித் தேர்தலுக்கான தகுதிகளையும் தகுதியின்மைகளையும் குறிப்பிடுகிறது.',
      'திருவள்ளுவரின் திருக்குறள் அறத்துப்பால், பொருட்பால், காமத்துப்பால் என மூன்று பிரிவுகளைக் கொண்டது.',
      'பிற்காலச் சோழர்களின் கப்பற்படை தென்கிழக்கு ஆசியா (ஸ்ரீவிஜயம்) வரை செல்வாக்கு பெற்றிருந்தது.',
    ],
    examTips: [
      'UPSC மற்றும் TNPSC தேர்வுகளில் உத்திரமேரூர் கல்வெட்டு மற்றும் சங்க காலத் துறைமுகங்களின் பெயர்களை இணைத்துப் படிக்கவும்.',
    ],
    flashcards: [
      {
        front: 'குடவோலைத் தேர்தல் முறையை விவரிக்கும் சோழர் காலக் கல்வெட்டு எங்குள்ளது?',
        back: 'உத்திரமேரூர் (காஞ்சிபுரம் மாவட்டம், முதலாம் பராந்தக சோழன் காலம்).',
        difficulty: 'Exam Crucial',
      },
    ],
    mcqs: [
      {
        question: 'சங்க காலத்தில் "மருதம்" என்பது எந்த நிலப்பகுதியைக் குறிக்கிறது?',
        options: ['மலையும் மலை சார்ந்த இடமும்', 'வயலும் வயல் சார்ந்த இடமும்', 'கடலும் கடல் சார்ந்த இடமும்', 'காடும் காடு சார்ந்த இடமும்'],
        correctIndex: 1,
        explanation: 'மருதம் என்பது வளமான வயலும் வயல் சார்ந்த வேளாண் நிலப்பகுதியாகும்.',
      },
    ],
  },
  {
    id: 'bengali-renaissance-cs',
    title: 'বাংলার নবজাগরণ ও কম্পিউটার বিজ্ঞান: অ্যালগরিদম এবং ডেটা স্ট্রাকচার',
    subject: 'Computer Science',
    topic: 'Algorithms & Complexity · Big-O, Trees, Graphs & Dynamic Programming',
    language: 'Bengali',
    examFocus: 'University & Honours',
    readTime: '6 min read',
    overview:
      'কম্পিউটার বিজ্ঞানের মূল ভিত্তি হলো দক্ষ ডেটা স্ট্রাকচার এবং অ্যালগরিদম বিশ্লেষণ। টাইম কমপ্লেক্সিটি (Big-O), ব্যালেন্সড ট্রি, গ্রাফ ট্রাভার্সাল এবং ডায়নামিক প্রোগ্রামিং আয়ত্ত করলে GATE ও বিশ্ববিদ্যালয় পরীক্ষায় সর্বোচ্চ নম্বর পাওয়া সহজ হয়।',
    sections: [
      {
        heading: 'অ্যাসিম্পটোটিক বিশ্লেষণ ও ডেটা স্ট্রাকচার',
        body: 'যেকোনো অ্যালগরিদমের দক্ষতা ইনপুট সাইজ n-এর সাপেক্ষে Big-O নোটেশনে মাপা হয়। বাইনারি সার্চ O(log n) সময়ে কাজ করে, মার্জ সর্ট O(n log n) গ্যারান্টি দেয় এবং হ্যাশ টেবিল গড় ক্ষেত্রে O(1) লুকআপ প্রদান করে।',
      },
      {
        heading: 'গ্রাফ অ্যালগরিদম (BFS, DFS ও Dijkstra)',
        body: 'আনওয়েটেড গ্রাফে সংক্ষিপ্ততম পথ খুঁজতে Breadth-First Search (BFS) এবং টপোলজিক্যাল সর্টিং বা সাইকেল শনাক্তকরণে Depth-First Search (DFS) ব্যবহৃত হয়। ধনাত্মক ওজনযুক্ত গ্রাফে শর্টেস্ট পাথের জন্য Dijkstra-র অ্যালগরিদম O((V+E) log V) সময়ে সমাধান দেয়।',
      },
    ],
    keyPoints: [
      'Stack অনুসরণ করে LIFO নীতি; Queue অনুসরণ করে FIFO নীতি।',
      'Binary Search Tree-এর In-order ট্রাভার্সাল সর্বদা sorted ক্রমে মান দেয়।',
      'Dynamic Programming-এ Overlapping Subproblems এবং Optimal Substructure থাকা আবশ্যক।',
    ],
    examTips: [
      'প্রতিটি অ্যালগরিদমের Best, Average এবং Worst-case টাইম ও স্পেস কমপ্লেক্সিটি পাশাপাশি লিখে অনুশীলন করুন।',
    ],
    flashcards: [
      {
        front: 'Merge Sort-এর Worst-Case টাইম কমপ্লেক্সিটি কত?',
        back: 'O(n log n) এবং অক্সিলিয়ারি স্পেস কমপ্লেক্সিটি O(n)।',
        difficulty: 'Core',
      },
    ],
    mcqs: [
      {
        question: 'নিচের কোন ডেটা স্ট্রাকচারটি Breadth-First Search (BFS) বাস্তবায়নে ব্যবহৃত হয়?',
        options: ['Stack', 'Queue', 'Binary Heap', 'Disjoint Set'],
        correctIndex: 1,
        explanation: 'BFS-এ লেভেল-বাই-লেভেল নোড ভিজিট করার জন্য FIFO Queue ব্যবহার করা হয়।',
      },
    ],
  },
];
