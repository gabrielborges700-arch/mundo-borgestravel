/**
 * jogo-extra.js — O RESTO DO PLANO E: "ISSO É UM JOGO" (30/11/2026)
 * O visual fica em estilos/jogo-extra.css. Carregar DEPOIS do gaveta.js.
 *
 *  E5.2 · TELA DE ABERTURA: "Toque para desenrolar o mapa" (uma vez por visita).
 *         O toque também libera o som no celular. Pula com #professor na URL;
 *         ?semabertura pula a abertura e a visita guiada (usado nos testes).
 *  E2.3 · CONTINUAR A JORNADA: na abertura e no menu, abre a próxima runa não lida.
 *  E2.2 · PRIMEIRA VISITA GUIADA: o Mago mostra 3 coisas (o mapa, a próxima
 *         missão e o cartão do jogador). Dá para pular. Só na 1ª visita.
 *  E5.1 · MENU DE PAUSA (botão ⚙️ ou tecla Esc): continuar, som, menos
 *         movimento, letra maior, Álbum, Bestiário, enfeites, Código do
 *         Aprendiz, modo professor e reiniciar a jornada.
 *  E3.2 · BAÚ DO REINO: ao concluir um reino, um baú se abre com um enfeite:
 *         o selo de cera (e o peão) na cor daquele reino. Escolhe-se no menu.
 *  E1.3 · BANDEIRAS: o reino concluído ganha uma bandeira com o seu brasão.
 *  E3.3 · VIBRAÇÃO: leve ao ganhar Poder Rúnico e ao abrir o baú (Android).
 *  E4.1 · ÁLBUM DE CARTAS: as 45 runas e as 7 runas negras como cartas.
 *         Comum = lida · Rara = lida + simulador usado · Lendária = + desafio.
 *         As que faltam aparecem em silhueta.
 *  E4.2 · BESTIÁRIO: os vilões dos Julgamentos Supremos (chefoes.js). Os
 *         derrotados mostram a fraqueza de engenharia; os outros, silhueta.
 *  E5.3 · CURSOR de pena no computador (e manopla nos botões) — só CSS.
 *
 * Chaves novas: borgestravel_guia, borgestravel_bau, borgestravel_preferencias.
 * Nenhum texto de conteúdo novo: cartas e vilões vêm de js/dados e do chefoes.js.
 * Age depois de aposRenderizarBlocos e atualizarBarraXP (avisos do base.js). Tirar esta linha e a do CSS desfaz.
 */
