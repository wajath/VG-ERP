import { useState } from "react";
import { Sidebar, Topbar, useToast } from "./components/ui";
import Overview from "./pages/Overview";
import Fleet from "./pages/Fleet";
import Contracts from "./pages/Contracts";
import Maintenance from "./pages/Maintenance";
import Procurement from "./pages/Procurement";
import Workforce from "./pages/Workforce";
import Helpdesk from "./pages/Helpdesk";
import Client from "./pages/Client";
import { NAV } from "./components/ui";

const META: Record<string, { t: string; s: string }> = {
  overview: { t: "Executive Command Overview", s: "Meridian Power Rentals · Group Operations" },
  fleet: { t: "Fleet & Asset Telematics", s: "80-Unit Registry · Overhaul Intelligence" },
  contracts: { t: "Contracts & Mobilization", s: "Lease Portfolio · POD & Off-Hire" },
  maintenance: { t: "Maintenance Engineering", s: "PMWO Console · Load-Bank Certification" },
  procurement: { t: "Procurement & Spares", s: "Inventory · Three-Way Audit" },
  workforce: { t: "Workforce HRMS", s: "50 Personnel · Payroll & Attendance" },
  helpdesk: { t: "Emergency Helpdesk · SLA", s: "Incident Command Center" },
  client: { t: "Client Executive Portal", s: "Switchable Preview · Corporate Directors" },
};

export default function App() {
  const [active, setActive] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { show, el } = useToast();
  const meta = META[active];
  const label = NAV.find(n => n.id === active)?.label ?? "";

  return (
    <div className="flex min-h-screen" style={{ background: "#EFE9DE" }}>
      <Sidebar active={active} setActive={setActive} collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <Topbar title={meta.t} sub={`${meta.s} — ${label}`} onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 sm:px-8 py-5 sm:py-7 max-w-[1460px] w-full mx-auto">
          {active === "overview" && <Overview go={setActive} toast={show} />}
          {active === "fleet" && <Fleet toast={show} />}
          {active === "contracts" && <Contracts toast={show} />}
          {active === "maintenance" && <Maintenance toast={show} />}
          {active === "procurement" && <Procurement toast={show} />}
          {active === "workforce" && <Workforce toast={show} />}
          {active === "helpdesk" && <Helpdesk toast={show} />}
          {active === "client" && <Client toast={show} />}
          <footer className="mt-8 pt-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500" style={{ borderTop: "1px solid rgba(197,160,89,0.35)" }}>
            <span className="tracking-luxe-sm font-bold text-[#9A7B3F]">MERIDIAN POWER RENTALS · ENTERPRISE ERP v4.2</span>
            <span className="font-mono2">Warsan Depot · Business Bay HQ · 24/7 Hotline 800-POWER · All figures AED · Tue 08 Sep 2026</span>
          </footer>
        </main>
      </div>
      {el}
    </div>
  );
}
