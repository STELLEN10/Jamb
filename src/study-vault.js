// Pure progression, ranks, unlockables vault, daily quests, UTME predictor,
// arcade scoring, flashcards, formula sheets, and safe calculator engine.

export const RANK_LADDER = [
  { level: 1, title: 'Fresh Candidate', minPoints: 0, badge: 'Tier I', perk: 'Starter 50/50 & Time Freeze unlocked' },
  { level: 2, title: 'Topic Scout', minPoints: 150, badge: 'Tier II', perk: 'Daily Quests & Formula Sheet mastery' },
  { level: 3, title: 'Subject Ace', minPoints: 400, badge: 'Tier III', perk: 'Rare Avatar Vault access' },
  { level: 4, title: 'UTME Captain', minPoints: 800, badge: 'Tier IV', perk: 'Golden Honour badge in Hub' },
  { level: 5, title: 'Distinction Scholar', minPoints: 1400, badge: 'Tier V', perk: 'Elite leaderboard distinction' },
  { level: 6, title: 'Hall of Fame Grandmaster', minPoints: 2200, badge: 'Tier VI', perk: 'Highest academic prestige' }
];

export const VAULT_ITEMS = [
  // Power-ups (consumables)
  {
    id: 'pu_fifty_fifty',
    kind: 'powerup',
    powerupKey: 'fifty_fifty',
    name: '50/50 Elimination',
    cost: 40,
    icon: 'zap',
    description: 'Removes two wrong options on any tricky question during Practice or Survival.'
  },
  {
    id: 'pu_time_freeze',
    kind: 'powerup',
    powerupKey: 'time_freeze',
    name: 'Time Freeze Boost',
    cost: 50,
    icon: 'clock',
    description: 'Adds +2 minutes in timed exams or +10 seconds in 60-Second Blitz.'
  },
  {
    id: 'pu_streak_shield',
    kind: 'powerup',
    powerupKey: 'streak_shield',
    name: 'Streak Shield',
    cost: 90,
    icon: 'shield',
    description: 'Protects your daily study streak across a missed day automatically.'
  },
  // Avatar Frames (unlock once, equip anytime)
  {
    id: 'frame_gold',
    kind: 'frame',
    frameKey: 'frame_gold',
    name: 'Golden Crown Frame',
    cost: 120,
    icon: 'crown',
    description: 'Polished gold border ring for your profile portrait, header chip, and nav badge.'
  },
  {
    id: 'frame_science',
    kind: 'frame',
    frameKey: 'frame_science',
    name: 'Quantum Orbit Frame',
    cost: 220,
    icon: 'sparkles',
    description: 'Glowing azure-gold orbit ring celebrating STEM excellence.'
  },
  {
    id: 'frame_scholar',
    kind: 'frame',
    frameKey: 'frame_scholar',
    name: 'Grandmaster Crest Frame',
    cost: 360,
    icon: 'medal',
    description: 'Royal double-rimmed distinction halo for dedicated candidates.'
  },
  // Exclusive Rare Avatars (unlock once, pick in Avatar Studio)
  {
    id: 'avatar_phoenix',
    kind: 'avatar',
    avatarKey: 'avatar_phoenix',
    name: 'Rising Phoenix Avatar',
    cost: 180,
    icon: 'flame',
    description: 'Rare crest avatar symbolising comebacks and mistake redemption.'
  },
  {
    id: 'avatar_astronaut',
    kind: 'avatar',
    avatarKey: 'avatar_astronaut',
    name: 'Cosmos Explorer Avatar',
    cost: 280,
    icon: 'target',
    description: 'Rare Physics & Astronomy explorer helmet avatar.'
  },
  {
    id: 'avatar_griffin',
    kind: 'avatar',
    avatarKey: 'avatar_griffin',
    name: 'Apex Griffin Avatar',
    cost: 450,
    icon: 'compete',
    description: 'Prestige winged champion emblem for top-tier UTME candidates.'
  }
];

