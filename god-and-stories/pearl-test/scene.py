"""God and Stories - pearl necklace opening test. Blender (bpy) scene built entirely in code.
Usage: python scene.py -- <mode: still|anim> <frame> <samples> <res_y>"""
import bpy, math, random, sys
from mathutils import Vector
args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
MODE = args[0] if args else "still"; FRAME = int(args[1]) if len(args)>1 else 1
SAMPLES = int(args[2]) if len(args)>2 else 16; RES_Y = int(args[3]) if len(args)>3 else 960
OUT = args[4] if len(args)>4 else "//frames/f_"
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; FPS=24; END=240
sc.render.fps=FPS; sc.frame_start=1; sc.frame_end=END

def mat(name, col, rough=0.5, metal=0.0, em=0.0, emcol=None, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if coat: b.inputs["Coat Weight"].default_value = coat
    if em:
        b.inputs["Emission Color"].default_value = (*(emcol or col), 1)
        b.inputs["Emission Strength"].default_value = em
    return m

def put(obj, m):
    obj.data.materials.append(m); return obj

def sphere(loc, r, m, scale=(1,1,1), seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg//2)
    o = bpy.context.object; o.scale = scale; bpy.ops.object.shade_smooth(); return put(o, m)

def limb(p1, p2, r, m):
    p1, p2 = Vector(p1), Vector(p2); d = p2-p1
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(p1+p2)/2, vertices=24)
    o = bpy.context.object; o.rotation_mode='QUATERNION'
    o.rotation_quaternion = Vector((0,0,1)).rotation_difference(d.normalized())
    bpy.ops.object.shade_smooth(); put(o, m)
    sphere(p1, r, m, seg=16); sphere(p2, r, m, seg=16)

def curve(points, bevel, m, radii=None):
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions='3D'; cu.bevel_depth=bevel; cu.bevel_resolution=4
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points)-1)
    for i,p in enumerate(points):
        bp = sp.bezier_points[i]; bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
        if radii: bp.radius = radii[i]
    o = bpy.data.objects.new("curve", cu); sc.collection.objects.link(o); cu.materials.append(m); return o

# ---------- materials
floor_m = bpy.data.materials.new("floor"); floor_m.use_nodes=True
nt = floor_m.node_tree; b = nt.nodes["Principled BSDF"]
noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 1.6; noise.inputs["Detail"].default_value = 8
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.02,0.012,0.03,1); ramp.color_ramp.elements[1].color = (0.07,0.03,0.06,1)
nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"]); nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
b.inputs["Roughness"].default_value = 0.14
stone = mat("stone", (0.32,0.07,0.04), rough=0.6)   # red sandstone
dark = mat("silhouette", (0.07,0.014,0.004), rough=0.35)   # sindoor-orange Hanuman
pearl = mat("pearl", (0.93,0.89,0.82), rough=0.12, coat=0.6)
gold = mat("gold", (0.9,0.62,0.25), rough=0.25, metal=1.0)
clay = mat("clay", (0.35,0.13,0.05), rough=0.8)
flame = mat("flame", (1,0.5,0.12), em=60)
dust_m = mat("dust", (1,0.6,0.25), em=3)
held = mat("heldpearl", (1,0.92,0.75), em=6)

# ---------- world, floor, wall with arched doorway, light behind
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.004,0.008,0.02,1)
bpy.ops.mesh.primitive_plane_add(size=40); put(bpy.context.object, floor_m)
bpy.ops.mesh.primitive_cube_add(location=(0,9,4.5)); wall = bpy.context.object; wall.scale=(8,0.3,4.5); put(wall, stone)
bpy.ops.mesh.primitive_cube_add(location=(0,9,1.8)); cut1 = bpy.context.object; cut1.scale=(1.3,1,1.8)
bpy.ops.mesh.primitive_cylinder_add(radius=1.3, depth=2, location=(0,9,3.6), rotation=(math.pi/2,0,0), vertices=64); cut2 = bpy.context.object
for c in (cut1, cut2):
    mod = wall.modifiers.new("arch", 'BOOLEAN'); mod.operation='DIFFERENCE'; mod.object=c; c.hide_render=True; c.hide_viewport=True
