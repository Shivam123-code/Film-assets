# Film 5 (2D crayon channel): "The Firecracker"

A 4:20 animated story (16:9, 1920×1080, 30 fps) about Gus, a 1913 oil-field "well shooter" who blows out a burning well with a drum of nitroglycerin on a pole, his boss Hale, and the real history behind the trick (Karl and Myron Kinley, Red Adair, Kuwait 1991).

Built from the film 4 code (`../film4-stilts`): same post stack, sky, camera, pops and the RC cut-out characters in `web/rc/`.

## What's here
| Path | What it is |
|---|---|
| `script.txt`, `narr_chunks.json` | The script and its 10 narration chunks |
| `tts2.py` | Gemini TTS: Puck narration + character takes (Hale = Orus, Gus = Charon). Key only via env `GK`; model via env `TTSM` |
| `assemble.py` | Voice chain, Whisper alignment, splices the character takes into the narration → `audio/vo.wav`, `words.json`, `lips.json`, `lines.json` |
| `web/field.js` | The world: Taft oil field (terrain, derrick grid, hero derricks W1/W2/W0, camp, wagons, tanks, pipeline, steam crane + cap, candle gag, Kuwait plain) |
| `web/fire.js` | Fire FX: billboard flames, smoke/steam/dust/embers, hose streams, gas column, blast + shock, burning oil runs |
| `web/props5.js` | Pole + nitro drum, torpedo, explainer candle, fire triangle, shock sphere |
| `web/rc/well_cast.js` | Cast looks: Hale (+ sooty), Gus (+ soaked), crew 1–6, Karl, Alexander, Myron, Kinley, Adair |
| `web/app5.js` | The film: word markers, cast schedule, SFX events, pops, every camera key, `renderFrame` |
| `web/post.js` | Post stack; adds `sepia` (1913 recap) and `smoke` (fly-through-smoke wipe to Kuwait) to the grade |
| `audio5.py` | Score (ragtime piano + tuba, tension pads, brass stings) + SFX + mix → `audio/mix.wav` |
| `audio/` | Narration chunks, character takes, `vo.wav`, `words/lips/lines/events.json`, `dur.txt`, `mix.wav` |
| `thumbs5.py`, `plates5/` | Thumbnail composer and its staged 4K plates (`P_A`, `P_B`, `P_C1`, `P_C2`) |
| `make_captions.py` | `out/captions_en.srt` from `audio/words.json` |
| `out/` | Thumbnails (4K + 720p), `YOUTUBE_UPLOAD.md`, `captions_en.srt`, the MP4 (Git LFS) |

## Restore and render
1. Copy this folder, then link `node_modules` (three@0.160 + playwright) and `assets` (Poly Haven HDRI/textures from `dl_assets.py`).
2. Check shots: `./runshots.sh OUTDIR 12.5 100.5 203.5` (3 workers, contact sheet).
3. Clearance probe: `PAGE=/web/index5.html node evalpage.js "window.T0=0;window.T1=260;window.DT=0.25" "$(cat qa_probe.js)"`.
4. Full render: `TOT=7812 ./full_render.sh` (resumable; about 75 min with 3 workers). Launch it with `setsid nohup` so a tool timeout can't kill it.
5. `python3 audio5.py`, then `./encode.sh`.

## Lessons from this film
- Gemini TTS free tier: 10 requests per day per model. `gemini-3.8-flash-tts` has its own quota and the same voices; its Orus take matched the 2.5 takes' pitch. A one-word line ("Boss.") was cut from the same character's earlier take.
- Big location jumps: a fly-through-smoke wipe (grade `smoke` uniform) or a tilt up to open sky hides the move; never a 50 m whip in one second.
- Field derricks need keep-outs around every shot path (`keep()` in `field.js`), and the hero derrick's engine shed can be turned (`heroDerrick` rotation) to clear a dialogue background.
- A sitting character needs a seat prop placed behind the card plane (away from the camera), or the seat covers the legs.
- Hide the story's props (cap, tipped crane) in the "this part is real" recap.
