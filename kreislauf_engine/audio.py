#!/usr/bin/env python3
"""Ton-Mix für das Konsequenz-Kreislauf-Video (numpy).

    python3 kreislauf_engine/audio.py <themaordner> [--ohne-musik | --mit-musik]

Liest <thema>/build/voice.mp3 und <thema>/build/events.json (von render.js --events),
mischt Soundeffekte darunter und schreibt <thema>/build/mix.wav (ungemastert).
Soundeffekte: liegt <thema>/sfx/<name>.(mp3|wav) oder kreislauf_engine/sfx/<name>.(mp3|wav)
(z. B. von ElevenLabs), wird diese Datei benutzt, sonst ein synthetisierter Ersatz.
Musik ist standardmäßig AUS (--ohne-musik); --mit-musik legt ein dunkles, selbst
synthetisiertes Bett darunter, das unter der Stimme leiser wird.
"""
import json, os, subprocess, sys
import numpy as np

SR = 48000
ENGINE = os.path.dirname(os.path.abspath(__file__))


def load_audio(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def env(n, a, d, curve=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4))
    return e


def lowpass(x, fc):
    # einfacher 1-Pol-Tiefpass (zweimal)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    for _ in range(2):
        acc = 0.0
        for i in range(len(x)):
            acc = (1 - a) * x[i] + a * acc
            y[i] = acc
        x = y.copy()
    return y


def lp_fast(x, fc):
    # FFT-basierter Tiefpass (schnell)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x, fc):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (f / fc) ** 4 / (1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def bp_sweep(noise, f0, f1, q=6):
    # zeitvariabler Bandpass über kurze Blöcke
    out = np.zeros_like(noise)
    blk = 1024
    n = len(noise)
    for s in range(0, n, blk // 2):
        seg = noise[s:s + blk]
        if len(seg) < 16:
            break
        w = np.hanning(len(seg))
        fc = f0 * (f1 / f0) ** (s / n)
        X = np.fft.rfft(seg * w)
        f = np.fft.rfftfreq(len(seg), 1 / SR)
        X *= np.exp(-((np.log(f + 1) - np.log(fc)) ** 2) * q)
        out[s:s + len(seg)] += np.fft.irfft(X, len(seg))
    return out


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


rng = np.random.default_rng(7)


def synth(name):
    if name == 'whoosh':
        n = int(0.7 * SR); t = np.arange(n) / SR
        x = bp_sweep(rng.standard_normal(n), 300, 3500, 3)
        e = np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 2
        return norm(x * e, 0.8)
    if name == 'impact':
        n = int(1.8 * SR); t = np.arange(n) / SR
        f = 32 + 70 * np.exp(-t * 9)
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
        click = rng.standard_normal(n) * np.exp(-t * 70)
        rumble = lp_fast(rng.standard_normal(n), 140) * np.exp(-t * 3.5) * 3
        return norm(body + 0.35 * lp_fast(click, 3000) + rumble, 0.95)
    if name == 'pop':
        n = int(0.6 * SR); t = np.arange(n) / SR
        f = 900 * np.exp(-t * 30) + 260
        pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28)
        sp = np.zeros(n)
        for k in range(9):
            st = int((0.02 + 0.05 * k + rng.random() * 0.03) * SR)
            fr = 3000 + rng.random() * 5000
            m = n - st
            tt = np.arange(m) / SR
            sp[st:] += np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 40) * (0.5 - k * 0.04)
        return norm(pop + 0.25 * sp, 0.8)
    if name == 'zap':
        n = int(0.45 * SR); t = np.arange(n) / SR
        f = 2600 * np.exp(-t * 11) + 180
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + 0.4 * np.sign(np.sin(ph * 0.5))) * np.exp(-t * 7)
        return norm(lp_fast(x, 7000), 0.75)
    if name == 'riser':
        n = int(1.4 * SR); t = np.arange(n) / SR
        x = hp_fast(rng.standard_normal(n), 1500)
        e = (t / 1.4) ** 3
        tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / 1.4) ** 2) / SR) * e * 0.3
        return norm(x * e + tone, 0.8)
    if name == 'click':
        n = int(0.08 * SR); t = np.arange(n) / SR
        x = hp_fast(rng.standard_normal(n), 2500) * np.exp(-t * 260)
        x += np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 400) * 0.5
        return norm(x, 0.7)
    if name == 'shot_laser':
        n = int(1.0 * SR); t = np.arange(n) / SR
        f = 3200 * np.exp(-t * 14) + 120
        zap = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)
        thump = np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-t * 20)) / SR) * np.exp(-t * 9)
        crack = hp_fast(rng.standard_normal(n), 1200) * np.exp(-t * 35)
        return norm(zap * 0.7 + thump + crack * 0.6, 0.95)
    if name == 'travel_laser':
        n = int(3.0 * SR); t = np.arange(n) / SR
        dop = 1 + 0.25 * np.sin(2 * np.pi * 1.6 * t)
        whine = np.sin(2 * np.pi * np.cumsum(1500 * dop) / SR) * 0.25 + np.sin(2 * np.pi * np.cumsum(2250 * dop) / SR) * 0.12
        hum = np.sin(2 * np.pi * 110 * t) * 0.4 + np.sin(2 * np.pi * 220 * t) * 0.15
        e = np.minimum(1, t / 0.05) * np.exp(-t * 0.9)
        trem = 0.7 + 0.3 * np.sin(2 * np.pi * 9 * t)
        return norm((whine + hum) * e * trem, 0.7)
    if name == 'shot_looping':
        n = int(1.2 * SR); t = np.arange(n) / SR
        clunk = np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-t * 30)) / SR) * np.exp(-t * 14)
        metal = sum(np.sin(2 * np.pi * fr * t) * np.exp(-t * dc) for fr, dc in [(523, 18), (1130, 22), (1870, 26)]) * 0.25
        hiss = hp_fast(rng.standard_normal(n), 2000) * np.clip((t - 0.06) / 0.05, 0, 1) * np.exp(-np.maximum(0, t - 0.1) * 4)
        return norm(clunk + metal + 0.55 * hiss, 0.95)
    if name == 'travel_looping':
        n = int(3.0 * SR); t = np.arange(n) / SR
        rumble = lp_fast(rng.standard_normal(n), 180) * (1 + 0.5 * np.sin(2 * np.pi * 14 * t))
        wind = bp_sweep(rng.standard_normal(n), 500, 1800, 2) * 0.6
        e = np.minimum(1, t / 0.15) * np.exp(-t * 0.8)
        return norm((rumble * 2 + wind) * e, 0.8)
    raise ValueError(name)


