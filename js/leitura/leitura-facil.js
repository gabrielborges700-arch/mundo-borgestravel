/**
 * leitura-facil.js — LEITURA FÁCIL (F5, 11/12/2026)
 *
 * Um modo para quem se cansa lendo (dislexia, TDAH, vista cansada...).
 * Ligado, ele muda SÓ onde tem texto para ler: runas, Crônica, Mago,
 * Diário, glossário, Atlas e as janelas de perguntas (Julgamentos, Sprint
 * e Torre). Nelas:
 *   - a letra vira uma letra simples, sem enfeite (Verdana; no Android, a
 *     Roboto): letras que já vêm no aparelho, nada novo para baixar;
 *   - entra mais espaço entre as linhas, as palavras e os parágrafos;
 *   - sai o itálico (texto inclinado) e a capitular (a letra grande
 *     decorada do começo do texto).
 * O fundo de pergaminho, o mapa, a capa, os títulos do site e os
 * simuladores continuam como sempre.
 *
 * ONDE SE LIGA E DESLIGA
 *   - no botão "Aa" do alto da janela da runa (ao lado do ☆ e do ✕);
 *   - no item "👓 Leitura fácil" do menu ⚙️ (jogo-extra.js).
 * A escolha fica salva no navegador (chave borgestravel_leitura_facil).
 *
 * COMO FUNCIONA: este arquivo só põe ou tira a classe "leitura-facil" no
 * <html>. Todo o visual está em estilos/leitura-facil.css.
 * Carregar DEPOIS do livro.js: o botão entra depois que o livro se monta.
 */
(function () {
  "use strict";

  var CHAVE = "borgestravel_leitura_facil";
  var raiz = document.documentElement;

  function ligada() {
    return raiz.classList.contains("leitura-facil");
  }

  // Liga (true) ou desliga (false), guarda a escolha e acerta os botões "Aa"
  function ligar(valor) {
    var ligado = !!valor;
    raiz.classList.toggle("leitura-facil", ligado);
    armazenamentoGravar(CHAVE, ligado ? "1" : "0");
    var botoes = document.querySelectorAll(".botao-leitura-facil");
    for (var i = 0; i < botoes.length; i++) botoes[i].setAttribute("aria-pressed", ligado ? "true" : "false");
    return ligado;
  }

  function alternar() {
    return ligar(!ligada());
  }

  // Quem ligou da última vez já encontra o modo ligado
  if (armazenamentoLer(CHAVE) === "1") raiz.classList.add("leitura-facil");

  // Botão "Aa" na janela da runa (e da runa negra), logo antes do título.
  // A posição (ao lado do ☆ e do ✕) fica no CSS.
  function colocarBotao() {
    var painel = document.querySelector("#modal-overlay .painel-leitura");
    if (!painel || painel.querySelector(".botao-leitura-facil")) return;
    var botao = document.createElement("button");
    botao.type = "button";
    botao.id = "botao-leitura-facil";
    botao.className = "btn-gotico botao-leitura-facil";
    botao.textContent = "Aa";
    botao.setAttribute("aria-label", "Leitura fácil (Aa)");
    botao.setAttribute("aria-pressed", ligada() ? "true" : "false");
    botao.title = "Leitura fácil: letra simples, mais espaço, sem itálico";
    botao.addEventListener("click", alternar);
    var titulo = painel.querySelector(":scope > h2");
    painel.insertBefore(botao, titulo || painel.firstChild);
  }

  depoisDeRodar("abrirModalRuna", colocarBotao);
  depoisDeRodar("abrirModalRunaNegra", colocarBotao);

  // Para o menu ⚙️ (jogo-extra.js) e para os testes
  window.leituraFacil = { ligada: ligada, ligar: ligar, alternar: alternar };
})();
