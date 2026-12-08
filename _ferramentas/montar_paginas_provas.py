"""Gera as páginas do banco de questões oficiais a partir do modelo de provas-enem.html (cabeçalho e rodapé)."""
import re, os, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
modelo = open('_ferramentas/modelo-prova.html').read() if os.path.exists('_ferramentas/modelo-prova.html') else None
if modelo is None:
    base = open('provas-enem.html').read()
    cab = base[:base.index('<main')]
    rod = base[base.index('</main>') + 7:]
    rod = rod[:rod.index('<script src="script.js">')] + '<script src="script.js"></script>\n<script src="bioguara-recursos.js"></script>__SCRIPTS__</body></html>'
    modelo = cab + '__MAIN__' + rod
    modelo = modelo.replace('ENEM | Provas Oficiais | Bioguará', '__TITULO__').replace('ENEM | Provas Oficiais — resumos, questões e materiais de estudo de Ciências e Biologia no Bioguará.', '__DESC__').replace('provas-enem.html"', '__URL__"')
    modelo = modelo.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="banco-provas.css">')
    open('_ferramentas/modelo-prova.html', 'w').write(modelo)

def pagina(arq, titulo, desc, main, scripts='<script src="banco-provas.js"></script>'):
    h = modelo.replace('__TITULO__', titulo).replace('__DESC__', desc).replace('__URL__', arq).replace('__MAIN__', main).replace('__SCRIPTS__', scripts)
    open(arq, 'w').write(h)

NAV = '<div class="exam-nav"><a href="provas-enem.html">ENEM</a><a href="provas-provao-paulista.html?serie=1">Provão Paulista 1ª série</a><a href="provas-provao-paulista.html?serie=2">Provão Paulista 2ª série</a><a href="provas-provao-paulista.html?serie=3">Provão Paulista 3ª série</a><a href="provas-saresp.html">SARESP</a><a href="provas-saeb.html">SAEB</a></div>'
AJUDA = '<p>Escolha uma alternativa e clique em <strong>Conferir resposta</strong>. Depois de conferir, aparece o gabarito oficial e a aula do Bioguará que trabalha o conteúdo. Seu desempenho fica salvo só neste navegador.</p>'

enem = json.load(open('dados/provas/enem-biologia.json'))
anos = sorted({q['ano'] for q in enem})
autorais = ''
base = open('provas-enem.html').read()
m = re.search(r'(<h2>Treino contextualizado.*?)(<p><a href="https://www.gov.br/inep)', base, re.S)
if m: autorais = m.group(1)
else:
    m = re.search(r'<details class="autorais">.*?</details>', base, re.S); autorais = m.group(0) if m else ''
if autorais and not autorais.startswith('<details'):
    autorais = '<details class="autorais"><summary>Treino autoral do Bioguará (questões criadas para revisão, não oficiais)</summary>' + autorais.replace('<h2>Treino contextualizado com ligação às aulas</h2>', '') + '</details>'
main_enem = f'''<main class="exam-main"><p><a href="provas-oficiais.html">← Todas as avaliações</a></p>
<section class="exam-intro"><h1>ENEM · Biologia</h1>
<p>Ensino Médio · {len(enem)} questões <strong>oficiais</strong> de Biologia do caderno de Ciências da Natureza, de {anos[0]} a {anos[-1]} (1ª aplicação). Cada questão traz o ano, o número original e o gabarito oficial do INEP. Filtre por tema ou por ano.</p>{AJUDA}{NAV}</section>
<section class="fonte-oficial"><strong>Origem:</strong> enunciados, imagens e gabaritos das provas oficiais do ENEM publicadas pelo INEP. Selecionamos apenas as questões de Biologia do caderno de Ciências da Natureza; as de Física e Química ficaram de fora. Os cadernos completos estão em <a href="https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos" target="_blank" rel="noopener noreferrer">Provas e gabaritos — INEP</a>. Texto digitalizado a partir do projeto aberto <a href="https://github.com/yunger7/enem-api" target="_blank" rel="noopener noreferrer">enem-api</a>. Se encontrar alguma diferença em relação ao caderno, avise o professor.</section>
<section id="banco" data-src="dados/provas/enem-biologia.json" data-chave="enem-bio"></section>
{autorais}
</main>'''
pagina('provas-enem.html', 'ENEM · Biologia | Provas Oficiais | Bioguará', f'{len(enem)} questões oficiais de Biologia do ENEM ({anos[0]}–{anos[-1]}) com gabarito do INEP, filtros por tema e ano e links para as aulas do Bioguará.', main_enem)

pp = json.load(open('dados/provas/provao-paulista-biologia.json'))
cont = {s: sum(1 for q in pp if q['serie'] == s) for s in '123'}
main_pp = f'''<main class="exam-main"><p><a href="provas-oficiais.html">← Todas as avaliações</a></p>
<section class="exam-intro"><h1>Provão Paulista Seriado · Biologia</h1>
<p>Ensino Médio · questões <strong>oficiais</strong> de Biologia das provas de 2023, 2024 e 2025, separadas pela série em que foram aplicadas: <strong>1ª série ({cont['1']})</strong>, <strong>2ª série ({cont['2']})</strong> e <strong>3ª série ({cont['3']})</strong>. Cada questão aparece como no caderno oficial, com o número original e o gabarito oficial.</p>{AJUDA}{NAV}</section>
<section class="fonte-oficial"><strong>Origem:</strong> cadernos e gabaritos oficiais do Provão Paulista Seriado (Secretaria da Educação do Estado de São Paulo, aplicação VUNESP): <a href="https://www.vunesp.com.br/SEED2303" target="_blank" rel="noopener noreferrer">2023</a>, <a href="https://www.vunesp.com.br/SEED2405" target="_blank" rel="noopener noreferrer">2024</a> e <a href="https://www.vunesp.com.br/SEED2503" target="_blank" rel="noopener noreferrer">2025</a>. As questões de Biologia estão no 1º dia de prova, na parte de Ciências da Natureza. Física e Química não foram incluídas. As imagens são recortes dos cadernos oficiais.</section>
<section id="banco" data-src="dados/provas/provao-paulista-biologia.json" data-chave="provao-bio"></section>
</main>'''
pagina('provas-provao-paulista.html', 'Provão Paulista · Biologia | Provas Oficiais | Bioguará', 'Questões oficiais de Biologia do Provão Paulista Seriado 2023–2025 da 1ª, 2ª e 3ª séries, com gabarito oficial e links para as aulas do Bioguará.', main_pp)
print('ok', len(enem), cont)
