---
name: dutch-story-film-16x9
description: Complete recipe for a 16:9 YouTube animated story film in the "He Ripped Out Every Traffic Light" style (also "The Ka-Thunk Bridge"). The look is a golden-hour ink-and-crayon 3D world in Three.js with 2D cartoon card characters that act, blink and lip-sync to their own voices, filmed by one continuous camera with no cuts. It also covers Gemini "Puck" narration, a procedural score and SFX, MrBeast-style thumbnails and a YouTube upload sheet. Use it whenever the user wants another animated story or explainer video like these, says "make a video like the traffic light / bridge one", or gives a story script for a cartoon YouTube film. Copy templates/ and follow this file exactly.
---

# Animated story film, 16:9: the complete recipe

`templates/` is the **full working source** of the finished traffic-light film (4:58, 8961 frames).
- A new film = copy `templates/`, write the new story, then rebuild the world, cast, camera keys and sound events for it.
- Keep every system, value and rule below. All of them were learned by fixing real failures, so don't "simplify" them away.

---

## 0. What the user wants (non-negotiable taste)

| Topic | What the user wants |
|---|---|
| Format | **16:9, 1920×1080, 30 fps** (not 9:16) |
| Length | 4–5 minutes |
| Colour | The **bridge-film golden-hour look**: warm, matte, real shadows. **Never shiny, whitish or washed-out** (the user rejected that twice). Deep saturated colour was asked for once and then withdrawn. |
| Ground | Roads must **read as roads**: dark asphalt, red bike lanes, warm brick pavements |
| Characters | Strong acting and expressions. Some lines are **spoken by the characters themselves with tight lip sync**. |
| Sound | Good SFX everywhere something happens |
| Hook | Copy the **beats** of the reference short's hook, but never copy its visuals. Reference videos are only loose inspiration. |
| Care | Review **every frame** ("keep eye on each and every aspect, use your brain"). Never ship a frame with the camera inside a wall, a car or a tree. |
| Packaging | After the film: MrBeast-quality thumbnails (3 title + thumbnail pairs) and a YouTube upload sheet with captions |
| Control | "You are the boss, you are the director." Make creative decisions; ask only when something is truly ambiguous. |

The finished examples are in `reference/look/*.jpg` and `reference/thumbnails/`. Match that look.

---

## 1. Machine setup (cloud container, CPU only)

```bash
apt-get install -y mesa-vulkan-drivers libegl-mesa0 libegl1 ffmpeg
pip install numpy scipy soundfile faster-whisper pillow kokoro-onnx yt-dlp
cp -r templates/ myfilm && cd myfilm && npm install three@0.160 @fontsource/nunito
python3 dl_assets.py          # CC0 Poly Haven models, textures and HDRI (about 58 MB)
```

- Playwright and Chromium are usually preinstalled. Run `require('playwright')` with no install step.
- **GPU path:** Chromium on Mesa **lavapipe Vulkan**. Every node command needs these variables:

```bash
export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json LP_NUM_THREADS=1 \
  GLARGS="--use-angle=vulkan --enable-features=Vulkan --disable-vulkan-surface --ignore-gpu-blocklist"
```

- **Smoke test:** `LIST=0,90 PORT=8920 node render_bench.js 0 0 test` should write two JPEGs of about 0.5–1 MB each.
- **Memory:** 16 GB holds **3 render workers**. A 4th worker gets killed for lack of memory.
- **Secrets:** the Gemini key is passed **only** as the env var `GK` (`GK=... python3 tts2.py`). Never write it into a file or print it. Tell the user to rotate any key they pasted into a chat.

---

## 2. Pipeline at a glance

| # | Step | File(s) | Output | Typical time |
|---|---|---|---|---|
| 1 | Script | `script.txt`, `narr_chunks.json` | about 830 words (5 min). Dialogue goes in "quotes". | - |
| 2 | Voices | `tts2.py` (Gemini), `kokoro_tts.py` (fallback) | `audio/nNN.wav` narration chunks, `audio/dNN.wav` character takes | 10 min |
| 3 | Assemble and align | `assemble.py` | `audio/vo.wav`, `words.json`, `lines.json`, `lips.json` | 3 min |
| 4 | World, cast, camera, events | `web/*.js` (mostly `app.js`) | the film as code | most of the work |
| 5 | Review renders | `sheet_render.sh`, `sheets.py`, QA functions | 1 fps contact sheets | 15 min per pass |
| 6 | Sound | `audio_build2.py` (needs `audio/events.json`, `audio/dur.txt`) | `audio/mix.wav` | 1 min |
| 7 | Full render | `full_render.sh` (3 workers) | `frames/00000.jpg …` | about 5 h for 9k frames |
| 8 | Polish re-render | `rerenderList()`, then `rerender.sh` | only the changed frames | 1–2 h |
| 9 | Encode | `encode.sh` | `out/<name>.mp4` (−14 LUFS, under 400 MB) | 10 min |
| 10 | Thumbnails | `preview.js` + `thumb_views.json`, `thumbs2.py` | `out/thumb4k_*`, `thumb720_*`, QA sheet | 1 h |
| 11 | Upload kit | `out/YOUTUBE_UPLOAD.md`, `captions_en.srt` | titles, description, chapters, tags, settings | 20 min |

---

## 3. Script and voice

### 3.1 Writing the script
- **Hook (first 6 s):** one impossible action plus a dare. For example: *"He ripped out every traffic light at the busiest crossing in town, closed his eyes and walked into the traffic backwards."* Then *"You see, he was the town's traffic engineer."*
- **Story shape:**
  1. setup: the status quo, overbuilt
  2. the problem: the same thing keeps going wrong
  3. the authorities do the obvious ("more lights, more signs")
  4. the hero does the opposite, overnight
  5. outrage: residents speak
  6. the explanation with everyday analogies (green light = "the road is yours"; supermarket car park)
  7. the result with numbers
  8. the climax: the hero proves it with his body
  9. "This really happened": name, place, idea
  10. how it spread, its limits ("not every street…"), and the closing line
- **Dialogue** goes inside "double quotes" in the narration. Each quoted line becomes a character take (section 3.3). Use 8–12 lines, short and emotional.
- **Facts:** if the user's numbers can't be sourced, keep them but write "some numbers are simplified" in the description, and tell the user.

### 3.2 Narrator: Gemini TTS, voice Puck (`tts2.py`)
- **Model:** `gemini-2.5-flash-preview-tts`, REST call `generateContent` with `responseModalities: ["AUDIO"]`. The output is 24 kHz 16-bit PCM.
- **Prompt frame:** `# AUDIO PROFILE: Puck, a viral YouTube story narrator. ## DIRECTOR'S NOTES Style: fast, energetic, excited, slightly conspiratorial storyteller… Only speak the transcript below… ## TRANSCRIPT`
- **Chunking:** split the script into about 10 chunks of 70–100 words at paragraph ends (`narr_chunks.json`). Keep the quotes inside the chunks; they get replaced later.
- **Free tier:** a handful of requests per day. On **429**, wait for the daily reset or switch to Kokoro for the character lines (narration should stay Puck). Pro TTS has quota 0 on the free tier.

