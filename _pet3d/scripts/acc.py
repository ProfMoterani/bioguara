# Acessórios e brinquedos da raposa (roda na cena aberta; recria tudo do zero).
# Nomes: Acc_<slot>_<id> (cabeca, rosto, pescoco, costas) e Toy_<id>; ficam escondidos (hide_render/hide_viewport via viewer).
import bpy, bmesh, math
from mathutils import Vector as V, Matrix as M, Euler
from mathutils.bvhtree import BVHTree
R = math.radians
arm = bpy.data.objects['RigRaposa']; fox = bpy.data.objects['Raposa']
coll = bpy.data.collections.get('Loja') or bpy.data.collections.new('Loja')
if coll.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(coll)
for o in list(coll.objects): bpy.data.objects.remove(o, do_unlink=True)
for m in list(bpy.data.meshes):
    if m.users == 0: bpy.data.meshes.remove(m)
# ---------- materiais
def mat(name, rgb, rough=0.5, metal=0.0, emit=None):
    m = bpy.data.materials.get('L_'+name) or bpy.data.materials.new('L_'+name)
    m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1.0
    return m
MT = {k: mat(k, *v) for k, v in {
    'marinho': ((0.03, 0.05, 0.16), 0.6), 'dourado': ((0.95, 0.65, 0.15), 0.3, 1.0), 'vermelho': ((0.75, 0.06, 0.06), 0.5),
    'branco': ((0.92, 0.92, 0.9), 0.5), 'azul': ((0.08, 0.3, 0.75), 0.5), 'rosa': ((0.95, 0.35, 0.55), 0.5),
    'amarelo': ((0.98, 0.75, 0.1), 0.5), 'bege': ((0.82, 0.7, 0.48), 0.7), 'marrom': ((0.3, 0.17, 0.08), 0.6),
    'preto': ((0.03, 0.03, 0.035), 0.3), 'vidro': ((0.7, 0.85, 1.0), 0.05), 'verde': ((0.1, 0.6, 0.3), 0.5),
    'turquesa': ((0.05, 0.6, 0.65), 0.55), 'roxo': ((0.4, 0.15, 0.7), 0.5), 'laranja': ((0.95, 0.45, 0.08), 0.5),
    'rubi': ((0.8, 0.02, 0.1), 0.15), 'esmeralda': ((0.02, 0.7, 0.3), 0.15), 'cinza': ((0.55, 0.57, 0.6), 0.4, 0.6),
    'creme': ((0.96, 0.92, 0.8), 0.6)}.items()}
next(n for n in MT['vidro'].node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Alpha'].default_value = 0.35
MT['vidro'].surface_render_method = 'BLENDED' if hasattr(MT['vidro'], 'surface_render_method') else None
# ---------- construtores (bmesh)
def new_bm(): return bmesh.new()
def add(bm, kind, mtx, mi=0, **kw):
    if kind == 'cyl':
        r = bmesh.ops.create_cone(bm, cap_ends=True, segments=kw.get('seg', 32), radius1=kw['r1'], radius2=kw.get('r2', kw['r1']), depth=kw['h'], matrix=mtx)
    elif kind == 'sph':
        r = bmesh.ops.create_uvsphere(bm, u_segments=kw.get('seg', 32), v_segments=kw.get('vs', 16), radius=kw['r'], matrix=mtx)
    elif kind == 'cube':
        r = bmesh.ops.create_cube(bm, size=1.0, matrix=mtx)
    elif kind == 'tor':
        r = torus(bm, kw['R'], kw['r'], mtx, kw.get('seg', 40), kw.get('ts', 12))
    for f in {f for v in r['verts'] for f in v.link_faces}: f.material_index = mi
    return r
def torus(bm, Rr, rr, mtx, seg, ts):
    vs = []
    for i in range(seg):
        a = 2*math.pi*i/seg
        for j in range(ts):
            b = 2*math.pi*j/ts
            p = V(((Rr + rr*math.cos(b))*math.cos(a), (Rr + rr*math.cos(b))*math.sin(a), rr*math.sin(b)))
            vs.append(bm.verts.new(mtx @ p))
    for i in range(seg):
        for j in range(ts):
            a0 = i*ts+j; a1 = ((i+1) % seg)*ts+j; a2 = ((i+1) % seg)*ts+(j+1) % ts; a3 = i*ts+(j+1) % ts
            bm.faces.new((vs[a0], vs[a1], vs[a2], vs[a3]))
    return {'verts': vs}
def T(loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1)):
    return M.Translation(V(loc)) @ Euler(tuple(R(a) for a in rot)).to_matrix().to_4x4() @ M.Diagonal((*sc, 1))
