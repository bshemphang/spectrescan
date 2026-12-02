# Devpost submission draft: SpectreScan (Kiroween 2026)

DRAFT ONLY. Do not submit without his check and go-ahead. Prepared
2026-11-27, updated 2026-11-30 with the scan-latency work, updated
2026-12-01 with the dossier log-reliability work (local commit only,
not pushed yet, needs his go-ahead), updated 2026-12-02 with the
"Why this score" breakdown (local commit only, not pushed yet, needs
his go-ahead). Live build:
commit fddcd49, pushed to GitHub 2026-11-30; the Render deploy is still
on f17fd98 until a manual deploy is triggered (Render auto-deploy does
not fire for this project). Update the commit and test count in this
draft if anything else lands before submitting.

## Project title

SpectreScan

## Tagline

A ghost-hunter for smart contracts: paste a BNB Chain address and get
a plain-English verdict on whether it is haunted, with the evidence
cited for every finding.

## Category

Frankenstein

## Links

- Live app: https://spectrescan.onrender.com
- Repo: https://github.com/bshemphang/spectrescan (public, MIT)
- Demo video: https://www.youtube.com/watch?v=eOFUHs63eBs (1 minute 47 seconds, public)

## Description

SpectreScan reads a BNB Chain contract and tells you in plain English
whether it is safe to touch. Paste any contract address. It reads the
verified source from Sourcify, the public on-chain footprint from BSC
RPCs, and pair data from Dexscreener, then runs nine deterministic
checks and files a full dossier: an identity card built only from
verifiable chain data, a risk score from 0 to 100, findings with
evidence, a Why this score breakdown showing the points each finding
added, a bubble map of who moved in the last 20,000 blocks, a
transfer flow of top senders, receivers, and biggest moves, pair
health, and a timeline from first seen to scanned. A wallet address
is reported plainly as a wallet, not scored as a haunted token.

The score is a sum of fixed severity weights (critical 75, high 50,
medium 12, low 5, info 0), capped at 100. Adding a finding can never
lower the score, and the same findings always give the same score,
proven by property tests. Bands: Resting in peace 0 to 12, Mildly
haunted 13 to 49, Haunted 50 to 74, Possessed 75 to 100. Three filed
cases anchor the scale: SELO scores 100, Possessed; AGIO scores 100,
Possessed; CAKE (PancakeSwap Token) scores 46, Mildly haunted.

An LLM explainer turns the findings into plain English, citing file
and line for source findings and measured values for on-chain
findings. It can describe findings but never changes the score, never
invents a vulnerability, and never calls anything audited. If the
explainer cannot be reached, the verdict is written from the findings
instead and labelled as such, with a retry button.

SpectreScan is not an audit. Never invest more than you can afford to
lose.

Scans run faster than at first submission: the Transfer-log sweep fetches
its four 5,000-block chunks on two lanes instead of one at a time, the
owner checks overlap the sweep, and the pair-balance reads run together.
Measured on the live fixture suite, Nov 30: SELO 36.8s to 24.6s, AGIO
34.1s to 10.7s, CAKE 33.9s to 15.2s, suite total 104.7s to 50.6s. Scores
unchanged (SELO 100, AGIO 100, CAKE 46), and the CAKE dossier still
completes with over 4,200 Transfer events in the window.

The dossier log read is also more reliable since first submission:
the scan now tries two PublicNode hosts that rate-limit
independently, starts each log call on alternating hosts, and staggers
its two sweep lanes 1.5s apart, after measuring that calls 2s apart
succeeded 6 of 6 while calls 0.8s apart succeeded about 2 of 9. The
Binance dataseeds were dropped from the log list because they refuse
eth_getLogs outright. Honest limit: the free endpoint still fails
under sustained load from one IP, so a failed dossier still says so
plainly and offers a retry, and a quiet token with no transfers in
the window reports an empty dossier instead of an error.

## What makes it more than a scanner

- Explorer and registry: browse every token the site has actually
  scanned and filed, most haunted first, with search, band filter,
  and sorting. Curated scanned tokens only, never a live ranking of
  the whole chain.
