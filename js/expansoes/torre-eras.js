/**
 * torre-eras.js — A TORRE DAS ERAS (8 andares de história da engenharia)
 * Os textos ficam em js/dados/torre-eras-dados.js; o visual em
 * estilos/torre-eras.css. Usa as peças de js/expansoes/expansoes.js.
 *
 * COMO FUNCIONA
 *  - Cada andar tem 4 cards, uma missão com 3 decisões e uma relíquia.
 *  - O Andar 1 já está aberto. Vencer a missão de um andar abre o próximo
 *    (os andares contam uma história em ordem). Isso NÃO depende de
 *    terminar os reinos: nada do jogo principal fica trancado.
 *  - Na missão, a escolha errada mostra a consequência e a ciência por
 *    trás dela; o aprendiz tenta outra opção. Ninguém "morre".
 *  - Primeira vitória num andar: +20 PR, relíquia acesa no vitral e a
 *    conquista do andar. Os 8 andares dão a conquista Guardião das Eras.
 *  - Três simulações em texto: A Corrente Pendurada (Andar 4), A Onda
 *    Contra a Torre (Andar 5) e Encher o Tanque (Andar 8).
 *
 * O QUE FICA SALVO ("borgestravel_torre_eras")
 *  { andares: { <numero>: { vitoria: true, dia } }, lidos: { <id do card>: true } }
 *
 * PARA TESTES: window.torreEras = { abrir, abrirAndar, abrirCard,
 *  abrirMissao, abrirSimulacao, andarAberto, estado, tensaoTanque, DADOS }
 */
