// SpectreScan — live fixture tests (spec REQ-9).
// Scans three real BSC contracts and asserts their risk bands.
// Skips (does not fail) when the network is unavailable, so an offline
// run never produces a false red.

import { describe, expect, it } from "vitest";
import { scanContract } from "../src/lib/engine/scan";
import { SAMPLE_CONTRACTS } from "../src/lib/engine/fixtures";

describe("live fixture scans", () => {
  for (const sample of SAMPLE_CONTRACTS) {
    it(`${sample.label} (${sample.address}) lands in its expected band`, async ({
      skip,
    }) => {
      const result = await scanContract(sample.address);
      const online =
        result.sources.sourcify || result.sources.dexscreener || result.sources.rpc;
      if (!online) {
        skip();
        return;
      }
      if (sample.expectAtLeast === "Haunted") {
        expect(result.score).toBeGreaterThanOrEqual(50);
        expect(["Haunted", "Possessed"]).toContain(result.band);
      } else {
        expect(result.score).toBeLessThan(50);
        expect(["Resting in peace", "Mildly haunted"]).toContain(result.band);
      }
      // Dossier guard for CAKE, the one fixture with a busy
      // Transfer log: when the log sweep completes, the dossier
      // must hold real movement, not an empty summary. A parallel
      // chunk sweep that dropped or duplicated chunks would show
      // up here as too few events or no first-seen block. The
      // check only runs when the sweep completed, because the
      // free log endpoint sometimes fails outright (rate limit),
      // and that is a network mood, not a code regression: the
      // scan already reports it as unavailable in that case.
      if (sample.label === "CAKE") {
        const analysis = result.dossier?.analysis;
        if (analysis?.status === "ok" && analysis.complete) {
          expect(analysis.summary?.eventsProcessed).toBeGreaterThan(1000);
          expect(analysis.summary?.firstSeenBlock).not.toBeNull();
          expect(analysis.summary?.holders.length).toBeGreaterThan(0);
        }
      }
      // Dossier guard for SELO, the quiet fixture: it had zero
      // Transfer events in the last 20,000 blocks when probed
      // 2026-12-01, so a completed sweep must still return a real
      // summary and window, not a null summary. An empty dossier is
      // a true fact about the token, and only a failed sweep may
      // report the dossier as unavailable.
      if (sample.label === "SELO") {
        const analysis = result.dossier?.analysis;
        if (analysis?.status === "ok" && analysis.complete) {
          expect(analysis.summary).not.toBeNull();
          expect(analysis.window).not.toBeNull();
          expect(analysis.summary?.eventsProcessed).toBeGreaterThanOrEqual(0);
        }
      }
    });
  }
});
