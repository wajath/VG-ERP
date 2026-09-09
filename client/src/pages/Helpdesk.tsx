import { useEffect, useMemo, useState } from "react";
import { Siren, Timer, Navigation, CircleCheck, PhoneCall, MapPin } from "lucide-react";
import { TICKETS, EMPLOYEES } from "../lib/seed";
import { SectionHead, Pill, Drawer, Kpi, Bar } from "../components/ui";

export default function Helpdesk({ toast }: { toast: (m: string) => void }) {
  const [filter, setFilter] = useState("All tiers");
  const [sel, setSel] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [log, setLog] = useState<string[]>(["08:42 INC-3041 triaged as Tier 1 · ICU on UPS", "08:44 Ahmed Khan auto-dispatched · 4.2 km", "08:47 Swap 500 kVA pre-staged at Warsan"]);
  useEffect(() => { const i = setInterval(() => setTick(t => t + 1), 30000); return () => clearInterval(i); }, []);

  const list = useMemo(() => TICKETS.filter(t => filter === "All tiers" || t.tier.includes(filter)), [filter]);

  const ticket = TICKETS.find(t => t.id === sel);
  const techs = EMPLOYEES.filter(e => e.group === "Field Technicians").slice(0, 5);
  const slaPct = (t: any) => Math.min(100, (t.elapsed / t.slaMins) * 100);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi label="Tier 1 Critical" value={TICKETS.filter(t => t.tier.includes("Tier 1")).length} sub="15-min dispatch SLA" icon={Siren} delta="1 breaching soon" />
        <Kpi label="Avg Dispatch" value="6.2 min" sub="Trailing 7 days" delta="▲ inside SLA" />
        <Kpi label="Arrival Compliance" value="94%" sub="60-min site arrival" />
        <Kpi label="Open Tickets" value={TICKETS.length} sub="Across 3 tiers" icon={Timer} />
      </div>

      {/* SLA banner */}
      <div className="rounded-2xl forest-panel border border-[rgba(212,175,55,0.35)] p-5">
        <div className="flex flex-wrap gap-3">
          {[
            ["TIER 1 · Critical blackout / healthcare / active pour", "15-min dispatch · 60-min arrival", "#e08a7a"],
            ["TIER 2 · Auxiliary warnings & temperature alerts", "2-hour response window", "#DFBE6C"],
            ["TIER 3 · Routine maintenance & top-up inquiries", "Next business day", "#9db89f"],
          ].map(([t, s, c]) => (
            <div key={t} className="flex-1 min-w-[220px] rounded-xl border border-[rgba(212,175,55,0.3)] bg-white/[0.04] p-4">
              <div className="text-[11.5px] font-bold" style={{ color: c }}>{t}</div>
              <div className="text-[11px] text-[#F3EFEA]/55 mt-1 font-mono2">{s}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-4 sm:gap-5">
        <div className="xl:col-span-2 cream-card rounded-2xl p-4 sm:p-6">
          <SectionHead eyebrow="Incident Response Priority Queue" title="Live SLA timers"
            action={<div className="flex gap-2">{["All tiers", "Tier 1", "Tier 2", "Tier 3"].map(f => <button key={f} onClick={() => setFilter(f)} className={`text-[12px] font-bold px-3.5 py-2 rounded-full border ${filter === f ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-600"}`}>{f}</button>)}</div>} />
          <div className="space-y-3">
            {list.map(t => {
              const pct = slaPct(t);
              const hot = pct > 75;
              return (
                <button key={t.id} onClick={() => setSel(t.id)} className={`w-full text-left rounded-xl border bg-white p-4 transition-all hover:shadow-lg ${hot ? "border-[#b3543f]/60" : "border-stone-200 hover:border-[#C5A059]"}`}>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono2 text-[12px] font-bold">{t.id} · {t.gen}</span>
                    <div className="flex gap-1.5"><Pill tone={t.tier.includes("Tier 1") ? "red" : t.tier.includes("Tier 2") ? "amber" : "grey"}>{t.tier}</Pill><Pill tone={t.status === "On Site" || t.status === "Dispatched" ? "green" : "blue"}>{t.status}</Pill></div>
                  </div>
                  <div className="text-[14px] font-bold mt-1.5">{t.title}</div>
                  <div className="text-[11.5px] text-stone-500 mt-0.5 flex items-center gap-1"><MapPin size={11} />{t.site} · {t.customer} · via {t.channel} · {t.reported}</div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="flex-1"><Bar pct={pct} color={hot ? "linear-gradient(90deg,#7a1f1f,#e08a7a)" : pct > 45 ? undefined : "linear-gradient(90deg,#1C4034,#2c6b52)"} /></div>
                    <span className={`font-mono2 text-[11.5px] font-bold ${hot ? "text-red-900" : "text-stone-600"}`}>{t.elapsed}/{t.slaMins}m</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11.5px]"><span className="text-stone-500">{t.tech} · {t.dist} km · ETA {Math.round(t.dist * 2.4)} min</span><span className={`font-bold ${hot ? "text-red-900 animate-pulse" : "text-emerald-800"}`}>{hot ? "◉ SLA RISK" : "○ WITHIN SLA"}</span></div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl forest-panel border border-[rgba(212,175,55,0.35)] p-5 text-[#F3EFEA]">
            <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">Rapid Technician Allocation</div>
            <div className="font-editorial text-[22px] font-semibold">Nearest equipped crews</div>
            <div className="mt-3 space-y-2">
              {techs.map(t => (
                <div key={t.id} className="flex items-center gap-2.5 rounded-lg border border-[rgba(212,175,55,0.22)] bg-white/[0.03] p-2.5">
                  <Navigation size={14} className="text-[#DFBE6C] shrink-0" />
                  <div className="flex-1 min-w-0"><div className="text-[12px] font-bold truncate">{t.name}</div><div className="text-[10.5px] text-[#F3EFEA]/50">{t.dist} km · {t.site}</div></div>
                  <button onClick={() => { setLog(l => [`09:${41 + l.length} ${t.name} assigned to ${sel ?? "INC-3041"} · ETA ${Math.round(t.dist * 2.4)}m`, ...l]); toast(`${t.name} assigned · ETA ${Math.round(t.dist * 2.4)} min`); }} className="text-[10.5px] font-bold border border-[rgba(212,175,55,0.5)] text-[#DFBE6C] rounded-lg px-2.5 py-1.5 hover:bg-[rgba(212,175,55,0.15)]">ASSIGN</button>
                </div>
              ))}
            </div>
          </div>
          <div className="cream-card rounded-2xl p-5">
            <div className="text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase">Dispatch Log · Live</div>
            <div className="mt-2.5 space-y-2 max-h-[260px] overflow-y-auto scroll-thin">
              {log.map((l, i) => <div key={i} className="text-[12px] rounded-lg cream-card-deep px-3 py-2 border-l-2 border-[#C5A059]">{l}</div>)}
            </div>
            <button onClick={() => toast("Escalation bridge opened · duty director paged")} className="mt-3 w-full rounded-xl border border-[#0F241D] py-2.5 text-[12px] font-bold flex items-center justify-center gap-2 hover:bg-[#0F241D] hover:text-[#DFBE6C] transition-all"><PhoneCall size={14} /> ESCALATE TO DUTY DIRECTOR</button>
          </div>
        </div>
      </div>

      <Drawer open={!!ticket} onClose={() => setSel(null)} eyebrow="Incident War Room" title={ticket?.id ?? ""}>
        {ticket && (
          <div className="space-y-4">
            <div className="font-editorial text-[22px] font-semibold leading-snug">{ticket.title}</div>
            <div className="flex gap-1.5 flex-wrap"><Pill tone="red">{ticket.tier}</Pill><Pill tone="gold">{ticket.sla}</Pill></div>
            <div className="rounded-xl bg-[#0F241D] text-[#F3EFEA] p-4 text-center">
              <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold">SLA COUNTDOWN</div>
              <div className="font-editorial text-[44px] font-semibold text-[#DFBE6C] leading-none mt-1">{Math.max(0, ticket.slaMins - ticket.elapsed - tick)}<span className="text-[16px]"> min</span></div>
              <div className="mt-2"><Bar pct={slaPct(ticket)} color="linear-gradient(90deg,#9A7B3F,#DFBE6C)" /></div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-[12px]">
              {[["Assigned crew", ticket.tech], ["Distance", `${ticket.dist} km`], ["Unit", ticket.gen], ["Reported", `${ticket.reported} · ${ticket.channel}`]].map(([k, v]) => (
                <div key={k} className="rounded-lg cream-card-deep p-3"><div className="text-[10px] font-bold text-stone-500 uppercase">{k}</div><div className="font-bold mt-0.5">{v}</div></div>
              ))}
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4 text-[12.5px]">
              <div className="font-bold mb-2">Response playbook</div>
              {["Crew rolling — live GPS shared with client", "Swap 500 kVA warming at Warsan standby bay", "Hospital facilities looped in every 10 min", "Root-cause + load-bank retest before close-out"].map((s, i) => (
                <div key={s} className="flex gap-2.5 py-1.5"><span className="w-5 h-5 rounded-full bg-[#0F241D] text-[#DFBE6C] text-[10px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>{s}</div>
              ))}
            </div>
            <button onClick={() => { setSel(null); toast(`${ticket.id} resolved · SLA met · CSAT sent`); }} className="w-full btn-gold rounded-xl py-3 text-[13px] font-bold flex items-center justify-center gap-2"><CircleCheck size={16} /> MARK RESOLVED · CLOSE LOOP</button>
          </div>
        )}
      </Drawer>
    </div>
  );
}
