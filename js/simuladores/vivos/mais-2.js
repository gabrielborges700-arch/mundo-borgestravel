/**
 * vivos/mais-2.js — os que tinham poucos controles, refeitos (3.3, 3.5 e 4.3)
 * 3.3 O barco de concreto · 3.5 A viga pendurada em dois cabos · 4.3 Os cinco vilões na prensa.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 3.3 — Boia ou afunda? A mesma massa em bloco ou em barco
  // =====================================================================
  function simBarco(painel) {
    var MAT = { madeira: [0.6, "viga", "madeira"], gelo: [0.92, "gelo", "gelo"], concreto: [2.4, "concreto", "concreto"], aco: [7.8, "aco", "aço"] };
    var AGUA = { rio: [1.0, "no rio"], mar: [1.03, "no mar"], morto: [1.24, "no Mar Morto"] };
    var m = V.cena(painel, {
      id: "3.3", alt: 300, fundo: ["mar", -70, 300],
      prancha: ["XXI", "Do bloco que afunda e do barco que, com o mesmo peso, navega"],
      intro: "O bloco e o barco têm <b>a mesma quantidade</b> de material: um é maciço, o outro foi aberto em forma de caixa de 2 m por 1 m. " +
        "A água empurra para cima com o peso da água que saiu do lugar. Troque o material, a forma e a água, e encha de carga.",
      missao: "faça o <b>concreto</b> boiar.",
      estrelas: ["leve 12 caixas num barco de concreto", "ache uma carga que afunda no rio e, sem mudar mais nada, navega no Mar Morto"],
      nota: "Pesos de cada metro cúbico: madeira 0,6 t, gelo 0,92 t, concreto 2,4 t, aço 7,8 t; água doce 1,00 t, do mar 1,03 t e do Mar Morto 1,24 t. Cada caixa pesa 100 kg. A onda de 25 cm e o casco sempre em pé são <b>deste modelo</b>: um barco de verdade também pode virar.",
    });
    var mat = m.escolha({ id: "sr33-mat", nome: "Material", valor: "concreto", opcoes: [["madeira", "Madeira"], ["gelo", "Gelo"], ["concreto", "Concreto"], ["aco", "Aço"]] });
    var forma = m.escolha({ id: "sr33-forma", nome: "Forma", valor: "bloco", opcoes: [["bloco", "Bloco maciço"], ["barco", "Barco"]] });
    var agua = m.escolha({ id: "sr33-agua", nome: "Água", valor: "rio", opcoes: [["rio", "Rio"], ["mar", "Mar"], ["morto", "Mar Morto"]] });
    var par0 = m.slider({ id: "sr33-parede", rotulo: "Grossura da parede do barco", nome: "Grossura da parede do barco, em centímetros", min: 1, max: 20, valor: 8, texto: function (v) { return v + " cm"; } });
    var carga = m.slider({ id: "sr33-carga", rotulo: "Carga", nome: "Número de caixas de 100 kg", min: 0, max: 18, valor: 0, texto: function (v) { return v === 0 ? "nenhuma" : v + (v === 1 ? " caixa" : " caixas"); } });
    var onda = 0, alagou = false, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = {}, afundou = "";
    m.acao({ id: "sr33-onda", rotulo: "Mandar uma onda" }, function () { onda = 1; m.som("agua"); var o = conta(); if (o.boia && o.sobra < 0.25) alagou = true; fala(); });
    function conta() {
      var M = MAT[mat.valor()], ro = AGUA[agua.valor()][0], t = +par0.value / 100, v = 2 - 2 * (1 - t) * (1 - t) * (1 - 2 * t), W = M[0] * v, Q = +carga.value * 0.1, o = { M: M, ro: ro, t: t, v: v, W: W + Q, barco: forma.valor() === "barco" };
      o.a = o.barco ? 1 : Math.pow(v / 2, 1 / 3); o.L = 2 * o.a; o.cala = o.W / (o.L * o.a * ro); o.boia = o.cala <= o.a && !(o.barco && alagou); o.sobra = o.a - o.cala; o.desloca = o.boia ? o.W : (o.barco && !alagou ? o.v : o.v) * ro; return o;
    }
    m.laco(function (t, dt, par) {
      var o = conta(), NA = 142, H = o.a * 100, L = o.L * 100, FUNDO = 282, mar = par ? 0 : 1;
      if (onda > 0 && !par) onda = Math.max(0, onda - dt * 0.42); if (par) onda = 0;
      function sup(x) { return NA + mar * (Math.sin(x / 46 + t * 1.5) * 1.8 + Math.sin(x / 23 - t * 2) * 0.8) - (onda ? 25 * Math.exp(-Math.pow((x - (1 - onda) * 900 + 100) / 60, 2)) : 0); }
      var XC = 215, yB = m.suave(s, "y", o.boia ? NA + o.cala * 100 : FUNDO, dt, o.boia ? 0.35 : 0.9); s.h = m.suave(s, "H", H, dt, 0.15); s.l = m.suave(s, "L", L, dt, 0.15); H = s.h; L = s.l;
      var bal = par || !o.boia ? 0 : Math.sin(t * 1.5) * 1.2 + (onda ? (sup(XC + 60) - sup(XC - 60)) * 0.35 : 0), y = yB + (o.boia ? sup(XC) - NA : 0), x0 = XC - L / 2;
      T.ini(); T.cam("fd", U.faixa(0, 600, function (u) { return 281 + Math.sin(u * 23) * 1.6; }, 40, 12), { fill: "#8a7348" }); T.sombra("so", XC, 284, L * 0.45 * lim((y - 150) / 130, 0.2, 1), 5);
      T.cam("ag0", "M0 " + n1(sup(0)) + U.linha(Array.from({ length: 41 }, function (_, i) { return [i * 15, sup(i * 15)]; })).replace(/^M/, "L") + "V282H0Z", { fill: agua.valor() === "rio" ? "#3f7f74" : agua.valor() === "mar" ? "#1d6f86" : "#5d8f96", opacity: 0.55 });
      var tr = { transform: "rotate(" + n1(bal) + " " + XC + " " + n1(y - H / 2) + ")" }, tw = Math.max(2.4, +par0.value);
      if (o.barco) {
        T.forma("ca", "M" + n1(x0) + " " + n1(y - H) + "h" + n1(tw) + "V" + n1(y - tw) + "H" + n1(x0 + L - tw) + "V" + n1(y - H) + "h" + n1(tw) + "V" + n1(y) + "H" + n1(x0) + "Z", o.M[1], Object.assign({ stroke: "#2b2118", "stroke-width": 1.4 }, tr));
        T.ret("in", x0 + tw, y - H, L - 2 * tw, H - tw, Object.assign({ fill: "#1f1812", opacity: 0.35 }, tr));
        if (!o.boia) T.ret("al", x0 + tw, y - H, L - 2 * tw, H - tw, Object.assign({ fill: "#2f7f8f", opacity: 0.6 }, tr));
      } else T.bloco("bl", x0, y - H, L, H, o.M[1], Object.assign({ stroke: "#2b2118", "stroke-width": 1.4 }, tr));
      var n = +carga.value, cx = 27, porFila = Math.max(1, Math.floor((o.barco ? L - 2 * tw - 4 : L) / cx)); if (!o.barco) porFila = Math.max(2, porFila);
      for (var i = 0; i < n; i++) { var f = Math.floor(i / porFila), na = Math.min(n - f * porFila, porFila), base = o.barco ? y - tw : y - H; T.bloco("cx" + i, XC - na * cx / 2 + (i % porFila) * cx + 1, base - 25 * (f + 1) + 1, cx - 2, 24, "madeira", Object.assign({ stroke: "#3a2413", "stroke-width": 1, opacity: 1 }, tr)); T.cam("cy" + i, "M" + n1(XC - na * cx / 2 + (i % porFila) * cx + 3) + " " + n1(base - 25 * f - 3) + "l21 -19", Object.assign({ stroke: "#6d4a26", "stroke-width": 2.4, fill: "none" }, tr)); }
      if (o.boia) { var fe = 24 + o.W * 22; T.seta("pe", XC, y - H / 2, XC, y - H / 2 + Math.min(fe, 74), V.PESO, 7); T.seta("em", XC + 26, y + Math.min(fe, 74) + 4 > 280 ? 280 : y + Math.min(fe, 74) + 4, XC + 26, y + 4, "#0b6fa5", 7); }
      // a água passa na frente do que está mergulhado
      T.cam("ag1", "M0 " + n1(sup(0)) + U.linha(Array.from({ length: 41 }, function (_, i) { return [i * 15, sup(i * 15)]; })).replace(/^M/, "L") + "V282H0Z", { fill: "url(#pvAguaV)", opacity: 0.42 });
      T.cam("li", U.linha(Array.from({ length: 41 }, function (_, i) { return [i * 15, sup(i * 15)]; })), { fill: "none", stroke: "#e9fbfa", "stroke-width": 1.8, opacity: 0.8 });
      if (!o.boia && !par && Math.abs(y - FUNDO) > 6) pos.jogar({ x: XC, y: y - H, n: 2, lx: L * 0.8, vy: -50, abre: 1, g: -30, vida: 1, r: 3, cor: ["#e9fbfa"], op: 0.7 });
      T.fim(); pos.passo(dt);
      T2.ini(); T2.ret("q", 432, 156, 156, 112, { class: "pv-folha", rx: 3 });
      var mx = Math.max(o.W, 2 * o.ro, 0.6) * 1.05, B = function (k, y, nome, v, cor) { T2.txt(k + "t", 441, y, nome, { class: "pv-t pv-mini" }); T2.ret(k + "f", 441, y + 5, 138, 12, { fill: "rgba(74,51,32,.18)", rx: 2 }); T2.ret(k + "b", 441, y + 5, Math.max(1, 138 * v / mx), 12, { fill: cor, rx: 2 }); T2.txt(k + "v", 575, y, fmt(v, 2) + " t", { "text-anchor": "end", class: "pv-t pv-mini" }); };
      B("p", 174, "Peso total", o.W, V.PESO); B("m", 207, "A água empurra", o.desloca, "#0b6fa5"); B("c", 240, "Máximo possível", (o.barco ? 2 : o.v) * o.ro, "#6fa9b8"); T2.fim();
    });
    var ch0 = "";
    function fala() {
      var o = conta(), nome = o.M[2], onde = AGUA[agua.valor()][1], ch = [mat.valor(), forma.valor(), par0.value, carga.value].join();
      m.placar([["Material", fmt(o.v * 1000, 0) + " litros de " + nome], ["Peso total", fmt(o.W * 1000, 0) + " kg"], ["Fora d'água", o.boia ? fmt(o.sobra * 100, 0) + " cm" : "nada: afundou"]]);
      if (o.boia && o.barco && o.sobra < 0.25) m.diz("alerta", "Navega, mas só " + fmt(o.sobra * 100, 0) + " cm acima da água. Uma onda de 25 cm entra e leva para o fundo.");
      else if (o.boia) m.diz("ok", o.barco ? "Navega " + onde + "! O casco oco tira muita água do lugar, e essa água pesa tanto quanto o barco." : "O bloco boia " + onde + ": " + nome + " pesa menos que a mesma medida de água.");
      else if (o.barco && alagou) m.diz("perigo", "A onda passou por cima da borda. Cheio de água, o barco virou bloco e afundou.");
      else m.diz("perigo", o.barco ? "Pesado demais: a borda ficou abaixo da água, ela entrou e afundou." : carga.value > 0 && o.M[0] < o.ro ? "A carga empurrou o bloco para o fundo." : "Afundou " + onde + ". Um bloco de " + nome + " pesa mais que a água do mesmo tamanho.");
      if (o.boia && o.barco && mat.valor() === "concreto") { m.estrela(0, "Concreto navega! O que importa não é o material, é quanta água a forma tira do lugar. Existem navios de concreto de verdade."); if (+carga.value >= 12) m.estrela(1, "Parede fina pesa pouco, e sobra empuxo para a carga."); }
      if (!o.boia && !alagou && agua.valor() === "rio") afundou = ch;
      if (o.boia && agua.valor() === "morto" && afundou === ch) m.estrela(2, "A água do Mar Morto é tão salgada que pesa 24% a mais: ela empurra mais forte com o mesmo tamanho de casco.");
    }
    m.aoMudar(function () { m.mostra(par0, true); var c = [mat.valor(), forma.valor(), agua.valor(), par0.value, carga.value].join(); if (c !== ch0) { ch0 = c; alagou = false; } fala(); });
  }

  // =====================================================================
  // 3.5 — Uma viga, dois cabos
  // =====================================================================
  function simCabos(painel) {
    var m = V.cena(painel, {
      id: "3.5", alt: 300, fundo: ["obra", 0, 300],
      prancha: ["XLII", "Da carga dividida entre dois cabos e da viga que se inclina"],
      intro: "Uma viga leve de 6 m, pendurada em dois cabos. Com a carga no meio, a divisão é justa. Empurre a carga para um lado, mude o peso, engrosse o cabo e veja quem trabalha mais. " +
        "Cada cabo comum arrebenta com <b>55 kN</b>.",
      missao: "tire a carga do meio e, mesmo assim, deixe a viga nivelada.",
      estrelas: ["pendure 120 kN sem arrebentar nenhum cabo", "largue de repente uma carga de 60 kN ou mais sem arrebentar nada"],
      nota: "A divisão da força é de verdade: cada cabo leva a carga na proporção da distância até o outro. A resistência de 55 kN e a rigidez (10 kN para esticar 1 mm) são <b>deste modelo</b>. O esticão está <b>aumentado</b> no desenho. Carga largada de repente, sem altura de queda, dá um puxão de até duas vezes o peso.",
    });
    var pos0 = m.slider({ id: "sp35-pos", rotulo: "Carga a", nome: "Distância da carga até o cabo da esquerda, em metros", min: 1, max: 5, passo: 0.5, valor: 3, texto: function (v) { return fmt(v, 1) + " m do cabo esquerdo"; } });
    var peso = m.slider({ id: "sp35-peso", rotulo: "Peso da carga", nome: "Peso da carga, em quilonewtons", min: 10, max: 120, passo: 10, valor: 60, texto: function (v) { return v + " kN (" + fmt(v / 10, 0) + " t)"; } });
    var gros = m.slider({ id: "sp35-grossura", rotulo: "Grossura do cabo esquerdo", nome: "Grossura do cabo esquerdo, em relação ao direito", min: 1, max: 3, passo: 0.5, valor: 1, texto: function (v) { return v === 1 ? "igual ao direito" : fmt(v, 1) + " vezes a do direito"; } });
    var largou = false, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { e: [0, 0], v: [0, 0], q: 0 }, cap = 55, chuta = 0;
    m.acao({ id: "sp35-largar", rotulo: "Largar a carga de repente" }, function () { largou = true; chuta = 1; m.som("golpe"); fala(); });
    m.acao({ id: "sp35-trocar", rotulo: "Consertar os cabos" }, function () { largou = false; s.q = 0; s.e = [0, 0]; fala(); });
    function conta() { var a = +pos0.value, g = +gros.value, P = +peso.value, o = { a: a, g: g, P: P, FE: P * (6 - a) / 6, FD: P * a / 6 }; o.eE = o.FE / (10 * g); o.eD = o.FD / 10; var k = largou ? 2 : 1; o.uE = k * o.FE / (cap * g); o.uD = k * o.FD / cap; o.que = o.uE > 1.0001 || o.uD > 1.0001 ? (o.uE >= o.uD ? -1 : 1) : 0; return o; }
    function caido(o) { return Math.asin((266 - (Y0 + (o.que < 0 ? o.eD : o.eE) * ESC)) / 366) * 180 / Math.PI; }
    var X1 = 130, X2 = 470, TOPO = 40, Y0 = 158, ESC = 9;
    m.laco(function (t, dt, par) {
      var o = conta();
      if (par) { s.e = [o.eE, o.eD]; s.q = o.que ? 1 : 0; s.ang = o.que * caido(o); } else {
        if (chuta) { s.e = [0, 0]; s.v = [0, 0]; chuta = 0; }
        for (var i = 0; i < 4; i++) { var h = dt / 4; [o.eE, o.eD].forEach(function (al, j) { s.v[j] += (-150 * (s.e[j] - al) - 2.6 * s.v[j]) * h; s.e[j] += s.v[j] * h; }); }
        if (o.que && s.q < 1) { if (!s.q) { m.som("estalo"); s.va = 0; s.ang = 0; s.lad = o.que; } s.q = Math.min(1, s.q + dt * 1.6); } if (!o.que) { s.q = 0; s.ang = 0; s.va = 0; }
        if (o.que) { s.va = (s.va || 0) + (-22 * (s.ang - o.que * caido(o)) - 1.4 * s.va) * dt; s.ang += s.va * dt; if (s.poe) s.ang = lim(s.ang, -caido(o), caido(o)); }
      }
      var yE = Y0 + s.e[0] * ESC, yD = Y0 + s.e[1] * ESC, q = s.q > 0 ? o.que : 0;
      T.ini(); T.sombra("so", 300, 284, 190, 7);
      [66, 534].forEach(function (x, i) { T.bloco("po" + i, x - 12, TOPO - 8, 24, 292 - TOPO, "vigape"); T.bloco("pb" + i, x - 28, 276, 56, 11, "pedra"); T.cam("mf" + i, i ? "M534 90L486 34" : "M66 90L114 34", { stroke: "#4e3118", "stroke-width": 11, fill: "none" }); });
      T.bloco("tr", 44, TOPO - 24, 512, 21, "viga");
      T.lin("ni", 100, Y0, 500, Y0, "#fff8e6", 2, { "stroke-dasharray": "7 5", opacity: 0.9 });
      // a viga: gira em volta do cabo que sobrou
      var ang, ox, oy, L = X2 - X1; if (q === -1) { ox = X2; oy = yD; ang = s.ang; } else if (q === 1) { ox = X1; oy = yE; ang = s.ang; } else { ox = X1; oy = yE; ang = Math.atan2(yD - yE, L) * 180 / Math.PI; }
      var dx = q === -1 ? -L : 0, G = "translate(" + n1(ox) + " " + n1(oy) + ") rotate(" + n1(q === -1 ? ang : ang) + ")";
      T.bloco("vi", dx - 26, 0, L + 52, 17, "viga", { transform: G });
      var cl = 34 + o.P * 0.42, ch = 26 + o.P * 0.36, xc = dx + L * o.a / 6, queda = q ? s.q : 0, xx = X1 + L * o.a / 6, yy = yE + (yD - yE) * o.a / 6;
      T.bloco("cg", xc - cl / 2, -ch, cl, ch, "ferro", { transform: G, stroke: "#1f140b", "stroke-width": 1.4 }); T.txt("ct", xc, -ch / 2 + 5, o.P + " kN", { transform: G, "text-anchor": "middle", class: "pv-t pv-claro" });
      if (q && !par && !s.poe && Math.abs(ang) > caido(o) * 0.96) { s.poe = 1; s.va *= -0.25; m.som("queda"); pos.jogar({ x: q < 0 ? X1 : X2, y: 280, n: 26, lx: 90, vy: -70, abre: 3, g: 60, vida: 1.3, r: 8, incha: 18, cor: ["#c9b28a", "#a98f66"], op: 0.5 }); }
      if (!q) s.poe = 0;
      [[X1, yE, 1 + o.g * 4.4, o.uE / (largou ? 2 : 1), -1], [X2, yD, 5.4, o.uD / (largou ? 2 : 1), 1]].forEach(function (c, i) {
        var an = i ? 10 : 4 + 6 * o.g; T.bloco("an" + i, c[0] - an, TOPO - 4, an * 2, 10, "ferro"); var cor = U.mistura("#c3ccd2", "#d32f2f", lim((c[3] - 0.35) / 0.65, 0, 1));
        if (q === c[4]) { T.cam("cb" + i, "M" + c[0] + " " + (TOPO + 6) + "q" + n1(-9 * Math.sin(t * 2)) + " 22 " + n1(5 + 4 * Math.sin(t * 2)) + " 44", { fill: "none", stroke: "#8b959c", "stroke-width": c[2] }); T.cam("fi" + i, "M" + (c[0] - 4) + " " + (TOPO + 60) + "l3 -9l3 10l4 -8", { stroke: "#c3ccd2", "stroke-width": 1.4, fill: "none" }); return; }
        T.lin("cb" + i, c[0], TOPO + 6, c[0], c[1] + 2, "#2b2f33", c[2] + 1.8); T.lin("cc" + i, c[0], TOPO + 6, c[0], c[1] + 2, cor, c[2]); T.lin("cd" + i, c[0], TOPO + 6, c[0], c[1] + 2, "#4c555b", c[2], { "stroke-dasharray": "2 4", opacity: 0.6 });
        T.cir("gz" + i, c[0], c[1] + 4, 6, { class: "pv-m pv-ferro" });
      });
      T.fim(); pos.passo(dt); T2.ini();
      [[o.FE, o.g, o.eE, 152, -1], [o.FD, 1, o.eD, 332, 1]].forEach(function (c, i) {
        T2.ret("q" + i, c[3], 52, 116, 58, { class: "pv-folha", rx: 3 }); T2.txt("qa" + i, c[3] + 8, 69, q === c[4] ? "arrebentou" : fmt(c[0], 0) + " kN", { class: "pv-t" + (q === c[4] ? " pv-perigo" : " pv-g") }); T2.txt("qb" + i, c[3] + 8, 84, q ? " " : "estica " + fmt(c[2], 1) + " mm", { class: "pv-t pv-mini" });
        T2.ret("qc" + i, c[3] + 8, 92, 100, 10, { fill: "rgba(74,51,32,.18)", rx: 2 }); var u = lim((largou ? 2 : 1) * c[0] / (cap * c[1]), 0.01, 1); T2.ret("qd" + i, c[3] + 8, 92, 100 * u, 10, { fill: u > 0.95 ? "#c62828" : u > 0.7 ? "#d8891c" : "#3f8f5a", rx: 2 });
      }); T2.fim();
    });
    function fala() {
      var o = conta(), des = o.eD - o.eE, nivel = Math.abs(des) < 0.05;
      m.placar([["Cabo esquerdo", fmt(o.FE, 0) + " de " + fmt(cap * o.g, 0) + " kN"], ["Cabo direito", fmt(o.FD, 0) + " de " + cap + " kN"], ["Desnível", o.que ? "caiu" : nivel ? "nenhum" : fmt(Math.abs(des), 1) + " mm"]]);
      if (o.que) m.diz("perigo", "Arrebentou o cabo " + (o.que < 0 ? "esquerdo" : "direito") + (largou && Math.max(o.uE, o.uD) <= 2.0001 ? ": largada de repente, a carga puxou o dobro do peso." : ": a parte dele na carga passou do que ele aguenta."));
      else if (nivel && o.a === 3) m.diz("ok", "Tudo igual dos dois lados: mesma força, mesmo esticão, viga nivelada.");
      else if (nivel) m.diz("ok", "Nivelada! O cabo esquerdo leva mais força, mas é mais grosso e estica o mesmo tanto.");
      else m.diz("alerta", "A viga desceu mais do lado " + (des < 0 ? "esquerdo" : "direito") + ": ali o cabo estica " + fmt(Math.abs(des), 1) + " mm a mais.");
      if (!o.que) {
        if (nivel && o.a !== 3) m.estrela(0, fmt(o.FE, 0) + " kN de um lado, " + fmt(o.FD, 0) + " do outro, e a viga reta: quem trabalha mais ganha um cabo mais grosso, na mesma proporção.");
        if (o.P >= 120) m.estrela(1, "O cabo fino não daria conta de metade. Você levou a carga para perto do cabo grosso.");
        if (largou && o.P >= 60) m.estrela(2, "Por isso guindaste desce a carga devagar: de repente, ela puxa até o dobro.");
      }
    }
    var ch0 = ""; m.aoMudar(function () { var c = [pos0.value, peso.value, gros.value].join(); if (c !== ch0) { ch0 = c; largou = false; } fala(); });
  }

  // =====================================================================
  // 4.3 — Os cinco vilões na máquina de ensaio
  // =====================================================================
  function simViloes(painel) {
    var VIL = { tracao: ["Tração", "puxa e estica", "cabos e tirantes"], compressao: ["Compressão", "empurra e esmaga", "pilares e arcos"], flexao: ["Flexão", "entorta: em cima aperta, embaixo estica", "vigas e lajes"], torcao: ["Torção", "torce como pano molhado", "eixos e vigas de borda"], cisalhamento: ["Cisalhamento", "faz uma parte escorregar sobre a outra", "parafusos e rebites"] };
    // força em que o giz quebra; em que o aço amassa para sempre; em que o aço rompe
    var QB = { tracao: [3, 6, 10], compressao: [9, 7, 99], flexao: [2, 5, 99], torcao: [4, 5, 99], cisalhamento: [5, 7, 10] };
    var m = V.cena(painel, {
      id: "4.3", alt: 300, fundo: ["bancada", 0, 300],
      prancha: ["XXV", "Da peça quadriculada e dos cinco esforços que a vencem"],
      intro: "Todo colapso vem de um destes cinco vilões, ou de vários juntos. Prenda uma peça na máquina, escolha o vilão e aumente a força. " +
        "A <b>esponja</b> mostra a deformação, o <b>giz</b> quebra sem avisar e o <b>aço</b> amassa antes de romper.",
      missao: "use os cinco vilões, um de cada vez.",
      estrelas: ["quebre o giz dos cinco jeitos", "amasse o aço para sempre com três vilões diferentes"],
      nota: "O jeito de quebrar é o de verdade: reto na tração, em espiral de 45° na torção, começando por baixo na flexão. Os números da força (0 a 10) são <b>deste modelo</b> e cada peça tem a sua escala. As deformações estão exageradas.",
    });
    var vil = m.escolha({ id: "sr43-vilao", nome: "Vilão", valor: "tracao", opcoes: Object.keys(VIL).map(function (k) { return [k, VIL[k][0]]; }) });
    var mat = m.escolha({ id: "sr43-mat", nome: "Peça", valor: "esponja", opcoes: [["esponja", "Esponja"], ["giz", "Giz"], ["aco", "Barra de aço"]] });
    var forca = m.slider({ id: "sr43-forca", rotulo: "Força", nome: "Força aplicada, de 0 a 10", min: 0, max: 10, valor: 6, texto: function (v) { return v + " de 10"; } });
    var usados = {}, giz = {}, aco = {}, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { f: 0, q: 0 }, sobe = 0;
    m.acao({ id: "sr43-subir", rotulo: "Peça nova e força subindo" }, function () { sobe = 1; forca.value = 0; forca.dispatchEvent(new Event("input", { bubbles: true })); });
    var CX = 205, CY = 146, L0 = 250;
    function defo(v, k, F) { // quanto deforma, de 0 a 1
      if (k === "esponja") return F / 10; if (k === "giz") return F * 0.006; var y = QB[v][1]; return F <= y ? F * 0.008 : y * 0.008 + (F - y) * (v === "torcao" ? 0.34 : v === "tracao" ? 0.12 : 0.17);
    }
    m.laco(function (t, dt, par) {
      if (sobe && !par) { s.r = (s.r || 0) + dt; if (s.r > 0.42) { s.r = 0; if (+forca.value < 10) { forca.value = +forca.value + 1; forca.dispatchEvent(new Event("input", { bubbles: true })); } else sobe = 0; } }
      var v = vil.valor(), k = mat.valor(), F = +forca.value, f = m.suave(s, "f", F, dt, 0.16), que = (k === "giz" && F >= QB[v][0]) || (k === "aco" && F >= QB[v][2]), ch = v + k;
      if (s.ch !== ch) { s.ch = ch; s.q = 0; s.f = f = par ? F : 0; }
      if (que && f > (k === "giz" ? QB[v][0] : QB[v][2]) - 0.6) { if (!s.q && !par) { m.som("estalo"); pos.jogar({ x: CX, y: CY, n: k === "giz" ? 26 : 8, lx: 30, vy: -40, abre: 5, g: 240, vida: 1, r: 2.6, cor: k === "giz" ? ["#fbf7ea", "#e6dfca"] : ["#cfd6da"], op: 1, chao: 240 }); } s.q = par ? 1 : Math.min(1, s.q + dt * 4); } else if (!que) s.q = 0;
      var d = defo(v, k, k === "giz" ? Math.min(f, QB[v][0]) : f), H = k === "esponja" ? 92 : k === "giz" ? 50 : 40, q = s.q, L = L0;
      var fator = { tracao: 0.32, compressao: 0.34, flexao: 1, torcao: 1, cisalhamento: 1 }[v];
      function pt(u, w) { // u ao longo, w na altura (0 em cima)
        var x = (u - 0.5) * L, y = (w - 0.5) * H, pesc = k === "aco" && v === "tracao" ? Math.max(0, d - 0.05) * 1.1 * Math.exp(-Math.pow((u - 0.5) / 0.09, 2)) : 0;
        if (v === "tracao") { x *= 1 + fator * d; y *= (1 - 0.14 * d) * (1 - Math.min(0.62, pesc)); }
        else if (v === "compressao") { x *= 1 - fator * d; y *= 1 + 0.22 * d + (k === "aco" ? d * 0.8 * (1 - Math.pow(2 * u - 1, 2)) : d * 0.18 * (1 - Math.pow(2 * u - 1, 2))); }
        else if (v === "cisalhamento") { var e = k === "esponja" ? u - 0.5 : lim((u - 0.5) * 9, -0.5, 0.5); y += e * d * 84; }
        else if (v === "flexao") { var c = 0.0078 * d; if (c > 1e-6) { var R = 1 / c, th = x * c, r = R + y; x = r * Math.sin(th); y = -R + r * Math.cos(th) + (1 - Math.cos(L / 2 * c)) * R * 0.45; } }
        return [CX + x, CY + y];
      }
      // a linha da quebra (posição ao longo, para cada altura)
      var R1 = [0, 0.012, -0.008, 0.014, -0.006];
      function uc(w) { if (!q) return 0.5; var j = R1[Math.round(w * 4)]; if (v === "torcao" && k === "giz") return 0.5 + (w - 0.5) * (H / L) * 1.05 + j * 0.5; if (v === "compressao") return 0.5 + (w - 0.5) * 0.3 + j; return 0.5 + j; }
      function solta(p, lado) { if (!q) return p; var x = p[0] - CX, y = p[1] - CY, a, e = q * q * (3 - 2 * q);
        if (v === "tracao") return [p[0] + lado * 14 * e, p[1]];
        if (v === "flexao") { a = -lado * 0.2 * e; var ex = CX + lado * L / 2, ey = CY + H / 2, rx = p[0] - ex, ry = p[1] - ey; return [ex + rx * Math.cos(a) - ry * Math.sin(a) + lado * 8 * e, ey + rx * Math.sin(a) + ry * Math.cos(a)]; }
        if (v === "torcao") return [p[0] + lado * 11 * e, p[1] + lado * 0];
        if (v === "cisalhamento") return [p[0] + lado * 1.5 * e, p[1] + (lado > 0 ? 34 * e : 0)];
        return [p[0] - lado * 12 * e, p[1] + lado * 13 * e]; }
      T.ini(); T.sombra("so", CX, 254, 180, 8);
      T.bloco("me", 24, 240, 362, 15, "aco", { rx: 2 }); 
      var pE = solta(pt(0, 0.5), -1), pD = solta(pt(1, 0.5), 1), pega = "ferro";
      // a máquina muda com o vilão
      if (v === "flexao") { [pt(0.06, 1), pt(0.94, 1)].forEach(function (p, i) { T.forma("ap" + i, "M" + n1(p[0]) + " " + n1(Math.min(p[1] + 1, 226)) + "l16 " + n1(239 - p[1]) + "h-32Z", "ferro", { stroke: "#1f140b", "stroke-width": 1 }); }); var ct = pt(0.5, 0), yc = ct[1] + 24 * q * q * (3 - 2 * q); T.bloco("ha", CX - 11, 0, 22, Math.max(4, yc - 14), "aco"); T.forma("cu", "M" + (CX - 18) + " " + n1(yc - 15) + "h36l-14 14h-8Z", "ferro", { stroke: "#1f140b", "stroke-width": 1 }); }
      else if (v === "cisalhamento") { var y1 = pt(0.2, 1)[1], y2 = pt(0.8, 0)[1] + 34 * q; T.bloco("ga", 42, y1, 150, Math.max(4, 240 - y1), "ferro"); T.bloco("gb", CX + 13, 10, 126, Math.max(6, y2 - 10), "ferro"); T.bloco("gc", CX + 58, 0, 34, 12, "aco"); T.bloco("gd", 42, pt(0.2, 0)[1] - 15, 118, 14, "ferro"); }
      else if (v === "compressao") { T.bloco("pa", pE[0] - 22, 70, 21, 170, "ferro"); T.bloco("pb", pD[0] + 1, 70, 21, 170, "ferro"); T.bloco("pc", pD[0] + 22, CY - 13, Math.max(3, 386 - pD[0] - 22), 26, "aco"); T.bloco("pd", 20, CY - 13, Math.max(3, pE[0] - 42), 26, "aco"); }
      else { [pE, pD].forEach(function (p, i) { var x = i ? p[0] - 20 : p[0] - 22; T.bloco("gr" + i, x, CY - H / 2 - 13, 42, H + 26, "ferro", { transform: "" }); T.bloco("gh" + i, i ? x + 42 : 14, CY - 12, Math.max(3, i ? 392 - x - 42 : x - 14), 24, "aco"); T.bloco("gp" + i, x + 12, CY + H / 2 + 13, 18, 240 - CY - H / 2 - 13, "vigape"); }); }
      // a peça, em duas metades, quadriculada
      var NX = 8, NY = 4, corp = k === "esponja" ? ["#f0cf6a", "#b98d2c"] : k === "giz" ? ["#fbf7ea", "#b9b09a"] : ["#b9c4cb", "#59656d"];
      [-1, 1].forEach(function (lado) {
        function P(i, w) { var c = uc(w), u = lado < 0 ? c * i / NX : c + (1 - c) * i / NX; return solta(pt(u, w), lado); }
        for (var i = 0; i < NX; i++) for (var j = 0; j < NY; j++) {
          var a = P(i, j / NY), b = P(i + 1, j / NY), c = P(i + 1, (j + 1) / NY), e = P(i, (j + 1) / NY), l1 = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - e[0], c[1] - e[1])) / 2, l0 = L * 0.5 / NX, r = q ? 0 : l1 / l0 - 1, D = "M" + n1(a[0]) + " " + n1(a[1]) + "L" + n1(b[0]) + " " + n1(b[1]) + "L" + n1(c[0]) + " " + n1(c[1]) + "L" + n1(e[0]) + " " + n1(e[1]) + "Z", kk = lado + "_" + i + "_" + j;
          var ten = v === "tracao" ? f / 10 : v === "compressao" ? -f / 10 : v === "flexao" ? (j - 1.5) / 1.5 * f / 10 * (1 - Math.abs((lado < 0 ? i / NX : 1 + i / NX) - 1)) : v === "cisalhamento" ? 0 : 0; if (q) ten = 0;
          var som = [0.12, 0, 0.1, 0.3][j]; T.cam("c" + kk, D, { fill: U.mistura(corp[0], corp[1], som), stroke: v === "torcao" ? "none" : "rgba(60,42,20,.55)", "stroke-width": 0.9 });
          T.cam("t" + kk, D, { fill: ten > 0 ? V.TRACAO : V.COMPRESSAO, opacity: n1(Math.abs(ten) * 5.5) / 10, stroke: "none" });
        }
        if (v === "torcao") for (var h = 0; h < 12; h++) { var gi = h / 12 * Math.PI * 2, tw = d * (k === "esponja" ? 3.4 : k === "aco" ? 5 : 3), dd = "", on = false; for (var z = 0; z <= 24; z++) { var u = z / 24, fi = gi + tw * ((lado < 0 ? u * 0.5 : 0.5 + u * 0.5) - 0.5) + (q ? lado * 0.5 : 0), si = Math.sin(fi), co = Math.cos(fi), w = 0.5 + si / 2; if (co < 0.02) { on = false; continue; } var c1 = uc(w), p = solta(pt(lado < 0 ? c1 * u : c1 + (1 - c1) * u, w), lado); dd += (on ? "L" : "M") + n1(p[0]) + " " + n1(p[1]); on = true; } T.cam("e" + lado + h, dd || "M0 0", { fill: "none", stroke: "rgba(60,42,20,.7)", "stroke-width": 1.3 }); }
        if (v === "torcao") for (i = 0; i <= NX; i++) { var a0 = P(i, 0), a1 = P(i, 1); T.lin("an" + lado + i, a0[0], a0[1], a1[0], a1[1], "rgba(60,42,20,.4)", 0.9); }
      });
      // setas do esforço, crescendo com a força
      if (F) { var S = 16 + f * 4.6, w0 = 5 + f * 0.6, O = V.FORCA;
        if (v === "tracao") { T.seta("f1", pE[0] - 24, CY, pE[0] - 24 - S, CY, O, w0); T.seta("f2", pD[0] + 24, CY, pD[0] + 24 + S, CY, O, w0); }
        if (v === "compressao") { T.seta("f1", pE[0] - 24 - S, CY, pE[0] - 24, CY, O, w0); T.seta("f2", pD[0] + 24 + S, CY, pD[0] + 24, CY, O, w0); }
        if (v === "flexao") T.seta("f1", CX + 32, 14, CX + 32, 14 + S, O, w0);
        if (v === "cisalhamento") { T.seta("f1", CX + 152, 60, CX + 152, 60 + S, O, w0); T.seta("f2", 30, 232, 30, 232 - S, O, w0); }
        if (v === "torcao") [[pE[0] - 34, 1], [pD[0] + 34, -1]].forEach(function (g, i) { var x = g[0], r = 40; T.cam("fa" + i, "M" + n1(x) + " " + (CY + g[1] * r) + "A13 " + r + " 0 0 " + (g[1] > 0 ? 1 : 1) + " " + n1(x) + " " + (CY - g[1] * r), { fill: "none", stroke: O, "stroke-width": w0 * 0.8 }); var yy = CY - g[1] * r; T.cam("fb" + i, "M" + n1(x - g[1] * 2) + " " + (yy - 9) + "l" + (g[1] * 14) + " 9l" + (-g[1] * 14) + " 9Z", { fill: O }); }); }
      T.fim(); pos.passo(dt);
      // o retrato de cada material: força × deformação
      T2.ini(); var FQ = k === "giz" ? QB[v][0] : Math.min(10, QB[v][2]), pts = [], dm = defo(v, "aco", 10), esc = { esponja: 1, giz: 0.1 / 0.054, aco: 0.92 / dm }[k]; for (var g = 0; g <= 40; g++) { var ff = FQ * g / 40; pts.push([defo(v, k, ff) * esc, ff]); }
      T2.grafico("gr", 418, 34, 168, 170, { xm: 1, ym: 10.6, curvas: [{ pts: pts, cor: k === "giz" ? "#8a6d2f" : k === "aco" ? "#41535e" : "#c08a12", esp: 3 }], atual: q ? null : [defo(v, k, Math.min(f, FQ)) * esc, Math.min(f, FQ)], ty: "força", tx: "deformação" });
      if (k === "giz" || QB[v][2] <= 10 && k === "aco") T2.txt("xx", 431 + pts[40][0] * 146, 189 - FQ / 10.6 * 134 - 6, "quebra", { class: "pv-t pv-mini pv-perigo", "text-anchor": k === "giz" ? "start" : "end" });
      T2.fim();
    });
    m.aoMudar(function () {
      var v = vil.valor(), k = mat.valor(), F = +forca.value, que = (k === "giz" && F >= QB[v][0]) || (k === "aco" && F >= QB[v][2]), am = k === "aco" && F > QB[v][1];
      if (F > 0) usados[v] = 1; if (que && k === "giz") giz[v] = 1; if (am) aco[v] = 1;
      m.placar([["Vilão", VIL[v][0]], ["Onde ele ataca", VIL[v][2]], ["A peça", que ? "quebrou" : am ? "amassou para sempre" : F ? "volta ao normal" : "descansando"]]);
      var COMO = { tracao: "Quebrou reto, atravessado: a tração separa uma fatia da outra.", compressao: "Esmagou em cunhas inclinadas. Repare: o giz aguentou três vezes mais aperto do que puxão.", flexao: "Abriu por baixo, onde a flexão estica. Foi o vilão que venceu com menos força.", torcao: "Quebrou em espiral: torcer também é puxar, só que na diagonal de 45°.", cisalhamento: "Uma metade escorregou e largou a outra, como num corte de tesoura." };
      if (que) m.diz("perigo", k === "giz" ? COMO[v] : "O aço avisou antes: afinou ou escorregou bastante, e só então rompeu.");
      else if (am) m.diz("alerta", "Passou do ponto: se você soltar, o aço não volta mais. Ele amassa em vez de quebrar, e esse aviso salva vidas.");
      else m.diz("neutro", F ? VIL[v][0] + " " + VIL[v][1] + "." + (k === "giz" ? " No giz quase não se vê nada, até quebrar." : "") : "Sem força, a peça descansa. Aumente devagar.");
      if (Object.keys(usados).length === 5) m.estrela(0, "Você enfrentou os cinco! Na vida real eles quase sempre atacam juntos.");
      if (Object.keys(giz).length === 5) m.estrela(1, "O giz é forte no aperto e fraco em tudo que estica. Pedra, tijolo e concreto são assim também.");
      if (Object.keys(aco).length >= 3) m.estrela(2, "Material que avisa antes de romper se chama dúctil. É por isso que se põe aço dentro do concreto.");
    });
  }

  V.registrar({ "3.3": simBarco, "3.5": simCabos, "4.3": simViloes });
})();