export const FLASHCARDS_DECK = [
  { id: 'fc-eng-1', subject: 'English', topic: 'Concord', front: '"Neither the principal nor the teachers ___"', back: 'Use "were" (plural): with neither/nor, the verb agrees with the nearer noun.' },
  { id: 'fc-eng-2', subject: 'English', topic: 'Grammar', front: '"It is high time we ___"', back: 'Follow "It is high time" with the past subjunctive form (e.g., "left", "made").' },
  { id: 'fc-eng-3', subject: 'English', topic: 'Grammar', front: '"Scarcely had he arrived ___"', back: 'Pair "scarcely" / "hardly" with "when"; pair "no sooner" with "than".' },
  { id: 'fc-eng-4', subject: 'English', topic: 'Idioms', front: 'To "bury the hatchet"', back: 'To end a dispute or rivalry and make peace.' },
  { id: 'fc-phy-1', subject: 'Physics', topic: 'Motion', front: 'Uniform acceleration distance formula', back: 's = ut + ½at² (and v² = u² + 2as when time is absent).' },
  { id: 'fc-phy-2', subject: 'Physics', topic: 'Simple Harmonic Motion', front: 'Period of a simple pendulum', back: 'T = 2π√(L / g) — depends on length L and gravity g, not bob mass.' },
  { id: 'fc-phy-3', subject: 'Physics', topic: 'Waves', front: 'Wave equation connecting v, f, and λ', back: 'v = fλ (wave speed equals frequency multiplied by wavelength).' },
  { id: 'fc-phy-4', subject: 'Physics', topic: 'Electricity', front: 'Two resistors R₁ and R₂ in parallel', back: '1 / R_eq = 1 / R₁ + 1 / R₂  ⇒  R_eq = (R₁R₂) / (R₁ + R₂).' },
  { id: 'fc-che-1', subject: 'Chemistry', topic: 'Stoichiometry', front: 'Number of moles (n) from mass', back: 'n = mass (g) / molar mass (g/mol). At STP, 1 mol gas ≈ 22.4 dm³.' },
  { id: 'fc-che-2', subject: 'Chemistry', topic: 'Gas Laws', front: "Boyle's Law vs Charles's Law", back: "Boyle's (const T): P₁V₁ = P₂V₂. Charles's (const P): V₁/T₁ = V₂/T₂ (K)." },
  { id: 'fc-che-3', subject: 'Chemistry', topic: 'Electrochemistry', front: 'OIL RIG rule for Redox & Electrolysis', back: 'Oxidation Is Loss of electrons (at anode); Reduction Is Gain (at cathode).' },
  { id: 'fc-che-4', subject: 'Chemistry', topic: 'Equilibrium', front: 'What shifts the equilibrium constant Kc?', back: 'Only a change in temperature changes Kc; catalysts speed up equilibrium only.' },
  { id: 'fc-bio-1', subject: 'Biology', topic: 'Cell Biology', front: 'Primary site of aerobic ATP synthesis', back: 'Mitochondrion — runs Krebs cycle & oxidative phosphorylation.' },
  { id: 'fc-bio-2', subject: 'Biology', topic: 'Excretion', front: 'Functional filtering unit of mammalian kidney', back: 'The Nephron (ultrafiltration at Bowman capsule + selective reabsorption).' },
  { id: 'fc-bio-3', subject: 'Biology', topic: 'Genetics', front: 'Monohybrid cross Tt × Tt ratio', back: 'Phenotypic 3 : 1 (tall : dwarf); Genotypic 1 TT : 2 Tt : 1 tt.' },
  { id: 'fc-bio-4', subject: 'Biology', topic: 'Food Chains', front: '10% Ecological Energy Rule', back: 'Roughly 90% of energy is lost as heat/metabolism at each trophic transfer.' }
];

