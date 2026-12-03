// Custom inline SVG icons, app emblem, and animal/class avatar illustrations for KG JAMB STUDY
// Zero external URL dependencies and zero emojis.

export const KG_APP_ICON_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g1' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23102a43'/%3E%3Cstop offset='1' stop-color='%231769aa'/%3E%3C/linearGradient%3E%3ClinearGradient id='g2' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23fff1b8'/%3E%3Cstop offset='1' stop-color='%23d49b2a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='url(%23g1)'/%3E%3Crect x='3' y='3' width='58' height='58' rx='13' fill='none' stroke='url(%23g2)' stroke-width='2' opacity='.75'/%3E%3Cpath d='M16 21c6-2 12-1 16 3 4-4 10-5 16-3v23c-6-2-12-1-16 3-4-4-10-5-16-3V21z' fill='none' stroke='url(%23g2)' stroke-width='3' stroke-linejoin='round'/%3E%3Cpath d='M32 24v23' stroke='url(%23g2)' stroke-width='2.5' stroke-linecap='round'/%3E%3Cpath d='M32 10l2.2 4.8L39 17l-4.8 2.2L32 24l-2.2-4.8L25 17l4.8-2.2z' fill='url(%23g2)'/%3E%3C/svg%3E";

export function kgAppIconSvg(className = 'kg-app-logo') {
  return `<svg class="${className}" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="kgLogoBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#174066"/>
        <stop offset="1" stop-color="#1769aa"/>
      </linearGradient>
      <linearGradient id="kgLogoGold" x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#fff0b3"/>
        <stop offset=".55" stop-color="#e9c76d"/>
        <stop offset="1" stop-color="#c49332"/>
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#kgLogoBg)" stroke="url(#kgLogoGold)" stroke-width="2"/>
    <path d="M12 18.5c4.5-1.5 9-.8 12 2.2 3-3 7.5-3.7 12-2.2v16.5c-4.5-1.5-9-.8-12 2.2-3-3-7.5-3.7-12-2.2V18.5z" fill="#0f233a" stroke="url(#kgLogoGold)" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M24 20.7v16.5" stroke="url(#kgLogoGold)" stroke-width="2" stroke-linecap="round"/>
    <path d="M24 7.5l1.9 4.1 4.1 1.9-4.1 1.9L24 19.5l-1.9-4.1-4.1-1.9 4.1-1.9z" fill="url(#kgLogoGold)" class="kg-spark-star"/>
    <path d="M16 24h4M16 28.5h4M28 24h4M28 28.5h4" stroke="#8ec5fc" stroke-width="1.7" stroke-linecap="round" opacity=".9"/>
  </svg>`;
}

