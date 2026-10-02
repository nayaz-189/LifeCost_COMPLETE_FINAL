"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useMemo, useRef, useState } from "react";
import {
  buildForecast,
  calculateLifeCost,
  compareLifeCosts,
  formatINR,
  type LifeCostResult,
  type ProductCategory,
} from "./lib/lifecost";

type Preset = {
  id: ProductCategory;
  label: string;
  object: "AC" | "LAPTOP" | "FRIDGE" | "SCOOTER" | "CAR" | "TV";
  purchasePrice: number;
  years: number;
  unitsPerDay: number;
  energyCostPerUnit: number;
  annualMaintenance: number;
  annualRepairCost: number;
  annualInsurance: number;
  annualOtherCosts: number;
  resaleValue: number;
  usageLabel: string;
  usageUnit: string;
  unitCostLabel: string;
};

type SavedScenario = {
  id: string;
  category: ProductCategory;
  label: string;
  total: number;
  years: number;
  createdAt: string;
};

const PRESETS: Preset[] = [
  { id: "ac", label: "Air conditioner", object: "AC", purchasePrice: 45000, years: 10, unitsPerDay: 5.2, energyCostPerUnit: 8, annualMaintenance: 1400, annualRepairCost: 800, annualInsurance: 0, annualOtherCosts: 0, resaleValue: 8000, usageLabel: "Energy use / day", usageUnit: "kWh", unitCostLabel: "Electricity price" },
  { id: "laptop", label: "Laptop", object: "LAPTOP", purchasePrice: 78000, years: 5, unitsPerDay: 0.55, energyCostPerUnit: 8, annualMaintenance: 1800, annualRepairCost: 2200, annualInsurance: 0, annualOtherCosts: 1800, resaleValue: 18000, usageLabel: "Energy use / day", usageUnit: "kWh", unitCostLabel: "Electricity price" },
  { id: "refrigerator", label: "Refrigerator", object: "FRIDGE", purchasePrice: 38000, years: 12, unitsPerDay: 1.3, energyCostPerUnit: 8, annualMaintenance: 900, annualRepairCost: 700, annualInsurance: 0, annualOtherCosts: 0, resaleValue: 4500, usageLabel: "Energy use / day", usageUnit: "kWh", unitCostLabel: "Electricity price" },
  { id: "tv", label: "Television", object: "TV", purchasePrice: 52000, years: 8, unitsPerDay: 0.42, energyCostPerUnit: 8, annualMaintenance: 500, annualRepairCost: 900, annualInsurance: 0, annualOtherCosts: 0, resaleValue: 5000, usageLabel: "Energy use / day", usageUnit: "kWh", unitCostLabel: "Electricity price" },
  { id: "bike", label: "Two-wheeler", object: "SCOOTER", purchasePrice: 112000, years: 7, unitsPerDay: 25, energyCostPerUnit: 2.4, annualMaintenance: 6500, annualRepairCost: 2500, annualInsurance: 2400, annualOtherCosts: 3000, resaleValue: 38000, usageLabel: "Daily running", usageUnit: "km", unitCostLabel: "Fuel cost / km" },
  { id: "car", label: "Car", object: "CAR", purchasePrice: 950000, years: 8, unitsPerDay: 30, energyCostPerUnit: 7.2, annualMaintenance: 18000, annualRepairCost: 7000, annualInsurance: 18000, annualOtherCosts: 12000, resaleValue: 360000, usageLabel: "Daily running", usageUnit: "km", unitCostLabel: "Fuel cost / km" },
];

