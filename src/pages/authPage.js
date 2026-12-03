// Student Sign In, Registration, and Password Reset Gate template

export function renderAuthGateHtml() {
  return `<section id="authGate" class="kg-auth-shell" aria-label="Student sign in and registration">
 <div class="kg-auth-showcase">
  <div class="row" style="gap:10px"><span data-app-emblem-lg="1"></span><span class="small" style="color:#f0d58d;font-weight:800;letter-spacing:.12em">UTME CBT PREPARATION</span></div>
  <h1>Study smarter. Climb every Scholar Rank.</h1>
  <p class="lead">Sign in to keep your XP, daily quests, Rewards Vault unlocks, and UTME predictor separate and saved under your own student profile.</p>
  <div class="kg-auth-highlights">
   <div class="kg-auth-hl"><span class="kg-auth-hl-icon" data-ui-icon="target"></span><div><b>UTME 400 Predictor &amp; Weak-Spot Drills</b><span>Estimate your UTME score by subject and conquer weak topics for bonus points.</span></div></div>
   <div class="kg-auth-hl"><span class="kg-auth-hl-icon" data-ui-icon="zap"></span><div><b>60-Second Blitz, Survival &amp; Flashcards</b><span>Stack combo multipliers up to 4x, protect streaks, and flip key formulas.</span></div></div>
   <div class="kg-auth-hl"><span class="kg-auth-hl-icon" data-ui-icon="gift"></span><div><b>Rewards Vault &amp; Custom Companions</b><span>Unlock 50/50 eliminations, Time Freezes, glowing frames, and rare avatars.</span></div></div>
   <div class="kg-auth-hl"><span class="kg-auth-hl-icon" data-ui-icon="calculator"></span><div><b>Live CBT Tools &amp; Formula Sheet</b><span>Built-in scientific calculator and quick constants inside timed practice.</span></div></div>
  </div>
  <div id="authSavedAccounts" class="kg-auth-saved-wrap hidden">
   <div class="small" style="color:#f0d58d;font-weight:800">SAVED ACCOUNTS ON THIS DEVICE</div>
   <div id="authSavedAccountsList" class="kg-auth-saved-grid"></div>
  </div>
 </div>
 <div class="kg-auth-card">
  <div class="kg-auth-tabs" role="tablist" aria-label="Authentication mode">
   <button type="button" id="tabLogin" class="active" role="tab" aria-selected="true" onclick="switchAuthMode('login')">Sign In</button>
   <button type="button" id="tabSignup" role="tab" aria-selected="false" onclick="switchAuthMode('signup')">Create Account</button>
  </div>
  <div id="authMessage" class="kg-auth-msg hidden" role="status" aria-live="polite"></div>

  <form id="loginPanel" onsubmit="event.preventDefault();handleLoginSubmit()" novalidate>
   <h2 style="margin:0 0 4px">Welcome back</h2>
   <p class="small muted" style="margin:0 0 14px">Sign in with your email address or username.</p>
   <label for="loginIdentifier">Email or username</label>
   <input id="loginIdentifier" type="text" autocomplete="username" placeholder="e.g. ada_scholar or you@example.com" required>
   <label for="loginPassword">Password</label>
   <div class="kg-pw-wrap">
    <input id="loginPassword" type="password" autocomplete="current-password" placeholder="Enter your password" required>
    <button type="button" class="kg-pw-eye" onclick="togglePasswordField('loginPassword',this)" aria-label="Show password"></button>
   </div>
   <div class="between" style="margin:12px 0 16px">
    <label class="kg-check-inline"><input type="checkbox" id="rememberMeCheck" checked> Keep me signed in</label>
    <button type="button" class="kg-link-btn" onclick="switchAuthMode('reset')">Forgot password?</button>
   </div>
   <button type="submit" id="loginSubmitBtn" class="kg-inline-icon" style="width:100%;justify-content:center;min-height:44px" data-ui-icon-before="logIn">Sign In</button>
   <div class="kg-auth-divider">or</div>
   <button type="button" id="guestContinueBtn" class="secondary" style="width:100%;min-height:42px" onclick="enterGuestMode()">Continue as Guest</button>
  </form>

  <form id="signupPanel" class="hidden" onsubmit="event.preventDefault();handleSignupSubmit()" novalidate>
   <h2 style="margin:0 0 4px">Create your study account</h2>
   <p class="small muted" style="margin:0 0 12px">Personalize your UTME score goal and starter companion right away.</p>
   <div class="kg-auth-row2">
    <div>
     <label for="signupName">Full name</label>
     <input id="signupName" type="text" autocomplete="name" maxlength="50" placeholder="e.g. Adaobi Okafor" required>
    </div>
    <div>
     <label for="signupUsername">Username</label>
     <input id="signupUsername" type="text" autocomplete="username" maxlength="20" placeholder="e.g. ada_scholar" oninput="handleSignupUsernameInput()" required>
     <div id="signupUsernameHint" class="small muted" style="margin-top:3px">3–20 letters, numbers, or underscores.</div>
    </div>
   </div>
   <label for="signupEmail">Email address</label>
   <input id="signupEmail" type="email" autocomplete="email" placeholder="you@example.com" required>
   <label for="signupTargetUtme">Your target UTME score</label>
   <div class="kg-utme-slider-row">
    <input id="signupTargetUtme" type="range" min="120" max="400" step="5" value="280" oninput="updateSignupUtmeReadout()">
    <span id="signupTargetLabel" class="kg-utme-readout">280 / 400</span>
   </div>
   <label style="margin-top:12px">Choose your starter companion</label>
   <div id="signupAvatarGrid" class="kg-signup-avatars" role="group" aria-label="Starter avatar options"></div>
   <label for="signupPassword">Password</label>
   <div class="kg-pw-wrap">
    <input id="signupPassword" type="password" autocomplete="new-password" placeholder="At least 6 characters" oninput="updateSignupPasswordMeter()" required>
    <button type="button" class="kg-pw-eye" onclick="togglePasswordField('signupPassword',this)" aria-label="Show password"></button>
   </div>
   <div id="signupStrengthWrap" class="kg-strength-wrap">
    <div class="kg-strength-bars"><span id="pwBar1"></span><span id="pwBar2"></span><span id="pwBar3"></span><span id="pwBar4"></span></div>
    <div id="signupStrengthLabel" class="small muted">Password strength: Too short</div>
   </div>
   <label for="signupConfirm">Confirm password</label>
   <div class="kg-pw-wrap">
    <input id="signupConfirm" type="password" autocomplete="new-password" placeholder="Re-enter password" required>
    <button type="button" class="kg-pw-eye" onclick="togglePasswordField('signupConfirm',this)" aria-label="Show confirm password"></button>
   </div>
   <div id="importGuestProgressWrap" class="hidden" style="margin-top:12px">
    <label class="kg-check-inline"><input type="checkbox" id="importGuestProgressCheck" checked> Bring my existing guest progress into this account</label>
   </div>
   <button type="submit" id="signupSubmitBtn" class="kg-inline-icon" style="width:100%;justify-content:center;min-height:44px;margin-top:16px" data-ui-icon-before="userPlus">Create Account &amp; Start</button>
   <div class="kg-auth-divider">or</div>
   <button type="button" class="secondary" style="width:100%;min-height:42px" onclick="enterGuestMode()">Continue as Guest</button>
  </form>

  <form id="resetPanel" class="hidden" onsubmit="event.preventDefault();handleResetPasswordSubmit()" novalidate>
   <h2 style="margin:0 0 4px">Reset your password</h2>
   <p class="small muted" style="margin:0 0 12px">Confirm your registered username and email on this device to set a new password.</p>
   <label for="resetUsername">Username</label>
   <input id="resetUsername" type="text" maxlength="20" placeholder="e.g. ada_scholar" required>
   <label for="resetEmail">Registered email</label>
   <input id="resetEmail" type="email" placeholder="you@example.com" required>
   <label for="resetPassword">New password</label>
   <div class="kg-pw-wrap">
    <input id="resetPassword" type="password" autocomplete="new-password" placeholder="At least 6 characters" required>
    <button type="button" class="kg-pw-eye" onclick="togglePasswordField('resetPassword',this)" aria-label="Show new password"></button>
   </div>
   <label for="resetConfirm">Confirm new password</label>
   <div class="kg-pw-wrap">
    <input id="resetConfirm" type="password" autocomplete="new-password" placeholder="Re-enter new password" required>
    <button type="button" class="kg-pw-eye" onclick="togglePasswordField('resetConfirm',this)" aria-label="Show confirm new password"></button>
   </div>
   <div class="row" style="margin-top:16px">
    <button type="submit" class="good" style="flex:1;min-height:42px">Update Password</button>
    <button type="button" class="secondary" style="min-height:42px" onclick="switchAuthMode('login')">Back to Sign In</button>
   </div>
  </form>
 </div>
</section>`;
}