const ICONS = {
  home: `<path d="M3 10.5L12 3l9 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h4v-5.5a1.5 1.5 0 0 1 3 0V21h4a1 1 0 0 0 1-1V9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  learn: `<path d="M2.5 6.5A2.5 2.5 0 0 1 5 4h5.5A2.5 2.5 0 0 1 13 6.5V20a2 2 0 0 0-2-2H5a2.5 2.5 0 0 1-2.5-2.5V6.5z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M21.5 6.5A2.5 2.5 0 0 0 19 4h-5.5A2.5 2.5 0 0 0 11 6.5V20a2 2 0 0 1 2-2h6a2.5 2.5 0 0 0 2.5-2.5V6.5z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M6 8.5h2.5M6 12h2.5M15.5 8.5H18M15.5 12H18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  compete: `<path d="M7 4h10v5a5 5 0 0 1-10 0V4z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M7 6H4.5a1.5 1.5 0 0 0-1.5 1.5v1A3.5 3.5 0 0 0 6.5 12H7M17 6h2.5A1.5 1.5 0 0 1 21 7.5v1a3.5 3.5 0 0 1-3.5 3.5H17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 14v4M8.5 21h7M9.5 18h5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  progress: `<path d="M4 19.5h16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><rect x="5" y="12" width="3.5" height="5" rx="1" stroke="currentColor" stroke-width="1.8"/><rect x="10.25" y="8" width="3.5" height="9" rx="1" stroke="currentColor" stroke-width="1.8"/><rect x="15.5" y="4" width="3.5" height="13" rx="1" stroke="currentColor" stroke-width="1.8"/>`,
  profile: `<circle cx="12" cy="8.5" r="3.75" stroke="currentColor" stroke-width="1.9"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="18.5" cy="6" r="2.2" fill="currentColor" opacity=".85"/>`,
  sun: `<circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  moon: `<path d="M20.2 14.5A8.2 8.2 0 0 1 9.5 3.8a8.5 8.5 0 1 0 10.7 10.7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  exam: `<rect x="4" y="3" width="16" height="18" rx="2.5" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M14.5 16.5l1.5 1.5 3-3.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  target: `<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>`,
  puzzle: `<path d="M9 4h4a1.5 1.5 0 0 1 1.5 1.5V7a2 2 0 1 0 0 4v1.5A1.5 1.5 0 0 1 13 14h-1.5a2 2 0 1 1-4 0H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.5V5.5A1.5 1.5 0 0 1 9 4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.5 9h3.5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  bolt: `<path d="M13.2 2.5L5.5 13h6l-1 8.5L18.5 11h-6l.7-8.5z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  users: `<circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="16.5" cy="9" r="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 14.2a4.8 4.8 0 0 1 5 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  gamepad: `<rect x="2.5" y="7" width="19" height="11" rx="5.5" stroke="currentColor" stroke-width="1.9"/><path d="M8 10.5v4M6 12.5h4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="15.5" cy="11.3" r="1" fill="currentColor"/><circle cx="17.8" cy="13.5" r="1" fill="currentColor"/>`,
  bookmark: `<path d="M6.5 4h11a1.5 1.5 0 0 1 1.5 1.5v15l-7-4.2-7 4.2v-15A1.5 1.5 0 0 1 6.5 4z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>`,
  flame: `<path d="M12.5 2.5c.6 3-1.4 4.8-1.4 4.8s2.7 1.3 3.7 4.1c1 2.7-.2 6.6-4.1 8.6-3.7 1.9-7.2-1.1-7.2-4.8 0-3.4 2.6-5.4 3.5-8.4.5 1.4 1.8 2 1.8 2s.3-3.8 3.7-6.3z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" transform="translate(2,0)"/>`,
  medal: `<circle cx="12" cy="14" r="5.5" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 3h7l-1.5 5.5h-4L8.5 3z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 11.5l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" fill="currentColor"/>`,
  crown: `<path d="M3.5 17.5L5 7.5l4.8 4 2.2-5 2.2 5 4.8-4 1.5 10h-17z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M4.5 20.5h15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  lock: `<rect x="5" y="10.5" width="14" height="10" rx="2.2" stroke="currentColor" stroke-width="1.9"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  unlock: `<rect x="5" y="10.5" width="14" height="10" rx="2.2" stroke="currentColor" stroke-width="1.9"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  gallery: `<rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="currentColor" stroke-width="1.9"/><circle cx="8.5" cy="9.5" r="1.5" fill="currentColor"/><path d="M4.5 17l4.8-4.8a1.2 1.2 0 0 1 1.7 0l2.5 2.5 2.2-2.2a1.2 1.2 0 0 1 1.7 0L19.5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  upload: `<path d="M12 15.5V4.5M12 4.5l-4 4M12 4.5l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 15.5v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  clock: `<circle cx="12" cy="12.5" r="8" stroke="currentColor" stroke-width="1.9"/><path d="M12 8.5v4l2.8 1.8M9.5 2.5h5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  pause: `<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/>`,
  play: `<path d="M7 5.2l11.5 6.8L7 18.8V5.2z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  filter: `<path d="M4 5.5h16l-6 7.2V19l-4-2v-4.3L4 5.5z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>`,
  sparkles: `<path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" fill="currentColor"/>`,
  check: `<path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  chevronLeft: `<path d="M14.5 5.5L8 12l6.5 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  chevronRight: `<path d="M9.5 5.5L16 12l-6.5 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  plus: `<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`,
  search: `<circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  sliders: `<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><circle cx="10" cy="17" r="2.2" fill="currentColor"/>`,
  heart: `<path d="M12 20.2s-7-4.5-8.8-9C1.8 7.8 4.2 4.5 7.6 4.5c2 0 3.6 1.1 4.4 2.6.8-1.5 2.4-2.6 4.4-2.6 3.4 0 5.8 3.3 4.4 6.7-1.8 4.5-8.8 9-8.8 9z" fill="currentColor"/>`,
  shield: `<path d="M12 3l7.5 3v5.8c0 4.9-3.2 8.7-7.5 10.2-4.3-1.5-7.5-5.3-7.5-10.2V6L12 3z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9 12l2.1 2.1L15.5 9.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  zap: `<path d="M13.5 2.5L5 13.5h6.5l-1 8 8.5-11h-6.5l1-8z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>`,
  cards: `<rect x="4" y="6.5" width="12.5" height="14" rx="2.2" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 6.5V5a2 2 0 0 1 2-2H18a2 2 0 0 1 2 2v11.5a2 2 0 0 1-2 2h-1.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M7.5 12h5.5M7.5 15.5h3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  calculator: `<rect x="5" y="3" width="14" height="18" rx="2.5" stroke="currentColor" stroke-width="1.9"/><rect x="8" y="6" width="8" height="3.5" rx="1" stroke="currentColor" stroke-width="1.6"/><circle cx="8.8" cy="13" r="1" fill="currentColor"/><circle cx="12" cy="13" r="1" fill="currentColor"/><circle cx="15.2" cy="13" r="1" fill="currentColor"/><circle cx="8.8" cy="16.5" r="1" fill="currentColor"/><circle cx="12" cy="16.5" r="1" fill="currentColor"/><circle cx="15.2" cy="16.5" r="1" fill="currentColor"/>`,
  formula: `<path d="M18 4H9l4.5 7.5L8.5 20H18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.5 4v2.5M16.5 17.5V20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  gift: `<rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" stroke-width="1.9"/><path d="M3 7.5h18v3H3z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 7.5V20" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5c-2.5 0-4.2-1.3-4.2-2.8 0-1.1 1-1.9 2.1-1.9 1.3 0 2.1 1.6 2.1 4.7zm0 0c2.5 0 4.2-1.3 4.2-2.8 0-1.1-1-1.9-2.1-1.9-1.3 0-2.1 1.6-2.1 4.7z" stroke="currentColor" stroke-width="1.7"/>`,
  volumeOn: `<path d="M5 9.5h3.5l4.5-4v13l-4.5-4H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  volumeOff: `<path d="M5 9.5h3.5l4.5-4v13l-4.5-4H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M16.5 9.5l4 5M20.5 9.5l-4 5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  award: `<circle cx="12" cy="9" r="5.5" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 14l-1 7 4.5-2.2L16.5 21l-1-7" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>`,
  refresh: `<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.5 4.5V9H15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  eye: `<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.9"/>`,
  eyeOff: `<path d="M3 3l18 18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M10.5 5.7A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a15.8 15.8 0 0 1-3.3 4.1M6.4 7.7C3.9 9.6 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.5 0 2.9-.4 4.1-1" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  logIn: `<path d="M14 4h4.5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 16.5L14.5 12 10 7.5M3.5 12h11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  logOut: `<path d="M10 4H5.5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2H10" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 16.5L20.5 12 16 7.5M9.5 12h11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  userPlus: `<circle cx="9.5" cy="8.5" r="3.5" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 19.5a6 6 0 0 1 12 0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M18.5 8v6M15.5 11h6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  key: `<circle cx="8" cy="14" r="4" stroke="currentColor" stroke-width="1.9"/><path d="M11 11.2L19.5 3.5l1.8 1.8-2.2 2.2 1.8 1.8-2.2 2.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  mail: `<rect x="3" y="5" width="18" height="14" rx="2.2" stroke="currentColor" stroke-width="1.9"/><path d="M4 7l8 6 8-6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  alert: `<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.9"/><path d="M12 7.5v5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="currentColor"/>`
};

export function iconSvg(name, className = 'kg-icon') {
  const path = ICONS[name] || ICONS.sparkles;
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${path}</svg>`;
}

