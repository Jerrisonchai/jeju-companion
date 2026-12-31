// Jeju Companion - v1.11.0 (tri-lingual EN/中文/한국어)
const APP_VERSION = "1.11.0";

let LANG = localStorage.getItem("jc_lang") || "en";
function setLang(l) { LANG = l; localStorage.setItem("jc_lang", l); }
// L(field): field is a string (legacy) OR {en,zh,ko}
function L(field) {
  if (field == null) return "";
  if (typeof field === "string") return field;
  return field[LANG] || field.en || "";
}
const I18N = {
  en: { itinerary: "Itinerary", places: "Places", map: "Map", currency: "Currency", more: "More",
        checklist: "Checklist", photos: "Photos", reminders: "Reminders", guide: "Guide",
        search: "Search places...", all: "All", attractions: "Attractions", food: "Food", cafes: "Cafés", hotels: "Hotels",
        converter: "Converter", cheat: "Round-number cheat sheet", reverse: "Reverse (KRW → RM)", shortcut: "Mental shortcut: ~300 KRW per RM.",
        budget: "Budget tracker", amount: "Amount RM", note: "Note", add: "Add expense", total: "Total", none: "No expenses yet.",
        upload: "Upload photo", noPhotos: "No photos yet.",
        reminders: "Reminders", keepMind: "Keep in mind", addReminder: "+ Add reminder",
        stops: "stops", driving: "driving" },
  zh: { itinerary: "行程", places: "景点", map: "地图", currency: "汇率", more: "更多",
        checklist: "清单", photos: "照片", reminders: "提醒", guide: "指南",
        search: "搜索地点...", all: "全部", attractions: "景点", food: "美食", cafes: "咖啡", hotels: "酒店",
        converter: "换算器", cheat: "速算对照表", reverse: "反向(韩元 → 马币)", shortcut: "心算小窍门:约 300 韩元 ≈ 1 马币。",
        budget: "预算追踪", amount: "金额(马币)", note: "备注", add: "添加支出", total: "总计", none: "暂无支出。",
        upload: "上传照片", noPhotos: "暂无照片。",
        reminders: "提醒", keepMind: "注意事项", addReminder: "+ 添加提醒",
        stops: "个地点", driving: "驾驶" },
  ko: { itinerary: "일정", places: "장소", map: "지도", currency: "환율", more: "더보기",
        checklist: "체크리스트", photos: "사진", reminders: "알림", guide: "가이드",
        search: "장소 검색...", all: "전체", attractions: "명소", food: "맛집", cafes: "카페", hotels: "호텔",
        converter: "환율 계산기", cheat: "간편 환산표", reverse: "반대로 (원 → 링깃)", shortcut: "암산 팁: 약 300원 ≈ 1링깃.",
        budget: "예산 관리", amount: "금액(링깃)", note: "메모", add: "지출 추가", total: "합계", none: "지출 내역이 없습니다.",
        upload: "사진 업로드", noPhotos: "사진이 없습니다.",
        reminders: "알림", keepMind: "유의사항", addReminder: "+ 알림 추가",
        stops: "곳", driving: "운전" },
};
function t(key) { return I18N[LANG]?.[key] || I18N.en[key] || key; }

const state = {
  page: "itinerary", day: 0, subPage: "checklist", data: {},
  checklist: JSON.parse(localStorage.getItem("jc_check") || "{}"),
  reminders: JSON.parse(localStorage.getItem("jc_remind") || "[]"),
  budget: JSON.parse(localStorage.getItem("jc_budget") || "[]"),
  rate: parseFloat(localStorage.getItem("jc_rate") || "323.6"),
  placeFilter: "all", placeQuery: "",
};

