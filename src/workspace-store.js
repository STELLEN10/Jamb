// Pure & persisted shared workspace store for Admin Control (/admin) and Question Collector (/collector).
// Works seamlessly offline on static hosts and enhances with Supabase RPCs when connected.

import { SUBJECTS, CURATED_QUESTIONS } from './study-data.js';

export const KG_WORKSPACE_BANK_KEY = 'kgjs_workspace_bank_v1';
export const KG_WORKSPACE_BATCHES_KEY = 'kgjs_workspace_batches_v1';
export const KG_WORKSPACE_REPORTS_KEY = 'kgjs_workspace_reports_v1';
export const KG_WORKSPACE_AUDIT_KEY = 'kgjs_workspace_audit_v1';
export const KG_WORKSPACE_DAILY_KEY = 'kgjs_workspace_daily_schedule_v1';

function readJson(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

export function normalizeQuestionRecord(raw = {}, defaultStatus = 'approved') {
  const answer = String(raw.correct_answer || '').trim().toUpperCase();
  const statusRaw = String(raw.status || defaultStatus).trim().toLowerCase();
  const status = ['approved', 'draft', 'archived'].includes(statusRaw) ? statusRaw : defaultStatus;
  const nowIso = raw.created_at || new Date().toISOString();
  const id =
    String(raw.id || '').trim() ||
    `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    subject: String(raw.subject || 'English').trim(),
    topic: String(raw.topic || 'General').trim(),
    question_text: String(raw.question_text || '').trim(),
    option_a: String(raw.option_a || '').trim(),
    option_b: String(raw.option_b || '').trim(),
    option_c: String(raw.option_c || '').trim(),
    option_d: String(raw.option_d || '').trim(),
    correct_answer: ['A', 'B', 'C', 'D'].includes(answer) ? answer : 'A',
    explanation: raw.explanation ? String(raw.explanation).trim() : '',
    status,
    source: raw.source || 'workspace',
    created_at: nowIso,
    updated_at: raw.updated_at || nowIso
  };
}

export function questionFingerprint(q = {}) {
  return (
    String(q.subject || '').trim().toLowerCase() +
    '|' +
    String(q.question_text || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/**
 * @param {any[]} existingBank
 * @param {any[]} incoming
 * @param {string} [status]
 */
export function mergeQuestionsIntoBankPure(existingBank = [], incoming = [], status = 'approved') {
  const bank = Array.isArray(existingBank) ? [...existingBank] : [];
  const seenFingerprints = new Set(bank.map(questionFingerprint));
  let insertedCount = 0;

  for (const raw of incoming || []) {
    const clean = normalizeQuestionRecord(raw, status);
    if (!clean.question_text || !SUBJECTS.includes(clean.subject)) continue;
    const fp = questionFingerprint(clean);
    if (seenFingerprints.has(fp)) continue;
    seenFingerprints.add(fp);
    bank.unshift(clean);
    insertedCount += 1;
  }

  return { bank, insertedCount };
}

/**
 * @param {any[]} existingBatches
 * @param {{ collectorName?: string, assignedSubjects?: string[], questions?: any[], note?: string }} [input]
 */
export function createCollectorBatchPure(
  existingBatches = [],
  { collectorName = 'Collector', assignedSubjects = SUBJECTS, questions = [], note = '' } = {}
) {
  const cleanQuestions = (questions || [])
    .map((q) => normalizeQuestionRecord(q, 'draft'))
    .filter((q) => q.question_text && SUBJECTS.includes(q.subject));

  if (!cleanQuestions.length) {
    return { ok: false, error: 'At least one valid question is required.', batches: existingBatches };
  }

  const subjectsCovered = [...new Set(cleanQuestions.map((q) => q.subject))];
  const batch = {
    id: `batch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    collector_name: String(collectorName || 'Collector').trim() || 'Collector',
    assigned_subjects: Array.isArray(assignedSubjects) ? assignedSubjects : SUBJECTS,
    subjects: subjectsCovered,
    question_count: cleanQuestions.length,
    note: String(note || '').trim(),
    status: 'pending',
    review_reason: '',
    reviewer_name: '',
    submitted_at: new Date().toISOString(),
    reviewed_at: null,
    questions: cleanQuestions
  };

  return {
    ok: true,
    batch,
    batches: [batch, ...(Array.isArray(existingBatches) ? existingBatches : [])]
  };
}

