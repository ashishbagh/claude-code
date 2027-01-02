#!/usr/bin/env python3
"""say.py <script.txt> <out name> hi|en ["direction"]  -> out.mp3 (one continuous Algenib take) + a transcript check.
Cloud: the proxy signs the request. Elsewhere set GEMINI_API_KEY. Run 2-3 takes side by side and pick one."""
import json,base64,urllib.request,sys,subprocess,re,os
src,out,lang=sys.argv[1:4]
style=sys.argv[4] if len(sys.argv)>4 else {"en":"Read in an Indian English accent, Delhi storyteller, energetic and suspenseful, tender at the end:","hi":"एक दिल्ली के कथावाचक की तरह, ऊर्जा और रहस्य के साथ, अंत में भावुक होकर पढ़िए:"}[lang]
def post(m,b):
    h={"Content-Type":"application/json"}; k=os.environ.get("GEMINI_API_KEY")
    if k: h["x-goog-api-key"]=k
    try: return json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",json.dumps(b).encode(),h),timeout=100))
    except urllib.error.HTTPError as e: sys.exit(f"{m} {e} {e.read().decode()[:400]}")
d=post("gemini-3.8-flash-tts",{"contents":[{"parts":[{"text":style+"\n\n"+open(src).read()}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"languageCode":{"en":"en-IN","hi":"hi-IN"}[lang],"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":"Algenib"}}}}})["candidates"][0]["content"]["parts"][0]["inlineData"]
raw=base64.b64decode(d["data"]); rate=(re.search(r"rate=(\d+)",d["mimeType"]) or [0,"24000"])[1]
if raw[:4]==b"RIFF": open(out+".wav","wb").write(raw)
else: subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar",rate,"-ac","1","-i","-",out+".wav"],input=raw,check=True)
subprocess.run(["ffmpeg","-v","error","-y","-i",out+".wav","-af","loudnorm=I=-14:TP=-1.5","-ar","44100","-b:a","192k",out+".mp3"],check=True)
q="Transcribe everything spoken, verbatim, with a start timestamp per sentence; include any spoken stage direction. Then in at most 80 words: accent, mispronounced names, robotic lines, odd pauses. No reasoning."
r=post("gemini-3.8-flash",{"contents":[{"parts":[{"inlineData":{"mimeType":"audio/mp3","data":base64.b64encode(open(out+".mp3","rb").read()).decode()}},{"text":q}]}]})
print("=====",out,subprocess.getoutput(f"ffprobe -v error -show_entries format=duration -of csv=p=0 {out}.mp3"),"s\n"+"".join(p.get("text","") for p in r["candidates"][0]["content"]["parts"]))
