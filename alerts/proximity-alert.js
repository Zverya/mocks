/* ============================================================
   Create Proximity Alert — interactive flow
   (lives inside the Alerts app; shares its left panel + tokens)
   ============================================================ */

const $ = (id) => document.getElementById(id);

/* ---------- state ---------- */
const state = {
  name: "",
  objects: [],
  cameras: [],          // selected camera ids
  time: "all times",
  monitoredZone: [],    // polygon points (in 816x455 space)
  proximity: [],        // 2 points
};

/* ============================================================
   Sentence-builder chips & top-bar
   ============================================================ */
const alertName = $("alertName");
const createBtn = $("createAlertBtn");

function refreshChips() {
  const oc = $("objectsChip");
  oc.textContent = state.objects.length ? state.objects.join(" & ").toLowerCase() : "objects";
  oc.classList.toggle("filled", state.objects.length > 0);

  const cc = $("camerasChip");
  if (state.cameras.length === 0) { cc.textContent = "cameras"; cc.classList.remove("filled"); }
  else {
    cc.textContent = state.cameras.length === 1 ? "1 camera" : `${state.cameras.length} cameras`;
    cc.classList.add("filled");
  }

  $("timeChip").textContent = state.time;
  refreshCreateBtn();
}

function refreshCreateBtn() {
  const ready = state.name.trim() && state.objects.length && state.cameras.length && state.monitoredZone.length >= 3;
  createBtn.disabled = !ready;
}

alertName.addEventListener("input", (e) => { state.name = e.target.value; refreshCreateBtn(); });

/* ============================================================
   Popovers (objects & time)
   ============================================================ */
function positionPopover(pop, anchor) {
  const a = anchor.getBoundingClientRect();
  pop.style.left = a.left + window.scrollX + "px";
  pop.style.top = a.bottom + window.scrollY + 8 + "px";
}

function openPopover(pop, anchor) {
  closeAllPopovers();
  pop.classList.remove("hidden");
  positionPopover(pop, anchor);
}
function closeAllPopovers() {
  $("objectsPop").classList.add("hidden");
  $("timePop").classList.add("hidden");
}

$("objectsChip").addEventListener("click", (e) => { e.stopPropagation(); openPopover($("objectsPop"), e.currentTarget); });
$("timeChip").addEventListener("click", (e) => { e.stopPropagation(); openPopover($("timePop"), e.currentTarget); });

// keep clicks inside popovers from reaching the document close-handler
$("objectsPop").addEventListener("click", (e) => e.stopPropagation());
$("timePop").addEventListener("click", (e) => e.stopPropagation());

$("objectsPop").addEventListener("click", (e) => {
  const opt = e.target.closest(".opt");
  if (!opt) return;
  opt.classList.toggle("sel");
  state.objects = [...$("objectsPop").querySelectorAll(".opt.sel")].map((o) => o.dataset.obj);
  refreshChips();
});
$("objectsDone").addEventListener("click", (e) => { e.stopPropagation(); closeAllPopovers(); });

$("timePop").addEventListener("click", (e) => {
  const opt = e.target.closest(".opt");
  if (!opt) return;
  $("timePop").querySelectorAll(".opt").forEach((o) => o.classList.remove("sel"));
  opt.classList.add("sel");
  state.time = opt.dataset.time;
  refreshChips();
  closeAllPopovers();
});

document.addEventListener("click", () => closeAllPopovers());

/* ============================================================
   Choose-cameras modal
   ============================================================ */
const CAMERAS = [
  { id: "c1", name: "North 3", status: "ok" },
  { id: "c2", name: "Street", status: "ok" },
  { id: "c3", name: "North Gate", status: "warn" },
  { id: "c4", name: "North 2", status: "ok" },
  { id: "c5", name: "North 1", status: "ok" },
  { id: "c6", name: "Rear South", status: "ok" },
  { id: "c7", name: "South Gate", status: "ok" },
  { id: "c8", name: "Rear North", status: "warn" },
];
const CAM_OK = '<span class="ok"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 12l2.2 2.2L15.5 9.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const CAM_WARN = '<span class="warn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 3l10 18H2L12 3z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 10v4M12 17.5v.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>';

let camSelection = new Set();
let editingCam = null;   // camera id whose region is being drawn

function buildCameraRows() {
  const wrap = $("camChildren");
  wrap.innerHTML = "";
  CAMERAS.forEach((cam) => {
    const row = document.createElement("div");
    row.className = "cam-row";
    row.dataset.cam = cam.id;
    row.innerHTML = `
      <div class="cbox"><svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 12l4 4 10-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <img class="cam-thumb" src="assets/parking-lot.png" alt="">
      <span class="cam-name">${cam.status === "warn" ? CAM_WARN : CAM_OK}${cam.name}</span>
      <span class="cam-edit" title="Select zones"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M16.5 4.5l3 3L8 19l-3.5.5L5 16 16.5 4.5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></span>`;
    wrap.appendChild(row);
  });
}
buildCameraRows();

