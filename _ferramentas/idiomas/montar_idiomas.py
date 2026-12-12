"""Monta as versões em inglês (/en/) e russo (/ru/) do Bioguará.

Uso (na pasta do site):
    python3 _ferramentas/idiomas/montar_idiomas.py

O que ele lê:
    _ferramentas/idiomas/textos.json          textos fixos das páginas (menus, rodapé, abas, ferramentas)
    _ferramentas/idiomas/cursos/<idioma>.json  cursos, unidades (ou módulos) e o arquivo de aulas de cada um
    _ferramentas/idiomas/aulas/<idioma>/*.json aulas de cada unidade (tema, resumo, pontos, prova,
                                               questões, respostas, vídeo, código do currículo)

O que ele gera, para cada idioma:
    <idioma>/index.html, a página de cada curso, a página de cada unidade com aulas,
    as ferramentas (Organizador, Flashcards, Revisão Espaçada, Planejador, Pomodoro)
    e <idioma>/dados/aulas.json + respostas.json, usados pela busca e pelas ferramentas.

As páginas em português não são geradas aqui: o seletor de idioma delas é colocado por
_ferramentas/idiomas/seletor_idioma.py.
"""
import html, json, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = os.path.join(RAIZ, '_ferramentas', 'idiomas')
SITE = 'https://www.profbioguara.com.br'
IDIOMAS = ['en', 'ru']
HTML_LANG = {'pt': 'pt-BR', 'en': 'en', 'ru': 'ru'}

TEXTOS = json.load(open(os.path.join(BASE, 'textos.json'), encoding='utf-8'))


def esc(t):
    return html.escape(str(t), quote=True)


def inline(texto):
    """Escapa o texto e converte ***x***, **x** e *x*."""
    t = html.escape(texto, quote=False)
    t = re.sub(r'\*\*\*(.+?)\*\*\*', r'<strong><em>\1</em></strong>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    return re.sub(r'(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])', r'<em>\1</em>', t)


# ---------------------------------------------------------------- moldura da página
def cabeca(L, titulo, descricao, caminho, equivalentes):
    """<head> com título, descrição, hreflang e folhas de estilo (um nível acima)."""
    alt = ''.join(f'<link rel="alternate" hreflang="{HTML_LANG[l]}" href="{SITE}/{u}">' for l, u in equivalentes.items())
    pt = equivalentes.get('pt')
    if pt is not None:
        alt += f'<link rel="alternate" hreflang="x-default" href="{SITE}/{pt}">'
    return f'''<!DOCTYPE html>
<html lang="{HTML_LANG[L]}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(titulo)}</title>
<meta name="description" content="{esc(descricao)}">
<link rel="canonical" href="{SITE}/{L}/{caminho}">
{alt}
<link rel="stylesheet" href="../style.css">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-2TPTF494FG"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){{dataLayer.push(arguments);}}
gtag('js', new Date());
gtag('config', 'G-2TPTF494FG');
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bangers&family=Oswald:wght@400;500;600;700&family=Poppins:wght@400;500;600;700;800;900{'&family=Montserrat:wght@400;500;600;700;800' if L == 'ru' else ''}&display=swap">
<link rel="icon" type="image/png" href="../assets/favicon-48.png">
<link rel="apple-touch-icon" href="../assets/apple-touch-icon.png">
<meta name="theme-color" content="#1a0904">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bioguará">
<meta property="og:title" content="{esc(titulo)}">
<meta property="og:description" content="{esc(descricao)}">
<meta property="og:url" content="{SITE}/{L}/{caminho}">
<meta property="og:image" content="{SITE}/assets/bioguara-compartilhar.jpg">
<meta property="og:locale" content="{'en_US' if L == 'en' else 'ru_RU'}">
<meta name="twitter:card" content="summary_large_image">
</head>
'''


