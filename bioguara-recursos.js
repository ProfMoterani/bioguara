if(!window.T){window.T=function(s,v){if(v)Object.keys(v).forEach(function(k){s=s.split('{'+k+'}').join(v[k]);});return s;};}
/* =========================================================
   RECURSOS BIOGUARÁ
   - Busca em todas as aulas do site (usa dados/aulas.json)
   - Botões em cada aula: agendar revisão, organizador, flashcards
   - Funções comuns às ferramentas (window.Bioguara)
   Para atualizar o índice depois de criar aulas, rode
   _ferramentas/gerar_indice_aulas.py
   ========================================================= */
(function(){
  'use strict';

  var KEYS = {
    revisoes: 'bioguaraRevisoes',
    organizador: 'bioguaraOrganizador',
    flashcards: 'bioguaraFlashcards'
  };
  /* cada idioma guarda os próprios dados (ex.: bioguaraRevisoes_en) */
  var LANG = window.BG_LANG || 'pt';
  if (LANG !== 'pt') Object.keys(KEYS).forEach(function(k){ KEYS[k] += '_' + LANG; });

  function load(key, fallback){
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch(e){ return fallback; }
  }
  function save(key, value){
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch(e){ return false; }
  }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function norm(s){
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function hoje(){
    var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0,10);
  }
  function somaDias(base, dias){
    var d = new Date(base + 'T12:00:00'); d.setDate(d.getDate() + dias);
    return d.toISOString().slice(0,10);
  }

  var indice = null, carregando = null;
  function carregarIndice(){
    if (indice) return Promise.resolve(indice);
    if (carregando) return carregando;
    carregando = fetch('dados/aulas.json', {cache: 'no-cache'})
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(d){ indice = d; return d; })
      .catch(function(){ carregando = null; return []; });
    return carregando;
  }
  function grupoAula(a, longo){ return a.grupo || (a.bimestre + (longo ? 'º bimestre' : 'º bim')); }
  function nomeAula(a){
    return a.turma + ' · ' + a.disciplina + ' · ' + grupoAula(a) + ' · ' + T('Aula') + ' ' +
      String(a.aula).padStart(2,'0') + ' – ' + a.tema;
  }

  function toast(msg, link){
    var t = document.createElement('div');
    t.className = 'bg-toast'; t.setAttribute('role','status');
    var span = document.createElement('span'); span.textContent = msg; t.appendChild(span);
    if (link){
      var a = document.createElement('a');
      a.href = link.href; a.className = 'bg-toast-link'; a.textContent = link.label;
      t.appendChild(a);
    }
    document.body.appendChild(t);
    setTimeout(function(){ t.classList.add('show'); }, 10);
    var tempo = link ? 6500 : 3200;
    setTimeout(function(){ t.classList.remove('show'); setTimeout(function(){ t.remove(); }, 300); }, tempo);
  }

  /* ---------- ações compartilhadas ---------- */
  function agendarRevisao(nome, data){
    var base = data || hoje();
    var arr = load(KEYS.revisoes, []);
    if (arr.some(function(it){ return it.topic === nome && !it.done; })) return false;
    [[T('Revisão 1'),1],[T('Revisão 2'),3],[T('Revisão 3'),7],[T('Revisão 4'),15],[T('Revisão 5'),30]].forEach(function(p){
      arr.push({topic: nome, label: p[0], date: somaDias(base, p[1]), done: false});
    });
    save(KEYS.revisoes, arr);
    return true;
  }
  function adicionarOrganizador(disciplina, nome, url){
    var arr = load(KEYS.organizador, []);
    if (arr.some(function(it){ return it.lesson === nome; })) return false;
    arr.push({subject: disciplina, lesson: nome, url: url || '', leu:false, copiou:false, questoes:false, revisou:false});
    save(KEYS.organizador, arr);
    return true;
  }
  /* Respostas das questões: ficam em dados/respostas.json (não aparecem nas páginas).
     Formato: {"bimestre-1-6-ciencias.html#aula-01": ["resposta 1", "resposta 2", ...]} */
  var respostas = null, carregandoResp = null;
  function carregarRespostas(){
    if (respostas) return Promise.resolve(respostas);
    if (carregandoResp) return carregandoResp;
    carregandoResp = fetch('dados/respostas.json', {cache: 'no-cache'})
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(d){ respostas = d; return d; })
      .catch(function(){ carregandoResp = null; return {}; });
    return carregandoResp;
  }
  function cardsDaAula(a, resp){
    var lista = (resp || respostas || {})[a.url] || [];
    return (a.questoes || []).map(function(q, i){
      var r = lista[i];
      var verso = r ? r : (a.pontos && a.pontos.length
        ? T('Confira com os pontos principais:') + '\n• ' + a.pontos.join('\n• ')
        : T('Confira a resposta no resumo da aula.'));
      return {f: q, b: verso, origem: nomeAula(a), url: a.url};
    });
  }
  function adicionarFlashcards(cards){
    var arr = load(KEYS.flashcards, []);
    var existentes = {};
    arr.forEach(function(c){ existentes[c.f] = true; });
    var novos = cards.filter(function(c){ return !existentes[c.f]; });
    save(KEYS.flashcards, arr.concat(novos));
    return novos.length;
  }

  window.Bioguara = {
    KEYS: KEYS, grupoAula: grupoAula, load: load, save: save, esc: esc, norm: norm, hoje: hoje, somaDias: somaDias,
    carregarIndice: carregarIndice, carregarRespostas: carregarRespostas, nomeAula: nomeAula, toast: toast,
    agendarRevisao: agendarRevisao, adicionarOrganizador: adicionarOrganizador,
    cardsDaAula: cardsDaAula, adicionarFlashcards: adicionarFlashcards
  };

  /* ---------- busca em todas as aulas ---------- */
  function initBusca(){
    var input = document.getElementById('siteSearch');
    if (!input) return;
    var box = input.closest('.search-box') || input.parentNode;
    var lista = document.createElement('div');
    lista.className = 'bg-search-results'; lista.id = 'bgSearchResults'; lista.hidden = true;
    lista.setAttribute('role','listbox');
    box.appendChild(lista);
    input.setAttribute('aria-controls', lista.id);
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('aria-label', T('Buscar aulas no site'));

    var timer = null;
    function render(termo){
      var t = norm(termo).trim();
      if (t.length < 3){ lista.hidden = true; lista.innerHTML = ''; return; }
      carregarIndice().then(function(aulas){
        var partes = t.split(/\s+/);
        var achadas = [];
        aulas.forEach(function(a){
          var tema = norm(a.tema), resto = norm(a.pontos.join(' ') + ' ' + a.resumo + ' ' + a.turma + ' ' + a.disciplina);
          if (!partes.every(function(p){ return tema.indexOf(p) > -1 || resto.indexOf(p) > -1; })) return;
          var pontos = partes.reduce(function(n, p){ return n + (tema.indexOf(p) > -1 ? 3 : 1); }, 0);
          achadas.push({a: a, p: pontos});
        });
        achadas.sort(function(x, y){ return y.p - x.p; });
        if (!achadas.length){
          lista.innerHTML = '<div class="bg-sr-empty">' + T('Nenhuma aula encontrada para “{t}”.', {t: esc(termo)}) + '</div>';
        } else {
          lista.innerHTML = achadas.slice(0, 8).map(function(r){
            var a = r.a;
            return '<a role="option" href="' + esc(a.url) + '"><strong>' + esc(a.tema) + '</strong><span>' +
              esc(a.turma + ' · ' + a.disciplina + ' · ' + grupoAula(a, true) + ' · ' + T('Aula') + ' ' + String(a.aula).padStart(2,'0')) +
              '</span></a>';
          }).join('') + (achadas.length > 8 ? '<div class="bg-sr-more">' + T('+ {n} aulas. Digite mais palavras para refinar.', {n: achadas.length - 8}) + '</div>' : '');
        }
        lista.hidden = false;
      });
    }
    input.addEventListener('input', function(){
      clearTimeout(timer);
      var v = input.value;
      timer = setTimeout(function(){ render(v); }, 180);
    });
    input.addEventListener('focus', function(){ carregarIndice(); if (input.value.trim().length >= 3) render(input.value); });
    input.addEventListener('keydown', function(e){
      if (e.key === 'Escape'){ lista.hidden = true; input.blur(); }
      if (e.key === 'Enter'){ var first = lista.querySelector('a'); if (first && !lista.hidden){ e.preventDefault(); location.href = first.getAttribute('href'); } }
      if (e.key === 'ArrowDown'){ var f = lista.querySelector('a'); if (f){ e.preventDefault(); f.focus(); } }
    });
    lista.addEventListener('keydown', function(e){
      var links = Array.prototype.slice.call(lista.querySelectorAll('a'));
      var i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && i < links.length - 1){ e.preventDefault(); links[i+1].focus(); }
      if (e.key === 'ArrowUp'){ e.preventDefault(); (i > 0 ? links[i-1] : input).focus(); }
      if (e.key === 'Escape'){ lista.hidden = true; input.focus(); }
    });
    document.addEventListener('click', function(e){ if (!box.contains(e.target)) lista.hidden = true; });
  }


  /* ---------- barra "Minhas ferramentas" nas páginas de aulas ---------- */
  function contar(key){ var a = load(key, []); return Array.isArray(a) ? a.length : 0; }
  function initBarraFerramentas(){
    var primeira = document.querySelector('.lesson-card[id^="aula-"]');
    if (!primeira || document.querySelector('.bg-toolbar')) return;
    var hojeISO = hoje();
    var pend = load(KEYS.revisoes, []).filter(function(it){ return !it.done && it.date <= hojeISO; }).length;
    var bar = document.createElement('nav');
    bar.className = 'bg-toolbar'; bar.setAttribute('aria-label', T('Minhas ferramentas de estudo'));
    bar.innerHTML = '<strong>' + T('🧰 Minhas ferramentas') + '</strong>' +
      '<a href="organizador-resumos.html">' + T('📚 Organizador') + ' <span data-k="org">' + contar(KEYS.organizador) + '</span></a>' +
      '<a href="flashcards-bioguara.html">' + T('🃏 Flashcards') + ' <span data-k="fc">' + contar(KEYS.flashcards) + '</span></a>' +
      '<a href="revisao-espacada.html">' + T('📅 Revisões') + (pend ? ' <span class="due">' + T('{n} hoje', {n: pend}) + '</span>' : '') + '</a>' +
      (LANG === 'pt' ? '<a href="simulador-provas.html">🎯 Simulador</a>' : '');
    var alvo = document.querySelector('.intro-alert');
    if (alvo) alvo.parentNode.insertBefore(bar, alvo.nextSibling); else primeira.parentNode.insertBefore(bar, primeira);
    window.addEventListener('storage', atualizarBarra);
  }
  function atualizarBarra(){
    var o = document.querySelector('.bg-toolbar [data-k="org"]'), f = document.querySelector('.bg-toolbar [data-k="fc"]');
    if (o) o.textContent = contar(KEYS.organizador);
    if (f) f.textContent = contar(KEYS.flashcards);
  }

  /* ---------- botões em cada aula ---------- */
  function initAcoesAula(){
    var cards = document.querySelectorAll('.lesson-card[id^="aula-"]');
    if (!cards.length) return;
    var pagina = location.pathname.split('/').pop() || 'index.html';
    cards.forEach(function(card){
      if (card.querySelector('.bg-lesson-actions')) return;
      var head = card.querySelector('.lesson-head');
      if (!head) return;
      var bar = document.createElement('div');
      bar.className = 'bg-lesson-actions';
      bar.innerHTML =
        '<button type="button" data-acao="revisao">' + T('📅 Agendar revisão') + '</button>' +
        '<button type="button" data-acao="organizador">' + T('📚 Adicionar ao organizador') + '</button>' +
        '<button type="button" data-acao="flashcards">' + T('🃏 Criar flashcards') + '</button>';
      head.parentNode.insertBefore(bar, head.nextSibling);
      bar.addEventListener('click', function(e){
        var btn = e.target.closest('button'); if (!btn) return;
        var url = pagina + '#' + card.id;
        Promise.all([carregarIndice(), carregarRespostas()]).then(function(res){
          var aulas = res[0];
          setTimeout(atualizarBarra, 50);
          var a = aulas.filter(function(x){ return x.url === url; })[0];
          if (!a){ toast(T('Não foi possível ler esta aula agora. Tente de novo em instantes.')); return; }
          var nome = nomeAula(a);
          if (btn.dataset.acao === 'revisao'){
            toast(agendarRevisao(nome) ? T('Revisões agendadas para 1, 3, 7, 15 e 30 dias.') : T('Esta aula já tem revisões agendadas.'), {href:'revisao-espacada.html', label:T('Abrir Revisão Espaçada →')});
          } else if (btn.dataset.acao === 'organizador'){
            toast(adicionarOrganizador(a.disciplina, nome, a.url) ? T('Aula adicionada ao Organizador de Resumos.') : T('Esta aula já está no organizador.'), {href:'organizador-resumos.html', label:T('Abrir Organizador →')});
          } else {
            var n = adicionarFlashcards(cardsDaAula(a));
            toast(n ? T('{n} flashcards criados com as questões da aula.', {n: n}) : T('Os flashcards desta aula já foram criados.'), {href:'flashcards-bioguara.html', label:T('Estudar os flashcards →')});
          }
        });
      });
    });
  }


  /* ---------- Organizador: adicionar um bimestre inteiro ---------- */
  function preencherTurmas(sel, aulas, vazio){
    var turmas = [];
    aulas.forEach(function(a){ var k = a.turma + ' · ' + a.disciplina; if (turmas.indexOf(k) < 0) turmas.push(k); });
    sel.innerHTML = '<option value="">' + vazio + '</option>' + turmas.map(function(t){ return '<option>' + esc(t) + '</option>'; }).join('');
    return turmas;
  }
  function initOrganizadorBimestre(){
    var selT = document.getElementById('orgTurma'), selB = document.getElementById('orgBim'), btn = document.getElementById('orgAddBim');
    if (!selT || !selB || !btn) return;
    carregarIndice().then(function(aulas){
      preencherTurmas(selT, aulas, aulas.length ? T('Escolha a turma') : T('Não foi possível carregar as aulas'));
      function daTurma(){ return aulas.filter(function(a){ return a.turma + ' · ' + a.disciplina === selT.value; }); }
      selT.addEventListener('change', function(){
        var bims = []; daTurma().forEach(function(a){ if (bims.indexOf(a.bimestre) < 0) bims.push(a.bimestre); });
        bims.sort();
        var rot = {}; daTurma().forEach(function(a){ rot[a.bimestre] = grupoAula(a, true); });
        selB.innerHTML = '<option value="">' + T('Escolha o bimestre') + '</option>' + bims.map(function(b){ return '<option value="' + b + '">' + esc(rot[b]) + '</option>'; }).join('');
        selB.disabled = !selT.value; btn.disabled = true;
      });
      selB.addEventListener('change', function(){ btn.disabled = !selB.value; });
      btn.addEventListener('click', function(){
        var n = 0;
        daTurma().filter(function(a){ return String(a.bimestre) === selB.value; }).forEach(function(a){
          if (adicionarOrganizador(a.disciplina, nomeAula(a), a.url)) n++;
        });
        if (window.bgRenderOrganizador) window.bgRenderOrganizador();
        toast(n ? T('{n} aulas adicionadas ao organizador.', {n: n}) : T('Essas aulas já estavam no organizador.'));
      });
    });
  }

  /* ---------- Planejador: matérias da turma ---------- */
  function initPlanejadorTurma(){
    var sel = document.getElementById('planTurma'), campo = document.getElementById('planSubjects');
    if (!sel || !campo) return;
    carregarIndice().then(function(aulas){
      var turmas = {};
      aulas.forEach(function(a){ (turmas[a.turma] = turmas[a.turma] || []).indexOf(a.disciplina) < 0 && turmas[a.turma].push(a.disciplina); });
      sel.innerHTML = '<option value="">' + T('Escolha para preencher as matérias') + '</option>' + Object.keys(turmas).map(function(t){ return '<option>' + esc(t) + '</option>'; }).join('');
      sel.addEventListener('change', function(){
        if (!sel.value) return;
        campo.value = turmas[sel.value].concat([T('Revisão'), T('Questões')]).join(', ');
        var gerar = document.getElementById('generatePlan'); if (gerar) gerar.click();
      });
    });
  }

  /* ---------- Meus dados: exportar e importar ---------- */
  function initMeusDados(){
    var exp = document.getElementById('dataExport'), imp = document.getElementById('dataImport'), file = document.getElementById('dataFile');
    if (!exp || !imp || !file) return;
    exp.addEventListener('click', function(){
      var dados = {};
      for (var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if (/^bioguara/i.test(k) && k !== 'bioguaraProfessorLogado') dados[k] = localStorage.getItem(k);
      }
      var blob = new Blob([JSON.stringify({site: 'Bioguará', data: hoje(), dados: dados}, null, 2)], {type: 'application/json'});
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'meus-dados-bioguara-' + hoje() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
      toast(Object.keys(dados).length ? T('Arquivo com seus dados baixado.') : T('Ainda não há dados salvos neste navegador.'));
    });
    imp.addEventListener('click', function(){ file.click(); });
    file.addEventListener('change', function(){
      var f = file.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function(){
        try {
          var obj = JSON.parse(r.result), dados = obj && obj.dados;
          if (!dados || typeof dados !== 'object') throw new Error('formato');
          var ks = Object.keys(dados).filter(function(k){ return /^bioguara/i.test(k) && k !== 'bioguaraProfessorLogado' && typeof dados[k] === 'string'; });
          if (!ks.length) throw new Error('vazio');
          if (!confirm(T('Importar {n} conjuntos de dados? Os dados atuais destas ferramentas neste navegador serão substituídos.', {n: ks.length}))) return;
          ks.forEach(function(k){ localStorage.setItem(k, dados[k]); });
          toast(T('Dados importados. As ferramentas já mostram o que você salvou.'));
        } catch(e){ toast(T('Este arquivo não é um arquivo de dados do Bioguará.')); }
        file.value = '';
      };
      r.readAsText(f);
    });
  }

  function init(){ initBusca(); initBarraFerramentas(); initAcoesAula(); initOrganizadorBimestre(); initPlanejadorTurma(); initMeusDados(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
