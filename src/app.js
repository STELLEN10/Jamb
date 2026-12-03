// KG JAMB STUDY — Main Application Module
import * as KGStudy from "./study-data.js";
import * as KGIcons from "./icons.js";
import * as KGVault from "./study-vault.js";
import * as KGSound from "./sound.js";
import * as KGAuth from "./auth.js";
import { createConfiguredSupabaseClient } from "./config.js";
import { createArenaController } from "./arena.js";
import { APP_ROUTES, parseAppRoute, buildRoutePath } from "./router.js";
import * as KGWorkspace from "./workspace-store.js";
import { renderCollectorPageHtml } from "./pages/collectorPage.js";
import { renderAdminPageHtml } from "./pages/adminPage.js";

window.KGStudy = KGStudy;
window.KGIcons = KGIcons;
window.KGVault = KGVault;
window.KGSound = KGSound;
window.KGAuth = KGAuth;
window.KGWorkspace = KGWorkspace;

const workspaceTokens = { admin: null, collector: null };
const workspaceLabels = { admin: 'Administrator', collector: 'Question Collector' };
const workspaceGateState = {
  admin: { mode: 'first_run', configured: false, canClaim: true },
  collector: { mode: 'first_run', configured: false, canClaim: true }
};
// In-memory fallback hash store used only on static hosts where /api/* is unavailable.
const staticHostGateMemory = { admin: null, collector: null };
let currentRouteName = APP_ROUTES.STUDENT;

function syncWorkspaceApprovedToEngine() {
  if (!window.KGStudy || !window.KGWorkspace) return;
  window.KGStudy.setCustomApprovedQuestions(window.KGWorkspace.getEffectiveApprovedQuestions());
}

let sb=null,user=null,profile=null,kind='custom',qs=[],answers={},active=false,timer=null,left=0,elapsedSeconds=0,examTimerMode='countdown',examPaused=false,examShuffle=true,examInstantFeedback=false,examSubjectFilter='All',currentExamDurationSec=900,staged=[],adminStaged=[],dailyChallengeStaged=[],attemptId=null,submitInFlight=false,autosaveTimer=null,dailyChallengeSubject='',adminQuestionBankRows=[],adminQuestionPage=0,adminQuestionTotal=0,adminQuestionPageSize=20,adminQuestionSearchTimer=null,adminQuestionLoading=false,editingQuestionId=null;
const $=id=>document.getElementById(id),subjects=['English','Physics','Chemistry','Biology'];
let availableTopics=[],topicBrowserSubject='',topicBrowserMode='subjects',topicBrowserLoading=false,selectedCustomTopics=[],generalSubjectCounts={};
let topicFilterSubject='All',savedViewMode='bookmarks',savedSubjectFilter='All',historySubjectFilter='All';
let selectedAvatarKey='avatar_bear',avatarCategoryFilter='all';
let vaultFilter='all',examEliminated={},focusedExamQIdx=0,examToolsOpen=false,examToolTab='calc',calcExpr='0',weakestDrillBonusEligible=false;
let arcadeTimer=null,arcadeState=null,flashcardSubject='All',flashcardIndex=0,flashcardFlipped=false;
const topicAliases={'simpleharmonicmotion':['shm','simple harmonic oscillation'],'lawsofmotion':['newton laws','newtons laws'],'electromagneticwaves':['em waves'],'periodictable':['periodic classification'],'chemicalbonding':['bonding'],'organicchemistry':['organic compounds']};
function safe(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showToast(t){$('toastText').textContent=t;$('toast').classList.remove('hidden')}
const KG_PROFILE_KEY='kgjs_guest_profile',KG_ATTEMPTS_KEY='kgjs_local_attempts',KG_BOOKMARKS_KEY='kgjs_local_bookmarks',KG_WRONG_KEY='kgjs_local_wrong',KG_DAILY_KEY='kgjs_local_daily',KG_VAULT_KEY='kgjs_vault_state',KG_ACTIVITY_KEY='kgjs_today_activity',KG_SHIELD_DAY_KEY='kgjs_shield_day';
const KG_ACCOUNTS_KEY='kgjs_accounts_v1',KG_SESSION_KEY='kgjs_session_v1';
let activeAccount=null,signupAvatarKey='avatar_bear',authMode='login';
function readRawJson(key,fallback,useSession=false){try{const store=useSession?sessionStorage:localStorage;const raw=store.getItem(key);return raw?JSON.parse(raw):fallback}catch(e){return fallback}}
function writeRawJson(key,val,useSession=false){try{const store=useSession?sessionStorage:localStorage;store.setItem(key,JSON.stringify(val))}catch(e){}}
function getActiveAccountId(){return activeAccount?.id||'local-student'}
function isGuestSession(){return !activeAccount||activeAccount.id==='local-student'}
function scopedKey(baseKey){return window.KGAuth?window.KGAuth.storageKeyForUser(baseKey,getActiveAccountId()):baseKey}
function readLocalJson(key,fallback){return readRawJson(scopedKey(key),fallback)}
function writeLocalJson(key,val){writeRawJson(scopedKey(key),val)}
function loadAccountsList(){const list=readRawJson(KG_ACCOUNTS_KEY,[]);return Array.isArray(list)?list:[]}
function saveAccountsList(list){writeRawJson(KG_ACCOUNTS_KEY,Array.isArray(list)?list:[])}
function saveActiveSession(sessionObj,remember=true){
 try{sessionStorage.removeItem(KG_SESSION_KEY);localStorage.removeItem(KG_SESSION_KEY);}catch(e){}
 if(!sessionObj)return;
 writeRawJson(KG_SESSION_KEY,sessionObj,!remember);
}
function loadSavedSession(){
 const s1=readRawJson(KG_SESSION_KEY,null,true);
 if(s1&&typeof s1==='object'&&s1.account)return s1;
 const s2=readRawJson(KG_SESSION_KEY,null,false);
 if(s2&&typeof s2==='object'&&s2.account)return s2;
 return null;
}
function updateStoredAccountFields(patch={}){
 if(!activeAccount||isGuestSession())return;
 activeAccount={...activeAccount,...patch};
 const list=loadAccountsList();
 const idx=list.findIndex(a=>a.id===activeAccount.id);
 if(idx>=0){list[idx]={...list[idx],...patch};saveAccountsList(list);}
 const curSession=loadSavedSession();
 if(curSession){
  const isTemp=Boolean(readRawJson(KG_SESSION_KEY,null,true));
  saveActiveSession({...curSession,account:activeAccount},!isTemp);
 }
}
function getDefaultLocalProfile(){
 const base={id:getActiveAccountId(),full_name:activeAccount?.full_name||'Student',username:activeAccount?.username||'student',email:activeAccount?.email||'',username_change_count:0,role:activeAccount?.role||'student',membership_type:isGuestSession()?'Guest':'Student',is_active:true,avatar_key:activeAccount?.avatar_key||'avatar_bear',custom_avatar_data:'',gallery:[]};
 return base;
}
function loadLocalProfile(){const stored=readLocalJson(KG_PROFILE_KEY,null);const p={...getDefaultLocalProfile(),...(stored&&typeof stored==='object'?stored:{})};if(!p.username)p.username=activeAccount?.username||'student';if(!p.full_name)p.full_name=activeAccount?.full_name||'Student';if(!Array.isArray(p.gallery))p.gallery=[];if(window.KGIcons&&p.avatar_key!=='custom_upload'){p.avatar_key=window.KGIcons.resolveAvatarEntry(p.avatar_key).key}return p}
function saveLocalProfile(p){writeLocalJson(KG_PROFILE_KEY,p)}
function getLocalAttempts(){const rows=readLocalJson(KG_ATTEMPTS_KEY,[]);return Array.isArray(rows)?rows:[]}
function saveLocalAttempt(entry){const rows=getLocalAttempts();rows.unshift(entry);writeLocalJson(KG_ATTEMPTS_KEY,rows.slice(0,100))}
function getLocalBookmarks(){const rows=readLocalJson(KG_BOOKMARKS_KEY,[]);return Array.isArray(rows)?rows:[]}
function getLocalWrong(){const rows=readLocalJson(KG_WRONG_KEY,[]);return Array.isArray(rows)?rows:[]}
function todayDateKey(){return new Date().toISOString().slice(0,10)}
function getLocalDailyMap(){const m=readLocalJson(KG_DAILY_KEY,{});return m&&typeof m==='object'?m:{}}
function getVault(){
 const raw=readLocalJson(KG_VAULT_KEY,null);
 return window.KGVault?window.KGVault.normalizeVaultState(raw):(raw||{unlockedItems:[],equippedFrame:'frame_none',powerups:{fifty_fifty:1,time_freeze:1,streak_shield:0},bonusEarned:0,spentPoints:0,claimedQuests:{},targetUtme:280,blitzBestScore:0,blitzBestCombo:0,survivalBestStreak:0,flashcardsMastered:[],redemptionsCleared:0});
}
function saveVault(v){
 const norm=window.KGVault?window.KGVault.normalizeVaultState(v):v;
 writeLocalJson(KG_VAULT_KEY,norm);
 return norm;
}
function getTodayActivity(){
 const day=todayDateKey();
 const all=readLocalJson(KG_ACTIVITY_KEY,{});
 return (all&&all[day])?all[day]:{arcadeQuestions:0};
}
function recordArcadeQuestionActivity(count=1){
 const day=todayDateKey();
 const all=readLocalJson(KG_ACTIVITY_KEY,{});
 const cur=all[day]||{arcadeQuestions:0};
 cur.arcadeQuestions=(Number(cur.arcadeQuestions)||0)+Math.max(0,Number(count)||0);
 all[day]=cur;
 writeLocalJson(KG_ACTIVITY_KEY,all);
}

function getUiIcon(name,cls='kg-icon'){return window.KGIcons?window.KGIcons.iconSvg(name,cls):''}
function renderUserAvatarHtml(key,customData,sizeClass='',frameOverride){
 const frameKey=frameOverride!==undefined?frameOverride:(getVault()?.equippedFrame||'');
 if(window.KGIcons)return window.KGIcons.renderAvatarHtml(key||profile?.avatar_key||'avatar_bear',customData??profile?.custom_avatar_data??'',sizeClass,frameKey);
 return getUiIcon('profile','kg-icon');
}
function syncSoundButton(){
 const enabled=window.KGSound?window.KGSound.isSoundEnabled():true;
 const ic=$('soundToggleIcon'),lbl=$('soundToggleLabel'),btn=$('soundToggle');
 if(ic)ic.innerHTML=getUiIcon(enabled?'volumeOn':'volumeOff','kg-icon-sm');
 if(lbl)lbl.textContent=enabled?'Sound':'Muted';
 if(btn)btn.setAttribute('aria-pressed',enabled?'true':'false');
 const pBtn=$('profileSoundSwitch'),pLbl=$('profileSoundLabel');
 if(pBtn)pBtn.setAttribute('aria-checked',enabled?'true':'false');
 if(pLbl)pLbl.textContent=enabled?'On':'Off';
}
function toggleSoundPref(){
 if(!window.KGSound)return;
 const next=window.KGSound.setSoundEnabled(!window.KGSound.isSoundEnabled());
 syncSoundButton();
 if(next)window.KGSound.playSound('click');
}
function syncHeaderIdentity(){
 const who=$('who');if(who)who.textContent=profile?.username||profile?.full_name||'student';
 const av=profile?.avatar_key||selectedAvatarKey||'avatar_bear';
 const cust=profile?.custom_avatar_data||'';
 const mini=$('whoAvatar');if(mini)mini.innerHTML=renderUserAvatarHtml(av,cust);
 const navAv=$('navProfileIcon');if(navAv)navAv.innerHTML=renderUserAvatarHtml(av,cust);
}
function mountStaticIcons(){
 if(!window.KGIcons)return;
 const fav=$('appFavicon');if(fav)fav.setAttribute('href',window.KGIcons.KG_APP_ICON_DATA_URI);
 const logo=$('headerAppIcon');if(logo)logo.innerHTML=window.KGIcons.kgAppIconSvg('kg-app-logo');
 document.querySelectorAll('[data-app-emblem-lg]').forEach(el=>{el.innerHTML=window.KGIcons.kgAppIconSvg('kg-app-logo')});
 document.querySelectorAll('.kg-pw-eye').forEach(btn=>{btn.innerHTML=window.KGIcons.iconSvg('eye','kg-icon-sm')});
 document.querySelectorAll('[data-nav-icon]').forEach(el=>{el.innerHTML=window.KGIcons.iconSvg(el.dataset.navIcon,'kg-icon')});
 document.querySelectorAll('[data-ui-icon]').forEach(el=>{el.innerHTML=window.KGIcons.iconSvg(el.dataset.uiIcon,'kg-icon')});
 document.querySelectorAll('[data-ui-icon-lg]').forEach(el=>{el.innerHTML=window.KGIcons.iconSvg(el.dataset.uiIconLg,'kg-icon-lg')});
 document.querySelectorAll('[data-ui-icon-before]').forEach(el=>{
  if(el.querySelector('svg[data-mounted="1"]'))return;
  const svgWrap=document.createElement('span');
  svgWrap.style.display='inline-flex';
  svgWrap.innerHTML=window.KGIcons.iconSvg(el.dataset.uiIconBefore,'kg-icon-sm');
  const svg=svgWrap.firstElementChild;
  if(svg){svg.setAttribute('data-mounted','1');el.insertBefore(svg,el.firstChild);}
 });
 syncHeaderIdentity();
 syncSoundButton();
}
window.__kgIconsReady=function(){mountStaticIcons();renderSignupAvatarOptions();renderSavedAccountsList();if(activeAccount){loadStudent();if($('avatarPicker'))renderAvatarPicker();if($('profileHeroAvatar'))$('profileHeroAvatar').innerHTML=renderUserAvatarHtml();if(!$('student-vault')?.classList.contains('hidden'))renderVaultScreen();}};

function openHeaderAccount(){
 if(!activeAccount){switchAuthMode('login');return;}
 profileScreenReturn='home';
 openMyProfile();
}
function showAuthMessage(msg='',type='err'){
 const el=$('authMessage');if(!el)return;
 if(!msg){el.classList.add('hidden');el.innerHTML='';el.className='kg-auth-msg hidden';return;}
 el.className='kg-auth-msg '+(type==='ok'?'ok':'err');
 el.innerHTML=`<span style="flex-shrink:0;display:inline-flex">${getUiIcon(type==='ok'?'check':'alert','kg-icon-sm')}</span><span>${safe(msg)}</span>`;
 el.classList.remove('hidden');
}
function togglePasswordField(inputId,btn){
 const inp=$(inputId);if(!inp||!btn)return;
 const show=inp.type==='password';
 inp.type=show?'text':'password';
 btn.setAttribute('aria-label',show?'Hide password':'Show password');
 btn.innerHTML=getUiIcon(show?'eyeOff':'eye','kg-icon-sm');
}
function updateSignupUtmeReadout(){
 const val=Number($('signupTargetUtme')?.value||280);
 if($('signupTargetLabel'))$('signupTargetLabel').textContent=val+' / 400';
}
function handleSignupUsernameInput(){
 const hint=$('signupUsernameHint'),val=$('signupUsername')?.value||'';
 if(!hint)return;
 if(!val.trim()){hint.textContent='3–20 letters, numbers, or underscores.';hint.style.color='';return;}
 if(!window.KGAuth)return;
 const res=window.KGAuth.checkUsernameAvailabilityPure(loadAccountsList(),val);
 hint.textContent=res.reason;
 hint.style.color=res.available?'#22c55e':'#f87171';
}
function updateSignupPasswordMeter(){
 const pw=$('signupPassword')?.value||'';
 if(!window.KGAuth)return;
 const res=window.KGAuth.evaluatePasswordStrength(pw);
 const cls=res.score>=4?'on-strong':res.score===3?'on-good':res.score===2?'on-fair':res.score===1?'on-weak':'';
 for(let i=1;i<=4;i++){
  const bar=$('pwBar'+i);
  if(bar){bar.className=i<=res.score?cls:'';}
 }
 const lbl=$('signupStrengthLabel');
 if(lbl)lbl.textContent='Password strength: '+res.label;
}
function renderSignupAvatarOptions(){
 const host=$('signupAvatarGrid');if(!host||!window.KGIcons)return;
 const starterKeys=['avatar_bear','avatar_lion','avatar_owl','avatar_fox','class_science','class_physics','class_chemistry','class_master'];
 const list=window.KGIcons.AVATAR_CATALOG.filter(a=>starterKeys.includes(a.key));
 host.innerHTML=list.map(a=>{
  const sel=signupAvatarKey===a.key;
  return `<button type="button" class="kg-signup-av-btn ${sel?'selected':''}" onclick="selectSignupAvatar('${a.key}')" aria-pressed="${sel}"><span class="kg-signup-av-pic">${a.svg}</span><span>${safe(a.label)}</span></button>`;
 }).join('');
}
function selectSignupAvatar(key){signupAvatarKey=key||'avatar_bear';renderSignupAvatarOptions();}
function renderSavedAccountsList(){
 const wrap=$('authSavedAccounts'),listEl=$('authSavedAccountsList');
 if(!wrap||!listEl)return;
 const accounts=loadAccountsList();
 if(!accounts.length){wrap.classList.add('hidden');listEl.innerHTML='';return;}
 wrap.classList.remove('hidden');
 listEl.innerHTML=accounts.slice(0,4).map(a=>{
  const avHtml=window.KGIcons?window.KGIcons.renderAvatarHtml(a.avatar_key||'avatar_bear','',''):getUiIcon('profile');
  return `<button type="button" class="kg-auth-saved-btn" onclick="prefillLoginAccount('${safe(a.username)}')"><span class="kg-auth-saved-left"><span class="kg-auth-saved-av">${avHtml}</span><span><b style="display:block;font-size:13px">${safe(a.full_name)}</b><span class="small" style="color:#b8c7de">@${safe(a.username)} · Target ${safe(a.target_utme||280)}</span></span></span><span class="small" style="color:#f0d58d;font-weight:700">Use account</span></button>`;
 }).join('');
}
function prefillLoginAccount(username){
 switchAuthMode('login');
 if($('loginIdentifier'))$('loginIdentifier').value=username||'';
 if($('loginPassword'))$('loginPassword').focus();
}
function switchAuthMode(mode='login'){
 authMode=mode;
 showAuthMessage('');
 $('loginPanel')?.classList.toggle('hidden',mode!=='login');
 $('signupPanel')?.classList.toggle('hidden',mode!=='signup');
 $('resetPanel')?.classList.toggle('hidden',mode!=='reset');
 const tL=$('tabLogin'),tS=$('tabSignup');
 if(tL){tL.classList.toggle('active',mode==='login');tL.setAttribute('aria-selected',mode==='login'?'true':'false');}
 if(tS){tS.classList.toggle('active',mode==='signup');tS.setAttribute('aria-selected',mode==='signup'?'true':'false');}
 if(mode==='signup'){
  const guestAttempts=readRawJson(KG_ATTEMPTS_KEY,[]);
  const hasGuest=Array.isArray(guestAttempts)&&guestAttempts.length>0;
  $('importGuestProgressWrap')?.classList.toggle('hidden',!hasGuest);
  renderSignupAvatarOptions();
  updateSignupUtmeReadout();
 }
}
function copyGuestDataToAccount(accountId){
 if(!window.KGAuth||!accountId||accountId==='local-student')return;
 const keys=[KG_ATTEMPTS_KEY,KG_BOOKMARKS_KEY,KG_WRONG_KEY,KG_DAILY_KEY,KG_VAULT_KEY,KG_ACTIVITY_KEY];
 keys.forEach(k=>{
  const guestVal=readRawJson(k,null);
  if(guestVal!==null){
   writeRawJson(window.KGAuth.storageKeyForUser(k,accountId),guestVal);
  }
 });
}
function enterAuthenticatedWorkspace(account,remember=true){
 activeAccount=account;
 if(account&&account.id!=='local-student'){
  saveActiveSession({account,signedInAt:new Date().toISOString()},remember);
 }
 profile=loadLocalProfile();
 if(account){
  profile.full_name=account.full_name||profile.full_name;
  profile.username=account.username||profile.username;
  profile.email=account.email||profile.email||'';
  if(account.avatar_key&&profile.avatar_key!=='custom_upload')profile.avatar_key=account.avatar_key;
  profile.membership_type=account.id==='local-student'?'Guest':'Student';
  saveLocalProfile(profile);
  const v=getVault();
  if(account.target_utme&&(!readLocalJson(KG_VAULT_KEY,null)||v.targetUtme===280)){
   v.targetUtme=account.target_utme;
   saveVault(v);
  }
 }
 selectedAvatarKey=profile.avatar_key||'avatar_bear';
 route();
}
function enterGuestMode(){
 activeAccount={id:'local-student',full_name:'Guest Student',username:'guest',email:'',role:'student',membership_type:'Guest',avatar_key:'avatar_bear'};
 saveActiveSession({account:activeAccount,signedInAt:new Date().toISOString()},false);
 if(window.KGSound)window.KGSound.playSound('click');
 enterAuthenticatedWorkspace(activeAccount,false);
}
function openAuthFromGuest(){
 if(active)return showToast('Please finish or exit your active examination first.');
 signOut('signup');
}
async function handleLoginSubmit(){
 if(!window.KGAuth)return;
 showAuthMessage('');
 const identifier=$('loginIdentifier')?.value||'';
 const password=$('loginPassword')?.value||'';
 const remember=$('rememberMeCheck')?$('rememberMeCheck').checked:true;
 const res=await window.KGAuth.authenticateAccountPure(loadAccountsList(),{identifier,password});
 if(!res.ok){showAuthMessage(res.error,'err');return;}
 saveAccountsList(res.accounts);
 if(window.KGSound)window.KGSound.playSound('unlock');
 enterAuthenticatedWorkspace(res.account,remember);
}
async function handleSignupSubmit(){
 if(!window.KGAuth)return;
 showAuthMessage('');
 const fullName=$('signupName')?.value||'';
 const username=$('signupUsername')?.value||'';
 const email=$('signupEmail')?.value||'';
 const password=$('signupPassword')?.value||'';
 const confirmPassword=$('signupConfirm')?.value||'';
 const targetUtme=Number($('signupTargetUtme')?.value||280);
 const res=await window.KGAuth.registerAccountPure(loadAccountsList(),{
  fullName,username,email,password,confirmPassword,targetUtme,avatarKey:signupAvatarKey
 });
 if(!res.ok){showAuthMessage(res.error,'err');return;}
 saveAccountsList(res.accounts);
 const shouldImport=!$('importGuestProgressWrap')?.classList.contains('hidden')&&$('importGuestProgressCheck')?.checked;
 if(shouldImport)copyGuestDataToAccount(res.account.id);
 if(window.KGSound)window.KGSound.playSound('claim');
 enterAuthenticatedWorkspace(res.account,true);
}
async function handleResetPasswordSubmit(){
 if(!window.KGAuth)return;
 showAuthMessage('');
 const username=$('resetUsername')?.value||'';
 const email=$('resetEmail')?.value||'';
 const newPassword=$('resetPassword')?.value||'';
 const confirmPassword=$('resetConfirm')?.value||'';
 const res=await window.KGAuth.resetPasswordPure(loadAccountsList(),{username,email,newPassword,confirmPassword});
 if(!res.ok){showAuthMessage(res.error,'err');return;}
 saveAccountsList(res.accounts);
 if($('resetPassword'))$('resetPassword').value='';
 if($('resetConfirm'))$('resetConfirm').value='';
 switchAuthMode('login');
 if($('loginIdentifier'))$('loginIdentifier').value=res.account.username;
 showAuthMessage('Password updated for @'+res.account.username+'. Sign in with your new password.','ok');
}
function signOut(initialAuthMode='login'){
 if(active)return showToast('Exit or submit your current examination before signing out.');
 stopArcadeTimer();
 arcadeState=null;
 activeAccount=null;
 profile=null;
 saveActiveSession(null);
 if(sb?.auth){try{sb.auth.signOut()}catch(e){}}
 if($('profileScreen'))$('profileScreen').classList.add('hidden');
 document.body.style.overflow='';
 $('studentApp')?.classList.add('hidden');
 $('whoChipBtn')?.classList.add('hidden');
 $('authGate')?.classList.remove('hidden');
 renderSavedAccountsList();
 switchAuthMode(initialAuthMode);
 if($('loginPassword'))$('loginPassword').value='';
 showAuthMessage('You have signed out cleanly.','ok');
}
function signOutFromProfile(){
 if(isGuestSession()){openAuthFromGuest();return;}
 signOut('login');
}
function showWorkspaceGateMsg(role, msg = '', type = 'err') {
 const el = $(`${role}GateMsg`);
 if (!el) return;
 if (!msg) {
  el.className = 'kg-auth-msg hidden';
  el.innerHTML = '';
  return;
 }
 el.className = 'kg-auth-msg ' + (type === 'ok' ? 'ok' : 'err');
 el.innerHTML = `<span style="flex-shrink:0;display:inline-flex">${getUiIcon(type === 'ok' ? 'check' : 'alert', 'kg-icon-sm')}</span><span>${safe(msg)}</span>`;
 el.classList.remove('hidden');
}

function applyWorkspaceGateUi(role, statusInfo) {
 const canClaim = Boolean(statusInfo?.canClaim);
 workspaceGateState[role] = {
  mode: statusInfo?.mode || (canClaim ? 'first_run' : 'claimed'),
  configured: Boolean(statusInfo?.configured),
  canClaim
 };
 const isAdmin = role === 'admin';
 const sub = $(`${role}GateSubtitle`);
 const nameWrap = $(`${role}GateNameWrap`);
 const confirmWrap = $(`${role}GateConfirmWrap`);
 const pwLabel = $(`${role}GatePasscodeLabel`);
 const btn = $(`${role}GateBtn`);
 if (canClaim) {
  if (sub) sub.textContent = `First-time setup: create a ${isAdmin ? 'Lead Administrator' : 'Question Collector'} passcode (min 6 characters) to protect /${role}.`;
  nameWrap?.classList.remove('hidden');
  confirmWrap?.classList.remove('hidden');
  if (pwLabel) pwLabel.textContent = `Create ${role} passcode`;
  if (btn) btn.innerHTML = `${getUiIcon('lock', 'kg-icon-sm')} Set Passcode &amp; Enter`;
 } else {
  if (sub) sub.textContent = `Verify your ${isAdmin ? 'administrator' : 'collector'} passcode to access /${role}.`;
  nameWrap?.classList.add('hidden');
  confirmWrap?.classList.add('hidden');
  if (pwLabel) pwLabel.textContent = isAdmin ? 'Administrator passcode' : 'Collector passcode';
  if (btn) btn.innerHTML = `${getUiIcon('lock', 'kg-icon-sm')} Unlock ${isAdmin ? 'Admin Control' : 'Collector Workspace'}`;
 }
}

async function openWorkspaceGate(role) {
 const gate = $(`${role}AccessGate`), body = $(`${role}WorkspaceBody`);
 showWorkspaceGateMsg(role, '');
 if (workspaceTokens[role]) {
  let valid = true;
  if (workspaceTokens[role].startsWith('srv:')) {
   const rawToken = workspaceTokens[role].slice(4);
   try {
    const res = await fetch(`/api/workspace-auth/verify?role=${encodeURIComponent(role)}`, {
     headers: { Authorization: `Bearer ${rawToken}` }
    });
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
     const data = await res.json();
     valid = Boolean(res.ok && data.authenticated);
     if (valid && data.label) workspaceLabels[role] = data.label;
    }
   } catch {
    valid = false;
   }
  }
  if (valid) {
   gate?.classList.add('hidden');
   body?.classList.remove('hidden');
   if (role === 'admin') loadAdmin();
   else loadCollector();
   return;
  }
  workspaceTokens[role] = null;
 }

 gate?.classList.remove('hidden');
 body?.classList.add('hidden');

 try {
  const res = await fetch(`/api/workspace-auth/status?role=${encodeURIComponent(role)}`);
  const ct = res.headers.get('content-type') || '';
  if (res.ok && ct.includes('application/json')) {
   const info = await res.json();
   applyWorkspaceGateUi(role, info);
   return;
  }
 } catch {
  // Static preview fallback below
 }

 const mem = staticHostGateMemory[role];
 applyWorkspaceGateUi(role, mem ? { mode: 'static_claimed', configured: true, canClaim: false, label: mem.label } : { mode: 'static_first_run', configured: false, canClaim: true });
}

