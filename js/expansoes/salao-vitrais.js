/**
 * salao-vitrais.js — O SALÃO DOS VITRAIS (par: estilos/salao-vitrais.css; fotos: imagens/salao/)
 *
 * O castelo do fim da página por dentro. São sete vitrais, um por reino, e cada
 * runa lida acende mais um pedaço do vidro, de baixo para cima. Com o reino
 * completo a luz atravessa o vitral e desenha as cores no chão. Com os sete,
 * acendem as velas e o lustre.
 *
 *   salaoVitrais.abrir(id)              entra no salão (id do reino é opcional)
 *   salaoVitrais.festejar(ids, depois)  o reino que acabou de ser concluído; quem
 *                                       chama é o baú (js/desafios/jogo-extra.js).
 *                                       Ao sair, roda depois() uma vez. Se as fotos
 *                                       não chegarem, vai direto ao depois()
 *   salaoVitrais.grandeFinal()          os sete acendendo em fila
 *
 * Não guarda nada: lê o progresso das runas na hora. A luz de cada vitral é uma
 * foto à parte, somada por cima da foto do salão escuro (mix-blend-mode: screen).
 * Para desfazer: tirar do index.html as duas linhas (este js e o css).
 */
(function () {
  "use strict";
  var X = window.expansoesReino;
  if (!X || typeof reinosDados === "undefined" || typeof document === "undefined") return;
  var P = "imagens/salao/", V = ".webp?fr=49", s = null;

  // onde cada luz cai na foto: esquerda, topo, largura e altura, em % (saída do exporta_salao.py)
  var LUGAR = [[0.0, 0.67, 85.79, 99.33], [0.0, 0.0, 98.32, 100.0], [0.16, 0.0, 98.42, 100.0], [1.68, 0.0, 96.58, 100.0], [1.53, 0.0, 98.32, 100.0], [3.32, 0.25, 96.68, 99.75], [2.89, 0.08, 97.11, 99.92]];
  var DIZERES = [
    "A bússola, o portal e a chave: por aqui começa a jornada de quem quer construir.",
    "O guindaste, a casa e a ponte de madeira: cada material pede um jeito de erguer.",
    "A pipa, a balança e o peso sobre a régua: força tem tamanho, direção e medida.",
    "A mola, as engrenagens e a peça puxada: toda força passa de uma peça para outra.",
    "O haltere, a peça esticada e o escudo: tensão, deformação e a folga de segurança.",
    "O osso, o prédio e a viga nos apoios: o esqueleto leva a carga até o chão.",
    "A coroa, o castelo e os dois escudos: tudo o que você aprendeu, trabalhando junto."
  ];

  // ---------- a janela na foto ----------
  // a mesma câmera da cena em 3D: assim o recorte segue a ogiva de cada vitral
  var LARG = 3.2, ALT = 10.65, RETO = ALT - LARG * Math.sin(Math.PI / 3), NIVEIS = [0, RETO];
  for (var q = 1; q <= 9; q++) NIVEIS.push(RETO + (ALT - RETO) * Math.sin(q / 9 * Math.PI / 2));
  function naFoto(k, x, z) {
    var a = (k - 3) * 19 * Math.PI / 180, X3 = 14 * Math.sin(a) + x * Math.cos(a) + 0.6 * Math.sin(a), d = 14 * Math.cos(a) - x * Math.sin(a) + 0.6 * Math.cos(a) + 14.5, t = Math.tan(33.5 * Math.PI / 180);
    return [50 + 50 * X3 / d / t, 50 - ((2.6 + z - 4.7) / d / t * 1000 - 90) / 12.5];
  }
  function meiaLargura(z) { if (z <= RETO) return LARG / 2; return Math.max(0, Math.sqrt(Math.max(0, LARG * LARG - (z - RETO) * (z - RETO))) - LARG / 2); }
  function recorte(k, f) {
    var L = LUGAR[k], ate = f * ALT, E = [], D = [];
    NIVEIS.forEach(function (n) {
      var z = Math.min(n, ate), m = meiaLargura(z), e = naFoto(k, -m, z), d = naFoto(k, m, z);
      E.push(e); D.unshift(d);
    });
    return "polygon(" + E.concat(D).map(function (p) { return ((p[0] - L[0]) / L[2] * 100).toFixed(2) + "% " + ((p[1] - L[1]) / L[3] * 100).toFixed(2) + "%"; }).join(",") + ")";
  }

  // ---------- o progresso ----------
  function conta(i) { var c = calcularProgressoBloco(reinosDados[i]); return { lidas: c.lidas, total: c.total, f: c.total ? c.lidas / c.total : 0, completo: c.completo }; }
  function acesos() { var n = 0; for (var i = 0; i < 7; i++) if (conta(i).completo) n++; return n; }
  function nome(i) { return reinosDados[i].title.replace(/^[^\d]*\S+\s*—\s*/, "").trim(); }
  function indice(id) { for (var i = 0; i < reinosDados.length; i++) if (reinosDados[i].id === id) return i; return -1; }
  function runas(n) { return n + (n === 1 ? " runa" : " runas"); }
  function parado() { return menosMovimento() || document.documentElement.classList.contains("ex-menos-movimento"); }
  function som(tipo, id) { if (typeof somTocar === "function") somTocar(tipo, id); }
  function el(tag, classe, html) { var e = document.createElement(tag); if (classe) e.className = classe; if (html) e.innerHTML = html; return e; }
  function carregar(arquivo) { return new Promise(function (sim, nao) { var i = new Image(); i.alt = ""; i.decoding = "async"; i.onload = function () { sim(i); }; i.onerror = nao; i.src = P + arquivo + V; }); }
  function depoisDe(ms, fn) { var dono = s, t = setTimeout(function () { if (s === dono) fn(); }, ms); s.tempos.push(t); }

  // ---------- entrar e sair ----------
  function abrir(id, festa) {
    if (s) fechar(true);
    var raiz = el("div", "svt-cena svt-esperando"), quemAbriu = document.activeElement;
    raiz.id = "salao-vitrais";
    raiz.setAttribute("role", "dialog"); raiz.setAttribute("aria-modal", "true"); raiz.setAttribute("aria-label", "Salão dos Vitrais");
    raiz.innerHTML =
      '<div class="svt-rolagem" tabindex="-1"><div class="svt-palco"><div class="svt-foto" aria-hidden="true"></div><div class="svt-janelas"></div></div></div>' +
      '<canvas class="svt-ar" aria-hidden="true"></canvas>' +
      '<header class="svt-topo"><button type="button" class="svt-sair"><span aria-hidden="true">‹</span> Sair</button><h2>Salão dos Vitrais</h2><p class="svt-placar"></p></header>' +
      '<div class="svt-painel" aria-live="polite"></div>';
    document.body.appendChild(raiz);
    document.body.classList.add("svt-aberta");
    s = { raiz: raiz, foto: raiz.querySelector(".svt-foto"), rolagem: raiz.querySelector(".svt-rolagem"), painel: raiz.querySelector(".svt-painel"), quemAbriu: quemAbriu, camadas: [], nivel: [0, 0, 0, 0, 0, 0, 0], sel: -1, tempos: [], quadros: [], festa: festa || null, ar: null };
    raiz.querySelector(".svt-sair").addEventListener("click", function () { fechar(); });
    window.addEventListener("keydown", teclas, true);
    placar();
    montarJanelas();
    var dono = s, estreito = Math.max(window.innerWidth, window.innerHeight * 1.6) * (window.devicePixelRatio || 1) < 1500;
    carregar(estreito ? "base-p" : "base").then(function (img) {
      if (s !== dono) return;
      img.className = "svt-base"; s.foto.insertBefore(img, s.foto.firstChild);
      raiz.classList.remove("svt-esperando");
      arear();
      if (festa) comemorar(festa); else chegar(id);
    }, function () {
      if (s !== dono) return;
      fechar(true);
      if (!festa && typeof mostrarToast === "function") mostrarToast("O salão não abriu agora. Confira a internet e tente de novo.", "🏰");
    });
    raiz.tabIndex = -1; raiz.focus({ preventScroll: true });
  }
  function fechar(seco) {
    if (!s) return;
    var velho = s;
    s = null;
    velho.tempos.forEach(clearTimeout); velho.quadros.forEach(cancelAnimationFrame);
    if (velho.ar) velho.ar.parar();
    window.removeEventListener("keydown", teclas, true);
    document.body.classList.remove("svt-aberta");
    velho.raiz.classList.add("svt-saindo");
    if (seco || parado()) velho.raiz.remove(); else setTimeout(function () { velho.raiz.remove(); }, 320);
    X.atualizarPortal("salao");
    if (velho.quemAbriu && document.contains(velho.quemAbriu)) try { velho.quemAbriu.focus({ preventScroll: true }); } catch (e) {}
    if (velho.festa && velho.festa.depois) { var d = velho.festa.depois; velho.festa.depois = null; setTimeout(d, seco || parado() ? 0 : 260); }
  }
  function teclas(ev) {
    if (!s) return;
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); fechar(); return; }
    if ((ev.key === "ArrowLeft" || ev.key === "ArrowRight") && !s.festa) {
      ev.preventDefault();
      escolher(s.sel < 0 ? (ev.key === "ArrowRight" ? 0 : 6) : (s.sel + (ev.key === "ArrowRight" ? 1 : 6)) % 7, true);
      return;
    }
    if (ev.key === "Tab") { // o foco não sai do salão
      var l = Array.prototype.filter.call(s.raiz.querySelectorAll("button"), function (b) { return b.offsetParent !== null && !b.disabled; });
      if (!l.length) return;
      var i = l.indexOf(document.activeElement);
      if (ev.shiftKey ? i <= 0 : i === l.length - 1 || i < 0) { ev.preventDefault(); l[ev.shiftKey ? l.length - 1 : 0].focus(); }
    }
  }

  // ---------- os vitrais ----------
  function montarJanelas() {
    var lista = s.raiz.querySelector(".svt-janelas");
    s.botoes = [];
    for (var i = 0; i < 7; i++) (function (k) {
      var b = el("button", "svt-janela"), e = naFoto(k, -LARG / 2, 0), d = naFoto(k, LARG / 2, 0), t = naFoto(k, 0, ALT), c = conta(k);
      b.type = "button";
      b.style.cssText = "left:" + e[0].toFixed(2) + "%;width:" + (d[0] - e[0]).toFixed(2) + "%;top:" + t[1].toFixed(2) + "%;height:" + (Math.max(e[1], d[1]) - t[1] + 5.4).toFixed(2) + "%;--cor-reino:" + reinosDados[k].hex;
      b.setAttribute("aria-label", nome(k) + ": " + (c.completo ? "vitral aceso, " + runas(c.total) + " lidas" : c.lidas + " de " + runas(c.total) + " lidas"));
      b.innerHTML = '<span class="svt-placa' + (c.completo ? " svt-cheia" : "") + '" aria-hidden="true">' + (c.completo ? "aceso" : c.lidas + " de " + c.total) + "</span>";
      b.addEventListener("click", function () { if (!s.arrastou && !s.festa) { som("clique"); escolher(k); } });
      lista.appendChild(b); s.botoes.push(b);
    })(i);
  }
  function placar(texto) { s.raiz.querySelector(".svt-placar").innerHTML = texto || "<b>" + acesos() + "</b> de 7 acesos"; }
  // a luz do vitral k: "vidro" é o mesmo retrato, só que recortado na ogiva
  function camada(k) {
    if (s.camadas[k]) return s.camadas[k];
    var c = { vidro: null, luz: null, pronta: null }, dono = s;
    s.camadas[k] = c;
    c.pronta = carregar("luz-" + k).then(function (img) {
      if (s !== dono) return;
      var L = LUGAR[k];
      [["vidro", img], ["luz", img.cloneNode()]].forEach(function (p) {
        p[1].className = "svt-camada svt-" + p[0]; p[1].style.cssText = "left:" + L[0] + "%;top:" + L[1] + "%;width:" + L[2] + "%;height:" + L[3] + "%";
        s.foto.appendChild(p[1]); c[p[0]] = p[1];
      });
      c.luz.style.opacity = 0; c.vidro.style.clipPath = recorte(k, 0);
    }, function () {});
    return c;
  }
  // sobe a luz do vitral k até a fração f; cheio, abre o facho
  function acender(k, f, tempo, fim) {
    var c = camada(k), dono = s;
    c.pronta.then(function () {
      if (s !== dono || !c.vidro) { if (s === dono && fim) fim(); return; }
      var de = s.nivel[k], t0 = null;
      function por(v) { s.nivel[k] = v; c.vidro.style.clipPath = recorte(k, v); c.vidro.style.visibility = v > 0.002 ? "" : "hidden"; }
      function acabou() {
        por(f);
        c.luz.style.transitionDuration = c.vidro.style.transitionDuration = parado() ? "0s" : "1.3s";
        c.luz.style.opacity = f >= 0.999 ? 1 : 0; c.vidro.style.opacity = f >= 0.999 ? 0 : 1;
        s.botoes[k].classList.toggle("svt-acesa", f >= 0.999);
        if (fim) fim();
      }
      c.vidro.style.transitionDuration = "0s"; c.vidro.style.opacity = 1;
      if (parado() || !tempo) { acabou(); return; }
      (function passo(t) {
        if (s !== dono) return;
        if (t === undefined) { s.quadros.push(requestAnimationFrame(passo)); return; }
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / tempo), g = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        por(de + (f - de) * g);
        if (p < 1) requestAnimationFrame(passo); else acabou();
      })();
    });
  }
  function velas(liga) {
    var dono = s;
    if (!liga) { if (s.velas) s.velas.style.opacity = 0; return; }
    if (s.velas) { s.velas.style.opacity = 1; return; }
    carregar("festa").then(function (img) {
      if (s !== dono) return;
      img.className = "svt-camada svt-velas"; img.style.opacity = 0; s.foto.appendChild(img); s.velas = img;
      void img.offsetWidth; img.style.opacity = 1;
    }, function () {});
  }
  function mirar(k, seco) { // no celular a foto é mais larga que a tela: leva a vista até o vitral
    var r = s.rolagem, sobra = r.scrollWidth - r.clientWidth;
    if (sobra < 4) return;
    var x = naFoto(k, 0, 0)[0] / 100 * r.scrollWidth - r.clientWidth / 2;
    r.scrollTo({ left: Math.max(0, Math.min(sobra, x)), behavior: seco || parado() ? "auto" : "smooth" });
  }

  // ---------- a visita ----------
  function chegar(id) {
    var k = indice(id), todos = acesos() === 7, ultimo = 0, i, c;
    for (i = 0; i < 7; i++) if (conta(i).lidas) ultimo = i;
    mirar(k >= 0 ? k : todos ? 3 : ultimo, true);
    for (i = 0; i < 7; i++) { c = conta(i); if (c.f > 0) (function (n, f) { depoisDe(parado() ? 0 : 350 + n * 170, function () { acender(n, f, 700 + 700 * f); }); })(i, c.f); }
    if (todos) depoisDe(parado() ? 0 : 1500, function () { velas(true); });
    if (k >= 0) escolher(k, true); else apresentar();
  }
  function apresentar() {
    var n = obterRunasLidas().filter(function (id) { return !/^E/.test(id); }).length, a = acesos(), t = 0, j;
    for (j = 0; j < 7; j++) t += conta(j).total;
    s.painel.className = "svt-painel";
    if (a === 7) {
      s.painel.innerHTML = '<p>Os sete vitrais estão acesos, e foi você que acendeu cada pedaço. Toque num deles para ver de perto.</p><div class="svt-acoes"></div>';
      botao("Ver o grande final", function () { grandeFinal(); });
      if (concluiuTudo(obterEstadoJogo())) botao("Meu certificado", certificado, true);
      return;
    }
    s.painel.innerHTML = "<p>" + (n ? "Cada runa que você lê acende mais um pedaço do vitral do reino dela. Já são " + n + " de " + t + "." : "O salão está escuro, à espera de você. Cada runa lida acende um pedaço do vitral do reino dela.") + ' Toque num vitral.</p><div class="svt-acoes"></div>';
  }
  function botao(rotulo, acao, leve) {
    var b = el("button", "svt-botao" + (leve ? " svt-leve" : ""));
    b.type = "button"; b.textContent = rotulo; b.addEventListener("click", acao);
    s.painel.querySelector(".svt-acoes").appendChild(b);
    return b;
  }
  function escolher(k, focar) {
    s.sel = k;
    s.botoes.forEach(function (b, i) { b.classList.toggle("svt-escolhida", i === k); });
    mirar(k);
    if (focar) s.botoes[k].focus({ preventScroll: true });
    var c = conta(k), prox = reinosDados[k].subtemas.filter(function (r) { return !runaFoiLida(r.id); })[0], falta = c.total - c.lidas;
    s.painel.className = "svt-painel";
    s.painel.style.setProperty("--cor-reino", reinosDados[k].hex);
    s.painel.innerHTML = '<h3>' + escaparHTML(nome(k)) + '</h3><p>' + DIZERES[k] + '</p><p class="svt-conta"><span class="svt-barra" aria-hidden="true"><i style="width:' + (c.f * 100).toFixed(1) + '%"></i></span>' +
      (c.completo ? "Todas as " + c.total + " runas lidas" : c.lidas + " de " + runas(c.total) + (falta === 1 ? ": falta só uma para a luz atravessar" : "")) + '</p><div class="svt-acoes"></div>';
    if (prox) botao(c.lidas ? "Ler a próxima runa" : "Ler a primeira runa", function () { fechar(); abrirModalRuna(prox.id); });
    botao("Ir ao reino", function () { var id = reinosDados[k].id; fechar(true); if (window.trilhaReino && trilhaReino.aberta && trilhaReino.aberta() === id) return; irParaBloco(id); }, !!prox);
  }
  function certificado() { fechar(); abrirModalCertificado(); }

  // ---------- a festa do reino concluído ----------
  function festejar(ids, depois) {
    var k = indice(ids[0]);
    if (k < 0 || k > 6) return false;
    abrir(null, { k: k, depois: depois });
    return true;
  }
  function comemorar(f) {
    var k = f.k, c = conta(k), todos = acesos() === 7, i, antes;
    s.raiz.classList.add("svt-em-festa");
    mirar(k, true);
    placar("<b>" + (acesos() - 1) + "</b> de 7 acesos");
    for (i = 0; i < 7; i++) { antes = i === k ? (c.total - 1) / c.total : conta(i).f; if (antes > 0) acender(i, antes, 0); }
    s.botoes[k].classList.add("svt-escolhida");
    s.painel.innerHTML = "<p>A última runa do " + escaparHTML(nome(k)) + " foi lida...</p>";
    // a foto da luz pode demorar mais que a do salão: só começa quando ela chegar
    camada(k).pronta.then(function () {
      if (!s) return;
      depoisDe(parado() ? 300 : 1500, function () {
        som("reino", reinosDados[k].id);
        acender(k, 1, 1500, function () {
          som("conquista");
          placar();
          var p = s.botoes[k].querySelector(".svt-placa"); p.textContent = "aceso"; p.classList.add("svt-cheia");
          if (s.ar) s.ar.chuva(reinosDados[k].hex, naFoto(k, 0, ALT * 0.6), 70);
          s.painel.className = "svt-painel svt-vitoria";
          s.painel.style.setProperty("--cor-reino", reinosDados[k].hex);
          s.painel.innerHTML = "<h3>O vitral do " + escaparHTML(nome(k)) + " acendeu!</h3><p>" + DIZERES[k] + '</p><div class="svt-acoes"></div>';
          if (todos) { botao("Olhe os outros vitrais...", function () { grandeFinal(); }).focus({ preventScroll: true }); depoisDe(5200, function () { if (!s.final) grandeFinal(); }); }
          else botao(f.depois ? "Abrir o baú do reino" : "Continuar", function () { fechar(); }).focus({ preventScroll: true });
        });
      });
    });
  }

  // ---------- o grande final ----------
  function grandeFinal() {
    if (!s) return;
    s.final = true;
    var k, calma = parado();
    s.sel = -1; s.botoes.forEach(function (b) { b.classList.remove("svt-escolhida"); });
    s.raiz.classList.add("svt-em-festa", "svt-final");
    s.painel.className = "svt-painel svt-calado"; s.painel.innerHTML = "";
    velas(false);
    for (k = 0; k < 7; k++) { acender(k, 0, 0); }
    mirar(0);
    for (k = 0; k < 7; k++) (function (n) {
      depoisDe(calma ? 0 : 1500 + n * 750, function () { mirar(n); som("reino", reinosDados[n].id); acender(n, 1, 620); });
    })(k);
    depoisDe(calma ? 300 : 1500 + 7 * 750 + 500, function () {
      mirar(3); velas(true); som("conquista");
      if (s.ar) { s.ar.chuva(null, null, 220); depoisDe(1700, function () { if (s.ar) s.ar.chuva(null, null, 140); }); }
      depoisDe(calma ? 0 : 1500, function () {
        s.painel.className = "svt-painel svt-vitoria svt-grande";
        s.painel.style.setProperty("--cor-reino", "#d6af5c");
        var tudo = concluiuTudo(obterEstadoJogo());
        s.painel.innerHTML = "<h3>O Reino está de pé</h3><p>Sete reinos, " + runas(reinosDados.reduce(function (a, b) { return a + b.subtemas.length; }, 0)) + ", uma por uma. Quem olhar para este castelo à noite vai ver a sua luz." +
          (tudo ? "" : " Para o certificado de Mestre Rúnico, vença também o Julgamento de cada reino.") + '</p><div class="svt-acoes"></div>';
        var bau = s.festa && s.festa.depois, b;
        if (tudo && !bau) b = botao("Meu certificado", certificado);
        var c = botao(bau ? "Abrir o baú do reino" : "Voltar ao reino", function () { fechar(); }, !!b);
        (b || c).focus({ preventScroll: true });
        if (!bau) { s.festa = null; s.raiz.classList.remove("svt-em-festa"); }
      });
    });
  }

  // ---------- poeira de luz e papel dourado ----------
  function arear() {
    if (parado()) return;
    var tela = s.raiz.querySelector(".svt-ar"), c = tela.getContext("2d"), L, A, quadro = 0, antes = 0, po = [], papel = [], E = Math.min(2, window.devicePixelRatio || 1), i;
    if (!c) return;
    function medir() { L = tela.clientWidth; A = tela.clientHeight; tela.width = L * E; tela.height = A * E; }
    medir(); window.addEventListener("resize", medir);
    for (i = 0; i < 34; i++) po.push({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() * 1.5, v: 0.004 + Math.random() * 0.01, f: Math.random() * 6.3 });
    var CORES = reinosDados.slice(0, 7).map(function (b) { return b.hex; }).concat(["#ffd873", "#ffe9b0", "#d6a93c"]);
    function passo(t) {
      quadro = requestAnimationFrame(passo);
      var dt = Math.min(0.05, (t - antes) / 1000 || 0.016); antes = t;
      c.setTransform(E, 0, 0, E, 0, 0); c.clearRect(0, 0, L, A);
      po.forEach(function (p) {
        p.y -= p.v * dt; p.f += dt * 0.5; if (p.y < -0.02) p.y = 1.02;
        c.globalAlpha = 0.16 + 0.22 * (1 + Math.sin(p.f * 2)) / 2; c.fillStyle = "#ffe2a4";
        c.beginPath(); c.arc((p.x + Math.sin(p.f) * 0.012) * L, p.y * A, p.r, 0, 6.3); c.fill();
      });
      papel = papel.filter(function (p) { return p.y < A + 30; });
      papel.forEach(function (p) {
        p.vy += (p.teto - p.vy) * Math.min(1, dt * 1.6); p.vx *= 1 - dt * 0.9; p.x += (p.vx + Math.sin(p.g) * 26) * dt; p.y += p.vy * dt; p.g += p.vg * dt;
        c.save(); c.globalAlpha = 0.95; c.translate(p.x, p.y); c.rotate(p.g * 0.6); c.scale(1, Math.cos(p.g * 1.7)); c.fillStyle = p.cor; c.fillRect(-p.l / 2, -p.a / 2, p.l, p.a); c.restore();
      });
    }
    quadro = requestAnimationFrame(passo);
    s.ar = {
      // hex e lugar: sai do vitral; sem eles, cai do teto na tela toda
      chuva: function (hex, lugar, n) {
        var r = s.rolagem, w = r.scrollWidth, palco = s.raiz.querySelector(".svt-palco").getBoundingClientRect(), x = lugar ? lugar[0] / 100 * w - r.scrollLeft : 0, y = lugar ? palco.top + lugar[1] / 100 * palco.height : 0;
        for (var i = 0; i < n; i++) {
          var a = Math.random() * 6.3, f = 60 + Math.random() * 240;
          papel.push({ x: lugar ? x : Math.random() * L, y: lugar ? y : -20 - Math.random() * A * 0.7, vx: lugar ? Math.cos(a) * f : (Math.random() - 0.5) * 40, vy: lugar ? Math.sin(a) * f - 120 : 60, teto: 70 + Math.random() * 90, g: Math.random() * 6, vg: 1.5 + Math.random() * 3, l: 5 + Math.random() * 6, a: 8 + Math.random() * 7, cor: hex && Math.random() < 0.5 ? hex : hex ? CORES[7 + i % 3] : CORES[i % CORES.length] });
        }
      },
      parar: function () { cancelAnimationFrame(quadro); window.removeEventListener("resize", medir); }
    };
  }

  // ---------- as portas de entrada ----------
  function portaDoCastelo() {
    var secao = document.querySelector(".horizonte-reino"), legenda = secao && secao.querySelector(".horizonte-legenda");
    if (!legenda || secao.querySelector(".svt-entrada")) return;
    var b = criarBotao("Entrar no castelo", function () { abrir(); }, "svt-entrada");
    legenda.after(b);
  }
  X.adicionarPortal({
    id: "salao", icone: "🏰", titulo: "Salão dos Vitrais",
    texto: "Entre no castelo do reino. Cada runa que você lê acende mais um pedaço destes sete vitrais.",
    rotuloBotao: "Entrar no castelo", abrir: function () { abrir(); },
    progresso: function () { var n = acesos(); return n ? n + " de 7 vitrais acesos" : "Sete vitrais à espera de luz"; }
  });
  depoisDeRodar("aposRenderizarBlocos", function () { portaDoCastelo(); X.atualizarPortal("salao"); });
  document.addEventListener("DOMContentLoaded", portaDoCastelo);
  window.addEventListener("load", portaDoCastelo);

  window.salaoVitrais = { abrir: abrir, fechar: fechar, festejar: festejar, grandeFinal: grandeFinal, escolher: escolher, aberto: function () { return !!s; }, estado: function () { return s; }, recorte: recorte };
})();
