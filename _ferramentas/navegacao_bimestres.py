"""Navegação entre bimestres da mesma turma nas páginas bimestre-B-S-disciplina.html.
- No topo: seletor de bimestre (1º a 4º) ao lado do botão de voltar para a turma.
- Na lateral: caixa "Navegação" (bimestres + turma + início) fixa junto com o sumário.
Idempotente: pode rodar quantas vezes quiser (montar_bimestre.py chama no final)."""
import re, os, glob
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
PLACEHOLDER = 'Novo tema</a>'

def existe(b, resto):
    f = f'bimestre-{b}-{resto}'
    return os.path.exists(f) and PLACEHOLDER not in open(f, encoding='utf-8').read()

def links(b_atual, resto, classe):
    partes = []
    for b in range(1, 5):
        if b == b_atual:
            partes.append(f'<a class="{classe} atual" aria-current="page" href="bimestre-{b}-{resto}">{b}º</a>')
        elif existe(b, resto):
            partes.append(f'<a class="{classe}" href="bimestre-{b}-{resto}">{b}º</a>')
        else:
            partes.append(f'<span class="{classe} vazio" title="Ainda sem aulas publicadas">{b}º</span>')
    return ''.join(partes)

n = 0
for arq in sorted(glob.glob('bimestre-[1-4]-*-*.html')):
    m = re.match(r'bimestre-([1-4])-(.+)$', arq)
    b, resto = int(m.group(1)), m.group(2)
    s = open(arq, encoding='utf-8').read()
    if '<div class="sidebox sticky' not in s: continue
    mt = re.search(r'<a class="return-button" href="([^"]+)">⬅ Voltar para ([^<]+)</a>', s)
    turma_url, turma_nome = (mt.group(1), mt.group(2)) if mt else ('index.html', 'a turma')
    # topo
    topo = f'<nav class="bim-nav" aria-label="Bimestres de {turma_nome}"><span>Bimestre:</span>{links(b, resto, "bim-chip")}</nav>'
    s = re.sub(r'<nav class="bim-nav".*?</nav>', '', s, flags=re.S)
    s = re.sub(r'(<div class="page-actions top-return">.*?</a>)', r'\1' + topo.replace('\\', '\\\\'), s, count=1, flags=re.S)
    # lateral
    s = re.sub(r'<aside>(\s*<div class="sidebox sticky)', r'<aside class="aula-aside">\1', s)
    caixa = (f'<div class="sidebox navbim">\n<h4>Navegação</h4>\n<div class="bim-row" aria-label="Bimestres de {turma_nome}">{links(b, resto, "bim-chip")}</div>\n'
             f'<a href="{turma_url}">⬅ Página de {turma_nome}</a>\n<a href="index.html">🏠 Página inicial</a>\n</div>')
    s = re.sub(r'<div class="sidebox navbim">\n<h4>Navegação</h4>\n<div class="bim-row"[^>]*>.*?</div>\n(?:<a [^>]*>[^<]*</a>\n)*</div>\s*', '', s, flags=re.S)
    s = re.sub(r'<div class="sidebox">\s*<h4>Voltar</h4>.*?</div>\s*(?=</aside>)', '', s, flags=re.S)
    s = re.sub(r'(<aside class="aula-aside">)', r'\1' + caixa.replace('\\', '\\\\') + '\n', s, count=1)
    open(arq, 'w', encoding='utf-8').write(s)
    n += 1
print('páginas atualizadas:', n)
