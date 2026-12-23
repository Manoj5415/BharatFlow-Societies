import { describe, expect, it } from "vitest";
import { parseVariantCsv, SAMPLE_CSV_HEADER } from "./csv";
import { computeDashboard, daysOfCover, formatINRShort } from "./inventory";
import { sampleRecords } from "./sampleData";
import type { VariantRecord } from "./types";

function v(partial: Partial<VariantRecord>): VariantRecord {
  return {
    id: "t1",
    product: "Test Shirt",
    category: "Clothing",
    size: "M",
    color: "Navy",
    stock: 10,
    costPrice: 400,
    sellingPrice: 800,
    sold30d: 0,
    daysSinceSale: 3,
    ...partial,
  };
}

describe("dead stock", () => {
  it("flags variants unsold beyond the threshold and values them at cost", () => {
    const d = computeDashboard(
      [
        v({ id: "a", stock: 10, costPrice: 400, daysSinceSale: 50 }),
        v({ id: "b", stock: 5, costPrice: 400, daysSinceSale: 10 }),
        v({ id: "c", stock: 0, costPrice: 400, daysSinceSale: 90 }),
      ],
      45,
    );
    expect(d.deadStock.map((x) => x.id)).toEqual(["a"]);
    expect(d.deadStockValue).toBe(4000);
  });

  it("respects a custom threshold (30 vs 90 days)", () => {
    const recs = [v({ daysSinceSale: 60 })];
    expect(computeDashboard(recs, 30).deadStock.length).toBe(1);
    expect(computeDashboard(recs, 90).deadStock.length).toBe(0);
  });
});

describe("reorder suggestions", () => {
  it("suggests topping up a fast seller with low cover", () => {
    const hot = v({ stock: 3, sold30d: 30 }); // 3 days of cover
    const d = computeDashboard([hot]);
    expect(d.reorder).toHaveLength(1);
    expect(d.reorder[0].suggestedQty).toBe(27); // 30 days demand (30) minus stock (3)
    expect(daysOfCover(hot)).toBe(3);
  });

  it("never suggests reordering something that did not sell", () => {
    const d = computeDashboard([v({ stock: 1, sold30d: 0, daysSinceSale: 80 })]);
    expect(d.reorder).toHaveLength(0);
  });
});

describe("size and colour intelligence", () => {
  it("aggregates stock, sales and sell-through per size", () => {
    const d = computeDashboard([
      v({ size: "M", stock: 10, sold30d: 10 }),
      v({ size: "M", stock: 5, sold30d: 5 }),
      v({ size: "XL", stock: 20, sold30d: 0 }),
    ]);
    const m = d.sizeStats.find((s) => s.key === "M");
    expect(m?.stock).toBe(15);
    expect(m?.sold30d).toBe(15);
    expect(m?.sellThrough).toBeCloseTo(0.5);
    expect(m?.inventoryValue).toBe(6000);
  });
});

describe("sample shop sanity", () => {
  it("produces a plausible demo: dead stock value locked, reorders suggested", () => {
    const d = computeDashboard(sampleRecords(), 45);
    expect(d.variantCount).toBeGreaterThan(25);
    expect(d.deadStock.length).toBeGreaterThan(5);
    expect(d.deadStockValue).toBeGreaterThan(20000);
    expect(d.reorder.length).toBeGreaterThan(3);
    expect(d.insights.length).toBeGreaterThan(2);
  });

  it("sample data is internally consistent: sold in 30d implies last sale within 30d", () => {
    for (const r of sampleRecords()) {
      if (r.sold30d > 0) expect(r.daysSinceSale).toBeLessThanOrEqual(30);
    }
  });
});

describe("csv import", () => {
  it("parses a template file", () => {
    const text = [
      SAMPLE_CSV_HEADER,
      "Cotton Shirt,Clothing,M,Navy,12,420,799,20,2",
      '"Kurta, Festive",Clothing,L,Cream,0,780,1499,0,',
    ].join("\n");
    const r = parseVariantCsv(text);
    expect(r.errors).toEqual([]);
    expect(r.records).toHaveLength(2);
    expect(r.records[1].product).toBe("Kurta, Festive");
    expect(r.records[1].daysSinceSale).toBe(999); // blank + no sales = never sold
  });

  it("reports a clear error when required columns are missing", () => {
    const r = parseVariantCsv("foo,bar\n1,2");
    expect(r.records).toHaveLength(0);
    expect(r.errors[0]).toContain("product");
  });
});

describe("money formatting", () => {
  it("uses Indian lakh shorthand", () => {
    expect(formatINRShort(480000)).toBe("₹4.8L");
    expect(formatINRShort(62000)).toBe("₹62K");
    expect(formatINRShort(850)).toBe("₹850");
  });
});