export function medalSvg(rankOrType) {
  const r = String(rankOrType).toLowerCase();
  let grad1 = '#f7df8c', grad2 = '#b7791f', rim = '#fff3c4', label = '1';
  if (r === '2' || r === 'silver') {
    grad1 = '#eef3f8'; grad2 = '#7b8ba1'; rim = '#ffffff'; label = '2';
  } else if (r === '3' || r === 'bronze') {
    grad1 = '#e8b38d'; grad2 = '#8d4c26'; rim = '#ffdcc2'; label = '3';
  }
  return `<svg class="kg-medal-svg" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M8 2h5l1.5 6.5h-4L8 2z" fill="#1769aa"/>
    <path d="M20 2h-5l-1.5 6.5h4L20 2z" fill="#102a43"/>
    <circle cx="14" cy="17" r="9" fill="${grad2}" stroke="${rim}" stroke-width="1.6"/>
    <circle cx="14" cy="17" r="6.8" fill="${grad1}"/>
    <text x="14" y="20.2" text-anchor="middle" font-size="9.5" font-weight="800" fill="#102a43" font-family="system-ui,sans-serif">${label}</text>
  </svg>`;
}

// Hand-crafted vector avatar artwork (zero emojis, crisp geometric + gradient styling)
function wrapAvatarSvg(uid, bg1, bg2, innerSvg, ring = '#f0d58d') {
  const gradId = `kg_av_${uid}`;
  return `<svg class="kg-avatar-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${bg1}"/>
        <stop offset="1" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="url(#${gradId})" stroke="${ring}" stroke-width="2.2"/>
    ${innerSvg}
  </svg>`;
}

