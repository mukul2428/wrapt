# Wrapt: Architecture

## Stack
| Layer | Choice | Why |
|---|---|---|
| App | **Next.js 16 (App Router)** + React 19 + TypeScript | UI and API in one deployable |
| Styling | Tailwind CSS v4 + CSS-variable theme tokens | Swap the theme at runtime with no rebuild |
| Motion | `motion` (Framer Motion) + `<canvas>` particles + `canvas-confetti` | Springs, layout animations, cheap ambient effects |
| Data | **SQLite via libSQL (`@libsql/client`)** | A local file in development, hosted Turso in production (works on serverless hosts); same SQL everywhere |
| Validation | Zod 4 | One schema for API bodies and AI structured outputs |
| AI | **Claude (`claude-opus-5-5`) via `@anthropic-ai/sdk`**, structured outputs | Typed JSON from the model; offline fallback when no key is set |
| Tests | Vitest | Matching engine and AI fallbacks |

## Layout
```
src/
  app/
    page.tsx                 landing (live occasion theme switcher)
    create/page.tsx          3-step wizard
    e/[code]/page.tsx        join → participant hub
    e/[code]/admin/page.tsx  organizer dashboard
    e/[code]/reveal/page.tsx reveal show
    api/…                    route handlers (below)
  components/                UI kit, ThemeShell, Particles, hub panels, admin panels
  lib/
    db.ts                    libSQL client (file or Turso) + schema migration
    repo.ts                  all SQL lives here (data-access layer)
    matching.ts              constraint-aware Secret Santa draw (+ tests)
    themes.ts                occasion → tokens, role names, copy
    session.ts               cookie-based identities
    ai/                      claude.ts · fallback.ts · schemas.ts · index.ts
```

## Data model
```
events        id, code, admin_token, name, occasion, budget, currency, exchange_date,
              join_deadline, mode, status(open|drawn|revealed), avoid_same_team,
              brand_name, brand_logo, brand_color, tagline, parent_event_id, created_at
participants  id, event_id, token, name, email, team, city, fun_fact, avatar,
              wishlist(JSON), giftee_id, guess_id, gift_status, joined_at, wishlist_at
exclusions    event_id, a_id, b_id, one_way          -- never-pair rules / last event's pairs
invites       event_id, email, created_at            -- pending invite list
messages      id, event_id, santa_id, from_role(santa|giftee), body, created_at
hints         id, event_id, santa_id, body, ai, created_at
```
The chat thread key is `santa_id`. That one id identifies the Santa↔giftee pair, and it is **never sent to the giftee**.

## Identity & privacy
- **Organizers have accounts** (`users`, `sessions` tables): email + scrypt password hash, a random session token stored only as a SHA-256 hash, httpOnly `wrapt_session` cookie for 30 days, and an in-memory limit of 8 failed logins per 10 minutes per email and per IP. Creating an event requires a session; `events.owner_id` records the owner, and only that user passes `requireAdmin`. `GET /api/my/events` lists only the caller's events. If the owner also joined as a participant, their participant view follows the account to any signed-in device.
- **Participants don't sign up.** Joining issues a random 24-character **participant token** in an httpOnly cookie, scoped per event.
- Events created before accounts existed have no owner and keep the old admin-token cookie and recovery link `/e/{code}/admin?k=…`.
- **The organizer cannot see pairs.** The admin API returns counts and statuses only, until the reveal.
- **The giftee cannot see their Santa.** The giftee's API returns messages and hints for their thread with every Santa identifier removed. Guesses are checked server-side at reveal.
- The AI detective only receives public profile fields (name, team, city, fun fact) and hint text. It never receives the answer.
- Hint generation rejects any output that contains the Santa's own name.

## Matching algorithm (`lib/matching.ts`)
1. Build an allowed graph: `allowed(s→g)` is false if `s = g`, or both are in the same team (when enabled), or a symmetric or one-way exclusion exists.
2. **Single loop first**: run a randomized DFS for a Hamiltonian cycle, ordering candidates by fewest options first, within a step budget. One loop means no 2-person swaps, and the reveal "loop" animation works.
3. **Fallback**: run randomized bipartite matching (Kuhn's augmenting paths with shuffled adjacency), then reject 2-cycles when n > 2 where possible.
4. **Infeasible**: return a human-readable reason (e.g. "Riya's team has 6 of 10 people, so they can't all avoid teammates"). The organizer can relax a rule.

## AI layer (`lib/ai`)
| Feature | Input | Output (Zod schema) |
|---|---|---|
| Gift ideas | occasion, budget, mode, giftee wishlist | `ideas[] {title, why, price, category, where, personalTouch}`, `wrapTip` |
| Hint | Santa's own public profile, previous hints, boldness | `hint` |
| Detective | hint texts plus public profiles of candidates | `suspects[] {name, confidence, reasoning}`, `verdict` |
| Disguise | message, occasion persona | `rewritten` |
| Wishlist helper | "about me" sentence | `likes, sizes, items[], dontBuy` |
| Event copy | occasion, name, company, budget | `tagline`, `inviteMessage` |

- Calls `client.beta.messages.parse` with `betaZodOutputFormat(schema)` for typed results, `fallbacks: "default"` (server-side refusal fallback), and `output_config.effort` set to `low` for chat-like tasks and `medium` for gift ideas.
- **Graceful degradation**: if no credential is configured, or a call fails, refuses, or fails validation, the same function returns a curated offline result from `fallback.ts`. The UI labels it "✨ AI" or "🎲 Quick picks" so users know which they got.

## API surface
| Method | Route | Who |
|---|---|---|
| POST | `/api/events` | anyone: create event |
| POST | `/api/ai/event-copy` | anyone: tagline and invite text in the wizard |
| GET | `/api/events/[code]` | public info + viewer context |
| POST | `/api/events/[code]/join` | anyone with the link (before the deadline) |
| PUT | `/api/events/[code]/wishlist` | participant |
| GET | `/api/events/[code]/me` | participant: giftee profile, threads, hints |
| GET/POST | `/api/events/[code]/chat` | participant (`as=santa|giftee`) |
| POST | `/api/events/[code]/hints` | Santa |
| POST | `/api/events/[code]/guess` | giftee |
| POST | `/api/events/[code]/gift-status` | Santa |
| POST | `/api/events/[code]/ai` | participant: ideas, hint, detective, disguise, wishlist |
| GET/POST | `/api/events/[code]/admin` | organizer: dashboard and actions (draw, reveal, invites, rules, duplicate…) |
| GET | `/api/events/[code]/reveal` | participants after reveal |

Real-time behavior uses **polling**: chat every 4 s and the hub every 15 s. It is simple and works on any host. SSE or WebSockets would be the next step.

## Scaling path
Swap `repo.ts` to Postgres with the same function signatures, move tokens to proper auth (NextAuth or SSO), move polling to SSE, and use a queue for email nudges.
