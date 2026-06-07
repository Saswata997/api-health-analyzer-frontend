"use client";

import { Loader2, Play, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill } from "@/components/health/status-pill";
import { fetchEndpointsWithLatestChecks, runEndpointCheck } from "@/lib/health-data";
import type { EndpointWithLatestCheck } from "@/types/endpoint";

type EndpointTableProps = {
  refreshKey?: number;
};

export function EndpointTable({ refreshKey = 0 }: EndpointTableProps) {
  const [endpoints, setEndpoints] = useState<EndpointWithLatestCheck[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [runningEndpointId, setRunningEndpointId] = useState<string | null>(null);

  const loadEndpoints = useCallback(async () => {
    setError("");
    setIsLoading(true);

    try {
      setEndpoints(await fetchEndpointsWithLatestChecks());
    } catch {
      setError("Could not load endpoints from the API.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEndpoints();
  }, [loadEndpoints, refreshKey]);

  const handleRunCheck = async (endpointId: string) => {
    setRunningEndpointId(endpointId);
    setError("");

    try {
      await runEndpointCheck(endpointId);
      await loadEndpoints();
    } catch {
      setError("Could not run the selected endpoint check.");
    } finally {
      setRunningEndpointId(null);
    }
  };

  const handleRunAll = async () => {
    setRunningEndpointId("all");
    setError("");

    try {
      await Promise.all(endpoints.map((endpoint) => runEndpointCheck(endpoint.id)));
      await loadEndpoints();
    } catch {
      setError("One or more endpoint checks could not be completed.");
    } finally {
      setRunningEndpointId(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>Endpoints</CardTitle>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={loadEndpoints} disabled={isLoading || Boolean(runningEndpointId)}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
          <Button size="sm" onClick={handleRunAll} disabled={!endpoints.length || isLoading || Boolean(runningEndpointId)}>
            {runningEndpointId === "all" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            Run All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        {error ? <p className="border-b border-line px-5 py-3 text-sm font-medium text-danger">{error}</p> : null}

        {isLoading ? (
          <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading endpoints
          </div>
        ) : null}

        {!isLoading && !endpoints.length ? (
          <div className="grid min-h-40 place-items-center px-5 text-center text-sm text-muted">
            No endpoints found for the configured demo user.
          </div>
        ) : null}

        {!isLoading && endpoints.length ? (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">URL</th>
                <th className="px-5 py-3 font-medium">Method</th>
                <th className="px-5 py-3 font-medium">Latest</th>
                <th className="px-5 py-3 font-medium">Last checked</th>
                <th className="w-28 px-5 py-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {endpoints.map((endpoint) => (
                <tr key={endpoint.id}>
                  <td className="px-5 py-4 font-medium text-ink">{endpoint.name ?? "Untitled endpoint"}</td>
                  <td className="max-w-[360px] truncate px-5 py-4 text-muted">{endpoint.url}</td>
                  <td className="px-5 py-4 text-muted">{endpoint.method}</td>
                  <td className="px-5 py-4">
                    {endpoint.latestCheck ? <StatusPill status={endpoint.latestCheck.status} /> : "Not checked"}
                  </td>
                  <td className="px-5 py-4 text-muted">
                    {endpoint.latestCheck ? new Date(endpoint.latestCheck.checkedAt).toLocaleString() : "-"}
                  </td>
                  <td className="px-5 py-4">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Run check for ${endpoint.name ?? endpoint.url}`}
                      onClick={() => handleRunCheck(endpoint.id)}
                      disabled={Boolean(runningEndpointId)}
                    >
                      {runningEndpointId === endpoint.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </CardContent>
    </Card>
  );
}
