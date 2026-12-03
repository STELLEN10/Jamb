// Shared Modal Overlays (Daily Challenge Confirm, Exit Confirm, Formula Sheet, Toast)

export function renderModalsHtml() {
  return `<div id="dailyConfirmModal" class="modalback hidden"><div class="modal"><h2>Important: Daily Challenge</h2><p>You can only take today's Daily Challenge once. Once you submit, you cannot retake it. Are you ready to begin?</p><div class="row"><button class="secondary" onclick="cancelDailyChallenge()">Cancel</button><button class="good" onclick="confirmDailyChallenge()">Start Challenge</button></div></div></div>
<div id="exitModal" class="modalback hidden"><div class="modal"><h2>Are you sure you want to quit this examination?</h2><p>Your examination is still in progress. Exiting marks this attempt as abandoned, and it cannot be resumed.</p><div class="row"><button class="secondary" onclick="continueExam()">Continue exam</button><button class="danger" onclick="confirmExit()">Exit exam</button></div></div></div>
<div id="formulaModal" class="modalback hidden" role="dialog" aria-modal="true" aria-label="JAMB Formula Sheet"><div class="modal" style="max-width:640px;max-height:85vh;overflow:auto"><div class="between"><h2 style="margin:0">Quick Formula &amp; Constants Sheet</h2><button type="button" class="secondary" onclick="$('formulaModal').classList.add('hidden')">Close</button></div><div id="formulaModalBody" class="section"></div></div></div>
<div id="toast" class="modalback hidden" style="z-index:30"><div class="modal"><p id="toastText"></p><button onclick="$('toast').classList.add('hidden')">OK</button></div></div>`;
}
