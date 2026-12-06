"""Synthesises the complete soundtrack for "Sina und s'Füür" (no external samples).
Writes tools/ton.wav (mono, 22.05 kHz). All times are absolute film seconds and must match film.js."""
import math, wave, pathlib
import numpy as np

SR = 22050
DUR = 79.5
D = 13.5                       # time shift of the original story part (film.js: D)
N = int(SR * DUR)
rng = np.random.default_rng(42)
mix = {k: np.zeros(N) for k in ('music', 'amb', 'sfx', 'voice')}


def add(bus, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    mix[bus][i:i + len(sig)] += sig * gain


def env(n, a=0.005, r=None, curve=1.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    if r is not None:
        e *= np.exp(-t / r)
    return e ** curve


def band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def tone(freq, sec, harm=(1,), decay=None, vib=0.0):
    t = np.arange(int(sec * SR)) / SR
    ph = 2 * np.pi * freq * t + vib * np.sin(2 * np.pi * 5 * t)
    s = sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm))
    return s * (np.exp(-t / decay) if decay else 1)


def pluck(freq, sec=1.6, bright=1.0):
    t = np.arange(int(sec * SR)) / SR
    s = np.zeros_like(t)
    for k in range(1, 10):
        s += (1 / k ** 1.4) * np.sin(2 * np.pi * freq * k * t) * np.exp(-t * (2.2 + k * 1.6 / bright))
    return s * env(len(t), .002)


def glock(freq, sec=1.8):
    t = np.arange(int(sec * SR)) / SR
    return (np.sin(2 * np.pi * freq * t) + .35 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 2.2) * env(len(t), .001)


def note(n):  # MIDI -> Hz
    return 440 * 2 ** ((n - 69) / 12)


# ------------------------------------------------------------------ music
# gentle alpine waltz (3/4, ~104 bpm) in C: guitar-ish arpeggios + bass, glockenspiel melody in intro/outro
BEAT = 60 / 104
CH = {'C': [48, 55, 60, 64, 67], 'G': [43, 55, 59, 62, 67], 'F': [41, 53, 57, 60, 65], 'Am': [45, 52, 57, 60, 64], 'D7': [50, 57, 60, 62, 66]}
PROG = ['C', 'C', 'G', 'G', 'F', 'C', 'G', 'C', 'Am', 'F', 'C', 'G', 'F', 'G', 'C', 'C']
MEL = [  # (beat offset within 2-bar phrase, midi) – simple yodel-ish tune
    [(0, 76), (1, 79), (2, 76), (3, 74), (4, 72), (5, 74)], [(0, 74), (1, 77), (2, 74), (3, 71), (4, 72), (5, 74)],
    [(0, 72), (1, 76), (2, 81), (3, 79), (4, 77), (5, 76)], [(0, 74), (1, 72), (2, 71), (3, 72), (5, 67)]]