- Wallet check: paste a wallet address to see its BNB balance and
  which of the filed haunted tokens it holds. It states plainly that
  it checks known tokens only.
- Watchlist: star any dossier, re-scan on open, and see score and
  band changes at a glance.
- Learn: nine lessons, one per check, plus the three filed cases with
  findings copied verbatim from the engine. Every finding card links
  to its lesson.
- Public API and badge: GET and POST /api/scan, GET /api/badge, with
  docs and curl examples. The badge reads "SpectreScan: Cake 46/100
  Mildly haunted".
- Re-scan comparison: each dossier shows the score delta, band
  change, and findings gained or lost against the previous scan.
- Export and share: one-click markdown report download, and
  bot-gated OpenGraph share cards.
- Bulk scan: up to 10 addresses in one run, with honest per-token
  progress and partial results.
- The bubble map has category filters (first minter, contract, pair,
  burn, holder) with ranks on every bubble, and the dossier offers a
  retry when the free RPC transfer-log read fails.
- Share metadata: a 1200x630 OpenGraph card, a sitemap, and robots.txt,
  so links to the site unfurl properly.

## Tech

Next.js 16 app with a haunted-house UI: ghost meter, Three.js
spectral core that changes colour with the score band, falling Kiro
ghosts, Creepster headings, a ghost back-to-top button, and an audible
sound toggle. The engine is a hand-written deterministic rules system,
no ML. One engine powers two bodies: the web app and an MCP server,
so Kiro and the UI can never disagree. No API keys anywhere: all data
sources are public and keyless. Tests: 145 passing, including property
tests for determinism and monotonicity and live fixture scans of SELO,
AGIO, and CAKE.

## How Kiro was used

This project was built the Kiro way: specs first, then implementation
from the specs. The spec lives in .kiro/specs/spectrescan with
requirements, design, and a phased task list, written before any
implementation code and updated when live testing proved the first
design wrong in three places (CAKE first scored 55, SELO first scored
17, and public BSC RPCs refuse eth_getLogs, so the holder check falls
back to a pair-share proxy). Three steering documents act as hard
rules: security (no secrets ever, no wallet or signing code, never
execute fetched contract source), honesty (never call a contract
audited or safe, every finding must cite evidence), and style (one
accent, two font families, no emoji, Lucide icons only). Agent hooks
re-run the fixture suite and typecheck on engine saves and forbid
weakening tests to pass. The MCP server in mcp-server/ is registered
in .kiro/settings/mcp.json and exposes four tools (getContractSource,
getTokenInfo, getPairInfo, scanContract), smoke-tested over stdio.

Honest note: the Kiro CLI itself is not installed in this build
environment, and the Kiro sign-in was not done here because it needs
the entrant's own account. The .kiro artifacts (specs, steering,
hooks, MCP server) are real and complete as files, and the full
write-up is in KIRO_USAGE.md in the repo.

## Built With

Kiro (specs, steering, hooks, MCP server), Next.js, React, TypeScript,
Tailwind CSS, Three.js, Vitest, fast-check, Sourcify, Dexscreener,
public BSC RPCs, Render.

## Try it out

- Scan CAKE: https://spectrescan.onrender.com/scan/0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82
- Scan SELO: https://spectrescan.onrender.com/scan/0x903449fdca80acec639941dc3c84f439cbad5df7
- Scan AGIO: https://spectrescan.onrender.com/scan/0x07D1554f450bE9158993180Dd0494A00C5c696dA
- Explorer: https://spectrescan.onrender.com/explorer
- API docs: https://spectrescan.onrender.com/api-docs

## Known limits (stated honestly)

- The transfer-log scan uses a free public RPC, which rate-limits in
  bursts. The scan retries each chunk up to three times, and when the
  read still fails the dossier says so plainly and offers a retry.
- The LLM explainer is keyless and can be unreachable; the local
  verdict fallback is labelled.
- The wallet check covers filed tokens only, and says so on the page.
- Dependency check: npm audit is blocked by the registry in this
  environment, so advisories were checked through the public OSV API
  over all 486 lockfile packages: 0 vulnerabilities found.
