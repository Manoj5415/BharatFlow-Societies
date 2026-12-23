import { useEffect, useMemo, useRef, useState } from "react";
import { parseVariantCsv, recordsToCsv, SAMPLE_CSV_HEADER } from "./engine/csv";
import {
  computeDashboard,
  daysOfCover,
  formatINR,
  formatINRShort,
  marginPct,
} from "./engine/inventory";
import { SAMPLE_SHOP_NAME, sampleRecords } from "./engine/sampleData";
import type { VariantRecord } from "./engine/types";

const STORAGE_KEY = "bharatflow.records.v1";

function loadRecords(): VariantRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as VariantRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* storage unavailable — fall through to sample data */
  }
  return sampleRecords();
}

function download(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

type View = "site" | "app";
type Tab = "overview" | "dead" | "reorder" | "stock" | "import";

export default function App() {
  const [view, setView] = useState<View>("site");
  const [records, setRecords] = useState<VariantRecord[]>(loadRecords);
  const [shopName, setShopName] = useState(SAMPLE_SHOP_NAME);
  const [deadDays, setDeadDays] = useState(45);
  const [tab, setTab] = useState<Tab>("overview");
  const [query, setQuery] = useState("");
  const [importMsg, setImportMsg] = useState<string>("");
  const [importErr, setImportErr] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      /* private mode etc. — demo still works in-memory */
    }
  }, [records]);

  const dash = useMemo(() => computeDashboard(records, deadDays), [records, deadDays]);

  const filteredStock = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? records.filter((v) =>
          `${v.product} ${v.category} ${v.size} ${v.color}`.toLowerCase().includes(q),
        )
      : records;
    return [...list].sort((a, b) => b.sold30d - a.sold30d);
  }, [records, query]);

  function onCsvFile(file: File) {
    file.text().then((text) => {
      const r = parseVariantCsv(text);
      if (r.records.length === 0) {
        setImportErr(r.errors.join(" ") || "Could not read that file.");
        setImportMsg("");
        return;
      }
      setRecords(r.records);
      setShopName(file.name.replace(/\.csv$/i, ""));
      setImportErr("");
      setImportMsg(
        `Imported ${r.records.length} variants${r.skipped ? ` (${r.skipped} blank rows skipped)` : ""}.` +
          (r.errors.length ? ` Note: ${r.errors.join(" ")}` : ""),
      );
      setTab("overview");
    }).catch(() => setImportErr("Could not read that file. Please try a .csv file."));
  }

  function resetSample() {
    setRecords(sampleRecords());
    setShopName(SAMPLE_SHOP_NAME);
    setImportMsg("Back to the sample shop data.");
    setImportErr("");
  }

  function exportReport() {
    const lines = [
      "BharatFlow report," + shopName,
      `Generated,${new Date().toLocaleString("en-IN")}`,
      `Dead stock threshold (days),${deadDays}`,
      "",
      "DEAD STOCK (not sold in threshold period)",
      "product,category,size,color,stock,cost_price,value_at_cost,days_since_sale",
      ...dash.deadStock.map((v) =>
        [v.product, v.category, v.size, v.color, v.stock, v.costPrice, v.stock * v.costPrice, v.daysSinceSale >= 999 ? "never" : v.daysSinceSale].join(","),
      ),
      "",
      "REORDER SUGGESTIONS",
      "product,size,color,stock,sold_last_30_days,suggested_qty,reason",
      ...dash.reorder.map((r) =>
        [r.variant.product, r.variant.size, r.variant.color, r.variant.stock, r.variant.sold30d, r.suggestedQty, `"${r.reason}"`].join(","),
      ),
    ];
    download("bharatflow-report.csv", lines.join("\n"));
  }

  return (
    <div className="shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView("site")} aria-label="BharatFlow home">
          <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="" className="brand-mark" />
          <span>
            Bharat<strong>Flow</strong>
          </span>
        </button>
        <nav className="topnav">
          {view === "site" ? (
            <>
              <a className="navlink" href="#how">Platform</a>
              <a className="navlink" href="#features">Features</a>
              <a className="navlink" href="#pricing">Pricing</a>
            </>
          ) : (
            <>
              <button className="navlink" onClick={() => setView("site")}>
                Website
              </button>
              <button className="navlink active" onClick={() => setView("app")}>
                Shop app demo
              </button>
            </>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => setView("app")}>
            Open shop demo
          </button>
        </nav>
      </header>

      {view === "site" ? (
        <Site onOpenApp={() => setView("app")} />
      ) : (
        <ShopApp
          shopName={shopName}
          dash={dash}
          records={records}
          deadDays={deadDays}
          setDeadDays={setDeadDays}
          tab={tab}
          setTab={setTab}
          query={query}
          setQuery={setQuery}
          filteredStock={filteredStock}
          importMsg={importMsg}
          importErr={importErr}
          fileRef={fileRef}
          onCsvFile={onCsvFile}
          resetSample={resetSample}
          exportReport={exportReport}
        />
      )}

      <footer className="footer">
        <span>BharatFlow — inventory intelligence for independent Indian retailers.</span>
        <span>Prototype build · Not a GST/billing product · Your data stays on this device in this demo</span>
      </footer>
    </div>
  );
}

