# 🎁 Wrapt

**Gift exchanges your team will actually talk about.** Secret Santa, Diwali, New Year, Holi, Eid, birthdays and farewells. One engine, with a theme for each occasion.

- **Create an event in 60 seconds:** pick an occasion, budget, dates and mode (in person, remote or hybrid), with a live invite preview.
- **Invite** by link, QR code, WhatsApp, or a pasted email list (tracked as pending or joined). People join themselves.
- **Smart matching:** one big gift loop with no A↔B swaps. It avoids teammates, honors "never pair" rules, and avoids last round's pairs.
- **Wishlists:** likes, specific wishes with links, sizes, allergies, and a 🚫 *please don't buy me* list.
- **Anonymous chat** between each Santa and giftee. 🎭 **Disguise** rewrites your message so your writing style doesn't give you away.
- **Hints and guessing:** Santas drop riddles (or get AI ones), giftees call the 🕵️ **AI detective** and lock in a guess.
- **Gift tracker:** picked → wrapped → delivered. The giftee sees the progress, and the organizer sees totals but **never the pairs**.
- **Reveal show:** tap the gift box, the card flips to show your Santa, then the whole loop animates, then awards (Sherlock, Riddler, Chatterbox, Early Bird).
- **Remote mode** suggests digital gifts and delivery. **Company branding** sets the logo, color and name. **Reuse** runs the next occasion with the same people in one click.
- **AI by Claude:** gift ideas grounded in the wishlist and budget, hints, the detective, disguise, a wishlist drafter, and event tagline and invite copy. Every AI feature falls back to curated offline picks, so the app always works.

📄 Planning docs: [Product plan](docs/PLAN.md) · [UX & visual design](docs/DESIGN.md) · [Architecture](docs/ARCHITECTURE.md)

## Quick start

Requires **Node 20+** and pnpm. Locally the data lives in a SQLite file (`.data/wrapt.db`), so there is no database to install.

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

### Turning on AI (optional)

Without credentials, AI buttons return **🎲 Quick picks** from an offline engine. To use Claude:

```bash
ant auth login      # then run with WRAPT_AI=on
# or
export ANTHROPIC_API_KEY=sk-ant-...
```

Copy `.env.example` to `.env.local` to configure the model (`WRAPT_MODEL`, default `claude-opus-5-5`) or the database path (`WRAPT_DB`). AI results show a **✨ AI** badge.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build && pnpm start` | Production build and server |
| `pnpm test` | Unit tests: matching engine, offline AI, schema conversion |
| `pnpm typecheck` | Generate route types and run `tsc` |
| `pnpm lint` | ESLint (including React Compiler rules) |

## How it's built

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 with CSS-variable theme tokens · Motion · SQLite via libSQL (local file in development, Turso in production) · Zod · Anthropic SDK (structured outputs).

```
src/lib/matching.ts     constraint-aware draw (single loop → fallback matching → friendly errors)
src/lib/ai/             Claude client (typed structured outputs) + offline fallbacks
src/lib/themes.ts       8 occasion themes: palette, particles, role names, copy
src/lib/repo.ts         all SQL (swap to Postgres behind the same functions)
src/app/api/…           route handlers; privacy rules enforced server-side
src/app/e/[code]/…      participant hub, organizer dashboard, reveal show
```

**Privacy rules** (enforced in the API, not just the UI):
1. The organizer API never returns pairs before the reveal.
2. The giftee API never returns anything that identifies their Santa.
3. A hint containing the Santa's own name is rejected.
4. The AI detective only sees public profiles and hint text.

## Deploy (free: Vercel + Turso)

1. **Database:** create a free database at [turso.tech](https://turso.tech), then copy its URL (`libsql://…`) and create an auth token.
2. **App:** import this repo at [vercel.com/new](https://vercel.com/new) (framework preset: Next.js) and add these environment variables:
   - `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` from step 1
   - optional: `ANTHROPIC_API_KEY` to turn on AI (without it, AI buttons use offline quick picks)
3. Deploy. Tables are created automatically on the first request, and every push to `main` redeploys.

## Try the full flow locally

1. Click **Organizer sign in** and create an account, then create an event at `/create`. You land on the organizer dashboard. All your events are listed under **My events** (`/dashboard`).
2. Open the join link in a few private windows (each window is a different person) and join with different teams.
3. On the dashboard, select **Draw names**. Each person now sees their giftee, AI ideas, chat and hints.
4. Select **Start the reveal**, then open the reveal from any participant window.

**Accounts:** organizers sign up with email and password (scrypt-hashed, 30-day httpOnly session cookie). Only the signed-in owner can see and manage an event. Participants don't need an account: they join with the invite link and a per-event cookie. In production the session cookie is `Secure`; if you serve over plain HTTP on a LAN, set `WRAPT_INSECURE_COOKIES=1`. See the architecture doc for the path to SSO.
