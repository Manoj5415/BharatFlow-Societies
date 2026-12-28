# BharatFlow Societies — Project Report

**Verified home & facility services for premium gated communities**

| Item | Detail |
|---|---|
| Product | BharatFlow Societies (vertical of master brand **BharatFlow**) |
| Document | Software Project Report — Prototype Release |
| Version | v0.2 (phone-first upgrade) · 23 December 2026 |
| Founder/Builder | Manoj K — B.Tech 3rd year, Hyderabad (solo builder, ₹0 initial budget) |
| Live demo | https://manoj5415.github.io/BharatFlow-Societies/ |
| Repository | https://github.com/Manoj5415/BharatFlow-Societies |
| Local demo | `societies/` app — `npm run dev` → http://localhost:5183 |
| Status | Working prototype, live on GitHub Pages. **Pre-pilot**: no real society data yet; all sample data is invented and labelled. |

> Sister vertical **BharatFlow Retail** (inventory intelligence for shops, live at `/retail/`) shares the brand, palette and platform patterns. This report covers **Societies** only.

---

## Executive summary

Premium gated communities run everyday home services — plumbing, electrical, cleaning, repairs — on phone calls, guard paper registers and cash bargaining. BharatFlow Societies replaces that with a **closed, society-approved service ecosystem**: the society approves a verified worker pool and a fixed rate card; residents book inside that ecosystem; guards verify entry digitally; workers are paid weekly; the society receives one clean monthly statement.

The prototype delivered today is a **working, phone-first web application**: a luxury Imperial-brand marketing website (laptop) plus a four-role portal (Resident · Guard · Worker · society Admin) sharing one live job board, with fixed-rate pricing, gate passes, OTP confirmation, ratings, filters, and a PWA install layer. It is deployed live on GitHub Pages with unit-tested fare/settlement logic.

**What it proves:** the complete job lifecycle and money flows work end-to-end (book → assign → gate-check-in → work → OTP confirm → settle) in one interconnected interface.
**What it does not yet prove:** real societies, real workers, cross-device sync, or real payments — those are the pilot and Phase-2 backend scope defined in §14–15.

---

## 1. Problem analysis

Core problem: *inside premium high-rises, services run on calls, registers, visiting cards and cash — everyone loses time, money or trust.* The ten validated problem patterns (from founder research and the blueprint in `SOCIETY_SERVICES.md`) are:

| # | Actor | Problem today | Impact |
|---|---|---|---|
| P1 | Resident | Trusted worker is hard to find quickly | Delays, dependence on guard/neighbours |
| P2 | Resident | Price unknown until after work; door-step bargaining | Overcharge anxiety, disputes |
| P3 | Resident + Worker | Worker delayed/refused at gate | Wasted visits, humiliation, queues |
| P4 | Facility manager | Complaint calls, forgotten follow-ups | Desk overload, unresolved jobs |
| P5 | Society/RWA | Common-area repairs untracked, bills disputed | Committee conflict, leakage suspicion |
| P6 | Security | Paper register; unverified strangers reach flats | Safety + audit gaps |
| P7 | Resident + Society | Poor work with no proof or redo path | Repeat cost, no accountability |
| P8 | Worker | Word-of-mouth income, irregular/late cash pay | Best workers churn out |
| P9 | Everyone | Inflated material bills, duplicate billing, no trail | Money leakage |
| P10 | Owner/Tenant | Absent owners can't coordinate repairs | Repeated calls, stalled jobs |

Design responses to each problem are mapped in `docs/BharatFlow_Societies_Problems_and_Solutions.pdf` (2-page companion document) and implemented as features in §4.

## 2. Objectives, scope

**Objectives:** (a) trusted worker discovery inside one society; (b) price certainty before booking; (c) digitally verified gate entry; (d) one accountable job lifecycle; (e) transparent settlement for residents, workers and the society; (f) a premium "concierge" experience worthy of premium-community residents.

**In scope (prototype):** marketing website; four-role portal on one shared job board; fixed rate card; gate pass codes; status lifecycle incl. cancel/rate/emergency/photo-note; settlement computation; mobile-first app UX + PWA; GitHub Pages deployment.

