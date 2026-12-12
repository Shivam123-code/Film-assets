# Narration (Puck, long chunks incl. quoted lines) + separate character takes for every quoted line (spliced in later).
# Key only via env GK; never written to disk.
import os, json, base64, urllib.request, numpy as np, soundfile as sf, time, sys
MODEL = os.environ.get('TTSM', 'gemini-2.5-flash-preview-tts')
URL = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key=' + os.environ.get('GK', '')
NARR = """# AUDIO PROFILE: Puck, a viral YouTube story narrator.
## DIRECTOR'S NOTES
Style: fast, energetic, playful, slightly conspiratorial American storyteller telling a folk tale with a twist, about a desert town on stilts and a river nobody believed in. Punchy rhythm, crisp emphasis on surprising words, quick pace, very short pauses. Lists are rapid-fire and playful. Build real tension for the night of the flood (quieter, slower for the flicker of lightning and the ladders going up), then a big warm payoff.
Only speak the transcript below. Do not read these notes or headings.
## TRANSCRIPT
"""
CHARS = {
 'trader':   ('Fenrir',    "A loud, jolly caravan trader on a camel, laughing so hard he can barely speak, mocking and teasing. Big belly laugh in the voice."),
 'youth':    ('Leda',      "A curious, impatient teenage girl in a desert village, asking her elders for the hundredth time, a little exasperated."),
 'elder':    ('Algenib',   "A very old, calm, gravelly village elder. Slow, quiet, completely certain, a little mysterious. Plain, simple delivery."),
 'merchant': ('Orus',      "A rich, pompous, booming merchant, delighted with himself, grand and theatrical, laughing at the poor folk on their ladders."),
 'cheeky':   ('Umbriel',   "A cheeky young shopkeeper calling up to an old man on a ladder, friendly but teasing."),
 'elder2':   ('Algenib',   "The same very old, calm village elder, now dry and quietly amused, leaning over his railing at a soaking-wet rich man floating past. Deadpan, tiny smile in the voice."),
}
LINES = [  # id, character, text   (narration keeps the same words in quotes; these takes replace them)
 ('d01', 'trader', "Look, a town on tiptoes! What are you scared of, the sand?"),
 ('d02', 'youth', "Why the stilts? Why the rule?"),
 ('d03', 'elder', "Because the river remembers."),
 ('d04', 'merchant', "Why climb when you can walk? Why live like a bird when you can live like a king?"),
 ('d05', 'cheeky', "Need a hand, Grandpa?"),
 ('d06', 'elder2', "Need a hand?"),
]
def call(prompt, voice, out):
    body = json.dumps({"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}).encode()
    for a in range(6):
        try: r = json.load(urllib.request.urlopen(urllib.request.Request(URL, body, {'Content-Type': 'application/json', 'User-Agent': 'tts-client/1.0'}), timeout=300)); break
        except Exception as e: print('retry', out, str(e)[:120], getattr(e, 'read', lambda: b'')()[:200], flush=True); time.sleep(15 * (a + 1))
    else: raise SystemExit('TTS failed ' + out)
    raw = base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    if raw[:4] == b'RIFF': raw = raw[44:]
    pcm = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    sf.write(out, pcm, 24000); print(out, round(len(pcm) / 24000, 2), flush=True); time.sleep(5)
if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    CH = json.load(open('narr_chunks.json'))
    if what in ('all', 'narr'):
        for i, t in enumerate(CH):
            if len(sys.argv) > 2 and str(i) not in sys.argv[2:]: continue
            call(NARR + t, 'Puck', f'audio/n{i:02d}.wav')
    if what in ('all', 'lines'):
        for lid, ch, t in LINES:
            if len(sys.argv) > 2 and lid not in sys.argv[2:]: continue
            v, desc = CHARS[ch]
            call(f"# AUDIO PROFILE: {desc}\n## DIRECTOR'S NOTES\nPerform this single line of dialogue in character, as an actor in an animated film. Natural, expressive, no announcer voice.\nOnly speak the transcript below. Do not read these notes or headings.\n## TRANSCRIPT\n{t}", v, f'audio/{lid}.wav')
