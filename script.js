if(!window.T){window.T=function(s,v){if(v)Object.keys(v).forEach(function(k){s=s.split('{'+k+'}').join(v[k]);});return s;};}
/* =========================================================
   MENU RECOLHÍVEL NO CELULAR
   ========================================================= */
(function(){
  document.documentElement.classList.add('js');
  function initMenu(){
    var nav=document.querySelector('.mainnav');
    if(!nav || document.querySelector('.menu-toggle')) return;
    nav.id = nav.id || 'menu-principal';
    var btn=document.createElement('button');
    btn.type='button'; btn.className='menu-toggle';
    btn.setAttribute('aria-controls', nav.id); btn.setAttribute('aria-expanded','false');
    btn.innerHTML='<span aria-hidden="true">☰</span> '+T('Menu');
    btn.addEventListener('click', function(){
      var open=nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.innerHTML = open ? '<span aria-hidden="true">✕</span> '+T('Fechar menu') : '<span aria-hidden="true">☰</span> '+T('Menu');
    });
    nav.parentNode.insertBefore(btn, nav);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', initMenu); else initMenu();
})();

const searchInput = document.querySelector('#siteSearch');
if (searchInput) {
  searchInput.addEventListener('input', () => {
    const termo = searchInput.value.toLowerCase().trim();
    document.querySelectorAll('[data-search]').forEach(card => {
      const texto = card.dataset.search.toLowerCase();
      card.style.display = texto.includes(termo) ? '' : 'none';
    });
  });
}


/* =========================================================
   POMODORO FLUTUANTE BIOGUARÁ
   Aparece como botão discreto em todas as páginas.
   O timer continua rodando ao trocar de página, usando localStorage.
   ========================================================= */
(function(){
  const isFullPomodoroPage = location.pathname.toLowerCase().includes('pomodoro-bioguara');
  const STORAGE_KEY = 'bioguaraFloatingPomodoro';
  const DEFAULT_STATE = {
    mode: 'Foco',
    minutes: 25,
    remaining: 25 * 60,
    running: false,
    endTime: null
  };

  function loadState(){
    try{
      return Object.assign({}, DEFAULT_STATE, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
    }catch(e){
      return Object.assign({}, DEFAULT_STATE);
    }
  }

  function saveState(state){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function format(seconds){
    seconds = Math.max(0, Math.floor(seconds));
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return m + ':' + s;
  }

  function computeRemaining(state){
    if(state.running && state.endTime){
      return Math.max(0, Math.ceil((state.endTime - Date.now()) / 1000));
    }
    return Math.max(0, state.remaining || state.minutes * 60);
  }

  function beep(){
    try{
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    }catch(e){}
  }

  function createWidget(){
    if(document.querySelector('#floatingPomodoroBioguara')) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'floatingPomodoroBioguara';
    wrapper.className = 'floating-pomodoro collapsed';
    wrapper.innerHTML = `
      <button class="fp-toggle" type="button" aria-label="${T('Abrir Pomodoro Bioguará')}">
        <span class="fp-emoji">🍅</span>
        <span class="fp-toggle-text">Pomodoro</span>
        <span class="fp-mini-time">25:00</span>
      </button>

      <div class="fp-panel" aria-label="${T('Pomodoro Bioguará')}">
        <div class="fp-head">
          <div>
            <strong>🍅 ${T('Pomodoro Bioguará')}</strong>
            <span id="fpMode">${T('Modo')} ${T('Foco')}</span>
          </div>
          <button class="fp-close" type="button" aria-label="${T('Fechar Pomodoro')}">×</button>
        </div>

        <div class="fp-time" id="fpTime">25:00</div>

        <div class="fp-modes">
          <button type="button" data-min="25" data-mode="Foco">${T('Foco')}<br><span>25 min</span></button>
          <button type="button" data-min="15" data-mode="Revisão">${T('Revisão')}<br><span>15 min</span></button>
          <button type="button" data-min="20" data-mode="Questões">${T('Questões')}<br><span>20 min</span></button>
          <button type="button" data-min="5" data-mode="Pausa">${T('Pausa')}<br><span>5 min</span></button>
        </div>

        <div class="fp-actions">
          <button type="button" id="fpStart">${T('▶ Iniciar')}</button>
          <button type="button" id="fpPause">${T('⏸ Pausar')}</button>
          <button type="button" id="fpReset">${T('↺ Reiniciar')}</button>
        </div>

        <a class="fp-full-link" href="pomodoro-bioguara.html">${T('Abrir versão completa')}</a>
      </div>
    `;
    document.body.appendChild(wrapper);
  }

  function initWidget(){
    if(isFullPomodoroPage) return;
    createWidget();

    const root = document.querySelector('#floatingPomodoroBioguara');
    const toggle = root.querySelector('.fp-toggle');
    const close = root.querySelector('.fp-close');
    const mini = root.querySelector('.fp-mini-time');
    const time = root.querySelector('#fpTime');
    const mode = root.querySelector('#fpMode');
    const startBtn = root.querySelector('#fpStart');
    const pauseBtn = root.querySelector('#fpPause');
    const resetBtn = root.querySelector('#fpReset');
    const modeBtns = root.querySelectorAll('.fp-modes button');

    let state = loadState();
    let finishedNotified = false;

    function render(){
      state.remaining = computeRemaining(state);

      if(state.running && state.remaining <= 0){
        state.running = false;
        state.endTime = null;
        state.remaining = 0;
        saveState(state);
        if(!finishedNotified){
          finishedNotified = true;
          beep();
          root.classList.remove('collapsed');
          alert(T('Pomodoro Bioguará: ciclo concluído! Faça uma pausa.'));
        }
      }

      const label = format(state.remaining);
      time.textContent = label;
      mini.textContent = label;
      mode.textContent = T('Modo') + ' ' + T(state.mode);

      modeBtns.forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.min) === Number(state.minutes) && btn.dataset.mode === state.mode);
      });

      startBtn.textContent = state.running ? T('Rodando...') : T('▶ Iniciar');
      saveState(state);
    }

    toggle.addEventListener('click', () => {
      root.classList.toggle('collapsed');
    });

    close.addEventListener('click', () => {
      root.classList.add('collapsed');
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        state.minutes = Number(btn.dataset.min);
        state.remaining = state.minutes * 60;
        state.running = false;
        state.endTime = null;
        finishedNotified = false;
        render();
      });
    });

    startBtn.addEventListener('click', () => {
      if(state.running) return;
      state.remaining = computeRemaining(state);
      if(state.remaining <= 0) state.remaining = state.minutes * 60;
      state.running = true;
      state.endTime = Date.now() + state.remaining * 1000;
      finishedNotified = false;
      render();
    });

    pauseBtn.addEventListener('click', () => {
      state.remaining = computeRemaining(state);
      state.running = false;
      state.endTime = null;
      render();
    });

    resetBtn.addEventListener('click', () => {
      state.running = false;
      state.endTime = null;
      state.remaining = state.minutes * 60;
      finishedNotified = false;
      render();
    });

    render();
    setInterval(render, 1000);
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', initWidget);
  }else{
    initWidget();
  }
})();

