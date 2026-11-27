import { Link } from "react-router-dom";
import { Lock, Shield, AlertTriangle, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function PaymentPage() {
  const { data: config } = useQuery({
    queryKey: ["system-config"],
    queryFn: () => api.get("/campaigns/config").then((r) => r.data.data),
  });

  const paymentsEnabled = config?.paymentsEnabled ?? false;

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg mx-auto">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-8">
          <Link to="/dashboard" className="hover:text-slate-300 transition-colors">Dashboard</Link>
          <ChevronRight size={14} />
          <span className="text-slate-300">Payment</span>
        </nav>

        <div className="text-center mb-8">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
            paymentsEnabled
              ? "bg-accent/10 border border-accent/20"
              : "bg-slate-800 border border-slate-700"
          }`}>
            {paymentsEnabled ? (
              <Shield size={24} className="text-accent" />
            ) : (
              <Lock size={24} className="text-slate-500" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Campaign Entry Payment</h1>
          <Badge variant={paymentsEnabled ? "info" : "demo"}>
            {paymentsEnabled ? "Payment active" : "Not yet authorized"}
          </Badge>
        </div>

        {!paymentsEnabled ? (
          <Card>
            <CardBody className="space-y-5">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-violet-900/20 border border-violet-800/30">
                <AlertTriangle size={16} className="text-violet-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-violet-300 mb-1">Payment not yet enabled</div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Payment collection will be enabled only after all required legal and institutional authorizations have been obtained, documented, and reviewed. This platform is currently in demonstration mode.
                  </p>
                </div>
              </div>

              {/* What the form will look like */}
              <div className="space-y-3 opacity-50 pointer-events-none select-none">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment form preview</h4>
                {[
                  { label: "Payment reference", placeholder: "Auto-generated" },
                  { label: "Amount", placeholder: "100.00 ETB" },
                  { label: "Payment method", placeholder: "Select provider" },
                  { label: "Transaction ID", placeholder: "From your payment receipt" },
                ].map((f) => (
                  <div key={f.label} className="flex flex-col gap-1">
                    <div className="text-xs text-slate-500">{f.label}</div>
                    <div className="w-full h-9 bg-surface border border-surface-border rounded-xl px-4 flex items-center text-sm text-slate-600">
                      {f.placeholder}
                    </div>
                  </div>
                ))}
                <div className="h-10 bg-accent/30 rounded-xl flex items-center justify-center text-sm text-slate-400">
                  Submit Payment
                </div>
              </div>

              <div className="border-t border-surface-border pt-4 space-y-2 text-xs text-slate-500">
                <p className="flex items-start gap-1.5"><Shield size={11} className="mt-0.5 text-emerald-500 shrink-0" /> All payment confirmation is verified server-side. Client-side confirmations are never trusted.</p>
                <p className="flex items-start gap-1.5"><Shield size={11} className="mt-0.5 text-emerald-500 shrink-0" /> No payment credentials are stored. Only transaction references are recorded.</p>
                <p className="flex items-start gap-1.5"><Shield size={11} className="mt-0.5 text-emerald-500 shrink-0" /> Full reconciliation records are maintained for audit purposes.</p>
              </div>

              <Link to="/dashboard"><Button variant="secondary" fullWidth>Back to Dashboard</Button></Link>
            </CardBody>
          </Card>
        ) : (
          /* When enabled in future: real payment form renders here */
          <Card>
            <CardBody>
              <p className="text-sm text-slate-400 text-center py-8">
                Payment processing is enabled. Integration to follow.
              </p>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
