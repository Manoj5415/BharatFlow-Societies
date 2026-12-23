# BharatFlow — Product Requirements (PRD)

**Working name:** BharatFlow (Retail Intelligence). Trademark/domain availability: **not yet checked** — do before any public launch spend.

## Promise
Help independent Indian retailers make better purchasing, inventory and sales decisions — without an enterprise retail system, and without abandoning their existing billing software.

## First customer (narrow on purpose)
Independent **clothing and footwear** shops (owner-operated, 1 shop). Sizes/colours/variants and exchanges make dead-stock pain visible and measurable there. Other categories (kirana, electronics, general) are expansion hypotheses, not V1 targets.

## Core job (V1)
Answer, from a shop's own stock/sales data:
1. Which products/variants are making money?
2. Which have not sold in 30–90 days, and how much money (at cost) is stuck in them?
3. Which sizes/colours sell fastest vs. sit unsold?
4. What should I reorder next week, how much, and why?
5. Which variants earn thin/negative margin at current prices?

## Positioning decision
**Intelligence layer, not another billing app.** Import spreadsheets/exports from Vyapar, myBillBook, Zoho POS, GoFrugal, Marg, Tally etc. Do NOT compete on invoice generation, GST returns, basic product entry, generic AI chat — incumbents own those.

## V1 scope (prototype → pilot)
| Module | Prototype (built) | Pilot/MVP adds |
|---|---|---|
| Catalogue | Variant list (product+size+colour) | Photos, barcode |
| CSV import | BharatFlow template, forgiving headers, errors shown | Mapped importers for Vyapar/myBillBook exports, import preview/dedupe |
| Dashboard | Inventory value, dead stock, low stock, reorder count, 30d sales, margin | Daily summary, trends over time |
| Intelligence | Dead stock, size/colour stats, reorder rule, thin-margin flags — all explainable | Customer retention, discount suggestions with guardrails |
| Reports | CSV export (dead stock + reorder) | PDF reports, WhatsApp-shareable summary |
| Access | Local-only demo (no account, data on device) | Auth, business tenancy, roles (see ARCHITECTURE) |

## Explicitly NOT V1
Full GST accounting/e-invoicing, POS billing, native Android/iOS apps, UPI collection, WhatsApp API automation, supplier marketplace, ML forecasting, multi-country tax.

## India-specific
₹ (INR, en-IN formatting) everywhere · English first, Telugu/Hindi after pilot · mobile-first, lightweight on poor networks · record payment *method* only, never collect money/PINs in V1 · BharatFlow must never claim to be a GST-compliant invoicing product.

## Pricing hypothesis (TEST, don't lock)
Free (50 products) · Starter ₹299/mo (500 products, CSV, basic alerts) · Growth ₹699/mo (full intelligence) · Business ₹1,499/mo (staff, multi-location). Zoho POS Standard at ₹649/location/mo is the serious price anchor.

## Success = validation gates, not features shipped
20+ interviews → 10+ owners naming the same expensive problem → 5 pilots → 3+ paying after pilot. See VALIDATION.md. If gates fail, pivot before building backend.