### 3.3 Characters
- `CHARS` maps a character to a (voice, actor description). The Gemini voices used were:

| Character | Voice |
|---|---|
| Hans | Charon |
| Mayor | Algenib |
| Reporter | Leda |
| Old lady | Sulafat |
| Mother | Despina |
| Grumpy man | Orus |
| Shopper | Callirrhoe |
| Nervous man | Umbriel |
| Sweaty driver | Fenrir |

- **Prompt per line:** `# AUDIO PROFILE: <description> ## DIRECTOR'S NOTES Perform this single line of dialogue in character, as an actor in an animated film…`
- **Kokoro fallback** (`kokoro_tts.py`): the voices, with speed in brackets:

| Character | Kokoro voice (speed) |
|---|---|
| Hans | `bm_george` (0.95) |
| Mother | `af_bella` (1.05) |
| Grumpy man | `am_onyx` (1.0) |
| Shopper | `af_sarah` (1.12) |
| Nervous man | `am_eric` (1.12) |
| Sweaty driver | `am_michael` (1.18) |
| Reporter | `af_heart` (1.0) |

### 3.4 Assembly and alignment (`assemble.py`)
- **Voice chain** (ffmpeg), in order:
  1. silenceremove (start, plus pauses longer than 0.26 s)
  2. `atempo` 1.06 for narration, 1.0 for characters
  3. highpass 75 Hz
  4. EQ −1.5 dB at 180 Hz, +3.5 dB at 3.2 kHz, +2.5 dB at 9 kHz
  5. compressor 3.5:1 at −20 dB
  6. limiter 0.9
  7. 48 kHz mono
- **Alignment:** faster-whisper `small.en` int8 on CPU, word timestamps, then difflib maps the script words onto the ASR words.
  - **Never pass `initial_prompt`.** It made Whisper skip the first 9.5 s.
- **Splicing:** each quoted span in a narration chunk is cut out at its word times (±30 ms). The character take is inserted with 0.16 s of air before it and 0.14 s after.
- **Outputs:**
  - `words.json`: `[word, start, end, speaker]` for every word of the final track. **Everything in the film is keyed to these words.**
  - `lips.json`: per-line lip track at 30 fps: viseme string (A E O U M F C L R), openness from the audio envelope (fast attack, soft release), and emphasis peaks on long or exclaimed words. LEAD is 0.04 s, and lips close (M) on silence inside a word.
  - `lines.json`: line id, character, text, start t0 and end t1.

---

## 4. The world (one connected town, metres, +y up)

The layout constants are `LAY` in `town.js`:

| Item | Value |
|---|---|
| Square | half-size `P = 26` |
| Ring | radius `RC = 8.5` |
| Carriageway | half-width `CW = 3.4` |
| Bike lane | `BK = 1.7` |
| Houses | front setback `HD = 11` |
| Side street | `XST = 66` |
| Supermarket car park | `LOT` |
| Store | `STORE` |
| Highway | `HWY = 232` |

The town contains:
- **Procedural Dutch houses** (`house`, `row`):
  - gables: step, bell, neck, triangle or flat
  - windows with flower boxes; shops with signs and awnings
  - two special buildings: the town hall (clock tower and flag) and the traffic-engineering office "VERKEER"
- **Procedural trees:** instanced and flat-shaded. Never download Poly Haven trees (hundreds of MB).
- **BEFORE group:** the asphalt crossing.
  - raised corner pavements with kerbs
  - traffic-light poles (`POLES`, each with `userData.home`), gantries, a "sign forest" (`SIGNS`), pedestrian railings (`RAILS`), the beeping box
  - road markings drawn on one 4096² canvas (`markCanvas`) with a wipe uniform for the "lines disappear" moment
- **AFTER group:** one flat herringbone-brick square.
  - it is revealed outward from the fountain (`AFTER.uR` discard radius in the shader)
  - a cobble drive ring 6.4–10.8 m from the centre, entry lanes, the fountain with instanced droplets, benches, planters, lamps, a café terrace
- **Interiors:** `room()` builds the engineer's office with a **1:64 tabletop model of the crossing** (the camera dives into it), the council chamber and the mayor's office. Furniture is CC0 glTF.
- **Countryside, windmills, highway**, used for the "not every street" ending.

### 4.1 Ground and material rules (these killed the "whitish" look)
- **Never stack two coplanar surfaces.** The pale patches were a pavement plane z-fighting with the kerb slab underneath.
  - Put each layer at a distinct height: grass −0.06, asphalt 0.005–0.0065, markings 0.014, pavements 0.15, corner tops 0.162.
  - Subdivide large planes (`planeUV` splits into cells of about 18 m), because giant triangles lose depth precision and grass pokes through.
- **Pavements go only beside roads, never under or over them.**
- **Colours (sRGB):**
  - pavers `#7a6656 / #6e5c4f / #84705e / #6a594d / #786252` with joints `#40362f`
  - kerb `#8c8782`
  - asphalt texture tinted `#7e7c90`
  - plaza herringbone texture × `Color(2.3, 1.85, 2.3)` (the photo is dark; this gives warm terracotta)
  - fountain stone `#d6c4a8`
  - road markings `#d9d4c8`, never pure white
- **Matte by default.** Ground materials are `MeshPhysicalMaterial` with `specularIntensity` 0.2–0.3.
  - Car/prop paint: roughness 0.46, clearcoat 0.35, clearcoatRoughness 0.32.
  - Houses: roughness 0.62, clearcoat 0.12.
  - Glossy lacquer everywhere looked plastic and white under the sun.
- **Vehicle lights** are `MeshStandard` with a low emissive (0.25 by day, rising to 2.85 at night via `setVehLights`). Unlit `MeshBasic` lights floated as glowing blobs.
- **Traffic-lamp lenses** use a radial gradient `emissiveMap`: hot core, saturated rim, dark edge. A plain emissive blew out to a white disc. Intensity is about 1.25 by day and 2.75 at night.
- **Unused leftovers:** delete anything inherited from a previous film. Leftover explainer glow meshes sat at the crossing centre as a mystery blob.

---

## 5. Light, sky and post (exact values)

**Renderer:** ACESFilmic tone mapping, exposure from the sky preset (about 0.97–1.0 by day), sRGB output, PCFSoft shadows with a **4096** shadow map.
- The shadow frustum follows the camera target. Its half-size is `clamp(focusDistance × 0.9, 42, 170)`.

**Environment:** HDRI `alps_field` (PMREM). The sky dome is a shader with horizon, mid band and zenith.
- The **mid band is neutral haze**. A straight horizon-to-zenith blend went lavender-pink.