def waltz(t0, t1, gain, melody=False):
    bar = 0
    t = t0
    while t < t1:
        c = CH[PROG[bar % len(PROG)]]
        add('music', pluck(note(c[0]) , 2.2, .6), t, .55 * gain)                    # bass on 1
        add('music', sum(pluck(note(x), 1.2) for x in c[2:]) / 3, t + BEAT, .35 * gain)    # chord on 2
        add('music', sum(pluck(note(x), 1.2) for x in c[2:]) / 3, t + 2 * BEAT, .3 * gain)  # chord on 3
        if melody and bar % 2 == 0:
            for off, m in MEL[(bar // 2) % len(MEL)]:
                add('music', glock(note(m)), t + off * BEAT, .22 * gain)
        bar += 1
        t += 3 * BEAT


waltz(0.4, 62.0, 1.0, melody=False)
waltz(0.4, 9.5, .6, melody=True)                  # melody over the title / hike
waltz(64.6, 79.0, .9, melody=True)                # sweet ending
mfade = np.ones(N)
tt = np.arange(N) / SR
mfade *= np.clip((tt - 0) / 1.5, 0, 1)
mfade *= np.where(tt < 61.5, 1, np.clip(1 - (tt - 61.5) / 1.0, 0, 1)) + np.where(tt > 64.5, np.clip((tt - 64.5) / 1.0, 0, 1), 0)
mfade *= np.where(tt > 77.5, np.clip(1 - (tt - 77.5) / 2.0, 0, 1), 1)
duck = 1 - .45 * ((tt > 56.6) & (tt < 61.3) | (tt > 66.8) & (tt < 70.2))
mix['music'] *= mfade * duck

# ------------------------------------------------------------------ ambience
wind = band(noise(DUR), 80, 900)
wind *= (0.6 + 0.4 * np.sin(2 * np.pi * tt / 7.3)) * np.where(tt < 9.8, 1, .35) * np.clip(1 - (tt - 55) / 10, .15, 1)
add('amb', wind / np.abs(wind).max(), 0, .12)


def chirp(t, base):
    for k in range(rng.integers(2, 5)):
        sec = .06 + rng.random() * .05
        n = int(sec * SR)
        f = base * (1 + .5 * np.sin(np.linspace(0, np.pi, n)))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(n)
        add('amb', s, t + k * (sec + .03), .05)


for t in np.arange(0.5, 40, 1.3):
    chirp(t + rng.random(), 2800 + rng.random() * 1600)
for t in np.arange(50, 79, .5):                       # crickets at dusk
    n = int(.18 * SR)
    s = np.sin(2 * np.pi * 4300 * np.arange(n) / SR) * (np.sin(2 * np.pi * 30 * np.arange(n) / SR) > 0) * np.hanning(n)
    add('amb', s, t + rng.random() * .3, .02 * min(1, (t - 50) / 6))

# ------------------------------------------------------------------ sfx helpers


def step(t, g=1.0):
    s = band(noise(.09), 60, 1800) * env(int(.09 * SR), .003, .025)
    add('sfx', s, t, .25 * g)


def walk(t0, t1, rate=7.0, g=1.0):  # steps where the leg cycle crosses zero
    k = math.ceil(t0 * 0 + 0)
    t = t0 + (math.pi / rate) * .5
    while t < t1:
        step(t, g * (.8 + .4 * rng.random()))
        t += math.pi / rate


def clack(t, f=500, g=1.0):
    n = int(.25 * SR)
    s = tone(f, .25, (1, .5, .3), decay=.03) + band(noise(.25), 300, 3000) * env(n, .001, .015)
    add('sfx', s, t, .25 * g)


def thud(t, g=1.0):
    s = band(noise(.35), 30, 400) * env(int(.35 * SR), .004, .07) + tone(70, .35, decay=.08)
    add('sfx', s, t, .5 * g)


def whoosh(t, sec=.4, lo=300, hi=3000, g=1.0):
    n = int(sec * SR)
    add('sfx', band(noise(sec), lo, hi) * np.sin(np.linspace(0, np.pi, n)) ** 2, t, .25 * g)


def pop(t, g=1.0):
    n = int(.08 * SR)
    f = np.linspace(700, 1400, n)
    add('sfx', np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .025), t, .35 * g)


# hiking & walking (rates as in film.js)
walk(0.0, 9.5, 6.5, .9)
walk(10.0, 15.2, 7.0)
walk(17.4, 19.6); walk(20.8, 22.4); walk(26.0, 27.4); walk(29.0, 33.0)
walk(30.2 + D, 32.2 + D)
thud(17.15, .6)                                       # backpack on the ground
# picking wood
clack(20.2, 620); clack(20.28, 760, .6)
clack(23.0, 480, .5)
for k in range(4):                                    # wet, mossy stick: drip drip
    add('sfx', tone(1800 - k * 200, .12, decay=.03) * env(int(.12 * SR), .001), 23.75 + k * .14, .12)
whoosh(24.45, .5, 400, 2500, 1.2); thud(25.3, .25)
clack(25.4, 560); clack(25.5, 640, .7)
clack(28.0, 380, 1.1); clack(28.1, 420, .8)
for k in range(5):
    clack(33.45 + k * .06, 340 + 90 * k, .8)           # pile dropped next to the pit
# building the fire: base logs, tinder (rustle), twigs, big sticks
PLACE = [34.9, 35.5, 36.1, 36.6, 37.1, 37.8, 38.4, 39.0, 39.6]
for i, p in enumerate(PLACE):
    if i == 1:
        add('sfx', band(noise(.35), 2000, 8000) * env(int(.35 * SR), .02, .1), p - .05, .2)
    else:
        clack(p, [360, 0, 820, 900, 860, 520, 560, 500, 540][i], .9 if i in (0, 5, 6, 7, 8) else .6)
# match
for k in range(3):
    add('sfx', band(noise(.04), 1500, 6000) * env(int(.04 * SR), .002, .01), 40.15 + k * .07, .25)  # box rattle
add('sfx', band(noise(.18), 1200, 8000) * env(int(.18 * SR), .005, .06), 40.72, .5)            # strike
add('sfx', band(noise(.6), 300, 5000) * env(int(.6 * SR), .01, .2), 40.88, .3)                   # flare
whoosh(42.45, 1.1, 100, 1500, 1.6)                                                               # ignition
whoosh(42.7, .25, 800, 3000, .5)                                                                 # shake out
# fire crackle
fire_on = np.clip((tt - 42.5) / 1.5, 0, 1)
roar = band(noise(DUR), 40, 600) * fire_on * (0.8 + 0.2 * np.sin(2 * np.pi * tt * .7))
add('amb', roar / np.abs(roar).max(), 0, .09)
t = 42.6
while t < 79:
    n = int(.012 * SR)
    add('sfx', band(noise(.012), 1500, 9000) * env(n, .0005, .003), t, .15 + .25 * rng.random())
    t += rng.exponential(1 / 12)
thud(33.2 + D, .4)                                    # sits down on the log
sz = band(noise(DUR), 3000, 9000) * np.clip((tt - 48.3) / 3, 0, 1) * np.clip((63.5 - tt) / .5, 0, 1)
add('amb', sz / np.abs(sz).max(), 0, .025)            # cervelat sizzle

# stork: wing flaps (downstrokes) and bill clatter
t = 35.6 + D
while t < 54.5 + D:
    flying = (t < 41 + D) or (t > 50 + D)
    whoosh(t, .25, 80, 700, 1.4 if flying else .7)
    t += 2 * math.pi / (9 if flying else 5)


def clatter(t0, sec=.7):
    t = t0
    while t < t0 + sec:
        clack(t, 1100 + rng.random() * 300, .5)
        t += .055


clatter(41 + D - .5)
pop(41 + D)                                           # baby peeks out
clatter(48.5 + D - .2, .4)

# ------------------------------------------------------------------ voices (formant synthesis)
VOW = {'a': (1000, 1700, 3300), 'e': (650, 2500, 3500), 'i': (420, 3000, 3800), 'o': (600, 1000, 3000), 'u': (450, 1100, 2900), 'ü': (420, 1800, 2900)}


def syll(vowel, f0, sec, rise=0.0):
    n = int(sec * SR)
    f = f0 * (1 + rise * np.linspace(0, 1, n)) * (1 + .02 * np.sin(np.linspace(0, 30, n)))
    ph = np.cumsum(f) / SR
    src = 2 * (ph % 1) - 1                               # sawtooth glottal source
    X = np.fft.rfft(src)
    fr = np.fft.rfftfreq(n, 1 / SR)
    F = VOW[vowel]
    shape = sum(a * np.exp(-((fr - fm) / (bw)) ** 2) for fm, a, bw in zip(F, (1, .6, .25), (120, 180, 260)))
    s = np.fft.irfft(X * shape, n)
    return s / (np.abs(s).max() + 1e-9) * np.sin(np.linspace(0, np.pi, n)) ** .6


def speak(t0, t1, vowels, f0, rise_last=0.0, rate=22):
    """one syllable per mouth opening of film.js (sin(t*22)>0, t = T - D)."""
    k = math.ceil((t0 - D) * rate / (2 * math.pi))
    i = 0
    while True:
        ts = 2 * math.pi * k / rate + D
        if ts > t1:
            break
        last = 2 * math.pi * (k + 1) / rate + D > t1
        add('voice', syll(vowels[i % len(vowels)], f0 * (1 + .08 * math.sin(i * 1.7)), .15, rise_last if last else -.05), ts, .5)
        i += 1
        k += 1


speak(43.3 + D, 47.6 + D, 'iiieoiiieieeüa', 410)          # "Ich will es Gotti, wo mir zeigt, wie mer es Füür macht!"
speak(48.6 + D, 49.6 + D, 'aueia', 190, rate=30)        # stork: "Ab zu de Sina!"
speak(53.4 + D, 56.5 + D, 'ouiioi', 430, rise_last=.45)   # "Wotsch du mis Gotti si?"

# drop: slide whistle down, landing boing, "?!" sting, zoom shimmer, eye sparkle, heart, end card ticks
n = int(1.2 * SR)
f = np.linspace(1500, 400, n)
add('sfx', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(n), 49.2 + D, .2)
n = int(.5 * SR)
f = 180 + 120 * np.exp(-np.arange(n) / SR * 8) * np.cos(2 * np.pi * 9 * np.arange(n) / SR)
add('sfx', np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, .18), 50.4 + D, .45)
for k, m in enumerate((79, 85)):
    add('sfx', tone(note(m), .35, (1, .5, .3), decay=.12), 50.45 + D + k * .12, .2)
for k, m in enumerate((72, 76, 79, 84, 88, 91)):
    add('sfx', glock(note(m), 1.2), 50.6 + D + k * .07, .1)
for k in range(6):
    add('sfx', glock(note(96 + (k % 3) * 2), .6), 52.2 + D + k * .35, .06)
for m in (72, 76, 79, 84):
    add('sfx', glock(note(m), 2.5), 57.4 + D, .1)
for i in range(3):
    ts = 62.6 + D + i * .6
    add('sfx', band(noise(.15), 2000, 7000) * env(int(.15 * SR), .01, .05), ts, .2)
    add('sfx', glock(note(84 + 4 * i), 1.2), ts + .15, .15)

# ------------------------------------------------------------------ master
master = mix['music'] * .55 + mix['amb'] * .9 + mix['sfx'] * 1.0 + mix['voice'] * .55
master *= np.clip(tt / .8, 0, 1) * np.clip((DUR - tt) / 1.5, 0, 1)
master = np.tanh(master / (np.percentile(np.abs(master), 99.9) + 1e-9) * .8) * .85
out = pathlib.Path(__file__).parent / 'ton.wav'
with wave.open(str(out), 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((master * 32767).astype('<i2').tobytes())
print('wrote', out)
