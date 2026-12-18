import base64,json,sys,urllib.request,concurrent.futures as cf
M="gemini-3-pro-image"
url=f"https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent"
STYLE=("Epic cinematic hand-drawn comic illustration, clean ink outlines, painterly cel shading, rich saturated colours, dramatic rim lighting, "
 "detailed background, vertical 9:16 composition. The upper part of the picture continues the same scene naturally (sky or ceiling). No text, no letters, no logos, no watermark anywhere. One single full-bleed picture edge to edge: no comic panels, no borders, no frames, no white margins, no split screen.")
W="a tall muscular Viking warrior with long light-brown hair tied back, a short beard, worn leather and chainmail armour and a long dark red cloak"
SHOTS={
"loki":f"The wrecked burning deck of a refugee spaceship drifting in space, debris and smoke everywhere, bodies of the fallen in the shadows; {W} kneels on the floor holding the lifeless body of his younger brother, a slim pale man with long black hair in a dark green and black leather coat, cradled across his lap; the warrior presses his forehead to his brother's head, eyes shut, crying; cold blue light from a nearby star mixed with orange fire; devastating, tragic, quiet.",
"storm":f"Full-bleed edge-to-edge painting with no border at all. Night, a violent thunderstorm over a cliff; {W}, seen from behind and slightly to the side, stands alone at the cliff edge facing the storm, cape whipping in the wind; around him in the air float glowing broken relics: a cracked golden crown, shattered stone fragments, a torn scrap of red cloth; blue lightning splits the sky; lonely, heroic, tragic.",
"destroyer":f"A dusty small desert town main street at sunset, overturned cars and smoke; {W} but wearing plain jeans and a simple shirt instead of armour, no weapon, walks forward with empty open hands towards a giant rusty iron golem whose chest glows with fire; he looks calm and ready to die; brave, emotional.",
"throne":f"A vast golden palace throne hall with tall pillars; an old one-eyed king sits on a giant golden throne offering a hand; {W} stands at the bottom of the steps, turning away from the throne towards the viewer with a gentle sad smile; warm golden light; through a huge window far behind, a small funeral boat burns on a dark sea; noble, bittersweet.",
"burn":f"Deep space viewed from a large refugee spaceship's window deck; {W} but with short cropped hair and a black eyepatch over his right eye, seen in three-quarter view from behind, watches a giant golden city on a floating island explode in fire, a colossal flaming demon with horns rising from it; crowds of ordinary people stand around him on the ship; epic, tragic.",
"star":f"Inside a gigantic ancient metal forge floating in space; {W} strains with all his strength to hold open a huge jammed round metal shutter with his bare hands, while blinding white-gold starlight pours through it and burns his armour; sparks and molten metal float everywhere; heroic, painful, epic.",
"jane":f"A soft glowing field of golden light under a starry sky; {W} kneels holding a pale dying young woman with short hair in simple silver armour in his arms; she smiles weakly and touches his face; tears in his eyes; glowing fragments of light drift upward around them; heartbreaking, warm gold and blue light.",
"pray":f"Dark ruined stone hall with broken pillars and a hole in the roof showing a stormy sky; {W} kneels on one knee with head bowed, both hands resting on the handle of a large axe planted in the ground, praying; behind him in a soft beam of light stands a small eight-year-old girl in a simple dress, holding his cape; quiet, emotional, foreboding.",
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
