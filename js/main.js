// Jeju Companion — v1.0.0
const APP_VERSION = "1.1.0";

const state = {
  page: "itinerary",
  day: 0,
  subPage: "checklist",
  data: {},
  checklist: JSON.parse(localStorage.getItem("jc_check") || "{}"),
  reminders: JSON.parse(localStorage.getItem("jc_remind") || "[]"),
  budget: JSON.parse(localStorage.getItem("jc_budget") || "[]"),
  rate: parseFloat(localStorage.getItem("jc_rate") || "323.6"),
  placeFilter: "all",
  placeQuery: "",
};

const SHORT = { 1: "Arrival", 2: "Aewol", 3: "Udo", 4: "Transfer", 5: "Resort", 6: "Farewell" };
const CAT_ICON = { coffee: "☕", food: "🍜", lunch: "🍜", dinner: "🍽️", breakfast: "🍳", scenic: "🏞️", beach: "🏖️", market: "🛍️", stay: "🏨", transit: "🚗", rest: "😴", island: "⛴️", bakery: "🥐", dessert: "🍮" };

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function loadJSON(p) { const r = await fetch(p); return r.json(); }

function setFooter() { document.getElementById("appFooter").textContent = "Jeju Companion · v" + APP_VERSION + " · 12–17 Apr 2027"; }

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
    b.innerHTML = `<span class="dnum">Day ${dd.day}</span>${SHORT[dd.day] || dd.day}`;
    b.onclick = () => { state.day = i; renderItinerary(); };
    tabs.appendChild(b);
  });
  const c = document.getElementById("content");
  c.innerHTML = `
    <div class="day-summary">
      <h2>${d.day}. ${d.title}</h2>
      <div class="meta">${d.date} · Base: ${d.base}</div>
      <span class="chip">🚗 ${d.totalDrive} · ${d.totalKm}</span>
      <span class="chip" style="background:#fff4e6;color:#b5651d">📍 ${d.stops.length} stops</span>
    </div>`;
  const tl = document.createElement("div");
  d.stops.forEach(s => {
    const el = document.createElement("div");
    el.className = "stop";
    el.innerHTML = `
      <div class="stop-head"><span class="stop-time">${esc(s.time)}</span><span class="badge ${esc(s.cat)}">${esc(s.cat)}</span></div>
      <h3>${CAT_ICON[s.cat] || "📍"} ${esc(s.title)}</h3>
      <div class="place">${esc(s.place)}</div>
      ${s.note ? `<div class="note">${esc(s.note)}</div>` : ""}
      ${s.drive && s.drive !== "—" ? `<span class="drive">🚗 ${esc(s.drive)}</span>` : ""}`;
    tl.appendChild(el);
  });
  if (d.stops.length > 5) { const w = document.createElement("div"); w.className = "empty"; w.style.color = "#c0392b"; w.textContent = "⚠️ More than 5 stops — review pacing."; tl.appendChild(w); }
  c.appendChild(tl);
}