async function submitWorkspaceGate(role) {
 showWorkspaceGateMsg(role, '');
 const passInput = $(`${role}GatePasscode`);
 const confirmInput = $(`${role}GateConfirm`);
 const labelInput = $(`${role}GateLabel`);
 const passcode = String(passInput?.value || '').trim();
 const confirmVal = String(confirmInput?.value || '').trim();
 const labelVal = String(labelInput?.value || '').trim();
 const state = workspaceGateState[role] || { canClaim: false, mode: 'claimed' };

 if (passcode.length < 6) {
  return showWorkspaceGateMsg(role, 'Passcode must be at least 6 characters.');
 }
 if (state.canClaim && confirmInput && passcode !== confirmVal) {
  return showWorkspaceGateMsg(role, 'Passcodes do not match.');
 }

 if (!state.mode.startsWith('static_')) {
  const endpoint = state.canClaim ? '/api/workspace-auth/claim' : '/api/workspace-auth/login';
  try {
   const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, passcode, label: labelVal })
   });
   const ct = res.headers.get('content-type') || '';
   if (ct.includes('application/json')) {
    const data = await res.json();
    if (!res.ok || !data.ok || !data.token) {
     if (res.status === 409) await openWorkspaceGate(role);
     return showWorkspaceGateMsg(role, data.error || 'Could not verify passcode.');
    }
    workspaceTokens[role] = `srv:${data.token}`;
    workspaceLabels[role] = data.label || (role === 'admin' ? 'Administrator' : 'Question Collector');
    if (passInput) passInput.value = '';
    if (confirmInput) confirmInput.value = '';
    appendWorkspaceAudit(workspaceLabels[role], 'workspace_unlock', `/${role}`, `Signed into /${role} workspace`);
    $(`${role}AccessGate`)?.classList.add('hidden');
    $(`${role}WorkspaceBody`)?.classList.remove('hidden');
    if (window.KGSound) window.KGSound.playSound('unlock');
    if (role === 'admin') loadAdmin();
    else loadCollector();
    return;
   }
  } catch (e) {
   // Fall through cleanly if offline/static host
  }
 }

 if (state.canClaim) {
  const hashHex = window.KGAuth ? await window.KGAuth.hashPasswordHex(passcode, role + '-salt') : passcode;
  staticHostGateMemory[role] = { hashHex, label: labelVal || (role === 'admin' ? 'Administrator' : 'Question Collector') };
 } else {
  const mem = staticHostGateMemory[role];
  const hashHex = window.KGAuth ? await window.KGAuth.hashPasswordHex(passcode, role + '-salt') : passcode;
  if (!mem || mem.hashHex !== hashHex) {
   return showWorkspaceGateMsg(role, 'Incorrect workspace passcode.');
  }
 }
 workspaceTokens[role] = `mem:${Date.now()}`;
 workspaceLabels[role] = staticHostGateMemory[role]?.label || (role === 'admin' ? 'Administrator' : 'Question Collector');
 if (passInput) passInput.value = '';
 if (confirmInput) confirmInput.value = '';
 appendWorkspaceAudit(workspaceLabels[role], 'workspace_unlock', `/${role}`, `Unlocked /${role} workspace`);
 $(`${role}AccessGate`)?.classList.add('hidden');
 $(`${role}WorkspaceBody`)?.classList.remove('hidden');
 if (window.KGSound) window.KGSound.playSound('unlock');
 if (role === 'admin') loadAdmin();
 else loadCollector();
}

async function lockWorkspace(role) {
 const tok = workspaceTokens[role];
 if (tok && tok.startsWith('srv:')) {
  try {
   await fetch('/api/workspace-auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tok.slice(4)}` }
   });
  } catch {
   // Ignore network cleanup issues cleanly.
  }
 }
 workspaceTokens[role] = null;
 $(`${role}WorkspaceBody`)?.classList.add('hidden');
 $(`${role}AccessGate`)?.classList.remove('hidden');
 await openWorkspaceGate(role);
 showToast(`${role === 'admin' ? 'Admin Control' : 'Collector Workspace'} locked.`);
}

export function navigateAppRoute(routeName = APP_ROUTES.STUDENT) {
 if (active) return showToast('Exit or submit your current examination before switching workspaces.');
 stopArcadeTimer();
 const target = [APP_ROUTES.ADMIN, APP_ROUTES.COLLECTOR].includes(routeName) ? routeName : APP_ROUTES.STUDENT;
 const nextPath = buildRoutePath(target);
 if (location.pathname !== nextPath) {
  history.pushState({ route: target }, '', nextPath);
 }
 route();
 window.scrollTo(0, 0);
}

