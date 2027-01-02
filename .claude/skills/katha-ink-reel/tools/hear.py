#!/usr/bin/env python3
"""hear.py <voice.mp3> <heard.json> hi|en ["names to expect"]  -> every spoken word with start and end (pip install faster-whisper)"""
import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
s,_=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4).transcribe(a,language=sys.argv[3],word_timestamps=True,initial_prompt=sys.argv[4] if len(sys.argv)>4 else None)
W=[[w.word.strip(),round(w.start,2),round(w.end,2)] for q in s for w in q.words]; json.dump(W,open(sys.argv[2],"w"),ensure_ascii=False); print(len(W),"words:"," ".join(f"{a}[{b}]" for a,b,_ in W))
