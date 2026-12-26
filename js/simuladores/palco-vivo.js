/**
 * palco-vivo.js — O PALCO DOS SIMULADORES QUE SE MEXEM (26/12/2026)
 *
 * As peças de montar da segunda geração de simuladores (js/simuladores/vivos/).
 * Usa a moldura, os sliders e os botões de sempre (simuladores-runas.js) e acrescenta:
 *
 *   PV.cena(painel, cfg)   a moldura com um cenário de foto (cfg.fundo) e os desafios com estrela (cfg.estrelas)
 *   m.tela()               uma camada de desenho que se redesenha sem recriar nada (T.ret, T.lin, T.cam, T.img, T.seta...)
 *   m.laco(fn)             chama fn(t, dt, parado) a cada quadro enquanto o simulador está na tela
 *   m.suave(obj, k, v, dt) leva um número até o valor novo aos poucos (pula direto para quem pediu menos movimento)
 *   m.acao(cfg, fn)        botão de acontecimento ("Rajada!", "Soltar", "Tempestade")
 *   m.pos                  poeira, pedrinhas e faíscas
 *   PV.vida(m, cfg)        põe uma cena viva em cima do gráfico de uma runa de cálculo (vivos/calculo.js)
 *   m.estrela(i, fala)     acende a estrela i (0 é a Missão do painel)
 *
 * Quem pediu menos movimento vê a mesma cena parada, já no resultado final: todo
 * controle continua mudando o desenho. As estrelas ficam em
 * "borgestravel_estrelas_simuladores" (chave nova, não mexe nas antigas).
 * Ordem no index.html: simuladores-runas.js, runas/*.js, este arquivo, vivos/*.js.
 * CSS: estilos/palco-vivo.css. Tirar estas linhas devolve os simuladores de antes.
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS, CR = window.cenasReais;
  if (!R || !CR || !CR.fundo) return;
  var p = R.pecas, el = p.el, n1 = p.n1, CHAVE = "borgestravel_estrelas_simuladores";

  // ---------- estrelas guardadas ----------
  function lerEstrelas() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
  function guardarEstrela(id, i) {
    var t = lerEstrelas(), a = t[id] || 0; if (a & (1 << i)) return; t[id] = a | (1 << i);
    try { localStorage.setItem(CHAVE, JSON.stringify(t)); } catch (e) {}
  }
  function parado() { return typeof menosMovimento === "function" && menosMovimento() || document.documentElement.classList.contains("ex-menos-movimento"); }
  function som(nome) { try { if (typeof somTocar === "function") somTocar(nome); } catch (e) {} }

  // ---------- luz e sombra das peças (uma vez só por página) ----------
  function luzes() {
    if (document.getElementById("pvLuzV")) return;
    var s = document.createElement("div"); s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    var d = el("defs", null, el("svg", { width: 0, height: 0, focusable: "false" }, s));
    [["pvLuzV", 0, 1, [[0, "#fff", 0.42], [0.14, "#fff", 0.08], [0.6, "#000", 0.04], [1, "#000", 0.42]]],
      ["pvLuzH", 1, 0, [[0, "#fff", 0.34], [0.2, "#fff", 0.12], [0.6, "#000", 0.06], [1, "#000", 0.44]]],
      ["pvAguaV", 0, 1, [[0, "#c9f0f2", 0.75], [0.12, "#5fb0b8", 0.7], [1, "#154b57", 0.88]]],
      ["pvFogo", 0, 1, [[0, "#ffd25e", 0], [0.5, "#ff9b2e", 0.75], [1, "#fff0a8", 0.95]]],
      ["pvCeuFrio", 0, 1, [[0, "#6f94c4", 0.62], [1, "#dfeaf6", 0.3]]],
      ["pvCeuQuente", 0, 1, [[0, "#ff9a3d", 0.45], [1, "#ffd98a", 0.12]]]].forEach(function (g) {
      var e = el("linearGradient", { id: g[0], x1: 0, y1: 0, x2: g[1], y2: g[2] }, d);
      g[3].forEach(function (q) { el("stop", { offset: q[0], "stop-color": q[1], "stop-opacity": q[2] }, e); });
    });
    var r = el("radialGradient", { id: "pvChao" }, d);
    [[0, 0.6], [0.55, 0.34], [1, 0]].forEach(function (q) { el("stop", { offset: q[0], "stop-color": "#0d0905", "stop-opacity": q[1] }, r); });
    document.body.appendChild(s);
  }

  // ---------- a camada que se redesenha: cada peça tem um nome e é reaproveitada ----------
  function tela(pai, clip) {
    var g = el("g", clip ? { "clip-path": clip } : null, pai), pecas = {}, vez = 0;
    var T = {
      g: g,
      ini: function () { vez++; return T; },
      fim: function () { for (var k in pecas) if (pecas[k]._v !== vez && !pecas[k]._o) { pecas[k]._o = true; pecas[k].style.display = "none"; } },
      p: function (k, tag, at, extra) {
        var e = pecas[k];
        if (!e) { e = pecas[k] = el(tag, null, g); e._a = {}; }
        if (e._o) { e._o = false; e.style.display = ""; }
        e._v = vez;
        [at, extra].forEach(function (o) { for (var a in o) { var v = o[a]; if (typeof v === "number") v = Math.round(v * 100) / 100; if (v == null || e._a[a] === v) continue; e._a[a] = v; e.setAttribute(a, v); } });
        return e;
      },
      ret: function (k, x, y, w, h, extra) { return T.p(k, "rect", { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h) }, extra); },
      lin: function (k, x1, y1, x2, y2, cor, esp, extra) { return T.p(k, "line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: cor, "stroke-width": esp }, extra); },
      cam: function (k, d, extra) { return T.p(k, "path", { d: d }, extra); },
      cir: function (k, x, y, r, extra) { return T.p(k, "circle", { cx: x, cy: y, r: Math.max(0, r) }, extra); },
      eli: function (k, x, y, rx, ry, extra) { return T.p(k, "ellipse", { cx: x, cy: y, rx: Math.max(0, rx), ry: Math.max(0, ry) }, extra); },
      img: function (k, nome, x, y, w, h, extra) { return T.p(k, "image", { href: nome.indexOf("/") < 0 ? CR.arq(nome) : nome, x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), preserveAspectRatio: "none" }, extra); },
      txt: function (k, x, y, t, extra) { var e = T.p(k, "text", { x: x, y: y, class: "pv-t" }, extra); if (e._t !== t) { e._t = t; e.textContent = t; } return e; },
      // peça de um material de verdade, com a luz do alto (ou de lado, nas peças em pé)
      bloco: function (k, x, y, w, h, mat, extra) {
        T.ret(k, x, y, w, h, Object.assign({ class: "pv-m pv-" + mat }, extra));
        T.ret(k + "~", x, y, w, h, Object.assign({ fill: h > w * 1.3 ? "url(#pvLuzH)" : "url(#pvLuzV)", "pointer-events": "none" }, extra && { transform: extra.transform, rx: extra.rx, opacity: extra.opacity }));
      },
      forma: function (k, d, mat, extra, lado) { T.cam(k, d, Object.assign({ class: "pv-m pv-" + mat }, extra)); T.cam(k + "~", d, Object.assign({ fill: lado ? "url(#pvLuzH)" : "url(#pvLuzV)" }, extra && { transform: extra.transform, opacity: extra.opacity })); },
      sombra: function (k, x, y, rx, ry, op) { T.eli(k, x, y, rx, ry || 5, { fill: "url(#pvChao)", opacity: op == null ? 1 : op }); },
      seta: function (k, x1, y1, x2, y2, cor, larg, extra) {
        var L = Math.hypot(x2 - x1, y2 - y1);
        if (L < 2) return T.cam(k, "M0 0", { opacity: 0 });
        var a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a), q = Math.min(L * 0.62, 6 + larg * 1.9), h = larg / 2, b = q * 0.62, m = L - q;
        function P(u, v) { return n1(x1 + u * c - v * s) + " " + n1(y1 + u * s + v * c); }
        return T.cam(k, "M" + P(0, -h) + "L" + P(m, -h) + "L" + P(m, -b) + "L" + P(L, 0) + "L" + P(m, b) + "L" + P(m, h) + "L" + P(0, h) + "Z", Object.assign({ fill: cor, class: "pv-seta", opacity: 1 }, extra));
      },
      cota: function (k, x1, y1, x2, y2) { // linha de medida com tracinhos nas pontas
        var a = Math.atan2(y2 - y1, x2 - x1), px = Math.sin(a) * 5, py = -Math.cos(a) * 5;
        T.cam(k, "M" + n1(x1 + px) + " " + n1(y1 + py) + "L" + n1(x1 - px) + " " + n1(y1 - py) + "M" + n1(x1) + " " + n1(y1) + "L" + n1(x2) + " " + n1(y2) + "M" + n1(x2 + px) + " " + n1(y2 + py) + "L" + n1(x2 - px) + " " + n1(y2 - py), { class: "pv-cota" });
      },
      // gráfico pequeno numa folha: curva(s), limite tracejado e o ponto de agora
      grafico: function (k, x, y, w, h, o) {
        T.ret(k + "f", x, y, w, h, { class: "pv-folha", rx: 3 });
        var L = x + 13, B = y + h - 15, W = w - 22, H = h - 36;
        function X(v) { return L + p.limitar(v / o.xm, 0, 1) * W; } function Y(v) { return B - p.limitar(v / o.ym, 0, 1.04) * H; }
        T.cam(k + "e", "M" + L + " " + (y + 17) + "V" + B + "H" + (x + w - 6), { fill: "none", stroke: "#4a3320", "stroke-width": 1.4 });
        if (o.limite != null) T.lin(k + "l", L, Y(o.limite), x + w - 7, Y(o.limite), "#c62828", 1.3, { "stroke-dasharray": "4 3" });
        (o.curvas || []).forEach(function (c, i) { T.cam(k + "c" + i, "M" + c.pts.map(function (q) { return n1(X(q[0])) + " " + n1(Y(q[1])); }).join("L"), { fill: "none", stroke: c.cor || "#0b6f7a", "stroke-width": c.esp || 2.2, "stroke-linejoin": "round", "stroke-linecap": "round" }); });
        if (o.atual) T.cir(k + "p", X(o.atual[0]), Y(o.atual[1]), 4.4, { fill: o.cor || "#c75b12", stroke: "#fff8e6", "stroke-width": 1.6 });
        if (o.ty) T.txt(k + "ty", x + 6, y + 12, o.ty, { class: "pv-t pv-mini" });
        if (o.tx) T.txt(k + "tx", x + w - 6, y + h - 4, o.tx, { class: "pv-t pv-mini", "text-anchor": "end" });
      },
    };
    return T;
  }

  // ---------- poeira, pedrinhas, gotas e faíscas ----------
  function particulas(pai) {
    var T = tela(pai), v = [], n = 0;
    return {
      jogar: function (o) { // {x,y,n,vx,vy,abre,g,vida,r,cor,forma}
        if (parado()) return;
        for (var i = 0; i < (o.n || 1); i++) {
          if (v.length > 90) v.shift();
          var a = (Math.random() - 0.5) * (o.abre || 1);
          v.push({ k: "p" + (n++ % 95), x: o.x + (Math.random() - 0.5) * (o.lx || 6), y: o.y + (Math.random() - 0.5) * (o.ly || 4), vx: (o.vx || 0) + a * 60, vy: (o.vy || 0) * (0.6 + Math.random() * 0.8), g: o.g == null ? 260 : o.g, t: 0, vida: (o.vida || 1) * (0.7 + Math.random() * 0.6), r: (o.r || 3) * (0.6 + Math.random() * 0.8), cor: Array.isArray(o.cor) ? o.cor[Math.floor(Math.random() * o.cor.length)] : o.cor || "#b8a284", op: o.op == null ? 0.8 : o.op, inc: o.incha || 0, y1: o.chao || 9999 });
        }
      },
      passo: function (dt) {
        T.ini();
        v = v.filter(function (q) { q.t += dt; return q.t < q.vida; });
        v.forEach(function (q) {
          q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > q.y1) { q.y = q.y1; q.vx *= 0.7; q.vy *= -0.25; }
          T.cir(q.k, q.x, q.y, q.r + q.inc * q.t, { fill: q.cor, opacity: Math.round(q.op * (1 - q.t / q.vida) * 100) / 100 });
        });
        T.fim();
      },
      limpar: function () { v = []; T.ini(); T.fim(); },
      vivas: function () { return v.length; },
    };
  }

  function cena(painel, cfg) {
    luzes(); if (CR.materiais) CR.materiais();
    cfg.larg = 600;
    var m = p.moldura(painel, cfg), svg = m.svg, palco = svg.parentNode;
    m.raiz.classList.add("pv-sim"); palco.classList.add("sv-pintada", "sv-real", "pv-palco");
    // cenário: [nome, y, altura, x, largura]; a foto cobre a cena toda
    var f = [].concat(cfg.fundo), h = f[2] || 290, larg = f[4] || 600;
    svg.style.background = cfg.cor || "linear-gradient(#cfdde2,#b9b08a)";
    var gF = el("g", { class: "cr-cenario pv-fundo" }, svg);
    if (f[0]) { var im = el("image", { href: CR.fundo(f[0]), x: f[3] || 0, y: f[1] || 0, width: larg, height: h, preserveAspectRatio: "none" }, gF); im.addEventListener("error", function () { im.remove(); }); }
    m.fundo = gF;
    return animar(m, cfg, palco);
  }

  // ---------- a obra de verdade em cima do gráfico (runas de cálculo) ----------
  // Aumenta a cena para cima em cfg.alto e desce o desenho que já existia (cfg.desce). A faixa nova é uma cena viva como as outras.
  function vida(m, cfg) {
    luzes(); if (CR.materiais) CR.materiais();
    var svg = m.svg, palco = svg.parentNode, H = cfg.alto || 200, vb = svg.getAttribute("viewBox").split(" ").map(Number);
    svg.setAttribute("viewBox", "0 0 600 " + (vb[3] + H)); palco.style.aspectRatio = "600 / " + (vb[3] + H);
    m.raiz.classList.add("pv-sim"); palco.classList.add("pv-palco", "pv-comgrafico");
    cfg.desce.setAttribute("transform", "translate(0 " + H + ")");
    var nota = m.raiz.querySelector(".sr-nota"); if (nota && cfg.nota) nota.insertAdjacentHTML("beforeend", " " + cfg.nota);
    m.svg = svg; animar(m, cfg, palco);
    var rec = m.recorte("M0 0H600V" + H + "H0Z"); m.tela = function (clip) { return tela(svg, clip || rec.url); }; m.particulas = function () { return particulas(el("g", { "clip-path": rec.url }, svg)); };
    m.fundoVivo = m.tela(); m.cenario = function (T, k, nome, y, h, x, w, op) { return T.img(k, CR.fundo(nome), x || 0, y || 0, w || 600, h || 290, { opacity: op == null ? 1 : op }); };
    m.beira = function (T) { T.lin("beira", 0, H, 600, H, "#4a3320", 3); };
    return m;
  }

  function animar(m, cfg, palco) {
    var svg = m.svg;
    m.camada = function () { return el("g", null, svg); };
    m.tela = function (clip) { return tela(svg, clip); };
    m.recorte = function (d) { var id = p.novoId("pvc"), c = el("clipPath", { id: id }, svg.querySelector("defs")); m.recortes = m.recortes || {}; var e = el("path", { d: d }, c); return { url: "url(#" + id + ")", el: e }; };
    m.particulas = function () { return particulas(svg); };
    m.som = som; m.parado = parado;
    m.suave = function (o, k, alvo, dt, tau) { if (o[k] == null || isNaN(o[k]) || parado() || !dt) { if (o[k] == null || parado()) o[k] = alvo; return o[k]; } o[k] += (alvo - o[k]) * (1 - Math.exp(-dt / (tau || 0.18))); if (Math.abs(alvo - o[k]) < 1e-4 * (1 + Math.abs(alvo))) o[k] = alvo; return o[k]; };

    // ---------- o relógio da cena ----------
    var quadros = [], ultimo = 0, t = 0, rodando = false;
    function um(dt, par) { quadros.forEach(function (fn) { try { fn(t, dt, par); } catch (e) { if (typeof console !== "undefined") console.error("Simulador " + cfg.id + ":", e); quadros = []; } }); }
    function bate(agora) {
      if (!svg.isConnected || !quadros.length) { rodando = false; return; }
      if (parado()) { rodando = false; um(0, true); return; }
      requestAnimationFrame(bate);
      var dt = Math.min((agora - (ultimo || agora)) / 1000, 0.05);
      if (palco.offsetParent === null) { ultimo = agora; return; }
      if (dt < 0.012 && ultimo) return; // telas de 120 Hz: 60 quadros bastam
      ultimo = agora; t += dt; um(dt, false);
    }
    m.acordar = function () { if (parado()) { um(0, true); return; } if (!rodando && typeof requestAnimationFrame === "function") { rodando = true; ultimo = 0; requestAnimationFrame(bate); } };
    // começa quando o painel entra na página; se não entrar, não gasta nada
    m.laco = function (fn) {
      quadros.push(fn); um(0, true);
      var tenta = 0; (function espera() { if (svg.isConnected) return m.acordar(); if (tenta++ < 200) setTimeout(espera, 30); })();
    };

    // ---------- controles ----------
    m.slider = function (c) { return p.slider(m, c); };
    m.chave = function (c) { return p.chave(m, c); };
    m.escolha = function (c) { return p.escolha(m, c); };
    m.acao = function (c, fn) {
      var b = document.createElement("button"); b.type = "button"; b.id = c.id; b.className = "sr-chave pv-acao"; b.innerHTML = c.rotulo;
      b.addEventListener("click", function () { if (!b.disabled) fn(b); });
      m.controles.appendChild(b); return b;
    };
    m.mostra = function (controle, sim) { var c = controle.closest ? controle.closest(".sr-slider") || controle : controle; c.hidden = !sim; };
    m.placar = function (l) { p.mostrar(m, l); };
    m.diz = function (tipo, txt) { p.veredito(m, tipo, txt); };
    m.aoMudar = function (fn) { p.aoMudar(m, function () { fn(); m.acordar(); }); };

    porEstrelas(m, cfg.id, cfg.estrelas, palco);
    return m;
  }

  // ---------- as três estrelas (serve também para as cenas feitas na moldura antiga) ----------
  function porEstrelas(m, id, lista, palco) {
    lista = lista || []; palco = palco || m.svg.parentNode;
    var total = lista.length + 1, ganhas = {}, itens = [];
    var placa = document.createElement("span"); placa.className = "pv-estrelas"; var salto = document.createElement("div"); salto.className = "pv-ganhou"; salto.textContent = "★"; salto.setAttribute("aria-hidden", "true"); palco.appendChild(salto);
    function contar() { var g = lerEstrelas()[id] || 0, s = ""; for (var i = 0; i < total; i++) s += g & (1 << i) ? "★" : "☆"; placa.textContent = s; }
    if (lista.length) {
      var caixa = document.createElement("div"); caixa.className = "pv-desafios";
      caixa.innerHTML = '<p class="pv-desafios-tit">Mais ' + (lista.length === 1 ? "um desafio" : lista.length + " desafios") + "</p>";
      lista.forEach(function (q) { var d = document.createElement("p"); d.className = "pv-desafio"; d.innerHTML = '<span class="pv-ponto" aria-hidden="true">☆</span> <span>' + q + "</span>"; caixa.appendChild(d); itens.push(d); });
      caixa.firstChild.appendChild(placa); m.missao.after(caixa);
    }
    contar();
    m.estrela = function (i, fala) {
      if (ganhas[i]) return; ganhas[i] = true;
      if (i === 0) p.cumprir(m, fala);
      else { var d = itens[i - 1]; d.classList.add("pv-feito"); d.querySelector(".pv-ponto").textContent = "★"; var s = document.createElement("span"); s.className = "pv-fala"; s.setAttribute("role", "status"); s.textContent = fala; d.appendChild(s); }
      guardarEstrela(id, i); contar();
      salto.classList.remove("pv-brilha"); void salto.offsetWidth; salto.classList.add("pv-brilha"); som("acerto");
    };
  }

  // contas que vários usam
  var util = {
    // forma de uma viga (ou tabuleiro) entortada: y(u) é o eixo, u de 0 a 1
    faixa: function (x0, x1, y, h, n) {
      n = n || 24; var a = [], b = [];
      for (var i = 0; i <= n; i++) { var u = i / n, x = x0 + (x1 - x0) * u, d = (y(Math.min(1, u + 0.01)) - y(Math.max(0, u - 0.01))) / ((x1 - x0) * 0.02), c = 1 / Math.sqrt(1 + d * d), yy = y(u); a.push(n1(x + d * c * h / 2) + " " + n1(yy - c * h / 2)); b.unshift(n1(x - d * c * h / 2) + " " + n1(yy + c * h / 2)); }
      return "M" + a.join("L") + "L" + b.join("L") + "Z";
    },
    linha: function (pts) { return "M" + pts.map(function (q) { return n1(q[0]) + " " + n1(q[1]); }).join("L"); },
    sorteio: function (s) { s = (s * 7919 + 104729) % 2147483647; for (var k = 0; k < 4; k++) s = (s * 16807) % 2147483647; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; },
    mistura: function (a, b, k) { k = p.limitar(k, 0, 1); function h(c, i) { return parseInt(c.substr(1 + i * 2, 2), 16); } return "rgb(" + [0, 1, 2].map(function (i) { return Math.round(h(a, i) + (h(b, i) - h(a, i)) * k); }).join(",") + ")"; },
  };
  window.PV = { cena: cena, vida: vida, calculos: {}, porEstrelas: porEstrelas, util: util, fmt: p.fmt, limitar: p.limitar, n1: n1, registrar: R.registrar, estrelas: lerEstrelas, CHAVE: CHAVE, TRACAO: "#d32f2f", COMPRESSAO: "#0b6fa5", FORCA: "#c75b12", PESO: "#5a4228" };
})();