async function init(){
 syncWorkspaceApprovedToEngine();
 applySiteTheme(document.documentElement.getAttribute('data-theme') || 'dark');
 mountStaticIcons();
 renderSignupAvatarOptions();
 renderSavedAccountsList();
 const params=new URLSearchParams(location.search);
 if(params.get('autostart')==='1'){
  enterGuestMode();
 }else{
  const savedSession=loadSavedSession();
  if(savedSession?.account){
   enterAuthenticatedWorkspace(savedSession.account,true);
  }else{
   route();
  }
 }
 sb=await createConfiguredSupabaseClient();
}
function route(){
 currentRouteName = parseAppRoute(location.pathname, location.search);
 if($('profileScreen'))$('profileScreen').classList.add('hidden');
 document.body.style.overflow='';
 syncSoundButton();
 const mount = $('workspaceMount');

 if(currentRouteName === APP_ROUTES.COLLECTOR){
  $('authGate')?.classList.add('hidden');
  $('studentApp')?.classList.add('hidden');
  $('whoChipBtn')?.classList.add('hidden');
  if(mount){
   if(!$('collectorApp'))mount.innerHTML = renderCollectorPageHtml();
   mount.classList.remove('hidden');
  }
  $('collectorApp')?.classList.remove('hidden');
  mountStaticIcons();
  openWorkspaceGate('collector');
  return;
 }

 if(currentRouteName === APP_ROUTES.ADMIN){
  $('authGate')?.classList.add('hidden');
  $('studentApp')?.classList.add('hidden');
  $('whoChipBtn')?.classList.add('hidden');
  if(mount){
   if(!$('adminApp'))mount.innerHTML = renderAdminPageHtml();
   mount.classList.remove('hidden');
  }
  $('adminApp')?.classList.remove('hidden');
  mountStaticIcons();
  openWorkspaceGate('admin');
  return;
 }

 if(mount){
  mount.innerHTML = '';
  mount.classList.add('hidden');
 }
 if(!activeAccount){
  $('studentApp')?.classList.add('hidden');
  $('whoChipBtn')?.classList.add('hidden');
  $('authGate')?.classList.remove('hidden');
  renderSavedAccountsList();
  switchAuthMode(authMode||'login');
  return;
 }
 $('authGate')?.classList.add('hidden');
 $('whoChipBtn')?.classList.remove('hidden');
 syncHeaderIdentity();
 $('studentApp').classList.remove('hidden');
 $('greeting').textContent='Welcome, '+(profile.full_name||profile.username||'Student');
 const membership=$('membership');if(membership)membership.textContent=isGuestSession()?'GUEST':'STUDENT';
 $('guestUpgradeBtn')?.classList.toggle('hidden',!isGuestSession());
 $('studentTabs').classList.remove('hidden');
 document.querySelectorAll('#studentApp .studentpage').forEach(x=>x.classList.add('hidden'));
 $('student-home').classList.remove('hidden');
 $('studentTabs').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===0));
 loadStudent();
}
function buildUtmePredictorHtml(pred,inputId){
 if(!pred)return '';
 const pctMap=pred.breakdown||{};
 const subs=['English','Physics','Chemistry','Biology'];
 return `<div class="between"><div><div class="small muted">UTME 400-POINT PREDICTOR</div><div class="kg-utme-score">${safe(pred.projectedScore)} / 400</div><p class="small muted" style="margin:4px 0 0">${pred.practicedSubjects>0?`Estimated from ${pred.practicedSubjects} practised subject(s)`:'Baseline score — practise subjects to sharpen accuracy'}</p></div><div style="text-align:right"><span class="pill" style="${pred.onTrack?'background:#16794b;color:#fff':''}">${pred.onTrack?'On Track for Target':'Gap: '+pred.gap+' pts'}</span><div class="row" style="margin-top:8px;justify-content:flex-end"><label for="${inputId}" class="small muted" style="margin:0">Target</label><input id="${inputId}" type="number" min="120" max="400" value="${safe(pred.target)}" style="width:76px;padding:5px 8px;text-align:center;font-weight:700" onchange="updateUtmeTarget(this.value)"></div></div></div><div class="kg-utme-subjects">${subs.map(s=>`<div class="kg-utme-sub"><span>${s}</span><b>${safe(pctMap[s]??45)} / 100</b></div>`).join('')}</div>`;
}
function updateUtmeTarget(val){
 const v=getVault();
 v.targetUtme=Math.min(400,Math.max(120,Number(val)||280));
 saveVault(v);
 updateStoredAccountFields({target_utme:v.targetUtme});
 loadStudent();
 showToast('UTME target updated to '+v.targetUtme+' / 400.');
}
function claimQuestReward(questId,reward){
 const v=getVault();
 if(v.claimedQuests[questId])return showToast('Quest already claimed today.');
 v.claimedQuests[questId]=true;
 v.bonusEarned=(Number(v.bonusEarned)||0)+Math.max(0,Number(reward)||0);
 saveVault(v);
 if(window.KGSound)window.KGSound.playSound('claim');
 loadStudent();
 showToast('Quest claimed! +'+reward+' study points added.');
}
function launchWeakestTopicDrill(){
 if(!window.KGStudy||!window.KGVault)return;
 if(active)return showToast('Finish or exit your current examination first.');
 const weak=window.KGVault.findWeakestTopic(getLocalAttempts());
 const picked=window.KGStudy.buildTopicExamQuestions({subject:weak.subject,topic:weak.topic,count:10},'weak-'+Date.now());
 qs=picked.length?picked:window.KGStudy.buildTopicExamQuestions({subject:weak.subject,topic:'All',count:10},'weak-fallback-'+Date.now());
 if(!qs.length)return showToast('No questions found for '+weak.topic+'.');
 kind='topic';
 if($('subject'))$('subject').value=weak.subject;
 if($('topic'))$('topic').value=weak.topic;
 attemptId='weak-'+Date.now();
 answers={};examEliminated={};focusedExamQIdx=0;examToolsOpen=false;examPaused=false;elapsedSeconds=0;
 examTimerMode='countdown';currentExamDurationSec=600;left=600;examSubjectFilter='All';examInstantFeedback=true;
 weakestDrillBonusEligible=true;active=true;submitInFlight=false;
 renderExam();openExamView();saveLocalBackup();startExamClock();tick();addEventListener('beforeunload',beforeUnload);
}
function loadStudent(){
 const attempts=getLocalAttempts();
 let vault=getVault();
 const analytics=window.KGStudy?window.KGStudy.computeProgressAnalytics(attempts):{totalPoints:0,perfectExams:0};
 const streakRes=window.KGVault
  ?window.KGVault.computeStudyStreakWithShield(attempts,vault.powerups?.streak_shield||0,todayDateKey())
  :{streak:(window.KGStudy?window.KGStudy.computeStudyStreak(attempts):0),shieldUsed:false};
 if(streakRes.shieldUsed&&(vault.powerups?.streak_shield||0)>0){
  try{
   if(localStorage.getItem(scopedKey(KG_SHIELD_DAY_KEY))!==todayDateKey()){
    vault.powerups.streak_shield=Math.max(0,vault.powerups.streak_shield-1);
    vault=saveVault(vault);
    localStorage.setItem(scopedKey(KG_SHIELD_DAY_KEY),todayDateKey());
   }
  }catch(e){}
 }
 const wallet=window.KGVault?window.KGVault.computePointsWallet(analytics.totalPoints||0,vault):{lifetimeEarned:analytics.totalPoints||0,spent:0,available:analytics.totalPoints||0};
 const rank=window.KGVault?window.KGVault.computeScholarRank(wallet.lifetimeEarned):{badge:'Tier I',title:'Fresh Candidate',perk:'Complete exams to climb the ranks',progressPct:0,pointsToNext:150,nextTitle:'Topic Scout'};
 const streak=streakRes.streak||0;
 if($('streak'))$('streak').textContent=(streak?streak+'d':'0d')+(streakRes.shieldUsed?' (Shield)':'');
 if($('totalPointsMetric'))$('totalPointsMetric').textContent=(wallet.available||0)+' pts';
 if($('rankMetric'))$('rankMetric').textContent=rank.title;
 if($('perfectCountMetric'))$('perfectCountMetric').textContent=String(analytics.perfectExams||0);
 const rankCard=$('homeRankCard');
 if(rankCard){
  rankCard.innerHTML=`<div class="between"><div><span class="pill" style="background:#e9c76d;color:#102a43">${safe(rank.badge)}</span><h3 style="margin:8px 0 2px;color:#fff">${safe(rank.title)}</h3><p class="small" style="margin:0;color:#cfe0f7">${safe(rank.perk)}</p></div><div style="text-align:right"><div class="metric" style="color:#f0d58d">${wallet.lifetimeEarned} XP</div><div class="small" style="color:#cfe0f7">${rank.pointsToNext>0?`${rank.pointsToNext} pts to ${safe(rank.nextTitle)}`:safe(rank.nextTitle)}</div></div></div><div class="kg-xp-track"><div class="kg-xp-fill" style="width:${rank.progressPct}%"></div></div><div class="between small" style="color:#cfe0f7"><span>Wallet balance: <b style="color:#f0d58d">${wallet.available} pts</b></span><span>${rank.progressPct}% tier progress</span></div>`;
 }
 const weakCard=$('homeWeakestCard');
 if(weakCard&&window.KGVault){
  const weak=window.KGVault.findWeakestTopic(attempts);
  weakCard.innerHTML=`<div class="between"><div><span class="pill">${safe(weak.subject)} · ${safe(weak.topic)}</span><h3 style="margin:8px 0 3px">Target weak-spot recovery drill</h3><p class="small muted" style="margin:0">${safe(weak.reason)} · Earn +50 bonus pts on completion.</p></div><button type="button" class="kg-inline-icon" onclick="launchWeakestTopicDrill()">${getUiIcon('target','kg-icon-sm')} Fix Weakest Topic (+50 Bonus Pts)</button></div>`;
 }
 const questsCard=$('homeDailyQuests');
 if(questsCard&&window.KGVault){
  const quests=window.KGVault.evaluateDailyQuests(todayDateKey(),attempts,vault,getTodayActivity());
  questsCard.innerHTML=`<div class="between"><h3 class="kg-inline-icon" style="margin:0">${getUiIcon('award')} Today’s Study Quests</h3><span class="small muted">${quests.filter(q=>q.claimed).length} / ${quests.length} claimed</span></div><div class="kg-quest-list">${quests.map(q=>{const pct=Math.min(100,Math.round((q.progress/Math.max(1,q.target))*100));let act=`<span class="pill">${q.progress}/${q.target}</span>`;if(q.claimed)act=`<span class="pill" style="background:#16794b;color:#fff">Claimed</span>`;else if(q.completed)act=`<button type="button" class="good" onclick="claimQuestReward('${safe(q.id)}',${q.reward})">Claim +${q.reward} pts</button>`;return `<div class="kg-quest-row"><div style="flex:1;min-width:0"><b>${safe(q.title)} (+${q.reward} pts)</b><div class="small muted">${safe(q.description)}</div><div class="kg-quest-bar"><span style="width:${pct}%"></span></div></div><div>${act}</div></div>`}).join('')}</div>`;
 }
 const pred=window.KGVault?window.KGVault.computeUtmePrediction(attempts,vault.targetUtme):null;
 if($('homeUtmePredictor')&&pred)$('homeUtmePredictor').innerHTML=buildUtmePredictorHtml(pred,'homeUtmeTargetInput');
 if($('progressUtmeCard')&&pred)$('progressUtmeCard').innerHTML=buildUtmePredictorHtml(pred,'progressUtmeTargetInput');
 renderFilteredHistory();
 const homeRecent=$('homeRecentAttempts');
 if(homeRecent)homeRecent.innerHTML=attempts.slice(0,3).map(x=>`<div class="between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span><b>${safe(x.subject)}</b> · ${safe(x.score)}/${safe(x.total_questions)}${x.points_earned?` · +${safe(x.points_earned)} pts`:''}</span><button class="secondary" onclick="reviewAttempt('${safe(x.id)}')">Review</button></div>`).join('')||'No completed examinations yet.';
 loadProgressAnalytics();
}
function setHistorySubjectFilter(sub){
 historySubjectFilter=sub||'All';
 document.querySelectorAll('#historySubjectFilters .kg-filter-btn').forEach(btn=>{
  const text=btn.textContent.trim();
  const match=(historySubjectFilter==='Mixed'&&text.startsWith('Mixed'))||text.toLowerCase()===historySubjectFilter.toLowerCase();
  btn.classList.toggle('active',match);
 });
 renderFilteredHistory();
}
function renderFilteredHistory(){
 const host=$('historyList');if(!host)return;
 const attempts=getLocalAttempts();
 const rows=window.KGStudy?window.KGStudy.filterRecordsBySubject(attempts,historySubjectFilter):attempts;
 host.innerHTML=rows.map(x=>`<div class="card section between"><div><b>${safe(x.subject)}${x.topic?' — '+safe(x.topic):''}</b><div class="small muted">Score: ${safe(x.score)} / ${safe(x.total_questions)} (${safe(x.accuracy??Math.round((x.score/Math.max(1,x.total_questions))*100))}%)${x.points_earned?` · +${safe(x.points_earned)} pts`:''}</div></div><button class="secondary" onclick="reviewAttempt('${safe(x.id)}')">Review</button></div>`).join('')||'<div class="record-empty">No examination attempts match this subject filter yet.</div>';
}
function studentPage(p,b){stopArcadeTimer();document.querySelectorAll('.studentpage').forEach(x=>x.classList.add('hidden'));document.querySelectorAll('#studentTabs button').forEach(x=>x.classList.remove('active'));if(b)b.classList.add('active');if(p==='profile'){profileScreenReturn='home';openMyProfile();return}const page=$('student-'+p);if(page)page.classList.remove('hidden');document.body.style.overflow='';if(p==='home')loadStudent();if(p==='progress')loadProgressAnalytics();if(p==='saved')loadSaved(savedViewMode||'bookmarks');if(p==='history')renderFilteredHistory();if(p==='vault')renderVaultScreen();if(p==='friends'){document.body.style.overflow='hidden';loadFriendsHub();}}
function openCommunityHub(){document.querySelectorAll('.studentpage').forEach(x=>x.classList.add('hidden'));$('student-friends').classList.remove('hidden');document.querySelectorAll('#studentTabs button').forEach((b,i)=>b.classList.toggle('active',i===2));document.body.style.overflow='hidden';loadFriendsHub()}
function closeFriendsScreen(){$('student-friends').classList.add('hidden');document.body.style.overflow='';$('student-compete').classList.remove('hidden');document.querySelectorAll('#studentTabs button').forEach((b,i)=>b.classList.toggle('active',i===2));}
async function loadProgressAnalytics(){
  const el=$('weaknessList');if(!el)return;
  const rows=getLocalAttempts();
  if(!rows.length){
   el.innerHTML='<div class="record-empty">No completed examinations yet. Your progress, study points, and topic insights will appear here after you submit an examination.</div>';
   const achievements=$('achievements');
   if(achievements)achievements.innerHTML=`<div class="card"><div class="kg-inline-icon">${getUiIcon('exam')} <b>0</b></div><div class="small muted">Completed examinations</div></div><div class="card"><div class="kg-inline-icon">${getUiIcon('target')} <b>0</b></div><div class="small muted">Perfect-score examinations</div></div><div class="card"><div class="kg-inline-icon">${getUiIcon('progress')} <b>0%</b></div><div class="small muted">Overall accuracy</div></div><div class="card"><div class="kg-inline-icon">${getUiIcon('learn')} <b>0</b></div><div class="small muted">Topics practised</div></div>`;
   return;
  }
  const analytics=window.KGStudy?window.KGStudy.computeProgressAnalytics(rows):null;
  if(!analytics||!analytics.totalExams){el.innerHTML='<div class="record-empty">No completed examinations yet.</div>';return}
  const metric=(label,value)=>`<div class="profile-stat"><span class="small muted">${label}</span><b>${value}</b></div>`;
  const subjectHtml=analytics.subjects.map(x=>{const pct=Math.round(x.score/x.total*100);return `<div class="social-section"><div class="between"><b>${safe(x.subject)}</b><b>${pct}%</b></div><div class="bar"><span style="width:${pct}%"></span></div><p class="small muted">${x.attempts} completed attempt(s) · ${x.score}/${x.total} correct</p></div>`}).join('');
  const topicHtml=analytics.topics.length?analytics.topics.map(x=>{const pct=Math.round(x.score/x.total*100);return `<div class="social-section"><div class="between"><b>${safe(x.subject)} — ${safe(x.topic)}</b><b>${pct}%</b></div><div class="bar"><span style="width:${pct}%"></span></div><p class="small muted">${x.attempts} attempt(s) · ${x.score}/${x.total} correct</p><p class="small">${pct<50?'Needs more practice':pct<75?'Keep practising to improve':'Good progress — keep revising'}</p></div>`}).join(''):'<div class="record-empty">Topic-level insights will appear after you complete Topic Practice exams.</div>';
  el.innerHTML=`<div class="profile-stat-grid">${metric('Study points',(analytics.totalPoints||0)+' pts')}${metric('Completed exams',analytics.totalExams)}${metric('Correct answers',analytics.totalScore+'/'+analytics.totalQuestions)}${metric('Overall accuracy',analytics.accuracy+'%')}</div><h3>Subject performance</h3>${subjectHtml}<h3>Topic insights</h3>${topicHtml}`;
  const achievements=$('achievements');
  if(achievements){achievements.innerHTML=`<div class="card"><div class="kg-inline-icon">${getUiIcon('exam')} <b>${analytics.totalExams}</b></div><div class="small muted">Completed examinations</div></div><div class="card"><div class="kg-inline-icon">${getUiIcon('target')} <b>${analytics.perfectExams}</b></div><div class="small muted">Perfect-score examinations</div></div><div class="card"><div class="kg-inline-icon">${getUiIcon('progress')} <b>${analytics.accuracy}%</b></div><div class="small muted">Overall accuracy</div></div><div class="card"><div class="kg-inline-icon">${getUiIcon('learn')} <b>${analytics.topics.length}</b></div><div class="small muted">Topics with recorded practice</div></div>`}
}
function syncDurationControl(){
 const preset=$('duration')?.value;const custom=$('customDuration');if(!custom)return;
 if(preset==='custom'){custom.focus();custom.select();}
 else if(Number(preset)>0){custom.value=preset;}
}
function handleCustomDurationInput(){
 const preset=$('duration'),custom=$('customDuration');if(!preset||!custom)return;
 const v=String(custom.value||'').trim();
 const match=[...preset.options].some(o=>o.value===v);
 preset.value=match?v:'custom';
}
function handleTimerModeChange(){
 const untimed=$('timerMode')?.value==='untimed';
 if($('customDuration'))$('customDuration').disabled=untimed;
 if($('duration'))$('duration').disabled=untimed;
}
function startExam(k){
 kind=k;$('setup').classList.add('hidden');$('topicBrowser').classList.add('hidden');
 if(k==='topic'){$('customTopicSelection').classList.add('hidden');$('generalSubjectFields').classList.add('hidden');$('subjectField').classList.remove('hidden');$('countField').classList.remove('hidden');$('singleTopicField').classList.remove('hidden');$('topicBrowser').classList.remove('hidden');topicBrowserMode='subjects';topicBrowserSubject='';topicFilterSubject='All';updateTopicFilterPills();loadAvailableTopics();return}
 $('setup').classList.remove('hidden');
 $('setupTitle').textContent=k==='general'?'General Examination':'Custom Examination';
 const isCustom=k==='custom',isGeneral=k==='general';
 $('singleTopicField').classList.add('hidden');$('subjectField').classList.toggle('hidden',isCustom||isGeneral);
 $('countField').classList.toggle('hidden',isCustom||isGeneral);
 $('customTopicSelection').classList.toggle('hidden',!isCustom);
 $('generalSubjectFields').classList.toggle('hidden',!isGeneral);
 $('topic').disabled=true;$('count').disabled=isCustom||isGeneral;
 if(isCustom){$('topic').value='';selectedCustomTopics=[];$('customTopicSummary').textContent='No topics selected.';loadAvailableTopics();}
 if(isGeneral){generalSubjectCounts={};renderGeneralSubjectOptions();loadAvailableTopics();}
}
function updateTopicFilterPills(){
 document.querySelectorAll('#topicSubjectFilters .kg-filter-btn').forEach(btn=>{
  const t=btn.textContent.trim().toLowerCase();
  const activeMatch=(topicFilterSubject==='All'&&t.startsWith('all'))||t===topicFilterSubject.toLowerCase();
  btn.classList.toggle('active',activeMatch);
 });
}
function filterTopicBrowserSubject(sub){
 topicFilterSubject=sub||'All';
 updateTopicFilterPills();
 if(topicFilterSubject==='All'){topicBrowserMode='subjects';topicBrowserSubject='';renderTopicBrowserSubjects();}
 else{openTopicBrowserSubject(topicFilterSubject);}
}
function openCustomTopicBrowser(){
 topicFilterSubject='All';updateTopicFilterPills();
 if(!availableTopics.length){loadAvailableTopics();return;}
 topicBrowserMode='subjects';topicBrowserSubject='';$('topicBrowser').classList.remove('hidden');renderTopicBrowserSubjects();
}
async function loadAvailableTopics(){
 if(topicBrowserLoading)return;topicBrowserLoading=true;
 $('topicBrowserSubjects').innerHTML='';$('topicBrowserList').innerHTML='<div class="record-empty">Loading approved topics…</div>';
 try{
  let loaded=[];
  if(sb){
   const {data,error}=await sb.rpc('get_available_topics');
   if(!error&&Array.isArray(data)&&data.length)loaded=data;
  }
  if(!loaded.length&&window.KGStudy)loaded=window.KGStudy.getLocalTopicList();
  availableTopics=loaded;
  if(kind==='custom'){$('customTopicSummary').textContent=customTopicSummary();if($('topicBrowser').classList.contains('hidden'))$('topicBrowserSubjects').innerHTML='';else if(topicBrowserMode==='subjects')renderTopicBrowserSubjects();else renderTopicBrowserTopics();}
  else if(kind==='general'){renderGeneralSubjectOptions();}
  else if(topicBrowserMode==='subjects')renderTopicBrowserSubjects();else renderTopicBrowserTopics();
 }catch(e){
  availableTopics=window.KGStudy?window.KGStudy.getLocalTopicList():[];
  if(kind==='general')renderGeneralSubjectOptions();
  else if(topicBrowserMode==='subjects')renderTopicBrowserSubjects();else renderTopicBrowserTopics();
 }
 finally{topicBrowserLoading=false}
}
function renderTopicBrowserSubjects(){
 topicBrowserMode='subjects';$('topicBrowserTitle').textContent=kind==='custom'?'Choose topics from any subject':'Browse by subject';$('topicBrowserHint').textContent=kind==='custom'?'Choose a subject, then tick as many approved topics as you want. You can return and choose topics from other subjects.':'Choose a subject or use the subject filter above to see available approved topics.';$('topicBrowserBack').textContent=kind==='custom'?'Done':'Close';$('topicBrowserSearchWrap').classList.add('hidden');$('topicBrowserList').innerHTML='';
 const visibleSubjects=topicFilterSubject==='All'?subjects:subjects.filter(s=>s===topicFilterSubject);
 $('topicBrowserSubjects').innerHTML=visibleSubjects.map(subject=>{const rows=availableTopics.filter(x=>String(x.subject||'').toLowerCase()===subject.toLowerCase());const topicCount=new Set(rows.map(x=>String(x.topic||'').trim()).filter(Boolean)).size;const questionCount=rows.reduce((n,x)=>n+(Number(x.question_count)||0),0);return `<button class="topic-subject-card" onclick="openTopicBrowserSubject(${safe(JSON.stringify(subject))})"><strong>${safe(subject)}</strong><span>${topicCount} topics · ${questionCount} approved questions</span></button>`}).join('');
}
function openTopicBrowserSubject(subject){
 topicFilterSubject=subject;updateTopicFilterPills();
 topicBrowserSubject=subject;topicBrowserMode='topics';$('topicBrowserSearch').value='';$('topicBrowserSubjects').innerHTML='';$('topicBrowserTitle').textContent=subject+' topics';$('topicBrowserHint').textContent=kind==='custom'?'Select or deselect topics. Your selections are kept when you switch subjects.':'Choose a topic to continue to exam setup.';$('topicBrowserBack').textContent='Back to subjects';$('topicBrowserSearchWrap').classList.remove('hidden');renderTopicBrowserTopics();
}
function renderTopicBrowserTopics(){
 if(topicBrowserMode!=='topics')return;
 const query=norm($('topicBrowserSearch').value),byTopic=new Map();
 availableTopics.filter(x=>String(x.subject||'').toLowerCase()===topicBrowserSubject.toLowerCase()).forEach(x=>{const topic=String(x.topic||'').trim();if(!topic)return;const key=topic.toLowerCase(),old=byTopic.get(key);if(!old)byTopic.set(key,{topic,subject:topicBrowserSubject,question_count:Number(x.question_count)||0});else old.question_count+=Number(x.question_count)||0;});
 const rows=[...byTopic.values()].filter(x=>{const key=norm(x.topic),aliases=topicAliases[key]||[];return !query||key.includes(query)||aliases.some(alias=>norm(alias).includes(query));}).sort((a,b)=>a.topic.localeCompare(b.topic));
 if(!rows.length){$('topicBrowserList').innerHTML='<div class="record-empty">'+(query?'No matching topics found. Try another search.':'No approved topics are available for this subject yet.')+'</div>';return}
 $('topicBrowserList').innerHTML=rows.map(x=>{if(kind==='custom'){const checked=selectedCustomTopics.some(t=>t.subject.toLowerCase()===x.subject.toLowerCase()&&t.topic.toLowerCase()===x.topic.toLowerCase());return `<label class="qopt"><input type="checkbox" ${checked?'checked':''} onchange="toggleCustomTopic(${safe(JSON.stringify(x.subject))},${safe(JSON.stringify(x.topic))})"> <strong>${safe(x.topic)}</strong> <span class="small muted">(${x.question_count} approved questions)</span></label>`;}return `<div class="topic-browser-item"><div><strong>${safe(x.topic)}</strong><small>${x.question_count} approved questions</small></div><button onclick="selectBrowserTopic(${safe(JSON.stringify(String(x.topic||'')))})">Choose</button></div>`;}).join('');
}
function customTopicSummary(){if(!selectedCustomTopics.length)return 'No topics selected.';const total=selectedCustomTopics.reduce((sum,sel)=>{const row=availableTopics.find(x=>String(x.subject||'').trim().toLowerCase()===sel.subject.toLowerCase()&&String(x.topic||'').trim().toLowerCase()===sel.topic.toLowerCase());return sum+(Number(row?.question_count)||0)},0);return 'Selected '+selectedCustomTopics.length+' topics across '+new Set(selectedCustomTopics.map(x=>x.subject)).size+' subjects · '+total+' approved questions will be included.';}
function toggleCustomTopic(subject,topic){subject=String(subject||'').trim();topic=String(topic||'').trim();if(!subject||!topic)return;const i=selectedCustomTopics.findIndex(x=>x.subject.toLowerCase()===subject.toLowerCase()&&x.topic.toLowerCase()===topic.toLowerCase());if(i>=0)selectedCustomTopics.splice(i,1);else selectedCustomTopics.push({subject,topic});$('customTopicSummary').textContent=customTopicSummary();}
function getGeneralSubjectAvailable(subject){return availableTopics.filter(x=>String(x.subject||'').trim().toLowerCase()===subject.toLowerCase()).reduce((n,x)=>n+(Number(x.question_count)||0),0)}
function renderGeneralSubjectOptions(){
 const host=$('generalSubjectOptions');if(!host)return;
 host.innerHTML=subjects.map(subject=>{const available=getGeneralSubjectAvailable(subject),checked=Object.prototype.hasOwnProperty.call(generalSubjectCounts,subject);const count=checked?generalSubjectCounts[subject]:20;return `<div class="card"><label class="qopt"><input type="checkbox" ${checked?'checked':''} onchange="toggleGeneralSubject(${safe(JSON.stringify(subject))},this.checked)"> <strong>${safe(subject)}</strong></label><p class="small muted">${available} approved questions across available topics</p><label>Questions from ${safe(subject)}</label><input type="number" min="1" max="500" value="${count}" ${checked?'':'disabled'} onchange="setGeneralSubjectCount(${safe(JSON.stringify(subject))},this.value)"></div>`}).join('');
 updateGeneralSummary();
}
function toggleGeneralSubject(subject,checked){if(checked){if(!Object.prototype.hasOwnProperty.call(generalSubjectCounts,subject))generalSubjectCounts[subject]=20;}else delete generalSubjectCounts[subject];renderGeneralSubjectOptions();}
function setGeneralSubjectCount(subject,value){const n=Number(value);if(!Number.isInteger(n)||n<1||n>500){showToast('Choose a whole number from 1 to 500 for '+subject+'.');renderGeneralSubjectOptions();return;}if(Object.prototype.hasOwnProperty.call(generalSubjectCounts,subject)){generalSubjectCounts[subject]=n;updateGeneralSummary();}}
function selectAllGeneralSubjects(checked){if(checked)subjects.forEach(subject=>{if(!Object.prototype.hasOwnProperty.call(generalSubjectCounts,subject))generalSubjectCounts[subject]=20;});else generalSubjectCounts={};renderGeneralSubjectOptions();}
function updateGeneralSummary(){const entries=Object.entries(generalSubjectCounts);if(!entries.length){$('generalSummary').textContent='No subjects selected.';return;}const total=entries.reduce((n,[,count])=>n+Number(count||0),0);$('generalSummary').textContent=entries.map(([subject,count])=>subject+': '+count).join(' · ')+' | Total: '+total+' questions';}
function getGeneralSelection(){return Object.entries(generalSubjectCounts).map(([subject,question_count])=>({subject,question_count:Number(question_count)}));}
function handleExamSubjectChange(){}
function cancelExamSetup(){$('setup').classList.add('hidden');$('customTopicSelection').classList.add('hidden');$('generalSubjectFields').classList.add('hidden');$('singleTopicField').classList.remove('hidden');$('topicBrowser').classList.add('hidden');selectedCustomTopics=[];generalSubjectCounts={};}
function selectBrowserTopic(topic){
 if(!topic)return;$('subject').value=topicBrowserSubject;$('topic').value=topic;$('count').value='20';$('topic').disabled=false;$('count').disabled=false;kind='topic';$('topicBrowser').classList.add('hidden');$('setupTitle').textContent='Topic Practice — '+topic;$('setup').classList.remove('hidden');
}
function topicBrowserBack(){
 if(topicBrowserMode==='topics'){topicFilterSubject='All';updateTopicFilterPills();topicBrowserMode='subjects';topicBrowserSubject='';$('topicBrowserSearch').value='';renderTopicBrowserSubjects();return}
 $('topicBrowser').classList.add('hidden');
}
async function beginExam(){
 if(!window.KGStudy)return showToast('Practice engine is still loading. Please try again.');
 if(active)return showToast('An examination is already in progress.');
 const topic=$('topic').value.trim();
 const selectedTopics=kind==='custom'?selectedCustomTopics.map(x=>x.subject+'::'+x.topic):[];
 const generalSelection=kind==='general'?getGeneralSelection():[];
 if(kind==='topic'&&!topic)return showToast('Choose a topic before starting.');
 if(kind==='custom'&&!selectedTopics.length)return showToast('Select at least one approved topic for your Custom Examination.');
 if(kind==='general'&&!generalSelection.length)return showToast('Select at least one subject for your General Examination.');
 for(const item of generalSelection){const available=getGeneralSubjectAvailable(item.subject);if(available>0&&item.question_count>available)return showToast(item.subject+' has only '+available+' approved questions, but you requested '+item.question_count+'.');}
 const requestedCustomCount=kind==='custom'?Math.min(40,Math.max(selectedTopics.length*2,selectedCustomTopics.reduce((sum,sel)=>{const row=availableTopics.find(x=>String(x.subject||'').trim().toLowerCase()===sel.subject.toLowerCase()&&String(x.topic||'').trim().toLowerCase()===sel.topic.toLowerCase());return sum+(Number(row?.question_count)||0)},0))):0;
 examTimerMode=$('timerMode')?.value==='untimed'?'untimed':'countdown';
 examShuffle=$('shuffleQuestions')?$('shuffleQuestions').checked:true;
 examInstantFeedback=$('instantFeedback')?$('instantFeedback').checked:false;
 const customVal=Number($('customDuration')?.value||$('duration')?.value||15);
 if(examTimerMode==='countdown'&&(!Number.isFinite(customVal)||customVal<1||customVal>180))return showToast('Choose a valid custom timer between 1 and 180 minutes.');
 const btn=document.querySelector('#setup button[onclick="beginExam()"]');if(btn)btn.disabled=true;
 try{
  const seed=examShuffle?('exam-'+Date.now()):'ordered-seed';
  if(kind==='general'){
   qs=window.KGStudy.buildGeneralExamQuestions(generalSelection,seed);
  }else if(kind==='topic'){
   qs=window.KGStudy.buildTopicExamQuestions({subject:$('subject').value,topic,count:Number($('count').value)},seed);
  }else{
   qs=window.KGStudy.buildCustomExamQuestions(selectedTopics,requestedCustomCount,seed);
  }
  attemptId='local-'+Date.now();
  if(!Array.isArray(qs)||!qs.length)throw new Error('There are not enough questions for this examination.');
  answers={};examEliminated={};focusedExamQIdx=0;examToolsOpen=false;weakestDrillBonusEligible=false;examPaused=false;elapsedSeconds=0;examSubjectFilter='All';
  currentExamDurationSec=examTimerMode==='countdown'?Math.round(customVal*60):0;
  left=currentExamDurationSec;
  $('setup').classList.add('hidden');active=true;submitInFlight=false;
  renderExam();openExamView();saveLocalBackup();await saveExamProgress();startExamClock();tick();addEventListener('beforeunload',beforeUnload);
 }catch(e){showToast('Could not start examination: '+e.message)}finally{if(btn)btn.disabled=false}
}
function openExamView(){
 $('setup').classList.add('hidden');
 $('studentTabs').classList.add('hidden');
 $('examArea').classList.remove('hidden');
 $('examArea').classList.add('exam-fullscreen');
 $('examArea').scrollTop=0;
 if(location.hash!=='#exam')history.pushState({exam:true},'',location.pathname+location.search+'#exam');
}
function closeExamView(){
 if(active){showToast('Your examination is still in progress. Use Exit exam if you want to leave.');return;}
 $('examArea').classList.add('hidden');
 $('examArea').classList.remove('exam-fullscreen');
 $('setup').classList.add('hidden');
 $('dailyArea').classList.add('hidden');
 document.querySelectorAll('#studentApp .studentpage').forEach(x=>x.classList.add('hidden'));
 $('student-learn').classList.remove('hidden');
 $('studentTabs').classList.remove('hidden');
 $('studentTabs').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===1));
 if(location.hash==='#exam')history.replaceState({},'',location.pathname+location.search);
 loadStudent();
}
function toggleExamPause(){
 if(!active)return;
 examPaused=!examPaused;
 const btn=$('pauseExamBtn');
 if(btn){btn.innerHTML=getUiIcon(examPaused?'play':'pause','kg-icon-sm')+(examPaused?' Resume timer':' Pause timer');}
 const body=$('examQuestionsContainer');
 if(body)body.style.opacity=examPaused?'0.25':'1';
 if($('pauseBanner'))$('pauseBanner').classList.toggle('hidden',!examPaused);
}
function filterExamBySubject(sub){
 examSubjectFilter=sub||'All';
 renderExam();
}
function jumpToExamQuestion(i){
 focusedExamQIdx=i;
 const el=document.getElementById('exam-q-'+i);
 if(el)el.scrollIntoView({behavior:'smooth',block:'center'});
}
function focusExamQuestion(i){focusedExamQIdx=i}
function useFiftyFiftyExam(){
 if(!active||!qs.length)return;
 const v=getVault();
 if((v.powerups?.fifty_fifty||0)<=0)return showToast('No 50/50 boosts remaining. Unlock more in the Rewards Vault!');
 let targetIdx=focusedExamQIdx;
 if(!qs[targetIdx]||examEliminated[targetIdx]){
  const firstOpen=qs.findIndex((q,idx)=>(examSubjectFilter==='All'||q.subject===examSubjectFilter)&&!examEliminated[idx]&&!answers[idx]);
  targetIdx=firstOpen>=0?firstOpen:qs.findIndex((_,idx)=>!examEliminated[idx]);
 }
 if(targetIdx<0||!qs[targetIdx])return showToast('All questions already have 50/50 applied.');
 const q=qs[targetIdx];
 const correct=String(q.correct_answer||'').toUpperCase();
 const wrongs=['A','B','C','D'].filter(l=>l!==correct&&l!==answers[targetIdx]);
 examEliminated[targetIdx]=wrongs.slice(0,2);
 v.powerups.fifty_fifty=Math.max(0,(v.powerups.fifty_fifty||0)-1);
 saveVault(v);
 if(window.KGSound)window.KGSound.playSound('unlock');
 renderExam();
 jumpToExamQuestion(targetIdx);
 showToast('50/50 applied to Question '+(targetIdx+1)+'. Two incorrect options removed.');
}
function useTimeFreezeExam(){
 if(!active)return;
 if(examTimerMode!=='countdown')return showToast('Time Freeze works in timed countdown exams.');
 const v=getVault();
 if((v.powerups?.time_freeze||0)<=0)return showToast('No Time Freeze boosts left. Unlock more in the Rewards Vault!');
 v.powerups.time_freeze=Math.max(0,(v.powerups.time_freeze||0)-1);
 saveVault(v);
 left+=120;
 currentExamDurationSec+=120;
 if(window.KGSound)window.KGSound.playSound('claim');
 renderExam();
 showToast('Time Freeze activated! +2 minutes added.');
}
function toggleExamTools(){examToolsOpen=!examToolsOpen;renderExam()}
function setExamToolTab(tab){examToolTab=tab==='formula'?'formula':'calc';renderExam()}
function calcPress(ch){
 if(ch==='C'){calcExpr='0'}
 else if(ch==='DEL'){calcExpr=calcExpr.length>1?calcExpr.slice(0,-1):'0'}
 else if(ch==='SQRT'){
  const cur=window.KGVault?Number(window.KGVault.evaluateExpressionSafe(calcExpr)):NaN;
  calcExpr=Number.isFinite(cur)&&cur>=0?String(Math.round(Math.sqrt(cur)*1e8)/1e8):'Error';
 }else if(ch==='SQ'){
  const cur=window.KGVault?Number(window.KGVault.evaluateExpressionSafe(calcExpr)):NaN;
  calcExpr=Number.isFinite(cur)?String(Math.round((cur*cur)*1e8)/1e8):'Error';
 }else if(ch==='='){
  calcExpr=window.KGVault?window.KGVault.evaluateExpressionSafe(calcExpr):calcExpr;
  if(window.KGSound)window.KGSound.playSound('click');
 }else{
  calcExpr=(calcExpr==='0'||calcExpr==='Error')&&!/[+\-*/%()]/.test(ch)?ch:(calcExpr==='Error'?ch:calcExpr+ch);
 }
 const disp=$('examCalcDisplay');
 if(disp)disp.textContent=calcExpr;
}
function renderUtilityDrawerHtml(){
 if(!examToolsOpen)return '';
 const body=examToolTab==='formula'
  ?renderFormulaSheetContent()
  :`<div id="examCalcDisplay" class="kg-calc-display">${safe(calcExpr)}</div><div class="kg-calc-grid"><button type="button" class="kg-calc-btn op" onclick="calcPress('C')">C</button><button type="button" class="kg-calc-btn op" onclick="calcPress('DEL')">⌫</button><button type="button" class="kg-calc-btn op" onclick="calcPress('(')">(</button><button type="button" class="kg-calc-btn op" onclick="calcPress(')')">)</button><button type="button" class="kg-calc-btn" onclick="calcPress('7')">7</button><button type="button" class="kg-calc-btn" onclick="calcPress('8')">8</button><button type="button" class="kg-calc-btn" onclick="calcPress('9')">9</button><button type="button" class="kg-calc-btn op" onclick="calcPress('÷')">÷</button><button type="button" class="kg-calc-btn" onclick="calcPress('4')">4</button><button type="button" class="kg-calc-btn" onclick="calcPress('5')">5</button><button type="button" class="kg-calc-btn" onclick="calcPress('6')">6</button><button type="button" class="kg-calc-btn op" onclick="calcPress('×')">×</button><button type="button" class="kg-calc-btn" onclick="calcPress('1')">1</button><button type="button" class="kg-calc-btn" onclick="calcPress('2')">2</button><button type="button" class="kg-calc-btn" onclick="calcPress('3')">3</button><button type="button" class="kg-calc-btn op" onclick="calcPress('-')">−</button><button type="button" class="kg-calc-btn" onclick="calcPress('0')">0</button><button type="button" class="kg-calc-btn" onclick="calcPress('.')">.</button><button type="button" class="kg-calc-btn op" onclick="calcPress('%')">%</button><button type="button" class="kg-calc-btn op" onclick="calcPress('+')">+</button><button type="button" class="kg-calc-btn op" onclick="calcPress('SQRT')">√x</button><button type="button" class="kg-calc-btn op" onclick="calcPress('SQ')">x²</button><button type="button" class="kg-calc-btn op" onclick="calcPress('π')">π</button><button type="button" class="kg-calc-btn eq" onclick="calcPress('=')">=</button></div>`;
 return `<div id="examUtilityDrawer" class="kg-util-drawer"><div class="between" style="margin-bottom:10px"><div class="row"><button type="button" class="kg-filter-btn ${examToolTab==='calc'?'active':''}" onclick="setExamToolTab('calc')">Calculator</button><button type="button" class="kg-filter-btn ${examToolTab==='formula'?'active':''}" onclick="setExamToolTab('formula')">Formula Sheet</button></div><button type="button" class="secondary" onclick="toggleExamTools()">Close</button></div>${body}</div>`;
}
function renderFormulaSheetContent(){
 const list=window.KGVault?window.KGVault.FORMULA_SHEET:[];
 return list.map(g=>`<div class="kg-formula-group"><h4 style="margin:6px 0">${safe(g.subject)}</h4>${g.items.map(it=>`<div class="kg-formula-row"><b>${safe(it.name)}</b><span>${safe(it.expr)}</span></div>`).join('')}</div>`).join('');
}
function openFormulaModal(){
 const body=$('formulaModalBody');
 if(body)body.innerHTML=renderFormulaSheetContent();
 $('formulaModal')?.classList.remove('hidden');
}
function renderInstantHint(i){
 if(!examInstantFeedback||!answers[i])return '';
 const q=qs[i];const correct=String(q?.correct_answer||'').toUpperCase();
 const ok=answers[i]===correct;
 return `<div class="kg-instant-hint ${ok?'ok':'bad'}"><b>${ok?'Correct!':'Incorrect — Correct answer: '+safe(correct)}</b><div class="small">${safe(q.explanation||'')}</div></div>`;
}
function renderExam(){
 let examTitle=kind==='daily'?'Daily Challenge':kind==='general'?'General Examination — Mixed Subjects':kind==='custom'?'Custom Examination — Mixed Subjects':kind==='saved_drill'?'Saved Questions Drill':safe($('subject').value)+' examination';
 const examSubs=[...new Set(qs.map(q=>String(q.subject||'').trim()).filter(Boolean))];
 const bmSet=new Set(getLocalBookmarks().map(b=>b.question_text));
 const v=getVault();
 const pu50=v.powerups?.fifty_fifty||0,puFreeze=v.powerups?.time_freeze||0;
 let h=`<div class="exam-inner"><div class="kg-exam-toolbar"><div class="between"><div><h2 style="margin:0">${examTitle}</h2><p class="small muted" style="margin:2px 0 0">${Object.keys(answers).length} of ${qs.length} answered${examInstantFeedback?' · Instant check on':''}</p></div><div class="kg-exam-clock-wrap"><span id="clockBadge" class="kg-clock-badge">${getUiIcon('clock','kg-icon-sm')}<b id="clock"></b></span>${kind!=='daily'?`<button id="pauseExamBtn" type="button" class="secondary kg-inline-icon" onclick="toggleExamPause()">${getUiIcon(examPaused?'play':'pause','kg-icon-sm')}${examPaused?' Resume timer':' Pause timer'}</button>`:''}<button id="examFiftyBtn" type="button" class="secondary kg-inline-icon" onclick="useFiftyFiftyExam()" title="Use 50/50 on focused question">${getUiIcon('zap','kg-icon-sm')} 50/50 (${pu50})</button>${examTimerMode==='countdown'?`<button id="examFreezeBtn" type="button" class="secondary kg-inline-icon" onclick="useTimeFreezeExam()" title="Add +2 minutes">${getUiIcon('clock','kg-icon-sm')} +2m (${puFreeze})</button>`:''}<button id="examToolsBtn" type="button" class="secondary kg-inline-icon" onclick="toggleExamTools()">${getUiIcon('calculator','kg-icon-sm')} Tools</button></div></div>`;
 if(examSubs.length>1){
  h+=`<div class="kg-filter-bar" role="group" aria-label="Filter live exam questions by subject"><button type="button" class="kg-filter-btn ${examSubjectFilter==='All'?'active':''}" onclick="filterExamBySubject('All')">All (${qs.length})</button>`;
  examSubs.forEach(s=>{const cnt=qs.filter(q=>q.subject===s).length;h+=`<button type="button" class="kg-filter-btn ${examSubjectFilter===s?'active':''}" onclick="filterExamBySubject(${safe(JSON.stringify(s))})">${safe(s)} (${cnt})</button>`;});
  h+='</div>';
 }
 h+=`<div class="kg-qnav-grid">`+qs.map((q,i)=>{
  if(examSubjectFilter!=='All'&&q.subject!==examSubjectFilter)return '';
  return `<button type="button" class="kg-qnav-btn ${answers[i]?'answered':''} ${bmSet.has(q.question_text)?'bookmarked':''}" onclick="jumpToExamQuestion(${i})" aria-label="Jump to question ${i+1}">${i+1}</button>`;
 }).join('')+`</div>`+renderUtilityDrawerHtml()+`</div>`;
 h+=`<div id="pauseBanner" class="notice ${examPaused?'':'hidden'}">Timer paused. Click Resume timer to continue.</div><div id="examQuestionsContainer" style="opacity:${examPaused?'0.25':'1'}">`;
 qs.forEach((q,i)=>{
  if(examSubjectFilter!=='All'&&q.subject!==examSubjectFilter)return;
  const savedFlag=bmSet.has(q.question_text);
  const elim=examEliminated[i]||[];
  h+=`<div id="exam-q-${i}" class="card section" onclick="focusExamQuestion(${i})"><div class="between"><b>${i+1}. ${safe(q.question_text||q.question)}</b><div class="row"><span class="pill">${safe(q.subject||'Practice')}</span><button type="button" class="secondary kg-inline-icon" onclick="bookmark(${i})">${getUiIcon('bookmark','kg-icon-sm')}${savedFlag?' Saved':' Save'}</button> <button type="button" class="secondary" onclick="reportQuestion(${i})">Report</button></div></div>`;
  ['A','B','C','D'].forEach(a=>{
   const isElim=elim.includes(a);
   h+=`<label class="qopt ${isElim?'kg-option-eliminated':''}"><input type="radio" name="q${i}" ${answers[i]===a?'checked':''} ${isElim?'disabled':''} onchange="setAnswer(${i},'${a}')"> <span><b>${a}.</b> ${safe(q['option_'+a.toLowerCase()]??q[a]??'')}</span></label>`;
  });
  h+=`<div id="instant-hint-${i}">${renderInstantHint(i)}</div></div>`;
 });
 h+=`</div><div class="row section"><button id="submitExamBtn" class="good" onclick="submitExam()">Submit examination</button> <button class="secondary" onclick="requestExit()">Exit exam</button></div><p id="saveState" class="status-line">Answers are saved automatically on this device.</p></div>`;
 $('examArea').innerHTML=h;$('examArea').classList.add('exam-fullscreen');$('examArea').classList.remove('hidden');tick();
}
function setAnswer(i,a){
 focusedExamQIdx=i;
 answers[i]=a;saveLocalBackup();
 if(examInstantFeedback&&window.KGSound){
  const ok=String(qs[i]?.correct_answer||'').toUpperCase()===a;
  window.KGSound.playSound(ok?'correct':'wrong');
 }
 if($('instant-hint-'+i))$('instant-hint-'+i).innerHTML=renderInstantHint(i);
 const navBtns=document.querySelectorAll('.kg-qnav-btn');
 if(navBtns&&examSubjectFilter==='All'&&navBtns[i])navBtns[i].classList.add('answered');
 if($('saveState'))$('saveState').textContent='Saving answer…';
 if(autosaveTimer)clearTimeout(autosaveTimer);autosaveTimer=setTimeout(saveExamProgress,400);
}
function saveLocalBackup(){if(!attemptId)return;try{localStorage.setItem('kg_exam_backup_'+attemptId,JSON.stringify({attemptId,answers,updatedAt:Date.now()}))}catch(e){}}
async function saveExamProgress(){
 if(!attemptId||!active)return;
 saveLocalBackup();
 if($('saveState'))$('saveState').textContent='Answers saved on this device.';
}
function startExamClock(){
 if(timer)clearInterval(timer);
 if(examTimerMode==='countdown'&&left<=0){tick();submitExam(true);return}
 timer=setInterval(()=>{
  if(examPaused)return;
  elapsedSeconds+=1;
  if(examTimerMode==='untimed'){tick();if(elapsedSeconds%15===0)saveExamProgress();return;}
  left=Math.max(0,left-1);tick();
  if(left>0&&left%15===0)saveExamProgress();
  if(left<=0){clearInterval(timer);timer=null;submitExam(true)}
 },1000);
}
function tick(){
 const clk=$('clock');const badge=$('clockBadge');if(!clk)return;
 if(examTimerMode==='untimed'){
  clk.textContent='Study '+Math.floor(elapsedSeconds/60)+':'+String(elapsedSeconds%60).padStart(2,'0');
  if(badge)badge.classList.remove('urgent');
  return;
 }
 clk.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 if(badge)badge.classList.toggle('urgent',left>0&&left<=60);
}
function beforeUnload(e){if(active){e.preventDefault();e.returnValue='Examination in progress.'}}
function requestExit(){$('exitModal').classList.remove('hidden')}function continueExam(){$('exitModal').classList.add('hidden')}
async function confirmExit(){if(!active)return;$('exitModal').classList.add('hidden');finishLocalExam();showToast('Examination exited.')}
function finishLocalExam(){active=false;examPaused=false;examEliminated={};examToolsOpen=false;focusedExamQIdx=0;weakestDrillBonusEligible=false;clearInterval(timer);timer=null;if(autosaveTimer)clearTimeout(autosaveTimer);removeEventListener('beforeunload',beforeUnload);$('examArea').classList.add('hidden');$('examArea').classList.remove('exam-fullscreen');$('studentTabs').classList.remove('hidden');history.replaceState({},'',location.pathname+location.search);}
window.onpopstate=()=>{
 if(active){history.pushState({exam:true},'','#exam');requestExit();return;}
 if($('examArea')&&!$('examArea').classList.contains('hidden')){closeExamView();}
 route();
};
function renderQuestionReview(q,i){const selected=String(q.selected_answer??q.student_answer??'').toUpperCase();const correct=String(q.correct_answer??'').toUpperCase();const options=['A','B','C','D'].map(letter=>{const value=q['option_'+letter.toLowerCase()]??q['option'+letter]??q[letter]??'';let note='';if(letter===correct&&letter===selected)note=' — Your answer · Correct';else if(letter===correct)note=' — Correct answer';else if(letter===selected)note=' — Your answer';return `<div class="qopt"><b>${letter}.</b> ${safe(value)}<b>${safe(note)}</b></div>`}).join('');return `<div class="section card"><b>${i+1}. ${safe(q.question_text??q.question??'Question unavailable')}</b>${options}<p><b>Your answer:</b> ${safe(selected||'Not answered')}</p><p><b>Correct answer:</b> ${safe(correct||'Unavailable')}</p><p><b>Explanation:</b> ${safe(q.explanation||'Explanation pending.')}</p></div>`}
function buildConfettiMarkup(){
 const colors=['#f0d58d','#1769aa','#62e6a2','#ffffff','#e9a92a'];
 let out='<div class="kg-confetti-layer" aria-hidden="true">';
 for(let i=0;i<24;i++){
  const angle=(i/24)*Math.PI*2;const dist=90+(i%4)*48;
  const tx=Math.round(Math.cos(angle)*dist)+'px';
  const ty=Math.round(Math.sin(angle)*dist*0.75)+'px';
  const rot=((i%2===0?1:-1)*(180+i*27))+'deg';
  const delay=((i%6)*0.05)+'s';
  out+=`<span class="kg-confetti-piece" style="background:${colors[i%colors.length]};--tx:${tx};--ty:${ty};--rot:${rot};--delay:${delay}"></span>`;
 }
 return out+'</div>';
}
function animatePointsCounter(el,target){
 if(!el)return;
 const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced||target<=0){el.textContent='+'+target+' pts';return;}
 const start=performance.now(),dur=800;
 function frame(now){
  const t=Math.min(1,(now-start)/dur);
  const eased=1-Math.pow(1-t,3);
  el.textContent='+'+Math.round(target*eased)+' pts';
  if(t<1)requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
async function submitExam(auto=false){
 if(!active||submitInFlight)return;
 if(!window.KGStudy||!Array.isArray(qs)||!qs.length){showToast('Unable to grade this examination.');return;}
 submitInFlight=true;const btn=$('submitExamBtn');if(btn)btn.disabled=true;
 try{
  if(autosaveTimer){clearTimeout(autosaveTimer);autosaveTimer=null}
  const graded=window.KGStudy.gradeExamAttempt(qs,answers);
  const prevAttempts=getLocalAttempts();
  const prevAnalytics=window.KGStudy.computeProgressAnalytics(prevAttempts);
  const vBefore=getVault();
  const prevWallet=window.KGVault?window.KGVault.computePointsWallet(prevAnalytics.totalPoints,vBefore):{lifetimeEarned:prevAnalytics.totalPoints};
  const prevRank=window.KGVault?window.KGVault.computeScholarRank(prevWallet.lifetimeEarned):{level:1,title:'Fresh Candidate'};
  const streak=window.KGStudy.computeStudyStreak([{submitted_at:new Date().toISOString()},...prevAttempts]);
  const pts=window.KGStudy.calculateExamPoints({score:graded.score,total:graded.total,streak,examType:kind,timeLeftSeconds:examTimerMode==='countdown'?left:0,durationSeconds:currentExamDurationSec});
  const weakBonus=weakestDrillBonusEligible?50:0;
  weakestDrillBonusEligible=false;
  if(weakBonus>0){
   const v=getVault();v.bonusEarned=(Number(v.bonusEarned)||0)+weakBonus;saveVault(v);
  }
  const subjectLabel=kind==='daily'?'Daily Challenge':kind==='general'?'General Examination':kind==='custom'?'Custom Practice':kind==='saved_drill'?'Saved Drill':($('subject').value||'Practice');
  const topicLabel=kind==='topic'?($('topic').value.trim()||''):'';
  const entry={id:attemptId||('local-'+Date.now()),subject:subjectLabel,topic:topicLabel,exam_type:kind,score:graded.score,total_questions:graded.total,accuracy:graded.accuracy,points_earned:pts.totalPoints,points_breakdown:pts,duration_seconds:elapsedSeconds,submitted_at:new Date().toISOString(),review:graded.review};
  saveLocalAttempt(entry);
  const newRank=window.KGVault?window.KGVault.computeScholarRank(prevWallet.lifetimeEarned+pts.totalPoints+weakBonus):prevRank;
  const rankedUp=newRank.level>prevRank.level;
  const wrongRows=getLocalWrong();
  const wrongMap=new Map(wrongRows.map(x=>[x.question_text,x]));
  for(const item of graded.review){if(!item.is_correct)wrongMap.set(item.question_text,{id:item.id,subject:item.subject,topic:item.topic,question_text:item.question_text,explanation:item.explanation})}
  writeLocalJson(KG_WRONG_KEY,[...wrongMap.values()].slice(0,100));
  if(kind==='daily'){
   const dailyMap=getLocalDailyMap();
   const elapsed=Math.max(1,900-left);
   dailyMap[todayDateKey()]={score:graded.score,total:graded.total,percentage:graded.accuracy,time_taken_seconds:elapsed,points_earned:pts.totalPoints,username:profile?.username||'student',submitted_at:entry.submitted_at,attempt_id:entry.id};
   writeLocalJson(KG_DAILY_KEY,dailyMap);
  }
  active=false;examPaused=false;examEliminated={};examToolsOpen=false;focusedExamQIdx=0;submitInFlight=false;clearInterval(timer);timer=null;if(autosaveTimer)clearTimeout(autosaveTimer);removeEventListener('beforeunload',beforeUnload);if(attemptId)localStorage.removeItem('kg_exam_backup_'+attemptId);
  const review=graded.review,pct=Math.round((graded.score/Math.max(1,graded.total))*100),circ=276.46,offset=Math.round((circ*(1-pct/100))*100)/100;
  const totalEarnedThisRun=pts.totalPoints+weakBonus;
  const perfectCrest=pts.isPerfect&&window.KGIcons?`<div class="kg-perfect-crest-wrap">${window.KGIcons.renderPerfectCelebrationGraphic()}</div>`:'';
  const heroHtml=`<div class="kg-result-hero ${pts.isPerfect?'perfect':''}">${pts.isPerfect?buildConfettiMarkup():''}<div class="between"><div>${pts.isPerfect?`<span class="kg-perfect-badge">${getUiIcon('sparkles','kg-icon-sm')} PERFECT SCORE BONUS +${pts.perfectBonus} PTS</span>`:''}${rankedUp?`<div class="pill" style="background:#f0d58d;color:#102a43;margin-bottom:6px">RANK UP: ${safe(newRank.title)} (${safe(newRank.badge)})</div>`:''}<h2 style="margin:0">${pts.isPerfect?'Flawless Mastery!':'Examination Complete'}</h2><p class="small" style="color:#dce8f8;margin:4px 0 0">${pts.isPerfect?'Every single question answered accurately. Bonus study points awarded!':'Your answers have been graded and saved on this device.'}</p></div><button class="secondary" onclick="closeExamView()">Return to dashboard</button></div>${perfectCrest}<div class="kg-score-ring-wrap"><svg class="kg-score-ring" viewBox="0 0 100 100"><circle class="kg-score-ring-bg" cx="50" cy="50" r="44"/><circle class="kg-score-ring-fg" cx="50" cy="50" r="44" stroke-dasharray="${circ}" stroke-dashoffset="${circ}" id="kgScoreRingFg"/></svg><div><div class="metric" style="color:#f0d58d">${safe(graded.score)} / ${safe(graded.total)}</div><div class="small" style="color:#dce8f8">${pct}% accuracy · ${formatSeconds(elapsedSeconds)}</div></div></div><div class="kg-points-panel"><div class="kg-points-row"><span>Base points (${graded.score} × 10)</span><b>+${pts.basePoints} pts</b></div>${pts.perfectBonus?`<div class="kg-points-row" style="color:#f0d58d;font-weight:700"><span>Perfect score mastery bonus</span><b>+${pts.perfectBonus} pts</b></div>`:''}${weakBonus?`<div class="kg-points-row" style="color:#62e6a2;font-weight:700"><span>Weak topic recovery bonus</span><b>+${weakBonus} pts</b></div>`:''}${pts.streakBonus?`<div class="kg-points-row"><span>Study streak bonus</span><b>+${pts.streakBonus} pts</b></div>`:''}${pts.speedBonus?`<div class="kg-points-row"><span>Speed completion bonus</span><b>+${pts.speedBonus} pts</b></div>`:''}<div class="kg-points-total"><span>Total study points earned</span><b id="kgAnimatedPoints">+0 pts</b></div></div></div>`;
  $('examArea').innerHTML='<div class="exam-inner">'+heroHtml+(auto?'<p class="notice">Your time ended and the examination was submitted automatically.</p>':'')+(review.length?review.map((x,i)=>renderQuestionReview(x,i)).join(''):'')+'</div>';
  $('examArea').classList.add('exam-fullscreen');$('examArea').classList.remove('hidden');
  $('examArea').scrollTop=0;window.scrollTo(0,0);
  if(window.KGSound)window.KGSound.playSound(pts.isPerfect?'perfect':'claim');
  requestAnimationFrame(()=>{const fg=$('kgScoreRingFg');if(fg)fg.style.strokeDashoffset=String(offset);});
  animatePointsCounter($('kgAnimatedPoints'),totalEarnedThisRun);
  loadStudent();
 }catch(e){submitInFlight=false;if(btn)btn.disabled=false;showToast('Submission failed: '+e.message)}
}
function bookmark(i){
 const q=qs[i];if(!q)return;
 const list=getLocalBookmarks();
 const exists=list.some(x=>x.question_text===q.question_text);
 const next=exists?list.filter(x=>x.question_text!==q.question_text):[{id:q.id,subject:q.subject,topic:q.topic,question_text:q.question_text,explanation:q.explanation},...list].slice(0,100);
 writeLocalJson(KG_BOOKMARKS_KEY,next);
 if(active)renderExam();
 showToast(exists?'Bookmark removed.':'Question saved to bookmarks.');
}
function reportQuestion(i){
 const q=qs[i];
 if(q&&window.KGWorkspace){
  const cur=window.KGWorkspace.loadWorkspaceReports();
  const next=window.KGWorkspace.recordStudentReportPure(cur,{question:q,studentUsername:profile?.username||'student',reason:'Reported from practice exam'});
  window.KGWorkspace.saveWorkspaceReports(next);
 }
 showToast('Question feedback noted. Thank you.');
}
function reviewAttempt(id){
 const attempt=getLocalAttempts().find(x=>String(x.id)===String(id));
 if(!attempt)return showToast('Exam review not found.');
 studentPage('history',document.querySelector('#studentTabs button:nth-child(4)'));
 const items=Array.isArray(attempt.review)?attempt.review:[];
 $('historyList').innerHTML=`<div class="between"><h3>${safe(attempt.subject)} · ${safe(attempt.score)} / ${safe(attempt.total_questions)}</h3><button class="secondary" onclick="renderFilteredHistory()">All attempts</button></div>`+(items.length?items.map((q,i)=>renderQuestionReview(q,i)).join(''):'<p>No review questions were stored for this attempt.</p>');
}
function setSavedSubjectFilter(sub){
 savedSubjectFilter=sub||'All';
 document.querySelectorAll('#savedSubjectFilters .kg-filter-btn').forEach(btn=>btn.classList.toggle('active',btn.textContent.trim().toLowerCase()===savedSubjectFilter.toLowerCase()));
 loadSaved(savedViewMode||'bookmarks');
}
function removeSavedItem(mode,index){
 const key=mode==='wrong'?KG_WRONG_KEY:KG_BOOKMARKS_KEY;
 const rows=mode==='wrong'?getLocalWrong():getLocalBookmarks();
 const filtered=window.KGStudy?window.KGStudy.filterRecordsBySubject(rows,savedSubjectFilter):rows;
 const target=filtered[index];if(!target)return;
 writeLocalJson(key,rows.filter(r=>r.question_text!==target.question_text));
 loadSaved(mode);showToast('Removed from saved list.');
}
function startSavedDrill(){
 if(!window.KGStudy)return;
 if(active)return showToast('Finish or exit your current examination first.');
 const rows=savedViewMode==='wrong'?getLocalWrong():getLocalBookmarks();
 const drillQs=window.KGStudy.buildSavedDrillQuestions(rows,savedSubjectFilter);
 if(!drillQs.length)return showToast('No runnable questions match this filter.');
 qs=drillQs;kind='saved_drill';attemptId='drill-'+Date.now();answers={};examEliminated={};focusedExamQIdx=0;examToolsOpen=false;weakestDrillBonusEligible=false;examPaused=false;elapsedSeconds=0;examTimerMode='untimed';currentExamDurationSec=0;left=0;examSubjectFilter='All';active=true;submitInFlight=false;
 renderExam();openExamView();saveLocalBackup();startExamClock();tick();addEventListener('beforeunload',beforeUnload);
}
function loadSaved(mode){
 savedViewMode=mode==='wrong'?'wrong':'bookmarks';
 if($('savedTabBookmarks'))$('savedTabBookmarks').classList.toggle('active',savedViewMode==='bookmarks');
 if($('savedTabWrong'))$('savedTabWrong').classList.toggle('active',savedViewMode==='wrong');
 const rows=savedViewMode==='wrong'?getLocalWrong():getLocalBookmarks();
 const filtered=window.KGStudy?window.KGStudy.filterRecordsBySubject(rows,savedSubjectFilter):rows;
 const drillCount=window.KGStudy?window.KGStudy.buildSavedDrillQuestions(rows,savedSubjectFilter).length:0;
 const drillBtn=$('savedDrillBtn');
 if(drillBtn){drillBtn.classList.toggle('hidden',drillCount===0);drillBtn.textContent=`Practise ${drillCount} filtered question${drillCount===1?'':'s'}`;}
 $('savedList').innerHTML=filtered.map((q,idx)=>`<div class="card section"><div class="between"><b>${safe(q.question_text)}</b><button type="button" class="secondary" onclick="removeSavedItem('${savedViewMode}',${idx})">Remove</button></div><p class="small">${safe(q.subject)} · ${safe(q.topic)}</p><p class="small muted">${safe(q.explanation||'')}</p></div>`).join('')||(savedViewMode==='wrong'?'No incorrect questions match this subject filter yet.':'No bookmarked questions match this subject filter yet.');
}
function loadDaily(){
 const area=$('dailyArea');area.classList.remove('hidden');
 const existing=getLocalDailyMap()[todayDateKey()];
 if(existing){
  area.innerHTML=`<h3>Today’s Daily Challenge completed</h3><p>Score: <b>${safe(existing.score)} / ${safe(existing.total)}</b> (${safe(existing.percentage)}%) · Time: ${safe(formatSeconds(existing.time_taken_seconds))}</p><p class="small muted">Come back tomorrow for a new 20-question challenge.</p>`;
  return;
 }
 dailyChallengeSubject='Mixed Subjects';
 area.innerHTML='<h3>Daily Challenge — Mixed Subjects</h3><p>20 questions · 5 English, 5 Physics, 5 Chemistry and 5 Biology · 15 minutes</p><p class="small muted">Everyone receives the same 20-question mix for today.</p><button onclick="showDailyChallengeWarning()">Start challenge</button>';
}
function showDailyChallengeWarning(){if(active)return showToast('Finish or exit your current examination before starting another.');$('dailyConfirmModal').classList.remove('hidden')}
function cancelDailyChallenge(){$('dailyConfirmModal').classList.add('hidden')}
async function confirmDailyChallenge(){$('dailyConfirmModal').classList.add('hidden');await startDailyExam()}
async function startDailyExam(){
 if(!window.KGStudy)return showToast('Practice engine is still loading.');
 if(active)return showToast('An examination is already in progress.');
 if(getLocalDailyMap()[todayDateKey()])return showToast('You have already completed today’s Daily Challenge.');
 qs=window.KGStudy.buildDailyChallengeQuestions(todayDateKey());
 attemptId='daily-'+todayDateKey()+'-'+Date.now();
 kind='daily';dailyChallengeSubject='Mixed Subjects';answers={};examEliminated={};focusedExamQIdx=0;examToolsOpen=false;weakestDrillBonusEligible=false;examTimerMode='countdown';examPaused=false;elapsedSeconds=0;examInstantFeedback=false;currentExamDurationSec=900;examSubjectFilter='All';left=900;active=true;submitInFlight=false;
 renderExam();openExamView();$('dailyArea').classList.add('hidden');saveLocalBackup();await saveExamProgress();startExamClock();tick();addEventListener('beforeunload',beforeUnload);
}
function saveProfile(){
 const full_name=$('profileName').value.trim();if(!full_name)return showToast('Full name cannot be empty.');
 profile.full_name=full_name;saveLocalProfile(profile);
 updateStoredAccountFields({full_name});
 $('greeting').textContent='Welcome, '+full_name;
 $('who').textContent=profile.username||full_name;
 if($('profileHeroName'))$('profileHeroName').textContent=full_name;
 showToast('Profile updated.');
}
function saveUsername(){
 const field=$('profileUsername');if(!field)return;
 const username=field.value.trim().toLowerCase();
 if(!/^[a-z0-9_]{3,20}$/.test(username))return showToast('Username must contain 3–20 letters, numbers or underscores.');
 if(!isGuestSession()){
  const others=loadAccountsList().filter(a=>a.id!==activeAccount.id);
  const avail=window.KGAuth?window.KGAuth.checkUsernameAvailabilityPure(others,username):{available:true};
  if(!avail.available)return showToast(avail.reason);
 }
 profile.username=username;saveLocalProfile(profile);
 updateStoredAccountFields({username});
 $('profileUsername').value=profile.username;
 $('who').textContent=profile.username;
 if($('profileHeroUsername'))$('profileHeroUsername').textContent='@'+profile.username;
 showToast('Username saved.');
}
function appendWorkspaceAudit(actor, action, target = '', details = '') {
 if (!window.KGWorkspace) return;
 const next = window.KGWorkspace.appendAuditLogPure(window.KGWorkspace.loadWorkspaceAudit(), {
  actor: actor || 'Workspace User',
  action,
  target,
  details
 });
 window.KGWorkspace.saveWorkspaceAudit(next);
}

function renderCollectorBatchesList(hostId, batches = []) {
 const el = $(hostId);
 if (!el) return;
 if (!batches.length) {
  el.innerHTML = '<div class="record-empty">No submissions have been recorded yet. Create a question or upload a CSV above.</div>';
  return;
 }
 el.innerHTML = '<div class="record-list">' + batches.map((b) => {
  const statusClr = b.status === 'approved' ? '#16794b' : (b.status === 'rejected' ? '#a62639' : '#174066');
  const firstQ = (b.questions && b.questions[0]) ? b.questions[0].question_text : '';
  return `<article class="record-card">
   <div class="between">
    <h3 style="margin:0">${safe(b.collector_name || 'Collector')} · ${(b.subjects || []).map(safe).join(', ')}</h3>
    <span class="pill" style="background:${statusClr};color:#fff">${safe(String(b.status || 'pending').toUpperCase())}</span>
   </div>
   <div class="record-fields" style="margin-top:8px">
    <div class="record-field"><b>Questions</b><span>${safe(b.question_count)}</span></div>
    <div class="record-field"><b>Submitted</b><span>${safe(new Date(b.submitted_at).toLocaleString())}</span></div>
    <div class="record-field"><b>Note</b><span>${safe(b.note || '—')}</span></div>
    ${b.reviewed_at ? `<div class="record-field"><b>Reviewed by</b><span>${safe(b.reviewer_name || 'Administrator')}</span></div>` : ''}
   </div>
   ${firstQ ? `<p class="small muted" style="margin:8px 0 0">Preview: ${safe(firstQ)}</p>` : ''}
   ${b.review_reason ? `<p class="small" style="margin:6px 0 0">Reviewer note: ${safe(b.review_reason)}</p>` : ''}
  </article>`;
 }).join('') + '</div>';
}

async function loadCollector() {
 if (sb && user) {
  try {
   const { data, error } = await sb.rpc('get_my_collector_dashboard');
   if (!error && data) {
    $('collectorSubjects').textContent = (data.assigned_subjects || subjects).join(', ');
    $('collectorBatches').textContent = data.batch_count ?? 0;
    $('collectorApproved').textContent = data.approved_question_count ?? 0;
    renderReadableRecords('collectorHistory', data.submissions || [], 'No submissions have been recorded yet.');
    return;
   }
  } catch {
   // Fall back cleanly to shared workspace store
  }
 }
 const batches = window.KGWorkspace ? window.KGWorkspace.loadWorkspaceBatches() : [];
 const approvedCount = batches.filter(b => b.status === 'approved').reduce((n, b) => n + (Number(b.question_count) || 0), 0);
 if ($('collectorSubjects')) $('collectorSubjects').textContent = subjects.join(', ');
 if ($('collectorBatches')) $('collectorBatches').textContent = String(batches.length);
 if ($('collectorApproved')) $('collectorApproved').textContent = String(approvedCount);
 renderCollectorBatchesList('collectorHistory', batches);
}

async function submitSingleCollectorQuestion() {
 const q = {
  subject: $('colSubject')?.value || 'English',
  topic: ($('colTopic')?.value || '').trim(),
  question_text: ($('colQuestion')?.value || '').trim(),
  option_a: ($('colOptA')?.value || '').trim(),
  option_b: ($('colOptB')?.value || '').trim(),
  option_c: ($('colOptC')?.value || '').trim(),
  option_d: ($('colOptD')?.value || '').trim(),
  correct_answer: String($('colCorrect')?.value || '').trim().toUpperCase(),
  explanation: ($('colExplanation')?.value || '').trim()
 };
 const note = ($('colNote')?.value || '').trim();
 const validation = validateManualQuestion(q);
 if (validation) return showToast(validation);

 if (sb && user) {
  try {
   const { error } = await sb.rpc('create_question_submission', { p_questions: [q] });
   if (!error) {
    ['colTopic', 'colQuestion', 'colOptA', 'colOptB', 'colOptC', 'colOptD', 'colExplanation', 'colNote'].forEach(id => { if ($(id)) $(id).value = ''; });
    if ($('colCorrect')) $('colCorrect').value = '';
    showToast('Question submitted to backend review queue.');
    await loadCollector();
    return;
   }
  } catch {
   // Fall back cleanly
  }
 }

 const res = window.KGWorkspace.createCollectorBatchPure(window.KGWorkspace.loadWorkspaceBatches(), {
  collectorName: workspaceLabels.collector || 'Question Collector',
  assignedSubjects: subjects,
  questions: [q],
  note
 });
 if (!res.ok) return showToast(res.error);
 window.KGWorkspace.saveWorkspaceBatches(res.batches);
 appendWorkspaceAudit(workspaceLabels.collector, 'collector_submit_batch', q.subject, `Submitted 1 question (${q.topic}) for Admin review`);
 ['colTopic', 'colQuestion', 'colOptA', 'colOptB', 'colOptC', 'colOptD', 'colExplanation', 'colNote'].forEach(id => { if ($(id)) $(id).value = ''; });
 if ($('colCorrect')) $('colCorrect').value = '';
 if (window.KGSound) window.KGSound.playSound('claim');
 await loadCollector();
 showToast('Question submitted to the Admin Review Queue!');
}

function csvParse(s){let out=[],r=[],v='',q=false;for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'&&q&&s[i+1]==='"'){v+='"';i++}else if(c==='"')q=!q;else if(c===','&&!q){r.push(v);v=''}else if((c==='\n'||c==='\r')&&!q){if(c==='\r'&&s[i+1]==='\n')i++;r.push(v);if(r.some(x=>x.trim()))out.push(r);r=[];v=''}else v+=c}r.push(v);if(r.some(x=>x.trim()))out.push(r);return out}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function mapQ(h,r){const a={subject:['subject'],topic:['topic','chapter'],question_text:['question','questiontext'],option_a:['a','optiona','option1'],option_b:['b','optionb','option2'],option_c:['c','optionc','option3'],option_d:['d','optiond','option4'],correct_answer:['answer','correctanswer','correctoption','key'],explanation:['explanation','solution']},o={};for(const k in a){const i=h.findIndex(x=>a[k].includes(norm(x)));o[k]=i<0?'':String(r[i]??'').trim()}return o}
async function previewBulk(){try{const f=$('bulkFile').files[0];if(!f)return showToast('Choose a file.');let rows;if(f.name.toLowerCase().endsWith('.csv'))rows=csvParse(await f.text());else{if(!window.XLSX)return showToast('Excel parser unavailable; try CSV.');const w=window.XLSX.read(await f.arrayBuffer(),{type:'array'});rows=window.XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1,defval:''})}if(!rows.length)return showToast('The file is empty.');const seen=new Set();staged=rows.slice(1).map((r,i)=>{const q=mapQ(rows[0],r),issues=[];if(!subjects.includes(q.subject))issues.push('Invalid subject');if(!q.topic)issues.push('Missing topic');if(!q.question_text)issues.push('Missing question');['option_a','option_b','option_c','option_d'].forEach(k=>{if(!q[k])issues.push('Missing option '+k.slice(-1))});q.correct_answer=q.correct_answer.toUpperCase();if(!['A','B','C','D'].includes(q.correct_answer))issues.push('Missing/invalid answer');const fp=(q.subject+'|'+q.question_text).toLowerCase().replace(/\s+/g,' ').trim();if(seen.has(fp))issues.push('Duplicate within this file');seen.add(fp);q.issues=issues;q.row=i+2;return q});const good=staged.filter(x=>!x.issues.length).length;$('importSummary').textContent=`${staged.length} rows · ${good} valid · ${staged.length-good} need correction. Answers are never guessed.`;$('importPreview').innerHTML='<table class="table"><tr><th>Row</th><th>Subject/topic</th><th>Question</th><th>Answer</th><th>Validation</th></tr>'+staged.slice(0,50).map(q=>`<tr><td>${q.row}</td><td>${safe(q.subject)}<br>${safe(q.topic)}</td><td>${safe(q.question_text)}</td><td>${safe(q.correct_answer)}</td><td>${safe(q.issues.join(', ')||'Ready')}</td></tr>`).join('')+'</table>';$('submitBatch').classList.toggle('hidden',!good)}catch(e){showToast('Could not read file: '+e.message)}}