const SHORT = { 0: { en: "Transit", zh: "交通", ko: "이동" }, 1: { en: "Arrival", zh: "抵达", ko: "도착" }, 2: { en: "Aewol", zh: "涯月", ko: "애월" }, 3: { en: "Udo", zh: "牛岛", ko: "우도" }, 4: { en: "Transfer", zh: "转移", ko: "이동" }, 5: { en: "Resort", zh: "度假", ko: "리조트" }, 6: { en: "Farewell", zh: "告别", ko: "작별" }, 7: { en: "Transit", zh: "交通", ko: "이동" } };
const CAT_ICON = { coffee: "☕", food: "🍜", lunch: "🍜", dinner: "🍽️", breakfast: "🍳", scenic: "🏞️", beach: "🏖️", market: "🛍️", stay: "🏨", transit: "🚗", rest: "😴", island: "⛴️", bakery: "🥐", dessert: "🍮" };
const CAT_LABEL = { coffee: { en: "coffee", zh: "咖啡", ko: "커피" }, food: { en: "food", zh: "美食", ko: "음식" }, lunch: { en: "lunch", zh: "午餐", ko: "점심" }, dinner: { en: "dinner", zh: "晚餐", ko: "저녁" }, breakfast: { en: "breakfast", zh: "早餐", ko: "아침" }, scenic: { en: "scenic", zh: "景点", ko: "명소" }, beach: { en: "beach", zh: "海滩", ko: "해변" }, market: { en: "market", zh: "市场", ko: "시장" }, stay: { en: "stay", zh: "住宿", ko: "숙소" }, transit: { en: "transit", zh: "交通", ko: "이동" }, rest: { en: "rest", zh: "休息", ko: "휴식" }, island: { en: "island", zh: "岛屿", ko: "섬" }, bakery: { en: "bakery", zh: "面包", ko: "베이커리" }, dessert: { en: "dessert", zh: "甜点", ko: "디저트" } };

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
async function loadJSON(p) { const r = await fetch(p); return r.json(); }

function setFooter() { document.getElementById("appFooter").textContent = "Jeju Companion · v" + APP_VERSION + " · 4-11 Apr 2027"; }

function renderFlights() {
  const F = state.data.itinerary.flights;
  if (!F) return "";
  return `
    <div class="card flight-card">
      <h2>✈️ ${esc(L(F.airline))}</h2>
      <div class="flight-leg"><strong>${esc(L(F.outbound.date))}</strong> · ${esc(L(F.outbound.route))}</div>
      <div class="flight-times">${esc(L(F.outbound.times))}</div>
      <div class="flight-leg" style="margin-top:8px"><strong>${esc(L(F.return.date))}</strong> · ${esc(L(F.return.route))}</div>
      <div class="flight-times">${esc(L(F.return.times))}</div>
      <div class="flight-transit" style="margin-top:8px">🚌 ${esc(L(F.frontTransit.date))}: ${esc(L(F.frontTransit.route))} — ${esc(L(F.frontTransit.note))}</div>
      <div class="flight-transit">🚌 ${esc(L(F.endTransit.date))}: ${esc(L(F.endTransit.route))} — ${esc(L(F.endTransit.note))}</div>
    </div>`;
}

// ===================== ITINERARY =====================
function renderItinerary() {
  const d = state.data.itinerary.days[state.day];
  const tabs = document.getElementById("dayTabs");
  tabs.style.display = "flex";
  document.getElementById("subTabs").style.display = "none";
  tabs.innerHTML = "";
  state.data.itinerary.days.forEach((dd, i) => {
    const b = document.createElement("button");
    b.className = "day-tab" + (i === state.day ? " active" : "");
    b.innerHTML = `<span class="dnum">Day ${dd.day}</span>${L(SHORT[dd.day]) || dd.day}`;
    b.onclick = () => { state.day = i; renderItinerary(); };
    tabs.appendChild(b);
  });
  const c = document.getElementById("content");
  c.innerHTML = (state.day === 0 ? renderFlights() : "") + `
    <div class="day-summary">
      <h2>${d.day}. ${esc(L(d.title))}</h2>
      <div class="meta">${esc(L(d.date))} · Base: ${esc(L(d.base))}</div>
      <span class="chip">🚗 ${d.totalDrive} · ${d.totalKm}</span>
      <span class="chip" style="background:#fff4e6;color:#b5651d">📍 ${d.stops.length} ${t("stops")}</span>
    </div>`;
  const tl = document.createElement("div");
  d.stops.forEach(s => {
    const el = document.createElement("div");
    el.className = "stop";
    el.innerHTML = `
      <div class="stop-head"><span class="stop-time">${esc(s.time)}</span><span class="badge ${esc(s.cat)}">${esc(L(CAT_LABEL[s.cat]) || s.cat)}</span></div>
      <h3>${CAT_ICON[s.cat] || "📍"} ${esc(L(s.title))}</h3>
      <div class="place">${esc(L(s.place))}</div>
      ${s.note ? `<div class="note">${esc(L(s.note))}</div>` : ""}
      ${s.drive && s.drive !== "-" ? `<span class="drive">🚗 ${esc(s.drive)}</span>` : ""}`;
    tl.appendChild(el);
  });
  c.appendChild(tl);
  if (d.infographic) c.appendChild(renderInfographic(d));
}

