/**
 * ambiente/capas-runas.js — A CAPA DE CADA RUNA
 *
 * No livro, a faixa do alto mostra o experimento de bancada da runa aberta, com uma
 * frase embaixo (js/dados/capas-runas.js). Na lista do reino, cada carta ganha a
 * mesma foto em miniatura. Se a foto não carregar, fica a paisagem do reino, e a
 * carta fica como sempre foi. Tirar esta linha do index.html volta ao que era antes.
 */
(function () {
  "use strict";
  if (typeof CAPAS_RUNAS === "undefined") return;
  var PASTA = "imagens/capas/", V = "?fr=49";

  function foto(id, mini, pronta) {
    var img = document.createElement("img");
    img.className = "cr-foto"; img.alt = ""; img.decoding = "async";
    if (mini) img.loading = "lazy";
    img.addEventListener("load", function () { if (pronta) pronta(); });
    img.addEventListener("error", function () { var pai = img.closest(".cr-mini"); (pai || img).remove(); });
    img.width = mini ? 480 : 1280; img.height = mini ? 105 : 280;
    img.src = PASTA + (mini ? "mini-" : "") + id + ".webp" + V;
    return img;
  }

  // Chamado pelo pintura.js quando ele põe a faixa do livro
  function noLivro(faixa, id) {
    if (!CAPAS_RUNAS[id]) return;
    if (typeof CAPAS_RUNAS_FOCO !== "undefined" && id in CAPAS_RUNAS_FOCO) faixa.style.setProperty("--cr-foco", CAPAS_RUNAS_FOCO[id] + "%");
    faixa.appendChild(foto(id, false, function () {
      faixa.classList.add("cr-pronta");
      if (!faixa.isConnected || faixa.nextElementSibling && faixa.nextElementSibling.classList.contains("cr-legenda")) return;
      var p = document.createElement("p");
      p.className = "cr-legenda font-body"; p.textContent = CAPAS_RUNAS[id];
      faixa.insertAdjacentElement("afterend", p);
    }));
  }

  function nasCartas() {
    document.querySelectorAll(".lista-runas .espada-card:not(.cr-carta)").forEach(function (carta) {
      var n = carta.querySelector(".runa-numero"), id = n && n.textContent.trim();
      if (!CAPAS_RUNAS[id]) return;
      var div = document.createElement("div");
      div.className = "cr-mini"; div.setAttribute("aria-hidden", "true");
      div.appendChild(foto(id, true));
      carta.classList.add("cr-carta");
      carta.insertBefore(div, carta.firstChild);
    });
  }
  window.capasRunas = { noLivro: noLivro, nasCartas: nasCartas };
  if (typeof depoisDeRodar === "function") depoisDeRodar("aposRenderizarBlocos", nasCartas);
})();
