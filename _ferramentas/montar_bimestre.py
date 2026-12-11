"""Monta uma página de bimestre no padrão do Bioguará a partir de um arquivo de aulas.

Uso (na pasta do site):
    python _ferramentas/montar_bimestre.py conteudo.json

O JSON tem:
    {"serie": "6", "turma": "6º Ano", "disciplina": "Ciências", "slug": "ciencias",
     "bimestre": 1, "aulas": [
        {"tema": "...", "resumo": ["parágrafo com **negrito**", ...],
         "pontos": ["...", ...], "prova": ["parágrafo com **negrito**", ...],
         "questoes": ["...", "...", "...", "..."], "video": ""}
     ]}

A página usa bimestre-4-7-ciencias.html como molde (cabeçalho, menu, rodapé e scripts).
"""
import html, json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOLDE = os.path.join(RAIZ, 'bimestre-4-7-ciencias.html')


def inline(texto):
    """Escapa o texto e converte **negrito** em <strong>."""
    t = html.escape(texto, quote=False)
    t = re.sub(r'\*\*\*(.+?)\*\*\*', r'<strong><em>\1</em></strong>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    return re.sub(r'(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])', r'<em>\1</em>', t)


def card(n, aula):
    nn = f'{n:02d}'
    aid = f'aula-{nn}'
    partes = [
        f'\n<!-- ========================================================= -->\n<!-- INÍCIO DA AULA {nn} -->\n<!-- ========================================================= -->',
        f'<section class="lesson-card" id="{aid}">',
        '<div class="lesson-head">',
        f'<span class="lesson-badge">Aula {nn}</span>',
        f'<h2>Aula {nn} – {html.escape(aula["tema"], quote=False)}</h2>',
        '</div>',
        '<div class="tabs lesson-tabs">',
        f'<a class="tab active" href="#{aid}-resumo">Resumo da Aula</a>',
        f'<a class="tab" href="#{aid}-prova-paulista">Prova Paulista</a>',
        f'<a class="tab" href="#{aid}-questoes">Questões</a>',
        f'<a class="tab" href="#{aid}-video">Vídeo Aula</a>',
        '</div>',
        f'<div class="lesson-section" id="{aid}-resumo">',
        '<h3>Resumo</h3>',
    ]
    partes += [f'<p>{inline(p)}</p>' for p in aula['resumo']]
    partes += ['<h3>Pontos principais</h3>', '<ul>']
    partes += [f'<li>{inline(p)}</li>' for p in aula['pontos']]
    partes += ['</ul>', '</div>',
               f'<div class="lesson-section prova-paulista-box" id="{aid}-prova-paulista">',
               '<h3>🎯 Atenção para a Prova Paulista</h3>']
    partes += [f'<p>{inline(p)}</p>' for p in aula['prova']]
    partes += ['</div>', f'<div class="lesson-section questions-block" id="{aid}-questoes">',
               f'<h3>Questões da Aula {nn}</h3>', '<ol class="questions">']
    partes += [f'<li>{inline(q)}</li>' for q in aula['questoes']]
    partes += ['</ol>', '</div>', f'<div class="lesson-section video-section" id="{aid}-video">',
               f'<h3>🎥 Vídeo da Aula {nn}</h3>']
    video = (aula.get('video') or '').strip()
    if re.fullmatch(r'[\w-]{11}', video):
        partes.append(f'<div class="video-container">\n<iframe loading="lazy" allowfullscreen="" src="https://www.youtube.com/embed/{video}" title="Vídeo da Aula {nn}"></iframe>\n</div>')
    else:
        partes.append('<div class="video-placeholder"><p>Vídeo desta aula em breve.</p></div>')
        partes.append(f'<!-- Quando o vídeo estiver pronto, apague a linha acima e use esta, trocando CODIGO_DO_VIDEO pelo código do vídeo:\n<div class="video-container"><iframe loading="lazy" allowfullscreen="" src="https://www.youtube.com/embed/CODIGO_DO_VIDEO" title="Vídeo da Aula {nn}"></iframe></div>\n-->')
    partes += ['</div>', '</section>', f'<!-- FIM DA AULA {nn} -->']
    return '\n'.join(partes)


def main(caminho):
    d = json.load(open(caminho, encoding='utf-8'))
    serie, turma, disc, slug, bim = d['serie'], d['turma'], d['disciplina'], d['slug'], int(d['bimestre'])
    nome_turma = f'{turma} - {disc}'
    pagina_turma = f'{serie}ano-{slug}.html' if 'Ano' in turma else f'{serie}ano-{slug}.html'
    destino = os.path.join(RAIZ, f'bimestre-{bim}-{serie}-{slug}.html')
    s = open(MOLDE, encoding='utf-8').read()

    # aulas
    ini = s.index('\n<!-- ========================================================= -->\n<!-- INÍCIO DA AULA 01 -->')
    fim = s.index('<!-- ========================================================= -->\n<!-- NOVAS AULAS DEVEM SER INSERIDAS ACIMA DESTA LINHA')
    cards = '\n'.join(card(i + 1, a) for i, a in enumerate(d['aulas']))
    s = s[:ini] + cards + '\n' + s[fim:]

    # lista lateral
    lista = '\n'.join(f'<a href="#aula-{i+1:02d}"><b>{i+1:02d}</b> · {html.escape(a["tema"], quote=False)}</a>' for i, a in enumerate(d['aulas']))
    s = re.sub(r'(<h4>Aulas do )4º Bimestre(</h4>\n).*?(\n</div>)', lambda m: m.group(1) + f'{bim}º Bimestre' + m.group(2) + lista + m.group(3), s, count=1, flags=re.S)

    # textos da turma e do bimestre
    s = s.replace('7º Ano - Ciências', nome_turma).replace('7ano-ciencias.html', pagina_turma)
    s = s.replace('bimestre-4-7-ciencias.html', f'bimestre-{bim}-{serie}-{slug}.html')
    s = s.replace('Início › 4º Bimestre ›', f'Início › {bim}º Bimestre ›')
    s = s.replace('href="bimestre-4.html">Todas as tur', f'href="bimestre-{bim}.html">Todas as tur')
    s = s.replace('| 4º Bimestre', f'| {bim}º Bimestre')
    # menu: bimestre ativo
    s = s.replace('<a class="active" aria-current="page" href="bimestre-4.html">', '<a href="bimestre-4.html">')
    s = s.replace(f'<a href="bimestre-{bim}.html"><span aria-hidden="true">🗓️</span>{bim}º Bimestre</a>',
                  f'<a class="active" aria-current="page" href="bimestre-{bim}.html"><span aria-hidden="true">🗓️</span>{bim}º Bimestre</a>', 1)
    open(destino, 'w', encoding='utf-8').write(s)
    print(f'{destino}: {len(d["aulas"])} aulas')


if __name__ == '__main__':
    main(sys.argv[1])
    import subprocess, sys as _s
    subprocess.run([_s.executable, os.path.join(RAIZ, '_ferramentas', 'navegacao_bimestres.py')], check=True)
