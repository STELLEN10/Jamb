// Pure practice, grading, daily-challenge, points, filtering, and analytics engine for KG JAMB STUDY
// Works offline/without authentication while integrating seamlessly with live Supabase topics.

export const SUBJECTS = ['English', 'Physics', 'Chemistry', 'Biology'];

export const CURATED_QUESTIONS = [
  // ================= ENGLISH =================
  {
    id: 'eng-1',
    subject: 'English',
    topic: 'Concord',
    question_text: 'Neither the principal nor the teachers _____ present at the morning assembly.',
    option_a: 'was',
    option_b: 'were',
    option_c: 'is',
    option_d: 'has been',
    correct_answer: 'B',
    explanation: 'With "neither ... nor", the verb agrees with the nearer subject ("teachers", plural), so "were" is correct.'
  },
  {
    id: 'eng-2',
    subject: 'English',
    topic: 'Concord',
    question_text: 'Each of the candidates _____ required to submit two passport photographs.',
    option_a: 'are',
    option_b: 'were',
    option_c: 'is',
    option_d: 'have been',
    correct_answer: 'C',
    explanation: 'The indefinite pronoun "each" is singular and takes a singular verb ("is").'
  },
  {
    id: 'eng-3',
    subject: 'English',
    topic: 'Antonyms',
    question_text: 'Choose the word most nearly opposite in meaning to "ephemeral": The fame of the viral video proved ephemeral.',
    option_a: 'transient',
    option_b: 'enduring',
    option_c: 'trivial',
    option_d: 'sudden',
    correct_answer: 'B',
    explanation: '"Ephemeral" means short-lived or temporary; its antonym is "enduring".'
  },
  {
    id: 'eng-4',
    subject: 'English',
    topic: 'Idioms',
    question_text: 'After years of disagreement, the two rivals decided to bury the hatchet. This means they decided to _____',
    option_a: 'hide their weapons',
    option_b: 'make peace',
    option_c: 'postpone the meeting',
    option_d: 'divide the property',
    correct_answer: 'B',
    explanation: '"To bury the hatchet" is an idiom meaning to end a quarrel and make peace.'
  },
  {
    id: 'eng-5',
    subject: 'English',
    topic: 'Figures of Speech',
    question_text: '"The classroom was a zoo during the break." This sentence is an example of _____',
    option_a: 'simile',
    option_b: 'metaphor',
    option_c: 'oxymoron',
    option_d: 'hyperbole',
    correct_answer: 'B',
    explanation: 'A direct comparison without "like" or "as" is a metaphor.'
  },
  {
    id: 'eng-6',
    subject: 'English',
    topic: 'Prepositions',
    question_text: 'The student was congratulated _____ her outstanding performance in the examination.',
    option_a: 'for',
    option_b: 'on',
    option_c: 'with',
    option_d: 'about',
    correct_answer: 'B',
    explanation: 'Standard English collocation pairs "congratulate" with the preposition "on" (or "upon").'
  },
  {
    id: 'eng-7',
    subject: 'English',
    topic: 'Active and Passive Voice',
    question_text: 'Which option correctly converts "The laboratory assistant cleaned the beakers" into passive voice?',
    option_a: 'The beakers are cleaned by the laboratory assistant.',
    option_b: 'The beakers were cleaned by the laboratory assistant.',
    option_c: 'The beakers have been cleaned by the laboratory assistant.',
    option_d: 'The laboratory assistant was cleaned by the beakers.',
    correct_answer: 'B',
    explanation: 'Simple past active ("cleaned") becomes simple past passive ("were cleaned").'
  },
  {
    id: 'eng-8',
    subject: 'English',
    topic: 'Grammar',
    question_text: 'Scarcely had the invigilator entered the hall _____ the candidates fell silent.',
    option_a: 'than',
    option_b: 'when',
    option_c: 'then',
    option_d: 'while',
    correct_answer: 'B',
    explanation: 'The correlative pair is "scarcely ... when" (whereas "no sooner" pairs with "than").'
  },
  {
    id: 'eng-9',
    subject: 'English',
    topic: 'Comprehension',
    question_text: 'Read carefully: "Although urban green spaces occupy a small fraction of city land, they measurably lower street temperatures and filter airborne particulates." What is the main point of the statement?',
    option_a: 'Cities should replace all buildings with parks.',
    option_b: 'Urban green spaces provide significant environmental benefits despite their small size.',
    option_c: 'Airborne particulates only occur in rural areas.',
    option_d: 'Street temperatures cannot be measured accurately.',
    correct_answer: 'B',
    explanation: 'The sentence contrasts the small land fraction with meaningful cooling and air-filtering benefits.'
  },
  {
    id: 'eng-10',
    subject: 'English',
    topic: 'Grammar',
    question_text: 'It is high time the committee _____ a final decision on the timetable.',
    option_a: 'makes',
    option_b: 'made',
    option_c: 'has made',
    option_d: 'will make',
    correct_answer: 'B',
    explanation: '"It is high time" is followed by the past subjunctive form ("made") to indicate urgency in the present.'
  },

  // ================= PHYSICS =================
  {
    id: 'phy-1',
    subject: 'Physics',
    topic: 'Motion',
    question_text: 'A car starts from rest and accelerates uniformly at 4 m/s² for 5 s. What distance does it cover?',
    option_a: '20 m',
    option_b: '40 m',
    option_c: '50 m',
    option_d: '100 m',
    correct_answer: 'C',
    explanation: 'Using s = ut + ½at² with u = 0, a = 4, t = 5: s = 0.5 × 4 × 25 = 50 m.'
  },
  {
    id: 'phy-2',
    subject: 'Physics',
    topic: 'Laws of Motion',
    question_text: 'A resultant force of 24 N acts on a body of mass 6 kg. What is the acceleration produced?',
    option_a: '0.25 m/s²',
    option_b: '4 m/s²',
    option_c: '18 m/s²',
    option_d: '144 m/s²',
    correct_answer: 'B',
    explanation: 'By Newton’s second law, a = F / m = 24 / 6 = 4 m/s².'
  },
  {
    id: 'phy-3',
    subject: 'Physics',
    topic: 'Simple Harmonic Motion',
    question_text: 'The period of a simple pendulum depends primarily on its _____',
    option_a: 'mass of the bob',
    option_b: 'amplitude of small oscillations',
    option_c: 'length and acceleration due to gravity',
    option_d: 'density of the string',
    correct_answer: 'C',
    explanation: 'T = 2π√(L/g), so for small angles the period depends on length L and gravitational acceleration g.'
  },
  {
    id: 'phy-4',
    subject: 'Physics',
    topic: 'Waves',
    question_text: 'A wave has a frequency of 50 Hz and a wavelength of 0.4 m. What is its speed?',
    option_a: '12.5 m/s',
    option_b: '20 m/s',
    option_c: '50.4 m/s',
    option_d: '125 m/s',
    correct_answer: 'B',
    explanation: 'Wave speed v = fλ = 50 × 0.4 = 20 m/s.'
  },
  {
    id: 'phy-5',
    subject: 'Physics',
    topic: 'Electricity',
    question_text: 'Two resistors of 6 Ω and 3 Ω are connected in parallel. What is their equivalent resistance?',
    option_a: '9 Ω',
    option_b: '4.5 Ω',
    option_c: '2 Ω',
    option_d: '0.5 Ω',
    correct_answer: 'C',
    explanation: '1/R = 1/6 + 1/3 = 3/6 = 1/2, so R = 2 Ω.'
  },
  {
    id: 'phy-6',
    subject: 'Physics',
    topic: 'Optics',
    question_text: 'Which phenomenon explains why a straight stick partly immersed in water appears bent?',
    option_a: 'Diffraction',
    option_b: 'Polarisation',
    option_c: 'Refraction',
    option_d: 'Interference',
    correct_answer: 'C',
    explanation: 'Light changes speed and direction when passing from water to air, which is refraction.'
  },
  {
    id: 'phy-7',
    subject: 'Physics',
    topic: 'Heat',
    question_text: 'The SI unit of specific heat capacity is _____',
    option_a: 'J kg⁻¹',
    option_b: 'J kg⁻¹ K⁻¹',
    option_c: 'J K⁻¹',
    option_d: 'W kg⁻¹ K⁻¹',
    correct_answer: 'B',
    explanation: 'From Q = mcΔθ, c = Q / (mΔθ), giving J kg⁻¹ K⁻¹.'
  },
  {
    id: 'phy-8',
    subject: 'Physics',
    topic: 'Work, Energy and Power',
    question_text: 'A 2 kg object is lifted vertically through 5 m (g = 10 m/s²). The gain in gravitational potential energy is _____',
    option_a: '10 J',
    option_b: '50 J',
    option_c: '100 J',
    option_d: '250 J',
    correct_answer: 'C',
    explanation: 'Potential energy PE = mgh = 2 × 10 × 5 = 100 J.'
  },
  {
    id: 'phy-9',
    subject: 'Physics',
    topic: 'Electromagnetic Waves',
    question_text: 'Which electromagnetic wave has the shortest wavelength?',
    option_a: 'Radio waves',
    option_b: 'Infrared',
    option_c: 'Ultraviolet',
    option_d: 'Gamma rays',
    correct_answer: 'D',
    explanation: 'Gamma rays have the highest frequency and therefore the shortest wavelength in the electromagnetic spectrum.'
  },
  {
    id: 'phy-10',
    subject: 'Physics',
    topic: 'Circular Motion',
    question_text: 'For an object moving in a horizontal circle at constant speed, the centripetal force is directed _____',
    option_a: 'tangentially forward',
    option_b: 'radially outward',
    option_c: 'towards the centre of the circle',
    option_d: 'vertically upward',
    correct_answer: 'C',
    explanation: 'Centripetal force always acts radially inward towards the centre of the circular path.'
  },

  // ================= CHEMISTRY =================
  {
    id: 'che-1',
    subject: 'Chemistry',
    topic: 'Atomic Structure',
    question_text: 'Isotopes of the same element always have the same number of _____',
    option_a: 'neutrons',
    option_b: 'protons',
    option_c: 'nucleons',
    option_d: 'mass units',
    correct_answer: 'B',
    explanation: 'Isotopes have identical atomic number (number of protons) but different numbers of neutrons.'
  },
  {
    id: 'che-2',
    subject: 'Chemistry',
    topic: 'Chemical Bonding',
    question_text: 'What type of bond is formed by the complete transfer of electrons from a metal to a non-metal?',
    option_a: 'Covalent bond',
    option_b: 'Metallic bond',
    option_c: 'Electrovalent (ionic) bond',
    option_d: 'Hydrogen bond',
    correct_answer: 'C',
    explanation: 'Electrovalent (ionic) bonding involves electron transfer to form oppositely charged ions.'
  },
  {
    id: 'che-3',
    subject: 'Chemistry',
    topic: 'Acids and Bases',
    question_text: 'Which pH value represents the most strongly acidic aqueous solution?',
    option_a: '1',
    option_b: '5',
    option_c: '7',
    option_d: '13',
    correct_answer: 'A',
    explanation: 'Lower pH values below 7 indicate higher hydrogen ion concentration and stronger acidity.'
  },
  {
    id: 'che-4',
    subject: 'Chemistry',
    topic: 'Gas Laws',
    question_text: 'At constant temperature, the volume of a fixed mass of gas is inversely proportional to its pressure. This is _____',
    option_a: 'Charles’s law',
    option_b: 'Boyle’s law',
    option_c: 'Gay-Lussac’s law',
    option_d: 'Dalton’s law',
    correct_answer: 'B',
    explanation: 'Boyle’s law states P₁V₁ = P₂V₂ at constant temperature.'
  },
  {
    id: 'che-5',
    subject: 'Chemistry',
    topic: 'Electrolysis',
    question_text: 'During electrolysis, cations migrate towards the _____',
    option_a: 'anode where oxidation occurs',
    option_b: 'cathode where reduction occurs',
    option_c: 'anode where reduction occurs',
    option_d: 'salt bridge only',
    correct_answer: 'B',
    explanation: 'Positively charged cations move to the negative cathode and gain electrons (reduction).'
  },
  {
    id: 'che-6',
    subject: 'Chemistry',
    topic: 'Periodic Table',
    question_text: 'Across a period from left to right in the periodic table, atomic radius generally _____',
    option_a: 'increases',
    option_b: 'decreases',
    option_c: 'remains constant',
    option_d: 'doubles at each group',
    correct_answer: 'B',
    explanation: 'Increasing effective nuclear charge pulls valence electrons closer while shell number stays constant.'
  },
  {
    id: 'che-7',
    subject: 'Chemistry',
    topic: 'Chemical Equilibrium',
    question_text: 'Which factor changes the numerical value of the equilibrium constant Kc for a reversible reaction?',
    option_a: 'Adding a catalyst',
    option_b: 'Changing pressure at constant temperature',
    option_c: 'Changing temperature',
    option_d: 'Changing reactant concentration',
    correct_answer: 'C',
    explanation: 'Only a change in temperature alters the equilibrium constant Kc.'
  },
  {
    id: 'che-8',
    subject: 'Chemistry',
    topic: 'Organic Chemistry',
    question_text: 'The functional group characteristic of alkanols (alcohols) is _____',
    option_a: '-COOH',
    option_b: '-CHO',
    option_c: '-OH',
    option_d: '-NH₂',
    correct_answer: 'C',
    explanation: 'Alkanols contain the hydroxyl functional group (-OH).'
  },
  {
    id: 'che-9',
    subject: 'Chemistry',
    topic: 'Stoichiometry',
    question_text: 'How many moles are present in 11 g of carbon(IV) oxide (CO₂ = 44 g/mol)?',
    option_a: '0.25 mol',
    option_b: '0.50 mol',
    option_c: '2.0 mol',
    option_d: '4.0 mol',
    correct_answer: 'A',
    explanation: 'Moles = mass / molar mass = 11 / 44 = 0.25 mol.'
  },
  {
    id: 'che-10',
    subject: 'Chemistry',
    topic: 'Electrochemistry',
    question_text: 'In the reaction Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s), which species is oxidized?',
    option_a: 'Cu²⁺(aq)',
    option_b: 'Cu(s)',
    option_c: 'Zn(s)',
    option_d: 'Zn²⁺(aq)',
    correct_answer: 'C',
    explanation: 'Zinc loses two electrons (oxidation state increases from 0 to +2), so Zn(s) is oxidized.'
  },

  // ================= BIOLOGY =================
  {
    id: 'bio-1',
    subject: 'Biology',
    topic: 'Cell Biology',
    question_text: 'Which organelle is primarily responsible for aerobic ATP production in eukaryotic cells?',
    option_a: 'Ribosome',
    option_b: 'Mitochondrion',
    option_c: 'Golgi apparatus',
    option_d: 'Lysosome',
    correct_answer: 'B',
    explanation: 'Mitochondria carry out the Krebs cycle and oxidative phosphorylation to generate ATP.'
  },
  {
    id: 'bio-2',
    subject: 'Biology',
    topic: 'Cell Structure',
    question_text: 'Which structure is present in plant cells but absent in typical animal cells?',
    option_a: 'Plasma membrane',
    option_b: 'Nucleus',
    option_c: 'Cellulose cell wall',
    option_d: 'Endoplasmic reticulum',
    correct_answer: 'C',
    explanation: 'Plant cells possess a rigid cellulose cell wall outside the plasma membrane.'
  },
  {
    id: 'bio-3',
    subject: 'Biology',
    topic: 'Ecology',
    question_text: 'In a terrestrial food chain, organisms that convert solar energy into chemical energy are called _____',
    option_a: 'primary consumers',
    option_b: 'decomposers',
    option_c: 'producers',
    option_d: 'detritivores',
    correct_answer: 'C',
    explanation: 'Autotrophic green plants and algae act as producers by photosynthesizing.'
  },
  {
    id: 'bio-4',
    subject: 'Biology',
    topic: 'Classification',
    question_text: 'In binomial nomenclature, the scientific name of an organism consists of its _____',
    option_a: 'family and order',
    option_b: 'genus and species',
    option_c: 'phylum and class',
    option_d: 'kingdom and genus',
    correct_answer: 'B',
    explanation: 'Linnaean binomial nomenclature uses the Genus (capitalized) followed by the species epithet.'
  },
  {
    id: 'bio-5',
    subject: 'Biology',
    topic: 'Evolution',
    question_text: 'According to Darwin’s theory of natural selection, evolutionary change occurs mainly because _____',
    option_a: 'organisms intentionally alter their DNA',
    option_b: 'individuals with advantageous heritable traits survive and reproduce more successfully',
    option_c: 'acquired muscles are directly inherited by offspring',
    option_d: 'all individuals in a population have identical fitness',
    correct_answer: 'B',
    explanation: 'Differential survival and reproduction of individuals with beneficial heritable variations drives natural selection.'
  },
  {
    id: 'bio-6',
    subject: 'Biology',
    topic: 'Excretion',
    question_text: 'The functional unit of the mammalian kidney is the _____',
    option_a: 'neuron',
    option_b: 'alveolus',
    option_c: 'nephron',
    option_d: 'villus',
    correct_answer: 'C',
    explanation: 'Each nephron filters blood, reabsorbs useful solutes, and forms urine.'
  },
  {
    id: 'bio-7',
    subject: 'Biology',
    topic: 'Food Chains',
    question_text: 'Why are food chains usually limited to four or five trophic levels?',
    option_a: 'Producers stop photosynthesizing above level three',
    option_b: 'Approximately 90% of energy is lost at each trophic transfer',
    option_c: 'Decomposers consume all carnivores',
    option_d: 'Water cannot move up trophic levels',
    correct_answer: 'B',
    explanation: 'Only about 10% of energy passes from one trophic level to the next; the rest is lost as heat and metabolism.'
  },
  {
    id: 'bio-8',
    subject: 'Biology',
    topic: 'Genetics',
    question_text: 'A cross between two heterozygous tall pea plants (Tt × Tt) produces tall and dwarf offspring in the phenotypic ratio _____',
    option_a: '1 : 1',
    option_b: '2 : 1',
    option_c: '3 : 1',
    option_d: '9 : 3 : 3 : 1',
    correct_answer: 'C',
    explanation: 'Monohybrid F2 genotypes TT, Tt, Tt, tt yield a 3 tall : 1 dwarf phenotypic ratio.'
  },
  {
    id: 'bio-9',
    subject: 'Biology',
    topic: 'Nutrition',
    question_text: 'Which enzyme begins the chemical digestion of starch in the human mouth?',
    option_a: 'Pepsin',
    option_b: 'Salivary amylase (ptyalin)',
    option_c: 'Lipase',
    option_d: 'Trypsin',
    correct_answer: 'B',
    explanation: 'Salivary amylase hydrolyzes starch into maltose in the buccal cavity.'
  },
  {
    id: 'bio-10',
    subject: 'Biology',
    topic: 'Transport in Plants',
    question_text: 'Water and dissolved mineral salts are transported from roots to leaves mainly through the _____',
    option_a: 'phloem',
    option_b: 'xylem',
    option_c: 'cambium',
    option_d: 'pith',
    correct_answer: 'B',
    explanation: 'Xylem vessels conduct water and dissolved minerals upward from roots to shoots.'
  }
];

