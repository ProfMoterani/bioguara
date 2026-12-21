# Novas animações (roda na cena aberta: container ou Blender do PC). Não abre/salva arquivo.
import bpy, math
arm = bpy.data.objects['RigRaposa']; P = arm.pose.bones
for pb in P: pb.rotation_mode = 'XYZ'
R = math.radians; S = math.sin; C = math.cos; PI = math.pi
ALL = [pb.name for pb in P]
def blank(): return {b: (0, 0, 0) for b in ALL}
def key(f, d, locs=None):
    for b, v in d.items():
        pb = P[b]; pb.rotation_euler = tuple(R(a) for a in v); pb.keyframe_insert('rotation_euler', frame=f)
    for b in ('root',):
        pb = P[b]; pb.location = (locs or {}).get(b, (0, 0, 0)); pb.keyframe_insert('location', frame=f)
def action(name, frames, fn):
    old = bpy.data.actions.get(name)
    if old: bpy.data.actions.remove(old)
    for t in list(arm.animation_data.nla_tracks):
        if t.name == name: arm.animation_data.nla_tracks.remove(t)
    act = bpy.data.actions.new(name); arm.animation_data.action = act
    for pb in P: pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0)
    for f in frames:
        d, l = fn(f); key(f, d, l)
    act.use_fake_user = True
    tr = arm.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, int(frames[0]), act); tr.mute = True
    arm.animation_data.action = None
def eyes(d, up=0, lo=0, brow=0):
    for s in 'LR':
        d['lidU.'+s] = (up, 0, 0); d['lidD.'+s] = (lo, 0, 0)
        d['brow.'+s] = (0, 0, (-brow if s == 'L' else brow))
def happy(d): eyes(d, up=-50, lo=112)
def blinkv(f, times, dur=4):
    for t in times:
        k = f - t
        if 0 <= k <= dur: return -100*S(PI*k/dur)
    return 0
def tail(d, f, amp, per, lift=0, curl=0, side=0):
    for i in range(1, 6):
        d[f'tail{i}'] = (lift*(1.0 if i == 1 else 0.35) + curl*i*0.4, 0, side*(i/5) + amp*(0.5+0.2*i)*S(2*PI*f/per - i*0.55))
def ears(d, fwd=0, out=0, tw=(0, 0)):
    d['ear1.L'] = (fwd+tw[0], 0, -out); d['ear2.L'] = (fwd*0.4, 0, 0)
    d['ear1.R'] = (fwd+tw[1], 0, out); d['ear2.R'] = (fwd*0.4, 0, 0)
def legs_sit(d, k=1.0):
    d['hips'] = (32*k, 0, 0); d['spine1'] = (-4*k, 0, 0)
    d['neck1'] = (16*k, 0, 0); d['neck2'] = (8*k, 0, 0); d['head'] = (4*k, 0, 0)
    for s in 'LR':
        d['thigh.'+s] = (50*k, 0, 0); d['shin.'+s] = (-40*k, 0, 0); d['hock.'+s] = (-20*k, 0, 0)
        d['upperarm.'+s] = (-26*k, 0, 0)
    return {'root': (0, 0, -0.11*k)}
def ease(x): x = max(0, min(1, x)); return x*x*(3-2*x)
# ---------- SENTAR (pose sentada, loop 96)
def sentar(f):
    t = f/96; d = blank(); L = legs_sit(d)
    br = S(2*PI*t*2); d['chest'] = (-2*br, 0, 0); d['head'] = (4, 2*S(2*PI*t), 5*S(2*PI*t))
    tail(d, f, 6, 96, lift=-20, side=40)
    ears(d, tw=(-14*max(0, S(PI*(f-40)/5)) if 40 <= f <= 45 else 0, 0))
    eyes(d, up=blinkv(f, (24, 70)))
    return d, L
# ---------- DEITAR (deitado, loop 96)
def deitar(f):
    t = f/96; d = blank(); br = S(2*PI*t*1.5)
    d['hips'] = (-4, 0, 0); d['spine1'] = (1.5*br, 0, 0); d['chest'] = (2+1.5*br, 0, 0)
    d['neck1'] = (-14, 0, 0); d['neck2'] = (4, 0, 0); d['head'] = (10, 0, 8)
    for s_ in 'LR':
        d['upperarm.'+s_] = (88, 0, 0); d['forearm.'+s_] = (-10, 0, 0); d['fpaw.'+s_] = (-70, 0, 0)
        d['thigh.'+s_] = (80, 0, 0); d['shin.'+s_] = (-120, 0, 0); d['hock.'+s_] = (110, 0, 0)
    tail(d, f, 4, 96, lift=-6, side=55)
    ears(d, fwd=-12, out=8)
    eyes(d, up=-40 + blinkv(f, (30, 80), 6)*0.6)
    return d, {'root': (0, 0, -0.27)}
# ---------- ABANAR (feliz abanando a cauda, loop 48)
def abanar(f):
    d = blank(); a = 2*PI*f/48
    d['hips'] = (0, 0, 5*S(a*4)); d['chest'] = (0, 0, -3*S(a*4)); d['head'] = (0, 4*S(a*2), 6*S(a*2))
    tail(d, f, 38, 8, lift=24)
    ears(d, fwd=6, tw=(4*S(a*2), -4*S(a*2)))
    happy(d); d['jaw'] = (-8, 0, 0)
    return d, {'root': (0, 0, 0.008*abs(S(a*2)))}
