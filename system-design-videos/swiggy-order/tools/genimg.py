import base64,json,sys,urllib.request,concurrent.futures as cf
M="gemini-3-pro-image"
url=f"https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent"
STYLE=("Warm hand-drawn Indian comic illustration, clean ink outlines, soft cel shading, rich saturated colours, cinematic lighting, "
 "expressive faces, detailed background, vertical 9:16 composition. The upper part of the picture continues the same scene naturally (night sky or ceiling). No text, no letters, no logos, no brand names, no watermark anywhere. One single full-bleed picture edge to edge: no comic panels, no borders, no frames, no white margins, no split screen.")
PRIYA="Priya: a 25-year-old Indian woman, shoulder-length wavy black hair, round glasses, oversized mustard-yellow hoodie, pyjama shorts"
RAJU="Raju: a 30-year-old Indian delivery rider, short black hair, thin moustache, orange delivery jacket with no logo, black helmet, big square orange insulated delivery backpack with no logo"
SHOTS={
"a_priya":f"{PRIYA} sits cross-legged on a sofa in a cosy Bengaluru apartment at 11 pm, lit by the blue glow of her phone, hungry and smiling as she taps an order button; a wall clock shows 11 o'clock; window behind her shows night city lights; a sleepy cat on the sofa.",
"b_kitchen":"A busy Indian restaurant kitchen at night: a sweating chef in a white cap lifts the lid of a big copper biryani handi with steam rising; on the steel counter in the foreground a tablet glows bright and rings with pulse lines; three paper order slips are clipped on a rail above the counter; flames, spice jars, warm orange light.",
"c_wait":f"{RAJU} stands bored at a small restaurant pickup counter, leaning on it, checking his wrist watch with a frustrated face; the counter is empty, no food bag ready; in the background through the kitchen hatch a chef is still cooking; a sign-less wall clock; dim warm light.",
"d_ride":f"{RAJU} rides an orange scooter through a lively Bengaluru street at night, phone mounted on the handlebar glowing with a map, street food stalls and string lights behind him, motion blur on the road, dynamic low angle.",
"e_handover":f"At a restaurant pickup counter at night, a smiling chef in a white cap hands a sealed steaming biryani parcel bag to {RAJU}, who has just arrived and is smiling; both happy; perfect timing feeling; warm golden light; kitchen behind.",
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
