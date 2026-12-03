import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGeneralExamQuestions,
  buildTopicExamQuestions,
  buildCustomExamQuestions,
  buildDailyChallengeQuestions,
  gradeExamAttempt,
  calculateExamPoints,
  filterRecordsBySubject,
  buildSavedDrillQuestions,
  computeProgressAnalytics,
  computeStudyStreak
} from '../src/study-data.js';
import {
  computeScholarRank,
  getDefaultVaultState,
  computePointsWallet,
  purchaseVaultItemPure,
  evaluateDailyQuests,
  computeUtmePrediction,
  findWeakestTopic,
  computeBlitzStep,
  computeStudyStreakWithShield,
  evaluateExpressionSafe
} from '../src/study-vault.js';
import {
  evaluatePasswordStrength,
  validateSignupInput,
  registerAccountPure,
  authenticateAccountPure,
  resetPasswordPure,
  checkUsernameAvailabilityPure,
  storageKeyForUser
} from '../src/auth.js';
import {
  isValidSupabaseUrl,
  isValidSupabaseKey,
  resolveSupabaseConfigPure
} from '../src/config.js';
import {
  APP_ROUTES,
  parseAppRoute,
  buildRoutePath
} from '../src/router.js';
import {
  createCollectorBatchPure,
  reviewCollectorBatchPure,
  mergeQuestionsIntoBankPure,
  updateQuestionInBankPure,
  setQuestionArchiveStatusPure,
  queryBankQuestionsPure,
  recordStudentReportPure,
  appendAuditLogPure
} from '../src/workspace-store.js';

test('buildGeneralExamQuestions returns exact requested counts per subject', () => {
  const qs = buildGeneralExamQuestions([
    { subject: 'English', question_count: 5 },
    { subject: 'Physics', question_count: 12 }
  ], 'seed-1');
  assert.equal(qs.length, 17);
  assert.equal(qs.filter((q) => q.subject === 'English').length, 5);
  assert.equal(qs.filter((q) => q.subject === 'Physics').length, 12);
});

test('buildTopicExamQuestions prioritizes matching topic and matches requested count', () => {
  const qs = buildTopicExamQuestions({ subject: 'Physics', topic: 'Motion', count: 4 }, 'seed-2');
  assert.equal(qs.length, 4);
  assert.equal(qs[0].topic, 'Motion');
  assert.ok(qs.every((q) => q.subject === 'Physics'));
});

test('buildCustomExamQuestions distributes across selected subjects and topics', () => {
  const qs = buildCustomExamQuestions(['Biology::Cell Biology', 'Chemistry::Acids and Bases'], 6, 'seed-3');
  assert.equal(qs.length, 6);
  assert.equal(qs.filter((q) => q.subject === 'Biology').length, 3);
  assert.equal(qs.filter((q) => q.subject === 'Chemistry').length, 3);
});

test('buildDailyChallengeQuestions builds deterministic 20-question mixed set', () => {
  const a = buildDailyChallengeQuestions('2026-12-02');
  const b = buildDailyChallengeQuestions('2026-12-02');
  assert.equal(a.length, 20);
  assert.deepEqual(a.map((q) => q.id), b.map((q) => q.id));
  for (const subject of ['English', 'Physics', 'Chemistry', 'Biology']) {
    assert.equal(a.filter((q) => q.subject === subject).length, 5);
  }
});

test('gradeExamAttempt computes score, accuracy, and review items', () => {
  const qs = buildDailyChallengeQuestions('2026-12-02').slice(0, 4);
  const answers = {
    0: qs[0].correct_answer,
    1: qs[1].correct_answer === 'A' ? 'B' : 'A',
    2: qs[2].correct_answer
  };
  const result = gradeExamAttempt(qs, answers);
  assert.equal(result.score, 2);
  assert.equal(result.total, 4);
  assert.equal(result.accuracy, 50);
  assert.equal(result.review[0].is_correct, true);
  assert.equal(result.review[1].is_correct, false);
  assert.equal(result.review[3].selected_answer, null);
});