// ===================== PLACES (Destination Dictionary) =====================
function renderPlaces() {
  document.getElementById("dayTabs").style.display = "none";
  document.getElementById("subTabs").style.display = "none";
  const c = document.getElementById("content");
  const cats = ["all", "attractions", "restaurants", "cafes", "hotels"];
  const labels = { all: "All", attractions: "Attractions", restaurants: "Food", cafes: "Cafés", hotels: "Hotels" };
  const H = state.data.history;
  const historyHTML = H ? `<div class="card"><h2>📜 ${esc(H.title)}</h2><div class="history-intro">${esc(H.intro)}</div>${H.sections.map(s => `<div class="history-sec"><h3>${esc(s.heading)}</h3><p>${esc(s.text)}</p></div>`).join("")}</div>` : "";
  c.innerHTML = historyHTML + `
    <input class="search-bar" id="placeSearch" placeholder="Search places…" value="${esc(state.placeQuery)}">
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
    const items = (D[g] || []).filter(x => x.name.toLowerCase().includes(q) || (x.desc || "").toLowerCase().includes(q));
    if (!items.length) return;
    html += `<div class="section-title">${g === "attractions" ? "🏞️ Attractions" : g === "restaurants" ? "🍽️ Restaurants" : g === "cafes" ? "☕ Cafés & Bakeries" : "🏨 Hotels"}</div>`;
    items.forEach(x => {
      html += `<div class="dest-card">
        <h3>${esc(x.name)}</h3>
        <div class="sub">${esc(x.area || "")}${x.rating ? " · " + esc(x.rating) : ""}${x.tier ? " · " + esc(x.tier) : ""}</div>
        <div class="desc">${esc(x.desc || "")}</div>
        ${x.price ? `<div class="price">💵 ${esc(x.price)}</div>` : x.fee ? `<div class="price">🎟️ ${esc(x.fee)}</div>` : ""}
        ${x.crowd ? `<div class="crowd">👥 Crowd: ${esc(x.crowd)}</div>` : ""}
        ${x.tip ? `<div class="tip">💡 ${esc(x.tip)}</div>` : ""}
      </div>`;
    });
  });
  list.innerHTML = html || `<div class="empty">No matches.</div>`;
}

// ===================== MAP =====================
function renderMap() {
  document.getElementById("dayTabs").style.display = "none";
  document.getElementById("subTabs").style.display = "none";
  const c = document.getElementById("content");
  const nodes = [
    { id: "Jeju City", x: 200, y: 40, color: "#5b6ee1" },
    { id: "Aewol / Hallim", x: 120, y: 70, color: "#a05a2c" },
    { id: "Sanbangsan / Sagye", x: 110, y: 185, color: "#2e8b57" },
    { id: "Jungmun / Seogwipo", x: 195, y: 200, color: "#c0392b" },
    { id: "Seongsan / Udo", x: 335, y: 95, color: "#1e88a8" },
    { id: "Hamdeok", x: 275, y: 55, color: "#b39ddb" },
  ];
  const routes = [
    { day: 1, pts: [[200,40],[210,45]] },
    { day: 2, pts: [[200,40],[120,70],[120,70],[200,40]] },
    { day: 3, pts: [[200,40],[275,55],[335,95],[335,95],[200,40]] },
    { day: 4, pts: [[200,40],[110,185],[110,185],[195,200]] },
    { day: 5, pts: [[195,200],[195,200],[195,200]] },
    { day: 6, pts: [[195,200],[200,40]] },
  ];
  const colors = ["#5b6ee1","#a05a2c","#1e88a8","#c0392b","#2e8b57","#7a8a8e"];
  let polylines = routes.map((r, i) => `<polyline points="${r.pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${colors[i]}" stroke-width="2.5" stroke-opacity="0.7" stroke-dasharray="4 3"/>`).join("");
  let markers = nodes.map(n => `<g><circle cx="${n.x}" cy="${n.y}" r="6" fill="${n.color}" stroke="#fff" stroke-width="2"/><text x="${n.x}" y="${n.y - 10}" font-size="11" fill="#1a2b2e" text-anchor="middle" font-weight="600">${n.id}</text></g>`).join("");
  c.innerHTML = `
    <div class="map-wrap">
      <svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="200" cy="120" rx="170" ry="90" fill="#eafaf0" stroke="#2e8b57" stroke-width="2"/>
        <ellipse cx="200" cy="120" rx="45" ry="30" fill="#d8eadf" stroke="#2e8b57" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="200" y="123" font-size="9" fill="#2e8b57" text-anchor="middle">Hallasan</text>
        ${polylines}${markers}
      </svg>
      <div class="map-legend">${routes.map((r, i) => `<span><span class="dot" style="background:${colors[i]}"></span>Day ${r.day}</span>`).join("")}</div>
    </div>
    <div class="empty" style="padding:16px">Illustrated route map (schematic). For turn-by-turn during the trip, open each place in Kakao Maps.</div>`;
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
      <div style="font-size:12px;color:var(--muted);margin-top:4px">Static rate · tap to edit</div>
      <input id="rateEdit" type="number" step="0.1" value="${state.rate}" style="width:90px;padding:6px;border-radius:8px;border:1px solid var(--line);margin-top:8px;text-align:center;font-size:14px">
    </div>
    <div class="card"><h2>💱 Converter</h2>
      <div class="convert-row"><input id="rmIn" type="number" placeholder="RM" value="100"><span class="unit">MYR</span></div>
      <div class="convert-row"><input id="wonIn" type="number" placeholder="WON" value=""><span class="unit">KRW</span></div>
      <div class="result" id="convResult">100 MYR = 32,360 KRW</div>
    </div>
    <div class="card"><h2>🧮 Round-number cheat sheet</h2>
      <table class="cheat"><tr><th>RM</th><th>≈ KRW</th></tr>${cheat.map(r => `<tr><td>${r[0]}</td><td>${r[1].toLocaleString()}</td></tr>`).join("")}</table>
      <div class="section-title">Reverse (KRW → RM)</div>
      <table class="cheat"><tr><th>KRW</th><th>≈ RM</th></tr>${rev.map(r => `<tr><td>${Number(r[0]).toLocaleString()}</td><td>${r[1]}</td></tr>`).join("")}</table>
      <div style="font-size:11px;color:var(--muted);margin-top:6px">Mental shortcut: ~300 KRW per RM.</div>
    </div>
    <div class="card"><h2>💰 Budget tracker</h2>
      <div class="convert-row"><input id="expenseAmt" type="number" inputmode="decimal" placeholder="Amount RM"><input id="expenseNote" placeholder="Note" maxlength="24"></div>
      <button class="upload-btn" id="addExpense">Add expense</button>
      <div id="budgetList"></div>
    </div>`;
  document.getElementById("rateEdit").onchange = e => { state.rate = parseFloat(e.target.value) || 323.6; localStorage.setItem("jc_rate", state.rate); renderCurrency(); };
  const upd = () => {
    const rm = parseFloat(document.getElementById("rmIn").value) || 0;
    document.getElementById("wonIn").value = Math.round(rm * state.rate).toLocaleString();
    document.getElementById("convResult").textContent = `${rm} MYR = ${(rm * state.rate).toLocaleString()} KRW`;
  };
  document.getElementById("rmIn").oninput = upd;
  document.getElementById("wonIn").oninput = e => {
    const won = parseFloat(e.target.value.replace(/,/g, "")) || 0;
    document.getElementById("rmIn").value = (won / state.rate).toFixed(2);
    document.getElementById("convResult").textContent = `${won.toLocaleString()} KRW = ${(won / state.rate).toFixed(2)} MYR`;
  };
  upd();
  document.getElementById("addExpense").onclick = () => {
    const amt = parseFloat(document.getElementById("expenseAmt").value); const note = document.getElementById("expenseNote").value.trim();
    if (!amt) return;
    state.budget.push({ amt, note });
    localStorage.setItem("jc_budget", JSON.stringify(state.budget));
    renderBudgetList();
  };
  renderBudgetList();
}
function renderBudgetList() {
  const el = document.getElementById("budgetList");
  const total = state.budget.reduce((s, x) => s + x.amt, 0);
  el.innerHTML = state.budget.length ? state.budget.map((x, i) => `<div class="phrase-row"><span>${esc(x.note || "Item")}</span><span>RM ${x.amt.toFixed(2)}</span></div>`).join("") + `<div class="phrase-row" style="font-weight:700"><span>Total</span><span>RM ${total.toFixed(2)} (≈ ${(total * state.rate).toLocaleString()} KRW)</span></div>` : `<div class="empty">No expenses yet.</div>`;
}

