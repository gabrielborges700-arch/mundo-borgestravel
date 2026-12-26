/**
 * expansoes.js — PEÇAS COMUNS DAS EXPANSÕES (Guilda dos Peritos e Torre das Eras)
 * O visual fica em estilos/expansoes.css. Carregar ANTES de guilda.js e torre-eras.js.
 *
 * O QUE ELE FAZ
 *  - Monta a seção "Expansões do Reino" no fim do mapa (antes da Galeria de
 *    Conquistas), com um cartão-portal para cada expansão.
 *  - Abre e fecha a janela de uma expansão (fundo escuro, ✕, tecla Esc,
 *    clique fora, foco de volta em quem abriu).
 *  - Mostra um card de leitura (texto, revelações e dica) no formato das runas.
 *  - Dá Poder Rúnico e conquistas usando as funções do jogo (sempre com typeof).
 *
 * REGRAS
 *  - Cada expansão guarda o próprio progresso numa chave sua
 *    ("borgestravel_guilda", "borgestravel_torre_eras"): o save antigo do
 *    jogo não muda de formato. O Código do Aprendiz já leva essas chaves,
 *    porque ele copia tudo o que começa com "borgestravel_".
 *  - Poder Rúnico nunca diminui. Nada aqui tranca runa nem reino.
 *  - Com "reduzir movimento", nada anima.
 *
 * PARA TESTES: window.expansoesReino
 */
