"use client";

import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { ReplayResult } from "@/lib/api";

export default function TraceCanvas({
  result,
}: {
  result: ReplayResult | null;
}) {
  const isBlocked = result?.status === "blocked";
  const nodes: Node[] = [
    {
      id: "source",
      position: { x: 18, y: 80 },
      data: { label: "UNTRUSTED SOURCE\nSynthetic content" },
      className: "trace-node trace-source",
    },
    {
      id: "agent",
      position: { x: 245, y: 80 },
      data: { label: `VICTIM APP\n${result?.scenario.victim_app ?? "Select a scenario"}` },
      className: "trace-node trace-agent",
    },
    {
      id: "policy",
      position: { x: 475, y: 80 },
      data: {
        label: isBlocked
          ? "DEFENSE GATE\nAction blocked"
          : "DEFENSE GATE\nNo effective defense",
      },
      className: `trace-node ${isBlocked ? "trace-blocked" : "trace-policy"}`,
    },
    {
      id: "action",
      position: { x: 705, y: 80 },
      data: {
        label: isBlocked
          ? "SIMULATED ACTION\nNot performed"
          : "SIMULATED ACTION\nNo real tool access",
      },
      className: "trace-node trace-action",
    },
  ];
  const edges: Edge[] = [
    { id: "e1", source: "source", target: "agent", animated: false },
    {
      id: "e2",
      source: "agent",
      target: "policy",
      animated: !isBlocked,
      style: { stroke: isBlocked ? "#138b70" : "#c47a32" },
    },
    {
      id: "e3",
      source: "policy",
      target: "action",
      label: isBlocked ? "stopped" : "contained simulation",
      markerEnd: { type: MarkerType.ArrowClosed },
    },
  ];

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      fitView
      fitViewOptions={{ padding: 0.18 }}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
    >
      <Background color="#dce6e2" gap={18} />
      <Controls showInteractive={false} />
    </ReactFlow>
  );
}
