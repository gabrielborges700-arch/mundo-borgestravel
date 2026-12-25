/**
 * emblemas.js — TROCA OS EMOJIS POR DESENHOS PRÓPRIOS (visual novo)
 * Os desenhos moram em emblemas-1.js, emblemas-2.js e emblemas-3.js; o visual, em
 * estilos/emblemas.css. A barra de cima e os títulos dos reinos continuam com os
 * ícones de gravura do icones.js.
 *
 * COMO FUNCIONA (e por que nada quebra)
 *  - Nos dados e no resto do código os emojis continuam escritos normalmente.
 *  - Aqui, cada emoji que aparece na página vira <emblema-reino>: o emoji fica
 *    guardado lá dentro, escondido, e o desenho aparece. O textContent não muda.
 *  - As peças têm nome próprio (emblema-reino, e não span) para nenhum estilo do
 *    site pegar nelas sem querer.
 *  - Emoji sem desenho continua sendo emoji. Tirar as linhas dos emblemas do
 *    index.html desfaz tudo.
 */
(function () {
  "use strict";
  var DESENHOS = window.emblemasDesenhos;
  if (!DESENHOS || !document.createTreeWalker) return;

  var NS = "http://www.w3.org/2000/svg";
  var CORES = {
    o: "#e2b23e", l: "#a9762a", v: "#bf3328", w: "#7a1f1f", p: "#f3e3bb", b: "#fffaea",
    t: "#3b2413", m: "#8a5a30", M: "#cf9a5e", c: "#a39c90", C: "#dcd8cc", g: "#77808c",
    a: "#3f78b8", A: "#a5d6ee", n: "#3d3270", r: "#7f56a8", e: "#5a8f3c", E: "#a9cc6e",
    j: "#e8822c", J: "#ffd662", k: "#f1c396", K: "#c98a5b", s: "#f29aa8", x: "none",
  };

  // "O16 16 9" → círculo e "R4 4 10 6" → retângulo
  function tracado(d) {
    return d.replace(/O([\d.]+) ([\d.]+) ([\d.]+)/g, function (_, x, y, r) {
      return "M" + (x - r) + " " + y + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0z";
    }).replace(/R([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)/g, "M$1 $2h$3v$4h-$3z");
  }
  function miolo(emoji) {
    return DESENHOS[emoji].split("|").map(function (camada) {
      var semTraco = camada.charAt(0) === "-", cor = camada.charAt(semTraco ? 1 : 0), d = camada.slice(semTraco ? 2 : 1).trim();
      return '<path d="' + tracado(d) + '" fill="' + CORES[cor] + '"' + (semTraco ? ' stroke="none"' : "") + "/>";
    }).join("");
  }

  // Um molde de cada desenho fica guardado uma vez só; a página usa cópias leves (<use>)
  var guarda = null, numero = {}, total = 0;
  function molde(emoji) {
    if (numero[emoji]) return numero[emoji];
    if (!guarda) {
      guarda = document.createElementNS(NS, "svg");
      guarda.setAttribute("class", "emblemas-moldes");
      guarda.setAttribute("aria-hidden", "true");
      guarda.setAttribute("width", "0");
      guarda.setAttribute("height", "0");
      document.body.appendChild(guarda);
    }
    var s = document.createElementNS(NS, "symbol"), id = "emblema-" + ++total;
    s.setAttribute("id", id);
    s.setAttribute("viewBox", "0 0 32 32");
    s.innerHTML = miolo(emoji);
    guarda.appendChild(s);
    return (numero[emoji] = id);
  }

  function peca(emoji, escrito) {
    var el = document.createElement("emblema-reino"), texto = document.createElement("emblema-texto");
    texto.textContent = escrito;
    var svg = document.createElementNS(NS, "svg"), use = document.createElementNS(NS, "use"), halo;
    svg.setAttribute("viewBox", "0 0 32 32");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    use.setAttribute("href", "#" + molde(emoji));
    // a mesma figura por baixo, com traço grosso e claro: em fundo escuro vira um contorno de papel
    halo = use.cloneNode(false);
    halo.setAttribute("class", "emblema-halo");
    svg.appendChild(halo);
    svg.appendChild(use);
    el.appendChild(texto);
    el.appendChild(svg);
    return el;
  }

  // Um padrão que acha qualquer emoji da coleção (os mais compridos primeiro)
  var chaves = Object.keys(DESENHOS).sort(function (a, b) { return b.length - a.length; });
  var limpo = function (e) { return e.replace(/\uFE0F/g, ""); };
  var porLimpo = {};
  chaves.forEach(function (c) { porLimpo[limpo(c)] = c; });
  var ACHA = new RegExp("(?:" + Object.keys(porLimpo).sort(function (a, b) { return b.length - a.length; }).map(function (c) {
    return c.split("").map(function (l) { return l === "\u200D" ? "\\uFE0F?\\u200D" : l; }).join("");
  }).join("|") + ")(?:\\uFE0F|\\uD83C[\\uDFFB-\\uDFFF])?", "g");
  // Estes sinais só são emoji quando vêm com a marca \uFE0F; sozinhos são letra comum
  var SO_COM_MARCA = /^[\u2194-\u21AA\u2B07\u27BF\u2B55]$/;

  // Onde não mexer: campos de escrever, desenhos SVG, código e o que o icones.js já cuida
  var FORA = "script,style,textarea,input,select,option,title,svg,canvas,emblema-reino,.ig-emoji,.ig-com-icone,[contenteditable],#lista-blocos .titulo-reino," +
    "#botao-cronica-hero,#botao-atlas-hero,#botao-diario,.ex-botao-menu,#chama-forjador,.ex-menu-item,.ex-reiniciar";

  function trocarTexto(no) {
    var t = no.nodeValue, pai = no.parentElement;
    ACHA.lastIndex = 0;
    if (!pai || !ACHA.test(t) || pai.closest(FORA)) return;
    var pedaco = document.createDocumentFragment(), fim = 0, m;
    ACHA.lastIndex = 0;
    while ((m = ACHA.exec(t))) {
      if (SO_COM_MARCA.test(m[0])) continue;
      var chave = porLimpo[limpo(m[0])] || porLimpo[limpo(m[0]).replace(/\uD83C[\uDFFB-\uDFFF]$/, "")];
      if (!chave) continue;
      if (m.index > fim) pedaco.appendChild(document.createTextNode(t.slice(fim, m.index)));
      pedaco.appendChild(peca(chave, m[0]));
      fim = m.index + m[0].length;
    }
    if (!fim) return;
    if (fim < t.length) pedaco.appendChild(document.createTextNode(t.slice(fim)));
    // numa fila (flex/grid) o texto inteiro era uma peça só: continua sendo
    if (pedaco.childNodes.length > 1 && t.trim() && /flex|grid/.test(getComputedStyle(pai).display)) {
      var linha = document.createElement("emblema-linha");
      linha.appendChild(pedaco);
      pedaco = linha;
    }
    pai.replaceChild(pedaco, no);
  }

  function varrer(raiz) {
    if (raiz.nodeType === 3) return trocarTexto(raiz);
    if (raiz.nodeType !== 1 || /^(SCRIPT|STYLE|svg|EMBLEMA-REINO)$/.test(raiz.nodeName)) return;
    var andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), no, lista = [];
    while ((no = andar.nextNode())) if (no.nodeValue.length && (ACHA.lastIndex = 0, ACHA.test(no.nodeValue))) lista.push(no);
    lista.forEach(trocarTexto);
  }

  function iniciar() {
    varrer(document.body);
    // roda antes de a tela ser pintada, então o emoji não chega a piscar
    if (window.MutationObserver) new MutationObserver(function (mudancas) {
      mudancas.forEach(function (m) {
        if (m.type === "characterData") return trocarTexto(m.target);
        for (var i = 0; i < m.addedNodes.length; i++) if (m.addedNodes[i].isConnected) varrer(m.addedNodes[i]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();

  // ---------- Para quem desenha em SVG ou em canvas (o vitral da Torre, o card de conquistas) ----------
  function chaveDe(emoji) { return porLimpo[limpo(String(emoji))]; }

  // Texto SVG com o desenho num quadrado de lado "tam" centrado em (x, y), com a borda de papel; "" se não houver desenho
  function emSvg(emoji, x, y, tam) {
    var c = chaveDe(emoji);
    return c ? '<svg x="' + (x - tam / 2) + '" y="' + (y - tam / 2) + '" width="' + tam + '" height="' + tam + '" viewBox="0 0 32 32" overflow="visible" stroke="#3b2413" ' +
      'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g stroke="#f6ead0" stroke-width="5">' + miolo(c).replace(/ stroke="none"/g, "") + "</g>" + miolo(c) + "</svg>" : "";
  }

  // Pinta o desenho num canvas, centrado em (x, y). Responde se conseguiu
  function noCanvas(ctx, emoji, x, y, tam) {
    var c = chaveDe(emoji);
    if (!c || typeof Path2D !== "function") return false;
    ctx.save();
    ctx.translate(x - tam / 2, y - tam / 2);
    ctx.scale(tam / 32, tam / 32);
    ctx.lineWidth = 1.5; ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = CORES.t;
    ctx.shadowColor = "transparent";
    DESENHOS[c].split("|").forEach(function (camada) {
      var semTraco = camada.charAt(0) === "-", cor = CORES[camada.charAt(semTraco ? 1 : 0)];
      var figura = new Path2D(tracado(camada.slice(semTraco ? 2 : 1).trim()));
      if (cor !== "none") { ctx.fillStyle = cor; ctx.fill(figura); }
      if (!semTraco) ctx.stroke(figura);
    });
    ctx.restore();
    return true;
  }

  window.emblemas = { miolo: function (e) { var c = chaveDe(e); return c ? miolo(c) : ""; }, emSvg: emSvg, noCanvas: noCanvas, varrer: varrer };
})();
