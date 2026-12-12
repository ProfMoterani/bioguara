if(!window.T){window.T=function(s,v){if(v)Object.keys(v).forEach(function(k){s=s.split('{'+k+'}').join(v[k]);});return s;};}
/* Flashcards Bioguará: criar cartões (de uma aula ou próprios) e estudar com Acertei / Errei. */
(function(){
  'use strict';
  var B = window.Bioguara;
  if (!B) return;
  var KEY = B.KEYS.flashcards;
  function $(id){ return document.getElementById(id); }
  function load(){ return B.load(KEY, []); }
  function save(a){ B.save(KEY, a); }

  /* ---------- criar a partir de uma aula ---------- */
  var aulas = [];
  var selTurma = $('fcTurma'), selBim = $('fcBim'), selAula = $('fcAula'), btnGerar = $('fcGerar');
  function opcoes(sel, itens, vazio){
    sel.innerHTML = '<option value="">' + vazio + '</option>' + itens.map(function(i){
      return '<option value="' + B.esc(i[0]) + '">' + B.esc(i[1]) + '</option>';
    }).join('');
  }
  B.carregarIndice().then(function(d){
    aulas = d;
    var turmas = [];
    d.forEach(function(a){ var k = a.turma + ' · ' + a.disciplina; if (turmas.indexOf(k) < 0) turmas.push(k); });
    opcoes(selTurma, turmas.map(function(t){ return [t, t]; }), turmas.length ? T('Escolha a turma') : T('Não foi possível carregar as aulas'));
  });
  function filtradas(){
    return aulas.filter(function(a){ return a.turma + ' · ' + a.disciplina === selTurma.value; });
  }
  selTurma.addEventListener('change', function(){
    var bims = [];
    filtradas().forEach(function(a){ if (bims.indexOf(a.bimestre) < 0) bims.push(a.bimestre); });
    bims.sort();
    var rot = {}; filtradas().forEach(function(a){ rot[a.bimestre] = B.grupoAula ? B.grupoAula(a, true) : a.bimestre + 'º bimestre'; });
    opcoes(selBim, bims.map(function(b){ return [b, rot[b]]; }), T('Escolha o bimestre'));
    selBim.disabled = !selTurma.value; selAula.disabled = true; btnGerar.disabled = true;
    opcoes(selAula, [], T('Escolha o bimestre'));
  });
  selBim.addEventListener('change', function(){
    var lista = filtradas().filter(function(a){ return String(a.bimestre) === selBim.value; });
    opcoes(selAula, [['todas', T('Todas as aulas do bimestre')]].concat(lista.map(function(a){
      return [a.url, T('Aula') + ' ' + String(a.aula).padStart(2,'0') + ' – ' + a.tema];
    })), T('Escolha a aula…').replace('…',''));
    selAula.disabled = !selBim.value; btnGerar.disabled = true;
  });
  selAula.addEventListener('change', function(){ btnGerar.disabled = !selAula.value; });
  B.carregarRespostas();
  btnGerar.addEventListener('click', function(){
    var lista = selAula.value === 'todas'
      ? filtradas().filter(function(a){ return String(a.bimestre) === selBim.value; })
      : aulas.filter(function(a){ return a.url === selAula.value; });
    B.carregarRespostas().then(function(resp){
      var cards = [];
      lista.forEach(function(a){ cards = cards.concat(B.cardsDaAula(a, resp)); });
      var n = B.adicionarFlashcards(cards);
      B.toast(n ? T('{n} flashcards criados.', {n: n}) : T('Esses flashcards já existiam.'));
      reiniciarEstudo(); render();
    });
  });

  /* ---------- cartão próprio ---------- */
  var front = $('fcFront'), back = $('fcBack');
  $('addCard').addEventListener('click', function(){
    if (!front.value.trim() || !back.value.trim()){ B.toast(T('Preencha a pergunta e a resposta.')); return; }
    var a = load(); a.push({f: front.value.trim(), b: back.value.trim()}); save(a);
    front.value = ''; back.value = ''; B.toast(T('Flashcard adicionado.'));
    reiniciarEstudo(); render();
  });

  /* ---------- modo estudo ---------- */
  var fila = [], virado = false, acertos = 0, erros = 0;
  var stage = $('fcStage'), progress = $('fcProgress');
  function reiniciarEstudo(){
    fila = load().map(function(_, i){ return i; });
    for (var i = fila.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = fila[i]; fila[i] = fila[j]; fila[j] = t; }
    acertos = 0; erros = 0; virado = false; mostrar();
  }
  function texto(s){ return B.esc(s).replace(/\n/g, '<br>'); }
  function mostrar(){
    var cards = load();
    $('fcControls').hidden = !fila.length;
    if (!cards.length){ stage.innerHTML = '<p>' + T('Crie flashcards acima para começar.') + '</p>'; progress.textContent = ''; return; }
    if (!fila.length){
      stage.innerHTML = '<div class="fc-face fc-done"><strong>' + T('Rodada concluída!') + '</strong><p>' + T('{a} acertos e {e} erros.', {a: acertos, e: erros}) + '</p><button type="button" id="fcAgain" class="timer-btn primary">' + T('Estudar de novo') + '</button></div>';
      $('fcAgain').addEventListener('click', reiniciarEstudo);
      progress.textContent = '';
      return;
    }
    var c = cards[fila[0]];
    if (!c){ fila.shift(); return mostrar(); }
    progress.textContent = T('Faltam {n} cartões · {a} acertos · {e} erros', {n: fila.length, a: acertos, e: erros});
    var origem = c.origem ? '<a class="fc-origin" href="' + B.esc(c.url || '#') + '">' + B.esc(c.origem) + '</a>' : '';
    stage.innerHTML = virado
      ? '<div class="fc-face fc-back"><strong>' + T('Resposta') + '</strong><p>' + texto(c.b) + '</p>' + origem + '</div>'
      : '<div class="fc-face fc-front"><strong>' + T('Pergunta') + '</strong><p>' + texto(c.f) + '</p><span>' + T('Tente responder antes de virar.') + '</span></div>';
    $('fcRight').disabled = $('fcWrong').disabled = !virado;
  }
  stage.addEventListener('click', function(e){ if (e.target.closest('a,button')) return; virado = !virado; mostrar(); });
  stage.addEventListener('keydown', function(e){ if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); virado = !virado; mostrar(); } });
  $('fcFlip').addEventListener('click', function(){ virado = !virado; mostrar(); });
  $('fcRight').addEventListener('click', function(){ if (!fila.length) return; acertos++; fila.shift(); virado = false; mostrar(); });
  $('fcWrong').addEventListener('click', function(){
    if (!fila.length) return;
    var c = load()[fila[0]];
    erros++; fila.push(fila.shift()); virado = false;
    if (c && B.agendarRevisao(c.origem || ('Flashcard: ' + c.f))) B.toast(T('Revisões agendadas para este conteúdo.'));
    mostrar();
  });

  /* ---------- lista ---------- */
  var list = $('flashList');
  function render(){
    var cards = load();
    if (!cards.length){ list.innerHTML = '<p>' + T('Nenhum flashcard criado ainda.') + '</p>'; return; }
    list.innerHTML = cards.map(function(c, i){
      return '<div class="fc-item"><div><strong>' + texto(c.f) + '</strong>' +
        (c.origem ? '<span>' + B.esc(c.origem) + '</span>' : '') + '</div>' +
        '<button type="button" class="delete-card" data-i="' + i + '" aria-label="' + T('Excluir cartão') + '">' + T('Excluir') + '</button></div>';
    }).join('');
  }
  list.addEventListener('click', function(e){
    var btn = e.target.closest('.delete-card'); if (!btn) return;
    var a = load(); a.splice(Number(btn.dataset.i), 1); save(a); reiniciarEstudo(); render();
  });
  $('clearCards').addEventListener('click', function(){
    if (confirm(T('Apagar todos os flashcards deste navegador?'))){ save([]); reiniciarEstudo(); render(); }
  });


  /* Atualiza cartões antigos (criados antes das respostas) com a resposta específica */
  B.carregarRespostas().then(function(resp){
    var cards = load(), mudou = false;
    B.carregarIndice().then(function(aulas){
      cards.forEach(function(c){
        if (!c.url || !resp[c.url] || !/^(Confira |Check |Сверьтесь|Ответ — )/.test(c.b || '')) return;
        var a = aulas.filter(function(x){ return x.url === c.url; })[0];
        if (!a) return;
        var i = (a.questoes || []).indexOf(c.f);
        if (i > -1 && resp[c.url][i]) { c.b = resp[c.url][i]; mudou = true; }
      });
      if (mudou) { save(cards); reiniciarEstudo(); render(); }
    });
  });

  reiniciarEstudo(); render();
})();