// ===================== INFOGRAPHIC =====================
function renderInfographic(d) {
  const el = document.createElement("div");
  el.className = "infographic-card";
  el.innerHTML = `
    <div class="infographic-head">📊 Day ${d.day} Infographic</div>
    <div class="infographic-thumb">
      <img src="${d.infographic}" alt="Day ${d.day} infographic" loading="lazy">
      <div class="infographic-missing">📷 Infographic coming soon</div>
      <div class="infographic-hint">🔍 Tap to expand</div>
    </div>`;
  const img = el.querySelector("img");
  img.onload = () => el.classList.add("has-image");
  img.onerror = () => el.classList.add("missing");
  el.onclick = () => { if (el.classList.contains("has-image")) openInfographic(d.infographic); };
  return el;
}

// --- Pinch-zoom lightbox ---
const ig = { scale: 1, tx: 0, ty: 0, fit: 1, pointers: new Map(), gesture: null };
const igViewport = () => document.getElementById("igViewport");
const igImg = () => document.getElementById("igImage");
function igApply() {
  const img = igImg();
  if (img) img.style.transform = `translate(${ig.tx}px, ${ig.ty}px) scale(${ig.scale})`;
}
function igClamp(s) {
  const max = Math.max(2, ig.fit * 6);
  return Math.min(max, Math.max(ig.fit, s));
}
function igFit() {
  const vp = igViewport(), img = igImg();
  const vw = vp.clientWidth, vh = vp.clientHeight;
  const w = img.naturalWidth || 1, h = img.naturalHeight || 1;
  ig.fit = Math.min((vw * 0.94) / w, (vh * 0.94) / h, 1);
  ig.scale = ig.fit;
  ig.tx = (vw - w * ig.scale) / 2;
  ig.ty = (vh - h * ig.scale) / 2;
  img.style.opacity = "1";
  igApply();
}
function igZoomAt(f, cx, cy) {
  const newScale = igClamp(ig.scale * f);
  const r = newScale / ig.scale;
  ig.tx = cx - (cx - ig.tx) * r;
  ig.ty = cy - (cy - ig.ty) * r;
  ig.scale = newScale;
  igApply();
}
function openInfographic(src) {
  const img = igImg();
  img.style.opacity = "0";
  ig.scale = 1; ig.tx = 0; ig.ty = 0; ig.pointers.clear(); ig.gesture = null;
  img.onload = igFit;
  img.src = src;
  document.getElementById("igModal").classList.add("open");
  document.body.style.overflow = "hidden";
  history.pushState({ igOpen: true }, "");
}
function igCloseModal() {
  document.getElementById("igModal").classList.remove("open");
  document.body.style.overflow = "";
}
function closeInfographic() {
  igCloseModal();
  if (history.state && history.state.igOpen) history.back();
}

