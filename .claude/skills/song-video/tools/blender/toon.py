"""Blender (bpy) toolkit for song-video: anime toon look on CPU (Cycles), humanoid animation, scenery.

Import from a script run with `python3` (pip package `bpy`):
    import sys; sys.path.insert(0, ".claude/skills/song-video/tools/blender"); import toon as tn

Look: emission-only cel shading (N·L thresholded per material, no cast shadows) + inverted-hull ink
outlines – renders fast on CPU (Cycles, a few samples) and reads like anime. Characters: VRoid `.vrm`
(= glTF; imported with the built-in glTF importer), `.glb/.gltf`, `.fbx`; bones found by VRM or Mixamo
names. Poses are given in the character's own frame (pitch = swing forward/back, roll = raise sideways,
yaw = twist), so the same run cycle works on any rig.
"""
import math
import os
import shutil

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

LIGHT = Vector((0.45, -0.55, 0.7)).normalized()      # key light direction for cel shading (world)
INK = (0.12, 0.07, 0.05)


# ---------------------------------------------------------------- scene + render
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def setup_render(sc, w=1080, h=1920, fps=12, samples=4, out=None):
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 0                       # emission only: no light bounces needed
    sc.cycles.transparent_max_bounces = 12          # outline shells + hair cut-outs
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.fps = fps
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.render.image_settings.file_format = "PNG"
    if out:
        sc.render.filepath = out
    return sc


def world_color(sc, rgb):
    w = bpy.data.worlds.new("world")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (*rgb, 1)


# ---------------------------------------------------------------- materials
def _nodes(m):
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    return nt, nt.nodes, nt.links


def toon_material(name, color=(0.8, 0.8, 0.8), image=None, shade=0.62, threshold=0.18, rim=0.0, light=LIGHT):
    """Cel shading: lit colour where N·L > threshold, color*shade (warm-tinted) elsewhere. image: bpy image or None."""
    m = bpy.data.materials.new(name)
    nt, N, L = _nodes(m)
    out = N.new("ShaderNodeOutputMaterial")
    emit = N.new("ShaderNodeEmission")
    geo = N.new("ShaderNodeNewGeometry")
    dot = N.new("ShaderNodeVectorMath"); dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = light
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    e0, e1 = ramp.color_ramp.elements
    e0.position, e0.color = 0.0, (shade * 0.92, shade * 0.85, shade * 1.0, 1)   # cool-violet shadow tint
    e1.position, e1.color = threshold, (1, 1, 1, 1)
    mul = N.new("ShaderNodeMixRGB"); mul.blend_type = "MULTIPLY"; mul.inputs[0].default_value = 1
    L.new(geo.outputs["Normal"], dot.inputs[0])
    L.new(dot.outputs["Value"], ramp.inputs[0])
    L.new(ramp.outputs[0], mul.inputs[2])
    if image is not None:
        tex = N.new("ShaderNodeTexImage"); tex.image = image
        L.new(tex.outputs[0], mul.inputs[1])
        alpha = tex.outputs[1]
    else:
        mul.inputs[1].default_value = (*color, 1)
        alpha = None
    L.new(mul.outputs[0], emit.inputs[0])
    if alpha is not None:                              # cut-out hair cards / eyelashes
        mix = N.new("ShaderNodeMixShader"); tr = N.new("ShaderNodeBsdfTransparent")
        L.new(alpha, mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(emit.outputs[0], mix.inputs[2])
        L.new(mix.outputs[0], out.inputs[0])
    else:
        L.new(emit.outputs[0], out.inputs[0])
    return m


def flat_material(name, color, strength=1.0):
    m = bpy.data.materials.new(name)
    nt, N, L = _nodes(m)
    e = N.new("ShaderNodeEmission"); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = strength
    o = N.new("ShaderNodeOutputMaterial"); L.new(e.outputs[0], o.inputs[0])
    return m


def image_material(name, path, strength=1.0):
    """Unlit image (painted backdrops)."""
    m = bpy.data.materials.new(name)
    nt, N, L = _nodes(m)
    t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(path)
    e = N.new("ShaderNodeEmission"); e.inputs[1].default_value = strength
    o = N.new("ShaderNodeOutputMaterial")
    L.new(t.outputs[0], e.inputs[0]); L.new(e.outputs[0], o.inputs[0])
    return m


def ink_material():
    """Outline shell material (normals flipped): ink on its front faces – the far side of the shell, visible
    only past the silhouette – and transparent on its back faces (works in Cycles,
    which ignores backface culling)."""
    m = bpy.data.materials.get("ink")
    if m:
        return m
    m = bpy.data.materials.new("ink")
    nt, N, L = _nodes(m)
    geo = N.new("ShaderNodeNewGeometry")
    e = N.new("ShaderNodeEmission"); e.inputs[0].default_value = (*INK, 1)
    tr = N.new("ShaderNodeBsdfTransparent")
    mix = N.new("ShaderNodeMixShader")
    o = N.new("ShaderNodeOutputMaterial")
    L.new(geo.outputs["Backfacing"], mix.inputs[0]); L.new(e.outputs[0], mix.inputs[1]); L.new(tr.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], o.inputs[0])
    m.use_backface_culling = True
    return m


