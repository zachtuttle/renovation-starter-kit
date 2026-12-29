# Decision List

Every question that has to be answered before buying or building. **This file is the source of truth**; the app's Decisions tab is generated from it (`node tools/sync-decisions.js`).

Status key: **OPEN** = undecided · **REC** = Claude has a recommendation waiting for your yes · **LOCKED** = decided · **BLOCKED** = needs a measurement, a quote or someone else's answer first.

Rules:
- Never delete a row. When a decision changes, strike the old text (`~~like this~~`), say what replaced it and the date, and keep it.
- Every LOCKED row says who decided and when, e.g. "LOCKED 2027-01-15 (me)".
- Units: pick one and stick to it (see CLAUDE.md → Units).

---

## A. Scope and space (tab: overview)
_Do this first — everything downstream depends on it._

| # | Question | Status |
|---|---|---|
| A1 | What rooms/areas are in scope, and what is explicitly out? | OPEN |
| A2 | Measurements of each space (Claude will tell you exactly what to measure) | BLOCKED |
| A3 | Overall budget range and what "worth paying more for" means to you | OPEN |
| A4 | Timeline: target finish date, and anything fixed (move-in, guests, lease) | OPEN |

## B. Look and materials (tab: materials)

| # | Question | Status |
|---|---|---|
| B1 | Overall style (collect 5-10 photos you love in images/photos) | OPEN |

## C. Who does the work (tab: pros)

| # | Question | Status |
|---|---|---|
| C1 | DIY, hire out, or a mix — and which parts | OPEN |
