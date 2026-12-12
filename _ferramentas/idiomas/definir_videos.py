"""uso: python3 setv.py <lang> <aulas.json> <pagina-do-grupo.html> <arquivo tsv: id<TAB>titulo>"""
import json, sys, os
B='/home/claude/bioguara/_ferramentas/idiomas'
L, arq, pag, tsv = sys.argv[1:5]
vids=[l.rstrip('\n').split('\t') for l in open(tsv, encoding='utf-8') if l.strip()]
f=f'{B}/aulas/{L}/{arq}'; d=json.load(open(f))
assert len(d)==len(vids), (len(d), len(vids))
for a,(i,t) in zip(d,vids): a['video']=i; a['video_titulo']=t
for a in d: assert len(a['questoes'])==4 and len(a['respostas'])==4, a['tema']
json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
c=json.load(open(f'{B}/cursos/{L}.json')); n=0
for cur in c['cursos']:
    for g in cur['grupos']:
        if g['arquivo']==pag: g['aulas']=arq; n+=1
assert n==1, n
json.dump(c,open(f'{B}/cursos/{L}.json','w'),ensure_ascii=False,indent=1)
print('ok', L, arq, len(d))
