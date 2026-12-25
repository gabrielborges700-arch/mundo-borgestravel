/**
 * cenas-salas.js — MAIS FAIXAS ILUSTRADAS (visual novo)
 *
 * Continua o cenas-janelas.js, com o mesmo jeito: cenasReino.faixa(nome) devolve
 * o SVG (1200 × 300) do alto da janela. Tudo desenhado por código, só enfeite.
 *   "diario"      a escrivaninha do aprendiz à noite
 *   "atlas"       o navio, o farol e as obras do mundo no horizonte
 *   "certificado" o castelo em festa e o diploma com selo
 *   "album"       o leque de cartas sobre o veludo
 *   "bestiario"   a caverna dos vilões
 *   "pausa"       o acampamento do viajante
 *   "aula"        a lousa do professor
 * Quem põe cada faixa no lugar é o pintura.js. Sem este arquivo, essas janelas
 * só ficam sem o desenho.
 */
(function () {
  "use strict";
  var C = window.cenasReino;
  if (!C || !C.faixa || !C.pecas) return;
  var P = C.pecas, n = P.n, deg = P.deg, halo = P.halo, LADO = 'x1="0" y1="0" x2="1" y2="0"', DIAG = 'x1="0" y1="0" x2="1" y2="1"';

  function abre(classe) { return '<svg class="cn-faixa cn-faixa-' + classe + '" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>'; }
  function ret(cor) { return '<rect width="1200" height="300" fill="' + cor + '"/>'; }
  function u(id) { return "url(#" + id + ")"; }
  function estrelas(r, q, altura, cor) {
    var s = ""; for (var i = 0; i < q; i++) s += '<circle cx="' + n(r() * 1200) + '" cy="' + n(r() * altura) + '" r="' + n(0.6 + r() * 1.3) + '" opacity="' + n(0.35 + r() * 0.65) + '"/>';
    return '<g class="cn-estrelas" fill="' + cor + '">' + s + "</g>";
  }
  function poeira(r, q, cor) {
    var s = ""; for (var i = 0; i < q; i++) s += '<circle class="cn-faisca cn-faisca-' + (i % 5) + '" cx="' + n(60 + r() * 1080) + '" cy="' + n(60 + r() * 200) + '" r="' + n(1 + r() * 2) + '"/>';
    return '<g fill="' + cor + '">' + s + "</g>";
  }
  // chama com o pé em (x, y)
  function chama(x, y, e) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + e + ')"><g class="cn-chama"><path fill="#e8481f" d="M-30 0q-22-34 4-62 4 18 14 20-4-34 20-56 0 32 20 48 8-8 8-18 22 34 0 68z"/><path fill="#ffb03a" d="M-18 0q-12-22 6-40 4 12 8 12 0-20 12-32 2 22 12 32 10 14-2 28z"/><path fill="#fff0b0" d="M-8 0q-6-12 6-24 12 10 8 24z"/></g></g>';
  }
  function vela(x, y, h, T) {
    return '<path fill="#f4e6c4" stroke="' + T + '" stroke-width="1.6" d="M' + (x - 11) + " " + y + "v" + -h + "q5 8 11 3 6 6 11-3v" + h + 'z"/><path fill="#d9bf8c" d="M' + (x + 4) + " " + y + "v" + n(-h + 6) + "l7-6v" + h + 'z"/><path stroke="' + T + '" stroke-width="2" d="M' + x + " " + n(y - h + 2) + 'v-8"/>' +
      '<path fill="#b8892c" stroke="' + T + '" stroke-width="1.6" d="M' + (x - 28) + " " + y + "h56l-9 12h-38z" + '"/><g transform="translate(' + x + " " + n(y - h - 4) + ')"><g class="cn-chama"><path fill="#ffb03a" d="M0 0q-12-9-2-26l3-10q3 9 6 14 8 14-7 22z"/><path fill="#fff6cf" d="M0-2q-5-6 1-16 7 10-1 16z"/></g></g>';
  }
  function livros(r, x1, x2, y, T, cores) {
    var s = "", x = x1; while (x < x2) { var w = 13 + r() * 15, h = 46 + r() * 26, c = cores[Math.floor(r() * cores.length)];
      s += '<path fill="' + c + '" stroke="' + T + '" stroke-width="1.5" d="M' + n(x) + " " + y + "v" + n(-h) + "h" + n(w) + "v" + n(h) + 'z"/><path stroke="#e8c677" stroke-opacity=".75" stroke-width="2" d="M' + n(x + 2) + " " + n(y - h + 9) + "h" + n(w - 4) + "M" + n(x + 2) + " " + n(y - 11) + "h" + n(w - 4) + '"/>'; x += w; }
    return s;
  }

  // ---------- Diário: a escrivaninha à noite ----------
  function diario() {
    var k = C.novoId(), r = P.sorteio(23), T = "#20100a", i;
    var s = abre("diario") + deg(k + "p", [[0, "#3a2116"], [1, "#5d3520"]]) + deg(k + "noite", [[0, "#17234c"], [0.7, "#4b5a94"], [1, "#a98a9a"]]) + halo(k + "luz", [[0, "#ffe6a4", 0.85], [0.35, "#ffb95a", 0.38], [1, "#ffb95a", 0]]) +
      deg(k + "mesa", [[0, "#a4683a"], [0.14, "#7a4524"], [1, "#3e2010"]]) + deg(k + "pag1", [[0, "#dcc592"], [0.2, "#f9edcd"], [0.88, "#f3e2b8"], [1, "#b99a63"]], LADO) + deg(k + "pag2", [[0, "#b99a63"], [0.12, "#f3e2b8"], [0.8, "#fbf0d2"], [1, "#d8bf8b"]], LADO) +
      deg(k + "pena", [[0, "#fff"], [1, "#9fb3cc"]], DIAG) + "</defs>";
    s += ret(u(k + "p"));
    var tab = ""; for (i = 0; i < 13; i++) tab += "M" + i * 100 + " 0V222"; s += '<path stroke="' + T + '" stroke-opacity=".5" stroke-width="2.4" d="' + tab + '"/>';
    // janela com a lua e as torres do reino
    s += '<path fill="#2c170d" d="M486 222V96a114 104 0 0 1 228 0V222z"/><path fill="' + u(k + "noite") + '" d="M498 222V98a102 92 0 0 1 204 0V222z"/><circle cx="650" cy="62" r="17" fill="#fff4d2"/><circle cx="643" cy="57" r="15" fill="#33427a"/><g fill="#fff"><circle cx="540" cy="76" r="1.6"/><circle cx="578" cy="42" r="1.4"/><circle cx="606" cy="92" r="1.8"/><circle cx="524" cy="112" r="1.2"/><circle cx="676" cy="104" r="1.5"/></g>' +
      '<path fill="#2a2e5c" d="M498 222v-46l34-22 30 20 40-34 46 38 26-14 28 18v40z"/><path fill="#1a1c40" d="M560 222v-52h8v-14l11-17 11 17v14h20v-28l13-20 13 20v28h12v52z"/><path fill="#ffd982" d="M576 166h5v9h-5zM620 158h6v10h-6zM600 188h6v9h-6z"/><path stroke="#2c170d" stroke-width="7" fill="none" d="M600 6V222M498 132H702"/>';
    // estantes
    [[130, 440], [760, 1070]].forEach(function (e, q) {
      s += '<path fill="#2c170d" d="M' + (e[0] - 8) + " 22h" + (e[1] - e[0] + 16) + "v196h" + -(e[1] - e[0] + 16) + 'z"/>' + livros(r, e[0], e[1] - 30, 108, T, ["#7a1f1f", "#2f5d62", "#8c5a24", "#3d4a86", "#55306a", "#4d6a35"]) + livros(r, e[0] + (q ? 66 : 0), e[1] - (q ? 0 : 90), 204, T, ["#7a1f1f", "#2f5d62", "#8c5a24", "#3d4a86", "#55306a", "#4d6a35"]) +
        '<path fill="#8a5430" stroke="' + T + '" stroke-width="1.6" d="M' + (e[0] - 12) + " 108h" + (e[1] - e[0] + 24) + "v10h" + -(e[1] - e[0] + 24) + "zM" + (e[0] - 12) + " 204h" + (e[1] - e[0] + 24) + "v10h" + -(e[1] - e[0] + 24) + 'z"/>';
    });
    s += '<circle cx="372" cy="150" r="250" fill="' + u(k + "luz") + '"/><circle cx="836" cy="164" r="220" fill="' + u(k + "luz") + '"/>';
    s += '<path fill="' + u(k + "mesa") + '" d="M0 214H1200V300H0z"/><path stroke="#e0a566" stroke-width="2.4" d="M0 215H1200"/><path stroke="#2a140a" stroke-opacity=".5" stroke-width="2" d="M0 246H1200M0 276H1200"/>';
    // velas, tinteiro com pena, óculos e o rolo
    s += vela(372, 226, 66, T) + vela(836, 232, 50, T) + vela(888, 238, 30, T);
    s += '<path fill="#1d2b44" stroke="' + T + '" stroke-width="1.8" d="M424 262q-6-30 14-34v-10h26v10q20 4 14 34z"/><path fill="#5a78ab" opacity=".6" d="M431 256q-3-20 9-23l3 1q-9 6-7 22z"/><path fill="' + u(k + "pena") + '" stroke="' + T + '" stroke-width="1.6" d="M452 216q-8-60 18-112 26-38 20-8-4 24-14 34l10-2q-8 22-20 34l8-1q-8 20-18 55z"/><path stroke="#6c7f9a" stroke-width="1.6" fill="none" d="M452 216q2-60 32-112"/>';
    // o diário aberto
    s += '<path fill="#1c0d06" opacity=".5" d="M486 280q114-22 228 0l40 12H446z"/><path fill="#7a1f1f" stroke="' + T + '" stroke-width="2" d="M484 278l18-62q50-14 98 4 48-18 98-4l18 62q-60-12-116 2-56-14-116-2z"/><path fill="' + u(k + "pag1") + '" stroke="' + T + '" stroke-width="1.4" d="M494 270l18-60q46-12 88 6v60q-50-16-106-6z"/><path fill="' + u(k + "pag2") + '" stroke="' + T + '" stroke-width="1.4" d="M706 270l-18-60q-46-12-88 6v60q50-16 106-6z"/>' +
      '<path stroke="#8b6a3d" stroke-width="2" stroke-linecap="round" fill="none" d="M526 222q32-6 60 3M522 234q34-6 64 3M519 246q30-6 50 0M516 258q34-6 66 4"/><path stroke="#8b1a1a" stroke-width="2.4" fill="none" stroke-linejoin="round" d="M622 256h64M628 256l10-26h34l10 26M638 230l17 26 17-26M618 224q34-10 64-2"/><path fill="#c23b34" d="M596 216l4 2 4-2v64l-4-6-4 6z"/>';
    s += '<g fill="#cfe2ee" fill-opacity=".25" stroke="#c9a14a" stroke-width="3"><circle cx="752" cy="262" r="13"/><circle cx="786" cy="262" r="13"/><path fill="none" d="M765 260q4-4 8 0M739 260l-12-9M799 260l10-10"/></g>';
    return s + poeira(r, 16, "#ffe2a0") + "</svg>";
  }

  // ---------- Atlas: o navio e as obras do mundo no horizonte ----------
  function atlas() {
    var k = C.novoId(), r = P.sorteio(37), T = "#10283a", i;
    var s = abre("atlas") + deg(k + "ceu", [[0, "#2c5b86"], [0.45, "#79a7b5"], [0.72, "#f1cf97"], [0.82, "#fbe3ae"]]) + halo(k + "sol", [[0, "#fffbe4"], [0.14, "#fff0b8", 0.9], [0.5, "#ffd486", 0.38], [1, "#ffd486", 0]]) +
      deg(k + "mar", [[0, "#e6c78f"], [0.12, "#5f9fa6"], [0.5, "#2a6b7f"], [1, "#143f56"]]) + deg(k + "vela", [[0, "#fff8e4"], [0.6, "#f0dcae"], [1, "#c9a873"]], LADO) + deg(k + "casco", [[0, "#9a5a2e"], [1, "#4c2614"]]) + deg(k + "farol", [[0, "#fdf4de"], [0.5, "#f0dfb8"], [1, "#a98f66"]], LADO) + deg(k + "facho", [[0, "#fff3b8", 0], [1, "#fff3b8", 0.8]], LADO) + "</defs>";
    s += ret(u(k + "ceu")) + '<circle cx="600" cy="196" r="300" fill="' + u(k + "sol") + '"/><circle cx="600" cy="188" r="27" fill="#fffdf0"/>' + P.nuvem(120, 78, 320, "#fff3da", 0.75) + P.nuvem(780, 56, 300, "#fff3da", 0.7) + P.nuvem(420, 44, 240, "#fff3da", 0.45);
    // no horizonte: pirâmide, aqueduto, cúpula, torre treliçada e ponte pênsil
    s += '<g fill="#6f93a0" opacity=".9"><path d="M250 206l52-58 52 58zM330 206l30-34 32 34z"/><path d="M410 206v-34h104v34h-8v-14a9 9 0 0 0-18 0v14h-8v-14a9 9 0 0 0-18 0v14h-8v-14a9 9 0 0 0-18 0v14h-8v-14a9 9 0 0 0-18 0v14z"/><path d="M690 206v-26h12q2-22 22-26v-10h4v10q20 4 22 26h12v26zM770 206v-40l4-6 4 6v40z"/><path d="M806 206q12-34 15-84h4q3 50 15 84h-8q-4-14-9-14t-9 14zM813 176h20v4h-20z"/></g>' +
      '<g fill="none" stroke="#6f93a0" stroke-width="3.4" opacity=".9"><path d="M868 200h148M898 206v-52M986 206v-52M868 188q18-14 30-34 44 74 88 0 12 20 30 34"/><path stroke-width="1.6" d="M912 173v27M927 186v14M942 190v10M957 186v14M972 173v27"/></g><path fill="#8fae9f" d="M180 212q120-14 400-6t480-2v14H180z"/>';
    s += '<rect y="210" width="1200" height="90" fill="' + u(k + "mar") + '"/><path class="cn-brilho" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" opacity=".85" d="M556 217h88M572 226h66M548 236h84M578 247h60M560 259h76M584 273h40"/>';
    var o = ""; for (i = 0; i < 46; i++) o += "M" + n(r() * 1190) + " " + n(222 + r() * 72) + "q8-5 16 0t16 0"; s += '<path fill="none" stroke="#d8f0ea" stroke-opacity=".34" stroke-width="2" stroke-linecap="round" d="' + o + '"/>';
    // o farol na rocha
    s += '<path fill="' + u(k + "facho") + '" d="M862 74L520 14v74z"/><path fill="#27424c" stroke="' + T + '" stroke-width="1.8" d="M790 268q18-40 54-44l26-12 40 8q40 6 60 48z"/><path fill="#46636a" d="M846 226l24-14 40 8q24 4 40 26-40-22-104-20z"/><path fill="' + u(k + "farol") + '" stroke="' + T + '" stroke-width="1.8" d="M850 222l8-128h36l8 128z"/><path fill="#b23a2c" d="M856 126h39l2 24h-43zM852 178h47l1 22h-50z"/><path fill="#fff0b0" stroke="' + T + '" stroke-width="1.8" d="M862 92V66h28v26z"/><path fill="#7a1f1f" stroke="' + T + '" stroke-width="1.8" d="M856 66q4-20 20-24 16 4 20 24zM854 92h44v7h-44z"/><path stroke="' + T + '" stroke-width="2" d="M876 42V30"/>';
    // o navio
    s += '<g class="cn-pedra-voo"><g transform="translate(360 262)"><path fill="#0f3347" opacity=".45" d="M-92 6q96 18 196 0l-14 10h-160z"/><path stroke="' + T + '" stroke-width="5" stroke-linecap="round" d="M-32-26V-138M34-26V-158M88-24l40-24"/><path fill="' + u(k + "vela") + '" stroke="' + T + '" stroke-width="1.8" d="M-68-132q36 10 70 0 12 32-2 60-34 12-70-2 12-28 2-58zM-4-150q38 12 80 0 16 34 0 60-40 12-82-2 14-28 2-58zM-6-86q42 12 84 0 12 24 2 46-42 12-90 0 12-22 4-46zM-70-68q34 10 66 2 6 16 0 30-32 8-68 0 10-16 2-32zM90-60l34 10-34 26z"/>' +
      '<path fill="none" stroke="#b23a2c" stroke-width="6" d="M16-112l18-16 18 16-18 16zM-45-102l12-11 12 11-12 11z"/><path fill="' + u(k + "casco") + '" stroke="' + T + '" stroke-width="2" d="M-98-40l22 4 8 12H84l24-14q-8 34-34 48H-66q-24-14-32-50z"/><path stroke="#e2b25c" stroke-width="3" fill="none" d="M-82-22q86 14 180-6"/><g fill="#ffd982" stroke="' + T + '" stroke-width="1"><path d="M-50-14h9v9h-9zM-26-13h9v9h-9zM0-12h9v9h-9zM26-13h9v9h-9zM52-14h9v9h-9z"/></g><path class="cn-bandeira" fill="#b23a2c" d="M34-158q12-6 22 0t18 0l-8 8 8 8q-10 4-20 0t-20 0zM-32-138q10-5 18 0t14 0l-6 6 6 6q-8 3-16 0t-16 0z"/></g></g>';
    s += '<g fill="none" stroke="#1c3c50" stroke-width="3" stroke-linecap="round"><path d="M482 92q9-10 17 0q8-10 18-1M520 114q7-8 13 0q7-8 14-1M690 88q8-9 15 0q8-9 16-1"/></g>';
    return s + "</svg>";
  }

  // ---------- Certificado: o castelo em festa ----------
  function certificado() {
    var k = C.novoId(), r = P.sorteio(63), T = "#1a0f2c", i, a;
    var s = abre("certificado") + deg(k + "ceu", [[0, "#141338"], [0.55, "#4a2a63"], [1, "#d0705a"]]) + deg(k + "ped", [[0, "#5b3d68"], [1, "#c98a78"]], LADO) + deg(k + "tel", [[0, "#40204e"], [1, "#b04c4c"]], LADO) + deg(k + "papel", [[0, "#fdf4da"], [1, "#e3c892"]], DIAG) + halo(k + "luz", [[0, "#ffe6a8", 0.75], [1, "#ffb35c", 0]]) + "</defs>";
    s += ret(u(k + "ceu")) + estrelas(r, 60, 180, "#fff0dc");
    [[190, 86, 62, "#ffd76b"], [360, 54, 44, "#ff8f6b"], [848, 58, 48, "#8fe0e6"], [1010, 92, 64, "#ffd76b"], [1112, 48, 36, "#d79bff"], [90, 40, 34, "#8fe0e6"]].forEach(function (f, q) {
      var d = "", p = ""; for (i = 0; i < 16; i++) { a = Math.PI * i / 8; d += "M" + n(f[0] + Math.cos(a) * f[2] * 0.3) + " " + n(f[1] + Math.sin(a) * f[2] * 0.3) + "Q" + n(f[0] + Math.cos(a) * f[2] * 0.8) + " " + n(f[1] + Math.sin(a) * f[2] * 0.8 - 4) + " " + n(f[0] + Math.cos(a) * f[2]) + " " + n(f[1] + Math.sin(a) * f[2] + 7); p += '<circle cx="' + n(f[0] + Math.cos(a) * f[2]) + '" cy="' + n(f[1] + Math.sin(a) * f[2] + 8) + '" r="3"/>'; }
      s += '<g class="cn-faisca cn-faisca-' + (q % 5) + '" fill="' + f[3] + '"><path fill="none" stroke="' + f[3] + '" stroke-width="2.4" stroke-linecap="round" d="' + d + '"/>' + p + "</g>";
    });
    s += '<path fill="#3a2452" d="' + P.colina(r, 1200, 244, 40, 300) + '"/>';
    var c = { p: k + "ped", t: k + "tel", luz: "#ffdf8f", traco: T };
    [[250, 34, 150, 44], [312, 46, 118, 58], [378, 32, 166, 40], [832, 32, 160, 40], [896, 48, 112, 60], [962, 34, 148, 46]].forEach(function (t, q) { s += P.torre(t[0], t[1], t[2], 262, t[3], c, q % 3 === 1 ? "#ffd76b" : ""); });
    s += '<path fill="' + u(k + "ped") + '" stroke="' + T + '" stroke-width="1.6" d="' + P.ameias(228, 420, 206, 11, 9) + "V276H228z" + '"/><path fill="' + u(k + "ped") + '" stroke="' + T + '" stroke-width="1.6" d="' + P.ameias(790, 984, 206, 11, 9) + "V276H790z" + '"/>';
    s += '<path fill="#1f1430" d="' + P.colina(r, 1200, 284, 18, 300) + '"/><circle cx="600" cy="150" r="230" fill="' + u(k + "luz") + '"/>';
    // bandeirolas
    var b = "", cb = ["#ffd76b", "#e36a3c", "#8fe0e6", "#d79bff"]; for (i = 0; i < 24; i++) { var x = 20 + i * 50, y = 6 + Math.sin(i / 23 * Math.PI * 3) * Math.sin(i / 23 * Math.PI * 3) * 26; b += '<path fill="' + cb[i % 4] + '" stroke="' + T + '" stroke-width="1.2" d="M' + x + " " + n(y) + 'h30l-15 24z"/>'; } s += b;
    // o diploma
    s += '<g stroke="' + T + '" stroke-width="2"><path fill="#000" opacity=".28" stroke="none" d="M470 92h270v176H470z"/><path fill="' + u(k + "papel") + '" d="M462 78h276v176H462z"/><path fill="#e9d29c" d="M446 66q0-12 12-12h284q12 0 12 12t-12 12H458q-12 0-12-12zM446 262q0-12 12-12h284q12 0 12 12t-12 12H458q-12 0-12-12z"/><path fill="#c9a873" d="M446 66a9 9 0 1 0 18 0a9 9 0 1 0-18 0M736 66a9 9 0 1 0 18 0a9 9 0 1 0-18 0M446 262a9 9 0 1 0 18 0a9 9 0 1 0-18 0M736 262a9 9 0 1 0 18 0a9 9 0 1 0-18 0"/></g>' +
      '<path fill="none" stroke="#b8892c" stroke-width="2.4" d="M476 92h248v146H476z"/><path stroke="#7a1f1f" stroke-width="6" stroke-linecap="round" d="M536 116h128"/><path stroke="#8b6a3d" stroke-width="3" stroke-linecap="round" d="M512 140h176M524 156h152M540 172h120"/><path fill="none" stroke="#2b1d10" stroke-width="2.4" stroke-linecap="round" d="M500 218q12-22 18-4t14-4 12 6 24-4"/>' +
      '<path fill="#2f5d9c" stroke="' + T + '" stroke-width="1.6" d="M640 222l-14 46 18-8 10 16 10-46zM676 222l14 46-18-8-10 16-10-46z"/><path fill="#a02222" stroke="' + T + '" stroke-width="1.8" d="M658 176q10-6 15 2 12-1 14 9 10 5 6 15 5 10-5 16-2 11-13 11-8 9-17 3-9 6-17-3-11 0-13-11-10-6-5-16-4-10 6-15 2-10 14-9 5-8 15-2z"/><path fill="none" stroke="#ef9a86" stroke-width="2.4" d="M644 212v-10h28v10M648 202v-9h20v9M653 193v-7h10v7"/>';
    return s + poeira(r, 14, "#ffe7a6") + "</svg>";
  }

  // ---------- Álbum: o leque de cartas ----------
  function album() {
    var k = C.novoId(), r = P.sorteio(81), T = "#160a22", i;
    var s = abre("album") + deg(k + "f", [[0, "#2a1140"], [1, "#5a2358"]]) + halo(k + "luz", [[0, "#ffd890", 0.7], [0.5, "#d9749a", 0.25], [1, "#d9749a", 0]]) + deg(k + "carta", [[0, "#fff7df"], [1, "#e6cc97"]], DIAG) + deg(k + "ouro", [[0, "#ffe9a8"], [0.5, "#c98f2e"], [1, "#7b4a10"]], DIAG) + "</defs>";
    s += ret(u(k + "f"));
    var l = ""; for (i = -4; i < 28; i++) l += "M" + i * 50 + " 0l300 300M" + i * 50 + " 300l300-300"; s += '<path stroke="#ffd890" stroke-opacity=".1" stroke-width="2" d="' + l + '"/><circle cx="600" cy="210" r="420" fill="' + u(k + "luz") + '"/>' + estrelas(r, 50, 290, "#ffe6c0");
    var cor = ["#4a5bb5", "#e36a3c", "#d3a02f", "#7c8794", "#b8322c", "#2ba3b5", "#8f4fb0"];
    var des = [ // portal, casa, prumo, cabo e onda, forja, treliça, coroa
      "M-22 30V-8a22 22 0 0 1 44 0V30zM-11 30V-5a11 11 0 0 1 22 0V30", "M-28-4L0-28 28-4M-20-8V28H20V-8M-6 28V10H6V28", "M0-32V-2M-10-2H10L0 28zM-18-32H18", "M-30-6Q0 26 30-6M-30-22V28M30-22V28M-30 10H30M-15 5V10M0 9V10M15 5V10", "M-24-10H20Q18 4 6 6V16H16V26H-18V16H-8V6Q-22 4-24-10zM-6-18L12-30", "M-30 18H30L18-14H-18zM-18-14L-6 18 6-14 18 18M-30 18L-18-14", "M-26 22V-12L-13 4 0-22 13 4 26-12V22zM-26 12H26"];
    [0, 6, 1, 5, 2, 4, 3].forEach(function (q) {
      var ang = (q - 3) * 13;
      s += '<g transform="translate(600 520) rotate(' + ang + ') translate(0 -352)"><rect x="-59" y="-88" width="128" height="184" rx="12" fill="#000" opacity=".3"/><rect x="-64" y="-94" width="128" height="184" rx="12" fill="' + u(k + "carta") + '" stroke="' + T + '" stroke-width="2"/><rect x="-55" y="-85" width="110" height="166" rx="7" fill="' + cor[q] + '" stroke="' + u(k + "ouro") + '" stroke-width="4"/><path fill="#fff" opacity=".13" d="M-52-82h104l-104 130z"/><circle cy="-22" r="43" fill="' + T + '" opacity=".28"/><g transform="translate(0 -20)" fill="none" stroke="#fff1cc" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"><path d="' + des[q] + '"/></g><path fill="' + u(k + "ouro") + '" d="M-24 48h48l-6 9 6 9h-48l6-9z"/></g>';
    });
    [[190, 214, 26], [300, 88, 16], [930, 92, 18], [1022, 206, 26], [110, 90, 13], [1110, 100, 12]].forEach(function (e, q) { var R = e[2]; s += '<path class="cn-faisca cn-faisca-' + (q % 5) + '" fill="#ffe08a" d="M' + e[0] + " " + (e[1] - R) + "q" + R * 0.12 + " " + R * 0.88 + " " + R + " " + R + "q" + -R * 0.88 + " " + R * 0.12 + " " + -R + " " + R + "q" + -R * 0.12 + " " + -R * 0.88 + " " + -R + " " + -R + "q" + R * 0.88 + " " + -R * 0.12 + " " + R + " " + -R + 'z"/>'; });
    return s + poeira(r, 18, "#ffe7a6") + "</svg>";
  }

  // ---------- Bestiário: a caverna dos vilões ----------
  function bestiario() {
    var k = C.novoId(), r = P.sorteio(13), T = "#05090c", i;
    var s = abre("bestiario") + deg(k + "f", [[0, "#0a1a1e"], [0.6, "#17444a"], [1, "#0d2226"]]) + halo(k + "luz", [[0, "#ffc46a", 0.8], [0.4, "#ff8a3a", 0.3], [1, "#ff8a3a", 0]]) + halo(k + "fundo", [[0, "#8fe3c4", 0.55], [1, "#8fe3c4", 0]]) + deg(k + "r1", [[0, "#24464a"], [1, "#0d1f23"]]) + deg(k + "r2", [[0, "#152b30"], [1, "#070f12"]]) + "</defs>";
    s += ret(u(k + "f")) + '<ellipse cx="600" cy="170" rx="430" ry="170" fill="' + u(k + "fundo") + '"/>';
    function dentes(cor, y, alt, passo, baixo) { var d = "M-20 " + (baixo ? 320 : -20) + "V" + y, x = -20; while (x < 1220) { var w = passo * (0.6 + r() * 0.8), h = alt * (0.3 + r() * 0.7) * (0.5 + Math.abs(x + w / 2 - 600) / 700) * (baixo ? -1 : 1); d += "l" + n(w * 0.42) + " " + n(h) + "l" + n(w * 0.16) + " " + n(-h * 0.16) + "l" + n(w * 0.42) + " " + n(-h * 0.84); x += w; } return '<path fill="' + cor + '" d="' + d + "V" + (baixo ? 320 : -20) + 'z"/>'; }
    s += dentes(u(k + "r1"), 36, 110, 74, false) + dentes(u(k + "r1"), 262, 80, 80, true);
    // silhuetas dos vilões no fundo: criaturas inventadas, só a sombra e os olhos
    s += '<g fill="#081417"><path d="M356 268q-8-70 34-92 8-34 26-40 2 18 16 24 20-4 32 4 6-16 20-24 2 26-6 44 34 28 26 84z"/><path d="M538 270q-20-60 16-84-22-26-14-52 14 18 32 22 14-10 28-10t28 10q18-4 32-22 8 26-14 52 36 24 16 84z"/><path d="M716 268q-14-44 20-62-30-10-44-40 34 4 52 18 12-14 34-14t34 14q18-14 52-18-14 30-44 40 34 18 20 62z"/></g>';
    [[414, 188, 9, "#ffd23f"], [452, 188, 9, "#ffd23f"], [580, 190, 10, "#ff6a4a"], [620, 190, 10, "#ff6a4a"], [760, 212, 8, "#9ef0c0"], [796, 212, 8, "#9ef0c0"], [226, 118, 6, "#ffd23f"], [246, 118, 6, "#ffd23f"], [968, 100, 6, "#ff6a4a"], [990, 100, 6, "#ff6a4a"], [1064, 176, 5, "#9ef0c0"], [1080, 176, 5, "#9ef0c0"]].forEach(function (o, q) {
      var R = o[2], lado = q % 2 ? -1 : 1; s += '<path class="cn-faisca cn-faisca-' + (Math.floor(q / 2) % 5) + '" fill="' + o[3] + '" d="M' + (o[0] - R * lado) + " " + n(o[1] - R * 0.5) + "q" + n(R * lado) + " " + n(-R * 0.4) + " " + n(2 * R * lado) + " " + n(R * 0.7) + "q" + n(-R * lado) + " " + n(R * 0.9) + " " + n(-2 * R * lado) + " " + n(-R * 0.7) + 'z"/><circle cx="' + o[0] + '" cy="' + o[1] + '" r="' + n(R * 0.28) + '" fill="#0a0a0a"/>'; });
    s += dentes(u(k + "r2"), 6, 96, 96, false) + dentes(u(k + "r2"), 288, 50, 90, true);
    [[306, 226], [894, 226]].forEach(function (t) { s += '<circle cx="' + t[0] + '" cy="' + (t[1] - 56) + '" r="150" fill="' + u(k + "luz") + '"/><path fill="#6b3d1e" stroke="' + T + '" stroke-width="2" d="M' + (t[0] - 9) + " " + (t[1] - 44) + "h18l-5 92h-8z" + '"/><path fill="#b8892c" stroke="' + T + '" stroke-width="2" d="M' + (t[0] - 17) + " " + (t[1] - 58) + "h34l-6 18h-22z" + '"/>' + chama(t[0], t[1] - 56, 0.62); });
    return s + poeira(r, 20, "#ffc98a") + "</svg>";
  }

  // ---------- Pausa: o acampamento ----------
  function pausa() {
    var k = C.novoId(), r = P.sorteio(29), T = "#0b1220";
    var s = abre("pausa") + deg(k + "ceu", [[0, "#0d1738"], [0.6, "#2f4a7c"], [1, "#7f7f9f"]]) + halo(k + "lua", [[0, "#fff6d8", 0.75], [0.3, "#cfdcff", 0.25], [1, "#cfdcff", 0]]) + halo(k + "fogo", [[0, "#ffcf7a", 0.95], [0.3, "#ff9340", 0.45], [1, "#ff9340", 0]]) + deg(k + "lona", [[0, "#7a2a22"], [0.55, "#c8583a"], [1, "#f0a45c"]], LADO) + deg(k + "chao", [[0, "#2f4a3c"], [1, "#101d1c"]]) + "</defs>";
    s += ret(u(k + "ceu")) + estrelas(r, 90, 190, "#f4f1ff") + '<circle cx="820" cy="66" r="150" fill="' + u(k + "lua") + '"/><circle cx="820" cy="66" r="28" fill="#fff6dc"/><g fill="#e6d8b4"><circle cx="812" cy="58" r="5"/><circle cx="830" cy="74" r="6.5"/><circle cx="827" cy="54" r="3"/></g>';
    s += P.serra(r, 1200, 200, 110, 130, 240, "#33497a", "rgba(214,224,255,.2)", "#cfdaf2") + P.nuvem(200, 92, 300, "#8b9cc6", 0.4) + '<path fill="#24395c" d="' + P.colina(r, 1200, 226, 26, 250) + '"/>' + P.mata(r, -10, 1210, 250, 58, "#16273e", 26);
    s += '<path fill="' + u(k + "chao") + '" d="M0 246q300-16 600-6t600-4v70H0z"/><circle cx="600" cy="248" r="260" fill="' + u(k + "fogo") + '"/>';
    // barraca
    s += '<path fill="#000" opacity=".3" d="M330 276h210l24 8H310z"/><path fill="' + u(k + "lona") + '" stroke="' + T + '" stroke-width="2" d="M332 272L436 146l106 126z"/><path fill="#5a1d18" stroke="' + T + '" stroke-width="2" d="M332 272L436 146l-22 126z"/><path fill="#2a0f10" stroke="' + T + '" stroke-width="2" d="M440 272l-4-126 46 126z"/><path stroke="' + T + '" stroke-width="4" d="M428 134l8 14 10-14"/><path fill="#ffd982" opacity=".5" d="M446 266l-4-70 26 70z"/><path stroke="#f0d09a" stroke-width="3" d="M480 210l30 34M500 234l24 28" opacity=".6"/>';
    // carroça de engenheiro com régua, esquadro e rolos
    s += '<path fill="#7a4a26" stroke="' + T + '" stroke-width="2" d="M700 214h170l-12 40H716z"/><path stroke="#b97b42" stroke-width="3" d="M706 226h158M711 240h148"/><path stroke="#7a4a26" stroke-width="7" stroke-linecap="round" d="M866 232l66 26"/><path fill="#f1e4c3" stroke="' + T + '" stroke-width="1.8" d="M724 214l12-46 14 4-10 42zM752 214l4-54h15l-3 54z"/><path fill="none" stroke="#e0b04c" stroke-width="7" stroke-linejoin="round" d="M792 212v-58l54 58z"/><g fill="none" stroke="#c9955a" stroke-width="6"><circle cx="752" cy="258" r="24"/><circle cx="828" cy="258" r="24"/></g><path stroke="#c9955a" stroke-width="3.4" d="M728 258h48M752 234v48M735 241l34 34M769 241l-34 34M804 258h48M828 234v48M811 241l34 34M845 241l-34 34"/><circle cx="752" cy="258" r="5" fill="#e0b04c"/><circle cx="828" cy="258" r="5" fill="#e0b04c"/>';
    // fogueira, tripé e caldeirão
    s += '<path stroke="' + T + '" stroke-width="13" stroke-linecap="round" d="M562 284l78-18M640 284l-78-18"/><path stroke="#8a5430" stroke-width="9" stroke-linecap="round" d="M562 284l78-18M640 284l-78-18"/>' + chama(601, 278, 0.8) + '<path stroke="' + T + '" stroke-width="5" fill="none" stroke-linecap="round" d="M548 288L601 158l53 130M601 158v28"/><path fill="#1c2733" stroke="' + T + '" stroke-width="2" d="M574 188h54q4 34-27 34t-27-34z"/><path stroke="#5c728a" stroke-width="4" d="M571 188h60"/>';
    s += P.mata(r, -20, 200, 304, 110, "#0a1522", 30) + P.mata(r, 1010, 1220, 304, 110, "#0a1522", 30);
    return s + poeira(r, 20, "#ffc36a") + "</svg>";
  }

  // ---------- Modo Professor: a lousa ----------
  function aula() {
    var k = C.novoId(), r = P.sorteio(47), T = "#1c0f08", i;
    var s = abre("aula") + deg(k + "p", [[0, "#8a5a36"], [1, "#c08a52"]]) + deg(k + "q", [[0, "#2f5a4a"], [1, "#1d3f35"]], DIAG) + deg(k + "m", [[0, "#a86b38"], [1, "#4f2a14"]]) + halo(k + "luz", [[0, "#ffe9b4", 0.6], [1, "#ffe9b4", 0]]) + "</defs>";
    s += ret(u(k + "p")); var p = ""; for (i = 0; i < 7; i++) { p += "M0 " + i * 42 + "H1200"; for (var x = (i % 2) * 40; x < 1200; x += 80) p += "M" + x + " " + i * 42 + "v42"; } s += '<path stroke="' + T + '" stroke-opacity=".22" stroke-width="2" d="' + p + '"/><circle cx="600" cy="60" r="460" fill="' + u(k + "luz") + '"/>';
    s += '<path fill="#000" opacity=".25" d="M276 34h660v212H276z"/><path fill="#7a4524" stroke="' + T + '" stroke-width="2" d="M264 20h672v212H264z"/><path fill="' + u(k + "q") + '" stroke="' + T + '" stroke-width="2" d="M280 36h640v180H280z"/><path fill="#fff" opacity=".05" d="M300 36h200L380 216H280v-60z"/>';
    // giz: viga com carga e o arco da ponte (enfeite, sem conta)
    s += '<g fill="none" stroke="#f4f1e2" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.4" opacity=".92"><path d="M322 128H562M334 130l-13 22h26zM550 130l-13 22h26zM318 158h32M534 166h32M543 159v0M557 159v0"/><path stroke="#ffd98f" d="M352 78H532M352 78v40M388 78v40M424 78v40M460 78v40M496 78v40M532 78v40M346 110l6 10 6-10M382 110l6 10 6-10M418 110l6 10 6-10M454 110l6 10 6-10M490 110l6 10 6-10M526 110l6 10 6-10"/><path stroke="#ff9f8a" stroke-dasharray="8 8" d="M334 130q108 44 216 0"/>' +
      '<path d="M622 176H882M640 176a112 96 0 0 1 224 0M672 176v-62M704 176v-84M752 176v-96M800 176v-84M832 176v-62"/><path stroke="#8fe0e6" d="M622 192q16-8 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0"/><path stroke-width="2.6" d="M326 64h96M600 60h70M600 74h44"/></g>';
    s += '<path fill="#8a5430" stroke="' + T + '" stroke-width="1.8" d="M280 226h640v9H280z"/><path fill="#fff" d="M690 219h28v7h-28zM726 219h18v7h-18z"/><path fill="#e8b84a" d="M760 218h32v8h-32z"/>';
    // estandartes, mesa com livros, maçã e ampulheta
    [[196, "#7a1f1f"], [1004, "#2f4f86"]].forEach(function (b) { s += '<path fill="' + b[1] + '" stroke="' + T + '" stroke-width="1.8" d="M' + (b[0] - 34) + " 20h68v150l-34 26-34-26z" + '"/><path fill="none" stroke="#e8b64e" stroke-width="3" d="M' + (b[0] - 26) + " 24v142l26 20 26-20V24M" + (b[0] - 15) + " 118l15-46 15 46M" + (b[0] - 10) + ' 103h20"/><path stroke="#b8892c" stroke-width="6" stroke-linecap="round" d="M' + (b[0] - 42) + " 20h84" + '"/>'; });
    s += '<path fill="' + u(k + "m") + '" stroke="' + T + '" stroke-width="2" d="M0 262H1200V310H0z"/><path stroke="#dfa868" stroke-width="2.4" d="M0 264H1200"/>';
    s += '<g stroke="' + T + '" stroke-width="1.8"><path fill="#7a1f1f" d="M326 262v-16h112v16z"/><path fill="#2f5d62" d="M338 246v-15h96v15z"/><path fill="#8c5a24" d="M330 231v-13h88v13z"/><path fill="#f6ead0" d="M344 259v-10h94v10zM352 243v-9h82v9z"/><path fill="#c23b34" d="M372 218q-20-6-18-24 4-14 20-8 16-6 20 8 2 18-18 24z"/><path fill="none" stroke-width="3" d="M374 188q0-10 6-14"/><path fill="#5f9a4a" d="M378 180q10-12 20-4-8 10-20 4z"/></g>';
    s += '<g fill="none" stroke="#e0b04c" stroke-width="8" stroke-linejoin="round"><path d="M780 260v-62l62 62z"/></g><path stroke="' + T + '" stroke-width="2" d="M780 212h5M780 224h5M780 236h5M780 248h5"/><path fill="none" stroke="#8b98a6" stroke-width="6" stroke-linecap="round" d="M690 260l22-74 22 74"/><circle cx="712" cy="184" r="8" fill="#e0b04c" stroke="' + T + '" stroke-width="1.8"/>';
    return s + poeira(r, 14, "#fff3d0") + "</svg>";
  }

  var SALAS = { diario: diario, atlas: atlas, certificado: certificado, album: album, bestiario: bestiario, pausa: pausa, aula: aula }, antes = C.faixa;
  C.faixa = function (nome) { return SALAS[nome] ? SALAS[nome]() : antes(nome); };
})();
