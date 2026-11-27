import { useQuery } from "@tanstack/react-query";
import { Trophy, Shield, Calendar, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function WinnersPage() {
  const { data: winners = [], isLoading } = useQuery({
    queryKey: ["winners"],
    queryFn: () => api.get("/winners").then((r) => r.data.data),
  });

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-14 h-14 rounded-2xl bg-amber-900/30 border border-amber-800/40 flex items-center justify-center mx-auto mb-5">
            <Trophy size={26} className="text-amber-400" />
          </div>
          <Badge variant="default" className="mb-4">Official Results</Badge>
          <h1 className="text-display font-bold text-white mb-3">Winner Announcements</h1>
          <p className="text-slate-400 max-w-lg mx-auto text-sm leading-relaxed">
            Official campaign results are published here following the authorized draw process. Each winner is verified before announcement.
          </p>
        </div>

        {isLoading && <div className="flex justify-center py-16"><Spinner size={36} /></div>}

        {!isLoading && winners.length === 0 && (
          <Card className="max-w-sm mx-auto">
            <CardBody className="text-center py-12">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Shield size={16} className="text-violet-400" />
                <span className="text-sm font-medium text-violet-300">Demonstration Mode</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                No campaign results have been announced yet. Results will be published here following the official, authorized draw process.
              </p>
            </CardBody>
          </Card>
        )}

        <div className="space-y-5">
          {(winners as any[]).map((w) => (
            <Card key={w.id} variant="raised">
              <CardBody>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-900/30 border border-amber-800/40 flex items-center justify-center shrink-0 text-2xl">
                    🏆
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-2 mb-2">
                      <Badge variant="success" dot>Announced</Badge>
                      {w.campaign?.isDemoData && <Badge variant="demo">Demo</Badge>}
                    </div>
                    <h2 className="font-bold text-white">{w.campaign?.title}</h2>
                    <p className="text-sm text-slate-400 mt-0.5">
                      Prize: <span className="text-slate-200">{w.prize?.name}{w.prize?.model ? ` — ${w.prize.model}` : ""}</span>
                    </p>

                    <div className="grid sm:grid-cols-2 gap-3 mt-4 text-sm">
                      {w.officialDrawDate && (
                        <div className="flex items-center gap-2 text-slate-400">
                          <Calendar size={13} className="text-slate-600" />
                          <span>Draw: {formatDate(w.officialDrawDate)}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-slate-400">
                        <CheckCircle2 size={13} className="text-emerald-500" />
                        <span>
                          {w.consentPublic && w.winnerUserId
                            ? "Winner: Publicly announced"
                            : "Winner: Identity protected"}
                        </span>
                      </div>
                    </div>

                    {w.verificationNote && (
                      <div className="mt-3 text-xs text-slate-500 bg-navy-900/60 px-3 py-2 rounded-lg border border-surface-border">
                        {w.verificationNote}
                      </div>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