def finish(bm, name, mats, bone=None, smooth=True):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    for m in mats: me.materials.append(MT[m])
    o = bpy.data.objects.new(name, me); coll.objects.link(o)
    if bone:
        o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = bone
        b = arm.data.bones[bone]   # matriz do osso em repouso (na ponta), independe da pose atual
        o.matrix_parent_inverse = (arm.matrix_world @ b.matrix_local @ M.Translation((0, b.length, 0))).inverted()
    return o
# ---------- referências da cabeça (pose de descanso)
CROWN = V((0, -0.245, 0.37)); TILT = (-16, 0, 0); HS = 1.3   # topo da cabeça, inclinado p/ frente
def hat_mtx(dz=0.0, extra=(0, 0, 0)):
    return T(CROWN + V((0, 0, dz)), (TILT[0]+extra[0], extra[1], extra[2]), (HS, HS, HS))
# ================= CHAPÉUS
def capelo():
    bm = new_bm(); H = hat_mtx()
    add(bm, 'cyl', H @ T((0, 0, 0.0), sc=(1, 1.05, 1)), 0, r1=0.085, r2=0.09, h=0.06)
    add(bm, 'cube', H @ T((0, 0, 0.036), (0, 0, 45), (0.24, 0.24, 0.014)), 0)
    add(bm, 'sph', H @ T((0, 0, 0.046), sc=(1, 1, 0.5)), 1, r=0.014)
    add(bm, 'cyl', H @ T((0.06, -0.06, 0.044), (0, 90, -45)), 1, r1=0.004, h=0.17)          # cordão
    add(bm, 'cyl', H @ T((0.122, -0.122, -0.0), (0, 0, 0)), 1, r1=0.012, r2=0.004, h=0.07)   # borla
    return finish(bm, 'Acc_cabeca_capelo', ['marinho', 'dourado'], 'head')
def bone():
    bm = new_bm(); H = hat_mtx(-0.01)
    add(bm, 'sph', H @ T((0, 0, 0), sc=(1, 1.05, 0.72)), 0, r=0.095)
    add(bm, 'cyl', H @ T((0, -0.1, -0.005), (8, 0, 0), (0.85, 1.25, 1)), 0, r1=0.075, h=0.012)
    add(bm, 'sph', H @ T((0, 0, 0.068)), 1, r=0.012)
    bm2 = bm
    # corta metade de baixo da esfera
    geom = [v for v in bm2.verts if (H.inverted() @ v.co).z < -0.004 and abs((H.inverted() @ v.co).y) < 0.096 and (H.inverted() @ v.co).y > -0.09 and (H.inverted() @ v.co).length < 0.1]
    bmesh.ops.delete(bm2, geom=geom, context='VERTS')
    return finish(bm2, 'Acc_cabeca_bone', ['vermelho', 'branco'], 'head')
def coroa():
    bm = new_bm(); H = hat_mtx(0.0)
    r = 0.082
    tor = add(bm, 'cyl', H @ T((0, 0, 0.012)), 0, r1=r, r2=r*1.08, h=0.04, seg=40)
    for i in range(8):
        a = 2*math.pi*i/8
        p = V((math.cos(a)*r*1.05, math.sin(a)*r*1.05, 0.05))
        add(bm, 'cyl', H @ T(p) , 0, r1=0.022, r2=0.001, h=0.05, seg=4)
        add(bm, 'sph', H @ T(p + V((0, 0, 0.03))), 0, r=0.009, seg=12, vs=8)
        gem = 1 if i % 2 == 0 else 2
        add(bm, 'sph', H @ T(V((math.cos(a)*r*1.1, math.sin(a)*r*1.1, 0.012)), sc=(1, 1, 1.3)), gem, r=0.011, seg=12, vs=8)
    return finish(bm, 'Acc_cabeca_coroa', ['dourado', 'rubi', 'esmeralda'], 'head')
def gorro():
    bm = new_bm(); H = hat_mtx(-0.012)
    s = add(bm, 'sph', H @ T(sc=(1, 1.05, 1.05)), 0, r=0.09)
    geom = [v for v in s['verts'] if (H.inverted() @ v.co).z < -0.002]
    bmesh.ops.delete(bm, geom=geom, context='VERTS')
    add(bm, 'tor', H @ T(sc=(1, 1.05, 1)), 1, R=0.088, r=0.018)
    add(bm, 'sph', H @ T((0, 0, 0.098)), 1, r=0.03)
    return finish(bm, 'Acc_cabeca_gorro', ['azul', 'branco'], 'head')
