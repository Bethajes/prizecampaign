import { ShieldCheck, FileText, Users, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";

const pillars = [
  {
    icon: FileText,
    title: "Published Rules",
    desc: "All campaign rules are published before the campaign opens. Nothing is hidden or changed after launch.",
  },
  {
    icon: ShieldCheck,
    title: "Authorization Gate",
    desc: "Payments and entries are disabled until all required legal and institutional authorizations are documented and reviewed.",
  },
  {
    icon: Users,
    title: "Verified Participants",
    desc: "Every participant undergoes a separate identity and student status verification before being confirmed.",
  },
  {
    icon: Trophy,
    title: "Official Draw Process",
    desc: "The draw will follow an approved, transparent process with independent verification. No live random selection until authorized.",
  },
];

export function TrustSection() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <Badge variant="success" className="mb-4">Transparency</Badge>
          <h2 className="text-display font-bold text-white mb-4">Built on Trust</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            We designed every part of this platform to be auditable. These are not just promises — they are enforced in the system architecture.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.title} hover>
                <CardBody className="flex flex-col gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-900/30 border border-emerald-800/40 flex items-center justify-center">
                    <Icon size={18} className="text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-2 text-sm">{p.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{p.desc}</p>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
