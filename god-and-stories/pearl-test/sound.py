"""Original soundtrack for the test, synthesised from scratch (no samples): tanpura-style drone,
scattering pearl clicks, a distant temple bell and a soft shimmer when the pearl glows."""
import numpy as np, wave
SR = 48000; DUR = 10.0; N = int(SR*DUR); rng = np.random.default_rng(5)
t = np.arange(N)/SR
mix = np.zeros((2, N))

def add(sig, start, gain=1.0, pan=0.0):
    i = int(start*SR); n = min(len(sig), N-i)
    if n <= 0: return
    mix[0, i:i+n] += sig[:n]*gain*(1-pan)*0.5*2**0.5
    mix[1, i:i+n] += sig[:n]*gain*(1+pan)*0.5*2**0.5

def pluck(f, dur=4.5):
    n = int(dur*SR); tt = np.arange(n)/SR; out = np.zeros(n)
    centre = 14 - 9*np.clip(tt/dur, 0, 1)          # jawari: bright buzz that mellows
    for h in range(1, 36):
        if f*h > 9000: break
        formant = np.exp(-((h-centre)**2)/18)
        amp = (1/h**0.9)*(0.35+0.9*formant)
        out += amp*np.sin(2*np.pi*f*h*tt*(1+0.0004*rng.standard_normal()) + rng.uniform(0, 6.28))
    env = (1-np.exp(-tt*60))*np.exp(-tt/1.9)
    return out*env

# tanpura cycle: Pa, Sa, Sa, low Sa  (C tonic)
SA, PA, LSA = 130.81, 98.0, 65.41
cyc = [(PA, 0.0), (SA, 0.62), (SA, 1.24), (LSA, 1.86)]
for k in range(5):
    for f, off in cyc:
        st = k*2.5+off
        if st < DUR: add(pluck(f), st, 0.05, pan=(-0.3 if f == PA else 0.25))

# pearls scattering on stone in the first seconds
for i in range(26):
    st = 0.15 + rng.exponential(0.35) + i*0.03
    n = int(0.05*SR); tt = np.arange(n)/SR; f = rng.uniform(2600, 5200)
    click = (np.sin(2*np.pi*f*tt) + 0.5*np.sin(2*np.pi*f*2.3*tt))*np.exp(-tt*120)
    click += 0.3*rng.standard_normal(n)*np.exp(-tt*600)
    add(click, st, 0.11*np.exp(-i/14), pan=rng.uniform(-0.7, 0.7))

def bell(f0, dur=6.0):
    n = int(dur*SR); tt = np.arange(n)/SR; out = np.zeros(n)
    for ratio, amp, dec in ((0.5,0.5,3.5),(1,1,3.0),(1.19,0.5,2.2),(1.5,0.45,2.0),(2.0,0.35,1.6),(2.52,0.25,1.2),(2.66,0.2,1.0),(3.0,0.15,0.9),(4.07,0.1,0.6)):
        out += amp*np.sin(2*np.pi*f0*ratio*tt*(1+0.002*np.sin(2*np.pi*1.5*tt)))*np.exp(-tt/dec)
    return out*(1-np.exp(-tt*400))

add(bell(523.25), 3.0, 0.11, pan=-0.2)      # as the focus moves to Hanuman
add(bell(784.0, 5), 5.9, 0.06, pan=0.3)     # the pearl glows

# shimmer: high soft partials swelling with the glow
n = int(4.2*SR); tt = np.arange(n)/SR
sh = sum(np.sin(2*np.pi*f*tt + rng.uniform(0,6)) for f in (2093, 2637, 3136, 3951, 4186))
add(sh*np.sin(np.pi*np.clip(tt/4.2,0,1))**2*0.2, 5.3, 0.06)

# simple reverb: convolve with a decaying-noise impulse (temple hall)
ir_n = int(2.8*SR); ir_t = np.arange(ir_n)/SR
for ch in range(2):
    ir = rng.standard_normal(ir_n)*np.exp(-ir_t/0.7); ir[0] = 0; ir /= np.sqrt((ir**2).sum())
    L = 1 << int(np.ceil(np.log2(N+ir_n)))
    wet = np.fft.irfft(np.fft.rfft(mix[ch], L)*np.fft.rfft(ir, L), L)[:N]
    mix[ch] = mix[ch]*0.75 + wet*0.45
fade = np.ones(N); fi = int(0.4*SR); fo = int(1.2*SR)
fade[:fi] = np.linspace(0,1,fi); fade[-fo:] = np.linspace(1,0,fo)**1.5
mix *= fade; mix /= np.abs(mix).max()/0.8
pcm = (mix.T*32767).astype(np.int16)
with wave.open("soundtrack.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok")
