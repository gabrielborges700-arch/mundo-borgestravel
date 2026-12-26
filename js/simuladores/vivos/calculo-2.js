/**
 * vivos/calculo-2.js — a obra de verdade em cima do gráfico, segunda leva (26/12/2026)
 * 1.8 o pilar que flamba · 3.7 a barra puxada por pesos · 4.7 a tábua e o pilar torto
 * 5.7 o caminhão atravessando · 5.8 a viga de três apoios · 6.9 o prédio que inclina e pesa
 *
 * Mesmas regras do calculo.js: a cena usa a conta que a calculadora acabou de fazer.
 * Tirar a linha deste arquivo do index.html devolve estas seis runas só com o gráfico.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V || !V.vida || !V.ligarCalculo) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util, ligar = V.ligarCalculo, H = 200, FINO = { stroke: "#2b2118", "stroke-width": 1 };
  function folha(T, k, x, y, w, h) { T.ret(k, x, y, w, h, { class: "pv-folha", rx: 3 }); }

  // =====================================================================
  // 1.8 — carregar o pilar até ele sair de lado (ou esmagar)
  // =====================================================================
  V.calculos["1.8"] = function (m, tela) {
    V.vida(m, { id: "1.8", alto: H, desce: tela.g, estrelas: ["carregue até o fim uma peça bem esbelta e veja ela fugir de lado (χ menor que 0,5)", "carregue até o fim uma peça curta e grossa, que quase não perde força (χ de 0,85 ou mais)"],
      nota: "Na cena de cima, a curva do pilar está aumentada, e o teste vai até a resistência de cálculo, que já tem folga: um pilar de verdade aguentaria um pouco mais." });
    var T = m.fundoVivo, pos = m.particulas(), T2 = m.tela(), s = {}, e = { t: -1 }, B0 = 186, X = 330, KY = 21, CB = 9, DUR = 2.6;
    m.acao({ id: "rc18-carregar", rotulo: "Carregar até o fim" }, function () { if (!s.r) return; e = { t: 0 }; m.som("pedra"); m.acordar(); });
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return;
      var ens = e.t >= 0; if (ens) e.t = par ? 9 : e.t + dt;
      var Nk = r.NRd / 1.4, alvo = Math.max(Nk, v.N), carga = ens ? v.N + (alvo - v.N) * lim(e.t / DUR, 0, 1) : v.N, uso = r.NRd > 0 ? 1.4 * carga / r.NRd : 9, fim = (ens && e.t >= DUR) || uso > 1.0001, esb = r.fator < 0.7 && v.mat !== "alvenaria", qd = m.suave(s, "qd", fim ? 1 : 0, dt, 0.22);
      if (ens && e.t >= DUR && !e.fim) {
        e.fim = 1; m.som("queda"); pos.jogar({ x: X, y: esb ? B0 - v.h * KY / 2 : B0 - 20, n: 22, lx: 30, vy: -60, abre: 3, g: 260, vida: 0.9, r: 3.6, cor: v.mat === "madeira" ? ["#c69259", "#8a5a2c"] : v.mat === "aco" ? ["#8a979d", "#5b6a72"] : ["#c08a62", "#a56b45", "#d8c9b4"], chao: B0 });
        m.diz("alerta", (esb ? "Fugiu de lado! " : "Cedeu sem entortar quase nada. ") + "Com " + fmt(Nk, 0) + " kN o pilar chegou ao limite, e a altura cobrou " + fmt((1 - r.fator) * 100, 0) + "% da força que ele teria se fosse bem baixinho.");
        if (r.fator < 0.5) m.estrela(1, "O material nem chegou perto do limite dele: quem desistiu foi a forma, comprida e fina demais. Isso é flambagem.");
        if (r.fator >= 0.85) m.estrela(2, "Peça curta e grossa usa quase toda a força do material. Encurtar o pilar, ou travá-lo no meio, vale tanto quanto engordar.");
      }
      var h = m.suave(s, "h", v.h * KY, dt), lg = m.suave(s, "lg", v.mat === "aco" ? v.B : v.mat === "madeira" ? v.b : v.t, dt), w = Math.max(6, lg * 1.35), fl = m.suave(s, "fl", 1 + (1 - r.fator) * (v.mat === "alvenaria" ? 3 : 9) * lim(uso, 0, 1.1) * lim(uso, 0, 1.1), dt, 0.15) + (esb ? Math.min(34, h * 0.24) : 4) * qd, desce = (esb ? Math.min(20, h * 0.16) : 12) * qd, top = B0 - h + desce;
      var ex = function (u) { return X + fl * Math.sin(Math.PI * u); };
      T.ini(); m.cenario(T, "f", "patio", -72, 290); T.sombra("sb", X, B0 + 2, 90, 8);
      // o piso que ele carrega e os dois muros que só guiam o piso
      T.bloco("sp", X - w / 2 - 14, B0 - 5, w + 28, 9, "pedra", FINO);
      var ds = "M", dd = [], ee = [], N = 20; for (var i = 0; i <= N; i++) { var u = i / N, y = B0 - 5 - u * (B0 - 5 - top), x = ex(u), d = fl * Math.PI * Math.cos(Math.PI * u) / (h || 1), c = 1 / Math.sqrt(1 + d * d), gordo = esb ? 1 : 1 + 0.35 * qd * Math.exp(-Math.pow((u - 0.18) / 0.12, 2)); ee.push(n1(x - w / 2 * c * gordo) + " " + n1(y - w / 2 * c * d * 0.6)); dd.unshift(n1(x + w / 2 * c * gordo) + " " + n1(y + w / 2 * c * d * 0.6)); }
      T.forma("pl", ds + ee.join("L") + "L" + dd.join("L") + "Z", v.mat === "aco" ? "aco" : v.mat === "madeira" ? "madeirape" : "tijolo", FINO, 1);
      // o lado de dentro da curva é espremido; o de fora alivia
      T.cam("ap", U.linha(ee.map(function (q) { return q.split(" ").map(Number); })), { fill: "none", stroke: V.COMPRESSAO, "stroke-width": n1(1 + 3 * lim(uso, 0, 1)), opacity: n1(0.25 + 0.6 * lim(uso, 0, 1)) });
      if (v.mat === "alvenaria") { var ju = ""; for (i = 1; i < Math.round(v.h / 0.2); i++) { u = i * 0.2 / v.h; ju += "M" + n1(ex(u) - w / 2) + " " + n1(B0 - 5 - u * (B0 - 5 - top)) + "h" + n1(w); } T.cam("ju", ju || "M0 0", { stroke: "#efe3cd", "stroke-width": 1, fill: "none", opacity: 0.8 }); }
      T.cam("tr", qd > 0.1 && v.mat !== "aco" ? (esb ? "M" + n1(ex(0.5) + w / 2) + " " + n1((B0 + top) / 2) + "l" + n1(-w * 0.5) + " 3l3 5l" + n1(-w * 0.3) + " 2" : "M" + n1(X - w * 0.2) + " " + (B0 - 8) + "l3 -12l-4 -10l5 -13M" + n1(X + w * 0.25) + " " + (B0 - 8) + "l-4 -14l4 -9") : "M0 0", { fill: "none", stroke: "#1f1712", "stroke-width": n1(2 * qd) });
      T.bloco("lj", X - 88, top - CB, 176, CB, "concreto", FINO);
      [-1, 1].forEach(function (l, i) { T.bloco("gu" + i, X + l * 100 - 7, B0 - 150, 14, 152, "vigape", Object.assign({}, FINO)); });
      // cada bloco de pedra em cima pesa 25 kN
      var nb = Math.min(48, Math.round(carga / 25)); for (i = 0; i < nb; i++) { var fila = Math.floor(i / 8), co = i % 8; T.bloco("bl" + i, X - 82 + co * 20.6, top - CB - 9 - fila * 9, 20, 9, "ferro", FINO); }
      T.img("ge", "obr-g3", 128, B0 - 1.7 * KY, 1.42 * KY, 1.7 * KY); T.fim(); pos.passo(dt);
      T2.ini(); folha(T2, "p", 10, 10, 176, 60); T2.txt("p1", 19, 31, "carga: " + fmt(carga, 0) + " kN"); T2.ret("b0", 19, 42, 156, 14, { fill: "rgba(74,51,32,.2)", rx: 3 }); T2.ret("b1", 19, 42, 156 * lim(uso, 0, 1), 14, { fill: uso > 0.95 ? "#c62828" : "#c75b12", rx: 3 });
      T2.txt("av", 588, 32, fim ? (esb ? "Flambou!" : "Esmagou!") : "", { class: "pv-t pv-g pv-perigo", "text-anchor": "end" }); m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { e = { t: -1 }; pos.limpar(); });
  };

  // =====================================================================
  // 3.7 — a barra puxada por pesos de ferro
  // =====================================================================
  V.calculos["3.7"] = function (m, tela) {
    V.vida(m, { id: "3.7", alto: H, desce: tela.g, estrelas: ["quebre uma barra que não avisa: ela tem de partir em duas", "estique o aço ou o alumínio além do limite, solte os pesos e veja que a barra não volta"],
      nota: "Na cena de cima, cada disco de ferro pesa meia tonelada (uns 5 kN), o ponteiro dá uma volta por milímetro e o esticão da barra está aumentado; depois do limite, o quanto ela espicha é só ilustração." });
    var T = m.fundoVivo, pos = m.particulas(), T2 = m.tela(), s = { me: 0 }, YB = 84, X0 = 66, XP = 520, CH = 188, solto = false;
    var bt = m.acao({ id: "rc37-soltar", rotulo: "Soltar os pesos" }, function () { solto = !solto; bt.innerHTML = solto ? "Pendurar de novo" : "Soltar os pesos"; m.som("ferro"); m.acordar(); });
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return;
      if (r.quebrou && !s.q0) { s.q0 = 1; if (!s.novo) m.som("estalo"); pos.jogar({ x: X0 + 40 + v.Lm * 14, y: YB, n: 20, lx: 8, ly: 8, abre: 4, vy: -60, g: 300, vida: 0.8, r: 3.4, cor: v.mat === "madeira" ? ["#c69259", "#8a5a2c"] : ["#c9c2b4", "#948c7e"], chao: CH }); m.estrela(1, "Partiu de uma vez, sem esticar antes. Concreto puxado e madeira puxada além do limite não dão aviso."); }
            if (solto && s.foi) m.estrela(2, "Os pesos saíram e a barra continua comprida. Isso é escoar: a parte elástica volta, a outra fica para sempre.");
      s.novo = 0; var cai = m.suave(s, "cai", r.quebrou ? 1 : 0, dt, 0.12), pux = solto || r.quebrou ? 0 : 1, resto = s.foi && !r.quebrou ? 30 : 0;
      var L = m.suave(s, "L", 70 + v.Lm * 25, dt), esp = m.suave(s, "esp", 5 + Math.sqrt(v.Acm) * 9, dt), dl = m.suave(s, "dl", r.passou ? (r.quebrou ? 0 : 22 * pux + resto) : lim(r.delta * 5, 0, 60) * pux + (s.foi ? resto : 0), dt, solto ? 0.08 : 0.2), nd = Math.round(v.Pk / 5), xe = X0 + L + dl, cl = v.mat === "aco" ? "aco" : v.mat === "aluminio" ? "aluminio" : v.mat === "concreto" ? "concreto" : "madeira";
      var ab = solto ? CH : 128 + dl * 0.3; ab = m.suave(s, "ab", r.quebrou ? CH : ab, dt, 0.1); var topo = ab - nd * 3 - 4; if (!solto && !r.quebrou) { topo = 116 + dl * 0.3; ab = topo + 4 + nd * 3; }
      T.ini(); m.cenario(T, "f", "forja", -80, 290); T.sombra("sb", 300, CH + 2, 260, 8);
      T.bloco("pa", 14, 30, 40, CH - 30, "pedra", FINO); T.bloco("ga", 50, YB - 20, 18, 40, "ferro", FINO); T.bloco("po", XP - 8, YB + 4, 16, CH - YB - 4, "vigape", FINO); T.bloco("me", 60, CH - 34, 0, 0, "madeira");
      if (r.quebrou) {
        var mei = X0 + L * 0.55; T.forma("b1", "M" + X0 + " " + n1(YB - esp / 2) + "H" + n1(mei) + "l-4 " + n1(esp * 0.3) + "l6 " + n1(esp * 0.3) + "l-5 " + n1(esp * 0.4) + "H" + X0 + "Z", cl, Object.assign({ transform: "rotate(" + n1(cai * 7) + " " + X0 + " " + YB + ")" }, FINO));
        T.forma("b2", "M" + n1(xe) + " " + n1(YB - esp / 2) + "H" + n1(mei + 3) + "l-4 " + n1(esp * 0.3) + "l6 " + n1(esp * 0.3) + "l-5 " + n1(esp * 0.4) + "H" + n1(xe) + "Z", cl, Object.assign({ transform: "translate(" + n1(cai * Math.min(40, XP - 30 - xe)) + " " + n1(cai * (CH - YB - esp / 2)) + ")" }, FINO));
      } else {
        // a barra afina quando estica; depois do limite, forma um pescoço
        var pesc = s.foi ? 0.45 : 0, afi = lim(r.delta / (v.Lm * 10), 0, 0.2) * pux; T.forma("b0", U.faixa(X0, xe, function () { return YB; }, esp, 2).replace(/^.*$/, function () { var a = [], b = []; for (var i = 0; i <= 24; i++) { var u = i / 24, w = esp / 2 * (1 - afi) * (1 - pesc * Math.exp(-Math.pow((u - 0.6) / 0.09, 2))); a.push(n1(X0 + (xe - X0) * u) + " " + n1(YB - w)); b.unshift(n1(X0 + (xe - X0) * u) + " " + n1(YB + w)); } return "M" + a.join("L") + "L" + b.join("L") + "Z"; }), cl, FINO);
        var us = lim(r.sigma / v.lim, 0, 1) * pux; T.cam("cor", "M" + X0 + " " + YB + "H" + n1(xe), { stroke: "#d32f2f", "stroke-width": n1(Math.max(2, esp * 0.7)), opacity: n1(us * 0.45) });
        T.cam("mk", [1, 2, 3, 4, 5, 6, 7].map(function (i) { return "M" + n1(X0 + (xe - X0) * i / 8) + " " + n1(YB - esp / 2) + "v" + n1(esp); }).join(""), { stroke: "#2b2118", "stroke-width": 0.8, opacity: 0.5 });
      }
      T.lin("ref", X0 + L, YB - 34, X0 + L, YB + 26, "#fff8e6", 1.4, { "stroke-dasharray": "4 3", opacity: r.quebrou ? 0 : 0.9 });
      T.bloco("gr", xe - 4, YB - 15, 15, 30, "ferro", Object.assign({ transform: r.quebrou ? "translate(" + n1(cai * Math.min(40, XP - 30 - xe)) + " " + n1(cai * (CH - YB - 15)) + ")" : null }, FINO));
      T.cam("ca", r.quebrou ? "M" + n1(xe + 40) + " " + (CH - 6) + "Q" + (XP - 20) + " " + CH + " " + (XP - 10) + " " + (YB - 14) : "M" + n1(xe + 10) + " " + YB + (solto ? "Q" + n1((xe + XP) / 2) + " " + (YB + 22) + " " : "L") + XP + " " + (YB - 21), { fill: "none", stroke: "#3a3f42", "stroke-width": 3 });
      T.lin("cv", XP + 21, YB, XP + 21, topo, "#3a3f42", 3); T.cir("ro", XP, YB, 21, { class: "pv-m pv-ferro", stroke: "#1c1713", "stroke-width": 2 }); var gi = xe / 21; T.lin("r1", XP, YB, XP + 17 * Math.cos(gi), YB + 17 * Math.sin(gi), "#c9cfd2", 3); T.cir("rc", XP, YB, 4, { fill: "#c9cfd2" });
      T.bloco("pr", XP - 7, topo, 56, 4, "aco", FINO); for (var i = 0; i < 20; i++) if (i < nd) T.bloco("di" + i, XP - 4, topo + 4 + i * 3, 50, 3, i % 2 ? "ferro" : "latao", { stroke: "#1c1713", "stroke-width": 0.5 });
      T.fim(); pos.passo(dt);
      T2.ini(); folha(T2, "p", 12, 10, 176, 50); T2.txt("p1", 21, 29, "pesos: " + fmt(v.Pk * 1000 / 9.81 / 1000, 1) + " t"); T2.txt("p2", 21, 52, r.quebrou ? "partiu" : solto && s.foi ? "ficou comprida" : solto ? "voltou" : r.passou ? "escoou" : "esticou " + fmt(r.delta, 2) + " mm", { class: "pv-t" + (r.passou ? " pv-perigo" : "") });
      // o relógio que mede o esticão: uma volta por milímetro
      var cx = 432, cy = 36, a = (r.quebrou ? 0 : m.suave(s, "rel", (r.passou ? 0.25 : r.delta) * pux, dt, 0.25)) * 2 * Math.PI - Math.PI / 2; T2.cir("re", cx, cy, 27, { fill: "#fffaf0", stroke: "#8a6a2c", "stroke-width": 3.5 }); T2.cam("rt", Array.from({ length: 10 }, function (_, i) { var b = i / 10 * 2 * Math.PI; return "M" + n1(cx + 20 * Math.cos(b)) + " " + n1(cy + 20 * Math.sin(b)) + "L" + n1(cx + 24 * Math.cos(b)) + " " + n1(cy + 24 * Math.sin(b)); }).join(""), { stroke: "#2b2118", "stroke-width": 1.4 }); T2.lin("rp", cx, cy, cx + 20 * Math.cos(a), cy + 20 * Math.sin(a), "#c62828", 2.4); T2.cir("ri", cx, cy, 3, { fill: "#2b2118" });
      m.beira(T2); T2.fim();
    });
    return ligar(m, s, function (v, r) { if (s.mt !== v.mat + v.Acm + v.Lm || !r.passou && !s.foi) s.foi = 0; if (s.mt !== v.mat + v.Acm + v.Lm) s.foi = 0; s.mt = v.mat + v.Acm + v.Lm; if (r.passou && !r.quebrou) s.foi = 1; if (!r.quebrou) { s.q0 = 0; pos.limpar(); } if (solto) { solto = false; bt.innerHTML = "Soltar os pesos"; } });
  };

  // =====================================================================
  // 4.7 — a tábua sobre o riacho e o pilar com a carga fora do centro
  // =====================================================================
  V.calculos["4.7"] = function (m, tela) {
    V.vida(m, { id: "4.7", alto: H, desce: tela.g, estrelas: ["parta uma tábua: a tensão tem de passar de 42 MPa", "no pilar, afaste a carga do centro até a base abrir do outro lado"],
      nota: "Na cena de cima, cada saco pesa 50 kg, a espessura da tábua está dobrada e a flecha, aumentada 5 vezes." });
    var F = m.fundoVivo, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = {}, YA = 128, K = 57;
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return; var viga = v.modo === "viga"; F.ini(); m.cenario(F, "f", viga ? "rio" : "patio", viga ? -62 : -72, 290); F.fim(); T.ini();
      if (viga) {
        var cai = r.sigMPa > 42; if (cai && !s.c0) { s.c0 = 1; m.som("estalo"); pos.jogar({ x: 300, y: YA, n: 18, lx: 20, vy: -90, abre: 4, g: 330, vida: 0.9, r: 3.6, cor: ["#c69259", "#8a5a2c", "#e0b57c"], chao: 190 }); pos.jogar({ x: 300, y: 184, n: 24, lx: 60, vy: -120, abre: 3, g: 300, vida: 1, r: 3.4, cor: ["#dff3f8", "#a9d3e0"] }); m.estrela(1, "Estalou embaixo, onde a madeira estica, bem no meio do vão. É ali que o momento é maior."); } if (!cai) s.c0 = 0;
        var q = m.suave(s, "q", cai ? 1 : 0, dt, 0.16), L = m.suave(s, "L", v.L * K, dt), h = m.suave(s, "h", v.H / 100 * K * 2, dt), pf = m.suave(s, "pf", v.B / 100 * K * 1.1, dt), fl = m.suave(s, "fl", lim(r.flecha / 1000 * K * 5, 0, 46), dt), x0 = 300 - L / 2, x1 = 300 + L / 2;
        T.bloco("m1", -10, YA, x0 + 22, 90, "muro", FINO); T.bloco("m2", x1 - 12, YA, 620 - x1, 90, "muro", FINO);
        var ej = function (u) { var a = Math.min(u, 1 - u); return YA - h / 2 + fl * (3 * a - 4 * a * a * a); }, cor = lim(r.sigMPa / 12, 0, 1);
        if (q < 0.03) {
          var ci = []; for (var i = 0; i <= 18; i++) ci.push([x0 - 12 + (L + 24) * i / 18, ej(lim(i / 18, 0, 1)) - h / 2]);
          T.cam("to", U.linha(ci) + "L" + ci.slice().reverse().map(function (p) { return n1(p[0] + pf * 0.6) + " " + n1(p[1] - pf * 0.75); }).join("L") + "Z", Object.assign({ class: "pv-m pv-viga" }, FINO)); T.forma("ta", U.faixa(x0 - 12, x1 + 12, ej, h, 18), "madeira", FINO);
          T.cam("es", U.linha(Array.from({ length: 13 }, function (_, i) { var u = 0.2 + 0.6 * i / 12; return [x0 + L * u, ej(u) + h / 2 - 1]; })), { fill: "none", stroke: "#d32f2f", "stroke-width": n1(1.5 + cor * 3), opacity: n1(cor * 0.9), "stroke-linecap": "round" });
          T.cam("ec", U.linha(Array.from({ length: 13 }, function (_, i) { var u = 0.2 + 0.6 * i / 12; return [x0 + L * u, ej(u) - h / 2 + 1]; })), { fill: "none", stroke: V.COMPRESSAO, "stroke-width": n1(1.5 + cor * 3), opacity: n1(cor * 0.9), "stroke-linecap": "round" });
          T.cam("lt", "M" + n1(x0) + " " + YA + "H" + n1(x1), { stroke: "#fff8e6", "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: 0.8 });
        } else { var an = Math.min(48, Math.asin(lim(58 / (L / 2), 0, 1)) * 57.3) * q; [[x0, 1], [x1, -1]].forEach(function (p, i) { var a = p[0], l = p[1]; T.forma("h" + i, "M" + n1(a - l * 12) + " " + n1(YA - h) + "H" + n1(300 - l * 4) + "l" + l * 8 + " " + n1(h * 0.3) + "l" + -l * 10 + " " + n1(h * 0.3) + "l" + l * 7 + " " + n1(h * 0.4) + "H" + n1(a - l * 12) + "Z", "madeira", Object.assign({ transform: "rotate(" + n1(an * l) + " " + n1(a) + " " + YA + ")" }, FINO)); }); }
        var ns = Math.round(v.P * 1000 / 9.81 / 50), pe = Math.max(3, Math.min(8, Math.floor(L / 22))); for (i = 0; i < ns; i++) { var fi = Math.floor(i / pe), co = i % pe, xs = 300 + (co - (Math.min(pe, ns - fi * pe) - 1) / 2) * 17, ys = ej(0.5) - h / 2 - pf * 0.35 - 14 - fi * 10 + q * 66; T.img("sc" + i, "saco", xs - 11, ys, 22, 18); }
      } else {
        var KX = 2.5, w = m.suave(s, "w", v.H * KX, dt), d = m.suave(s, "d", v.B * KX * 0.35, dt), ee = m.suave(s, "ee", v.e * KX, dt), x = 300, B0 = 162, ht = 84, ab = m.suave(s, "ab", r.tracao ? lim(-r.oposto / (r.lado || 1) * 12, 1.5, 9) : 0, dt), tb = B0 - ht, a = m.suave(s, "a", Math.sqrt(v.N) * 1.7, dt), gi = "rotate(" + n1(ab) + " " + n1(x + w / 2) + " " + B0 + ")";
        if (r.tracao) m.estrela(2, "A carga saiu do miolo, o terço do meio da seção, e o lado de lá passou a ser puxado. Pedra e tijolo não aceitam isso: a junta abre.");
        T.sombra("so", x, B0 + 4, w * 0.8 + 30, 8); T.bloco("sa", x - w / 2 - 24, B0, w + 48, 12, "pedra", FINO);
        T.forma("la", "M" + n1(x + w / 2) + " " + tb + "l" + n1(d) + " " + n1(-d * 0.6) + "V" + n1(B0 - d * 0.6) + "L" + n1(x + w / 2) + " " + B0 + "Z", "madeirape", Object.assign({ transform: gi }, FINO)); T.forma("tp", "M" + n1(x - w / 2) + " " + tb + "l" + n1(d) + " " + n1(-d * 0.6) + "h" + n1(w) + "l" + n1(-d) + " " + n1(d * 0.6) + "Z", "viga", Object.assign({ transform: gi }, FINO));
        T.bloco("pi", x - w / 2, tb, w, ht, "madeirape", Object.assign({ transform: gi }, FINO));
        // cada fatia pintada com a tensão que ela leva: azul espreme, vermelho estica
        for (i = 0; i < 10; i++) { var u = (i + 0.5) / 10, ten = r.c1 + r.c2 * (u * 2 - 1); T.ret("f" + i, x - w / 2 + w * i / 10, tb, w / 10 + 0.4, ht, { fill: ten < 0 ? "#d32f2f" : V.COMPRESSAO, opacity: n1(lim(Math.abs(ten) / 14, 0.04, 0.72)), transform: gi }); var alt = lim(Math.abs(ten) * 1.1, 0, 26); if (alt > 1.5) T.seta("s" + i, x - w / 2 + w * u, ten < 0 ? B0 + 12 : B0 + 14 + alt * 0.7, x - w / 2 + w * u, ten < 0 ? B0 + 14 + alt * 0.7 : B0 + 12, ten < 0 ? V.TRACAO : V.COMPRESSAO, 2); }
        T.lin("ei", x, tb - 6, x, B0, "#fff8e6", 1.3, { "stroke-dasharray": "4 4", transform: gi }); T.ret("nu", x - w / 6, B0 - 5, w / 3, 5, { fill: "#2f8f4e", stroke: "#fff8e6", "stroke-width": 0.8, transform: gi });
        T.bloco("ap", x + ee - 7, tb - 6, 14, 6, "ferro", Object.assign({ transform: gi }, FINO)); T.bloco("cg", x + ee - a, tb - 6 - a * 1.1, a * 2, a * 1.1, "ferro", Object.assign({ transform: gi }, FINO));
      }
      T.fim(); pos.passo(dt);
      T2.ini(); folha(T2, "p", 10, 10, 180, 52); if (viga) { T2.txt("p1", 19, 30, "peso: " + fmt(v.P * 1000 / 9.81, 0) + " kg"); T2.txt("p2", 19, 53, "flecha: " + (cai ? "partiu" : fmt(r.flecha, 1) + " mm"), { class: "pv-t" + (r.okF && !cai ? "" : " pv-perigo") }); } else { T2.txt("p1", 19, 30, "aperta " + fmt(r.lado, 1) + " MPa"); T2.txt("p2", 19, 53, (r.tracao ? "puxa " : "e ") + fmt(Math.abs(r.oposto), 1) + " MPa", { class: "pv-t" + (r.tracao ? " pv-perigo" : "") }); }
      T2.txt("av", 588, 32, viga ? (cai ? "Partiu!" : r.ok ? "" : "Reprovada") : r.tracao ? "A base abriu" : "", { class: "pv-t pv-g pv-perigo", "text-anchor": "end" }); m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { if (!(s.r && s.r.sigMPa > 42)) pos.limpar(); });
  };

  // =====================================================================
  // 5.7 — o caminhão atravessa e a ponte sente
  // =====================================================================
  V.calculos["5.7"] = function (m, tela) {
    V.vida(m, { id: "5.7", alto: H, desce: tela.g, estrelas: ["ache onde o caminhão mais pesa no apoio A", "com o vão de 40 m, ache a pior posição para o momento numa seção a 25% do vão"],
      nota: "Na cena de cima, a ponte afunda na forma certa para a posição das rodas, mas muito aumentada." });
    var T = m.fundoVivo, T2 = m.tela(), s = { tr: [] }, YP = 116, K = 12.4, anda = 0;
    m.acao({ id: "rc57-andar", rotulo: "Atravessar a ponte" }, function () { anda = 1; s.tr = []; s.pp = -3; m.som("carroca"); m.acordar(); });
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return;
      if (anda) { s.pp = par ? v.L + 3 : s.pp + dt * (v.L + 6) / 6; var al = Math.min(+tela.pos.max, Math.round(s.pp * 2) / 2); if (+tela.pos.value !== al) { s.meu = 1; tela.pos.value = al; tela.pos.dispatchEvent(new Event("input", { bubbles: true })); } if (s.pp >= v.L + 3) anda = 0; }
      if (r.noPior && r.naPonte) { if (v.tipo === "reacao") m.estrela(1, "Quanto mais perto do apoio, mais ele carrega. Por isso a cabeceira da ponte sofre toda vez que um caminhão entra."); if (v.tipo === "momento" && v.L === 40 && v.pct === 25) m.estrela(2, "A pior posição acompanha a seção: cada pedaço da ponte tem o seu pior lugar para o caminhão parar."); }
      var L = m.suave(s, "L", v.L * K, dt), x0 = 300 - L / 2, e = L / v.L, p = anda ? s.pp : m.suave(s, "p", v.p, dt, 0.12);
      // a linha elástica de uma viga simples com três rodas
      var fl = function (x) { var y = 0; [p - 1.5, p, p + 1.5].forEach(function (a) { if (a <= 0 || a >= v.L) return; var b = v.L - a, z = x <= a ? x : v.L - x, c = x <= a ? b : a; y += c * z * (v.L * v.L - c * c - z * z) / (6 * v.L); }); return y; };
      var kf = 20 / (3 * Math.pow(v.L, 3) / 48) * Math.pow(v.L / 40, 0.8), Y = function (x) { return YP + (x > 0 && x < v.L ? fl(x) * kf : 0); }, X = function (x) { return x0 + x * e; };
      T.ini(); m.cenario(T, "f", "vale", -66, 290); [[-10, x0 + 8], [x0 + L - 8, 610]].forEach(function (b, i) { T.bloco("mg" + i, b[0], YP, Math.max(5, b[1] - b[0]), 100, "muro", FINO); });
      T.forma("vg", U.faixa(x0 - 6, x0 + L + 6, function (u) { return Y(u * v.L) + 9; }, 11, 30), "aco", FINO); T.forma("pi", U.faixa(x0 - 6, x0 + L + 6, function (u) { return Y(u * v.L) + 2; }, 5, 30), "concreto", FINO);
      T.cam("ne", Array.from({ length: 19 }, function (_, i) { var x = v.L * (i + 1) / 20; return "M" + n1(X(x)) + " " + n1(Y(x) + 4) + "v10"; }).join(""), { stroke: "#2b2118", "stroke-width": 1, opacity: 0.6 });
      // a seção (ou o apoio) que está sendo estudada, mais vermelha quanto mais perto do pior caso
      var it = r.pior ? lim(Math.abs(r.V / r.pior), 0, 1) : 0, xs = v.tipo === "reacao" ? 0 : v.a, vm = U.mistura("#ffe08a", "#d32f2f", it); T.cir("ha", X(xs), Y(xs) + 8, 8 + it * 13, { fill: vm, opacity: n1(0.25 + it * 0.35) }); T.cir("hb", X(xs), Y(xs) + 8, 5, { fill: vm, stroke: "#2b2118", "stroke-width": 1.4 }); if (v.tipo === "reacao") T.seta("ra", X(0), YP + 62, X(0), YP + 62 - 40 * it, V.COMPRESSAO, 7);
      // o caminhão de 3 eixos, na escala do vão
      var es = e, yc = function (x) { return Y(x); }, px = X(p), gr = Math.atan2(yc(p + 1.5) - yc(p - 1.5), 3 * e) * 57.3; T.sombra("st", px, yc(p) + 2, 3 * es, 3);
      var tf = "translate(" + n1(px) + " " + n1(yc(p)) + ") rotate(" + n1(gr) + ") scale(" + n1(es / 10 * 100) / 100 + ")"; T.bloco("cb", -30, -36, 44, 24, "madeira", Object.assign({ transform: tf }, FINO)); T.cam("cd", "M16 -12V-34H26L32 -23H34V-12Z", { fill: "#b3401f", stroke: "#2b2118", "stroke-width": 1.2, transform: tf }); T.cam("cv", "M19 -24V-31H25L29 -24Z", { fill: "#bfe0ea", stroke: "#2b2118", "stroke-width": 0.8, transform: tf }); T.ret("ch", -30, -13, 64, 4, { fill: "#2f3437", transform: tf }); T.cam("ca", "M-28 -36q8 -9 14 -4q7 -7 13 0q7 -5 13 4z", { fill: "#7d766a", stroke: "#2b2118", "stroke-width": 0.8, transform: tf });
      [-15, 0, 15].forEach(function (x, i) { T.cir("w" + i, x, -5.5, 5.8, { fill: "#1f1b18", stroke: "#8a8f92", "stroke-width": 1.8, transform: tf }); var g = p * 1.8; T.lin("y" + i, x - 3.4 * Math.cos(g), -5.5 - 3.4 * Math.sin(g), x + 3.4 * Math.cos(g), -5.5 + 3.4 * Math.sin(g), "#c9cfd2", 1.6, { transform: tf }); });
      T.fim();
      if (!s.tr.length || s.tr[s.tr.length - 1][0] !== v.p) { s.tr = s.tr.filter(function (q) { return q[0] !== v.p; }); s.tr.push([v.p, r.V]); }
      T2.ini(); folha(T2, "p", 10, 10, 210, 58); var py = function (a) { return r.pior ? 52 - lim(a / Math.abs(r.pior), -1, 1) * 18 : 52; }, pt = s.tr.slice().sort(function (a, b) { return a[0] - b[0]; }); T2.txt("p1", 18, 28, "o esforço, ponto a ponto", { class: "pv-t pv-mini" }); T2.lin("pz", 18, 52, 212, 52, "#8a7350", 1);
      T2.cam("pc", pt.map(function (q) { var x = 18 + (q[0] + 3) / (v.L + 6) * 194; return "M" + n1(x) + " 52V" + n1(py(q[1])); }).join("") || "M0 0", { stroke: "#c75b12", "stroke-width": n1(Math.max(2, 194 / (2 * v.L + 12) - 0.4)) }); T2.cir("pp", 18 + (v.p + 3) / (v.L + 6) * 194, py(r.V), 4, { fill: vm, stroke: "#2b2118", "stroke-width": 1.2 });
      T2.txt("av", 588, 32, r.noPior && r.naPonte ? "O pior lugar!" : r.naPonte ? fmt(it * 100, 0) + "% do pior" : "", { class: "pv-t pv-g" + (r.noPior ? " pv-perigo" : ""), "text-anchor": "end" }); m.beira(T2); T2.fim();
    });
    return ligar(m, s, function (v) { var k = v.tipo + v.L + v.a; if (k !== s.kk) { s.kk = k; s.tr = []; } if (!s.meu && anda) anda = 0; s.meu = 0; });
  };

  // =====================================================================
  // 5.8 — a viga de três apoios: a reserva escondida
  // =====================================================================
  V.calculos["5.8"] = function (m, tela) {
    V.vida(m, { id: "5.8", alto: H, desce: tela.g, estrelas: ["tire o pilar do meio com carga em cima, sem a viga cair", "faça a viga desabar com um vão pelo menos duas vezes maior que o outro"],
      nota: "Na cena de cima, cada bloco vale 10 kN por metro e a flecha está aumentada. Sem o pilar do meio, a viga vira uma só, de ponta a ponta, com momento q·L² ÷ 8 no meio; ela cai quando esse momento passa do mesmo Mp." });
    var T = m.fundoVivo, pos = m.particulas(), T2 = m.tela(), s = {}, YV = 96, CH = 186, K = 25, sem = false;
    var bt = m.acao({ id: "rc58-tirar", rotulo: "Tirar o pilar do meio" }, function () { sem = !sem; bt.innerHTML = sem ? "Devolver o pilar" : "Tirar o pilar do meio"; m.som("pedra"); m.acordar(); });
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return; var M0 = v.q * v.L * v.L / 8, cai = sem ? M0 >= 150 : r.fase === "colapso", rot = !sem && r.fase !== "elastica" && v.q > 0;
      if (sem && !cai && v.q > 0) m.estrela(1, "Caiu o pilar, não a viga: ela só aguentou porque o vão e a carga eram pequenos. O momento no meio foi a " + fmt(M0, 0) + " kN·m, abaixo dos 150.");
      if (!sem && cai && Math.max(v.L1, v.L2) >= 2 * Math.min(v.L1, v.L2)) m.estrela(2, "Quem manda é o vão maior: as duas rótulas nascem nele, e o vão pequeno assiste de pé.");
      if (cai && !s.c0) { s.c0 = 1; m.som("queda"); pos.jogar({ x: 300, y: CH - 6, n: 30, lx: 120, vy: -70, abre: 3, g: 120, vida: 1.2, r: 5, incha: 6, cor: ["#cbb893", "#a99773"], op: 0.6, chao: CH }); } if (!cai) s.c0 = 0;
      var q = m.suave(s, "q", cai ? 1 : 0, dt, 0.18), L1 = m.suave(s, "L1", v.L1, dt), L2 = m.suave(s, "L2", v.L2, dt), Lt = L1 + L2, x0 = 300 - Lt * K / 2, X = function (x) { return x0 + x * K; }, NN = 40, EI = 30000, ex = K * 20;
      // a forma de verdade: integra duas vezes o momento ÷ EI, zerando em cada apoio
      function curva(a, b, mom) { var n = NN, h = (b - a) / n, g = 0, y = 0, ys = [0]; for (var i = 1; i <= n; i++) { var g1 = g - (mom(a + (i - 0.5) * h) / EI) * h; y += (g + g1) / 2 * h; g = g1; ys.push(y); } var c = ys[n] / n; return ys.map(function (w, i) { return w - c * i; }); }
      var cor = function (y) { return 44 * Math.tanh(y * ex / 44); }, A, Bb, f;
      if (sem) { A = curva(0, v.L, function (x) { return v.q * x * (v.L - x) / 2; }); f = function (u) { var i = lim(u, 0, 1) * NN, k = Math.min(NN - 1, Math.floor(i)); return cor(A[k] + (A[k + 1] - A[k]) * (i - k)); }; }
      else { A = curva(0, v.L1, r.momento); Bb = curva(v.L1, v.L, r.momento); f = function (u) { var x = lim(u, 0, 1) * v.L, um = x <= v.L1, i = um ? x / v.L1 * NN : (x - v.L1) / v.L2 * NN, k = Math.min(NN - 1, Math.floor(i)), z = um ? A : Bb; return cor(z[k] + (z[k + 1] - z[k]) * (i - k)); }; }
      var alvo = CH - YV - 12, me = sem ? v.L / 2 : r.xRot, ia = sem ? 0 : r.critico === 1 ? 0 : v.L1, ib = sem ? v.L : r.critico === 1 ? v.L1 : v.L, dq = function (x) { return x <= ia || x >= ib ? 0 : (x < me ? (x - ia) / (me - ia) : (ib - x) / (ib - me)) * alvo * q; };
      var y = function (u) { return YV + f(u) * (1 - q) + dq(lim(u, 0, 1) * v.L); };
      T.ini(); m.cenario(T, "f", "canteiro-tarde", -70, 290); T.sombra("sb", 300, CH + 3, Lt * K / 2 + 30, 8);
      var pv = m.suave(s, "pv", sem ? 1 : 0, dt, 0.2); [[0, 0], [L1, 1], [Lt, 2]].forEach(function (a) { var d = a[1] === 1 ? pv * 110 : 0; if (d < 105) { T.bloco("pl" + a[1], X(a[0]) - 8, YV + 10 + d, 16, CH - YV - 10 - d, "concreto", FINO); T.bloco("cp" + a[1], X(a[0]) - 13, YV + 7 + d, 26, 6, "pedra", FINO); } });
      // o perfil de aço: duas mesas e a alma
      var ej = function (o) { return function (u) { return y(u) + o; }; }; T.forma("al", U.faixa(X(0) - 8, X(Lt) + 8, ej(0), 11, 60), "ferro", FINO); T.forma("ms", U.faixa(X(0) - 8, X(Lt) + 8, ej(-5.5), 3.4, 60), "aco", FINO); T.forma("mi", U.faixa(X(0) - 8, X(Lt) + 8, ej(5.5), 3.4, 60), "aco", FINO);
      // as rótulas: onde o aço todo da seção escoou
      function rotula(k, x, on) { var yy = y(x / v.L); T.cir(k + "h", X(x), yy, 15, { fill: "#ff8f1f", opacity: on ? 0.4 : 0 }); T.cir(k, X(x), yy, 5.5, { fill: "#c62828", stroke: "#fff8e6", "stroke-width": 1.8, opacity: on ? 1 : 0 }); } rotula("rb", v.L1, rot); rotula("rv", me, cai);
      // o quanto cada pedaço está pedindo: embaixo ou em cima, conforme o lado esticado
      var tr = "", MM = function (x) { return sem ? v.q * x * (v.L - x) / 2 : r.momento(x); }; for (var i = 0; i < 40; i++) { var x = v.L * (i + 0.5) / 40, mo = MM(x), u = x / v.L; if (Math.abs(mo) > 150 * 0.25) T.cir("mm" + i, X(x), y(u) + (mo > 0 ? 7 : -7), n1(1 + 2.4 * lim(Math.abs(mo) / 150, 0, 1)), { fill: "#d32f2f", opacity: 0.85 }); }
      var fil = Math.ceil(v.q / 10), nb = Math.max(2, Math.round(v.L)), lw = Lt * K / nb; for (var j = 0; j < fil; j++) for (i = 0; i < nb; i++) { var hh = j === fil - 1 ? (v.q - j * 10) / 10 : 1; u = (i + 0.5) / nb; T.bloco("b" + j + "_" + i, X(0) + lw * i + 0.6, y(u) - 7.5 - j * 5.4 - 5.4 * hh, lw - 1.2, 5.4 * hh, "tijolo", { stroke: "#3b2412", "stroke-width": 0.6 }); }
      T.fim(); pos.passo(dt);
      T2.ini(); folha(T2, "p", 10, 10, 184, 32); T2.txt("p1", 19, 32, sem ? "no meio: " + fmt(M0, 0) + " kN·m" : cai ? "2 rótulas: caiu" : rot ? "1 rótula: de pé" : "sem rótula"); T2.txt("av", 588, 32, cai ? "Desabou!" : "", { class: "pv-t pv-g pv-perigo", "text-anchor": "end" }); m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { if (!s.c0) pos.limpar(); });
  };

  // =====================================================================
  // 6.9 — o vento entorta, o peso aproveita
  // =====================================================================
  V.calculos["6.9"] = function (m, tela) {
    V.vida(m, { id: "6.9", alto: H, desce: tela.g, estrelas: ["faça o prédio cair só pelo peso dele: o γz tem de virar infinito", "erga 40 andares num vento de 45 m/s ou mais, com γz de no máximo 1,30"],
      nota: "Na cena de cima, a inclinação está muito aumentada. O risco claro é onde o prédio ficaria só com o vento; daí até o prédio é o que o peso deslocado acrescentou." });
    var F = m.fundoVivo, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = {}, B0 = 184, K = 1.38, XC = 330, W = 46, kk = 1;
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return; var cai = r.flamba;
      if (cai) m.estrela(1, "O núcleo é fino demais para a altura: cada tombinho faz o peso empurrar mais, e a conta nunca termina."); else if (v.n === 40 && v.V0 >= 45 && r.gz2 <= 1.3) m.estrela(2, "120 metros de pé, com vento forte. O segredo é a largura do núcleo: dobrar o lado dá umas 8 vezes mais rigidez.");
      if (cai && !s.c0) { s.c0 = 1; m.som("queda"); pos.jogar({ x: XC + 120, y: B0, n: 40, lx: 160, vy: -90, abre: 3, g: 120, vida: 1.4, r: 6, incha: 7, cor: ["#cbb893", "#a99773"], op: 0.6, chao: B0 }); } if (!cai) s.c0 = 0;
      kk = m.suave(s, "kk", Math.min(1, 100 / r.H), dt); K = 1.38 * kk; W = 46 * (0.35 + 0.65 * kk); // prédio muito alto: a câmera recua
      var q = m.suave(s, "q", cai ? 1 : 0, dt, 0.35), alt = m.suave(s, "alt", r.H * K, dt), nu = m.suave(s, "nu", v.b / 20 * W, dt), px = function (u) { return 95 * (1 - Math.exp(-u / 0.55)); }, d1 = m.suave(s, "d1", px(r.topo), dt), d2 = cai ? 95 : px(r.topo * r.gz), osc = par ? 0 : Math.sin(t * 2.2) * (1 + d1 * 0.06); d2 = m.suave(s, "d2", cai ? 95 : Math.max(d2, d1 + (r.gz - 1) * 26), dt) + osc; var tomba = 1 - 0.9 * q;
      F.ini(); m.cenario(F, "f", "poente-cidade", 4, 290); [["predio-2", 24, 44, 96], ["predio-3", 90, 50, 78], ["predio-1", 168, 44, 62], ["predio-2", 474, 50, 104], ["predio-3", 540, 52, 84]].forEach(function (p, i) { var w = p[2] * kk, h = p[3] * kk; F.img("e" + i, p[0], p[1] + (p[2] - w) / 2, B0 + 2 - h, w, h); }); F.fim();
      var form = function (z) { var a = z / alt; return a * a * (1.5 - a * 0.5); }, gira = q > 0.01 ? "rotate(" + n1(q * 84) + " " + (XC + W / 2) + " " + B0 + ")" : null;
      function contorno(d, w) { var a = [], b = []; for (var i = 0; i <= 14; i++) { var z = alt * i / 14, x = XC + d * form(z); a.push(n1(x - w / 2) + " " + n1(B0 - z)); b.unshift(n1(x + w / 2) + " " + n1(B0 - z)); } return "M" + a.join("L") + "L" + b.join("L") + "Z"; }
      T.ini(); for (var i = 0; i < 16; i++) { var z = 8 + i * 11, vel = v.V0 * Math.pow(z / K / 10 + 0.1, 0.15), comp = vel * 1.5, bate = z < alt, fimx = bate ? XC - W / 2 + d2 * form(Math.min(z, alt)) - 3 : 640, x = (i * 143 + (par ? 90 : t * vel * 9)) % (fimx + comp); T.lin("v" + i, Math.max(-5, x - comp), B0 - z, Math.min(fimx, x), B0 - z, "#fff", n1(0.8 + vel / 24), { opacity: n1(0.2 + vel / 90), "stroke-linecap": "round" }); }
      T.sombra("sb", XC, B0 + 3, 46, 7); T.cam("ga", contorno(d1, W), { fill: "none", stroke: "#fff8e6", "stroke-width": 1.8, "stroke-dasharray": "5 4", opacity: cai ? 0 : 0.95 });
      d2 *= tomba; T.cam("vi", contorno(d2, W), { fill: "#9fd0e6", opacity: 0.78, transform: gira }); T.forma("nu", contorno(d2, nu), "concreto", Object.assign({ transform: gira }, FINO), 1);
      var es = v.peso === "leve" ? 1.1 : v.peso === "comum" ? 1.9 : 2.8, l = ""; for (i = 1; i <= v.n; i++) { z = alt * i / v.n; l += "M" + n1(XC - W / 2 + d2 * form(z)) + " " + n1(B0 - z) + "h" + W; } T.cam("lj", l, { stroke: v.peso === "leve" ? "#8a979d" : v.peso === "comum" ? "#6b6258" : "#3f372e", "stroke-width": es, transform: gira });
      [-1, 1].forEach(function (a) { var p = []; for (var i = 0; i <= 14; i++) { var z = alt * i / 14; p.push([XC + d2 * form(z) + a * W / 2, B0 - z]); } T.cam("pl" + a, U.linha(p), { fill: "none", stroke: "#4c4136", "stroke-width": 2, transform: gira }); });
      // o peso, que agora cai fora do pé do prédio, e o braço que ele ganhou
      var ty = B0 - alt * 0.72, xp = XC + d2 * form(alt * 0.72), fw = v.peso === "leve" ? 26 : v.peso === "comum" ? 34 : 42; if (!cai) { T.seta("pe", xp, ty, xp, ty + fw, "#6a3fa0", 6); T.lin("pr", xp, ty + fw, xp, B0, "#6a3fa0", 1.4, { "stroke-dasharray": "3 3" }); T.lin("br", XC, B0 + 5, xp, B0 + 5, "#c62828", 4); T.lin("pm", XC, B0, XC, B0 - alt, "#2b2118", 1, { "stroke-dasharray": "2 4", opacity: 0.6 }); }
      T.fim(); pos.passo(dt);
      T2.ini(); folha(T2, "p", 10, 10, 190, 54); T2.txt("p1", 19, 31, "o peso soma " + (cai ? "∞" : fmt((r.gz - 1) * 100, 0) + "%")); T2.txt("p2", 19, 54, cai ? "tombou" : "topo: " + fmt(r.topo * r.gz * 100, 1) + " cm", { class: "pv-t" + (cai || r.gz2 > 1.3 ? " pv-perigo" : "") }); T2.txt("av", 588, 32, cai ? "Caiu com o peso!" : r.gz2 > 1.3 ? "Mole demais" : "", { class: "pv-t pv-g pv-perigo", "text-anchor": "end" }); m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { if (!s.c0) pos.limpar(); });
  };
})();
