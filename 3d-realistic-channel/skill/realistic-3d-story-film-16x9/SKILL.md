---
name: realistic-3d-story-film-16x9
description: Complete recipe for the user's REALISTIC-3D YouTube channel. It makes 16:9 animated story films with real-looking 3D people: a MakeHuman cast with ARKit facial expressions, blinks and viseme lip sync, in a warm Three.js world filmed by one continuous camera with no cuts, like "The Prisoner Who Begged to Stay" (prison, tunnel, bank heist). It covers Gemini "Puck" narration and character voices, word-keyed acting and camera, a cut-away section view, a procedural score and SFX, automatic QA (flicker, camera clearance, camera speed against the words), staged MrBeast-style thumbnails and a YouTube upload kit. Use it whenever the user wants a realistic-3D-people story film or "a video like the prisoner one". Do NOT use it for the 2D crayon card-character channel ("traffic light" / "bridge" films): that channel has its own skill, dutch-story-film-16x9.
---

# Realistic-3D story film, 16:9: the complete recipe

This skill is for **one channel only: realistic 3D people**. The user's other channel, 2D crayon cartoon cards, uses the separate skill `dutch-story-film-16x9`. Never mix the two looks.

`templates/` is the **full working source** of "The Prisoner Who Begged to Stay" (5:02, 9,054 frames at 30 fps, delivered 2026-12-08).
- A new film = copy `templates/`, write the new story, then rebuild the world, cast, acting, camera keys and sound events for it.
- Every value and rule below was learned by fixing a real failure. Don't "simplify" them away.
- **Heavy assets live in the user's private GitHub repo `Shivam123-code/Film-assets`**, folder `3d-realistic-channel/`. It holds the 20 built characters (`web/mh/`, 124 MB), the Poly Haven assets, the audio and the thumbnail plates. Start a session with that repo, or attach it with `add_repo`, and copy from it instead of rebuilding. Push new film projects back there.

---

## 0. What the user wants (non-negotiable taste)

| Topic | What the user wants |
|---|---|
| Format | **16:9, 1920×1080, 30 fps**, 4–5 minutes |
| People | **Real-looking 3D people with real expressions** (smug, pleading, crying, grinning, stern). Flat 2D cards were rejected as "like thin paper". |
| Acting | Strong acting; some lines spoken by the characters themselves with **tight lip sync** |
| Look | Warm, matte, golden; real shadows. **Never shiny, whitish or washed-out.** No clipped white walls, no glare bars on metal. |
| Flicker | **None.** "Some assets are flickering too much" was a top complaint. Run the flicker scan (section 9). |
| Camera | One continuous camera, never static, no cuts. **Whatever the narrator names must be clearly in frame**: "the narrator said it, the camera didn't show it" was the #1 complaint. No fast fly-pasts over the subject (section 6). |
| Sound | Good SFX everywhere something happens, plus a score that follows the mood |
| Care | Check every frame. Never ship a frame with the camera inside a wall, a body or a door. |
| Packaging | After the film: 3 staged MrBeast-style thumbnails (4K + 720p) with 3 matching titles, a YouTube upload sheet and an English SRT |
| Control | "You are the boss, you are the director." Decide; ask only when something is genuinely ambiguous. |

Target look: `reference/look/*.jpg` (9 frames of the finished film) and `reference/thumbnails/`.

---

## 1. Machine setup (cloud container, CPU only)

```bash
apt-get install -y mesa-vulkan-drivers libegl-mesa0 libegl1 ffmpeg
pip install numpy scipy soundfile faster-whisper pillow kokoro-onnx
cp -r templates/ myfilm && cd myfilm && npm install three@0.160 @fontsource/nunito
python3 dl_assets.py      # base CC0 Poly Haven set into assets/ (HDRI alps_field, models, textures)
python3 dl_assets3.py     # prison/bank CC0 set into assets3/
```

- **The cast:** copy `web/mh/` from the Film-assets repo. Or rebuild it (section 4.1); that needs the MakeHuman downloads.
- Playwright and Chromium are preinstalled. Run `require('playwright')` with no install step.
- **GPU path:** Chromium on Mesa **lavapipe Vulkan**. Every node command needs:

