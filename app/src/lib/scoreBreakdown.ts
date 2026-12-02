// SpectreScan, "Why this score" breakdown.
// Pure view-layer math: it reads the findings the engine already
// produced and shows how each one added to the score. It never
// re-scores anything and never touches the engine, so the breakdown
// cannot disagree with the score on the page. The score is the sum
// of the fixed severity weights, capped at 100.

import { scoreFindings } from "@/lib/engine/scoring";
import type { Finding, Severity } from "@/lib/engine/types";

export interface ScoreBreakdownRow {
  id: string;
  check: string;
  title: string;
  severity: Severity;
  weight: number;
}

export interface ScoreBreakdown {
  rows: ScoreBreakdownRow[]; // findings that added points, heaviest first
  total: number; // uncapped sum of all finding weights
  score: number; // the capped score shown on the page
  capped: boolean; // true when the uncapped total passed 100
  zeroPointCount: number; // findings that added 0 points
}

export function buildScoreBreakdown(findings: Finding[]): ScoreBreakdown {
  const rows = findings
    .filter((f) => f.weight > 0)
    .map((f) => ({
      id: f.id,
      check: f.check,
      title: f.title,
      severity: f.severity,
      weight: f.weight,
    }))
    .sort(
      (a, b) => b.weight - a.weight || a.check.localeCompare(b.check),
    );
  const total = findings.reduce((sum, f) => sum + f.weight, 0);
  const score = scoreFindings(findings);
  return {
    rows,
    total,
    score,
    capped: total > 100,
    zeroPointCount: findings.filter((f) => f.weight === 0).length,
  };
}
