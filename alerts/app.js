/* ---------- Card data ----------
 * Per Figma 2002:13488 the real card is 320 × 334:
 *   hero 320 × 201 → timestamp chip top-left, source/camera chip bottom-left, 2-dot center-bottom
 *   timeline strip 320 × 8 (7 segments)
 *   body 320 × 125 (title + 5 hover actions, 3 metadata rows)
 */

const cards = [
  // ---- Row 1
  { kind: 'video', clipTime: '10:13:14 AM IDT', source: 'Restaurant Camera 02', title: 'Theft Register A',
    desc: 'shopping cart cross a line', time: '2026 May 5, 10:13 AM',
    loc: 'Lumana Retail (20 S Santa Cruz)', tag: 'Traffic control',
    box: { top: 38, left: 22, w: 28, h: 36, color: 'yellow' },
    timeline: [{w: 0.31, c: 'event'},{w: 0.06, c: 'empty'},{w: 0.31, c: 'event'},{w: 0.03, c: 'empty'},{w: 0.03, c: 'event'},{w: 0.13, c: 'event'},{w: 0.03, c: 'empty'}] },

  { kind: 'metric', metric: 'cpu', severity: 'alert',
    source: 'NVR-04 · Lumana Retail', title: 'CPU utilization high',
    value: 91, valueSuffix: '%', delta: '▲ 18% over 60min',
    desc: 'CPU above 85% threshold for 18 min', time: '2026 May 5, 10:13 AM',
    loc: 'Lumana Retail (20 S Santa Cruz)', tag: 'System health',
    chart: 'breach-rising',
    timeline: 'breach-30' },

  { kind: 'video', clipTime: '10:11:02 AM IDT', source: 'Front Exit Cam', title: 'Retail Exit Theft',
    desc: 'shopping cart cross a line', time: '2026 May 5, 10:11 AM',
    loc: 'Lumana Retail (20 S Santa Cruz)', tag: 'Line crossing',
    box: { top: 28, left: 38, w: 24, h: 50, color: 'blue' },
    timeline: [{w: 0.20, c: 'event'},{w: 0.10, c: 'empty'},{w: 0.30, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.20, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.10, c: 'event'}] },

  { kind: 'video', clipTime: '10:11:55 AM IDT', source: 'Floor Cam 03', title: 'PPE not used Factory',
    desc: 'workers not wearing safety helmet', time: '2026 May 5, 10:11 AM',
    loc: 'Lumana Demo (Unit 204)', tag: 'Protective gear',
    box: { top: 30, left: 50, w: 22, h: 42, color: 'yellow' },
    timeline: [{w: 0.40, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.20, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.20, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.05, c: 'event'}] },

  // ---- Row 2
  { kind: 'metric', metric: 'storage', severity: 'alert',
    source: 'NVR-02 · Lumana Demo', title: 'Storage disk filling up',
    value: 88, valueSuffix: '%', delta: '▲ 6% over 24h',
    desc: 'Disk at 88% — threshold 80%', time: '2026 May 5, 10:09 AM',
    loc: 'Lumana Demo (Unit 204)', tag: 'System health',
    chart: 'gradual-rise',
    timeline: 'breach-50' },

  { kind: 'video', clipTime: '10:04:18 AM IDT', source: 'Cashier Cam 01', title: 'Theft alert',
    desc: 'person complete a path', time: '2026 May 5, 10:04 AM',
    loc: 'Lumana Retail (20 S Santa Cruz)', tag: 'Traffic control',
    box: { top: 38, left: 28, w: 30, h: 38, color: 'blue' },
    timeline: [{w: 0.25, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.30, c: 'event'},{w: 0.10, c: 'empty'},{w: 0.20, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.05, c: 'event'}] },

  { kind: 'metric', metric: 'temp', severity: 'error',
    source: 'CAM-7 · Lumana Demo', title: 'Camera temperature critical',
    value: 72, valueSuffix: '°C', delta: '▲ 14°C in 12min',
    desc: 'Sensor temp 72°C — threshold 65°C', time: '2026 May 5, 10:01 AM',
    loc: 'Lumana Demo (Unit 204)', tag: 'System health',
    chart: 'breach-spike',
    timeline: 'breach-65-crit' },

  { kind: 'video', clipTime: '10:01:33 AM IDT', source: 'Machine Cam 02', title: 'Needed Staff to turn machine off',
    desc: 'person are absent for more than 10 seconds', time: '2026 May 5, 10:01 AM',
    loc: 'Lumana Demo (Unit 204)', tag: 'Absence',
    box: { top: 30, left: 36, w: 26, h: 44, color: 'blue' },
    timeline: [{w: 0.10, c: 'event'},{w: 0.10, c: 'empty'},{w: 0.30, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.30, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.10, c: 'event'}] },

  // ---- Row 3
  { kind: 'metric', metric: 'ram', severity: 'alert',
    source: 'NVR-04 · Lumana Retail', title: 'RAM usage high',
    value: 87, valueSuffix: '%', delta: '▲ 9% over 30min',
    desc: 'Memory above 80% threshold for 9 min', time: '2026 May 5, 9:59 AM',
    loc: 'Lumana Retail (20 S Santa Cruz)', tag: 'System health',
    chart: 'breach-step',
    timeline: 'breach-40' },

  { kind: 'video', clipTime: '9:59:21 AM IDT', source: 'Stock Room Cam', title: 'LG Fire',
    desc: 'fire is detected', time: '2026 May 5, 9:59 AM',
    loc: 'Lumana Demo (Unit 204)', tag: 'Fire',
    fire: true,
    timeline: [{w: 0.05, c: 'empty'},{w: 0.30, c: 'crit'},{w: 0.05, c: 'empty'},{w: 0.40, c: 'crit'},{w: 0.05, c: 'empty'},{w: 0.10, c: 'crit'},{w: 0.05, c: 'empty'}] },

  { kind: 'video', clipTime: '9:57:08 AM IDT', source: 'Aisle Cam 4', title: 'Untitled alert',
    desc: 'person enter for more than 5 seconds', time: '2026 May 5, 9:57 AM',
    loc: 'Lumana Demo', tag: 'Zone protection',
    box: { top: 26, left: 32, w: 20, h: 46, color: 'blue' },
    timeline: [{w: 0.30, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.20, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.30, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.05, c: 'event'}] },

  { kind: 'metric', metric: 'cpu', severity: 'success', status: 'resolved',
    source: 'NVR-01 · Lumana Retail', title: 'CPU utilization recovered',
    value: 42, valueSuffix: '%', delta: '▼ 49% — back to normal',
    desc: 'CPU below threshold for 5 min', time: '2026 May 5, 9:54 AM',
    loc: 'Lumana Retail (20 S Santa Cruz)', tag: 'System health',
    chart: 'recovery',
    timeline: 'recovery' },

  // ---- Row 4
  { kind: 'video', clipTime: '9:52:41 AM IDT', source: 'Cashier Cam 02', title: 'Open Cashier B',
    desc: 'person are loitering for more than 30 seconds', time: '2026 May 5, 9:52 AM',
    loc: 'Lumana Retail (20 S Santa Cruz)', tag: 'Loitering',
    box: { top: 30, left: 30, w: 20, h: 44, color: 'yellow' },
    timeline: [{w: 0.10, c: 'event'},{w: 0.10, c: 'empty'},{w: 0.40, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.20, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.10, c: 'event'}] },

  { kind: 'video', clipTime: '9:50:12 AM IDT', source: 'Front Exit Cam', title: 'Retail Exit Theft',
    desc: 'shopping cart cross a line', time: '2026 May 5, 9:50 AM',
    loc: 'Lumana Retail (20 S Santa Cruz)', tag: 'Line crossing',
    box: { top: 36, left: 44, w: 24, h: 38, color: 'yellow' },
    timeline: [{w: 0.20, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.30, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.30, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.05, c: 'event'}] },

  { kind: 'video', clipTime: '9:50:02 AM IDT', source: 'Machine Cam 02', title: 'Needed Staff to turn machine off',
    desc: 'person are absent for more than 10 seconds', time: '2026 May 5, 9:50 AM',
    loc: 'Lumana Demo (Unit 204)', tag: 'Absence',
    box: { top: 28, left: 30, w: 26, h: 46, color: 'blue' },
    timeline: [{w: 0.15, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.40, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.20, c: 'event'},{w: 0.05, c: 'empty'},{w: 0.10, c: 'event'}] },

  { kind: 'metric', metric: 'storage', severity: 'inactive', status: 'ack',
    source: 'NVR-03 · Lumana Demo', title: 'Storage disk filling up',
    value: 82, valueSuffix: '%', delta: 'acknowledged · monitoring',
    desc: 'Disk at 82% — threshold 80%', time: '2026 May 5, 9:46 AM',
    loc: 'Lumana Demo (Unit 204)', tag: 'System health',
    chart: 'flat-elevated',
    timeline: 'ack-elevated' },
];

