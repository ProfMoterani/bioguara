"""Coloca o seletor PT · EN · RU no topo de todas as páginas em português.
Páginas que têm versão nos outros idiomas apontam para ela; as demais apontam para a página inicial do idioma.
Pode rodar mais de uma vez."""
import glob, os, re
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://www.profbioguara.com.br'
EQUIV = {'index.html': ('en/index.html', 'ru/index.html'),
         '6ano-ciencias.html': ('en/grade-6.html', 'ru/6-klass.html'),
         '7ano-ciencias.html': ('en/grade-7.html', 'ru/7-klass.html'),
         '8ano-ciencias.html': ('en/grade-8.html', 'ru/8-klass.html'),
         '9ano-ciencias.html': ('en/physical-science.html', 'ru/9-klass.html'),
         '1ano-biologia.html': ('en/biology.html', 'ru/10-klass.html'),
         '2ano-biologia.html': ('en/biology.html', 'ru/11-klass.html'),
         '3ano-biologia.html': ('en/biology.html', 'ru/11-klass.html'),
         'ferramentas-estudo.html': ('en/ferramentas-estudo.html', 'ru/ferramentas-estudo.html'),
         'organizador-resumos.html': ('en/organizador-resumos.html', 'ru/organizador-resumos.html'),
         'flashcards-bioguara.html': ('en/flashcards-bioguara.html', 'ru/flashcards-bioguara.html'),
         'revisao-espacada.html': ('en/revisao-espacada.html', 'ru/revisao-espacada.html'),
         'planejador-estudos.html': ('en/planejador-estudos.html', 'ru/planejador-estudos.html'),
         'pomodoro-bioguara.html': ('en/pomodoro-bioguara.html', 'ru/pomodoro-bioguara.html')}
n = 0
for f in sorted(glob.glob(os.path.join(RAIZ, '*.html'))):
    nome = os.path.basename(f)
    s = open(f, encoding='utf-8').read()
    if '<div class="topbar">' not in s:
        continue
    en, ru = EQUIV.get(nome, ('en/index.html', 'ru/index.html'))
    sel = (f'<nav class="lang-switch" aria-label="Idioma"><span class="lang-atual" aria-current="true" title="Português">PT</span>'
           f'<a href="{en}" hreflang="en" lang="en" title="English">EN</a><a href="{ru}" hreflang="ru" lang="ru" title="Русский">RU</a></nav>')
    t = re.sub(r'<nav class="lang-switch".*?</nav>', '', s, flags=re.S)
    i = t.index('<div class="topbar">')
    j = t.index('</div>', t.index('</div>', i) + 6)  # fim da caixa de busca, depois fim da barra
    t = t[:j] + sel + t[j:]
    t = re.sub(r'<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n?', '', t)
    if nome in EQUIV:
        alt = (f'<link rel="alternate" hreflang="pt-BR" href="{SITE}/{nome}">\n<link rel="alternate" hreflang="en" href="{SITE}/{en}">\n'
               f'<link rel="alternate" hreflang="ru" href="{SITE}/{ru}">\n<link rel="alternate" hreflang="x-default" href="{SITE}/{nome}">\n')
        t = t.replace('</head>', alt + '</head>', 1)
    if t != s:
        open(f, 'w', encoding='utf-8').write(t); n += 1
print('páginas com seletor:', n)
