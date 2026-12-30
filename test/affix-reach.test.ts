import { describe, expect, test } from "bun:test";
import { affixVariants, DEFAULTS, generateVariants, rankCandidates } from "../src/index.ts";

const defaultRun = (name: string) =>
  rankCandidates(
    generateVariants(name, { variants: [...DEFAULTS.variants], maxVariants: DEFAULTS.maxVariants }),
    [...DEFAULTS.sortKey],
    { limit: DEFAULTS.limit },
  ).map((c) => c.domain);

describe("a default run reaches the addresses products really use", () => {
  test("getNAME.com and NAMEapp.com are checked without extra flags", () => {
    for (const name of ["scryb", "rocketledger", "zqxvbloomtrak"]) {
      const domains = defaultRun(name);
      for (const d of [`get${name}.com`, `${name}app.com`, `try${name}.com`, `use${name}.com`]) {
        expect(domains).toContain(d);
      }
    }
  });

  test("the exact name still gets every ending, first", () => {
    const domains = defaultRun("scryb");
    expect(domains.slice(0, DEFAULTS.sortKey.length)).toEqual(DEFAULTS.sortKey.map((t) => `scryb.${t}`));
    expect(domains.length).toBe(DEFAULTS.limit);
  });
});

describe("rankCandidates shares a short limit between the variants", () => {
  const V = [
    { name: "scryb", tier: 0, strategy: "exact" as const },
    { name: "scrib", tier: 1, strategy: "spelling" as const },
    { name: "getscryb", tier: 2, strategy: "affix" as const },
  ];
  test("every variant gets its first ending before any gets its second, printed name by name", () => {
    const out = rankCandidates(V, ["com", "ai", "io"], { limit: 6 });
    expect(out.map((c) => c.domain)).toEqual(["scryb.com", "scryb.ai", "scryb.io", "scrib.com", "scrib.ai", "getscryb.com"]);
    expect(out.map((c) => c.rank)).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

describe("rankCandidates edge cases", () => {
  test("affix forms on their own share the limit too: every form gets .com first", () => {
    const forms = affixVariants("scryb");
    const out = rankCandidates(forms, ["com", "ai", "io"], { limit: forms.length });
    expect(out.map((c) => c.domain)).toEqual(forms.map((v) => `${v.name}.com`));
  });
  test("a missing limit means no limit, never an empty list, in both orders", () => {
    const V = generateVariants("scryb", { variants: ["affix"], maxVariants: 5 });
    for (const limit of [undefined, Number.NaN] as unknown as number[]) {
      expect(rankCandidates(V, ["com", "ai"], { limit }).length).toBe(V.length * 2);
      expect(rankCandidates(V, ["com", "ai"], { limit, byTld: true }).length).toBe(V.length * 2);
    }
  });
  test("a fractional limit is rounded down", () => {
    const V = generateVariants("scryb", { variants: ["affix"], maxVariants: 5 });
    expect(rankCandidates(V, ["com", "ai"], { limit: 4.5 }).length).toBe(4);
  });
});

describe("affixVariants", () => {
  test("lists every prefix and suffix form, common ones first, without the exact name", () => {
    const names = affixVariants("Rocket Ledger").map((v) => v.name);
    expect(names.slice(0, 2)).toEqual(["getrocketledger", "rocketledgerapp"]);
    for (const n of ["try", "use", "join", "go", "my", "with"]) expect(names).toContain(`${n}rocketledger`);
    for (const n of ["hq", "ai", "io", "labs"]) expect(names).toContain(`rocketledger${n}`);
    expect(names).not.toContain("rocketledger");
    expect(affixVariants("scryb").every((v) => v.strategy === "affix")).toBe(true);
  });
  test("a name with no usable label gives nothing, and over-long forms are dropped", () => {
    expect(affixVariants("!!!")).toEqual([]);
    expect(affixVariants("a".repeat(62)).map((v) => v.name.length).every((n) => n <= 63)).toBe(true);
  });
});
