"""Gera dados/aulas.json a partir das páginas bimestre-*.html.

Rode na pasta do site sempre que criar ou mudar aulas:
    python _ferramentas/gerar_indice_aulas.py
O índice alimenta a busca do site e as ferramentas (flashcards,
revisão espaçada, organizador e simulador).
"""
import glob, html, json, os, re

TURMAS = {
    '6': ('6º Ano', 'Ciências'), '7': ('7º Ano', 'Ciências'), '8': ('8º Ano', 'Ciências'), '9': ('9º Ano', 'Ciências'),
    '1': ('1ª Série EM', None), '2': ('2ª Série EM', None), '3': ('3ª Série EM', None),
}
DISC = {'ciencias': 'Ciências', 'biologia': 'Biologia', 'educacao-financeira': 'Educação Financeira',
        'lideranca-oratoria': 'Liderança e Oratória'}

def texto(fragmento):
    t = re.sub(r'<[^>]+>', ' ', fragmento)
    return re.sub(r'\s+', ' ', html.unescape(t)).strip()

def main():
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    aulas = []
    for caminho in sorted(glob.glob(os.path.join(raiz, 'bimestre-[1-4]-*.html'))):
        pagina = os.path.basename(caminho)
        m = re.match(r'bimestre-(\d)-(\d)-([a-z-]+)\.html$', pagina)
        if not m:
            continue
        bim, serie, disc = m.groups()
        turma = TURMAS.get(serie, (serie, None))[0]
        disciplina = DISC.get(disc, disc)
        s = open(caminho, encoding='utf-8').read()
        for card in re.finditer(r'<section class="lesson-card" id="(aula-\d+)"(.*?)</section>', s, re.S):
            aid, corpo = card.groups()
            h2 = re.search(r'<h2[^>]*>(.*?)</h2>', corpo, re.S)
            titulo = texto(h2.group(1)) if h2 else aid
            tema = re.sub(r'^Aula\s*\d+\s*[-–—:]\s*', '', titulo)
            pontos = []
            pp = re.search(r'Pontos principais</h3>\s*<ul[^>]*>(.*?)</ul>', corpo, re.S)
            if pp:
                pontos = [texto(li) for li in re.findall(r'<li[^>]*>(.*?)</li>', pp.group(1), re.S)]
            questoes = []
            qq = re.search(r'<ol class="questions">(.*?)</ol>', corpo, re.S)
            if qq:
                questoes = [texto(li) for li in re.findall(r'<li[^>]*>(.*?)</li>', qq.group(1), re.S)]
            # todo o conteúdo da aba Resumo (pode ter subtítulos <h3>)
            resumo_bloco = re.search(r'id="' + aid + r'-resumo"[^>]*>(.*?)(?=<div class="lesson-section|$)', corpo, re.S)
            resumo = texto(resumo_bloco.group(1)) if resumo_bloco else ''
            resumo = re.sub(r'^Resumo\s*', '', resumo)
            aulas.append({
                'turma': turma, 'disciplina': disciplina, 'bimestre': int(bim),
                'aula': int(aid.split('-')[1]), 'tema': tema,
                'url': f'{pagina}#{aid}', 'pontos': pontos, 'questoes': questoes,
                'resumo': resumo[:240],
            })
    destino = os.path.join(raiz, 'dados', 'aulas.json')
    with open(destino, 'w', encoding='utf-8') as f:
        json.dump(aulas, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{len(aulas)} aulas em {destino} ({os.path.getsize(destino)//1024} KB)')

if __name__ == '__main__':
    main()
