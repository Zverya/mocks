/* ============================================================
   Configure alerts — template gallery
   Card set, titles, icons, order and beta flags mirror the real
   lumix-cloud source (AlertV2TypeGroup + en.json). Icons are the
   product's own SVGs (assets/alert-icons/*.svg), tinted via mask.
   The "Proximity" card launches the proximity-alert flow.
   ============================================================ */

/* sub-nav category icons (kept as inline SVG) */
const NAV = {
  security: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/></svg>',
  identification: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.4"/></svg>',
  tracking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/></svg>',
  status: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l10 18H2L12 3z"/><path d="M12 10v4M12 17v.5" stroke-linecap="round"/></svg>',
  safety: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke-linecap="round"/></svg>',
  integrations: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 7l6 10M7 9a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4zM17 9a2 2 0 100-4 2 2 0 000 4z"/></svg>',
  'object-states': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9a8 8 0 0114-5M20 15a8 8 0 01-14 5"/><path d="M18 2v4h-4M6 22v-4h4"/></svg>',
  monitoring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 14 3-7h5"/></svg>',
  custom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5l5 5-5 5M11 5l5 5-5 5M16 19h4"/></svg>',
};

/* template sections — order & contents mirror AlertV2TypeGroup (en.json titles).
   `icon` is the product SVG filename under assets/alert-icons/.
   `desc` is the sentence shown on the card. `href` wires a card to a real flow. */