def seletor(L, equivalentes):
    rot = {'pt': 'PT', 'en': 'EN', 'ru': 'RU'}
    nomes = {'pt': 'Português', 'en': 'English', 'ru': 'Русский'}
    partes = []
    for l in ['pt', 'en', 'ru']:
        alvo = equivalentes.get(l)
        if l == L:
            partes.append(f'<span class="lang-atual" aria-current="true" title="{nomes[l]}">{rot[l]}</span>')
        elif alvo is not None:
            partes.append(f'<a href="../{alvo}" hreflang="{HTML_LANG[l]}" lang="{HTML_LANG[l]}" title="{nomes[l]}">{rot[l]}</a>')
    return f'<nav class="lang-switch" aria-label="{esc(TEXTOS[L]["idioma"])}">' + ''.join(partes) + '</nav>'


def topo(L, ativo, equivalentes):
    t = TEXTOS[L]
    menu = [('index.html', '🏠', t['menu_inicio'], 'inicio')]
    niveis = CURSOS[L].get('niveis')
    if niveis:
        for n in niveis:
            menu.append((n['arquivo'], n.get('icone', '📘'), n['menu'], n['arquivo']))
        ativo = NIVEL_DO_CURSO.get((L, ativo), ativo)
    else:
        for c in CURSOS[L]['cursos']:
            menu.append((c['arquivo'], c.get('icone', '📘'), c['menu'], c['arquivo']))
    menu.append(('ferramentas-estudo.html', '🛠️', t['menu_ferramentas'], 'ferramentas'))
    menu.append(('index.html#about', 'ℹ️', t['menu_sobre'], 'sobre'))
    nav = ''.join(
        (f'<a class="active" aria-current="page" href="{h}">' if k == ativo else f'<a href="{h}">') +
        f'<span aria-hidden="true">{i}</span>{esc(n)}</a>' for h, i, n, k in menu)
    return f'''<body id="top">
<div class="topbar"><div class="search-box">🔎 <input id="siteSearch" type="search" placeholder="{esc(t['buscar'])}"></div>
<a class="top-link{' active' if ativo == 'inicio' else ''}" href="index.html">🏠 {esc(t['menu_inicio'])}</a><a class="top-link" href="index.html#about">ℹ️ {esc(t['menu_sobre'])}</a><a class="top-link" href="mailto:moterani.lucas@gmail.com">✉️ {esc(t['contato'])}</a>{seletor(L, equivalentes)}</div>
<section class="hero">
<img class="hero-left-logo" src="../assets/logo-bioguara.webp" alt="{esc(t['logo'])}">
<img class="hero-right-logo" src="../assets/logo-bioguara.webp" alt="" aria-hidden="true">
<div class="hero-center"><div class="brand-title"><span class="bio">BIO</span><span class="guara">GUARÁ</span></div><div class="brand-sub">{t['sub']}</div><div class="quote"><b>“</b> {esc(t['frase'])} <b>”</b></div></div>
</section>
<nav class="mainnav" aria-label="{esc(t['menu_principal'])}">{nav}</nav>
'''


def rodape(L, scripts):
    t = TEXTOS[L]
    feats = ''.join(f'<div class="feature"><div class="fi">{i}</div><p>{a}<br>{b}</p></div>' for i, a, b in t['rodape'])
    js = ''.join(f'<script src="{s}"></script>\n' for s in ['../bioguara-i18n.js', '../script.js', '../bioguara-recursos.js'] + scripts)
    return f'''<footer class="feature-footer">{feats}<div class="feature youtube-footer-link"><a href="https://www.youtube.com/@bioguara" target="_blank" rel="noopener noreferrer"><div class="fi">▶️</div><p>{t['canal']}</p></a></div><div class="signature"><img src="../assets/logo-bioguara.webp" alt="Logo"><div><div class="sig-name">{esc(t['assinatura'])}</div><div class="sig-sub">{esc(t['assinatura_sub'])}</div></div></div></footer>
{js}</body>
</html>
'''


def pagina(L, caminho, titulo, descricao, ativo, corpo, equivalentes=None, scripts=()):
    eq = {L: f'{L}/{caminho}'}
    eq.update({l: u for l, u in (equivalentes or {}).items() if u})
    # o seletor sempre leva a algum lugar: sem página equivalente, vai para a página inicial do idioma
    sel = {l: eq.get(l) or ('index.html' if l == 'pt' else f'{l}/index.html') for l in ['pt'] + IDIOMAS}
    destino = os.path.join(RAIZ, L, caminho)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    doc = cabeca(L, titulo, descricao, caminho, eq) + topo(L, ativo, sel) + corpo + '\n' + rodape(L, list(scripts))
    open(destino, 'w', encoding='utf-8').write(doc)
    return destino


