import { AlertTriangle } from "lucide-react";
import { CAMPAIGN_DEMO_DISCLAIMER } from "@prizecampaign/shared";

export function DemoBanner() {
  return (
    <div className="bg-violet-950/60 border-b border-violet-800/40">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-start gap-2.5 text-xs text-violet-300">
        <AlertTriangle size={14} className="shrink-0 mt-0.5 text-violet-400" />
        <p>{CAMPAIGN_DEMO_DISCLAIMER}</p>
      </div>
    </div>
  );
}