bpy.ops.mesh.primitive_plane_add(size=1, location=(0,11,3), rotation=(math.pi/2,0,0)); glow = bpy.context.object
glow.scale=(8,8,1)
sky = bpy.data.materials.new("sky"); sky.use_nodes=True; snt = sky.node_tree
snt.nodes.remove(snt.nodes["Principled BSDF"]); em = snt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.3
tc = snt.nodes.new("ShaderNodeTexCoord"); sep = snt.nodes.new("ShaderNodeSeparateXYZ"); sr = snt.nodes.new("ShaderNodeValToRGB")
snt.links.new(tc.outputs["Generated"], sep.inputs[0]); snt.links.new(sep.outputs["Y"], sr.inputs["Fac"])
cr = sr.color_ramp; cr.elements[0].position=0.3; cr.elements[0].color=(1,0.42,0.06,1); cr.elements[1].position=0.85; cr.elements[1].color=(0.12,0.1,0.55,1)
e = cr.elements.new(0.48); e.color=(1,0.2,0.32,1); e = cr.elements.new(0.64); e.color=(0.55,0.12,0.5,1)
snt.links.new(sr.outputs["Color"], em.inputs["Color"]); snt.links.new(em.outputs[0], snt.nodes["Material Output"].inputs["Surface"]); put(glow, sky)
sun = sphere((0.35,10.6,2.3), 1.0, mat("sun", (1,0.42,0.06), em=3.5))
bpy.ops.object.light_add(type='AREA', location=(0,9.6,2.2), rotation=(math.radians(90),0,math.pi))
L = bpy.context.object; L.data.size=2.4; L.data.energy=900; L.data.color=(1,0.55,0.25)
bpy.ops.object.light_add(type='SPOT', location=(0,12,5.5)); S = bpy.context.object
S.data.energy=6000; S.data.color=(1,0.55,0.22); S.data.spot_size=math.radians(38); S.data.spot_blend=0.6; S.data.shadow_soft_size=0.3
S.rotation_euler = (Vector((0,0,0.2))-S.location).to_track_quat('-Z','Y').to_euler()
for loc, col, en in (((-4.5,2,4),(0.25,0.5,1.0),500), ((4.5,6,3),(1.0,0.25,0.6),350)):
    bpy.ops.object.light_add(type='AREA', location=loc); A = bpy.context.object; A.data.size=3; A.data.energy=en; A.data.color=col
    A.rotation_euler = (Vector((0,4,1))-A.location).to_track_quat('-Z','Y').to_euler()
# god rays: thin volume in the hall
bpy.ops.mesh.primitive_cube_add(location=(0,3.5,3)); vol = bpy.context.object; vol.scale=(5,6.2,3)
vm = bpy.data.materials.new("vol"); vm.use_nodes=True; vnt = vm.node_tree
vnt.nodes.remove(vnt.nodes["Principled BSDF"]); vs = vnt.nodes.new("ShaderNodeVolumeScatter")
vs.inputs["Density"].default_value = 0.012; vs.inputs["Color"].default_value=(1,0.8,0.6,1)
vnt.links.new(vs.outputs[0], vnt.nodes["Material Output"].inputs["Volume"]); put(vol, vm)

# pillars
for y in (1.2, 4.4, 7.4):
    for x in (-3.0, 3.0):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.36, depth=8, location=(x,y,4), vertices=32); bpy.ops.object.shade_smooth(); put(bpy.context.object, stone)
        bpy.ops.mesh.primitive_cube_add(location=(x,y,0.15)); bpy.context.object.scale=(0.55,0.55,0.15); put(bpy.context.object, stone)
        for z in (0.45, 0.6):
            bpy.ops.mesh.primitive_torus_add(location=(x,y,z), major_radius=0.38, minor_radius=0.05); put(bpy.context.object, gold)

