# Context Secret Services

**A daily 3D detective game you play inside a Reddit post.**

## What it is

Every day a new case appears in the community as a newspaper front page. The headline shows a photo the whole internet has already made up its mind about. Your job is to find the context the photo leaves out.

You play a cat detective working for Chief Marlowe. You walk around a small 3D crime scene (eight so far: a rooftop office party, a research lab on demonstration night, a community hall at dusk, a rented flat, the town's Secret Santa exchange, a cinema's fan night, a water annex at night, a record shop in the rain), talk to the people there, open boxes and lockers, and collect evidence into a case file. When you think you have it, you link the clues to claims, rebuild the timeline, and close the case. The game then shows a corrected front page with what really happened.

Each case takes about 5 to 20 minutes. Every case is fictional: invented people, places and crimes. Some cases riff on internet trends and memes (a viral sink scene, an "AI cracked the encryption" claim, a "who's behind the mask" fan debate, a clone theory, music-app "audio twins"). Any real names are changed and nothing is claimed about real people.

**Who it's for:** anyone 13 or older on Reddit who likes mysteries, short daily puzzles, or arguing about viral photos. No account outside Reddit, no download, no payments.

**Where it works:** the Reddit app on iPhone and Android, and reddit.com on a computer. On a phone, the game turns sideways into landscape inside the post. Holding the phone sideways makes it easier to read.

### What players can do

- **Play the daily case.** Move with the on-screen joystick (phone) or WASD/arrow keys (computer). Tap or click people and objects to inspect them.
- **Use detective tools** when stuck: a magnifying lens, a riddle, and hints one at a time. Each one costs a few points.
- **Close the case** by connecting clues and putting events in order. Wrong theories cost points, but you can always finish.
- **Climb the leaderboards** for each case: fastest time, fewest hints, least lens use. There's also a board for the longest daily streak.
- **Become Detective of the Day, Week, Month or Year.** Points come from solving (100), speed (up to 50), filing every clue (20) and your streak (up to 35), minus hints and wrong theories. Each day the top detective of the period that just ended is crowned and gets a matching user flair in the community.
- **Share an investigation (optional).** After solving, a player can write a short caption (up to 180 characters). The game shows the exact comment first. It's posted **from the player's own Reddit account**, hidden behind a spoiler tag, only when they press "Post to the case thread". Other players who have solved the case can browse these captions in the in-game gallery.
- **Suggest a case (optional).** From the title screen or the results card, a player can pitch their own storyline: a title (up to 80 characters) and a story (up to 2,000). The game shows the exact comment first. When they press Post, it's posted **from the player's own Reddit account** as a comment in the community's "Case suggestions" thread, where others can upvote the ideas they like. One suggestion per player per day; links aren't allowed.
- **Join the community (optional)** with the Join button on the results card, and **discuss spoilers** in the post's comments. The game asks before leaving for the comments.
- **Settings:** background music and sound effects on/off. The game follows the device's reduced-motion setting, and switches to lighter graphics by itself on phones that run short of memory.

Posting, commenting and joining are always optional and never block progress.

### Important notes for moderators

- **One case a day is posted automatically**, at 15:00 UTC, by the app account, in catalog order (8 cases so far). When every case has been posted, the daily post stops until new cases are added.
- **Season 1 started on 8 December 2026.** Every case is posted again from the start, one a day until 15 December, as "Daily Case #1", "#2" and so on, with fresh leaderboards, streaks and Detective titles. Season 1 flair replaces the earlier titles. The earlier boards are kept for 30 days, then deleted.
- **Detective titles and flair** are awarded by the same daily job. The flair is plain subreddit user flair ("Detective of the Week" and so on). It's removed when the player no longer holds a title.
- **Leaderboards and flair are on by default, and players can turn them off.** The theory board says, before the case is closed, that closing it adds the player's username to the leaderboards and can earn flair. **Privacy & data** (in Settings and the pause menu) has a switch: turning it off removes the player from every board and Detective table and removes their flair, and later solves stay private. Their own results, streak, ending and result card are unchanged.
- **Solves are checked by the server.** The server times each case itself, from opening to closing, and only ranks a solve whose time, hint counts and filed clues are possible for that case. A solve that fails the check still gets its ending and result card; it just isn't on the leaderboards.
- **The "Case suggestions" thread** is a normal text post that the app account creates the first time a player suggests a case. Suggestions are normal Reddit comments: moderate them with Reddit's usual tools. If the thread is removed, the next suggestion starts a new one.
- **Player captions are normal Reddit comments.** Moderate them with Reddit's usual tools. A removed, deleted, edited or spam comment drops out of the in-game gallery the next time the gallery opens. The game keeps no copy of comment text.

## Data the app keeps

All data stays in the app's own Reddit-hosted storage (Devvit Redis). Nothing is sent outside Reddit: the app has no external web access and uses no AI service.

