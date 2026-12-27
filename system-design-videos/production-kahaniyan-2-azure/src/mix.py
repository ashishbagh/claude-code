# narration + effects + ducked suspense music -> out/audio.wav (-14 LUFS). Run from the project folder.
import subprocess,json
C=json.loads(subprocess.check_output(['node','-e',"global.window=global;require('./src/cues.js');console.log(JSON.stringify({D,PAUSE,S0,TOTAL}))"]))
S=C['S0'];TOT=C['TOTAL'];A=lambda c,x:S[c-1]+x+sum(d for a,d in C['PAUSE'][c-1] if x>a)
fx=[]
def f(n,c,x,v): fx.append((n,max(0,A(c,x)),v))
flap=lambda c,a,b,v=.16:[f('key-press' if i%3 else 'click-soft',c,a+i*.075,v*(.7+.3*((i*7)%5)/4)) for i in range(int((b-a)/.075))]
f('impact-bass-1',1,0,.35);flap(1,4.7,6.3);f('whoosh-short',1,4.3,.3);f('impact-bass-1',1,8.95,.7)
f('whoosh-short',2,2.15,.3);f('impact-bass-1',2,3.24,.95);f('whoosh-cinematic',2,3.7,.25);f('whoosh-short',2,4.75,.35);f('pop',2,6.04,.4)
f('whoosh-short',3,1.5,.25);f('ping',3,2.45,.4);f('chime',3,4.45,.22);f('pop',3,5.7,.45);f('impact-bass-1',3,6.95,.6)
f('whoosh-cinematic',4,1.65,.28);f('whoosh-short',4,3.4,.3);f('impact-bass-1',4,4.8,.55)
for i in range(16): f('click-soft',4,6.15+3.0*(i/16)**.8,.22)
f('impact-bass-1',4,8.46,.45);f('pop',5,0,.3);f('pop',5,.13,.3);f('ping',5,1.62,.45)
f('whoosh-short',6,0,.25);f('pop',6,2.55,.4);f('ping',6,4.6,.3);f('impact-bass-1',6,5.5,.5);f('impact-bass-1',6,7.78,.95);f('impact-bass-1',6,8.93,.7)
flap(7,.1,1.6);f('whoosh-cinematic',7,3.5,.25)
for i in range(18): f('click-soft',7,6.8+i*.125,.2)
f('ping',7,9.75,.35)
f('ping',8,.1,.25);f('impact-bass-1',8,1.53,.75);f('chime',8,1.6,.3);[f('click-soft',8,2.45+i*.2,.3) for i in range(5)];f('whoosh-short',8,4.72,.3);f('whoosh-short',8,7.05,.3);f('impact-bass-1',8,9.05,.75)
f('whoosh-cinematic',9,1.2,.3);f('ping',9,3.85,.35);f('ping',9,4.93,.4);f('chime',9,5.67,.35)
f('whoosh-short',10,0,.25);f('pop',10,2.0,.35);f('whoosh-short',10,3.11,.3);f('impact-bass-1',10,4.9,.9);flap(10,5.7,6.7);f('chime',10,6.1,.35)
f('whoosh-cinematic',11,0,.35);flap(11,.15,1.4);f('whoosh-short',11,7.6,.3);f('ping',11,9.3,.4);[f('click-soft',11,11.4+i*.14,.2) for i in range(14)];f('impact-bass-1',11,12.9,.45);flap(11,14.9,16.0);f('sparkle',11,16.2,.4)
I=[];F=[];n=0
def add(p): 
    global n; I.extend(['-i',p]);n+=1;return n-1
v=[]
for i in range(len(S)):
    cut=[0]+[a for a,_ in C['PAUSE'][i]]+[C['D'][i]+.05]
    for a,b in zip(cut,cut[1:]):
        k=add(f'assets/audio/vo/s{i+1}.mp3');z=len(v);F.append(f'[{k}]aresample=48000,pan=mono|c0=c0,atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,areverse,afade=t=in:d=0.008,areverse,adelay={int(A(i+1,a+.001)*1000)}[v{z}]');v.append(f'[v{z}]')
F.append(''.join(v)+f'amix={len(v)}:normalize=0:duration=longest,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,apad=whole_dur={TOT},asplit=2[vo][key]')
e=[];names={}
for q,_,_ in fx: names[q]=names.get(q,0)+1
for q,c in names.items(): k=add(f'assets/sfx/{q}.mp3');F.append(f'[{k}]aresample=48000,aformat=channel_layouts=stereo,asplit={c}'+''.join(f'[{q}{j}]' for j in range(c)))
cnt={q:0 for q in names}
for q,t0,vol in fx: j=cnt[q];cnt[q]+=1;F.append(f'[{q}{j}]volume={vol},adelay={int(t0*1000)}:all=1[e{len(e)}]');e.append(f'[e{len(e)}]')
F.append(''.join(e)+f'amix={len(e)}:normalize=0:duration=longest[fx]')
m=add('assets/music/suspense.mp3');hush=[(A(2,3.3),A(2,4.7)),(A(6,7.85),A(6,8.5)),(A(5,2.35),A(5,3.0))]
ex='*'.join(f"(1-0.85*between(t,{a:.2f},{b:.2f}))" for a,b in hush)
F.append(f"[{m}]atrim=20:{20+TOT},asetpts=PTS-STARTPTS,aresample=48000,volume='0.34*{ex}':eval=frame,afade=t=in:d=0.3,afade=t=out:st={TOT-1.4}:d=1.4[mu0]")
F.append('[mu0][key]sidechaincompress=threshold=0.03:ratio=3.5:attack=20:release=500[mu]')
F.append(f'[vo]aformat=channel_layouts=stereo[vs];[vs][fx][mu]amix=3:normalize=0:duration=longest,atrim=0:{TOT},alimiter=limit=0.9[o]')
subprocess.run(['ffmpeg','-y','-v','error',*I,'-filter_complex',';'.join(F),'-map','[o]','-ar','48000','out/raw.wav'],check=True)
r=subprocess.run(['ffmpeg','-i','out/raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(r[r.rindex('{'):r.rindex('}')+1])
subprocess.run(['ffmpeg','-y','-v','error','-i','out/raw.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}",'-ar','48000','out/audio.wav'],check=True)
print(TOT,j)
