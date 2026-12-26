/**
 * vivos/reino-4.js — Fortaleza do Aço, segunda geração
 * 4.1 O pé e o chão · 4.2 O arranha-céu que encolhe · 4.4 A barra que cansa · 4.6 A torre dos três materiais.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 4.1 — O pé e o chão (pressão)
  // =====================================================================
  function simPassos(painel) {
    var m = V.cena(painel, {
      id: "4.1", alt: 300, fundo: ["aldeia", -70, 300],
      prancha: ["XXIX", "Do pé que afunda e do que não afunda, com o mesmo peso em cima"],
      intro: "O chão não sente só o peso: sente o peso <b>repartido pela área</b> que encosta. Escolha quem pisa, quanto pesa e em que chão, e veja o pé afundar. " +
        "Na coluna da direita está a tensão: quantos quilos cada quadradinho de 1 cm² precisa segurar.",
      missao: "na tábua macia, compare a pisada do elefante com a do salto fino. Quem fura a madeira?",
      estrelas: ["atravesse a neve fofa sem afundar", "ache o maior peso que o salto fino pode ter sem marcar a tábua"],
      nota: "Tensão = força ÷ área é de verdade, e as áreas são próximas das reais (salto fino com 1 cm², tênis 150, raquete de neve 2.000, os pés do elefante 4.000 no total). " +
        "O que cada chão aguenta (tábua 30 kg por cm², terra molhada 0,8, neve 0,1) é <b>deste modelo</b>, na ordem do real, e a fundura do buraco no desenho é só ilustrativa.",
    });
    var QUEM = { salto: { nome: "salto fino", A: 1, img: "salto", w: 128, h: 147, px: 0.13, pw: 12 }, tenis: { nome: "tênis", A: 150, img: "tenis", w: 122, h: 172, px: 0.5, pw: 116 }, raquete: { nome: "raquete de neve", A: 2000, img: "tenis", w: 106, h: 150, px: 0.5, pw: 214 }, elefante: { nome: "elefante", A: 4000, img: "elefante", w: 190, h: 172, px: 0.5, pw: 172 } };
    var CHAO = { tabua: { nome: "a tábua macia", L: 30, mat: "vigape", fundo: 26 }, terra: { nome: "a terra molhada", L: 0.8, mat: "rocha", fundo: 62 }, neve: { nome: "a neve fofa", L: 0.1, mat: "gelo", fundo: 74 } };
    var quem = m.escolha({ id: "sr41-quem", nome: "Quem pisa", valor: "tenis", opcoes: [["salto", "Salto fino"], ["tenis", "Tênis"], ["raquete", "Raquete de neve"], ["elefante", "Elefante"]] });
    var chao = m.escolha({ id: "sr41-chao", nome: "Onde pisa", valor: "tabua", opcoes: [["tabua", "Tábua macia"], ["terra", "Terra molhada"], ["neve", "Neve fofa"]] });
    function kg(v) { return quem.valor() === "elefante" ? v * 60 : +v; }
    var massa = m.slider({ id: "sr41-massa", rotulo: "Peso de quem pisa", nome: "Peso de quem pisa", min: 20, max: 100, passo: 2, valor: 60, texto: function (v) { var q = quem && quem.valor(); return q === "elefante" ? fmt(v * 60 / 1000, 1) + " toneladas" : v + " kg"; } });
    m.acao({ id: "sr41-passo", rotulo: "Pisar de novo" }, function () { s.alto = 66; s.d = 0; s.bateu = false; });
    var viuE = false, viuS = false, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { alto: 0, d: 0 }, CH = 206, CX = 196, ultimo = "";
    function conta() {
      var q = QUEM[quem.valor()], c = CHAO[chao.valor()], M = kg(massa.value), p = M / q.A, r = p / c.L;
      return { q: q, c: c, M: M, p: p, r: r, fundo: r <= 1 ? r * 3.5 : Math.min(c.fundo, 3.5 + 13 * Math.log(r) / Math.LN2 * (c.fundo / 62)) };
    }
    m.laco(function (t, dt, par) {
      var o = conta(), q = o.q;
      if (par) { s.alto = 0; s.d = o.fundo; } else { s.v = (s.v || 0); if (s.alto > 0) { s.v += 900 * dt; s.alto = Math.max(0, s.alto - s.v * dt); } if (s.alto <= 0) { s.v = 0; if (!s.bateu) { s.bateu = true; m.som(quem.valor() === "elefante" ? "golpe" : "madeira"); if (o.r > 1 || q.A > 1000) pos.jogar({ x: CX, y: CH, n: o.r > 1 ? 24 : 12, lx: q.pw, vy: -70, abre: 4, g: chao.valor() === "neve" ? 90 : 240, vida: 1, r: chao.valor() === "neve" ? 4 : 3, incha: chao.valor() === "neve" ? 5 : 0, cor: { tabua: "#caa06a", terra: ["#5d4028", "#7b5a3a"], neve: "#ffffff" }[chao.valor()], op: 0.85 }); } m.suave(s, "d", o.fundo, dt, o.r > 1 ? 0.25 : 0.08); } }
      T.ini();
      var y = CH + s.d - s.alto, pw = q.pw, x0 = CX - pw / 2, x1 = CX + pw / 2, d = s.d;
      T.ret("bur", x0 - 6, CH + 2, pw + 12, d + 2, { fill: { tabua: "#4a2b14", terra: "#38230f", neve: "#9db9cc" }[chao.valor()] });
      // o pé (atrás do chão cortado)
      T.img("p2", q.img, CX - q.w * q.px, 0, q.w, q.h, { transform: "translate(0 " + n1(y - q.h + 0.6) + ") scale(1 -1)" }); T.img("pe", q.img, CX - q.w * q.px, y - q.h, q.w, q.h);
      if (quem.valor() === "raquete") { T.eli("rq", CX, y - 4, 107, 8, { fill: "#8a5a2b", stroke: "#4a2c12", "stroke-width": 3 }); for (var i = -4; i <= 4; i++) T.lin("r" + i, CX + i * 22 - 7, y - 9, CX + i * 22 + 7, y + 1, "#e3c48e", 1.4); }
      // chão em corte, com o buraco
      var borda = o.r > 1 ? Math.min(9, d * 0.2) : 0, ps = quem.valor() === "salto";
      var dd = "M0 " + CH + "H" + n1(x0 - 26) + "Q" + n1(x0 - 10) + " " + n1(CH - borda) + " " + n1(x0 - (ps ? 1 : 3)) + " " + n1(CH - borda * 0.4) + "V" + n1(CH + d) + "H" + n1(x1 + (ps ? 1 : 3)) + "V" + n1(CH - borda * 0.4) + "Q" + n1(x1 + 10) + " " + n1(CH - borda) + " " + n1(x1 + 26) + " " + CH + "H400V300H0Z";
      // o bico do sapato de salto fica por cima do chão
      T.forma("ch", dd, o.c.mat); if (chao.valor() === "terra") T.cam("cht", dd, { fill: "rgba(86,50,20,.62)" });
      if (chao.valor() === "tabua") { for (i = 0; i < 3; i++) T.lin("tb" + i, 0, CH + 24 + i * 24, 400, CH + 24 + i * 24, "rgba(40,20,8,.35)", 1.4); }
      if (chao.valor() === "terra") T.cam("gr", "M0 " + CH + "H" + n1(x0 - 26) + "M" + n1(x1 + 26) + " " + CH + "H400", { stroke: "#5f7d33", "stroke-width": 7, fill: "none" });
      if (o.r > 1 && chao.valor() === "tabua") T.cam("tr", "M" + n1(x0) + " " + n1(CH + d) + "l-9 13M" + n1(x1) + " " + n1(CH + d) + "l8 15M" + n1(CX) + " " + n1(CH + d) + "v18", { stroke: "#1f0f05", "stroke-width": 1.8, fill: "none" });
      // a pressão dentro do chão: linhas de força, juntas ou espalhadas
      var n = 7, esp = lim(Math.log(o.p / 0.01) / Math.log(6000), 0.12, 1);
      if (s.alto < 2) for (i = 0; i < n; i++) { var u = i / (n - 1), xa = x0 + pw * (0.04 + 0.92 * u), xb = xa + (u - 0.5) * 46, L = Math.min(292 - CH - d, 14 + 44 * esp); T.seta("f" + i, xa, CH + d + 3, xb, CH + d + 3 + L, U.mistura("#f2c14e", "#c62828", esp), 1.6 + 4.5 * esp, { opacity: 0.9 }); }
      T.fim(); pos.passo(dt);
      // ---------- a coluna: quantos quilos em 1 cm² ----------
      T2.ini();
      T2.ret("pf", 412, 12, 176, 276, { class: "pv-folha", rx: 4 });
      T2.txt("pt", 500, 34, "em cada 1 cm²", { "text-anchor": "middle" });
      function Y(v) { return 262 - lim(Math.log(v / 0.01) / Math.log(20000), 0, 1) * 210; }
      m.suave(s, "lp", Y(o.p), dt, 0.1);
      T2.ret("ba", 440, 52, 26, 210, { fill: "rgba(90,66,40,.16)", stroke: "#4a3320" }); T2.ret("bc", 441, s.lp, 24, 261 - s.lp, { fill: o.r > 1 ? "#c62828" : "#3f8a4a" });
      T2.lin("li", 432, Y(o.c.L), 474, Y(o.c.L), "#c62828", 2.6, { "stroke-dasharray": "5 3" });
      T2.txt("lt", 478, Y(o.c.L) + 4, o.c.nome.replace(/^. /, "").split(" ")[0] + " aguenta " + fmt(o.c.L, o.c.L < 1 ? 1 : 0), { class: "pv-t pv-mini pv-perigo" });
      var yv = lim(s.lp, 66, 256); if (Math.abs(yv - Y(o.c.L)) < 27) yv = Y(o.c.L) + (yv >= Y(o.c.L) ? 28 : -18);
      T2.txt("vt", 478, yv, fmt(o.p, o.p < 0.1 ? 3 : o.p < 10 ? 2 : 0) + " kg", { class: "pv-t pv-g" });
      T2.txt("fu", 500, 281, o.r > 1 ? "afundou" : "não afundou", { "text-anchor": "middle", class: "pv-t " + (o.r > 1 ? "pv-perigo" : "pv-bom") });
      T2.fim();
    });
    m.aoMudar(function () {
      var k = quem.valor() + chao.valor(); if (k !== ultimo) { if (ultimo) { s.alto = 66; s.d = 0; s.bateu = false; } ultimo = k; massa.dispatchEvent(new Event("input", { bubbles: true })); }
      var o = conta(), kPa = o.p * 98.1;
      m.placar([["Força no chão", fmt(o.M * 9.81 / 1000, 2) + " kN"], ["Área que encosta", o.q.A.toLocaleString("pt-BR") + " cm²"], ["Tensão", kPa >= 1000 ? fmt(kPa / 1000, 1) + " MPa" : fmt(kPa, kPa < 10 ? 1 : 0) + " kPa"]]);
      if (o.r > 1) m.diz("perigo", "Afundou: cada cm² recebe " + fmt(o.p, o.p < 10 ? 2 : 0) + " kg, e " + o.c.nome + " aguenta " + fmt(o.c.L, o.c.L < 1 ? 1 : 0) + ".");
      else m.diz("ok", "Não afunda: " + (quem.valor() === "elefante" ? "o elefante é pesadíssimo, mas divide o peso em pés enormes." : "o peso está bem repartido nesse chão."));
      if (chao.valor() === "tabua") { if (quem.valor() === "elefante") viuE = true; if (quem.valor() === "salto" && o.r > 1) viuS = true; }
      if (viuE && viuS) m.estrela(0, "O salto! Ele põe o peso inteiro em 1 cm². O elefante pesa muito mais, mas espalha.");
      if (chao.valor() === "neve" && o.r <= 1) m.estrela(1, "Mais área, menos tensão. É a mesma ideia da sapata que segura um prédio em terra mole.");
      if (chao.valor() === "tabua" && quem.valor() === "salto" && o.M === 30) m.estrela(2, "30 kg em 1 cm² é exatamente o que essa tábua aguenta. Tensão é isso: força dividida por área.");
    });
  }

  // =====================================================================
  // 4.2 — O arranha-céu que encolhe
  // =====================================================================
  function simEncolhe(painel) {
    var m = V.cena(painel, {
      id: "4.2", alt: 300, fundo: ["cidade-dia", 0, 300],
      prancha: ["XXX", "Do prédio que encolhe com o próprio peso, e do vidro que não pode ser espremido"],
      intro: "Todo prédio alto encolhe um pouco: o peso aperta os pilares, e o concreto continua cedendo por anos (é a <b>fluência</b>). " +
        "Na lente está um andar visto de perto. Se a folga em cima do vidro for pequena, a laje desce e o vidro trinca.",
      missao: "faça o prédio mais alto do mundo, com 828 metros, e deixe passar 30 anos. Quanto ele encolhe?",
      estrelas: ["deixe 30 anos passarem sem trincar o vidro, com pilares apertados a 12 MPa", "encontre a menor folga que salva o vidro com concreto comum e 12 MPa"],
      nota: "Encolher = tensão × altura ÷ rigidez é de verdade. Valem para <b>este modelo</b>: rigidez de 30 GPa no concreto comum e 45 no forte, e, com os anos, mais 1,2 vez o encurtamento inicial no comum " +
        "e 0,7 no forte. Andar de 4 m; o vidro entra quando a obra acaba, então só sofre com o que encolhe depois. Num prédio de verdade se descontam também a retração e a ordem da obra.",
    });
    var alt = m.slider({ id: "sr42-altura", rotulo: "Altura do prédio", nome: "Altura do prédio, em metros", min: 100, max: 828, passo: 4, valor: 500, texto: function (v) { return v + " m"; } });
    var ten = m.slider({ id: "sr42-aperto", rotulo: "Aperto nos pilares", nome: "Tensão nos pilares, em MPa: quanto maior, mais finos os pilares", min: 3, max: 12, valor: 5, texto: function (v) { return v + " MPa"; } });
    var anos = m.slider({ id: "sr42-anos", rotulo: "Anos depois da obra", nome: "Anos depois da obra pronta", min: 0, max: 30, valor: 4, texto: function (v) { return v + (+v === 1 ? " ano" : " anos"); } });
    var folga = m.slider({ id: "sr42-folga", rotulo: "Folga em cima do vidro", nome: "Folga em cima do vidro, em milímetros", min: 0, max: 3, passo: 0.25, valor: 1, texto: function (v) { return fmt(v, 2) + " mm"; } });
    var conc = m.escolha({ id: "sr42-concreto", nome: "Concreto", valor: "comum", opcoes: [["comum", "Comum"], ["forte", "Forte"]] });
    var corre = false; m.acao({ id: "sr42-tempo", rotulo: "▶ Passar 30 anos" }, function () { if (m.parado()) { anos.value = 30; avisa(); } else { anos.value = 0; s.a = 0; corre = true; avisa(); } });
    function avisa() { anos.dispatchEvent(new Event("input", { bubbles: true })); }
    anos.addEventListener("pointerdown", function () { corre = false; });
    var T = m.tela(), lente = m.recorte("M424 150m-142 0a142 142 0 1 0 284 0a142 142 0 1 0 -284 0"), T2 = m.tela(lente.url), pos = m.particulas(), T3 = m.tela(), s = {}, trincou = false;
    function conta() {
      var H = +alt.value, sg = +ten.value, a = +anos.value, forte = conc.valor() === "forte", E = forte ? 45000 : 30000, el = sg / E, tp = (forte ? 0.7 : 1.2) * (1 - Math.exp(-a / 8)), f = +folga.value;
      return { H: H, sg: sg, a: a, ja: H * el, tot: H * el * (1 + tp), andar: 4000 * el * tp, folga: f, aperta: 4000 * el * tp - f };
    }
    m.laco(function (t, dt, par) {
      if (corre && !par) { s.a = Math.min(30, (s.a || 0) + dt * 6); if (Math.floor(s.a) !== +anos.value) { anos.value = Math.floor(s.a); avisa(); } if (s.a >= 30) corre = false; }
      var o = conta(); m.suave(s, "H", o.H, dt); m.suave(s, "t", o.tot, dt, 0.12); m.suave(s, "an", o.andar, dt, 0.12); m.suave(s, "fo", o.folga, dt, 0.1); m.suave(s, "sg", o.sg, dt);
      var CH = 268, k = 238 / 828, h0 = s.H * k, dy = s.t * 72, w = Math.max(18, h0 * 0.36), cx = 128;
      T.ini();
      T.sombra("so", cx, CH + 1, w * 0.9 + 20, 6);
      T.img("cs", "casa", cx + w / 2 + 14, CH - 9, 13, 9); m.suave(s, "ar", 10 + o.a * 0.75, dt, 0.12); T.img("ar", "arvore", cx - w / 2 - 14 - s.ar * 0.86, CH - s.ar, s.ar * 0.86, s.ar); // a árvore cresce com os anos
      // a torre de vidro: três degraus, uma faixa a cada 20 m de altura
      var yt = CH - h0 + dy, hv = CH - yt, deg = [[0, 0.42], [0.45, 0.34], [0.78, 0.24]], lar = function (q) { return w * (q < 0.45 ? 0.42 : q < 0.78 ? 0.34 : 0.24); }, faixa = "", nf = Math.max(4, Math.round(s.H / 20));
      deg.forEach(function (d, i) { var fim = i < 2 ? deg[i + 1][0] : 1; T.ret("pf" + i, cx - w * d[1], CH - hv * fim, w * d[1] * 2, hv * (fim - d[0]), { fill: "#2f5a74" }); T.bloco("pr" + i, cx - w * d[1], CH - hv * fim, w * d[1] * 2, hv * (fim - d[0]), "vidro", { stroke: "#1d3340", "stroke-width": 1.2, opacity: 0.62 }); });
      for (var q = 1; q < nf; q++) { var l = lar(q / nf - 0.001), yq = n1(CH - hv * q / nf); faixa += "M" + n1(cx - l) + " " + yq + "H" + n1(cx + l); }
      [-0.12, 0, 0.12].forEach(function (u) { faixa += "M" + n1(cx + u * w) + " " + n1(yt) + "V" + CH; });
      T.cam("jan", faixa, { stroke: "#15303f", "stroke-width": 0.9, opacity: 0.7, fill: "none" });
      T.lin("an", cx, yt, cx, yt - Math.min(14, h0 * 0.07), "#5b6a72", 1.6);
      T.ret("ft", cx - w / 2 - 3, CH - h0, w + 6, 2, { fill: "#c62828" }); T.lin("f1", cx - w / 2 - 34, CH - h0, cx + w / 2 + 34, CH - h0, "#c62828", 2, { "stroke-dasharray": "6 4" }); T.lin("f2", cx - w / 2 - 34, CH - h0 + dy, cx + w / 2 + 34, CH - h0 + dy, "#0b6f7a", 2);
      var bx = cx + w / 2 + 24; if (dy > 5) T.seta("fs", bx, CH - h0, bx, CH - h0 + dy, "#c62828", Math.min(5, dy * 0.3));
      T.txt("ta", cx, 292, o.H + " m", { "text-anchor": "middle", class: "pv-t" });
      T.lin("l1", cx + w / 2, CH - h0 * 0.55, 296, 84, "#fff3d0", 1.5, { opacity: 0.8 }); T.lin("l2", cx + w / 2, CH - h0 * 0.5, 296, 214, "#fff3d0", 1.5, { opacity: 0.8 });
      T.fim();
      // ---------- um andar na lente: a folga e o que a laje desce estão em mm × 16 ----------
      var Z = 16, yL = 82, yP = 236, desce = s.an * Z, wp = 118 / Math.sqrt(s.sg / 3) * 0.62;
      T2.ini();
      T2.ret("fd", 280, 6, 290, 290, { fill: "#cfe3ee" }); T2.ret("fd2", 280, 170, 290, 70, { fill: "#a9c08f" }); T2.img("fd3", "casa", 392, 178, 60, 41);
      var topoV = yL + s.fo * Z, sob = Math.max(0, yL + desce - topoV); // quanto a laje empurra o vidro
      var quebra = o.aperta > 0.001;
      if (quebra && !trincou) { trincou = true; if (!par && s.an > 0.05) { m.som("estalo"); pos.jogar({ x: 424, y: 140, n: 26, lx: 90, ly: 70, vy: -40, abre: 3, g: 300, vida: 1, r: 2.6, cor: ["#e8f8ff", "#a9d8e4"], op: 0.95, chao: 234 }); } } if (!quebra) trincou = false;
      T2.ret("vi", 352, topoV + sob, 144, yP - topoV - sob, { fill: "#9fd6e6", opacity: 0.55, stroke: "#4d6b75", "stroke-width": 3 }); T2.cam("vb", "M372 " + n1(yP - 20) + "L" + 440 + " " + n1(topoV + sob + 14) + "M396 " + n1(yP - 14) + "L470 " + n1(topoV + sob + 10), { stroke: "#fff", "stroke-width": 4, opacity: 0.6 });
      if (quebra) { var c = lim(o.aperta / 1, 0.25, 1), dd = ""; for (var i = 0; i < 9; i++) { var an = i * 0.72 + 0.3, L = 34 + 58 * c * (i % 3 === 0 ? 1 : 0.7); dd += "M424 148L" + n1(lim(424 + Math.cos(an) * L * 0.5 + 5, 354, 494)) + " " + n1(lim(148 + Math.sin(an) * L * 0.5, topoV + sob, yP)) + "L" + n1(lim(424 + Math.cos(an) * L, 354, 494)) + " " + n1(lim(148 + Math.sin(an) * L, topoV + sob, yP)); } T2.cam("tr", dd, { stroke: "#12303a", "stroke-width": 1.8 + c, fill: "none" }); }
      T2.bloco("p1", 338 - wp, yL + desce, wp, yP - yL - desce, "concreto", { rx: 1 }); T2.bloco("p2", 510, yL + desce, wp, yP - yL - desce, "concreto", { rx: 1 });
      T2.bloco("lj", 276, yL - 30 + desce, 300, 30, "concretofrio"); T2.bloco("lb", 276, yP, 300, 30, "concretofrio");
      if (desce > 5) { T2.seta("d1", 300, yL - 60 + desce, 300, yL - 32 + desce, "#c62828", 7); T2.seta("d2", 548, yL - 60 + desce, 548, yL - 32 + desce, "#c62828", 7); }
      T2.fim(); pos.passo(dt);
      T3.ini(); T3.cir("ar", 424, 150, 142, { fill: "none", stroke: "#7a5326", "stroke-width": 8 }); T3.cir("ar2", 424, 150, 138, { fill: "none", stroke: "#e2b95a", "stroke-width": 1.6 });
      T3.txt("e1", 74, 26, "encolheu " + fmt(o.tot * 100, 1) + " cm", { "text-anchor": "start", class: "pv-t pv-g" });
      T3.txt("e2", 424, 272, quebra ? "vidro trincado" : "ainda sobram " + fmt(o.folga - o.andar, 2) + " mm", { "text-anchor": "middle", class: "pv-t " + (quebra ? "pv-perigo" : "pv-bom") });
      T3.fim();
    });
    m.aoMudar(function () {
      var o = conta();
      m.placar([["Encolheu durante a obra", fmt(o.ja * 100, 1) + " cm"], ["Encolheu ao todo", fmt(o.tot * 100, 1) + " cm"], ["Em cada andar, depois da obra", fmt(o.andar, 2) + " mm"]]);
      if (o.aperta > 0.001) m.diz("perigo", "A laje desceu mais que a folga e espremeu o vidro. Num andar é menos de 2 mm, mas o vidro não perdoa.");
      else if (o.a === 0) m.diz("neutro", "Obra pronta. Agora deixe os anos passarem e olhe a folga na lente.");
      else m.diz("ok", "O prédio encolheu e ninguém percebeu: a folga foi pensada para isso.");
      if (o.H === 828 && o.a === 30) m.estrela(0, "Uns " + Math.round(o.tot * 100) + " cm! Com 5 MPa nos pilares dá cerca de 30 cm: quem projeta manda fazer os andares um tiquinho mais altos.");
      if (o.a === 30 && o.sg === 12 && o.aperta <= 0.001) m.estrela(1, "Folga certa ou concreto forte: dois jeitos de resolver o mesmo problema.");
      if (o.a === 30 && o.sg === 12 && conc.valor() === "comum" && o.folga === 2) m.estrela(2, "Com 1,9 mm de descida, 2 mm de folga bastam. Junta não é defeito: é projeto.");
    });
  }

  // =====================================================================
  // 4.4 — A barra que cansa
  // =====================================================================
  function simCansaco(painel) {
    var m = V.cena(painel, {
      id: "4.4", alt: 300, fundo: ["oficina", 0, 300],
      prancha: ["XXXII", "Da barra que entorta para lá e para cá, e da trinca que cresce calada"],
      intro: "Um clipe quebra depois de muito vaivém, mesmo sem força grande. Aplique ciclos e olhe a <b>lente</b>: a trinca começa pequenina e cresce a cada volta. " +
        "Abaixo de certa força, ela não cresce nunca.",
      missao: "faça a barra romper por cansaço. Depois mude a força do vaivém e aplique 30 ciclos sem ela romper.",
      estrelas: ["veja quanto um risco na superfície encurta a vida da barra", "gaste metade da vida com força alta e termine com outra força: a barra soma os dois cansaços"],
      nota: "Os ciclos estão <b>muito acelerados</b>: numa peça de verdade são de milhares a milhões. O número de ciclos (1000 ÷ força) e o limite de 25 MPa são deste modelo; o que é real: força maior rompe " +
        "com menos ciclos, risco piora, existe uma força abaixo da qual muitos aços não cansam, e o cansaço de forças diferentes se soma (regra de Miner, aproximada).",
    });
    var est = m.slider({ id: "slider-estresse", rotulo: "Estresse por Ciclo", nome: "Estresse por ciclo, em MPa", min: 10, max: 100, valor: 40, texto: function (v) { return v + " MPa"; } });
    var ris = m.chave({ id: "sr44-risco", rotulo: "Superfície riscada" });
    var auto = false, n = 0, D = 0, no25 = 0, partiu = false, partiuAntes = false, eAntes = 40, usou = {}, s = { fase: 0 };
    m.acao({ id: "botao-ciclo", rotulo: "Aplicar Ciclo de Força" }, function () { ciclo(); fala(); });
    var ba = m.acao({ id: "sr44-auto", rotulo: "▶ Ligar a máquina" }, function () { if (partiu) nova(); if (m.parado()) { for (var i = 0; i < 40 && !partiu; i++) ciclo(); fala(); return; } auto = !auto; fala(); });
    m.acao({ id: "botao-reset", rotulo: "Trocar a barra" }, function () { nova(); fala(); });
    function limite(e, r) { return r ? (e <= 12 ? Infinity : Math.round(400 / (e + 1))) : e <= 25 ? Infinity : Math.round(1000 / (e + 1)); }
    function nova() { n = 0; D = 0; no25 = 0; partiu = false; usou = {}; s.q = 0; auto = false; }
    function trocou() { if (+est.value !== eAntes) { if (partiu) nova(); no25 = 0; eAntes = +est.value; } }
    function ciclo() {
      trocou(); if (partiu) return; var L = limite(+est.value, ris.ligado()); n++; no25++; s.alvo = (s.alvo || 0) + 1;
      if (L < Infinity) { D += 1 / L; usou[est.value] = (usou[est.value] || 0) + 1 / L; }
      if (D >= 1 - 1e-9) { partiu = true; partiuAntes = true; auto = false; if (ris.ligado()) m.estrela(1, "O risco é uma trinca já começada. Por isso peça que trabalha em vaivém é polida e vistoriada."); var ks = Object.keys(usou).filter(function (k) { return usou[k] > 0.25; }); if (ks.length > 1) m.estrela(2, "O aço não esquece: cada vaivém gasta um pedaço da vida, seja qual for a força."); }
      if (partiuAntes && !partiu && no25 >= 30) m.estrela(0, "Abaixo de certa força a trinca não cresce. É a isso que se chama limite de fadiga.");
    }
    var T = m.tela(), pos = m.particulas(), lente = m.recorte("M150 108m-86 0a86 86 0 1 0 172 0a86 86 0 1 0 -172 0"), T2 = m.tela(lente.url), T3 = m.tela(), acum = 0, soou = false;
    m.laco(function (t, dt, par) {
      if (auto && !par) { acum += dt * 7; while (acum >= 1 && !partiu) { acum -= 1; ciclo(); if (n % 3 === 0) m.som("madeira"); } fala(); if (n > 400) auto = false; }
      if (par) s.fase = s.alvo || 0; else if ((s.fase || 0) < (s.alvo || 0)) s.fase = Math.min(s.alvo, s.fase + dt * Math.max(2.6, (s.alvo - s.fase) * 5));
      var e = +est.value, L = limite(e, ris.ligado()); m.suave(s, "D", Math.min(1, D), dt, 0.1); m.suave(s, "e", e, dt); m.suave(s, "q", partiu ? 1 : 0, dt, 0.16);
      if (partiu && !soou) { soou = true; m.som("ferro"); pos.jogar({ x: 178, y: 226, n: 20, lx: 8, vy: -90, abre: 5, g: 420, vida: 0.8, r: 2.2, cor: ["#ffd27a", "#fff2c0"], op: 1 }); } if (!partiu) soou = false;
      var osc = par ? 0.7 : Math.sin((s.fase || 0) * Math.PI * 2), A = s.e * 0.42, y0 = 226, X0 = 118, X1 = 372;
      T.ini();
      T.sombra("so", 230, 284, 220, 8);
      T.bloco("bc", 24, 262, 420, 20, "madeira");
      T.bloco("mo", 34, 186, 84, 78, "ferro"); T.bloco("mo2", 96, 200, 30, 52, "aco"); for (var i = 0; i < 4; i++) T.cir("pf" + i, 48 + (i % 2) * 34, 200 + (i > 1 ? 48 : 0), 4.5, { class: "pv-m pv-latao" });
      // a barra dobra para cima e para baixo
      function barra(k, a, b, giro) { T.forma(k, U.faixa(a, b, function (u) { var x = a + (b - a) * u, v = (x - X0) / (X1 - X0); return y0 - 9 + osc * A * v * v * (1 - s.q) + (giro ? s.q * (18 + 28 * v) : 0); }, 18), "aco"); }
      if (s.q < 0.03) barra("br", X0, X1); else { barra("b1", X0, 176, false); barra("b2", 181, X1, true); }
      var yp = y0 + osc * A * (1 - s.q) + s.q * 38;
      // o braço que empurra
      T.bloco("rd", 412, 190, 10, 74, "ferro"); T.cir("rv", 417, 200, 25, { class: "pv-m pv-ferro" }); T.cir("rv2", 417, 200, 25, { fill: "url(#pvLuzV)", stroke: "#1d1208", "stroke-width": 2 });
      var ag = (s.fase || 0) * Math.PI * 2; T.lin("bi", 417 + Math.cos(ag) * 14, 200 + Math.sin(ag) * 14, X1 - 4, yp, "#c9a24a", 6, { "stroke-linecap": "round" }); T.cir("p1", 417 + Math.cos(ag) * 14, 200 + Math.sin(ag) * 14, 5, { class: "pv-m pv-latao" }); T.cir("p2", X1 - 4, yp, 6, { class: "pv-m pv-latao" });
      if (s.q < 0.3) { var F = 12 + s.e * 0.34; T.seta("fa", 340, yp - 14 - F, 340, yp - 12, V.FORCA, 4 + s.e * 0.07, { opacity: osc > 0 ? 1 : 0.25 }); T.seta("fb", 340, yp + 14 + F, 340, yp + 12, V.FORCA, 4 + s.e * 0.07, { opacity: osc < 0 ? 1 : 0.25 }); }
      T.lin("l1", 178, y0 - 9 - s.q, 128, 192, "#fff3d0", 1.4, { opacity: 0.7 }); T.lin("l2", 178, y0 - 9, 196, 180, "#fff3d0", 1.4, { opacity: 0.7 });
      T.fim(); pos.passo(dt);
      // ---------- lente: a trinca crescendo ----------
      T2.ini();
      T2.bloco("lf", 60, 20, 180, 176, "ferro"); T2.ret("ar", 60, 20, 180, 34, { fill: "#d9c7a2" });
      var a = 132 * (0.03 + 0.97 * Math.pow(s.D, 1.7)), ab = 2 + 12 * s.D + s.q * 30 + (osc < 0 ? 2 : 0), ini = ris.ligado() ? 14 : 0;
      T2.bloco("lb", 60, 54, 180, 146, "aco");
      if (ini) T2.cam("rs", "M92 54l5 9M118 54l-4 8M182 54l5 10M206 54l-5 7", { stroke: "#20150c", "stroke-width": 2 });
      a = Math.min(146, a + ini); T2.cam("tr", "M" + n1(150 - ab / 2) + " 54L" + n1(147 - ab * 0.2) + " " + n1(54 + a * 0.45) + "L" + n1(153 - ab * 0.12) + " " + n1(54 + a * 0.72) + "L150 " + n1(54 + a) + "L" + n1(154 + ab * 0.16) + " " + n1(54 + a * 0.72) + "L" + n1(150 + ab * 0.24) + " " + n1(54 + a * 0.45) + "L" + n1(150 + ab / 2) + " 54Z", { fill: "#0f0703", stroke: "#fbe7bd", "stroke-width": 0.8 });
      for (i = 1; i < 7; i++) if (a > i * 22) T2.cam("pr" + i, "M" + n1(128 - i * 3) + " " + n1(54 + i * 22) + "q22 9 " + (44 + i * 6) + " 0", { stroke: "rgba(15,7,3,.35)", "stroke-width": 1, fill: "none" });
      if (s.D < 1 && L < Infinity) T2.cir("pt", 150, 54 + a, 7 + 3 * (par ? 0 : Math.sin(t * 6)), { fill: "none", stroke: "#ff5a36", "stroke-width": 2 });
      T2.fim();
      T3.ini(); T3.cir("a1", 150, 108, 86, { fill: "none", stroke: "#7a5326", "stroke-width": 7 }); T3.cir("a2", 150, 108, 82.5, { fill: "none", stroke: "#e2b95a", "stroke-width": 1.4 });
      // curva força × ciclos até romper
      var r = ris.ligado(), pts = [], p2 = []; for (i = 100; i > 25; i -= 1.5) pts.push([Math.min(40, 1000 / (i + 1)), i]); pts.push([40, 25]); if (r) { for (i = 100; i > 12; i -= 1.5) p2.push([Math.min(40, 400 / (i + 1)), i]); p2.push([40, 12]); }
      var cv = [{ pts: pts, cor: r ? "rgba(11,111,122,.35)" : "#0b6f7a", esp: 2.4 }]; if (r) cv.push({ pts: p2, cor: "#c62828", esp: 2.6 });
      cv.push({ pts: [[0, e], [Math.min(40, L === Infinity ? 40 : L), e]], cor: "rgba(199,91,18,.5)", esp: 1.6 }); cv.push({ pts: [[0, e], [Math.min(40, L === Infinity ? no25 : D * L), e]], cor: "#c75b12", esp: 4.5 });
      T3.grafico("gr", 396, 14, 190, 132, { xm: 40, ym: 105, curvas: cv, atual: [Math.min(40, L === Infinity ? no25 : D * L), e], ty: "força (MPa)", tx: "voltas até romper" });
      T3.txt("ct", 256, 40, n + (n === 1 ? " ciclo" : " ciclos"), { class: "pv-t pv-g" }); T3.txt("vd", 256, 64, partiu ? "rompeu!" : L === Infinity ? "não cansa" : "vida gasta: " + Math.round(D * 100) + "%", { class: "pv-t " + (partiu ? "pv-perigo" : L === Infinity ? "pv-bom" : "") });
      T3.fim();
    });
    function fala() {
      var e = +est.value, L = limite(e, ris.ligado());
      m.placar([["Ciclos dados", String(n)], ["Com essa força rompe em", L === Infinity ? "∞ (nunca cansa)" : L + " ciclos"], ["Vida gasta", Math.round(Math.min(1, D) * 100) + "%"]]);
      ba.innerHTML = auto ? "❚❚ Desligar a máquina" : "▶ Ligar a máquina";
      if (partiu) m.diz("perigo", "Rompeu por cansaço no ciclo " + n + ", sem nenhum aviso para quem olhava de longe.");
      else if (L === Infinity) m.diz("ok", "Essa força é tão pequena que a trinca não cresce. Pode girar à vontade.");
      else if (D > 0.6) m.diz("alerta", "Por fora parece inteira, mas a trinca já comeu boa parte da barra.");
      else m.diz("neutro", n ? "Cada ciclo abre a trinca mais um pouquinho." : "Barra nova. Aplique um ciclo ou ligue a máquina.");
    }
    m.aoMudar(function () { var e = +est.value; if (e !== eAntes) { if (partiu) nova(); no25 = 0; eAntes = e; } else if (partiu && s.rAntes !== ris.ligado()) nova(); s.rAntes = ris.ligado(); fala(); });
  }

  // =====================================================================
  // 4.6 — A torre dos três materiais: cada escolha é testada na hora
  // =====================================================================
  function simMateriais(painel) {
    var m = V.cena(painel, {
      id: "4.6", alt: 300, fundo: ["vale", 0, 300],
      prancha: ["XXXIV", "Do mirante, de seus pilares, cabos e telhado, e do material de cada um"],
      intro: "Um mirante precisa de um <b>pilar</b> (que é esmagado), de <b>cabos</b> (que são puxados) e de um <b>telhado</b> (que deve ser leve e atravessar o vão). " +
        "Escolha o material de cada peça, encha de visitantes e chame o vento.",
      missao: "escolha o melhor material para cada uma das três peças e aguente 40 visitantes.",
      estrelas: ["aguente a ventania com 60 visitantes", "ache a montagem mais barata que ainda aguenta 40 visitantes"],
      nota: "Os números de força de cada material são <b>deste modelo</b>, na ordem do real: pedra aguenta muito esmagada e quase nada puxada; aço aguenta dos dois jeitos; corda e madeira são leves. " +
        "O custo é em moedas do reino, só para comparar.",
    });
    var MAT = { pedra: { n: "Pedra", c: "muro", esm: 100, pux: 6, peso: 26, vao: 14, cp: 20, cc: 8, ct: 18 }, madeira: { n: "Madeira", c: "madeira", esm: 34, pux: 40, peso: 6, vao: 60, cp: 16, cc: 12, ct: 14 }, aco: { n: "Aço", c: "aco", esm: 95, pux: 120, peso: 9, vao: 100, cp: 60, cc: 26, ct: 46 }, corda: { n: "Corda", c: "latao", esm: 0, pux: 30, peso: 1, vao: 0, cp: 4, cc: 5, ct: 4 } };
    function op(l) { return l.map(function (k) { return [k, MAT[k].n]; }); }
    var pil = m.escolha({ id: "sr46-pilar", nome: "Pilar", valor: "madeira", opcoes: op(["pedra", "madeira", "aco", "corda"]) });
    var cab = m.escolha({ id: "sr46-cabo", nome: "Cabos", valor: "corda", opcoes: op(["pedra", "madeira", "aco", "corda"]) });
    var tel = m.escolha({ id: "sr46-telhado", nome: "Telhado", valor: "madeira", opcoes: op(["pedra", "madeira", "aco", "corda"]) });
    var gente = m.slider({ id: "sr46-gente", rotulo: "Visitantes", nome: "Visitantes no mirante", min: 0, max: 60, passo: 5, valor: 10, texto: String });
    var venta = 0; m.acao({ id: "sr46-vento", rotulo: "Ventania!" }, function () { venta = m.parado() ? 1 : 3.4; m.som("vento"); fala(); });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { cai: 0 }, caiu = false;
    function conta() {
      var P = MAT[pil.valor()], C = MAT[cab.valor()], TT = MAT[tel.valor()], g = +gente.value, W = venta > 0 ? 1 : 0;
      var peso = 8 + TT.peso + g * 0.8, uP = P.esm ? peso * (1 + 0.15 * W) / P.esm : 9, uC = (6 + g * 0.5 + 34 * W) / C.pux, uT = TT.vao ? (10 + 14 * W) / TT.vao * (tel.valor() === "pedra" ? 1.6 : 1) : 9;
      return { P: P, C: C, TT: TT, g: g, W: W, uP: uP, uC: uC, uT: uT, pior: Math.max(uP, uC, uT), custo: P.cp + C.cc + TT.ct, quem: uP >= uC && uP >= uT ? "pilar" : uC >= uT ? "cabo" : "telhado" };
    }
    function cor(u) { return u > 1 ? "#c62828" : u > 0.75 ? "#d98a1e" : "#3f8a4a"; }
    m.laco(function (t, dt, par) {
      if (venta > 0 && !par) { venta -= dt; if (venta <= 0) { venta = 0; fala(); } else if (Math.random() < 0.8) pos.jogar({ x: 0, y: 40 + Math.random() * 200, n: 2, vx: 540, abre: 0.4, vy: 0, g: 8, vida: 1.1, r: 2, cor: ["#fff", "#9db36b"], op: 0.8 }); }
      var o = conta(), ruim = o.pior > 1; if (ruim && !caiu) { caiu = true; s.v = 0; if (!par) m.som(o.quem === "cabo" ? "estalo" : "pedra"); } if (!ruim) { caiu = false; s.cai = 0; }
      if (ruim && s.cai < 1) { if (par) s.cai = 1; else { s.v = (s.v || 0) + dt * 2.6; s.cai = Math.min(1, s.cai + s.v * dt); if (s.cai >= 1) { m.som("queda"); pos.jogar({ x: 300, y: 234, n: 30, lx: 200, vy: -50, abre: 3, g: 60, vida: 1.5, r: 8, incha: 14, cor: ["#cbb893", "#9f8a66"], op: 0.6 }); } } }
      m.suave(s, "g", o.g, dt); var CH = 236, X = 300, q = s.cai, bal = o.W ? (par ? 6 : Math.sin(t * 5) * 4 + 5) : 0;
      var perdeP = o.uP > 1, perdeC = o.uC > 1 && !perdeP, perdeT = o.uT > 1 && !perdeP && !perdeC, yD = 122 + (perdeP ? q * 88 : 0) + (perdeC ? q * 20 : 0), gi = (perdeC ? q * 14 : 0) + bal * 0.25 + (perdeP ? q * -5 : 0);
      T.ini();
      T.sombra("so", X, CH + 2, 190, 9);
      // pilar
      var wP = pil.valor() === "aco" ? 24 : pil.valor() === "corda" ? 9 : pil.valor() === "pedra" ? 46 : 32, barriga = perdeP ? q * 26 : lim(o.uP, 0, 1) * 3;
      if (pil.valor() === "corda") T.cam("pl", "M" + X + " " + n1(yD) + "C" + (X + 46) + " " + n1(yD + 40) + " " + (X - 46) + " " + n1(CH - 24) + " " + X + " " + CH, { stroke: "#c2a062", "stroke-width": 8, fill: "none" });
      else T.forma("pl", "M" + (X - wP / 2) + " " + n1(yD) + "Q" + n1(X - wP / 2 - barriga) + " " + n1((yD + CH) / 2) + " " + (X - wP / 2 - (perdeP ? q * 10 : 0)) + " " + CH + "H" + (X + wP / 2 + (perdeP ? q * 10 : 0)) + "Q" + n1(X + wP / 2 + barriga * (perdeP && pil.valor() === "madeira" ? -0.4 : 1)) + " " + n1((yD + CH) / 2) + " " + (X + wP / 2) + " " + n1(yD) + "Z", o.P.c + (pil.valor() === "madeira" ? "pe" : ""), null, true);
      if (o.uP > 0.75) T.cam("pt", "M" + (X - 4) + " " + n1((yD + CH) / 2 - 20) + "l6 12-7 10 8 14", { stroke: "#1b0f08", "stroke-width": 2, fill: "none" });
      var G = "rotate(" + n1(gi) + " " + X + " " + n1(yD) + ")";
      // cabos: das pontas do piso até o topo do mastro, e do piso ao chão
      T.bloco("ms", X - 5, yD - 96, 10, 96, "ferro", { transform: G });
      [-1, 1].forEach(function (l) {
        var k = l < 0 ? "a" : "b", solto = perdeC && l > 0 && q > 0.1, esp = { pedra: 11, madeira: 7, aco: 3, corda: 4.5 }[cab.valor()], c = { pedra: "#a79a82", madeira: "#9a6a38", aco: "#8fa3ad", corda: "#caa562" }[cab.valor()];
        if (!solto) { T.lin("cb" + k, X, yD - 92, X + l * 108, yD - 2, "#1b0f08", esp + 2, { transform: G }); T.lin("cc" + k, X, yD - 92, X + l * 108, yD - 2, c, esp, { transform: G, "stroke-dasharray": cab.valor() === "pedra" ? "13 1.5" : cab.valor() === "corda" ? "7 1.2" : null }); }
        else T.cam("cs" + k, "M" + X + " " + n1(yD - 92) + "q22 40 12 82", { stroke: c, "stroke-width": esp, fill: "none" });
        T.cam("tx" + k, solto ? "M0 0" : "M" + (X + l * 60) + " " + n1(yD - 60) + "h0", { stroke: "none" });
      });
      T.bloco("ps", X - 116, yD - 4, 232, 12, "madeira", { transform: G });
      // telhado
      var yT = yD - 98 + (perdeT ? q * 60 : 0), afT = perdeT ? q * 26 : lim(o.uT, 0, 1) * 5;
      if (tel.valor() === "corda") { for (var i = 0; i < 7; i++) T.cam("tl" + i, "M" + (X - 96) + " " + n1(yT + i * 5) + "Q" + X + " " + n1(yT + 34 + i * 7) + " " + (X + 96) + " " + n1(yT + i * 5), { stroke: "#caa562", "stroke-width": 2.6, fill: "none", transform: G }); }
      else T.forma("tl", "M" + (X - 116) + " " + n1(yT + 24) + "Q" + (X - 40) + " " + n1(yT - 4 + afT) + " " + X + " " + n1(yT - 22 + afT) + "Q" + (X + 40) + " " + n1(yT - 4 + afT) + " " + (X + 116) + " " + n1(yT + 24) + "L" + (X + 112) + " " + n1(yT + 34) + "Q" + X + " " + n1(yT + 12 + afT * 1.6) + " " + (X - 112) + " " + n1(yT + 34) + "Z", tel.valor() === "madeira" ? "madeira" : o.TT.c, { transform: G });
      if (perdeT) T.cam("tt", "M" + X + " " + n1(yT - 18 + afT) + "l-5 12 8 8-4 12", { stroke: "#1b0f08", "stroke-width": 3, fill: "none", transform: G });
      [-1, 1].forEach(function (l) { T.bloco("pr" + l, X + l * 96 - 3, yD - 70, 6, 68, "madeirape", { transform: G }); });
      // visitantes
      var ng = Math.round(s.g / 5); for (i = 0; i < 12; i++) if (i < ng) { var gx = X - 92 + (i * 67 + (i % 2) * 9) % 178, gy = yD - 40; T.img("gn" + i, "obr-g" + (i % 6 + 1), gx, gy, 30, 36, { transform: G }); }
      T.fim(); pos.passo(dt);
      T2.ini();
      [["Pilar", o.uP], ["Cabos", o.uC], ["Telhado", o.uT]].forEach(function (b, j) { var y = 26 + j * 30; T2.txt("n" + j, 14, y, b[0]); T2.ret("f" + j, 14, y + 5, 116, 10, { class: "pv-folha", rx: 4 }); T2.ret("c" + j, 15, y + 6, 114 * lim(b[1], 0.02, 1), 8, { fill: cor(b[1]), rx: 3 }); });
      T2.txt("ct", 586, 30, o.custo + " moedas", { "text-anchor": "end", class: "pv-t pv-g" });
      T2.txt("st", 586, 54, ruim ? "Quebrou: " + (o.quem === "cabo" ? "os cabos" : "o " + o.quem) : "De pé", { "text-anchor": "end", class: "pv-t " + (ruim ? "pv-perigo" : "pv-bom") });
      if (o.W) T2.seta("vt", 14, 140, 96, 140, "#3d8fb5", 14);
      T2.fim();
    });
    function pct(u) { return u > 2 ? "não serve" : Math.round(u * 100) + "% do que aguenta"; }
    function fala() {
      var o = conta(); m.placar([["Pilar (esmagado)", pct(o.uP)], ["Cabos (puxados)", pct(o.uC)], ["Telhado (atravessa o vão)", pct(o.uT)]]);
      if (o.uP > 1) m.diz("perigo", pil.valor() === "corda" ? "Corda não fica em pé: ela só sabe ser puxada." : "O pilar não aguentou ser esmagado por tanto peso.");
      else if (o.uC > 1) m.diz("perigo", cab.valor() === "pedra" ? "Cabo de pedra: puxada, a pedra se separa como biscoito." : "Os cabos arrebentaram" + (o.W ? " com a ventania." : "."));
      else if (o.uT > 1) m.diz("perigo", tel.valor() === "corda" ? "Telhado de corda não cobre nada: vira rede." : "O telhado de pedra é pesado e racha embaixo ao atravessar o vão.");
      else m.diz(o.pior > 0.75 ? "alerta" : "ok", o.pior > 0.75 ? "De pé, mas uma das peças está quase no limite." : "Cada material no trabalho que sabe fazer.");
      var bom = o.pior <= 1;
      if (bom && !o.W && o.g >= 40 && (pil.valor() === "pedra" || pil.valor() === "aco") && cab.valor() === "aco" && tel.valor() !== "pedra") m.estrela(0, "Pedra para esmagar, aço para puxar, coisa leve para cobrir: não existe material melhor, existe material certo.");
      if (bom && o.W && o.g === 60) m.estrela(1, "Aguentou! O vento puxa os cabos com muito mais força do que os visitantes.");
      if (bom && !o.W && o.g >= 40 && o.custo === 39) m.estrela(2, "Pilar de pedra, cabos de corda e telhado de madeira: 39 moedas. Só não chame a ventania.");
    }
    m.aoMudar(function () { venta = 0; fala(); });
  }

  V.registrar({ "4.1": simPassos, "4.2": simEncolhe, "4.4": simCansaco, "4.6": simMateriais });
})();
