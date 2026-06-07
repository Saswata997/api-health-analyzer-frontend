import { DatabaseZap, LockKeyhole, PackageCheck, ShieldAlert, TimerReset, Wifi } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const analyzers = [
  { label: "Response time", status: "Ready", icon: TimerReset },
  { label: "Status code", status: "Ready", icon: Wifi },
  { label: "DNS lookup", status: "Ready", icon: DatabaseZap },
  { label: "SSL certificate", status: "Ready", icon: LockKeyhole },
  { label: "Security headers", status: "Ready", icon: ShieldAlert },
  { label: "Compression", status: "Ready", icon: PackageCheck }
];

export function AnalyzerGrid() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Analyzer Coverage</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {analyzers.map((item) => (
          <div key={item.label} className="flex min-h-20 items-center gap-3 rounded-md border border-line p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface text-accent">
              <item.icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{item.label}</p>
              <Badge tone="success" className="mt-2">
                {item.status}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