FIG_START = set(bpy.data.objects.keys())
# ---------- Hanuman silhouette, kneeling in profile facing +x, a pearl raised to his face
Y = 8.0
sphere((0.0,Y,0.98), 0.3, dark, scale=(1.0,0.85,1.6))          # torso
sphere((0.06,Y,1.22), 0.34, dark, scale=(1.05,0.85,0.9))       # chest/shoulders
limb((0.06,Y,1.42),(0.1,Y,1.55),0.09,dark)                     # neck
sphere((0.12,Y,1.66), 0.19, dark)                              # head
sphere((0.29,Y,1.6), 0.11, dark, scale=(1.2,1,0.85))           # muzzle
bpy.ops.mesh.primitive_cylinder_add(radius=0.175, depth=0.09, location=(0.11,Y,1.8), vertices=32); put(bpy.context.object, dark)
bpy.ops.mesh.primitive_cone_add(radius1=0.15, radius2=0.07, depth=0.16, location=(0.11,Y,1.92), vertices=32); bpy.ops.object.shade_smooth(); put(bpy.context.object, dark)
bpy.ops.mesh.primitive_cone_add(radius1=0.07, radius2=0.0, depth=0.14, location=(0.11,Y,2.07), vertices=24); bpy.ops.object.shade_smooth(); put(bpy.context.object, dark)
for ang in (-50,-25,0,25,50):
    a_ = math.radians(ang); bpy.ops.mesh.primitive_cone_add(radius1=0.03, radius2=0.0, depth=0.09, location=(0.11+0.15*math.sin(a_),Y,1.86+0.02*math.cos(a_)), rotation=(0,a_,0), vertices=12); put(bpy.context.object, dark)
# legs: right knee raised forward, left knee down
limb((0.0,Y-0.12,0.62),(0.5,Y-0.12,0.55),0.12,dark); limb((0.5,Y-0.12,0.55),(0.52,Y-0.12,0.08),0.1,dark)
sphere((0.6,Y-0.12,0.05),0.07,dark,scale=(1.8,1,0.7))
limb((0.0,Y+0.12,0.62),(0.12,Y+0.12,0.1),0.12,dark); limb((0.12,Y+0.12,0.1),(-0.42,Y+0.12,0.08),0.1,dark)
# arms
limb((0.08,Y-0.22,1.34),(0.34,Y-0.26,1.08),0.085,dark); limb((0.34,Y-0.26,1.08),(0.43,Y-0.2,1.5),0.075,dark)
sphere((0.45,Y-0.19,1.55),0.07,dark)
limb((0.04,Y+0.22,1.34),(0.22,Y+0.25,0.96),0.085,dark); limb((0.22,Y+0.25,0.96),(0.5,Y+0.12,0.68),0.075,dark)
# tail: rises behind and curls at the top
curve([(-0.22,Y,0.7),(-0.62,Y,0.95),(-0.72,Y,1.7),(-0.55,Y,2.25),(-0.3,Y,2.32),(-0.24,Y,2.1)], 0.06, dark, radii=[1.2,1.0,0.9,0.8,0.7,0.5])
# gada (mace) leaning by the doorway
limb((0.95,Y+0.35,0.0),(1.05,Y+0.4,1.15),0.035,dark)
sphere((1.07,Y+0.41,1.32),0.2,dark); bpy.ops.mesh.primitive_torus_add(location=(1.06,Y+0.4,1.17), major_radius=0.07, minor_radius=0.025); put(bpy.context.object, dark)
# the pearl in his hand - glows
FIG_PRE_PEARL = True
hp = sphere((0.5,Y-0.24,1.6), 0.045, held)
bpy.ops.object.light_add(type='POINT', location=(0.5,Y-0.36,1.6)); hl = bpy.context.object; hl.data.energy=2; hl.data.color=(1,0.85,0.6); hl.data.shadow_soft_size=0.05
emis = held.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
for f,v,e in ((1,4,2),(80,4,2),(140,40,25),(240,40,25)):
    emis.default_value=v; emis.keyframe_insert("default_value", frame=f)
    hl.data.energy=e; hl.data.keyframe_insert("energy", frame=f)

bpy.ops.object.empty_add(location=(0.2,Y,0)); fig = bpy.context.object
for n in set(bpy.data.objects.keys()) - FIG_START:
    o = bpy.data.objects[n]
    if o is fig or o.type == 'CAMERA': continue
    mw = o.matrix_world.copy(); o.parent = fig; o.matrix_parent_inverse = fig.matrix_world.inverted()
