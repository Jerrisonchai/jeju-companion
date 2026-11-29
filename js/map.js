// Jeju Companion — publication-grade SVG route map (v1.2.0)
// Self-contained vector map with pan/zoom + per-day toggle filter.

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
  // stylized oval with slight irregularities
  return "M 500 250 C 620 248 720 262 800 320 C 845 355 840 400 790 430 C 720 475 620 490 500 490 C 370 490 240 475 170 430 C 125 400 120 355 165 320 C 240 262 370 252 500 250 Z";
}

function routePath(pts, ferrySeg) {
  // smooth bezier through points; ferry segments get a straighter, dashed feel
  let d = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const mx = (x1 + x2) / 2;
    if (i === 0) d = `M ${x1} ${y1}`;
    d += ` C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
  }
  return d;
}

function midpoint(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }

function buildMapSVG(activeDays) {
  const W = 1000, H = 720;
  const visible = new Set(activeDays);
  let routesSvg = "", pinsSvg = "", pillsSvg = "", labelsSvg = "";

  MAP_DAYS.forEach(d => {
    if (!visible.has(d.day)) return;
    const pts = d.route.map(s => [s.x, s.y]);
    const strokeW = d.thick ? 5 : (d.dashed ? 2.5 : 3.2);
    const dash = d.dashed ? "10 8" : (d.route.some(s => s.ferry) ? "" : "none");
    // draw route (split ferry segments as dashed)
    let segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const isFerry = d.route[i + 1].ferry;
      segs.push({ a: pts[i], b: pts[i + 1], ferry: isFerry, drive: d.route[i + 1].drive });
    }
    segs.forEach(sg => {
      const dPath = `M ${sg.a[0]} ${sg.a[1]} C ${(sg.a[0]+sg.b[0])/2} ${sg.a[1]}, ${(sg.a[0]+sg.b[0])/2} ${sg.b[1]}, ${sg.b[0]} ${sg.b[1]}`;
      routesSvg += `<path d="${dPath}" fill="none" stroke="${d.color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" ${sg.ferry ? 'stroke-dasharray="5 5"' : dash ? `stroke-dasharray="${dash}"` : ''} opacity="0.95"/>`;
      // drive-time pill at midpoint
      if (sg.drive && sg.drive !== "ferry") {
        const [mx, my] = midpoint(sg.a, sg.b);
        const t = sg.drive;
        const wpx = t.length * 6.2 + 16;
        pillsSvg += `<g><rect x="${mx - wpx/2}" y="${my - 11}" rx="10" width="${wpx}" height="20" fill="#ffffff" stroke="${d.color}" stroke-width="1" opacity="0.97"/><text x="${mx}" y="${my + 3.5}" text-anchor="middle" font-size="11" font-weight="700" fill="${d.color}" font-family="Inter, sans-serif">${t}</text></g>`;
      }
    });
    // numbered pins
    d.route.forEach((s, i) => {
      if (s.type === "base") return;
      pinsSvg += `<g><circle cx="${s.x}" cy="${s.y}" r="10" fill="${d.color}" stroke="#fff" stroke-width="2"/><text x="${s.x}" y="${s.y + 3.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="Inter, sans-serif">${i + 1}</text></g>`;
    });
    // labels
    d.route.forEach(s => {
      if (s.type === "base") return;
      const dy = (s.y > 380) ? 22 : -16;
      labelsSvg += `<text x="${s.x}" y="${s.y + dy}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#1f2937" font-family="Inter, sans-serif" paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round">${s.label}</text>`;
    });
  });

  // base markers (always visible)
  const bases = [
    { label: "Base 1 · Jeju City", x: 455, y: 263, color: "#1E3A8A" },
    { label: "Base 2 · Jungmun/Seogwipo", x: 446, y: 486, color: "#7C3AED" },
  ];
  let baseSvg = bases.map(b => `<g>
    <rect x="${b.x - 9}" y="${b.y - 9}" width="18" height="14" rx="2" fill="${b.color}" stroke="#fff" stroke-width="1.5"/>
    <path d="M ${b.x - 9} ${b.y + 5} L ${b.x} ${b.y + 13} L ${b.x + 9} ${b.y + 5} Z" fill="${b.color}" stroke="#fff" stroke-width="1.5"/>
    <text x="${b.x}" y="${b.y + 26}" text-anchor="middle" font-size="11" font-weight="700" fill="${b.color}" font-family="Inter, sans-serif" paint-order="stroke" stroke="#fff" stroke-width="3">${b.label}</text>
  </g>`).join("");

  return `
  <svg id="jejuMap" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
    <rect width="${W}" height="${H}" fill="#E6EEF4"/>
    <!-- ocean contour hint -->
    <ellipse cx="500" cy="370" rx="390" ry="160" fill="none" stroke="#D8E2EA" stroke-width="1"/>
    <!-- island -->
    <path d="${islandPath()}" fill="#FAF8F5" stroke="#D8D2C8" stroke-width="1.5"/>
    <!-- topographic contours -->
    <ellipse cx="500" cy="370" rx="250" ry="85" fill="none" stroke="#EFECE6" stroke-width="1.2"/>
    <ellipse cx="500" cy="370" rx="160" ry="55" fill="none" stroke="#EFECE6" stroke-width="1.2"/>
    <!-- Hallasan anchor -->
    <circle cx="500" cy="365" r="7" fill="#C8BFB0"/>
    <text x="500" y="392" text-anchor="middle" font-size="10" fill="#9a8f7f" font-family="Inter, sans-serif" paint-order="stroke" stroke="#FAF8F5" stroke-width="3">Hallasan</text>
    <!-- Udo island -->
    <ellipse cx="788" cy="316" rx="22" ry="14" fill="#FAF8F5" stroke="#D8D2C8" stroke-width="1.2"/>
    <text x="788" y="302" text-anchor="middle" font-size="10" fill="#7a8a8e" font-family="Inter, sans-serif" paint-order="stroke" stroke="#E6EEF4" stroke-width="3">Udo</text>

    ${routesSvg}${pillsSvg}${pinsSvg}${baseSvg}${labelsSvg}

    <!-- compass rose -->
    <g transform="translate(880 120)">
      <circle r="24" fill="#fff" opacity="0.85"/>
      <path d="M 0 -18 L 5 8 L 0 4 L -5 8 Z" fill="#475569"/>
      <text y="-28" text-anchor="middle" font-size="11" font-weight="700" fill="#475569" font-family="Inter, sans-serif">N</text>
    </g>
    <!-- scale bar -->
    <g transform="translate(150 620)">
      <line x1="0" y1="0" x2="120" y2="0" stroke="#475569" stroke-width="2"/>
      <line x1="0" y1="-4" x2="0" y2="4" stroke="#475569" stroke-width="2"/>
      <line x1="60" y1="-4" x2="60" y2="4" stroke="#475569" stroke-width="2"/>
      <line x1="120" y1="-4" x2="120" y2="4" stroke="#475569" stroke-width="2"/>
      <text x="0" y="14" text-anchor="middle" font-size="9" fill="#475569" font-family="Inter, sans-serif">0</text>
      <text x="60" y="14" text-anchor="middle" font-size="9" fill="#475569" font-family="Inter, sans-serif">10</text>
      <text x="120" y="14" text-anchor="middle" font-size="9" fill="#475569" font-family="Inter, sans-serif">20 km</text>
    </g>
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
      <div id="mapSvgWrap">${buildMapSVG(activeDays)}</div>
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

  function applyVB() {
    const svg = container.querySelector("#jejuMap");
    if (svg) svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  }

  function rebuild() {
    document.getElementById("mapSvgWrap").innerHTML = buildMapSVG(activeDays);
    applyVB();
  }

  // zoom
  container.querySelector("#zoomIn").onclick = () => { const f = 0.78; const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2; vb.w *= f; vb.h *= f; vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2; applyVB(); };
  container.querySelector("#zoomOut").onclick = () => { const f = 1.28; const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2; vb.w *= f; vb.h *= f; vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2; applyVB(); };
  container.querySelector("#zoomReset").onclick = () => { vb = { x: 0, y: 0, w: 1000, h: 720 }; applyVB(); };

  // wheel zoom
  stage.addEventListener("wheel", e => { e.preventDefault(); const f = e.deltaY > 0 ? 1.15 : 0.85; const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2; vb.w *= f; vb.h *= f; vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2; applyVB(); }, { passive: false });

  // Multi-touch: 1-finger pan + 2-finger pinch zoom
  const pointers = new Map();
  let pinch = null, pan = null;

  stage.addEventListener("pointerdown", e => {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      pan = { x: e.clientX, y: e.clientY, ox: vb.x, oy: vb.y };
      pinch = null;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { dist: Math.hypot(b.x - a.x, b.y - a.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, vw: vb.w, vh: vb.h, vx: vb.x, vy: vb.y };
      pan = null;
    }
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
        const rect = stage.getBoundingClientRect();
        const sx = (pinch.cx - rect.left) / rect.width;
        const sy = (pinch.cy - rect.top) / rect.height;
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
    rebuild();
    refreshLegend();
  });
}