const moneyCompact = (value: number) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${Math.round(value / 1000)}K`;
  return formatINR(value);
};

function ProductGlyph({ kind }: { kind: Preset["object"] }) {
  if (kind === "FRIDGE" || kind === "AC") {
    return <div className={`product-object fridge-object ${kind === "AC" ? "ac-object" : ""}`} aria-hidden="true"><div className="product-face product-front"><span /></div><div className="product-face product-side" /><div className="product-face product-top" /></div>;
  }
  if (kind === "SCOOTER" || kind === "CAR") {
    return <div className={`scooter-object ${kind === "CAR" ? "car-object" : ""}`} aria-hidden="true"><span className="wheel wheel-a" /><span className="wheel wheel-b" /><span className="scooter-body" /><span className="scooter-seat" /><span className="scooter-stem" /><span className="scooter-handle" /></div>;
  }
  if (kind === "LAPTOP" || kind === "TV") {
    return <div className={`laptop-object ${kind === "TV" ? "tv-object" : ""}`} aria-hidden="true"><span className="laptop-screen" /><span className="laptop-base" /></div>;
  }
  return null;
}

function SectionLabel({ number, children }: { number: string; children: React.ReactNode }) {
  return <div className="mb-10 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] opacity-55"><span className="tabular-nums">{number}</span><span className="h-px w-8 bg-current opacity-40" /><span>{children}</span></div>;
}

function ScenarioCard({ title, result, note }: { title: string; result: LifeCostResult; note: string }) {
  return (
    <motion.article initial={{ opacity: 0, y: 35 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="border border-white/25 p-6 sm:p-8">
      <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">{title}</p>
      <div className="mt-10 flex items-end justify-between gap-4 border-b border-white/20 pb-5"><span className="text-sm text-white/55">Purchase</span><b className="text-3xl font-medium tracking-[-0.05em]">{moneyCompact(result.purchasePrice)}</b></div>
      <div className="mt-5 flex items-end justify-between gap-4"><span className="text-sm text-white/55">Ownership</span><b className="text-4xl font-medium tracking-[-0.055em]">{moneyCompact(result.totalOwnershipCost)}</b></div>
      <p className="mt-7 text-sm leading-6 text-white/60">{note}</p>
    </motion.article>
  );
}

export default function Home() {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 130, damping: 28, mass: 0.3 });
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(heroProgress, [0, 1], [0, -120]);
  const heroScale = useTransform(heroProgress, [0, 1], [1, 0.92]);
  const heroOpacity = useTransform(heroProgress, [0, 0.88], [1, 0]);

  const [category, setCategory] = useState<ProductCategory>("ac");
  const preset = PRESETS.find((item) => item.id === category) ?? PRESETS[0];
  const [years, setYears] = useState(10);
  const [usage, setUsage] = useState(5.2);
  const [unitCost, setUnitCost] = useState(8);
  const [purchasePrice, setPurchasePrice] = useState(45000);
  const [maintenance, setMaintenance] = useState(1400);
  const [repairs, setRepairs] = useState(800);
  const [insurance, setInsurance] = useState(0);
  const [otherCosts, setOtherCosts] = useState(0);
  const [resale, setResale] = useState(8000);
  const [aiOpen, setAiOpen] = useState(false);
  const [saved, setSaved] = useState<SavedScenario[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = window.localStorage.getItem("lifecost-scenarios");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [savedMessage, setSavedMessage] = useState("");

  const applyPreset = (next: ProductCategory) => {
    const p = PRESETS.find((item) => item.id === next) ?? PRESETS[0];
    setCategory(next); setYears(p.years); setUsage(p.unitsPerDay); setUnitCost(p.energyCostPerUnit); setPurchasePrice(p.purchasePrice); setMaintenance(p.annualMaintenance); setRepairs(p.annualRepairCost); setInsurance(p.annualInsurance); setOtherCosts(p.annualOtherCosts); setResale(p.resaleValue);
  };

  const liveCost = useMemo(() => calculateLifeCost({
    category, purchasePrice, years, energyCostPerUnit: unitCost, unitsPerDay: usage, daysPerYear: 365,
    annualMaintenance: maintenance, annualRepairCost: repairs, annualInsurance: insurance, annualOtherCosts: otherCosts,
    resaleValue: resale, energyInflationRate: category === "car" || category === "bike" ? 5 : 4, maintenanceInflationRate: 5,
  }), [category, purchasePrice, years, unitCost, usage, maintenance, repairs, insurance, otherCosts, resale]);

  const forecast = useMemo(() => buildForecast(liveCost, 0.08), [liveCost]);

  const productA = useMemo(() => calculateLifeCost({ category: "ac", purchasePrice: 38000, years: 10, energyCostPerUnit: 8, unitsPerDay: 6.4, annualMaintenance: 1800, annualRepairCost: 900, resaleValue: 6000, energyInflationRate: 4, maintenanceInflationRate: 5 }), []);
  const productB = useMemo(() => calculateLifeCost({ category: "ac", purchasePrice: 45000, years: 10, energyCostPerUnit: 8, unitsPerDay: 4.9, annualMaintenance: 1400, annualRepairCost: 700, resaleValue: 8000, energyInflationRate: 4, maintenanceInflationRate: 5 }), []);
  const comparison = compareLifeCosts(productA, productB);

  const breakdown = [
    { name: "Purchase", value: liveCost.purchasePrice },
    { name: category === "car" || category === "bike" ? "Fuel / running" : "Energy", value: liveCost.operatingCost },
    { name: "Maintenance", value: liveCost.maintenanceCost },
    { name: "Repairs", value: liveCost.repairCost },
    { name: "Insurance", value: liveCost.insuranceCost },
    { name: "Other", value: liveCost.otherCost },
  ].filter((item) => item.value > 0);

  const biggestCost = [...breakdown].sort((a, b) => b.value - a.value)[0];
  const aiSummary = `${preset.label} at ${formatINR(purchasePrice)} is estimated to cost ${formatINR(liveCost.totalOwnershipCost)} over ${years} years. ${biggestCost?.name ?? "Ownership"} is the largest cost driver. The estimate includes recurring ownership costs, inflation assumptions and an expected resale value of ${formatINR(resale)}. Changing usage, ownership period or unit cost will update the result immediately.`;

  const saveScenario = () => {
    const next: SavedScenario = { id: crypto.randomUUID(), category, label: preset.label, total: liveCost.totalOwnershipCost, years, createdAt: new Date().toISOString() };
    const updated = [next, ...saved].slice(0, 6);
    setSaved(updated);
    try { localStorage.setItem("lifecost-scenarios", JSON.stringify(updated)); } catch { /* ignore */ }
    setSavedMessage("Scenario saved on this device");
    setTimeout(() => setSavedMessage(""), 2200);
  };

  const exportReport = () => {
    const report = {
      project: "LifeCost",
      generatedAt: new Date().toISOString(),
      category: preset.label,
      assumptions: { purchasePrice, years, usagePerDay: usage, unitCost, annualMaintenance: maintenance, annualRepairs: repairs, annualInsurance: insurance, annualOtherCosts: otherCosts, resaleValue: resale },
      result: liveCost,
      forecast: { ...forecast, label: "Estimate, not guarantee" },
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `lifecost-${category}-report.json`; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-[#eee9df] text-[#15140f] selection:bg-[#15140f] selection:text-[#eee9df]">
      <motion.div className="fixed left-0 top-0 z-[120] h-[3px] origin-left bg-[#b63d24]" style={{ scaleX: progress }} />
      <div className="grain pointer-events-none fixed inset-0 z-[110]" />

      <header className="fixed inset-x-0 top-0 z-[100] flex items-center justify-between px-5 py-5 mix-blend-difference sm:px-10 lg:px-14">
        <a href="#top" className="text-sm font-semibold tracking-[-0.03em] text-white">LIFE/COST</a>
        <div className="hidden items-center gap-7 text-[10px] uppercase tracking-[0.2em] text-white/75 md:flex"><a href="#compare">Compare</a><a href="#timeline">Timeline</a><a href="#calculator">Calculator</a><a href="/methodology">Method</a></div>
        <a href="#calculator" className="rounded-full border border-white/30 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">Try LifeCost</a>
      </header>

      <section id="top" ref={heroRef} className="relative min-h-[110vh] overflow-hidden px-5 pb-10 pt-28 sm:px-10 lg:px-14">
        <motion.div style={{ y: heroY, scale: heroScale, opacity: heroOpacity }} className="relative mx-auto flex min-h-[88vh] max-w-[1500px] flex-col justify-between">
          <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
            <div>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }} className="mb-7 text-[11px] font-medium uppercase tracking-[0.28em] opacity-50">Ownership intelligence / 2026</motion.p>
              <motion.h1 initial={{ opacity: 0, y: 70 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="max-w-6xl text-[clamp(4.2rem,11.8vw,12rem)] font-semibold leading-[0.76] tracking-[-0.085em]">THE PRICE<br />YOU SEE<br /><span className="font-serif italic text-[#b63d24]">ISN&apos;T</span> THE<br />COST YOU PAY.</motion.h1>
            </div>
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .9, delay: .35 }} className="relative mt-4 min-h-[390px] lg:mt-20">
              <div className="absolute inset-0 rounded-[999px] border border-black/10" />
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 28, repeat: Infinity, ease: "linear" }} className="absolute inset-[13%] rounded-[999px] border border-dashed border-black/15" />
              <motion.div animate={{ y: [0, -15, 0], rotateZ: [0, 2, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="absolute left-[37%] top-[20%]"><ProductGlyph kind="FRIDGE" /></motion.div>
              <motion.div animate={{ y: [0, 18, 0], x: [0, 7, 0] }} transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }} className="absolute left-[8%] top-[58%] scale-75"><ProductGlyph kind="LAPTOP" /></motion.div>
              <motion.div animate={{ y: [0, -10, 0], rotate: [0, -2, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} className="absolute right-[0%] top-[59%] scale-75"><ProductGlyph kind="SCOOTER" /></motion.div>
              <div className="absolute left-1/2 top-1/2 grid h-28 w-28 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#15140f] text-center text-[10px] uppercase tracking-[0.17em] text-[#eee9df] shadow-2xl">Real cost<br />revealed</div>
            </motion.div>
          </div>
          <div className="mt-12 grid gap-6 border-t border-black/15 pt-6 md:grid-cols-[1fr_1fr_auto] md:items-end"><p className="max-w-md text-sm leading-6 opacity-60">LifeCost turns a price tag into a long-term ownership decision by adding energy or fuel, maintenance, repairs, insurance and inflation—then subtracting resale value.</p><p className="max-w-sm text-sm leading-6 opacity-45">Forecasts are estimates, not guarantees. Every result stays tied to assumptions you can change.</p><div className="text-[10px] uppercase tracking-[0.2em] opacity-45">Scroll ↓</div></div>
        </motion.div>
      </section>

      <section className="relative min-h-screen overflow-hidden bg-[#15140f] px-5 py-28 text-[#eee9df] sm:px-10 lg:px-14">
        <div className="absolute -right-20 top-0 select-none text-[32vw] font-semibold leading-none tracking-[-0.1em] text-white/[0.025]">₹</div>
        <div className="mx-auto max-w-[1500px]"><SectionLabel number="01">The first illusion</SectionLabel><div className="grid gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end"><div><p className="text-[11px] uppercase tracking-[0.24em] opacity-45">A product says</p><motion.div initial={{ y: 80, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: .9 }} className="mt-3 text-[clamp(5rem,15vw,15rem)] font-semibold leading-none tracking-[-0.09em]">₹45K</motion.div><div className="mt-7 h-px max-w-4xl bg-white/15" /><p className="mt-6 max-w-xl text-xl leading-8 text-white/55">Your bank account sees a purchase. Your future sees years of operating cost.</p></div><div className="space-y-2">{["Electricity / fuel", "Maintenance", "Repairs", "Insurance", "Inflation", "Resale value"].map((item, index) => <motion.div key={item} initial={{ x: 40, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: index * .07 }} className="flex items-center justify-between border-b border-white/12 py-4 text-sm"><span className="opacity-60">{item}</span><span className="font-mono text-xs opacity-35">0{index + 1}</span></motion.div>)}</div></div></div>
      </section>

      <section className="relative overflow-hidden px-5 py-32 sm:px-10 lg:px-14"><div className="mx-auto max-w-[1500px]"><SectionLabel number="02">The equation</SectionLabel><motion.h2 initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-6xl text-[clamp(3.7rem,9vw,9rem)] font-semibold leading-[0.85] tracking-[-0.075em]">PURCHASE <span className="font-serif italic text-[#b63d24]">+</span> USE <span className="font-serif italic text-[#b63d24]">+</span> CARE <span className="font-serif italic text-[#b63d24]">−</span> RESALE</motion.h2><div className="mt-20 grid gap-px bg-black/15 md:grid-cols-4">{[["BUY","Purchase price","What leaves your account on day one."],["RUN","Operating cost","Electricity, fuel, insurance and use."],["KEEP","Maintenance","Service, repairs and ownership overhead."],["RECOVER","Resale value","Money recovered when ownership ends."]].map(([tag,title,copy], index) => <motion.div key={tag} initial={{ opacity: 0, y: 35 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .08 }} className="min-h-64 bg-[#eee9df] p-7"><p className="text-[10px] uppercase tracking-[0.2em] opacity-40">{tag}</p><p className="mt-14 text-2xl font-medium tracking-[-0.04em]">{title}</p><p className="mt-3 max-w-xs text-sm leading-6 opacity-50">{copy}</p></motion.div>)}</div></div></section>

      <section id="compare" className="relative overflow-hidden bg-[#b63d24] px-5 py-32 text-[#f2eadf] sm:px-10 lg:px-14"><div className="mx-auto max-w-[1500px]"><SectionLabel number="03">Comparison reveal</SectionLabel><div className="grid gap-16 lg:grid-cols-[0.8fr_1.2fr]"><div><h2 className="text-[clamp(3.7rem,8vw,7.8rem)] font-semibold leading-[0.84] tracking-[-0.075em]">CHEAPER<br />TODAY.<br /><span className="font-serif italic text-white/40">COSTLIER</span><br />LATER.</h2><p className="mt-8 max-w-md text-sm leading-6 text-white/60">Two ACs can reverse positions once electricity, servicing, repairs and resale are included.</p></div><div><div className="grid gap-4 md:grid-cols-2"><ScenarioCard title="Product A" result={productA} note="Lower purchase price, higher energy use." /><ScenarioCard title="Product B" result={productB} note="Higher upfront price, lower running cost." /></div><div className="mt-5 flex flex-col justify-between gap-5 border-t border-white/30 pt-5 sm:flex-row sm:items-end"><div><p className="text-[10px] uppercase tracking-[0.2em] text-white/45">Better long-term choice</p><p className="mt-2 text-4xl font-medium tracking-[-0.05em]">Product {comparison.cheaper === "first" ? "A" : comparison.cheaper === "second" ? "B" : "A = B"}</p></div><div className="text-left sm:text-right"><p className="text-[10px] uppercase tracking-[0.2em] text-white/45">Estimated saving</p><p className="mt-2 text-4xl font-medium tracking-[-0.05em]">{formatINR(comparison.difference)}</p></div></div></div></div></div></section>

      <section id="timeline" className="overflow-hidden bg-[#15140f] px-5 py-32 text-[#eee9df] sm:px-10 lg:px-14"><div className="mx-auto max-w-[1500px]"><SectionLabel number="04">Ownership timeline</SectionLabel><div className="grid gap-14 lg:grid-cols-[0.72fr_1.28fr] lg:items-start"><div className="lg:sticky lg:top-28"><h2 className="text-[clamp(3.5rem,7vw,7rem)] font-semibold leading-[0.84] tracking-[-0.07em]">COST<br />ACCUMULATES<br /><span className="font-serif italic text-[#c9825b]">QUIETLY.</span></h2><p className="mt-7 max-w-md text-sm leading-6 text-white/50">The purchase happens once. Ownership keeps billing you.</p></div><div className="border-t border-white/15">{liveCost.yearlyCosts.map((year, index) => { const start = liveCost.purchasePrice; const end = liveCost.yearlyCosts[liveCost.yearlyCosts.length - 1]?.cumulativeCost ?? start; const width = Math.min(100, Math.max(8, ((year.cumulativeCost - start) / Math.max(1, end - start)) * 100)); return <motion.div key={year.year} initial={{ opacity: .25 }} whileInView={{ opacity: 1 }} viewport={{ margin: "-35% 0px -35% 0px" }} className="grid grid-cols-[70px_1fr_auto] items-center gap-4 border-b border-white/15 py-5"><div className="text-xs text-white/35">{2026 + year.year}</div><div className="h-[3px] bg-white/10"><motion.div initial={{ width: 0 }} whileInView={{ width: `${width}%` }} viewport={{ once: true }} transition={{ duration: .8, delay: index * .02 }} className="h-full bg-[#c9825b]" /></div><div className="min-w-24 text-right text-sm tabular-nums">{moneyCompact(year.cumulativeCost)}</div></motion.div>; })}</div></div></div></section>

      <section className="overflow-hidden px-5 py-32 sm:px-10 lg:px-14"><div className="mx-auto max-w-[1500px]"><SectionLabel number="05">Forecast, not prophecy</SectionLabel><div className="grid gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-end"><div><p className="text-[11px] uppercase tracking-[0.23em] opacity-40">Estimated future ownership cost</p><motion.p key={forecast.mid} initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="mt-3 text-[clamp(5rem,13vw,12rem)] font-semibold leading-none tracking-[-0.09em]">{moneyCompact(forecast.mid)}</motion.p><div className="mt-8 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.15em]"><span className="rounded-full border border-black/15 px-4 py-2">Range {moneyCompact(forecast.low)}–{moneyCompact(forecast.high)}</span><span className="rounded-full border border-black/15 px-4 py-2">Confidence {forecast.confidence}%</span><span className="rounded-full bg-[#15140f] px-4 py-2 text-[#eee9df]">Forecast</span></div></div><div className="border-t border-black/15 pt-6"><p className="text-xl leading-8">A forecast should expose uncertainty—not hide it behind one confident number.</p><p className="mt-5 text-sm leading-6 opacity-50">This demo uses transparent scenario modeling. A production deployment can swap in trained models and live historical datasets without changing the ownership-cost logic.</p></div></div></div></section>

      <section id="calculator" className="relative overflow-hidden bg-[#d8d0bf] px-5 py-32 sm:px-10 lg:px-14"><div className="absolute -left-32 bottom-0 select-none text-[30vw] font-semibold leading-none tracking-[-0.1em] text-black/[0.025]">10</div><div className="relative mx-auto max-w-[1500px]"><SectionLabel number="06">Interactive ownership calculator</SectionLabel><div className="grid gap-10 xl:grid-cols-[0.88fr_1.12fr]"><div><h2 className="max-w-3xl text-[clamp(3.7rem,7vw,7.3rem)] font-semibold leading-[0.84] tracking-[-0.075em]">WHAT WILL<br />IT <span className="font-serif italic text-[#b63d24]">ACTUALLY</span><br />COST YOU?</h2><div className="mt-10 flex flex-wrap gap-2">{PRESETS.map((item) => <button key={item.id} onClick={() => applyPreset(item.id)} className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.16em] transition ${category === item.id ? "border-[#15140f] bg-[#15140f] text-[#eee9df]" : "border-black/20 hover:border-black/50"}`}>{item.label}</button>)}</div><motion.div key={category} initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} className="relative mt-12 h-72 overflow-hidden border border-black/15 bg-[#eee9df]/45"><div className="absolute left-6 top-6 text-[10px] uppercase tracking-[0.2em] opacity-45">Selected object / {preset.object}</div><div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 scale-125"><ProductGlyph kind={preset.object} /></div><div className="absolute bottom-6 right-6 text-right"><p className="text-[10px] uppercase tracking-[0.18em] opacity-40">Purchase</p><p className="mt-1 text-3xl font-medium tracking-[-0.05em]">{moneyCompact(purchasePrice)}</p></div></motion.div></div>
          <div className="border border-black/15 bg-[#eee9df]/70 p-5 backdrop-blur-sm sm:p-8"><div className="grid gap-8 sm:grid-cols-2">
            <label className="field"><span>Purchase price</span><b>{formatINR(purchasePrice)}</b><input type="range" min={5000} max={category === "car" ? 3000000 : 300000} step={1000} value={purchasePrice} onChange={(e) => setPurchasePrice(Number(e.target.value))} /></label>
            <label className="field"><span>Ownership period</span><b>{years} years</b><input type="range" min={1} max={20} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} /></label>
            <label className="field"><span>{preset.usageLabel}</span><b>{usage} {preset.usageUnit}</b><input type="range" min={0.1} max={category === "car" || category === "bike" ? 150 : 15} step={category === "car" || category === "bike" ? 1 : .1} value={usage} onChange={(e) => setUsage(Number(e.target.value))} /></label>
            <label className="field"><span>{preset.unitCostLabel}</span><b>₹{unitCost}/{preset.usageUnit}</b><input type="range" min={category === "car" || category === "bike" ? .5 : 4} max={category === "car" || category === "bike" ? 20 : 18} step={.1} value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} /></label>
            <label className="field"><span>Annual maintenance</span><b>{formatINR(maintenance)}</b><input type="range" min={0} max={category === "car" ? 80000 : 25000} step={500} value={maintenance} onChange={(e) => setMaintenance(Number(e.target.value))} /></label>
            <label className="field"><span>Annual repairs</span><b>{formatINR(repairs)}</b><input type="range" min={0} max={category === "car" ? 50000 : 20000} step={500} value={repairs} onChange={(e) => setRepairs(Number(e.target.value))} /></label>
            <label className="field"><span>Annual insurance</span><b>{formatINR(insurance)}</b><input type="range" min={0} max={category === "car" ? 80000 : 15000} step={500} value={insurance} onChange={(e) => setInsurance(Number(e.target.value))} /></label>
            <label className="field"><span>Other annual costs</span><b>{formatINR(otherCosts)}</b><input type="range" min={0} max={category === "car" ? 80000 : 25000} step={500} value={otherCosts} onChange={(e) => setOtherCosts(Number(e.target.value))} /></label>
            <label className="field sm:col-span-2"><span>Expected resale value</span><b>{formatINR(resale)}</b><input type="range" min={0} max={Math.max(10000, purchasePrice * .8)} step={1000} value={Math.min(resale, purchasePrice * .8)} onChange={(e) => setResale(Number(e.target.value))} /></label>
          </div><div className="mt-10 border-t border-black/15 pt-8"><p className="text-[10px] uppercase tracking-[0.2em] opacity-45">Estimated total ownership cost</p><motion.p key={Math.round(liveCost.totalOwnershipCost)} initial={{ opacity: .35, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-[clamp(4rem,8vw,7.5rem)] font-semibold leading-none tracking-[-0.08em]">{moneyCompact(liveCost.totalOwnershipCost)}</motion.p><div className="mt-8 grid gap-px bg-black/15 sm:grid-cols-4"><div className="stat-cell"><span>Upfront</span><b>{moneyCompact(liveCost.purchasePrice)}</b></div><div className="stat-cell"><span>Running</span><b>{moneyCompact(liveCost.operatingCost + liveCost.otherCost)}</b></div><div className="stat-cell"><span>Care</span><b>{moneyCompact(liveCost.maintenanceCost + liveCost.repairCost + liveCost.insuranceCost)}</b></div><div className="stat-cell"><span>Resale</span><b>−{moneyCompact(liveCost.resaleValue)}</b></div></div><div className="mt-6 flex flex-wrap gap-2"><button onClick={saveScenario} className="rounded-full bg-[#15140f] px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-[#eee9df]">Save scenario</button><button onClick={exportReport} className="rounded-full border border-black/20 px-5 py-3 text-[10px] uppercase tracking-[0.18em]">Export report</button>{savedMessage && <span className="self-center text-xs opacity-50">{savedMessage}</span>}</div></div></div>
        </div></div></section>

      <section className="overflow-hidden bg-[#eee9df] px-5 py-32 sm:px-10 lg:px-14"><div className="mx-auto max-w-[1500px]"><SectionLabel number="07">Cost anatomy</SectionLabel><div className="grid gap-14 lg:grid-cols-[0.72fr_1.28fr]"><div><h2 className="text-[clamp(3.5rem,7vw,7rem)] font-semibold leading-[0.84] tracking-[-0.075em]">WHERE<br />YOUR MONEY<br /><span className="font-serif italic text-[#b63d24]">GOES.</span></h2><p className="mt-7 text-sm opacity-50">Live from the calculator above.</p></div><div className="border-t border-black/15">{breakdown.map((item,index) => { const pct = (item.value / Math.max(1, liveCost.totalOwnershipCost + liveCost.resaleValue)) * 100; return <div key={item.name} className="border-b border-black/15 py-6"><div className="flex items-end justify-between gap-4"><div><span className="text-[10px] uppercase tracking-[0.2em] opacity-35">0{index + 1}</span><p className="mt-1 text-2xl tracking-[-0.04em]">{item.name}</p></div><p className="text-2xl font-medium tracking-[-0.04em]">{moneyCompact(item.value)}</p></div><div className="mt-4 h-[3px] bg-black/10"><motion.div key={`${item.name}-${item.value}`} initial={{ width: 0 }} animate={{ width: `${Math.min(100,pct)}%` }} transition={{ duration: .65 }} className="h-full bg-[#b63d24]" /></div></div>; })}<div className="mt-6 flex justify-between border-t border-black/25 pt-6 text-sm"><span className="opacity-50">Average per year</span><b>{formatINR(liveCost.averageAnnualCost)}</b></div></div></div></div></section>

      <section className="relative min-h-[90vh] overflow-hidden bg-[#15140f] px-5 py-32 text-[#eee9df] sm:px-10 lg:px-14"><div className="mx-auto max-w-[1500px]"><SectionLabel number="08">LifeCost AI agent</SectionLabel><div className="grid gap-16 lg:grid-cols-[1fr_0.9fr] lg:items-center"><div><h2 className="text-[clamp(4rem,9vw,9rem)] font-semibold leading-[0.8] tracking-[-0.08em]">ASK<br />THE <span className="font-serif italic text-[#c9825b]">COST</span><br />BEHIND IT.</h2><p className="mt-8 max-w-xl text-base leading-7 text-white/50">The assistant explains why an option costs what it does, which assumption matters most, and what changes the decision.</p><button onClick={() => setAiOpen((value) => !value)} className="mt-8 rounded-full border border-white/25 px-5 py-3 text-[10px] uppercase tracking-[0.2em] transition hover:bg-white hover:text-black">{aiOpen ? "Close explanation" : "Ask LifeCost AI"}</button>{aiOpen && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 max-w-2xl border-l border-[#c9825b] pl-5 text-sm leading-7 text-white/65">{aiSummary}<br /><span className="mt-3 block text-[10px] uppercase tracking-[0.17em] text-white/30">Generated from current calculator inputs · forecast values are estimates</span></motion.div>}</div><div className="relative mx-auto h-[430px] w-full max-w-[520px]"><motion.div animate={{ rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }} className="absolute inset-0 rounded-full border border-dashed border-white/15" /><motion.div animate={{ rotate: -360 }} transition={{ duration: 35, repeat: Infinity, ease: "linear" }} className="absolute inset-[14%] rounded-full border border-white/10" /><motion.div animate={{ y: [0,-12,0], scale: [1,1.04,1] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} className="agent-orb absolute left-1/2 top-1/2 grid h-52 w-52 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"><div className="text-center"><p className="text-[10px] uppercase tracking-[0.22em] text-black/45">LifeCost</p><p className="mt-2 text-4xl font-semibold tracking-[-0.07em] text-black">AI</p></div></motion.div><div className="absolute left-[5%] top-[23%] rounded-full border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[0.16em] text-white/45">usage</div><div className="absolute right-[1%] top-[38%] rounded-full border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[0.16em] text-white/45">inflation</div><div className="absolute bottom-[16%] left-[18%] rounded-full border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[0.16em] text-white/45">resale</div></div></div></div></section>

      <section className="bg-[#eee9df] px-5 py-28 sm:px-10 lg:px-14"><div className="mx-auto max-w-[1500px]"><SectionLabel number="09">Saved decisions</SectionLabel><div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]"><div><h2 className="text-[clamp(3.5rem,7vw,7rem)] font-semibold leading-[.84] tracking-[-.07em]">KEEP<br />YOUR<br /><span className="font-serif italic text-[#b63d24]">SCENARIOS.</span></h2><p className="mt-7 max-w-md text-sm leading-6 opacity-50">Saved locally in your browser. No account is required for the demo.</p></div><div>{saved.length === 0 ? <div className="border border-black/15 p-8 text-sm opacity-50">No saved scenarios yet. Use “Save scenario” in the calculator.</div> : <div className="grid gap-px bg-black/15 sm:grid-cols-2">{saved.map((item) => <div key={item.id} className="bg-[#eee9df] p-6"><p className="text-[10px] uppercase tracking-[.18em] opacity-40">{item.label} · {item.years} years</p><p className="mt-5 text-4xl font-medium tracking-[-.05em]">{moneyCompact(item.total)}</p><p className="mt-3 text-xs opacity-35">{new Date(item.createdAt).toLocaleString("en-IN")}</p></div>)}</div>}</div></div></div></section>

      <section className="relative overflow-hidden bg-[#c9825b] px-5 py-28 text-[#15140f] sm:px-10 lg:px-14"><div className="mx-auto max-w-[1500px]"><SectionLabel number="10">The verdict</SectionLabel><h2 className="max-w-7xl text-[clamp(4.1rem,11vw,11rem)] font-semibold leading-[0.78] tracking-[-0.085em]">DON&apos;T BUY<br />THE CHEAPEST<br /><span className="font-serif italic opacity-45">PRICE.</span></h2><div className="mt-16 grid gap-8 border-t border-black/25 pt-7 md:grid-cols-[1fr_1fr_auto] md:items-end"><p className="max-w-lg text-xl leading-8">Buy the better ownership decision.</p><p className="max-w-md text-sm leading-6 opacity-60">LifeCost makes hidden future costs visible before money is committed.</p><a href="#calculator" className="inline-flex rounded-full bg-[#15140f] px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-[#eee9df]">Calculate yours ↑</a></div></div></section>

      <footer className="bg-[#15140f] px-5 py-10 text-[#eee9df] sm:px-10 lg:px-14"><div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-8 border-t border-white/15 pt-8 sm:flex-row sm:items-end"><div><p className="text-2xl font-semibold tracking-[-0.05em]">LIFE/COST</p><p className="mt-2 text-xs text-white/35">The real price of ownership.</p></div><div className="flex gap-5 text-[10px] uppercase tracking-[0.18em] text-white/35"><a href="/about">About</a><a href="/methodology">Methodology</a><span>Estimates, not guarantees</span></div></div></footer>
    </main>
  );
}