fig.scale = (1.3,1.3,1.3)
# soft warm key light from above the camera so the pearls shine
bpy.ops.object.light_add(type='AREA', location=(0.3,-1.5,2.6)); K = bpy.context.object
K.data.size=2.5; K.data.energy=120; K.data.color=(1,0.78,0.55)
K.rotation_euler = (Vector((0,1.8,0))-K.location).to_track_quat('-Z','Y').to_euler()
# ---------- broken necklace on the floor: gold string, scattered pearls, bitten halves
string_pts = [(-0.7,0.3,0.012),(-0.2,0.7,0.012),(0.1,0.5,0.012),(0.45,1.1,0.012),(0.3,1.7,0.012),(0.75,2.3,0.012)]
curve(string_pts, 0.006, gold)
for i in range(46):
    if i < 8:   # still on the string
        a = string_pts[i % 5]; c = string_pts[i % 5 + 1]; t = random.random()
        p = [a[k]+(c[k]-a[k])*t for k in range(2)]
    else:
        p = [random.gauss(0.1, 0.9), random.uniform(-0.6, 4.5)]
    r = random.uniform(0.045, 0.06)
    o = sphere((p[0], p[1], r), r, pearl)
    if i % 7 == 3:   # bitten half
        bpy.ops.mesh.primitive_cube_add(location=(p[0], p[1], r+r)); cb = bpy.context.object; cb.scale=(r*1.2,r*1.2,r)
        cb.rotation_euler = (random.uniform(-0.4,0.4), random.uniform(-0.4,0.4), 0)
        mod = o.modifiers.new("bite", 'BOOLEAN'); mod.operation='DIFFERENCE'; mod.object=cb; cb.hide_render=True; cb.hide_viewport=True

RANG = [mat("rg_pink",(0.7,0.03,0.22),rough=0.95), mat("rg_yel",(0.9,0.55,0.02),rough=0.95), mat("rg_grn",(0.02,0.35,0.12),rough=0.95),
        mat("rg_blu",(0.02,0.1,0.5),rough=0.95), mat("rg_wht",(0.75,0.7,0.62),rough=0.95), mat("rg_org",(0.85,0.22,0.01),rough=0.95)]
cx, cy, SC = 0.25, 1.9, 0.62     # smaller, more detailed rangoli
for k, (rad, m) in enumerate(((1.0,0),(0.94,4),(0.88,3),(0.6,2),(0.55,4),(0.36,5),(0.3,4),(0.16,1))):
    bpy.ops.mesh.primitive_cylinder_add(radius=rad*SC, depth=0.002, location=(cx,cy,0.001+k*0.0006), vertices=96); put(bpy.context.object, RANG[m])
for i in range(24):          # outer lotus petals
    a = i*math.pi/12; rr = 0.74*SC
    o = sphere((cx+rr*math.cos(a), cy+rr*math.sin(a), 0.0065), 0.13*SC, RANG[1 if i%2 else 5], scale=(1,0.45,0.02), seg=16); o.rotation_euler=(0,0,a)
for i in range(12):          # inner petals
    a = i*math.pi/6+0.26; rr = 0.45*SC
    o = sphere((cx+rr*math.cos(a), cy+rr*math.sin(a), 0.0068), 0.1*SC, RANG[0], scale=(1,0.4,0.02), seg=16); o.rotation_euler=(0,0,a)
for i in range(48):          # dot border
    a = i*math.pi/24; rr = 1.07*SC
    sphere((cx+rr*math.cos(a), cy+rr*math.sin(a), 0.004), 0.025, RANG[4], scale=(1,1,0.1), seg=8)
mari = [mat("marigold_o",(1,0.32,0.0),rough=0.8), mat("marigold_y",(1,0.62,0.0),rough=0.8)]
leaf = mat("leaf",(0.05,0.35,0.08),rough=0.6)
def garland(p1, p2, sag, n=34):
    p1, p2 = Vector(p1), Vector(p2)
    for i in range(n+1):
        t = i/n; p = p1.lerp(p2, t); p.z -= sag*4*t*(1-t)
        sphere(tuple(p), 0.065, mari[i%2], seg=10)
        if i % 4 == 2: sphere((p.x, p.y-0.02, p.z-0.12), 0.05, leaf, scale=(0.5,0.2,1.6), seg=8)