```bash
export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json LP_NUM_THREADS=1 \
  GLARGS="--use-angle=vulkan --enable-features=Vulkan --disable-vulkan-surface --ignore-gpu-blocklist"
```

- **Smoke test:** `LIST=0,90 PORT=8920 node render_bench.js 0 0 test`.
- **Memory:** each page with the cast loaded takes about 4 GB. 16 GB holds **3 render workers**; a 4th gets killed. Thumbnails render *after* the film.
- **Secrets:** the Gemini key is passed **only** inline as the env var `GK` (`GK=... python3 tts2.py`). Never write it to a file, never print it, and filter logs. Tell the user to rotate any key pasted into a chat.
- **Never run Blender or install `bpy`.** Running a downloaded binary was refused by the permission check. `tools/mhbuild.py` replaces it.

---

## 2. Pipeline at a glance

| # | Step | File(s) | Output | Typical time |
|---|---|---|---|---|
| 1 | Script | `script.txt`, `narr_chunks.json` | about 830 words (5 min); dialogue in "quotes" | - |
| 2 | Voices | `tts2.py` (Gemini), `kokoro_tts.py` (fallback) | `audio/nNN.wav`, `audio/dNN.wav` | 10 min |
| 3 | Assemble + align | `assemble.py` | `audio/vo.wav`, `words.json`, `lines.json`, `lips.json` | 3 min |
| 4 | Cast | `tools/cast.json` → `tools/mhbuild.py` | `web/mh/<name>.json/.bin`, `web/mh/tex/` | about 5 s per character |
| 5 | World, acting, camera, events | `web/app3.js`, `web/world3.js` | the film as code | most of the work |
| 6 | Test renders + QA | `render_bench.js` (LIST mode), `qa/*`, `evalpage.js` | sheets and scan reports | each pass |
| 7 | Sound | `audio3.py` (needs `audio/events.json`, `audio/dur.txt`) | `audio/mix.wav` | 1 min |
| 8 | Full render | `full_render.sh` (3 workers, resumable) | `frames/00000.jpg …` | about 4.5–5 h for 9k frames |
| 9 | Polish re-render | delete only the changed frames, rerun `full_render.sh` | changed frames | minutes to 2 h |
| 10 | Encode | `encode.sh` | `out/<name>.mp4` (−14 LUFS, under 400 MB) | 13 min |
| 11 | Thumbnails | `thumbshot.js` + `thumbs3.json`, `thumbs3_compose.py` | `out/thumb4k_*`, `thumb720_*` | 1 h |
| 12 | Upload kit | `out/YOUTUBE_UPLOAD.md`, `out/captions_en.srt` | titles, description, chapters, tags, settings | 20 min |

---

## 3. Script and voice

### 3.1 Script
- **Hook (first 6 s):** one impossible action plus a question. Film 3: "A prisoner was offered early release, and he begged the judge to let him stay."
- **Shape:**
  1. the strange act
  2. the reaction (laughter, a shrug)
  3. clues ("the happiest man in the prison", scraping at night)
  4. the parallel mystery ("meanwhile, the bank next door…")
  5. the wrong suspect
  6. the reveal (the tunnel, the brick, the stash)
  7. the consequences
  8. the twist ending ("I've already got a job")
- **Dialogue** goes in "double quotes" inside the narration. Each quoted line becomes a character take. Keep it to 5–12 short, emotional lines.
- **Fiction:** say "a fictional story told as a fable" in the description.

### 3.2 Narrator: Gemini TTS, voice Puck (`tts2.py`)
- **Model:** `gemini-2.5-flash-preview-tts`, REST `generateContent` with `responseModalities: ["AUDIO"]`. The output is 24 kHz 16-bit PCM.
- **Director's notes:** fast, energetic, playful, slightly conspiratorial storyteller; punchy rhythm.
- About 10–13 chunks of 70–100 words, split at paragraph ends (`narr_chunks.json`).
- **Free tier:** a handful of requests per day. On **429**, wait or use Kokoro for character lines. Narration stays Puck.

### 3.3 Characters
- `CHARS` maps an id to (Gemini voice, actor description). Film 3 used:
  - tough prisoner: Alnilam
  - tearful mother: Achernar
  - old convict: Algenib
  - the Professor: Iapetus ("polite, gentle, well-spoken… a tiny secret smile in his voice")
  - bored judge: Rasalgethi
