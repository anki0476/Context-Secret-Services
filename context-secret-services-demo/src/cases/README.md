# Daily cases

Each case is a self-contained bundle in `src/cases/<case-id>/`. The engine
(world, HUD, scoring, leaderboards) is shared; a case only supplies content.

## Adding a case

1. Copy `case-001/` to `case-00N/` and replace its content.
2. Register it in `catalog.js` (release order = array order) and `index.js` (lazy loader).
3. `npm test`: layout tests check that every evidence spot is reachable.

## Bundle contract (`index.js` default export)

| Field | What it is |
|---|---|
| `story` | `story.js`: id, number, title, clues, theories, `correctTheory`, `requiredClues`, `missingMessage`, riddle, `chiefBeats`, `artwork`, `newspaper` (flash, kicker, headline, photoAlt), `briefing`, `result` (title, twist, timeline, captions, summary). |
| `layout` | `layout.js`: `WALK_BOUNDS`, `TERRACE`-style extents, `DETECTIVE_START`, `PLACES` (incl. `host`), `COLLIDERS`, `CAMERAS.photo/home`, `CLUE_TARGETS`, `CONTAINERS`. Scale: 1 m ≈ 1.45 units, floor top y = 0.08. |
| `objects` | `objects.js`: inspectable props; evidence objects carry `clue: <clue id>`. |
| `buildEnvironment(scene, renderer)` | Builds the diorama; returns `{containers: {id: {lid, closed, open}}, update(t, reduced)}`. |

## How daily release works

- The `daily-case` scheduler task (devvit.json, 15:00 UTC) calls `/internal/scheduler/daily-case`,
  which posts the next unreleased catalog entry with `postData: {caseId, day}`.
- Moderators can also use **Publish next daily case** from the subreddit menu.
- The client reads its case from `/api/case` (post data), so every post plays its own case.
- Solves, streaks (consecutive UTC days) and leaderboards are stored in Redis per case; only a
  player's first solve is ranked, and time is measured from a server-side start stamp.