**Out of scope (prototype):** real user accounts/authentication, cross-device sync, real payments (UPI/Razorpay), camera QR scanning, WhatsApp/SMS notifications, daily-maid marketplace, material procurement, insurance. Each is specified as Phase-2 work in §15 — deliberately, per the single-case-first rule: the 30-day manual pilot with one real premium society precedes backend investment.

## 3. Stakeholders & actors

| Actor | Role in system | Primary device |
|---|---|---|
| **Resident** (flat-verified owner/tenant) | Books in-flat jobs, confirms completion, rates, pays | Phone (app) |
| **Guard** (gate desk) | Verifies pass codes, logs entry/exit, sees today's expected workers | Phone/tablet at gate |
| **Worker** (society-approved plumber, electrician, carpenter, AC tech, cleaner, pest tech) | Executes jobs, records materials, views earnings | Phone (app) |
| **Society Admin** (RWA committee / facility manager) | Approves rate card & worker pool, raises common-area tickets, reviews settlement | Laptop (website/admin) |
| **Platform Ops** (BharatFlow team) | Dispatch fallback, quality, payouts, disputes | Laptop |

## 4. Functional requirements & implemented features

| ID | Requirement | Implemented behaviour |
|---|---|---|
| FR-01 | Fixed-rate booking | Service chips show the society fare before booking; quote bar is sticky on phones |
| FR-02 | Trade-based assignment | Verified worker assigned automatically (first *Available* in trade, else any verified) |
| FR-03 | Gate pass | Unique pass code per booking (`BF-xxxx`), shown to resident for gate verification |
| FR-04 | Guard verification | Code lookup → worker/flat/window shown → check-in logged; exit logging; filterable expected list |
| FR-05 | Job execution tracking | Status lifecycle with visual timeline: Booked → Assigned → Checked-in → In progress → Completed (+ Cancelled) |
| FR-06 | Completion proof | Worker completes with material cost; demo OTP issued; resident confirms to settle |
| FR-07 | Ratings | Resident rates completed jobs ★1–5; stored on the booking |
| FR-08 | Cancellation | Resident can cancel before work starts — no charge |
| FR-09 | Urgency & context | Emergency flag and photo attachment name captured at booking |
| FR-10 | Worker earnings | Per-worker payout view: commission 12% on labour only, materials exempt, weekly Friday payout note |
| FR-11 | Society tickets | Admin raises common-area jobs billed to the society (monthly statement), workers still paid weekly |
| FR-12 | Settlement | Admin settlement splits resident collections vs society payable, platform commission, worker payouts — recomputed live |
| FR-13 | Discovery & control | Admin job-board search + filters (All/Open/Completed/Society/Emergency); guard expected-list filter |
| FR-14 | Demo operations | Role switching (device-simulated multi-user), local persistence, one-tap demo reset, deep links `?view=portal&role=…` |
| FR-15 | Installable app | PWA manifest + service worker (network-first pages, cached assets), safe-area bottom tab bars |

**Non-functional requirements:** mobile-first responsiveness (≤860px app layout, desktop editorial/admin layout ≥861px); 44px touch targets; 16px inputs (no iOS zoom); WCAG-conscious contrast (palette measured — see §9); reduced-motion support; offline app shell via service worker; zero-budget hosting (GitHub Pages).

## 5. Use cases

![Use case diagram](diagrams/use-case.svg)

| UC | Use case | Primary actor | Main success scenario (abbreviated) |
|---|---|---|---|
| UC-01 | Book a service | Resident | Select service → fare shown → slot + issue (+photo/emergency) → confirm → worker assigned, pass issued |
| UC-02 | Confirm & rate | Resident | Job awaits confirmation → confirm (OTP) → job settles → rate ★1–5 |
| UC-03 | Verify gate pass | Guard | Enter code → booking shown → allow entry (check-in) / log exit |
| UC-04 | Start & complete job | Worker | Start → work → enter materials → complete (OTP issued to resident) |
| UC-05 | View earnings | Worker | Completed jobs → payout = materials + fare − 12% labour fee |
| UC-06 | Raise facility ticket | Admin | Category + location → assigned → lands on monthly society statement |
| UC-07 | Monitor & settle | Admin | Live board filters/search → settlement totals by payer |
| UC-08 | Cancel booking | Resident | Cancel while Requested/Assigned → status Cancelled, no charge |

