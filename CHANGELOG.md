# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.1] - 2026-12-30

### Changed

- The closing summary, `--help` and the README say what a run did not look at:
  trademarks, app stores, GitHub and products at another address. "Available" is about the domain only, not the name.
  `--json` output is unchanged.

## [0.3.0] - 2026-12-30

### Fixed

- A default run now reaches the addresses products use when the plain name is
  taken (`getNAME.com`, `NAMEapp.com`, `tryNAME.com`, ...). Before, the 80 checks
  went to the first five spellings on all 16 endings, so no affix form was ever
  checked. The limit is now shared: the exact name keeps every ending, then every
  variant gets its first ending, then its second, until the limit is spent. The
  print order is still name by name. In return, a spelling is no longer checked on
  every ending (`scrib.dev`) unless `DOMAIN_LIMIT` has room for it, and `--first N`
  can stop on other domains than before.

### Changed

- `affix` forms are ordered most common first (`get`, `app`, `try`, `use`, `hq`,
  ...), so the variant cap no longer cuts `NAMEapp`. Added `join`, `with` and
  `meet`. In a default run `app`, `hq` and `join` take the place of `my`, `hey` and
  `go`.

### Added

- Library: `affixVariants(name)` returns every affix form of a name, uncapped.

## [0.2.0] - 2026-11-22

### Added

- Optional result cache. `DOMAIN_RESULT_TTL_MS` (default `0`, off) stores each
  finished `available`/`taken` answer under `DOMAIN_CACHE_DIR/results/` and
  serves it until it expires; `unknown` is never stored. `--json` marks served
  lines `"cached": true`.
- Library: `createChecker` takes `results: { ttlMs, mode?: "use" | "refresh" | "only" }`
  and an injectable `lookup`; `Config` gains `resultTtlMs`, `CheckResult` gains
  `cached?`, and `CheckMethod` gains `"cache"` (a miss in `only` mode).

## [0.1.1] - 2026-10-21

### Changed

- Published from GitHub Actions over npm trusted publishing, with provenance.
  No code changes from 0.1.0.

## [0.1.0] - 2026-09-02

### Added

- `domainsweep <name>...` CLI: generates lookalike variants of a name, ranks them
  against a TLD priority list, and reports each domain as available, taken or
  unknown.
- Availability ladder, cheapest signal first with short-circuit: DNS NS records
  → RDAP (via the cached IANA bootstrap file) → WHOIS on port 43 for TLDs with
  no RDAP service. No API key and no signup.
- Variant strategies `spelling`, `leet`, `affix` and `vowel`, in
  `DOMAIN_VARIANTS` order, with the exact name always ranked first.
- Flags: `-t/--tlds`, `-f/--free`, `--first [N]`, `--by-tld`, `--no-variants`,
  `--variants`, `--limit`, `--concurrency`, `--json`, `--dry-run`,
  `-v/--version`, `-h/--help`.
- Newline-delimited JSON output (`--json`) with one object per result.
- Layered configuration: built-in defaults → `~/.config/domainsweep/.env` →
  `./.env` → process environment → CLI flags. Keys: `DOMAIN_SORT_KEY`,
  `DOMAIN_VARIANTS`, `DOMAIN_MAX_VARIANTS`, `DOMAIN_LIMIT`,
  `DOMAIN_CONCURRENCY`, `DOMAIN_TIMEOUT_MS`, `DOMAIN_CACHE_DIR`.
- Conservative reporting: a dropping / `pendingDelete` name and a rate-limited
  WHOIS both report `unknown` with the reason, never `available`.
- Exit codes: `0` at least one available domain, `1` none, `2` usage error;
  `Ctrl-C` prints the running summary and exits `130`.
- Library API: `hunt`, `loadConfig`, `generateVariants`, `normalizeName`,
  `rankCandidates`, `parseTldList`, `createChecker`, `checkAll`, plus types.
- Node ESM build (`dist/`) with type declarations, so the CLI runs under plain
  `node` (>= 20) via `npx` as well as under Bun.

[unreleased]: https://github.com/sblattj/domainsweep/compare/v0.3.1...HEAD
[0.3.1]: https://github.com/sblattj/domainsweep/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/sblattj/domainsweep/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/sblattj/domainsweep/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/sblattj/domainsweep/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/sblattj/domainsweep/releases/tag/v0.1.0
