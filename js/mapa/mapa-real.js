/* mapa-real.js — as FOTOS do mapa (relevo, lugares e a vida miúda)
 *
 * Tudo foi montado em 3D e fotografado para este site; as imagens ficam em
 * imagens/mapa/. Este arquivo só diz qual foto entra no lugar de qual desenho.
 * As posições, a estrada, os nomes e os cliques continuam com o mapa-mundo.js.
 *
 *   mapaReal.lugar(id, desenho)   põe a foto do lugar atrás do que se mexe nele
 *   mapaReal.figura(nome)         foto de um enfeite, com a origem no pé
 *   mapaReal.pas()                as pás do moinho, que giram na página
 *
 * Se a foto de um lugar não carregar, volta o desenho dele; se a do relevo
 * não carregar, volta a carta desenhada. O visual fica em estilos/pintura-10-mapa-real.css.
 * Para desfazer: tirar do index.html a linha deste arquivo e a do CSS.
 */
(function () {
  "use strict";
  var PASTA = "imagens/mapa/", VERSAO = "?fr=49", raiz = document.documentElement;
  // caixa de cada foto: x, y, largura e altura, contados do pé da figura
  var CAIXAS = {
    ovelha: [-15, -23, 37, 28], ovelha2: [-15, -23, 37, 28], ovelha3: [-15, -23, 37, 28], pastor: [-16, -44, 34, 50],
    cervo: [-20, -44, 50, 50], balao: [-52, -46, 104, 130], barco: [-46, -40, 92, 54], caravela: [-62, -92, 124, 104],
    acampamento: [-52, -50, 116, 60], lavoura: [-54, -42, 126, 52], serpente: [-100, -50, 200, 64], pinheiro: [-18, -44, 42, 52],
    copada: [-20, -42, 46, 52], arbusto: [-15, -17, 34, 24], carroca: [-34, -32, 76, 40], pe: [-12, -32, 28, 38], cavaleiro: [-22, -44, 50, 52]
  };
  // onde ficam as janelas de cada foto, para o relogio.js acender à noite: [x, y, largura, altura]
  var JANELAS = {
    bloco0: [[10, 90, 3.6, 4.6]],
    bloco1: [[45, 67.5, 5.6, 7], [56, 67.5, 5.6, 7], [33.3, 87.5, 5.6, 7], [68, 87.5, 5.6, 7], [94.5, 61.5, 4.6, 7.5], [106.5, 61.5, 4.8, 7.5], [120.5, 61.5, 4.6, 7.5], [92.5, 80, 4.6, 7.5], [120.8, 80, 4.6, 7.5]],
    bloco2: [[77.6, 72.5, 5.4, 8], [121.3, 77.8, 5, 5]],
    bloco3: [[13.4, 77, 3.2, 5], [78, 7.5, 4, 5]],
    bloco4: [[39, 73.5, 8.6, 10], [112.6, 73.5, 8.6, 10]],
    bloco5: [[76, 14.5, 8, 7], [125.8, 91, 4, 6]],
    bloco6: [[55.2, 54, 4, 6.4], [62.6, 54, 4, 6.4], [94, 54, 4, 6.4], [101.2, 54, 4, 6.4]]
  };
  function foto(nome, c, classe) {
    return '<image class="' + classe + '" href="' + PASTA + nome + ".webp" + VERSAO + '" x="' + c[0] + '" y="' + c[1] + '" width="' + c[2] + '" height="' + c[3] + '" preserveAspectRatio="none"/>';
  }
  function figura(nome) { return CAIXAS[nome] ? foto(nome, CAIXAS[nome], "mr-figura") : ""; }
  // a foto vai depois da luz do chão (que marca o reino concluído) e antes do que se mexe
  function lugar(id, desenho) {
    var f = foto(id, [-15, -12, 210, 150], "mr-foto"), luz = /<ellipse class="mm-halo"[^>]*\/>/;
    return luz.test(desenho) ? desenho.replace(luz, function (h) { return h + f; }) : f + desenho;
  }
  function pas() { return foto("pas", [94, 26, 60, 60], "mr-pas"); }

  // luzes e fumaça macias, usadas pelos desenhos que se mexem por cima das fotos
  function tintas() {
    function rad(nome, paradas) {
      return '<radialGradient id="' + nome + '">' + paradas.map(function (p) { return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '" stop-opacity="' + p[2] + '"/>'; }).join("") + "</radialGradient>";
    }
    document.body.insertAdjacentHTML("beforeend", '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      rad("mr-fumo", [[0, "#ffffff", 0.75], [0.5, "#f4f1ea", 0.4], [1, "#efeae0", 0]]) +
      rad("mr-fumo-escuro", [[0, "#6d655c", 0.75], [0.5, "#7a7268", 0.4], [1, "#857c70", 0]]) +
      rad("mr-brasa", [[0, "#ffe9b0", 0.95], [0.35, "#ffb14a", 0.6], [1, "#ff7a1e", 0]]) +
      rad("mr-magia", [[0, "#ffffff", 0.95], [0.4, "#cfe4ff", 0.5], [1, "#8fb8ff", 0]]) +
      rad("mr-farol", [[0, "#fff6cf", 0.8], [0.5, "#ffeeb0", 0.3], [1, "#ffe9a0", 0]]) +
      rad("mr-olho", [[0, "#ff8a5a", 1], [0.4, "#ff3a1e", 0.65], [1, "#c01208", 0]]) + "</defs></svg>");
  }

  raiz.classList.add("mr-carta");
  if (document.body) tintas(); else document.addEventListener("DOMContentLoaded", tintas);
  // foto que não veio: o lugar volta ao desenho, o enfeite some
  document.addEventListener("error", function (e) {
    var t = e.target, c = t && t.classList;
    if (!c) return;
    if (c.contains("mr-foto") || c.contains("mr-pas")) { var s = t.closest(".mr"); if (s) s.classList.remove("mr"); }
    else if (c.contains("mr-figura")) t.remove();
  }, true);
  if (window.matchMedia && window.matchMedia("(min-width: 1024px)").matches) {
    var prova = new Image();
    prova.onerror = function () { raiz.classList.remove("mr-carta"); };
    prova.src = PASTA + "carta.webp" + VERSAO;
  }
  window.mapaReal = { lugar: lugar, figura: figura, pas: pas, JANELAS: JANELAS };
})();
