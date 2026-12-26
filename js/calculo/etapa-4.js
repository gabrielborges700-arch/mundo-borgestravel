/**
 * etapa-4.js — RUNAS DE CÁLCULO, ETAPA 4: DIMENSIONAMENTO
 *
 *   1.7  Quanto Aço Vai no Concreto        (Vilarejo dos Sistemas Construtivos)
 *        a armadura de uma viga de concreto armado (NBR 6118)
 *   1.8  Aço, Madeira e Tijolo no Cálculo  (Vilarejo dos Sistemas Construtivos)
 *        o pilar que flamba em três materiais (NBR 8800, NBR 7190-1 e NBR 16868-1)
 *
 * Quem põe as runas no jogo é o motor (js/calculo/motor.js), que carrega
 * antes deste arquivo. As calculadoras são feitas do mesmo jeito das outras
 * etapas (veja o cabeçalho da etapa-1.js): calcNN só liga as partes montar,
 * conta, desenhar, mostrador, passos e julgar, na ordem do roteiro escrito
 * acima dela.
 *
 * MAPA DO ARQUIVO (procure pelos títulos "// ---------- ... ----------"):
 *   1.7 — Quanto Aço Vai no Concreto   a seção com a linha neutra, o par de forças,
 *                                      a viga inteira e a régua do x/d
 *   1.8 — Aço, Madeira e Tijolo        o pilar que enverga, a seção e a curva de cada norma
 *   Os textos, as fichas e as perguntas do Grimório
 *
 * Tirar a linha deste arquivo no index.html desfaz só esta etapa.
 */
