# tighten.py in.mp3 out.mp3 [longest pause]: shortens pauses only, speech is untouched
import numpy as np,subprocess,sys
SR=44100;mx=float(sys.argv[3]) if len(sys.argv)>3 else .30
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,"<f4")
h=441;n=len(x)//h;q=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))<10**(-36/20);out=[];i=0
while i<n:
    j=i
    while j<n and q[j]==q[i]: j+=1
    s=x[i*h:j*h].copy()
    if q[i] and (j-i)*.01>mx:
        k=int(mx*SR);a=s[:k*6//10].copy();b=s[-(k-len(a)):].copy();f=220;a[-f:]*=np.linspace(1,0,f);b[:f]*=np.linspace(0,1,f);s=np.concatenate([a,b]) if i else s[-int(.03*SR):]
    out.append(s);i=j
y=np.concatenate(out);subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-b:a","192k",sys.argv[2]],input=y.astype("<f4").tobytes());print(round(len(y)/SR,2))
