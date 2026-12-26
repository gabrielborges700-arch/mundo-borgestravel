/**
 * obras-mesa.js — a Mesa de Projeto em tela grande (par do estilos/obras-mesa.css)
 *
 * O desenho da obra fica sempre à vista enquanto se escolhe material e medida: no
 * computador, grande à esquerda, com as escolhas à direita; no celular e no tablet,
 * preso no alto, com o custo e o botão de erguer presos embaixo. Depois do teste, o
 * laudo toma o lugar das escolhas até a pessoa voltar à mesa.
 *
 * Aqui só se separa o que o obras.js já montou em grupos (o que se olha, o que se mexe
 * e o rodapé), sem criar nem trocar nada da obra. O obras.js chama arrumar(painel) ao
 * abrir a mesa. Tirar o <script> e o <link> devolve a mesa de antes.
 */
(function () {
  "use strict";
  function grupo(classe, partes) {
    var d = document.createElement("div");
    d.className = classe;
    partes.forEach(function (p) { if (p) d.appendChild(p); });
    return d;
  }

  function arrumar(painel) {
    var um = function (s) { return painel.querySelector(s); };
    var prancha = um("#ob-prancha"), erguer = um("#ob-erguer"), titulo = um("#ob-titulo");
    if (!prancha || !erguer || !titulo || painel.classList.contains("om")) return;
    var secoes = Array.prototype.slice.call(painel.querySelectorAll(".ob-secao"));
    var olhar = grupo("om-olhar", [grupo("om-vista", [prancha, um(".ob-guardia")]), um("#ob-medidores")]);
    var mexer = grupo("om-mexer", secoes.concat([grupo("om-rodape", [um("#ob-orcamento"), erguer]), um("#ob-laudo")]));
    titulo.insertAdjacentElement("afterend", grupo("om-corpo", [olhar, mexer]));
    painel.classList.add("om");

    // a apresentação da guardiã é longa; da primeira escolha em diante a fala é curta
    function escolheu(ev) {
      if (ev.type === "input" || ev.target.closest(".ob-carta")) painel.classList.add("om-escolhendo");
    }
    painel.addEventListener("click", escolheu);
    painel.addEventListener("input", escolheu);
    // no teste, o olhar volta para o desenho
    erguer.addEventListener("click", function () {
      painel.classList.remove("om-escolhendo");
      try { painel.scrollTo({ top: 0, behavior: menosMovimento() ? "auto" : "smooth" }); } catch (e) { painel.scrollTop = 0; }
    });
  }

  window.obrasMesa = { arrumar: arrumar };
})();