Alternate flows: no verified worker available → booking stays *Requested* for ops dispatch; wrong pass code → guard sees explicit "entry not allowed" result; completion without resident confirmation stays *Awaiting confirmation* and unpaid in settlement.

## 6. Sequence — booking lifecycle

![Sequence diagram](diagrams/sequence.svg)

1. Resident books (service, slot, issue) — fixed fare quoted before confirm.
2. System assigns a verified worker in that trade.
3. Gate pass `BF-xxxx` is generated for the resident.
4. Worker shows the pass; Guard verifies → **Checked-in** (entry logged).
5. Admin board updates in real time (same shared state).
6. Worker starts, then completes with material cost → OTP issued.
7. Resident confirms OTP and rates → job **Completed**.
8. Settlement entry created: worker payout queued (Friday), platform fee recorded, payer = resident *or* society (facility jobs).

**Worked money example (live demo data, pass BF-2398):** base fare ₹899 + materials ₹650 = **₹1,549 total** · platform fee 12% × ₹899 = **₹108** · worker payout ₹650 + ₹899 − ₹108 = **₹1,441** — visible in the Admin settlement screenshot (§9, Fig. 3).

## 7. Domain model (class diagram)

![Class diagram](diagrams/class.svg)

| Entity | Key fields | Notes |
|---|---|---|
| Society | societyId PK, name, city, tier, premiumOnly | The tenant boundary — every record will carry `societyId` in Phase 2 |
| Flat | flatId PK, societyId FK, tower, unit, ownerName | Resident's home; booking address |
| ResidentUser | userId PK, flatId FK, name, phone, role, verifiedViaInvite | Phase-2 accounts; prototype uses typed name/flat |
| Worker | workerId PK, name, trade, rating, jobsDone, verified, availability, payoutUpi | Closed pool: only `verified` workers are assignable |
| RateCardItem | (societyId, category) PK, baseFare, materialMarkupPct, typicalTime | Society-approved fixed fares |
| Booking | bookingId PK, passCode†, societyId/flatId FK, workerId FK nullable, category, issue, slot, baseFare, materialCost, status, priority, rating, societyJob | The central aggregate; `societyJob` selects payer |
| Settlement | settlementId PK, societyId FK, period, residentTotal, societyTotal, commissionTotal, payoutTotal | Monthly roll-up per society |

† Pass codes are sequential in the prototype (`BF-2401…`); production must use unguessable expiring tokens (see §14).

**Booking status lifecycle:** `Requested → Assigned → Checked-in → In progress → Awaiting confirmation → Completed`; `Cancelled` reachable from Requested/Assigned.

## 8. System architecture

![Architecture diagram](diagrams/architecture.svg)

**Current (prototype):** React + Vite + TypeScript single-page app. Website and portal are one codebase; role views share in-memory state persisted to `localStorage` (key `bharatflow.societies.bookings.v1`). All fare/settlement rules live in a pure, unit-tested logic layer (`src/lib/bookings.ts`) with no UI dependencies — the same rules port unchanged to a server later.

**Phase 2 (specified, not yet built):** API layer (FastAPI or Cloudflare Workers) enforcing `society_id` tenancy on every query; PostgreSQL/SQLite; photo storage (R2/S3); Razorpay/UPI collection + weekly worker payouts; WhatsApp/SMS notifications; camera QR verification with expiring tokens. The frontend contract (Booking shape, status names, money formulas) is already frozen by the prototype, so the backend replaces persistence/transport only.

**Deployment today:** GitHub Pages from the `gh-pages` branch (locally built `_site`: Societies at root, Retail at `/retail/`). The Actions workflow (`.github/workflows/deploy-pages.yml`) is held locally pending the token's `workflow` scope; restoring it makes deploys automatic on push.

## 9. UI/UX — real snapshots & design system

**Design system — Brand Spec v3.0 "Imperial" (final):** Royal Porcelain `#FFFEFC` · Imperial Ivory `#F5F1E9` · Platinum `#D8D9D6` · Royal Champagne `#C7AC7B` · Obsidian `#171817`; Bodoni Moda display / Cormorant Garamond accents / Manrope UI; wordmark = ivory serif "Bharat" + italic gold "Flow" on obsidian, using the recoloured master logo (`Logo/IMPERIAL_V3/`). Gold is allocated ~10% as inlay (buttons, hairlines, numerals), never as body text on light (measured 1.94:1 — decor only). Body contrast: Graphite on Ivory 11.61:1; gold button (obsidian on champagne) 8.15:1.

