// Application Shell composer combining Header, Active Route Workspace, Modals, and Footer
import { renderAuthGateHtml } from "./authPage.js";
import { renderStudentPagesHtml } from "./studentPages.js";
import { renderCollectorPageHtml } from "./collectorPage.js";
import { renderAdminPageHtml } from "./adminPage.js";
import { renderModalsHtml } from "./modals.js";

export function renderAppShell() {
  return `<header class="top"><div class="brand kg-brand-wrap"><span id="headerAppIcon" class="kg-app-icon-slot"></span><div>KG JAMB STUDY<small>Learn smarter. Practise better. Achieve more.</small></div></div><div class="row"><button type="button" id="whoChipBtn" class="who-chip hidden" onclick="openHeaderAccount()" aria-label="Open profile and account settings"><span id="whoAvatar" class="who-avatar-mini"></span><span id="who" class="small">student</span></button><button id="soundToggle" class="kg-sound-btn" type="button" onclick="toggleSoundPref()" aria-label="Toggle sound effects"><span id="soundToggleIcon"></span><span id="soundToggleLabel">Sound</span></button><button id="themeToggle" class="kg-theme-switch" type="button" role="switch" aria-checked="true" onclick="toggleSiteTheme()" aria-label="Switch theme mode"><span class="kg-switch-track" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.2" stroke="#f0d58d" stroke-width="2"/><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="#f0d58d" stroke-width="2" stroke-linecap="round"/></svg><svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z" stroke="#e9c76d" stroke-width="2" stroke-linejoin="round"/></svg><span class="kg-switch-thumb"></span></span><span id="themeSwitchLabel">Dark</span></button></div></header>
<main class="wrap">
${renderAuthGateHtml()}
${renderStudentPagesHtml()}
${renderCollectorPageHtml()}
${renderAdminPageHtml()}
</main>
${renderModalsHtml()}
<footer class="footer">
 <span>KG JAMB STUDY · Secure learning platform</span>
 <nav class="kg-footer-routes" aria-label="Workspace routes">
  <a href="/" data-route-link="student">Student Portal</a>
  <span>·</span>
  <a href="/collector" data-route-link="collector">Question Collector</a>
  <span>·</span>
  <a href="/admin" data-route-link="admin">Admin Control</a>
 </nav>
</footer>`;
}
