import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar, Clock, Users, Trophy, ChevronRight,
  FileText, AlertCircle, CheckCircle2, Info
} from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function CampaignDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["campaign", slug],
    queryFn: () => api.get(`/campaigns/${slug}`).then((r) => r.data.data),
    enabled: !!slug,
  });

  const { data: configData } = useQuery({
    queryKey: ["system-config"],
    queryFn: () => api.get("/campaigns/config").then((r) => r.data.data),
  });

  if (isLoading) return <PageLoader />;

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Campaign not found</h2>
          <p className="text-slate-400 mb-6">This campaign may have ended or the link is incorrect.</p>
          <Link to="/"><Button variant="secondary">Back to Home</Button></Link>
        </div>
      </div>
    );
  }

  const c = data;
  const prize = c.prizes?.[0];
  const confirmed = c._count?.participations ?? 0;
  const entriesEnabled = configData?.entriesEnabled ?? false;
  const statusVariant = c.status === "ACTIVE" ? "success" : c.status === "ENDED" ? "default" : "warning";

  return (
    <div className="pt-20 pb-24 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-7xl mx-auto">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-8">
          <Link to="/" className="hover:text-slate-300 transition-colors">Home</Link>
          <ChevronRight size={14} />
          <span className="text-slate-300">Campaign Details</span>
        </nav>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Main column */}
          <div className="lg:col-span-2 space-y-8">

            {/* Header */}
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant={statusVariant} dot>{c.status}</Badge>
                {c.isDemoData && <Badge variant="demo">Demonstration Data</Badge>}
              </div>
              <h1 className="text-display font-bold text-white mb-3">{c.title}</h1>
              <p className="text-slate-400 leading-relaxed">{c.description}</p>
            </div>

            {/* Prize card */}
            {prize && (
              <Card variant="raised">
                <CardBody>
                  <div className="flex items-start gap-6">
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 border border-slate-600/40 flex items-center justify-center shrink-0 text-5xl">
                      📱
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Trophy size={14} className="text-amber-400" />
                        <span className="text-xs text-amber-400 font-medium">Grand Prize</span>
                      </div>
                      <h2 className="text-xl font-bold text-white">{prize.name}</h2>
                      {prize.model && <p className="text-sm text-slate-400 mt-0.5">{prize.model}</p>}
                      {prize.description && <p className="text-sm text-slate-500 mt-3 leading-relaxed">{prize.description}</p>}
                      {prize.estimatedValueEtb && configData?.paymentsEnabled && (
                        <p className="text-sm text-slate-400 mt-3">
                          Estimated value: <span className="text-white font-medium">{formatCurrency(Number(prize.estimatedValueEtb))}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            )}

            {/* Schedule */}
            <Card>
              <CardBody>
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <Calendar size={16} className="text-accent" /> Campaign Schedule
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { label: "Start Date", value: formatDate(c.startDate), icon: Calendar },
                    { label: "End Date", value: formatDate(c.endDate), icon: Clock },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-surface-raised border border-surface-border">
                      <item.icon size={16} className="text-slate-500 shrink-0" />
                      <div>
                        <div className="text-xs text-slate-500">{item.label}</div>
                        <div className="text-sm text-white font-medium">{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

            {/* Eligibility */}
            {c.eligibilityNotes && (
              <Card>
                <CardBody>
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-400" /> Eligibility Requirements
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{c.eligibilityNotes}</p>
                </CardBody>
              </Card>
            )}

            {/* Campaign Rules */}
            {c.campaignRules?.content && (
              <Card id="rules">
                <CardBody>
                  <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                    <FileText size={16} className="text-accent" /> Official Campaign Rules
                    {c.campaignRules.publishedAt && (
                      <span className="text-xs text-slate-500 font-normal ml-auto">
                        Published {formatDate(c.campaignRules.publishedAt)}
                      </span>
                    )}
                  </h3>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-slate-400 font-sans leading-relaxed">
                      {c.campaignRules.content}
                    </pre>
                  </div>
                </CardBody>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">

            {/* Participation card */}
            <Card variant="raised" className="sticky top-24">
              <CardBody className="space-y-5">
                <h3 className="font-semibold text-white">Participation</h3>

                {/* Entry price */}
                <div className="p-4 rounded-xl bg-navy-900 border border-surface-border text-center">
                  {configData?.paymentsEnabled && c.entryPriceEtb ? (
                    <>
                      <div className="text-3xl font-black text-white">
                        {formatCurrency(Number(c.entryPriceEtb))}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">per entry</div>
                    </>
                  ) : (
                    <>
                      <div className="text-sm text-slate-500 mb-1">Entry details</div>
                      <div className="text-xs text-violet-400 bg-violet-900/30 px-3 py-1.5 rounded-lg border border-violet-800/40">
                        Available once authorized
                      </div>
                    </>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-surface border border-surface-border text-center">
                    <div className="text-lg font-bold text-white">{confirmed}</div>
                    <div className="text-xs text-slate-500 mt-0.5">Confirmed</div>
                  </div>
                  <div className="p-3 rounded-xl bg-surface border border-surface-border text-center">
                    <div className="text-lg font-bold text-white">{c.maxParticipants ?? "—"}</div>
                    <div className="text-xs text-slate-500 mt-0.5">Max entries</div>
                  </div>
                </div>

                {/* CTA */}
                {entriesEnabled ? (
                  <Link to="/register">
                    <Button fullWidth>Register to Participate</Button>
                  </Link>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-start gap-2 text-xs text-slate-500 p-3 rounded-xl bg-surface border border-surface-border">
                      <Info size={13} className="text-violet-400 shrink-0 mt-0.5" />
                      <span>Entry is not yet open. The campaign is in demonstration mode pending authorization.</span>
                    </div>
                    <Link to="/register">
                      <Button fullWidth variant="secondary">Create Account</Button>
                    </Link>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Quick facts */}
            <Card>
              <CardBody className="space-y-3">
                <h4 className="text-sm font-semibold text-white">Quick Facts</h4>
                {[
                  { label: "Status", value: c.status },
                  { label: "Draw process", value: "Officially approved procedure" },
                  { label: "Winner consent", value: "Required for public display" },
                  { label: "Duplicate entries", value: "Technically prevented" },
                ].map((f) => (
                  <div key={f.label} className="flex justify-between text-sm">
                    <span className="text-slate-500">{f.label}</span>
                    <span className="text-slate-300 text-right">{f.value}</span>
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