# ---------------------------------------------------------------- aulas
def card(L, n, aula):
    t = TEXTOS[L]
    nn = f'{n:02d}'
    aid = f'aula-{nn}'
    cod = f'<span class="lesson-code">{esc(aula["codigo"])}</span>' if aula.get('codigo') else ''
    p = [f'<section class="lesson-card" id="{aid}">', '<div class="lesson-head">',
         f'<span class="lesson-badge">{esc(t["aula"])} {nn}</span>',
         f'<h2>{esc(t["aula"])} {nn} – {inline(aula["tema"])}</h2>{cod}', '</div>',
         '<div class="tabs lesson-tabs">',
         f'<a class="tab active" href="#{aid}-resumo">{esc(t["aba_resumo"])}</a>',
         f'<a class="tab" href="#{aid}-prova">{esc(t["aba_prova"])}</a>',
         f'<a class="tab" href="#{aid}-questoes">{esc(t["aba_questoes"])}</a>',
         f'<a class="tab" href="#{aid}-video">{esc(t["aba_video"])}</a>', '</div>',
         f'<div class="lesson-section" id="{aid}-resumo">', f'<h3>{esc(t["resumo"])}</h3>']
    p += [f'<p>{inline(x)}</p>' for x in aula['resumo']]
    p += [f'<h3>{esc(t["pontos"])}</h3>', '<ul>'] + [f'<li>{inline(x)}</li>' for x in aula['pontos']] + ['</ul>', '</div>']
    p += [f'<div class="lesson-section prova-paulista-box" id="{aid}-prova">', f'<h3>🎯 {esc(t["prova_titulo"])}</h3>']
    p += [f'<p>{inline(x)}</p>' for x in aula['prova']] + ['</div>']
    p += [f'<div class="lesson-section questions-block" id="{aid}-questoes">', f'<h3>{esc(t["questoes_da_aula"])} {nn}</h3>', '<ol class="questions">']
    p += [f'<li>{inline(q)}</li>' for q in aula['questoes']] + ['</ol>', '</div>']
    p += [f'<div class="lesson-section video-section" id="{aid}-video">', f'<h3>🎥 {esc(t["video_da_aula"])} {nn}</h3>']
    v = (aula.get('video') or '').strip()
    if re.fullmatch(r'[\w-]{11}', v):
        p.append(f'<div class="video-container"><iframe loading="lazy" allowfullscreen="" src="https://www.youtube.com/embed/{v}" title="{esc(aula.get("video_titulo") or aula["tema"])}"></iframe></div>')
    else:
        p.append(f'<div class="video-placeholder"><p>{esc(t["video_em_breve"])}</p></div>')
    p += ['</div>', '</section>']
    return '\n'.join(p)