// ===================== CHECKLIST =====================
function renderChecklist() {
  document.getElementById("dayTabs").style.display = "none";
  const sub = document.getElementById("subTabs");
  sub.style.display = "flex";
  sub.innerHTML = ["checklist", "gallery", "reminders", "guidelines"].map(k => {
    const lbl = { checklist: "✅ Checklist", gallery: "📷 Photos", reminders: "🔔 Reminders", guidelines: "📖 Guide" }[k];
    return `<button class="sub-tab ${state.subPage === k ? "active" : ""}" data-s="${k}">${lbl}</button>`;
  }).join("");
  sub.querySelectorAll(".sub-tab").forEach(b => b.onclick = () => { state.subPage = b.dataset.s; navigate("more"); });
  const c = document.getElementById("content");
  const secs = [["preTrip", "✈️ Pre-trip"], ["packing", "🎒 Packing list"], ["perDay", "🌙 Per-day"]];
  c.innerHTML = secs.map(([k, label]) => {
    const items = state.data.checklist[k] || [];
    const done = items.filter(x => state.checklist[k + "::" + x]).length;
    return `<div class="card"><h2>${label}</h2>
      <div class="progress"><div style="width:${items.length ? Math.round(done / items.length * 100) : 0}%"></div></div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:6px">${done}/${items.length} done</div>
      ${items.map(x => `<label class="check-item ${state.checklist[k + "::" + x] ? "done" : ""}"><input type="checkbox" data-k="${k}" data-v="${esc(x)}" ${state.checklist[k + "::" + x] ? "checked" : ""}><span>${esc(x)}</span></label>`).join("")}
    </div>`;
  }).join("");
  c.querySelectorAll("input[type=checkbox]").forEach(cb => cb.onchange = () => {
    state.checklist[cb.dataset.k + "::" + cb.dataset.v] = cb.checked;
    localStorage.setItem("jc_check", JSON.stringify(state.checklist));
    renderChecklist();
  });
}

