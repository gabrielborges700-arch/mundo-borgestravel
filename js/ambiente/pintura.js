/**
 * pintura.js — PÕE AS CENAS NO LUGAR (visual novo)
 * Pega os desenhos do cenas.js e do cenas-janelas.js e coloca na capa do celular,
 * nos portais das Expansões, na galeria e no alto das janelas. É tudo enfeite
 * (aria-hidden): sem este arquivo o site funciona igual, só que sem os desenhos.
 * Par dos estilos pintura-1-mesa.css, pintura-2-abertura.css e pintura-3-janelas.css.
 */
(function () {
  "use strict";
  var C = window.cenasReino;
  if (!C || !C.faixa) return;

  function faixa(nome, classe) {
    var div = document.createElement("div");
    div.className = "pt-faixa " + (classe || "");
    div.setAttribute("aria-hidden", "true");
    div.innerHTML = C.faixa(nome);
    return div;
  }

  // ---------- 1. A paisagem no alto da página (só no celular, onde a capa aparece) ----------
  function capa() {
    var fundo = document.querySelector(".hero-principal .vitral-hero-fundo");
    if (!fundo || fundo.firstChild || !window.matchMedia || !matchMedia("(max-width: 767.98px)").matches) return;
    fundo.setAttribute("aria-hidden", "true");
    fundo.innerHTML = C.abertura();
    document.body.classList.add("pt-capa");
  }
  capa();
  window.addEventListener("resize", capa);

  // ---------- 2. Portais da Guilda e da Torre das Eras ----------
  ["guilda", "torre"].forEach(function (id) {
    var cartao = document.getElementById("portal-" + id);
    if (!cartao || cartao.querySelector(".pt-faixa")) return;
    cartao.insertBefore(faixa(id, "pt-faixa-portal"), cartao.firstChild);
    cartao.classList.add("pt-portal");
  });

  // ---------- 3. Galeria: o baú no alto e as medalhas ----------
  function galeria() {
    var secao = document.getElementById("galeria-conquistas");
    if (!secao || secao.querySelector(".pt-faixa")) return;
    secao.insertBefore(faixa("tesouro", "pt-faixa-galeria"), secao.firstChild);
    var grade = secao.querySelector("#grade-conquistas");
    if (grade) for (var i = 0; i < grade.children.length; i++) {
      var medalha = grade.children[i];
      medalha.classList.add("pt-medalha");
      if (!medalha.classList.contains("selo-trancado")) medalha.classList.add("pt-medalha-ganha");
    }
  }
  galeria();
  if (typeof depoisDeRodar === "function") depoisDeRodar("atualizarGaleriaConquistas", galeria);

  // ---------- 4. Janelas: quando uma abre, ganha a faixa dela ----------
  // (o id "modal-torre-overlay" serve a duas janelas: a Torre das Eras tem a classe torre-janela)
  function nomeDaFaixa(fundo, painel) {
    if (fundo.id === "modal-missao-overlay") return "julgamento";
    if (fundo.id === "modal-missao-boss-overlay") return "supremo";
    if (fundo.id === "modal-sprint-overlay") return "sprint";
    if (fundo.id === "modal-guilda-overlay") return "guilda";
    if (fundo.id === "modal-torre-overlay") return painel.classList.contains("torre-janela") ? "torre" : "infinita";
    if (fundo.id === "modal-obra-overlay") return "obra";
    return "";
  }
  function vestir(fundo) {
    var painel = fundo.querySelector(".painel-leitura");
    var nome = painel && nomeDaFaixa(fundo, painel);
    if (!nome || painel.querySelector(".pt-faixa")) return;
    // a faixa vai até a borda da janela: usa a mesma medida da margem de dentro dela
    var estilo = getComputedStyle(painel);
    painel.style.setProperty("--pt-lado", estilo.paddingLeft);
    painel.style.setProperty("--pt-topo", estilo.paddingTop);
    painel.classList.add("pt-janela", "pt-janela-" + nome);
    painel.insertBefore(faixa(nome, "pt-faixa-janela"), painel.firstChild);
  }
  if (window.MutationObserver) new MutationObserver(function (mudancas) {
    mudancas.forEach(function (m) {
      for (var i = 0; i < m.addedNodes.length; i++) {
        var no = m.addedNodes[i];
        if (no.nodeType === 1 && no.id && /-overlay$/.test(no.id)) vestir(no);
      }
    });
  }).observe(document.body, { childList: true });
})();