function renderCamChecks() {
  document.querySelectorAll("#camChildren .cam-row").forEach((row) => {
    const sel = camSelection.has(row.dataset.cam);
    row.querySelector(".cbox").classList.toggle("checked", sel);
    // the edit pencil becomes active (blue) once its camera is selected
    row.querySelector(".cam-edit").classList.toggle("active", sel);
  });
  const allOn = camSelection.size === CAMERAS.length;
  $("camList").querySelector('[data-cam="__all"] .cbox').classList.toggle("checked", allOn);
  $("locHead").querySelector(".cbox").classList.toggle("checked", allOn);
  $("camSelect").disabled = camSelection.size === 0;
}

$("camChildren").addEventListener("click", (e) => {
  const row = e.target.closest(".cam-row");
  if (!row) return;
  const id = row.dataset.cam;

  // edit pencil → configure this camera's region of interest (starts the zone flow)
  if (e.target.closest(".cam-edit")) {
    camSelection.add(id);          // editing implies the camera is selected
    renderCamChecks();
    editingCam = id;
    openZoneModal();
    return;
  }

  // otherwise toggle the camera's checkbox
  if (camSelection.has(id)) camSelection.delete(id); else camSelection.add(id);
  renderCamChecks();
});

function toggleAllCams() {
  if (camSelection.size === CAMERAS.length) camSelection.clear();
  else CAMERAS.forEach((c) => camSelection.add(c.id));
  renderCamChecks();
}
$("camList").querySelector('[data-cam="__all"]').addEventListener("click", toggleAllCams);

// location header: chevron collapses, checkbox selects all
$("locHead").addEventListener("click", (e) => {
  if (e.target.closest(".cbox")) { toggleAllCams(); return; }
  if (e.target.closest(".chev")) {
    const kids = $("camChildren");
    const collapsed = kids.classList.toggle("hidden");
    $("locChev").style.transform = collapsed ? "rotate(180deg)" : "";
  }
});

function openCameraModal() {
  camSelection = new Set(state.cameras);
  renderCamChecks();
  $("cameraModal").classList.add("show");
}
$("camerasChip").addEventListener("click", (e) => { e.stopPropagation(); openCameraModal(); });

$("camSelect").addEventListener("click", () => {
  state.cameras = [...camSelection];
  refreshChips();
  closeOverlay("cameraModal");
});

/* ============================================================
   Generic overlay close
   ============================================================ */
function closeOverlay(id) { $(id).classList.remove("show"); }
document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => closeOverlay(btn.dataset.close));
});
document.querySelectorAll(".overlay").forEach((ov) => {
  ov.addEventListener("click", (e) => { if (e.target === ov) closeOverlay(ov.id); });
});

/* ============================================================
   Zone-drawing modal (2-step wizard)
   ============================================================ */
const STEPS = [
  {
    label1: "Define monitored zone",
    l1: "Draw the monitored zone — a closed shape where objects must appear first.",
    l2: "Only objects detected here and then breaching the Proximity distance will trigger the alert.",
    hint: "Click to place points. Click the first point to close the zone.",
    next: "Next",
  },
  {
    label1: "Define proximity hazard distance",
    l1: "Draw the Proximity hazard distance — the maximum proximity allowed between objects.",
    l2: "An alert is triggered when an object is detected in the monitored zone and is closer than allowed to another object.",
    hint: "Click two points to set the maximum allowed proximity distance.",
    next: "Done",
  },
];

let zStep = 0;
const svg = $("drawSvg");
const handles = $("handles");
const canvas = $("drawCanvas");
const SVGNS = "http://www.w3.org/2000/svg";

function openZoneModal() {
  zStep = 0;
  state.monitoredZone = [];
  state.proximity = [];
  monitoredClosed = false;
  setEntireScreen(false);
  $("zoneModal").classList.add("show");
  renderStep();
}

// "Entire screen" toggle — fill the whole frame as the monitored zone
function setEntireScreen(on) {
  const was = entireScreen;
  entireScreen = on;
  $("entireScreenToggle").setAttribute("aria-checked", on ? "true" : "false");
  if (on) {
    state.monitoredZone = FULL_ZONE.map((p) => ({ ...p }));
    monitoredClosed = true;
  } else if (was) {
    // turning the toggle off — drop the full-frame zone
    state.monitoredZone = [];
    monitoredClosed = false;
  }
}
$("entireScreenToggle").addEventListener("click", () => {
  setEntireScreen(!entireScreen);
  redraw();
  validateStep();
});

