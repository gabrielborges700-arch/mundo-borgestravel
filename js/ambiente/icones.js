/**
 * icones.js — ÍCONES DE GRAVURA NA MOLDURA (etapa 3 da auditoria, 16/12/2026)
 * O visual fica em estilos/icones.css. Carregar POR ÚLTIMO.
 *
 * O QUE ELE FAZ
 *  Troca os emojis da MOLDURA do site (barra de cima, botões da capa,
 *  títulos dos 7 reinos e da Ilha, menu de pausa) por ícones desenhados no
 *  mesmo traço de tinta do mapa. Dentro das runas e dos simuladores os
 *  emojis continuam (são conteúdo).
 *
 * COMO FUNCIONA (e por que nada quebra)
 *  - O emoji NÃO é apagado: vai para um <span class="ig-emoji"> escondido,
 *    e o ícone (SVG, aria-hidden) entra do lado. Assim o textContent do
 *    elemento continua igual (o gaveta.js compara títulos pelo texto).
 *  - Um MutationObserver repete a troca quando outro arquivo reescreve o
 *    texto (a chama 🔥 muda todo dia, o menu é montado ao abrir).
 *  - Tirar a linha deste arquivo e a do icones.css do index.html desfaz.
 */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";

  // Cada ícone: traço principal (d) e, se tiver, hachura mais fina (h). Grade 24×24.
  var DESENHOS = {
    livro: { d: "M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1z M12 6.5v13", h: "M5 9.5h4.5 M5 12.5h4.5 M5 15.5h3.5 M14.5 9.5H19 M14.5 12.5H19" },
    engrenagem: { d: "M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5z M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3 M5.3 5.3l2.1 2.1 M16.6 16.6l2.1 2.1 M5.3 18.7l2.1-2.1 M16.6 7.4l2.1-2.1" },
    chama: { d: "M12 21c-4 0-6.5-2.7-6.5-6 0-3.5 3-5.5 3.5-9 2 1.5 3 3 3 5 1-1 1.5-2.5 1.5-4 2.5 2 5 5 5 8 0 3.3-2.5 6-6.5 6z", h: "M12 21c-1.7 0-3-1.2-3-3 0-1.7 1.5-2.7 2-4.5 1.5 1.2 4 2.6 4 4.5 0 1.8-1.3 3-3 3z" },
    pergaminho: { d: "M7 4h11a2 2 0 0 1 2 2v1h-3 M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7 M7 4a2 2 0 0 1 2 2v14", h: "M11.5 9.5h4.5 M11.5 12.5h4.5 M11.5 15.5h3" },
    mapa: { d: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14", h: "M4.5 14l2-2 1.5.5 M16.5 9l1.5 1.5 2-1" },
    play: { d: "M8 5l11 7-11 7z", h: "M10 9v6" },
    som: { d: "M4 9h4l5-4v14l-5-4H4z M16 9l5 6 M21 9l-5 6" },
    musica: { d: "M9 18V5l11-2v13 M9 18a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0z M20 16a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0z", h: "M9 8.5l11-2" },
    ampulheta: { d: "M6 3h12 M6 21h12 M7.5 3c0 5 9 5 9 9s-9 4-9 9 M16.5 3c0 5-9 5-9 9s9 4 9 9", h: "M10 18.5h4 M11 7.5h2" },
    letra: { d: "M3 19l5-14 5 14 M5 14h6 M21 19v-6a3 3 0 0 0-6 0 M21 15.5h-3a2 1.8 0 1 0 0 3.5h3" },
    oculos: { d: "M3 14a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0z M14 14a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0z M10 14c.7-1 3.3-1 4 0 M3.3 12.5L5 7 M20.7 12.5L19 7" },
    cartas: { d: "M9 3h10v15H9z M5.5 6.5L9 6 M5.5 6.5l2 14 9-1.3", h: "M11.5 7h5 M11.5 10h5 M14 13.5l-1 1.5 1 1.5 1-1.5z" },
    escudo: { d: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z", h: "M9 9l1 6 M12 8v7.5 M15 9l-1 6" },
    chave: { d: "M14.5 9.5a4 4 0 1 0-1.4 3L21 20.5 M17.5 17l2-2 M19.3 18.8l1.6-1.6", h: "M9 7.5a1.2 1.2 0 1 0 0 2.4" },
    capelo: { d: "M2 9l10-5 10 5-10 5z M6 11v5c3 2 9 2 12 0v-5 M22 9v6" },
    lixeira: { d: "M4 6h16 M9 6V4h6v2 M6 6l1 14h10l1-14", h: "M10 10v6.5 M14 10v6.5" },
    // os 7 reinos e a Ilha
    reino0: { d: "M6 21V11a6 6 0 0 1 12 0v10 M3 21h18 M9.5 21v-8.5a2.5 2.5 0 0 1 5 0V21", h: "M6 13h3.5 M14.5 13H18 M6 16.5h3.5 M14.5 16.5H18" },
    reino1: { d: "M3 20v-8l5-4 5 4v8 M13 20v-6l4-3 4 3v6 M2 20h20 M6.5 20v-4h3v4 M10 9.6V6h2v5.2", h: "M15.5 16h3" },
    reino2: { d: "M3 20V9h5v11 M8 20V5h6v15 M14 20v-8h7v8 M2 20h20", h: "M10 8h2 M10 11h2 M10 14h2 M5 12h1 M5 15h1 M17 15h1.5" },
    reino3: { d: "M12 3v15 M12 5L4 15 M12 5l8 10 M12 8.5L7 15 M12 8.5l5 6.5 M2 15h20 M2 18h20" },
    reino4: { d: "M3 13.5h18v3H3z M6 16.5V21 M18 16.5V21 M12 3.5V10 M9.5 7.5L12 10l2.5-2.5", h: "M5 15h1.5 M9 15h1.5 M13 15h1.5 M17 15h1.5" },
    reino5: { d: "M2.5 18h19 M5 18l3-8h8l3 8 M8 10l4 8 4-8", h: "M4 20.5h2 M18 20.5h2 M5 18v2.5 M19 18v2.5" },
    reino6: { d: "M4 21V8h2v2h2V8h2v2h4V8h2v2h2V8h2v13 M2.5 21h19 M10 21v-4.5a2 2 0 0 1 4 0V21", h: "M6.5 13h1.5 M16 13h1.5 M7 3v5 M7 3l3 1-3 1" },
    ilha: { d: "M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4 3 5v4h8v-4c1.7-1 3-2.5 3-5a7 7 0 0 0-7-7z M8.5 10.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z M12.5 10.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z", h: "M10.5 16v3 M13.5 16v3" },
  };

  // Emoji da moldura → ícone (o ⚙️ do Reino NEXUS é decidido pelo reino, não por aqui)
  var POR_EMOJI = {
    "📖": "livro", "⚙️": "engrenagem", "⚙": "engrenagem", "🔥": "chama", "📜": "pergaminho",
    "🗺️": "mapa", "🗺": "mapa", "▶": "play", "🔇": "som", "🎵": "musica", "🐢": "ampulheta",
    "🔠": "letra", "👓": "oculos", "🃏": "cartas", "🐉": "escudo", "🔑": "chave",
    "👩‍🏫": "capelo", "🗑️": "lixeira", "🗑": "lixeira",
  };

  // Onde trocar. Títulos dos reinos usam o ícone do reino (data-bloco-id)
  var ALVOS = [
    "#botao-cronica-hero", "#botao-atlas-hero", "#botao-diario", ".ex-botao-menu",
    "#chama-forjador", ".ex-menu-item", ".ex-reiniciar", ".ex-menu .ex-titulo, .ex-menu h2",
  ].join(",");
  var TITULOS = "#lista-blocos .titulo-reino";

  var EMOJI_INICIAL = /^(\s*)(👩‍🏫|[☀-➿▶]️?|[\uD83C-\uD83E][\uDC00-\uDFFF]️?)\s?/;

  function desenhar(nome) {
    var dados = DESENHOS[nome];
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "icone-gravura");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", dados.d);
    svg.appendChild(p);
    if (dados.h) {
      var h = document.createElementNS(NS, "path");
      h.setAttribute("d", dados.h);
      h.setAttribute("class", "ig-hachura");
      svg.appendChild(h);
    }
    return svg;
  }

  // Acha o primeiro texto do elemento que começa com emoji (fora de um ícone já trocado)
  function primeiroTexto(el) {
    var andar = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var no;
    while ((no = andar.nextNode())) {
      if (no.parentNode.closest && no.parentNode.closest(".ig-emoji")) continue;
      if (no.nodeValue.trim()) return no;
    }
    return null;
  }

  function trocar(el, nomeForcado) {
    var texto = primeiroTexto(el);
    if (!texto) return;
    var m = texto.nodeValue.match(EMOJI_INICIAL);
    if (!m) return;
    var nome = nomeForcado || POR_EMOJI[m[2]];
    if (!nome || !DESENHOS[nome]) return;
    // o emoji fica escondido (o texto do elemento não muda) e o ícone entra no lugar
    var guarda = document.createElement("span");
    guarda.className = "ig-emoji";
    guarda.textContent = m[0].slice(m[1].length);
    var resto = texto.nodeValue.slice(m[0].length);
    var pai = texto.parentNode;
    if (m[1]) pai.insertBefore(document.createTextNode(m[1]), texto);
    pai.insertBefore(guarda, texto);
    pai.insertBefore(desenhar(nome), texto);
    texto.nodeValue = resto;
    el.classList.add("ig-com-icone");
  }

  function nomeDoReino(titulo) {
    // o número vem do próprio título ("Bloco 3 — ..."); sem número é a Ilha
    var n = (titulo.textContent || "").match(/Bloco\s+(\d)/);
    if (n) return DESENHOS["reino" + n[1]] ? "reino" + n[1] : null;
    return /Ilha/.test(titulo.textContent || "") ? "ilha" : null;
  }

  var agendado = false;
  function varrer() {
    agendado = false;
    document.querySelectorAll(ALVOS).forEach(function (el) { trocar(el); });
    document.querySelectorAll(TITULOS).forEach(function (el) { trocar(el, nomeDoReino(el)); });
  }
  function agendar() {
    if (agendado) return;
    agendado = true;
    (window.requestAnimationFrame || setTimeout)(varrer);
  }

  function iniciar() {
    varrer();
    if (typeof MutationObserver === "function") {
      new MutationObserver(agendar).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(iniciar, 0); });
  else iniciar();

  window.iconesGravura = { desenhar: desenhar, varrer: varrer };
})();
