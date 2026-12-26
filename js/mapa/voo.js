/* voo.js — a câmera voa do mapa até o reino (e volta)
 *
 * Quem toca num reino vê o mapa se aproximar daquele lugar, as nuvens fecham e,
 * quando abrem, a pessoa já está na trilha do reino. Ao voltar, o mapa se afasta.
 * Só cuida do movimento: quem abre e fecha a trilha é o trilha-reino.js.
 *
 *   vooReino.ir(id, chegou)   voa e chama chegou(abrir) com as nuvens fechadas;
 *                             as nuvens só abrem quando chegou chamar abrir()
 *   vooReino.voltar(id)       o mapa recua até o tamanho normal
 *   vooReino.atravessar(fn)   da tela de abertura para o mapa; chama fn com
 *                             as nuvens fechadas
 *
 * Sem voo para quem pede menos movimento no aparelho ou no menu do jogo.
 * Para desfazer: tirar do index.html a linha deste arquivo e a do estilos/voo.css.
 */
(function () {
  "use strict";
  if (typeof document === "undefined" || !document.body.animate) return;
  var NUVEM = "imagens/mapa/nuvem.webp?fr=50", voando = null;
  // [x, y, tamanho, atraso, espelhada]: onde cada nuvem termina, em % da tela
  var NUVENS = [[18, 26, 1.0, 0, 0], [82, 22, 1.1, 40, 1], [50, 84, 1.3, 70, 0], [8, 72, 1.1, 110, 1], [94, 70, 1.05, 90, 0], [50, 14, 1.15, 140, 1], [50, 50, 1.5, 190, 0]];
  function parado() { return menosMovimento() || document.documentElement.classList.contains("ex-menos-movimento"); }
  function noite() { return document.documentElement.getAttribute("data-hora-reino") === "noite"; }

  function lugar(id) {
    var tile = document.querySelector('#lista-blocos [data-bloco-id="' + id + '"]');
    return tile && tile.querySelector(".mm-ilustra");
  }
  // no celular a lista muda de tamanho assim que o reino abre: guarda onde o
  // lugar estava no toque, e quem voa é uma cópia dele
  var tocado = null;
  document.addEventListener("click", function (ev) {
    var tile = ev.target && ev.target.closest && ev.target.closest("#lista-blocos [data-bloco-id]"), alvo = tile && tile.querySelector(".mm-ilustra");
    tocado = alvo ? { id: tile.getAttribute("data-bloco-id"), quadro: alvo.getBoundingClientRect(), desenho: alvo.cloneNode(true), hora: Date.now() } : null;
  }, true);

  function preparar(id) {
    var alvo = lugar(id), carta = alvo && alvo.closest(".mm-mapa"), copia = null, a, c, L = window.innerWidth, A = window.innerHeight;
    if (carta) {
      // mede a carta parada (com um reino aberto ela fica um pouco ampliada)
      carta.style.setProperty("transition", "none", "important");
      carta.style.setProperty("transform", "none", "important");
      a = alvo.getBoundingClientRect(); c = carta.getBoundingClientRect();
      carta.style.removeProperty("transform");
      void carta.offsetWidth;
      carta.style.removeProperty("transition");
    } else {
      if (tocado && tocado.id === id && Date.now() - tocado.hora < 1500) { a = tocado.quadro; copia = tocado.desenho; }
      else if (alvo) { a = alvo.getBoundingClientRect(); copia = alvo.cloneNode(true); }
      else return null;
      carta = criarElemento("div", "voo-lugar");
      carta.style.cssText = "left:" + a.left + "px;top:" + a.top + "px;width:" + a.width + "px;height:" + a.height + "px";
      copia.setAttribute("class", copia.getAttribute("class") + " voo-copia");
      carta.appendChild(copia);
      c = a;
    }
    if (a.bottom < 0 || a.top > A || !a.width) return null; // o lugar não está à vista
    var x = a.left + a.width / 2, y = a.top + a.height * 0.6, z = Math.min(5.2, Math.max(2.6, L * (copia ? 1.35 : 0.95) / a.width));
    return { tile: alvo && alvo.closest("[data-bloco-id]"), carta: carta, copia: !!copia, origem: (x - c.left).toFixed(1) + "px " + (y - c.top).toFixed(1) + "px", para: "translate(" + (L / 2 - x).toFixed(1) + "px," + (A * (copia ? 0.48 : 0.56) - y).toFixed(1) + "px) scale(" + z.toFixed(2) + ")" };
  }

  function ceu() {
    var c = criarElemento("div", "voo-ceu" + (noite() ? " voo-noite" : ""));
    c.setAttribute("aria-hidden", "true");
    c.appendChild(criarElemento("div", "voo-bruma"));
    NUVENS.forEach(function (n) {
      var i = new Image();
      i.src = NUVEM; i.alt = ""; i.className = "voo-nuvem";
      i.style.left = n[0] + "%"; i.style.top = n[1] + "%";
      i.dados = n;
      c.appendChild(i);
    });
    document.body.appendChild(c);
    return c;
  }
  function gesto(n, longe) {
    var t = "translate(-50%,-50%) " + (n[4] ? "scaleX(-1) " : "");
    return longe ? "translate(" + (n[0] - 50) * 1.5 + "vw," + (n[1] - 50) * 1.5 + "vh) " + t + "scale(" + n[2] * 1.9 + ")" : t + "scale(" + n[2] + ")";
  }
  // as nuvens fecham (de longe para o centro) ou abrem
  function nuvens(c, fechar, tempo, comBruma) {
    c.querySelectorAll(".voo-nuvem").forEach(function (i) {
      var n = i.dados, fora = { transform: gesto(n, true), opacity: 0 }, dentro = { transform: gesto(n, false), opacity: 1 };
      i.animate(fechar ? [fora, dentro] : [dentro, fora], { duration: tempo, delay: fechar ? n[3] : (190 - n[3]) * 0.6, fill: "both", easing: fechar ? "cubic-bezier(.3,.1,.3,1)" : "cubic-bezier(.5,0,.8,.6)" });
    });
    c.firstChild.animate(fechar ? [{ opacity: comBruma ? 0.86 : 0 }, { opacity: comBruma ? 0.86 : 0, offset: 0.35 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: tempo * (fechar ? 1.15 : 0.8), fill: "both", easing: "ease-in" });
  }

  function ir(id, chegou) {
    if (voando) { chegou(function () {}); return; }
    var p = parado() ? null : preparar(id);
    if (!p) { chegou(function () {}); return; }
    var c = ceu(), raiz = document.documentElement, feito = false;
    voando = c;
    raiz.classList.add("voo-ativo");
    if (p.tile) p.tile.classList.add("voo-alvo");
    if (p.copia) c.insertBefore(p.carta, c.querySelector(".voo-nuvem"));
    p.carta.style.transformOrigin = p.origem;
    var anda = p.carta.animate([{ transform: "none" }, { transform: p.para }], { duration: 1050, easing: "cubic-bezier(.55,.02,.6,1)", fill: "forwards" });
    if (p.copia) c.firstChild.animate([{ opacity: 0 }, { opacity: 0.86 }], { duration: 420, fill: "both" }); // esconde a lista que mudou de tamanho
    setTimeout(function () { nuvens(c, true, 620, p.copia); }, 330);
    function fim() {
      if (feito) return;
      feito = true;
      var abriu = false;
      function abrir() {
        if (abriu) return;
        abriu = true;
        anda.cancel();
        p.carta.style.transformOrigin = "";
        raiz.classList.remove("voo-ativo");
        if (p.tile) p.tile.classList.remove("voo-alvo");
        if (p.copia) p.carta.remove();
        setTimeout(function () { nuvens(c, false, 760); }, 120);
        setTimeout(function () { c.remove(); if (voando === c) voando = null; }, 1150);
      }
      setTimeout(abrir, 5000); // internet lenta: não prende ninguém nas nuvens
      chegou(abrir);
    }
    setTimeout(fim, 1100); // o relógio manda, mesmo se a aba ficar escondida
  }

  function voltar(id) {
    if (voando || parado()) return;
    requestAnimationFrame(function () { // depois que a página se arrumou sem o painel do reino
      var p = voando ? null : preparar(id);
      if (!p || p.copia) return; // no celular a lista só volta ao lugar
      var raiz = document.documentElement;
      raiz.classList.add("voo-ativo");
      p.carta.style.transformOrigin = p.origem;
      var anda = p.carta.animate([{ transform: p.para }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.2,.6,.2,1)" });
      function fim() { if (voando) return; p.carta.style.transformOrigin = ""; raiz.classList.remove("voo-ativo"); }
      anda.onfinish = fim; anda.oncancel = fim;
      setTimeout(fim, 1500); // aba escondida ou aparelho lento
    });
  }

  // a saída da tela de abertura: as nuvens fecham por cima de tudo, coberto()
  // troca o que está atrás, e elas abrem com a carta chegando de cima
  function atravessar(coberto) {
    if (voando || parado()) return false;
    var c = ceu(), feito = false;
    voando = c;
    c.classList.add("voo-frente");
    function troca() {
      if (feito) return;
      feito = true;
      coberto();
      var carta = document.querySelector("#lista-blocos .mm-mapa");
      setTimeout(function () {
        if (carta) carta.animate([{ transform: "scale(1.22)" }, { transform: "none" }], { duration: 1500, easing: "cubic-bezier(.16,.7,.2,1)" });
        nuvens(c, false, 950);
      }, 140);
      setTimeout(function () { c.remove(); if (voando === c) voando = null; }, 1400);
    }
    setTimeout(function () {
      nuvens(c, true, 620);
      c.firstChild.getAnimations().forEach(function (a) { a.finished.then(troca, troca); });
    }, 240);
    setTimeout(troca, 2600); // aba escondida: não prende ninguém nas nuvens
    return true;
  }

  window.vooReino = { ir: ir, voltar: voltar, atravessar: atravessar };
})();
