import { describe, expect, it } from "vitest";
import { buildAllowed, drawNames, loopsOf, type MatchPerson } from "./matching";

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const people = (n: number, teams = 1): MatchPerson[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Person ${i}`, team: `T${i % teams}` }));

function assertValid(ps: MatchPerson[], pairs: Map<string, string>, rules: Parameters<typeof buildAllowed>[1]) {
  const allowed = buildAllowed(ps, rules);
  const byId = new Map(ps.map((p) => [p.id, p]));
  expect(pairs.size).toBe(ps.length);
  expect(new Set(pairs.values()).size).toBe(ps.length); // everyone receives exactly once
  for (const [s, g] of pairs) expect(allowed(byId.get(s)!, byId.get(g)!)).toBe(true);
}

describe("drawNames", () => {
  it("needs at least 3 people", () => {
    expect(drawNames(people(2), { avoidSameTeam: false }).ok).toBe(false);
  });

  it("never assigns someone to themselves, and prefers a single loop", () => {
    for (let seed = 1; seed < 50; seed++) {
      const ps = people(3 + (seed % 20));
      const r = drawNames(ps, { avoidSameTeam: false }, seeded(seed));
      expect(r.ok).toBe(true);
      if (!r.ok) continue;
      assertValid(ps, r.pairs, { avoidSameTeam: false });
      expect(r.strategy).toBe("single-loop");
      expect(loopsOf(r.pairs)).toHaveLength(1);
    }
  });

  it("avoids same-team pairs", () => {
    const ps = people(12, 3);
    const rules = { avoidSameTeam: true };
    const r = drawNames(ps, rules, seeded(7));
    expect(r.ok).toBe(true);
    if (r.ok) assertValid(ps, r.pairs, rules);
  });

  it("explains when one team is too big", () => {
    const ps = people(5).map((p, i) => ({ ...p, team: i < 4 ? "Design" : "Eng" }));
    const r = drawNames(ps, { avoidSameTeam: true });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toContain("Design");
  });

  it("honours symmetric and one-way exclusions", () => {
    const ps = people(6);
    const rules = {
      avoidSameTeam: false,
      exclusions: [["p0", "p1"]] as Array<[string, string]>,
      oneWay: [["p2", "p3"], ["p3", "p4"]] as Array<[string, string]>,
    };
    for (let seed = 1; seed < 30; seed++) {
      const r = drawNames(ps, rules, seeded(seed));
      expect(r.ok).toBe(true);
      if (r.ok) assertValid(ps, r.pairs, rules);
    }
  });

  it("reports a person nobody can gift", () => {
    const ps = people(4);
    const r = drawNames(ps, {
      avoidSameTeam: false,
      exclusions: [["p0", "p1"], ["p0", "p2"], ["p0", "p3"]],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toContain("Person 0");
  });

  it("handles a large office quickly", () => {
    const ps = people(400, 25);
    const t = performance.now();
    const r = drawNames(ps, { avoidSameTeam: true }, seeded(42));
    expect(performance.now() - t).toBeLessThan(2000);
    expect(r.ok).toBe(true);
    if (r.ok) assertValid(ps, r.pairs, { avoidSameTeam: true });
  });
});
