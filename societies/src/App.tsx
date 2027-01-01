import { useEffect, useState } from "react";
import {
  assignWorker,
  COMMISSION_PCT,
  formatINR,
  nextPassCode,
  platformFee,
  rateFor,
  RATES,
  SAMPLE_SOCIETY,
  seedBookings,
  totalCharged,
  workerPayout,
  WORKERS,
  type Booking,
  type Category,
} from "./lib/bookings";

type LocalBooking = Booking & { otp?: string; exited?: boolean; checkedInLabel?: string };
type Role = "resident" | "guard" | "worker" | "admin";
const STORAGE_KEY = "bharatflow.societies.bookings.v1";

function loadBookings(): LocalBooking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalBooking[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* fall through to seeds */
  }
  return seedBookings();
}

const SLOTS = ["Today · 10–12 window", "Today · 12–2 window", "Today · 4–6 window", "Tomorrow · 9–11 window", "Tomorrow · 4–6 window"];

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const initialRole = params.get("role");
  const [view, setView] = useState<"site" | "portal">(params.get("view") === "portal" ? "portal" : "site");
  const [role, setRole] = useState<Role>(
    initialRole === "guard" || initialRole === "worker" || initialRole === "admin" ? initialRole : "resident",
  );
  const [bookings, setBookings] = useState<LocalBooking[]>(loadBookings);
  const [banner, setBanner] = useState("");
  const [bannerErr, setBannerErr] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      /* demo still works in-memory */
    }
  }, [bookings]);

  function patch(id: string, p: Partial<LocalBooking>) {
    setBookings((bs) => bs.map((b) => (b.id === id ? { ...b, ...p } : b)));
  }
  function flash(msg: string) {
    setBanner(msg);
    setBannerErr("");
  }
  function fail(msg: string) {
    setBannerErr(msg);
    setBanner("");
  }
  function resetDemo() {
    setBookings(seedBookings());
    flash("Demo reset to the sample society jobs.");
  }

  return (
    <div className="shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView("site")} aria-label="BharatFlow Societies home">
          <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="" className="brand-mark" />
          <span className="brand-text">
            <span className="wordmark">
              Bharat<em>Flow</em>
            </span>
            <span className="brand-sub">SOCIETIES</span>
          </span>
        </button>
        <nav className="topnav">
          {view === "site" ? (
            <>
              <a className="navlink" href="#services">Services</a>
              <a className="navlink" href="#how">How it works</a>
              <a className="navlink" href="#pilot">Society pilot</a>
            </>
          ) : (
            <button className="navlink" onClick={() => setView("site")}>Website</button>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => setView("portal")}>
            Open shop portal
          </button>
        </nav>
      </header>

      {view === "site" ? (
        <Site bookings={bookings} openPortal={() => setView("portal")} />
      ) : (
        <Portal
          role={role}
          setRole={setRole}
          bookings={bookings}
          patch={patch}
          flash={flash}
          fail={fail}
          banner={banner}
          bannerErr={bannerErr}
          resetDemo={resetDemo}
          addBooking={(b) => setBookings((bs) => [b, ...bs])}
        />
      )}

      <footer className="footer">
        <span>
          <span className="wordmark">Bharat<em>Flow</em></span> Societies — verified home &amp; facility services for premium gated communities.
        </span>
        <span>Prototype · Sample society data is invented · Pilot with one real society before scale · Est. MMXXVI</span>
      </footer>
    </div>
  );
}

/* ------------------------------- Website ------------------------------- */

