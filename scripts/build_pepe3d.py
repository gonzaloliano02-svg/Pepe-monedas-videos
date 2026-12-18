"""Build the realistic Pepe 3D character (public/models/pepe.glb) from MakeHuman CC0 assets.

Run with Blender's Python module (pip install bpy, Python 3.11):
    python scripts/build_pepe3d.py <mpfb2/src/mpfb/data> <makehuman_system_assets dir> <out.glb>

Everything is read straight from the CC0 data files (base mesh, targets, proxies, rig, weights):
- body: hm08 base mesh, macro targets for a ~40-year-old, slightly chubby caucasian man, bald;
- face morphs (MakeHuman expression units): mouthOpen, blink, browsUp, browsDown, smile;
- proxies fitted like MakeHuman does: eyes, eyebrows, eyelashes, teeth, tongue, t-shirt + jeans, sneakers;
- game_engine skeleton (UE-style bone names) + two eye bones, skin weights from MakeHuman;
- round glasses (Pepe's trademark) modelled here and bound to the head bone.
"""
import gzip
import json
import math
import os
import sys

import bpy
import numpy as np
from PIL import Image

DATA, ASSETS, OUT = sys.argv[-3], sys.argv[-2], sys.argv[-1]
TMP = os.path.join(os.path.dirname(OUT), "_pepe_tex")
os.makedirs(TMP, exist_ok=True)


# ---------------------------------------------------------------- obj / targets
def read_obj(path):
    V, VT, F, FT, G = [], [], [], [], []
    group = ""
    with open(path) as fh:
        for line in fh:
            w = line.split()
            if not w:
                continue
            if w[0] == "v":
                V.append([float(x) for x in w[1:4]])
            elif w[0] == "vt":
                VT.append([float(x) for x in w[1:3]])
            elif w[0] == "g":
                group = w[1] if len(w) > 1 else ""
            elif w[0] == "f":
                vs, ts = [], []
                for c in w[1:]:
                    p = c.split("/")
                    vs.append(int(p[0]) - 1)
                    ts.append(int(p[1]) - 1 if len(p) > 1 and p[1] else -1)
                F.append(vs)
                FT.append(ts)
                G.append(group)
    return np.array(V), np.array(VT) if VT else None, F, FT, G


def read_target(path):
    idx, d = [], []
    with gzip.open(path, "rt") as fh:
        for line in fh:
            line = line.strip()
            if not line or line[0] in "#\"":
                continue
            p = line.split()
            idx.append(int(p[0]))
            d.append([float(p[1]), float(p[2]), float(p[3])])
    return np.array(idx, dtype=int), np.array(d)


def target_delta(n, path, weight=1.0):
    out = np.zeros((n, 3))
    if weight == 0:
        return out
    i, d = read_target(path)
    if len(i):
        out[i] += d * weight
    return out


BV, BVT, BF, BFT, BG = read_obj(os.path.join(DATA, "3dobjs", "base.obj"))
N = len(BV)
T = os.path.join(DATA, "targets")

# --- macro shape: male, ~40 y (age 0.615 -> young .77 / old .23), weight 0.6 (avg .8 / max .2), avg muscle
age = {"young": 0.77, "old": 0.23}
wt = {"averageweight": 0.8, "maxweight": 0.2}
shape = BV.copy()
for a, aw in age.items():
    shape += target_delta(N, os.path.join(T, "macrodetails", f"caucasian-male-{a}.target.gz"), aw)
    for k, kw in wt.items():
        shape += target_delta(N, os.path.join(T, "macrodetails", f"universal-male-{a}-averagemuscle-{k}.target.gz"), aw * kw)

# small face tweaks for character: rounder head, a bit bigger nose
for name, w in [("head/head-round.target.gz", 0.5), ("nose/nose-scale-depth-incr.target.gz", 0.25),
                ("nose/nose-scale-horiz-incr.target.gz", 0.2)]:
    p = os.path.join(T, name)
    if os.path.exists(p):
        shape += target_delta(N, p, w)

