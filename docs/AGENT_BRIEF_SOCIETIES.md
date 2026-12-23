# AGENT BRIEF — BharatFlow Societies (paste-ready)

> **For the receiving agent:** You are receiving a founder's product brief. Respond with: (1) a prioritised feature expansion (P0 must-have for pilot, P1 next, P2 later) with user stories per actor, (2) edge cases & failure modes we missed, (3) pricing experiments and benchmarks to test, (4) a lean tech architecture for a solo student team at ₹0 budget, (5) a 30-day single-society pilot checklist with measurable gates. Be honest and specific — flag where this idea can fail. Do not inflate scope.

---

## 1. One-line pitch
**BharatFlow Societies is a verified, fixed-rate home & facility services ecosystem built *inside* gated communities — residents book society-approved plumbers, electricians, cleaners and repair workers; guards verify entry digitally; the society settles cleanly every month.**

## 2. 30-second spoken pitch
"In high-rise apartments, finding a trustworthy plumber or cleaner means hunting, bargaining, and explaining yourself to a guard with a paper register. BharatFlow Societies flips it: the society itself approves a pool of verified workers and a fixed rate card. Residents book from a beautiful, hotel-like app; the guard scans a pass instead of writing a register; the worker is paid weekly, the society gets one clean monthly statement. We sell once to the society — and reach every flat inside it."

## 3. Problem (real scenes)
- Resident has a leak on Sunday night: no known plumber available, outside workers may be refused or delayed at the gate, price is negotiated at the door.
- Facility manager's desk is flooded with complaints, follow-ups, and "my plumber came yesterday" disputes — all on calls and registers.
- Guards maintain paper visitor registers; unverified workers wander to flats; no audit trail of who entered a home.
- Workers (plumbers/electricians/maids/cleaners) depend on word-of-mouth and cash, with no reputation record, delayed payments, and gate-entry friction daily.
- Societies have no transparent rate card, so residents feel overcharged and committees face constant complaints.

## 4. Target customer (locked decision)
**Premium-only gated societies to start** — large high-rise communities (200+ flats, RWA/facility-manager led) in premium Hyderabad micro-markets (Kokapet, Financial District, Gachibowli, Narsingi, Kompally belts). Rationale: premium residents expect concierge-grade services, committees compete on amenities, and society subscription willingness is highest there. **Expand to all high-rise segments after pilot proof.** Buyer = society (RWA committee / facility management company). Users = residents, guards, workers, admins.

## 5. Actors & permissions
| Actor | Can do |
|---|---|
| Resident (owner/tenant, flat-verified via society invite) | Book in-flat jobs, see fixed quote, track worker, confirm completion (OTP), pay, rate |
| Society Admin (RWA / facility manager) | Approve rate card & worker pool, view all tickets, handle escalations, approve monthly settlement |
| Guard | Scan booking pass (QR/code), log entry/exit, see today's expected workers only |
| Worker (plumber, electrician, carpenter, AC tech, cleaner, pest tech) | Accept assigned jobs, check in/out, upload before/after + material bill, close job, see weekly payout |
| Platform Ops (us) | Dispatch fallback, quality checks, dispute handling, payouts |

## 6. Core journeys
1. **Resident booking:** choose service → describe issue (+photos) → pick slot → see **society fixed quote before confirming** → booking created, worker assigned → pass code generated.
2. **Gate entry:** guard scans pass → worker/flat/window verified → entry logged. Exit scan + resident OTP close the loop.
3. **Job execution:** worker attends in window → before photo → work → material bill photo (MRP + disclosed markup) → resident OTP confirms → rated.
4. **Common-area job:** facility team raises ticket (pump/motor/STP/common plumbing) → same flow, **society pays** on monthly invoice.
5. **Settlement:** residents pay per job via UPI (clubbing into maintenance bill = phase 2 option); society receives one monthly statement for all common-area jobs; platform pays workers weekly; platform keeps commission on labour only (never materials).

## 7. Services (V1) & fares (hypotheses to validate per society)
Plumbing/leaks, electrical, carpentry, AC & appliance service, deep cleaning, pest control. **Daily-maid marketplace is phase 2** (regular maids are relationship-based; start with bookable episodic services). Fares are a **society-approved rate card** (visit + standard labour; materials at MRP + disclosed markup) — numbers are set with each society during pilot, shown before every booking, no haggling.

