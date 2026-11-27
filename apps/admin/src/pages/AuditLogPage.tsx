import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Table, Spinner } from "@/components/ui/index";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

export default function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["audit-log", page, debouncedSearch],
    queryFn: () =>
      api.get(`/audit?page=${page}&perPage=50${debouncedSearch ? `&action=${debouncedSearch}` : ""}`)
         .then((r) => r.data),
    placeholderData: (prev) => prev,
  });

  const logs = data?.data ?? [];
  const pagination = data?.pagination;

  const columns = [
    { key: "createdAt",  header: "Time",    render: (l: any) => <span className="text-xs text-slate-500 whitespace-nowrap">{formatDateTime(l.createdAt)}</span> },
    { key: "admin",      header: "Admin",   render: (l: any) => <span className="text-sm text-white">{l.admin?.fullName}</span> },
    { key: "action",     header: "Action",  render: (l: any) => <code className="text-xs text-accent bg-accent/10 px-2 py-0.5 rounded">{l.action}</code> },
    { key: "targetType", header: "Target",  render: (l: any) => l.targetType ? <span className="text-xs text-slate-400">{l.targetType}</span> : <span className="text-slate-700">—</span> },
    { key: "targetId",   header: "ID",      render: (l: any) => l.targetId ? <span className="font-mono text-xs text-slate-500 truncate max-w-[100px] inline-block">{l.targetId}</span> : <span className="text-slate-700">—</span> },
    { key: "ipAddress",  header: "IP",      render: (l: any) => <span className="text-xs text-slate-600">{l.ipAddress ?? "—"}</span> },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Audit Log</h1>
        <p className="text-slate-500 text-sm">{pagination?.total ?? "—"} recorded actions</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
        <input
          className="w-full bg-surface border border-surface-border rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30"
          placeholder="Filter by action..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setTimeout(() => setDebouncedSearch(e.target.value), 400); }}
        />
      </div>

      {isLoading ? <div className="flex justify-center py-16"><Spinner size={32} /></div> : (
        <Table columns={columns} data={logs} keyExtractor={(l: any) => l.id} emptyMessage="No audit log entries found" />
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

function Button({ variant = "outline", size = "sm", disabled, onClick, children }: any) {
  return (
    <button disabled={disabled} onClick={onClick}
      className={`inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors disabled:opacity-40 ${
        variant === "outline" ? "border-surface-border text-slate-400 hover:text-white hover:border-accent/40" : ""
      }`}>
      {children}
    </button>
  );
}
