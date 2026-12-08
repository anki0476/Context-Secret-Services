# Pending tasks (deadline: Dec 8, 2026, 6:00 PM PT)

## Added 2026-11-28
- [x] **Christmas music for Case 5**: done 2026-11-28 ("Snow on the Ledger", Case 5 only).
- [x] **Sound effects**: done 2026-12-01 (synthesised, no audio files: crates, lockers, parcels, evidence pickup and filing, doors, shutter, button ticks, wrong/solve; toggle in Settings and the pause menu).
- [x] **Detective of the Day / Week / Month / Year**: built 2026-11-28 (points per first solve, four Reddit leaderboards, daily crowning with user flair, panel in Leaderboards). Still to check on Reddit: the crowning job, and that the app may set user flair (it needs to be a moderator).
- [x] **Reusable 3D NPC models** (done 2026-12-03/04: the owner's Meshy models, recoloured and varied per copy, named characters in Cases 1, 2, 3, 5, 7): separate, reusable character models (body types, outfits, accessories, idle animations) shared across cases, instead of one-off builds.
- [ ] **Indie-game polish for the 3D environments**: lighting, materials, props, set dressing, small animations and ambient life in every case, so each scene looks like a real indie game (bright diorama style, never moody). First pass done 2026-11-28: streets, roofs, shrubs, puddles, Case 1 quay and café. Second pass done 2026-11-28: passers-by, birds, chimney smoke (Case 5), warm wall lamps in Cases 3–5. Still possible later: per-room lighting and more interior props.
- [x] **Better Chief Marlowe briefings**: done 2026-11-28 (Cases 1–4 rewritten in Case 5's 8-part structure; Case 6 was already detailed).

## Added 2026-12-01
- [x] **Case 7 "The Man Who Came Back"** built from the user's script (GTA VI clone theory, original sci-fi case). Moody night lighting by the user's choice. User playtested 2026-12-01 (look and feel approved).
- [x] **Detailed props library** (`src/environment/props.js`): Case 7 now uses detailed furniture and equipment. Now also used in Cases 2–6 (Case 1 was already detailed).

## Still open from before
- [x] Commit Cases 5 and 6 and push to GitHub (done 2026-11-30, branch v2-indie-rebuild; the two audio files stay local until rights are confirmed)
- [x] Commit Case 7 and the props library
- [x] Upload Cases 5, 6 and 7 to Reddit for playtesting (latest: v0.0.25, 2026-12-05)
- [x] Cat detective model (Meshy model in the game; standing legs fixed 2026-12-05)
- [ ] Mobile refinements (2026-12-05: clue card, case file and tools tray fit a sideways phone; awaiting the user's phone test)
- [ ] Testing on Reddit (posting reports as the user, the gallery, Cases 2–6 as real posts)
- [ ] Phone performance and code-splitting (performance pass done 2026-12-05, awaiting phone test; code-splitting still open)
- [ ] Case 1 true-size and roof consistency
- [ ] Release plan (batches of 5 cases, one per day)
- [ ] Old version cleanup
- [ ] README, Devpost write-up, video, final rules check

## Future vision (put this in the Devpost submission and README)
- [ ] **Investigation Originals**: a second line of cases alongside the daily news-based ones.
  - **Internet history:** investigations into famous things from the past, like the origins of OG memes and important internet or world events, told as playable cases (who started it, how it spread, what really happened).
  - **Pure fiction:** original mysteries with nothing to do with the real world, with their own towns, characters and crimes.
  - Pitch: the daily cases keep players coming back each day, and Originals give the game a growing library to play anytime.
  - Write it up in the "What's next" section of the Devpost entry and the README.

## Reminder: test Detective of the Day on Reddit (after the next upload)
- [ ] Solve a case with one or two accounts and check that points appear in Leaderboards → Detective of the…
- [ ] Check the "+N detective points" line on the results screen
- [ ] The next day, use the moderator menu "Crown detectives now" and check that the Day title shows in the panel
- [ ] Check the winner's user flair appears (the app must be a subreddit moderator), and that a former winner's flair is removed
- [ ] Decide on a fairer tie-break (currently alphabetical by username)

## Feed posts (2026-12-05)
- Feed posts now show `splash.html`: a static newspaper with pre-rendered photos (`public/news/`), no 3D. The game loads only after Investigate.
- [ ] Whenever a case's newspaper scene changes (or a new case is added), run `npm run dev` and open `/tools/news-shots.html` (or `?case=case-00N`) to re-render its photos and text.

## Known bugs and loose ends
- [ ] Case 6: check in live play that the new rooftop and Fan Night sign lift away with the roof when the cat goes inside
- [ ] Make the new planters, tubs and café tables solid (the cat can walk through them now)
- [ ] Listen in-game to the real HUSS clip (Case 3) and Case 5's music; confirm you have the rights to both audio files
- [ ] Case 6: the ransom-message toast can overlap the replay notice
- [ ] Shelved Case 4 (Cast as Everyone), if restored: the clipping shot shows the attendant from behind; reframe it to a profile or front view
- [ ] Case 1: re-verify a full end-to-end playthrough after all the shared engine changes
- [ ] Case 3: the full brief as written is kept as a future option (the current build is "Fit + new beats"); the frozen fallback `case-003-lite` stays
- [ ] Crowded scenes: selection arrows can overlap where several clues sit close together
- [ ] Reddit: confirm that posting a report as the user works (may need app approval for `SUBMIT_COMMENT`)
- [ ] Reddit: check the community gallery and the leaderboards on real posts
- [ ] Fallback system: test the automatic switch to the lite version on a real Reddit post
- [ ] Build: the main bundle is over Vite's chunk-size warning; split each case into its own chunk
- [x] Accessibility pass: done 2026-12-01 (full keyboard controls + H controls card, screen-reader announcements for nearby objects, named dialogs, focus ring, darker secondary text, live captions on Case 3's recording). Still worth a real screen-reader test.
- [ ] Write the next batch of cases from the user's storylines (Cases 8+) for the daily schedule
- [ ] Scheduler: confirm the daily case rotation runs on time in the real subreddit
