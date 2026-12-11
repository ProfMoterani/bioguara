"""Coloca os vídeos do YouTube listados em _ferramentas/videos-aulas.tsv nas aulas que ainda mostram
"Vídeo desta aula em breve". Formato do TSV: pagina(sem .html) <TAB> aula-NN <TAB> id do YouTube <TAB> título.
Só troca o aviso; aulas que já têm vídeo não são alteradas."""
import os, re, html
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
por_pagina = {}
for linha in open('_ferramentas/videos-aulas.tsv', encoding='utf-8'):
    if not linha.strip() or linha.startswith('#'): continue
    pag, aula, vid, titulo = linha.rstrip('\n').split('\t')
    assert re.fullmatch(r'[\w-]{11}', vid), linha
    por_pagina.setdefault(pag + '.html', {})[aula] = (vid, titulo)
total = 0
for pag, aulas in por_pagina.items():
    s = open(pag, encoding='utf-8').read()
    for aula, (vid, titulo) in aulas.items():
        m = re.search(r'<section class="lesson-card" id="' + aula + r'">.*?</section>', s, re.S)
        assert m, (pag, aula)
        bloco = m.group(0)
        novo = re.sub(r'<div class="video-placeholder"><p>Vídeo desta aula em breve\.</p></div>',
                      f'<div class="video-container"><iframe loading="lazy" allowfullscreen="" src="https://www.youtube.com/embed/{vid}" title="{html.escape(titulo)}"></iframe></div>', bloco, count=1)
        if novo != bloco:
            s = s[:m.start()] + novo + s[m.end():]; total += 1
    open(pag, 'w', encoding='utf-8').write(s)
print('vídeos colocados:', total)
