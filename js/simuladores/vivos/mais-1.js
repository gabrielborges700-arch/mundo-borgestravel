/**
 * vivos/mais-1.js — os que tinham poucos controles, refeitos (1.2, 1.3 e 2.6)
 * 1.2 De que lado vai o aço, na viga e na marquise ·
 * 1.3 As armações de pinos que tombam ou travam · 2.6 A mesa que treme, com três torres.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 1.3 — Armações de barras com pinos: cada pino é uma massa, cada barra
  // uma mola muito dura. O computador anda no tempo e a armação cai sozinha.
  // =====================================================================
  var FORMAS = {
    triangulo: { nome: "O triângulo", nos: [[0, 0], [190, 0], [95, -164]], topo: 2, extras: [], precisa: 0 },
    quadrado: { nome: "O quadrado", nos: [[0, 0], [160, 0], [160, -160], [0, -160]], topo: 3, extras: [[0, 2], [1, 3]], precisa: 1 },
    casa: { nome: "A casinha", nos: [[0, 0], [170, 0], [170, -105], [85, -178], [0, -105]], topo: 4, extras: [[0, 2], [4, 2], [1, 4]], precisa: 2 },
    hexagono: { nome: "O hexágono", nos: [[0, 0], [104, 0], [156, -90], [104, -180], [0, -180], [-52, -90]], topo: 4, extras: [[0, 2], [5, 2], [5, 3], [1, 5]], precisa: 3 },
  };
  function simArmacao(painel) {
    var m = V.cena(painel, {
      id: "1.3", alt: 300, fundo: ["obra-celeiro", 0, 300],
      prancha: ["XI", "Do quadrado que vira losango e do triângulo que não cede"],
      intro: "Barras de madeira presas por <b>pinos</b>, juntas que deixam girar. Escolha a armação, empurre e veja se ela aguenta. " +
        "Se tombar, ponha barras extras por dentro. Elas podem ser de pau, que puxa e empurra, ou de <b>corda</b>, que só sabe puxar.",
      missao: "trave o quadrado com uma barra só e empurre com força 10.",
      estrelas: ["trave o hexágono com o menor número de barras e empurre com força 10", "trave o quadrado só com cordas, com força 10 de um lado e do outro"],
      nota: "O movimento é calculado de verdade, pino por pino e barra por barra. O que é <b>deste modelo</b>: os pinos têm um pouco de atrito, por isso um empurrão fraco só entorta em vez de derrubar, e a força vai de 0 a 10 sem unidade.",
    });
    var forma = m.escolha({ id: "sr13-forma", nome: "Armação", valor: "quadrado", opcoes: [["triangulo", "Triângulo"], ["quadrado", "Quadrado"], ["casa", "Casinha"], ["hexagono", "Hexágono"]] });
    var extra = m.slider({ id: "sr13-barras", rotulo: "Barras extras", nome: "Barras extras por dentro", min: 0, max: 4, valor: 0, texto: function (v) { return v === 0 ? "nenhuma" : String(v); } });
    var forca = m.slider({ id: "sr13-forca", rotulo: "Empurrão", nome: "Empurrão no canto de cima, de 0 a 10", min: 0, max: 10, valor: 3, texto: function (v) { return v + " de 10"; } });
    var peso = m.slider({ id: "sr13-peso", rotulo: "Peso em cima", nome: "Peso em cima, de 0 a 5 sacos", min: 0, max: 5, valor: 0, texto: function (v) { return v === 0 ? "nada" : v === 1 ? "1 saco" : v + " sacos"; } });
    var corda = m.chave({ id: "sr13-corda", rotulo: "Extras de corda" });
    var outro = m.chave({ id: "sr13-lado", rotulo: "Empurrar do outro lado" });
    var chute = 0; m.acao({ id: "sr13-tranco", rotulo: "Dar um tranco" }, function () { chute = 1; m.som("golpe"); });
    var K = 4000, KW = 6, BASE = 262, s = null, T = m.tela(), pos = m.particulas(), T2 = m.tela(), lados = {}, atual = null;
    function monta(o) {
      var F = FORMAS[o.f], n = F.nos.length, b = [], k;
      for (k = 0; k < n; k++) b.push([k, (k + 1) % n, "pau"]);
      F.extras.slice(0, o.n).forEach(function (e) { b.push([e[0], e[1], o.corda ? "corda" : "extra"]); });
      var e = { F: F, x: F.nos.map(function (q) { return q.slice(); }), v: F.nos.map(function () { return [0, 0]; }), b: b, fraco: [] };
      for (k = 0; k < n; k++) for (var j = k + 1; j < n; j++) if (!b.some(function (q) { return (q[0] === k && q[1] === j) || (q[0] === j && q[1] === k); })) e.fraco.push([k, j]);
      e.b.concat(e.fraco).forEach(function (q) { q.L = Math.hypot(F.nos[q[0]][0] - F.nos[q[1]][0], F.nos[q[0]][1] - F.nos[q[1]][1]); q.N = 0; });
      e.alto = Math.min.apply(null, F.nos.map(function (q) { return q[1]; })); return e;
    }
    function topos(F) { return F.nos.map(function (q, i) { return i; }).filter(function (i) { return F.nos[i][1] < -20 && F.nos[i][1] <= Math.min.apply(null, F.nos.map(function (q) { return q[1]; })) + 1; }); }
    function alvo(e, o) { return o.lado < 0 ? (o.f === "quadrado" ? 2 : o.f === "casa" ? 2 : o.f === "hexagono" ? 3 : 2) : e.F.topo; }
    function anda(e, o, h) {
      var n = e.x.length, a = e.x.map(function () { return [0, 130]; }), tp = topos(e.F);
      function mola(q, k, c, so) { var A = e.x[q[0]], B = e.x[q[1]], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, vr = (e.v[q[1]][0] - e.v[q[0]][0]) * ux + (e.v[q[1]][1] - e.v[q[0]][1]) * uy, N = k * (l - q.L); if (so && N <= 0) { q.N = 0; return; } q.N = N; N += c * vr; a[q[0]][0] += N * ux; a[q[0]][1] += N * uy; a[q[1]][0] -= N * ux; a[q[1]][1] -= N * uy; }
      e.b.forEach(function (q) { mola(q, K, 26, q[2] === "corda"); }); e.fraco.forEach(function (q) { mola(q, KW, 0.5); });
      a[alvo(e, o)][0] += o.lado * o.F * 60; tp.forEach(function (i) { a[i][1] += o.P * 55 / tp.length; });
      for (var i = 2; i < n; i++) { e.v[i][0] = (e.v[i][0] + a[i][0] * h) * (1 - 1.6 * h); e.v[i][1] = (e.v[i][1] + a[i][1] * h) * (1 - 1.6 * h); e.x[i][0] += e.v[i][0] * h; e.x[i][1] += e.v[i][1] * h; if (e.x[i][1] > -5) { e.x[i][1] = -5; e.v[i][1] *= -0.1; e.v[i][0] *= 0.9; } }
    }
    // assenta: solta a armação e espera ela parar (serve para julgar e para a imagem parada)
    function assenta(o) { var e = monta(o); for (var i = 0; i < 2600; i++) anda(e, o, 1 / 420); var t = topos(e.F), d = 0; t.forEach(function (i) { d = Math.max(d, Math.hypot(e.x[i][0] - e.F.nos[i][0], e.x[i][1] - e.F.nos[i][1])); }); e.anda = d; e.caiu = Math.min.apply(null, e.x.map(function (q) { return q[1]; })) > e.alto * 0.62; e.firme = d < 6; return e; }
    function ler() { var f = forma.valor(); return { f: f, n: Math.min(+extra.value, FORMAS[f].extras.length), F: +forca.value, P: +peso.value, corda: corda.ligado(), lado: outro.ligado() ? -1 : 1 }; }
    m.laco(function (t, dt, par) {
      var o = atual || (atual = ler()), ch = [o.f, o.n, o.corda].join();
      if (par) { s = assenta(o); s.ch = ch; } else {
        if (!s || s.ch !== ch) { s = monta(o); s.ch = ch; }
        if (chute) { s.v[alvo(s, o)][0] += o.lado * 420; chute = 0; }
        var nn = Math.max(1, Math.round(dt * 420)); for (var i = 0; i < nn; i++) anda(s, o, dt / nn);
      }
      var larg = o.f === "hexagono" ? 104 : s.F.nos[1][0], X0 = 300 - larg / 2, P = function (i) { return [X0 + s.x[i][0], BASE + s.x[i][1]]; };
      T.ini(); T.sombra("so", 300 + (s.x[s.F.topo][0] - s.F.nos[s.F.topo][0]) * 0.4, BASE + 10, larg * 0.7 + 30, 8);
      // o lugar de onde saiu
      T.cam("fan", U.linha(s.F.nos.map(function (q) { return [X0 + q[0], BASE + q[1]]; })) + "Z", { fill: "none", stroke: "#fff8e6", "stroke-width": 1.6, "stroke-dasharray": "6 5", opacity: 0.8 });
      T.bloco("ba", X0 - 34, BASE + 5, larg + 68, 13, "pedra", { rx: 2 });
      function barra(k, A, B, tipo, N) {
        var dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, w = tipo === "corda" ? 2.4 : tipo === "extra" ? 5.5 : 7.5, px = -dy / l * w, py = dx / l * w;
        if (tipo === "corda") { var fr = N > 1 ? 0 : 16; T.cam(k, "M" + n1(A[0]) + " " + n1(A[1]) + "Q" + n1((A[0] + B[0]) / 2) + " " + n1((A[1] + B[1]) / 2 + fr) + " " + n1(B[0]) + " " + n1(B[1]), { fill: "none", stroke: N > 1 ? "#b3372c" : "#9c7a45", "stroke-width": 4.5, "stroke-dasharray": "7 2" }); return; }
        var d = "M" + n1(A[0] + px) + " " + n1(A[1] + py) + "L" + n1(B[0] + px) + " " + n1(B[1] + py) + "L" + n1(B[0] - px) + " " + n1(B[1] - py) + "L" + n1(A[0] - px) + " " + n1(A[1] - py) + "Z";
        T.forma(k, d, Math.abs(dy) > Math.abs(dx) ? "vigape" : "viga", { stroke: "#3a2413", "stroke-width": 1 });
        T.cam(k + "c", d, { fill: N > 0 ? V.TRACAO : V.COMPRESSAO, opacity: lim(Math.abs(N) / 900, 0, 0.62), stroke: "none" });
      }
      s.b.forEach(function (q, i) { barra("b" + i, P(q[0]), P(q[1]), q[2], q.N); });
      s.x.forEach(function (q, i) { var c = P(i); T.cir("p" + i, c[0], c[1], 7.5, { class: "pv-m pv-ferro", stroke: "#22170d", "stroke-width": 1.2 }); T.cir("q" + i, c[0] - 2, c[1] - 2, 2.2, { fill: "#fff", opacity: 0.6 }); });
      var tp = topos(s.F), c0 = P(tp[0]), c1 = P(tp[tp.length - 1]), mx = (c0[0] + c1[0]) / 2, my = (c0[1] + c1[1]) / 2, gi = tp.length > 1 ? Math.atan2(c0[1] - c1[1], c0[0] - c1[0]) * 180 / Math.PI : 0;
      for (var j = 0; j < o.P; j++) T.img("sc" + j, "saco", mx - 17 + (j % 3 - 1) * 25 * (o.P > 1 ? 1 : 0) + (j > 2 ? 12 : 0), my - 34 - (j > 2 ? 21 : 0), 34, 29, { transform: "rotate(" + n1(gi) + " " + n1(mx) + " " + n1(my) + ")" });
      if (o.F) { var a = P(alvo(s, o)), L = 20 + o.F * 8; T.seta("f", a[0] - o.lado * (L + 12), a[1], a[0] - o.lado * 12, a[1], V.FORCA, 6 + o.F * 0.8); }
      T.fim(); pos.passo(dt);
      var alt = Math.min.apply(null, s.x.map(function (q) { return q[1]; })), noChao = alt > s.alto * 0.4;
      if (noChao && !s.bateu) { s.bateu = true; if (!par) { m.som("queda"); pos.jogar({ x: 300 + o.lado * 120, y: BASE, n: 16, lx: 200, vy: -46, abre: 3, g: 60, vida: 1.2, r: 7, incha: 14, cor: ["#c9b28a", "#a98f66"], op: 0.5 }); } }
      T2.ini(); T2.ret("lf", 12, 12, 152, 44, { class: "pv-folha", rx: 3 });
      T2.ret("l1", 22, 21, 16, 8, { fill: V.TRACAO }); T2.txt("t1", 45, 29, "barra puxada", { class: "pv-t pv-mini" }); T2.ret("l2", 22, 39, 16, 8, { fill: V.COMPRESSAO }); T2.txt("t2", 45, 47, "barra apertada", { class: "pv-t pv-mini" });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = atual = ler(), F = FORMAS[o.f], e = assenta(o); m.mostra(extra, F.extras.length > 0); m.mostra(corda.el || painel.querySelector("#sr13-corda"), F.extras.length > 0 && o.n > 0);
      if (+extra.max !== F.extras.length && F.extras.length) { extra.max = F.extras.length; if (+extra.value > F.extras.length) extra.value = F.extras.length; }
      var pior = 0; e.b.forEach(function (q) { if (Math.abs(q.N) > Math.abs(pior)) pior = q.N; });
      m.placar([["Barras extras", o.n + (o.corda && o.n ? " de corda" : "")], ["O topo andou", e.caiu ? "caiu" : e.firme ? "quase nada" : fmt(e.anda / 1.6, 0) + "% da altura"], ["Barra mais carregada", e.caiu || Math.abs(pior) < 20 ? "nenhuma" : pior > 0 ? "puxada" : "apertada"]]);
      if (!o.F && !o.P) m.diz("neutro", F.nome + " está de pé, sem ninguém mexendo. Empurre!");
      else if (e.caiu) m.diz("perigo", F.nome + " foi ao chão. As barras nem quebraram: foram os cantos que giraram.");
      else if (!e.firme) m.diz("alerta", F.nome + " entortou. " + (o.corda && o.n ? "A corda afrouxou: ela não sabe empurrar." : "Falta barra por dentro para os cantos não girarem."));
      else m.diz("ok", o.n > F.precisa ? "Firme, e com barra de sobra." : F.precisa ? "Travou! Com as barras extras, tudo virou triângulo." : "O triângulo não muda de forma sem esticar uma barra.");
      if (e.firme && o.F >= 10) {
        if (o.f === "quadrado" && o.n === 1) m.estrela(0, "Não tomba! Uma diagonal parte o quadrado em dois triângulos. Por isso toda treliça é uma fileira deles.");
        if (o.f === "hexagono" && o.n === 3) m.estrela(1, "Três! A conta é sempre a mesma: número de lados menos três.");
        if (o.f === "quadrado" && o.corda && o.n === 2) { lados[o.lado] = 1; if (lados[1] && lados[-1]) m.estrela(2, "Duas cordas em X: quando uma afrouxa, a outra puxa. É assim que se travam torres e galpões de aço."); }
      }
    });
  }

  // =====================================================================
  // 2.6 — Mesa vibratória: três torres, cada uma com o seu ritmo
  // =====================================================================
  function simMesa(painel) {
    var m = V.cena(painel, {
      id: "2.6", alt: 300, fundo: ["oficina", 0, 300],
      prancha: ["XLI", "Da mesa que treme e da torre que entra na dança"],
      intro: "Na mesa vibratória, o chão vai e volta. Cada torre tem um <b>ritmo preferido</b>: as altas são lentas, as baixas são rápidas. " +
        "Quando o chão acerta o ritmo de uma delas, ela balança cada vez mais. É a <b>ressonância</b>. Se balançar demais, desaba.",
      missao: "ache o ritmo que faz o topo da torre de 20 andares balançar mais de 6 vezes o vaivém do chão.",
      estrelas: ["derrube só a torre do meio e deixe as outras duas de pé", "no mesmo ritmo e com a mesma força, salve a torre do meio com amortecedores"],
      nota: "Os ritmos são os do prédio de verdade, pela regra de bolso “andares ÷ 10 = segundos de cada vaivém”; numa maquete eles mudam com o tamanho. Cada torre está simplificada num só movimento, com 5% de amortecimento (15% com os amortecedores). " +
        "O ponto em que a torre desaba (topo andando mais de 1/50 da altura) é <b>deste modelo</b>.",
    });
    var ritmo = m.slider({ id: "sp26-ritmo", rotulo: "Cada vaivém do chão dura", nome: "Duração de cada vaivém do chão, em segundos", min: 0.3, max: 3, passo: 0.1, valor: 0.7, texto: function (v) { return fmt(v, 1) + " s"; } });
    var forca = m.slider({ id: "sp26-forca", rotulo: "O chão anda", nome: "Quanto o chão anda para cada lado, em centímetros", min: 1, max: 20, valor: 4, texto: function (v) { return v + " cm para cada lado"; } });
    var amort = m.chave({ id: "sp26-amortecedor", rotulo: "Pôr amortecedores" });
    var tipo = m.escolha({ id: "sp26-tipo", nome: "O tremor", valor: "igual", opcoes: [["igual", "Sempre no mesmo ritmo"], ["bagunca", "Terremoto de verdade"]] });
    m.acao({ id: "sp26-erguer", rotulo: "Erguer tudo de novo" }, function () { TT.forEach(zera); fala(); });
    var TT = [{ n: 5, x: 74, l: 58 }, { n: 10, x: 190, l: 62 }, { n: 20, x: 312, l: 66 }], BASE = 246, AND = 9.6, T = m.tela(), pos = m.particulas(), T2 = m.tela(), fase = 0, relogio = 0, s = {}, meio = null;
    function zera(t) { t.q = 0; t.v = 0; t.cai = 0; t.caiu = false; t.pico = 0; } TT.forEach(zera);
    function resp(n, P, z) { var r = (n / 10) / P, a = 1 - r * r, b = 2 * z * r; return [r * r / Math.hypot(a, b), Math.atan2(b, a)]; }
    function z() { return amort.ligado() ? 0.15 : 0.05; }
    var ONDAS = [[0.45, 0.8, 1], [0.8, 1, 0], [1.3, 0.8, 2.1], [2.1, 0.9, 4], [0.6, 0.6, 5]];
    function chao(t, A, P) { // posição e aceleração do chão (cm)
      if (tipo.valor() === "igual") { var w = 2 * Math.PI / P; return [A * Math.sin(w * t), -A * w * w * Math.sin(w * t)]; }
      var env = 0.35 + 0.65 * Math.pow(Math.sin(t * Math.PI / 14), 2), x = 0, a = 0; ONDAS.forEach(function (o) { var w = 2 * Math.PI / (o[0] * (0.5 + P / 2.4)), y = A * 0.5 * o[1] * Math.sin(w * t + o[2]); x += y * env; a -= y * w * w * env; }); return [x, a];
    }
    function limite(t) { return t.n * 3 * 100 / 50; } // cm
    function pior(t, A, P, zz) { // maior balanço do topo em relação à base (cm)
      if (tipo.valor() === "igual") return resp(t.n, P, zz)[0] * A;
      var q = 0, v = 0, w = 2 * Math.PI / (t.n / 10), p = 0, h = 0.004; for (var k = 0; k < 4000; k++) { v += (-w * w * q - 2 * zz * w * v - chao(k * h, A, P)[1]) * h; q += v * h; p = Math.max(p, Math.abs(q)); } return p;
    }
    function ESC(A) { return 5.2; }
    m.laco(function (t, dt, par) {
      var P = +ritmo.value, A = +forca.value, zz = z(), h = 1 / 400, g, E = 0.62;
      if (par) TT.forEach(function (o) { o.caiu = pior(o, A, P, zz) > limite(o); o.cai = o.caiu ? 1 : 0; o.q = o.caiu ? 0 : pior(o, A, P, zz); });
      else { for (var k = 0; k < Math.round(dt / h); k++) { relogio += h; g = chao(relogio, A, P)[1]; TT.forEach(function (o) { if (o.caiu) return; var w = 2 * Math.PI / (o.n / 10); o.v += (-w * w * o.q - 2 * zz * w * o.v - g) * h; o.q += o.v * h; o.pico = Math.max(o.pico * (1 - h * 0.25), Math.abs(o.q)); if (Math.abs(o.q) > limite(o)) { o.caiu = true; o.lado = o.q > 0 ? 1 : -1; m.som("queda"); fala(); } }); } }
      var gx = par ? 0 : chao(relogio, A, P)[0] * E * 1.6;
      T.ini(); T.sombra("so", 194, BASE + 34, 200, 7);
      [40, 194, 348].forEach(function (x, i) { T.cir("r" + i, x + gx * 0.5, BASE + 22, 9, { class: "pv-m pv-ferro", stroke: "#1f140b", "stroke-width": 1.2 }); T.lin("ra" + i, x + gx * 0.5, BASE + 22, x + gx * 0.5 + 8 * Math.cos(gx / 9), BASE + 22 + 8 * Math.sin(gx / 9), "#d8c79a", 1.6); });
      T.bloco("me", 12 + gx, BASE, 364, 13, "aco", { rx: 2 });
      TT.forEach(function (o, i) {
        if (o.caiu && o.cai < 1) { o.cai = Math.min(1, o.cai + dt * 1.5); pos.jogar({ x: o.x + gx, y: BASE - 6, n: 3, lx: o.l + 20, vy: -50, abre: 3, g: 60, vida: 1.2, r: 6, incha: 14, cor: ["#b9b2a4", "#8f8878"], op: 0.5 }); }
        var H = AND * o.n * (o.n === 20 ? 0.98 : 1), topo = lim(o.q * E * 1.6, -70, 70), kk = o.caiu ? 1 - 0.86 * o.cai * o.cai : 1, xs = [], N = o.n;
        for (var k = 0; k <= N; k++) { var u = k / N; xs.push([o.x + gx + (o.caiu ? Math.sin(k * 7.3 + i) * 12 * o.cai + (o.lado || 1) * 16 * u * o.cai : topo * Math.pow(u, 1.3)), BASE - H * u * kk]); }
        var c = "M" + xs.map(function (q) { return n1(q[0] - o.l / 2) + " " + n1(q[1]); }).join("L") + "L" + xs.slice().reverse().map(function (q) { return n1(q[0] + o.l / 2) + " " + n1(q[1]); }).join("L") + "Z";
        T.forma("v" + i, c, "vidro", { opacity: o.caiu ? 1 - o.cai : 0.92 }, true);
        [-1, -0.33, 0.33, 1].forEach(function (f, j) { T.cam("c" + i + j, U.linha(xs.map(function (q) { return [q[0] + f * (o.l / 2 - 2), q[1]]; })), { fill: "none", stroke: Math.abs(f) === 1 ? "#59636b" : "#76828b", "stroke-width": Math.abs(f) === 1 ? 4 : 2, opacity: o.caiu ? 1 - o.cai : 1 }); });
        for (k = 1; k <= N; k++) T.bloco("l" + i + "_" + k, xs[k][0] - o.l / 2 - 3, xs[k][1] - 1.8, o.l + 6, o.caiu ? 4.4 : 3.6, "concreto", o.caiu ? { transform: "rotate(" + n1(Math.sin(k * 5.1) * 9 * o.cai) + " " + n1(xs[k][0]) + " " + n1(xs[k][1]) + ")" } : { transform: "" });
        if (amort.ligado() && !o.caiu) for (k = 0; k < N; k += o.n > 9 ? 2 : 1) { var a = xs[k], b = xs[Math.min(N, k + (o.n > 9 ? 2 : 1))]; T.lin("d" + i + "_" + k, a[0] - o.l / 2 + 4, a[1], b[0] + o.l / 2 - 4, b[1], "#e0a02a", 3); T.cir("dd" + i + "_" + k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 3, { fill: "#8a5a12" }); }
        var ra = o.caiu ? 9 : pior2(o); T.txt("n" + i, o.x, BASE + 48, o.n + " andares", { "text-anchor": "middle", class: "pv-t pv-mini pv-claro" });
        if (!o.caiu) { var c0 = Math.min(1, Math.abs(o.q) / limite(o)); T.cam("ri" + i, U.linha(xs), { fill: "none", stroke: "#d32f2f", "stroke-width": 6, opacity: lim(c0 * 0.8 - 0.1, 0, 0.7) }); }
      });
      m.suave(s, "gx", gx, dt, 0.01); T.seta("sg", 194, BASE + 6.5, 194 + lim(gx, -26, 26) * 1.5 || 194, BASE + 6.5, V.FORCA, 6); T.fim(); pos.passo(dt);
      // ---------- quem dança em cada ritmo ----------
      T2.ini(); var cores = ["#2f7d4f", "#0b6f7a", "#7a3f8f"], cur = TT.map(function (o, i) { var pts = []; for (var k = 0; k <= 70; k++) { var p = 0.3 + 2.7 * k / 70; pts.push([p - 0.3, Math.min(10.4, resp(o.n, p, zz)[0])]); } return { pts: pts, cor: cores[i], esp: 2.6 }; });
      T2.grafico("g", 408, 14, 180, 150, { xm: 2.7, ym: 10.5, curvas: cur, ty: "quantas vezes o chão", tx: "duração do vaivém" });
      var px = 421 + (P - 0.3) / 2.7 * 158; T2.lin("gp", px, 30, px, 149, V.FORCA, 2.4, { "stroke-dasharray": "5 3", opacity: tipo.valor() === "igual" ? 1 : 0.25 });
      T2.ret("qf", 408, 172, 180, 92, { class: "pv-folha", rx: 3 });
      TT.forEach(function (o, i) { var y = 190 + i * 27, f = pior(o, A, P, zz) / limite(o); T2.txt("qa" + i, 417, y + 4, String(o.n), { class: "pv-t pv-g", fill: cores[i], style: "fill:" + cores[i] }); T2.ret("qb" + i, 442, y - 7, 136, 13, { fill: "rgba(74,51,32,.18)", rx: 2 }); T2.ret("qc" + i, 442, y - 7, lim(f, 0.01, 1) * 136, 13, { fill: o.caiu || f > 1 ? "#c62828" : cores[i], rx: 2 }); T2.txt("qd" + i, 574, y + 4, o.caiu || f > 1 ? "desaba" : fmt(pior(o, A, P, zz), 0) + " cm", { "text-anchor": "end", class: "pv-t pv-mini" }); });
      T2.fim();
    });
    function pior2() { return 0; }
    var chAntes = "";
    function fala() {
      var P = +ritmo.value, A = +forca.value, zz = z(), R = TT.map(function (o) { return pior(o, A, P, zz) / A; }), cai = TT.map(function (o, i) { return R[i] * A > limite(o); }), igual = tipo.valor() === "igual", k = R.indexOf(Math.max.apply(null, R));
      m.placar(TT.map(function (o, i) { return ["Torre de " + o.n, cai[i] ? "desaba" : "topo balança " + fmt(R[i], 1) + " vezes o chão"]; }));
      if (cai.some(Boolean)) m.diz("perigo", "Desaba a torre de " + TT.filter(function (o, i) { return cai[i]; }).map(function (o) { return o.n; }).join(" e a de ") + " andares: o balanço passou do que os pilares aguentam.");
      else if (R[k] >= 5) m.diz("perigo", "Ressonância! O chão acertou o ritmo da torre de " + TT[k].n + " andares: o topo balança " + fmt(R[k], 0) + " vezes mais que o chão.");
      else if (R[k] >= 2) m.diz("alerta", "A torre de " + TT[k].n + " andares está começando a dançar.");
      else m.diz("ok", "Nenhuma torre entrou no ritmo do chão: todas balançam pouco.");
      if (igual && R[2] > 6) m.estrela(0, "A torre alta é lenta: ela só entra na dança com um vaivém demorado, de uns 2 segundos. Terremoto igual, prédios diferentes, estrago diferente.");
      if (igual && cai[1] && !cai[0] && !cai[2]) { meio = P + "|" + A; m.estrela(1, "Isso acontece de verdade: num mesmo terremoto, prédios de certa altura caem e os vizinhos ficam."); }
      if (igual && amort.ligado() && meio === P + "|" + A && !cai[1]) m.estrela(2, "O amortecedor gasta a energia do balanço em calor, como o do carro, e a torre não chega a embalar.");
    }
    m.aoMudar(function () { var c = [ritmo.value, forca.value, amort.ligado(), tipo.valor()].join(); if (c !== chAntes) { chAntes = c; TT.forEach(function (o) { if (o.caiu) zera(o); }); } fala(); });
  }

  // =====================================================================
  // 1.2 — De que lado vai o aço: a viga e a marquise, com a seção à vista
  // Momento: viga de 4 m, q·L²÷8; marquise de 2 m, q·L²÷2 (dão o mesmo, 2q).
  // Trinca: 2,5 MPa · b·h²÷6. Quebra: As · 500 MPa · 0,9d, com d = h − 4 cm.
  // =====================================================================
  function simArmadura(painel) {
    var m = V.cena(painel, {
      id: "1.2", alt: 300, fundo: ["obra", 0, 300],
      prancha: ["XL", "Do aço que mora do lado que estica"],
      intro: "O concreto aguenta muito aperto e pouquíssimo puxão. Por isso o aço vai do lado que <b>estica</b>. Na viga apoiada nas duas pontas, estica embaixo. " +
        "E na marquise, presa numa ponta só? Empilhe tijolos e veja onde a trinca nasce. No canto, a peça cortada mostra as barras lá dentro.",
      missao: "faça a viga e a marquise segurarem 18 kN por metro, uma de cada vez.",
      estrelas: ["segure 40 kN por metro na marquise", "faça a peça quebrar de repente mesmo com o aço do lado certo: barra de menos numa peça alta"],
      nota: "Vale para a peça <b>deste modelo</b>: 20 cm de largura, barras de 10 mm, concreto que trinca com 2,5 MPa e aço que escoa com 500 MPa, sem os coeficientes de segurança da norma. " +
        "O quanto a peça verga está aumentado. O lado que estica é de verdade: numa marquise de verdade, aço só embaixo não segura nada. E a norma exige um mínimo de aço justamente para a peça avisar antes de cair.",
    });
    var peca = m.escolha({ id: "sp12-peca", nome: "Peça", valor: "viga", opcoes: [["viga", "Viga"], ["marquise", "Marquise"]] });
    var aco = m.escolha({ id: "sp12-aco", nome: "Aço", valor: "sem", opcoes: [["sem", "Sem aço"], ["cima", "Em cima"], ["baixo", "Embaixo"]] });
    var carga = m.slider({ id: "sp12-carga", rotulo: "Carga espalhada", nome: "Carga espalhada, em quilonewtons por metro", min: 0, max: 40, valor: 4, texto: function (v) { return v + " kN/m"; } });
    var alt = m.slider({ id: "sp12-altura", rotulo: "Altura da peça", nome: "Altura da peça, em centímetros", min: 25, max: 60, passo: 5, valor: 40, texto: function (v) { return v + " cm"; } });
    var bar = m.slider({ id: "sp12-barras", rotulo: "Barras de aço", nome: "Número de barras de 10 milímetros", min: 1, max: 5, valor: 3, texto: function (v) { return v + (v === 1 ? " barra" : " barras"); } });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = {}, feito = {}, CH = 268, K = 112, fino = { stroke: "#2b2118", "stroke-width": 1 };
    function conta() {
      var viga = peca.valor() === "viga", q = +carga.value, h = +alt.value, n = +bar.value, onde = aco.valor(), M = 2 * q, Mr = 2500 * 0.2 * h * h / 1e4 / 6, Mu = n * 0.785 * 50 * 0.9 * (h - 4) / 100, certo = onde === (viga ? "baixo" : "cima");
      var tr = M > Mr; return { viga: viga, q: q, h: h, n: n, onde: onde, M: M, Mr: Mr, Mu: Mu, certo: certo, trinca: tr, quebra: tr && (!certo || M > Mu), pouco: Mu < Mr };
    }
    m.laco(function (t, dt, par) {
      var o = conta(), lado = o.viga ? 1 : -1, tipo = o.viga ? "v" : "m"; if (s.tipo !== tipo) { s.tipo = tipo; s.q = 0; s.fl = 0; s.caiu = 0; }
      if (o.quebra && !s.caiu) { s.caiu = 1; if (!par) { m.som("queda"); pos.jogar({ x: o.viga ? 300 : 176, y: 150, n: 34, lx: 30, vy: -70, abre: 4, g: 330, vida: 1.1, r: 4, cor: ["#c9c4b6", "#a39e92", "#e3decf"], chao: CH }); } } if (!o.quebra) s.caiu = 0;
      var q = m.suave(s, "q", o.quebra ? 1 : 0, dt, o.quebra ? 0.14 : 0.2), H = m.suave(s, "H", o.h / 100 * K, dt), cg = m.suave(s, "cg", o.q, dt, 0.18), Y = 158, x0 = o.viga ? 300 - 2 * K : 150, x1 = o.viga ? 300 + 2 * K : 150 + 2 * K;
      var uso = o.certo && o.trinca ? lim(o.M / o.Mu, 0, 1) : 0, fl = m.suave(s, "fl", o.quebra ? 0 : (o.trinca ? 8 + 26 * uso : 6 * lim(o.M / o.Mr, 0, 1)) * Math.pow(40 / o.h, 0.7), dt, 0.18);
      var ey = function (u) { return Y + (o.viga ? fl * (3 * Math.min(u, 1 - u) - 4 * Math.pow(Math.min(u, 1 - u), 3)) : fl * u * u * (6 - 4 * u + u * u) / 3); }, X = function (u) { return x0 + (x1 - x0) * u; };
      T.ini(); T.sombra("sb", (x0 + x1) / 2, CH + 3, (x1 - x0) / 2 + 20, 8);
      if (o.viga) [x0 + 12, x1 - 12].forEach(function (x, i) { T.bloco("ap" + i, x - 17, Y + H / 2, 34, CH - Y - H / 2, "pedra", fino); });
      else { T.bloco("pa", 44, 24, 106, CH - 24, "muro", fino); T.ret("pt", 74, CH - 86, 46, 86, { fill: "#4a2f18", stroke: "#2b2118", "stroke-width": 1.4, rx: 3 }); T.cir("mc", 112, CH - 42, 2.6, { fill: "#d9b45a" }); }
      // quem está embaixo sai de lá quando a peça começa a trincar
      var foge = m.suave(s, "foge", o.quebra ? 1 : o.trinca ? 0.55 : 0, dt, 0.25); T.img("ge", "obr-g4", (o.viga ? 262 : 232) + foge * (o.viga ? 330 : 250), CH - 60, 50, 62);
      var ang = o.viga ? Math.min(24, Math.asin(lim((CH - Y - H * 0.7) / (2 * K), 0, 1)) * 57.3) : Math.asin(lim((CH - Y - H / 2 - 4) / (2 * K), 0, 1)) * 57.3, partes = q < 0.02 ? [[0, 1, null]] : o.viga ? [[0, 0.5, "rotate(" + n1(ang * q) + " " + n1(x0 + 12) + " " + n1(Y + H / 2) + ")"], [0.5, 1, "rotate(" + n1(-ang * q) + " " + n1(x1 - 12) + " " + n1(Y + H / 2) + ")"]] : [[0, 1, "rotate(" + n1(ang * q) + " " + n1(x0 + 3) + " " + n1(Y + H / 2) + ")"]];
      partes.forEach(function (pt, k) {
        var a = pt[0], b = pt[1], at = { transform: pt[2] }, seg = function (d) { var r = []; for (var i = 0; i <= 16; i++) { var u = a + (b - a) * i / 16; r.push([X(u), ey(u) + d]); } return r; };
        // os tijolos em cima: cada fiada inteira vale 10 kN por metro
        var fil = Math.ceil(cg / 10 - 0.02), nb = Math.round((x1 - x0) / 28); for (var j = 0; j < fil; j++) for (var i = Math.round(nb * a); i < Math.round(nb * b); i++) { var hh = Math.min(1, cg / 10 - j) * 14, u = (i + 0.5) / nb; if (hh > 0.4) T.bloco("t" + k + "_" + j + "_" + i, X(i / nb) + 0.7, ey(u) - H / 2 - j * 14 - hh, 26.6, hh, "tijolo", Object.assign({ stroke: "#3b2412", "stroke-width": 0.6 }, at)); }
        T.forma("co" + k, U.linha(seg(-H / 2).concat(seg(H / 2).reverse())) + "Z", "concreto", Object.assign({}, fino, at));
        var fo = o.quebra ? 0 : lim(o.M / Math.max(o.Mu, o.Mr), 0.06, 1) * (o.q ? 1 : 0);
        T.cam("es" + k, U.linha(seg(lado * (H / 2 - 4))), Object.assign({ fill: "none", stroke: "#d32f2f", "stroke-width": n1(3 + fo * 7), opacity: n1(fo * 0.7), "stroke-linecap": "round" }, at));
        T.cam("ec" + k, U.linha(seg(-lado * (H / 2 - 4))), Object.assign({ fill: "none", stroke: V.COMPRESSAO, "stroke-width": n1(3 + fo * 7), opacity: n1(fo * 0.7), "stroke-linecap": "round" }, at));
        if (o.onde !== "sem") { var da = (o.onde === "baixo" ? 1 : -1) * (H / 2 - 4.5); T.cam("a1" + k, U.linha(seg(da)), Object.assign({ fill: "none", stroke: "#2a130a", "stroke-width": n1(3.4 + o.n * 0.9), "stroke-linecap": "round" }, at)); T.cam("a2" + k, U.linha(seg(da)), Object.assign({ fill: "none", stroke: U.mistura("#c8713a", "#ffb02e", o.certo ? uso : 0), "stroke-width": n1(1.6 + o.n * 0.8), "stroke-linecap": "round" }, at)); }
        // trincas: abrem mais quanto mais o aço trabalha
        var tr = ""; if (o.trinca && !o.quebra) (o.viga ? [0.26, 0.34, 0.42, 0.5, 0.58, 0.66, 0.74] : [0.02, 0.09, 0.17, 0.26]).forEach(function (u, i) { var f = o.viga ? 1 - Math.abs(u - 0.5) * 2.4 : 1 - u * 2.6, L = H * 0.72 * f * lim(0.55 + uso * 0.5, 0, 1); tr += "M" + n1(X(u) + 1) + " " + n1(ey(u) + lado * H / 2) + "l" + (i % 2 ? 2 : -2) + " " + n1(-lado * L / 2) + "l" + (i % 2 ? -3 : 3) + " " + n1(-lado * L / 2); });
        T.cam("tr" + k, tr || "M0 0", { fill: "none", stroke: "#1d120a", "stroke-width": n1(1 + uso * 2.4), "stroke-linecap": "round" });
      });
      if (q > 0.02 && o.onde !== "sem") { if (!o.viga) T.cam("so", "M" + (x0 - 2) + " " + n1(Y - H / 2 + 5) + "q14 -3 20 8", { fill: "none", stroke: "#c8713a", "stroke-width": 3 }); }
      T.fim(); pos.passo(dt);
      // a peça cortada, com as barras à vista
      T2.ini(); var sx = 508, sy = 12, e = 1.5; T2.ret("f", sx - 14, sy, 88, 118, { class: "pv-folha", rx: 4 }); var hs = H / K * 100 * e, ty = sy + 104 - hs - 6 + (90 - hs) / -2 + 4; T2.bloco("sc", sx + 8, ty, 44, hs, "concreto", fino);
      T2.ret("sr", sx + 8, lado > 0 ? ty + hs - 9 : ty, 44, 9, { fill: "#d32f2f", opacity: o.q ? 0.5 : 0 }); T2.ret("sz", sx + 8, lado > 0 ? ty : ty + hs - 9, 44, 9, { fill: V.COMPRESSAO, opacity: o.q ? 0.5 : 0 }); if (o.onde !== "sem") for (var i = 0; i < o.n; i++) T2.cir("b" + i, sx + 8 + 44 * (i + 0.5) / o.n, o.onde === "baixo" ? ty + hs - 7 : ty + 7, 3.8, { fill: "#c8713a", stroke: "#2a130a", "stroke-width": 1.2 });
      if (o.q && !o.quebra) { var xr = o.viga ? 300 : 300; T2.txt("e1", xr, o.viga ? Y + H / 2 + fl + 24 : Y - H / 2 - Math.ceil(cg / 10) * 14 - 8, "estica", { "text-anchor": "middle", class: "pv-t pv-perigo" }); T2.txt("e2", xr, o.viga ? Y - H / 2 - Math.ceil(cg / 10) * 14 - 8 : Y + H / 2 + fl + 22, "aperta", { "text-anchor": "middle", class: "pv-t" }); }
      if (o.quebra) T2.txt("av", 24, 34, o.certo && !o.pouco ? "Faltou aço!" : "Quebrou de repente!", { class: "pv-t pv-g pv-perigo" }); T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(), nome = o.viga ? "A viga" : "A marquise";
      m.placar([["Momento na peça", fmt(o.M, 0) + " kN·m"], ["O concreto sozinho trinca em", fmt(o.Mr, 1) + " kN·m"], ["Com o aço do lado certo, quebra em", fmt(Math.max(o.Mu, o.Mr), 1) + " kN·m"]]);
      if (o.quebra && o.onde === "sem") m.diz("perigo", nome + " quebrou de repente, sem avisar: concreto sozinho não sabe esticar.");
      else if (o.quebra && !o.certo) m.diz("perigo", nome + " quebrou como se não tivesse aço: ele ficou do lado que aperta, e a trinca nasceu do outro.");
      else if (o.quebra && o.pouco) m.diz("perigo", nome + " trincou e caiu no mesmo instante: o aço é tão pouco que não segura nem o que o concreto segurava.");
      else if (o.quebra) m.diz("perigo", nome + " passou do que o aço segura. Ponha mais barras ou aumente a altura.");
      else if (o.trinca) m.diz(o.M > 0.85 * o.Mu ? "alerta" : "ok", "O concreto trincou do lado que estica, mas o aço assumiu o puxão. " + (o.M > 0.85 * o.Mu ? "As trincas abriram bastante: a peça está avisando que está perto do fim." : "Trincas bem finas assim são esperadas."));
      else m.diz(o.certo ? "ok" : "alerta", "Por enquanto o concreto aguenta o puxão sozinho." + (o.certo ? "" : " Suba a carga e veja até quando."));
      if (o.q >= 18 && !o.quebra && o.certo) feito[o.viga ? "viga" : "marquise"] = 1;
      if (feito.viga && feito.marquise) m.estrela(0, "Na viga, aço embaixo; na marquise, aço em cima. A regra é uma só: o aço mora do lado que estica.");
      if (!o.viga && o.q >= 40 && !o.quebra) m.estrela(1, "Altura vale mais que barra: ela aumenta a distância entre o aperto e o puxão, e o mesmo aço segura mais.");
      if (o.quebra && o.certo && o.pouco) m.estrela(2, "É por isso que a norma pede uma armadura mínima: com ela, a peça trinca, avisa e dá tempo de escorar.");
    });
  }

  V.registrar({ "1.2": simArmadura, "1.3": simArmacao, "2.6": simMesa });
})();
