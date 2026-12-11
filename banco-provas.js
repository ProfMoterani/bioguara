/* Bioguará — banco de questões (oficiais do ENEM e do Provão Paulista; treino autoral SARESP/SAEB).
   Lê um JSON de dados/provas/ e monta filtros, paginação e correção.
   Uso: <section id="banco" data-src="dados/provas/x.json" data-chave="enem"></section> */
// Exercícios autorais (fora do banco): botão .check com data-answer
document.querySelectorAll('.check[data-answer]').forEach(b => b.addEventListener('click', () => {
  const f = b.closest('form'), v = f.querySelector('input:checked'), p = f.querySelector('.feedback');
  if (!v) { p.textContent = 'Selecione uma alternativa antes de conferir.'; return; }
  const ok = Number(v.value) === Number(b.dataset.answer);
  p.textContent = ok ? '✓ Correto! Abra a resolução para compreender o raciocínio.' : 'Resposta incorreta. Leia a resolução e acesse a aula indicada para revisar.';
  p.style.color = ok ? '#116247' : '#a32929';
}));
(function () {
  const raiz = document.getElementById('banco');
  if (!raiz) return;
  const POR_PAGINA = 10;
  const LETRAS = 'ABCDE';
  const chaveLS = 'bioguara-banco-' + (raiz.dataset.chave || 'geral');
  const params = new URLSearchParams(location.search);
  let todas = [], filtradas = [], pagina = 0;
  let progresso = {};
  try { progresso = JSON.parse(localStorage.getItem(chaveLS) || '{}'); } catch (e) { progresso = {}; }
  const salvar = () => { try { localStorage.setItem(chaveLS, JSON.stringify(progresso)); } catch (e) {} };

  const el = (tag, attrs = {}, html = '') => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v);
    }
    if (html) n.innerHTML = html;
    return n;
  };

  // ---------- estrutura ----------
  const filtros = el('div', { class: 'banco-filtros', role: 'group', 'aria-label': 'Filtrar questões' });
  const resumo = el('p', { class: 'banco-resumo', 'aria-live': 'polite' });
  const lista = el('div', { class: 'banco-lista' });
  const nav = el('nav', { class: 'banco-paginas', 'aria-label': 'Páginas de questões' });
  raiz.append(filtros, resumo, lista, nav);

  function select(nome, rotulo, opcoes, valor) {
    const w = el('label', { class: 'banco-campo' });
    w.append(el('span', { text: rotulo }));
    const s = el('select', { name: nome });
    opcoes.forEach(([v, t]) => { const o = el('option', { value: v, text: t }); if (String(v) === String(valor)) o.selected = true; s.append(o); });
    s.addEventListener('change', () => { pagina = 0; aplicar(true); });
    w.append(s); filtros.append(w);
    return s;
  }

  let fSerie, fAno, fTema, fSituacao;

  function montarFiltros() {
    const series = [...new Set(todas.map(q => q.serie).filter(Boolean))].sort();
    if (series.length > 1) {
      const pedida = params.get('serie');
      const suf = raiz.dataset.serieSufixo || 'ª série';
      fSerie = select('serie', raiz.dataset.serieRotulo || 'Série', series.map(s => [s, s + suf]), series.includes(pedida) ? pedida : series[0]);
    }
    const anos = [...new Set(todas.map(q => q.ano).filter(Boolean))].sort((a, b) => b - a);
    if (anos.length) fAno = select('ano', 'Ano da prova', [['', 'Todos os anos'], ...anos.map(a => [a, a])], params.get('ano') || '');
    const temas = [...new Set(todas.map(q => q.tema))].sort((a, b) => a.localeCompare(b, 'pt'));
    const rotTema = raiz.dataset.temaRotulo || 'Tema';
    fTema = select('tema', rotTema, [['', 'Todos' + (rotTema === 'Tema' ? ' os temas' : '')], ...temas.map(t => [t, t])], params.get('tema') || '');
    fSituacao = select('situacao', 'Mostrar', [['', 'Todas'], ['nao', 'Ainda não respondidas'], ['erro', 'Que errei']], '');
    const sortear = el('button', { type: 'button', class: 'banco-btn-sec', text: '🎲 Ordem aleatória' });
    sortear.addEventListener('click', () => {
      for (let i = filtradas.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [filtradas[i], filtradas[j]] = [filtradas[j], filtradas[i]]; }
      pagina = 0; render(true);
    });
    filtros.append(sortear);
  }

  function aplicar(rolar) {
    filtradas = todas.filter(q =>
      (!fSerie || q.serie === fSerie.value) &&
      (!fAno || !fAno.value || String(q.ano) === fAno.value) &&
      (!fTema.value || q.tema === fTema.value) &&
      (!fSituacao.value || (fSituacao.value === 'nao' ? !(q.id in progresso) : progresso[q.id] === 0)));
    render(rolar);
  }

  function placar() {
    const base = fSerie ? todas.filter(q => q.serie === fSerie.value) : todas;
    const resp = base.filter(q => q.id in progresso);
    const ok = resp.filter(q => progresso[q.id] === 1).length;
    return resp.length ? ` · Você já respondeu ${resp.length} e acertou ${ok} (${Math.round(100 * ok / resp.length)}%).` : '';
  }

  function render(rolar) {
    lista.innerHTML = '';
    const total = filtradas.length;
    const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
    if (pagina >= paginas) pagina = paginas - 1;
    resumo.textContent = total ? `${total} ${total === 1 ? 'questão' : 'questões'} encontradas${placar()}` : 'Nenhuma questão com esses filtros.';
    filtradas.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA).forEach((q, i) => lista.append(cartao(q, pagina * POR_PAGINA + i + 1)));
    nav.innerHTML = '';
    if (paginas > 1) {
      const btn = (t, p, atual) => {
        const b = el('button', { type: 'button', text: t });
        if (atual) { b.setAttribute('aria-current', 'page'); b.disabled = true; }
        b.addEventListener('click', () => { pagina = p; render(true); });
        return b;
      };
      if (pagina > 0) nav.append(btn('← Anterior', pagina - 1));
      for (let p = 0; p < paginas; p++) {
        if (p === 0 || p === paginas - 1 || Math.abs(p - pagina) <= 2) nav.append(btn(String(p + 1), p, p === pagina));
        else if (Math.abs(p - pagina) === 3) nav.append(el('span', { text: '…' }));
      }
      if (pagina < paginas - 1) nav.append(btn('Próxima →', pagina + 1));
    }
    if (rolar) raiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function cartao(q, ordem) {
    const art = el('article', { class: 'exercise banco-q', id: q.id });
    const oficial = q.oficial !== false;
    const titulo = oficial ? `${q.prova} ${q.ano} · Questão ${q.numero}` : `${q.caderno} · Questão ${q.numero}`;
    art.append(el('div', { class: 'eyebrow', text: oficial ? `QUESTÃO OFICIAL • ${q.caderno || ''}` : `QUESTÃO AUTORAL • ${q.prova}` }));
    const h = el('h3'); h.append(el('span', { class: 'banco-num', text: `#${ordem}` }), document.createTextNode(' ' + titulo));
    art.append(h);
    art.append(el('p', { class: 'banco-tags' }, `<span>${q.tema}</span>${q.assunto ? `<span class="leve">${q.assunto}</span>` : ''}`));

    if (q.imagens) {
      q.imagens.forEach(im => {
        const fig = el('figure', { class: 'banco-fig' });
        fig.append(el('img', { src: im.src, width: im.w, height: im.h, loading: 'lazy', alt: `Questão ${q.numero} do ${q.prova} ${q.ano} (${q.serie}ª série), reproduzida do caderno oficial` }));
        art.append(fig);
      });
    }
    if (q.enunciado) art.append(el('div', { class: 'banco-texto' }, q.enunciado));
    if (q.comando) art.append(el('p', { class: 'banco-comando' }, `<strong>${q.comando}</strong>`));

    const form = el('form', { class: 'answers' });
    form.addEventListener('submit', e => e.preventDefault());
    q.alternativas.forEach((alt, i) => {
      const lab = el('label');
      const inp = el('input', { type: 'radio', name: q.id, value: i });
      lab.append(inp, el('span', {}, `<b>${LETRAS[i]})</b> ${q.imagens ? '<span class="sr-only">' : ''}${alt}${q.imagens ? '</span>' : ''}`));
      form.append(lab);
    });
    if (q.imagens) form.classList.add('letras');
    const bt = el('button', { type: 'button', class: 'check', text: 'Conferir resposta' });
    const fb = el('p', { class: 'feedback', 'aria-live': 'polite' });
    const pos = el('div', { class: 'banco-pos', hidden: '' });
    form.append(bt, fb);
    art.append(form, pos);

    const mostrar = (escolhida) => {
      const ok = escolhida === q.gabarito;
      fb.textContent = ok ? '✓ Correto!' : `✗ Não foi dessa vez. Você marcou ${LETRAS[escolhida]}.`;
      fb.style.color = ok ? '#116247' : '#a32929';
      form.querySelectorAll('label').forEach((l, i) => { l.classList.toggle('certa', i === q.gabarito); l.classList.toggle('errada', i === escolhida && !ok); });
      pos.hidden = false;
      pos.innerHTML = `<p><strong>Gabarito${oficial ? ' oficial' : ''}: ${LETRAS[q.gabarito]}.</strong>${q.explicacao ? ' ' + q.explicacao : ''}</p>` +
        (q.aula ? `<div class="lesson"><strong>📖 Revise este conteúdo no Bioguará</strong><a href="${q.aula.url}">${q.aula.titulo} →</a></div>` : '');
    };
    bt.addEventListener('click', () => {
      const v = form.querySelector('input:checked');
      if (!v) { fb.textContent = 'Selecione uma alternativa antes de conferir.'; fb.style.color = '#7a5600'; return; }
      const escolhida = Number(v.value);
      progresso[q.id] = escolhida === q.gabarito ? 1 : 0; salvar();
      mostrar(escolhida);
      resumo.textContent = `${filtradas.length} questões encontradas${placar()}`;
    });
    return art;
  }

  resumo.textContent = 'Carregando questões…';
  fetch(raiz.dataset.src).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
    todas = d;
    montarFiltros();
    const alvo = location.hash.slice(1);
    aplicar(false);
    if (alvo) {
      const idx = filtradas.findIndex(q => q.id === alvo);
      if (idx >= 0) { pagina = Math.floor(idx / POR_PAGINA); render(false); document.getElementById(alvo)?.scrollIntoView(); }
    }
  }).catch(() => { resumo.textContent = 'Não foi possível carregar as questões. Atualize a página.'; });
})();
