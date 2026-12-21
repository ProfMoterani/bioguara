# Roupas de verdade: casca da malha do corpo (mesmos pesos do esqueleto) -> deformam junto com as animações.
import bpy, bmesh, numpy as np, os
fox = bpy.data.objects['Raposa']; arm = bpy.data.objects['RigRaposa']
coll = bpy.data.collections.get('Loja') or bpy.data.collections.new('Loja')
TEXDIR = globals().get('TEXDIR')   # pasta com roupa_<id>.png (opcional)
G = {g.name: g.index for g in fox.vertex_groups}
def wsum(names):
    w = np.zeros(len(fox.data.vertices)); idx = {G[n] for n in names if n in G}
    for v in fox.data.vertices:
        for g in v.groups:
            if g.group in idx: w[v.index] += g.weight
    return w
TORSO = ['chest', 'spine1', 'spine2', 'scapula.L', 'scapula.R', 'neck1']
CLOTHES = {
    # id: (grupos extras, limiar, recuo de cor)
    'camiseta': (['upperarm.L', 'upperarm.R', 'hips'], 0.55),
    'camisa10': (['upperarm.L', 'upperarm.R', 'hips'], 0.55),
    'moletom':  (['upperarm.L', 'upperarm.R', 'forearm.L', 'forearm.R', 'hips'], 0.5),
    'jaleco':   (['upperarm.L', 'upperarm.R', 'forearm.L', 'forearm.R', 'hips', 'thigh.L', 'thigh.R'], 0.45),
}
COLOR = {'camiseta': (0.18, 0.5, 0.33), 'camisa10': (0.98, 0.8, 0.1), 'moletom': (0.12, 0.2, 0.5), 'jaleco': (0.95, 0.96, 0.97)}
made = []
for cid, (extra, thr) in CLOTHES.items():
    name = 'Acc_corpo_' + cid
    old = bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old, do_unlink=True)
    w = wsum(TORSO + extra) - 0.9*wsum(['head', 'jaw', 'neck2'])
    keep = w > thr
    me = fox.data.copy(); me.name = name
    ob = bpy.data.objects.new(name, me); coll.objects.link(ob)
    ob.matrix_world = fox.matrix_world.copy()
    if me.shape_keys:
        ob.shape_key_clear()
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep[v.index]], context='VERTS')
    # remove ilhas pequenas
    seen = set(); kill = []
    for v in bm.verts:
        if v in seen: continue
        st = [v]; comp = [v]; seen.add(v)
        while st:
            u = st.pop()
            for e in u.link_edges:
                x = e.other_vert(u)
                if x not in seen: seen.add(x); st.append(x); comp.append(x)
        if len(comp) < 300: kill += comp
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    bm.normal_update()
    off = 0.009 if cid != 'moletom' else 0.012
    for v in bm.verts: v.co += v.normal*off
    # suaviza a borda para não ficar serrilhada
    bnd = [v for v in bm.verts if v.is_boundary]
    for it in range(6):
        new = {}
        for v in bnd:
            nb = [e.other_vert(v).co for e in v.link_edges if e.other_vert(v).is_boundary]
            if nb: new[v] = v.co.lerp(sum(nb, v.co*0)/len(nb), 0.5)
        for v, c in new.items(): v.co = c
    bm.to_mesh(me); bm.free()
    # material
    m = bpy.data.materials.get('Roupa_' + cid) or bpy.data.materials.new('Roupa_' + cid)
    m.use_nodes = True; nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*COLOR[cid], 1); b.inputs['Roughness'].default_value = 0.8
    if TEXDIR and os.path.exists(os.path.join(TEXDIR, f'roupa_{cid}.png')):
        img = bpy.data.images.load(os.path.join(TEXDIR, f'roupa_{cid}.png'), check_existing=True); img.pack()
        tn = next((n for n in nt.nodes if n.type == 'TEX_IMAGE'), None) or nt.nodes.new('ShaderNodeTexImage')
        tn.image = img; nt.links.new(tn.outputs['Color'], b.inputs['Base Color'])
    me.materials.clear(); me.materials.append(m)
    for p in me.polygons: p.material_index = 0; p.use_smooth = True
    # mantém só o modificador Armature
    for md in list(ob.modifiers):
        if md.type != 'ARMATURE': ob.modifiers.remove(md)
    if not any(md.type == 'ARMATURE' for md in ob.modifiers):
        md = ob.modifiers.new('Armature', 'ARMATURE'); md.object = arm
    ob.parent = arm
    ob.matrix_parent_inverse = arm.matrix_world.inverted()
    dm = ob.modifiers.new('Dec', 'DECIMATE'); dm.ratio = 0.3
    with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob]):
        bpy.ops.object.modifier_move_to_index(modifier='Dec', index=0)
        bpy.ops.object.modifier_apply(modifier='Dec')
    ob.hide_render = True
    made.append(name)
result = {"roupas": made}
print(result)