def outline(obj, thickness=0.012):
    """Inverted-hull outline: solidify with flipped normals + backface-culled ink material."""
    if obj.type != "MESH":
        return
    ink = ink_material()
    obj.data.materials.append(ink)
    mod = obj.modifiers.new("ink", "SOLIDIFY")
    mod.thickness = -thickness
    mod.use_flip_normals = True
    mod.use_rim = False
    mod.material_offset = len(obj.data.materials) - 1
    mod.offset = 1.0


def toonify(objects, outline_px=0.006):
    """Replace imported (PBR/MToon fallback) materials with toon ones, keeping base colour / texture."""
    cache = {}
    for ob in objects:
        if ob.type != "MESH":
            continue
        for slot in ob.material_slots:
            m = slot.material
            if m is None or m.name in ("ink",):
                continue
            if m.name not in cache:
                img, col = None, (0.8, 0.8, 0.8)
                if m.use_nodes:
                    bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                    if bsdf:
                        inp = bsdf.inputs["Base Color"]
                        if inp.is_linked:
                            src = inp.links[0].from_node
                            while src and src.type != "TEX_IMAGE" and src.inputs and any(i.is_linked for i in src.inputs):
                                src = next(i.links[0].from_node for i in src.inputs if i.is_linked)
                            if src is not None and src.type == "TEX_IMAGE":
                                img = src.image
                        else:
                            col = tuple(inp.default_value[:3])
                low = m.name.lower()
                skin = any(k in low for k in ("skin", "face", "body"))
                cache[m.name] = toon_material("toon_" + m.name, col, img, shade=0.78 if skin else 0.62,
                                              threshold=0.1 if skin else 0.18)
            slot.material = cache[m.name]
        outline(ob, outline_px)


# ---------------------------------------------------------------- characters
HUMANOID = {   # role: candidate bone names (VRoid / VRM, Mixamo, generic)
    "hips": ["J_Bip_C_Hips", "mixamorig:Hips", "Hips", "hips"],
    "spine": ["J_Bip_C_Spine", "mixamorig:Spine", "Spine", "spine"],
    "chest": ["J_Bip_C_Chest", "mixamorig:Spine1", "Chest", "chest"],
    "upperChest": ["J_Bip_C_UpperChest", "mixamorig:Spine2", "UpperChest"],
    "neck": ["J_Bip_C_Neck", "mixamorig:Neck", "Neck", "neck"],
    "head": ["J_Bip_C_Head", "mixamorig:Head", "Head", "head"],
}
for side, S, M in (("L", "L", "Left"), ("R", "R", "Right")):
    HUMANOID.update({
        f"shoulder{side}": [f"J_Bip_{S}_Shoulder", f"mixamorig:{M}Shoulder", f"{M}Shoulder"],
        f"upperArm{side}": [f"J_Bip_{S}_UpperArm", f"mixamorig:{M}Arm", f"{M}UpperArm", f"{M}Arm"],
        f"lowerArm{side}": [f"J_Bip_{S}_LowerArm", f"mixamorig:{M}ForeArm", f"{M}LowerArm", f"{M}ForeArm"],
        f"hand{side}": [f"J_Bip_{S}_Hand", f"mixamorig:{M}Hand", f"{M}Hand"],
        f"upperLeg{side}": [f"J_Bip_{S}_UpperLeg", f"mixamorig:{M}UpLeg", f"{M}UpperLeg", f"{M}UpLeg"],
        f"lowerLeg{side}": [f"J_Bip_{S}_LowerLeg", f"mixamorig:{M}Leg", f"{M}LowerLeg", f"{M}Leg"],
        f"foot{side}": [f"J_Bip_{S}_Foot", f"mixamorig:{M}Foot", f"{M}Foot"],
    })