export const FORMULA_SHEET = [
  {
    subject: 'Physics',
    items: [
      { name: 'Equations of Motion', expr: 'v = u + at · s = ut + ½at² · v² = u² + 2as' },
      { name: 'Force & Work', expr: 'F = ma · W = Fs cosθ · KE = ½mv² · PE = mgh' },
      { name: 'Pendulum & Waves', expr: 'T = 2π√(L/g) · v = fλ · n = sin i / sin r' },
      { name: 'Electricity & Constants', expr: 'V = IR · P = IV = I²R · g = 10 m/s² · c = 3×10⁸ m/s' }
    ]
  },
  {
    subject: 'Chemistry',
    items: [
      { name: 'Mole & Concentration', expr: 'n = m / M · C₁V₁ = C₂V₂ · n = CV (dm³)' },
      { name: 'Combined Gas Equation', expr: '(P₁V₁) / T₁ = (P₂V₂) / T₂  (T in Kelvin = °C + 273)' },
      { name: 'Faraday First Law', expr: 'm = (M · I · t) / (z · F) · F ≈ 96,500 C/mol' },
      { name: 'pH & Acidity', expr: 'pH = −log₁₀[H⁺] · pH < 7 acidic · pH > 7 alkaline' }
    ]
  },
  {
    subject: 'Biology & English',
    items: [
      { name: 'Magnification', expr: 'Magnification = Image size / Actual object size' },
      { name: 'Genetics Ratios', expr: 'Monohybrid F2 = 3:1 · Dihybrid F2 = 9:3:3:1' },
      { name: 'English Concord', expr: 'Each/Every/Neither-singular takes singular verb' },
      { name: 'Subjunctive Mood', expr: 'It is high time + past verb · Scarcely/Hardly ... when' }
    ]
  }
];

export function computeScholarRank(totalPoints = 0) {
  const pts = Math.max(0, Number(totalPoints) || 0);
  let current = RANK_LADDER[0];
  let next = RANK_LADDER[1] || null;
  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (pts >= RANK_LADDER[i].minPoints) {
      current = RANK_LADDER[i];
      next = RANK_LADDER[i + 1] || null;
    }
  }
  const span = next ? Math.max(1, next.minPoints - current.minPoints) : 1;
  const gainedInTier = next ? pts - current.minPoints : span;
  const progressPct = next ? Math.min(100, Math.max(0, Math.round((gainedInTier / span) * 100))) : 100;
  const pointsToNext = next ? Math.max(0, next.minPoints - pts) : 0;
  return {
    level: current.level,
    title: current.title,
    badge: current.badge,
    perk: current.perk,
    totalPoints: pts,
    nextTitle: next ? next.title : 'Max Prestige Reached',
    pointsToNext,
    progressPct
  };
}

export function getDefaultVaultState() {
  return {
    unlockedItems: [],
    equippedFrame: 'frame_none',
    powerups: {
      fifty_fifty: 1,
      time_freeze: 1,
      streak_shield: 0
    },
    bonusEarned: 0,
    spentPoints: 0,
    claimedQuests: {},
    targetUtme: 280,
    blitzBestScore: 0,
    blitzBestCombo: 0,
    survivalBestStreak: 0,
    flashcardsMastered: [],
    redemptionsCleared: 0
  };
}

