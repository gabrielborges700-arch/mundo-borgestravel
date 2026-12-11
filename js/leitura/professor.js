/**
 * professor.js — O MODO PROFESSOR (etapa F7, 30/11/2026)
 * O visual fica em estilos/professor.css. Carregar DEPOIS das 5 partes do jogo.
 *
 * O QUE ELE FAZ
 *  Leva o Mundo Borgestrável para a sala de aula:
 *   - um link "👩‍🏫 Modo professor" no rodapé (ou o endereço com #professor);
 *   - para cada reino, um ROTEIRO DE AULA de cerca de 50 minutos, montado só
 *     com o conteúdo que já existe e já foi conferido (runas, simuladores,
 *     dicas, desafios e as perguntas do Julgamento do Reino, com gabarito);
 *   - "Projetar simulador": abre o simulador da runa em TELA CHEIA, com letra
 *     grande, para mostrar no projetor;
 *   - "Imprimir roteiro": versão limpa para papel.
 *
 * REGRAS
 *  - Nenhum fato novo: todo texto vem de js/dados. Os tempos são sugestões.
 *  - Nenhum .js existente é editado. Esc fecha (primeiro a projeção, depois o modo).
 *
 * PARA TESTES: window.modoProfessor.abrir(blocoId), .projetar(runaId), .fechar()
 */
