import { Check, Star } from "lucide-react";
import Link from "next/link";

const PLANS = [
  {
    name: "Standard",
    tagline: "Perfect for beginners",
    minDeposit: "$100",
    spread: "From 1.0 pip",
    leverage: "1:200",
    commission: "None",
    platforms: ["Web Trader", "Mobile"],
    features: ["12+ instruments", "Real-time charts", "24/5 support", "Demo account"],
    highlight: false,
    cta: "Start Trading",
  },
  {
    name: "Pro",
    tagline: "For serious traders",
    minDeposit: "$1,000",
    spread: "From 0.3 pip",
    leverage: "1:500",
    commission: "$3.5/lot",
    platforms: ["Web Trader", "Mobile", "MetaTrader 5"],
    features: ["50+ instruments", "Advanced charting", "Priority support", "VPS hosting", "Economic calendar"],
    highlight: true,
    cta: "Go Pro",
  },
  {
    name: "VIP",
    tagline: "Institutional grade",
    minDeposit: "$25,000",
    spread: "Raw spreads",
    leverage: "1:500",
    commission: "$2.0/lot",
    platforms: ["All platforms", "API access"],
    features: ["All instruments", "Dedicated manager", "24/7 support", "Custom reports", "Segregated funds"],
    highlight: false,
    cta: "Contact Us",
  },
];

export default function AccountTypes() {
  return (
    <section id="account-types" className="bg-[#060a0f] py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">
            Choose Your Account
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            From beginner-friendly to institutional-grade — find the right account for your trading style.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-6 border transition-all duration-300 ${
                plan.highlight
                  ? "bg-gradient-to-b from-emerald-500/10 to-slate-900 border-emerald-500/40 scale-105"
                  : "bg-slate-900/60 border-slate-800 hover:border-slate-600"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-black text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                  <Star size={10} fill="currentColor" /> MOST POPULAR
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-black text-white">{plan.name}</h3>
                <p className="text-slate-400 text-sm mt-1">{plan.tagline}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
                {[
                  ["Min Deposit", plan.minDeposit],
                  ["Spread", plan.spread],
                  ["Leverage", plan.leverage],
                  ["Commission", plan.commission],
                ].map(([label, value]) => (
                  <div key={label} className="bg-slate-800/60 rounded-lg p-3">
                    <div className="text-slate-500 text-xs">{label}</div>
                    <div className="text-white font-semibold mt-0.5">{value}</div>
                  </div>
                ))}
              </div>

              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <Check size={14} className="text-emerald-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href="/trader"
                className={`block text-center font-bold py-3 rounded-lg text-sm transition-all duration-200 ${
                  plan.highlight
                    ? "bg-emerald-500 hover:bg-emerald-400 text-black"
                    : "border border-slate-700 hover:border-emerald-500/50 text-white hover:text-emerald-400"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