def pagina_unidade(L, curso, grupo, aulas, indice, respostas):
    t = TEXTOS[L]
    caminho = grupo['arquivo']
    irmaos = [g for g in curso['grupos'] if g.get('aulas') and g['secao'] == grupo['secao']]
    chips = ''.join(
        (f'<a class="bim-chip atual" aria-current="page" href="{g["arquivo"]}">' if g is grupo else f'<a class="bim-chip" href="{g["arquivo"]}">') +
        f'{esc(g["chip"])}</a>' for g in irmaos)
    lista = ''.join(f'<a href="#aula-{i:02d}"><b>{i:02d}</b> · {inline(a["tema"])}</a>' for i, a in enumerate(aulas, 1))
    cards = '\n'.join(card(L, i, a) for i, a in enumerate(aulas, 1))
    intro = f'<div class="intro-alert"><strong>{esc(grupo["titulo"])}.</strong> {inline(grupo.get("descricao", ""))}</div>'
    corpo = f'''<main class="page-wrap"><div class="breadcrumb">{esc(t['menu_inicio'])} › {esc(curso['titulo'])} › {esc(grupo['titulo'])}</div>
<div class="page-actions top-return"><a class="return-button" href="{curso['arquivo']}">⬅ {esc(t['voltar_para'])} {esc(curso['titulo'])}</a><nav class="bim-nav" aria-label="{esc(curso['grupos_nome'])}"><span>{esc(curso['grupo_rotulo'])}:</span>{chips}</nav></div>
<h1 class="page-title">{esc(grupo['titulo'])}</h1>{intro}<div class="lesson-layout"><article class="lesson lesson-stack">
{cards}
<div class="page-actions bottom-return"><a class="return-button" href="{curso['arquivo']}">⬅ {esc(t['voltar_para'])} {esc(curso['titulo'])}</a><a class="return-button secondary" href="#top">⬆ {esc(t['voltar_topo'])}</a></div>
</article><aside class="aula-aside"><div class="sidebox navbim">
<h4>{esc(t['navegacao'])}</h4>
<div class="bim-row" aria-label="{esc(curso['grupos_nome'])}">{chips}</div>
<a href="{curso['arquivo']}">⬅ {esc(curso['titulo'])}</a>
<a href="index.html">🏠 {esc(t['pagina_inicial'])}</a>
</div>
<div class="sidebox sticky"><h4>{esc(t['aulas_de'])} {esc(grupo['chip'])}</h4>{lista}</div></aside></div></main>'''
    pagina(L, caminho, f'{grupo["titulo"]} – {curso["titulo"]} – Bioguará', grupo.get('descricao_meta') or grupo['titulo'],
           curso['arquivo'], corpo)
    for i, a in enumerate(aulas, 1):
        url = f'{caminho}#aula-{i:02d}'
        indice.append({'url': url, 'turma': curso['titulo'], 'disciplina': grupo.get('disciplina', curso['disciplina']),
                       'bimestre': grupo['ordem'], 'grupo': grupo['chip'], 'aula': i, 'tema': re.sub(r'\*', '', a['tema']),
                       'pontos': a['pontos'], 'resumo': ' '.join(a['resumo'])[:600], 'questoes': a['questoes']})
        if a.get('respostas'):
            respostas[url] = a['respostas']


def pagina_curso(L, curso):
    t = TEXTOS[L]
    blocos = []
    for sec in curso['secoes']:
        cards = []
        for g in [g for g in curso['grupos'] if g['secao'] == sec['id']]:
            pronto = bool(g.get('aulas'))
            n = g.get('n_aulas')
            info = f'<p>{inline(g.get("descricao", ""))}</p>'
            cod = f'<p class="unit-codes">{esc(g["codigos"])}</p>' if g.get('codigos') else ''
            selo = f'<span class="btn">{esc(t["acessar"])}</span>' if pronto else f'<span class="btn em-breve">{esc(t["em_breve"])}</span>'
            qtd = f'<p class="unit-count">{n} {esc(t["aulas_plural"])}</p>' if n else ''
            inner = f'<div class="subject-icon">{g.get("icone", "📘")}</div><div><h3>{esc(g["titulo"])}</h3>{info}{cod}{qtd}{selo}</div>'
            if pronto:
                cards.append(f'<a class="subject-card unit-card" data-search="{esc(g["titulo"])}" href="{g["arquivo"]}">{inner}</a>')
            else:
                cards.append(f'<div class="subject-card unit-card unit-soon" data-search="{esc(g["titulo"])}">{inner}</div>')
        blocos.append(f'<h2 class="section-title">{esc(sec["titulo"])}</h2>' +
                      (f'<p class="section-lead">{inline(sec["descricao"])}</p>' if sec.get('descricao') else '') +
                      f'<section class="subject-grid unit-grid">{"".join(cards)}</section>')
    nv = nivel_de(L, curso)
    trilha = f"{esc(t['menu_inicio'])} › " + (f'<a href="{nv["arquivo"]}">{esc(nv["menu"])}</a> › ' if nv else '') + esc(curso['titulo'])
    corpo = f'''<main class="page-wrap"><div class="breadcrumb">{trilha}</div>
<h1 class="page-title">{esc(curso['titulo'])}</h1>
<div class="intro-alert">{inline(curso['intro'])}</div>
{''.join(blocos)}
</main>'''
    eq = {'pt': curso.get('pt')}
    eq.update({l: f'{l}/{curso["equivalente"][l]}' for l in curso.get('equivalente', {})})
    pagina(L, curso['arquivo'], f'{curso["titulo"]} – Bioguará', curso['descricao_meta'], curso['arquivo'], corpo, eq)


