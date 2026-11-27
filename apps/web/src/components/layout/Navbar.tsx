import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/auth.store";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { cn } from "@/lib/utils";

const navLinks = [
  { to: "/", label: "Home", exact: true },
  { to: "/#how-it-works", label: "How It Works" },
  { to: "/campaign/iphone-16-pro-demo", label: "Campaign" },
  { to: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-navy-900/90 backdrop-blur-md border-b border-surface-border"
          : "bg-transparent"
      )}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center group-hover:bg-accent-dark transition-colors">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-bold text-white tracking-tight">PrizeCampaign</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((l) =>
            l.to.includes("#") ? (
              <a
                key={l.label}
                href={l.to}
                className="px-3.5 py-2 text-sm text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-surface-raised"
              >
                {l.label}
              </a>
            ) : (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.exact}
                className={({ isActive }) =>
                  cn(
                    "px-3.5 py-2 text-sm transition-colors rounded-lg",
                    isActive
                      ? "text-white bg-surface-raised"
                      : "text-slate-400 hover:text-white hover:bg-surface-raised"
                  )
                }
              >
                {l.label}
              </NavLink>
            )
          )}
        </div>

        {/* Auth buttons */}
        <div className="hidden md:flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">Dashboard</Button>
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Register</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-surface-raised transition-colors"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-navy-900 border-t border-surface-border animate-fade-in">
          <div className="px-4 py-4 flex flex-col gap-1">
            {navLinks.map((l) =>
              l.to.includes("#") ? (
                <a
                  key={l.label}
                  href={l.to}
                  onClick={() => setOpen(false)}
                  className="px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-surface-raised rounded-lg transition-colors"
                >
                  {l.label}
                </a>
              ) : (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.exact}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "px-3 py-2.5 text-sm transition-colors rounded-lg",
                      isActive ? "text-white bg-surface-raised" : "text-slate-300 hover:text-white hover:bg-surface-raised"
                    )
                  }
                >
                  {l.label}
                </NavLink>
              )
            )}
            <div className="pt-3 border-t border-surface-border mt-2 flex flex-col gap-2">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" onClick={() => setOpen(false)}>
                    <Button variant="secondary" size="sm" fullWidth>Dashboard</Button>
                  </Link>
                  <Button variant="outline" size="sm" fullWidth onClick={handleLogout}>Sign out</Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)}>
                    <Button variant="secondary" size="sm" fullWidth>Sign in</Button>
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)}>
                    <Button size="sm" fullWidth>Register</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
