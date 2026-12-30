# 🗻 Jeju Companion — Product Requirements Document

> **Version:** 1.0 | **Author:** Luffy + Jerrison | **Date:** 2026-11-28
> **Trip:** Jeju Island, South Korea — 5–10 April 2027 (6 days), via Singapore Changi
> **Travelers:** Jerrison + wife, Bruce + wife (4 pax — 2 couples)
> **Platform:** Mobile Web (PWA) → Capacitor APK | **Target:** Android / iOS

---

## 1. Executive Summary

**Jeju Companion** is a personal, offline-first travel guide for a 6-day Jeju Island trip. It consolidates everything four travelers need into one mobile app: a day-by-day **itinerary**, a **checklist**, a **destination dictionary** (tour-guide explanations), a **route map with navigation & travel-time estimates**, a **currency converter** (RM → KRW with a round-number cheat sheet), **reminders**, a **photo journal with upload**, and a set of **trip guidelines**. Single codebase, no backend, works offline.

---

## 2. Product Overview

| Attribute | Detail |
|-----------|--------|
| **Audience** | 4 travelers — 2 couples (Jerrison + wife, Bruce + wife) |
| **Trip window** | 5–10 April 2027 (Jeju 6 days / 5 nights) + KL↔SG transit (4 & 11 April) |
| **Location** | Jeju Island, South Korea |
| **Platform** | Mobile web (PWA) → Capacitor APK |
| **Tech Stack** | Vanilla HTML/CSS/JS + illustrated CSS map + IndexedDB (offline-first) |
| **Backend** | None — LocalStorage + IndexedDB, maps fetched live when online |

---

## 3. Travel Style & Priorities

### What we want
- **Food-first** 🍜 — a major priority; lots of good local food, traditional Korean food, local restaurants, and interesting bakeries & desserts.
- **Relaxed pace** — no rushing, no over-packed schedules.
- **Scenery** — Jeju's coastlines, beaches, mountains, and countryside.
- **Walking-friendly** — enjoy walking, but avoid strenuous hiking / physically exhausting activities.
- **Morning coffee** ☕ — a daily ritual; good (ideally scenic) coffee shops every morning.
- **Scenic driving** — enjoy the drive and stopping at beautiful spots.
- **Fewer crowds** — prefer places with fewer tourists.
- **Cool weather** — dislike heat; prefer cool, comfortable temps for walking.
- **Romantic & relaxing** — especially toward the end of the trip.

### Hard limits (what we DON'T want)
- Rushing attraction-to-attraction.
- 8–10 attractions per day.
- Excessive hiking / mountain climbing.
- Long museum sessions.
- Tourist traps / unremarkable attractions.
- Long unnecessary driving routes.
- Waking up extremely early every day.
- Spending the whole holiday shopping.

**Pacing target:** ~3–5 meaningful stops per day (including meals & cafés).

### Accommodation
- **Nights 1–3 (5–8 April):** moderate/affordable — clean, comfortable, good parking, convenient (Jeju City or strategic for east/west routes). No luxury needed.
- **Nights 4–5 (8–10 April):** luxury — Jungmun or Seogwipo, ocean views, pool + resort facilities, good breakfast, romantic. Slow down & enjoy the hotel rather than spending all day outside.

### Flights & Transit (BOOKED — Trinity Airways, Korea)
- ✈️ **Out:** Singapore Changi (SIN) → Jeju (CJU) · **5 April** · dep **02:15 GMT+8** → arr **09:25 GMT+9**
- ✈️ **Return:** Jeju (CJU) → Singapore Changi (SIN) · **10 April** · dep **19:40 GMT+9** → arr **00:45 GMT+8 (11 April)**
- 🚌 **Front transit (4 April):** KL → JB → Singapore Changi, check in for the 02:15 flight.
- 🚌 **End transit (11 April):** land Singapore 00:45 → JB → KL.

---

## 4. Core Features

### 4.1 Itinerary (day-by-day engine)
- **Day tabs** (Day 1–6) with a timeline per day: `time → place → activity → duration`.
- Each place links to its **destination dictionary** entry + **map/navigation**.
- Drag/reorder support; mark a stop "done".
- Aggregated view: total drive time + stop count per day.

### 4.2 Checklist
- **Pre-trip:** passport validity, flight/booking confirmations, visa/K-ETA, travel insurance, SIM/eSIM, currency exchange, car rental booking, hotel check-in.
- **Packing list** (categorized): documents, clothing (April = mild, layers), electronics (adapters — Korea uses 220V/F-type), toiletries, medicine, camera gear.
- **Per-day checklist** (e.g., "charge power bank", "confirm tomorrow's route").
- Checkable items, progress bar, reset-per-trip.

### 4.3 Destination Dictionary (tour-guide explanations)
- Each destination: **name (EN + KR), category, photo, description (history/culture), opening hours, admission fee, tips, "what to keep in mind"**.
- Local context: Korean phrases, etiquette, transport notes to/from the site.
- Searchable + filterable by category (nature, food, museum, beach, cafe, etc.).

