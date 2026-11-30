/**
 * missao-xp.js — DIÁRIO DE MISSÃO + PODER RÚNICO QUE VOA (etapas E2.1 e E3.1, 30/11/2026)
 * O visual fica em estilos/missao-xp.css. Carregar DEPOIS do palco.js.
 *
 * E2.1 · DIÁRIO DE MISSÃO: um pergaminho pequeno sempre à vista com a
 *        "▶ Próxima missão" (a mesma sugestão do Diário 📖: a próxima runa
 *        não lida, o Julgamento pendente...). Tocar nele leva direto até lá.
 *        No computador e no tablet fica no meio da barra de cima; no celular,
 *        logo abaixo da faixa do título.
 * E3.1 · "+10 PR" VOANDO: quando o Poder Rúnico sobe, o número sai de onde a
 *        pessoa tocou e voa até a barra de XP, que brilha ao receber.
 *        Quem pediu "menos movimento" no aparelho vê só o brilho.
 *
 * REGRAS: nenhum .js existente é editado. Encadeia atualizarBarraXP (jogo.js),
 * renderizarListaBlocos (app.js) e usa sugerirProximoPasso (jogo.js).
 */
(function () {
  "use strict";
  if (typeof atualizarBarraXP !== "function" || typeof obterEstadoJogo !== "function") return;

  var movimento = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---------------------------------------------------------------------
  // E3.1 · o número que voa
  // ---------------------------------------------------------------------
  var ultimoToque = null;
  document.addEventListener("pointerdown", function (ev) {
    ultimoToque = { x: ev.clientX, y: ev.clientY, t: Date.now() };
  }, true);

  var xpAnterior = null;
  try { xpAnterior = obterEstadoJogo().xp; } catch (e) {}

  function alvoBarra() {
    var barra = document.getElementById("barra-xp");
    if (!barra) return null;
    var r = barra.getBoundingClientRect();
    if (!r.width) return null;
    return { el: barra, x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function brilhar(barra) {
    barra.classList.remove("mx-recebeu");
    void barra.offsetWidth;
    barra.classList.add("mx-recebeu");
    setTimeout(function () { barra.classList.remove("mx-recebeu"); }, 900);
  }

  function voar(ganho) {
    var alvo = alvoBarra();
    if (!alvo) return;
    if (!movimento) { brilhar(alvo.el); return; }
    var origem = ultimoToque && Date.now() - ultimoToque.t < 4000
      ? ultimoToque : { x: window.innerWidth / 2, y: window.innerHeight * 0.55 };
    var n = document.createElement("div");
    n.className = "mx-voo";
    n.setAttribute("aria-hidden", "true");
    n.textContent = "+" + ganho + " PR";
    n.style.left = origem.x + "px";
    n.style.top = origem.y + "px";
    document.body.appendChild(n);
    var dx = alvo.x - origem.x, dy = alvo.y - origem.y;
    var anim = n.animate([
      { transform: "translate(-50%, -50%) scale(0.6)", opacity: 0 },
      { transform: "translate(-50%, calc(-50% - 36px)) scale(1.25)", opacity: 1, offset: 0.25 },
      { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(0.55)", opacity: 0.9 },
    ], { duration: 1100, easing: "cubic-bezier(0.45, 0, 0.3, 1)" });
    anim.onfinish = function () { n.remove(); brilhar(alvo.el); };
  }

  var barraOriginal = atualizarBarraXP;
  atualizarBarraXP = function () {
    var r = barraOriginal.apply(this, arguments);
    try {
      var xp = obterEstadoJogo().xp;
      if (xpAnterior !== null && xp > xpAnterior) voar(xp - xpAnterior);
      xpAnterior = xp;
    } catch (e) {}
    atualizarMissao();
    return r;
  };
  window.atualizarBarraXP = atualizarBarraXP;

  // ---------------------------------------------------------------------
  // E2.1 · o diário de missão
  // ---------------------------------------------------------------------
  var chip = null;
  var largo = window.matchMedia ? window.matchMedia("(min-width: 768px)") : { matches: true };

  function montarChip() {
    if (chip) return chip;
    chip = document.createElement("button");
    chip.type = "button";
    chip.id = "missao-atual";
    chip.className = "mx-missao";
    chip.innerHTML = '<span class="mx-missao-rotulo">▶ Próxima missão</span><span class="mx-missao-texto"></span>';
    chip.addEventListener("click", function () {
      var passo = typeof sugerirProximoPasso === "function" ? sugerirProximoPasso() : null;
      if (passo && typeof passo.acao === "function") passo.acao();
      else if (typeof abrirModalDiario === "function") abrirModalDiario();
    });
    return chip;
  }

  function posicionar() {
    var c = montarChip();
    var barra = document.getElementById("barra-navegacao");
    var jogador = barra && barra.querySelector(".hud-jogador");
    if (largo.matches && barra) {
      // no meio da barra de cima, entre o brasão e o cartão do jogador
      if (jogador) { if (c.nextSibling !== jogador) barra.insertBefore(c, jogador); }
      else if (c.parentNode !== barra) barra.appendChild(c);
    } else {
      var capa = document.querySelector(".hero-principal");
      if (capa && c.parentNode !== capa) capa.appendChild(c);
    }
  }

  function atualizarMissao() {
    if (!chip || typeof sugerirProximoPasso !== "function") return;
    var passo;
    try { passo = sugerirProximoPasso(); } catch (e) { return; }
    var texto = String(passo && passo.texto || "").replace(/\s+/g, " ").trim();
    var alvo = chip.querySelector(".mx-missao-texto");
    if (alvo.textContent !== texto) alvo.textContent = texto;
    chip.setAttribute("aria-label", "Próxima missão: " + texto);
    chip.classList.toggle("mx-concluido", !passo || !passo.acao);
  }

  if (typeof renderizarListaBlocos === "function") {
    var renderOriginal = renderizarListaBlocos;
    renderizarListaBlocos = function () {
      var r = renderOriginal.apply(this, arguments);
      atualizarMissao();
      return r;
    };
    window.renderizarListaBlocos = renderizarListaBlocos;
  }

  function iniciar() {
    posicionar();
    atualizarMissao();
    if (largo.addEventListener) largo.addEventListener("change", function () { setTimeout(posicionar, 0); });
    window.addEventListener("load", posicionar);
    // as missões (Julgamentos) mudam o passo sem mexer no XP às vezes
    document.addEventListener("click", function () { setTimeout(atualizarMissao, 400); }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();

  window.missaoXP = { atualizar: atualizarMissao, voar: voar };
})();