## 8. Business model (to test)
- Society subscription/AMC (anchor revenue; test hypothesis ₹15–40/flat/month by segment)
- Commission on bookings (test 10–15%, on labour/base fare only)
- Later: facility-management companies (one contract → many societies), common-area AMC contracts

## 9. Brand & experience (locked — luxury)
**Feeling:** residents must *feel premium* — "rich enough to have this technology." Think private hotel concierge, not a gig app.
- **Palette v2.0 "Noir & Gold":** Obsidian `#0E0E11` · Champagne Gold `#C9A227` · Light Champagne `#E5C76B` · Ivory `#F7F3EC` · Deep Emerald `#14453D` · Charcoal `#1C1C1E` · Burgundy `#8B2432` (danger) · Dark Bronze `#8C6A1D` (warning). Usage ≈60% ivory · 25% obsidian · 10% gold · 5% emerald. Gold text only on obsidian; emerald paired with ivory text. Full spec: `docs/BRAND.md`.
- **Wordmark:** serif "Bharat" in ivory + italic serif gold "Flow" on obsidian.
- **Type:** serif display headings (Georgia → Playfair later), clean sans body, uppercase letterspaced labels, generous space.
- **Language:** **English-first**, concierge tone, simple/respectful; Telugu touches for workers/residents in phase 2.
- **Experience moments:** uniformed badged workers, punctual slots, itemised hotel-folio-style bill, polite confirmations, weekly worker payouts (dignity).

## 10. MVP & pilot sequencing (locked approach)
- **Phase 0 — Manual pilot (no app):** ONE premium society, free 30 days. Signed rate card, 8–12 verified workers, bookings via simple web form/WhatsApp, pass code image, spreadsheet ledger, weekly payouts. Gates: bookings/week, gate time saved vs register, no-show rate, resident rating, payout timeliness, facility-desk calls reduced.
- **Phase 1 — PWA prototype:** resident/guard/worker/admin views on one shared job flow (React+Vite+TS; demo data clearly labelled). Build only what the pilot proved.
- **Phase 2 — Backend:** multi-tenancy with `society_id` on every record, society-invite resident verification, Razorpay/UPI payments, WhatsApp/SMS notifications, guard QR scanning with expiring tokens.
- **Explicit non-goals V1:** daily-maid marketplace, material e-commerce, multi-city launch, native apps, lending/payments custody beyond collection, competing frontally with MyGate/ADDA (integrate later if useful).

## 11. Competition (honest)
Urban Company (individual homes, dynamic pricing, no society-gate integration) · MyGate/ADDA/NoBrokerHood (society ERP/visitor/billing incumbents — own society relationship, not worker supply/ops) · Status quo (guard register + facility manager's phone + worker visiting cards — the real competitor).

## 12. Risks to attack in your response
Worker no-shows destroying trust · society sales-cycle/committee politics · payment delays if society settles late · liability (damage/theft/injury) and verification standards · low per-flat job frequency (needs common-area AMC + cleaning/pest/AC volume) · mid-segment price sensitivity (premium-only start mitigates) · support load on a solo student team.

## 13. Open questions for the receiving agent to research/propose
1. Feature ideas beyond booking: AMC reminders, appliance service schedules, society asset maintenance calendars, rental-tenant access rules, worker training/certification, emergency-job SLA, dispute/redo policy, society survey/feedback loops?
2. What do premium societies in Hyderabad already pay facility/software vendors? Price benchmarks to test?
3. Worker acquisition & retention playbook in one locality (where do society plumbers/electricians actually come from)?
4. Guard UX: scan speed, offline mode, fake-pass prevention?
5. Maid segment: what model (if any) respects existing relationships — attendance tracking for already-hired maids vs marketplace?
6. Insurance/verification partners or checklists feasible at ₹0?
7. Which single feature would make a facility manager say yes in the first meeting?

**Founder constraints:** ₹0 initial budget, solo B.Tech student builder (Hyderabad), existing skills in React/TS + video content; learning-by-building; validation with ONE real society before scale. Master brand BharatFlow also has a paused retail vertical (inventory intelligence for shops) — Societies is the current spearhead; shared platform DNA (tenancy, fixed rates, settlement ledger) is reused, not duplicated.
