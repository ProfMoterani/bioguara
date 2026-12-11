"""Coloca o vídeo de cada aula numa aba própria, "Vídeo Aula", depois de "Questões".
Aceita o vídeo em qualquer lugar do cartão da aula (aba Questões, topo do Resumo).
Pode rodar mais de uma vez."""
import re, glob, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
# bloco antigo do vídeo, com comentários e título que o acompanham
BLOCO = re.compile(
    r'(?:<div class="aula-video" id="aula-\d+-video">\s*)?'
    r'(?:<h3>🎥 Vídeo da aula</h3>\s*)?'
    r'(?:<!-- =+\s*VÍDEO DA AULA.*?-->\s*)?'
    r'(<div class="video-(?:container|placeholder)"[^>]*>.*?</div>)'
    r'(\s*<!-- Quando o vídeo estiver pronto.*?-->)?'
    r'(?:\s*<!-- FIM DO ESPAÇO DE VÍDEO[^>]*-->)?'
    r'(?:\s*</div>(?=\s*<h3>Resumo</h3>))?', re.S)
total = 0
def card(m):
    global total
    c, nn = m.group(0), m.group(1)
    if f'href="#{nn}-video"' in c: return c
    b = BLOCO.search(c)
    if not b or 'lesson-tabs' not in c: return c
    video = b.group(1)
    if 'video-placeholder' in video:
        video = '<div class="video-placeholder"><p>Vídeo desta aula em breve.</p></div>'
    c = c[:b.start()] + c[b.end():]
    c = re.sub(r'(<div class="lesson-section" id="%s-resumo">)\s*\n' % nn, r'\1\n', c)
    c = re.sub(r'</ol>\s*\n\s*</div>', '</ol>\n</div>', c)
    painel = (f'<div class="lesson-section video-section" id="{nn}-video">\n'
              f'<h3>🎥 Vídeo da Aula {nn[5:]}</h3>\n{video}{b.group(2) or ""}\n</div>\n')
    c = re.sub(r'(<a class="tab" href="#%s-questoes">Questões</a>)' % nn,
               r'\1\n<a class="tab" href="#%s-video">Vídeo Aula</a>' % nn, c)
    c = c[:c.rfind('</section>')].rstrip('\n') + '\n' + painel + '</section>'
    total += 1
    return c
for f in sorted(glob.glob('*.html')):
    s = open(f, encoding='utf-8').read()
    n = re.sub(r'<section class="lesson-card" id="(aula-\d+)".*?</section>', card, s, flags=re.S)
    if n != s: open(f, 'w', encoding='utf-8').write(n)
print('abas de vídeo criadas:', total)
