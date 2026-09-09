// ─── MERIDIAN POWER RENTALS — deterministic seed engine ───────────────────
function mulberry(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry(20260908);
const pick = <T>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
const int = (a: number, b: number) => Math.floor(rnd() * (b - a + 1)) + a;

export type Lifecycle =
  | "Depot Ready"
  | "Mobilizing"
  | "Operational on Rent"
  | "Maintenance Due"
  | "Breakdown Repair"
  | "Decommissioned";

export interface Generator {
  id: string;
  tag: string;
  kva: number;
  tier: string;
  manufacturer: string;
  engine: string;
  canopy: string;
  status: Lifecycle;
  site: string;
  zone: string;
  lat: number;
  lng: number;
  fuel: number;
  iotHours: number;
  fieldHours: number;
  cycleHours: number;
  todayHours: number;
  customer: string | null;
  contractId: string | null;
  lastService: string;
  nextService: string;
  age: number;
  ats: boolean;
  earthRod: number;
  battery: number;
}

export interface Employee {
  id: string;
  name: string;
  group: string;
  title: string;
  site: string;
  phone: string;
  status: string;
  attend: string;
  checkIn: string;
  base: number;
  overtime: number;
  oncall: number;
  dist: number;
  skills: string[];
  jobsDone: number;
  rating: number;
}

export interface Contract {
  id: string;
  customer: string;
  industry: string;
  site: string;
  units: string[];
  kvaTotal: number;
  billing: string;
  start: string;
  end: string;
  dayRate: number;
  monthVal: number;
  status: string;
  manager: string;
  overage: number;
  fuelIncluded: boolean;
}

export interface WorkOrder {
  id: string;
  gen: string;
  kva: number;
  tier: string;
  kind: string;
  tech: string;
  stage: string;
  priority: string;
  progress: number;
  opened: string;
  due: string;
  parts: string[];
  partsReserved: boolean;
  labAttached: boolean;
  valves: number;
  loadbank: number[];
  cost: number;
  notes: string;
}

export interface Sku {
  id: string;
  name: string;
  code: string;
  stock: number;
  min: number;
  max: number;
  unit: string;
  cost: number;
  supplier: string;
  lead: string;
  bin: string;
}

export interface MatchDoc {
  id: string;
  po: string;
  vendor: string;
  sku: string;
  qty: number;
  poTotal: number;
  grnQty: number;
  grnDate: string;
  invTotal: number;
  invDate: string;
  status: string;
  variance: number;
}

export interface Ticket {
  id: string;
  title: string;
  site: string;
  customer: string;
  tier: string;
  sla: string;
  elapsed: number;
  slaMins: number;
  status: string;
  tech: string;
  dist: number;
  gen: string;
  reported: string;
  channel: string;
}

// Runtime object exports so browser ESM loaders resolve standard value imports
export const Generator = {};
export const Employee = {};
export const Contract = {};
export const WorkOrder = {};
export const Sku = {};
export const MatchDoc = {};
export const Ticket = {};

const KVA_POOL = [15, 20, 30, 45, 60, 100, 125, 150, 200, 250, 320, 400, 500, 600, 750, 800, 1000, 1250, 1500, 2000];
const ENGINES = [
  { m: "Cummins", e: "QSK19-G8" },
  { m: "Cummins", e: "QST30-G4" },
  { m: "Cummins", e: "QSX15-G8" },
  { m: "Caterpillar", e: "CAT C15" },
  { m: "Caterpillar", e: "CAT C18" },
  { m: "Caterpillar", e: "CAT 3512C" },
  { m: "Perkins", e: "2206A-E13" },
  { m: "Perkins", e: "4008TAG2A" },
  { m: "Perkins", e: "1106A-70TG1" },
  { m: "Cummins", e: "QSK50-G7" },
];
const CANOPIES = [
  "Super-Silent Canopy · 68 dB(A)",
  "Standard Acoustic · 72 dB(A)",
  "Containerised 20-ft ISO",
  "Containerised 40-ft ISO",
  "Open Skid + Attenuator",
];
const SITES: [string, string, number, number][] = [
  ["Jebel Ali Industrial — Plot J1", "Dubai · South", 25.0118, 55.0612],
  ["Mussafah MW-4 — Abu Dhabi", "Abu Dhabi · West", 24.3456, 54.4789],
  ["Ras Al Khor Data Park", "Dubai · East", 25.1897, 55.3567],
  ["Sharjah Hamriyah Port", "Sharjah · North", 25.4612, 55.4912],
  ["Al Ruwais Refinery Gate 3", "Western Region", 24.1134, 52.7311],
  ["DIP Tower Crane Yard", "Dubai · South", 25.0412, 55.1212],
  ["Saadiyat Healthcare Annex", "Abu Dhabi · Central", 24.5234, 54.4321],
  ["Central Depot — Warsan", "Depot · HQ", 25.1612, 55.3412],
  ["Fujairah Port Expansion", "Eastern Region", 25.1212, 56.3412],
  ["Al Ain Hospital Wing C", "Al Ain", 24.2075, 55.7447],
];
const CUSTOMERS = [
  "Aster Royal Hospital",
  "Al Naboodah Contracting",
  "DP World Terminals",
  "Emirates Data Vault",
  "ADNOC Ruwais",
  "Emaar Marina Pour",
  "Sharjah Port Authority",
  "Fujairah Bulk Terminal",
  "Union Metro JV",
  "Gulf Events Arena",
];

const STATUS_PLAN: Lifecycle[] = [
  ...Array(48).fill("Operational on Rent"),
  ...Array(12).fill("Depot Ready"),
  ...Array(6).fill("Mobilizing"),
  ...Array(7).fill("Maintenance Due"),
  ...Array(5).fill("Breakdown Repair"),
  ...Array(2).fill("Decommissioned"),
];
for (let i = STATUS_PLAN.length - 1; i > 0; i--) {
  const j = Math.floor(rnd() * (i + 1));
  [STATUS_PLAN[i], STATUS_PLAN[j]] = [STATUS_PLAN[j], STATUS_PLAN[i]];
}

function tierOf(kva: number) {
  if (kva <= 150) return "15–150 kVA";
  if (kva <= 750) return "200–750 kVA";
  return "1,000–2,000 kVA";
}

export const GENERATORS: Generator[] = Array.from({ length: 80 }, (_, i) => {
  const kva = KVA_POOL[i % KVA_POOL.length];
  const eng = ENGINES[i % ENGINES.length];
  const status = STATUS_PLAN[i];
  const site =
    status === "Depot Ready" || status === "Decommissioned"
      ? SITES[7]
      : SITES[i % (SITES.length - 1)];
  let cycle: number;
  if ([3, 11, 29].includes(i)) cycle = 3710 + int(0, 150);
  else if ([7, 22, 47].includes(i)) cycle = 3905 + int(0, 60);
  else if ([15, 58].includes(i)) cycle = 4000 + int(0, 120);
  else cycle = status === "Decommissioned" ? int(4100, 5200) : int(180, 3650);
  const iot = 12400 + i * 137 + int(0, 400);
  const field = iot - int(2, 40);
  const cust =
    status === "Operational on Rent" || status === "Mobilizing"
      ? CUSTOMERS[i % CUSTOMERS.length]
      : null;
  return {
    id: `G${String(i + 1).padStart(3, "0")}`,
    tag: `GEN-${kva}KVA-${String(i + 1).padStart(3, "0")}`,
    kva,
    tier: tierOf(kva),
    manufacturer: eng.m,
    engine: eng.e,
    canopy: CANOPIES[i % CANOPIES.length],
    status,
    site: site[0],
    zone: site[1],
    lat: site[2],
    lng: site[3],
    fuel:
      status === "Depot Ready"
        ? int(85, 100)
        : status === "Breakdown Repair"
        ? int(8, 30)
        : int(35, 92),
    iotHours: iot,
    fieldHours: field,
    cycleHours: cycle,
    todayHours:
      status === "Operational on Rent"
        ? int(6, 24)
        : status === "Mobilizing"
        ? int(1, 4)
        : 0,
    customer: cust,
    contractId: cust ? `CTR-2026-${String((i % 18) + 1).padStart(3, "0")}` : null,
    lastService: `2026-0${int(4, 8)}-${int(10, 28)}`,
    nextService: `2026-${int(9, 12)}-${int(5, 28)}`,
    age: int(2, 11),
    ats: rnd() > 0.2,
    earthRod: +(rnd() * 4 + 1).toFixed(1),
    battery: int(70, 100),
  };
});

export const overhaulTier = (g: Generator) =>
  g.cycleHours >= 4000 ? 3 : g.cycleHours >= 3900 ? 2 : g.cycleHours >= 3700 ? 1 : 0;

const FIRST = ["Ahmed", "Fatima", "Rajesh", "Priya", "Omar", "Layla", "Vikram", "Sara", "Khalid", "Meera", "Daniel", "Aisha", "Suresh", "Mariam", "Joseph", "Noor", "Arun", "Huda", "Imran", "Elena", "Tariq", "Divya", "Salem", "Kavya", "Nasser", "Rania", "Manoj", "Zoya", "Farhan", "Anita"];
const LAST = ["Khan", "Al Farsi", "Menon", "Sharma", "Haddad", "Ibrahim", "Nair", "Al Mansoori", "Rashid", "Iyer", "D'Souza", "Al Zaabi", "Pillai", "Malik", "Thomas", "Qureshi", "Das", "Saleh", "Shetty", "Petrov"];
const TECH_TITLES = ["Senior Field Engineer", "Field Service Technician", "Commissioning Engineer", "ATS & Controls Specialist", "Load Bank Test Engineer"];
const ADMIN_TITLES = ["Finance Controller", "Accounts Receivable Lead", "Procurement Officer", "HSE & Compliance Officer", "Fleet Planner", "Contract Administrator", "HR & Payroll Executive", "Logistics Coordinator", "Billing Analyst", "Document Controller"];
const GROUPS: [string, number][] = [
  ["Field Technicians", 18],
  ["Depot Mechanics", 4],
  ["Commercial Sales", 8],
  ["Admin / Finance", 20],
];
let empIdx = 0;
export const EMPLOYEES: Employee[] = GROUPS.flatMap(([group, n]) =>
  Array.from({ length: n }, () => {
    const name = `${FIRST[empIdx % FIRST.length]} ${LAST[(empIdx * 7) % LAST.length]}`;
    empIdx++;
    const isTech = group === "Field Technicians";
    const isDepot = group === "Depot Mechanics";
    const isSales = group === "Commercial Sales";
    const title = isTech
      ? pick(TECH_TITLES)
      : isDepot
      ? pick(["Depot Mechanic — Grade I", "Overhaul Specialist"])
      : isSales
      ? pick(["Key Account Executive", "Commercial Sales Executive", "Tender & Estimation Lead"])
      : pick(ADMIN_TITLES);
    const attend = isTech
      ? pick(["Geofenced · Client Site", "Geofenced · Client Site", "Depot Biometric", "En Route · GPS"])
      : isDepot
      ? "Depot Biometric"
      : pick(["Depot Biometric", "Depot Biometric", "Remote · VPN"]);
    const base = isTech ? int(9000, 14000) : isDepot ? int(7000, 9500) : isSales ? int(12000, 18000) : int(8000, 16000);
    return {
      id: `EMP-${String(empIdx).padStart(3, "0")}`,
      name,
      group,
      title,
      site: isTech ? pick(SITES.slice(0, 7))[0] : isDepot ? SITES[7][0] : "HQ — Business Bay",
      phone: `+971 5${int(0, 9)} ${int(100, 999)} ${int(1000, 9999)}`,
      status: rnd() > 0.08 ? "Active" : pick(["On Leave", "On Call"]),
      attend,
      checkIn: `0${int(6, 9)}:${int(10, 59)}`,
      base,
      overtime: int(0, 3200),
      oncall: isTech ? int(800, 2500) : 0,
      dist: isTech ? +(rnd() * 38 + 1).toFixed(1) : 0,
      skills: isTech ? ["ATS", "Load Bank", "DeepSea 8610"].slice(0, int(1, 3)) : isSales ? ["Tendering", "Key Accounts"] : ["ERP", "Compliance"],
      jobsDone: int(4, 96),
      rating: +(4 + rnd() * 0.9).toFixed(1),
    };
  })
);

const BILLINGS = ["Daily Standby", "8-Hr Single Shift", "12-Hr Double Shift", "24-Hr Prime Power"];
const INDUSTRIES = ["Healthcare", "Construction", "Ports & Marine", "Data Centre", "Oil & Gas", "Events", "Metro Rail", "Manufacturing"];
export const CONTRACTS: Contract[] = Array.from({ length: 18 }, (_, i) => {
  const units = GENERATORS.filter((g) => g.contractId === `CTR-2026-${String(i + 1).padStart(3, "0")}`).map((g) => g.tag);
  const cust = CUSTOMERS[i % CUSTOMERS.length];
  const billing = BILLINGS[i % BILLINGS.length];
  const kvaTotal = units.reduce((s, t) => s + (GENERATORS.find((g) => g.tag === t)?.kva ?? 500), 0) || int(500, 3000);
  const dayRate = Math.round(kvaTotal * (billing === "24-Hr Prime Power" ? 3.4 : billing === "Daily Standby" ? 1.1 : billing.includes("12") ? 2.4 : 1.8));
  return {
    id: `CTR-2026-${String(i + 1).padStart(3, "0")}`,
    customer: i < 10 ? cust : `${cust} · Ph.${int(2, 4)}`,
    industry: INDUSTRIES[i % INDUSTRIES.length],
    site: SITES[i % (SITES.length - 1)][0],
    units: units.length ? units : [GENERATORS[(i * 4) % 80].tag],
    kvaTotal,
    billing,
    start: `2026-0${int(1, 6)}-${int(10, 28)}`,
    end: `2026-${int(10, 12)}-${int(5, 28)}`,
    dayRate,
    monthVal: dayRate * 26,
    status: i < 14 ? "Active" : i < 16 ? "Mobilizing" : "Renewal Due",
    manager: EMPLOYEES[22 + (i % 8)].name,
    overage: int(0, 140),
    fuelIncluded: rnd() > 0.4,
  };
});

const STAGES = ["Queued", "In Progress", "Awaiting Parts", "Load-Bank Testing", "Certified Complete"];
const KINDS: [string, string][] = [
  ["250-Hr Lube Service", "Preventive"],
  ["1,000-Hr Filter Service", "Preventive"],
  ["4,000-Hr Major Overhaul", "Overhaul"],
  ["Emergency Intervention", "Breakdown"],
];
export const WORKORDERS: WorkOrder[] = Array.from({ length: 22 }, (_, i) => {
  const g = GENERATORS[(i * 3 + 5) % 80];
  const [tier, kind] = KINDS[i % KINDS.length];
  const techs = EMPLOYEES.filter((e) => e.group === "Field Technicians");
  return {
    id: `PMWO-2026-${String(410 + i).padStart(4, "0")}`,
    gen: g.tag,
    kva: g.kva,
    tier,
    kind,
    tech: techs[i % techs.length].name,
    stage: STAGES[i < 4 ? 0 : i < 9 ? 1 : i < 13 ? 2 : i < 17 ? 3 : 4],
    priority: kind === "Breakdown" ? "P1 · Critical" : tier.includes("4,000") ? "P1 · Overhaul" : i % 3 === 0 ? "P2 · High" : "P3 · Routine",
    progress: i < 4 ? int(2, 10) : i < 9 ? int(30, 65) : i < 13 ? int(40, 60) : i < 17 ? int(75, 92) : 100,
    opened: `2026-08-${int(10, 30)}`,
    due: `2026-09-${int(9, 28)}`,
    parts: ["Lube Filter LF9009", "Fuel-Water Sep FS19732", "15W-40 · 209 L"].slice(0, int(1, 3)),
    partsReserved: i % 4 !== 2,
    labAttached: rnd() > 0.4,
    valves: int(40, 100),
    loadbank: [400, 392, 388, 384, 380, 376],
    cost: tier.includes("4,000") ? int(38000, 95000) : kind === "Breakdown" ? int(6000, 22000) : int(1800, 9000),
    notes: tier.includes("4,000") ? "Crank deflection + liner micrometry pending. Swap unit staged at Warsan." : "Oil sample dispatched to lab · viscosity trending normal.",
  };
});

export const SKUS: Sku[] = [
  { id: "S1", name: "Lube Filter — LF9009", code: "FLT-LF9009", stock: 34, min: 60, max: 400, unit: "pcs", cost: 86, supplier: "Atlas Parts LLC", lead: "4 days", bin: "A-12" },
  { id: "S2", name: "Fuel-Water Separator — FS19732", code: "FLT-FS19732", stock: 28, min: 50, max: 320, unit: "pcs", cost: 112, supplier: "Atlas Parts LLC", lead: "4 days", bin: "A-14" },
  { id: "S3", name: "Engine Oil 15W-40 — 209 L Barrel", code: "OIL-15W40-209", stock: 22, min: 18, max: 120, unit: "bbl", cost: 1240, supplier: "Gulf Lubricants", lead: "2 days", bin: "C-02" },
  { id: "S4", name: "Fan Belt — 8PK-V-Ribbed", code: "BLT-8PK2215", stock: 64, min: 40, max: 260, unit: "pcs", cost: 145, supplier: "Transbelt Trading", lead: "6 days", bin: "B-07" },
  { id: "S5", name: "Top Gasket Set — QSK19", code: "GSK-QSK19-T", stock: 9, min: 12, max: 60, unit: "sets", cost: 2380, supplier: "Cummins Middle East", lead: "11 days", bin: "D-01" },
  { id: "S6", name: "Coolant — Extended Life 50/50", code: "CLT-ELC-20L", stock: 140, min: 80, max: 400, unit: "cans", cost: 96, supplier: "Gulf Lubricants", lead: "2 days", bin: "C-05" },
  { id: "S7", name: "Battery 12V 200 Ah HD", code: "BAT-12V200", stock: 16, min: 20, max: 90, unit: "pcs", cost: 890, supplier: "Voltaic Trading", lead: "5 days", bin: "E-03" },
  { id: "S8", name: "ATS Contactor 800 A", code: "ATS-800A-4P", stock: 6, min: 8, max: 30, unit: "pcs", cost: 4650, supplier: "Schneider Gulf", lead: "14 days", bin: "F-01" },
  { id: "S9", name: "Air Filter Primary — AF25551", code: "FLT-AF25551", stock: 52, min: 45, max: 300, unit: "pcs", cost: 210, supplier: "Atlas Parts LLC", lead: "4 days", bin: "A-09" },
  { id: "S10", name: "Fuel Injector — CAT C15", code: "INJ-C15-211", stock: 11, min: 10, max: 48, unit: "pcs", cost: 3120, supplier: "CAT Al-Bahar", lead: "9 days", bin: "D-04" },
  { id: "S11", name: "DeepSea DSE8610 Controller", code: "CTL-DSE8610", stock: 7, min: 6, max: 24, unit: "pcs", cost: 5980, supplier: "Deep Sea Gulf", lead: "12 days", bin: "F-04" },
  { id: "S12", name: "Radiator Hose Kit — Perkins 4000", code: "HSE-PK4000", stock: 41, min: 25, max: 140, unit: "kits", cost: 320, supplier: "Transbelt Trading", lead: "6 days", bin: "B-11" },
];

export const MATCHDOCS: MatchDoc[] = Array.from({ length: 10 }, (_, i) => {
  const sku = SKUS[i % SKUS.length];
  const qty = 10 + ((i * 37) % 110);
  const poTotal = qty * sku.cost;
  const grnQty = i === 3 ? qty - 6 : qty;
  const invTotal = i === 5 ? poTotal + 1240 : i === 8 ? poTotal - 640 : poTotal;
  const variance = invTotal - grnQty * sku.cost;
  return {
    id: `MT-${100 + i}`,
    po: `PO-2026-${String(880 + i).padStart(4, "0")}`,
    vendor: sku.supplier,
    sku: sku.name,
    qty,
    poTotal,
    grnQty,
    grnDate: `2026-08-${12 + (i % 18)}`,
    invTotal,
    invDate: `2026-09-0${1 + (i % 7)}`,
    status:
      variance === 0 && grnQty === qty
        ? "Matched · Ready to Pay"
        : variance !== 0 && Math.abs(variance) > 1000
        ? "Blocked · Price Variance"
        : grnQty !== qty
        ? "Hold · Short Delivery"
        : "Pending GRN",
    variance,
  };
});

export const TICKETS: Ticket[] = [
  { id: "INC-3041", title: "Total blackout — ICU wing on UPS bypass", site: "Saadiyat Healthcare Annex", customer: "Aster Royal Hospital", tier: "Tier 1 · Critical", sla: "15-min dispatch / 60-min arrival", elapsed: 9, slaMins: 15, status: "Dispatched", tech: "Ahmed Khan", dist: 4.2, gen: "GEN-500KVA-034", reported: "08:42", channel: "Hotline" },
  { id: "INC-3042", title: "Active pour — tower crane supply flicker", site: "DIP Tower Crane Yard", customer: "Emaar Marina Pour", tier: "Tier 1 · Critical", sla: "15-min dispatch / 60-min arrival", elapsed: 22, slaMins: 60, status: "En Route", tech: "Vikram Nair", dist: 6.8, gen: "GEN-750KVA-015", reported: "08:15", channel: "Client Portal" },
  { id: "INC-3039", title: "High coolant temp warning 98°C", site: "Al Ruwais Refinery Gate 3", customer: "ADNOC Ruwais", tier: "Tier 2 · Warning", sla: "2-hr response", elapsed: 64, slaMins: 120, status: "Diagnosing", tech: "Sara Al Mansoori", dist: 12.4, gen: "GEN-1250KVA-059", reported: "07:31", channel: "IoT Telemetry" },
  { id: "INC-3038", title: "Low fuel day-tank 22% — auto top-up failed", site: "Ras Al Khor Data Park", customer: "Emirates Data Vault", tier: "Tier 2 · Warning", sla: "2-hr response", elapsed: 41, slaMins: 120, status: "Assigned", tech: "Omar Haddad", dist: 3.1, gen: "GEN-800KVA-016", reported: "08:02", channel: "IoT Telemetry" },
  { id: "INC-3035", title: "ATS delayed transfer 9s (spec 5s)", site: "Fujairah Port Expansion", customer: "Fujairah Bulk Terminal", tier: "Tier 2 · Warning", sla: "2-hr response", elapsed: 95, slaMins: 120, status: "On Site", tech: "Layla Ibrahim", dist: 18.9, gen: "GEN-1000KVA-017", reported: "06:48", channel: "Field Report" },
  { id: "INC-3031", title: "Scheduled 250-hr lube + filter top-up", site: "Mussafah MW-4 — Abu Dhabi", customer: "Al Naboodah Contracting", tier: "Tier 3 · Routine", sla: "Next business day", elapsed: 240, slaMins: 1440, status: "Scheduled", tech: "Rajesh Menon", dist: 9.6, gen: "GEN-400KVA-012", reported: "Yesterday", channel: "Client Portal" },
  { id: "INC-3029", title: "Canopy acoustic panel rattle — re-torque", site: "Sharjah Hamriyah Port", customer: "Sharjah Port Authority", tier: "Tier 3 · Routine", sla: "Next business day", elapsed: 400, slaMins: 1440, status: "Scheduled", tech: "Meera Iyer", dist: 21.3, gen: "GEN-250KVA-010", reported: "Yesterday", channel: "Email" },
  { id: "INC-3027", title: "Battery charger float fault", site: "Jebel Ali Industrial — Plot J1", customer: "DP World Terminals", tier: "Tier 2 · Warning", sla: "2-hr response", elapsed: 30, slaMins: 120, status: "Assigned", tech: "Khalid Rashid", dist: 5.5, gen: "GEN-600KVA-014", reported: "08:54", channel: "IoT Telemetry" },
];

export const TOTALS = {
  fleet: GENERATORS.length,
  operational: GENERATORS.filter((g) => g.status === "Operational on Rent").length,
  depot: GENERATORS.filter((g) => g.status === "Depot Ready").length,
  maint: GENERATORS.filter((g) => g.status === "Maintenance Due" || g.status === "Breakdown Repair").length,
  mobilizing: GENERATORS.filter((g) => g.status === "Mobilizing").length,
  todayHours: GENERATORS.reduce((s, g) => s + g.todayHours, 0),
  utilization: 0,
  mrr: CONTRACTS.reduce((s, c) => s + c.monthVal, 0),
  payroll: EMPLOYEES.reduce((s, e) => s + e.base + e.overtime + e.oncall, 0),
  invValue: SKUS.reduce((s, k) => s + k.stock * k.cost, 0),
};
TOTALS.utilization = +((TOTALS.operational / TOTALS.fleet) * 100).toFixed(1);

export const fmtAED = (n: number) => "AED " + n.toLocaleString("en-AE");
export const STATUS_COLORS: Record<string, string> = {
  "Operational on Rent": "bg-emerald-900 text-emerald-100 border-emerald-700",
  "Depot Ready": "bg-[#DFBE6C]/15 text-[#8a6d1f] border-[#C5A059]/50",
  "Mobilizing": "bg-sky-950 text-sky-200 border-sky-800",
  "Maintenance Due": "bg-amber-950 text-amber-200 border-amber-800",
  "Breakdown Repair": "bg-red-950 text-red-200 border-red-800",
  "Decommissioned": "bg-stone-800 text-stone-300 border-stone-600",
};