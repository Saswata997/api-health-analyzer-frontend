export type HealthCheckStatus = "queued" | "running" | "passed" | "failed" | "partial";

export type HealthCheckSummary = {
  id: string;
  endpointId: string;
  endpointName?: string;
  endpointUrl?: string;
  status: HealthCheckStatus;
  statusCode?: number;
  responseTimeMs?: number;
  checkedAt: string;
};

export type HeaderFinding = {
  headerName: string;
  present: boolean;
  value?: string;
  severity: "info" | "low" | "medium" | "high";
  recommendation?: string;
};

export type HealthCheckDetail = HealthCheckSummary & {
  dns?: {
    hostname: string;
    resolvedIps: string[];
    lookupTimeMs: number;
    error?: string;
  };
  ssl?: {
    valid: boolean;
    issuer?: string;
    subject?: string;
    validFrom?: string;
    validTo?: string;
    daysRemaining?: number;
    protocol?: string;
    error?: string;
  };
  securityHeaders: HeaderFinding[];
  cacheHeaders: HeaderFinding[];
  compression?: {
    enabled: boolean;
    algorithm?: string;
    contentEncoding?: string;
  };
  rateLimiting?: {
    detected: boolean;
    limit?: number;
    remaining?: number;
    resetAt?: string;
    sourceHeaders: Record<string, string>;
  };
  errorMessage?: string;
};

export type AnalysisResponse = {
  meta: {
    url: string;
    analyzedAt: string;
  };
  healthScore: {
    score: number;
    grade: "A" | "B" | "C" | "D" | "F";
  };
  latency: {
    min: number;
    max: number;
    avg: number;
  };
  status: {
    statusCode: number;
    category: string;
    success: boolean;
  };
  dns: {
    ipAddress: string;
    ipVersion: 4 | 6;
    dnsLookupTime: number;
  };
  ssl: {
    issuer: string;
    expiryDate: string;
    daysRemaining: number;
    tlsVersion: string;
  } | null;
  security: {
    score: number;
    missingHeaders: string[];
    recommendations: string[];
  };
  cache: {
    cacheScore: number;
    recommendations: string[];
  };
  compression: {
    enabled: boolean;
    type: "gzip" | "br" | "deflate" | null;
  };
  rateLimiting: {
    detected: boolean;
    limit?: number;
    remaining?: number;
  };
  redirects: {
    redirectCount: number;
    redirectChain: string[];
  };
};
