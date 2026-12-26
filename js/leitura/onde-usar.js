/**
 * onde-usar.js — da leitura para a obra (jornada de 26/12/2026, pacote J19)
 *
 * No fim de cada runa:
 *  1. "Onde usar esta runa": um ou dois cartões com foto que levam direto à ponte, à torre, à obra,
 *     ao caso ou ao andar em que aquele assunto vira prática (textos em js/dados/onde-usar.js);
 *  2. no rodapé do livro, em vez de "Fim", o botão da próxima runa da trilha.
 *
 * Não muda texto nem prêmio de runa nenhuma. Tirar do index.html as linhas de onde-usar
 * (um estilo e dois scripts) devolve a runa como era.
 * PARA TESTES: window.ondeUsar = { lugar, ir, proxima }
 */
(function () {
  "use strict";
  var PASTA = "imagens/uso/", V = "?fr=49";

  function estrelas(n) { return n ? "★★★☆☆☆".substr(3 - n, 3) : ""; }

  // "ponte:4" → { onde, nome, foto, estado, abrir } ou null se aquele jogo não estiver no site
  function lugar(chave) {
    var p = chave.split(":"), tipo = p[0], id = p[1];
    if (tipo === "ponte" || tipo === "torre" || tipo === "bancada") {
      if (!window.oficinaPontes) return null;
      var torres = window.OFICINA_TORRES || [], n = tipo === "bancada" ? OFICINA_LIVRE : OFICINA_NIVEIS.concat(torres).find(function (q) { return q.id === Number(id); });
      if (!n) return null;
      var feito = n.livre ? 0 : oficinaPontes.resumo([n]).estrelas;
      return {
        onde: n.livre ? "Oficina das Pontes" : n.torre ? "Oficina · Torre " + n.num : "Oficina · Ponte " + n.id, nome: n.nome,
        foto: "imagens/oficina/mini-" + (n.livre ? "livre" : n.torre ? "t" + n.id : "n" + n.id) + ".webp",
        estado: estrelas(feito), rotulo: feito ? feito + " de 3 estrelas" : "", abrir: function () { oficinaPontes.abrir(n.id); }
      };
    }
    if (tipo === "obra") {
      if (!window.obrasReino) return null;
      var chaveObra = obrasReino.ORDEM[Number(id)], obra = obrasReino.OBRAS[chaveObra], e = (obrasReino.obterEstadoObras() || {})[chaveObra], sit = obrasReino.situacao(e);
      return {
        onde: "Mesa de Projeto", nome: obra.nome, foto: PASTA + "obra-" + id + ".webp",
        estado: { pe: "De pé", fraca: "De pé, com ressalva", ferida: "Interditada" }[sit] || "", abrir: function () { obrasReino.abrirModalObra(chaveObra); }
      };
    }
    if (tipo === "caso") {
      var g = window.guildaPeritos, c = g && g.DADOS.casos.find(function (q) { return q.id === id; });
      if (!c) return null;
      var es = g.estrelasDe(id);
      return { onde: "Guilda dos Peritos", nome: c.nome, foto: PASTA + "caso-" + id + ".webp", estado: estrelas(es), rotulo: es ? es + " de 3 estrelas" : "", abrir: function () { g.abrirCaso(id); } };
    }
    if (tipo === "andar") {
      var T = window.torreEras, a = T && T.DADOS.andares[Number(id) - 1];
      if (!a) return null;
      var aberto = T.andarAberto(a.numero), venceu = (T.estado().andares[a.numero] || {}).vitoria;
      return {
        onde: "Torre das Eras · Andar " + a.numero, nome: a.titulo, foto: "imagens/torre/era-" + a.numero + "-p.webp",
        estado: venceu ? "Relíquia ganha" : aberto ? "" : "Abre depois do Andar " + (a.numero - 1),
        abrir: function () { if (aberto) T.abrirAndar(a.numero); else if (window.torreSubir) torreSubir.abrir(); else T.abrir(); }
      };
    }
    if (tipo === "treino" && window.treinoDoDia) return { onde: "Todo dia", nome: "Treino do Dia", foto: PASTA + "treino.webp", estado: treinoDoDia.feitoHoje() ? "Feito hoje" : "", abrir: function () { treinoDoDia.abrir(); } };
    if (tipo === "salao" && window.salaoVitrais) return { onde: "Castelo", nome: "Salão dos Vitrais", foto: PASTA + "salao.webp", estado: "", abrir: function () { salaoVitrais.abrir(); } };
    return null;
  }

  function ir(chave) {
    var l = lugar(chave);
    if (!l) return;
    fecharModalRuna();
    l.abrir();
  }

  function proxima(runaId) {
    var todas = [];
    reinosDados.forEach(function (b) { b.subtemas.forEach(function (s) { todas.push(s); }); });
    var i = todas.findIndex(function (s) { return s.id === runaId; });
    return i < 0 ? null : todas[i + 1] || null;
  }

  function porCartoes(painel, runaId) {
    var lista = (ONDE_USAR[runaId] || []).map(function (u) { return { chave: u[0], porque: u[1], l: lugar(u[0]) }; }).filter(function (u) { return u.l; });
    if (!lista.length) return;
    var caixa = criarElemento("section", "uso-caixa");
    caixa.setAttribute("aria-label", "Onde usar esta runa");
    caixa.appendChild(criarElemento("h3", "uso-titulo", "Onde usar esta runa"));
    var fila = criarElemento("div", "uso-fila uso-" + lista.length);
    lista.forEach(function (u) {
      var b = criarElemento("button", "uso-carta"), im = document.createElement("img"), t = criarElemento("span", "uso-texto");
      b.type = "button"; b.setAttribute("data-uso", u.chave);
      im.src = u.l.foto + V; im.alt = ""; im.width = 448; im.height = 280; im.loading = "lazy"; im.decoding = "async";
      im.addEventListener("error", function () { im.remove(); });
      var linha = criarElemento("span", "uso-onde", u.l.onde);
      if (u.l.estado) { var e = criarElemento("span", "uso-estado", u.l.estado); if (u.l.rotulo) { e.setAttribute("role", "img"); e.setAttribute("aria-label", u.l.rotulo); } linha.appendChild(e); }
      t.appendChild(linha); t.appendChild(criarElemento("strong", "uso-nome", u.l.nome)); t.appendChild(criarElemento("span", "uso-porque", u.porque));
      b.appendChild(im); b.appendChild(t);
      b.addEventListener("click", function () { ir(u.chave); });
      fila.appendChild(b);
    });
    caixa.appendChild(fila);
    // antes do primeiro divisor: o livro.js põe este pedaço na página do Desafio
    painel.insertBefore(caixa, painel.querySelector(":scope > .divisor-rune"));
  }

  function porProxima(painel, runaId) {
    var fim = painel.querySelector(".livro-proxima"), s = proxima(runaId);
    if (!fim || !s) return;
    var b = criarElemento("button", "livro-virar uso-proxima");
    b.type = "button";
    b.appendChild(document.createTextNode("Runa " + s.id + " ›"));
    b.setAttribute("aria-label", "Ir para a próxima runa: " + s.title.replace(/^\S+\s/, ""));
    b.title = s.title.replace(/^\S+\s/, "");
    b.addEventListener("click", function () { fecharModalRuna(); abrirModalRuna(s.id); });
    fim.parentNode.insertBefore(b, fim.nextSibling);
  }

  // Este arquivo carrega ANTES do livro.js: os cartões entram antes de ele separar as páginas.
  depoisDeRodar("abrirModalRuna", function (resultado, runaId) {
    var painel = document.querySelector("#modal-overlay .painel-leitura");
    if (painel && !painel.querySelector(".uso-caixa")) porCartoes(painel, runaId);
  });
  // O botão da próxima runa depende do rodapé, que o livro.js monta depois.
  function ligarProxima() {
    depoisDeRodar("abrirModalRuna", function (resultado, runaId) {
      var painel = document.querySelector("#modal-overlay .painel-leitura.livro");
      if (painel && !painel.querySelector(".uso-proxima")) porProxima(painel, runaId);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ligarProxima); else ligarProxima();

  window.ondeUsar = { lugar: lugar, ir: ir, proxima: proxima };
})();
