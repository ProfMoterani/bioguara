# Shape key "SemTufo": abaixa o tufo (usado quando a raposa está de chapéu)
import bpy, numpy as np
o = bpy.data.objects['Raposa']; me = o.data
if not me.shape_keys: o.shape_key_add(name='Basis', from_mix=False)
old = me.shape_keys.key_blocks.get('SemTufo')
if old: o.shape_key_remove(old)
n = len(me.vertices)
co = np.empty(n*3); me.vertices.foreach_get('co', co); co = co.reshape(-1,3)
E = np.empty(len(me.edges)*2, np.int64); me.edges.foreach_get('vertices', E); E = E.reshape(-1,2)
deg = np.bincount(E.ravel(), minlength=n).astype(float)
c = np.array([0.0, -0.25, 0.40])
d = np.linalg.norm((co - c)*[1, 1, 0.8], axis=1)
W = np.clip((0.11 - d)/0.04, 0, 1)*(co[:,2] > 0.30)
def lap(P):
    S = np.zeros_like(P); np.add.at(S, E[:,0], P[E[:,1]]); np.add.at(S, E[:,1], P[E[:,0]])
    return S/np.maximum(deg,1)[:,None] - P
P = co.copy()
for it in range(400): P += (0.7*W)[:,None]*lap(P)
k = o.shape_key_add(name='SemTufo', from_mix=False)
k.data.foreach_set('co', P.ravel()); k.value = 0.0
result = {"tufo_mm": float(np.abs(P-co).max()*1000)}
print(result)
