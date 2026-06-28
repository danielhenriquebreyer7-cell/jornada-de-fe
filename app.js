(function () {
  "use strict";

  var DATA = window.JORNADA_DATA;
  var TRILHA = DATA.trilha;
  var CAPS = TRILHA.capsulas;
  var TOTAL_PREVISTO = 27;
  var STORAGE_KEY = "jornada_progress_" + TRILHA.id;

  var app = document.getElementById("app");

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { done: [], last: null };
  }
  function saveProgress(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function markDone(numero) {
    var p = loadProgress();
    if (p.done.indexOf(numero) === -1) p.done.push(numero);
    p.last = numero;
    saveProgress(p);
  }
  function isDone(numero) {
    return loadProgress().done.indexOf(numero) !== -1;
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function scrollTop() { window.scrollTo(0, 0); }

  function renderHome() {
    var p = loadProgress();
    var feitas = p.done.length;
    var pct = Math.round((feitas / TOTAL_PREVISTO) * 1000) / 10;

    var html = "";
    html += '<header class="app-header">';
    html += '<h1>' + esc(DATA.app.nome) + '</h1>';
    html += '<p>' + esc(DATA.app.tagline) + '</p>';
    html += '</header>';

    html += '<div class="wrap">';
    html += '<p class="intro">Bem-vindo. Este é um caminho simples e diário para conhecer o amor de Deus, um passo de cada vez. Comece pelo primeiro anúncio e deixe o coração ser tocado.</p>';

    html += '<div class="card" style="margin-top:16px">';
    html += '<div class="trilha-head">';
    html += '<div class="trilha-badge">✦</div>';
    html += '<div><h2>' + esc(TRILHA.titulo) + '</h2><p>' + esc(TRILHA.subtitulo) + '</p></div>';
    html += '</div>';
    html += '<div class="progress-row"><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>';
    html += '<span class="progress-label">' + feitas + ' / ' + TOTAL_PREVISTO + '</span></div>';

    var proxima = primeiraNaoFeita();
    if (proxima) {
      var label = (feitas > 0) ? "Continuar de onde parei" : "Começar a jornada";
      html += '<button class="btn btn-primary" style="margin-top:14px" data-open="' + proxima.numero + '">' + label + ' <span aria-hidden="true">→</span></button>';
    } else {
      html += '<p style="margin:14px 0 0; color:var(--muted); font-size:14px">Você concluiu tudo o que está disponível. Que Deus o abençoe! 🙏</p>';
    }
    html += '</div>';

    TRILHA.movimentos.forEach(function (mov) {
      html += '<div class="mov-group">';
      html += '<div class="mov-label"><span class="n">' + mov.n + '</span><span class="t">' + esc(mov.titulo) + '</span><span class="s">· ' + esc(mov.sub) + '</span></div>';
      if (mov.disponivel) {
        CAPS.filter(function (c) { return c.movimento === mov.n; }).forEach(function (c) {
          var done = isDone(c.numero);
          html += '<button class="cap-row" data-open="' + c.numero + '">';
          html += '<span class="cap-num' + (done ? ' done' : '') + '">' + (done ? '✓' : c.numero) + '</span>';
          html += '<span class="title">' + esc(c.titulo) + '</span>';
          html += '<span class="chev" aria-hidden="true">›</span>';
          html += '</button>';
        });
      } else {
        html += '<div class="cap-row locked"><span class="cap-num">🔒</span><span class="title">Em breve</span></div>';
      }
      html += '</div>';
    });

    html += '<p class="footer-note">Feito com fé, em honra e glória de Jesus Cristo.</p>';
    html += '</div>';

    app.innerHTML = html;
    Array.prototype.forEach.call(app.querySelectorAll("[data-open]"), function (el) {
      el.addEventListener("click", function () {
        var n = parseInt(el.getAttribute("data-open"), 10);
        openCapsula(indexByNumero(n));
      });
    });
    scrollTop();
  }

  function indexByNumero(n) {
    for (var i = 0; i < CAPS.length; i++) if (CAPS[i].numero === n) return i;
    return 0;
  }
  function primeiraNaoFeita() {
    for (var i = 0; i < CAPS.length; i++) if (!isDone(CAPS[i].numero)) return CAPS[i];
    return null;
  }

  function scriptureHTML(v) {
    return '<div class="scripture"><p class="txt">“' + esc(v.t) + '”</p><p class="ref">' + esc(v.r) + '</p></div>';
  }

  function openCapsula(idx) {
    var c = CAPS[idx];
    var last = idx === CAPS.length - 1;
    var pct = Math.round(((idx + 1) / TOTAL_PREVISTO) * 1000) / 10;

    var html = "";
    html += '<div class="reader-top">';
    html += '<div class="line"><button class="back" id="jf-back"><span aria-hidden="true">←</span> Início</button><span>' + (idx + 1) + ' / ' + TOTAL_PREVISTO + '</span></div>';
    html += '<div class="progress-track" style="margin-top:10px"><div class="progress-fill" style="width:' + pct + '%"></div></div>';
    html += '</div>';

    html += '<div class="reader-body">';
    html += '<p class="eyebrow">' + esc(c.eyebrow) + '</p>';
    html += '<h2 class="cap-title">' + esc(c.titulo) + '</h2>';
    html += '<p class="lead">' + esc(c.lead) + '</p>';
    html += scriptureHTML(c.v1);
    html += '<p class="reflexao">' + esc(c.reflexao) + '</p>';
    html += scriptureHTML(c.v2);
    html += '<div class="prayer"><p class="lbl"><span aria-hidden="true">✦</span> Oração</p><p class="txt">' + esc(c.oracao) + '</p></div>';
    html += '<div class="keep"><span class="ico" aria-hidden="true">♥</span><p class="txt">Para guardar no coração: <b>' + esc(c.guardar) + '</b></p></div>';
    html += '<div class="ask"><span class="ico" aria-hidden="true">☼</span><p class="txt">Pergunta para rezar: ' + esc(c.pergunta) + '</p></div>';
    html += '<button class="btn btn-primary" id="jf-next">' + (last ? "Concluir esta etapa" : "Continuar") + ' <span aria-hidden="true">→</span></button>';
    if (idx > 0) html += '<button class="btn btn-ghost" id="jf-prev"><span aria-hidden="true">←</span> Cápsula anterior</button>';
    if (!last) {
      var prox = CAPS[idx + 1];
      html += '<p class="next-hint">Próxima: ' + esc(prox.titulo) + '</p>';
    }
    html += '</div>';

    app.innerHTML = html;
    document.getElementById("jf-back").addEventListener("click", renderHome);
    document.getElementById("jf-next").addEventListener("click", function () {
      markDone(c.numero);
      if (last) renderEnd(); else openCapsula(idx + 1);
    });
    var prevBtn = document.getElementById("jf-prev");
    if (prevBtn) prevBtn.addEventListener("click", function () { openCapsula(idx - 1); });
    scrollTop();
  }

  function renderEnd() {
    var html = "";
    html += '<div class="reader-top"><div class="line"><button class="back" id="jf-back"><span aria-hidden="true">←</span> Início</button><span>Trilha do Catecúmeno</span></div></div>';
    html += '<div class="end">';
    html += '<div class="emblem" aria-hidden="true">✝</div>';
    html += '<h2>Você concluiu a Trilha do Catecúmeno!</h2>';
    html += '<p>Do primeiro “Deus te ama” até os Santos, você percorreu os fundamentos da fé cristã: o anúncio do Evangelho, o Creio, a oração, a Palavra, os Sacramentos, os Mandamentos e a vida da Igreja. Que esta semente cresça e dê muito fruto.</p>';
    html += scriptureHTML({ t: "Aquele que começou em vós tão boa obra, há de levá-la à perfeição.", r: "Filipenses 1, 6" });
    html += '<button class="btn btn-primary" id="jf-home">Voltar ao início <span aria-hidden="true">→</span></button>';
    html += '<p class="next-hint">Em breve: novas trilhas e níveis mais profundos da Jornada de Fé.</p>';
    html += '</div>';
    app.innerHTML = html;
    document.getElementById("jf-back").addEventListener("click", renderHome);
    document.getElementById("jf-home").addEventListener("click", renderHome);
    scrollTop();
  }

  renderHome();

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