def import_character(path, name=None):
    """Import a .vrm / .glb / .gltf / .fbx character. Returns (armature, meshes)."""
    before = set(bpy.data.objects)
    ext = os.path.splitext(path)[1].lower()
    if ext == ".vrm":                                   # a VRM file is binary glTF: load it as .glb
        tmp = os.path.join(bpy.app.tempdir or "/tmp", os.path.basename(path)[:-4] + ".glb")
        shutil.copy(path, tmp)
        path, ext = tmp, ".glb"
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=path)
    elif ext == ".blend":
        with bpy.data.libraries.load(path) as (src, dst):
            dst.objects = src.objects
        for o in dst.objects:
            bpy.context.scene.collection.objects.link(o)
    new = [o for o in bpy.data.objects if o not in before]
    arm = next((o for o in new if o.type == "ARMATURE"), None)
    meshes = [o for o in new if o.type == "MESH"]
    if name and arm:
        arm.name = name
    return arm, meshes


class Rig:
    """Pose a humanoid in its own frame. rot(role, pitch=, roll=, yaw=) in degrees, relative to rest.
    pitch +: the limb swings FORWARD (thigh/upper arm), knee/elbow bend use bend(); roll +: raises the limb
    outward to the side (arms) / leans the spine to the character's right; yaw +: turns left."""

    def __init__(self, arm):
        self.arm = arm
        self.b = {}
        for role, names in HUMANOID.items():
            for n in names:
                if n in arm.pose.bones:
                    self.b[role] = arm.pose.bones[n]
                    break
        for pb in arm.pose.bones:
            pb.rotation_mode = "QUATERNION"
        # character frame from the rest pose (armature space)
        up = Vector((0, 0, 1))
        fl = self.b.get("footL") or self.b.get("footR")
        fwd = None
        if fl is not None:
            v = fl.bone.tail_local - fl.bone.head_local
            v.z = 0
            if v.length > 1e-4:
                fwd = v.normalized()
        if fwd is None:
            fwd = Vector((0, -1, 0))
        self.fwd, self.up = fwd, up
        self.right = fwd.cross(up).normalized()          # character's right
        L, R = self.b.get("upperArmL"), self.b.get("upperArmR")
        if L is not None and (L.bone.head_local - (R.bone.head_local if R else L.bone.head_local)).dot(self.right) > 0:
            self.right = -self.right                     # the L arm must be on the character's left
        self.left = -self.right

    def _axis_local(self, pb, axis_arm):
        return (pb.bone.matrix_local.to_3x3().inverted() @ axis_arm).normalized()

    def rot(self, role, pitch=0.0, roll=0.0, yaw=0.0):
        pb = self.b.get(role)
        if pb is None:
            return
        side = -1 if role.endswith("R") else 1
        q = Quaternion()
        # pitch about the character's lateral axis: + swings the far end forward
        if pitch:
            q = Quaternion(self._axis_local(pb, self.right), math.radians(pitch)) @ q
        if roll:
            # + raises the limb outward: left limbs rotate about -fwd, right limbs about +fwd
            q = Quaternion(self._axis_local(pb, self.fwd * side), math.radians(roll)) @ q
        if yaw:
            q = Quaternion(self._axis_local(pb, self.up), math.radians(yaw)) @ q
        pb.rotation_quaternion = q

    def reset(self):
        for pb in self.arm.pose.bones:
            pb.rotation_quaternion = Quaternion()
            pb.location = (0, 0, 0)

    def pose(self, p):
        """p: {role: (pitch, roll, yaw)} – unspecified bones go back to rest."""
        self.reset()
        for role, v in p.items():
            if role.startswith("_"):
                continue
            self.rot(role, *v)

    def key(self, frame):
        for pb in self.arm.pose.bones:
            pb.keyframe_insert("rotation_quaternion", frame=frame)


