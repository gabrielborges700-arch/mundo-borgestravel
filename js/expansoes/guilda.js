/**
 * guilda.js — A GUILDA DOS PERITOS (primeira versão: 4 casos e o Manual do Perito)
 * Os textos ficam em js/dados/guilda-casos.js; o visual em estilos/guilda.css.
 * Usa as peças comuns de js/expansoes/expansoes.js (carregado antes).
 *
 * COMO SE JOGA UM CASO
 *  1. Dossiê: a cena, o croqui da fissura e as pistas. Cada pista custa
 *     "horas do perito" e o orçamento é curto (3 h): é preciso escolher.
 *     Com o js/expansoes/pericia-campo.js, as pistas são procuradas com a
 *     lupa na foto do lugar; a lista fica logo abaixo, para quem preferir.
 *  2. Laudo: causa, mecanismo e conceito (3 perguntas, opções embaralhadas).
 *  3. Tribunal: o vilão volta como advogado de defesa e contesta; depois vem
 *     a recomendação que vai no laudo.
 *  4. Veredito: 5 pontos possíveis (3 do laudo, 1 do Tribunal, 1 da
 *     recomendação). 5 = ★★★, 4 = ★★, 3 = ★. Com cada comentário do Mago.
 *
 * O QUE FICA SALVO ("borgestravel_guilda")
 *  { casos: { <id>: { estrelas (a melhor), tentativas, dia } } }
 *  Cada estrela NOVA vale +15 PR (melhorar de 1 para 3 dá +30). Poder
 *  Rúnico nunca diminui. Patentes: Perito Aprendiz (1 estrela), Perito
 *  (6 estrelas) e Perito-Mor (12 estrelas), cada uma com sua conquista.
 *
 * PARA TESTES: window.guildaPeritos = { abrir, abrirCaso, abrirManual,
 *  pontuar, estrelasDe, estado, capituloLido, DADOS }
 */
