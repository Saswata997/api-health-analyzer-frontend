import { env } from "@/lib/env";

type ApiRequestOptions = RequestInit & {
  token?: string;
};

type ApiErrorResponse = {
  error?: {
    message?: string;
    code?: string;
  };
  message?: string;
};

export async function apiRequest<TResponse>(path: string, options: ApiRequestOptions = {}): Promise<TResponse> {
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(options.token ? { authorization: `Bearer ${options.token}` } : {}),
      ...options.headers
    }
  });

  if (!response.ok) {
    let errorMessage = `API request failed with status ${response.status}`;
    
    try {
      const errorData = (await response.json()) as ApiErrorResponse;
      errorMessage = errorData.error?.message || errorData.message || errorMessage;
    } catch {
      // If response is not JSON, use default error message
    }
    
    throw new Error(errorMessage);
  }

  return response.json() as Promise<TResponse>;
}