(function () {
  "use strict";
  if (typeof reinosDados === "undefined") return;

  var ler = armazenamentoLer, gravar = armazenamentoGravar; // kit comum (base.js)
  var lerJSON = armazenamentoLerJSON; // kit comum (base.js)
  var reduzido = menosMovimento();
  function movimento() { return !reduzido && !document.documentElement.classList.contains("ex-menos-movimento"); }
  function tocar(t) { if (typeof somTocar === "function") somTocar(t); }
  function vibrar(p) { try { if (navigator.vibrate && movimento()) navigator.vibrate(p); } catch (e) {} }
  var el = criarElemento; // kit comum (base.js)
  var botao = criarBotao; // kit comum (base.js)
  function nomeReino(b) { return (b.title.split("—")[1] || b.title).trim(); }
  function lidas() { return typeof obterRunasLidas === "function" ? obterRunasLidas() : []; }
  function estadoJogo() { try { return obterEstadoJogo(); } catch (e) { return {}; } }

  // ---------------------------------------------------------------------
  // Janela genérica (Álbum, Bestiário, Menu, Baú)
  // ---------------------------------------------------------------------
  var pilha = [];
  function janela(titulo, classe) {
    var foco = document.activeElement;
    var fundo = el("div", "ex-overlay " + (classe || ""));
    fundo.setAttribute("role", "dialog");
    fundo.setAttribute("aria-modal", "true");
    var folha = el("div", "painel-leitura ex-folha");
    var topo = el("div", "ex-topo");
    var h = el("h2", "font-display ex-titulo", titulo);
    h.id = "ex-t-" + Date.now();
    fundo.setAttribute("aria-labelledby", h.id);
    topo.appendChild(h);
    var fechar = botao("✖", function () { fecharJanela(fundo); }, "ex-fechar");
    fechar.setAttribute("aria-label", "Fechar");
    topo.appendChild(fechar);
    folha.appendChild(topo);
    var corpo = el("div", "ex-corpo");
    folha.appendChild(corpo);
    fundo.appendChild(folha);
    fundo.addEventListener("click", function (ev) { if (ev.target === fundo) fecharJanela(fundo); });
    document.body.appendChild(fundo);
    pilha.push({ el: fundo, foco: foco });
    setTimeout(function () { fechar.focus(); }, 0);
    tocar("papel");
    return { fundo: fundo, corpo: corpo, folha: folha };
  }
  function fecharJanela(fundo) {
    var i = pilha.findIndex(function (p) { return p.el === fundo; });
    var item = i >= 0 ? pilha.splice(i, 1)[0] : null;
    fundo.remove();
    if (item && item.foco && item.foco.focus && document.contains(item.foco)) item.foco.focus();
  }
  function fecharTodas() { while (pilha.length) fecharJanela(pilha[pilha.length - 1].el); }

  // Há alguma outra janela do site aberta? (aí o Esc é dela, não do menu)
  function outraJanelaAberta() {
    return !!document.querySelector("#modal-overlay, #modal-diario-overlay, #pf-overlay, #pf-projecao, .cl-overlay, [id^='modal-'][id$='-overlay'], .modal-cronica-overlay, .ex-abertura, .ex-guia, #oraculo-container .gm-balao");
  }

  // ---------------------------------------------------------------------
  // Preferências do menu (letra maior, menos movimento, enfeite do selo)
  // ---------------------------------------------------------------------
  var pref = lerJSON("borgestravel_preferencias", {});
  function aplicarPref() {
    var raiz = document.documentElement;
    raiz.classList.toggle("ex-letra-grande", !!pref.letra);
    raiz.classList.toggle("ex-menos-movimento", !!pref.calma);
    var cor = pref.selo && pref.selo !== "padrao" ? (reinosDados.find(function (b) { return b.id === pref.selo; }) || {}).hex : null;
    if (cor) raiz.style.setProperty("--selo-cor", cor); else raiz.style.removeProperty("--selo-cor");
  }
  function salvarPref() { gravar("borgestravel_preferencias", JSON.stringify(pref)); aplicarPref(); }
  aplicarPref();

  // ---------------------------------------------------------------------
  // E2.3 · próxima runa não lida
  // ---------------------------------------------------------------------
  function proximaRuna() {
    var l = lidas();
    for (var i = 0; i < reinosDados.length; i++) {
      var r = reinosDados[i].subtemas.find(function (s) { return l.indexOf(s.id) < 0; });
      if (r) return r.id;
    }
    return null;
  }
  function continuar() {
    var id = proximaRuna();
    if (id && typeof abrirModalRuna === "function") abrirModalRuna(id);
    else if (typeof abrirModalDiario === "function") abrirModalDiario();
  }

  // ---------------------------------------------------------------------
  // E5.2 · tela de abertura
  // ---------------------------------------------------------------------
  function abertura(depois) {
    var pular = /^#professor/.test(location.hash) || /[?&]semabertura\b/.test(location.search);
    var jaViu = false;
    try { jaViu = sessionStorage.getItem("borgestravel_abertura") === "1"; } catch (e) {}
    if (pular || jaViu) { depois(); return; }
    var temProgresso = lidas().length > 0;
    var tela = el("div", "ex-abertura");
    tela.setAttribute("role", "dialog");
    tela.setAttribute("aria-modal", "true");
    tela.setAttribute("aria-label", "Abertura do Mundo Borgestrável");
    var icone = (document.getElementById("brasao-avatar") || {}).textContent || "🪨";
    tela.innerHTML =
      (window.cenasReino ? window.cenasReino.abertura() : "") + // a paisagem (cenas.js)
      '<div class="ex-abertura-rolo" aria-hidden="true"></div>' +
      '<div class="ex-abertura-miolo">' +
        '<span class="ex-abertura-selo" aria-hidden="true"><span></span></span>' +
        '<p class="ex-abertura-kicker font-display">Crônica de Engenharia</p>' +
        '<h2 class="ex-abertura-titulo font-display">Mundo Borgestrável</h2>' +
        '<p class="ex-abertura-sub">O Reino das Super Estruturas</p>' +
        '<div class="ex-abertura-acoes"></div>' +
        '<p class="ex-abertura-dica">Toque em qualquer lugar para ' + (temProgresso ? "abrir o mapa" : "começar") + "</p>" +
      "</div>";
    tela.querySelector(".ex-abertura-selo span").textContent = icone;
    var acoes = tela.querySelector(".ex-abertura-acoes");
    var principal = botao(temProgresso ? "▶ Continuar a jornada" : "▶ Começar a jornada", function (ev) { ev.stopPropagation(); entrar(temProgresso); }, "ex-abertura-botao");
    acoes.appendChild(principal);
    if (temProgresso) acoes.appendChild(botao("🗺️ Só ver o mapa", function (ev) { ev.stopPropagation(); entrar(false); }, "ex-abertura-botao ex-secundario"));
    var saiu = false;
    function entrar(abrirRuna) {
      if (saiu) return;
      saiu = true;
      try { sessionStorage.setItem("borgestravel_abertura", "1"); } catch (e) {}
      tocar("papel");
      document.removeEventListener("keydown", tecla, true);
      var fim = function () { tela.remove(); depois(); if (abrirRuna) continuar(); };
      if (!movimento()) { fim(); return; }
      tela.classList.add("ex-desenrolando");
      if (window.aberturaSaida && window.aberturaSaida(fim)) tela.classList.add("ex-nuvens"); // abertura-viva.js: some atrás das nuvens
      else setTimeout(fim, 900);
    }
    function tecla(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); entrar(false); }
    }
    tela.addEventListener("click", function () { entrar(false); });
    document.addEventListener("keydown", tecla, true);
    document.body.appendChild(tela);
    setTimeout(function () { principal.focus(); }, 50);
  }

  // ---------------------------------------------------------------------
  // E2.2 · primeira visita guiada
  // ---------------------------------------------------------------------
  function guia() {
    if (ler("borgestravel_guia") === "visto" || lidas().length > 0 || /[?&]semabertura\b/.test(location.search)) return;
    var passos = [
      { alvo: function () { return document.querySelector(".mm-palco") || document.querySelector("#lista-blocos"); },
        texto: "Este é o mapa dos 7 reinos da engenharia. Toque num reino para entrar e ler as runas dele." },
      { alvo: function () { return document.getElementById("missao-atual"); },
        texto: "Aqui fica a sua próxima missão. Na dúvida, toque nela: eu levo você até lá." },
      { alvo: function () { return document.querySelector(".hud-jogador") || document.getElementById("barra-xp"); },
        texto: "E aqui está você: o seu nível, o Poder Rúnico e o Diário 📖. Boa jornada, aprendiz!" },
    ];
    var i = 0;
    var capa = el("div", "ex-guia");
    capa.setAttribute("role", "dialog");
    capa.setAttribute("aria-modal", "true");
    capa.setAttribute("aria-label", "Primeira visita guiada pelo Mago");
    var luz = el("div", "ex-guia-luz");
    var balao = el("div", "ex-guia-balao");
    balao.innerHTML = '<span class="ex-guia-mago" aria-hidden="true">🧙‍♂️</span><p class="ex-guia-texto" aria-live="polite"></p><div class="ex-guia-acoes"></div>';
    var rosto = new Image(); // o Mago de verdade; sem a foto, fica o emblema
    rosto.className = "ex-guia-mago ex-guia-foto"; rosto.alt = "";
    rosto.onload = function () { var m = balao.querySelector("span.ex-guia-mago"); if (m) m.replaceWith(rosto); };
    rosto.src = "imagens/retratos/mago.webp";
    var acoes = balao.querySelector(".ex-guia-acoes");
    var contagem = el("span", "ex-guia-contagem");
    var pular = botao("Pular", function () { fim(); }, "ex-secundario");
    var proximo = botao("Próximo ▸", function () { i++; if (i >= passos.length) fim(); else mostrar(); });
    acoes.appendChild(contagem);
    acoes.appendChild(pular);
    acoes.appendChild(proximo);
    capa.appendChild(luz);
    capa.appendChild(balao);
    document.body.appendChild(capa);
    function mostrar() {
      var alvo = passos[i].alvo();
      balao.querySelector(".ex-guia-texto").textContent = passos[i].texto;
      contagem.textContent = (i + 1) + " de " + passos.length;
      proximo.textContent = i === passos.length - 1 ? "Começar ✓" : "Próximo ▸";
      if (alvo) {
        var r = alvo.getBoundingClientRect();
        var m = 8, topo = Math.max(4, r.top - m), alt = Math.min(window.innerHeight - topo - 4, r.height + 2 * m);
        luz.style.cssText = "left:" + Math.max(4, r.left - m) + "px;top:" + topo + "px;width:" + Math.min(window.innerWidth - 8, r.width + 2 * m) + "px;height:" + alt + "px;";
        var embaixo = topo + alt + 190 < window.innerHeight;
        balao.style.top = embaixo ? (topo + alt + 12) + "px" : "auto";
        balao.style.bottom = embaixo ? "auto" : "12px";
      } else {
        luz.style.cssText = "display:none";
      }
      proximo.focus();
    }
    function fim() {
      gravar("borgestravel_guia", "visto");
      capa.remove();
      document.removeEventListener("keydown", tecla, true);
    }
    function tecla(ev) { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); fim(); } }
    document.addEventListener("keydown", tecla, true);
    mostrar();
  }

  // ---------------------------------------------------------------------
  // E4.1 · Álbum de cartas
  // ---------------------------------------------------------------------
  function raridade(id) {
    var est = estadoJogo();
    var sim = (est.simuladoresComXP || []).indexOf(id) >= 0;
    var desafio = typeof desafioFoiResolvido === "function" && desafioFoiResolvido(id);
    if (sim && desafio) return ["lendaria", "Lendária"];
    if (sim) return ["rara", "Rara"];
    return ["comum", "Comum"];
  }
  function abrirAlbum() {
    var j = janela("🃏 Álbum de cartas", "ex-album");
    var l = lidas();
    var total = 0, tem = 0;
    var legenda = el("p", "ex-legenda");
    j.corpo.appendChild(legenda);
    j.corpo.appendChild(el("p", "ex-ajuda", "Comum = runa lida · Rara = lida e com o simulador usado · Lendária = rara e com o desafio resolvido. Toque numa carta para abrir a runa."));
    reinosDados.forEach(function (b) {
      var sec = el("section", "ex-album-reino");
      sec.style.setProperty("--cor-reino", b.hex);
      sec.appendChild(el("h3", "ex-album-reino-titulo font-display", b.num + " · " + nomeReino(b)));
      var grade = el("div", "ex-cartas");
      b.subtemas.forEach(function (s) {
        total++;
        var lida = l.indexOf(s.id) >= 0;
        if (lida) tem++;
        var d = (typeof dadosEspecificosCards !== "undefined" && dadosEspecificosCards[s.id]) || {};
        var carta = el("button", "ex-carta" + (lida ? " ex-" + raridade(s.id)[0] : " ex-silhueta"));
        carta.type = "button";
        var titulo = String(d.title || s.title || s.id);
        var icone = (titulo.match(/^\S+/) || ["?"])[0];
        var nome = titulo.replace(/^\S+\s*/, "").replace(/^[\d.]+\s*—\s*/, "");
        carta.innerHTML = '<span class="ex-carta-num"></span><span class="ex-carta-icone" aria-hidden="true"></span><span class="ex-carta-nome"></span><span class="ex-carta-raridade"></span>';
        carta.querySelector(".ex-carta-num").textContent = s.id;
        carta.querySelector(".ex-carta-icone").textContent = lida ? icone : "?";
        carta.querySelector(".ex-carta-nome").textContent = lida ? nome : "Runa ainda não lida";
        carta.querySelector(".ex-carta-raridade").textContent = lida ? raridade(s.id)[1] : "—";
        carta.setAttribute("aria-label", "Carta " + s.id + ": " + (lida ? nome + ", " + raridade(s.id)[1] : "ainda não lida") + ". Abrir a runa.");
        if (window.colecoesReino) window.colecoesReino.carta(carta, s.id, lida);
        carta.addEventListener("click", function () { fecharTodas(); if (typeof abrirModalRuna === "function") abrirModalRuna(s.id); });
        grade.appendChild(carta);
      });
      sec.appendChild(grade);
      j.corpo.appendChild(sec);
    });
    if (typeof ilhaAmaldicoada !== "undefined") {
      var sec = el("section", "ex-album-reino ex-album-ilha");
      sec.appendChild(el("h3", "ex-album-reino-titulo font-display", "☠ Ilha Amaldiçoada"));
      var grade = el("div", "ex-cartas");
      ilhaAmaldicoada.runasNegras.forEach(function (r) {
        total++;
        var lida = typeof runaNegraFoiLida === "function" && runaNegraFoiLida(r.id);
        if (lida) tem++;
        var titulo = String(r.title || r.id);
        var carta = el("button", "ex-carta ex-amaldicoada" + (lida ? "" : " ex-silhueta"));
        carta.type = "button";
        carta.innerHTML = '<span class="ex-carta-num"></span><span class="ex-carta-icone" aria-hidden="true"></span><span class="ex-carta-nome"></span><span class="ex-carta-raridade">Amaldiçoada</span>';
        carta.querySelector(".ex-carta-num").textContent = r.id;
        carta.querySelector(".ex-carta-icone").textContent = lida ? (titulo.match(/^\S+/) || ["☠"])[0] : "?";
        carta.querySelector(".ex-carta-nome").textContent = lida ? titulo.replace(/^\S+\s*/, "").replace(/^E\.\d+\s*—\s*/, "") : "Runa negra ainda não lida";
        carta.setAttribute("aria-label", "Carta " + r.id + (lida ? "" : ": ainda não lida") + ". Abrir a runa negra.");
        if (window.colecoesReino) window.colecoesReino.carta(carta, r.id, lida);
        carta.addEventListener("click", function () { fecharTodas(); if (typeof abrirModalRunaNegra === "function") abrirModalRunaNegra(r.id); });
        grade.appendChild(carta);
      });
      sec.appendChild(grade);
      j.corpo.appendChild(sec);
    }
    legenda.textContent = tem + " de " + total + " cartas na coleção";
  }

  // ---------------------------------------------------------------------
  // E4.2 · Bestiário
  // ---------------------------------------------------------------------
  function abrirBestiario() {
    var j = janela("🐉 Bestiário dos Julgamentos", "ex-bestiario");
    var viloes = window.VILOES_CHEFOES || {};
    var vencidos = estadoJogo().missoesBossCompletas || [];
    var n = 0;
    var legenda = el("p", "ex-legenda");
    j.corpo.appendChild(legenda);
    j.corpo.appendChild(el("p", "ex-ajuda", "Cada reino guarda um vilão no Julgamento Supremo. Vença-o e a fraqueza dele fica escrita aqui."));
    var grade = el("div", "ex-feras");
    reinosDados.forEach(function (b) {
      var v = viloes[b.id];
      if (!v) return;
      var venceu = vencidos.indexOf(b.id) >= 0;
      if (venceu) n++;
      var ficha = el("article", "ex-fera" + (venceu ? " ex-vencida" : " ex-silhueta"));
      ficha.style.setProperty("--cor-reino", b.hex);
      ficha.innerHTML = '<span class="ex-fera-icone" aria-hidden="true"></span><div class="ex-fera-texto"><h3 class="font-display"></h3><p class="ex-fera-reino"></p><p class="ex-fera-fala"></p><p class="ex-fera-fraqueza"></p></div>';
      ficha.querySelector(".ex-fera-icone").textContent = v.icone;
      ficha.querySelector("h3").textContent = venceu ? v.nome : "???";
      ficha.querySelector(".ex-fera-reino").textContent = "Guarda o " + nomeReino(b);
      ficha.querySelector(".ex-fera-fala").textContent = venceu ? "“" + v.fala + "”" : "Vença o Julgamento Supremo deste reino para descobrir quem é.";
      ficha.querySelector(".ex-fera-fraqueza").textContent = venceu ? "Fraqueza: " + v.derrota : "";
      if (window.colecoesReino) window.colecoesReino.fera(ficha, b.id);
      grade.appendChild(ficha);
    });
    j.corpo.appendChild(grade);
    legenda.textContent = n + " de " + Object.keys(viloes).length + " vilões derrotados";
  }

  // ---------------------------------------------------------------------
  // E3.2 · baú do reino (enfeite: selo de cera na cor do reino)
  // ---------------------------------------------------------------------
  function completos() {
    return reinosDados.filter(function (b) { return typeof calcularProgressoBloco === "function" && calcularProgressoBloco(b).completo; }).map(function (b) { return b.id; });
  }
  var bau = lerJSON("borgestravel_bau", null);
  var bauEsperando = false;
  function conferirBaus() {
    var feitos = completos();
    if (!bau) { bau = { abertos: feitos.slice() }; gravar("borgestravel_bau", JSON.stringify(bau)); return; } // 1ª vez: os já concluídos ganham o enfeite sem cena
    if (bauEsperando || !feitos.some(function (id) { return bau.abertos.indexOf(id) < 0; })) return;
    bauEsperando = true;
    // abrir a última runa já conta como lida: a festa espera a pessoa fechar o livro, para não cobrir a leitura.
    // Só fica anotado quando a festa começa; se a página fechar antes, ela acontece na próxima visita
    setTimeout(function quandoDer() {
      if (document.querySelector('#modal-overlay, .vida-nivel, [id^="modal-"][id$="-overlay"], [aria-modal="true"]')) { setTimeout(quandoDer, 400); return; }
      bauEsperando = false;
      var novos = completos().filter(function (id) { return bau.abertos.indexOf(id) < 0; });
      if (!novos.length) return;
      novos.forEach(function (id) { bau.abertos.push(id); });
      gravar("borgestravel_bau", JSON.stringify(bau));
      var entregar = function () { abrirBau(novos[0]); };
      // primeiro o vitral do reino acende no salão (js/expansoes/salao-vitrais.js), depois vem o baú
      if (!(window.salaoVitrais && window.salaoVitrais.festejar(novos, entregar))) entregar();
    }, 900);
  }
  function abrirBau(id) {
    var b = reinosDados.find(function (x) { return x.id === id; });
    if (!b) return;
    var j = janela("🎁 Baú do " + nomeReino(b), "ex-bau");
    j.folha.style.setProperty("--cor-reino", b.hex);
    j.corpo.innerHTML =
      '<div class="ex-bau-cena" aria-hidden="true"><span class="ex-bau-tampa"></span><span class="ex-bau-caixa"></span><span class="ex-bau-luz"></span><span class="ex-bau-premio"></span></div>' +
      '<p class="ex-bau-texto"></p>';
    if (window.colecoesReino) window.colecoesReino.bau(j.corpo.querySelector(".ex-bau-cena"), id);
    j.corpo.querySelector(".ex-bau-texto").textContent = "Reino concluído! Você ganhou o selo de cera na cor do " + nomeReino(b) + ". Ele pinta o seu brasão e o seu peão no mapa.";
    var usar = botao("Usar este selo agora", function () { pref.selo = id; salvarPref(); fecharJanela(j.fundo); }, "ex-bau-usar");
    j.corpo.appendChild(usar);
    j.corpo.appendChild(botao("Depois (escolha no menu ⚙️)", function () { fecharJanela(j.fundo); }, "ex-secundario"));
    vibrar([40, 60, 40]);
    if (typeof somTocar === "function") somTocar("conquista");
  }

  // ---------------------------------------------------------------------
  // E5.1 · menu de pausa
  // ---------------------------------------------------------------------
  function abrirMenu() {
    if (document.querySelector(".ex-menu")) return;
    var j = janela("⚙️ Pausa", "ex-menu");
    var lista = el("div", "ex-menu-lista");
    function item(rotulo, acao, extra) { var b = botao(rotulo, acao, "ex-menu-item " + (extra || "")); lista.appendChild(b); return b; }
    function chave(rotulo, ligado, mudar) {
      var b = item(rotulo, function () { var novo = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", novo ? "true" : "false"); mudar(novo); }, "ex-chave");
      b.setAttribute("aria-pressed", ligado ? "true" : "false");
      return b;
    }
    item("▶ Continuar o jogo", function () { fecharJanela(j.fundo); });
    item("📖 Continuar a jornada (próxima runa)", function () { fecharTodas(); continuar(); });
    var mudo = document.getElementById("botao-mudo");
    if (mudo) chave("🔇 Som desligado", mudo.classList.contains("ativo"), function () { mudo.click(); });
    // Etapa 2 (celular): os botões de som flutuantes saem no celular, então a música também fica aqui
    var amb = document.getElementById("botao-ambiente");
    if (amb && !amb.hidden) chave("🎵 Música ambiente", amb.classList.contains("ativo"), function () { amb.click(); });
    chave("🐢 Menos movimento", !!pref.calma, function (v) { pref.calma = v; salvarPref(); });
    chave("🔠 Letra maior", !!pref.letra, function (v) { pref.letra = v; salvarPref(); });
    // F5: o modo mora no leitura-facil.js, que guarda a escolha numa chave própria
    if (window.leituraFacil) chave("👓 Leitura fácil", window.leituraFacil.ligada(), function (v) { window.leituraFacil.ligar(v); });
    item("🃏 Álbum de cartas", function () { abrirAlbum(); });
    item("🐉 Bestiário", function () { abrirBestiario(); });
    if (typeof abrirModalDiario === "function") item("🔑 Código do Aprendiz (Diário)", function () { fecharTodas(); abrirModalDiario(); });
    if (window.modoProfessor) item("👩‍🏫 Modo professor", function () { fecharTodas(); window.modoProfessor.abrir(); });
    j.corpo.appendChild(lista);

    // enfeites ganhos nos baús
    var ganhos = (bau && bau.abertos) || [];
    var enf = el("fieldset", "ex-enfeites");
    enf.appendChild(el("legend", "font-display", "Selo de cera"));
    var opcoes = [["padrao", "Vermelho do Reino", "#8a1c16"]].concat(ganhos.map(function (id) {
      var b = reinosDados.find(function (x) { return x.id === id; });
      return b ? [id, nomeReino(b), b.hex] : null;
    }).filter(Boolean));
    opcoes.forEach(function (o) {
      var b = botao(o[1], function () {
        pref.selo = o[0]; salvarPref();
        enf.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      }, "ex-enfeite");
      b.style.setProperty("--cor", o[2]);
      b.setAttribute("aria-pressed", (pref.selo || "padrao") === o[0] ? "true" : "false");
      if (window.colecoesReino) window.colecoesReino.selo(b, o[0]);
      enf.appendChild(b);
    });
    if (!ganhos.length) enf.appendChild(el("p", "ex-ajuda", "Conclua um reino para abrir o baú dele e ganhar uma cor nova."));
    j.corpo.appendChild(enf);

    var perigo = el("div", "ex-perigo");
    perigo.appendChild(botao("🗑️ Reiniciar a jornada", function () {
      if (!window.confirm("Isso apaga TODO o progresso deste aparelho (runas, nível, conquistas). Gere antes o Código do Aprendiz se quiser guardar.\n\nApagar mesmo?")) return;
      if (!window.confirm("Última confirmação: apagar tudo e começar do zero?")) return;
      try {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf("borgestravel_") === 0) localStorage.removeItem(k); });
        sessionStorage.removeItem("borgestravel_abertura");
      } catch (e) {}
      location.reload();
    }, "ex-reiniciar"));
    j.corpo.appendChild(perigo);
  }

  var botaoMenu = null;
  function colocarBotaoMenu() {
    if (!botaoMenu) {
      botaoMenu = el("button", "widget-diario ex-botao-menu", "⚙️");
      botaoMenu.type = "button";
      botaoMenu.title = "Pausa: opções, Álbum e Bestiário (Esc)";
      botaoMenu.setAttribute("aria-label", "Abrir o menu de pausa");
      botaoMenu.addEventListener("click", abrirMenu);
    }
    var diario = document.getElementById("botao-diario");
    if (diario && diario.nextSibling !== botaoMenu) diario.parentNode.insertBefore(botaoMenu, diario.nextSibling);
  }

  // Fase de captura: decide ANTES das outras janelas fecharem com o mesmo Esc
  // (senão o Esc que fecha uma runa abriria o menu logo em seguida)
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape" || ev.defaultPrevented) return;
    if (pilha.length) { ev.preventDefault(); ev.stopPropagation(); fecharJanela(pilha[pilha.length - 1].el); return; }
    if (outraJanelaAberta()) return;
    var foco = document.activeElement;
    if (foco && /^(INPUT|TEXTAREA|SELECT)$/.test(foco.tagName)) return;
    abrirMenu();
  }, true);

  // ---------------------------------------------------------------------
  // E1.3 · bandeiras nos reinos concluídos
  // ---------------------------------------------------------------------
  function bandeiras() {
    var icone = (document.getElementById("brasao-avatar") || {}).textContent || "🪨";
    document.querySelectorAll("#lista-blocos [data-bloco-id].mm-lugar").forEach(function (tile) {
      var local = tile.querySelector(".mm-local");
      if (!local) return;
      var feito = tile.classList.contains("estado-completo");
      var flag = local.querySelector(".ex-bandeira");
      if (feito && !flag) {
        flag = el("span", "ex-bandeira");
        flag.setAttribute("aria-hidden", "true");
        flag.innerHTML = '<svg viewBox="0 0 30 40" width="26" height="36"><path d="M4 39V3" stroke="#3b2412" stroke-width="2.4" stroke-linecap="round"/><path class="ex-bandeira-pano" d="M5 4H27L22 11L27 18H5Z" stroke="#3b2412" stroke-width="1.4" stroke-linejoin="round"/></svg><b></b>';
        local.appendChild(flag);
      }
      if (!feito && flag) flag.remove();
      if (flag) flag.querySelector("b").textContent = icone;
    });
  }

  // ---------------------------------------------------------------------
  // Avisos do base.js: depois de desenhar os reinos e de mexer no XP
  // ---------------------------------------------------------------------
  depoisDeRodar("aposRenderizarBlocos", function () { bandeiras(); conferirBaus(); });

  var xpAntes = null;
  try { xpAntes = estadoJogo().xp; } catch (e) {}
  depoisDeRodar("atualizarBarraXP", function () {
    var xp = estadoJogo().xp;
    if (xpAntes !== null && xp > xpAntes) vibrar(25);
    xpAntes = xp;
  });

  function iniciar() {
    if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) document.documentElement.classList.add("ex-cursor");
    colocarBotaoMenu();
    bandeiras();
    conferirBaus();
    var largo = window.matchMedia ? window.matchMedia("(min-width: 768px)") : null;
    if (largo && largo.addEventListener) largo.addEventListener("change", function () { setTimeout(colocarBotaoMenu, 0); });
    window.addEventListener("load", colocarBotaoMenu);
    abertura(function () {
      var visita = function () { setTimeout(guia, 300); };
      if (!(window.primeiraPonte && window.primeiraPonte.comecar(visita))) visita(); // primeira-ponte.js: jogar antes de ler
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(iniciar, 0); });
  else iniciar();

  window.jogoExtra = { abrirMenu: abrirMenu, abrirAlbum: abrirAlbum, abrirBestiario: abrirBestiario, abrirBau: abrirBau, continuar: continuar, proximaRuna: proximaRuna };
})();
