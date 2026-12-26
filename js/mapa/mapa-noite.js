/* mapa-noite.js — a noite de verdade no mapa
 *
 * Quando o relógio do reino marca noite, troca as fotos do dia pelas mesmas
 * cenas fotografadas ao luar, com lampiões na estrada e janelas acesas
 * (imagens/mapa/*-noite.webp). As fotos da noite só são baixadas quando
 * escurece. O medalhão do sol e da lua vira um botão: um toque troca dia e noite.
 *
 *   mapaNoite.trocar()   dia <-> noite (o que o toque no medalhão faz)
 *
 * Se alguma foto da noite não carregar, o mapa segue como antes, com o véu azul.
 * O visual fica em estilos/mapa-noite.css. Para desfazer: tirar do index.html
 * a linha deste arquivo e a do CSS.
 */
(function () {
  "use strict";
  if (!window.mapaReal || !window.relogioReino) return;
  var PASTA = "imagens/mapa/", VERSAO = "?fr=49", raiz = document.documentElement, situacao = "nada"; // nada, baixando, pronta, falhou
  var grande = window.matchMedia("(min-width: 1024px)");
  function noite() { return raiz.getAttribute("data-hora-reino") === "noite"; }

  function tudo() { return ["bloco0", "bloco1", "bloco2", "bloco3", "bloco4", "bloco5", "bloco6", "ilha", "pas", grande.matches ? "carta" : "trilha"]; }
  function baixar(nomes, pronto, falhou) {
    var faltam = nomes.length, caiu = false;
    nomes.forEach(function (n) {
      var im = new Image();
      im.onload = function () { if (!--faltam && !caiu) pronto(); };
      im.onerror = function () { if (!caiu) { caiu = true; falhou(); } };
      im.src = PASTA + n + "-noite.webp" + VERSAO;
    });
  }
  function vestir() {
    raiz.classList.toggle("mn-noite", situacao === "pronta" && noite());
    if (situacao !== "pronta") return;
    // a foto da noite entra por cima da foto do dia, no mesmo lugar
    document.querySelectorAll("#lista-blocos .mr-foto, #lista-blocos .mr-pas").forEach(function (f) {
      var prox = f.nextElementSibling;
      if (prox && prox.classList.contains("mn-foto")) return;
      var n = f.cloneNode(false);
      n.setAttribute("href", f.getAttribute("href").replace(".webp", "-noite.webp"));
      n.setAttribute("class", "mn-foto");
      f.after(n);
    });
    vagalumes();
  }
  // meia dúzia de vaga-lumes perto das árvores da carta
  function vagalumes() {
    var veu = document.querySelector("#lista-blocos .rr-veu-carta");
    if (!veu || veu.firstChild) return;
    [[31, 72], [22, 56], [47, 84], [58, 62], [70, 74], [39, 40], [12, 40], [64, 34]].forEach(function (p, i) {
      var v = criarElemento("i", "mn-vagalume");
      v.style.cssText = "left:" + p[0] + "%;top:" + p[1] + "%;animation-delay:" + -i * 1.7 + "s,-" + i * 0.6 + "s";
      veu.appendChild(v);
    });
  }
  function conferir() {
    if (noite() && situacao === "nada") {
      situacao = "baixando";
      baixar(tudo(),
        function () { situacao = "pronta"; vestir(); }, function () { situacao = "falhou"; });
    }
    vestir();
  }

  function trocar() {
    var alvo = noite() ? "dia" : "noite", r = window.relogioReino;
    function muda() {
      r.definir(alvo === r.periodoDaHora(new Date().getHours()) ? null : alvo);
      vestir();
    }
    function comPassagem() {
      if (!document.startViewTransition || menosMovimento()) { muda(); return; }
      var passa = document.startViewTransition(muda), nada = function () {};
      passa.ready.catch(nada); passa.finished.catch(nada); // outro toque no meio só corta a passagem
    }
    if (alvo === "noite" && situacao === "nada") {
      // baixa antes, para a noite cair de uma vez só
      situacao = "baixando";
      baixar(tudo(),
        function () { situacao = "pronta"; comPassagem(); }, function () { situacao = "falhou"; comPassagem(); });
    } else comPassagem();
    if (typeof somTocar === "function") somTocar("clique");
    mostrarToast(alvo === "noite" ? "Anoiteceu no reino. Toque na lua para o dia voltar." : "Amanheceu no reino. Toque no sol para ver a noite.", alvo === "noite" ? "🌙" : "☀️");
  }
  document.addEventListener("click", function (ev) {
    if (ev.target.closest && ev.target.closest(".rr-medalhao")) trocar();
  });
  // girou o tablet ou abriu a janela: a outra carta também precisa vir
  if (grande.addEventListener) grande.addEventListener("change", function () { if (situacao === "pronta") baixar([grande.matches ? "carta" : "trilha"], function () {}, function () { situacao = "falhou"; vestir(); }); });

  new MutationObserver(conferir).observe(raiz, { attributes: true, attributeFilter: ["data-hora-reino"] });
  depoisDeRodar("aposRenderizarBlocos", conferir);
  window.mapaNoite = { trocar: trocar, situacao: function () { return situacao; } };
  document.querySelectorAll(".rr-medalhao").forEach(function (m) { m.remove(); }); // volta como botão
  window.relogioReino.decorar();
  conferir();
})();
