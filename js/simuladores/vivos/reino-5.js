/**
 * vivos/reino-5.js — Pontes e guindastes, segunda geração
 * 5.1 O guindaste que tomba · 5.2 A carga que atravessa a ponte · 5.3 A ponte no calor e no frio · 5.6 A coluna que some.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 5.1 — O guindaste: carga, distância, contrapeso, vento e limitador
  // =====================================================================
  function simGuindaste(painel) {
    var m = V.cena(painel, {
      id: "5.1", alt: 300, fundo: ["canteiro-tarde", 0, 300],
      prancha: ["XXVII", "Do guindaste, do contrapeso e da conta que não pode passar do limite"],
      intro: "O guindaste é uma balança: de um lado a <b>carga</b>, do outro o <b>contrapeso</b>. O que tomba não é só o peso, é o peso vezes a distância até a torre (o momento). " +
        "Ande com o carrinho, mude o contrapeso, solte o vento e veja quem ganha.",
      missao: "com o contrapeso de 10 t e sem vento, descubra a carga máxima com o carrinho na ponta da lança, a 40 m.",
      estrelas: ["faça o guindaste cair para TRÁS", "erga pelo menos 4 t com vento de 60 km/h ou mais, sem o limitador travar"],
      nota: "A regra (momento = carga × distância) é de verdade. São <b>deste modelo</b>: a lança pesa 60 t·m para a frente, a base segura 60 t·m para cada lado, o contrapeso fica a 12 m da torre, o vento sopra sempre por trás e guindaste nenhum passa de 12 t. " +
        "Cada guindaste real tem a sua tabela, e o fabricante manda parar bem antes de um vento forte.",
    });
    var carga = m.slider({ id: "sr51-carga", rotulo: "Carga no gancho", nome: "Carga no gancho, em toneladas", min: 0.5, max: 12, passo: 0.5, valor: 4, texto: function (v) { return fmt(v, 1) + " t"; } });
    var dist = m.slider({ id: "sr51-dist", rotulo: "Distância do carrinho até a torre", nome: "Distância do carrinho até a torre, em metros", min: 5, max: 40, valor: 20, texto: function (v) { return v + " m"; } });
    var cp = m.slider({ id: "sr51-contrapeso", rotulo: "Contrapeso", nome: "Contrapeso, em toneladas", min: 0, max: 16, valor: 10, texto: function (v) { return v + " t"; } });
    var ven = m.slider({ id: "sr51-vento", rotulo: "Vento", nome: "Vento, em quilômetros por hora", min: 0, max: 100, passo: 5, valor: 0, texto: function (v) { return v + " km/h"; } });
    var semLim = m.chave({ id: "sr51-sem-limitador", rotulo: "Desligar o limitador (perigo!)" });
    var noAr = true, bErg = m.acao({ id: "sr51-erguer", rotulo: "Pôr a carga no chão" }, function () { noAr = !noAr; bErg.textContent = noAr ? "Pôr a carga no chão" : "Erguer a carga"; m.som("ferro"); fala(); });
    var K = 0.52, OX = -70, OY = 5, MX = 434 * K + OX, JY = 138 * K + OY, CH = 544 * K + OY, PM = 359 / 40;
    var T = m.tela(), rec = m.recorte("M-200-200H900V500H-200V" + n1(210 * K + OY) + "H" + n1(279 * K + OX) + "V" + n1(138.5 * K + OY) + "H-200Z"), pos = m.particulas(), T2 = m.tela(), s = { q: 0, w: 0, th: 0, om: 0 }, tomba = 0;
    function conta() {
      var P = +carga.value, d = +dist.value, C = +cp.value, v = +ven.value, W = 60 * v * v / 10000, cabe = 12 * C - W, usa = P * d, passa = usa > cabe + 1e-6, livre = semLim.ligado(), ergue = noAr && (!passa || livre), M = 60 - 12 * C + W + (ergue ? usa : 0);
      return { P: P, d: d, C: C, v: v, W: W, cabe: Math.max(0, cabe), usa: usa, passa: passa, livre: livre, ergue: ergue, M: M, cai: M > 60 + 1e-6 ? 1 : M < -60 - 1e-6 ? -1 : 0, max: Math.min(12, Math.max(0, Math.floor(Math.max(0, cabe) / d * 2 + 1e-6) / 2)) };
    }
    m.laco(function (t, dt, par) {
      var o = conta(), xa = s.d; m.suave(s, "d", o.d, dt, 0.35); m.suave(s, "P", o.P, dt); m.suave(s, "C", o.C, dt); m.suave(s, "h", o.ergue ? 1 : 0, dt, 0.5);
      if (o.cai !== tomba) { if (o.cai) { tomba = o.cai; s.w = 0; if (!par) m.som("ferro"); } else { tomba = 0; s.q = 0; } }
      if (tomba && s.q < 1) { if (par) s.q = 1; else { s.w += dt * 1.5; s.q = Math.min(1, s.q + s.w * dt); if (s.q >= 1) { m.som("queda"); pos.jogar({ x: tomba > 0 ? 480 : 60, y: 280, n: 34, lx: 160, vy: -70, abre: 3, g: 90, vida: 1.5, r: 8, incha: 16, cor: ["#cbb893", "#a08f70"], op: 0.6 }); } } }
      // balanço da carga pendurada
      if (par) s.th = o.v ? 0.12 * o.v / 60 : 0; else { var ac = dt && xa != null ? ((s.d - xa) / dt - (s.vd || 0)) / dt : 0; s.vd = dt ? (s.d - xa) / dt : 0; s.om += (-(9.8 / 1.6) * (s.th - 0.0011 * o.v * (1 + 0.4 * Math.sin(t * 2.1))) - lim(ac, -60, 60) * 0.05 - 0.5 * s.om) * dt; s.th = lim(s.th + s.om * dt, -0.6, 0.6); }
      var ang = tomba > 0 ? 31 * s.q : tomba < 0 ? -52 * s.q : (o.M / 60) * 1.3, px = MX + (ang > 0 ? 36 : -36), py = CH, a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), tr = "rotate(" + n1(ang) + " " + n1(px) + " " + n1(py) + ")";
      function gira(x, y) { return [px + (x - px) * ca - (y - py) * sa, py + (x - px) * sa + (y - py) * ca]; }
      T.ini(); T.sombra("so", MX, CH, 60, 7); T.sombra("so2", MX + s.d * PM, CH + 1, 26 + s.P * 2, 5, 0.9 - 0.4 * s.h);
      T.img("gu", "guindaste", OX, OY, 1300 * K, 585 * K, { transform: tr, "clip-path": rec.url });
      var nb = Math.ceil(s.C / 4 - 0.01); for (var i = 0; i < nb; i++) { var alt = lim(s.C - i * 4, 0, 4) / 4 * 44; T.bloco("cb" + i, 190 * K + OX + 6 + i * 13.4, JY, 12.6, alt, "concreto", { transform: tr }); }
      T.txt("ct", 190 * K + OX + 2, JY + 60, fmt(o.C, 0) + " t", { class: "pv-t", transform: tr });
      // carrinho, cabo e carga
      var c = gira(MX + s.d * PM, JY + 1), lado = 20 + Math.pow(s.P, 0.6) * 9, hl = lado * 0.8, comp = lim(CH - hl - 12 - s.h * 108, 0, 400) - JY, th = tomba ? 0 : s.th * (0.3 + 0.7 * s.h), gx = c[0] + Math.sin(th) * comp, gy = Math.min(c[1] + Math.cos(th) * comp, CH - hl - 8);
      T.ret("ca", c[0] - 9, c[1], 18, 6, { fill: "#8a3a1c", stroke: "#2d1a0c", rx: 2, transform: "rotate(" + n1(ang) + " " + n1(c[0]) + " " + n1(c[1]) + ")" });
      if (gy > c[1]) { T.lin("k1", c[0] - 4, c[1] + 6, gx - 2, gy, "#23211d", 1.6); T.lin("k2", c[0] + 4, c[1] + 6, gx + 2, gy, "#23211d", 1.6); }
      T.cam("ln", "M" + n1(gx) + " " + n1(gy) + "l" + n1(-lado * 0.4) + " 10M" + n1(gx) + " " + n1(gy) + "l" + n1(lado * 0.4) + " 10", { stroke: "#23211d", "stroke-width": 1.8 });
      T.img("cg", "carga", gx - lado / 2, gy + 8, lado, hl, { transform: "rotate(" + n1(-th * 57 * 0.7) + " " + n1(gx) + " " + n1(gy) + ")" });
      if (!tomba) for (i = 1; i <= 4; i++) T.txt("mt" + i, MX + i * 10 * PM, JY - 14, i * 10 + " m", { class: "pv-t pv-mini", "text-anchor": "middle" });
      // luz do limitador
      T.cir("lz", MX, 24, 6, { fill: o.passa && noAr ? "#ff3b30" : "#49b35a", stroke: "#2d1a0c", "stroke-width": 1.4, transform: tr, opacity: o.passa && noAr && !par && Math.sin(t * 9) < 0 ? 0.35 : o.livre ? 0.25 : 1 });
      if (o.v) for (i = 0; i < 3; i++) { var vx = par ? 90 + i * 130 : (t * (40 + o.v * 2) + i * 230) % 700 - 60; T.cam("vt" + i, "M" + n1(vx) + " " + (120 + i * 38) + "q" + n1(12 + o.v * 0.3) + " -8 " + n1(24 + o.v * 0.7) + " 0t" + n1(24 + o.v * 0.7) + " 0", { stroke: "#f4fbff", "stroke-width": 1 + o.v / 28, fill: "none", opacity: 0.8, "stroke-linecap": "round" }); }
      T.fim(); pos.passo(dt);
      // tabela de carga
      T2.ini(); var pts = []; for (i = 5; i <= 40; i++) pts.push([i, Math.min(12, o.cabe / i)]);
      if (tomba <= 0 || par) T2.grafico("tb", 462, 158, 130, 104, { xm: 42, ym: 13, curvas: [{ pts: pts, cor: "#0b6f7a", esp: 2.4 }], atual: [o.d, o.P], cor: o.passa ? "#c62828" : "#3f8a4a", tx: "distância", ty: "tabela: pode até" });
      // a balança dos momentos
      var bx = 232, by = 272, f = o.usa * (noAr ? 1 : 0), tot = Math.max(o.cabe * 1.3, 156); T2.ret("bf", bx, by, 214, 20, { class: "pv-folha", rx: 4 }); T2.ret("bb", bx + 3, by + 3, 208 * lim(f / tot, 0, 1), 14, { fill: o.passa ? "#c62828" : f > o.cabe * 0.9 ? "#d98a1e" : "#3f8a4a" }); T2.lin("bl", bx + 3 + 208 * o.cabe / tot, by - 4, bx + 3 + 208 * o.cabe / tot, by + 24, "#c62828", 2.6);
      T2.txt("bt", bx, by - 5, "momento da carga: " + Math.round(o.usa) + " de " + Math.round(o.cabe) + " t·m", { class: "pv-t" + (o.passa ? " pv-perigo" : "") });
      T2.fim();
    });
    function fala() {
      var o = conta();
      m.placar([["Momento da carga", fmt(o.P, 1) + " t × " + o.d + " m = " + fmt(o.usa, 0) + " t·m"], ["O contrapeso compensa", "até " + fmt(o.cabe, 0) + " t·m"], ["Aqui a tabela permite", fmt(o.max, 1) + " t"]]);
      if (o.cai < 0) m.diz("perigo", "Caiu para trás! Contrapeso demais, sem carga na frente para equilibrar.");
      else if (o.cai > 0) m.diz("perigo", o.ergue ? "Tombou para a frente: a carga ganhou do contrapeso, e o limitador estava desligado." : "Tombou só com o vento: faltou contrapeso.");
      else if (o.passa && noAr) m.diz("alerta", "O limitador travou: " + fmt(o.P, 1) + " t a " + o.d + " m é demais. Aproxime o carrinho ou tire peso.");
      else if (!noAr) m.diz("neutro", "Carga no chão. O guindaste segura só a lança e o contrapeso, puxando um pouco para trás.");
      else m.diz("ok", "Subiu. " + (o.usa > o.cabe * 0.9 ? "Está bem no limite." : "Está usando " + Math.round(o.usa / o.cabe * 100) + "% do limite."));
      if (o.d === 40 && o.P === 3 && o.C === 10 && o.v === 0 && o.ergue) m.estrela(0, "3 toneladas! Perto da torre ele ergue 12; na ponta, só 3: a distância multiplica o peso.");
      if (o.cai < 0) m.estrela(1, "Contrapeso também tomba. Ele é escolhido para o guindaste ficar bem tanto cheio como vazio.");
      if (o.v >= 60 && o.P >= 4 && o.ergue && !o.cai && !o.livre) m.estrela(2, "O vento gastou uma parte do que o guindaste aguentava, e você compensou chegando mais perto. No canteiro, com vento forte a obra para.");
      m.acordar();
    }
    m.aoMudar(fala);
  }

  // =====================================================================
  // 5.2 — A carga que atravessa a ponte e o desenho do momento
  // =====================================================================
  function simMomento(painel) {
    var m = V.cena(painel, {
      id: "5.2", alt: 320, fundo: ["rio2", 0, 320],
      prancha: ["XXVIII", "Da carga que atravessa a ponte, e do desenho que mostra onde ela mais sofre"],
      intro: "A barriga colorida embaixo da ponte é o <b>diagrama de momento</b>: onde ela é mais funda, a viga está sendo mais dobrada. Empurre a carga de ponta a ponta e veja o desenho andar junto. " +
        "Com a carga no meio, a conta é M = P × L ÷ 4.",
      missao: "a viga começou com 4 m, 20 kN e momento de 20 kN·m. Leve o vão a 8 m sem passar desse momento.",
      estrelas: ["prenda as duas pontas e veja o momento do meio cair pela metade, sem mudar vão nem carga", "quebre a viga usando só 20 kN de carga"],
      nota: "As contas são as da resistência dos materiais: M = P·a·b ÷ L para a carga num ponto, q·L² ÷ 8 para a neve espalhada, e P·L ÷ 8 com as pontas engastadas. São <b>deste modelo</b> a neve de 4 kN por metro e a viga, que quebra com 90 kN·m. A barriga está exagerada.",
    });
    var vao = m.slider({ id: "slider-vao", rotulo: "Vão da viga (L)", nome: "Vão da viga, em metros", min: 2, max: 10, valor: 4, texto: function (v) { return v + " m"; } });
    var car = m.slider({ id: "slider-carga-p", rotulo: "Carga (P)", nome: "Carga na ponte, em quilonewtons", min: 5, max: 50, valor: 20, texto: function (v) { return v + " kN"; } });
    var pp = m.slider({ id: "sr52-pos", rotulo: "Onde está a carga", nome: "Posição da carga ao longo da ponte, em porcento", min: 0, max: 100, passo: 5, valor: 50, texto: function (v) { return v === 50 ? "no meio" : v + "% do vão"; } });
    var neve = m.chave({ id: "sr52-neve", rotulo: "Cobrir de neve" }), eng = m.chave({ id: "sr52-engaste", rotulo: "Prender as duas pontas" });
    var anda = 0; m.acao({ id: "sr52-atravessa", rotulo: "Atravessar!" }, function () { anda = m.parado() ? 0 : 0.001; m.som("carroca"); });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { q: 0 }, quebrou = false, N = 40, LIMITE = 90;
    function conta(a) {
      var L = +vao.value, P = +car.value, u = a == null ? +pp.value / 100 : a, q = neve.ligado() ? 4 : 0, e = eng.ligado(), A = u * L, B = L - A, MA = e ? P * A * B * B / L / L + q * L * L / 12 : 0, MB = e ? P * A * A * B / L / L + q * L * L / 12 : 0;
      var Mm = [], x, i, y = [0], g = 0, top = 0, ix = 0; for (i = 0; i <= N; i++) { x = L * i / N; var M = (x < A ? P * B / L * x : P * A / L * (L - x)) + q * x * (L - x) / 2 - MA * (1 - i / N) - MB * i / N; Mm.push(M); if (Math.abs(M) > top) { top = Math.abs(M); ix = i; } }
      var exato = P * A * B / L + q * A * B / 2 - MA * (B / L) - MB * (A / L); if (Math.abs(exato) > top) top = Math.abs(exato);
      for (i = 1; i <= N; i++) { g -= (Mm[i - 1] + Mm[i]) / 2; y.push(y[i - 1] + g); } var fim = y[N]; for (i = 0; i <= N; i++) y[i] = (y[i] - fim * i / N) * L * L / N / N; // barriga: duas somas do momento
      return { L: L, P: P, u: u, q: q, e: e, M: Mm, y: y, top: top, ix: ix, meio: Mm[N / 2], RA: P * B / L + q * L / 2 + (MA - MB) / L, RB: P * A / L + q * L / 2 - (MA - MB) / L, quebra: top > LIMITE };
    }
    m.laco(function (t, dt, par) {
      if (anda) { anda += dt / 4.2; if (anda >= 1) { anda = 0; } pp.value = Math.round((anda || 0.5) * 20) * 5; pp.dispatchEvent(new Event("input", { bubbles: true })); }
      var o = conta(anda || null); m.suave(s, "L", o.L, dt); m.suave(s, "P", o.P, dt); m.suave(s, "u", o.u, dt, anda ? 0.03 : 0.2); m.suave(s, "nv", o.q ? 1 : 0, dt, 0.4);
      if (o.quebra && !quebrou) { quebrou = true; s.v = 0; if (!par) m.som("estalo"); } if (!o.quebra) { quebrou = false; s.q = 0; }
      if (quebrou && s.q < 1) { if (par) s.q = 1; else { s.v += dt * 3; s.q = Math.min(1, s.q + s.v * dt); if (s.q >= 1) { m.som("agua"); pos.jogar({ x: 300, y: 190, n: 40, lx: 160, vy: -170, abre: 4, g: 360, vida: 1.1, r: 4, cor: ["#d9f0f5", "#8fc3cf"], op: 0.8, chao: 205 }); } } }
      var K = 44, cx = 300, yD = 112, x0 = cx - s.L * K / 2, x1 = cx + s.L * K / 2, q = s.q, esc = lim(0.18, 0, 1), ib = o.ix / N;
      function yv(u) { var i = lim(u, 0, 1) * N, j = Math.min(N - 1, Math.floor(i)), y = o.y[j] + (o.y[j + 1] - o.y[j]) * (i - j); y = y * esc; y = y > 0 ? 46 * (1 - Math.exp(-y / 46)) : Math.max(-10, y); if (q) y = y * (1 - q) + q * 72 * (u < ib ? u / Math.max(ib, 0.05) : (1 - u) / Math.max(1 - ib, 0.05)); return yD + y; }
      var xq = x0 + (x1 - x0) * ib, vao2 = q * 9, bn = o.e ? -4 : 10, sep = q > 0.02, uq = function (x) { return (x - x0) / (x1 - x0); };
      T.ini();
      if (s.nv > 0.02) T.ret("fr", 0, 0, 600, 320, { fill: "#e9f1f8", opacity: 0.38 * s.nv });
      // encontros de pedra
      T.bloco("ea", -10, yD + 10, x0 + 24, 90, "muro"); T.bloco("eb", x1 - 14, yD + 10, 620 - x1, 90, "muro"); T.bloco("ta", -10, yD - 8, x0 - 2, 19, "pedra"); T.bloco("tb", x1 + 12, yD - 8, 600 - x1, 19, "pedra");
      if (o.e) { T.bloco("ga", x0 - 34, yD - 26, 38, 46, "ferro", { rx: 3 }); T.bloco("gb", x1 - 4, yD - 26, 38, 46, "ferro", { rx: 3 }); } else { T.cam("pa", "M" + n1(x0) + " " + (yD + 8) + "l-9 13h18z", { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.6 }); T.cir("pb", x1, yD + 14.5, 6.5, { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.6 }); }
      if (!sep) { T.forma("vg", U.faixa(x0 - 12, x1 + 12, function (u) { return yv((u * (x1 - x0 + 24) - 12) / (x1 - x0)); }, 17, 34), "viga"); T.forma("vh", "M-90 -90h1v1Z", "viga"); T.cam("la", "M0 0", { fill: "none" }); }
      else { // partida: dois pedaços retos, com as fibras rasgadas na ponta
        var pe = ib > 0.06, pd2 = ib < 0.94, nada = "M-90 -90h1v1Z", xe = pe ? xq - vao2 : x0 + 1, xd = pd2 ? xq + vao2 : x1 - 1; // rasgou rente ao bloco: só sobra o pedaço de lá
        T.forma("vg", !pe ? nada : U.faixa(x0 - 12, xe, function (u) { return yv(uq(x0 - 12 + (xe - x0 + 12) * u)); }, 17, 20), "viga"); T.forma("vh", !pd2 ? nada : U.faixa(xd, x1 + 12, function (u) { return yv(uq(xd + (x1 + 12 - xd) * u)); }, 17, 20), "viga");
        var lasca = function (x, l) { var y = yv(uq(x)) - 8.5, d = "M" + n1(x) + " " + n1(y); [9, 3, 12, 4, 8, 2].forEach(function (c, k) { d += "L" + n1(x + l * c * q) + " " + n1(y + 1.4 + k * 2.9) + "L" + n1(x + l) + " " + n1(y + 2.9 + k * 2.8); }); return d + "Z"; };
        T.cam("la", (pe ? lasca(xe, 1) : "") + (pd2 ? lasca(xd, -1) : ""), { fill: "#d9a866", stroke: "#2b1a0c", "stroke-width": 0.9 });
      }
      if (o.top > LIMITE * 0.6 && !o.quebra) { var xr = x0 + (x1 - x0) * ib, lado = o.M[o.ix] > 0 ? 1 : -1; T.cam("tr", "M" + n1(xr) + " " + n1(yv(ib) + 8.5 * lado) + "l3 " + -5 * lado + " -4 " + -3 * lado + " 3 " + -4 * lado, { stroke: "#1a0f06", "stroke-width": 1.8, fill: "none" }); }
      if (s.nv > 0.02) T.cam("nv", sep ? (ib < 0.06 ? "" : U.faixa(x0 - bn, xq - 14, function (u) { return yv(u * uq(xq - 14)) - 8.5 - 5 * s.nv; }, 11 * s.nv, 14)) + (ib > 0.94 ? "" : U.faixa(xq + 14, x1 + bn, function (u) { return yv(uq(xq + 14) + (1 - uq(xq + 14)) * u) - 8.5 - 5 * s.nv; }, 11 * s.nv, 14)) : U.faixa(x0 - bn, x1 + bn, function (u) { return yv(u) - 8.5 - 5 * s.nv; }, 11 * s.nv, 24), { fill: "#fbfdff", stroke: "#cdd9e6", "stroke-width": 1 });
      // a carga, com quem empurra
      var xc = x0 + (x1 - x0) * s.u, yc = yv(s.u) - 9 - 8 * s.nv, l = 24 + s.P * 0.62, h = l * 0.8; T.img("cg", "carga", xc - l / 2, yc - h, l, h); T.img("ge", "obr-g2", xc - l / 2 - 27, yc - 34 + (anda && !par ? Math.abs(Math.sin(t * 9)) * -2 : 0), 28, 34);
      T.seta("sp", xc, yc - h - 32, xc, yc - h - 3, V.FORCA, 4 + s.P / 7); T.txt("tp", xc + 14, yc - h - 16, o.P + " kN");
      T.seta("ra", x0, yD + 52 + 0, x0, yD + 24, "#0b6fa5", 3 + o.RA / 6); T.txt("ta2", x0 - 12, yD + 48, fmt(o.RA, o.RA % 1 ? 1 : 0), { "text-anchor": "end" }); T.seta("rb", x1, yD + 52, x1, yD + 24, "#0b6fa5", 3 + o.RB / 6); T.txt("tb2", x1 + 12, yD + 48, fmt(o.RB, o.RB % 1 ? 1 : 0));
      if (s.nv > 0.3 && !par) pos.jogar({ x: Math.random() * 600, y: -5, n: 1, lx: 80, vy: 45, abre: 0.4, g: 0, vida: 3.4, r: 2.4, cor: "#fff", op: 0.9 });
      T.fim(); pos.passo(dt);
      // o diagrama, na folha
      T2.ini(); m.suave(s, "fx", o.e ? 1 : 0, dt); var fy = 208, base = 238 + 24 * s.fx, ky = Math.min(0.62, (308 - base) / Math.max(1, Math.max.apply(null, o.M)), (base - fy - 5) / Math.max(1, -Math.min.apply(null, o.M)), (306 - base) / LIMITE); // a folha se ajusta: nada fica cortado
      T2.ret("ff", 20, fy, 560, 106, { class: "pv-folha", rx: 4 });
      var up = [], pd = ["M" + n1(x0) + " " + base]; for (var i = 0; i <= N; i++) pd.push(n1(x0 + (x1 - x0) * i / N) + " " + n1(base + o.M[i] * ky)); T2.cam("dg", pd.join("L") + "L" + n1(x1) + " " + base + "Z", { fill: o.quebra ? "rgba(198,40,40,.4)" : "rgba(11,111,122,.32)", stroke: o.quebra ? "#c62828" : "#0b6f7a", "stroke-width": 2.4, "stroke-linejoin": "round" });
      for (i = 1; i < 14; i++) { var j = Math.round(i / 14 * N), xx = x0 + (x1 - x0) * j / N; T2.lin("h" + i, xx, base, xx, base + o.M[j] * ky, "rgba(11,111,122,.4)", 1); }
      T2.lin("bs", x0, base, x1, base, "#2d1a0c", 2); T2.lin("lm", 26, base + LIMITE * ky, 574, base + LIMITE * ky, "#c62828", 1.4, { "stroke-dasharray": "6 4" }); if (o.e) T2.lin("ln", 84, base - LIMITE * ky, 574, base - LIMITE * ky, "#c62828", 1.4, { "stroke-dasharray": "6 4" }); T2.txt("lt", 572, base + LIMITE * ky - 4, "quebra: 90", { "text-anchor": "end", class: "pv-t pv-mini" });
      T2.txt("mm", 30, fy + 16, "maior", { class: "pv-t pv-mini" }); T2.txt("mn", 30, fy + 27, "momento", { class: "pv-t pv-mini" }); T2.txt("mv", 30, fy + 51, fmt(o.top, o.top < 100 ? 1 : 0), { class: "pv-t pv-g" + (o.quebra ? " pv-perigo" : "") }); T2.txt("mu", 30, fy + 66, "kN·m", { class: "pv-t pv-mini" });
      T2.lin("fio", xc, base - 4, xc, fy, "rgba(199,91,18,.7)", 1.4, { "stroke-dasharray": "3 3" }); T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(); m.placar([["Maior momento", fmt(o.top, 1) + " kN·m"], ["Na carga simples no meio, P × L ÷ 4", fmt(o.P * o.L / 4, 1) + " kN·m"], ["Apoios seguram", fmt(o.RA, 1) + " e " + fmt(o.RB, 1) + " kN"]]);
      if (o.quebra) m.diz("perigo", "Quebrou onde o desenho mais se afasta da linha: passou de 90 kN·m.");
      else if (o.e) m.diz("ok", "Com as pontas presas, uma parte da dobra vai para as pontas (o desenho sobe ali) e o meio descansa.");
      else if (o.u === 0 || o.u === 1) m.diz("neutro", "Em cima do apoio, a carga não dobra a viga" + (o.q ? ". O que sobrou é só a neve." : "."));
      else if (o.q) m.diz("neutro", "A neve se espalha: o desenho dela é uma curva, não um bico. As duas dobras se somam.");
      else m.diz("ok", "O bico do desenho fica sempre embaixo da carga. " + (o.u === 0.5 ? "No meio é onde ela mais dobra a viga." : "Fora do meio, dobra menos."));
      if (o.L === 8 && !o.e && !o.q && o.top <= 20 + 1e-6 && !anda) m.estrela(0, o.P === 10 && o.u === 0.5 ? "Com o dobro do vão, só metade da carga: vão custa caro." : "Conseguiu! Vão maior cobra carga menor, ou longe do meio.");
      if (o.e && !o.q && o.u === 0.5) m.estrela(1, "Com pontas presas vira P × L ÷ 8. O preço: a mesma dobra aparece nas pontas, e elas precisam de um apoio que segure de verdade.");
      if (o.quebra && o.P <= 20) m.estrela(2, "O peso era pouco, mas espalhar neve num vão grande soma muito: a neve cresce com o quadrado do vão.");
    });
  }

  // =====================================================================
  // 5.3 — A ponte que cresce no calor e encolhe no frio
  // =====================================================================
  function simCalor(painel) {
    var m = V.cena(painel, {
      id: "5.3", alt: 320, fundo: ["obra-mirante", 0, 440],
      prancha: ["XXIX", "Da ponte que cresce com o sol, encolhe com o frio, e precisa de uma folga"],
      intro: "O <b>engaste</b> prende tudo, o apoio <b>articulado</b> deixa girar, o <b>rolete</b> deixa girar e escorregar. " +
        "Toda ponte cresce no calor e encolhe no frio. A lente mostra a <b>junta</b>, a folga deixada na ponta: pequena demais, a ponte espreme; grande demais, vira buraco para a roda.",
      missao: "esquente a ponte 40 °C sem rachar nada.",
      estrelas: ["numa ponte de 100 m, ache uma folga que sirva para +40 °C e também para −30 °C", "prenda os dois lados e descubra o que o frio faz com o concreto"],
      nota: "O quanto a ponte cresce é de verdade: concreto e aço mudam cerca de 0,012 mm por metro a cada grau. A trava em dois lados cria um aperto de uns 0,3 MPa por grau no concreto, que resiste bem espremido e mal esticado (racha perto de 3 MPa, ou uns 10 °C de frio). " +
        "São <b>deste modelo</b> o limite de 10 °C para os pilares racharem no calor e o de 90 mm para a roda cair na junta.",
    });
    var calor = m.slider({ id: "sr53-calor", rotulo: "Mudança de temperatura desde a obra", nome: "Mudança de temperatura da ponte, em graus", min: -30, max: 40, valor: 10, texto: function (v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v) + " °C"; } });
    var comp = m.slider({ id: "sr53-comp", rotulo: "Comprimento da ponte", nome: "Comprimento da ponte, em metros", min: 20, max: 200, passo: 10, valor: 50, texto: function (v) { return v + " m"; } });
    var folga = m.slider({ id: "sr53-folga", rotulo: "Folga deixada na junta", nome: "Folga deixada na junta, em milímetros", min: 0, max: 100, passo: 5, valor: 25, texto: function (v) { return v + " mm"; } });
    var esq = m.escolha({ id: "sr53-esq", nome: "Apoio da esquerda", valor: "articulado", opcoes: [["engaste", "Esquerda: engaste"], ["articulado", "Esquerda: articulado"]] });
    var dir = m.escolha({ id: "sr53-dir", nome: "Apoio da direita", valor: "articulado", opcoes: [["articulado", "Direita: articulado"], ["rolete", "Direita: rolete"]] });
    var T = m.tela(), pos = m.particulas(), rec = m.recorte("M470 222m-86 0a86 86 0 1 0 172 0a86 86 0 1 0-172 0"), TL = m.tela(rec.url), T2 = m.tela(), s = { cx: -120 }, viuQ = {}, viuF = {}, era = "";
    function conta() {
      var dT = +calor.value, L = +comp.value, g = +folga.value, c = 0.012 * L * dT, solta = dir.valor() === "rolete", abre = solta ? g - c : g, falta = solta ? Math.max(0, c - g) : 0;
      var preso = solta ? falta / (0.012 * L) : dT; // graus que a ponte não consegue "gastar"
      var est = preso > 10 ? "espreme" : preso < -10 ? "rasga" : abre > 90 ? "buraco" : "bem";
      return { dT: dT, L: L, g: g, c: c, solta: solta, abre: Math.max(0, abre), preso: preso, est: est, e: esq.valor() === "engaste", mpa: 0.3 * Math.abs(preso) };
    }
    m.laco(function (t, dt, par) {
      var o = conta(); m.suave(s, "dT", o.dT, dt, 0.35); m.suave(s, "L", o.L, dt, 0.3); m.suave(s, "ab", o.abre, dt, 0.3); m.suave(s, "es", o.est === "espreme" ? 1 : 0, dt, 0.25); m.suave(s, "rg", o.est === "rasga" ? 1 : 0, dt, 0.25); m.suave(s, "c", o.solta ? o.c - Math.max(0, o.c - o.g) : 0, dt, 0.3); m.suave(s, "gg", o.g, dt);
      if (o.est !== era) { if (!par && (o.est === "espreme" || o.est === "rasga")) { m.som("pedra"); pos.jogar({ x: o.est === "rasga" ? 300 : 440, y: 96, n: 22, lx: 60, vy: 30, abre: 1.6, g: 300, vida: 1.4, r: 3, cor: ["#b9b2a2", "#8d8778"] }); } era = o.est; }
      var frio = lim(-s.dT / 30, 0, 1), quente = lim(s.dT / 40, 0, 1), X1 = 150, X2 = 462, yD = 78, esc = 0.5, dx = s.c * esc, hs = 16;
      T.ini();
      T.ret("ceuq", 0, 0, 600, 320, { fill: "url(#pvCeuQuente)", opacity: quente }); T.ret("ceuf", 0, 0, 600, 320, { fill: "#dfeaf6", opacity: 0.5 * frio });
      T.cir("sol", 540, 34, 15 + 13 * quente, { fill: "#fff3b8", opacity: 0.25 + 0.75 * quente }); T.cir("so2", 540, 34, 26 + 26 * quente, { fill: "#ffd25e", opacity: 0.35 * quente });
      // pilares nos penhascos
      [[X1, -1], [X2, 1]].forEach(function (p, i) { var inc = s.es * 5 * p[1], rx = p[0]; T.forma("pl" + i, "M" + n1(rx - 15 + inc) + " " + (yD + 22) + "h30L" + (rx + 17) + " 215h-34Z", "concreto", null, true); if (s.es > 0.3) T.cam("rp" + i, "M" + n1(rx + 6 * p[1] + inc) + " " + (yD + 24) + "l" + -7 * p[1] + " 16 " + 6 * p[1] + " 12 " + -8 * p[1] + " 18 " + 5 * p[1] + " 14", { stroke: "#1a0f06", "stroke-width": 3 * s.es, fill: "none" }); });
      // estrada nos dois lados e o tabuleiro
      T.bloco("r1", -10, yD - 8, X1 - 30, hs, "concretofrio"); T.bloco("r2", X2 + 34, yD - 8, 160, hs, "concretofrio");
      var xf = X2 + 34 - 4 - s.gg * esc * 0.3 + (dx - 0) * 0.3 * (o.c > 0 ? 1 : 1), xi = X1 - 18, cart = s.cx; if (!par) { s.cx += dt * 62; if (s.cx > 660) s.cx = -130; } else cart = s.cx = 230;
      var uc = lim((cart + 45 - xi) / (xf - xi), -0.2, 1.2);
      function flecha(u) { var w = uc > 0 && uc < 1 ? 7 * Math.sin(Math.PI * uc) : 0, sh = o.e ? Math.pow(Math.sin(Math.PI * u * 0.5), 1.4) * Math.sin(Math.PI * u) * 1.05 : Math.sin(Math.PI * u); return yD + w * sh - s.es * 13 * Math.sin(Math.PI * u) + s.rg * 6 * (u < 0.5 ? u : 1 - u) * 2; }
      T.forma("tb", U.faixa(xi, xf, flecha, hs, 30), "concreto"); T.cam("gd", U.linha([0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map(function (u) { return [xi + (xf - xi) * u, flecha(u) - 21]; })), { stroke: "#4a4f52", "stroke-width": 2, fill: "none" }); var i, u, np = Math.round(o.L / 5), kc = Math.pow(50 / s.L, 0.4); for (i = 0; i <= np; i++) { u = i / np; T.lin("gp" + i, xi + (xf - xi) * u, flecha(u) - 21, xi + (xf - xi) * u, flecha(u) - 7, "#4a4f52", 1.6); }
      if (s.rg > 0.2) for (i = 0; i < 4; i++) { u = [0.34, 0.47, 0.58, 0.7][i]; var xx = xi + (xf - xi) * u; T.cam("rg" + i, "M" + n1(xx) + " " + n1(flecha(u) - 8) + "l3 5-5 4 5 4-3 4", { stroke: "#1a0f06", "stroke-width": (i === 1 ? 5 : 2.5) * s.rg, fill: "none" }); }
      if (o.e) T.bloco("en", X1 - 30, yD - 12, 20, 40, "ferro", { rx: 2 }); T.cam("a1", "M" + X1 + " " + (yD + 8) + "l-11 14h22z", { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.8 });
      if (o.solta) T.cir("a2", X2 + dx * 0.4, yD + 15, 7, { fill: "#2b2b2b", stroke: "#e3d3ad", "stroke-width": 2 }); else T.cam("a3", "M" + X2 + " " + (yD + 8) + "l-11 14h22z", { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.8 });
      var pul = o.abre > 60 && Math.abs(cart + 40 - X2 - 26) < 14 ? -5 : 0; T.img("ca", "obr-carroca", cart + 45 - 43 * kc, (uc > 0 && uc < 1 ? flecha(uc) : yD) - 8 - 39 * kc + pul, 86 * kc, 42 * kc);
      T.cota("co", xi, 150, xf, 150); T.txt("cp", 300, 146, o.L + " m", { "text-anchor": "middle", class: "pv-t pv-g" });
      if (Math.abs(o.dT) > 1) { var q = lim(Math.abs(o.dT) * 1.6, 10, 60), si = o.dT > 0 ? 1 : -1, b = si > 0 ? 0 : q; T.seta("e1", 270 - b * 1, 128, 270 - (si > 0 ? q : 0), 128, si > 0 ? "#e0601a" : "#2f7fc0", 9); T.seta("e2", 330 + b, 128, 330 + (si > 0 ? q : 0), 128, si > 0 ? "#e0601a" : "#2f7fc0", 9); }
      T.fim(); pos.passo(dt);
      if (frio > 0.3 && !par) pos.jogar({ x: Math.random() * 600, y: -5, n: 1, lx: 80, vy: 45, abre: 0.4, g: 0, vida: 4, r: 2.2, cor: "#fff", op: 0.9 });
      // a lente da junta
      TL.ini(); var lx = 470, ly = 222, mm = 1.15, gx = s.ab * mm; TL.ret("lf", lx - 90, ly - 90, 180, 180, { fill: "#9cc3cf" }); TL.ret("lf2", lx - 90, ly + 34, 180, 60, { fill: "#4b3a2a" });
      var bd = lx + 56, bi = bd - Math.max(gx, 0.8); TL.bloco("l1", lx - 100, ly - 26, bi - lx + 100, 54, "concreto"); TL.bloco("l2", bd, ly - 26, 60, 54, "concretofrio"); TL.bloco("l3", bd - 104, ly + 40, 200, 60, "concreto");
      if (o.solta) { TL.cir("ro", bi - 44, ly + 34, 7, { fill: "#2b2b2b" }); TL.lin("rl", bi - 80, ly + 41, bi - 4, ly + 41, "#2d1a0c", 2); } else TL.cam("tr", "M" + n1(bi - 44) + " " + (ly + 28) + "l-9 13h18z", { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.5 });
      if (s.es > 0.3) TL.cam("ler", "M" + n1(bi) + " " + (ly - 22) + "l-10 10 6 8-14 12 8 12M" + n1(bd) + " " + (ly - 10) + "l12 8-6 10 12 10", { stroke: "#1a0f06", "stroke-width": 3, fill: "none" });
      TL.cam("asf", "M" + (lx - 100) + " " + (ly - 28) + "H" + n1(bi) + "M" + bd + " " + (ly - 28) + "h60", { stroke: "#2f2c28", "stroke-width": 5, fill: "none" }); if (gx > 8) TL.cota("lc", bi, ly - 40, bd, ly - 40); TL.txt("lv", lx, ly - 52, Math.round(o.abre) + " mm", { "text-anchor": "middle", class: "pv-t pv-g" + (o.est === "buraco" || o.abre <= 0 ? " pv-perigo" : "") }); TL.fim();
      T2.ini(); T2.cir("ar", lx, ly, 86, { fill: "none", stroke: "#c9a24a", "stroke-width": 7 }); T2.cir("ar2", lx, ly, 86, { fill: "none", stroke: "#5a3a1c", "stroke-width": 1.5 }); T2.lin("al", lx - 4, ly - 87, X2 + 26, yD + 12, "#c9a24a", 3);
      // termômetro
      T2.ret("tf", 16, 172, 128, 136, { class: "pv-folha", rx: 4 }); T2.ret("tu", 34, 184, 12, 96, { fill: "#f5f8fa", stroke: "#4a3320", "stroke-width": 1.5, rx: 6 }); var ht = (s.dT + 30) / 70 * 84; T2.ret("tm", 37, 278 - ht, 6, ht + 6, { fill: s.dT < 0 ? "#2f7fc0" : "#d8432a", rx: 3 }); T2.cir("tc", 40, 288, 9, { fill: s.dT < 0 ? "#2f7fc0" : "#d8432a", stroke: "#4a3320", "stroke-width": 1.5 }); T2.lin("t0", 30, 242, 50, 242, "#4a3320", 1.5);
      T2.txt("tt", 60, 202, (o.dT > 0 ? "+" : o.dT < 0 ? "−" : "") + Math.abs(o.dT) + " °C", { class: "pv-t pv-g" }); T2.txt("t1", 60, 226, o.dT > 0 ? "quer crescer" : o.dT < 0 ? "quer encolher" : "dia da obra", { class: "pv-t pv-mini" }); if (o.dT) T2.txt("t2", 60, 250, fmt(Math.abs(o.c), 0) + " mm", { class: "pv-t pv-g" }); T2.txt("t3", 60, 276, o.dT < 0 ? "puxão" : "aperto", { class: "pv-t pv-mini" }); T2.txt("t4", 60, 299, fmt(o.mpa, 1) + " MPa", { class: "pv-t" + (o.mpa > 3 ? " pv-perigo" : "") }); T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(); m.placar([["A ponte quer " + (o.dT < 0 ? "encolher" : "crescer"), fmt(Math.abs(o.c), 0) + " mm"], ["Folga na junta agora", Math.round(o.abre) + " mm"], ["Aperto dentro do concreto", fmt(o.mpa, 1) + " MPa"]]);
      if (o.est === "espreme") m.diz("perigo", o.solta ? "A junta fechou e a ponte ainda queria crescer: empurrou tudo e rachou os pilares. Faltou folga." : "Presa dos dois lados, ela quer crescer " + fmt(o.c, 0) + " mm e não tem para onde: empurra os pilares e eles racham.");
      else if (o.est === "rasga") m.diz("perigo", "Presa dos dois lados, ela não consegue encolher: o concreto é esticado e abre fendas.");
      else if (o.est === "buraco") m.diz("alerta", "Nada rachou, mas a junta virou um buraco de " + Math.round(o.abre) + " mm. A roda da carroça cai ali.");
      else if (!o.solta && o.dT) m.diz("alerta", "Está aguentando o aperto. Mais um pouco e algo racha: ninguém pode escorregar.");
      else if (o.dT) m.diz("ok", "O rolete deixou a ponte andar " + fmt(Math.abs(o.c), 0) + " mm. Ninguém se machucou.");
      else m.diz("neutro", "Temperatura do dia da obra. Agora deixe o sol esquentar, ou o inverno chegar.");
      if (o.dT >= 40 && o.est === "bem") m.estrela(0, "É por isso que viadutos se apoiam em blocos de neoprene e têm juntas: a ponte respira com o calor.");
      if (o.L === 100 && o.est === "bem" && o.solta) { if (o.dT === 40) viuQ[o.g] = true; if (o.dT === -30) viuF[o.g] = true; if (viuQ[o.g] && viuF[o.g]) m.estrela(1, "Folga de " + o.g + " mm: não fecha no verão e não vira buraco no inverno. É assim que se escolhe uma junta."); }
      if (o.est === "rasga") m.estrela(2, "Concreto aguenta bem espremido e mal esticado. Por isso parede comprida sem junta trinca no frio.");
    });
  }

  // =====================================================================
  // 5.6 — A coluna que some
  // =====================================================================
  function simColuna(painel) {
    var m = V.cena(painel, {
      id: "5.6", alt: 300, fundo: ["salao2", 0, 300],
      prancha: ["XXX", "Do salão sobre colunas, e da coluna que some no meio da festa"],
      intro: "Uma laje pesada sobre colunas. Derrube uma: a carga procura outro caminho pelas que ficaram. Esse caminho de sobra se chama <b>redundância</b>. " +
        "Mas não basta ter coluna sobrando, ela precisa estar no lugar certo. O número em cada uma diz quanto do peso ela carrega.",
      missao: "ache o MENOR número de colunas que deixa a laje de pé mesmo depois de derrubar a do meio.",
      estrelas: ["ache o menor número que aguenta perder a da PONTA", "aguente a festa cheia (150%) sem a coluna do meio"],
      nota: "Cada coluna aguenta metade do peso da laje. A carga se divide como em toda laje rígida sobre colunas iguais: por igual, mais um extra para o lado que ficou sem apoio. A laje não quebra <b>neste modelo</b>; num prédio de verdade ela e as vigas também precisam aguentar o vão dobrado.",
    });
    var nc = m.slider({ id: "sr56-colunas", rotulo: "Número de colunas", nome: "Número de colunas embaixo da laje", min: 2, max: 7, valor: 2, texto: function (v) { return v + " colunas"; } });
    var pe = m.slider({ id: "sr56-peso", rotulo: "Peso em cima", nome: "Peso em cima da laje, em porcento", min: 50, max: 200, passo: 10, valor: 100, texto: function (v) { return v + "%"; } });
    var tira = "", T, s = { q: 0, ang: 0 }, caiu = false, pos;
    m.acao({ id: "sr56-tirar", rotulo: "Derrubar a do meio" }, function () { tira = "meio"; s.tc = 0; m.som("pedra"); fala(); });
    m.acao({ id: "sr56-ponta", rotulo: "Derrubar a da ponta" }, function () { tira = "ponta"; s.tc = 0; m.som("pedra"); fala(); });
    m.acao({ id: "sr56-volta", rotulo: "Reconstruir" }, function () { tira = ""; m.som("madeira"); fala(); });
    T = m.tela(); pos = m.particulas(); var T2 = m.tela(), CAP = 0.5;
    function conta() {
      var N = +nc.value, W = +pe.value / 100, fora = tira === "meio" ? Math.floor(N / 2) : tira === "ponta" ? N - 1 : -1, xs = [], i; for (i = 0; i < N; i++) xs.push(-1 + 2 * i / (N - 1));
      var v = xs.filter(function (x, k) { return k !== fora; }), n = v.length, md = v.reduce(function (a, b) { return a + b; }, 0) / n, I = v.reduce(function (a, x) { return a + (x - md) * (x - md); }, 0), R = xs.map(function (x, k) { return k === fora ? 0 : n === 1 ? W : W * (1 / n + (I ? (0 - md) * (x - md) / I : 0)); });
      var pior = Math.max.apply(null, R), solto = n === 1 || Math.min.apply(null, v) > 1e-9 || Math.max.apply(null, v) < 1e-9 || (Math.abs(Math.max.apply(null, v)) < 1e-9), cai = solto || pior > CAP + 1e-6;
      var iP = R.indexOf(pior); return { N: N, W: W, fora: fora, xs: xs, R: R, pior: pior, cai: cai, lado: tira === "ponta" ? 1 : N === 2 ? (fora === 1 ? 1 : -1) : n && xs[iP] > 0.01 ? 1 : -1, reto: tira === "" || (tira === "meio" && N % 2 === 1), justo: !cai && pior > CAP - 1e-6 };
    }
    m.laco(function (t, dt, par) {
      var o = conta(); m.suave(s, "W", o.W, dt); if (o.fora >= 0) s.tc = par ? 1 : Math.min(1, (s.tc || 0) + dt * 2.2); else s.tc = 0;
      if (o.cai && !caiu && (par || s.tc >= 1 || o.fora < 0)) { caiu = true; s.v = 0; if (!par) m.som("estalo"); } if (!o.cai) { caiu = false; s.q = 0; }
      if (caiu && s.q < 1) { if (par) s.q = 1; else { s.v += dt * 2.6; s.q = Math.min(1, s.q + s.v * dt); if (s.q >= 1) { m.som("queda"); pos.jogar({ x: 300, y: 262, n: 46, lx: 440, vy: -60, abre: 3, g: 70, vida: 1.7, r: 9, incha: 18, cor: ["#d9cfba", "#a39a86"], op: 0.6 }); } } }
      var CH = 270, yL = 122, X0 = 70, X1 = 530, hc = CH - yL - 20, meio = 300, larg = X1 - X0, q = s.q, alvo = o.reto || !o.cai ? 0 : o.lado * 15; m.suave(s, "ang", o.cai ? alvo : o.fora >= 0 && !o.reto ? o.lado * 0.9 : 0, dt, 0.2);
      var desce = q * (o.reto ? hc - 14 : hc * 0.52), ang = s.ang * (o.cai ? q : 1), tr = "translate(0 " + n1(desce) + ") rotate(" + n1(ang) + " " + meio + " " + (yL + 10) + ")", fl = par ? 0 : Math.sin(t * 3) * 0.3;
      T.ini(); T.sombra("so", meio, CH + 3, 270, 9);
      for (var i = 0; i < o.N; i++) {
        var x = meio + o.xs[i] * (larg / 2 - 24), sol = o.R[i] / CAP, w = 26, yT = yL + 20;
        if (i === o.fora) { var k = s.tc; if (k < 1) T.bloco("cl" + i, x - w / 2, yT, w, hc, "pedra", { transform: "rotate(" + n1(k * k * 80) + " " + n1(x + w / 2) + " " + CH + ")", opacity: 1 - k * k * k }); T.cam("ps" + i, "M" + n1(x - 20) + " " + CH + "l6-9 9 3 5-8 10 2 4 8 7 4z", { class: "pv-m pv-pedra", opacity: k }); T.ret("va" + i, x - w / 2, yT, w, hc, { fill: "none", stroke: "#fff3d0", "stroke-width": 1.6, "stroke-dasharray": "6 5", opacity: k * (1 - q) }); continue; }
        var esm = q ? 1 - q * 0.86 : 1, cor = sol > 1 ? "#c62828" : sol > 0.98 ? "#d98a1e" : "#3f8a4a", inch = lim(sol, 0, 1.4) * 2, yy = CH - hc * esm; T.bloco("cl" + i, x - w / 2 - inch * q, yy, w + inch * 2 * q, hc * esm, "pedra"); T.ret("cc" + i, x - w / 2, yy, w, hc * esm, { fill: cor, opacity: 0.12 + 0.3 * lim(sol, 0, 1) }); if (!q) { T.bloco("cp" + i, x - w / 2 - 6, yT, w + 12, 9, "pedra"); T.bloco("cb" + i, x - w / 2 - 6, CH - 9, w + 12, 9, "pedra"); T.seta("se" + i, x, yT + 12, x, yT + 12 + 24 + sol * 34, cor, 5 + sol * 9); }
        if (sol > 0.92 && !q) T.cam("rc" + i, "M" + n1(x - 6) + " " + (yT + 60) + "l5 12-4 9 6 14", { stroke: "#1a0f06", "stroke-width": 1.8, fill: "none" });
        if (!q) T.txt("pc" + i, x, CH - 16, Math.round(o.R[i] * 100) + "%", { "text-anchor": "middle", class: "pv-t" + (sol > 1 ? " pv-perigo" : "") });
      }
      if (q && o.reto && o.N > 0 && tira === "meio" && o.N > 3) { }
      T.bloco("lj", X0, yL, larg, 20, "concreto", { transform: tr }); T.bloco("lp", X0 - 4, yL - 5, larg + 8, 6, "madeira", { transform: tr });
      // a festa em cima: mais peso, mais gente e mais carga
      var ng = Math.round(s.W * 9); for (i = 0; i < ng; i++) { var gx = X0 + 18 + ((i * 0.618) % 1) * (larg - 50), pul = par ? 0 : Math.abs(Math.sin(t * (3 + i % 3) + i)) * 2.5; T.img("g" + i, "obr-g" + (i % 6 + 1), gx, yL - 45 - pul, 33, 40, { transform: tr }); }
      var nb = Math.round(s.W * 4); for (i = 0; i < nb; i++) T.img("b" + i, "carga", X0 + larg / 2 - 74 + (i % 4) * 38, yL - 5 - 30 - Math.floor(i / 4) * 29, 37, 30, { transform: tr });
      T.fim(); pos.passo(dt);
      T2.ini(); T2.txt("t1", 588, 32, o.cai ? "caiu" : o.fora < 0 ? "de pé" : o.justo ? "no limite" : "de pé", { "text-anchor": "end", class: "pv-t pv-g " + (o.cai ? "pv-perigo" : "pv-bom") }); T2.txt("t2", 12, 26, "cada coluna aguenta 50%"); T2.fim();
    });
    function fala() {
      var o = conta(); m.placar([["Coluna mais cansada", Math.round(o.pior * 100) + "% do peso da laje"], ["Cada uma aguenta", "50%"], ["Colunas de pé", String(o.N - (o.fora >= 0 ? 1 : 0))]]);
      if (o.fora < 0) m.diz(o.cai ? "perigo" : "neutro", o.cai ? "Caiu sem ninguém derrubar nada: peso demais para poucas colunas." : "Tudo de pé. Agora derrube uma coluna e veja se a laje tem caminho de sobra.");
      else if (o.cai) m.diz("perigo", o.N === 2 ? "Desabou! Com duas colunas, cada uma era indispensável." : tira === "ponta" ? "A laje ficou com um lado sem apoio, e a vizinha recebeu " + Math.round(o.pior * 100) + "% do peso sozinha." : "As que ficaram receberam mais do que aguentam: " + Math.round(o.pior * 100) + "% numa só.");
      else m.diz(o.justo ? "alerta" : "ok", o.justo ? "De pé, mas no limite: não sobra força para mais nada." : "De pé! A carga achou outro caminho pelas vizinhas, e ainda sobra força.");
      if (tira === "meio" && o.N === 3 && !o.cai && o.W >= 1) m.estrela(0, "3 colunas! Com 2 não há caminho de sobra; com 3, as vizinhas seguram, no limite.");
      if (tira === "ponta" && o.N === 5 && !o.cai && o.W === 1) m.estrela(1, "Cinco! Perder a da ponta é muito pior: a laje fica pendurada de um lado. Por isso os cantos dos prédios recebem atenção especial.");
      if (tira === "meio" && o.W >= 1.5 && !o.cai) m.estrela(2, "Festa cheia e uma coluna a menos: isso é estrutura com sobra de verdade.");
      m.acordar();
    }
    m.aoMudar(fala);
  }

  V.registrar({ "5.1": simGuindaste, "5.2": simMomento, "5.3": simCalor, "5.6": simColuna });
})();
