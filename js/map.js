// Jeju Companion — "Card Stage" route map (v2.0)
// Faithful to the designed-to-scale.vercel.app editorial stage aesthetic:
// a white card with telemetry, an interactive SVG canvas stage (with an HTML
// overlay marker), a YouTube-style timeline scrubber, and a step strip footer.
//
// Technical fixes over v1:
//  - No more vector-effect="non-scaling-stroke" + stroke-dasharray combo (the
//    source of the zoom drift). The reveal is a SAMPLED polyline; ghost/active
//    paths use non-scaling-stroke safely (no dash animation on them).
//  - Catmull-Rom splines replace the old S-curve beziers (no sideways kinks).
//  - The moving marker lives in the HTML overlay (crisp fixed size, car/ferry).
//  - Single source-of-truth viewport math with clamped zoom/pan + fit-to-route.
//  - Full playback engine + scrubber, kept alive across zoom/pan.
// (LANG + L() are defined globally in main.js)

const SVG_NS = "http://www.w3.org/2000/svg";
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
      { label: { en: "Seongsan Ferry", zh: "城山渡轮", ko: "성산 페리" }, lat: 33.4754, lon: 126.9317, drive: "ferry", ferry: true, type: "return", ret: 2 },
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

// ===================== ISLAND SILHOUETTE =====================
function islandPath() {
  return "M 515 190 "
    + "C 640 186 755 212 815 276 "
    + "C 836 299 846 320 839 341 "
    + "C 831 363 820 380 799 396 "
    + "C 770 470 680 542 515 542 "
    + "C 348 542 256 522 220 468 "
    + "C 178 410 178 332 212 285 "
    + "C 265 218 385 190 515 190 Z";
}

// ===================== SPLINES =====================
function catmullSegD(pts, i) {
  const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
  const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
  const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
  return `M ${p1.x} ${p1.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
}
function catmullFullD(pts) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}
function tempLen(d) {
  const p = document.createElementNS(SVG_NS, "path");
  p.setAttribute("d", d);
  return p.getTotalLength();
}
function buildSegments(day) {
  const pts = day.route.map(P);
  const segs = [];
  let cum = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = catmullSegD(pts, i);
    const len = tempLen(d);
    const ferry = !!day.route[i + 1].ferry;
    segs.push({ d, len, ferry, cumStart: cum });
    cum += len;
  }
  return { segs, total: cum, pts };
}

// ===================== TIME HELPERS =====================
function parseMinutes(str) {
  if (!str) return 0;
  const s = String(str).toLowerCase();
  let m = 0;
  const hr = s.match(/(\d+)\s*hr/); if (hr) m += parseInt(hr[1]) * 60;
  const mn = s.match(/(\d+)\s*min/); if (mn) m += parseInt(mn[1]);
  return m;
}
function fmtMinutes(m) {
  if (m >= 60) { const h = Math.floor(m / 60), r = m % 60; return r ? `${h} hr ${r} min` : `${h} hr`; }
  return `${m} min`;
}

// ===================== SVG BUILDERS =====================
function islandSVG() {
  return `
    <ellipse cx="515" cy="365" rx="250" ry="125" fill="none" stroke="#E2E8F0" stroke-width="1"/>
    <path d="${islandPath()}" fill="#FAF8F5" stroke="#CBD5E1" stroke-width="1.5"/>
    <ellipse cx="515" cy="365" rx="205" ry="100" fill="none" stroke="#EEF1F4" stroke-width="1.2"/>
    <ellipse cx="515" cy="365" rx="128" ry="62" fill="none" stroke="#EEF1F4" stroke-width="1.2"/>
    <ellipse cx="837" cy="238" rx="18" ry="12" fill="#FAF8F5" stroke="#CBD5E1" stroke-width="1.2"/>`;
}

function buildWorldSVG() {
  const W = 1000, H = 720;
  let routes = "";
  MAP_DAYS.forEach(d => {
    const pts = d.route.map(P);
    const strokeW = d.thick ? 4 : 3;
    routes += `<path d="${catmullFullD(pts)}" fill="none" stroke="${d.color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity="0.9"/>`;
    // ferry dashed overlay for day 3
    if (d.day === 3) {
      const seg = d.route.reduce((acc, s, i) => { if (s.ferry) acc.push(i - 1); return acc; }, []);
      seg.forEach(i => {
        const a = P(d.route[i]), b = P(d.route[i + 1]);
        routes += `<path d="M ${a.x} ${a.y} L ${b.x} ${b.y}" fill="none" stroke="#0E7490" stroke-width="2.5" stroke-dasharray="6 5" vector-effect="non-scaling-stroke" opacity="0.9"/>`;
      });
    }
  });
  return `<svg id="jejuMap" viewBox="0 0 ${W} ${H}" xmlns="${SVG_NS}" preserveAspectRatio="xMidYMid meet">
    <rect width="${W}" height="${H}" fill="#F8FAFC"/>
    ${islandSVG()}
    ${routes}
  </svg>`;
}