async function submitBatch(){
 const valid=staged.filter(q=>!q.issues.length).map(({row,issues,...q})=>q);
 if(!valid.length)return showToast('There are no valid rows to submit.');
 const btn=$('submitBatch');btn.disabled=true;
 try{
  if(sb&&user){
   const {error}=await sb.rpc('create_question_submission',{p_questions:valid});
   if(!error){
    showToast('Batch submitted for backend review.');
    staged=[];$('bulkFile').value='';$('importPreview').innerHTML='';$('importSummary').textContent='';btn.classList.add('hidden');
    await loadCollector();return;
   }
  }
  const res = window.KGWorkspace.createCollectorBatchPure(window.KGWorkspace.loadWorkspaceBatches(), {
   collectorName: workspaceLabels.collector || 'Question Collector',
   assignedSubjects: subjects,
   questions: valid,
   note: 'Bulk file upload'
  });
  if (!res.ok) throw new Error(res.error);
  window.KGWorkspace.saveWorkspaceBatches(res.batches);
  appendWorkspaceAudit(workspaceLabels.collector, 'collector_bulk_submit', `${valid.length} question(s)`, 'Uploaded CSV/Excel batch for review');
  staged=[];if($('bulkFile'))$('bulkFile').value='';$('importPreview').innerHTML='';$('importSummary').textContent='Batch submitted for Admin approval.';btn.classList.add('hidden');
  if(window.KGSound)window.KGSound.playSound('claim');
  await loadCollector();
  showToast('Batch submitted to the Admin review queue.');
 }catch(e){showToast('Batch was not confirmed: '+e.message)}finally{btn.disabled=false}
}