# rest pose of VRM is a T-pose: arms out sideways. A_DOWN brings them down beside the body.
A_DOWN = 72


def pose_idle(t, sway=0.0):
    s = math.sin(t * 2.0)
    return {
        "upperArmL": (4, -A_DOWN + 2 * s, 0), "upperArmR": (4, -A_DOWN + 2 * s, 0),
        "lowerArmL": (12, 0, 0), "lowerArmR": (12, 0, 0),
        "spine": (1.5 * s, sway, 0), "head": (2 * math.sin(t * 0.9), 0, 3 * math.sin(t * 0.6)),
    }


def pose_run(u, intensity=1.0):
    """Run cycle at phase u (cycles)."""
    ph = u * 2 * math.pi
    s = math.sin(ph)
    k = lambda q: 12 + 80 * max(0.0, -math.sin(q + 0.6))
    a = intensity
    return {
        "upperLegL": (38 * s * a, 0, 0), "upperLegR": (-38 * s * a, 0, 0),
        "lowerLegL": (-k(ph) * a, 0, 0), "lowerLegR": (-k(ph + math.pi) * a, 0, 0),
        "footL": (10 * s, 0, 0), "footR": (-10 * s, 0, 0),
        "upperArmL": (-40 * s * a, -A_DOWN + 6, 0), "upperArmR": (40 * s * a, -A_DOWN + 6, 0),
        "lowerArmL": (80, 0, 0), "lowerArmR": (80, 0, 0),
        "spine": (12 * a, 0, 6 * s * a), "chest": (3, 0, -4 * s * a), "head": (-8 * a, 0, -4 * s * a),
        "_bob": 0.04 * abs(math.cos(ph)) * a,
    }


def pose_walk(u):
    p = pose_run(u, 0.45)
    p["lowerArmL"] = p["lowerArmR"] = (25, 0, 0)
    p["spine"] = (3, 0, p["spine"][2])
    return p


def pose_arms_open(k):
    """k 0..1: arms open wide in welcome."""
    return {"upperArmL": (25 * k, -A_DOWN + (A_DOWN - 10) * k, 0), "upperArmR": (25 * k, -A_DOWN + (A_DOWN - 10) * k, 0),
            "lowerArmL": (15, 0, 0), "lowerArmR": (15, 0, 0), "head": (-6 * k, 0, 0), "spine": (-4 * k, 0, 0)}


def pose_cup_hands(k):
    """Hands cupped in front of the chest (holding something small)."""
    return {"upperArmL": (35 * k, -A_DOWN + 8, 0), "upperArmR": (35 * k, -A_DOWN + 8, 0),
            "lowerArmL": (95 * k, 0, -25 * k), "lowerArmR": (95 * k, 0, -25 * k), "head": (14 * k, 0, 0), "spine": (6 * k, 0, 0)}


def blend(a, b, k):
    out = {}
    for role in set(a) | set(b):
        va, vb = a.get(role, (0, 0, 0)), b.get(role, (0, 0, 0))
        if isinstance(va, (int, float)) or isinstance(vb, (int, float)):
            out[role] = (va if isinstance(va, (int, float)) else 0) * (1 - k) + (vb if isinstance(vb, (int, float)) else 0) * k
        else:
            out[role] = tuple(x * (1 - k) + y * k for x, y in zip(va, vb))
    return out


# ---------------------------------------------------------------- face (VRoid blend shapes)
FACE = {"blink": ["Fcl_EYE_Close", "Blink", "blink", "eyeBlink"], "a": ["Fcl_MTH_A", "A", "aa", "vrc.v_aa"],
        "joy": ["Fcl_ALL_Joy", "Joy", "happy"], "surprised": ["Fcl_ALL_Surprised", "Surprised"]}