function renderStep() {
  const s = STEPS[zStep];
  $("instrL1").textContent = s.l1;
  $("instrL2").textContent = s.l2;
  $("zoneNext").textContent = s.next;

  // stepper visuals
  $("dot1").className = "dot " + (zStep === 0 ? "active" : "done");
  $("dot2").className = "dot " + (zStep === 1 ? "active" : "");
  $("barFill").style.width = zStep === 1 ? "100%" : "0";
  $("lbl1").classList.toggle("active", zStep === 0);
  $("lbl2").classList.toggle("active", zStep === 1);

  $("zoneReset").style.visibility = "hidden";
  $("zoneBack").textContent = zStep === 0 ? "Cancel" : "Back";
  $("proxError").classList.add("hidden");
  // the "Full field of view" toggle only applies to defining the monitored zone
  $("zoneTools").style.display = zStep === 0 ? "flex" : "none";

  redraw();
  validateStep();
}

function pointFromEvent(e) {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 816;
  const y = ((e.clientY - r.top) / r.height) * 455;
  return { x: Math.max(0, Math.min(816, x)), y: Math.max(0, Math.min(455, y)) };
}

let monitoredClosed = false;
let entireScreen = false;
const FULL_ZONE = [{ x: 0, y: 0 }, { x: 816, y: 0 }, { x: 816, y: 455 }, { x: 0, y: 455 }];

canvas.addEventListener("click", (e) => {
  const p = pointFromEvent(e);
  if (zStep === 0) {
    if (entireScreen) return;   // whole frame is selected — manual drawing is off
    // close polygon if clicking near the first point and we have >=3
    if (state.monitoredZone.length >= 3) {
      const f = state.monitoredZone[0];
      if (Math.hypot(p.x - f.x, p.y - f.y) < 18) { monitoredClosed = true; redraw(); validateStep(); return; }
    }
    if (monitoredClosed) return;
    state.monitoredZone.push(p);
  } else {
    // the measurement tool only works inside the selected monitored zone
    if (!pointInPolygon(p, state.monitoredZone)) return;
    if (state.proximity.length >= 2) state.proximity = [];
    state.proximity.push(p);
  }
  redraw();
  validateStep();
});

function clearSvg() { while (svg.firstChild) svg.removeChild(svg.firstChild); handles.innerHTML = ""; }

function addHandle(p, prox) {
  const el = document.createElement("div");
  el.className = "handle" + (prox ? " prox" : "");
  el.style.left = (p.x / 816) * 100 + "%";
  el.style.top = (p.y / 455) * 100 + "%";
  handles.appendChild(el);
}

function redraw() {
  clearSvg();

  // monitored zone (always visible)
  if (state.monitoredZone.length) {
    const pts = state.monitoredZone.map((p) => `${p.x},${p.y}`).join(" ");
    if ((monitoredClosed && zStep === 0) || zStep === 1) {
      const poly = document.createElementNS(SVGNS, "polygon");
      poly.setAttribute("points", pts);
      poly.setAttribute("fill", "rgba(250,204,21,0.28)");
      poly.setAttribute("stroke", "#facc15");
      poly.setAttribute("stroke-width", "2.5");
      poly.setAttribute("stroke-linejoin", "round");
      svg.appendChild(poly);
    } else {
      const pl = document.createElementNS(SVGNS, "polyline");
      pl.setAttribute("points", pts);
      pl.setAttribute("fill", "rgba(250,204,21,0.18)");
      pl.setAttribute("stroke", "#facc15");
      pl.setAttribute("stroke-width", "2.5");
      pl.setAttribute("stroke-linejoin", "round");
      svg.appendChild(pl);
    }
    if (zStep === 0) state.monitoredZone.forEach((p) => addHandle(p));
  }

  // proximity hazard distance (step 2): two vertical red "borders" joined by a
  // horizontal dashed connector with round end-caps — matches the Figma element.
  if (zStep === 1 && state.proximity.length) {
    const RED = "#fb1846";
    const BORDER_H = 170;

    // clip the measurement so it is only visible inside the selected monitored zone
    const defs = document.createElementNS(SVGNS, "defs");
    const clip = document.createElementNS(SVGNS, "clipPath");
    clip.setAttribute("id", "zoneClip");
    const cpoly = document.createElementNS(SVGNS, "polygon");
    cpoly.setAttribute("points", state.monitoredZone.map((p) => `${p.x},${p.y}`).join(" "));
    clip.appendChild(cpoly);
    defs.appendChild(clip);
    svg.appendChild(defs);

    const g = document.createElementNS(SVGNS, "g");
    g.setAttribute("clip-path", "url(#zoneClip)");
    svg.appendChild(g);

    const vline = (x, yMid) => {
      const top = Math.max(8, yMid - BORDER_H / 2);
      const bot = Math.min(447, yMid + BORDER_H / 2);
      const l = document.createElementNS(SVGNS, "line");
      l.setAttribute("x1", x); l.setAttribute("y1", top);
      l.setAttribute("x2", x); l.setAttribute("y2", bot);
      l.setAttribute("stroke", RED);
      l.setAttribute("stroke-width", "3");
      l.setAttribute("stroke-linecap", "round");
      g.appendChild(l);
    };

    if (state.proximity.length === 1) {
      vline(state.proximity[0].x, state.proximity[0].y);
    } else {
      const [a, b] = state.proximity;
      const yMid = (a.y + b.y) / 2;
      const dash = document.createElementNS(SVGNS, "line");
      dash.setAttribute("x1", a.x); dash.setAttribute("y1", yMid);
      dash.setAttribute("x2", b.x); dash.setAttribute("y2", yMid);
      dash.setAttribute("stroke", RED);
      dash.setAttribute("stroke-width", "3");
      dash.setAttribute("stroke-linecap", "round");
      dash.setAttribute("stroke-dasharray", "2 9");
      g.appendChild(dash);
      vline(a.x, yMid);
      vline(b.x, yMid);
      [a, b].forEach((p) => {
        const dot = document.createElementNS(SVGNS, "circle");
        dot.setAttribute("cx", p.x); dot.setAttribute("cy", yMid);
        dot.setAttribute("r", "4"); dot.setAttribute("fill", RED);
        g.appendChild(dot);
      });
    }
  }
}

