# narration + effects + ducked music -> out/audio.wav (-14 LUFS). Run from the project folder.
import subprocess,json
C=json.loads(subprocess.check_output(['node','-e',"global.window=global;require('./src/cues.js');console.log(JSON.stringify({D,S0,TOTAL}))"]));S=C['S0'];TOT=C['TOTAL'];fx=[]
def f(n,c,x,v): fx.append((n,S[c-1]+x,v))
f('whoosh-short',1,0,.4);f('whoosh-short',1,.5,.3);f('whoosh-short',1,1.35,.5);f('impact-bass-1',1,1.64,1.0);f('pop',1,2.95,.35);f('ping',1,5.05,.35);f('whoosh-short',1,6.05,.4);f('sparkle',1,6.25,.35);f('whoosh-short',1,7.45,.35);f('pop',1,7.62,.4)
for i in range(12): f('whoosh-short',1,9.2+i*.105,.16)
f('impact-bass-1',1,9.28,.45)
for i in range(3): f('pop',2,.25+i*.42,.4);f('whoosh-short',2,.2+i*.42,.2)
f('sparkle',2,1.7,.35);f('whoosh-short',2,3.7,.3);[f('click-soft',2,3.9+i*.09,.22) for i in range(9)];f('chime',2,4.75,.4);f('whoosh-short',2,6.72,.3);f('ping',2,7.84,.45);f('pop',2,8.35,.25)
f('pop',3,.05,.4);f('whoosh-short',3,1.7,.3);f('whoosh-short',3,3.15,.3);f('ping',3,3.4,.35);f('impact-bass-1',3,3.9,.35);f('whoosh-short',3,5.05,.4);f('chime',3,5.55,.45)
f('pop',4,.1,.35);f('whoosh-short',4,1.8,.3);f('pop',4,2.1,.35);[f('pop',4,3.45+i*.2,.35) for i in range(5)];f('chime',4,4.5,.35);f('whoosh-short',4,5.45,.35);f('chime',4,5.75,.45);f('sparkle',4,5.9,.4)
f('whoosh-short',5,0,.3);f('pop',5,1.12,.35);f('chime',5,2.4,.35);f('pop',5,3.1,.3);f('pop',5,4.42,.4);f('whoosh-cinematic',5,5.3,.35);f('impact-bass-1',5,5.92,.9);f('sparkle',5,6.6,.5)
f('whoosh-short',6,0,.3);f('pop',6,.2,.35);f('ping',6,1.5,.4);f('whoosh-short',6,1.75,.3);f('pop',6,2.35,.4)
for a,b in((3.15,4.05),(4.9,5.75)): f('pop',6,a,.35);f('whoosh-short',6,a+.38,.28);f('ping',6,b,.4)
f('whoosh-short',6,6.35,.3);f('impact-bass-1',6,7.7,.7)
f('whoosh-short',7,.15,.45);f('pop',7,1.74,.45);f('sparkle',7,2.5,.45)
I=[];F=[]
def add(p): I.extend(['-i',p]);return len(I)//2-1
for i in range(len(S)): k=add(f'assets/audio/vo/s{i+1}.mp3');F.append(f'[{k}]aresample=48000,pan=mono|c0=c0,adelay={int(S[i]*1000)}[v{i}]')
F.append(''.join(f'[v{i}]' for i in range(len(S)))+f'amix={len(S)}:normalize=0:duration=longest,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,apad=whole_dur={TOT},asplit=2[vo][key]')
for j,(q,t,v) in enumerate(fx): k=add(f'assets/sfx/{q}.mp3');F.append(f'[{k}]aresample=48000,aformat=channel_layouts=stereo,volume={v},adelay={int(t*1000)}:all=1[e{j}]')
F.append(''.join(f'[e{j}]' for j in range(len(fx)))+f'amix={len(fx)}:normalize=0:duration=longest[fx]')
m=add('assets/music/funny.mp3');F.append(f'[{m}]atrim=0:{TOT},asetpts=PTS-STARTPTS,aresample=48000,volume=0.34,afade=t=in:d=0.1,afade=t=out:st={TOT-1.2}:d=1.2[m0]');F.append('[m0][key]sidechaincompress=threshold=0.03:ratio=3.5:attack=20:release=400[mu]')
F.append(f'[vo]aformat=channel_layouts=stereo[vs];[vs][fx][mu]amix=3:normalize=0:duration=longest,atrim=0:{TOT},alimiter=limit=0.9[o]')
subprocess.run(['ffmpeg','-y','-v','error',*I,'-filter_complex',';'.join(F),'-map','[o]','-ar','48000','out/raw.wav'],check=True)
r=subprocess.run(['ffmpeg','-i','out/raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):r.rindex('}')+1])
subprocess.run(['ffmpeg','-y','-v','error','-i','out/raw.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}",'-ar','48000','out/audio.wav'],check=True);print(TOT,j['input_i'])
