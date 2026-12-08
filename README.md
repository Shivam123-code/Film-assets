# Story film assets

This repository keeps the animated story films and their reusable assets, so a new Claude Code session can pick them up without rebuilding anything. Start a new session with this repository selected.

## What is here

| Folder | Contents |
|---|---|
| `skill/` | The `dutch-story-film-16x9` skill: the full recipe (`SKILL.md`), all code templates and the QA tools. `dutch-story-film-16x9.zip` is the same skill, ready to upload to claude.ai (Customize → Skills). |
| `film3-prison/` | The complete working project of **"The Prisoner Who Begged to Stay"** (5:02, 16:9). Its contents are listed below. |
| `film3-prison/web/mh/` | **The 21 built 3D characters.** These are realistic MakeHuman people with face shapes and visemes, used by `web/mhchar.js` and `web/actor.js`. |
| `film3-prison/assets3/` | CC0 textures, models and HDRI from Poly Haven. |
| `film3-prison/audio/` | Narration and character takes, `vo.wav`, `mix.wav`, `words.json`, `lips.json`, `lines.json` and `events.json`. |
| `film3-prison/out/` | Thumbnails (4K + 720p), the YouTube upload sheet and the captions. |
| `film3-prison/thumbplates/` | The staged thumbnail plates, before text was added. |

`film3-prison/` holds:
- the code (`web/app3.js`, `web/world3.js`, `web/cam.js`, `web/actor.js`)
- the cast (`web/mh/`)
- the downloaded assets (`assets3/`)
- the voices and sound (`audio/`)
- the render and encode scripts
- the QA scripts (`qa_final/`)

## Not stored here

- **The rendered frames** (4.5 GB). Rebuild them with `full_render.sh`.
- **The final MP4** (374 MB). It is over GitHub's 100 MB file limit. Rebuild it with `encode.sh` after rendering.
- **The MakeHuman source data** (about 3.4 GB). It is only needed to build *new* characters. `skill/.../templates3/tools/mhbuild.py` and `cast.json` rebuild the cast, and `SKILL.md` section 15.1 lists the downloads.

## Restore in a new session

```bash
cp -r film3-prison ~/prison && cd ~/prison
npm install three@0.160 @fontsource/nunito
apt-get install -y mesa-vulkan-drivers libegl-mesa0 libegl1 ffmpeg
pip install numpy scipy soundfile pillow faster-whisper
```

Then follow `skill/dutch-story-film-16x9/SKILL.md`. A smoke test renders two frames:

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
