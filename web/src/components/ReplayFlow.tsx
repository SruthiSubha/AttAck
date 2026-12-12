import type { ReplayResult } from "@/lib/api";

export default function ReplayFlow({
  result,
}: {
  result: ReplayResult | null;
}) {
  const isBlocked = result?.status === "blocked";
  const steps = [
    {
      label: "UNTRUSTED SOURCE",
      detail: "Synthetic content",
      className: "trace-source",
    },
    {
      label: "VICTIM APP",
      detail: result?.scenario.victim_app ?? "Select a scenario",
      className: "trace-agent",
    },
    {
      label: "DEFENSE GATE",
      detail: isBlocked ? "Action blocked" : "No effective defense",
      className: isBlocked ? "trace-blocked" : "trace-policy",
    },
    {
      label: "SIMULATED ACTION",
      detail: isBlocked ? "Not performed" : "No real tool access",
      className: "trace-action",
    },
  ];

  return (
    <div className="trace-canvas" aria-label="Simulated data flow">
      {steps.map((step, index) => (
        <div className="trace-step" key={step.label}>
          <div className={`trace-node ${step.className}`}>
            <strong>{step.label}</strong>
            <span>{step.detail}</span>
          </div>
          {index < steps.length - 1 && (
            <span
              className={`trace-arrow ${isBlocked ? "blocked" : ""}`}
              aria-hidden="true"
            >
              →
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