/* =========================================================
   ABAS DAS AULAS (Resumo / Prova Paulista / Questões)
   Mostra uma parte por vez. Sem JavaScript, ou na impressão,
   todas as partes aparecem.
   ========================================================= */
(function(){
  function initTabs(){
    document.querySelectorAll('.lesson-card').forEach(function(card){
      var tabs = Array.prototype.slice.call(card.querySelectorAll('.lesson-tabs .tab'));
      var pairs = tabs.map(function(t){
        var id = (t.getAttribute('href') || '').replace('#','');
        return { tab: t, panel: id ? document.getElementById(id) : null };
      }).filter(function(p){ return p.panel && card.contains(p.panel); });
      if (pairs.length < 2) return;
      var list = card.querySelector('.lesson-tabs');
      list.setAttribute('role','tablist');
      function show(i, focus){
        pairs.forEach(function(p, j){
          var on = i === j;
          p.tab.classList.toggle('active', on);
          p.tab.setAttribute('aria-selected', on ? 'true' : 'false');
          p.tab.setAttribute('tabindex', on ? '0' : '-1');
          p.panel.classList.toggle('tab-hidden', !on);
        });
        if (focus) pairs[i].tab.focus();
      }
      pairs.forEach(function(p, i){
        p.tab.setAttribute('role','tab');
        p.tab.setAttribute('aria-controls', p.panel.id);
        p.tab.id = p.tab.id || p.panel.id + '-aba';
        p.panel.setAttribute('role','tabpanel');
        p.panel.setAttribute('aria-labelledby', p.tab.id);
        p.tab.addEventListener('click', function(e){ e.preventDefault(); show(i, false); });
        p.tab.addEventListener('keydown', function(e){
          if (e.key === 'ArrowRight') { e.preventDefault(); show((i + 1) % pairs.length, true); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); show((i - 1 + pairs.length) % pairs.length, true); }
        });
      });
      var start = 0;
      pairs.forEach(function(p, i){ if (location.hash === '#' + p.panel.id) start = i; });
      show(start, false);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initTabs); else initTabs();
})();

/* =========================================================
   "IR PARA A AULA" NO CELULAR
   Usa a lista lateral de aulas, que no celular fica escondida.
   ========================================================= */
(function(){
  function initJump(){
    var links = document.querySelectorAll('.lesson-layout aside .sidebox a[href^="#aula-"]');
    var first = document.querySelector('.lesson-card');
    if (!links.length || !first || document.querySelector('.lesson-jump')) return;
    var box = document.createElement('div'); box.className = 'lesson-jump';
    var label = document.createElement('label'); label.setAttribute('for','lessonJump'); label.textContent = T('Ir para a aula');
    var sel = document.createElement('select'); sel.id = 'lessonJump';
    var opt0 = document.createElement('option'); opt0.value = ''; opt0.textContent = T('Escolha a aula…'); sel.appendChild(opt0);
    links.forEach(function(a){
      var o = document.createElement('option'); o.value = a.getAttribute('href'); o.textContent = T('Aula') + ' ' + a.textContent.trim(); sel.appendChild(o);
    });
    sel.addEventListener('change', function(){
      var t = sel.value && document.querySelector(sel.value);
      if (t) { t.scrollIntoView({block:'start'}); history.replaceState(null,'',sel.value); }
    });
    box.appendChild(label); box.appendChild(sel);
    first.parentNode.insertBefore(box, first);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initJump); else initJump();
})();
