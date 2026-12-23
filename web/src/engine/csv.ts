import { NEVER_SOLD } from "./inventory";
import type { VariantRecord } from "./types";

/**
 * CSV import for the prototype.
 *
 * Expected header (case-insensitive, spaces ignored):
 *   product, category, size, color, stock, cost_price, selling_price,
 *   sold_last_30_days, days_since_last_sale
 *
 * `category`, `sold_last_30_days` and `days_since_last_sale` may be blank —
 * we default sensibly instead of rejecting the whole file. A shop's real
 * Vyapar/myBillBook export will not match this exactly; column mapping for
 * real exports is a validation-phase task (see docs/ARCHITECTURE.md).
 */

export const SAMPLE_CSV_HEADER =
  "product,category,size,color,stock,cost_price,selling_price,sold_last_30_days,days_since_last_sale";

export interface CsvResult {
  records: VariantRecord[];
  errors: string[];
  skipped: number;
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((c) => c.trim());
}

function normHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function num(v: string | undefined): number {
  if (!v) return 0;
  const n = Number(v.replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function parseVariantCsv(text: string): CsvResult {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const errors: string[] = [];
  if (lines.length < 2) {
    return { records: [], errors: ["File needs a header row plus at least one data row."], skipped: 0 };
  }

  const headers = splitCsvLine(lines[0]).map(normHeader);
  const col = (names: string[]) => headers.findIndex((h) => names.includes(h));
  const idx = {
    product: col(["product", "productname", "item", "itemname", "name"]),
    category: col(["category", "catagory", "type"]),
    size: col(["size", "variantSize".toLowerCase()]),
    color: col(["color", "colour", "colorname"]),
    stock: col(["stock", "quantity", "qty", "currentstock", "stockqty", "availableqty"]),
    cost: col(["costprice", "cost", "purchaseprice", "buyprice"]),
    price: col(["sellingprice", "price", "mrp", "saleprice", "sp"]),
    sold: col(["soldlast30days", "sold30d", "soldin30days", "unitsSold".toLowerCase(), "saleslast30days"]),
    days: col(["dayssincelastsale", "dayssincelastSale".toLowerCase(), "daysSinceSale".toLowerCase()]),
  };

  if (idx.product < 0 || idx.stock < 0) {
    errors.push(
      "Could not find the required columns. Please use the BharatFlow template (download it below) — it needs at least: product, stock.",
    );
    return { records: [], errors, skipped: 0 };
  }

  const records: VariantRecord[] = [];
  let skipped = 0;
  for (let r = 1; r < lines.length; r++) {
    const cells = splitCsvLine(lines[r]);
    const get = (i: number) => (i >= 0 ? cells[i] ?? "" : "");
    const product = get(idx.product);
    if (!product) {
      skipped++;
      continue;
    }
    const sold30d = Math.max(0, Math.round(num(get(idx.sold))));
    const daysRaw = get(idx.days);
    const daysSinceSale = daysRaw === "" ? (sold30d > 0 ? 5 : NEVER_SOLD) : Math.round(num(daysRaw));
    records.push({
      id: `csv-${r}`,
      product,
      category: get(idx.category) || "General",
      size: get(idx.size) || "—",
      color: get(idx.color) || "—",
      stock: Math.max(0, Math.round(num(get(idx.stock)))),
      costPrice: Math.max(0, num(get(idx.cost))),
      sellingPrice: Math.max(0, num(get(idx.price))),
      sold30d,
      daysSinceSale,
    });
  }

  if (records.length === 0) {
    errors.push("No usable data rows found. Check the file and try again.");
  }
  return { records, errors, skipped };
}

export function recordsToCsv(records: VariantRecord[]): string {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = records.map((v) =>
    [
      v.product,
      v.category,
      v.size,
      v.color,
      v.stock,
      v.costPrice,
      v.sellingPrice,
      v.sold30d,
      v.daysSinceSale >= NEVER_SOLD ? "" : v.daysSinceSale,
    ]
      .map(esc)
      .join(","),
  );
  return [SAMPLE_CSV_HEADER, ...rows].join("\n");
}
