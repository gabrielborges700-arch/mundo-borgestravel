/**
 * oraculo.js — A BASE DO MAGO AURELIUS (Fase 7; enxugado na etapa O3b, 11/12/2026)
 *
 * O Mago é feito de 2 arquivos:
 *  - este, que guarda o que é comum: a conversa desta visita (chatAberto,
 *    historicoChat), a saudação, as curiosidades gerais e o lugar dele na
 *    tela (#oraculo-container, no canto de baixo);
 *  - o grimorio.js, que desenha o botão e o balão de conversa e acha as
 *    respostas no banco de perguntas (js/dados/grimorio-dados.js).
 *
 * Tudo funciona sem IA e sem servidor: o site é 100% estático, e uma chave
 * de API secreta não pode ficar num arquivo público. (O Mago antigo, que
 * respondia por palavra-chave, saiu na etapa O3b: o grimorio.js já tinha
 * tomado o lugar dele.)
 */

// Fatos curtos (as linhas que começam com "- ") do grande texto de
// curiosidades (js/dados/cronica-fundadora.js): o grimorio.js conta um deles
// quando as curiosidades da própria runa acabam.
function extrairFatosCuriosidade() {
  return CURIOSIDADES_DIVERSOES
    .split("\n")
    .filter((linha) => linha.trim().startsWith("- "))
    .map((linha) => linha.trim().replace(/^- /, ""));
}

const FATOS_CURIOSIDADE = extrairFatosCuriosidade();

const SAUDACAO_INICIAL =
  "Saudações, aprendiz de construtor! Eu sou o Mago Aurelius. Que enigmas estruturais de forças, materiais ou pontes você quer resolver hoje?";

// ---------- O Mago na tela ----------

// A conversa vale só para esta visita (nada é salvo)
let chatAberto = false;
let historicoChat = [{ autor: "mago", texto: SAUDACAO_INICIAL }];

function montarOraculo() {
  const container = document.createElement("div");
  container.id = "oraculo-container";
  // z-index 60: o Mago fica disponível enquanto a criança lê uma runa, o Diário
  // ou uma missão (véus z 50) — no celular esses modais reservam espaço embaixo
  // pra ele não cobrir o texto (tema-8-progresso.css, seção 30). Fica ABAIXO das provas
  // cronometradas e do certificado (70), da Crônica (80) e do portal (90).
  container.style.cssText = "position: fixed; bottom: 1rem; right: 1rem; z-index: 60; display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem;";
  document.body.appendChild(container);

  renderizarOraculo();
}

// Desenha o Mago dentro do #oraculo-container (o botão ou o balão aberto).
// O grimorio.js troca esta função pela dele; sem o grimorio.js, o Mago
// simplesmente não aparece.
function renderizarOraculo() {}

document.addEventListener("DOMContentLoaded", montarOraculo);
