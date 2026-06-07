"use client";

import { Activity, Clock, Loader2, RefreshCw, ShieldCheck, Wifi } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardCharts } from "@/components/health/dashboard-charts";
import { StatCard } from "@/components/health/stat-card";
import { Button } from "@/components/ui/button";
import { fetchEndpointsWithLatestChecks, fetchRecentChecks } from "@/lib/health-data";
import type { EndpointWithLatestCheck } from "@/types/endpoint";
import type { HealthCheckDetail, HealthCheckStatus, HealthCheckSummary } from "@/types/health";

export default function DashboardPage() {
  const [endpoints, setEndpoints] = useState<EndpointWithLatestCheck[]>([]);
  const [recentChecks, setRecentChecks] = useState<HealthCheckSummary[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setError("");
    setIsLoading(true);

    try {
      const [endpointRows, checks] = await Promise.all([fetchEndpointsWithLatestChecks(), fetchRecentChecks(30)]);
      setEndpoints(endpointRows);
      setRecentChecks(checks);
    } catch {
      setError("Could not load dashboard data from the API.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const latestChecks = useMemo(
    () => endpoints.map((endpoint) => endpoint.latestCheck).filter((check): check is HealthCheckDetail => Boolean(check)),
    [endpoints]
  );

  const averageLatency = useMemo(() => {
    const latencyValues = recentChecks
      .map((check) => check.responseTimeMs)
      .filter((value): value is number => typeof value === "number");

    if (!latencyValues.length) {
      return undefined;
    }

    return Math.round(latencyValues.reduce((total, value) => total + value, 0) / latencyValues.length);
  }, [recentChecks]);

  const latestPassedCount = latestChecks.filter((check) => check.status === "passed").length;
  const issueCount = recentChecks.filter((check) => check.status === "failed" || check.status === "partial").length;

  const cards = [
    {
      label: "Endpoints",
      value: `${endpoints.length}`,
      trend: `${latestChecks.length} checked`,
      icon: Activity
    },
    {
      label: "Passing latest",
      value: `${latestPassedCount}`,
      trend: `${latestChecks.length - latestPassedCount} need attention`,
      icon: ShieldCheck
    },
    {
      label: "Average latency",
      value: averageLatency === undefined ? "-" : `${averageLatency} ms`,
      trend: `${recentChecks.length} recent checks`,
      icon: Clock
    },
    {
      label: "Recent issues",
      value: `${issueCount}`,
      trend: "Failed or partial checks",
      icon: Wifi
    },
    {
      label: "Total checks",
      value: `${recentChecks.length}`,
      trend: "Loaded from history",
      icon: RefreshCw
    }
  ];

  const latencyData = recentChecks
    .filter((check) => typeof check.responseTimeMs === "number")
    .slice(0, 10)
    .reverse()
    .map((check) => ({
      label: new Date(check.checkedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      value: check.responseTimeMs ?? 0
    }));

  const statusData = countByStatus(recentChecks);
  const statusCodeData = countByStatusCodeBucket(recentChecks);

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-muted">Overview</p>
        <Button variant="secondary" size="sm" onClick={loadDashboard} disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          )}
          Refresh
        </Button>
      </div>

      {error ? <p className="rounded-md border border-line bg-white px-4 py-3 text-sm font-medium text-danger">{error}</p> : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {cards.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <DashboardCharts latencyData={latencyData} statusData={statusData} statusCodeData={statusCodeData} />
    </div>
  );
}

const countByStatus = (checks: HealthCheckSummary[]) => {
  const counts = new Map<HealthCheckStatus, number>();

  for (const check of checks) {
    counts.set(check.status, (counts.get(check.status) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([label, count]) => ({ label, count }));
};

const countByStatusCodeBucket = (checks: HealthCheckSummary[]) => {
  const buckets = new Map<string, number>();

  for (const check of checks) {
    if (!check.statusCode) {
      continue;
    }

    const bucket = `${Math.floor(check.statusCode / 100)}xx`;
    buckets.set(bucket, (buckets.get(bucket) ?? 0) + 1);
  }

  return Array.from(buckets.entries()).map(([label, count]) => ({ label, count }));
};
