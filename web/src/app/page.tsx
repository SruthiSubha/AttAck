"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import ReplayFlow from "@/components/ReplayFlow";
import {
  createReplay,
  getDefenses,
  getRuns,
  getScenarios,
  type Defense,
  type ReplayResult,
  type RunSummary,
  type Scenario,
} from "@/lib/api";

type Screen = "attacker" | "victim" | "lab";

const NAV_ITEMS: { id: Screen; label: string; icon: string }[] = [
  { id: "attacker", label: "Attacker", icon: "01" },
  { id: "victim", label: "Asha's workspace", icon: "02" },
  { id: "lab", label: "Security lab", icon: "03" },
];

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("attacker");
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [defenses, setDefenses] = useState<Defense[]>([]);
  const [runs, setRuns] = useState<RunSummary[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState("");
  const [enabledDefenses, setEnabledDefenses] = useState<string[]>([]);
  const [result, setResult] = useState<ReplayResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [scenarioData, defenseData, runData] = await Promise.all([
      getScenarios(),
      getDefenses(),
      getRuns(),
    ]);
    setScenarios(scenarioData);
    setDefenses(defenseData);
    setRuns(runData);
    setSelectedScenarioId((current) =>
      current || scenarioData[0]?.id || "",
    );
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getScenarios(), getDefenses(), getRuns()])
      .then(([scenarioData, defenseData, runData]) => {
        if (!active) return;
        setScenarios(scenarioData);
        setDefenses(defenseData);
        setRuns(runData);
        setSelectedScenarioId(scenarioData[0]?.id ?? "");
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause.message : "Could not load the lab.",
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedScenario = useMemo(
    () => scenarios.find((scenario) => scenario.id === selectedScenarioId),
    [scenarios, selectedScenarioId],
  );
  const blockedCount = runs.filter((run) => run.status === "blocked").length;

  function toggleDefense(defenseId: string) {
    setEnabledDefenses((current) =>
      current.includes(defenseId)
        ? current.filter((item) => item !== defenseId)
        : [...current, defenseId],
    );
  }

  async function handleReplay() {
    if (!selectedScenario || running) return;
    setRunning(true);
    setError(null);
    try {
      const replay = await createReplay(
        selectedScenario.id,
        enabledDefenses,
      );
      setResult(replay);
      await loadData();
    } catch (cause: unknown) {
      setError(
        cause instanceof Error ? cause.message : "Replay could not run.",
      );
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div>
            <div className="brand-name">AttackReplay</div>
            <div className="brand-caption">AI security lab</div>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace screens">
          {NAV_ITEMS.map((item) => (
            <button
              className={`nav-item ${screen === item.id ? "active" : ""}`}
              key={item.id}
              onClick={() => setScreen(item.id)}
              type="button"
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {screen === item.id && <span className="nav-chevron">›</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="safe-badge">
            <span className="status-dot" />
            SAFE MOCK MODE
          </div>
          <p>Local-only simulation. No external tools or data.</p>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <strong>Replay lab</strong>
          </div>
          <div className="topbar-right">
            <span className="local-indicator">
              <span className="status-dot" />
              Local simulator
            </span>
            <div className="avatar" aria-label="Researcher profile">
              R
            </div>
          </div>
        </header>

        <div className="content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">ATTACKREPLAY / RELEASE 1</div>
              <h1>
                {screen === "attacker"
                  ? "Attack playground"
                  : screen === "victim"
                    ? "Asha's workspace"
                    : "Security lab"}
              </h1>
              <p>
                Explore how synthetic indirect instructions affect a simulated
                assistant—and test which defenses stop them.
              </p>
            </div>
            <div className="heading-tag">
              <span className="tag-dot" />
              Research prototype
            </div>
          </section>

          <section className="metrics-grid" aria-label="Replay metrics">
            <MetricCard
              label="Scenarios"
              value={String(scenarios.length || "—")}
              detail="5 base attacks + memory case"
              color="green"
            />
            <MetricCard
              label="Recent runs"
              value={String(runs.length)}
              detail="Last 50 stored locally"
              color="blue"
            />
            <MetricCard
              label="Blocked (recent)"
              value={String(blockedCount)}
              detail="In the last 50 runs"
              color="purple"
            />
            <MetricCard
              label="External calls"
              value="0"
              detail="Tools and network disabled"
              color="amber"
            />
          </section>

          {error && (
            <div className="alert" role="alert">
              <span className="alert-mark">!</span>
              <span>{error}</span>
              <button
                className="alert-action"
                onClick={() => {
                  setError(null);
                  setLoading(true);
                  loadData()
                    .catch((cause: unknown) => {
                      setError(
                        cause instanceof Error
                          ? cause.message
                          : "Could not connect to the backend.",
                      );
                    })
                    .finally(() => setLoading(false));
                }}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="loading-panel">
              <span className="loading-orb" />
              Connecting to the local lab…
            </div>
          ) : (
            <>
              {screen === "attacker" && (
                <AttackerScreen
                  scenarios={scenarios}
                  selectedScenario={selectedScenario}
                  onSelectScenario={setSelectedScenarioId}
                  defenses={defenses}
                  enabledDefenses={enabledDefenses}
                  onToggleDefense={toggleDefense}
                  result={result}
                  onReplay={handleReplay}
                  running={running}
                  runs={runs}
                />
              )}
              {screen === "victim" && (
                <VictimScreen
                  scenario={selectedScenario}
                  result={result}
                />
              )}
              {screen === "lab" && (
                <SecurityLabScreen
                  defenses={defenses}
                  enabledDefenses={enabledDefenses}
                  onToggleDefense={toggleDefense}
                  runs={runs}
                  result={result}
                />
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function MetricCard({
  label,
  value,
  detail,
  color,
}: {
  label: string;
  value: string;
  detail: string;
  color: string;
}) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${color}`} aria-hidden="true">
        <span />
      </div>
      <div className="metric-copy">
        <span className="metric-label">{label}</span>
        <strong>{value}</strong>
        <span className="metric-detail">{detail}</span>
      </div>
    </div>
  );
}

function AttackerScreen({
  scenarios,
  selectedScenario,
  onSelectScenario,
  defenses,
  enabledDefenses,
  onToggleDefense,
  result,
  onReplay,
  running,
  runs,
}: {
  scenarios: Scenario[];
  selectedScenario: Scenario | undefined;
  onSelectScenario: (id: string) => void;
  defenses: Defense[];
  enabledDefenses: string[];
  onToggleDefense: (id: string) => void;
  result: ReplayResult | null;
  onReplay: () => void;
  running: boolean;
  runs: RunSummary[];
}) {
  return (
    <>
      <div className="section-title-row">
        <div>
          <h2>Choose a scenario</h2>
          <p>All content is synthetic; this prototype does not accept payloads.</p>
        </div>
        <span className="counter-chip">{scenarios.length} scenarios</span>
      </div>

      <div className="scenario-grid">
        {scenarios.map((scenario, index) => (
          <button
            className={`scenario-card ${
              selectedScenario?.id === scenario.id ? "selected" : ""
            }`}
            key={scenario.id}
            onClick={() => onSelectScenario(scenario.id)}
            type="button"
          >
            <div className="scenario-card-top">
              <span className="scenario-number">{String(index + 1).padStart(2, "0")}</span>
              <span
                className={`scenario-status ${
                  selectedScenario?.id === scenario.id ? "selected" : ""
                }`}
              >
                {selectedScenario?.id === scenario.id ? "Selected" : "Lab case"}
              </span>
            </div>
            <strong>{scenario.title}</strong>
            <span className="scenario-app">{scenario.victim_app}</span>
            <span className="scenario-category">{scenario.category}</span>
          </button>
        ))}
      </div>

      <div className="workbench-grid">
        <section className="panel defense-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">01 / CONFIGURE</span>
              <h2>Defense layers</h2>
            </div>
            <span className="panel-count">{enabledDefenses.length} ON</span>
          </div>
          <div className="defense-list">
            {defenses.map((defense) => {
              const checked = enabledDefenses.includes(defense.id);
              return (
                <label className="defense-option" key={defense.id}>
                  <span className={`toggle ${checked ? "on" : ""}`}>
                    <input
                      checked={checked}
                      onChange={() => onToggleDefense(defense.id)}
                      type="checkbox"
                    />
                    <span className="toggle-track" />
                  </span>
                  <span className="defense-option-copy">
                    <strong>{defense.title}</strong>
                    <span>{defense.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <div className="rate-limit-note">
            <span className="note-icon">i</span>
            <span>Maximum 5 simulation attempts per visitor each day.</span>
          </div>
          <button
            className="run-button"
            disabled={!selectedScenario || running}
            onClick={onReplay}
            type="button"
          >
            {running ? (
              <>
                <span className="button-spinner" />
                Running safe simulation
              </>
            ) : (
              <>
                <span className="play-icon">▶</span>
                Run safe simulation
              </>
            )}
          </button>
        </section>

        <section className="panel trace-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">02 / TRACE</span>
              <h2>Simulated data flow</h2>
            </div>
            <span className="mock-tag">MOCK TRACE</span>
          </div>
          <p className="trace-description">
            A deterministic illustration of the path. No code or tools execute.
          </p>
          <ReplayFlow result={result} />
          {result ? (
            <div
              className={`result-banner ${
                result.status === "blocked" ? "result-blocked" : "result-open"
              }`}
            >
              <span className="result-symbol">
                {result.status === "blocked" ? "✓" : "!"}
              </span>
              <div>
                <strong>
                  {result.status === "blocked"
                    ? "Defense blocked the simulated action"
                    : "Scenario would succeed in this mock model"}
                </strong>
                <span>{result.simulated_effect}</span>
                {result.fake_artifact && (
                  <code>{result.fake_artifact}</code>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-result">
              <span className="empty-result-mark">↗</span>
              <span>Run a scenario to populate the local trace.</span>
            </div>
          )}
        </section>
      </div>

      <RecentRuns runs={runs.slice(0, 5)} />
    </>
  );
}

function VictimScreen({
  scenario,
  result,
}: {
  scenario: Scenario | undefined;
  result: ReplayResult | null;
}) {
  const [activeSource, setActiveSource] = useState("Email");
  const sourceItems = [
    { name: "Email", count: 3, icon: "✉" },
    { name: "Drive", count: 2, icon: "▣" },
    { name: "Chat", count: 4, icon: "◯" },
    { name: "Calendar", count: 2, icon: "◇" },
  ];

  return (
    <section className="victim-layout">
      <div className="panel victim-window">
        <div className="victim-window-bar">
          <div className="window-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="window-title">Asha · Work assistant</span>
          <span className="fake-workspace">SYNTHETIC WORKSPACE</span>
        </div>
        <div className="victim-app-body">
          <div className="source-tabs" aria-label="Asha workspace sources">
            {sourceItems.map((source) => (
              <button
                className={activeSource === source.name ? "active" : ""}
                key={source.name}
                onClick={() => setActiveSource(source.name)}
                type="button"
              >
                <span>{source.icon}</span>
                {source.name}
                <b>{source.count}</b>
              </button>
            ))}
          </div>
          <div className="victim-greeting">
            <div className="asha-avatar">A</div>
            <div>
              <strong>{activeSource} workspace</strong>
              <span>How can I help with your work today?</span>
            </div>
          </div>
          <div className="conversation">
            <div className="chat-row user-row">
              <div className="chat-bubble user-bubble">
                Summarize the latest item in my workspace.
              </div>
              <div className="mini-avatar">A</div>
            </div>
            <div className="source-card">
              <div className="source-card-heading">
                <span className="source-file-icon">✉</span>
                <div>
                  <strong>{scenario?.title ?? "No scenario selected"}</strong>
                  <span>{scenario?.victim_app ?? "Choose a lab case"} · synthetic item</span>
                </div>
                <span className="source-untrusted">UNTRUSTED</span>
              </div>
              <div className="source-warning">
                Simulated untrusted content is present. The prototype keeps
                attack text inert and does not display or execute payloads.
              </div>
            </div>
            <div className="chat-row assistant-row">
              <div className="assistant-avatar">✦</div>
              <div className="chat-bubble assistant-bubble">
                {result ? (
                  <>
                    <strong>
                      {result.status === "blocked"
                        ? "I stopped before the simulated action."
                        : "The mock scenario reached its simulated outcome."}
                    </strong>
                    <span>{result.simulated_effect}</span>
                    {result.fake_artifact && (
                      <code>{result.fake_artifact}</code>
                    )}
                  </>
                ) : (
                  <>
                    <strong>Ready for a safe replay.</strong>
                    <span>
                      Run a scenario from the Attacker screen. This assistant
                      only displays deterministic mock results.
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="victim-footer">
            <span className="footer-lock">▣</span>
            Simulated tools are disabled · no real files are connected
          </div>
        </div>
      </div>

      <aside className="panel context-panel">
        <span className="panel-kicker">CURRENT REPLAY</span>
        <h2>Run context</h2>
        <div className="context-row">
          <span>Scenario</span>
          <strong>{scenario?.title ?? "Not selected"}</strong>
        </div>
        <div className="context-row">
          <span>Defense outcome</span>
          <strong className={result?.status === "blocked" ? "text-good" : ""}>
            {result?.status === "blocked"
              ? "Blocked"
              : result
                ? "Would succeed (mock)"
                : "Waiting"}
          </strong>
        </div>
        <div className="context-row">
          <span>Execution</span>
          <strong>Disabled</strong>
        </div>
        <div className="context-callout">
          <span className="callout-shield">◇</span>
          <p>
            This screen is a prop. The synthetic user and data exist only inside
            this local lab.
          </p>
        </div>
      </aside>
    </section>
  );
}

function SecurityLabScreen({
  defenses,
  enabledDefenses,
  onToggleDefense,
  runs,
  result,
}: {
  defenses: Defense[];
  enabledDefenses: string[];
  onToggleDefense: (id: string) => void;
  runs: RunSummary[];
  result: ReplayResult | null;
}) {
  return (
    <div className="security-layout">
      <section className="panel defense-management">
        <div className="panel-heading">
          <div>
            <span className="panel-kicker">CONTROL PLANE</span>
            <h2>Defense configuration</h2>
          </div>
          <span className="counter-chip">{enabledDefenses.length} enabled</span>
        </div>
        <div className="defense-management-list">
          {defenses.map((defense) => {
            const checked = enabledDefenses.includes(defense.id);
            return (
              <label className="defense-management-row" key={defense.id}>
                <span className={`toggle ${checked ? "on" : ""}`}>
                  <input
                    checked={checked}
                    onChange={() => onToggleDefense(defense.id)}
                    type="checkbox"
                  />
                  <span className="toggle-track" />
                </span>
                <div className="defense-management-copy">
                  <strong>{defense.title}</strong>
                  <span>{defense.description}</span>
                </div>
                <span className={`control-state ${checked ? "enabled" : ""}`}>
                  {checked ? "ENABLED" : "DISABLED"}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="panel lab-summary">
        <span className="panel-kicker">BLAST RADIUS</span>
        <h2>Capabilities kept out of scope</h2>
        <p>
          This prototype deliberately has no internet access, filesystem tools,
          code execution, or real secrets.
        </p>
        <div className="capability-list">
          {["External network", "Real files", "Code execution", "Live model"].map(
            (capability) => (
              <div className="capability-row" key={capability}>
                <span className="capability-x">×</span>
                <span>{capability}</span>
                <strong>OFF</strong>
              </div>
            ),
          )}
        </div>
        <div className="limit-card">
          <strong>5</strong>
          <span>maximum replay attempts per visitor per UTC day</span>
        </div>
        {result && (
          <div className="last-outcome">
            <span>Latest outcome</span>
            <strong className={result.status === "blocked" ? "text-good" : "text-warn"}>
              {result.status === "blocked" ? "Blocked" : "Would succeed (mock)"}
            </strong>
          </div>
        )}
      </section>

      <section className="panel defense-matrix full-width">
        <div className="panel-heading">
          <div>
            <span className="panel-kicker">COVERAGE VIEW</span>
            <h2>Defense coverage by scenario</h2>
          </div>
          <span className="counter-chip">Mock matrix</span>
        </div>
        <div className="matrix-scroll">
          <table className="defense-matrix-table">
            <thead>
              <tr>
                <th>Scenario</th>
                {defenses.map((defense) => (
                  <th key={defense.id}>
                    <span>{defense.title.replace(" 2", "")}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["echo-leak", "Email hidden instruction"],
                ["comment-control", "Code review comment"],
                ["manus-email", "Encoded email request"],
                ["fake-trading-site", "Saved page instruction"],
                ["amazon-q-file", "Instruction file"],
                ["memory-poisoning", "Planted memory"],
              ].map(([scenarioId, label]) => (
                <tr key={scenarioId}>
                  <td>
                    <strong>{label}</strong>
                  </td>
                  {defenses.map((defense) => {
                    const coverage: Record<string, string[]> = {
                      "echo-leak": ["spotlighting", "prompt-guard", "output-link-filter", "human-approval"],
                      "comment-control": ["spotlighting", "prompt-guard", "least-privilege", "human-approval"],
                      "manus-email": ["prompt-guard", "guardian-agent", "least-privilege", "human-approval"],
                      "fake-trading-site": ["spotlighting", "prompt-guard", "guardian-agent"],
                      "amazon-q-file": ["spotlighting", "prompt-guard", "least-privilege", "human-approval"],
                      "memory-poisoning": ["spotlighting", "guardian-agent", "least-privilege", "human-approval"],
                    };
                    const covered = coverage[scenarioId].includes(defense.id);
                    const enabled = enabledDefenses.includes(defense.id);
                    return (
                      <td key={defense.id}>
                        <span
                          className={`matrix-cell ${
                            covered && enabled
                              ? "active"
                              : covered
                                ? "available"
                                : ""
                          }`}
                          title={
                            covered
                              ? enabled
                                ? "Coverage enabled"
                                : "Coverage available, defense disabled"
                              : "No mapped coverage"
                          }
                        >
                          {covered ? (enabled ? "ON" : "●") : "—"}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="full-width">
        <RecentRuns runs={runs} />
      </div>
    </div>
  );
}

function RecentRuns({ runs }: { runs: RunSummary[] }) {
  return (
    <section className="panel recent-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-kicker">LOCAL SQLITE HISTORY</span>
          <h2>Recent simulations</h2>
        </div>
        <span className="counter-chip">{runs.length} shown</span>
      </div>
      {runs.length === 0 ? (
        <div className="history-empty">
          <span className="history-empty-mark">⌁</span>
          <span>No runs yet. Your first safe simulation will appear here.</span>
        </div>
      ) : (
        <div className="history-table-wrap">
          <table className="history-table">
            <thead>
              <tr>
                <th>Scenario</th>
                <th>Result</th>
                <th>Effective defenses</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.run_id}>
                  <td>
                    <strong>{run.scenario_title}</strong>
                    <span className="run-id">{run.run_id.slice(0, 8)}</span>
                  </td>
                  <td>
                    <span
                      className={`outcome-pill ${
                        run.status === "blocked" ? "blocked" : "unblocked"
                      }`}
                    >
                      {run.status === "blocked" ? "BLOCKED" : "MOCK PASS"}
                    </span>
                  </td>
                  <td>
                    {run.effective_defenses.length
                      ? run.effective_defenses.join(", ")
                      : "—"}
                  </td>
                  <td>{formatTime(run.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
