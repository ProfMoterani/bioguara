# Ajustes no projeto Android gerado pelo Capacitor: ícones/splash, versão e nome
import os, re, shutil, sys
ver_code, ver_name = sys.argv[1], sys.argv[2]
src = 'res'; dst = 'android/app/src/main/res'
for root, _, files in os.walk(src):
    for f in files:
        rel = os.path.relpath(os.path.join(root, f), src); out = os.path.join(dst, rel)
        os.makedirs(os.path.dirname(out), exist_ok=True); shutil.copy(os.path.join(root, f), out)
g = 'android/app/build.gradle'; s = open(g).read()
s = re.sub(r'versionCode \d+', 'versionCode ' + ver_code, s)
s = re.sub(r'versionName "[^"]*"', 'versionName "' + ver_name + '"', s)
open(g, 'w').write(s)
print(open('android/variables.gradle').read())