for name, w in [("eyes/l-eye-scale-incr.target.gz", 0.35), ("eyes/r-eye-scale-incr.target.gz", 0.35),
                ("expression/units/caucasian/eye-left-opened-up.target.gz", 0.3),
                ("expression/units/caucasian/eye-right-opened-up.target.gz", 0.3)]:
    p = os.path.join(T, name)
    if os.path.exists(p):
        shape += target_delta(N, p, w)

# --- face morphs (deltas on the shaped mesh)
U = os.path.join(T, "expression", "units", "caucasian")
def unit(*names, w=1.0):
    d = np.zeros((N, 3))
    for nm in names:
        d += target_delta(N, os.path.join(U, nm + ".target.gz"), w)
    return d

MORPHS = {
    "mouthOpen": unit("mouth-open", w=0.9),
    "blink": unit("eye-left-closure", "eye-right-closure"),
    "browsUp": unit("eyebrows-left-up", "eyebrows-right-up"),
    "browsDown": unit("eyebrows-left-down", "eyebrows-right-down"),
    "smile": unit("mouth-corner-puller", w=0.8),
}

# group -> vertex set
groups = {}
for f, g in zip(BF, BG):
    groups.setdefault(g, set()).update(f)


# ---------------------------------------------------------------- proxies (mhclo)
def read_mhclo(path):
    folder = os.path.dirname(path)
    m = {"verts": [], "del": [], "scale": {}, "obj": None, "mat": None}
    status = ""
    with open(path, encoding="utf-8", errors="ignore") as fh:
        for line in fh:
            w = line.split()
            if not w or w[0].startswith("#"):
                continue
            if status == "v":
                if not w[0].lstrip("-").isdigit():
                    pass  # a key line inside the verts block (e.g. "material ..."): handle it below, keep reading verts
                else:
                    if len(w) == 1:
                        v = int(w[0])
                        m["verts"].append(((v, v, v), (1, 0, 0), (0, 0, 0)))
                    else:
                        m["verts"].append(((int(w[0]), int(w[1]), int(w[2])), tuple(map(float, w[3:6])), tuple(map(float, w[6:9]))))
                    continue
            if status == "d":
                if not (w[0].isdigit() or w[0] == "-"):
                    status = ""
                else:
                    seq, prev = False, None
                    for t in w:
                        if t == "-":
                            seq = True
                            continue
                        v = int(t)
                        if seq:
                            m["del"].extend(range(prev + 1, v + 1))
                            seq = False
                        else:
                            m["del"].append(v)
                        prev = v
                    continue
            k = w[0]
            if k == "obj_file":
                m["obj"] = os.path.join(folder, w[1])
            elif k == "material":
                m["mat"] = os.path.normpath(os.path.join(folder, w[1]))
            elif k in ("x_scale", "y_scale", "z_scale"):
                m["scale"][k[0]] = (int(w[1]), int(w[2]), float(w[3]))
            elif k == "verts":
                status = "v"
            elif k == "delete_verts":
                status = "d"
    return m


def fit(m, H):
    s = m["scale"]
    size = np.ones(3)
    for ax, i in (("x", 0), ("y", 1), ("z", 2)):
        if ax in s:
            a, b, d = s[ax]
            size[i] = abs(H[a, i] - H[b, i]) / d
    idx = np.array([v[0] for v in m["verts"]])
    w = np.array([v[1] for v in m["verts"]])
    off = np.array([v[2] for v in m["verts"]]) * size
    return (H[idx] * w[:, :, None]).sum(1) + off, idx, w


def read_mhmat(path):
    out = {}
    if not path or not os.path.exists(path):
        return out
    folder = os.path.dirname(path)
    with open(path, encoding="utf-8", errors="ignore") as fh:
        for line in fh:
            w = line.split()
            if len(w) >= 2 and w[0] in ("diffuseTexture", "normalmapTexture", "transparencymapTexture"):
                out[w[0]] = os.path.join(folder, w[1])
            if len(w) >= 4 and w[0] == "diffuseColor":
                out["diffuseColor"] = tuple(map(float, w[1:4]))
    return out


