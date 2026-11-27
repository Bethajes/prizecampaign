import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Who can participate?",
    a: "Any currently enrolled student at a participating Ethiopian university. You must have a valid student ID and be able to complete the identity verification process.",
  },
  {
    q: "Is this platform officially authorized?",
    a: "The platform is currently in demonstration mode. No real entries, payments, or prizes are active. All required legal and institutional authorizations must be obtained and published before any campaign goes live.",
  },
  {
    q: "How is the winner selected?",
    a: "The draw will follow an officially approved and transparent process. The procedure, date, and independent verification will all be published in advance. No live random selection will be activated until authorized.",
  },
  {
    q: "What is required to verify my student identity?",
    a: "Identity verification is a separate process from registration. You will be guided through the required steps after creating your account. Submitting information does not automatically verify your status.",
  },
  {
    q: "Can I enter multiple times?",
    a: "No. Each student is limited to one participation per campaign. The system enforces this technically, and violations result in disqualification.",
  },
  {
    q: "How will I know if I win?",
    a: "Results will be announced on this platform and through official channels. The winner's name will only be published with their explicit consent.",
  },
  {
    q: "What happens to my data?",
    a: "Your data is stored securely and used only for campaign and verification purposes. See our Privacy Policy for full details.",
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-surface-border rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-surface-raised/50 transition-colors"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="text-sm font-medium text-white">{q}</span>
        <ChevronDown
          size={16}
          className={cn("text-slate-500 shrink-0 transition-transform duration-200", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="px-5 pb-5 pt-1">
          <p className="text-sm text-slate-400 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

export function FAQSection() {
  return (
    <section id="faq" className="py-24 px-4 sm:px-6 lg:px-8 bg-navy-900/50">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <Badge variant="default" className="mb-4">FAQ</Badge>
          <h2 className="text-display font-bold text-white mb-4">Frequently Asked Questions</h2>
          <p className="text-slate-400">
            Have a question not listed here? Contact us at{" "}
            <a href="mailto:info@prizecampaign.et" className="text-accent hover:underline">
              info@prizecampaign.et
            </a>
          </p>
        </div>
        <div className="flex flex-col gap-3">
          {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
        </div>
      </div>
    </section>
  );
}
