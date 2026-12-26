/**
 * ambiente/colecoes.js — ÁLBUM E BESTIÁRIO COM FOTO
 *
 * 1. Cada carta do Álbum que já foi ganha mostra o experimento de bancada da runa
 *    (imagens/capas/carta-<runa>.webp) no lugar do emblema.
 * 2. Cada vilão do Bestiário aparece de corpo inteiro, com a mesma figura do duelo;
 *    enquanto não for vencido, só a sombra dele.
 * 3. O baú de um reino concluído se abre de verdade (dez quadros de uma cena em 3D)
 *    e o selo de cera sai de dentro dele; os mesmos selos aparecem no menu de pausa.
 * Quem chama é o jogo-extra.js, na hora de montar cada carta. Se a foto não
 * carregar, volta o emblema. Tirar este arquivo do index.html também volta.
 */
(function () {
  "use strict";
  var V = "?fr=50";
  var FIGURA = { bloco0: "duende", bloco1: "bruxa", bloco2: "ogro", bloco3: "aranha", bloco4: "gargula", bloco5: "troll", bloco6: "dragao" };

  function foto(src, classe, w, h, dono, marca) {
    var img = document.createElement("img");
    img.className = classe; img.alt = ""; img.loading = "lazy"; img.decoding = "async"; img.width = w; img.height = h;
    img.addEventListener("error", function () { dono.classList.remove(marca); img.remove(); });
    img.src = src + V;
    dono.classList.add(marca);
    return img;
  }
  function carta(el, id, lida) {
    if (!lida || typeof CAPAS_RUNAS === "undefined" || !CAPAS_RUNAS[id]) return;
    var icone = el.querySelector(".ex-carta-icone");
    if (icone) el.insertBefore(foto("imagens/capas/carta-" + id + ".webp", "cl-foto", 300, 240, el, "cl-carta"), icone);
  }
  function fera(el, bloco) {
    var icone = el.querySelector(".ex-fera-icone"), quem = FIGURA[bloco];
    if (!icone || !quem) return;
    var nicho = document.createElement("span"); nicho.className = "cl-nicho"; nicho.setAttribute("aria-hidden", "true");
    nicho.appendChild(foto("imagens/duelo/" + quem + "-calmo.webp", "cl-fera-foto", 400, 400, el, "cl-fera"));
    el.insertBefore(nicho, icone);
  }
  // o baú: só troca o desenho depois que as duas fotos chegaram
  function bau(cena, bloco) {
    if (!cena) return;
    var falta = 2, tira = new Image(), selo = new Image();
    function chegou() {
      if (--falta) return;
      var pano = document.createElement("span"); pano.className = "cl-bau"; pano.style.backgroundImage = 'url("' + tira.src + '")';
      selo.className = "cl-bau-selo"; selo.alt = "";
      cena.appendChild(pano); cena.appendChild(selo);
      cena.classList.add("cl-com-bau");
    }
    tira.onload = selo.onload = chegou;
    tira.src = "imagens/bau/abrindo.webp" + V;
    selo.src = "imagens/bau/selo-" + bloco + ".webp" + V;
  }
  // a cera de cada cor, no lugar da bolinha do menu de pausa
  function selo(botao, id) {
    var img = foto("imagens/bau/selo-" + id + ".webp", "cl-selo", 40, 40, botao, "cl-com-selo");
    botao.insertBefore(img, botao.firstChild);
  }
  window.colecoesReino = { carta: carta, fera: fera, bau: bau, selo: selo };
})();
