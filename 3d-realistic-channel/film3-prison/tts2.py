# Narration (Puck, long chunks incl. quoted lines) + separate character takes for every quoted line (spliced in later).
# Key only via env GK; never written to disk.
import os, json, base64, urllib.request, numpy as np, soundfile as sf, time, sys
MODEL = os.environ.get('TTSM', 'gemini-2.5-flash-preview-tts')
URL = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key=' + os.environ.get('GK', '')
NARR = """# AUDIO PROFILE: Puck, a viral YouTube story narrator.
## DIRECTOR'S NOTES
Style: fast, energetic, playful, slightly conspiratorial American storyteller telling a clever heist story with a twist. Punchy rhythm, crisp emphasis on surprising words, quick pace, very short pauses. Lists are rapid-fire. Lean in and drop to a hushed, sneaky voice for secrets ("Scritch. Scritch. Scritch."), land the reveals with a grin in the voice.
Only speak the transcript below. Do not read these notes or headings.
## TRANSCRIPT
"""
CHARS = {
 'tough':     ('Alnilam',     "A rough, tough prisoner in a courtroom, angry and desperate, barking his plea at the judge."),
 'mom':       ('Achernar',    "A tearful young mother in prison, pleading with the judge, voice cracking."),
 'oldcon':    ('Algenib',     "A tired, gravelly old prisoner, weary and pleading softly."),
 'prof':      ('Iapetus',     "The Professor: a polite, gentle, well-spoken prisoner in his fifties. Earnest, humble, a tiny secret smile in his voice. Plain and sincere, no theatrics."),
 'judge':     ('Rasalgethi',  "An old, dry, bored judge who has seen everything. Deadpan, unbothered, a little amused, slow."),
}
LINES = [  # id, character, text   (narration keeps the same words in quotes; these takes replace them)
 ('d01', 'tough', "Let me out."),
 ('d02', 'mom', "Let me see my kids."),
 ('d03', 'oldcon', "Let me go home."),
 ('d04', 'prof', "Please, Your Honor. I'm not ready."),
 ('d05', 'judge', "Fine, five more years."),
 ('d06', 'prof', "I've already got a job."),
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
