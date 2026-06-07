import { apiRequest } from "@/lib/api-client";
import { env } from "@/lib/env";
import type { CreateEndpointRequest, Endpoint, EndpointWithLatestCheck } from "@/types/endpoint";
import type { HealthCheckDetail, HealthCheckSummary } from "@/types/health";

type ApiData<T> = {
  data: T;
};

export async function fetchEndpoints(): Promise<Endpoint[]> {
  const response = await apiRequest<ApiData<Endpoint[]>>(
    `/endpoints?userId=${encodeURIComponent(env.demoUserId)}`
  );

  return response.data;
}

export async function createEndpoint(input: Omit<CreateEndpointRequest, "userId">): Promise<Endpoint> {
  const response = await apiRequest<ApiData<Endpoint>>("/endpoints", {
    method: "POST",
    body: JSON.stringify({
      userId: env.demoUserId,
      ...input
    })
  });

  return response.data;
}

export async function fetchEndpointChecks(endpointId: string): Promise<HealthCheckDetail[]> {
  const response = await apiRequest<ApiData<HealthCheckDetail[]>>(`/endpoints/${endpointId}/checks`);

  return response.data;
}

export async function runEndpointCheck(endpointId: string): Promise<HealthCheckDetail> {
  const response = await apiRequest<ApiData<HealthCheckDetail>>(`/endpoints/${endpointId}/checks`, {
    method: "POST"
  });

  return response.data;
}

export async function fetchEndpointsWithLatestChecks(): Promise<EndpointWithLatestCheck[]> {
  const endpoints = await fetchEndpoints();
  const checksByEndpoint = await Promise.all(
    endpoints.map(async (endpoint) => {
      try {
        return await fetchEndpointChecks(endpoint.id);
      } catch {
        return [];
      }
    })
  );

  return endpoints.map((endpoint, index) => ({
    ...endpoint,
    latestCheck: checksByEndpoint[index]?.[0]
  }));
}

export async function fetchRecentChecks(limit = 20): Promise<HealthCheckSummary[]> {
  const endpoints = await fetchEndpoints();
  const checksByEndpoint = await Promise.all(
    endpoints.map(async (endpoint) => {
      try {
        const checks = await fetchEndpointChecks(endpoint.id);

        return checks.map((check) => ({
          ...check,
          endpointName: endpoint.name,
          endpointUrl: endpoint.url
        }));
      } catch {
        return [];
      }
    })
  );

  return checksByEndpoint
    .flat()
    .sort((left, right) => new Date(right.checkedAt).getTime() - new Date(left.checkedAt).getTime())
    .slice(0, limit);
}