function Site({ bookings, openPortal }: { bookings: LocalBooking[]; openPortal: () => void }) {
  const active = bookings.filter((b) => b.status !== "Completed").length;
  const onSite = bookings.filter((b) => ["Checked-in", "In progress", "Awaiting confirmation"].includes(b.status)).length;
  const completed = bookings.filter((b) => b.status === "Completed").length;
  const total = Math.max(1, bookings.length);
  const completedPct = (completed / total) * 100;
  const progressPct = (onSite / total) * 100;
  const openPct = Math.max(0, 100 - completedPct - progressPct);

  return (
    <main>
      <section className="hero hero-light">
        <div className="hero-inner">
          <p className="hero-badge-light">Premium Gated Communities · Hyderabad</p>
          <h1>
            Your plumber, electrician &amp; cleaner —<br />
            <em>society verified.</em>
          </h1>
          <p className="hero-sub">
            BharatFlow Societies is the concierge layer inside your gated community: workers your
            society has approved, fares fixed in advance, and a guard who verifies entry with a
            scan — not a paper register.
          </p>
          <div className="gold-rule" aria-hidden="true" />
          <p className="hero-serif-line">Excellence is an inheritance — every visit, every worker, every fare, considered.</p>
          <div className="hero-cta">
            <button className="btn btn-primary btn-lg" onClick={openPortal}>
              Book a service →
            </button>
            <a className="btn btn-outline-gold btn-lg" href="#pilot">
              Bring it to my society
            </a>
          </div>

          <div className="concierge-strip" aria-label="Service promises">
            <span>Fixed society fares</span>
            <span>Verified workers</span>
            <span>Gate-approved entry</span>
            <span>Weekly worker payouts</span>
          </div>

          <div className="preview-card">
            <div className="preview-head">
              <strong>Today in the sample society</strong>
              <span className="sample-pill">Demo data</span>
            </div>
            <div className="preview-kpis">
              <div>
                <span>Active jobs</span>
                <strong>{active} jobs</strong>
              </div>
              <div>
                <span>Workers inside now</span>
                <strong className="warn-text">{onSite} verified</strong>
              </div>
            </div>
            <div className="health-head">
              <strong>Job board</strong>
              <span className="muted">live across resident, guard, worker &amp; admin views</span>
            </div>
            <div className="health-bar" aria-label={`${completedPct.toFixed(0)} percent completed, ${progressPct.toFixed(0)} percent in progress, ${openPct.toFixed(0)} percent open`}>
              <span className="seg-seg-blue" style={{ width: `${completedPct}%` }} />
              <span className="seg-seg-green" style={{ width: `${progressPct}%` }} />
              <span className="seg-seg-amber" style={{ width: `${openPct}%` }} />
            </div>
            <div className="health-legend">
              <span><i className="dot dot-blue" /> Completed · {completedPct.toFixed(0)}%</span>
              <span><i className="dot dot-green" /> In progress · {progressPct.toFixed(0)}%</span>
              <span><i className="dot dot-amber" /> Open · {openPct.toFixed(0)}%</span>
            </div>
            <p className="fine preview-note">
              Illustrative demo on an invented sample society. Open the portal, book a job as a
              resident, verify it as the guard, complete it as the worker — one flow, four roles.
            </p>
          </div>
        </div>
      </section>

      <section className="band after-hero" id="services">
        <p className="eyebrow-dark-center">The Services</p>
        <h2>Everything your flat needs.<br />Nothing it doesn't.</h2>
        <p className="band-sub">
          Every service below is performed only by workers your society has approved, at the
          society's fixed rate card — quoted in full before you confirm. Daily maids join in
          phase two, once the relationships are ready.
        </p>
        <div className="cards">
          {RATES.map((r, i) => (
            <article className="card service-card" key={r.category}>
              <span className="card-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{r.title}</h3>
              <p>{r.includes} · typically {r.typicalTime}.</p>
              <p className="service-fare">{formatINR(r.baseFare)} <span>fixed · materials at MRP + disclosed markup</span></p>
            </article>
          ))}
        </div>
      </section>

      <section className="band band-dark">
        <p className="eyebrow-gold">At the Gate</p>
        <h2>Verified in seconds.<br />Known by name, never by register.</h2>
        <p className="band-sub-light">
          The moment a society signs, the paper visitor register retires for booked work. The
          guard sees only today's expected, society-approved workers — and every entry leaves an
          audit trail.
        </p>
        <div className="cards">
          <article className="dark-card">
            <span className="sc-number">01</span>
            <h3>QR pass, per booking</h3>
            <p>Every job carries its own pass code and time window. No code, no entry — and no stranger reaches a flat on a vague "some work" story.</p>
          </article>
          <article className="dark-card">
            <span className="sc-number">02</span>
            <h3>Fixed fares, no bargaining</h3>
            <p>The rate card is approved by your society in advance. Quote first, work second, bill exactly as quoted — materials photographed and itemised.</p>
          </article>
          <article className="dark-card">
            <span className="sc-number">03</span>
            <h3>Paid weekly, fairly</h3>
            <p>Workers are paid by the platform every week at a transparent commission on labour only. Dignified pay keeps the best workers inside your gates.</p>
          </article>
        </div>
      </section>

      <section className="band alt" id="how">
        <h2>How it works</h2>
        <div className="steps">
          <Step n="1" title="Resident books in seconds" text="Choose the service, describe the issue, pick a window. The society's fixed fare is shown before you confirm — always." />
          <Step n="2" title="Guard verifies the pass" text="The worker arrives to a name, a flat and a window on the guard's list. One scan: entry logged, audit trail complete." />
          <Step n="3" title="Done, confirmed, settled" text="Resident confirms with OTP, rates the job. Flat jobs settle instantly; common-area work lands on one clean monthly society statement." />
        </div>
        <div className="center">
          <button className="btn btn-primary btn-lg" onClick={openPortal}>
            Try the full flow in the portal →
          </button>
          <p className="fine">Four roles, one shared job board. Switch roles at the top and watch each booking move.</p>
        </div>
      </section>

      <section className="band" id="pilot">
        <h2>For societies: a 30-day pilot</h2>
        <p className="band-sub">
          We onboard one premium society at a time — rate card signed with the facility team,
          8–12 verified workers, manual concierge operations while the app proves itself. Test
          pricing below, finalised with your committee during the pilot.
        </p>
        <div className="pricing">
          <PriceTier name="Pilot" amount="₹0 · 30 days" points={["One society, concierge-run", "Signed fixed rate card", "Verified worker pool", "Gate passes + weekly payouts"]} />
          <PriceTier name="Community" amount="₹25/flat/mo" points={["Resident + guard + admin portal", "All v1 services", "Monthly society statement", "Ratings & audit trail"]} hero />
          <PriceTier name="Premium" amount="₹39/flat/mo" points={["Everything in Community", "Common-area AMC ticketing", "Priority emergency slots", "Multi-tower reporting"]} />
        </div>
        <p className="fine center">Test prices for pilot validation. Plus platform commission on labour only — workers keep materials at full value.</p>
      </section>

      <section className="band alt">
        <div className="split-grid">
          <div>
            <p className="eyebrow-dark-left">For Committees &amp; Facility Teams</p>
            <h2>Less chaos at the desk.<br />More trust at the gate.</h2>
            <ul className="benefit-list">
              <li>Every worker entering a flat is society-approved, named, and logged — no register archaeology after an incident.</li>
              <li>One approved rate card ends resident overcharge complaints and door-step bargaining.</li>
              <li>Common-area repairs move from phone-tag to tracked tickets with a single monthly statement.</li>
              <li>Residents rate every job, so quality is visible to the committee — and poor performers quietly exit the pool.</li>
            </ul>
          </div>
          <article className="dark-card pilot-targets">
            <span className="sc-number">30</span>
            <h3>Days that decide it</h3>
            <p>The pilot is judged on measured thresholds, agreed with your facility team on day one:</p>
            <ul>
              <li>Bookings completed per week</li>
              <li>Gate entry time vs the paper register</li>
              <li>No-show rate per worker</li>
              <li>Resident rating per job</li>
              <li>Worker payout timeliness — every Friday</li>
            </ul>
            <p className="fine-light">Targets, not promises. If the pilot misses, the society owes nothing.</p>
          </article>
        </div>
      </section>

      <section className="band">
        <h2>Questions, answered plainly</h2>
        <div className="faq-wrap">
          <details className="faq">
            <summary>Who verifies the workers?</summary>
            <p>Each worker is onboarded with ID proof and a trade skill check, then approved into that society's closed pool before their first booking. Unapproved workers simply never appear in the app.</p>
          </details>
          <details className="faq">
            <summary>Who decides the fares?</summary>
            <p>Your committee/facility team signs the rate card before launch — visit and labour rates per service, materials at MRP plus a disclosed markup. Residents see the full quote before confirming. No haggling at the door.</p>
          </details>
          <details className="faq">
            <summary>How do payments work?</summary>
            <p>Residents pay per job (UPI, or clubbed into the maintenance bill if your society prefers). Common-area work goes on one monthly society invoice. Workers are paid by BharatFlow every Friday — commission applies to labour only, never materials.</p>
          </details>
          <details className="faq">
            <summary>What does the 30-day pilot cost?</summary>
            <p>Nothing. We run concierge operations manually inside one society — signed rate card, verified pool, gate passes — and measure the agreed targets together. You continue only if the numbers convince your committee.</p>
          </details>
          <details className="faq">
            <summary>Can residents still call their own plumber?</summary>
            <p>Of course — some residents have relationships we respect. But booked-through-BharatFlow work comes with a fixed fare, a verified worker, a gate audit trail, and a rating record. Most residents switch once they feel the difference.</p>
          </details>
        </div>
      </section>

      <section className="band band-dark cta-dark">
        <p className="eyebrow-gold">Begin With One Society</p>
        <h2>Bring BharatFlow<br />to your community.</h2>
        <p className="cta-serif-line">Premium streets begin at the gate.</p>
        <div className="hero-cta center-cta">
          <button className="btn btn-primary btn-lg" onClick={openPortal}>
            Open the society portal →
          </button>
          <a className="btn btn-ghost btn-lg" href="#pilot">See the pilot</a>
        </div>
      </section>
    </main>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <article className="step">
      <span className="step-n">{n}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

function PriceTier({ name, amount, points, hero }: { name: string; amount: string; points: string[]; hero?: boolean }) {
  return (
    <article className={hero ? "price hero-card" : "price"}>
      <h3>{name}</h3>
      <p className="price-amt">{amount}</p>
      <ul>{points.map((p) => <li key={p}>✓ {p}</li>)}</ul>
    </article>
  );
}

/* ------------------------------- Portal ------------------------------- */

interface PortalProps {
  role: Role;
  setRole: (r: Role) => void;
  bookings: LocalBooking[];
  patch: (id: string, p: Partial<LocalBooking>) => void;
  flash: (m: string) => void;
  fail: (m: string) => void;
  banner: string;
  bannerErr: string;
  resetDemo: () => void;
  addBooking: (b: LocalBooking) => void;
}

function statusPill(status: Booking["status"]): string {
  switch (status) {
    case "Completed": return "pill pill-emerald";
    case "In progress": return "pill pill-gold";
    case "Checked-in": return "pill pill-dark";
    case "Awaiting confirmation": return "pill pill-clay";
    case "Assigned": return "pill pill-platinum";
    case "Cancelled": return "pill pill-clay";
    default: return "pill pill-platinum";
  }
}

function workerName(id: string | null): string {
  return WORKERS.find((w) => w.id === id)?.name ?? "Awaiting assignment";
}

function MobileTabs({ role, active, onSelect }: { role: Role; active: string; onSelect: (k: string) => void }) {
  const items: Record<Role, { key: string; label: string; href: string; primary?: boolean }[]> = {
    resident: [
      { key: "book", label: "Book", href: "#res-book", primary: true },
      { key: "jobs", label: "My Jobs", href: "#res-jobs" },
      { key: "top", label: "Roles", href: "#portal-top" },
    ],
    guard: [
      { key: "verify", label: "Verify", href: "#guard-verify", primary: true },
      { key: "expected", label: "Expected", href: "#guard-expected" },
      { key: "top", label: "Roles", href: "#portal-top" },
    ],
    worker: [
      { key: "jobs", label: "My Jobs", href: "#worker-jobs", primary: true },
      { key: "earn", label: "Earnings", href: "#worker-earnings" },
      { key: "top", label: "Roles", href: "#portal-top" },
    ],
    admin: [
      { key: "board", label: "Board", href: "#admin-board", primary: true },
      { key: "settle", label: "Settle", href: "#admin-settle" },
      { key: "workers", label: "Workers", href: "#admin-workers" },
      { key: "top", label: "Roles", href: "#portal-top" },
    ],
  };
  return (
    <nav className="mobile-tabbar" aria-label="Sections">
      {items[role].map((it) => (
        <a
          key={it.key}
          href={it.href}
          onClick={() => onSelect(it.key)}
          className={[it.primary ? "mobile-tab primary" : "mobile-tab", active === it.key ? "active" : ""].join(" ").trim()}
        >
          {it.label}
        </a>
      ))}
    </nav>
  );
}

function JobTimeline({ status }: { status: Booking["status"] }) {
  if (status === "Cancelled") return <p className="muted">Booking cancelled.</p>;
  const steps = ["Booked", "Assigned", "Checked-in", "In progress", "Completed"];
  const idx =
    status === "Requested" ? 0 :
    status === "Assigned" ? 1 :
    status === "Checked-in" ? 2 :
    status === "In progress" || status === "Awaiting confirmation" ? 3 : 4;
  return (
    <div className="timeline" aria-label={`Job progress: ${status}`}>
      {steps.map((s, i) => (
        <div key={s} className={i <= idx ? "tl-step done" : "tl-step"}>
          <span className="tl-dot" />
          <span>{s}</span>
        </div>
      ))}
    </div>
  );
}

function Portal(p: PortalProps) {
  const [residentName, setResidentName] = useState("Meera Sharma");
  const [flat, setFlat] = useState("Flat 802, Tower B");
  const [category, setCategory] = useState<Category>("Plumbing");
  const [slot, setSlot] = useState(SLOTS[0]);
  const [issue, setIssue] = useState("");
  const [adminCategory, setAdminCategory] = useState<Category>("Plumbing");
  const [adminIssue, setAdminIssue] = useState("");
  const [guardCode, setGuardCode] = useState("");
  const [guardCheckedCode, setGuardCheckedCode] = useState("");
  const [workerId, setWorkerId] = useState("w1");
  const [materials, setMaterials] = useState<Record<string, string>>({});
  const [photoName, setPhotoName] = useState("");
  const [emergency, setEmergency] = useState(false);
  const [mobileTab, setMobileTab] = useState("book");
  const [guardQuery, setGuardQuery] = useState("");
  const [adminFilter, setAdminFilter] = useState("All");
  const [adminQuery, setAdminQuery] = useState("");

  const rate = rateFor(category);
  const myBookings = p.bookings.filter(
    (b) => !b.societyJob && (b.residentName === residentName || b.flat === flat),
  );
  const guardFound = guardCheckedCode
    ? p.bookings.find((b) => b.passCode.toUpperCase() === guardCheckedCode.toUpperCase())
    : undefined;
  const expectedToday = p.bookings.filter((b) =>
    ["Assigned", "Checked-in", "In progress", "Awaiting confirmation"].includes(b.status),
  );
  const workerJobs = p.bookings.filter((b) => b.workerId === workerId);
  const completed = p.bookings.filter((b) => b.status === "Completed");
  const residentCollections = completed.filter((b) => !b.societyJob);
  const societyPayable = completed.filter((b) => b.societyJob);
  const commissionEarned = completed.reduce((s, b) => s + platformFee(b), 0);
  const payoutsDue = completed.reduce((s, b) => s + workerPayout(b), 0);
  const selectedWorker = WORKERS.find((w) => w.id === workerId);
  const workerCompleted = workerJobs.filter((b) => b.status === "Completed");
  const workerPayoutDue = workerCompleted.reduce((s, b) => s + workerPayout(b), 0);
  const filteredExpected = expectedToday.filter((b) => {
    const q = guardQuery.trim().toUpperCase();
    if (!q) return true;
    return `${b.passCode} ${workerName(b.workerId)} ${b.flat} ${b.category}`.toUpperCase().includes(q);
  });
  const adminFiltered = p.bookings.filter((b) => {
    const q = adminQuery.trim().toLowerCase();
    const matchesQuery =
      !q || `${b.passCode} ${b.residentName} ${b.flat} ${b.category} ${workerName(b.workerId)}`.toLowerCase().includes(q);
    const matchesFilter =
      adminFilter === "All" ? true :
      adminFilter === "Open" ? b.status !== "Completed" && b.status !== "Cancelled" :
      adminFilter === "Completed" ? b.status === "Completed" :
      adminFilter === "Society" ? b.societyJob :
      adminFilter === "Emergency" ? b.priority === "Emergency" :
      b.status === adminFilter;
    return matchesQuery && matchesFilter;
  });

  function makeBooking(base: Omit<LocalBooking, "id" | "passCode" | "createdLabel">): LocalBooking {
    return {
      ...base,
      id: `b-${Date.now()}`,
      passCode: nextPassCode(p.bookings),
      createdLabel: "Just now",
    };
  }

  function submitResident(e: React.FormEvent) {
    e.preventDefault();
    if (!issue.trim()) {
      p.fail("Please describe the issue in a line — the worker reads this first.");
      return;
    }
    const w = assignWorker(category);
    const b = makeBooking({
      societyJob: false,
      flat: flat.trim() || "Flat — ",
      residentName: residentName.trim() || "Resident",
      category,
      issue: issue.trim(),
      slotLabel: slot,
      workerId: w?.id ?? null,
      baseFare: rate.baseFare,
      materialCost: 0,
      status: w ? "Assigned" : "Requested",
      priority: emergency ? "Emergency" : "Standard",
      photoName: photoName || undefined,
    });
    p.addBooking(b);
    setIssue("");
    setPhotoName("");
    setEmergency(false);
    p.flash(`Booked ✓ ${b.passCode} — ${workerName(w?.id ?? null)} will arrive in your slot. Show this pass at the gate.`);
  }

  function submitAdminJob(e: React.FormEvent) {
    e.preventDefault();
    if (!adminIssue.trim()) {
      p.fail("Describe the common-area issue for the facility team.");
      return;
    }
    const w = assignWorker(adminCategory);
    const b = makeBooking({
      societyJob: true,
      flat: "Common area",
      residentName: "Society facility team",
      category: adminCategory,
      issue: adminIssue.trim(),
      slotLabel: "Facility priority · today",
      workerId: w?.id ?? null,
      baseFare: rateFor(adminCategory).baseFare,
      materialCost: 0,
      status: w ? "Assigned" : "Requested",
    });
    p.addBooking(b);
    setAdminIssue("");
    p.flash(`Facility ticket raised ✓ ${b.passCode} — billed to the society's monthly statement.`);
  }

  function completeJob(b: LocalBooking) {
    const material = Math.max(0, Math.round(Number(materials[b.id] ?? "0") || 0));
    const otp = String(1000 + (Number(b.passCode.replace(/\D/g, "")) % 9000));
    p.patch(b.id, { materialCost: material, status: "Awaiting confirmation", otp });
    p.flash(`Job done — share OTP ${otp} with the resident (demo code) to confirm. Materials recorded: ${formatINR(material)}.`);
  }

  return (
    <main className="appwrap" id="portal-top">
      <div className="app-head">
        <div>
          <p className="eyebrow dark">{SAMPLE_SOCIETY}</p>
          <h2>Shop portal</h2>
          <p className="muted">One job board, four roles. Book as a resident, verify at the gate, complete as the worker, settle as admin — every action updates the same flow.</p>
        </div>
        <div className="app-actions">
          <button className="btn btn-ghost-dark" onClick={p.resetDemo}>Reset demo data</button>
        </div>
      </div>

      <nav className="tabs" aria-label="Portal roles">
        <RoleBtn active={p.role === "resident"} onClick={() => p.setRole("resident")} label="Resident" />
        <RoleBtn active={p.role === "guard"} onClick={() => p.setRole("guard")} label="Guard" />
        <RoleBtn active={p.role === "worker"} onClick={() => p.setRole("worker")} label="Worker" />
        <RoleBtn active={p.role === "admin"} onClick={() => p.setRole("admin")} label={`Society admin`} />
      </nav>

      {p.banner && <p className="banner ok">{p.banner}</p>}
      {p.bannerErr && <p className="banner err">{p.bannerErr}</p>}
      <MobileTabs role={p.role} active={mobileTab} onSelect={setMobileTab} />

      {p.role === "resident" && (
        <>
          <section className="panel" id="res-book">
            <h3>Book a service — fixed society fare</h3>
            <form onSubmit={submitResident}>
              <span className="field-label">Choose a service</span>
              <div className="service-chips" role="group" aria-label="Services">
                {RATES.map((r) => (
                  <button
                    key={r.category}
                    type="button"
                    className={category === r.category ? "chip-card selected" : "chip-card"}
                    onClick={() => setCategory(r.category)}
                    aria-pressed={category === r.category}
                  >
                    <strong>{r.title}</strong>
                    <span className="chip-fare">{formatINR(r.baseFare)} fixed</span>
                    <span className="chip-time">{r.typicalTime}</span>
                  </button>
                ))}
              </div>
              <div className="form-grid">
                <label className="field">Your name
                  <input value={residentName} onChange={(e) => setResidentName(e.target.value)} />
                </label>
                <label className="field">Flat
                  <input value={flat} onChange={(e) => setFlat(e.target.value)} />
                </label>
                <label className="field">Preferred window
                  <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                    {SLOTS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label className="field">Describe the issue
                  <textarea rows={3} value={issue} onChange={(e) => setIssue(e.target.value)} placeholder="e.g. Kitchen sink leaking at the pipe joint, water dripping since morning…" />
                </label>
                <div className="attach-row">
                  <label className="btn btn-ghost-dark btn-sm attach-btn">
                    Attach a photo
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => setPhotoName(e.target.files?.[0]?.name ?? "")}
                    />
                  </label>
                  {photoName && <span className="chip-attached">{photoName}</span>}
                  <label className="emergency-toggle">
                    <input type="checkbox" checked={emergency} onChange={(e) => setEmergency(e.target.checked)} />
                    Emergency — today itself
                  </label>
                </div>
                <div className="quote-bar">
                  <div>
                    <span className="quote-bar-label">Society fixed fare</span>
                    <strong>{formatINR(rate.baseFare)}</strong>
                    <span className="quote-bar-note"> · materials at MRP + disclosed markup · no bargaining</span>
                  </div>
                  <button className="btn btn-primary" type="submit">Confirm booking</button>
                </div>
              </form>
            </section>

            <section className="panel" id="res-jobs">
              <h3>My bookings</h3>
              {myBookings.length === 0 ? (
                <p className="empty">No bookings yet for {residentName} · {flat}. Book your first service above.</p>
              ) : (
                <div className="list">
                  {myBookings.map((b) => (
                    <article className="booking-card" key={b.id}>
                      <div className="booking-top">
                        <strong>{b.category}</strong>
                        <span className={statusPill(b.status)}>{b.status}</span>
                      </div>
                      <p className="muted">{b.issue}</p>
                      <p className="muted">{b.slotLabel} · {workerName(b.workerId)}{b.workerId ? ` · ★ ${WORKERS.find((w) => w.id === b.workerId)?.rating.toFixed(1)}` : ""}</p>
                      {(b.priority === "Emergency" || b.photoName) && (
                        <p className="muted">{b.priority === "Emergency" ? "Emergency job · " : ""}{b.photoName ? `Photo attached: ${b.photoName}` : ""}</p>
                      )}
                      <JobTimeline status={b.status} />
                      <div className="pass-box">
                        <span className="pass-label">GATE PASS — show this code</span>
                        <span className="pass-code">{b.passCode}</span>
                        <span className="pass-sub">{b.flat} · {b.slotLabel}</span>
                      </div>
                      <p className="muted">Fare <strong>{formatINR(totalCharged(b))}</strong> (fixed {formatINR(b.baseFare)}{b.materialCost ? ` + materials ${formatINR(b.materialCost)}` : ""})</p>
                      {(b.status === "Requested" || b.status === "Assigned") && (
                        <div className="status-actions">
                          <button className="btn btn-ghost-dark btn-sm" onClick={() => { p.patch(b.id, { status: "Cancelled" }); p.flash(`${b.passCode} cancelled. No charge.`); }}>
                            Cancel booking
                          </button>
                        </div>
                      )}
                      {b.status === "Awaiting confirmation" && (
                        <div className="status-actions">
                          <button className="btn btn-primary btn-sm" onClick={() => { p.patch(b.id, { status: "Completed" }); p.flash(`Confirmed ✓ ${b.passCode} settled at ${formatINR(totalCharged(b))}.`); }}>
                            Confirm job done{b.otp ? ` (OTP ${b.otp})` : ""}
                          </button>
                        </div>
                      )}
                      {b.status === "Completed" && !b.rating && (
                        <div className="status-actions rate-row">
                          <span className="muted">Rate this job:</span>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button key={s} type="button" className="star-btn" aria-label={`Rate ${s} stars`} onClick={() => { p.patch(b.id, { rating: s }); p.flash(`Thanks — rated ★${s} for ${b.passCode}.`); }}>★</button>
                          ))}
                        </div>
                      )}
                      {b.status === "Completed" && b.rating && <p className="muted">You rated this job ★{b.rating}</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {p.role === "guard" && (
          <>
            <section className="panel" id="guard-verify">
              <h3>Verify a gate pass</h3>
              <p className="muted">Worker shows their booking code at the gate. Match it here before allowing entry — no code, no entry for booked work.</p>
              <form
                className="inline-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const code = guardCode.trim().toUpperCase();
                  const found = p.bookings.find((b) => b.passCode.toUpperCase() === code);
                  setGuardCheckedCode(code);
                  if (!found) p.fail(`No booking found for ${code}. Do not allow entry on this code.`);
                }}
              >
                <input
                  className="search inline-input"
                  placeholder="Enter pass code — try BF-2401"
                  value={guardCode}
                  onChange={(e) => setGuardCode(e.target.value)}
                  aria-label="Gate pass code"
                />
                <button className="btn btn-primary" type="submit">Verify pass</button>
              </form>
              {guardCheckedCode && guardFound && (
                <div className="guard-result">
                  <p>
                    <span className={statusPill(guardFound.status)}>{guardFound.status}</span>{" "}
                    <strong>{workerName(guardFound.workerId)}</strong> · {guardFound.category} · {guardFound.flat}
                  </p>
                  <p className="muted">{guardFound.issue} — booked for {guardFound.slotLabel}.</p>
                  {guardFound.status === "Assigned" && (
                    <button className="btn btn-primary btn-sm" onClick={() => { p.patch(guardFound.id, { status: "Checked-in", checkedInLabel: "Checked in · Guard verified" }); p.flash(`${guardFound.passCode} checked in ✓ Worker may proceed to ${guardFound.flat}.`); }}>
                      Verify &amp; allow entry
                    </button>
                  )}
                  {guardFound.status === "Checked-in" && <p className="muted">{guardFound.checkedInLabel ?? "Checked in"} — worker is inside.</p>}
                  {guardFound.exited && <p className="muted">Exit logged ✓</p>}
                </div>
              )}
              {guardCheckedCode && !guardFound && <p className="banner err">No booking for {guardCheckedCode} — entry not allowed on this code.</p>}
            </section>

            <section className="panel" id="guard-expected">
              <h3>Expected today — society-approved workers only</h3>
              <input className="search" placeholder="Filter by pass, worker, flat or service…" value={guardQuery} onChange={(e) => setGuardQuery(e.target.value)} aria-label="Filter expected workers" />
              {filteredExpected.length === 0 ? (
                <p className="empty">Nobody matches right now. Bookings appear here the moment a resident or the facility team creates them.</p>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead><tr><th>Pass</th><th>Worker</th><th>Trade</th><th>Flat / Area</th><th>Window</th><th>Status</th><th>Gate</th></tr></thead>
                    <tbody>
                      {filteredExpected.map((b) => (
                        <tr key={b.id}>
                          <td data-label="Pass"><strong>{b.passCode}</strong></td>
                          <td data-label="Worker">{workerName(b.workerId)}</td>
                          <td data-label="Trade">{b.category}</td>
                          <td data-label="Flat / Area">{b.flat}</td>
                          <td data-label="Window">{b.slotLabel}</td>
                          <td data-label="Status"><span className={statusPill(b.status)}>{b.status}</span>{b.exited ? " · exited ✓" : ""}</td>
                          <td data-label="Gate">
                            <span className="gate-actions">
                              {b.status === "Assigned" && (
                                <button className="btn btn-primary btn-sm" onClick={() => { p.patch(b.id, { status: "Checked-in", checkedInLabel: "Checked in · Guard verified" }); p.flash(`${b.passCode} checked in ✓`); }}>Check in</button>
                              )}
                              {["In progress", "Awaiting confirmation", "Completed"].includes(b.status) && !b.exited && (
                                <button className="btn btn-ghost-dark btn-sm" onClick={() => { p.patch(b.id, { exited: true }); p.flash(`${b.passCode} exit logged ✓`); }}>Log exit</button>
                              )}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {p.role === "worker" && (
          <>
            <section className="panel" id="worker-earnings">
              <h3>I am</h3>
              <label className="field worker-select">Worker profile
                <select value={workerId} onChange={(e) => setWorkerId(e.target.value)}>
                  {WORKERS.map((w) => (
                    <option key={w.id} value={w.id}>{w.name} — {w.trade} · ★ {w.rating.toFixed(1)} · {w.jobsDone} jobs</option>
                  ))}
                </select>
              </label>
              {selectedWorker && (
                <p className="muted">
                  Society-verified ✓ · {selectedWorker.availability} · {selectedWorker.weeklyPayoutNote} · Commission {COMMISSION_PCT}% on labour only — materials are always paid to you in full.
                </p>
              )}
              <div className="kpis worker-kpis">
                <Kpi label="Completed jobs" value={String(workerCompleted.length)} sub="in this demo board" />
                <Kpi label="Payout earned" value={formatINR(workerPayoutDue)} sub="paid every Friday · UPI" />
                <Kpi label="Platform fee (labour)" value={formatINR(workerCompleted.reduce((s, b) => s + platformFee(b), 0))} sub={`${COMMISSION_PCT}% · materials exempt`} />
              </div>
            </section>

            <section className="panel" id="worker-jobs">
              <h3>My jobs — {selectedWorker?.name}</h3>
              {workerJobs.length === 0 ? (
                <p className="empty">No jobs assigned to {selectedWorker?.name} yet. Book this trade as a resident and watch it land here.</p>
              ) : (
                <div className="list">
                  {workerJobs.map((b) => (
                    <article className="booking-card" key={b.id}>
                      <div className="booking-top">
                        <strong>{b.category} · {b.passCode}</strong>
                        <span className={statusPill(b.status)}>{b.status}</span>
                      </div>
                      <p className="muted">{b.issue}</p>
                      <p className="muted">{b.flat} · {b.slotLabel} · Fixed fare {formatINR(b.baseFare)}{b.materialCost ? ` + materials ${formatINR(b.materialCost)}` : ""} · Your payout {formatINR(workerPayout(b))}</p>
                      <JobTimeline status={b.status} />
                      <div className="status-actions">
                        {(b.status === "Assigned" || b.status === "Checked-in") && (
                          <button className="btn btn-primary btn-sm" onClick={() => p.patch(b.id, { status: "In progress" })}>Start job</button>
                        )}
                        {b.status === "In progress" && (
                          <>
                            <input
                              className="material-input"
                              inputMode="numeric"
                              placeholder="Materials ₹ (0 if none)"
                              value={materials[b.id] ?? ""}
                              onChange={(e) => setMaterials((m) => ({ ...m, [b.id]: e.target.value }))}
                              aria-label={`Material cost for ${b.passCode}`}
                            />
                            <button className="btn btn-primary btn-sm" onClick={() => completeJob(b)}>Complete job</button>
                          </>
                        )}
                        {b.status === "Awaiting confirmation" && <span className="muted">Waiting for resident confirmation{b.otp ? ` — share OTP ${b.otp}` : ""}.</span>}
                        {b.status === "Completed" && <span className="muted">Settled ✓ Payout {formatINR(workerPayout(b))} on Friday.</span>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {p.role === "admin" && (
          <>
            <section className="kpis">
              <Kpi label="Total jobs" value={String(p.bookings.length)} sub="resident + facility" />
              <Kpi label="Open jobs" value={String(p.bookings.filter((b) => b.status !== "Completed").length)} sub="needs attention today" />
              <Kpi label="Completed" value={String(completed.length)} sub="settled in demo" />
              <Kpi label="Platform commission" value={formatINR(commissionEarned)} sub={`${COMMISSION_PCT}% on labour only`} />
            </section>

            <section className="panel">
              <h3>Raise a common-area job (society pays)</h3>
              <form onSubmit={submitAdminJob}>
                <div className="form-grid">
                  <label className="field">Service
                    <select value={adminCategory} onChange={(e) => setAdminCategory(e.target.value as Category)}>
                      {RATES.map((r) => <option key={r.category} value={r.category}>{r.title} — {formatINR(r.baseFare)}</option>)}
                    </select>
                  </label>
                  <label className="field">Location / issue
                    <input value={adminIssue} onChange={(e) => setAdminIssue(e.target.value)} placeholder="e.g. Tower A pump room — seal leakage" />
                  </label>
                </div>
                <button className="btn btn-primary" type="submit">Raise facility ticket</button>
                <span className="hint inline-hint">Lands on the society's monthly statement — workers still paid weekly by the platform.</span>
              </form>
            </section>

            <section className="panel" id="admin-settle">
              <h3>Monthly settlement (demo)</h3>
              <div className="kpis">
                <Kpi label="Resident collections" value={formatINR(residentCollections.reduce((s, b) => s + totalCharged(b), 0))} sub={`${residentCollections.length} flat jobs · UPI`} />
                <Kpi label="Society payable" value={formatINR(societyPayable.reduce((s, b) => s + totalCharged(b), 0))} sub={`${societyPayable.length} common-area jobs · monthly invoice`} />
                <Kpi label="Worker payouts due" value={formatINR(payoutsDue)} sub="every Friday · UPI" />
                <Kpi label="Platform commission" value={formatINR(commissionEarned)} sub="labour only · materials exempt" />
              </div>
              {completed.length === 0 ? (
                <p className="empty">No completed jobs yet — complete one as Worker, confirm as Resident, and settlement appears here.</p>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead><tr><th>Pass</th><th>Payer</th><th>Job</th><th>Worker payout</th><th>Platform fee</th><th>Total</th></tr></thead>
                    <tbody>
                      {completed.map((b) => (
                        <tr key={b.id}>
                          <td>{b.passCode}</td>
                          <td>{b.societyJob ? "Society (monthly)" : b.residentName}</td>
                          <td>{b.category} · {b.flat}</td>
                          <td>{formatINR(workerPayout(b))}</td>
                          <td>{formatINR(platformFee(b))}</td>
                          <td><strong>{formatINR(totalCharged(b))}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="panel" id="admin-board">
              <h3>Live job board</h3>
              <div className="filter-row" role="group" aria-label="Filter jobs">
                {["All", "Open", "Completed", "Society", "Emergency"].map((f) => (
                  <button key={f} type="button" className={adminFilter === f ? "tab active" : "tab"} onClick={() => setAdminFilter(f)}>{f}</button>
                ))}
              </div>
              <input className="search" placeholder="Search pass, resident, flat, worker…" value={adminQuery} onChange={(e) => setAdminQuery(e.target.value)} aria-label="Search jobs" />
              <div className="table-scroll">
                <table>
                  <thead><tr><th>Pass</th><th>Flat / Area</th><th>Resident</th><th>Service</th><th>Worker</th><th>Fare</th><th>Status</th></tr></thead>
                  <tbody>
                    {adminFiltered.map((b) => (
                      <tr key={b.id}>
                        <td data-label="Pass"><strong>{b.passCode}</strong></td>
                        <td data-label="Flat / Area">{b.flat}</td>
                        <td data-label="Resident">{b.residentName}</td>
                        <td data-label="Service">{b.category}{b.societyJob ? " · Society" : ""}{b.priority === "Emergency" ? " · Emergency" : ""}</td>
                        <td data-label="Worker">{workerName(b.workerId)}</td>
                        <td data-label="Fare">{formatINR(totalCharged(b))}</td>
                        <td data-label="Status"><span className={statusPill(b.status)}>{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel" id="admin-workers">
              <h3>Society-approved worker pool</h3>
              <div className="table-scroll">
                <table>
                  <thead><tr><th>Worker</th><th>Trade</th><th>Rating</th><th>Jobs done</th><th>Verified</th><th>Availability</th><th>Payout</th></tr></thead>
                  <tbody>
                    {WORKERS.map((w) => (
                      <tr key={w.id}>
                        <td><strong>{w.name}</strong></td>
                        <td>{w.trade}</td>
                        <td>★ {w.rating.toFixed(1)}</td>
                        <td>{w.jobsDone}</td>
                        <td>{w.verified ? "Society approved ✓" : "Pending"}</td>
                        <td>{w.availability}</td>
                        <td>{w.weeklyPayoutNote}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="fine">Closed ecosystem rule: only society-approved workers can be assigned. Onboarding (ID, skill check, committee approval) happens before anyone appears in this pool.</p>
            </section>
          </>
        )}
      </main>
    );
  }
}

function RoleBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button className={active ? "tab active" : "tab"} onClick={onClick}>{label}</button>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="kpi">
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}</span>
      <span className="kpi-sub">{sub}</span>
    </div>
  );
}