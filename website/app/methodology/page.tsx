import Link from "next/link";

export default function MethodologyPage() {
  return (
    <main className="min-h-screen bg-[#eee9df] px-5 py-10 text-[#15140f] sm:px-10 lg:px-14">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between"><Link href="/" className="text-sm font-semibold">LIFE/COST</Link><Link href="/" className="text-[10px] uppercase tracking-[.18em] opacity-50">← Home</Link></div>
        <p className="mt-24 text-[10px] uppercase tracking-[.22em] opacity-40">Methodology / v1</p>
        <h1 className="mt-4 text-[clamp(4rem,10vw,9rem)] font-semibold leading-[.82] tracking-[-.08em]">HOW<br />LIFE/COST<br /><span className="font-serif italic text-[#b63d24]">THINKS.</span></h1>
        <div className="mt-20 grid gap-12 border-t border-black/15 pt-10 md:grid-cols-2">
          <section><h2 className="text-2xl font-medium">Ownership-cost model</h2><p className="mt-4 text-sm leading-7 opacity-60">LifeCost starts with the purchase price, adds operating costs, maintenance, repairs, insurance and other recurring expenses over the selected ownership period, then subtracts expected resale value.</p></section>
          <section><h2 className="text-2xl font-medium">Inflation assumptions</h2><p className="mt-4 text-sm leading-7 opacity-60">Recurring energy or fuel and maintenance costs can rise over time. The demo uses transparent annual growth assumptions so the effect is visible rather than hidden inside a black-box number.</p></section>
          <section><h2 className="text-2xl font-medium">Forecast ranges</h2><p className="mt-4 text-sm leading-7 opacity-60">Future values are shown as estimates with a range and confidence indicator. They are decision-support signals, not guaranteed predictions.</p></section>
          <section><h2 className="text-2xl font-medium">Category-specific inputs</h2><p className="mt-4 text-sm leading-7 opacity-60">Appliances use daily energy consumption and electricity price. Vehicles use daily distance and estimated running cost per kilometre, plus insurance and ownership overhead.</p></section>
        </div>
        <div className="mt-20 border border-black/15 p-7"><p className="text-[10px] uppercase tracking-[.2em] opacity-40">Core equation</p><p className="mt-4 text-2xl leading-9">Purchase + Operating + Maintenance + Repairs + Insurance + Other − Resale = Total Ownership Cost</p></div>
      </div>
    </main>
  );
}
