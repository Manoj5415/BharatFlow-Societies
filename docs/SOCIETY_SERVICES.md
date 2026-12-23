# BharatFlow Societies (proposed master-brand extension) — Gated Community Service Ecosystem

> Naming (23 Dec 2026): Manoj proposed simply **BharatFlow** for this concept. Adopted as master brand with mandatory descriptor — public-facing name: **BharatFlow Societies**. "SocietyWorks" was the earlier working title. Trademark/domain checks pending (see `BRAND.md` → Naming architecture).

**Date:** 23 Dec 2026 · **Origin:** Manoj's idea — high-rise/gated communities struggle to find mechanics, plumbers, maids, cleaners. Design a website/app where only that apartment community's residents log in, book services (maid, cleaning, plumbing, mechanical/repair), fares are pre-decided/transparent, and payments flow through the community/head.

**Status:** Concept for discussion + single-society pilot. Not yet validated. Working title only.

## The reframe (why this is bigger than a booking app)
Urban Company sells to individual homes and fights for discovery house-by-house. This concept sells **once to a society** (RWA/facility manager) and distributes to every flat inside. The moat is the closed ecosystem: verified workers, gate audit trail, fixed rate card, consolidated settlement.

## Problems & how BharatFlow Societies solves them (locked teaching map, 23 Dec 2026)
Core problem: inside premium gated communities, home/facility services run on phone calls, guard registers, visiting cards and cash bargaining. Everyone loses time, money or trust.

| # | Problem (who feels it) | Old way | BharatFlow Societies solution | Result |
|---|---|---|---|---|
| 1 | Can't find a trusted plumber/electrician/cleaner quickly (Resident) | Ask guard/neighbours, Google, wait days | Book from society-approved verified pool inside the app, pick slot, worker assigned by trade | Right worker in minutes, known before arrival |
| 2 | Price fear & door-step bargaining (Resident) | "Kitna lagega?" after work is done; hidden material costs | Society-signed fixed rate card quoted **before** confirmation; materials MRP + disclosed markup with photo bill | Price known upfront; no awkward negotiation |
| 3 | Worker delayed/refused at gate (Resident + Worker) | Paper register, guard calls flat to confirm, queues | Per-booking gate pass code; guard verifies in seconds, entry/exit logged | Smooth entry, full audit trail |
| 4 | Facility desk drowned in complaint calls (Facility manager/RWA) | Phone-tag, no ticket history, follow-up forgotten | Live job board: every resident + common-area job tracked to completion, overdue visible | Desk load drops; nothing falls through cracks |
| 5 | Common-area repairs untracked & billed opaquely (Society) | Contractor cash bills, committee disputes every month | Facility tickets raised in-app; one monthly society statement separates resident vs society-payable work | Clean monthly settlement the committee can defend |
| 6 | Unverified strangers reaching flats (Security) | Register names nobody re-checks; vague purposes | Only society-approved workers are bookable; guard sees today's expected list only | Security knows exactly who is inside, for which flat, till when |
| 7 | Poor work, no accountability (Resident + Society) | Worker disappears; no record, no redo path | OTP-confirmed completion, before/after + material photos, per-job rating; bad performers exit the pool | Quality becomes visible and enforceable |
| 8 | Workers depend on word-of-mouth, irregular income, late cash (Worker) | Tea-stall referrals, cash collection fights, gate humiliation | Steady society job flow, respectful digital entry, **weekly Friday payout** (commission on labour only), portable rating reputation | Dignified, predictable earnings — best workers stay |
| 9 | Money leakage in cash economy (Society + Resident) | Inflated material bills, duplicate common-area billing, no trail | Digital fare + material actuals on every job; platform fee transparent; resident-pay vs society-pay always separated | Every rupee traceable to a job, flat and worker |
| 10 | Absent owners / tenants can't coordinate repairs (Owner/Tenant) | Calls to caretakers/guards, repeated explanations | Flat-verified login + full job history per flat (photo bills, ratings) accessible anytime | Repair runs itself while owner travels |

**What it does NOT solve yet (honest limits):** it organises existing worker supply — it doesn't create skilled workers; emergency 24×7 availability, daily-maid trust, insurance/liability cover, material logistics, and real backend accounts/payments (Razorpay, camera QR scan, WhatsApp notifications) are the advanced upgrade road ahead. Pilot success is measured, not assumed: bookings/week, gate time vs register, no-show rate, resident rating, payout timeliness, facility-desk calls reduced.

## Actors
- **Resident** — verified by flat/unit (society invite code), books in-flat jobs
- **Society admin** (RWA committee / facility manager) — approves rate card, worker pool, sees all tickets & monthly settlement
- **Security guard** — scans booking QR pass for entry/exit; no paper register for booked workers
- **Service provider** (plumber, electrician, carpenter, AC tech, cleaner, maid agencies) — onboarded with ID, skill check, society approval; earnings dashboard
- **Platform ops** (Manoj/team) — dispatch, quality, payouts, dispute handling