**Figure 1 — Laptop website hero (desktop-home.png):** editorial serif headline, live job-board preview computed from the same booking state the portal uses.

![Desktop website hero](report-assets/desktop-home.png)

**Figure 2 — Services with fixed society fares (desktop-services.png):**

![Services and fixed fares](report-assets/desktop-services.png)

**Figure 3 — Society admin on laptop: KPIs, facility ticket, monthly settlement (desktop-admin.png):**

![Admin settlement](report-assets/desktop-admin.png)

**Figure 4 — Phone home (mobile-home.png):** condensed hero, promises strip, live preview card.

![Mobile home](report-assets/mobile-home.png)

**Figure 5 — Phone resident booking (mobile-resident-book.png):** service chips with fixed fares, sticky obsidian fare bar, bottom tab bar.

![Mobile resident booking](report-assets/mobile-resident-book.png)

**Figure 6 — Phone guard verification (mobile-guard.png):** large pass-code entry, expected-workers filter, bottom tabs.

![Mobile guard verification](report-assets/mobile-guard.png)

*Capture note:* mobile figures were captured at 500 CSS px (Edge headless minimum viewport) and scaled to 390 px wide; the ≤860 px phone layout (bottom bars, chips, card tables) is fully active at that width. A 390 px overflow found in the first capture round (topbar/eyebrow) was fixed and re-verified before this report.

## 10. How it actually performs (runtime behaviour)

- **One shared board:** because all four roles read/write the same booking state, a booking made as Resident instantly appears for Guard (expected list), Worker (my jobs) and Admin (board + settlement). On a single device this *simulates* four users; two demo devices do **not** yet sync (localStorage is per-browser) — the Phase-2 API fixes exactly this.
- **Assignment:** first *Available* verified worker in the trade; otherwise any verified worker in trade; otherwise the booking waits as *Requested*.
- **Pass codes:** next code = max existing + 1 (`BF-2401…`) — unique per society board, visible to resident, typed/scanned by guard.
- **OTP:** deterministic demo code derived from the pass number, displayed in the Worker view for the resident to confirm — a *simulation* of messaging, not a secure OTP (Phase 2: server-issued, single-use, expiring).
- **Settlement:** recomputed from completed bookings on every render — resident collections, society payable, worker payouts (materials + fare − 12% labour fee), platform commission. No stale totals.
- **Offline/install:** production service worker serves pages network-first (fresh deploys win) and caches hashed assets; the app remains usable offline after first load.
- **Performance budget (production build):** JS ≈260 KB (79 KB gzip), CSS ≈26 KB (6 KB gzip) — light enough for mid-range Android phones on 4G.

## 11. Testing & verification report

| Layer | Evidence |
|---|---|
| Unit tests (Vitest) | **7/7 pass** — fixed rate card presence; commission on labour only (materials exempt); payout+fee=total identity; verified-only assignment; pass-code uniqueness/monotonicity; seed data contains both payer types + a completed job |
| Type & production build | `tsc -b && vite build` clean (Societies base `/BharatFlow-Societies/`); Retail sibling app also 10/10 tests + clean build |
| Live deployment checks | HTTP 200 for `/`, `/retail/`, `/logo-mark.png`, `/sw.js`; Pages status `built`; title verified |
| Visual QA | Real screenshots reviewed at desktop (1440px) and phone (390px target). Found & fixed: 390px topbar/eyebrow overflow, chip wrapping, sticky-bar containment |
| Flow QA (manual) | Book → pass issued → guard verify/check-in → worker start/complete+materials → OTP confirm/rate → settlement updates; cancel path; admin facility ticket path — all exercised in-browser |

Not yet performed (Phase-2 entry criteria): Lighthouse audits, real-device testing (physical Android/iOS), load/concurrency testing, security penetration review — meaningless until a backend exists; scheduled with the pilot.

## 12. Deployment & release record

