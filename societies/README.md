# BharatFlow Societies — Prototype (live demo)

Verified, fixed-rate home & facility services inside premium gated communities.
**Brand Spec v3.0 "Imperial"**: Royal Porcelain `#FFFEFC` · Imperial Ivory `#F5F1E9` · Platinum `#D8D9D6` · Royal Champagne `#C7AC7B` · Obsidian `#171817` — Bodoni Moda display / Cormorant Garamond / Manrope UI. Logo = previous BharatFlow mark recoloured into the Imperial palette (`../Logo/IMPERIAL_V3/`).

## Run
```bash
npm install
npm run dev    # http://localhost:5183 (use -- --port 5183 --host 0.0.0.0 if needed)
npm test       # fare/commission/assignment/pass-code logic (vitest)
npm run build
```

## What's in it
- **Website:** light imperial hero + live job-board preview, services with fixed society fares, dark "At the Gate" feature section, how-it-works, society pilot pricing (test prices)
- **Portal (one shared job flow, 4 roles — switch at the top):**
  - *Resident:* book plumbing/electrical/carpentry/AC/cleaning/pest at the fixed rate, gate pass code, confirm with OTP
  - *Guard:* verify pass codes (try `BF-2401`), check-in, expected-worker list, exit log
  - *Worker:* my jobs, start/complete with material cost, earnings + Friday payout view (12% commission on labour only)
  - *Admin:* KPIs, common-area tickets (society pays), monthly settlement (resident collections vs society payable vs payouts), live job board, verified worker pool
- Data persists in browser localStorage (Reset button restores seeds). Sample society "Lakeview Heights" is invented demo data — **pilot with one real premium society before treating any number as real.**

## Demo script (≈3 min, for a facility manager)
1. Website → services & fixed fares ("your committee approves these rates").
2. Portal → Resident: book a leak → pass code BF-xxxx appears.
3. Guard: enter that code → check in. Worker: start → complete with materials ₹ → OTP shown.
4. Resident: confirm. Admin: settlement updates — society payable, payouts, commission. Raise a common-area pump ticket to show the monthly-invoice flow.
