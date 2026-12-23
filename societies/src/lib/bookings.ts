/**
 * BharatFlow Societies — job & fare logic.
 * Pure functions, unit-tested. Money rules are the product's trust core:
 *  - Society-approved fixed base fare per job category (shown before booking)
 *  - Materials at actuals (MRP + disclosed markup handled at purchase, here: entered actual)
 *  - Platform commission applies to the labour/base fare ONLY, never materials
 *  - Worker is paid weekly by the platform (design rule — societies settle monthly)
 */

export const COMMISSION_PCT = 12;

export type Category =
  | "Plumbing"
  | "Electrical"
  | "Carpentry"
  | "AC & Appliance"
  | "Deep Cleaning"
  | "Pest Control";

export interface Rate {
  category: Category;
  title: string;
  baseFare: number; // INR — society-approved fixed fare for a standard job
  includes: string;
  typicalTime: string;
}

export const RATES: Rate[] = [
  { category: "Plumbing", title: "Plumbing & Leaks", baseFare: 899, includes: "Tap, sink, flush, leakage — visit + standard labour", typicalTime: "60–90 min" },
  { category: "Electrical", title: "Electrical", baseFare: 699, includes: "Switch, fan, light, inverter points — visit + standard labour", typicalTime: "45–60 min" },
  { category: "Carpentry", title: "Carpentry & Furniture", baseFare: 799, includes: "Door, hinge, lock, minor furniture repair", typicalTime: "60–90 min" },
  { category: "AC & Appliance", title: "AC & Appliance Service", baseFare: 1499, includes: "AC general service, washing machine/fridge check", typicalTime: "60 min" },
  { category: "Deep Cleaning", title: "Deep Cleaning (2BHK)", baseFare: 2999, includes: "Full-home deep clean, kitchen & bathrooms included", typicalTime: "4–5 hrs, team" },
  { category: "Pest Control", title: "Pest Control", baseFare: 1199, includes: "Cockroach/ant specialist treatment, 1BHK–2BHK", typicalTime: "45–60 min" },
];

export function rateFor(category: Category): Rate {
  const r = RATES.find((x) => x.category === category);
  if (!r) throw new Error(`Unknown category ${category}`);
  return r;
}

export interface Worker {
  id: string;
  name: string;
  trade: Category;
  rating: number;
  jobsDone: number;
  verified: boolean; // society-approved pool only
  availability: "Available" | "On site" | "Off duty";
  weeklyPayoutNote: string;
}

export const SAMPLE_SOCIETY = "Lakeview Heights, Hyderabad (sample society)";

export const WORKERS: Worker[] = [
  { id: "w1", name: "Ramesh Kumar", trade: "Plumbing", rating: 4.9, jobsDone: 212, verified: true, availability: "Available", weeklyPayoutNote: "Paid every Friday · UPI" },
  { id: "w2", name: "Mohd Imran", trade: "Plumbing", rating: 4.7, jobsDone: 148, verified: true, availability: "Available", weeklyPayoutNote: "Paid every Friday · UPI" },
  { id: "w3", name: "Suresh Yadav", trade: "Electrical", rating: 4.8, jobsDone: 176, verified: true, availability: "Available", weeklyPayoutNote: "Paid every Friday · UPI" },
  { id: "w4", name: "Anil Verma", trade: "Carpentry", rating: 4.7, jobsDone: 121, verified: true, availability: "Available", weeklyPayoutNote: "Paid every Friday · UPI" },
  { id: "w5", name: "Kiran Reddy", trade: "AC & Appliance", rating: 4.9, jobsDone: 243, verified: true, availability: "On site", weeklyPayoutNote: "Paid every Friday · UPI" },
  { id: "w6", name: "Lakshmi Devi", trade: "Deep Cleaning", rating: 4.8, jobsDone: 96, verified: true, availability: "Available", weeklyPayoutNote: "Paid every Friday · UPI" },
  { id: "w7", name: "Venkat Rao", trade: "Pest Control", rating: 4.6, jobsDone: 88, verified: true, availability: "Off duty", weeklyPayoutNote: "Paid every Friday · UPI" },
];

