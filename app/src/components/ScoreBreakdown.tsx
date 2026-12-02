// SpectreScan, "Why this score": a read-only breakdown of the
// risk score, rendered from the findings the engine already
// produced. Each row shows the check, the finding, its severity,
// and the points it added, with a bar sized to the points. The
// footer shows the uncapped total and the cap, so a 100 never
// reads as a single finding. View layer only: no re-scoring.

import { Calculator } from "lucide-react";
import type { Finding, Severity } from "@/lib/engine/types";
import { buildScoreBreakdown } from "@/lib/scoreBreakdown";

const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  info: "Clear",
};

const SEVERITY_COLOR: Record<Severity, string> = {
  critical: "#f26d6d",
  high: "#f0a35e",
  medium: "#e8c85a",
  low: "#a78bfa",
  info: "#7fe0b2",
};

export default function ScoreBreakdown({ findings }: { findings: Finding[] }) {
  const breakdown = buildScoreBreakdown(findings);
  return (
    <section
      aria-label="Why this score"
      className="mt-10 rounded-2xl border border-haunt-border bg-haunt-panel p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-spectral/50 bg-spectral/15 text-spectral"
        >
          <Calculator size={16} strokeWidth={1.5} />
        </span>
        <div className="min-w-0">
          <h2 className="font-haunt text-xl font-semibold text-bone">
            Why this score
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-bone-dim">
            Each finding adds a fixed number of points by severity:
            critical 75, high 50, medium 12, low 5, info 0. The score
            is the sum, capped at 100. The verdict only puts the
            findings into words; it never changes these numbers.
          </p>
        </div>
      </div>
      {breakdown.rows.length === 0 ? (
        <p className="mt-4 text-sm text-bone-dim">
          No finding added points, so the score is 0.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {breakdown.rows.map((row) => (
            <li key={row.id}>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-mono text-xs font-semibold text-spectral">
                  {row.check}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-bone">
                  {row.title}
                </span>
                <span className="text-xs text-bone-dim">
                  {SEVERITY_LABEL[row.severity]}
                </span>
                <span
                  className="font-mono text-sm font-semibold"
                  style={{ color: SEVERITY_COLOR[row.severity] }}
                >
                  +{row.weight}
                </span>
              </div>
              <div
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"
                role="img"
                aria-label={`${row.title}: ${row.weight} of 100 points`}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, row.weight)}%`,
                    backgroundColor: SEVERITY_COLOR[row.severity],
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 border-t border-white/10 pt-4 text-sm leading-relaxed text-bone">
        Points added: {breakdown.total}
        {breakdown.capped
          ? `, capped at 100. Score ${breakdown.score} out of 100.`
          : `. Score ${breakdown.score} out of 100.`}
      </p>
      {breakdown.zeroPointCount > 0 && (
        <p className="mt-1 text-xs text-bone-dim">
          {breakdown.zeroPointCount}{" "}
          {breakdown.zeroPointCount === 1 ? "finding" : "findings"} added 0
          points.
        </p>
      )}
    </section>
  );
}
