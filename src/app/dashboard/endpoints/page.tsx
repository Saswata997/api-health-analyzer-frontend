"use client";

import { useState } from "react";
import { EndpointForm } from "@/components/health/endpoint-form";
import { EndpointTable } from "@/components/health/endpoint-table";

export default function EndpointsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="grid gap-6">
      <EndpointForm onCreated={() => setRefreshKey((key) => key + 1)} />
      <EndpointTable refreshKey={refreshKey} />
    </div>
  );
}