/* ------------------------------- Website ------------------------------- */

function Site({ onOpenApp }: { onOpenApp: () => void }) {
  // Preview card uses the real engine on the invented sample shop —
// labelled sample data, never presented as a customer result.
  const sample = sampleRecords();
  const d = computeDashboard(sample, 45);
  const sellingValue = sample
    .filter((v) => v.sold30d > 0)
    .reduce((s, v) => s + v.stock * v.costPrice, 0);
  const sellingPct = d.totalInventoryValue > 0 ? (sellingValue / d.totalInventoryValue) * 100 : 0;
  const deadPct = d.deadStockPct;
  const slowPct = Math.max(0, 100 - sellingPct - deadPct);

  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <p className="hero-badge">Retail Intelligence · Clothing &amp; Footwear</p>
          <h1>
            Transform inventory into <span className="teal">profitable growth.</span>
          </h1>
          <p className="hero-sub">
            Understand your stock. Discover opportunities. Make smarter retail decisions — from
            the sales data your billing app already records, without changing it.
          </p>
          <div className="hero-cta">
            <button className="btn btn-growth btn-lg" onClick={onOpenApp}>
              Get Started →
            </button>
            <a className="btn btn-ghost btn-lg" href="#features">
              Explore Platform
            </a>
          </div>

          <div className="preview-card">
            <div className="preview-head">
              <strong>Inventory intelligence preview</strong>
              <span className="sample-pill">Sample data</span>
            </div>
            <div className="preview-kpis">
              <div>
                <span>Inventory value</span>
                <strong>{formatINRShort(d.totalInventoryValue)}</strong>
              </div>
              <div>
                <span>Stock requiring review</span>
                <strong className="warn-text">
                  {d.deadStock.length} items · {formatINRShort(d.deadStockValue)}
                </strong>
              </div>
            </div>
            <div className="health-head">
              <strong>Inventory health</strong>
              <span className="muted">by stock value at cost</span>
            </div>
            <div className="health-bar" aria-label={`Fast-selling ${sellingPct.toFixed(0)} percent, slow-moving ${slowPct.toFixed(0)} percent, dead stock ${deadPct.toFixed(0)} percent`}>
              <span className="seg-seg-blue" style={{ width: `${sellingPct}%` }} />
              <span className="seg-seg-green" style={{ width: `${slowPct}%` }} />
              <span className="seg-seg-amber" style={{ width: `${deadPct}%` }} />
            </div>
            <div className="health-legend">
              <span><i className="dot dot-blue" /> Fast-selling · {sellingPct.toFixed(0)}%</span>
              <span><i className="dot dot-green" /> Slow-moving · {slowPct.toFixed(0)}%</span>
              <span><i className="dot dot-amber" /> Dead stock · {deadPct.toFixed(0)}%</span>
            </div>
            <p className="fine preview-note">
              Illustrative dashboard on invented sample-shop data, not actual customer results.
              Open the demo and upload your own CSV to see your shop.
            </p>
          </div>
        </div>
      </section>

      <section className="band after-hero" id="features">
        <h2>Why shops lose money silently</h2>
        <p className="band-sub">
          A billing app records a sale. It does not tell you that 21 XL white shirts have not
          moved in 47 days, or that your best size will run out in 3 days. That decision support
          is the missing layer — for shops in Guntur, Vijayawada, Tenali, Hyderabad and beyond.
        </p>
        <div className="cards">
          <Feature n="1" title="Dead Stock Intelligence" text="Variants unsold for 30–90 days, valued at cost. See exactly how much money is stuck on your shelves." />
          <Feature n="2" title="Size & Colour Intelligence" text="Which sizes and colours fly off the shelf, and which quietly gather dust — per product." />
          <Feature n="3" title="Smart Reordering" text="Explainable suggestions from your own selling velocity: what to buy, how much, and why." />
          <Feature n="4" title="Profit Intelligence" text="Margin per variant and total stock value at cost — thin-margin stock stops hiding." />
          <Feature n="5" title="Customer Retention" text="Spot inactive customers and bring them back with the right repeat-purchase nudge. (Pilot phase 2)" />
          <Feature n="6" title="Daily Business Summary" text="Sales, low stock, ageing stock and alerts in one simple morning view, in ₹ and your language later." />
        </div>
      </section>

      <section className="band alt" id="how">
        <h2>How it works</h2>
        <div className="steps">
          <Step n="1" title="Export or upload" text="Download our simple template, or upload your existing stock/sales sheet. No need to abandon Vyapar, myBillBook or your current billing app." />
          <Step n="2" title="See your shop clearly" text="Dead stock, low stock, best sizes & colours and reorder list — computed on this device in the demo, with every reason shown." />
          <Step n="3" title="Decide with confidence" text="Discount the dead colours, reorder the hot sizes, stop buying what is already stuck. Then export the report." />
        </div>
        <div className="center">
          <button className="btn btn-primary btn-lg" onClick={onOpenApp}>
            See it with sample shop data →
          </button>
          <p className="fine">Sample data is invented. Upload your own CSV in the demo to see your numbers.</p>
        </div>
      </section>

      <section className="band" id="pricing">
        <h2>Simple pricing we are testing</h2>
        <p className="band-sub">Prices are being validated with shop owners — not locked. Pilot shops help set them.</p>
        <div className="pricing">
          <Price name="Free" amount="₹0" points={["Up to 50 products", "Basic stock view", "1 shop"]} />
          <Price name="Starter" amount="₹299/mo" points={["Up to 500 products", "CSV imports", "Dead-stock alerts"]} hero />
          <Price name="Growth" amount="₹699/mo" points={["Unlimited products*", "Full intelligence", "Reorder suggestions", "Advanced reports"]} />
          <Price name="Business" amount="₹1,499/mo" points={["Multiple staff roles", "Multi-location", "Team reporting"]} />
        </div>
        <p className="fine">* fair-use limits apply later. BharatFlow is not a GST invoicing product; your billing software stays your statutory record.</p>
      </section>

      <section className="band alt">
        <h2>Built with shop owners, in the open</h2>
        <p className="band-sub">
          We are interviewing 30 independent clothing & footwear shops before charging anyone.
          If owners tell us the problem is real and worth paying for, we build. If not, we pivot
          honestly. <strong>Compliments are not validation — paying pilots are.</strong>
        </p>
        <div className="center">
          <button className="btn btn-primary btn-lg" onClick={onOpenApp}>
            Open the demo and judge it yourself
          </button>
        </div>
      </section>
    </main>
  );
}

