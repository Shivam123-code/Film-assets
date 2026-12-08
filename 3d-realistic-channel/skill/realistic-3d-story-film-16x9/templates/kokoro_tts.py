# Fallback character voices with Kokoro (local, free, offline) when the Gemini TTS quota is exhausted (429).
# Setup:  pip install kokoro-onnx soundfile
#         download kokoro-v1.0.onnx + voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx releases) into tts_models/
# Usage:  python3 kokoro_tts.py            -> writes audio/<id>.wav for every JOB (same files tts2.py would write)
# Gemini Puck stays the narrator; mixing engines is fine because assemble.py runs every take through the same voice chain.
import soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('tts_models/kokoro-v1.0.onnx', 'tts_models/voices-v1.0.bin')
# id, voice, speed, text  (af_/am_ = American female/male, bf_/bm_ = British). These were the casting choices for the traffic film:
JOBS = [('d02', 'af_bella', 1.05, "My children walk there!"),
        ('d03', 'am_onyx', 1.0, "You've turned a road into a dance floor!"),
        ('d05', 'bm_george', 0.95, "When you treat people like idiots, they'll behave like idiots."),
        ('d06', 'af_sarah', 1.12, "It feels chaotic!"),
        ('d07', 'am_eric', 1.12, "It makes me nervous!"),
        ('d08', 'am_michael', 1.18, "Every time I drive through, my hands get sweaty on the wheel!"),
        ('d09', 'bm_george', 0.95, "Good. That's the point. Nervous drivers watch. Comfortable drivers don't."),
        ('d10', 'af_heart', 1.0, "Weren't you scared?"),
        ('d11', 'bm_george', 0.95, "No. Everyone was watching me. That's the safest place in the world to be.")]
for lid, v, sp, t in JOBS:
    samples, sr = k.create(t, voice=v, speed=sp, lang='en-gb' if v.startswith('b') else 'en-us')
    sf.write(f'audio/{lid}.wav', samples, sr); print(lid, v, round(len(samples) / sr, 2), 's')