function seededShuffle(items, seedStr = '') {
  const arr = [...items];
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const nextRand = () => {
    if (!seedStr) return Math.random();
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) % 100000) / 100000;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let extraApprovedQuestions = [];

export function setCustomApprovedQuestions(list = []) {
  extraApprovedQuestions = Array.isArray(list)
    ? list.filter((q) => q && q.question_text && SUBJECTS.includes(q.subject) && q.status !== 'archived' && q.status !== 'draft')
    : [];
}

export function getAllApprovedQuestions() {
  if (!extraApprovedQuestions.length) return CURATED_QUESTIONS;
  const byId = new Map(CURATED_QUESTIONS.map((q) => [String(q.id), q]));
  const extras = [];
  for (const q of extraApprovedQuestions) {
    if (byId.has(String(q.id))) {
      byId.set(String(q.id), q);
    } else {
      extras.push(q);
    }
  }
  return [...extras, ...byId.values()];
}

export function getLocalTopicList() {
  const counts = new Map();
  for (const q of getAllApprovedQuestions()) {
    const key = `${q.subject}::${q.topic}`;
    const prev = counts.get(key);
    if (prev) prev.question_count += 1;
    else counts.set(key, { subject: q.subject, topic: q.topic, question_count: 1 });
  }
  return [...counts.values()];
}

