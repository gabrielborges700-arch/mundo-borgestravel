/* =====================================================================
 * cenas-fotos.js — a ABERTURA e as FAIXAS DOS REINOS em "quase foto".
 *
 * O castelo e os oito reinos foram montados em 3D e fotografados; as imagens
 * ficam em imagens/abertura/ e imagens/reinos/. Este arquivo troca os dois
 * desenhos por elas e põe por cima só a vida: pássaros, brilho e faíscas.
 *
 * As medidas são as mesmas dos desenhos (abertura 1600 x 900; faixa 1500 x 200),
 * então nada muda de lugar. Se uma imagem não carregar, volta o desenho.
 *
 * Par do estilos/pintura-11-fotos.css. Para tirar: apague a linha deste
 * arquivo no index.html, e os desenhos do cenas.js e do cenas-reinos.js voltam.
 * ===================================================================== */
(function () {
  "use strict";
  var C = window.cenasReino;
  if (!C || !C.pecas || !C.reino) return;
  var V = "?fr=47", n = C.pecas.n, desenho = { abertura: C.abertura, reino: C.reino };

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

})();
