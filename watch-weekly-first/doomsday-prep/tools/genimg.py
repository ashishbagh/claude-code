import base64,json,sys,urllib.request,concurrent.futures as cf
M="gemini-3-pro-image"
url=f"https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent"
STYLE=("Warm hand-drawn Indian comic illustration, clean ink outlines, soft cel shading, rich saturated colours, cinematic lighting, "
 "expressive faces, detailed background, vertical 9:16 composition. The upper part of the picture continues the same scene naturally (night sky or ceiling). No text, no letters, no logos, no brand names, no watermark anywhere. One single full-bleed picture edge to edge: no comic panels, no borders, no frames, no white margins, no split screen.")
SHOTS={
"hall":"A packed Indian multiplex cinema hall at night seen from the side aisle: rows of excited young Indian fans in casual clothes leaning forward, some holding popcorn tubs and cold drinks, faces lit by an eerie bright green glow coming from the big screen; the screen itself shows only swirling abstract green energy and smoke, no figures; red velvet seats, warm aisle lights, dramatic cinematic mood.",
"past":"A cosy 1940s living room at night with warm lamp light and an old wooden radio; an elderly couple seen from behind slowly dance together in the middle of the room, she in a simple dress, he in a cardigan; in the open doorway on the right stands a tall slim mysterious stranger in a long dark coat, only a silhouette, a faint swirl of green and gold light behind him; nostalgic sepia and amber tones with a hint of eerie green.",
"tree":"Deep space filled with stars and nebulae; a colossal glowing tree whose branches and roots are made of shining green and gold threads of light, each branch splitting into countless tiny glowing worlds; at the centre of the trunk a lone slim figure in a long dark green coat, seen from behind and small in scale, holds the glowing threads with both outstretched arms; epic, cosmic, awe-inspiring.",
"child":"A cosy retro-futuristic 1960s living room at night with rounded furniture, a big round window showing a starry sky; a small four-year-old boy in striped pyjamas sits on the carpet, tiny swirls of blue cosmic light glowing around his hands; in the dark corner behind him stands a very tall figure wrapped in a dark green hooded cloak, face completely hidden in shadow; suspenseful, quiet, eerie.",
"orbit":"A high-tech dark command room inside a tall tower; five people of different builds seen from behind as silhouettes stand in front of a giant curved screen; the screen shows planet Earth from orbit and a strange glowing retro-futuristic spaceship with rounded fins approaching it; blue and violet screen glow, dramatic sci-fi mood.",
"portals":"A huge dark gothic stone hall with tall arches and green flame torches; in the hall stand three tall glass capsules glowing with swirling green energy, each holding only a faint shadowy shape; floating green magic portals crackle in the air above; ominous, powerful, cinematic.",
"portals2":"A huge dark gothic stone hall with tall arches and green flame torches; in the foreground centre stands a very tall imposing figure in a dark green hooded cloak seen from behind, arms raised and crackling with green energy; facing him stand three tall glass capsules glowing green, each holding a sleeping figure in a trance: the left capsule holds an enormous muscular giant whose skin glows faintly green; the middle capsule holds a young woman with long hair surrounded by swirling crimson mist; the right capsule holds two robed sorcerers side by side, one in a long flowing cape and one in simple monk robes; green magic portals crackle above; ominous, epic, cinematic.",
"mask":"A dark workshop lit by a roaring orange forge; a tall figure in a dark green hooded cloak has turned towards the viewer, his face completely hidden in black shadow under the hood; in his armoured gloved hands he holds up a freshly forged plain metal face mask with simple eye slits, still glowing hot orange; sparks drift in the air; intense dramatic lighting, mysterious and powerful.",
"forge":"A dark medieval-meets-modern workshop lit only by a roaring forge; a tall figure in a dark green hooded cloak, seen from behind, hammers a glowing piece of metal on an anvil; bright orange sparks fly everywhere; deep shadows, intense dramatic lighting.",
}
def gen(k):
    body={"contents":[{"parts":[{"text":STYLE+"\nScene: "+SHOTS[k]}]}],"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"9:16"}}}
    r=json.load(urllib.request.urlopen(urllib.request.Request(url,json.dumps(body).encode(),{"Content-Type":"application/json"}),timeout=600))
    for p in r["candidates"][0].get("content", {}).get("parts", []):
        if "inlineData" in p:
            open(f"assets/img/{k}.png","wb").write(base64.b64decode(p["inlineData"]["data"])); return k+" ok"
    return k+" NO IMAGE "+json.dumps(r)[:300]
ks=sys.argv[1:] or list(SHOTS)
with cf.ThreadPoolExecutor(5) as ex:
    for x in ex.map(gen,ks): print(x)
