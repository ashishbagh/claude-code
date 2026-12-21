import json, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
K="/tmp/claude-0/s/362092664416/scratchpad/kokoro/"
k=Kokoro(K+"kokoro-v1.0.onnx",K+"voices-v1.0.bin")
lines=json.load(open("lines.json")); sr=24000
GAP=[1.2,1.0,1.0,1.2,1.0,1.2,1.4]   # silence before each line (s) - room for action beats
out=[]; t=0; beats=[]
for i,(txt,g) in enumerate(zip(lines,GAP)):
    s,sr=k.create(txt,voice="hf_beta",speed=0.9,lang="hi")
    nz=np.where(np.abs(s)>0.01)[0]; s=s[max(nz[0]-240,0):nz[-1]+480]
    out.append(np.zeros(int(g*sr),np.float32)); t+=g
    beats.append({"line":i+1,"start":round(t,3),"end":round(t+len(s)/sr,3),"text":txt})
    out.append(s.astype(np.float32)); t+=len(s)/sr
out.append(np.zeros(int(2.2*sr),np.float32)); t+=2.2
a=np.concatenate(out); sf.write("audio/voice.wav",a,sr)
# mouth curve at 24 fps: rms per frame, fast attack / slow decay
fps=24; n=int(np.ceil(len(a)/sr*fps)); hop=sr//fps; env=[]; v=0
for f in range(n):
    r=float(np.sqrt(np.mean(a[f*hop:(f+1)*hop]**2)+1e-9)); x=min(r/0.08,1)
    v=x if x>v else v*0.6+x*0.4; env.append(round(v,3))
json.dump({"duration":round(t,3),"fps":fps,"beats":beats,"mouth":env},open("timing.json","w"))
print(round(t,2)); [print(b["line"],b["start"],b["end"]) for b in beats]
