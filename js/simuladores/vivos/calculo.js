/**
 * vivos/calculo.js — a obra de verdade em cima do gráfico das runas de cálculo (26/12/2026)
 * 1.7 ensaio da viga · 2.7 a rajada no prédio · 2.8 a passarela no ritmo dos passos
 * 4.8 apertar a peça até romper · 6.7 o prédio no pior dia · 6.8 a chapa puxada
 *
 * Cada cena recebe a mesma conta (v, r) que a calculadora acabou de fazer: nada é calculado por outro caminho.
 * As calculadoras chamam PV.calculos[id](m, tela) em montarNN e tela.vivo(v, r) a cada mudança.
 * Tirar a linha deste arquivo do index.html devolve as runas só com o gráfico.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V || !V.vida) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util, H = 200, FINO = { stroke: "#2b2118", "stroke-width": 1 };

  // guarda a última conta e avisa a cena quando algum controle mudou
  function ligar(m, s, novo) {
    return function (v, r) { var k = JSON.stringify(v), mudou = k !== s.chave; s.v = Object.assign({}, v); s.r = r; if (mudou) { s.chave = k; if (novo) novo(v, r); } m.acordar(); };
  }
  V.ligarCalculo = ligar; // o calculo-2.js usa a mesma ligação
  function folha(T, k, x, y, w, h) { T.ret(k, x, y, w, h, { class: "pv-folha", rx: 3 }); }

  // =====================================================================
  // 1.7 — o ensaio: a viga avisa ou quebra de repente
  // =====================================================================
  V.calculos["1.7"] = function (m, tela) {
    V.vida(m, { id: "1.7", nota: "Na cena de cima, o ensaio usa as mesmas resistências reduzidas da conta; uma viga de verdade aguentaria um pouco mais. As flechas e as trincas estão aumentadas para dar para ver. Os sacos de cimento só lembram que concreto mais forte costuma levar mais cimento: a quantidade não é a de um traço de verdade.", alto: H, desce: tela.g, estrelas: ["ensaie uma viga que avisa antes: ela enverga, abre trincas e não cai", "ensaie uma viga frágil e veja como ela quebra sem avisar"] });
    var T = m.fundoVivo, pos = m.particulas(), T2 = m.tela(), s = {}, e = { t: -1 };
    m.acao({ id: "rc17-ensaio", rotulo: "Ensaiar até o limite" }, function () { if (!s.r) return; e = { t: 0 }; m.som("pedra"); m.acordar(); });
    // quantas vezes a carga do dia a dia a seção aguenta, com as resistências já reduzidas da norma
    function limite(v, r) {
      var Msk = r.Md / 1.4 * 100; if (!r.cabe) return 1.4 / r.razao;
      var fy = 50 / 1.15, x = r.Asef * fy / (0.68 * v.b * r.fcd); return r.Asef * fy * (r.d - 0.4 * x) / Msk;
    }
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return;
      var lu = limite(v, r), DUR = 3.6, ens = e.t >= 0;
      if (ens) e.t = par ? DUR + 2 : e.t + dt;
      var q = ens ? lim(e.t / DUR, 0, 1) : 0, lam = ens ? 1 + (Math.max(lu, 1) - 1) * q : 1, uso = lam / lu, fragil = !r.ductil;
      if (!ens && uso > 1) uso = 1;
      var cai = ens && fragil && (e.t >= DUR || lu <= 1), qc = cai ? (par ? 1 : lim((e.t - (lu <= 1 ? 0.3 : DUR)) * 3.2, 0, 1)) : 0, cede = ens && !fragil ? lim((e.t / DUR - 0.72) / 0.5, 0, 1) : 0;
      if (cai && !e.fim) { e.fim = 1; m.som("pedra"); pos.jogar({ x: 300, y: 104, n: 26, lx: 40, vy: -120, abre: 5, g: 420, vida: 1, r: 4, cor: ["#b5aea2", "#8f887c", "#d8d2c6"], chao: 176 }); m.diz("perigo", !r.cabe ? "Esmagou: o concreto de cima não segurou " + fmt(lu, 2) + " vez" + (lu >= 2 ? "es" : "") + " a carga do dia a dia. A viga é pequena demais." : "Quebrou sem avisar! Até " + fmt(lu, 2) + " vezes a carga do dia a dia ela quase não se mexeu, e aí o concreto esmagou de uma vez. Por isso a norma proíbe x/d acima de 0,45."); m.estrela(2, "Foi de repente: pouca flecha, pouca trinca e, num instante, o chão. Ninguém teria tempo de sair de baixo."); }
      if (ens && !fragil && (e.t >= DUR * 1.22) && !e.fim) { e.fim = 1; m.diz("ok", "A viga avisou: com " + fmt(lu, 2) + " vezes a carga do dia a dia, o aço começou a esticar, ela envergou e abriu trincas, mas não caiu. Dá tempo de sair e de escorar."); m.estrela(1, "O aço esticou antes de o concreto esmagar. Essa é a ductilidade, o jeito de a obra pedir socorro."); }
      var L = m.suave(s, "L", v.L * 58, dt), h = m.suave(s, "h", 12 + (v.h - 25) * 0.52, dt), pf = m.suave(s, "pf", 5 + v.b * 0.42, dt), x0 = 300 - L / 2, x1 = 300 + L / 2, yb = 128;
      var fl = m.suave(s, "fl", lim((v.L / (v.h / 100)) * 0.32 * lim(uso, 0, 1), 0.4, 14) + cede * 26, dt, 0.1), par4 = function (u) { return 4 * u * (1 - u); };
      T.ini(); m.cenario(T, "f", "oficina", -74, 290);
      // um saco de cimento para cada 5 MPa pedidos: concreto mais forte costuma levar mais cimento
      var ns = m.suave(s, "ns", v.fck / 5, dt, 0.12); for (var sc = 0; sc < 8; sc++) { var ap = lim(ns - sc, 0, 1); if (ap < 0.1) continue; var sx = 192 + (sc % 4) * 32 + (sc > 3 ? 12 : 0), sy = 176 - (sc > 3 ? 16 : 0) - (1 - ap) * 30; T.cam("cim" + sc, "M" + n1(sx) + " " + n1(sy + 2) + "q14 -4 29 0q3 7 0 14q-15 3 -29 0q-3 -7 0 -14Z", { fill: sc % 2 ? "#c9c5b8" : "#d8d4c6", stroke: "#3c3a34", "stroke-width": 1 }); T.ret("cif" + sc, sx + 5, n1(sy + 6), 19, 5, { fill: "#8f3a2a", rx: 1 }); }
      T.txt("cit", 334, 190, "cimento", { class: "pv-t pv-claro" });
      T.sombra("sb", 300, 186, L / 2 + 30, 8, 0.8);
      [x0, x1].forEach(function (x, i) { T.bloco("ap" + i, x - 20 + (i ? 6 : -6), yb + 2, 28, 52, "pedra", FINO); });
      var barras = Math.max(2, r.nb || 2), esp = lim(v.fi / 5, 1.6, 4.2);
      if (!cai) {
        var ex = function (u) { return yb - h / 2 + par4(u) * fl; };
        // face de cima (a largura b, em perspectiva) e a face da frente
        var cima = []; for (var i = 0; i <= 20; i++) cima.push([x0 - 8 + (L + 16) * i / 20, ex(i / 20) - h / 2]);
        T.cam("tp", U.linha(cima) + "L" + cima.slice().reverse().map(function (p) { return n1(p[0] + pf * 0.7) + " " + n1(p[1] - pf * 0.6); }).join("L") + "Z", Object.assign({ class: "pv-m pv-concretofrio" }, FINO));
        T.forma("vg", U.faixa(x0 - 8, x1 + 8, ex, h, 20), "concreto", FINO);
        // as barras, vistas como se o concreto fosse de vidro
        T.cam("ac", U.linha(Array.from({ length: 21 }, function (_, i) { var u = i / 20; return [x0 + L * u, ex(u) + h / 2 - 4.5]; })), { fill: "none", stroke: "#9c3d22", "stroke-width": esp, opacity: 0.85 });
        T.cam("ac2", U.linha(Array.from({ length: 21 }, function (_, i) { var u = i / 20; return [x0 + L * u, ex(u) + h / 2 - 4.5 - esp - 0.8]; })), { fill: "none", stroke: "#b8553a", "stroke-width": esp * 0.7, opacity: barras > 3 ? 0.8 : 0 });
        T.cam("es", Array.from({ length: 24 }, function (_, i) { var u = (i + 0.5) / 24, y = ex(u); return "M" + n1(x0 + L * u) + " " + n1(y - h / 2 + 3) + "V" + n1(y + h / 2 - 3); }).join(""), { stroke: "#7a4a38", "stroke-width": 0.8, opacity: 0.45, fill: "none" });
        // trincas: nascem embaixo, no meio, onde o concreto é puxado
        for (var j = 0; j < 13; j++) {
          var u = 0.08 + 0.84 * j / 12, est = par4(u) * lim(uso, 0, 1), c = lim((est - 0.42) * 1.5, 0, 1) * (fragil ? 0.35 : 1) + cede * 0.35 * par4(u), yy = ex(u) + h / 2, xx = x0 + L * u, inc = (u - 0.5) * -10;
          T.cam("tr" + j, "M" + n1(xx) + " " + n1(yy) + "l" + n1(-1.5 + inc * 0.3) + " " + n1(-h * c * 0.34) + "l" + n1(2.4 + inc * 0.4) + " " + n1(-h * c * 0.3) + "l-1 " + n1(-h * c * 0.16), { fill: "none", stroke: "#241a12", "stroke-width": n1(0.7 + c * 0.7 + cede * 1.4 * par4(u)), "stroke-linejoin": "round", opacity: c > 0.02 ? 0.9 : 0 });
        }
        if (fragil) T.eli("am", 300, ex(0.5) - h / 2 + h * 0.16, 14 + 16 * lim(uso, 0, 1), h * 0.2, { fill: "#c62828", opacity: n1(0.4 * lim(uso - 0.5, 0, 0.5) * 2) });
      } else {
        // duas metades giram nos apoios e batem no chão
        var ang = Math.min(34, Math.asin(lim(48 / (L / 2), 0, 1)) * 57.3) * qc * qc;
        T.forma("ma", "M" + n1(x0 - 8) + " " + n1(yb - h) + "H297l5 " + n1(h * 0.3) + "l-7 " + n1(h * 0.3) + "l4 " + n1(h * 0.4) + "H" + n1(x0 - 8) + "Z", "concreto", Object.assign({ transform: "rotate(" + n1(ang) + " " + n1(x0) + " " + yb + ")" }, FINO));
        T.forma("mb", "M" + n1(x1 + 8) + " " + n1(yb - h) + "H303l5 " + n1(h * 0.3) + "l-7 " + n1(h * 0.3) + "l4 " + n1(h * 0.4) + "H" + n1(x1 + 8) + "Z", "concreto", Object.assign({ transform: "rotate(" + n1(-ang) + " " + n1(x1) + " " + yb + ")" }, FINO));
        T.cam("fe", "M" + n1(x0) + " " + (yb - 5) + "Q300 " + n1(yb + 96 * qc) + " " + n1(x1) + " " + (yb - 5), { fill: "none", stroke: "#9c3d22", "stroke-width": esp, opacity: 0.8 });
      }
      // sacos: um para cada 2,5 kN/m; no ensaio vão chegando mais
      var ns = Math.min(44, Math.round(v.q / 2.5 * (ens ? 1 + (Math.max(lu, 1) - 1) * q * 1.6 : 1))), pf0 = Math.max(4, Math.floor(L / 25));
      for (var k = 0; k < ns; k++) {
        var fila = Math.floor(k / pf0), col = k % pf0, un = (col + 0.5) / pf0 * 0.94 + 0.03, larg = Math.min(30, L / pf0 * 1.16), xs = x0 + L * un, ys = yb - h + par4(un) * fl - pf * 0.3 - larg * 0.76 - fila * larg * 0.55;
        if (cai) ys += (1 - Math.abs(un - 0.5) * 2) * 48 * qc * qc;
        T.img("sc" + k, "saco", xs - larg / 2, ys, larg, larg * 0.86);
      }
      T.fim(); pos.passo(dt);
      T2.ini(); folha(T2, "p", 12, 12, 196, 58); T2.txt("p1", 22, 33, ens ? "Carga do ensaio" : "Carga do dia a dia"); T2.txt("p2", 22, 59, fmt(ens ? Math.min(lam, lu) : 1, 2) + " ×", { class: "pv-t pv-g" });
      T2.ret("b0", 104, 46, 92, 11, { fill: "rgba(74,51,32,.2)", rx: 3 }); T2.ret("b1", 104, 46, 92 * lim(ens ? uso : 1 / lu, 0, 1), 11, { fill: (ens ? uso : 1 / lu) > 0.95 ? "#c62828" : "#c75b12", rx: 3 });
      if (ens && e.fim) T2.txt("av", 588, 34, fragil ? "Sem aviso!" : "Ela avisou", { class: "pv-t pv-g " + (fragil ? "pv-perigo" : "pv-bom"), "text-anchor": "end" });
      m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { e = { t: -1 }; pos.limpar(); });
  };

  // =====================================================================
  // 2.7 — a rajada chega ao prédio, freada (ou não) pelo terreno
  // =====================================================================
  var CENA27 = { 1: ["mar", -62, 290], 2: ["ventania", -20, 290], 3: ["praca", -14, 290], 4: ["cidade-dia", -8, 290], 5: ["poente-cidade", 6, 290] };
  V.calculos["2.7"] = function (m, tela) {
    V.vida(m, { id: "2.7", nota: "Na cena de cima, o prédio entorta muito mais do que na vida real, onde seriam centímetros; e as placas começam a sair quando o vento passa do 1,2 kN/m² do projeto-padrão.", alto: H, desce: tela.g, estrelas: ["arranque placas da fachada mesmo no centro da cidade grande (terreno V)", "numa região de 45 m/s ou mais, faça um prédio de 50 m ou mais atravessar a rajada sem perder nenhuma placa"] });
    var F = m.fundoVivo, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { fase: 0 }, B = 184, K = 1.86, XP = 396, LP = 62;
    m.acao({ id: "rc27-rajada", rotulo: "Mandar a rajada" }, function () { s.fase = 1.4; s.pediu = 1; m.som("vento"); m.acordar(); });
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return;
      s.fase = (s.fase + dt) % 7; var ra = par ? 1 : s.fase > 1.4 && s.fase < 4.4 ? Math.pow(Math.sin((s.fase - 1.4) / 3 * Math.PI), 0.7) : 0, g = 0.62 + 0.38 * ra;
      var vz = function (z) { return v.V0 * r.b * r.fr * Math.pow(z / 10, r.p) * r.s3; }, alt = m.suave(s, "alt", v.H, dt), cat = v.cat;
      if (ra > 0.9 && !s.veio && (s.pediu || par || s.fase > 2)) {
        s.veio = 1;
        if (!r.passa) { s.quebra = 1; m.som("pedra"); pos.jogar({ x: XP + 20, y: B - v.H * K * 0.8, n: 20, lx: 40, ly: v.H * 0.5, vx: 190, vy: -40, abre: 3, g: 230, vida: 1.7, r: 4.4, cor: ["#d9d4c8", "#a9c4d0", "#8f9aa3"], chao: B + 8 }); if (cat === 5) m.estrela(1, "Nem os prédios vizinhos salvaram: " + fmt(r.q, 2) + " kN/m² no topo. Prédio alto passa por cima da proteção da cidade."); }
        else if (v.V0 >= 45 && v.H >= 50) m.estrela(2, "Um prédio de " + v.H + " m com vento de " + v.V0 + " m/s, e nenhuma placa caiu. O terreno e o uso certos fizeram o serviço.");
      }
      var so = m.suave(s, "so", (r.q * Math.pow(v.H / 80, 1.7) * 26 + r.q * 1.4) * g * g, dt, 0.25) + (par ? 0 : Math.sin(t * (9 - v.H / 12)) * (0.4 + r.q * v.H / 80 * 2.2) * g);
      var dx = function (z) { return so * Math.pow(z / v.H, 1.6); };
      T.ini(); F.ini(); var c = CENA27[cat]; m.cenario(F, "fu", c[0], c[1], c[2]);
      F.ret("esc", 0, 0, 600, H, { fill: "#28323c", opacity: n1(lim((v.V0 - 30) / 20, 0, 1) * 0.3 + ra * 0.1) });
      var dobra = lim(vz(8) / 50, 0, 1.2) * g;
      function arv(k, x, h) { var a = -(dobra * 24 + (par ? 0 : Math.sin(t * 7 + x) * dobra * 5)); F.img(k, "arvore", x - h * 0.38, B + 4 - h, h * 0.76, h, { transform: "translate(" + n1((B + 4) * Math.tan(-a / 57.3)) + " 0) skewX(" + n1(a) + ")" }); }
      function pr(k, im, x, w, h) { F.sombra(k + "s", x + w / 2, B + 3, w * 0.6, 5); F.img(k, im, x, B + 2 - h, w, h); }
      if (cat === 1) { for (var i = 0; i < 5; i++) { var xo = ((i * 74 + (par ? 0 : t * 46 * g)) % 300) - 60; F.cam("on" + i, "M" + n1(xo) + " " + (B + 2 + (i % 3) * 5) + "q14 " + n1(-7 - v.V0 / 6 * g) + " 30 0t30 0", { fill: "none", stroke: "#f2fbff", "stroke-width": 2.6, opacity: 0.75 }); } F.forma("ilha", "M262 210Q292 188 330 178Q372 168 440 166T610 160V210Z", "rocha"); F.cam("areia", "M262 210Q292 188 330 178Q372 168 440 166T610 160V210Z", { fill: "#d8bd8c", opacity: 0.8 }); F.cam("espuma", "M258 210Q288 187 327 177Q370 167 440 165T610 159", { fill: "none", stroke: "#f2fbff", "stroke-width": 3.2, opacity: 0.8 }); arv("ap1", 512, 40); arv("ap2", 545, 32); }
      else if (cat === 2) { arv("a1", 90, 34); arv("a2", 250, 28); arv("a3", 520, 34); }
      else if (cat === 3) { arv("a1", 60, 44); pr("c1", "casa", 88, 46, 31); arv("a2", 168, 40); pr("c2", "casa", 196, 46, 31); pr("c3", "casa", 288, 42, 28); arv("a3", 262, 46); arv("a4", 530, 44); }
      else if (cat === 4) { [["predio-4", 14, 50, 40], ["predio-1", 74, 34, 56], ["casa", 116, 46, 30], ["predio-4", 170, 54, 44], ["predio-3", 234, 30, 58], ["predio-4", 276, 46, 38], ["predio-1", 536, 34, 56]].forEach(function (p, i) { pr("d" + i, p[0], p[1], p[2], p[3]); }); arv("a1", 346, 34); }
      else { [["predio-2", 6, 46, 116], ["predio-3", 60, 52, 98], ["predio-2", 120, 56, 146], ["predio-1", 184, 56, 104], ["predio-3", 246, 62, 130], ["predio-1", 312, 48, 88], ["predio-3", 542, 56, 120]].forEach(function (p, i) { pr("e" + i, p[0], p[1], p[2], p[3]); }); }
      // o prédio da conta: cada andar anda com a flecha, e o vento lá em cima empurra mais
      var y = function (z) { return B - z * K; }, no = 14, esq = [], dir = [];
      for (i = 0; i <= no; i++) { var z = alt * i / no; esq.push(n1(XP + dx(z)) + " " + n1(y(z))); dir.unshift(n1(XP + LP + dx(z)) + " " + n1(y(z))); }
      T.sombra("sp", XP + LP / 2, B + 3, LP * 0.75, 7); T.lin("ex", XP + LP / 2, B, XP + LP / 2, y(alt) - 6, "#fff8e6", 1.2, { "stroke-dasharray": "4 4", opacity: 0.8 });
      var gal = v.uso === "galpao", corpo = "M" + esq.join("L") + "L" + dir.join("L") + "Z";
      T.forma("co", corpo, gal ? "aluminio" : v.uso === "hospital" ? "reboco" : "concreto", FINO, 1);
      var claras = "", escuras = "", lajes = "", falta = "", andares = Math.max(1, Math.round(alt / 3)), solta = s.quebra ? lim((r.q - 1.2) * 14 + 4, 4, 26) : 0, fz = U.sorteio(7), feitas = 0;
      for (i = 0; i < andares; i++) {
        var za = i * alt / andares, d = dx(za + 1.5), yy = y(za + alt / andares), hh = alt / andares * K;
        lajes += "M" + n1(XP + dx(za)) + " " + n1(y(za)) + "h" + LP;
        if (gal) continue;
        for (var j = 0; j < 5; j++) { var q = fz(), ret = "M" + n1(XP + 4 + j * 11.4 + d) + " " + n1(yy + hh * 0.24) + "h8v" + n1(hh * 0.52) + "h-8Z"; if (q > 0.55) claras += ret; else escuras += ret; }
      }
      if (gal) for (j = 1; j < 9; j++) lajes += "M" + esq.map(function (p) { var a = p.split(" "); return n1(+a[0] + j * LP / 9) + " " + a[1]; }).join("L");
      for (i = andares - 1; i >= 0 && feitas < solta; i--) for (j = 0; j < 5 && feitas < solta; j++) if (fz() > 0.45) { feitas++; za = i * alt / andares; falta += "M" + n1(XP + j * LP / 5 + dx(za + 1.5)) + " " + n1(y(za + alt / andares)) + "h" + n1(LP / 5) + "v" + n1(alt / andares * K) + "h" + n1(-LP / 5) + "Z"; }
      T.cam("la", lajes, { stroke: "#4c4136", "stroke-width": 0.8, opacity: 0.55, fill: "none" }); T.cam("jc", claras || "M0 0", { fill: "#ffd98a", stroke: "#4c4136", "stroke-width": 0.4 }); T.cam("je", escuras || "M0 0", { fill: "#33485a", stroke: "#4c4136", "stroke-width": 0.4 });
      T.cam("fa", falta || "M0 0", { fill: "#1c1510", stroke: "#b3140f", "stroke-width": 0.8 });
      if (v.uso === "hospital") { T.ret("hp", XP + LP / 2 - 10 + dx(alt), y(alt) - 19, 20, 18, { fill: "#1c5f9c", stroke: "#fff", "stroke-width": 1.4, rx: 3 }); T.txt("ht", XP + LP / 2 + dx(alt), y(alt) - 4.5, "H", { class: "pv-t pv-claro", "text-anchor": "middle" }); }
      // o vento: riscos mais longos e rápidos lá em cima; na altura do prédio, param na fachada
      for (i = 0; i < 26; i++) {
        z = 3 + i * 3.9; var vel = vz(z) * g, comp = vel * 1.7, bate = z < v.H, pista = bate ? XP + dx(z) : 640, x = ((i * 131 + (par ? 0 : t * vel * 11)) % (pista + comp + 20)), xa = Math.max(-20, x - comp), xb = Math.min(pista - 2, x);
        T.cam("v" + i, xb > xa ? "M" + n1(xa) + " " + n1(y(z)) + "Q" + n1((xa + xb) / 2) + " " + n1(y(z) - 3) + " " + n1(xb) + " " + n1(y(z)) : "M0 0", { fill: "none", stroke: "#ffffff", "stroke-width": n1(0.9 + vel / 26), "stroke-linecap": "round", opacity: n1(0.25 + vel / 110) });
      }
      F.fim(); T.fim(); if (!par && Math.random() < 0.5 * dobra) pos.jogar({ x: -5, y: 90 + Math.random() * 90, n: 1, vx: vz(12) * g * 9, vy: -20, abre: 1, g: 26, vida: 2, r: 2.6, cor: ["#7a8c3a", "#a97b34", "#5c6d2b"] }); pos.passo(dt);
      T2.ini(); folha(T2, "p", 12, 10, 176, 56); T2.txt("p1", 22, 31, ra > 0.4 ? "Rajada!" : "Vento médio"); T2.txt("p2", 22, 57, fmt(r.Vk * g * 3.6, 0) + " km/h", { class: "pv-t pv-g" + (ra > 0.4 && !r.passa ? " pv-perigo" : "") });
      T2.txt("p3", 588, 32, s.quebra ? "Placas arrancadas" : "topo: " + fmt(r.q * g * g, 2) + " kN/m²", { class: "pv-t" + (s.quebra ? " pv-perigo" : ""), "text-anchor": "end" });
      m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { s.quebra = 0; s.veio = 0; s.pediu = 0; if (s.fase > 1.4) s.fase = 0.9; });
  };

  // =====================================================================
  // 2.8 — a passarela e o ritmo de quem anda
  // =====================================================================
  V.calculos["2.8"] = function (m, tela) {
    V.vida(m, { id: "2.8", nota: "Na cena de cima, o ritmo e o tempo que ela leva para parar são os da conta; o tamanho do balanço está aumentado, e a gente está fora de escala.", alto: H, desce: tela.g, estrelas: ["ache o ritmo de passo que faz a passarela entrar em ressonância", "com os passos no ritmo da ponte, segure o balanço com o amortecedor"] });
    var T = m.fundoVivo, T2 = m.tela(), s = { anda: 0, fi: 0, ff: 0, A: 0, tr: [] }, YT = 104, K = 12.2;
    var bt = m.acao({ id: "rc28-para", rotulo: "Todo mundo para!" }, function () { s.para = !s.para; bt.innerHTML = s.para ? "Voltar a andar" : "Todo mundo para!"; m.acordar(); });
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return;
      var B = Math.max(r.D1, r.D2 / 4), eco = r.D2 / 4 > r.D1, fe = s.para ? r.f : eco ? 2 * v.fp : v.fp, alvo = 26 * (1 - Math.exp(-B / 9));
      s.fi += dt * v.fp; s.ff += dt * fe;
      if (s.para) s.A = par ? 0 : s.A * Math.exp(-r.zeta * 2 * Math.PI * r.f * dt); else m.suave(s, "A", alvo, dt, r.ressoa ? 1.6 : 0.7);
      if (!s.para) { if (r.ressoa) m.estrela(1, "Cada passo chega na hora certa de empurrar de novo. Foi assim que a Ponte do Milênio, em Londres, balançou na inauguração, em 2000."); if (r.segurado) m.estrela(2, "Os passos continuam no ritmo da ponte, mas o amortecedor gasta a energia de cada empurrão antes de ela se somar."); }
      var L = m.suave(s, "L", v.L * K, dt), h = m.suave(s, "h", v.h * K, dt), x0 = 300 - L / 2, nn = v.pilar ? 2 : 1, fase = par ? 1 : Math.sin(2 * Math.PI * s.ff), w = function (u) { return s.A * fase * Math.sin(nn * Math.PI * u); }, X = function (u) { return x0 + L * u; };
      T.ini(); m.cenario(T, "f", "rio", -56, 300);
      [[-10, x0 + 6], [x0 + L - 6, 610]].forEach(function (b, i) { T.bloco("mg" + i, b[0], YT + 1, Math.max(4, b[1] - b[0]), 110, "muro", FINO); });
      if (v.pilar) { T.eli("pa", 300, 192, 24, 6, { fill: "#e9f7fa", opacity: 0.6 }); T.bloco("pi", 291, YT + h, 18, 96 - h, "pedra", FINO); }
      // a viga em T: a mesa (o piso) e a alma, mais baixa e mais escura
      T.forma("al", U.faixa(X(0), X(1), function (u) { return YT + h / 2 + 1.4 + w(u); }, Math.max(3, h - 2), 26), "concretofrio", FINO);
      T.forma("ta", U.faixa(X(0) - 8, X(1) + 8, function (u) { return YT + 1.6 + w(u); }, 5.4, 26), "concreto", FINO);
      if (v.amort) { var ya = YT + h + w(0.25 * (v.pilar ? 1 : 2)), xa = X(v.pilar ? 0.25 : 0.5), mm = -w(0.25 * (v.pilar ? 1 : 2)) * 0.9; T.cam("mo", "M" + n1(xa - 8) + " " + n1(ya) + "l6 3l-12 4l12 4l-12 4l6 " + n1(3 + mm) + "M" + n1(xa + 8) + " " + n1(ya) + "v" + n1(18 + mm), { fill: "none", stroke: "#2f3b42", "stroke-width": 1.8 }); T.bloco("ma", xa - 17, ya + 18 + mm, 34, 14, "ferro", FINO); }
      // guarda-corpo e gente andando no ritmo do controle
      var gc = function (al) { return U.linha(Array.from({ length: 27 }, function (_, i) { return [X(i / 26), YT - al + w(i / 26)]; })); };
      T.cam("g1", gc(20), { fill: "none", stroke: "#4a5a63", "stroke-width": 1.8 }); T.cam("g2", Array.from({ length: 21 }, function (_, i) { var u = i / 20; return "M" + n1(X(u)) + " " + n1(YT + w(u)) + "v-20"; }).join(""), { fill: "none", stroke: "#4a5a63", "stroke-width": 1.2 });
      if (!s.para) s.anda += dt * v.fp * 0.75 * K;
      var N = 9;
      for (var i = 0; i < N; i++) { var px = (i / N * (L + 60) + s.anda) % (L + 60) - 30, u = lim(px / L, 0, 1), pu = s.para || par ? 0 : Math.abs(Math.sin(Math.PI * s.fi)) * 3.2, tomba = s.A > 14 ? Math.sin(2 * Math.PI * s.ff + i) * (s.A - 12) * 0.9 : 0, xx = x0 + px, yy = YT + w(u) - pu; T.img("gen" + i, "obr-g" + (i % 6 + 1), xx - 17, yy - 39, 33, 40, { transform: "rotate(" + n1(par ? 0 : tomba) + " " + n1(xx) + " " + n1(yy) + ")" }); }
      T.fim();
      // o risco da pena: o balanço no meio do tramo, ao longo do tempo
      if (par) { s.tr = []; for (i = 0; i < 90; i++) { var tt = i / 22; s.tr.push(s.para ? alvo * Math.exp(-r.zeta * 2 * Math.PI * r.f * tt) * Math.sin(2 * Math.PI * r.f * tt) : alvo * Math.sin(2 * Math.PI * fe * tt)); } } else { s.rel = (s.rel || 0) + dt; while (s.rel > 1 / 45) { s.rel -= 1 / 45; s.tr.push(s.A * fase); if (s.tr.length > 170) s.tr.shift(); } }
      T2.ini(); folha(T2, "p", 384, 8, 206, 66); T2.lin("pz", 392, 48, 582, 48, "#8a7350", 1, { "stroke-dasharray": "3 3" }); var np = par ? 89 : 169;
      T2.cam("pt", s.tr.length > 1 ? U.linha(s.tr.map(function (a, i) { return [392 + i / np * 190, 48 - a * 0.8]; })) : "M0 0", { fill: "none", stroke: "#c75b12", "stroke-width": 1.8 }); T2.txt("p1", 392, 24, s.para ? "ritmo da ponte: " + fmt(r.f, 2) + " Hz" : "o balanço da ponte", { class: "pv-t pv-mini" });
      folha(T2, "q", 10, 8, 178, 50); T2.txt("q1", 19, 28, s.para ? "parados" : "passos: " + fmt(v.fp, 2) + " Hz"); T2.txt("q2", 19, 50, s.para ? "ela para sozinha" : r.ressoa ? "ressonância!" : "balanço × " + fmt(B, B < 10 ? 1 : 0), { class: "pv-t" + (r.ressoa && !s.para ? " pv-perigo" : "") });
      m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { if (s.para) { s.para = false; bt.innerHTML = "Todo mundo para!"; } });
  };

  // =====================================================================
  // 4.8 — a peça na prensa: em que direção ela rompe
  // =====================================================================
  function cortar(pol, px, py, nx, ny, lado) { // metade do polígono que fica de um lado da reta
    var r = [], d = pol.map(function (q) { return ((q[0] - px) * nx + (q[1] - py) * ny) * lado; });
    pol.forEach(function (a, i) { var j = (i + 1) % pol.length, b = pol[j]; if (d[i] >= 0) r.push(a); if (d[i] * d[j] < 0) { var k = d[i] / (d[i] - d[j]); r.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } });
    return r;
  }
  V.calculos["4.8"] = function (m, tela) {
    V.vida(m, { id: "4.8", nota: "Na cena de cima, a peça deforma muito mais do que na vida real. O giz racha atravessado ao maior puxão, e o aço escorrega onde o cisalhamento do desenho é maior: são as regras simples de material frágil e de material dúctil.", alto: H, desce: tela.g, estrelas: ["faça a peça de giz rachar em pé, reta de cima a baixo", "só puxando de lado, sem cisalhamento, faça o aço escorregar na diagonal"] });
    var T = m.fundoVivo, pos = m.particulas(), T2 = m.tela(), s = {}, e = { t: -1 }, CX = 300, CY = 104, Z = 46;
    var mat = m.escolha({ id: "rc48-mat", nome: "Material da peça", valor: "giz", opcoes: [["giz", "Peça de giz"], ["aco", "Peça de aço"]] });
    m.acao({ id: "rc48-romper", rotulo: "Aumentar até romper" }, function () { if (!s.r) return; e = { t: 0 }; m.som(mat.valor() === "giz" ? "madeira" : "ferro"); m.acordar(); });
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return; var giz = mat.valor() === "giz"; if (s.mat !== mat.valor()) { s.mat = mat.valor(); e = { t: -1 }; }
      var ens = e.t >= 0; if (ens) e.t = par ? 9 : e.t + dt;
      var rompe = giz ? r.s1 > 1e-9 : r.R > 1e-9, q = ens ? lim(e.t / 1.6, 0, 1) : 0, roto = ens && rompe && e.t > 1.6, qr = roto ? (par ? 1 : lim((e.t - 1.6) * 3, 0, 1)) : 0;
      var ang = giz ? r.th + 90 : r.th + 45, ra = ang / 57.29578, cx = Math.cos(ra), cy = -Math.sin(ra); // a direção da quebra na tela (y para baixo)
      if (ens && e.t > 1.6 && !e.fim) {
        e.fim = 1;
        if (!rompe) m.diz(giz ? "ok" : "neutro", giz ? "Não rachou: a peça está espremida para todos os lados do desenho, e o giz só racha onde é puxado." : "Não escorregou: a tensão é igual em todas as direções do desenho, e sem diferença entre elas não há cisalhamento.");
        else {
          m.som(giz ? "madeira" : "ferro"); pos.jogar({ x: CX, y: CY, n: giz ? 20 : 8, lx: 50, ly: 50, vy: -60, abre: 3, g: 260, vida: 0.8, r: giz ? 3 : 1.8, cor: giz ? ["#f4f1e8", "#d9d4c6"] : ["#ffd98a", "#ff9b2e"], chao: 176 });
          var gr = ((ang % 180) + 180) % 180;
          m.diz("alerta", giz ? "Rachou! A rachadura saiu a " + fmt(gr, 1) + "° do eixo x, bem atravessada em relação ao maior puxão (σ1, a " + fmt(r.th, 1) + "°)." : "O aço escorregou a " + fmt(gr, 1) + "° do eixo x: a 45° do maior puxão, onde o cisalhamento é o maior do desenho (" + fmt(r.R, 0) + " MPa).");
          if (giz && Math.abs(gr - 90) < 0.6) m.estrela(1, "Puxão deitado, rachadura em pé: material frágil sempre racha atravessado ao maior puxão.");
          if (!giz && v.t === 0 && v.sy === 0 && v.sx > 0) m.estrela(2, "Só puxão, e mesmo assim ele escorregou a 45°. O cisalhamento estava lá, escondido na diagonal.");
        }
      }
      var F = 1 + q * 0.7, k = giz ? 0.05 : 0.08, ex = m.suave(s, "ex", v.sx / 100 * k * F, dt), ey = m.suave(s, "ey", v.sy / 100 * k * F, dt), g = m.suave(s, "g", v.t / 100 * 0.1 * F, dt);
      var P = function (x, y) { return [CX + x * (1 + ex) - y * -g, CY - y * (1 + ey) - x * g]; }, pol = [P(-Z, -Z), P(Z, -Z), P(Z, Z), P(-Z, Z)], cl = giz ? "reboco" : "aco", tre = ens && !roto && !par ? Math.sin(t * 70) * q : 0;
      T.ini(); m.cenario(T, "f", "bancada", -78, 290); T.sombra("sb", CX, 182, 130, 8);
      // a prensa: quatro garras que andam com a tensão de cada lado
      function garra(k, x, y, w, h) { T.bloco(k, x, y, w, h, "ferro", FINO); }
      var a = (v.sx >= 0 ? 6 : 0) * Math.min(1, Math.abs(v.sx) / 30), b = (v.sy >= 0 ? 4 : 0) * Math.min(1, Math.abs(v.sy) / 30), mx = Z * (1 + ex), my = Z * (1 + ey);
      garra("g1", CX - mx - 24 - a, CY - 24 + g * Z, 15, 48); garra("g2", CX + mx + 9 + a, CY - 24 - g * Z, 15, 48); garra("g3", CX - 24 + g * Z, CY - my - 17 - b, 48, 11); garra("g4", CX - 24 - g * Z, CY + my + 7 + b, 48, 11);
      T.bloco("h1", 118, CY - 6, CX - mx - 24 - a - 118, 12, "aco", FINO); T.bloco("h2", CX + mx + 24 + a, CY - 6, 482 - CX - mx - 24 - a, 12, "aco", FINO); T.bloco("p1", 104, 40, 16, 140, "ferro", FINO); T.bloco("p2", 480, 40, 16, 140, "ferro", FINO);
      var d = function (p) { return "M" + p.map(function (q) { return n1(q[0] + tre) + " " + n1(q[1]); }).join("L") + "Z"; };
      if (!roto) {
        T.forma("pe", d(pol), cl, FINO);
        T.cam("gr", [-0.5, 0, 0.5].map(function (u) { var A = P(-Z, u * Z), B = P(Z, u * Z), C = P(u * Z, -Z), D = P(u * Z, Z); return "M" + n1(A[0]) + " " + n1(A[1]) + "L" + n1(B[0]) + " " + n1(B[1]) + "M" + n1(C[0]) + " " + n1(C[1]) + "L" + n1(D[0]) + " " + n1(D[1]); }).join(""), { stroke: "#6b5a45", "stroke-width": 0.8, opacity: 0.55, fill: "none" });
        // onde ela vai romper, e o quanto já trincou
        if (rompe) { T.lin("li", CX - cx * 50, CY - cy * 50, CX + cx * 50, CY + cy * 50, "#b3140f", 1.4, { "stroke-dasharray": "5 4", opacity: 0.8 }); T.cam("tr", "M" + n1(CX - cx * 44 * q) + " " + n1(CY - cy * 44 * q) + "l" + n1(cx * 30 * q - cy * 2) + " " + n1(cy * 30 * q + cx * 2) + "l" + n1(cx * 28 * q + cy * 4) + " " + n1(cy * 28 * q - cx * 4) + "l" + n1(cx * 30 * q - cy * 2) + " " + n1(cy * 30 * q + cx * 2), { fill: "none", stroke: "#1f1712", "stroke-width": n1(q * 2.4), opacity: q > 0.05 ? 1 : 0 }); }
      } else {
        [1, -1].forEach(function (l, i) { var me = cortar(pol, CX, CY, -cy, cx, l), ox = giz ? -cy * l * 9 * qr : cx * l * 9 * qr, oy = giz ? cx * l * 9 * qr : cy * l * 9 * qr; T.forma("m" + i, d(me), cl, Object.assign({ transform: "translate(" + n1(ox) + " " + n1(oy) + ")" }, FINO)); });
        if (!giz) for (var i = -2; i <= 2; i++) if (i) { var bx = -cy * i * 8, by = cx * i * 8; T.lin("ba" + i, CX + bx - cx * 32, CY + by - cy * 32, CX + bx + cx * 32, CY + by + cy * 32, "#5d6b74", 1.2, { opacity: 0.8 }); }
      }
      // as setas de cada tensão
      function par2(k, val, h) { var c = val >= 0 ? V.TRACAO : V.COMPRESSAO, L = 10 + Math.abs(val) * 0.22 * F, w = 4 + Math.abs(val) * 0.05; if (!val) return; [1, -1].forEach(function (l) { var i = val > 0 ? 0 : L, f = val > 0 ? L : 0; if (h) T.seta(k + l, CX + l * (mx + 28 + a + i), CY - 16 - l * g * Z, CX + l * (mx + 28 + a + f), CY - 16 - l * g * Z, c, w); else T.seta(k + l, CX + 34 + l * g * Z, CY - l * (my + 8 + b + i * 0.7), CX + 34 + l * g * Z, CY - l * (my + 8 + b + f * 0.7), c, w); }); }
      par2("sx", v.sx, 1); par2("sy", v.sy, 0);
      if (v.t) { var S = v.t > 0 ? 1 : -1, Lt = 10 + Math.abs(v.t) * 0.24, cr = "#6a3fa0"; T.seta("t1", CX + mx + 5, CY + S * Lt, CX + mx + 5, CY - S * Lt, cr, 4); T.seta("t2", CX - mx - 5, CY - S * Lt, CX - mx - 5, CY + S * Lt, cr, 4); T.seta("t3", CX - S * Lt, CY - my - 4, CX + S * Lt, CY - my - 4, cr, 4); T.seta("t4", CX + S * Lt, CY + my + 4, CX - S * Lt, CY + my + 4, cr, 4); }
      T.fim(); pos.passo(dt);
      T2.ini(); folha(T2, "p", 10, 10, 172, 52); T2.txt("p1", 19, 30, "σ1 = " + fmt(r.s1, 0).replace("-", "−") + " MPa"); T2.txt("p2", 19, 53, giz ? (r.s1 > 1e-9 ? "racha atravessado" : "não racha") : r.R > 1e-9 ? "escorrega a 45°" : "não escorrega"); T2.txt("p3", 588, 32, roto ? (giz ? "Rachou!" : "Escorregou!") : ens && !rompe && e.t > 1.6 ? "Aguentou" : "", { class: "pv-t pv-g " + (roto ? "pv-perigo" : "pv-bom"), "text-anchor": "end" });
      m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { e = { t: -1 }; pos.limpar(); });
  };

  // =====================================================================
  // 6.7 — o prédio no pior dia e num dia comum
  // =====================================================================
  V.calculos["6.7"] = function (m, tela) {
    V.vida(m, { id: "6.7", nota: "Na cena de cima, a inclinação do prédio está aumentada. Em cada combinação aparece só a parte do uso e do vento que a norma manda somar.", alto: H, desce: tela.g, estrelas: ["faça o vento arrancar um pilar do chão", "esmague o pilar de lá num dia em que o vento manda"] });
    var T = m.fundoVivo, pos = m.particulas(), T2 = m.tela(), s = {}, B = 172, AN = 35, XE = 214, XD = 386;
    var dia = m.escolha({ id: "rc67-dia", nome: "Que dia ver na cena", valor: "pior", opcoes: [["pior", "Ver o pior dia (ELU)"], ["comum", "Ver um dia comum (ELS)"]] });
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return; var pior = dia.valor() === "pior", ven = pior && (v.la ? r.manda === 2 : r.arranca);
      // quanto do uso e do vento está presente nesse dia, como na combinação
      var fQ = !pior ? v.U.psi2 : v.la ? (r.manda === 2 ? v.U.psi0 : 1) : r.arranca ? 0 : 1, fW = !pior ? 0.08 : v.la ? (r.manda === 2 ? 1 : 0.6) : r.arranca ? 1 : 0.08;
      var W = m.suave(s, "W", v.W * fW, dt, 0.4), Q = m.suave(s, "Q", v.Q * fQ, dt, 0.25), G = m.suave(s, "G", v.G, dt), esm = pior && !r.passa, arr = pior && r.arranca;
      var ec = m.suave(s, "ec", esm ? 1 : 0, dt, 0.3), ea = m.suave(s, "ea", arr ? lim(-r.c2 / 900, 0.35, 1) : 0, dt, 0.4), ba = (W / 1000 * 11) + (par ? 0 : Math.sin(t * 5) * W / 1000 * 2.4);
      if (arr) m.estrela(1, "O peso não deu conta: sobrou uma tração de " + fmt(-r.c2, 0) + " kN. Aqui a fundação precisa de estacas que segurem o prédio para baixo.");
      if (esm && v.la && r.manda === 2) m.estrela(2, "Com o vento mandando, o pilar de lá pediu " + fmt(r.Nd, 0) + " kN e só aguenta 3.000.");
      if (esm && !par && Math.random() < 0.25) pos.jogar({ x: v.la ? XD : XE, y: B - 12, n: 2, vy: -40, abre: 2, g: 240, vida: 0.7, r: 3, cor: ["#b5aea2", "#8f887c"], chao: B });
      T.ini(); m.cenario(T, "f", "obra-celeiro", -10, 290); T.ret("ne", 0, 0, 600, B, { fill: "#33404c", opacity: n1(W / 1000 * 0.5) });
      for (var i = 0; i < 12; i++) { var vel = W, comp = 14 + vel * 0.12, x = ((i * 137 + (par ? 60 : t * vel * 0.9)) % (XE + comp)), y0 = 24 + i * 12; T.lin("v" + i, Math.max(0, x - comp), y0, Math.min(XE - 6, x), y0, "#fff", n1(1 + vel / 450), { opacity: n1(lim(vel / 260, 0, 0.8)), "stroke-linecap": "round" }); }
      [[60, 60], [128, 48], [470, 56], [548, 64]].forEach(function (a, i) { var k = -(W / 1000 * 26 + (par ? 0 : Math.sin(t * 6 + i * 2) * W / 1000 * 5)); T.img("a" + i, "arvore", a[0] - a[1] * 0.38, B + 4 - a[1], a[1] * 0.76, a[1], { transform: "translate(" + n1((B + 4) * Math.tan(-k / 57.3)) + " 0) skewX(" + n1(k) + ")" }); });
      // tudo do prédio gira junto quando um pilar sai do chão (em volta do pé do outro lado)
      var gira = "rotate(" + n1(ea * 5) + " " + XD + " " + B + ")", lj = 4 + G / 2000 * 8, X = function (x, y) { return x + ba * Math.pow((B - y) / (AN * 4), 1.2); };
      [XE, 300, XD].forEach(function (x, i) { var este = (i === 2 && v.la) || (i === 0 && !v.la), lp = 9, bj = este ? ec * 7 : 0;
        T.bloco("sa" + i, x - 17, B + 8, 34, 11, "concretofrio", Object.assign({ transform: gira }, FINO)); T.bloco("to" + i, x - 6, B - 1, 12, 10, "concretofrio", Object.assign({ transform: gira }, FINO));
        var e = [], d = []; for (var j = 0; j <= 16; j++) { var y = B - AN * 4 * j / 16, bo = j < 4 ? Math.sin(j / 4 * Math.PI) * bj : 0; e.push(n1(X(x, y) - lp / 2 - bo) + " " + n1(y)); d.unshift(n1(X(x, y) + lp / 2 + bo) + " " + n1(y)); }
        var dd = "M" + e.join("L") + "L" + d.join("L") + "Z"; T.forma("pi" + i, dd, "concreto", Object.assign({ transform: gira }, FINO), 1);
        if (este) { var car = pior ? (v.la || !r.arranca ? r.Nd : 0) : r.els, u = lim(car / 3000, 0, 1); T.cam("cor", dd, { fill: arr ? "#d32f2f" : U.mistura("#f0a24a", "#b3140f", u), opacity: n1(0.35 + u * 0.4), transform: gira }); T.cam("tri", bj > 1 ? "M" + n1(x - 6) + " " + (B - 6) + "l5 -9l-4 -8l8 -9M" + n1(x + 6) + " " + (B - 4) + "l-5 -12l4 -10" : "M0 0", { fill: "none", stroke: "#1f1712", "stroke-width": 1.4 }); }
      });
      // os andares: a laje engrossa com G; o que está em cima dela chega com Q
      var cap = 24, nq = Math.round(Q / 1000 * cap), tipo = tela.uso.valor(), ord = [2, 9, 16, 5, 12, 19, 0, 7, 14, 21, 3, 10, 17, 22, 1, 8, 15, 20, 4, 11, 18, 23, 6, 13];
      for (var f = 0; f < 4; f++) {
        var yl = B - AN * f - (f ? 0 : 0), yt = B - AN * (f + 1);
        T.cam("jv" + f, "M" + n1(X(XE, yl)) + " " + yl + "L" + n1(X(XE, yt)) + " " + yt + "L" + n1(X(XD, yt)) + " " + yt + "L" + n1(X(XD, yl)) + " " + yl + "Z", { fill: "#f3e6c8", opacity: 0.72, transform: gira });
      }
      for (var n = 0; n < cap; n++) {
        var c = ord.indexOf(n) < nq, an = Math.floor(n / 6), co = n % 6, ch = B - AN * an - (an ? lj / 2 : 0), px = XE + 16 + co * 25.5 + (co > 2 ? 9 : 0); px = X(px, ch);
        if (!c) continue;
        if (n % 2) T.img("ge" + n, "obr-g" + (n % 6 + 1), px - 8, ch - 21, 17, 21, { transform: gira });
        else if (tipo === "biblioteca") { T.bloco("mv" + n, px - 9, ch - 25, 19, 25, "madeirape", Object.assign({ transform: gira }, FINO)); T.cam("lv" + n, [0, 1, 2].map(function (l) { return [0, 1, 2, 3, 4].map(function (b) { return "M" + n1(px - 6.5 + b * 3.1) + " " + n1(ch - 18.5 + l * 7.6) + "v-5"; }).join(""); }).join(""), { stroke: ["#a5342a", "#2f5f8f", "#3f7d43"][n % 3], "stroke-width": 2.3, transform: gira }); }
        else if (tipo === "escritorio") { T.bloco("mv" + n, px - 11, ch - 10, 22, 3, "madeira", { transform: gira }); T.cam("lv" + n, "M" + n1(px - 9) + " " + (ch - 7) + "v7M" + n1(px + 9) + " " + (ch - 7) + "v7", { stroke: "#4a3320", "stroke-width": 1.6, transform: gira }); T.ret("te" + n, px - 5, ch - 18, 11, 7, { fill: "#24333d", stroke: "#cfd8dc", "stroke-width": 0.8, transform: gira }); }
        else { T.ret("mv" + n, px - 11, ch - 8, 22, 7, { fill: "#8c3f33", stroke: "#3b2412", "stroke-width": 0.8, rx: 2.5, transform: gira }); T.ret("te" + n, px - 11, ch - 15, 22, 8, { fill: "#a9523f", stroke: "#3b2412", "stroke-width": 0.8, rx: 3, transform: gira }); }
      }
      for (f = 1; f <= 4; f++) { var y1 = B - AN * f, xx = X(XE, y1); T.bloco("lj" + f, xx - 12, y1 - lj / 2, XD - XE + 24, lj, "concreto", Object.assign({ transform: gira }, FINO)); }
      T.fim(); pos.passo(dt);
      T2.ini(); folha(T2, "p", 10, 10, 178, 54); T2.txt("p1", 19, 31, !pior ? "Um dia comum" : v.la ? (r.manda === 2 ? "O vento manda" : "O uso manda") : r.arranca ? "O vento puxa" : "Sem vento"); T2.txt("p2", 19, 56, fmt(!pior ? r.els : v.la ? r.Nd : r.arranca ? r.c2 : r.c1, 0).replace("-", "−") + " kN", { class: "pv-t pv-g" + (esm || arr ? " pv-perigo" : "") });
      T2.txt("av", 588, 32, esm ? "Esmagou!" : arr ? "Arrancou!" : "", { class: "pv-t pv-g pv-perigo", "text-anchor": "end" }); m.beira(T2); T2.fim();
    });
    return ligar(m, s);
  };

  // =====================================================================
  // 6.8 — puxar a chapa até onde o computador promete
  // =====================================================================
  V.calculos["6.8"] = function (m, tela) {
    V.vida(m, { id: "6.8", nota: "Na cena de cima, o aço é o que cede aos 250 MPa, e a beira do furo cede quando a tensão de verdade, 3 vezes a de longe, chega lá. Ceder não é rasgar: o aço amassa ali e passa a força para o vizinho.", alto: H, desce: tela.g, estrelas: ["confie numa malha grossa, puxe a chapa e veja a beira do furo ceder", "puxe até onde o computador promete sem estragar a beira do furo"] });
    var T = m.fundoVivo, rec = m.recorte("M0 0Z"), M = m.tela(rec.url), pos = m.particulas(), T2 = m.tela(), s = {}, e = { t: -1 }, CX = 300, CY = 122, R = 21, FY = 250;
    m.acao({ id: "rc68-puxar", rotulo: "Puxar até onde o computador promete" }, function () { if (!s.r) return; e = { t: 0 }; m.som("ferro"); m.acordar(); });
    var CORES = Array.from({ length: 21 }, function (_, i) { var x = -50 + i * 10; return x >= 0 ? U.mistura("#dfe3e4", "#c62828", x / 150) : U.mistura("#dfe3e4", "#0097a7", -x / 50); });
    // a malha calculada para um quarto, espelhada nos quatro cantos e juntada por cor
    function pintar(r) { var d = []; r.malha.tri.forEach(function (t, k) { var i = lim(Math.round((r.sx[k] + 50) / 10), 0, 20), p = t.map(function (q) { return r.malha.nos[q]; }); d[i] = d[i] || ""; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (q) { d[i] += "M" + p.map(function (a) { return n1(a[0] * R * q[0]) + " " + n1(a[1] * R * q[1]); }).join("L") + "Z"; }); }); return d; }
    m.laco(function (t, dt, par) {
      var v = s.v, r = s.r; if (!r) return; if (s.pint !== r) { s.pint = r; s.d = pintar(r); }
      var ens = e.t >= 0; if (ens) e.t = par ? 9 : e.t + dt;
      var meta = 0.95 * FY / r.kt, q = ens ? lim(e.t / 3, 0, 1) : 0, sig = 50 + (meta - 50) * q, real = 3 * sig, passou = lim((real - FY) / FY, 0, 1.4), cede = m.suave(s, "ce", passou, dt, 0.12);
      if (ens && passou > 0 && !par && Math.random() < 0.5) pos.jogar({ x: CX + (Math.random() - 0.5) * 16, y: CY + (Math.random() < 0.5 ? -1 : 1) * (R + 6), n: 2, vy: -30, abre: 3, g: 260, vida: 0.7, r: 2.2, cor: ["#5b6a72", "#ffb14a", "#8a979d"], chao: 184 });
      if (ens && e.t > 3 && !e.fim) {
        e.fim = 1; var ruim = 3 * meta > FY + 1e-6;
        if (ruim) { m.som("ferro"); m.diz("perigo", "O computador disse que a chapa aguentava " + fmt(meta, 0) + " MPa, já com 5% de folga. A beira do furo cedeu aos 83 MPa: lá a tensão de verdade é 3 vezes a de longe, e a malha só enxergou " + fmt(r.kt, 2) + "."); if (r.erro > 10) m.estrela(1, "A conta parecia pronta, com cores e tudo, mas estava " + fmt(r.erro, 0) + "% abaixo da verdade. Resultado de computador também se confere."); }
        else { m.diz("ok", "Chegou aos " + fmt(meta, 0) + " MPa que o computador prometeu, já com 5% de folga, e a beira do furo não cedeu. Desta vez deu para confiar na malha."); m.estrela(2, "Malha boa, promessa cumprida. O segredo foi gastar os triângulos perto do furo."); }
      }
      var al = m.suave(s, "al", 1 + (sig - 50) / 50 * 0.03 + cede * 0.16, dt, 0.1), af = 1 - (al - 1) * 0.5, LX = 104 * al, LY = 58 * af;
      rec.el.setAttribute("d", "M" + n1(CX - LX) + " " + n1(CY - LY) + "H" + n1(CX + LX) + "V" + n1(CY + LY) + "H" + n1(CX - LX) + "Z");
      T.ini(); m.cenario(T, "f", "oficina", -74, 290); T.sombra("sb", CX, 190, 230, 8);
      T.bloco("tr", 40, 184, 520, 12, "ferro", FINO);
      [-1, 1].forEach(function (l, i) { var x = CX + l * LX; T.bloco("hs" + i, l < 0 ? 44 : x + 26, CY - 15, l < 0 ? x - 26 - 44 : 556 - x - 26, 30, "aco", FINO); T.bloco("pi" + i, l < 0 ? 34 : 540, 40, 26, 148, "ferro", FINO); T.bloco("ga" + i, l < 0 ? x - 30 : x - 4, CY - LY - 7, 34, LY * 2 + 14, "ferro", FINO); for (var k = 0; k < 4; k++) T.cir("pf" + i + k, x + l * 12, CY - LY + 14 + k * (LY * 2 - 28) / 3, 5, { fill: "#c9cfd2", stroke: "#2b2118", "stroke-width": 1 }); });
      T.bloco("ch", CX - LX, CY - LY, LX * 2, LY * 2, "aco", FINO);
      var esc = "translate(" + CX + " " + CY + ") scale(" + (Math.round(al * 1000) / 1000) + " " + (Math.round(af * 1000) / 1000) + ")";
      T.fim();
      M.ini();
      CORES.forEach(function (c, i) { if (s.d[i]) M.cam("c" + i, s.d[i], { fill: c, "fill-opacity": 0.78, stroke: "#2b2118", "stroke-width": [1, 0.9, 0.7, 0.45, 0.25][v.nivel - 1], "stroke-opacity": 0.55, transform: esc }); });
      // o furo de verdade, redondo, por cima da malha de retas
      M.eli("fu", CX, CY, R * al * (1 + cede * 0.25), R * af, { fill: "#241910", stroke: "#15100b", "stroke-width": 1.5 });
      [-1, 1].forEach(function (l) { var y = CY + l * R * af; M.eli("ce" + l, CX, y + l * cede * 9, 9 + cede * 22, 3 + cede * 20, { fill: "#ff8f1f", opacity: n1(lim(cede * 5, 0, 0.75)) }); M.cam("tr" + l, "M" + CX + " " + n1(y) + "l" + n1(6 + cede * 26) + " " + n1(l * (6 + cede * 26)) + "M" + CX + " " + n1(y) + "l" + n1(-6 - cede * 26) + " " + n1(l * (6 + cede * 26)) + "M" + (CX + 6) + " " + n1(y) + "l" + n1(5 + cede * 20) + " " + n1(l * (5 + cede * 20)) + "M" + (CX - 6) + " " + n1(y) + "l" + n1(-5 - cede * 20) + " " + n1(l * (5 + cede * 20)), { fill: "none", stroke: "#5a1a08", "stroke-width": n1(lim(cede * 6, 0, 2)), opacity: cede > 0.01 ? 0.9 : 0 }); });
      M.fim(); pos.passo(dt);
      T2.ini(); [-1, 1].forEach(function (l) { T2.seta("f" + l, CX + l * (LX + 36), CY, CX + l * (LX + 54 + sig * 0.28), CY, V.TRACAO, 9); });
      folha(T2, "p", 10, 8, 180, 54); T2.txt("p1", 19, 28, "puxando: " + fmt(sig, 0) + " MPa"); T2.txt("p2", 19, 53, "beira do furo: " + fmt(Math.min(real, FY), 0), { class: "pv-t" + (cede > 0.01 ? " pv-perigo" : "") });
      T2.txt("av", 588, 30, e.fim ? (cede > 0.01 ? "Cedeu!" : "Aguentou") : "promete " + fmt(meta, 0) + " MPa", { class: "pv-t " + (e.fim ? "pv-g " + (cede > 0.01 ? "pv-perigo" : "pv-bom") : ""), "text-anchor": "end" }); m.beira(T2); T2.fim();
    });
    return ligar(m, s, function () { e = { t: -1 }; s.ce = 0; pos.limpar(); });
  };
})();