| Date (2026) | Release |
|---|---|
| 23 Dec | Prototype built (website + 4-role portal), Imperial v3 brand, recoloured logo |
| 23 Dec | Max-richness finish (light navbar, metallic CTAs, committees/FAQ/CTA) |
| 23 Dec | Phone-first upgrade (bottom tabs, chips, timeline, cancel/rate, filters, PWA) — commit `0e2bc62` |
| 23 Dec | GitHub repo **Manoj5415/BharatFlow-Societies** published; Pages live (`gh-pages` branch); problem/solution PDF published |

## 13. Risks & limitations (honest register)

| Risk / limitation | Severity | Mitigation in plan |
|---|---|---|
| No backend: single-device state, no real accounts/payments | High (by design — prototype) | Phase-2 API + tenancy before any pilot handles real money |
| Demo OTP & sequential pass codes are guessable | High if shipped as-is | Server-issued expiring OTP; signed QR tokens |
| Worker supply/quality in a real society is unproven | High | Manual pilot with 8–12 workers, standby roster, ratings enforcement |
| Society adoption cycle (committee/facility manager) is slow | Medium | Facility-management companies as multi-society channel after first proof |
| Liability (damage/theft/injury) undefined | Medium | Verification checklist, job photo trail, insurance partner evaluation in pilot |
| Sample data may be mistaken for results | Medium | Every screen labels demo/sample data; marketing copy avoids outcome claims |

## 14. What should be added next (enhancement roadmap)

**P0 — Pilot readiness (before touching real users):** backend API + database with `society_id` isolation · flat-verified resident login (society invite) · worker onboarding records (ID, trade test, society approval) · server-issued OTP + signed, expiring QR passes · photo upload storage · Razorpay/UPI payment collection + weekly payout ledger · WhatsApp/SMS job notifications · audit log (who did what, when).

**P1 — Pilot depth:** camera QR scanning at gate (offline-tolerant) · emergency-job SLA (e.g. 60-min response in premium tier) · warranty re-visit workflow · AMC schedules (AC/pest/pump reminders before breakdown) · society committee monthly report (PDF) · Telugu language toggle for workers/residents · multi-tower/multi-society facility-company rollup.

**P2 — Expansion:** daily-maid attendance model (for already-hired maids first — attendance + salary ledger, not marketplace) · material catalogue with MRP verification · insurance partnerships · ratings-based worker tiers (Gold Partner badges) · mid-segment society pricing tier · Retail-vertical convergence (same tenancy engine for shops).

## 15. Pilot plan & success gates (next milestone)

**Setup (week 1):** one premium society (200+ flats, Hyderabad) · facility-manager champion · signed rate card · 8–12 verified workers · manual concierge behind the app.
**Run (30 days):** daily ops review by admin; weekly committee summary.
**Gates to proceed:** ≥15 completed bookings/week by week 4 · guard entry time ≤ register baseline · no-show rate <10% · resident rating ≥4.3 · 100% payouts on Fridays · facility-desk service calls measurably down. **Kill/pivot criteria:** committee withdraws, workers won't stay at fixed rates, or residents keep bypassing the system — each triggers a documented pivot review, not silent scope creep.

## Appendix A — Links & quick demo
- Live: https://manoj5415.github.io/BharatFlow-Societies/ · Local: http://localhost:5183
- Deep links: `?view=portal&role=resident|guard|worker|admin`
- 3-minute demo: Website fares → Resident books a leak → Guard verifies `BF-xxxx` → Worker completes with materials → Resident confirms OTP → Admin settlement updates; raise a pump-room ticket to show monthly invoicing.

## Appendix B — Repository map
```
BHARATFLOW/
├── societies/            # BharatFlow Societies app (this report's subject)
│   ├── src/lib/bookings.ts   # fare/commission/assignment logic (unit-tested)
│   ├── src/App.tsx           # website + 4-role portal UI
│   └── public/sw.js          # PWA service worker
├── web/                  # BharatFlow Retail app (vertical #2, live at /retail/)
├── Logo/IMPERIAL_V3/     # recoloured master logo set (Brand Spec v3.0)
└── docs/                 # this report, BRAND.md, SOCIETY_SERVICES.md,
                          # AGENT_BRIEF_SOCIETIES.md, diagrams/, report-assets/
```

*End of report — BharatFlow Societies Prototype v0.2, 23 December 2026.*
