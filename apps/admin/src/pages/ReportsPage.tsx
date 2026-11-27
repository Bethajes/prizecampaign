import { useQuery } from "@tanstack/react-query";
import { Download, Users, GraduationCap, Trophy } from "lucide-react";
import { StatCard, Card, CardBody, Button } from "@/components/ui/index";
import { api } from "@/lib/api";

function downloadCSV(data: any[], filename: string) {
  if (!data.length) return;
  const headers = Object.keys(data[0]).join(",");
  const rows = data.map((r) => Object.values(r).join(",")).join("\n");
  const blob = new Blob([`${headers}\n${rows}`], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.get("/users/stats").then((r) => r.data.data),
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users-export"],
    queryFn: () => api.get("/users?perPage=1000").then((r) => r.data.data),
  });

  const exportUsers = () => {
    const rows = users.map((u: any) => ({
      id: u.id, fullName: u.fullName, email: u.email, phone: u.phone,
      university: u.university?.name, studentId: u.studentId,
      role: u.role, isActive: u.isActive, verificationStatus: u.verification?.status ?? "",
      joinedAt: u.createdAt,
    }));
    downloadCSV(rows, "prizecampaign-users.csv");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Reports</h1>
        <p className="text-slate-500 text-sm">Export data for review and audit</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Users" value={stats?.totalUsers ?? "—"} icon={Users} color="blue" />
        <StatCard label="Verified Students" value={stats?.verifiedStudents ?? "—"} icon={GraduationCap} color="emerald" />
        <StatCard label="Confirmed Entries" value={stats?.totalParticipations ?? "—"} icon={Trophy} color="amber" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card>
          <CardBody>
            <h3 className="font-semibold text-white mb-2">User Report</h3>
            <p className="text-xs text-slate-500 mb-4">All registered users with verification status and university.</p>
            <Button variant="secondary" size="sm" onClick={exportUsers}><Download size={13} /> Export CSV</Button>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <h3 className="font-semibold text-white mb-2">Financial Report</h3>
            <p className="text-xs text-slate-500 mb-4">Payment data export — available once payments are authorized.</p>
            <Button variant="outline" size="sm" disabled><Download size={13} /> Disabled</Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