const MIN_PROX = 55; // minimum allowed horizontal distance between the two borders
function proxGap() {
  if (state.proximity.length < 2) return null;
  return Math.abs(state.proximity[0].x - state.proximity[1].x);
}

// minimum monitored-zone area (in the 816×455 canvas space ≈ 3.8% of the frame)
const MIN_ZONE_AREA = 14000;
function polygonArea(poly) {
  if (poly.length < 3) return 0;
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    a += (poly[j].x + poly[i].x) * (poly[j].y - poly[i].y);
  }
  return Math.abs(a / 2);
}

// ray-casting point-in-polygon test (point & polygon in 816x455 space)
function pointInPolygon(pt, poly) {
  if (poly.length < 3) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
    const hit = (yi > pt.y) !== (yj > pt.y) &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

function validateStep() {
  if (zStep === 0) {
    const closed = monitoredClosed && state.monitoredZone.length >= 3;
    const tooSmall = closed && polygonArea(state.monitoredZone) < MIN_ZONE_AREA;
    $("zoneNext").disabled = !(closed && !tooSmall);
    $("zoneReset").style.visibility = state.monitoredZone.length ? "visible" : "hidden";
    showWarning(tooSmall, "Selected area is too small — draw a larger monitored zone.");
  } else {
    const gap = proxGap();
    const tooClose = gap !== null && gap < MIN_PROX;
    $("zoneNext").disabled = !(state.proximity.length === 2 && !tooClose);
    $("zoneReset").style.visibility = state.proximity.length ? "visible" : "hidden";
    showWarning(tooClose, "Borders are too close — set a wider proximity distance.");
  }
}

const proxErr = $("proxError");
const proxErrText = $("proxErrorText");
function showWarning(show, msg) {
  if (show) {
    if (msg) proxErrText.textContent = msg;
    proxErr.classList.remove("hidden");
    proxErr.classList.remove("pop");
    void proxErr.offsetWidth;
    proxErr.classList.add("pop");
  } else {
    proxErr.classList.add("hidden");
  }
}

$("zoneReset").addEventListener("click", () => {
  if (zStep === 0) { state.monitoredZone = []; monitoredClosed = false; setEntireScreen(false); }
  else state.proximity = [];
  redraw();
  validateStep();
});

$("zoneBack").addEventListener("click", () => {
  if (zStep === 0) { closeOverlay("zoneModal"); }
  else { zStep = 0; renderStep(); }
});

$("zoneNext").addEventListener("click", () => {
  if (zStep === 0) { zStep = 1; renderStep(); }
  else {
    closeOverlay("zoneModal");
    refreshChips();
    const cam = CAMERAS.find((c) => c.id === editingCam);
    showToast(cam ? `Proximity zone saved for “${cam.name}”` : "Proximity zone saved");
  }
});

/* ============================================================
   Create alert
   ============================================================ */
createBtn.addEventListener("click", () => {
  if (createBtn.disabled) return;
  showToast(`“${state.name.trim()}” alert created`);
  // return to the Alerts list once the alert is created
  setTimeout(() => { window.location.href = "alerts.html"; }, 950);
});

/* ---------- success toast ---------- */
let toastTimer;
function showToast(msg) {
  $("toastMsg").textContent = msg;
  const t = $("toast");
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- init ---------- */
refreshChips();
