import type { VariantRecord } from "./types";

/**
 * Demo shop: "Sri Lakshmi Garments & Footwear", Guntur — invented sample data
 * for interviews and demos. Clearly plausible for a clothing/footwear shop:
 * a few hot sellers (M/L shirts, UK 9 shoes), a few dead colours/sizes.
 * Replace with a real CSV in the app to see your own shop's numbers.
 */
type Row = [
  product: string,
  category: string,
  size: string,
  color: string,
  stock: number,
  costPrice: number,
  sellingPrice: number,
  sold30d: number,
  daysSinceSale: number,
];

const ROWS: Row[] = [
  ["Classic Cotton Shirt", "Clothing", "S", "Navy", 6, 420, 799, 14, 2],
  ["Classic Cotton Shirt", "Clothing", "M", "Navy", 4, 420, 799, 31, 1],
  ["Classic Cotton Shirt", "Clothing", "L", "Navy", 5, 420, 799, 28, 1],
  ["Classic Cotton Shirt", "Clothing", "XL", "Navy", 3, 420, 799, 19, 2],
  ["Classic Cotton Shirt", "Clothing", "M", "White", 9, 420, 799, 22, 3],
  ["Classic Cotton Shirt", "Clothing", "L", "White", 7, 420, 799, 17, 2],
  ["Classic Cotton Shirt", "Clothing", "XL", "White", 21, 420, 799, 0, 47],
  ["Classic Cotton Shirt", "Clothing", "S", "Maroon", 14, 420, 799, 0, 68],
  ["Classic Cotton Shirt", "Clothing", "M", "Maroon", 11, 420, 799, 0, 52],
  ["Slim-Fit Jeans", "Clothing", "30", "Black", 8, 650, 1299, 12, 4],
  ["Slim-Fit Jeans", "Clothing", "32", "Black", 5, 650, 1299, 21, 1],
  ["Slim-Fit Jeans", "Clothing", "34", "Black", 4, 650, 1299, 15, 2],
  ["Slim-Fit Jeans", "Clothing", "32", "Washed Blue", 16, 650, 1299, 0, 41],
  ["Slim-Fit Jeans", "Clothing", "36", "Washed Blue", 18, 650, 1299, 0, 83],
  ["Festive Kurta", "Clothing", "M", "Cream", 12, 780, 1499, 6, 9],
  ["Festive Kurta", "Clothing", "L", "Cream", 10, 780, 1499, 8, 7],
  ["Festive Kurta", "Clothing", "XL", "Cream", 15, 780, 1499, 0, 58],
  ["Festive Kurta", "Clothing", "XXL", "Maroon", 9, 780, 1499, 0, 999],
  ["Kids T-Shirt Pack", "Clothing", "2-4Y", "Yellow", 20, 210, 399, 9, 5],
  ["Kids T-Shirt Pack", "Clothing", "5-7Y", "Yellow", 17, 210, 399, 11, 3],
  ["Kids T-Shirt Pack", "Clothing", "8-10Y", "Green", 13, 210, 399, 0, 49],
  ["Running Shoes", "Footwear", "UK 7", "Blue", 5, 890, 1699, 16, 2],
  ["Running Shoes", "Footwear", "UK 8", "Blue", 6, 890, 1699, 24, 1],
  ["Running Shoes", "Footwear", "UK 9", "Blue", 3, 890, 1699, 27, 1],
  ["Running Shoes", "Footwear", "UK 10", "Blue", 9, 890, 1699, 10, 6],
  ["Running Shoes", "Footwear", "UK 9", "Orange", 14, 890, 1699, 0, 61],
  ["Casual Sandals", "Footwear", "UK 8", "Brown", 11, 380, 699, 13, 4],
  ["Casual Sandals", "Footwear", "UK 9", "Brown", 8, 380, 699, 15, 2],
  ["Casual Sandals", "Footwear", "UK 6", "Brown", 12, 380, 699, 0, 72],
  ["School Shoes", "Footwear", "UK 5", "Black", 18, 520, 999, 9, 8],
  ["School Shoes", "Footwear", "UK 4", "Black", 4, 520, 999, 18, 1],
  ["Leather Belt", "Clothing", "Free", "Tan", 7, 240, 499, 4, 12],
  ["Leather Belt", "Clothing", "Free", "Black", 19, 240, 499, 0, 999],
  ["Printed T-Shirt", "Clothing", "M", "Grey", 15, 260, 499, 0, 28],
];

export const SAMPLE_SHOP_NAME = "Sri Lakshmi Garments & Footwear (sample, Guntur)";

export function sampleRecords(): VariantRecord[] {
  return ROWS.map(
    ([product, category, size, color, stock, costPrice, sellingPrice, sold30d, daysSinceSale], i) => ({
      id: `sample-${i + 1}`,
      product,
      category,
      size,
      color,
      stock,
      costPrice,
      sellingPrice,
      sold30d,
      daysSinceSale,
    }),
  );
}