export const AVATAR_CATALOG = [
  // === ANIMALS (including Scholar Bear!) ===
  {
    key: 'avatar_bear',
    label: 'Scholar Bear',
    category: 'animals',
    subtitle: 'Steady focus bear',
    svg: wrapAvatarSvg('bear', '#1e3a5f', '#102a43', `
      <circle cx="18" cy="20" r="7" fill="#a86e42"/>
      <circle cx="18" cy="20" r="3.8" fill="#d9a173"/>
      <circle cx="46" cy="20" r="7" fill="#a86e42"/>
      <circle cx="46" cy="20" r="3.8" fill="#d9a173"/>
      <circle cx="32" cy="34" r="17" fill="#b97b4c"/>
      <ellipse cx="32" cy="39" rx="8.5" ry="6.5" fill="#ebd0b2"/>
      <ellipse cx="32" cy="36.5" rx="3.4" ry="2.3" fill="#2d1d12"/>
      <path d="M29.5 40.5c1.5 1.5 3.5 1.5 5 0" stroke="#2d1d12" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="24.5" cy="30.5" r="4.8" fill="none" stroke="#f0d58d" stroke-width="1.8"/>
      <circle cx="39.5" cy="30.5" r="4.8" fill="none" stroke="#f0d58d" stroke-width="1.8"/>
      <path d="M29.3 30.5h5.4" stroke="#f0d58d" stroke-width="1.8"/>
      <circle cx="24.5" cy="30.5" r="1.8" fill="#172b4d"/>
      <circle cx="39.5" cy="30.5" r="1.8" fill="#172b4d"/>
      <path d="M22 50c3-3 17-3 20 0" stroke="#1769aa" stroke-width="5" stroke-linecap="round"/>
    `)
  },
  {
    key: 'avatar_lion',
    label: 'Golden Lion',
    category: 'animals',
    subtitle: 'Bold exam leader',
    svg: wrapAvatarSvg('lion', '#263b5e', '#121f36', `
      <circle cx="32" cy="33" r="19" fill="#c9791c"/>
      <path d="M32 11l3 5 5-2 1 5 5 1-2 5 4 4-4 4 2 5-5 1-1 5-5-2-3 5-3-5-5 2-1-5-5-1 2-5-4-4 4-4-2-5 5-1 1-5 5 2z" fill="#b46312" opacity=".65"/>
      <circle cx="32" cy="34" r="13.5" fill="#f2b84b"/>
      <circle cx="21" cy="23" r="3.8" fill="#f2b84b"/>
      <circle cx="43" cy="23" r="3.8" fill="#f2b84b"/>
      <circle cx="27" cy="32" r="2" fill="#172b4d"/>
      <circle cx="37" cy="32" r="2" fill="#172b4d"/>
      <polygon points="32,39 29,35.5 35,35.5" fill="#5b2e07"/>
      <path d="M28.5 41c2 1.6 5 1.6 7 0" stroke="#5b2e07" stroke-width="1.8" stroke-linecap="round"/>
    `)
  },
  {
    key: 'avatar_owl',
    label: 'Wise Owl',
    category: 'animals',
    subtitle: 'Night revision master',
    svg: wrapAvatarSvg('owl', '#15314d', '#0d1e33', `
      <path d="M18 22l6 4 8-3 8 3 6-4v20c0 8-6 13-14 13s-14-5-14-13V22z" fill="#687a94"/>
      <circle cx="25.5" cy="31" r="6.5" fill="#ffffff" stroke="#e9c76d" stroke-width="1.8"/>
      <circle cx="38.5" cy="31" r="6.5" fill="#ffffff" stroke="#e9c76d" stroke-width="1.8"/>
      <circle cx="25.5" cy="31" r="2.7" fill="#102a43"/>
      <circle cx="38.5" cy="31" r="2.7" fill="#102a43"/>
      <polygon points="32,39.5 29.5,35 34.5,35" fill="#e9a92a"/>
      <path d="M23 44c3-2 15-2 18 0v8c-3 2-15 2-18 0z" fill="#dce5ee" opacity=".85"/>
    `)
  },
  {
    key: 'avatar_fox',
    label: 'Clever Fox',
    category: 'animals',
    subtitle: 'Quick problem solver',
    svg: wrapAvatarSvg('fox', '#1b3654', '#0f2036', `
      <polygon points="16,17 26,25 18,34" fill="#d96b27"/>
      <polygon points="48,17 38,25 46,34" fill="#d96b27"/>
      <path d="M16 32c0-7 7-12 16-12s16 5 16 12c0 9-9 17-16 17s-16-8-16-17z" fill="#eb7d32"/>
      <path d="M17 35c5 2 9 7 15 14-7 0-14-6-15-14zM47 35c-5 2-9 7-15 14 7 0 14-6 15-14z" fill="#fff7ee"/>
      <circle cx="26" cy="33" r="2.1" fill="#102a43"/>
      <circle cx="38" cy="33" r="2.1" fill="#102a43"/>
      <circle cx="32" cy="41.5" r="2.6" fill="#102a43"/>
    `)
  },
  {
    key: 'avatar_panda',
    label: 'Study Panda',
    category: 'animals',
    subtitle: 'Calm & consistent',
    svg: wrapAvatarSvg('panda', '#163b52', '#10263a', `
      <circle cx="19" cy="21" r="6" fill="#1b2638"/>
      <circle cx="45" cy="21" r="6" fill="#1b2638"/>
      <circle cx="32" cy="35" r="16.5" fill="#f7f9fc"/>
      <ellipse cx="25" cy="33" rx="4.6" ry="5.5" transform="rotate(-15 25 33)" fill="#1b2638"/>
      <ellipse cx="39" cy="33" rx="4.6" ry="5.5" transform="rotate(15 39 33)" fill="#1b2638"/>
      <circle cx="25.5" cy="32.5" r="1.7" fill="#ffffff"/>
      <circle cx="38.5" cy="32.5" r="1.7" fill="#ffffff"/>
      <ellipse cx="32" cy="39.5" rx="3" ry="2" fill="#1b2638"/>
      <path d="M29 43c2 1.8 4 1.8 6 0" stroke="#1b2638" stroke-width="1.8" stroke-linecap="round"/>
    `)
  },
  {
    key: 'avatar_wolf',
    label: 'Arctic Wolf',
    category: 'animals',
    subtitle: 'Pack strategist',
    svg: wrapAvatarSvg('wolf', '#172a44', '#0b1524', `
      <polygon points="17,15 27,24 17,32" fill="#70829c"/>
      <polygon points="47,15 37,24 47,32" fill="#70829c"/>
      <path d="M17 31c0-6 7-11 15-11s15 5 15 11l-5 15-10 5-10-5-5-15z" fill="#899ab2"/>
      <path d="M22 36l10 15 10-15-10-4-10 4z" fill="#e6edf5"/>
      <circle cx="26.5" cy="32" r="2" fill="#0f2338"/>
      <circle cx="37.5" cy="32" r="2" fill="#0f2338"/>
      <polygon points="32,43 29.5,39.5 34.5,39.5" fill="#102a43"/>
    `)
  },
  {
    key: 'avatar_eagle',
    label: 'Soaring Eagle',
    category: 'animals',
    subtitle: 'High-altitude vision',
    svg: wrapAvatarSvg('eagle', '#102a43', '#1769aa', `
      <path d="M16 49c2-11 8-17 16-17s14 6 16 17" fill="#6e4726"/>
      <circle cx="32" cy="28" r="12" fill="#f7f9fc"/>
      <path d="M20 26l6-2M44 26l-6-2" stroke="#102a43" stroke-width="2" stroke-linecap="round"/>
      <circle cx="26.5" cy="27" r="2" fill="#102a43"/>
      <circle cx="37.5" cy="27" r="2" fill="#102a43"/>
      <path d="M28 31h8l-4 7-4-7z" fill="#e9a92a" stroke="#b47510" stroke-width="1"/>
    `)
  },
  {
    key: 'avatar_dolphin',
    label: 'Ocean Dolphin',
    category: 'animals',
    subtitle: 'Fast mental agility',
    svg: wrapAvatarSvg('dolphin', '#0d3b66', '#1769aa', `
      <path d="M15 41c4-14 14-21 25-20 4 .4 8 3 9 6-3 1-5 2-5 4 4 2 6 4 6 6-4 1-8 0-11-2-2 6-8 10-14 11-4-1-8-2-10-5z" fill="#7fc8f8"/>
      <path d="M24 22l4-6 3 6" fill="#5aa9e6"/>
      <circle cx="37" cy="27" r="2" fill="#102a43"/>
      <path d="M17 44c5 2 12 2 18-2" stroke="#e9f5ff" stroke-width="2" stroke-linecap="round"/>
    `)
  },
  {
    key: 'avatar_tiger',
    label: 'Bengal Tiger',
    category: 'animals',
    subtitle: 'Fierce contender',
    svg: wrapAvatarSvg('tiger', '#26324d', '#101829', `
      <circle cx="20" cy="21" r="5" fill="#e07a1f"/>
      <circle cx="44" cy="21" r="5" fill="#e07a1f"/>
      <circle cx="32" cy="34" r="15.5" fill="#f08c2b"/>
      <path d="M32 19v6M26 21l2 5M38 21l-2 5M18 33h5M46 33h-5" stroke="#1b2232" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="32" cy="40" rx="7.5" ry="5.5" fill="#fff5e6"/>
      <circle cx="26.5" cy="32" r="2" fill="#1b2232"/>
      <circle cx="37.5" cy="32" r="2" fill="#1b2232"/>
      <polygon points="32,39 29.5,36.5 34.5,36.5" fill="#1b2232"/>
    `)
  },

  // === STUDY CLASSES & SCHOLARS ===
  {
    key: 'class_science',
    label: 'Science Class',
    category: 'classes',
    subtitle: 'Core STEM track',
    svg: wrapAvatarSvg('science', '#102a43', '#1769aa', `
      <circle cx="32" cy="32" r="6" fill="#f0d58d"/>
      <ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(30 32 32)" stroke="#8ec5fc" stroke-width="2.2"/>
      <ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(-30 32 32)" stroke="#f0d58d" stroke-width="2.2"/>
      <ellipse cx="32" cy="32" rx="8" ry="20" stroke="#dce5ee" stroke-width="1.8" opacity=".8"/>
      <circle cx="47" cy="23" r="2.5" fill="#f0d58d"/>
      <circle cx="17" cy="41" r="2.5" fill="#8ec5fc"/>
    `)
  },
  {
    key: 'class_physics',
    label: 'Physics Class',
    category: 'classes',
    subtitle: 'Mechanics & Optics',
    svg: wrapAvatarSvg('physics', '#1b2e4b', '#10203a', `
      <polygon points="32,14 49,44 15,44" fill="none" stroke="#8ec5fc" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M11 33l14-4" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M38 27l14-4M40 31l13 1M39 35l12 5" stroke="#f0d58d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32" cy="34" r="3" fill="#f0d58d"/>
    `)
  },
  {
    key: 'class_chemistry',
    label: 'Chemistry Class',
    category: 'classes',
    subtitle: 'Reactions & Stoichiometry',
    svg: wrapAvatarSvg('chemistry', '#15354f', '#0e2235', `
      <path d="M27 14h10M29 14v10l-9 18a3 3 0 0 0 2.7 4.3h18.6A3 3 0 0 0 44 42l-9-18V14" stroke="#e9c76d" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M23 36h18l2.5 5a1.5 1.5 0 0 1-1.3 2.2H21.8A1.5 1.5 0 0 1 20.5 41L23 36z" fill="#1769aa"/>
      <circle cx="29" cy="39" r="1.8" fill="#f0d58d"/>
      <circle cx="35" cy="38" r="1.4" fill="#8ec5fc"/>
      <circle cx="32" cy="29" r="1.8" fill="#8ec5fc"/>
    `)
  },
  {
    key: 'class_biology',
    label: 'Biology / Med Class',
    category: 'classes',
    subtitle: 'Life sciences & anatomy',
    svg: wrapAvatarSvg('biology', '#143c44', '#0d2631', `
      <path d="M22 14c0 9 20 9 20 18s-20 9-20 18" stroke="#62e6a2" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M42 14c0 9-20 9-20 18s20 9 20 18" stroke="#8ec5fc" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M24 19h16M26 25h12M26 39h12M24 45h16" stroke="#f0d58d" stroke-width="1.8" stroke-linecap="round"/>
    `)
  },
  {
    key: 'class_english',
    label: 'English & Arts',
    category: 'classes',
    subtitle: 'Lexis, Structure & Essay',
    svg: wrapAvatarSvg('english', '#1f3252', '#101d34', `
      <path d="M16 20c5-1.5 11-.5 16 2.5 5-3 11-4 16-2.5v22c-5-1.5-11-.5-16 2.5-5-3-11-4-16-2.5V20z" fill="#152642" stroke="#f0d58d" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M32 22.5v22" stroke="#f0d58d" stroke-width="2"/>
      <path d="M40 12l4 4-9 13-5 1 1-5 9-13z" fill="#e9c76d"/>
    `)
  },
  {
    key: 'class_master',
    label: 'UTME Scholar',
    category: 'classes',
    subtitle: 'Honours candidate',
    svg: wrapAvatarSvg('master', '#102a43', '#234a74', `
      <polygon points="32,14 52,24 32,34 12,24" fill="#f0d58d" stroke="#102a43" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M20 28.5v9c0 4 5.5 7 12 7s12-3 12-7v-9" fill="#1769aa" stroke="#f0d58d" stroke-width="2" stroke-linejoin="round"/>
      <path d="M48 26v13" stroke="#f0d58d" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="48" cy="40.5" r="2.2" fill="#f0d58d"/>
    `)
  },
  // === RARE UNLOCKABLE VAULT AVATARS ===
  {
    key: 'avatar_phoenix',
    label: 'Rising Phoenix',
    category: 'animals',
    rare: true,
    subtitle: 'Vault rare · Redemption',
    svg: wrapAvatarSvg('phoenix', '#4a1d1f', '#1c1029', `
      <path d="M32 13c5 6 11 9 13 18-3-2-6-2-8 0 3 5 1 12-5 17-6-5-8-12-5-17-2-2-5-2-8 0 2-9 8-12 13-18z" fill="#f59e0b"/>
      <path d="M32 19c3 4 6 7 6 13-2 4-4 7-6 10-2-3-4-6-6-10 0-6 3-9 6-13z" fill="#fde68a"/>
      <circle cx="32" cy="28" r="4" fill="#7c2d12"/>
      <circle cx="30.5" cy="27.2" r="1.2" fill="#fff7cc"/>
      <circle cx="33.5" cy="27.2" r="1.2" fill="#fff7cc"/>
    `, '#f59e0b')
  },
  {
    key: 'avatar_astronaut',
    label: 'Cosmos Explorer',
    category: 'classes',
    rare: true,
    subtitle: 'Vault rare · Physics',
    svg: wrapAvatarSvg('astronaut', '#0d1b38', '#174066', `
      <circle cx="32" cy="31" r="16" fill="#e6eef8" stroke="#8ec5fc" stroke-width="2"/>
      <rect x="21" y="23" width="22" height="14" rx="7" fill="#102a43" stroke="#f0d58d" stroke-width="1.8"/>
      <path d="M25 27c2-1.5 6-2 10-1" stroke="#8ec5fc" stroke-width="2" stroke-linecap="round"/>
      <circle cx="48" cy="18" r="2" fill="#f0d58d"/>
      <circle cx="16" cy="20" r="1.6" fill="#8ec5fc"/>
      <path d="M20 48c4-3 20-3 24 0" stroke="#e9c76d" stroke-width="4" stroke-linecap="round"/>
    `, '#8ec5fc')
  },
  {
    key: 'avatar_griffin',
    label: 'Apex Griffin',
    category: 'animals',
    rare: true,
    subtitle: 'Vault rare · Grandmaster',
    svg: wrapAvatarSvg('griffin', '#2a1f10', '#101d35', `
      <path d="M14 25l12 4 6-14 6 14 12-4-6 14-12 10-12-10-6-14z" fill="#e9c76d"/>
      <circle cx="32" cy="33" r="10.5" fill="#102a43" stroke="#fff0b3" stroke-width="1.8"/>
      <circle cx="28" cy="31" r="1.9" fill="#f0d58d"/>
      <circle cx="36" cy="31" r="1.9" fill="#f0d58d"/>
      <polygon points="32,39 29,34.5 35,34.5" fill="#f0d58d"/>
    `, '#fff0b3')
  }
];

