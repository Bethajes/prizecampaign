import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Users, ArrowRight, Clock } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { formatDate, timeUntil } from "@/lib/utils";

function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-slate-500">
        <span>{value.toLocaleString()} participants</span>
        <span>{pct}% of {max.toLocaleString()}</span>
      </div>
      <div className="h-1.5 bg-surface-border rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function CampaignSection() {
  const { data, isLoading } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => api.get("/campaigns").then((r) => r.data.data),
  });

  const campaigns = data ?? [];

  return (
    <section id="campaign" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <Badge variant="info" className="mb-4">Active Campaign</Badge>
          <h2 className="text-display font-bold text-white mb-4">Current Prize Campaign</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            All campaign information is published transparently. Entry requires verification and all required authorizations.
          </p>
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <Spinner size={36} />
          </div>
        )}

        {!isLoading && campaigns.length === 0 && (
          <Card className="max-w-lg mx-auto">
            <CardBody className="text-center py-14">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="font-semibold text-white mb-2">No active campaigns yet</h3>
              <p className="text-sm text-slate-500">
                Campaign details will appear here once officially launched.
              </p>
            </CardBody>
          </Card>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 max-w-4xl mx-auto">
          {campaigns.map((c: any) => {
            const prize = c.prizes?.[0];
            const confirmed = c._count?.participations ?? 0;
            const statusVariant =
              c.status === "ACTIVE" ? "success" : c.status === "ENDED" ? "default" : "warning";

            return (
              <Card key={c.id} variant="raised" className="overflow-hidden">
                <div className="flex flex-col lg:flex-row">
                  {/* Prize image placeholder */}
                  <div className="lg:w-72 h-52 lg:h-auto bg-gradient-to-br from-navy-800 to-navy-900 flex items-center justify-center shrink-0">
                    {prize?.imageUrls?.[0] ? (
                      <img src={prize.imageUrls[0]} alt={prize.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center px-4">
                        <div className="text-6xl mb-3">📱</div>
                        <div className="text-sm text-slate-500">{prize?.name ?? "Prize"}</div>
                      </div>
                    )}
                  </div>

                  <CardBody className="flex-1 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <h3 className="text-heading font-bold text-white">{c.title}</h3>
                        <div className="flex gap-2 shrink-0">
                          <Badge variant={statusVariant} dot>{c.status}</Badge>
                          {c.isDemoData && <Badge variant="demo">Demo</Badge>}
                        </div>
                      </div>

                      {prize && (
                        <p className="text-sm text-slate-400 mb-1">
                          <span className="text-white font-medium">{prize.name}</span>
                          {prize.model && ` — ${prize.model}`}
                        </p>
                      )}
                      <p className="text-sm text-slate-500 leading-relaxed line-clamp-3">{c.description}</p>
                    </div>

                    {/* Meta */}
                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-surface-border text-sm">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Calendar size={14} className="text-slate-600" />
                        <div>
                          <div className="text-xs text-slate-600">Starts</div>
                          <div>{formatDate(c.startDate)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400">
                        <Clock size={14} className="text-slate-600" />
                        <div>
                          <div className="text-xs text-slate-600">Ends</div>
                          <div>{formatDate(c.endDate)}</div>
                        </div>
                      </div>
                    </div>

                    {/* Progress */}
                    {c.maxParticipants && (
                      <ProgressBar value={confirmed} max={c.maxParticipants} />
                    )}

                    {/* Remaining + CTA */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-sm text-slate-500">
                        <Users size={14} />
                        <span>{confirmed} confirmed participant{confirmed !== 1 ? "s" : ""}</span>
                      </div>
                      <Link to={`/campaign/${c.slug}`}>
                        <Button size="sm" className="group">
                          View Details
                          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                    </div>
                  </CardBody>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