/**
 * @param {any[]} existingBatches
 * @param {any[]} existingBank
 * @param {{ batchId?: string, decision?: string, reviewerName?: string, reason?: string }} [input]
 */
export function reviewCollectorBatchPure(
  existingBatches = [],
  existingBank = [],
  { batchId = '', decision = 'rejected', reviewerName = 'Administrator', reason = '' } = {}
) {
  const batches = Array.isArray(existingBatches) ? [...existingBatches] : [];
  const idx = batches.findIndex((b) => String(b.id) === String(batchId));
  if (idx < 0) {
    return { ok: false, error: 'Submission batch not found.', batches, bank: existingBank, insertedCount: 0 };
  }

  const target = batches[idx];
  if (target.status !== 'pending') {
    return {
      ok: false,
      error: `Batch has already been ${target.status}.`,
      batches,
      bank: existingBank,
      insertedCount: 0
    };
  }

  const nextStatus = decision === 'approved' ? 'approved' : 'rejected';
  let nextBank = Array.isArray(existingBank) ? [...existingBank] : [];
  let insertedCount = 0;

  if (nextStatus === 'approved') {
    const merged = mergeQuestionsIntoBankPure(
      nextBank,
      (target.questions || []).map((q) => ({
        ...q,
        status: 'approved',
        source: `collector:${target.collector_name}`
      })),
      'approved'
    );
    nextBank = merged.bank;
    insertedCount = merged.insertedCount;
  }

  const updated = {
    ...target,
    status: nextStatus,
    reviewer_name: String(reviewerName || 'Administrator').trim(),
    review_reason: String(reason || '').trim(),
    reviewed_at: new Date().toISOString()
  };
  batches[idx] = updated;

  return {
    ok: true,
    batch: updated,
    batches,
    bank: nextBank,
    insertedCount
  };
}

export function updateQuestionInBankPure(existingBank = [], questionId, patch = {}) {
  const bank = Array.isArray(existingBank) ? [...existingBank] : [];
  const idx = bank.findIndex((q) => String(q.id) === String(questionId));
  const nowIso = new Date().toISOString();

  if (idx >= 0) {
    bank[idx] = normalizeQuestionRecord(
      { ...bank[idx], ...patch, id: bank[idx].id, updated_at: nowIso },
      bank[idx].status
    );
    return { ok: true, bank, question: bank[idx] };
  }

  // Allow editing a curated built-in question by materializing its override record.
  const seedMatch = CURATED_QUESTIONS.find((q) => String(q.id) === String(questionId));
  if (seedMatch) {
    const overridden = normalizeQuestionRecord(
      { ...seedMatch, ...patch, id: seedMatch.id, source: 'override', updated_at: nowIso },
      'approved'
    );
    return { ok: true, bank: [overridden, ...bank], question: overridden };
  }

  return { ok: false, error: 'Question not found.', bank };
}

export function setQuestionArchiveStatusPure(existingBank = [], questionId, archived = true) {
  const nextStatus = archived ? 'archived' : 'approved';
  return updateQuestionInBankPure(existingBank, questionId, { status: nextStatus });
}

export function buildCombinedBankPure(customBank = []) {
  const overrideById = new Map();
  const extraRows = [];

  for (const row of customBank || []) {
    if (!row || !row.id) continue;
    overrideById.set(String(row.id), normalizeQuestionRecord(row, row.status || 'approved'));
  }

  const combined = CURATED_QUESTIONS.map((q) => {
    const override = overrideById.get(String(q.id));
    if (override) {
      overrideById.delete(String(q.id));
      return override;
    }
    return normalizeQuestionRecord({ ...q, source: 'built-in', status: 'approved' }, 'approved');
  });

  for (const row of overrideById.values()) {
    extraRows.push(row);
  }

  return [...extraRows, ...combined];
}

