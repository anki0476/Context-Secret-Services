# Case 004 "Cast as Everyone" (shelved 2026-12-08)

Taken out of the game before the hackathon submission: the lead character's face and the "crime-fighting bat"
costume were too close to a real actor and a film franchise. Everything is kept here, untouched, so the case can
come back after it is redesigned (new face, original costume, no real roles in the headline).

This folder is excluded from the Devvit upload (`sourceIgnores` in devvit.json) and from the Vite build.

To restore:
1. `git mv shelved/case-004/src src/cases/case-004`
2. `git mv shelved/case-004/tests/case-004.test.js tests/`
3. Move `models/*.glb` back to `public/models/` and `news/*` back to `public/news/`.
4. Paste the lines in `npc-models-entries.js.txt` back into `NPC_MODELS` in `src/characters/npc-models.js`.
5. Add `'case-004': () => import('./case-004/index.js'),` back to `loaders` in `src/cases/index.js`.
6. Move the `case-004` entry from `SHELVED` back into `CATALOG` in `src/cases/catalog.js`. Number 4 now belongs to
   `case-009` (*The Last Safe*), so give the restored case the next free number (9 or later), add it at the end of
   `CATALOG`, and update the expected numbers in `tests/case-009.test.js`.
