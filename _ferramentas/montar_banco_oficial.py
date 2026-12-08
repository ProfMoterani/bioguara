"""Monta dados/provas/*.json e copia imagens a partir das fontes clonadas.
Uso: python3 montar_banco_oficial.py <pasta_src>
  <pasta_src>/enem-api  (github.com/yunger7/enem-api)
  <pasta_src>/enem_cn.json, bio_keys.json (questões de Biologia revisadas à mão)
  <pasta_src>/pp_bio.json + simulado-provao-paulista/img (recortes dos cadernos VUNESP)
"""
import json, re, os, sys, html, unicodedata
from PIL import Image
SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(f'{ROOT}/dados/provas', exist_ok=True)

def norm(s):
    return unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode()

TEMAS = [  # (tema, palavras-chave)
 ('Genética e biotecnologia', 'gene genet dna rna cromoss alelo heredograma hereditar mutac transgen clon pcr biotecnolog sindrome mendel genoma codon nucleot cariotip sangu abo rh paternidade terapia genica crispr'),
 ('Citologia e bioquímica', 'celula membrana organela mitocond cloroplast ribossom lisossom golgi enzima proteina atp metabol fotossint respiracao celular fermenta glicose lipid carboidrat vitamina mitose meiose ciclo celular osmose nucleo'),
 ('Fisiologia humana e saúde', 'sangue coracao circula rim urina digest intestin pulmao respirat hormon insulina diabet nervos musculo imun vacina anticorp soro antigen hemacia leucocit plaqueta gravidez contracep pilula reproduc menstrua obesid nutri alimenta cancer tumor visao retina'),
 ('Doenças e parasitologia', 'virus bacteri protozoar verme parasit doenca infec dengue malaria chagas aids hiv hpv esquistoss leishman febre gripe rubeola variola ebola covid saneamento epidem zika raiva vetor'),
 ('Ecologia e meio ambiente', 'ecossistem cadeia alimentar teia trofic popula comunidade bioma cerrado mata atlantica amazon manguez caatinga floresta desmat fragment especie exotic invasor extinc biodivers sucess eutrofiz polui agrotox pesticid ciclo do carbono ciclo do nitrogen nitrogen fosforo aquecimento efeito estufa bioacumul biorremed controle biologic polinizac predad mutualis parasitism competic nicho habitat'),
 ('Evolução e classificação', 'evoluc darwin lamarck selecao natural adapta especiac fossil filogen clado ancestral homolog analog convergen origem da vida classifica reino dominio'),
 ('Botânica e zoologia', 'planta vegetal angiosperm gimnosperm briofit pteridof semente flor fruto raiz caule folha xilema floema seiva estomat polen inseto anfibi reptil ave mamifer peixe artropod aracnid molusc crustace')]

def tema_de(txt):
    t = norm(txt); best = None; bs = 0
    for nome, kws in TEMAS:
        s = sum(t.count(k) for k in kws.split())
        if s > bs: best, bs = nome, s
    return best or 'Ecologia e meio ambiente'

# índice de aulas para sugerir revisão
AULAS = json.load(open(f'{ROOT}/dados/aulas.json'))
STOP = set('a o e de da do das dos em no na nos nas um uma para por com que se ao aos as os sua seu como mais ou entre sobre sao ser pela pelo pelas pelos quando qual quais essa esse isso este esta'.split())
def toks(s):
    return [w for w in re.findall(r'[a-z]{4,}', norm(s)) if w not in STOP]
def raiz(w): return w[:6]
import math, collections
def indice(filtro):
    docs = [a for a in AULAS if filtro(a)]
    df = collections.Counter()
    vecs = []
    for a in docs:
        bag = collections.Counter(raiz(w) for w in toks(a['tema'] + ' ' + a['tema'] + ' ' + ' '.join(a.get('pontos', []))))
        vecs.append(bag); df.update(bag.keys())
    return docs, vecs, df