NIVEL_DO_CURSO = {}


def nivel_de(L, curso):
    for n in CURSOS[L].get('niveis', []):
        if curso.get('nivel') == n['id']:
            return n
    return None


def cartoes_cursos(L, cursos):
    t = TEXTOS[L]
    return ''.join(
        f'<a class="subject-card" data-search="{esc(c["titulo"])}" href="{c["arquivo"]}"><div class="subject-icon">{c.get("icone", "📘")}</div>'
        f'<div><h3>{esc(c["titulo"])}</h3><p>{inline(c["chamada"])}</p><span class="btn">{esc(t["acessar"])}</span></div></a>'
        for c in cursos)


def pagina_nivel(L, nivel):
    t = TEXTOS[L]
    cursos = [c for c in CURSOS[L]['cursos'] if c.get('nivel') == nivel['id']]
    corpo = f'''<main class="page-wrap"><div class="breadcrumb">{esc(t['menu_inicio'])} › {esc(nivel['menu'])}</div>
<h1 class="page-title">{esc(nivel['titulo'])}</h1>
<div class="intro-alert">{inline(nivel['intro'])}</div>
<section class="subject-grid home-class-grid">{cartoes_cursos(L, cursos)}</section>
</main>'''
    pagina(L, nivel['arquivo'], f'{nivel["titulo"]} – Bioguará', nivel['descricao_meta'], nivel['arquivo'], corpo, nivel.get('equivalentes'))


def pagina_inicial(L):
    t = TEXTOS[L]
    if CURSOS[L].get('niveis'):
        cursos = ''
        for n in CURSOS[L]['niveis']:
            cs = [c for c in CURSOS[L]['cursos'] if c.get('nivel') == n['id']]
            cursos += f'<h3 class="level-title"><a href="{n["arquivo"]}">{n.get("icone", "")} {esc(n["titulo"])}</a></h3><section class="subject-grid home-class-grid">{cartoes_cursos(L, cs)}</section>'
        return pagina_inicial_corpo(L, cursos, sem_grade=True)
    cursos = ''.join(
        f'<a class="subject-card" data-search="{esc(c["titulo"])}" href="{c["arquivo"]}"><div class="subject-icon">{c.get("icone", "📘")}</div>'
        f'<div><h3>{esc(c["titulo"])}</h3><p>{inline(c["chamada"])}</p><span class="btn">{esc(t["acessar"])}</span></div></a>'
        for c in CURSOS[L]['cursos'])
    return pagina_inicial_corpo(L, cursos)


def pagina_inicial_corpo(L, cursos, sem_grade=False):
    t = TEXTOS[L]
    ferr = ''.join(
        f'<a class="subject-card support-card" data-search="{esc(n)}" href="{h}"><div class="subject-icon">{i}</div><div><h3>{esc(n)}</h3><p>{esc(d)}</p><span class="btn">{esc(t["acessar"])}</span></div></a>'
        for h, i, n, d in t['ferramentas_lista'])
    metodo = ''.join(f'<li>{inline(x)}</li>' for x in t['metodo_passos'])
    corpo = f'''<main class="container">
<h2 class="section-title">{esc(t['escolha_curso'])}</h2>
<div class="paw">🐾</div>
{cursos if sem_grade else f'<section class="subject-grid home-class-grid">{cursos}</section>'}
<h2 class="section-title">{esc(t['menu_ferramentas'])}</h2>
<section class="subject-grid student-support-grid">{ferr}</section>
<section class="lesson-card" id="about"><div class="lesson-head"><span class="lesson-badge">🦊</span><h2>{esc(t['sobre_titulo'])}</h2></div><div class="lesson-section">
{''.join(f'<p>{inline(x)}</p>' for x in t['sobre_texto'])}
<h3>{esc(t['metodo_titulo'])}</h3><ol class="questions">{metodo}</ol>
</div></section>
</main>'''
    pagina(L, 'index.html', t['titulo_site'], t['descricao_site'], 'inicio', corpo,
           dict({'pt': 'index.html'}, **{l: f'{l}/index.html' for l in IDIOMAS}))


