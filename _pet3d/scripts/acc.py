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
CF = V((0, -0.185, 0)); RX, RY = 0.098, 0.13
def head_z(x, y):
    h = BVH.ray_cast(V((x, y, 1.0)), V((0, 0, -1)), 3.0)
    return h[0].z if h[0] is not None else 0.3
def skull(off=0.006, puff=0.03, K=12, J=40, smax=1.0, lip=0.012):
    """casca arredondada (domo) sobre o topo da cabeça entre as orelhas; nunca entra na cabeça"""
    bm = new_bm(); rings = []
    pts = {}
    for k in range(0, K+1):
        sk = smax*k/K
        for j in range(J if k else 1):
            a = 2*math.pi*j/J
            x = CF.x + RX*sk*math.cos(a); y = CF.y + RY*sk*math.sin(a)
            pts[(k, j)] = (x, y, head_z(x, y) + off)
    ztop = max(p[2] for p in pts.values()) + puff
    zr = [pts[(K, j)][2] for j in range(J)]
    def zz(k, j):
        sk = k/K; base = zr[j]; dome = base + (ztop - base)*math.sqrt(max(0, 1 - sk*sk))
        return max(dome, pts[(k, j)][2])
    c = bm.verts.new((pts[(0, 0)][0], pts[(0, 0)][1], ztop)); top = c.co.copy()
    for k in range(1, K+1):
        rings.append([bm.verts.new((pts[(k, j)][0], pts[(k, j)][1], zz(k, j))) for j in range(J)])
    lipr = [bm.verts.new(v.co + V((0, 0, -lip))) for v in rings[-1]]
    rings.append(lipr)
    for j in range(J): bm.faces.new((c, rings[0][j], rings[0][(j+1) % J]))
    for k in range(len(rings)-1):
        for j in range(J):
            bm.faces.new((rings[k][j], rings[k+1][j], rings[k+1][(j+1) % J], rings[k][(j+1) % J]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm, [v.co.copy() for v in rings[-2]], top
def tube(bm, pts, r, mi, closed=True, ts=10):
    n = len(pts); vs = []
    for i, p in enumerate(pts):
        t = (pts[(i+1) % n] - pts[i-1]) if closed else (pts[min(i+1, n-1)] - pts[max(i-1, 0)])
        t.normalize(); u = t.cross(V((0, 0, 1)))
        if u.length < 1e-6: u = V((1, 0, 0))
        u.normalize(); w = t.cross(u)
        vs.append([bm.verts.new(p + (u*math.cos(2*math.pi*k/ts) + w*math.sin(2*math.pi*k/ts))*r) for k in range(ts)])
    for i in range(n if closed else n-1):
        A, B = vs[i], vs[(i+1) % n]
        for k in range(ts):
            f = bm.faces.new((A[k], B[k], B[(k+1) % ts], A[(k+1) % ts])); f.material_index = mi
def mat_all(bm, mi):
    for f in bm.faces: f.material_index = mi
def capelo():
    bm, rim, top = skull(puff=0.02); mat_all(bm, 0)
    tube(bm, rim, 0.007, 0)
    Z = top.z + 0.012
    add(bm, 'cube', T((top.x, top.y - 0.01, Z), (-6, 0, 45), (0.25, 0.25, 0.014)), 0)
    add(bm, 'sph', T((top.x, top.y - 0.01, Z + 0.01), sc=(1, 1, 0.5)), 1, r=0.014)
    p0 = V((top.x, top.y - 0.01, Z + 0.012)); p1 = V((0.115, -0.25, Z + 0.002))
    d = p1 - p0; add(bm, 'cyl', M.Translation((p0+p1)/2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), 1, r1=0.004, h=d.length)
    add(bm, 'cyl', T(p1 + V((0, 0, -0.04))), 1, r1=0.012, r2=0.004, h=0.075)
    return finish(bm, 'Acc_cabeca_capelo', ['marinho', 'dourado'], 'head')
def bone():
    bm, rim, top = skull(puff=0.04); mat_all(bm, 0)
    tube(bm, rim, 0.006, 0)
    # aba para a frente (lado y negativo)
    J = len(rim); front = [rim[j] for j in range(J) if rim[j].y < CF.y - 0.06]
    front.sort(key=lambda p: p.x)
    outer = []
    for p in front:
        d = V((p.x - CF.x, (p.y - CF.y)*1.0, 0)).normalized()
        outer.append(p + d*0.085 + V((0, 0, -0.012)))
    vi = [bm.verts.new(p + V((0, 0, 0.002))) for p in front]; vo = [bm.verts.new(p) for p in outer]
    for i in range(len(vi)-1):
        f = bm.faces.new((vi[i], vi[i+1], vo[i+1], vo[i])); f.material_index = 0
    add(bm, 'sph', T(top + V((0, 0, 0.004))), 1, r=0.011)
    return finish(bm, 'Acc_cabeca_bone', ['vermelho', 'branco'], 'head')
def coroa():
    bm = new_bm(); J = 32; s = 0.78
    base = []
    for j in range(J):
        a = 2*math.pi*j/J; x = CF.x + RX*s*math.cos(a); y = CF.y + RY*s*math.sin(a)
        base.append(V((x, y, head_z(x, y) + 0.004)))
    H = 0.04
    lo = [bm.verts.new(p) for p in base]; hi = [bm.verts.new(p + V((0, 0, H))) for p in base]
    for j in range(J): bm.faces.new((lo[j], lo[(j+1) % J], hi[(j+1) % J], hi[j]))
    tube(bm, base, 0.006, 0); tube(bm, [p + V((0, 0, H)) for p in base], 0.005, 0)
    for j in range(0, J, 4):
        p = base[j] + V((0, 0, H))
        add(bm, 'cyl', T(p + V((0, 0, 0.022))), 0, r1=0.016, r2=0.001, h=0.044, seg=4)
        add(bm, 'sph', T(p + V((0, 0, 0.047))), 0, r=0.007, seg=10, vs=6)
        d = V((p.x - CF.x, p.y - CF.y, 0)).normalized()
        add(bm, 'sph', T(base[j] + V((0, 0, H*0.5)) + d*0.006, sc=(1, 1, 1.3)), 1 if (j//4) % 2 == 0 else 2, r=0.009, seg=10, vs=6)
    for f in bm.faces:
        if f.material_index not in (1, 2): f.material_index = 0
    return finish(bm, 'Acc_cabeca_coroa', ['dourado', 'rubi', 'esmeralda'], 'head')
def gorro():
    bm, rim, top = skull(puff=0.065, off=0.008); mat_all(bm, 0)
    tube(bm, rim, 0.017, 1)
    add(bm, 'sph', T(top + V((0, 0, 0.022))), 1, r=0.032)
    return finish(bm, 'Acc_cabeca_gorro', ['azul', 'branco'], 'head')
def festa():
    bm = new_bm(); J = 28; s = 0.55; base = []
    for j in range(J):
        a = 2*math.pi*j/J; x = CF.x + RX*s*math.cos(a); y = CF.y + RY*s*0.85*math.sin(a)
        base.append(V((x, y, head_z(x, y) + 0.004)))
    apex = V((CF.x + 0.015, CF.y - 0.02, max(p.z for p in base) + 0.2))
    vb = [bm.verts.new(p) for p in base]; va = bm.verts.new(apex)
    for j in range(J):
        f = bm.faces.new((vb[j], vb[(j+1) % J], va)); f.material_index = 0
    for t in (0.25, 0.5, 0.75):
        ring = [p.lerp(apex, t) for p in base]
        tube(bm, ring, 0.006*(1 - t*0.6), 1, ts=8)
    tube(bm, base, 0.007, 1, ts=8)
    add(bm, 'sph', T(apex + V((0, 0, 0.012))), 2, r=0.022)
    return finish(bm, 'Acc_cabeca_festa', ['rosa', 'amarelo', 'turquesa'], 'head')
def explorador():
    bm, rim, top = skull(puff=0.075, off=0.01); mat_all(bm, 0)
    tube(bm, rim, 0.012, 1)
    J = len(rim); inner = []; outer = []
    for p in rim:
        d = V((p.x - CF.x, (p.y - CF.y), 0)).normalized()
        w = 0.035 + 0.045*abs(d.y)          # aba mais curta dos lados (orelhas)
        inner.append(bm.verts.new(p + V((0, 0, -0.004)))); outer.append(bm.verts.new(p + d*w + V((0, 0, -0.018 - 0.01*abs(d.y)))))
    for j in range(J):
        f = bm.faces.new((inner[j], inner[(j+1) % J], outer[(j+1) % J], outer[j])); f.material_index = 0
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
_bm = bmesh.new(); _bm.from_mesh(fox.data)
_sk = fox.data.shape_keys.key_blocks.get('SemTufo') if fox.data.shape_keys else None
if _sk:
    _bm.verts.ensure_lookup_table()
    for v in _bm.verts: v.co = _sk.data[v.index].co
BVH = BVHTree.FromBMesh(_bm); _bm.free()
ITEMS = [capelo, bone, coroa, gorro, festa, explorador, oculos, cachecol, gravata, bandana, medalha, capa, mochila,
         bola, frisbee, osso, foguete, piao, tigela]
made = []
for fn in ITEMS:
    o = fn(); made.append(o.name)
    o.hide_render = True; o.hide_viewport = False; o.hide_set(True)
result = {"itens": made}
print(result)
