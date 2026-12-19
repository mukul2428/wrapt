/**
 * Constraint-aware Secret Santa draw.
 *
 * Strategy:
 *  1. Try to find ONE big loop (Hamiltonian cycle) through the allowed graph.
 *     A single loop avoids tell-tale A↔B swaps and makes the reveal animation a ring.
 *  2. Fall back to any valid assignment (randomised bipartite matching),
 *     preferring no 2-cycles.
 *  3. If impossible, explain why in plain language.
 */

export interface MatchPerson {
  id: string;
  name: string;
  team?: string;
}

export interface MatchRules {
  avoidSameTeam: boolean;
  /** Symmetric "never pair these two" rules. */
  exclusions?: Array<[string, string]>;
  /** One-way rules: santa → giftee forbidden (e.g. last event's pairs). */
  oneWay?: Array<[string, string]>;
}

export type MatchResult =
  | { ok: true; pairs: Map<string, string>; strategy: "single-loop" | "multi-loop" }
  | { ok: false; reason: string };

export type Rng = () => number;

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildAllowed(people: MatchPerson[], rules: MatchRules) {
  const sym = new Set<string>();
  for (const [a, b] of rules.exclusions ?? []) {
    sym.add(`${a}|${b}`);
    sym.add(`${b}|${a}`);
  }
  const one = new Set((rules.oneWay ?? []).map(([a, b]) => `${a}|${b}`));
  const norm = (t?: string) => (t ?? "").trim().toLowerCase();

  return (s: MatchPerson, g: MatchPerson): boolean => {
    if (s.id === g.id) return false;
    if (rules.avoidSameTeam && norm(s.team) && norm(s.team) === norm(g.team)) return false;
    const k = `${s.id}|${g.id}`;
    return !sym.has(k) && !one.has(k);
  };
}

export function drawNames(
  people: MatchPerson[],
  rules: MatchRules,
  rng: Rng = Math.random,
): MatchResult {
  const n = people.length;
  if (n < 3) return { ok: false, reason: "You need at least 3 people for a gift exchange." };

  const allowed = buildAllowed(people, rules);
  const adj = new Map<string, MatchPerson[]>();
  for (const s of people) adj.set(s.id, people.filter((g) => allowed(s, g)));

  // Quick infeasibility checks with friendly messages.
  for (const p of people) {
    if (adj.get(p.id)!.length === 0)
      return { ok: false, reason: `${p.name} has nobody they're allowed to gift. Relax a rule for them.` };
    if (!people.some((s) => s.id !== p.id && adj.get(s.id)!.some((g) => g.id === p.id)))
      return { ok: false, reason: `Nobody is allowed to gift ${p.name}. Relax a rule for them.` };
  }
  if (rules.avoidSameTeam) {
    const counts = new Map<string, number>();
    for (const p of people) {
      const t = (p.team ?? "").trim().toLowerCase();
      if (t) counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    for (const [team, c] of counts) {
      if (c > n - c) {
        const label = people.find((p) => (p.team ?? "").trim().toLowerCase() === team)?.team ?? team;
        return {
          ok: false,
          reason: `Team "${label}" has ${c} of ${n} people, so they can't all avoid teammates. Turn off "avoid same team" or invite more people.`,
        };
      }
    }
  }

  // 1) Single loop via randomised DFS with a step budget, several restarts.
  for (let attempt = 0; attempt < 30; attempt++) {
    const cycle = findCycle(people, adj, rng, 20_000 + n * 200);
    if (cycle) {
      const pairs = new Map<string, string>();
      for (let i = 0; i < cycle.length; i++) pairs.set(cycle[i].id, cycle[(i + 1) % cycle.length].id);
      return { ok: true, pairs, strategy: "single-loop" };
    }
  }

  // 2) Any valid assignment; prefer one without 2-cycles.
  let best: Map<string, string> | null = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const m = bipartite(people, adj, rng);
    if (!m) break;
    if (!hasTwoCycle(m)) return { ok: true, pairs: m, strategy: "multi-loop" };
    best ??= m;
  }
  if (best) return { ok: true, pairs: best, strategy: "multi-loop" };

  return {
    ok: false,
    reason: "Your rules are too strict to give everyone a giftee. Try removing a never-pair rule or turning off 'avoid same team'.",
  };
}

function findCycle(
  people: MatchPerson[],
  adj: Map<string, MatchPerson[]>,
  rng: Rng,
  budget: number,
): MatchPerson[] | null {
  const n = people.length;
  const start = people[Math.floor(rng() * n)];
  const path: MatchPerson[] = [start];
  const used = new Set([start.id]);
  let steps = 0;

  const canClose = (last: MatchPerson) => adj.get(last.id)!.some((g) => g.id === start.id);

  const dfs = (): boolean => {
    if (++steps > budget) return false;
    const cur = path[path.length - 1];
    if (path.length === n) return canClose(cur);
    // Warnsdorff-style: try candidates with fewest onward options first (random tie-break).
    const options = shuffle(adj.get(cur.id)!.filter((g) => !used.has(g.id)), rng);
    options.sort(
      (a, b) =>
        adj.get(a.id)!.filter((x) => !used.has(x.id)).length -
        adj.get(b.id)!.filter((x) => !used.has(x.id)).length,
    );
    for (const next of options) {
      path.push(next);
      used.add(next.id);
      if (dfs()) return true;
      path.pop();
      used.delete(next.id);
      if (steps > budget) return false;
    }
    return false;
  };

  return dfs() ? path : null;
}

/** Kuhn's algorithm with shuffled adjacency → random perfect matching santa→giftee. */
function bipartite(
  people: MatchPerson[],
  adj: Map<string, MatchPerson[]>,
  rng: Rng,
): Map<string, string> | null {
  const owner = new Map<string, string>(); // giftee -> santa
  const order = shuffle(people, rng);
  const shuffled = new Map(people.map((p) => [p.id, shuffle(adj.get(p.id)!, rng)]));

  const tryAssign = (sid: string, seen: Set<string>): boolean => {
    for (const g of shuffled.get(sid)!) {
      if (seen.has(g.id)) continue;
      seen.add(g.id);
      const cur = owner.get(g.id);
      if (cur === undefined || tryAssign(cur, seen)) {
        owner.set(g.id, sid);
        return true;
      }
    }
    return false;
  };

  for (const p of order) if (!tryAssign(p.id, new Set())) return null;
  const pairs = new Map<string, string>();
  for (const [g, s] of owner) pairs.set(s, g);
  return pairs;
}

function hasTwoCycle(pairs: Map<string, string>): boolean {
  for (const [s, g] of pairs) if (pairs.get(g) === s) return true;
  return false;
}

/** Splits an assignment into loops: useful for the reveal ring. */
export function loopsOf(pairs: Map<string, string>): string[][] {
  const seen = new Set<string>();
  const loops: string[][] = [];
  for (const start of pairs.keys()) {
    if (seen.has(start)) continue;
    const loop: string[] = [];
    let cur: string | undefined = start;
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      loop.push(cur);
      cur = pairs.get(cur);
    }
    loops.push(loop);
  }
  return loops;
}