## Two job types (keep separate — money flows differ)
| | In-flat jobs | Common-area facility jobs |
|---|---|---|
| Examples | Leaking tap, AC service, deep cleaning, appliance repair | Motor/pump repair, STP, lift AMC support, common plumbing, generator/bore works |
| Who pays | Resident | Society |
| Payment | UPI in-app on completion **or** clubbed in society maintenance bill if society agrees | Single monthly invoice to society |
| Frequency | Occasional per flat | Continuous contracts — the recurring anchor |

## Fare & payment design (refining "fares decided later / payments via community head")
- **Society-approved rate card** signed in committee/facility agreement: visit fee, standard labour rates per job type, material at MRP + disclosed markup (e.g. 10%). No haggling, no surprise quotes — quote shown before confirmation.
- **User's "head pays" model — adopt with one correction:** common-area jobs settle monthly society → platform (clean, one invoice). In-flat jobs should *not* wait for society-head approval (delays kill worker payouts and trust); resident pays UPI in-app at job close, worker paid weekly by platform. Optional: club in-flat charges into the monthly maintenance bill for societies that want zero resident-side payments — phase 2, once trust exists.
- Platform earns: **society subscription/AMC (anchor, predictable)** + commission on bookings (hypothesis 10–15%). Test numbers only: 500 flats × ₹25/flat/mo = ₹12,500/mo subscription per society before commission.

## Core flows
**Resident booking:** category → problem photos/description → slot → fixed quote → confirm → assigned verified worker → QR pass generated.
**At gate:** guard scans QR (booking ID, worker, window) → entry logged; exit scan + resident OTP/job-close confirmation.
**Worker:** receives job, attends in window, uploads before/after + material bill photos, closes with resident OTP, rated per job.
**Admin:** live ticket board (open/overdue), worker attendance, blacklists, monthly settlement report (resident jobs + facility jobs separately), complaint escalation.

## MVP — manual first, app second (single-society rule)
Do NOT build a full app before one society agrees. Pilot sequence:
1. One gated community (500+ flats) via facility manager champion. Free 30-day pilot.
2. Manual backend: rate card PDF signed by society, 8–12 verified workers (plumber/electrician/carpenter/cleaning), bookings via simple web form/WhatsApp intake, QR pass as a shareable image/code, Google-Sheet ledger.
3. Measure 30 days: bookings/week, entry time vs register, no-show rate, resident rating, payout timeliness, facility-desk calls reduced.
4. Only then build the PWA (resident + guard + admin views) on this proven flow. Tech: same React/TS PWA pattern; multi-tenancy key = `society_id` on every record (same lesson as BharatFlow's `business_id`).

**V1 services:** plumbing, electrical, carpentry, AC/appliance repair, deep cleaning, pest control. **Exclude daily-maid marketplace from v1** (regular maids are relationship-based, entry already habitual; deep-clean/one-time formats fit booking). Add regular-maid attendance only if the pilot society demands it.

## Why societies buy / why residents use it / why workers join
- **Society:** security audit trail, fewer complaint-desk calls, stop duplicate/unverified vendors wandering in, transparent rates end resident overcharge complaints, one monthly invoice.
- **Resident:** trusted worker at fixed price, no searching/guarding entry hassle, job record + warranty re-visit.
- **Worker:** steady society jobs, weekly digital payout (no cash kalti), ratings build a portable reputation, gate entry without register fights.

## Competition — honest map
- **Urban Company:** individual-home model, dynamic pricing, no society gate integration. We win inside walls; they win standalone homes.
- **MyGate / ADDA / NoBrokerHood:** society ERP/visitor/billing incumbents. They own the society relationship but not worker supply/ops. Strategy: differentiate on *service operations*, consider integration/partnership later instead of frontal competition.
- **Status quo:** guard register + facility manager's phone + local worker's visiting card. The real competitor.

## Risks (stated plainly)
1. **Sales cycle:** RWA elections, committee approvals, facility-manager gatekeeping — slow. Sell to facility-management companies managing many societies once one pilot proves value.
2. **Worker supply & no-shows:** one missed emergency destroys trust. Need standby roster, slot discipline, penalties.
3. **Liability:** damage/theft/injury inside flats — ID verification, society approval, insurance thinking from day 1.
4. **Head-payment delays:** if society settles late, workers starve and churn — platform float + weekly payouts are non-negotiable design.
5. **Low per-flat frequency:** plumbing is 2–4×/year/flat. Revenue needs common-area AMC + cleaning/pest/AC seasonality across many flats.

## Scope verdict vs BharatFlow
Bigger money scope (society contracts + every job's GMV + recurring AMC), clearer daily pain at the gate, and Hyderabad is India's densest gated-community market. Heavier ops than pure SaaS. Fits a student team only as **one-society manual pilot first** — the ecosystem claim ("changes it to high-tech") is earned at the gate scan and the monthly settlement, not in a feature list.
