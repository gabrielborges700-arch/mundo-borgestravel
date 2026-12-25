/**
 * reino-5-esqueletos.js — SIMULADORES DAS RUNAS DO REINO 5 (Esqueletos)
 *
 * 5.1 — O guindaste de torre (contrapeso, tabela de carga e limitador)
 * 5.3 — Os apoios e a ponte que cresce no calor
 * 5.6 — Osso extra: tire uma coluna
 *
 * As peças de montar (moldura, slider, chave, mostrar, veredito, cumprir...)
 * vêm de simuladores-runas.js, carregado ANTES deste arquivo.
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, VERMELHO = p.VERMELHO, fmt = p.fmt, el = p.el, texto = p.texto,
      seta = p.seta, hachura = p.hachura, moldura = p.moldura, slider = p.slider, chave = p.chave,
      mostrar = p.mostrar, escolha = p.escolha, veredito = p.veredito, cumprir = p.cumprir,
      aoMudar = p.aoMudar, chao = p.chao, pintada = p.pintada;

  // =====================================================================
  // 5.1 — O guindaste de torre (contrapeso, tabela de carga e limitador)
  // =====================================================================
  function simGuindaste(painel) {
    var m = moldura(painel, {
      id: "5.1", larg: 600, alt: 270,
      prancha: ["XXVII", "Do guindaste, do contrapeso e do momento que não pode passar do limite"],
      intro: "O que tomba um guindaste não é só o peso da carga: é o peso vezes a distância até a torre (o momento). Quanto mais longe na lança, menos peso ele pode erguer. " +
        "Por isso todo guindaste tem uma tabela de carga e um limitador, que trava o içamento perto do limite.",
      missao: "descubra a carga máxima com o carrinho na ponta da lança, a 40 m.",
      nota: "O limite de 120 toneladas-metro é <b>deste modelo</b>; guindastes de verdade têm tabelas próprias. A regra (momento = carga × distância) é de verdade.",
    });
    var svg = m.svg;
    var carga = slider(m, { id: "sr51-carga", rotulo: "Carga no gancho", nome: "Carga no gancho, em toneladas", min: 0.5, max: 12, passo: 0.5, valor: 4, texto: function (v) { return fmt(v, 1) + " t"; } });
    var dist = slider(m, { id: "sr51-dist", rotulo: "Distância do carrinho até a torre", nome: "Distância do carrinho até a torre, em metros", min: 5, max: 40, valor: 20, texto: function (v) { return v + " m"; } });
    var semLim = chave(m, { id: "sr51-sem-limitador", rotulo: "Desligar o limitador (perigo!)" });
    var LIM = 120;
    chao(svg, 250, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var c = Number(carga.value), d = Number(dist.value), mom = c * d, uso = mom / LIM;
      var desligado = semLim.ligado(), passa = uso > 1;
      var tomba = passa && desligado, trava = passa && !desligado;
      gCena.innerHTML = "";
      var TX = 200, TOPO = 60, ESC = 8; // 1 m = 8 px na lança
      var g = el("g", { transform: tomba ? "rotate(14 " + (TX + 20) + " 250)" : "" }, gCena);
      el("rect", { x: TX - 30, y: 238, width: 60, height: 12, fill: "#9c9c94", stroke: TINTA, "stroke-width": 1.6 }, g);
      el("rect", { x: TX - 8, y: TOPO, width: 16, height: 180, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.6 }, g);
      for (var y = TOPO + 10; y < 236; y += 16) el("path", { d: "M" + (TX - 8) + " " + y + "l16 12M" + (TX + 8) + " " + y + "l-16 12", stroke: TINTA, "stroke-width": 0.9 }, g);
      el("rect", { x: TX - 8, y: TOPO - 6, width: 40 * ESC + 8, height: 10, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.6 }, g);
      el("rect", { x: TX - 110, y: TOPO - 6, width: 102, height: 10, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.6 }, g);
      el("rect", { x: TX - 108, y: TOPO + 4, width: 34, height: 30, fill: "#7d858c", stroke: TINTA, "stroke-width": 1.6 }, g);
      texto(g, TX - 91, TOPO + 50, "contrapeso", { class: "sv-numero", "text-anchor": "middle" });
      el("path", { d: "M" + (TX - 6) + " " + (TOPO - 6) + "L" + TX + " " + (TOPO - 30) + "L" + (TX + 6) + " " + (TOPO - 6), fill: "none", stroke: TINTA, "stroke-width": 1.6 }, g);
      var xc = TX + d * ESC, cabo = 80 + (trava ? 0 : 0);
      el("rect", { x: xc - 8, y: TOPO + 4, width: 16, height: 8, fill: "#5a3a1c" }, g);
      el("line", { x1: xc, y1: TOPO + 12, x2: xc, y2: TOPO + cabo, stroke: TINTA, "stroke-width": 1.4 }, g);
      var lado = 14 + c * 2.4;
      el("rect", { x: xc - lado / 2, y: TOPO + cabo, width: lado, height: lado * 0.8, fill: "#b5583a", stroke: TINTA, "stroke-width": 1.6 }, g);
      for (var k = 10; k <= 40; k += 10) texto(gCena, TX + k * ESC, TOPO - 14, k + " m", { class: "sv-numero", "text-anchor": "middle" });
      // medidor do momento
      el("rect", { x: 560, y: 80, width: 22, height: 150, rx: 4, fill: "#f3e7c9", stroke: TINTA, "stroke-width": 1.5 }, gCena);
      texto(gCena, 571, 72, "momento", { class: "sv-numero", "text-anchor": "middle" });
      el("rect", { x: 563, y: 228 - 145 * Math.min(uso / 1.3, 1), width: 16, height: 145 * Math.min(uso / 1.3, 1), rx: 2, fill: uso > 1 ? VERMELHO : uso > 0.9 ? "#d9b04a" : "#4f8a3b" }, gCena);
      el("line", { x1: 554, x2: 588, y1: 228 - 145 / 1.3, y2: 228 - 145 / 1.3, stroke: VERMELHO, "stroke-width": 2.4 }, gCena);
      mostrar(m, [["Momento da carga", fmt(mom, 0) + " t·m (" + c.toString().replace(".", ",") + " t × " + d + " m)"], ["Uso do limite", Math.round(uso * 100) + "%"], ["Na ponta (40 m), a tabela permite", "3 t"]]);
      if (tomba) veredito(m, "perigo", "Sem o limitador, o momento passou do limite e o guindaste tombou para a frente!");
      else if (trava) veredito(m, "alerta", "O limitador travou o içamento: com " + d + " m de lança, " + fmt(c, 1) + " t passam do limite.");
      else veredito(m, "ok", "Pode içar: o momento está em " + Math.round(uso * 100) + "% do limite.");
      if (d === 40 && Math.abs(c - 3) < 0.01) cumprir(m, "3 toneladas! Perto da torre ele ergue 12 t; na ponta, só 3: a distância multiplica o peso.");
    });
  }

  // =====================================================================
  // 5.3 — Os apoios e a ponte que cresce no calor
  // =====================================================================
  function simApoios(painel) {
    var m = moldura(painel, {
      id: "5.3", larg: 600, alt: 230,
      prancha: ["XXVIII", "Da ponte que cresce com o sol e do apoio que a deixa escorregar"],
      intro: "Cada tipo de apoio deixa a viga fazer certos movimentos: o <b>engaste</b> prende tudo, até o giro; o apoio <b>articulado</b> deixa girar; " +
        "o <b>rolete</b> (ou o bloco de neoprene) deixa girar e escorregar. Com o sol, a ponte cresce. Se nenhum apoio deixar ela escorregar, algo racha!",
      missao: "esquente a ponte 40 °C sem rachar nada.",
      nota: "O quanto a ponte cresce é de verdade (concreto e aço crescem cerca de 0,012 mm por metro a cada grau). O ponto em que racha (mais de 10 °C presa) é <b>deste modelo</b>.",
    });
    var svg = m.svg;
    var esq = escolha(m, { id: "sr53-esq", nome: "Apoio da esquerda", valor: "articulado", opcoes: [["engaste", "Engaste"], ["articulado", "Articulado"]] });
    var dir = escolha(m, { id: "sr53-dir", nome: "Apoio da direita", valor: "articulado", opcoes: [["articulado", "Articulado"], ["rolete", "Rolete (neoprene)"]] });
    var calor = slider(m, { id: "sr53-calor", rotulo: "Quanto o sol esquentou a ponte", nome: "Aumento de temperatura da ponte, em graus", min: 0, max: 40, valor: 0, texto: function (v) { return "+" + v + " °C"; } });
    chao(svg, 200, 600);
    var hach = hachura(svg);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var e = esq.valor(), d = dir.valor(), dt = Number(calor.value);
      if (svg.style.setProperty) svg.style.setProperty("--calor", dt / 40); // só o clarão do sol no cenário
      var cresce = 50 * 0.012 * dt;                  // mm, para uma ponte de 50 m
      var presa = d !== "rolete", racha = presa && dt > 10;
      gCena.innerHTML = "";
      var X1 = 110, X2 = 490, Y = 120, dx = d === "rolete" ? Math.min(cresce * 1.2, 40) : 0;
      // pilares
      [X1, X2].forEach(function (x) { el("rect", { x: x - 18, y: Y + 22, width: 36, height: 58, fill: "#c9c4b6", stroke: TINTA, "stroke-width": 1.8 }, gCena); });
      if (racha) {
        el("path", { d: "M" + (X2 - 4) + " " + (Y + 24) + "l8 14-6 10 8 14", fill: "none", stroke: VERMELHO, "stroke-width": 3 }, gCena);
        el("path", { d: "M" + (X1 + 4) + " " + (Y + 24) + "l-8 14 6 10-8 14", fill: "none", stroke: VERMELHO, "stroke-width": 3 }, gCena);
      }
      // viga (cresce para a direita se puder)
      var arco = racha ? 10 : 0;
      el("path", { d: "M" + (X1 - 40) + " " + Y + "Q300 " + (Y - arco) + " " + (X2 + 40 + dx) + " " + Y + "v20Q300 " + (Y + 20 - arco) + " " + (X1 - 40) + " " + (Y + 20) + "z", fill: "#a8a8a2", stroke: TINTA, "stroke-width": 2 }, gCena);
      // apoio da esquerda
      if (e === "engaste") { el("rect", { x: X1 - 60, y: Y - 14, width: 22, height: 48, fill: hach, stroke: TINTA, "stroke-width": 1.4 }, gCena); }
      else el("path", { d: "M" + X1 + " " + (Y + 20) + "l-12 14h24z", fill: "#e3d3ad", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      // apoio da direita
      if (d === "rolete") el("rect", { x: X2 - 14 + dx * 0.5, y: Y + 20, width: 28, height: 10, rx: 3, fill: "#2b2b2b", stroke: TINTA, "stroke-width": 1.2 }, gCena);
      else el("path", { d: "M" + X2 + " " + (Y + 20) + "l-12 14h24z", fill: "#e3d3ad", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      if (dt > 0) {
        seta(gCena, 300, Y - 20, 260, Y - 20, "#c75b12", 3);
        seta(gCena, 300, Y - 20, 340, Y - 20, "#c75b12", 3);
        texto(gCena, 300, Y - 30, "sol: +" + dt + " °C", { class: "sv-rotulo", "text-anchor": "middle" });
      }
      var mov = { engaste: "nada (nem gira)", articulado: "só girar", rolete: "girar e escorregar" };
      mostrar(m, [["A ponte de 50 m cresceu", fmt(cresce, 0) + " mm"], ["Esquerda deixa", mov[e]], ["Direita deixa", mov[d]]]);
      if (racha) veredito(m, "perigo", "Os dois apoios seguram a ponte no lugar: ela quer crescer " + fmt(cresce, 0) + " mm, empurra os pilares e eles racham!");
      else if (presa && dt > 0) veredito(m, "alerta", "A ponte está sendo apertada pelos apoios. Mais um pouco de sol e algo racha.");
      else if (dt > 0) veredito(m, "ok", "O rolete deixou a ponte escorregar " + fmt(cresce, 0) + " mm: ninguém se machucou.");
      else veredito(m, "neutro", "Ponte fria, tudo tranquilo. Agora deixe o sol esquentar.");
      if (d === "rolete" && dt >= 40) cumprir(m, "É por isso que viadutos se apoiam em blocos de neoprene: a ponte respira com o calor.");
    });
  }

  // =====================================================================
  // 5.6 — Osso extra: tire uma coluna
  // =====================================================================
  function simRedundancia(painel) {
    var m = moldura(painel, {
      id: "5.6", larg: 600, alt: 220,
      prancha: ["XXIX", "Da laje sobre colunas e da coluna que some de repente"],
      intro: "Uma laje sobre colunas. E se uma coluna sumir de repente? Com só duas, cada uma é indispensável (estrutura <b>isostática</b>). " +
        "Com mais colunas, a carga procura outro caminho pelas vizinhas (<b>redundância</b>), desde que elas tenham força de sobra.",
      missao: "ache o MENOR número de colunas que deixa a laje de pé mesmo sem uma delas.",
      nota: "Neste modelo cada coluna aguenta 50% a mais do que a parte dela do peso, e a carga se divide por igual entre as que sobram.",
    });
    var svg = m.svg;
    var n = slider(m, { id: "sr56-colunas", rotulo: "Número de colunas", nome: "Número de colunas embaixo da laje", min: 2, max: 5, valor: 2, texto: function (v) { return v + " colunas"; } });
    var tirar = chave(m, { id: "sr56-tirar", rotulo: "Tirar uma coluna" });
    chao(svg, 200, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var N = Number(n.value), sem = tirar.ligado();
      var cap = 1.5 * 100 / N, sobra = sem ? N - 1 : N, parte = 100 / sobra;
      var cai = sem && (N === 2 || parte > cap + 1e-9), limite = sem && !cai && Math.abs(parte - cap) < 1e-9;
      gCena.innerHTML = "";
      var X0 = 80, X1 = 520, tirada = sem ? Math.floor(N / 2) : -1;
      var incl = cai ? 12 : 0;
      el("rect", { x: X0, y: 70, width: X1 - X0, height: 22, fill: "#a8a8a2", stroke: TINTA, "stroke-width": 2, transform: incl ? "rotate(" + incl + " " + X0 + " 92)" : "" }, gCena);
      for (var i = 0; i < N; i++) {
        var x = N === 1 ? 300 : X0 + 20 + i * (X1 - X0 - 40) / (N - 1);
        if (i === tirada) {
          el("rect", { x: x - 10, y: 92, width: 20, height: 108, fill: "none", stroke: TINTA, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, gCena);
          el("path", { d: "M" + (x - 14) + " 190l10-8 6 6 10-10", fill: "none", stroke: VERMELHO, "stroke-width": 2.4 }, gCena);
          continue;
        }
        var cheia = parte / cap;
        el("rect", { x: x - 10, y: 92, width: 20, height: 108, fill: cheia > 1 ? "#d9a48f" : cheia >= 0.999 ? "#e8cf8a" : "#c9c4b6", stroke: TINTA, "stroke-width": 1.8 }, gCena);
        seta(gCena, x, 30, x, 66, "#c75b12", 2 + Math.min(parte, 60) / 12);
      }
      mostrar(m, [["Cada coluna aguenta", fmt(cap, 0) + "% do peso total"], ["Cada coluna que sobrou carrega", sem && N === 2 ? "a laje perdeu metade do apoio" : fmt(parte, 0) + "% do peso total"]]);
      if (!sem) veredito(m, "neutro", "Tudo de pé. Agora tire uma coluna e veja se a laje tem caminho de sobra.");
      else if (N === 2) veredito(m, "perigo", "Desabou! Com duas colunas não há caminho de sobra: cada uma era indispensável.");
      else if (cai) veredito(m, "perigo", "As colunas que sobraram não aguentaram a carga extra e a laje caiu.");
      else if (limite) veredito(m, "alerta", "De pé, mas no limite: as colunas que sobraram estão carregando tudo o que aguentam.");
      else veredito(m, "ok", "De pé! A carga encontrou outro caminho pelas colunas vizinhas, e ainda sobra força.");
      if (sem && N === 3 && !cai) cumprir(m, "3 colunas! Com 2 não há caminho de sobra; com 3, as vizinhas seguram (no limite).");
    });
  }

  R.registrar({ "5.1": simGuindaste, "5.3": simApoios, "5.6": simRedundancia });
})();
