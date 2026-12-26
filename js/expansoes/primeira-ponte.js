/**
 * primeira-ponte.js — A PRIMEIRA PONTE (jornada de 26/12/2026, pacote J10)
 *
 * Quem entra pela primeira vez joga antes de ler. Em menos de um minuto:
 *   1. a carroça do moinho tenta passar no piso solto e cai no riacho;
 *   2. a pessoa puxa três barras, com a mãozinha mostrando, e fecha dois triângulos;
 *   3. a carroça passa, e as cores mostram quem é puxado e quem é empurrado.
 * Depois vem a visita guiada pelo mapa, como antes.
 *
 * Quem monta e testa é a própria Oficina das Pontes (desafio 1, com a conta de
 * verdade); este arquivo só conta a história por cima. A ponte feita aqui já
 * vale o desafio 1 da Oficina.
 *
 * Aparece uma vez só, e só para quem não tem nada guardado. "Pular" ou Esc
 * fecham a qualquer momento. Guarda: borgestravel_primeira_ponte = "vista".
 * Para rever: primeiraPonte.abrir() no console, ou ?primeiraponte no endereço.
 *
 * Carregar depois de oficina-pontes.js e antes de jogo-extra.js. Sem este
 * arquivo, o jogo abre direto na visita guiada. Estilos: oficina-pontes.css.
 */