def festa():
    bm = new_bm(); H = hat_mtx(0.0, (0, 0, 0)) @ T((0.02, 0, 0), (0, 14, 0))
    add(bm, 'cyl', H @ T((0, 0, 0.085)), 0, r1=0.065, r2=0.002, h=0.17)
    for k, zz in enumerate((0.03, 0.08, 0.13)):
        rr = 0.065*(1 - (zz)/0.17)
        add(bm, 'tor', H @ T((0, 0, zz)), 1, R=rr+0.002, r=0.006, ts=8)
    add(bm, 'sph', H @ T((0, 0, 0.175)), 2, r=0.02)
    return finish(bm, 'Acc_cabeca_festa', ['rosa', 'amarelo', 'turquesa'], 'head')
def explorador():
    bm = new_bm(); H = hat_mtx(-0.006)
    s = add(bm, 'sph', H @ T(sc=(1, 1.1, 0.8)), 0, r=0.095)
    geom = [v for v in s['verts'] if (H.inverted() @ v.co).z < -0.002]
    bmesh.ops.delete(bm, geom=geom, context='VERTS')
    add(bm, 'cyl', H @ T((0, 0, 0.0), sc=(1, 1.1, 1)), 0, r1=0.16, h=0.008, seg=48)
    add(bm, 'cyl', H @ T((0, 0, 0.012), sc=(1, 1.1, 1)), 1, r1=0.097, h=0.016, seg=48)
    return finish(bm, 'Acc_cabeca_explorador', ['bege', 'marrom'], 'head')
# ================= ROSTO
def oculos():
    bm = new_bm()
    eL = V((0.088, -0.366, 0.150)); eR = V((-0.099, -0.362, 0.148))
    for e, s in ((eL, 1), (eR, -1)):
        add(bm, 'tor', T(e, (90, 0, 8*s)), 0, R=0.054, r=0.006, ts=10)
        add(bm, 'cyl', T(e + V((0, 0.003, 0)), (90, 0, 8*s)), 1, r1=0.05, h=0.002)
        add(bm, 'cyl', T(e + V((0.06*s, 0.05, 0.01)), (90, 0, -55*s)), 0, r1=0.005, h=0.11)
    mid = (eL + eR)/2
    add(bm, 'cyl', T(mid + V((0, 0.0, 0.015)), (0, 90, 0)), 0, r1=0.006, h=0.07)
    return finish(bm, 'Acc_rosto_oculos', ['preto', 'vidro'], 'head')
# ================= PESCOÇO
NECK = V((0, -0.235, -0.03)); NTILT = (-22, 0, 0)
def cachecol():
    bm = new_bm(); N = T(NECK, NTILT)
    add(bm, 'tor', N @ T(sc=(1.08, 1.0, 1)), 0, R=0.118, r=0.034)
    add(bm, 'cube', N @ T((0.06, -0.115, -0.07), (10, 0, 12), (0.06, 0.022, 0.13)), 0)
    add(bm, 'cube', N @ T((0.06, -0.118, -0.12), (10, 0, 12), (0.063, 0.024, 0.022)), 1)
    add(bm, 'cube', N @ T((0.06, -0.118, -0.09), (10, 0, 12), (0.063, 0.024, 0.022)), 1)
        # listras: segunda cor só numa faixa (torus fino deslocado)
    bm2 = bm
    return finish(bm2, 'Acc_pescoco_cachecol', ['turquesa', 'branco'], 'neck1')
def gravata():
    bm = new_bm(); C = V((0, -0.352, -0.045))
    add(bm, 'sph', T(C, sc=(1, 0.8, 1)), 0, r=0.022)
    for s in (1, -1):
        add(bm, 'cyl', T(C + V((0.042*s, 0.006, 0)), (0, 90*s, 0), (1, 0.55, 1)), 0, r1=0.045, r2=0.01, h=0.075, seg=4)
    return finish(bm, 'Acc_pescoco_gravata', ['vermelho'], 'neck1')
