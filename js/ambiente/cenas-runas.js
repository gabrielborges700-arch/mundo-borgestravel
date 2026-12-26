/**
 * cenas-runas.js — o CENÁRIO pintado atrás de cada simulador das runas (visual novo).
 *
 * Cada simulador já tinha o seu desenho (a treliça, a viga, a gangorra...), mas ele
 * ficava solto num papel quadriculado. Aqui está só o lugar onde a experiência acontece:
 * céu, morros, oficina, rio, pista de gelo. Nada daqui lê ou muda número, texto ou controle.
 *
 * Quem usa: simuladores-runas.js (moldura) e simuladores-vivos.js (palco), sempre com
 * "if (window.cenasRunas)". Tirar a linha deste arquivo do index.html devolve o papel quadriculado.
 * Os movimentos (nuvem, água, fogo) e os acabamentos estão em estilos/pintura-8-simuladores.css.
 *
 * Para mudar um cenário: ache o número da runa em CENARIOS, lá embaixo. Cada um recebe
 * (i, r) = começo dos ids e um sorteio que dá sempre o mesmo resultado.
 */
(function () {
  "use strict";
  if (!window.cenasReino || !window.cenasReino.pecas) return;
  var P = window.cenasReino.pecas, n = P.n, deg = P.deg, halo = P.halo, nuvem = P.nuvem;
  var W = 600, vez = 0;
  function t(larg, op) { return ' stroke="#2b1710" stroke-width="' + larg + '" stroke-opacity="' + (op || 0.55) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function ret(x, y, w, h, cor, mais) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" fill="' + cor + '"' + (mais || "") + "/>"; }
  function cam(d, cor, mais) { return '<path d="' + d + '" fill="' + cor + '"' + (mais || "") + "/>"; }
  function bola(x, y, r, cor, mais) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + cor + '"' + (mais || "") + "/>"; }
  function g(classe, dentro, mais) { return '<g class="' + classe + '"' + (mais || "") + ">" + dentro + "</g>"; }
  function em(x, y, e, dentro) { return '<g transform="translate(' + n(x) + " " + n(y) + ")" + (e && e !== 1 ? " scale(" + e + ")" : "") + '">' + dentro + "</g>"; }

  // ---------- Céus ----------
  var CEUS = {
    dia: ["#8fc3dc", "#c4dfe2", "#f6eccd"], manha: ["#a9cfe0", "#e4e6cf", "#fdeec2"], tarde: ["#8db2cb", "#f0cfa0", "#fbe3b0"],
    neve: ["#a8c4d8", "#d3e2ea", "#f3f5ef"], chuva: ["#8496a4", "#b3bfc3", "#dcd9c8"], tufao: ["#6f7f8c", "#a3aeb1", "#d6d2c0"],
  };
  function ceu(i, tipo, y, lista) {
    var c = CEUS[tipo], cor = tipo === "chuva" || tipo === "tufao" ? "#7a8893" : tipo === "tarde" ? "#fff0d6" : "#ffffff";
    return deg(i + "ceu", [[0, c[0]], [0.55, c[1]], [1, c[2]]]) + ret(0, 0, W, y, "url(#" + i + "ceu)") +
      (lista && lista.length ? g("cr-nuvens", lista.map(function (q) { return nuvem(q[0], q[1], q[2], q[3] || cor, q[4] || 0.85); }).join("")) : "");
  }
  function sol(i, x, y, r) {
    return halo(i + "sol", [[0, "#fff6cf", 0.95], [0.3, "#ffe9a0", 0.6], [1, "#ffe08a", 0]]) +
      bola(x, y, r * 3.2, "url(#" + i + "sol)", ' class="cr-brilho"') + bola(x, y, r, "#ffeaa6");
  }
  function aves(x, y) { return g("cr-aves", cam("M" + x + " " + y + "q5-6 9 0q4-6 9 0M" + (x + 26) + " " + (y + 9) + "q4-5 7 0q3-5 7 0M" + (x - 14) + " " + (y + 12) + "q4-5 7 0q3-5 7 0", "none", t(1.5, 0.6))); }
  // morros ao longe: três faixas, a mais longe quase da cor do céu
  function morros(r, y, frio) {
    var a = frio ? ["#b7ccd6", "#a3bcc6", "#93adb2"] : ["#b9cfc4", "#a9c3a2", "#94b27f"];
    return cam(P.colina(r, W, y - 34, 26, y + 8), a[0]) + cam(P.colina(r, W, y - 16, 22, y + 8), a[1]) + cam(P.colina(r, W, y - 2, 14, y + 8), a[2]);
  }
  function serra(r, y, alt, neve) { return '<g opacity="0.8">' + P.serra(r, W, y - alt * 0.35, alt, 90, y + 6, "#9fb7c6", "#c3d3d6", neve ? "#f7fbfa" : "") + "</g>"; }

  // ---------- Chãos (o y é a linha onde o desenho do simulador se apoia) ----------
  function grama(i, r, y, h) {
    var s = deg(i + "gr", [[0, "#b8c97c"], [0.25, "#a3b968"], [1, "#7f9a4e"]]) + ret(0, y, W, h - y, "url(#" + i + "gr)"), d = "", f = "";
    for (var x = 6; x < W; x += 14 + r() * 26) { var yy = y + 6 + r() * (h - y - 8); d += "M" + n(x) + " " + n(yy) + "q-1-5-4-7M" + n(x) + " " + n(yy) + "q0-6 1-9M" + n(x) + " " + n(yy) + "q2-5 5-6"; if (r() > 0.72) f += bola(x + 7, yy - 3, 1.8, ["#fff3d0", "#e8a23c", "#c65a4a"][Math.floor(r() * 3)]); }
    return s + cam(d, "none", ' stroke="#5d7a37" stroke-width="1.2" stroke-opacity="0.75" stroke-linecap="round"') + f;
  }
  function terra(i, r, y, h, cores) {
    var c = cores || ["#dcc290", "#c8a871", "#a98452"], s = deg(i + "te", [[0, c[0]], [0.3, c[1]], [1, c[2]]]) + ret(0, y, W, h - y, "url(#" + i + "te)"), d = "";
    for (var x = 4; x < W; x += 16 + r() * 30) { var yy = y + 6 + r() * (h - y - 8), q = 2 + r() * 3.5; d += "M" + n(x) + " " + n(yy) + "q" + n(q) + " " + n(-q * 1.2) + " " + n(q * 2) + " 0z"; }
    return s + cam(d, "#8c6b42", ' opacity="0.5"');
  }
  function tabuas(i, y, h) {
    var s = deg(i + "tb", [[0, "#d3a56c"], [0.2, "#bd8a50"], [1, "#94622f"]]) + ret(0, y, W, h - y, "url(#" + i + "tb)"), d = "";
    for (var k = -6; k <= 6; k++) d += "M" + (300 + k * 46) + " " + y + "L" + (300 + k * 78) + " " + h;
    return s + cam(d, "none", ' stroke="#5a3415" stroke-width="1.3" stroke-opacity="0.45"') + ret(0, y, W, 2.5, "#f0cf98", ' opacity="0.7"');
  }
  function lajes(i, y, h) {
    var s = deg(i + "lj", [[0, "#ddd0b2"], [0.25, "#c9b994"], [1, "#a08e6a"]]) + ret(0, y, W, h - y, "url(#" + i + "lj)"), d = "", m = y + (h - y) * 0.42;
    for (var k = -7; k <= 7; k++) d += "M" + (300 + k * 44) + " " + y + "L" + n(300 + k * 54) + " " + n(m) + "M" + (322 + k * 54) + " " + n(m) + "L" + (322 + k * 72) + " " + h;
    return s + cam(d + "M0 " + n(m) + "H600", "none", ' stroke="#6d5a3a" stroke-width="1.2" stroke-opacity="0.5"') + ret(0, y, W, 2, "#fff4d8", ' opacity="0.65"');
  }
  function agua(i, r, y, h, cores) {
    var c = cores || ["#a6d2d6", "#6faebd", "#4a8398"], s = deg(i + "ag", [[0, c[0]], [0.35, c[1]], [1, c[2]]]) + ret(0, y, W, h - y, "url(#" + i + "ag)"), a = "", b = "";
    for (var k = 0; k < Math.max(8, (h - y) / 2.2); k++) { var x = r() * 580, yy = y + 4 + r() * (h - y - 6), w = 14 + r() * 34, q = "M" + n(x) + " " + n(yy) + "q" + n(w / 4) + "-2.6 " + n(w / 2) + " 0t" + n(w / 2) + " 0"; if (k % 2) a += q; else b += q; }
    var u = ' stroke="#f3fbf6" stroke-width="1.5" stroke-opacity="0.75" stroke-linecap="round" class="cr-agua';
    return s + cam(a, "none", u + '"') + cam(b, "none", u + ' cr-agua-2"');
  }

  // ---------- Paredes ----------
  function pedras(i, r, y) {
    var s = deg(i + "pp", [[0, "#cdbb98"], [0.6, "#e6d8b8"], [1, "#d8c7a2"]]) + ret(0, 0, W, y, "url(#" + i + "pp)"), d = "", cl = "", es = "", h = 22;
    for (var f = 0, yy = y - h; yy > -h; yy -= h, f++) {
      d += "M0 " + yy + "H600";
      for (var x = f % 2 ? -18 : 4; x < W; x += 40 + r() * 22) { d += "M" + n(x) + " " + yy + "v" + h; var q = r(); if (q > 0.8) cl += "M" + n(x + 3) + " " + (yy + 3) + "h28v" + (h - 6) + "h-28z"; else if (q < 0.14) es += "M" + n(x + 3) + " " + (yy + 3) + "h30v" + (h - 6) + "h-30z"; }
    }
    return s + cam(cl, "#f4ead0", ' opacity="0.7"') + cam(es, "#bda780", ' opacity="0.5"') + cam(d, "none", ' stroke="#8f7a54" stroke-width="1.2" stroke-opacity="0.38"');
  }
  function cal(i, y) { // reboco claro com rodapé de madeira
    return deg(i + "cl", [[0, "#ead9b4"], [0.5, "#f7ecd0"], [1, "#eadbb8"]]) + ret(0, 0, W, y, "url(#" + i + "cl)") +
      deg(i + "rd", [[0, "#c1935c"], [1, "#94652f"]]) + ret(0, y - 26, W, 26, "url(#" + i + "rd)", t(1.2, 0.4)) + ret(0, y - 26, W, 3, "#e9c48c", ' opacity="0.8"') +
      cam("M60 " + (y - 22) + "v22M140 " + (y - 22) + "v22M220 " + (y - 22) + "v22M300 " + (y - 22) + "v22M380 " + (y - 22) + "v22M460 " + (y - 22) + "v22M540 " + (y - 22) + "v22", "none", ' stroke="#5a3415" stroke-width="1.2" stroke-opacity="0.45"');
  }
  function painel(i, y) { // parede de tábuas de pé
    var d = ""; for (var x = 0; x <= W; x += 37.5) d += "M" + x + " 0V" + y;
    return deg(i + "pn", [[0, "#cda877"], [0.55, "#e6c998"], [1, "#d0aa76"]]) + ret(0, 0, W, y, "url(#" + i + "pn)") + cam(d, "none", ' stroke="#7a5228" stroke-width="1.4" stroke-opacity="0.4"') +
      cam("M10 30q6 14 0 40M128 90q8 18 2 50M250 20q-6 20 2 44M402 70q7 16 0 42M516 24q-7 18 0 40", "none", ' stroke="#9a6d38" stroke-width="1.2" stroke-opacity="0.4"');
  }
  function janela(i, x, y, w, h, tipo) { // em arco, com paisagem e um facho de luz
    var id = i + "jn" + n(x), d = "M" + n(x - w / 2) + " " + (y + h) + "V" + n(y + w / 2) + "a" + n(w / 2) + " " + n(w / 2) + " 0 0 1 " + w + " 0V" + (y + h) + "z", c = CEUS[tipo || "dia"];
    return deg(id, [[0, c[0]], [0.7, c[2]], [1, c[2]]]) + '<clipPath id="' + id + 'c"><path d="' + d + '"/></clipPath>' +
      cam(d, "none", ' stroke="#a8926a" stroke-width="9"') + cam(d, "url(#" + id + ")") +
      '<g clip-path="url(#' + id + 'c)">' + nuvem(x - w * 0.45, y + h * 0.42, w * 0.7, "#ffffff", 0.9) + cam("M" + (x - w) + " " + (y + h) + "q" + w * 0.5 + " " + n(-h * 0.42) + " " + w + " " + n(-h * 0.14) + "t" + w + " 0v" + h + "h" + -2 * w + "z", tipo === "neve" ? "#e4ecee" : "#9dbb86") + "</g>" +
      cam("M" + x + " " + y + "V" + (y + h) + "M" + n(x - w / 2) + " " + n(y + h * 0.55) + "h" + w, "none", ' stroke="#6e5433" stroke-width="2.4"') + cam(d, "none", t(1.8, 0.6)) +
      ret(x - w / 2 - 7, y + h, w + 14, 6, "#c4ae83", t(1.2, 0.5));
  }
  function facho(i, x, y, w, ate) { return deg(i + "fc", [[0, "#fff3c4", 0.55], [1, "#fff3c4", 0]]) + cam("M" + (x - w / 2) + " " + y + "h" + w + "L" + (x + w * 1.6) + " " + ate + "H" + (x + w * 0.1) + "z", "url(#" + i + "fc)"); }

  // ---------- Coisas ----------
  function arvore(x, y, e, cor) {
    var c = cor || ["#6f8f45", "#8aa957", "#a9c16f"];
    return em(x, y, e, cam("M-5 0q3-20 1-34h9q-2 16 2 34z", "#8a5f33", t(1.4)) + g("cr-planta", cam("M-26-34q-16-16 2-28q-4-24 18-24q14-16 28 0q20 0 16 22q16 14-2 30q-14 10-32 4q-18 6-30-4z", c[0], t(1.6)) +
      cam("M-20-44q-8-14 8-20q0-18 18-14q14-8 20 6q12 4 6 16q-14-6-24 4q-14-6-28 8z", c[1]) + cam("M-8-62q2-12 14-10q8-6 14 4q-14-2-28 6z", c[2])));
  }
  function moita(x, y, e, cor) { return em(x, y, e, cam("M-22 0q-6-14 8-16q4-12 16-6q14-6 16 8q12 2 6 14z", cor || "#86a352", t(1.3, 0.45)) + cam("M-10-10q6-8 14-4q8-4 12 4q-14-2-26 0z", "#b3c879")); }
  function casa(x, y, e, tel, par) {
    return em(x, y, e, ret(-20, -26, 40, 26, par || "#f0dfb8", t(1.4)) + cam("M-26-24L0-48L26-24z", tel || "#b5583a", t(1.4)) + cam("M0-48L26-24H12z", "#000", ' opacity="0.13"') +
      ret(-5, -14, 10, 14, "#7a4a24", t(1)) + ret(-16, -20, 7, 7, "#8fb7c4", t(1)) + ret(9, -20, 7, 7, "#8fb7c4", t(1)) + ret(10, -46, 6, 12, "#c9a884", t(1)));
  }
  function fumaca(x, y) { return bola(x, y, 4, "#fffaf0", ' class="cr-fumo" opacity="0.6"') + bola(x + 3, y - 8, 5, "#fffaf0", ' class="cr-fumo cr-fumo-2" opacity="0.5"'); }
  function torreI(x, y, e, tel) { // igreja com torre
    return em(x, y, e, ret(-6, -30, 46, 30, "#eadbb5", t(1.4)) + cam("M-8-29L16-46L44-29z", tel || "#8a6a4a", t(1.4)) + ret(-22, -58, 18, 58, "#e3d2a8", t(1.4)) + cam("M-25-57L-13-88L-1-57z", tel || "#8a6a4a", t(1.4)) + cam("M-13-88v-9M-17-94h8", "none", t(1.6)) +
      cam("M-17-38v-6a4 4 0 0 1 8 0v6zM8-10v-8a4 4 0 0 1 8 0v8zM24-10v-8a4 4 0 0 1 8 0v8z", "#7a5a3a"));
  }
  function gente(x, y, e, cor, chapeu) { // um espectador pequeno
    return em(x, y, e, cam("M-6 0l1-12h10l1 12z", "#6b4a2b") + cam("M-8-10q0-16 8-16t8 16z", cor, t(1.3)) + bola(0, -31, 5.5, "#f1cfa4", t(1.3)) + (chapeu ? cam("M-8-33q8-4 16 0q-2-8-8-8t-8 8z", chapeu, t(1.2)) : cam("M-5.500-33q5.500-7 11 0q-5-3-11 0z", "#5a3a1c")));
  }
  function predios(r, x1, x2, y, h, cor, luz) {
    var s = "", w; for (var x = x1; x < x2; x += w + 3) {
      w = 18 + r() * 22; var a = h * (0.45 + r() * 0.55), d = "";
      for (var yy = y - a + 7; yy < y - 6; yy += 10) for (var q = x + 4; q < x + w - 5; q += 7) if (r() > 0.25) d += "M" + n(q) + " " + n(yy) + "h3.500v5h-3.500z";
      s += ret(x, y - a, w, a, cor) + (r() > 0.6 ? ret(x + w * 0.3, y - a - 6, w * 0.4, 7, cor) : "") + (d ? cam(d, luz, ' opacity="0.75"') : "");
    } return s;
  }
  function grua(x, y, h, lanca, cor, op) {
    var d = "", k; for (k = y; k > y - h; k -= 9) d += "M" + (x - 3) + " " + k + "l6-9M" + (x + 3) + " " + k + "l-6-9";
    return '<g opacity="' + (op || 0.8) + '">' + cam("M" + (x - 3) + " " + y + "V" + (y - h) + "h6V" + y + d + "M" + (x - 26) + " " + (y - h) + "H" + (x + lanca) + "M" + x + " " + (y - h - 14) + "L" + (x + lanca * 0.7) + " " + (y - h) + "M" + x + " " + (y - h - 14) + "L" + (x - 24) + " " + (y - h) + "M" + x + " " + (y - h) + "v-14M" + (x + lanca * 0.75) + " " + (y - h) + "v" + n(h * 0.3), "none", ' stroke="' + cor + '" stroke-width="1.8"') + "</g>";
  }
  function barco(x, y, e, vela) {
    return g("cr-barco", em(x, y, e, cam("M-26-6h52q-4 14-14 14h-26q-9 0-12-14z", "#8a5a2b", t(1.5)) + cam("M0-6V-46", "none", t(2, 0.8)) + cam("M2-44q22 14 20 34H2z", vela || "#f7ecd2", t(1.4)) + cam("M-2-40q-14 14-14 30H-2z", "#e8cfa0", t(1.4)) + cam("M0-46l12 3-12 4z", "#8b1a1a")));
  }
  function vela(x, y) { return ret(x - 4, y - 18, 8, 18, "#f7ecd2", t(1.2)) + g("cr-chama", cam("M" + x + " " + (y - 30) + "q6 7 0 11q-6-4 0-11z", "#f2a03c")) + ret(x - 9, y - 1, 18, 3, "#b8892c", t(1)); }
  function livros(x, y, lista) { var s = "", k = x; lista.forEach(function (l) { s += ret(k, y - l[1], l[0], l[1], l[2], t(1.1)) + ret(k, y - l[1] + 4, l[0], 2, "#f1d88a", ' opacity="0.75"'); k += l[0]; }); return s; }
  function estante(x, y, w, dentro) { return dentro + ret(x, y, w, 6, "#a8733d", t(1.3)) + cam("M" + (x + 10) + " " + (y + 6) + "q0 10 -6 10h-2v-10zM" + (x + w - 10) + " " + (y + 6) + "q0 10 6 10h2v-10z", "#8a5a2b"); }
  function frasco(x, y, cor) { return cam("M" + (x - 3) + " " + (y - 24) + "h6v8l7 12q1 4-4 4h-12q-5 0-4-4l7-12z", "#eef6f2", t(1.2) + ' fill-opacity="0.85"') + cam("M" + (x - 6) + " " + (y - 10) + "h12l4 6q1 4-4 4h-12q-5 0-4-4z", cor, ' opacity="0.9"'); }
  function ferramentas(x, y) { // martelo, esquadro, serrote pendurados
    return cam("M" + x + " " + y + "v34", "none", ' stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"') + ret(x - 9, y - 4, 18, 8, "#7d858c", t(1.2)) +
      cam("M" + (x + 26) + " " + (y - 4) + "v32h24zM" + (x + 31) + " " + (y + 9) + "v14h10z", "#d9b45c", t(1.2) + ' fill-rule="evenodd"') +
      cam("M" + (x + 68) + " " + (y - 4) + "l12 2 4 38-8 2-3-3-1 4-3-4-1 4-3-5z", "#b8c0c4", t(1.2)) + cam("M" + (x + 64) + " " + (y - 8) + "h18v9h-18z", "#8a5a2b", t(1.2));
  }
  function bandeirolas(x1, y1, x2, y2, q, queda) {
    var d = "M" + x1 + " " + y1 + "Q" + (x1 + x2) / 2 + " " + ((y1 + y2) / 2 + queda * 2) + " " + x2 + " " + y2, s = "", c = ["#b5583a", "#e3b84a", "#3f7c86", "#8a9f4c"];
    for (var k = 1; k < q; k++) { var u = k / q, x = x1 + (x2 - x1) * u, y = (1 - u) * (1 - u) * y1 + 2 * u * (1 - u) * ((y1 + y2) / 2 + queda * 2) + u * u * y2; s += cam("M" + n(x - 6) + " " + n(y) + "h12l-6 13z", c[k % 4], t(1, 0.4)); }
    return g("cr-pano", cam(d, "none", t(1.3, 0.6)) + s);
  }
  function lenha(x, y, q) { var s = "", k, l; for (l = 0; l < q; l++) for (k = 0; k < q - l; k++) { var a = x + k * 13 + l * 6.5, b = y - 6 - l * 11; s += bola(a, b, 6.5, "#c99a5e", t(1.3)) + bola(a, b, 3, "none", ' stroke="#8a5a2b" stroke-width="1"'); } return s; }
  function pilhaTijolo(x, y) { var s = "", l, k; for (l = 0; l < 3; l++) for (k = 0; k < 4 - (l > 1 ? 1 : 0); k++) s += ret(x + k * 14 + (l % 2 ? 4 : 0), y - 8 - l * 8, 13, 7.5, l % 2 ? "#c1684a" : "#b5583a", t(1, 0.5)); return s; }
  function cone(x, y) { return cam("M" + (x - 6) + " " + y + "l5-18h2l5 18z", "#e07b39", t(1.1)) + ret(x - 4, y - 9, 8, 3.5, "#fff3e0") + ret(x - 9, y - 2, 18, 3, "#c75b12"); }
  function neve(r, q, h) { var s = ["", ""]; for (var k = 0; k < q; k++) { var x = r() * W, y = r() * h; s[k % 2] += "M" + n(x) + " " + n(y) + "h0.01"; } return ["", " cr-neve-2"].map(function (c, k) { return cam(s[k], "none", ' stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity="0.9" class="cr-neve' + c + '"'); }).join(""); }
  function peixe(x, y, e, cor, classe) { return g("cr-peixe" + (classe || ""), em(x, y, e, cam("M-14 0q10-10 24-2q4 2 4 2t-4 2q-14 8-24-2l-9 7q3-7 0-14z", cor, t(1.3)) + bola(8, -2, 1.6, "#2b1710"))); }
  function rocha(x, y, e, cor) { return em(x, y, e, cam("M-20 0l4-14 12-8 14 4 10 18z", cor || "#a99c82", t(1.4)) + cam("M-4-22l14 4 10 18h-14z", "#000", ' opacity="0.12"')); }
  function bancada(i, y, h) { return deg(i + "bn", [[0, "#d8a96c"], [0.18, "#c08d51"], [1, "#8f5f2e"]]) + ret(0, y, W, h - y, "url(#" + i + "bn)") + ret(0, y, W, 3, "#f3d3a0", ' opacity="0.75"') +
    cam("M0 " + n(y + (h - y) * 0.36) + "q150-6 300 0t300 0M0 " + n(y + (h - y) * 0.7) + "q180 7 330 0t270 0", "none", ' stroke="#6e4520" stroke-width="1.2" stroke-opacity="0.45"'); }
  function flamula(x, y, w, h, cor, marca) { return g("cr-pano", cam("M" + x + " " + y + "h" + w + "v" + h + "l" + -w / 2 + "-10l" + -w / 2 + " 10z", cor, t(1.4)) + cam("M" + (x + 4) + " " + y + "v" + (h - 6) + "M" + (x + w - 4) + " " + y + "v" + (h - 6), "none", ' stroke="#e3b84a" stroke-width="1.6"') + em(x + w / 2, y + h * 0.42, 1, marca || cam("M0-9l8 15h-16z", "none", ' stroke="#f1d88a" stroke-width="2.4" stroke-linejoin="round"'))) + ret(x - 5, y - 4, w + 10, 5, "#8a5a2b", t(1.1)); }

  // Oficina: parede, janela, ferramentas e estante; muda o lado para não repetir
  function oficina(i, r, y, h, cfg) {
    cfg = cfg || {};
    return (cfg.parede === "tabua" ? painel(i, y) : cfg.parede === "cal" ? cal(i, y) : pedras(i, r, y)) + (cfg.janela ? facho(i, cfg.janela[0], cfg.janela[1] + 20, cfg.janela[2], y) + janela(i, cfg.janela[0], cfg.janela[1], cfg.janela[2], cfg.janela[3], cfg.ceu) : "") + (cfg.coisas || "") +
      (cfg.chao === "banca" ? bancada(i, y, h) : cfg.chao === "laje" ? lajes(i, y, h) : tabuas(i, y, h)) + (cfg.frente || "");
  }

  // =====================================================================
  // Um cenário por runa: [altura do desenho, função]
  // =====================================================================
  var CENARIOS = {
    // Equilíbrio: templo antigo no alto do morro
    "0.7": [230, function (i, r) {
      return ceu(i, "manha", 205, [[60, 44, 130], [400, 60, 150]]) + sol(i, 540, 40, 15) + serra(r, 196, 70) + morros(r, 200) +
        em(300, 197, 0.52, ret(-52, -8, 104, 8, "#e3d5b2", t(1.2, 0.4)) + [-44, -26, -8, 10, 28].map(function (x) { return ret(x, -44, 9, 36, "#f1e6c8", t(1.2, 0.4)); }).join("") + ret(-50, -52, 100, 8, "#e3d5b2", t(1.2, 0.4)) + cam("M-54-52L0-74L54-52z", "#efe2c0", t(1.2, 0.4))) +
        grama(i, r, 205, 230) + arvore(42, 207, 0.95) + arvore(566, 207, 0.8) + moita(520, 208, 0.7) + rocha(82, 212, 0.55);
    }],
    // Arco: aqueduto e estrada romana
    "0.8": [230, function (i, r) {
      var arcos = ""; for (var x = -10; x < 610; x += 42) arcos += "M" + x + " 190V148h42V190h-8v-18a13 13 0 0 0-26 0v18z";
      return ceu(i, "tarde", 208, [[330, 52, 170], [30, 60, 120]]) + sol(i, 500, 52, 17) + serra(r, 186, 76) + cam(arcos, "#d9c49c", t(1.1, 0.28)) + ret(-5, 142, 610, 7, "#e6d5ae", t(1.1, 0.28)) + morros(r, 204) +
        grama(i, r, 208, 230) + arvore(48, 211, 1, ["#5f7d42", "#7a9850", "#9db766"]) + arvore(556, 211, 1.05, ["#5f7d42", "#7a9850", "#9db766"]) + moita(104, 212, 0.7) + rocha(500, 216, 0.6) + aves(150, 46);
    }],
    // Quadrado e triângulo: pátio do carpinteiro na vila
    "1.3": [260, function (i, r) {
      return ceu(i, "dia", 222, [[20, 40, 130], [250, 34, 120], [440, 52, 150]]) + serra(r, 200, 74) + morros(r, 212) + casa(300, 214, 1.05) + fumaca(313, 158) + casa(262, 214, 0.75, "#8a6a4a") + casa(340, 214, 0.8, "#3f7c86") +
        aves(292, 60) + terra(i, r, 222, 260) + arvore(20, 224, 1.1) + moita(588, 224, 0.9) + lenha(562, 224, 3) + moita(330, 224, 0.5) + moita(272, 224, 0.45);
    }],
    // Represa do castor
    "1.4": [260, function (i, r) {
      var castor = em(552, 251, 0.9, cam("M22-4q16 2 14-6t-18-6z", "#6b4526", t(1.4)) + cam("M-16 0q-6-24 12-26q22-2 26 26z", "#9a6638", t(1.6)) + cam("M-8 0q-2-14 8-15t9 15z", "#c99a68") + bola(-8, -28, 10, "#a8733f", t(1.6)) + bola(-15, -36, 3, "#8a5a2b", t(1.2)) + bola(-2, -37, 3, "#8a5a2b", t(1.2)) + bola(-11, -30, 1.5, "#2b1710") + cam("M-16-26q-3-1-2-3h5z", "#2b1710") + ret(-15, -24, 5, 5, "#fffaf0", t(0.9)) + cam("M-34-12l30 4", "none", ' stroke="#7a4a24" stroke-width="5" stroke-linecap="round"'));
      return ceu(i, "manha", 225, [[60, 40, 140], [380, 30, 150]]) + sol(i, 520, 44, 15) + serra(r, 170, 80, true) + morros(r, 190) + '<g opacity="0.75">' + P.mata(r, -6, 610, 214, 62, "#7d9f7c", 26) + "</g>" + P.mata(r, 420, 610, 226, 52, "#5f8455", 24) + P.mata(r, -8, 60, 226, 50, "#5f8455", 22) +
        peixe(70, 208, 0.8, "#e08a4a") + peixe(180, 214, 0.6, "#d9b45c", " cr-peixe-2") + terra(i, r, 225, 260, ["#c9b183", "#a98c5e", "#82663e"]) + cam("M8 226q4-22-2-34M16 226q2-16 8-26M112 226q3-14-2-22M250 226q-2-14 4-22", "none", ' stroke="#4f7a4a" stroke-width="2.4" stroke-linecap="round" class="cr-planta"') + castor;
    }],
    // Corrida da obra
    "1.5": [170, function (i, r) {
      return ceu(i, "chuva", 150, [[-10, 26, 210, "#66757f", 0.95], [330, 30, 220, "#e6e6da", 0.9]]) + '<g opacity="0.55">' + predios(r, 0, 236, 150, 70, "#8c9ba3", "#f6e3a4") + predios(r, 362, 600, 150, 60, "#a3aeb0", "#f6e3a4") + "</g>" +
        terra(i, r, 150, 170) + pilhaTijolo(172, 152) + cone(236, 153) + cone(366, 153) + cam("M66 152q24-26 50 0z", "#dfc48a", t(1.3)) + gente(142, 152, 0.75, "#e07b39", "#f2c53c") + gente(402, 152, 0.75, "#3f7c86", "#f2c53c") + ret(560, 138, 30, 14, "#8d9aa8", t(1.3)) + ret(564, 126, 22, 12, "#a3afbb", t(1.3));
    }],
    // Concreto que se cura: um corte do chão, com o céu em cima
    "1.6": [250, function (i, r) {
      var pontos = ""; for (var k = 0; k < 40; k++) pontos += "M" + n(r() * 600) + " " + n(64 + r() * 180) + "h0.01";
      return ceu(i, "chuva", 60, [[180, 24, 240, "#6f7d87", 0.95], [20, 34, 150, "#e8e8dc", 0.8], [440, 34, 150, "#e8e8dc", 0.8]]) + deg(i + "so", [[0, "#a97f4e"], [0.5, "#8a6238"], [1, "#6b4826"]]) + ret(0, 50, W, 200, "url(#" + i + "so)") + cam(pontos, "none", ' stroke="#d9b787" stroke-width="5" stroke-linecap="round" opacity="0.55"') +
        cam("M0 52q20-5 40 0v6H0zM560 52q20-5 40 0v6h-40z", "#8aa552") + cam("M8 52q-1-10-5-14M8 52q1-12 5-16M24 52q0-10 4-14M576 52q-2-10-6-14M576 52q2-12 5-15M592 52q0-9 3-12", "none", ' stroke="#5d7a37" stroke-width="2" stroke-linecap="round" class="cr-planta"') +
        cam("M14 120q14 20 4 50t10 60M588 90q-14 26-4 54t-10 70", "none", ' stroke="#5a3a1c" stroke-width="2.6" stroke-opacity="0.5" stroke-linecap="round"');
    }],
    // Cavalos de Magdeburgo
    "2.2": [240, function (i, r) {
      return ceu(i, "manha", 205, [[70, 40, 150], [380, 46, 160]]) + sol(i, 296, 34, 13) + serra(r, 186, 60) + morros(r, 198) + '<g opacity="0.85">' + torreI(234, 200, 0.6) + casa(200, 200, 0.55) + casa(378, 200, 0.62, "#8a6a4a") + casa(404, 200, 0.55, "#3f7c86") + "</g>" +
        gente(214, 206, 0.62, "#8b1a1a", "#3b2412") + gente(228, 206, 0.56, "#3f7c86") + gente(374, 206, 0.62, "#b8892c", "#3b2412") + gente(388, 206, 0.56, "#6a4d8a") + aves(130, 52) + grama(i, r, 205, 240) + arvore(14, 208, 0.95) + moita(592, 208, 0.8);
    }],
    // Vidro e aço: a sala de ensaios
    "2.3": [200, function (i, r) {
      return oficina(i, r, 180, 200, { janela: [300, 8, 62, 52], chao: "laje", coisas: estante(34, 58, 118, frasco(56, 58, "#3f8fa0") + frasco(84, 58, "#c75b12") + livros(104, 58, [[9, 26, "#8b1a1a"], [8, 30, "#3f5d8a"], [10, 24, "#6b7c3a"]])) + ferramentas(470, 22) },
        1) + cam("M52 126h496v18H52z", "#7d858c", t(1.6)) + ret(52, 126, 496, 5, "#b3bbc0") + cam("M74 144h26l6 38H68zM500 144h26l6 38h-38z", "#69727a", t(1.6)) + bola(64, 135, 3, "#4a5258") + bola(536, 135, 3, "#4a5258");
    }],
    // Contraforte: a catedral
    "2.4": [280, function (i, r) {
      return ceu(i, "tarde", 240, [[220, 40, 170], [440, 60, 150], [-20, 60, 110]]) + sol(i, 520, 70, 16) + morros(r, 226) + '<g opacity="0.8">' + casa(462, 230, 0.7) + casa(492, 230, 0.85, "#8a6a4a") + casa(528, 230, 0.7, "#3f7c86") + casa(214, 230, 0.7) + casa(244, 230, 0.6, "#8a6a4a") + "</g>" + aves(420, 60) + aves(210, 74) +
        grama(i, r, 240, 280) + arvore(576, 242, 1) + moita(196, 242, 0.6) + moita(538, 243, 0.6);
    }],
    // Impacto do saco de areia
    "2.5": [240, function (i, r) {
      return oficina(i, r, 210, 240, { parede: "tabua", janela: [82, 30, 64, 66], coisas: ferramentas(484, 40) + estante(438, 118, 140, livros(452, 118, [[10, 26, "#8b1a1a"], [9, 30, "#3f7c86"], [12, 24, "#b8892c"]]) + frasco(506, 118, "#8a9f4c") + frasco(534, 118, "#c75b12")), frente: cam("M34 212q-6-34 12-44h22q18 10 12 44z", "#d9c49a", t(1.5)) + cam("M46 168l11-8 11 8", "none", t(1.5)) + ret(520, 186, 50, 26, "#b07a43", t(1.5)) + cam("M520 186l50 26M570 186l-50 26", "none", t(1.2, 0.4)) });
    }],
    // Treliça: ponte sobre o vale
    "3.1": [250, function (i, r) {
      return ceu(i, "dia", 214, [[30, 44, 150], [390, 38, 160]]) + sol(i, 556, 40, 13) + serra(r, 180, 84, true) + morros(r, 200) + '<g opacity="0.8">' + P.mata(r, 90, 520, 214, 34, "#7fa070", 20) + "</g>" + agua(i, r, 212, 250) +
        cam("M0 206h84q10 10 8 22t14 22H0z", "#b39b74", t(1.5)) + cam("M600 206h-84q-10 10-8 22t-14 22h106z", "#b39b74", t(1.5)) + cam("M0 206h84q-2 8-20 8t-30 4-34 2zM600 206h-84q2 8 20 8t30 4 34 2z", "#93ad5c") + arvore(22, 208, 0.8) + arvore(580, 208, 0.9) + moita(52, 208, 0.45) + aves(280, 40);
    }],
    // Patins: lago congelado
    "3.2": [220, function (i, r) {
      return ceu(i, "neve", 190, [[60, 44, 150], [360, 34, 170]]) + serra(r, 164, 78, true) + cam(P.colina(r, W, 176, 18, 196), "#dfe9ee") + P.mata(r, -6, 130, 188, 50, "#7fa0a0", 24) + P.mata(r, 480, 612, 188, 54, "#7fa0a0", 24) + '<g opacity="0.6">' + P.mata(r, 130, 480, 184, 30, "#a4bcc0", 20) + "</g>" +
        casa(298, 186, 0.8, "#f4f8f8", "#d8b98a") + fumaca(308, 146) + bandeirolas(-4, 8, 604, 8, 22, 9) + deg(i + "ge", [[0, "#f4fafb"], [0.3, "#d5e8ee"], [1, "#b4d3de"]]) + ret(0, 188, W, 32, "url(#" + i + "ge)") + cam("M-4 192q60-14 130-4t150-2 160 2 168 4v-8q-90-8-170-4t-170 0-160-2-112 4z", "#ffffff") +
        cam("M40 204l40-7M118 214l70-11M260 212l46-8M340 216l80-12M480 206l60-8M540 216l40-6", "none", ' stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.9"') + neve(r, 46, 186);
    }],
    // Densidade: o cais
    "3.3": [240, function (i, r) {
      return ceu(i, "dia", 80, [[60, 34, 150], [420, 30, 150]]) + sol(i, 530, 26, 11) + serra(r, 72, 34) + deg(i + "lg", [[0, "#8fc4cc"], [1, "#6fb0be"]]) + ret(0, 66, W, 16, "url(#" + i + "lg)") + barco(150, 67, 0.62) + barco(470, 67, 0.5, "#e8b9a0") +
        deg(i + "fu", [[0, "#a9d8d8"], [0.5, "#6fb1c0"], [1, "#3f7f96"]]) + ret(40, 70, 520, 156, "url(#" + i + "fu)") + cam("M120 70l40 156h50L150 70zM330 70l-30 156h46L356 70zM470 70l-50 156h40L494 70z", "#ffffff", ' opacity="0.13"') +
        peixe(110, 124, 0.9, "#e08a4a") + peixe(480, 172, 0.8, "#e3b84a", " cr-peixe-2") + peixe(150, 180, 0.6, "#b5583a", " cr-peixe-2") + peixe(446, 112, 0.6, "#7fa8d0") +
        cam("M40 222q60-10 130-2t140 0 130-2 120 2v10H40z", "#dcc48c") + cam("M70 224q8-14 0-28t4-24M82 224q-6-12 2-22M530 224q-8-14 0-30t-4-22M516 224q6-12 0-20", "none", ' stroke="#4f8a5b" stroke-width="4" stroke-linecap="round" class="cr-planta"') + rocha(120, 226, 0.5, "#8a9a92") + rocha(498, 226, 0.45, "#8a9a92") +
        cam("M210 224l4-8 4 8 8 1-6 5 2 7-8-4-7 4 1-7-6-5z", "#e07b59", t(1.1)) + cam("M0 62h40v178H0zM560 62h40v178h-40z", "#b9a57e", t(1.6)) + cam("M0 84h40M0 108h40M0 132h40M0 156h40M0 180h40M0 204h40M20 62v22M12 84v24M28 108v24M14 132v24M26 156v24M12 180v24M560 84h40M560 108h40M560 132h40M560 156h40M560 180h40M560 204h40M580 62v22M572 84v24M588 108v24M574 132v24M586 156v24M572 180v24", "none", ' stroke="#6d5a3a" stroke-width="1.2" stroke-opacity="0.5"') +
        ret(0, 225, W, 15, "#a08a62", t(1.6)) + ret(10, 46, 9, 18, "#7a4a24", t(1.3)) + ret(580, 46, 9, 18, "#7a4a24", t(1.3));
    }],
    // Gangorra de régua: a mesa de estudo
    "3.6": [230, function (i, r) {
      return cal(i, 205) + facho(i, 300, 40, 70, 205) + janela(i, 300, 14, 72, 74) + estante(36, 84, 150, livros(48, 84, [[11, 34, "#8b1a1a"], [9, 40, "#3f5d8a"], [13, 30, "#b8892c"], [10, 36, "#6b7c3a"], [9, 32, "#6a4d8a"]]) + bola(134, 70, 13, "#7fb0bf", t(1.4)) + cam("M124 66q8 6 6 14M136 58q-4 8 6 10t4 8", "none", ' stroke="#8aa552" stroke-width="4"') + ret(127, 82, 14, 3, "#8a5a2b")) +
        flamula(470, 26, 44, 72, "#8b1a1a") + bancada(i, 205, 230) + vela(40, 206) + livros(548, 206, [[13, 24, "#3f7c86"], [11, 30, "#b5583a"], [12, 26, "#b8892c"]]);
    }],
    // Salto e elefante: a tenda do circo
    "4.1": [230, function (i, r) {
      var listras = ""; for (var k = 0; k < 11; k++) listras += "M300-60L" + (k * 60 - 30) + " 172h30z";
      return deg(i + "td", [[0, "#e8b98c"], [0.6, "#f7e4c0"], [1, "#eed3a6"]]) + ret(0, 0, W, 214, "url(#" + i + "td)") + cam(listras, "#d98a6a", ' opacity="0.4"') + bandeirolas(-4, 6, 300, 10, 11, 9) + bandeirolas(300, 10, 604, 6, 11, 9) +
        cam("M0 0h54q8 60-10 96t-14 76H0z", "#a5342c", t(1.6)) + cam("M600 0h-54q-8 60 10 96t14 76h30z", "#a5342c", t(1.6)) + cam("M14 0q8 80-4 170M34 0q8 60-10 110M586 0q-8 80 4 170M566 0q8 60 10 110", "none", ' stroke="#6d1512" stroke-width="3" stroke-opacity="0.5"') + ret(6, 90, 40, 6, "#e3b84a", t(1)) + ret(554, 90, 40, 6, "#e3b84a", t(1)) +
        [78, 104, 496, 522].map(function (x, k) { return gente(x, 168, 0.72, ["#3f7c86", "#b8892c", "#6b7c3a", "#6a4d8a"][k], k % 2 ? "#3b2412" : ""); }).join("") + deg(i + "se", [[0, "#d9b878"], [1, "#a98048"]]) + ret(0, 166, W, 64, "url(#" + i + "se)") + ret(56, 212, 26, 18, "#8a5a2b", t(1.4)) + ret(518, 212, 26, 18, "#8a5a2b", t(1.4)) + ret(287, 212, 26, 18, "#8a5a2b", t(1.4));
    }],
    // Prédio que encolhe
    "4.2": [260, function (i, r) {
      return ceu(i, "tarde", 240, [[30, 60, 170], [400, 46, 170], [180, 110, 120]]) + sol(i, 96, 120, 17) + '<g opacity="0.45">' + predios(r, -4, 600, 236, 110, "#9aa9ae", "#fff0c0") + '</g><g opacity="0.75">' + predios(r, -4, 236, 240, 70, "#b39f8a", "#fff0c0") + predios(r, 364, 600, 240, 74, "#b39f8a", "#fff0c0") + "</g>" + aves(420, 90) + lajes(i, 240, 260) + arvore(214, 242, 0.55) + arvore(392, 242, 0.55) + moita(174, 242, 0.5) + moita(436, 242, 0.5);
    }],
    // Cinco vilões: a bancada
    "4.3": [240, function (i, r) {
      return oficina(i, r, 204, 240, { parede: "cal", chao: "banca", coisas: facho(i, 300, 0, 200, 204) + estante(28, 40, 116, frasco(48, 40, "#3f8fa0") + frasco(76, 40, "#e3b84a") + frasco(104, 40, "#8a9f4c")) + estante(462, 40, 112, livros(474, 40, [[10, 26, "#3f5d8a"], [9, 30, "#8b1a1a"], [11, 24, "#b8892c"], [9, 28, "#6b7c3a"]])), frente: '<ellipse cx="300" cy="212" rx="230" ry="7" fill="#5a3415" opacity="0.28"/>' });
    }],
    // Escolha dos materiais: a vila à beira do rio
    "4.6": [252, function (i, r) {
      return ceu(i, "dia", 210, [[190, 40, 150], [430, 48, 160]]) + sol(i, 390, 36, 13) + serra(r, 176, 70, true) + morros(r, 200) + casa(236, 206, 0.55, "#8a6a4a") + casa(376, 206, 0.6) + aves(224, 84) + grama(i, r, 210, 252) + agua(i, r, 206, 222).replace(/<rect x="0"/, '<rect x="0" clip-path="url(#' + i + 'rio)"').replace(/<path /g, '<path clip-path="url(#' + i + 'rio)" ') + '<clipPath id="' + i + 'rio"><path d="M44 206h142q8 10-6 16H52q-16-6-8-16z"/></clipPath>' + arvore(222, 212, 0.55) + moita(400, 212, 0.6) + moita(588, 212, 0.6);
    }],
    // Guindaste
    "5.1": [270, function (i, r) {
      return ceu(i, "dia", 250, [[250, 110, 170], [40, 130, 140], [400, 150, 160]]) + '<g opacity="0.5">' + predios(r, -4, 160, 246, 90, "#94a7ae", "#fff0c0") + predios(r, 250, 540, 246, 96, "#94a7ae", "#fff0c0") + "</g>" + grua(52, 248, 120, 46, "#a9834a", 0.5) + morros(r, 246).replace(/#b9cfc4/g, "none") +
        terra(i, r, 250, 270) + pilhaTijolo(66, 252) + cone(154, 253) + cone(250, 253) + gente(138, 253, 0.8, "#e07b39", "#f2c53c") + cam("M10 252q24-24 52 0z", "#dfc48a", t(1.3)) + aves(330, 150);
    }],
    // Rolete e engaste: ponte no sol
    "5.3": [230, function (i, r) {
      return ceu(i, "dia", 200, [[20, 40, 140], [430, 46, 150]]) + halo(i + "qt", [[0, "#ffb84a", 0.75], [1, "#ffb84a", 0]]) + '<rect class="cr-calor" x="80" y="-120" width="440" height="280" fill="url(#' + i + 'qt)"/>' + sol(i, 300, 34, 17) + serra(r, 174, 70) + morros(r, 190) + agua(i, r, 188, 230) +
        cam("M0 196h64q26 2 34 14t34 20H0z", "#b8a37b", t(1.4)) + cam("M600 196h-64q-26 2-34 14t-34 20h132z", "#b8a37b", t(1.4)) + cam("M0 196h64q12 1 20 6-30 4-84 4zM600 196h-64q-12 1-20 6 30 4 84 4z", "#93ad5c") + arvore(22, 199, 0.8) + arvore(580, 199, 0.75) + moita(46, 200, 0.4) + barco(300, 214, 0.5);
    }],
    // Colunas a mais: a praça do templo
    "5.6": [220, function (i, r) {
      return ceu(i, "manha", 200, [[20, 40, 150], [410, 36, 160]]) + sol(i, 556, 34, 12) + serra(r, 176, 60) + morros(r, 190) + '<g opacity="0.7">' + casa(214, 196, 0.6) + casa(246, 196, 0.7, "#8a6a4a") + torreI(330, 196, 0.6) + casa(400, 196, 0.65, "#3f7c86") + "</g>" + P.mata(r, 0, 60, 202, 70, "#6f9160", 20) + P.mata(r, 546, 606, 202, 70, "#6f9160", 20) + lajes(i, 200, 220);
    }],
    // Pêndulo do tufão
    "6.1": [270, function (i, r) {
      var chuva = ""; for (var k = 0; k < 40; k++) { var x = r() * 640, y = r() * 230; chuva += "M" + n(x) + " " + n(y) + "l-14 7"; }
      return ceu(i, "tufao", 255, [[-20, 34, 240, "#4f5d69", 0.95], [180, 26, 260, "#5c6a75", 0.9], [400, 40, 240, "#4f5d69", 0.9], [90, 80, 170, "#8793a0", 0.6]]) + '<g opacity="0.55">' + serra(r, 236, 60) + predios(r, -4, 236, 252, 84, "#75858f", "#ffe7a0") + predios(r, 366, 604, 252, 78, "#75858f", "#ffe7a0") + "</g>" +
        cam(chuva, "none", ' stroke="#eef4f4" stroke-width="1.6" stroke-opacity="0.6" stroke-linecap="round" class="cr-chuva"') + lajes(i, 255, 270) + em(196, 257, 1, g("cr-planta", cam("M-2 0q4-20 14-34l4 2q-8 14-10 32z", "#7a5230", t(1.2)) + cam("M12-34q20-12 34 2-14-2-20 6 14 0 18 12-14-10-26-8-2 8-6 10 0-12 0-22z", "#6f8f55", t(1.2)))) + em(424, 257, 0.9, g("cr-planta", cam("M-2 0q4-20 14-34l4 2q-8 14-10 32z", "#7a5230", t(1.2)) + cam("M12-34q20-12 34 2-14-2-20 6 14 0 18 12-14-10-26-8-2 8-6 10 0-12 0-22z", "#6f8f55", t(1.2))));
    }],
    // Viga do diploma: o salão da Guilda
    "6.3": [230, function (i, r) {
      return pedras(i, r, 200) + facho(i, 300, 30, 84, 200) + janela(i, 300, 10, 84, 72, "tarde") + flamula(176, 10, 40, 66, "#3f5d8a") + flamula(388, 10, 40, 66, "#8b1a1a") + ret(30, 20, 90, 64, "#8a5a2b", t(1.5, 0.6)) + ret(36, 26, 78, 52, "#efe0ba", t(1, 0.4)) + lajes(i, 200, 230) + livros(16, 202, [[12, 26, "#8b1a1a"], [11, 32, "#3f7c86"], [13, 24, "#b8892c"]]) + vela(576, 202);
    }],
    // Flecha do cabo: a baía
    "6.6": [240, function (i, r) {
      return ceu(i, "tarde", 212, [[150, 46, 170], [400, 36, 150], [-30, 70, 120]]) + sol(i, 300, 150, 20) + serra(r, 200, 76) + morros(r, 208) + '<g opacity="0.75">' + predios(r, 190, 270, 210, 40, "#a99a92", "#fff0c0") + predios(r, 340, 410, 210, 34, "#a99a92", "#fff0c0") + "</g>" + agua(i, r, 210, 240, ["#f0cf9c", "#8fb6b8", "#4f8a9c"]) + barco(206, 222, 0.6) + barco(400, 226, 0.75, "#f1d1b8") + aves(150, 120) +
        cam("M0 186h50q14 6 16 20t20 34H0z", "#a3906c", t(1.4)) + cam("M600 186h-50q-14 6-16 20t-20 34h86z", "#a3906c", t(1.4)) + cam("M0 186h50q8 3 11 9-30 5-61 5zM600 186h-50q-8 3-11 9 30 5 61 5z", "#93ad5c");
    }],
    // Torre no vento: a torre de vigia no alto do morro
    "0.3": [250, function (i, r) {
      return ceu(i, "manha", 222, [[20, 44, 170], [250, 34, 150], [430, 60, 160], [150, 96, 110]]) + serra(r, 200, 78) + morros(r, 214) + casa(96, 218, 0.8) + casa(130, 218, 0.7, "#8a6a4a") + casa(166, 218, 0.8, "#3f7c86") + P.mata(r, 430, 610, 224, 50, "#7f9f62", 26) + aves(440, 100) + grama(i, r, 222, 250) + arvore(30, 225, 0.95) + moita(246, 225, 0.55) + moita(362, 225, 0.6);
    }],
    // Viga com cores: a lousa da sala de aula (o fundo escuro é o que deixa as cores acesas)
    "0.9": [220, function (i, r) {
      var giz = ' stroke="#f3ead2" stroke-width="1.3" stroke-opacity="0.3" stroke-linecap="round" stroke-linejoin="round"';
      return deg(i + "mo", [[0, "#c08d51"], [1, "#7d5228"]]) + ret(0, 0, W, 220, "url(#" + i + "mo)") + halo(i + "lo", [[0, "#2f4a3f"], [1, "#1b2d27"]]) + '<rect x="9" y="9" width="582" height="202" rx="3" fill="url(#' + i + 'lo)"' + t(2, 0.9) + "/>" +
        cam("M40 60q90-14 180-4t150-6M360 180q90-10 200 0M90 176q60 8 120 0", "none", ' stroke="#f3ead2" stroke-width="16" stroke-opacity="0.035" stroke-linecap="round"') +
        cam("M26 30h34M26 30v34M26 64q20-2 32-26M470 40l24 22 24-22zM482 40v-10M506 40v-10M548 178v18h24v-18zM548 178l24 18M30 186q12-18 24 0t24 0", "none", giz) + ret(78, 207, 26, 5, "#f7f2e2") + ret(112, 207, 16, 5, "#f2c9b0") + ret(138, 204, 30, 8, "#8b1a1a", t(1));
    }],
    // Runa 6.2 (a 6.4 e a 6.5 têm cena própria logo abaixo): a cidade da Aliança (quando a estética cai, o céu fica cinza por cima)
    bloco6: [230, function (i, r) { return ceu(i, "dia", 200, [[70, 40, 150], [300, 34, 150]]) + sol(i, 548, 38, 14) + serra(r, 180, 80, true) + morros(r, 194) + rua(i, r) + aves(300, 84); }],
    "6.4": [265, function (i, r) { return ceu(i, "tarde", 214, [[230, 44, 160], [440, 34, 140]]) + '<g opacity="0.5">' + predios(r, -4, 604, 210, 96, "#a39c98", "#fff0c0") + "</g>" + lajes(i, 214, 265); }],
    "6.5": [270, function (i, r) { return ceu(i, "manha", 122, [[60, 30, 140], [400, 36, 160]]) + '<g opacity="0.5">' + predios(r, -4, 604, 120, 60, "#a5a7a2", "#fff0c0") + "</g>" + ret(0, 120, W, 150, "#8a6a45"); }],
    // Ilha dos Erros Famosos (E.1 a E.6)
    "E.1": [270, function (i, r) { return ceu(i, "manha", 122, [[60, 24, 150], [380, 30, 160]]) + serra(r, 118, 46) + agua(i, r, 118, 152); }],
    "E.2": [280, function (i, r) { return ceu(i, "manha", 214, [[60, 34, 150], [380, 40, 160]]) + serra(r, 212, 80) + agua(i, r, 212, 68); }],
    "E.3": [290, function (i, r) { return oficina(i, r, 264, 290, { chao: "laje" }); }],
    "E.4": [280, function (i, r) { return ceu(i, "manha", 134, [[60, 24, 150], [400, 34, 160]]) + '<g opacity="0.6">' + predios(r, -4, 604, 132, 74, "#a5a7a2", "#fff0c0") + "</g>" + agua(i, r, 130, 150); }],
    "E.5": [300, function (i, r) { return ceu(i, "dia", 216, [[60, 34, 150], [400, 40, 160]]) + serra(r, 196, 60) + morros(r, 212) + ret(0, 214, W, 86, "#8a6a45"); }],
    "E.6": [330, function (i, r) { return ceu(i, "manha", 178, [[60, 34, 150], [400, 40, 160]]) + serra(r, 176, 50) + agua(i, r, 176, 154); }],
    // Runas 2.6 e 3.5: a bancada da mesa que treme e o salão da viga pendurada
    "2.6": [260, function (i, r) { return oficina(i, r, 230, 260, { parede: "cal", chao: "banca", janela: [30, 24, 66, 58] }); }],
    "3.5": [260, function (i, r) { return oficina(i, r, 230, 260, { chao: "laje" }); }],
    // Runa 1.1: o pilar
    bloco1: [250, function (i, r) {
      return oficina(i, r, 222, 250, { chao: "laje", janela: [120, 128, 54, 58], coisas: flamula(20, 14, 38, 60, "#3f7c86"), frente: pilhaTijolo(20, 226) + pilhaTijolo(388, 226) + lenha(98, 226, 2) });
    }],
    "1.2": [250, function (i, r) {
      return ceu(i, "dia", 222, [[30, 44, 150], [400, 36, 150]]) + serra(r, 200, 70) + morros(r, 212) + torreI(140, 218, 0.8) + casa(190, 218, 0.7) + casa(92, 218, 0.75, "#8a6a4a") + casa(412, 218, 0.75, "#3f7c86") + terra(i, r, 222, 250) + pilhaTijolo(20, 226) + gente(228, 226, 0.75, "#8b1a1a", "#b8892c") + moita(580, 224, 0.8);
    }],
    // Runa 2.1: a régua, sobre a mesa do desenhista
    bloco2: [190, function (i, r) {
      return deg(i + "ms", [[0, "#c89a60"], [0.5, "#b98750"], [1, "#9a6a37"]], 'x1="0" y1="0" x2="1" y2="1"') + ret(0, 0, W, 190, "url(#" + i + "ms)") + cam("M0 24q150-8 300 0t300 0M0 60q180 8 330 0t270 0M0 104q150-8 300 0t300 0M0 150q180 8 330 0t270 0", "none", ' stroke="#6e4520" stroke-width="1.2" stroke-opacity="0.4"') +
        '<g transform="rotate(-1.5 300 95)">' + ret(34, 8, 536, 176, "#5a3415", ' opacity="0.25"') + ret(28, 3, 536, 178, "#fbf2da", t(1.2, 0.35)) + cam("M28 40h536M28 76h536M28 112h536M28 148h536M100 3v178M172 3v178M244 3v178M316 3v178M388 3v178M460 3v178M532 3v178", "none", ' stroke="#3f7c86" stroke-width="1" stroke-opacity="0.18"') + "</g>" +
        cam("M58 92l46-70 46 70zM82 80h44l-22-34z", "#d9b45c", t(1.4, 0.5) + ' fill-rule="evenodd" fill-opacity="0.85"') + cam("M470 22l12 0 20 66-5 6-7-4zM482 22l-20 68-7 4-4-7 19-65z", "#b8892c", t(1.3)) + bola(476, 20, 7, "#e3b84a", t(1.3)) + bola(554, 62, 15, "#f7ecd2", t(1.5)) + bola(554, 62, 11, "#7a4a24") + cam("M569 58q12 0 11 8t-13 6", "none", t(3, 0.55));
    }],
    // Runa 3.4: a mola
    bloco3: [230, function (i, r) {
      return oficina(i, r, 192, 230, { parede: "cal", chao: "banca", janela: [140, 10, 66, 58], coisas: estante(214, 62, 130, livros(226, 62, [[10, 28, "#8b1a1a"], [9, 32, "#3f5d8a"], [12, 24, "#b8892c"]]) + frasco(284, 62, "#3f8fa0") + frasco(312, 62, "#c75b12")) });
    }],
    // Runa 4.4: a máquina de fadiga
    bloco4: [220, function (i, r) {
      return oficina(i, r, 184, 220, { janela: [250, 10, 74, 56], chao: "laje", coisas: ferramentas(112, 16) + estante(312, 60, 90, frasco(332, 60, "#e3b84a") + frasco(356, 60, "#3f8fa0") + frasco(380, 60, "#8a9f4c")) });
    }],
    "4.5": [250, function (i, r) { return oficina(i, r, 236, 250, { parede: "cal", chao: "tabua" }) + ret(26, 8, 548, 230, "#fbf2da", t(1.4)); }],
    // Runa 5.2: a viga e o seu momento (o gráfico de baixo fica sobre papel)
    bloco5: [250, function (i, r) { return vigaEm(i, r, function () { return ceu(i, "dia", 166, [[20, 40, 140], [410, 34, 150]]) + sol(i, 552, 38, 12) + serra(r, 140, 64, true) + morros(r, 152) + agua(i, r, 146, 172) + cam("M0 140h120q26 4 40 32H0zM600 140h-120q-26 4-40 32h160z", "#a9bf72") + arvore(40, 144, 0.8) + arvore(560, 144, 0.85) + moita(96, 144, 0.5); }); }],
    "5.4": [265, function (i, r) { return ceu(i, "dia", 235, [[30, 40, 150], [410, 34, 150]]) + serra(r, 200, 80) + morros(r, 238); }],
    "5.5": [260, function (i, r) { return ceu(i, "tarde", 205, [[30, 44, 150], [400, 40, 160]]) + serra(r, 170, 70) + morros(r, 208); }],
  };
  function rua(i, r) { // calçada, rio debaixo da ponte e postes
    var id = i + "ru", s = lajes(i, 200, 230) + '<clipPath id="' + id + '"><path d="M250 200h132q10 16-8 30H258q-18-14-8-30z"/></clipPath><g clip-path="url(#' + id + ')">' + agua(i + "r", r, 198, 230) + "</g>" + cam("M250 200q-10 16 8 30M382 200q10 16-8 30", "none", ' stroke="#8f7a54" stroke-width="4"');
    [74, 156, 404, 482, 572].forEach(function (x) { s += cam("M" + x + " 214v-34", "none", ' stroke="#3b2f28" stroke-width="2.4" stroke-linecap="round"') + bola(x, 178, 4, "#ffe9a0", t(1.1)); });
    return s;
  }
  function vigaEm(i, r, cena) {
    return cena() + ret(0, 171, W, 79, "#5a3415", ' opacity="0.22"') + deg(i + "pf", [[0, "#fbf3dd"], [1, "#efdfba"]]) + cam("M0 174q60-3 120 0t120 0 120 0 120 0 120 0v80H0z", "url(#" + i + "pf)", t(1.2, 0.45)) + cam("M0 192h600M0 210h600M0 228h600", "none", ' stroke="#3f7c86" stroke-width="1" stroke-opacity="0.16"');
  }

  // =====================================================================
  // Personagens e peças que ficam na FRENTE, no lugar do desenho simples de antes.
  // Quem chama é o arquivo da runa: C.peca(grupo, "nome", ...) devolve true se desenhou.
  // =====================================================================
  var PECAS = {
    // 4.1: as quatro patas ocupam os mesmos 150 px do apoio antigo (225 a 375)
    elefante: function () {
      return deg("crElf", [[0, "#c3cbd2"], [0.55, "#9aa5ae"], [1, "#717d87"]]) + cam("M196 92q-18 8-14 40", "none", t(4, 0.95)) + cam("M176 128l6 12 6-11z", "#4a5258") +
        cam("M246 100h30v50h-30zM330 100h30v50h-30z", "#7d8992", t(2, 0.95)) +
        cam("M190 96q4-46 62-52h64q44 2 58 34l2 72h-34l-4-36q-32 10-64 2l-4 34h-34l-6-38q-36-2-40-16z", "url(#crElf)", t(2.2, 0.95)) + cam("M236 150v-5q17-6 34 0v5zM342 150v-5q17-6 34 0v5z", "#f1ead8", t(1.2, 0.8)) +
        cam("M346 62q2-30 34-32t42 26q8 24 6 48-2 18 10 18 8-2 6-10l10-2q4 22-16 24-24 0-26-32l-2-14q-10 8-24 8-28-2-30-34z", "url(#crElf)", t(2.2, 0.95)) + cam("M410 88q16 14 26 6-10 2-16-10z", "#fbf3dc", t(1.4, 0.9)) +
        cam("M352 34q-34-6-34 26t26 36q22-4 22-34t-14-28z", "#aab4bc", t(2, 0.95)) + cam("M350 42q-22-2-22 20t16 24q14-6 14-24t-8-20z", "#d9a9a0", ' opacity="0.7"') + bola(396, 56, 3.6, "#2b1710") + bola(397, 55, 1.2, "#fff") + cam("M388 48q8-6 15 0", "none", t(1.6, 0.8)) +
        cam("M236 46h74l8 44q-44 12-90 0z", "#a5342c", t(2, 0.95)) + cam("M232 84q44 11 84 0", "none", ' stroke="#e3b84a" stroke-width="4"') + cam("M273 54l12 20h-24z", "none", ' stroke="#f1d88a" stroke-width="3" stroke-linejoin="round"') + bola(384, 27, 5, "#e3b84a", t(1.3));
    },
    // 4.1: salto com a ponta fina bem em 300; tênis com a sola de 262 a 342
    salto: function () {
      return cam("M302 104q-2-30-10-58-2-22 4-50h34q2 34-4 58-4 26 0 48z", "#f1cfa4", t(2, 0.95)) + cam("M296-4h34q2 24-3 44h-32q-3-20 1-44z", "#3f5d8a", t(2, 0.95)) + cam("M318 100q12 0 13 12-8 8-24 7l-2 31h-9l-2-28q-18 10-32 26-6 4-46 4-14-1-8-11 24-6 38-19 26-22 50-24 10-2 22 2z", "#a5231f", t(2.2, 0.95)) +
        cam("M210 148q34 2 54-3 14-16 32-26", "none", ' stroke="#e98a72" stroke-width="2.4" stroke-linecap="round" opacity="0.8"') + bola(238, 139, 4, "#e3b84a", t(1.2));
    },
    tenis: function () {
      return cam("M294 104q-2-60 2-110h40q4 60-4 110z", "#3f5d8a", t(2, 0.95)) + cam("M291 88h44v18h-44z", "#f7ecd2", t(2, 0.95)) + cam("M292 98q22 10 44-2 10 12 9 40h-86q-4-14 14-18 14-8 19-20z", "#3f7c86", t(2.2, 0.95)) + cam("M257 136h90q3 14-7 14h-76q-10 0-7-14z", "#f7ecd2", t(2, 0.95)) +
        cam("M281 112l12 8M287 105l12 8M275 119l11 7", "none", ' stroke="#fff7e2" stroke-width="3" stroke-linecap="round"') + cam("M306 128q18-2 32-18", "none", ' stroke="#e3b84a" stroke-width="4" stroke-linecap="round"') + cam("M258 143h88", "none", ' stroke="#b5583a" stroke-width="2"');
    },
    // 3.2: a pessoa de patins, virada para a direita (ou para a esquerda); os pés ficam em y = 0
    patinador: function (direita) {
      var c = direita ? ["#3f5d8a", "#2c4468", "#e3b84a"] : ["#a5342c", "#7a201b", "#3f7c86"];
      return '<g transform="scale(' + (direita ? 0.92 : -0.92) + ' 0.92)">' + cam("M-15-1h22q4 0 5-3M-4-3h22q4 0 5-3", "none", ' stroke="#7d8992" stroke-width="2.2" stroke-linecap="round"') + cam("M-12-3v-9h7l8 5v4zM0-5v-9h7l8 5v4z", "#4a3426", t(1.2, 0.95)) +
        cam("M-12-11l2-15 2-16H7l3 16-1 13H1l-3-13-2 15z", "#4a4238", t(1.5, 0.95)) + cam("M-11-40q-3-20 2-29 8-5 16 0 5 10 2 29-10 4-20 0z", c[0], t(1.6, 0.95)) + cam("M-10-44q10 4 19 0", "none", ' stroke="' + c[1] + '" stroke-width="3"') +
        cam("M4-64l19 6", "none", t(8, 0.95)) + cam("M4-64l19 6", "none", ' stroke="' + c[0] + '" stroke-width="5.6" stroke-linecap="round"') + bola(25, -57, 3.4, "#f1cfa4", t(1.2, 0.95)) +
        bola(0, -79, 9, "#f1cfa4", t(1.6, 0.95)) + bola(5, -80, 1.2, "#2b1710") + cam("M3-74q3 2 5 0", "none", t(1.1, 0.9)) + cam("M-10-81q0-11 10-11t10 9q-10-3-20 2z", c[2], t(1.4, 0.95)) + bola(0, -93, 3, "#fff7e2", t(1.1, 0.95)) +
        g("cr-pano", cam("M-8-70h15v5h-9l-9 13-6-2 7-12z", c[2], t(1.3, 0.95))) + "</g>";
    },
    // 2.4: os vitrais, a porta e as pedras da nave (a parede começa em x = 40 e o chão em y)
    catedral: function (y) {
      function vitral(x, w, h, yy) { var d = "M" + (x - w / 2) + " " + yy + "v" + -h + "q0-" + w * 0.7 + " " + w / 2 + "-" + w + "q" + w / 2 + " " + w * 0.3 + " " + w / 2 + " " + w + "v" + h + "z", id = "crVt" + (++vez), s = "", k, c = ["#c0392b", "#e3b84a", "#2f7f9c", "#5d8f4a", "#7a5aa0"];
        for (k = 0; k < 24; k++) s += ret(x - w / 2 + (k % 3) * w / 3, yy - Math.floor(k / 3) * 9 - 9, w / 3, 9, c[(k * 7 + Math.floor(k / 3)) % 5], ' stroke="#2b1710" stroke-width="0.8"'); return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + s + "</g>" + cam(d, "none", t(2.2, 0.9)); }
      return cam("M46 " + (y - 30) + "h22M130 " + (y - 52) + "h24M46 " + (y - 84) + "h18M134 " + (y - 104) + "h20M50 " + (y - 128) + "h20M46 " + (y - 12) + "h16M136 " + (y - 20) + "h18", "none", ' stroke="#8f7a54" stroke-width="1.6" stroke-opacity="0.6"') + vitral(100, 34, 44, y - 74) +
        cam("M80 " + y + "v-34q2-16 20-24 18 8 20 24v34z", "#8a5a2b", t(2, 0.95)) + cam("M100 " + y + "v-56M80 " + (y - 20) + "h40", "none", t(1.4, 0.7)) + bola(105, y - 24, 2, "#e3b84a");
    },
    juntas: function (x, y, w, h) { // fiadas de pedra num bloco grande
      var d = "", f = 0; for (var yy = y + 18; yy < y + h; yy += 18, f++) d += "M" + x + " " + yy + "h" + w + "M" + n(x + w * (f % 2 ? 0.32 : 0.62)) + " " + (yy - 18) + "v18"; return cam(d, "none", ' stroke="#6d5a3a" stroke-width="1.2" stroke-opacity="0.45"');
    },
    copa: function (x, y, e) { return em(x, y + 58 * e, e, cam("M-26-34q-16-16 2-28q-4-24 18-24q14-16 28 0q20 0 16 22q16 14-2 30q-14 10-32 4q-18 6-30-4z", "#6f8f45", t(1.6, 0.95)) + cam("M-20-44q-8-14 8-20q0-18 18-14q14-8 20 6q12 4 6 16q-14-6-24 4q-14-6-28 8z", "#8aa957") + cam("M-8-62q2-12 14-10q8-6 14 4q-14-2-28 6z", "#a9c16f")); },
    galpao: function () { return ret(480, 164, 30, 46, "#8a5a2b", t(1.6, 0.95)) + cam("M495 164v46M480 164l15 46M510 164l-15 46", "none", t(1.2, 0.5)) + ret(436, 162, 24, 20, "#9cc4cf", t(1.6, 0.95)) + cam("M448 162v20M436 172h24", "none", t(1.2, 0.7)) + ret(530, 162, 24, 20, "#9cc4cf", t(1.6, 0.95)) + cam("M542 162v20M530 172h24", "none", t(1.2, 0.7)); },
    // 1.6: a carinha das bactérias, dormindo ou acordadas
    bacteria: function (x, y, acordada) { return cam(acordada ? "M" + (x - 3) + " " + (y - 1.5) + "v1.5M" + (x + 3) + " " + (y - 1.5) + "v1.5M" + (x - 2) + " " + (y + 1.6) + "q2 2 4 0" : "M" + (x - 5) + " " + y + "q1.500 1.600 3 0M" + (x + 2) + " " + y + "q1.500 1.600 3 0", "none", ' stroke="' + (acordada ? "#fffbe8" : "#2b1710") + '" stroke-width="1.4" stroke-linecap="round"'); },
  };
  function peca(grupo, nome) {
    if (!grupo || !PECAS[nome]) return false;
    try {
      var g0 = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g0.setAttribute("class", "cr-peca"); g0.setAttribute("data-peca", nome);
      g0.innerHTML = PECAS[nome].apply(null, Array.prototype.slice.call(arguments, 2));
      grupo.appendChild(g0);
      return true;
    } catch (e) { return false; }
  }

  // Degradês das peças (concreto, madeira, ferro...), usados pelo pintura-8-simuladores.css.
  // Ficam num desenho sem tamanho, no fim da página, uma vez só.
  function tintas() {
    if (document.getElementById("crConcreto") || !document.body) return;
    var d = 'x1="0" y1="0" x2="1" y2="1"', s = document.createElement("div");
    s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    s.innerHTML = '<svg width="0" height="0" focusable="false"><defs>' +
      deg("crConcreto", [[0, "#e4dfd0"], [0.45, "#ccc6b6"], [1, "#a69f8c"]], d) + deg("crConcretoFrio", [[0, "#c9c9c2"], [0.45, "#abaaa3"], [1, "#878679"]], d) + deg("crPainel", [[0, "#b3c0cc"], [0.5, "#8d9aa8"], [1, "#6f7c8a"]], d) +
      deg("crPedra", [[0, "#efdfb8"], [0.45, "#d9c49a"], [1, "#b39a69"]], d) + deg("crMadeira", [[0, "#d9a566"], [0.4, "#b98249"], [1, "#8a5a2b"]], d) + deg("crOuro", [[0, "#ffe9a0"], [0.4, "#e8bd4e"], [1, "#b8862a"]], d) +
      deg("crFerro", [[0, "#a2a9ad"], [0.35, "#737a7f"], [1, "#474d52"]], d) + deg("crAco", [[0, "#c4ccd1"], [0.4, "#98a3ab"], [1, "#6c7780"]], d) + deg("crTijolo", [[0, "#d98361"], [0.45, "#b95d3e"], [1, "#8a3d26"]], d) +
      deg("crAgua", [[0, "#a4d6dc", 0.75], [0.5, "#5ea6ba", 0.8], [1, "#35738b", 0.88]]) +
      deg("crCobre", [[0, "#f0b478"], [0.4, "#c47a3c"], [1, "#7f4418"]], d) + deg("crVidro", [[0, "#e8f8fb"], [0.4, "#a9d3dd"], [1, "#7fb3c2"]]) + deg("crTorre", [[0, "#c9dcd5"], [0.5, "#9fb8b0"], [1, "#728c85"]], d) +
      '<pattern id="crGravetos" width="58" height="26" patternUnits="userSpaceOnUse"><rect width="58" height="26" fill="#7d5128"/><path d="M-4 5q16-4 34 0t34-1M-4 18q20 4 36 0t30 1" stroke="#a9733c" stroke-width="7" fill="none"/><path d="M-4 3q16-4 34 0t34-1M-4 16q20 4 36 0t30 1" stroke="#cf9a5c" stroke-width="1.6" fill="none"/><path d="M-4 11q16-4 34 0t34-1M-4 24q20 4 36 0t30 1" stroke="#4a2d14" stroke-width="2" fill="none"/><circle cx="12" cy="5" r="3" fill="#dcb27a" stroke="#4a2d14"/><circle cx="42" cy="19" r="3" fill="#dcb27a" stroke="#4a2d14"/></pattern>' +
      '<pattern id="crVidros" width="12" height="10" patternUnits="userSpaceOnUse" x="3"><rect x="1.500" y="2.500" width="4" height="5" fill="#6f98ab"/><rect x="7" y="2.500" width="4" height="5" fill="#ffe6a0"/></pattern>' + "</defs></svg>";
    document.body.appendChild(s);
  }

  // Põe o cenário no desenho, logo depois do <defs>. Devolve true se havia cenário para a runa.
  function pintar(svg, caixa, id, reserva, semReal) {
    var c = CENARIOS[id] || (reserva && CENARIOS[reserva]);
    if (!svg || !c) return false;
    // cenário realista, quando a runa já tem um; se a imagem falhar, volta o pintado
    if (window.cenasReais && !semReal && window.cenasReais.montar(svg, caixa, id, function () { pintar(svg, caixa, id, reserva, true); })) { tintas(); return true; }
    try {
      tintas();
      var pai = document.createElementNS("http://www.w3.org/2000/svg", "g"), soma = 7;
      pai.setAttribute("class", "cr-cenario");
      String(id).split("").forEach(function (x) { soma = soma * 31 + x.charCodeAt(0); });
      pai.innerHTML = c[1]("cr" + (++vez) + "-", P.sorteio(soma % 99991 + 11));
      var defs = svg.querySelector("defs");
      svg.insertBefore(pai, defs ? defs.nextSibling : svg.firstChild);
      if (caixa) caixa.classList.add("sv-pintada");
      return true;
    } catch (e) { return false; }
  }
  window.cenasRunas = { pintar: pintar, peca: peca, CENARIOS: CENARIOS };
})();