test('calculateExamPoints awards specific bonus points on perfect scores', () => {
  const partial = calculateExamPoints({ score: 8, total: 10, streak: 2, timeLeftSeconds: 300, durationSeconds: 600 });
  assert.equal(partial.isPerfect, false);
  assert.equal(partial.basePoints, 80);
  assert.equal(partial.perfectBonus, 0);
  assert.equal(partial.streakBonus, 10);
  assert.equal(partial.totalPoints, 90);

  const perfect10 = calculateExamPoints({ score: 10, total: 10, streak: 2, timeLeftSeconds: 300, durationSeconds: 600 });
  assert.equal(perfect10.isPerfect, true);
  assert.equal(perfect10.basePoints, 100);
  assert.equal(perfect10.perfectBonus, 150);
  assert.equal(perfect10.streakBonus, 10);
  assert.equal(perfect10.speedBonus, 15);
  assert.equal(perfect10.totalPoints, 275);

  const perfectDaily = calculateExamPoints({ score: 20, total: 20, streak: 0, examType: 'daily' });
  assert.equal(perfectDaily.isPerfect, true);
  assert.equal(perfectDaily.perfectBonus, 200);
  assert.equal(perfectDaily.totalPoints, 400);
});

test('filterRecordsBySubject and buildSavedDrillQuestions support subject filtering and enrichment', () => {
  const attempts = [
    { id: '1', subject: 'Physics', score: 9, total_questions: 10 },
    { id: '2', subject: 'Biology', score: 10, total_questions: 10 },
    { id: '3', subject: 'General Examination', review: [{ subject: 'Chemistry' }] }
  ];
  assert.equal(filterRecordsBySubject(attempts, 'All').length, 3);
  assert.equal(filterRecordsBySubject(attempts, 'Physics').length, 1);
  assert.equal(filterRecordsBySubject(attempts, 'Chemistry').length, 1);
  assert.equal(filterRecordsBySubject(attempts, 'Mixed').length, 1);

  const saved = [
    { id: 'phy-1', subject: 'Physics', topic: 'Motion', question_text: 'Saved Q1' },
    { id: 'bio-1', subject: 'Biology', topic: 'Cell Biology', question_text: 'Saved Q2' }
  ];
  const bioDrill = buildSavedDrillQuestions(saved, 'Biology');
  assert.equal(bioDrill.length, 1);
  assert.equal(bioDrill[0].subject, 'Biology');
  assert.ok(bioDrill[0].option_a && bioDrill[0].correct_answer);
});

test('computeProgressAnalytics and computeStudyStreak aggregate submitted attempts and points', () => {
  const attempts = [
    { subject: 'Physics', topic: 'Motion', score: 8, total_questions: 10, points_earned: 80, submitted_at: '2026-12-02T10:00:00Z' },
    { subject: 'Biology', topic: 'Ecology', score: 10, total_questions: 10, points_earned: 250, submitted_at: '2026-12-01T10:00:00Z' }
  ];
  const analytics = computeProgressAnalytics(attempts);
  assert.equal(analytics.totalExams, 2);
  assert.equal(analytics.totalScore, 18);
  assert.equal(analytics.totalQuestions, 20);
  assert.equal(analytics.accuracy, 90);
  assert.equal(analytics.perfectExams, 1);
  assert.equal(analytics.totalPoints, 330);
  assert.equal(computeStudyStreak(attempts), 2);
});

test('computeScholarRank tracks levels, progress percent, and points needed', () => {
  const starter = computeScholarRank(75);
  assert.equal(starter.level, 1);
  assert.equal(starter.title, 'Fresh Candidate');
  assert.equal(starter.progressPct, 50);
  assert.equal(starter.pointsToNext, 75);

  const captain = computeScholarRank(900);
  assert.equal(captain.level, 4);
  assert.equal(captain.title, 'UTME Captain');
  assert.equal(captain.nextTitle, 'Distinction Scholar');
});

