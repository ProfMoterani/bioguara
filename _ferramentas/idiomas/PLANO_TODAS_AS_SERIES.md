# Versões em inglês e russo — todas as séries

Pedido do professor (12/12/2026): todas as séries do fundamental e do médio, organizadas pela estrutura dos programas nacionais de cada país; incluir Física e Química (que depois também entrarão em português).

## Estrutura (já configurada em cursos/en.json e cursos/ru.json)

EN (NGSS):
- Middle School (modelo integrado do NGSS): grade-6 (4 unidades), grade-7 (5), grade-8 (6).
- High School: physical-science (pronto, 4), biology (unidades 1–4 prontas; 5–9 a fazer), chemistry (5), physics (5), earth-space-science (4).

RU (ФРП ООО/СОО, базовый уровень):
- Основная школа: 5 класс (биология, 4 раздела), 6 класс (биология, 3), 7 класс (физика 4, биология 3), 8 класс (физика 2, химия 3, биология 4), 9 класс (pronto).
- Средняя школа: 10 класс (физика 3, химия 2, биология 4), 11 класс (физика 3, химия 2, биология 3), com preparação para o ЕГЭ.

## Fontes em português
- 6º–8º ano: bimestre-N-6/7/8-ciencias.html → base de grade-6/7/8 e de partes de 5–8 класс.
- Biologia 1ª–3ª série: bimestre-N-1/2/3-biologia.html → biology 5–9, earth-space-science, 10–11 класс биология.
- Física e Química do médio: aulas novas.

## Fluxo por unidade
1. Escrever aulas em _ferramentas/idiomas/aulas/<lang>/<arquivo>.json (tema, codigo, resumo, pontos, prova, questoes[4], respostas[4]).
2. Buscar vídeos no navegador (youtube.com, função ytsearch) e conferir com oEmbed + página watch; título original deve estar no idioma.
3. TSV id<TAB>título → scratchpad/setv.py <lang> <json> <pagina.html> <tsv> (grava vídeos e a chave "aulas").
4. python3 _ferramentas/idiomas/montar_idiomas.py, testar, commit, push.

## Andamento
(atualizar a cada unidade publicada)
- 12/12: estrutura publicada; grade-6 completo (4 unidades, 76 aulas).
- 12/12: grade-7 completo (5 unidades, 69 aulas). Próximo: grade-8 (U1 reprodução 24 aulas do 8º 1º bim; U2 nutrição 24 do 2º bim; U3 Terra-Lua/clima 20 do 3º; U4 energia 21 do 4º; U5 hereditariedade/seleção e U6 forças/ondas novas).
- 12/12: grade-8 completo (6 unidades, 101 aulas). Total en: 344 aulas. Próximo: RU 5–8 класс.
- 12/12: 5 класс completo (4 разделов, 25 aulas, vídeos RU verificados).
- 12/12: 6 класс completo (3 разделa, 20 aulas).
- 12/12: 7 класс completo (физика 4 разделa + биология 3; 41 aulas).
- 12/12: 8 класс completo (физика 2, химия 3, биология 4 разделa; 55 aulas). Основная школа RU completa (5–9). Próximo: HS — EN biology U5–9 / RU 10–11 биология; depois química, física, Earth & Space.
- 14/12: Biology (EN) completo: U5–U9 (40 aulas). Vídeos verificados via oEmbed (navegador indisponível). Próximo: RU 10–11 биология.
- 14/12: 10 класс биология completo (4 разделa, 25 aulas). Próximo: 11 класс биология.
- 14/12: 11 класс биология completo (3 разделa, 16 aulas). Biologia HS completa em EN e RU. Próximo: química e física (EN chemistry/physics; RU 10–11 физика/химия), depois EN Earth & Space.
- 14/12: Chemistry (EN) completo (5 unidades, 30 aulas). Próximo: Physics (EN).
- 14/12: Physics (EN) completo (5 unidades, 30 aulas). Próximo: Earth & Space Science (EN), depois RU 10–11 физика/химия.
- 14/12: Earth & Space Science (EN) completo (4 unidades, 24 aulas). Inglês 100% completo. Próximo: RU 10–11 физика e химия.
- 14/12: 10 класс completo (физика 16 + химия 12 aulas). Próximo: 11 класс физика e химия.
- 14/12: 11 класс completo (физика 14 + химия 9 aulas). TODAS as séries EN (468 aulas) e RU (347 aulas) completas. Varredura final: 127 páginas sem problemas.
