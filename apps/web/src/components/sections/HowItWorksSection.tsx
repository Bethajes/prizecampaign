import { Search, ClipboardCheck, UserCheck, BarChart2, Megaphone } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Discover the Campaign",
    desc: "Browse active campaigns, read full prize details, eligibility requirements, and all published campaign rules.",
  },
  {
    icon: ClipboardCheck,
    step: "02",
    title: "Review Eligibility",
    desc: "Confirm you are an enrolled student at a participating university. All rules are published openly before participation.",
  },
  {
    icon: UserCheck,
    step: "03",
    title: "Register & Verify",
    desc: "Create your account with your university email and student ID. Complete the separate identity verification process.",
  },
  {
    icon: BarChart2,
    step: "04",
    title: "Track Your Participation",
    desc: "Monitor your participation status through your personal dashboard. No surprises — every step is visible.",
  },
  {
    icon: Megaphone,
    step: "05",
    title: "Official Announcement",
    desc: "The draw will follow an officially approved and transparent process. Results are published here with full verification details.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-navy-900/50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="info" className="mb-4">Process</Badge>
          <h2 className="text-display font-bold text-white mb-4">How It Works</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Five clear steps. No hidden conditions.
          </p>
        </div>

        <div className="relative">
          {/* Connecting line (desktop) */}
          <div className="hidden lg:block absolute top-10 left-0 right-0 h-px bg-gradient-to-r from-transparent via-surface-border to-transparent" />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="relative flex flex-col gap-4 p-5 rounded-2xl bg-surface border border-surface-border hover:border-accent/30 transition-all duration-200"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                      <Icon size={18} className="text-accent" />
                    </div>
                    <span className="text-xs font-mono text-slate-600 font-semibold">{s.step}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-2 text-sm">{s.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