# ---------- COMER (cabeça no pote, mastigando, loop 64)
def comer(f):
    d = blank(); a = 2*PI*f/64
    dn = ease(f/10) if f < 54 else ease((64-f)/10)
    d['neck1'] = (20*dn, 0, 0); d['neck2'] = (12*dn, 0, 0); d['head'] = (12*dn, 0, 4*S(a)*dn)
    d['hips'] = (-14*dn, 0, 0)
    for s in 'LR': d['upperarm.'+s] = (14*dn, 0, 0); d['forearm.'+s] = (-10*dn, 0, 0); d['thigh.'+s] = (-14*dn, 0, 0)
    d['jaw'] = (-14*max(0, S(a*6))*dn, 0, 0)
    ears(d, fwd=8*dn); tail(d, f, 14, 16, lift=10)
    eyes(d, up=-30*dn)
    return d, {}
# ---------- BRINCAR (reverência de brincadeira, loop 48)
def brincar(f):
    d = blank(); a = 2*PI*f/48; b = 0.5+0.5*S(a*2)
    d['hips'] = (-24, 0, 0); d['spine1'] = (-4, 0, 0); d['chest'] = (-2, 0, 0)
    d['neck1'] = (-26, 0, 0); d['neck2'] = (-6, 0, 0); d['head'] = (-6, 0, 10*S(a))
    for s in 'LR':
        d['upperarm.'+s] = (70, 0, 0); d['forearm.'+s] = (-10, 0, 0); d['fpaw.'+s] = (-50, 0, 0)
        d['thigh.'+s] = (22, 0, 0); d['shin.'+s] = (-10, 0, 0)
    tail(d, f, 34, 10, lift=34)
    ears(d, fwd=10); happy(d); d['jaw'] = (-10, 0, 0)
    return d, {'root': (0, 0, -0.03 + 0.02*b)}
# ---------- ACENAR (sentado, dando tchau com a pata, loop 48)
def acenar(f):
    d = blank(); L = legs_sit(d); a = 2*PI*f/48
    d['upperarm.R'] = (95, 0, 0); d['forearm.R'] = (-40, 0, 24*S(a*3)); d['fpaw.R'] = (-20, 0, 0)
    d['head'] = (2, 0, 10); tail(d, f, 18, 16, lift=-10, side=30)
    ears(d, fwd=6); happy(d); d['jaw'] = (-8, 0, 0)
    return d, L
# ---------- CARINHO (recebendo carinho, loop 64)
def carinho(f):
    d = blank(); a = 2*PI*f/64
    d['neck1'] = (-4, 0, 6*S(a)); d['neck2'] = (0, 0, 6*S(a)); d['head'] = (-8, 10+6*S(a), 14*S(a))
    d['chest'] = (0, 0, 3*S(a))
    ears(d, fwd=-22, out=14)
    tail(d, f, 22, 32, lift=10)
    eyes(d, up=-100); d['jaw'] = (-5, 0, 0)
    return d, {}
# ---------- CÓCEGAS (rindo e se contorcendo, loop 48)
def cocegas(f):
    d = blank(); a = 2*PI*f/48
    d['hips'] = (0, 6*S(a*4), 8*S(a*4)); d['spine1'] = (0, 0, -6*S(a*4+1)); d['chest'] = (-4, 4*S(a*4), -6*S(a*4))
    d['neck1'] = (-8, 0, 6*S(a*4)); d['head'] = (-10, 8*S(a*4+0.5), 8*S(a*2))
    for s, o in (('L', 0), ('R', PI)):
        d['upperarm.'+s] = (20+20*S(a*4+o), 0, 0); d['forearm.'+s] = (-20, 0, 0)
    tail(d, f, 30, 6, lift=20)
    ears(d, fwd=-10, out=10); happy(d); d['jaw'] = (-18-6*S(a*8), 0, 0)
    return d, {'root': (0, 0, 0.01*abs(S(a*4)))}
# ---------- COMEMORAR (pula girando — para acertos, 48)
def comemorar(f):
    d = blank(); h = 0; c = 0
    if f <= 8: c = S(PI/2*f/8)
    elif f <= 30: u = (f-8)/22; h = 0.22*S(PI*u); c = -0.6*S(PI*u)
    elif f <= 38: c = 0.6*S(PI*(f-30)/16)
    else: c = 0.6*S(PI*(f-30)/16)*max(0, (48-f)/10)
    k = 24*c; air = max(0, min(1, (f-9)/3))*max(0, min(1, (30-f)/3))
    for s in 'LR':
        d['upperarm.'+s] = (-k-30*air, 0, 0); d['forearm.'+s] = (k*1.2, 0, 0)
        d['thigh.'+s] = (k*0.9+28*air, 0, 0); d['shin.'+s] = (-k*1.3, 0, 0); d['hock.'+s] = (k*1.1, 0, 0)
    d['neck1'] = (-14*air, 0, 0); tail(d, f, 30, 8, lift=24)
    ears(d, fwd=-12*air); happy(d); d['jaw'] = (-14, 0, 0)
    spin = 360*ease((f-8)/22)
    d['root'] = (0, 0, spin)
    return d, {'root': (0, 0, h-0.025*max(c, 0))}
A = {'sentar': (96, 4, sentar), 'deitar': (96, 6, deitar), 'abanar': (48, 1, abanar), 'comer': (64, 2, comer),
     'brincar': (48, 2, brincar), 'acenar': (48, 2, acenar), 'carinho': (64, 2, carinho), 'cocegas': (48, 1, cocegas),
     'comemorar': (48, 1, comemorar)}
NAMES = globals().get('ONLY') or list(A)
for nm in NAMES:
    n, st, fn = A[nm]
    fr = sorted(set(list(range(0, n+1, st)) + [x for b in (24, 30, 40, 70, 80) for x in range(b, b+7) if x <= n]))
    action(nm, fr, fn)
result = {"acoes": [a.name for a in bpy.data.actions]}
print(result)
