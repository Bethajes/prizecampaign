import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
interface InputProps extends InputHTMLAttributes<HTMLInputElement> { label?: string; error?: string; }
export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className, id, ...p }, ref) => {
  const iid = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1">
      {label && <label htmlFor={iid} className="text-xs font-medium text-slate-400">{label}{p.required && <span className="text-red-400 ml-0.5">*</span>}</label>}
      <input ref={ref} id={iid} className={cn("w-full bg-surface-raised border border-surface-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors", error && "border-red-500", className)} {...p} />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
});
Input.displayName = "Input";
