// Jeju Companion — geographic route map (v3: exact Gemini coordinates)
// Every stop carries real latitude/longitude. geoProject() maps lat/lon onto the
// canvas with a cos(latitude) correction so directions + relative distances stay
// true-to-perspective. Google-Maps-style: geography scales on zoom, annotations
// stay fixed size. (LANG + L() are defined globally in main.js)

const GEO = { lon0: 126.55, lat0: 33.375, k: 950, cx: 515, cy: 362, cos: Math.cos(33.375 * Math.PI / 180) };
function geoProject(lat, lon) {
  return { x: GEO.cx + (lon - GEO.lon0) * GEO.cos * GEO.k, y: GEO.cy - (lat - GEO.lat0) * GEO.k };
}
const P = s => geoProject(s.lat, s.lon);

const MAP_DAYS = [
  { day: 1, color: "#1E3A8A", name: { en: "North Arrival", zh: "北部抵达", ko: "북부 도착" }, total: "~40 min", dashed: false, thick: false,
    route: [
      { label: { en: "Jeju Int'l Airport", zh: "济州国际机场", ko: "제주국제공항" }, lat: 33.5113, lon: 126.4930, type: "airport" },
      { label: { en: "Jeju City Hotel", zh: "济州市酒店", ko: "제주시 호텔" }, lat: 33.4996, lon: 126.5312, drive: "15 min", type: "base" },
      { label: { en: "Dongmun Market", zh: "东门市场", ko: "동문시장" }, lat: 33.5108, lon: 126.5261, drive: "15 min" },
      { label: { en: "Donsadon BBQ", zh: "豚舍豚烧烤", ko: "돈사돈 BBQ" }, lat: 33.4800, lon: 126.4600, drive: "15 min" },
      { label: { en: "Jeju City Hotel", zh: "济州市酒店", ko: "제주시 호텔" }, lat: 33.4996, lon: 126.5312, drive: "10 min", type: "base" },
    ] },
  { day: 2, color: "#0D9488", name: { en: "Northwest Coast & Hanbok", zh: "西北海岸与韩服", ko: "북서 해안 & 한복" }, total: "~1 hr 55 min", dashed: false, thick: false,
    route: [
      { label: { en: "Jeju City Hotel", zh: "济州市酒店", ko: "제주시 호텔" }, lat: 33.4996, lon: 126.5312, type: "base" },
      { label: { en: "Aewol Coast", zh: "涯月海岸", ko: "애월 해안" }, lat: 33.4800, lon: 126.3600, drive: "30 min" },
      { label: { en: "Noraba Seafood", zh: "Noraba 海鲜", ko: "노라바 해물" }, lat: 33.4828, lon: 126.3765, drive: "10 min" },
      { label: { en: "Hyeopjae & Umu", zh: "挟才与 Umu", ko: "협재 & 우무" }, lat: 33.3900, lon: 126.2400, drive: "20 min" },
      { label: { en: "Jejumok-Gwana (Hanbok)", zh: "济州牧官衙（韩服）", ko: "제주목관아 (한복)" }, lat: 33.5140, lon: 126.5222, drive: "40 min" },
      { label: { en: "Samseonghyeol Hotpot", zh: "三姓穴火锅", ko: "삼성혈 전골" }, lat: 33.4900, lon: 126.5000, drive: "15 min" },
      { label: { en: "Jeju City Hotel", zh: "济州市酒店", ko: "제주시 호텔" }, lat: 33.4996, lon: 126.5312, drive: "10 min", type: "base" },
    ] },
  { day: 3, color: "#E11D48", name: { en: "East Loop & Udo", zh: "东部环线与牛岛", ko: "동부 루프 & 우도" }, total: "~2 hr 10 min", dashed: false, thick: false,
    route: [
      { label: { en: "Jeju City Hotel", zh: "济州市酒店", ko: "제주시 호텔" }, lat: 33.4996, lon: 126.5312, type: "base" },
      { label: { en: "Hamdeok Beach", zh: "咸德海滩", ko: "함덕 해변" }, lat: 33.5413, lon: 126.6684, drive: "25 min" },
      { label: { en: "Seongsan Ferry", zh: "城山渡轮", ko: "성산 페리" }, lat: 33.4754, lon: 126.9317, drive: "35 min" },
      { label: { en: "Udo Island", zh: "牛岛", ko: "우도" }, lat: 33.5060, lon: 126.9556, drive: "ferry", ferry: true },
      { label: { en: "Seopjikoji", zh: "涉地可支", ko: "섭지코지" }, lat: 33.4240, lon: 126.9307, drive: "15 min" },
      { label: { en: "Myeongjin Abalone", zh: "明珍鲍鱼", ko: "명진전복" }, lat: 33.5325, lon: 126.8502, drive: "20 min" },
      { label: { en: "Jeju City Hotel", zh: "济州市酒店", ko: "제주시 호텔" }, lat: 33.4996, lon: 126.5312, drive: "50 min", type: "base" },
    ] },
  { day: 4, color: "#D97706", name: { en: "West→South Transfer", zh: "西至南转移", ko: "서→남 이동" }, total: "~2 hr 10 min", dashed: false, thick: true,
    route: [
      { label: { en: "Jeju City Hotel", zh: "济州市酒店", ko: "제주시 호텔" }, lat: 33.4996, lon: 126.5312, type: "base" },
      { label: { en: "Sinchang Windmill", zh: "新昌风车", ko: "신창 풍차" }, lat: 33.3442, lon: 126.1735, drive: "55 min" },
      { label: { en: "Yongmeori & Sanbangsan", zh: "龙头海岸与山房山", ko: "용머리 & 산방산" }, lat: 33.2367, lon: 126.3128, drive: "25 min" },
      { label: { en: "Cafe Gyulkkot Darak", zh: "橘花多乐咖啡", ko: "귤꽃다락 카페" }, lat: 33.2500, lon: 126.5200, drive: "30 min" },
      { label: { en: "Jungmun Resort", zh: "中文度假村", ko: "중문 리조트" }, lat: 33.2478, lon: 126.4139, drive: "20 min", type: "base" },
      { label: { en: "Suksungdo BBQ", zh: "熟成道烧烤", ko: "숙성도 BBQ" }, lat: 33.2631, lon: 126.3956, drive: "10 min" },
      { label: { en: "Jungmun Resort", zh: "中文度假村", ko: "중문 리조트" }, lat: 33.2478, lon: 126.4139, drive: "10 min", type: "base" },
    ] },
  { day: 5, color: "#7C3AED", name: { en: "South Luxury Cluster", zh: "南部豪华集群", ko: "남부 럭셔리 클러스터" }, total: "~1 hr 45 min", dashed: false, thick: false,
    route: [
      { label: { en: "Jungmun Resort", zh: "中文度假村", ko: "중문 리조트" }, lat: 33.2478, lon: 126.4139, type: "base" },
      { label: { en: "Cafe Lucia's", zh: "Lucia's 咖啡", ko: "카페 루시아스" }, lat: 33.2400, lon: 126.3600, drive: "15 min" },
      { label: { en: "CHUNSHIM Hairtail", zh: "春心带鱼", ko: "춘심 갈치" }, lat: 33.2645, lon: 126.3706, drive: "10 min" },
      { label: { en: "Jusangjeolli Cliff", zh: "柱状节理带", ko: "주상절리대" }, lat: 33.2375, lon: 126.4252, drive: "15 min" },
      { label: { en: "Cheonjiyeon Waterfall", zh: "天地渊瀑布", ko: "천지연폭포" }, lat: 33.2469, lon: 126.5545, drive: "20 min" },
      { label: { en: "Negeori Restaurant", zh: "四街餐厅", ko: "네거리 식당" }, lat: 33.2488, lon: 126.5592, drive: "20 min" },
      { label: { en: "Jungmun Resort", zh: "中文度假村", ko: "중문 리조트" }, lat: 33.2478, lon: 126.4139, drive: "30 min", type: "base" },
    ] },
  { day: 6, color: "#475569", name: { en: "South→North Departure", zh: "南至北返程", ko: "남→북 출발" }, total: "~1 hr 10 min", dashed: true, thick: false,
    route: [
      { label: { en: "Jungmun Resort", zh: "中文度假村", ko: "중문 리조트" }, lat: 33.2478, lon: 126.4139, type: "base" },
      { label: { en: "Terarosa Coffee", zh: "Terarosa 咖啡", ko: "테라로사 커피" }, lat: 33.2495, lon: 126.6186, drive: "15 min" },
      { label: { en: "Dodu-dong Rainbow", zh: "道头洞彩虹", ko: "도두동 무지개" }, lat: 33.5093, lon: 126.4720, drive: "55 min" },
      { label: { en: "Jeju Int'l Airport", zh: "济州国际机场", ko: "제주국제공항" }, lat: 33.5113, lon: 126.4930, drive: "10 min", type: "airport" },
    ] },
];

