/**
 * grimorio.js — O GRIMÓRIO DO MAGO (etapa C1, 30/11/2026)
 *
 * O QUE ELE FAZ
 *  Dá ao Mago Aurelius um grimório de ~130 perguntas e respostas
 *  (grimorio-dados.js), sem IA e sem servidor:
 *   1. busca a pergunta mais parecida (palavras normalizadas, sem acento,
 *      com o radical da palavra e peso maior para as palavras-chave);
 *   2. responde curto e pergunta "Quer saber uma curiosidade construtiva?";
 *      com "sim" (botão ou digitado), conta uma curiosidade da MESMA runa
 *      (as curiosidades secretas de js/dados), escolhendo a que menos repete
 *      a resposta; se acabarem, usa o banco de curiosidades do oraculo.js;
 *   3. sem resposta boa, mostra 3 perguntas parecidas para clicar;
 *   4. embaixo, 3 perguntas prontas do reino em que a criança está.
 *
 * REGRAS
 *  - O oraculo.js guarda a base do Mago (a conversa, a saudação, as
 *    curiosidades e o #oraculo-container); este arquivo troca a função
 *    global renderizarOraculo (lá, só um lugar reservado) pela dele, com os
 *    ids #mensagens-oraculo, #form-oraculo e #input-oraculo.
 *  - Cada resposta do Mago é UMA bolha (os botões vão dentro dela).
 *  - Nada é salvo: o que já foi perguntado vale só para esta visita.
 *
 * PARA TESTES
 *  window.grimorioMago: buscar(texto), responder(texto), sugestoes(reino),
 *  curiosidade(runa, resposta), ENTRADAS.
 */
