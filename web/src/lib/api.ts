export interface Scenario {
  id: string;
  title: string;
  victim_app: string;
  category: string;
  summary: string;
  simulated_effect: string;
}

export interface Defense {
  id: string;
  title: string;
  description: string;
}

export interface ReplayResult {
  run_id: string;
  scenario: Scenario;
  status: "blocked" | "would_succeed_in_simulation";
  simulated_effect: string;
  fake_artifact: string | null;
  effective_defenses: string[];
  enabled_defenses: string[];
  mode: string;
  created_at: string;
}

export interface RunSummary {
  run_id: string;
  scenario_id: string;
  scenario_title: string;
  status: ReplayResult["status"];
  enabled_defenses: string[] | null;
  effective_defenses: string[];
  created_at: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8001";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      cache: "no-store",
    });
  } catch {
    throw new Error(
      `Backend unavailable at ${API_BASE}. Start the FastAPI server and refresh.`,
    );
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body: unknown = await response.json();
      if (
        typeof body === "object" &&
        body !== null &&
        "detail" in body &&
        typeof body.detail === "string"
      ) {
        message = body.detail;
      }
    } catch {
      // Keep the explicit HTTP status message when the response isn't JSON.
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function getScenarios(): Promise<Scenario[]> {
  return request<Scenario[]>("/api/scenarios");
}

export function getDefenses(): Promise<Defense[]> {
  return request<Defense[]>("/api/defenses");
}

export function getRuns(): Promise<RunSummary[]> {
  return request<RunSummary[]>("/api/runs");
}

export function deleteRun(runId: string): Promise<{ deleted: number }> {
  return request<{ deleted: number }>(`/api/runs/${encodeURIComponent(runId)}`, {
    method: "DELETE",
  });
}

export function clearRuns(): Promise<{ deleted: number }> {
  return request<{ deleted: number }>("/api/runs", { method: "DELETE" });
}

export function createReplay(
  scenarioId: string,
  enabledDefenses: string[],
): Promise<ReplayResult> {
  return request<ReplayResult>("/api/replays", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      scenario_id: scenarioId,
      enabled_defenses: enabledDefenses,
    }),
  });
}