export function normalizeVaultState(raw) {
  const def = getDefaultVaultState();
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    unlockedItems: Array.isArray(s.unlockedItems) ? [...new Set(s.unlockedItems)] : [],
    equippedFrame: typeof s.equippedFrame === 'string' ? s.equippedFrame : 'frame_none',
    powerups: {
      fifty_fifty: Math.max(0, Number(s.powerups?.fifty_fifty ?? def.powerups.fifty_fifty) || 0),
      time_freeze: Math.max(0, Number(s.powerups?.time_freeze ?? def.powerups.time_freeze) || 0),
      streak_shield: Math.max(0, Number(s.powerups?.streak_shield ?? def.powerups.streak_shield) || 0)
    },
    bonusEarned: Math.max(0, Number(s.bonusEarned) || 0),
    spentPoints: Math.max(0, Number(s.spentPoints) || 0),
    claimedQuests: s.claimedQuests && typeof s.claimedQuests === 'object' ? s.claimedQuests : {},
    targetUtme: Math.min(400, Math.max(120, Number(s.targetUtme) || 280)),
    blitzBestScore: Math.max(0, Number(s.blitzBestScore) || 0),
    blitzBestCombo: Math.max(0, Number(s.blitzBestCombo) || 0),
    survivalBestStreak: Math.max(0, Number(s.survivalBestStreak) || 0),
    flashcardsMastered: Array.isArray(s.flashcardsMastered) ? [...new Set(s.flashcardsMastered)] : [],
    redemptionsCleared: Math.max(0, Number(s.redemptionsCleared) || 0)
  };
}

export function computePointsWallet(examPoints = 0, vaultState = {}) {
  const v = normalizeVaultState(vaultState);
  const lifetimeEarned = Math.max(0, Number(examPoints) || 0) + v.bonusEarned;
  const spent = v.spentPoints;
  const available = Math.max(0, lifetimeEarned - spent);
  return { lifetimeEarned, spent, available };
}

export function purchaseVaultItemPure(itemId, examPoints = 0, vaultState = {}) {
  const item = VAULT_ITEMS.find((x) => x.id === itemId);
  if (!item) return { ok: false, error: 'Reward item not found.' };
  const next = normalizeVaultState(vaultState);
  const wallet = computePointsWallet(examPoints, next);
  if ((item.kind === 'frame' || item.kind === 'avatar') && next.unlockedItems.includes(item.id)) {
    return { ok: false, error: `${item.name} is already unlocked.` };
  }
  if (wallet.available < item.cost) {
    return { ok: false, error: `Need ${item.cost - wallet.available} more points to unlock ${item.name}.` };
  }
  next.spentPoints += item.cost;
  if (item.kind === 'powerup') {
    next.powerups[item.powerupKey] = (next.powerups[item.powerupKey] || 0) + 1;
  } else {
    next.unlockedItems.push(item.id);
    if (item.kind === 'frame') next.equippedFrame = item.frameKey;
  }
  return { ok: true, item, vaultState: next };
}

export function evaluateDailyQuests(dateKey, attempts = [], vaultState = {}, todayActivity = {}) {
  const day = dateKey || new Date().toISOString().slice(0, 10);
  const v = normalizeVaultState(vaultState);
  const todayAttempts = (attempts || []).filter((a) => String(a?.submitted_at || '').slice(0, 10) === day);
  const todayQuestions = todayAttempts.reduce((sum, a) => sum + (Number(a?.total_questions) || 0), 0) + (Number(todayActivity.arcadeQuestions) || 0);
  const todayHighAcc = todayAttempts.some((a) => {
    const tot = Number(a?.total_questions) || 0;
    const sc = Number(a?.score) || 0;
    return tot > 0 && Math.round((sc / tot) * 100) >= 80;
  });
  const quests = [
    {
      id: `q-warmup-${day}`,
      title: 'Daily Warm-Up',
      description: 'Answer at least 10 questions today (any exam or arcade mode).',
      reward: 60,
      progress: Math.min(10, todayQuestions),
      target: 10,
      completed: todayQuestions >= 10,
      claimed: Boolean(v.claimedQuests[`q-warmup-${day}`])
    },
    {
      id: `q-sharp-${day}`,
      title: 'Sharp Scholar',
      description: 'Score 80% or higher in a practice exam today.',
      reward: 90,
      progress: todayHighAcc ? 1 : 0,
      target: 1,
      completed: todayHighAcc,
      claimed: Boolean(v.claimedQuests[`q-sharp-${day}`])
    },
    {
      id: `q-arcade-${day}`,
      title: 'Blitz & Mastery',
      description: 'Play 60s Blitz, Survival Streak, or master 5 flashcards today.',
      reward: 75,
      progress: v.flashcardsMastered.length >= 5 || v.blitzBestScore > 0 || v.survivalBestStreak >= 3 ? 1 : 0,
      target: 1,
      completed: v.flashcardsMastered.length >= 5 || v.blitzBestScore > 0 || v.survivalBestStreak >= 3,
      claimed: Boolean(v.claimedQuests[`q-arcade-${day}`])
    }
  ];
  return quests;
}

