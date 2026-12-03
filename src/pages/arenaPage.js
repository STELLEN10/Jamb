// Live Arena Multiplayer View template

export function renderArenaPageHtml() {
  return `<div id="student-arena" class="panel studentpage hidden arena-page">
  <div class="between arena-heading"><div><p class="arena-eyebrow">KG JAMB STUDY · MULTIPLAYER</p><h2 class="kg-inline-icon" data-ui-icon-before="gamepad">Live Arena</h2><p class="small muted">Challenge other students in a synchronized JAMB-style examination.</p></div><button class="secondary" type="button" onclick="closeArena()">Back</button></div>
  <div id="arenaHomeView">
    <div class="arena-action-grid">
      <button class="arena-action-card" type="button" onclick="arenaShowCreate()"><span data-ui-icon-lg="plus"></span><b>Create a match</b><small>Choose subjects, duration and room access.</small></button>
      <button class="arena-action-card" type="button" onclick="arenaLoadMatches()"><span data-ui-icon-lg="search"></span><b>Find a match</b><small>Browse public rooms that are waiting for players.</small></button>
    </div>
    <div class="card section arena-join-card"><h3>Join with room code</h3><div class="arena-join-row"><input id="arenaRoomCode" maxlength="10" autocomplete="off" placeholder="Enter room code" aria-label="Room code"><button type="button" onclick="arenaJoinByCode()">Join room</button></div><p class="small muted">Friends-only and private rooms can be joined using a room code. If you already belong to a room, Match History will reopen your existing session instead of trying to join again.</p></div>
    <div class="card section"><div class="between"><div><h3>Public matches</h3><p class="small muted">Open rooms accepting players.</p></div><button class="secondary" type="button" onclick="arenaLoadMatches()">Refresh</button></div><div id="arenaMatchesList"><p class="small muted">Loading public matches…</p></div></div>
    <div class="card section arena-history-panel"><div class="between"><div><h3>My match history</h3><p class="small muted">Your previous rooms and completed results.</p></div><button id="arenaHistoryToggle" class="secondary" type="button" aria-expanded="false" aria-controls="arenaHistoryContent" onclick="arenaToggleHistory()">Open history</button></div><div id="arenaHistoryContent" class="hidden section"><div class="between"><p class="small muted">Reopen rooms you belong to and view completed results.</p><button class="secondary" type="button" onclick="arenaLoadHistory()">Refresh</button></div><div id="arenaHistoryList" class="arena-history-list"><p class="small muted">Press “Open history” to load your matches.</p></div></div></div>
  </div>
  <div id="arenaCreateView" class="card section hidden">
    <div class="between"><h3>Create a match</h3><button class="secondary" type="button" onclick="arenaShowHome()">Back</button></div>
    <label for="arenaMatchTitle">Match name</label><input id="arenaMatchTitle" maxlength="60" placeholder="e.g. Friday JAMB practice">
    <h4>Choose questions per subject</h4><p class="small muted">Set 0 for any subject you don't want. Every player receives the same questions in the same order.</p>
    <div class="arena-subject-counts">
      <label>English<input id="arenaCountEnglish" type="number" min="0" max="251" value="10"></label>
      <label>Physics<input id="arenaCountPhysics" type="number" min="0" max="271" value="10"></label>
      <label>Chemistry<input id="arenaCountChemistry" type="number" min="0" max="191" value="10"></label>
      <label>Biology<input id="arenaCountBiology" type="number" min="0" max="200" value="10"></label>
    </div>
    <div class="arena-form-grid">
      <label>Examination duration (minutes)<input id="arenaDuration" type="number" min="1" max="300" value="40"></label>
      <label>Maximum players<select id="arenaMaxPlayers"><option value="2">2 players</option><option value="3">3 players</option><option value="4" selected>4 players</option><option value="5">5 players</option></select></label>
      <label>Room visibility<select id="arenaVisibility"><option value="public">Public</option><option value="friends">Friends only</option><option value="private">Private</option></select></label>
      <label>Joining method<select id="arenaJoinMode"><option value="open">Open joining</option><option value="approval">Host approval</option></select></label>
    </div>
    <p id="arenaCreateMessage" class="small muted" aria-live="polite"></p><button id="arenaCreateButton" type="button" onclick="arenaCreateMatch()">Create room</button>
  </div>
  <div id="arenaLobbyView" class="hidden">
    <div class="card section">
      <div class="between"><div><p class="arena-eyebrow">MATCH LOBBY</p><h3 id="arenaLobbyTitle">Match lobby</h3><p class="small muted">Room code: <b id="arenaLobbyCode" class="arena-room-code">—</b></p></div><button class="secondary" type="button" onclick="arenaCopyRoomCode()">Copy code</button></div>
      <div class="arena-match-meta" id="arenaLobbyMeta"></div>
      <div class="between arena-player-heading"><h3>Players</h3><span id="arenaPlayerCount" class="pill">0 players</span></div>
      <div id="arenaPlayersList" class="arena-player-list"></div>
      <div id="arenaLobbyStatus" class="notice" aria-live="polite">Waiting for players…</div>
      <div class="arena-lobby-actions"><button id="arenaReadyButton" type="button" onclick="arenaToggleReady()">I'm Ready</button><button class="secondary hidden" id="arenaCancelCountdownButton" type="button" onclick="arenaCancelCountdown()">Cancel countdown</button><button class="secondary hidden" id="arenaCancelMatchButton" type="button" onclick="arenaCancelMatch()">Cancel match</button><button class="secondary" id="arenaLeaveButton" type="button" onclick="arenaLeaveMatch()">Leave room</button></div>
    </div>
  </div>
  <div id="arenaExamView" class="hidden">
    <div class="arena-exam-top card section"><div><p class="arena-eyebrow">LIVE ARENA EXAMINATION</p><h3 id="arenaExamTitle">JAMB-style examination</h3><p class="small muted" id="arenaExamProgress">Loading questions…</p></div><div class="arena-timer" id="arenaExamTimer">--:--</div></div>
    <div class="arena-subject-tabs" id="arenaExamSubjectTabs"></div>
    <div class="card section arena-question-card" id="arenaQuestionPanel"></div>
    <div class="arena-question-nav" id="arenaQuestionNumbers"></div>
    <div class="between arena-exam-controls"><button class="secondary" type="button" onclick="arenaPreviousQuestion()">Previous</button><button type="button" onclick="arenaNextQuestion()">Next</button></div>
    <div class="card section"><div class="between"><div><b>Finish examination?</b><p class="small muted">Your saved answers will be submitted. You cannot change them afterwards.</p></div><button class="danger" type="button" onclick="arenaFinishExam(true)">Submit exam</button></div></div>
  </div>
  <div id="arenaWaitingView" class="card section hidden"><h3>Submission received</h3><p>Your answers are saved. Waiting for the other players or the shared examination timer to finish.</p><div class="arena-timer" id="arenaWaitingTimer">--:--</div><div id="arenaWaitingStatus" class="small muted"></div></div>
  <div id="arenaResultsView" class="hidden"><div class="card section"><p class="arena-eyebrow">MATCH COMPLETE</p><h2 class="kg-inline-icon" data-ui-icon-before="compete">Match results</h2><div id="arenaMyResult"></div></div><div class="card section"><h3>Live Arena leaderboard</h3><div id="arenaLeaderboard"></div></div><div class="card section"><h3>Answer review</h3><p class="small muted">Your answers, correct options and explanations.</p><div id="arenaAnswerReview"></div></div><button type="button" onclick="arenaReturnHome()">Return to Live Arena</button></div>
  <div id="arenaProfileModal" class="arena-modal hidden" role="dialog" aria-modal="true" aria-label="Player profile"><div class="arena-modal-card"><div class="between"><h3>Player profile</h3><button class="secondary" type="button" onclick="arenaCloseProfile()">Close</button></div><div id="arenaProfileContent"></div></div></div>
</div>`;
}