(function () {
  "use strict";
  var EXP = window.expansoesReino;
  var DADOS = window.TORRE_ERAS_DADOS;
  if (!EXP || !DADOS || typeof document === "undefined") return;

  var CHAVE = "borgestravel_torre_eras";
  var XP_VITORIA = 20;
  var ANDARES = DADOS.andares;
  var janela = null;
  var esc = escaparHTML;

  EXP.registrarConquistas(ANDARES.map(function (a) {
    return { id: a.conquista.id, nome: a.conquista.nome, desc: a.conquista.desc, icone: a.conquista.icone, condicao: null };
  }).concat([{ id: DADOS.topo.id, nome: DADOS.topo.nome, desc: DADOS.topo.desc, icone: DADOS.topo.icone, condicao: null }]));

  // ---------- Estado ----------
  function estado() {
    var e = EXP.lerEstado(CHAVE);
    if (!e.andares || typeof e.andares !== "object") e.andares = {};
    if (!e.lidos || typeof e.lidos !== "object") e.lidos = {};
    return e;
  }
  function venceu(n) { var a = estado().andares[n]; return !!(a && a.vitoria); }
  function andarAberto(n) { return n === 1 || venceu(n - 1); }
  function totalVitorias() { return ANDARES.filter(function (a) { return venceu(a.numero); }).length; }
  function andar(n) { return ANDARES.filter(function (a) { return a.numero === n; })[0]; }
  function marcarLido(id) {
    var e = estado();
    if (e.lidos[id]) return;
    e.lidos[id] = true;
    EXP.gravarEstado(CHAVE, e);
  }

  // ---------- Vitral (SVG): 8 vidros e uma rosácea que acende no fim ----------
  // O desenho próprio de um emoji dentro do vitral (emblemas.js); sem ele, "" e fica o emoji
  function desenhoNoVitral(emoji, x, y, tam) { return window.emblemas ? window.emblemas.emSvg(emoji, x, y, tam) : ""; }

  function vitral() {
    var s = '<svg class="torre-vitral" viewBox="0 0 220 300" role="img" aria-label="Vitral da Torre: ' + totalVitorias() + ' de 8 relíquias acesas">';
    s += '<path class="tv-moldura" d="M10 295 V110 Q10 10 110 6 Q210 10 210 110 V295 Z"/>';
    var completo = totalVitorias() === ANDARES.length;
    if (window.cenasTorre && cenasTorre.vitral) s += cenasTorre.vitral(ANDARES.map(function (a) { return venceu(a.numero); }), completo); // as fotos do vitral
    s += '<circle cx="110" cy="70" r="40" class="tv-rosacea' + (completo ? " tv-aceso" : "") + '"/>';
    for (var k = 0; k < 8; k++) {
      var ang = (Math.PI * 2 * k) / 8;
      s += '<path class="tv-raio" d="M110 70 L' + (110 + Math.cos(ang) * 40).toFixed(1) + ' ' + (70 + Math.sin(ang) * 40).toFixed(1) + '"/>';
    }
    s += desenhoNoVitral(completo ? DADOS.topo.icone : "⏳", 110, 70, 32) || '<text x="110" y="78" text-anchor="middle" class="tv-icone-grande">' + (completo ? DADOS.topo.icone : "⏳") + '</text>';
    // vidros: duas colunas de 4, o Andar 1 embaixo à esquerda
    ANDARES.forEach(function (a, i) {
      var col = i % 2, linha = 3 - Math.floor(i / 2);
      var x = col ? 114 : 22, y = 122 + linha * 43;
      var aceso = venceu(a.numero);
      s += '<rect x="' + x + '" y="' + y + '" width="84" height="37" rx="6" class="tv-vidro tv-vidro-' + a.numero + (aceso ? " tv-aceso" : "") + '"/>';
      s += (aceso && desenhoNoVitral(a.reliquia.icone, x + 42, y + 18.5, 27)) || '<text x="' + (x + 42) + '" y="' + (y + 25) + '" text-anchor="middle" class="tv-icone">' + (aceso ? a.reliquia.icone : a.numero) + '</text>';
    });
    s += '</svg>';
    return s;
  }

  // ---------- Telas ----------
  function abrir() {
    janela = EXP.abrirJanela({ id: "torre", titulo: "Torre das Eras", classe: "torre-janela", aoFechar: function () { janela = null; EXP.atualizarPortal("torre"); if (naTorre()) torreSubir.voltou(); } });
    telaTorre();
    return janela;
  }
  // A torre por fora (torre-subir.js): quando ela está aberta atrás, voltar é fechar a janela
  function naTorre() { return window.torreSubir && torreSubir.aberta(); }
  function voltarATorre() { if (naTorre() && janela) janela.fechar(); else telaTorre(); }
  function vestir(n) { if (window.torreSubir) torreSubir.vestir(janela, n); }
  function garantirJanela() { if (!janela || !janela.overlay.parentNode) abrir(); }

  function telaTorre() {
    garantirJanela();
    var v = totalVitorias();
    var html =
      '<h2 class="font-display js-sem-margem-topo torre-titulo">⏳ A Torre das Eras</h2>' +
      '<p class="torre-fala"><strong>Mago Aurelius:</strong> “Cada andar desta torre é um portal para um momento real em que a engenharia aprendeu na marra. Você vai trabalhar ao lado de mestres de verdade. Comece por baixo: cada missão vencida acende um vidro do vitral e abre o andar de cima.”</p>' +
      '<div class="torre-topo">' + vitral() +
      '<p class="torre-contagem">' + v + ' de ' + ANDARES.length + ' relíquias no vitral' + (v === ANDARES.length ? ". Você é " + DADOS.topo.nome + "!" : ".") + '</p></div>' +
      '<ol class="torre-lista" reversed>';
    ANDARES.slice().reverse().forEach(function (a) {
      var aberto = andarAberto(a.numero), feito = venceu(a.numero);
      html += '<li class="torre-andar-item' + (aberto ? "" : " torre-trancado") + '">' +
        '<span class="torre-andar-icone" aria-hidden="true">' + (aberto ? a.icone : "🔒") + '</span>' +
        '<span class="torre-andar-texto"><strong>Andar ' + a.numero + ': ' + esc(a.titulo) + '</strong><br>' +
        '<span class="torre-andar-lugar">' + esc(a.lugar) + ', ' + esc(a.ano) + '</span><br>' +
        '<span class="torre-andar-estado">' + (feito ? "✓ Relíquia: " + esc(a.reliquia.nome) : aberto ? "Portal aberto" : "Abre quando você vencer a missão do Andar " + (a.numero - 1)) + '</span></span>' +
        (aberto ? '<button type="button" class="btn-gotico torre-botao-andar" data-andar="' + a.numero + '">' + (feito ? "Revisitar" : "Entrar") + '</button>' : "") +
        '</li>';
    });
    html += '</ol><p class="torre-aviso">' + esc(DADOS.aviso) + '</p>';
    janela.trocar(html); vestir(0);
    janela.conteudo.querySelectorAll("[data-andar]").forEach(function (b) {
      b.addEventListener("click", function () { abrirAndar(Number(b.getAttribute("data-andar"))); });
    });
  }

  function abrirAndar(n) {
    var a = andar(n);
    if (!a) return;
    if (!andarAberto(n)) { telaTorre(); return; }
    garantirJanela();
    var e = estado();
    var html =
      '<button type="button" class="btn-gotico torre-voltar" data-voltar="">← A Torre</button>' +
      '<h2 class="font-display torre-titulo">' + a.icone + ' Andar ' + a.numero + ': ' + esc(a.titulo) + '</h2>' +
      '<p class="torre-andar-lugar">' + esc(a.lugar) + ', ' + esc(a.ano) + ' · Mestre: ' + esc(a.mestre) + '</p>' +
      '<p class="torre-resumo">' + esc(a.resumo) + '</p>' +
      '<h3 class="font-display torre-subtitulo">📜 Os cards do andar</h3><ul class="torre-cards">';
    a.cards.forEach(function (c) {
      html += '<li><button type="button" class="btn-gotico torre-botao-card" data-card="' + c.id + '">' +
        (e.lidos[c.id] ? "✓ " : "") + c.icone + ' ' + c.id + ' · ' + esc(c.titulo) + '</button></li>';
    });
    html += '</ul><div class="torre-acoes">';
    if (a.simulacao) html += '<button type="button" class="btn-gotico" data-sim="' + a.simulacao + '">🧪 ' + nomeSimulacao(a.simulacao) + '</button>';
    html += '<button type="button" class="btn-gotico torre-botao-missao" data-missao="">⚔️ ' + (venceu(n) ? "Refazer a missão" : "Começar a missão") + ': ' + esc(a.missao.nome) + '</button></div>';
    if (venceu(n)) html += '<p class="torre-reliquia-feita">' + a.reliquia.icone + ' <strong>' + esc(a.reliquia.nome) + ':</strong> ' + esc(a.reliquia.texto) + '</p>';
    janela.trocar(html); vestir(n);
    var cont = janela.conteudo;
    cont.querySelector("[data-voltar]").addEventListener("click", voltarATorre);
    cont.querySelectorAll("[data-card]").forEach(function (b) { b.addEventListener("click", function () { abrirCard(n, b.getAttribute("data-card")); }); });
    cont.querySelector("[data-missao]").addEventListener("click", function () { abrirMissao(n); });
    var sim = cont.querySelector("[data-sim]");
    if (sim) sim.addEventListener("click", function () { abrirSimulacao(a.simulacao, n); });
  }

  function abrirCard(n, id) {
    var a = andar(n);
    if (!a || !andarAberto(n)) return;
    var i = -1;
    a.cards.forEach(function (c, k) { if (c.id === id) i = k; });
    if (i < 0) return;
    garantirJanela();
    var c = a.cards[i];
    marcarLido(c.id);
    var proximo = a.cards[i + 1];
    janela.trocar(
      '<button type="button" class="btn-gotico torre-voltar" data-voltar="">← Andar ' + n + '</button>' +
      EXP.htmlCard(c) +
      (c.fechamento ? '<p class="torre-fechamento">“' + esc(c.fechamento) + '”</p>' : "") +
      '<div class="torre-acoes">' +
      (proximo ? '<button type="button" class="btn-gotico" data-proximo="">Próximo card: ' + esc(proximo.titulo) + ' →</button>'
               : '<button type="button" class="btn-gotico" data-missao="">⚔️ Ir para a missão</button>') +
      '</div>');
    vestir(n);
    var cont = janela.conteudo;
    cont.querySelector("[data-voltar]").addEventListener("click", function () { abrirAndar(n); });
    var bp = cont.querySelector("[data-proximo]");
    if (bp) bp.addEventListener("click", function () { abrirCard(n, proximo.id); });
    var bm = cont.querySelector("[data-missao]");
    if (bm) bm.addEventListener("click", function () { abrirMissao(n); });
  }

  // ---------- Missão ----------
  function abrirMissao(n) {
    var a = andar(n);
    if (!a || !andarAberto(n)) return;
    garantirJanela();
    var m = a.missao;
    janela.trocar(
      '<button type="button" class="btn-gotico torre-voltar" data-voltar="">← Andar ' + n + '</button>' +
      '<h2 class="font-display torre-titulo">⚔️ ' + esc(m.nome) + '</h2>' +
      '<p class="torre-andar-lugar">' + esc(a.lugar) + ', ' + esc(a.ano) + '</p>' +
      '<p class="torre-fala"><strong>Mago Aurelius:</strong> “' + m.abertura + '”</p>' +
      '<div class="torre-acoes"><button type="button" class="btn-gotico" data-comecar="">Atravessar o portal →</button></div>');
    vestir(n);
    janela.conteudo.querySelector("[data-voltar]").addEventListener("click", function () { abrirAndar(n); });
    janela.conteudo.querySelector("[data-comecar]").addEventListener("click", function () { telaDecisao(n, 0, 0); });
  }

  function telaDecisao(n, i, erros) {
    var a = andar(n), d = a.missao.decisoes[i];
    janela.trocar(
      '<p class="torre-progresso-missao" aria-label="Decisão ' + (i + 1) + ' de 3">Decisão ' + (i + 1) + ' de 3</p>' +
      '<h2 class="font-display torre-titulo-pequeno">' + esc(a.missao.nome) + '</h2>' +
      '<p class="torre-cena">' + d.cena + '</p>' +
      '<p class="js-enunciado">' + d.pergunta + '</p>' +
      '<div class="torre-opcoes"></div>' +
      '<div class="torre-consequencia" aria-live="polite"></div>');
    var cont = janela.conteudo;
    var caixaOpcoes = cont.querySelector(".torre-opcoes");
    var caixa = cont.querySelector(".torre-consequencia");
    var errosAqui = 0;
    EXP.montarOpcoes(caixaOpcoes, d.opcoes, function (indice, botao) {
      var o = d.opcoes[indice];
      if (o.certa) {
        caixaOpcoes.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
        botao.classList.add("torre-opcao-certa");
        caixa.className = "torre-consequencia torre-consequencia-certa";
        caixa.innerHTML = '<p>✓ ' + o.consequencia + '</p>';
        var seguir = criarBotao(i < 2 ? "Continuar →" : "Fechar a missão →", function () {
          if (i < 2) telaDecisao(n, i + 1, erros + errosAqui); else telaFechoMissao(n, erros + errosAqui);
        }, "torre-botao-seguir");
        caixa.appendChild(seguir);
        try { seguir.focus(); } catch (e) {}
        if (typeof somTocar === "function") somTocar("acerto");
      } else {
        errosAqui++;
        botao.disabled = true;
        botao.classList.remove("opcao-marcada");
        botao.classList.add("torre-opcao-errada");
        caixa.className = "torre-consequencia torre-consequencia-errada";
        caixa.innerHTML = '<p>✗ ' + o.consequencia + '</p><p class="torre-tente">Escolha outra opção.</p>';
        if (typeof somTocar === "function") somTocar("erro");
      }
    });
  }

  function telaFechoMissao(n, erros) {
    var a = andar(n);
    var primeira = !venceu(n);
    if (primeira) {
      var e = estado();
      e.andares[n] = { vitoria: true, dia: typeof dataISO === "function" ? dataISO(new Date()) : "" };
      EXP.gravarEstado(CHAVE, e);
    }
    var proximo = andar(n + 1);
    var html =
      '<h2 class="font-display torre-titulo">🏆 Missão concluída: ' + esc(a.missao.nome) + '</h2>' +
      '<p class="torre-fala"><strong>Mago Aurelius:</strong> “' + a.missao.fecho + '”</p>' +
      '<p class="torre-placar">' + (erros === 0 ? "As três decisões certas de primeira." : "Você acertou as três decisões, com " + erros + (erros > 1 ? " tentativas" : " tentativa") + " a mais pelo caminho. Cada erro mostrou uma consequência real.") + '</p>' +
      '<div class="torre-reliquia' + (primeira ? " torre-reliquia-nova" : "") + '"><span class="torre-reliquia-icone" aria-hidden="true">' + a.reliquia.icone + '</span>' +
      '<span><strong>' + (primeira ? "Relíquia nova no vitral: " : "Relíquia: ") + esc(a.reliquia.nome) + '</strong><br>' + esc(a.reliquia.texto) + '</span></div>' +
      (primeira ? '<p class="torre-premio">✨ +' + XP_VITORIA + ' Poder Rúnico e a conquista “' + esc(a.conquista.nome) + '”.</p>' : "") +
      '<div class="torre-acoes">' +
      (proximo ? '<button type="button" class="btn-gotico" data-proximo="">Subir para o Andar ' + proximo.numero + ' →</button>' : "") +
      '<button type="button" class="btn-gotico" data-torre="">⏳ Ver o vitral</button></div>';
    janela.trocar(html);
    var cont = janela.conteudo;
    var bp = cont.querySelector("[data-proximo]");
    if (bp) bp.addEventListener("click", function () { if (naTorre() && primeira) janela.fechar(); else abrirAndar(proximo.numero); }); // na torre, sobe de elevador
    cont.querySelector("[data-torre]").addEventListener("click", voltarATorre);
    if (primeira) {
      EXP.darXP(XP_VITORIA, "Torre das Eras:", a.icone);
      EXP.darConquista(a.conquista.id);
      if (totalVitorias() === ANDARES.length) EXP.darConquista(DADOS.topo.id);
    }
    EXP.atualizarPortal("torre");
  }

  // ---------- Simulações ----------
  function nomeSimulacao(id) {
    return { corrente: "A Corrente Pendurada", onda: "A Onda Contra a Torre", tanque: "Encher o Tanque" }[id] || "Simulação";
  }
  function abrirSimulacao(id, n) {
    garantirJanela();
    var topo = '<button type="button" class="btn-gotico torre-voltar" data-voltar="">← Andar ' + n + '</button>' +
      '<h2 class="font-display torre-titulo">🧪 ' + nomeSimulacao(id) + '</h2>';
    if (id === "corrente") simCorrente(topo);
    else if (id === "onda") simOnda(topo);
    else if (id === "tanque") simTanque(topo);
    vestir(n);
    janela.conteudo.querySelector("[data-voltar]").addEventListener("click", function () { abrirAndar(n); });
  }

  // A Corrente Pendurada: a forma da corrente é o desenho do momento fletor
  // de uma viga com as mesmas cargas (y = M / H). Virada, vira o arco.
  var CARGAS_CORRENTE = {
    iguais: { nome: "Pesos iguais em todos os elos", pesos: [1, 1, 1, 1, 1, 1, 1, 1, 1] },
    meio: { nome: "Um peso grande no meio", pesos: [0.3, 0.3, 0.3, 0.3, 4, 0.3, 0.3, 0.3, 0.3] },
    lado: { nome: "Um peso grande perto da ponta", pesos: [0.3, 5, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3] },
  };
  function formaCorrente(pesos) {
    var nn = pesos.length, L = nn + 1, total = 0, momento = 0;
    pesos.forEach(function (p, k) { total += p; momento += p * (k + 1); });
    var rB = momento / L, rA = total - rB, ys = [0];
    for (var x = 1; x <= nn; x++) {
      var m = rA * x; // momento fletor no ponto x (cargas à esquerda dele)
      for (var k = 0; k < nn; k++) if (k + 1 < x) m -= pesos[k] * (x - (k + 1));
      ys.push(m);
    }
    ys.push(0);
    var max = Math.max.apply(null, ys) || 1;
    return ys.map(function (y) { return y / max; });
  }
  function simCorrente(topo) {
    var html = topo +
      '<p class="torre-intro">Pendure pesos numa corrente presa pelas pontas e veja a forma que ela toma. Depois vire o desenho: a corrente que só puxa vira um arco que só empurra.</p>' +
      '<div class="torre-sim-controles" role="radiogroup" aria-label="Pesos na corrente">';
    Object.keys(CARGAS_CORRENTE).forEach(function (k, i) {
      html += '<label class="torre-radio"><input type="radio" name="torre-corrente" value="' + k + '"' + (i === 0 ? " checked" : "") + '> ' + CARGAS_CORRENTE[k].nome + '</label>';
    });
    html += '<label class="torre-radio torre-virar"><input type="checkbox" data-virar=""> Virar de cabeça para baixo (arco)</label></div>' +
      '<div class="torre-sim-desenho"></div><p class="torre-sim-leitura" aria-live="polite"></p>';
    janela.trocar(html);
    var cont = janela.conteudo;
    function desenhar() {
      var chave = cont.querySelector('input[name="torre-corrente"]:checked').value;
      var virar = cont.querySelector("[data-virar]").checked;
      var pesos = CARGAS_CORRENTE[chave].pesos;
      var ys = formaCorrente(pesos);
      var x0 = 30, dx = 26, base = virar ? 150 : 30, prof = 105;
      var pts = ys.map(function (y, k) { return [x0 + k * dx, virar ? base - y * prof : base + y * prof]; });
      var s = '<svg class="torre-svg-sim" viewBox="0 0 320 175" role="img" aria-label="' + (virar ? "Arco" : "Corrente") + ' com ' + esc(CARGAS_CORRENTE[chave].nome.toLowerCase()) + '">';
      var cena = window.cenasTorre; // desenhos do js/ambiente/cenas-oficio.js (só enfeite)
      if (cena) s += cena.fundoCorrente(virar);
      else s += '<path class="ts-apoio" d="M18 ' + base + ' H42 M278 ' + base + ' H302"/>';
      var linha = pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
      s += cena ? cena.camadas(virar, linha) : '<polyline class="' + (virar ? "ts-arco" : "ts-corrente") + '" points="' + linha + '"/>';
      pts.slice(1, -1).forEach(function (p, k) {
        var r = 2.5 + Math.sqrt(pesos[k]) * 2.6;
        var dy = virar ? -1 : 1;
        s += '<path class="ts-fio" d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' V' + (p[1] + dy * 10).toFixed(1) + '"/>';
        s += '<circle class="ts-peso" cx="' + p[0].toFixed(1) + '" cy="' + (p[1] + dy * (12 + r)).toFixed(1) + '" r="' + r.toFixed(1) + '"/>';
      });
      s += '<text x="160" y="' + (virar ? 170 : 14) + '" text-anchor="middle" class="ts-texto">' + (virar ? "cada pedra só empurra: compressão" : "cada elo só puxa: tração") + '</text></svg>';
      cont.querySelector(".torre-sim-desenho").innerHTML = s;
      cont.querySelector(".torre-sim-leitura").textContent = chave === "iguais"
        ? "Com pesos iguais, a corrente faz uma curva suave e simétrica. Essa é a forma ideal de um arco que carrega peso espalhado por igual."
        : "A corrente fez um bico embaixo do peso grande. O arco ideal para essa carga tem uma ponta no mesmo lugar: a forma do arco segue a carga.";
    }
    cont.querySelectorAll('input[name="torre-corrente"], [data-virar]').forEach(function (inp) { inp.addEventListener("change", desenhar); });
    desenhar();
  }

  // A Onda Contra a Torre: tombamento (F · braço contra W · base/2) e,
  // nos blocos soltos, o deslizamento das fiadas de cima (atrito).
  function avaliarOnda(torre, forca) {
    var S = DADOS.simulacoes.onda;
    var braco = S.altura * 0.6;
    var tombador = forca * braco;
    var resistente = torre.peso * torre.base / 2;
    var fsTomb = tombador > 0 ? resistente / tombador : Infinity;
    var fsDesl = Infinity;
    if (!torre.travada) {
      var atrito = 0.6 * 0.4 * torre.peso; // fiadas de cima (cerca de 40% do peso) sobre as de baixo
      fsDesl = forca > 0 ? atrito / forca : Infinity;
    }
    return { tombador: tombador, resistente: resistente, fsTomb: fsTomb, fsDesl: fsDesl, braco: braco };
  }
  function simOnda(topo) {
    var S = DADOS.simulacoes.onda;
    var html = topo +
      '<p class="torre-intro">Escolha a torre e a força da onda. A torre fica de pé quando o peso dela, vezes metade da base, vence o empurrão da onda vezes a altura em que ela bate, e quando os blocos não escorregam uns sobre os outros. Os números são aproximados, só para o jogo.</p>' +
      '<div class="torre-sim-controles"><label class="torre-campo">Torre <select data-torre-tipo="">' +
      S.torres.map(function (t) { return '<option value="' + t.id + '">' + esc(t.nome) + '</option>'; }).join("") +
      '</select></label><label class="torre-campo">Força da onda: <output data-saida-onda="">800</output> kN' +
      '<input type="range" min="100" max="3000" step="50" value="800" data-onda=""></label></div>' +
      '<div class="torre-sim-desenho"></div>' +
      '<div class="torre-sim-resultado" aria-live="polite"></div>';
    janela.trocar(html);
    var cont = janela.conteudo;
    function calcular() {
      var t = S.torres.filter(function (x) { return x.id === cont.querySelector("[data-torre-tipo]").value; })[0];
      var f = Number(cont.querySelector("[data-onda]").value);
      cont.querySelector("[data-saida-onda]").textContent = numeroBR(f);
      var r = avaliarOnda(t, f);
      var cai = r.fsTomb < 1, escorrega = r.fsDesl < 1;
      var texto = '<p>Empurrão da onda: ' + numeroBR(f) + ' kN × ' + numeroBR(r.braco, 1) + ' m = <strong>' + numeroBR(r.tombador) + ' kN·m</strong> tentando tombar.</p>' +
        '<p>Peso da torre: ' + numeroBR(t.peso) + ' kN × ' + numeroBR(t.base / 2, 1) + ' m = <strong>' + numeroBR(r.resistente) + ' kN·m</strong> segurando.</p>';
      if (cai) texto += '<p class="torre-sim-ruim">🌊 A torre tomba: o momento da onda venceu o peso. Falta peso ou base.</p>';
      else if (escorrega) texto += '<p class="torre-sim-ruim">🧱 A torre não tomba, mas os blocos de cima escorregam sobre os de baixo. Peças soltas não trabalham juntas: faltam as travas.</p>';
      else texto += '<p class="torre-sim-bom">🗼 A torre aguenta. Folga contra o tombamento: ' + numeroBR(r.fsTomb, 1) + ' vezes.' + (t.travada ? " Os blocos travados em cauda de andorinha não escorregam." : "") + '</p>';
      cont.querySelector(".torre-sim-resultado").innerHTML = texto;
      if (window.cenasTorre) cont.querySelector(".torre-sim-desenho").innerHTML = window.cenasTorre.onda(t, f, r, S.altura);
    }
    cont.querySelector("[data-torre-tipo]").addEventListener("change", calcular);
    cont.querySelector("[data-onda]").addEventListener("input", calcular);
    calcular();
  }

  // Encher o Tanque: σ = p · r / t, com p = ρ · g · h (pressão no fundo)
  function tensaoTanque(rho, h, r, tMm) {
    var p = rho * 9.81 * h; // Pa
    return { p: p, sigma: (p * r / (tMm / 1000)) / 1e6 }; // MPa
  }
  function simTanque(topo) {
    var S = DADOS.simulacoes.tanque;
    var campo = function (nome, rotulo, min, max, passo, valor, unidade) {
      return '<label class="torre-campo">' + rotulo + ': <output data-saida-' + nome + '="">' + valor + '</output> ' + unidade +
        '<input type="range" min="' + min + '" max="' + max + '" step="' + passo + '" value="' + valor + '" data-tq="' + nome + '"></label>';
    };
    var html = topo +
      '<p class="torre-intro">Escolha o líquido, a altura, o raio do tanque e a espessura da chapa. A conta mostra a tensão na parede de baixo, a mais exigida. O limite de segurança é aproximado, só para o jogo.</p>' +
      '<div class="torre-sim-controles"><label class="torre-campo">Líquido <select data-tq-fluido="">' +
      S.densidades.map(function (d) { return '<option value="' + d.id + '">' + d.nome + ' (' + numeroBR(d.rho) + ' kg/m³)</option>'; }).join("") + '</select></label>' +
      campo("h", "Altura do líquido", 1, 15, 0.5, 8, "m") +
      campo("r", "Raio do tanque", 2, 20, 0.5, 6, "m") +
      campo("t", "Espessura da chapa", 5, 40, 1, 12, "mm") +
      '<button type="button" class="btn-gotico" data-boston="">🍯 Usar os números de Boston</button></div>' +
      '<div class="torre-sim-desenho"></div>' +
      '<div class="torre-sim-resultado" aria-live="polite"></div>';
    janela.trocar(html);
    var cont = janela.conteudo;
    function ler(nome) { return Number(cont.querySelector('[data-tq="' + nome + '"]').value); }
    function calcular() {
      var fluido = S.densidades.filter(function (d) { return d.id === cont.querySelector("[data-tq-fluido]").value; })[0];
      var h = ler("h"), r = ler("r"), t = ler("t");
      cont.querySelector("[data-saida-h]").textContent = numeroBR(h, h % 1 ? 1 : 0);
      cont.querySelector("[data-saida-r]").textContent = numeroBR(r, r % 1 ? 1 : 0);
      cont.querySelector("[data-saida-t]").textContent = numeroBR(t);
      var res = tensaoTanque(fluido.rho, h, r, t);
      var razao = res.sigma / S.limite;
      var html2 = '<p>Pressão no fundo: p = ' + numeroBR(fluido.rho) + ' × 9,81 × ' + numeroBR(h, 1) + ' ≈ <strong>' + numeroBR(res.p / 1000, 0) + ' kPa</strong></p>' +
        '<p>Tensão na parede: σ = p · r / t ≈ ' + numeroBR(res.p / 1000, 0) + ' kPa × ' + numeroBR(r, 1) + ' m ÷ ' + numeroBR(t / 1000, 3) + ' m ≈ ' + numeroBR(res.sigma * 1000, 0) + ' kPa ≈ <strong>' + numeroBR(res.sigma, 0) + ' MPa</strong></p>' +
        '<label class="torre-medidor">Tensão comparada ao limite (o meio da barra é o limite)' +
        '<meter min="0" max="' + (2 * S.limite) + '" low="' + (0.7 * S.limite) + '" high="' + S.limite + '" optimum="0" value="' + limitarEntre(res.sigma, 0, 2 * S.limite).toFixed(1) + '">' + numeroBR(res.sigma, 0) + ' MPa</meter></label>' +
        '<p class="' + (razao > 1 ? "torre-sim-ruim" : "torre-sim-bom") + '">' +
        (razao > 1 ? "⚠️ Acima do limite de segurança do jogo (" + S.limite + " MPa): " + numeroBR(razao, 1) + " vezes. A chapa precisa ser mais grossa ou o tanque menor."
                   : "✓ Dentro do limite de segurança do jogo (" + S.limite + " MPa), usando " + Math.round(razao * 100) + "% dele.") + '</p>';
      cont.querySelector(".torre-sim-resultado").innerHTML = html2;
      if (window.cenasTorre) cont.querySelector(".torre-sim-desenho").innerHTML = window.cenasTorre.tanque(fluido.id, h, r, t, razao);
    }
    cont.querySelectorAll("[data-tq]").forEach(function (inp) { inp.addEventListener("input", calcular); });
    cont.querySelector("[data-tq-fluido]").addEventListener("change", calcular);
    cont.querySelector("[data-boston]").addEventListener("click", function () {
      var b = S.boston;
      cont.querySelector('[data-tq="h"]').value = b.h;
      cont.querySelector('[data-tq="r"]').value = b.r;
      cont.querySelector('[data-tq="t"]').value = b.t;
      cont.querySelector("[data-tq-fluido]").value = b.fluido;
      calcular();
    });
    calcular();
  }

  // ---------- Portal ----------
  function iniciar() {
    EXP.adicionarPortal({
      id: "torre", icone: "⏳", titulo: "A Torre das Eras",
      texto: "Suba oito andares pela história da engenharia, de Fidenas a Boston, e trabalhe ao lado de mestres de verdade.",
      rotuloBotao: "Subir a Torre",
      abrir: function () { if (window.torreSubir) torreSubir.abrir(); else abrir(); },
      progresso: function () { return totalVitorias() + " de " + ANDARES.length + " relíquias no vitral"; },
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();

  window.torreEras = {
    abrir: abrir, abrirAndar: abrirAndar, abrirCard: abrirCard, abrirMissao: abrirMissao,
    abrirSimulacao: abrirSimulacao, andarAberto: andarAberto, estado: estado,
    tensaoTanque: tensaoTanque, formaCorrente: formaCorrente, avaliarOnda: avaliarOnda, DADOS: DADOS,
  };
})();