/* ---------- Sparkline ---------- */

const W = 320, H = 201, PAD_X = 16, PAD_TOP = 36, PAD_BOTTOM = 60;
const CHART_W = W - PAD_X * 2;
const CHART_H = H - PAD_TOP - PAD_BOTTOM;

function pathFromPoints(pts) {
  return pts.length ? pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') : '';
}

function buildSeries(kind) {
  const N = 48; const out = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    let v;
    switch (kind) {
      case 'breach-rising': {
        const base = 0.35 + 0.06 * Math.sin(i * 0.7);
        const climb = t < 0.3 ? 0 : (t - 0.3) * 0.95;
        v = base + climb + (Math.random() - 0.5) * 0.04; break;
      }
      case 'gradual-rise':
        v = 0.55 + t * 0.32 + Math.sin(i * 0.5) * 0.02 + (Math.random() - 0.5) * 0.02; break;
      case 'breach-spike': {
        const base = 0.25 + 0.04 * Math.sin(i * 0.6);
        const spike = t < 0.55 ? 0 : Math.pow((t - 0.55) / 0.45, 1.4) * 0.8;
        v = base + spike + (Math.random() - 0.5) * 0.03; break;
      }
      case 'breach-step':
        v = (t < 0.4 ? 0.45 : t < 0.7 ? 0.7 : 0.85) + Math.sin(i * 0.9) * 0.03 + (Math.random() - 0.5) * 0.03; break;
      case 'recovery':
        v = (t < 0.35 ? 0.85 : t < 0.55 ? 0.85 - (t - 0.35) * 2 : 0.45) + Math.sin(i * 0.8) * 0.03 + (Math.random() - 0.5) * 0.03; break;
      case 'flat-elevated':
        v = 0.78 + Math.sin(i * 0.7) * 0.025 + (Math.random() - 0.5) * 0.02; break;
      default: v = 0.5;
    }
    v = Math.max(0.04, Math.min(0.96, v));
    out.push({ t, v });
  }
  return out;
}