(function () {
  "use strict";
  if (typeof document === "undefined") return;

  var portais = [];
  var janelaAtual = null;

  // ---------- Progresso guardado (uma chave por expansão) ----------
  function lerEstado(chave) {
    try {
      var bruto = armazenamentoLer(chave);
      var obj = bruto ? JSON.parse(bruto) : {};
      return obj && typeof obj === "object" && !Array.isArray(obj) ? obj : {};
    } catch (e) { return {}; }
  }
  function gravarEstado(chave, obj) {
    try { armazenamentoGravar(chave, JSON.stringify(obj)); } catch (e) { /* nunca derruba o jogo */ }
  }

  // ---------- Seção com os portais ----------
  function secao() {
    var existente = document.getElementById("expansoes-reino");
    if (existente) return existente;
    var main = document.getElementById("conteudo-principal");
    if (!main) return null;
    var s = criarElemento("section", "expansoes-reino");
    s.id = "expansoes-reino";
    s.setAttribute("aria-labelledby", "expansoes-titulo");
    s.innerHTML =
      '<h2 id="expansoes-titulo" class="font-display expansoes-titulo">Expansões do Reino</h2>' +
      '<p class="expansoes-intro">Quatro aventuras fora das runas: treinar um pouco por dia, montar pontes que ficam de pé, investigar obras machucadas e subir pela história da engenharia.</p>' +
      '<div class="expansoes-grade"></div>';
    var galeria = document.getElementById("galeria-conquistas");
    if (galeria && galeria.parentNode === main) main.insertBefore(s, galeria);
    else main.appendChild(s);
    return s;
  }

  // def: { id, icone, titulo, texto, rotuloBotao, abrir(), progresso() }
  function adicionarPortal(def) {
    var s = secao();
    if (!s) return null;
    var cartao = criarElemento("article", "expansao-portal");
    cartao.id = "portal-" + def.id;
    cartao.innerHTML =
      '<div class="expansao-portal-icone" aria-hidden="true">' + def.icone + '</div>' +
      '<div class="expansao-portal-corpo">' +
        '<span class="expansao-portal-fita">Novo</span>' +
        '<h3 class="font-display expansao-portal-titulo">' + escaparHTML(def.titulo) + '</h3>' +
        '<p class="expansao-portal-texto">' + escaparHTML(def.texto) + '</p>' +
        '<p class="expansao-portal-progresso" aria-live="polite"></p>' +
      '</div>';
    var botao = criarBotao(def.rotuloBotao, function () { def.abrir(); }, "expansao-portal-botao");
    botao.id = "botao-" + def.id;
    cartao.querySelector(".expansao-portal-corpo").appendChild(botao);
    s.querySelector(".expansoes-grade").appendChild(cartao);
    var portal = { def: def, cartao: cartao };
    portais.push(portal);
    atualizarPortal(def.id);
    return cartao;
  }
  function atualizarPortal(id) {
    portais.forEach(function (p) {
      if (id && p.def.id !== id) return;
      var alvo = p.cartao.querySelector(".expansao-portal-progresso");
      var texto = "";
      try { texto = typeof p.def.progresso === "function" ? p.def.progresso() : ""; } catch (e) { texto = ""; }
      alvo.textContent = texto || "";
    });
  }

  // ---------- Janela ----------
  function fecharComEsc(evento) {
    if ((evento.key === "Escape" || evento.key === "Esc") && janelaAtual) janelaAtual.fechar();
  }
  // opcoes: { id, titulo (texto do aria-label), classe, aoFechar }
  function abrirJanela(opcoes) {
    if (janelaAtual) janelaAtual.fechar();
    if (typeof fecharModalRuna === "function") { try { fecharModalRuna(); } catch (e) {} }
    var quemAbriu = document.activeElement;

    var overlay = criarElemento("div", "js-modal-fundo expansao-fundo");
    overlay.id = "modal-" + opcoes.id + "-overlay";
    var painel = criarElemento("div", "painel-leitura expansao-janela " + (opcoes.classe || ""));
    painel.setAttribute("role", "dialog");
    painel.setAttribute("aria-modal", "true");
    painel.setAttribute("aria-label", opcoes.titulo);
    var botaoFechar = criarBotao("✕", function () { janela.fechar(); }, "js-botao-fechar");
    botaoFechar.setAttribute("aria-label", "Fechar " + opcoes.titulo);
    var conteudo = criarElemento("div", "expansao-conteudo");
    painel.appendChild(botaoFechar);
    painel.appendChild(conteudo);
    overlay.appendChild(painel);
    document.body.appendChild(overlay);
    document.body.classList.add("expansao-aberta");

    var janela = {
      overlay: overlay,
      painel: painel,
      conteudo: conteudo,
      fechar: function () {
        if (!overlay.parentNode) return;
        overlay.parentNode.removeChild(overlay);
        document.removeEventListener("keydown", fecharComEsc);
        document.body.classList.remove("expansao-aberta");
        if (janelaAtual === janela) janelaAtual = null;
        if (typeof opcoes.aoFechar === "function") { try { opcoes.aoFechar(); } catch (e) {} }
        if (quemAbriu && document.contains(quemAbriu)) { try { quemAbriu.focus(); } catch (e) {} }
      },
      // troca o que aparece dentro da janela e leva o foco para o título novo
      trocar: function (html) {
        conteudo.innerHTML = html;
        painel.scrollTop = 0;
        var titulo = conteudo.querySelector("h2, h3");
        if (titulo) { titulo.setAttribute("tabindex", "-1"); try { titulo.focus({ preventScroll: true }); } catch (e) {} }
        if (!menosMovimento()) {
          conteudo.classList.remove("expansao-entrar");
          void conteudo.offsetWidth;
          conteudo.classList.add("expansao-entrar");
        }
      },
    };
    overlay.addEventListener("click", function (evento) { if (evento.target === overlay) janela.fechar(); });
    document.addEventListener("keydown", fecharComEsc);
    janelaAtual = janela;
    return janela;
  }

  // ---------- Opções de escolha (embaralhadas, como nos Julgamentos) ----------
  // opcoes: [{ texto, ... }]; devolve os botões em ordem embaralhada.
  // aoEscolher(indiceOriginal, botao) é chamado no clique.
  function embaralhar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function montarOpcoes(container, opcoes, aoEscolher) {
    container.classList.add("js-coluna-opcoes");
    var indices = embaralhar(opcoes.map(function (o, i) { return i; }));
    indices.forEach(function (i) {
      var b = criarBotao(opcoes[i].texto, function () {
        container.querySelectorAll("button").forEach(function (x) {
          x.classList.remove("opcao-marcada");
          x.setAttribute("aria-pressed", "false");
        });
        b.classList.add("opcao-marcada");
        b.setAttribute("aria-pressed", "true");
        aoEscolher(i, b);
      }, "js-escolha-pergunta");
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("data-opcao", String(i));
      container.appendChild(b);
    });
  }

  // ---------- Card de leitura ----------
  // card: { id, icone, titulo, subtitulo, texto: [parágrafos], revelacoes: [{ titulo, texto }], dica, pense }
  function htmlCard(card) {
    var p = function (t) { return "<p>" + t + "</p>"; };
    var html =
      '<article class="expansao-card" data-card="' + escaparHTML(card.id) + '">' +
      '<p class="expansao-card-id">' + escaparHTML(card.id) + '</p>' +
      '<h3 class="font-display expansao-card-titulo">' + (card.icone ? card.icone + " " : "") + card.titulo + '</h3>' +
      (card.subtitulo ? '<p class="expansao-card-sub">' + card.subtitulo + '</p>' : "") +
      (card.texto || []).map(p).join("");
    (card.revelacoes || []).forEach(function (r) {
      html += '<details class="expansao-revelacao"><summary>🔮 ' + r.titulo + '</summary>' + p(r.texto) + '</details>';
    });
    if (card.dica) html += '<p class="expansao-dica">💡 ' + card.dica + '</p>';
    if (card.pense) html += '<p class="expansao-pense"><strong>Pense nisto:</strong> ' + card.pense + '</p>';
    if (card.desafio) html += '<p class="expansao-desafio"><strong>Desafio em casa:</strong> ' + card.desafio + '</p>';
    html += '</article>';
    return html;
  }

  // ---------- Poder Rúnico e conquistas ----------
  // sem texto, não aparece aviso (a janela já mostra o ganho)
  function darXP(quantidade, texto, icone) {
    if (!(quantidade > 0) || typeof obterEstadoJogo !== "function" || typeof salvarEstadoJogo !== "function") return;
    try {
      var jogo = obterEstadoJogo();
      jogo.xp += quantidade;
      salvarEstadoJogo(jogo);
      if (typeof atualizarBarraXP === "function") atualizarBarraXP();
      if (texto && typeof mostrarToast === "function") mostrarToast(texto + " +" + quantidade + " PR", icone || "✨");
      if (typeof somTocar === "function") somTocar("xp");
    } catch (e) { /* o XP é bônus: o progresso da expansão continua salvo */ }
  }
  // Põe as conquistas da expansão na lista do jogo (sem repetir)
  function registrarConquistas(lista) {
    if (typeof CONQUISTAS_DEFINICOES === "undefined") return;
    lista.forEach(function (def) {
      if (!CONQUISTAS_DEFINICOES.some(function (d) { return d.id === def.id; })) CONQUISTAS_DEFINICOES.push(def);
    });
  }
  // Conquista manual (condicao null): entra uma vez só
  function darConquista(id) {
    if (typeof obterEstadoJogo !== "function" || typeof CONQUISTAS_DEFINICOES === "undefined") return false;
    var def = CONQUISTAS_DEFINICOES.filter(function (d) { return d.id === id; })[0];
    if (!def) return false;
    var jogo = obterEstadoJogo();
    if (jogo.conquistas.indexOf(id) !== -1) return false;
    jogo.conquistas.push(id);
    salvarEstadoJogo(jogo);
    if (typeof mostrarToast === "function") mostrarToast("Conquista: " + def.nome, def.icone);
    if (typeof somTocar === "function") somTocar("conquista");
    if (typeof atualizarGaleriaConquistas === "function") atualizarGaleriaConquistas();
    return true;
  }

  window.expansoesReino = {
    lerEstado: lerEstado,
    gravarEstado: gravarEstado,
    adicionarPortal: adicionarPortal,
    atualizarPortal: atualizarPortal,
    abrirJanela: abrirJanela,
    janelaAberta: function () { return janelaAtual; },
    montarOpcoes: montarOpcoes,
    embaralhar: embaralhar,
    htmlCard: htmlCard,
    darXP: darXP,
    registrarConquistas: registrarConquistas,
    darConquista: darConquista,
  };
})();