**Sky presets** (`sky.js`), keyed on words: `[[t, preset, blendSeconds]]`. Example: golden → night → dawn → golden → sunset.

| Preset | Sun direction | Sun colour / intensity | Hemisphere (sky / ground, intensity) | Env | Exposure |
|---|---|---|---|---|---|
| golden | (−0.5, 0.52, 0.69) | `#ffcf90` / 2.8 | `#a8c8ff` / `#6a5040`, 0.4 | 0.38 | 1.0 |

Golden sky colours: zenith `#3470d2`, horizon `#ffcc8a`, fog `#e6c098`.
- **`mixP` bug (fixed):** when blending presets, vectors must be lerped as vectors. Blending the sun direction as a colour produced NaN, which meant **no sun and no shadows**.

**Post stack (order matters), all in `post.js`:**
1. **Ink**
   - OutlineEffect, thickness 0.0034, colour (0.06, 0.04, 0.08). It renders into a target with a DepthTexture.
   - Ink only materials with `userData.ink`, and never InstancedMesh.
2. **Depth of field**
   - 20-tap golden-angle gather from real depth: `CoC = |d−focus|/d·aper`, capped at 14 px.
   - Per frame, `focus` = camera-to-target distance and `aper ≈ 22/focus` (0 beyond 40 m).
3. **Bloom:** strength **0.13**, radius 0.35, threshold 1.12. Only lamps glow.
4. **Output pass**
5. **Grade and crayon**
   - unsharp 0.5; vibrance `(1+0.6·(1−chroma))·1.18·sat`; S-curve 0.16; contrast 1.07
   - **highlight shoulder** above 0.72: `hi=max(c−0.72,0); c −= hi − hi/(1+3.2·hi)`. This keeps whites from clipping.
   - crayon wax grain: 9000 diagonal strokes on a 512² canvas plus paper tooth; `c *= 1 + wax·0.30·(1.15−luma)`
   - the grain offset "boils" 8 times per second
   - warm/cool/flash uniforms for scene moods
6. Vignette, then **captions** drawn on a 2D canvas, grouped by speaker.

**Target:** under 0.5% of pixels above 240 luma in any frame. Measure it with PIL on test frames.

---

## 6. Characters (`chars2.js`): 2D cards that act

Each character is a canvas texture on a plane that always faces the camera (yaw), with a ground shadow card.

- **LOOKS:** `{h, wide, coat, shirt, tie, scarf, hat, hair, bald, brows, specs, skin, trouser, …}`. Add looks for new characters. Hans: bald, grey side hair, round specs, blue coat, orange scarf.
- **POSES:** `{L:[shoulder°, elbow°], R:[…], LL:[hip°, knee°], RL:[…], hL, hR, prop}`
  - shoulder 0° means down and + means outward/up; elbow is relative, and − folds toward the chest
  - hands: open, fist, grip, palm, point, two
  - props: letter, bags, sign, jackhammer, report, cane, notebook, …
- **Solve poses with 2-bone IK, never guess.** Upper arm 94 px, forearm 88 px, shoulders at `cx ± bw·0.82`.
  - The **yank** pose (both fists on a pole beside the face) is `L:[118, 84], R:[-66, -35]`.
  - Test any pose with `window.poseTest(['yank', …])` (renders the cards next to a pole stand-in).
- **FACES:** `{lid, low, brow:[inner, outer], pup, mouth, …flags}`
  - mouths: smile, grin, frown, wobble, grimace, shout, laugh
  - flags: `closed` (calm closed eyes), `squeeze` (> < strained eyes), `sweat`, `vein`, `arc`
  - there are about 35 faces: angry, shock, serene, smug, strain, terrified, determined, delighted, …
- **Acting:** `ch.act([{t, pose, face, look:[x, y], dur, nod, shake}])`. Keys blend over `dur`, and blinks and saccades are automatic.
- **Lip sync:** `ch.lip(LIPS.dNN)`.
  - Talking mouth shapes keep the face's emotion (`talk(w, h, tongueUp)` with `emo`).
  - Emphasis adds head bobs and brow lifts.
- **Placement:**
  - `put(ch, x, y, z, t, {walk: phase, back, jolt: tKey, tint, run})`
  - `putIn(ch, vehicle, t)` for drivers; `putOnBike(ch, bike, t)` for riders (pedalling legs)
  - Set the position before any visibility check, or cards render blank on their first frame.
- **`back: true`** draws the back of the head (no face). **Use it whenever the camera is behind a character in an over-the-shoulder shot.** Otherwise a big frontal face blocks the person who is actually speaking.
  - Decide it per frame: `dot(cam − me, other − me) < 0`.
- **Background walkers** fade out within about 1.9–3.1 m of the lens, so no huge cut-off faces.
- **Drawing scale** is a per-card option: `new Char2(look, seed, scale)`. Use 1.5 for the film and **7.5 for thumbnail cut-outs** (3000×7500 px).

---

## 7. Vehicles and traffic

### 7.1 Vehicles (`veh2.js`)
- Types: hatch, van (with logo), bus, truck, bike, scooter (with ladder), stroller, cart.
- `car.place(route, s, {brake, steer})` positions a vehicle along a route by arc length. Bikes take `lean`; a fall uses `fall(t)`.
- Pools are created once (30 hatches, 3 vans, 2 buses, 2 trucks, 12 bikes, 22 walkers) and reused.

### 7.2 Scripted heroes (`app.js`)
- `hero(veh, route, [[t, s], …], t0, t1, {brake: t=>0..1, lean, fall})` keyframes a vehicle's arc length monotonically.
- Use them for every story beat:
  - the T-bone crash on "Brakes, a crunch" (with a hubcap rolling away)
  - the right-turning truck clipping a cyclist
  - a rear-end at amber
  - a near-miss on the zebra
  - the standoff at the fountain
  - eye contact and the two-finger wave
  - the climax passes skimming Hans (`passHans(veh, route, tPass, speed)`, which logs the clearance)
- `sAtX(route, p => condition)` finds the arc length where a route reaches a point.

### 7.3 Routes (`traffic.js`)
- `laneRoute(from, to, kind)` drives on the right, lanes at ±1.7 m and bikes at ±4.25 m.
- **Turn mid-points:** **right turns pull 0.57** (hug the corner on the road), **left turns pull 0.8** (sweep through the middle).
  - A single 0.35 for both sent right-turners over the pavement and through signal poles.
- `ringRoute(from, to, kind, R = 8.5)` keeps the fountain on the left and stores `arcS0/arcS1` (where the route is on the circle).

### 7.4 Simulation (`Sim`): deterministic, precomputed at load at 30 Hz, identical in every worker
- Every agent **yields to anything inside a look-ahead cone** (other agents, heroes, Hans, the camera) and obeys the signals in the BEFORE era.
- Background traffic is spawned with `spawnWindow(t0, t1, mode, every, {bike, routes})`.
  - **Pre-advance** traffic that should already be on screen at t = 0, queued at the red light without overlapping.
