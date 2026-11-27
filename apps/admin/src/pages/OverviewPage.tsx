import { useQuery } from "@tanstack/react-query";
import { Users, GraduationCap, Trophy, CheckCircle2, AlertTriangle, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { StatCard, Card, CardBody, Badge, Button, Spinner } from "@/components/ui/index";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

export default function OverviewPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.get("/users/stats").then((r) => r.data.data),
  });

  const { data: config, isLoading: configLoading } = useQuery({
    queryKey: ["system-config"],
    queryFn: () => api.get("/campaigns/config").then((r) => r.data.data),
  });

  const { data: activity = [] } = useQuery({
    queryKey: ["recent-activity"],
    queryFn: () => api.get("/users?perPage=5").then(() => []).catch(() => []),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Overview</h1>
        <p className="text-slate-500 text-sm mt-1">Platform health at a glance.</p>
      </div>

      {/* Authorization status banner */}
      {!configLoading && (
        <div className={`flex items-start gap-3 p-4 rounded-xl border ${
          config?.paymentsEnabled || config?.entriesEnabled || config?.drawEnabled
            ? "bg-amber-900/20 border-amber-800/40"
            : "bg-violet-900/20 border-violet-800/40"
        }`}>
          <AlertTriangle size={16} className={config?.paymentsEnabled ? "text-amber-400" : "text-violet-400"} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white">Authorization Gate Status</div>
            <div className="flex flex-wrap gap-2 mt-2">
              {["paymentsEnabled", "entriesEnabled", "drawEnabled"].map((k) => (
                <span key={k} className={`text-xs px-2 py-0.5 rounded-full border ${
                  config?.[k] ? "bg-amber-900/40 text-amber-400 border-amber-700/40" : "bg-slate-800 text-slate-500 border-slate-700"
                }`}>
                  {k.replace("Enabled", "")}: {config?.[k] ? "ENABLED" : "disabled"}
                </span>
              ))}
            </div>
          </div>
          <Link to="/settings"><Button variant="outline" size="sm"><Settings size={13} /> Configure</Button></Link>
        </div>
      )}

      {/* Stats */}
      {statsLoading ? <div className="flex justify-center py-8"><Spinner /></div> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={stats?.totalUsers ?? 0} icon={Users} color="blue" />
          <StatCard label="Verified Students" value={stats?.verifiedStudents ?? 0} icon={GraduationCap} color="emerald" />
          <StatCard label="Active Campaigns" value={stats?.activeCampaigns ?? 0} icon={Trophy} color="amber" />
          <StatCard label="Confirmed Entries" value={stats?.totalParticipations ?? 0} icon={CheckCircle2} color="violet" />
        </div>
      )}

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: "Manage Users", to: "/users", desc: "View, search, and moderate accounts" },
          { label: "Campaigns", to: "/campaigns", desc: "Edit campaign details and status" },
          { label: "Universities", to: "/universities", desc: "Add and manage institutions" },
        ].map((a) => (
          <Card key={a.to}>
            <CardBody>
              <div className="text-sm font-semibold text-white mb-1">{a.label}</div>
              <div className="text-xs text-slate-500 mb-3">{a.desc}</div>
              <Link to={a.to}><Button variant="secondary" size="sm">Open →</Button></Link>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
