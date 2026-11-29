// Jeju Companion — publication-grade route map (v1.3.0)
// Google-Maps-style: geography scales on zoom, annotations stay fixed size.

const MAP_DAYS = [
  { day: 1, color: "#1E3A8A", name: "North Arrival", total: "~40 min", dashed: false, thick: false,
    route: [
      { label: "Jeju Int'l Airport", x: 435, y: 255, type: "airport" },
      { label: "Jeju City Hotel", x: 455, y: 263, drive: "15 min", type: "base" },
      { label: "Dongmun Market", x: 466, y: 271, drive: "15 min" },
      { label: "Donsadon BBQ", x: 452, y: 277, drive: "15 min" },
      { label: "Jeju City Hotel", x: 455, y: 263, drive: "10 min", type: "base" },
    ] },
  { day: 2, color: "#0D9488", name: "Northwest Coast", total: "~1 hr 40 min", dashed: false, thick: false,
    route: [
      { label: "Jeju City Hotel", x: 455, y: 263, type: "base" },
      { label: "Aewol Coast", x: 325, y: 255, drive: "30 min" },
      { label: "Noraba Seafood", x: 314, y: 262, drive: "10 min" },
      { label: "Hyeopjae & Umu", x: 220, y: 290, drive: "20 min" },
      { label: "Samseonghyeol Hotpot", x: 460, y: 278, drive: "40 min" },
      { label: "Jeju City Hotel", x: 455, y: 263, drive: "10 min", type: "base" },
    ] },
  { day: 3, color: "#E11D48", name: "East Loop & Udo", total: "~2 hr 10 min", dashed: false, thick: false,
    route: [
      { label: "Jeju City Hotel", x: 455, y: 263, type: "base" },
      { label: "Hamdeok Beach", x: 575, y: 258, drive: "25 min" },
      { label: "Seongsan Ferry", x: 735, y: 340, drive: "35 min" },
      { label: "Udo Island", x: 788, y: 316, drive: "ferry", ferry: true },
      { label: "Seopjikoji", x: 728, y: 366, drive: "15 min" },
      { label: "Myeongjin Abalone", x: 648, y: 306, drive: "20 min" },
      { label: "Jeju City Hotel", x: 455, y: 263, drive: "50 min", type: "base" },
    ] },
  { day: 4, color: "#D97706", name: "West→South Transfer", total: "~2 hr 10 min", dashed: false, thick: true,
    route: [
      { label: "Jeju City Hotel", x: 455, y: 263, type: "base" },
      { label: "Sinchang Windmill", x: 200, y: 402, drive: "55 min" },
      { label: "Yongmeori & Sanbangsan", x: 256, y: 438, drive: "25 min" },
      { label: "Cafe Gyulkkot Darak", x: 380, y: 470, drive: "30 min" },
      { label: "Jungmun Resort", x: 446, y: 486, drive: "20 min", type: "base" },
      { label: "Suksungdo BBQ", x: 452, y: 480, drive: "10 min" },
      { label: "Jungmun Resort", x: 446, y: 486, drive: "10 min", type: "base" },
    ] },
  { day: 5, color: "#7C3AED", name: "South Luxury Cluster", total: "~1 hr 15 min", dashed: false, thick: false,
    route: [
      { label: "Jungmun Resort", x: 446, y: 486, type: "base" },
      { label: "Cafe Lucia's", x: 415, y: 478, drive: "15 min" },
      { label: "CHUNSHIM Hairtail", x: 435, y: 482, drive: "10 min" },
      { label: "Jusangjeolli Cliff", x: 440, y: 476, drive: "15 min" },
      { label: "Cheonjiyeon Waterfall", x: 476, y: 488, drive: "20 min" },
      { label: "Negeori Restaurant", x: 470, y: 485, drive: "20 min" },
    ] },
  { day: 6, color: "#475569", name: "South→North Departure", total: "~1 hr 10 min", dashed: true, thick: false,
    route: [
      { label: "Jungmun Resort", x: 446, y: 486, type: "base" },
      { label: "Terarosa Coffee", x: 462, y: 476, drive: "15 min" },
      { label: "Dodu-dong Rainbow", x: 440, y: 252, drive: "55 min" },
      { label: "Jeju Int'l Airport", x: 435, y: 255, drive: "10 min", type: "airport" },
    ] },
];

function islandPath() {
  return "M 500 250 C 620 248 720 262 800 320 C 845 355 840 400 790 430 C 720 475 620 490 500 490 C 370 490 240 475 170 430 C 125 400 120 355 165 320 C 240 262 370 252 500 250 Z";
}