function downloadTemplate(){const s='subject,topic,question,option_a,option_b,option_c,option_d,correct_answer,explanation\nPhysics,Motion,What is speed?,Distance/time,Mass/time,Force/time,Work/time,A,Distance divided by time\n',a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/csv'}));a.download='KG_JAMB_Question_Template.csv';a.click();URL.revokeObjectURL(a.href)}
async function previewAdminBulk(){try{const f=$('adminBulkFile').files[0];if(!f)return showToast('Choose a question file first.');let rows;if(f.name.toLowerCase().endsWith('.csv'))rows=csvParse(await f.text());else{if(!window.XLSX)return showToast('Excel parser unavailable; please use CSV.');const w=window.XLSX.read(await f.arrayBuffer(),{type:'array'});rows=window.XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1,defval:''})}if(!rows.length)return showToast('The selected file is empty.');if(rows.length-1>500)return showToast('This importer accepts up to 500 questions at a time. Split the file into smaller batches.');const seen=new Set();adminStaged=rows.slice(1).map((r,i)=>{const q=mapQ(rows[0],r),issues=[];if(!subjects.includes(q.subject))issues.push('Invalid subject');if(!q.topic)issues.push('Missing topic');if(!q.question_text)issues.push('Missing question');['option_a','option_b','option_c','option_d'].forEach(k=>{if(!q[k])issues.push('Missing option '+k.slice(-1))});q.correct_answer=q.correct_answer.toUpperCase();if(!['A','B','C','D'].includes(q.correct_answer))issues.push('Missing/invalid answer');const fp=(q.subject+'|'+q.question_text).toLowerCase().replace(/\s+/g,' ').trim();if(seen.has(fp))issues.push('Duplicate within this file');seen.add(fp);q.issues=issues;q.row=i+2;return q});const good=adminStaged.filter(q=>!q.issues.length).length;$('adminImportSummary').textContent=`${adminStaged.length} rows · ${good} valid · ${adminStaged.length-good} need correction. Answers are never guessed. Valid rows will be added with approved status.`;$('adminImportPreview').innerHTML='<table class="table"><tr><th>Row</th><th>Subject/topic</th><th>Question</th><th>Answer</th><th>Validation</th></tr>'+adminStaged.slice(0,100).map(q=>`<tr><td>${q.row}</td><td>${safe(q.subject)}<br>${safe(q.topic)}</td><td>${safe(q.question_text)}</td><td>${safe(q.correct_answer)}</td><td>${safe(q.issues.join(', ')||'Ready')}</td></tr>`).join('')+'</table>'+(adminStaged.length>100?'<p class="small muted">Preview shows the first 100 rows; all rows are validated.</p>':'');$('adminImportSubmit').classList.toggle('hidden',!good)}catch(e){showToast('Could not read file: '+e.message)}}

async function submitAdminImport(){
 const valid=adminStaged.filter(q=>!q.issues.length).map(({row,issues,...q})=>q);
 if(!valid.length)return showToast('There are no valid questions to import.');
 const btn=$('adminImportSubmit');btn.disabled=true;
 try{
  if(sb&&user){
   const {data,error}=await sb.rpc('admin_import_questions',{p_questions:valid});
   if(!error){
    const count=Number(data?.inserted_count??valid.length);
    showToast(`${count} questions imported successfully into the approved Question Bank.`);
    adminStaged=[];$('adminBulkFile').value='';$('adminImportSummary').textContent='Import completed.';$('adminImportPreview').innerHTML='';btn.classList.add('hidden');
    await loadAdminQuestionBank(0);return;
   }
  }
  const merged = window.KGWorkspace.mergeQuestionsIntoBankPure(window.KGWorkspace.loadWorkspaceBank(), valid, 'approved');
  window.KGWorkspace.saveWorkspaceBank(merged.bank);
  syncWorkspaceApprovedToEngine();
  appendWorkspaceAudit(workspaceLabels.admin, 'admin_bulk_import', `${merged.insertedCount} question(s)`, 'Imported directly as approved');
  adminStaged=[];if($('adminBulkFile'))$('adminBulkFile').value='';$('adminImportSummary').textContent=`Import completed (${merged.insertedCount} added).`;$('adminImportPreview').innerHTML='';btn.classList.add('hidden');
  await loadAdmin();
  showToast(`${merged.insertedCount} question(s) imported into the approved Question Bank.`);
 }catch(e){showToast('Import failed: '+e.message)}finally{btn.disabled=false}
}

function readManualQuestion(){return {subject:$('manualSubject').value,topic:$('manualTopic').value.trim(),question_text:$('manualQuestionText').value.trim(),option_a:$('manualOptionA').value.trim(),option_b:$('manualOptionB').value.trim(),option_c:$('manualOptionC').value.trim(),option_d:$('manualOptionD').value.trim(),correct_answer:$('manualCorrectAnswer').value,explanation:$('manualExplanation').value.trim()||''}}
function validateManualQuestion(q){if(!subjects.includes(q.subject))return 'Choose a valid subject.';if(!q.topic)return 'Enter the topic.';if(!q.question_text)return 'Enter the question.';for(const [key,label] of [['option_a','A'],['option_b','B'],['option_c','C'],['option_d','D']])if(!q[key])return `Enter option ${label}.`;if(!['A','B','C','D'].includes(q.correct_answer))return 'Choose the correct answer.';return ''}
function clearManualQuestionForm(){['manualTopic','manualQuestionText','manualOptionA','manualOptionB','manualOptionC','manualOptionD','manualExplanation'].forEach(id=>$(id).value='');$('manualSubject').value='English';$('manualCorrectAnswer').value='';$('manualQuestionStatus').textContent='';editingQuestionId=null;$('manualQuestionSave').textContent='Add question';$('manualQuestionCancel').classList.add('hidden')}
function adminEditQuestion(questionId){const q=adminQuestionBankRows.find(x=>String(x.id)===String(questionId));if(!q)return showToast('This question is no longer on the current page. Reload the question bank and try again.');editingQuestionId=String(q.id);$('manualSubject').value=q.subject||'English';$('manualTopic').value=q.topic||'';$('manualQuestionText').value=q.question_text||'';$('manualOptionA').value=q.option_a||'';$('manualOptionB').value=q.option_b||'';$('manualOptionC').value=q.option_c||'';$('manualOptionD').value=q.option_d||'';$('manualCorrectAnswer').value=String(q.correct_answer||'').toUpperCase();$('manualExplanation').value=q.explanation||'';$('manualQuestionSave').textContent='Save changes';$('manualQuestionCancel').classList.remove('hidden');$('manualQuestionStatus').textContent='Editing question '+q.id;$('manualQuestionPanel').scrollIntoView({behavior:'smooth',block:'start'})}
function cancelManualQuestionEdit(){clearManualQuestionForm()}

async function submitManualQuestion(){
 const q=readManualQuestion(),validation=validateManualQuestion(q);
 if(validation)return showToast(validation);
 const btn=$('manualQuestionSave');btn.disabled=true;
 $('manualQuestionStatus').textContent=editingQuestionId?'Saving question changes…':'Adding question…';
 try{
  if(sb&&user){
   const result=editingQuestionId
    ?await sb.rpc('admin_update_question',{p_question_id:editingQuestionId,p_question:q})
    :await sb.rpc('admin_import_questions',{p_questions:[q]});
   if(!result.error){
    showToast(editingQuestionId?'Question updated successfully.':'Question added to the approved Question Bank.');
    clearManualQuestionForm();await loadAdminQuestionBank(adminQuestionPage);return;
   }
  }
  const curBank=window.KGWorkspace.loadWorkspaceBank();
  if(editingQuestionId){
   const upd=window.KGWorkspace.updateQuestionInBankPure(curBank,editingQuestionId,q);
   if(!upd.ok)throw new Error(upd.error);
   window.KGWorkspace.saveWorkspaceBank(upd.bank);
   appendWorkspaceAudit(workspaceLabels.admin,'admin_update_question',editingQuestionId,`Updated ${q.subject} · ${q.topic}`);
  }else{
   const merged=window.KGWorkspace.mergeQuestionsIntoBankPure(curBank,[q],'approved');
   window.KGWorkspace.saveWorkspaceBank(merged.bank);
   appendWorkspaceAudit(workspaceLabels.admin,'admin_add_question',q.subject,`Added question on ${q.topic}`);
  }
  syncWorkspaceApprovedToEngine();
  showToast(editingQuestionId?'Question updated in Question Bank.':'Question added to the approved Question Bank.');
  clearManualQuestionForm();
  await loadAdmin();
 }catch(e){
  $('manualQuestionStatus').textContent='No change confirmed: '+e.message;
  showToast('Could not save question: '+e.message);
 }finally{btn.disabled=false}
}

function readableLabel(key){return String(key||'Details').replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}
function readableValue(value){if(value===null||value===undefined||value==='')return '—';if(typeof value==='boolean')return value?'Yes':'No';if(Array.isArray(value))return value.length?value.map(v=>typeof v==='object'?readableValue(v):String(v)).join(', '):'None';if(typeof value==='object')return Object.entries(value).map(([k,v])=>readableLabel(k)+': '+readableValue(v)).join(' · ');if(typeof value==='string'&&/^\d{4}-\d\d-\d\dT/.test(value)){const d=new Date(value);if(!Number.isNaN(d.getTime()))return d.toLocaleString()}return String(value)}
function renderReadableRecords(containerId,records,emptyMessage='No records available.'){
 const el=$(containerId);if(!el)return;let rows=Array.isArray(records)?records:(records&&typeof records==='object'?Object.entries(records).map(([key,value])=>({name:key,value})):[]);
 if(!rows.length){el.innerHTML=`<div class="record-empty">${safe(emptyMessage)}</div>`;return}
 el.innerHTML='<div class="record-list">'+rows.map((record,index)=>{
  if(record===null||record===undefined)return '';
  if(typeof record!=='object')return `<article class="record-card"><h3>Record ${index+1}</h3><div>${safe(readableValue(record))}</div></article>`;
  const entries=Object.entries(record);const preferred=['full_name','name','email','subject','topic','status','role','created_at','updated_at','id'];
  entries.sort((a,b)=>{const ai=preferred.indexOf(a[0]),bi=preferred.indexOf(b[0]);return (ai<0?99:ai)-(bi<0?99:bi)});
  const heading=record.full_name||record.name||record.email||record.subject||record.title||record.action||`Record ${index+1}`;
  return `<article class="record-card"><h3>${safe(readableValue(heading))}</h3><div class="record-fields">${entries.map(([key,value])=>`<div class="record-field"><b>${safe(readableLabel(key))}</b><span>${safe(readableValue(value))}</span></div>`).join('')}</div></article>`
 }).join('')+'</div>';
}
function renderAdminQuestionBank(){
 const el=$('bankTable');if(!el)return;
 if(adminQuestionLoading){el.innerHTML='<p class="muted">Loading questions…</p>';return}
 if(!adminQuestionBankRows.length){el.innerHTML='<div class="record-empty">No questions match the selected search and status.</div>';return}
 el.innerHTML=adminQuestionBankRows.map((q)=>`<article class="bank-question"><div class="between"><h3>${safe(q.question_text||'Question text unavailable')}</h3><span class="pill">${safe(q.status||'unknown')}</span></div><div class="bank-meta"><span class="small muted">${safe(q.subject||'Subject unavailable')}</span><span class="small muted">${safe(q.topic||'No topic')}</span><span class="small muted">${safe(q.created_at?new Date(q.created_at).toLocaleString():'Built-in seed')}</span></div><div class="bank-options">${['A','B','C','D'].map(letter=>`<div class="bank-option"><b>${letter}.</b> ${safe(q['option_'+letter.toLowerCase()]||'')}</div>`).join('')}</div><p><b>Correct answer:</b> ${safe(q.correct_answer||'Not set')}</p><p><b>Explanation:</b> ${safe(q.explanation||'No explanation provided.')}</p><div class="record-actions"><button class="secondary" onclick="adminEditQuestion('${safe(q.id)}')">Edit</button>${q.status==='archived'?`<button class="good" onclick="adminSetQuestionArchived('${safe(q.id)}',false)">Restore</button>`:`<button class="danger" onclick="adminSetQuestionArchived('${safe(q.id)}',true)">Delete (archive)</button>`}</div></article>`).join('');
}
function renderAdminQuestionPagination(){
 const el=$('bankPagination');if(!el)return;const pages=Math.max(1,Math.ceil(adminQuestionTotal/adminQuestionPageSize));const start=adminQuestionTotal?adminQuestionPage*adminQuestionPageSize+1:0;const end=Math.min((adminQuestionPage+1)*adminQuestionPageSize,adminQuestionTotal);
 el.innerHTML=`<span class="small muted">Showing ${start}–${end} of ${adminQuestionTotal} questions · Page ${adminQuestionPage+1} of ${pages}</span><div class="row"><button class="secondary" ${adminQuestionPage<=0?'disabled':''} onclick="loadAdminQuestionBank(${adminQuestionPage-1})">Previous</button><button class="secondary" ${adminQuestionPage+1>=pages?'disabled':''} onclick="loadAdminQuestionBank(${adminQuestionPage+1})">Next</button></div>`;
}
function scheduleAdminQuestionSearch(){if(adminQuestionSearchTimer)clearTimeout(adminQuestionSearchTimer);adminQuestionSearchTimer=setTimeout(()=>loadAdminQuestionBank(0),350)}