function pickFromSubject(subject, count, preferredTopics = [], seedStr = '') {
  const normTopic = (s) => String(s || '').trim().toLowerCase();
  const preferredSet = new Set(preferredTopics.map(normTopic).filter(Boolean));
  const bySubject = getAllApprovedQuestions().filter(
    (q) => q.subject.toLowerCase() === String(subject || '').toLowerCase()
  );
  if (!bySubject.length || count <= 0) return [];

  const exactMatches = preferredSet.size
    ? bySubject.filter((q) => preferredSet.has(normTopic(q.topic)))
    : [];
  const remaining = bySubject.filter((q) => !exactMatches.includes(q));
  const ordered = [...seededShuffle(exactMatches, seedStr), ...seededShuffle(remaining, seedStr)];

  const out = [];
  for (let i = 0; i < count; i++) {
    const base = ordered[i % ordered.length];
    const pass = Math.floor(i / ordered.length);
    out.push({
      ...base,
      id: pass === 0 ? base.id : `${base.id}-r${pass}`
    });
  }
  return out;
}

export function buildGeneralExamQuestions(subjectCounts, seedStr = '') {
  const result = [];
  for (const entry of subjectCounts || []) {
    const count = Math.max(0, Number(entry?.question_count) || 0);
    if (entry?.subject && count > 0) {
      result.push(...pickFromSubject(entry.subject, count, [], seedStr));
    }
  }
  return result;
}