// pointer gestures
function igDown(e) {
  e.preventDefault();
  const vp = igViewport();
  if (vp.setPointerCapture) { try { vp.setPointerCapture(e.pointerId); } catch (_) {} }
  ig.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ig.pointers.size === 1) {
    ig.gesture = { mode: "pan", startX: e.clientX, startY: e.clientY, startTx: ig.tx, startTy: ig.ty };
  } else if (ig.pointers.size === 2) {
    const p = [...ig.pointers.values()];
    ig.gesture = {
      mode: "pinch",
      startDist: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y),
      startScale: ig.scale,
      midX: (p[0].x + p[1].x) / 2, midY: (p[0].y + p[1].y) / 2,
      startTx: ig.tx, startTy: ig.ty,
    };
  }
}
function igMove(e) {
  if (!ig.pointers.has(e.pointerId)) return;
  ig.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!ig.gesture) return;
  if (ig.gesture.mode === "pan" && ig.pointers.size === 1) {
    ig.tx = ig.gesture.startTx + (e.clientX - ig.gesture.startX);
    ig.ty = ig.gesture.startTy + (e.clientY - ig.gesture.startY);
    igApply();
  } else if (ig.gesture.mode === "pinch" && ig.pointers.size === 2) {
    const p = [...ig.pointers.values()];
    const dist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    const newScale = igClamp(ig.gesture.startScale * (dist / ig.gesture.startDist));
    const r = newScale / ig.gesture.startScale;
    ig.tx = ig.gesture.midX - (ig.gesture.midX - ig.gesture.startTx) * r;
    ig.ty = ig.gesture.midY - (ig.gesture.midY - ig.gesture.startTy) * r;
    ig.scale = newScale;
    igApply();
  }
}
function igUp(e) {
  ig.pointers.delete(e.pointerId);
  if (ig.pointers.size === 1) {
    const p = [...ig.pointers.values()][0];
    ig.gesture = { mode: "pan", startX: p.x, startY: p.y, startTx: ig.tx, startTy: ig.ty };
  } else if (ig.pointers.size === 0) {
    ig.gesture = null;
  }
}

(function igSetup() {
  const vp = igViewport();
  if (!vp) return;
  vp.addEventListener("pointerdown", igDown);
  vp.addEventListener("pointermove", igMove);
  vp.addEventListener("pointerup", igUp);
  vp.addEventListener("pointercancel", igUp);
  vp.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
  document.getElementById("igIn").addEventListener("click", () => { const v = igViewport(); igZoomAt(1.4, v.clientWidth / 2, v.clientHeight / 2); });
  document.getElementById("igOut").addEventListener("click", () => { const v = igViewport(); igZoomAt(1 / 1.4, v.clientWidth / 2, v.clientHeight / 2); });
  document.getElementById("igResetBtn").addEventListener("click", igFit);
  document.getElementById("igClose").addEventListener("click", closeInfographic);
  document.getElementById("igBackdrop").addEventListener("click", closeInfographic);
})();
window.addEventListener("popstate", igCloseModal);

// ===================== PLACES (Dictionary) =====================
function renderPlaces() {
  document.getElementById("dayTabs").style.display = "none";
  document.getElementById("subTabs").style.display = "none";
  const c = document.getElementById("content");
  const cats = ["all", "attractions", "restaurants", "cafes", "hotels"];
  const labels = { all: t("all"), attractions: t("attractions"), restaurants: t("food"), cafes: t("cafes"), hotels: t("hotels") };
  const H = state.data.history;
  const historyHTML = H ? `<div class="card"><h2>📜 ${esc(L(H.title))}</h2><div class="history-intro">${esc(L(H.intro))}</div>${H.sections.map(s => `<div class="history-sec"><h3>${esc(L(s.heading))}</h3><p>${esc(L(s.text))}</p></div>`).join("")}</div>` : "";
  c.innerHTML = historyHTML + `
    <input class="search-bar" id="placeSearch" placeholder="${esc(t("search"))}" value="${esc(state.placeQuery)}">
    <div class="filter-row">${cats.map(k => `<button class="filter-chip ${state.placeFilter === k ? "active" : ""}" data-f="${k}">${labels[k]}</button>`).join("")}</div>
    <div id="placeList"></div>`;
  document.getElementById("placeSearch").oninput = e => { state.placeQuery = e.target.value; renderPlaceList(); };
  c.querySelectorAll(".filter-chip").forEach(b => b.onclick = () => { state.placeFilter = b.dataset.f; renderPlaces(); });
  renderPlaceList();
}
function renderPlaceList() {
  const D = state.data.destinations;
  const list = document.getElementById("placeList");
  const q = state.placeQuery.toLowerCase();
  const groups = state.placeFilter === "all" ? ["attractions", "restaurants", "cafes", "hotels"] : [state.placeFilter];
  let html = "";
  groups.forEach(g => {
    const items = (D[g] || []).filter(x => L(x.name).toLowerCase().includes(q) || L(x.desc || "").toLowerCase().includes(q));
    if (!items.length) return;
    const head = { attractions: t("attractions"), restaurants: t("food"), cafes: t("cafes"), hotels: t("hotels") }[g];
    html += `<div class="section-title">${head}</div>`;
    items.forEach(x => {
      html += `<div class="dest-card">
        <h3>${esc(L(x.name))}</h3>
        <div class="sub">${esc(L(x.area || ""))}${x.rating ? " · " + esc(x.rating) : ""}${x.tier ? " · " + esc(x.tier) : ""}</div>
        <div class="desc">${esc(L(x.desc || ""))}</div>
        ${x.price ? `<div class="price">💵 ${esc(x.price)}</div>` : x.fee ? `<div class="price">🎟️ ${esc(L(x.fee))}</div>` : ""}
        ${x.crowd ? `<div class="crowd">👥 ${esc(L(x.crowd))}</div>` : ""}
        ${x.tip ? `<div class="tip">💡 ${esc(L(x.tip))}</div>` : ""}
      </div>`;
    });
  });
  list.innerHTML = html || `<div class="empty">-</div>`;
}

