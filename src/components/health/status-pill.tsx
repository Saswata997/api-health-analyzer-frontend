import { Badge } from "@/components/ui/badge";
import type { HealthCheckStatus } from "@/types/health";

type StatusPillProps = {
  status: HealthCheckStatus;
};

const statusTone = {
  queued: "neutral",
  running: "warning",
  passed: "success",
  failed: "danger",
  partial: "warning"
} as const;

export function StatusPill({ status }: StatusPillProps) {
  return <Badge tone={statusTone[status]}>{status}</Badge>;
}