- Walkers use `walkWin(t0, t1, routeSet, every)`. Keep routes off any zebra or pavement where a key shot is happening.
- **Roundabout rules** (without them the ring froze into gridlock after a minute):
  1. A circulating vehicle is blocked only by an entering vehicle that is **truly in its lane**.
  2. Entrants commit within 5.2 m of the circle, then follow the same rule.
  3. Entrants give way 5.4 m short of the circle, only to **moving** same-kind traffic in the ring heading for their entry point.
  4. The car ring and the bike ring never block each other.
  5. Pedestrians ignore crossing or opposing pedestrians and walk past vehicles that have stopped for them (speed < 0.6).
- **The camera is an obstacle** (`sim.hero(..., {vehOnly: true})`) whenever it is below 3.4 m, so traffic never drives through the lens.
  - Freeze the camera path the traffic was simulated against into `audio/camkeys_sim.json` (`SIMKEYS`). Later camera polish then never changes the traffic.
  - Verify with a re-render: unchanged frames come out pixel-identical.
- **Veto zones** `VETO = [{t0, t1, x0, x1, z0, z1}]` drop background vehicles that would block a key beat.
  - Agents that get no vehicle from the pool are dropped and the sim re-runs (up to 4 passes).
- **Debug tools:**
  - `window.simJam()` finds seconds with 5+ stopped vehicles near the square
  - `window.jamWhy(t)` prints each stopped agent's blocking chain (agent > blocker > … > HERO / GIVEWAY / CYCLE) and shows the root cause instantly

---

## 8. The camera: one continuous move, keyed to words

- **Keys:** `K(t, [px, py, pz], [gx, gy, gz], fov, {fr, gfr})`, interpolated with Hermite curves.
- **Word markers:** `T('phrase')` gives the start time of a phrase in `words.json`; `L0('d05')` / `L1('d05')` give a dialogue line's start and end.
- **Moving frames:** `FRAMES.name = t => Matrix4`, for example `carG` (ride inside a car), `carEye`, `sco` (scooter), `hans` (walk with Hans), `model` (the 1:64 table model).
  - Tangents are **one-sided across frame switches**, so the camera can dive into the table model and come out in the real street.
- **Look-direction safety:** if the interpolated target collapses toward the camera, slerp the view instead.
- **Rules:**
  1. Never static. Never a hard cut.
  2. Every move lands on its word.
  3. For turns of 120° or more, add a waypoint, or the safety slerp stares at the ground mid-turn.
  4. Inserted waypoints need a `KEYS.sort((a, b) => a.t − b.t)` before the camera is used.
  5. Over-the-shoulder shots use `back: true` on the near character.
  6. Hero vehicles and the speaker stay in the middle two-thirds of the frame.
  7. Point-of-view shots from a driver's eye: hide the driver's own card and keep the roof out of the top of the frame.
