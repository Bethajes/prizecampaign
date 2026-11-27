import { Lock } from "lucide-react";
import { Card, CardBody, Badge } from "@/components/ui/index";

export default function PaymentsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Payments</h1>
        <p className="text-slate-500 text-sm">Payment management interface</p>
      </div>
      <Card>
        <CardBody className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-violet-900/30 border border-violet-800/40 flex items-center justify-center mx-auto mb-4">
            <Lock size={22} className="text-violet-400" />
          </div>
          <Badge variant="demo" className="mb-4">Not yet authorized</Badge>
          <h2 className="text-lg font-bold text-white mb-3">Payment processing is disabled</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            The payment interface is built and ready. It will be enabled only after all required legal and institutional authorizations are documented, reviewed, and recorded in the system configuration.
          </p>
          <div className="mt-8 grid sm:grid-cols-3 gap-4 max-w-lg mx-auto text-left">
            {[
              { label: "Payment reference tracking", ready: true },
              { label: "Transaction reconciliation", ready: true },
              { label: "Financial reporting", ready: true },
              { label: "Live payment processing", ready: false },
              { label: "Real entry confirmation", ready: false },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-2 text-xs text-slate-500">
                <span className={f.ready ? "text-emerald-500" : "text-slate-700"}>●</span>
                {f.label}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
