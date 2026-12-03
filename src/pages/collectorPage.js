// Question Collector Workspace (/collector) template with Access Gate, Batch Composer, and Bulk Importer

export function renderCollectorPageHtml() {
  return `<section id="collectorApp" class="hidden workspace-shell">
 <div id="collectorAccessGate" class="panel workspace-gate">
  <div class="between">
   <div>
    <span class="pill">PROTECTED WORKSPACE · /collector</span>
    <h1 style="margin:8px 0 4px">Question Collector Workspace</h1>
    <p id="collectorGateSubtitle" class="small muted">Verify your collector passcode to compose and submit question batches for Admin review.</p>
   </div>
   <button type="button" class="secondary kg-inline-icon" data-ui-icon-before="chevronLeft" onclick="navigateAppRoute('student')">Student Portal</button>
  </div>
  <div id="collectorGateMsg" class="kg-auth-msg hidden" role="status" aria-live="polite"></div>
  <form id="collectorGateForm" class="workspace-gate-form" onsubmit="event.preventDefault();submitWorkspaceGate('collector')">
   <div id="collectorGateNameWrap" class="hidden">
    <label for="collectorGateLabel">Collector display name</label>
    <input id="collectorGateLabel" type="text" maxlength="40" placeholder="e.g. Biology Contributor">
   </div>
   <label for="collectorGatePasscode" id="collectorGatePasscodeLabel">Collector passcode</label>
   <div class="kg-pw-wrap">
    <input id="collectorGatePasscode" type="password" autocomplete="current-password" placeholder="Enter collector passcode (min 6 chars)" required>
    <button type="button" class="kg-pw-eye" onclick="togglePasswordField('collectorGatePasscode',this)" aria-label="Show passcode"></button>
   </div>
   <div id="collectorGateConfirmWrap" class="hidden">
    <label for="collectorGateConfirm">Confirm collector passcode</label>
    <div class="kg-pw-wrap">
     <input id="collectorGateConfirm" type="password" autocomplete="new-password" placeholder="Re-enter passcode">
     <button type="button" class="kg-pw-eye" onclick="togglePasswordField('collectorGateConfirm',this)" aria-label="Show confirm passcode"></button>
    </div>
   </div>
   <div class="row section">
    <button type="submit" id="collectorGateBtn" class="kg-inline-icon" data-ui-icon-before="lock">Unlock Collector Workspace</button>
    <button type="button" class="secondary" onclick="navigateAppRoute('student')">Return Home</button>
   </div>
  </form>
 </div>

 <div id="collectorWorkspaceBody" class="hidden">
  <div class="between">
   <div>
    <span class="pill">COLLECTOR · /collector</span>
    <h1 style="margin:8px 0 4px">Question Collector Workspace</h1>
    <p class="muted">Prepare single questions or bulk CSV/Excel batches for administrator approval.</p>
   </div>
   <div class="row">
    <button type="button" class="secondary kg-inline-icon" data-ui-icon-before="home" onclick="navigateAppRoute('student')">Student Portal</button>
    <button type="button" class="secondary" onclick="navigateAppRoute('admin')">Admin Control</button>
    <button type="button" class="danger kg-inline-icon" data-ui-icon-before="logOut" onclick="lockWorkspace('collector')">Lock Workspace</button>
   </div>
  </div>
  <div class="notice">Collectors cannot publish questions directly or approve their own submissions. Every batch enters the Admin review queue first.</div>
  <div class="grid section">
   <div class="card">Assigned subjects<div class="metric" id="collectorSubjects" style="font-size:17px;line-height:1.35">English, Physics, Chemistry, Biology</div></div>
   <div class="card">Submitted batches<div class="metric" id="collectorBatches">0</div></div>
   <div class="card">Approved questions<div class="metric" id="collectorApproved">0</div></div>
  </div>

  <div class="panel section">
   <h2>Quick Question Composer</h2>
   <p class="small muted">Stage an individual JAMB question and submit it as a review batch.</p>
   <div class="manual-question-grid">
    <div><label for="colSubject">Subject</label><select id="colSubject"><option>English</option><option>Physics</option><option>Chemistry</option><option>Biology</option></select></div>
    <div><label for="colTopic">Topic</label><input id="colTopic" placeholder="e.g. Equilibrium, Genetics"></div>
   </div>
   <label for="colQuestion">Question</label>
   <textarea id="colQuestion" rows="3" placeholder="Enter question prompt"></textarea>
   <div class="manual-question-grid">
    <div><label for="colOptA">Option A</label><input id="colOptA" type="text"></div>
    <div><label for="colOptB">Option B</label><input id="colOptB" type="text"></div>
    <div><label for="colOptC">Option C</label><input id="colOptC" type="text"></div>
    <div><label for="colOptD">Option D</label><input id="colOptD" type="text"></div>
   </div>
   <div class="manual-question-grid">
    <div><label for="colCorrect">Correct answer</label><select id="colCorrect"><option value="">Choose answer</option><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option></select></div>
    <div><label for="colNote">Batch note (optional)</label><input id="colNote" type="text" placeholder="e.g. Past question 2023 batch"></div>
   </div>
   <label for="colExplanation">Explanation (optional)</label>
   <textarea id="colExplanation" rows="2" placeholder="Briefly explain why the answer is correct"></textarea>
   <div class="row section">
    <button type="button" class="good" onclick="submitSingleCollectorQuestion()">Submit Question for Review</button>
   </div>
  </div>

  <div class="panel section">
   <h2>Smart bulk question importer</h2>
   <p class="small muted">CSV and Excel (.xlsx/.xls). Required: subject, topic, question, options A–D, correct answer. Missing answers are flagged, never guessed.</p>
   <label for="bulkFile">Question file</label>
   <input type="file" id="bulkFile" accept=".csv,.xlsx,.xls">
   <div class="row section">
    <button type="button" onclick="previewBulk()">Preview &amp; arrange</button>
    <button type="button" class="secondary" onclick="downloadTemplate()">CSV template</button>
   </div>
   <div id="importSummary" class="small muted"></div>
   <div id="importPreview"></div>
   <button id="submitBatch" class="good hidden section" onclick="submitBatch()">Submit batch for review</button>
  </div>

  <div class="panel section">
   <div class="between">
    <h2>Submission history</h2>
    <button type="button" class="secondary" onclick="loadCollector()">Refresh</button>
   </div>
   <div id="collectorHistory">Loading collector batches…</div>
  </div>
 </div>
</section>`;
}
