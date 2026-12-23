import type {
  Dashboard,
  GroupStat,
  Insight,
  ReorderSuggestion,
  VariantRecord,
} from "./types";

/**
 * BharatFlow inventory engine.
 *
 * Deliberately boring, explainable rules — no ML, no black box.
 * Every number a shop owner sees can be traced back to a line here:
 * their stock, their sales, and thresholds they can change.
 * That is the product promise: recommendations they can argue with.
 */

export const NEVER_SOLD = 999;

export function inventoryValueOf(v: VariantRecord): number {
  return v.stock * v.costPrice;
}

export function marginPct(v: VariantRecord): number {
  if (v.sellingPrice <= 0) return 0;
  return ((v.sellingPrice - v.costPrice) / v.sellingPrice) * 100;
}

/** Days current stock will last at the last-30-days selling velocity. */
export function daysOfCover(v: VariantRecord): number {
  if (v.sold30d <= 0) return Number.POSITIVE_INFINITY;
  return v.stock / (v.sold30d / 30);
}

function groupStats(records: VariantRecord[], keyOf: (v: VariantRecord) => string): GroupStat[] {
  const map = new Map<string, GroupStat>();
  for (const v of records) {
    const key = keyOf(v) || "—";
    const g = map.get(key) ?? { key, stock: 0, sold30d: 0, inventoryValue: 0, sellThrough: 0 };
    g.stock += v.stock;
    g.sold30d += v.sold30d;
    g.inventoryValue += inventoryValueOf(v);
    map.set(key, g);
  }
  const out = [...map.values()];
  for (const g of out) {
    const denom = g.sold30d + g.stock;
    g.sellThrough = denom > 0 ? g.sold30d / denom : 0;
  }
  return out.sort((a, b) => b.sold30d - a.sold30d);
}

/**
 * Reorder rule (explainable):
 * - Only suggest for variants that actually sold in the last 30 days.
 * - Only when cover drops below `coverDays` (default 21 days of stock left).
 * - Suggested qty tops stock up to roughly 30 days of demand.
 */
export function reorderSuggestions(
  records: VariantRecord[],
  coverDays = 21,
  targetDays = 30,
): ReorderSuggestion[] {
  const out: ReorderSuggestion[] = [];
  for (const v of records) {
    if (v.sold30d <= 0) continue;
    const cover = daysOfCover(v);
    if (cover >= coverDays) continue;
    const daily = v.sold30d / 30;
    const suggestedQty = Math.max(0, Math.ceil(daily * targetDays - v.stock));
    if (suggestedQty <= 0) continue;
    out.push({
      variant: v,
      suggestedQty,
      daysCover: Math.round(cover),
      reason: `Sold ${v.sold30d} in 30 days · ~${Math.round(cover)} days of stock left · order ~${suggestedQty} to cover the next ${targetDays} days`,
    });
  }
  return out.sort((a, b) => b.variant.sold30d - a.variant.sold30d);
}

export function computeDashboard(records: VariantRecord[], deadDays = 45): Dashboard {
  const totalInventoryValue = records.reduce((s, v) => s + inventoryValueOf(v), 0);
  const totalSellingValue = records.reduce((s, v) => s + v.stock * v.sellingPrice, 0);

  const deadStock = records
    .filter((v) => v.stock > 0 && v.daysSinceSale >= deadDays)
    .sort((a, b) => inventoryValueOf(b) - inventoryValueOf(a));
  const deadStockValue = deadStock.reduce((s, v) => s + inventoryValueOf(v), 0);

  const lowStock = records.filter((v) => v.stock > 0 && daysOfCover(v) < 14);
  const reorder = reorderSuggestions(records);
  const sizeStats = groupStats(records, (v) => v.size);
  const colorStats = groupStats(records, (v) => v.color);
  const topSellers = [...records]
    .filter((v) => v.sold30d > 0)
    .sort((a, b) => b.sold30d - a.sold30d)
    .slice(0, 8);
  const lowMargin = records.filter((v) => v.stock > 0 && marginPct(v) < 15);

  const insights: Insight[] = buildInsights({
    deadDays,
    deadStock,
    deadStockValue,
    deadStockPct: totalInventoryValue > 0 ? (deadStockValue / totalInventoryValue) * 100 : 0,
    reorder,
    lowMargin,
    sizeStats,
    colorStats,
  });

  return {
    variantCount: records.length,
    totalUnits: records.reduce((s, v) => s + v.stock, 0),
    totalInventoryValue,
    totalSellingValue,
    expectedMargin: totalSellingValue - totalInventoryValue,
    sold30dUnits: records.reduce((s, v) => s + v.sold30d, 0),
    sold30dRevenue: records.reduce((s, v) => s + v.sold30d * v.sellingPrice, 0),
    deadStock,
    deadStockValue,
    deadStockPct: totalInventoryValue > 0 ? (deadStockValue / totalInventoryValue) * 100 : 0,
    lowStock,
    reorder,
    sizeStats,
    colorStats,
    topSellers,
    lowMargin,
    insights,
  };
}