export function buildTopicExamQuestions({ subject, topic, count = 10 }, seedStr = '') {
  return pickFromSubject(subject, Math.max(1, Number(count) || 10), [topic], seedStr);
}

/** @param {any[]} selectedTopics @param {number | null} [requestedCount] @param {string} [seedStr] */
export function buildCustomExamQuestions(selectedTopics, requestedCount = null, seedStr = '') {
  const pairs = (selectedTopics || [])
    .map((x) => {
      if (typeof x === 'string' && x.includes('::')) {
        const [sub, ...rest] = x.split('::');
        return { subject: sub.trim(), topic: rest.join('::').trim() };
      }
      if (x && typeof x === 'object') {
        return { subject: String(x.subject || '').trim(), topic: String(x.topic || '').trim() };
      }
      return null;
    })
    .filter((x) => x && x.subject && x.topic);

  if (!pairs.length) return [];

  const bySub = new Map();
  for (const p of pairs) {
    if (!bySub.has(p.subject)) bySub.set(p.subject, []);
    bySub.get(p.subject).push(p.topic);
  }

  const totalTarget = Math.max(pairs.length, Number(requestedCount) || pairs.length * 3);
  const subList = [...bySub.entries()];
  const perSub = Math.floor(totalTarget / subList.length);
  let extra = totalTarget % subList.length;

  const out = [];
  for (const [sub, topics] of subList) {
    const n = perSub + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    out.push(...pickFromSubject(sub, n, topics, seedStr));
  }
  return out.slice(0, totalTarget);
}

