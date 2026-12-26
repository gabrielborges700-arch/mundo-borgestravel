/**
 * treino.js — O TREINO DO DIA (par: estilos/treino.css; perguntas desenhadas: js/dados/treino-figuras.js)
 *
 * Cinco perguntas curtas por dia, uns três minutos. O que a pessoa acerta volta
 * depois de 1, 3, 7, 14 e 30 dias; o que erra volta no dia seguinte. É a
 * repetição espaçada: rever pouco antes de esquecer é o que faz a matéria ficar.
 * As perguntas vêm de dois lugares: figuras com conta (11 tipos) e as perguntas
 * dos Julgamentos cujas runas já foram lidas. Quem nunca leu nada recebe só
 * figuras que dá para resolver no olho.
 *
 * Guarda tudo em "borgestravel_treino" (chave própria, o save antigo não muda):
 *   { caixas: { item: { c: 0 a 5, dia: "AAAA-MM-DD" } }, dias: ["AAAA-MM-DD"...],
 *     feitos, acertos, hoje: { dia, itens: [{ id, s }], resp: [0/1...], xp } }
 * Para desfazer: tirar do index.html as linhas do treino (dois js e um css).
 * PARA TESTES: window.treinoDoDia
 */
(function () {
  "use strict";
  var X = window.expansoesReino, F = window.treinoFiguras, CHAVE = "borgestravel_treino";
  if (!X || !F || typeof document === "undefined") return;
  var VOLTA = [1, 3, 7, 14, 30], TAMANHO = 5; // dias até rever, conforme a caixa
  var j = null; // sessão aberta

  // ---------- o que está guardado ----------
  function ler() {
    var e = X.lerEstado(CHAVE);
    if (!e.caixas || typeof e.caixas !== "object") e.caixas = {};
    if (!Array.isArray(e.dias)) e.dias = [];
    e.feitos = +e.feitos || 0; e.acertos = +e.acertos || 0;
    if (e.hoje && (e.hoje.dia !== dataDeHoje() || !Array.isArray(e.hoje.itens) || !e.hoje.itens.every(function (i) { return i && existe(i.id); }))) e.hoje = null;
    return e;
  }
  function gravar(e) { X.gravarEstado(CHAVE, e); }
  function dadosDaPergunta(id) {
    var p = id.split(":"), bloco = p[1], i = +p[2];
    var todas = ((typeof missoesPorBloco !== "undefined" && missoesPorBloco[bloco]) || []).concat((typeof missoesBossPorBloco !== "undefined" && missoesBossPorBloco[bloco]) || []);
    var saber = typeof DUELO_PORQUES !== "undefined" && DUELO_PORQUES[bloco] && DUELO_PORQUES[bloco][i];
    return todas[i] && saber ? { p: todas[i], runa: saber.runa, porque: saber.porque, bloco: bloco } : null;
  }
  function existe(id) { return id.indexOf("fig:") === 0 ? F.ordem.indexOf(id.slice(4)) >= 0 : !!dadosDaPergunta(id); }
  function leu(runa) { return typeof runaFoiLida === "function" && runaFoiLida(runa); }
  var RUNA_DA_FIGURA = {};
  F.ordem.forEach(function (t) { RUNA_DA_FIGURA[t] = F.gerar(t, semente(1)).runa; });

  // ---------- sorteio repetível ----------
  function semente(s) { s = (s >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function numeroDoTexto(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; }

  // ---------- escolher as cinco do dia ----------
  // primeiro o que está na hora de rever, depois novidade, depois o que volta mais cedo
  function fila(ids, e, hoje, r) {
    return ids.map(function (id, i) {
      var c = e.caixas[id], quando = c ? (c.dia <= hoje ? 0 : 2) : 1;
      return { id: id, k: quando, dia: c ? c.dia : "", i: i, z: r() };
    }).sort(function (a, b) { return a.k - b.k || (a.k !== 1 ? (a.dia < b.dia ? -1 : a.dia > b.dia ? 1 : a.z - b.z) : a.i - b.i); });
  }
  function itensDeFigura(e) {
    // as cinco primeiras servem para qualquer um; as outras entram com a runa lida ou depois que as cinco já passaram
    var basicas = F.ordem.slice(0, 5), jaPassou = basicas.every(function (t) { return e.caixas["fig:" + t]; });
    return F.ordem.filter(function (t, i) { return i < 5 || jaPassou || leu(RUNA_DA_FIGURA[t]); }).map(function (t) { return "fig:" + t; });
  }
  function itensDePergunta() {
    var l = [];
    if (typeof DUELO_PORQUES === "undefined") return l;
    Object.keys(DUELO_PORQUES).forEach(function (b) { DUELO_PORQUES[b].forEach(function (s, i) { var id = "perg:" + b + ":" + i; if (leu(s.runa) && dadosDaPergunta(id)) l.push(id); }); });
    return l;
  }
  function escolher(e, extra) {
    var hoje = dataDeHoje(), r = semente(numeroDoTexto(hoje) + (extra ? 1 + Math.floor(Math.random() * 1e6) : 0));
    var figs, pergs = itensDePergunta();
    // novidade nas perguntas de Julgamento: ordem embaralhada, para não vir um reino inteiro de uma vez
    pergs = pergs.map(function (id) { return { id: id, z: r() }; }).sort(function (a, b) { return a.z - b.z; }).map(function (o) { return o.id; });
    figs = itensDeFigura(e);
    if (extra) { // treino livre: figuras de qualquer tipo, as mais fracas com mais chance
      figs = F.ordem.map(function (t) { var c = e.caixas["fig:" + t]; return { id: "fig:" + t, z: r() * (c ? 1 + c.c : 1.5) }; }).sort(function (a, b) { return a.z - b.z; }).map(function (o) { return o.id; });
      figs = figs.slice(0, TAMANHO); pergs = [];
    } else { figs = fila(figs, e, hoje, r).map(function (o) { return o.id; }); pergs = fila(pergs, e, hoje, r).map(function (o) { return o.id; }); }
    var np = Math.min(2, pergs.length), nf = Math.min(TAMANHO - np, figs.length), sel = figs.slice(0, nf);
    // da mais visual para a mais técnica
    sel.sort(function (a, b) { return F.ordem.indexOf(a.slice(4)) - F.ordem.indexOf(b.slice(4)); });
    var ps = pergs.slice(0, TAMANHO - nf), lista = [];
    if (ps.length >= 2 && sel.length === 3) lista = [sel[0], sel[1], ps[0], sel[2], ps[1]]; else lista = sel.concat(ps);
    return lista.map(function (id) { return { id: id, s: Math.floor(r() * 4294967295) }; });
  }

  // ---------- montar uma pergunta ----------
  function nomeDaRuna(id) {
    if (typeof reinosDados === "undefined") return id;
    for (var i = 0; i < reinosDados.length; i++) { var s = (reinosDados[i].subtemas || []).filter(function (x) { return x.id === id; })[0]; if (s) return s.title.replace(/^\S+\s+/, "").replace(/^[\d.]+\s*[—:-]?\s*/, ""); }
    return id;
  }
  function montarPergunta(item) {
    var r = semente(item.s);
    if (item.id.indexOf("fig:") === 0) { var q = F.gerar(item.id.slice(4), r); q.id = item.id; return q; }
    var d = dadosDaPergunta(item.id), ordem = d.p.opcoes.map(function (o, i) { return { i: i, z: r() }; }).sort(function (a, b) { return a.z - b.z; }).map(function (o) { return o.i; });
    var reino = reinosDados.filter(function (b) { return b.id === d.bloco; })[0], n = d.bloco.replace("bloco", "");
    return {
      id: item.id, nome: "Do Julgamento: " + (reino ? (reino.title.split("—")[1] || reino.title).trim() : ""), runa: d.runa, pergunta: d.p.pergunta,
      opcoes: ordem.map(function (i) { return d.p.opcoes[i]; }), certa: ordem.indexOf(d.p.correta), porque: d.porque, conta: [], foto: "imagens/reinos/reino-" + (/^\d$/.test(n) ? n : "E") + ".webp"
    };
  }

  // ---------- a janela ----------
  function abrir() {
    var e = ler();
    if (!e.hoje) { e.hoje = { dia: dataDeHoje(), itens: escolher(e, false), resp: [], xp: 0 }; gravar(e); }
    j = { extra: false, itens: e.hoje.itens, resp: e.hoje.resp.slice(), janela: X.abrirJanela({ id: "treino", titulo: "Treino do Dia", classe: "tr-janela", aoFechar: function () { document.removeEventListener("keydown", teclas); j = null; X.atualizarPortal("treino"); avisar(); } }) };
    document.addEventListener("keydown", teclas);
    if (j.resp.length >= j.itens.length) resultado(); else perguntar();
  }
  function treinarMais() {
    var e = ler();
    j.extra = true; j.itens = escolher(e, true); j.resp = [];
    perguntar();
  }
  function marcas() {
    return '<ol class="tr-marcas" aria-label="Pergunta ' + Math.min(j.itens.length, j.resp.length + 1) + " de " + j.itens.length + '">' + j.itens.map(function (x, i) {
      var c = i < j.resp.length ? (j.resp[i] ? "tr-ok" : "tr-rever") : i === j.resp.length ? "tr-agora" : "";
      return '<li class="' + c + '"></li>';
    }).join("") + "</ol>";
  }
  function perguntar() {
    var q = j.q = montarPergunta(j.itens[j.resp.length]);
    j.escolha = null;
    var html = '<div class="tr-topo"><p class="tr-nome">' + (j.extra ? "Treino livre" : "Treino do Dia") + "</p>" + marcas() + "</div>" +
      '<div class="tr-corpo' + (q.foto ? " tr-de-ler" : "") + '"><div class="tr-quadro">' + (q.foto ? '<img class="tr-foto" src="' + q.foto + '" alt="" width="1200" height="300">' : q.cena()) + "</div>" +
      '<div class="tr-lado"><p class="tr-tema">' + escaparHTML(q.nome) + '</p><h2 class="tr-pergunta">' + escaparHTML(q.pergunta) + '</h2><div class="tr-opcoes' + (q.opcoes[0].svg ? " tr-desenhos" : "") + '"></div><div class="tr-volta" role="status"></div></div></div>';
    j.janela.trocar(html);
    var caixa = j.janela.conteudo.querySelector(".tr-opcoes");
    q.opcoes.forEach(function (o, i) {
      var b = criarElemento("button", "tr-opcao");
      b.type = "button";
      b.innerHTML = '<span class="tr-tecla" aria-hidden="true">' + (i + 1) + "</span>" + (o.svg ? o.svg + '<span class="sr-only">' + escaparHTML(o.nome) + "</span>" : "<span>" + escaparHTML(o) + "</span>");
      b.addEventListener("click", function () { responder(i); });
      caixa.appendChild(b);
    });
  }
  function responder(i) {
    if (!j || j.escolha !== null) return;
    var q = j.q, certo = i === q.certa, c = j.janela.conteudo;
    j.escolha = i;
    if (typeof somTocar === "function") somTocar(certo ? "acerto" : "erro");
    c.querySelectorAll(".tr-opcao").forEach(function (b, k) {
      b.disabled = true;
      if (k === q.certa) { b.classList.add("tr-certa"); b.insertAdjacentHTML("beforeend", '<span class="tr-selo">certa</span>'); }
      else if (k === i) { b.classList.add("tr-errada"); b.insertAdjacentHTML("beforeend", '<span class="tr-selo">a sua</span>'); }
    });
    if (q.cena) { var d = c.querySelector(".tr-quadro"); d.innerHTML = q.cena(i); if (!menosMovimento()) d.classList.add("tr-vivo"); }
    j.resp.push(certo ? 1 : 0);
    guardarResposta(q.id, certo);
    c.querySelector(".tr-marcas").outerHTML = marcas().replace("tr-agora", "");
    var ultima = j.resp.length >= j.itens.length, volta = c.querySelector(".tr-volta");
    volta.innerHTML = '<p class="tr-porque"><strong>' + (certo ? "Isso." : "Quase.") + "</strong> " + escaparHTML(q.porque) + "</p>" +
      (q.conta.length ? '<ul class="tr-conta">' + q.conta.map(function (l) { return "<li>" + escaparHTML(l) + "</li>"; }).join("") + "</ul>" : "");
    var bs = criarElemento("div", "tr-botoes"), seguir = criarBotao(ultima ? "Ver o resultado" : "Próxima", function () { if (ultima) terminar(); else perguntar(); }, "tr-seguir");
    seguir.type = "button";
    bs.appendChild(seguir);
    if (!certo) { var reler = criarElemento("button", "tr-reler", "Reler a runa " + nomeDaRuna(q.runa)); reler.type = "button"; reler.addEventListener("click", function () { j.janela.fechar(); abrirModalRuna(q.runa); }); bs.appendChild(reler); }
    volta.appendChild(bs);
    c.classList.add("tr-respondida");
    c.classList.toggle("tr-acertou", certo);
    seguir.focus({ preventScroll: true });
    if (window.innerWidth < 768 || window.innerHeight < 640) requestAnimationFrame(function () { bs.scrollIntoView({ block: "end", behavior: menosMovimento() ? "auto" : "smooth" }); });
  }
  function guardarResposta(id, certo) {
    var e = ler(), antes = e.caixas[id];
    e.feitos++; if (certo) e.acertos++;
    // no treino livre, acertar não empurra a revisão para longe; errar traz de volta amanhã
    if (!j.extra || !certo) {
      var c = certo ? Math.min(VOLTA.length, (antes ? antes.c : 0) + 1) : 0;
      e.caixas[id] = { c: c, dia: diaDeslocado(certo ? VOLTA[c - 1] : 1) };
    }
    if (!j.extra && e.hoje) e.hoje.resp = j.resp.slice();
    gravar(e);
    if (e.acertos >= 50) X.darConquista("treino_50");
  }
  function sequencia(dias) {
    var n = 0, d = dias.indexOf(dataDeHoje()) >= 0 ? 0 : -1;
    while (dias.indexOf(diaDeslocado(d)) >= 0) { n++; d--; }
    return n;
  }
  function terminar() {
    var e = ler(), hoje = dataDeHoje();
    if (!j.extra && e.dias.indexOf(hoje) < 0) {
      e.dias.push(hoje); e.dias = e.dias.slice(-120);
      var xp = 5 + 3 * j.resp.reduce(function (a, b) { return a + b; }, 0);
      e.hoje.xp = xp; gravar(e);
      X.darXP(xp);
      X.darConquista("treino_primeiro");
      if (sequencia(e.dias) >= 7) X.darConquista("treino_7dias");
    }
    resultado();
  }
  // figura do item, para dizer o que volta amanhã
  function nomeDoItem(id) { return id.indexOf("fig:") === 0 ? F.gerar(id.slice(4), semente(1)).nome : nomeDaRuna(dadosDaPergunta(id).runa); }
  function resultado() {
    var e = ler(), n = j.resp.reduce(function (a, b) { return a + b; }, 0), t = j.itens.length, seq = sequencia(e.dias), i, semana = "", LETRA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
    for (i = -6; i <= 0; i++) { var dia = diaDeslocado(i), p = dia.split("-"), feito = e.dias.indexOf(dia) >= 0; semana += '<li class="' + (feito ? "tr-feito" : "") + (i === 0 ? " tr-hoje" : "") + '"><span>' + LETRA[new Date(+p[0], +p[1] - 1, +p[2]).getDay()] + '</span><i aria-hidden="true"></i><span class="sr-only">' + (feito ? "treinou" : "sem treino") + "</span></li>"; }
    var erradas = []; j.itens.forEach(function (x, k) { if (!j.resp[k]) { var nome = nomeDoItem(x.id); if (erradas.indexOf(nome) < 0) erradas.push(nome); } });
    var html = '<div class="tr-fim"><img class="tr-fim-foto" src="imagens/janelas/treino.webp" alt="" width="1200" height="300"><h2 class="font-display">' + (n === t ? "Tudo certo!" : n >= t - 1 ? "Muito bem!" : n >= 2 ? "Treino feito!" : "Valeu o treino!") + "</h2>" + marcas() +
      '<p class="tr-placar"><strong>' + n + " de " + t + "</strong> " + (n === 1 ? "acerto" : "acertos") + (!j.extra && e.hoje && e.hoje.xp ? " · +" + e.hoje.xp + " de Poder Rúnico" : "") + "</p>" +
      '<ol class="tr-semana" aria-label="Últimos sete dias">' + semana + "</ol>" +
      '<p class="tr-seq">' + (seq > 1 ? "Você treinou <strong>" + seq + " dias seguidos</strong>." : seq === 1 ? "Primeiro dia da sequência. Amanhã tem outro." : "") + "</p>" +
      (erradas.length ? '<p class="tr-amanha">Volta amanhã, para fixar: <strong>' + erradas.map(escaparHTML).join(", ") + "</strong>.</p>" : '<p class="tr-amanha">O que você acertou volta daqui a alguns dias, um pouco antes de dar tempo de esquecer.</p>') + '<div class="tr-botoes"></div></div>';
    j.janela.conteudo.classList.remove("tr-respondida", "tr-acertou");
    j.janela.trocar(html);
    var bs = j.janela.conteudo.querySelector(".tr-botoes"), sair = criarBotao("Voltar ao mapa", function () { j.janela.fechar(); }, "tr-seguir"), mais = criarBotao("Treinar mais", treinarMais, "tr-mais");
    sair.type = mais.type = "button";
    bs.appendChild(sair); bs.appendChild(mais);
  }
  function teclas(ev) {
    if (!j || ev.ctrlKey || ev.altKey || ev.metaKey || !/^[1-4]$/.test(ev.key)) return;
    var b = j.janela.conteudo.querySelectorAll(".tr-opcao")[+ev.key - 1];
    if (b && !b.disabled) { ev.preventDefault(); b.click(); }
  }

  // ---------- entradas no jogo ----------
  function feitoHoje() { return ler().dias.indexOf(dataDeHoje()) >= 0; }
  function resumo() {
    var e = ler(), s = sequencia(e.dias);
    if (e.dias.indexOf(dataDeHoje()) >= 0) return s > 1 ? "Feito hoje · " + s + " dias seguidos" : "Feito hoje";
    if (e.hoje && e.hoje.resp.length) return "Faltam " + (e.hoje.itens.length - e.hoje.resp.length) + " perguntas";
    return s > 1 ? "Pronto · " + s + " dias seguidos" : "Cinco perguntas, uns 3 minutos";
  }
  // no alto da tela do computador: um botão com um ponto enquanto o treino do dia não foi feito
  function botaoDoAlto() {
    var hud = document.querySelector(".hud-acoes");
    if (!hud || document.getElementById("botao-treino-hud")) return;
    var b = criarBotao("🎯 Treino", abrir, "tr-hud");
    b.id = "botao-treino-hud"; b.type = "button"; b.title = "Treino do Dia";
    hud.insertBefore(b, hud.firstChild);
  }
  function avisar() {
    var falta = !feitoHoje(), b = document.getElementById("botao-treino-hud");
    if (b) { b.classList.toggle("tr-falta", falta); b.setAttribute("aria-label", falta ? "Treino do Dia, ainda não feito hoje" : "Treino do Dia, feito hoje"); }
    document.documentElement.classList.toggle("tr-treino-falta", falta);
  }

  X.registrarConquistas([
    { id: "treino_primeiro", nome: "Primeiro Treino", desc: "Termine um Treino do Dia.", icone: "🎯", condicao: null },
    { id: "treino_7dias", nome: "Sete Dias Seguidos", desc: "Faça o Treino do Dia sete dias seguidos.", icone: "🔥", condicao: null },
    { id: "treino_50", nome: "Cinquenta Acertos", desc: "Acerte 50 perguntas no Treino do Dia.", icone: "💯", condicao: null }
  ]);
  X.adicionarPortal({
    id: "treino", icone: "🎯", titulo: "Treino do Dia",
    texto: "Cinco perguntas desenhadas por dia. O que você erra volta amanhã; o que acerta volta mais tarde, antes de esquecer.",
    rotuloBotao: "Treinar", abrir: abrir, progresso: resumo
  });
  botaoDoAlto();
  document.addEventListener("DOMContentLoaded", function () { botaoDoAlto(); avisar(); });
  window.addEventListener("load", function () { botaoDoAlto(); avisar(); });
  avisar();

  window.treinoDoDia = { abrir: abrir, resumo: resumo, feitoHoje: feitoHoje, sessao: function () { return j; }, ler: ler, escolher: escolher, montar: montarPergunta, semente: semente, sequencia: sequencia };
})();