def bandana():
    bm = new_bm(); N = T(NECK, NTILT)
    add(bm, 'tor', N @ T(sc=(1.08, 1, 1)), 0, R=0.118, r=0.012)
    v = [bm.verts.new(N @ V(p)) for p in ((-0.1, -0.08, 0.0), (0.1, -0.08, 0.0), (0, -0.13, -0.14), (-0.1, -0.066, 0.0), (0.1, -0.066, 0.0), (0, -0.115, -0.135))]
    f1 = bm.faces.new((v[0], v[1], v[2])); f2 = bm.faces.new((v[5], v[4], v[3]))
    bm.faces.new((v[0], v[3], v[4], v[1])); bm.faces.new((v[1], v[4], v[5], v[2])); bm.faces.new((v[2], v[5], v[3], v[0]))
    return finish(bm, 'Acc_pescoco_bandana', ['amarelo'], 'neck1', smooth=False)
def medalha():
    bm = new_bm(); N = T(NECK, NTILT)
    add(bm, 'tor', N @ T((0, -0.005, -0.01), sc=(1.08, 1, 1)), 0, R=0.12, r=0.006, ts=8)
    C = V((0, -0.345, -0.15))
    add(bm, 'cyl', T(C, (80, 0, 0)), 1, r1=0.034, h=0.008)
    add(bm, 'cyl', T(C + V((0, -0.005, 0.0)), (80, 0, 0)), 0, r1=0.022, h=0.006, seg=5)
    add(bm, 'cube', T(C + V((0, 0.02, 0.06)), (-20, 0, 0), (0.025, 0.006, 0.09)), 0)
    return finish(bm, 'Acc_pescoco_medalha', ['azul', 'dourado'], 'neck1')
# ================= COSTAS
def body_top(x, y):
    hit = BVH.ray_cast(V((x, y, 1.0)), V((0, 0, -1)), 2.0)
    return hit[0].z if hit[0] is not None else None
def wrap_pt(y, ang, off):
    # ponto da superfície do corpo na direção 'ang' (0 = topo, + = esquerda), a partir do eixo do corpo
    c = V((0, y, -0.21 - 0.15*max(0, y)))
    d = V((math.sin(R(ang)), 0, math.cos(R(ang))))
    h = BVH.ray_cast(c, d, 0.5)
    p = h[0] if h[0] is not None else c + d*0.14
    return p + d*off
