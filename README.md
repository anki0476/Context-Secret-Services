# Context Secret Services

**A daily 3D detective game you play inside a Reddit post.** You're a cat detective working for Chief Marlowe. Each case opens as a newspaper front page with a viral photo everyone has already judged. Walk the 3D scene, talk to the people there, collect evidence, rebuild what really happened, and see the corrected front page.

This repository holds the live version, the one installed on Reddit as **v0.0.62**: **8 fictional cases** (Case 2 is *The Last Safe* and Case 4 is *Round Seven*; an earlier Case 4 is shelved for a redesign in `context-secret-services-demo/shelved/`), playable on phones (in landscape) and computers. It includes daily posting, leaderboards, streaks, Detective of the Day/Week/Month/Year flair, player-shared investigations, and Suggest a Case. Every case is fictional; real names are changed and nothing is claimed about real people.

- [Play in the community: r/ContextSecretServices](https://www.reddit.com/r/ContextSecretServices/)
- [Devvit app](https://developers.reddit.com/apps/context-secret-svc)
- **Full player, moderator and data guide:** [`context-secret-services-demo/README.md`](context-secret-services-demo/README.md)

**Season 1 started on 8 December 2026:** Daily Case #1 was posted that day, and the rest post automatically at 15:00 UTC, one a day, through Daily Case #8 on 15 December, with fresh leaderboards. The order is: 1 *The Comeback Cake*, 2 *The Last Safe*, 3 *While You Were Out Partying*, 4 *Round Seven*, 5 *The Gift Nobody Sent*, 6 *The Second Gloom*, 7 *The Man Who Came Back*, 8 *My Audio Twin Has My Alibi*.

## Repository layout

| Directory | Contents |
| --- | --- |
| `context-secret-services-demo/` | Vite/React/Three.js client, Devvit server/configuration, tests, bundled music, illustrations, fonts and GLB models |
| `character-production/` | Blender scripts for construction, rigging, animation and rendering; source geometry and license notices |
| `design-references/context-secret-services/` | Final calico turnaround and primary 3D appearance reference |

## Run locally

Use Node.js and npm (the current Devvit CLI recommends Node.js 24).

```sh
cd context-secret-services-demo
npm ci
npm run dev
```

Open the URL printed by Vite. `/game.html` previews the expanded landscape wrapper; `/characters.html` opens the character studio. No AI API key is required; the cases are hand-authored. Add `?case=case-00N` to the URL to open a specific case. Reddit-dependent community features require a Reddit/Devvit context.

## Test and build

```sh
cd context-secret-services-demo
npm test
npm run build
```

The 79 tests cover case logic, the reachability of every clue, room and street in all 8 cases, exploration, containers, movement and collision, route finding, landscape layout, the POV camera, character animation, API routes, community reports and suggestions, and the Detective points. Device-specific appearance and the live player/moderator sharing flow still require manual checks.

## Deploy to Reddit

Authenticate the official Devvit CLI with your own Reddit developer account. The checked-in configuration targets the existing `context-secret-svc` app and `ContextSecretServices` community; another account requires configuring an app/subreddit you control.

```sh
cd context-secret-services-demo
npx devvit upload
npx devvit install ContextSecretServices
```

Upload runs the client and server build commands in `devvit.json`. Credentials are not included. Moderator menu items in the subreddit: **Publish next daily case**, **Post newest case (demo)** (the newest case, without changing the daily schedule), **Remove old posts (keep Season 1)** and **Crown detectives now**.

## Character production

Exported GLB assets are included, so Blender is not needed to run the game. To rebuild the calico model with Blender 4.5:

```sh
blender --background --python character-production/animate_calico.py
```

Copy `character-production/output/calico-animated/calico-detective.glb` to `context-secret-services-demo/public/models/calico-detective.glb`. The builder applies geometry/reference/silhouette refinements and exports Idle, Walk and Inspect clips. See `character-production/ANIMATION-UPDATE.md`.

## Community and content status

After solving, a player can write a short spoiler-tagged caption, preview it, and press **Post** to publish it as a normal Reddit comment from their own account. Nothing is posted unless they press Post. The in-game gallery reads those comments live and leaves out removed, spam, edited and deleted ones, so moderators use Reddit's usual tools. See `context-secret-services-demo/COMMUNITY-FLOW.md`. Discussion and support use Reddit. Players can also pitch storylines through Suggest a Case; those go to a normal Reddit comment thread. There are 8 cases, a daily scheduler, per-case leaderboards, streaks and Detective titles. Players can turn leaderboards and flair off, or delete their game data, under **Privacy & data**; solves are timed and checked by the server before they count. Live AI case generation is not part of the game.

## Included and excluded files

Application code, configuration, lockfile, tests, required runtime assets, authoring scripts and existing third-party notices are included. Installed dependencies, generated build/render output, downloaded Blender binaries, credentials, logs, hosting metadata and old fallback archives remain outside Git. Fallback archives remain in the original local workspace.

Preserve bundled font notices and character source licenses when distributing. Asset provenance is recorded in `character-production/ASSET-LICENSES.txt`, `context-secret-services-demo/public/models/ASSET-LICENSES.txt` and `context-secret-services-demo/public/audio/ASSET-LICENSES.txt`; third-party rights are not replaced by package metadata.