function Feature({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <article className="card">
      <span className="card-n">{n}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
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

function Price({ name, amount, points, hero }: { name: string; amount: string; points: string[]; hero?: boolean }) {
  return (
    <article className={hero ? "price hero-card" : "price"}>
      <h3>{name}</h3>
      <p className="price-amt">{amount}</p>
      <ul>
        {points.map((p) => (
          <li key={p}>✓ {p}</li>
        ))}
      </ul>
    </article>
  );
}

/* ------------------------------ Shop app ------------------------------ */

interface ShopAppProps {
  shopName: string;
  dash: ReturnType<typeof computeDashboard>;
  records: VariantRecord[];
  deadDays: number;
  setDeadDays: (n: number) => void;
  tab: Tab;
  setTab: (t: Tab) => void;
  query: string;
  setQuery: (s: string) => void;
  filteredStock: VariantRecord[];
  importMsg: string;
  importErr: string;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onCsvFile: (f: File) => void;
  resetSample: () => void;
  exportReport: () => void;
}

function ShopApp(p: ShopAppProps) {
  const { dash } = p;
  return (
    <main className="appwrap">
      <div className="app-head">
        <div>
          <p className="eyebrow dark">Shop app · works on your phone browser</p>
          <h2>{p.shopName}</h2>
          <p className="muted">
            {dash.variantCount} variants · {dash.totalUnits} units in stock · data saved only on this device
          </p>
        </div>
        <div className="app-actions">
          <button className="btn btn-ghost-dark" onClick={p.exportReport}>
            ⬇ Report CSV
          </button>
          <button className="btn btn-ghost-dark" onClick={p.resetSample}>
            Reset sample data
          </button>
        </div>
      </div>

      <div className="controls">
        <label>
          Dead stock if not sold for
          <select value={p.deadDays} onChange={(e) => p.setDeadDays(Number(e.target.value))}>
            {[30, 45, 60, 90].map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
        </label>
        <p className="hint">Try changing this — watch the dead-stock money move. The threshold is a business decision, not magic.</p>
      </div>

      <nav className="tabs" aria-label="Shop app sections">
        <TabBtn active={p.tab === "overview"} onClick={() => p.setTab("overview")} label="Overview" />
        <TabBtn active={p.tab === "dead"} onClick={() => p.setTab("dead")} label={`Dead stock (${dash.deadStock.length})`} />
        <TabBtn active={p.tab === "reorder"} onClick={() => p.setTab("reorder")} label={`Reorder (${dash.reorder.length})`} />
        <TabBtn active={p.tab === "stock"} onClick={() => p.setTab("stock")} label="Stock & sizes" />
        <TabBtn active={p.tab === "import"} onClick={() => p.setTab("import")} label="Import CSV" />
      </nav>

      {p.importMsg && <p className="banner ok">{p.importMsg}</p>}
      {p.importErr && <p className="banner err">{p.importErr}</p>}

      {p.tab === "overview" && (
        <>
          <section className="kpis">
            <Kpi label="Inventory value (at cost)" value={formatINRShort(dash.totalInventoryValue)} sub={formatINR(dash.totalInventoryValue)} />
            <Kpi label="Dead stock stuck" value={formatINRShort(dash.deadStockValue)} sub={`${dash.deadStock.length} variants · ${dash.deadStockPct.toFixed(0)}% of stock value`} danger />
            <Kpi label="Low stock (<14 days cover)" value={String(dash.lowStock.length)} sub="hot sellers running out" warn />
            <Kpi label="Reorder suggestions" value={String(dash.reorder.length)} sub="based on last 30 days sales" />
            <Kpi label="Sold (30 days)" value={`${dash.sold30dUnits} units`} sub={`≈ ${formatINR(dash.sold30dRevenue)} at tag price`} />
            <Kpi label="Margin if all stock sells" value={formatINRShort(dash.expectedMargin)} sub={`${formatINR(dash.totalSellingValue)} at tag prices`} />
          </section>

          <section className="panel">
            <h3>Today's insights</h3>
            {dash.insights.map((ins, i) => (
              <div className="insight" key={i}>
                <div>
                  <strong>{ins.title}</strong>
                  <p>{ins.body}</p>
                </div>
                {ins.amount !== undefined && <span className="insight-amt">{formatINRShort(ins.amount)}</span>}
              </div>
            ))}
          </section>

          <section className="panel">
            <h3>Top sellers — last 30 days</h3>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr><th>Product</th><th>Size</th><th>Colour</th><th>Stock</th><th>Sold 30d</th><th>Days cover</th></tr>
                </thead>
                <tbody>
                  {dash.topSellers.map((v) => (
                    <tr key={v.id}>
                      <td>{v.product}</td><td>{v.size}</td><td>{v.color}</td><td>{v.stock}</td><td>{v.sold30d}</td>
                      <td>{Number.isFinite(daysOfCover(v)) ? Math.round(daysOfCover(v)) + "d" : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {p.tab === "dead" && (
        <section className="panel">
          <h3>Dead stock — not sold in {p.deadDays}+ days</h3>
          <p className="muted">
            Money stuck at cost: <strong>{formatINR(dash.deadStockValue)}</strong>. Suggested actions: discount,
            bundle, staff incentive, or stop reordering this colour/size. Biggest stuck value first.
          </p>
          {dash.deadStock.length === 0 ? (
            <p className="empty">Nothing is dead at this threshold. 🎉 Lower the threshold above to see slower stock.</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr><th>Product</th><th>Size</th><th>Colour</th><th>Stock</th><th>Value at cost</th><th>Not sold for</th><th>Margin</th></tr>
                </thead>
                <tbody>
                  {dash.deadStock.map((v) => (
                    <tr key={v.id}>
                      <td>{v.product}</td><td>{v.size}</td><td>{v.color}</td><td>{v.stock}</td>
                      <td>{formatINR(v.stock * v.costPrice)}</td>
                      <td>{v.daysSinceSale >= 999 ? "never sold" : v.daysSinceSale + " days"}</td>
                      <td>{marginPct(v).toFixed(0)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {p.tab === "reorder" && (
        <section className="panel">
          <h3>Reorder next week — with reasons</h3>
          <p className="muted">Rule: sold in last 30 days and under 21 days of cover. Quantity tops you up to ~30 days of demand. You stay the boss — edit before ordering.</p>
          {dash.reorder.length === 0 ? (
            <p className="empty">No urgent reorders. Stock cover looks fine for everything that is selling.</p>
          ) : (
            <div className="list">
              {dash.reorder.map((r) => (
                <div className="row-card" key={r.variant.id}>
                  <div>
                    <strong>{r.variant.product}</strong> · {r.variant.size} · {r.variant.color}
                    <p className="muted">{r.reason}</p>
                  </div>
                  <span className="badge">Order ~{r.suggestedQty}</span>
                </div>
              ))}
            </div>
          )}
          {dash.lowMargin.length > 0 && (
            <>
              <h4 className="subhead">Also check: thin margin (&lt;15%)</h4>
              <p className="muted">
                {dash.lowMargin.map((v) => `${v.product} (${v.size}, ${v.color}, ${marginPct(v).toFixed(0)}%)`).join(" · ")}
              </p>
            </>
          )}
        </section>
      )}

      {p.tab === "stock" && (
        <>
          <section className="panel">
            <h3>Size intelligence</h3>
            <BarList stats={dash.sizeStats} />
            <h3 className="subhead">Colour intelligence</h3>
            <BarList stats={dash.colorStats} />
            <p className="fine">Bar = units sold in 30 days. Sell-through = sold ÷ (sold + stock) — a quick proxy until we have full purchase history.</p>
          </section>

          <section className="panel">
            <h3>All stock</h3>
            <input
              className="search"
              placeholder="Search product, size, colour… e.g. XL, Navy, Running"
              value={p.query}
              onChange={(e) => p.setQuery(e.target.value)}
            />
            <div className="table-scroll">
              <table>
                <thead>
                  <tr><th>Product</th><th>Cat.</th><th>Size</th><th>Colour</th><th>Stock</th><th>Cost</th><th>Price</th><th>Sold 30d</th><th>Last sale</th></tr>
                </thead>
                <tbody>
                  {p.filteredStock.map((v) => (
                    <tr key={v.id} className={v.daysSinceSale >= p.deadDays && v.stock > 0 ? "is-dead" : ""}>
                      <td>{v.product}</td><td>{v.category}</td><td>{v.size}</td><td>{v.color}</td><td>{v.stock}</td>
                      <td>{formatINR(v.costPrice)}</td><td>{formatINR(v.sellingPrice)}</td><td>{v.sold30d}</td>
                      <td>{v.daysSinceSale >= 999 ? "never" : v.daysSinceSale + "d ago"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="fine">Highlighted rows are dead stock at the current {p.deadDays}-day threshold.</p>
          </section>
        </>
      )}

      {p.tab === "import" && (
        <section className="panel">
          <h3>Import your stock &amp; sales (CSV)</h3>
          <p className="muted">
            Step 1: download the template and fill it from your billing software / stock register.
            Step 2: upload it here. Everything is computed on this device in this prototype — nothing is uploaded anywhere.
          </p>
          <div className="import-actions">
            <button
              className="btn btn-primary"
              onClick={() =>
                download(
                  "bharatflow-template.csv",
                  SAMPLE_CSV_HEADER + "\nExample Shirt,Clothing,M,Navy,12,420,799,20,2\n",
                )
              }
            >
              ⬇ Download template CSV
            </button>
            <button className="btn btn-ghost-dark" onClick={() => p.fileRef.current?.click()}>
              ⬆ Upload my CSV
            </button>
            <button className="btn btn-ghost-dark" onClick={() => download("bharatflow-current-data.csv", recordsToCsv(p.records))}>
              ⬇ Download current data
            </button>
          </div>
          <input
            ref={p.fileRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) p.onCsvFile(f);
              e.target.value = "";
            }}
          />
          <details className="cols">
            <summary>Expected columns</summary>
            <code>{SAMPLE_CSV_HEADER}</code>
            <p className="fine">
              Required: product, stock. Strongly recommended: size, color, cost_price, selling_price,
              sold_last_30_days, days_since_last_sale. Category is optional. Column names are forgiving
              (Qty, Price, Colour…) in this prototype; mapping real Vyapar exports comes after shop interviews.
            </p>
          </details>
        </section>
      )}
    </main>
  );
}

function TabBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button className={active ? "tab active" : "tab"} onClick={onClick}>
      {label}
    </button>
  );
}

function Kpi({ label, value, sub, danger, warn }: { label: string; value: string; sub: string; danger?: boolean; warn?: boolean }) {
  return (
    <div className={danger ? "kpi danger" : warn ? "kpi warn" : "kpi"}>
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}</span>
      <span className="kpi-sub">{sub}</span>
    </div>
  );
}

function BarList({ stats }: { stats: { key: string; sold30d: number; stock: number; sellThrough: number }[] }) {
  const max = Math.max(1, ...stats.map((s) => s.sold30d));
  return (
    <div className="bars">
      {stats.map((s) => (
        <div className="bar-row" key={s.key}>
          <span className="bar-key">{s.key}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(s.sold30d / max) * 100}%` }} />
          </div>
          <span className="bar-meta">
            {s.sold30d} sold · {s.stock} in stock · {(s.sellThrough * 100).toFixed(0)}% sell-through
          </span>
        </div>
      ))}
    </div>
  );
}