function islandPath() {
  return "M 515 192 "
    + "C 645 188 765 218 818 285 "
    + "C 852 332 852 410 810 468 "
    + "C 774 522 682 542 515 542 "
    + "C 348 542 256 522 220 468 "
    + "C 178 410 178 332 212 285 "
    + "C 265 218 385 192 515 192 Z";
}

function dayPathD(day) {
  const pts = day.route.map(P);
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], mx = (a.x + b.x) / 2;
    d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
  }
  return d;
}

function dayCumLens(day) {
  const pts = day.route.map(P);
  const cum = [0];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], mx = (a.x + b.x) / 2;
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`);
    total += p.getTotalLength();
    cum.push(total);
  }
  return cum;
}

function buildWorldSVG(activeDays) {
  const visible = new Set(activeDays);
  const W = 1000, H = 720;
  let routes = "";
  MAP_DAYS.forEach(d => {
    if (!visible.has(d.day)) return;
    const pts = d.route.map(P);
    const strokeW = d.thick ? 5 : (d.dashed ? 2.5 : 3.2);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const isFerry = d.route[i + 1].ferry;
      const mx = (a.x + b.x) / 2;
      const dPath = `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
      routes += `<path d="${dPath}" fill="none" stroke="${d.color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" ${isFerry ? 'stroke-dasharray="5 5"' : d.dashed ? 'stroke-dasharray="10 8"' : ''} opacity="0.95"/>`;
    }
  });
  return `<svg id="jejuMap" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
    <rect width="${W}" height="${H}" fill="#E6EEF4"/>
    <ellipse cx="515" cy="365" rx="250" ry="125" fill="none" stroke="#D8E2EA" stroke-width="1"/>
    <path d="${islandPath()}" fill="#FAF8F5" stroke="#D8D2C8" stroke-width="1.5"/>
    <ellipse cx="515" cy="365" rx="205" ry="100" fill="none" stroke="#EFECE6" stroke-width="1.2"/>
    <ellipse cx="515" cy="365" rx="128" ry="62" fill="none" stroke="#EFECE6" stroke-width="1.2"/>
    <ellipse cx="837" cy="238" rx="18" ry="12" fill="#FAF8F5" stroke="#D8D2C8" stroke-width="1.2"/>
    ${routes}
  </svg>`;
}

