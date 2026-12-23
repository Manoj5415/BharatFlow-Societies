# BharatFlow — Architecture & Stack Decision

## Decision log

### D1 (23 Dec 2026): Prototype = local-first React+Vite+TS PWA-style web app. Backend deferred until validation gate.
The original blueprint proposed React+Vite+TS + Cloudflare Workers + D1 + R2 from day 1.
**Adjustment (mentor call):** that stack is sound *at scale*, but starting there means hand-building auth, tenancy and Workers/D1 plumbing before a single shop owner has been interviewed — on a ₹0 budget, solo, alongside B.Tech. Manoj has already shipped React + FastAPI + SQLite once (FindIt AI, live demo). Familiar, locally debuggable beats fashionable-but-new while validating.

**Prototype (built):**
- One codebase serves **website + app**: Vite + React + TypeScript, responsive/mobile-first, manifest for "add to home screen". No native app in V1 (Play Store cost + second codebase with zero validated demand).
- `web/src/engine/` — pure TypeScript inventory engine (dead stock, reorder, size/colour, margin, CSV parse). **Framework-agnostic and unit-tested** — this is the asset that ports to any backend later. Rules are explainable by design; no ML in V1.
- Data lives in `localStorage` for the demo. Zero login, zero server, works offline-ish on a shop's phone. Exports are CSV downloads.

**Backend decision is deferred to the validation gate** (after 5 pilots), with two candidate paths:
| Path | Choose if | Cost profile |
|---|---|---|
| FastAPI + SQLite/Postgres (Render free → paid) | Speed of shipping, Python comfort, already-proven deploy path | Free tier sleeps; paid ~$7/mo class |
| Cloudflare Workers + D1 + R2 | Many tenants, global edge, minimal ops, TS everywhere | Generous free tiers; check quotas before commercial launch |

Either way: the TS engine's rules get re-implemented server-side OR kept client-side over API-served records. Decide with pilot data (record counts, update frequency), not preference.

### D2: Monorepo-lite now, packages later
Blueprint proposed `apps/web + apps/api + packages/*`. For a solo prototype that is ceremony without benefit. Current: `web/` app with `engine/` as the future `packages/inventory-engine`. Split only when a second consumer (API/mobile) actually exists.

## Security requirements (from pilot/MVP onward)
- Every business-owned record carries `business_id`; server-side authorization on every query. One shop must never see another's data.
- Strong auth (hashed passwords / OAuth), RBAC (owner vs staff), rate limiting.
- Audit log for inventory changes; export + full delete for a business.
- Backups, encrypted transport, secrets in env only. Never store UPI PINs/card data.
- DPDP Act (India) obligations (consent, purpose, retention, grievance) — get the applicable dates/obligations checked before handling real customer PII at scale. Prototype handles **no** real customer data; interviews use sample/anonymised sheets with permission.

## Repo layout (current)
```
BHARATFLOW/
├── Logo/            # supplied brand kit — legacy teal/orange art; UI colours follow docs/BRAND.md v1.0
├── docs/            # PRD, ARCHITECTURE, DATABASE, ROADMAP, VALIDATION
└── web/             # Vite+React+TS website + shop app (PWA-style)
    ├── public/      # logo-mark.png, manifest.webmanifest
    └── src/
        ├── engine/  # types.ts, inventory.ts (rules), csv.ts, sampleData.ts, tests
        ├── App.tsx  # website + shop app UI
        └── index.css
```
