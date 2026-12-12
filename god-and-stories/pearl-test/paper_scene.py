"""God and Stories - pearl necklace opening, layered PAPER-CUT diorama (Sanjhi-inspired).
Every piece is a flat sheet of coloured paper cut from a 2D outline, stacked in depth layers
and lit so each layer casts a soft shadow on the one behind it.
Usage: python paper_scene.py -- <still|anim> <frame> <samples> <res_y> <out>"""
import bpy, math, random, sys
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODE = args[0] if args else "still"; FRAME = int(args[1]) if len(args) > 1 else 1
SAMPLES = int(args[2]) if len(args) > 2 else 16; RES_Y = int(args[3]) if len(args) > 3 else 960
OUT = args[4] if len(args) > 4 else "/tmp/paper.png"
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; FPS = 24; END = 240
sc.render.fps = FPS; sc.frame_start = 1; sc.frame_end = END

# ---------------------------------------------------------------- paper material
MATS = {}
def paper(col, em=0.0):
    key = (tuple(round(c, 3) for c in col), em)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new("paper"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = 0.88
    b.inputs["Sheen Weight"].default_value = 0.25
    if em:
        b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = em
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 260; n.inputs["Detail"].default_value = 6
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.12; bump.inputs["Distance"].default_value = 0.002
    nt.links.new(n.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    MATS[key] = m; return m

def cut(outlines, y, col, em=0.0, thick=0.004):
    """A flat paper piece standing upright at depth y. outlines: list of [(x,z),...] loops (inner loops = holes)."""
    cu = bpy.data.curves.new("cut", "CURVE"); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = thick / 2
    for loop in outlines:
        sp = cu.splines.new('POLY'); sp.points.add(len(loop) - 1)
        for i, (x, z) in enumerate(loop): sp.points[i].co = (x, z, 0, 1)
        sp.use_cyclic_u = True
    o = bpy.data.objects.new("cut", cu); sc.collection.objects.link(o)
    o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, y, 0)
    cu.materials.append(paper(col, em)); return o

def ell(cx, cz, rx, rz, rot=0.0, n=64, a0=0, a1=2 * math.pi):
    c, s = math.cos(rot), math.sin(rot); pts = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / (n if a1 - a0 >= 2 * math.pi - 1e-6 else n - 1)
        x, z = rx * math.cos(a), rz * math.sin(a); pts.append((cx + x * c - z * s, cz + x * s + z * c))
    return pts

def cap(p1, p2, r, n=20):
    (x1, z1), (x2, z2) = p1, p2; ang = math.atan2(z2 - z1, x2 - x1); pts = []
    for i in range(n + 1):
        a = ang + math.pi / 2 + math.pi * i / n; pts.append((x1 + r * math.cos(a), z1 + r * math.sin(a)))
    for i in range(n + 1):
        a = ang - math.pi / 2 + math.pi * i / n; pts.append((x2 + r * math.cos(a), z2 + r * math.sin(a)))
    return pts

def chain(points, r, y, col, step=0.0007):
    for i in range(len(points) - 1): cut([cap(points[i], points[i + 1], r)], y - i * step, col)

def smooth(points, per=8):
    """Catmull-Rom resample so chained capsules make a smooth curve."""
    P = [points[0]] + list(points) + [points[-1]]; out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(per):
            t = k / per; t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    out.append(points[-1]); return out

def wave_band(top, amp, freq, phase, y, col, x0=-6, x1=6, bottom=-6):
    pts = [(x0 + (x1 - x0) * i / 160, top + amp * math.sin(freq * (x0 + (x1 - x0) * i / 160) + phase)) for i in range(161)]
    return cut([pts + [(x1, bottom), (x0, bottom)]], y, col)

# palette
VIOLET = (0.22, 0.09, 0.45); PINK = (0.95, 0.3, 0.52); CORAL = (1.0, 0.42, 0.3); ORANGE = (1.0, 0.55, 0.1)
SAFFRON = (1.0, 0.42, 0.05); SAFF_D = (0.82, 0.27, 0.03); CREAM = (1.0, 0.86, 0.66); GOLD = (1.0, 0.72, 0.12)
YELLOW = (1.0, 0.82, 0.08); RED = (0.8, 0.05, 0.08); MAROON = (0.45, 0.04, 0.12); TEAL = (0.03, 0.42, 0.42)
LEAF = (0.06, 0.5, 0.3); LOTUS = (1.0, 0.45, 0.65); WHITE = (0.97, 0.95, 0.9); PURPLE = (0.42, 0.13, 0.45); INDIGO = (0.2, 0.1, 0.38)

# ---------------------------------------------------------------- L0 sky (y 6.0 - 6.5)
cut([[(-6, -6), (6, -6), (6, 8), (-6, 8)]], 6.5, VIOLET)
for i in range(40):
    x, z = random.uniform(-3, 3), random.uniform(2.6, 5.5); r = random.uniform(0.015, 0.035)
    star = [(x + (r if k % 2 == 0 else r * 0.4) * math.cos(k * math.pi / 5 + math.pi / 2), z + (r if k % 2 == 0 else r * 0.4) * math.sin(k * math.pi / 5 + math.pi / 2)) for k in range(10)]
    cut([star], 6.48, WHITE, em=1.5)
wave_band(2.9, 0.12, 2.1, 0.0, 6.42, PINK)
wave_band(2.2, 0.10, 2.6, 1.3, 6.36, CORAL)
# sun with rays, between sky bands and hills
SUN = (0.35, 1.25)
rays = bpy.data.objects.new("rays", None); sc.collection.objects.link(rays); rays.location = (SUN[0], 6.31, SUN[1])
for k in range(18):
    a = k * math.pi / 9; w = 0.09
    o = cut([[(1.05 * math.cos(a - w), 1.05 * math.sin(a - w)), (1.75 * math.cos(a), 1.75 * math.sin(a)), (1.05 * math.cos(a + w), 1.05 * math.sin(a + w))]], 0, GOLD)
    o.parent = rays; o.location = (0, 0, 0)
rays.rotation_euler = (0, 0, 0); rays.keyframe_insert("rotation_euler", frame=1)
rays.rotation_euler = (0, math.radians(14), 0); rays.keyframe_insert("rotation_euler", frame=END)
for r, col, y in ((1.08, ORANGE, 6.29), (0.9, (1, 0.68, 0.15), 6.28), (0.7, (1, 0.8, 0.3), 6.27), (0.48, (1, 0.9, 0.55), 6.26)):
    cut([ell(SUN[0], SUN[1], r, r)], y, col, em=0.6)
wave_band(0.9, 0.08, 3.0, 0.4, 6.2, ORANGE)

# ---------------------------------------------------------------- L1 hills + distant temple (y 5.0 - 5.5)
wave_band(0.15, 0.35, 1.4, 2.0, 5.5, PURPLE)
tx = 1.75
temple = [(tx - 0.55, -6), (tx - 0.55, 0.6), (tx - 0.42, 0.6), (tx - 0.3, 1.3), (tx - 0.12, 1.75), (tx, 1.95), (tx + 0.12, 1.75), (tx + 0.3, 1.3), (tx + 0.42, 0.6), (tx + 0.55, 0.6), (tx + 0.55, -6)]
cut([temple], 5.3, INDIGO); cut([[(tx - 0.015, 1.94), (tx + 0.25, 2.05), (tx - 0.015, 2.16)]], 5.29, RED)
wave_band(-0.35, 0.25, 1.9, 0.7, 5.0, INDIGO)

# ---------------------------------------------------------------- L2 Hanuman (y ~4.0), kneeling, facing right
Y = 4.0
wave_band(-0.82, 0.05, 2.5, 0.0, Y + 0.12, TEAL)                       # ground he kneels on
chain(smooth([(-0.42, -0.1), (-0.9, 0.15), (-1.05, 0.8), (-0.92, 1.45), (-0.62, 1.68), (-0.48, 1.5), (-0.56, 1.38)]), 0.065, Y + 0.07, SAFFRON, step=0.0004)   # tail
# gada (mace) standing beside him
cut([cap((0.98, -0.8), (1.06, 0.62), 0.04)], Y + 0.04, GOLD)
cut([ell(1.08, 0.82, 0.22, 0.22)], Y + 0.035, GOLD); cut([ell(1.08, 0.82, 0.15, 0.15)], Y + 0.032, RED)
cut([ell(1.08, 0.82, 0.08, 0.08)], Y + 0.03, GOLD); cut([[(1.03, 1.02), (1.08, 1.2), (1.13, 1.02)]], Y + 0.036, GOLD)
# back leg (knee on the ground) and back arm
cut([cap((-0.18, -0.08), (-0.05, -0.72), 0.17)], Y + 0.03, SAFF_D); cut([cap((-0.05, -0.72), (-0.62, -0.76), 0.12)], Y + 0.0315, SAFF_D)
cut([cap((0.0, 0.74), (0.24, 0.32), 0.09)], Y + 0.025, SAFF_D); cut([cap((0.24, 0.32), (0.5, 0.06), 0.085)], Y + 0.0265, SAFF_D)
# torso, chest
cut([ell(0.02, 0.42, 0.34, 0.52)], Y + 0.02, SAFFRON)
cut([ell(0.13, 0.6, 0.24, 0.23)], Y + 0.016, (1, 0.5, 0.12))
# dhoti: hips + front thigh, red border
cut([ell(-0.02, -0.06, 0.4, 0.28)], Y + 0.012, YELLOW)
cut([cap((0.0, -0.1), (0.55, -0.16), 0.2)], Y + 0.011, YELLOW)
cut([cap((0.05, -0.32), (0.55, -0.34), 0.035)], Y + 0.009, RED)
cut([[(-0.3, 0.15), (0.35, 0.18), (0.33, 0.06), (-0.32, 0.03)]], Y + 0.01, RED)            # waist sash
# front shin and feet
cut([cap((0.56, -0.16), (0.6, -0.76), 0.12)], Y + 0.008, SAFFRON)
cut([ell(0.7, -0.79, 0.15, 0.055)], Y + 0.007, SAFF_D); cut([ell(-0.7, -0.79, 0.12, 0.05)], Y + 0.029, SAFF_D)
# sacred thread + necklace
cut([cap((-0.16, 0.86), (0.24, 0.12), 0.018)], Y + 0.006, CREAM)
for k in range(9):
    a = math.radians(200 + k * 17); cut([ell(0.1 + 0.2 * math.cos(a), 0.92 + 0.12 * math.sin(a), 0.028, 0.028)], Y + 0.005, GOLD)
# head, ear, face, eye
cut([ell(0.12, 1.12, 0.22, 0.22)], Y + 0.004, SAFFRON)
cut([ell(-0.02, 1.13, 0.075, 0.085)], Y + 0.0035, CREAM)
cut([ell(0.27, 1.05, 0.165, 0.125, rot=-0.15)], Y + 0.003, CREAM)
cut([ell(0.21, 1.17, 0.032, 0.02, rot=-0.2)], Y + 0.0025, (0.08, 0.03, 0.02))
cut([cap((0.29, 0.99), (0.38, 1.0), 0.008)], Y + 0.0025, MAROON)                             # smile
cut([[(0.05, 1.27), (0.13, 1.33), (0.22, 1.27), (0.13, 1.3)]], Y + 0.0025, RED)              # tilak band
# mukut (crown)
cut([[(-0.1, 1.28), (0.34, 1.28), (0.32, 1.37), (-0.08, 1.37)]], Y + 0.002, GOLD)
cut([[(-0.04, 1.36), (0.28, 1.36), (0.21, 1.55), (0.03, 1.55)]], Y + 0.0018, GOLD)
cut([[(0.04, 1.54), (0.2, 1.54), (0.12, 1.82)]], Y + 0.0016, GOLD)
cut([ell(0.12, 1.33, 0.035, 0.035)], Y + 0.0012, RED); cut([ell(0.12, 1.47, 0.03, 0.03)], Y + 0.0012, (0.1, 0.5, 0.3))
# front arm raising the pearl to his face
cut([cap((0.12, 0.8), (0.42, 0.42), 0.095)], Y - 0.002, SAFFRON)
cut([cap((0.42, 0.42), (0.5, 0.95), 0.085)], Y - 0.0035, SAFFRON)
cut([ell(0.46, 0.66, 0.1, 0.03, rot=1.4)], Y - 0.004, GOLD)                                  # armlet
cut([ell(0.52, 1.02, 0.085, 0.09)], Y - 0.004, SAFFRON)
held = cut([ell(0.57, 1.1, 0.055, 0.055)], Y - 0.006, WHITE, em=0.5)
emis = held.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
bpy.ops.object.light_add(type='POINT', location=(0.57, Y - 0.25, 1.1)); hl = bpy.context.object
hl.data.color = (1, 0.85, 0.6); hl.data.shadow_soft_size = 0.05
for f, v, e in ((1, 0.5, 0.5), (80, 0.5, 0.5), (140, 8, 12), (END, 8, 12)):
    emis.default_value = v; emis.keyframe_insert("default_value", frame=f)
    hl.data.energy = e; hl.data.keyframe_insert("energy", frame=f)

# ---------------------------------------------------------------- L3 temple arch with marigold toran (y 3.0)
AY = 3.0
outer = [(-6, -6), (6, -6), (6, 8), (-6, 8)]
inner = [(-1.5, -1.1)] + [(-1.5, 1.6)] + [(-1.5 + 1.5 * (1 - math.cos(t)), 1.6 + 1.7 * math.sin(t) ** 0.8) for t in [i * math.pi / 40 for i in range(1, 40)]] + [(1.5, 1.6), (1.5, -1.1)]
inner = inner[::-1]
cut([outer, inner], AY, MAROON)
# gold scalloped border around the opening
for i in range(len(inner)):
    if i % 2: continue
    x, z = inner[i]; cut([ell(x * 1.04, z + (0.03 if z > 1.6 else 0), 0.07, 0.07)], AY - 0.006, GOLD)
# marigold toran drooping across the top
for i in range(41):
    t = i / 40; x = -1.9 + 3.8 * t; z = 3.55 - 0.55 * 4 * t * (1 - t)
    cut([ell(x, z, 0.075, 0.075)], AY - 0.012, ORANGE if i % 2 else YELLOW)
    if i % 5 == 2: cut([ell(x, z - 0.17, 0.05, 0.11)], AY - 0.01, LEAF)
# side pillars painted on the arch sheet
for sx in (-2.2, 2.2):
    cut([[(sx - 0.25, -6), (sx + 0.25, -6), (sx + 0.25, 4.5), (sx - 0.25, 4.5)]], AY - 0.006, (0.65, 0.1, 0.14))
    for z in (-0.4, 1.2, 2.8): cut([[(sx - 0.3, z), (sx + 0.3, z), (sx + 0.3, z + 0.1), (sx - 0.3, z + 0.1)]], AY - 0.008, GOLD)
# lights between the arch and Hanuman: the shadow-box glow
for x in (-1.3, 1.3):
    bpy.ops.object.light_add(type='POINT', location=(x, AY + 0.4, 0.6)); p = bpy.context.object
    p.data.energy = 60; p.data.color = (1, 0.6, 0.3); p.data.shadow_soft_size = 0.3

# ---------------------------------------------------------------- L4 temple ledge with the broken necklace (y 1.6)
LY = 1.6; LT = -1.3
ledge = [(-6, -6), (6, -6), (6, LT), (-6, LT)]
cut([ledge], LY, RED)
for i in range(-30, 31):                                    # gold zig-zag trim
    x = i * 0.1; cut([[(x - 0.05, LT - 0.02), (x + 0.05, LT - 0.02), (x, LT - 0.12)]], LY - 0.004, GOLD)
cut([[(-6, LT - 0.2), (6, LT - 0.2), (6, LT - 0.24), (-6, LT - 0.24)]], LY - 0.004, GOLD)
# broken gold string lying along the ledge
string = [(-0.9, LT + 0.012), (-0.5, LT + 0.03), (-0.15, LT + 0.012), (0.25, LT + 0.04), (0.6, LT + 0.015)]
chain(string, 0.008, LY - 0.002, GOLD)
PEARLS = []
for i in range(34):
    x = random.uniform(-1.25, 1.25); r = random.uniform(0.035, 0.05); y = LY - 0.01 - random.uniform(0, 0.25)
    if i % 6 == 2:                                          # bitten half
        a0 = random.uniform(-0.5, 0.5); pts = ell(x, LT + r, r, r, a0=a0, a1=a0 + math.pi, n=24)
        cut([pts], y, WHITE)
    else:
        cut([ell(x, LT + r, r, r, n=40)], y, WHITE)
        cut([ell(x - r * 0.35, LT + r * 1.35, r * 0.25, r * 0.25, n=16)], y - 0.001, (1, 1, 1), em=1.0)   # highlight
# paper diyas on the ledge corners
for dx in (-1.15, 1.15):
    cut([ell(dx, LT + 0.0, 0.16, 0.09, a0=math.pi, a1=2 * math.pi, n=24)], LY - 0.3, (0.75, 0.25, 0.08))
    cut([[(dx - 0.16, LT), (dx + 0.16, LT), (dx + 0.12, LT + 0.03), (dx - 0.12, LT + 0.03)]], LY - 0.301, (0.6, 0.18, 0.05))
    fl = cut([ell(dx, LT + 0.12, 0.035, 0.08, n=24)], LY - 0.302, (1, 0.62, 0.1), em=6)
    bpy.ops.object.light_add(type='POINT', location=(dx, LY - 0.45, LT + 0.15)); p = bpy.context.object
    p.data.color = (1, 0.55, 0.2); p.data.shadow_soft_size = 0.03
    for f in range(1, END + 1, 3):
        p.data.energy = random.uniform(6, 11); p.data.keyframe_insert("energy", frame=f)

# ---------------------------------------------------------------- L5 foreground lotus and leaves (y 0.4)
FY = 0.4
for (x, z, rx, rz, rot) in ((-1.1, -1.6, 0.5, 0.26, 0.35), (1.15, -1.65, 0.55, 0.28, -0.3), (-0.6, -1.85, 0.45, 0.22, 0.1), (0.65, -1.9, 0.45, 0.22, -0.1)):
    cut([ell(x, z, rx, rz, rot=rot)], FY + 0.01, LEAF)
def lotus(cx, cz, s, y):
    for k, (a, rx, rz, col) in enumerate(((-0.9, 0.09, 0.28, (1, 0.6, 0.75)), (0.9, 0.09, 0.28, (1, 0.6, 0.75)), (-0.45, 0.1, 0.32, LOTUS), (0.45, 0.1, 0.32, LOTUS), (0, 0.11, 0.36, (0.98, 0.35, 0.58)))):
        cut([ell(cx + math.sin(a) * 0.18 * s, cz + 0.22 * s * math.cos(a), rx * s, rz * s, rot=-a)], y - k * 0.002, col)
lotus(-0.95, -1.25, 0.95, FY); lotus(1.0, -1.3, 0.85, FY)

# floating marigold petals drifting down between the layers
for i in range(22):
    x, z, y = random.uniform(-1.4, 1.4), random.uniform(-0.6, 3.2), random.uniform(1.9, 2.8)
    o = cut([ell(0, 0, 0.035, 0.022, n=16)], 0, ORANGE if i % 2 else YELLOW)
    o.location = (x, y, z); o.rotation_euler = (math.pi / 2, random.uniform(0, 6), 0)
    o.keyframe_insert("location", frame=1); o.keyframe_insert("rotation_euler", frame=1)
    o.location = (x + random.uniform(-0.3, 0.3), y, z - random.uniform(0.6, 1.2))
    o.rotation_euler = (math.pi / 2 + random.uniform(-1, 1), random.uniform(0, 6), random.uniform(-2, 2))
    o.keyframe_insert("location", frame=END); o.keyframe_insert("rotation_euler", frame=END)

# ---------------------------------------------------------------- lights, world
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.05, 0.04, 0.07, 1)
bpy.ops.object.light_add(type='AREA', location=(-2.2, -3.5, 4.5)); K = bpy.context.object
K.data.size = 4; K.data.energy = 520; K.data.color = (1, 0.93, 0.85)
K.rotation_euler = (Vector((0, 3, 0)) - K.location).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.light_add(type='AREA', location=(2.5, -2, 0)); F = bpy.context.object
F.data.size = 3; F.data.energy = 150; F.data.color = (0.7, 0.75, 1.0)
F.rotation_euler = (Vector((0, 3, 0)) - F.location).to_track_quat('-Z', 'Y').to_euler()

