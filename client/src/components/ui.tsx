import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Boxes, FileText, Wrench, ShoppingCart, Users, Siren,
  Crown, ChevronLeft, ChevronRight, Search, Bell, X, Menu, Building2, Zap,
} from "lucide-react";

export const NAV = [
  { id: "overview", label: "Executive Overview", icon: LayoutDashboard, desc: "Command at a glance" },
  { id: "fleet", label: "Fleet & Telematics", icon: Boxes, desc: "80-unit asset registry" },
  { id: "contracts", label: "Contracts & Logistics", icon: FileText, desc: "Leases & mobilization" },
  { id: "maintenance", label: "Maintenance & WO", icon: Wrench, desc: "PMWO console" },
  { id: "procurement", label: "Procurement & Spares", icon: ShoppingCart, desc: "Inventory & 3-way match" },
  { id: "workforce", label: "Workforce HRMS", icon: Users, desc: "50 personnel" },
  { id: "helpdesk", label: "Helpdesk SLA", icon: Siren, desc: "Incident command" },
  { id: "client", label: "Client Portal", icon: Building2, desc: "Preview as customer" },
];

export function Sidebar({ active, setActive, collapsed, setCollapsed, mobileOpen, setMobileOpen }: any) {
  const inner = (
    <div className={`h-full flex flex-col forest-panel text-[#F3EFEA] ${collapsed ? "w-[76px]" : "w-[268px]"} transition-all duration-300`}>
      <div className={`flex items-center gap-3 px-5 pt-6 pb-5 gold-hairline-b ${collapsed ? "justify-center px-2" : ""}`}>
        <div className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(160deg,#DFBE6C,#9A7B3F)", boxShadow: "0 6px 18px -6px rgba(212,175,55,.6)" }}>
          <Zap size={20} className="text-[#0A1914]" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <div>
            <div className="font-editorial text-[21px] leading-none font-semibold tracking-wide text-[#F3EFEA]">MERIDIAN</div>
            <div className="text-[9px] tracking-luxe text-[#DFBE6C] mt-1.5 font-semibold">POWER RENTALS · EST. 1998</div>
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="px-5 pt-4 pb-1">
          <div className="text-[9px] tracking-luxe text-[#DFBE6C]/70 font-semibold">ENTERPRISE ERP · v4.2</div>
        </div>
      )}
      <nav className="flex-1 overflow-y-auto scroll-thin dark-scroll px-3 py-2 space-y-1">
        {NAV.map((n) => {
          const Icon = n.icon;
          const on = active === n.id;
          return (
            <button
              key={n.id}
              onClick={() => { setActive(n.id); setMobileOpen(false); }}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all duration-200 group ${on ? "bg-[rgba(212,175,55,0.14)] border border-[rgba(212,175,55,0.45)]" : "border border-transparent hover:bg-white/[0.05] hover:border-white/10"}`}
              title={n.label}
            >
              <Icon size={18} className={on ? "text-[#DFBE6C]" : "text-[#F3EFEA]/60 group-hover:text-[#F3EFEA]"} strokeWidth={1.8} />
              {!collapsed && (
                <span className="flex-1 min-w-0">
                  <span className={`block text-[13px] font-medium leading-tight ${on ? "text-[#F3EFEA]" : "text-[#F3EFEA]/75"}`}>{n.label}</span>
                  <span className="block text-[10px] text-[#F3EFEA]/40 truncate">{n.desc}</span>
                </span>
              )}
              {!collapsed && on && <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />}
            </button>
          );
        })}
      </nav>
      <div className="p-3 gold-hairline-t">
        {!collapsed ? (
          <div className="rounded-xl border border-[rgba(212,175,55,0.3)] bg-white/[0.04] p-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold text-[#0A1914]" style={{ background: "linear-gradient(160deg,#F3EFEA,#D9CDBB)" }}>RK</div>
              <div className="min-w-0">
                <div className="text-[12px] font-semibold truncate">Rashid Al Ketbi</div>
                <div className="text-[10px] text-[#DFBE6C] tracking-wide">GROUP OPERATIONS DIRECTOR</div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-emerald-300"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Shift A · On duty</div>
          </div>
        ) : (
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center text-[12px] font-bold text-[#0A1914]" style={{ background: "linear-gradient(160deg,#F3EFEA,#D9CDBB)" }}>RK</div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="no-print mt-2 w-full hidden lg:flex items-center justify-center gap-1 text-[10px] tracking-luxe-sm text-[#DFBE6C]/70 hover:text-[#DFBE6C] py-1.5 uppercase font-semibold">
          {collapsed ? <ChevronRight size={14} /> : <><ChevronLeft size={14} /> Collapse</>}
        </button>
      </div>
      <div className="h-[3px]" style={{ background: "linear-gradient(90deg,#9A7B3F,#DFBE6C,#9A7B3F)" }} />
    </div>
  );
  return (
    <>
      <aside className="hidden lg:block h-screen sticky top-0 shrink-0 border-r border-[rgba(212,175,55,0.3)]">{inner}</aside>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-black/60 z-40 lg:hidden" />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", damping: 30 }} className="fixed left-0 top-0 bottom-0 w-[280px] z-50 lg:hidden">
              {inner}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function Topbar({ title, sub, onMenu, right }: { title: string; sub: string; onMenu: () => void; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md" style={{ background: "rgba(251,249,245,0.92)", borderBottom: "1px solid rgba(197,160,89,0.35)" }}>
      <div className="flex items-center gap-3 px-4 sm:px-8 py-3.5">
        <button onClick={onMenu} className="lg:hidden p-2 rounded-lg border border-[#C5A059]/40 text-[#0F241D]"><Menu size={18} /></button>
        <div className="min-w-0 flex-1">
          <div className="text-[9px] sm:text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase">{sub}</div>
          <h1 className="font-editorial text-[22px] sm:text-[30px] font-semibold text-[#0A1914] leading-tight truncate">{title}</h1>
        </div>
        <div className="hidden md:flex items-center gap-2 input-luxe !py-2 w-64"><Search size={14} className="text-stone-400" /><input placeholder="Search tags, contracts, staff…" className="bg-transparent outline-none w-full placeholder:text-stone-400" /></div>
        {right}
        <button className="relative p-2.5 rounded-xl cream-card-deep"><Bell size={17} className="text-[#0F241D]" /><span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C5A059] ring-2 ring-[#F3EFEA]" /></button>
        <div className="hidden sm:flex items-center gap-2 pl-2">
          <div className="text-right"><div className="text-[12px] font-bold text-[#0A1914]">Tue 08 Sep 2026</div><div className="text-[10px] text-stone-500">GST · UTC+4 · Shift A</div></div>
        </div>
      </div>
    </header>
  );
}

export function Kpi({ label, value, sub, icon: Icon, accent, delta }: any) {
  return (
    <motion.div whileHover={{ y: -3 }} className="cream-card rounded-2xl p-4 sm:p-5 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[3px]" style={{ background: accent ?? "linear-gradient(90deg,#C5A059,#DFBE6C)" }} />
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[9.5px] tracking-luxe-sm font-bold text-[#8a7a5a] uppercase">{label}</div>
          <div className="kpi-num text-[30px] sm:text-[36px] text-[#0A1914] leading-none mt-2">{value}</div>
          <div className="text-[11px] text-stone-500 mt-1.5">{sub}</div>
        </div>
        {Icon && <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(160deg,#0F241D,#1C4034)", boxShadow: "inset 0 1px 0 rgba(212,175,55,.4)" }}><Icon size={18} className="text-[#DFBE6C]" /></div>}
      </div>
      {delta && <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-900/10 border border-emerald-900/20 rounded-full px-2.5 py-1">{delta}</div>}
    </motion.div>
  );
}

export function SectionHead({ eyebrow, title, desc, action }: { eyebrow: string; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
      <div>
        <div className="text-[10px] tracking-luxe text-[#9A7B3F] font-bold uppercase">{eyebrow}</div>
        <h2 className="font-editorial text-[24px] sm:text-[28px] font-semibold text-[#0A1914] leading-tight">{title}</h2>
        {desc && <p className="text-[12.5px] text-stone-500 max-w-2xl mt-1">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function Pill({ children, tone = "gold" }: { children: ReactNode; tone?: string }) {
  const map: Record<string, string> = {
    gold: "bg-[#DFBE6C]/15 text-[#7a5f16] border-[#C5A059]/50",
    green: "bg-emerald-900/10 text-emerald-900 border-emerald-800/30",
    red: "bg-red-950/10 text-red-900 border-red-900/25",
    dark: "bg-[#0F241D] text-[#DFBE6C] border-[#C5A059]/40",
    grey: "bg-stone-500/10 text-stone-600 border-stone-400/30",
    blue: "bg-sky-950/10 text-sky-900 border-sky-900/25",
    amber: "bg-amber-600/10 text-amber-900 border-amber-700/30",
  };
  return <span className={`inline-flex items-center gap-1 text-[10.5px] font-semibold px-2.5 py-1 rounded-full border tracking-wide ${map[tone]}`}>{children}</span>;
}

export function Drawer({ open, onClose, title, eyebrow, children, wide }: { open: boolean; onClose: () => void; title: string; eyebrow: string; children: ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-[#0A1914]/55 backdrop-blur-[2px] z-50" />
          <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 300 }} className={`fixed right-0 top-0 bottom-0 z-50 bg-[#FBF9F5] shadow-2xl flex flex-col border-l border-[#C5A059]/50 w-full ${wide ? "sm:max-w-[720px]" : "sm:max-w-[520px]"}`}>
            <div className="forest-panel px-6 py-5 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div><div className="text-[10px] tracking-luxe text-[#DFBE6C] font-bold uppercase">{eyebrow}</div><div className="font-editorial text-[24px] text-[#F3EFEA] font-semibold leading-tight">{title}</div></div>
                <button onClick={onClose} className="p-2 rounded-lg border border-[rgba(212,175,55,0.4)] text-[#DFBE6C] hover:bg-white/10"><X size={16} /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto scroll-thin p-5 sm:p-6">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-[#0A1914]/60 backdrop-blur-sm" />
          <motion.div initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }} className="relative bg-[#FBF9F5] rounded-2xl border border-[#C5A059]/50 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto scroll-thin">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#C5A059]/30 sticky top-0 bg-[#FBF9F5] z-10">
              <div className="font-editorial text-[20px] font-semibold text-[#0A1914]">{title}</div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-stone-200/60"><X size={17} /></button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function FuelGauge({ pct }: { pct: number }) {
  const c = pct > 60 ? "#1C4034" : pct > 25 ? "#9A7B3F" : "#8f1d1d";
  return (
    <div>
      <div className="flex justify-between text-[10px] font-bold text-stone-500 mb-1"><span>FUEL</span><span className="font-mono2">{pct}%</span></div>
      <div className="h-2 rounded-full gauge-track overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${c}, #D4AF37)` }} /></div>
    </div>
  );
}

export function OverhaulBadge({ cycle }: { cycle: number }) {
  if (cycle >= 4000) return <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#5c1010] text-[#f5d9a8] border border-[#b3543f]"><Crown size={11} /> T3 · OVERHAUL MANDATE</span>;
  if (cycle >= 3900) return <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#0F241D] text-[#DFBE6C] border border-[#C5A059]">T2 · PMWO SCHEDULED</span>;
  if (cycle >= 3700) return <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border border-[#C5A059]/60 text-[#7a5f16]" style={{ background: "linear-gradient(180deg,rgba(212,175,55,.22),rgba(212,175,55,.1))" }}>TIER 1 · ADVISORY</span>;
  return <span className="inline-flex items-center text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-900/10 text-emerald-900 border border-emerald-800/25">Nominal · {4000 - cycle}h to overhaul</span>;
}

export function Bar({ pct, color }: { pct: number; color?: string }) {
  return <div className="h-1.5 rounded-full gauge-track overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: color ?? "linear-gradient(90deg,#9A7B3F,#DFBE6C)" }} /></div>;
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const show = (m: string) => { setMsg(m); setTimeout(() => setMsg(null), 2600); };
  const el = (
    <AnimatePresence>
      {msg && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] forest-panel text-[#F3EFEA] text-[13px] font-medium px-5 py-3 rounded-xl border border-[#C5A059]/50 shadow-2xl flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#DFBE6C]" />{msg}</motion.div>}
    </AnimatePresence>
  );
  return { show, el };
}
