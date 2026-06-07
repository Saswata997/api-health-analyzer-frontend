"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill } from "@/components/health/status-pill";
import { Button } from "@/components/ui/button";
import { fetchRecentChecks } from "@/lib/health-data";
import type { HealthCheckSummary } from "@/types/health";

export function RecentChecks() {
  const [checks, setChecks] = useState<HealthCheckSummary[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadChecks = useCallback(async () => {
    setError("");
    setIsLoading(true);

    try {
      setChecks(await fetchRecentChecks());
    } catch {
      setError("Could not load recent checks from the API.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChecks();
  }, [loadChecks]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>Recent Checks</CardTitle>
        <Button variant="secondary" size="sm" onClick={loadChecks} disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          )}
          Refresh
        </Button>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        {error ? <p className="border-b border-line px-5 py-3 text-sm font-medium text-danger">{error}</p> : null}

        {isLoading ? (
          <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading checks
          </div>
        ) : null}

        {!isLoading && !checks.length ? (
          <div className="grid min-h-40 place-items-center px-5 text-center text-sm text-muted">
            No health checks found for the configured demo user.
          </div>
        ) : null}

        {!isLoading && checks.length ? (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Endpoint</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Code</th>
                <th className="px-5 py-3 font-medium">Latency</th>
                <th className="px-5 py-3 font-medium">Checked</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {checks.map((check) => (
                <tr key={check.id}>
                  <td className="max-w-[360px] truncate px-5 py-4 font-medium text-ink">
                    {check.endpointName ?? check.endpointUrl ?? "Unknown endpoint"}
                  </td>
                  <td className="px-5 py-4">
                    <StatusPill status={check.status} />
                  </td>
                  <td className="px-5 py-4 text-muted">{check.statusCode ?? "-"}</td>
                  <td className="px-5 py-4 text-muted">
                    {check.responseTimeMs === undefined ? "-" : `${check.responseTimeMs} ms`}
                  </td>
                  <td className="px-5 py-4 text-muted">{new Date(check.checkedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </CardContent>
    </Card>
  );
}