export function buildDailyChallengeQuestions(dateKey) {
  const seed = `daily-${dateKey || new Date().toISOString().slice(0, 10)}`;
  return SUBJECTS.flatMap((subject) => pickFromSubject(subject, 5, [], `${seed}-${subject}`));
}

export function gradeExamAttempt(questions, answersMap = {}) {
  let score = 0;
  const review = (questions || []).map((q, index) => {
    const selected = String(answersMap[index] || '').trim().toUpperCase();
    const correct = String(q.correct_answer || '').trim().toUpperCase();
    const isCorrect = Boolean(selected && correct && selected === correct);
    if (isCorrect) score += 1;
    return {
      ...q,
      selected_answer: selected || null,
      student_answer: selected || null,
      is_correct: isCorrect
    };
  });
  return {
    score,
    total: review.length,
    accuracy: review.length ? Math.round((score / review.length) * 100) : 0,
    review
  };
}

/**
 * Calculates study reward points for an exam submission.
 * Awards a specific Perfect Score Bonus when all questions are answered correctly.
 * @param {{ score?: number, total?: number, streak?: number, examType?: string, timeLeftSeconds?: number, durationSeconds?: number }} input
 */
export function calculateExamPoints(input = {}) {
  const validTotal = Math.max(0, Number(input.total) || 0);
  const validScore = Math.max(0, Math.min(validTotal, Number(input.score) || 0));
  const basePoints = validScore * 10;
  const isPerfect = validTotal > 0 && validScore === validTotal;
  const perfectBonus = isPerfect ? (validTotal >= 10 ? 150 : 100) : 0;
  const dailyBonus = isPerfect && input.examType === 'daily' ? 50 : 0;
  const streakNum = Math.max(0, Number(input.streak) || 0);
  const streakBonus = validScore > 0 ? Math.min(50, streakNum * 5) : 0;
  const durationSeconds = Math.max(0, Number(input.durationSeconds) || 0);
  const timeLeftSeconds = Math.max(0, Number(input.timeLeftSeconds) || 0);
  const speedBonus =
    isPerfect && durationSeconds > 0 && timeLeftSeconds > 0
      ? Math.min(30, Math.round((timeLeftSeconds / durationSeconds) * 30))
      : 0;
  const totalPoints = basePoints + perfectBonus + dailyBonus + streakBonus + speedBonus;
  return {
    basePoints,
    perfectBonus: perfectBonus + dailyBonus,
    streakBonus,
    speedBonus,
    totalPoints,
    isPerfect
  };
}

