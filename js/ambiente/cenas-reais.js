/* =====================================================================
 * cenas-reais.js — cenários REALISTAS dos simuladores das runas.
 *
 * Cada lugar (vale, canteiro, oficina) foi montado em 3D e fotografado; as
 * imagens ficam em imagens/cenas/. Este arquivo só põe a imagem atrás do
 * desenho e "veste" as peças que ensinam (galhos, água, aço, saco, tábua).
 *
 * Ele NÃO faz conta nenhuma: lê a posição que o simulador já calculou e
 * coloca a peça realista no mesmo lugar. Setas, números e medidores são os
 * do simulador. Se a imagem não carregar, volta o cenário pintado.
 *
 * Quem chama: cenasRunas.pintar() (js/ambiente/cenas-runas.js).
 * Para tirar: apague a linha deste arquivo e a do pintura-9 no index.html.
 * ===================================================================== */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", vez = 0;
  var PASTA = "imagens/cenas/" + (window.ESTILO_CENA || ""), VERSAO = "?fr=44";
  function celular() { return window.matchMedia && window.matchMedia("(max-width: 600px)").matches; }
  function fundo(nome) { return PASTA + nome + (celular() ? "-p" : "") + ".webp" + VERSAO; }
  function arq(nome) { return PASTA + nome + ".webp" + VERSAO; }

  function el(tag, at, pai) {
    var e = document.createElementNS(NS, tag);
    por(e, at); if (pai) pai.appendChild(e);
    return e;
  }
  function por(e, at) { for (var k in at) if (at[k] != null) e.setAttribute(k, at[k]); return e; }
  function n(v) { return Math.round(v * 100) / 100; }
  function img(nome, x, y, w, h, pai, at) {
    var e = el("image", { x: n(x), y: n(y), width: n(w), height: n(h), href: nome, preserveAspectRatio: "none" }, pai);
    return at ? por(e, at) : e;
  }
  function num(e, a) { return parseFloat(e.getAttribute(a)) || 0; }
  function pontos(d) { return (d.match(/-?\d+(\.\d+)?/g) || []).map(Number); }
  function deg(defs, id, paradas, at) {
    var g = el("linearGradient", at, defs); g.id = id;
    paradas.forEach(function (p) { el("stop", { offset: p[0], "stop-color": p[1], "stop-opacity": p[2] == null ? 1 : p[2] }, g); });
  }
  function recorte(defs, id) { var c = el("clipPath", { id: id }, defs); return el("path", null, c); }
  function sombra(defs, id) {
    var g = el("radialGradient", { id: id }, defs);
    [[0, 0.62], [0.55, 0.36], [1, 0]].forEach(function (p) { el("stop", { offset: p[0], "stop-color": "#0d0905", "stop-opacity": p[1] }, g); });
  }

  /* Cada cena: alt = altura do desenho; fundo = imagem de trás; montar(defs, camada, svg, i) devolve
     a função que reposiciona as peças toda vez que o simulador se redesenha. */
  var CENAS = {
    // 1.4 — a represa: o vale, o lago que sobe e desce, a parede de galhos e o fundo do poço
    "1.4": { alt: 260, fundo: "vale", montar: function (defs, g, svg, i) {
      var HOR = 78, FUNDO = 225, CX = 300, LONGE = 0.25; // linha do horizonte, chão, meio e o encolhimento da outra margem
      var rBeira = recorte(defs, i + "rb"), rLago = recorte(defs, i + "rl"), rPoco = recorte(defs, i + "rp"), rParede = recorte(defs, i + "rg"), rTopo = recorte(defs, i + "rt");
      sombra(defs, i + "s");
      deg(defs, i + "raso", [[0, "#d8f3ea", 0.55], [0.18, "#7fc4b8", 0.18], [0.6, "#0d3a3a", 0], [1, "#07211f", 0.35]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      deg(defs, i + "volume", [[0, "#000", 0.25], [0.12, "#ffe2b0", 0.10], [0.6, "#ffe2b0", 0.06], [1, "#000", 0.32]], { x1: 0, y1: 0, x2: 1, y2: 0.25 });
      deg(defs, i + "bruma", [[0, "#c9d6d2", 0.5], [1, "#c9d6d2", 0]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      deg(defs, i + "some", [[0, "#000"], [0.45, "#fff"]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      var masc = el("mask", { id: i + "m", maskUnits: "userSpaceOnUse", x: 0, y: 60, width: 600, height: 60 }, defs), faixa = el("rect", { x: 0, width: 600, height: 24, fill: "url(#" + i + "some)" }, masc);
      var g1 = el("g", { "clip-path": "url(#" + i + "rb)" }, g), beira = img(fundo("lago"), 0, 0, 600, 260, el("g", { mask: "url(#" + i + "m)" }, g1));
      var g2 = el("g", { "clip-path": "url(#" + i + "rl)" }, g), lago = img(fundo("lago"), 0, 0, 600, 260, g2);
      var g3 = el("g", { "clip-path": "url(#" + i + "rp)" }, g); img(arq("poco"), -20, 35, 425, 190, g3); var tom = el("rect", { x: 0, width: 600, fill: "url(#" + i + "raso)" }, g3);
      var chao = el("ellipse", { fill: "url(#" + i + "s)" }, g);
      deg(defs, i + "entra", [[0, "#dff7f1", 0.95], [0.1, "#4fa79c", 0.96], [1, "#1f6f69", 0.97]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      var fresta = el("path", { fill: "url(#" + i + "entra)", opacity: 0 }, g), corpo = el("g", { class: "cre-tomba" }, g);
      var g5 = el("g", { "clip-path": "url(#" + i + "rt)" }, corpo), topoI = img(arq("galhos"), 300, 60, 240, 62, g5), topoS = el("path", { fill: "url(#" + i + "bruma)" }, g5);
      var g4 = el("g", { "clip-path": "url(#" + i + "rg)" }, corpo); img(arq("galhos"), 322, 47, 260, 180, g4); var luz = el("path", { fill: "url(#" + i + "volume)" }, g4);
      var fio = el("path", { fill: "none", stroke: "#f2fffb", "stroke-width": 1.5, "stroke-opacity": 0.8, "stroke-linecap": "round" }, g);
      function atras(p) { return [CX + (p[0] - CX) * LONGE, HOR + (p[1] - HOR) * LONGE]; }
      function linha(ps) { return "M" + ps.map(function (p) { return n(p[0]) + " " + n(p[1]); }).join("L") + "Z"; }
      function roida(a, b, s) { // borda irregular, como pontas de galho (no máximo 2 px para fora da medida)
        var r = [], L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.max(2, Math.round(L / 5)), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L;
        for (var k = 0; k <= q; k++) { var t = k / q, d = (k % 2 ? 1.6 : -0.9) * (0.6 + 0.4 * Math.sin(k * 7.3 + s)); r.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d]); }
        return r;
      }
      return function () {
        var r = svg.querySelector(".sr-represa"), a = svg.querySelector(".sr-agua"); if (!r || !a || !r.getAttribute("d")) return;
        var p = pontos(r.getAttribute("d")), w = pontos(a.getAttribute("d")); // [DX,chão, topoE,yTopo, topoD,yTopo, baseD,chão] e [0,chão,yÁgua,xParede,...]
        var pe = [p[0], p[1]], tE = [p[2], p[3]], tD = [p[4], p[5]], bD = [p[6], p[7]], y = w[2], x = w[3];
        var k = (y - HOR) / 72, margem = HOR + (y - HOR) * LONGE, xf = atras([x, y])[0];
        por(faixa, { y: n(margem - 20) }); por(beira, { transform: "translate(0 " + n(margem - 96) + ")" });
        // com o lago quase cheio, a outra ponta da parede some atrás dela e o junco vai até a parede; senão ele rareia até a ponta
        var fim = tE[1] <= HOR ? x : xf + 5, junco = [[0, margem - 24]];
        if (tE[1] <= HOR) junco.push([fim, margem - 24]); else for (var q = 0; q <= 13; q++) junco.push([fim - 46 + q * 3.5, margem - 24 + 22 * Math.pow(q / 13, 1.6) + (q % 2 ? 2.6 : -1.4)]);
        por(rBeira, { d: linha(junco.concat([[fim, margem + 1], [0, margem + 1]])) });
        por(lago, { transform: "translate(0 " + n(HOR * (1 - k)) + ") scale(1 " + n(k) + ")" });
        por(rLago, { d: linha([[0, Math.min(margem, y)], [xf, margem], [x, y], [0, y]]) });
        por(rPoco, { d: a.getAttribute("d") }); por(tom, { y: n(y), height: n(FUNDO - y) });
        por(fio, { d: "M0 " + n(y) + "H" + n(x) });
        por(corpo, { transform: r.getAttribute("transform") || "" });
        por(rParede, { d: linha(roida(pe, tE, 1).concat(roida(tE, tD, 2), roida(tD, bD, 3))) }); por(luz, { d: r.getAttribute("d") });
        // quando a parede tomba, a água entra pela fresta que se abriu
        var gira = corpo.transform.baseVal.numberOfItems ? corpo.transform.baseVal.consolidate().matrix : null;
        function girado(q) { return [gira.a * q[0] + gira.c * q[1] + gira.e, gira.b * q[0] + gira.d * q[1] + gira.f]; }
        if (gira) {
          var u = girado(tE), v = girado(pe), f = Math.max(0, Math.min(1, (v[1] - y - 26) / (v[1] - u[1])));
          por(fresta, { d: "M" + n(x - 0.5) + " " + n(y) + "Q" + n((x + u[0]) / 2) + " " + n(y + 4) + " " + n(v[0] + (u[0] - v[0]) * f + 3) + " " + n(v[1] + (u[1] - v[1]) * f) + "L" + n(v[0] + 3) + " " + FUNDO + "L" + n(pe[0]) + " " + FUNDO + "Z" });
        }
        por(fresta, { opacity: gira ? 1 : 0 });
        // o topo e o lado molhado seguem para o fundo, até a outra margem
        var fE = atras(tE), fD = atras(tD), alta = tE[1] <= HOR, lado = alta ? [] : [[x, y], tE, fE, atras([x, y])], cima = alta ? [] : [tE, tD, fD, fE];
        por(rTopo, { d: alta ? "" : linha(lado) + linha(cima) }); por(topoI, { x: n(tE[0] - 130), y: n(Math.min(fE[1], tE[1]) - 2), height: n(Math.abs(y - fE[1]) + 8) });
        por(topoS, { d: alta ? "" : linha(lado) + linha(cima) });
        por(chao, { cx: n(bD[0] + 6), cy: FUNDO + 1, rx: 60, ry: 8 });
      };
    } },

    // 5.1 — o guindaste no canteiro
    "5.1": { alt: 270, fundo: "canteiro", montar: function (defs, g, svg, i) {
      sombra(defs, i + "s");
      el("ellipse", { cx: 216, cy: 250, rx: 58, ry: 6, fill: "url(#" + i + "s)" }, g);
      var sC = el("ellipse", { cy: 251, ry: 4, fill: "url(#" + i + "s)" }, g), t = el("g", { class: "cre-tomba" }, g);
      img(arq("guindaste"), 0, 0, 600, 270, t);
      var cabo = el("path", { fill: "none", stroke: "#23262a", "stroke-width": 0.9 }, t), carga = img(arq("carga"), 0, 0, 48, 38.4, t), g1 = el("svg", { width: 24, height: 11, viewBox: "0 0 24 11" }, t), g2 = el("svg", { width: 24, height: 15, viewBox: "0 15 24 15" }, t);
      img(arq("gancho"), 0, 0, 24, 30, g1); img(arq("gancho"), 0, 0, 24, 30, g2);
      return function () {
        var c = svg.querySelector('[fill="#b5583a"]'); if (!c) return;
        var x = num(c, "x"), y = num(c, "y"), w = num(c, "width"), h = num(c, "height"), m = x + w / 2, e = w / 46, pai = c.parentNode;
        por(t, { transform: pai.getAttribute("transform") || "" });
        por(carga, { x: n(m - 24 * e), y: n(y + h - 38.4 * e), width: n(48 * e), height: n(38.4 * e) });
        var topo = y + h - 35.6 * e, gy = Math.min(topo - 20, y - 18);
        por(g1, { x: n(m - 12), y: 62 }); por(g2, { x: n(m - 12), y: n(gy) });
        por(cabo, { d: "M" + n(m - 2) + " 68V" + n(gy + 3) + "M" + n(m + 2) + " 68V" + n(gy + 3) + "M" + n(m) + " " + n(gy + 13) + "L" + n(m - w * 0.3) + " " + n(topo + 1) + "M" + n(m) + " " + n(gy + 13) + "L" + n(m + w * 0.3) + " " + n(topo + 1) });
        por(sC, { cx: n(m + 14), rx: n(w * 0.8), opacity: pai.getAttribute("transform") ? 0 : 0.6 });
      };
    } },

    // 2.5 — o saco sobre a tábua, na oficina
    "2.5": { alt: 240, fundo: "oficina", montar: function (defs, g, svg, i) {
      sombra(defs, i + "s");
      deg(defs, i + "emb", [[0, "#000", 0], [1, "#000", 0.38]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      var s0 = el("ellipse", { cx: 316, cy: 203, rx: 190, ry: 9, fill: "url(#" + i + "s)", opacity: 0.75 }, g);
      [130, 470].forEach(function (x) { el("ellipse", { cx: x + 12, cy: 209, rx: 40, ry: 6, fill: "url(#" + i + "s)" }, g); img(arq("bloco"), x - 24, 156, 48, 58, g); });
      var N = 30, X0 = 120, W = 360, T = 11, tiras = [];
      for (var k = 0; k < N; k++) { // a tábua é cortada em tiras, e cada tira segue a curva que o simulador calculou
        var t = el("g", null, g), v = el("svg", { x: 0, y: 0, width: W / N + 0.7, height: T, viewBox: n(k * 380 / N) + " 0 " + n(380 / N + 0.7) + " 14", preserveAspectRatio: "none" }, t);
        img(arq("tabua"), 0, 0, 380, 14, v); tiras.push(t);
      }
      var lascas = el("g", { fill: "#e2bd86" }, g); el("path", { d: "M283 183l12 4-7 2 11 5-12 1 6 6-14-3z" }, lascas); el("path", { d: "M317 183l-12 5 7 1-10 6 12 0-5 5 13-3z" }, lascas);
      var sS = el("ellipse", { cx: 300, rx: 34, ry: 3.4, fill: "url(#" + i + "s)" }, g), saco = img(arq("saco"), 262, 0, 76, 66, g);
      return function () {
        var tb = svg.querySelectorAll('path[fill="#b07a43"]'), sc = svg.querySelector('path[fill="#d9c49a"]'); if (!tb.length || !sc) return;
        var quebrou = tb.length > 1, q = quebrou ? 0 : pontos(tb[0].getAttribute("d"))[3] - 150, y = pontos(sc.getAttribute("d"))[1];
        function curva(u) { return quebrou ? 159 + (u < 0.5 ? u : 1 - u) * 2 * 30 : 150 + 2 * u * (1 - u) * q; }
        tiras.forEach(function (t, k) {
          var a = k / N, b = (k + 1) / N, m = (b <= 0.5 || a >= 0.5 || !quebrou) ? (curva(b) - curva(a)) / (W / N) : 0;
          por(t, { transform: "matrix(1 " + (Math.round(m * 1e4) / 1e4) + " 0 1 " + n(X0 + a * W) + " " + n(curva(a) - 0.5) + ")" });
        });
        por(lascas, { opacity: quebrou ? 1 : 0 }); por(sS, { cy: n(y) }); por(saco, { y: n(y - 62) }); por(s0, { opacity: quebrou ? 0.95 : 0.6 + q / 200 });
      };
    } },
  };

  // Devolve true quando montou a cena realista; false deixa o cenário pintado trabalhar.
  function montar(svg, caixa, id, falhou) {
    var c = CENAS[id]; if (!c || !svg) return false;
    try {
      var i = "cre" + (++vez) + "-", raiz = el("g", { class: "cr-cenario cre-cena" }), defs = el("defs", null, raiz);
      var f = img(fundo(c.fundo), 0, 0, 600, c.alt, raiz, { class: "cre-fundo" });
      var camada = el("g", { class: "cre-pecas" }, raiz), mover = c.montar(defs, camada, svg, i);
      f.addEventListener("error", function () { obs.disconnect(); raiz.remove(); if (caixa) { caixa.classList.remove("sv-real"); } if (falhou) falhou(); });
      var d0 = svg.querySelector("defs"); svg.insertBefore(raiz, d0 && d0.parentNode === svg ? d0.nextSibling : svg.firstChild);
      caixa.classList.add("sv-pintada", "sv-real"); caixa.setAttribute("data-cena", id);
      // o simulador redesenha as peças dele a cada mudança; aqui só acompanhamos
      var obs = new MutationObserver(function (lista) {
        for (var k = 0; k < lista.length; k++) if (!raiz.contains(lista[k].target)) { mover(); return; }
      });
      obs.observe(svg, { childList: true, subtree: true, attributes: true, attributeFilter: ["d", "transform"] });
      return true;
    } catch (e) { return false; }
  }
  window.cenasReais = { montar: montar, CENAS: CENAS };
})();