test('purchaseVaultItemPure deducts points safely, unlocks frames, and adds power-ups', () => {
  const initial = getDefaultVaultState();
  const insufficient = purchaseVaultItemPure('frame_gold', 50, initial);
  assert.equal(insufficient.ok, false);

  const boughtPowerup = purchaseVaultItemPure('pu_fifty_fifty', 200, initial);
  assert.equal(boughtPowerup.ok, true);
  assert.ok(boughtPowerup.vaultState);
  assert.equal(boughtPowerup.vaultState.powerups.fifty_fifty, 2);
  assert.equal(computePointsWallet(200, boughtPowerup.vaultState).available, 160);

  const boughtFrame = purchaseVaultItemPure('frame_gold', 200, boughtPowerup.vaultState);
  assert.equal(boughtFrame.ok, true);
  assert.ok(boughtFrame.vaultState);
  assert.equal(boughtFrame.vaultState.equippedFrame, 'frame_gold');
  assert.ok(boughtFrame.vaultState.unlockedItems.includes('frame_gold'));
  assert.equal(computePointsWallet(200, boughtFrame.vaultState).available, 40);

  const duplicateFrame = purchaseVaultItemPure('frame_gold', 500, boughtFrame.vaultState);
  assert.equal(duplicateFrame.ok, false);
});

test('evaluateDailyQuests detects completion from attempts and vault activity', () => {
  const day = '2026-12-02';
  const attempts = [
    { subject: 'Physics', score: 9, total_questions: 10, submitted_at: `${day}T09:00:00Z` }
  ];
  const v = { ...getDefaultVaultState(), blitzBestScore: 120 };
  const quests = evaluateDailyQuests(day, attempts, v);
  assert.equal(quests.length, 3);
  assert.equal(quests[0].completed, true);
  assert.equal(quests[1].completed, true);
  assert.equal(quests[2].completed, true);
});

test('computeUtmePrediction and findWeakestTopic identify projected 400 score and weak topics', () => {
  const attempts = [
    { subject: 'English', topic: 'Concord', score: 8, total_questions: 10 },
    { subject: 'Physics', topic: 'Optics', score: 3, total_questions: 10 },
    { subject: 'Chemistry', topic: 'Acids', score: 7, total_questions: 10 },
    { subject: 'Biology', topic: 'Cell Biology', score: 9, total_questions: 10 }
  ];
  const pred = computeUtmePrediction(attempts, 280);
  assert.equal(pred.projectedScore, 270);
  assert.equal(pred.gap, 10);
  assert.equal(pred.onTrack, false);

  const weakest = findWeakestTopic(attempts);
  assert.equal(weakest.subject, 'Physics');
  assert.equal(weakest.topic, 'Optics');
  assert.equal(weakest.accuracy, 30);
});

test('computeBlitzStep, computeStudyStreakWithShield, and evaluateExpressionSafe work deterministically', () => {
  assert.deepEqual(computeBlitzStep(0, true), { nextCombo: 1, multiplier: 1, deltaPoints: 10 });
  assert.deepEqual(computeBlitzStep(4, true), { nextCombo: 5, multiplier: 3, deltaPoints: 30 });
  assert.deepEqual(computeBlitzStep(5, false), { nextCombo: 0, multiplier: 1, deltaPoints: 0 });

  const gappedAttempts = [
    { submitted_at: '2026-12-02T10:00:00Z' },
    { submitted_at: '2026-11-30T10:00:00Z' }
  ];
  assert.equal(computeStudyStreakWithShield(gappedAttempts, 0).streak, 1);
  assert.equal(computeStudyStreakWithShield(gappedAttempts, 1).streak, 2);
  assert.equal(computeStudyStreakWithShield(gappedAttempts, 1).shieldUsed, true);

  assert.equal(evaluateExpressionSafe('25 * 4 + 10'), '110');
  assert.equal(evaluateExpressionSafe('(100 - 20) / 4'), '20');
  assert.equal(evaluateExpressionSafe('50% * 200'), '100');
  assert.equal(evaluateExpressionSafe('10 / 0'), 'Error');
});

