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
    fundo.innerHTML = C.abertura("capa");
    document.body.classList.add("pt-capa");
  }
  capa();
  window.addEventListener("resize", capa);

  // ---------- 2. Portais da Oficina das Pontes, do Treino, da Guilda e da Torre das Eras ----------
  // (nascem quando a página termina de carregar; por isso a segunda chamada no "load")
  function portais() {
    // a Oficina, o Treino, o Salão e a Torre têm foto própria
    [["oficina", "imagens/oficina/portal.webp", 960, 400], ["treino", "imagens/janelas/treino.webp", 2000, 500], ["salao", "imagens/salao/portal.webp", 960, 400], ["torre", "imagens/torre/portal.webp", 960, 400]].forEach(function (p) {
      var cartao = document.getElementById("portal-" + p[0]);
      if (!cartao || cartao.querySelector(".pt-faixa")) return;
      var quadro = document.createElement("div"), foto = document.createElement("img");
      quadro.className = "pt-faixa pt-faixa-portal"; quadro.setAttribute("aria-hidden", "true");
      foto.className = "cn-faixa"; foto.alt = ""; foto.loading = "lazy"; foto.fetchPriority = "low"; foto.width = p[2]; foto.height = p[3];
      foto.onerror = function () { quadro.remove(); cartao.classList.remove("pt-portal"); };
      foto.src = p[1]; quadro.appendChild(foto);
      cartao.insertBefore(quadro, cartao.firstChild); cartao.classList.add("pt-portal");
    });
    ["guilda"].forEach(function (id) {
      var cartao = document.getElementById("portal-" + id);
      if (!cartao || cartao.querySelector(".pt-faixa")) return;
      cartao.insertBefore(faixa(id, "pt-faixa-portal"), cartao.firstChild);
      cartao.classList.add("pt-portal");
    });
  }
  portais();
  document.addEventListener("DOMContentLoaded", function () { portais(); setTimeout(portais, 0); });
  window.addEventListener("load", portais);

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
    // Sprint e Torre do Desafio viram dois quadros com desenho (o botão é o mesmo)
    [["Sprint", "sprint"], ["Torre", "infinita"]].forEach(function (par) {
      var botoes = secao.querySelectorAll(".js-botao-extra");
      for (var b = 0; b < botoes.length; b++) if (botoes[b].textContent.indexOf(par[0]) >= 0) {
        botoes[b].insertBefore(faixa(par[1], "pt-faixa-botao"), botoes[b].firstChild);
        botoes[b].classList.add("pt-quadro");
      }
    });
  }
  galeria();
  if (typeof depoisDeRodar === "function") depoisDeRodar("atualizarGaleriaConquistas", galeria);

  // A barra dos Reinos (computador) desce quando o mapa sai da tela, para não cobrir a galeria
  var mapa = document.getElementById("lista-blocos");
  if (mapa && window.IntersectionObserver) new IntersectionObserver(function (vistos) {
    document.body.classList.toggle("pt-longe-do-mapa", !vistos[vistos.length - 1].isIntersecting);
  }, { rootMargin: "-90px 0px -120px 0px" }).observe(mapa);

  // ---------- 4. Janelas: quando uma abre, ganha a faixa dela ----------
  // (o id "modal-torre-overlay" serve a duas janelas: a Torre das Eras tem a classe torre-janela)
  function nomeDaFaixa(fundo, painel) {
    if (fundo.id === "modal-missao-overlay") return "julgamento";
    if (fundo.id === "modal-missao-boss-overlay") return "supremo";
    if (fundo.id === "modal-sprint-overlay") return "sprint";
    if (fundo.id === "modal-guilda-overlay") return "guilda";
    if (fundo.id === "modal-torre-overlay") return painel.classList.contains("torre-janela") ? "torre" : "infinita";
    if (fundo.id === "modal-obra-overlay") return "obra";
    if (fundo.id === "modal-diario-overlay") return "diario";
    if (fundo.id === "modal-atlas-overlay") return "atlas";
    if (fundo.id === "modal-certificado-overlay") return "certificado";
    if (fundo.id === "modal-card-overlay") return "tesouro";
    if (fundo.id === "pf-overlay") return "aula";
    if (fundo.id === "cl-aviso-overlay" && painel.classList.contains("ar-pergaminho")) return "arauto";
    if (/ex-album/.test(fundo.className)) return "album";
    if (/ex-bestiario/.test(fundo.className)) return "bestiario";
    if (/ex-menu/.test(fundo.className)) return "pausa";
    return "";
  }
  // O livro das runas: a paisagem do reino (a runa 2.4 é a 4ª parada do reino 2)
  function vestirLivro(painel) {
    var titulo = painel.querySelector("h2"), m = titulo && /(\d|E)\.(\d+)/.exec(titulo.textContent);
    if (!m || !C.reino || painel.querySelector(".pt-faixa")) return;
    var div = document.createElement("div");
    div.className = "pt-faixa pt-faixa-livro";
    div.setAttribute("aria-hidden", "true");
    div.innerHTML = C.reino(m[1], parseInt(m[2], 10) - 1);
    if (window.capasRunas) capasRunas.noLivro(div, m[0]); // a foto do experimento da runa, por cima da paisagem
    painel.classList.add("pt-livro");
    painel.insertBefore(div, painel.firstChild);
  }
  // A gaveta do reino (computador) e o reino aberto na lista (celular): a mesma paisagem no alto
  function vestirGavetas() {
    document.querySelectorAll(".gv-gaveta[data-gv-bloco], .painel-ilha:not(.tile-reino)").forEach(function (painel) {
      var ilha = painel.classList.contains("painel-ilha"), lista = painel.querySelector(".lista-runas"), m = ilha ? [0, "E"] : /^bloco(\d)$/.exec(painel.getAttribute("data-gv-bloco"));
      if (!m || !C.reino || painel.querySelector(":scope > .pt-faixa") || !lista || lista.style.display === "none") return;
      var div = document.createElement("div");
      div.className = "pt-faixa pt-faixa-gaveta";
      div.setAttribute("aria-hidden", "true");
      div.innerHTML = C.reino(m[1], 0);
      var estilo = getComputedStyle(painel);
      painel.style.setProperty("--pt-lado", estilo.paddingLeft);
      painel.style.setProperty("--pt-topo", estilo.paddingTop);
      painel.classList.add("pt-gaveta");
      painel.insertBefore(div, painel.firstChild);
    });
  }
  if (typeof depoisDeRodar === "function") depoisDeRodar("aposRenderizarBlocos", vestirGavetas);
  setTimeout(vestirGavetas, 0);
  function vestir(fundo) {
    var painel = fundo.querySelector(".painel-leitura");
    if (painel && fundo.id === "modal-overlay") return vestirLivro(painel);
    var nome = painel && nomeDaFaixa(fundo, painel);
    if (!nome || painel.querySelector(".pt-faixa")) return;
    // a faixa vai até a borda da janela: usa a mesma medida da margem de dentro dela
    var estilo = getComputedStyle(painel);
    painel.style.setProperty("--pt-lado", estilo.paddingLeft);
    painel.style.setProperty("--pt-topo", estilo.paddingTop);
    painel.classList.add("pt-janela", "pt-janela-" + nome);
    painel.insertBefore(faixa(nome, "pt-faixa-janela"), painel.firstChild);
  }
  // A Crônica: cada capítulo abre com a paisagem do reino dele (rola junto com o texto)
  function vestirCronica() {
    var texto = document.querySelector("#cronica-overlay .cronica-texto");
    if (!texto || !C.reino || texto.querySelector(".pt-faixa") || typeof cronicaCapitulos === "undefined") return;
    var capitulo = cronicaCapitulos[capituloCronicaAtual], m = capitulo && /^bloco(\d)$/.exec(capitulo.blocoId);
    if (!m) return;
    var div = document.createElement("div");
    div.className = "pt-faixa pt-faixa-cronica";
    div.setAttribute("aria-hidden", "true");
    div.innerHTML = C.reino(m[1], 0);
    texto.insertBefore(div, texto.firstChild);
  }
  if (typeof depoisDeRodar === "function") depoisDeRodar("mostrarCapituloCronica", vestirCronica);

  if (window.MutationObserver) new MutationObserver(function (mudancas) {
    mudancas.forEach(function (m) {
      for (var i = 0; i < m.addedNodes.length; i++) {
        var no = m.addedNodes[i];
        if (no.nodeType === 1 && (/-overlay$/.test(no.id || "") || no.classList.contains("ex-overlay"))) vestir(no);
      }
    });
  }).observe(document.body, { childList: true });
})();