// ===================== MAP =====================
function renderMap() {
  document.getElementById("dayTabs").style.display = "none";
  document.getElementById("subTabs").style.display = "none";
  renderJejuMap(document.getElementById("content"));
}

// ===================== CURRENCY =====================
function renderCurrency() {
  document.getElementById("dayTabs").style.display = "none";
  document.getElementById("subTabs").style.display = "none";
  const c = document.getElementById("content");
  const cheat = [[1, 324], [5, 1618], [10, 3236], [50, 16180], [100, 32360], [200, 64720], [500, 161800]];
  const rev = [[1000, "3.09"], [5000, "15.45"], [10000, "30.90"], [50000, "154.5"], [100000, "309"]];
  c.innerHTML = `
    <div class="rate-box">
      <div class="big">1 MYR = ${state.rate} KRW</div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px">${esc(t("shortcut"))}</div>
      <input id="rateEdit" type="number" step="0.1" value="${state.rate}" style="width:90px;padding:6px;border-radius:8px;border:1px solid var(--line);margin-top:8px;text-align:center;font-size:14px">
    </div>
    <div class="card"><h2>💱 ${esc(t("converter"))}</h2>
      <div class="convert-row"><input id="rmIn" type="number" placeholder="RM" value="100"><span class="unit">MYR</span></div>
      <div class="convert-row"><input id="wonIn" type="number" placeholder="WON" value=""><span class="unit">KRW</span></div>
      <div class="result" id="convResult">100 MYR = 32,360 KRW</div>
    </div>
    <div class="card"><h2>🧮 ${esc(t("cheat"))}</h2>
      <table class="cheat"><tr><th>RM</th><th>≈ KRW</th></tr>${cheat.map(r => `<tr><td>${r[0]}</td><td>${r[1].toLocaleString()}</td></tr>`).join("")}</table>
      <div class="section-title">${esc(t("reverse"))}</div>
      <table class="cheat"><tr><th>KRW</th><th>≈ RM</th></tr>${rev.map(r => `<tr><td>${Number(r[0]).toLocaleString()}</td><td>${r[1]}</td></tr>`).join("")}</table>
    </div>
    <div class="card"><h2>💰 ${esc(t("budget"))}</h2>
      <div class="convert-row"><input id="expenseAmt" type="number" inputmode="decimal" placeholder="${esc(t("amount"))}"><input id="expenseNote" placeholder="${esc(t("note"))}" maxlength="24"></div>
      <button class="upload-btn" id="addExpense">${esc(t("add"))}</button>
      <div id="budgetList"></div>
    </div>`;
  document.getElementById("rateEdit").onchange = e => { state.rate = parseFloat(e.target.value) || 323.6; localStorage.setItem("jc_rate", state.rate); renderCurrency(); };
  const upd = () => { const rm = parseFloat(document.getElementById("rmIn").value) || 0; document.getElementById("wonIn").value = Math.round(rm * state.rate).toLocaleString(); document.getElementById("convResult").textContent = `${rm} MYR = ${(rm * state.rate).toLocaleString()} KRW`; };
  document.getElementById("rmIn").oninput = upd;
  document.getElementById("wonIn").oninput = e => { const won = parseFloat(e.target.value.replace(/,/g, "")) || 0; document.getElementById("rmIn").value = (won / state.rate).toFixed(2); document.getElementById("convResult").textContent = `${won.toLocaleString()} KRW = ${(won / state.rate).toFixed(2)} MYR`; };
  upd();
  document.getElementById("addExpense").onclick = () => { const amt = parseFloat(document.getElementById("expenseAmt").value); const note = document.getElementById("expenseNote").value.trim(); if (!amt) return; state.budget.push({ amt, note }); localStorage.setItem("jc_budget", JSON.stringify(state.budget)); renderBudgetList(); };
  renderBudgetList();
}
function renderBudgetList() {
  const el = document.getElementById("budgetList");
  const total = state.budget.reduce((s, x) => s + x.amt, 0);
  el.innerHTML = state.budget.length ? state.budget.map(x => `<div class="phrase-row"><span>${esc(x.note || "Item")}</span><span>RM ${x.amt.toFixed(2)}</span></div>`).join("") + `<div class="phrase-row" style="font-weight:700"><span>${esc(t("total"))}</span><span>RM ${total.toFixed(2)} (≈ ${(total * state.rate).toLocaleString()} KRW)</span></div>` : `<div class="empty">${esc(t("none"))}</div>`;
}

