/**
 * cenas-reinos.js — A PAISAGEM DE CADA REINO NO ALTO DO LIVRO (visual novo)
 *
 * cenasReino.reino(numero, passo) devolve o SVG do panorama do reino:
 *   0 portal de pedra · 1 vilarejo · 2 condado do relógio · 3 lago das pontes
 *   4 a forja · 5 as treliças · 6 a grande aliança · "E" a ilha amaldiçoada
 * O panorama tem 1500 de largura e a janela mostra um pedaço: cada runa do reino
 * (passo 0, 1, 2…) olha um pouco mais para a frente, como quem anda pela estrada.
 * Só enfeite. Quem põe no livro é o pintura.js.
 */
(function () {
  "use strict";
  if (!window.cenasReino) return;
  var P = window.cenasReino.pecas, n = P.n, deg = P.deg, LARG = 1500, T = "#24140f";

  // ---------- Peças ----------
  function p(cor, d, traco, mais) { return '<path fill="' + cor + '" d="' + d + '"' + (traco ? ' stroke="' + traco + '" stroke-width="1.6" stroke-linejoin="round"' : "") + (mais || "") + "/>"; }
  function risco(cor, larg, d, mais) { return '<path fill="none" stroke="' + cor + '" stroke-width="' + larg + '" stroke-linecap="round" stroke-linejoin="round" d="' + d + '"' + (mais || "") + "/>"; }
  function arvore(x, y, h, cor, luz) {
    var c = n(h * 0.3);
    return risco(T, n(h * 0.09), "M" + x + " " + y + "v" + n(-h * 0.5)) + '<g fill="' + cor + '"><circle cx="' + x + '" cy="' + n(y - h * 0.66) + '" r="' + c + '"/><circle cx="' + n(x - h * 0.2) + '" cy="' + n(y - h * 0.5) + '" r="' + n(c * 0.72) + '"/><circle cx="' + n(x + h * 0.21) + '" cy="' + n(y - h * 0.52) + '" r="' + n(c * 0.7) + '"/></g>' +
      '<circle cx="' + n(x + h * 0.08) + '" cy="' + n(y - h * 0.74) + '" r="' + n(c * 0.55) + '" fill="' + luz + '" opacity=".5"/>';
  }
  function fumaca(x, y, cor) { return '<g class="cn-fumo" fill="' + cor + '"><circle cx="' + x + '" cy="' + y + '" r="5"/><circle cx="' + (x + 7) + '" cy="' + (y - 11) + '" r="7" opacity=".7"/><circle cx="' + (x + 4) + '" cy="' + (y - 25) + '" r="9" opacity=".4"/></g>'; }
  // casa: tipo "enxaimel" (madeira aparente), "tijolo" ou "taipa" (lisa)
  function casa(x, y, w, h, tipo, teto, luz) {
    var par = tipo === "tijolo" ? "#b5573a" : tipo === "enxaimel" ? "#f0dcb0" : "#d9ab74", e = x - w / 2, s = "", i;
    s += p(par, "M" + n(e) + " " + y + "v" + -h + "h" + w + "v" + h + "z", T);
    if (tipo === "enxaimel") s += risco("#6b3d20", 3, "M" + n(e + 2) + " " + n(y - h * 0.5) + "h" + (w - 4) + "M" + n(e + w * 0.33) + " " + y + "v" + -h + "M" + n(e + w * 0.67) + " " + y + "v" + -h + "M" + n(e + 2) + " " + y + "l" + n(w * 0.3) + " " + n(-h * 0.5) + "M" + n(e + w - 2) + " " + y + "l" + n(-w * 0.3) + " " + n(-h * 0.5));
    if (tipo === "tijolo") { var j = ""; for (i = 1; i * 7 < h; i++) j += "M" + n(e + (i % 2) * 6) + " " + n(y - i * 7) + "h" + n(w - 8); s += risco("#7b3321", 1, j, ' stroke-dasharray="9 3" opacity=".8"'); }
    s += p(teto, "M" + n(e - 8) + " " + n(y - h + 3) + "L" + x + " " + n(y - h - w * 0.55) + "L" + n(e + w + 8) + " " + n(y - h + 3) + "z", T) + p("#000", "M" + x + " " + n(y - h - w * 0.55) + "L" + n(e - 8) + " " + n(y - h + 3) + "h" + n(w * 0.34 + 8) + "z", "", ' opacity=".16"');
    s += p("#4a2614", "M" + n(x - 6) + " " + y + "v-16a6 6 0 0 1 12 0v16z", T) + P.janela(n(e + w * 0.2), n(y - h * 0.58), 9, 14, luz) + P.janela(n(e + w * 0.8), n(y - h * 0.58), 9, 14, luz);
    return s;
  }
  function moinho(x, y, e, pano) {
    var s = '<g transform="translate(' + x + " " + y + ") scale(" + e + ')">' + p("#ead4a6", "M-20 0L-13-62h26L20 0z", T) + p("#000", "M-20 0L-13-62h9L-7 0z", "", ' opacity=".14"') + p("#8c4a2a", "M-17-60q17-30 34 0z", T) + p("#4a2614", "M-5 0v-14a5 5 0 0 1 10 0V0z", T) + P.janela(0, -34, 7, 11, "#ffe39a");
    s += '<g class="cn-pas">'; for (var i = 0; i < 4; i++) s += '<g transform="rotate(' + (i * 90 + 20) + ' 0 -64)">' + risco(T, 2.4, "M0-64v-46") + p(pano, "M1-74h12v-34H1z", T, ' fill-opacity=".9"') + "</g>";
    return s + '</g><circle cy="-64" r="4" fill="#c98f2e" stroke="' + T + '"/></g>';
  }
  function tenda(x, y, w, c1, c2) {
    var h = w * 0.72, s = p("#f3e2b8", "M" + n(x - w / 2) + " " + y + "l6 " + n(-h * 0.5) + "h" + n(w - 12) + "l6 " + n(h * 0.5) + "z", T), q = w / 5;
    for (var i = 0; i < 5; i++) s += p(i % 2 ? c2 : c1, "M" + x + " " + n(y - h) + "L" + n(x - w / 2 + i * q) + " " + n(y - h * 0.44) + "q" + n(q / 2) + " 9 " + n(q) + " 0z", T);
    return s + risco(T, 2, "M" + x + " " + n(y - h) + "v-10") + p(c1, "M" + x + " " + n(y - h - 11) + "l14 4-14 5z");
  }
  function trelica(x, y, h, w, cor, larg) { // torre de barras, afinando para cima
    var d = "M" + n(x - w / 2) + " " + y + "L" + n(x - w * 0.1) + " " + n(y - h) + "h" + n(w * 0.2) + "L" + n(x + w / 2) + " " + y, z = "", m = 6;
    function lado(t) { return w / 2 - t * w * 0.4; }
    for (var i = 0; i < m; i++) { var a = 1 - Math.pow(1 - i / m, 1.3), b = 1 - Math.pow(1 - (i + 1) / m, 1.3), ya = n(y - h * a), yb = n(y - h * b); z += "M" + n(x - lado(a)) + " " + ya + "H" + n(x + lado(a)) + "L" + n(x - lado(b)) + " " + yb + "M" + n(x - lado(a)) + " " + ya + "L" + n(x + lado(b)) + " " + yb; }
    return risco(cor, larg || 4, d) + risco(cor, (larg || 4) * 0.55, z);
  }
  function ponteTrelica(x1, x2, y, h, qtd, cor, luz) { // banzos, montantes e diagonais
    var q = (x2 - x1) / qtd, d = "M" + x1 + " " + y + "H" + x2 + "M" + n(x1 + q) + " " + (y - h) + "H" + n(x2 - q) + "M" + x1 + " " + y + "L" + n(x1 + q) + " " + (y - h) + "M" + x2 + " " + y + "L" + n(x2 - q) + " " + (y - h), z = "";
    for (var i = 1; i < qtd; i++) { var a = n(x1 + i * q); z += "M" + a + " " + (y - h) + "V" + y; if (i < qtd - 1) z += i < qtd / 2 ? "M" + a + " " + (y - h) + "L" + n(x1 + (i + 1) * q) + " " + y : "M" + a + " " + y + "L" + n(x1 + (i + 1) * q) + " " + (y - h); }
    return risco(cor, 5.5, d) + risco(cor, 3, z) + risco(luz, 1.4, "M" + n(x1 + q) + " " + (y - h - 2) + "H" + n(x2 - q));
  }
  function estaiada(x, y, alt, vao, cor, luz) { // um mastro e os cabos em leque
    var s = "", c = ""; for (var i = 1; i < 9; i++) c += "M" + x + " " + n(y - alt + i * 4) + "L" + n(x - vao * i / 8.4) + " " + y + "M" + x + " " + n(y - alt + i * 4) + "L" + n(x + vao * i / 8.4) + " " + y;
    s += risco(luz, 1.2, c, ' opacity=".85"') + p(cor, "M" + (x - 11) + " " + (y + 40) + "L" + (x - 3) + " " + n(y - alt - 6) + "h6L" + (x + 11) + " " + (y + 40) + "h-7L" + x + " " + n(y - alt * 0.45) + "L" + (x - 4) + " " + (y + 40) + "z", T);
    return s + p(cor, "M" + n(x - vao - 26) + " " + y + "h" + n(vao * 2 + 52) + "v7H" + n(x - vao - 26) + "z", T) + risco(luz, 1.6, "M" + n(x - vao - 26) + " " + y + "h" + n(vao * 2 + 52));
  }
  function cupula(x, y, w, h, corpo, teto, luz) {
    var e = x - w / 2, s = p(corpo, "M" + n(e) + " " + y + "v" + n(-h * 0.42) + "h" + w + "v" + n(h * 0.42) + "z", T), i, c = "";
    for (i = 0; i < 6; i++) c += "M" + n(e + w * (0.08 + i * 0.168)) + " " + y + "v" + n(-h * 0.36);
    s += risco("#fff4d6", 5, c, ' opacity=".55"') + p(corpo, "M" + n(e - 6) + " " + n(y - h * 0.4) + "h" + (w + 12) + "l-8-8H" + n(e + 2) + "z", T);
    s += p(teto, "M" + n(x - w * 0.34) + " " + n(y - h * 0.45) + "q0" + n(-h * 0.46) + " " + n(w * 0.34) + " " + n(-h * 0.5) + "q" + n(w * 0.34) + " " + n(h * 0.04) + " " + n(w * 0.34) + " " + n(h * 0.5) + "z", T);
    s += risco("#fff", 1.4, "M" + x + " " + n(y - h * 0.94) + "V" + n(y - h * 0.46) + "M" + x + " " + n(y - h * 0.94) + "q" + n(-w * 0.18) + " " + n(h * 0.1) + " " + n(-w * 0.18) + " " + n(h * 0.48) + "M" + x + " " + n(y - h * 0.94) + "q" + n(w * 0.18) + " " + n(h * 0.1) + " " + n(w * 0.18) + " " + n(h * 0.48), ' opacity=".3"');
    s += p("#e3b04b", "M" + (x - 6) + " " + n(y - h * 0.93) + "v-10h12v10z", T) + risco(T, 2, "M" + x + " " + n(y - h * 0.93 - 10) + "v-9");
    return s + P.janela(x, y, 13, 26, luz);
  }
  function chama(x, y, e) { return '<g transform="translate(' + x + " " + y + ") scale(" + e + ')"><g class="cn-chama"><path fill="#f0702a" d="M-7 0q-5-10 2-17 0 5 4 6-1-10 5-15 0 9 5 13 4 6 0 13z"/><path fill="#ffd65c" d="M-3 0q-3-6 2-10 1 3 3 3 3 4 0 7z"/></g></g>'; }

  // ---------- Fundo comum: céu, astro, nuvens, serras e o chão ----------
  function fundo(k, r, c) {
    var s = deg(k + "ceu", c.ceu) + P.halo(k + "sol", [[0, c.astro, 0.95], [0.3, c.astro, 0.45], [1, c.astro, 0]]) + deg(k + "chao", [[0, c.chao[0]], [1, c.chao[1]]]) + deg(k + "bruma", [[0, c.bruma, 0], [1, c.bruma, 0.55]]) + (c.defs || "") + "</defs>", i;
    s += '<rect width="1500" height="200" fill="url(#' + k + 'ceu)"/>';
    if (c.estrelas) { s += '<g class="cn-estrelas" fill="#fff6dc">'; for (i = 0; i < c.estrelas; i++) s += '<circle cx="' + n(r() * LARG) + '" cy="' + n(r() * 100) + '" r="' + n(0.5 + r()) + '" opacity="' + n(0.4 + r() * 0.6) + '"/>'; s += "</g>"; }
    [330, 1010].forEach(function (x, j) { s += '<circle cx="' + x + '" cy="' + (c.astroY || 92) + '" r="' + (j ? 120 : 170) + '" fill="url(#' + k + 'sol)"' + (j ? ' opacity=".5"' : "") + "/>"; });
    s += '<circle cx="330" cy="' + (c.astroY || 92) + '" r="17" fill="' + (c.disco || "#fffbe9") + '"/>';
    for (i = 0; i < 6; i++) s += P.nuvem(n(-60 + i * 270 + r() * 90), n(40 + r() * 46), n(210 + r() * 120), c.nuvem, n(0.35 + r() * 0.35));
    s += P.serra(r, LARG, 142, c.alturaSerra || 78, 96, 180, c.serra, c.luzSerra, c.neve) + '<rect y="110" width="1500" height="60" fill="url(#' + k + 'bruma)"/>';
    return s + p(c.colina, P.colina(r, LARG, 160, 22, 200));
  }
  function chao(k, r) { return '<path fill="url(#' + k + 'chao)" d="' + P.colina(r, LARG, 176, 9, 200) + '"/>'; }

  // ---------- Os reinos ----------
  var REINOS = {
    0: function (k, r) { // Portal de Entrada: pedra, tochas e a passagem acesa
      var s = fundo(k, r, { ceu: [[0, "#141a45"], [0.5, "#4a4a92"], [0.85, "#b98bb0"], [1, "#f2c79a"]], astro: "#ffe6b0", nuvem: "#7d78b8", serra: "#4b4a86", luzSerra: "rgba(255,214,190,.25)", neve: "#f3e9f7", bruma: "#e9b9b0", colina: "#3a4a63", chao: ["#4a5b45", "#26331f"], estrelas: 50, defs: P.halo(k + "aura", [[0, "#a9c4ff", 0.75], [0.5, "#8fb0ff", 0.3], [1, "#8fb0ff", 0]]) + P.halo(k + "mag", [[0, "#e8f2ff"], [0.4, "#8fb0ff", 0.95], [1, "#4b5fd0"]]) + deg(k + "ped", [[0, "#c9c0b0"], [1, "#7f7768"]], 'x1="0" y1="0" x2="1" y2="0"') });
      s += P.viaduto(-40, 74, 7, 126, 178, "#6e6788", "#b9a5bd", "#2a2448", 7) + P.viaduto(1130, 74, 6, 126, 178, "#6e6788", "#b9a5bd", "#2a2448", 6) + P.mata(r, 480, 640, 178, 46, "#25343a", 20) + P.mata(r, 900, 1130, 180, 50, "#25343a", 20) + chao(k, r);
      [350, 780, 1210].forEach(function (x, i) {
        var e = i === 1 ? 1.18 : 0.92, b = "";
        s += '<g transform="translate(' + x + " 184) scale(" + e + ')"><circle cy="-56" r="112" fill="url(#' + k + 'aura)"/>' + p("url(#" + k + "ped)", "M-54 0v-72a54 54 0 0 1 108 0V0H32v-70a32 32 0 0 0-64 0V0z", T) + p("url(#" + k + "mag)", "M-31 0v-70a31 31 0 0 1 62 0V0z", T);
        for (var a = 0; a < 9; a++) { var g = Math.PI * a / 8; b += "M" + n(-Math.cos(g) * 33) + " " + n(-71 - Math.sin(g) * 33) + "L" + n(-Math.cos(g) * 53) + " " + n(-71 - Math.sin(g) * 53); }
        s += risco(T, 1.6, b + "M-54-24h21M-54-48h21M54-24H33M54-48H33", ' opacity=".6"') + '<g class="cn-gira" fill="none" stroke="#fff" stroke-width="1.8" opacity=".85"><circle cy="-60" r="17"/><path d="M0-77l4 13 13 4-13 4-4 13-4-13-13-4 13-4z"/></g>' + risco("#5a3519", 4, "M-72 0v-40M72 0v-40") + chama(-72, -40, 1) + chama(72, -40, 1) + "</g>";
      });
      return s;
    },
    1: function (k, r) { // Vilarejo: madeira, taipa e tijolo
      var s = fundo(k, r, { ceu: [[0, "#4f7fa8"], [0.5, "#a9c5b8"], [0.85, "#fbd99a"], [1, "#fdc27a"]], astro: "#fff0b8", nuvem: "#fff1d2", serra: "#87a0a0", luzSerra: "rgba(255,240,200,.4)", neve: "#fffaf0", bruma: "#ffe0a4", colina: "#8fa65e", chao: ["#7b9a4a", "#46602b"] });
      for (var i = 0; i < 9; i++) s += casa(60 + i * 172, 168, 44, 24, ["taipa", "tijolo", "enxaimel"][i % 3], ["#a85a35", "#8c3f2a", "#b9743c"][i % 3], "#ffe9a8");
      for (i = 0; i < 16; i++) s += arvore(n(20 + i * 96 + r() * 40), 172, n(30 + r() * 18), "#5d8340", "#d6d77a");
      s += chao(k, r);
      [[150, "enxaimel", "#b9522f"], [262, "tijolo", "#8c3222"], [430, "taipa", "#a8743a"], [560, "enxaimel", "#c0603a"], [690, "tijolo", "#7b3a2a"], [860, "enxaimel", "#b9522f"], [980, "taipa", "#99622f"], [1110, "tijolo", "#9c3b26"], [1260, "enxaimel", "#c0603a"], [1390, "taipa", "#a8743a"]].forEach(function (c, j) {
        var w = 66 + (j * 13 % 24), h = 42 + (j * 7 % 14);
        s += p("#8a4a33", "M" + (c[0] + 14) + " " + (188 - h - 12) + "v-26h11v36z", T) + (j % 2 ? "" : fumaca(c[0] + 20, 188 - h - 46, "#fff6e4")) + casa(c[0], 188, w, h, c[1], c[2], "#ffe08a");
      });
      s += risco("#7b5228", 2.4, "M318 190v-14M334 190v-14M350 190v-14M366 190v-14M312 180h60M750 190v-14M766 190v-14M782 190v-14M744 180h44");
      return s;
    },
    2: function (k, r) { // Condado de MecTec: o relógio, os moinhos e a feira
      var s = fundo(k, r, { ceu: [[0, "#2f6b7c"], [0.45, "#8fb79a"], [0.8, "#f6d58a"], [1, "#f3b45e"]], astro: "#fff2b0", nuvem: "#ffeec4", serra: "#7f9a83", luzSerra: "rgba(255,240,190,.4)", bruma: "#ffe19a", colina: "#c2a750", chao: ["#b2923f", "#6e5522"] });
      var t = ""; for (var i = 0; i < 26; i++) t += "M" + n(r() * LARG) + " " + n(168 + r() * 8) + "q20-6 44 0"; s += risco("#f3dc8c", 1.8, t, ' opacity=".7"');
      s += moinho(90, 170, 0.8, "#fff3d6") + moinho(470, 168, 0.9, "#fff3d6") + moinho(905, 170, 0.8, "#fff3d6") + moinho(1330, 168, 0.9, "#fff3d6");
      s += casa(215, 172, 46, 26, "taipa", "#a55e30", "#ffe9a8") + casa(400, 172, 40, 24, "enxaimel", "#8c4a2a", "#ffe9a8") + casa(1050, 172, 46, 26, "tijolo", "#8c4a2a", "#ffe9a8") + casa(1210, 172, 42, 24, "enxaimel", "#a55e30", "#ffe9a8") + chao(k, r);
      [330, 740, 1140].forEach(function (x) {
        s += '<g transform="translate(' + x + ' 188)">' + p("#f1dcae", "M-26 0v-104h52V0z", T) + p("#000", "M-26 0v-104h16V0z", "", ' opacity=".12"') + p("#d49a2c", "M-34-102L0-156l34 54z", T) + p("#000", "M0-156l-34 54h20z", "", ' opacity=".18"') + risco(T, 2, "M0-156v-14") + p("#a83232", "M0-170l18 5-18 6z", T) + risco("#a57f3f", 3, "M-26-52h52M-30-2h60") +
          '<circle cy="-78" r="19" fill="#fffaf0" stroke="#7b4a10" stroke-width="4"/>' + risco(T, 1.4, "M0-94v4M0-66v4M-16-78h4M12-78h4") + '<g class="cn-ponteiro">' + risco(T, 2.4, "M0-78v-12") + "</g>" + risco("#a83232", 2.4, "M0-78l8 5") + p("#5a3218", "M-9 0v-24a9 9 0 0 1 18 0V0z", T) + "</g>";
      });
      return s + tenda(180, 192, 58, "#c0392b", "#f6e6bf") + tenda(560, 192, 64, "#2f7c8a", "#f6e6bf") + tenda(640, 194, 52, "#c78a1f", "#f6e6bf") + tenda(870, 192, 60, "#c0392b", "#f6e6bf") + tenda(1010, 194, 54, "#2f7c8a", "#f6e6bf") + tenda(1280, 192, 60, "#c78a1f", "#f6e6bf") + tenda(1420, 192, 58, "#c0392b", "#f6e6bf");
    },
    3: function (k, r) { // Reino NEXUS: o lago e as pontes de cabos
      var s = fundo(k, r, { ceu: [[0, "#2b3f5c"], [0.5, "#7f9db0"], [0.85, "#e9dcc6"], [1, "#f3cfa6"]], astro: "#fff4d8", nuvem: "#dfe6e6", serra: "#69839a", luzSerra: "rgba(255,246,226,.42)", neve: "#ffffff", bruma: "#f1e2cc", colina: "#587284", chao: ["#46606a", "#22363f"], alturaSerra: 92, defs: deg(k + "lago", [[0, "#cfd3c6"], [0.4, "#6f93a3"], [1, "#2b4c60"]]) });
      s += '<rect y="160" width="1500" height="40" fill="url(#' + k + 'lago)"/>'; var o = ""; for (var i = 0; i < 44; i++) o += "M" + n(r() * LARG) + " " + n(166 + r() * 30) + "h" + n(18 + r() * 40); s += risco("#fffaf0", 1.5, o, ' opacity=".5"');
      s += estaiada(300, 158, 118, 150, "#dfe3e2", "#fffaf0") + estaiada(770, 158, 134, 180, "#dfe3e2", "#fffaf0") + estaiada(1240, 158, 118, 150, "#dfe3e2", "#fffaf0");
      s += p("#fff4dc", "M520 184q24-34 4-46 26 12 24 46z", T) + p("#6b3d20", "M508 184h48q-6 12-18 12h-14q-10 0-16-12z", T) + p("#e6a15a", "M1010 186q20-28 4-38 22 10 20 38z", T) + p("#6b3d20", "M1000 186h40q-5 10-15 10h-12q-8 0-13-10z", T);
      return s + P.mata(r, -20, 90, 206, 54, "#1d3540", 20) + P.mata(r, 1420, 1510, 206, 54, "#1d3540", 20) + P.mata(r, 560, 620, 208, 30, "#1d3540", 18);
    },
    4: function (k, r) { // Reino dos Músculos: a forja acesa
      var s = fundo(k, r, { ceu: [[0, "#2a1024"], [0.45, "#7a2b2e"], [0.8, "#e07a3a"], [1, "#ffc266"]], astro: "#ffd08a", nuvem: "#6b2f38", serra: "#5b2733", luzSerra: "rgba(255,170,90,.32)", bruma: "#ff9a4a", colina: "#472028", chao: ["#3d1f1c", "#1a0c0b"], astroY: 112, disco: "#fff0c4", defs: P.halo(k + "brasa", [[0, "#ffb03a", 0.6], [0.5, "#f0702a", 0.25], [1, "#e2521c", 0]]) + P.halo(k + "fogo", [[0, "#fff3b0"], [0.35, "#ffb03a", 0.95], [1, "#e2521c"]]) });
      for (var i = 0; i < 7; i++) s += p("#38171d", "M" + (70 + i * 215) + " 176v-" + (60 + i * 17 % 30) + "h18v" + (60 + i * 17 % 30) + "z") + fumaca(80 + i * 215, 104 - i * 17 % 30, "#d99a7a");
      s += chao(k, r);
      [240, 750, 1230].forEach(function (x, j) {
        s += '<circle cx="' + x + '" cy="160" r="150" fill="url(#' + k + 'brasa)"/><g transform="translate(' + x + ' 188) scale(' + (j === 1 ? 1.1 : 0.96) + ')">' + p("#b9a184", "M-92 0v-54H92V0z", T) + risco("#5d4a3a", 1.2, "M-92-18h184M-92-36h184M-70-54v18M-30-54v18M40-54v18M76-54v18M-52-36v18M54-36v18M-74-18V0M72-18V0", ' opacity=".7"') + p("#7b2d22", "M-104-52L-62-94H62l42 42z", T) + p("#000", "M-104-52l42-42h20l-26 42z", "", ' opacity=".2"') + p("#8f7a63", "M48-86v-40h22v52z", T) + "</g>" + fumaca(x + 62, 48, "#e6b08c");
        s += '<g transform="translate(' + x + ' 188)">' + p("#4a3428", "M-36 0v-34a36 34 0 0 1 72 0V0z", T) + p("url(#" + k + "fogo)", "M-29 0v-33a29 28 0 0 1 58 0V0z") + chama(-10, 0, 1.3) + chama(9, 0, 1.6) + p("#2a1a18", "M-20 0h40l-5-7h-7v-6q14 0 18-8h-44q0 8 10 8v6h-7z", T) + "</g>";
      });
      // vigas à prova: a que aguenta e a que se curva
      s += p("#c98f52", "M424 150h150v11H424z", T) + p("#8d7a68", "M430 161h14v30h-14zM554 161h14v30h-14z", T) + p("#5c5f66", "M482 128h34v22h-34z", T) + p("#c98f52", "M930 152q70 26 140 0v11q-70 26-140 0z", T) + p("#8d7a68", "M932 164h14v28h-14zM1054 164h14v28h-14z", T) + p("#5c5f66", "M976 134h48v30h-48z", T);
      return s + '<g fill="#ffd27a">' + Array.apply(null, Array(26)).map(function (_, q) { return '<circle class="cn-faisca cn-faisca-' + (q % 5) + '" cx="' + n(r() * LARG) + '" cy="' + n(60 + r() * 120) + '" r="' + n(1 + r() * 1.4) + '"/>'; }).join("") + "</g>";
    },
    5: function (k, r) { // Reino dos Esqueletos: torres e pontes de barras
      var s = fundo(k, r, { ceu: [[0, "#0c2c3f"], [0.5, "#1f7284"], [0.85, "#9fd2c0"], [1, "#fbe3ae"]], astro: "#e9fff2", nuvem: "#8cc8c6", serra: "#2b6a78", luzSerra: "rgba(220,255,240,.26)", neve: "#eafff8", bruma: "#c9ecd8", colina: "#1d5260", chao: ["#1c4650", "#0a2028"], estrelas: 24, defs: P.halo(k + "farol", [[0, "#f2fffb", 0.95], [0.3, "#c9fff2", 0.5], [1, "#c9fff2", 0]]) });
      s += trelica(120, 172, 112, 58, "#2a5d6b", 3) + trelica(520, 172, 96, 52, "#2a5d6b", 3) + trelica(980, 172, 112, 58, "#2a5d6b", 3) + trelica(1390, 172, 96, 52, "#2a5d6b", 3) + chao(k, r);
      var C = "#0c2129", L = "#8ff0e4";
      s += ponteTrelica(180, 480, 162, 40, 8, C, L) + ponteTrelica(850, 1170, 162, 44, 8, C, L) + p("#8a8f86", "M170 162h22v38h-22zM468 162h22v38h-22zM840 162h22v38h-22zM1160 162h22v38h-22z", T);
      [[660, 152], [1290, 140]].forEach(function (t) { s += trelica(t[0], 192, t[1], 92, C, 5) + p("#eafff8", "M" + (t[0] - 9) + " " + (192 - t[1]) + "v-14h18v14z", C) + '<circle class="cn-brilho" cx="' + t[0] + '" cy="' + (185 - t[1]) + '" r="44" fill="url(#' + k + 'farol)"/>'; });
      s += P.guindaste(770, 192, 0.72, C, "#d8fff4") + P.guindaste(60, 194, 0.6, C, "#d8fff4");
      return s;
    },
    6: function (k, r) { // A Grande Aliança: a capital, onde tudo se encontra
      var s = fundo(k, r, { ceu: [[0, "#23113f"], [0.45, "#6d3a86"], [0.8, "#e58a7a"], [1, "#ffd18a"]], astro: "#ffe6b0", nuvem: "#a45f94", serra: "#5b3a7c", luzSerra: "rgba(255,205,170,.28)", neve: "#fbeaff", bruma: "#ffb894", colina: "#4f3768", chao: ["#4a3a56", "#1f152c"], estrelas: 40, defs: deg(k + "mur", [[0, "#ead9c8"], [1, "#a98d98"]], 'x1="0" y1="0" x2="1" y2="0"') + deg(k + "tet", [[0, "#b06fd0"], [1, "#6a2f94"]], 'x1="0" y1="0" x2="1" y2="0"') });
      s += P.viaduto(-30, 70, 5, 128, 178, "#7a5a8c", "#d59a9c", "#2d1840", 5) + P.viaduto(1160, 70, 6, 128, 178, "#7a5a8c", "#d59a9c", "#2d1840", 6) + estaiada(560, 164, 86, 90, "#8c6a9c", "#ffe3cf") + chao(k, r);
      var c = { p: k + "mur", t: k + "tet", luz: "#ffe08a", traco: T };
      [[340, 1], [860, 1.12], [1300, 0.94]].forEach(function (g) {
        s += '<g transform="translate(' + g[0] + " 190) scale(" + g[1] + ')">' + P.torre(-86, 26, -76, 0, 34, c, "#e3b04b") + P.torre(86, 26, -76, 0, 34, c, "#e3b04b") + p("url(#" + k + "mur)", "M-74 0v-46H74V0z", T) + P.janela(-52, -12, 9, 20, "#ffe08a") + P.janela(52, -12, 9, 20, "#ffe08a") + cupula(0, 0, 84, 132, "#f1e3d0", "#9a55c0", "#ffe08a") + "</g>";
      });
      ["#5c6bc0", "#ff7043", "#d4a72c", "#9e9e9e", "#c0392b", "#1fb5c4", "#ab47bc"].forEach(function (cor, i) { [34, 484, 1012].forEach(function (d) { var x = d + i * 26; s += risco(T, 2, "M" + x + " 194v-34") + '<path class="cn-bandeira" fill="' + cor + '" d="M' + x + ' 160q7-3 11 0t9 1v13q-6 2-10 0t-10 0z"/>'; }); });
      return s;
    },
    E: function (k, r) { // Ilha Amaldiçoada: a rocha, o mar bravo e a ponte partida
      var s = fundo(k, r, { ceu: [[0, "#10161c"], [0.5, "#33454a"], [0.85, "#7f8f78"], [1, "#c9b98a"]], astro: "#e3efc4", nuvem: "#1f2b30", serra: "#2c3b40", luzSerra: "rgba(214,226,190,.16)", bruma: "#a9b592", colina: "#243338", chao: ["#1d2a2d", "#0b1214"], disco: "#f0f3d4", defs: deg(k + "mar", [[0, "#6d8a80"], [0.35, "#30525a"], [1, "#0d1f27"]]) + deg(k + "osso", [[0, "#d9d2bd"], [1, "#7e7a6c"]], 'x1="0" y1="0" x2="1" y2="1"') });
      s += '<rect y="156" width="1500" height="44" fill="url(#' + k + 'mar)"/>'; var o = ""; for (var i = 0; i < 40; i++) o += "M" + n(r() * LARG) + " " + n(164 + r() * 32) + "q9-7 18 0t18 0"; s += risco("#d7e6d8", 1.6, o, ' opacity=".5"');
      s += P.viaduto(-30, 82, 3, 116, 196, "#4c5a5a", "#9aa58c", "#0f1a1d", 3) + P.viaduto(620, 82, 2, 116, 196, "#4c5a5a", "#9aa58c", "#0f1a1d", 2) + P.viaduto(1220, 82, 4, 116, 196, "#4c5a5a", "#9aa58c", "#0f1a1d", 4) + p("#4c5a5a", "M232 112l22 10-8 10-16-4zM252 150l16 8-10 12-14-8zM796 112l20 12-10 9-14-6z", "#0f1a1d");
      [[440, 1], [1010, 1.1]].forEach(function (g) {
        s += '<g transform="translate(' + g[0] + " 196) scale(" + g[1] + ')">' + p("#38423f", "M-120 0q20-26 52-28 20-22 66-22t70 24q36 2 52 26z", T) + p("url(#" + k + "osso)", "M-42-36q-14-18-10-44 6-48 54-50 48 2 54 50 4 26-10 44l-6 20h-20l-4-8-4 8h-18l-4-8-4 8h-20z", T) + p("#1a0c0b", "M-32-76q14-10 24 2 2 18-14 20-14-2-10-22zM36-76q-14-10-24 2-2 18 14 20 14-2 10-22zM2-54l7 15h-14z") + '<g class="cn-brilho" fill="#ff5a3c"><circle cx="-20" cy="-66" r="5"/><circle cx="24" cy="-66" r="5"/></g>' + risco("#5b564a", 1.6, "M20-126l-5 16 7 8-5 12M-42-36h16M30-36h16") + risco("#20140f", 4, "M96-24V-66M96-58l18-16M96-50L80-68") + "</g>";
      });
      return s + '<path class="cn-raio" fill="none" stroke="#f6ffd6" stroke-width="2.6" stroke-linejoin="round" d="M702-4l-16 26 12 6-22 24 13 6-25 32 9 3-20 32M676 52l-26 12 5 9-18 16M689 58l20 20-6 14" opacity=".9"/>' + p("#6b3d20", "M250 182h54l-8 14h-40z", T) + risco(T, 2.6, "M276 182v-44") + p("#c9bfa0", "M279 140q22 14 6 36h-6z", T);
    },
  };

  window.cenasReino.reino = function (numero, passo) {
    var f = REINOS[numero]; if (!f) return "";
    var x = Math.min(640, (passo || 0) * 80);
    return '<svg class="cn-faixa cn-reino cn-reino-' + numero + '" viewBox="' + x + ' 0 860 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>' + f(window.cenasReino.novoId(), P.sorteio(17 + (numero === "E" ? 90 : +numero * 11))) + "</svg>";
  };
})();
