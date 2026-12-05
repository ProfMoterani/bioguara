"""Junta as respostas das questões em dados/respostas.json.

Cada arquivo em _ferramentas/respostas/ tem o nome da página (ex.: bimestre-1-6-ciencias.json)
e o formato {"aula-01": ["resposta 1", "resposta 2", "resposta 3", "resposta 4"], ...}.
As respostas não aparecem nas páginas: só os flashcards as mostram, ao virar o cartão.

Rode depois de gerar o índice das aulas:
    python _ferramentas/gerar_indice_aulas.py
    python _ferramentas/gerar_respostas.py
"""
import glob, json, os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def main():
    aulas = {a['url']: a for a in json.load(open(os.path.join(RAIZ, 'dados', 'aulas.json'), encoding='utf-8'))}
    saida, avisos = {}, []
    for caminho in sorted(glob.glob(os.path.join(RAIZ, '_ferramentas', 'respostas', '*.json'))):
        pagina = os.path.basename(caminho)[:-5] + '.html'
        dados = json.load(open(caminho, encoding='utf-8'))
        for aid, lista in dados.items():
            url = f'{pagina}#{aid}'
            if url not in aulas:
                avisos.append(f'{url}: aula não encontrada'); continue
            n = len(aulas[url]['questoes'])
            if len(lista) != n:
                avisos.append(f'{url}: {len(lista)} respostas para {n} questões')
            saida[url] = lista
    destino = os.path.join(RAIZ, 'dados', 'respostas.json')
    json.dump(saida, open(destino, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    faltam = [u for u in aulas if u not in saida]
    print(f'{len(saida)} aulas com respostas; {len(faltam)} ainda sem respostas')
    for a in avisos: print('AVISO', a)

if __name__ == '__main__':
    main()
