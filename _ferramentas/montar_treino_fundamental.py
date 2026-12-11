"""Monta dados/provas/treino-fundamental.json a partir de _ferramentas/treino_fundamental/<N>ano.py.
Questões AUTORAIS no formato SARESP/SAEB (4 alternativas), ligadas às aulas do 6º ao 9º ano."""
import json, os, re, html, importlib.util
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AULAS = {a['url']: a for a in json.load(open(f'{RAIZ}/dados/aulas.json'))}
def esc(t):
    return html.escape(t, quote=False)
saida = []
for ano in ('6', '7', '8', '9'):
    spec = importlib.util.spec_from_file_location(f't{ano}', f'{RAIZ}/_ferramentas/treino_fundamental/{ano}ano.py')
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    for n, (bim, aula, enun, cmd, alts, gab, expl) in enumerate(sorted(m.Q, key=lambda q: (q[0], q[1])), 1):
        assert len(alts) == 4 and 0 <= gab < 4, (ano, n)
        # equilibra a letra correta (A–D) sem mexer em alternativas numéricas, que ficam em ordem crescente
        if not all(re.match(r'^[\d.,]+ ?(%|km|kWh|g|h)', x) for x in alts):
            alvo = (int(ano) * 7 + bim * 3 + n) % 4
            certa = alts[gab]
            resto = [x for i, x in enumerate(alts) if i != gab]
            alts = resto[:alvo] + [certa] + resto[alvo:]
            gab = alvo
        url = f'bimestre-{bim}-{ano}-ciencias.html#aula-{aula:02d}'
        a = AULAS[url]  # falha se a aula não existir
        saida.append({'id': f'treino-{ano}-{bim}-{n:02d}', 'prova': 'Treino SARESP/SAEB', 'oficial': False, 'serie': ano,
                      'numero': n, 'caderno': f'{ano}º ano · {bim}º bimestre', 'tema': f'{bim}º bimestre',
                      'assunto': a['tema'], 'enunciado': f'<p>{esc(enun)}</p>', 'comando': esc(cmd),
                      'alternativas': [esc(x) for x in alts], 'gabarito': gab, 'explicacao': esc(expl),
                      'aula': {'url': url, 'titulo': f"{a['turma']} · {bim}º bim. · Aula {aula:02d} — {a['tema']}"}})
json.dump(saida, open(f'{RAIZ}/dados/provas/treino-fundamental.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(len(saida), Counter(q['serie'] for q in saida), Counter(q['gabarito'] for q in saida))