- **The hook** (copy the reference's beats, not its images):
  1. green-light close-up
  2. the hero rips the pole out ("RRRIP!", dust, the pole tumbling away)
  3. wide shot of the busy crossing (all lights on green, traffic flowing)
  4. close-up as his eyes close
  5. he walks backwards into the lane while a cyclist and a van skim past
  6. swoop away to the office window on "he was the town's traffic engineer"

---

## 9. Events, score and SFX

- **Events:** `ev(t, 'name')` in `app.js` is exported through `window.events()` to `audio/events.json`. Write `audio/dur.txt` as well (= TOTAL/30).
  - Check that **every event name has a handler** in `audio_build2.py`; unhandled names are silently dropped.
  - Remove events whose visual was removed (an orphan "magic" sparkle once played over nothing).
- **SFX catalogue** (procedural, in `audio_build2.py`): whoosh, rip, clang, screech, crunch, hubcap, bonk, thud, beep, murmur, pop/pops, stretch, whirr, zip, flick, erase, thunk, sparkle, jackhammer, timelapse, bricks, fountain, hmm, paper, ding, boing, rattle, reverse, tick, scooter, hush, truck, bell, title, pins, highway, passby (engine swell), swish (bike).
- **Comic pops:** `pop({t, text, pos, size})` places "RRRIP!", "SCREEECH!", "CRUNCH!", "BEEP!" in 3D.
- **Score:** a procedural Dutch street-organ flavour in 15 sections that follow the story's mood.
  - The music **drops out completely for "then a long silence."** That silence gag is worth keeping in every film.
- **Ambience beds** per scene: birds, soft traffic and bells outdoors; crickets at night; room tone and a clock indoors; the fountain near the square.
- **Indoor reverb** on interior dialogue.
- **Mix:**
  - voice peaks at 0.5
  - music −19 dB under the voice RMS, ducked 50%
  - ambience −24 dB
  - SFX −7 dB
  - hits +5 dB with a sidechain
- **Encode** (`encode.sh`):
  1. two-pass loudnorm to **−14 LUFS**, TP −1.5, then a limiter
  2. x264 `-preset slow -crf 20 -maxrate 10M -bufsize 20M`, AAC 192k, faststart
  - This gives about 10 Mbps and **under 400 MB**, the limit for sending a file back to the user.

---

## 10. Rendering

- **`render_bench.js`** is a headless Chromium worker: `LIST=f1,f2,…` or `STRIDE/OFFSET` (interleaved), `PORT` per worker.
  - **It detects a lost WebGL context** (lavapipe under memory pressure renders pure black at about 13 KB per JPEG). It reloads the page and retries the frame up to 4 times, logging `RETRY`/`FAILED`.
- **`sheet_render.sh <dir>`** renders 1 fps review frames with 3 workers and is resumable. `python3 sheets.py <dir> <prefix>` builds 6×4 contact pages with timestamps.
- **`full_render.sh`** renders all frames into `frames/`, resumable, at about 6 s per frame per worker. That is roughly 5 h for 9k frames on 4 vCPU.
- **`rerenderList()`** (in the page) lists only the frames whose camera path changed, plus frames with a walker near the camera. `rerender.sh` re-renders just those, overwriting `frames/`.
- **Debug runner:** `node dbg.js "<js expr>" [out.jpg]` evaluates any expression in the loaded page. Set `DPORT` to run two at once.
  - `window.DBGCAM = {p, g, f}` overrides the camera; `window.NOINK`, `window.NOCAP` turn off ink and captions.
- **Thumbnail plates:** `RES=3840x2160 node preview.js thumb_views.json plates` (section 12).

---

## 11. QA: every check, every pass

**Automated scans** (run them in the page through `dbg.js`):

| Scan | Finds |
|---|---|
| `occScan2(f0, f1, step)` | Frames where nearby static geometry (wall, roof, tree, pole) fills 18% or more of the view within 1.6 m. A depth pass at 96×54, about 0.26 s per sample. **This catches "camera inside a wall".** |
| `camBlock()` | Camera inside a mesh, or the target occluded |
| `simJam()` / `jamWhy(t)` | Gridlock and its root cause |
| `vehNear(t)` | Vehicles within reach of the lens |
| `findGlow(t)` | Every emissive, additive, metallic or non-tonemapped object near the action: hunts mystery glows |
| `findTransp(t)` / `stackAt(t, x, z)` | Translucent layers, and every surface stacked at a point: hunts z-fighting |
| `pick(t, [[nx, ny]])` / `whoAt(t, nx, ny)` | What object or card is at a screen pixel |
| `rerenderList()` | Which frames a polish pass changed |
| `poseTest([...])` | Renders pose cards for checking |

**Manual review** (the user demands it):
- After every major change, render 1 fps sheets and **look at every page**.
- Then review each 1,000-frame chunk of the final render at 2.5–5 fps.
- Look for:
  1. camera clipping into walls, trees, cars or poles
  2. giant faces or bodies blocking the shot
  3. speakers out of frame or seen from behind when they should face the camera
  4. traffic standing still in a scene that should flow
  5. the story beat not landing on its word
  6. glowing blobs or white patches
  7. pure-black frames (lost context)
  8. lip sync and expressions matching the line

**Lessons (each one was a real bug):**

| Symptom | Cause | Fix |
|---|---|---|
| no sun, no shadows | sun direction blended as a colour (NaN) | `mixP` lerps vectors |
| whitish, shiny image | z-fighting pavement layers; lacquered materials; bloom too strong; no highlight shoulder | layer heights, matte materials, bloom 0.13 / threshold 1.12, shoulder in the grade |
| "there is no road" | pavement planes over the roads | pavements only beside roads |
| mystery glowing blob | leftover explainer meshes from an older film | hide them; scan with `findGlow` |
| white disc instead of a green light | plain emissive lens blowing out | gradient `emissiveMap`, intensity 1.25 |
| camera inside cars | traffic ignored the camera | camera-as-obstacle; `vehOnly` |
| traffic frozen for a minute | roundabout circular yield | priority and give-way rules (section 7.4) |
| right-turners on the pavement | one turn-pull value | right turns 0.57, left turns 0.8 |
| black frames | lost WebGL context | retry and reload in `render_bench.js` |
| first appearance blank | visibility checked before positioning | position first |
| model dive in the wrong place | stale matrix | `updateWorldMatrix(true, false)` |
| comments swallowing code | an inline `// comment` inserted mid-line in a one-line function | use `/* */` or a new line |
| Whisper skipped the opening | `initial_prompt` | none |
| OOM-killed workers | 4 workers | 3 workers |

---

## 12. Thumbnails (full step-by-step in `reference/THUMBNAIL_PLAYBOOK.md`; evidence in `reference/THUMBNAIL_RESEARCH.md`)

**Evidence in short:**
- In an eye-tracking study, viewers gave thumbnails about twice the attention of titles and looked at them first.
- Faces and big text pull the eye.
- Curiosity is a *gap* in partial knowledge (Loewenstein).
- MrBeast's A/B tests: closed mouths gave better watch time.
- YouTube's Test & Compare judges by **watch time**.
- Practitioners agree on: a glance test, one idea, title and thumbnail working as one package, and 3+ options.
- The popular "+38% CTR" style numbers are unverified.

**Recipe:**
1. **Concepts first.** Write down 6–10 ideas and keep 3, each a different lever:
   1. **The impossible image + paradox word.** A heap of ripped-out traffic lights in a pretty square, the smug culprit, "SAFER?!".
   2. **Stakes + face.** Hero calm with his eyes shut next to a car, a panicking driver, "EYES CLOSED".
   3. **The act, with effort.** Hero straining as he yanks a burning green light (ringed in red), "RIPPED OUT".
2. **Stage each one as its own 3D shot.** Don't grab film frames.
   - `thumb_views.json` entries use `extra.THUMB`: `hide` (story cards), `cards` (`{id, look, x, z, pose, face, dir, roll}`), `cars` (`{idx, x, z, heading, face, brake}`), `pole` (`{i, tilt, lift, rubble}`), `pile` (`[[i, x, y, z, rx, ry, rz]]`), `lamp`/`lamps`, `hideRails`, `hideSigns`.
   - Render 4K plates with `RES=3840x2160 node preview.js thumb_views.json plates`.
3. **Cut-outs:** render `{"card": {look, pose, face}}` entries at 7.5× scale (3000×7500 transparent PNGs, perfectly clean edges). Add a `strain` or `smug` face as needed.
4. **Composite** with `thumbs2.py` (helpers in `thumbs.py`):
   - `focus_light`: subject lifted (+12–18% brightness, +8% contrast), surroundings dimmed by 28–30% and desaturated by 20%. This is the MrBeast lighting.
   - `edge_vignette`, plus `glow_spot` on lamps
   - character `cutout` with a white 7 px outline and a soft warm glow (the only effects allowed)
   - `ring` around the key object (thick white plus red)
   - `text`: Nunito 900, white-to-yellow gradient, thick dark stroke, extruded shadow, rotated −2 to −4°
5. **Rules:**
   - **at most 2–3 words**, which must add to the title, never repeat it
   - the main element big and toward the left, the face on the right third, text in empty sky
   - nothing important in the bottom-right corner (duration badge)
   - no clutter: 3–4 elements at most
   - expressions that fit the story, mouths closed or tight
   - honest: every thumbnail is a real moment or object from the film
6. **QA sheet:** check every thumbnail at 640×360, 320×180 and **168×94** (sidebar). Each must read at the smallest size.
7. **Pair titles:** pair 1 is the default; pairs 2 and 3 go into YouTube Studio → Test & compare.

---

## 13. YouTube upload kit (`out/YOUTUBE_UPLOAD.md`)

- **Files table:** video specs and size; thumbnails (4K for desktop, 720p under 2 MB for the phone app); `captions_en.srt`.
- **Captions:** generated from `words.json`. Break lines at punctuation or speaker changes, at most about 38 characters and 7 words per cue.
- **Three title + thumbnail pairs**, with a "how they work together" note for each.
- **Description:**
  - the first two lines are the hook
  - **spoiler-free chapters** taken from word times
  - a short factual paragraph about the real person or idea, plus "some scenes and numbers are simplified"
  - "Made entirely in code… narration and character voices generated with AI text-to-speech"
  - 3 hashtags
- **Tags** (optional).
- **Settings:**
  - category Education
  - altered/synthetic content **No** (clearly animated; the AI voice is disclosed)
  - audience is the user's call (COPPA); this suggests No for a general audience
  - captions: upload the SRT

---

## 14. Making a NEW film from these templates (checklist)

1. **Story:** write `script.txt` (sections 3.1). Split it into `narr_chunks.json` (keep the quotes). Update `LINES` and `CHARS` in `tts2.py`.
2. **Voices:** `GK=… python3 tts2.py narr`, then `GK=… python3 tts2.py lines` (Kokoro for any 429). Then run `python3 assemble.py`.
3. **World:**
   - reuse `town.js`, `props.js` and `veh2.js` for any town, street or traffic story
   - for a different place, keep the systems (procedural buildings, layered ground, materials) and change `LAY`, the special buildings and the props
   - add new LOOKS, POSES and FACES in `chars2.js`
4. **`app.js`**, section by section:
   1. word markers `T()`
   2. world-state timeline (which era is visible, sky keys)
   3. heroes and background traffic
   4. cast and acting (`act`, `lip`)
   5. camera keys
   6. set pieces, pops and events
   7. per-frame placement (`put`)
5. **Review:** 1 fps sheets, then the scans, then fix, repeated until every page is clean. Check the hook frame by frame.
6. **Lock** the camera keys the traffic uses (`camkeys_sim.json`), then run `full_render.sh`.
7. **Sound:** export events, write `dur.txt`, run `audio_build2.py`.
8. **Polish:** scan and review the final frames, fix the camera, `rerenderList()`, then `rerender.sh`.
9. **Deliver:** `encode.sh`, thumbnails (section 12), upload sheet and captions.
10. **Report honestly:** what changed, which voices are fallbacks, any unsourced facts, and that the user should rotate any key they shared.

---

## 15. Film 3 upgrades: REALISTIC 3D people, no flicker, readable camera (source in `templates3/`)

The user rejected the 2D cards ("like thin paper") and asked for real people with real expressions. They also complained about flickering assets and about a camera too fast to show what the narrator says. `templates3/` is the full working source of film 3 ("The Prisoner Who Begged to Stay", 5:02). Use it as the base for any new film.

### 15.1 Realistic cast from MakeHuman data (no Blender needed)
- **Assets (all CC0 except two CC-BY items, credited in the description):**
  - MPFB extension zip from extensions.blender.org (it carries the data: `data/3dobjs/base.obj`, `targets/macrodetails`, `rigs/standard/rig.default.json` and `weights.default.json`)
  - `makehuman_system_assets_cc0.zip`, plus `faceunits01.zip` (52 ARKit face shapes) and `visemes02.zip` (15 Meta visemes), from `files.makehumancommunity.org`
  - optional packs: suits01–05, hats01–04, shoes01, skins01–03
- **Do not run Blender or install `bpy`.** Running a downloaded binary was refused by the permission check. `tools/mhbuild.py` reads the data files directly with numpy.
- **What `mhbuild.py` does, per character:**
  1. Macro targets: gender, age, muscle, weight, height, proportions and race, using a port of MPFB's interpolation.
  2. Extra detail targets.
  3. Joint positions from the `joint-*` vertex-group centroids.
  4. Weights from the default rig (163 bones, top 4 per vertex).
  5. Proxies fitted with `.mhclo`: each vertex is a weighted sum of 3 base vertices plus an offset scaled by x/y/z reference distances. Proxies cover eyes, brows, lashes, teeth, tongue, hair and clothes.
  6. `delete_verts` hides skin under clothes.
  7. Face units and visemes stored as sparse morphs, with normal deltas.
- **Output:** `web/mh/<name>.json` + `.bin`, and textures in `web/mh/tex/`. It builds a character in about 5 s.
- **Cast spec format:** `tools/cast.json`.
  - `tint` makes a grayscale-detail texture tinted with one colour (orange prison jumpsuit, black robe).
  - `tint2` gives two-tone uniforms, rasterised by body height in UV space.
  - `hat: 1` tucks hair under a cap.
- **Loader quirks:** the mhclo parser must accept `material` / `vertexboneweights_file` lines *between* `verts 0` and the vertex lines. Some proxies are wound inside-out; the builder flips a proxy when more than 60% of its faces point against the body normals.
- **`web/mhchar.js`:** builds the SkinnedMesh with **identity rest rotations**, so every bone's local frame is the body's rest frame. Geometry is shared between duplicate actors.
  - Skin: MeshPhysical with sheen.
  - Eyes: alpha 0.5 (the cornea is transparent in the texture).
  - Hair: alphaTest 0.2.
- **`web/actor.js`, the acting rig:**
  - **arms:** analytic 2-bone IK. Hand targets are relative to the shoulder in arm-length units with x = outward (mirrored per side). The elbow pole and hinge come from the rest A-pose. Forearm twist goes on `lowerarm02`; wrist flex/deviation/twist go on `wrist`.
  - **hands:** finger curls per hand shape (relax, fist, grip, point, open, flat, cup, shake).
  - **legs:** FK, with walk, sit (`seatH`), kneel and crawl. `hinge` bends at the hips while the legs stay planted.
  - **spine, head and eyes:** the spine is spread over 5 bones; the neck and head turn toward a look target; eye bones do saccades.
  - **face:** ARKit expressions (`EXPR`), blinks, and viseme lip sync from `lips.json` (A E O U M F C L R → viseme_aa/E/O/U/PP/FF/DD+SS/nn/RR).
  - **props:** `hold(obj, side)` attaches to the palm grip (handle along +Y = thumb side). `holdTwo()` handles two-handed props such as mopping.
  - API: `act([{t, pose, face, look, dur}])`, `lip(track)`, `place(x, y, z, t, {yaw, pitch, walk, speed, lookAt})`.
  - Lying in bed = `pitch: -PI/2`.
- **Test harness:** `web/act.html` + `acttest.js` + `lookshot.js`, and `lineshot.js` for a cast line-up. Always check hands, the face close-up and full-body poses before staging.
- **Ink outlines:** call `inkSetup(scene)`. Character materials have no `userData.ink`, so faces get no outline. Outlines on faces looked like masks.

### 15.2 Flicker rules (measured)
- **The cause** was view-dependent shimmer: fine tiling textures plus normal maps, amplified by the unsharp mask. It was not time-based.
- **The rules:**
  - grade `sharp = 0`
  - `normalScale` 0.35
  - texture LOD bias +0.6 on all tiling world textures (`lodBias()` patches `map_fragment`)
  - anisotropy 8
  - UVs in metres (`boxGeo` scales them per face), so tiles never get tiny
- **Shiny metal** (shelves) reflects the blue night sky. Keep metalness ≤ 0.3 on props.

### 15.3 Camera pacing: show what the narration names
- Hold on every named thing for at least 1.2 s. Close and medium shots must keep faces large: a head should be at least 1/6 of the frame height.
- Never fly through what is being described. Big location changes happen in word gaps or over establishing phrases.
- **Whip pans** happen only in silences between lines (for example the judge ↔ prisoner reverse shots), with a whoosh SFX.
- **Readable props:** headline, classified ad, letter, apology page.
  - Draw them on a canvas texture.
  - Each frame, *after* the actors are placed, position them at a fixed world point and `lookAt(camera)`.
  - Never compute them from an actor's bones before that actor's `place()` has run that frame. Doing so put them at the origin.
- **Cross-section "dollhouse" device**: a global clip plane at x = 46 cuts every set along one line. The line runs through cell, tunnel, alley, vault, street and holding cell.
  - `setSection()` passes the plane to all world and actor materials. `localClippingEnabled` must be true.
  - The soil is a very deep DoubleSide box, so the cut shows earth.
  - Use it for "under the cell, under the alley, under the bank" and for montages across distant places, instead of 40 m/s flights. Wide section shots must still frame people large; push in for each beat.
- **Roofs** hide when the camera is inside a footprint (`updateRoofs`). Force them hidden for "look down into the building" aerials.
- **Whips must LAND before the noun.** "Back in his *cell*", "fixed the guard's *coffee machine*": finish the whip (ease key) by the time the narrator *starts* the word, and hold the place until the next sentence. Hold the previous subject until its last word ends, then whip during the next 2–3 short words. A slow 1.7 s pan that arrives on "machine" fails.
- **Never route a move through a wall, even a fast one.** Go *over* instead: force the roofs hidden for that window and keep the path above every wall top (the prison is 10.4 m, the bank 11.9 m). Check the Hermite path: keys 0.5 s apart over 50 m overshoot, so put `ease` on the landing key.
- **"X next door" means a top-down map.** Put the camera about 30 m above the shared wall, with roofs forced hidden, so both buildings sit in one frame. An oblique aerial hides the far building behind its own wall.
- **A person leaving the frame during their own line is a fail.** "He was the only one with the code" needs the manager on screen. Keep him in place, cuffed and pleading, and move him to the next set during the whip.
- **Car pass-bys:** keep at least 0.8 m from the car's side. Raise the lens if needed, and pause the push-in key until the car's rear has cleared the line of sight. Put a driver in every moving car (`steer` pose, `y = 0.05`, beside the passenger).
- **Camera keys inside a wall.** A key 0.1 m behind a wall face (z −38.6 vs a wall at −38.5) films the wall's inside as a blurry brick foreground. Keep at least 0.35 m from every wall face.
- **Metal glare:** a polished steel edge near a strong point light reads as a white bar. Darken its colour, raise roughness and cut `envMapIntensity` inside that time window only, so other frames stay identical.
- **Re-render scope:** a changed key also changes the Hermite tangents of its neighbours. Re-render from the previous unchanged key to the next `ease` key (or the second key after the change). Make changed state identical to the old code outside those windows, so old and new frames can mix in one strided render without flicker.
  - Don't guess the scope: dump `window.camPath()` from the old page (`index.html`) and the new one (`index_next.html` → `app3_next.js`), diff them per frame (> 3 mm), and pad each changed range by 4 frames. Add explicit ranges for every non-camera change (actors, props, materials, section windows).
  - Verify that untouched frames stay identical: render 5–10 frames outside the ranges with the new code and pixel-diff them against the old frames (mean |Δ| should be 0.0).

### 15.3b Automatic QA that a 1 fps contact sheet misses (run before EVERY full render and again after it)
1-per-second sheets look fine while whips between the samples fly through heads and walls. Two scripts (`templates3/qa/`) catch what the eye misses:
- **`clear_probe.js`: camera clearance, every frame.** Run inside the page through `evalpage.js` (it needs `window.stateOnly = t => setState(t)` and `window.secOnAt = secOn` exported by the app). For each frame it reports:
  - the distance from the lens to every bone of every visible actor (flag < 0.42 m: the lens is in or touching a body);
  - the distance from the lens to the bounding box of every visible static mesh, measured in the mesh's local space (flag < 0.3 m; `IN` = inside the box). It skips the sky sphere and meshes over 200 m, and when the section is on, clipped meshes on the cut-away side.
  - `clear_sum.py` groups the flags into runs. Then look at the worst frame of each run: close bars and door edges are often intentional; a head, an arm or a black wall filling the frame is not.
  - Film 3's first run flagged 45 runs, about 20 of them real: through the hero's shoulder (45, 62 and 126 s), through a guard's and the captain's head, through the vault door while it slammed shut, through the bank and prison walls on fast aerial whips, through the horizontal crossbar of the cell bars at eye height.
- **`flick.py`: frame-to-frame flicker.** On frames downsampled to 192×108 and 6 px blocks it computes `|b − (a+c)/2| − |c − a|/2` for each consecutive triple. Smooth motion and whips cancel out; a block that differs from both neighbours while they agree with each other is flicker (z-fight, popping, shadow-frustum edge). It flags frames with ≥ 3 such blocks. Whips also score, so view the flagged triplets (`i−1, i, i+1`) and judge them.
- **Fix routes:**
  - Cross cell bars *above* the middle rail (y 1.85–2.8) or below it.
  - Go *over* a person (y ≥ head + 0.5) or round the far side, never through.
  - Pull back off a wall before rising over it: a crane straight up the wall face fills the frame with bricks.
  - When a door swings, stay outside its swing radius until it has closed, then push in. This made a better beat: the door slams in front of the lens on "no broken locks".
  - A key that only sits close to a character is fine if the character is behind the lens; check the frame.

### 15.3b2 Camera speed audit against the words (run with the clearance probe)
Fast moves are the user's #1 complaint ("the narrator said it, the camera didn't show it"). Audit them by numbers, not by eye:
- From `window.camPath()` (every 3rd frame), compute lens speed (m/s) and look-direction rate (°/s) for each step. Group the steps where speed > 9 m/s or rate > 90 °/s into segments.
- Print each segment with the words spoken during it, putting the words inside the segment in [brackets]. A segment is fine when its words are connective ("But", "Meanwhile", "So for the next month", "And every night"). It fails when a bracketed word **names the subject** ("to empty the *vault*", "*He applied*", "*his references*").
- Film 3's audit found three fails the 1 fps sheets had passed:
  - left the vault on "five more years to empty the vault" (17 m/s past columns);
  - 0.9 s/42 m whips (68 m/s) on "With the manager locked up";
  - 2.2 s of brick wall and gravel roof on "He applied. They looked at his references."
- **Fix pattern:**
  - Add a hold key at the end of the subject's last word (+0.2 s). Then transit across the connective words, arriving by the next subject word.
  - Keep peak transit speed at or below about 35 m/s near the ground; up to about 50 m/s is fine 15 m or more above everything.
- **Section view transits:** never arc *high* while the cut is on. From 8 m up, the camera sees past the soil box's ends into the empty clipped half (cream/blue void below the horizon).
  - Slide *along* the cut instead: about 14 m out from the plane (x ≈ 60), y ≈ 2.7, target about 1 m above the floors on the kept side, looking mostly perpendicular to the cut. It reads as a dollhouse tracking shot and keeps scenery far from the lens.
- **Aerial down into ONE building:** `updateRoofs(cam, force, hideAt)` takes `hideAt = [x, z]` and hides only the roof whose footprint contains that point. All other roofs stay, so the town doesn't go roofless.
  - Rise steeply off the start point before travelling, so the look line clears nearby walls (wall top + 0.5 m).
  - Put the descent key *inside* the target building's footprint, above its wall top.
- **Moving a character to the next set:** switch their placement on the first word of the new beat, while the camera is turning away. Never switch earlier: the old spot shows empty for a few frames while the camera is still on it.
- **Leaving an extreme close-up** (a newspaper 0.66 m from the lens) straight into a 50 m swoop jumps in one frame, even with `ease`, for two reasons:
  - 13 cm of travel is huge at that distance;
  - the Hermite target races from 0.66 m to 48 m away, so the view swings about 28° in one frame.
- The fix has three parts:
  1. Ease the close-up key (`ease: true`).
  2. Add a 0.25 s pull-back key about 1 m off the subject, still looking at it.
  3. Put `{ slerp: true }` on that pull-back key. In `templates3/web/cam.js`, `slerp` makes the view *direction* turn smoothly (quaternion slerp, smoothstep) across that one segment, while the target distance blends linearly. Use it wherever a near target hands over to a far one.
- Check the turn rate per frame with `objAt(t)` or `camPath()`. The flicker scan flags the jump as a single-frame spike with 170+ blocks.

### 15.3c Depth precision: what flickered in the cut-away view
- The depth buffer behaves like **16 bit** (near 0.05): surfaces 1 cm apart z-fight at about 6 m. **Never** put two parallel surfaces less than about 5 cm apart where the camera can see both, and never at the same height.
- The section view exposes the hidden layers: the soil box top, the ground plane and the floor-slab bottoms. When the soil top and the ground plane were both at y = −0.32, the cut face blinked pale/brown every frame.
  - The fix: the soil top at −0.36, and **hide the ground plane while the section is on** (`G.far.visible = !sec`).
  - Lowering the plane instead does not work: the clipped soil is hollow, so a plane inside it shows through the cut.
- **The cut plane must not sit on a face:** the mattress end at x = 46.00 with the plane at 46.00 clipped per pixel (white speckle noise). The cut now sits at **46.03**.
- **A character cut by the plane shows its hollow inside** (a red-orange blob). During the section, shift anyone lying or standing on the cut line to the kept side (the bed pose moves from x 46.12 to 45.96).
- **`T()` cue on a repeated phrase:** "the spot where" occurs twice. The section came on 2 s early, over a void that rendered as blue night sky. Key cues on a unique nearby word (`T('under one')`), and keep the camera on the kept side of the cut (or looking along it) when the section switches on.

### 15.3d Story beats that read (film 3 fixes)
- **"Behind a brick he'd cut so perfectly it tapped exactly like the others":**
  - Put a low camera under the bed, 0.8 m from the wall.
  - Hide the dark painted wainscot so the brick sits in real brick (give the prop the wall's material and UV scale).
  - Add a warm fill point light (2.2, distance 2.8) for a pool of light.
  - Slide the brick *toward* the lens to show the dark hole, then back in, with a scrape SFX each way and taps on "tapped".
- **"Every night, a little more / the bank kept counting / every Monday, the vault was lighter":**
  - Use a lateral dolly along the section from the courthouse to the tunnel.
  - Show the hero at the stash, with the gold pile growing and a clink every ~1 s.
  - Rise to a teller with a ledger at the shelves, then pull back to show the gaps.
  - No exposure pulse for "a month": a 0.6 Hz day/night pulse reads as flicker.
- **"Innocent man sitting in a cell":** a holding room without bars does not read as a cell. Add a bar row on the cut line during the section.
- **The old vault at night:** objects returning for a later scene must not bring their black steel walls. Hide those meshes and keep only the shelves and the loose tile.

### 15.4 Gotchas met on film 3
- **`veh2.js` imported `canvasTex` from `town.js`**, which silently built the whole film-2 Dutch town inside the new world. Import `canvasTex` from `world3.js` instead.
- **Word lookup `T()` matches the first occurrence.** Repeated phrases need a `from` time, for example `T('A gold bar here.', 200)`.
- **Never `str.replace` with a slice that can be empty.** An empty match inserts the text between every character and destroys the file.
- **Render speed:** about 6 s per frame per worker with 23 MakeHuman actors loaded, so 3 workers take about 4.5–5 h for 9000 frames. Thumbnails render at 2560×1440 *after* the film; rendering during the film slows it.

## Files in this skill
- `templates3/`: film-3 source (realistic MakeHuman cast, actor rig, prison/bank world, section view, audio3.py, thumbshot.js). **Start new films from here.**
- `templates3/qa/`: `clear_probe.js` (camera clearance per frame), `clear_sum.py`, `flick.py` (frame-to-frame flicker scan), `fsheet.py` / `lsheet.py` (contact sheets), `speed_audit.py` (fast camera segments vs the words spoken, section 15.3b2). Run them before and after every full render (section 15.3b).
- `templates3/web/cam.js`: the camera interpolator for film 3. It is the film-2 Hermite keys plus the per-segment `slerp` key option (section 15.3b2); use it instead of `templates/web/cam.js`.
- `templates3/web/index_next.html`: the same page loading `app3_next.js`, for testing fixes with `PAGEFILE=/web/index_next.html` while the old code keeps rendering.

| Path | Contents |
|---|---|
| `templates/web/` | the film: `app.js` (story, timeline, cast, camera, events, QA tools, thumbnail staging) plus `world.js`, `sky.js`, `post.js`, `town.js`, `props.js`, `veh2.js`, `traffic.js`, `chars2.js`, `cam.js`, `kit.js`, `motion.js`, `paths.js`, `pops.js`, `fx.js`, `index.html` |
| `templates/` | `tts2.py`, `kokoro_tts.py`, `assemble.py`, `audio_build2.py`, `dl_assets.py`, `render_bench.js`, `preview.js`, `dbg.js`, `sheet_render.sh`, `sheets.py`, `full_render.sh`, `rerender.sh`, `encode.sh`, `thumbs.py`, `thumbs2.py`, `thumb_views.json`, `script.txt`, `narr_chunks.json`, `package.json`, `fonts/` |
| `templates/audio/` | the traffic film's timing data (`words.json`, `lips.json`, `lines.json`, `camkeys_sim.json`, `events.json`, `dur.txt`), so the example renders as shipped. A new film regenerates all of them (steps 2, 6, 7). |
| `reference/look/` | 8 frames of the finished film: the target look |
| `reference/thumbnails/` | the final 3 thumbnails and their size-QA sheet |
| `reference/THUMBNAIL_RESEARCH.md` | the evidence and sources behind section 12 |
| `reference/THUMBNAIL_PLAYBOOK.md` | thumbnail psychology, design rules, step-by-step staging and compositing, QA, testing, mistakes |
