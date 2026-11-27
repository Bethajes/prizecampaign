import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Upload, CheckCircle2, Clock, XCircle, AlertCircle, ChevronRight, FileText } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth.store";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

const STATUS_INFO = {
  APPROVED: {
    icon: CheckCircle2,
    color: "text-emerald-400",
    bg: "bg-emerald-900/20 border-emerald-800/40",
    title: "Identity Verified",
    desc: "Your student identity has been verified. You are eligible to participate in campaigns once entries open.",
    variant: "success" as const,
  },
  UNDER_REVIEW: {
    icon: Clock,
    color: "text-amber-400",
    bg: "bg-amber-900/20 border-amber-800/40",
    title: "Under Review",
    desc: "Your verification documents are being reviewed. This typically takes 1–3 business days.",
    variant: "warning" as const,
  },
  REJECTED: {
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-900/20 border-red-800/40",
    title: "Verification Not Approved",
    desc: "Your verification was not approved. Review the note below and resubmit with correct documents.",
    variant: "danger" as const,
  },
  PENDING: {
    icon: AlertCircle,
    color: "text-slate-400",
    bg: "bg-slate-800/40 border-slate-700/40",
    title: "Verification Pending",
    desc: "Submit your student identification documents to begin the verification process.",
    variant: "default" as const,
  },
};

export default function VerificationPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const [documentUrl, setDocumentUrl] = useState("");
  const [serverError, setServerError] = useState("");

  const verificationStatus = (user as any)?.verification?.status ?? "PENDING";
  const reviewNote = (user as any)?.verification?.reviewNote;
  const info = STATUS_INFO[verificationStatus as keyof typeof STATUS_INFO] ?? STATUS_INFO.PENDING;
  const StatusIcon = info.icon;

  const submit = useMutation({
    mutationFn: () => api.post("/verifications/submit", { documentUrl: documentUrl || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["me"] });
      navigate("/dashboard");
    },
    onError: (err: any) => {
      setServerError(err.response?.data?.error ?? "Submission failed. Please try again.");
    },
  });

  const canSubmit = verificationStatus === "PENDING" || verificationStatus === "REJECTED";

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-8">
          <Link to="/dashboard" className="hover:text-slate-300 transition-colors">Dashboard</Link>
          <ChevronRight size={14} />
          <span className="text-slate-300">Identity Verification</span>
        </nav>

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Shield size={22} className="text-accent" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Student Identity Verification</h1>
            <p className="text-sm text-slate-400 mt-0.5">Required before participating in any campaign</p>
          </div>
        </div>

        {/* Current status */}
        <div className={`flex items-start gap-3 p-4 rounded-2xl border mb-6 ${info.bg}`}>
          <StatusIcon size={18} className={`${info.color} shrink-0 mt-0.5`} />
          <div>
            <div className={`text-sm font-semibold ${info.color}`}>{info.title}</div>
            <p className="text-sm text-slate-400 mt-1">{info.desc}</p>
            {reviewNote && (
              <div className="mt-2 text-xs text-slate-500 bg-navy-900/60 px-3 py-2 rounded-lg border border-surface-border">
                <strong className="text-slate-400">Review note:</strong> {reviewNote}
              </div>
            )}
          </div>
        </div>

        {/* What is verified */}
        <Card className="mb-6">
          <CardBody>
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <FileText size={15} className="text-accent" /> What We Verify
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              {[
                "You are currently enrolled at the university you registered with",
                "Your student ID matches official university records",
                "You are eligible to participate under the campaign rules",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-4 p-3 rounded-xl bg-navy-900 border border-surface-border">
              <p className="text-xs text-slate-500 leading-relaxed">
                <strong className="text-slate-400">Important:</strong> Submitting your information does not automatically verify your status. Each submission is reviewed by our team. Providing false information results in permanent disqualification.
              </p>
            </div>
          </CardBody>
        </Card>

        {/* Submission form */}
        {canSubmit && (
          <Card>
            <CardBody className="space-y-5">
              <h3 className="text-sm font-semibold text-white">Submit Verification</h3>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">
                  Document URL <span className="text-slate-600 font-normal">(optional)</span>
                </label>
                <input
                  type="url"
                  value={documentUrl}
                  onChange={(e) => setDocumentUrl(e.target.value)}
                  placeholder="https://drive.google.com/... or leave blank"
                  className="w-full bg-surface-raised border border-surface-border rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
                />
                <p className="text-xs text-slate-500">
                  Upload a scan or photo of your valid student ID to a cloud service and paste the link here. Leave blank if you will bring physical documents.
                </p>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-xl bg-violet-900/20 border border-violet-800/30">
                <Upload size={14} className="text-violet-400 shrink-0" />
                <p className="text-xs text-violet-300">
                  Full document upload directly to this platform will be enabled in a future update.
                </p>
              </div>

              {serverError && (
                <div className="p-3 rounded-xl bg-red-900/20 border border-red-800/40 text-sm text-red-400">
                  {serverError}
                </div>
              )}

              <Button
                fullWidth
                loading={submit.isPending}
                onClick={() => submit.mutate()}
              >
                Submit for Review
              </Button>
            </CardBody>
          </Card>
        )}

        {verificationStatus === "APPROVED" && (
          <div className="text-center pt-4">
            <Link to="/dashboard"><Button variant="secondary">Back to Dashboard</Button></Link>
          </div>
        )}
      </div>
    </div>
  );
}