function buildWorldSVG(activeDays) {
  const visible = new Set(activeDays);
  const W = 1000, H = 720;
  let routes = "";
  MAP_DAYS.forEach(d => {
    if (!visible.has(d.day)) return;
    const pts = d.route.map(s => [s.x, s.y]);
    const strokeW = d.thick ? 5 : (d.dashed ? 2.5 : 3.2);
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      const isFerry = d.route[i + 1].ferry;
      const dPath = `M ${a[0]} ${a[1]} C ${(a[0]+b[0])/2} ${a[1]}, ${(a[0]+b[0])/2} ${b[1]}, ${b[0]} ${b[1]}`;
      routes += `<path d="${dPath}" fill="none" stroke="${d.color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" ${isFerry ? 'stroke-dasharray="5 5"' : d.dashed ? 'stroke-dasharray="10 8"' : ''} opacity="0.95"/>`;
    }
  });
  return `<svg id="jejuMap" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
    <rect width="${W}" height="${H}" fill="#E6EEF4"/>
    <ellipse cx="500" cy="370" rx="390" ry="160" fill="none" stroke="#D8E2EA" stroke-width="1"/>
    <path d="${islandPath()}" fill="#FAF8F5" stroke="#D8D2C8" stroke-width="1.5"/>
    <ellipse cx="500" cy="370" rx="250" ry="85" fill="none" stroke="#EFECE6" stroke-width="1.2"/>
    <ellipse cx="500" cy="370" rx="160" ry="55" fill="none" stroke="#EFECE6" stroke-width="1.2"/>
    <ellipse cx="788" cy="316" rx="22" ry="14" fill="#FAF8F5" stroke="#D8D2C8" stroke-width="1.2"/>
    ${routes}
  </svg>`;
}

