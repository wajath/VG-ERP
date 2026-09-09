import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Boxes, Zap, Warehouse, Wrench, Gauge, Banknote, TriangleAlert, ArrowUpRight, MapPin, Activity } from "lucide-react";
import { GENERATORS, CONTRACTS, TICKETS, TOTALS, overhaulTier, fmtAED } from "../lib/seed";
import { Kpi, SectionHead, Pill, OverhaulBadge, FuelGauge, Bar } from "../components/ui";

export default function Overview({ go, toast: _toast }: { go: (v: string) => void; toast?: (m: string) => void }) {
  const [range, setRange] = useState("Today");
  const t3 = GENERATORS.filter(g => overhaulTier(g) === 3);
  const t2 = GENERATORS.filter(g => overhaulTier(g) === 2);
  const t1 = GENERATORS.filter(g => overhaulTier(g) === 1);
  const crit = TICKETS.filter(t => t.tier.includes("Tier 1"));
  const revToday = useMemo(() => CONTRACTS.reduce((s, c) => s + c.dayRate, 0), []);
  const byStatus = useMemo(() => {
    const m: Record<string, number> = {};
    GENERATORS.forEach(g => { m[g.status] = (m[g.status] || 0) + 1; });
    return m;
  }, []);
  const topRunners = [...GENERATORS].sort((a, b) => b.todayHours - a.todayHours).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* hero band */}
      <div className="forest-panel rounded-2xl border border-[rgba(212,175,55,0.35)] p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 map-grid opacity-60" />
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle, rgba(212,175,55,0.18), transparent 70%)" }} />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-xl">
            <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">Tuesday · 08 September 2026 · GST 09:41</div>
            <h2 className="font-editorial text-[30px] sm:text-[42px] leading-[1.05] text-[#FBF9F5] font-semibold mt-2">Good morning, Director.<br /><span className="italic font-medium text-[#DFBE6C]">The fleet is earning.</span></h2>
            <p className="text-[13px] text-[#F3EFEA]/60 mt-3 leading-relaxed">48 of 80 units commissioned on rent · {TOTALS.utilization}% utilisation · {TOTALS.todayHours} running-hours logged today across IoT + verified field logs.</p>
            <div className="flex flex-wrap gap-2.5 mt-5">
              {["Today", "7 Days", "30 Days", "Quarter"].map(r => (
                <button key={r} onClick={() => setRange(r)} className={`text-[11px] font-bold tracking-wide px-4 py-2 rounded-full border transition-all ${range === r ? "bg-[#DFBE6C] text-[#0A1914] border-[#DFBE6C]" : "border-[rgba(212,175,55,0.4)] text-[#DFBE6C] hover:bg-white/5"}`}>{r}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
            <div className="rounded-xl border border-[rgba(212,175,55,0.35)] bg-white/[0.04] p-4 min-w-[150px]">
              <div className="text-[9px] tracking-luxe text-[#DFBE6C]/80 font-bold">REVENUE · {range.toUpperCase()}</div>
              <div className="font-editorial text-[26px] text-[#FBF9F5] font-semibold mt-1">{fmtAED(range === "Today" ? revToday : range === "7 Days" ? revToday * 7 : range === "30 Days" ? revToday * 26 : revToday * 78)}</div>
              <div className="text-[11px] text-emerald-300 font-semibold mt-0.5">▲ 6.4% vs prior period</div>
            </div>
            <div className="rounded-xl border border-[rgba(212,175,55,0.35)] bg-white/[0.04] p-4 min-w-[150px]">
              <div className="text-[9px] tracking-luxe text-[#DFBE6C]/80 font-bold">FLEET MRR</div>
              <div className="font-editorial text-[26px] text-[#FBF9F5] font-semibold mt-1">{fmtAED(TOTALS.mrr)}</div>
              <div className="text-[11px] text-[#F3EFEA]/50 mt-0.5">18 active leases</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <Kpi label="Total Fleet" value="80" sub="15 – 2,000 kVA range" icon={Boxes} delta="4 units added Q3" />
        <Kpi label="On Rent" value={TOTALS.operational} sub="Actively commissioned" icon={Zap} delta={`▲ ${TOTALS.utilization}% utilisation`} />
        <Kpi label="Depot Reserve" value={TOTALS.depot} sub="Ready · fuelled · tested" icon={Warehouse} />
        <Kpi label="Maint. / Overhaul" value={TOTALS.maint} sub={`${TOTALS.mobilizing} mobilizing`} icon={Wrench} />
        <Kpi label="Utilisation" value={`${TOTALS.utilization}%`} sub="Target ≥ 62%" icon={Gauge} delta="On target" />
        <Kpi label="Hours Today" value={TOTALS.todayHours} sub="IoT + field verified" icon={Activity} delta="+38h vs yesterday" />
      </div>

      <div className="grid xl:grid-cols-3 gap-4 sm:gap-5">
        {/* utilisation donut-style bars */}
        <div className="cream-card rounded-2xl p-5 sm:p-6">
          <SectionHead eyebrow="Fleet Mix" title="Lifecycle split" desc="Live lifecycle states across 80 units." />
          <div className="space-y-3.5 mt-2">
            {Object.entries(byStatus).map(([k, v]) => (
              <div key={k}>
                <div className="flex justify-between text-[12px] mb-1.5"><span className="font-semibold text-[#0A1914]">{k}</span><span className="font-mono2 text-stone-500">{v} units · {((v / 80) * 100).toFixed(0)}%</span></div>
                <Bar pct={(v / 80) * 100} color={k === "Operational on Rent" ? "linear-gradient(90deg,#1C4034,#2c6b52)" : k === "Breakdown Repair" ? "linear-gradient(90deg,#7a1f1f,#b3543f)" : undefined} />
              </div>
            ))}
          </div>
          <button onClick={() => go("fleet")} className="mt-5 text-[12px] font-bold text-[#7a5f16] inline-flex items-center gap-1.5 hover:gap-2.5 transition-all">OPEN ASSET REGISTRY <ArrowUpRight size={14} /></button>
        </div>

        {/* overhaul watch */}
        <div className="rounded-2xl p-5 sm:p-6 text-[#F3EFEA] border border-[rgba(212,175,55,0.4)]" style={{ background: "linear-gradient(165deg,#143129,#0A1914)" }}>
          <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">Predictive Overhaul Engine</div>
          <div className="font-editorial text-[26px] font-semibold">4,000-hour watchlist</div>
          <div className="grid grid-cols-3 gap-2.5 mt-4">
            {[{ n: t1.length, l: "Tier 1 · Advisory", c: "#DFBE6C" }, { n: t2.length, l: "Tier 2 · PMWO", c: "#E8D189" }, { n: t3.length, l: "Tier 3 · Mandate", c: "#e08a7a" }].map(x => (
              <div key={x.l} className="rounded-xl border border-[rgba(212,175,55,0.3)] bg-white/[0.04] p-3 text-center">
                <div className="font-editorial text-[30px] font-semibold" style={{ color: x.c }}>{x.n}</div>
                <div className="text-[9.5px] tracking-wide text-[#F3EFEA]/60 font-bold uppercase">{x.l}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2.5 max-h-[220px] overflow-y-auto scroll-thin dark-scroll pr-1">
            {[...t3, ...t2, ...t1].slice(0, 6).map(g => (
              <button key={g.id} onClick={() => go("fleet")} className="w-full text-left rounded-xl border border-[rgba(212,175,55,0.25)] bg-white/[0.03] hover:bg-white/[0.07] p-3 flex items-center justify-between gap-3 transition-all">
                <div><div className="font-mono2 text-[12px] font-semibold text-[#F3EFEA]">{g.tag}</div><div className="text-[11px] text-[#F3EFEA]/50">{g.cycleHours.toLocaleString()}h cycle · {g.site}</div></div>
                <OverhaulBadge cycle={g.cycleHours} />
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-[#b3543f]/50 bg-[#5c1010]/40 p-3 flex gap-2.5 items-start">
            <TriangleAlert size={16} className="text-[#e8a08a] shrink-0 mt-0.5" />
            <div className="text-[12px] leading-relaxed text-[#f5d9c8]"><b>Executive mandate:</b> {t3.length} units past 4,000h — swap units staged at Warsan. Authorise field overhaul deployment.</div>
          </div>
        </div>

        {/* live feed */}
        <div className="cream-card rounded-2xl p-5 sm:p-6">
          <SectionHead eyebrow="Command Feed" title="Requires attention" />
          <div className="space-y-2.5">
            {crit.map(t => (
              <div key={t.id} className="rounded-xl border border-red-900/25 bg-red-950/[0.06] p-3.5">
                <div className="flex items-center justify-between gap-2"><span className="font-mono2 text-[11px] font-bold text-red-900">{t.id}</span><Pill tone="red">{t.elapsed}m elapsed</Pill></div>
                <div className="text-[13px] font-bold text-[#0A1914] mt-1.5 leading-snug">{t.title}</div>
                <div className="text-[11.5px] text-stone-500 mt-1 flex items-center gap-1"><MapPin size={11} />{t.site} · {t.tech} · {t.dist} km</div>
              </div>
            ))}
            <div className="rounded-xl cream-card-deep p-3.5">
              <div className="text-[11px] font-bold text-[#0A1914]">Top runners today</div>
              {topRunners.map(g => (
                <div key={g.id} className="flex items-center justify-between text-[11.5px] py-1.5 border-b border-stone-900/5 last:border-0">
                  <span className="font-mono2 font-semibold">{g.tag}</span><span className="text-stone-500">{g.todayHours}h · {g.fuel}% fuel</span>
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => go("helpdesk")} className="mt-4 w-full btn-gold rounded-xl py-2.5 text-[13px] font-bold">OPEN SLA COMMAND CENTER</button>
        </div>
      </div>

      {/* mini map + finance */}
      <div className="grid xl:grid-cols-5 gap-4 sm:gap-5">
        <div className="xl:col-span-3 cream-card rounded-2xl p-5 sm:p-6">
          <SectionHead eyebrow="Deployment Map" title="Live site footprint" desc="48 commissioned units across 9 active project sites. Dot size scales with kVA." action={<button onClick={() => go("fleet")} className="btn-ghost-gold !text-[#7a5f16] !border-[#C5A059]/60 rounded-lg px-3.5 py-2 text-[12px] font-bold">Full telematics</button>} />
          <MiniMap />
        </div>
        <div className="xl:col-span-2 rounded-2xl forest-panel border border-[rgba(212,175,55,0.35)] p-5 sm:p-6 text-[#F3EFEA]">
          <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">Commercial Pulse</div>
          <div className="font-editorial text-[26px] font-semibold">Revenue & exposure</div>
          <div className="mt-4 space-y-3">
            {CONTRACTS.slice(0, 4).map(c => (
              <div key={c.id} className="rounded-xl border border-[rgba(212,175,55,0.25)] bg-white/[0.03] p-3.5">
                <div className="flex justify-between gap-2"><span className="text-[12.5px] font-bold">{c.customer}</span><span className="font-editorial text-[17px] text-[#DFBE6C] font-semibold">{fmtAED(c.monthVal)}</span></div>
                <div className="text-[11px] text-[#F3EFEA]/50 mt-1">{c.id} · {c.billing} · {c.units.length} unit(s) · {c.kvaTotal.toLocaleString()} kVA</div>
                <div className="mt-2"><Bar pct={62 + (c.dayRate % 30)} /></div>
              </div>
            ))}
          </div>
          <button onClick={() => { go("contracts"); }} className="mt-4 w-full rounded-xl py-2.5 text-[13px] font-bold border border-[rgba(212,175,55,0.5)] text-[#DFBE6C] hover:bg-[rgba(212,175,55,0.12)] transition-all">OPEN LEASE PORTFOLIO</button>
          <div className="mt-3 flex items-center gap-2 text-[11.5px] text-[#F3EFEA]/60"><Banknote size={14} className="text-[#DFBE6C]" /> Open invoices AED 1.84M · 96% collected within terms.</div>
        </div>
      </div>
    </div>
  );
}

export function MiniMap({ light }: { light?: boolean }) {
  // stylised UAE site plot — deterministic pseudo-coordinates
  const pts = GENERATORS.filter(g => g.status === "Operational on Rent" || g.status === "Mobilizing").slice(0, 40);
  return (
    <div className={`relative rounded-xl overflow-hidden border ${light ? "border-[#C5A059]/40 bg-[#F3EFEA]" : "border-[rgba(212,175,55,0.25)] bg-[#0C1E18]"} map-grid h-[300px]`}>
      <svg viewBox="0 0 400 260" className="absolute inset-0 w-full h-full">
        <path d="M40,200 L90,150 L120,160 L170,110 L230,120 L280,70 L340,80 L360,120 L300,180 L200,230 L110,225 Z" fill={light ? "rgba(20,49,41,0.08)" : "rgba(212,175,55,0.07)"} stroke={light ? "#1C4034" : "rgba(212,175,55,0.5)"} strokeWidth="1.2" />
        <path d="M60,220 L150,180 L240,190 L330,130" fill="none" stroke={light ? "rgba(20,49,41,0.25)" : "rgba(212,175,55,0.3)"} strokeWidth="1" strokeDasharray="5 4" />
      </svg>
      {pts.map((g, i) => {
        const x = 12 + ((g.lat * 37 + i * 13.7) % 76);
        const y = 14 + ((g.lng * 53 + i * 7.3) % 70);
        const s = g.kva >= 1000 ? 13 : g.kva >= 400 ? 10 : 7;
        const col = g.status === "Mobilizing" ? "#7db8f0" : g.fuel < 30 ? "#e08a7a" : "#D4AF37";
        return (
          <motion.div key={g.id} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.015 }}
            className="absolute group cursor-pointer" style={{ left: `${x}%`, top: `${y}%` }} title={`${g.tag} · ${g.site}`}>
            <span className="absolute -inset-1.5 rounded-full animate-ping opacity-20" style={{ background: col }} />
            <span className="block rounded-full border border-black/30 shadow" style={{ width: s, height: s, background: col }} />
            <span className="hidden group-hover:block absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#0A1914] text-[#F3EFEA] text-[10px] font-mono2 px-2 py-1 rounded-md border border-[#C5A059]/50 z-10">{g.tag} · {g.kva} kVA</span>
          </motion.div>
        );
      })}
      <div className="absolute bottom-2.5 left-2.5 flex gap-2 text-[9.5px] font-bold">
        {[["#D4AF37", "ON RENT"], ["#7db8f0", "MOBILIZING"], ["#e08a7a", "LOW FUEL"]].map(([c, l]) => (
          <span key={l} className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full border ${light ? "bg-white/90 border-[#C5A059]/40 text-[#0A1914]" : "bg-black/40 border-[rgba(212,175,55,0.3)] text-[#F3EFEA]"}`}><span className="w-2 h-2 rounded-full" style={{ background: c }} />{l}</span>
        ))}
      </div>
    </div>
  );
}

export function TopStrip() {
  return (
    <div className="flex items-center gap-2 text-[11px] text-stone-500">
      <FuelGauge pct={72} />
    </div>
  );
}