(function () {
  "use strict";
  if (typeof runasCalculo === "undefined") return;

  var F = runasCalculo.formato, n = F.n, curto = F.curto, d1 = F.d1;
  var LARANJA = "#c75b12", VERDE = "#4f8a3b", COR_BARRA = "#6f7c87";

  // ---------- 1.7 — Quanto Aço Vai no Concreto ----------
  // NBR 6118: concreto armado com 25 kN/m³; aço CA-50 (fyk = 500 MPa);
  // cobrimento de 2,5 cm (viga dentro de casa) mais o estribo de 5 mm;
  // brita 1 (19 mm): entre as barras, pelo menos 1,2 × 19 = 22,8 mm.
  var BITOLAS = { "10": 10, "125": 12.5, "16": 16, "20": 20 };   // mm (a chave não leva vírgula: vira id de botão)
  var RHO_MIN = { 20: 0.150, 25: 0.150, 30: 0.150, 35: 0.164, 40: 0.179 };   // % da seção (Tabela 17.3)
  var COBRE = 2.5, ESTRIBO = 0.5;   // cm
  var FYD = 50 / 1.15;              // kN/cm² (500 MPa ÷ 1,15)
  var XD_LIM = 0.45;                // ductilidade, para fck até 50 MPa (item 14.6.4.3)

  // x/d com 2 casas (ou 3, quando é bem pequeno)
  function fxd(xd) { return n(xd, xd < 0.01 ? 3 : 2); }

  // Roteiro: montar17 → a cada mudança: lê o vão, a carga, a seção, o fck e
  // a bitola → conta17 → desenhar17 (secao17, tensoes17, viga17 e regua17) →
  // mostrador17 e passos17 → julgar17 (o veredito e a missão).
  function calc17(painel, K) {
    var tela = montar17(painel, K);
    K.aoMudar(tela.m, function () {
      var v = { L: Number(tela.vao.value), q: Number(tela.carga.value), b: Number(tela.largura.value),
        h: Number(tela.altura.value), fck: Number(tela.fck.value), fi: BITOLAS[tela.bitola.valor()] };
      var r = conta17(v);
      desenhar17(K, tela, v, r);
      K.mostrar(tela.m, mostrador17(v, r));
      tela.conta.mostrar(passos17(v, r));
      julgar17(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar17(painel, K) {
    var m = K.moldura(painel, {
      id: "1.7", larg: 600, alt: 280,
      prancha: ["XXXIX", "Da viga de concreto, do aço que ela pede e da linha que separa o aperto do puxão"],
      intro: "Uma viga de concreto armado vence um vão com uma carga espalhada. No meio do vão, o momento é o maior: em cima, o concreto é espremido; embaixo, quem segura o puxão são as barras de aço. " +
        "Escolha o vão, a carga, a seção, o concreto e a bitola, e a calculadora faz a conta da norma: acha a linha neutra, a área de aço e quantas barras cabem.",
      missao: "com o vão de 5 m e a carga de 20 kN/m, deixe a viga com no máximo 35 cm de altura, passando em tudo.",
      nota: "A conta é a da NBR 6118 para uma viga biapoiada: o peso da viga (25 kN/m³) entra junto com a carga, tudo multiplicado por 1,4; o concreto vale fck ÷ 1,4 e o aço CA-50, 500 ÷ 1,15 MPa. " +
        "Cobrimento de 2,5 cm (viga dentro de casa), estribo de 5 mm e brita 1. Só uma camada de barras: as duas camadas, o cisalhamento e a flecha ficam para a faculdade.",
    });
    var tela = { m: m };
    var cm = function (v) { return n(v) + " cm"; };
    tela.vao = K.slider(m, { id: "rc17-vao", rotulo: "Vão da viga (L)", nome: "Vão da viga, em metros",
      min: 2, max: 8, passo: 0.5, valor: 5, texto: function (v) { return curto(v) + " m"; } });
    tela.carga = K.slider(m, { id: "rc17-q", rotulo: "Carga que chega na viga (q)", nome: "Carga que chega na viga, em quilonewtons por metro",
      min: 5, max: 50, passo: 1, valor: 20, texto: function (v) { return n(v) + " kN/m"; } });
    tela.largura = K.slider(m, { id: "rc17-b", rotulo: "Largura da viga (b)", nome: "Largura da viga, em centímetros",
      min: 12, max: 40, passo: 1, valor: 20, texto: cm });
    tela.altura = K.slider(m, { id: "rc17-h", rotulo: "Altura da viga (h)", nome: "Altura da viga, em centímetros",
      min: 25, max: 80, passo: 5, valor: 50, texto: cm });
    tela.fck = K.slider(m, { id: "rc17-fck", rotulo: "Resistência do concreto (fck)", nome: "Resistência característica do concreto, em megapascals",
      min: 20, max: 40, passo: 5, valor: 25, texto: function (v) { return n(v) + " MPa (C" + v + ")"; } });
    tela.bitola = K.escolha(m, { id: "rc17-bitola", nome: "Bitola das barras", valor: "16",
      opcoes: [["10", "10 mm"], ["125", "12,5 mm"], ["16", "16 mm"], ["20", "20 mm"]] });
    tela.conta = K.passos(m);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["1.7"] && PV.calculos["1.7"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo.js)
    return tela;
  }

  // A conta da norma: a carga total → o momento de cálculo → a altura útil →
  // a linha neutra (do equilíbrio do bloco de concreto 0,8·x com 0,85·fcd) →
  // a área de aço → as barras. "cabe" é falso quando nem com o concreto todo
  // espremido a seção segura o momento (a raiz da conta ficaria negativa).
  function conta17(v) {
    var r = {};
    r.pp = 25 * v.b * v.h / 1e4;                 // peso da viga, kN/m
    r.qt = v.q + r.pp;
    r.Md = 1.4 * r.qt * v.L * v.L / 8;           // kN·m
    var Mdc = r.Md * 100;                        // kN·cm
    r.d = v.h - COBRE - ESTRIBO - v.fi / 20;     // cm (meia barra: φ em mm ÷ 20)
    r.fcd = v.fck / 14;                          // kN/cm² (fck ÷ 1,4, de MPa para kN/cm²)
    r.razao = Mdc / (0.425 * v.b * r.d * r.d * r.fcd);
    r.cabe = r.razao <= 1;
    if (r.cabe) {
      r.x = 1.25 * r.d * (1 - Math.sqrt(1 - r.razao));
      r.xd = r.x / r.d;
      r.z = r.d - 0.4 * r.x;                     // o braço entre o concreto espremido e o aço
      r.As = Mdc / (FYD * r.z);
      r.R = r.As * FYD;                          // Rc = Rs: o par de forças, em kN
    }
    r.Asmin = RHO_MIN[v.fck] / 100 * v.b * v.h;
    r.minimo = r.cabe && r.As < r.Asmin;         // quem manda é o mínimo da norma
    r.Asu = r.cabe ? Math.max(r.As, r.Asmin) : 0;
    r.a1 = Math.PI * v.fi * v.fi / 400;          // a área de uma barra, cm²
    r.nb = r.cabe ? Math.max(2, Math.ceil(r.Asu / r.a1 - 1e-9)) : 0;
    r.Asef = r.nb * r.a1;
    r.ah = Math.max(2, v.fi / 10, 2.28);          // espaço livre entre as barras, cm
    r.nmax = Math.floor((v.b - 2 * (COBRE + ESTRIBO) + r.ah) / (v.fi / 10 + r.ah) + 1e-9);
    r.ductil = r.cabe && r.xd <= XD_LIM + 1e-9;
    r.cabeBarras = r.cabe && r.nb <= r.nmax;
    r.passa = r.ductil && r.cabeBarras;
    return r;
  }

  function desenhar17(K, tela, v, r) {
    tela.g.innerHTML = "";
    secao17(K, tela.g, v, r);
    tensoes17(K, tela.g, v, r);
    viga17(K, tela.g, v, r);
    regua17(K, tela.g, r);
  }

  // A seção do meio do vão, em escala (1 cm = 2,2 px): o concreto, o bloco
  // espremido (0,8·x, em azul), a linha neutra (LN), o estribo e as barras
  var ESC17 = 2.2, SX17 = 100, SY17 = 50;
  function secao17(K, g, v, r) {
    var TINTA = K.cores.TINTA, CIANO = K.cores.CIANO, VERMELHO = K.cores.VERMELHO;
    var w = v.b * ESC17, hp = v.h * ESC17, x0 = SX17 - w / 2, c = COBRE * ESC17;
    K.texto(g, SX17, 24, "a seção", { class: "sv-rotulo", "text-anchor": "middle" });
    K.el("rect", { x: d1(x0), y: SY17, width: d1(w), height: d1(hp), class: "sv-pedra" }, g);
    if (r.cabe) {
      K.el("rect", { x: d1(x0), y: SY17, width: d1(w), height: d1(0.8 * r.x * ESC17), fill: CIANO, opacity: 0.35 }, g);
      var yLN = d1(SY17 + r.x * ESC17);
      K.el("line", { x1: d1(x0 - 10), y1: yLN, x2: XT17 + 24, y2: yLN, stroke: TINTA, "stroke-width": 1.3, "stroke-dasharray": "6 4" }, g);
      K.texto(g, d1(x0 - 14), d1(yLN + 4), "LN", { class: "sv-texto sv-numero", "text-anchor": "end" });
    } else {
      // pequena demais: o contorno fica vermelho
      K.el("rect", { x: d1(x0), y: SY17, width: d1(w), height: d1(hp), fill: "none", stroke: VERMELHO, "stroke-width": 2.5 }, g);
    }
    // o estribo, a 2,5 cm da face (o cobrimento)
    K.el("rect", { x: d1(x0 + c), y: d1(SY17 + c), width: d1(w - 2 * c), height: d1(hp - 2 * c), rx: 2.5, fill: "none", stroke: TINTA, "stroke-width": 1.1 }, g);
    barras17(K, g, v, r, x0, w);
    K.texto(g, SX17, d1(SY17 + hp + 20), n(v.b) + " × " + n(v.h) + " cm", { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }

  // As barras na altura útil d, em escala (com raio de no mínimo 2,4 px, para
  // aparecerem). Se não cabem numa camada, ficam encavaladas e com borda vermelha.
  function barras17(K, g, v, r, x0, w) {
    if (!r.nb) return;
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO;
    var raio = d1(Math.max(2.4, v.fi / 20 * ESC17)), y = d1(SY17 + r.d * ESC17);
    var borda = (COBRE + ESTRIBO + v.fi / 20) * ESC17, xa = x0 + borda, xb = x0 + w - borda;
    for (var i = 0; i < r.nb; i++) {
      K.el("circle", { cx: d1(xa + i * (xb - xa) / (r.nb - 1)), cy: y, r: raio, fill: COR_BARRA,
        stroke: r.cabeBarras ? TINTA : VERMELHO, "stroke-width": r.cabeBarras ? 1 : 1.8 }, g);
    }
  }

  // Ao lado, o mesmo corte visto de lado: o bloco de concreto espremido
  // empurra com Rc, o aço puxa com Rs, e os dois ficam a uma distância z.
  // Rc = Rs: é esse par de forças que segura o momento (Md = Rs·z).
  var XT17 = 172;
  function tensoes17(K, g, v, r) {
    var TINTA = K.cores.TINTA, CIANO = K.cores.CIANO, VERMELHO = K.cores.VERMELHO;
    K.el("line", { x1: XT17, y1: SY17, x2: XT17, y2: d1(SY17 + v.h * ESC17), stroke: TINTA, "stroke-width": 1.4 }, g);
    if (!r.cabe) {
      K.texto(g, XT17 + 8, SY17 + 16, "a conta não fecha", { class: "sv-texto sv-numero" });
      return;
    }
    var yc = SY17 + 0.4 * r.x * ESC17, ys = SY17 + r.d * ESC17;
    K.el("rect", { x: XT17, y: SY17, width: 20, height: d1(0.8 * r.x * ESC17), fill: CIANO, opacity: 0.35 }, g);
    K.seta(g, XT17 + 58, d1(yc), XT17 + 3, d1(yc), CIANO, 2.4);
    K.seta(g, XT17 + 3, d1(ys), XT17 + 58, d1(ys), VERMELHO, 2.4);
    K.texto(g, XT17 + 64, d1(yc + 4), "Rc = " + n(r.R) + " kN", { class: "sv-texto sv-numero" });
    K.texto(g, XT17 + 64, d1(ys + 4), "Rs = " + n(r.R) + " kN", { class: "sv-texto sv-numero" });
    // a cota do braço z, entre as duas forças (o valor só aparece se couber)
    if (ys - yc > 12) K.cota(g, XT17 + 34, d1(yc), XT17 + 34, d1(ys));
    if (ys - yc > 34) K.texto(g, XT17 + 40, d1((yc + ys) / 2 + 4), "z = " + n(r.z, 1) + " cm", { class: "sv-texto sv-numero rc-halo" });
  }

  // A viga inteira, de lado: a carga (com o peso da viga), os apoios, o vão,
  // o corte no meio (de onde sai a seção) e o diagrama de momentos, desenhado
  // do lado puxado (embaixo), que é onde vão as barras
  var XA17 = 350, XB17 = 560;
  function viga17(K, g, v, r) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO, XM = (XA17 + XB17) / 2;
    K.el("line", { x1: XA17, y1: 40, x2: XB17, y2: 40, stroke: LARANJA, "stroke-width": 1.6 }, g);
    for (var i = 0; i <= 8; i++) {
      var xx = XA17 + i * (XB17 - XA17) / 8;
      K.seta(g, xx, 40, xx, 58, LARANJA, 1.6);
    }
    K.texto(g, XM, 30, "q + peso = " + curto(r.qt) + " kN/m", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    K.el("rect", { x: XA17 - 6, y: 60, width: XB17 - XA17 + 12, height: 16, class: "sv-pedra" }, g);
    K.el("line", { x1: XA17 - 2, y1: 71.5, x2: XB17 + 2, y2: 71.5, stroke: VERMELHO, "stroke-width": 2 }, g);
    K.el("line", { x1: XM, y1: 52, x2: XM, y2: 84, stroke: TINTA, "stroke-width": 1.2, "stroke-dasharray": "3 3" }, g);
    K.texto(g, XM, 97, "a seção", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    K.apoio(g, XA17, 76);
    K.apoio(g, XB17, 76, true);
    K.cota(g, XA17, 112, XB17, 112);
    K.texto(g, XM, 126, "L = " + curto(v.L) + " m", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    // a parábola dos momentos: o maior fica no meio do vão
    var Y0 = 142, fundo = 6 + 24 * (1 - Math.exp(-r.Md / 150)), pts = [];
    for (var j = 0; j <= 24; j++) {
      var t = j / 24;
      pts.push(d1(XA17 + t * (XB17 - XA17)) + " " + d1(Y0 + 4 * t * (1 - t) * fundo));
    }
    K.el("line", { x1: XA17, y1: Y0, x2: XB17, y2: Y0, stroke: TINTA, "stroke-width": 1.2 }, g);
    K.el("path", { d: "M" + pts.join("L") + "Z", fill: "rgba(199, 91, 18, 0.18)", stroke: LARANJA, "stroke-width": 1.8, "stroke-linejoin": "round" }, g);
    K.texto(g, XM, d1(Y0 + fundo + 15), "Md = " + n(r.Md, 1) + " kN·m", { class: "sv-valor rc-halo", "text-anchor": "middle" });
  }

  // A régua do x/d: até 0,45 a viga é dúctil (o aço escoa antes, e ela avisa
  // envergando e trincando); passou disso, o concreto rompe primeiro, sem aviso
  var RX0 = 350, RX1 = 560, RY = 226, XD_FIM = 1.25;
  function regua17(K, g, r) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO;
    var px = function (xd) { return RX0 + Math.min(xd, XD_FIM) / XD_FIM * (RX1 - RX0); };
    var xl = d1(px(XD_LIM));
    K.el("rect", { x: RX0, y: RY, width: d1(xl - RX0), height: 14, fill: VERDE, opacity: 0.4 }, g);
    K.el("rect", { x: xl, y: RY, width: d1(RX1 - xl), height: 14, fill: VERMELHO, opacity: 0.28 }, g);
    K.el("rect", { x: RX0, y: RY, width: RX1 - RX0, height: 14, fill: "none", stroke: TINTA, "stroke-width": 1.2 }, g);
    K.texto(g, d1((RX0 + xl) / 2), RY + 11, "dúctil", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    K.texto(g, d1((xl + RX1) / 2), RY + 11, "frágil", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    K.el("line", { x1: xl, y1: RY - 3, x2: xl, y2: RY + 18, stroke: TINTA, "stroke-width": 1.4 }, g);
    K.texto(g, xl, RY + 29, "0,45", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    K.texto(g, RX0 - 8, RY + 11, "x/d", { class: "sv-texto sv-numero", "text-anchor": "end" });
    if (!r.cabe) return;
    var xm = d1(px(r.xd));
    K.el("path", { d: "M" + xm + " " + (RY - 1) + "l-6 -10h12z", fill: LARANJA, stroke: TINTA, "stroke-width": 1.2 }, g);
    var ancora = xm > RX1 - 30 ? "end" : xm < RX0 + 30 ? "start" : "middle";
    K.texto(g, xm, RY - 15, "x/d = " + fxd(r.xd), { class: "sv-valor rc-halo", "text-anchor": ancora });
  }

  function mostrador17(v, r) {
    if (!r.cabe) return [
      ["Momento de cálculo", "Md = " + n(r.Md, 1) + " kN·m"],
      ["Linha neutra", "não existe: a seção é pequena demais"],
      ["Aço", "sem conta: aumente a seção ou o fck"],
    ];
    return [
      ["Momento de cálculo", "Md = " + n(r.Md, 1) + " kN·m"],
      ["Linha neutra", "x = " + n(r.x, 1) + " cm (x/d = " + fxd(r.xd) + ")"],
      ["Aço", r.nb + " barras de " + curto(v.fi) + " mm = " + n(r.Asef, 2) + " cm² (pede " + n(r.Asu, 2) + ")"],
    ];
  }

  // A carga, o momento, a altura útil e as resistências; depois a linha
  // neutra, a ductilidade, o aço, o mínimo da norma e as barras
  function passos17(v, r) {
    var it = [
      { t: "A carga total: a que chega na viga mais o peso dela (o concreto armado pesa 25 kN/m³).",
        c: "peso = 25 × " + curto(v.b / 100) + " m × " + curto(v.h / 100) + " m = " + curto(r.pp) + " kN/m → q = " + n(v.q) + " + " + curto(r.pp) + " = <b>" + curto(r.qt) + " kN/m</b>" },
      { t: "O momento no meio do vão, inflado pelo coeficiente 1,4 (o momento de cálculo):",
        c: "Md = 1,4 × q·L² ÷ 8 = 1,4 × " + curto(r.qt) + " × " + curto(v.L) + "² ÷ 8 = <b>" + n(r.Md, 1) + " kN·m</b>" },
      { t: "A altura útil d vai do topo até o centro das barras: tira-se o cobrimento, o estribo e meia barra.",
        c: "d = " + n(v.h) + " − 2,5 − 0,5 − " + curto(v.fi / 20) + " = <b>" + curto(r.d) + " cm</b>" },
      { t: "As resistências de cálculo: o concreto dividido por 1,4 e o aço CA-50 por 1,15.",
        c: "fcd = " + n(v.fck) + " ÷ 1,4 = " + n(v.fck / 1.4, 1) + " MPa · fyd = 500 ÷ 1,15 = 435 MPa" },
    ];
    if (!r.cabe) {
      it.push({ t: "A linha neutra sai do equilíbrio do bloco de concreto espremido. Aqui, o número dentro da raiz fica negativo: nem com a seção toda espremida o concreto segura esse momento.",
        c: "Md ÷ (0,425·b·d²·fcd) = " + n(r.razao, 2) + " > 1 → <b>não há linha neutra possível</b>" });
      return it;
    }
    it.push(
      { t: "A linha neutra x: o bloco de concreto espremido (0,8·x de altura, com 0,85·fcd) tem de equilibrar o momento.",
        c: "x = 1,25·d·[1 − √(1 − Md ÷ (0,425·b·d²·fcd))] = 1,25 × " + curto(r.d) + " × [1 − √(1 − " + n(r.razao, 3) + ")] = <b>" + n(r.x, 2) + " cm</b>" },
      { t: "A ductilidade: com x/d até 0,45, se um dia faltar força, o aço escoa antes e a viga avisa.",
        c: "x/d = " + n(r.x, 2) + " ÷ " + curto(r.d) + " = <b>" + fxd(r.xd) + "</b> " + (r.ductil ? "≤ 0,45 ✔" : "> 0,45 ✘") },
      { t: "A área de aço: o aço puxa com fyd, a um braço z = d − 0,4·x do centro do bloco espremido (Md em kN·cm, fyd em kN/cm²).",
        c: "As = Md ÷ (fyd·z) = " + n(r.Md * 100) + " ÷ (43,5 × " + n(r.z, 1) + ") = <b>" + n(r.As, 2) + " cm²</b>" },
      { t: "A norma pede um mínimo de aço, para a viga não romper de repente quando o concreto trincar.",
        c: "As,mín = " + n(RHO_MIN[v.fck], 3) + "% × " + n(v.b) + " × " + n(v.h) + " = " + n(r.Asmin, 2) + " cm² → vale <b>" + n(r.Asu, 2) + " cm²</b>" + (r.minimo ? " (mandou o mínimo)" : "") },
      { t: "As barras: quantas da bitola escolhida dão essa área, e quantas cabem lado a lado (2,28 cm entre elas).",
        c: n(r.Asu, 2) + " ÷ " + n(r.a1, 2) + " (uma barra) → <b>" + r.nb + " barras de " + curto(v.fi) + " mm = " + n(r.Asef, 2) + " cm²</b> · cabem " + r.nmax + " numa camada" }
    );
    return it;
  }

  // O veredito (pequena demais, frágil, não cabe ou passou) e a missão: a viga baixa
  function julgar17(K, tela, v, r) {
    var m = tela.m;
    if (!r.cabe) K.veredito(m, "perigo", "Pequena demais: nem com o concreto todo espremido a seção segura " + n(r.Md, 1) + " kN·m. Aumente a altura h (o que mais ajuda), a largura b ou o fck.");
    else if (!r.ductil) K.veredito(m, "perigo", "Frágil: x/d = " + fxd(r.xd) + " passa de 0,45. Com tanto concreto espremido, a viga romperia de repente, sem avisar. Aço a mais não resolve: aumente h, b ou o fck.");
    else if (!r.cabeBarras) K.veredito(m, "alerta", "O aço não cabe: são " + r.nb + " barras de " + curto(v.fi) + " mm, e na largura de " + n(v.b) + " cm só cabem " + r.nmax + " numa camada. Escolha uma bitola maior ou alargue a viga.");
    else K.veredito(m, "ok", "Passou: " + r.nb + " barras de " + curto(v.fi) + " mm (" + n(r.Asef, 2) + " cm²) numa camada, com x/d = " + fxd(r.xd) + ". Se um dia a carga passar da conta, o aço escoa primeiro e a viga avisa: enverga e trinca antes de romper.");

    if (r.passa && v.L === 5 && v.q === 20 && v.h <= 35) {
      K.cumprir(m, "Viga baixa e segura! Com " + n(v.h) + " cm de altura, ela pediu " + r.nb + " barras de " + curto(v.fi) + " mm. Repare: uma viga mais baixa tem o braço z mais curto, então o concreto e o aço precisam de mais força para segurar o mesmo momento.");
    }
  }

  // ---------- 1.8 — Aço, Madeira e Tijolo no Cálculo ----------
  // Um pilar preso em cima e embaixo (o comprimento de flambagem é a altura),
  // com a carga de cálculo Nd = 1,4·Nk.
  //   aço:       tubo quadrado, parede de 6,3 mm, fy = 250 MPa, E = 200 GPa (NBR 8800)
  //   madeira:   peça maciça quadrada, classe D30, kmod = 0,70, γw = 1,4 (NBR 7190-1)
  //   alvenaria: parede de blocos de concreto, trecho de 1 m, sem armadura,
  //              fk = 0,7·fpk e γm = 2,0 (NBR 16868-1)
  var T_TUBO = 0.63, FY = 25, E_ACO = 20000, GAMA_A1 = 1.10;          // cm, kN/cm², kN/cm²
  var FC0K = 3.0, E005 = 840, KMOD = 0.70, GAMA_W = 1.4, BETA_C = 0.2; // kN/cm² (30 e 8.400 MPa)
  var FC0D = KMOD * FC0K / GAMA_W;                                    // 1,5 kN/cm² = 15 MPa
  var GAMA_M = 2.0;
  var MATERIAL18 = {
    aco: { fator: "χ", esbeltez: "λ", limite: 200, norma: "NBR 8800", peca: "o tubo", classe: "sv-aco",
      saida: "aumente o tubo ou trave o pilar no meio da altura (o comprimento de flambagem cai pela metade)." },
    madeira: { fator: "kc", esbeltez: "λ", limite: 140, norma: "NBR 7190", peca: "o pilar de madeira", classe: "sv-madeira",
      saida: "aumente a peça ou trave o pilar no meio da altura (o comprimento de flambagem cai pela metade)." },
    alvenaria: { fator: "R", esbeltez: "h/t", limite: 24, norma: "NBR 16868", peca: "1 m de parede", classe: "sv-pedra",
      saida: "use o bloco de 19 cm, uma parede mais baixa ou uma parede armada (aí a norma deixa chegar a 30)." },
  };
  // Para a missão: o controle que dá o tamanho da peça, o passo e o mínimo do slider
  var TAMANHO18 = { aco: ["B", 1, 6], madeira: ["b", 1, 6], alvenaria: ["fpk", 0.5, 2] };

  // Roteiro: montar18 → a cada mudança: lê o material e mostra só os controles
  // dele → conta18 → missao18 (guarda a peça mais econômica achada) →
  // desenhar18 (pilar18, secao18 e grafico18) → mostrador18 e passos18 →
  // julgar18 (o veredito e a missão cumprida).
  function calc18(painel, K) {
    var tela = montar18(painel, K);
    K.aoMudar(tela.m, function () {
      var mat = tela.mat.valor();
      verControles18(tela, mat);
      var v = { mat: mat, h: Number(tela.altura.value), N: Number(tela.carga.value), B: Number(tela.tubo.value),
        b: Number(tela.lado.value), t: Number(tela.esp.valor()), fpk: Number(tela.fpk.value) };
      var r = conta18(v);
      missao18(tela, v, r);
      desenhar18(K, tela, v, r);
      K.mostrar(tela.m, mostrador18(tela, v, r));
      tela.conta.mostrar(passos18(v, r));
      julgar18(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar18(painel, K) {
    var m = K.moldura(painel, {
      id: "1.8", larg: 600, alt: 280,
      prancha: ["XL", "Do pilar que enverga, dos três materiais e da curva de cada norma"],
      intro: "Um pilar preso em cima e embaixo leva uma carga. Se for curto, ele esmaga; se for comprido e fino, enverga de lado antes disso: é a flambagem. " +
        "Escolha o material, a altura e a carga, e a calculadora segue a norma de cada um: o tubo de aço, o pilar de madeira ou a parede de blocos. O gráfico mostra quanto da força sobra conforme a altura cresce.",
      missao: "com 3 m de altura e Nk = 150 kN, ache a peça mais econômica que passa em cada material: o menor tubo, o pilar de madeira mais fino e o bloco mais fraco.",
      nota: "O pilar é biapoiado (o comprimento de flambagem é a altura) e a carga entra multiplicada por 1,4. Aço: tubo quadrado de parede 6,3 mm, contado com cantos vivos, fy = 250 MPa e E = 200 GPa. " +
        "Madeira: classe D30, carga de longa duração e lugar seco (kmod = 0,70). Alvenaria: blocos de concreto, trecho de 1 m de parede sem armadura, fk = 0,7 × fpk e γm = 2,0.",
    });
    var tela = { m: m, achados: {} };
    var cm = function (v) { return n(v) + " cm"; };
    tela.mat = K.escolha(m, { id: "rc18-mat", nome: "Material", valor: "aco",
      opcoes: [["aco", "Aço"], ["madeira", "Madeira"], ["alvenaria", "Alvenaria"]] });
    tela.altura = K.slider(m, { id: "rc18-h", rotulo: "Altura do pilar (h)", nome: "Altura do pilar, em metros",
      min: 2, max: 6, passo: 0.25, valor: 3, texto: function (v) { return curto(v) + " m"; } });
    tela.carga = K.slider(m, { id: "rc18-n", rotulo: "Carga no pilar (Nk)", nome: "Carga no pilar, em quilonewtons",
      min: 0, max: 600, passo: 10, valor: 150, texto: function (v) { return n(v) + " kN"; } });
    tela.tubo = K.slider(m, { id: "rc18-tubo", rotulo: "Lado do tubo de aço (B)", nome: "Lado do tubo de aço, em centímetros",
      min: 6, max: 25, passo: 1, valor: 10, texto: cm });
    tela.lado = K.slider(m, { id: "rc18-lado", rotulo: "Lado do pilar de madeira (b)", nome: "Lado do pilar de madeira, em centímetros",
      min: 6, max: 30, passo: 1, valor: 15, texto: cm });
    tela.esp = K.escolha(m, { id: "rc18-esp", nome: "Espessura do bloco", valor: "14",
      opcoes: [["14", "14 cm"], ["19", "19 cm"]] });
    tela.grupoEsp = m.controles.lastElementChild;   // o grupo de botões que a escolha acabou de pôr
    tela.fpk = K.slider(m, { id: "rc18-fpk", rotulo: "Resistência do prisma de blocos (fpk)", nome: "Resistência do prisma de blocos, em megapascals",
      min: 2, max: 12, passo: 0.5, valor: 4, texto: function (v) { return curto(v) + " MPa"; } });
    tela.conta = K.passos(m);
    tela.hach = K.hachura(m.svg);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["1.8"] && PV.calculos["1.8"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo-2.js)
    return tela;
  }

  // Mostra só os controles do material escolhido (a altura e a carga ficam sempre)
  function verControles18(tela, mat) {
    ver18(tela.tubo, mat === "aco");
    ver18(tela.lado, mat === "madeira");
    tela.grupoEsp.hidden = mat !== "alvenaria";
    ver18(tela.fpk, mat === "alvenaria");
  }
  function ver18(inp, sim) { var caixa = inp.closest(".sr-slider"); if (caixa) caixa.hidden = !sim; }

  // O tubo de aço: área e inércia (cantos vivos), a força de Euler e a curva
  // da norma (χ), que já desconta os defeitos de todo pilar de verdade
  function contaAco18(B, h) {
    var L = h * 100, Bi = B - 2 * T_TUBO;
    var r = { A: 4 * T_TUBO * (B - T_TUBO), I: (Math.pow(B, 4) - Math.pow(Bi, 4)) / 12, lim: 200 };
    r.raio = Math.sqrt(r.I / r.A);
    r.lam = L / r.raio;
    r.Ne = Math.PI * Math.PI * E_ACO * r.I / (L * L);
    r.l0 = Math.sqrt(r.A * FY / r.Ne);
    r.fator = r.l0 <= 1.5 ? Math.pow(0.658, r.l0 * r.l0) : 0.877 / (r.l0 * r.l0);
    r.euler = Math.min(1, 1 / (r.l0 * r.l0));
    r.NRd = r.fator * r.A * FY / GAMA_A1;
    r.Nt = r.A * FY / GAMA_A1;   // puxando, a mesma peça não flamba
    return r;
  }
  // O pilar de madeira: a esbeltez relativa e o kc (βc = 0,2 da madeira serrada)
  function contaMadeira18(b, h) {
    var L = h * 100, r = { A: b * b, raio: b / Math.sqrt(12), lim: 140 };
    r.lam = L / r.raio;
    r.lr = r.lam / Math.PI * Math.sqrt(FC0K / E005);
    r.k = 0.5 * (1 + BETA_C * (r.lr - 0.3) + r.lr * r.lr);
    r.fator = r.lr <= 0.3 ? 1 : 1 / (r.k + Math.sqrt(r.k * r.k - r.lr * r.lr));
    r.euler = Math.min(1, 1 / (r.lr * r.lr));
    r.NRd = r.fator * r.A * FC0D;
    return r;
  }
  // A parede de blocos (um trecho de 1 m): a esbeltez é h ÷ t, e o redutor é R
  function contaAlvenaria18(t, fpk, h) {
    var r = { lam: h * 100 / t, lim: 24, A: t * 100 };
    r.fator = 1 - Math.pow(r.lam / 40, 3);
    r.fk = 0.7 * fpk;
    r.fd = r.fk / GAMA_M;                  // MPa
    r.NRd = r.fd / 10 * r.A * r.fator;     // kN (fd em kN/cm²)
    return r;
  }

  // A conta do material escolhido, com o que vale para os três: a carga de
  // cálculo, a esbeltez proibida e o "passou"
  function conta18(v) {
    var r = v.mat === "aco" ? contaAco18(v.B, v.h) : v.mat === "madeira" ? contaMadeira18(v.b, v.h) : contaAlvenaria18(v.t, v.fpk, v.h);
    r.Nd = 1.4 * v.N;
    r.proibido = r.lam > r.lim + 1e-9;
    r.passa = !r.proibido && r.NRd >= r.Nd - 1e-9;
    return r;
  }

  // Missão: com 3 m e 150 kN, a peça passa e a de um tamanho abaixo já não
  // passa? Então é a mais econômica daquele material, e fica guardada.
  function missao18(tela, v, r) {
    if (v.h !== 3 || v.N !== 150 || !r.passa) return;
    var p = TAMANHO18[v.mat], abaixo = Object.assign({}, v);
    abaixo[p[0]] = v[p[0]] - p[1];
    if (abaixo[p[0]] < p[2] - 1e-9 || !conta18(abaixo).passa) tela.achados[v.mat] = nomePeca18(v);
  }
  function nomePeca18(v) {
    if (v.mat === "aco") return "tubo de " + n(v.B) + " cm";
    if (v.mat === "madeira") return "madeira de " + n(v.b) + " × " + n(v.b) + " cm";
    return "bloco de " + curto(v.fpk) + " MPa (parede de " + v.t + " cm)";
  }
  function achouTudo18(tela) { var a = tela.achados; return !!(a.aco && a.madeira && a.alvenaria); }

  function desenhar18(K, tela, v, r) {
    tela.g.innerHTML = "";
    pilar18(K, tela.g, v, r);
    secao18(K, tela.g, v);
    grafico18(K, tela, v, r);
  }

  // O pilar de lado, com rótulas em cima e embaixo. A altura está em escala
  // (30 px por metro); a largura, exagerada para aparecer. Quanto menos força
  // sobra (fator menor), mais ele enverga no desenho.
  var XC18 = 70, YC18 = 250, PXM18 = 30;
  function pilar18(K, g, v, r) {
    var TINTA = K.cores.TINTA, CIANO = K.cores.CIANO, M = MATERIAL18[v.mat];
    K.el("rect", { x: 14, y: YC18, width: 136, height: 40, class: "sv-chao" }, g);
    K.el("line", { x1: 14, y1: YC18, x2: 150, y2: YC18, class: "sv-linha-chao" }, g);
    var yb = YC18 - 18, yt = yb - v.h * PXM18;
    var dim = v.mat === "aco" ? v.B : v.mat === "madeira" ? v.b : v.t;
    var meia = (8 + dim * 0.6) / 2;
    // enverga pela esbeltez e pela parte da força que a carga já gasta; passou da conta, dobra de vez
    var uso = r.NRd > 0 ? r.Nd / r.NRd : 2, dobra = v.N > 0 && (uso > 1 || r.proibido);
    var curva = Math.min(30, (r.proibido ? 14 : 16 * (1 - Math.max(0, r.fator))) * (0.35 + 0.9 * Math.min(1, uso)) + (dobra ? 12 : 0));
    var desvio = function (y) { return -curva * Math.sin(Math.PI * (y - yt) / (yb - yt)); };
    // o eixo reto (tracejado) e o pilar envergado, de cima para baixo e de volta
    K.el("line", { x1: XC18, y1: d1(yt), x2: XC18, y2: yb, class: "sv-tracejado" }, g);
    var pts = [], k, y;
    for (k = 0; k <= 16; k++) { y = yt + k * (yb - yt) / 16; pts.push(d1(XC18 - meia + desvio(y)) + " " + d1(y)); }
    for (k = 16; k >= 0; k--) { y = yt + k * (yb - yt) / 16; pts.push(d1(XC18 + meia + desvio(y)) + " " + d1(y)); }
    K.el("path", { d: "M" + pts.join("L") + "Z", class: M.classe, style: v.mat === "alvenaria" ? corBloco18(v.fpk) : "" }, g);
    if (v.N > 0) K.el("path", { d: "M" + pts.join("L") + "Z", fill: dobra ? K.cores.VERMELHO : LARANJA, opacity: d1(0.55 * Math.min(1, uso) * 10) / 10 }, g);
    // na parede, as fiadas de blocos (uma a cada 20 cm)
    if (v.mat === "alvenaria") {
      for (y = yb - 0.2 * PXM18; y > yt + 1; y -= 0.2 * PXM18) {
        K.el("line", { x1: d1(XC18 - meia + desvio(y)), y1: d1(y), x2: d1(XC18 + meia + desvio(y)), y2: d1(y), stroke: TINTA, "stroke-width": 0.8, opacity: 0.6 }, g);
      }
    }
    K.el("circle", { cx: XC18, cy: d1(yt), r: 4, class: "sv-apoio-claro" }, g);
    K.apoio(g, XC18, yb);
    if (v.N > 0) {
      // a carga, desenhada como um bloco que cresce com Nk
      var lado = 12 + 30 * Math.sqrt(v.N / 600), larg = lado * 1.5;
      K.el("rect", { x: d1(XC18 - larg / 2), y: d1(yt - 4 - lado), width: d1(larg), height: d1(lado), rx: 2, class: "sv-pedra" }, g);
      K.seta(g, XC18, d1(yt - 4 - lado * 0.8), XC18, d1(yt - 6), CIANO, 2.6);
      K.texto(g, d1(XC18 + larg / 2 + 5), d1(yt - lado / 2), "Nd = " + n(r.Nd) + " kN", { class: "sv-valor rc-halo" });
    }
    K.cota(g, XC18 + 38, d1(yt), XC18 + 38, yb);
    K.texto(g, XC18 + 44, d1((yt + yb) / 2 + 4), curto(v.h) + " m", { class: "sv-texto sv-numero" });
  }

  // A seção em escala: o tubo (1 cm = 2,6 px, parede de 6,3 mm), o quadrado
  // de madeira (idem) ou o bloco visto de cima (1 cm = 2 px), com os dois furos
  var SX18 = 240, SY18 = 148;
  function secao18(K, g, v) {
    K.texto(g, SX18, 66, "a seção", { class: "sv-rotulo", "text-anchor": "middle" });
    var legenda;
    if (v.mat === "aco") {
      var B = v.B * 2.6, ti = T_TUBO * 2.6, x0 = SX18 - B / 2, y0 = SY18 - B / 2;
      K.el("path", { d: retangulo(x0, y0, B, B) + retangulo(x0 + ti, y0 + ti, B - 2 * ti, B - 2 * ti), "fill-rule": "evenodd", class: "sv-aco" }, g);
      legenda = ["tubo " + n(v.B) + " × " + n(v.B) + " cm", "parede de 6,3 mm"];
    } else if (v.mat === "madeira") {
      var w = v.b * 2.6;
      K.el("rect", { x: d1(SX18 - w / 2), y: d1(SY18 - w / 2), width: d1(w), height: d1(w), class: "sv-madeira" }, g);
      legenda = [n(v.b) + " × " + n(v.b) + " cm", "madeira D30"];
    } else {
      // bloco de 39 cm × t, com paredes de 2,5 cm e dois furos
      var L = 39 * 2, T = v.t * 2, xb = SX18 - L / 2, yb = SY18 - T / 2, p = 5, furo = (L - 3 * p) / 2;
      K.el("path", { d: retangulo(xb, yb, L, T) + retangulo(xb + p, yb + p, furo, T - 2 * p) + retangulo(xb + 2 * p + furo, yb + p, furo, T - 2 * p),
        "fill-rule": "evenodd", class: "sv-pedra", style: corBloco18(v.fpk) }, g);
      legenda = ["bloco " + v.t + " × 39 cm", v.fpk >= 8 ? "denso e forte" : v.fpk <= 3 ? "poroso e fraco" : "visto de cima"];
    }
    K.texto(g, SX18, 212, legenda[0], { class: "sv-texto sv-numero", "text-anchor": "middle" });
    K.texto(g, SX18, 228, legenda[1], { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }
  // bloco mais resistente é mais denso, com menos poros: aqui ele aparece mais escuro
  function corBloco18(fpk) { var k = Math.max(0, Math.min(1, (fpk - 2) / 10)), q = function (a, b) { return Math.round(a + (b - a) * k); }; return "fill:rgb(" + q(226, 104) + "," + q(214, 106) + "," + q(190, 110) + ")"; }
  function retangulo(x, y, w, h) { return "M" + d1(x) + " " + d1(y) + "h" + d1(w) + "v" + d1(h) + "h" + d1(-w) + "Z"; }

  // O gráfico: o fator da norma conforme a altura (de 2 a 6 m), para esta
  // seção. Euler (o pilar perfeito) vai tracejado; a zona em que a esbeltez
  // passa do limite, hachurada; e o ponto da altura escolhida, em laranja.
  var GX0 = 330, GX1 = 570, GY0 = 212, GY1 = 64;
  function gx18(h) { return GX0 + (h - 2) / 4 * (GX1 - GX0); }
  function gy18(f) { return GY0 - Math.max(0, Math.min(1, f)) * (GY0 - GY1); }
  function grafico18(K, tela, v, r) {
    var g = tela.g, M = MATERIAL18[v.mat];
    var hLim = v.h * r.lim / r.lam;   // a altura em que a esbeltez chega ao limite
    K.texto(g, 450, 30, "o fator " + M.fator + " conforme a altura", { class: "sv-texto", "text-anchor": "middle" });
    eixos18(K, g, v.mat !== "alvenaria");
    if (hLim < 6) {
      var xL = d1(Math.max(GX0, gx18(hLim)));
      K.el("rect", { x: xL, y: GY1, width: d1(GX1 - xL), height: GY0 - GY1, fill: tela.hach }, g);
      if (GX1 - xL >= 56) K.texto(g, d1((xL + GX1) / 2), GY1 + 14, "proibido", { class: "sv-texto sv-numero rc-halo", "text-anchor": "middle" });
    }
    curvas18(K, g, v, hLim);
    ponto18(K, g, v, r, M);
  }

  // Os eixos (a altura embaixo, o fator à esquerda) e a legenda das curvas
  function eixos18(K, g, comEuler) {
    var TINTA = K.cores.TINTA;
    K.el("line", { x1: GX0, y1: GY0, x2: GX1, y2: GY0, stroke: TINTA, "stroke-width": 1.4 }, g);
    K.el("line", { x1: GX0, y1: GY0, x2: GX0, y2: GY1 - 6, stroke: TINTA, "stroke-width": 1.4 }, g);
    [2, 3, 4, 5, 6].forEach(function (h) {
      K.el("line", { x1: gx18(h), y1: GY0, x2: gx18(h), y2: GY0 + 4, stroke: TINTA, "stroke-width": 1.2 }, g);
      K.texto(g, gx18(h), GY0 + 16, h === 6 ? "6 m" : String(h), { class: "sv-texto sv-numero", "text-anchor": "middle" });
    });
    [[0, "0"], [0.5, "0,5"], [1, "1"]].forEach(function (f) {
      if (f[0] > 0) K.el("line", { x1: GX0, y1: gy18(f[0]), x2: GX1, y2: gy18(f[0]), class: "sv-tracejado" }, g);
      K.texto(g, GX0 - 6, gy18(f[0]) + 4, f[1], { class: "sv-texto sv-numero", "text-anchor": "end" });
    });
    K.el("line", { x1: 340, y1: 46, x2: 360, y2: 46, stroke: TINTA, "stroke-width": 2.2 }, g);
    K.texto(g, 365, 50, "a norma", { class: "sv-texto sv-numero" });
    if (comEuler) {
      K.el("line", { x1: 420, y1: 46, x2: 440, y2: 46, stroke: TINTA, "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0.7 }, g);
      K.texto(g, 445, 50, "Euler: pilar perfeito", { class: "sv-texto sv-numero" });
    }
  }

  // As curvas, calculadas de 2 a 6 m com a mesma seção: a da norma (cheia
  // até o limite de esbeltez, apagada depois dele) e a de Euler (tracejada)
  function curvas18(K, g, v, hLim) {
    var TINTA = K.cores.TINTA;
    var caminho = function (h0, h1, campo) {
      var pts = [];
      for (var i = 0; i <= 40; i++) {
        var h = h0 + (h1 - h0) * i / 40, c = conta18(Object.assign({}, v, { h: h }));
        pts.push(d1(gx18(h)) + " " + d1(gy18(c[campo])));
      }
      return "M" + pts.join("L");
    };
    if (v.mat !== "alvenaria") K.el("path", { d: caminho(2, 6, "euler"), fill: "none", stroke: TINTA, "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0.7 }, g);
    var fim = Math.min(6, hLim);
    if (fim > 2) K.el("path", { d: caminho(2, fim, "fator"), fill: "none", stroke: TINTA, "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
    if (fim < 6) K.el("path", { d: caminho(Math.max(2, fim), 6, "fator"), fill: "none", stroke: TINTA, "stroke-width": 2, opacity: 0.3 }, g);
  }

  // O ponto da altura escolhida, com as linhas até os eixos e o valor do fator
  // (no proibido, o ponto fica vermelho e sem valor: lá a norma nem faz a conta)
  function ponto18(K, g, v, r, M) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO;
    var x = d1(gx18(v.h)), y = d1(gy18(r.fator));
    K.el("line", { x1: x, y1: y, x2: x, y2: GY0, class: "sv-tracejado sv-tracejado-forte" }, g);
    K.el("line", { x1: GX0, y1: y, x2: x, y2: y, class: "sv-tracejado sv-tracejado-forte" }, g);
    K.el("circle", { cx: x, cy: y, r: 5.5, fill: r.proibido ? VERMELHO : LARANJA, stroke: TINTA, "stroke-width": 1.4 }, g);
    if (r.proibido) return;
    var direita = x > GX1 - 70, ty = y < GY1 + 24 ? y + 22 : y - 10;
    K.texto(g, direita ? x - 9 : x + 9, ty, M.fator + " = " + n(r.fator, 2), { class: "sv-valor rc-halo", "text-anchor": direita ? "end" : "start" });
  }

  function mostrador18(tela, v, r) {
    var M = MATERIAL18[v.mat];
    var linhas = [
      ["Esbeltez", M.esbeltez + " = " + n(r.lam, 1) + " (máximo " + M.limite + ")"],
      ["Redução pela esbeltez", r.proibido ? "não se calcula: esbelto demais" : M.fator + " = " + n(r.fator, 2) + " (sobra " + Math.round(r.fator * 100) + "% da força)"],
      [M.peca.charAt(0).toUpperCase() + M.peca.slice(1) + " aguenta", r.proibido ? "a norma não deixa usar" : "NRd = " + n(r.NRd) + " kN (a carga pede Nd = " + n(r.Nd) + " kN)"],
    ];
    if (v.mat === "aco") linhas.push("Puxando, o mesmo tubo aguentaria " + n(r.Nt) + " kN: a peça puxada não flamba.");
    if (v.h === 3 && v.N === 150 && !achouTudo18(tela)) {
      var a = tela.achados, marca = function (k) { return a[k] ? "✔ " + a[k] : "falta"; };
      linhas.push("Missão (3 m e 150 kN): aço " + marca("aco") + " · madeira " + marca("madeira") + " · alvenaria " + marca("alvenaria") + ".");
    }
    return linhas;
  }

  function passos18(v, r) {
    if (v.mat === "aco") return passosAco18(v, r);
    if (v.mat === "madeira") return passosMadeira18(v, r);
    return passosAlvenaria18(v, r);
  }

  // O último passo dos três: o que a peça aguenta contra a carga de cálculo
  function confere18(v, r) { return (r.passa ? " ≥ " : " < ") + "Nd = 1,4 × " + n(v.N) + " = " + n(r.Nd) + " kN"; }

  // Aço: a seção, Euler, a esbeltez, o λ0, a curva χ e o Nc,Rd
  function passosAco18(v, r) {
    var L = v.h * 100, ok = !r.proibido;
    return [
      { t: "A seção do tubo, contada com cantos vivos (B = " + n(v.B) + " cm e parede t = 0,63 cm):",
        c: "A = 4·t·(B − t) = " + n(r.A, 1) + " cm² · I = [B⁴ − (B − 2t)⁴] ÷ 12 = " + n(r.I) + " cm⁴" },
      { t: "A força de Euler (1744): a carga em que um pilar perfeito, bem reto, enverga (E = 200 GPa = 20.000 kN/cm²).",
        c: "Ne = π²·E·I ÷ L² = π² × 20.000 × " + n(r.I) + " ÷ " + n(L) + "² = <b>" + n(r.Ne) + " kN</b>" },
      { t: "A esbeltez: o comprimento dividido pelo raio de giração, r = √(I ÷ A). A norma não aceita mais de 200.",
        c: "r = " + n(r.raio, 2) + " cm → λ = " + n(L) + " ÷ " + n(r.raio, 2) + " = <b>" + n(r.lam, 1) + "</b>" + (ok ? " ≤ 200 ✔" : " > 200 ✘") },
      ok && { t: "O índice de esbeltez reduzido compara o esmagamento (A·fy, com fy = 250 MPa = 25 kN/cm²) com Euler:",
        c: "λ0 = √(A·fy ÷ Ne) = √(" + n(r.A, 1) + " × 25 ÷ " + n(r.Ne) + ") = <b>" + n(r.l0, 2) + "</b>" },
      ok && { t: "A curva da NBR 8800, que já desconta os defeitos de todo pilar de verdade (um pouco torto, com tensões que sobram da fabricação):",
        c: (r.l0 <= 1.5 ? "χ = 0,658^(λ0²) = 0,658^" + n(r.l0 * r.l0, 3) : "como λ0 > 1,5: χ = 0,877 ÷ λ0² = 0,877 ÷ " + n(r.l0 * r.l0, 3)) + " = <b>" + n(r.fator, 3) + "</b>" },
      ok && { t: "O que o tubo aguenta, com o coeficiente do aço (1,10), contra a carga de cálculo:",
        c: "Nc,Rd = χ·A·fy ÷ 1,10 = " + n(r.fator, 3) + " × " + n(r.A, 1) + " × 25 ÷ 1,10 = <b>" + n(r.NRd) + " kN</b>" + confere18(v, r) },
    ];
  }

  // Madeira: a esbeltez, o fc0,d, o λrel, a curva kc e o NRd
  function passosMadeira18(v, r) {
    var L = v.h * 100, ok = !r.proibido;
    return [
      { t: "A seção quadrada e a esbeltez (num quadrado, o raio de giração é b ÷ √12). A norma não aceita mais de 140.",
        c: "A = " + n(v.b) + "² = " + n(r.A) + " cm² · r = " + n(r.raio, 2) + " cm → λ = " + n(L) + " ÷ " + n(r.raio, 2) + " = <b>" + n(r.lam, 1) + "</b>" + (ok ? " ≤ 140 ✔" : " > 140 ✘") },
      { t: "A resistência de cálculo da madeira D30: o kmod desconta a carga que fica anos e a umidade; o γw = 1,4 é a segurança.",
        c: "fc0,d = kmod·fc0,k ÷ γw = 0,70 × 30 ÷ 1,4 = <b>15 MPa</b>" },
      ok && { t: "A esbeltez relativa compara a peça com Euler (E0,05 = 8.400 MPa, o módulo que 95% das peças superam). Até 0,3, nem precisa da conta de flambagem.",
        c: "λrel = (λ ÷ π)·√(fc0,k ÷ E0,05) = (" + n(r.lam, 1) + " ÷ π) × √(30 ÷ 8.400) = <b>" + n(r.lr, 3) + "</b>" },
      ok && (r.lr <= 0.3 ? { t: "Como λrel ≤ 0,3, a peça é curta: ela esmaga antes de envergar.", c: "kc = <b>1</b>" } :
        { t: "A curva da NBR 7190-1, com βc = 0,2 (a madeira serrada sai menos reta que a laminada colada):",
          c: "k = 0,5·[1 + 0,2·(λrel − 0,3) + λrel²] = " + n(r.k, 3) + " → kc = 1 ÷ (k + √(k² − λrel²)) = <b>" + n(r.fator, 3) + "</b>" }),
      ok && { t: "O que o pilar aguenta (fc0,d = 15 MPa = 1,5 kN/cm²), contra a carga de cálculo:",
        c: "NRd = kc·A·fc0,d = " + n(r.fator, 3) + " × " + n(r.A) + " × 1,5 = <b>" + n(r.NRd) + " kN</b>" + confere18(v, r) },
    ];
  }

  // Alvenaria: a esbeltez h/t, o redutor R, o fk e o fd, e o NRd de 1 m de parede
  function passosAlvenaria18(v, r) {
    var ok = !r.proibido;
    return [
      { t: "Na parede, a esbeltez é a altura dividida pela espessura do bloco. Sem armadura, a norma aceita no máximo 24.",
        c: "h/t = " + n(v.h * 100) + " ÷ " + v.t + " = <b>" + n(r.lam, 1) + "</b>" + (ok ? " ≤ 24 ✔" : " > 24 ✘") },
      ok && { t: "O redutor R da NBR 16868 desconta a esbeltez: quanto mais alta e fina a parede, mais fácil ela enverga.",
        c: "R = 1 − (h/t ÷ 40)³ = 1 − (" + n(r.lam, 1) + " ÷ 40)³ = <b>" + n(r.fator, 3) + "</b>" },
      { t: "A resistência: fpk é a de um prisma (dois blocos assentados com argamassa e espremidos no laboratório). A parede vale 70% disso, e a segurança divide por 2,0.",
        c: "fk = 0,7 × " + curto(v.fpk) + " = " + n(r.fk, 2) + " MPa → fd = " + n(r.fk, 2) + " ÷ 2,0 = <b>" + n(r.fd, 2) + " MPa</b>" },
      ok && { t: "Num trecho de 1 m de parede (A = " + v.t + " × 100 cm, com fd em kN/cm²), contra a carga de cálculo:",
        c: "NRd = fd·A·R = " + n(r.fd / 10, 3) + " × " + n(r.A) + " × " + n(r.fator, 3) + " = <b>" + n(r.NRd) + " kN</b>" + confere18(v, r) },
    ];
  }

  // O veredito (esbelto demais, não passou ou passou) e a missão cumprida
  function julgar18(K, tela, v, r) {
    var m = tela.m, M = MATERIAL18[v.mat];
    if (r.proibido) K.veredito(m, "perigo", "Esbelto demais: " + M.esbeltez + " = " + n(r.lam, 1) + " passa de " + M.limite + ", o limite da " + M.norma + ". Nem se faz a conta: " + M.saida);
    else if (!r.passa) K.veredito(m, "perigo", "Não passou: " + M.peca + " aguenta " + n(r.NRd) + " kN, e a carga de cálculo pede " + n(r.Nd) + " kN (1,4 × " + n(v.N) + ").");
    else K.veredito(m, "ok", "Passou: " + M.peca + " aguenta " + n(r.NRd) + " kN, e a carga pede " + n(r.Nd) + " kN. A esbeltez levou " + Math.round((1 - r.fator) * 100) + "% da força.");

    if (achouTudo18(tela)) {
      var a = tela.achados;
      K.cumprir(m, "Achou as três! Para 3 m e 150 kN: " + a.aco + ", " + a.madeira + " e " + a.alvenaria + ". Três normas, três curvas, mas a mesma ideia de Euler: quanto mais esbelta a peça, menos força sobra.");
    }
  }

  // ---------- Os textos, as fichas e as perguntas do Grimório ----------
  runasCalculo.registrar({
    etapa: 4,
    runas: [
      {
        id: "1.7", reino: "bloco1", titulo: "🦾 1.7 — Quanto Aço Vai no Concreto",
        faculdade: "Estruturas de Concreto Armado I (EESC-USP), Concreto Armado I (UFSC), Fundamentos de Concreto Armado I (UFRJ) e Estruturas de Concreto I (Poli-USP): o dimensionamento à flexão, com os domínios de deformação, a armadura mínima e a máxima, os estribos (o cisalhamento) e a flecha. As vigas com duas camadas e a seção em T vêm logo depois.",
        leiaAntes: ["1.2", "4.7", "6.7"],
        calculadora: calc17,
        card: {
          subtitle: "A conta da armadura: o concreto empurra, o aço puxa",
          desc: "Na runa 1.2, você viu que o concreto aguenta o aperto e o aço, o puxão. Mas quanto aço? Pouco, e a viga quebra; demais, e ela pode romper sem avisar. " +
            "Aqui você faz a conta de verdade de uma viga, como na faculdade: a linha neutra, a área de aço e as barras que cabem.",
          principal: "Dentro de uma viga que se dobra existe uma linha que não estica nem encurta: a linha neutra. Acima dela, o concreto é espremido; abaixo, o aço é puxado. " +
            "As duas forças são iguais e formam um par, separado por um braço z, e é esse par que segura o momento. Mas a norma põe um limite para a linha neutra descer: x/d até 0,45. " +
            "Com concreto espremido demais, a viga rompe de repente; com a linha neutra mais alta, o aço escoa primeiro, e a viga avisa, envergando e trincando bem à vista. " +
            "Por isso, aço demais não salva: o que salva é uma seção maior. Se a viga precisa de mais força, por que crescer na altura ajuda mais do que crescer na largura?",
          secreta1: "O Casamento Perfeito: o concreto armado só funciona porque o aço e o concreto quase não brigam com o calor. Os dois dilatam quase igual, cerca de 0,01 mm por metro a cada grau, " +
            "e por isso nenhum descola do outro num dia de sol forte. E tem mais: o concreto é muito alcalino, e essa alcalinidade forma uma película finíssima em volta do aço que o protege da ferrugem. " +
            "É por isso que a norma exige o cobrimento, a capa de concreto por cima das barras: é ela que guarda essa película por décadas.",
          secreta2: "As Nervuras da Barra: olhe de perto uma barra de aço de obra, o vergalhão. Ela é cheia de saliências, as nervuras, que agarram no concreto e não deixam a barra escorregar quando é puxada. " +
            "O nome CA-50 também tem segredo: CA quer dizer concreto armado, e 50 é a tensão em que o aço começa a escoar: 50 quilogramas-força por milímetro quadrado, cerca de 500 MPa. " +
            "Uma barra da grossura de um lápis aguenta, antes de escoar, o peso de um carro pequeno pendurado!",
          dica: "💡 Quer uma viga mais forte gastando pouco? Cresça na altura! O braço z entre o concreto espremido e o aço puxado aumenta junto com a altura, e o momento que a viga aguenta cresce com o quadrado da altura útil (d²). " +
            "Dobrar a largura dobra a força; dobrar a altura útil a quadruplica. É a mesma ideia da tábua em pé da runa 4.7.",
          desafio: "Na calculadora, com o vão de 5 m e a carga de 20 kN/m, anote quantas barras de 16 mm a viga de 20 × 50 cm pede. Agora baixe a altura de 5 em 5 cm: em que altura a régua do x/d entra no vermelho? " +
            "Volte a 50 cm e descubra a partir de que carga as barras de 16 mm não cabem mais numa camada. Com 20 mm, elas voltam a caber?",
          fechamento: "O concreto empurra, o aço puxa: entre os dois, o braço que segura o reino.",
        },
        grimorio: [
          ["1.7", "Como se calcula o aço de uma viga de concreto?", "quanto aco vai na viga|calcular a armadura|dimensionar uma viga|area de aco da viga|quantas barras a viga precisa",
            "armadura dimensionar dimensionamento barras viga calcular",
            "Com o momento de cálculo (as cargas multiplicadas por 1,4). Primeiro se acha a linha neutra, do equilíbrio entre o concreto espremido em cima e o aço puxado embaixo; depois, a área de aço, As = Md ÷ (fyd·z), em que z é o braço entre as duas forças. Por fim, escolhe-se a bitola e confere-se se as barras cabem numa camada e se a área passa do mínimo da norma."],
          ["1.7", "O que é a linha neutra?", "onde fica a linha neutra|linha neutra da viga de concreto|eixo neutro",
            "linha neutra eixo concreto armado",
            "É a linha da seção que não estica nem encurta quando a viga se dobra: acima dela, tudo é espremido; abaixo, tudo é esticado. Numa viga de concreto armado, a posição dela (x) sai do equilíbrio entre o concreto espremido e o aço puxado, e a norma não deixa que ela desça demais."],
          ["1.7", "Por que a viga de concreto precisa avisar antes de romper?", "ductilidade da viga|viga ductil|ruptura fragil da viga|aviso antes de romper",
            "ductilidade ductil avisar aviso romper ruptura",
            "Porque um aviso salva vidas: se a viga for exigida demais, é melhor que o aço escoe primeiro, e ela enverga e trinca bem à vista antes de cair. Por isso, a NBR 6118 limita a linha neutra a x/d ≤ 0,45: com concreto espremido demais, a viga romperia de repente, sem aviso. Aço a mais não resolve; resolve uma seção maior ou um concreto mais forte."],
          ["1.7", "O que significa CA-50?", "aco ca 50|ca50|vergalhao|barra nervurada|nervuras da barra",
            "ca50 vergalhao nervurada nervura",
            "É o nome do aço das barras do concreto armado: CA quer dizer concreto armado, e 50 é a tensão de escoamento: 50 kgf/mm², cerca de 500 MPa. As barras têm nervuras, saliências que agarram no concreto e não deixam a barra escorregar."],
        ],
      },
      {
        id: "1.8", reino: "bloco1", titulo: "🧰 1.8 — Aço, Madeira e Tijolo no Cálculo",
        faculdade: "Estruturas Metálicas, Estruturas de Madeira e Alvenaria Estrutural (EESC-USP), Estruturas Metálicas e de Madeira (UFSC), Estruturas de Aço I e Estruturas de Madeira (UFRJ). Cada material tem a sua norma: a NBR 8800 (aço), a NBR 7190 (madeira) e a NBR 16868 (alvenaria). Além da compressão, elas ensinam a tração, a flexão e as ligações: parafusos, soldas e pregos.",
        leiaAntes: ["1.1", "1.3", "4.6"],
        calculadora: calc18,
        card: {
          subtitle: "Um pilar, três materiais e a curva de cada norma",
          desc: "Na runa 1.3, você conheceu as pontes de madeira e aço; na 1.1, as casas de alvenaria. Agora é hora de calcular cada material como se faz na faculdade. " +
            "Cada um tem a sua norma e o seu jeito de falhar, mas todos dividem um inimigo: a flambagem, o pilar que enverga de lado antes de esmagar.",
          principal: "Em 1744, o matemático suíço Leonhard Euler achou a carga em que um pilar perfeito enverga: Ne = π²·E·I ÷ L². Nela estão o material (E), a forma da seção (I) e o comprimento ao quadrado (L²). " +
            "Mas nenhum pilar de verdade é perfeito: todos são um pouquinho tortos e têm defeitos escondidos. Por isso, cada norma desenhou a sua curva, abaixo da de Euler: o χ no aço, o kc na madeira e o R na alvenaria. " +
            "Se a altura de um pilar dobrar, a força de Euler cai para a metade ou para um quarto?",
          secreta1: "O Prédio de Paredes Gigantes: a metade norte do Monadnock Building, em Chicago, terminada em 1891, tem 16 andares apoiados em paredes de tijolos que seguram o peso, as paredes portantes. " +
            "Para aguentar tanto, as paredes da base têm cerca de 1,8 m de espessura! Ela é lembrada como um dos prédios mais altos já feitos assim. " +
            "Hoje, com blocos melhores e o cálculo da norma, os prédios de alvenaria estrutural usam paredes de 14 ou 19 cm.",
          secreta2: "A Torre de Madeira: o Mjøstårnet, na Noruega, inaugurado em 2019, tem 85,4 m e 18 andares, e os pilares, as vigas e as diagonais que seguram a torre são de madeira laminada colada: lâminas finas coladas umas nas outras. " +
            "Como a peça colada sai mais reta e mais uniforme que a serrada, a norma brasileira usa para ela um número de defeito menor: βc = 0,1, contra 0,2 da madeira serrada.",
          dica: "💡 A flambagem só ataca quem é apertado. Puxada, uma peça um pouco torta é endireitada, e não entorta mais. Por isso, numa treliça bem pensada, as barras compridas trabalham puxadas e as apertadas são as curtas. " +
            "E um pilar travado no meio da altura (por uma viga ou uma escora) flamba com metade do comprimento: pela conta de Euler, aguenta quatro vezes mais!",
          desafio: "Pegue dois fios de espaguete cru, um de 20 cm e outro de 10 cm. Ponha cada um em pé sobre uma balança de cozinha e empurre de cima, devagar, até envergar: anote o número da balança. " +
            "Euler diz que o curto aguenta quatro vezes mais. Deu perto? Depois, na calculadora, cumpra a missão e compare as três peças: quantos tubos de aço caberiam dentro do pilar de madeira?",
          fechamento: "Euler deu a régua; cada norma, a sua curva. Quem conhece as duas não deixa pilar nenhum envergar.",
        },
        grimorio: [
          ["1.8", "Como se calcula a flambagem de um pilar?", "carga de flambagem|formula de euler|carga critica de euler|forca de euler",
            "euler critica calcular formula flambagem pilar",
            "Pela fórmula de Euler, de 1744: a carga em que um pilar perfeito enverga é Ne = π²·E·I ÷ L². Dobrar o comprimento divide essa carga por quatro! Como nenhum pilar de verdade é perfeito, cada norma usa uma curva abaixo da de Euler: o χ no aço, o kc na madeira e o R na alvenaria."],
          ["1.8", "O que é esbeltez?", "indice de esbeltez|pilar esbelto|lambda do pilar|raio de giracao",
            "esbeltez esbelto lambda giracao",
            "É o quanto a peça é comprida para a grossura dela: λ = comprimento ÷ raio de giração (na parede de blocos, altura ÷ espessura). Quanto maior, mais fácil a peça enverga. As normas põem limites: 200 no aço, 140 na madeira e 24 na alvenaria sem armadura."],
          ["1.8", "O que é alvenaria estrutural?", "parede que segura o predio|alvenaria portante|bloco estrutural|predio sem pilar",
            "alvenaria estrutural portante bloco parede",
            "É quando as próprias paredes seguram o prédio, sem pilares e vigas de concreto: os blocos levam as cargas até a fundação. Há prédios assim com mais de 15 andares. O cálculo segue a NBR 16868, com a resistência do prisma de blocos e o redutor R, que desconta a esbeltez da parede."],
          ["1.8", "Por que a peça puxada não flamba?", "barra puxada flamba|tracao flamba|tirante nao flamba|trelica de pratt",
            "puxada tracao tirante flamba pratt",
            "Porque a flambagem é um defeito da compressão: apertada, uma peça um pouco torta entorta mais; puxada, ela é endireitada. Por isso, nas treliças de Pratt, as diagonais compridas trabalham puxadas e as peças apertadas são as mais curtas."],
        ],
      },
    ],
  });
})();
