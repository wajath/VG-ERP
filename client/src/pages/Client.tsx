import { useMemo, useState } from "react";
import { Building2, Fuel, FileDown, ShieldCheck, Receipt, MapPin, Banknote, CircleCheck, Gauge, CalendarClock, Headset, Send, Download, Eye, PhoneCall, Clock3, FileBadge, Leaf } from "lucide-react";
import { GENERATORS, CONTRACTS, fmtAED } from "../lib/seed";
import { SectionHead, Pill, Modal, FuelGauge, Bar } from "../components/ui";
import { MiniMap } from "./Overview";

const TABS = [
  { id: "overview", label: "Fleet Overview" },
  { id: "runtime", label: "Runtime Analytics" },
  { id: "billing", label: "Billing & Invoices" },
  { id: "vault", label: "Compliance Vault" },
  { id: "support", label: "Support & Requests" },
] as const;
type TabId = typeof TABS[number]["id"];

const DAYS = ["Tue 02", "Wed 03", "Thu 04", "Fri 05", "Sat 06", "Sun 07", "Mon 08"];

// deterministic 7-day runtime history per unit tag (stable across reloads)
const weekHours = (tag: string) => {
  let h = 7;
  for (const c of tag) h = (h * 31 + c.charCodeAt(0)) % 997;
  return Array.from({ length: 7 }, (_, i) => {
    const v = (h * (i + 3) * 7919 + i * 137) % 100;
    return Math.round(6 + (v % 19)); // 6–24 h/day
  });
};

