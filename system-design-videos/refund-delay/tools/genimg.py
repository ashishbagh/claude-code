import base64,json,sys,urllib.request,concurrent.futures as cf
M="gemini-3-pro-image"
url=f"https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent"
STYLE=("Warm hand-drawn Indian comic illustration, clean ink outlines, soft cel shading, rich saturated colours, cinematic lighting, "
 "expressive faces, detailed background, vertical 9:16 composition. The upper part of the picture continues the same scene naturally (night sky or ceiling). No text, no letters, no logos, no brand names, no watermark anywhere. One single full-bleed picture edge to edge: no comic panels, no borders, no frames, no white margins, no split screen.")
PRIYA="Priya: a 25-year-old Indian woman, shoulder-length wavy black hair, round glasses, oversized mustard-yellow hoodie, pyjama shorts"
ARJUN="a 27-year-old Indian man named Arjun, short curly black hair, light stubble, grey hoodie over a navy t-shirt"
RAJU="Raju: a 30-year-old Indian delivery rider, short black hair, thin moustache, orange delivery jacket with no logo, black helmet, big square orange insulated delivery backpack with no logo"
SHOTS={
"a_bed":f"{ARJUN} sits on his bed in the evening frowning at his phone, annoyed and impatient; a wall calendar behind him has several days crossed out with red marks; a returned parcel box lies by the door; warm bedside lamp, cosy small Indian apartment room.",
"b_shop":f"{ARJUN} stands at a small Indian kirana shop counter in daylight holding out his phone which shows a loading spinner, looking confused and worried; the older shopkeeper with grey moustache shakes his head and points at a silent QR code stand on the counter; shelves of colourful packets behind.",
"d_atm":f"{ARJUN} stands at a roadside Indian ATM booth at night, staring in shock at the empty cash slot where no notes came out, his debit card still in the machine, phone in his other hand; cold fluorescent light inside the booth, glass door, dark street behind.",
"c_share":f"{ARJUN} sits on a sofa in the evening showing his phone screen to his friend, a young Indian woman with a ponytail and a green kurta, who looks relieved and happy; warm lamp light, cosy living room.",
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
