/**
 * laboratorio.js — o simulador da runa em tela grande (par do estilos/laboratorio.css)
 *
 * Na página "Simulador" do livro, a foto da capa dá lugar à bancada: no computador a
 * janela alarga e o desenho fica grande à esquerda, com os controles à direita; no
 * celular e no tablet o desenho usa a largura toda e fica preso no alto, à vista,
 * enquanto se mexe nos controles.
 *
 * Aqui só se separa o que já existe em dois grupos (o que se olha e o que se mexe), sem
 * criar nem trocar nada do simulador. O resto é CSS, e só vale na página do simulador.
 * Carregar DEPOIS do livro.js. Tirar o <script> e o <link> devolve a página de antes.
 */
(function () {
  "use strict";
  // o que se olha: a cena, a legenda, os números, o veredito
  var CENA = ".sv-palco, .sv-caixa-cena", OLHAR = ".sv-legenda, .sr-mostrador, .sim-mostrador, .sr-veredito, .sim-veredito";
  // o que se lê com calma, embaixo das duas colunas
  var PE = ".rc-passos, .sr-nota";

  function grupo(classe) { var d = document.createElement("div"); d.className = classe; return d; }

  function montar() {
    var painel = document.querySelector("#modal-overlay .painel-leitura.livro"), sim = painel && painel.querySelector(':scope > .sim-painel[data-livro-pg="simulador"]');
    if (!sim || painel.classList.contains("lab")) return;
    var corpo = sim.querySelector(":scope > div"), cena = corpo && corpo.querySelector(":scope > .sv-palco, :scope > .sv-caixa-cena");
    if (!cena) return; // simulador sem cena: fica a página de sempre
    var filhos = Array.prototype.slice.call(corpo.children), esq = grupo("lab-olhar"), dir = grupo("lab-mexer"), pe = grupo("lab-pe");
    filhos.forEach(function (el, i) {
      el.style.setProperty("--lab-vez", i + 1); // no celular tudo volta à ordem original
      (el.matches(CENA) || el.matches(OLHAR) ? esq : el.matches(PE) ? pe : dir).appendChild(el);
    });
    esq.insertBefore(cena, esq.firstChild);
    corpo.classList.add("lab-corpo"); cena.classList.add("lab-cena");
    [esq, dir, pe].forEach(function (g) { if (g.children.length) corpo.appendChild(g); });
    painel.classList.add("lab");
  }

  ["abrirModalRuna", "abrirModalRunaNegra"].forEach(function (f) { if (typeof window[f] === "function") depoisDeRodar(f, montar); });
})();
