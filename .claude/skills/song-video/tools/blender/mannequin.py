"""A stand-in humanoid with VRoid/VRM bone names (T-pose, facing -Y, 1.6 m) for testing poses and
scenes before the user's real characters arrive. Not for final videos."""
import bpy
from mathutils import Vector

import toon as tn

BONES = [  # name, head, tail, parent
    ("J_Bip_C_Hips", (0, 0, 0.92), (0, 0, 1.0), None),
    ("J_Bip_C_Spine", (0, 0, 1.0), (0, 0, 1.12), "J_Bip_C_Hips"),
    ("J_Bip_C_Chest", (0, 0, 1.12), (0, 0, 1.26), "J_Bip_C_Spine"),
    ("J_Bip_C_UpperChest", (0, 0, 1.26), (0, 0, 1.36), "J_Bip_C_Chest"),
    ("J_Bip_C_Neck", (0, 0, 1.36), (0, 0, 1.43), "J_Bip_C_UpperChest"),
    ("J_Bip_C_Head", (0, 0, 1.43), (0, 0, 1.62), "J_Bip_C_Neck"),
]
for s, x in (("L", 1), ("R", -1)):
    BONES += [
        (f"J_Bip_{s}_Shoulder", (0.03 * x, 0, 1.33), (0.15 * x, 0, 1.33), "J_Bip_C_UpperChest"),
        (f"J_Bip_{s}_UpperArm", (0.15 * x, 0, 1.33), (0.42 * x, 0, 1.33), f"J_Bip_{s}_Shoulder"),
        (f"J_Bip_{s}_LowerArm", (0.42 * x, 0, 1.33), (0.66 * x, 0, 1.33), f"J_Bip_{s}_UpperArm"),
        (f"J_Bip_{s}_Hand", (0.66 * x, 0, 1.33), (0.74 * x, 0, 1.33), f"J_Bip_{s}_LowerArm"),
        (f"J_Bip_{s}_UpperLeg", (0.09 * x, 0, 0.9), (0.09 * x, 0, 0.5), "J_Bip_C_Hips"),
        (f"J_Bip_{s}_LowerLeg", (0.09 * x, 0, 0.5), (0.09 * x, 0, 0.08), f"J_Bip_{s}_UpperLeg"),
        (f"J_Bip_{s}_Foot", (0.09 * x, 0, 0.08), (0.09 * x, -0.14, 0.02), f"J_Bip_{s}_LowerLeg"),
    ]


def build(name="mannequin", skin=(0.96, 0.8, 0.68), top=(0.18, 0.56, 0.54), pants=(0.17, 0.21, 0.31),
          hair=(0.23, 0.12, 0.17), shoes=(0.42, 0.23, 0.13)):
    arm_data = bpy.data.armatures.new(name)
    arm = bpy.data.objects.new(name, arm_data)
    bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    eb = {}
    for n, h, t, p in BONES:
        b = arm_data.edit_bones.new(n)
        b.head, b.tail = h, t
        if p:
            b.parent = eb[p]
            b.use_connect = False
        eb[n] = b
    bpy.ops.object.mode_set(mode="OBJECT")
    M = lambda n, c, sh=0.62: tn.toon_material(f"{name}_{n}", c, shade=sh)
    mats = {"skin": M("skin", skin, 0.8), "top": M("top", top), "pants": M("pants", pants), "hair": M("hair", hair, 0.55),
            "shoes": M("shoes", shoes), "eye": tn.flat_material(f"{name}_eye", (0.13, 0.07, 0.05))}
    import math
    H = math.pi / 2
    specs = [
        ("J_Bip_C_Head", "sphere", "skin", (0, 0, 1.53), (0.12, 0.12, 0.135)),
        ("J_Bip_C_Head", "sphere", "hair", (0, 0.015, 1.565), (0.128, 0.128, 0.125)),
        ("J_Bip_C_Head", "sphere", "eye", (0.042, -0.108, 1.53), (0.018, 0.01, 0.028)),
        ("J_Bip_C_Head", "sphere", "eye", (-0.042, -0.108, 1.53), (0.018, 0.01, 0.028)),
        ("J_Bip_C_Neck", "cyl", "skin", (0, 0, 1.4), (0.04, 0.04, 0.08)),
        ("J_Bip_C_Chest", "sphere", "top", (0, 0, 1.22), (0.15, 0.1, 0.17)),
        ("J_Bip_C_Spine", "cyl", "top", (0, 0, 1.0), (0.14, 0.095, 0.22)),
        ("J_Bip_C_Hips", "sphere", "pants", (0, 0, 0.9), (0.15, 0.1, 0.09)),
    ]
    for s_, x in (("L", 1), ("R", -1)):
        specs += [
            (f"J_Bip_{s_}_UpperArm", "cyl", "top", (0.285 * x, 0, 1.33), (0.04, 0.04, 0.27), (0, H, 0)),
            (f"J_Bip_{s_}_LowerArm", "cyl", "top", (0.54 * x, 0, 1.33), (0.034, 0.034, 0.24), (0, H, 0)),
            (f"J_Bip_{s_}_Hand", "sphere", "skin", (0.7 * x, 0, 1.33), (0.05, 0.03, 0.045)),
            (f"J_Bip_{s_}_UpperLeg", "cyl", "pants", (0.09 * x, 0, 0.7), (0.065, 0.065, 0.4)),
            (f"J_Bip_{s_}_LowerLeg", "cyl", "pants", (0.09 * x, 0, 0.29), (0.05, 0.05, 0.42)),
            (f"J_Bip_{s_}_Foot", "sphere", "shoes", (0.09 * x, -0.05, 0.04), (0.05, 0.11, 0.04)),
        ]
    # one skinned mesh: every part rigidly weighted to its bone (like a real character's skin weights)
    parts = []
    for sp in specs:
        bone, prim, mat, loc, scale = sp[:5]
        rot = sp[5] if len(sp) > 5 else (0, 0, 0)
        if prim == "sphere":
            bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1, location=loc, rotation=rot, scale=scale)
        else:
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1, depth=1, location=loc, rotation=rot, scale=scale)
        o = bpy.context.object
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        bpy.ops.object.shade_smooth()
        o.data.materials.append(mats[mat])
        vg = o.vertex_groups.new(name=bone)
        vg.add(list(range(len(o.data.vertices))), 1.0, "REPLACE")
        parts.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    body = bpy.context.object
    body.name = name + "_body"
    body.parent = arm
    mod = body.modifiers.new("arm", "ARMATURE")
    mod.object = arm
    tn.outline(body, 0.008)
    return arm, [body]
