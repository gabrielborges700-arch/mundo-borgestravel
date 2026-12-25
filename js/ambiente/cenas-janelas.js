/**
 * cenas-janelas.js — AS FAIXAS ILUSTRADAS (visual novo)
 *
 * Continua o cenas.js: cenasReino.faixa(nome) devolve o SVG (1200 × 300) que
 * fica no alto dos portais e das janelas. Tudo desenhado por código, só enfeite.
 *   "guilda"      a ponte ferida vista pela lente do perito
 *   "torre"       a linha das eras: pirâmide, arcos, cúpula, treliça e ponte estaiada
 *   "julgamento"  o salão da balança        "supremo"   o mesmo salão, em brasa
 *   "sprint"      a ampulheta e as runas    "infinita"  a torre que passa das nuvens
 *   "obra"        a prancheta do projeto    "tesouro"   o salão dos selos (galeria)
 * Quem põe cada faixa no lugar é o pintura.js.
 */
(function () {
  "use strict";
  if (!window.cenasReino) return;
  var P = window.cenasReino.pecas, n = P.n, deg = P.deg, halo = P.halo, HORIZ = 'x1="0" y1="0" x2="1" y2="0"';

  function abre(classe) { return '<svg class="cn-faixa cn-faixa-' + classe + '" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>'; }
  function estrelas(r, q, altura, cor) {
    var s = ""; for (var i = 0; i < q; i++) s += '<circle cx="' + n(r() * 1200) + '" cy="' + n(r() * altura) + '" r="' + n(0.6 + r() * 1.3) + '" opacity="' + n(0.35 + r() * 0.65) + '"/>';
    return '<g class="cn-estrelas" fill="' + cor + '">' + s + "</g>";
  }
  function poeira(r, q, cor) {
    var s = ""; for (var i = 0; i < q; i++) s += '<circle class="cn-faisca cn-faisca-' + (i % 5) + '" cx="' + n(60 + r() * 1080) + '" cy="' + n(70 + r() * 210) + '" r="' + n(1 + r() * 2) + '"/>';
    return '<g fill="' + cor + '">' + s + "</g>";
  }

  // ---------- Guilda dos Peritos ----------
  function guilda() {
    var k = window.cenasReino.novoId(), r = P.sorteio(41), T = "#10222b";
    var s = abre("guilda") +
      deg(k + "ceu", [[0, "#122a3c"], [0.4, "#2c5a66"], [0.7, "#7fa08a"], [0.88, "#f0c884"], [1, "#f7dca2"]]) +
      halo(k + "sol", [[0, "#fff3c8", 0.95], [0.35, "#ffd98f", 0.5], [1, "#ffd98f", 0]]) +
      deg(k + "agua", [[0, "#d9b27a"], [0.35, "#5d7f7c"], [1, "#142c38"]]) +
      deg(k + "pedra", [[0, "#8d9a8a"], [0.5, "#5c7274"], [1, "#2c4650"]]) +
      deg(k + "aro", [[0, "#ffe9a8"], [0.45, "#c98f2e"], [1, "#6e430f"]], 'x1="0" y1="0" x2="1" y2="1"') +
      deg(k + "cabo", [[0, "#8a4a22"], [1, "#3b1b0b"]], HORIZ) +
      deg(k + "muro", [[0, "#efe0bd"], [1, "#b89a6c"]], 'x1="0" y1="0" x2="1" y2="1"') +
      '<clipPath id="' + k + 'lente"><circle cx="820" cy="142" r="104"/></clipPath></defs>';
    s += '<rect width="1200" height="300" fill="url(#' + k + 'ceu)"/><circle cx="330" cy="206" r="260" fill="url(#' + k + 'sol)"/><circle cx="330" cy="196" r="24" fill="#fff8dc"/>' + estrelas(r, 34, 90, "#fdf2d2");
    s += P.nuvem(80, 96, 300, "#cfa57b", 0.5) + P.nuvem(470, 74, 300, "#5f8786", 0.6) + P.nuvem(960, 90, 300, "#467078", 0.7);
    s += P.serra(r, 1200, 206, 92, 120, 240, "#456e73", "rgba(247,214,150,.25)") + '<path fill="#2d5058" d="' + P.colina(r, 1200, 224, 26, 246) + '"/>';
    s += '<rect y="222" width="1200" height="80" fill="url(#' + k + 'agua)"/><path stroke="#ffe9b4" stroke-width="2.4" stroke-linecap="round" opacity=".7" d="M286 230h86M300 238h60M276 247h90M308 257h50M290 268h76"/>';
    s += P.viaduto(-60, 118, 11, 136, 262, "url(#" + k + "pedra)", "#e2bd86", T, 11);
    // fissuras no tabuleiro
    s += '<path fill="none" stroke="' + T + '" stroke-width="3" stroke-linejoin="round" d="M560 130l10 14-8 12 14 16-6 14 10 18M196 130l-8 12 9 12-7 14"/>';
    s += P.mata(r, -10, 180, 292, 70, "#0f2630", 24) + P.mata(r, 1040, 1210, 294, 84, "#0f2630", 26) + P.mata(r, 180, 330, 304, 44, "#0f2630", 22);
    // a lente do perito: o muro de perto, com a trinca, a ferragem e o testemunho de gesso
    s += '<path d="M892 218l96 88" stroke="' + T + '" stroke-width="30" stroke-linecap="round"/><path d="M892 218l96 88" stroke="url(#' + k + 'cabo)" stroke-width="22" stroke-linecap="round"/><path d="M888 212l22 20" stroke="url(#' + k + 'aro)" stroke-width="26"/>';
    var j = ""; for (var y = 28, l = 0; y < 270; y += 42, l++) { j += "M700 " + y + "H940"; for (var x = 690 + (l % 2) * 38; x < 940; x += 76) j += "M" + x + " " + y + "v42"; }
    s += '<circle cx="820" cy="142" r="112" fill="' + T + '" opacity=".35" transform="translate(5 8)"/><g clip-path="url(#' + k + 'lente)"><rect x="700" y="20" width="240" height="250" fill="url(#' + k + 'muro)"/><path stroke="#8b6f47" stroke-opacity=".55" stroke-width="2.6" fill="none" d="' + j + '"/>' +
      '<path fill="#5b2f1b" d="M806 20l20 38-24 34 30 42-20 38 28 44-14 60h-20l10-58-28-44 20-38-30-42 24-36-16-38z"/><path stroke="#c8622a" stroke-width="8" stroke-linecap="round" d="M770 112h92M778 190h96"/><path stroke="#f0a15a" stroke-width="2" stroke-dasharray="4 6" d="M770 109h92M778 187h96"/>' +
      '<path fill="#fffaf0" stroke="#8b6f47" stroke-width="2" d="M782 140l74 6-2 18-74-6z"/><path stroke="#b23a2c" stroke-width="2.4" d="M820 142l-4 9 5 4-3 7"/><path fill="#fff" opacity=".2" d="M738 128a84 84 0 0 1 66-68l10 12a78 78 0 0 0-62 60z"/></g>';
    s += '<circle cx="820" cy="142" r="104" fill="none" stroke="' + T + '" stroke-width="17"/><circle cx="820" cy="142" r="104" fill="none" stroke="url(#' + k + 'aro)" stroke-width="12"/><circle cx="820" cy="142" r="98" fill="none" stroke="#fff3c4" stroke-opacity=".5" stroke-width="1.6"/>';
    return s + poeira(r, 12, "#ffeab0") + "</svg>";
  }

  // ---------- Torre das Eras: da pedra ao aço, da manhã à noite ----------
  function eras() {
    var k = window.cenasReino.novoId(), r = P.sorteio(99), i;
    var s = abre("torre") +
      deg(k + "ceu", [[0, "#f6cf8a"], [0.28, "#e78e63"], [0.55, "#96507a"], [0.78, "#43316f"], [1, "#17193f"]], HORIZ) +
      deg(k + "veu", [[0, "#1a1440", 0.55], [0.6, "#1a1440", 0], [1, "#fff0c8", 0.35]]) +
      halo(k + "sol", [[0, "#fffbe2"], [0.2, "#fff0b8", 0.8], [1, "#ffdf9c", 0]]) +
      deg(k + "frente", [[0, "#6b3a55"], [0.45, "#3a2450"], [1, "#10102b"]], HORIZ) +
      deg(k + "meio", [[0, "#c97f63"], [0.5, "#6d4272"], [1, "#2b2a5c"]], HORIZ) +
      deg(k + "bruma", [[0, "#ffe9c0", 0], [1, "#ffe9c0", 0.4]]) + "</defs>";
    s += '<rect width="1200" height="300" fill="url(#' + k + 'ceu)"/><rect width="1200" height="300" fill="url(#' + k + 'veu)"/>';
    s += '<circle cx="120" cy="150" r="210" fill="url(#' + k + 'sol)"/><circle cx="120" cy="150" r="32" fill="#fffbe9"/>';
    var e = ""; for (i = 0; i < 70; i++) { var x = 520 + r() * 680; e += '<circle cx="' + n(x) + '" cy="' + n(r() * 190) + '" r="' + n(0.6 + r() * 1.3) + '" opacity="' + n((x - 480) / 760) + '"/>'; }
    s += '<g class="cn-estrelas" fill="#fff6dc">' + e + '</g><circle cx="1096" cy="66" r="30" fill="#fdf3d0"/><circle cx="1084" cy="60" r="27" fill="#262550"/>';
    s += P.nuvem(240, 90, 340, "#f8c58c", 0.55) + P.nuvem(560, 70, 300, "#b06a86", 0.5) + P.nuvem(820, 120, 340, "#5c4685", 0.7);
    s += P.serra(r, 1200, 216, 80, 120, 260, "url(#" + k + "meio)", "rgba(255,220,170,.16)") + '<rect y="180" width="1200" height="70" fill="url(#' + k + 'bruma)"/>';
    var M = 'fill="url(#' + k + 'frente)"', L = "#ffd98f";
    s += '<g stroke="#1b1033" stroke-width="1.2" stroke-linejoin="round">';
    // pedra: pirâmide de degraus e menires
    s += '<path fill="#7d4659" d="M34 262l108-122 108 122z"/><path fill="#b8705c" d="M142 140L34 262h62z"/><path fill="none" stroke-opacity=".5" d="M60 233h165M85 205h114M110 177h64"/>';
    // Roma: arcos em dois andares
    s += P.viaduto(262, 42, 6, 188, 264, "#6d3f5c", "#e0966c", "#1b1033", 6) + P.viaduto(276, 28, 7, 146, 184, "#6d3f5c", "#e0966c", "#1b1033", 7);
    // Idade Média e Renascença: nave com torre e cúpula com lanterna
    s += '<path fill="#5a3560" d="M506 264v-68h92v68z"/><path fill="#6f3a55" d="M498 198l54-30 54 30z"/><path fill="#5a3560" d="M478 264V150h34v114z"/><path fill="#8b3a4b" d="M472 152l23-52 23 52z"/><circle cx="552" cy="216" r="11" fill="' + L + '"/><path d="M552 205v22M541 216h22" stroke-width="1.6"/>';
    s += '<path fill="#4c2f5f" d="M606 264v-50h112v50z"/><path fill="#a5474a" d="M612 214q2-74 50-92 48 18 50 92z"/><path fill="none" stroke="#f1c9a2" stroke-opacity=".6" stroke-width="2" d="M662 122v92M640 134q-14 32-14 80M684 134q14 32 14 80"/><path fill="#e9c79b" d="M653 124v-16h18v16zM653 108l9-14 9 14z"/>';
    // ferro: torre treliçada (genérica) e ponte rebitada
    s += '<g fill="none" stroke="#2a1f4a" stroke-width="5"><path d="M762 264L796 92M846 264L812 92"/><path stroke-width="2.6" d="M770 226h70M778 186h54M786 146h36M793 110h22M770 226l62-40-46-40 29-36M840 226l-62-40 44-40-29-36M762 264l78-38M846 264l-76-38"/></g><path fill="#2a1f4a" d="M790 92h28v-7h-28zM802 85h4V62h-4z"/>';
    // aço e concreto: torre alta de vidro e ponte estaiada
    s += '<path fill="#22204d" d="M884 264V104l34-16v176zM918 264V88l22 22v154z"/><g fill="' + L + '" stroke="none">';
    for (i = 0; i < 42; i++) if (r() > 0.42) s += '<rect x="' + (890 + (i % 6) * 8) + '" y="' + (122 + Math.floor(i / 6) * 18) + '" width="4" height="8" opacity="' + n(0.5 + r() * 0.5) + '"/>';
    s += '</g><path fill="none" stroke="#e8d8ff" stroke-opacity=".6" stroke-width="1.6" d="';
    for (i = 1; i < 8; i++) s += "M1066 " + (96 + i * 5) + "L" + (1066 - i * 17) + " 226M1066 " + (96 + i * 5) + "L" + (1066 + i * 17) + " 226";
    s += '"/><path fill="#1c1a42" d="M1058 264l5-176h6l5 176zM940 224h262v9H940z"/></g>';
    s += '<path ' + M + ' d="' + P.colina(r, 1200, 270, 16, 302) + '"/>' + P.mata(r, 960, 1210, 296, 44, "#0d0d26", 26) + P.mata(r, 380, 520, 300, 30, "#2c1b3c", 20);
    return s + poeira(r, 14, "#ffeab0") + "</svg>";
  }

  // ---------- O salão da balança (Julgamentos) ----------
  function salao(fogo) {
    var k = window.cenasReino.novoId(), r = P.sorteio(fogo ? 23 : 17), i, T = "#1a0a0c";
    var s = abre(fogo ? "supremo" : "julgamento") +
      deg(k + "fundo", fogo ? [[0, "#2a0808"], [0.5, "#7a1d12"], [1, "#e0702a"]] : [[0, "#241016"], [0.55, "#5a2428"], [1, "#9c5a3c"]]) +
      halo(k + "luz", fogo ? [[0, "#fff1b0", 0.95], [0.3, "#ffb347", 0.65], [1, "#ff6a1f", 0]] : [[0, "#fff4cf", 0.9], [0.3, "#ffd98f", 0.5], [1, "#ffb35c", 0]]) +
      deg(k + "col", fogo ? [[0, "#33100e"], [0.6, "#8a3420"], [1, "#e98a43"]] : [[0, "#3a1c20"], [0.6, "#8d5a48"], [1, "#dba46e"]], HORIZ) +
      deg(k + "ouro", [[0, "#fff0b4"], [0.5, "#d79f35"], [1, "#7b4a10"]]) + deg(k + "pano", [[0, "#a3242b"], [1, "#5b0f18"]]) +
      deg(k + "chao", [[0, "#6b3428"], [1, "#1c0b0d"]]) + deg(k + "raio", [[0, "#ffe9b0", 0.42], [1, "#ffe9b0", 0]]) + "</defs>";
    s += '<rect width="1200" height="300" fill="url(#' + k + 'fundo)"/>';
    // arcadas ao fundo
    for (i = 0; i < 7; i++) { var ax = 60 + i * 180; s += '<path fill="' + T + '" opacity=".42" d="M' + ax + " 252V120a54 60 0 0 1 108 0V252z" + '"/>'; }
    s += '<circle cx="600" cy="120" r="280" fill="url(#' + k + 'luz)"/>';
    // vitral redondo
    var v = ""; for (i = 0; i < 12; i++) { var a = Math.PI * i / 6; v += "M600 112L" + n(600 + Math.cos(a) * 86) + " " + n(112 + Math.sin(a) * 86); }
    s += '<circle cx="600" cy="112" r="92" fill="' + T + '"/>';
    for (i = 0; i < 12; i++) { var a1 = Math.PI * (i + 0.08) / 6, a2 = Math.PI * (i + 0.92) / 6, cor = (fogo ? ["#ffb03a", "#e8481f", "#ffd76b"] : ["#f2c14e", "#c23b34", "#5a7fb8", "#5f9a76"])[i % (fogo ? 3 : 4)];
      s += '<path fill="' + cor + '" d="M' + n(600 + Math.cos(a1) * 44) + " " + n(112 + Math.sin(a1) * 44) + "L" + n(600 + Math.cos(a1) * 84) + " " + n(112 + Math.sin(a1) * 84) + "A84 84 0 0 1 " + n(600 + Math.cos(a2) * 84) + " " + n(112 + Math.sin(a2) * 84) + "L" + n(600 + Math.cos(a2) * 44) + " " + n(112 + Math.sin(a2) * 44) + 'z"/>'; }
    s += '<circle cx="600" cy="112" r="40" fill="#fff0bd"/><path fill="url(#' + k + 'raio)" d="M516 120L300 300H900L684 120z"/>';
    // colunas e estandartes
    [70, 250, 430, 770, 950, 1130].forEach(function (x, q) {
      s += '<path fill="url(#' + k + 'col)" stroke="' + T + '" stroke-width="1.6" d="M' + (x - 24) + " 262V50h48V262zM" + (x - 34) + " 50l-8-20h84l-8 20zM" + (x - 34) + ' 278v-18h68v18z"/><path stroke="' + T + '" stroke-opacity=".35" stroke-width="2" d="M' + (x - 11) + " 56V256M" + (x + 3) + " 56V256M" + (x + 15) + ' 56V256"/>';
      if (q !== 2 && q !== 3) { var bx = x + (q < 3 ? 90 : -90); s += '<g class="cn-pano"><path fill="url(#' + k + 'pano)" stroke="' + T + '" stroke-width="1.5" d="M' + (bx - 32) + " 30h64v128l-32 24-32-24z" + '"/><path fill="none" stroke="#e8b64e" stroke-width="2.4" d="M' + (bx - 26) + " 32v123l26 19 26-19V32" + '"/><path fill="none" stroke="#e8b64e" stroke-width="3" d="M' + (bx - 14) + " 112L" + bx + " 78l14 34M" + (bx - 9) + " 101h18" + '"/></g>'; }
    });
    s += '<path fill="url(#' + k + 'chao)" d="M0 262H1200V300H0z"/><path stroke="#ffcf8a" stroke-opacity=".35" stroke-width="2" d="M0 263H1200"/><path fill="#4a211c" stroke="' + T + '" stroke-width="1.6" d="M452 300l14-20h268l14 20zM484 280l10-17h212l10 17z"/>';
    if (fogo) { // chamas
      [[180, 1], [340, 0.8], [860, 0.8], [1040, 1]].forEach(function (f) { s += '<g transform="translate(' + f[0] + " 286) scale(" + f[1] + ')"><g class="cn-chama"><path fill="#e8481f" d="M-30 0q-22-34 4-62 4 18 14 20-4-34 20-56 0 32 20 48 8-8 8-18 22 34 0 68z"/><path fill="#ffb03a" d="M-18 0q-12-22 6-40 4 12 8 12 0-20 12-32 2 22 12 32 10 14-2 28z"/><path fill="#fff0b0" d="M-8 0q-6-12 6-24 12 10 8 24z"/></g></g>'; });
    }
    // a balança
    s += '<g stroke="' + T + '" stroke-width="1.8"><path fill="url(#' + k + 'ouro)" d="M594 62h12l5 178h-22zM556 262q6-20 32-24h24q26 4 32 24zM600 40l9 13-9 13-9-13z"/><g class="cn-balanca"><path fill="url(#' + k + 'ouro)" d="M484 88q58-26 116-16 58-10 116 16l-2 9q-56-20-114-11-58-9-114 11z"/>' +
      '<path fill="none" stroke="#f3cd74" stroke-width="2" d="M486 94l-34 84M486 94l34 84M714 94l-34 84M714 94l34 84"/><path fill="url(#' + k + 'ouro)" d="M444 176h84q-8 30-42 30t-42-30zM672 176h84q-8 30-42 30t-42-30z"/><path fill="#d8c09a" d="M462 176v-20h22v20zM486 176v-20h24v20zM474 156v-18h24v18z"/><path fill="#8fa6b5" d="M690 176l10-26h28l10 26z"/><path fill="none" stroke="#8fa6b5" stroke-width="3" d="M706 150a8 9 0 0 1 16 0"/></g></g>';
    return s + poeira(r, fogo ? 26 : 14, fogo ? "#ffc35a" : "#ffeab0") + "</svg>";
  }

  // ---------- Sprint Rúnico ----------
  function sprint() {
    var k = window.cenasReino.novoId(), r = P.sorteio(57), i, T = "#140a26";
    var s = abre("sprint") + deg(k + "ceu", [[0, "#170f33"], [0.5, "#43246c"], [1, "#a1487a"]]) + halo(k + "luz", [[0, "#ffe9b0", 0.85], [0.4, "#ffb35c", 0.35], [1, "#ffb35c", 0]]) +
      deg(k + "ouro", [[0, "#7b4a10"], [0.4, "#ffe7a0"], [1, "#a86c1a"]], HORIZ) + deg(k + "vidro", [[0, "#cfe6ff", 0.35], [0.5, "#ffffff", 0.08], [1, "#cfe6ff", 0.4]], HORIZ) + deg(k + "areia", [[0, "#fff0b4"], [1, "#e39a2e"]]) + "</defs>";
    s += '<rect width="1200" height="300" fill="url(#' + k + 'ceu)"/>' + estrelas(r, 60, 260, "#f6e8ff") + '<circle cx="600" cy="150" r="330" fill="url(#' + k + 'luz)"/>';
    var v = ""; for (i = 0; i < 46; i++) { var x = r() * 460, y = 20 + r() * 260, w = 40 + r() * 130; if (i % 2) x = 1200 - x - w; v += "M" + n(x) + " " + n(y) + "h" + n(w); }
    s += '<path class="cn-vento" stroke="#ffd98f" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round" d="' + v + '"/>';
    // pedras de runa em voo
    var glifo = ["M-7 12V-12L8-3-7 4", "M-8-12L8 12M8-12L-8 12", "M0 13V-12M-9-3L0-12 9-3", "M-8 12V-12M8 12V-12M-8-4L8 4", "M-7-12V12M-7-8L8-1-7 6", "M0-13L10 0 0 13-10 0z"];
    [[150, 92, -14, 1], [262, 196, 9, 0.86], [386, 100, -6, 1.12], [330, 268, 14, 0.7], [812, 92, 8, 1.12], [930, 200, -10, 0.9], [1052, 104, 12, 1], [1120, 236, -8, 0.76], [90, 236, 6, 0.74]].forEach(function (p, q) {
      s += '<g transform="translate(' + p[0] + " " + p[1] + ") rotate(" + p[2] + ") scale(" + p[3] + ')"><g class="cn-pedra-voo cn-faisca-' + (q % 5) + '"><path fill="#6d5a86" stroke="' + T + '" stroke-width="2" d="M-22-26q22-10 44 2 8 26-2 50-20 12-40 2-10-28-2-54z"/><path fill="#a591b8" opacity=".5" d="M-22-26q22-10 44 2l-4 5q-18-9-34-1-7 24 0 46l-4 2q-10-28-2-54z"/><path fill="none" stroke="#ffe08a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="' + glifo[q % 6] + '"/></g></g>';
    });
    // ampulheta
    s += '<g stroke="' + T + '" stroke-width="2"><path fill="url(#' + k + 'vidro)" stroke="#e9dcff" stroke-opacity=".8" d="M546 46h108q2 66-44 104 46 38 44 104H546q-2-66 44-104-46-38-44-104z"/><path fill="url(#' + k + 'areia)" stroke="none" d="M560 92h80q-8 30-38 54h-4q-30-24-38-54zM552 250q4-34 48-52 44 18 48 52z"/><path stroke="#ffe7a0" stroke-width="3" d="M600 146v58"/><path fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" d="M560 58q2 40 24 66"/>' +
      '<path fill="url(#' + k + 'ouro)" d="M528 28h144v18H528zM528 254h144v18H528zM536 46h9v208h-9zM655 46h9v208h-9z"/></g>';
    return s + poeira(r, 18, "#ffe7a6") + "</svg>";
  }

  // ---------- Torre do Desafio Infinito ----------
  function infinita() {
    var k = window.cenasReino.novoId(), r = P.sorteio(71), i, T = "#0b1026";
    var c = { p: k + "pedra", t: k + "teto", luz: "#ffd982", traco: T };
    var s = abre("infinita") + deg(k + "ceu", [[0, "#0d1233"], [0.55, "#2b3f7c"], [1, "#8f7fb0"]]) + halo(k + "lua", [[0, "#fdf6d8", 0.75], [0.4, "#c9d3ff", 0.25], [1, "#c9d3ff", 0]]) +
      deg(k + "pedra", [[0, "#2a2c55"], [0.55, "#5f6796"], [1, "#c9c3dc"]], HORIZ) + deg(k + "teto", [[0, "#471f3d"], [1, "#b5475a"]], HORIZ) + "</defs>";
    s += '<rect width="1200" height="300" fill="url(#' + k + 'ceu)"/>' + estrelas(r, 90, 240, "#fff6dc") + '<circle cx="800" cy="104" r="240" fill="url(#' + k + 'lua)"/><circle cx="800" cy="104" r="62" fill="#fdf3d0"/><g fill="#e6d6a8" opacity=".6"><circle cx="782" cy="88" r="11"/><circle cx="822" cy="120" r="15"/><circle cx="796" cy="134" r="7"/></g>';
    s += P.serra(r, 1200, 268, 110, 150, 302, "#33407a", "rgba(220,220,255,.16)", "#dfe3ff");
    s += P.nuvem(700, 178, 460, "#8c9ad0", 0.75) + P.nuvem(80, 170, 420, "#6b7cbb", 0.75);
    // a torre sobe e some para fora do quadro, com a escada em volta
    s += '<path fill="url(#' + k + 'pedra)" stroke="' + T + '" stroke-width="2" d="M524 310L540-10H660L676 310z"/>';
    var f = ""; for (i = 0; i < 44; i++) f += "M" + n(544 + r() * 100) + " " + (6 + Math.floor(r() * 22) * 14) + "h" + n(9 + r() * 10); s += '<path stroke="' + T + '" stroke-opacity=".35" stroke-width="1.6" d="' + f + '"/>';
    [[286, 220], [196, 130], [106, 40]].forEach(function (d) {
      s += '<path fill="#8b8ab5" stroke="' + T + '" stroke-width="1.8" d="M508 ' + d[0] + "L692 " + d[1] + "v14L508 " + (d[0] + 15) + 'z"/>'; var q = ""; for (i = 0; i < 12; i++) q += "M" + (512 + i * 15.4) + " " + n(d[0] - i * 7.5) + "v-13"; s += '<path stroke="' + T + '" stroke-width="2.4" d="' + q + '"/><path stroke="#d9d3ea" stroke-width="2" d="M508 ' + (d[0] - 13) + "L692 " + (d[1] - 13) + '"/>';
    });
    [[628, 262], [574, 214], [632, 172], [570, 122], [630, 82], [572, 30]].forEach(function (p) { s += P.janela(p[0], p[1], 16, 34, "#ffd982"); });
    s += P.torre(300, 64, 176, 310, 70, c, "#e0b23c") + P.torre(214, 44, 212, 310, 50, c) + P.torre(936, 60, 190, 310, 62, c, "#c23b34") + P.torre(1020, 42, 224, 310, 0, c);
    s += '<g class="cn-nuvens">' + P.nuvem(380, 296, 460, "#c7c9ea", 0.95) + P.nuvem(-40, 306, 420, "#a9aedd", 0.95) + P.nuvem(800, 306, 460, "#b4b7e2", 0.95) + "</g>";
    return s + poeira(r, 12, "#ffeab0") + "</svg>";
  }

  // ---------- A prancheta (Mesa de Projeto) ----------
  function obra() {
    var k = window.cenasReino.novoId(), r = P.sorteio(31), i, T = "#1c0f08";
    var s = abre("obra").replace("slice", "meet") + deg(k + "mesa", [[0, "#5a341b"], [1, "#2a150a"]]) + deg(k + "azul", [[0, "#2f5f8f"], [1, "#1b3a63"]], 'x1="0" y1="0" x2="1" y2="1"') + halo(k + "luz", [[0, "#ffe3a0", 0.6], [1, "#ffe3a0", 0]]) +
      deg(k + "ouro", [[0, "#fff0b4"], [0.5, "#c9912e"], [1, "#6e430f"]], 'x1="0" y1="0" x2="1" y2="1"') + deg(k + "papel", [[0, "#f8ecca"], [1, "#d9bd86"]]) + "</defs>";
    s += '<rect x="-900" y="-200" width="3000" height="700" fill="url(#' + k + 'mesa)"/>'; var v = ""; for (i = 0; i < 90; i++) v += "M" + n(r() * 2800 - 900) + " " + n(r() * 500 - 100) + "q" + n(60 + r() * 60) + " " + n(r() * 8 - 4) + " " + n(140 + r() * 160) + " 0"; s += '<path fill="none" stroke="#1c0d05" stroke-opacity=".35" stroke-width="2" d="' + v + "M-900 96H2100M-900 204H2100M-900 312H2100M-900-12H2100" + '"/>';
    // planta azul
    s += '<g transform="rotate(-3 600 150)"><path fill="#000" opacity=".35" d="M258 30h700v250H258z"/><path fill="url(#' + k + 'azul)" d="M250 18h700v252H250z"/>'; var g = ""; for (i = 1; i < 28; i++) g += "M" + (250 + i * 25) + " 18v252"; for (i = 1; i < 10; i++) g += "M250 " + (18 + i * 25) + "h700"; s += '<path stroke="#bcd9f5" stroke-opacity=".16" d="' + g + '"/>';
    s += '<g fill="none" stroke="#e6f3ff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M330 214h540M352 214l64-84h368l64 84M416 130l58 84 63-84 63 84 63-84 63 84 58-84M352 214l-14 24h28zM848 214l-14 24h28z"/><path stroke-width="1.5" stroke-dasharray="7 6" d="M352 244v14M848 244v14M352 254h496"/><path stroke-width="1.5" d="M360 249l-8 5 8 5M840 249l8 5-8 5"/><path stroke="#ffd98f" stroke-width="3" d="M600 62v54M592 104l8 13 8-13M474 72v46M467 107l7 12 7-12M726 72v46M719 107l7 12 7-12"/></g></g>';
    // esquadro, compasso, lápis e vela
    s += '<path fill="url(#' + k + 'ouro)" fill-opacity=".9" stroke="' + T + '" stroke-width="2" fill-rule="evenodd" d="M60 268L248 268 60 90zM88 242h94l-94-90z"/><path stroke="' + T + '" stroke-width="1.6" d="M84 268v-9M104 268v-9M124 268v-9M144 268v-9M164 268v-9M184 268v-9M204 268v-9"/>';
    s += '<g transform="translate(1010 40) rotate(14)"><path fill="none" stroke="#000" stroke-opacity=".35" stroke-width="10" d="M6 14L-42 218M6 14l64 204"/><path fill="none" stroke="url(#' + k + 'ouro)" stroke-width="10" stroke-linecap="round" d="M0 6L-48 196M0 6l64 190"/><path stroke="#cfd6dc" stroke-width="5" d="M-48 196l-6 24M64 196l8 24"/><path fill="none" stroke="url(#' + k + 'ouro)" stroke-width="5" d="M-26 108q40-22 62 0"/><circle cy="2" r="15" fill="url(#' + k + 'ouro)" stroke="' + T + '" stroke-width="2"/><path fill="url(#' + k + 'ouro)" d="M-4-34h8v24h-8z"/></g>';
    s += '<g transform="translate(872 270) rotate(-24)"><path fill="#b5372c" d="M0-7h170v14H0z"/><path fill="#e06a4e" d="M0-7h170v5H0z"/><path fill="#ecd3a0" d="M0-7l-30 7 30 7z"/><path fill="#222" d="M-20-2.400l-10 2.400 10 2.400z"/><path fill="#d8b04e" d="M170-7h12v14h-12z"/></g>';
    // nas pontas da mesa (só aparecem em faixa larga): rolos de planta e tinteiro; caderno, engrenagem e moedas
    s += '<g stroke="' + T + '" stroke-width="2"><g transform="translate(-140 96) rotate(-14) scale(.9)"><path fill="url(#' + k + 'papel)" d="M-120-17h240v34h-240z"/><ellipse cx="120" rx="9" ry="17" fill="#c9a768"/><ellipse cx="120" rx="4" ry="8" fill="#6e4a22"/><path fill="#8b1a1a" d="M-14-18h22v36h-22z"/></g>' +
      '<g transform="translate(-134 158) rotate(9) scale(.9)"><path fill="url(#' + k + 'azul)" d="M-120-17h240v34h-240z"/><ellipse cx="120" rx="9" ry="17" fill="#6f9cc9"/><ellipse cx="120" rx="4" ry="8" fill="#14294a"/><path fill="#d4af37" d="M-10-18h16v36h-16z"/></g>' +
      '<g transform="translate(-206 236) scale(.9)"><circle r="38" fill="#2a3340"/><circle r="26" fill="#0f141c"/><path fill="#f4ead0" d="M4 2C40-20 96-26 150-14 104 2 50 12 4 2z"/><path fill="none" d="M4 2q70-18 130-14"/></g>' +
      '<g transform="translate(1312 112) rotate(8) scale(.82)"><path fill="#6b2a1c" d="M-112-84h224v170h-224z"/><path fill="url(#' + k + 'papel)" d="M-104-78h102v156h-102zM2-78h102v156H2z"/><path fill="none" stroke="#8a6a3c" stroke-width="2.4" d="M-90-54h74M-90-34h74M-90-14h50M18-54h72M18 44h72M18 60h46"/><path fill="none" stroke="#7a1f1f" stroke-width="3" d="M20 24q34-62 68 0zM54-7v31"/></g>' +
      '<g transform="translate(1426 226) scale(.86)"><path fill="url(#' + k + 'ouro)" d="M-9-50H9l3 12 14 6 11-7 13 13-7 11 6 14 12 3V9l-12 3-6 14 7 11-13 13-11-7-14 6-3 12H-9l-3-12-14-6-11 7-13-13 7-11-6-14-12-3V-9l12-3 6-14-7-11 13-13 11 7 14-6z"/><circle r="17" fill="#3a2010"/></g></g>';
    [[-60, 250], [-24, 262], [1310, 264], [1346, 254]].forEach(function (m) { s += '<circle cx="' + m[0] + '" cy="' + m[1] + '" r="17" fill="url(#' + k + 'ouro)" stroke="' + T + '" stroke-width="2"/><circle cx="' + m[0] + '" cy="' + m[1] + '" r="10" fill="none" stroke="#7b4a10" stroke-width="2"/>'; });
    s += '<circle cx="120" cy="40" r="240" fill="url(#' + k + 'luz)"/>';
    return s + poeira(r, 8, "#ffeab0") + "</svg>";
  }

  // ---------- O salão dos selos (galeria) ----------
  function tesouro() {
    var k = window.cenasReino.novoId(), r = P.sorteio(83), i, T = "#170c06";
    var s = abre("tesouro") + deg(k + "f", [[0, "#1c0f0a"], [0.6, "#4a2614"], [1, "#8a4c22"]]) + halo(k + "luz", [[0, "#fff2c2", 0.9], [0.3, "#ffcf77", 0.5], [1, "#ffb35c", 0]]) +
      deg(k + "ouro", [[0, "#fff3c0"], [0.45, "#e0a93c"], [1, "#7b4a10"]], 'x1="0" y1="0" x2="1" y2="1"') + deg(k + "mad", [[0, "#9a5a2c"], [1, "#4a240f"]]) + deg(k + "pano", [[0, "#8b1a2a"], [1, "#4b0c18"]]) + "</defs>";
    s += '<rect width="1200" height="300" fill="url(#' + k + 'f)"/>';
    for (i = 0; i < 6; i++) { var x = 40 + i * 200; s += '<path fill="' + T + '" opacity=".5" d="M' + x + " 270V110a60 62 0 0 1 120 0V270z" + '"/><path fill="none" stroke="#e8b64e" stroke-opacity=".35" stroke-width="3" d="M' + x + " 270V110a60 62 0 0 1 120 0V270" + '"/>'; }
    s += '<circle cx="600" cy="150" r="330" fill="url(#' + k + 'luz)"/>';
    // selos pendurados
    [[100, 96, "#5b6ab8"], [300, 70, "#e36a3c"], [900, 70, "#c23b34"], [1100, 96, "#8f4fb0"], [200, 40, "#d3a02f"], [1000, 40, "#3fb4c4"]].forEach(function (p) {
      s += '<g transform="translate(' + p[0] + " " + p[1] + ')" stroke="' + T + '" stroke-width="1.8"><path fill="' + p[2] + '" d="M-13-120h26V22L0 8-13 22z"/><circle cy="50" r="33" fill="url(#' + k + 'ouro)"/><circle cy="50" r="24" fill="' + p[2] + '" stroke="#fff0b4" stroke-width="2"/><path fill="#ffe9a8" stroke="none" d="M0 33l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/></g>';
    });
    // baú aberto
    s += '<path fill="' + T + '" opacity=".5" d="M420 284q180-22 360 0v16H420z"/><g stroke="' + T + '" stroke-width="2.4"><path fill="#2b1208" d="M476 172q8-64 124-64t124 64z"/><path fill="url(#' + k + 'mad)" d="M468 172q4-82 132-82t132 82h-14q-8-60-118-60t-118 60z"/><path fill="url(#' + k + 'ouro)" d="M486 178q18-34 42-20 14-30 40-14 24-26 48-2 26-18 42 8 30-10 56 28z"/>';
    for (i = 0; i < 16; i++) s += '<ellipse cx="' + n(500 + r() * 200) + '" cy="' + n(158 + r() * 16) + '" rx="13" ry="7" fill="url(#' + k + 'ouro)" stroke-width="1.4"/>';
    s += '<path fill="url(#' + k + 'mad)" d="M464 176h272l-12 106H476z"/><path fill="url(#' + k + 'ouro)" d="M464 172h272v13H464zM500 185h18l3 97h-17zM700 185h-18l-3 97h17zM582 172h36v44q-18 14-36 0z"/><path fill="' + T + '" d="M596 190a5 5 0 1 1 8 0l3 14h-14z"/></g>';
    s += '<path fill="#e3a23a" d="M0 282q300-14 600 0t600 0v20H0z" opacity=".25"/>';
    return s + poeira(r, 26, "#ffeab0") + "</svg>";
  }

  var FAIXAS = { guilda: guilda, torre: eras, julgamento: function () { return salao(false); }, supremo: function () { return salao(true); }, sprint: sprint, infinita: infinita, obra: obra, tesouro: tesouro };
  window.cenasReino.faixa = function (nome) { return FAIXAS[nome] ? FAIXAS[nome]() : ""; };
})();
