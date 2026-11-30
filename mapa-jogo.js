/**
 * mapa-jogo.js — PLACAS QUE SE ABREM, PEÃO E NÉVOA (etapas D3, E1.1 e E1.2, 30/11/2026)
 * O visual fica em estilos/mapa-jogo.css. Carregar DEPOIS do mapa-mundo.js,
 * do obras.js e do relogio.js (encadeia aposRenderizarBlocos depois deles).
 *
 * D3 · PLACAS QUE SE ABREM (mapa do computador): parado, cada reino mostra o
 *      desenho, o nome e um ANEL de progresso. Ao passar o mouse, focar pelo
 *      teclado ou tocar, a placa se abre com o assunto do reino, as runas lidas
 *      e "Entrar ▸". (O subtítulo e o anel vêm dos dados do próprio app.js.)
 * E1.1 · PEÃO DO JOGADOR (mapa do computador): um peão com o brasão do nível
 *      fica no último reino visitado e ANDA pela estrada, reino por reino, até
 *      o reino em que a pessoa clicar. Fica salvo em "borgestravel_peao".
 * E1.2 · NÉVOA DO DESCONHECIDO (computador e celular): a névoa dos reinos que
 *      ainda não foram visitados fica mais densa ("terra desconhecida") e, na
 *      primeira visita, ela SE DESFAZ com uma animação. Nada fica trancado:
 *      o nome e o progresso continuam à vista. Salvo em "borgestravel_nevoa".
 *
 * Quem pediu "menos movimento": o peão pula direto e a névoa some sem animação.
 * Nenhum .js existente é editado. Tirar esta linha e a do CSS desfaz.
 */