function buildDaySVG(day) {
  const W = 1000, H = 720;
  const d = dayPathD(day);
  const s0 = P(day.route[0]);
  return `<svg id="jejuMap" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
    <rect width="${W}" height="${H}" fill="#E6EEF4"/>
    <ellipse cx="515" cy="365" rx="250" ry="125" fill="none" stroke="#D8E2EA" stroke-width="1"/>
    <path d="${islandPath()}" fill="#FAF8F5" stroke="#D8D2C8" stroke-width="1.5"/>
    <ellipse cx="515" cy="365" rx="205" ry="100" fill="none" stroke="#EFECE6" stroke-width="1.2"/>
    <ellipse cx="515" cy="365" rx="128" ry="62" fill="none" stroke="#EFECE6" stroke-width="1.2"/>
    <ellipse cx="837" cy="238" rx="18" ry="12" fill="#FAF8F5" stroke="#D8D2C8" stroke-width="1.2"/>
    <path id="revealPath" d="${d}" fill="none" stroke="${day.color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity="0.95" style="stroke-dasharray:10000;stroke-dashoffset:10000"/>
    <circle id="marker" cx="${s0.x}" cy="${s0.y}" r="9" fill="${day.color}" stroke="#fff" stroke-width="2.5"/>
  </svg>`;
}

