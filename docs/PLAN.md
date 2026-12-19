# Wrapt: Product Plan

> **Wrapt** is a gift exchange app for teams. One event engine with a different theme for every occasion: Secret Santa, Diwali, New Year, Holi, Eid, birthdays and farewells.

## 1. Problem

Office gift exchanges run on spreadsheets, chits in a bowl, and a WhatsApp group where everyone guesses who drew whom.

- The organizer (HR or a team lead) does manual work and can see every pair, which spoils it for them.
- Givers don't know what to buy, so the gifts are generic.
- Anonymity leaks: people ask colleagues "who did you get?"
- Remote teammates in other cities get left out.
- Reveal day is an anticlimax.

## 2. Users

| Persona | Goal | What they need from us |
|---|---|---|
| **Organizer** (HR, team lead) | Run it with no admin work | A 60-second setup, an invite link, auto matching, progress tracking, nudges |
| **Santa** (giver) | Pick a gift the person will like, and stay secret | The giftee's wishlist, AI gift ideas within budget, anonymous chat, hints |
| **Giftee** (receiver) | Get something they like, and enjoy the mystery | A wishlist with "please don't buy me" items, clues, a guessing game, the reveal |

## 3. Scope

### Core (MVP, built)
1. **Create an event**: occasion, name, budget and currency, exchange date, join deadline, mode (in person, remote or hybrid).
2. **Invite**: a share link, a QR code, a pasted email list (tracked as pending or joined), and a prefilled email draft opened in the organizer's own mail app.
3. **Self-join**: name, email, team, city, a public fun fact, and an avatar.
4. **Auto matching**: nobody draws themselves. The draw can avoid same-team pairs, honor custom "never pair" rules, and avoid last event's pairs. It prefers **one big loop**, so no A↔B pairs give the game away.
5. **Wishlist**: likes, sizes, gift ideas with links, a "please don't buy me" list, allergies and notes.
6. **Anonymous chat** between each Santa and giftee. The giftee never sees who is writing.
7. **Reveal day**: a gift box opens to show *your* Santa, then the whole loop animates, then guess results and awards.

### Extras (built)
- **AI gift ideas** from the giftee's wishlist, budget, occasion and mode. They respect the "don't buy" list.
- **Hints**: Santa writes or AI-generates riddles about themselves at subtle, medium or bold levels. The giftee guesses.
- **AI Santa Detective**: the giftee asks AI to rank suspects from the clues so far.
- **Disguise my writing**: AI rewrites a chat message in a neutral voice so your writing style doesn't give you away.
- **AI wishlist helper**: describe yourself in a sentence and get a starter wishlist.
- **AI event copy**: a catchy tagline and invite message for the organizer.
- **Remote mode**: digital gift options instead of physical gifts, for teams in different cities.
- **Gift tracker**: Santa marks gift picked → wrapped → delivered. The organizer sees a progress bar but never the pairs.
- **Company branding**: logo URL, brand color and company name.
- **Reuse it all year**: "Run another exchange" copies the invite list and turns this event's pairs into avoid-rules for the next.
- **Occasion themes**: each occasion has its own palette, particle effects, role names ("Diwali Genie", "Midnight Messenger") and copy.

### Later (not built)
- SSO login and magic-link email (SMTP or Resend)
- Slack and Teams bots for nudges
- Real gift card APIs (e.g. Xoxoday, Plum) for remote mode
- Push notifications and a PWA
- Multi-tenant org accounts and a billing tier for company branding

## 4. Success metrics (if this were shipped)
- Setup time under 2 minutes, measured from landing to invite link.
- At least 80% of participants fill a wishlist before the draw.
- Fewer than 5% of gifts land on a "don't buy" item.
- More than 50% of giftees make a guess, which measures engagement.

## 5. Milestones (as built)

| # | Milestone | Status |
|---|---|---|
| 0 | Plan, design and architecture docs | ✅ |
| 1 | Theme engine and landing page | ✅ |
| 2 | Create wizard, data layer and join flow | ✅ |
| 3 | Matching engine with unit tests | ✅ |
| 4 | Participant hub: wishlist, giftee, chat, hints, guess | ✅ |
| 5 | Organizer dashboard: invites, rules, draw, tracker, reuse | ✅ |
| 6 | AI layer (Claude) with an offline fallback | ✅ |
| 7 | Reveal show | ✅ |
