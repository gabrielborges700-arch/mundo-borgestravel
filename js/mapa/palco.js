/**
 * palco.js — O MAPA É O PALCO + PAINEL DE JOGO (etapas D1 e D2, 30/11/2026)
 * O visual fica em estilos/palco.css. Carregar POR ÚLTIMO.
 *
 * O QUE ELE FAZ (de 768 px para cima: tablet e computador)
 *  D1 · A capa grande some da tela (continua no código para o leitor de tela)
 *       e vira um BRASÃO no canto de cima, à esquerda, com o nome do mundo e
 *       os botões da Crônica e do Atlas. No computador, o mapa ocupa a
 *       largura toda e a altura da tela entre o painel de cima e o de baixo.
 *  D2 · Canto de cima, à direita: o CARTÃO DO JOGADOR (runas lidas, nível e
 *       barra de Poder Rúnico, sequência de dias e o Diário 📖).
 *       Embaixo, no meio: a BARRA DOS REINOS com as 7 gemas e a Ilha.
 *  No celular (abaixo de 768 px) a barra continua como era (as gemas em
 *  cima) e a capa vira uma faixa curta: brasão, nome e os dois botões.
 *
 * COMO FUNCIONA (e por que nada quebra)
 *  - Só MUDA DE LUGAR peças que já existem (os mesmos elementos, com os
 *    mesmos ids e os mesmos cliques): as gemas, os botões da capa e os
 *    widgets do jogo. Ao voltar para o celular, cada peça volta para casa.
 *  - O brasão do canto copia o ícone do #brasao-avatar (age depois de
 *    atualizarBrasaoAvatar do jogo-3-diario.js, pelos avisos do base.js).
 *  - Mede a altura da barra e grava em --altura-barra-nav (a rolagem até um
 *    reino continua parando logo abaixo dela).
 *  - Tirar a linha do palco.js e a do palco.css do index.html desfaz tudo.
 */