A = ASSETS
PROXIES = [
    # name, mhclo, material override
    ("eyes", f"{A}/eyes/high-poly/high-poly.mhclo", f"{A}/eyes/materials/brown.mhmat"),
    ("eyebrows", f"{A}/eyebrows/eyebrow009/eyebrow009.mhclo", None),
    ("eyelashes", f"{A}/eyelashes/eyelashes02/eyelashes02.mhclo", None),
    ("teeth", f"{A}/teeth/teeth_base/teeth_base.mhclo", None),
    ("tongue", f"{A}/tongue/tongue01/tongue01.mhclo", None),
    ("clothes", f"{A}/clothes/male_casualsuit04/male_casualsuit04.mhclo", None),
    ("shoes", f"{A}/clothes/shoes05/shoes05.mhclo", None),
]

# ---------------------------------------------------------------- textures
def tex(src, name, size, mode="RGB", fix=None):
    if not src or not os.path.exists(src):
        return None
    im = Image.open(src)
    im = im.convert("RGBA" if mode == "RGBA" else "RGB")
    if fix:
        im = fix(im)
    if max(im.size) > size:
        im = im.resize((size, size), Image.LANCZOS)
    out = os.path.join(TMP, name + (".png" if mode == "RGBA" else ".jpg"))
    im.save(out, quality=90) if mode != "RGBA" else im.save(out)
    return out


def shirt_fix(im):
    # paint out the MakeHuman logo on the chest and turn the orange trims into the shirt colour
    a = np.array(im).astype(np.float32)
    h, w = a.shape[:2]
    cx, cy, r = int(1141 / 2048 * w), int(341 / 2048 * h), int(135 / 2048 * w)
    patch = a[cy + r + 10:cy + 3 * r + 10, cx - r:cx + r].copy()  # plain fabric just below the logo
    yy, xx = np.mgrid[-r:r, -r:r]
    mask = (xx ** 2 + yy ** 2) <= r * r
    region = a[cy - r:cy + r, cx - r:cx + r]
    region[mask] = patch[mask]
    orange = (a[..., 0] > 170) & (a[..., 1] > 80) & (a[..., 1] < 190) & (a[..., 2] < 110)
    a[orange] = [40, 78, 150]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


# ---------------------------------------------------------------- blender scene
bpy.ops.wm.read_factory_settings(use_empty=True)
S = 0.1  # MakeHuman decimetres -> metres


def to_bl(P):
    P = np.asarray(P)
    return np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1) * S


