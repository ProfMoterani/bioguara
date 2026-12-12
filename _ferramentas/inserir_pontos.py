"""Coloca a lista "Pontos principais" no fim do resumo de cada aula.
Uso: python3 _ferramentas/inserir_pontos.py _ferramentas/pontos/arquivo.json
Pula as aulas que já têm "Pontos principais"."""
import json, re, sys, html, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
dados = json.load(open(sys.argv[1], encoding='utf-8'))
total = 0
for pagina, aulas in dados.items():
    s = open(pagina, encoding='utf-8').read()
    for aula, pontos in aulas.items():
        m = re.search(rf'<section class="lesson-card" id="{aula}".*?</section>', s, re.S)
        card = m.group(0)
        if 'Pontos principais' in card: continue
        ini = card.index(f'id="{aula}-resumo"')
        prox = card.index('<div class="lesson-section', ini)
        fecha = card.rindex('</div>', ini, prox)
        lis = ''.join(f'<li>{html.escape(p, quote=False)}</li>' for p in pontos)
        bloco = f'<h3>Pontos principais</h3><ul>\n{lis}\n</ul>'
        novo = card[:fecha].rstrip() + '\n' + bloco + '\n' + card[fecha:]
        s = s.replace(card, novo); total += 1
    open(pagina, 'w', encoding='utf-8').write(s)
print('aulas com pontos novos:', total)
