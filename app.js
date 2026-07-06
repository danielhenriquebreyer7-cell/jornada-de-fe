(function () {
  "use strict";

  var LEITE = window.JORNADA_DATA;
  var APP = LEITE.app;

  // A trilha do leite ganha os campos que as jornadas do crescimento já trazem
  var leiteTrilha = LEITE.trilha;
  if (!leiteTrilha.icone) leiteTrilha.icone = "catecumeno";
  if (!leiteTrilha.nivel) leiteTrilha.nivel = "leite";

  // Escolha sua jornada: níveis -> trilhas
  var NIVEIS = [
    { id: "leite", nome: "Primeiros passos", sub: "leite", nota: "",
      trilhas: [leiteTrilha] },
    { id: "crescimento", nome: "Crescimento", sub: "",
      nota: "Seis jornadas para aprofundar, depois de firmar os primeiros passos.",
      trilhas: window.JORNADA_CRESCIMENTO || [] }
  ];

  var TRILHAS = {};
  NIVEIS.forEach(function (nv) { nv.trilhas.forEach(function (t) { TRILHAS[t.id] = t; }); });

  var NIVEL_LABEL = { leite: "nível leite", crescimento: "nível crescimento" };

  // Ícones (SVG em linha, herdam a cor e o tema)
  var ICONS = {
    catecumeno: '<path d="M3 18h18"/><path d="M6 18a6 6 0 0 1 12 0"/><path d="M12 6V3"/><path d="M5.2 9 3.8 7.6"/><path d="M18.8 9l1.4-1.4"/>',
    palavra: '<path d="M12 6c-1.6-1-4-1.6-6-1.6V18c2 0 4.4.6 6 1.6 1.6-1 4-1.6 6-1.6V4.4c-2 0-4.4.6-6 1.6z"/><path d="M12 6v13.6"/>',
    celebrada: '<path d="M7 4h10l-1 5.5a4 4 0 0 1-8 0z"/><path d="M12 13v6"/><path d="M8.5 20h7"/>',
    professada: '<path d="M12 3v18"/><path d="M6.5 8.5h11"/>',
    rezada: '<path d="M12 3c1.8 2.8 4 4.4 4 7.6a4 4 0 0 1-8 0c0-1.8.9-2.9 2-4"/>',
    vivida: '<path d="M12 20s-6.5-4.2-6.5-9A3.5 3.5 0 0 1 12 8.2 3.5 3.5 0 0 1 18.5 11c0 4.8-6.5 9-6.5 9z"/>',
    igreja: '<path d="M12 3v3.5"/><path d="M10.3 5.2h3.4"/><path d="M12 6.5 18 11v10H6V11z"/><path d="M10 21v-4.5h4V21"/>'
  };
  function iconHTML(key) {
    var p = ICONS[key] || ICONS.catecumeno;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  var app = document.getElementById("app");

  // ---------- Progresso (por trilha) ----------
  function keyFor(id) { return "jornada_progress_" + id; }
  function loadProgress(id) {
    try { var raw = localStorage.getItem(keyFor(id)); if (raw) return JSON.parse(raw); } catch (e) {}
    return { done: [], last: null };
  }
  function saveProgress(id, p) {
    try { localStorage.setItem(keyFor(id), JSON.stringify(p)); } catch (e) {}
  }
  function markDone(id, numero) {
    var p = loadProgress(id);
    if (p.done.indexOf(numero) === -1) p.done.push(numero);
    p.last = numero;
    saveProgress(id, p);
  }
  function isDone(id, numero) { return loadProgress(id).done.indexOf(numero) !== -1; }
  function temCap(t, numero) {
    for (var i = 0; i < t.capsulas.length; i++) if (t.capsulas[i].numero === numero) return true;
    return false;
  }
  function countDone(t) {
    var p = loadProgress(t.id), n = 0;
    p.done.forEach(function (num) { if (temCap(t, num)) n++; });
    return n;
  }

  // ---------- Texto ----------
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  // Formatação leve das cápsulas: **negrito** e *itálico*
  function fmt(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
  }

  function scrollTop() { window.scrollTo(0, 0); }

  // ---------- Tema (claro/escuro/automático) ----------
  var THEME_ORDER = ["auto", "light", "dark"];
  var THEME_META = {
    auto:  { i: "◐", l: "Tema automático (toque para claro)" },
    light: { i: "☀", l: "Tema claro (toque para escuro)" },
    dark:  { i: "☽", l: "Tema escuro (toque para automático)" }
  };
  function getTheme() { try { return localStorage.getItem("jornada_theme") || "auto"; } catch (e) { return "auto"; } }
  function applyTheme(t) {
    var el = document.documentElement;
    if (t === "auto") el.removeAttribute("data-theme");
    else el.setAttribute("data-theme", t);
  }
  function cycleTheme() {
    var next = THEME_ORDER[(THEME_ORDER.indexOf(getTheme()) + 1) % THEME_ORDER.length];
    try { localStorage.setItem("jornada_theme", next); } catch (e) {}
    applyTheme(next);
    return next;
  }
  function themeButtonHTML() {
    var m = THEME_META[getTheme()];
    return '<button class="theme-toggle" id="jf-theme" aria-label="' + esc(m.l) + '" title="' + esc(m.l) + '">' + m.i + '</button>';
  }
  function wireThemeButton() {
    var btn = document.getElementById("jf-theme");
    if (!btn) return;
    btn.addEventListener("click", function () {
      cycleTheme();
      var m = THEME_META[getTheme()];
      btn.innerHTML = m.i;
      btn.setAttribute("aria-label", m.l);
      btn.setAttribute("title", m.l);
    });
  }
  applyTheme(getTheme());

  // ---------- Tela 1: Escolha sua jornada ----------
  function trilhaCardWide(t) {
    var feitas = countDone(t), total = t.capsulas.length;
    var pct = Math.round((feitas / total) * 1000) / 10;
    var h = '<button class="trilha-card wide" data-trilha="' + t.id + '">';
    h += '<div class="trilha-head">';
    h += '<div class="trilha-badge">' + iconHTML(t.icone) + '</div>';
    h += '<div><h2>' + esc(t.titulo) + '</h2><p>' + esc(t.subtitulo) + '</p></div>';
    h += '</div>';
    h += '<div class="progress-row"><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>';
    h += '<span class="progress-label">' + feitas + ' / ' + total + '</span></div>';
    h += '</button>';
    return h;
  }
  function trilhaCardSmall(t) {
    var feitas = countDone(t), total = t.capsulas.length;
    return '<button class="trilha-card small" data-trilha="' + t.id + '">' +
      '<div class="trilha-badge sm">' + iconHTML(t.icone) + '</div>' +
      '<div class="tc-title">' + esc(t.titulo) + '</div>' +
      '<div class="tc-sub">' + esc(t.subtitulo) + ' · ' + feitas + ' / ' + total + '</div>' +
      '</button>';
  }

  function renderEscolha() {
    var html = "";
    html += '<header class="app-header home-header">';
    html += themeButtonHTML();
    html += '<h1>' + esc(APP.nome) + '</h1>';
    html += '<p>' + esc(APP.tagline) + '</p>';
    html += '</header>';

    html += '<div class="wrap">';
    html += '<p class="intro">Escolha por onde caminhar hoje. Cada jornada é um passo mais fundo no amor de Deus.</p>';

    NIVEIS.forEach(function (nv) {
      if (!nv.trilhas.length) return;
      html += '<div class="nivel-sec">';
      html += '<div class="section-title">' + esc(nv.nome) + (nv.sub ? ' · ' + esc(nv.sub) : '') + '</div>';
      if (nv.nota) html += '<p class="nivel-nota">' + esc(nv.nota) + '</p>';
      if (nv.id === "leite") {
        nv.trilhas.forEach(function (t) { html += trilhaCardWide(t); });
      } else {
        html += '<div class="jornada-grid">';
        nv.trilhas.forEach(function (t) { html += trilhaCardSmall(t); });
        html += '</div>';
      }
      html += '</div>';
    });

    html += '<p class="footer-note">Feito com fé, em honra e glória de Jesus Cristo.</p>';
    html += '</div>';

    app.innerHTML = html;
    wireThemeButton();
    Array.prototype.forEach.call(app.querySelectorAll("[data-trilha]"), function (el) {
      el.addEventListener("click", function () { renderTrilha(TRILHAS[el.getAttribute("data-trilha")]); });
    });
    scrollTop();
  }

  // ---------- Tela 2: a jornada por dentro ----------
  function indexByNumero(t, n) {
    for (var i = 0; i < t.capsulas.length; i++) if (t.capsulas[i].numero === n) return i;
    return 0;
  }
  function primeiraNaoFeita(t) {
    for (var i = 0; i < t.capsulas.length; i++) if (!isDone(t.id, t.capsulas[i].numero)) return t.capsulas[i];
    return null;
  }

  function renderTrilha(t) {
    var feitas = countDone(t), total = t.capsulas.length;
    var pct = Math.round((feitas / total) * 1000) / 10;

    var html = "";
    html += '<div class="trilha-top"><button class="back" id="jf-back"><span aria-hidden="true">←</span> Jornadas</button></div>';
    html += '<div class="wrap">';

    html += '<div class="card">';
    html += '<div class="trilha-head">';
    html += '<div class="trilha-badge">' + iconHTML(t.icone) + '</div>';
    html += '<div><h2>' + esc(t.titulo) + '</h2><p>' + esc(t.subtitulo) + ' · ' + (NIVEL_LABEL[t.nivel] || '') + '</p></div>';
    html += '</div>';
    html += '<div class="progress-row"><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>';
    html += '<span class="progress-label">' + feitas + ' / ' + total + '</span></div>';

    var proxima = primeiraNaoFeita(t);
    if (proxima) {
      var label = (feitas > 0) ? "Continuar de onde parei" : "Começar";
      html += '<button class="btn btn-primary" style="margin-top:14px" data-open="' + proxima.numero + '">' + label + ' <span aria-hidden="true">→</span></button>';
    } else {
      html += '<p class="tudo-feito">Você concluiu esta jornada. Que Deus o abençoe! 🙏</p>';
    }
    html += '</div>';

    t.movimentos.forEach(function (mov) {
      if (mov.disponivel === false) return;
      html += '<div class="mov-group">';
      html += '<div class="mov-label"><span class="n">' + mov.n + '</span><span class="t">' + esc(mov.titulo) + '</span>' + (mov.sub ? '<span class="s">· ' + esc(mov.sub) + '</span>' : '') + '</div>';
      t.capsulas.filter(function (c) { return c.movimento === mov.n; }).forEach(function (c) {
        var done = isDone(t.id, c.numero);
        html += '<button class="cap-row" data-open="' + c.numero + '">';
        html += '<span class="cap-num' + (done ? ' done' : '') + '">' + (done ? '✓' : c.numero) + '</span>';
        html += '<span class="title">' + esc(c.titulo) + '</span>';
        html += '<span class="chev" aria-hidden="true">›</span>';
        html += '</button>';
      });
      html += '</div>';
    });

    html += '<p class="footer-note">Feito com fé, em honra e glória de Jesus Cristo.</p>';
    html += '</div>';

    app.innerHTML = html;
    document.getElementById("jf-back").addEventListener("click", renderEscolha);
    Array.prototype.forEach.call(app.querySelectorAll("[data-open]"), function (el) {
      el.addEventListener("click", function () {
        openCapsula(t, indexByNumero(t, parseInt(el.getAttribute("data-open"), 10)));
      });
    });
    scrollTop();
  }

  // ---------- Tela 3: o leitor da cápsula ----------
  function scriptureHTML(v) {
    return '<div class="scripture"><p class="txt">“' + esc(v.t) + '”</p><p class="ref">' + esc(v.r) + '</p></div>';
  }
  function reflexaoHTML(r) {
    if (typeof r === "string") return '<p class="reflexao">' + fmt(r) + '</p>';
    if (!r || !r.length) return "";
    return r.map(function (b) {
      if (b.p) return '<p class="reflexao">' + fmt(b.p) + '</p>';
      if (b.ol) return '<ol class="cap-list">' + b.ol.map(function (it) { return '<li>' + fmt(it) + '</li>'; }).join("") + '</ol>';
      if (b.ul) return '<ul class="cap-list">' + b.ul.map(function (it) { return '<li>' + fmt(it) + '</li>'; }).join("") + '</ul>';
      return "";
    }).join("");
  }

  function openCapsula(t, idx) {
    var caps = t.capsulas;
    var c = caps[idx];
    var total = caps.length;
    var last = idx === total - 1;
    var pct = Math.round(((idx + 1) / total) * 1000) / 10;

    var html = "";
    html += '<div class="reader-top">';
    html += '<div class="line"><button class="back" id="jf-back"><span aria-hidden="true">←</span> ' + esc(t.titulo) + '</button><span>' + (idx + 1) + ' / ' + total + '</span></div>';
    html += '<div class="progress-track" style="margin-top:10px"><div class="progress-fill" style="width:' + pct + '%"></div></div>';
    html += '</div>';

    html += '<div class="reader-body">';
    html += '<p class="eyebrow">' + esc(c.eyebrow) + '</p>';
    html += '<h2 class="cap-title">' + esc(c.titulo) + '</h2>';
    html += '<p class="lead">' + fmt(c.lead) + '</p>';
    html += scriptureHTML(c.v1);
    html += reflexaoHTML(c.reflexao);
    html += scriptureHTML(c.v2);
    html += '<div class="prayer"><p class="lbl"><span aria-hidden="true">✦</span> Oração</p><p class="txt">' + fmt(c.oracao) + '</p></div>';
    html += '<div class="keep"><span class="ico" aria-hidden="true">♥</span><p class="txt">Para guardar no coração: <b>' + fmt(c.guardar) + '</b></p></div>';
    html += '<div class="ask"><span class="ico" aria-hidden="true">☼</span><p class="txt">Pergunta para rezar: ' + fmt(c.pergunta) + '</p></div>';
    html += '<button class="btn btn-primary" id="jf-next">' + (last ? "Concluir esta etapa" : "Continuar") + ' <span aria-hidden="true">→</span></button>';
    if (idx > 0) html += '<button class="btn btn-ghost" id="jf-prev"><span aria-hidden="true">←</span> Cápsula anterior</button>';
    if (!last) html += '<p class="next-hint">Próxima: ' + esc(caps[idx + 1].titulo) + '</p>';
    html += '</div>';

    app.innerHTML = html;
    document.getElementById("jf-back").addEventListener("click", function () { renderTrilha(t); });
    document.getElementById("jf-next").addEventListener("click", function () {
      markDone(t.id, c.numero);
      if (last) renderEnd(t); else openCapsula(t, idx + 1);
    });
    var prevBtn = document.getElementById("jf-prev");
    if (prevBtn) prevBtn.addEventListener("click", function () { openCapsula(t, idx - 1); });
    scrollTop();
  }

  function renderEnd(t) {
    var html = "";
    html += '<div class="trilha-top"><button class="back" id="jf-back"><span aria-hidden="true">←</span> Jornadas</button></div>';
    html += '<div class="end">';
    html += '<div class="emblem" aria-hidden="true">✝</div>';
    if (t.id === "catecumeno") {
      html += '<h2>Você concluiu a Trilha do Catecúmeno!</h2>';
      html += '<p>Do primeiro “Deus te ama” até os Santos, você percorreu os fundamentos da fé cristã: o anúncio do Evangelho, o Creio, a oração, a Palavra, os Sacramentos, os Mandamentos e a vida da Igreja. Que esta semente cresça e dê muito fruto.</p>';
    } else {
      html += '<h2>Você concluiu a jornada “' + esc(t.titulo) + '”!</h2>';
      html += '<p>Que a Palavra meditada nestes dias desça do entendimento ao coração, e do coração à vida. Há sempre mais fundo a caminhar — e o Senhor caminha ao seu lado.</p>';
    }
    html += scriptureHTML({ t: "Aquele que começou em vós tão boa obra, há de levá-la à perfeição.", r: "Filipenses 1, 6" });
    html += '<button class="btn btn-primary" id="jf-home">Voltar às jornadas <span aria-hidden="true">→</span></button>';
    html += '</div>';
    app.innerHTML = html;
    document.getElementById("jf-back").addEventListener("click", renderEscolha);
    document.getElementById("jf-home").addEventListener("click", renderEscolha);
    scrollTop();
  }

  renderEscolha();

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("service-worker.js").catch(function () {});
    });
  }
})();

