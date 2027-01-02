SR=44100; V="vsco/"; T=json.load(open("timeline.json")); SC={s["id"]:s for s in T["scenes"]}; TOT=T["total"]; N=int((TOT+3)*SR); L=np.zeros((N,2)); DRY=np.zeros((N,2)); rg=np.random.default_rng(5); _c={}
def load(p):
    if p not in _c:
        a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,"<f4").reshape(-1,2).astype(float); e=np.abs(a).max(1); i=np.argmax(e>.02*e.max()); a=a[max(0,i-200):]; _c[p]=a/max(1e-6,np.abs(a).max())
    return _c[p]
NT={"C":0,"C#":1,"D":2,"D#":3,"E":4,"F":5,"F#":6,"G":7,"G#":8,"A":9,"A#":10,"B":11}
def bank(d,pat="",off=0):
    o={}
    for f in sorted(glob.glob(glob.escape(V+d)+"/*.wav")):
        if pat and pat not in f: continue
        m=re.search(r"_([A-G]#?)(-?\d)_",os.path.basename(f)); 
        if m: o.setdefault(NT[m[1]]+12*(int(m[2])+1+off),f)
    return o
# this library names octaves one low, so everything is lifted by one
CEL=bank("Strings/Cello Section/susvib","v1",1); CELF=bank("Strings/Cello Section/susvib","v3",1); CTR=bank("Strings/Cello Section/trem","v2",1); SPI=bank("Strings/Cello Section/spic","v2",1); BAS=bank("Strings/Solo Contrabass/SusVib","v1",1); VLN=bank("Strings/Violin Section/susVib","v1",1); VTR=bank("Strings/Violin Section/Trem","v1",1); SOL=bank("Strings/Solo Violin/Arco Vib","_p"); FLU=bank("Woodwinds/Flute/susvib","",1); HOR=bank("Brass/F Horn/sus","v3",1); TUB=bank("Brass/Tuba/sus","v2",1); HRP=bank("Strings/Harp")
def note(B,m,t,d,g,att=.05,rel=.5,pan=0,bend=None):
    k=min(B,key=lambda q:abs(q-m)); a=load(B[k]); r=2**((m-k)/12); n=int((d+rel)*SR); pos=np.cumsum(r*(2**(np.interp(np.arange(n)/SR,*zip(*bend))/12) if bend else np.ones(n)))
    ln=len(a)-2
    if pos[-1]>ln*.92:      # long note: turn round softly inside the sustained part
        lo,hi=ln*.35,ln*.72; q=pos.copy(); m_=q>hi; ph=(q[m_]-hi)%(2*(hi-lo)); q[m_]=np.where(ph<hi-lo,hi-ph,lo+ph-(hi-lo)); pos=q
    i=np.minimum(pos.astype(int),ln); f=(pos-pos.astype(int))[:,None]; x=a[i]*(1-f)+a[i+1]*f; tt=np.arange(n)/SR; env=np.minimum(1,tt/att)*np.minimum(1,np.maximum(0,(d+rel-tt)/rel)); x=x*env[:,None]*g*np.array([1-max(0,pan),1+min(0,pan)]); s=int(t*SR); 
    if s<0 or s>=N: return
    e=min(N,s+n); L[s:e]+=x[:e-s]
def hit(p,t,g,r=1.0,pan=0,dry=False,cut=None):
    a=load(p); n=int(len(a)/r)-2; pos=np.arange(n)*r; i=pos.astype(int); x=a[i]*g*np.array([1-max(0,pan),1+min(0,pan)])
    if cut: k=int(cut*SR); x=x[:k]*np.linspace(1,0,min(k,len(x)))[:,None]
    s=int(t*SR)
    if s<0 or s>=N: return
    e=min(N,s+len(x)); (DRY if dry else L)[s:e]+=x[:e-s]
G=V+"VSCO 1 Percussion/"; EM=sorted(glob.glob(G+"drums/other/ethnic/giant/mallet/*_ff_*.wav")); EH=sorted(glob.glob(G+"drums/other/ethnic/giant/hand/*_f_*.wav")); EP=sorted(glob.glob(G+"drums/other/ethnic/giant/hand/*_p*_*.wav")); ES=sorted(glob.glob(G+"drums/other/ethnic/giant/sticks/*_f*.wav")); CO=sorted(glob.glob(G+"drums/other/ethnic/congo/open/*_f_*.wav")); TN=sorted(glob.glob(G+"drums/tenor/tenor_lower/tenor_f*.wav")); GG=G+"varMetal/Gong/gong_hit_"; SU=G+"varMetal/Cymbals/susp/"
P=lambda q:q[rg.integers(len(q))]
def boom(t,g=1): hit(P(EM),t,.95*g,.62); hit(P(EM),t+.012,.6*g,.42); hit(GG+"mf.wav",t,.20*g,.6)
def drone(a,b,m=26,g=.16):    # low D, always breathing underneath
    t=a
    while t<b: d=min(6.5,b-t+.8); note(BAS,m,t,d,g,1.0,1.4,-.15); note(CEL,m+12,t+.2,d,g*.75,1.2,1.4,.15); note(CEL,m+19,t+.4,d,g*.38,1.5,1.4,.25); t+=5.4
def st(i): return SC[i]["start"]
def en(i): return SC[i]["start"]+SC[i]["dur"]
def wd(i,k): return [w for q in SC[i]["caps"] for w in q][k][1]
def line(B,t,q,g,pan=0,att=.10):      # a slow melody with little Indian slides into the notes
    for m,d in q:
        if m: note(B,m,t,d*.96,g,att,.55,pan,bend=[(0,-1.0),(.16,-.15),(.26,0),(d,0),(d+2,0)] if d>.7 else None)
        t+=d
    return t
