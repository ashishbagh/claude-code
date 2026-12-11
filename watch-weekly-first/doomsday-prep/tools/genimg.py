import base64,json,sys,urllib.request,concurrent.futures as cf
M="gemini-3-pro-image"
url=f"https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent"
STYLE=("Warm hand-drawn Indian comic illustration, clean ink outlines, soft cel shading, rich saturated colours, cinematic lighting, "
 "expressive faces, detailed background, vertical 9:16 composition. The upper part of the picture continues the same scene naturally (night sky or ceiling). No text, no letters, no logos, no brand names, no watermark anywhere. One single full-bleed picture edge to edge: no comic panels, no borders, no frames, no white margins, no split screen.")
SHOTS={
"hall":"A packed Indian multiplex cinema hall at night seen from the side aisle: rows of excited young Indian fans in casual clothes leaning forward, some holding popcorn tubs and cold drinks, faces lit by an eerie bright green glow coming from the big screen; the screen itself shows only swirling abstract green energy and smoke, no figures; red velvet seats, warm aisle lights, dramatic cinematic mood.",
}
def gen(k):
    body={"contents":[{"parts":[{"text":STYLE+"\nScene: "+SHOTS[k]}]}],"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"9:16"}}}
    r=json.load(urllib.request.urlopen(urllib.request.Request(url,json.dumps(body).encode(),{"Content-Type":"application/json"}),timeout=600))
    for p in r["candidates"][0]["content"]["parts"]:
        if "inlineData" in p:
            open(f"assets/img/{k}.png","wb").write(base64.b64decode(p["inlineData"]["data"])); return k+" ok"
    return k+" NO IMAGE "+json.dumps(r)[:300]
ks=sys.argv[1:] or list(SHOTS)
with cf.ThreadPoolExecutor(5) as ex:
    for x in ex.map(gen,ks): print(x)
