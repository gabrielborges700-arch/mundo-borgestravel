/**
 * vivos/mais-4.js — água e chão (1.4, 6.4 e 6.5)
 * 1.4 A represa do castor · 6.4 A água que sobe sozinha · 6.5 A torre no chão mole.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 1.4 — A represa: empurrão da água contra o peso da barragem
  // =====================================================================
  function simRepresa(painel) {
    var m = V.cena(painel, {
      id: "1.4", alt: 300, fundo: ["vale", -6, 300],
      prancha: ["XII", "Da represa do castor e da água que empurra mais no fundo"],
      intro: "A água empurra mais no fundo do que perto da superfície, e os esguichos mostram isso. Quem segura a represa no lugar é o <b>peso dela</b>. " +
        "Mude a água e a largura da base, tape os buracos com lama e depois mande um tronco rio abaixo.",
      missao: "deixe a água em 1 m, depois em 2 m, e compare o empurrão total. Quantas vezes ele cresceu?",
      estrelas: ["segure 2 m de água e a batida do tronco com a base mais estreita possível", "faça o mesmo com 2 m de água, mas sem usar lama"],
      nota: "A pressão (9,8 kPa a cada metro), o empurrão total, o peso contra o empurrão e o alcance dos esguichos são física de verdade. São <b>deste modelo</b> o peso da represa (9 kN por metro cúbico só com gravetos, 14 com lama), o atrito com o chão (0,8) e a batida do tronco, que soma 30% ao empurrão. Não conta a água que passa por baixo.",
    });
    var agua = m.slider({ id: "sr14-agua", rotulo: "Altura da água", nome: "Altura da água, em metros", min: 0.5, max: 2, passo: 0.1, valor: 1, texto: function (v) { return fmt(v, 1) + " m"; } });
    var base = m.slider({ id: "sr14-base", rotulo: "Largura da base da represa", nome: "Largura da base da represa, em metros", min: 0.4, max: 3, passo: 0.1, valor: 1.4, texto: function (v) { return fmt(v, 1) + " m"; } });
    var lama = m.chave({ id: "sr14-lama", rotulo: "Tapar com lama" });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { q: 0, tr: 0 }, tronco = 0, bateu = false, um = false, dois = false, TP = 0.35, CH = 252, K = 75, X0 = 236;
    m.acao({ id: "sr14-tronco", rotulo: "Mandar um tronco" }, function () { tronco = 1; s.tr = 0; bateu = false; if (m.parado()) { bateu = true; } fala(); });
    function conta(b0) {
      var h = +agua.value, b = b0 || +base.value, H = h + 0.25, g = lama.ligado() ? 14 : 9, A1 = TP * H, A2 = Math.max(0, b - TP) * H / 2, W = g * (A1 + A2), F = 9.81 * h * h / 2, o = { h: h, b: b, H: H, W: W, F: F };
      o.fd = 0.8 * W / F; o.ft = g * (A1 * (b - TP / 2) + A2 * (b - TP) * 2 / 3) / (F * h / 3); o.fs = Math.min(o.fd, o.ft); o.cai = o.fs < 1 || (bateu && o.fs < 1.3); o.gira = o.ft < o.fd; return o;
    }
    m.laco(function (t, dt, par) {
      var o = conta(), h = m.suave(s, "h", o.h, dt, 0.2), b = m.suave(s, "b", o.b, dt, 0.15), H = h + 0.25;
      if (tronco) { s.tr = par ? 1 : Math.min(1, s.tr + dt * 0.55); if (s.tr >= 1 && !bateu) { bateu = true; m.som("golpe"); pos.jogar({ x: X0 - 6, y: CH - h * K, n: 16, lx: 14, vy: -90, abre: 3, g: 220, vida: 0.8, r: 3, cor: ["#e9fbfa", "#9fc6cc"], op: 0.9 }); fala(); } }
      if (o.cai) { if (!s.q && !par) m.som("queda"); s.q = par ? 1 : Math.min(1, s.q + dt * 0.9); } else s.q = 0;
      var q = s.q * s.q * (3 - 2 * s.q), nv = h * (1 - 0.62 * q), yA = CH - nv * K, on = par ? 0 : Math.sin(t * 2) * 1.2, treme = !o.cai && o.fs < 1.3 && !par ? Math.sin(t * 40) * 0.5 : 0;
      T.ini(); T.cam("ch", "M0 " + CH + "H600V300H0Z", { fill: "#6b4c2c" }); T.cam("c2", U.faixa(0, 600, function (u) { return CH + 2 + Math.sin(u * 40) * 1.2; }, 7, 60), { fill: "#8a6a3f" });
      for (var i = 0; i < 26; i++) T.eli("pd" + i, 12 + i * 23.4, CH + 16 + (i * 37 % 26), 5 + i % 4 * 2, 3 + i % 3, { fill: "#4f3821", opacity: 0.7 });
      // a água represada e a que escapou
      T.cam("ag", "M0 " + n1(yA + on) + "Q" + (X0 / 2) + " " + n1(yA - on * 2) + " " + (X0 + 2 + q * 40) + " " + n1(yA) + "V" + CH + "H0Z", { fill: "#2f6f78", opacity: 0.62 }); T.cam("ag2", "M0 " + n1(yA + on) + "Q" + (X0 / 2) + " " + n1(yA - on * 2) + " " + (X0 + 2 + q * 40) + " " + n1(yA) + "V" + CH + "H0Z", { fill: "url(#pvAguaV)", opacity: 0.6 });
      var solto = q > 0.01 ? nv * K * 0.75 * q : lama.ligado() ? 0 : 5; if (solto) T.cam("ag3", "M" + n1(q > 0.01 ? X0 + 2 + q * 40 : X0 + 10) + " " + n1(CH - (q > 0.01 ? nv * K * Math.min(1, q * 1.6) : 0)) + "Q" + n1(X0 + 170) + " " + n1(CH - solto * 0.9 + on * 2) + " 600 " + n1(CH - solto * 0.55) + "V" + CH + "H" + n1(q > 0.01 ? X0 + 2 + q * 40 : X0 + 10) + "Z", { fill: "#4f98a2", opacity: 0.8 });
      // esguichos: a velocidade é a de quem cai da superfície até ali
      if (!lama.ligado() && q < 0.05) [0.2, 0.5, 0.8].forEach(function (f, i) {
        var z = h * (1 - f), v = Math.sqrt(2 * 9.81 * h * f), xs = X0 + (b - Math.max(0, b - TP) * Math.min(1, z / H)) * K, pts = []; for (var k = 0; k <= 16; k++) { var tt = Math.sqrt(2 * Math.max(0, z) / 9.81) * k / 16; pts.push([xs + v * tt * K, CH - (z - 9.81 * tt * tt / 2) * K]); }
        T.cam("es" + i, U.linha(pts), { fill: "none", stroke: "#bfe7ec", "stroke-width": 4.6, "stroke-linecap": "round", opacity: 0.85 }); T.cam("et" + i, U.linha(pts), { fill: "none", stroke: "#ffffff", "stroke-width": 1.6, "stroke-dasharray": "7 6", "stroke-dashoffset": n1(par ? 0 : -t * 60 * v / 3), opacity: 0.9 });
        if (!par && Math.random() < 0.25) pos.jogar({ x: pts[16][0], y: CH - 2, n: 1, lx: 8, vy: -40, abre: 2, g: 200, vida: 0.4, r: 2.2, cor: ["#e9fbfa"], op: 0.8 });
      });
      // a represa: gravetos empilhados, com ou sem lama
      var des = o.gira ? "rotate(" + n1(q * 62) + " " + n1(X0 + b * K) + " " + CH + ")" : "translate(" + n1(q * 150 + treme) + " 0) rotate(" + n1(q * 7) + " " + n1(X0 + b * K / 2) + " " + CH + ")", x1 = X0 + TP * K, xb = X0 + b * K, yT = CH - H * K, G = { transform: des };
      T.sombra("so", (X0 + xb) / 2 + q * 60, CH + 4, b * K * 0.6 + 16, 5); T.forma("re", "M" + X0 + " " + CH + "V" + n1(yT) + "H" + n1(x1) + "L" + n1(xb) + " " + CH + "Z", lama.ligado() ? "rocha" : "madeira", Object.assign({ stroke: "#2b1a0c", "stroke-width": 1.4 }, G)); if (lama.ligado()) T.cam("la", "M" + X0 + " " + CH + "V" + n1(yT) + "H" + n1(x1) + "L" + n1(xb) + " " + CH + "Z", Object.assign({ fill: "#5f4224", opacity: 0.62 }, G));
      var nf = Math.floor(H * K / 9); for (i = 0; i < nf; i++) { var yy = CH - 5 - i * 9, fr = (CH - yy) / (H * K), xm = X0 + (b - (b - TP) * fr) * K, inc = (i * 53 % 7) - 3; T.cam("gr" + i, "M" + n1(X0 - 5 - i % 3 * 3) + " " + n1(yy + inc) + "L" + n1(xm + 4 + i % 4 * 2) + " " + n1(yy - inc), Object.assign({ stroke: ["#8a5d30", "#6d4522", "#a27443", "#583717"][i % 4], "stroke-width": lama.ligado() ? 3 : 6, "stroke-linecap": "round", opacity: lama.ligado() ? 0.75 : 1 }, G)); T.cir("gp" + i, xm + 4 + i % 4 * 2, yy - inc, lama.ligado() ? 1.8 : 3, Object.assign({ fill: "#d9b27c" }, G)); }
      // pressão: cada seta é a força naquela altura
      if (q < 0.5) for (i = 0; i < 7; i++) { var pr = nv * (i + 0.7) / 7, L = 5 + pr * 40; T.seta("pr" + i, X0 - 6 - L, CH - nv * K + pr * K, X0 - 4, CH - nv * K + pr * K, "#0b6fa5", 3.4 + pr); }
      if (tronco && s.q < 0.6) { var tx = -90 + (X0 + 80 - 56) * s.tr; T.bloco("tc", tx - 20, yA - 8, 78, 15, "viga", { rx: 7, stroke: "#2b1a0c", "stroke-width": 1.2, transform: "rotate(" + n1(on * 1.2) + " " + n1(tx) + " " + n1(yA) + ")" }); T.eli("tf", tx + 58, yA - 0.5, 4, 7.4, { fill: "#d9b27c", stroke: "#2b1a0c", "stroke-width": 1 }); }
      T.img("ca", "castor", 508, CH - 58 + (par ? 0 : Math.abs(Math.sin(t * 3)) * -2), 78, 62); T.fim(); pos.passo(dt);
      if (q > 0.05 && q < 0.95 && !par) pos.jogar({ x: X0 + 60 + q * 160, y: CH - 20, n: 3, lx: 90, ly: 30, vy: -60, vx: 60, abre: 2, g: 200, vida: 0.7, r: 3.4, cor: ["#e9fbfa", "#a7d4da"], op: 0.8 });
      T2.ini(); T2.ret("p", 392, 12, 196, 74, { class: "pv-folha", rx: 3 }); var mx = Math.max(o.F, 0.8 * o.W, 12) * 1.04; [["água empurra", o.F, "#0b6fa5"], ["o peso segura", 0.8 * o.W * (o.gira ? o.ft / o.fd : 1), "#7a5630"]].forEach(function (c, i) { var y = 28 + i * 31; T2.txt("pa" + i, 401, y, c[0], { class: "pv-t pv-mini" }); T2.txt("pb" + i, 580, y, fmt(c[1], 1) + " kN", { class: "pv-t pv-mini", "text-anchor": "end" }); T2.ret("pc" + i, 401, y + 4, 179, 12, { fill: "rgba(74,51,32,.18)", rx: 2 }); T2.ret("pd" + i, 401, y + 4, 179 * lim(c[1] / mx, 0, 1), 12, { fill: c[2], rx: 2 }); }); T2.fim();
    });
    function fala() {
      var o = conta(), tapa = lama.ligado();
      m.placar([["Pressão no fundo", fmt(9.81 * o.h, 1) + " kPa"], ["Empurrão total", fmt(o.F, 1) + " kN em cada metro de represa"], ["O peso segura", fmt(o.fs, 1) + " vezes o empurrão"]]);
      if (o.cai) m.diz("perigo", (bateu && o.fs >= 1 ? "O tronco foi a gota d'água: ela estava no limite, sem folga. " : "") + (o.gira ? "A represa tombou: estreita demais para a altura." : "A represa escorregou: o empurrão venceu o peso dela."));
      else if (bateu) m.diz("ok", "Aguentou a batida! A folga existe para esses dias.");
      else if (o.fs < 1.3) m.diz("alerta", "Segura por pouco, e está tremendo. Qualquer empurrão a mais leva tudo.");
      else m.diz("ok", tapa ? "Firme e sem vazar. A lama tapa os buracos e ainda pesa." : "Firme, mas vazando. Repare nos esguichos: quanto mais fundo o buraco, mais forte a água sai.");
      if (Math.abs(o.h - 1) < 0.05) um = true; if (Math.abs(o.h - 2) < 0.05) dois = true;
      if (um && dois) m.estrela(0, "4 vezes! A água dobrou, e o empurrão total cresceu com a altura ao quadrado.");
      if (bateu && !o.cai && o.h >= 1.95) { var menor = conta(Math.round((o.b - 0.1) * 10) / 10).fs < 1.3; if (tapa && menor) m.estrela(1, fmt(o.b, 1) + " m de base! Um pouco menos e o tronco levava tudo."); if (!tapa) m.estrela(2, "Sem lama ela pesa menos, então só uma base muito larga dá conta."); }
    }
    var ch0 = ""; m.aoMudar(function () { var c = [agua.value, base.value, lama.ligado()].join(); if (c !== ch0) { ch0 = c; bateu = false; tronco = 0; } fala(); });
  }

  // =====================================================================
  // 6.4 — A água sobe até a altura de onde desceu
  // =====================================================================
  function simAgua(painel) {
    var m = V.cena(painel, {
      id: "6.4", alt: 300, fundo: ["cidade-tarde", -44, 300],
      prancha: ["XLVI", "Da água que sobe até a altura de onde desceu"],
      intro: "A água da cidade desce do reservatório e quer subir de novo até a mesma altura: cada metro dá 10 kPa de pressão. Reservatório baixo não alcança os andares de cima. Alto demais, <b>estoura os canos da rua</b>. " +
        "Na hora do banho, com muita gente usando, parte da pressão se perde no caminho.",
      missao: "leve água a um prédio de 18 andares sem estourar a rede da rua.",
      estrelas: ["na hora de maior consumo, abasteça 10 andares ou mais sem bomba", "com a luz cortada, mantenha água em 12 andares ou mais"],
      nota: "Os limites da rua (de 100 a 400 kPa) são os que as redes no Brasil costumam seguir, e cada andar tem 3 m. A perda na hora do banho cresce com o consumo ao quadrado, como na vida real, mas o tamanho dela (até 8 m) e quanto dura a caixa de cima são <b>deste modelo</b>.",
    });
    var alt = m.slider({ id: "sp64-altura", rotulo: "Altura do reservatório", nome: "Altura da água no reservatório, em metros", min: 5, max: 60, valor: 15, texto: function (v) { return v + " m"; } });
    var and = m.slider({ id: "sp64-andares", rotulo: "Prédio", nome: "Andares do prédio", min: 2, max: 18, valor: 8, texto: function (v) { return v + " andares"; } });
    var uso = m.slider({ id: "sp64-uso", rotulo: "Torneiras abertas", nome: "Torneiras abertas na cidade, de 0 a 10", min: 0, max: 10, valor: 0, texto: function (v) { return v === 0 ? "quase nenhuma (madrugada)" : v >= 9 ? v + " de 10 (hora do banho)" : v + " de 10"; } });
    var bomba = m.chave({ id: "sp64-bomba", rotulo: "Cisterna e bomba no prédio" });
    var luz = m.chave({ id: "sp64-luz", rotulo: "Cortar a luz" });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { cx: 1 }, seco = false, Y = 236, E = 3.3;
    function conta() { var H = +alt.value, N = +and.value, u = +uso.value, o = { H: H, N: N, bb: bomba.ligado(), luz: !luz.ligado(), P: H * 10 }; o.perda = 0.08 * u * u; o.sobeM = Math.max(0, H - o.perda); o.Pp = o.sobeM * 10; o.estoura = o.P > 400; o.fraca = o.Pp < 100; o.sobe = Math.floor(o.sobeM / 3 + 1e-6); var rua = !o.estoura && !o.fraca; o.anda = o.luz && rua; o.com = o.bb ? (o.anda || !seco ? N : 0) : rua ? Math.min(N, o.sobe) : 0; o.dura = 24 / (0.6 + u * 0.24); return o; }
    m.laco(function (t, dt, par) {
      var o = conta(), H = m.suave(s, "H", o.H, dt, 0.2), N = o.N, xt = 100, ya = Y - H * E, xp = 372, wp = 124, an = 3 * E, alto = N * an, cheia = o.bb && !o.anda ? 0 : 1;
      if (o.bb) { if (par) s.cx = cheia; else s.cx = lim(s.cx + (cheia ? dt * 0.5 : -dt * 0.9 / o.dura * 2.4), 0, 1); var sv = s.cx <= 0.001; if (sv !== seco) { seco = sv; o = conta(); fala(); } } else { s.cx = 1; seco = false; }
      T.ini(); T.cam("ch", "M0 " + Y + "H600V300H0Z", { fill: "#5a4631" }); T.cam("cv", U.faixa(0, 600, function () { return Y + 3; }, 8, 4), { fill: "#8c877c" });
      // a rede enterrada, com a água correndo
      var rd = "M" + xt + " " + Y + "V268H" + (xp + 22) + "V" + Y, cor = o.estoura ? "#d24a3a" : o.fraca ? "#8fa3ad" : "#3f9fd0"; T.cam("r0", rd, { fill: "none", stroke: "#23272a", "stroke-width": 15, "stroke-linejoin": "round" }); T.cam("r1", rd, { fill: "none", stroke: cor, "stroke-width": 9, "stroke-linejoin": "round" }); T.cam("r2", rd, { fill: "none", stroke: "#e6f7ff", "stroke-width": 2.4, "stroke-dasharray": "10 16", "stroke-dashoffset": n1(par ? 0 : -t * (14 + +uso.value * 14)), opacity: 0.8 });
      // o reservatório
      T.sombra("sr", xt, Y + 3, 44, 5); [-1, 1].forEach(function (g, i) { T.forma("pr" + i, "M" + (xt + g * 30 - 4) + " " + Y + "L" + (xt + g * 21 - 3) + " " + n1(ya + 14) + "h6L" + (xt + g * 30 + 4) + " " + Y + "Z", "aco"); });
      for (var y = Y - 4, k = 0; y > ya + 34; y -= 24, k++) { var g = k % 2 ? -1 : 1, f1 = (Y - y) / (Y - ya), f2 = Math.min(1, (Y - y + 24) / (Y - ya)); T.lin("tr" + k, xt - g * (30 - 9 * f1), y, xt + g * (30 - 9 * f2), y - 24, "#4f5b63", 2.4); }
      T.lin("cn", xt, ya + 10, xt, Y, "#2f7fb0", 6); T.forma("tq", "M" + (xt - 42) + " " + n1(ya - 12) + "h84v28q-42 14-84 0Z", "madeirape", { stroke: "#2b1a0c", "stroke-width": 1.4 }); T.lin("a1", xt - 42, ya + 0, xt + 42, ya + 0, "#5f6a72", 3); T.lin("a2", xt - 42, ya + 12, xt + 42, ya + 12, "#5f6a72", 3); T.forma("tl", "M" + (xt - 48) + " " + n1(ya - 11) + "L" + xt + " " + n1(ya - 30) + "L" + (xt + 48) + " " + n1(ya - 11) + "Z", "telha", { stroke: "#2b1a0c", "stroke-width": 1.2 });
      // até onde ela sobe sozinha: a linha cai com a perda no caminho
      var yf = Y - o.sobeM * E; T.cam("lh", "M" + (xt + 46) + " " + n1(ya) + "L" + xp + " " + n1(yf) + "H586", { fill: "none", stroke: "#0f5f94", "stroke-width": 3, "stroke-dasharray": "9 6" });
      // o prédio
      T.sombra("sp", xp + wp / 2, Y + 3, wp * 0.62, 6); T.bloco("pd", xp, Y - alto, wp, alto, "reboco", { stroke: "#2b2118", "stroke-width": 1.4 }); T.bloco("pl", xp - 5, Y - alto - 5, wp + 10, 6, "concreto");
      for (k = 1; k <= N; k++) for (var c = 0; c < 6; c++) { var tem = k <= o.com, xj = xp + 9 + c * 18.6; T.ret("j" + k + "_" + c, xj, Y - k * an + 1.8, 13, an - 3.6, { fill: tem ? "#8fdcff" : "#2e3338", stroke: "#22303a", "stroke-width": 0.6, rx: 0.8 }); if (tem) T.lin("ja" + k + "_" + c, xj + 6.5, Y - k * an + 2.6, xj + 6.5, Y - k * an + an - 2.6, "#1d7fb5", 1.6, { "stroke-dasharray": "2 1.6", "stroke-dashoffset": n1(par ? 0 : -t * 12 - c), opacity: c * 1.7 < +uso.value + 1 ? 1 : 0 }); }
      T.lin("sbx", xp + 22, Y, xp + 22, Y - Math.min(o.sobeM, N * 3) * E, "#2f7fb0", 3, { opacity: o.bb || o.estoura ? 0 : 0.8 });
      if (o.bb) { var xb = xp + wp + 16; T.bloco("ci", xb, Y - 22, 58, 24, "concreto", { stroke: "#2b2118", "stroke-width": 1 }); T.ret("cg", xb + 4, Y - (o.estoura || o.fraca ? 5 : 17), 28, o.estoura || o.fraca ? 4 : 16, { fill: "#3f9fd0" }); T.cir("bo", xb + 45, Y - 10, 8, { class: "pv-m pv-ferro" }); var gi = par || !o.anda ? 0 : t * 9; T.lin("bh", xb + 45 - 7 * Math.cos(gi), Y - 10 - 7 * Math.sin(gi), xb + 45 + 7 * Math.cos(gi), Y - 10 + 7 * Math.sin(gi), o.anda ? "#ffd873" : "#7a4a3a", 3); T.cir("bl", xb + 45, Y - 28, 3.4, { fill: o.anda ? "#6fd36f" : "#d23a2a" });
        T.cam("cs", "M" + (xb + 45) + " " + (Y - 18) + "V" + n1(Y - alto - 22) + "H" + (xp + wp - 32), { fill: "none", stroke: o.anda ? "#3f9fd0" : "#6b7378", "stroke-width": 5, "stroke-linejoin": "round" }); T.ret("cx", xp + wp / 2 - 30, Y - alto - 29, 60, 24, { class: "pv-m pv-vidro", stroke: "#2b2118", "stroke-width": 1.2 }); T.ret("cq", xp + wp / 2 - 28, Y - alto - 6 - 21 * s.cx, 56, 21 * s.cx, { fill: "#2f8fc4", opacity: 0.85 }); }
      if (luz.ligado()) T.ret("no", 0, 0, 600, 300, { fill: "#0b1230", opacity: 0.38 });
      T.fim(); if (o.estoura) { if (par) { T.cam("jt", "M236 262q-6-60-26-78M240 262q0-70 2-96M244 262q8-60 28-76", { fill: "none", stroke: "#cfefff", "stroke-width": 5, "stroke-linecap": "round" }); } else { pos.jogar({ x: 240, y: 262, n: 3, lx: 8, vy: -230, abre: 2, g: 260, vida: 1.3, r: 3.4, cor: ["#e9fbfa", "#9fd6ea"], op: 0.9 }); if (!s.est) { s.est = 1; m.som("estalo"); } } } else s.est = 0; pos.passo(dt);
      T2.ini(); T2.ret("q", 176, 10, 176, 58, { class: "pv-folha", rx: 3 }); T2.txt("q1", 264, 27, "na rua: " + o.P + " kPa", { class: "pv-t " + (o.estoura || o.P < 100 ? "pv-perigo" : "pv-g"), "text-anchor": "middle" }); T2.ret("q2", 186, 35, 156, 12, { fill: "#d9775f", rx: 2 }); T2.ret("q3", 186 + 26, 35, 78, 12, { fill: "#6fae6b" }); T2.lin("q4", 186 + 156 * lim(o.P / 600, 0, 1), 31, 186 + 156 * lim(o.P / 600, 0, 1), 51, "#2b1a0c", 3); T2.txt("q5", 212, 62, "100", { class: "pv-t pv-mini", "text-anchor": "middle" }); T2.txt("q6", 290, 62, "400", { class: "pv-t pv-mini", "text-anchor": "middle" }); T2.fim();
    });
    function fala() {
      var o = conta(), N = o.N;
      m.placar([["Pressão na rua", o.P + " kPa (" + o.H + " m × 10)"], ["Sozinha, a água chega até o", o.sobe + "º andar"], ["Andares com água", o.com + " de " + N]]);
      if (o.estoura) m.diz("perigo", "Estourou um cano! " + o.P + " kPa passam dos 400 que a rede da rua aguenta com folga. A rua inteira ficou sem água.");
      else if (o.fraca) m.diz("perigo", "A pressão ficou abaixo de 100 kPa: chega um fiozinho de água, e sujeira pode entrar nos canos.");
      else if (o.bb && !o.luz) m.diz(seco ? "perigo" : "alerta", seco ? "Secou. Sem luz a bomba para, e a caixa de cima acabou." : "Sem luz, a bomba parou. O prédio vive da caixa de cima, que dura umas " + fmt(o.dura, 0) + " horas neste consumo.");
      else if (o.com < N) m.diz("alerta", "Do " + (o.com + 1) + "º andar para cima, torneira seca" + (o.perda > 2 ? ": com tanta gente usando, a água perde força no caminho." : ": a água não sobe além da altura do reservatório."));
      else m.diz("ok", o.bb ? "Todos têm água: a rua enche a cisterna, e a bomba do prédio faz o resto." : o.luz ? "Todos têm água, só com a força da altura." : "Cidade no escuro e torneira funcionando: altura não gasta luz.");
      if (N === 18 && o.com === N && o.luz) m.estrela(0, "A rua não precisa aguentar a pressão do prédio mais alto: ela entrega a água embaixo, e a bomba sobe os 18 andares. Cada um cuida da sua parte.");
      if (!o.bb && +uso.value >= 10 && N >= 10 && o.com === N) m.estrela(1, "Você deixou uma folga na altura para pagar a perda do caminho.");
      if (!o.luz && !o.bb && N >= 12 && o.com === N) m.estrela(2, "É por isso que tantas cidades guardam água no alto: ela continua descendo mesmo sem luz.");
    }
    m.aoMudar(function () { fala(); });
  }

  // =====================================================================
  // 6.5 — A torre, o chão que cede e o cofre
  // =====================================================================
  var SOLOS = { areia: [300, "areia firme", "#cfa869", 40000, 25], aterro: [120, "aterro", "#8a6a45", 10000, 8], mole: [50, "argila mole", "#66736c", 3000, 2] }; // aguenta (kPa), nome, cor, rigidez (kPa), golpes da sondagem
  function simSolo(painel) {
    var m = V.cena(painel, {
      id: "6.5", alt: 300, fundo: ["patio", -92, 300],
      prancha: ["XLVII", "Do chão que cedeu e do mestre que não gastou à toa"],
      intro: "Imprevisto: a escavadeira achou <b>argila mole</b> onde o projeto esperava areia firme, e a torre começou a inclinar. Aumente a sapata para espalhar o peso ou crave estacas até o chão firme. Mas cuidado com o cofre.",
      missao: "na argila mole, segure a torre de 800 kN gastando no máximo 40 moedas.",
      estrelas: ["na areia firme encharcada, segure 1200 kN com no máximo 30 moedas", "na argila mole, segure a torre de 1600 kN com no máximo 70 moedas"],
      nota: "O quanto cada solo aguenta (300, 120 e 50 kPa, com 40% a menos se encharcar), a carga de cada estaca (200 kN), quanto o chão afunda, os golpes da sondagem e os preços são <b>deste modelo</b>. Na obra, quem diz é a sondagem do terreno, e o cálculo é de um engenheiro de fundações.",
    });
    var solo = m.escolha({ id: "sp65-solo", nome: "Solo", valor: "mole", opcoes: [["areia", "Areia firme"], ["aterro", "Aterro"], ["mole", "Argila mole"]] });
    var peso = m.slider({ id: "sp65-peso", rotulo: "Peso da torre", nome: "Peso da torre, em quilonewtons", min: 400, max: 1600, passo: 100, valor: 800, texto: function (v) { return v + " kN (" + fmt(v / 10, 0) + " t)"; } });
    var lado = m.slider({ id: "sp65-lado", rotulo: "Lado da sapata", nome: "Lado da sapata, em metros", min: 1, max: 4.5, passo: 0.25, valor: 1.75, texto: function (v) { return fmt(v, 2) + " m"; } });
    var est = m.slider({ id: "sp65-estacas", rotulo: "Estacas", nome: "Número de estacas", min: 0, max: 8, valor: 0, texto: function (v) { return v === 0 ? "nenhuma" : v === 1 ? "1 estaca" : v + " estacas"; } });
    var chuva = m.chave({ id: "sp65-chuva", rotulo: "Terreno encharcado" });
    var son = 0, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { q: 0, est: 0 };
    m.acao({ id: "sp65-sondagem", rotulo: "Fazer a sondagem" }, function () { son = son ? 0 : 0.001; if (m.parado() && son) son = 1; m.acordar(); });
    function custo(b, n) { return Math.round(b * b * b / 3 * 4 + n * 6); }
    function conta() { var S = SOLOS[solo.valor()], b = +lado.value, n = +est.value, P = +peso.value, o = { S: S, b: b, n: n, P: P, cap: S[0] * (chuva.ligado() ? 0.6 : 1) }; o.ten = P / (b * b); o.cabe = n < 2 || (b >= 1.5 && (n < 5 || b >= 2) && (n < 7 || b >= 2.5)); o.uso = n ? P / (200 * n) : o.ten / o.cap; o.cede = o.uso > 1.001 || !o.cabe; o.gasto = custo(b, n); o.rec = n ? 5 * o.uso : 0.8 * o.ten * b / (S[3] * (chuva.ligado() ? 0.6 : 1)) * 1000; return o; }
    m.laco(function (t, dt, par) {
      var o = conta(), Y = 134, FIRME = 256, E = 42, fundo = Y + 34, b = m.suave(s, "b", o.b, dt, 0.14) * E, cx = 262, P = m.suave(s, "P", o.P, dt, 0.18);
      s.est = par ? o.n : s.est + lim(o.n - s.est, -dt * 6, dt * 2.6); if (o.cede) { if (!s.q && !par) m.som("queda"); s.q = par ? 1 : Math.min(1, s.q + dt * 0.45); } else s.q = m.suave(s, "q", 0, dt, 0.25);
      var af = o.cede ? lim((o.uso - 1) * 9, 5, 26) * s.q : m.suave(s, "rec", lim(o.rec * 0.13, 0, 12), dt, 0.3), ang = o.cede ? lim((o.uso - 1) * 6 + 3, 4, 17) * s.q : 0, onda = par ? 0 : t;
      T.ini(); T.cam("so", "M0 " + Y + "H600V300H0Z", { fill: o.S[2] }); T.cam("s2", U.faixa(0, 600, function (u) { return Y + 3 + Math.sin(u * 50); }, 8, 60), { fill: solo.valor() === "areia" ? "#e3c58d" : "#6d7a3c" });
      for (var i = 0; i < 90; i++) { var gx = (i * 67) % 600, gy = Y + 12 + (i * 41) % 112; T.cir("ga" + i, gx, gy, 1.3 + i % 3 * 0.6, { fill: i % 2 ? "#a9813f" : "#f0d9a6", opacity: solo.valor() === "areia" ? 0.8 : 0 }); T.eli("gt" + i, gx, gy, 3 + i % 5, 2 + i % 3, { fill: ["#6d4f30", "#b04a34", "#a59a86", "#5b4127"][i % 4], opacity: solo.valor() === "aterro" ? 0.8 : 0 }); if (i < 34) T.cam("gl" + i, "M" + (gx - 20) + " " + gy + "q12 -4 24 0t24 0", { stroke: "#93a39a", "stroke-width": 1.4, fill: "none", opacity: solo.valor() === "areia" || solo.valor() === "aterro" ? 0 : 0.55 }); }
      T.forma("fi", "M0 " + FIRME + "l60-5 90 4 110-6 120 6 100-5 120 5V300H0Z", "rocha", { stroke: "#2b2118", "stroke-width": 1.2 });
      if (chuva.ligado()) { T.ret("en", 0, Y + 26, 600, FIRME - Y - 22, { fill: "#2f7f9a", opacity: 0.34 }); T.cam("el", "M0 " + (Y + 26) + "q75 " + n1(par ? 4 : 5 * Math.sin(t)) + " 150 0t150 0 150 0 150 0", { stroke: "#cfeef6", "stroke-width": 2, fill: "none", opacity: 0.8 }); if (!par) for (i = 0; i < 26; i++) { var rx = (i * 71 + t * 60) % 600, ry = (i * 47 + t * 420) % (Y - 4); T.lin("ch" + i, rx, ry, rx + 2, ry + 11, "#cfe0e6", 1.1, { opacity: 0.6 }); } }
      // o aperto entrando no chão
      if (!o.n) for (i = 4; i >= 1; i--) T.eli("bu" + i, cx, fundo + af + b * 0.22 * i, b * (0.36 + 0.13 * i), b * 0.24 * i, { fill: "#d3321f", opacity: lim(o.uso, 0.1, 1.3) * 0.16 });
      var G = { transform: "translate(0 " + n1(af) + ") rotate(" + n1(ang) + " " + cx + " " + fundo + ")" };
      for (i = 0; i < 8; i++) { var desce = lim(s.est - i, 0, 1); if (desce <= 0) continue; var xe = o.n <= 1 ? cx : cx - b / 2 + 9 + (b - 18) * i / Math.max(1, Math.max(o.n, Math.ceil(s.est)) - 1), comp = (FIRME - fundo + 10) * desce; T.bloco("et" + i, xe - 6, fundo - 3, 12, comp, "concreto", Object.assign({ stroke: "#2b2118", "stroke-width": 1 }, G)); }
      T.forma("sa", "M" + n1(cx - b / 2) + " " + fundo + "v-9L" + (cx - 16) + " " + n1(fundo - 14 - b * 0.06) + "h32L" + n1(cx + b / 2) + " " + (fundo - 9) + "v9Z", "concreto", Object.assign({ stroke: "#2b2118", "stroke-width": 1.4 }, G)); T.bloco("pi", cx - 11, Y - 8, 22, 30, "concreto", G);
      // a torre cresce com o peso
      var wt = 54 + P * 0.018, ht = 54 + P * 0.042, y0 = Y - 4; T.sombra("sb", cx + 10, Y + 3, wt * 0.7, 5); T.bloco("to", cx - wt / 2, y0 - ht, wt, ht, "pedra", Object.assign({ stroke: "#2b2118", "stroke-width": 1.4 }, G)); for (i = 0; i < 4; i++) T.bloco("am" + i, cx - wt / 2 - 5 + i * (wt + 10 - 14) / 3, y0 - ht - 11, 14, 12, "pedra", Object.assign({ stroke: "#2b2118", "stroke-width": 1 }, G)); T.bloco("fa", cx - wt / 2 - 5, y0 - ht - 1, wt + 10, 6, "pedra", G);
      for (i = 0; i < Math.floor(ht / 32); i++) [-1, 1].forEach(function (g) { T.cam("ja" + i + g, "M" + n1(cx + g * wt * 0.23 - 5) + " " + n1(y0 - ht + 32 + i * 30) + "v-11a5 5 0 0 1 10 0v11Z", Object.assign({ fill: "#1f2a33", stroke: "#2b2118", "stroke-width": 1 }, G)); });
      if (o.cede && s.q < 0.98 && !par && Math.random() < 0.5) pos.jogar({ x: cx, y: Y, n: 2, lx: b + 30, vy: -26, abre: 2, g: 60, vida: 0.9, r: 5, incha: 10, cor: ["#c9b28a", "#a98f66"], op: 0.4 });
      // sondagem: um peso que cai e conta os golpes
      if (son) { if (!par) son = Math.min(1, son + dt * 0.16); var xs = 418, pr = Y + (FIRME + 12 - Y) * son, gol = par ? 0 : Math.abs(Math.sin(t * 7)) * (son < 1 ? 16 : 0); [-20, 20].forEach(function (g, i) { T.lin("tp" + i, xs + g, Y, xs, Y - 92, "#4f3518", 4); }); T.lin("ha", xs, Y - 40, xs, pr, "#5f6a72", 4); T.bloco("mr", xs - 8, Y - 58 - gol, 16, 16, "ferro"); T.forma("po", "M" + (xs - 4) + " " + n1(pr - 8) + "h8l-4 11Z", "aco"); if (son < 1 && gol < 2 && !par && Math.random() < 0.3) m.som("ferro");
        [[0.3, o.S[4]], [0.62, Math.round(o.S[4] * 1.2)], [0.98, 45]].forEach(function (g, i) { if (son >= g[0]) { var yy = Y + (FIRME + 12 - Y) * g[0]; T.ret("nb" + i, xs + 12, yy - 13, 82, 18, { class: "pv-folha", rx: 3 }); T.txt("nt" + i, xs + 53, yy + 1, g[1] + " golpes", { class: "pv-t pv-mini", "text-anchor": "middle" }); } }); }
      T.txt("n1", 12, FIRME + 26, "chão firme", { class: "pv-t pv-claro" }); T.txt("n2", 12, Y + 50, o.S[1], { class: "pv-t pv-claro" }); T.fim(); pos.passo(dt);
      T2.ini(); T2.ret("q", 12, 10, 160, 62, { class: "pv-folha", rx: 3 }); T2.txt("q1", 20, 27, o.n ? "estaca" : "aperto", { class: "pv-t pv-mini" }); T2.txt("q2", 164, 27, o.n ? fmt(o.P / o.n, 0) + " de 200 kN" : fmt(o.ten, 0) + " de " + fmt(o.cap, 0) + " kPa", { class: "pv-t pv-mini", "text-anchor": "end" }); T2.ret("q3", 20, 33, 144, 11, { fill: "rgba(74,51,32,.18)", rx: 2 }); T2.ret("q4", 20, 33, 144 * lim(o.uso, 0.01, 1), 11, { fill: o.uso > 1.001 ? "#c62828" : o.uso > 0.85 ? "#d8891c" : "#3f8f5a", rx: 2 }); T2.txt("q5", 20, 63, o.cede ? "inclinou" : "afunda " + fmt(o.rec, 0) + " mm", { class: "pv-t " + (o.cede ? "pv-perigo" : "pv-bom") });
      T2.ret("c", 470, 10, 118, 74, { class: "pv-folha", rx: 3 }); T2.txt("c1", 529, 28, o.gasto + " moedas", { class: "pv-t " + (o.gasto > 40 ? "pv-perigo" : "pv-g"), "text-anchor": "middle" }); var nm = Math.min(60, Math.round(o.gasto / 2)); for (i = 0; i < nm; i++) T2.eli("m" + i, 484 + Math.floor(i / 10) * 18, 77 - (i % 10) * 4.2, 8, 3, { fill: i % 2 ? "#e3b84a" : "#d3a233", stroke: "#7a5516", "stroke-width": 0.8 }); T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(), k = solo.valor(), mo = chuva.ligado();
      m.placar(o.n ? [["Peso da torre", o.P + " kN"], ["Cada estaca leva", fmt(o.P / o.n, 0) + " kN (aguenta 200)"], ["Custo", o.gasto + " moedas"]] : [["Aperto no solo", fmt(o.ten, 0) + " kPa (" + o.P + " kN ÷ " + fmt(o.b * o.b, 1) + " m²)"], ["O solo aguenta", fmt(o.cap, 0) + " kPa"], ["Custo", o.gasto + " moedas"]]);
      if (!o.cabe) m.diz("alerta", "As estacas não cabem debaixo de um bloco tão pequeno. Aumente o lado da sapata.");
      else if (o.cede && o.n) m.diz("perigo", "Estacas de menos: cada uma recebeu " + fmt(o.P / o.n, 0) + " kN e só aguenta 200. A torre inclinou.");
      else if (o.cede) m.diz("perigo", "O solo cedeu e a torre inclinou: a sapata aperta " + fmt(o.ten, 0) + " kPa, e " + o.S[1] + (mo ? (k === "aterro" ? " encharcado" : " encharcada") : "") + " aguenta " + fmt(o.cap, 0) + ".");
      else if (o.gasto > 40) m.diz("alerta", "De pé, mas o cofre chorou: " + o.gasto + " moedas." + (!o.n && o.rec > 30 ? " E o chão mole ainda afunda " + fmt(o.rec, 0) + " mm." : ""));
      else m.diz("ok", "Torre firme por " + o.gasto + " moedas. " + (o.n ? "As estacas pulam o solo ruim e se apoiam no chão firme." : "Este solo dá conta com uma sapata simples."));
      if (k === "mole" && !o.cede && o.gasto <= 40 && o.P >= 800) m.estrela(0, "Firme por " + o.gasto + " moedas! Só com sapata, a torre de 800 kN custaria 85. Agora troque o solo: na areia firme a estaca é que vira desperdício.");
      if (k === "areia" && mo && !o.cede && o.gasto <= 30 && o.P >= 1200) m.estrela(1, "Com água entre os grãos o solo perde força, e a sapata precisa crescer.");
      if (k === "mole" && !o.cede && o.gasto <= 70 && o.P >= 1600) m.estrela(2, "Oito estacas de 200 kN dão exatamente os 1600. Na vida real ainda entraria uma folga.");
    });
  }

  V.registrar({ "1.4": simRepresa, "6.4": simAgua, "6.5": simSolo });
})();
