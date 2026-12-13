# Narration (Puck, long chunks incl. quoted lines) + separate character takes for every quoted line (spliced in later).
# Key only via env GK; never written to disk.
import os, json, base64, urllib.request, numpy as np, soundfile as sf, time, sys
MODEL = os.environ.get('TTSM', 'gemini-2.5-flash-preview-tts')
URL = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key=' + os.environ.get('GK', '')
NARR = """# AUDIO PROFILE: Puck, a viral YouTube story narrator.
## DIRECTOR'S NOTES
Style: a gripping true-story telling, fast and energetic, slightly conspiratorial, with a wry smile on the jokes ("A birthday candle taller than a church") and real tension on the fire. Punch the short lines ("Day one. Day five. Day nine."), whisper-quiet on "And then... silence.", proud and warm on the true ending. Lines in quotation marks will be replaced by the characters' own voices: read them plainly.
Only speak the transcript below. Do not add anything.
## TRANSCRIPT
"""
CHARS = {
 'hale':  ('Orus',   "Hale, a gruff, sunburnt 1913 oil-field boss with a cigar voice: loud, mocking, used to being obeyed. When beaten, the pride cracks into grudging respect."),
 'gus':   ('Charon', "Gus, a quiet, steady well shooter who handles explosives for a living: calm, dry, a little smile in the voice, never raises it, completely sure of himself."),
}
LINES = [  # id, character, text   (narration keeps the same words in quotes; these takes replace them)
 ('d01', 'hale', "Morning, Firecracker. Blown yourself up yet?"),
 ('d02', 'gus',  "Not yet, boss."),
 ('d03', 'hale', "Give it time."),
 ('d04', 'gus',  "Boss. I can blow it out."),
 ('d05', 'hale', "You hear that? The Firecracker wants to fight a fire... with a bomb."),
 ('d06', 'gus',  "It's not a bomb, boss. It's a breath."),
 ('d07', 'hale', "Get him out of here."),
 ('d08', 'hale', "Get me the Firecracker."),
 ('d09', 'gus',  "Everybody back. Way back."),
 ('d10', 'hale', "Firecracker."),
 ('d11', 'gus',  "Boss."),
 ('d12', 'hale', "Next time a well catches fire... you're the first man I call."),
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
