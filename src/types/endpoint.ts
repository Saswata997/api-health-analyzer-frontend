import type { HealthCheckDetail, HealthCheckStatus } from "@/types/health";

export type HttpMethod = "GET" | "HEAD" | "POST" | "PUT" | "PATCH" | "DELETE";

export type Endpoint = {
  id: string;
  userId: string;
  name?: string;
  url: string;
  method: HttpMethod;
  headers?: Record<string, string>;
  timeoutMs: number;
  followRedirects: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type EndpointSummary = {
  id: string;
  name?: string;
  url: string;
  method: HttpMethod;
  latestStatus?: HealthCheckStatus;
  lastCheckedAt?: string;
};

export type EndpointWithLatestCheck = Endpoint & {
  latestCheck?: HealthCheckDetail;
};

export type CreateEndpointRequest = {
  userId: string;
  name?: string;
  url: string;
  method: HttpMethod;
  timeoutMs?: number;
  followRedirects?: boolean;
};