def capa():
    bm = new_bm(); ny, na = 12, 15; vs = []
    for j in range(ny):
        t = j/(ny-1); y = -0.075 + 0.17*t
        spread = 70 + 40*t
        row = []
        for i in range(na):
            ang = -spread + 2*spread*i/(na-1)
            p = wrap_pt(y, ang, 0.012 + 0.012*t)
            if j == ny-1: p = p + V((0, 0.015, -0.02))
            row.append(bm.verts.new(p))
        vs.append(row)
    for j in range(ny-1):
        for i in range(na-1):
            bm.faces.new((vs[j][i], vs[j][i+1], vs[j+1][i+1], vs[j+1][i]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.006)
    # gola dourada
    for i in range(na-1):
        p0 = wrap_pt(-0.075, -70 + 140*i/(na-1), 0.02)
        add(bm, 'sph', T(p0), 1, r=0.009, seg=10, vs=6)
    return finish(bm, 'Acc_costas_capa', ['vermelho', 'dourado'], 'spine2')
def mochila():
    bm = new_bm()
    top = wrap_pt(0.03, 0, 0.0)
    C = top + V((0, 0, 0.06))
    add(bm, 'cube', T(C, (0, 0, 0), (0.16, 0.13, 0.115)), 0)
    add(bm, 'cube', T(C + V((0, 0.0, 0.062)), (0, 0, 0), (0.168, 0.138, 0.02)), 1)
    add(bm, 'cube', T(C + V((0, 0.075, -0.015)), (0, 0, 0), (0.11, 0.025, 0.065)), 1)
    add(bm, 'sph', T(C + V((0, 0.09, 0.0)), sc=(1, 0.6, 1)), 2, r=0.01, seg=10, vs=6)
    for yy in (-0.0, 0.06):
        pts = [wrap_pt(0.0 + yy, a, 0.006) for a in range(-150, 151, 10)]
        for k in range(len(pts)-1):
            m_ = (pts[k] + pts[k+1])/2; d = pts[k+1] - pts[k]
            rot = d.to_track_quat('Z', 'Y').to_euler()
            add(bm, 'cyl', M.Translation(m_) @ rot.to_matrix().to_4x4(), 1, r1=0.0075, h=d.length*1.05, seg=8)
    return finish(bm, 'Acc_costas_mochila', ['laranja', 'marrom', 'dourado'], 'spine2')
# ================= BRINQUEDOS (no chão, à frente-direita)
G = -0.497; TP = V((0.2, -0.5, 0))
def bola():
    bm = new_bm(); C = TP + V((0, 0, G+0.055))
    add(bm, 'sph', T(C), 0, r=0.055)
    add(bm, 'tor', T(C, (0, 0, 0)), 1, R=0.054, r=0.008)
    add(bm, 'tor', T(C, (90, 0, 0)), 1, R=0.054, r=0.008)
    return finish(bm, 'Toy_bola', ['azul', 'branco'])
def frisbee():
    bm = new_bm(); C = TP + V((0, 0, G+0.012))
    add(bm, 'cyl', T(C, sc=(1, 1, 1)), 0, r1=0.085, r2=0.07, h=0.02, seg=40)
    add(bm, 'tor', T(C + V((0, 0, 0.004))), 1, R=0.083, r=0.008)
    return finish(bm, 'Toy_frisbee', ['verde', 'amarelo'])
def osso():
    bm = new_bm(); C = TP + V((0, 0, G+0.024))
    add(bm, 'cyl', T(C, (0, 90, 30)), 0, r1=0.018, h=0.13)
    for s in (1, -1):
        for t in (1, -1):
            d = V((math.cos(R(30))*0.065*s, math.sin(R(30))*0.065*s, 0)) + V((-math.sin(R(30)), math.cos(R(30)), 0))*0.018*t
            add(bm, 'sph', T(C + d), 0, r=0.024)
    return finish(bm, 'Toy_osso', ['creme'])
def foguete():
    bm = new_bm(); C = TP + V((0, 0, G))
    add(bm, 'cyl', T(C + V((0, 0, 0.1))), 0, r1=0.035, h=0.13)
    add(bm, 'cyl', T(C + V((0, 0, 0.2))), 1, r1=0.035, r2=0.002, h=0.07)
    add(bm, 'cyl', T(C + V((0, -0.033, 0.12)), (90, 0, 0)), 2, r1=0.015, h=0.01)
    for k in range(3):
        a = 2*math.pi*k/3
        add(bm, 'cube', T(C + V((math.cos(a)*0.045, math.sin(a)*0.045, 0.05)), (0, 0, math.degrees(a)), (0.04, 0.008, 0.06)), 1)
    add(bm, 'cyl', T(C + V((0, 0, 0.03))), 3, r1=0.025, r2=0.03, h=0.02)
    return finish(bm, 'Toy_foguete', ['branco', 'vermelho', 'vidro', 'cinza'])
def piao():
    bm = new_bm(); C = TP + V((0, 0, G))
    add(bm, 'cyl', T(C + V((0, 0, 0.035))), 0, r1=0.003, r2=0.06, h=0.07, seg=40)
    add(bm, 'cyl', T(C + V((0, 0, 0.085))), 1, r1=0.06, r2=0.04, h=0.03, seg=40)
    add(bm, 'cyl', T(C + V((0, 0, 0.115))), 2, r1=0.008, h=0.04)
    return finish(bm, 'Toy_piao', ['roxo', 'amarelo', 'vermelho'])
def tigela():
    bm = new_bm(); C = V((0, -0.62, G))
    add(bm, 'cyl', T(C + V((0, 0, 0.022))), 0, r1=0.07, r2=0.09, h=0.045, seg=40)
    add(bm, 'cyl', T(C + V((0, 0, 0.04))), 1, r1=0.075, h=0.01, seg=40)
    for k in range(7):
        a = 2*math.pi*k/7
        add(bm, 'sph', T(C + V((math.cos(a)*0.035, math.sin(a)*0.035, 0.05))), 2, r=0.016, seg=10, vs=6)
    return finish(bm, 'Toy_tigela', ['azul', 'creme', 'marrom'])
# ---------- monta
# BVH da raposa em repouso (para a capa e a mochila)
_bm = bmesh.new(); _bm.from_mesh(fox.data); BVH = BVHTree.FromBMesh(_bm); _bm.free()
ITEMS = [capelo, bone, coroa, gorro, festa, explorador, oculos, cachecol, gravata, bandana, medalha, capa, mochila,
         bola, frisbee, osso, foguete, piao, tigela]
made = []
for fn in ITEMS:
    o = fn(); made.append(o.name)
    o.hide_render = True; o.hide_viewport = False; o.hide_set(True)
result = {"itens": made}
print(result)