// ===================== CHECKLIST =====================
function renderChecklist() {
  document.getElementById("dayTabs").style.display = "none";
  const sub = document.getElementById("subTabs"); sub.style.display = "flex";
  sub.innerHTML = ["checklist", "gallery", "reminders", "guidelines"].map(k => `<button class="sub-tab ${state.subPage === k ? "active" : ""}" data-s="${k}">${esc(t(k))}</button>`).join("");
  sub.querySelectorAll(".sub-tab").forEach(b => b.onclick = () => { state.subPage = b.dataset.s; navigate("more"); });
  const c = document.getElementById("content");
  const secs = [["preTrip", "✈️"], ["packing", "🎒"], ["perDay", "🌙"]];
  c.innerHTML = secs.map(([k, ico]) => {
    const block = state.data.checklist[k] || { label: k, items: [] };
    const items = block.items || [];
    const done = items.filter(x => state.checklist[k + "::" + L(x)]).length;
    return `<div class="card"><h2>${ico} ${esc(L(block.label))}</h2>
      <div class="progress"><div style="width:${items.length ? Math.round(done / items.length * 100) : 0}%"></div></div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:6px">${done}/${items.length} ${t("stops")}</div>
      ${items.map(x => `<label class="check-item ${state.checklist[k + "::" + L(x)] ? "done" : ""}"><input type="checkbox" data-k="${k}" data-v="${esc(L(x))}" ${state.checklist[k + "::" + L(x)] ? "checked" : ""}><span>${esc(L(x))}</span></label>`).join("")}
    </div>`;
  }).join("");
  c.querySelectorAll("input[type=checkbox]").forEach(cb => cb.onchange = () => { state.checklist[cb.dataset.k + "::" + cb.dataset.v] = cb.checked; localStorage.setItem("jc_check", JSON.stringify(state.checklist)); renderChecklist(); });
}