def melhor_aula(txt, idx, minimo=6.0):
    docs, vecs, df = idx; n = len(docs)
    q = collections.Counter(raiz(w) for w in toks(txt))
    best, bs = None, 0
    for a, v in zip(docs, vecs):
        s = sum(min(q[w], 2) * math.log(n / df[w]) for w in q if w in v)
        if s > bs: best, bs = a, s
    if bs < minimo: return None
    return {'url': best['url'], 'titulo': f"{best['turma']} · {best['bimestre']}º bim. · Aula {best['aula']:02d} — {best['tema']}", 'serie': best['turma'][0]}
IDX_EM = indice(lambda a: a['disciplina'] == 'Biologia')
REGRAS = json.load(open(f'{ROOT}/_ferramentas/regras_aulas_provas.json'))
POR_URL = {a['url']: a for a in AULAS}
def aula_por_regra(txt, tema, foco='', chave=''):
    url = REGRAS.get('fixas', {}).get(chave)
    for alvo in (() if url else (foco, txt)):
        t = norm(re.sub(r'<[^>]+>', ' ', alvo))
        url = next((u for pad, u in REGRAS['regras'] if t.strip() and re.search(pad, t)), None)
        if url: break
    url = url or REGRAS['padrao_por_tema'][tema]
    a = POR_URL[url]
    return {'url': url, 'titulo': f"{a['turma']} · {a['bimestre']}º bim. · Aula {a['aula']:02d} — {a['tema']}", 'serie': a['turma'][0]}
CODIGOS = {'GEN': 'Genética e biotecnologia', 'CIT': 'Citologia e bioquímica', 'FIS': 'Fisiologia humana e saúde', 'DOE': 'Doenças e parasitologia', 'ECO': 'Ecologia e meio ambiente', 'EVO': 'Evolução e classificação', 'BOZ': 'Botânica e zoologia'}
TEMA_MANUAL = {l.split()[0]: CODIGOS[l.split()[1]] for l in open(f'{SRC}/enem_temas.txt') if l.strip()}

def md_inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<![\w*])_(.+?)_(?!\w)', r'<em>\1</em>', s)
    s = re.sub(r'\\([\[\]\-\*_().])', r'\1', s)
    return s

def webp(src, dst, maxw=900):
    im = Image.open(src)
    if im.mode in ('P', 'LA', 'RGBA'):
        bg = Image.new('RGB', im.size, 'white'); im = im.convert('RGBA'); bg.paste(im, mask=im.split()[3]); im = bg
    else: im = im.convert('RGB')
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(dst, 'WEBP', quality=80); return im.size

# ---------------- ENEM ----------------
enem = {f"{q['year']}-{q['index']}": q for q in json.load(open(f'{SRC}/enem_cn.json'))}
keys = json.load(open(f'{SRC}/bio_keys.json'))
os.makedirs(f'{ROOT}/assets/provas/enem', exist_ok=True)
saida = []
for k in sorted(keys, key=lambda k: (int(k.split('-')[0]), int(k.split('-')[1]))):
    q = enem[k]; ano = q['year']; num = q['index']; nimg = [0]
    def img(url):
        nimg[0] += 1
        nome = f'{ano}-{num:03d}-{nimg[0]}.webp'
        w, h = webp(os.path.join(SRC, q['_dir'], url.split('/')[-1]), f'{ROOT}/assets/provas/enem/{nome}')
        return f'<img src="assets/provas/enem/{nome}" width="{w}" height="{h}" loading="lazy" alt="Figura da questão {num} do ENEM {ano}">'
    partes = []
    for bloco in re.split(r'\n\s*\n', (q['context'] or '').strip()):
        bloco = bloco.strip()
        if not bloco: continue
        pedacos = re.split(r'(!\[\]\([^)]*\))', bloco)
        h = ''.join(img(re.match(r'!\[\]\(([^)]*)\)', p).group(1)) if p.startswith('![](') else md_inline(p).replace('\n', '<br>') for p in pedacos)
        partes.append(f'<p>{h}</p>')
    alts = []
    for a in q['alternatives']:
        h = md_inline(a['text'] or '')
        if a.get('file'): h += img(a['file'])
        alts.append(h)
    gab = 'ABCDE'.index(q['correctAlternative'])
    texto = (q['context'] or '') + ' ' + (q['alternativesIntroduction'] or '') + ' ' + ' '.join(a['text'] or '' for a in q['alternatives'])
    tema = TEMA_MANUAL[k]
    aula = aula_por_regra(texto, tema, (q['alternativesIntroduction'] or '') + ' ' + (q['alternatives'][gab]['text'] or ''), f'enem-{ano}-{num}')
    saida.append({'id': f'enem-{ano}-{num}', 'prova': 'ENEM', 'ano': ano, 'numero': num,
                  'caderno': 'Ciências da Natureza · 1ª aplicação' + (' · Caderno 1/2' if ano < 2017 else ''),
                  'tema': tema, 'enunciado': ''.join(partes),
                  'comando': md_inline(q['alternativesIntroduction'] or ''), 'alternativas': alts, 'gabarito': gab,
                  'aula': aula})
