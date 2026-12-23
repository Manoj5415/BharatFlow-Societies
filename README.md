# BharatFlow

**Retail inventory intelligence for independent Indian clothing & footwear shops.**
Not another billing app — an intelligence layer over the billing software a shop already uses: dead-stock value, size/colour intelligence, explainable reorder suggestions, margin checks, daily summary.

Brand & UI colours: **Spec v3.0 "Imperial" (FINAL)** in [`docs/BRAND.md`](docs/BRAND.md) — Royal Porcelain `#FFFEFC` · Imperial Ivory `#F5F1E9` · Platinum `#D8D9D6` · Royal Champagne `#C7AC7B` · Obsidian `#171817`; Bodoni Moda / Cormorant Garamond / Manrope. Logo recoloured into Imperial v3: [`Logo/IMPERIAL_V3/`](Logo/IMPERIAL_V3/).

## 🌐 Live links (GitHub Pages, deployed 23 Dec 2026)
- **BharatFlow Societies:** https://manoj5415.github.io/BharatFlow-Societies/
- **BharatFlow Retail:** https://manoj5415.github.io/BharatFlow-Societies/retail/
- Repo: https://github.com/Manoj5415/BharatFlow-Societies (site served from `gh-pages` branch; Actions workflow file held locally pending `workflow` token scope — see `.github/workflows/deploy-pages.yml` on disk)

## Status (23 Dec 2026): working prototypes, validation phase
- ✅ **BharatFlow Societies (current spearhead)** — `societies/` Vite/React/TS app, live at `http://localhost:5183`: Imperial luxury website + 4-role portal (Resident booking → Guard pass verification → Worker job/payout → Admin settlement incl. common-area tickets). Tests 7/7, build clean. Next: one real premium-society pilot (see `docs/SOCIETY_SERVICES.md`, brief for other agents in `docs/AGENT_BRIEF_SOCIETIES.md`).
- ✅ Retail website (landing, problem, features, test pricing) + shop-app demo in one Vite/React/TS codebase, mobile-first, installable-PWA manifest (paused as vertical #2 — see `docs/REAL_CASE.md`)
- ✅ Pure-TS inventory engine with unit tests: dead stock (configurable 30/45/60/90-day threshold), size/colour sell-through, reorder rule (<21 days cover → top up to ~30 days demand, with reasons), thin-margin flags, ₹ en-IN formatting
- ✅ CSV import (BharatFlow template, forgiving headers, row errors), CSV report export, sample Guntur clothing/footwear shop data
- ✅ All demo data stays on-device (localStorage) — no account, no server, nothing uploaded
- ⏳ 20+ shop interviews (tracker: `docs/VALIDATION.md`) — backend/auth only after the validation gate (see `docs/ROADMAP.md`, `docs/ARCHITECTURE.md` D1)

## Run it
```bash
cd societies   # BharatFlow Societies (spearhead)
npm run dev    # http://localhost:5183 — website + 4-role portal demo
npm test       # fare/commission/pass-code tests (vitest)

cd ../web      # BharatFlow Retail (vertical #2, paused)
npm run dev    # website + shop-app demo
npm test       # inventory engine + CSV tests (vitest)
npm run build  # production build
```

## Demo flow (60 seconds, on a phone)
1. **Website** tab → see the pitch, features, test pricing (₹0 / ₹299 / ₹699 / ₹1,499).
2. **Shop app demo** → sample shop KPIs: inventory value, dead stock stuck, low stock, reorders.
3. Change the dead-stock threshold — watch stuck money move. Open **Reorder** for reasoned suggestions.
4. **Import CSV** → download the template, fill it from a stock register, upload it, see *your* numbers.

## Docs
[`PRD`](docs/PRD.md) · [`BRAND v1.0`](docs/BRAND.md) · [`ARCHITECTURE`](docs/ARCHITECTURE.md) · [`DATABASE`](docs/DATABASE.md) · [`ROADMAP`](docs/ROADMAP.md) · [`VALIDATION`](docs/VALIDATION.md)

## Honest boundaries
Prototype only: not GST/billing software, no real customer data handled, invented sample data clearly labelled. Competitors (Vyapar, myBillBook, Zoho POS ₹649/location/mo, GoFrugal, Marg) own billing/GST — BharatFlow wins, if at all, on inventory decisions for one niche. Trademark/domain availability unchecked.
