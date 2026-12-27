# Per-clip check: Gemini transcribes each clip with word times; silences are the ground truth for snapping.
import json,base64,urllib.request,subprocess,re,concurrent.futures as F
P='assets/audio/hinglish/'
def go(i):
    a=base64.b64encode(open(f'{P}s{i}.mp3','rb').read()).decode()
    b={"contents":[{"parts":[{"inlineData":{"mimeType":"audio/mp3","data":a}},{"text":"Transcribe this Hinglish audio in Roman script exactly as spoken. Return JSON array of phrases (2-5 words each): [{\"t\":start_seconds,\"e\":end_seconds,\"x\":\"text\"}] with precise decimal seconds."}]}],"generationConfig":{"responseMimeType":"application/json","temperature":0}}
    out=None
    for m in ("gemini-2.5-flash","gemini-3-flash-preview","gemini-flash-latest"):
        try:
            r=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",json.dumps(b).encode(),{"Content-Type":"application/json","x-goog-api-key":"proxy-injected"})
            out=json.loads(json.load(urllib.request.urlopen(r,timeout=60))["candidates"][0]["content"]["parts"][0]["text"]);break
        except Exception as e: out=repr(e)[:200]
    s=subprocess.run(['ffmpeg','-i',f'{P}s{i}.mp3','-af','silencedetect=-35dB:0.14','-f','null','-'],capture_output=True,text=True).stderr
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{P}s{i}.mp3'],capture_output=True,text=True).stdout)
    return i,d,out,[round(float(x),2) for x in re.findall(r'silence_end: ([\d.]+)',s)]
with F.ThreadPoolExecutor(5) as ex: R=list(ex.map(go,range(1,11)))
json.dump({i:{"d":d,"p":o,"sil":s} for i,d,o,s in R},open('cues_raw.json','w'),ensure_ascii=False,indent=1)
for i,d,o,s in R: print(i,round(d,2),'speech resumes',s); print('   ',o if isinstance(o,str) else ' | '.join(f"{p['t']}-{p['e']} {p['x']}" for p in o))
