/**
 * vivos/reino-6.js — Altiplano da Cidadela, segunda geração
 * 6.1 A esfera que acalma a torre · 6.2 O orçamento do construtor · 6.3 A folga de cada peça · 6.6 A curva que segura a ponte.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 6.1 — A esfera de aço (amortecedor de massa sintonizada), simulada de verdade
  // =====================================================================
  function simEsfera(painel) {
    var m = V.cena(painel, {
      id: "6.1", alt: 300, fundo: ["poente-cidade", 0, 300],
      prancha: ["XLIII", "Da esfera pendurada no alto da torre, que balança para a torre não balançar"],
      intro: "No topo da torre, uma esfera de aço pende de cabos. Quando a torre vai para um lado, a esfera fica para trás e puxa de volta. " +
        "Só funciona <b>afinada</b>: o comprimento do cabo decide o ritmo da esfera, e ele tem de ser o mesmo ritmo da torre.",
      missao: "com a esfera de 660 toneladas, ache o comprimento de cabo que mais acalma a torre no tufão.",
      estrelas: ["mostre que cabo errado estraga tudo: 660 toneladas e quase nenhuma melhora", "compare com um terremoto e descubra onde a esfera quase não ajuda"],
      nota: "O computador resolve a cada mudança as duas equações do movimento (torre e esfera). São de verdade: o ritmo de um pêndulo (6,8 s com cerca de 11,5 m de cabo) e a ideia do amortecedor. " +
        "Simplificado <b>neste modelo</b>: a torre é uma massa só, com ritmo de 6,8 s e 1% de amortecimento próprio, a esfera de 660 t vale 1% do peso que balança, e o vento e o terremoto são inventados. O balanço está muito exagerado.",
    });
    var massa = m.slider({ id: "sr61-massa", rotulo: "Peso da esfera", nome: "Peso da esfera, em toneladas", min: 0, max: 660, passo: 60, valor: 300, texto: function (v) { return v + " t"; } });
    var cabo = m.slider({ id: "sr61-cabo", rotulo: "Comprimento dos cabos", nome: "Comprimento dos cabos da esfera, em metros", min: 5, max: 20, passo: 0.5, valor: 7, texto: function (v) { return fmt(v, 1) + " m"; } });
    var quem = m.escolha({ id: "sr61-quem", nome: "Quem balança", valor: "tufao", opcoes: [["brisa", "Vento do dia a dia"], ["tufao", "Tufão"], ["terremoto", "Terremoto"]] });
    var trava = m.chave({ id: "sr61-trava", rotulo: "Travar a esfera" });
    var DUR = 150, DT = 0.03, W1 = 2 * Math.PI / 6.8, cache = {}, T = m.tela(), T2 = m.tela(), s = { t: 0 }, atual = null;
    function forca(q, t) {
      if (q === "terremoto") { var e = Math.exp(-Math.pow((t - 14) / 9, 2)); return e * (3.4 * Math.sin(5.1 * t) + 2.6 * Math.sin(3.3 * t + 1) + 0.33 * Math.sin(W1 * t)); }
      var f = 0.35 + 0.115 * Math.sin(W1 * t) * (0.6 + 0.4 * Math.sin(0.07 * t)) + 0.13 * Math.sin(0.83 * W1 * t + 1) + 0.13 * Math.sin(1.21 * W1 * t + 2) + 0.2 * Math.sin(0.31 * t) + 0.12 * Math.sin(1.9 * t);
      return q === "tufao" ? f : f * 0.12;
    }
    function resolve(q, mu, L, tr) {
      var k = [q, mu, L, tr].join(); if (cache[k]) return cache[k];
      var w2 = Math.sqrt(9.81 / L), z2 = 0.06, x = 0, v = 0, y = 0, u = 0, X = [], Y = [], px = 0, py = 0, n = Math.round(DUR / DT), livre = mu > 0 && !tr;
      for (var i = 0; i < n; i++) { var t = i * DT, r = y - x, c = livre ? mu * (w2 * w2 * r + 2 * z2 * w2 * (u - v)) : 0, a = forca(q, t) - W1 * W1 * x - 2 * 0.01 * W1 * v + c, b = livre ? -(w2 * w2 * r + 2 * z2 * w2 * (u - v)) : 0; v += a * DT; u += b * DT; if (!livre) { u = v; y = x + v * DT; } else y += u * DT; x += v * DT; X.push(x); Y.push(y - x); if (t > 20) { px = Math.max(px, Math.abs(x)); py = Math.max(py, Math.abs(y - x)); } else if (q === "terremoto") { px = Math.max(px, Math.abs(x)); py = Math.max(py, Math.abs(y - x)); } }
      return cache[k] = { X: X, Y: Y, px: px, py: py };
    }
    var ESC = 45 / resolve("tufao", 0, 10, false).px; // no tufão, sem esfera, a torre chega a 45 cm
    function conta() {
      var mu = +massa.value / 660 * 0.01, L = +cabo.value, q = quem.valor(), r = resolve(q, mu, L, trava.ligado()), z = resolve(q, 0, 10, false);
      return { q: q, M: +massa.value, L: L, r: r, z: z, cm: r.px * ESC, cm0: z.px * ESC, menos: 1 - r.px / z.px, esf: r.py * ESC, Tp: 2 * Math.PI * Math.sqrt(L / 9.81) };
    }
    m.laco(function (t, dt, par) {
      var o = atual || (atual = conta()); s.t = par ? 0 : (s.t + dt * 3.2) % DUR; m.suave(s, "M", o.M, dt); m.suave(s, "L", o.L, dt);
      var i = Math.min(o.r.X.length - 1, Math.floor(s.t / DT)); if (par) { for (i = 0; i < o.r.X.length - 1; i++) if (Math.abs(o.r.X[i]) >= o.r.px * 0.999 && (i * DT > 20 || o.q === "terremoto")) break; }
      var x = o.r.X[i] * ESC, x0 = o.z.X[i] * ESC, y = o.r.Y[i] * ESC, CH = 276, cx = 160, H = 246, px = lim(x * 1.15, -70, 70), g0 = lim(x0 * 1.15, -70, 70);
      T.ini();
      var tm = o.q === "terremoto" && !par ? Math.sin(s.t * 14) * 3.5 * Math.exp(-Math.pow((s.t - 14) / 9, 2)) : 0;
      function torre(dx, meia) { // contorno da torre fletida: base parada, topo anda dx
        var e = [], d = []; for (var j = 0; j <= 12; j++) { var u = j / 12, xx = cx + tm + dx * Math.pow(u, 1.6), w = meia * (1 - 0.24 * u); e.push([xx - w, CH - H * u]); d.unshift([xx + w, CH - H * u]); } return U.linha(e.concat(d)) + "Z"; }
      m.suave(s, "ct", o.q === "tufao" ? 1 : 0, dt, 0.4); T.img("tpt", "tempestade", 0, 0, 600, 300, { opacity: s.ct }); T.sombra("so", cx, CH + 2, 90, 9);
      T.cam("fa", torre(g0, 46), { fill: "rgba(120,20,20,.16)", stroke: "#c62828", "stroke-width": 1.6, "stroke-dasharray": "6 5" });
      T.forma("to", torre(px, 46), "vidro", null, true);
      for (var j = 1; j < 17; j++) { var u = j / 17, xx = cx + tm + px * Math.pow(u, 1.6), w = 46 * (1 - 0.24 * u); T.lin("an" + j, xx - w, CH - H * u, xx + w, CH - H * u, j % 4 ? "rgba(20,50,62,.55)" : "#e8d9b0", j % 4 ? 1.2 : 2.6); }
      for (j = -2; j <= 2; j++) { var dd = []; for (var q = 0; q <= 8; q++) { u = q / 8; dd.push([cx + tm + px * Math.pow(u, 1.6) + j * 17 * (1 - 0.24 * u), CH - H * u]); } T.cam("mo" + j, U.linha(dd), { stroke: "rgba(20,50,62,.4)", "stroke-width": 1, fill: "none" }); }
      // a câmara aberta no topo, com a esfera
      var topo = cx + tm + px, yT = CH - H, hc = 118, ang = lim(y * 0.62, -24, 24);
      T.ret("cm", topo - 33, yT + 8, 66 - 0, hc, { fill: "#241a12", stroke: "#e2b95a", "stroke-width": 2, rx: 4, opacity: 0.94 });
      var Lp = 18 + s.L * 3.1, R = s.M < 1 ? 0 : 5 + Math.pow(s.M / 660, 1 / 3) * 14, ex = topo + ang, ey = yT + 12 + Lp;
      if (R) { [-14, 14].forEach(function (c, n) { T.lin("cb" + n, topo + c, yT + 9, ex + c * 0.5, ey, "#d9c79a", 1.8); }); T.cir("es", ex, ey + R * 0.6, R, { class: "pv-m pv-latao" }); T.cir("es2", ex, ey + R * 0.6, R, { fill: "url(#pvLuzV)" }); T.cir("es3", ex - R * 0.35, ey + R * 0.2, R * 0.22, { fill: "#fff", opacity: 0.6 }); if (trava.ligado()) T.cam("tv", "M" + n1(topo - 32) + " " + n1(ey + R * 0.6) + "h64", { stroke: "#c62828", "stroke-width": 5 }); }
      if (o.q !== "terremoto") { var f = Math.max(0, forca(o.q, s.t)), LL = o.q === "tufao" ? 26 + f * 60 : 14; for (j = 0; j < 4; j++) T.seta("v" + j, 6, 60 + j * 44, 6 + LL * (1 - j * 0.12), 60 + j * 44, "#3d8fb5", o.q === "tufao" ? 11 : 5, { opacity: 0.85 }); }
      else T.cam("tq", "M40 288l20-7 16 12 18-14 20 13 18-11 20 10 18-9 20 8 22-9 20 6", { stroke: "#c62828", "stroke-width": 2.5, fill: "none", transform: "translate(" + n1(tm) + " 0)" });
      T.fim();
      // ---------- o registro: com e sem esfera ----------
      T2.ini();
      var n0 = 170, a = [], b = [], ym = Math.max(o.z.px * ESC, 1) * 1.12; for (j = 0; j <= n0; j++) { var id = Math.min(o.r.X.length - 1, Math.round(j / n0 * (o.r.X.length - 1))); a.push([j / n0, o.r.X[id] * ESC]); b.push([j / n0, o.z.X[id] * ESC]); }
      var gx = 318, gy = 14, gw = 268, gh = 150; T2.ret("gf", gx, gy, gw, gh, { class: "pv-folha", rx: 3 });
      function P(p) { return [gx + 8 + p[0] * (gw - 16), gy + gh / 2 + 6 - p[1] / ym * (gh / 2 - 16)]; }
      T2.lin("g0", gx + 8, gy + gh / 2 + 6, gx + gw - 8, gy + gh / 2 + 6, "rgba(74,51,32,.5)", 1);
      T2.cam("gb", U.linha(b.map(P)), { stroke: "#c62828", "stroke-width": 1.2, fill: "none", opacity: 0.55 }); T2.cam("ga", U.linha(a.map(P)), { stroke: "#0b6f7a", "stroke-width": 2.3, fill: "none" });
      T2.txt("gt", gx + 8, gy + 14, "balanço do topo no tempo", { class: "pv-t pv-mini" });
      if (!par) T2.lin("gc", gx + 8 + s.t / DUR * (gw - 16), gy + 18, gx + 8 + s.t / DUR * (gw - 16), gy + gh - 5, "#c75b12", 2);
      T2.txt("r1", gx + gw / 2, 194, "balança até " + fmt(o.cm, o.cm < 10 ? 1 : 0) + " cm", { "text-anchor": "middle", class: "pv-t pv-g" });
      T2.txt("r2", gx + gw / 2, 217, "sem esfera seriam " + fmt(o.cm0, o.cm0 < 10 ? 1 : 0) + " cm", { "text-anchor": "middle", class: "pv-t pv-perigo" });
      // os dois ritmos
      T2.ret("rf", gx, 230, gw, 56, { class: "pv-folha", rx: 3 }); function RX(v) { return gx + 14 + (v - 4) / 5.4 * (gw - 28); }
      T2.lin("rl", gx + 14, 264, gx + gw - 14, 264, "#4a3320", 2); T2.txt("rt", gx + 8, 244, "ritmo da torre: 6,8 s", { class: "pv-t pv-mini" }); T2.txt("ru", gx + gw - 8, 281, "ritmo da esfera: " + fmt(o.Tp, 1) + " s", { class: "pv-t pv-mini", "text-anchor": "end" });
      T2.cam("rm", "M" + n1(RX(6.8)) + " 264l-8-13h16z", { fill: "#0b6f7a" }); T2.cir("rp", RX(lim(o.Tp, 4, 9.4)), 264, 7, { fill: Math.abs(o.Tp - 6.8) < 0.3 ? "#3f8a4a" : "#c75b12", stroke: "#fff", "stroke-width": 1.6 });
      T2.fim();
    });
    m.aoMudar(function () {
      atual = conta(); var o = atual, pc = Math.round(o.menos * 100);
      m.placar([["Balanço do topo", fmt(o.cm, 1) + " cm"], ["A esfera tirou", (pc > 0 ? pc : 0) + "% do balanço"], ["A esfera anda", o.M && !trava.ligado() ? fmt(o.esf, 0) + " cm para cada lado" : "nada"]]);
      if (!o.M) m.diz("neutro", "Sem esfera, a torre balança do jeito que o vento mandar.");
      else if (trava.ligado()) m.diz("alerta", "Travada, a esfera é só um peso a mais: vai junto com a torre e não ajuda.");
      else if (pc >= 30) m.diz("ok", "Afinada! A esfera balança muito para a torre balançar pouco.");
      else if (o.q === "terremoto") m.diz("alerta", "O terremoto sacode rápido e curto. A esfera é lenta e quase não tem tempo de ajudar.");
      else m.diz("alerta", Math.abs(o.Tp - 6.8) < 0.5 ? "O ritmo está certo, mas falta peso na esfera." : "Os ritmos não combinam: a esfera puxa na hora errada. Mude o comprimento do cabo.");
      if (o.q === "tufao" && o.M === 660 && !trava.ligado() && Math.abs(o.L - melhor()) <= 0.5) m.estrela(0, "É isso: cabo de 11 a 12 metros, ritmo de quase 7 segundos, igual ao da torre. Afinar vale mais que pesar.");
      if (o.q === "tufao" && o.M === 660 && !trava.ligado() && pc < 12) m.estrela(1, "Mesmo peso, quase nenhum efeito. Fora do ritmo a esfera é só enfeite caro.");
      if (o.q === "terremoto" && o.M >= 300 && !trava.ligado()) m.estrela(2, "Para terremoto os engenheiros usam outros recursos, como apoios de borracha na base e estrutura que se deforma sem cair.");
    });
    function melhor() { var b = 9, v = 9e9; for (var L = 5; L <= 20; L += 0.5) { var p = resolve("tufao", 0.01, L, false).px; if (p < v) { v = p; b = L; } } return b; }
  }

  // =====================================================================
  // 6.2 — O orçamento do construtor: 100 moedas, três gavetas
  // =====================================================================
  function simOrcamento(painel) {
    var m = V.cena(painel, {
      id: "6.2", alt: 300, fundo: ["portico", 0, 300],
      prancha: ["XLIV", "Das cem moedas do construtor: segurança, beleza e cuidado com o que já está de pé"],
      intro: "Você tem <b>100 moedas</b> para a torre da cidade. O que vai para um lado sai do outro. Ponha segurança, beleza e manutenção, " +
        "deixe os anos passarem e chame a tempestade. O tempo gasta a torre; a manutenção segura o desgaste.",
      missao: "dê à beleza o maior número de pontos que a cidade aguenta sem ficar perigosa.",
      estrelas: ["passe 50 anos e ainda aguente a tempestade", "faça isso com pelo menos 30 pontos de beleza"],
      nota: "Os pontos e o limite de 30 são <b>deste modelo</b>. O que é real: segurança não é a sobra do orçamento, estrutura se desgasta com o tempo, e um pouco de manutenção cedo custa muito menos do que consertar tarde. " +
        "Aqui a torre perde 9 pontos de segurança a cada 10 anos sem cuidado, e nada se tiver 15 pontos ou mais de manutenção.",
    });
    var seg = m.slider({ id: "slider-seguranca", rotulo: "Segurança", nome: "Pontos de segurança", min: 0, max: 100, valor: 50, texto: function (v) { return v + " pontos"; } });
    var bel = m.slider({ id: "slider-estetica", rotulo: "Beleza", nome: "Pontos de beleza", min: 0, max: 100, valor: 50, texto: function (v) { return v + " pontos"; } });
    var man = m.slider({ id: "sr62-manut", rotulo: "Manutenção", nome: "Pontos de manutenção", min: 0, max: 40, valor: 0, texto: function (v) { return v + " pontos"; } });
    var anos = 0, temp = 0, caiuNa = false, mexendo = false;
    m.acao({ id: "sr62-anos", rotulo: "Passar 10 anos" }, function () { if (anos >= 100) return; anos += 10; caiuNa = false; m.som("vento"); fala(); });
    m.acao({ id: "sr62-tempestade", rotulo: "Tempestade!" }, function () { temp = m.parado() ? 0 : 3.6; s.rel = 0; m.som("queda"); caiuNa = efetiva() < 45; if (!caiuNa) { if (anos >= 50) { m.estrela(1, "Cinquenta anos de pé: torre boa é torre cuidada."); if (+bel.value >= 30) m.estrela(2, "Bonita, segura e cuidada. Dá para ter as três, desde que ninguém tire da segurança."); } } fala(); });
    m.acao({ id: "sr62-nova", rotulo: "Torre nova" }, function () { anos = 0; caiuNa = false; temp = 0; fala(); });
    // valor-seguranca: o número que a Missão e o Desafio leem
    var marca = document.createElement("span"); marca.id = "valor-seguranca"; marca.hidden = true; painel.appendChild(marca);
    function avisa(e) { mexendo = true; e.dispatchEvent(new Event("input", { bubbles: true })); mexendo = false; }
    function reparte(quem) { // a soma fica sempre em 100: segurança e beleza cedem uma para a outra; a manutenção tira primeiro da beleza
      var S = +seg.value, B = +bel.value, M = +man.value;
      if (quem === "seg") { S = Math.min(S, 100 - M); B = 100 - M - S; } else if (quem === "bel") { B = Math.min(B, 100 - M); S = 100 - M - B; } else { B = Math.max(0, 100 - M - S); S = 100 - M - B; }
      seg.value = S; bel.value = B; [seg, bel].forEach(avisa);
    }
    [[seg, "seg"], [bel, "bel"], [man, "man"]].forEach(function (p) { p[0].addEventListener("input", function () { if (!mexendo) { mexendo = true; reparte(p[1]); mexendo = false; caiuNa = false; fala(); } }); });
    function perda() { return Math.max(0, 9 * (1 - +man.value / 15)) * anos / 10; }
    function efetiva() { return +seg.value - perda(); }
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { cai: 0 }, caiu = false;
    m.laco(function (t, dt, par) {
      if (temp > 0) { temp -= dt; s.rel = (s.rel || 0) + dt; if (temp <= 0) temp = 0; }
      var S = +seg.value, B = +bel.value, M = +man.value, E = efetiva(), ruiu = caiuNa || E < 0; m.suave(s, "S", S, dt); m.suave(s, "B", B, dt); m.suave(s, "d", perda(), dt, 0.3); m.suave(s, "M", M, dt);
      if (ruiu && !caiu && (temp < 2.2 || par)) { caiu = true; s.v = 0; if (!par) m.som("pedra"); } if (!ruiu) { caiu = false; s.cai = 0; }
      if (caiu && s.cai < 1) { if (par) s.cai = 1; else { s.v = (s.v || 0) + dt * 2; s.cai = Math.min(1, s.cai + s.v * dt); pos.jogar({ x: 300, y: 262, n: 3, lx: 190, vy: -40, abre: 3, g: 40, vida: 1.6, r: 9, incha: 16, cor: ["#cbb893", "#a08f70"], op: 0.5 }); } }
      var CH = 268, cx = 300, nv = 5, q = s.cai, W = 62 + s.S * 0.62, h = 40, tr = temp > 0 && !par ? Math.sin(t * 9) * (E < 45 ? 5 : 1.6) : 0;
      T.ini();
      T.ret("ceu", 0, 0, 600, 300, { fill: "#101826", opacity: temp > 0 || (par && caiuNa) ? 0.55 : 0 });
      T.sombra("so", cx, CH + 2, W * 0.8 + 30, 8);
      var g1 = lim(Math.round(s.B / 9), 0, 10);
      for (var i = 0; i < nv; i++) { // cinco andares; segurança engrossa os pilares e põe escoras
        var y0 = CH - i * h * (1 - q * 0.82), y1 = y0 - h * (1 - q * 0.86), w = W * (1 - i * 0.09), dx = tr * (i + 1) * 0.35 + q * (i % 2 ? 34 : -26) * i * 0.5, pil = 3 + s.S * 0.2, G = "rotate(" + n1(q * (i % 2 ? 9 : -12)) + " " + n1(cx + dx) + " " + n1(y0) + ")";
        T.ret("in" + i, cx + dx - w, y1, w * 2, y0 - y1, { fill: U.mistura("#6f5b47", "#ffe3a3", s.B / 110), opacity: 0.93, transform: G });
        // janelas ganham capricho com a beleza
        if (q < 0.4) for (var k = 0; k < 5; k++) { var wx = cx + dx - w + (k + 0.5) * w * 2 / 5; T.cam("jn" + i + k, "M" + n1(wx - 9) + " " + n1(y0 - 7) + "V" + n1(y1 + 16) + "Q" + n1(wx) + " " + n1(y1 + 16 - s.B * 0.13) + " " + n1(wx + 9) + " " + n1(y1 + 16) + "V" + n1(y0 - 7) + "Z", { fill: s.B > 45 ? ["#5fa8c9", "#c96f6f", "#e0b04a", "#6aa86a"][(i + k) % 4] : "#33475a", stroke: s.B > 25 ? "#e2b95a" : "#2a1c10", "stroke-width": s.B > 25 ? 2 : 1 }); }
        T.bloco("pe" + i, cx + dx - w, y1, pil, y0 - y1, "concreto", { transform: G }); T.bloco("pd" + i, cx + dx + w - pil, y1, pil, y0 - y1, "concreto", { transform: G });
        if (s.S > 38) T.cam("ec" + i, "M" + n1(cx + dx - w + pil) + " " + n1(y0) + "L" + n1(cx + dx + w - pil) + " " + n1(y1) + "M" + n1(cx + dx + w - pil) + " " + n1(y0) + "L" + n1(cx + dx - w + pil) + " " + n1(y1), { stroke: "#7d8c94", "stroke-width": n1(lim((s.S - 38) * 0.13, 0.4, 7)), transform: G });
        T.bloco("lj" + i, cx + dx - w - 5, y1 - 5, w * 2 + 10, 7, s.B > 60 ? "latao" : "concretofrio", { transform: G });
        if (s.B > 15 + i * 9 && q < 0.4) T.cam("pl" + i, U.linha([0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (z) { return [cx + dx - w + z * w / 4, y1 + (z % 2 ? 7 : -2)]; })), { stroke: "#4f8a3b", "stroke-width": 5, fill: "none", "stroke-linecap": "round" });
        // o tempo: manchas e trincas
        var dn = lim(s.d / 45, 0, 1); if (dn > 0.02) { T.cam("mn" + i, "M" + n1(cx + dx - w * 0.6) + " " + n1(y1) + "q4 " + n1(20 * dn) + " -3 " + n1(36 * dn) + "M" + n1(cx + dx + w * 0.35) + " " + n1(y1) + "q-5 " + n1(18 * dn) + " 2 " + n1(34 * dn), { stroke: "#2d1a0c", "stroke-width": 9 * dn, opacity: 0.5, fill: "none", "stroke-linecap": "round" }); T.cam("tc" + i, "M" + n1(cx + dx - w * 0.1) + " " + n1(y0) + "l" + n1(8 * dn) + " " + n1(-14 * dn) + " " + n1(-11 * dn) + " " + n1(-12 * dn) + " " + n1(9 * dn) + " " + n1(-12 * dn), { stroke: "#120904", "stroke-width": 1 + 3 * dn, fill: "none" }); }
      }
      var yT = CH - nv * h * (1 - q * 0.82), dT = tr * 1.9; if (s.B > 8 && q < 0.5) { T.forma("cu", "M" + n1(cx + dT - 40) + " " + n1(yT - 4) + "Q" + n1(cx + dT) + " " + n1(yT - 10 - s.B * 0.42) + " " + n1(cx + dT + 40) + " " + n1(yT - 4) + "Z", s.B > 60 ? "latao" : "telha"); }
      for (i = 0; i < g1; i++) { var bx = i % 2 ? cx + 150 + Math.floor(i / 2) * 26 : cx - 150 - Math.floor(i / 2) * 26; T.img("av" + i, "arvore", bx - 15, CH - 38, 30, 39); }
      var ng = ruiu ? 0 : Math.min(6, Math.round(s.B / 16)); for (i = 0; i < ng; i++) T.img("pg" + i, "obr-g" + (i + 1), 60 + i * 86 + (i > 2 ? 90 : 0), CH - 24, 24, 29);
      if (s.M > 2) { var na = Math.min(4, Math.ceil(s.M / 10)); for (i = 0; i < na; i++) { var ax = cx + W * (0.9 - i * 0.07) + 4, ay = CH - 24 - i * h; T.lin("ab" + i, ax - 26, ay + 26, ax + 12, ay + 26, "#c9a24a", 4); T.img("ag" + i, "obr-g" + (i % 3 + 2), ax - 18, ay - 2, 23, 28); T.lin("ac" + i, ax + 12, CH, ax + 12, ay, "#8a5a2b", 3); } }
      if (temp > 0) { pos.jogar({ x: Math.random() * 640, y: -10, n: 5, lx: 500, vx: -160, abre: 0.2, vy: 520, g: 200, vida: 0.7, r: 1.7, cor: "#bcd4e6", op: 0.8 }); if (s.rel % 1.3 < 0.12) T.cam("ra", "M430 0l-26 62 20-6-34 78 16-6-22 56", { stroke: "#fff7c8", "stroke-width": 4, fill: "none" }); }
      T.fim(); pos.passo(dt);
      T2.ini();
      // a pilha de moedas repartida
      var x0 = 14, y = 16, tot = 210, a = s.S / 100 * tot, b = s.B / 100 * tot, c = s.M / 100 * tot; T2.ret("bf", x0 - 2, y - 2, tot + 4, 20, { class: "pv-folha", rx: 4 });
      T2.ret("b1", x0, y, a, 16, { fill: "#0b6f7a" }); T2.ret("b2", x0 + a, y, b, 16, { fill: "#c99a2a" }); T2.ret("b3", x0 + a + b, y, c, 16, { fill: "#5b8a3b" }); T2.lin("bl", x0 + 0.3 * tot, y - 5, x0 + 0.3 * tot, y + 22, "#c62828", 2.6);
      T2.txt("bt", x0, 56, "segurança hoje: " + Math.max(0, Math.round(E)), { class: "pv-t " + (E < 30 ? "pv-perigo" : "") });
      T2.txt("an", 586, 34, anos ? "ano " + anos : "torre nova", { "text-anchor": "end", class: "pv-t pv-g" });
      T2.txt("av", 586, 58, ruiu ? "ruiu" : E < 30 ? "perigosa" : E < 45 ? "não aguenta tempestade" : "segura", { "text-anchor": "end", class: "pv-t " + (E < 45 ? "pv-perigo" : "pv-bom") });
      T2.fim();
    });
    function fala() {
      var S = +seg.value, B = +bel.value, E = efetiva(); marca.textContent = String(S);
      m.placar([["Segurança depois do desgaste", String(Math.max(0, Math.round(E)))], ["Mínimo para não ser perigosa", "30"], ["Mínimo para a tempestade", "45"]]);
      if (caiuNa) m.diz("perigo", "A tempestade levou a torre. Beleza não segura vento.");
      else if (E < 0) m.diz("perigo", "Sem cuidado, a torre ruiu sozinha com o tempo.");
      else if (E < 30) m.diz("perigo", S < 30 ? "PERIGO: segurança insuficiente. A cidade não aceita menos de 30 pontos, por mais bonita que a torre fique." : "PERIGO: o desgaste comeu a segurança. Faltou manutenção.");
      else if (E < 45) m.diz("alerta", "De pé no dia a dia, mas uma tempestade derruba.");
      else m.diz("ok", "Segura. " + (B < 15 ? "E sem graça: dá para enfeitar um pouco." : anos ? "E os anos passaram bem." : "Agora veja se ela aguenta o tempo passar."));
      if (S === 30 && B === 70) m.estrela(0, "Setenta para a beleza, trinta para a segurança: esse é o limite. Abaixo dele, bonito não importa.");
      m.acordar();
    }
    m.aoMudar(function () { if (!mexendo) fala(); });
  }

  // =====================================================================
  // 6.3 — A folga de cada peça (viga, pilar e sapata) e o custo do exagero
  // =====================================================================
  function simDimensionar(painel) {
    var m = V.cena(painel, {
      id: "6.3", alt: 300, fundo: ["obra-celeiro", 0, 300],
      prancha: ["XLV", "Da ponte inteira projetada por você: viga, pilares e sapatas, cada um com sua folga"],
      intro: "Projete a passarela do celeiro: escolha a altura da <b>viga</b>, a grossura dos <b>pilares</b> e o tamanho das <b>sapatas</b>. " +
        "A peça mais fraca manda em tudo, e exagero vira moeda jogada fora. Depois ponha a feira inteira em cima.",
      missao: "deixe as três peças com folga entre 1,5 e 3 e um vão de pelo menos 6 metros. Isso vale o Diploma.",
      estrelas: ["ganhe o Diploma com vão de 10 metros", "ganhe o Diploma com vão de 6 metros gastando menos de 320 moedas"],
      nota: "As contas são as de verdade, simplificadas: momento q·L²/8 na viga, carga ÷ área no pilar (sem a flambagem) e carga ÷ área no chão. Valem para <b>este modelo</b>: passarela de 1 m de largura, carga de 20 kN por metro mais o peso da viga, " +
        "concreto armado que chega a 12 MPa de flexão e 20 de compressão, chão que rompe com 400 kPa. As normas de verdade usam coeficientes separados para carga e material. No desenho, os pilares estão com o dobro da grossura, para a mudança aparecer.",
    });
    var vao = m.slider({ id: "sr63-vao", rotulo: "Vão", nome: "Vão da passarela, em metros", min: 3, max: 12, passo: 0.5, valor: 5, texto: function (v) { return fmt(v, 1) + " m"; } });
    var alt = m.slider({ id: "sr63-viga", rotulo: "Altura da viga", nome: "Altura da viga, em centímetros", min: 15, max: 100, passo: 5, valor: 45, texto: function (v) { return v + " cm"; } });
    var pil = m.slider({ id: "sr63-pilar", rotulo: "Lado do pilar", nome: "Lado do pilar, em centímetros", min: 5, max: 40, valor: 10, texto: function (v) { return v + " cm"; } });
    var sap = m.slider({ id: "sr63-sapata", rotulo: "Lado da sapata", nome: "Lado da sapata, em centímetros", min: 20, max: 160, passo: 5, valor: 40, texto: function (v) { return v + " cm"; } });
    var feira = 0; m.acao({ id: "sr63-feira", rotulo: "Encher de feirantes" }, function () { feira = feira ? 0 : 1; s.g = 0; m.som("carroca"); fala(); });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { cai: 0 }, caiu = false;
    function conta() {
      var L = +vao.value, h = +alt.value / 100, a = +pil.value / 100, b = +sap.value / 100, q = 20 + 25 * 0.3 * h, M = q * L * L / 8, N = q * L / 2, sM = M / (0.3 * h * h / 6) / 1000, sP = (N + 25 * a * a * 2) / (a * a) / 1000, sS = (N + 25 * a * a * 2) / (b * b);
      var f = [12 / sM, 20 / sP, 400 / sS], custo = L * 0.3 * h * 220 + 2 * a * a * 2 * 260 + 2 * b * b * 0.35 * 180 + 40; return { L: L, h: h, a: a, b: b, q: q, M: M, N: N, sM: sM, sP: sP, sS: sS, f: f, pior: Math.min.apply(null, f), qual: f.indexOf(Math.min.apply(null, f)), custo: custo, bom: f.every(function (x) { return x >= 1.5 - 1e-9 && x <= 3 + 1e-9; }) };
    }
    function cor(f) { return f < 1 ? "#c62828" : f < 1.5 ? "#d98a1e" : f <= 3 ? "#3f8a4a" : "#0b6fa5"; }
    m.laco(function (t, dt, par) {
      var o = conta(), ruim = o.pior < 1 && feira; m.suave(s, "L", o.L, dt); m.suave(s, "h", o.h, dt); m.suave(s, "a", o.a, dt); m.suave(s, "b", o.b, dt); m.suave(s, "g", feira, dt, 0.5);
      if (ruim && !caiu && (par || s.g > 0.7)) { caiu = true; s.v = 0; if (!par) m.som(o.qual === 0 ? "estalo" : "pedra"); } if (!ruim) { caiu = false; s.cai = 0; }
      if (caiu && s.cai < 1) { if (par) s.cai = 1; else { s.v += dt * 2.2; s.cai = Math.min(1, s.cai + s.v * dt); if (s.cai >= 1) pos.jogar({ x: 300, y: 184, n: 30, lx: 260, vy: -60, abre: 3, g: 80, vida: 1.5, r: 8, incha: 14, cor: ["#cbb893", "#8f7d5c"], op: 0.6 }); } }
      var K = 34, cx = 300, CH = 187, HP = 2 * K, x0 = cx - s.L * K / 2, x1 = cx + s.L * K / 2, q = s.cai, pV = o.qual === 0 ? q : 0, pP = o.qual === 1 ? q : 0, pS = o.qual === 2 ? q : 0, a = Math.max(5, s.a * K * 2), b = s.b * K, hv = s.h * K, yV = CH - HP + pP * 58 + pS * 34, gir = pS * 5;
      T.ini();
      // sapatas no chão cortado
      [[x0, "e"], [x1, "d"]].forEach(function (p, i) { var af = pS * 34 + lim(1.2 / o.f[2], 0, 1.3) * 3 * s.g; var Rb = 8 + b * 0.75; T.eli("bu" + p[1], p[0], CH + 30 + af + Rb * 0.7, Rb, Rb * 0.95, { fill: cor(o.f[2]), opacity: lim(o.sS / 520, 0.12, 0.6) }); T.eli("bv" + p[1], p[0], CH + 30 + af + Rb * 0.45, Rb * 0.6, Rb * 0.55, { fill: cor(o.f[2]), opacity: lim(o.sS / 520, 0.12, 0.6) }); T.bloco("sp" + p[1], p[0] - b / 2, CH + 14 + af, b, 13, "concretofrio"); T.bloco("pc" + p[1], p[0] - a / 2, CH + af, a, 16, "concreto");
        for (var j = 0; j < 5; j++) { var xx = p[0] - b / 2 + b * (j + 0.5) / 5, L = lim(o.sS / 14, 5, 34); T.seta("sr" + p[1] + j, xx, CH + 30 + af + L, xx, CH + 29 + af, "#fff3d0", Math.min(6, b / 7)); }
        var ph = HP - hv * 0 - pP * 58; T.forma("pl" + p[1], "M" + n1(p[0] - a / 2) + " " + n1(yV) + "Q" + n1(p[0] - a / 2 - pP * 16) + " " + n1(yV + ph / 2) + " " + n1(p[0] - a / 2) + " " + n1(CH + af) + "H" + n1(p[0] + a / 2) + "Q" + n1(p[0] + a / 2 + pP * 16) + " " + n1(yV + ph / 2) + " " + n1(p[0] + a / 2) + " " + n1(yV) + "Z", "concreto", null, true);
        if (o.f[1] < 1.5) T.cam("pt" + p[1], "M" + n1(p[0] - 2) + " " + n1(yV + ph * 0.3) + "l4 10-6 9 5 12", { stroke: "#120904", "stroke-width": o.f[1] < 1 ? 2.6 : 1.4, fill: "none" }); void i; });
      // viga
      var fl = lim(3.6 / o.f[0], 0.3, 7) * (0.4 + 0.6 * s.g), xa = x0 - 16, xb = x1 + 16, G = "rotate(" + n1(gir) + " " + n1(x0) + " " + n1(yV) + ")";
      if (!pV) { T.forma("vg", U.faixa(xa, xb, function (u) { return yV - hv / 2 + fl * 4 * u * (1 - u); }, hv), "concreto", { transform: G }); }
      else { var an = pV * 24; T.bloco("v1", xa, yV - hv, cx - xa - 2, hv, "concreto", { transform: "rotate(" + n1(an) + " " + n1(x0) + " " + n1(yV) + ")" }); T.bloco("v2", cx + 2, yV - hv, xb - cx - 2, hv, "concreto", { transform: "rotate(" + n1(-an) + " " + n1(x1) + " " + n1(yV) + ")" }); }
      if (o.f[0] < 1.6 && !pV) { var tr = "", nT = o.f[0] < 1 ? 7 : 4; for (var i = 0; i < nT; i++) tr += "M" + n1(cx + (i - (nT - 1) / 2) * 15) + " " + n1(yV + fl) + "v" + n1(-hv * lim(0.8 / o.f[0], 0.2, 0.85)); T.cam("vt", tr, { stroke: "#120904", "stroke-width": 1.7, fill: "none" }); }
      // o peso: feirantes
      var ng = Math.floor(s.L * 1.5); if (s.g > 0.02) for (i = 0; i < ng; i++) { var u = (i + 0.5) / ng, gx = x0 + (x1 - x0) * u, ent = lim(s.g * 1.6 - u * 0.6, 0, 1); if (ent > 0) T.img("fg" + i, i % 5 === 2 ? "obr-barraca1" : "obr-g" + (i % 6 + 1), gx - (i % 5 === 2 ? 18 : 13), yV - hv - (i % 5 === 2 ? 35 : 31) + fl * 4 * u * (1 - u) + pV * (0.5 - Math.abs(u - 0.5)) * 150 - (1 - ent) * 60, i % 5 === 2 ? 36 : 26, i % 5 === 2 ? 36 : 32, { opacity: ent }); }
      for (i = 0; i < 9; i++) { u = i / 8; if (s.g < 0.4) T.seta("cg" + i, x0 + (x1 - x0) * u, yV - hv - 24, x0 + (x1 - x0) * u, yV - hv - 2, V.FORCA, 4); }
      T.fim(); pos.passo(dt);
      T2.ini();
      ["Viga", "Pilares", "Sapatas"].forEach(function (nm, j) { var y = 18 + j * 19, k = o.f[j]; T2.txt("n" + j, 12, y + 4, nm); T2.ret("f" + j, 78, y - 7, 120, 12, { class: "pv-folha", rx: 4 }); T2.ret("fz" + j, 78 + 120 * 1.5 / 5, y - 6, 120 * 1.5 / 5, 10, { fill: "rgba(63,138,74,.28)" }); T2.cir("fp" + j, 78 + 120 * lim(k, 0, 5) / 5, y - 1, 6, { fill: cor(k), stroke: "#fff", "stroke-width": 1.4 }); T2.txt("fv" + j, 206, y + 4, fmt(Math.min(k, 99), 1), { class: "pv-t" + (k < 1 ? " pv-perigo" : "") }); });
      T2.txt("cu", 586, 26, Math.round(o.custo) + " moedas", { "text-anchor": "end", class: "pv-t pv-g" }); T2.cota("vc", x0, 286, x1, 286); T2.txt("vx", cx, 281, fmt(o.L, 1) + " m", { "text-anchor": "middle" });
      if (o.bom && o.L >= 6) { T2.ret("dp", 478, 40, 108, 34, { class: "pv-folha", rx: 4 }); T2.txt("dt", 532, 62, "Diploma", { "text-anchor": "middle", class: "pv-t pv-g pv-bom" }); T2.cir("ds", 482, 72, 9, { fill: "#b3261e", stroke: "#7d1712", "stroke-width": 2 }); }
      T2.fim();
    });
    function fala() {
      var o = conta(), NM = ["a viga", "os pilares", "as sapatas"], alto = o.f.findIndex(function (x) { return x > 3; });
      m.placar([["Viga: momento " + Math.round(o.M) + " kN·m", fmt(o.sM, 1) + " de 12 MPa"], ["Pilares: " + Math.round(o.N) + " kN em cada", fmt(o.sP, 1) + " de 20 MPa"], ["Chão embaixo da sapata", Math.round(o.sS) + " de 400 kPa"]]);
      if (o.pior < 1) m.diz("perigo", "Folga menor que 1 em " + NM[o.qual] + ": " + (feira ? "não aguentou." : "não aguenta a feira cheia."));
      else if (o.pior < 1.5) m.diz("alerta", "Fica de pé, mas com pouca folga em " + NM[o.qual] + ". Um peso a mais e acabou.");
      else if (alto >= 0) m.diz("alerta", "Segura, só que exagerada em " + NM[alto] + ": folga " + fmt(o.f[alto], 1) + ". É moeda que faltaria em outra obra.");
      else m.diz("ok", "As três peças com folga certa: seguras sem desperdício.");
      if (o.bom && o.L >= 6) m.estrela(0, "Diploma! Dimensionar é isso: nem perigoso, nem exagerado, e a peça mais fraca é que manda.");
      if (o.bom && o.L >= 10) m.estrela(1, "Dobrar o vão quadruplica o momento: por isso a viga cresceu tanto.");
      if (o.bom && o.L === 6 && o.custo < 320) m.estrela(2, "Projeto enxuto e seguro.");
      m.acordar();
    }
    m.aoMudar(fala);
  }

  // =====================================================================
  // 6.6 — A curva que segura a ponte (e a mesma curva de cabeça para baixo)
  // =====================================================================
  function simCurva(painel) {
    var m = V.cena(painel, {
      id: "6.6", alt: 300, fundo: ["rio", 0, 300],
      prancha: ["XLVIII", "Do cabo que pende, da força que ele faz e do arco que é ele mesmo virado"],
      intro: "Um cabo pendurado escolhe sozinho a curva certa para o peso que carrega. Quanto <b>menos</b> ele desce, <b>mais</b> força precisa fazer. " +
        "Mude a descida, o vão e a carga, leve um trem de um lado ao outro e depois vire tudo de cabeça para baixo: o cabo vira arco.",
      missao: "com vão de 480 metros, compare 20 e 40 metros de descida. O que acontece com a força?",
      estrelas: ["segure a carga pesada sem arrebentar o cabo, com menos de 50 m de descida", "vire a curva e descubra o que muda de puxado para esmagado"],
      nota: "Força na horizontal = carga × vão² ÷ (8 × descida) é de verdade para carga espalhada por igual. São <b>deste modelo</b>: tabuleiro de 100 kN por metro, trem de 5.000 kN e cabos que aguentam 160.000 kN ao todo. " +
        "O trem deforma a curva de forma aproximada; as medidas lembram as grandes pontes pênseis do século XIX.",
    });
    var fle = m.slider({ id: "sr66-flecha", rotulo: "Descida do cabo", nome: "Descida do cabo no meio do vão, em metros", min: 10, max: 60, passo: 5, valor: 40, texto: function (v) { return v + " m"; } });
    var vao = m.slider({ id: "sr66-vao", rotulo: "Vão", nome: "Vão entre as torres, em metros", min: 200, max: 600, passo: 20, valor: 480, texto: function (v) { return v + " m"; } });
    var car = m.slider({ id: "sr66-carga", rotulo: "Peso do tabuleiro", nome: "Peso do tabuleiro, em quilonewtons por metro", min: 40, max: 240, passo: 20, valor: 100, texto: function (v) { return v + " kN/m"; } });
    var trem = m.slider({ id: "sr66-trem", rotulo: "Posição do trem", nome: "Posição do trem no vão, em porcentagem", min: 0, max: 100, passo: 5, valor: 0, texto: function (v) { return +v === 0 ? "fora da ponte" : v + "% do vão"; } });
    var vira = m.chave({ id: "sr66-virar", rotulo: "Virar de cabeça para baixo" });
    var viu20 = false, viu40 = false, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { q: 0 }, arreb = false, LIMITE = 160000;
    function conta() {
      var L = +vao.value, f = +fle.value, w = +car.value, p = +trem.value / 100, Q = p > 0 ? 5000 : 0, Mc = w * L * L / 8 + (p > 0 ? Q * L * Math.min(p, 1 - p) / 2 : 0), H = Mc / f, Vv = w * L / 2 + Q * Math.max(p, 1 - p) * (p > 0 ? 1 : 0), Tm = Math.hypot(H, Vv);
      return { L: L, f: f, w: w, p: p, Q: Q, H: H, Vv: Vv, T: Tm, arco: vira.ligado(), ruim: Tm > LIMITE, y: function (u) { var M = w * L * L * u * (1 - u) / 2 + (Q ? Q * L * (u < p ? u * (1 - p) : p * (1 - u)) : 0); return M / H; } };
    }
    m.laco(function (t, dt, par) {
      var o = conta(); m.suave(s, "f", o.f, dt); m.suave(s, "L", o.L, dt); m.suave(s, "w", o.w, dt); m.suave(s, "p", o.p, dt, 0.25); m.suave(s, "v", o.arco ? 1 : 0, dt, 0.25); m.suave(s, "H", o.H, dt);
      if (o.ruim && !arreb) { arreb = true; s.vq = 0; if (!par) m.som(o.arco ? "pedra" : "estalo"); } if (!o.ruim) { arreb = false; s.q = 0; } if (arreb) { if (par) s.q = 1; else if (s.q < 1) { s.vq += dt * 1.8; s.q = Math.min(1, s.q + s.vq * dt); if (s.q >= 1) pos.jogar({ x: 300, y: 226, n: 40, lx: 260, vy: -150, abre: 4, g: 330, vida: 1.1, r: 4, cor: ["#d9f0f5", "#8fc3cf"], op: 0.8, chao: 240 }); } }
      var K = 0.86, KY = 2.0, cx = 300, x0 = cx - s.L * K / 2, x1 = cx + s.L * K / 2, yD = 196, topo = yD - 60 * KY - 14, q = s.q, k = 1 - 2 * s.v, N = 24, i, pts = [];
      T.ini();
      // torres (viram encontros quando a curva é um arco)
      var hT = (yD + 46 - topo) * (1 - s.v * 0.72);
      [x0, x1].forEach(function (x, n) { T.bloco("to" + n, x - 9 - s.v * 8, yD + 46 - hT, 18 + s.v * 16, hT, "muro"); T.bloco("tc" + n, x - 12 - s.v * 8, yD + 40 - hT, 24 + s.v * 16, 7, "pedra"); T.bloco("tb" + n, x - 15 - s.v * 6, yD + 36, 30 + s.v * 12, 12, "muro"); });
      function yc(u) { var d = o.y(u) * (s.f / o.f) * KY, yS = topo + 6; return (1 - s.v) * (yS + d) + s.v * (yD + 30 - d) + 0 * k; }
      for (i = 0; i <= N; i++) { var u = i / N; pts.push([x0 + (x1 - x0) * u, yc(u) + (q ? q * 90 * Math.sin(Math.PI * u) * (s.v > 0.5 ? 1 : 0.4) : 0)]); }
      var tens = lim(o.T / LIMITE, 0, 1), corC = s.v > 0.5 ? U.mistura("#5b8fb0", "#0b3f66", tens) : U.mistura("#d08a5a", "#c62828", tens), esp = 3 + tens * 7;
      // pendurais ou montantes
      for (i = 1; i < N; i++) { var yT = yD + q * 70 * Math.sin(Math.PI * i / N); if (!(q && s.v < 0.5 && i % 2)) T.lin("pe" + i, pts[i][0], pts[i][1], pts[i][0], yT, s.v > 0.5 ? "#8b8270" : "#e8dcc0", s.v > 0.5 ? 4 : 1.5); }
      // cabos de trás (ancoragem) somem quando vira arco
      if (s.v < 0.6) { T.lin("a1", x0, topo + 5, x0 - 90, yD + 14, corC, esp * 0.9, { opacity: 1 - s.v }); T.lin("a2", x1, topo + 5, x1 + 90, yD + 14, corC, esp * 0.9, { opacity: 1 - s.v }); T.bloco("n1", x0 - 104, yD + 8, 26, 18, "concretofrio"); T.bloco("n2", x1 + 78, yD + 8, 26, 18, "concretofrio"); }
      if (q && s.v < 0.5) { var mm = N / 2; T.cam("c1", U.linha(pts.slice(0, mm)) + "q6 30-6 60", { stroke: corC, "stroke-width": esp, fill: "none" }); T.cam("c2", "M" + n1(pts[mm + 1][0]) + " " + n1(pts[mm + 1][1] + 40) + "L" + U.linha(pts.slice(mm + 1)).slice(1), { stroke: corC, "stroke-width": esp, fill: "none" }); }
      else { T.cam("cs", U.linha(pts), { stroke: "#1b0f08", "stroke-width": esp + 2.4 + s.v * 7, fill: "none", "stroke-linejoin": "round" }); T.cam("cb", U.linha(pts), { stroke: corC, "stroke-width": esp + s.v * 7, fill: "none", "stroke-linejoin": "round" }); }
      // tabuleiro: mais pesado, mais grosso
      var hD = 4 + s.w * 0.055; T.forma("tb", U.faixa(x0 - 92, x1 + 92, function (u) { var xx = x0 - 92 + (x1 - x0 + 184) * u, v = lim((xx - x0) / (x1 - x0), 0, 1); return yD + hD / 2 + q * 70 * Math.sin(Math.PI * v); }, hD, 30), "ferro");
      // trem
      if (o.p > 0) { var tx = x0 + (x1 - x0) * s.p, ty = yD + q * 70 * Math.sin(Math.PI * s.p); for (i = -1; i <= 1; i++) { T.bloco("tv" + i, tx + i * 26 - 12, ty - 15, 24, 12, i === 1 ? "cobre" : "tijolo", { rx: 2 }); T.cir("tr" + i, tx + i * 26 - 7, ty - 2, 2.6, { fill: "#1b0f08" }); T.cir("ts" + i, tx + i * 26 + 7, ty - 2, 2.6, { fill: "#1b0f08" }); } T.bloco("tf", tx + 32, ty - 23, 4, 9, "ferro"); T.seta("tg", tx, ty - 52, tx, ty - 20, V.FORCA, 8); if (!par && Math.random() < 0.12) pos.jogar({ x: tx + 34, y: ty - 24, n: 1, vy: -22, vx: -14, g: -8, vida: 1.6, r: 4, incha: 8, cor: "#e8e2d8", op: 0.55 }); }
      // força horizontal nas pontas
      var F = 14 + 60 * lim(s.H / LIMITE, 0, 1.2), g = 5 + 9 * lim(s.H / LIMITE, 0, 1), yF = s.v > 0.5 ? yD + 30 : topo + 6; if (s.v < 0.5) { T.seta("h1", x0 - 14, yF - 12, x0 - 14 - F, yF - 12, V.TRACAO, g); T.seta("h2", x1 + 14, yF - 12, x1 + 14 + F, yF - 12, V.TRACAO, g); } else { T.seta("h1", x0 - 20 - F, yF, x0 - 20, yF, V.COMPRESSAO, g); T.seta("h2", x1 + 20 + F, yF, x1 + 20, yF, V.COMPRESSAO, g); }
      T.fim(); pos.passo(dt);
      T2.ini();
      T2.cota("cf", cx, s.v > 0.5 ? yD + 30 : topo + 6, cx, pts[N / 2][1]); T2.txt("cv", cx + 8, (pts[N / 2][1] + (s.v > 0.5 ? yD + 30 : topo + 6)) / 2 + 5, Math.round(s.f) + " m");
      T2.txt("t1", 300, 26, (o.arco ? "o arco é esmagado com " : "o cabo é puxado com ") + Math.round(o.T / 1000) + " mil kN", { "text-anchor": "middle", class: "pv-t pv-g" });
      T2.ret("bf", 170, 270, 260, 13, { class: "pv-folha", rx: 4 }); T2.ret("bc", 171, 271, 258 * lim(o.T / LIMITE, 0, 1), 11, { fill: o.ruim ? "#c62828" : tens > 0.75 ? "#d98a1e" : "#3f8a4a", rx: 3 }); T2.txt("bt", 300, 264, o.ruim ? "passou do que aguenta" : Math.round(o.T / LIMITE * 100) + "% do que aguenta", { "text-anchor": "middle", class: "pv-t " + (o.ruim ? "pv-perigo" : "") });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta();
      m.placar([["Força na horizontal", Math.round(o.H).toLocaleString("pt-BR") + " kN"], [o.arco ? "Maior esmagamento" : "Maior puxão no cabo", Math.round(o.T).toLocaleString("pt-BR") + " kN"], ["Peso total", Math.round(o.w * o.L + o.Q).toLocaleString("pt-BR") + " kN"]]);
      if (o.ruim) m.diz("perigo", o.arco ? "O arco é raso demais: a força passou do limite e ele desabou." : "Cabo esticado demais: a força passou do limite e ele arrebentou. Deixe descer mais.");
      else if (o.arco) m.diz("ok", "Mesma curva, mesma força, só que agora tudo é esmagado. É por isso que dá para fazer arco de pedra.");
      else m.diz("ok", o.p > 0 ? "O cabo mudou de forma para acompanhar o trem: ele sempre procura a curva da carga." : "Metade da descida, o dobro da força na horizontal. O cabo folgado trabalha menos.");
      if (o.L === 480 && !o.arco && o.p === 0 && o.w === 100) { if (o.f === 20) viu20 = true; if (o.f === 40) viu40 = true; if (viu20 && viu40) m.estrela(0, "Com 20 m são 144 mil kN na horizontal; com 40 m, 72 mil. O dobro da descida, metade da força."); }
      if (o.w >= 200 && !o.ruim && o.f < 50 && o.L >= 300) m.estrela(1, "Vão, carga e descida jogam juntos: mexeu em um, os outros precisam responder.");
      if (o.arco) m.estrela(2, "O cabo só sabe ser puxado. Virado, vira arco e só é esmagado. Um cientista do século XVII já dizia: como pende o cabo, assim fica de pé o arco.");
    });
  }

  V.registrar({ "6.1": simEsfera, "6.2": simOrcamento, "6.3": simDimensionar, "6.6": simCurva });
})();
