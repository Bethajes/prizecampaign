import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-16">
      {/* Background layers */}
      <div className="absolute inset-0 bg-hero-glow" />
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-100" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-navy-950" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — text */}
          <div className="text-center lg:text-left">
            <div className="animate-fade-up" style={{ animationDelay: "0ms" }}>
              <Badge variant="demo" dot className="mb-6 inline-flex">
                Demonstration mode — Not yet officially launched
              </Badge>
            </div>

            <h1
              className="text-hero font-black text-white mb-6 animate-fade-up"
              style={{ animationDelay: "80ms" }}
            >
              Your Next Big
              <span className="text-accent"> Moment</span>
              <br />Starts Here.
            </h1>

            <p
              className="text-lg text-slate-400 mb-8 max-w-lg mx-auto lg:mx-0 leading-relaxed animate-fade-up"
              style={{ animationDelay: "160ms" }}
            >
              A transparent, university-focused prize campaign built for Ethiopian students.
              Discover campaigns, verify your eligibility, and follow official results.
            </p>

            <div
              className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start animate-fade-up"
              style={{ animationDelay: "240ms" }}
            >
              <Link to="/campaign/iphone-16-pro-demo">
                <Button size="lg" className="group">
                  Explore Campaign
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" size="lg">
                  How It Works
                </Button>
              </a>
            </div>

            {/* Stats row */}
            <div
              className="mt-12 flex flex-wrap gap-6 justify-center lg:justify-start animate-fade-up"
              style={{ animationDelay: "320ms" }}
            >
              {[
                { label: "Universities", value: "15+" },
                { label: "Transparent Rules", value: "Published" },
                { label: "Draw Process", value: "Official" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — iPhone visual */}
          <div
            className="flex items-center justify-center animate-fade-up"
            style={{ animationDelay: "200ms" }}
          >
            <div className="relative">
              {/* Glow behind phone */}
              <div className="absolute inset-0 bg-accent/10 rounded-full blur-3xl scale-150" />

              {/* Phone frame */}
              <div className="relative w-56 h-[460px] sm:w-64 sm:h-[520px] mx-auto">
                <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-navy-900 rounded-[3rem] border border-slate-700/60 shadow-card-lg flex flex-col items-center justify-between p-6 overflow-hidden">
                  {/* Dynamic Island */}
                  <div className="w-24 h-7 bg-black rounded-full" />

                  {/* Screen content */}
                  <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-600 to-slate-800 border border-slate-600/50 flex items-center justify-center shadow-inner">
                      <span className="text-3xl">📱</span>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-semibold text-white">iPhone 16 Pro</div>
                      <div className="text-xs text-slate-400 mt-0.5">256GB · Natural Titanium</div>
                    </div>
                    <div className="mt-2 px-3 py-1.5 rounded-full bg-accent/20 border border-accent/30">
                      <span className="text-xs text-accent font-medium">Campaign Prize</span>
                    </div>
                  </div>

                  {/* Home indicator */}
                  <div className="w-28 h-1 bg-slate-600 rounded-full" />
                </div>

                {/* Floating price badge */}
                <div className="absolute -right-6 top-1/3 bg-surface-raised border border-surface-border rounded-xl px-3 py-2 shadow-card-lg backdrop-blur-sm">
                  <div className="text-xs text-slate-500">Entry</div>
                  <div className="text-sm font-bold text-white">100 ETB</div>
                  <div className="text-xs text-violet-400 mt-0.5">Demo only</div>
                </div>

                {/* Floating participants badge */}
                <div className="absolute -left-8 bottom-1/3 bg-surface-raised border border-surface-border rounded-xl px-3 py-2 shadow-card-lg backdrop-blur-sm">
                  <div className="text-xs text-slate-500">Students</div>
                  <div className="text-sm font-bold text-white">1,000</div>
                  <div className="text-xs text-emerald-400 mt-0.5">Max entries</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <a
        href="#campaign"
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-600 hover:text-slate-400 transition-colors animate-pulse-slow"
      >
        <span className="text-xs">Scroll</span>
        <ChevronDown size={18} />
      </a>
    </section>
  );
}