(function () {
  "use strict";
  var EXP = window.expansoesReino;
  var DADOS = window.GUILDA_DADOS;
  if (!EXP || !DADOS || typeof document === "undefined") return;

  var CHAVE = "borgestravel_guilda";
  var XP_POR_ESTRELA = 15;
  var TOTAL_ESTRELAS = DADOS.casos.length * 3;
  var janela = null;
  var esc = escaparHTML;

  var CONQUISTAS = [
    { id: "guilda-aprendiz", nome: "Perito Aprendiz", desc: "Resolveu o primeiro caso da Guilda dos Peritos", icone: "🔍", condicao: null },
    { id: "guilda-perito", nome: "Perito da Guilda", desc: "Juntou 6 estrelas no Brasão da Guilda", icone: "🧭", condicao: null },
    { id: "guilda-perito-mor", nome: "Perito-Mor", desc: "Fechou os 4 casos da Guilda com 3 estrelas cada", icone: "🏅", condicao: null },
  ];
  EXP.registrarConquistas(CONQUISTAS);

  // ---------- Estado ----------
  function estado() {
    var e = EXP.lerEstado(CHAVE);
    if (!e.casos || typeof e.casos !== "object") e.casos = {};
    if (!e.lidos || typeof e.lidos !== "object") e.lidos = {};
    return e;
  }
  // capítulos do Manual já abertos (o Atlas das Maravilhas usa para marcar "você já leu")
  function capituloLido(id) { return !!estado().lidos[id]; }
  function estrelasDe(id) {
    var c = estado().casos[id];
    return c ? limitarEntre(Number(c.estrelas) || 0, 0, 3) : 0;
  }
  function totalEstrelas() {
    return DADOS.casos.reduce(function (soma, c) { return soma + estrelasDe(c.id); }, 0);
  }
  function patenteAtual(total) {
    var atual = null;
    DADOS.patentes.forEach(function (p) { if (total >= p.estrelas) atual = p; });
    return atual;
  }
  function textoEstrelas(n) {
    var s = "";
    for (var i = 0; i < 3; i++) s += i < n ? "★" : "☆";
    return s;
  }
  function caso(id) { return DADOS.casos.filter(function (c) { return c.id === id; })[0]; }
  function capitulo(id) { return DADOS.manual.filter(function (c) { return c.id === id; })[0]; }
  function horas(h) { return numeroBR(h, h % 1 ? 1 : 0) + " h"; }

  // ---------- Croquis das fissuras (SVG desenhado aqui, sem imagem) ----------
  function moldura(conteudo, legenda) {
    return '<svg class="guilda-croqui" viewBox="0 0 320 150" role="img" aria-label="' + esc(legenda) + '">' +
      '<rect x="1" y="1" width="318" height="148" rx="6" class="gc-fundo"/>' + conteudo + '</svg>';
  }
  var DESENHOS = {
    viga: function () {
      var s = "";
      // cargas (sacos de trigo) em cima
      [90, 130, 170, 210, 250].forEach(function (x) { s += '<path class="gc-seta" d="M' + x + ' 22 V50 M' + (x - 4) + ' 44 L' + x + ' 50 L' + (x + 4) + ' 44"/>'; });
      s += '<text x="160" y="16" class="gc-texto" text-anchor="middle">sacos de trigo no mezanino</text>';
      s += '<rect x="28" y="56" width="264" height="32" class="gc-peca"/>';
      s += '<path class="gc-apoio" d="M44 88 L32 112 H56 Z M276 88 L264 112 H288 Z"/>';
      // diagonais perto dos apoios, subindo para o meio
      s += '<path class="gc-fissura" d="M60 88 L64 82 L66 78 L71 72 L74 66 L79 60"/>';
      s += '<path class="gc-fissura" d="M72 88 L76 81 L80 75 L84 69 L89 62"/>';
      s += '<path class="gc-fissura" d="M260 88 L256 82 L254 78 L249 72 L246 66 L241 60"/>';
      s += '<path class="gc-fissura" d="M248 88 L244 81 L240 75 L236 69 L231 62"/>';
      // flexão fininha no meio (normal)
      s += '<path class="gc-fissura-fina" d="M150 88 V80 M160 88 V78 M170 88 V81"/>';
      s += '<text x="160" y="132" class="gc-texto" text-anchor="middle">diagonais perto dos apoios · fios finos no meio</text>';
      return s;
    },
    parede: function () {
      var s = '<rect x="20" y="18" width="280" height="104" class="gc-peca"/>';
      for (var y = 28; y < 122; y += 10) s += '<path class="gc-junta" d="M20 ' + y + ' H300"/>';
      for (var linha = 0, yy = 18; yy < 122; yy += 10, linha++) {
        for (var x = 20 + (linha % 2 ? 14 : 0); x < 300; x += 28) s += '<path class="gc-junta" d="M' + x + ' ' + yy + ' V' + (yy + 10) + '"/>';
      }
      // fundação: o trecho da direita um pouco mais baixo
      s += '<path class="gc-fundacao" d="M14 122 H200 L206 125 H306 V134 H14 Z"/>';
      // fissura em escada subindo para o canto direito, o lado que afundou
      var d = "M146 118", cx = 146, cy = 118;
      for (var k = 0; k < 9; k++) { cx += 14; d += " H" + cx; cy -= 10; d += " V" + cy; }
      s += '<path class="gc-fissura" d="' + d + '"/>';
      // selo de gesso rachado
      s += '<rect x="191" y="72" width="22" height="12" rx="2" class="gc-selo"/><path class="gc-fissura" d="M204 72 L201 78 L203 84"/>';
      s += '<text x="160" y="146" class="gc-texto" text-anchor="middle">fissura em escada pelas juntas · selo de gesso</text>';
      return s;
    },
    marquise: function () {
      var s = '<rect x="20" y="22" width="280" height="96" class="gc-peca"/>';
      [44, 70, 96].forEach(function (y) { s += '<path class="gc-barra-escondida" d="M24 ' + y + ' H296"/>'; });
      s += '<path class="gc-fissura" d="M40 44 H118 M150 44 H230 M60 70 H140 M180 70 H270 M50 96 H120"/>';
      s += '<ellipse cx="95" cy="52" rx="10" ry="6" class="gc-mancha"/><ellipse cx="200" cy="78" rx="12" ry="7" class="gc-mancha"/><ellipse cx="240" cy="52" rx="8" ry="5" class="gc-mancha"/>';
      s += '<path class="gc-buraco" d="M150 88 L176 84 L196 90 L192 106 L166 108 L148 101 Z"/><path class="gc-barra" d="M146 96 H200"/>';
      s += '<text x="160" y="136" class="gc-texto" text-anchor="middle">vista de baixo · linhas tracejadas: onde estão as barras</text>';
      return s;
    },
    umidade: function () {
      var s = '<rect x="20" y="14" width="280" height="110" class="gc-peca"/>';
      s += '<path class="gc-umido" d="M20 124 V90 Q50 84 80 90 T140 88 T200 91 T260 87 T300 90 V124 Z"/>';
      [40, 70, 105, 130, 170, 205, 235, 270].forEach(function (x, i) { s += '<circle cx="' + x + '" cy="' + (86 + (i % 3) * 3) + '" r="2.2" class="gc-sal"/>'; });
      s += '<path class="gc-descasca" d="M60 104 l10 -4 l6 6 l-9 5 Z M190 108 l12 -3 l3 8 l-11 2 Z"/>';
      s += '<path class="gc-piso" d="M10 124 H310"/>';
      s += '<text x="160" y="142" class="gc-texto" text-anchor="middle">faixa úmida rente ao piso · pontos brancos · tinta estufada</text>';
      return s;
    },
  };
  function croqui(c) {
    var f = DESENHOS[c.desenho];
    return f ? moldura(f(), c.legendaDesenho) : "";
  }

  // ---------- Telas ----------
  function abrir() {
    janela = EXP.abrirJanela({ id: "guilda", titulo: "Guilda dos Peritos", classe: "guilda-janela", aoFechar: function () { janela = null; EXP.atualizarPortal("guilda"); } });
    telaCasa();
    return janela;
  }
  function garantirJanela() { if (!janela || !janela.overlay.parentNode) abrir(); }

  function telaCasa() {
    garantirJanela();
    var total = totalEstrelas();
    var patente = patenteAtual(total);
    var html =
      '<h2 class="font-display js-sem-margem-topo guilda-titulo">🔎 Casa da Guilda dos Peritos</h2>' +
      '<p class="guilda-fala"><strong>Decana Lupércia:</strong> “Aqui a gente não constrói: a gente investiga. Cada rachadura é uma frase que a estrutura escreveu. Escolha um caso, examine as pistas com as horas que tiver e defenda o seu laudo no Tribunal.”</p>' +
      '<div class="guilda-brasao" aria-label="Brasão da Guilda: ' + total + ' de ' + TOTAL_ESTRELAS + ' estrelas">' +
        '<span class="guilda-brasao-icone" aria-hidden="true">' + (patente ? patente.icone : "🛡️") + '</span>' +
        '<span><strong>' + (patente ? patente.nome : "Visitante da Guilda") + '</strong><br>' +
        '<span class="guilda-brasao-estrelas">★ ' + total + ' de ' + TOTAL_ESTRELAS + ' estrelas</span></span>' +
      '</div>' +
      '<ul class="guilda-lista-casos">';
    DADOS.casos.forEach(function (c) {
      var n = estrelasDe(c.id);
      html += '<li class="guilda-caso-item">' +
        '<img class="guilda-caso-foto" src="imagens/pericia/' + c.id + '-p.webp?fr=49" alt="" width="640" height="400" loading="lazy" onerror="this.remove()">' +
        '<span class="guilda-caso-icone" aria-hidden="true">' + c.icone + '</span>' +
        '<span class="guilda-caso-texto"><strong>Caso ' + c.numero + ': ' + esc(c.nome) + '</strong><br>' +
        '<span class="guilda-caso-lugar">' + esc(c.lugar) + '</span><br>' +
        '<span class="guilda-estrelas" aria-label="' + n + ' de 3 estrelas">' + textoEstrelas(n) + '</span></span>' +
        '<button type="button" class="btn-gotico guilda-botao-caso" data-guilda-caso="' + c.id + '">' + (n ? "Refazer" : "Abrir o caso") + '</button>' +
        '</li>';
    });
    html += '</ul>' +
      '<div class="guilda-acoes"><button type="button" class="btn-gotico" data-guilda-manual="">📖 Manual do Perito</button></div>' +
      '<p class="guilda-aviso">' + esc(DADOS.aviso) + '</p>';
    janela.trocar(html);
    janela.conteudo.querySelectorAll("[data-guilda-caso]").forEach(function (b) {
      b.addEventListener("click", function () { abrirCaso(b.getAttribute("data-guilda-caso")); });
    });
    janela.conteudo.querySelector("[data-guilda-manual]").addEventListener("click", function () { abrirManual(); });
  }

  function abrirManual(capId, voltar) {
    garantirJanela();
    if (capId) {
      var cap = capitulo(capId);
      if (!cap) return;
      var e = estado();
      if (!e.lidos[capId]) { e.lidos[capId] = true; EXP.gravarEstado(CHAVE, e); }
      janela.trocar(
        '<button type="button" class="btn-gotico guilda-voltar" data-voltar="">← ' + (voltar ? "Voltar ao veredito" : "Voltar ao Manual") + '</button>' +
        '<h2 class="font-display guilda-titulo-pequeno">📖 Manual do Perito</h2>' + EXP.htmlCard(cap));
      janela.conteudo.querySelector("[data-voltar]").addEventListener("click", function () { if (voltar) voltar(); else abrirManual(); });
      if (window.manualVivo) manualVivo.montar(janela, capId); // o experimento do capítulo
      return;
    }
    var html = '<button type="button" class="btn-gotico guilda-voltar" data-voltar="">← Casa da Guilda</button>' +
      '<h2 class="font-display guilda-titulo">📖 Manual do Perito</h2>' +
      '<p class="guilda-intro">Oito capítulos para ler fissuras, manchas e trincas. Os quatro primeiros casos usam os capítulos P.1 a P.6; os outros dois preparam os próximos casos.' + (window.manualVivo ? ' Cada capítulo traz um experimento para você mexer.' : '') + '</p>' +
      '<ul class="guilda-lista-manual">';
    DADOS.manual.forEach(function (cap) {
      html += '<li><button type="button" class="btn-gotico guilda-botao-capitulo" data-cap="' + cap.id + '">' +
        (window.manualVivo ? '<img class="guilda-cap-foto" src="imagens/manual/' + cap.id.replace(".", "").toLowerCase() + '.webp?fr=49" alt="" width="640" height="360" loading="lazy" onerror="this.remove()">' : '') +
        '<span class="guilda-cap-nome">' + cap.icone + ' ' + cap.id + ' · ' + esc(cap.titulo) + '</span>' +
        (window.manualVivo && manualVivo.feito(cap.id) ? '<span class="guilda-cap-feito">Missão cumprida</span>' : '') + '</button></li>';
    });
    html += '</ul>';
    janela.trocar(html);
    janela.conteudo.querySelector("[data-voltar]").addEventListener("click", telaCasa);
    janela.conteudo.querySelectorAll("[data-cap]").forEach(function (b) {
      b.addEventListener("click", function () { abrirManual(b.getAttribute("data-cap")); });
    });
  }

  // ---------- Um caso ----------
  function abrirCaso(id) {
    var c = caso(id);
    if (!c) return;
    garantirJanela();
    var jogada = { caso: c, horasRestantes: c.horas, pistasVistas: {}, laudo: [null, null, null], tribunal: null, recomendacao: null, dica: false };
    telaDossie(jogada);
  }

  function passos(atual) {
    var nomes = ["Dossiê", "Laudo", "Tribunal", "Veredito"];
    return '<ol class="guilda-passos" aria-label="Etapas do caso">' + nomes.map(function (n, i) {
      return '<li class="' + (i === atual ? "guilda-passo-atual" : (i < atual ? "guilda-passo-feito" : "")) + '"' + (i === atual ? ' aria-current="step"' : "") + '>' + (i + 1) + '. ' + n + '</li>';
    }).join("") + '</ol>';
  }

  function telaDossie(j) {
    var c = j.caso;
    var html =
      '<button type="button" class="btn-gotico guilda-voltar" data-voltar="">← Casa da Guilda</button>' +
      passos(0) +
      '<h2 class="font-display guilda-titulo">' + c.icone + ' Caso ' + c.numero + ': ' + esc(c.nome) + '</h2>' +
      '<p class="guilda-caso-lugar">' + esc(c.lugar) + ' · Testemunhas: ' + esc(c.testemunhas) + '</p>' +
      c.abertura.map(function (f) { return '<p class="guilda-fala"><strong>' + esc(f.quem) + ':</strong> “' + f.fala + '”</p>'; }).join("") +
      htmlCampo(c) +
      '<figure class="guilda-figura">' + croqui(c) + '<figcaption>' + esc(c.legendaDesenho) + '</figcaption></figure>' +
      '<p class="guilda-horas" aria-live="polite"></p>' +
      (temCampo(c) ? '<details class="pcm-lista"' + (j.emLista ? " open" : "") + '><summary>Ver as pistas em lista</summary><ul class="guilda-pistas"></ul></details>' : '<ul class="guilda-pistas"></ul>') +
      '<div class="guilda-dica-caixa"><button type="button" class="btn-gotico guilda-botao-dica" data-dica="">💬 Pedir uma dica à Decana (grátis)</button></div>' +
      '<div class="guilda-acoes"><button type="button" class="btn-gotico guilda-avancar" data-avancar="">Montar o laudo →</button></div>';
    janela.trocar(html);
    var cont = janela.conteudo;
    cont.querySelector("[data-voltar]").addEventListener("click", telaCasa);
    cont.querySelector("[data-avancar]").addEventListener("click", function () { telaLaudo(j); });
    var caixaDica = cont.querySelector(".guilda-dica-caixa");
    function mostrarDica() {
      caixaDica.innerHTML = '<p class="guilda-fala"><strong>Decana Lupércia:</strong> “' + c.dicaDecana + '”</p>';
    }
    if (j.dica) mostrarDica();
    else cont.querySelector("[data-dica]").addEventListener("click", function () { j.dica = true; mostrarDica(); });
    desenharPistas(j);
    var entrada = cont.querySelector(".pcm-entrada");
    if (entrada) {
      entrada.querySelector("img").onerror = function () { entrada.remove(); var l = cont.querySelector(".pcm-lista"); if (l) l.open = true; };
      entrada.addEventListener("click", function () { irAoCampo(j); });
      cont.querySelector(".pcm-lista").addEventListener("toggle", function () { j.emLista = this.open; });
    }
  }

  // ---------- Perícia de campo (js/expansoes/pericia-campo.js) ----------
  function temCampo(c) { return !!(window.periciaCampo && window.periciaCampo.tem(c.id)); }
  function htmlCampo(c) {
    if (!temCampo(c)) return "";
    return '<button type="button" class="pcm-entrada"><img alt="" src="' + window.periciaCampo.imagem(c.id, "-m") + '">' +
      '<span class="pcm-entrada-faixa font-display">' + esc(window.periciaCampo.entrada(c.id)) + '<small>Procure as pistas com a lupa</small></span></button>';
  }
  function irAoCampo(j) {
    window.periciaCampo.abrir(j, {
      examinar: function (p) { return examinar(j, p); },
      laudo: function () { telaLaudo(j); },
      sair: function () { telaDossie(j); },
      lista: function () { j.emLista = true; telaDossie(j); mostrarToast("A foto do lugar não abriu. As pistas estão na lista.", "🔎"); },
    });
  }
  // gasta as horas da pista; devolve false quando não sobra tempo
  function examinar(j, p) {
    if (j.pistasVistas[p.id]) return true;
    if (!(p.custo <= j.horasRestantes + 1e-9)) return false;
    j.horasRestantes = Math.round((j.horasRestantes - p.custo) * 10) / 10;
    j.pistasVistas[p.id] = true;
    return true;
  }

  function desenharPistas(j) {
    var c = j.caso, cont = janela.conteudo;
    cont.querySelector(".guilda-horas").innerHTML = '⏳ <strong>Horas do perito:</strong> ' + horas(j.horasRestantes) + ' de ' + horas(c.horas) +
      (j.horasRestantes <= 0 ? " · o tempo acabou, monte o laudo com o que você tem" : "");
    var lista = cont.querySelector(".guilda-pistas");
    lista.innerHTML = "";
    c.pistas.forEach(function (p) {
      var li = criarElemento("li", "guilda-pista");
      if (j.pistasVistas[p.id]) {
        li.classList.add("guilda-pista-vista");
        li.innerHTML = '<p class="guilda-pista-nome">' + p.icone + ' ' + esc(p.nome) + '</p><p class="guilda-pista-texto">' + p.texto + '</p>';
      } else {
        var cabe = p.custo <= j.horasRestantes + 1e-9;
        var b = criarBotao(p.icone + " " + p.nome + " (" + horas(p.custo) + ")", function () {
          if (!examinar(j, p)) return;
          desenharPistas(j);
          var nova = janela.conteudo.querySelector('[data-pista="' + p.id + '"]');
          if (nova) { nova.setAttribute("tabindex", "-1"); try { nova.focus(); } catch (e) {} }
        }, "guilda-botao-pista");
        b.disabled = !cabe;
        if (!cabe) b.setAttribute("title", "Não sobra tempo para esta pista");
        li.appendChild(b);
      }
      li.setAttribute("data-pista", p.id);
      lista.appendChild(li);
    });
  }

  function telaLaudo(j) {
    var c = j.caso;
    var html =
      '<button type="button" class="btn-gotico guilda-voltar" data-voltar="">← Voltar ao dossiê</button>' +
      passos(1) +
      '<h2 class="font-display guilda-titulo">📝 O laudo de ' + esc(c.nome.replace(/^O Caso d[aoe]s? /, "")) + '</h2>' +
      '<p class="guilda-fala"><strong>Decana Lupércia:</strong> “Monte o laudo, aprendiz: causa, mecanismo e conceito.”</p>' +
      resumoPistas(j) +
      '<div class="guilda-perguntas"></div>' +
      '<p class="guilda-falta" aria-live="polite"></p>' +
      '<div class="guilda-acoes"><button type="button" class="btn-gotico guilda-avancar" data-avancar="">Entregar o laudo ao Tribunal →</button></div>';
    janela.trocar(html);
    var cont = janela.conteudo;
    cont.querySelector("[data-voltar]").addEventListener("click", function () { telaDossie(j); });
    var area = cont.querySelector(".guilda-perguntas");
    c.laudo.forEach(function (q, i) {
      var bloco = criarElemento("div", "guilda-pergunta");
      bloco.appendChild(criarElemento("p", "js-enunciado", q.pergunta));
      var opcoes = criarElemento("div");
      EXP.montarOpcoes(opcoes, q.opcoes, function (indice) { j.laudo[i] = indice; });
      if (j.laudo[i] !== null) marcar(opcoes, j.laudo[i]);
      bloco.appendChild(opcoes);
      area.appendChild(bloco);
    });
    cont.querySelector("[data-avancar]").addEventListener("click", function () {
      if (j.laudo.indexOf(null) !== -1) { cont.querySelector(".guilda-falta").textContent = "Escolha uma resposta em cada uma das três partes do laudo."; return; }
      telaTribunal(j);
    });
  }
  function marcar(container, indice) {
    var b = container.querySelector('[data-opcao="' + indice + '"]');
    if (b) { b.classList.add("opcao-marcada"); b.setAttribute("aria-pressed", "true"); }
  }
  function resumoPistas(j) {
    var vistas = j.caso.pistas.filter(function (p) { return j.pistasVistas[p.id]; });
    if (!vistas.length) return '<p class="guilda-intro">Você não examinou nenhuma pista. Ainda dá para voltar ao dossiê.</p>';
    return '<details class="guilda-resumo"><summary>🗂️ Suas pistas (' + vistas.length + ')</summary><ul>' +
      vistas.map(function (p) { return '<li>' + p.icone + ' ' + p.texto + '</li>'; }).join("") + '</ul></details>';
  }

  function telaTribunal(j) {
    var c = j.caso, t = c.tribunal, r = c.recomendacao;
    var html =
      '<button type="button" class="btn-gotico guilda-voltar" data-voltar="">← Voltar ao laudo</button>' +
      passos(2) +
      '<h2 class="font-display guilda-titulo">⚖️ O Tribunal da Guilda</h2>' +
      '<p class="guilda-fala guilda-fala-defesa"><strong>' + c.defesa.icone + ' ' + esc(c.defesa.nome) + ', advogado de ' + esc(c.defesa.cliente) + ':</strong> “' + t.fala + '”</p>' +
      '<div class="guilda-pergunta" data-parte="tribunal"><p class="js-enunciado">' + t.pergunta + '</p><div></div></div>' +
      '<div class="guilda-pergunta" data-parte="recomendacao"><p class="js-enunciado">' + r.pergunta + '</p><div></div></div>' +
      '<p class="guilda-falta" aria-live="polite"></p>' +
      '<div class="guilda-acoes"><button type="button" class="btn-gotico guilda-avancar" data-avancar="">Ouvir o veredito →</button></div>';
    janela.trocar(html);
    var cont = janela.conteudo;
    cont.querySelector("[data-voltar]").addEventListener("click", function () { telaLaudo(j); });
    var boxT = cont.querySelector('[data-parte="tribunal"] div');
    EXP.montarOpcoes(boxT, t.opcoes, function (i) { j.tribunal = i; });
    if (j.tribunal !== null) marcar(boxT, j.tribunal);
    var boxR = cont.querySelector('[data-parte="recomendacao"] div');
    EXP.montarOpcoes(boxR, r.opcoes, function (i) { j.recomendacao = i; });
    if (j.recomendacao !== null) marcar(boxR, j.recomendacao);
    cont.querySelector("[data-avancar]").addEventListener("click", function () {
      if (j.tribunal === null || j.recomendacao === null) { cont.querySelector(".guilda-falta").textContent = "Responda ao advogado e escolha a recomendação."; return; }
      telaVeredito(j);
    });
  }

  // Pontos: 1 por parte certa do laudo, 1 pelo Tribunal, 1 pela recomendação
  function pontuar(c, escolhas) {
    var pontos = 0;
    c.laudo.forEach(function (q, i) { if (q.opcoes[escolhas.laudo[i]] && q.opcoes[escolhas.laudo[i]].certa) pontos++; });
    if (c.tribunal.opcoes[escolhas.tribunal] && c.tribunal.opcoes[escolhas.tribunal].certa) pontos++;
    if (c.recomendacao.opcoes[escolhas.recomendacao] && c.recomendacao.opcoes[escolhas.recomendacao].certa) pontos++;
    var estrelas = pontos >= 5 ? 3 : pontos === 4 ? 2 : pontos === 3 ? 1 : 0;
    return { pontos: pontos, estrelas: estrelas };
  }

  function registrarResultado(c, estrelas) {
    var e = estado();
    var antes = e.casos[c.id] ? limitarEntre(Number(e.casos[c.id].estrelas) || 0, 0, 3) : 0;
    var registro = e.casos[c.id] || { estrelas: 0, tentativas: 0 };
    registro.tentativas = (Number(registro.tentativas) || 0) + 1;
    registro.estrelas = Math.max(antes, estrelas);
    registro.dia = typeof dataISO === "function" ? dataISO(new Date()) : "";
    e.casos[c.id] = registro;
    EXP.gravarEstado(CHAVE, e);
    var novas = Math.max(0, estrelas - antes);
    return { antes: antes, novas: novas };
  }

  function verificarPatentes() {
    var total = totalEstrelas();
    if (total >= 1) EXP.darConquista("guilda-aprendiz");
    if (total >= 6) EXP.darConquista("guilda-perito");
    if (total >= TOTAL_ESTRELAS) EXP.darConquista("guilda-perito-mor");
  }

  function linhaCorrecao(rotulo, opcoes, escolhida) {
    var o = opcoes[escolhida];
    var certa = opcoes.filter(function (x) { return x.certa; })[0];
    var ok = o && o.certa;
    return '<li class="' + (ok ? "guilda-certo" : "guilda-errado") + '">' +
      '<strong>' + (ok ? "✓ " : "✗ ") + rotulo + ':</strong> ' + esc(o ? o.texto : "") +
      '<br><span class="guilda-porque">🧙 ' + (o ? o.porque : "") + '</span>' +
      (ok ? "" : '<br><span class="guilda-resposta-certa">Resposta da Guilda: ' + esc(certa.texto) + '</span>') +
      '</li>';
  }

  function telaVeredito(j) {
    var c = j.caso;
    var r = pontuar(c, j);
    var antesTotal = totalEstrelas();
    var reg = registrarResultado(c, r.estrelas);
    var html =
      passos(3) +
      '<h2 class="font-display guilda-titulo">🏛️ Veredito: ' + esc(c.nome) + '</h2>' +
      '<p class="guilda-estrelas-grandes" aria-label="' + r.estrelas + ' de 3 estrelas">' + textoEstrelas(r.estrelas) + '</p>' +
      '<p class="guilda-placar">' + r.pontos + ' de 5 pontos no laudo e no Tribunal.</p>' +
      '<ul class="guilda-correcao">' +
        linhaCorrecao("Causa", c.laudo[0].opcoes, j.laudo[0]) +
        linhaCorrecao("Mecanismo", c.laudo[1].opcoes, j.laudo[1]) +
        linhaCorrecao("Conceito", c.laudo[2].opcoes, j.laudo[2]) +
        linhaCorrecao("Resposta ao advogado", c.tribunal.opcoes, j.tribunal) +
        linhaCorrecao("Recomendação", c.recomendacao.opcoes, j.recomendacao) +
      '</ul>';
    if (r.estrelas > 0) {
      html += '<p class="guilda-fala"><strong>Decana Lupércia:</strong> “' + c.fecho.decana + '”</p>' +
        '<p class="guilda-fala"><strong>Mago Aurelius:</strong> “' + c.fecho.aurelius + '”</p>';
    } else {
      html += '<p class="guilda-fala"><strong>Mago Aurelius:</strong> “O Tribunal não aceitou o laudo desta vez. Releia as pistas e os comentários acima e tente de novo: todo perito já errou um diagnóstico.”</p>';
    }
    if (reg.novas > 0) html += '<p class="guilda-premio">✨ ' + reg.novas + (reg.novas > 1 ? " estrelas novas" : " estrela nova") + ' no Brasão: +' + (reg.novas * XP_POR_ESTRELA) + ' Poder Rúnico.</p>';
    else if (reg.antes > 0 && r.estrelas <= reg.antes) html += '<p class="guilda-premio">O Brasão guarda a sua melhor nota neste caso: ' + textoEstrelas(reg.antes) + '.</p>';
    html += '<p class="guilda-aviso">' + esc(DADOS.aviso) + '</p><div class="guilda-acoes">';
    if (r.estrelas < 3) html += '<button type="button" class="btn-gotico" data-repetir="">🔁 Refazer o caso</button>';
    c.manual.forEach(function (capId) {
      var cap = capitulo(capId);
      if (cap) html += '<button type="button" class="btn-gotico" data-cap="' + capId + '">📖 Ler ' + capId + ' · ' + esc(cap.titulo) + '</button>';
    });
    html += '<button type="button" class="btn-gotico" data-voltar="">🔎 Casa da Guilda</button></div>';
    janela.trocar(html);
    var cont = janela.conteudo;
    var repetir = cont.querySelector("[data-repetir]");
    if (repetir) repetir.addEventListener("click", function () { abrirCaso(c.id); });
    cont.querySelector("[data-voltar]").addEventListener("click", telaCasa);
    cont.querySelectorAll("[data-cap]").forEach(function (b) {
      b.addEventListener("click", function () { abrirManual(b.getAttribute("data-cap"), function () { telaVeredito2(j, r, reg); }); });
    });

    if (typeof somTocar === "function") somTocar(r.estrelas > 0 ? "acerto" : "erro");
    if (reg.novas > 0) EXP.darXP(reg.novas * XP_POR_ESTRELA, "Guilda dos Peritos:", "🔎");
    else if (r.estrelas === 0 && typeof concederXPConsolo === "function") { try { concederXPConsolo("guilda-" + c.id); } catch (e) {} }
    if (totalEstrelas() > antesTotal) verificarPatentes();
    EXP.atualizarPortal("guilda");
  }
  // Volta ao veredito já calculado (depois de ler um capítulo), sem pontuar de novo
  function telaVeredito2(j, r, reg) {
    var c = j.caso;
    janela.trocar(
      passos(3) +
      '<h2 class="font-display guilda-titulo">🏛️ Veredito: ' + esc(c.nome) + '</h2>' +
      '<p class="guilda-estrelas-grandes" aria-label="' + r.estrelas + ' de 3 estrelas">' + textoEstrelas(r.estrelas) + '</p>' +
      '<p class="guilda-placar">' + r.pontos + ' de 5 pontos no laudo e no Tribunal.</p>' +
      '<div class="guilda-acoes">' + (r.estrelas < 3 ? '<button type="button" class="btn-gotico" data-repetir="">🔁 Refazer o caso</button>' : "") +
      '<button type="button" class="btn-gotico" data-voltar="">🔎 Casa da Guilda</button></div>');
    var cont = janela.conteudo;
    var repetir = cont.querySelector("[data-repetir]");
    if (repetir) repetir.addEventListener("click", function () { abrirCaso(c.id); });
    cont.querySelector("[data-voltar]").addEventListener("click", telaCasa);
  }

  // ---------- Portal na seção de Expansões ----------
  function iniciar() {
    EXP.adicionarPortal({
      id: "guilda", icone: "🔎", titulo: "A Guilda dos Peritos",
      texto: "Investigue obras machucadas: escolha as pistas com as horas que tiver, monte o laudo e enfrente o Tribunal.",
      rotuloBotao: "Entrar na Guilda",
      abrir: abrir,
      progresso: function () {
        var total = totalEstrelas(), p = patenteAtual(total);
        return "★ " + total + " de " + TOTAL_ESTRELAS + " estrelas" + (p ? " · " + p.nome : "");
      },
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();

  window.guildaPeritos = {
    abrir: abrir, abrirCaso: abrirCaso, abrirManual: abrirManual, telaCasa: telaCasa,
    pontuar: pontuar, estrelasDe: estrelasDe, totalEstrelas: totalEstrelas, estado: estado, capituloLido: capituloLido, DADOS: DADOS,
  };
})();