export type BookingStatus =
  | "Requested"
  | "Assigned"
  | "Checked-in"
  | "In progress"
  | "Awaiting confirmation"
  | "Completed"
  | "Cancelled";

export interface Booking {
  id: string;
  passCode: string; // shown to guard for entry verification
  societyJob: boolean; // false = resident's flat (resident pays) · true = common area (society pays)
  flat: string;
  residentName: string;
  category: Category;
  issue: string;
  slotLabel: string;
  workerId: string | null;
  baseFare: number;
  materialCost: number;
  status: BookingStatus;
  createdLabel: string;
  priority?: "Emergency" | "Standard";
  photoName?: string;
  rating?: number; // resident rating 1–5 after completion
}

export function platformFee(booking: Pick<Booking, "baseFare">): number {
  return Math.round((booking.baseFare * COMMISSION_PCT) / 100);
}

export function workerPayout(booking: Pick<Booking, "baseFare" | "materialCost">): number {
  return booking.materialCost + booking.baseFare - platformFee(booking);
}

export function totalCharged(booking: Pick<Booking, "baseFare" | "materialCost">): number {
  return booking.baseFare + booking.materialCost;
}

/** Demo assignment: first available verified worker in the trade. Returns null if none. */
export function assignWorker(category: Category, workers: Worker[] = WORKERS): Worker | null {
  return (
    workers.find((w) => w.verified && w.trade === category && w.availability === "Available") ??
    workers.find((w) => w.verified && w.trade === category) ??
    null
  );
}

export function nextPassCode(existing: Booking[]): string {
  const max = existing.reduce((m, b) => {
    const n = Number(b.passCode.replace(/\D/g, ""));
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 2400);
  return `BF-${max + 1}`;
}

export function formatINR(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function seedBookings(): Booking[] {
  return [
    {
      id: "b1", passCode: "BF-2401", societyJob: false, flat: "Flat 802, Tower B", residentName: "Meera Sharma",
      category: "Plumbing", issue: "Kitchen sink leakage, water dripping from pipe joint", slotLabel: "Today · 10–12 window",
      workerId: "w1", baseFare: 899, materialCost: 0, status: "Assigned", createdLabel: "Today 9:05 AM",
    },
    {
      id: "b2", passCode: "BF-2402", societyJob: false, flat: "Flat 1204, Tower A", residentName: "Arjun Nair",
      category: "AC & Appliance", issue: "Split AC general service before summer", slotLabel: "Today · in progress",
      workerId: "w5", baseFare: 1499, materialCost: 0, status: "In progress", createdLabel: "Today 8:40 AM",
    },
    {
      id: "b3", passCode: "BF-2398", societyJob: true, flat: "Common area — Basement pump room", residentName: "Society facility team",
      category: "Plumbing", issue: "Main pump seal leakage, pressure drop reported by guard", slotLabel: "Yesterday · completed",
      workerId: "w2", baseFare: 899, materialCost: 650, status: "Completed", createdLabel: "Yesterday 4:15 PM",
    },
    {
      id: "b4", passCode: "BF-2399", societyJob: false, flat: "Flat 305, Tower C", residentName: "Sravani K.",
      category: "Deep Cleaning", issue: "Full-home deep clean before housewarming", slotLabel: "Tomorrow · 9 AM team",
      workerId: "w6", baseFare: 2999, materialCost: 0, status: "Checked-in", createdLabel: "Yesterday 6:20 PM",
    },
    {
      id: "b5", passCode: "BF-2400", societyJob: false, flat: "Flat 910, Tower B", residentName: "Rahul Mehta",
      category: "Electrical", issue: "Bedroom fan switch sparking, needs urgent check", slotLabel: "Today · 12–2 window",
      workerId: "w3", baseFare: 699, materialCost: 180, status: "Awaiting confirmation", createdLabel: "Today 10:12 AM", priority: "Emergency",
    },
  ];
}