const LEGACY_AVATAR_MAP = {
  avatar_01: 'avatar_lion',
  avatar_02: 'avatar_tiger',
  avatar_03: 'avatar_fox',
  avatar_04: 'avatar_panda',
  avatar_05: 'avatar_wolf',
  avatar_06: 'avatar_eagle',
  avatar_07: 'avatar_dolphin',
  avatar_08: 'avatar_bear',
  avatar_09: 'avatar_owl',
  avatar_10: 'class_master'
};

export function resolveAvatarEntry(key) {
  const mapped = LEGACY_AVATAR_MAP[key] || key;
  return AVATAR_CATALOG.find((a) => a.key === mapped) || AVATAR_CATALOG[0];
}

export function avatarFrameClass(frameKey) {
  if (frameKey === 'frame_gold') return 'kg-frame-gold';
  if (frameKey === 'frame_science') return 'kg-frame-science';
  if (frameKey === 'frame_scholar') return 'kg-frame-scholar';
  return '';
}

export function renderAvatarHtml(key, customDataUrl = '', sizeClass = '', frameKey = '') {
  const frameCls = avatarFrameClass(frameKey);
  const cls = [sizeClass, frameCls].filter(Boolean).join(' ');
  if (key === 'custom_upload' && customDataUrl) {
    return `<span class="kg-avatar-wrap ${cls}"><img class="kg-avatar-img" src="${customDataUrl}" alt="Custom profile avatar"/></span>`;
  }
  const entry = resolveAvatarEntry(key);
  return `<span class="kg-avatar-wrap ${cls}" title="${entry.label}">${entry.svg}</span>`;
}

