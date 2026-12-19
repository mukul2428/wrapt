# Wrapt: UX & Visual Design

## Principles
1. **Every screen should feel a little like a gift.** Rich gradient backdrops, ambient particles, chunky friendly type, and soft glass cards.
2. **The occasion is the theme.** Picking "Diwali" changes everything at once: palette, particles, role names, copy and emoji. The landing page lets you try this before you sign up.
3. **No dead ends.** Every empty state says what to do next ("Your giftee hasn't filled a wishlist yet. Ask them in the chat ↓").
4. **Secrets are sacred.** The UI never shows who your Santa is before reveal day, and the organizer never sees pairs. Anonymous views show a ghost avatar 👻 with the occasion's role name.
5. **Delight in small doses.** Spring animations on tabs, the draw "shuffling" animation, confetti on key moments. All of it respects `prefers-reduced-motion`.

## Theme system
Each occasion maps to a set of design tokens (`src/lib/themes.ts`), applied as CSS variables on a `ThemeShell` wrapper:

| Token | Use |
|---|---|
| `--t-bg1/2/3` | 3-stop animated gradient background |
| `--t-primary` / `--t-primary-ink` | Main CTA fill and its text color |
| `--t-accent` | Highlights, badges, focus rings |
| `--t-surface` / `--t-surface-strong` | Glass card fills |
| `--t-ink` / `--t-muted` | Text |
| `particles` | `snow`, `embers`, `fireworks`, `powder`, `stars`, `confetti`, `planes`, `sparkle` |

| Occasion | Mood | Particles | Santa is called |
|---|---|---|---|
| Secret Santa 🎅 | Forest green × cranberry × gold | Snow | Secret Santa |
| Diwali 🪔 | Midnight indigo × marigold | Rising embers | Diwali Genie |
| New Year 🎆 | Navy × violet × champagne | Fireworks | Midnight Messenger |
| Holi 🎨 | Bright pink × yellow (light theme) | Color powder puffs | Rang Ranger |
| Eid 🌙 | Deep teal × gold | Twinkling stars | Eidi Angel |
| Birthday 🎂 | Pastel pink × sky (light theme) | Confetti | Party Phantom |
| Farewell ✈️ | Sunset coral × plum | Paper planes | Farewell Fairy |
| Any day 🎁 | Graphite × brand color | Sparkle | Secret Gifter |

Company branding overrides `--t-primary` with the brand color and puts the logo in the header.

**Type:** *Bricolage Grotesque* for display text (playful and chunky) and *DM Sans* for UI text.

## Key flows

### Organizer
```
Landing ─▶ Create (3 steps, live preview card) ─▶ Admin dashboard
           1 Occasion  2 Details  3 Rules & brand       ├─ Invite: link · QR · emails · mail draft
                                                        ├─ People & teams · Never-pair rules
                                                        ├─ Draw names (shuffle animation)
                                                        ├─ Gift tracker (progress, no pairs)
                                                        └─ Start reveal ─▶ Reveal show
```

### Participant
```
Invite link ─▶ Join (name, team, city, fun fact, avatar) ─▶ Hub
   Hub tabs:  🎁 My Giftee  |  📝 My Wishlist  |  👻 My Santa  |  🎉 Reveal
   My Giftee: wishlist · AI gift ideas · anonymous chat (with 🎭 Disguise) · drop a hint · gift tracker
   My Santa:  anonymous chat · hints received · 🕵️ AI detective · make your guess
```

Before the draw, the hub shows a countdown and a "Fill your wishlist" nudge, and the Giftee and Santa tabs show a sealed envelope.

## Reveal show
1. **Your moment**: a big gift box wiggles, you tap it, the lid flies off, a card flips to show your Santa, and confetti in theme colors follows.
2. **The loop**: every participant's avatar sits on a ring, and arrows draw one by one around the gift chain.
3. **Awards**: Sherlock (guessed right), Riddler (most hints), Chatterbox (most messages), Early Bird (first to finish their wishlist).

## Accessibility
- Theme palettes are checked for text contrast. Light themes (Holi, Birthday) switch the ink to dark.
- All motion is gated by `prefers-reduced-motion`. Particles are decorative only (`aria-hidden`).
- Every action is a real button with a label. Focus rings use the accent color.
