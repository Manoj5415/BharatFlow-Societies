# BharatFlow — Database Design (pilot/MVP phase)

Status: **design only.** The prototype stores records in browser localStorage. This schema is the contract for the backend phase — design it now so tenancy is never bolted on later.

## Principle
Every business-owned table has `business_id NOT NULL`. All queries are scoped by it server-side. This single rule prevents cross-shop data leaks.

## Core tables
| Table | Key fields | Notes |
|---|---|---|
| `users` | id, email, password_hash/oauth id, name, phone | Auth identities |
| `businesses` | id, name, category (clothing/footwear/...), city, gstin (optional, for profile only) | One row = one shop location |
| `business_members` | business_id, user_id, role (owner/staff/accountant) | RBAC join table |
| `products` | id, business_id, name, category, brand, default cost/selling price | Parent of variants |
| `product_variants` | id, business_id, product_id, sku, size, colour, barcode | The reorderable unit |
| `inventory_snapshots` | id, business_id, variant_id, qty_on_hand, cost_price, captured_at, source (import/manual) | Point-in-time stock; imports create snapshots |
| `sales` | id, business_id, sold_at, total, payment_method (cash/upi/card/credit — record only), external_invoice_ref | Header; statutory invoice stays in owner's billing app |
| `sale_items` | id, business_id, sale_id, variant_id, qty, unit_price, cost_price_at_sale | Enables true margin + velocity |
| `suppliers` | id, business_id, name, phone, lead_time_days | For reorder lead-time later |
| `purchase_orders` | id, business_id, supplier_id, status, ordered_at | Phase 2 |
| `stock_movements` | id, business_id, variant_id, delta, reason (sale/purchase/adjustment/return/exchange), ref, created_by | Audit-grade movement ledger |
| `recommendations` | id, business_id, variant_id, kind (dead/reorder/discount), suggested_qty, reason, generated_at, acted_on | Persist engine output so advice is trackable |
| `subscriptions` | id, business_id, plan, status, razorpay_subscription_id, period_end | Billing phase |
| `audit_logs` | id, business_id, actor_id, action, entity, before/after JSON, created_at | Compliance + support debugging |

## Prototype mapping
The demo's `VariantRecord` (product, category, size, color, stock, costPrice, sellingPrice, sold30d, daysSinceSale) is a flattened join of `product_variants + latest inventory_snapshot + aggregated sale_items`. When the backend lands, the engine consumes the same shape — UI unchanged.
