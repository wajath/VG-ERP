import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Filter, Satellite, ClipboardCheck, Fuel, MapPin, PenLine, History, TriangleAlert, FileCheck, ArrowRight } from "lucide-react";
import { GENERATORS, overhaulTier, STATUS_COLORS, type Generator } from "../lib/seed";
import { SectionHead, Pill, Drawer, OverhaulBadge, FuelGauge, Kpi } from "../components/ui";
import { MiniMap } from "./Overview";
import { TOTALS } from "../lib/seed";
import { api, type DbAsset } from "../lib/api";

const TIERS = ["All tiers", "15–150 kVA", "200–750 kVA", "1,000–2,000 kVA"];
const STATES = ["All states", "Depot Ready", "Mobilizing", "Operational on Rent", "Maintenance Due", "Breakdown Repair", "Decommissioned"];

export default function Fleet({ toast }: { toast: (m: string) => void }) {
  const [tier, setTier] = useState("All tiers");
  const [state, setState] = useState("All states");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Generator | null>(null);
  const [mobCheck, setMobCheck] = useState<Record<string, boolean>>({ earth: true, ats: true, batt: false, meter: false });
  const [signed, setSigned] = useState(false);
  const [logIot, setLogIot] = useState("");
  const [logField, setLogField] = useState("");
  const [dbAssets, setDbAssets] = useState<DbAsset[]>([]);

  useEffect(() => {
    api.getFleet()
      .then((data) => setDbAssets(data))
      .catch((err) => console.warn("Backend offline, falling back to static fleet:", err));
  }, []);

  const mergedFleet = useMemo(() => {
    const liveUnits: Generator[] = dbAssets.map((a) => {
      const kva = Number(a.kva_rating) || 500;
      const hours = Number(a.current_run_hours) || 0;
      const statusMap: Record<string, Generator["status"]> = {
        AVAILABLE: "Depot Ready",
        ON_RENT: "Operational on Rent",
        MAINTENANCE_DUE: "Maintenance Due",
        UNDER_REPAIR: "Breakdown Repair",
        RESERVED: "Mobilizing",
        RETIRED: "Decommissioned",
      };

      return {
        id: a.asset_id,
        tag: a.asset_tag,
        kva,
        tier: kva <= 150 ? "15–150 kVA" : kva <= 750 ? "200–750 kVA" : "1,000–2,000 kVA",
        manufacturer: a.engine_serial_no.includes("CAT") ? "Caterpillar" : "Cummins",
        engine: a.engine_serial_no,
        canopy: "Standard Acoustic · 72 dB(A)",
        status: statusMap[a.status] || "Operational on Rent",
        site: "Jebel Ali Industrial — Plot J1",
        zone: "Dubai · South",
        lat: Number(a.current_location_lat) || 25.0118,
        lng: Number(a.current_location_lng) || 55.0612,
        fuel: 88,
        iotHours: hours,
        fieldHours: hours,
        cycleHours: hours,
        todayHours: 8,
        customer: a.status === "ON_RENT" ? "DP World Terminals" : null,
        contractId: a.status === "ON_RENT" ? "CTR-2026-001" : null,
        lastService: "2026-08-15",
        nextService: "2026-11-15",
        age: 2,
        ats: true,
        earthRod: 2.3,
        battery: 95,
      };
    });

    return [...liveUnits, ...GENERATORS];
  }, [dbAssets]);

  const rows = useMemo(() => mergedFleet.filter(g =>
    (tier === "All tiers" || g.tier === tier) &&
    (state === "All states" || g.status === state) &&
    (!q || (g.tag + g.engine + g.site + (g.customer ?? "")).toLowerCase().includes(q.toLowerCase()))
  ), [mergedFleet, tier, state, q]);

  const t = sel ? overhaulTier(sel) : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <Kpi label="Total Fleet" value={`${mergedFleet.length} Units`} sub="20 models · 3 OEMs" />
        <Kpi label="On Rent" value={mergedFleet.filter(g => g.status === "Operational on Rent").length} sub="Commissioned live" />
        <Kpi label="Depot Reserve" value={mergedFleet.filter(g => g.status === "Depot Ready").length} sub="Warsan HQ" />
        <Kpi label="Maint. Bay" value={mergedFleet.filter(g => g.status === "Maintenance Due" || g.status === "Breakdown Repair").length} sub="Due + breakdown" />
        <Kpi label="Utilisation" value={`${TOTALS.utilization}%`} sub="Fleet-wide" />
        <Kpi label="Hours Today" value={TOTALS.todayHours} sub="All units" />
      </div>

      {/* overhaul engine strip */}
      <div className="rounded-2xl forest-panel border border-[rgba(212,175,55,0.35)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">Predictive 4,000-Hour Overhaul Management Engine</div>
            <div className="font-editorial text-[24px] text-[#FBF9F5] font-semibold">Dual-source runtime intelligence</div>
          </div>
          <div className="flex gap-2 text-[10.5px] font-bold">
            <span className="px-3 py-1.5 rounded-full border border-[#C5A059]/50 text-[#DFBE6C] satin-badge">T1 · 3,700h ADVISORY</span>
            <span className="px-3 py-1.5 rounded-full bg-[#0F241D] border border-[#C5A059] text-[#DFBE6C]">T2 · 3,900h PMWO</span>
            <span className="px-3 py-1.5 rounded-full bg-[#5c1010] border border-[#b3543f] text-[#f5d9a8]">T3 · 4,000h MANDATE</span>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 mt-4">
          {[
            { t: "Tier 1 — Advisory · 3,700h", d: `${mergedFleet.filter(g => overhaulTier(g) === 1).length} units flagged. Long-term (>90d) bookings restricted; renewal requires director sign-off.`, c: "#DFBE6C" },
            { t: "Tier 2 — Work Order · 3,900h", d: "Auto PMWO raised in console. Parts reserved from Warsan bins; swap unit pre-staged for critical sites.", c: "#E8D189" },
            { t: "Tier 3 — Mandate · 4,000h", d: `${mergedFleet.filter(g => overhaulTier(g) === 3).length} units. Executive alert — mobilise on-site swap or field overhaul team within 48h.`, c: "#e08a7a" },
          ].map(x => (
            <div key={x.t} className="rounded-xl border border-[rgba(212,175,55,0.3)] bg-white/[0.04] p-4">
              <div className="text-[12px] font-bold" style={{ color: x.c }}>{x.t}</div>
              <div className="text-[12px] text-[#F3EFEA]/60 leading-relaxed mt-1.5">{x.d}</div>
              <div className="mt-3 h-[5px] rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full" style={{ width: x.t.includes("Tier 1") ? "92%" : x.t.includes("Tier 2") ? "97%" : "100%", background: x.c }} /></div>
            </div>
          ))}
        </div>
      </div>

      {/* registry */}
      <div className="cream-card rounded-2xl p-4 sm:p-6">
        <SectionHead eyebrow="Asset Master Registry" title={`${mergedFleet.length} heavy generators`} desc="Filter by capacity tier and lifecycle state. Select any row for side-inspection." />
        <div className="flex flex-wrap gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider"><Filter size={13} /> Tier</div>
          {TIERS.map(x => <button key={x} onClick={() => setTier(x)} className={`text-[12px] font-semibold px-3.5 py-1.5 rounded-full border transition-all ${tier === x ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-600 hover:border-[#C5A059]"}`}>{x}</button>)}
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider"><Filter size={13} /> State</div>
          {STATES.map(x => <button key={x} onClick={() => setState(x)} className={`text-[12px] font-semibold px-3.5 py-1.5 rounded-full border transition-all ${state === x ? "border-[#C5A059] text-[#7a5f16] bg-[#DFBE6C]/15" : "border-stone-300 text-stone-600 hover:border-[#C5A059]"}`}>{x}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search tag, engine, site, customer…" className="input-luxe flex-1 min-w-[200px]" />
          <span className="text-[12px] text-stone-500 font-mono2">{rows.length} / {mergedFleet.length} units</span>
        </div>
        <div className="overflow-x-auto scroll-thin rounded-xl border border-[#C5A059]/30">
          <table className="table-luxe w-full bg-[#FBF9F5] min-w-[1080px]">
            <thead><tr><th>Generator Tag</th><th>Engine</th><th>Status</th><th>Site / Coordinates</th><th>Fuel</th><th>Cycle h</th><th>Overhaul</th><th>Today</th></tr></thead>
            <tbody>
              {rows.slice(0, 40).map(g => (
                <tr key={g.id} onClick={() => { setSel(g); setLogIot(String(g.iotHours)); setLogField(String(g.fieldHours)); }} className="cursor-pointer">
                  <td><span className="font-mono2 font-semibold text-[#0A1914]">{g.tag}</span><div className="text-[10.5px] text-stone-500">{g.kva} kVA · {g.canopy.split("·")[0]}</div></td>
                  <td><span className="font-semibold">{g.manufacturer}</span><div className="text-[10.5px] text-stone-500 font-mono2">{g.engine}</div></td>
                  <td><span className={`text-[10.5px] font-bold px-2.5 py-1 rounded-full border ${STATUS_COLORS[g.status]}`}>{g.status}</span></td>
                  <td><span className="font-medium">{g.site}</span><div className="text-[10.5px] text-stone-500 font-mono2">{g.lat.toFixed(3)}°N {g.lng.toFixed(3)}°E</div></td>
                  <td className="min-w-[120px]"><FuelGauge pct={g.fuel} /></td>
                  <td className="font-mono2 font-semibold">{g.cycleHours.toLocaleString()}h</td>
                  <td><OverhaulBadge cycle={g.cycleHours} /></td>
                  <td className="font-mono2">{g.todayHours}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length > 40 && <div className="text-[12px] text-stone-500 mt-2.5 text-center">Showing 40 of {rows.length} — refine filters to narrow.</div>}
      </div>

      {/* drawer */}
      <Drawer open={!!sel} onClose={() => setSel(null)} eyebrow="Side Inspection · Asset Dossier" title={sel?.tag ?? ""} wide>
        {sel && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <span className={`text-[11px] font-bold px-3 py-1.5 rounded-full border ${STATUS_COLORS[sel.status]}`}>{sel.status}</span>
              <OverhaulBadge cycle={sel.cycleHours} />
              <Pill tone="grey">{sel.kva} kVA · {sel.manufacturer} {sel.engine}</Pill>
            </div>

            {/* dual runtime logging */}
            <div className="rounded-xl cream-card-deep p-4">
              <div className="flex items-center gap-2 text-[12px] font-bold text-[#0A1914] uppercase tracking-wider"><Satellite size={14} className="text-[#9A7B3F]" /> Dual runtime logging — IoT vs field-verified</div>
              <div className="grid sm:grid-cols-2 gap-3 mt-3">
                <div className="bg-white rounded-lg border border-stone-200 p-3">
                  <div className="text-[10px] tracking-luxe-sm font-bold text-stone-500">IOT TELEMATICS FEED</div>
                  <input value={logIot} onChange={e => setLogIot(e.target.value)} className="input-luxe w-full mt-2 font-mono2" />
                  <div className="text-[10.5px] text-stone-500 mt-1.5 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live · DeepSea DSE8610 · 60s poll</div>
                </div>
                <div className="bg-white rounded-lg border border-stone-200 p-3">
                  <div className="text-[10px] tracking-luxe-sm font-bold text-stone-500">FIELD INSPECTION LOG</div>
                  <input value={logField} onChange={e => setLogField(e.target.value)} className="input-luxe w-full mt-2 font-mono2" />
                  <div className="text-[10.5px] text-stone-500 mt-1.5">Verified by technician · photo meter upload</div>
                </div>
              </div>
              {(() => {
                const d = Math.abs((parseFloat(logIot) || 0) - (parseFloat(logField) || 0));
                return (
                  <div className={`mt-3 rounded-lg border p-3 text-[12px] flex items-center gap-2 ${d > 50 ? "border-red-900/30 bg-red-950/[0.06] text-red-900" : "border-emerald-800/25 bg-emerald-900/[0.06] text-emerald-900"}`}>
                    {d > 50 ? <TriangleAlert size={15} /> : <ClipboardCheck size={15} />}
                    <span><b>Drift Δ {d.toFixed(0)}h.</b> {d > 50 ? "Exceeds 50h tolerance — schedule meter recalibration and raise data-quality WO." : "Within 50h tolerance — sources reconciled. Cycle counter authoritative."}</span>
                  </div>
                );
              })()}
              <button
                onClick={async () => {
                  const hoursToSave = parseFloat(logField) || parseFloat(logIot) || sel.cycleHours;
                  try {
                    await api.updateHours(sel.id, hoursToSave);
                    toast(`Persisted ${hoursToSave}h to DB for ${sel.tag}`);
                    const refreshed = await api.getFleet();
                    setDbAssets(refreshed);
                  } catch {
                    toast(`Reconciled locally: ${sel.tag} at ${hoursToSave}h`);
                  }
                }}
                className="mt-3 btn-gold rounded-lg px-4 py-2 text-[12.5px] font-bold"
              >
                RECONCILE & COMMIT
              </button>
            </div>

            {/* overhaul progress */}
            <div className="rounded-xl border border-[#C5A059]/40 bg-white p-4">
              <div className="flex justify-between text-[12px] font-bold"><span>OVERHAUL CYCLE PROGRESS</span><span className="font-mono2">{sel.cycleHours.toLocaleString()} / 4,000h</span></div>
              <div className="mt-2.5 h-3 rounded-full gauge-track relative overflow-visible">
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, sel.cycleHours / 40)}%`, background: "linear-gradient(90deg,#1C4034,#C5A059,#8f1d1d)" }} />
                {[37, 39, 40].map(v => <span key={v} className="absolute top-[-4px] bottom-[-4px] w-[2px] bg-[#0A1914]/70" style={{ left: `${v * 2.5}%` }} title={`${v * 100}h`} />)}
              </div>
              <div className="flex justify-between text-[10px] font-bold text-stone-500 mt-1.5"><span>T1 · 3,700</span><span>T2 · 3,900</span><span>T3 · 4,000</span></div>
              {t === 3 && <div className="mt-3 rounded-lg bg-[#5c1010] text-[#f5d9c8] text-[12px] p-3 flex gap-2"><TriangleAlert size={15} className="shrink-0 mt-0.5" /> Major overhaul mandated. Swap unit GEN-500KVA-034 staged — authorise mobilisation.</div>}
              {t === 2 && <div className="mt-3 rounded-lg bg-[#0F241D] text-[#DFBE6C] text-[12px] p-3">PMWO auto-generated · parts reserved from bins A-12 / A-14 / C-02.</div>}
            </div>

            {/* gauges + site */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5"><Fuel size={13} /> Calibrated fuel gauge</div>
                <div className="mt-2"><FuelGauge pct={sel.fuel} /></div>
                <div className="text-[11px] text-stone-500 mt-2">Burn ≈ {(sel.kva * 0.22).toFixed(0)} L/h @ 75% load · {(sel.fuel * 9).toFixed(0)} L aboard</div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5"><MapPin size={13} /> Deployment</div>
                <div className="text-[13px] font-bold mt-1.5">{sel.site}</div>
                <div className="text-[11.5px] text-stone-500 font-mono2">{sel.lat.toFixed(4)}°N · {sel.lng.toFixed(4)}°E · {sel.zone}</div>
                <div className="text-[11.5px] text-stone-600 mt-1.5">Customer: <b>{sel.customer ?? "— Depot stock —"}</b>{sel.contractId && <span className="font-mono2"> · {sel.contractId}</span>}</div>
              </div>
            </div>

            {/* mobilization checklist */}
            <div className="rounded-xl border border-[#C5A059]/40 bg-white p-4">
              <div className="text-[12px] font-bold uppercase tracking-wider flex items-center gap-2"><ClipboardCheck size={15} className="text-[#9A7B3F]" /> Mobilization & POD checklist</div>
              <div className="mt-3 space-y-2">
                {[
                  ["earth", `Earth rod resistance — ${sel.earthRod} Ω (spec ≤ 5 Ω)`, sel.earthRod <= 5],
                  ["ats", `ATS transfer test — ${sel.ats ? "PASS 4.2s" : "PENDING"} (spec ≤ 5s)`, sel.ats],
                  ["batt", `Battery load verification — ${sel.battery}% SoH (spec ≥ 80%)`, sel.battery >= 80],
                  ["meter", "Initial meter reading photographed + countersigned", mobCheck.meter],
                ].map(([k, label, ok]: any) => (
                  <button key={k} onClick={() => setMobCheck(m => ({ ...m, [k]: !m[k] }))} className="w-full flex items-center gap-3 rounded-lg border border-stone-200 hover:border-[#C5A059] p-2.5 text-left transition-all">
                    <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${mobCheck[k as string] ? "bg-[#0F241D] border-[#0F241D] text-[#DFBE6C]" : "border-stone-300 text-transparent"}`}>✓</span>
                    <span className="text-[12.5px] font-medium flex-1">{label}</span>
                    <Pill tone={ok ? "green" : "amber"}>{ok ? "PASS" : "CHECK"}</Pill>
                  </button>
                ))}
              </div>
              <div className="mt-3 rounded-lg cream-card-deep p-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5"><PenLine size={12} /> Client digital signature</div>
                {!signed ? (
                  <button onClick={() => { setSigned(true); toast("POD countersigned · unit commissioned"); }} className="mt-2 w-full rounded-lg border-2 border-dashed border-[#C5A059]/60 py-4 text-[12.5px] font-semibold text-[#7a5f16] hover:bg-[#DFBE6C]/10 transition-all">Tap to capture client signature</button>
                ) : (
                  <div className="mt-2 font-editorial italic text-[26px] text-[#0F241D]">A. Rahman <span className="text-[11px] not-italic font-sans font-bold text-emerald-800 bg-emerald-900/10 border border-emerald-800/25 rounded-full px-2.5 py-1 ml-2 align-middle">SIGNED · 08 SEP 2026 09:12</span></div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5"><History size={13} /> Service lineage</div>
              <div className="mt-2 text-[12.5px] space-y-1.5">
                <div className="flex justify-between"><span>Last service</span><b className="font-mono2">{sel.lastService}</b></div>
                <div className="flex justify-between"><span>Next due</span><b className="font-mono2">{sel.nextService}</b></div>
                <div className="flex justify-between"><span>Unit age</span><b>{sel.age} yrs · {sel.canopy}</b></div>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={() => toast(`Off-hire inspection opened for ${sel.tag}`)} className="flex-1 rounded-xl border border-[#0F241D] text-[#0F241D] py-2.5 text-[12.5px] font-bold flex items-center justify-center gap-1.5 hover:bg-[#0F241D] hover:text-[#DFBE6C] transition-all"><FileCheck size={14} /> OFF-HIRE RECONCILIATION</button>
              <button onClick={() => toast(`Swap unit dispatched for ${sel.tag}`)} className="flex-1 btn-gold rounded-xl py-2.5 text-[12.5px] font-bold flex items-center justify-center gap-1.5">MOBILISE SWAP <ArrowRight size={14} /></button>
            </div>
          </div>
        )}
      </Drawer>

      <div className="cream-card rounded-2xl p-5 sm:p-6">
        <SectionHead eyebrow="Deployment" title="Site footprint" />
        <MiniMap light />
      </div>
    </div>
  );
}

export const _m = motion;