export function queryBankQuestionsPure(
  customBank = [],
  { search = '', status = 'all', page = 0, pageSize = 20 } = {}
) {
  const all = buildCombinedBankPure(customBank);
  const qSearch = String(search || '').trim().toLowerCase();
  const qStatus = String(status || 'all').trim().toLowerCase();

  const filtered = all.filter((item) => {
    if (qStatus !== 'all' && String(item.status || '').toLowerCase() !== qStatus) return false;
    if (!qSearch) return true;
    const hay = `${item.subject} ${item.topic} ${item.question_text} ${item.explanation || ''}`.toLowerCase();
    return hay.includes(qSearch);
  });

  const safePageSize = Math.max(1, Number(pageSize) || 20);
  const safePage = Math.max(0, Number(page) || 0);
  const start = safePage * safePageSize;

  return {
    rows: filtered.slice(start, start + safePageSize),
    total: filtered.length,
    approvedTotal: all.filter((x) => x.status === 'approved').length,
    page: safePage,
    pageSize: safePageSize
  };
}

export function recordStudentReportPure(
  existingReports = [],
  { question = {}, studentUsername = 'student', reason = 'Flagged during practice' } = {}
) {
  const list = Array.isArray(existingReports) ? [...existingReports] : [];
  const report = {
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    question_id: question.id || '',
    subject: question.subject || 'Practice',
    topic: question.topic || 'General',
    question_text: question.question_text || '',
    student_username: String(studentUsername || 'student'),
    reason: String(reason || 'Flagged during practice'),
    status: 'open',
    created_at: new Date().toISOString()
  };
  return [report, ...list].slice(0, 100);
}

export function appendAuditLogPure(
  existingAudit = [],
  { actor = 'System', action = 'update', target = '', details = '' } = {}
) {
  const list = Array.isArray(existingAudit) ? [...existingAudit] : [];
  const entry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor: String(actor || 'System'),
    action: String(action || 'update'),
    target: String(target || ''),
    details: String(details || ''),
    created_at: new Date().toISOString()
  };
  return [entry, ...list].slice(0, 120);
}

export function loadWorkspaceBank() {
  const list = readJson(KG_WORKSPACE_BANK_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveWorkspaceBank(list) {
  writeJson(KG_WORKSPACE_BANK_KEY, Array.isArray(list) ? list : []);
}

export function loadWorkspaceBatches() {
  const list = readJson(KG_WORKSPACE_BATCHES_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveWorkspaceBatches(list) {
  writeJson(KG_WORKSPACE_BATCHES_KEY, Array.isArray(list) ? list : []);
}

export function loadWorkspaceReports() {
  const list = readJson(KG_WORKSPACE_REPORTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveWorkspaceReports(list) {
  writeJson(KG_WORKSPACE_REPORTS_KEY, Array.isArray(list) ? list : []);
}

export function loadWorkspaceAudit() {
  const list = readJson(KG_WORKSPACE_AUDIT_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveWorkspaceAudit(list) {
  writeJson(KG_WORKSPACE_AUDIT_KEY, Array.isArray(list) ? list : []);
}

export function loadWorkspaceDailySchedule() {
  const obj = readJson(KG_WORKSPACE_DAILY_KEY, {});
  return obj && typeof obj === 'object' ? obj : {};
}

export function saveWorkspaceDailySchedule(obj) {
  writeJson(KG_WORKSPACE_DAILY_KEY, obj && typeof obj === 'object' ? obj : {});
}

export function getEffectiveApprovedQuestions() {
  return buildCombinedBankPure(loadWorkspaceBank()).filter((q) => q.status === 'approved');
}