test('auth validation, password strength, registration, login, reset, and scoped keys work reliably', async () => {
  assert.equal(evaluatePasswordStrength('abc').label, 'Too short');
  assert.equal(evaluatePasswordStrength('abcdef').label, 'Weak');
  assert.equal(evaluatePasswordStrength('StudyPass1!').label, 'Strong');

  const badSignup = validateSignupInput({
    fullName: 'Adaobi',
    username: 'a!',
    email: 'not-an-email',
    password: 'Password1',
    confirmPassword: 'Password1'
  });
  assert.equal(badSignup.ok, false);

  const reg = await registerAccountPure([], {
    fullName: 'Adaobi Okafor',
    username: 'Ada_Scholar',
    email: 'Ada@Example.com',
    password: 'StudyPass1!',
    confirmPassword: 'StudyPass1!',
    targetUtme: 320,
    avatarKey: 'class_science'
  });
  assert.equal(reg.ok, true);
  assert.ok(reg.account);
  assert.ok(reg.accounts);
  assert.equal(reg.account.username, 'ada_scholar');
  assert.equal(reg.account.email, 'ada@example.com');
  assert.equal(reg.account.target_utme, 320);
  assert.equal('passwordHash' in reg.account, false);
  assert.equal(checkUsernameAvailabilityPure(reg.accounts, 'ada_scholar').available, false);
  assert.equal(checkUsernameAvailabilityPure(reg.accounts, 'chidi_99').available, true);

  const dup = await registerAccountPure(reg.accounts, {
    fullName: 'Another',
    username: 'ada_scholar',
    email: 'other@example.com',
    password: 'StudyPass1!',
    confirmPassword: 'StudyPass1!'
  });
  assert.equal(dup.ok, false);

  const wrongPw = await authenticateAccountPure(reg.accounts, { identifier: 'ada_scholar', password: 'WrongPassword' });
  assert.equal(wrongPw.ok, false);

  const loginByUsername = await authenticateAccountPure(reg.accounts, { identifier: '@ada_scholar', password: 'StudyPass1!' });
  assert.equal(loginByUsername.ok, true);
  assert.ok(loginByUsername.account);
  assert.equal(loginByUsername.account.id, reg.account.id);

  const loginByEmail = await authenticateAccountPure(reg.accounts, { identifier: 'ADA@EXAMPLE.COM', password: 'StudyPass1!' });
  assert.equal(loginByEmail.ok, true);

  const reset = await resetPasswordPure(reg.accounts, {
    username: 'ada_scholar',
    email: 'ada@example.com',
    newPassword: 'NewStrongPassword2!',
    confirmPassword: 'NewStrongPassword2!'
  });
  assert.equal(reset.ok, true);
  assert.ok(reset.accounts);

  const oldPwBlocked = await authenticateAccountPure(reset.accounts, { identifier: 'ada_scholar', password: 'StudyPass1!' });
  assert.equal(oldPwBlocked.ok, false);
  const newPwWorks = await authenticateAccountPure(reset.accounts, { identifier: 'ada_scholar', password: 'NewStrongPassword2!' });
  assert.equal(newPwWorks.ok, true);

  assert.equal(storageKeyForUser('kgjs_local_attempts', 'local-student'), 'kgjs_local_attempts');
  assert.equal(storageKeyForUser('kgjs_local_attempts', reg.account.id), `kgjs_local_attempts__${reg.account.id}`);
});

test('config helpers reject placeholder or empty credentials and resolve valid env or runtime config', () => {
  assert.equal(isValidSupabaseUrl('MY_SUPABASE_URL'), false);
  assert.equal(isValidSupabaseUrl('http://insecure.supabase.co'), false);
  assert.equal(isValidSupabaseUrl('https://demo.supabase.co'), true);

  assert.equal(isValidSupabaseKey('MY_SUPABASE_ANON_KEY'), false);
  assert.equal(isValidSupabaseKey('short'), false);
  assert.equal(isValidSupabaseKey('public_anon_key_1234567890'), true);

  const unconfigured = resolveSupabaseConfigPure({
    envConfig: { url: 'MY_SUPABASE_URL', anonKey: 'MY_SUPABASE_ANON_KEY' },
    runtimeConfig: { supabaseUrl: '', supabaseAnonKey: '' }
  });
  assert.equal(unconfigured.isConfigured, false);
  assert.equal(unconfigured.url, '');
  assert.equal(unconfigured.anonKey, '');

  const fromRuntime = resolveSupabaseConfigPure({
    envConfig: { url: '', anonKey: '' },
    runtimeConfig: {
      supabaseUrl: 'https://demo.supabase.co',
      supabaseAnonKey: 'public_anon_key_1234567890'
    }
  });
  assert.equal(fromRuntime.isConfigured, true);
  assert.equal(fromRuntime.url, 'https://demo.supabase.co');

  const envWins = resolveSupabaseConfigPure({
    envConfig: {
      url: 'https://build.supabase.co',
      anonKey: 'build_anon_key_1234567890'
    },
    runtimeConfig: {
      supabaseUrl: 'https://runtime.supabase.co',
      supabaseAnonKey: 'runtime_anon_key_1234567890'
    }
  });
  assert.equal(envWins.isConfigured, true);
  assert.equal(envWins.url, 'https://build.supabase.co');
});