function renderJejuMap(container) {
  let activeDays = new Set([1, 2, 3, 4, 5, 6]);
  let vb = { x: 0, y: 0, w: 1000, h: 720 };

  container.innerHTML = `
    <div class="map-header">
      <div class="map-title">${L({en:"JEJU ISLAND 6D5N SELF-DRIVE ROUTE MAP", zh:"济州岛 6天5夜自驾路线图", ko:"제주도 6박5일 자차 여행 루트 지도"})}</div>
      <div class="map-sub">${L({en:"5–10 April 2027 · 2 Couples · Zero-Backtracking Loop", zh:"2027年4月5–10日 · 两对情侣 · 零折返环线", ko:"2027년 4월 5–10일 · 두 커플 · 제로 백트래킹 루프"})}</div>
    </div>
    <div class="map-stage" id="mapStage">
      <div id="mapSvgWrap"></div>
      <div id="mapOverlay"></div>
      <div class="map-hud" id="mapHud" hidden></div>
      <div class="compass">N<span class="compass-arrow">▲</span></div>
      <div class="scalebar"><span>0</span><span>10</span><span>20 km</span></div>
    </div>
    <div class="map-controls">
      <button id="zoomIn" class="zbtn">＋</button>
      <button id="zoomOut" class="zbtn">－</button>
      <button id="zoomReset" class="zbtn">⤢</button>
    </div>
    <div class="map-days">
      <button class="day-all active" id="dayAll">${L({en:"All 6 days", zh:"全部6天", ko:"6일 전체"})}</button>
      <div class="day-grid" id="dayGrid">
        ${MAP_DAYS.map(d => `<button class="day-btn" data-day="${d.day}" style="--c:${d.color}"><span class="day-num">Day ${d.day}</span><span class="day-name">${L(d.name)}</span><span class="day-time">${d.total}</span></button>`).join("")}
      </div>
    </div>`;

  const stage = container.querySelector("#mapStage");
  const overlay = container.querySelector("#mapOverlay");
  const svgWrap = container.querySelector("#mapSvgWrap");
  const hud = container.querySelector("#mapHud");
  let animRAF = null;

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
    MAP_DAYS.forEach(d => {
      if (!visible.has(d.day)) return;
      let num = 0;
      d.route.forEach(s => {
        if (s.type === "base") return;
        num++;
        const p = P(s);
        els.push({ kind: "pin", gx: p.x, gy: p.y, color: d.color, n: num });
        els.push({ kind: "label", gx: p.x, gy: p.y, text: L(s.label), dy: p.y > 430 ? 22 : -16 });
      });
      for (let i = 0; i < d.route.length - 1; i++) {
        const a = P(d.route[i]), b = P(d.route[i + 1]);
        const seg = d.route[i + 1];
        if (seg.drive && seg.drive !== "ferry") {
          els.push({ kind: "pill", gx: (a.x + b.x) / 2, gy: (a.y + b.y) / 2, color: d.color, text: seg.drive });
        }
      }
    });
    const b1 = geoProject(33.4996, 126.5312), b2 = geoProject(33.2478, 126.4139);
    const hal = geoProject(33.3614, 126.5294), udo = geoProject(33.5060, 126.9556);
    els.push({ kind: "base", gx: b1.x, gy: b1.y, color: "#1E3A8A", text: L({en:"Base 1 · Jeju City", zh:"基地1 · 济州市", ko:"베이스1 · 제주시"}) });
    els.push({ kind: "base", gx: b2.x, gy: b2.y, color: "#7C3AED", text: L({en:"Base 2 · Jungmun/Seogwipo", zh:"基地2 · 中文/西归浦", ko:"베이스2 · 중문/서귀포"}) });
    els.push({ kind: "land", gx: hal.x, gy: hal.y, text: L({en:"Hallasan", zh:"汉拿山", ko:"한라산"}) });
    els.push({ kind: "land", gx: udo.x, gy: udo.y, text: L({en:"Udo", zh:"牛岛", ko:"우도"}) });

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

  function updateHud(day, seg) {
    const stops = day.route;
    const cur = stops[seg], next = stops[seg + 1];
    let leg = "";
    if (next) {
      if (next.drive === "ferry") leg = " · ⛴️ ferry";
      else if (next.drive) leg = ` · 🚗 ${next.drive}`;
      leg = `→ ${L(next.label)}${leg}`;
    }
    hud.innerHTML = `
      <div class="hud-day">Day ${day.day} · <span style="color:${day.color}">${L(day.name)}</span></div>
      <div class="hud-stop">📍 ${L(cur.label)}</div>
      ${leg ? `<div class="hud-leg">${leg}</div>` : ""}`;
  }

  function animateDay(day) {
    const path = svgWrap.querySelector("#revealPath");
    const marker = svgWrap.querySelector("#marker");
    if (!path) return;
    const L = path.getTotalLength();
    const cum = dayCumLens(day);
    const DUR = 2800;
    const t0 = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - t0) / DUR);
      const ease = 1 - Math.pow(1 - t, 3);
      const len = ease * L;
      path.style.strokeDasharray = `${L}`;
      path.style.strokeDashoffset = `${L - len}`;
      const p = path.getPointAtLength(len);
      marker.setAttribute("cx", p.x);
      marker.setAttribute("cy", p.y);
      let seg = 0;
      for (let k = 0; k < cum.length - 1; k++) if (len >= cum[k]) seg = k;
      updateHud(day, seg);
      if (t < 1) animRAF = requestAnimationFrame(frame);
    }
    animRAF = requestAnimationFrame(frame);
  }

  function rebuild() {
    cancelAnimationFrame(animRAF);
    if (activeDays.size === 1) {
      const day = MAP_DAYS.find(d => activeDays.has(d.day));
      svgWrap.innerHTML = buildDaySVG(day);
      renderAnnotations();
      applyVB();
      hud.hidden = false;
      animateDay(day);
    } else {
      svgWrap.innerHTML = buildWorldSVG(activeDays);
      renderAnnotations();
      applyVB();
      hud.hidden = true;
    }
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

  // day selection + animation
  function refreshDays() {
    container.querySelectorAll(".day-btn").forEach(b => b.classList.toggle("active", activeDays.size === 1 && activeDays.has(Number(b.dataset.day))));
    container.querySelector("#dayAll").classList.toggle("active", activeDays.size === 6);
  }
  container.querySelector("#dayAll").onclick = () => { activeDays = new Set([1, 2, 3, 4, 5, 6]); rebuild(); refreshDays(); };
  container.querySelectorAll(".day-btn").forEach(b => b.onclick = () => {
    const d = Number(b.dataset.day);
    activeDays = new Set([d]);
    rebuild();
    refreshDays();
  });

  rebuild();
}
