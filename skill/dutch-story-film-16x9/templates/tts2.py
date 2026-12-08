# Narration (Puck, long chunks incl. quoted lines) + separate character takes for every quoted line (spliced in later).
# Key only via env GK; never written to disk.
import os, json, base64, urllib.request, numpy as np, soundfile as sf, time, sys
MODEL = os.environ.get('TTSM', 'gemini-2.5-flash-preview-tts')
URL = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key=' + os.environ.get('GK', '')
NARR = """# AUDIO PROFILE: Puck, a viral YouTube story narrator.
## DIRECTOR'S NOTES
Style: fast, energetic, excited, slightly conspiratorial American storyteller telling a wild true story about a Dutch traffic engineer. Punchy rhythm, crisp emphasis on surprising words, quick pace, very short pauses. Lists are rapid-fire and playful. Sound effects words like "Brakes, a crunch" are delivered with relish; "a long silence" drops to a hush. The ending slows down and lands warmly.
Only speak the transcript below. Do not read these notes or headings.
## TRANSCRIPT
"""
CHARS = {
 'hans':     ('Charon',    "Hans, a calm, warm, wry Dutch traffic engineer in his fifties with a light Dutch accent. Unhurried, amused, completely sure of himself. A small smile in the voice. Plain, simple delivery, no theatrics."),
 'mayor':    ('Algenib',   "The mayor of a small Dutch town, an older man, very polite and very nervous, speaking slowly and carefully as if to someone who might have gone mad. A gentle hesitation after the first word."),
 'reporter': ('Leda',      "A young newspaper reporter, breathless and amazed, a little shaky after watching something terrifying. Wide-eyed disbelief."),
 'oldlady':  ('Sulafat',   "An elderly woman, shrill, outraged and dramatic, shaking her finger. Fast and indignant."),
 'mother':   ('Despina',   "A worried, protective young mother, indignant and close to tears, very emphatic."),
 'grumpy':   ('Orus',      "A grumpy, sarcastic middle-aged man, outraged and theatrical, mocking. Big emphasis on 'dance floor'."),
 'shopper':  ('Callirrhoe',"A flustered woman holding shopping bags, exasperated and fast."),
 'nervous':  ('Umbriel',   "An anxious man with a nervous little laugh, speaking quickly."),
 'sweaty':   ('Fenrir',    "A panicky, sweaty driver gripping his steering wheel, fast, comic, voice rising to a squeak at the end."),
}
LINES = [  # id, character, text   (narration keeps the same words in quotes; these takes replace them)
 ('d01', 'oldlady', "Somebody's going to die!"),
 ('d02', 'mother', "My children walk there!"),
 ('d03', 'grumpy', "You've turned a road into a dance floor!"),
 ('d04', 'mayor', "Are you... feeling all right?"),
 ('d05', 'hans', "When you treat people like idiots, they'll behave like idiots."),
 ('d06', 'shopper', "It feels chaotic!"),
 ('d07', 'nervous', "It makes me nervous!"),
 ('d08', 'sweaty', "Every time I drive through, my hands get sweaty on the wheel!"),
 ('d09', 'hans', "Good. That's the point. Nervous drivers watch. Comfortable drivers don't."),
 ('d10', 'reporter', "Weren't you scared?"),
 ('d11', 'hans', "No. Everyone was watching me. That's the safest place in the world to be."),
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