function findBreachIndex(series, threshold) {
  for (let i = 0; i < series.length; i++) if (series[i].v >= threshold) return i;
  return -1;
}

function renderChart(severity, kind, opts) {
  opts = opts || {};
  const w = opts.W != null ? opts.W : W;
  const h = opts.H != null ? opts.H : H;
  const padX = opts.PAD_X != null ? opts.PAD_X : PAD_X;
  const padTop = opts.PAD_TOP != null ? opts.PAD_TOP : PAD_TOP;
  const padBottom = opts.PAD_BOTTOM != null ? opts.PAD_BOTTOM : PAD_BOTTOM;
  const strokeWidth = opts.strokeWidth != null ? opts.strokeWidth : 1.8;
  const breachR = opts.breachR != null ? opts.breachR : 3.5;
  const lastR = opts.lastR != null ? opts.lastR : 3;
  const showThreshold = opts.showThreshold != null ? opts.showThreshold : (severity === 'alert' || severity === 'error' || severity === 'inactive');
  const showBreach = opts.showBreach != null ? opts.showBreach : (severity === 'alert' || severity === 'error');
  const className = opts.className || 'chart';

  const chartW = w - padX * 2;
  const chartH = h - padTop - padBottom;

  const series = buildSeries(kind);
  const threshold = 0.65;
  const pts = series.map(s => ({
    x: padX + s.t * chartW,
    y: padTop + (1 - s.v) * chartH,
  }));

  const linePath = pathFromPoints(pts);
  const areaPath = `${linePath} L ${pts[pts.length-1].x.toFixed(1)} ${(padTop+chartH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padTop+chartH).toFixed(1)} Z`;

  const stroke = severity === 'error' ? 'var(--chart-error-stroke)'
              : severity === 'success' ? 'var(--chart-success-stroke)'
              : severity === 'inactive' ? 'var(--chart-inactive-stroke)'
              : 'var(--chart-alert-stroke)';
  const areaFill = severity === 'error' ? 'rgba(220,38,38,0.16)'
              : severity === 'success' ? 'rgba(22,163,74,0.18)'
              : severity === 'inactive' ? 'rgba(156,163,175,0.18)'
              : 'rgba(217,119,6,0.18)';

  const thresholdY = padTop + (1 - threshold) * chartH;

  let breachMarker = '';
  if (showBreach) {
    const idx = findBreachIndex(series, threshold);
    if (idx >= 0) {
      const p = pts[idx];
      breachMarker = `
        <circle cx="${p.x}" cy="${p.y}" r="${breachR * 2}" fill="rgba(220,38,38,0.18)"/>
        <circle cx="${p.x}" cy="${p.y}" r="${breachR}" fill="var(--chart-event-dot)"/>`;
    }
  }

  const last = pts[pts.length - 1];
  const lastDotColor = severity === 'success' ? 'var(--chart-success-stroke)'
                     : severity === 'error' ? 'var(--chart-error-stroke)'
                     : severity === 'inactive' ? 'var(--chart-inactive-stroke)'
                     : 'var(--chart-alert-stroke)';

  return `
    <svg class="${className}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      ${showThreshold ? `
        <line x1="${padX}" x2="${w-padX}" y1="${thresholdY}" y2="${thresholdY}"
              stroke="var(--chart-threshold)" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>` : ''}
      <path d="${areaPath}" fill="${areaFill}"/>
      <path d="${linePath}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>
      ${breachMarker}
      <circle cx="${last.x}" cy="${last.y}" r="${lastR}" fill="${lastDotColor}"/>
    </svg>`;
}