- **Prompt per line:** `# AUDIO PROFILE: <description> ## DIRECTOR'S NOTES Perform this single line of dialogue in character…`

### 3.4 Assembly and alignment (`assemble.py`)
- **Voice chain:** silenceremove (> 0.26 s) → atempo 1.06 (narration only) → highpass 75 → EQ (−1.5 dB at 180, +3.5 dB at 3.2k, +2.5 dB at 9k) → compressor 3.5:1 at −20 dB → limiter 0.9 → 48 kHz mono.
- **Alignment:** faster-whisper `small.en` int8 word timestamps, then difflib onto the script. **Never pass `initial_prompt`**: it made Whisper skip the opening.
- Character takes are spliced into the quoted spans (0.16 s of air before, 0.14 s after).
- **Outputs:** `words.json` (`[word, start, end, speaker]`; everything is keyed to it), `lines.json`, `lips.json` (30 fps viseme string A E O U M F C L R plus openness).

---

## 4. The cast: realistic people from MakeHuman data

### 4.1 Building characters (`tools/mhbuild.py`, `tools/cast.json`)
- **Data, all CC0 except two CC-BY items** (credit them):
  - the MPFB extension zip from extensions.blender.org, which carries `data/3dobjs/base.obj`, `targets/macrodetails`, `rigs/standard/rig.default.json` and `weights.default.json`
  - `makehuman_system_assets_cc0.zip`, `faceunits01.zip` (52 ARKit face shapes) and `visemes02.zip` (15 Meta visemes), from files.makehumancommunity.org
  - optional packs: suits01–05, hats01–04, shoes01, skins01–03
  - CC BY 4.0: "Male coveralls" by Elvaerwyn, "Patrol cap" by Mindfront
