/* =========================================================
   MESA DE PROJETO EM QUASE FOTO
   Troca o cenário desenhado das sete obras por uma foto do lugar (montado em 3D)
   e veste as peças com pedra, tijolo, madeira, ferro e bronze. As contas, os textos,
   as medidas e as animações continuam em js/dados/obras/ e js/desafios/obras.js:
   aqui só se pinta por cima do que o desenho já calculou.
   As cores ficam em estilos/pintura-12-obras.css.
   Tirar estas duas linhas do index.html devolve as obras desenhadas.
   ========================================================= */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", PASTA = "imagens/cenas/", VERSAO = "?fr=50";
  var LUGAR = { bloco0: "torre", bloco1: "celeiro", bloco2: "mercado", bloco3: "tendoes", bloco4: "sino", bloco5: "mirante", bloco6: "cidadela" };
  // cor que o desenho usa em cada material -> nome do material aqui
  var PAREDE = { "#cdbb8c": "pedra", "#c9734f": "tijolo", "#c8a877": "taipa", "#a8733d": "tabua" };
  var GENTE = 6;

  function el(nome, attrs, pai) { var e = document.createElementNS(NS, nome); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; }
  function arq(nome) { return PASTA + nome + ".webp" + VERSAO; }
  function img(nome, x, y, w, h, pai, classe) { return el("image", { href: arq(nome), x: x, y: y, width: w, height: h, preserveAspectRatio: "none", "class": classe || "obr-img" }, pai); }
  function n(e, a) { return parseFloat(e.getAttribute(a)) || 0; }
  function cada(raiz, sel, f) { Array.prototype.forEach.call(raiz.querySelectorAll(sel), f); }
  function celular() { return window.matchMedia && window.matchMedia("(max-width: 600px)").matches; }

  /* ---------- materiais: as mesmas texturas dos simuladores, na escala da prancheta ---------- */
  // [nome, textura, largura, altura, giro, tinta, força da tinta]
  var MATERIAIS = [
    ["Pedra", "t-muro", 34, 34], ["Tijolo", "t-tijolo", 34, 34], ["Taipa", "t-pedra", 60, 60, "", "#b98a55", 0.35], ["Rocha", "t-rocha", 90, 90],
    ["Viga", "t-viga", 54, 18], ["VigaPe", "t-viga", 54, 18, "rotate(90)"], ["Tabua", "t-madeira", 48, 16, "", "#6b3f1a", 0.25], ["TabuaPe", "t-madeira", 48, 16, "rotate(90)", "#6b3f1a", 0.25],
    ["Ferro", "t-ferro", 40, 40], ["Aco", "t-aco", 50, 50], ["Aluminio", "t-aluminio", 50, 50], ["Latao", "t-latao", 34, 34], ["Bronze", "t-latao", 34, 34, "", "#6a3f12", 0.45],
    ["Concreto", "t-concreto", 50, 50], ["Areia", "t-pedra", 40, 40, "", "#f0dcae", 0.6], ["Lama", "t-rocha", 60, 44, "", "#4b3722", 0.66], ["Telha", "t-tijolo", 26, 20, "", "#8c2f1e", 0.45],
    ["Feno", "t-madeira", 30, 12, "rotate(-24)", "#e6bd4c", 0.62], ["Cobre", "t-cobre", 40, 40, "", "#4f7f72", 0.72],
  ];
  function deg(d, id, paradas, at) { at = at || {}; at.id = id; var g = el("linearGradient", at, d); paradas.forEach(function (p) { el("stop", { offset: p[0], "stop-color": p[1], "stop-opacity": p[2] == null ? 1 : p[2] }, g); }); return g; }
  function materiais() {
    if (document.getElementById("obrPedra") || !document.body) return;
    var caixa = document.createElement("div"); caixa.setAttribute("aria-hidden", "true"); caixa.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    var d = el("defs", null, el("svg", { width: 0, height: 0, focusable: "false" }, caixa));
    MATERIAIS.forEach(function (m) {
      var at = { id: "obr" + m[0], width: m[2], height: m[3], patternUnits: "userSpaceOnUse" }; if (m[4]) at.patternTransform = m[4];
      var p = el("pattern", at, d); img(m[1], 0, 0, m[2] + 0.2, m[3] + 0.2, p);
      if (m[5]) el("rect", { width: m[2] + 0.2, height: m[3] + 0.2, fill: m[5], opacity: m[6] }, p);
    });
    // taipa: as camadas de terra socada, uma sobre a outra
    var ta = d.querySelector("#obrTaipa"); [[0, 0.30], [7.5, 0.16], [15, 0.26], [22.5, 0.18], [30, 0.30], [37.5, 0.14], [45, 0.26], [52.5, 0.18]].forEach(function (c) { el("rect", { y: c[0], width: 60.2, height: 0.9, fill: "#4a2c12", opacity: c[1] }, ta); el("rect", { y: c[0] + 0.9, width: 60.2, height: 0.5, fill: "#ffe9c0", opacity: c[1] * 0.7 }, ta); });
    // vitral: vidros de cor presos em chumbo
    var vi = el("pattern", { id: "obrVitral", width: 4, height: 6, patternUnits: "userSpaceOnUse" }, d);
    [["#d9483b", 0, 0, 2, 2], ["#f2c14b", 2, 0, 2, 2], ["#3f7fc4", 0, 2, 2, 2], ["#5fb27a", 2, 2, 2, 2], ["#f0a13c", 0, 4, 2, 2], ["#7a5fc0", 2, 4, 2, 2]].forEach(function (c) { el("rect", { x: c[1], y: c[2], width: c[3], height: c[4], fill: c[0] }, vi); });
    el("path", { d: "M0 0H4M0 2H4M0 4H4M0 0V6M2 0V6", stroke: "#20170f", "stroke-width": 0.35, fill: "none" }, vi);
    var sol = { x1: 0, y1: 0, x2: 1, y2: 0 };
    deg(d, "obrVolume", [[0, "#fff4d8", 0.34], [0.3, "#fff4d8", 0.06], [0.62, "#1a0e04", 0.12], [1, "#1a0e04", 0.52]], sol);
    deg(d, "obrPe", [[0, "#1a0e04", 0.30], [0.12, "#1a0e04", 0], [0.72, "#1a0e04", 0], [1, "#1a0e04", 0.42]], { x1: 0, y1: 0, x2: 0, y2: 1 });
    deg(d, "obrDentro", [[0, "#140b05", 0.72], [0.55, "#1d1209", 0.42], [1, "#1d1209", 0.30]], { x1: 0, y1: 0, x2: 0, y2: 1 });
    deg(d, "obrPorta", [[0, "#0d0704"], [0.6, "#2a180b"], [1, "#6b3f1a"]], { x1: 0, y1: 0, x2: 0, y2: 1 });
    deg(d, "obrPano", [[0, "#ffe08a"], [0.35, "#d99a1e"], [0.6, "#f6c84e"], [1, "#b87a12"]], sol);
    deg(d, "obrPanoV", [[0, "#c8372c"], [0.4, "#8f1a16"], [0.65, "#bf3027"], [1, "#741210"]], sol);
    var br = el("radialGradient", { id: "obrBrasa" }, d); [[0, "#fff0b0", 0.95], [0.35, "#ff9a35", 0.6], [1, "#ff5a10", 0]].forEach(function (p) { el("stop", { offset: p[0], "stop-color": p[1], "stop-opacity": p[2] }, br); });
    // chuva densa: riscos finos, só na tempestade
    var ch = el("pattern", { id: "obrChuva", width: 26, height: 34, patternUnits: "userSpaceOnUse", patternTransform: "rotate(14) scale(1.4)" }, d);
    el("path", { d: "M3 2v9M9 17v8M14 5v10M20 22v9M24 9v7M6 27v6M17 30v4", stroke: "#eef5fb", "stroke-width": 0.32, opacity: 0.7, fill: "none" }, ch);
    // relevo: a luz vem do alto, à esquerda; a borda de lá escurece e a peça faz sombra
    [["obrRelevo", { x: "-20%", y: "-20%", width: "150%", height: "150%" }, 0.8, 1.35, 1.24, 1], ["obrLinha", { filterUnits: "userSpaceOnUse", x: 0, y: 20, width: 360, height: 200 }, 0.5, 1.2, 1.45, 0.8]].forEach(function (f) {
      var at = f[1]; at.id = f[0]; at["color-interpolation-filters"] = "sRGB"; var e = el("filter", at, d);
      el("feGaussianBlur", { "in": "SourceAlpha", stdDeviation: f[2], result: "b" }, e);
      el("feDistantLight", { azimuth: 235, elevation: 52 }, el("feDiffuseLighting", { "in": "b", surfaceScale: f[3], diffuseConstant: f[4], "lighting-color": "#fff8ea", result: "l" }, e));
      el("feComposite", { "in": "SourceGraphic", in2: "l", operator: "arithmetic", k1: 1.02, k2: 0, k3: 0, k4: 0, result: "m" }, e);
      el("feComposite", { "in": "m", in2: "SourceAlpha", operator: "in", result: "p" }, e);
      el("feDropShadow", { "in": "p", dx: 0.8 * f[5], dy: 1.1 * f[5], stdDeviation: 0.8, "flood-color": "#120a04", "flood-opacity": 0.55 }, e);
    });
    // terra: contorno irregular e bordas que se misturam com o solo da foto
    var te = el("filter", { id: "obrTerra", x: "-4%", y: "-14%", width: "108%", height: "132%", "color-interpolation-filters": "sRGB" }, d);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.055 0.11", numOctaves: 3, seed: 7, result: "r" }, te);
    el("feDisplacementMap", { "in": "SourceGraphic", in2: "r", scale: 7, xChannelSelector: "R", yChannelSelector: "G", result: "t" }, te);
    el("feGaussianBlur", { "in": "t", stdDeviation: 1.5, result: "e" }, te);
    el("feComponentTransfer", { "in": "e", result: "f" }, te).innerHTML = '<feFuncA type="linear" slope="1.9" intercept="-0.9"/>';
    el("feComposite", { "in": "t", in2: "f", operator: "in" }, te);
    document.body.appendChild(caixa);
  }

  /* ---------- peças ---------- */
  // luz de um lado e sombra do outro, por cima da parede, girando e caindo junto com ela
  function volume(e, tinta) {
    var c = e.cloneNode(false); c.removeAttribute("data-mat"); c.classList.add("obr-luz"); c.style.fill = "url(#" + (tinta || "obrVolume") + ")"; e.parentNode.insertBefore(c, e.nextSibling); return c;
  }
  // gente e carroças: a foto entra no lugar do bonequinho, com os pés onde ele pisava
  function gente(raiz, sobe) {
    var k = 0;
    cada(raiz, ".ob-figura", function (g) { var c = g.querySelector("circle"); if (!c) return; img("obr-g" + (1 + k % GENTE), -7.5, n(c, "cy") + 11 - sobe - 16.6, 15, 18, g); k++; });
    cada(raiz, ".ob-carroca", function (g) { var r = g.querySelector("rect"); if (r) img("obr-carroca", -1, n(r, "y") + 13 - sobe - 20.4, 46, 22, g); });
  }
  function material(raiz, sel) {
    cada(raiz, sel, function (e) { var m = /fill:\s*(#[0-9a-f]{6})/i.exec(e.getAttribute("style") || ""), t = m && PAREDE[m[1].toLowerCase()]; if (t) e.setAttribute("data-mat", t); });
  }
  // ameias por igual, com dente nas duas pontas (o desenho antigo fechava em bico)
  function ameias(e, dente) {
    var m = /^M(-?[\d.]+) (-?[\d.]+)h([\d.]+)/.exec(e.getAttribute("d") || ""); if (!m) return;
    var x = +m[1], y = +m[2], w = +m[3], q = Math.max(2, Math.round((w / dente + 1) / 2)), p = w / (2 * q - 1), d = "M" + x + " " + y + "v-6", i;
    for (i = 0; i < q; i++) d += "h" + p.toFixed(2) + (i < q - 1 ? "v3.6h" + p.toFixed(2) + "v-3.6" : "v6z");
    e.setAttribute("d", d);
  }
  function esboco(e) { return !!(e && e.closest(".ob-esboco")); }

  var VESTIR = {
    torre: function (s) {
      material(s, ".ob-tv-parede, .ob-tv-ameias"); cada(s, ".ob-tv-ameias", function (e) { ameias(e, 4.2); });
      var p = s.querySelector(".ob-tv-parede"); if (!p || esboco(p)) return;
      volume(p); volume(p, "obrPe"); var a = s.querySelector(".ob-tv-ameias"); if (a) volume(a);
      // moldura de pedra clara na porta e nas seteiras
      cada(s, ".ob-tv-janela, .ob-tv-porta", function (e) { var m = e.cloneNode(false); m.classList.add("obr-moldura"); e.parentNode.insertBefore(m, e); });
    },
    celeiro: function (s) {
      material(s, ".ob-ce-parede");
      cada(s, ".ob-ce-tesoura, .ob-ce-barras", function (e) { e.setAttribute("data-mat", /6b8e3a/i.test(e.getAttribute("style") || "") ? "bambu" : "viga"); });
      var e_ = s.querySelector(".ob-ce-parede-e"), d_ = s.querySelector(".ob-ce-parede-d"), te = s.querySelector(".ob-ce-telhas"); if (!e_ || esboco(e_)) return;
      // o fundo do celeiro, visto por dentro: tábuas na sombra. O oitão desce com o telhado.
      var x0 = n(e_, "x") + n(e_, "width") - 0.5, x1 = n(d_, "x") + 0.5, y = n(e_, "y"), h = n(e_, "height"), g = e_.parentNode, fundo = el("g", { "class": "obr-ce-fundo" });
      el("rect", { x: x0, y: y, width: x1 - x0, height: h, "class": "obr-tabuas" }, fundo); el("rect", { x: x0, y: y, width: x1 - x0, height: h, fill: "url(#obrDentro)" }, fundo);
      var feno = s.querySelector(".ob-feno"); g.parentNode.insertBefore(fundo, feno || g);
      if (te) { var o = el("path", { d: te.getAttribute("d") + "Z", "class": "obr-tabuas" }), q = el("path", { d: te.getAttribute("d") + "Z", fill: "url(#obrDentro)" }), t = te.parentNode; t.insertBefore(q, t.firstChild); t.insertBefore(o, t.firstChild); }
      cada(s, ".ob-ce-parede:not(.obr-luz)", function (p) { volume(p); });
    },
    mercado: function (s) {
      var k = 0, b = s.querySelector(".ob-pm-barracas"), m, r = /M(-?[\d.]+) (-?[\d.]+)l6-12/g;
      if (b && !esboco(b)) { var d = b.querySelector("path").getAttribute("d"); while ((m = r.exec(d))) { img("obr-barraca" + (1 + k++ % 2), +m[1] - 4, +m[2] - 18.2, 20, 20, b); } }
    },
    tendoes: function (s) { cada(s, ".ob-torre", function (t) { if (!esboco(t)) volume(t); }); cada(s, ".ob-ancora", function (t) { volume(t); }); },
    sino: function (s) {
      cada(s, ".ob-sf-poste", function (t) { if (!esboco(t)) volume(t); });
      cada(s, ".ob-sf-tirante", function (t) { var c = (t.getAttribute("style") || ""); t.setAttribute("data-mat", /5c5c5c/i.test(c) ? "fundido" : /dfe3e6/i.test(c) ? "aluminio" : "aco"); });
      var b = s.querySelector(".ob-sf-bronze"), a = s.querySelector(".ob-sf-badalo"); if (!b || esboco(b)) return;
      var m = /^M(-?[\d.]+) (-?[\d.]+)/.exec(b.getAttribute("d")), rs = (n(a, "cy") - m[2]) / 1.9;
      var i = img("obr-sino", +m[1] - 1.15 * rs, +m[2] - 0.15 * rs, 2.3 * rs, 2.1 * rs, null); a.parentNode.insertBefore(i, a.nextSibling); b.parentNode.classList.add("obr-com-sino");
    },
    mirante: function (s) { cada(s, ".ob-fundacao", function (t) { volume(t); }); },
    cidadela: function (s) {
      cada(s, ".ob-ci-ameias", function (e) { ameias(e, 6); });
      var ct = s.querySelector(".ob-cotas"); if (ct && s.lastElementChild !== ct) s.appendChild(ct); // a medida fica por cima do aríete
      cada(s, ".ob-ci-pedra", function (t) { if (!esboco(t)) { volume(t, t.parentNode.classList.contains("ob-ci-torre") ? "obrVolume" : "obrPe"); } });
      cada(s, ".ob-ci-teto, .ob-ci-cupula", function (t) { if (!esboco(t)) volume(t); });
      var r = s.querySelector(".ob-ci-ariete rect"); if (r) img("obr-ariete", n(r, "x") - 4, n(r, "y") - 3.85, 44, 14, r.parentNode);
    },
  };

  function vestir(cena, blocoId) {
    var nome = LUGAR[blocoId], fundo = cena && cena.querySelector(".ob-fundo"), estrutura = cena && cena.querySelector(".ob-estrutura");
    if (!nome || !fundo || !estrutura) return;
    try {
      materiais();
      var foto = img("obra-" + nome + (celular() ? "-p" : ""), 0, 36, 360, 174, null, "obr-foto"), antes = fundo.querySelector(".ob-raio");
      fundo.insertBefore(foto, antes);
      el("rect", { x: -30, y: -30, width: 430, height: 300, fill: "url(#obrChuva)", "class": "obr-chuva" }, fundo);
      if (nome === "sino") el("ellipse", { cx: 55, cy: 136, rx: 26, ry: 20, fill: "url(#obrBrasa)", "class": "obr-brasa" }, fundo);
      cena.setAttribute("data-real", nome);
      var sobe = nome === "mercado" || nome === "tendoes" || nome === "mirante" ? 2.6 : 0;
      var pintar = function () { try { VESTIR[nome](estrutura); gente(estrutura, sobe); } catch (e) { /* desenho é enfeite */ } };
      // cada escolha redesenha as peças; aqui elas são vestidas de novo, antes de aparecer
      var obs = new MutationObserver(function () { pintar(); obs.takeRecords(); });
      foto.addEventListener("load", function () { foto.classList.add("obr-chegou"); });
      function desistir() { // sem a foto, ou sem uma peça, volta a obra desenhada
        obs.disconnect(); estrutura.removeEventListener("error", desistir, true); cena.removeAttribute("data-real");
        cada(cena, ".obr-foto, .obr-chuva, .obr-brasa, .obr-img, .obr-luz, .obr-moldura, .obr-ce-fundo, .obr-tabuas", function (e) { e.remove(); });
        cada(estrutura, "[fill='url(#obrDentro)']", function (e) { e.remove(); });
        cada(estrutura, ".obr-com-sino", function (e) { e.classList.remove("obr-com-sino"); });
      }
      foto.addEventListener("error", desistir); estrutura.addEventListener("error", desistir, true);
      obs.observe(estrutura, { childList: true });
      pintar(); obs.takeRecords();
    } catch (e) { cena.removeAttribute("data-real"); }
  }

  window.obrasReais = { vestir: vestir };
})();