(function () {
  "use strict";
  if (typeof aposRenderizarBlocos !== "function" || typeof reinosDados === "undefined") return;

  var movimento = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var ler = typeof armazenamentoLer === "function" ? armazenamentoLer : function () { return null; };
  var gravar = typeof armazenamentoGravar === "function" ? armazenamentoGravar : function () {};
  var ID_ILHA = typeof ilhaAmaldicoada !== "undefined" ? ilhaAmaldicoada.id : "ilha";
  var ORDEM = reinosDados.map(function (b) { return b.id; });
  var NS = "http://www.w3.org/2000/svg";

  function blocoPorId(id) { return reinosDados.find(function (b) { return b.id === id; }); }
  function progresso(id) {
    if (id === ID_ILHA) {
      if (typeof calcularProgressoIlha === "function") { try { var p = calcularProgressoIlha(); return { lidas: p.lidas || 0, total: p.total || 7 }; } catch (e) {} }
      return null;
    }
    var b = blocoPorId(id);
    return b && typeof calcularProgressoBloco === "function" ? calcularProgressoBloco(b) : null;
  }

  // ---------------------------------------------------------------------
  // D3 · anel de progresso + placa que se abre
  // ---------------------------------------------------------------------
  function decorarPlacas(grade) {
    grade.querySelectorAll(":scope > .tile-reino[data-bloco-id]").forEach(function (tile) {
      var id = tile.getAttribute("data-bloco-id");
      var cab = tile.querySelector(".tile-cabecalho");
      var pr = progresso(id);
      if (!cab || !pr) return;
      var pct = pr.total ? Math.round(100 * pr.lidas / pr.total) : 0;
      tile.style.setProperty("--mj-pct", String(pct));
      var estado = cab.querySelector(".tile-estado");
      if (estado && !estado.classList.contains("mj-anel")) {
        estado.classList.add("mj-anel");
        estado.textContent = pr.lidas + "/" + pr.total; // o anel (CSS) substitui o ○ ◐ ✓
      }

      if (!cab.querySelector(".mj-placa")) {
        var sub = cab.querySelector(".tile-subtitulo");
        var placa = document.createElement("span");
        placa.className = "mj-placa";
        placa.setAttribute("aria-hidden", "true"); // o nome acessível já está no aria-label do cabeçalho
        var assunto = sub ? sub.textContent.trim() : "";
        placa.innerHTML =
          (assunto ? '<span class="mj-placa-assunto"></span>' : "") +
          '<span class="mj-placa-barra"><i style="width:' + pct + '%"></i></span>' +
          '<span class="mj-placa-linha"><span class="mj-placa-runas"></span><b class="mj-placa-entrar">Entrar ▸</b></span>';
        if (assunto) placa.querySelector(".mj-placa-assunto").textContent = assunto;
        placa.querySelector(".mj-placa-runas").textContent = pr.lidas === pr.total ? "Todas as runas lidas!" : pr.lidas + " de " + pr.total + " runas lidas";
        cab.appendChild(placa);
        tile.classList.add("mj-com-placa");
      }
    });
  }

  // ---------------------------------------------------------------------
  // E1.2 · névoa que se desfaz na primeira visita
  // ---------------------------------------------------------------------
  function reveladas() {
    try { return JSON.parse(ler("borgestravel_nevoa") || "[]") || []; } catch (e) { return []; }
  }
  function cuidarNevoa(raiz) {
    var lista = reveladas(), mudou = false;
    raiz.querySelectorAll("[data-bloco-id].mm-lugar").forEach(function (tile) {
      var id = tile.getAttribute("data-bloco-id");
      // o Portal de Entrada é onde a jornada começa: nunca é "terra desconhecida"
      tile.classList.toggle("mj-nevoa-forte", id !== ORDEM[0]);
      var pr = progresso(id);
      var visitado = pr && pr.lidas > 0;
      if (!visitado || lista.indexOf(id) >= 0) return;
      lista.push(id);
      mudou = true;
      if (!movimento) return;
      tile.classList.add("mj-revelando");
      setTimeout(function () { tile.classList.remove("mj-revelando"); }, 2600);
    });
    if (mudou) gravar("borgestravel_nevoa", JSON.stringify(lista));
  }

  // ---------------------------------------------------------------------
  // E1.1 · o peão
  // ---------------------------------------------------------------------
  function pontoDo(grade, id) {
    var tile = grade.querySelector(':scope > .tile-reino[data-bloco-id="' + id + '"]');
    if (!tile) return null;
    var x = parseFloat(tile.style.getPropertyValue("--mm-x"));
    var y = parseFloat(tile.style.getPropertyValue("--mm-y"));
    if (isNaN(x) || isNaN(y)) return null;
    return { x: x - 4.2, y: y - 1.5 };
  }
  // Caminho pela estrada: reino por reino, na ordem 0 → 6 (a Ilha sai do reino 4)
  function caminho(de, ate) {
    function indice(id) { return id === ID_ILHA ? 4.5 : ORDEM.indexOf(id); }
    var a = indice(de), b = indice(ate), passos = [];
    if (a < 0 || b < 0) return [ate];
    var deIlha = de === ID_ILHA, ateIlha = ate === ID_ILHA;
    var ia = deIlha ? 4 : a, ib = ateIlha ? 4 : b;
    var passo = ib >= ia ? 1 : -1;
    for (var i = ia; passo > 0 ? i <= ib : i >= ib; i += passo) passos.push(ORDEM[i]);
    if (deIlha) passos.unshift(ID_ILHA);
    if (ateIlha) passos.push(ID_ILHA);
    // tira o ponto de partida e repetições
    return passos.filter(function (id, k) { return id !== passos[k - 1]; }).filter(function (id, k) { return !(k === 0 && id === de); });
  }

  var ICONE_PADRAO = "🪨";
  function htmlPeao() {
    var icone = (document.getElementById("brasao-avatar") || {}).textContent || ICONE_PADRAO;
    return '<svg viewBox="0 0 40 52" width="34" height="44" aria-hidden="true" focusable="false">' +
      '<ellipse cx="20" cy="48" rx="14" ry="3.5" fill="rgba(43,22,8,0.35)"/>' +
      '<path d="M8 47 Q8 40 14 38 L12 30 Q20 24 28 30 L26 38 Q32 40 32 47 Z" fill="#8a1c16" stroke="#3b2412" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M11 44 H29" stroke="#d4af37" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="20" cy="17" r="11" fill="#f3e7c9" stroke="#d4af37" stroke-width="2.4"/>' +
      "</svg>" +
      '<span class="mj-peao-icone">' + icone + "</span>";
  }

  var peaoEm = null;     // reino onde o peão está (desenho atual)
  var andando = null;    // animação em curso

  function lerPeao() {
    var salvo = ler("borgestravel_peao");
    if (salvo && (ORDEM.indexOf(salvo) >= 0 || salvo === ID_ILHA)) return salvo;
    var ultimo = "bloco0";
    ORDEM.forEach(function (id) { var p = progresso(id); if (p && p.lidas > 0) ultimo = id; });
    return ultimo;
  }

  function cuidarPeao(grade) {
    if (!grade.classList.contains("mm-mapa")) return;
    var peao = grade.querySelector(":scope > .mj-peao");
    if (!peao) {
      peao = document.createElement("span");
      peao.className = "mj-peao";
      peao.setAttribute("aria-hidden", "true");
      peao.innerHTML = htmlPeao();
      grade.appendChild(peao);
    } else {
      var ic = peao.querySelector(".mj-peao-icone");
      var novo = (document.getElementById("brasao-avatar") || {}).textContent;
      if (ic && novo && ic.textContent !== novo) ic.textContent = novo;
    }
    if (!peaoEm) peaoEm = lerPeao();

    // para onde ir: o reino que acabou de ser aberto no mapa
    var destino = peaoEm;
    if (typeof blocosAbertosDesktop !== "undefined" && blocosAbertosDesktop.length) {
      destino = blocosAbertosDesktop[blocosAbertosDesktop.length - 1];
    }
    var inicio = pontoDo(grade, peaoEm);
    if (!inicio) return;

    if (destino === peaoEm || !pontoDo(grade, destino)) {
      peao.style.left = inicio.x + "%";
      peao.style.top = inicio.y + "%";
      return;
    }

    var paradas = caminho(peaoEm, destino).map(function (id) { return pontoDo(grade, id); }).filter(Boolean);
    peaoEm = destino;
    gravar("borgestravel_peao", destino);
    var fim = paradas[paradas.length - 1];
    if (!movimento || !peao.animate || !paradas.length) {
      peao.style.left = fim.x + "%";
      peao.style.top = fim.y + "%";
      return;
    }
    var quadros = [{ left: inicio.x + "%", top: inicio.y + "%" }].concat(paradas.map(function (p) { return { left: p.x + "%", top: p.y + "%" }; }));
    peao.style.left = fim.x + "%";
    peao.style.top = fim.y + "%";
    if (andando) andando.cancel();
    peao.classList.add("mj-andando");
    andando = peao.animate(quadros, { duration: Math.min(2400, 520 * paradas.length), easing: "ease-in-out" });
    andando.onfinish = andando.oncancel = function () { peao.classList.remove("mj-andando"); andando = null; };
  }

  // ---------------------------------------------------------------------
  // Encadeia o fim de cada desenho do mapa
  // ---------------------------------------------------------------------
  function depoisDoDesenho() {
    var lista = document.getElementById("lista-blocos");
    if (!lista) return;
    var grade = lista.querySelector(".mapa-reino-grid.mm-mapa");
    try {
      if (grade) { decorarPlacas(grade); cuidarPeao(grade); }
      cuidarNevoa(lista);
    } catch (e) { if (window.console) console.error("mapa-jogo:", e); }
  }

  var aposOriginal = aposRenderizarBlocos;
  aposRenderizarBlocos = function () {
    var r = aposOriginal.apply(this, arguments);
    depoisDoDesenho();
    return r;
  };
  window.aposRenderizarBlocos = aposRenderizarBlocos;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(depoisDoDesenho, 0); });
  else depoisDoDesenho();
  window.addEventListener("load", depoisDoDesenho);

  window.mapaJogo = { caminho: caminho, atualizar: depoisDoDesenho, peaoEm: function () { return peaoEm; } };
})();
