import { afterAll, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeResult } from "../src/check/results.ts";

// The real CLI, answered from a seeded result cache: no lookup leaves the machine, and an empty
// home and working directory keep a local .env out.
const dir = mkdtempSync(join(tmpdir(), "domainsweep-scope-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
writeResult(dir, { domain: "zqxvbloomtrak.com", status: "available", method: "rdap", detail: "rdap 404", ms: 1 }, { ttlMs: 60_000 });

const run = async (...args: string[]) => {
  const p = Bun.spawn([process.execPath, join(import.meta.dir, "../src/cli.ts"), "zqxvbloomtrak", "--no-variants", "--tlds", "com", ...args], {
    cwd: dir, stdout: "pipe", stderr: "pipe",
    env: { PATH: process.env.PATH, HOME: dir, DOMAIN_CACHE_DIR: dir, DOMAIN_RESULT_TTL_MS: "60000" },
  });
  const [out, err] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text()]);
  await p.exited;
  return { out, err };
};

test("the summary says a free domain is not a free name, and what was not checked", async () => {
  const { err } = await run();
  expect(err).toContain("1 available");
  expect(err).toContain("Domains only");
  for (const s of ["GitHub", "app stores", "trademarks"]) expect(err).toContain(s);
}, 15000);

test("--json stays machine-readable: no summary, no note", async () => {
  const { out, err } = await run("--json");
  expect(err).toBe("");
  expect(JSON.parse(out)).toMatchObject({ domain: "zqxvbloomtrak.com", status: "available", cached: true });
}, 15000);
