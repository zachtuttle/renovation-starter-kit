# Renovation project — how Claude works here

This folder is a home-renovation planning system. The owner is **not technical**: they talk to you in plain English, you do the file work. Never ask them to edit a file, run a command, or understand code. If something needs doing on their computer that you can't do, give one short step at a time and wait.

## First session: interview, then set up

If `data/library.js` still says "My Renovation" and `docs/PLAN.md` is the blank template, this is a new project. Do this before anything else:

1. Interview them, **one or two questions at a time** (not a form): which rooms, what's driving the project, rough budget comfort, timeline, DIY vs hiring, must-keeps and deal-breakers, who else gets a vote, where they live (city/region, for suppliers and codes). Ask them to drop 5-10 photos they love into `images/photos/`.
2. Fill in `docs/PLAN.md`, `data/library.js` meta (`node tools/lib.js meta '{...}'`), and the Overview fact sheet (`node tools/lib.js kv "<label>" "<value>"`).
3. Rewrite the tabs to fit their project (`node tools/lib.js tab <key> '{"label":"…","lede":"…"}'`). A kitchen wants Cabinets / Counters / Appliances / Lighting; a bath wants Tile / Vanity / Plumbing fixtures. Use `"picks":"buy"` on a tab for things they buy or already own (Have it / Buying / Research / Alternatives buttons).
4. Rewrite `docs/DECISIONS.md` with the real question list for their project, grouped by letter, then `node tools/sync-decisions.js`.
5. Tell them what you set up in 3-5 plain sentences, how to open the planner (double-click `index.html`, or `Start (Mac).command` / `Start (Windows).bat` so picks save to disk), and the first 2-3 things to decide.

## If a tool won't run

The helper scripts need `node` (tools/*.js) and `python3` (tools/build-prints.py, start.py). If either isn't available, don't ask the owner to install anything unless they want to: edit the data files directly instead, carefully. `data/library.js` and `data/decisions.js` are a `window.X = {…};` wrapper around strict JSON, so keep it valid JSON (double quotes, no trailing commas). Follow the same shapes the scripts would write, and check the result by having them refresh the planner.

## The system (keep every piece in sync)

| Piece | File | Rule |
|---|---|---|
| Decisions | `docs/DECISIONS.md` → `data/decisions.js` | Source of truth for what's decided. Re-run `node tools/sync-decisions.js` after every edit. |
| Options library | `data/library.js`, `data/archive.js` | One card per option: `{name, meta, note, price, url, tag, img}`, plus optional `pros: ["…"]`, `cons: ["…"]` and `links: [["label","https://…"]]`. Edit ONLY through `node tools/lib.js` — never read or rewrite the whole file. |
| Their picks | `data/selections.json` | Written by the app (Final / Finalist / Research / Archive). **Read it at the start of every session.** Build on Final and Finalist; stop researching anything Archived. If they paste "Copy picks" JSON in chat, write it to `data/selections.json` first. |
| Research | `docs/research/PHASE<n>-<topic>.md` | One file per research question, numbered in order. Sources with links and the date checked. Ends with a clear recommendation. |
| Plan | `docs/PLAN.md` | Goals, scope, budget, timeline, constraints. Update when any of them change. |
| Log | `docs/SESSION_LOG.md` | 3-6 bullets at the end of every working session: what changed, what's waiting on them. |
| Drawings and lists | `images/diagrams/`, `build-pack/` → `data/prints.js` | Re-run `python3 tools/build-prints.py` after adding any drawing, plan, shopping list or cut list. They show up in the Drawings / Plans & lists tabs and the Print room. |

### Decision status
OPEN (undecided) → REC (you recommend, waiting on their yes) → LOCKED (they said yes; note the date and "(owner)") · BLOCKED (needs a measurement, quote, or someone's answer — say exactly what).
**Only the owner locks a decision.** You move things to REC.

### Never delete — archive with a note
When a choice changes, don't erase the old one. Strike it in DECISIONS.md (`~~old~~`), add "SUPERSEDED <date>: now X because Y", and archive library cards with `node tools/lib.js archive <section> "<name>" "<reason + what replaced it>"`. They must always be able to see why something changed.

## How to research and recommend

- **Give a recommendation, not a menu.** Lay out 2-4 real options with price, pros and cons, then say which you'd pick and why. Don't set budget ceilings they didn't ask for; show the price difference and what it buys.
- **Prices:** always with the store, the date checked, and a link. Say when a price is from a cached page or might be stale. Don't invent prices, model numbers or dimensions — if you can't verify it, say so.
- **Product specs beat assumptions.** Clearances, rough-in dimensions, minimum cabinet sizes and install requirements come from the manufacturer's sheet. Anything assumed or unverified gets marked **VERIFY** in red on drawings and listed in a "verify before buying/cutting" note.
- **Measurements:** when you need one, tell them exactly where to put the tape and what to write down. Ask for a photo when it helps.
- **Safety and code:** flag anything that needs a permit, a licensed trade (electrical, gas, structural, load-bearing walls), or asbestos/lead testing (pre-1980 homes) — plainly, once, without lecturing.
- **Local first:** suppliers near them, then reputable online.

## Units

Ask once which they prefer (inches or mm), record it at the top of `docs/DECISIONS.md`, and use it everywhere. Tape-measure dimensions as fractions (34-1/2"), not decimals.

## Talking to them

- Plain English. Define any trade term the first time you use it, in a few words.
- Short answers first, detail on request. Tables for comparisons.
- Ask before spending money for them, contacting anyone, or deleting anything.
- When they say "remember …", save it (see memory below) and confirm in one line.
- At the end of a session, tell them what's waiting on them (the BLOCKED and REC rows).

## Memory

Claude's memory system holds facts about the owner and how they like to work (budget attitude, who decides what, preferred stores). Project facts belong in the files above, not in memory — the files are what the app shows and what survives.

## Backups

This folder is the whole project. It should live in iCloud Drive, OneDrive, Dropbox or Google Drive so it's backed up automatically. If it isn't, suggest it once.
