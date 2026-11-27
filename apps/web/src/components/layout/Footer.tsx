import { Link } from "react-router-dom";
import { Zap, Twitter, Linkedin, Mail } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-900 border-t border-surface-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 group mb-4">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-bold text-white">PrizeCampaign</span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed">
              A transparent, university-focused prize campaign platform built for Ethiopian students.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a href="#" aria-label="Twitter" className="text-slate-600 hover:text-slate-400 transition-colors">
                <Twitter size={18} />
              </a>
              <a href="#" aria-label="LinkedIn" className="text-slate-600 hover:text-slate-400 transition-colors">
                <Linkedin size={18} />
              </a>
              <a href="mailto:info@prizecampaign.et" aria-label="Email" className="text-slate-600 hover:text-slate-400 transition-colors">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-3">
              {[
                { to: "/", label: "Home" },
                { to: "/campaign/iphone-16-pro-demo", label: "Campaign Details" },
                { to: "/register", label: "Register" },
                { to: "/winners", label: "Winners" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-slate-500 hover:text-slate-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-3">
              {[
                { to: "/terms", label: "Terms & Conditions" },
                { to: "/privacy", label: "Privacy Policy" },
                { to: "/campaign/iphone-16-pro-demo#rules", label: "Campaign Rules" },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-slate-500 hover:text-slate-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-slate-500">
              <li>Addis Ababa, Ethiopia</li>
              <li>
                <a href="mailto:info@prizecampaign.et" className="hover:text-slate-300 transition-colors">
                  info@prizecampaign.et
                </a>
              </li>
              <li className="pt-2">
                <span className="text-xs text-violet-400 bg-violet-900/30 px-2.5 py-1 rounded-full border border-violet-800/40">
                  Demonstration mode
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-surface-border flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-600">
          <p>© {year} PrizeCampaign. All rights reserved.</p>
          <p>Built transparently for Ethiopian university students.</p>
        </div>
      </div>
    </footer>
  );
}