export function renderPerfectCelebrationGraphic() {
  return `<svg class="kg-perfect-crest" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="perfGold" x1="20" y1="15" x2="120" y2="125" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#fff7cc"/>
        <stop offset=".45" stop-color="#f0d58d"/>
        <stop offset="1" stop-color="#c48a20"/>
      </linearGradient>
    </defs>
    <g class="kg-perfect-rays" opacity=".75">
      <circle cx="70" cy="70" r="60" stroke="#f0d58d" stroke-width="1.5" stroke-dasharray="6 8"/>
      <circle cx="70" cy="70" r="50" stroke="#1769aa" stroke-width="1.5" stroke-dasharray="3 7"/>
    </g>
    <circle cx="70" cy="70" r="42" fill="#102a43" stroke="url(#perfGold)" stroke-width="3.5"/>
    <path d="M46 82l5-26 12 10 7-16 7 16 12-10 5 26H46z" fill="url(#perfGold)"/>
    <rect x="46" y="85" width="48" height="7" rx="3.5" fill="url(#perfGold)"/>
    <circle cx="70" cy="46" r="4" fill="#fff7cc"/>
    <circle cx="49" cy="53" r="3" fill="#fff7cc"/>
    <circle cx="91" cy="53" r="3" fill="#fff7cc"/>
  </svg>`;
}
