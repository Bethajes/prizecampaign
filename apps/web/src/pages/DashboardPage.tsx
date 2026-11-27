import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  User, University, Shield, Bell, Settings,
  CheckCircle2, Clock, XCircle, AlertCircle,
  Trophy, Zap, LogOut, ChevronRight
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

function VerificationStatusCard({ status }: { status: string | null }) {
  const map = {
    APPROVED: { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-900/30 border-emerald-800/40", label: "Verified Student", variant: "success" as const },
    UNDER_REVIEW: { icon: Clock, color: "text-amber-400", bg: "bg-amber-900/30 border-amber-800/40", label: "Under Review", variant: "warning" as const },
    REJECTED: { icon: XCircle, color: "text-red-400", bg: "bg-red-900/30 border-red-800/40", label: "Rejected", variant: "danger" as const },
    PENDING: { icon: AlertCircle, color: "text-slate-400", bg: "bg-slate-800/50 border-slate-700/40", label: "Verification Pending", variant: "default" as const },
  };
  const s = map[status as keyof typeof map] ?? map.PENDING;
  const Icon = s.icon;
  return (
    <div className={`flex items-center gap-3 p-4 rounded-xl border ${s.bg}`}>
      <Icon size={18} className={s.color} />
      <div>
        <div className={`text-sm font-medium ${s.color}`}>{s.label}</div>
        {status === "PENDING" && (
          <div className="text-xs text-slate-500 mt-0.5">Submit your documents to get verified</div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuthStore();

  const { data: meData, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get("/auth/me").then((r) => r.data.data),
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get("/notifications").then((r) => r.data.data).catch(() => []),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size={36} />
      </div>
    );
  }

  const me = meData ?? user;
  const verificationStatus = me?.verification?.status ?? null;

  return (
    <div className="min-h-screen bg-navy-950 pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome, {me?.fullName?.split(" ")[0]}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {me?.university?.name}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={logout} className="text-slate-500 hover:text-white">
            <LogOut size={16} />
            Sign out
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Left sidebar */}
          <div className="space-y-5">

            {/* Profile card */}
            <Card variant="raised">
              <CardBody className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent/30 to-accent-dark/30 border border-accent/20 flex items-center justify-center mx-auto mb-3">
                  <User size={28} className="text-accent" />
                </div>
                <h2 className="font-semibold text-white">{me?.fullName}</h2>
                <p className="text-sm text-slate-500 mt-0.5">{me?.email}</p>
                <p className="text-xs text-slate-600 mt-1">{me?.phone}</p>
                <div className="mt-3">
                  <Badge variant={me?.role === "ADMIN" ? "warning" : "default"}>
                    {me?.role}
                  </Badge>
                </div>
              </CardBody>
            </Card>

            {/* Verification status */}
            <Card>
              <CardBody className="space-y-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Shield size={14} className="text-accent" /> Verification
                </h3>
                <VerificationStatusCard status={verificationStatus} />
                {verificationStatus === "PENDING" && (
                  <Button variant="secondary" size="sm" fullWidth>
                    Submit Documents
                  </Button>
                )}
              </CardBody>
            </Card>

            {/* University info */}
            <Card>
              <CardBody className="space-y-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <University size={14} className="text-accent" /> University
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <div className="text-xs text-slate-500">Institution</div>
                    <div className="text-slate-200">{me?.university?.name}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Student ID</div>
                    <div className="text-slate-200 font-mono">{me?.studentId}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">City</div>
                    <div className="text-slate-200">{me?.university?.city}</div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Main area */}
          <div className="lg:col-span-2 space-y-6">

            {/* Campaign participation */}
            <Card>
              <CardBody>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <Trophy size={16} className="text-amber-400" /> My Campaigns
                  </h3>
                  <Link to="/campaign/iphone-16-pro-demo">
                    <Button variant="ghost" size="sm">
                      Browse <ChevronRight size={14} />
                    </Button>
                  </Link>
                </div>

                {me?.participations?.length > 0 ? (
                  <div className="space-y-3">
                    {me.participations.map((p: any) => (
                      <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-surface border border-surface-border">
                        <div>
                          <div className="text-sm font-medium text-white">{p.campaign.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Joined {formatDate(p.createdAt)}
                          </div>
                        </div>
                        <Badge
                          variant={
                            p.status === "CONFIRMED" ? "success" :
                            p.status === "PENDING" ? "warning" : "danger"
                          }
                          dot
                        >
                          {p.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <Zap size={32} className="text-slate-700 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 mb-4">
                      You haven't joined any campaigns yet.
                    </p>
                    <Link to="/campaign/iphone-16-pro-demo">
                      <Button variant="secondary" size="sm">View Active Campaign</Button>
                    </Link>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Notifications */}
            <Card>
              <CardBody>
                <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                  <Bell size={16} className="text-accent" /> Notifications
                  {notifications.filter((n: any) => !n.isRead).length > 0 && (
                    <span className="ml-auto text-xs text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                      {notifications.filter((n: any) => !n.isRead).length} new
                    </span>
                  )}
                </h3>
                {notifications.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">No notifications yet.</p>
                ) : (
                  <div className="space-y-3">
                    {notifications.slice(0, 5).map((n: any) => (
                      <div key={n.id} className={`p-3 rounded-xl border text-sm ${!n.isRead ? "bg-accent/5 border-accent/20" : "bg-surface border-surface-border"}`}>
                        <div className="font-medium text-white">{n.title}</div>
                        <div className="text-slate-400 mt-0.5 text-xs">{n.body}</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Account settings */}
            <Card>
              <CardBody>
                <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                  <Settings size={16} className="text-slate-400" /> Account
                </h3>
                <div className="space-y-3 text-sm">
                  {[
                    { label: "Full name", value: me?.fullName },
                    { label: "Email", value: me?.email },
                    { label: "Phone", value: me?.phone },
                    { label: "Member since", value: me?.createdAt ? formatDate(me.createdAt) : "—" },
                  ].map((f) => (
                    <div key={f.label} className="flex justify-between py-2 border-b border-surface-border last:border-0">
                      <span className="text-slate-500">{f.label}</span>
                      <span className="text-slate-200">{f.value}</span>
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
