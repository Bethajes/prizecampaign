import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "demo";

const variants: Record<BadgeVariant, string> = {
  default:  "bg-slate-800 text-slate-300 border-slate-700",
  success:  "bg-emerald-900/40 text-emerald-400 border-emerald-800/50",
  warning:  "bg-amber-900/40 text-amber-400 border-amber-800/50",
  danger:   "bg-red-900/40 text-red-400 border-red-800/50",
  info:     "bg-blue-900/40 text-blue-400 border-blue-800/50",
  demo:     "bg-violet-900/40 text-violet-300 border-violet-700/50",
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

export function Badge({ variant = "default", children, className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border",
        variants[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            {
              default:  "bg-slate-400",
              success:  "bg-emerald-400",
              warning:  "bg-amber-400",
              danger:   "bg-red-400",
              info:     "bg-blue-400",
              demo:     "bg-violet-400",
            }[variant]
          )}
        />
      )}
      {children}
    </span>
  );
}
