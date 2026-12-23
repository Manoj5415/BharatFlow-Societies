import { describe, expect, it } from "vitest";
import {
  assignWorker,
  COMMISSION_PCT,
  nextPassCode,
  platformFee,
  rateFor,
  seedBookings,
  totalCharged,
  workerPayout,
  WORKERS,
} from "./bookings";

describe("fixed society rate card", () => {
  it("every v1 category has a fixed base fare shown before booking", () => {
    for (const c of ["Plumbing", "Electrical", "Carpentry", "AC & Appliance", "Deep Cleaning", "Pest Control"] as const) {
      expect(rateFor(c).baseFare).toBeGreaterThan(0);
    }
  });
});

describe("money rules", () => {
  it("commission is charged only on the base fare, never on materials", () => {
    const b = { baseFare: 1000, materialCost: 500 };
    expect(platformFee(b)).toBe(Math.round((1000 * COMMISSION_PCT) / 100));
    expect(workerPayout(b)).toBe(500 + 1000 - platformFee(b));
    expect(totalCharged(b)).toBe(1500);
  });

  it("worker payout + platform fee = total charged", () => {
    const b = { baseFare: 899, materialCost: 650 };
    expect(workerPayout(b) + platformFee(b)).toBe(totalCharged(b));
  });
});

describe("worker assignment", () => {
  it("only assigns society-verified workers, preferring Available", () => {
    const w = assignWorker("Plumbing");
    expect(w?.verified).toBe(true);
    expect(w?.trade).toBe("Plumbing");
  });

  it("seed pool contains no unverified worker (closed ecosystem rule)", () => {
    expect(WORKERS.every((w) => w.verified)).toBe(true);
  });
});

describe("gate pass codes", () => {
  it("generates a fresh code beyond all existing ones", () => {
    const seeds = seedBookings();
    const code = nextPassCode(seeds);
    expect(Number(code.replace(/\D/g, ""))).toBeGreaterThan(2402);
    expect(seeds.some((b) => b.passCode === code)).toBe(false);
  });
});

describe("seed demo data", () => {
  it("contains both resident jobs and a common-area (society-paid) job", () => {
    const s = seedBookings();
    expect(s.some((b) => b.societyJob)).toBe(true);
    expect(s.some((b) => !b.societyJob)).toBe(true);
    expect(s.some((b) => b.status === "Completed")).toBe(true);
  });
});
