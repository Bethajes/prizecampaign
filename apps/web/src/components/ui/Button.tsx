import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size    = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 disabled:opacity-50 disabled:pointer-events-none select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent hover:bg-accent-dark text-white shadow-sm hover:shadow-glow active:scale-[0.98]",
  secondary:
    "bg-surface-raised hover:bg-surface-border text-white border border-surface-border hover:border-accent/40 active:scale-[0.98]",
  outline:
    "border border-surface-border hover:border-accent/60 text-white bg-transparent hover:bg-surface-raised active:scale-[0.98]",
  ghost:
    "text-slate-300 hover:text-white hover:bg-surface-raised active:scale-[0.98]",
  danger:
    "bg-red-600 hover:bg-red-700 text-white shadow-sm active:scale-[0.98]",
};

const sizes: Record<Size, string> = {
  sm: "text-sm px-3.5 py-2 h-9",
  md: "text-sm px-5 py-2.5 h-10",
  lg: "text-base px-6 py-3 h-12",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, fullWidth, className, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(base, variants[variant], sizes[size], fullWidth && "w-full", className)}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin shrink-0" />}
      {children}
    </button>
  )
);
Button.displayName = "Button";