async function loadAdminQuestionBank(page=0){
 if(adminQuestionLoading)return;
 adminQuestionLoading=true;adminQuestionPage=Math.max(0,page);renderAdminQuestionBank();
 const status=$('adminQuestionStatus')?.value||'all';
 const search=$('adminQuestionSearch')?.value.trim()||'';
 if(sb&&user){
  try{
   let query=sb.from('questions').select('id,subject,topic,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,status,created_at',{count:'exact'}).order('created_at',{ascending:false});
   if(status!=='all')query=query.eq('status',status);
   if(search)query=query.ilike('question_text',`%${search}%`);
   const from=adminQuestionPage*adminQuestionPageSize;const {data,error,count}=await query.range(from,from+adminQuestionPageSize-1);
   if(!error&&Array.isArray(data)){
    adminQuestionBankRows=data;adminQuestionTotal=Number(count||0);
    adminQuestionLoading=false;renderAdminQuestionBank();renderAdminQuestionPagination();return;
   }
  }catch{
   // Fall back cleanly to local combined bank
  }
 }
 const res=window.KGWorkspace.queryBankQuestionsPure(window.KGWorkspace.loadWorkspaceBank(),{
  search,status,page:adminQuestionPage,pageSize:adminQuestionPageSize
 });
 adminQuestionBankRows=res.rows;
 adminQuestionTotal=res.total;
 adminQuestionLoading=false;
 renderAdminQuestionBank();
 renderAdminQuestionPagination();
}

function renderAdminReviewQueue(batches = []) {
 const el = $('reviewQueue');
 if (!el) return;
 if (!batches.length) {
  el.innerHTML = '<div class="record-empty">No submissions are waiting for review. Questions submitted from /collector will appear here.</div>';
  return;
 }
 el.innerHTML = '<div class="record-list">' + batches.map((b) => {
  const isPending = b.status === 'pending';
  const badgeColor = b.status === 'approved' ? '#16794b' : (b.status === 'rejected' ? '#a62639' : '#d97706');
  const qsHtml = (b.questions || []).slice(0, 5).map((q, idx) => `<div class="bank-option" style="margin-top:6px"><b>Q${idx + 1} (${safe(q.subject)} · ${safe(q.topic)}):</b> ${safe(q.question_text)} <span class="small muted">[Ans: ${safe(q.correct_answer)}]</span></div>`).join('');
  return `<article class="record-card">
   <div class="between">
    <h3 style="margin:0">${safe(b.collector_name || 'Collector')} · ${safe(b.question_count)} question(s)</h3>
    <span class="pill" style="background:${badgeColor};color:#fff">${safe(String(b.status || 'pending').toUpperCase())}</span>
   </div>
   <p class="small muted" style="margin:6px 0">Subjects: ${(b.subjects || []).map(safe).join(', ')} · Submitted ${safe(new Date(b.submitted_at).toLocaleString())}</p>
   ${b.note ? `<p class="small" style="margin:0 0 8px">Collector note: ${safe(b.note)}</p>` : ''}
   <div>${qsHtml}${(b.questions || []).length > 5 ? `<p class="small muted">+${b.questions.length - 5} more question(s) in batch.</p>` : ''}</div>
   ${isPending ? `<div class="record-actions" style="margin-top:12px"><button type="button" class="good" onclick="reviewBatch('${safe(b.id)}','approved')">Approve &amp; Publish</button><button type="button" class="danger" onclick="reviewBatch('${safe(b.id)}','rejected')">Reject Batch</button></div>` : `<p class="small muted" style="margin-top:8px">Reviewed by ${safe(b.reviewer_name || 'Administrator')} at ${safe(b.reviewed_at ? new Date(b.reviewed_at).toLocaleString() : '—')}</p>`}
  </article>`;
 }).join('') + '</div>';
}

function reviewBatch(batchId, decision) {
 if (!window.KGWorkspace) return;
 const res = window.KGWorkspace.reviewCollectorBatchPure(
  window.KGWorkspace.loadWorkspaceBatches(),
  window.KGWorkspace.loadWorkspaceBank(),
  { batchId, decision, reviewerName: workspaceLabels.admin || 'Administrator', reason: decision === 'approved' ? 'Verified and published by admin' : 'Returned by admin' }
 );
 if (!res.ok) return showToast(res.error);
 window.KGWorkspace.saveWorkspaceBatches(res.batches);
 window.KGWorkspace.saveWorkspaceBank(res.bank);
 syncWorkspaceApprovedToEngine();
 appendWorkspaceAudit(workspaceLabels.admin, `review_${decision}`, batchId, decision === 'approved' ? `Approved & published ${res.insertedCount} question(s)` : 'Rejected collector submission');
 loadAdmin();
 showToast(decision === 'approved' ? `Approved batch! ${res.insertedCount} question(s) published to Question Bank.` : 'Submission batch rejected.');
}

function renderAdminReports(reports = []) {
 const el = $('reportsList');
 if (!el) return;
 if (!reports.length) {
  el.innerHTML = '<div class="record-empty">No student reports have been filed yet. Reports triggered during exams appear here.</div>';
  return;
 }
 el.innerHTML = '<div class="record-list">' + reports.map((r) => `<article class="record-card">
  <div class="between"><h3 style="margin:0">${safe(r.subject)} · ${safe(r.topic)}</h3><span class="pill">${safe(r.status || 'open')}</span></div>
  <p style="margin:8px 0">${safe(r.question_text)}</p>
  <p class="small muted">Reported by @${safe(r.student_username)} · ${safe(new Date(r.created_at).toLocaleString())}</p>
  ${r.status === 'open' ? `<div class="record-actions"><button type="button" class="secondary" onclick="resolveAdminReport('${safe(r.id)}')">Mark Resolved</button></div>` : ''}
 </article>`).join('') + '</div>';
}

function resolveAdminReport(reportId) {
 const next = window.KGWorkspace.loadWorkspaceReports().map(r => r.id === reportId ? { ...r, status: 'resolved' } : r);
 window.KGWorkspace.saveWorkspaceReports(next);
 appendWorkspaceAudit(workspaceLabels.admin, 'resolve_report', reportId, 'Marked student question report resolved');
 renderAdminReports(next);
 showToast('Report marked resolved.');
}

async function loadAdmin(){
 if (sb && user) {
  try {
   const { data, error } = await sb.rpc('get_admin_dashboard');
   if (!error && data) {
    $('mStudents').textContent=data.students??0;$('mCollectors').textContent=data.collectors??0;$('mQuestions').textContent=data.approved_questions??0;$('mPending').textContent=data.pending_batches??0;
    renderReadableRecords('studentsTable',data.students_preview||[],'No student records were returned.');
    renderReadableRecords('collectorsTable',data.collectors_preview||[],'No collector records were returned.');
    renderReadableRecords('reviewQueue',data.pending_submissions||[],'No submissions are waiting for review.');
    renderReadableRecords('reportsList',data.reports||[],'No student reports are available.');
    renderReadableRecords('auditList',data.audit_log||[],'No activity log records are available.');
    adminQuestionPage=0;await loadAdminQuestionBank(0);
    return;
   }
  } catch {
   // Fall back cleanly to shared workspace store
  }
 }

 const students = loadAccountsList().map(a => ({
  full_name: a.full_name,
  username: '@' + a.username,
  email: a.email,
  target_utme: a.target_utme || 280,
  created_at: a.created_at
 }));
 const batches = window.KGWorkspace ? window.KGWorkspace.loadWorkspaceBatches() : [];
 const pendingCount = batches.filter(b => b.status === 'pending').length;
 const reports = window.KGWorkspace ? window.KGWorkspace.loadWorkspaceReports() : [];
 const audit = window.KGWorkspace ? window.KGWorkspace.loadWorkspaceAudit() : [];
 const collectorNames = [...new Set([workspaceLabels.collector || 'Question Collector', ...batches.map(b => b.collector_name).filter(Boolean)])];
 const collectorsSummary = collectorNames.map(name => {
  const mine = batches.filter(b => (b.collector_name || 'Question Collector') === name);
  return {
   name,
   role: 'Collector',
   assigned_subjects: subjects.join(', '),
   submitted_batches: mine.length,
   approved_questions: mine.filter(b => b.status === 'approved').reduce((n, b) => n + (Number(b.question_count) || 0), 0)
  };
 });
 const bankSummary = window.KGWorkspace ? window.KGWorkspace.queryBankQuestionsPure(window.KGWorkspace.loadWorkspaceBank(), { pageSize: 1 }) : { approvedTotal: 0 };

 if ($('mStudents')) $('mStudents').textContent = String(students.length);
 if ($('mCollectors')) $('mCollectors').textContent = String(collectorsSummary.length);
 if ($('mQuestions')) $('mQuestions').textContent = String(bankSummary.approvedTotal);
 if ($('mPending')) $('mPending').textContent = String(pendingCount);
 if ($('adminOverviewSummary')) {
  $('adminOverviewSummary').innerHTML = `<div class="profile-stat-grid">
   <div class="profile-stat"><span class="small muted">Approved Bank</span><b>${bankSummary.approvedTotal} questions</b></div>
   <div class="profile-stat"><span class="small muted">Pending Review</span><b>${pendingCount} batch(es)</b></div>
   <div class="profile-stat"><span class="small muted">Open Reports</span><b>${reports.filter(r => r.status === 'open').length} open</b></div>
  </div>
  ${pendingCount ? `<div class="row section"><button type="button" onclick="adminPage('review',document.querySelector('#adminTabs button:nth-child(5)'))">Open ${pendingCount} Pending Batch${pendingCount === 1 ? '' : 'es'}</button></div>` : ''}`;
 }
 renderReadableRecords('studentsTable', students, 'No registered student accounts saved on this device yet.');
 renderReadableRecords('collectorsTable', collectorsSummary, 'No collectors active yet.');
 renderAdminReviewQueue(batches);
 renderAdminReports(reports);
 renderReadableRecords('auditList', audit, 'No admin activity logged yet.');
 adminQuestionPage = 0;
 await loadAdminQuestionBank(0);
}

function adminPage(p,b){document.querySelectorAll('.adminpage').forEach(x=>x.classList.add('hidden'));$('admin-'+p).classList.remove('hidden');document.querySelectorAll('#adminTabs button').forEach(x=>x.classList.remove('active'));if(b)b.classList.add('active');if(p==='challenge')loadAdminDailyResults()}

async function adminSetQuestionArchived(questionId,archived){
 const curBank=window.KGWorkspace.loadWorkspaceBank();
 if(sb&&user){
  try{
   const {error}=await sb.rpc('admin_set_question_archived',{p_question_id:questionId,p_archived:archived});
   if(!error){showToast(archived?'Question archived.':'Question restored.');await loadAdminQuestionBank(adminQuestionPage);return;}
  }catch{
   // Fall back cleanly
  }
 }
 const res=window.KGWorkspace.setQuestionArchiveStatusPure(curBank,questionId,archived);
 if(!res.ok)return showToast(res.error);
 window.KGWorkspace.saveWorkspaceBank(res.bank);
 syncWorkspaceApprovedToEngine();
 appendWorkspaceAudit(workspaceLabels.admin,archived?'archive_question':'restore_question',questionId,(archived?'Archived':'Restored')+' question '+questionId);
 showToast(archived?'Question moved to archive.':'Question restored to active bank.');
 await loadAdmin();
}

async function publishChallenge(){
 const date=$('challengeDate').value;
 if(!date)return $('challengeStatus').textContent='Choose a challenge date first.';
 const p={challenge_date:date,duration_minutes:Number($('challengeTime').value),fallback_deadline:$('challengeDeadline').value?new Date($('challengeDeadline').value).toISOString():null};
 const btn=document.querySelector('#admin-challenge button[onclick="publishChallenge()"]');
 if(btn)btn.disabled=true;
 try{
  if(sb&&user){
   const {data,error}=await sb.rpc('admin_publish_daily_challenge',{p_challenge:p});
   if(!error){$('challengeStatus').textContent=`Published ${data?.question_count||20} mixed questions for ${data?.challenge_date||date}.`;await loadAdminDailyResults();return;}
  }
  const sched=window.KGWorkspace.loadWorkspaceDailySchedule();
  sched[date]={...p,question_count:20,published_at:new Date().toISOString()};
  window.KGWorkspace.saveWorkspaceDailySchedule(sched);
  appendWorkspaceAudit(workspaceLabels.admin,'publish_daily_challenge',date,`Published 20 mixed questions (${p.duration_minutes} min)`);
  $('challengeStatus').textContent=`Saved & published 20 mixed questions for ${date}.`;
  await loadAdminDailyResults();
 }catch(e){$('challengeStatus').textContent='Could not publish: '+e.message}finally{if(btn)btn.disabled=false}
}

async function previewDailyBulk(){try{const f=$('dailyBulkFile').files[0];if(!f)return showToast('Choose a Daily Challenge question file first.');let rows;if(f.name.toLowerCase().endsWith('.csv'))rows=csvParse(await f.text());else{if(!window.XLSX)return showToast('Excel parser unavailable; please use CSV.');const w=window.XLSX.read(await f.arrayBuffer(),{type:'array'});rows=window.XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1,defval:''})}if(!rows.length)return showToast('The selected file is empty.');if(rows.length-1>500)return showToast('Import up to 500 Daily Challenge questions at a time.');const seen=new Set();dailyChallengeStaged=rows.slice(1).map((r,i)=>{const q=mapQ(rows[0],r),issues=[];if(!subjects.includes(q.subject))issues.push('Invalid subject');if(!q.topic)issues.push('Missing topic');if(!q.question_text)issues.push('Missing question');['option_a','option_b','option_c','option_d'].forEach(k=>{if(!q[k])issues.push('Missing option '+k.slice(-1))});q.correct_answer=q.correct_answer.toUpperCase();if(!['A','B','C','D'].includes(q.correct_answer))issues.push('Missing/invalid answer');const fp=(q.subject+'|'+q.question_text).toLowerCase().replace(/\s+/g,' ').trim();if(seen.has(fp))issues.push('Duplicate within this file');seen.add(fp);q.issues=issues;q.row=i+2;return q});const good=dailyChallengeStaged.filter(q=>!q.issues.length).length;$('dailyImportSummary').textContent=`${dailyChallengeStaged.length} rows · ${good} valid · ${dailyChallengeStaged.length-good} need correction. Only valid rows can be imported.`;$('dailyImportPreview').innerHTML='<table class="table"><tr><th>Row</th><th>Subject/topic</th><th>Question</th><th>Answer</th><th>Validation</th></tr>'+dailyChallengeStaged.slice(0,100).map(q=>`<tr><td>${q.row}</td><td>${safe(q.subject)}<br>${safe(q.topic)}</td><td>${safe(q.question_text)}</td><td>${safe(q.correct_answer)}</td><td>${safe(q.issues.join(', ')||'Ready')}</td></tr>`).join('')+'</table>'+(dailyChallengeStaged.length>100?'<p class="small muted">Preview shows the first 100 rows; all rows are validated.</p>':'');$('dailyImportSubmit').classList.toggle('hidden',!good)}catch(e){showToast('Could not read Daily Challenge file: '+e.message)}}

async function submitDailyImport(){
 const valid=dailyChallengeStaged.filter(q=>!q.issues.length).map(({row,issues,...q})=>q);
 if(!valid.length)return showToast('There are no valid Daily Challenge questions to import.');
 const btn=$('dailyImportSubmit');btn.disabled=true;
 try{
  if(sb&&user){
   const {data,error}=await sb.rpc('admin_import_daily_challenge_questions',{p_questions:valid});
   if(!error){showToast(`${Number(data?.imported_count??valid.length)} Daily Challenge questions imported.`);dailyChallengeStaged=[];$('dailyBulkFile').value='';$('dailyImportSummary').textContent='Import completed.';$('dailyImportPreview').innerHTML='';btn.classList.add('hidden');return;}
  }
  const merged=window.KGWorkspace.mergeQuestionsIntoBankPure(window.KGWorkspace.loadWorkspaceBank(),valid.map(q=>({...q,source:'daily_pool'})),'approved');
  window.KGWorkspace.saveWorkspaceBank(merged.bank);
  syncWorkspaceApprovedToEngine();
  appendWorkspaceAudit(workspaceLabels.admin,'daily_pool_import',`${merged.insertedCount} question(s)`,'Imported Daily Challenge questions');
  showToast(`${merged.insertedCount} Daily Challenge questions added to approved pool.`);
  dailyChallengeStaged=[];if($('dailyBulkFile'))$('dailyBulkFile').value='';$('dailyImportSummary').textContent='Import completed.';$('dailyImportPreview').innerHTML='';btn.classList.add('hidden');
 }catch(e){showToast('Daily Challenge import failed: '+e.message)}finally{btn.disabled=false}
}