function buildDaySVG(day) {
  const W = 1000, H = 720;
  const geom = buildSegments(day);
  const ghost = catmullFullD(geom.pts);
  let ferryLines = "";
  geom.segs.forEach(s => {
    if (s.ferry) ferryLines += `<path d="${s.d}" fill="none" stroke="#0E7490" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="0.8"/>`;
  });
  return `<svg id="jejuMap" viewBox="0 0 ${W} ${H}" xmlns="${SVG_NS}" preserveAspectRatio="xMidYMid meet">
    <rect width="${W}" height="${H}" fill="#F8FAFC"/>
    ${islandSVG()}
    <path id="routeGhost" d="${ghost}" fill="none" stroke="${day.color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity="0.22"/>
    ${ferryLines}
    <path id="routeActive" d="" fill="none" stroke="${day.color}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity="0.95"/>
  </svg>`;
}

// ===================== RENDER =====================
function renderJejuMap(container) {
  let activeDay = null;              // null = all 6 days, else 1..6
  let vb = { x: 0, y: 0, w: 1000, h: 720 };
  let geom = null;                   // current day geometry (segs, total, pts)
  let fullPath = null;               // current <path> for getPointAtLength

  // playback state
  const pb = { progress: 0, playing: false, speed: 1, duration: 9000, last: 0, raf: null, scrubbing: false };

  // ---- build DOM ----
  container.innerHTML = `
    <div class="map-card">
      <div class="day-strip" id="dayStrip">
        <button class="day-pill active" data-day="all"><span class="pill-dot" style="background:#64748B"></span>All</button>
        ${MAP_DAYS.map(d => `<button class="day-pill" data-day="${d.day}" style="--c:${d.color}"><span class="pill-dot" style="background:${d.color}"></span>D${d.day}</button>`).join("")}
      </div>

      <div class="telemetry" id="telemetry">
        <div class="tele-item tele-day"><span class="tele-label">${L({en:"Route", zh:"路线", ko:"루트"})}</span><span class="tele-value" id="teleDay">${L({en:"All 6 Days", zh:"全部6天", ko:"6일 전체"})}</span></div>
        <div class="tele-item tele-leg"><span class="tele-label">${L({en:"Leg", zh:"路段", ko:"구간"})}</span><span class="tele-value" id="teleLeg">—</span></div>
        <div class="tele-item tele-drive"><span class="tele-label">${L({en:"Drive", zh:"车程", ko:"이동"})}</span><span class="tele-value" id="teleDrive">—</span></div>
        <div class="tele-item tele-elapsed"><span class="tele-label">${L({en:"Elapsed", zh:"累计", ko:"경과"})}</span><span class="tele-value" id="teleElapsed">—</span></div>
      </div>

      <div class="map-stage" id="mapStage">
        <div id="mapSvgWrap"></div>
        <div id="mapOverlay"></div>
        <div class="stage-toolbar">
          <button class="tool-btn" id="btnFit" title="${L({en:"Fit", zh:"适应", ko:"맞춤"})}">⤢</button>
          <button class="tool-btn" id="btnReplay" title="${L({en:"Replay (R)", zh:"重播 (R)", ko:"다시보기 (R)"})}">↺</button>
          <button class="tool-btn" id="btnPlay" title="${L({en:"Play/Pause (Space)", zh:"播放/暂停 (空格)", ko:"재생/일시정지"})}">▶</button>
          <button class="tool-btn" id="btnOut" title="${L({en:"Zoom out", zh:"缩小", ko:"축소"})}">−</button>
          <button class="tool-btn" id="btnIn" title="${L({en:"Zoom in", zh:"放大", ko:"확대"})}">＋</button>
        </div>
        <div class="compass">N<span class="compass-arrow">▲</span></div>
        <div class="scalebar"><span>0</span><span>10</span><span>20 km</span></div>
      </div>

      <div class="timeline" id="timeline">
        <div class="tl-controls">
          <button class="tl-btn" id="tlPlay" title="${L({en:"Play/Pause", zh:"播放/暂停", ko:"재생/일시정지"})}">▶</button>
          <button class="tl-btn" id="tlStop" title="${L({en:"Stop", zh:"停止", ko:"정지"})}">⏹</button>
          <button class="tl-btn" id="tlReplay" title="${L({en:"Replay (R)", zh:"重播 (R)", ko:"다시보기 (R)"})}">↺</button>
        </div>
        <div class="tl-track" id="tlTrack">
          <div class="tl-fill" id="tlFill"></div>
          <div class="tl-ticks" id="tlTicks"></div>
          <div class="tl-thumb" id="tlThumb"></div>
          <div class="tl-tooltip" id="tlTooltip"></div>
        </div>
        <div class="tl-right">
          <button class="speed-btn" id="speedBtn">1×</button>
          <span class="tl-readout" id="tlReadout">Stop 1 / 1</span>
        </div>
      </div>

      <div class="legend-bar" id="legendBar" hidden>
        <div class="legend-title">${L({en:"All 6 Days", zh:"全部6天", ko:"6일 전체"})}</div>
        <div class="legend-prompt">${L({en:"Select a Day (1–6) to play the interactive route simulation", zh:"选择某一天（1–6）播放交互式路线模拟", ko:"대화형 경로 시뮬레이션을 재생하려면 요일(1–6)을 선택하세요"})}</div>
      </div>

      <div class="step-strip" id="stepStrip">
        <div class="step-chips" id="stepChips"></div>
      </div>

      <div class="map-footer">
        <button class="footer-btn" id="btnBack">← ${L({en:"Back", zh:"返回", ko:"이전"})}</button>
        <span class="footer-hint">← → ${L({en:"step", zh:"步进", ko:"스텝"})} · R ${L({en:"replay", zh:"重播", ko:"다시보기"})} · Space ${L({en:"play", zh:"播放", ko:"재생"})}</span>
        <button class="footer-btn" id="btnNext">${L({en:"Next", zh:"下一步", ko:"다음"})} →</button>
      </div>
    </div>`;

  const stage = container.querySelector("#mapStage");
  const overlay = container.querySelector("#mapOverlay");
  const svgWrap = container.querySelector("#mapSvgWrap");
  const tlTrack = container.querySelector("#tlTrack");
  const tlFill = container.querySelector("#tlFill");
  const tlThumb = container.querySelector("#tlThumb");
  const tlTooltip = container.querySelector("#tlTooltip");
  const tlTicks = container.querySelector("#tlTicks");
  const timeline = container.querySelector("#timeline");
  const legendBar = container.querySelector("#legendBar");
  const stepChips = container.querySelector("#stepChips");

  // ===================== VIEWPORT (single source of truth) =====================
  function metrics() {
    const r = stage.getBoundingClientRect();
    const s = Math.min(r.width / vb.w, r.height / vb.h);
    return { r, s, offX: (r.width - vb.w * s) / 2, offY: (r.height - vb.h * s) / 2 };
  }
  function svgToScreen(gx, gy) {
    const m = metrics();
    return { x: (gx - vb.x) * m.s + m.offX, y: (gy - vb.y) * m.s + m.offY };
  }
  function screenToSvg(cx, cy) {
    const m = metrics();
    return { x: (cx - m.r.left - m.offX) / m.s + vb.x, y: (cy - m.r.top - m.offY) / m.s + vb.y };
  }
  function applyVB() {
    const svg = svgWrap.querySelector("#jejuMap");
    if (svg) svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    positionAnnotations();
    placeMarker();
  }
  function clampVB() {
    vb.w = Math.min(1400, Math.max(140, vb.w));
    vb.h = Math.min(1400, Math.max(140, vb.h));
    vb.x = Math.min(1000 - 120, Math.max(-120, vb.x));
    vb.y = Math.min(720 - 120, Math.max(-120, vb.y));
  }
  function zoomAt(cx, cy, factor) {
    const m = metrics();
    const g = screenToSvg(cx, cy);
    vb.w *= factor; vb.h *= factor;
    clampVB();
    const m2 = metrics();
    vb.x = g.x - (cx - m2.r.left - m2.offX) / m2.s;
    vb.y = g.y - (cy - m2.r.top - m2.offY) / m2.s;
    clampVB();
    applyVB();
  }
  function fitToRoute(day) {
    const pts = day.route.map(P);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pts.forEach(p => { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); });
    const padX = Math.max((maxX - minX) * 0.18, 40), padY = Math.max((maxY - minY) * 0.18, 40);
    const target = { x: minX - padX, y: minY - padY, w: (maxX - minX) + padX * 2, h: (maxY - minY) + padY * 2 };
    const start = { x: vb.x, y: vb.y, w: vb.w, h: vb.h };
    const t0 = performance.now();
    const D = 500;
    function frame(now) {
      const t = Math.min(1, (now - t0) / D);
      const e = 1 - Math.pow(1 - t, 3);
      vb.x = start.x + (target.x - start.x) * e;
      vb.y = start.y + (target.y - start.y) * e;
      vb.w = start.w + (target.w - start.w) * e;
      vb.h = start.h + (target.h - start.h) * e;
      if (t < 1) requestAnimationFrame(frame); else clampVB();
      applyVB();
    }
    requestAnimationFrame(frame);
  }
  new ResizeObserver(() => applyVB()).observe(stage);

  // ===================== ANNOTATIONS =====================
  function renderAnnotations() {
    overlay.innerHTML = "";
    const els = [];
    const days = activeDay ? [activeDay] : [1, 2, 3, 4, 5, 6];
    MAP_DAYS.forEach(d => {
      if (!days.includes(d.day)) return;
      const single = !!activeDay;
      let num = 0;
      d.route.forEach(s => {
        if (s.type === "base" || s.type === "return") return;
        num++;
        const p = P(s);
        els.push({ kind: "pin", gx: p.x, gy: p.y, color: d.color, n: num, stopIdx: d.route.indexOf(s) });
        if (single) {
          els.push({ kind: "label", gx: p.x, gy: p.y, text: L(s.label), dy: p.y > 430 ? 22 : -16 });
        }
      });
      if (!single) return;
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
      if (e.kind === "pin") { el.textContent = e.n; el.style.background = e.color; el.dataset.stop = e.stopIdx; }
      else if (e.kind === "label") { el.textContent = e.text; el.style.color = "#1f2937"; el.dataset.dy = e.dy; }
      else if (e.kind === "pill") { el.textContent = e.text; el.style.borderColor = e.color; el.style.color = e.color; }
      else if (e.kind === "base") { el.innerHTML = `<span class="house" style="background:${e.color}"></span><span class="bname">${e.text}</span>`; el.style.color = e.color; }
      else if (e.kind === "land") { el.textContent = e.text; el.classList.add("land"); }
      overlay.appendChild(el);
    });

    // marker element (single-day mode only)
    if (activeDay) {
      const marker = document.createElement("div");
      marker.id = "marker";
      marker.className = "marker";
      marker.innerHTML = `<span class="marker-halo"></span><span class="marker-icon" id="markerIcon">🚗</span>`;
      overlay.appendChild(marker);
    }
  }

  function positionAnnotations() {
    overlay.querySelectorAll(".ann").forEach(el => {
      const gx = parseFloat(el.dataset.gx), gy = parseFloat(el.dataset.gy);
      const p = svgToScreen(gx, gy);
      if (el.classList.contains("pin")) el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
      else if (el.classList.contains("label")) { const dy = parseFloat(el.dataset.dy || 0); el.style.transform = `translate(${p.x}px, ${p.y + dy}px) translateX(-50%)`; }
      else if (el.classList.contains("pill")) el.style.transform = `translate(${p.x}px, ${p.y - 12}px) translate(-50%, -50%)`;
      else if (el.classList.contains("base")) el.style.transform = `translate(${p.x}px, ${p.y + 22}px) translateX(-50%)`;
      else el.style.transform = `translate(${p.x}px, ${p.y}px) translateX(-50%)`;
    });
  }

  // ===================== MARKER (HTML overlay) =====================
  function markerPos() {
    if (!fullPath || !geom) return { x: 0, y: 0, len: 0 };
    const len = pb.progress * geom.total;
    const p = fullPath.getPointAtLength(len);
    return { x: p.x, y: p.y, len };
  }
  function currentSegIdx() {
    const len = pb.progress * geom.total;
    for (let k = 0; k < geom.segs.length; k++) if (len < geom.segs[k].cumStart + geom.segs[k].len) return k;
    return geom.segs.length - 1;
  }
  function placeMarker() {
    const m = overlay.querySelector("#marker");
    if (!m) return;
    const p = markerPos();
    const sp = svgToScreen(p.x, p.y);
    m.style.transform = `translate(${sp.x}px, ${sp.y}px) translate(-50%, -50%)`;
    const icon = overlay.querySelector("#markerIcon");
    if (icon) {
      const seg = currentSegIdx();
      icon.textContent = geom && geom.segs[seg] && geom.segs[seg].ferry ? "⛴️" : "🚗";
    }
  }
  function updateActivePath() {
    const path = svgWrap.querySelector("#routeActive");
    if (!path || !fullPath) return;
    const len = pb.progress * geom.total;
    const N = Math.max(2, Math.ceil(len / 4));
    let d = "";
    for (let i = 0; i <= N; i++) {
      const p = fullPath.getPointAtLength((i / N) * len);
      d += (i === 0 ? "M " : " L ") + p.x.toFixed(1) + " " + p.y.toFixed(1);
    }
    path.setAttribute("d", d);
  }

  // ===================== TELEMETRY / HUD =====================
  function updateTelemetry() {
    if (!activeDay || !geom) { return; }
    const day = MAP_DAYS.find(d => d.day === activeDay);
    const seg = currentSegIdx();
    const stops = day.route;
    const cur = stops[seg], next = stops[seg + 1];
    container.querySelector("#teleDay").textContent = `Day ${day.day} · ${L(day.name)}`;
    container.querySelector("#teleLeg").textContent = next ? `${L(cur.label)} → ${L(next.label)}` : L(cur.label);
    const legDrive = next ? (next.drive === "ferry" ? "⛴️ 15 min" : `🚗 ${next.drive}`) : "—";
    container.querySelector("#teleDrive").textContent = legDrive;
    // elapsed minutes up to current leg
    let elapsed = 0;
    for (let i = 1; i <= seg; i++) elapsed += (stops[i].drive === "ferry" ? 15 : parseMinutes(stops[i].drive));
    container.querySelector("#teleElapsed").textContent = `${fmtMinutes(elapsed)} / ${day.total}`;
  }
  function updateReadout() {
    if (!activeDay || !geom) { container.querySelector("#tlReadout").textContent = ""; return; }
    const day = MAP_DAYS.find(d => d.day === activeDay);
    const seg = currentSegIdx() + 1;
    const n = day.route.length;
    container.querySelector("#tlReadout").textContent = `${L({en:"Stop", zh:"停靠点", ko:"정차"})} ${seg} / ${n}`;
  }

  // ===================== SCRUBBER =====================
  function buildTicks() {
    tlTicks.innerHTML = "";
    if (!geom) return;
    const cumLens = [0, ...geom.segs.map(s => s.cumStart + s.len)];
    const day = MAP_DAYS.find(d => d.day === activeDay);
    cumLens.forEach((len, i) => {
      if (day.route[i]?.type === "return") return;
      const frac = len / geom.total;
      const tick = document.createElement("button");
      tick.className = "tl-tick";
      tick.style.left = (frac * 100) + "%";
      tick.style.background = day.color;
      tick.title = L(day.route[i]?.label || "");
      tick.onclick = () => { pb.progress = frac; pb.playing = false; sync(); };
      tlTicks.appendChild(tick);
    });
  }
  function renderScrubber() {
    if (!geom) return;
    const frac = pb.progress * 100;
    tlFill.style.width = frac + "%";
    tlThumb.style.left = frac + "%";
    const seg = currentSegIdx();
    const day = MAP_DAYS.find(d => d.day === activeDay);
    tlTooltip.textContent = day ? `${seg + 1}. ${L(day.route[seg].label)}` : "";
  }

  // ===================== PLAYBACK =====================
  function sync() {
    updateActivePath();
    placeMarker();
    updateTelemetry();
    updateReadout();
    renderScrubber();
    highlightStep();
    const playBtn = container.querySelector("#btnPlay");
    if (playBtn) playBtn.textContent = pb.playing ? "⏸" : "▶";
    const tlPlay = container.querySelector("#tlPlay");
    if (tlPlay) tlPlay.textContent = pb.playing ? "⏸" : "▶";
  }
  function play() { if (activeDay && pb.progress >= 1) pb.progress = 0; pb.playing = true; sync(); }
  function pause() { pb.playing = false; sync(); }
  function stop() { pb.playing = false; pb.progress = 0; sync(); }
  function replay() { pb.progress = 0; pb.playing = true; sync(); }
  function loop(now) {
    if (pb.playing && !pb.scrubbing) {
      const dt = pb.last ? now - pb.last : 0;
      pb.progress += (dt / pb.duration) * pb.speed;
      if (pb.progress >= 1) { pb.progress = 1; pb.playing = false; }
      sync();
    }
    pb.last = now;
    pb.raf = requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  function highlightStep() {
    if (!activeDay || !geom) return;
    const day = MAP_DAYS.find(d => d.day === activeDay);
    let stopIdx = currentSegIdx();
    if (day.route[stopIdx]?.type === "return") stopIdx = day.route[stopIdx].ret ?? (stopIdx - 1);
    stepChips.querySelectorAll(".step-chip").forEach(c => c.classList.toggle("active", Number(c.dataset.stop) === stopIdx));
  }

  // ===================== STEP STRIP =====================
  function renderStepStrip() {
    stepChips.innerHTML = "";
    if (!activeDay) return;
    const day = MAP_DAYS.find(d => d.day === activeDay);
    let n = 0;
    day.route.forEach((s, i) => {
      if (s.type === "return") return;
      n++;
      const chip = document.createElement("button");
      chip.className = "step-chip";
      chip.style.setProperty("--c", day.color);
      chip.dataset.stop = i;
      chip.innerHTML = `<span class="chip-num">${n}</span><span class="chip-label">${L(s.label)}</span>`;
      chip.onclick = () => { jumpToStop(i); };
      stepChips.appendChild(chip);
    });
  }
  function jumpToStop(idx) {
    if (!geom) return;
    const cumLens = [0, ...geom.segs.map(s => s.cumStart + s.len)];
    pb.progress = (cumLens[idx] || 0) / geom.total;
    pb.playing = false;
    sync();
  }

  // ===================== MODE / REBUILD =====================
  function selectDay(d) {
    activeDay = d;
    container.querySelectorAll(".day-pill").forEach(b => b.classList.toggle("active", Number(b.dataset.day) === d || (d === null && b.dataset.day === "all")));
    rebuild();
  }
  function rebuild() {
    cancelAnimationFrame(pb.raf);
    pb.playing = false; pb.progress = 0; pb.scrubbing = false;
    if (activeDay) {
      const day = MAP_DAYS.find(d => d.day === activeDay);
      svgWrap.innerHTML = buildDaySVG(day);
      geom = buildSegments(day);
      fullPath = svgWrap.querySelector("#routeGhost");
      timeline.hidden = false;
      legendBar.hidden = true;
      stepStrip.hidden = false;
    } else {
      svgWrap.innerHTML = buildWorldSVG();
      geom = null; fullPath = null;
      timeline.hidden = true;
      legendBar.hidden = false;
      stepStrip.hidden = true;
    }
    renderAnnotations();
    buildTicks();
    renderStepStrip();
    applyVB();
    sync();
    if (activeDay) fitToRoute(MAP_DAYS.find(d => d.day === activeDay));
    pb.raf = requestAnimationFrame(loop);
  }

  // ===================== EVENTS =====================
  // day pills
  container.querySelectorAll(".day-pill").forEach(b => b.onclick = () => {
    const v = b.dataset.day === "all" ? null : Number(b.dataset.day);
    selectDay(v);
  });
  // toolbar
  container.querySelector("#btnFit").onclick = () => { if (activeDay) fitToRoute(MAP_DAYS.find(d => d.day === activeDay)); };
  container.querySelector("#btnReplay").onclick = replay;
  container.querySelector("#btnPlay").onclick = () => { pb.playing ? pause() : play(); };
  container.querySelector("#btnIn").onclick = () => { const m = metrics(); zoomAt(m.r.left + m.r.width / 2, m.r.top + m.r.height / 2, 0.78); };
  container.querySelector("#btnOut").onclick = () => { const m = metrics(); zoomAt(m.r.left + m.r.width / 2, m.r.top + m.r.height / 2, 1.28); };
  // timeline controls
  container.querySelector("#tlPlay").onclick = () => { pb.playing ? pause() : play(); };
  container.querySelector("#tlStop").onclick = stop;
  container.querySelector("#tlReplay").onclick = replay;
  container.querySelector("#speedBtn").onclick = () => {
    pb.speed = pb.speed === 0.5 ? 1 : pb.speed === 1 ? 2 : 0.5;
    container.querySelector("#speedBtn").textContent = pb.speed + "×";
  };
  // footer nav
  container.querySelector("#btnNext").onclick = () => { if (activeDay) jumpToStop(Math.min(currentSegIdx() + 1, geom.segs.length)); };
  container.querySelector("#btnBack").onclick = () => { if (activeDay) jumpToStop(Math.max(currentSegIdx() - 1, 0)); };
  // keyboard
  window.addEventListener("keydown", e => {
    if (!container.querySelector("#mapStage")) return;
    if (e.code === "Space") { e.preventDefault(); pb.playing ? pause() : play(); }
    else if (e.code === "KeyR") replay();
    else if (e.code === "ArrowRight") { if (activeDay) jumpToStop(Math.min(currentSegIdx() + 1, geom.segs.length)); }
    else if (e.code === "ArrowLeft") { if (activeDay) jumpToStop(Math.max(currentSegIdx() - 1, 0)); }
  });

  // ===================== ZOOM / PAN =====================
  const pointers = new Map();
  let pinch = null, pan = null;
  stage.addEventListener("wheel", e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 1.15 : 0.85); }, { passive: false });
  stage.addEventListener("pointerdown", e => {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) { pan = { x: e.clientX, y: e.clientY }; pinch = null; }
    else if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { dist: Math.hypot(b.x - a.x, b.y - a.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; pan = null; }
  });
  stage.addEventListener("pointermove", e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const m = metrics();
    if (pointers.size === 1 && pan) {
      vb.x -= (e.clientX - pan.x) / m.s;
      vb.y -= (e.clientY - pan.y) / m.s;
      pan = { x: e.clientX, y: e.clientY };
      clampVB(); applyVB();
    } else if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      zoomAt(pinch.cx, pinch.cy, pinch.dist / dist);
      pinch.dist = dist;
    }
  });
  const endPointer = e => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (pointers.size < 1) pan = null; };
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  // ===================== SCRUBBER DRAG =====================
  function scrubFromClientX(cx) {
    const r = tlTrack.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (cx - r.left) / r.width));
    pb.progress = frac;
    sync();
  }
  tlTrack.addEventListener("pointerdown", e => {
    pb.scrubbing = true; pb.playing = false;
    tlTrack.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  });
  tlTrack.addEventListener("pointermove", e => { if (pb.scrubbing) scrubFromClientX(e.clientX); });
  tlTrack.addEventListener("pointerup", e => { pb.scrubbing = false; });
  tlTrack.addEventListener("pointercancel", e => { pb.scrubbing = false; });
  tlTrack.addEventListener("pointermove", e => {
    const r = tlTrack.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    tlTooltip.style.left = (frac * 100) + "%";
    tlTooltip.style.opacity = "1";
  });
  tlTrack.addEventListener("pointerleave", () => { tlTooltip.style.opacity = "0"; });

  rebuild();
}