export function computeUtmePrediction(attempts = [], targetUtme = 280) {
  const subjects = ['English', 'Physics', 'Chemistry', 'Biology'];
  const breakdown = {};
  const valid = (attempts || []).filter((a) => Number(a?.total_questions) > 0);
  for (const sub of subjects) {
    const matching = valid.filter((a) => String(a.subject || '').toLowerCase() === sub.toLowerCase());
    if (matching.length) {
      const sc = matching.reduce((s, a) => s + Number(a.score || 0), 0);
      const tot = matching.reduce((s, a) => s + Number(a.total_questions || 0), 0);
      breakdown[sub] = Math.round((sc / Math.max(1, tot)) * 100);
    } else {
      // Check review items inside mixed exams
      const subItems = [];
      for (const a of valid) {
        if (Array.isArray(a.review)) {
          for (const r of a.review) {
            if (String(r?.subject || '').toLowerCase() === sub.toLowerCase()) subItems.push(r);
          }
        }
      }
      if (subItems.length) {
        const hits = subItems.filter((r) => r.is_correct).length;
        breakdown[sub] = Math.round((hits / subItems.length) * 100);
      } else {
        breakdown[sub] = 45; // neutral baseline before practice
      }
    }
  }
  const projectedScore = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const target = Math.min(400, Math.max(120, Number(targetUtme) || 280));
  const practicedSubjects = subjects.filter((sub) => valid.some((a) => String(a.subject || '').toLowerCase() === sub.toLowerCase() || (Array.isArray(a.review) && a.review.some((r) => String(r?.subject || '').toLowerCase() === sub.toLowerCase())))).length;
  return {
    projectedScore,
    target,
    gap: Math.max(0, target - projectedScore),
    onTrack: projectedScore >= target,
    practicedSubjects,
    breakdown
  };
}