- **Per character:**
  1. macro targets (gender, age, muscle, weight, height, proportions, race; a port of MPFB's interpolation)
  2. detail targets
  3. joints from the `joint-*` vertex-group centroids
  4. default-rig weights (163 bones, top 4 per vertex)
  5. `.mhclo` proxies for eyes, brows, lashes, teeth, tongue, hair and clothes (3 base vertices plus a scaled offset)
  6. `delete_verts` under clothes
  7. face units and visemes stored as sparse morphs with normal deltas
- **Output:** `web/mh/<name>.json` + `.bin`, plus `web/mh/tex/`.
- **`cast.json` options:**
  - `tint`: one-colour clothing over grayscale detail (orange jumpsuit, black robe)
  - `tint2`: two-tone uniforms
  - `hat: 1`: hair tucked under a cap
- **Loader quirks:**
  - The mhclo parser must accept `material` / `vertexboneweights_file` lines between `verts 0` and the vertex lines.
  - The builder flips a proxy whose faces point inward (more than 60% against the body normals).
- **The film-3 cast (20):** prof, prof2 (released outfit), tough, mom, oldcon, judge, lawyer1, lawyer2, guard1–3, captain, cop1, cop2, manager, wife, kid1, kid2, teller, reporter.

### 4.2 Rendering a character (`web/mhchar.js`)
- A SkinnedMesh with **identity rest rotations**, so each bone's local frame is the body's rest frame. Geometry is shared between duplicate actors.
- **Materials:**
  - skin: MeshPhysical with sheen
  - eyes: alpha 0.5 (the cornea is transparent)
  - hair: alphaTest 0.2
- **No ink outline on people.** Character materials get no `userData.ink`; outlines on faces looked like masks.

### 4.3 Acting rig (`web/actor.js`)
- **Arms:** analytic 2-bone IK.
  - Hand targets are relative to the shoulder, in arm-length units, with x = outward (mirrored per side).
  - The elbow pole comes from the rest A-pose.
  - Forearm twist goes on `lowerarm02`; wrist flex, deviation and twist go on `wrist`.
- **Hands:** relax, fist, grip, point, open, flat, cup, shake.
- **Legs:** FK walk, sit (`seatH`), kneel, crawl; `hinge` bends at the hips with feet planted.
- **Spine, head, eyes:** the spine is spread over 5 bones; the head turns toward the look target; eye saccades.
- **Face:** ARKit expressions (`EXPR`): neutral, happy, smug, sly, joy, laugh, sad, crying, angry, furious, shout, surprised, shocked, scared, worried, confused, bored, determined, stern, proud, deadpan, listen, pleading, grin and more. Also blinks, and viseme lip sync from `lips.json`.
- **Poses (`POSES`):** idle, attention, behind (hands behind back), folded, plead, bow, gavelUp/Dn, shrug, laughHold, laughBack, wipeEye, type, handsUp, point, wave, mop, holdMop, flashlight, cuffed, newspaper, sit, lie, kneelDig, crawl, and others.
- **API:**
  - `actor.act([{t, pose, face, look, dur}])`
  - `actor.lip(LIPS.dNN)`
  - `actor.place(x, y, z, t, {yaw, pitch, walk, speed, lookAt})`
  - lying in bed = `pitch: -PI/2`
  - props: `hold(obj, 'L'|'R')` (handle along +Y = thumb side) and `holdTwo()`
- **Placement:** `placeAt(actor, t => {x, y, z, yaw} | null)`. Return `null` to hide.
- **Test harness:** `web/act.html` + `acttest.js`, `lookshot.js` (close-ups), `lineshot.js` (cast line-up). Check hands, face close-ups and full-body poses before staging a scene.

---

## 5. The world (`web/world3.js`), light and look

- **One connected set in metres:** courthouse (courtroom, gallery, holding cell), Main Street, City Bank (lobby, interview desk, vault), alley, prison (cells, corridor, yard, gate), the tunnel and the soil below. The camera can always fly from one place to another.
- **`box()`** builds walls with UVs in metres (`boxGeo` per face), so tiles never shrink.
- **Roofs:** `ROOFS` with footprints. `updateRoofs(cam, force, hideAt)`:
  - Without `force`, a roof hides when the camera is inside its footprint (±2 m) and below roof + 2.2 m.
  - `force = false` hides all roofs.
  - `hideAt = [x, z]` hides only the roof containing that point. Use it for aerials into one building.
- **Light:** golden-hour sun and hemisphere from `world.js`/`sky.js`, HDRI `alps_field`, PCFSoft shadows; per-scene point-light rigs (`rig([...])`) for interiors; warm night window glow.
- **Grade (`post.js`):** keep the defaults (wax grain on, `sharp` 0, warm 0.05, cool 0.35 at night); vignette only for the section view and flashbacks; sepia for flashbacks.
- **Flicker rules (measured):**
  - The cause was view-dependent shimmer from fine tiling textures plus normal maps, amplified by the unsharp mask.
  - Keep grade `sharp = 0`, `normalScale` 0.35, texture LOD bias +0.6 on tiling world textures (`lodBias()`), anisotropy 8.
  - Keep props at metalness ≤ 0.3: shiny shelves mirror the night sky.
  - A polished steel edge near a point light reads as a white bar. Darken it only in that time window.
- **Depth precision:** the depth buffer behaves like **16 bit** (near 0.05), so surfaces 1 cm apart z-fight at about 6 m. Never put two visible parallel surfaces less than about 5 cm apart, and never at the same height.
- **Cut-away "dollhouse" section:**
  - A global clip plane at **x = 46.03** cuts every set along one line (cell → tunnel → alley → vault → street → holding cell): `setSection(sec, 46.03, ACTOR_MATS)`, with `localClippingEnabled` on.
  - The soil is a deep DoubleSide box with its top at −0.36. **Hide the ground plane while the section is on** (`G.far.visible = !sec`), because a plane inside the hollow clipped soil shows through.
  - Never put the plane exactly on a face (white speckle). Move anyone on the cut line to the kept side, or their hollow inside shows.
  - Key section windows to unique words (`secAt(T('under one'), …)`).

---

## 6. The camera: one continuous move that shows what the narrator names

- **Keys:** `K(t, [px, py, pz], [gx, gy, gz], fov, {ease, slerp, fr})`, cubic Hermite (`web/cam.js`).
  - `ease`: zero tangent (start or land softly).
  - `slerp`: across that one segment, the view *direction* turns smoothly while the target distance blends linearly. Use it when a near target (a newspaper 0.66 m away) hands over to a far one.
- **Word markers:** `T('phrase', from)` returns the start of a phrase in `words.json`. It matches the **first** occurrence, so pass `from` for repeated phrases. `LIPS.dNN.t0` gives a line's start.
- **Pacing rules:**
  1. Hold every named thing for at least 1.2 s. Faces stay large (head ≥ 1/6 of frame height in close and medium shots).
  2. **Whips land before the noun.** The move finishes (ease key) as the narrator *starts* the subject word. Hold the previous subject until its last word ends, then move during the next connective words ("But", "Meanwhile", "So for the next month").
  3. Peak transit speed: at most about 35 m/s near the ground; up to about 50 m/s when 15 m or more above everything.
  4. Never route through a wall, a person or a closing door. Go **over** (path above every wall top + 0.5 m), pull back off a wall before rising, cross cell bars above the middle rail, and stay outside a door's swing until it has shut.
  5. Keep keys at least 0.35 m from every wall face.
  6. "X next door": a top-down map about 30 m above the shared wall, roofs hidden.
  7. **In the section view, slide along the cut** (about 14 m out at x ≈ 60, y ≈ 2.7, looking perpendicular to the plane). Never arc high: from 8 m up the camera sees the empty clipped half (cream/blue void).
  8. Aerial into one building: rise steeply first, put the descent key *inside* its footprint, and use `hideAt`.
  9. Leaving an extreme close-up: `ease` the close-up key, add a 0.25 s pull-back key 1 m off the subject (still looking at it) with `slerp: true`, then swoop.
  10. A speaker never leaves the frame during their own line. Move a character to the next set on the first word of the new beat, *while the camera is turning away*, never earlier.
- **Readable props** (headline, classified ad, letter, apology page): draw them on a canvas texture. Each frame, after the actors are placed, put them at a fixed world point and `lookAt(camera)`.
- **Story beats that read:**
  - a brick that slides *toward* the lens to reveal the hole (warm fill light, scrape SFX)
  - a growing gold stash with a clink every ~1 s
  - a cell must have bars
  - no day/night exposure pulse in montages (it reads as flicker)

---

## 7. Events, score and SFX (`audio3.py`)

- `ev(t, 'name', gain)` in `app3.js` → `window.EVENTS` → `audio/events.json`; write `audio/dur.txt` (= TOTAL/30).
  - Every name needs a handler in `audio3.py`, or it is silently dropped.
  - Remove events whose visual was removed.
- **Procedural SFX used in film 3:** whoosh, vault (door slam), gavel, laugh, clap, cheer, gate, cellclank, cuffs, knock, scritch, scrape, dig, crawl, tap, gold (clink), magic, sparkle, paper, sheet, flip, typestop, tick, ding, bell, mop, snore, hum, rats, truck, crash, cardoor, carstart, punch, pour, flash, title, plus `silence` and `humstop` cues.
- **Score:** a procedural score (organ / e-piano / glockenspiel pads) whose sections follow the story's mood. Silence gags work.
- **Mix:**
  - music −19 dB under the voice RMS, ducked 50% under speech
  - ambience −24 dB, also ducked
  - SFX on top
- **Encode** (`encode.sh`): two-pass loudnorm to **−14 LUFS**, TP −1.5, limiter, then x264 `-preset slow -crf 20 -maxrate 10M -bufsize 20M`, AAC 192k, faststart. Film 3 came out at 374 MB, −14.4 LUFS.

---

## 8. Rendering

- **`render_bench.js`:** a headless Chromium worker.
  - `LIST=f1,f2,…` for test frames, or `STRIDE/OFFSET` for interleaved full renders, with `PORT` per worker.
  - `PAGEFILE=/web/index_next.html` renders the test copy (`app3_next.js`) while the main page keeps rendering.
  - It detects a lost WebGL context (black frames of about 13 KB), reloads and retries.
- **`full_render.sh`:** 3 workers, resumable (skips frames already on disk over 10 KB). About 6 s per frame per worker with the cast loaded.
- **`evalpage.js`:** `PAGE=/web/index_next.html PORT=89xx node evalpage.js "<expr>" …` evaluates expressions in the loaded page. Page tools:
  - `camPath()`
  - `stateOnly(t)`
  - `pick3(f, [[nx, ny]])`: what is at a pixel, section-aware
  - `objAt(t, 'paper')`
  - `EVENTS`
- **Re-render scope:**
  - A changed key also changes its neighbours' tangents. Dump `camPath()` from the old page and the new one, diff them (> 5 mm), and pad each changed range by 3–4 frames.
  - Add explicit ranges for every non-camera change (actors, props, roofs, section windows).
  - Delete exactly those frames, rerun `full_render.sh`, and check that untouched frames stay identical.

---

## 9. QA: run before EVERY full render and again after it (`templates/qa/`)

1-per-second contact sheets miss what happens between samples. Run all three scans:

| Tool | What it finds | How |
|---|---|---|
| `clear_probe.js` + `clear_sum.py` | Lens within 0.42 m of any bone of a visible actor, or within 0.3 m of a visible mesh's box (`IN` = inside) | Evaluate in the page via `evalpage.js` (needs `stateOnly`, `secOnAt`). Group into runs, then view the worst frame of each run. |
| `flick.py` | Frame-to-frame flicker: blocks that differ from both neighbours while the neighbours agree (z-fight, popping, roof pop, a one-frame camera jump) | `python3 qa/flick.py frames [first last]`. Whips also score, so view flagged triplets. A real problem is a single-frame spike (often 100+ blocks). |
| `speed_audit.py` | Fast camera segments (> 9 m/s or > 90 °/s) printed with the words spoken during them | `python3 qa/speed_audit.py campath.json audio/words.json`. A segment **fails if a bracketed word names the subject**. |

Also run `lsheet.py` / `fsheet.py` (contact sheets) and full-resolution triplets for every flag.

**Manual review checklist:**
1. camera inside walls, bodies, doors or bars
2. faces too small, or a speaker out of frame
3. the subject not on screen while it is named
4. people vanishing or popping while in frame
5. hands and arms broken in a pose
6. white or blown surfaces, glare bars
7. black frames
8. lip sync and expressions matching each line

**Real bugs from film 3:**
- T() on a repeated phrase switched the section on 2 s early, over a blue void.
- `veh2.js` imported `canvasTex` from the film-2 `town.js` and silently built a whole Dutch town inside the world.
- A `str.replace` with an empty slice inserted text between every character of a file.

---

## 10. Thumbnails (method and evidence in `reference/THUMBNAIL_PLAYBOOK.md` and `THUMBNAIL_RESEARCH.md`)

- **Stage every thumbnail as its own 3D shot.** The user rejected thumbnails cut from film frames.
- **Plates:** use `thumbs3.json` entries for `window.thumbShot`. Fields:
  - `t`: sets the world state
  - `cam`, `tgt`, `fov`
  - `act: {name: {at: [x, y, z, yaw], pose, face, look}}`
  - `props`, `hide`, `sec`
  - lighting: `key` / `rim` as `[x, y, z, intensity, colour]`
  - `exp`, `goldGlow`, `crayon`, `sat`
- Render with `PAGE="/web/thumb.html?w=2560&h=1440" node thumbshot.js thumbs3.json thumbplates [names]`, then compose with `python3 thumbs3_compose.py thumbplates out`. The composer handles the grade, Nunito 900 text with a heavy stroke and shadow, a slight rotation, and arrows.
- **Film-3 set:**
  1. the grinning Professor in court, "DON'T LET ME OUT!"
  2. the cut-away prison → tunnel → bank with gold and an arrow, "BANK / PRISON"
  3. the smug Professor in his cell, hands behind his back, "NOBODY CHECKED"
- **Rules:**
  - 2–3 words that add to the title
  - a face large on one third, text in empty space
  - nothing important bottom-right
  - expressions that fit
  - check every thumbnail at 336×188
- **Lessons:**
  - A prop held toward the lens becomes a huge flat slab (an orange gold bar blended into the jumpsuit). Prefer poses with hidden or simple hands (`behind`, `folded`).
  - A key light near the wall blows it out; lower `key` and `exp` (0.88–0.9).

---

## 11. YouTube upload kit (`out/YOUTUBE_UPLOAD.md`)

- **Files:** video specs, the 3 thumbnails (4K + 720p), `captions_en.srt` (from `words.json`; cues of at most about 38 characters / 7 words).
- **Title + thumbnail pairs:** 3 of them, for Test & Compare.
- **Description:**
  - hook lines
  - spoiler-free chapters from word times
  - "a fictional story told as a fable"
  - "one continuous camera, no cuts"
  - credits: MakeHuman (CC0, plus the two CC-BY items above), Poly Haven (CC0), AI-generated voices
  - 3–4 hashtags; **no `#shorts`** on a long-form video
- **Settings:**
  - Film & Animation
  - not made for kids
  - **altered or synthetic content: Yes** (realistic-looking AI-voiced people; disclosed for film 3)
  - captions SRT
  - end screen

---

## 12. Making a NEW film (checklist)

1. **Assets:** attach the Film-assets repo, copy `3d-realistic-channel/film3-prison/web/mh/` (cast), `assets/` and `assets3/` into the new project, or download and rebuild them (section 1).
2. **Story and voices:** `script.txt` → `narr_chunks.json`; update `CHARS`/`LINES` in `tts2.py`. Run `GK=… python3 tts2.py narr`, then `lines`, then `python3 assemble.py`.
3. **Cast:** add or adjust people in `tools/cast.json` and run `mhbuild.py` (requires the MakeHuman data). Reuse the existing 20 where possible.
4. **World:** extend or replace sets in `world3.js`. Keep `box()` metre UVs, the flicker rules and the depth spacing.
5. **`app3.js`**, section by section:
   1. word markers `T()`
   2. world state per time (sky, night, section windows, roofs)
   3. placements (`placeAt`)
   4. acting (`act`, `lip`, props)
   5. camera keys
   6. lights and rigs
   7. events (`ev`)
6. **Test:** LIST renders of every beat, then `speed_audit.py` and `clear_probe.js`. Fix and repeat until every narrated subject is on screen and nothing passes through anything.
7. **Render:** `full_render.sh`. Then `flick.py` over the whole film and triplet review. Then sound: export events, `dur.txt`, `audio3.py`.
8. **Polish:** fix, re-render only the changed frames (section 8), re-scan.
9. **Deliver:** `encode.sh`, thumbnails (section 10), upload sheet and captions. Push the project (without frames and MP4) to Film-assets `3d-realistic-channel/<film>/`.
10. **Report honestly:** what changed, any fallbacks, and remind the user to rotate any pasted key.

---

## Files in this skill

| Path | Contents |
|---|---|
| `templates/web/` | `app3.js` (story, state, cast, acting, camera, events, QA hooks, `thumbShot`), `app3_next.js` (test copy), `world3.js`, `world.js`, `sky.js`, `post.js`, `cam.js` (Hermite + `ease`/`slerp`), `actor.js`, `mhchar.js`, `veh2.js`, `kit.js`, `motion.js`, `index.html`, `index_next.html`, `thumb.html`, `act.html` + `acttest.js` |
| `templates/` | `tts2.py`, `kokoro_tts.py`, `assemble.py`, `audio3.py`, `dl_assets.py`, `dl_assets3.py`, `render_bench.js`, `evalpage.js`, `full_render.sh`, `encode.sh`, `thumbshot.js`, `thumbs3.json`, `thumbs3_compose.py`, `lineshot.js`, `lookshot.js`, `rshots.sh`, `mksheet.py`, `script.txt`, `narr_chunks.json`, `package.json`, `fonts/` |
| `templates/tools/` | `mhbuild.py` (MakeHuman builder, no Blender), `cast.json` (the 20-person cast) |
| `templates/qa/` | `clear_probe.js`, `clear_sum.py`, `flick.py`, `speed_audit.py`, `fsheet.py`, `lsheet.py`, `rsheet.py` |
| `templates/audio/` | film-3 timing data (`words.json`, `lips.json`, `lines.json`, `events.json`, `dur.txt`), so the example renders as shipped; the voice WAVs are in the Film-assets repo |
| `reference/look/` | 9 frames of the finished film: the target look |
| `reference/thumbnails/` | the 3 final film-3 thumbnails (720p) |
| `reference/THUMBNAIL_PLAYBOOK.md`, `THUMBNAIL_RESEARCH.md` | thumbnail psychology, staging and compositing method, evidence |
