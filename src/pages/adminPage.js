// Admin Control Centre (/admin) template with Access Gate and Full Operations Tabs

export function renderAdminPageHtml() {
  return `<section id="adminApp" class="hidden workspace-shell">
 <div id="adminAccessGate" class="panel workspace-gate">
  <div class="between">
   <div>
    <span class="pill">PROTECTED WORKSPACE · /admin</span>
    <h1 style="margin:8px 0 4px">Admin Control Centre</h1>
    <p id="adminGateSubtitle" class="small muted">Verify your administrator passcode to open question bank, review queue, and student controls.</p>
   </div>
   <button type="button" class="secondary kg-inline-icon" data-ui-icon-before="chevronLeft" onclick="navigateAppRoute('student')">Student Portal</button>
  </div>
  <div id="adminGateMsg" class="kg-auth-msg hidden" role="status" aria-live="polite"></div>
  <form id="adminGateForm" class="workspace-gate-form" onsubmit="event.preventDefault();submitWorkspaceGate('admin')">
   <div id="adminGateNameWrap" class="hidden">
    <label for="adminGateLabel">Administrator name</label>
    <input id="adminGateLabel" type="text" maxlength="40" placeholder="e.g. Lead Administrator">
   </div>
   <label for="adminGatePasscode" id="adminGatePasscodeLabel">Administrator passcode</label>
   <div class="kg-pw-wrap">
    <input id="adminGatePasscode" type="password" autocomplete="current-password" placeholder="Enter administrator passcode (min 6 chars)" required>
    <button type="button" class="kg-pw-eye" onclick="togglePasswordField('adminGatePasscode',this)" aria-label="Show passcode"></button>
   </div>
   <div id="adminGateConfirmWrap" class="hidden">
    <label for="adminGateConfirm">Confirm administrator passcode</label>
    <div class="kg-pw-wrap">
     <input id="adminGateConfirm" type="password" autocomplete="new-password" placeholder="Re-enter passcode">
     <button type="button" class="kg-pw-eye" onclick="togglePasswordField('adminGateConfirm',this)" aria-label="Show confirm passcode"></button>
    </div>
   </div>
   <div class="row section">
    <button type="submit" id="adminGateBtn" class="kg-inline-icon" data-ui-icon-before="lock">Unlock Admin Control</button>
    <button type="button" class="secondary" onclick="navigateAppRoute('student')">Return Home</button>
   </div>
  </form>
 </div>

 <div id="adminWorkspaceBody" class="hidden">
  <div class="between">
   <div>
    <span class="pill">ADMIN · /admin</span>
    <h1 style="margin:8px 0 4px">Admin Control Centre</h1>
    <p class="muted">Platform operations, review queue, and quality control.</p>
   </div>
   <div class="row">
    <button type="button" class="secondary kg-inline-icon" data-ui-icon-before="home" onclick="navigateAppRoute('student')">Student Portal</button>
    <button type="button" class="secondary" onclick="navigateAppRoute('collector')">Collector Workspace</button>
    <button type="button" class="danger kg-inline-icon" data-ui-icon-before="logOut" onclick="lockWorkspace('admin')">Sign out</button>
   </div>
  </div>
  <div class="grid">
   <div class="card">Students<div class="metric" id="mStudents">0</div></div>
   <div class="card">Collectors<div class="metric" id="mCollectors">0</div></div>
   <div class="card">Approved questions<div class="metric" id="mQuestions">0</div></div>
   <div class="card">Pending batches<div class="metric" id="mPending">0</div></div>
  </div>
  <nav class="tabs" id="adminTabs">
   <button class="active" onclick="adminPage('overview',this)">Overview</button>
   <button onclick="adminPage('students',this)">Students</button>
   <button onclick="adminPage('collectors',this)">Collectors</button>
   <button onclick="adminPage('bank',this)">Question bank</button>
   <button onclick="adminPage('review',this)">Review queue</button>
   <button onclick="adminPage('challenge',this)">Daily Challenge</button>
   <button onclick="adminPage('reports',this)">Reports</button>
   <button onclick="adminPage('audit',this)">Activity log</button>
  </nav>
  <div id="admin-overview" class="panel adminpage">
   <div class="between"><h2>Administration overview</h2><button type="button" class="secondary" onclick="loadAdmin()">Refresh dashboard</button></div>
   <div class="notice" id="adminModeNotice">Current setup: active administrators can import questions directly into the approved Question Bank, review pending batches from Question Collectors (/collector), inspect reports, and audit activity logs.</div>
   <div id="adminOverviewSummary" class="section"></div>
  </div>
  <div id="admin-students" class="panel adminpage hidden"><h2>Student management</h2><div id="studentsTable">Loading student accounts…</div></div>
  <div id="admin-collectors" class="panel adminpage hidden"><h2>Collector management</h2><p class="small muted">Collectors work in /collector and submit question batches for your review before publication.</p><div id="collectorsTable">Loading collector roster…</div></div>
  <div id="admin-bank" class="panel adminpage hidden">
   <h2>Question bank</h2>
   <p class="small muted">Browse every question across all subjects. Search and status filters apply across the full bank.</p>
   <div class="import-panel">
    <h3>Admin bulk question importer</h3>
    <p class="small muted">Import CSV or Excel files directly into the approved Question Bank. Required columns: subject, topic, question, option_a, option_b, option_c, option_d, correct_answer. Explanations are optional. Maximum 500 questions per import.</p>
    <label for="adminBulkFile">Question file</label>
    <input type="file" id="adminBulkFile" accept=".csv,.xlsx,.xls">
    <div class="row section"><button onclick="previewAdminBulk()">Preview &amp; validate</button><button class="secondary" onclick="downloadTemplate()">Download CSV template</button></div>
    <div id="adminImportSummary" class="small muted"></div>
    <div id="adminImportPreview" class="import-preview"></div>
    <button id="adminImportSubmit" class="good hidden section" onclick="submitAdminImport()">Import approved questions</button>
   </div>
   <div class="import-panel" id="manualQuestionPanel">
    <h3>Manual question importer</h3>
    <p class="small muted">Add one question directly to the approved Question Bank or edit an existing one.</p>
    <div class="manual-question-grid">
     <div><label for="manualSubject">Subject</label><select id="manualSubject"><option>English</option><option>Physics</option><option>Chemistry</option><option>Biology</option></select></div>
     <div><label for="manualTopic">Topic</label><input id="manualTopic" placeholder="e.g. Motion, Ecology"></div>
    </div>
    <label for="manualQuestionText">Question</label>
    <textarea id="manualQuestionText" rows="3" placeholder="Enter the question"></textarea>
    <div class="manual-question-grid">
     <div><label for="manualOptionA">Option A</label><textarea id="manualOptionA" rows="2"></textarea></div>
     <div><label for="manualOptionB">Option B</label><textarea id="manualOptionB" rows="2"></textarea></div>
     <div><label for="manualOptionC">Option C</label><textarea id="manualOptionC" rows="2"></textarea></div>
     <div><label for="manualOptionD">Option D</label><textarea id="manualOptionD" rows="2"></textarea></div>
    </div>
    <div class="manual-question-grid"><div><label for="manualCorrectAnswer">Correct answer</label><select id="manualCorrectAnswer"><option value="">Choose answer</option><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option></select></div></div>
    <label for="manualExplanation">Explanation (optional)</label>
    <textarea id="manualExplanation" rows="3" placeholder="Explain why the answer is correct"></textarea>
    <div class="row section"><button id="manualQuestionSave" class="good" onclick="submitManualQuestion()">Add question</button><button id="manualQuestionCancel" class="secondary hidden" onclick="cancelManualQuestionEdit()">Cancel edit</button></div>
    <p id="manualQuestionStatus" class="small muted" aria-live="polite"></p>
   </div>
   <div class="bank-controls">
    <div><label for="adminQuestionSearch">Search questions</label><input id="adminQuestionSearch" type="search" placeholder="Search question text" oninput="scheduleAdminQuestionSearch()"></div>
    <div><label for="adminQuestionStatus">Status</label><select id="adminQuestionStatus" onchange="loadAdminQuestionBank(0)"><option value="all">All statuses</option><option value="approved">Approved</option><option value="draft">Draft</option><option value="archived">Archived</option></select></div>
   </div>
   <div id="bankTable"><p class="muted">Question archive has not been loaded yet.</p></div>
   <div id="bankPagination" class="bank-pagination"></div>
  </div>
  <div id="admin-review" class="panel adminpage hidden">
   <div class="between"><h2>Submission review</h2><button type="button" class="secondary" onclick="loadAdmin()">Refresh queue</button></div>
   <div id="reviewQueue">Loading collector batches…</div>
  </div>
  <div id="admin-challenge" class="panel adminpage hidden">
   <h2>Daily Challenge management</h2>
   <div class="notice">Each day contains one shared 20-question challenge: 5 English, 5 Physics, 5 Chemistry and 5 Biology questions.</div>
   <div class="import-panel">
    <h3>Daily Challenge question importer</h3>
    <p class="small muted">Upload CSV or Excel with subject, topic, question, option_a, option_b, option_c, option_d, correct_answer and optional explanation. Maximum 500 per batch.</p>
    <label for="dailyBulkFile">Daily Challenge question file</label>
    <input type="file" id="dailyBulkFile" accept=".csv,.xlsx,.xls">
    <div class="row section"><button onclick="previewDailyBulk()">Preview &amp; validate</button><button class="secondary" onclick="downloadDailyTemplate()">Download Daily Challenge CSV template</button></div>
    <div id="dailyImportSummary" class="small muted"></div>
    <div id="dailyImportPreview" class="import-preview"></div>
    <button id="dailyImportSubmit" class="good hidden section" onclick="submitDailyImport()">Import Daily Challenge questions</button>
   </div>
   <h3>Publish a challenge</h3>
   <div class="grid"><div><label>Date</label><input id="challengeDate" type="date"></div><div><label>Duration</label><select id="challengeTime"><option>10</option><option selected>15</option><option>20</option><option>30</option></select></div><div><label>Fallback deadline</label><input id="challengeDeadline" type="datetime-local"></div></div>
   <p class="small muted">Selects 5 approved questions per subject and saves the same 20-question set for that date.</p>
   <button onclick="publishChallenge()">Save / publish mixed challenge</button>
   <p id="challengeStatus" class="small muted"></p>
   <div class="section"><div class="between"><h3>Daily Challenge attempt results</h3><button class="secondary" onclick="loadAdminDailyResults()">Refresh results</button></div><p class="small muted">Includes completed, in-progress and abandoned attempts.</p><div id="dailyAdminResults"><p class="muted">Results have not been loaded.</p></div></div>
  </div>
  <div id="admin-reports" class="panel adminpage hidden"><h2>Student reports &amp; corrections</h2><div id="reportsList">No student reports yet.</div></div>
  <div id="admin-audit" class="panel adminpage hidden"><h2>Admin activity log</h2><div id="auditList">No activity log records yet.</div></div>
 </div>
</section>`;
}