// ===================== GALLERY =====================
function renderGallery() {
  document.getElementById("dayTabs").style.display = "none";
  const c = document.getElementById("content");
  c.innerHTML = `<button class="upload-btn" id="uploadBtn">📸 ${esc(t("upload"))}</button><input type="file" id="fileInput" accept="image/*" multiple style="display:none"><div class="gallery-grid" id="galleryGrid"><div class="empty">${esc(t("noPhotos"))}</div></div>`;
  document.getElementById("uploadBtn").onclick = () => document.getElementById("fileInput").click();
  document.getElementById("fileInput").onchange = e => { for (const f of e.target.files) savePhoto(f); };
  loadPhotos();
}
function openDB() { return new Promise((res, rej) => { const r = indexedDB.open("jeju", 1); r.onupgradeneeded = e => { const db = e.target.result; if (!db.objectStoreNames.contains("photos")) db.createObjectStore("photos", { keyPath: "id", autoIncrement: true }); }; r.onsuccess = e => res(e.target.result); r.onerror = () => rej(r.error); }); }
async function savePhoto(file) { const db = await openDB(); const url = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(file); }); const tx = db.transaction("photos", "readwrite"); tx.objectStore("photos").add({ data: url, ts: Date.now() }); loadPhotos(); }
async function loadPhotos() { const db = await openDB(); const tx = db.transaction("photos", "readonly"); const req = tx.objectStore("photos").getAll(); req.onsuccess = () => { const photos = req.result.sort((a, b) => b.ts - a.ts); const g = document.getElementById("galleryGrid"); if (g) g.innerHTML = photos.length ? photos.map(p => `<div class="photo-tile"><img src="${p.data}"></div>`).join("") : `<div class="empty" style="grid-column:1/-1">${t("noPhotos")}</div>`; }; }

// ===================== REMINDERS =====================
const DEFAULT_REMINDERS = [
  { text: { en: "Apply JPJ International Driving Permit (2 drivers)", zh: "办理 JPJ 国际驾照(2名司机)", ko: "JPJ 국제운전면허 신청(2명)" }, done: false, cat: "prep" },
  { text: { en: "Book flights + luxury resort (free cancellation)", zh: "预订机票 + 豪华度假村(免费取消)", ko: "항공권 + 럭셔리 리조트 예약(무료 취소)" }, done: false, cat: "prep" },
  { text: { en: "Book moderate hotel + rental car (Super Zero CDW)", zh: "预订经济酒店 + 租车(全险)", ko: "중급 호텔 + 렌터카 예약(슈퍼제로)" }, done: false, cat: "prep" },
  { text: { en: "Verify K-ETA / e-Arrival (30 days before)", zh: "确认 K-ETA / 电子入境卡(提前30天)", ko: "K-ETA / e-Arrival 확인(30일 전)" }, done: false, cat: "prep" },
  { text: { en: "Day 4: join Suksungdo CatchTable waitlist 1-2 hrs ahead", zh: "第4天:提前1-2小时 CatchTable 排队熟成道", ko: "4일차: 숙성도 캐치테이블 1-2시간 전" }, done: false, cat: "trip" },
  { text: { en: "Day 4: check Yongmeori Coast tide before heading down", zh: "第4天:前往前查龙头海岸潮汐", ko: "4일차: 용머리해안 조수 확인" }, done: false, cat: "trip" },
];
function renderReminders() {
  document.getElementById("dayTabs").style.display = "none";
  const c = document.getElementById("content");
  if (!state.reminders.length) { state.reminders = DEFAULT_REMINDERS; localStorage.setItem("jc_remind", JSON.stringify(state.reminders)); }
  c.innerHTML = `<div class="card"><h2>🔔 ${esc(t("reminders"))}</h2>${state.reminders.map((r, i) => `<label class="check-item ${r.done ? "done" : ""}"><input type="checkbox" data-i="${i}" ${r.done ? "checked" : ""}><span>${esc(L(r.text))}</span></label>`).join("") || "<div class='empty'>-</div>"}</div>
    <div class="card"><h2>💡 ${esc(t("keepMind"))}</h2><ul class="guide-block"><li>${esc(L({en:"Cool weather - bring layers + windproof jacket",zh:"天气凉爽--带好衣物与防风外套",ko:"선선한 날씨 - 옷 겹쳐 입기 + 방풍 재킷"}))}</li><li>${esc(L({en:"No tipping culture in Korea",zh:"韩国没有小费文化",ko:"한국은 팁 문화 없음"}))}</li><li>${esc(L({en:"Use Naver Map / KakaoMap (not Google)",zh:"用 Naver Map / KakaoMap(不用谷歌)",ko:"네이버지도/카카오맵 사용(구글 아님)"}))}</li><li>${esc(L({en:"Bring cash for small market stalls",zh:"小摊位备现金",ko:"소규모 노점은 현금 준비"}))}</li></ul></div>`;
  c.querySelectorAll("input[type=checkbox]").forEach(cb => cb.onchange = () => { state.reminders[cb.dataset.i].done = cb.checked; localStorage.setItem("jc_remind", JSON.stringify(state.reminders)); renderReminders(); });
}