/* ---------- Timeline strip (320 × 8, 7 segments) ---------- */

function timelineFromPreset(preset) {
  // Returns array of {w, c} where c ∈ {ok, warn, crit, inactive, empty}
  switch (preset) {
    case 'breach-30': // healthy → warn at ~30%
      return [{w:0.30,c:'ok'},{w:0.02,c:'empty'},{w:0.20,c:'warn'},{w:0.02,c:'empty'},{w:0.18,c:'warn'},{w:0.02,c:'empty'},{w:0.26,c:'warn'}];
    case 'breach-40':
      return [{w:0.38,c:'ok'},{w:0.02,c:'empty'},{w:0.18,c:'warn'},{w:0.02,c:'empty'},{w:0.20,c:'warn'},{w:0.02,c:'empty'},{w:0.18,c:'warn'}];
    case 'breach-50':
      return [{w:0.50,c:'ok'},{w:0.02,c:'empty'},{w:0.15,c:'warn'},{w:0.02,c:'empty'},{w:0.13,c:'warn'},{w:0.02,c:'empty'},{w:0.16,c:'warn'}];
    case 'breach-65-crit':
      return [{w:0.55,c:'ok'},{w:0.02,c:'empty'},{w:0.10,c:'warn'},{w:0.02,c:'empty'},{w:0.08,c:'crit'},{w:0.02,c:'empty'},{w:0.21,c:'crit'}];
    case 'recovery':
      return [{w:0.35,c:'warn'},{w:0.02,c:'empty'},{w:0.10,c:'warn'},{w:0.02,c:'empty'},{w:0.45,c:'ok'},{w:0.02,c:'empty'},{w:0.04,c:'ok'}];
    case 'ack-elevated':
      return [{w:0.18,c:'ok'},{w:0.02,c:'empty'},{w:0.20,c:'warn'},{w:0.02,c:'empty'},{w:0.25,c:'inactive'},{w:0.02,c:'empty'},{w:0.31,c:'inactive'}];
    default:
      return [{w:0.4,c:'ok'},{w:0.05,c:'empty'},{w:0.25,c:'ok'},{w:0.05,c:'empty'},{w:0.25,c:'ok'}];
  }
}

const COLOR_FOR = {
  ok:       'var(--timeline-ok)',
  warn:     'var(--timeline-warn)',
  crit:     'var(--timeline-crit)',
  inactive: 'var(--timeline-inactive)',
  event:    'var(--timeline-event)',
  empty:    'var(--timeline-empty)',
};

function renderTimeline(segs) {
  return segs.map(s => `<div class="bar" style="flex: ${s.w}; background: ${COLOR_FOR[s.c]};"></div>`).join('');
}

/* ---------- Icons ---------- */

const ICON_MAIL  = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M3 7l9 6 9-6" stroke="currentColor" stroke-width="1.6"/></svg>`;
const ICON_CLOCK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const ICON_PIN   = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="1.6"/></svg>`;
const ICON_TAG   = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M3 12h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const ICON_CAM   = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="13" height="12" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M16 10l5-3v10l-5-3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const ICON_SERV  = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="6" rx="1.5" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="14" width="18" height="6" rx="1.5" stroke="currentColor" stroke-width="1.6"/><circle cx="7" cy="7" r="0.8" fill="currentColor"/><circle cx="7" cy="17" r="0.8" fill="currentColor"/></svg>`;

