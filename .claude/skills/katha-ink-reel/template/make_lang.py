# make_lang.py xx.cfg.json (times in scenes.js and music.py are 'master' seconds, those of the first voice)
# -> lang.json (captions, shot times, screen text), jobs.txt, j.txt, timeline.json
import json,re,subprocess,sys,math
C=json.load(open(sys.argv[1])); W=json.load(open(C["words"])); v=C["voice"]
dur=float(subprocess.getoutput(f'ffprobe -v error -show_entries format=duration -of csv=p=0 "{v}"'))
sil=[(float(a),float(b)) for a,b in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)",subprocess.getoutput(f'ffmpeg -hide_banner -i "{v}" -af silencedetect=-34dB:0.18 -f null - 2>&1'))]
n=lambda s:re.sub(r"[^\w]","",s).lower()
i=0;out=[];bad=[]
for l in C["lines"]:
    L=[]
    for w in l.split():
        k=1;m=re.match(r"(.*):(\d)$",w); 
        if m: w,k=m[1],int(m[2])
        w=w.split(":")[0]; heard="".join(x[0] for x in W[i:i+k]); s,e=W[i][1],W[i+k-1][2]; i+=k
        if n(heard)!=n(w.replace("_","")): bad.append((w,heard))
        for se,d in sil:
            if s<se<e-.04: s=se
        L.append([w.replace("_"," "),round(s,2),round(e,2)])
    out.append(L)
assert i==len(W),(i,len(W)); print("check these (shown, heard):",bad)
flat=[w for l in out for w in l]; keys=[w[0] for w in flat]; A=[[0,0]]; p=0
for h,q in C["anchors"].items():
    q=q.split(); j=next(j for j in range(p,len(keys)) if " ".join(keys[j:j+len(q)]).startswith(" ".join(q))); p=j
    A.append([float(h),round(max(0,flat[j][1]-.08),3)])
fr=round(dur*30); A.append([C.get("master_end",50.767),fr/30])
mus=[a for a in A if f"{a[0]:.2f}" not in C["music_skip"]]
json.dump({"words":out,"warp":A,"music":mus,"total":fr,"text":C["text"],"voice":v},open("lang.json","w"),ensure_ascii=False)
def real(m):      # master second -> second in this voice
    k=max(i for i in range(len(A)-1) if m>=A[i][0]-1e-6); (a,b),(c,d)=A[k],A[k+1]; return b+(m-a)*(d-b)/(c-a)
shots=sorted(float(x) for x in re.findall(r"^add\(([\d.]+),",open("scenes.js").read(),re.M))
f=[math.ceil(real(m)*30-1e-6) for m in shots]+[fr]; print(len(shots),"shots,",fr,"frames; longest %.1f s"%(max(b-a for a,b in zip(f,f[1:]))/30))
J=sorted(zip(f,f[1:]),key=lambda q:q[0]-q[1])
open("jobs.txt","w").write("".join(f"f seg {a} {b} segF/{a:04d}.mp4\n" for a,b in J)); open("j.txt","w").write("".join(f"file segF/{a:04d}.mp4\n" for a in f[:-1]))
for a,b in zip(A,A[1:]): print(a, "speed %.2f"%((b[0]-a[0])/(b[1]-a[1])),end=" | ")