function renderJejuMap(container) {
  let activeDays = new Set([1, 2, 3, 4, 5, 6]);
  let vb = { x: 0, y: 0, w: 1000, h: 720 };

  container.innerHTML = `
    <div class="map-header">
      <div class="map-title">JEJU ISLAND 6D5N SELF-DRIVE ROUTE MAP</div>
      <div class="map-sub">12–17 April 2027 · 2 Couples · Zero-Backtracking Loop</div>
    </div>
    <div class="map-stage" id="mapStage">
      <div id="mapSvgWrap"></div>
      <div id="mapOverlay"></div>
      <div class="compass">N<span class="compass-arrow">▲</span></div>
      <div class="scalebar"><span>0</span><span>10</span><span>20 km</span></div>
    </div>
    <div class="map-controls">
      <button id="zoomIn" class="zbtn">＋</button>
      <button id="zoomOut" class="zbtn">－</button>
      <button id="zoomReset" class="zbtn">⤢</button>
    </div>
    <div class="map-legend" id="mapLegend">
      <div class="legend-title">Routes</div>
      <button class="legend-all active" id="legendAll">All 6 days</button>
      ${MAP_DAYS.map(d => `<button class="legend-item" data-day="${d.day}" style="--c:${d.color}"><span class="swatch" style="background:${d.color}"></span><span class="lname">Day ${d.day} · ${d.name}</span><span class="ltime">${d.total}</span></button>`).join("")}
    </div>`;

  const stage = container.querySelector("#mapStage");
  const overlay = container.querySelector("#mapOverlay");
  const svgWrap = container.querySelector("#mapSvgWrap");

  function applyVB() {
    const svg = svgWrap.querySelector("#jejuMap");
    if (svg) svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    positionAnnotations();
  }

  function project(gx, gy) {
    const r = stage.getBoundingClientRect();
    const s = Math.min(r.width / vb.w, r.height / vb.h);
    const offX = (r.width - vb.w * s) / 2;
    const offY = (r.height - vb.h * s) / 2;
    return { x: (gx - vb.x) * s + offX, y: (gy - vb.y) * s + offY };
  }

  function renderAnnotations() {
    overlay.innerHTML = "";
    const visible = new Set(activeDays);
    const els = [];
    // collect pins + labels + pills
    MAP_DAYS.forEach(d => {
      if (!visible.has(d.day)) return;
      let num = 0;
      d.route.forEach((s, i) => {
        if (s.type === "base") return;
        num++;
        els.push({ kind: "pin", gx: s.x, gy: s.y, color: d.color, n: num });
        els.push({ kind: "label", gx: s.x, gy: s.y, text: s.label, dy: s.y > 380 ? 22 : -16 });
      });
      for (let i = 0; i < d.route.length - 1; i++) {
        const a = d.route[i], b = d.route[i + 1];
        if (b.drive && b.drive !== "ferry") {
          els.push({ kind: "pill", gx: (a.x + b.x) / 2, gy: (a.y + b.y) / 2, color: d.color, text: b.drive });
        }
      }
    });
    // bases
    els.push({ kind: "base", gx: 455, gy: 263, color: "#1E3A8A", text: "Base 1 · Jeju City" });
    els.push({ kind: "base", gx: 446, gy: 486, color: "#7C3AED", text: "Base 2 · Jungmun/Seogwipo" });
    // Hallasan + Udo labels (fixed geographic)
    els.push({ kind: "land", gx: 500, gy: 392, text: "Hallasan" });
    els.push({ kind: "land", gx: 788, gy: 300, text: "Udo" });

    els.forEach(e => {
      const el = document.createElement("div");
      el.dataset.gx = e.gx; el.dataset.gy = e.gy;
      el.className = "ann " + e.kind;
      if (e.kind === "pin") { el.textContent = e.n; el.style.background = e.color; }
      else if (e.kind === "label") { el.textContent = e.text; el.style.color = "#1f2937"; el.dataset.dy = e.dy; }
      else if (e.kind === "pill") { el.textContent = e.text; el.style.borderColor = e.color; el.style.color = e.color; }
      else if (e.kind === "base") { el.innerHTML = `<span class="house" style="background:${e.color}"></span><span class="bname">${e.text}</span>`; el.style.color = e.color; }
      else if (e.kind === "land") { el.textContent = e.text; el.classList.add("land"); }
      overlay.appendChild(el);
    });
  }

  function positionAnnotations() {
    overlay.querySelectorAll(".ann").forEach(el => {
      const gx = parseFloat(el.dataset.gx), gy = parseFloat(el.dataset.gy);
      const p = project(gx, gy);
      if (el.classList.contains("pin")) {
        el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
      } else if (el.classList.contains("label")) {
        const dy = parseFloat(el.dataset.dy || 0);
        el.style.transform = `translate(${p.x}px, ${p.y + dy}px) translateX(-50%)`;
      } else if (el.classList.contains("pill")) {
        el.style.transform = `translate(${p.x}px, ${p.y - 12}px) translate(-50%, -50%)`;
      } else if (el.classList.contains("base")) {
        el.style.transform = `translate(${p.x}px, ${p.y + 22}px) translateX(-50%)`;
      } else {
        el.style.transform = `translate(${p.x}px, ${p.y}px) translateX(-50%)`;
      }
    });
  }

  function rebuild() {
    svgWrap.innerHTML = buildWorldSVG(activeDays);
    renderAnnotations();
    applyVB();
  }

  // zoom buttons
  container.querySelector("#zoomIn").onclick = () => { const f = 0.78; zoomAt(0.5, 0.5, f); };
  container.querySelector("#zoomOut").onclick = () => { const f = 1.28; zoomAt(0.5, 0.5, f); };
  container.querySelector("#zoomReset").onclick = () => { vb = { x: 0, y: 0, w: 1000, h: 720 }; applyVB(); };

  function zoomAt(sx, sy, f) {
    const cx = vb.x + vb.w * sx, cy = vb.y + vb.h * sy;
    vb.w *= f; vb.h *= f;
    vb.x = cx - vb.w * sx; vb.y = cy - vb.h * sy;
    applyVB();
  }

  // wheel zoom (desktop)
  stage.addEventListener("wheel", e => { e.preventDefault(); const r = stage.getBoundingClientRect(); const sx = (e.clientX - r.left) / r.width, sy = (e.clientY - r.top) / r.height; zoomAt(sx, sy, e.deltaY > 0 ? 1.15 : 0.85); }, { passive: false });

  // multi-touch: 1-finger pan + 2-finger pinch
  const pointers = new Map();
  let pinch = null, pan = null;
  stage.addEventListener("pointerdown", e => {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) { pan = { x: e.clientX, y: e.clientY, ox: vb.x, oy: vb.y }; pinch = null; }
    else if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { dist: Math.hypot(b.x - a.x, b.y - a.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, vw: vb.w, vh: vb.h, vx: vb.x, vy: vb.y }; pan = null; }
  });
  stage.addEventListener("pointermove", e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1 && pan) {
      const scale = vb.w / stage.clientWidth;
      vb.x = pan.ox - (e.clientX - pan.x) * scale;
      vb.y = pan.oy - (e.clientY - pan.y) * scale;
      applyVB();
    } else if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const factor = pinch.dist / dist;
      const newW = pinch.vw * factor, newH = pinch.vh * factor;
      if (newW > 40 && newW < 4000) {
        const r = stage.getBoundingClientRect();
        const sx = (pinch.cx - r.left) / r.width, sy = (pinch.cy - r.top) / r.height;
        vb.w = newW; vb.h = newH;
        vb.x = (pinch.vx + sx * pinch.vw) - sx * newW;
        vb.y = (pinch.vy + sy * pinch.vh) - sy * newH;
        applyVB();
      }
    }
  });
  const endPointer = e => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (pointers.size < 1) pan = null; };
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  // day toggle
  function refreshLegend() {
    container.querySelectorAll(".legend-item").forEach(b => b.classList.toggle("active", activeDays.has(Number(b.dataset.day))));
    container.querySelector("#legendAll").classList.toggle("active", activeDays.size === 6);
  }
  container.querySelector("#legendAll").onclick = () => { activeDays = new Set([1, 2, 3, 4, 5, 6]); rebuild(); refreshLegend(); };
  container.querySelectorAll(".legend-item").forEach(b => b.onclick = () => {
    const d = Number(b.dataset.day);
    if (activeDays.has(d) && activeDays.size > 1) activeDays.delete(d); else { if (activeDays.size === 1) activeDays.clear(); activeDays.add(d); }
    rebuild(); refreshLegend();
  });

  rebuild();
}