const SECTIONS = [
  { id: 'security', label: 'Security', icon: NAV.security, cards: [
    { name: 'Motion', icon: 'object-motion', desc: 'When motion sensitivity is above <b>X%</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Tampering', icon: 'tampering', desc: 'When <b>Indoor camera</b> is tampered with for more than <b>X seconds</b> at <b>all times</b>' },
    { name: 'Proximity', icon: 'object-proximity', desc: 'When <b>objects are close to each other</b> for more than <b>X seconds</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Proximity zones', icon: 'object-proximity-zone', desc: 'When proximity of <b>objects</b> is over threshold on <b>camera</b> at <b>all times</b>', href: 'index.html' },
    { name: 'Trespassing', icon: 'object-trespassing', desc: 'When trespassing of <b>objects</b> is detected on <b>camera</b> at <b>all times</b>' },
    { name: 'Trespassing zones', icon: 'object-trespassing', desc: 'When trespassing of <b>objects</b> is detected on <b>camera</b> at <b>all times</b>' },
    { name: 'Tailgating', icon: 'object-tailgating', desc: 'When tailgating of <b>objects</b> is below <b>X seconds</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Zone protection', icon: 'object-zone-protection', desc: 'When <b>objects</b> enter <b>zone</b> for more than <b>X seconds</b> at <b>all times</b>' },
    { name: 'Gun detection', icon: 'object-weapon', beta: true, desc: 'When a gun is detected on <b>camera</b> at <b>all times</b>' },
    { name: 'Speed control', icon: 'object-speed-control', desc: 'When <b>objects</b> are following a path on <b>camera</b> in less than <b>X seconds</b> at <b>all times</b>' },
    { name: 'Doors', icon: 'door', beta: true, desc: 'When <b>doors</b> are <b>open</b> for more than <b>X seconds</b> at <b>all times</b>' },
    { name: 'Fire', icon: 'object-fire', desc: 'When a <b>fire</b> is detected on <b>camera</b> at <b>all times</b>' },
    { name: 'Fall detection', icon: 'object-fall', beta: true, desc: 'When a person falls on <b>camera</b> and doesn’t recover in <b>X seconds</b> at <b>all times</b>' },
    { name: 'Violence', icon: 'object-violence', beta: true, desc: 'When people are fighting on <b>camera</b> at <b>all times</b>' },
    { name: 'Suspect', icon: 'object-suspect', desc: 'When a suspect that <b>appears</b> on the list is <b>detected on camera</b> at <b>all times</b>' },
    { name: 'Gun brandished', icon: 'object-weapon-brandished', beta: true, desc: 'When a gun is brandished on <b>camera</b> at <b>all times</b>' },
  ]},
  { id: 'identification', label: 'Identification', icon: NAV.identification, cards: [
    { name: 'Face recognition', icon: 'object-face-recognition', desc: 'When a person <b>appears</b> on the list on <b>camera</b> at <b>all times</b>' },
    { name: 'License plate', icon: 'object-license-plate', desc: 'When a license plate <b>appears</b> on the list on <b>camera</b> at <b>all times</b>' },
    { name: 'Container', icon: 'object-container', desc: 'When container’s serial number from the list <b>appears</b> on <b>camera</b> at <b>all times</b>' },
  ]},
  { id: 'tracking', label: 'Tracking', icon: NAV.tracking, cards: [
    { name: 'Appearing', icon: 'object-appearing', desc: 'When <b>objects</b> appear on <b>zone</b> at <b>all times</b>' },
    { name: 'Disappearing', icon: 'object-disappearing', desc: 'When <b>objects</b> disappear from <b>zone</b> at <b>all times</b>' },
    { name: 'Traffic control', icon: 'object-traffic-control', desc: 'When <b>objects</b> complete a path on <b>camera</b> at <b>all times</b>' },
    { name: 'Occupancy', icon: 'object-occupancy', desc: 'When more than <b>X objects</b> are detected for more than <b>X seconds</b> on <b>zone</b> at <b>all times</b>' },
    { name: 'Loitering', icon: 'object-loitering', desc: 'When <b>objects</b> are loitering for more than <b>X seconds</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Holding a phone', icon: 'cellphone', desc: 'When a person is holding a cell phone for more than <b>X seconds</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Line crossing', icon: 'object-line-crossing', desc: 'When <b>objects</b> cross a line on <b>zone</b> at <b>all times</b>' },
    { name: 'Missing object', icon: 'object-missing', desc: 'When marked objects on <b>camera</b> are missing at <b>all times</b>' },
    { name: 'Absence', icon: 'object-absence', desc: 'When there are no <b>objects</b> for more than <b>X seconds</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Snapshot', icon: 'object-personal-safety', desc: 'Take snapshot every <b>X seconds</b> on <b>zone</b> at <b>all times</b>' },
  ]},
  { id: 'status', label: 'Status', icon: NAV.status, cards: [
    { name: 'Camera status', icon: 'object-camera', desc: 'When appear on <b>camera</b> status is changed for more than <b>X seconds</b> at <b>all times</b>' },
    { name: 'Core status', icon: 'object-edge', desc: 'When <b>core</b> status is changed for more than <b>X seconds</b> at <b>all times</b>' },
  ]},
  { id: 'safety', label: 'Safety & compliance', icon: NAV.safety, cards: [
    { name: 'Protective gear', icon: 'object-protective-gear', desc: 'When a person is missing <b>protective gear</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Personal safety', icon: 'object-personal-safety', desc: 'When a <b>personal safety</b> event is detected on <b>camera</b> at <b>all times</b>' },
    { name: 'Gloves', icon: 'object-gloves', beta: true, desc: 'When a worker is not wearing <b>gloves</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Hands', icon: 'hands', desc: 'When <b>hands</b> are detected on <b>camera</b> at <b>all times</b>' },
  ]},
  { id: 'integrations', label: 'Integrations', icon: NAV.integrations, cards: [
    { name: 'Event tag', icon: 'alert-event-tag', desc: 'When an <b>event tag</b> is received on <b>camera</b> at <b>all times</b>' },
    { name: 'Event validation', icon: 'alert-event-validation', desc: 'When an <b>event tag</b> is validated against <b>POS</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Door tailgating', icon: 'alert-door-tailgating', beta: true, desc: 'When <b>tailgating</b> is detected on an access-controlled <b>door</b> at <b>all times</b>' },
  ]},
  { id: 'object-states', label: 'Object states', icon: NAV['object-states'], cards: [
    { name: 'Custom state change', icon: 'object-state-change', desc: 'When an <b>object’s state</b> changes on <b>camera</b> at <b>all times</b>' },
    { name: 'Custom state transition', icon: 'object-state-transition', desc: 'When an <b>object</b> transitions between <b>states</b> on <b>camera</b> at <b>all times</b>' },
    { name: 'Custom state duration', icon: 'object-state-duration', desc: 'When an <b>object</b> stays in a <b>state</b> for more than <b>X seconds</b> on <b>camera</b> at <b>all times</b>' },
  ]},
  { id: 'monitoring', label: 'Monitoring', icon: NAV.monitoring, cards: [
    { name: 'Account armed/disarmed', icon: 'armed', desc: 'When an account is <b>armed</b> or <b>disarmed</b> at <b>all times</b>' },
  ]},
];

const $ = (s) => document.querySelector(s);
const ICON_BASE = 'assets/alert-icons/';
const ICON_VER = '?v=3'; // bump to cache-bust updated SVGs (e.g. object-proximity-zone)

