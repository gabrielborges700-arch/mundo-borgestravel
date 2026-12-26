/**
 * retratos.js — QUEM ESTÁ FALANDO (visual novo)
 *
 * Desenha, em SVG, o rosto de cada personagem do Reino e põe:
 *   1. um medalhão ao lado de cada fala da Torre das Eras e da Guilda dos Peritos
 *      (o nome vem do <strong> da própria fala: "Mago Aurelius:", "Decana Lupércia:"...);
 *   2. o estúdio do Mago no alto do Grimório, e o rosto dele em cada resposta;
 *   3. uma medalha no resultado do Sprint, da Torre do Desafio e dos Julgamentos.
 * É tudo enfeite (aria-hidden): o texto das falas não muda, e sem este arquivo
 * as telas voltam a ser como eram. Estilos: pintura-7-detalhes.css.
 *
 * Personagem novo? Junte uma linha em ROSTOS com o começo do nome dele.
 */
(function () {
  "use strict";
  var C = window.cenasReino;
  if (!C || !C.pecas) return;
  var P = C.pecas, deg = P.deg, halo = P.halo, T = "#2b1710";

  // ---------- 1. O rosto ----------
  // o: pele, sombra, cabelo, roupa, gola, fundo, tras (cabelo de trás), frente (cabelo da frente), barba, chapeu, extra
  function busto(o) {
    var t = ' stroke="' + T + '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
    return '<g' + t + '>' + (o.tras || "") +
      '<path fill="' + o.roupa + '" d="M10 84q2-24 21-27h18q19 3 21 27z"/>' + (o.gola || "") +
      '<path fill="' + o.sombra + '" d="M34 48h12v11q-6 5-12 0z"/>' +
      '<path fill="' + o.pele + '" d="M27 36q-4-2-4 2t5 5zM53 36q4-2 4 2t-5 5z"/>' +
      '<path fill="' + o.pele + '" d="M27 32q0-16 13-16t13 16v7q-1 14-13 15-12-1-13-15z"/>' +
      '<g stroke="none"><path fill="' + o.sombra + '" opacity=".55" d="M46 17q7 4 7 15v7q-1 14-13 15 9-6 9-18 0-12-3-19z"/><ellipse cx="32" cy="42" rx="3" ry="2" fill="#d9694f" opacity=".4"/><ellipse cx="48" cy="42" rx="3" ry="2" fill="#d9694f" opacity=".4"/></g>' +
      (o.barba || "") +
      '<g stroke="none" fill="' + T + '"><ellipse cx="34.5" cy="35.5" rx="1.5" ry="2"/><ellipse cx="45.5" cy="35.5" rx="1.5" ry="2"/></g>' +
      '<path fill="none" stroke-width="1.3" d="M40 36l-1.6 5h2.6' + (o.boca || "M36 46.5q4 3 8 0") + '"/>' +
      '<path fill="none" stroke="' + (o.sobrancelha || o.cabelo) + '" stroke-width="2.2" d="' + (o.testa || "M31 30.5q3-2 6-.500M43 30q3-1.5 6 .500") + '"/>' +
      (o.frente || "") + (o.chapeu || "") + (o.extra || "") + "</g>";
  }
  function f(cor, d, mais) { return '<path fill="' + cor + '" ' + (mais || "") + ' d="' + d + '"/>'; }

  var OCULOS = '<g fill="#dff1f5" fill-opacity=".35" stroke="#b8892c" stroke-width="1.6"><circle cx="34.5" cy="36" r="4.8"/><circle cx="45.5" cy="36" r="4.8"/><path fill="none" d="M39.3 35.5q.7-.8 1.4 0M29.7 35l-3-1M50.3 35l3-1"/></g>';

  var ROSTOS = {
    "Mago Aurelius": { fundo: ["#5a4a9a", "#241a4d"], pele: "#f0c9a0", sombra: "#cf9a6e", cabelo: "#f3efe6", roupa: "#3f3a86", sobrancelha: "#fff",
      tras: f("#ded8cc", "M23 30q-6 18-3 34h40q3-16-3-34z"),
      gola: f("#5a54ad", "M22 60l18 24 18-24-10-4H32z") + f("#e0b23c", "M30 82l10-10 10 10z"),
      barba: f("#f6f2e9", "M26 38q-3 26 14 40 17-14 14-40-4 7-14 6-10 1-14-6z") + f("#fff", "M40 43q-9-3-13 4 7 3 13-1 6 4 13 1-4-7-13-4z") + '<path fill="none" stroke="#cfc7b8" stroke-width="1.3" d="M34 54q0 10 5 16M46 54q0 10-5 16M40 56v16"/>',
      boca: "", testa: "M30 30.5q4-3.5 7-1M43 29.5q3-2.5 7 1",
      chapeu: f("#2f2a6e", "M27 24Q31 4 48-6q9-3 13 5-7-1-9 5 3 9 2 20z") + f("#4b45a0", "M31 21Q34 6 46-2q-6 11-6 23z", 'stroke="none"') + f("#e0b23c", "M26 20q14 5 28 0v6q-14 4-28 0z") + f("#2f2a6e", "M13 28q12-7 27-6t27 6q-8 6-27 4-19 2-27-4z") +
        '<g stroke="none" fill="#ffe08a"><path d="M44 7l1.3 2.7 3 .4-2.2 2 .6 3-2.7-1.5-2.6 1.5.5-3-2.2-2 3-.4z"/><circle cx="37" cy="13" r="1.2"/><circle cx="51" cy="1" r="1.1"/></g>' },
    "Decana Lup": { fundo: ["#3f8a80", "#133a3c"], pele: "#e9bd97", sombra: "#c58f6a", cabelo: "#b9bec6", roupa: "#6f1f33",
      tras: f("#a5abb5", "M40 4q8 0 8 7t-8 7-8-7 8-7z") + f("#c3c8d0", "M24 34q-3-20 16-21 19 1 16 21l-2 8H26z"),
      gola: f("#f6ead0", "M28 57q12 10 24 0l3 8q-15 10-30 0z") + '<circle cx="40" cy="67" r="3.6" fill="#e0b23c"/>',
      frente: f("#cfd4db", "M26 32q0-15 14-16 14 1 14 16-3-8-14-10-11 2-14 10z"), extra: OCULOS },
    "Arquivista": { fundo: ["#8a6a3c", "#38240f"], pele: "#a56a45", sombra: "#7d4a2d", cabelo: "#2a1810", roupa: "#2f5d62",
      tras: f("#2a1810", "M21 40q-4-28 19-28t19 28q1 14-3 20H24q-4-6-3-20z"), gola: f("#f1e4c3", "M31 56l9 9 9-9 4 5-13 10-13-10z"),
      frente: f("#3a2317", "M26 34q-1-18 14-18t14 18q-4-9-8-11-8 5-20 11z"), extra: OCULOS + '<path stroke="#e0b23c" stroke-width="2.6" d="M56 18l9 14M54 19l3-4 2 2z"/>' },
    "Estalajadeira": { fundo: ["#c9793a", "#5a2a14"], pele: "#f2c6a2", sombra: "#d3966f", cabelo: "#9c3f1e", roupa: "#8a5a2a",
      tras: f("#8a3418", "M22 36q-3-24 18-24t18 24q5 12 1 22-5 4-9 0V38H30v20q-4 4-9 0-4-10 1-22z"), gola: f("#fbf3de", "M27 58q13 8 26 0l5 26H22z"),
      frente: f("#b04a24", "M27 32q2-13 13-14 11 1 13 14-6-8-13-8t-13 8z"), chapeu: f("#fbf3de", "M23 26q1-15 17-16 16 1 17 16-17-8-34 0z") + f("#7a1f1f", "M23 27q17-8 34 0l-1 4q-16-7-32 0z") },
    "Mestre do cais": { fundo: ["#4f93a8", "#143a52"], pele: "#c98b5e", sombra: "#9e6238", cabelo: "#5a5f66", roupa: "#23415e",
      gola: '<path fill="none" stroke="#f1e4c3" stroke-width="3" d="M20 66h40M15 76h50"/>', barba: f("#6b7078", "M26 37q-1 24 14 24t14-24q-3 7-8 6-6-3-12 0-5 1-8-6z") + '<path stroke="' + T + '" stroke-width="1.3" fill="none" d="M36 48.5q4 2 8 0"/>',
      boca: "", chapeu: f("#1b2f47", "M24 24q-1-14 16-14t16 14z") + f("#e8d9b0", "M23 22q17-5 34 0v5q-17-5-34 0z") + '<path stroke="#e0b23c" stroke-width="1.8" fill="none" d="M40 11v7M37 15q3 4 6 0"/>' },
    "Moleiro": { fundo: ["#d9b25a", "#7a5518"], pele: "#f0c49c", sombra: "#cf9468", cabelo: "#7a4a22", roupa: "#e9dcc0",
      gola: f("#8a5a2a", "M22 62h8v22h-8zM50 62h8v22h-8z"), barba: f("#7a4a22", "M32 42q4-3 8 0 4-3 8 0 4 2 4 5-6 1-12-2-6 3-12 2 0-3 4-5z"), boca: "M37 49.5q3 2 6 0",
      chapeu: f("#f6ead0", "M22 25q-5-10 6-13 4-7 13-5 10-2 13 5 9 4 4 13-18-6-36 0z") + f("#e3cfa0", "M24 23q16-5 32 0v4q-16-5-32 0z") },
    "Ossaldo": { fundo: ["#5f7f8a", "#152a33"], osso: 1 },
    "Seda, a Tecel": { fundo: ["#9a5aa8", "#35174a"], pele: "#8a5a3c", sombra: "#653c25", cabelo: "#241226", roupa: "#b34a72",
      tras: f("#241226", "M21 38q-3-26 19-26t19 26q3 16-1 26-6 3-9-2V36H31v26q-3 5-9 2-4-10-1-26z"), gola: f("#f0c95a", "M27 58q13 9 26 0l2 5q-15 10-30 0z"),
      frente: f("#3a1d3e", "M27 32q1-15 13-15t13 15q-7-10-13-10t-13 10z"), extra: '<path fill="none" stroke="#f0c95a" stroke-width="1.8" d="M27 24q13-7 26 0"/><circle cx="40" cy="20.5" r="2.2" fill="#8fe0e6"/>' }
  };
  function caveira() {
    return '<g stroke="' + T + '" stroke-width="1.5" stroke-linejoin="round">' + f("#2f5d8a", "M10 84q2-24 21-27h18q19 3 21 27z") + f("#e9e2cd", "M35 50h10v10H35z") +
      f("#f6f1df", "M24 32q0-18 16-18t16 18q0 8-5 11v9H29v-9q-5-3-5-11z") + '<g fill="' + T + '" stroke="none"><ellipse cx="34" cy="34" rx="4.5" ry="5"/><ellipse cx="46" cy="34" rx="4.5" ry="5"/><path d="M40 39l2.4 5h-4.8z"/></g><g fill="#8fe0e6" stroke="none"><circle cx="35" cy="35" r="1.5"/><circle cx="47" cy="35" r="1.5"/></g><path fill="none" d="M34 47v5M38 47v5M42 47v5M46 47v5"/>' +
      f("#e8b23c", "M22 24q1-15 18-15t18 15z") + f("#c98f2e", "M18 23h44v4H18z") + f("#f6dd8c", "M37 9h6v14h-6z", 'stroke="none"') + "</g>";
  }
  function quem(nome) {
    var chaves = Object.keys(ROSTOS);
    for (var i = 0; i < chaves.length; i++) if (nome.indexOf(chaves[i]) === 0) return chaves[i];
    return "";
  }
  function miolo(chave) { var o = ROSTOS[chave]; return o.osso ? caveira() : busto(o); }

  // medalhão redondo com o rosto; vilões (que já têm desenho no Bestiário) usam o deles
  // foto do personagem (busto em 3D, imagens/retratos/); o desenho fica escondido por baixo e volta se a foto falhar
  var FOTOS = { "Mago Aurelius": "mago", "Decana Lup": "decana", "Arquivista": "arquivista", "Estalajadeira": "estalajadeira", "Mestre do cais": "cais", "Moleiro": "moleiro", "Ossaldo": "ossaldo", "Seda, a Tecel": "seda",
    "Duende": "duende", "Ogro": "ogro", "Aranha": "aranha", "Bruxa": "bruxa" };
  function comFoto(desenho, arquivo, x, y, w, h) {
    if (!arquivo) return desenho;
    return '<g display="none">' + desenho + '</g><image class="rt-foto" href="imagens/retratos/' + arquivo + '.webp?fr=50" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid slice" onerror="this.previousSibling.removeAttribute(\'display\');this.remove()"/>';
  }
  function medalhao(nome) {
    var chave = quem(nome), k = C.novoId(), dentro = "", fundo = ["#8a2a2a", "#2a0a10"];
    if (chave) { fundo = ROSTOS[chave].fundo; dentro = '<g transform="translate(0 6) scale(.96)">' + miolo(chave) + "</g>"; }
    else {
      var icone = { "Duende": "👺", "Ogro": "👹", "Aranha": "🕷️", "Bruxa": "🧙‍♀️" }[nome.split(/[ -]/)[0]];
      if (!icone || !window.emblemas) return "";
      dentro = window.emblemas.emSvg(icone, 40, 41, 50);
    }
    dentro = comFoto(dentro, FOTOS[chave || nome.split(/[ -]/)[0]], 2, 2, 76, 76);
    return '<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false"><defs>' + halo(k + "f", [[0, fundo[0]], [1, fundo[1]]]) + deg(k + "o", [[0, "#ffe9a8"], [0.5, "#c98f2e"], [1, "#6e430f"]], 'x1="0" y1="0" x2="1" y2="1"') +
      '<clipPath id="' + k + 'c"><circle cx="40" cy="40" r="35.5"/></clipPath></defs><circle cx="40" cy="40" r="36" fill="url(#' + k + 'f)"/><g clip-path="url(#' + k + 'c)">' + dentro + "</g>" +
      '<circle cx="40" cy="40" r="36" fill="none" stroke="' + T + '" stroke-width="6.5"/><circle cx="40" cy="40" r="36" fill="none" stroke="url(#' + k + 'o)" stroke-width="4"/></svg>';
  }

  // ---------- 2. O estúdio do Mago ----------
  function estudioDesenhado() {
    var k = C.novoId(), r = P.sorteio(19), i, D = "#150c1e";
    var s = '<svg viewBox="0 0 680 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' + deg(k + "p", [[0, "#2a1c40"], [1, "#4a2c3e"]]) + deg(k + "n", [[0, "#141a44"], [1, "#6a5a9c"]]) +
      halo(k + "l", [[0, "#ffe9a8", 0.9], [0.35, "#ffb95a", 0.36], [1, "#ffb95a", 0]]) + halo(k + "g", [[0, "#c9fbff", 0.9], [0.35, "#6ad0e0", 0.4], [1, "#6ad0e0", 0]]) + deg(k + "m", [[0, "#a4683a"], [0.16, "#75421f"], [1, "#3e2010"]]) + "</defs>";
    s += '<rect width="680" height="210" fill="url(#' + k + 'p)"/>';
    var pedra = ""; for (i = 0; i < 9; i++) { pedra += "M0 " + i * 26 + "H680"; for (var x = (i % 2) * 30; x < 680; x += 60) pedra += "M" + x + " " + i * 26 + "v26"; } s += '<path stroke="#0d0716" stroke-opacity=".3" stroke-width="2" d="' + pedra + '"/>';
    // janela redonda com a lua
    s += '<circle cx="478" cy="74" r="57" fill="#1c1020"/><circle cx="478" cy="74" r="49" fill="url(#' + k + 'n)"/><g fill="#fff"><circle cx="452" cy="52" r="1.6"/><circle cx="470" cy="92" r="1.3"/><circle cx="508" cy="96" r="1.5"/><circle cx="446" cy="82" r="1.2"/><circle cx="480" cy="42" r="1.3"/></g><circle cx="496" cy="62" r="15" fill="#fff4d2"/><circle cx="489" cy="58" r="13" fill="#2b2f66"/><path stroke="#1c1020" stroke-width="5" d="M478 24V124M428 74H528"/><circle cx="478" cy="74" r="49" fill="none" stroke="#b8892c" stroke-width="3"/>';
    // estante de livros e frascos
    [70, 142].forEach(function (y) {
      var x = 22; while (x < 196) { var w = 9 + r() * 10, h = 32 + r() * 18; s += '<path fill="' + ["#7a1f1f", "#2f5d62", "#8c5a24", "#3d4a86", "#55306a", "#4d6a35"][Math.floor(r() * 6)] + '" stroke="' + D + '" stroke-width="1.3" d="M' + P.n(x) + " " + y + "v" + P.n(-h) + "h" + P.n(w) + "v" + P.n(h) + 'z"/><path stroke="#e8c677" stroke-opacity=".7" stroke-width="1.5" d="M' + P.n(x + 1.5) + " " + P.n(y - h + 7) + "h" + P.n(w - 3) + '"/>'; x += w; }
      s += '<path fill="#7a4726" stroke="' + D + '" stroke-width="1.5" d="M12 ' + y + "h200v8H12z" + '"/>';
    });
    [[566, 70, "#e36a3c"], [600, 70, "#5fd0c0"], [634, 70, "#b06ad0"]].forEach(function (p) { s += '<path fill="' + p[2] + '" fill-opacity=".85" stroke="' + D + '" stroke-width="1.5" d="M' + (p[0] - 5) + " " + (p[1] - 34) + "h10v10q12 6 12 15 0 9-10 9h-14q-10 0-10-9 0-9 12-15z" + '"/><path fill="#8a5a2a" stroke="' + D + '" stroke-width="1.3" d="M' + (p[0] - 6) + " " + (p[1] - 40) + 'h12v7h-12z"/><path stroke="#fff" stroke-opacity=".6" stroke-width="2" d="M' + (p[0] - 7) + " " + (p[1] - 14) + 'q1-5 5-7"/>'; });
    s += '<path fill="#7a4726" stroke="' + D + '" stroke-width="1.5" d="M544 70h136v8H544z"/>';
    s += '<circle cx="340" cy="110" r="190" fill="url(#' + k + 'l)" opacity=".8"/>';
    // o Mago
    s += '<g transform="translate(246 24) scale(2.35)">' + miolo("Mago Aurelius") + "</g>";
    // mesa, livro aberto com runas que sobem, vela e bola de cristal
    s += '<path fill="url(#' + k + 'm)" stroke="' + D + '" stroke-width="1.5" d="M-4 178H684v36H-4z"/><path stroke="#e0a566" stroke-width="2" d="M0 179.5H680"/>';
    s += '<circle cx="196" cy="148" r="80" fill="url(#' + k + 'g)"/><path fill="#5a2a1a" stroke="' + D + '" stroke-width="1.6" d="M126 188l12-26q30-8 58 2 28-10 58-2l12 26q-36-6-70 0-34-6-70 0z"/><path fill="#f8ecca" stroke="' + D + '" stroke-width="1.3" d="M134 182l12-24q26-7 50 3v24q-30-7-62-3zM258 182l-12-24q-26-7-50 3v24q30-7 62-3z"/><path stroke="#8b6a3d" stroke-width="1.5" d="M152 164q18-3 34 2M149 171q20-3 37 2M206 166q16-5 34-2M206 173q18-5 37-2"/>';
    s += '<g fill="none" stroke="#dffcff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g class="cn-faisca"><path d="M168 142v-18l9 6-9 6"/></g><g class="cn-faisca cn-faisca-2"><path d="M194 126l12 17M206 126l-12 17"/></g><g class="cn-faisca cn-faisca-4"><path d="M222 140v-18M216 127l6-6 6 6"/></g><g class="cn-faisca cn-faisca-3"><path d="M180 110l6-8 6 8-6 8z"/></g></g>';
    s += '<g stroke="' + D + '" stroke-width="1.5"><path fill="#f4e6c4" d="M494 182v-36q5 5 9 2 6 5 9-2v36z"/><path fill="#b8892c" d="M484 182h38l-6 8h-26z"/><g class="cn-chama" stroke="none"><path fill="#ffb03a" d="M503 146q-9-7-1-19l2-7q3 7 5 10 6 10-6 16z"/><path fill="#fff6cf" d="M503 145q-4-5 1-12 5 7-1 12z"/></g></g>';
    s += '<circle cx="588" cy="150" r="60" fill="url(#' + k + 'g)" opacity=".7"/><path fill="#b8892c" stroke="' + D + '" stroke-width="1.6" d="M566 188l6-14h32l6 14z"/><circle cx="588" cy="152" r="25" fill="#5a4fb0" stroke="' + D + '" stroke-width="1.8"/><path fill="#8fd8ea" opacity=".75" d="M568 158q10-12 20-3t21-6q0 24-21 25-16-1-20-16z"/><path stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round" fill="none" d="M573 144q4-10 12-12"/>';
    return s + "</svg>";
  }
  // a biblioteca do Mago à noite (foto); o desenho só entra se ela não carregar
  function estudio() {
    var img = document.createElement("img");
    img.alt = ""; img.width = 1080; img.height = 360; img.decoding = "async"; img.className = "rt-estudio-foto";
    img.setAttribute("onerror", "window.retratosReino&&retratosReino.semFoto(this)");
    img.src = "imagens/retratos/estudio.webp?fr=50";
    return img.outerHTML;
  }
  function semFoto(img) { if (img.parentNode) img.outerHTML = estudioDesenhado(); }

  // ---------- 3. Medalha de resultado ----------
  // tipo: "sprint", "torre", "vitoria" ou "derrota"
  function medalha(tipo) {
    var k = C.novoId(), perdeu = tipo === "derrota", i, raios = "", folhas = "", D = "#2b1710";
    var centro = { sprint: "⏱️", torre: "🗼", vitoria: "🏆", derrota: "📖" }[tipo], anel = perdeu ? ["#dfe5ea", "#8d9aa6", "#46525e"] : ["#fff0b4", "#d79f35", "#7b4a10"];
    for (i = 0; i < 16; i++) raios += "M130 62L" + P.n(130 + Math.cos((i - 0.22) * Math.PI / 8) * 160) + " " + P.n(62 + Math.sin((i - 0.22) * Math.PI / 8) * 160) + "L" + P.n(130 + Math.cos((i + 0.22) * Math.PI / 8) * 160) + " " + P.n(62 + Math.sin((i + 0.22) * Math.PI / 8) * 160) + "z";
    for (i = 0; i < 8; i++) { var a = (112 + i * 17) * Math.PI / 180, x = 130 + Math.cos(a) * 51, y = 62 + Math.sin(a) * 51, g = 112 + i * 17 + 60;
      [[x, g], [260 - x, 180 - g]].forEach(function (l) { folhas += '<path transform="translate(' + P.n(l[0]) + " " + P.n(y) + ") rotate(" + P.n(l[1]) + ')" d="M0 0q8-8 19 0-11 7-19 0z"/>'; }); }
    return '<svg viewBox="0 -8 260 152" aria-hidden="true" focusable="false"><defs>' + halo(k + "l", [[0, perdeu ? "#dfeaf2" : "#ffe59a", 0.95], [0.6, perdeu ? "#dfeaf2" : "#ffd66b", 0.35], [1, "#ffd66b", 0]]) + '<mask id="' + k + 'm"><circle cx="130" cy="62" r="96" fill="url(#' + k + 'l)"/></mask>' +
      deg(k + "o", [[0, anel[0]], [0.5, anel[1]], [1, anel[2]]], 'x1="0" y1="0" x2="1" y2="1"') + halo(k + "d", perdeu ? [[0, "#5f7486"], [1, "#2b3945"]] : [[0, "#b23a34"], [1, "#5b0f18"]]) + "</defs>" +
      '<g mask="url(#' + k + 'm)"><path class="rs-raios" fill="' + (perdeu ? "#b9c8d4" : "#f3c64c") + '" d="' + raios + '"/></g>' +
      comFoto('<g fill="' + (perdeu ? "#9fb0a0" : "#6f9440") + '" stroke="' + D + '" stroke-width="1.2" stroke-linejoin="round">' + folhas + "</g>" +
      '<g stroke="' + D + '" stroke-width="1.6"><path fill="' + (perdeu ? "#46606f" : "#2f5d9c") + '" d="M100 92l-14 30 16-6 9 8 9-28zM160 92l14 30-16-6-9 8-9-28z"/><circle cx="130" cy="62" r="40" fill="url(#' + k + 'o)"/><circle cx="130" cy="62" r="31" fill="url(#' + k + 'd)"/></g><circle cx="130" cy="62" r="35.5" fill="none" stroke="#fff6d2" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="1.5 4" stroke-linecap="round"/>' +
      (window.emblemas ? window.emblemas.emSvg(centro, 130, 62, 38) : ""), "medalha-" + tipo, 55, -5, 150, 150) + "</svg>";
  }

  // ---------- Pôr no lugar ----------
  function caixa(classe, html) { var d = document.createElement("span"); d.className = classe; d.setAttribute("aria-hidden", "true"); d.innerHTML = html; return d; }
  function vestirFala(p) {
    if (p.querySelector(".rt-rosto")) return;
    var nome = p.querySelector("strong"), svg = nome && medalhao(nome.textContent.replace(/^[^A-Za-zÀ-ú]+/, ""));
    if (!svg) return;
    p.classList.add("rt-fala");
    p.insertBefore(caixa("rt-rosto", svg), p.firstChild);
  }
  function vestirMago(balao) {
    if (balao.querySelector(".rt-estudio")) return;
    balao.insertBefore(caixa("rt-estudio pt-faixa", estudio()), balao.firstChild);
    balao.classList.add("rt-balao");
    var rosto = medalhao("Mago Aurelius");
    balao.querySelectorAll(".gm-bolha-mago").forEach(function (b) { b.classList.add("rt-bolha"); b.insertBefore(caixa("rt-rosto", rosto), b.firstChild); });
  }
  // o botão redondo que abre a conversa: o emoji continua lá (escondido) para o som, a dica e o leitor de tela
  function vestirBotao(b) {
    if (b.querySelector(".rt-rosto")) return;
    b.classList.add("rt-botao");
    b.appendChild(caixa("rt-rosto", medalhao("Mago Aurelius")));
  }
  function vestirResultado(c) {
    if (c.querySelector(".rs-medalha")) return;
    var tipo = c.closest("#area-sprint") ? "sprint" : c.closest("#area-torre") ? "torre" : "";
    if (!tipo) {
      var conta = /^\s*(\d+)\/(\d+)/.exec(c.textContent); // "3/3 corretas"
      if (!conta || !c.closest('[id^="resultado-"]')) return;
      tipo = c.querySelector("p[style*=italic]") ? "vitoria" : "derrota";
    }
    c.classList.add("rs-caixa", "rs-" + tipo);
    c.insertBefore(caixa("rs-medalha", medalha(tipo)), c.firstChild);
  }
  function varrer(raiz) {
    [[".torre-fala, .guilda-fala", vestirFala], [".gm-balao", vestirMago], ["#oraculo-container > .avatar-mago", vestirBotao], [".painel-pergaminho-velho.js-caixa, .painel-pergaminho-velho.js-caixa-centro", vestirResultado]].forEach(function (par) {
      if (raiz.matches(par[0])) par[1](raiz);
      raiz.querySelectorAll(par[0]).forEach(par[1]);
    });
  }
  varrer(document.body);
  // as janelas nascem dentro do body (e o conteúdo delas é trocado): basta olhar o que chega
  if (window.MutationObserver) new MutationObserver(function (mudancas) {
    mudancas.forEach(function (m) {
      for (var i = 0; i < m.addedNodes.length; i++) { var no = m.addedNodes[i]; if (no.nodeType === 1 && no.isConnected && !no.namespaceURI.match(/svg/)) varrer(no); }
    });
  }).observe(document.body, { childList: true, subtree: true });

  window.retratosReino = { medalhao: medalhao, medalha: medalha, estudio: estudio, semFoto: semFoto };
})();