/* Instalação do app — botão de um toque (Chrome/Android) e dica para iPhone */
(function () {
  "use strict";

  var deferred = null;

  function inStandalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  }
  if (inStandalone()) return; // já está instalado/rodando como app

  function bar() {
    var el = document.getElementById("jf-install");
    if (!el) {
      el = document.createElement("div");
      el.id = "jf-install";
      el.className = "install-bar";
      el.setAttribute("hidden", "");
      document.body.appendChild(el);
    }
    return el;
  }
  function hide() {
    var el = document.getElementById("jf-install");
    if (el) el.setAttribute("hidden", "");
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    var el = bar();
    el.innerHTML = '<button class="btn btn-primary install-btn" id="jf-install-btn"><span aria-hidden="true">📲</span> Instalar aplicativo</button>';
    el.removeAttribute("hidden");
    document.getElementById("jf-install-btn").addEventListener("click", function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; hide(); });
    });
  });

  window.addEventListener("appinstalled", function () { deferred = null; hide(); });

  // iPhone (Safari) não dispara o evento acima — mostramos uma instrução gentil
  if (/iphone|ipad|ipod/i.test(navigator.userAgent || "")) {
    var el = bar();
    el.innerHTML = '<p class="install-hint">Para instalar no iPhone: toque em <b>Compartilhar</b> e depois em <b>“Adicionar à Tela de Início”</b>.</p>';
    el.removeAttribute("hidden");
  }
})();
