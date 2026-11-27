import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { Table, Badge, Button, Card, CardBody, Spinner } from "@/components/ui/index";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

const STATUS_FILTER_OPTIONS = ["ALL", "PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED"];

export default function VerificationsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("UNDER_REVIEW");
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["verifications", page, statusFilter],
    queryFn: () =>
      api.get(`/verifications?page=${page}&perPage=20${statusFilter !== "ALL" ? `&status=${statusFilter}` : ""}`)
         .then((r) => r.data),
    placeholderData: (prev) => prev,
  });

  const review = useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note: string }) =>
      api.patch(`/verifications/${id}/review`, { status, reviewNote: note }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["verifications"] });
      setReviewingId(null);
      setReviewNote("");
    },
  });

  const verifications = data?.data ?? [];
  const pagination = data?.pagination;

  const statusBadge = (s: string) => {
    const map: any = { APPROVED: "success", PENDING: "warning", UNDER_REVIEW: "info", REJECTED: "danger" };
    return <Badge variant={map[s] ?? "default"} dot>{s.replace("_", " ")}</Badge>;
  };

  const columns = [
    { key: "user",       header: "Student",      render: (v: any) => <div><div className="font-medium text-white text-sm">{v.user?.fullName}</div><div className="text-xs text-slate-500">{v.user?.email}</div></div> },
    { key: "university", header: "University",   render: (v: any) => v.university?.shortName ?? v.university?.name },
    { key: "studentId",  header: "Student ID",   render: (v: any) => <span className="font-mono text-xs">{v.studentId}</span> },
    { key: "status",     header: "Status",       render: (v: any) => statusBadge(v.status) },
    { key: "submittedAt",header: "Submitted",    render: (v: any) => <span className="text-xs text-slate-500">{formatDateTime(v.submittedAt)}</span> },
    { key: "document",   header: "Document",     render: (v: any) => v.documentUrl
        ? <a href={v.documentUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline flex items-center gap-1 text-xs"><ExternalLink size={12} /> View</a>
        : <span className="text-slate-600 text-xs">None</span> },
    {
      key: "actions", header: "Review",
      render: (v: any) => v.status === "UNDER_REVIEW" || v.status === "PENDING" ? (
        <div className="flex gap-1.5">
          <Button size="sm" variant="primary" onClick={() => { setReviewingId(v.id); setReviewNote(""); }}
            className="bg-emerald-700 hover:bg-emerald-600">
            <CheckCircle2 size={12} /> Approve
          </Button>
          <Button size="sm" variant="danger" onClick={() => { setReviewingId(v.id + "_reject"); setReviewNote(""); }}>
            <XCircle size={12} /> Reject
          </Button>
        </div>
      ) : v.reviewedAt ? (
        <span className="text-xs text-slate-600">{formatDateTime(v.reviewedAt)}</span>
      ) : null,
    },
  ];

  const reviewingEntry = reviewingId ? verifications.find((v: any) =>
    v.id === reviewingId || v.id === reviewingId?.replace("_reject", "")
  ) : null;
  const isRejecting = reviewingId?.includes("_reject");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Student Verifications</h1>
          <p className="text-slate-500 text-sm">{pagination?.total ?? "—"} total submissions</p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTER_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              statusFilter === s
                ? "bg-accent/10 border-accent/30 text-accent"
                : "bg-surface border-surface-border text-slate-500 hover:text-white"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Review modal */}
      {reviewingId && reviewingEntry && (
        <Card>
          <CardBody className="space-y-3">
            <div className="text-sm font-semibold text-white">
              {isRejecting ? "Reject" : "Approve"} verification for{" "}
              <span className="text-accent">{reviewingEntry.user?.fullName}</span>
            </div>
            <textarea
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder={isRejecting ? "Reason for rejection (required for reject)" : "Optional note for the student"}
              rows={2}
              className="w-full bg-surface-raised border border-surface-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-accent resize-none"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={isRejecting ? "danger" : "primary"}
                className={!isRejecting ? "bg-emerald-700 hover:bg-emerald-600" : ""}
                loading={review.isPending}
                onClick={() => review.mutate({
                  id: reviewingEntry.id,
                  status: isRejecting ? "REJECTED" : "APPROVED",
                  note: reviewNote,
                })}
              >
                Confirm {isRejecting ? "Rejection" : "Approval"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setReviewingId(null)}>Cancel</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {isLoading ? <div className="flex justify-center py-16"><Spinner size={32} /></div> : (
        <Table columns={columns} data={verifications} keyExtractor={(v: any) => v.id}
          emptyMessage="No verifications found for this filter" />
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={14} /></Button>
            <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={14} /></Button>
          </div>
        </div>
      )}
    </div>
  );
}