function buildInsights(args: {
  deadDays: number;
  deadStock: VariantRecord[];
  deadStockValue: number;
  deadStockPct: number;
  reorder: ReorderSuggestion[];
  lowMargin: VariantRecord[];
  sizeStats: GroupStat[];
  colorStats: GroupStat[];
}): Insight[] {
  const out: Insight[] = [];
  const { deadDays, deadStock, deadStockValue, deadStockPct, reorder, lowMargin, sizeStats, colorStats } = args;

  if (deadStock.length > 0) {
    out.push({
      kind: "dead-stock",
      title: "Slow-moving inventory",
      body: `${deadStock.length} variant${deadStock.length === 1 ? "" : "s"} have not sold in ${deadDays}+ days. Review these before purchasing additional stock.`,
      amount: deadStockValue,
    });
  }
  if (reorder.length > 0) {
    out.push({
      kind: "reorder",
      title: "Reordering opportunity",
      body: `${reorder.length} fast-selling variant${reorder.length === 1 ? " is" : "s are"} below ${21} days of cover. Reorder before they go out of stock.`,
    });
  }
  if (lowMargin.length > 0) {
    out.push({
      kind: "margin",
      title: "Thin-margin stock",
      body: `${lowMargin.length} variant${lowMargin.length === 1 ? "" : "s"} earn under 15% margin at current prices. Check the cost price or the tag price.`,
    });
  }
  const bestSize = [...sizeStats].sort((a, b) => b.sellThrough - a.sellThrough)[0];
  if (bestSize && recordsHaveSales(sizeStats)) {
    out.push({
      kind: "size",
      title: `Best size right now: ${bestSize.key}`,
      body: `Size ${bestSize.key} has the highest sell-through. Make sure it is deep in stock; sizes with low sell-through are where dead stock hides.`,
    });
  }
  const bestColor = colorStats[0];
  if (bestColor && bestColor.sold30d > 0) {
    out.push({
      kind: "color",
      title: `Best colour right now: ${bestColor.key}`,
      body: `${bestColor.key} sold ${bestColor.sold30d} units in 30 days — more than any other colour.`,
    });
  }
  if (
    deadStockValue === 0 &&
    reorder.length === 0 &&
    lowMargin.length === 0 &&
    out.length < 2
  ) {
    out.push({
      kind: "healthy",
      title: "Stock looks healthy",
      body: `No dead stock over ${deadDays} days and nothing urgently needs reordering. Keep the rhythm.`,
    });
  }
  void deadStockPct;
  return out;
}

function recordsHaveSales(stats: GroupStat[]): boolean {
  return stats.some((s) => s.sold30d > 0);
}

/** Indian numbering: ₹4,80,000 style, and short ₹4.8L form for KPI cards. */
export function formatINR(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function formatINRShort(n: number): string {
  if (Math.abs(n) >= 100000) return "₹" + trimNum(n / 100000) + "L";
  if (Math.abs(n) >= 1000) return "₹" + trimNum(n / 1000) + "K";
  return formatINR(n);
}

function trimNum(n: number): string {
  return n.toFixed(1).replace(/\.0$/, "");
}
