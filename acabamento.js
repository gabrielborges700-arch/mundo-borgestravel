/**
 * acabamento.js — ACABAMENTO DE GRAVURA + CAMINHOS VIVOS (etapas D4 e D5, 30/11/2026)
 * O visual fica em estilos/acabamento.css (a textura de papel é só CSS).
 * Carregar DEPOIS do mapa-jogo.js.
 *
 * D4 · O selo de cera do brasão (canto de cima) ganha um BRILHO que segue o
 *      mouse no computador; no celular e no tablet ele brilha sozinho, devagar.
 *      A carta ganha grão de papel e vinheta (CSS).
 * D5 · CAMINHOS VIVOS (carta do computador): a estrada que leva ao PRÓXIMO
 *      reino da jornada brilha e "corre" na direção dele, e o trecho que sai
 *      dele fica pontilhado, esperando. O próximo objetivo pulsa (carta e
 *      trilha). Os trechos já acesos correm devagar (CSS).
 *
 * Quem pediu "menos movimento": nada corre nem pulsa; o brilho fica parado.
 * Nenhum .js existente é editado (encadeia aposRenderizarBlocos).
 */
(function () {
  "use strict";
  var movimento = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var ORDEM = typeof reinosDados !== "undefined" ? reinosDados.map(function (b) { return b.id; }) : [];

  // ---------------------------------------------------------------------
  // D4 · brilho do selo de cera seguindo o mouse
  // ---------------------------------------------------------------------
  var pedido = false, ultimo = null;
  function luz() {
    pedido = false;
    var selo = document.querySelector(".hud-brasao-selo");
    if (!selo || !ultimo) return;
    var r = selo.getBoundingClientRect();
    if (!r.width) return;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var dx = ultimo.x - cx, dy = ultimo.y - cy;
    var dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    // a luz fica do lado de onde o mouse está, mais forte quanto mais perto
    var x = 50 + 32 * dx / dist, y = 50 + 32 * dy / dist;
    var forca = Math.max(0.25, Math.min(1, 260 / dist));
    selo.style.setProperty("--luz-x", x.toFixed(1) + "%");
    selo.style.setProperty("--luz-y", y.toFixed(1) + "%");
    selo.style.setProperty("--luz-forca", forca.toFixed(2));
  }
  if (movimento && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.documentElement.classList.add("ac-luz-mouse");
    window.addEventListener("mousemove", function (ev) {
      ultimo = { x: ev.clientX, y: ev.clientY };
      if (!pedido) { pedido = true; requestAnimationFrame(luz); }
    }, { passive: true });
  }

  // ---------------------------------------------------------------------
  // D5 · rumo ao próximo reino
  // ---------------------------------------------------------------------
  function completo(id) {
    var b = reinosDados.find(function (x) { return x.id === id; });
    return !!(b && typeof calcularProgressoBloco === "function" && calcularProgressoBloco(b).completo);
  }
  function proximo() {
    for (var i = 0; i < ORDEM.length; i++) if (!completo(ORDEM[i])) return i;
    return -1;
  }

  function marcarRumo() {
    var lista = document.getElementById("lista-blocos");
    if (!lista) return;
    var alvo = proximo();
    lista.querySelectorAll("[data-bloco-id]").forEach(function (t) {
      t.classList.toggle("ac-objetivo", alvo >= 0 && t.getAttribute("data-bloco-id") === ORDEM[alvo]);
    });
    lista.querySelectorAll(".mm-terreno [data-mm-seg]").forEach(function (seg) {
      var n = Number(seg.getAttribute("data-mm-seg"));
      seg.classList.toggle("ac-rumo", alvo > 0 && n === alvo - 1);   // chega ao próximo reino
      seg.classList.toggle("ac-espera", alvo >= 0 && n === alvo);   // sai dele (ainda apagado)
    });
  }

  if (typeof aposRenderizarBlocos === "function") {
    var original = aposRenderizarBlocos;
    aposRenderizarBlocos = function () {
      var r = original.apply(this, arguments);
      try { marcarRumo(); } catch (e) { if (window.console) console.error("acabamento:", e); }
      return r;
    };
    window.aposRenderizarBlocos = aposRenderizarBlocos;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(marcarRumo, 0); });
  else marcarRumo();
  window.addEventListener("load", marcarRumo);

  window.acabamento = { marcarRumo: marcarRumo };
})();