// ===================== GUIDELINES =====================
function renderGuidelines() {
  document.getElementById("dayTabs").style.display = "none";
  const c = document.getElementById("content");
  const G = state.data.guidelines;
  const blocks = [G.weather, G.driving, G.etiquette, G.emergency, G.backup];
  let html = blocks.map(b => `<div class="card guide-block"><h3>${esc(L(b.title))}</h3><ul>${b.items.map(i => `<li>${esc(L(i))}</li>`).join("")}</ul></div>`).join("");
  html += `<div class="card"><h2>🗣️ ${esc(L({en:"Useful Korean phrases",zh:"实用韩语",ko:"유용한 한국어 표현"}))}</h2>${G.phrases.map(p => `<div class="phrase-row"><span class="kr">${esc(p.kr)}</span><span>${esc(L(p))}</span></div>`).join("")}</div>`;
  c.innerHTML = html;
}

// ===================== MORE MENU =====================
function renderMore() {
  document.getElementById("dayTabs").style.display = "none";
  const sub = document.getElementById("subTabs"); sub.style.display = "flex";
  sub.innerHTML = ["checklist", "gallery", "reminders", "guidelines"].map(k => `<button class="sub-tab ${state.subPage === k ? "active" : ""}" data-s="${k}">${esc(t(k))}</button>`).join("");
  sub.querySelectorAll(".sub-tab").forEach(b => b.onclick = () => { state.subPage = b.dataset.s; navigate("more"); });
  const pages = { checklist: renderChecklist, gallery: renderGallery, reminders: renderReminders, guidelines: renderGuidelines };
  (pages[state.subPage] || renderChecklist)();
}

// ===================== ROUTER =====================
function navigate(page) {
  state.page = page;
  document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  document.querySelectorAll(".nav-item").forEach(b => { if (b.dataset.page === "itinerary") b.querySelector("span").textContent = t("itinerary"); if (b.dataset.page === "places") b.querySelector("span").textContent = t("places"); if (b.dataset.page === "map") b.querySelector("span").textContent = t("map"); if (b.dataset.page === "currency") b.querySelector("span").textContent = t("currency"); if (b.dataset.page === "more") b.querySelector("span").textContent = t("more"); });
  const pages = { itinerary: renderItinerary, places: renderPlaces, map: renderMap, currency: renderCurrency, more: renderMore };
  (pages[page] || renderItinerary)();
}

// ===================== INIT =====================
async function init() {
  setFooter();
  // language switcher
  document.querySelectorAll("#langSwitch button").forEach(b => b.addEventListener("click", () => {
    setLang(b.dataset.lang);
    document.querySelectorAll("#langSwitch button").forEach(x => x.classList.toggle("active", x === b));
    navigate(state.page);
  }));
  try {
    state.data.itinerary = await loadJSON("data/itinerary.json");
    state.data.destinations = await loadJSON("data/destinations.json");
    state.data.checklist = await loadJSON("data/checklist.json");
    state.data.guidelines = await loadJSON("data/guidelines.json");
    state.data.history = await loadJSON("data/history.json");
  } catch (e) { document.getElementById("content").innerHTML = `<div class="empty">Failed to load data.<br><small>${esc(e.message)}</small></div>`; return; }
  document.querySelectorAll(".nav-item").forEach(b => b.addEventListener("click", () => navigate(b.dataset.page)));
  // set active lang button
  document.querySelectorAll("#langSwitch button").forEach(x => x.classList.toggle("active", x.dataset.lang === LANG));
  navigate("itinerary");
}
init();
