/**
 * pintura.js — PÕE AS CENAS NO LUGAR (visual novo)
 * Pega os desenhos do cenas.js e coloca no alto da página do celular. É tudo
 * enfeite (aria-hidden): sem este arquivo o site funciona igual, sem os desenhos.
 * Par dos estilos pintura-1-mesa.css a pintura-3-janelas.css.
 */
(function () {
  "use strict";
  if (!window.cenasReino) return;

  // ---------- 1. A paisagem no alto da página (só no celular, onde a capa aparece) ----------
  function capa() {
    var fundo = document.querySelector(".hero-principal .vitral-hero-fundo");
    if (!fundo || fundo.firstChild || !window.matchMedia || !matchMedia("(max-width: 767.98px)").matches) return;
    fundo.setAttribute("aria-hidden", "true");
    fundo.innerHTML = window.cenasReino.abertura();
    document.body.classList.add("pt-capa");
  }
  capa();
  window.addEventListener("resize", capa);
})();
