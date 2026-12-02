// SpectreScan, tests for the "Why this score" breakdown and the
// markdown export that carries it. The breakdown is view-layer
// only: it must always agree with the engine score, and a flood of
// heavy findings must still land exactly on the 100 cap.

import { describe, expect, it } from "vitest";
import { scoreFindings, weightFor } from "../src/lib/engine/scoring";
import type { Finding, ScanResult } from "../src/lib/engine/types";
import { buildScoreBreakdown } from "../src/lib/scoreBreakdown";
import { buildMarkdownReport } from "../src/lib/exportReport";

function finding(
  id: string,
  check: string,
  severity: Finding["severity"],
  title: string,
): Finding {
  return {
    id,
    check,
    severity,
    title,
    detail: "detail",
    evidence: [],
    weight: weightFor(severity),
  };
}

describe("buildScoreBreakdown", () => {
  it("lists contributing findings heaviest first and skips zero-point ones", () => {
    const breakdown = buildScoreBreakdown([
      finding("a", "R5", "medium", "Mintable by owner"),
      finding("b", "R2", "critical", "Hidden mint"),
      finding("c", "R1", "info", "Source verified"),
      finding("d", "R7", "high", "Owner is a wallet"),
    ]);
    expect(breakdown.rows.map((r) => r.check)).toEqual([
      "R2",
      "R7",
      "R5",
    ]);
    expect(breakdown.rows.map((r) => r.weight)).toEqual([75, 50, 12]);
    expect(breakdown.zeroPointCount).toBe(1);
    expect(breakdown.total).toBe(137);
    expect(breakdown.capped).toBe(true);
    expect(breakdown.score).toBe(100);
  });

  it("agrees with scoreFindings on an uncapped set", () => {
    const findings = [
      finding("a", "R5", "medium", "Mintable by owner"),
      finding("b", "R6", "low", "Small LP share"),
      finding("c", "R1", "info", "Source verified"),
    ];
    const breakdown = buildScoreBreakdown(findings);
    expect(breakdown.total).toBe(17);
    expect(breakdown.capped).toBe(false);
    expect(breakdown.score).toBe(scoreFindings(findings));
    expect(breakdown.score).toBe(17);
  });

  it("empty findings score 0 with no rows", () => {
    const breakdown = buildScoreBreakdown([]);
    expect(breakdown.rows).toEqual([]);
    expect(breakdown.total).toBe(0);
    expect(breakdown.score).toBe(0);
    expect(breakdown.capped).toBe(false);
    expect(breakdown.zeroPointCount).toBe(0);
  });
});

describe("scoreFindings cap under a flood of heavy findings", () => {
  it("twenty critical findings land exactly on 100, finite, never NaN", () => {
    const flood = Array.from({ length: 20 }, (_, i) =>
      finding(`f${i}`, "R2", "critical", `Critical ${i}`),
    );
    const score = scoreFindings(flood);
    expect(Number.isFinite(score)).toBe(true);
    expect(score).toBe(100);
    expect(buildScoreBreakdown(flood).total).toBe(1500);
    expect(buildScoreBreakdown(flood).capped).toBe(true);
  });
});

function scanResult(findings: Finding[], score: number): ScanResult {
  return {
    address: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82",
    chainId: 56,
    scannedAt: "2026-12-02T11:00:00.000Z",
    score,
    band: "Mildly haunted",
    token: { name: "PancakeSwap Token", symbol: "CAKE", decimals: 18, totalSupply: "100" },
    verified: true,
    verificationStatus: "perfect",
    findings,
    explanation: null,
    explainerFailed: false,
    sources: { sourcify: true, dexscreener: true, rpc: true },
  };
}

describe("buildMarkdownReport breakdown", () => {
  it("carries the per-finding points, the total and the cap line", () => {
    const report = buildMarkdownReport(
      scanResult(
        [
          finding("a", "R2", "critical", "Hidden mint"),
          finding("b", "R5", "medium", "Mintable by owner"),
        ],
        87,
      ),
    );
    expect(report).toContain("## Why this score");
    expect(report).toContain("- R2 Hidden mint (critical, +75)");
    expect(report).toContain("- R5 Mintable by owner (medium, +12)");
    expect(report).toContain("Total: 87. Score: 87 / 100 (Mildly haunted).");
  });

  it("states the cap when the total passes 100", () => {
    const report = buildMarkdownReport(
      scanResult(
        [
          finding("a", "R2", "critical", "Hidden mint"),
          finding("b", "R7", "high", "Owner is a wallet"),
        ],
        100,
      ),
    );
    expect(report).toContain("Total: 125, capped at 100. Score: 100 / 100");
  });

  it("says so when no finding added points", () => {
    const report = buildMarkdownReport(scanResult([], 0));
    expect(report).toContain("- No finding added points.");
    expect(report).toContain("Total: 0. Score: 0 / 100");
  });
});
