# Thumbnail playbook: psychology and exact technique

Use this for every film. It turns the research (`THUMBNAIL_RESEARCH.md`) into steps.

---

## A. Why people click (psychology)

| Principle | What it means | How to use it |
|---|---|---|
| **The picture is seen first** | In eye-tracking, viewers gave thumbnails about twice the attention of titles and looked at them first | Spend most of the effort on the image. The title supports it. |
| **The 2–3 second decision** | Viewers decide while scrolling | **Glance test:** the whole idea must land in under a second at phone size |
| **Curiosity gap** (Loewenstein) | Curiosity needs *some* knowledge plus a missing piece | Show something familiar in an impossible state (traffic lights in a heap; a man with his eyes shut beside cars). Never show something totally unknown. |
| **Faces pull the eye** | Faces are found almost instantly | One big, clear, emotional face. The emotion must match the story. |
| **Closed or tight mouth** | MrBeast's team: closed mouths won watch time in about 30 A/B tests | Prefer smug, determined, straining or serene faces over open-mouthed shock |
| **Stakes** | Danger and effort make people care | Show a near miss, effort or consequences |
| **Contrast and pattern interrupt** | The feed is busy; contrast stops the thumb | A bright subject on a calmer background, complementary colours |
| **Trust** | The thumbnail must be delivered early in the video | Every thumbnail shows a real moment or object from the film. Never mislead, or watch time drops and YouTube's test punishes it. |
| **Title and thumbnail are one package** | They must complement each other, never repeat | The thumbnail shows (or adds the paradox); the title tells |

## B. Design rules (from the big channels and the Logic Pit video)

1. **One idea.** If it needs explaining, it fails.
2. **3–4 elements at most.** No piles of arrows, circles, tags or icons. Use one ring or arrow only if it points at *the* thing.
3. **Focal point.** Decide what the eye hits first and make it the biggest. Place it toward the **left** (people read left to right), the second element behind it, the face on the **right third**. Use rule-of-thirds intersections.
4. **Colour:**
   - **complementary** pairs: red/green, blue/orange, yellow/purple. The strong colour on the subject, its opposite in the background.
   - or a **split-complementary** trio with one dominant colour
   - white, black and grey for balance
   - this film used yellow and red lights and an orange scarf against blue sky and a blue coat, and red brick against green lamps
5. **Text:**
   - **2–3 words at most**, adding what the title doesn't say
   - heavy, simple font (Nunito 900; or Arial Black, League Spartan, Bangers)
   - a light gradient fill with a thick dark stroke
   - placed in empty sky or a calm area, never over the face or the key object
6. **Effects only where they highlight:** an outline and soft glow on the character cut-out, a glow on lamps, a vignette at the edges. Nothing else.
7. **Clean cut-outs.** Render characters at 7.5× (3000×7500 px) with a transparent background, so there are no jagged edges and no halo.
8. **High resolution.** 3840×2160 master and a 1280×720 copy under 2 MB. Upload from a computer browser (better quality).
9. **Keep the bottom-right corner free** (YouTube's duration badge).
10. **Lighting like MrBeast:** the subject brighter and more contrasty than the world, the world slightly darker and less saturated, so the eye goes straight to the subject.

## C. Step by step

1. **Brainstorm 6–10 concepts** (MrBeast's team makes about 50). Keep 3, each using a different lever:
   - **Paradox:** impossible image + question word ("SAFER?!")
   - **Stakes:** face + danger ("EYES CLOSED")
   - **Action:** the dramatic act + effort ("RIPPED OUT")
2. **Write the matching title for each** so that title + thumbnail = setup + twist.
3. **Stage each one as a purpose-built 3D shot** in `thumb_views.json`. Don't grab film frames; they're never composed for 168 px. Example (the "SAFER?!" heap):
   ```json
   {"name": "R5_pile", "t": 2.5, "p": [25.2,1.25,-17.6], "g": [19.4,1.35,-11.6], "f": 42,
    "extra": {"THUMB": {"hide": ["hansF"], "hideRails": true, "hideSigns": true, "lamps": {"A":"r","B":"g"},
      "pile": [[0,19,0.32,-9.9,0,0.3,-1.45], [1,22.1,0.38,-8.8,0,0.9,1.35]], "cards": []}}}
   ```
   - Staging keys: `hide`, `cards`, `cars`, `pole`, `pile`, `lamp`/`lamps`, `hideRails`, `hideSigns`.
   - Then run `RES=3840x2160 node preview.js thumb_views.json plates`.
4. **Render the character cut-outs** with `{"name": "C_hans_smug", "card": {"look": "hans", "pose": "cross", "face": "smug"}}`. Add new faces in `chars2.js` if needed: `strain` (> < eyes, gritted teeth, sweat, vein) was made for the "RIPPED OUT" thumbnail.
5. **Composite** in `thumbs2.py`:
   ```python
   im = Image.open('plates/R5_pile.jpg').crop(...).resize((W, H)); im = ImageEnhance.Color(im).enhance(1.2)
   im = focus_light(im, cx, cy, r, gain=0.16, dim=0.30)    # subject up, world down
   im = glow_spot(im, x, y, 170, (255,40,30), 150)          # lamp glow
   im = edge_vignette(im, 95)
   c, pad, s = cutout('hans_smug', 1080, crop_h=0.64)       # white 7 px outline + warm glow
   im = T.put(im, c, (W - c.width + 60*S, H - c.height + 30*S))
   im, _ = T.text(im, 'SAFER?!', (34, 22), 168, rot=-4, top=(255,255,255), bot=(255,214,40))
   ```
6. **QA sheet:** each thumbnail at 640×360, 320×180 and 168×94. Ask of each:
   - Does it read at 168 px?
   - Is it one idea?
   - Is the face clear?
   - Is the text readable?
   - Is anything covering the subject?
   - Is the bottom-right free?
7. **Test:** upload pair 1 as the default and add pairs 2 and 3 in YouTube Studio → Test & compare. Don't touch the thumbnails for up to 2 weeks. The winner is judged on **watch time**.

## D. The three thumbnails made for the traffic film (`reference/thumbnails/`)

| # | Thumbnail | Title | Lever |
|---|---|---|---|
| 1 | Heap of ripped-out traffic lights (one still glowing red) in a pretty Dutch square; Hans smug on the right; "SAFER?!" in the sky | This Town Ripped Out Every Traffic Light | Paradox / curiosity gap |
| 2 | Hans smiling with his eyes shut, a car right next to him, a terrified driver; "EYES CLOSED" | This Engineer Walked Backwards Into Traffic. On Purpose. | Stakes + face |
| 3 | Hans straining (> < eyes, gritted teeth) as he yanks a burning green light, ringed in red; "RIPPED OUT" | Why Removing Traffic Lights Made a Town Safer | Action + effort, searchable title |

## E. Mistakes to avoid
- Grabbing a random film frame (bad composition, tiny subjects).
- A shocked open mouth on every thumbnail.
- Text that repeats the title.
- More than 3 words, or text over the face.
- Effects on everything.
- Low-resolution or jagged cut-outs.
- Misleading images.
- Clutter: 5+ elements, several arrows and circles.
- Ignoring the 168 px sidebar size.
- Copying another channel's thumbnail. Use the *principles*, not the picture.