export function findWeakestTopic(attempts = []) {
  const topicStats = new Map();
  for (const a of attempts || []) {
    if (a?.topic && Number(a?.total_questions) > 0) {
      const key = `${a.subject || 'Physics'}::${a.topic}`;
      const cur = topicStats.get(key) || { subject: a.subject || 'Physics', topic: a.topic, score: 0, total: 0 };
      cur.score += Number(a.score || 0);
      cur.total += Number(a.total_questions || 0);
      topicStats.set(key, cur);
    }
    if (Array.isArray(a?.review)) {
      for (const r of a.review) {
        if (r?.subject && r?.topic) {
          const key = `${r.subject}::${r.topic}`;
          const cur = topicStats.get(key) || { subject: r.subject, topic: r.topic, score: 0, total: 0 };
          if (r.is_correct) cur.score += 1;
          cur.total += 1;
          topicStats.set(key, cur);
        }
      }
    }
  }
  if (!topicStats.size) {
    return {
      subject: 'Physics',
      topic: 'Motion',
      accuracy: null,
      isRecommendation: true,
      reason: 'Recommended high-yield JAMB starter topic'
    };
  }
  const ranked = [...topicStats.values()]
    .map((x) => ({ ...x, accuracy: Math.round((x.score / Math.max(1, x.total)) * 100) }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
  const weak = ranked[0];
  return {
    subject: weak.subject,
    topic: weak.topic,
    accuracy: weak.accuracy,
    isRecommendation: false,
    reason: `Lowest recent topic (${weak.accuracy}% across ${weak.total} questions)`
  };
}

export function computeBlitzStep(comboCount = 0, isCorrect = false) {
  if (!isCorrect) return { nextCombo: 0, multiplier: 1, deltaPoints: 0 };
  const nextCombo = Math.max(0, Number(comboCount) || 0) + 1;
  const multiplier = nextCombo >= 8 ? 4 : nextCombo >= 5 ? 3 : nextCombo >= 3 ? 2 : 1;
  return { nextCombo, multiplier, deltaPoints: 10 * multiplier };
}

export function computeStudyStreakWithShield(attempts = [], shieldCount = 0, referenceDate = null) {
  const days = [...new Set(
    (attempts || [])
      .map((a) => String(a?.submitted_at || '').slice(0, 10))
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
  )].sort().reverse();
  if (!days.length) return { streak: 0, shieldUsed: false };
  let streak = 1;
  let shields = Math.max(0, Number(shieldCount) || 0);
  let shieldUsed = false;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1] + 'T00:00:00Z');
    const curr = new Date(days[i] + 'T00:00:00Z');
    const diffDays = Math.round((prev.getTime() - curr.getTime()) / 86400000);
    if (diffDays === 1) {
      streak += 1;
    } else if (diffDays === 2 && shields > 0) {
      shields -= 1;
      shieldUsed = true;
      streak += 1;
    } else {
      break;
    }
  }
  if (referenceDate && /^\d{4}-\d{2}-\d{2}$/.test(referenceDate)) {
    const top = new Date(days[0] + 'T00:00:00Z');
    const ref = new Date(referenceDate + 'T00:00:00Z');
    const gap = Math.round((ref.getTime() - top.getTime()) / 86400000);
    if (gap > 2 || (gap === 2 && shields <= 0)) {
      return { streak: 0, shieldUsed: false };
    }
  }
  return { streak, shieldUsed };
}

// Safe arithmetic evaluator for the built-in JAMB Calculator (no eval/Function)
export function evaluateExpressionSafe(rawExpr) {
  const clean = String(rawExpr || '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, String(Math.PI))
    .replace(/\s+/g, '');
  if (!clean) return '0';
  if (!/^[0-9+\-*/().%]+$/.test(clean)) return 'Error';

  // Tokenize numbers, operators, parens
  const tokens = [];
  let i = 0;
  while (i < clean.length) {
    const ch = clean[i];
    const prev = tokens[tokens.length - 1];
    const isUnaryMinus = ch === '-' && (tokens.length === 0 || prev === '(' || ['+', '-', '*', '/'].includes(prev));
    if (/[0-9.]/.test(ch) || isUnaryMinus) {
      let numStr = ch;
      i++;
      while (i < clean.length && /[0-9.]/.test(clean[i])) {
        numStr += clean[i];
        i++;
      }
      if (numStr === '-' || numStr === '.' || numStr.split('.').length > 2) return 'Error';
      let val = Number(numStr);
      if (i < clean.length && clean[i] === '%') {
        val = val / 100;
        i++;
      }
      tokens.push(val);
    } else if ('+-*/()'.includes(ch)) {
      tokens.push(ch);
      i++;
    } else {
      return 'Error';
    }
  }

  let pos = 0;
  function parseExpr() {
    let val = parseTerm();
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const op = tokens[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm() {
    let val = parseFactor();
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const op = tokens[pos++];
      const rhs = parseFactor();
      if (op === '/') {
        if (rhs === 0) throw new Error('Division by zero');
        val = val / rhs;
      } else {
        val = val * rhs;
      }
    }
    return val;
  }
  function parseFactor() {
    const tok = tokens[pos++];
    if (typeof tok === 'number') return tok;
    if (tok === '(') {
      const inner = parseExpr();
      if (tokens[pos++] !== ')') throw new Error('Mismatched parentheses');
      return inner;
    }
    throw new Error('Syntax');
  }

  try {
    const result = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(result)) return 'Error';
    const rounded = Math.round(result * 1e10) / 1e10;
    return String(rounded);
  } catch {
    return 'Error';
  }
}
