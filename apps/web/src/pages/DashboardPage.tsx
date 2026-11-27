import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  User, Building2, Shield, Bell, Settings,
  CheckCircle2, Clock, XCircle, AlertCircle,
  Trophy, Zap, LogOut, ChevronRight, ArrowRight
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

function VerificationCard({ status, reviewNote }: { status: string | null; reviewNote?: string | null }) {
  const map = {
    APPROVED:     { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-900/20 border-emerald-800/40", label: "Identity Verified" },
    UNDER_REVIEW: { icon: Clock,        color: "text-amber-400",   bg: "bg-amber-900/20 border-amber-800/40",   label: "Under Review" },
    REJECTED:     { icon: XCircle,      color: "text-red-400",     bg: "bg-red-900/20 border-red-800/40",       label: "Not Approved" },
    PENDING:      { icon: AlertCircle,  color: "text-slate-400",   bg: "bg-slate-800/40 border-slate-700",      label: "Not Submitted" },
  };
  const s = map[status as keyof typeof map] ?? map.PENDING;
  const Icon = s.icon;
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${s.bg}`}>
      <Icon size={16} className={`${s.color} shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium ${s.color}`}>{s.label}</div>
        {reviewNote && <p className="text-xs text-slate-500 mt-1">{reviewNote}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, logout } = useAuthStore();

  const { data: me, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get("/auth/me").then((r) => r.data.data),
  });

  const { data: participations = [] } = useQuery({
    queryKey: ["my-participations"],
    queryFn: () => api.get("/participations/mine").then((r) => r.data.data),
  });

  const { data: config } = useQuery({
    queryKey: ["system-config"],
    queryFn: () => api.get("/campaigns/config").then((r) => r.data.data),
  });

  const { data: campaigns = [] } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => api.get("/campaigns").then((r) => r.data.data),
  });

  const joinCampaign = useMutation({
    mutationFn: (campaignId: string) => api.post("/participations/join", { campaignId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-participations"] });
      qc.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });

  const handleLogout = async () => { await logout(); navigate("/"); };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Spinner size={36} /></div>;

  const profile = me ?? user;
  const verStatus = profile?.verification?.status ?? null;
  const reviewNote = profile?.verification?.reviewNote;

  const participatedIds = new Set((participations as any[]).map((p: any) => p.campaignId));

  return (
    <div className="min-h-screen bg-navy-950 pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {profile?.fullName?.split(" ")[0]}
            </h1>
            <p className="text-slate-500 text-sm mt-1">{profile?.university?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-500 hover:text-white">
              <LogOut size={15} /> Sign out
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Sidebar */}
          <div className="space-y-5">

            {/* Profile */}
            <Card variant="raised">
              <CardBody className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent/30 to-accent-dark/20 border border-accent/20 flex items-center justify-center mx-auto mb-3">
                  <User size={28} className="text-accent" />
                </div>
                <h2 className="font-semibold text-white">{profile?.fullName}</h2>
                <p className="text-sm text-slate-500 mt-0.5 truncate">{profile?.email}</p>
                <p className="text-xs text-slate-600 mt-0.5">{profile?.phone}</p>
                <div className="mt-3">
                  <Badge variant={profile?.role === "ADMIN" ? "warning" : "info"}>{profile?.role}</Badge>
                </div>
              </CardBody>
            </Card>

            {/* Verification */}
            <Card>
              <CardBody className="space-y-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Shield size={14} className="text-accent" /> Verification
                </h3>
                <VerificationCard status={verStatus} reviewNote={reviewNote} />
                {(verStatus === "PENDING" || verStatus === "REJECTED") && (
                  <Link to="/verify">
                    <Button variant="secondary" size="sm" fullWidth>
                      {verStatus === "REJECTED" ? "Resubmit Documents" : "Start Verification"}
                    </Button>
                  </Link>
                )}
                {verStatus === "APPROVED" && (
                  <div className="text-xs text-emerald-500 flex items-center gap-1.5">
                    <CheckCircle2 size={12} /> Eligible to participate
                  </div>
                )}
              </CardBody>
            </Card>

            {/* University */}
            <Card>
              <CardBody className="space-y-2">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Building2 size={14} className="text-accent" /> University
                </h3>
                {[
                  { label: "Institution", value: profile?.university?.name },
                  { label: "Student ID",  value: profile?.studentId },
                  { label: "City",        value: profile?.university?.city },
                ].map((f) => (
                  <div key={f.label} className="flex justify-between text-sm py-1 border-b border-surface-border last:border-0">
                    <span className="text-slate-600">{f.label}</span>
                    <span className="text-slate-300 text-right font-mono text-xs">{f.value}</span>
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>

          {/* Main */}
          <div className="lg:col-span-2 space-y-6">

            {/* Active campaigns */}
            {campaigns.length > 0 && (
              <Card>
                <CardBody>
                  <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                    <Trophy size={16} className="text-amber-400" /> Active Campaigns
                  </h3>
                  <div className="space-y-3">
                    {(campaigns as any[]).map((c) => {
                      const hasJoined = participatedIds.has(c.id);
                      const prize = c.prizes?.[0];
                      return (
                        <div key={c.id} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-surface border border-surface-border">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-navy-800 border border-surface-border flex items-center justify-center shrink-0 text-xl">📱</div>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-white truncate">{c.title}</div>
                              {prize && <div className="text-xs text-slate-500 truncate">{prize.name}</div>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {hasJoined ? (
                              <Badge variant="success" dot>Entered</Badge>
                            ) : config?.entriesEnabled && verStatus === "APPROVED" ? (
                              <Button
                                size="sm"
                                loading={joinCampaign.isPending}
                                onClick={() => joinCampaign.mutate(c.id)}
                              >
                                Join
                              </Button>
                            ) : (
                              <Link to={`/campaign/${c.slug}`}>
                                <Button variant="secondary" size="sm">View</Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {!config?.entriesEnabled && (
                    <p className="mt-3 text-xs text-slate-600 flex items-center gap-1.5">
                      <AlertCircle size={12} className="text-violet-500" />
                      Entries open once the campaign is officially authorized.
                    </p>
                  )}
                </CardBody>
              </Card>
            )}

            {/* My participations */}
            <Card>
              <CardBody>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <Zap size={16} className="text-accent" /> My Participations
                  </h3>
                  <Link to="/campaign/iphone-16-pro-demo">
                    <Button variant="ghost" size="sm">Browse <ChevronRight size={13} /></Button>
                  </Link>
                </div>

                {(participations as any[]).length > 0 ? (
                  <div className="space-y-3">
                    {(participations as any[]).map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-surface border border-surface-border gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">{p.campaign?.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {p.campaign?.prizes?.[0]?.name} · Joined {formatDate(p.createdAt)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant={p.status === "CONFIRMED" ? "success" : p.status === "PENDING" ? "warning" : "danger"}
                            dot
                          >
                            {p.status}
                          </Badge>
                          <Link to={`/campaign/${p.campaign?.slug}`}>
                            <Button variant="ghost" size="sm"><ArrowRight size={13} /></Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <Zap size={32} className="text-slate-700 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 mb-4">No campaign entries yet.</p>
                    <Link to="/campaign/iphone-16-pro-demo">
                      <Button variant="secondary" size="sm">View Active Campaign</Button>
                    </Link>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Account settings */}
            <Card>
              <CardBody>
                <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                  <Settings size={15} className="text-slate-500" /> Account Details
                </h3>
                <div className="space-y-0">
                  {[
                    { label: "Full name",     value: profile?.fullName },
                    { label: "Email",         value: profile?.email },
                    { label: "Phone",         value: profile?.phone },
                    { label: "Member since",  value: profile?.createdAt ? formatDate(profile.createdAt) : "—" },
                    { label: "Last login",    value: profile?.lastLoginAt ? formatDate(profile.lastLoginAt) : "—" },
                  ].map((f) => (
                    <div key={f.label} className="flex justify-between py-2.5 border-b border-surface-border last:border-0 text-sm">
                      <span className="text-slate-500">{f.label}</span>
                      <span className="text-slate-300">{f.value}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