(function () {
  "use strict";
  if (!window.oficinaPontes || !window.oficinaPontes.mostrarFolha) return;
  var O = window.oficinaPontes, CHAVE = "borgestravel_primeira_ponte";
  var FALAS = {
    chegada: ["Bem-vindo, aprendiz! O moinho está sem trigo, e a carroça precisa atravessar o riacho. As tábuas do piso já estão no lugar.", "Mandar a carroça"],
    indo: ["Lá vai ela...", ""],
    caiu: ["As tábuas são emendadas no meio, e a emenda dobrou. Falta a forma que não muda: o triângulo.", "Consertar a ponte"],
    barra1: ["Arraste da chapa de ferro até o ponto no alto, como a mãozinha mostra.", ""],
    barra2: ["Isso! Agora segure a emenda do piso: ligue o meio ao ponto do alto.", ""],
    barra3: ["Falta fechar o outro lado: da margem direita até o alto.", ""],
    pronta: ["Três barras, dois triângulos. Será que agora vai?", "Mandar a carroça"],
    passando: ["Vermelho: a barra está sendo puxada. Azul: está sendo empurrada.", ""]
  };
  var aoFim = null, j = null, fala = null, botao = null, etapa = "";

  function guardar() { if (typeof armazenamentoGravar === "function") armazenamentoGravar(CHAVE, "vista"); }
  function dizer(qual) {
    etapa = qual;
    fala.classList.remove("of-fala-nova"); void fala.offsetWidth; fala.classList.add("of-fala-nova");
    fala.textContent = FALAS[qual][0];
    if (j) O.redesenhar();
  }
  function faltam() { return 3 - j.barras.length; }

  var historia = {
    montar: function (t, estado) {
      j = estado;
      t.classList.add("of-historia");
      t.querySelector("h2").textContent = "A primeira ponte";
      var pular = t.querySelector(".of-voltar");
      pular.replaceWith(pular = criarBotao("Pular", sair, "of-botao of-pular"));
      t.querySelector(".of-topo").appendChild(pular);
      var mago = criarElemento("img", "of-mago");
      mago.alt = ""; mago.src = "imagens/retratos/mago.webp";
      mago.onerror = function () { mago.remove(); };
      fala = criarElemento("p", "of-fala"); fala.setAttribute("aria-live", "polite");
      botao = criarBotao("", agir, "of-agir of-chama");
      j.mesa.replaceChildren(mago, fala, botao, j.mesa.querySelector(".of-testar") || criarElemento("span"));
      // a Oficina ainda mexe nos painéis dela: ficam guardados, fora da vista
      ["of-materiais", "of-ferramentas", "of-custo"].forEach(function (c) { if (!t.querySelector("." + c)) j.mesa.appendChild(guardado(c)); });
      dizer("chegada");
      setTimeout(function () { if (botao && botao.offsetParent) botao.focus({ preventScroll: true }); }, 450);
    },
    painel: function () {
      if (!botao) return;
      botao.textContent = FALAS[etapa] ? FALAS[etapa][1] : "";
      botao.hidden = !botao.textContent;
    },
    podePor: function (b, mesma) {
      var serve = oficinaGabarito(j.nivel).some(function (g) { return mesma(b, g); });
      if (!serve) fala.textContent = "Essa não ajuda aqui. Siga a mãozinha: comece numa chapa de ferro e solte no outro ponto.";
      return serve;
    },
    pos: function () { proxima(); },
    andando: function (firme) { dizer(firme ? "passando" : "indo"); },
    fim: function (ganhou) {
      if (!ganhou) { dizer("caiu"); botao.focus({ preventScroll: true }); return; }
      guardar();
      var c = criarElemento("div", "of-resultado of-ganhou of-fim-historia");
      c.setAttribute("role", "status");
      c.appendChild(criarElemento("h3", "font-display", "O moinho tem trigo!"));
      c.appendChild(criarElemento("p", "", "Você acabou de fazer engenharia de estruturas. As barras inclinadas empurram, o piso e a barra do meio puxam, e o triângulo não deixa a ponte mudar de forma."));
      c.appendChild(criarElemento("p", "of-res-dica", "É isso que você vai aprender aqui, reino por reino."));
      var bs = criarElemento("div", "of-res-botoes");
      bs.appendChild(criarBotao("Abrir o mapa", sair, "of-principal"));
      c.appendChild(bs);
      O.mostrarFolha(c, "of-folha-res");
    },
    sair: function () { sair(); }
  };
  function guardado(classe) {
    var d = criarElemento("div", classe + " of-guardado"); d.hidden = true;
    if (classe === "of-ferramentas") ["apagar", "desfazer", "limpar"].forEach(function (f) { d.appendChild(criarElemento("button", "of-f-" + f)); });
    if (classe === "of-custo") { d.appendChild(criarElemento("span", "of-custo-num")); d.appendChild(criarElemento("span", "of-barra")); }
    return d;
  }
  function proxima() {
    var n = faltam();
    dizer(n === 3 ? "barra1" : n <= 0 ? "pronta" : j.barras.some(function (b) { return b.x1 === b.x2; }) ? "barra3" : "barra2");
    if (n <= 0) { j.ajuda = false; O.redesenhar(); botao.focus({ preventScroll: true }); }
  }
  function agir() {
    if (typeof somTocar === "function") somTocar("clique");
    if (etapa === "chegada" || etapa === "pronta") O.testar();
    else if (etapa === "caiu") { var teclado = botao.matches(":focus-visible"); O.voltarAMontar(); j.ajuda = true; proxima(); if (teclado) j.tela.focus({ preventScroll: true }); }
  }
  function sair() {
    var volta = aoFim;
    guardar();
    aoFim = null; j = null; fala = null; botao = null; etapa = "";
    O.fechar();
    if (volta) volta();
  }
  function abrir(depois) { aoFim = depois || null; O.abrir(1, historia); }

  // devolve true se a história começou (e então ela chama `depois` no fim)
  function comecar(depois) {
    var pedida = /[?&]primeiraponte\b/.test(location.search);
    if (!pedida) {
      if (/[?&]semabertura\b/.test(location.search) || /^#professor/.test(location.hash)) return false;
      if (armazenamentoLer(CHAVE) || armazenamentoLer("borgestravel_guia")) return false;
      var e = obterEstadoJogo();
      if (e.xp > 0 || (e.runasComXP || []).length || O.resumo().feitos) return false;
    }
    abrir(depois);
    return true;
  }
  window.primeiraPonte = { abrir: abrir, comecar: comecar, etapa: function () { return etapa; } };
})();
