/* =====================================================================
 * cenas-fotos.js — a ABERTURA, as FAIXAS DOS REINOS e as FAIXAS DAS JANELAS em
 * "quase foto".
 *
 * O castelo, os oito reinos e as 16 janelas foram montados em 3D e fotografados;
 * as imagens ficam em imagens/abertura/, imagens/reinos/ e imagens/janelas/. Este
 * arquivo troca os desenhos por elas e põe por cima só a vida: pássaros, chamas,
 * brilho e faíscas.
 *
 * As medidas são as mesmas dos desenhos (abertura 1600 x 900; reino 1500 x 200;
 * janela 1200 x 300), então nada muda de lugar. Se uma imagem não carregar, volta o desenho.
 *
 * Par do estilos/pintura-11-fotos.css. Para tirar: apague a linha deste
 * arquivo no index.html, e os desenhos do cenas.js e do cenas-reinos.js voltam (e os das janelas também).
 * ===================================================================== */
(function () {
  "use strict";
  var C = window.cenasReino;
  if (!C || !C.pecas || !C.reino) return;
  var V = "?fr=50", n = C.pecas.n, desenho = { abertura: C.abertura, reino: C.reino, faixa: C.faixa };

  // ---------- A abertura: deitada (computador e tablet) e em pé (celular) ----------
  // mini = a própria foto em miniatura, que segura a tela enquanto a grande chega
  var FOTO = {
    larga: { w: 1600, h: 900, topo: 345, sol: "73.1% 60.5%", agua: [1180, 724, 860, 150], aves: [1010, 330, 1], luz: [420, 740, 1100, 340],
      brilhos: [[800, 662, 34], [623, 628, 16], [775, 498, 15], [822, 498, 15], [733, 524, 13], [928, 628, 16], [698, 606, 14], [875, 548, 13]],
      mini: "data:image/webp;base64,UklGRrgAAABXRUJQVlA4IKwAAADwBACdASocABAAPrVInkmnJCKhMAgA4BaJbACdMoRwIszA26+rdsaFDnHn+Va/SBAA/uzCalLeksGDqM5oFJN/lhYEtiP3V/Disn9/XiaTCQqT1qTYbFCtW3RuPY7LrQ71vZcUvhGXqbULrLYEvUtjz89qDRU22th8ifBrXDjlHwcV6e7H86laHScjNFGQXFwvdHtRgrrZ2ENcqCVAkeyFtzeV3oQj8yCaywAA" },
    alta: { w: 1100, h: 1950, topo: 595, sol: "100% 50%", agua: [1010, 1470, 1740, 190], aves: [700, 700, 1.25], luz: [60, 1040, 980, 500],
      brilhos: [[549, 1210, 52], [252, 1086, 24], [508, 898, 22], [591, 898, 22], [420, 946, 20], [834, 1114, 24], [364, 1103, 20], [690, 990, 20]],
      mini: "data:image/webp;base64,UklGRkIBAABXRUJQVlA4IDYBAAAwBwCdASocADIAPrVGoUqnI6MhsBQMAOAWiUAWdnQwV/3wleOaTyPV6ZgmePYTjz3Pcfx/56L+QcBYyqs/HerxycAA/vWX/6/tQdGOP4uC3mQoOOZ0ZQIVfqQvVmy/1P4ZSbzhn/1TRbuOzYERmcpK2NSfdrxRbRe0lI1pE5bopHVJ8VdpP0OEU2LilqBsqzaT8/Bcbj2aTsWP+aTAIfEPMb992PZvQ6G4yOONkNh1WkVxqIRyTFIO3fiHL1VgNl0xdT0MmPTzN1JUDV2tvSwJHfXpEjarJyVtwhoH0z5SLh8uB/A+wWBnAKyxmvt00sPcqjDPsReko78LLgkrzX53RYpiqxXu5HwgU1O8lhidXMWF2rwis9XC3jTHlp3BamuxOygYJibzgnmWXSVnmfC4atiLWAAA" }
  };
  function svg(classe, vb, dentro) {
    return '<svg class="' + classe + '" viewBox="' + vb + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' + dentro + "</svg>";
  }
  function halo(id, cor) {
    return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + cor + '" stop-opacity=".9"/><stop offset=".35" stop-color="' + cor + '" stop-opacity=".35"/><stop offset="1" stop-color="' + cor + '" stop-opacity="0"/></radialGradient>';
  }
  function faiscas(r, qtd, x, w, y, h, t) {
    var f = "";
    for (var i = 0; i < qtd; i++) f += '<circle class="cn-faisca cn-faisca-' + (i % 5) + '" cx="' + n(x + r() * w) + '" cy="' + n(y + r() * h) + '" r="' + n(t * (0.6 + r())) + '"/>';
    return f;
  }

  // ---------- Chegou: aparece com suavidade. Falhou: volta o desenho ----------
  // (quem pediu a cena já a pôs na página quando a imagem termina de chegar)
  function espera(id, fotos, volta) {
    var faltam = fotos.length, falhou = false;
    function fim() { var d = document.querySelector('[data-cf="' + id + '"]'); if (!d) return; if (falhou) d.outerHTML = volta(); else d.classList.add("cf-pronta"); }
    fotos.forEach(function (endereco) {
      var i = new Image();
      i.onload = function () { if (!--faltam) fim(); };
      i.onerror = function () { if (!falhou) { falhou = true; fim(); } };
      i.src = endereco;
    });
  }

  // onde = "capa": o alto da página no celular, que mostra só o miolo da foto em pé
  C.abertura = function (onde) {
    var capa = onde === "capa", L = window.innerWidth, A = window.innerHeight, nome = capa || L / A < 0.65 ? "alta" : "larga";
    var f = FOTO[nome], k = C.novoId(), r = C.pecas.sorteio(77), i;
    // quanto da foto aparece nesta janela, e onde ela começa: a bandeira do castelo (f.topo) fica sempre abaixo do título
    var alt = Math.min(f.h, f.w * A / L), cima = Math.min(f.h - alt, Math.round(f.topo - alt * (nome === "larga" ? 0.375 : A < 720 ? 0.4 : 0.345)));
    var vb = capa ? "0 275 1100 1060" : "0 " + cima + " " + f.w + " " + n(alt);
    function end(q) { return "imagens/abertura/" + q + "-" + nome + ".webp" + V; }
    function foto(q, y) { return '<image href="' + end(q) + '" y="' + y + '" width="' + f.w + '" height="' + f.h + '" preserveAspectRatio="none"/>'; }
    espera(k, [end("ceu"), end("cena")], function () { return desenho.abertura(); });
    var vida = "<defs>" + halo(k + "h", "#ffcf7a") + "</defs>";
    f.brilhos.forEach(function (b, q) { vida += '<circle class="cf-janela cf-janela-' + (q % 3) + '" cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="url(#' + k + 'h)"/>'; });
    var br = "", a = f.agua;
    for (i = 0; i < 70; i++) { var p = i / 70; br += "M" + n(a[0] + (r() - 0.5) * a[3]) + " " + n(a[1] + (a[2] - a[1]) * p) + "h" + n(3 + r() * 15 * (0.4 + p)); }
    vida += '<path class="cn-brilho" fill="none" stroke="#ffe9c4" stroke-width="1.1" stroke-opacity=".7" stroke-linecap="round" d="' + br + '"/>';
    vida += '<g transform="translate(' + f.aves[0] + " " + f.aves[1] + ") scale(" + f.aves[2] + ')"><g class="cn-aves" fill="none" stroke="#2c1636" stroke-width="2.2" stroke-linecap="round"><path d="M0 26q8-9 15 0q7-9 16-1"/><path d="M38 8q6-7 12 0q6-7 13-1"/><path d="M-26 0q5-6 10 0q5-6 11-1"/><path d="M74 24q5-6 10 0q5-6 11-1"/></g></g>';
    vida += '<g fill="#ffe7a6">' + faiscas(r, capa ? 12 : 24, f.luz[0], f.luz[2], f.luz[1], f.luz[3], f.w > 1200 ? 1.7 : 2.2) + "</g>";
    return '<div class="cn-abertura cf-abertura cf-' + nome + (capa ? " cf-capa" : "") + '" data-cf="' + k + '" aria-hidden="true" style="--cf-sol:' + f.sol + ";--cf-mini:url(" + f.mini + ')">' +
      svg("cf-ceu", vb, foto("ceu", capa ? 0 : Math.min(0, cima))) + svg("cf-cena", vb, foto("cena", 0)) + svg("cf-vida", vb, vida) + "</div>";
  };

  // ---------- As faixas dos reinos ----------
  // luzes = [x, y, raio, cor]; brasas = cor das faíscas; agua = reflexos [de x, largura, de y, altura]
  var FOGO = "#ffc36a", REINOS = {
    0: { luzes: [[350, 118, 70, "#8fc4ff"], [780, 104, 84, "#8fc4ff"], [1210, 118, 70, "#8fc4ff"], [284, 144, 20, FOGO], [417, 144, 20, FOGO], [702, 138, 22, FOGO], [857, 138, 22, FOGO], [1142, 144, 20, FOGO], [1275, 144, 20, FOGO]], brasas: "#cfe4ff" },
    1: { luzes: [[328, 52, 60, "#fff1c4"]] },
    2: { luzes: [[328, 52, 60, "#ffeab0"]] },
    3: { luzes: [], agua: [20, 1460, 176, 20] },
    4: { luzes: [[241, 164, 60, "#ff9a3c"], [750, 160, 68, "#ff9a3c"], [1235, 164, 60, "#ff9a3c"]], brasas: "#ffd27a" },
    5: { luzes: [[661, 62, 46, "#fff0b8"], [1292, 68, 44, "#fff0b8"]] },
    6: { luzes: [[343, 170, 40, FOGO], [857, 166, 46, FOGO], [1292, 170, 38, FOGO]], brasas: "#ffe1a0" },
    E: { luzes: [[432, 132, 16, "#ff5a3c"], [452, 132, 16, "#ff5a3c"], [995, 124, 18, "#ff5a3c"], [1023, 124, 18, "#ff5a3c"]], agua: [150, 1180, 184, 14], raio: true }
  };
  C.reino = function (numero, passo) {
    var q = REINOS[numero];
    if (!q) return desenho.reino(numero, passo);
    var k = C.novoId(), r = C.pecas.sorteio(29), x = Math.min(640, (passo || 0) * 80), cores = [], defs = "", s = "", end = "imagens/reinos/reino-" + numero + ".webp" + V;
    espera(k, [end], function () { return desenho.reino(numero, passo); });
    q.luzes.forEach(function (l, j) {
      var c = cores.indexOf(l[3]);
      if (c < 0) { c = cores.push(l[3]) - 1; defs += halo(k + "l" + c, l[3]); }
      s += '<circle class="cf-luz cf-janela-' + (j % 3) + '" cx="' + l[0] + '" cy="' + l[1] + '" r="' + l[2] + '" fill="url(#' + k + "l" + c + ')"/>';
    });
    if (q.agua) {
      var o = ""; for (var i = 0; i < 60; i++) o += "M" + n(q.agua[0] + r() * q.agua[1]) + " " + n(q.agua[2] + r() * q.agua[3]) + "h" + n(5 + r() * 16);
      s += '<path class="cn-brilho" fill="none" stroke="#f4f7ee" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round" d="' + o + '"/>';
    }
    if (q.brasas) s += '<g fill="' + q.brasas + '">' + faiscas(r, 26, 0, 1500, 70, 110, 0.9) + "</g>";
    if (q.raio) s += '<path class="cn-raio" fill="none" stroke="#f6ffd6" stroke-width="2.2" stroke-linejoin="round" opacity=".9" d="M702-4l-16 26 12 6-22 24 13 6-25 32 9 3-20 32M676 52l-26 12 5 9-18 16M689 58l20 20-6 14"/>';
    return '<svg class="cn-faixa cn-reino cn-reino-' + numero + ' cf-reino" data-cf="' + k + '" viewBox="' + x + ' 0 860 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>' + defs +
      '</defs><image href="' + end + '" width="1500" height="200" preserveAspectRatio="none"/>' + s + "</svg>";
  };
  // ---------- As faixas no alto das janelas (e dos portais, da galeria e dos quadros) ----------
  // luzes = [x, y, raio, cor], que respiram devagar; faiscas = [cor, quantas, de y, altura, tamanho]
  // agua = reflexos [de x, largura, de y, altura]; brilhos = estrelinhas que piscam [x, y, tamanho]
  var AZUL = "#a9d2ff", BRASA = "#ff9a3c", VELA = "#ffc46a";
  var JANELAS = {
    guilda: { luzes: [[762, 76, 60, "#fff4cf"]], agua: [0, 690, 244, 52], brilhos: [[748, 52, 9]] },
    torre: { luzes: [[62, 135, 90, "#ffe2b0"], [1117, 52, 56, "#e6ecff"], [488, 168, 22, VELA], [542, 226, 30, VELA], [660, 190, 26, VELA]], faiscas: ["#ffe1b0", 16, 40, 200, 1.1] },
    tesouro: { luzes: [[600, 100, 150, "#ffd57a"]], faiscas: ["#ffe9a6", 20, 20, 250, 1.4], brilhos: [[560, 110, 11], [640, 96, 9], [690, 122, 8], [520, 128, 7], [92, 122, 8], [206, 66, 7], [905, 94, 8], [1106, 124, 7]] },
    sprint: { luzes: [[600, 150, 170, "#ffb15e"], [146, 92, 54, BRASA], [384, 100, 58, BRASA], [262, 196, 44, BRASA], [90, 236, 38, BRASA], [330, 268, 34, BRASA], [812, 92, 58, BRASA], [1052, 104, 54, BRASA], [930, 200, 46, BRASA], [1120, 238, 38, BRASA]], faiscas: ["#ffd9a0", 26, 20, 260, 1.4] },
    infinita: { luzes: [[800, 100, 120, "#fff1c8"], [616, 20, 22, VELA], [636, 100, 22, VELA], [566, 178, 24, VELA], [300, 120, 24, VELA], [280, 160, 20, VELA], [948, 122, 24, VELA], [928, 160, 20, VELA]], faiscas: ["#ffffff", 14, 10, 90, 1] },
    julgamento: { luzes: [[600, 107, 120, "#ffe6a8"]], faiscas: ["#ffe9c0", 14, 30, 230, 1.1], brilhos: [[600, 22, 9], [482, 152, 7], [716, 152, 7]] },
    supremo: { luzes: [[600, 107, 130, "#ffc070"], [150, 200, 92, BRASA], [318, 200, 92, BRASA], [882, 200, 92, BRASA], [1050, 200, 92, BRASA]], faiscas: ["#ffb060", 34, 60, 190, 1.5] },
    obra: { luzes: [[120, 40, 260, "#ffe0a0"]] },
    diario: { luzes: [[370, 178, 64, VELA], [828, 188, 58, VELA], [882, 218, 44, VELA], [648, 58, 48, "#dfe8ff"]], faiscas: ["#ffe2ac", 14, 60, 200, 1.1] },
    atlas: { luzes: [[612, 98, 110, "#fff3cc"], [874, 52, 44, "#fff6d0"]], agua: [0, 1200, 200, 94], aves: [560, 60, 0.8], facho: [874, 52] },
    certificado: { luzes: [[88, 48, 62, "#c9a6ff"], [196, 98, 74, "#ffe3a0"], [370, 52, 56, AZUL], [832, 52, 56, AZUL], [1008, 104, 74, "#ffe3a0"], [1114, 46, 56, "#ffa8d8"], [318, 246, 30, VELA], [890, 246, 30, VELA]], faiscas: ["#fff0c0", 26, 10, 200, 1.4] },
    aula: { luzes: [[1085, 196, 50, VELA]], faiscas: ["#fff3d0", 14, 30, 200, 1] },
    arauto: { luzes: [[600, 60, 130, "#fff2c4"]], brilhos: [[718, 74, 9]] },
    album: { faiscas: ["#f3c8ff", 18, 20, 240, 1.2], brilhos: [[150, 70, 12], [300, 46, 9], [905, 52, 11], [1040, 96, 13], [220, 190, 9], [1120, 210, 9]] },
    bestiario: { luzes: [[306, 128, 100, BRASA], [894, 128, 100, BRASA], [420, 154, 34, "#ffd23a"], [597, 130, 34, "#ff5a3a"], [776, 174, 34, "#5af0d8"]], faiscas: ["#ffb060", 22, 60, 170, 1.2] },
    pausa: { luzes: [[600, 236, 96, BRASA], [440, 220, 74, "#ff9a50"], [818, 62, 64, "#dfe8ff"]], faiscas: ["#ffb566", 16, 150, 90, 1.2] }
  };
  // a foto só é buscada quando a faixa está chegando na tela (os portais ficam lá embaixo da página)
  function quandoPerto(id, fazer) {
    setTimeout(function () {
      var faixa = document.querySelector('[data-cf="' + id + '"]');
      if (!faixa) return;
      if (!window.IntersectionObserver) return fazer(faixa);
      var olho = new IntersectionObserver(function (vistas) {
        if (!vistas.some(function (v) { return v.isIntersecting; })) return;
        olho.disconnect();
        fazer(faixa);
      }, { rootMargin: "350px 0px" });
      olho.observe(faixa);
    }, 0);
  }
  C.faixa = function (nome) {
    var q = JANELAS[nome];
    if (!q) return desenho.faixa(nome);
    var k = C.novoId(), r = C.pecas.sorteio(41), cores = [], defs = "", s = "", obra = nome === "obra", end = "imagens/janelas/" + nome + ".webp" + V;
    quandoPerto(k, function (faixa) {
      faixa.querySelector("image").setAttribute("href", end);
      espera(k, [end], function () { return desenho.faixa(nome); });
    });
    if (q.facho) { // o facho do farol, que varre devagar
      defs += '<linearGradient id="' + k + 'f" x1="1" x2="0"><stop offset="0" stop-color="#fff6cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></linearGradient>';
      s += '<path class="cf-facho" style="transform-origin:' + q.facho[0] + "px " + q.facho[1] + 'px" fill="url(#' + k + 'f)" d="M' + q.facho[0] + " " + (q.facho[1] - 5) + "L" + (q.facho[0] - 520) + " " + (q.facho[1] - 44) + "v72L" + q.facho[0] + " " + (q.facho[1] + 5) + 'z"/>';
    }
    (q.luzes || []).forEach(function (l, j) {
      var c = cores.indexOf(l[3]);
      if (c < 0) { c = cores.push(l[3]) - 1; defs += halo(k + "l" + c, l[3]); }
      s += '<circle class="cf-luz cf-janela-' + (j % 3) + '" cx="' + l[0] + '" cy="' + l[1] + '" r="' + l[2] + '" fill="url(#' + k + "l" + c + ')"/>';
    });
    if (q.agua) {
      var o = ""; for (var i = 0; i < 54; i++) o += "M" + n(q.agua[0] + r() * q.agua[1]) + " " + n(q.agua[2] + r() * q.agua[3]) + "h" + n(6 + r() * 20);
      s += '<path class="cn-brilho" fill="none" stroke="#f4f7ee" stroke-opacity=".5" stroke-width="1.1" stroke-linecap="round" d="' + o + '"/>';
    }
    if (q.aves) s += '<g transform="translate(' + q.aves[0] + " " + q.aves[1] + ") scale(" + q.aves[2] + ')"><g class="cn-aves" fill="none" stroke="#3d4a52" stroke-width="2.2" stroke-linecap="round"><path d="M0 26q8-9 15 0q7-9 16-1"/><path d="M38 8q6-7 12 0q6-7 13-1"/><path d="M-26 0q5-6 10 0q5-6 11-1"/></g></g>';
    (q.brilhos || []).forEach(function (b, j) { var t = b[2], u = n(t * 0.14); s += '<path class="cf-luz cf-pisca cf-janela-' + (j % 3) + '" fill="#fff8dc" d="M' + b[0] + " " + (b[1] - t) + "l" + u + " " + n(t * 0.86) + " " + n(t * 0.86) + " " + u + " " + n(-t * 0.86) + " " + u + " -" + u + " " + n(t * 0.86) + " -" + u + " " + n(-t * 0.86) + " " + n(-t * 0.86) + " -" + u + " " + n(t * 0.86) + " -" + u + 'z"/>'; });
    if (q.faiscas) s += '<g fill="' + q.faiscas[0] + '">' + faiscas(r, q.faiscas[1], 0, 1200, q.faiscas[2], q.faiscas[3], q.faiscas[4]) + "</g>";
    // a prancheta aparece sempre inteira: a foto da mesa continua para os lados
    return '<svg class="cn-faixa cn-faixa-' + nome + ' cf-reino" data-cf="' + k + '" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid ' + (obra ? "meet" : "slice") + '" aria-hidden="true" focusable="false"><defs>' + defs +
      '</defs><image ' + (obra ? 'x="-900" width="3000"' : 'width="1200"') + ' height="300" preserveAspectRatio="none"/>' + s + "</svg>";
  };

})();