test('router parses /, /admin, /collector paths and query params consistently', () => {
  assert.equal(parseAppRoute('/', ''), APP_ROUTES.STUDENT);
  assert.equal(parseAppRoute('/index.html', ''), APP_ROUTES.STUDENT);
  assert.equal(parseAppRoute('/admin', ''), APP_ROUTES.ADMIN);
  assert.equal(parseAppRoute('/admin/', ''), APP_ROUTES.ADMIN);
  assert.equal(parseAppRoute('/collector', ''), APP_ROUTES.COLLECTOR);
  assert.equal(parseAppRoute('/collector/', ''), APP_ROUTES.COLLECTOR);
  assert.equal(parseAppRoute('/', '?workspace=admin'), APP_ROUTES.ADMIN);
  assert.equal(parseAppRoute('/', '?workspace=collector'), APP_ROUTES.COLLECTOR);

  assert.equal(buildRoutePath(APP_ROUTES.STUDENT), '/');
  assert.equal(buildRoutePath(APP_ROUTES.ADMIN), '/admin');
  assert.equal(buildRoutePath(APP_ROUTES.COLLECTOR), '/collector');
});

test('workspace store supports collector submission, admin approval/rejection, editing, archiving, and audit logs', () => {
  const sampleQ = {
    subject: 'Physics',
    topic: 'Waves',
    question_text: 'What is the SI unit of frequency?',
    option_a: 'Hertz',
    option_b: 'Newton',
    option_c: 'Joule',
    option_d: 'Watt',
    correct_answer: 'A',
    explanation: 'Frequency is measured in Hertz (Hz).'
  };

  const submitted = createCollectorBatchPure([], {
    collectorName: 'Ada Collector',
    questions: [sampleQ],
    note: 'Physics wave drill'
  });
  assert.equal(submitted.ok, true);
  assert.equal(submitted.batches.length, 1);
  assert.equal(submitted.batches[0].status, 'pending');

  const approved = reviewCollectorBatchPure(submitted.batches, [], {
    batchId: submitted.batches[0].id,
    decision: 'approved',
    reviewerName: 'Lead Admin'
  });
  assert.equal(approved.ok, true);
  assert.equal(approved.insertedCount, 1);
  assert.equal(approved.batches[0].status, 'approved');
  assert.equal(approved.bank.length, 1);
  assert.equal(approved.bank[0].status, 'approved');

  const dupReview = reviewCollectorBatchPure(approved.batches, approved.bank, {
    batchId: approved.batches[0].id,
    decision: 'rejected'
  });
  assert.equal(dupReview.ok, false);

  const merged = mergeQuestionsIntoBankPure(approved.bank, [sampleQ], 'approved');
  assert.equal(merged.insertedCount, 0);

  const edited = updateQuestionInBankPure(approved.bank, approved.bank[0].id, {
    explanation: 'Updated wave explanation.'
  });
  assert.equal(edited.ok, true);
  assert.equal(edited.bank[0].explanation, 'Updated wave explanation.');

  const archived = setQuestionArchiveStatusPure(edited.bank, edited.bank[0].id, true);
  assert.equal(archived.ok, true);
  const queryArchived = queryBankQuestionsPure(archived.bank, { status: 'archived' });
  assert.equal(queryArchived.total, 1);

  const reports = recordStudentReportPure([], { question: sampleQ, studentUsername: 'ada_scholar' });
  assert.equal(reports.length, 1);
  assert.equal(reports[0].status, 'open');

  const audit = appendAuditLogPure([], { actor: 'Lead Admin', action: 'review_approved', target: 'batch-1' });
  assert.equal(audit.length, 1);
});



