"use client";

import { Loader2, Play } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createEndpoint, runEndpointCheck } from "@/lib/health-data";
import type { HttpMethod } from "@/types/endpoint";

type EndpointFormProps = {
  onCreated?: () => void;
};

const isValidHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export function EndpointForm({ onCreated }: EndpointFormProps) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [timeoutMs, setTimeoutMs] = useState(15000);
  const [followRedirects, setFollowRedirects] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedUrl = url.trim();
    const trimmedName = name.trim();

    if (!isValidHttpUrl(trimmedUrl)) {
      setError("Enter a valid HTTP or HTTPS endpoint URL.");
      setSuccess("");
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const endpoint = await createEndpoint({
        name: trimmedName || undefined,
        url: trimmedUrl,
        method,
        timeoutMs,
        followRedirects
      });
      await runEndpointCheck(endpoint.id);

      setName("");
      setUrl("");
      setMethod("GET");
      setTimeoutMs(15000);
      setFollowRedirects(true);
      setSuccess("Endpoint saved and checked.");
      onCreated?.();
    } catch {
      setError("Could not save or check this endpoint.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Endpoint</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="endpoint-name">Name</Label>
            <Input
              id="endpoint-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Core health"
              disabled={isSaving}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="endpoint-url">Endpoint URL</Label>
            <Input
              id="endpoint-url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://api.example.com/health"
              aria-invalid={Boolean(error)}
              disabled={isSaving}
              required
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-[140px_1fr]">
            <div className="grid gap-2">
              <Label htmlFor="method">Method</Label>
              <select
                id="method"
                value={method}
                onChange={(event) => setMethod(event.target.value as HttpMethod)}
                className="h-10 rounded-md border border-line bg-white px-3 text-sm text-ink shadow-sm"
                disabled={isSaving}
              >
                <option>GET</option>
                <option>HEAD</option>
                <option>POST</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="timeout">Timeout</Label>
              <Input
                id="timeout"
                type="number"
                value={timeoutMs}
                onChange={(event) => setTimeoutMs(Number(event.target.value))}
                min={500}
                max={30000}
                disabled={isSaving}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={followRedirects}
              onChange={(event) => setFollowRedirects(event.target.checked)}
              disabled={isSaving}
            />
            Follow redirects
          </label>

          {error ? <p className="text-sm font-medium text-danger">{error}</p> : null}
          {success ? <p className="text-sm font-medium text-success">{success}</p> : null}

          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            {isSaving ? "Saving and checking" : "Save and Run Check"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