function downloadDailyTemplate(){const csv='subject,topic,question,option_a,option_b,option_c,option_d,correct_answer,explanation\nEnglish,Comprehension,Sample English question,Option A,Option B,Option C,Option D,A,Optional explanation\nPhysics,Motion,Sample Physics question,Option A,Option B,Option C,Option D,B,Optional explanation\nChemistry,Acids,Sample Chemistry question,Option A,Option B,Option C,Option D,C,Optional explanation\nBiology,Ecology,Sample Biology question,Option A,Option B,Option C,Option D,D,Optional explanation\n';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='KG_JAMB_Daily_Challenge_Template.csv';a.click();URL.revokeObjectURL(a.href)}
function formatSeconds(value){const n=Math.max(0,Number(value)||0);return Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s'}
function loadDailyLeaderboard(){
 const el=$('dailyLeaderboard');if(!el)return;
 const mine=getLocalDailyMap()[todayDateKey()];
 const rows=mine?[{rank:1,username:profile?.username||'student',score:mine.score,total:mine.total,percentage:mine.percentage,time_taken_seconds:mine.time_taken_seconds}]:[];
 if(!rows.length){el.innerHTML='<div class="record-empty">Complete today’s Daily Challenge to appear on today’s leaderboard.</div>';return}
 el.innerHTML='<table class="table"><thead><tr><th>Rank</th><th>Username</th><th>Score</th><th>Percent</th><th>Time</th></tr></thead><tbody>'+rows.map(x=>`<tr><td>${safe(x.rank)}</td><td>${safe(x.username)}</td><td>${safe(x.score)} / ${safe(x.total)}</td><td>${safe(x.percentage)}%</td><td>${safe(formatSeconds(x.time_taken_seconds))}</td></tr>`).join('')+'</tbody></table>';
}
async function loadAdminDailyResults(){
 const el=$('dailyAdminResults');if(!el)return;
 if(sb&&user){
  try{const {data,error}=await sb.rpc('get_admin_daily_challenge_results');if(!error){const rows=Array.isArray(data)?data:[];if(rows.length){el.innerHTML='<table class="table"><thead><tr><th>Date</th><th>Student</th><th>Subject</th><th>Score</th><th>%</th><th>Time</th><th>Status</th></tr></thead><tbody>'+rows.map(x=>`<tr><td>${safe(x.challenge_date||'—')}</td><td>${safe(x.username||'Student')}</td><td>${safe(x.subject||'Mixed Subjects')}</td><td>${x.score===null||x.score===undefined?'—':safe(x.score)+' / '+safe(x.total)}</td><td>${x.percentage===null||x.percentage===undefined?'—':safe(x.percentage)+'%'}</td><td>${safe(formatSeconds(x.time_taken_seconds))}</td><td>${safe(x.status||'unknown')}</td></tr>`).join('')+'</tbody></table>';return;}}}catch{}
 }
 const dailyEntries=Object.entries(getLocalDailyMap()).map(([challenge_date,v])=>({challenge_date,username:v.username||'student',subject:'Mixed Subjects',score:v.score,total:v.total,percentage:v.percentage,time_taken_seconds:v.time_taken_seconds,status:'completed'}));
 if(!dailyEntries.length){el.innerHTML='<div class="record-empty">No Daily Challenge attempts have been recorded yet.</div>';return;}
 el.innerHTML='<table class="table"><thead><tr><th>Date</th><th>Student</th><th>Subject</th><th>Score</th><th>%</th><th>Time</th><th>Status</th></tr></thead><tbody>'+dailyEntries.map(x=>`<tr><td>${safe(x.challenge_date||'—')}</td><td>${safe(x.username||'Student')}</td><td>${safe(x.subject)}</td><td>${safe(x.score)} / ${safe(x.total)}</td><td>${safe(x.percentage)}%</td><td>${safe(formatSeconds(x.time_taken_seconds))}</td><td>${safe(x.status)}</td></tr>`).join('')+'</tbody></table>';
}

function openVaultScreen(){
 stopArcadeTimer();
 document.querySelectorAll('.studentpage').forEach(x=>x.classList.add('hidden'));
 $('student-vault').classList.remove('hidden');
 renderVaultScreen();
 window.scrollTo(0,0);
}
function setVaultFilter(cat){
 vaultFilter=cat||'all';
 document.querySelectorAll('#vaultCategoryFilters .kg-filter-btn').forEach(btn=>{
  const t=btn.textContent.trim().toLowerCase();
  const match=(vaultFilter==='all'&&t.startsWith('all'))||(vaultFilter==='powerup'&&t.startsWith('power'))||(vaultFilter==='frame'&&t.startsWith('avatar f'))||(vaultFilter==='avatar'&&t.startsWith('rare'));
  btn.classList.toggle('active',match);
 });
 renderVaultScreen();
}
function renderVaultScreen(){
 if(!window.KGVault)return;
 const attempts=getLocalAttempts();
 const analytics=window.KGStudy?window.KGStudy.computeProgressAnalytics(attempts):{totalPoints:0};
 const vault=getVault();
 const wallet=window.KGVault.computePointsWallet(analytics.totalPoints||0,vault);
 if($('vaultBalancePill'))$('vaultBalancePill').textContent=wallet.available+' pts available';
 if($('vaultInventoryRow')){
  $('vaultInventoryRow').innerHTML=`<div class="profile-stat"><span class="small muted">Lifetime XP</span><b>${wallet.lifetimeEarned} pts</b></div><div class="profile-stat"><span class="small muted">50/50 Boosts</span><b>${vault.powerups.fifty_fifty||0}</b></div><div class="profile-stat"><span class="small muted">Time Freezes</span><b>${vault.powerups.time_freeze||0}</b></div><div class="profile-stat"><span class="small muted">Streak Shields</span><b>${vault.powerups.streak_shield||0}</b></div>`;
 }
 const items=window.KGVault.VAULT_ITEMS.filter(it=>vaultFilter==='all'||it.kind===vaultFilter);
 const grid=$('vaultItemsGrid');
 if(!grid)return;
 grid.innerHTML=items.map(item=>{
  const isUnlocked=vault.unlockedItems.includes(item.id);
  const isEquipped=(item.kind==='frame'&&vault.equippedFrame===item.frameKey)||(item.kind==='avatar'&&profile?.avatar_key===item.avatarKey);
  const previewHtml=item.kind==='avatar'&&window.KGIcons
   ?`<div style="width:54px;height:54px">${window.KGIcons.renderAvatarHtml(item.avatarKey,'','')}</div>`
   :`<div class="student-feature-icon student-gold">${getUiIcon(item.icon,'kg-icon-lg')}</div>`;
  let actionHtml=`<button type="button" onclick="purchaseVaultItem('${item.id}')">${item.kind==='powerup'?'Buy Boost':'Unlock'} · ${item.cost} pts</button>`;
  if(item.kind==='frame'&&isUnlocked){
   actionHtml=isEquipped?`<span class="pill" style="background:#16794b;color:#fff">Equipped Frame</span>`:`<button type="button" class="secondary" onclick="equipAvatarFrame('${item.frameKey}')">Equip Frame</button>`;
  }else if(item.kind==='avatar'&&isUnlocked){
   actionHtml=isEquipped?`<span class="pill" style="background:#16794b;color:#fff">Active Avatar</span>`:`<button type="button" class="secondary" onclick="equipVaultAvatar('${item.avatarKey}')">Equip Avatar</button>`;
  }
  const ownedNote=item.kind==='powerup'?`<span class="small muted">Owned: ${vault.powerups[item.powerupKey]||0}</span>`:(isUnlocked?`<span class="kg-rare-badge">UNLOCKED</span>`:`<span class="pill">${item.cost} pts</span>`);
  return `<div class="card kg-vault-card ${isUnlocked?'unlocked':''}"><div><div class="between">${previewHtml}${ownedNote}</div><h3 style="margin:10px 0 4px">${safe(item.name)}</h3><p class="small muted" style="margin:0">${safe(item.description)}</p></div><div>${actionHtml}</div></div>`;
 }).join('');
}
function purchaseVaultItem(id){
 if(!window.KGVault)return;
 const attempts=getLocalAttempts();
 const analytics=window.KGStudy?window.KGStudy.computeProgressAnalytics(attempts):{totalPoints:0};
 const res=window.KGVault.purchaseVaultItemPure(id,analytics.totalPoints||0,getVault());
 if(!res.ok)return showToast(res.error);
 saveVault(res.vaultState);
 if(res.item.kind==='avatar'){
  selectedAvatarKey=res.item.avatarKey;
  profile.avatar_key=res.item.avatarKey;
  saveLocalProfile(profile);
 }
 if(window.KGSound)window.KGSound.playSound('unlock');
 syncHeaderIdentity();
 loadStudent();
 renderVaultScreen();
 showToast('Unlocked & added: '+res.item.name+'!');
}
function equipAvatarFrame(frameKey){
 const v=getVault();
 v.equippedFrame=frameKey||'frame_none';
 saveVault(v);
 if(window.KGSound)window.KGSound.playSound('click');
 syncHeaderIdentity();
 if(!$('student-vault')?.classList.contains('hidden'))renderVaultScreen();
 if($('profileHeroAvatar'))$('profileHeroAvatar').innerHTML=renderUserAvatarHtml(selectedAvatarKey,profile?.custom_avatar_data);
 if($('profileFramePicker'))renderFramePicker();
 showToast('Avatar frame updated!');
}
function equipVaultAvatar(avatarKey){
 selectedAvatarKey=avatarKey;
 profile.avatar_key=avatarKey;
 saveLocalProfile(profile);
 if(window.KGSound)window.KGSound.playSound('click');
 syncHeaderIdentity();
 renderVaultScreen();
 showToast('Rare avatar equipped!');
}

function stopArcadeTimer(){if(arcadeTimer){clearInterval(arcadeTimer);arcadeTimer=null}}
function openArcadePage(label){
 stopArcadeTimer();
 document.querySelectorAll('.studentpage').forEach(x=>x.classList.add('hidden'));
 $('student-arcade').classList.remove('hidden');
 if($('arcadeModeBadge'))$('arcadeModeBadge').textContent=label||'Arcade';
 window.scrollTo(0,0);
}
function exitArcadeMode(){
 stopArcadeTimer();
 arcadeState=null;
 studentPage('learn',document.querySelector('#studentTabs button:nth-child(2)'));
}
function buildShuffledArcadeDeck(count=36){
 if(!window.KGStudy)return [];
 const per=Math.max(4,Math.ceil(count/4));
 return window.KGStudy.buildGeneralExamQuestions(subjects.map(s=>({subject:s,question_count:per})),'arcade-'+Date.now()).slice(0,count);
}
function openBlitzMode(){
 const deck=buildShuffledArcadeDeck(40);
 if(!deck.length)return showToast('Questions are still loading.');
 arcadeState={mode:'blitz',questions:deck,idx:0,timeLeft:60,scorePts:0,combo:0,bestCombo:0,correctCount:0,answered:0,locked:false};
 openArcadePage('60-Second Blitz');
 renderArcadeStage();
 arcadeTimer=setInterval(()=>{
  if(!arcadeState||arcadeState.mode!=='blitz')return stopArcadeTimer();
  arcadeState.timeLeft=Math.max(0,arcadeState.timeLeft-1);
  const el=$('arcadeClock');
  if(el){el.textContent=arcadeState.timeLeft+'s';el.closest('.kg-clock-badge')?.classList.toggle('urgent',arcadeState.timeLeft<=10);}
  if(arcadeState.timeLeft<=0)finishBlitzMode();
 },1000);
}
function useArcadeTimeFreeze(){
 if(!arcadeState||arcadeState.mode!=='blitz')return;
 const v=getVault();
 if((v.powerups?.time_freeze||0)<=0)return showToast('No Time Freeze boosts left. Unlock in Rewards Vault!');
 v.powerups.time_freeze=Math.max(0,(v.powerups.time_freeze||0)-1);
 saveVault(v);
 arcadeState.timeLeft+=10;
 if(window.KGSound)window.KGSound.playSound('claim');
 renderArcadeStage();
 showToast('+10 seconds added!');
}
function finishBlitzMode(){
 stopArcadeTimer();
 if(!arcadeState||arcadeState.mode!=='blitz')return;
 const st=arcadeState;
 const v=getVault();
 v.bonusEarned=(Number(v.bonusEarned)||0)+st.scorePts;
 const newRecord=st.scorePts>v.blitzBestScore;
 if(st.scorePts>v.blitzBestScore)v.blitzBestScore=st.scorePts;
 if(st.bestCombo>v.blitzBestCombo)v.blitzBestCombo=st.bestCombo;
 saveVault(v);
 loadStudent();
 if(window.KGSound)window.KGSound.playSound(st.scorePts>=100?'perfect':'claim');
 $('arcadeStage').innerHTML=`<div class="kg-result-hero ${newRecord?'perfect':''}"><div class="between"><div><span class="pill" style="background:#e9c76d;color:#102a43">${newRecord?'NEW BLITZ RECORD':'60-SECOND BLITZ COMPLETE'}</span><h2 style="margin:8px 0 2px">${st.scorePts} Points Earned</h2><p class="small" style="color:#dce8f8">${st.correctCount} correct out of ${st.answered} answered · Max Combo: ${st.bestCombo}x</p></div><div class="row"><button type="button" onclick="openBlitzMode()">Play Again</button><button type="button" class="secondary" onclick="exitArcadeMode()">Back to Learn</button></div></div></div>`;
}
function openSurvivalMode(){
 const deck=buildShuffledArcadeDeck(50);
 if(!deck.length)return showToast('Questions are still loading.');
 arcadeState={mode:'survival',questions:deck,idx:0,lives:3,streak:0,scorePts:0,answered:0,eliminated:[],locked:false};
 openArcadePage('Survival Streak');
 renderArcadeStage();
}
function useArcadeFiftyFifty(){
 if(!arcadeState||arcadeState.locked)return;
 const v=getVault();
 if((v.powerups?.fifty_fifty||0)<=0)return showToast('No 50/50 boosts left. Unlock in Rewards Vault!');
 if(arcadeState.eliminated&&arcadeState.eliminated.length)return showToast('50/50 already used on this question.');
 const q=arcadeState.questions[arcadeState.idx];
 const corr=String(q?.correct_answer||'').toUpperCase();
 arcadeState.eliminated=['A','B','C','D'].filter(l=>l!==corr).slice(0,2);
 v.powerups.fifty_fifty=Math.max(0,(v.powerups.fifty_fifty||0)-1);
 saveVault(v);
 if(window.KGSound)window.KGSound.playSound('unlock');
 renderArcadeStage();
}
function finishSurvivalMode(){
 if(!arcadeState||arcadeState.mode!=='survival')return;
 const st=arcadeState;
 const v=getVault();
 v.bonusEarned=(Number(v.bonusEarned)||0)+st.scorePts;
 const newBest=st.streak>v.survivalBestStreak;
 if(st.streak>v.survivalBestStreak)v.survivalBestStreak=st.streak;
 saveVault(v);
 loadStudent();
 if(window.KGSound)window.KGSound.playSound(st.streak>=5?'perfect':'claim');
 $('arcadeStage').innerHTML=`<div class="kg-result-hero ${newBest?'perfect':''}"><div class="between"><div><span class="pill" style="background:#e9c76d;color:#102a43">${newBest?'NEW SURVIVAL RECORD':'SURVIVAL RUN ENDED'}</span><h2 style="margin:8px 0 2px">${st.streak} Streak · +${st.scorePts} pts</h2><p class="small" style="color:#dce8f8">Answered ${st.answered} question(s) before running out of hearts.</p></div><div class="row"><button type="button" onclick="openSurvivalMode()">Try Again</button><button type="button" class="secondary" onclick="exitArcadeMode()">Back to Learn</button></div></div></div>`;
}
function openRedemptionMode(){
 if(!window.KGStudy)return;
 const wrongRows=getLocalWrong();
 let deck=window.KGStudy.buildSavedDrillQuestions(wrongRows,'All').slice(0,5);
 const isGauntlet=deck.length===0;
 if(isGauntlet)deck=buildShuffledArcadeDeck(5);
 arcadeState={mode:'redemption',questions:deck,idx:0,healed:0,answered:0,healedTexts:[],isGauntlet,locked:false};
 openArcadePage(isGauntlet?'Redemption Gauntlet':'Mistake Redemption');
 renderArcadeStage();
}
function finishRedemptionMode(){
 const st=arcadeState;if(!st)return;
 const clearedAll=st.healed===st.questions.length;
 const bonus=clearedAll?100:(st.healed*15);
 if(st.healedTexts.length){
  const curWrong=getLocalWrong().filter(r=>!st.healedTexts.includes(r.question_text));
  writeLocalJson(KG_WRONG_KEY,curWrong);
 }
 const v=getVault();
 v.bonusEarned=(Number(v.bonusEarned)||0)+bonus;
 if(clearedAll)v.redemptionsCleared=(Number(v.redemptionsCleared)||0)+1;
 saveVault(v);
 loadStudent();
 if(window.KGSound)window.KGSound.playSound(clearedAll?'perfect':'claim');
 $('arcadeStage').innerHTML=`<div class="kg-result-hero ${clearedAll?'perfect':''}"><div class="between"><div><span class="pill" style="background:#e9c76d;color:#102a43">${clearedAll?'BOSS REDEMPTION CLEARED':'REDEMPTION COMPLETE'}</span><h2 style="margin:8px 0 2px">+${bonus} Study Points Earned</h2><p class="small" style="color:#dce8f8">${st.isGauntlet?`${st.healed} of ${st.questions.length} gauntlet questions conquered!`:`${st.healed} past mistake(s) healed from your Missed list.`}</p></div><div class="row"><button type="button" onclick="openRedemptionMode()">Play Again</button><button type="button" class="secondary" onclick="exitArcadeMode()">Back to Learn</button></div></div></div>`;
}
function answerArcadeOption(letter){
 if(!arcadeState||arcadeState.locked)return;
 const st=arcadeState;
 const q=st.questions[st.idx];if(!q)return;
 st.locked=true;
 const correct=String(q.correct_answer||'').toUpperCase();
 const ok=letter===correct;
 st.answered+=1;
 recordArcadeQuestionActivity(1);
 document.querySelectorAll('.kg-arcade-option').forEach(btn=>{
  const opt=btn.dataset.opt;
  if(opt===correct)btn.classList.add('correct');
  else if(opt===letter&&!ok)btn.classList.add('wrong');
 });
 if(st.mode==='blitz'){
  const step=window.KGVault.computeBlitzStep(st.combo,ok);
  st.combo=step.nextCombo;
  if(st.combo>st.bestCombo)st.bestCombo=st.combo;
  st.scorePts+=step.deltaPoints;
  if(ok)st.correctCount+=1;
  if(window.KGSound)window.KGSound.playSound(ok?(st.combo>=3?'combo':'correct'):'wrong');
  setTimeout(()=>{
   if(!arcadeState||arcadeState.mode!=='blitz')return;
   st.idx+=1;st.locked=false;
   if(st.idx>=st.questions.length||st.timeLeft<=0)finishBlitzMode();
   else renderArcadeStage();
  },360);
 }else if(st.mode==='survival'){
  if(ok){
   st.streak+=1;st.scorePts+=15;
   if(window.KGSound)window.KGSound.playSound(st.streak>=3?'combo':'correct');
  }else{
   st.lives=Math.max(0,st.lives-1);
   if(window.KGSound)window.KGSound.playSound('wrong');
  }
  setTimeout(()=>{
   if(!arcadeState||arcadeState.mode!=='survival')return;
   st.idx+=1;st.eliminated=[];st.locked=false;
   if(st.lives<=0||st.idx>=st.questions.length)finishSurvivalMode();
   else renderArcadeStage();
  },480);
 }else if(st.mode==='redemption'){
  if(ok){
   st.healed+=1;
   st.healedTexts.push(q.question_text);
   if(window.KGSound)window.KGSound.playSound('correct');
  }else{
   if(window.KGSound)window.KGSound.playSound('wrong');
  }
  setTimeout(()=>{
   if(!arcadeState||arcadeState.mode!=='redemption')return;
   st.idx+=1;st.locked=false;
   if(st.idx>=st.questions.length)finishRedemptionMode();
   else renderArcadeStage();
  },550);
 }
}
function renderArcadeStage(){
 const st=arcadeState,stage=$('arcadeStage');
 if(!st||!stage)return;
 const v=getVault();
 const q=st.questions[st.idx];
 if(!q)return;
 let hudLeft='';
 if(st.mode==='blitz'){
  const mult=st.combo>=8?4:st.combo>=5?3:st.combo>=3?2:1;
  hudLeft=`<span class="kg-clock-badge ${st.timeLeft<=10?'urgent':''}">${getUiIcon('clock','kg-icon-sm')}<b id="arcadeClock">${st.timeLeft}s</b></span><span class="kg-combo-badge">${getUiIcon('zap','kg-icon-sm')} ${mult}x Combo · ${st.scorePts} pts</span><button type="button" class="secondary kg-inline-icon" onclick="useArcadeTimeFreeze()">${getUiIcon('clock','kg-icon-sm')} +10s (${v.powerups?.time_freeze||0})</button><button type="button" class="secondary" onclick="finishBlitzMode()">Finish</button>`;
 }else if(st.mode==='survival'){
  const hearts=[0,1,2].map(n=>`<span class="${n<st.lives?'kg-heart-on':'kg-heart-off'}">${getUiIcon('heart','kg-icon-sm')}</span>`).join('');
  hudLeft=`<span class="kg-hearts-row" aria-label="${st.lives} lives left">${hearts}</span><span class="kg-combo-badge">Streak ${st.streak} · +${st.scorePts} pts</span><button type="button" class="secondary kg-inline-icon" onclick="useArcadeFiftyFifty()">${getUiIcon('zap','kg-icon-sm')} 50/50 (${v.powerups?.fifty_fifty||0})</button><button type="button" class="secondary" onclick="finishSurvivalMode()">Cash Out</button>`;
 }else if(st.mode==='redemption'){
  hudLeft=`<span class="pill">Question ${st.idx+1} of ${st.questions.length}</span><span class="kg-combo-badge">${getUiIcon('shield','kg-icon-sm')} Cleared ${st.healed}</span>`;
 }
 const elim=st.eliminated||[];
 stage.innerHTML=`<div class="kg-arcade-hud">${hudLeft}</div><div class="card"><div class="between"><span class="pill">${safe(q.subject)} · ${safe(q.topic)}</span><span class="small muted">#${st.idx+1}</span></div><h3 style="margin:12px 0;line-height:1.5">${safe(q.question_text)}</h3><div>${['A','B','C','D'].map(letter=>{const isEl=elim.includes(letter);return `<button type="button" data-opt="${letter}" class="kg-arcade-option ${isEl?'kg-option-eliminated':''}" ${isEl?'disabled':''} onclick="answerArcadeOption('${letter}')"><b>${letter}.</b> <span>${safe(q['option_'+letter.toLowerCase()]||'')}</span></button>`}).join('')}</div></div>`;
}

function getFilteredFlashcards(){
 const all=window.KGVault?window.KGVault.FLASHCARDS_DECK:[];
 return flashcardSubject==='All'?all:all.filter(c=>c.subject===flashcardSubject);
}
function openFlashcardsMode(){
 flashcardIndex=0;flashcardFlipped=false;
 openArcadePage('Swipe Flashcards');
 renderFlashcardsStage();
}
function setFlashcardSubject(sub){
 flashcardSubject=sub||'All';flashcardIndex=0;flashcardFlipped=false;
 renderFlashcardsStage();
}
function flipFlashcard(){
 flashcardFlipped=!flashcardFlipped;
 const card=document.querySelector('.kg-flashcard');
 if(card)card.classList.toggle('flipped',flashcardFlipped);
 if(window.KGSound)window.KGSound.playSound('click');
}
function stepFlashcard(delta){
 const deck=getFilteredFlashcards();if(!deck.length)return;
 flashcardIndex=(flashcardIndex+delta+deck.length)%deck.length;
 flashcardFlipped=false;
 renderFlashcardsStage();
}
function markFlashcardMastered(cardId){
 const v=getVault();
 const beforeCount=v.flashcardsMastered.length;
 if(!v.flashcardsMastered.includes(cardId))v.flashcardsMastered.push(cardId);
 const afterCount=v.flashcardsMastered.length;
 const earnedMilestone=Math.floor(afterCount/5)>Math.floor(beforeCount/5);
 if(earnedMilestone)v.bonusEarned=(Number(v.bonusEarned)||0)+15;
 saveVault(v);
 recordArcadeQuestionActivity(1);
 if(window.KGSound)window.KGSound.playSound(earnedMilestone?'claim':'correct');
 loadStudent();
 stepFlashcard(1);
 if(earnedMilestone)showToast('5 Flashcards mastered milestone! +15 study points awarded.');
}
function renderFlashcardsStage(){
 const deck=getFilteredFlashcards();
 const card=deck[flashcardIndex]||deck[0];
 const v=getVault();
 const masteredSet=new Set(v.flashcardsMastered||[]);
 const isMastered=card&&masteredSet.has(card.id);
 const filters=['All','English','Physics','Chemistry','Biology'].map(s=>`<button type="button" class="kg-filter-btn ${flashcardSubject===s?'active':''}" onclick="setFlashcardSubject('${s}')">${s}</button>`).join('');
 $('arcadeStage').innerHTML=`<div class="between"><div><h2 style="margin:0">Concept &amp; Formula Flashcards</h2><p class="small muted" style="margin:2px 0 0">Tap card to flip · Mastered: ${masteredSet.size} / ${(window.KGVault?.FLASHCARDS_DECK||[]).length} (+15 pts every 5)</p></div><button type="button" class="secondary" onclick="exitArcadeMode()">Done</button></div><div class="kg-filter-bar">${filters}</div>${card?`<div class="kg-flashcard-stage"><button type="button" class="kg-flashcard ${flashcardFlipped?'flipped':''}" onclick="flipFlashcard()" aria-label="Flip flashcard"><div class="kg-flashcard-inner"><div class="kg-flashcard-face"><span class="pill" style="margin-bottom:10px">${safe(card.subject)} · ${safe(card.topic)}</span><h3 style="margin:8px 0;font-size:20px">${safe(card.front)}</h3><span class="small muted">Tap card to reveal answer</span></div><div class="kg-flashcard-face kg-flashcard-back"><span class="pill" style="margin-bottom:10px">KEY TAKEAWAY</span><p style="font-size:17px;font-weight:700;max-width:520px">${safe(card.back)}</p><span class="small muted">Tap again to flip back</span></div></div></button></div><div class="between"><div class="row"><button type="button" class="secondary" onclick="stepFlashcard(-1)">Previous</button><span class="small muted">${flashcardIndex+1} of ${deck.length}</span><button type="button" class="secondary" onclick="stepFlashcard(1)">Next</button></div><button type="button" class="${isMastered?'secondary':'good'}" onclick="markFlashcardMastered('${safe(card.id)}')">${isMastered?'Mastered · Next':'Got It · Mark Mastered'}</button></div>`:'<div class="record-empty">No flashcards in this subject.</div>'}`;
}

function avatarDetails(key){
 if(key==='custom_upload'&&profile?.custom_avatar_data)return {key:'custom_upload',label:'Custom Photo',category:'custom',subtitle:'Uploaded portrait'};
 return window.KGIcons?window.KGIcons.resolveAvatarEntry(key):{key:'avatar_bear',label:'Scholar Bear',category:'animals',subtitle:'Steady focus bear'};
}
function setAvatarCategory(cat){
 avatarCategoryFilter=cat||'all';
 document.querySelectorAll('#avatarCategoryFilters .kg-filter-btn').forEach(btn=>{
  const text=btn.textContent.trim().toLowerCase();
  const match=(avatarCategoryFilter==='all'&&text==='all')||(avatarCategoryFilter==='animals'&&text==='animals')||(avatarCategoryFilter==='classes'&&text==='study classes');
  btn.classList.toggle('active',match);
 });
 renderAvatarPicker();
}
function renderFramePicker(){
 const host=$('profileFramePicker');if(!host||!window.KGVault)return;
 const v=getVault();
 const frames=[{frameKey:'frame_none',name:'Default Ring',unlocked:true,cost:0}].concat(
  window.KGVault.VAULT_ITEMS.filter(i=>i.kind==='frame').map(f=>({frameKey:f.frameKey,name:f.name,unlocked:v.unlockedItems.includes(f.id),cost:f.cost}))
 );
 host.innerHTML=frames.map(f=>{
  const eq=v.equippedFrame===f.frameKey;
  if(!f.unlocked)return `<button type="button" class="kg-filter-btn" onclick="closeProfileScreen();openVaultScreen()">${getUiIcon('lock','kg-icon-sm')} ${safe(f.name)} (${f.cost} pts in Vault)</button>`;
  return `<button type="button" class="kg-filter-btn ${eq?'active':''}" onclick="equipAvatarFrame('${safe(f.frameKey)}')">${safe(f.name)}${eq?' (Active)':''}</button>`;
 }).join('');
}
function renderAvatarPicker(){
 const el=$('avatarPicker');if(!el)return;
 const catalog=window.KGIcons?window.KGIcons.AVATAR_CATALOG:[];
 const items=avatarCategoryFilter==='all'?catalog:catalog.filter(a=>a.category===avatarCategoryFilter);
 const v=getVault();
 const vaultMap=new Map((window.KGVault?.VAULT_ITEMS||[]).map(i=>[i.id,i]));
 let html='';
 if(profile?.custom_avatar_data&&avatarCategoryFilter==='all'){
  const isCust=selectedAvatarKey==='custom_upload';
  html+=`<button type="button" class="avatar-choice ${isCust?'selected':''}" onclick="setMyAvatar('custom_upload')" aria-pressed="${isCust}"><span class="social-avatar">${renderUserAvatarHtml('custom_upload',profile.custom_avatar_data)}</span><span class="avatar-choice-text"><b>Uploaded Photo</b><small>Your custom picture</small></span></button>`;
 }
 html+=items.map(a=>{
  const sel=selectedAvatarKey===a.key;
  const locked=Boolean(a.rare&&!v.unlockedItems.includes(a.key));
  const vItem=vaultMap.get(a.key);
  if(locked){
   return `<button type="button" class="avatar-choice" style="opacity:.78" onclick="closeProfileScreen();openVaultScreen()"><span class="social-avatar">${a.svg}</span><span class="avatar-choice-text"><b>${safe(a.label)}</b><small>${getUiIcon('lock','kg-icon-sm')} Unlock in Vault (${vItem?vItem.cost:200} pts)</small></span></button>`;
  }
  return `<button type="button" class="avatar-choice ${sel?'selected':''}" onclick="setMyAvatar('${a.key}')" aria-pressed="${sel}"><span class="social-avatar">${a.svg}</span><span class="avatar-choice-text"><b>${safe(a.label)}${a.rare?' · Rare':''}</b><small>${safe(a.subtitle||'')}</small></span></button>`;
 }).join('');
 el.innerHTML=html;
 const hero=$('profileHeroAvatar');if(hero)hero.innerHTML=renderUserAvatarHtml(selectedAvatarKey,profile?.custom_avatar_data);
 syncHeaderIdentity();
}
function loadMyAvatar(){
 selectedAvatarKey=profile?.avatar_key||'avatar_bear';
 const status=$('avatarStatus');if(status)status.textContent='Choose an animal, study class avatar, or upload your own photo.';
 renderAvatarPicker();
 renderFramePicker();
}
function setMyAvatar(key){
 const v=getVault();
 const entry=window.KGIcons?.AVATAR_CATALOG.find(a=>a.key===key);
 if(key!=='custom_upload'&&!entry)return showToast('That avatar selection is not valid.');
 if(entry?.rare&&!v.unlockedItems.includes(entry.key)){closeProfileScreen();openVaultScreen();return;}
 if(key==='custom_upload'&&!profile?.custom_avatar_data)return showToast('Upload a custom photo first.');
 selectedAvatarKey=key;profile.avatar_key=key;saveLocalProfile(profile);updateStoredAccountFields({avatar_key:key});renderAvatarPicker();
 const status=$('avatarStatus');if(status)status.textContent='Avatar saved to your profile.';
 showToast('Your avatar has been saved.');
}
function resizeImageFile(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('Could not read file.'));
  reader.onload=()=>{
   const img=new Image();
   img.onerror=()=>reject(new Error('Invalid image format.'));
   img.onload=()=>{
    const size=240,canvas=document.createElement('canvas');
    canvas.width=size;canvas.height=size;
    const ctx=canvas.getContext('2d');
    const minSide=Math.min(img.width,img.height);
    const sx=(img.width-minSide)/2,sy=(img.height-minSide)/2;
    ctx.drawImage(img,sx,sy,minSide,minSide,0,0,size,size);
    resolve(canvas.toDataURL('image/jpeg',0.82));
   };
   img.src=String(reader.result||'');
  };
  reader.readAsDataURL(file);
 });
}
async function handleAvatarUpload(ev){
 const file=ev?.target?.files?.[0];if(!file)return;
 if(!file.type.startsWith('image/'))return showToast('Please choose an image file (PNG, JPG, or WebP).');
 try{
  const dataUrl=await resizeImageFile(file);
  profile.custom_avatar_data=dataUrl;
  profile.avatar_key='custom_upload';
  selectedAvatarKey='custom_upload';
  if(!Array.isArray(profile.gallery))profile.gallery=[];
  profile.gallery=[{id:'pic-'+Date.now(),dataUrl,created_at:new Date().toISOString()},...profile.gallery].slice(0,6);
  saveLocalProfile(profile);
  renderAvatarPicker();renderProfileGallery();
  if($('avatarStatus'))$('avatarStatus').textContent='Custom profile picture uploaded and applied!';
  showToast('Custom profile photo saved.');
 }catch(e){showToast('Could not upload photo: '+e.message)}
 finally{if(ev?.target)ev.target.value=''}
}
function useGalleryPhoto(id){
 const item=(profile?.gallery||[]).find(x=>x.id===id);if(!item)return;
 profile.custom_avatar_data=item.dataUrl;profile.avatar_key='custom_upload';selectedAvatarKey='custom_upload';
 saveLocalProfile(profile);renderAvatarPicker();showToast('Profile photo updated from gallery.');
}
function removeGalleryPhoto(id){
 if(!Array.isArray(profile?.gallery))return;
 const removing=(profile.gallery.find(x=>x.id===id)||{}).dataUrl;
 profile.gallery=profile.gallery.filter(x=>x.id!==id);
 if(profile.custom_avatar_data===removing){
  profile.custom_avatar_data=profile.gallery[0]?.dataUrl||'';
  if(!profile.custom_avatar_data&&profile.avatar_key==='custom_upload'){profile.avatar_key='avatar_bear';selectedAvatarKey='avatar_bear';}
 }
 saveLocalProfile(profile);renderAvatarPicker();renderProfileGallery();
 showToast('Photo removed from gallery.');
}
function renderProfileGallery(){
 const host=$('profileGalleryWrap');const countEl=$('profileGalleryCount');if(!host)return;
 const pics=Array.isArray(profile?.gallery)?profile.gallery:[];
 if(countEl)countEl.textContent=pics.length+' item'+(pics.length===1?'':'s');
 if(!pics.length){
  host.innerHTML=`<div class="profile-gallery-empty"><div><div class="student-gold" style="margin-bottom:6px">${getUiIcon('gallery','kg-icon-lg')}</div><b>No uploaded photos yet</b><div class="small">Upload a custom profile picture above to save it here.</div></div></div>`;
  return;
 }
 host.innerHTML=pics.map(item=>`<div class="profile-gallery-tile"><img src="${item.dataUrl}" alt="Uploaded profile picture"/><div class="profile-gallery-actions"><button type="button" onclick="useGalleryPhoto('${safe(item.id)}')">Use</button><button type="button" class="secondary" onclick="removeGalleryPhoto('${safe(item.id)}')">Delete</button></div></div>`).join('');
}
function hallOfFameMedalHtml(rank,medal){
 const m=String(medal||'').toLowerCase();
 if(m==='gold'||Number(rank)===1)return `<span class="kg-inline-icon">${window.KGIcons?window.KGIcons.medalSvg(1):''} Gold</span>`;
 if(m==='silver'||Number(rank)===2)return `<span class="kg-inline-icon">${window.KGIcons?window.KGIcons.medalSvg(2):''} Silver</span>`;
 if(m==='bronze'||Number(rank)===3)return `<span class="kg-inline-icon">${window.KGIcons?window.KGIcons.medalSvg(3):''} Bronze</span>`;
 return '—';
}
function renderHallOfFame(payload,type){
 const el=$('hallOfFameResults');if(!el)return;
 const result=payload&&typeof payload==='object'?payload:{};
 const rows=Array.isArray(result.entries)?result.entries:[];
 const start=result.period_start||'',end=result.period_end||'';
 const archived=result.archived===true;
 const title=type==='weekly'?'Weekly Hall of Fame':'Monthly Hall of Fame';
 let html=`<div class="hof-period-note">${safe(title)} · ${safe(start)} to ${safe(end)} · ${archived?'Archived results':'Live standings'}</div>`;
 if(!rows.length){el.innerHTML=html+`<div class="hof-empty"><div class="student-gold" style="margin-bottom:8px">${getUiIcon('compete','kg-icon-lg')}</div><b>The podium is waiting for its first champion.</b><p class="small">No verified completed Daily Challenge results have been recorded for this period yet. Submit a challenge to enter the competition.</p></div>`;return}
 const top=rows.filter(r=>Number(r.rank)>=1&&Number(r.rank)<=3).sort((a,b)=>Number(a.rank)-Number(b.rank));
 const medalFor=rank=>window.KGIcons?window.KGIcons.medalSvg(rank):getUiIcon('medal','kg-icon-lg');
 const podium=[top.find(r=>Number(r.rank)===2),top.find(r=>Number(r.rank)===1),top.find(r=>Number(r.rank)===3)];
 html+='<div class="hof-podium">'+podium.map((r,i)=>{
  const label=i===0?'2ND PLACE':i===1?'CHAMPION':'3RD PLACE';
  if(!r)return `<div class="hof-podium-person"><div class="hof-podium-medal">${getUiIcon('sparkles','kg-icon')}</div><div class="hof-podium-rank">${label}</div><div class="hof-podium-name">Awaiting champion</div><div class="hof-podium-points">— pts</div><div class="hof-podium-base"></div></div>`;
  const rank=Number(r.rank)||0;
  return `<div class="hof-podium-person"><div class="hof-podium-medal">${medalFor(rank)}</div><div class="hof-podium-rank">${rank===1?'CHAMPION':rank===2?'2ND PLACE':'3RD PLACE'}</div><div class="hof-podium-name" title="${safe(r.username||'Student')}">${safe(r.username||'Student')}</div><div class="hof-podium-points">${safe(r.points??0)} pts</div><div class="hof-podium-base"></div></div>`;
 }).join('')+'</div>';
 html+='<div class="hof-stage-label">COMPETITION RANKINGS</div><div class="hof-table-wrap"><table class="hof-table"><thead><tr><th>Rank</th><th>Student</th><th>Points</th><th>Accuracy</th><th>Challenges</th><th>Award</th></tr></thead><tbody>';
 html+=rows.map(r=>{const rank=Number(r.rank)||0;const highlight=rank<=10?' class="hof-top-ten"':'';return `<tr${highlight}><td class="hof-rank">${safe(rank)}</td><td>${safe(r.username||'Student')}</td><td><b>${safe(r.points??0)}</b></td><td>${safe(r.accuracy??0)}%</td><td>${safe(r.completed_challenges??0)}</td><td class="hof-medal">${hallOfFameMedalHtml(rank,r.medal)}</td></tr>`}).join('');
 html+='</tbody></table></div>';
 if(type==='monthly')html+='<p class="hof-period-note">The top 10 are highlighted. All ranked students are shown below them.</p>';
 el.innerHTML=html;
}
function buildLocalHallOfFamePayload(type){
 const dailyEntries=Object.entries(getLocalDailyMap()).map(([date,val])=>({date,...val}));
 const now=new Date();
 const filtered=dailyEntries.filter(x=>{
  const d=new Date(x.date+'T00:00:00Z');
  const diff=(now.getTime()-d.getTime())/86400000;
  return type==='weekly'?diff<=7:diff<=31;
 });
 const entries=[];
 if(filtered.length){
  const totalScore=filtered.reduce((a,x)=>a+Number(x.score||0),0);
  const totalQ=filtered.reduce((a,x)=>a+Number(x.total||20),0);
  const acc=totalQ?Math.round(totalScore/totalQ*100):0;
  const pts=filtered.reduce((a,x)=>a+Number(x.points_earned||Number(x.score||0)*10),0);
  entries.push({rank:1,username:profile?.username||'student',points:pts,accuracy:acc,completed_challenges:filtered.length,medal:'Gold'});
 }
 return{period_start:todayDateKey(),period_end:todayDateKey(),archived:false,entries};
}
function loadHallOfFame(type='weekly'){
 const el=$('hallOfFameResults');
 const weekly=$('hofWeeklyTab'),monthly=$('hofMonthlyTab');
 if(weekly)weekly.classList.toggle('active',type==='weekly');
 if(monthly)monthly.classList.toggle('active',type==='monthly');
 if(el)renderHallOfFame(buildLocalHallOfFamePayload(type),type);
}
function loadFriendsHub(){
 loadMyFriends();
 loadFriendRequests('incoming');
 loadFriendRequests('outgoing');
 loadDailyLeaderboard();
 loadHallOfFame('weekly');
}
function searchStudents(){const query=$('friendSearch')?.value.trim()||'';const el=$('friendSearchResults');if(!el)return;if(query.length<3){el.innerHTML='<div class="record-empty">Enter at least 3 characters to search.</div>';return}el.innerHTML='<div class="record-empty">No matching students found.</div>'}
function loadFriendRequests(direction){const id=direction==='incoming'?'incomingFriendRequests':'outgoingFriendRequests';const el=$(id);if(el)el.innerHTML='<div class="record-empty">No '+(direction==='incoming'?'incoming':'outgoing')+' requests.</div>'}
function loadMyFriends(){const el=$('myFriendsList');if(el)el.innerHTML='<div class="record-empty">No friends added yet.</div>'}
let profileScreenReturn='friends';
function buildAchievementBadgesHtml(){
 const attempts=getLocalAttempts();
 const streak=window.KGStudy?window.KGStudy.computeStudyStreak(attempts):0;
 const analytics=window.KGStudy?window.KGStudy.computeProgressAnalytics(attempts):{totalExams:0,perfectExams:0,topics:[]};
 const badges=[
  {unlocked:streak>=2,icon:'flame',title:'Consistency Flame',desc:streak>=2?`${streak}d streak active`:'Build a 2+ day streak'},
  {unlocked:analytics.perfectExams>=1,icon:'target',title:'Perfect Mastery',desc:analytics.perfectExams>=1?`${analytics.perfectExams} perfect exam(s)`:'Score 100% on an exam'},
  {unlocked:analytics.topics.length>=2,icon:'learn',title:'Topic Conqueror',desc:analytics.topics.length>=2?`${analytics.topics.length} topics practised`:'Practise 2+ distinct topics'},
  {unlocked:analytics.totalExams>=3,icon:'bolt',title:'Dedicated Scholar',desc:analytics.totalExams>=3?`${analytics.totalExams} exams completed`:'Complete 3 exams'}
 ];
 return badges.map(b=>`<div class="hof-achievement-badge" style="${b.unlocked?'border-color:#e9c76d;':''}"><span class="hof-achievement-lock" title="${b.unlocked?'Unlocked':'Locked'}">${getUiIcon(b.unlocked?'check':'lock','kg-icon-sm')}</span><div class="hof-achievement-emblem">${getUiIcon(b.icon,'kg-icon-lg')}</div><b>${b.title}</b><span>${b.desc}</span></div>`).join('');
}
function profileScreenShell(){
 const currentTheme=document.documentElement.getAttribute('data-theme')||'dark';
 const soundEnabled=window.KGSound?window.KGSound.isSoundEnabled():true;
 return `<div class="profile-hero"><div class="row"><span id="profileHeroAvatar" class="social-avatar"></span><div><h2 id="profileHeroName" style="margin:0">Student profile</h2><div id="profileHeroUsername" class="muted"></div><div id="profileHeroStatus" class="small muted"></div></div></div></div><div class="profile-stat-grid" id="profileStatGrid"></div><div class="social-section hof-achievement-showcase"><div class="between"><h3 class="kg-inline-icon">${getUiIcon('medal')} Achievement collection</h3><span class="pill">Live Progress</span></div><p class="small muted">Earn achievement badges by completing practice exams, perfect scores, and multi-topic drills.</p><div class="hof-achievement-grid" id="profileAchievementsGrid">${buildAchievementBadgesHtml()}</div></div><div class="social-section"><div class="between"><h3 class="kg-inline-icon">${getUiIcon('gallery')} Gallery</h3><span class="pill" id="profileGalleryCount">0 items</span></div><div class="profile-gallery" id="profileGalleryWrap"></div></div><div id="profileEditArea"></div><div class="social-section"><div class="between"><div><h3 class="kg-inline-icon" style="margin:0">${getUiIcon('sliders')} Appearance theme</h3><p class="small muted" style="margin:4px 0 0">Switch between Navy Dark Mode and Clean Daylight Mode.</p></div><button id="profileThemeSwitch" class="kg-theme-switch kg-theme-switch-inline" type="button" role="switch" aria-checked="${currentTheme==='dark'}" onclick="toggleSiteTheme()"><span class="kg-switch-track" aria-hidden="true">${getUiIcon('sun','kg-icon-sm')}${getUiIcon('moon','kg-icon-sm')}<span class="kg-switch-thumb"></span></span><span id="profileThemeLabel">${currentTheme==='dark'?'Dark':'Light'}</span></button></div><div class="between" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)"><div><h3 class="kg-inline-icon" style="margin:0">${getUiIcon(soundEnabled?'volumeOn':'volumeOff')} Study sound effects</h3><p class="small muted" style="margin:4px 0 0">Optional celebration chimes and combo sound cues.</p></div><button id="profileSoundSwitch" class="kg-sound-btn" type="button" role="switch" aria-checked="${soundEnabled}" onclick="toggleSoundPref()"><span id="profileSoundLabel">${soundEnabled?'On':'Off'}</span></button></div></div>`;
}
function openProfileScreen(){ $('profileScreenContent').innerHTML=profileScreenShell();$('profileScreen').classList.remove('hidden');document.body.style.overflow='hidden'; }
function closeProfileScreen(){ $('profileScreen').classList.add('hidden');const target=profileScreenReturn==='friends'?'friends':'home';$('student-'+target).classList.remove('hidden');document.body.style.overflow=target==='friends'?'hidden':'';document.querySelectorAll('#studentTabs button').forEach((b,i)=>b.classList.toggle('active',i===(target==='friends'?2:0)));}
function openMyProfile(){
 profileScreenReturn='home';openProfileScreen();
 const attempts=getLocalAttempts();
 const analytics=window.KGStudy?window.KGStudy.computeProgressAnalytics(attempts):{totalPoints:0};
 const vault=getVault();
 const wallet=window.KGVault?window.KGVault.computePointsWallet(analytics.totalPoints||0,vault):{available:analytics.totalPoints||0,lifetimeEarned:analytics.totalPoints||0};
 const rank=window.KGVault?window.KGVault.computeScholarRank(wallet.lifetimeEarned):{title:'Fresh Candidate',badge:'Tier I'};
 const soBtn=$('profileSignOutBtn');
 if(soBtn){
  soBtn.innerHTML=getUiIcon(isGuestSession()?'logIn':'logOut','kg-icon-sm')+(isGuestSession()?' Sign In / Register':' Sign Out');
  soBtn.className=(isGuestSession()?'good':'danger')+' kg-inline-icon';
 }
 $('profileHeroAvatar').innerHTML=renderUserAvatarHtml(selectedAvatarKey,profile?.custom_avatar_data);
 $('profileHeroName').textContent=profile?.full_name||'Student';
 $('profileHeroUsername').textContent='@'+(profile?.username||'student');
 $('profileHeroStatus').textContent=avatarDetails(selectedAvatarKey).label+' · '+rank.title+' ('+rank.badge+')';
 $('profileStatGrid').innerHTML=`<div class="profile-stat"><span class="small muted">Wallet balance</span><b>${wallet.available||0} pts</b></div><div class="profile-stat"><span class="small muted">Scholar rank</span><b>${safe(rank.title)}</b></div><div class="profile-stat"><span class="small muted">Competition rank</span><b id="profileCompetitionRank">Loading…</b></div>`;
 const acctInfo=isGuestSession()
  ?`<div class="social-section between"><div><h3 style="margin:0 0 4px">Guest Session</h3><p class="small muted" style="margin:0">Create an account or sign in to protect your progress under your own profile.</p></div><button type="button" class="kg-inline-icon" onclick="openAuthFromGuest()">${getUiIcon('userPlus','kg-icon-sm')} Create Account</button></div>`
  :`<div class="social-section between"><div><h3 style="margin:0 0 4px">Account &amp; Security</h3><p class="small muted" style="margin:0">Signed in as <b>@${safe(profile?.username)}</b> · ${safe(activeAccount?.email||profile?.email||'')}</p></div><button type="button" class="secondary kg-inline-icon" onclick="signOut('login')">${getUiIcon('logOut','kg-icon-sm')} Switch Account</button></div>`;
 $('profileStatGrid').insertAdjacentHTML('afterend',acctInfo+`<div class="social-section hof-profile-card" id="profileHallOfFame"><div class="hof-profile-rank-icon">${getUiIcon('compete','kg-icon-lg')}</div><h3>Hall of Fame standing</h3><p class="small muted">Loading your results…</p></div>`);
 $('profileEditArea').innerHTML=`<div class="social-section profile-edit"><h3>Edit profile</h3><label>Username</label><input id="profileUsername" maxlength="20" autocomplete="username" value="${safe(profile?.username||'')}"><button class="secondary" onclick="saveUsername()">Save username</button><label>Full name</label><input id="profileName" value="${safe(profile?.full_name||'')}"><button onclick="saveProfile()">Save profile</button><div class="social-section"><h3 class="kg-inline-icon">${getUiIcon('crown')} Avatar frames</h3><p class="small muted">Unlock glowing profile rings from the Rewards Vault and equip one here.</p><div id="profileFramePicker" class="kg-filter-bar"></div><h3 class="kg-inline-icon" style="margin-top:16px">${getUiIcon('sparkles')} Choose your avatar</h3><p class="small muted">Select a study class badge, an animal companion like Scholar Bear, a rare Vault avatar, or upload your own portrait photo.</p><div class="avatar-upload-bar"><label class="kg-upload-btn" for="avatarUploadInput">${getUiIcon('upload','kg-icon-sm')} Upload profile photo</label><input id="avatarUploadInput" type="file" accept="image/*" style="display:none" onchange="handleAvatarUpload(event)"><span class="small muted">Square cropped automatically &amp; saved to your gallery.</span></div><div id="avatarCategoryFilters" class="kg-filter-bar" role="group" aria-label="Filter avatars by category"><button type="button" class="kg-filter-btn active" onclick="setAvatarCategory('all')">All</button><button type="button" class="kg-filter-btn" onclick="setAvatarCategory('animals')">Animals</button><button type="button" class="kg-filter-btn" onclick="setAvatarCategory('classes')">Study Classes</button></div><div id="avatarPicker" class="avatar-picker-grid"></div><p id="avatarStatus" class="small muted" aria-live="polite"></p></div></div>`;
 avatarCategoryFilter='all';
 loadMyAvatar();renderProfileGallery();loadProfileHallOfFame();syncSoundButton();
}
function loadProfileHallOfFame(){
 const el=$('profileHallOfFame'),rankEl=$('profileCompetitionRank');if(!el)return;
 const weekly=buildLocalHallOfFamePayload('weekly').entries,monthly=buildLocalHallOfFamePayload('monthly').entries;
 const weeklyMe=weekly[0],monthlyMe=monthly[0];
 if(rankEl)rankEl.textContent=weeklyMe?'#'+weeklyMe.rank:'Not ranked yet';
 const standing=(row,period)=>row?`<div class="profile-stat"><span class="small muted">${period}</span><b>#${safe(row.rank)} · ${safe(row.points)} pts</b><span class="small muted">${safe(row.accuracy)}% accuracy · ${safe(row.completed_challenges)} challenge(s)</span></div>`:`<div class="profile-stat"><span class="small muted">${period}</span><b>No score yet</b><span class="small muted">Complete a Daily Challenge to earn points.</span></div>`;
 el.innerHTML=`<h3 class="kg-inline-icon">${getUiIcon('compete')} Hall of Fame standing</h3><div class="profile-stat-grid">${standing(weeklyMe,'This week')}${standing(monthlyMe,'This month')}</div><button class="secondary" type="button" id="profileOpenLeaderboards">Open full leaderboards</button>`;
 const openBtn=$('profileOpenLeaderboards');if(openBtn)openBtn.onclick=()=>{closeProfileScreen();studentPage('friends',document.querySelector('#studentTabs button:nth-child(3)'));};
}