def face_keys(meshes):
    found = {}
    for ob in meshes:
        sk = ob.data.shape_keys
        if not sk:
            continue
        for role, names in FACE.items():
            for n in names:
                if n in sk.key_blocks and role not in found:
                    found[role] = sk.key_blocks[n]
    return found


def set_face(keys, frame, **vals):
    for role, v in vals.items():
        kb = keys.get(role)
        if kb is not None:
            kb.value = max(0.0, min(1.0, v))
            kb.keyframe_insert("value", frame=frame)


def blink_at(t, seed=0.0):
    k = (t + seed) % 3.4
    return math.sin(k / 0.14 * math.pi) if k < 0.14 else 0.0


# ---------------------------------------------------------------- scenery
def backdrop(cam, path, dist=60.0):
    """A painted image on a plane filling the camera view at distance `dist` (parented to the camera)."""
    sc = bpy.context.scene
    ar = sc.render.resolution_x / sc.render.resolution_y
    bpy.ops.mesh.primitive_plane_add(size=1)
    p = bpy.context.object
    p.name = "backdrop"
    cam_data = cam.data
    fov = cam_data.angle if ar >= 1 else 2 * math.atan(math.tan(cam_data.angle / 2) * ar)   # horizontal fov
    w = 2 * dist * math.tan(fov / 2) * 1.08
    p.scale = (w, w / ar, 1)
    p.parent = cam
    p.location = (0, 0, -dist)
    p.data.materials.append(image_material("backdrop", path))
    return p


def ground(color=(0.42, 0.55, 0.22), size=200):
    bpy.ops.mesh.primitive_plane_add(size=size)
    g = bpy.context.object
    g.name = "ground"
    g.data.materials.append(toon_material("ground", color, shade=0.75, threshold=0.05))
    return g


def tree(loc, height=6.0, seed=1, greens=((0.24, 0.37, 0.16), (0.33, 0.48, 0.2), (0.49, 0.61, 0.24))):
    import random
    r = random.Random(seed)
    bark = toon_material(f"bark{seed}", (0.35, 0.22, 0.14), shade=0.6)
    bpy.ops.mesh.primitive_cone_add(radius1=0.45, radius2=0.22, depth=height, location=(loc[0], loc[1], height / 2))
    trunk = bpy.context.object
    trunk.data.materials.append(bark)
    outline(trunk, 0.04)
    for i in range(14):
        a, d = r.random() * 6.283, r.random() ** 0.5 * 2.2
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0 + r.random() * 0.9,
                                              location=(loc[0] + math.cos(a) * d, loc[1] + math.sin(a) * d * 0.7,
                                                        height + r.random() * 1.6 - 0.3))
        c = bpy.context.object
        bpy.ops.object.shade_smooth()
        c.data.materials.append(toon_material(f"leaf{seed}_{i}", greens[i % len(greens)], shade=0.6, threshold=0.25))
        outline(c, 0.05)
    return trunk


def flowers(area=((-12, 12), (-4, 30)), n=300, seed=3, colors=((1.0, 0.8, 0.2), (1.0, 0.6, 0.2))):
    """Low-poly flower heads scattered on the ground (instanced copies of a few meshes)."""
    import random
    r = random.Random(seed)
    protos = []
    for i, c in enumerate(colors):
        bpy.ops.mesh.primitive_circle_add(vertices=5, radius=0.09, fill_type="TRIFAN", location=(0, 0, -50))
        f = bpy.context.object
        f.data.materials.append(toon_material(f"flower{i}", c, shade=0.8, threshold=0.0))
        protos.append(f)
    for k in range(n):
        p = protos[k % len(protos)]
        o = p.copy()
        o.data = p.data
        bpy.context.scene.collection.objects.link(o)
        o.location = (r.uniform(*area[0]), r.uniform(*area[1]), 0.12 + r.random() * 0.15)
        o.rotation_euler = (math.radians(r.uniform(50, 80)), 0, r.uniform(0, 6.28))
        o.scale = [0.8 + r.random() * 0.8] * 3


def camera(loc, look_at, lens=40):
    bpy.ops.object.camera_add(location=loc)
    cam = bpy.context.object
    cam.data.lens = lens
    d = Vector(look_at) - Vector(loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    return cam


def look(cam, target):
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
