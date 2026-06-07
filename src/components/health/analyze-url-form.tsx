"use client";

import { Loader2, Play, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/api-client";
import type { AnalysisResponse } from "@/types/health";

const isValidHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export function AnalyzeUrlForm() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedUrl = url.trim();

    if (!isValidHttpUrl(trimmedUrl)) {
      setError("Enter a valid HTTP or HTTPS URL.");
      setAnalysis(null);
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const result = await apiRequest<AnalysisResponse>("/analyze", {
        method: "POST",
        body: JSON.stringify({ url: trimmedUrl })
      });

      setAnalysis(result);
    } catch {
      setError("Analysis failed. Check the URL and try again.");
      setAnalysis(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-screen w-full max-w-5xl content-center gap-6 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>API Health Analyzer</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-[1fr_auto]" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <Label htmlFor="url">Endpoint URL</Label>
              <Input
                id="url"
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://api.example.com/health"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "url-error" : undefined}
                disabled={isLoading}
              />
              {error ? (
                <p id="url-error" className="text-sm font-medium text-danger">
                  {error}
                </p>
              ) : null}
            </div>

            <Button type="submit" className="self-end" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              {isLoading ? "Analyzing" : "Analyze"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {analysis ? (
        <section className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted">Health score</p>
                <p className="mt-2 text-3xl font-semibold text-ink">{analysis.healthScore.score}</p>
                <p className="mt-1 text-xs text-muted">Grade {analysis.healthScore.grade}</p>
              </div>
              <ShieldCheck className="h-8 w-8 text-success" aria-hidden="true" />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-sm font-medium text-muted">Status code</p>
              <p className="mt-2 text-3xl font-semibold text-ink">{analysis.status.statusCode}</p>
              <p className="mt-1 text-xs text-muted">{analysis.status.category}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-sm font-medium text-muted">Response time</p>
              <p className="mt-2 text-3xl font-semibold text-ink">{analysis.latency.avg} ms</p>
              <p className="mt-1 text-xs text-muted">
                {analysis.latency.min} ms min / {analysis.latency.max} ms max
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-sm font-medium text-muted">Redirects</p>
              <p className="mt-2 text-3xl font-semibold text-ink">{analysis.redirects.redirectCount}</p>
              <p className="mt-1 text-xs text-muted">
                {analysis.redirects.redirectCount === 0 ? "No redirects" : "Redirect chain detected"}
              </p>
            </CardContent>
          </Card>
        </section>
      ) : null}

      {analysis?.redirects.redirectChain.length ? (
        <Card>
          <CardHeader>
            <CardTitle>Redirect Chain</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="grid gap-2 text-sm text-muted">
              {analysis.redirects.redirectChain.map((redirectUrl, index) => (
                <li key={`${redirectUrl}-${index}`} className="break-all rounded-md border border-line bg-surface px-3 py-2">
                  {redirectUrl}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
