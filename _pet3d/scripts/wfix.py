# Tira o peso das orelhas do crânio (|x| pequeno), passando para a cabeça: chapéus não "sambam" quando a orelha mexe
import bpy, numpy as np
o = bpy.data.objects['Raposa']; me = o.data
G = {g.name: g for g in o.vertex_groups}
head = G['head']; moved = 0
def ss(a, b, t): t = min(1, max(0, (t-a)/(b-a))); return t*t*(3-2*t)
for v in me.vertices:
    x = abs(v.co.x)
    if x > 0.15 or v.co.z < 0.2: continue
    keep = ss(0.085, 0.14, x)
    tot = 0.0
    for g in v.groups:
        nm = o.vertex_groups[g.group].name
        if nm.startswith('ear') and g.weight > 0:
            w = g.weight; nw = w*keep; tot += w - nw
            o.vertex_groups[g.group].add([v.index], nw, 'REPLACE')
    if tot > 1e-4:
        cur = 0.0
        for g in v.groups:
            if g.group == head.index: cur = g.weight
        head.add([v.index], cur + tot, 'REPLACE'); moved += 1
result = {"vertices_ajustados": moved}
print(result)