/* ---- render sub-nav ---- */
const subnav = $('#caSubnav');
subnav.innerHTML =
  SECTIONS.map((s) =>
    `<a class="ca-nav-item" data-nav="${s.id}" href="#sec-${s.id}">${s.icon}<span>${s.label}</span></a>`
  ).join('') +
  `<div class="ca-nav-sep"></div>` +
  `<a class="ca-nav-item" data-nav="custom" href="#sec-custom">${NAV.custom}<span>Custom alert</span></a>`;

/* ---- render sections ---- */
function cardHTML(c) {
  const linked = c.href ? ' linked' : '';
  const beta = c.beta ? '<span class="ca-beta">Beta</span>' : '';
  const mask = `-webkit-mask-image:url('${ICON_BASE}${c.icon}.svg${ICON_VER}');mask-image:url('${ICON_BASE}${c.icon}.svg${ICON_VER}')`;
  return `
    <div class="ca-card${linked}" data-name="${c.name.toLowerCase()}">
      <div class="ca-card-head">
        <span class="ca-card-icon"><i class="aicon" style="${mask}"></i></span>
        <span class="ca-card-title">${c.name}</span>
      </div>
      <div class="ca-card-desc">${c.desc}</div>
      <div class="ca-card-foot">
        <button class="ca-use-btn" ${c.href ? `data-href="${c.href}"` : 'data-template=""'}>Use template${beta}</button>
      </div>
    </div>`;
}

const sectionsHTML = SECTIONS.map((s) => `
  <section class="ca-section" id="sec-${s.id}">
    <div class="ca-section-title">${s.label}</div>
    <div class="ca-grid">${s.cards.map(cardHTML).join('')}</div>
  </section>`).join('') + `
  <section class="ca-section" id="sec-custom">
    <div class="ca-section-title">Custom alert</div>
    <div class="ca-grid">
      <div class="ca-card" data-name="custom alert">
        <div class="ca-card-head"><span class="ca-card-icon">${NAV.custom}</span><span class="ca-card-title">Custom alert</span></div>
        <div class="ca-card-desc">Build an alert from scratch by combining <b>objects</b>, <b>zones</b>, conditions and schedules.</div>
        <div class="ca-card-foot"><button class="ca-use-btn" data-template="">Create from scratch</button></div>
      </div>
    </div>
  </section>`;
$('#caSections').innerHTML = sectionsHTML;

/* ---- "Use template" wiring ---- */
$('#caSections').addEventListener('click', (e) => {
  const btn = e.target.closest('.ca-use-btn');
  if (!btn) return;
  if (btn.dataset.href) { window.location.href = btn.dataset.href; return; }
  const name = btn.closest('.ca-card').dataset.name;
  toast(`“${name}” template — coming soon`);
});

/* ---- search filter ---- */
const search = $('#caSearch');
search.addEventListener('input', () => {
  const q = search.value.trim().toLowerCase();
  let anyShown = false;
  document.querySelectorAll('.ca-section').forEach((sec) => {
    let shown = 0;
    sec.querySelectorAll('.ca-card').forEach((card) => {
      const match = !q || card.dataset.name.includes(q);
      card.classList.toggle('ca-hidden', !match);
      if (match) shown++;
    });
    sec.classList.toggle('ca-hidden', shown === 0);
    if (shown) anyShown = true;
  });
  $('#caNoResults').classList.toggle('ca-hidden', anyShown || !q);
});

/* ---- scrollspy: highlight the section in view ---- */
const navItems = [...document.querySelectorAll('.ca-nav-item')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      const id = en.target.id.replace('sec-', '');
      navItems.forEach((n) => n.classList.toggle('active', n.dataset.nav === id));
    }
  });
}, { rootMargin: '-50px 0px -70% 0px', threshold: 0 });
document.querySelectorAll('.ca-section').forEach((s) => spy.observe(s));

/* smooth scroll on sub-nav click */
subnav.addEventListener('click', (e) => {
  const item = e.target.closest('.ca-nav-item');
  if (!item) return;
  e.preventDefault();
  const target = document.getElementById('sec-' + item.dataset.nav);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ---- toast ---- */
let toastTimer;
function toast(msg) {
  let t = $('#caToast');
  if (!t) { t = document.createElement('div'); t.id = 'caToast'; t.className = 'toast'; t.innerHTML = '<span></span>'; document.body.appendChild(t); }
  t.querySelector('span').textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}