// ===================== GALLERY =====================
function renderGallery() {
  document.getElementById("dayTabs").style.display = "none";
  const c = document.getElementById("content");
  c.innerHTML = `
    <button class="upload-btn" id="uploadBtn">📸 Upload photo</button>
    <input type="file" id="fileInput" accept="image/*" multiple style="display:none">
    <div class="gallery-grid" id="galleryGrid"><div class="empty">No photos yet.</div></div>`;
  document.getElementById("uploadBtn").onclick = () => document.getElementById("fileInput").click();
  document.getElementById("fileInput").onchange = e => { for (const f of e.target.files) savePhoto(f); };
  loadPhotos();
}
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("jeju", 1);
    r.onupgradeneeded = e => { const db = e.target.result; if (!db.objectStoreNames.contains("photos")) db.createObjectStore("photos", { keyPath: "id", autoIncrement: true }); };
    r.onsuccess = e => res(e.target.result); r.onerror = () => rej(r.error);
  });
}
async function savePhoto(file) {
  const db = await openDB();
  const url = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(file); });
  const tx = db.transaction("photos", "readwrite"); tx.objectStore("photos").add({ data: url, ts: Date.now() });
  loadPhotos();
}
async function loadPhotos() {
  const db = await openDB(); const tx = db.transaction("photos", "readonly");
  const req = tx.objectStore("photos").getAll();
  req.onsuccess = () => {
    const photos = req.result.sort((a, b) => b.ts - a.ts);
    const g = document.getElementById("galleryGrid");
    if (g) g.innerHTML = photos.length ? photos.map(p => `<div class="photo-tile"><img src="${p.data}"></div>`).join("") : `<div class="empty" style="grid-column:1/-1">No photos yet.</div>`;
  };
}

