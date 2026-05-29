import { Shield, Lock, Award, Banknote, Phone, Clock } from "lucide-react";
import Link from "next/link";

const BADGES = [
  { icon: Shield,   title: "Regulated & Licensed",    desc: "Operating under strict financial regulatory frameworks." },
  { icon: Lock,     title: "Segregated Funds",         desc: "Client funds are kept separate from company accounts." },
  { icon: Award,    title: "Best Broker 2024",          desc: "Awarded by Global Finance & Trading Magazine." },
  { icon: Banknote, title: "Negative Balance Protection", desc: "You can never lose more than your deposit." },
  { icon: Phone,    title: "24/5 Live Support",         desc: "Multi-language support via chat, email, and phone." },
  { icon: Clock,    title: "10+ Years Experience",      desc: "Serving traders around the world since 2014." },
];

export default function TrustBadges() {
  return (
    <section className="bg-slate-950 border-y border-slate-800/60 py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-white mb-3">Why Trade with NexTrade?</h2>
          <p className="text-slate-400">Trusted by 200,000+ traders across 150 countries.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-14">
          {BADGES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-4 bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-slate-600 transition-colors"
            >
              <div className="bg-emerald-500/10 rounded-lg p-2.5 shrink-0">
                <Icon size={20} className="text-emerald-400" />
              </div>
              <div>
                <div className="text-white font-semibold text-sm">{title}</div>
                <div className="text-slate-400 text-xs mt-1 leading-relaxed">{desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA bar */}
        <div className="bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-emerald-500/10 border border-emerald-500/20 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-black text-white mb-2">Ready to start trading?</h3>
          <p className="text-slate-400 mb-6">Open a free demo account with $10,000 virtual funds. No credit card required.</p>
          <Link
            href="/trader"
            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-8 py-3.5 rounded-lg text-sm transition-all duration-200"
          >
            Launch Web Trader →
          </Link>
        </div>

        {/* Disclaimer */}
        <p className="text-slate-600 text-xs text-center mt-8 max-w-2xl mx-auto">
          This is a UI/UX demo only. No real money is involved. CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. This demo does not constitute financial advice.
        </p>
      </div>
    </section>
  );
}