def material(name, diffuse=None, normal=None, alpha=False, color=(0.8, 0.8, 0.8), rough=0.6, metal=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    if diffuse:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(diffuse)
        nt.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
        if alpha:
            nt.links.new(t.outputs["Alpha"], bsdf.inputs["Alpha"])
    if normal:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(normal)
        t.image.colorspace_settings.name = "Non-Color"
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(t.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def make_mesh(name, P, faces, uvs=None, fuv=None, morphs=None, mat=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(to_bl(P).tolist(), [], faces)
    if uvs is not None and fuv is not None:
        uvl = me.uv_layers.new(name="UV")
        k = 0
        for poly, ft in zip(me.polygons, fuv):
            for li, ti in zip(poly.loop_indices, ft):
                uvl.data[li].uv = uvs[ti] if ti >= 0 else (0, 0)
            k += 1
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    if morphs:
        ob.shape_key_add(name="Basis")
        for mn, D in morphs.items():
            sk = ob.shape_key_add(name=mn)
            co = to_bl(P + D)
            sk.data.foreach_set("co", co.ravel())
    return ob


# hidden body verts under clothes / shoes
mhclos = {n: read_mhclo(p) for n, p, _ in PROXIES}
hidden = set()
for n in ("clothes", "shoes"):
    hidden.update(mhclos[n]["del"])

# body: only "body" faces, minus hidden
body_faces, body_fuv = [], []
for f, ft, g in zip(BF, BFT, BG):
    if g == "body" and not any(v in hidden for v in f):
        body_faces.append(f)
        body_fuv.append(ft)
used = sorted({v for f in body_faces for v in f})
remap = {v: i for i, v in enumerate(used)}
body_P = shape[used]
body_faces_r = [[remap[v] for v in f] for f in body_faces]
skin_tex = tex(f"{A}/skins/young_caucasian_male/young_lightskinned_male_diffuse.png", "skin", 2048)
skin_mat = material("skin", skin_tex, rough=0.55)
body = make_mesh("body", body_P, body_faces_r, BVT, body_fuv,
                 {k: D[used] for k, D in MORPHS.items()}, skin_mat)
objects = [(body, np.array(used), None)]

for n, p, mat_override in PROXIES:
    m = mhclos[n]
    PV, PVT, PF, PFT, _ = read_obj(m["obj"])
    if n == "eyes":
        keep = [i for i, ft in enumerate(PFT) if not all(PVT[t][0] > 0.8 and PVT[t][1] < 0.2 for t in ft)]
        PF, PFT = [PF[i] for i in keep], [PFT[i] for i in keep]
    P0, idx, w = fit(m, shape)
    morphs = {k: fit(m, shape + D)[0] - P0 for k, D in MORPHS.items()}
    if n in ("eyebrows", "eyelashes"):
        # three.js z-fights these thin cards with the skin: lift them off the head a little
        eL, eR = (shape[list(groups[g])].mean(0) for g in ("joint-l-eye", "joint-r-eye"))
        c = (eL + eR) / 2 - np.array([0, 0, abs(eL[0] - eR[0]) * 1.2])
        dirs = P0 - c
        dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
        P0 = P0 + dirs * (0.012 if n == "eyebrows" else 0.004)
    morphs = {k: d for k, d in morphs.items() if np.abs(d).max() > 1e-5}
    mm = read_mhmat(mat_override or m["mat"] or p.replace(".mhclo", ".mhmat"))
    alpha = n in ("eyebrows", "eyelashes")
    size = 2048 if n == "clothes" else 1024
    d = tex(mm.get("diffuseTexture"), n, size, "RGBA" if alpha else "RGB", shirt_fix if n == "clothes" else None)
    nrm = tex(mm.get("normalmapTexture"), n + "_n", 1024) if n == "clothes" else None
    rough = {"eyes": 0.15, "teeth": 0.3, "tongue": 0.4, "shoes": 0.7, "clothes": 0.85}.get(n, 0.6)
    mat = material(n, d, nrm, alpha=alpha, rough=rough)
    ob = make_mesh(n, P0, PF, PVT, PFT, morphs, mat)
    objects.append((ob, idx, w))

# ---------------------------------------------------------------- glasses (Pepe's trademark)
def joint(name):
    vs = list(groups[name])
    return shape[vs].mean(0)

eyeL, eyeR = joint("joint-l-eye"), joint("joint-r-eye")
spacing = abs(eyeL[0] - eyeR[0])
rim_r = spacing * 0.44
bodyv = shape[list(groups["body"])]
near = bodyv[(np.abs(np.abs(bodyv[:, 0]) - abs(eyeL[0])) < rim_r) & (np.abs(bodyv[:, 1] - eyeL[1]) < rim_r)]
front = near[:, 2].max() + rim_r * 0.25
gmat = material("glasses", color=(0.03, 0.03, 0.035), rough=0.25)
gobs = []
for c in (eyeL, eyeR):
    bpy.ops.mesh.primitive_torus_add(major_radius=rim_r * S, minor_radius=rim_r * 0.09 * S, major_segments=48, minor_segments=10,
                                     location=tuple(to_bl([[c[0], c[1], front]])[0]), rotation=(math.pi / 2, 0, 0))
    gobs.append(bpy.context.active_object)
mid = (eyeL + eyeR) / 2
bpy.ops.mesh.primitive_cylinder_add(radius=rim_r * 0.07 * S, depth=(spacing - 2 * rim_r) * S * 1.1,
                                    location=tuple(to_bl([[mid[0], mid[1] + rim_r * 0.25, front]])[0]), rotation=(0, math.pi / 2, 0))
gobs.append(bpy.context.active_object)

for s, c in ((1, eyeL), (-1, eyeR)):
    x = c[0] + np.sign(c[0]) * rim_r * 1.02
    depth = rim_r * 4.2
    bpy.ops.mesh.primitive_cylinder_add(radius=rim_r * 0.07 * S, depth=depth * S,
                                        location=tuple(to_bl([[x * 1.06, c[1] + rim_r * 0.15, front - depth / 2]])[0]), rotation=(math.pi / 2, 0, 0))
    gobs.append(bpy.context.active_object)
for g in gobs:
    g.data.materials.append(gmat)
bpy.ops.object.select_all(action="DESELECT")
for g in gobs:
    g.select_set(True)
bpy.context.view_layer.objects.active = gobs[0]
bpy.ops.object.join()
glasses = bpy.context.active_object
glasses.name = "glasses"

# ---------------------------------------------------------------- skeleton
rig = json.load(open(os.path.join(DATA, "rigs", "standard", "rig.game_engine.json")))
wts = json.load(open(os.path.join(DATA, "rigs", "standard", "weights.game_engine.json")))["weights"]


def pos(spec):
    if spec["strategy"] == "CUBE":
        return joint(spec["cube_name"])
    return shape[spec["vertex_indices"]].mean(0)


arm_data = bpy.data.armatures.new("PepeRig")
arm = bpy.data.objects.new("PepeRig", arm_data)
bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones
for name in rig:
    b = eb.new(name)
    b.head = tuple(to_bl([pos(rig[name]["head"])])[0])
    b.tail = tuple(to_bl([pos(rig[name]["tail"])])[0])
    if (b.tail - b.head).length < 1e-4:
        b.tail = (b.head[0], b.head[1], b.head[2] + 0.05)
    b.roll = rig[name].get("roll", 0)
for name in rig:
    if rig[name]["parent"]:
        eb[name].parent = eb[rig[name]["parent"]]
        eb[name].use_connect = False
# eye bones
for side, c, tgt in (("l", eyeL, "joint-l-eye-target"), ("r", eyeR, "joint-r-eye-target")):
    b = eb.new(f"eye_{side}")
    b.head = tuple(to_bl([c])[0])
    b.tail = tuple(to_bl([c + np.array([0, 0, 0.3])])[0])
    b.parent = eb["head"]
bpy.ops.object.mode_set(mode="OBJECT")

# body weights per basemesh vertex (dense)
bones = list(rig) + ["eye_l", "eye_r"]
Wdense = np.zeros((N, len(bones)), dtype=np.float32)
for bi, b in enumerate(bones):
    for v, w in wts.get(b, []):
        Wdense[v, bi] += w


def bind(ob, rows):
    ob.parent = arm
    mod = ob.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    W = rows / np.maximum(rows.sum(1, keepdims=True), 1e-8)
    for bi, b in enumerate(bones):
        col = W[:, bi]
        nz = np.nonzero(col > 0.01)[0]
        if not len(nz):
            continue
        vg = ob.vertex_groups.new(name=b)
        for v in nz:
            vg.add([int(v)], float(col[v]), "REPLACE")


for ob, idx, w in objects:
    if w is None:
        rows = Wdense[idx]
    else:
        rows = (Wdense[idx] * w[:, :, None]).sum(1)
    if ob.name == "eyes":
        # each eyeball follows its own eye bone
        P = np.array([v.co for v in ob.data.vertices])
        rows = np.zeros((len(P), len(bones)), dtype=np.float32)
        rows[P[:, 0] > 0, bones.index("eye_l")] = 1
        rows[P[:, 0] <= 0, bones.index("eye_r")] = 1
    bind(ob, rows)

gw = np.zeros((len(glasses.data.vertices), len(bones)), dtype=np.float32)
gw[:, bones.index("head")] = 1
bind(glasses, gw)

# ---------------------------------------------------------------- export
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_skins=True,
                          export_morph=True, export_morph_normal=False, export_animations=False,
                          export_yup=True, export_apply=False, export_image_format="AUTO")
print("WROTE", OUT, os.path.getsize(OUT) / 1e6, "MB")