/**
 * Filters attempt, bookmark, or wrong-question records by subject filter.
 * @param {any[]} records
 * @param {string} [subjectFilter]
 */
export function filterRecordsBySubject(records = [], subjectFilter = 'All') {
  const filter = String(subjectFilter || 'All').trim().toLowerCase();
  if (!filter || filter === 'all') return Array.isArray(records) ? records : [];
  return (records || []).filter((item) => {
    const sub = String(item?.subject || '').trim().toLowerCase();
    if (filter === 'mixed') {
      return sub.includes('mixed') || sub.includes('general') || sub.includes('custom') || sub.includes('daily');
    }
    if (sub === filter) return true;
    if (Array.isArray(item?.review)) {
      return item.review.some((q) => String(q?.subject || '').trim().toLowerCase() === filter);
    }
    return false;
  });
}

/**
 * Builds runnable practice questions from saved bookmarks or wrong questions.
 * @param {any[]} savedRows
 * @param {string} [subjectFilter]
 */
export function buildSavedDrillQuestions(savedRows = [], subjectFilter = 'All') {
  const filtered = filterRecordsBySubject(savedRows, subjectFilter);
  const out = [];
  for (const row of filtered) {
    if (row?.option_a && row?.option_b && row?.option_c && row?.option_d && row?.correct_answer) {
      out.push(row);
      continue;
    }
    const match = CURATED_QUESTIONS.find(
      (q) =>
        (row?.id && String(row.id).startsWith(q.id)) ||
        (row?.question_text && q.question_text === row.question_text)
    );
    if (match) out.push(match);
  }
  return out;
}

