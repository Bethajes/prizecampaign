import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge, Button, Card, CardBody, Spinner } from "@/components/ui/index";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

const STATUS_OPTIONS = ["DRAFT", "ACTIVE", "PAUSED", "ENDED", "CANCELLED"];

export default function CampaignsPage() {
  const qc = useQueryClient();

  const { data = [], isLoading } = useQuery({
    queryKey: ["campaigns-admin"],
    queryFn: () => api.get("/campaigns/admin/all").then((r) => r.data.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/campaigns/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["campaigns-admin"] }),
  });

  const statusVariant = (s: string) =>
    ({ ACTIVE: "success", DRAFT: "default", PAUSED: "warning", ENDED: "default", CANCELLED: "danger" } as any)[s] ?? "default";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Campaigns</h1>
        <p className="text-slate-500 text-sm">{data.length} campaign{data.length !== 1 ? "s" : ""}</p>
      </div>

      {isLoading ? <div className="flex justify-center py-16"><Spinner size={32} /></div> : (
        <div className="space-y-4">
          {data.map((c: any) => (
            <Card key={c.id}>
              <CardBody className="flex flex-col sm:flex-row gap-4 items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge variant={statusVariant(c.status)} dot>{c.status}</Badge>
                    {c.isDemoData && <Badge variant="demo">Demo Data</Badge>}
                  </div>
                  <h3 className="font-semibold text-white">{c.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{c.slug}</p>
                  <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
                    <span>{formatDate(c.startDate)} → {formatDate(c.endDate)}</span>
                    <span>{c._count?.participations ?? 0} participations</span>
                    {c.prizes?.[0] && <span>Prize: {c.prizes[0].name}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  {STATUS_OPTIONS.filter((s) => s !== c.status).map((s) => (
                    <Button
                      key={s}
                      variant={s === "ACTIVE" ? "primary" : s === "CANCELLED" ? "danger" : "secondary"}
                      size="sm"
                      loading={updateStatus.isPending}
                      onClick={() => updateStatus.mutate({ id: c.id, status: s })}
                    >
                      → {s}
                    </Button>
                  ))}
                </div>
              </CardBody>
            </Card>
          ))}
          {data.length === 0 && (
            <div className="text-center py-16 text-slate-600">No campaigns found.</div>
          )}
        </div>
      )}
    </div>
  );
}
