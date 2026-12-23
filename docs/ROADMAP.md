# BharatFlow — Execution Roadmap (180 days, gate-driven)

Rule: **a phase ends only when its gate passes.** Extend the phase if validation/reliability is insufficient — do not advance on compliments.

| Phase | Days | Work | Gate to proceed |
|---|---|---|---|
| 0. Prototype (done Day 1) | Week 1 | Website + shop-app demo, inventory engine + tests, CSV import/export, brand spec v1.0 | Demo runs offline on a phone; tests green |
| 1. Discovery | 1–15 | Interview 30 clothing/footwear shops (Guntur first, then Vijayawada/Tenali/Hyderabad); collect anonymised sample sheets; log every interview in VALIDATION.md | 20+ completed interviews |
| 2. Problem lock | ~15 | Analyse interviews; name the ONE most expensive recurring problem; check Vyapar/myBillBook exports owners actually have | 10+ owners describe the same important problem |
| 3. Pilot build | 16–45 | Backend decision (see ARCHITECTURE D1); auth + business tenancy; real CSV mapping for the export format owners use; reports | 5 shops agree to pilot with their own data |
| 4. Pilot run | 46–90 | Assisted onboarding, weekly feedback, fix import/engine errors, measure time/money saved per shop | 3+ shops say they'd pay ₹299–699/mo after real use |
| 5. Commercial MVP | 91–120 | Subscriptions (Razorpay), usage limits, docs/support, backups, DPDP basics | First paying shops |
| 6. Growth | 121–180 | 25–50 paying businesses (stretch), second category only if first works, Telugu UI, retention/ARPU/CAC/churn tracked from day one of revenue | Retention data, not vanity metrics |

## Parallel tracks (don't serialise learning and building)
- **Interviews run while the prototype improves** — bring the demo, watch owners use it, note where they get confused. Their confusion is the backlog.
- Every week: update VALIDATION.md counts, PROFILE.md progress, and this roadmap's gate status.

## Explicit non-goals until gates pass
Native apps, POS billing, GST compliance claims, WhatsApp automation, supplier marketplace, ML forecasting, paid ads, domain purchase.