// ===================== REMINDERS =====================
const DEFAULT_REMINDERS = [
  { text: "Apply JPJ International Driving Permit (2 drivers)", done: false, cat: "prep" },
  { text: "Book flights + luxury resort (free cancellation)", done: false, cat: "prep" },
  { text: "Book moderate hotel + rental car (Super Zero CDW)", done: false, cat: "prep" },
  { text: "Verify K-ETA / e-Arrival (30 days before)", done: false, cat: "prep" },
  { text: "Day 4: join Suksungdo CatchTable waitlist 1–2 hrs ahead", done: false, cat: "trip" },
  { text: "Day 4: check Yongmeori Coast tide before heading down", done: false, cat: "trip" },
];
function renderReminders() {
  document.getElementById("dayTabs").style.display = "none";
  const c = document.getElementById("content");
  if (!state.reminders.length) { state.reminders = DEFAULT_REMINDERS; localStorage.setItem("jc_remind", JSON.stringify(state.reminders)); }
  c.innerHTML = `<div class="card"><h2>🔔 Reminders</h2>${state.reminders.map((r, i) => `<label class="check-item ${r.done ? "done" : ""}"><input type="checkbox" data-i="${i}" ${r.done ? "checked" : ""}><span>${esc(r.text)}</span></label>`).join("") || "<div class='empty'>None</div>"}</div>
    <div class="card"><h2>💡 Keep in mind</h2><ul class="guide-block"><li>Cool weather — bring layers + windproof jacket</li><li>No tipping culture in Korea</li><li>Use Naver Map / KakaoMap (not Google)</li><li>Bring cash for small market stalls</li><li>Coastal wind makes it feel colder than the temp</li><li>Canola fields in bloom; cherry blossom past peak</li></ul></div>`;
  c.querySelectorAll("input[type=checkbox]").forEach(cb => cb.onchange = () => { state.reminders[cb.dataset.i].done = cb.checked; localStorage.setItem("jc_remind", JSON.stringify(state.reminders)); renderReminders(); });
}

// ===================== GUIDELINES =====================
function renderGuidelines() {
  document.getElementById("dayTabs").style.display = "none";
  const c = document.getElementById("content");
  const G = state.data.guidelines;
  const blocks = [G.weather, G.driving, G.etiquette, G.emergency, G.backup];
  let html = blocks.map(b => `<div class="card guide-block"><h3>${esc(b.title)}</h3><ul>${b.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul></div>`).join("");
  html += `<div class="card"><h2>🗣️ Useful Korean phrases</h2>${G.phrases.map(p => `<div class="phrase-row"><span class="kr">${esc(p.kr)}</span><span>${esc(p.en)}</span></div>`).join("")}</div>`;
  c.innerHTML = html;
}

// ===================== MORE MENU =====================
function renderMore() {
  document.getElementById("dayTabs").style.display = "none";
  const sub = document.getElementById("subTabs");
  sub.style.display = "flex";
  sub.innerHTML = ["checklist", "gallery", "reminders", "guidelines"].map(k => {
    const lbl = { checklist: "✅ Checklist", gallery: "📷 Photos", reminders: "🔔 Reminders", guidelines: "📖 Guide" }[k];
    return `<button class="sub-tab ${state.subPage === k ? "active" : ""}" data-s="${k}">${lbl}</button>`;
  }).join("");
  sub.querySelectorAll(".sub-tab").forEach(b => b.onclick = () => { state.subPage = b.dataset.s; navigate("more"); });
  const pages = { checklist: renderChecklist, gallery: renderGallery, reminders: renderReminders, guidelines: renderGuidelines };
  (pages[state.subPage] || renderChecklist)();
}

// ===================== ROUTER =====================
function navigate(page) {
  state.page = page;
  document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  const pages = { itinerary: renderItinerary, places: renderPlaces, map: renderMap, currency: renderCurrency, more: renderMore };
  (pages[page] || renderItinerary)();
}

// ===================== INIT =====================
async function init() {
  setFooter();
  try {
    state.data.itinerary = await loadJSON("data/itinerary.json");
    state.data.destinations = await loadJSON("data/destinations.json");
    state.data.checklist = await loadJSON("data/checklist.json");
    state.data.guidelines = await loadJSON("data/guidelines.json");
    state.data.history = await loadJSON("data/history.json");
  } catch (e) {
    document.getElementById("content").innerHTML = `<div class="empty">Failed to load data.<br><small>${esc(e.message)}</small></div>`;
    return;
  }
  document.querySelectorAll(".nav-item").forEach(b => b.addEventListener("click", () => navigate(b.dataset.page)));
  navigate("itinerary");
}
init();
