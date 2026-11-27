import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shield, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardBody, Badge, Button, Spinner } from "@/components/ui/index";
import { api } from "@/lib/api";

function Toggle({ label, desc, value, onToggle, loading, dangerous }: {
  label: string; desc: string; value: boolean;
  onToggle: () => void; loading?: boolean; dangerous?: boolean;
}) {
  return (
    <div className={`flex items-start justify-between gap-4 p-4 rounded-xl border ${
      value && dangerous ? "bg-amber-900/10 border-amber-800/30" : "bg-surface-raised border-surface-border"
    }`}>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white">{label}</span>
          {dangerous && <Badge variant="warning">Restricted</Badge>}
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
      </div>
      <button
        onClick={onToggle}
        disabled={loading}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 mt-0.5 ${value ? "bg-accent" : "bg-slate-700"}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${value ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

export default function SystemPage() {
  const qc = useQueryClient();
  const [note, setNote] = useState("");

  const { data: config, isLoading } = useQuery({
    queryKey: ["system-config"],
    queryFn: () => api.get("/campaigns/config").then((r) => r.data.data),
  });

  const update = useMutation({
    mutationFn: (patch: Record<string, unknown>) =>
      api.patch("/campaigns/system/config", { ...patch, authorizationNote: note }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["system-config"] }),
  });

  if (isLoading) return <div className="flex justify-center py-16"><Spinner size={32} /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">System Configuration</h1>
        <p className="text-slate-500 text-sm">Authorization gate for restricted features</p>
      </div>

      <div className={`flex items-start gap-3 p-4 rounded-xl border ${
        config?.paymentsEnabled || config?.entriesEnabled || config?.drawEnabled
          ? "bg-amber-900/20 border-amber-800/40 text-amber-300"
          : "bg-emerald-900/10 border-emerald-800/30 text-emerald-400"
      }`}>
        {config?.paymentsEnabled || config?.entriesEnabled || config?.drawEnabled
          ? <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          : <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
        }
        <div className="text-sm">
          {config?.paymentsEnabled || config?.entriesEnabled || config?.drawEnabled
            ? "One or more restricted features are currently enabled. Ensure all authorizations are on file."
            : "All restricted features are disabled. The platform is in safe demonstration mode."
          }
        </div>
      </div>

      <Card>
        <CardBody className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={15} className="text-accent" />
            <h3 className="text-sm font-semibold text-white">Feature Authorization</h3>
          </div>
          <Toggle label="Campaign Entries" desc="Allow students to register as participants" value={!!config?.entriesEnabled} dangerous
            onToggle={() => update.mutate({ entriesEnabled: !config?.entriesEnabled })} loading={update.isPending} />
          <Toggle label="Payment Processing" desc="Enable real payment collection for entries" value={!!config?.paymentsEnabled} dangerous
            onToggle={() => update.mutate({ paymentsEnabled: !config?.paymentsEnabled })} loading={update.isPending} />
          <Toggle label="Draw System" desc="Enable the official winner draw process" value={!!config?.drawEnabled} dangerous
            onToggle={() => update.mutate({ drawEnabled: !config?.drawEnabled })} loading={update.isPending} />
          <Toggle label="Maintenance Mode" desc="Block all public access to the platform" value={!!config?.maintenanceMode}
            onToggle={() => update.mutate({ maintenanceMode: !config?.maintenanceMode })} loading={update.isPending} />
        </CardBody>
      </Card>

      {/* Authorization note */}
      <Card>
        <CardBody>
          <h3 className="text-sm font-semibold text-white mb-3">Authorization Note</h3>
          <p className="text-xs text-slate-500 mb-3">Document the reason for enabling any restricted feature. This is recorded in the audit log.</p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="e.g. Authorization letter ref. EDU/2025/001 received on..."
            className="w-full bg-surface-raised border border-surface-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-accent resize-none"
          />
          {config?.authorizationNote && (
            <div className="mt-3 p-3 rounded-xl bg-navy-900 border border-surface-border">
              <div className="text-xs text-slate-500 mb-1">Last recorded note:</div>
              <div className="text-xs text-slate-300">{config.authorizationNote}</div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