export default function Client({ toast }: { toast: (m: string) => void }) {
  const [cust, setCust] = useState(CONTRACTS[1].customer);
  const [tab, setTab] = useState<TabId>("overview");
  const [fuelReq, setFuelReq] = useState(false);
  const [fuelUnit, setFuelUnit] = useState<string>("");
  const [litres, setLitres] = useState(800);
  const [urgency, setUrgency] = useState<"Standard" | "Emergency">("Standard");
  const [unitTag, setUnitTag] = useState<string | null>(null);
  const [vaultCat, setVaultCat] = useState("All");
  const [preview, setPreview] = useState<string | null>(null);
  const [openInv, setOpenInv] = useState<string | null>(null);
  const [reqPri, setReqPri] = useState("P2 · Urgent");
  const [reqCat, setReqCat] = useState("Fuel top-up");
  const [reqMsg, setReqMsg] = useState("");
  const [myReqs, setMyReqs] = useState([
    { id: "CR-8814", cat: "ATS nuisance alarm", st: "Engineer on site · ETA 12 min", pri: "P1 · Critical", when: "Today 08:15" },
    { id: "CR-8792", cat: "Canopy cleaning + touch-up", st: "Scheduled · Fri 12 Sep", pri: "P3 · Routine", when: "03 Sep" },
  ]);

  const contract = CONTRACTS.find(c => c.customer === cust) ?? CONTRACTS[1];
  const fleet = useMemo(() => {
    const u = GENERATORS.filter(g => contract.units.includes(g.tag));
    return u.length ? u : GENERATORS.slice(10, 13);
  }, [contract]);
  const focus = fleet.find(g => g.tag === unitTag) ?? fleet[0];
  const focusWeek = useMemo(() => weekHours(focus.tag), [focus.tag]);
  const focusTotal = focusWeek.reduce((s, h) => s + h, 0);
  const availability = (98.4 + ((focus.tag.length * 7) % 14) / 10).toFixed(1);

  const invoices = [
    { id: "INV-2026-0841", period: "August 2026 · Prime power · 24-hr", amt: contract.monthVal, st: "Paid · 28 Aug", lines: [["Prime power rental — 31 days", contract.monthVal / 1.05], ["Meter overage — 0h", 0]] as [string, number][] },
    { id: "INV-2026-0873", period: "September 2026 · Prime power · 24-hr", amt: contract.monthVal, st: "Open · due 15 Sep", lines: [["Prime power rental — 1–8 Sep accrued", contract.monthVal / 1.05], ["ATS call-out — 1 visit", 0]] as [string, number][] },
    { id: "INV-2026-0874", period: "Meter overage · 38h beyond allowance", amt: 38 * 45, st: "Open · due 15 Sep", lines: [["Runtime overage — 38h × AED 45", 38 * 45 / 1.05]] as [string, number][] },
  ];
  const openBal = invoices.filter(i => i.st.includes("Open")).reduce((s, i) => s + i.amt, 0);

  const DOCS = [
    { t: "Load Bank Test Certificate", ref: "LBT-2026-1184", cat: "Load Bank", meta: "BS 5514 · 110% soak · 60-min hold", issued: "22 Aug 2026", expiry: "22 Aug 2027", status: "Valid", size: "2.4 MB", Icon: ShieldCheck, unit: focus.tag },
    { t: "Load Bank Test Certificate", ref: "LBT-2026-1092", cat: "Load Bank", meta: "BS 5514 · annual re-certification", issued: "14 May 2026", expiry: "14 May 2027", status: "Valid", size: "2.1 MB", Icon: ShieldCheck, unit: fleet[1]?.tag ?? focus.tag },
    { t: "Third-Party Safety Approval", ref: "TUV-2026-0731", cat: "Safety", meta: "TÜV Nord · electrical + lifting points", issued: "02 Mar 2026", expiry: "02 Mar 2027", status: "Valid", size: "3.8 MB", Icon: CircleCheck, unit: "Fleet-wide" },
    { t: "Acoustic & Environmental Compliance", ref: "ENV-2026-0455", cat: "Safety", meta: "68 dB(A) @ 7 m · municipality permit", issued: "19 Jun 2026", expiry: "19 Dec 2026", status: "Renews in 102 days", size: "1.2 MB", Icon: Leaf, unit: focus.tag },
    { t: "Insurance & Liability Cover", ref: "INS-2026-PL88", cat: "Commercial", meta: "AED 10M public liability · hired-in plant", issued: "01 Jan 2026", expiry: "31 Dec 2026", status: "Valid", size: "0.9 MB", Icon: FileBadge, unit: "Fleet-wide" },
    { t: "VAT Invoice Pack — Q3 2026", ref: "VAT-Q3-2026", cat: "Commercial", meta: "TRN 100224455600003 · 14 documents", issued: "01 Sep 2026", expiry: "Archived 5 yrs", status: "Valid", size: "6.7 MB", Icon: Receipt, unit: contract.id },
  ];
  const vaultList = DOCS.filter(d => vaultCat === "All" || d.cat === vaultCat);
  const previewDoc = DOCS.find(d => d.ref === preview);

  const callOut = urgency === "Emergency" ? 450 : 250;
  const fuelTotal = Math.round(litres * 3.1 + callOut);
  const eta = urgency === "Emergency" ? "25 min priority" : "47 min standard";

  return (
    <div className="space-y-5">
      {/* prestige banner */}
      <div className="rounded-2xl overflow-hidden border border-[rgba(212,175,55,0.4)]">
        <div className="forest-panel px-6 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(160deg,#DFBE6C,#9A7B3F)" }}><Building2 size={22} className="text-[#0A1914]" /></div>
            <div>
              <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">Client Executive Portal · Switchable Preview</div>
              <div className="font-editorial text-[26px] sm:text-[30px] text-[#FBF9F5] font-semibold leading-tight">Welcome, Project Director</div>
              <div className="text-[11.5px] text-[#F3EFEA]/55 mt-1">Acct. manager <b className="text-[#F3EFEA]">{contract.manager}</b> · 24/7 hotline <b className="text-[#DFBE6C] font-mono2">800-POWER</b> · SLA Tier 1 · 15-min dispatch</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#F3EFEA]/60 font-semibold">Viewing as</span>
            <select value={cust} onChange={e => { setCust(e.target.value); setUnitTag(null); }} className="input-dark min-w-[220px]">
              {CONTRACTS.slice(0, 8).map(c => <option key={c.id} className="text-black">{c.customer}</option>)}
            </select>
          </div>
        </div>
        <div className="bg-[#FBF9F5] px-6 sm:px-8 py-4 flex flex-wrap items-center gap-x-8 gap-y-2 text-[12.5px] border-t border-[#C5A059]/40">
          <span><b>{contract.id}</b> · {contract.billing}</span>
          <span className="font-mono2">{contract.kvaTotal.toLocaleString()} kVA across {contract.units.length} unit(s)</span>
          <span className="flex items-center gap-1.5"><MapPin size={12} /> {contract.site}</span>
          <Pill tone="green">{contract.status}</Pill>
          <span className="ml-auto hidden md:flex items-center gap-1.5 text-[11.5px] text-stone-500"><Clock3 size={12} /> {contract.start} → {contract.end} · renews in 83 days</span>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[["Leased Capacity", `${contract.kvaTotal.toLocaleString()} kVA`, `${fleet.length} unit(s) live · ${contract.billing}`],
          ["Runtime · Last 7 days", `${fleet.reduce((s, u) => s + weekHours(u.tag).reduce((a, b) => a + b, 0), 0)}h`, `Availability ${availability}% · zero unplanned stops`],
          ["Open Balance", fmtAED(openBal), "2 invoices · due 15 Sep · VAT incl."],
          ["Next Planned Service", "Fri 12 Sep · 09:00", "250-hr lube · no shutdown required"]].map(([a, b, c]) => (
          <div key={a} className="cream-card rounded-2xl p-5"><div className="text-[9.5px] tracking-luxe-sm font-bold text-[#8a7a5a] uppercase">{a}</div><div className="kpi-num text-[30px] text-[#0A1914] mt-1.5">{b}</div><div className="text-[11px] text-stone-500 mt-1">{c}</div></div>
        ))}
      </div>

      {/* tab bar */}
      <div className="cream-card rounded-2xl p-2 flex gap-1.5 overflow-x-auto scroll-thin">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex-1 min-w-[150px] text-[12.5px] font-bold px-4 py-2.5 rounded-xl border transition-all whitespace-nowrap ${tab === t.id ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-transparent text-stone-500 hover:text-[#0A1914] hover:bg-stone-900/5"}`}>{t.label}</button>
        ))}
      </div>

      {/* ── OVERVIEW ─────────────────────────────────────────── */}
      {tab === "overview" && (
        <div className="grid xl:grid-cols-5 gap-4 sm:gap-5">
          <div className="xl:col-span-3 cream-card rounded-2xl p-5 sm:p-6">
            <SectionHead eyebrow="Leased Assets" title="Your fleet on interactive map" desc="Live position, fuel and runtime for every unit on your contract. Select a unit for its dossier." />
            <MiniMap light />
            <div className="mt-4 space-y-2.5">
              {fleet.map(g => {
                const on = focus.tag === g.tag;
                return (
                  <button key={g.id} onClick={() => setUnitTag(g.tag)} className={`w-full text-left rounded-xl border p-4 flex flex-wrap items-center gap-4 transition-all ${on ? "border-[#C5A059] bg-[#DFBE6C]/10 shadow-md shadow-[#C5A059]/10" : "border-stone-200 bg-white hover:border-[#C5A059]/60"}`}>
                    <div className="flex-1 min-w-[160px]"><div className="font-mono2 text-[13px] font-bold">{g.tag} {on && <span className="text-[9px] font-sans font-bold tracking-luxe-sm text-[#7a5f16] ml-1">● SELECTED</span>}</div><div className="text-[11.5px] text-stone-500">{g.manufacturer} {g.engine} · {g.kva} kVA · {g.site}</div></div>
                    <div className="w-36"><FuelGauge pct={g.fuel} /></div>
                    <div className="text-[12px]"><span className="text-stone-500">Today</span> <b className="font-mono2">{g.todayHours}h</b> · <span className="text-stone-500">Cycle</span> <b className="font-mono2">{g.cycleHours.toLocaleString()}h</b></div>
                    <Pill tone="green">● Running</Pill>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="xl:col-span-2 space-y-4">
            {/* focused unit dossier */}
            <div className="cream-card rounded-2xl p-5">
              <div className="text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase">Unit Dossier</div>
              <div className="font-mono2 text-[16px] font-bold mt-1">{focus.tag}</div>
              <div className="text-[12px] text-stone-500">{focus.manufacturer} {focus.engine} · {focus.canopy}</div>
              <div className="mt-3"><FuelGauge pct={focus.fuel} /></div>
              <div className="text-[11.5px] text-stone-500 mt-1.5">≈ {(focus.fuel * 9).toFixed(0)} L aboard · {(focus.kva * 0.22).toFixed(0)} L/h @ 75% load · {(focus.fuel / 100 * 9 / (focus.kva * 0.22) * 10).toFixed(0)}h autonomy</div>
              <div className="mt-3"><div className="flex justify-between text-[11px] font-bold mb-1"><span className="flex items-center gap-1"><Gauge size={12} /> 7-DAY RUNTIME · {focusTotal}h</span><span className="font-mono2">Avail {availability}%</span></div>
                <div className="flex items-end gap-1.5 h-20">
                  {focusWeek.map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1" title={`${DAYS[i]} · ${h}h`}>
                      <span className="text-[9px] font-mono2 font-bold text-[#7a5f16]">{h}h</span>
                      <div className="w-full rounded-t-md" style={{ height: `${(h / 24) * 100}%`, minHeight: 6, background: "linear-gradient(180deg,#DFBE6C,#9A7B3F)" }} />
                    </div>
                  ))}
                </div>
                <div className="flex gap-1.5 mt-1">{DAYS.map(d => <span key={d} className="flex-1 text-center text-[8.5px] font-bold text-stone-400">{d.split(" ")[1]}</span>)}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <button onClick={() => { setFuelUnit(focus.tag); setFuelReq(true); }} className="rounded-lg border border-[#0F241D] py-2 text-[11.5px] font-bold hover:bg-[#0F241D] hover:text-[#DFBE6C] transition-all flex items-center justify-center gap-1"><Fuel size={13} /> FUEL TOP-UP</button>
                <button onClick={() => { setTab("support"); setReqCat("Breakdown / fault"); }} className="rounded-lg border border-stone-300 py-2 text-[11.5px] font-bold text-stone-600 hover:border-[#C5A059] transition-all">REPORT FAULT</button>
              </div>
            </div>

            {/* fuel top-up */}
            <div className="rounded-2xl forest-panel border border-[rgba(212,175,55,0.35)] p-5 text-[#F3EFEA]">
              <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">Emergency Fuel Top-Up</div>
              <div className="font-editorial text-[24px] font-semibold">Request a bowser</div>
              <div className="mt-3 flex items-center gap-3">
                <Fuel size={26} className="text-[#DFBE6C] shrink-0" />
                <div className="flex-1"><Bar pct={focus.fuel} color="linear-gradient(90deg,#9A7B3F,#DFBE6C)" /><div className="text-[11px] text-[#F3EFEA]/55 mt-1">{focus.tag} · {focus.fuel}% · ≈ 9h autonomy at current load</div></div>
              </div>
              <button onClick={() => { setFuelUnit(focus.tag); setFuelReq(true); }} className="mt-4 w-full btn-gold rounded-xl py-2.5 text-[13px] font-bold">REQUEST TOP-UP DISPATCH</button>
              <div className="text-[11px] text-[#F3EFEA]/50 mt-2 text-center">Standard 47 min · Emergency 25 min · metered + VAT receipt</div>
            </div>

            {/* invoices teaser */}
            <div className="cream-card rounded-2xl p-5">
              <div className="flex items-center justify-between"><div className="text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase">Open Invoices</div><button onClick={() => setTab("billing")} className="text-[11px] font-bold text-[#7a5f16]">VIEW ALL →</button></div>
              <div className="font-editorial text-[22px] font-semibold">Billing & payment</div>
              <div className="mt-3 space-y-2">
                {invoices.slice(1).map(i => (
                  <div key={i.id} className="rounded-xl cream-card-deep p-3.5">
                    <div className="flex justify-between gap-2"><span className="font-mono2 text-[12px] font-bold">{i.id}</span><Pill tone="amber">{i.st}</Pill></div>
                    <div className="flex justify-between items-center mt-1.5"><b className="font-mono2 text-[15px]">{fmtAED(i.amt)}</b>
                      <button onClick={() => toast(`${i.id} · secure card / bank transfer opened`)} className="text-[11px] font-bold border border-[#0F241D] rounded-lg px-3 py-1.5 hover:bg-[#0F241D] hover:text-[#DFBE6C] flex items-center gap-1"><Banknote size={12} /> PAY NOW</button></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── RUNTIME ──────────────────────────────────────────── */}
      {tab === "runtime" && (
        <div className="grid xl:grid-cols-5 gap-4 sm:gap-5">
          <div className="xl:col-span-3 cream-card rounded-2xl p-5 sm:p-6">
            <SectionHead eyebrow="Runtime Analytics" title="Verified operating hours" desc="Daily runtime per unit · IoT telematics reconciled with technician meter photos. Export-ready for your progress claims." action={<button onClick={() => toast(`Runtime log exported · ${contract.id} · CSV + signed PDF`)} className="btn-gold rounded-xl px-4 py-2 text-[12px] font-bold flex items-center gap-1.5"><Download size={13} /> EXPORT LOG</button>} />
            <div className="flex flex-wrap gap-2 mb-4">
              {fleet.map(g => <button key={g.id} onClick={() => setUnitTag(g.tag)} className={`font-mono2 text-[11.5px] font-bold px-3.5 py-2 rounded-full border transition-all ${focus.tag === g.tag ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-500 hover:border-[#C5A059]"}`}>{g.tag}</button>)}
            </div>
            <div className="rounded-xl bg-[#0F241D] p-5 border border-[#C5A059]/40">
              <div className="flex justify-between items-baseline"><span className="font-mono2 text-[13px] font-bold text-[#F3EFEA]">{focus.tag}</span><span className="font-editorial text-[26px] text-[#DFBE6C] font-semibold">{focusTotal}h <span className="text-[12px] font-sans font-medium text-[#F3EFEA]/50">/ 7 days</span></span></div>
              <div className="flex items-end gap-2.5 h-44 mt-4">
                {focusWeek.map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10.5px] font-mono2 font-bold text-[#DFBE6C]">{h}h</span>
                    <div className="w-full rounded-t-lg relative" style={{ height: `${(h / 24) * 100}%`, minHeight: 10, background: "linear-gradient(180deg,#E8D189,#9A7B3F)" }} />
                    <span className="text-[9.5px] font-bold text-[#F3EFEA]/55">{DAYS[i]}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[11px] text-[#F3EFEA]/55 font-mono2"><span>◈ IoT feed Δ field log ≤ 3h — reconciled</span><span>◈ Allowance {contract.billing.includes("24") ? "unlimited prime" : "shift-capped"} · overage AED 45/h</span></div>
            </div>
            <div className="grid sm:grid-cols-3 gap-2.5 mt-3">
              {[["Availability", `${availability}%`, "Zero unplanned stops"], ["Avg. load factor", "71%", "Prime-rated · healthy band"], ["Next service", "Fri 12 Sep", "250-hr lube · no shutdown"]].map(([a, b, c]) => (
                <div key={a} className="rounded-xl cream-card-deep p-4"><div className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">{a}</div><div className="font-editorial text-[24px] font-semibold mt-0.5">{b}</div><div className="text-[11px] text-stone-500">{c}</div></div>
              ))}
            </div>
          </div>
          <div className="xl:col-span-2 space-y-4">
            <div className="cream-card rounded-2xl p-5">
              <div className="text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase">All Leased Units · 7-day totals</div>
              <div className="mt-3 space-y-2.5">
                {fleet.map(g => {
                  const t = weekHours(g.tag).reduce((a, b) => a + b, 0);
                  return (
                    <button key={g.id} onClick={() => setUnitTag(g.tag)} className="w-full text-left">
                      <div className="flex justify-between text-[12px] mb-1"><span className="font-mono2 font-bold">{g.tag}</span><span className="font-mono2 text-stone-500">{t}h · {g.fuel}% fuel</span></div>
                      <Bar pct={(t / 168) * 100} />
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="rounded-2xl forest-panel border border-[rgba(212,175,55,0.35)] p-5 text-[#F3EFEA]">
              <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase flex items-center gap-1.5"><CalendarClock size={12} /> Service Calendar</div>
              <div className="mt-2.5 space-y-2 text-[12.5px]">
                {[["Fri 12 Sep · 09:00", `${focus.tag} — 250-hr lube · 90 min · no shutdown`], ["Mon 22 Sep · 14:00", "ATS transfer re-test · witnessed · 20 min"], ["Oct window", "1,000-hr filter service · scheduled around pour programme"]].map(([d, s]) => (
                  <div key={d} className="rounded-lg border border-[rgba(212,175,55,0.25)] bg-white/[0.04] p-3"><div className="font-bold text-[#DFBE6C] font-mono2 text-[11.5px]">{d}</div><div className="text-[#F3EFEA]/65 mt-0.5">{s}</div></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── BILLING ──────────────────────────────────────────── */}
      {tab === "billing" && (
        <div className="grid xl:grid-cols-3 gap-4 sm:gap-5">
          <div className="xl:col-span-2 cream-card rounded-2xl p-5 sm:p-6">
            <SectionHead eyebrow="Billing & Invoices" title="Transparent commercial ledger" desc="Every invoice shows its VAT build-up. Tap a row to expand line items, then pay or download." />
            <div className="space-y-2.5">
              {invoices.map(i => {
                const open = openInv === i.id;
                const sub = i.lines.reduce((s, l) => s + l[1], 0);
                const vat = i.amt - sub;
                return (
                  <div key={i.id} className={`rounded-xl border bg-white overflow-hidden ${open ? "border-[#C5A059]" : "border-stone-200"}`}>
                    <button onClick={() => setOpenInv(open ? null : i.id)} className="w-full text-left p-4 flex flex-wrap items-center gap-3">
                      <div className="flex-1 min-w-[180px]"><div className="font-mono2 text-[13px] font-bold">{i.id}</div><div className="text-[11.5px] text-stone-500">{i.period}</div></div>
                      <Pill tone={i.st.includes("Paid") ? "green" : "amber"}>{i.st}</Pill>
                      <b className="font-mono2 text-[16px]">{fmtAED(i.amt)}</b>
                      <span className="text-[11px] font-bold text-[#7a5f16]">{open ? "▴" : "▾"}</span>
                    </button>
                    {open && (
                      <div className="px-4 pb-4">
                        <div className="rounded-lg cream-card-deep p-3.5 text-[12.5px] space-y-1.5">
                          {i.lines.map(([l, v]) => <div key={l} className="flex justify-between"><span className="text-stone-600">{l}</span><b className="font-mono2">{fmtAED(Math.round(v))}</b></div>)}
                          <div className="flex justify-between"><span className="text-stone-600">VAT 5%</span><b className="font-mono2">{fmtAED(Math.round(vat))}</b></div>
                          <div className="tick-line" />
                          <div className="flex justify-between text-[13.5px]"><span className="font-bold">Total incl. VAT</span><b className="font-mono2 text-[#7a5f16]">{fmtAED(i.amt)}</b></div>
                        </div>
                        <div className="flex gap-2 mt-2.5">
                          {!i.st.includes("Paid") && <button onClick={() => toast(`${i.id} · secure card / bank transfer opened`)} className="flex-1 btn-gold rounded-lg py-2 text-[12px] font-bold flex items-center justify-center gap-1.5"><Banknote size={13} /> PAY {fmtAED(i.amt)}</button>}
                          <button onClick={() => toast(`${i.id} · VAT invoice PDF downloaded`)} className="flex-1 rounded-lg border border-[#0F241D] py-2 text-[12px] font-bold hover:bg-[#0F241D] hover:text-[#DFBE6C] transition-all flex items-center justify-center gap-1.5"><FileDown size={13} /> VAT INVOICE PDF</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#0F241D] text-[#F3EFEA] p-5 border border-[#C5A059]/40">
              <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold">STATEMENT · SEPTEMBER 2026</div>
              <div className="font-editorial text-[34px] font-semibold text-[#DFBE6C] mt-1">{fmtAED(openBal)}</div>
              <div className="text-[12px] text-[#F3EFEA]/55">Open balance · due 15 Sep · 2 documents</div>
              <div className="mt-3"><Bar pct={33} color="linear-gradient(90deg,#9A7B3F,#DFBE6C)" /></div>
              <div className="text-[11px] text-[#F3EFEA]/55 mt-1.5">67% of Q3 billed value settled within terms — exemplary standing.</div>
              <button onClick={() => toast(`Statement + remittance advice emailed to AP`)} className="mt-3 w-full rounded-xl border border-[rgba(212,175,55,0.5)] text-[#DFBE6C] py-2.5 text-[12px] font-bold hover:bg-[rgba(212,175,55,0.12)]">EMAIL STATEMENT PACK</button>
            </div>
            <div className="cream-card rounded-2xl p-5">
              <div className="text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase">Contract Terms at a Glance</div>
              <div className="mt-2.5 space-y-1.5 text-[12.5px]">
                {[["Billing mode", contract.billing], ["Day rate", fmtAED(contract.dayRate)], ["Overage rate", "AED 45 / meter-hour"], ["Fuel", contract.fuelIncluded ? "Included @ 75% curve" : "Client-supplied · weekly recon."], ["Payment terms", "30 days · 2% early-pay discount"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3"><span className="text-stone-500">{k}</span><b className="text-right">{v}</b></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── VAULT ────────────────────────────────────────────── */}
      {tab === "vault" && (
        <div className="cream-card rounded-2xl p-5 sm:p-6">
          <SectionHead eyebrow="Compliance & Safety Vault" title="Audit-ready documentation" desc="Load bank certificates, third-party approvals and VAT packs — preview any document, then download the signed PDF."
            action={<button onClick={() => toast("Full vault pack (6 docs · 18 MB) preparing · link emailed")} className="btn-gold rounded-xl px-4 py-2 text-[12px] font-bold flex items-center gap-1.5"><Download size={13} /> DOWNLOAD FULL PACK</button>} />
          <div className="flex flex-wrap gap-2 mb-4">
            {["All", "Load Bank", "Safety", "Commercial"].map(c => <button key={c} onClick={() => setVaultCat(c)} className={`text-[12px] font-bold px-4 py-2 rounded-full border ${vaultCat === c ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-500 hover:border-[#C5A059]"}`}>{c}</button>)}
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
            {vaultList.map(d => (
              <div key={d.ref} className="rounded-xl border border-stone-200 bg-white p-4 hover:border-[#C5A059] hover:shadow-lg hover:shadow-[#C5A059]/10 transition-all">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#0F241D] flex items-center justify-center shrink-0"><d.Icon size={17} className="text-[#DFBE6C]" /></span>
                  <div className="flex-1 min-w-0"><div className="text-[13px] font-bold leading-snug">{d.t}</div><div className="font-mono2 text-[10.5px] text-stone-500 mt-0.5">{d.ref} · {d.size}</div></div>
                </div>
                <div className="text-[11.5px] text-stone-500 mt-2.5">{d.meta}</div>
                <div className="text-[11px] text-stone-500 mt-1 font-mono2">Unit {d.unit} · issued {d.issued}</div>
                <div className="flex items-center justify-between mt-2.5">
                  <Pill tone={d.status === "Valid" ? "green" : "amber"}>{d.status === "Valid" ? "✓ " : "◷ "}{d.status}</Pill>
                  <span className="text-[10.5px] text-stone-400 font-mono2">exp. {d.expiry}</span>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setPreview(d.ref)} className="flex-1 rounded-lg border border-stone-300 py-1.5 text-[11.5px] font-bold hover:border-[#C5A059] flex items-center justify-center gap-1"><Eye size={12} /> PREVIEW</button>
                  <button onClick={() => toast(`${d.ref} downloaded · digitally signed PDF`)} className="flex-1 btn-gold rounded-lg py-1.5 text-[11.5px] font-bold flex items-center justify-center gap-1"><FileDown size={12} /> PDF</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SUPPORT ──────────────────────────────────────────── */}
      {tab === "support" && (
        <div className="grid xl:grid-cols-2 gap-4 sm:gap-5">
          <div className="cream-card rounded-2xl p-5 sm:p-6">
            <SectionHead eyebrow="Raise a Request" title="Direct line to operations" desc="Emergency fuel, breakdowns and routine service — triaged in under 5 minutes, 24/7." />
            <div className="grid sm:grid-cols-2 gap-2.5">
              <div><div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Priority</div>
                <div className="flex flex-col gap-1.5">{["P1 · Critical blackout", "P2 · Urgent", "P3 · Routine"].map(p => <button key={p} onClick={() => setReqPri(p)} className={`text-left text-[12px] font-bold px-3.5 py-2 rounded-lg border ${reqPri === p ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-500"}`}>{p}</button>)}</div></div>
              <div><div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Category</div>
                <div className="flex flex-col gap-1.5">{["Fuel top-up", "Breakdown / fault", "Planned service", "Documentation"].map(c => <button key={c} onClick={() => setReqCat(c)} className={`text-left text-[12px] font-bold px-3.5 py-2 rounded-lg border ${reqCat === c ? "border-[#C5A059] text-[#7a5f16] bg-[#DFBE6C]/15" : "border-stone-300 text-stone-500"}`}>{c}</button>)}</div></div>
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mt-3 mb-1.5">Unit (optional)</div>
            <div className="flex flex-wrap gap-1.5">{fleet.map(g => <button key={g.id} onClick={() => setUnitTag(g.tag)} className={`font-mono2 text-[11px] font-bold px-3 py-1.5 rounded-full border ${focus.tag === g.tag ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-500"}`}>{g.tag}</button>)}</div>
            <textarea value={reqMsg} onChange={e => setReqMsg(e.target.value)} rows={3} placeholder="Describe the requirement — site contact, gate, load affected…" className="input-luxe w-full mt-3 resize-none" />
            <button onClick={() => { if (!reqMsg.trim()) { toast("Describe the requirement first"); return; } setMyReqs(r => [{ id: `CR-${8820 + r.length}`, cat: `${reqCat} — ${reqMsg.slice(0, 42)}`, st: "Triaging · response < 5 min", pri: reqPri, when: "Just now" }, ...r]); setReqMsg(""); toast("Request logged · duty engineer paged"); }} className="mt-3 w-full btn-gold rounded-xl py-3 text-[13px] font-bold flex items-center justify-center gap-2"><Send size={14} /> SUBMIT REQUEST · {reqPri.split(" ")[0]}</button>
            <div className="mt-2.5 flex items-center justify-center gap-2 text-[11.5px] text-stone-500"><PhoneCall size={12} /> Prefer voice? 24/7 hotline <b className="font-mono2 text-[#0A1914]">800-POWER</b> · avg pickup 11s</div>
          </div>
          <div className="space-y-4">
            <div className="cream-card rounded-2xl p-5 sm:p-6">
              <div className="text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase flex items-center gap-1.5"><Headset size={12} /> My Requests</div>
              <div className="mt-3 space-y-2">
                {myReqs.map(r => (
                  <div key={r.id} className="rounded-xl border border-stone-200 bg-white p-3.5">
                    <div className="flex items-center justify-between gap-2"><span className="font-mono2 text-[11.5px] font-bold">{r.id} · {r.when}</span><Pill tone={r.pri.includes("P1") ? "red" : r.pri.includes("P2") ? "amber" : "grey"}>{r.pri}</Pill></div>
                    <div className="text-[12.5px] font-bold mt-1">{r.cat}</div>
                    <div className="text-[11.5px] text-emerald-800 font-semibold mt-0.5">◉ {r.st}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl forest-panel border border-[rgba(212,175,55,0.35)] p-5 text-[#F3EFEA]">
              <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">Your Account Team</div>
              <div className="mt-2.5 space-y-2">
                {[[contract.manager, "Key Account Executive · commercial + renewals"], ["Ahmed Khan", "Senior Field Engineer · site lead"], ["Duty Controller", "24/7 dispatch · 800-POWER ext. 1"]].map(([n, r]) => (
                  <div key={n} className="flex items-center gap-3 rounded-lg border border-[rgba(212,175,55,0.22)] bg-white/[0.03] p-2.5">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold text-[#0A1914] shrink-0" style={{ background: "linear-gradient(160deg,#F3EFEA,#D9CDBB)" }}>{n.split(" ").map(x => x[0]).slice(0, 2).join("")}</div>
                    <div className="flex-1"><div className="text-[12.5px] font-bold">{n}</div><div className="text-[11px] text-[#F3EFEA]/50">{r}</div></div>
                    <button onClick={() => toast(`Secure call connecting · ${n}`)} className="p-2 rounded-lg border border-[rgba(212,175,55,0.5)] text-[#DFBE6C] hover:bg-[rgba(212,175,55,0.15)]"><PhoneCall size={14} /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* fuel modal */}
      <Modal open={fuelReq} onClose={() => setFuelReq(false)} title="Emergency Fuel Top-Up">
        <div className="space-y-4 text-[13px]">
          <div><div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Deliver to unit</div>
            <div className="flex flex-wrap gap-1.5">{fleet.map(g => <button key={g.id} onClick={() => setFuelUnit(g.tag)} className={`font-mono2 text-[11.5px] font-bold px-3 py-1.5 rounded-full border ${(fuelUnit || focus.tag) === g.tag ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-500"}`}>{g.tag} · {g.fuel}%</button>)}</div></div>
          <div><div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Response level</div>
            <div className="grid grid-cols-2 gap-2">{(["Standard", "Emergency"] as const).map(u => <button key={u} onClick={() => setUrgency(u)} className={`text-[12px] font-bold py-2.5 rounded-xl border ${urgency === u ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-500"}`}>{u === "Emergency" ? "⚡ Emergency · 25 min" : "Standard · 47 min"}</button>)}</div></div>
          <div className="rounded-xl cream-card-deep p-4">
            <div className="flex justify-between font-bold"><span>Bowser volume</span><span className="font-mono2">{litres} L</span></div>
            <input type="range" min={200} max={3000} step={100} value={litres} onChange={e => setLitres(+e.target.value)} className="w-full mt-2 accent-[#9A7B3F]" />
            <div className="text-[12px] text-stone-600 mt-1">Diesel @ AED 3.10/L + AED {callOut} {urgency.toLowerCase()} call-out → <b className="font-mono2">{fmtAED(fuelTotal)}</b></div>
          </div>
          <div className="rounded-xl border border-stone-200 p-3.5 text-[12.5px]">Deliver to <b>{contract.site}</b> · unit <b className="font-mono2">{fuelUnit || focus.tag}</b> · gate pass pre-cleared · metered delivery, VAT receipt to your inbox.</div>
          <button onClick={() => { setFuelReq(false); toast(`Bowser dispatched · ${litres} L → ${fuelUnit || focus.tag} · ETA ${eta}`); }} className="w-full btn-gold rounded-xl py-3 font-bold">CONFIRM DISPATCH · {fmtAED(fuelTotal)}</button>
        </div>
      </Modal>

      {/* vault preview modal */}
      <Modal open={!!previewDoc} onClose={() => setPreview(null)} title={previewDoc?.t ?? "Document"}>
        {previewDoc && (
          <div className="space-y-4 text-[13px]">
            <div className="rounded-xl bg-[#0F241D] text-[#F3EFEA] p-5 text-center border border-[#C5A059]/40">
              <previewDoc.Icon size={30} className="text-[#DFBE6C] mx-auto" />
              <div className="font-mono2 text-[13px] font-bold mt-2">{previewDoc.ref}</div>
              <div className="text-[11.5px] text-[#F3EFEA]/55 mt-1">{previewDoc.meta}</div>
              <div className="mt-3 inline-flex"><Pill tone="gold">✓ Digitally signed · verifiable QR</Pill></div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[12px]">
              {[["Applies to", previewDoc.unit], ["Issued", previewDoc.issued], ["Expires", previewDoc.expiry], ["File", `PDF · ${previewDoc.size}`]].map(([k, v]) => (
                <div key={k} className="rounded-lg cream-card-deep p-3"><div className="text-[10px] font-bold text-stone-500 uppercase">{k}</div><div className="font-bold mt-0.5">{v}</div></div>
              ))}
            </div>
            <div className="rounded-xl border border-dashed border-[#C5A059]/60 p-4 text-center text-[12px] text-stone-500">First-page preview · {previewDoc.size} · full certificate downloads as signed PDF with test-curve annex.</div>
            <div className="flex gap-2">
              <button onClick={() => { setPreview(null); toast(`${previewDoc.ref} downloaded · digitally signed PDF`); }} className="flex-1 btn-gold rounded-xl py-2.5 font-bold flex items-center justify-center gap-1.5"><Download size={14} /> DOWNLOAD PDF</button>
              <button onClick={() => setPreview(null)} className="px-5 rounded-xl border border-stone-300 font-bold text-stone-500">CLOSE</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