# ---------------------------------------------------------------- camera: close on the pearls, then crane up and back to Hanuman
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 32; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = float(__import__("os").environ.get("FSTOP", "1.4"))
for f, lens in ((1, 50), (40, 50), (170, 32), (END, 32)):
    cam.data.lens = lens; cam.data.keyframe_insert("lens", frame=f)
bpy.ops.object.empty_add(location=(0, LY - 0.1, LT)); focus = bpy.context.object; cam.data.dof.focus_object = focus
for f, loc, rot in ((1, (0.0, -0.2, -1.02), (81, 0, 0)), (40, (0.0, -0.3, -1.0), (82, 0, 0)),
                    (170, (0.08, -2.0, 0.45), (90, 0, 0)), (END, (0.1, -2.25, 0.5), (90, 0, 0))):
    cam.location = loc; cam.rotation_euler = tuple(math.radians(v) for v in rot)
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
for f, loc in ((1, (0, LY - 0.1, LT)), (60, (0, LY - 0.1, LT)), (160, (0.3, Y, 0.9)), (END, (0.3, Y, 0.9))):
    focus.location = loc; focus.keyframe_insert("location", frame=f)

# ---------------------------------------------------------------- render
r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4
sc.cycles.use_adaptive_sampling = True; r.use_persistent_data = True
r.resolution_y = RES_Y; r.resolution_x = int(RES_Y * 9 / 16) // 2 * 2
try:
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -0.35
except Exception:
    pass
r.image_settings.file_format = 'PNG'
if MODE == "still":
    sc.frame_set(FRAME); r.filepath = OUT; bpy.ops.render.render(write_still=True)
else:
    sc.frame_start = FRAME; r.filepath = OUT; bpy.ops.render.render(animation=True)
