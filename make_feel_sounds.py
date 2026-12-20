"""Writes the two combat-feel layers (thud, ash) into assets/audio. Run: python tools/make_feel_sounds.py (needs numpy)"""
import wave, numpy as np
SR = 22050
rng = np.random.default_rng(5)
def save(name, x):
    x = np.clip(x, -1, 1); a = (x*32767*0.9).astype('<i2')
    with wave.open(f'assets/audio/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())
def lowpass(x, k):
    out = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s += k*(v-s); out[i] = s
    return out
t = np.arange(int(SR*.16))/SR
f = 120*np.exp(-t*14)+42
body = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*24)
click = lowpass(rng.uniform(-1, 1, len(t)), .35)*np.exp(-t*90)*.6
save('thud', body*.9+click)
t = np.arange(int(SR*.5))/SR
n = rng.uniform(-1, 1, len(t)); n = n-lowpass(n, .08)
env = np.minimum(1, t/.02)*np.exp(-t*7)
save('ash', lowpass(n, .5)*env*.55)
