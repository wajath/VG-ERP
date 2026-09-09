import { useMemo, useState } from "react";
import { Fingerprint, MapPin, Wallet, Lock, Download, Star } from "lucide-react";
import { EMPLOYEES, TOTALS, fmtAED, Employee } from "../lib/seed";
import { SectionHead, Pill, Drawer, Kpi } from "../components/ui";

const GROUPS = ["All staff", "Field Technicians", "Depot Mechanics", "Commercial Sales", "Admin / Finance"];

export default function Workforce({ toast }: { toast: (m: string) => void }) {
  const [g, setG] = useState("All staff");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Employee | null>(null);
  const [ot, setOt] = useState(12);
  const [night, setNight] = useState(4);

  const rows = useMemo(() => EMPLOYEES.filter(e =>
    (g === "All staff" || e.group === g) &&
    (!q || (e.name + e.title + e.id).toLowerCase().includes(q.toLowerCase()))
  ), [g, q]);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    EMPLOYEES.forEach(e => { m[e.group] = (m[e.group] || 0) + 1; });
    return m;
  }, []);

  const gross = (e: Employee) => e.base + e.overtime + e.oncall + ot * 85 + night * 120;
  const net = (e: Employee) => Math.round(gross(e) * 0.94);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi label="Headcount" value="50" sub="18 tech · 4 depot · 8 sales · 20 admin" />
        <Kpi label="Present Today" value={EMPLOYEES.filter(e => e.status === "Active").length} sub="Biometric + geofenced" delta="96% attendance" />
        <Kpi label="On Client Sites" value={EMPLOYEES.filter(e => e.attend.includes("Geofenced")).length} sub="GPS-verified now" />
        <Kpi label="Monthly Payroll" value={fmtAED(TOTALS.payroll)} sub="Base + OT + on-call" />
      </div>

      <div className="grid xl:grid-cols-3 gap-4 sm:gap-5">
        <div className="xl:col-span-2 cream-card rounded-2xl p-4 sm:p-6">
          <SectionHead eyebrow="Employee Directory" title="50 specialists" desc="Filter by function. Select any profile for the payroll & shift computation preview." />
          <div className="flex flex-wrap gap-2 mb-3">
            {GROUPS.map(x => <button key={x} onClick={() => setG(x)} className={`text-[12px] font-semibold px-3.5 py-1.5 rounded-full border ${g === x ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-600 hover:border-[#C5A059]"}`}>{x}{x !== "All staff" && <span className="ml-1.5 font-mono2 opacity-70">{counts[x]}</span>}</button>)}
          </div>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, title, ID…" className="input-luxe w-full mb-3" />
          <div className="overflow-x-auto scroll-thin rounded-xl border border-[#C5A059]/30 max-h-[560px] overflow-y-auto">
            <table className="table-luxe w-full bg-[#FBF9F5] min-w-[720px]">
              <thead className="sticky top-0"><tr><th>Employee</th><th>Function</th><th>Attendance</th><th>Gross</th></tr></thead>
              <tbody>
                {rows.map(e => (
                  <tr key={e.id} onClick={() => { setSel(e); }} className="cursor-pointer">
                    <td><div className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-full bg-[#0F241D] text-[#DFBE6C] flex items-center justify-center text-[10px] font-bold shrink-0">{e.name.split(" ").map(x => x[0]).slice(0, 2).join("")}</span><span><span className="font-bold block">{e.name}</span><span className="text-[10.5px] text-stone-500 font-mono2">{e.id} · ★ {e.rating}</span></span></div></td>
                    <td><span className="font-medium">{e.title}</span><div className="text-[10.5px] text-stone-500">{e.group}</div></td>
                    <td>
                      <Pill tone={e.attend.includes("Geofenced") ? "green" : e.attend.includes("Remote") ? "blue" : "gold"}>{e.attend.includes("Geo") ? "◉ " : e.attend.includes("Bio") ? "▣ " : "⌂ "}{e.attend}</Pill>
                      <div className="text-[10.5px] text-stone-500 mt-1 font-mono2">in {e.checkIn}</div>
                    </td>
                    <td className="font-mono2 font-semibold">{fmtAED(gross(e))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl forest-panel border border-[rgba(212,175,55,0.35)] p-5 text-[#F3EFEA]">
            <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">GPS-Geofenced Attendance</div>
            <div className="font-editorial text-[24px] font-semibold">Live verification log</div>
            <div className="mt-3 space-y-2 max-h-[300px] overflow-y-auto scroll-thin dark-scroll pr-1">
              {EMPLOYEES.slice(0, 10).map(e => (
                <div key={e.id} className="flex items-center gap-2.5 rounded-lg border border-[rgba(212,175,55,0.22)] bg-white/[0.03] p-2.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${e.attend.includes("Geofenced") ? "bg-emerald-400 animate-pulse" : "bg-[#DFBE6C]"}`} />
                  <div className="flex-1 min-w-0"><div className="text-[12px] font-bold truncate">{e.name}</div><div className="text-[10.5px] text-[#F3EFEA]/50 truncate">{e.attend} · {e.site}</div></div>
                  <span className="font-mono2 text-[10.5px] text-[#DFBE6C]">{e.checkIn}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-[#F3EFEA]/55"><Fingerprint size={13} className="text-[#DFBE6C]" /> Depot turnstiles + 250 m site geofences · spoof-blocked</div>
          </div>
          <div className="cream-card rounded-2xl p-5">
            <div className="text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase">Shift Economics</div>
            <div className="font-editorial text-[22px] font-semibold">Overtime engine</div>
            <div className="mt-3 space-y-3 text-[12.5px]">
              <div><div className="flex justify-between font-bold"><span>Overtime hours</span><span className="font-mono2">{ot}h × AED 85</span></div><input type="range" min={0} max={60} value={ot} onChange={e => setOt(+e.target.value)} className="w-full accent-[#9A7B3F]" /></div>
              <div><div className="flex justify-between font-bold"><span>Night / on-call shifts</span><span className="font-mono2">{night} × AED 120</span></div><input type="range" min={0} max={15} value={night} onChange={e => setNight(+e.target.value)} className="w-full accent-[#9A7B3F]" /></div>
              <div className="rounded-lg cream-card-deep p-3 flex justify-between"><span>Sample uplift / tech</span><b className="font-mono2 text-[#7a5f16]">+{fmtAED(ot * 85 + night * 120)}</b></div>
            </div>
          </div>
        </div>
      </div>

      <Drawer open={!!sel} onClose={() => setSel(null)} eyebrow="Technician & Payroll Dossier" title={sel?.name ?? ""}>
        {sel && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#0F241D] text-[#DFBE6C] flex items-center justify-center text-[16px] font-bold">{sel.name.split(" ").map(x => x[0]).slice(0, 2).join("")}</div>
              <div><div className="font-bold text-[15px]">{sel.title}</div><div className="text-[12px] text-stone-500">{sel.group} · {sel.id} · {sel.phone}</div>
                <div className="flex gap-1.5 mt-1.5 flex-wrap"><Pill tone="green"><MapPin size={10} /> {sel.site}</Pill><Pill tone="gold"><Star size={10} /> {sel.rating} · {sel.jobsDone} jobs</Pill></div></div>
            </div>
            <div className="rounded-xl cream-card-deep p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5"><Wallet size={13} /> Payroll computation preview — September 2026</div>
              <div className="mt-2.5 space-y-1.5 text-[12.5px]">
                {[["Base salary", sel.base], ["Overtime accrued", sel.overtime], ["24/7 on-call allowance", sel.oncall], [`Variable OT · ${ot}h`, ot * 85], [`Night differential · ${night}`, night * 120]].map(([k, v]: any) => (
                  <div key={k} className="flex justify-between"><span className="text-stone-600">{k}</span><b className="font-mono2">+ {fmtAED(v)}</b></div>
                ))}
                <div className="flex justify-between text-red-900"><span>GOSI / pension (6%)</span><b className="font-mono2">− {fmtAED(Math.round(gross(sel) * 0.06))}</b></div>
                <div className="tick-line my-2" />
                <div className="flex justify-between text-[14px]"><span className="font-bold">Net payable</span><b className="font-mono2 text-[#7a5f16]">{fmtAED(net(sel))}</b></div>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => toast(`Encrypted payslip issued · ${sel.id}`)} className="flex-1 btn-gold rounded-lg py-2 text-[12px] font-bold flex items-center justify-center gap-1.5"><Lock size={13} /> ENCRYPTED PAYSLIP</button>
                <button onClick={() => toast(`Payslip PDF queued for download`)} className="px-3.5 rounded-lg border border-[#0F241D] hover:bg-[#0F241D] hover:text-[#DFBE6C] transition-all"><Download size={15} /></button>
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Certified skills</div>
              <div className="flex flex-wrap gap-1.5 mt-2">{sel.skills.map(s => <Pill key={s} tone="gold">{s}</Pill>)}<Pill tone="grey">HSE Level 2</Pill><Pill tone="grey">First Aid</Pill></div>
              <div className="text-[11.5px] text-stone-500 mt-2.5">Next cert renewal 14 Oct 2026 · leave balance 18.5 days</div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
