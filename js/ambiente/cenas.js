/**
 * cenas.js — AS CENAS PINTADAS (visual novo)
 *
 * Todas as ilustrações grandes do site são desenhadas aqui, em SVG, por
 * código (não há foto nem imagem de fora). Cada cena é uma função que devolve
 * o texto do SVG:
 *   cenasReino.abertura()        paisagem da tela de abertura
 * As faixas do alto das janelas e dos portais ficam no cenas-janelas.js.
 * Tudo é enfeite: aria-hidden, sem texto. As cores ficam em estilos/pintura-2-abertura.css
 * e pintura-3-janelas.css só quando mudam com a hora; o resto está nos degradês daqui.
 *
 * Quem usa: jogo-extra.js (abertura) e pintura.js (capa do celular, portais e janelas).
 * Sem este arquivo, todos eles continuam funcionando, só que sem o desenho.
 */
(function () {
  "use strict";
  var vez = 0; // cada desenho ganha um número: os degradês (ids) nunca se misturam

  function n(v) { return Math.round(v * 10) / 10; }
  // sorteio com semente: o mesmo desenho sai igual em toda visita
  function sorteio(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function deg(id, paradas, xy) {
    return '<linearGradient id="' + id + '" ' + (xy || 'x1="0" y1="0" x2="0" y2="1"') + ">" + paradas.map(function (p) {
      return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '"' + (p[2] === undefined ? "" : ' stop-opacity="' + p[2] + '"') + "/>";
    }).join("") + "</linearGradient>";
  }
  function halo(id, paradas) { return deg(id, paradas).replace(/linearGradient/g, "radialGradient").replace(/ x1.*?y2="1"/, ""); }

  // ---------- Peças de paisagem ----------
  // serra: linha de montanhas quebrada, de um lado ao outro
  // (luz: cor da encosta que pega o sol, à direita de cada pico)
  function serra(r, larg, base, altura, passo, pe, cor, luz, neve) {
    var d = "M-20 " + pe, x = -20, sobe = true, pts = [], faces = "", gelo = "";
    while (x < larg + passo) {
      var y = base - (sobe ? altura * (0.4 + r() * 0.6) : altura * r() * 0.26);
      pts.push([x, y, sobe]); d += "L" + n(x) + " " + n(y);
      // ombro da montanha: um degrau no meio da encosta
      var px = passo * (0.4 + r() * 0.5); x += px; sobe = !sobe;
    }
    for (var i = 0; i < pts.length - 1; i++) if (pts[i][2]) {
      var a = pts[i], b = pts[i + 1], h = b[1] - a[1], w = b[0] - a[0];
      faces += "M" + n(a[0]) + " " + n(a[1]) + "L" + n(b[0]) + " " + n(b[1]) + "V" + pe + "H" + n(a[0] + w * 0.35) + "L" + n(a[0] + w * 0.12) + " " + n(a[1] + h * 0.98) + "L" + n(a[0] + w * 0.3) + " " + n(a[1] + h * 0.72) + "L" + n(a[0] + w * 0.04) + " " + n(a[1] + h * 0.5) + "L" + n(a[0] + w * 0.12) + " " + n(a[1] + h * 0.26) + "z";
      if (neve && h > altura * 0.42) gelo += "M" + n(a[0]) + " " + n(a[1]) + "l" + n(w * 0.26) + " " + n(h * 0.26) + "l" + n(-w * 0.09) + " " + n(-h * 0.02) + "l" + n(-w * 0.07) + " " + n(h * 0.09) + "l" + n(-w * 0.09) + " " + n(-h * 0.08) + "l" + n(-w * 0.09) + " " + n(h * 0.05) + "l" + n(-w * 0.12) + " " + n(-h * 0.07) + "z";
    }
    return '<path fill="' + cor + '" d="' + d + "L" + (larg + 40) + " " + pe + 'Z"/><path fill="' + luz + '" d="' + faces + '"/>' + (gelo ? '<path fill="' + neve + '" d="' + gelo + '"/>' : "");
  }
  function colina(r, larg, base, altura, pe) {
    var d = "M-20 " + pe + "L-20 " + n(base - altura * r()), x = -20, y0 = base - altura * r();
    while (x < larg) {
      var x2 = x + larg / 5, y2 = base - altura * r();
      d += "C" + n(x + larg / 14) + " " + n(y0) + " " + n(x2 - larg / 14) + " " + n(y2) + " " + n(x2) + " " + n(y2); x = x2; y0 = y2;
    }
    return d + "L" + (larg + 20) + " " + pe + "Z";
  }
  function nuvem(x, y, w, cor, op) {
    var h = w * 0.16, id = "nv" + (++vez);
    return deg(id, [[0, cor], [0.45, cor, 0.85], [1, cor, 0]]) + '<path fill="url(#' + id + ')" opacity="' + op + '" d="M' + x + " " + y + "q" + n(w * 0.02) + " " + n(-h * 0.7) + " " + n(w * 0.14) + " " + n(-h * 0.6) + "q" + n(w * 0.05) + " " + n(-h * 1.1) + " " + n(w * 0.2) + " " + n(-h * 0.7) +
      "q" + n(w * 0.12) + " " + n(-h * 0.9) + " " + n(w * 0.27) + " " + n(-h * 0.1) + "q" + n(w * 0.16) + " " + n(-h * 0.6) + " " + n(w * 0.24) + " " + n(h * 0.6) + "q" + n(w * 0.12) + " 0 " + n(w * 0.15) + " " + n(h * 0.8) + 'z"/>';
  }
  function pinheiro(x, y, h, cor) {
    var w = h * 0.36, d = "M" + x + " " + n(y - h);
    [0.36, 0.66, 0.94].forEach(function (t, i) { var m = w * (0.45 + i * 0.28); d += "L" + n(x + m) + " " + n(y - h * (1 - t)) + "L" + n(x + m * 0.45) + " " + n(y - h * (1 - t) - h * 0.03); });
    d += "V" + y + "H" + n(x - w * 0.2);
    [0.94, 0.66, 0.36].forEach(function (t, i) { var m = w * (1.01 - i * 0.28); d += "L" + n(x - m * 0.45) + " " + n(y - h * (1 - t) - h * 0.03) + "L" + n(x - m) + " " + n(y - h * (1 - t)); });
    return '<path fill="' + cor + '" d="' + d + 'Z"/>';
  }
  function mata(r, x1, x2, y, h, cor, passo) {
    var s = ""; for (var x = x1; x < x2; x += passo * (0.5 + r())) s += pinheiro(n(x), n(y + r() * h * 0.2), n(h * (0.6 + r() * 0.6)), cor); return s;
  }

  // ---------- Peças de castelo ----------
  function janela(x, y, w, h, cor) { return '<path fill="' + cor + '" d="M' + n(x - w / 2) + " " + y + "v" + n(-h * 0.6) + "a" + n(w / 2) + " " + n(w / 1.6) + " 0 0 1 " + n(w) + " 0v" + n(h * 0.6) + 'z"/>'; }
  function ameias(x1, x2, y, t, h) {
    var q = Math.max(2, Math.round((x2 - x1) / (t * 2))), p = (x2 - x1) / (q * 2 - 1), d = "M" + n(x1) + " " + y;
    for (var i = 0; i < q; i++) { d += "v" + -h + "h" + n(p) + "v" + h; if (i < q - 1) d += "h" + n(p); }
    return d;
  }
  // torre redonda: a luz vem da direita. c = {p: degradê da pedra, t: degradê do telhado, luz, traco}
  function torre(x, w, topo, base, teto, c, bandeira) {
    var e = x - w / 2, b = w * 0.09, s = "";
    s += '<path fill="url(#' + c.p + ')" stroke="' + c.traco + '" stroke-width="1.4" d="M' + n(e) + " " + base + "L" + n(e + w * 0.03) + " " + topo + "h" + n(w * 0.94) + "L" + n(e + w) + " " + base + 'z"/>';
    // fiadas de pedra
    var f = ""; for (var y = topo + 16, k = 0; y < base - 6; y += 15, k++) { f += "M" + n(e + w * (0.08 + (k * 37 % 50) / 100)) + " " + y + "h" + n(w * 0.16) + "M" + n(e + w * (0.5 + (k * 23 % 28) / 100)) + " " + n(y + 7) + "h" + n(w * 0.14); }
    s += '<path fill="none" stroke="' + c.traco + '" stroke-opacity=".32" stroke-width="1.3" d="' + f + '"/>';
    // coroa com mísulas
    s += '<path fill="url(#' + c.p + ')" stroke="' + c.traco + '" stroke-width="1.4" d="M' + n(e - b) + " " + n(topo + 6) + "v" + n(-w * 0.2 - 4) + "h" + n(w + 2 * b) + "v" + n(w * 0.2 + 4) + 'z"/>';
    var m = ""; for (var i = 0; i < 5; i++) m += "M" + n(e + w * (0.02 + i * 0.2)) + " " + n(topo + 6) + "h" + n(w * 0.15) + "l" + n(-w * 0.04) + " " + n(w * 0.12) + "h" + n(-w * 0.07) + "z";
    s += '<path fill="' + c.traco + '" fill-opacity=".55" d="' + m + '"/>';
    if (teto) {
      var ty = topo - w * 0.2 + 2;
      s += '<path fill="url(#' + c.t + ')" stroke="' + c.traco + '" stroke-width="1.4" stroke-linejoin="round" d="M' + n(e - b * 1.9) + " " + n(ty) + "Q" + n(x - w * 0.16) + " " + n(ty - teto * 0.42) + " " + x + " " + n(ty - teto) + "Q" + n(x + w * 0.16) + " " + n(ty - teto * 0.42) + " " + n(e + w + b * 1.9) + " " + n(ty) + "Q" + x + " " + n(ty + w * 0.12) + " " + n(e - b * 1.9) + " " + n(ty) + 'z"/>';
      s += '<path d="M' + x + " " + n(ty - teto) + 'v-16" stroke="' + c.traco + '" stroke-width="2"/>';
      if (bandeira) s += '<path class="cn-bandeira" fill="' + bandeira + '" stroke="' + c.traco + '" stroke-width=".8" d="M' + x + " " + n(ty - teto - 17) + 'q9-4 16 0t14 1l-6 6 5 6q-8 2-15-1t-14 0z"/>';
    } else s += '<path fill="url(#' + c.p + ')" stroke="' + c.traco + '" stroke-width="1.4" d="' + ameias(e - b, e + w + b, n(topo - w * 0.2 + 2), w * 0.11, 10) + 'z"/>';
    [0.24, 0.52].forEach(function (t, i) { var yy = topo + (base - topo) * t; if (yy < base - 24) s += janela(n(x + (i ? -w * 0.14 : w * 0.06)), n(yy + 14), n(w * 0.15), n(w * 0.34), c.luz); });
    return s;
  }

  // ---------- Viaduto de arcos ----------
  // vaos = lista de {x, w, arco: true/false}; tab = altura do tabuleiro
  function viaduto(x0, vao, qtd, tab, pe, cor, claro, traco, prontos) {
    var pil = vao * 0.2, r = (vao - pil) / 2, s = "", topo = tab + 14, corpo = "", dentro = "", juntas = "";
    for (var i = 0; i < qtd; i++) {
      var a = x0 + i * vao + pil, b = a + r * 2, my = topo + r + 8;
      if (i < prontos) {
        corpo += "M" + n(a - pil) + " " + tab + "H" + n(b + 0.6) + "V" + pe + "H" + n(b) + "V" + n(my) + "A" + n(r) + " " + n(r) + " 0 0 0 " + n(a) + " " + n(my) + "V" + pe + "H" + n(a - pil) + "Z";
        dentro += "M" + n(a) + " " + pe + "V" + n(my) + "A" + n(r) + " " + n(r) + " 0 0 1 " + n(b) + " " + n(my) + "h" + n(-r * 0.12) + "A" + n(r * 0.94) + " " + n(r * 0.92) + " 0 0 0 " + n(a + r * 0.16) + " " + n(my) + "V" + pe + "z";
        for (var g = 1; g < 10; g++) { var an = Math.PI * g / 10; juntas += "M" + n(a + r - Math.cos(an) * r) + " " + n(my - Math.sin(an) * r) + "L" + n(a + r - Math.cos(an) * (r + 9)) + " " + n(my - Math.sin(an) * (r + 9)); }
      }
    }
    s += '<path fill="' + cor + '" stroke="' + traco + '" stroke-width="1.2" d="' + corpo + '"/><path fill="' + claro + '" d="' + dentro + '"/><path stroke="' + traco + '" stroke-opacity=".45" stroke-width="1.2" d="' + juntas + '"/>';
    var fim = x0 + prontos * vao;
    s += '<path fill="' + cor + '" stroke="' + traco + '" stroke-width="1.2" d="M' + n(x0 - 4) + " " + n(tab - 7) + "H" + n(fim + 6) + "v11H" + n(x0 - 4) + 'z"/><path stroke="' + claro + '" stroke-width="2.4" d="M' + n(x0 - 4) + " " + n(tab - 7) + "H" + n(fim + 6) + '"/>';
    return s;
  }

  function guindaste(x, y, e, traco, corda) {
    // guindaste de roda (treadwheel): mastro, lança, roda e o bloco de pedra pendurado
    return '<g transform="translate(' + x + " " + y + ") scale(" + e + ')" stroke="' + traco + '" stroke-linecap="round" fill="none">' +
      '<path stroke-width="6" d="M0 0V-118M-26 0L0-52L26 0M0-112L88-150"/><path stroke-width="3" d="M0-118L40-131M0-70L52-134M88-150L-30-104L0-70"/>' +
      '<circle class="cn-roda" cx="-34" cy="-34" r="27" stroke-width="4"/><path class="cn-roda" stroke-width="2" d="M-61-34h54M-34-61v54M-53-53l38 38M-15-53l-38 38"/>' +
      '<g class="cn-carga"><path stroke="' + corda + '" stroke-width="1.8" d="M88-150V-84"/><path stroke="' + corda + '" stroke-width="1.6" d="M88-84l-14 10M88-84l14 10"/><path fill="#c9a27a" stroke-width="1.8" d="M70-74h36v22h-36z"/></g></g>';
  }

  // ---------- A paisagem da abertura (1600 × 900) ----------
  function abertura() {
    var k = "cn" + (++vez) + "-", r = sorteio(77), T = "#2a1430";
    var c = { p: k + "pedra", t: k + "teto", luz: "#ffdf8f", traco: T };
    var longe = { p: k + "pedra2", t: k + "teto2", luz: "#ffcf86", traco: "#5b3350" };
    var s = '<svg class="cn-abertura" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>' +
      deg(k + "ceu", [[0, "#1d1a45"], [0.2, "#3f2a63"], [0.4, "#84426f"], [0.55, "#d06a56"], [0.68, "#f3a659"], [0.78, "#fbd58a"], [1, "#fde9b8"]]) +
      halo(k + "sol", [[0, "#fffbe6"], [0.12, "#fff0b8", 0.95], [0.4, "#ffcf77", 0.5], [1, "#ffb35c", 0]]) +
      deg(k + "s1", [[0, "#a65f78"], [1, "#eeb07e"]]) + deg(k + "s2", [[0, "#7c456c"], [1, "#cf8573"]]) + deg(k + "s3", [[0, "#573059"], [1, "#96566a"]]) +
      deg(k + "agua", [[0, "#fbd08a"], [0.25, "#dd8a66"], [0.65, "#7b4468"], [1, "#2c1b3f"]]) +
      deg(k + "pedra", [[0, "#5a3650"], [0.45, "#8e5b5c"], [0.8, "#dc9c6c"], [1, "#f6c98a"]], 'x1="0" y1="0" x2="1" y2="0"') +
      deg(k + "teto", [[0, "#3d1c3a"], [0.5, "#7d2b3c"], [0.85, "#c9563f"], [1, "#ef8a51"]], 'x1="0" y1="0" x2="1" y2="0"') +
      deg(k + "pedra2", [[0, "#7a4a62"], [0.6, "#b87768"], [1, "#eeb27e"]], 'x1="0" y1="0" x2="1" y2="0"') +
      deg(k + "teto2", [[0, "#5d2f50"], [1, "#c4624f"]], 'x1="0" y1="0" x2="1" y2="0"') +
      deg(k + "rocha", [[0, "#8a5359"], [0.4, "#5a3350"], [1, "#2b1836"]]) +
      deg(k + "ponte", [[0, "#a86d64"], [0.35, "#7a4a5c"], [1, "#3d2446"]]) +
      deg(k + "frente", [[0, "#2b1834"], [1, "#0f0815"]]) + deg(k + "nev", [[0, "#ffe2ad", 0], [0.5, "#ffe2ad", 0.6], [1, "#ffe2ad", 0]]) +
      '</defs>';
    s += '<rect width="1600" height="900" fill="url(#' + k + 'ceu)"/>';
    // estrelas no alto
    var e = ""; for (var i = 0; i < 70; i++) { var ey = r() * 260; e += '<circle cx="' + n(r() * 1600) + '" cy="' + n(ey) + '" r="' + n(0.7 + r() * 1.3) + '" opacity="' + n(0.95 - ey / 300) + '"/>'; }
    s += '<g class="cn-estrelas" fill="#fff3d6">' + e + "</g>";
    s += '<g class="cn-sol"><circle cx="980" cy="520" r="430" fill="url(#' + k + 'sol)"/><circle cx="980" cy="520" r="58" fill="#fffbe9"/></g>';
    s += '<g class="cn-nuvens">' + nuvem(60, 330, 420, "#e58d72", 0.55) + nuvem(180, 400, 520, "#f7bd7e", 0.5) + nuvem(1080, 300, 460, "#c96f72", 0.6) + nuvem(1180, 390, 420, "#fbd193", 0.55) + nuvem(560, 250, 300, "#8d4c77", 0.6) + nuvem(-60, 220, 380, "#63396f", 0.7) + nuvem(1300, 190, 380, "#5b3470", 0.7) + "</g>";
    s += '<g class="cn-p1">' + serra(r, 1600, 560, 200, 190, 640, "url(#" + k + "s1)", "rgba(255,214,150,.34)", "#ffe9c6") + serra(r, 1600, 604, 120, 130, 660, "url(#" + k + "s2)", "rgba(255,196,132,.26)") + "</g>";
    s += '<rect y="540" width="1600" height="90" fill="url(#' + k + 'nev)"/>';
    // pássaros
    s += '<g class="cn-aves" fill="none" stroke="#3a1c3e" stroke-width="3" stroke-linecap="round"><path d="M1120 356q10-11 19 0q9-11 20-1"/><path d="M1166 334q8-9 15 0q8-9 16-1"/><path d="M1090 322q7-8 13 0q7-8 14-1"/><path d="M438 372q9-10 17 0q9-10 18-1"/><path d="M482 352q7-8 13 0q7-8 14-1"/></g>';
    // rio e reflexo do sol
    s += '<rect y="632" width="1600" height="268" fill="url(#' + k + 'agua)"/>';
    var br = ""; for (i = 0; i < 26; i++) { var by = 640 + i * 7, bw = 150 - i * 3.6; br += "M" + n(980 - bw / 2 + (r() - 0.5) * 60) + " " + by + "h" + n(bw * (0.4 + r() * 0.7)); }
    s += '<path class="cn-brilho" stroke="#fff0c0" stroke-width="3" stroke-linecap="round" opacity=".75" d="' + br + '"/>';
    var on = ""; for (i = 0; i < 60; i++) on += "M" + n(r() * 1600) + " " + n(650 + r() * 200) + "h" + n(20 + r() * 60);
    s += '<path stroke="#ffd9a0" stroke-opacity=".22" stroke-width="2" stroke-linecap="round" d="' + on + '"/>';
    // cidade ao longe, dos dois lados
    s += '<g class="cn-p2"><path fill="url(#' + k + 's3)" d="' + colina(r, 1600, 640, 44, 662) + '"/>' + torre(330, 24, 548, 622, 34, longe) + torre(362, 30, 566, 626, 0, longe) + torre(1330, 26, 540, 622, 38, longe) + torre(1296, 22, 566, 624, 26, longe) + "</g>";
    // viadutos: o da esquerda pronto, o da direita ainda em obra
    s += '<g class="cn-p3">' + viaduto(-46, 104, 7, 574, 720, "url(#" + k + "ponte)", "#f2b27c", T, 7) + viaduto(944, 104, 7, 574, 720, "url(#" + k + "ponte)", "#f2b27c", T, 3);
    // pilares esperando os arcos, cimbre de madeira e andaimes
    s += '<g fill="url(#' + k + 'ponte)" stroke="' + T + '" stroke-width="1.2"><path d="M1256 634h21V720h-21zM1360 652h21V720h-21zM1464 676h21V720h-21z"/></g>';
    s += '<g stroke="#5a2f2a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M1277 634A42 42 0 0 1 1360 634M1277 634H1360M1318 592V634M1290 606L1318 634L1347 606M1284 634V716M1352 634V716M1284 676L1352 634M1284 634L1352 676"/><path stroke-width="3" d="M1356 652V720M1386 640V720M1350 652H1392M1350 684H1392M1356 684L1386 652"/></g>';
    s += guindaste(1262, 574, 0.86, "#4b2430", "#3a1c2c") + "</g>";
    // rochedo e castelo
    s += '<g class="cn-p4"><path fill="url(#' + k + 'rocha)" stroke="' + T + '" stroke-width="1.6" d="M596 742L618 690L640 668L646 622L674 598L720 588H888L934 602L956 640L962 676L990 700L1004 742Z"/><path fill="none" stroke="#e9a878" stroke-opacity=".4" stroke-width="2.4" d="M934 604L920 640L930 676M888 590L896 624L880 662M956 642L948 690M820 600L828 640M720 592L706 634L716 676M674 600L668 640M760 598L752 630"/>';
    s += torre(746, 34, 470, 590, 54, longe) + torre(860, 32, 484, 590, 46, longe);
    s += torre(803, 72, 440, 600, 78, c, "#e0b23c");
    // muralha com portão
    s += '<path fill="url(#' + k + 'pedra)" stroke="' + T + '" stroke-width="1.5" d="' + ameias(664, 940, 538, 9, 10) + "V604H664z" + '"/>';
    var fi = ""; for (i = 0; i < 34; i++) fi += "M" + n(706 + r() * 190) + " " + n(550 + Math.floor(r() * 5) * 11) + "h" + n(9 + r() * 8);
    s += '<path stroke="' + T + '" stroke-opacity=".35" stroke-width="1.3" d="' + fi + '"/>';
    s += torre(676, 52, 494, 606, 64, c, "#c23b34") + torre(928, 54, 500, 606, 0, c);
    s += '<path fill="url(#' + k + 'pedra)" stroke="' + T + '" stroke-width="1.5" d="' + ameias(768, 838, 530, 8, 10) + 'V606H768z"/><path fill="#1d0d1e" d="M784 606V566a19 22 0 0 1 38 0V606z"/><path fill="#ffb95e" opacity=".85" d="M788 606V568a15 18 0 0 1 30 0V606z"/><path stroke="#3a1a22" stroke-width="2" d="M793 556V606M803 551V606M813 556V606M787 572H819M786 588H820"/>';
    s += janela(716, 582, 9, 20, c.luz) + janela(742, 582, 9, 20, c.luz) + janela(864, 582, 9, 20, c.luz) + janela(890, 582, 9, 20, c.luz);
    s += guindaste(922, 480, 0.56, "#4b2430", "#3a1c2c") + '<path fill="none" stroke="#5a2f2a" stroke-width="3" d="M960 492V604M976 498V606M952 510H982M952 540H982M952 574H982M960 540L976 510M960 574L976 540"/>';
    s += mata(r, 604, 670, 700, 34, "#33203f", 14) + mata(r, 946, 1000, 712, 32, "#33203f", 14);
    s += '<path fill="#fff0c4" opacity=".28" d="M590 742q100-10 210 0t214 0v6q-110 8-214 0t-210 0z"/></g>';
    // barco
    s += '<g class="cn-barco"><path fill="#33183a" d="M1100 772q34 14 74 0l-10 18h-54z"/><path fill="#f8d9a6" stroke="#33183a" stroke-width="1.5" d="M1136 768V712q30 20 24 50zM1132 768V720q-24 18-20 44z"/></g>';
    s += '<rect y="690" width="1600" height="90" fill="url(#' + k + 'nev)" opacity=".55"/>';
    // primeiro plano: encostas escuras, pinheiros, o construtor e o esquadro
    s += '<g class="cn-p5"><path fill="#3b2244" d="M-20 900V704Q120 690 250 760T560 856Q800 890 1040 856T1380 752Q1500 700 1620 700V900Z"/>' + mata(r, -10, 250, 756, 70, "#3b2244", 24) + mata(r, 1370, 1610, 748, 72, "#3b2244", 24);
    s += '<path fill="url(#' + k + 'frente)" d="M-20 900V770Q90 740 210 800T520 884Q800 912 1080 884T1420 800Q1520 748 1620 764V900Z"/>' + mata(r, -20, 150, 806, 150, "#1b0f22", 38) + mata(r, 1470, 1620, 806, 160, "#1b0f22", 38) + mata(r, 170, 330, 850, 80, "#1b0f22", 30) + mata(r, 1260, 1450, 846, 84, "#1b0f22", 30);
    // o mestre construtor, de costas, olhando a obra (capa, chapéu, cajado com esquadro)
    s += '<g transform="translate(404 852) scale(1.12)"><path fill="#120918" d="M-20 0q4-30 9-44 3-9 11-10h6q9 1 12 10 6 16 10 44-24 7-48 0z"/><path fill="#d98a5a" opacity=".75" d="M16-44q7 16 10 44l4-1q-3-30-9-44-2-7-8-9 2 4 3 10z"/><path fill="#120918" d="M-9-57q-2-13 12-13t13 13q-12 6-25 0z"/><path fill="#1c1026" d="M-17-62q8-5 12-6L6-96q5-6 12-3-6 2-6 8l6 23q6 2 9 6-22 7-44 0z"/><path fill="none" stroke="#d98a5a" stroke-width="1.4" d="M12-90l6 22q5 2 9 6"/><path stroke="#120918" stroke-width="3.6" stroke-linecap="round" d="M38 0L34-98M15-42l20-12"/><path fill="none" stroke="#e8b45a" stroke-width="3" d="M22-98h26l-26-24z"/></g></g>';
    // luzes flutuando
    var f = ""; for (i = 0; i < 26; i++) f += '<circle class="cn-faisca cn-faisca-' + (i % 5) + '" cx="' + n(80 + r() * 1440) + '" cy="' + n(420 + r() * 420) + '" r="' + n(1.4 + r() * 2.4) + '"/>';
    return s + '<g fill="#ffe7a6">' + f + "</g></svg>";
  }

  window.cenasReino = { abertura: abertura, pecas: { n: n, sorteio: sorteio, deg: deg, halo: halo, serra: serra, colina: colina, nuvem: nuvem, pinheiro: pinheiro, mata: mata, janela: janela, ameias: ameias, torre: torre, viaduto: viaduto, guindaste: guindaste }, novoId: function () { return "cn" + (++vez) + "-"; } };
})();