(function () {
  "use strict";
  if (typeof reinosDados === "undefined" || typeof dadosEspecificosCards === "undefined") return;

  var focoAntes = null;

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }
  function botao(rotulo, acao, classe) {
    var b = el("button", "btn-gotico " + (classe || ""), rotulo);
    b.type = "button";
    b.addEventListener("click", acao);
    return b;
  }
  function nomeReino(bloco) { return (bloco.title.split("—")[1] || bloco.title).trim(); }
  function limpo(t) { return String(t || "").replace(/^💡\s*/, ""); }

  // ---------------------------------------------------------------------
  // Projeção de um simulador em tela cheia
  // ---------------------------------------------------------------------
  function projetar(runaId) {
    if (typeof criarPainelSimulacao !== "function") return;
    fecharProjecao();
    var painel = criarPainelSimulacao(runaId);
    if (!painel) return;
    var capa = el("div", "pf-projecao");
    capa.id = "pf-projecao";
    capa.setAttribute("role", "dialog");
    capa.setAttribute("aria-modal", "true");
    var dados = dadosEspecificosCards[runaId] || {};
    capa.setAttribute("aria-label", "Simulador projetado: " + (dados.title || runaId));
    var topo = el("div", "pf-projecao-topo");
    topo.appendChild(el("h2", "font-display pf-projecao-titulo", dados.title || runaId));
    topo.appendChild(botao("✖ Fechar projeção", fecharProjecao, "pf-fechar-projecao"));
    capa.appendChild(topo);
    var miolo = el("div", "pf-projecao-miolo");
    miolo.appendChild(painel);
    capa.appendChild(miolo);
    document.body.appendChild(capa);
    capa.querySelector(".pf-fechar-projecao").focus();
    try { if (capa.requestFullscreen) capa.requestFullscreen().catch(function () {}); } catch (e) {}
  }
  function fecharProjecao() {
    var capa = document.getElementById("pf-projecao");
    if (!capa) return false;
    try { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); } catch (e) {}
    capa.remove();
    var volta = document.querySelector("#pf-overlay .pf-reino-escolhido");
    if (volta) volta.focus();
    return true;
  }

  // ---------------------------------------------------------------------
  // O roteiro de um reino
  // ---------------------------------------------------------------------
  function roteiro(bloco) {
    var caixa = el("article", "pf-roteiro");
    caixa.appendChild(el("h2", "font-display pf-roteiro-titulo", "Roteiro de aula — " + nomeReino(bloco)));
    caixa.appendChild(el("p", "pf-roteiro-sub", (bloco.subtitle || "") + " · " + bloco.subtemas.length + " runas · cerca de 50 minutos (tempos sugeridos)"));

    var runas = bloco.subtemas.map(function (s) { return { id: s.id, d: dadosEspecificosCards[s.id] || {} }; });
    var abertura = runas[0];
    var lista = el("ol", "pf-passos");

    // 1. Abertura
    var p1 = el("li", "pf-passo");
    p1.appendChild(el("h3", "pf-passo-titulo", "Abertura — 5 min"));
    p1.appendChild(el("p", null, "Projete o mapa e leia em voz alta a abertura da runa " + (abertura.d.title || abertura.id) + ":"));
    p1.appendChild(el("blockquote", "pf-citacao", abertura.d.desc || ""));
    lista.appendChild(p1);

    // 2. Exploração das runas
    var p2 = el("li", "pf-passo");
    p2.appendChild(el("h3", "pf-passo-titulo", "Exploração — 15 min"));
    p2.appendChild(el("p", null, "Escolha 2 ou 3 runas. Para cada uma: a turma lê a História e você revela um dos Segredos."));
    var tabela = el("ul", "pf-runas");
    runas.forEach(function (r) {
      var li = el("li", "pf-runa");
      var tx = el("div", "pf-runa-texto");
      tx.appendChild(el("strong", null, r.d.title || r.id));
      if (r.d.subtitle) tx.appendChild(el("span", "pf-runa-sub", r.d.subtitle));
      li.appendChild(tx);
      var acoes = el("div", "pf-runa-acoes");
      acoes.appendChild(botao("📖 Abrir runa", function () { fechar(); if (typeof abrirModalRuna === "function") abrirModalRuna(r.id); }, "pf-mini"));
      acoes.appendChild(botao("🖥️ Projetar simulador", function () { projetar(r.id); }, "pf-mini"));
      li.appendChild(acoes);
      tabela.appendChild(li);
    });
    p2.appendChild(tabela);
    lista.appendChild(p2);

    // 3. Simulador projetado
    var p3 = el("li", "pf-passo");
    p3.appendChild(el("h3", "pf-passo-titulo", "Simulador projetado — 10 min"));
    p3.appendChild(el("p", null, "Projete um simulador e peça palpites ANTES de mexer: \"o que vai acontecer se aumentarmos isto?\". Depois mova o controle e compare com os palpites. Cada simulador tem uma 🎯 Missão do painel para a turma resolver junta."));
    lista.appendChild(p3);

    // 4. Julgamento em turma
    var perguntas = (typeof missoesPorBloco !== "undefined" && missoesPorBloco[bloco.id]) || [];
    if (perguntas.length) {
      var p4 = el("li", "pf-passo");
      p4.appendChild(el("h3", "pf-passo-titulo", "Julgamento em turma — 10 min"));
      p4.appendChild(el("p", null, "As perguntas do Julgamento do Reino, para votar com a mão levantada ou em grupos:"));
      var ql = el("ol", "pf-perguntas");
      perguntas.forEach(function (q) {
        var li = el("li", "pf-pergunta");
        li.appendChild(el("p", "pf-pergunta-texto", q.pergunta));
        var ops = el("ul", "pf-opcoes");
        q.opcoes.forEach(function (o, i) {
          var op = el("li", "pf-opcao" + (i === q.correta ? " pf-correta" : ""), String.fromCharCode(65 + i) + ") " + o);
          ops.appendChild(op);
        });
        li.appendChild(ops);
        ql.appendChild(li);
      });
      p4.appendChild(ql);
      var gab = botao("Mostrar o gabarito", function () {
        var aberto = caixa.classList.toggle("pf-com-gabarito");
        gab.textContent = aberto ? "Esconder o gabarito" : "Mostrar o gabarito";
        gab.setAttribute("aria-pressed", aberto ? "true" : "false");
      }, "pf-mini pf-gabarito");
      gab.setAttribute("aria-pressed", "false");
      p4.appendChild(gab);
      lista.appendChild(p4);
    }

    // 5. Fechamento
    var ultima = runas[runas.length - 1];
    var p5 = el("li", "pf-passo");
    p5.appendChild(el("h3", "pf-passo-titulo", "Fechamento — 5 min"));
    var dicas = runas.filter(function (r) { return r.d.dica; }).slice(0, 2);
    if (dicas.length) {
      p5.appendChild(el("p", null, "Duas ideias para levar para casa:"));
      var dl = el("ul", "pf-dicas");
      dicas.forEach(function (r) { dl.appendChild(el("li", null, limpo(r.d.dica))); });
      p5.appendChild(dl);
    }
    if (ultima.d.desafio) {
      p5.appendChild(el("p", null, "Desafio para casa (" + (ultima.d.title || ultima.id) + "):"));
      p5.appendChild(el("blockquote", "pf-citacao", ultima.d.desafio));
    }
    lista.appendChild(p5);

    caixa.appendChild(lista);
    return caixa;
  }

  // ---------------------------------------------------------------------
  // A janela do modo professor
  // ---------------------------------------------------------------------
  function abrir(blocoId) {
    fechar(true);
    focoAntes = document.activeElement;
    var overlay = el("div", "pf-overlay");
    overlay.id = "pf-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "pf-titulo");

    var folha = el("div", "painel-leitura pf-folha");
    var topo = el("div", "pf-topo");
    var h = el("h1", "font-display pf-titulo", "👩‍🏫 Modo professor");
    h.id = "pf-titulo";
    topo.appendChild(h);
    var acoesTopo = el("div", "pf-topo-acoes");
    acoesTopo.appendChild(botao("🖨️ Imprimir roteiro", function () { window.print(); }, "pf-mini"));
    acoesTopo.appendChild(botao("✖ Fechar", function () { fechar(); }, "pf-mini pf-fechar"));
    topo.appendChild(acoesTopo);
    folha.appendChild(topo);
    folha.appendChild(el("p", "pf-intro", "Um roteiro por reino, feito com o conteúdo do site. Escolha o reino da aula:"));

    var escolha = el("div", "pf-reinos");
    escolha.setAttribute("role", "group");
    escolha.setAttribute("aria-label", "Reino da aula");
    var area = el("div", "pf-area");
    function mostrar(bloco, botaoReino) {
      escolha.querySelectorAll("button").forEach(function (b) {
        var sim = b === botaoReino;
        b.setAttribute("aria-pressed", sim ? "true" : "false");
        b.classList.toggle("pf-reino-escolhido", sim);
      });
      area.innerHTML = "";
      area.appendChild(roteiro(bloco));
      try { history.replaceState(null, "", "#professor-" + bloco.id); } catch (e) {}
    }
    var inicial = null;
    reinosDados.forEach(function (bloco) {
      var b = botao(bloco.num + " · " + nomeReino(bloco), function () { mostrar(bloco, b); }, "pf-reino");
      b.style.setProperty("--pf-cor", bloco.hex || "#8c6239");
      escolha.appendChild(b);
      if (bloco.id === blocoId || (!blocoId && !inicial)) inicial = [bloco, b];
    });
    folha.appendChild(escolha);
    folha.appendChild(area);
    overlay.appendChild(folha);
    document.body.appendChild(overlay);
    document.body.classList.add("pf-aberto");
    mostrar(inicial[0], inicial[1]);
    folha.querySelector(".pf-fechar").focus();
  }

  function fechar(silencioso) {
    fecharProjecao();
    var overlay = document.getElementById("pf-overlay");
    if (!overlay) return;
    overlay.remove();
    document.body.classList.remove("pf-aberto");
    try { if (/^#professor/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (!silencioso && focoAntes && focoAntes.focus) focoAntes.focus();
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    if (document.getElementById("pf-projecao")) { fecharProjecao(); ev.stopPropagation(); return; }
    if (document.getElementById("pf-overlay")) { fechar(); ev.stopPropagation(); }
  }, true);
  document.addEventListener("fullscreenchange", function () {
    // saiu da tela cheia pelo próprio navegador: a projeção continua aberta na janela (fecha pelo botão)
  });

  function linkNoRodape() {
    var rodape = document.querySelector("body > footer");
    if (!rodape || rodape.querySelector(".pf-link")) return;
    var sep = document.createElement("br");
    var link = el("a", "pf-link", "👩‍🏫 Modo professor: roteiros de aula e simuladores para projetar");
    link.href = "#professor";
    link.addEventListener("click", function (ev) { ev.preventDefault(); abrir(); });
    rodape.appendChild(sep);
    rodape.appendChild(link);
  }

  function peloEndereco() {
    var m = /^#professor(?:-(bloco\d))?$/.exec(location.hash);
    if (m && !document.getElementById("pf-overlay")) abrir(m[1]);
  }

  function iniciar() { linkNoRodape(); peloEndereco(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  window.addEventListener("hashchange", peloEndereco);

  window.modoProfessor = { abrir: abrir, fechar: fechar, projetar: projetar };
})();
