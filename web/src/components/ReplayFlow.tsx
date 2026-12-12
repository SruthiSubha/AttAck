"use client";

import dynamic from "next/dynamic";
import type { ReplayResult } from "@/lib/api";

const TraceCanvas = dynamic(() => import("./TraceCanvas"), {
  ssr: false,
  loading: () => <div className="trace-loading">Preparing local trace…</div>,
});

export default function ReplayFlow({
  result,
}: {
  result: ReplayResult | null;
}) {
  return (
    <div className="trace-canvas">
      <TraceCanvas result={result} />
    </div>
  );
}
