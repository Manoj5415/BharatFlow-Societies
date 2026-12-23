// One row = one sellable variant (a product in a specific size + colour).
// This is the unit shop owners actually reorder, discount and exchange.
export interface VariantRecord {
  id: string;
  product: string;
  category: string; // Clothing | Footwear | ...
  size: string; // M, L, XL ... or UK 8, UK 9 ...
  color: string;
  stock: number; // units currently in the shop
  costPrice: number; // INR, what the shop paid
  sellingPrice: number; // INR, tag price
  sold30d: number; // units sold in the last 30 days
  daysSinceSale: number; // 999 = never sold
}

export interface ReorderSuggestion {
  variant: VariantRecord;
  suggestedQty: number;
  daysCover: number; // how long current stock lasts at current velocity
  reason: string;
}

export interface GroupStat {
  key: string; // a size value or a colour value
  stock: number;
  sold30d: number;
  inventoryValue: number; // at cost
  sellThrough: number; // sold30d / (sold30d + stock), 0..1 — a fast proxy, see README
}

export interface Insight {
  kind: "dead-stock" | "reorder" | "margin" | "size" | "color" | "healthy";
  title: string;
  body: string;
  amount?: number;
}

export interface Dashboard {
  variantCount: number;
  totalUnits: number;
  totalInventoryValue: number; // at cost — money currently locked in stock
  totalSellingValue: number;
  expectedMargin: number; // (selling - cost) across stock, INR
  sold30dUnits: number;
  sold30dRevenue: number; // estimated at selling price
  deadStock: VariantRecord[];
  deadStockValue: number;
  deadStockPct: number; // % of inventory value stuck
  lowStock: VariantRecord[];
  reorder: ReorderSuggestion[];
  sizeStats: GroupStat[];
  colorStats: GroupStat[];
  topSellers: VariantRecord[];
  lowMargin: VariantRecord[];
  insights: Insight[];
}