# ---------------------------------------------------------------- ferramentas (traduzidas das páginas em português)
FERRAMENTAS = [('ferramentas-estudo.html', []), ('organizador-resumos.html', ['../bioguara-tools.js']),
               ('flashcards-bioguara.html', ['../ferramenta-flashcards.js']), ('revisao-espacada.html', ['../bioguara-tools.js']),
               ('planejador-estudos.html', ['../bioguara-tools.js']), ('pomodoro-bioguara.html', [])]


def ferramentas(L):
    t = TEXTOS[L]
    trocas = TEXTOS[L]['trocas_ferramentas']
    for nome, scripts in FERRAMENTAS:
        s = open(os.path.join(RAIZ, nome), encoding='utf-8').read()
        main = s[s.index('<main'):s.index('</main>') + 7]
        inline_js = ''.join(m.group(0) for m in re.finditer(r'<script>(?:(?!gtag).)*?</script>', s, re.S))
        for a, b in trocas:
            main = main.replace(a, b)
            inline_js = inline_js.replace(a, b)
        main = re.sub(r' data-search="[^"]*"', '', main)
        main = main.replace('src="assets/', 'src="../assets/')
        inline_js = inline_js.replace("'assets/", "'../assets/")
        # cartões de ferramentas que ainda não existem nesta língua
        main = re.sub(r'\s*<a class="subject-card tool-card"[^>]*href="(calculadora-media|simulador-provas)\.html">.*?</a>', '', main, flags=re.S)
        sobra = [w for w in re.findall(r'[A-Za-zÀ-ú]*[ãõçáéíóúâêô][A-Za-zÀ-ú]*', re.sub(r'<[^>]+>', ' ', main)) if w != 'Bioguará']
        if sobra:
            print(f'  aviso {L}/{nome}: possíveis palavras em português: {sorted(set(sobra))[:12]}')
        titulo = re.search(r'<h1 class="page-title">(.*?)</h1>', main)
        titulo = re.sub('<[^>]+>', '', titulo.group(1)) if titulo else 'Bioguará'
        corpo = main + ('\n' + inline_js if inline_js else '')
        ativo = 'ferramentas'
        pagina(L, nome, f'{titulo} – Bioguará', t['descricao_ferramentas'], ativo, corpo,
               dict({'pt': nome}, **{l: f'{l}/{nome}' for l in IDIOMAS}), scripts)


def main():
    global CURSOS
    CURSOS = {L: json.load(open(os.path.join(BASE, 'cursos', f'{L}.json'), encoding='utf-8')) for L in IDIOMAS}
    for L in IDIOMAS:
        for c in CURSOS[L]['cursos']:
            n = nivel_de(L, c)
            if n:
                NIVEL_DO_CURSO[(L, c['arquivo'])] = n['arquivo']
        for n in CURSOS[L].get('niveis', []):
            pagina_nivel(L, n)
        indice, respostas = [], {}
        for c in CURSOS[L]['cursos']:
            for g in c['grupos']:
                arq = g.get('aulas')
                if arq:
                    aulas = json.load(open(os.path.join(BASE, 'aulas', L, arq), encoding='utf-8'))
                    g['n_aulas'] = len(aulas)
                    pagina_unidade(L, c, g, aulas, indice, respostas)
            pagina_curso(L, c)
        pagina_inicial(L)
        ferramentas(L)
        os.makedirs(os.path.join(RAIZ, L, 'dados'), exist_ok=True)
        json.dump(indice, open(os.path.join(RAIZ, L, 'dados', 'aulas.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        json.dump(respostas, open(os.path.join(RAIZ, L, 'dados', 'respostas.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        print(f'{L}: {len(indice)} aulas publicadas')


if __name__ == '__main__':
    main()