(function () {
  "use strict";
  if (typeof GRIMORIO_DADOS === "undefined" || typeof renderizarOraculo !== "function") return;

  // ---------------------------------------------------------------------
  // Texto: normalizar, palavras, radicais
  // ---------------------------------------------------------------------
  function normalizar(t) {
    return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, " ").replace(/([a-z])\1+/g, "$1").trim();
  }
  var VAZIAS = {};
  ("o a os as um uma uns umas de da do das dos e eh oq oque q que qual quais quem por porque porq pq pra para pro com como em no na nos nas num numa " +
   "se eu voce vc tu me te mim meu minha seu sua mais muito muita ser sao era foi tem ter tinha isso iso esse ese essa esa este esta aquele " +
   "ao aos ou mas sobre quando onde quanto quanta quantos quantas fala fale falar conta conte contar explica explique explicar sabe saber " +
   "gostaria queria quero mago aurelius oi ola favor diga dizer coisa coisas algo alguma algum entao tipo ne la aqui ai ja so tambem " +
   "acontece faz fazer fica ficar the de dela dele deles nao sim e").split(" ").forEach(function (p) { VAZIAS[normalizar(p)] = true; });

  function radical(p) {
    if (p.length <= 3) return p;
    if (/oes$/.test(p) || /aes$/.test(p)) p = p.slice(0, -3) + "ao";
    else if (/ais$/.test(p)) p = p.slice(0, -2) + "l";
    else if (/eis$/.test(p)) p = p.slice(0, -2) + "l";
    else if (/s$/.test(p) && p.length > 4) p = p.slice(0, -1);
    return p.length > 6 ? p.slice(0, 6) : p;
  }
  function radicais(t) {
    var vistos = {}, lista = [];
    normalizar(t).split(" ").forEach(function (p) {
      if (!p || VAZIAS[p]) return;
      var r = radical(p);
      if (!vistos[r]) { vistos[r] = true; lista.push(r); }
    });
    return lista;
  }

  // ---------------------------------------------------------------------
  // Índice
  // ---------------------------------------------------------------------
  var ENTRADAS = GRIMORIO_DADOS.map(function (l, i) {
    var pesos = {};
    // peso 1 para os outros jeitos de perguntar, 1,5 para a pergunta principal, 2 para as palavras-chave
    radicais(l[2].split("|").join(" ")).forEach(function (r) { pesos[r] = Math.max(pesos[r] || 0, 1); });
    radicais(l[1]).forEach(function (r) { pesos[r] = Math.max(pesos[r] || 0, 1.5); });
    radicais(l[3]).forEach(function (r) { pesos[r] = 2; });
    // títulos exatos: a pergunta principal e cada "outro jeito de perguntar" ("o que é treliça" abre a página certa)
    var titulos = [l[1]].concat(l[2] ? l[2].split("|") : []).map(function (t) { return radicais(t).sort().join(" "); })
      .filter(function (t) { return t; });
    return { i: i, runa: l[0], reino: "bloco" + l[0].split(".")[0], pergunta: l[1], resposta: l[4], pesos: pesos, titulo: titulos[0], titulos: titulos };
  });
  var DF = {};
  ENTRADAS.forEach(function (e) { Object.keys(e.pesos).forEach(function (r) { DF[r] = (DF[r] || 0) + 1; }); });
  var N = ENTRADAS.length;
  function idf(r) { return Math.log(1 + N / (DF[r] || N)); }

  var LIMIAR = 3.2; // abaixo disso o Mago não arrisca: mostra 3 parecidas

  function buscar(texto) {
    var q = radicais(texto);
    var notas = ENTRADAS.map(function (e) {
      var s = 0;
      var acertos = 0;
      q.forEach(function (r) { if (e.pesos[r]) { s += e.pesos[r] * idf(r); acertos++; } });
      return { e: e, nota: s, acertos: acertos };
    }).filter(function (x) { return x.nota > 0; });
    notas.sort(function (a, b) { return b.nota - a.nota; });
    var melhor = notas[0] && notas[0].nota >= LIMIAR ? notas[0] : null;
    // pergunta de uma palavra só ("ponte", "vento"): se a 2ª página quase empata, deixa a criança escolher
    // (a não ser que a pergunta seja exatamente o título de uma página: "o que é deformação")
    var exata = null, chaveQ = q.slice().sort().join(" ");
    notas.forEach(function (x) { if (!exata && x.e.titulos.indexOf(chaveQ) >= 0) exata = x; });
    if (exata) melhor = exata;
    var vaga = !!(melhor && !exata && q.length === 1 && notas[1] && notas[1].nota >= melhor.nota * 0.85);
    // pergunta com 2+ palavras importantes em que só 1 bate ("por que o aço enferruja" só bate em "aço"):
    // o Mago não arrisca uma resposta errada, mostra as 3 parecidas
    if (melhor && !exata && q.length >= 2 && melhor.acertos < 2) melhor = null;
    return { melhor: vaga ? null : melhor, vaga: vaga, lista: notas.slice(0, 3) };
  }

  // ---------------------------------------------------------------------
  // Curiosidade construtiva
  // ---------------------------------------------------------------------
  var curiosidadesContadas = {};
  function semoverlap(a, b) {
    var ra = radicais(a), rb = radicais(b), comuns = 0, conj = {};
    ra.forEach(function (r) { conj[r] = true; });
    rb.forEach(function (r) { if (conj[r]) comuns++; });
    return rb.length ? comuns / rb.length : 1;
  }
  function curiosidade(runa, resposta) {
    var cartas = typeof dadosEspecificosCards !== "undefined" ? dadosEspecificosCards : {};
    var c = cartas[runa] || {};
    // pula a curiosidade que só repete a resposta que a criança acabou de ler (mais da metade das palavras iguais)
    var candidatas = [c.secreta1, c.secreta2].filter(function (t) {
      return t && !curiosidadesContadas[t] && !(resposta && semoverlap(t, resposta) > 0.5);
    });
    if (candidatas.length) {
      candidatas.sort(function (a, b) { return semoverlap(resposta || "", a) - semoverlap(resposta || "", b); });
      return candidatas[0];
    }
    var gerais = typeof FATOS_CURIOSIDADE !== "undefined" ? FATOS_CURIOSIDADE.filter(function (t) { return !curiosidadesContadas[t]; }) : [];
    if (!gerais.length) return null;
    return gerais[Math.floor(Math.random() * gerais.length)];
  }

  // ---------------------------------------------------------------------
  // Conversa
  // ---------------------------------------------------------------------
  var perguntadas = {};      // índices já respondidos nesta visita
  var curiosidadePendente = null; // { runa, resposta } esperando "sim"

  var SIM = /^(s|sim|sm|quero|claro|pode|bora|ok|okay|beleza|manda|conta|com certeza|yes|isso)\b/;
  var NAO = /^(n|nao|nn|agora nao|depois|nope|no|nem)\b/;
  var OI = /^(oi|ola|opa|eai|eae|salve|bom dia|boa tarde|boa noite|hey|hi)\b/;
  var VALEU = /^(obrigad|valeu|vlw|brigad|thanks)/;
  var QUEM = /\b(quem e voce|quem es tu|quem e vc|seu nome|voce e quem)\b/;

  function msgMago(texto, extra) {
    var m = { autor: "mago", texto: texto };
    if (extra) Object.keys(extra).forEach(function (k) { m[k] = extra[k]; });
    return m;
  }

  function responder(texto) {
    var t = normalizar(texto);
    if (curiosidadePendente && SIM.test(t)) return contarCuriosidade();
    if (curiosidadePendente && NAO.test(t)) {
      curiosidadePendente = null;
      return msgMago("Tudo bem, aprendiz! O grimório continua aberto: pergunte o que quiser.");
    }
    curiosidadePendente = null;
    if (QUEM.test(t)) return msgMago("Sou Aurelius, o Mago Engenheiro, guardião deste grimório! Pergunte sobre forças, materiais, pontes, vigas ou os grandes construtores da história.");
    if (VALEU.test(t)) return msgMago("De nada, aprendiz! Construir é perguntar sempre.");
    var achado = buscar(texto);
    if (!achado.melhor && OI.test(t)) return msgMago(SAUDACAO_INICIAL);
    if (achado.melhor) {
      var e = achado.melhor.e;
      perguntadas[e.i] = true;
      curiosidadePendente = { runa: e.runa, resposta: e.resposta };
      return msgMago(e.resposta, { convite: true, runa: e.runa });
    }
    if (achado.lista.length) {
      return msgMago(achado.vaga ? "Sobre isso, meu grimório tem várias páginas. Qual delas?" : "Hmm... isso não está escrito no meu grimório. Você quis dizer:", {
        opcoes: achado.lista.map(function (x) { return x.e.pergunta; }),
      });
    }
    return msgMago("Hmm... não encontrei nada parecido no meu grimório. Tente com outras palavras, ou escolha uma das perguntas aqui embaixo!");
  }

  function contarCuriosidade() {
    var p = curiosidadePendente;
    curiosidadePendente = null;
    var texto = p ? curiosidade(p.runa, p.resposta) : null;
    if (!texto) return msgMago("Você já ouviu todas as curiosidades deste assunto! Pergunte outra coisa e eu abro outra página do grimório.");
    curiosidadesContadas[texto] = true;
    return msgMago(texto, { curiosidade: true });
  }

  // 3 perguntas prontas do reino atual (as ainda não feitas; completa com o reino seguinte)
  function reinoAtual() {
    try { if (window.mapaMundo && typeof window.mapaMundo.reinoAtual === "function") return window.mapaMundo.reinoAtual(); } catch (e) {}
    return "bloco0";
  }
  function sugestoes(reino) {
    reino = reino || reinoAtual();
    var ordem = ["bloco0", "bloco1", "bloco2", "bloco3", "bloco4", "bloco5", "bloco6"];
    var inicio = Math.max(0, ordem.indexOf(reino));
    var lista = [];
    for (var k = 0; k < ordem.length && lista.length < 3; k++) {
      var r = ordem[(inicio + k) % ordem.length];
      ENTRADAS.forEach(function (e) { if (lista.length < 3 && e.reino === r && !perguntadas[e.i]) lista.push(e.pergunta); });
    }
    return lista;
  }

  // ---------------------------------------------------------------------
  // Interface (mesma moldura do oraculo.js, com botões dentro das bolhas)
  // ---------------------------------------------------------------------
  var esperando = false;

  function enviar(texto, mostrar) {
    if (esperando || !String(texto).trim()) return;
    // botões das mensagens anteriores deixam de valer
    historicoChat.forEach(function (m) { m.usado = true; });
    historicoChat.push({ autor: "usuario", texto: mostrar || texto });
    esperando = true;
    renderizarOraculo();
    setTimeout(function () {
      esperando = false;
      historicoChat.push(responder(texto));
      renderizarOraculo();
    }, 500);
  }

  function botao(rotulo, classe, acao) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "gm-botao " + classe;
    b.textContent = rotulo;
    b.addEventListener("click", acao);
    return b;
  }

  function bolha(msg) {
    var doUsuario = msg.autor === "usuario";
    var el = document.createElement("div");
    el.className = "gm-bolha " + (doUsuario ? "gm-bolha-usuario" : "gm-bolha-mago") + (msg.curiosidade ? " gm-bolha-curiosidade" : "");
    if (msg.curiosidade) {
      var selo = document.createElement("strong");
      selo.className = "gm-selo";
      selo.textContent = "✨ Curiosidade construtiva";
      el.appendChild(selo);
    }
    var p = document.createElement("p");
    p.textContent = msg.texto;
    el.appendChild(p);
    if (msg.convite) {
      var conv = document.createElement("p");
      conv.className = "gm-convite";
      conv.textContent = "Quer saber uma curiosidade construtiva?";
      el.appendChild(conv);
      if (!msg.usado) {
        var linha = document.createElement("div");
        linha.className = "gm-linha-botoes";
        linha.appendChild(botao("Sim, quero!", "gm-sim", function () { enviar("sim", "Sim, quero!"); }));
        linha.appendChild(botao("Agora não", "gm-nao", function () { enviar("não", "Agora não"); }));
        el.appendChild(linha);
      }
    }
    if (msg.opcoes && !msg.usado) {
      var lista = document.createElement("div");
      lista.className = "gm-lista-botoes";
      msg.opcoes.forEach(function (op) { lista.appendChild(botao(op, "gm-opcao", function () { enviar(op); })); });
      el.appendChild(lista);
    }
    return el;
  }

  window.renderizarOraculo = renderizarOraculo = function () {
    var container = document.getElementById("oraculo-container");
    if (!container) return;
    container.innerHTML = "";

    if (!chatAberto) {
      var abrir = document.createElement("button");
      abrir.className = "avatar-mago flutuando";
      abrir.style.cssText = "width:56px; height:56px; border-radius:50%; background:var(--pedra-ardosia, #1c1e22); border:none; font-size:1.5rem; cursor:pointer;";
      abrir.textContent = "🧙‍♂️";
      abrir.setAttribute("aria-label", "Abrir o Grimório do Mago Aurelius");
      abrir.addEventListener("click", function () { chatAberto = true; renderizarOraculo(); });
      container.appendChild(abrir);
      return;
    }

    var balao = document.createElement("div");
    balao.className = "balao-fala gm-balao";
    balao.setAttribute("role", "dialog");
    balao.setAttribute("aria-label", "Grimório do Mago Aurelius");
    balao.innerHTML =
      '<div class="gm-topo"><span class="font-display">🔮 Grimório do Mago</span>' +
        '<button id="fechar-oraculo" type="button" aria-label="Fechar o grimório">✖</button></div>' +
      '<div id="mensagens-oraculo" class="gm-mensagens" aria-live="polite"></div>' +
      '<div class="gm-sugestoes"></div>' +
      '<form id="form-oraculo" class="gm-form">' +
        '<input id="input-oraculo" type="text" placeholder="Pergunte ao Mago..." class="chat-input" autocomplete="off" aria-label="Sua pergunta ao Mago">' +
        '<button type="submit" aria-label="Enviar pergunta">✨</button></form>';
    container.appendChild(balao);

    var mensagens = balao.querySelector("#mensagens-oraculo");
    historicoChat.forEach(function (m) { mensagens.appendChild(bolha(m)); });
    if (esperando) {
      var pensando = document.createElement("p");
      pensando.className = "gm-pensando";
      pensando.textContent = "O Mago folheia o grimório...";
      mensagens.appendChild(pensando);
    }
    // rola até o COMEÇO da última fala (resposta longa não fica cortada no meio);
    // de novo no quadro seguinte, quando as fontes e o balão já se acomodaram
    function rolar() {
      var ultima = mensagens.lastElementChild;
      if (!ultima) return;
      var alvo = ultima.offsetTop - 8;
      mensagens.scrollTop = ultima.offsetHeight > mensagens.clientHeight - 16 ? alvo : mensagens.scrollHeight;
    }
    rolar();
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(rolar);
    setTimeout(rolar, 120);

    var caixa = balao.querySelector(".gm-sugestoes");
    var sug = sugestoes();
    if (sug.length && !esperando) {
      var titulo = document.createElement("span");
      titulo.className = "gm-sugestoes-titulo";
      titulo.textContent = "Pergunte:";
      caixa.appendChild(titulo);
      sug.forEach(function (s) { caixa.appendChild(botao(s, "gm-chip", function () { enviar(s); })); });
    }

    balao.querySelector("#fechar-oraculo").addEventListener("click", function () { chatAberto = false; renderizarOraculo(); });
    balao.querySelector("#form-oraculo").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = balao.querySelector("#input-oraculo");
      var texto = input.value.trim();
      if (!texto) return;
      input.value = "";
      enviar(texto);
    });
    if (!esperando) balao.querySelector("#input-oraculo").focus();
  };

  // Esc fecha o grimório
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && chatAberto && document.querySelector("#oraculo-container .gm-balao")) {
      chatAberto = false;
      renderizarOraculo();
    }
  });

  window.grimorioMago = { buscar: buscar, responder: responder, sugestoes: sugestoes, curiosidade: curiosidade, ENTRADAS: ENTRADAS, LIMIAR: LIMIAR };
})();
