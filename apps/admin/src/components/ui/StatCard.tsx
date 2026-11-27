import { type LucideIcon } from "lucide-react";
import { Card, CardBody } from "./Card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color?: "blue" | "emerald" | "amber" | "violet";
  sub?: string;
}

const colors = {
  blue:    "bg-blue-900/30 border-blue-800/40 text-blue-400",
  emerald: "bg-emerald-900/30 border-emerald-800/40 text-emerald-400",
  amber:   "bg-amber-900/30 border-amber-800/40 text-amber-400",
  violet:  "bg-violet-900/30 border-violet-800/40 text-violet-400",
};

export function StatCard({ label, value, icon: Icon, color = "blue", sub }: StatCardProps) {
  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center shrink-0", colors[color])}>
          <Icon size={18} />
        </div>
        <div>
          <div className="text-2xl font-bold text-white">{value}</div>
          <div className="text-xs text-slate-500 mt-0.5">{label}</div>
          {sub && <div className="text-xs text-slate-600 mt-1">{sub}</div>}
        </div>
      </CardBody>
    </Card>
  );
}
