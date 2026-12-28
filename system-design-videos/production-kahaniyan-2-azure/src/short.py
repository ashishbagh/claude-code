# short cut for Trial Reels, made from the finished render: python3 src/short.py <workdir> ; run from the project folder
import subprocess,json,sys
W=sys.argv[1];src=open('src/mix.py').read()
exec(src[:src.index('I=[];F=[]')])                       # C,S,TOT,A,fx in full-Reel time
SEG=[(1,6.27,10.05),(2,0,7.05),(3,1.47,3.68),(3,5.68,8.0),(4,5.95,10.15),(5,0,3.3),(6,0,3.75),(6,7.0,10.25),(7,0,6.6),(8,0,10.1),(11,16.12,18.9)]
fr=[(round(A(c,a)*30),round(A(c,b)*30)) for c,a,b in SEG]
T=0;M=[]
for a,b in fr: M.append((a,b,T));T+=b-a
dur=T/30;run=lambda a:subprocess.run(['ffmpeg','-y','-v','error',*a],check=True)
# voice in full-Reel time, then the same cuts
I=[];F=[];v=[]
for i in range(len(S)):
    cut=[0]+[a for a,_ in C['PAUSE'][i]]+[C['D'][i]+.05]
    for a,b in zip(cut,cut[1:]):
        z=len(v);I+=['-i',f'assets/audio/vo/s{i+1}.mp3'];F.append(f'[{z}]aresample=48000,pan=mono|c0=c0,atrim={a}:{b},asetpts=PTS-STARTPTS,adelay={int(A(i+1,a+.001)*1000)}[v{z}]');v.append(f'[v{z}]')
F.append(''.join(v)+f'amix={len(v)}:normalize=0:duration=longest,apad=whole_dur={TOT}[o]');run(I+['-filter_complex',';'.join(F),'-map','[o]',W+'/vo.wav'])
n=len(M);F=[f'[0]asplit={n}'+''.join(f'[a{i}]' for i in range(n))]
for i,(a,b,_) in enumerate(M): F.append(f'[a{i}]atrim={a/30}:{b/30},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,areverse,afade=t=in:d=0.02,areverse[b{i}]')
F.append(''.join(f'[b{i}]' for i in range(n))+f'concat={n}:v=0:a=1,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,asplit=2[vo][key]')
I=['-i',W+'/vo.wav'];e=[]
for q,t0,vol in fx+[('impact-bass-1',A(1,6.28),.5)]:
    for a,b,s in M:
        if a/30<=t0<b/30: I+=['-i',f'assets/sfx/{q}.mp3'];k=len(e)+1;F.append(f'[{k}]aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={int((t0-a/30+s/30)*1000)}:all=1[e{k}]');e.append(f'[e{k}]')
k=len(e)+1;I+=['-i','assets/music/suspense.mp3']
F+=[''.join(e)+f'amix={len(e)}:normalize=0:duration=longest[fx]',f'[{k}]atrim=20:{20+dur},asetpts=PTS-STARTPTS,aresample=48000,volume=0.34,afade=t=in:d=0.1,afade=t=out:st={dur-1}:d=1[m0]','[m0][key]sidechaincompress=threshold=0.03:ratio=3.5:attack=20:release=500[mu]',
 f'[vo]aformat=channel_layouts=stereo[vs];[vs][fx][mu]amix=3:normalize=0:duration=longest,atrim=0:{dur},alimiter=limit=0.9[o]']
run(I+['-filter_complex',';'.join(F),'-map','[o]','-ar','48000',W+'/raw.wav'])
r=subprocess.run(['ffmpeg','-i',W+'/raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):r.rindex('}')+1])
run(['-i',W+'/raw.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}",'-ar','48000',W+'/short.wav'])
sel='+'.join(f'between(n\\,{a}\\,{b-1})' for a,b,_ in M)
a0,b0,_=M[0]                                              # new opening: SHORT=1 node render.js clip 12 <workdir>/short_open.mp4 a0 b0
run(['-f','concat','-safe','0','-i',W+'/list.txt','-i',W+'/short.wav','-i',W+'/short_open.mp4','-filter_complex',f"[0:v]select='({sel})*gte(n\\,{b0})',setpts=N/30/TB[r];[2:v]setpts=N/30/TB[q];[q][r]concat=n=2:v=1:a=0,curves=all='0/0 0.12/0.17 0.3/0.43 0.6/0.74 1/1'[v]",'-map','[v]','-map','1:a','-r','30','-c:v','libx264','-profile:v','high','-crf','18','-maxrate','12M','-bufsize','24M','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','out/azure_short_hinglish.mp4'])
print(dur,[(round(s/30,2),SEG[i]) for i,(a,b,s) in enumerate(M)])
