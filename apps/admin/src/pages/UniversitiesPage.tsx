import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateUniversitySchema, type CreateUniversityInput } from "@prizecampaign/shared";
import { Table, Badge, Button, Card, CardBody, Input, Spinner } from "@/components/ui/index";
import { api } from "@/lib/api";

export default function UniversitiesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ["universities-admin"],
    queryFn: () => api.get("/universities/admin").then((r) => r.data.data),
  });

  const create = useMutation({
    mutationFn: (d: CreateUniversityInput) => api.post("/universities", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["universities-admin"] }); setShowForm(false); reset(); },
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateUniversityInput> & { isActive?: boolean } }) =>
      api.patch(`/universities/${id}`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["universities-admin"] }); setEditing(null); },
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateUniversityInput>({
    resolver: zodResolver(CreateUniversitySchema),
  });

  const columns = [
    { key: "name", header: "University", render: (u: any) => <span className="font-medium text-white">{u.name}</span> },
    { key: "shortName", header: "Short" },
    { key: "city", header: "City" },
    { key: "region", header: "Region" },
    { key: "isActive", header: "Status", render: (u: any) => <Badge variant={u.isActive ? "success" : "danger"} dot>{u.isActive ? "Active" : "Inactive"}</Badge> },
    { key: "count", header: "Users", render: (u: any) => u._count?.users ?? 0 },
    {
      key: "actions", header: "",
      render: (u: any) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => update.mutate({ id: u.id, data: { isActive: !u.isActive } })}>
            {u.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      )
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Universities</h1>
          <p className="text-slate-500 text-sm">{data.length} institutions</p>
        </div>
        <Button size="sm" onClick={() => setShowForm((v) => !v)}><Plus size={14} /> Add University</Button>
      </div>

      {/* Add form */}
      {showForm && (
        <Card>
          <CardBody>
            <h3 className="text-sm font-semibold text-white mb-4">New University</h3>
            <form onSubmit={handleSubmit((d) => create.mutate(d))} className="grid sm:grid-cols-2 gap-4">
              <Input label="Name" required error={errors.name?.message} {...register("name")} />
              <Input label="Short Name" error={errors.shortName?.message} {...register("shortName")} />
              <Input label="City" required error={errors.city?.message} {...register("city")} />
              <Input label="Region" required error={errors.region?.message} {...register("region")} />
              <Input label="Website" error={errors.website?.message} {...register("website")} />
              <div className="sm:col-span-2 flex gap-3">
                <Button type="submit" loading={isSubmitting}>Create</Button>
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {isLoading ? <div className="flex justify-center py-16"><Spinner size={32} /></div> :
        <Table columns={columns} data={data} keyExtractor={(u: any) => u.id} />
      }
    </div>
  );
}
