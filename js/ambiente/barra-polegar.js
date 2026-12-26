/* barra-polegar.js — a barra de baixo do celular (par: estilos/barra-polegar.css)
 *
 * No celular, o que mais se usa fica ao alcance do polegar: Mapa, Jogos,
 * Continuar (a próxima missão), Diário e Mago. "Jogos" abre uma gaveta com
 * tudo o que antes ficava lá no fim da página. A barra some quando uma janela
 * está aberta. No computador e no tablet nada muda.
 * Também encurta a Galeria de Conquistas no celular (44 selos eram duas telas).
 *
 * Para desfazer: tirar do index.html a linha deste arquivo e a do CSS.
 */
(function () {
  "use strict";
  if (typeof document === "undefined" || !window.matchMedia) return;
  var estreito = window.matchMedia("(max-width: 767.98px)"), raiz = document.documentElement, barra = null, gaveta = null;

  // botão sem a moldura do site (o criarBotao do base.js já vem com ela)
  function botaoSimples(rotulo, acao, classe) {
    var b = criarElemento("button", classe, rotulo);
    b.type = "button";
    b.addEventListener("click", acao);
    return b;
  }

  // ---------- a gaveta dos jogos ----------
  // foto = imagem que já existe no site; mostrar() pode esconder o item
  var JOGOS = [
    { nome: "Treino do Dia", foto: "imagens/janelas/treino.webp", dica: function () { return window.treinoDoDia ? window.treinoDoDia.resumo() : ""; }, abrir: function () { window.treinoDoDia.abrir(); }, mostrar: function () { return !!window.treinoDoDia; } },
    { nome: "Oficina das Pontes", foto: "imagens/oficina/portal.webp", portal: "oficina" },
    { nome: "Guilda dos Peritos", foto: "imagens/janelas/guilda.webp", portal: "guilda" },
    { nome: "Torre das Eras", foto: "imagens/janelas/torre.webp", portal: "torre" },
    { nome: "Sprint Rúnico", foto: "imagens/janelas/sprint.webp", tranca: semReino, dica: function () { return semReino() ? "Abre ao ler um reino inteiro" : "Contra o relógio"; }, abrir: function () { abrirModalSprint(); }, mostrar: function () { return typeof abrirModalSprint === "function"; } },
    { nome: "Torre do Desafio", foto: "imagens/janelas/infinita.webp", tranca: semReino, dica: function () { return semReino() ? "Abre ao ler um reino inteiro" : "Três vidas, sem fim"; }, abrir: function () { abrirModalTorre(); }, mostrar: function () { return typeof abrirModalTorre === "function"; } },
    { nome: "Atlas das Maravilhas", foto: "imagens/janelas/atlas.webp", dica: function () { return "Obras do mundo todo"; }, abrir: function () { abrirAtlas(); }, mostrar: function () { return typeof abrirAtlas === "function"; } },
    { nome: "Bestiário", foto: "imagens/janelas/bestiario.webp", dica: function () { return "Os vilões das obras"; }, abrir: function () { window.jogoExtra.abrirBestiario(); }, mostrar: function () { return !!(window.jogoExtra && window.jogoExtra.abrirBestiario); } }
  ];
  function semReino() { return typeof montarPoolSprint === "function" && montarPoolSprint().length === 0; }
  function portal(id) { return document.querySelector("[id^='portal-" + id + "']"); }

  function fecharGaveta(depois) {
    if (!gaveta) return;
    var g = gaveta;
    gaveta = null;
    document.removeEventListener("keydown", tecla, true);
    g.classList.remove("bp-visivel");
    setTimeout(function () { g.remove(); }, menosMovimento() ? 0 : 260);
    if (depois) depois();
    else { var b = barra && barra.querySelector('[data-bp="jogos"]'); if (b) b.focus(); }
  }
  function tecla(ev) {
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); fecharGaveta(); return; }
    if (ev.key !== "Tab" || !gaveta) return;
    var f = gaveta.querySelectorAll("button"), a = f[0], z = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); }
    else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
  }
  function abrirGaveta() {
    if (gaveta) { fecharGaveta(); return; }
    gaveta = criarElemento("div", "bp-gaveta-fundo");
    var g = gaveta, folha = criarElemento("div", "bp-gaveta"), grade = criarElemento("div", "bp-grade");
    folha.setAttribute("role", "dialog"); folha.setAttribute("aria-modal", "true"); folha.setAttribute("aria-label", "Jogos e aventuras");
    folha.appendChild(criarElemento("span", "bp-puxador"));
    folha.appendChild(criarElemento("h2", "bp-titulo font-display", "Jogos e aventuras"));
    JOGOS.forEach(function (j) {
      var p = j.portal ? portal(j.portal) : null;
      if (j.portal ? !p : !j.mostrar()) return;
      var dica = p ? (p.querySelector(".expansao-portal-progresso") || {}).textContent : j.dica();
      var b = botaoSimples("", function () { if (b.classList.contains("bp-trancado")) { j.abrir(); return; } fecharGaveta(function () { if (p) p.querySelector("button").click(); else j.abrir(); }); }, "bp-jogo");
      var foto = new Image();
      foto.src = j.foto + "?fr=49"; foto.alt = ""; foto.loading = "lazy";
      foto.onerror = function () { foto.remove(); };
      b.appendChild(foto);
      b.appendChild(criarElemento("strong", "font-display", j.nome));
      if (j.tranca && j.tranca()) { b.classList.add("bp-trancado"); b.setAttribute("aria-disabled", "true"); }
      if (dica) b.appendChild(criarElemento("small", "", dica));
      grade.appendChild(b);
    });
    folha.appendChild(grade);
    folha.appendChild(botaoSimples("Fechar", function () { fecharGaveta(); }, "bp-fechar"));
    g.appendChild(folha);
    g.addEventListener("click", function (ev) { if (ev.target === g) fecharGaveta(); });
    // puxar para baixo fecha
    var y0 = null;
    folha.addEventListener("touchstart", function (ev) { y0 = folha.scrollTop <= 0 ? ev.touches[0].clientY : null; }, { passive: true });
    folha.addEventListener("touchend", function (ev) { if (y0 !== null && ev.changedTouches[0].clientY - y0 > 70) fecharGaveta(); }, { passive: true });
    document.body.appendChild(g);
    document.addEventListener("keydown", tecla, true);
    void folha.offsetWidth;
    g.classList.add("bp-visivel");
    grade.querySelector("button").focus({ preventScroll: true });
    if (typeof somTocar === "function") somTocar("papel");
  }

  // ---------- a barra ----------
  var ITENS = [
    { id: "mapa", icone: "🗺️", nome: "Mapa", acao: function () {
      var alvo = document.getElementById("lista-blocos"), topo = document.getElementById("barra-navegacao");
      if (alvo) window.scrollTo({ top: Math.max(0, alvo.getBoundingClientRect().top + window.scrollY - (topo ? topo.offsetHeight : 0) - 4), behavior: menosMovimento() ? "auto" : "smooth" });
    } },
    { id: "jogos", icone: "⚔️", nome: "Jogos", acao: abrirGaveta },
    { id: "continuar", icone: "", nome: "Continuar", acao: function () {
      var c = document.getElementById("missao-atual");
      if (c) c.click(); else if (typeof abrirModalDiario === "function") abrirModalDiario();
    } },
    { id: "diario", icone: "📖", nome: "Diário", acao: function () { if (typeof abrirModalDiario === "function") abrirModalDiario(); } },
    { id: "mago", icone: "🧙‍♂️", nome: "Mago", acao: function () { var m = document.querySelector("#oraculo-container .avatar-mago"); if (m) m.click(); } }
  ];
  function montar() {
    if (barra || !document.getElementById("lista-blocos")) return;
    barra = criarElemento("nav", "bp-barra");
    barra.setAttribute("aria-label", "Atalhos do jogo");
    ITENS.forEach(function (it) {
      var b = botaoSimples("", it.acao, "bp-item bp-" + it.id);
      b.setAttribute("data-bp", it.id);
      var ic = criarElemento("span", "bp-icone", it.icone);
      ic.setAttribute("aria-hidden", "true");
      if (it.id === "continuar") { var s = criarSVG("svg", { viewBox: "0 0 24 24" }, ic); criarSVG("path", { d: "M7 4.2v15.6a1 1 0 0 0 1.55.83l11.7-7.8a1 1 0 0 0 0-1.66L8.55 3.37A1 1 0 0 0 7 4.2z" }, s); }
      b.appendChild(ic);
      b.appendChild(criarElemento("span", "bp-nome", it.nome));
      barra.appendChild(b);
    });
    document.body.appendChild(barra);
  }
  function rotulo() {
    var c = document.getElementById("missao-atual"), b = barra && barra.querySelector(".bp-continuar"), t = c && c.querySelector(".mx-missao-texto");
    if (b) b.setAttribute("aria-label", "Continuar" + (t && t.textContent ? ": " + t.textContent : ""));
  }

  // ---------- a galeria encurtada ----------
  var tudo = false;
  function encurtar() {
    var grade = document.getElementById("grade-conquistas");
    if (!grade || !raiz.classList.contains("bp-ativa")) return;
    var itens = [].slice.call(grade.children), ganhas = itens.filter(function (i) { return i.style.opacity === "1"; });
    var ficam = tudo ? itens : ganhas.concat(itens.filter(function (i) { return ganhas.indexOf(i) < 0; }).slice(0, Math.max(3, 6 - ganhas.length)));
    itens.forEach(function (i) { i.classList.toggle("bp-guardado", ficam.indexOf(i) < 0); });
    var b = document.getElementById("bp-ver-selos");
    if (ficam.length === itens.length && !tudo) { if (b) b.remove(); return; }
    if (!b) {
      b = botaoSimples("", function () { tudo = !tudo; encurtar(); if (!tudo) grade.parentNode.scrollIntoView({ block: "start", behavior: "instant" }); }, "bp-ver-selos");
      b.id = "bp-ver-selos";
      grade.after(b);
    }
    b.textContent = tudo ? "Mostrar menos" : "Ver os " + itens.length + " selos";
    b.setAttribute("aria-expanded", tudo ? "true" : "false");
  }

  function conferir() {
    if (estreito.matches) montar(); else fecharGaveta(function () {});
    raiz.classList.toggle("bp-ativa", estreito.matches && !!barra);
    raiz.classList.toggle("bp-veterano", typeof obterEstadoJogo === "function" && obterEstadoJogo().xp > 0);
    encurtar(); rotulo();
  }
  depoisDeRodar("renderizarListaBlocos", conferir);
  depoisDeRodar("atualizarGaleriaConquistas", function () { setTimeout(encurtar, 0); });
  depoisDeRodar("atualizarBarraXP", function () { setTimeout(rotulo, 50); });
  if (estreito.addEventListener) estreito.addEventListener("change", function () { setTimeout(conferir, 0); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", conferir); else conferir();
  window.barraPolegar = { abrirJogos: abrirGaveta, conferir: conferir };
})();
