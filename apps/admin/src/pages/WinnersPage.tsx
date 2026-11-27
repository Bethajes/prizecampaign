import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trophy, Lock } from "lucide-react";
import { Card, CardBody, Badge, Button, Spinner } from "@/components/ui/index";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function WinnersPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    campaignId: "", prizeId: "", winnerUserId: "",
    officialDrawDate: "", verificationNote: "", consentPublic: false,
  });
  const [serverError, setServerError] = useState("");

  const { data: config } = useQuery({
    queryKey: ["system-config"],
    queryFn: () => api.get("/campaigns/config").then((r) => r.data.data),
  });

  const { data: campaigns = [] } = useQuery({
    queryKey: ["campaigns-admin"],
    queryFn: () => api.get("/campaigns/admin/all").then((r) => r.data.data),
  });

  const { data: winners = [], isLoading } = useQuery({
    queryKey: ["winners-public"],
    queryFn: () => api.get("/winners").then((r) => r.data.data),
  });

  const save = useMutation({
    mutationFn: () => api.post("/winners", form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["winners-public"] });
      setServerError("");
    },
    onError: (e: any) => setServerError(e.response?.data?.error ?? "Failed"),
  });

  const drawEnabled = config?.drawEnabled ?? false;

  const selectedCampaign = (campaigns as any[]).find((c: any) => c.id === form.campaignId);
  const prizeOptions = selectedCampaign?.prizes ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Winner Announcements</h1>
        <p className="text-slate-500 text-sm">Official draw results management</p>
      </div>

      {/* Gate warning */}
      {!drawEnabled && (
        <div className="flex items-start gap-3 p-4 rounded-xl border bg-violet-900/20 border-violet-800/40">
          <Lock size={16} className="text-violet-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-violet-300">Draw system is disabled</div>
            <p className="text-xs text-slate-500 mt-1">Enable the draw system in System Configuration with documented authorization before recording winner announcements.</p>
          </div>
        </div>
      )}

      {/* Create / update form */}
      <Card>
        <CardBody className="space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Trophy size={15} className="text-amber-400" /> Record Winner Announcement
          </h3>

          {serverError && (
            <div className="p-3 rounded-xl bg-red-900/20 border border-red-800/40 text-sm text-red-400">{serverError}</div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-400">Campaign <span className="text-red-400">*</span></label>
              <select
                value={form.campaignId}
                onChange={(e) => setForm({ ...form, campaignId: e.target.value, prizeId: "" })}
                disabled={!drawEnabled}
                className="w-full bg-surface-raised border border-surface-border rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-accent disabled:opacity-40"
              >
                <option value="">Select campaign</option>
                {(campaigns as any[]).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-400">Prize <span className="text-red-400">*</span></label>
              <select
                value={form.prizeId}
                onChange={(e) => setForm({ ...form, prizeId: e.target.value })}
                disabled={!drawEnabled || !prizeOptions.length}
                className="w-full bg-surface-raised border border-surface-border rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-accent disabled:opacity-40"
              >
                <option value="">Select prize</option>
                {prizeOptions.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-400">Winner User ID (optional)</label>
              <input
                value={form.winnerUserId}
                onChange={(e) => setForm({ ...form, winnerUserId: e.target.value })}
                disabled={!drawEnabled}
                placeholder="UUID of winning user"
                className="w-full bg-surface-raised border border-surface-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-accent disabled:opacity-40"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-400">Official Draw Date</label>
              <input
                type="datetime-local"
                value={form.officialDrawDate}
                onChange={(e) => setForm({ ...form, officialDrawDate: e.target.value })}
                disabled={!drawEnabled}
                className="w-full bg-surface-raised border border-surface-border rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-accent disabled:opacity-40"
              />
            </div>

            <div className="sm:col-span-2 flex flex-col gap-1">
              <label className="text-xs text-slate-400">Verification Note</label>
              <textarea
                rows={2}
                value={form.verificationNote}
                onChange={(e) => setForm({ ...form, verificationNote: e.target.value })}
                disabled={!drawEnabled}
                placeholder="Independent verification details, witness names, draw procedure..."
                className="w-full bg-surface-raised border border-surface-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-accent resize-none disabled:opacity-40"
              />
            </div>

            <div className="sm:col-span-2 flex items-center gap-3">
              <input
                type="checkbox"
                id="consent"
                checked={form.consentPublic}
                onChange={(e) => setForm({ ...form, consentPublic: e.target.checked })}
                disabled={!drawEnabled}
                className="w-4 h-4 rounded border-surface-border bg-surface-raised accent-accent"
              />
              <label htmlFor="consent" className="text-sm text-slate-400">
                Winner has given consent for public announcement of their name
              </label>
            </div>
          </div>

          <Button
            loading={save.isPending}
            disabled={!drawEnabled || !form.campaignId || !form.prizeId}
            onClick={() => save.mutate()}
          >
            Save Announcement
          </Button>
        </CardBody>
      </Card>

      {/* Existing announcements */}
      {isLoading ? <div className="flex justify-center py-8"><Spinner /></div> : (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Published Announcements</h3>
          {(winners as any[]).length === 0 ? (
            <p className="text-sm text-slate-600 py-4">No winner announcements yet.</p>
          ) : (winners as any[]).map((w: any) => (
            <Card key={w.id}>
              <CardBody className="flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium text-white text-sm">{w.campaign?.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {w.prize?.name} · {w.officialDrawDate ? formatDate(w.officialDrawDate) : "Draw date TBD"}
                  </div>
                </div>
                <div className="flex gap-2 items-center shrink-0">
                  <Badge variant={w.announcedAt ? "success" : "warning"} dot>
                    {w.announcedAt ? "Announced" : "Pending"}
                  </Badge>
                  <Badge variant={w.consentPublic ? "info" : "default"}>
                    {w.consentPublic ? "Public" : "Private"}
                  </Badge>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
