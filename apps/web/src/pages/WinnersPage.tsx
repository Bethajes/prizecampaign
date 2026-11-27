import { Trophy, Shield } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";

export default function WinnersPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-900/30 border border-amber-800/40 flex items-center justify-center mx-auto mb-6">
          <Trophy size={28} className="text-amber-400" />
        </div>
        <Badge variant="default" className="mb-4">Official Results</Badge>
        <h1 className="text-display font-bold text-white mb-4">Winner Announcements</h1>
        <p className="text-slate-400 mb-10 max-w-lg mx-auto">
          Official campaign results will be published here following the authorized draw process. No results are available during the demonstration period.
        </p>

        <Card className="max-w-sm mx-auto">
          <CardBody className="text-center py-10">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Shield size={16} className="text-violet-400" />
              <span className="text-sm font-medium text-violet-300">Demonstration Mode</span>
            </div>
            <p className="text-sm text-slate-500">
              Campaign results will be published here with full verification details once the official draw has been conducted and authorized.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