SFX_CACHE = {}


def sfx(name, thema_dir):
    if name in SFX_CACHE:
        return SFX_CACHE[name]
    for d in (os.path.join(thema_dir, 'sfx'), os.path.join(ENGINE, 'sfx')):
        for ext in ('mp3', 'wav'):
            p = os.path.join(d, f'{name}.{ext}')
            if os.path.exists(p):
                x = norm(load_audio(p), 0.9)
                SFX_CACHE[name] = (x, 'datei')
                return SFX_CACHE[name]
    SFX_CACHE[name] = (synth(name), 'synth')
    return SFX_CACHE[name]


def music_bed(n):
    t = np.arange(n) / SR
    drone = sum(np.sin(2 * np.pi * f * t + p) * a for f, p, a in [(55, 0, .5), (82.4, 1, .25), (110, 2, .15)])
    pad = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(220, .06), (261.6, .05), (329.6, .04)]) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t))
    beat = np.zeros(n)
    for s in np.arange(0.3, n / SR, 60 / 58):
        for off, a in ((0, 1), (0.22, 0.6)):
            st = int((s + off) * SR)
            m = min(n - st, int(0.3 * SR))
            if m <= 0:
                continue
            tt = np.arange(m) / SR
            beat[st:st + m] += np.sin(2 * np.pi * (45 + 30 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * a
    bells = np.zeros(n)
    for s in np.arange(2.0, n / SR, 4.0):
        st = int(s * SR); m = min(n - st, int(3 * SR)); tt = np.arange(m) / SR
        bells[st:st + m] += sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, d in [(659, 1.5), (1318, 2.5), (1976, 3.5)]) * 0.08
    return norm(drone + pad + 0.6 * beat + bells, 0.5)


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    d = os.path.abspath(sys.argv[1])
    musik = '--mit-musik' in sys.argv
    thema = json.load(open(os.path.join(d, 'build', 'meta.json')))['id']
    events = json.load(open(os.path.join(d, 'build', 'events.json')))
    dur = json.load(open(os.path.join(d, 'build', 'meta.json')))['duration']
    voice = load_audio(os.path.join(d, 'build', 'voice.mp3'))
    n = int(dur * SR) + SR
    mix = np.zeros(n)
    mix[:len(voice)] += voice * 1.0
    gains = {'shot': 0.75, 'travel': 0.42, 'whoosh': 0.38, 'click': 0.32, 'pop': 0.26, 'impact': 0.7, 'zap': 0.4, 'riser_end': 0.45}
    used = {}
    for e in events:
        s = e['s']
        name = {'shot': f'shot_{thema}', 'travel': f'travel_{thema}', 'riser_end': 'riser'}.get(s, s)
        x, src = sfx(name, d)
        used[name] = src
        g = gains.get(s, 0.4) * e.get('g', 1)
        st = int(e['t'] * SR)
        if s == 'riser_end':
            st -= len(x)
        st = max(0, st)
        m = min(len(x), n - st)
        mix[st:st + m] += x[:m] * g
    if musik:
        bed = music_bed(n)
        # Ducking unter der Stimme
        ve = np.abs(np.concatenate([voice, np.zeros(max(0, n - len(voice)))]))[:n]
        k = int(0.08 * SR)
        ve = np.convolve(ve, np.ones(k) / k, mode='same')
        duck = 1 - 0.6 * np.clip(ve / 0.05, 0, 1)
        mix += bed * 0.35 * duck
    # Ausblenden in den letzten 1,2 s
    end = int(dur * SR)
    f0 = end - int(1.2 * SR)
    mix[f0:end] *= np.linspace(1, 0, end - f0)
    mix[end:] = 0
    mix = mix[:end]
    peak = np.max(np.abs(mix))
    if peak > 0.98:
        mix *= 0.98 / peak
    out = os.path.join(d, 'build', 'mix.wav')
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    import wave
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print('geschrieben:', out, f'{len(mix) / SR:.2f}s', 'Musik:', 'an' if musik else 'aus')
    print('Soundeffekte:', ', '.join(f'{k} ({v})' for k, v in sorted(used.items())))


if __name__ == '__main__':
    main()