// Hover-toolbar icons
const ICO_PREVIEW_SM = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6"/></svg>`;
const ICO_PREVIEW_LG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 3H5a2 2 0 00-2 2v4M15 3h4a2 2 0 012 2v4M9 21H5a2 2 0 01-2-2v-4M15 21h4a2 2 0 002-2v-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const ICO_ACK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12l5 5L20 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICO_PIN_ACT = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 17v5M9 3h6l-2 5h3v6H8V8h3l-2-5z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICO_MORE = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>`;
const ICO_LIKE = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M7 22V11l5-8 1 1c1 1 1 3 0 4l-1 3h6a2 2 0 012 2l-2 8a2 2 0 01-2 1H7z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 11h4v11H3z" stroke="currentColor" stroke-width="1.6"/></svg>`;
const ICO_PLAY = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M7 5l12 7-12 7V5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

/* ---------- Card render ---------- */

function videoHero(c) {
  const fireOverlay = c.fire ? `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 70%, rgba(255,140,0,0.55) 0%, rgba(255,80,0,0.3) 30%, transparent 70%);"></div>` : '';
  const box = c.box ? `<div class="detect-box ${c.box.color === 'blue' ? 'blue' : ''}" style="top:${c.box.top}%;left:${c.box.left}%;width:${c.box.w}%;height:${c.box.h}%"></div>` : '';
  return `
    <div class="hero video">
      ${fireOverlay}
      ${box}
      <span class="chip-time">${ICON_CLOCK} ${c.clipTime}</span>
      <div class="hover-actions">
        <button title="Inline preview">${ICO_PREVIEW_SM}</button>
        <button title="Open in larger view">${ICO_PREVIEW_LG}</button>
      </div>
      <div class="controls-2dots"><span class="on"></span><span></span></div>
      <span class="chip-source">${ICON_CAM} ${c.source}</span>
    </div>`;
}

function metricHero(c) {
  const sourceClass = c.severity === 'error' ? 'system-crit'
                    : c.severity === 'success' ? 'system-ok'
                    : c.severity === 'inactive' ? 'system-ack'
                    : 'system-warn';
  return `
    <div class="hero metric ${c.severity}">
      ${renderChart(c.severity, c.chart)}
      <span class="chip-time">${ICON_CLOCK} ${c.time.split(',')[1].trim()}</span>
      <div class="hover-actions">
        <button title="Show metric chart inline">${ICO_PREVIEW_SM}</button>
        <button title="Open metric detail">${ICO_PREVIEW_LG}</button>
      </div>
      <div class="value-row">
        <div class="value">${c.value}<span class="value-suffix">${c.valueSuffix}</span></div>
        <div class="delta">${c.delta}</div>
      </div>
      <span class="chip-source ${sourceClass}">${ICON_SERV} ${c.source}</span>
    </div>`;
}

function timelineStrip(c) {
  const segs = c.kind === 'metric' ? timelineFromPreset(c.timeline) : c.timeline;
  return `<div class="timeline-strip">${renderTimeline(segs)}</div>`;
}

function cardBody(c) {
  const status = c.status === 'resolved'
    ? `<span class="status-pill resolved">Resolved</span>`
    : c.status === 'ack'
    ? `<span class="status-pill ack">Ack</span>`
    : '';
  // 5 always-visible icons per production card (Figma 2002:13511..13516)
  const titleActions = `
    <div class="title-actions">
      <button class="primary-action" title="Like">${ICO_LIKE}</button>
      <button title="Play">${ICO_PLAY}</button>
      <button title="Open large">${ICO_PREVIEW_LG}</button>
      <button title="Acknowledge">${ICO_ACK}</button>
      <button title="More">${ICO_MORE}</button>
    </div>`;

  return `
    <div class="body">
      <div class="title-row">
        <div class="title">${c.title}</div>
        ${status}
        ${titleActions}
      </div>
      <div class="meta">${ICON_MAIL}<span class="meta-text">${c.desc}</span></div>
      <div class="meta">${ICON_CLOCK}<span class="meta-text">${c.time}</span></div>
      <div class="meta meta-row3">
        <div class="meta" style="gap:6px;min-width:0;flex:1;height:auto;">${ICON_PIN}<span class="meta-text">${c.loc}</span></div>
        <span class="tag-pill">${ICON_TAG}${c.tag}</span>
      </div>
    </div>`;
}

function cardHTML(c) {
  const hero = c.kind === 'metric' ? metricHero(c) : videoHero(c);
  return `<div class="card">${hero}${timelineStrip(c)}${cardBody(c)}</div>`;
}

const grid = document.getElementById('grid');
if (grid) grid.innerHTML = cards.map(cardHTML).join('');
