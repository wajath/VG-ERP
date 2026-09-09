import { useMemo, useState } from "react";
import { FileText, Truck, Fuel, Calculator, PenLine, CircleCheck, Clock3 } from "lucide-react";
import { CONTRACTS, fmtAED, Contract } from "../lib/seed";
import { SectionHead, Pill, Drawer, Modal, Kpi, Bar } from "../components/ui";

export default function Contracts({ toast }: { toast: (m: string) => void }) {
  const [q, setQ] = useState("");
  const [bill, setBill] = useState("All billing");
  const [sel, setSel] = useState<Contract | null>(null);
  const [offhire, setOffhire] = useState(false);
  const [fuelRet, setFuelRet] = useState(62);
  const [meterOver, setMeterOver] = useState(38);
  const [wear, setWear] = useState("Normal");

  const rows = useMemo(() => CONTRACTS.filter(c =>
    (bill === "All billing" || c.billing === bill) &&
    (!q || (c.customer + c.id + c.site).toLowerCase().includes(q.toLowerCase()))
  ), [q, bill]);

  const mrr = CONTRACTS.reduce((s, c) => s + c.monthVal, 0);
  const active = CONTRACTS.filter(c => c.status === "Active").length;
  const overageRev = CONTRACTS.reduce((s, c) => s + c.overage * 45, 0);

  // off-hire math
  const overageRate = 45;
  const overageBill = meterOver * overageRate;
  const fuelShort = Math.max(0, 85 - fuelRet);
  const fuelBill = Math.round(fuelShort * 4.6);
  const wearBill = wear === "Normal" ? 0 : wear === "Minor" ? 1800 : 9500;
  const total = overageBill + fuelBill + wearBill;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi label="Active Leases" value={active} sub="18-contract portfolio" icon={FileText} delta="2 renewals due Oct" />
        <Kpi label="Monthly Recurring" value={fmtAED(mrr)} sub="Contracted MRR" icon={Calculator} delta="▲ 6.4% QoQ" />
        <Kpi label="Overage Billable" value={fmtAED(overageRev)} sub="Meter hours beyond allowance" />
        <Kpi label="Mobilizations" value="6" sub="This week · POD tracked" icon={Truck} />
      </div>

      <div className="cream-card rounded-2xl p-4 sm:p-6">
        <SectionHead eyebrow="Lease Portfolio" title="Rental contracts & commercial terms"
          desc="Daily standby, 8-hour single shift, 12-hour double shift and 24-hour prime power billing."
          action={<button onClick={() => toast("Lease wizard opened · draft CTR-2026-019")} className="btn-gold rounded-xl px-4 py-2.5 text-[12.5px] font-bold">+ NEW LEASE</button>} />
        <div className="flex flex-wrap gap-2 mb-3">
          {["All billing", "Daily Standby", "8-Hr Single Shift", "12-Hr Double Shift", "24-Hr Prime Power"].map(b => (
            <button key={b} onClick={() => setBill(b)} className={`text-[12px] font-semibold px-3.5 py-1.5 rounded-full border transition-all ${bill === b ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-600 hover:border-[#C5A059]"}`}>{b}</button>
          ))}
        </div>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search customer, contract, site…" className="input-luxe w-full mb-3" />
        <div className="overflow-x-auto scroll-thin rounded-xl border border-[#C5A059]/30">
          <table className="table-luxe w-full bg-[#FBF9F5] min-w-[980px]">
            <thead><tr><th>Contract</th><th>Customer · Site</th><th>Billing Mode</th><th>Capacity</th><th>Day Rate</th><th>Monthly</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map(c => (
                <tr key={c.id} onClick={() => setSel(c)} className="cursor-pointer">
                  <td className="font-mono2 font-semibold">{c.id}<div className="text-[10.5px] text-stone-500 font-sans">{c.start} → {c.end}</div></td>
                  <td><span className="font-bold">{c.customer}</span><div className="text-[10.5px] text-stone-500">{c.site} · {c.industry}</div></td>
                  <td><Pill tone="gold">{c.billing}</Pill></td>
                  <td className="font-mono2">{c.kvaTotal.toLocaleString()} kVA<div className="text-[10.5px] text-stone-500 font-sans">{c.units.length} unit(s)</div></td>
                  <td className="font-mono2 font-semibold">{fmtAED(c.dayRate)}</td>
                  <td className="font-mono2 font-semibold text-[#7a5f16]">{fmtAED(c.monthVal)}</td>
                  <td><Pill tone={c.status === "Active" ? "green" : c.status === "Mobilizing" ? "blue" : "amber"}>{c.status}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* contract drawer */}
      <Drawer open={!!sel} onClose={() => setSel(null)} eyebrow="Lease Dossier · Commercial Terms" title={sel?.id ?? ""} wide>
        {sel && (
          <div className="space-y-4">
            <div>
              <div className="font-editorial text-[22px] font-semibold text-[#0A1914]">{sel.customer}</div>
              <div className="text-[12px] text-stone-500">{sel.site} · {sel.industry} · Mgr {sel.manager}</div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl cream-card-deep p-4">
                <div className="text-[10px] tracking-luxe-sm font-bold text-stone-500">BILLING PROFILE</div>
                <div className="text-[14px] font-bold mt-1">{sel.billing}</div>
                <div className="mt-2"><Bar pct={sel.billing.includes("24") ? 100 : sel.billing.includes("12") ? 66 : sel.billing.includes("8") ? 40 : 18} /></div>
                <div className="text-[11.5px] text-stone-500 mt-2">Fuel {sel.fuelIncluded ? "included at 75% load curve" : "client-supplied · reconciled weekly"} · Overage AED 45/h</div>
              </div>
              <div className="rounded-xl cream-card-deep p-4">
                <div className="text-[10px] tracking-luxe-sm font-bold text-stone-500">FINANCIALS</div>
                <div className="flex justify-between text-[12.5px] mt-1.5"><span>Day rate</span><b className="font-mono2">{fmtAED(sel.dayRate)}</b></div>
                <div className="flex justify-between text-[12.5px] mt-1"><span>Monthly value</span><b className="font-mono2 text-[#7a5f16]">{fmtAED(sel.monthVal)}</b></div>
                <div className="flex justify-between text-[12.5px] mt-1"><span>Overage accrued</span><b className="font-mono2">{sel.overage}h · {fmtAED(sel.overage * 45)}</b></div>
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Leased units ({sel.units.length})</div>
              {sel.units.map(u => <div key={u} className="flex justify-between text-[12.5px] py-1.5 border-b border-stone-900/5 last:border-0"><span className="font-mono2 font-semibold">{u}</span><span className="text-stone-500">Meter within allowance ✓</span></div>)}
            </div>
            <div className="rounded-xl border border-[#C5A059]/40 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5"><Truck size={13} /> Mobilization timeline</div>
              <div className="mt-3 space-y-0">
                {[["Low-bed dispatched — Warsan", "06:10 · OTP", true], ["Site offload + positioning", "08:25 · Crane assist", true], ["ATS + earth + battery checks", "09:05 · All PASS", true], ["POD countersignature", "Pending client director", false]].map(([t, s, done]: any) => (
                  <div key={t} className="flex gap-3">
                    <div className="flex flex-col items-center"><span className={`w-4 h-4 rounded-full border-2 ${done ? "bg-[#0F241D] border-[#0F241D] text-[#DFBE6C] text-[9px] flex items-center justify-center" : "border-stone-300"}`}>{done ? "✓" : ""}</span><span className="w-[2px] flex-1 bg-stone-200" /></div>
                    <div className="pb-3.5"><div className="text-[12.5px] font-bold">{t}</div><div className="text-[11px] text-stone-500">{s}</div></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setOffhire(true)} className="flex-1 rounded-xl border border-[#0F241D] py-2.5 text-[12.5px] font-bold hover:bg-[#0F241D] hover:text-[#DFBE6C] transition-all">OFF-HIRE RECONCILIATION</button>
              <button onClick={() => toast(`Invoice ${sel.id}-SEP drafted · VAT 5% applied`)} className="flex-1 btn-gold rounded-xl py-2.5 text-[12.5px] font-bold">RAISE SEPT INVOICE</button>
            </div>
          </div>
        )}
      </Drawer>

      {/* off-hire modal */}
      <Modal open={offhire} onClose={() => setOffhire(false)} title="Off-Hire Reconciliation">
        <div className="space-y-4 text-[13px]">
          <div className="rounded-xl cream-card-deep p-4">
            <div className="font-bold flex items-center gap-1.5"><Fuel size={14} /> Fuel reconciliation</div>
            <div className="flex justify-between text-[12px] mt-2"><span>Dispatched at 85% · returned at</span><b className="font-mono2">{fuelRet}%</b></div>
            <input type="range" min={10} max={100} value={fuelRet} onChange={e => setFuelRet(+e.target.value)} className="w-full mt-2 accent-[#9A7B3F]" />
            <div className="text-[12px] mt-1">Shortfall {fuelShort}% → <b className="font-mono2">{fmtAED(fuelBill)}</b> @ AED 4.6/L</div>
          </div>
          <div className="rounded-xl cream-card-deep p-4">
            <div className="font-bold flex items-center gap-1.5"><Clock3 size={14} /> Runtime meter overage</div>
            <div className="flex justify-between text-[12px] mt-2"><span>Hours beyond allowance</span><b className="font-mono2">{meterOver}h</b></div>
            <input type="range" min={0} max={200} value={meterOver} onChange={e => setMeterOver(+e.target.value)} className="w-full mt-2 accent-[#9A7B3F]" />
            <div className="text-[12px] mt-1">Overage {meterOver}h × AED 45 = <b className="font-mono2">{fmtAED(overageBill)}</b></div>
          </div>
          <div className="rounded-xl cream-card-deep p-4">
            <div className="font-bold">Wear assessment</div>
            <div className="flex gap-2 mt-2">{["Normal", "Minor", "Major"].map(w => <button key={w} onClick={() => setWear(w)} className={`flex-1 text-[12px] font-bold py-2 rounded-lg border ${wear === w ? "bg-[#0F241D] text-[#DFBE6C] border-[#0F241D]" : "border-stone-300 text-stone-500"}`}>{w} · {w === "Normal" ? "0" : w === "Minor" ? "1.8k" : "9.5k"}</button>)}</div>
          </div>
          <div className="rounded-xl bg-[#0F241D] text-[#F3EFEA] p-4 flex items-center justify-between">
            <div><div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold">TOTAL RECOVERY</div><div className="font-editorial text-[28px] font-semibold text-[#DFBE6C]">{fmtAED(total)}</div></div>
            <Calculator size={28} className="text-[#DFBE6C]/50" />
          </div>
          <div className="rounded-xl border-2 border-dashed border-[#C5A059]/60 p-3.5 flex items-center gap-2 text-[12.5px] font-semibold text-[#7a5f16]"><PenLine size={14} /> Client signature captured · wear photos (6) attached</div>
          <button onClick={() => { setOffhire(false); toast("Off-hire certificate issued · recovery invoiced"); }} className="w-full btn-gold rounded-xl py-3 text-[13px] font-bold flex items-center justify-center gap-2"><CircleCheck size={16} /> ISSUE OFF-HIRE CERTIFICATE</button>
        </div>
      </Modal>
    </div>
  );
}
