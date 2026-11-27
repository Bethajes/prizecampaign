import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, UserX, UserCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { Table, Badge, Button, Spinner, Input } from "@/components/ui/index";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function UsersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["users", page, debouncedSearch],
    queryFn: () => api.get(`/users?page=${page}&perPage=20&search=${debouncedSearch}`).then((r) => r.data),
    placeholderData: (prev) => prev,
  });

  const suspend = useMutation({
    mutationFn: (id: string) => api.patch(`/users/${id}/suspend`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
  const activate = useMutation({
    mutationFn: (id: string) => api.patch(`/users/${id}/activate`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });

  const users = data?.data ?? [];
  const pagination = data?.pagination;

  const verBadge = (s: string | undefined) => {
    if (!s) return <Badge variant="default">—</Badge>;
    const map: any = { APPROVED: "success", PENDING: "warning", UNDER_REVIEW: "info", REJECTED: "danger" };
    return <Badge variant={map[s] ?? "default"} dot>{s}</Badge>;
  };

  const columns = [
    { key: "fullName", header: "Name", render: (u: any) => <span className="font-medium text-white">{u.fullName}</span> },
    { key: "email", header: "Email" },
    { key: "university", header: "University", render: (u: any) => u.university?.shortName ?? "—" },
    { key: "studentId", header: "Student ID", render: (u: any) => <span className="font-mono text-xs">{u.studentId}</span> },
    { key: "verification", header: "Verification", render: (u: any) => verBadge(u.verification?.status) },
    { key: "isActive", header: "Status", render: (u: any) => <Badge variant={u.isActive ? "success" : "danger"} dot>{u.isActive ? "Active" : "Suspended"}</Badge> },
    { key: "createdAt", header: "Joined", render: (u: any) => <span className="text-slate-500 text-xs">{formatDate(u.createdAt)}</span> },
    {
      key: "actions", header: "Actions",
      render: (u: any) => u.isActive
        ? <Button variant="danger" size="sm" onClick={() => suspend.mutate(u.id)} loading={suspend.isPending}><UserX size={13} /></Button>
        : <Button variant="secondary" size="sm" onClick={() => activate.mutate(u.id)} loading={activate.isPending}><UserCheck size={13} /></Button>
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Users</h1>
          <p className="text-slate-500 text-sm">{pagination?.total ?? "—"} total accounts</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
        <input
          className="w-full bg-surface border border-surface-border rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors"
          placeholder="Search by name, email, student ID..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setTimeout(() => setDebouncedSearch(e.target.value), 400); }}
        />
      </div>

      {isLoading ? <div className="flex justify-center py-16"><Spinner size={32} /></div> : (
        <Table columns={columns} data={users} keyExtractor={(u: any) => u.id} emptyMessage="No users found" />
      )}

      {/* Pagination */}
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