### 4.4 Visual + Photo Upload
- **Gallery** per destination (placeholder/stock images + user-uploaded).
- **Upload photo** from camera/gallery → stored in **IndexedDB** (offline, no server).
- **Photo journal** per day — a running visual diary of the trip.

### 4.5 Map, Routes & Navigation
- **Illustrated route map** (pure CSS/JS — stylized schematic of Jeju, no map API, zero cost): place markers + per-day route lines + travel-time labels.
- **Navigation** (during trip): deep-link each place to the **Kakao Maps** app for real turn-by-turn.
- **Travel-time estimation** between consecutive stops (drive times, manually seeded at planning time) so you can "foresee" daily pacing.
- **Daily route overview** (start → stops → end, with cumulative drive time).

### 4.6 Currency Exchange (RM → WON)
- **Live-ish rate** (RM ↔ KRW), editable/refreshable.
- **Converter** both directions (enter RM → WON; enter WON → RM).
- **Round-number cheat sheet** for mental math (see §3.6.1).
- **Budget tracker** (daily budget in RM + WON, running spend log).

#### 4.6.1 Round-number cheat sheet (approx. 1 RM ≈ 300 WON — verify at trip time)
| RM | ≈ WON |
|----|-------|
| 1 | 300 |
| 5 | 1,500 |
| 10 | 3,000 |
| 20 | 6,000 |
| 50 | 15,000 |
| 100 | 30,000 |
| 200 | 60,000 |
| 500 | 150,000 |

Reverse (WON → RM): 1,000 ≈ 3.3 · 5,000 ≈ 17 · 10,000 ≈ 33 · 50,000 ≈ 167 · 100,000 ≈ 333.

### 4.7 Reminders & Notes
- **Reminders:** flight check-in, reservation times, car return, ferry/entry tickets.
- **"Keep in mind" notes:** weather (April ~10–18°C), dress in layers, T-money/cash vs card, no-tip culture, last bus/train times.
- In-app notification list + optional browser notifications (PWA).

### 4.8 Trip Guidelines (reference)
- Visa/K-ETA, passport, SIM/eSIM, weather, transport (car rental vs public bus), food & dining, culture/etiquette, emergency numbers (112 police / 119 ambulance), useful Korean phrases.

---

## 5. Information Architecture (Screens)

```
HOME (countdown, weather, day overview)
├── ITINERARY (day tabs 1–6)
├── CHECKLIST (pre-trip / packing / per-day)
├── DESTINATIONS (dictionary, search + category filter)
├── MAP / ROUTES (markers, polylines, travel time)
├── CURRENCY (converter + cheat sheet + budget)
├── GALLERY / PHOTOS (per-destination + per-day journal)
├── REMINDERS / NOTES
├── GUIDELINES (reference)
└── SETTINGS (units, rate override, data reset)
```

---

## 6. Technical Architecture

### 5.1 File Structure
```
jeju-trip/
├── index.html
├── css/
│   ├── main.css
│   ├── itinerary.css
│   └── map.css
├── js/
│   ├── main.js            # entry, nav, state
│   ├── itinerary.js       # day engine
│   ├── checklist.js
│   ├── destinations.js    # dictionary data + render
│   ├── map.js             # map + routes + travel time
│   ├── currency.js        # converter + cheat sheet + budget
│   ├── reminders.js
│   ├── gallery.js         # photo upload (IndexedDB)
│   ├── guidelines.js
│   └── storage.js         # LocalStorage + IndexedDB helpers
├── data/
│   ├── itinerary.json     # day-by-day plan (from Jerrison's itinerary)
│   ├── destinations.json  # dictionary entries
│   └── checklist.json
├── assets/
│   └── images/            # destination placeholders
├── sw.js
└── manifest.json
```

### 5.2 Storage
| Key | Content |
|-----|---------|
| `jc_itin` | Itinerary + completion flags |
| `jc_check` | Checklist state |
| `jc_rate` | Currency rate + override |
| `jc_budget` | Budget + spend log |
| `jc_remind` | Reminders |
| IndexedDB `jc_photos` | Uploaded photos (binary) |

### 5.3 Maps & Navigation (DECIDED)
- **Illustrated map (no API):** pure CSS/JS schematic — stylized Jeju outline + place markers + route lines + travel-time labels. Zero cost, fully offline.
- **Navigation (during trip):** deep-link each place to the **Kakao Maps** app (external, turn-by-turn handled by Kakao).
- **Travel-time:** drive-time values manually seeded at planning time (from a Kakao/Google lookup) and stored in `itinerary.json`.

---

## 7. Phase Roadmap

