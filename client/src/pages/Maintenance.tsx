import { useMemo, useState } from "react";
import { Wrench, FlaskConical, ClipboardList, Zap, Paperclip, MapPin, CircleCheck } from "lucide-react";
import { WORKORDERS, EMPLOYEES, WorkOrder } from "../lib/seed";
import { SectionHead, Pill, Drawer, Kpi, Bar } from "../components/ui";

const STAGES = ["Queued", "In Progress", "Awaiting Parts", "Load-Bank Testing", "Certified Complete"];
const LOAD_STEPS = ["0%", "25%", "50%", "75%", "100%", "110%"];

export default function Maintenance({ toast }: { toast: (m: string) => void }) {
  const [sel, setSel] = useState<WorkOrder | null>(null);
  const [filter, setFilter] = useState("All");
  const [valves, setValves] = useState<Record<string, boolean>>({});

  const rows = useMemo(() => WORKORDERS.filter(w => filter === "All" || w.kind === filter), [filter]);
  const techs = EMPLOYEES.filter(e => e.group === "Field Technicians");

  const card = (w: WorkOrder) => (
    <button key={w.id} onClick={() => setSel(w)} className="w-full text-left bg-white rounded-xl border border-stone-200 hover:border-[#C5A059] hover:shadow-lg hover:shadow-[#C5A059]/10 p-3.5 transition-all group">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono2 text-[11px] font-bold text-[#0F241D]">{w.id}</span>
        <Pill tone={w.priority.includes("P1") ? "red" : w.priority.includes("P2") ? "amber" : "grey"}>{w.priority}</Pill>
      </div>
      <div className="text-[13px] font-bold mt-1.5 leading-snug group-hover:text-[#7a5f16]">{w.tier}</div>
      <div className="font-mono2 text-[11px] text-stone-500">{w.gen} · {w.kva} kVA</div>
      <div className="mt-2"><Bar pct={w.progress} color={w.progress === 100 ? undefined : w.kind === "Breakdown" ? "linear-gradient(90deg,#7a1f1f,#b3543f)" : undefined} /></div>
      <div className="flex items-center justify-between mt-2 text-[11px] text-stone-500"><span className="truncate">{w.tech}</span><span className="font-mono2 font-bold">{w.progress}%</span></div>
      {!w.partsReserved && <div className="mt-2 text-[10.5px] font-bold text-red-900 bg-red-950/[0.07] border border-red-900/20 rounded-lg px-2 py-1">⚠ Parts hold — reservation pending</div>}
    </button>
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi label="Open Work Orders" value={WORKORDERS.filter(w => w.stage !== "Certified Complete").length} sub="Across 5 stages" icon={Wrench} />
        <Kpi label="Major Overhauls" value={WORKORDERS.filter(w => w.tier.includes("4,000")).length} sub="4,000-hr class" delta="Swap cover staged" />
        <Kpi label="Load-Bank Queue" value={WORKORDERS.filter(w => w.stage === "Load-Bank Testing").length} sub="Certification bay" icon={Zap} />
        <Kpi label="Certified (Aug)" value={WORKORDERS.filter(w => w.stage === "Certified Complete").length} sub="With test certificates" />
      </div>

      <div className="cream-card rounded-2xl p-4 sm:p-6">
        <SectionHead eyebrow="Maintenance & Overhaul Console" title="Preventive work order board"
          desc="Drag-free stage tracking from initiation to certified load testing. Select a card for the full service dossier."
          action={<div className="flex gap-2">{["All", "Preventive", "Overhaul", "Breakdown"].map(f => <button key={f} onClick={() => setFilter(f)} className={`text-[12px] font-bold px-3.5 py-2 rounded-full border ${filter === f ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-600"}`}>{f}</button>)}</div>} />
        <div className="grid md:grid-cols-3 xl:grid-cols-5 gap-3">
          {STAGES.map(s => (
            <div key={s} className="rounded-xl cream-card-deep p-3 min-h-[200px]">
              <div className="flex items-center justify-between px-1 pb-2.5">
                <span className="text-[10px] font-bold tracking-luxe-sm text-[#0F241D] uppercase">{s}</span>
                <span className="text-[10px] font-mono2 font-bold bg-[#0F241D] text-[#DFBE6C] rounded-full w-5 h-5 flex items-center justify-center">{rows.filter(w => w.stage === s).length}</span>
              </div>
              <div className="space-y-2.5">{rows.filter(w => w.stage === s).map(card)}</div>
            </div>
          ))}
        </div>
      </div>

      <Drawer open={!!sel} onClose={() => setSel(null)} eyebrow="Service Order Dossier" title={sel?.id ?? ""} wide>
        {sel && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Pill tone="dark">{sel.tier}</Pill><Pill tone={sel.kind === "Breakdown" ? "red" : "gold"}>{sel.kind}</Pill>
              <Pill tone={sel.priority.includes("P1") ? "red" : "grey"}>{sel.priority}</Pill>
            </div>
            <div className="font-mono2 text-[13px] font-semibold">{sel.gen} · {sel.kva} kVA</div>
            <div className="grid sm:grid-cols-3 gap-2.5 text-[12px]">
              {[["Opened", sel.opened], ["Due", sel.due], ["Cost", `AED ${sel.cost.toLocaleString()}`]].map(([k, v]) => (
                <div key={k} className="rounded-lg cream-card-deep p-3"><div className="text-[10px] font-bold text-stone-500 uppercase">{k}</div><div className="font-bold font-mono2 mt-0.5">{v}</div></div>
              ))}
            </div>

            {/* oil lab */}
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="text-[12px] font-bold uppercase tracking-wider flex items-center gap-2"><FlaskConical size={14} className="text-[#9A7B3F]" /> Oil lab report {sel.labAttached && <Pill tone="green">Attached</Pill>}</div>
              {sel.labAttached ? (
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                  {[["Fe 18 ppm", "Normal", true], ["Visc 14.2 cSt", "In grade", true], ["Soot 0.6%", "Watch", false]].map(([a, b, ok]: any) => (
                    <div key={a} className={`rounded-lg border p-2.5 ${ok ? "border-emerald-800/25 bg-emerald-900/[0.05]" : "border-amber-700/30 bg-amber-600/[0.06]"}`}>
                      <div className="font-mono2 text-[12px] font-bold">{a}</div><div className="text-[10.5px] font-bold text-stone-500">{b}</div>
                    </div>
                  ))}
                </div>
              ) : <button onClick={() => toast("Lab request dispatched · 24h turnaround")} className="mt-2.5 text-[12px] font-bold text-[#7a5f16] border border-dashed border-[#C5A059]/60 rounded-lg w-full py-2.5 flex items-center justify-center gap-1.5"><Paperclip size={13} /> REQUEST LAB DRAW</button>}
              <div className="text-[11.5px] text-stone-500 mt-2 italic">{sel.notes}</div>
            </div>

            {/* valve checklist */}
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="text-[12px] font-bold uppercase tracking-wider flex items-center gap-2"><ClipboardList size={14} className="text-[#9A7B3F]" /> Valve adjustment checklist · {sel.valves}%</div>
              <div className="mt-2"><Bar pct={sel.valves} /></div>
              <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                {["Inlet 0.38mm ×6", "Exhaust 0.76mm ×6", "Injector torque 68Nm", "Bridge adjustment"].map(v => (
                  <button key={v} onClick={() => setValves(p => ({ ...p, [v + sel.id]: !p[v + sel.id] }))} className="flex items-center gap-2 text-[12px] font-medium border border-stone-200 rounded-lg px-2.5 py-2 hover:border-[#C5A059] text-left">
                    <span className={`w-4.5 h-4.5 w-[18px] h-[18px] rounded border flex items-center justify-center text-[11px] ${valves[v + sel.id] ? "bg-emerald-900 border-emerald-900 text-emerald-100" : "border-stone-300 text-transparent"}`}>✓</span>{v}
                  </button>
                ))}
              </div>
            </div>

            {/* load bank curve */}
            <div className="rounded-xl bg-[#0F241D] text-[#F3EFEA] p-4 border border-[#C5A059]/40">
              <div className="text-[12px] font-bold uppercase tracking-wider flex items-center gap-2 text-[#DFBE6C]"><Zap size={14} /> Load-bank validation curve</div>
              <div className="flex items-end gap-2 h-36 mt-3">
                {sel.loadbank.map((v, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                    <span className="text-[9.5px] font-mono2 text-[#DFBE6C]">{v}V</span>
                    <div className="w-full rounded-t-md relative" style={{ height: `${52 + i * 11}%`, background: "linear-gradient(180deg,#DFBE6C,#7a5f16)", opacity: 0.55 + i * 0.09 }} />
                    <span className="text-[9.5px] font-bold text-[#F3EFEA]/70">{LOAD_STEPS[i]}</span>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-[#F3EFEA]/55 mt-2.5">Voltage regulation ±1.2% · frequency 50.0 Hz ±0.3 · 60-min soak at 110% — <b className="text-emerald-300">WITHIN BS 5514</b></div>
            </div>

            {/* dispatch */}
            <div className="rounded-xl cream-card-deep p-4">
              <div className="text-[12px] font-bold uppercase tracking-wider flex items-center gap-2"><MapPin size={14} /> Proximity dispatch — equipped parts kits</div>
              <div className="mt-2.5 space-y-2">
                {techs.slice(0, 3).map((t, i) => (
                  <div key={t.id} className="flex items-center gap-3 bg-white rounded-lg border border-stone-200 p-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#0F241D] text-[#DFBE6C] flex items-center justify-center text-[11px] font-bold">{t.name.split(" ").map(x => x[0]).slice(0, 2).join("")}</div>
                    <div className="flex-1"><div className="text-[12.5px] font-bold">{t.name} {i === 0 && <Pill tone="green">Assigned</Pill>}</div><div className="text-[11px] text-stone-500">{t.dist} km away · Kit: filters + belts + DSE spare</div></div>
                    <button onClick={() => toast(`${t.name} dispatched · ETA ${Math.round(t.dist * 2.4)} min`)} className="text-[11px] font-bold border border-[#0F241D] rounded-lg px-3 py-1.5 hover:bg-[#0F241D] hover:text-[#DFBE6C]">DISPATCH</button>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">{sel.parts.map(p => <Pill key={p} tone={sel.partsReserved ? "green" : "red"}>{sel.partsReserved ? "◈ Reserved · " : "○ Pending · "}{p}</Pill>)}</div>
            </div>

            <button onClick={() => { setSel(null); toast(`${sel.id} advanced · certificate pending QA`); }} className="w-full btn-gold rounded-xl py-3 text-[13px] font-bold flex items-center justify-center gap-2"><CircleCheck size={16} /> ADVANCE STAGE · QA SIGN-OFF</button>
          </div>
        )}
      </Drawer>
    </div>
  );
}
