# Film assets: two YouTube channels

This private repository keeps everything needed to make more films without rebuilding from scratch. Start a new Claude Code session with this repository selected. **The two channels have different styles, so never mix them.**

| Folder | Channel | Look |
|---|---|---|
| `2d-crayon-channel/` | 2D crayon cartoon channel ("traffic light", "bridge" films) | ink-and-crayon 3D world with **2D cartoon card characters** |
| `3d-realistic-channel/` | Realistic 3D channel ("The Prisoner Who Begged to Stay") | **realistic 3D people** (MakeHuman cast) with real expressions |

## 2d-crayon-channel/

- `skill/dutch-story-film-16x9/` and `.zip`: the skill for this channel. It is the same version that is installed in the Claude account (6 December 2026).

## 3d-realistic-channel/

- `skill/realistic-3d-story-film-16x9/` and `.zip`: the skill for this channel: the full recipe, code templates, QA tools, thumbnail method and reference frames. Upload the zip to claude.ai (Customize → Skills) as its **own** skill.
- `film3-prison/`: the complete working project of "The Prisoner Who Begged to Stay" (5:02, 16:9).

| Path | Contents |
|---|---|
| `web/mh/` | **the 20 built 3D characters** (json + bin + textures) |
| `web/*.js` | world, acting rig, camera, post and app code |
| `assets/`, `assets3/` | CC0 Poly Haven models, textures and HDRI |
| `audio/` | narration and character takes, `vo.wav`, `mix.wav`, `words.json`, `lips.json`, `lines.json`, `events.json` |
| `tools/` | `mhbuild.py` + `cast.json` (rebuild or extend the cast) |
| `qa_final/` | QA scripts: flicker scan, camera clearance, camera speed audit |
| `thumbplates/`, `out/` | thumbnail plates, final thumbnails, YouTube upload sheet, captions |

### Not stored

- the rendered frames (4.5 GB): rebuild with `full_render.sh`
- the final MP4 (374 MB, over GitHub's 100 MB file limit): rebuild with `encode.sh`
- the MakeHuman source data (about 3.4 GB): only needed for brand-new characters; the skill's section 4.1 lists the downloads

### Restore film 3 in a new session

```bash
cp -r 3d-realistic-channel/film3-prison ~/prison && cd ~/prison
npm install three@0.160 @fontsource/nunito
apt-get install -y mesa-vulkan-drivers libegl-mesa0 libegl1 ffmpeg
pip install numpy scipy soundfile pillow faster-whisper
```

Smoke test (the GPU variables are in the skill, section 1):

```bash
LIST=0,90 PORT=8920 node render_bench.js 0 0 test
```

## Credits

- **3D characters:** built from MakeHuman assets (CC0, makehumancommunity.org). Two community assets are CC BY 4.0:
  - "Male coveralls" by Elvaerwyn
  - "Patrol cap" by Mindfront

  Keep this credit wherever the characters are used or shared.
- **Textures, models and HDRI:** Poly Haven (CC0).
- **Narration and character voices:** AI-generated.

API keys are never stored in this repository. The Gemini key is passed only as the environment variable `GK`, at run time.