export function computeProgressAnalytics(attempts = []) {
  const valid = (attempts || []).filter(
    (x) => Number.isFinite(Number(x?.score)) && Number(x?.total_questions) > 0
  );
  const totalExams = valid.length;
  const totalScore = valid.reduce((a, x) => a + Number(x.score), 0);
  const totalQuestions = valid.reduce((a, x) => a + Number(x.total_questions), 0);
  const accuracy = totalQuestions ? Math.round((totalScore / totalQuestions) * 100) : 0;
  const perfectExams = valid.filter(
    (x) => Number(x.score) === Number(x.total_questions)
  ).length;
  const totalPoints = valid.reduce((sum, x) => {
    if (Number.isFinite(Number(x.points_earned))) return sum + Number(x.points_earned);
    return sum + calculateExamPoints({ score: Number(x.score), total: Number(x.total_questions), examType: x.exam_type }).totalPoints;
  }, 0);

  const bySubject = new Map();
  const byTopic = new Map();

  for (const x of valid) {
    const subject = String(x.subject || 'Mixed Subjects');
    const s = bySubject.get(subject) || { subject, score: 0, total: 0, attempts: 0 };
    s.score += Number(x.score);
    s.total += Number(x.total_questions);
    s.attempts += 1;
    bySubject.set(subject, s);

    const topic = String(x.topic || '').trim();
    if (topic) {
      const key = `${subject}||${topic}`;
      const t = byTopic.get(key) || { subject, topic, score: 0, total: 0, attempts: 0 };
      t.score += Number(x.score);
      t.total += Number(x.total_questions);
      t.attempts += 1;
      byTopic.set(key, t);
    }
  }

  return {
    totalExams,
    totalScore,
    totalQuestions,
    accuracy,
    perfectExams,
    totalPoints,
    subjects: [...bySubject.values()].sort((a, b) => b.score / b.total - a.score / a.total),
    topics: [...byTopic.values()].sort((a, b) => a.score / a.total - b.score / b.total)
  };
}

export function computeStudyStreak(attempts = []) {
  const days = new Set(
    (attempts || [])
      .map((a) => String(a?.submitted_at || '').slice(0, 10))
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
  );
  if (!days.size) return 0;
  const sorted = [...days].sort().reverse();
  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1] + 'T00:00:00Z');
    const curr = new Date(sorted[i] + 'T00:00:00Z');
    const diffDays = Math.round((prev.getTime() - curr.getTime()) / 86400000);
    if (diffDays === 1) streak += 1;
    else break;
  }
  return streak;
}