(function () {
  "use strict";

  var largo = window.matchMedia ? window.matchMedia("(min-width: 768px)") : { matches: true };
  var pecas = null;

  var el = criarElemento; // kit comum (base.js)

  // Guarda onde cada peça morava, para devolver no celular
  function lembrar(no) {
    return no ? { no: no, pai: no.parentNode, depois: no.nextSibling } : null;
  }
  function devolver(m) {
    if (!m || !m.pai) return;
    if (m.depois && m.depois.parentNode === m.pai) m.pai.insertBefore(m.no, m.depois);
    else m.pai.appendChild(m.no);
  }

  function criarPecas() {
    var barra = document.getElementById("barra-navegacao");
    var lista = barra && barra.querySelector(".barra-navegacao-lista");
    if (!barra || !lista) return null;

    // Brasão do canto
    var brasao = el("div", "hud-brasao");
    var selo = el("span", "hud-brasao-selo");
    selo.setAttribute("aria-hidden", "true");
    var icone = el("span", "hud-brasao-icone");
    selo.appendChild(icone);
    var nome = el("span", "hud-brasao-nome");
    nome.innerHTML = '<span class="hud-brasao-titulo">Mundo Borgestrável</span><span class="hud-brasao-sub">O Reino das Super Estruturas</span>';
    var acoes = el("span", "hud-acoes");
    brasao.appendChild(selo);
    brasao.appendChild(nome);
    brasao.appendChild(acoes);

    // Cartão do jogador
    var jogador = el("div", "hud-jogador");

    // Barra dos reinos (embaixo)
    var dock = el("nav", "hud-dock");
    dock.id = "hud-dock";
    dock.setAttribute("aria-label", "Reinos do mapa");
    var dockRotulo = el("span", "hud-dock-rotulo");
    dockRotulo.textContent = "Reinos";
    dockRotulo.setAttribute("aria-hidden", "true");
    dock.appendChild(dockRotulo);

    return { barra: barra, lista: lista, brasao: brasao, icone: icone, acoes: acoes, jogador: jogador, dock: dock, casas: null };
  }

  function copiarBrasao() {
    if (!pecas) return;
    var origem = document.getElementById("brasao-avatar");
    if (!origem) return;
    pecas.icone.textContent = origem.textContent;
    pecas.brasao.title = origem.title || "";
  }

  function widgetsDoJogo() {
    return ["contador-progresso", "barra-xp", "chama-forjador", "botao-diario"]
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);
  }
  function botoesDaCapa() {
    return ["botao-cronica-hero", "botao-atlas-hero"]
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);
  }

  function modoLargo() {
    var p = pecas;
    if (p.casas && document.body.classList.contains("palco-largo")) return;
    // lembra a casa de cada peça (só da primeira vez que sai de lá)
    p.casas = {
      lista: lembrar(p.lista),
      widgets: widgetsDoJogo().map(lembrar),
      botoes: botoesDaCapa().map(lembrar),
    };
    p.barra.insertBefore(p.brasao, p.barra.firstChild);
    p.casas.botoes.forEach(function (m) { p.acoes.appendChild(m.no); });
    p.casas.widgets.forEach(function (m) { p.jogador.appendChild(m.no); });
    p.barra.appendChild(p.jogador);
    p.dock.appendChild(p.lista);
    document.body.appendChild(p.dock);
    document.body.classList.add("palco-largo");
    copiarBrasao();
  }

  function modoEstreito() {
    var p = pecas;
    if (!document.body.classList.contains("palco-largo") || !p.casas) return;
    devolver(p.casas.lista);
    p.casas.widgets.forEach(devolver);
    p.casas.botoes.forEach(devolver);
    if (p.brasao.parentNode) p.brasao.remove();
    if (p.jogador.parentNode) p.jogador.remove();
    if (p.dock.parentNode) p.dock.remove();
    document.body.classList.remove("palco-largo");
  }

  function medirBarra() {
    var barra = document.getElementById("barra-navegacao");
    if (!barra) return;
    document.documentElement.style.setProperty("--altura-barra-nav", Math.round(barra.getBoundingClientRect().height) + "px");
    var dock = document.getElementById("hud-dock");
    document.documentElement.style.setProperty("--altura-dock", dock && dock.parentNode ? Math.round(dock.getBoundingClientRect().height) + "px" : "0px");
  }

  function aplicar() {
    if (!pecas) pecas = criarPecas();
    if (!pecas) return;
    document.body.classList.add("palco-ativo");
    if (largo.matches) modoLargo(); else modoEstreito();
    medirBarra();
  }

  // O brasão do canto acompanha o nível
  depoisDeRodar("atualizarBrasaoAvatar", function () { copiarBrasao(); });

  function iniciar() {
    aplicar();
    if (largo.addEventListener) largo.addEventListener("change", aplicar);
    else if (largo.addListener) largo.addListener(aplicar);
    // resize dispara muitas vezes seguidas: mede uma vez por quadro
    var medidaPendente = false;
    window.addEventListener("resize", function () {
      if (medidaPendente) return;
      medidaPendente = true;
      (window.requestAnimationFrame || setTimeout)(function () { medidaPendente = false; medirBarra(); });
    });
    if (typeof ResizeObserver === "function") {
      var barra = document.getElementById("barra-navegacao");
      if (barra) new ResizeObserver(medirBarra).observe(barra);
    }
    // o Atlas e outros botões podem chegar um pouco depois: confere de novo
    window.addEventListener("load", function () {
      if (!pecas || !largo.matches) return;
      botoesDaCapa().forEach(function (b) {
        if (b.parentNode !== pecas.acoes) { pecas.casas.botoes.push(lembrar(b)); pecas.acoes.appendChild(b); }
      });
      widgetsDoJogo().forEach(function (w) {
        if (w.parentNode !== pecas.jogador) { pecas.casas.widgets.push(lembrar(w)); pecas.jogador.appendChild(w); }
      });
      medirBarra();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();

  window.palco = { aplicar: aplicar, medir: medirBarra };
})();
