import { useMemo, useState } from "react";
import { Package, TriangleAlert, CircleCheck, XCircle, Scale, FileCheck2 } from "lucide-react";
import { SKUS, MATCHDOCS, TOTALS, fmtAED, Sku } from "../lib/seed";
import { SectionHead, Pill, Drawer, Kpi, Bar } from "../components/ui";

export default function Procurement({ toast }: { toast: (m: string) => void }) {
  const [sel, setSel] = useState<Sku | null>(null);
  const [qty, setQty] = useState(120);
  const [match, setMatch] = useState<string | null>(null);
  const [approved, setApproved] = useState<Record<string, boolean>>({});

  const breach = SKUS.filter(s => s.stock <= s.min);
  const cover = (s: Sku) => Math.round((s.stock / s.max) * 100);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi label="Inventory Value" value={fmtAED(TOTALS.invValue)} sub="Warsan central stores" icon={Package} />
        <Kpi label="Below Safety Stock" value={breach.length} sub="Auto PO triggers raised" delta="Approval required" />
        <Kpi label="Matched · Ready" value={MATCHDOCS.filter(m => m.status.includes("Ready")).length} sub="3-way audit passed" />
        <Kpi label="Blocked / Hold" value={MATCHDOCS.filter(m => m.status.includes("Blocked") || m.status.includes("Hold")).length} sub="Variance review" />
      </div>

      {breach.length > 0 && (
        <div className="rounded-2xl border border-[#b3543f]/40 p-4 sm:p-5 flex flex-wrap items-center gap-3" style={{ background: "linear-gradient(120deg,#2a1210,#0F241D)" }}>
          <TriangleAlert size={20} className="text-[#e8a08a]" />
          <div className="flex-1 min-w-[220px]">
            <div className="text-[13px] font-bold text-[#f5d9c8]">Automated reorder triggers — {breach.length} SKUs breached minimum safety margins</div>
            <div className="text-[12px] text-[#F3EFEA]/55">Draft POs prepared for director approval · lead times 2–14 days.</div>
          </div>
          <button onClick={() => toast(`${breach.length} purchase orders sent for approval`)} className="btn-gold rounded-xl px-5 py-2.5 text-[12.5px] font-bold">APPROVE ALL DRAFT POs</button>
        </div>
      )}

      <div className="grid xl:grid-cols-2 gap-4 sm:gap-5">
        {/* registry */}
        <div className="cream-card rounded-2xl p-4 sm:p-6">
          <SectionHead eyebrow="Critical Inventory Registry" title="Spares & consumables" desc="Real-time Warsan bin counts. Select a row to raise a purchase order." />
          <div className="space-y-2.5 max-h-[560px] overflow-y-auto scroll-thin pr-1">
            {SKUS.map(s => {
              const low = s.stock <= s.min;
              return (
                <button key={s.id} onClick={() => { setSel(s); setQty(s.max - s.stock); }} className={`w-full text-left bg-white rounded-xl border p-3.5 transition-all hover:shadow-md ${low ? "border-[#b3543f]/50" : "border-stone-200 hover:border-[#C5A059]"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold">{s.name}</span>
                    {low ? <Pill tone="red">▼ REORDER · {s.stock}{s.unit}</Pill> : <Pill tone="green">{s.stock} {s.unit}</Pill>}
                  </div>
                  <div className="text-[11px] text-stone-500 font-mono2 mt-0.5">{s.code} · Bin {s.bin} · {s.supplier} · {s.lead}</div>
                  <div className="mt-2"><Bar pct={cover(s)} color={low ? "linear-gradient(90deg,#7a1f1f,#b3543f)" : undefined} /></div>
                  <div className="flex justify-between text-[10.5px] text-stone-500 mt-1 font-mono2"><span>Min {s.min} · Max {s.max}</span><span>AED {s.cost.toLocaleString()}/{s.unit}</span></div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-way matching */}
        <div className="cream-card rounded-2xl p-4 sm:p-6">
          <SectionHead eyebrow="Three-Way Accounting Audit" title="PO · GRN · Invoice match" desc="Payment releases only when all three documents reconcile within tolerance." />
          <div className="space-y-3">
            {MATCHDOCS.map(m => (
              <div key={m.id} className={`rounded-xl border bg-white p-4 ${m.status.includes("Blocked") ? "border-[#b3543f]/50" : m.status.includes("Ready") ? "border-emerald-800/30" : "border-stone-200"}`}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono2 text-[12px] font-bold">{m.po}</span>
                  <Pill tone={m.status.includes("Ready") ? "green" : m.status.includes("Blocked") || m.status.includes("Hold") ? "red" : "amber"}>{m.status}</Pill>
                </div>
                <div className="text-[12px] font-semibold mt-1">{m.sku}</div>
                <div className="text-[11px] text-stone-500">{m.vendor} · Qty {m.qty}</div>
                <div className="grid grid-cols-3 gap-2 mt-2.5 text-center">
                  {[[m.po, fmtAED(m.poTotal), "PO"], [`${m.grnQty}/${m.qty}`, m.grnDate, "GRN"], [fmtAED(m.invTotal), m.invDate, "INVOICE"]].map(([a, b, l]: any, i) => (
                    <div key={l + i} className="rounded-lg cream-card-deep p-2"><div className="font-mono2 text-[11px] font-bold">{a}</div><div className="text-[10px] text-stone-500">{b}</div><div className="text-[9px] font-bold tracking-luxe-sm text-[#9A7B3F]">{l}</div></div>
                  ))}
                </div>
                <div className={`mt-2 text-[11.5px] font-bold font-mono2 ${m.variance === 0 ? "text-emerald-800" : "text-red-900"}`}>Variance {m.variance >= 0 ? "+" : ""}{fmtAED(m.variance).replace("AED", "AED ")}</div>
                <div className="flex gap-2 mt-2.5">
                  <button onClick={() => setMatch(m.id)} className="flex-1 text-[11.5px] font-bold border border-stone-300 rounded-lg py-1.5 hover:border-[#C5A059] flex items-center justify-center gap-1"><Scale size={12} /> AUDIT TRAIL</button>
                  {m.status.includes("Ready") && !approved[m.id] && (
                    <button onClick={() => { setApproved(a => ({ ...a, [m.id]: true })); toast(`${m.po} authorised for payment · ${fmtAED(m.invTotal)}`); }} className="flex-1 btn-gold text-[11.5px] font-bold rounded-lg py-1.5">AUTHORISE PAYMENT</button>
                  )}
                  {approved[m.id] && <span className="flex-1 text-center text-[11.5px] font-bold text-emerald-800 bg-emerald-900/10 border border-emerald-800/25 rounded-lg py-1.5">✓ PAID · {m.invDate}</span>}
                </div>
                {match === m.id && (
                  <div className="mt-2.5 rounded-lg bg-[#0F241D] text-[#F3EFEA] p-3 text-[11.5px] space-y-1 font-mono2">
                    <div>▸ PO raised by Procurement · 24 Aug · AED rate locked</div>
                    <div>▸ GRN signed — storekeeper + QA · {m.grnDate} · {m.grnQty}/{m.qty} accepted</div>
                    <div>▸ Invoice {m.po.replace("PO", "INV")} · {m.invDate} · VAT 5% verified · TRN matched</div>
                    <div className="text-[#DFBE6C]">▸ {m.variance === 0 && m.grnQty === m.qty ? "All three agree — clear to pay." : `Exception: ${m.status}. Routed to Finance Controller.`}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PO drawer */}
      <Drawer open={!!sel} onClose={() => setSel(null)} eyebrow="Purchase Order · Director Approval" title={sel?.code ?? ""}>
        {sel && (
          <div className="space-y-4">
            <div className="font-editorial text-[22px] font-semibold">{sel.name}</div>
            <div className="grid grid-cols-2 gap-2.5 text-[12px]">
              {[["On hand", `${sel.stock} ${sel.unit}`], ["Safety min", `${sel.min} ${sel.unit}`], ["Unit cost", `AED ${sel.cost.toLocaleString()}`], ["Lead time", sel.lead]].map(([k, v]) => (
                <div key={k} className="rounded-lg cream-card-deep p-3"><div className="text-[10px] font-bold text-stone-500 uppercase">{k}</div><div className="font-bold font-mono2 mt-0.5">{v}</div></div>
              ))}
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="text-[12px] font-bold">Replenish to max ({sel.max} {sel.unit})</div>
              <input type="range" min={10} max={sel.max} value={qty} onChange={e => setQty(+e.target.value)} className="w-full mt-2 accent-[#9A7B3F]" />
              <div className="flex justify-between text-[12.5px] mt-1"><span>Order qty <b className="font-mono2">{qty} {sel.unit}</b></span><span>Line total <b className="font-mono2 text-[#7a5f16]">{fmtAED(qty * sel.cost)}</b></span></div>
              <div className="text-[11.5px] text-stone-500 mt-1">Preferred vendor {sel.supplier} · {sel.lead} · 2% early-pay discount</div>
            </div>
            <div className="rounded-xl bg-[#0F241D] text-[#F3EFEA] p-4">
              <div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold">APPROVAL CHAIN</div>
              <div className="mt-2 space-y-1.5 text-[12px]">
                <div className="flex items-center gap-2"><CircleCheck size={14} className="text-emerald-400" /> Storekeeper — stock count verified</div>
                <div className="flex items-center gap-2"><CircleCheck size={14} className="text-emerald-400" /> Procurement — 3-quote comparison filed</div>
                <div className="flex items-center gap-2"><XCircle size={14} className="text-[#DFBE6C]" /> Director — pending your authorisation</div>
              </div>
            </div>
            <button onClick={() => { setSel(null); toast(`PO raised · ${qty}× ${sel.code} · ${fmtAED(qty * sel.cost)}`); }} className="w-full btn-gold rounded-xl py-3 text-[13px] font-bold flex items-center justify-center gap-2"><FileCheck2 size={16} /> AUTHORISE & ISSUE PO</button>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export function _skus() { return useMemo(() => SKUS, []); }
