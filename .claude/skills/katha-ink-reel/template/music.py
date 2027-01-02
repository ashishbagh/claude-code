import json,re,glob,os,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
LG=json.load(open("lang.json"));DUR=LG["total"]/30;open("timeline.json","w").write(json.dumps({"total":DUR,"scenes":[]}))
exec(open("score.py").read())
_x,_y=zip(*LG["music"]); WT=lambda q:float(np.interp(q,_x,_y))      # score is written in master time, then follows the voice
_note,_hit=note,hit
def note(B,m,q,d,*a,**k): _note(B,m,WT(q),max(.05,WT(q+d)-WT(q)) if d>.6 and q+d<_x[-1] else d,*a,**k)
def hit(p,q,*a,**k): _hit(p,WT(q),*a,**k)
D=62
for t,ms in [(0.05,[74,78,81]),(2.2,[81,83,86]),(4.0,[74,78,81]),(5.0,[79,81,86])]:
    for i,m in enumerate(ms): note(HRP,m-12,t+.13*i,.9,.30,.005,.6,.2)
line(FLU,2.25,[(81,.28),(83,.28),(86,.5),(83,.25),(81,.45)],.20,-.2,.05)   # skipping home
line(FLU,4.05,[(78,.55),(81,.55),(79,.3),(78,.3),(74,.6)],.15,-.2,.08)
note(CEL,50,3.95,2.3,.16,.4,.5); note(CEL,57,3.95,2.3,.10,.5,.5)
for i in range(6): hit(P(EP),2.25+i*.286,.16,1.25)                          # light steps

BL=sorted(glob.glob(V+"Miscellania Raw/Misc 2/NepaleseBells/*.wav"))
def whoosh(t,d,g,a=500,b=3500):
    n=int(d*SR); x=rg.normal(size=n); x=sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)*np.sin(np.pi*np.linspace(0,1,n))**2*g; s=int(WT(t)*SR); n=min(n,len(L)-s); L[s:s+n]+=x[:n,None]
def harp(t,ms,dt=.22,g=.26):
    for i,m in enumerate(ms): note(HRP,m,t+dt*i,1.1,g,.005,.7,.2)
def pad(t,d,ms,g=.12):
    for m in ms: note(CEL if m<62 else VLN,m,t,d,g,.5,.7,.1)
def steps(t,n,dt,g=.15):
    for i in range(n): hit(P(EP),t+i*dt,g,1.25)
def pluck(t,q,g=.20):
    for m,d in q: note(SPI,m,t,.22,g,.005,.15,-.1); t+=d
hit(P(EM),6.93,.55,.7); line(FLU,7.95,[(81,.16),(86,.35)],.20,-.1,.03)
pad(8.7,4.0,[50,57,66],.11); harp(8.7,[62,66,69,74,78,74,69,66,62,66,69,74,78],.3)
line(FLU,9.9,[(78,.7),(81,.5),(83,.5),(81,1.1)],.14,-.2)
harp(13.0,[74,78,81,86,90],.07,.3); hit(P(EP),13.66,.4,.9)
line(FLU,13.95,[(81,.16),(83,.16),(86,.32),(83,.16),(81,.16),(78,.3)],.19,-.2,.04); steps(13.95,5,.26)
note(CTR,57,15.25,.75,.16,.2,.2); hit(P(EM),16.0,.7,.62); note(VTR,74,16.02,1.0,.13,.02,.5); hit(P(EM),16.55,.4,.7)
pad(17.45,2.0,[47,54,62],.12); line(SOL,17.5,[(78,.45),(76,.35),(74,.45),(71,.6)],.15,.1)
hit(P(EM),19.6,.5,.7)
pluck(20.5,[(62,.19),(66,.19),(69,.19),(66,.19),(71,.19),(69,.19),(66,.19),(64,.19)],.24); line(FLU,21.2,[(86,.15),(83,.15),(81,.3)],.15,-.2,.04)
pluck(22.2,[(62,.1)],.24)
pad(24.6,2.2,[50,57,66],.10); harp(24.7,[74,69,66,69,74,69,66],.27,.24)
pluck(26.6,[(64,.2),(67,.2),(71,.2),(74,.4)],.24)
pluck(28.1,[(50,.27),(57,.27),(54,.27),(57,.27),(50,.27),(57,.27),(54,.2)],.30); steps(28.1,7,.27,.12); pad(29.5,1.9,[50,57],.11)
harp(29.6,[74,76,78,81,83,86,88,90],.09,.26); line(FLU,30.2,[(81,.3),(83,.3),(86,.5)],.15,-.2)
for i in range(14):
    t0=31.3+i*.2143; hit(P(CO if i%4 in(0,3) else EP),t0,.30 if i%4==0 else .18,1.0,.15)
    if i%4==0: hit(P(EH),t0,.34,.8)
line(FLU,31.3,[(86,.43),(83,.21),(81,.43),(83,.21),(86,.43),(88,.21),(90,.43),(88,.21),(86,.43)],.19,-.2,.04); pad(31.3,3.0,[50,57,66],.10); harp(31.3,[74,78,81,86]*3,.2143,.16)
pad(34.55,3.2,[47,54,62],.11); line(SOL,34.7,[(74,.6),(71,.6),(69,1.0)],.11,.1); hit(P(EP),36.1,.3,.7); hit(P(EP),36.5,.3,.65)
pad(37.9,1.9,[50,57,66],.10); harp(37.9,[74,69,66,69,74,69],.3,.22)
for i in range(7): hit(P(BL),39.95+i*.33,.10,1.0,.3 if i%2 else -.3)
pad(39.85,2.4,[50,57,62,69],.14); line(FLU,40.3,[(74,.4),(78,.4),(81,.8)],.15,-.2)
harp(42.15,[74,78,81,86,90,93],.07,.28); hit(P(EH),42.2,.4,.8); hit(P(EH),42.63,.3,.9); hit(P(EH),42.85,.3,.9); pad(42.2,1.1,[50,57,66,74],.14)
pad(43.4,2.5,[55,62,71],.13); pad(45.95,1.5,[57,61,69],.12); pad(47.45,1.9,[50,57,66,74],.13)
harp(43.5,[67,71,74,79,74,71,69,73,76,81,76,73],.32,.22); line(SOL,43.6,[(79,.7),(78,.5),(74,.9),(73,.45),(76,.9),(74,1.5)],.12,.1)
harp(48.9,[74,78,81,86],.16,.24); line(FLU,49.7,[(81,.2),(83,.2),(86,.5)],.15,-.1,.04)
for a in[(0,.5,.10),(6.55,.42,.30,250,2600),(7.66,.35,.12),(13.1,.5,.16),(15.24,.3,.16),(19.44,.42,.30,250,2600),(29.62,.4,.10),(45.98,.6,.10),(50.0,.6,.20,300,2800)]: whoosh(*a)
v=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",LG["voice"],"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,"<f4").astype(float)
n=int(DUR*SR); v=np.pad(v,(0,max(0,n-len(v))))[:n]; m=L[:n]
e=np.sqrt(np.convolve(v**2,np.ones(4410)/4410,'same')); duck=1-.45*np.minimum(1,e/.08)
m=m*duck[:,None]; m*=10**(-14/20)*np.sqrt((v**2).mean()/(m**2).mean()); x=m+v[:,None]; x[-2200:]*=np.linspace(1,0,2200)[:,None]
x=np.tanh(x*1.0/.98)*.9; p=subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","snd/final.wav"],input=x.astype("<f4").tobytes())
