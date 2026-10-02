import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#15140f] px-5 py-10 text-[#eee9df] sm:px-10 lg:px-14">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between"><Link href="/" className="text-sm font-semibold">LIFE/COST</Link><Link href="/" className="text-[10px] uppercase tracking-[.18em] text-white/50">← Home</Link></div>
        <p className="mt-24 text-[10px] uppercase tracking-[.22em] text-white/40">About the project</p>
        <h1 className="mt-4 text-[clamp(4rem,10vw,9rem)] font-semibold leading-[.82] tracking-[-.08em]">THE PRICE<br />TAG IS ONLY<br /><span className="font-serif italic text-[#c9825b]">DAY ONE.</span></h1>
        <div className="mt-20 grid gap-12 border-t border-white/15 pt-10 md:grid-cols-2"><p className="text-xl leading-9 text-white/70">LifeCost helps people understand the actual cost of buying and owning a product over several years rather than looking only at its current price.</p><p className="text-sm leading-7 text-white/50">The project compares purchase price, electricity or fuel, maintenance, repairs, insurance, expected lifespan, resale value and future cost changes. Its purpose is better financial decisions, less wasteful spending and more sustainable consumption.</p></div>
        <div className="mt-20"><Link href="/#calculator" className="inline-flex rounded-full bg-[#c9825b] px-6 py-3 text-[10px] uppercase tracking-[.2em] text-[#15140f]">Open calculator</Link></div>
      </div>
    </main>
  );
}