| Phase | Name | Scope | Est. |
|-------|------|-------|------|
| 1 | 🟡 Core Shell + Itinerary | App shell, nav, day-tab timeline engine, data model | 3–4 hrs |
| 2 | 🟢 Destination Dictionary | Destinations data + guide entries + search/filter | 3–4 hrs |
| 3 | 🟢 Checklist | Pre-trip / packing / per-day, progress | 2 hrs |
| 4 | 🟢 Currency Tool | Converter + round-number cheat sheet + budget | 2 hrs |
| 5 | 🟠 Map & Routes | Markers, polylines, travel-time, navigation deep-links | 3–4 hrs |
| 6 | 🟢 Reminders & Notes | Reminder list + "keep in mind" notes | 2 hrs |
| 7 | 🟠 Gallery + Photo Upload | Per-place gallery + IndexedDB photo journal | 3–4 hrs |
| 8 | 🟢 Guidelines Content | Visa/weather/transport/etiquette/phrases | 2 hrs |
| 9 | 🟡 Offline & Polish | Service worker, PWA manifest, mobile lock, performance | 2–3 hrs |
| 10 | 🟢 APK & QA | Capacitor build, field QA, final checklist | 2 hrs |

**Total estimated:** 24–30 hours | **Calendar:** 2–3 days (parallel to Sugar Swipe pace)

---

## 7.5 Day-by-Day Itinerary (DRAFT — pending Jerrison's review)

> Base 1 (Nights 1–3) = Jeju City (north) · Base 2 (Nights 4–5) = Jungmun/Seogwipo (south). Clockwise loop, ~3–5 relaxed stops/day.

### Day 1 — 5 April (Sat) · Arrive + Jeju City
- 09:25 land CJU → clear immigration → pick up rental car (~11:00)
- 🍖 Lunch: black pork BBQ (흑돼지) — the must-try
- 🐉 Yongduam Rock (Dragon Head) — quick coastal photo stop
- 🛍️ Dongmun Market — street food + souvenirs
- 🏨 Check in (Jeju City) · relaxed evening + coffee

### Day 2 — 6 April (Sun) · East Jeju
- ☕ Morning coffee (scenic cafe)
- 🌋 Seongsan Ilchulbong (Sunrise Peak) — gentle ~30-min walk up
- 🌊 Seopjikoji — coastal boardwalk + lighthouse
- 🦞 Seafood lunch (near Seongsan)
- *(optional)* Udo Island ferry — if energy allows
- 🏨 Return to Jeju City

### Day 3 — 7 April (Mon) · East + Central
- 🕳️ Manjanggul Cave (lava tube) — easy flat walk
- ⛰️ Sangumburi Crater — scenic rim walk
- 🏡 Seongeup Folk Village — traditional thatched village
- ☕ Cafe stop · relaxed evening

### Day 4 — 8 April (Tue) · Move South → Jungmun/Seogwipo
- 🚗 Check out, drive south (~1h)
- 🪨 Jusangjeolli Cliff (Jungmun Daepo) — columnar basalt coast
- 💧 Cheonjeyeon Falls — 3-tier waterfall
- 🏨 Check in luxury hotel (Nights 4–5) · pool, ocean view, unwind

### Day 5 — 9 April (Wed) · South · Romantic & slow
- ☕ Ocean-view morning coffee
- 💧 Jeongbang Falls — waterfall straight into the sea
- 🛍️ Seogwipo Olle Market — food + local
- 🍃 O'Sulloc Tea Museum + Innisfree Jeju House (west)
- 🌅 Romantic dinner · enjoy the hotel

### Day 6 — 10 April (Thu) · West + Depart
- 🏖️ Hyeopjae Beach + Hallim Park (or O'Sulloc if not done Day 5)
- 🦞 Lunch (seafood / local)
- 🚗 Drive back to Jeju City, return car (~16:00)
- ✈️ Depart CJU 19:40

---

## 8. Non-Functional Requirements

- **Offline-first:** full itinerary/dictionary/checklist usable with no signal (Jeju coverage is spotty).
- **Mobile-first:** fixed viewport, no horizontal scroll, thumb-friendly.
- **Photo storage:** IndexedDB (blobs), no server upload, optional export.
- **Performance:** first paint < 1s, smooth map interactions.
- **Currency:** rate editable/refreshable (don't hardcode a stale rate).

---

## 9. Decisions & Remaining Open Questions

### Resolved
- **Transport:** car rental (4 pax).
- **Map:** illustrated CSS/JS schematic (no API) + deep-link to Kakao Maps for navigation.
- **Currency:** static rate, updated manually before the trip.
- **Photos:** local-only (IndexedDB), no export for now.

### Remaining (blocking build)
1. **Itinerary** — ✅ DRAFTED (see §7.5) — Jerrison to review/adjust places & times.
2. **Flights** — ✅ BOOKED (SIN ↔ CJU, 5–10 April; see §3). **Hotel** — still to book (placeholders for now).

---

## 10. Success Metrics

| Metric | Target |
|--------|--------|
| Offline usability | 100% of core features work with no signal |
| Currency math | cheat sheet accurate to ±1% of live rate |
| Travel-time | within ±15% of actual drive times |
| Photo journal | 100+ photos capturable with zero data usage |
| APK install | < 8 MB |