json.dump(saida, open(f'{ROOT}/dados/provas/enem-biologia.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('ENEM', len(saida), sum(1 for x in saida if x['aula']))

# ---------------- PROVÃO PAULISTA ----------------
def tema_pp(a):
    t = norm(a)
    for pad, nome in [('botanica', 'Botânica e zoologia'), ('evoluc|origem da vida|classificac|metodo cientifico', 'Evolução e classificação'), ('parasit|doenca|virose|chagas|malaria|saneamento|raiva', 'Doenças e parasitologia'),
                      ('genet|ácidos nucleicos|acidos nucleicos|transcri|biotecnolog|mutac|genotip|ogm|\\babo\\b', 'Genética e biotecnologia'),
                      ('citolog|metabolismo|enzima|divisao celular|fotossintese|respiracao celular', 'Citologia e bioquímica'),
                      ('fisiolog|sistema|imunolog|nutric|contracept|integracao', 'Fisiologia humana e saúde'),
                      ('evoluc|origem da vida|classificac|metodo cientifico', 'Evolução e classificação'),
                      ('botanica', 'Botânica e zoologia')]:
        if re.search(pad, t): return nome
    return 'Ecologia e meio ambiente'
pp = json.load(open(f'{SRC}/pp_bio.json'))
os.makedirs(f'{ROOT}/assets/provas/provao', exist_ok=True)
saida = []
for x in pp:
    pid = x['id']
    serie = 1 if pid.startswith('s1-') else 2 if pid.startswith('s2-') else 3
    ano = int(re.search(r'(20\d\d)d', pid).group(1))
    imgs = []
    for i, im in enumerate(x['imgs'], 1):
        nome = f'{serie}a-serie-{ano}-q{x["n"]}' + (f'-{i}' if len(x['imgs']) > 1 else '') + '.webp'
        w, h = webp(f'{SRC}/simulado-provao-paulista/{im["src"]}', f'{ROOT}/assets/provas/provao/{nome}', 900)
        imgs.append({'src': f'assets/provas/provao/{nome}', 'w': w, 'h': h})
    alt_txt = ' '.join(x['alt'].values())
    tema = tema_pp(x['assunto'])
    aula = aula_por_regra(x['titulo'] + ' ' + alt_txt, tema, x['assunto'], f"pp-{serie}-{ano}-{x['n']}")
    saida.append({'id': f'pp-{serie}-{ano}-{x["n"]}', 'prova': 'Provão Paulista', 'serie': str(serie), 'ano': ano, 'numero': x['n'],
                  'caderno': f'{serie}ª série · Prova do 1º dia', 'tema': tema, 'assunto': x['assunto'], 'imagens': imgs,
                  'alternativas': [md_inline(v) for v in x['alt'].values()], 'gabarito': 'ABCDE'.index(x['gab']), 'aula': aula})
saida.sort(key=lambda q: (q['serie'], -q['ano'], q['numero']))
json.dump(saida, open(f'{ROOT}/dados/provas/provao-paulista-biologia.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('PP', len(saida), sum(1 for x in saida if x['aula']))