- **Per player:** Reddit user id and username, solve results per case (time, hints, clues found, grade), daily streak, Detective points per day/week/month/year.
- **Leaderboards, Detective tables and flair** show Reddit usernames, unless the player has turned them off in Privacy & data.
- **Case timer:** while a case is open, the server keeps its start time and a heartbeat so it can time the solve. An unfinished timer is deleted after 30 days.
- **Settings:** whether the player has turned leaderboards off.
- **Privacy & data** in the game explains all of this to players, links to the moderators for questions, and has **Delete my game data**, which removes everything listed here for that player at once (results, streak, timers, board entries, Detective points and titles, flair and settings).
- **Deleted accounts:** each day the app checks stored players against Reddit. When an account no longer exists, its id, username, results, timers, settings, leaderboard and Detective entries, titles and flair are all removed, for every case and both seasons. Detective point tables for past days, weeks, months and years expire on their own (after 3, 16, 40 and 400 days).
- **Diagnostics:** the game sends anonymous device and performance information (browser user-agent, screen size, graphics capabilities, frame timings, load errors) to the app's server log. This is used to fix phone bugs. It includes no username or user id and isn't stored in the database.
- **Comments:** gallery captions are read live from the post's comments each time. Nothing is stored.
- **Case suggestions:** the text is posted to Reddit only, never stored by the app. The app keeps the suggestions thread's post id and, for each player who suggests, a marker that expires after one day (for the one-a-day limit).

## Setup and configuration

### Install in a community

1. Install **Context Secret Services** (app name `context-secret-svc`) in your subreddit from the Reddit app directory, or with `npx devvit install <subreddit>` as the developer.
2. That's it: the daily job starts by itself and posts the next case at 15:00 UTC.

### Moderator menu (community "…" menu, moderators only)

| Menu item | What it does |
|---|---|
| **Publish next daily case** | Posts the next unpublished case right now and opens it. The daily schedule carries on from there. |
| **Post newest case (demo)** | Posts the newest case as a standalone demo post without touching the daily schedule. |
| **Remove old posts (keep Season 1)** | Removes every post except this season's daily cases, the Case suggestions thread and pinned posts. Removed posts can be restored with Approve. |
| **Crown detectives now** | Awards Detective of the Day/Week/Month/Year for any period that has ended and updates flair (the daily job also does this). |

### Permissions the app uses

- **Reddit (app account):** create the daily case posts and the Case suggestions thread, read the post's comments for the gallery, set and remove Detective user flair, join the subreddit for a player when they press Join.
- **Reddit (as the player), `SUBMIT_COMMENT` only:** posts a player's caption to the case thread when they press "Post to the case thread", or their case suggestion to the Case suggestions thread when they press Post. Never automatic.
- **External web access:** off.

## How to play (full feature tour)

1. Open the day's post and press **Investigate** on the newspaper.
2. Chief Marlowe briefs you on the case. Close the briefing to start (the clock starts here and runs only while you play).
3. Explore. Inspect objects, open containers (some need a few taps), and talk to people. New evidence goes into the **case file**.
4. Stuck? Press **T (Tools)** for the lens, a riddle or a hint.
5. When you have enough, open the case file and **connect the clues**: back each claim with evidence, then put the events in order. Some cases add a short puzzle (matching messages, lining up camera footage).
6. Close the case to see the **reconstruction**, the corrected front page, your grade, your leaderboard ranks and the Detective points you earned.
7. From the results card you can share your investigation, browse other players' captions, suggest a case of your own, join the community, or open the comments.

Replaying a solved case is always allowed. Only the first solve counts for the boards.

## For developers

- `npm install`, then `npm run dev` for a local preview (`/game.html?case=case-00N` opens a specific case).
- `npm test` runs the gameplay checks.
- `npx devvit upload` builds the client (`dist-devvit`) and server (`dist-server/index.cjs`) and uploads a private version. `npx devvit install ContextSecretServices` updates the test community.
- Cases live in `src/cases/case-00N/` (story, layout, objects, environment, puzzles, epilogue). The release order is `src/cases/catalog.js`. The server is `devvit-server.js`.

## Credits and assets

- Built with Three.js and Devvit Web.
- 3D characters: the developer's own models made with Meshy AI on a paid plan, plus MakeHuman (CC0) bases. See `public/models/ASSET-LICENSES.txt`.
- Music: AI-generated for this game with Google Gemini. Sound effects are synthesised in code, except Case 3's "huss huss huss" cue, which is the developer's own recorded voice. See `public/audio/ASSET-LICENSES.txt`.
- Code: written by the developer with AI coding assistants (Claude Code and Codex).
- Fonts: DM Sans, Manrope, Jost, Fredoka and Young Serif (SIL Open Font License; licence texts in `public/licenses`).
- Illustrations: the Chief Marlowe portrait, the logo and the loading-screen art were made for this game by the developer with AI image tools; newspaper photos are rendered from the game's own 3D scenes.
- Scenes, props, textures and case artwork are made in code for this game.

Context Secret Services isn't affiliated with or endorsed by Reddit or any company, film, game or person mentioned in a case.

## Support

Report bugs or problems in the comments of any case post, or message the moderators of r/ContextSecretServices.
