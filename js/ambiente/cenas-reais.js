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
  var PASTA = "imagens/cenas/" + (window.ESTILO_CENA || ""), VERSAO = "?fr=50";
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
      var castor = el("g", null, g); piso(castor, i, 34, 38, 34, 3.6, 0.7); img(arq("castor"), 0, 0, 84, 40, castor); // o dono da obra, no lado seco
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
        por(castor, { transform: "translate(" + n(gira ? 520 : Math.min(520, bD[0] + 48)) + " 193)" }); // chega para o lado quando a parede engrossa ou tomba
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


  // ---- As outras cenas -------------------------------------------------
  // lugar(fundo, altura da foto, chão da foto, altura do desenho, chão do desenho, quem monta as peças)
  function lugar(nome, altFoto, chaoFoto, alt, chao, montarPecas) {
    var e = Math.max(1, chao / chaoFoto, (alt - chao) / (altFoto - chaoFoto));
    return { alt: alt, fundo: nome, caixa: [n(300 - 300 * e), n(chao - chaoFoto * e), n(600 * e), n(altFoto * e)], montar: montarPecas || function () { return function () {}; } };
  }
  function fora(svg, q) { // só as peças do simulador, nunca as do cenário
    return Array.prototype.filter.call(svg.querySelectorAll(q), function (e) { return !e.closest(".cr-cenario"); });
  }
  function piso(g, i, cx, cy, rx, ry, op) { return el("ellipse", { cx: cx, cy: cy, rx: rx, ry: ry, fill: "url(#" + i + "s)", opacity: op == null ? 0.7 : op }, g); }
  // sombras de contato fixas: cada uma é [meio, chão, largura, altura]
  function sombras(lista) {
    return function (defs, g, svg, i) { sombra(defs, i + "s"); lista.forEach(function (p) { piso(g, i, p[0], p[1], p[2], p[3], p[4]); }); return function () {}; };
  }
  function mostrar(e, sim) { por(e, { visibility: sim ? "visible" : "hidden" }); }

  // 2.2 — as meias-esferas de cobre, os cavalos e a árvore
  function magdeburgo(defs, g, svg, i) {
    sombra(defs, i + "s"); piso(g, i, 300, 206, 52, 6, 0.55);
    var arv = img(arq("arvore"), 410, 38, 130, 170, g), somA = piso(g, i, 482, 206, 46, 6), cav = [];
    for (var k = 0; k < 6; k++) { var c = el("g", null, g); piso(c, i, 0, 0, 27, 4, 0.75); img(arq("cavalo"), -27.5, -40, 55, 42, c); cav.push(c); }
    var eE = img(arq("esfera-e"), 258.5, 100, 50, 96, g), eD = img(arq("esfera-d"), 291.5, 100, 50, 96, g);
    return function () {
      var a = fora(svg, 'path[fill="#c47a3c"]')[0], b = fora(svg, 'path[fill="#b06a30"]')[0]; if (!a || !b) return;
      por(eE, { x: n(pontos(a.getAttribute("d"))[0] - 41.5) }); por(eD, { x: n(pontos(b.getAttribute("d"))[0] - 8.5) });
      var gs = fora(svg, 'g[transform^="translate"][transform*="205"]'), t = fora(svg, 'rect[fill="#7a4a24"]').length > 0;
      cav.forEach(function (c, k) { var m = gs[k] && pontos(gs[k].getAttribute("transform")); mostrar(c, !!m); if (m) por(c, { transform: "translate(" + m[0] + " 205) scale(" + (m[2] < 0 ? -1 : 1) + " 1)" }); });
      mostrar(arv, t); mostrar(somA, t);
    };
  }
  // 2.4 — a fachada da igreja, dentro do contorno que o simulador desenha
  function catedral(defs, g, svg, i) {
    sombra(defs, i + "s"); piso(g, i, 104, 241, 84, 6); piso(g, i, 342, 241, 60, 6);
    por(recorte(defs, i + "n"), { d: "M40 240V90q60-40 120 0V240z" });
    img(arq("nave"), 40, 60, 120, 180, el("g", { "clip-path": "url(#" + i + "n)" }, g));
    return function () {};
  }
  // 3.2 — os dois patinadores
  function patins(defs, g, svg, i) {
    sombra(defs, i + "s");
    var ps = [["patinador-1", 1], ["patinador-2", -1]].map(function (p) { var c = el("g", null, g); piso(c, i, 0, 1, 34, 4, 0.55); img(arq(p[0]), -32, -99, 64, 100, c); return [c, p[1]]; });
    return function () {
      var gs = fora(svg, 'g[transform^="translate"][transform*=" 190"]');
      ps.forEach(function (p, k) { if (gs[k]) { var m = pontos(gs[k].getAttribute("transform")); por(p[0], { transform: "translate(" + m[0] + " 190) scale(" + p[1] + " 1)" }); } });
    };
  }
  // 4.1 — o salto, o tênis e a pata
  function pisada(defs, g, svg, i) {
    var q = { salto: img(arq("salto"), 200, 0, 150, 172, g), tenis: img(arq("tenis"), 236, -1, 122.4, 172.8, g), elefante: img(arq("elefante"), 205, 0, 190, 172, g) };
    return function () { var v = svg.querySelector("[data-peca]"), k = v && v.getAttribute("data-peca"); for (var j in q) mostrar(q[j], j === k); };
  }
  // 4.2 — o prédio: a fachada fotografada, na largura e na altura que o simulador manda
  function encolhe(defs, g, svg, i) {
    sombra(defs, i + "s"); var s = piso(g, i, 308, 241, 60, 6);
    deg(defs, i + "v", [[0, "#fff", 0.22], [0.3, "#fff", 0], [0.7, "#000", 0.05], [1, "#000", 0.42]], { x1: 0, y1: 0, x2: 1, y2: 0 });
    var r = recorte(defs, i + "p"), c = el("g", { "clip-path": "url(#" + i + "p)" }, g), f = img(arq("fachada"), 270, 60, 60, 180, c);
    deg(defs, i + "t", [[0, "#e9e5da"], [1, "#8d877a"]], { x1: 0, y1: 0, x2: 1, y2: 0.3 });
    var luz = el("path", { fill: "url(#" + i + "v)" }, g), topo = el("path", { fill: "url(#" + i + "t)", stroke: "#4a4337", "stroke-width": 0.6 }, g), cx = el("rect", { height: 3, fill: "#d9d4c6", stroke: "#4a4337", "stroke-width": 0.5 }, g);
    return function () {
      var p = fora(svg, 'path[fill="#c9c4b6"]')[0]; if (!p) return;
      var d = p.getAttribute("d"), m = pontos(d), l = m[0], y = m[2], ax = m[3], ay = m[4], w = (ax - l) * 2;
      por(r, { d: d }); por(luz, { d: d }); por(f, { x: n(ax - w / 2 - 1), width: n(w + 2), y: 60 });
      por(topo, { d: "M" + n(l - 1.5) + " " + n(y) + "L" + n(ax) + " " + n(ay) + "L" + n(l + w + 1.5) + " " + n(y) + "Z" }); por(cx, { x: n(l - 2), y: n(y - 1), width: n(w + 4) }); por(s, { rx: n(w + 14) });
    };
  }
  // 4.4 — a morsa
  function morsa(defs, g, svg, i) { sombra(defs, i + "s"); piso(g, i, 72, 226, 62, 8); img(arq("torno"), 26, 66, 86, 162, g); return function () {}; }
  // 4.6 — o mastro, a coluna e a casa
  function trio(defs, g, svg, i) {
    sombra(defs, i + "s"); [[44, 211, 26], [306, 211, 52], [500, 211, 104]].forEach(function (p) { piso(g, i, p[0], p[1], p[2], 6); });
    img(arq("casa"), 405, 88, 180, 122, g); return function () {};
  }
  // 4.5 — a folha grande na parede do estudo, com as cem pontes desenhadas
  function papel(defs, g) { el("rect", { x: 26, y: 8, width: 548, height: 230, rx: 3, fill: "url(#crePapel)", opacity: 0.97, filter: "url(#creRelevo)" }, g); return function () {}; }
  // 6.5 — a terra aberta em corte, embaixo da praça
  // Ilha dos Erros Famosos: a torre de Pisa com o chão cortado, e o Vasa com o mar cortado
  function pisa(defs, g) { img(fundo("solo-corte"), 0, 186, 600, 252, g); return function () {}; }
  function marDoVasa(defs, g, svg, i) {
    var d = el("linearGradient", { id: i + "mg", x1: 0, y1: 0, x2: 0, y2: 1 }, defs); el("stop", { offset: 0, "stop-color": "#000" }, d); el("stop", { offset: 0.16, "stop-color": "#fff" }, d);
    var m = el("mask", { id: i + "mm" }, defs); el("rect", { x: 0, y: 107, width: 600, height: 240, fill: "url(#" + i + "mg)" }, m);
    img(fundo("porto"), 0, 107, 600, 240, el("g", { mask: "url(#" + i + "mm)" }, g)); return function () {};
  }
  function corteDoSolo(defs, g) { img(fundo("solo"), 0, 96, 600, 252, g); return function () {}; }
  // 5.2 — a folha de papel onde o simulador traça o diagrama
  function folha(defs, g) { el("rect", { x: 7, y: 170, width: 586, height: 74, rx: 3, fill: "url(#crePapel)", opacity: 0.94, filter: "url(#creRelevo)" }, g); return function () {}; }
  // 6.1 — a torre
  function torre(defs, g, svg, i) {
    sombra(defs, i + "s"); piso(g, i, 306, 256, 74, 7, 0.9); var t = el("g", null, g); img(arq("torre"), 256, 4, 88, 251, t);
    return function () { var p = fora(svg, 'rect[fill="#8fa8a0"]')[0]; if (p) por(t, { transform: p.parentNode.getAttribute("transform") || "" }); };
  }
  // 6.2 — os quatro prédios da cidade: perdem a cor quando a beleza cai
  function cidade(defs, g, svg, i) {
    sombra(defs, i + "s"); [[122, 201, 50], [196, 201, 46], [448, 201, 52], [532, 201, 56]].forEach(function (p) { piso(g, i, p[0], p[1], p[2], 5); });
    var B = [[86, 62, 110], [162, 58, 150], [410, 64, 125], [490, 72, 92]], par = [];
    function por4() { // a foto entra dentro do prédio do simulador, para balançar junto com ele
      var ps = fora(svg, "g.sv-predio"); if (ps.length < 4) return;
      B.forEach(function (b, k) {
        var f = img(arq("predio-" + (k + 1)), b[0] - 6, 200 - b[2] - 26, b[1] + 12, b[2] + 26, null, { class: "cre-predio" });
        ps[k].insertBefore(f, ps[k].firstChild); par.push([f, ps[k].querySelector("rect[fill]")]);
      });
    }
    var ult = {};
    return function () {
      if (!par.length) por4();
      par.forEach(function (p, k) {
        var c = p[1].getAttribute("fill") || ""; if (c === ult[k] || c.charAt(0) !== "#") return; ult[k] = c;
        var r = [1, 3, 5].map(function (j) { return parseInt(c.substr(j, 2), 16); }), t = Math.max.apply(null, r) - Math.min.apply(null, r), cheio = [122, 124, 162, 107][k] * 0.62;
        p[0].style.filter = "saturate(" + n(Math.min(1, t / cheio)) + ") brightness(" + n(0.82 + 0.18 * Math.min(1, t / cheio)) + ")";
      });
    };
  }
  var dia = 200;
  var OUTRAS = {
    "0.3": lugar("ventania", 290, 215, 250, 222, sombras([[312, 223, 44, 5]])),
    "0.7": lugar("aldeia", 290, 215, 230, 205, sombras([[154, 206, 34, 5], [454, 206, 34, 5], [306, 207, 190, 5, 0.4]])),
    "0.8": lugar("poente", 290, 215, 230, 208, sombras([[204, 209, 40, 5], [410, 209, 40, 5]])),
    "0.9": lugar("lousa", 222, 200, 220, 200),
    "1.1": lugar("salao", 300, 222, 250, 222, sombras([[312, 223, 74, 7], [484, 212, 24, 4]])),
    "1.2": lugar("patio", 290, 215, 250, 222),
    "1.3": lugar("obra", 290, 215, 260, 222, sombras([[72, 223, 26, 4], [232, 223, 26, 4], [372, 223, 26, 4], [542, 223, 26, 4]])),
    "1.5": lugar("canteiro-chuva", 270, 250, 170, 150, sombras([[308, 151, 74, 5], [434, 151, 26, 4]])),
    "1.6": lugar("solo", 252, 220, 250, 220),
    "2.1": lugar("mesa", 192, 170, 190, 170), "2.6": lugar("bancada", 270, 203, 260, 230, sombras([[300, 230, 240, 6]])),
    "2.2": lugar("torneio", 290, 215, 240, 205, magdeburgo),
    "2.3": lugar("forja", 260, 184, 200, 180),
    "2.4": lugar("praca", 290, 240, 280, 240, catedral),
    "3.1": lugar("rio", 290, 215, 250, 214, sombras([[82, 215, 30, 4], [522, 212, 24, 4]])),
    "3.2": lugar("gelo", 240, 190, 220, 190, patins),
    "3.3": lugar("porto", 240, 225, 240, 225),
    "3.4": lugar("bancada", 270, 203, 230, 200, sombras([[30, 201, 26, 4]])), "3.5": lugar("salao", 300, 222, 260, 230, sombras([[70, 232, 40, 5], [530, 232, 40, 5]])),
    "3.6": lugar("estudo", 270, 205, 230, 205, sombras([[306, 206, 30, 4], [306, 207, 190, 5, 0.35]])),
    "4.1": lugar("circo", 270, 214, 230, 214, pisada),
    "4.2": lugar("poente-cidade", 290, 240, 260, 240, encolhe),
    "4.3": lugar("quimica", 270, 220, 240, 216),
    "4.4": lugar("forja", 260, 184, 220, 184, morsa), "4.5": lugar("estudo", 270, 205, 250, 236, papel),
    "4.6": lugar("trio", 290, 210, 252, 210, trio),
    "5.2": lugar("rio", 290, 215, 250, 180, folha), "5.4": lugar("rio2", 290, 215, 265, 235), "5.5": lugar("margem", 290, 215, 260, 205, sombras([[89, 206, 34, 5], [511, 206, 34, 5]])),
    "5.3": lugar("margem", 290, 215, 230, 200, sombras([[114, 201, 34, 5], [494, 201, 34, 5]])),
    "5.6": lugar("portico", 290, 200, 220, 200, sombras([[106, 201, 28, 5], [516, 201, 28, 5]])),
    "6.1": lugar("tempestade", 290, 255, 270, 255, torre),
    "6.2": lugar("cidade-dia", 290, dia, 230, 200, cidade), "6.4": lugar("poente-cidade", 290, 240, 265, 214, sombras([[120, 215, 40, 5], [446, 215, 74, 6]])), "6.5": lugar("poente-cidade", 290, 170, 270, 124, corteDoSolo),
    "6.3": lugar("salao2", 300, 222, 230, 200, sombras([[190, 201, 28, 5], [418, 201, 28, 5]])),
    "6.6": lugar("rio2", 290, 215, 240, 208),
    "E.1": lugar("mar", 286, 139, 270, 118), "E.2": lugar("rio2", 290, 215, 280, 246), "E.3": lugar("salao2", 300, 222, 290, 264),
    "E.4": lugar("cidade-baia", 290, 152, 280, 132), "E.5": lugar("praca", 290, 170, 300, 214, pisa), "E.6": lugar("praca", 290, 170, 330, 200, marDoVasa),
  };
  for (var k0 in OUTRAS) CENAS[k0] = OUTRAS[k0];

  // Os materiais (pedra, madeira, aço...): fotos que se repetem, usadas pelo pintura-9. Uma vez só por página.
  var MATERIAIS = [["Concreto", "concreto", 150, 150], ["ConcretoFrio", "concreto-frio", 150, 150], ["Pedra", "pedra", 130, 130], ["Muro", "muro", 88, 88], ["Tijolo", "tijolo", 100, 100], ["Madeira", "madeira", 150, 50], ["Viga", "viga", 150, 50],
    ["MadeiraPe", "madeira", 150, 50, "rotate(90)"], ["VigaPe", "viga", 150, 50, "rotate(90)"], ["Aco", "aco", 120, 120], ["Aluminio", "aluminio", 120, 120], ["Ferro", "ferro", 110, 110], ["Latao", "latao", 90, 90], ["Cobre", "cobre", 90, 90], ["Papel", "papel", 180, 180], ["Reboco", "reboco", 130, 130]];
  function materiais() {
    if (document.getElementById("creConcreto") || !document.body) return;
    var s = document.createElement("div"); s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    var d = el("defs", null, el("svg", { width: 0, height: 0, focusable: "false" }, s));
    MATERIAIS.forEach(function (m) { img(arq("t-" + m[1]), 0, 0, m[2] + 0.3, m[3] + 0.3, el("pattern", { id: "cre" + m[0], width: m[2], height: m[3], patternUnits: "userSpaceOnUse", patternTransform: m[4] }, d)); });
    // régua de madeira clara, telha e vidro saem das mesmas fotos, com uma tinta por cima
    var rg = el("pattern", { id: "creRegua", width: 150, height: 50, patternUnits: "userSpaceOnUse" }, d); img(arq("t-madeira"), 0, 0, 150.3, 50.3, rg); el("rect", { width: 151, height: 51, fill: "#f6e2ac", opacity: 0.62 }, rg);
    var te = el("pattern", { id: "creTelha", width: 100, height: 100, patternUnits: "userSpaceOnUse", patternTransform: "scale(.4)" }, d); img(arq("t-tijolo"), 0, 0, 100.3, 100.3, te); el("rect", { width: 101, height: 101, fill: "#8c3322", opacity: 0.6 }, te);
    deg(d, "creVidro", [[0, "#f4fdff", 0.8], [0.16, "#bfe3ec", 0.5], [0.55, "#8fc4d2", 0.42], [0.86, "#d9f3f8", 0.62], [1, "#7fb0bd", 0.8]], { x1: 0, y1: 0, x2: 0, y2: 1 });
    // gelo: o mesmo concreto claro por baixo de um azul de lago congelado
    var ge = el("pattern", { id: "creGelo", width: 150, height: 150, patternUnits: "userSpaceOnUse" }, d); img(arq("t-concreto-frio"), 0, 0, 150.3, 150.3, ge); el("rect", { width: 151, height: 151, fill: "#d8f1fa", opacity: 0.72 }, ge);
    // relevo: a luz vem do alto, à esquerda; a borda escurece do outro lado e a peça faz sombra
    [["creRelevo", { x: "-20%", y: "-20%", width: "150%", height: "150%" }, 1.5, 2.4, 1.24], ["creRelevoFino", { filterUnits: "userSpaceOnUse", x: 0, y: 0, width: 600, height: 300 }, 1.1, 2.2, 1.5]].forEach(function (f) {
      var at = f[1]; at.id = f[0]; at["color-interpolation-filters"] = "sRGB"; var e = el("filter", at, d);
      el("feGaussianBlur", { in: "SourceAlpha", stdDeviation: f[2], result: "b" }, e);
      el("feDistantLight", { azimuth: 235, elevation: 52 }, el("feDiffuseLighting", { in: "b", surfaceScale: f[3], diffuseConstant: f[4], "lighting-color": "#fff8ea", result: "l" }, e));
      el("feComposite", { in: "SourceGraphic", in2: "l", operator: "arithmetic", k1: 1.02, k2: 0, k3: 0, k4: 0, result: "m" }, e);
      el("feComposite", { in: "m", in2: "SourceAlpha", operator: "in", result: "p" }, e);
      el("feDropShadow", { in: "p", dx: 1.6, dy: 2.2, stdDeviation: 1.7, "flood-color": "#120a04", "flood-opacity": 0.5 }, e);
    });
    document.body.appendChild(s);
  }

  // Devolve true quando montou a cena realista; false deixa o cenário pintado trabalhar.
  function montar(svg, caixa, id, falhou) {
    var c = CENAS[id]; if (!c || !svg) return false;
    try {
      var i = "cre" + (++vez) + "-", raiz = el("g", { class: "cr-cenario cre-cena" }), defs = el("defs", null, raiz);
      var cx = c.caixa || [0, 0, 600, c.alt], f = img(fundo(c.fundo), cx[0], cx[1], cx[2], cx[3], raiz, { class: "cre-fundo" });
      materiais();
      var camada = el("g", { class: "cre-pecas" }, raiz), mover = c.montar(defs, camada, svg, i);
      f.addEventListener("error", function () { obs.disconnect(); raiz.remove(); svg.querySelectorAll(".cre-predio").forEach(function (e) { e.remove(); }); if (caixa) { caixa.classList.remove("sv-real"); } if (falhou) falhou(); });
      var d0 = svg.querySelector("defs"); svg.insertBefore(raiz, d0 && d0.parentNode === svg ? d0.nextSibling : svg.firstChild);
      caixa.classList.add("sv-pintada", "sv-real"); caixa.setAttribute("data-cena", id);
      // o simulador redesenha as peças dele a cada mudança; aqui só acompanhamos
      var obs = new MutationObserver(function (lista) {
        for (var k = 0; k < lista.length; k++) if (!raiz.contains(lista[k].target)) { mover(); return; }
      });
      obs.observe(svg, { childList: true, subtree: true, attributes: true, attributeFilter: ["d", "transform", "fill"] });
      mover();
      return true;
    } catch (e) { return false; }
  }
  window.cenasReais = { montar: montar, CENAS: CENAS, materiais: materiais, fundo: fundo, arq: arq };
})();
