// KG JAMB STUDY — Live Arena Multiplayer Controller

export function createArenaController(deps) {
  const { getSb, getUser, safe, showToast, renderUserAvatarHtml, getUiIcon, studentPage } = deps;

  let arenaMatchId = null;
  let arenaMatchData = null;
  let arenaPlayers = [];
  let arenaIsHost = false;
  let arenaLobbyInterval = null;
  let arenaHeartbeatInterval = null;
  let arenaExamInterval = null;
  let arenaResultInterval = null;
  let arenaExamQuestions = [];
  let arenaExamSubject = 'English';
  let arenaExamIndex = 0;
  let arenaExamEndMs = 0;
  let arenaServerOffset = 0;
  let arenaFinishBusy = false;
  let arenaExamSubmitted = false;
  let arenaCurrentProfilePlayer = null;
  let arenaLobbyBusy = false;

  const arenaSubjectOrder = ['English', 'Physics', 'Chemistry', 'Biology'];

  function arenaEl(id) {
    return document.getElementById(id);
  }

  function arenaObj(data) {
    if (Array.isArray(data)) return data[0] || {};
    return data || {};
  }

  function arenaRpc(name, args = {}) {
    const sb = getSb();
    const user = getUser();
    if (!sb || !user) return Promise.resolve({ data: [], error: null });
    return sb.rpc(name, args);
  }

  function arenaMessage(id, message) {
    const el = arenaEl(id);
    if (el) el.textContent = message;
  }

  function arenaHideViews() {
    [
      'arenaHomeView',
      'arenaCreateView',
      'arenaLobbyView',
      'arenaExamView',
      'arenaWaitingView',
      'arenaResultsView'
    ].forEach((id) => arenaEl(id)?.classList.add('hidden'));
  }

  function arenaStopTimers() {
    [arenaLobbyInterval, arenaHeartbeatInterval, arenaExamInterval, arenaResultInterval].forEach((x) => {
      if (x) clearInterval(x);
    });
    arenaLobbyInterval = null;
    arenaHeartbeatInterval = null;
    arenaExamInterval = null;
    arenaResultInterval = null;
  }

  function arenaHistoryDate(value) {
    if (!value) return 'Date unavailable';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? 'Date unavailable' : d.toLocaleString();
  }

  function arenaFormatTime(seconds) {
    const s = Math.max(0, Number(seconds) || 0);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function arenaQuestionsForSubject() {
    return arenaExamQuestions
      .map((q, i) => ({ ...q, _global: i }))
      .filter((q) => q.subject === arenaExamSubject);
  }

  function openArena() {
    document.querySelectorAll('.studentpage').forEach((x) => x.classList.add('hidden'));
    arenaEl('student-arena')?.classList.remove('hidden');
    document.querySelectorAll('#studentTabs button').forEach((b, i) => b.classList.toggle('active', i === 2));
    document.body.style.overflow = '';
    arenaStopTimers();
    arenaMatchId = null;
    arenaShowHome();
    arenaLoadMatches();
  }

  function closeArena() {
    arenaStopTimers();
    arenaEl('student-arena')?.classList.add('hidden');
    studentPage('compete', document.querySelector('#studentTabs button:nth-child(3)'));
  }

  function arenaShowHome() {
    arenaStopTimers();
    arenaHideViews();
    arenaEl('arenaHomeView')?.classList.remove('hidden');
    arenaMatchId = null;
    arenaMatchData = null;
  }

  function arenaShowCreate() {
    arenaHideViews();
    arenaEl('arenaCreateView')?.classList.remove('hidden');
    arenaMessage('arenaCreateMessage', '');
  }

  function arenaToggleHistory() {
    const content = arenaEl('arenaHistoryContent');
    const button = arenaEl('arenaHistoryToggle');
    if (!content || !button) return;
    const opening = content.classList.contains('hidden');
    content.classList.toggle('hidden', !opening);
    button.textContent = opening ? 'Close history' : 'Open history';
    button.setAttribute('aria-expanded', opening ? 'true' : 'false');
    if (opening) arenaLoadHistory();
  }

  async function arenaLoadHistory() {
    const box = arenaEl('arenaHistoryList');
    if (!box) return;
    box.innerHTML = '<p class="small muted">Loading your match history…</p>';
    try {
      const { data, error } = await arenaRpc('arena_get_my_match_history', { p_limit: 30, p_offset: 0 });
      if (error) throw error;
      const payload = arenaObj(data);
      const rows = Array.isArray(data) ? data : payload.matches || [];
      if (!rows.length) {
        box.innerHTML = '<div class="record-empty">You have no previous Live Arena matches yet.</div>';
        return;
      }
      box.innerHTML = rows
        .map((m) => {
          const id = m.match_id || m.id;
          const status = String(m.status || 'unknown').toLowerCase();
          const playerStatus = String(m.player_status || '').toLowerCase();
          const canResume = ['admitted', 'disconnected', 'waiting'].includes(playerStatus);
          let action = '';
          if (status === 'completed') {
            action = `<button type="button" onclick="arenaOpenHistoryMatch('${safe(id)}','completed','${safe(playerStatus)}')">View results</button>`;
          } else if (['lobby', 'countdown', 'countdown_paused'].includes(status) && canResume) {
            action = `<button type="button" onclick="arenaOpenHistoryMatch('${safe(id)}','${safe(status)}','${safe(playerStatus)}')">Reopen room</button>`;
          } else if (status === 'in_progress' && canResume) {
            action = `<button type="button" onclick="arenaOpenHistoryMatch('${safe(id)}','in_progress','${safe(playerStatus)}')">Resume exam</button>`;
          } else {
            action = '<button type="button" class="secondary" disabled>Unavailable</button>';
          }
          const score = m.has_result
            ? `<div class="arena-history-score">Score: ${safe(m.score ?? 0)} / ${safe(m.total_questions ?? 0)} · Rank #${safe(m.rank ?? '—')} · ${safe(m.accuracy ?? 0)}% accuracy</div>`
            : '';
          const when = arenaHistoryDate(m.completed_at || m.created_at);
          return `<article class="arena-history-card"><div><div class="arena-history-title">${safe(m.title || 'Live Arena match')} <span class="arena-history-status">${safe(status.replace(/_/g, ' '))}</span></div><div class="arena-history-meta">Room ${safe(m.room_code || '—')} · ${safe(m.visibility || 'private')} · ${safe(m.player_count ?? 0)} players · ${safe(when)}${m.is_host ? ' · Host' : ''}</div>${score}</div>${action}</article>`;
        })
        .join('');
    } catch (e) {
      box.innerHTML = `<div class="notice">Could not load match history: ${safe(e.message)}</div>`;
    }
  }

  async function arenaOpenHistoryMatch(id, status, playerStatus) {
    if (!id) return showToast('The match ID is missing from history.');
    if (status === 'completed') {
      arenaMatchId = id;
      await arenaShowResults();
      return;
    }
    if (status === 'in_progress') {
      if (playerStatus === 'left') return showToast('You left this match and cannot resume its examination.');
      arenaMatchId = id;
      arenaMatchData = { title: 'Live Arena examination' };
      await arenaLoadExam();
      return;
    }
    if (['lobby', 'countdown', 'countdown_paused'].includes(status)) {
      if (playerStatus === 'left') {
        return showToast('You already left this room. Use its room code to request to join again if it is still in the lobby.');
      }
      if (playerStatus === 'disconnected') {
        const { error } = await arenaRpc('arena_heartbeat', { p_match_id: id });
        if (error) throw error;
      }
      await arenaOpenLobby(id);
      return;
    }
    showToast(status === 'cancelled' ? 'This match was cancelled.' : 'This match cannot be reopened.');
  }

  async function arenaLoadMatches() {
    const box = arenaEl('arenaMatchesList');
    if (!box) return;
    box.innerHTML = '<p class="small muted">Loading public matches…</p>';
    try {
      const { data, error } = await arenaRpc('arena_list_public_matches');
      if (error) throw error;
      let rows = Array.isArray(data) ? data : data?.matches || data?.rooms || [];
      if (!Array.isArray(rows)) rows = [];
      if (!rows.length) {
        box.innerHTML =
          '<div class="record-empty">No public matches are available right now. You can create one or join a room with a code.</div>';
        return;
      }
      box.innerHTML = rows
        .map((m) => {
          const id = m.id || m.match_id;
          const counts = m.subject_counts || {};
          const subjectsList = arenaSubjectOrder
            .filter((x) => Number(counts[x] || 0) > 0)
            .map((x) => `${x} ${counts[x]}`)
            .join(' · ');
          return `<article class="arena-player" style="cursor:default"><div style="min-width:0"><b>${safe(m.title || 'Live Arena match')}</b><div class="small muted">${safe(subjectsList || 'Selected subjects')} · ${safe(m.duration_minutes || '—')} min</div><div class="small muted">${safe(m.current_players ?? m.player_count ?? '?')} / ${safe(m.max_players || '?')} players · ${safe(m.join_mode || 'open')} joining</div><div class="small muted">Room ${safe(m.room_code || '')}</div></div><button type="button" ${!id ? 'disabled' : ''} onclick="arenaJoinListed('${safe(id || '')}','${safe(m.room_code || '')}')">Join</button></article>`;
        })
        .join('');
    } catch (e) {
      box.innerHTML = `<div class="notice">Could not load public matches: ${safe(e.message)}</div>`;
    }
  }

  async function arenaJoinListed(id, code) {
    if (!code) {
      showToast('This room does not have a valid room code.');
      return;
    }
    await arenaJoinRoom(code, id);
  }

  async function arenaJoinByCode() {
    const code = (arenaEl('arenaRoomCode')?.value || '').trim().toUpperCase();
    if (!code) {
      showToast('Enter a room code first.');
      return;
    }
    await arenaJoinRoom(code, null);
  }

  async function arenaJoinRoom(code, knownId) {
    try {
      const { data: historyData, error: historyError } = await arenaRpc('arena_get_my_match_history', {
        p_limit: 50,
        p_offset: 0
      });
      if (historyError) throw historyError;
      const historyPayload = arenaObj(historyData);
      const historyRows = Array.isArray(historyData) ? historyData : historyPayload.matches || [];
      const existing = historyRows.find((x) => String(x.room_code || '').toUpperCase() === code);
      if (existing) {
        const existingId = existing.match_id || existing.id;
        const st = String(existing.status || '').toLowerCase();
        const ps = String(existing.player_status || '').toLowerCase();
        if (!(st === 'lobby' && ps === 'left')) {
          await arenaOpenHistoryMatch(existingId, st, ps);
          return;
        }
      }
      const { data, error } = await arenaRpc('arena_join_match', { p_room_code: code });
      if (error) throw error;
      const d = arenaObj(data);
      arenaMatchId = knownId || d.match_id || d.id || d.match?.id || null;
      if (!arenaMatchId) {
        const { data: listData, error: listError } = await arenaRpc('arena_list_public_matches');
        if (!listError) {
          const rows = Array.isArray(listData) ? listData : listData?.matches || [];
          arenaMatchId = rows.find((x) => String(x.room_code || '').toUpperCase() === code)?.id || null;
        }
      }
      if (!arenaMatchId) {
        throw new Error('Joined the room, but the match ID was not returned. Refresh the room list and try again.');
      }
      await arenaOpenLobby(arenaMatchId);
    } catch (e) {
      showToast(e.message || 'Could not join room.');
    }
  }

  async function arenaCreateMatch() {
    const counts = {};
    for (const sub of arenaSubjectOrder) {
      const id = 'arenaCount' + sub;
      const n = Number(arenaEl(id)?.value);
      if (!Number.isInteger(n) || n < 0) {
        arenaMessage('arenaCreateMessage', 'Enter a valid question count for every subject.');
        return;
      }
      if (n > 0) counts[sub] = n;
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const duration = Number(arenaEl('arenaDuration')?.value);
    const max = Number(arenaEl('arenaMaxPlayers')?.value);
    if (!total || total > 500) {
      arenaMessage('arenaCreateMessage', 'Choose at least one question. The total cannot exceed 500.');
      return;
    }
    if (!Number.isInteger(duration) || duration < 1 || duration > 300) {
      arenaMessage('arenaCreateMessage', 'Duration must be between 1 and 300 minutes.');
      return;
    }
    const btn = arenaEl('arenaCreateButton');
    if (btn) btn.disabled = true;
    arenaMessage('arenaCreateMessage', 'Creating your room…');
    try {
      const { data, error } = await arenaRpc('arena_create_match', {
        p_title: (arenaEl('arenaMatchTitle')?.value || 'KG JAMB STUDY Live Match').trim(),
        p_visibility: arenaEl('arenaVisibility')?.value,
        p_join_mode: arenaEl('arenaJoinMode')?.value,
        p_subject_counts: counts,
        p_duration_minutes: duration,
        p_max_players: max
      });
      if (error) throw error;
      const d = arenaObj(data);
      arenaMatchId = d.match_id || d.id || d.match?.id || null;
      const code = d.room_code || d.match?.room_code;
      if (!arenaMatchId && code) {
        const { data: ld } = await arenaRpc('arena_list_public_matches');
        const rows = Array.isArray(ld) ? ld : ld?.matches || [];
        arenaMatchId = rows.find((x) => x.room_code === code)?.id || null;
      }
      if (!arenaMatchId) {
        throw new Error('The room was created but its ID was not returned. Check the public room list.');
      }
      await arenaOpenLobby(arenaMatchId);
    } catch (e) {
      arenaMessage('arenaCreateMessage', e.message || 'Could not create the room.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function arenaOpenLobby(id) {
    arenaStopTimers();
    arenaMatchId = id;
    arenaHideViews();
    arenaEl('arenaLobbyView')?.classList.remove('hidden');
    arenaMessage('arenaLobbyStatus', 'Loading room…');
    await arenaRefreshLobby();
    if (!arenaEl('arenaLobbyView')?.classList.contains('hidden')) {
      arenaLobbyInterval = setInterval(arenaRefreshLobby, 2200);
      arenaHeartbeatInterval = setInterval(arenaSendHeartbeat, 8000);
    }
  }

  async function arenaRefreshLobby() {
    if (!arenaMatchId || arenaLobbyBusy) return;
    arenaLobbyBusy = true;
    try {
      const user = getUser();
      const { data, error } = await arenaRpc('arena_get_lobby', { p_match_id: arenaMatchId });
      if (error) throw error;
      const d = arenaObj(data);
      const m = d.match || d;
      arenaMatchData = m;
      arenaServerOffset = new Date(m.server_time || Date.now()).getTime() - Date.now();
      arenaPlayers = d.players || m.players || [];
      arenaIsHost = Boolean(d.viewer_is_host ?? m.viewer_is_host ?? (user && m.host_id === user.id));
      if (m.status === 'in_progress') {
        await arenaLoadExam();
        return;
      }
      if (m.status === 'completed') {
        await arenaShowResults();
        return;
      }
      if (m.status === 'cancelled') {
        arenaMessage('arenaLobbyStatus', 'The host cancelled this match.');
        arenaStopTimers();
        return;
      }
      arenaRenderLobby(d, m);
    } catch (e) {
      arenaMessage('arenaLobbyStatus', 'Lobby update failed: ' + e.message);
    } finally {
      arenaLobbyBusy = false;
    }
  }

  function arenaRenderLobby(d, m) {
    const user = getUser();
    arenaEl('arenaLobbyTitle').textContent = m.title || 'Live Arena match';
    arenaEl('arenaLobbyCode').textContent = m.room_code || '—';
    const leaveButton = arenaEl('arenaLeaveButton');
    if (leaveButton) {
      leaveButton.textContent = arenaIsHost ? 'Return to Arena Home' : 'Leave room';
      leaveButton.title = arenaIsHost ? 'Return home while keeping your host membership' : 'Leave this room';
    }
    const counts = m.subject_counts || {};
    const subjectText = arenaSubjectOrder
      .filter((x) => Number(counts[x] || 0) > 0)
      .map((x) => `${x}: ${counts[x]}`)
      .join(' · ');
    arenaEl('arenaLobbyMeta').innerHTML = `<span>${safe(subjectText || 'Subjects')}</span><span>${safe(m.duration_minutes || '—')} minutes</span><span>${safe(m.visibility || 'public')} room</span><span>${safe(m.join_mode || 'open')} joining</span><span>Host: ${safe((arenaPlayers.find((p) => p.player_id === m.host_id) || {}).username || 'Player')}</span>`;
    arenaEl('arenaPlayerCount').textContent = `${arenaPlayers.filter((p) => ['admitted', 'waiting', 'disconnected'].includes(p.status)).length} / ${m.max_players || 5} players`;
    arenaEl('arenaPlayersList').innerHTML =
      arenaPlayers
        .map((p) => {
          const avHtml = renderUserAvatarHtml(p.avatar_key || 'avatar_bear');
          const hostBadge = p.is_host
            ? `<span class="student-gold" title="Host">${getUiIcon('crown', 'kg-icon-sm')}</span>`
            : '';
          const state =
            p.status === 'admitted'
              ? p.is_ready
                ? 'Ready'
                : 'Not ready'
              : p.status === 'waiting'
                ? 'Awaiting approval'
                : p.status === 'disconnected'
                  ? 'Disconnected'
                  : p.status;
          return `<div class="arena-player" role="button" tabindex="0" onclick="arenaOpenPlayerProfile('${safe(p.player_id)}')"><div class="arena-player-main"><span class="arena-player-avatar">${avHtml}</span><div><div class="arena-player-name kg-inline-icon">${safe(p.username || p.full_name || 'Student')} ${hostBadge}</div><div class="arena-player-state">${safe(state)}</div></div></div><span class="small muted">View ›</span></div>`;
        })
        .join('') || '<p class="small muted">Waiting for players to join…</p>';

    const admitted = arenaPlayers.filter((p) => p.status === 'admitted');
    const me = user ? admitted.find((p) => p.player_id === user.id) : null;
    const status = m.status;
    const ready = admitted.filter((p) => p.is_ready).length;
    const countdownEnd = m.countdown_ends_at ? new Date(m.countdown_ends_at).getTime() : 0;
    let text =
      status === 'countdown'
        ? `Starting in ${Math.max(0, Math.ceil((countdownEnd - (Date.now() + arenaServerOffset)) / 1000))} seconds. Stay ready!`
        : status === 'countdown_paused'
          ? 'Countdown paused. Everyone must be admitted, connected and ready to restart.'
          : `${ready} of ${admitted.length} admitted players ready. At least 2 players are required.`;
    arenaMessage('arenaLobbyStatus', text);
    const readyBtn = arenaEl('arenaReadyButton');
    if (readyBtn) {
      readyBtn.classList.toggle('hidden', !me);
      readyBtn.textContent = me?.is_ready ? 'Not ready' : "I'm Ready";
      readyBtn.disabled = !me;
    }
    arenaEl('arenaCancelCountdownButton')?.classList.toggle(
      'hidden',
      !arenaIsHost || !['countdown', 'countdown_paused'].includes(status)
    );
    arenaEl('arenaCancelMatchButton')?.classList.toggle('hidden', !arenaIsHost);
    if (status === 'countdown' && countdownEnd) {
      const remain = Math.max(0, Math.ceil((countdownEnd - (Date.now() + arenaServerOffset)) / 1000));
      arenaMessage('arenaLobbyStatus', `All players ready. Examination begins in ${remain} seconds.`);
    }
  }

  async function arenaSendHeartbeat() {
    if (!arenaMatchId) return;
    try {
      const { data, error } = await arenaRpc('arena_heartbeat', { p_match_id: arenaMatchId });
      if (error) throw error;
      const d = arenaObj(data);
      if (d.status === 'in_progress') await arenaLoadExam();
    } catch {
      // Lobby refresh will display recoverable errors.
    }
  }

  async function arenaToggleReady() {
    const user = getUser();
    const me = user ? arenaPlayers.find((p) => p.player_id === user.id && p.status === 'admitted') : null;
    if (!me) return;
    try {
      const { error } = await arenaRpc('arena_set_ready', {
        p_match_id: arenaMatchId,
        p_is_ready: !me.is_ready
      });
      if (error) throw error;
      await arenaRefreshLobby();
    } catch (e) {
      showToast(e.message);
    }
  }

  async function arenaCancelCountdown() {
    if (!confirm('Cancel the countdown and return everyone to the lobby?')) return;
    try {
      const { error } = await arenaRpc('arena_cancel_countdown', { p_match_id: arenaMatchId });
      if (error) throw error;
      await arenaRefreshLobby();
    } catch (e) {
      showToast(e.message);
    }
  }

  async function arenaCancelMatch() {
    if (!confirm('Cancel this match for everyone?')) return;
    try {
      const { error } = await arenaRpc('arena_cancel_match', { p_match_id: arenaMatchId });
      if (error) throw error;
      arenaStopTimers();
      arenaShowHome();
      arenaLoadMatches();
      arenaLoadHistory();
    } catch (e) {
      showToast(e.message);
    }
  }

  async function arenaLeaveMatch() {
    if (!arenaMatchId) return;
    if (arenaIsHost) {
      if (!confirm('Return to Arena Home? You will remain the host and can reopen this room from Match History.')) return;
      arenaStopTimers();
      arenaShowHome();
      arenaLoadMatches();
      arenaLoadHistory();
      return;
    }
    if (!confirm('Leave this match room?')) return;
    try {
      const { error } = await arenaRpc('arena_leave_match', { p_match_id: arenaMatchId });
      if (error) throw error;
      arenaStopTimers();
      arenaShowHome();
      arenaLoadMatches();
      arenaLoadHistory();
    } catch (e) {
      showToast(e.message);
    }
  }

  async function arenaCopyRoomCode() {
    const code = arenaEl('arenaLobbyCode')?.textContent;
    if (!code || code === '—') return;
    try {
      await navigator.clipboard.writeText(code);
      showToast('Room code copied.');
    } catch {
      showToast('Room code: ' + code);
    }
  }

  function arenaHostControls(p) {
    let buttons = '';
    if (p.status === 'waiting') {
      buttons = `<button type="button" onclick="arenaRespond('${safe(p.player_id)}',true)">Approve</button><button class="secondary" type="button" onclick="arenaRespond('${safe(p.player_id)}',false)">Reject</button>`;
    }
    if (p.status === 'admitted') {
      buttons = `<button class="secondary" type="button" onclick="arenaTransferHost('${safe(p.player_id)}')">Pass host role</button><button class="danger" type="button" onclick="arenaKick('${safe(p.player_id)}')">Kick player</button>`;
    }
    return buttons ? `<div class="arena-host-controls"><b style="width:100%">Host controls</b>${buttons}</div>` : '';
  }

  async function arenaOpenPlayerProfile(playerId) {
    arenaCurrentProfilePlayer = playerId;
    const user = getUser();
    const modal = arenaEl('arenaProfileModal');
    const content = arenaEl('arenaProfileContent');
    if (!modal || !content) return;
    modal.classList.remove('hidden');
    content.innerHTML = '<p class="small muted">Loading public profile…</p>';
    try {
      const { data, error } = await arenaRpc('arena_get_player_profile', {
        p_match_id: arenaMatchId,
        p_player_id: playerId
      });
      if (error) throw error;
      const d = arenaObj(data);
      const row = d.profile || d.player || d;
      const p = arenaPlayers.find((x) => x.player_id === playerId) || {};
      const avHtml = renderUserAvatarHtml(row.avatar_key || p.avatar_key || 'avatar_bear');
      content.innerHTML = `<div class="row"><span class="social-avatar">${avHtml}</span><div><b>${safe(row.username || p.username || 'Student')}</b><div class="small muted">${safe(row.full_name || p.full_name || 'KG JAMB STUDY student')}</div></div></div><p class="small muted">Only public profile details are shown. Email and private account information are not displayed.</p>${arenaIsHost && user && playerId !== user.id ? arenaHostControls(p) : ''}`;
    } catch (e) {
      content.innerHTML = `<div class="notice">Could not load this profile: ${safe(e.message)}</div>`;
    }
  }

  function arenaCloseProfile() {
    arenaEl('arenaProfileModal')?.classList.add('hidden');
    arenaCurrentProfilePlayer = null;
  }

  async function arenaRespond(playerId, approve) {
    try {
      const { error } = await arenaRpc('arena_respond_to_join_request', {
        p_match_id: arenaMatchId,
        p_player_id: playerId,
        p_approve: approve
      });
      if (error) throw error;
      arenaCloseProfile();
      await arenaRefreshLobby();
    } catch (e) {
      showToast(e.message);
    }
  }

  async function arenaKick(playerId) {
    if (!confirm('Kick this player from the room? They will lose access to this match.')) return;
    try {
      const { error } = await arenaRpc('arena_kick_player', {
        p_match_id: arenaMatchId,
        p_player_id: playerId
      });
      if (error) throw error;
      arenaCloseProfile();
      await arenaRefreshLobby();
    } catch (e) {
      showToast(e.message);
    }
  }

  async function arenaTransferHost(playerId) {
    if (!confirm('Transfer host controls to this player? You will become an ordinary player.')) return;
    try {
      const { error } = await arenaRpc('arena_transfer_host', {
        p_match_id: arenaMatchId,
        p_new_host_id: playerId
      });
      if (error) throw error;
      arenaCloseProfile();
      await arenaRefreshLobby();
    } catch (e) {
      showToast(e.message);
    }
  }

  async function arenaLoadExam() {
    if (!arenaMatchId || arenaEl('arenaExamView')?.classList.contains('hidden') === false) return;
    arenaStopTimers();
    arenaHideViews();
    arenaEl('arenaExamView')?.classList.remove('hidden');
    arenaEl('arenaExamTitle').textContent = arenaMatchData?.title || 'Live Arena examination';
    arenaEl('arenaQuestionPanel').innerHTML = '<p class="small muted">Loading the shared question paper…</p>';
    try {
      const { data, error } = await arenaRpc('arena_get_exam', { p_match_id: arenaMatchId });
      if (error) throw error;
      const d = arenaObj(data);
      if (d.status === 'completed') {
        await arenaShowResults();
        return;
      }
      arenaExamQuestions = d.questions || [];
      if (!arenaExamQuestions.length) throw new Error('The shared examination question paper is empty.');
      arenaExamSubmitted = Boolean(d.is_submitted);
      arenaServerOffset = new Date(d.server_time || Date.now()).getTime() - Date.now();
      arenaExamEndMs = new Date(d.ends_at).getTime();
      if (arenaExamSubmitted) {
        arenaShowWaiting();
        return;
      }
      arenaExamSubject =
        arenaSubjectOrder.find((x) => arenaExamQuestions.some((q) => q.subject === x)) ||
        arenaExamQuestions[0].subject;
      arenaExamIndex = arenaExamQuestions.findIndex((q) => q.subject === arenaExamSubject);
      arenaRenderExam();
      arenaExamInterval = setInterval(arenaTick, 1000);
      arenaHeartbeatInterval = setInterval(arenaSendHeartbeat, 8000);
    } catch (e) {
      arenaEl('arenaQuestionPanel').innerHTML = `<div class="notice">Could not load examination: ${safe(e.message)}</div>`;
    }
  }

  function arenaRenderExam() {
    const subs = arenaSubjectOrder.filter((x) => arenaExamQuestions.some((q) => q.subject === x));
    arenaEl('arenaExamSubjectTabs').innerHTML = subs
      .map(
        (x) =>
          `<button type="button" class="${x === arenaExamSubject ? 'active' : ''}" onclick="arenaSwitchSubject('${x}')">${x} (${arenaExamQuestions.filter((q) => q.subject === x).length})</button>`
      )
      .join('');
    const current = arenaExamQuestions[arenaExamIndex];
    if (!current) return;
    const local = arenaQuestionsForSubject();
    const localIndex = local.findIndex((q) => q._global === arenaExamIndex);
    arenaEl('arenaExamProgress').textContent = `${arenaExamQuestions.filter((q) => q.selected_answer).length} of ${arenaExamQuestions.length} answered · ${arenaExamQuestions.length} questions`;
    arenaEl('arenaQuestionPanel').innerHTML = `<div class="between"><span class="pill">${safe(current.subject)}</span><span class="small muted">Question ${localIndex + 1} of ${local.length}</span></div><div class="arena-question-text">${safe(current.question_text)}</div>${['A', 'B', 'C', 'D']
      .map((letter) => {
        const val = current['option_' + letter.toLowerCase()];
        return `<button type="button" class="arena-option ${current.selected_answer === letter ? 'selected' : ''}" onclick="arenaChooseAnswer('${safe(current.id)}','${letter}')"><b>${letter}.</b><span>${safe(val)}</span></button>`;
      })
      .join('')}<p class="small muted" id="arenaAnswerSaveStatus" aria-live="polite">${current.selected_answer ? 'Answer saved' : 'Choose an answer. You can change it before submitting.'}</p>`;
    arenaEl('arenaQuestionNumbers').innerHTML = local
      .map(
        (q, i) =>
          `<button type="button" class="${q._global === arenaExamIndex ? 'current' : ''} ${q.selected_answer ? 'answered' : ''}" onclick="arenaGoToQuestion(${q._global})" aria-label="Question ${i + 1}">${i + 1}</button>`
      )
      .join('');
    arenaEl('arenaExamTimer').textContent = arenaFormatTime(
      Math.max(0, Math.ceil((arenaExamEndMs - (Date.now() + arenaServerOffset)) / 1000))
    );
  }

  function arenaSwitchSubject(subject) {
    arenaExamSubject = subject;
    const q = arenaExamQuestions.findIndex((x) => x.subject === subject);
    if (q >= 0) arenaExamIndex = q;
    arenaRenderExam();
  }

  function arenaGoToQuestion(index) {
    if (index < 0 || index >= arenaExamQuestions.length) return;
    arenaExamIndex = index;
    arenaExamSubject = arenaExamQuestions[index].subject;
    arenaRenderExam();
  }

  function arenaPreviousQuestion() {
    const local = arenaQuestionsForSubject();
    const i = local.findIndex((q) => q._global === arenaExamIndex);
    if (i > 0) {
      arenaGoToQuestion(local[i - 1]._global);
    } else {
      const subs = arenaSubjectOrder.filter((x) => arenaExamQuestions.some((q) => q.subject === x));
      const at = subs.indexOf(arenaExamSubject);
      if (at > 0) {
        const prev = subs[at - 1];
        arenaGoToQuestion(arenaExamQuestions.findIndex((q) => q.subject === prev));
      }
    }
  }

  function arenaNextQuestion() {
    const local = arenaQuestionsForSubject();
    const i = local.findIndex((q) => q._global === arenaExamIndex);
    if (i < local.length - 1) {
      arenaGoToQuestion(local[i + 1]._global);
    } else {
      const subs = arenaSubjectOrder.filter((x) => arenaExamQuestions.some((q) => q.subject === x));
      const at = subs.indexOf(arenaExamSubject);
      if (at < subs.length - 1) {
        const next = subs[at + 1];
        arenaGoToQuestion(arenaExamQuestions.findIndex((q) => q.subject === next));
      }
    }
  }

  async function arenaChooseAnswer(questionId, letter) {
    if (arenaExamSubmitted) return;
    const q = arenaExamQuestions.find((x) => x.id === questionId);
    if (!q) return;
    const previous = q.selected_answer;
    q.selected_answer = letter;
    arenaRenderExam();
    arenaMessage('arenaAnswerSaveStatus', 'Saving answer…');
    try {
      const { data, error } = await arenaRpc('arena_submit_answer', {
        p_match_id: arenaMatchId,
        p_question_id: questionId,
        p_selected_answer: letter
      });
      if (error) throw error;
      if (data?.saved === false) {
        throw new Error(
          data.reason === 'time_expired'
            ? 'The examination time has expired.'
            : 'The examination is no longer active.'
        );
      }
      arenaMessage('arenaAnswerSaveStatus', 'Answer saved. You can change it before submitting.');
      arenaEl('arenaExamProgress').textContent = `${arenaExamQuestions.filter((x) => x.selected_answer).length} of ${arenaExamQuestions.length} answered · ${arenaExamQuestions.length} questions`;
    } catch (e) {
      q.selected_answer = previous;
      arenaRenderExam();
      showToast('Answer was not saved: ' + e.message);
    }
  }

  function arenaTick() {
    const remain = Math.max(0, Math.ceil((arenaExamEndMs - (Date.now() + arenaServerOffset)) / 1000));
    const el = arenaEl('arenaExamTimer');
    if (el) el.textContent = arenaFormatTime(remain);
    if (remain <= 0) arenaFinishExam(false);
  }

  async function arenaFinishExam(manual) {
    if (arenaFinishBusy || arenaExamSubmitted) return;
    if (manual && !confirm('Submit your examination now? You will not be able to change answers afterwards.')) return;
    arenaFinishBusy = true;
    try {
      const { data, error } = await arenaRpc('arena_finish_exam', { p_match_id: arenaMatchId });
      if (error) throw error;
      arenaExamSubmitted = true;
      const d = arenaObj(data);
      if (d.status === 'completed') {
        await arenaShowResults();
      } else {
        arenaShowWaiting();
      }
    } catch (e) {
      showToast('Could not submit examination: ' + e.message);
    } finally {
      arenaFinishBusy = false;
    }
  }

  function arenaShowWaiting() {
    arenaStopTimers();
    arenaHideViews();
    arenaEl('arenaWaitingView')?.classList.remove('hidden');
    arenaMessage(
      'arenaWaitingStatus',
      'Your answers have been submitted. Waiting for the other players or the shared deadline.'
    );
    arenaResultInterval = setInterval(arenaPollResults, 5000);
  }

  async function arenaPollResults() {
    if (!arenaMatchId) return;
    try {
      const { data, error } = await arenaRpc('arena_get_results', { p_match_id: arenaMatchId });
      if (error) throw error;
      const d = arenaObj(data);
      if (d.results_available || d.status === 'completed') arenaRenderResults(d);
    } catch (e) {
      arenaMessage('arenaWaitingStatus', 'Checking match results… ' + e.message);
    }
  }

  async function arenaShowResults() {
    arenaStopTimers();
    try {
      const { data, error } = await arenaRpc('arena_get_results', { p_match_id: arenaMatchId });
      if (error) throw error;
      const d = arenaObj(data);
      if (d.results_available || d.status === 'completed') {
        arenaRenderResults(d);
      } else {
        arenaShowWaiting();
      }
    } catch (e) {
      arenaHideViews();
      arenaEl('arenaWaitingView')?.classList.remove('hidden');
      arenaMessage('arenaWaitingStatus', 'Results are being prepared: ' + e.message);
    }
  }

  function arenaRenderResults(d) {
    arenaStopTimers();
    arenaHideViews();
    arenaEl('arenaResultsView')?.classList.remove('hidden');
    const mine = d.my_result || {};
    const hasMine = mine && typeof mine === 'object' && Object.keys(mine).length > 0;
    arenaEl('arenaMyResult').innerHTML = hasMine
      ? `<div class="profile-stat-grid"><div class="profile-stat"><span class="small muted">Your rank</span><b>#${safe(mine.rank ?? '—')}</b></div><div class="profile-stat"><span class="small muted">Correct answers</span><b>${safe(mine.correct_count ?? 0)} / ${safe(mine.total_questions ?? 0)}</b></div><div class="profile-stat"><span class="small muted">Accuracy</span><b>${safe(mine.accuracy ?? 0)}%</b></div><div class="profile-stat"><span class="small muted">Time used</span><b>${arenaFormatTime(mine.completion_seconds ?? 0)}</b></div></div>`
      : '<p class="small muted">Your result is not available.</p>';

    const rows = d.leaderboard || [];
    arenaEl('arenaLeaderboard').innerHTML =
      rows
        .map(
          (r) =>
            `<div class="arena-result-row"><span class="arena-rank">#${safe(r.rank)}</span><div><b>${safe(r.username || 'Student')}</b><div class="small muted">${safe(r.correct_count)} correct · ${safe(r.accuracy)}% accuracy</div></div><b>${safe(r.score)} pts</b></div>`
        )
        .join('') || '<p class="small muted">No leaderboard entries.</p>';

    const review = d.my_review || [];
    arenaEl('arenaAnswerReview').innerHTML =
      review
        .map((q, i) => {
          const correct = q.is_correct === true;
          return `<article class="arena-review-item"><b>${safe(q.question_order || i + 1)}. ${safe(q.subject)}</b><p>${safe(q.question_text)}</p><p class="small ${correct ? 'correct' : 'wrong'}">Your answer: ${safe(q.selected_answer || 'Not answered')} · Correct answer: ${safe(q.correct_answer)}</p>${q.explanation ? `<p class="small muted">${safe(q.explanation)}</p>` : ''}</article>`;
        })
        .join('') || '<p class="small muted">No answer review available.</p>';
  }

  function arenaReturnHome() {
    arenaStopTimers();
    arenaShowHome();
    arenaLoadMatches();
    arenaLoadHistory();
  }

  return {
    openArena,
    closeArena,
    arenaShowHome,
    arenaShowCreate,
    arenaToggleHistory,
    arenaLoadHistory,
    arenaOpenHistoryMatch,
    arenaLoadMatches,
    arenaJoinListed,
    arenaJoinByCode,
    arenaCreateMatch,
    arenaToggleReady,
    arenaCancelCountdown,
    arenaCancelMatch,
    arenaLeaveMatch,
    arenaCopyRoomCode,
    arenaOpenPlayerProfile,
    arenaCloseProfile,
    arenaRespond,
    arenaKick,
    arenaTransferHost,
    arenaSwitchSubject,
    arenaGoToQuestion,
    arenaPreviousQuestion,
    arenaNextQuestion,
    arenaChooseAnswer,
    arenaFinishExam,
    arenaReturnHome,
    arenaStopTimers,
    getCurrentProfilePlayer: () => arenaCurrentProfilePlayer
  };
}