garland((-1.6,8.65,5.2),(1.6,8.65,5.2),0.5)            # toran across the doorway
for y in (1.2,4.4,7.4):
    garland((-3.0,y-0.4,4.6),(-3.0,y+0.4,4.6),0.0,6); garland((3.0,y-0.4,4.6),(3.0,y+0.4,4.6),0.0,6)
for y0, y1 in ((1.2,4.4),(4.4,7.4)):
    garland((-3.0,y0,4.4),(-3.0,y1,4.4),0.9); garland((3.0,y0,4.4),(3.0,y1,4.4),0.9)
for (x,y) in ((-1.55,0.9),(1.95,1.5),(-2.05,4.6),(2.25,5.2)):
    for j in range(7): sphere((x+random.uniform(-0.12,0.12), y+random.uniform(-0.12,0.12), 0.05), 0.06, mari[j%2], seg=10)
# ---------- diyas with flickering flames
for (x,y) in ((-1.7,0.9),(1.8,1.5),(-2.2,4.6),(2.1,5.2),(-1.1,7.4),(1.6,7.6)):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.1, depth=0.05, location=(x,y,0.025), vertices=24); put(bpy.context.object, clay)
    sphere((x+0.04,y,0.11), 0.022, flame, scale=(1,1,2.4), seg=12)
    bpy.ops.object.light_add(type='POINT', location=(x+0.04,y,0.14)); pl = bpy.context.object
    pl.data.color=(1,0.55,0.22); pl.data.shadow_soft_size=0.02
    for f in range(1, END+1, 3):
        pl.data.energy = random.uniform(9, 16); pl.data.keyframe_insert("energy", frame=f)

# ---------- floating dust (becomes bokeh with depth of field)
for i in range(70):
    x, y, z = random.uniform(-1.3,1.3), random.uniform(2.5,8.0), random.uniform(0.3,3.6)
    d = sphere((x,y,z), random.uniform(0.004,0.008), dust_m, seg=8)
    d.keyframe_insert("location", frame=1)
    d.location = (x+random.uniform(-0.25,0.25), y+random.uniform(-0.2,0.2), z+random.uniform(0.1,0.4)); d.keyframe_insert("location", frame=END)
    for fc in d.animation_data.action.fcurves if hasattr(d.animation_data.action, "fcurves") else []:
        for k in fc.keyframe_points: k.interpolation='LINEAR'

# ---------- camera: slow push-in, rack focus from the pearls to Hanuman
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 30; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.8
bpy.ops.object.empty_add(location=(0.1,0.6,0.05)); focus = bpy.context.object; cam.data.dof.focus_object = focus
for f, loc, rot in ((1,(0.2,-2.4,0.3),(86.5,0,1.5)), (END,(0.05,1.2,0.5),(89,0,0.4))):
    cam.location = loc; cam.rotation_euler = tuple(math.radians(v) for v in rot)
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
for f, loc in ((1,(0.1,0.3,0.05)), (80,(0.2,1.6,0.05)), (150,(0.45,Y,1.9)), (END,(0.45,Y,1.9))):
    focus.location = loc; focus.keyframe_insert("location", frame=f)

# ---------- render settings
r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.cycles.volume_bounces = 0; sc.cycles.volume_step_rate = 4
sc.cycles.use_adaptive_sampling = True; r.use_persistent_data = True
r.resolution_y = RES_Y; r.resolution_x = int(RES_Y*9/16)//2*2
try:
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
except Exception: pass
sc.view_settings.exposure = 0.0
r.image_settings.file_format = 'PNG'
if MODE == "still":
    sc.frame_set(FRAME); r.filepath = OUT; bpy.ops.render.render(write_still=True)
else:
    sc.frame_start = FRAME; r.filepath = OUT; bpy.ops.render.render(animation=True)
