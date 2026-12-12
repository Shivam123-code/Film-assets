# Film 4 (2D crayon channel): "The Town on Stilts"

5:06, 16:9, 1920x1080, 30 fps. A desert town on stilts, a merchant's palace in the dry riverbed, and the flash flood.
The final MP4 (385 MB) is too big for GitHub; the user has it.

## What's here
- `web/`: the film page (`index4.html` → `app4.js`).
  - World: `desert.js`, `flood.js`, `storm.js`, `animals.js`, `props4.js`.
  - The skill's cut-out characters ported to vanilla three: `web/rc/` (`charparts.js`, `rig.js`, `faceLight.js`, `desert_cast.js`).
- `audio/`: narration chunks (Puck) and character takes `d01`–`d06`; `words`/`lips`/`lines`/`events` json; `mix.wav`.
  - `assemble.py` rebuilds the voice track; `audio4.py` rebuilds the score, SFX and mix.
- `out/`: thumbnails (4K + 720p), `YOUTUBE_UPLOAD.md`, `captions_en.srt`.
  - `plates4/` holds the staged 4K thumbnail plates; `thumbs4.py` composes them.

## Restore
1. Run `npm i three@0.160` (or symlink `node_modules`).
2. Run `python3 dl_assets.py` to fetch the HDRI into `assets/`.
3. Use the lavapipe environment variables from the crayon skill.
4. Render with `TOT=9183 bash full_render.sh`, then `bash encode.sh`.

## Tools
- `runshots.sh OUTDIR t1 t2 ...` renders quick test shots at chosen times.
- `qa_probe.js` checks camera clearance (camera inside or blocked by geometry).
- `window.THUMB` stages thumbnail shots (sky, flood, people).

## Lessons
- three r160 ignores `scene.environmentIntensity`. `sky.js` scales each material's `envMapIntensity` instead; without that, night looked like day and everything looked washed out.
- Keep the camera in open space (the riverbed) and route long moves above the roofs.
- Place props that the narration names (goats, hens, well) where the camera can see them from the open bed.