function applySiteTheme(theme){
 const selected=theme==='light'?'light':'dark';
 document.documentElement.setAttribute('data-theme',selected);
 const btn=document.getElementById('themeToggle');
 if(btn){
  btn.setAttribute('aria-checked',selected==='dark'?'true':'false');
  btn.setAttribute('aria-label',selected==='dark'?'Switch to light theme':'Switch to dark theme');
  const lbl=document.getElementById('themeSwitchLabel');
  if(lbl)lbl.textContent=selected==='dark'?'Dark':'Light';
 }
 const pBtn=document.getElementById('profileThemeSwitch');
 if(pBtn){
  pBtn.setAttribute('aria-checked',selected==='dark'?'true':'false');
  const pLbl=document.getElementById('profileThemeLabel');
  if(pLbl)pLbl.textContent=selected==='dark'?'Dark':'Light';
 }
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',selected==='dark'?'#080e19':'#102a43');
 try{localStorage.setItem('kgjs_theme',selected)}catch(e){}
}
function toggleSiteTheme(){const current=document.documentElement.getAttribute('data-theme')||'dark';applySiteTheme(current==='dark'?'light':'dark')}
(function initSiteTheme(){let saved='dark';try{saved=localStorage.getItem('kgjs_theme')||'dark'}catch(e){}applySiteTheme(saved)})();

const arena = createArenaController({
  getSb: () => sb,
  getUser: () => user,
  safe,
  showToast,
  renderUserAvatarHtml,
  getUiIcon,
  studentPage
});

Object.assign(window, {
  $,
  safe,
  adminEditQuestion,
  adminPage,
  adminSetQuestionArchived,
  answerArcadeOption,
  applySiteTheme,
  beginExam,
  bookmark,
  calcPress,
  cancelDailyChallenge,
  cancelExamSetup,
  cancelManualQuestionEdit,
  claimQuestReward,
  closeExamView,
  closeFriendsScreen,
  closeProfileScreen,
  confirmDailyChallenge,
  confirmExit,
  continueExam,
  downloadDailyTemplate,
  downloadTemplate,
  enterGuestMode,
  equipAvatarFrame,
  equipVaultAvatar,
  exitArcadeMode,
  filterExamBySubject,
  filterTopicBrowserSubject,
  finishBlitzMode,
  finishSurvivalMode,
  flipFlashcard,
  focusExamQuestion,
  handleAvatarUpload,
  handleCustomDurationInput,
  handleExamSubjectChange,
  handleLoginSubmit,
  handleResetPasswordSubmit,
  handleSignupSubmit,
  handleSignupUsernameInput,
  handleTimerModeChange,
  jumpToExamQuestion,
  launchWeakestTopicDrill,
  loadAdmin,
  loadAdminDailyResults,
  loadAdminQuestionBank,
  loadCollector,
  loadDaily,
  loadDailyLeaderboard,
  loadHallOfFame,
  loadMyFriends,
  loadSaved,
  lockWorkspace,
  markFlashcardMastered,
  navigateAppRoute,
  openAuthFromGuest,
  openBlitzMode,
  openCommunityHub,
  openCustomTopicBrowser,
  openFlashcardsMode,
  openFormulaModal,
  openHeaderAccount,
  openRedemptionMode,
  openSurvivalMode,
  openTopicBrowserSubject,
  openVaultScreen,
  prefillLoginAccount,
  previewAdminBulk,
  previewBulk,
  previewDailyBulk,
  publishChallenge,
  purchaseVaultItem,
  removeGalleryPhoto,
  removeSavedItem,
  renderFilteredHistory,
  renderTopicBrowserTopics,
  reportQuestion,
  requestExit,
  resolveAdminReport,
  reviewAttempt,
  reviewBatch,
  saveProfile,
  saveUsername,
  scheduleAdminQuestionSearch,
  searchStudents,
  selectAllGeneralSubjects,
  selectBrowserTopic,
  selectSignupAvatar,
  setAnswer,
  setAvatarCategory,
  setExamToolTab,
  setFlashcardSubject,
  setGeneralSubjectCount,
  setHistorySubjectFilter,
  setMyAvatar,
  setSavedSubjectFilter,
  setVaultFilter,
  showDailyChallengeWarning,
  signOut,
  signOutFromProfile,
  startExam,
  startSavedDrill,
  stepFlashcard,
  studentPage,
  submitAdminImport,
  submitBatch,
  submitDailyImport,
  submitExam,
  submitManualQuestion,
  submitSingleCollectorQuestion,
  submitWorkspaceGate,
  switchAuthMode,
  syncDurationControl,
  toggleCustomTopic,
  toggleExamPause,
  toggleExamTools,
  toggleGeneralSubject,
  togglePasswordField,
  toggleSiteTheme,
  toggleSoundPref,
  topicBrowserBack,
  updateSignupPasswordMeter,
  updateSignupUtmeReadout,
  updateUtmeTarget,
  useArcadeFiftyFifty,
  useArcadeTimeFreeze,
  useFiftyFiftyExam,
  useGalleryPhoto,
  useTimeFreezeExam,
  ...arena
});

export function bootApp() {
  if (document.readyState === "loading") {
    addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}

