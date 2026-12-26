/**
 * vivos/reino-0.js — Portal, os quatro primeiros
 * 0.3 A torre e o vento · 0.7 O empate de forças · 0.8 O arco de pedra · 0.9 O raio X da viga.
 * (A ponte da Ilha, E.7, está em vivos/ilha.js.)
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 0.3 — A torre açoitada pelo vento
  // =====================================================================
  function simVento(painel) {
    var m = V.cena(painel, {
      id: "0.3", alt: 300, fundo: ["ventania", 0, 300],
      prancha: ["I", "Da torre açoitada pelo vento"],
      intro: "O vento faz duas coisas com uma torre: <b>empurra</b> para um lado (o desvio) e <b>balança</b> (o vai e vem). O amortecedor lá no alto só acalma uma delas. " +
        "Mude o vento, a altura, a base e o formato, e mande uma rajada para ver a torre dançar.",
      missao: "com vento de 100 km/h ou mais, deixe o balanço em no máximo ±4 cm.",
      estrelas: ["com 120 km/h e 10 andares ou mais, deixe o desvio abaixo de 15 cm", "derrube a torre com o vento e depois salve-a sem mexer no vento nem na altura"],
      nota: "O empurrão do vento cresce com o quadrado da velocidade: isso é de verdade. Que o desvio cresce com a altura elevada à quarta e cai com o cubo da base também é das contas de estrutura. São <b>deste modelo</b> o ponto de partida (torre de 10 andares, 3,5 cm a 30 km/h), o quanto o amortecedor acalma e a quebra com 1,2 m de desvio. O desenho exagera a curva.",
    });
    var ve = m.slider({ id: "slider-vento", rotulo: "Velocidade do vento", nome: "Velocidade do vento, em km/h", min: 0, max: 150, passo: 5, valor: 30, texto: function (v) { return v + " km/h"; } });
    var al = m.slider({ id: "sr03-altura", rotulo: "Altura da torre", nome: "Altura da torre, em andares", min: 5, max: 14, valor: 10, texto: function (v) { return v + " andares"; } });
    var ba = m.slider({ id: "sr03-base", rotulo: "Largura da torre", nome: "Largura da torre, em metros", min: 8, max: 14, valor: 10, texto: function (v) { return v + " m"; } });
    var am = m.chave({ id: "botao-reforco", rotulo: "Amortecedores Rúnicos" });
    var fo = m.escolha({ id: "sr03-forma", nome: "Formato", valor: "quad", opcoes: [["quad", "Quadrada"], ["quina", "Quinas cortadas"], ["red", "Redonda"]] });
    var raj = 0, T0 = m.tela(), pos = m.particulas(), T = m.tela(), T2 = m.tela(), s = { q: 0 }, caiu = false, fase = 0, hist = [], queda = null;
    m.acao({ id: "sr03-rajada", rotulo: "Mandar uma rajada!" }, function () { raj = 1; m.som("vento"); m.acordar(); });
    function conta() { var v = +ve.value, h = +al.value, b = +ba.value, f = fo.valor(), c = f === "red" ? 0.6 : f === "quina" ? 0.8 : 1, d = 0.00387 * v * v * c * Math.pow(h / 10, 4) * Math.pow(10 / b, 3); return { v: v, h: h, b: b, f: f, d: d, bal: d * (am.ligado() ? 0.08 : 0.4), am: am.ligado(), cai: d > 120 }; }
    function PX(d) { return d <= 0 ? 0 : Math.min(150, 5 * Math.pow(d, 0.7)); } function g(u) { return u * u * (6 - 4 * u + u * u) / 3; }
    m.laco(function (t, dt, par) {
      var o = conta(), CX = 285, CH = 252; m.suave(s, "h", o.h, dt); m.suave(s, "b", o.b, dt); m.suave(s, "d", PX(o.d), dt, 0.3); m.suave(s, "v", o.v, dt); m.suave(s, "am", o.am ? 1 : 0, dt);
      if (o.cai && !caiu) { caiu = true; s.vq = 0; if (!par) m.som("estalo"); } if (!o.cai) { caiu = false; s.q = 0; }
      if (caiu && s.q < 1) { if (par) s.q = 1; else { s.vq += dt * 1.9; s.q = Math.min(1, s.q + s.vq * dt); if (s.q >= 1) { m.som("queda"); pos.jogar({ x: 420, y: CH, n: 40, lx: 200, vy: -110, abre: 3, g: 150, vida: 1.3, r: 6, incha: 7, cor: ["#cbb893", "#a99773"], op: 0.6, chao: CH }); } } }
      raj = Math.max(0, raj - dt / (o.am ? 0.7 : 3.4)); fase += dt * (9.5 - s.h * 0.42); var A = PX(o.bal) * (1 + raj * 2.2) + raj * 5, osc = par ? 0 : A * 0.5 * Math.sin(fase), top = s.d + osc, W = s.b * 6.2, H = s.h * 14.2, ty = CH - H, q = s.q, gira = q ? "rotate(" + n1(q * 84) + " " + n1(CX + W / 2) + " " + CH + ")" : null;
      // céu, árvores e gente sentindo o vento
      T0.ini(); T0.ret("ceu", 0, 0, 600, 300, { fill: "#26323f", opacity: lim((s.v - 60) / 90, 0, 1) * 0.5 });
      for (var i = 0; i < 12; i++) { var yy = 20 + i * 20, vv = 60 + s.v * 5 * (0.7 + (i * 7 % 5) / 8), L = s.v * 0.75 * (0.6 + (i * 3 % 4) / 5), xx = par ? (i * 157) % 620 : ((t * vv + i * 171) % 820) - 140; T0.cam("w" + i, "M" + n1(xx) + " " + yy + "q" + n1(L * 0.3) + " -6 " + n1(L * 0.6) + " 0t" + n1(L * 0.5) + " -2", { fill: "none", stroke: "#fff", "stroke-width": 1.6, opacity: lim(s.v / 160, 0, 0.75), "stroke-linecap": "round" }); }
      [[70, 118], [128, 84], [522, 122]].forEach(function (a, j) { var k = lim(s.v * 0.2 + (par ? 0 : Math.sin(t * 5 + j) * s.v * 0.045), 0, 38), h = a[1], w = h * 0.76; T0.sombra("as" + j, a[0], CH + 8, w * 0.42, 6); T0.img("ar" + j, "arvore", a[0] - w / 2, CH + 8 - h, w, h, { transform: "translate(" + n1((CH + 8) * Math.tan(k / 57.3)) + " 0) skewX(" + n1(-k) + ")" }); });
      var gx = 430; T0.sombra("gs", gx, CH + 13, 12, 3); T0.img("ge", "obr-g2", gx - 17, CH - 27, 34, 41, { transform: "rotate(" + n1(-s.v * 0.16) + " " + gx + " " + (CH + 14) + ")" });
      T0.fim(); if (!par && Math.random() < s.v / 150) pos.jogar({ x: -5, y: 70 + Math.random() * 170, vx: 90 + s.v * 3.4, vy: -10, abre: 0.6, g: 26, vida: 2.4, r: 2.6, cor: ["#6f8b3a", "#b98a2e", "#8a5a2a"], op: 0.9 }); pos.passo(dt);
      // a torre que verga
      function P(u, lado) { var x = CX + lado * W / 2 * (1 - 0.1 * u) + top * g(u), sl = top * (12 * u - 12 * u * u + 4 * u * u * u) / 3 / H; return [x, CH - u * H + lado * W / 2 * sl]; }
      function contorno(a, z, k) { var e = [], d = [], n = 14; for (var i = 0; i <= n; i++) { var u = a + (z - a) * i / n, p1 = P(u, -(k || 1)), p2 = P(u, k || 1); e.push(n1(p1[0]) + " " + n1(p1[1])); d.unshift(n1(p2[0]) + " " + n1(p2[1])); } return "M" + e.join("L") + "L" + d.join("L") + "Z"; }
      T.ini(); T.sombra("ts", CX + 14, CH + 5, W * 0.72, 9); if (o.d > 0.05 && !q) { T.lin("pr", CX, CH, CX, ty - 26, "#2d1a0c", 1.6, { "stroke-dasharray": "5 4", opacity: 0.75 }); }
      T.bloco("sap", CX - W / 2 - 12, CH - 6, W + 24, 13, "pedra", { rx: 2 });
      T.forma("co", contorno(0, 1), "pedra", { transform: gira }, true);
      if (o.f === "red") T.cam("lz", contorno(0, 1), { fill: "url(#pvLuzH)", transform: gira, opacity: 1 }); if (o.f === "quina") { T.cam("q1", contorno(0, 1, 0.72), { fill: "#fff6dc", opacity: 0.2, transform: gira }); }
      for (i = 1; i < 14; i++) { if (i >= Math.round(s.h)) continue; var u = i / s.h, a = P(u, -1), b = P(u, 1), cv = o.f === "red" ? 4 : 0; T.cam("an" + i, "M" + n1(a[0]) + " " + n1(a[1]) + "Q" + n1((a[0] + b[0]) / 2) + " " + n1((a[1] + b[1]) / 2 + cv * 2) + " " + n1(b[0]) + " " + n1(b[1]), { fill: "none", stroke: "#4c3e2c", "stroke-width": 1.5, opacity: 0.55, transform: gira }); }
      for (i = 0; i < Math.round(s.h); i++) { u = (i + 0.5) / s.h; [-0.46, 0.46].forEach(function (l, j) { if (i === 0) { if (j) return; l = 0; } var c = P(u, l), rr = Math.atan2(P(u, 1)[1] - P(u, -1)[1], P(u, 1)[0] - P(u, -1)[0]) * 57.3, w = i ? 7 : 13, h = i ? 9 : 12; T.cam("ja" + i + j, "M" + n1(c[0] - w / 2) + " " + n1(c[1] + h / 2) + "v" + -h * 0.6 + "a" + w / 2 + " " + w / 2 + " 0 0 1 " + w + " 0v" + h * 0.6 + "z", { fill: i ? "#2c2a33" : "#4a2d16", stroke: "#e9dcbb", "stroke-width": 1, transform: (gira ? gira + " " : "") + "rotate(" + n1(rr) + " " + n1(c[0]) + " " + n1(c[1]) + ")" }); }); }
      // topo: ameias ou telhado, com o amortecedor pendurado
      var e = P(1, -1.12), dd = P(1, 1.12), c = P(1, 0), rr = Math.atan2(dd[1] - e[1], dd[0] - e[0]) * 57.3, tr = (gira ? gira + " " : "") + "rotate(" + n1(rr) + " " + n1(c[0]) + " " + n1(c[1]) + ")", ww = (dd[0] - e[0]) / Math.cos(rr / 57.3), alt = 0;
      if (o.f === "red") { T.forma("tel", "M" + n1(c[0] - ww / 2 - 3) + " " + n1(c[1]) + "L" + n1(c[0]) + " " + n1(c[1] - 34) + "L" + n1(c[0] + ww / 2 + 3) + " " + n1(c[1]) + "Q" + n1(c[0]) + " " + n1(c[1] + 8) + " " + n1(c[0] - ww / 2 - 3) + " " + n1(c[1]) + "Z", "telha", { transform: tr }, true); alt = 34; }
      else { var nn = 5, p = ww / (nn * 2 - 1), ds = "M" + n1(c[0] - ww / 2) + " " + n1(c[1] + 3); for (i = 0; i < nn; i++) ds += "v-14h" + n1(p) + "v7h" + (i < nn - 1 ? n1(p) : 0); ds += "v7z"; T.forma("ame", ds, "pedra", { transform: tr }); alt = 11; }
      if (s.am > 0.02) { var cc = P(1 - 1.15 / s.h, 0), k = (gira ? gira + " " : ""), bal = par ? 0 : -osc * 0.5; T.cam("nich", "M" + n1(cc[0] - 15) + " " + n1(cc[1] + 14) + "v-20a15 15 0 0 1 30 0v20z", { fill: "#1d1a22", stroke: "#e0c078", "stroke-width": 2, opacity: s.am, transform: k || null }); T.lin("fio", cc[0], cc[1] - 19, cc[0] + bal, cc[1] + 1, "#e9dcbb", 1.5, { opacity: s.am, transform: k || null }); T.cir("bola", cc[0] + bal, cc[1] + 4, 7.5, { class: "pv-m pv-latao", stroke: "#3a2510", "stroke-width": 1, opacity: s.am, transform: k || null }); }
      var bx = c[0] + Math.sin(rr / 57.3) * alt, by = c[1] - alt * Math.cos(rr / 57.3), on = par ? 0.4 : t * (3 + s.v / 14), Lb = 26 + s.v * 0.1, cd = 16 * (1 - lim(s.v / 60, 0, 1)); T.lin("mas", bx, by, bx, by - 25, "#3a2510", 2.6, { transform: gira });
      T.cam("ban", "M" + n1(bx) + " " + n1(by - 25) + "q" + n1(Lb * 0.3) + " " + n1(cd * 0.4 + Math.sin(on) * 5) + " " + n1(Lb * 0.5) + " " + n1(cd) + "t" + n1(Lb * 0.5) + " " + n1(cd * 0.5) + "l-3 10q" + n1(-Lb * 0.22) + " " + n1(-cd * 0.3 - Math.sin(on) * 5) + " " + n1(-Lb * 0.45) + " " + n1(-cd * 0.7) + "T" + n1(bx) + " " + n1(by - 13) + "z", { fill: "#b3261e", stroke: "#6d120d", "stroke-width": 1, transform: gira });
      if (!q && A > 1.5) { [-1, 1].forEach(function (l, i) { var sv = top; top = s.d + l * A * 0.5; T.cam("fa" + i, "M" + [0, .15, .3, .45, .6, .75, .9, 1].map(function (u) { var z = P(u, l); return n1(z[0]) + " " + n1(z[1]); }).join("L"), { fill: "none", stroke: "#0b6f7a", "stroke-width": 2, "stroke-dasharray": "3 4", opacity: 0.9 }); top = sv; }); }
      T.fim();
      T2.ini(); if (!q) { if (s.d > 6) T2.cota("ct", CX, ty - 32, CX + s.d, ty - 32); T2.txt("dt", CX - 8, ty - 22, "desvio " + fmt(o.d, 1) + " cm", { "text-anchor": "end" }); } else T2.txt("qd", 300, 40, "A torre caiu", { "text-anchor": "middle", class: "pv-t pv-g pv-perigo" });
      T2.seta("vs", 14, 34, 24 + s.v * 0.62, 34, "#0b6f7a", 6 + s.v / 14); T2.txt("vt", 14, 64 + s.v * 0.1, o.v + " km/h", { class: "pv-t pv-g" });
      // o registro do vai e vem
      if (!par && dt) { hist.push(osc / 2 + 0); if (hist.length > 84) hist.shift(); } var hh = par ? [] : hist; if (par) for (i = 0; i < 84; i++) hh.push(A * 0.25 * Math.sin(i * 0.5));
      T2.ret("rf", 462, 12, 126, 62, { class: "pv-folha", rx: 4 }); T2.txt("rt", 469, 25, "balanço ±" + fmt(o.bal, 1) + " cm", { class: "pv-t pv-mini" }); T2.lin("rz", 468, 50, 582, 50, "#8a7350", 1); T2.cam("rl", "M" + hh.map(function (v, i) { return n1(468 + i * 1.36) + " " + n1(50 - lim(v, -20, 20)); }).join("L") + (hh.length ? "" : "0 0"), { fill: "none", stroke: "#0b6f7a", "stroke-width": 2 }); T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(), nome = o.v < 1 ? "Calmaria" : o.v < 39 ? "Brisa" : o.v < 62 ? "Vento forte" : o.v < 89 ? "Ventania" : o.v < 118 ? "Tempestade" : "Furacão";
      m.placar([["Vento", nome], ["Desvio", fmt(o.d, 1) + " cm"], ["Balanço", "±" + fmt(o.bal, 1) + " cm"]]);
      if (o.cai) m.diz("perigo", "Desvio demais: a torre rachou na base e caiu. Alargue, arredonde ou baixe a torre."); else if (o.am && o.v > 0) m.diz("ok", "O amortecedor engoliu o vai e vem, mas o desvio ficou igual: o empurrão constante continua lá."); else if (o.d > 40) m.diz("alerta", "De pé, mas quem está lá em cima enjoa e as paredes trincam."); else m.diz("neutro", "Dobre o vento e olhe o desvio: ele fica quatro vezes maior.");
      if (o.v >= 100 && o.bal <= 4 && !o.cai) m.estrela(0, "O balanço caiu, mas o desvio ficou igual: o amortecedor engole o vai e vem, não o empurrão constante.");
      if (o.v === 120 && o.h >= 10 && o.d < 15) m.estrela(1, "Base larga e forma redonda: o vento escorrega e a torre mal se mexe. Por isso tanta torre alta é larga embaixo e tem as quinas cortadas.");
      if (o.cai) queda = o.v + "|" + o.h; else if (queda && queda === o.v + "|" + o.h) m.estrela(2, "Mesma tempestade, mesma altura, e agora ela fica. Quem mudou foi o projeto.");
    });
  }

  // =====================================================================
  // 0.7 — O empate de forças
  // =====================================================================
  function simEmpate(painel) {
    var m = V.cena(painel, {
      id: "0.7", alt: 300, fundo: ["canteiro-tarde", 0, 300],
      prancha: ["II", "Da plataforma que só descansa quando tudo empata"],
      intro: "Duas colunas de rosca empurram para cima, os pesos empurram para baixo. Se sobra força, a plataforma <b>sobe ou desce</b>. Se o giro não empata, ela <b>tomba</b>. " +
        "Acerte as colunas, e depois arraste os pesos para longe das pontas.",
      missao: "primeiro, faça as forças somarem zero com a viga ainda girando. Depois, deixe tudo em equilíbrio.",
      estrelas: ["equilibre com os dois pesos longe das pontas", "sorteie um desafio e vença"],
      nota: "Equilíbrio pede as duas contas: forças somando zero e momentos (força × distância) somando zero. <b>Neste modelo</b> a viga não pesa nada, e o quanto ela sobe ou inclina no desenho mostra o tamanho do desempate. Numa obra de verdade a coluna se ajusta sozinha à carga.",
    });
    var P = [5, 5], C = [4, 4], T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = {}, meio = false, sorteado = false;
    var xl = m.slider({ id: "sr07-xl", rotulo: "Onde está o peso L", nome: "Posição do peso da esquerda, em porcento da viga", min: 0, max: 50, passo: 10, valor: 0, texto: function (v) { return +v === 0 ? "em cima da coluna L" : "a " + v + "% da viga"; } });
    var xr = m.slider({ id: "sr07-xr", rotulo: "Onde está o peso R", nome: "Posição do peso da direita, em porcento da viga", min: 50, max: 100, passo: 10, valor: 100, texto: function (v) { return +v === 100 ? "em cima da coluna R" : "a " + v + "% da viga"; } });
    var gr = document.createElement("div"); gr.className = "pv-pares"; m.controles.appendChild(gr);
    [["Gravidade L", P, 0, "peso-"], ["Gravidade R", P, 1, "peso-dir-"], ["Coluna L", C, 0, "col-"], ["Coluna R", C, 1, "col-dir-"]].forEach(function (g) {
      var par = document.createElement("div"); par.className = "pv-par"; par.setAttribute("role", "group"); par.setAttribute("aria-label", g[0]); gr.appendChild(par);
      [["menos", "−", -1], ["", g[0], 0], ["mais", "+", 1]].forEach(function (b) {
        if (!b[0]) { var r = document.createElement("span"); r.textContent = b[1]; par.appendChild(r); return; }
        var e = document.createElement("button"); e.type = "button"; e.id = g[3] + b[0]; e.className = "sr-chave pv-acao"; e.textContent = b[1]; e.setAttribute("aria-label", g[0] + (b[2] > 0 ? ": mais 1 kN" : ": menos 1 kN"));
        e.addEventListener("click", function () { g[1][g[2]] = lim(g[1][g[2]] + b[2], 0, 12); m.som(g[1] === P ? "pedra" : "ferro"); }); par.appendChild(e);
      });
    });
    m.acao({ id: "sr07-sorteio", rotulo: "Sortear um desafio" }, function () { function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); } var a, b, i, j, l; do { a = r(3, 10); b = r(3, 10); i = r(1, 5); j = r(6, 9); l = a * (10 - i) + b * (10 - j); } while (l % 10 || a === b || j - i < 4); P[0] = a; P[1] = b; xl.value = i * 10; xr.value = j * 10; C[0] = C[1] = 4; sorteado = true; [xl, xr].forEach(function (x) { x.dispatchEvent(new Event("input", { bubbles: true })); }); m.som("golpe"); });
    function conta() { var a = +xl.value / 100, b = +xr.value / 100, soma = P[0] + P[1] - C[0] - C[1], M = P[0] * (a - 0.5) + P[1] * (b - 0.5) + C[0] * 0.5 - C[1] * 0.5; if (Math.abs(M) < 1e-9) M = 0; return { a: a, b: b, soma: soma, M: M, ok: soma === 0 && M === 0 }; }
    m.laco(function (t, dt, par) {
      var o = conta(), X0 = 130, L = 340, YB = 158, CH = 262; m.suave(s, "y", lim(o.soma * 11, -62, 58), dt, 0.35); m.suave(s, "r", lim(o.M * 5.5, -13, 13), dt, 0.35); m.suave(s, "a", o.a, dt); m.suave(s, "b", o.b, dt); [0, 1].forEach(function (i) { m.suave(s, "p" + i, P[i], dt); m.suave(s, "c" + i, C[i], dt); });
      var tre = o.ok || par ? 0 : Math.sin(t * 22) * 0.35, a = (s.r + tre) / 57.3, cy = YB + s.y, cx = X0 + L / 2; function G(u, d) { var x = (u - 0.5) * L; return [cx + x * Math.cos(a) - (d || 0) * Math.sin(a), cy + x * Math.sin(a) + (d || 0) * Math.cos(a)]; }
      T.ini(); [0, 1].forEach(function (i) { var p = G(i, 8), x = X0 + i * L, h = CH - p[1]; T.sombra("s" + i, x, CH + 4, 42, 7); T.bloco("b" + i, x - 30, CH - 14, 60, 17, "pedra", { rx: 2 }); T.bloco("cx" + i, x - 17, CH - 50, 34, 37, "madeirape", { rx: 2 }); T.bloco("fu" + i, x - 6, p[1], 12, Math.max(6, h - 40), "aco"); for (var j = 0; j < 14; j++) { var yy = p[1] + 6 + j * 7; if (yy < CH - 52) T.lin("ro" + i + j, x - 6, yy, x + 6, yy - 3, "#2d3338", 1.6); } T.cir("ma" + i, x, CH - 32, 9 + s["c" + i] * 0.6, { fill: "none", stroke: "#c79a45", "stroke-width": 4 }); T.lin("mb" + i, x - (9 + s["c" + i] * 0.6) * Math.cos(s["c" + i]), CH - 32 - (9 + s["c" + i] * 0.6) * Math.sin(s["c" + i]), x + (9 + s["c" + i] * 0.6) * Math.cos(s["c" + i]), CH - 32 + (9 + s["c" + i] * 0.6) * Math.sin(s["c" + i]), "#c79a45", 3); T.bloco("ca" + i, x - 15, p[1] - 5, 30, 8, "ferro"); });
      T.bloco("vg", X0 - 34, cy - 8, L + 68, 16, "viga", { transform: "rotate(" + n1(a * 57.3) + " " + cx + " " + n1(cy) + ")", rx: 2 });
      // cada bloco de pedra vale 1 kN
      [s.a, s.b].forEach(function (u, i) { var n = Math.round(s["p" + i]), at = 0; for (var k = 0; k < 12; k++) { if (k >= n) continue; var lin = k < 4 ? 0 : k < 8 ? 1 : 2, col = k % 4, q = G(u + ((col - 1.5) * 19) / L, -8 - lin * 17); T.bloco("pe" + i + "_" + k, q[0] - 9, q[1] - 17, 18, 17, "pedra", { transform: "rotate(" + n1(a * 57.3) + " " + n1(q[0]) + " " + n1(q[1]) + ")" }); at = lin + 1; } var pt = G(u, -8 - at * 17); T.txt("pt" + i, pt[0], pt[1] - 7, P[i] + " kN", { "text-anchor": "middle", class: "pv-t pv-g" }); });
      T.fim(); pos.passo(dt);
      T2.ini(); [0, 1].forEach(function (i) { var x = X0 + i * L + (i ? 56 : -56), p = Math.min(G(i, 0)[1], 206); T2.seta("sc" + i, x, p + 64, x, p + 64 - (12 + s["c" + i] * 6.4), "#0b6fa5", 5 + s["c" + i] * 0.9); T2.txt("tc" + i, x, p + 87, C[i] + " kN", { "text-anchor": "middle", class: "pv-t pv-g" }); });
      T2.ret("fo", 214, 10, 172, 42, { class: "pv-folha", rx: 4 }); T2.txt("t1", 300, 27, "Soma F: " + o.soma + " kN", { "text-anchor": "middle", class: "pv-t" + (o.soma ? " pv-perigo" : " pv-bom") }); T2.txt("t2", 300, 45, o.M === 0 ? "Giro: empatado" : "Giro: " + fmt(Math.abs(o.M) * 4, 1) + " kN·m para a " + (o.M > 0 ? "direita" : "esquerda"), { "text-anchor": "middle", class: "pv-t pv-mini" + (o.M ? " pv-perigo" : " pv-bom") });
      if (o.ok) T2.txt("ok", 300, 82, "Equilíbrio Perfeito", { "text-anchor": "middle", class: "pv-t pv-g pv-bom" }); else if (o.soma) T2.seta("sm", 300, 74, 300, 74 + lim(o.soma * 6, -20, 34) + (o.soma > 0 ? 12 : 0), V.FORCA, 9, o.soma < 0 ? { transform: "translate(0 14)" } : null); T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(); m.placar([["Soma F", o.soma + " kN"], ["Gravidade L e R", P[0] + " e " + P[1] + " kN"], ["Coluna L e R", C[0] + " e " + C[1] + " kN"]]);
      if (o.ok) m.diz("ok", "Equilíbrio Perfeito! Nada sobe, nada desce, nada gira.");
      else if (o.soma === 0) { m.diz("alerta", "As forças somam zero, mas a viga gira: os momentos não se anulam."); meio = true; }
      else m.diz("perigo", o.soma > 0 ? "Sobram " + o.soma + " kN para baixo: a plataforma desce." + (o.M ? " E ainda tomba para um lado." : "") : "Sobram " + -o.soma + " kN para cima: as colunas empurram demais.");
      if (o.ok && meio) m.estrela(0, "Para ficar parada, a viga precisa das duas contas: forças somando zero e momentos somando zero.");
      if (o.ok && o.a > 0 && o.b < 1) m.estrela(1, "A coluna mais perto do peso segura mais. É assim que se acham as reações de qualquer viga.");
      if (o.ok && sorteado) m.estrela(2, "Você fez de cabeça o que todo cálculo de estrutura faz primeiro: achar as reações.");
    });
  }

  // =====================================================================
  // 0.8 — O arco de pedra
  // =====================================================================
  function simArco(painel) {
    var m = V.cena(painel, {
      id: "0.8", alt: 300, fundo: ["trio", 0, 300],
      prancha: ["III", "Do arco que só fica em pé depois da última pedra"],
      intro: "Monte o arco pedra por pedra sobre a armação de madeira. Se errar a ordem, a pedra cai. " +
        "Depois do fecho, <b>tire a armação</b> e ponha peso em cima: o arco empurra os pilares para fora, e eles precisam ser largos o bastante.",
      missao: "monte o arco inteiro, até a pedra de fecho.",
      estrelas: ["tire a armação e ponha 60 kN em cima sem o arco cair", "deixe o arco achatado em pé com 40 kN ou mais, sem armação"],
      nota: "Quanto mais achatado o arco, mais ele empurra para fora (empuxo = carga × vão ÷ 8 ÷ altura do arco): isso é de verdade para carga espalhada. O arco redondo solto precisa de pedra com pelo menos uns 11% do raio, resultado clássico da teoria dos arcos. São <b>deste modelo</b> o vão de 3 m, os pilares de 1,7 m e o peso das pedras.",
    });
    var pe = m.slider({ id: "sr08-peso", rotulo: "Peso em cima do arco", nome: "Peso em cima do arco, em quilonewtons", min: 0, max: 60, passo: 5, valor: 0, texto: function (v) { return +v === 0 ? "nada" : v + " kN"; } });
    var gr = m.slider({ id: "sr08-pedra", rotulo: "Grossura das pedras do arco", nome: "Grossura das pedras do arco, em centímetros", min: 10, max: 50, passo: 5, valor: 30, texto: function (v) { return v + " cm"; } });
    var pi = m.slider({ id: "sr08-pilar", rotulo: "Largura dos pilares", nome: "Largura dos pilares, em centímetros", min: 40, max: 160, passo: 10, valor: 70, texto: function (v) { return v + " cm"; } });
    var fo = m.escolha({ id: "sr08-forma", nome: "Formato do arco", valor: "red", opcoes: [["red", "Redondo"], ["ach", "Achatado"]] });
    var NOMES = ["Pilar Esquerdo", "Pilar Direito", "Ombro Esquerdo", "Ombro Direito", "Pedra de Fecho"], tem = [0, 0, 0, 0, 0], recado = null, solto = [], s = { q: 0, e: [0, 0, 0, 0, 0] };
    var caixa = document.createElement("div"); caixa.id = "botoes-pedras"; caixa.className = "sr-escolha pv-pedras"; caixa.setAttribute("role", "group"); caixa.setAttribute("aria-label", "Pedras do arco"); m.controles.insertBefore(caixa, m.controles.firstChild);
    var bs = NOMES.map(function (n, i) { var b = document.createElement("button"); b.type = "button"; b.className = "sr-opcao"; b.textContent = n; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function () { por(i); }); caixa.appendChild(b); return b; });
    var arm = m.chave({ id: "sr08-armacao", rotulo: "Armação de madeira", ligado: true });
    m.acao({ id: "sr08-desmonta", rotulo: "Desmontar" }, function () { tem = [0, 0, 0, 0, 0]; recado = null; m.som("pedra"); });
    function por(i) {
      recado = null; if (tem[i]) { recado = ["neutro", NOMES[i] + " já está no lugar."]; return; }
      var falta = i === 2 && !tem[0] ? "o Pilar Esquerdo" : i === 3 && !tem[1] ? "o Pilar Direito" : i === 4 && !(tem[2] && tem[3]) ? "os dois ombros" : i > 1 && !arm.ligado() ? "a armação de madeira" : null;
      if (falta) { solto.push({ i: i, t: 0 }); if (solto.length > 3) solto.shift(); recado = ["alerta", "A pedra caiu: antes dela vem " + falta + "."]; m.som("queda"); return; }
      tem[i] = 1; s.e[i] = m.parado() ? 0 : 1; m.som("pedra");
    }
    function conta() {
      var red = fo.valor() === "red", f = red ? 1.5 : 0.7, S = 3, hp = 1.7, b = +pi.value / 100, e = +gr.value / 100, q = +pe.value, W = 22 * e * (red ? 4.71 : 3.4) * 1 + q, H = W * S / 8 / f, N = W / 2, Wp = 22 * b * hp, tomba = H * hp, res = N * (b - Math.min(e / 2, b / 2)) + Wp * b / 2, fino = red ? e < 0.16 : e < 0.12, todo = tem.every(Boolean), solta = !arm.ligado();
      return { red: red, f: f, b: b, e: e, q: q, W: W, H: H, N: N, Wp: Wp, uso: tomba / res, fino: fino, todo: todo, solta: solta, cai: solta && todo && (fino || tomba > res), abre: tomba > res };
    }
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), caiu = false;
    m.laco(function (t, dt, par) {
      var o = conta(), K = 57, CX = 300, CH = 262, YS = CH - 1.7 * K; m.suave(s, "b", o.b, dt); m.suave(s, "g", o.e, dt); m.suave(s, "f", o.f, dt, 0.3); m.suave(s, "p", o.q, dt); m.suave(s, "arm", o.solta ? 1 : 0, dt, 0.35);
      if (o.cai && !caiu) { caiu = true; s.v = 0; if (!par) m.som("estalo"); } if (!o.cai) { caiu = false; s.q = 0; } if (caiu && s.q < 1) { if (par) s.q = 1; else { s.v += dt * 2.6; s.q = Math.min(1, s.q + s.v * dt); if (s.q >= 1) { m.som("queda"); pos.jogar({ x: CX, y: CH, n: 36, lx: 240, vy: -100, abre: 3, g: 160, vida: 1.2, r: 6, incha: 7, cor: ["#cbb893", "#a99773"], op: 0.55, chao: CH }); } } }
      var q = s.q, a = 1.5 * K, r = (a * a + s.f * K * s.f * K) / (2 * s.f * K), cy = YS - s.f * K + r, A0 = Math.asin(Math.min(1, a / r)); if (s.f * K > a) A0 = Math.PI - A0; var th = s.g * K, N = 9, bw = s.b * K, ab = q * (o.abre ? 16 : 0);
      T.ini(); T.sombra("so", CX, CH + 5, 190, 9);
      // armação de madeira embaixo do arco
      var dy = s.arm * 190, op = 1 - s.arm; if (op > 0.02) { var pts = ""; for (var i = 0; i <= 16; i++) { var w = -A0 + 2 * A0 * i / 16; pts += (i ? "L" : "M") + n1(CX + (r - 3) * Math.sin(w)) + " " + n1(cy - (r - 3) * Math.cos(w) + dy); } T.cam("am", pts, { fill: "none", stroke: "#6b4526", "stroke-width": 8, opacity: op }); T.cam("a2", pts, { fill: "none", stroke: "#b98146", "stroke-width": 5, opacity: op }); T.bloco("av", CX - a + 4, YS - 4 + dy, a * 2 - 8, 8, "viga", { opacity: op }); [-0.8, 0, 0.8].forEach(function (u, i) { T.bloco("ap" + i, CX + u * a - 4, YS + 4 + dy, 8, CH - YS - 4, "madeirape", { opacity: op }); if (i !== 1) T.lin("ad" + i, CX + u * a * 0.95, YS + dy, CX, YS - s.f * K + 8 + dy, "#8a5a2f", 5, { opacity: op }); else T.lin("ad1", CX, YS + dy, CX, YS - s.f * K + 8 + dy, "#8a5a2f", 5, { opacity: op }); }); }
      s.e = s.e.map(function (v) { return Math.max(0, v - dt * 2.6); }); function ent(i) { var v = s.e[i]; return -v * v * 170; }
      // pilares
      [-1, 1].forEach(function (l, i) { var x = l < 0 ? CX - a - bw : CX + a, gira = "rotate(" + n1(l * q * (o.abre ? 32 : 0)) + " " + (l < 0 ? CX - a - bw : CX + a + bw) + " " + CH + ")"; if (tem[i]) { T.bloco("pl" + i, x, YS + ent(i), bw, CH - YS, "pedra", { transform: gira }); for (var j = 1; j < 4; j++) T.lin("pj" + i + j, x, YS + ent(i) + j * 26, x + bw, YS + ent(i) + j * 26, "#4c3e2c", 1.2, { opacity: 0.6, transform: gira }); T.bloco("im" + i, x - 3, YS - 5 + ent(i), bw + 6, 8, "concreto", { transform: gira }); } else T.ret("pf" + i, x, YS, bw, CH - YS, { fill: "#fff", "fill-opacity": 0.22, stroke: "#2d1a0c", "stroke-dasharray": "5 4", "stroke-width": 1.6 }); });
      // aduelas
      for (var k = 0; k < N; k++) {
        var g = k < 4 ? 2 : k === 4 ? 4 : 3, w0 = -A0 + 2 * A0 * k / N, w1 = -A0 + 2 * A0 * (k + 1) / N, wm = (w0 + w1) / 2, R2 = r + th * (k === 4 ? 1.22 : 1); function pt(rr, w) { return n1(CX + rr * Math.sin(w)) + " " + n1(cy - rr * Math.cos(w)); }
        var d = "M" + pt(r, w0) + "L" + pt(R2, w0) + "Q" + pt(R2 / Math.cos((w1 - w0) / 2), wm) + " " + pt(R2, w1) + "L" + pt(r, w1) + "Q" + pt(r / Math.cos((w1 - w0) / 2), wm) + " " + pt(r, w0) + "Z", px = CX + (r + th / 2) * Math.sin(wm), py = cy - (r + th / 2) * Math.cos(wm), sol = CH - 8 - (k % 3) * 9, tr = null;
        if (tem[g]) { if (q) { tr = "translate(" + n1((k - 4) * 9 * q) + " " + n1((sol - py) * q * q) + ") rotate(" + n1((k % 2 ? 1 : -1) * (40 + k * 17) * q) + " " + n1(px) + " " + n1(py) + ")"; } else if (s.e[g]) tr = "translate(0 " + n1(ent(g)) + ")"; var forte = o.solta && o.todo && !q ? lim(o.H / 45, 0, 0.55) : 0; T.forma("ad_" + k, d, k === 4 ? "latao" : "pedra", { transform: tr, stroke: "#3b2f20", "stroke-width": 1.5 }); T.cam("af" + k, d, { fill: V.COMPRESSAO, opacity: forte, transform: tr }); }
        else T.cam("ag" + k, d, { fill: "#fff", "fill-opacity": 0.16, stroke: "#2d1a0c", "stroke-dasharray": "4 4", "stroke-width": 1.3 });
      }
      // peso em cima
      var top = YS - s.f * K - th * 1.22 - 2, n = Math.round(s.p / 10); if (tem[4] && s.p > 1) { var ps = 1; T.bloco("tb", CX - 62, top - 8 + q * (CH - top - 10), 124, 7, "viga"); for (i = 0; i < 6; i++) { if (i >= n) continue; var lin = i < 3 ? 0 : 1; T.img("sa" + i, "saco", CX - 58 + (i % 3) * 39 + lin * 6, top - 38 - lin * 27 + q * (CH - top - 10), 38, 33); } T.txt("pt", CX + 72, top - 16 + q * (CH - top - 10), o.q + " kN", { class: "pv-t pv-g" }); }
      if (!tem[4] && s.p > 1) { var xw = CX + a + bw + 26; for (i = 0; i < Math.min(6, n || 1); i++) T.img("sw" + i, "saco", xw + (i % 3) * 32 + (i > 2 ? 14 : 0), CH - 27 - (i > 2 ? 21 : 0), 34, 29); T.txt("pw", xw + 48, CH + 24, "esperando o arco", { "text-anchor": "middle" }); } // sem a pedra de fecho, os sacos esperam no chão
      solto = solto.filter(function (z) { z.t += dt; return z.t < 2.6; }); if (par) solto = []; solto.forEach(function (z, j) { var x = z.i === 2 ? CX - 70 : z.i === 3 ? CX + 70 : CX, y = Math.min(CH - 16, 30 + 400 * z.t * z.t); T.bloco("sl" + j, x - 15, y - 14, 30, 28, "pedra", { transform: "rotate(" + n1(Math.min(z.t, 0.76) * 160) + " " + x + " " + n1(y) + ")", opacity: lim((2.6 - z.t) * 2, 0, 1) }); });
      T.fim(); pos.passo(dt);
      T2.ini(); if (o.solta && o.todo && !q) { var Lh = 16 + o.H * 1.1; T2.seta("h1", CX - a - bw - 4, YS + 8, CX - a - bw - 4 - Lh, YS + 8, V.FORCA, 6 + o.H / 9); T2.seta("h2", CX + a + bw + 4, YS + 8, CX + a + bw + 4 + Lh, YS + 8, V.FORCA, 6 + o.H / 9); T2.txt("ht", CX - a - bw - 10, YS - 8, "empurra " + fmt(o.H, 0) + " kN", { "text-anchor": "end" }); T2.ret("uf", 14, 12, 140, 40, { class: "pv-folha", rx: 4 }); T2.txt("ut", 22, 27, "pilar perto de tombar", { class: "pv-t pv-mini" }); T2.ret("ub", 22, 33, 124 * lim(o.uso, 0, 1), 12, { fill: o.uso > 0.8 ? "#d98a1e" : "#3f8a4a" }); T2.ret("uc", 22, 33, 124, 12, { fill: "none", stroke: "#4a3320", "stroke-width": 1.2 }); }
      if (q > 0.5) T2.txt("cd", 300, 36, "O arco abriu e caiu", { "text-anchor": "middle", class: "pv-t pv-g pv-perigo" }); T2.fim();
    });
    m.aoMudar(function () {
      if (!arm.ligado() && !tem[4] && (tem[2] || tem[3])) { [2, 3].forEach(function (i) { if (tem[i]) { tem[i] = 0; solto.push({ i: i, t: 0 }); } }); recado = ["perigo", "Sem a armação e sem a pedra de fecho, um lado não tem o outro para se apoiar: os ombros caíram."]; m.som("queda"); }
      var o = conta(), nt = tem.filter(Boolean).length; bs.forEach(function (b, i) { b.setAttribute("aria-pressed", tem[i] ? "true" : "false"); });
      m.placar([["Pedras no lugar", nt + " de 5"], ["Empurrão nos pilares", o.todo && o.solta && !o.cai ? fmt(o.H, 0) + " kN para cada lado" : o.todo && !o.solta ? "a madeira ainda segura" : "nenhum"]]);
      if (o.cai) m.diz("perigo", o.fino ? "Pedra fina demais: o caminho da força sai da pedra e o arco dobra." : "O arco empurrou os pilares para fora e eles tombaram. Alargue os pilares ou use o arco redondo."); else if (recado) m.diz(recado[0], recado[1]);
      else if (!o.todo) m.diz("neutro", ["Comece pela base: os dois pilares.", "Falta o outro pilar.", "Agora os ombros, um de cada lado.", "Falta o outro ombro.", "Falta a pedra de fecho, a do meio."][tem[0] + tem[1] + tem[2] + tem[3]]);
      else if (!o.solta) m.diz("ok", "Arco fechado. Agora tire a armação e veja se ele se segura sozinho."); else m.diz(o.uso > 0.8 ? "alerta" : "ok", o.uso > 0.8 ? "De pé, mas os pilares estão quase tombando." : "Em pé sem cola nenhuma: cada pedra aperta a vizinha, até o chão.");
      if (o.todo) m.estrela(0, "Só agora a armação de madeira pode sair: antes da pedra de fecho, um lado não tem o outro para se apoiar.");
      if (o.todo && o.solta && !o.cai && o.q === 60) m.estrela(1, "Seis toneladas em cima de pedras soltas. Peso em cima do arco só aperta mais as pedras.");
      if (o.todo && o.solta && !o.cai && !o.red && o.q >= 40) m.estrela(2, "Arco achatado pede pilar gordo: ele empurra para fora mais que o dobro.");
    });
  }

  // =====================================================================
  // 0.9 — O raio X da viga
  // =====================================================================
  function simRaioX(painel) {
    var m = V.cena(painel, {
      id: "0.9", alt: 300, fundo: ["oficina", 0, 300],
      prancha: ["IV", "Do que se passa por dentro da viga que verga"],
      intro: "Este raio X pinta a viga por dentro: <b>azul</b> onde ela é esmagada, <b>vermelho</b> onde é esticada, claro onde quase nada acontece. " +
        "Mude a força e o lugar dela, vire a viga, transforme-a num trampolim e passeie com a lupa.",
      missao: "leve a força a 80 kN ou mais, olhe o desenho e responda: se esta viga fosse de concreto, em que lugar o aço faria mais falta?",
      estrelas: ["no trampolim, leve a lupa até onde a viga é mais esticada, com 40 kN ou mais", "com 100 kN na viga apoiada, deixe tudo abaixo de 10 MPa"],
      nota: "Tensão = momento ÷ (largura × altura² ÷ 6), a conta de verdade para uma peça retangular de 20 por 50 cm. A viga tem 4 m entre apoios e o trampolim tem 2 m. A quebra com 28 MPa é <b>deste modelo</b>, e a barriga está muito exagerada.",
    });
    var fo = m.slider({ id: "slider-forca", rotulo: "Força aplicada", nome: "Força aplicada na viga, em kN", min: 5, max: 100, passo: 5, valor: 20, texto: function (v) { return v + " kN"; } });
    var po = m.slider({ id: "sr09-pos", rotulo: "Onde ela empurra", nome: "Posição da força, em porcento da viga", min: 5, max: 95, passo: 5, valor: 50, texto: function (v) { return +v === 50 ? "no meio" : v + "% da viga"; } });
    var lu = m.slider({ id: "sr09-lupa", rotulo: "Altura da lupa", nome: "Altura da lupa dentro da viga, em porcento", min: 0, max: 100, passo: 5, valor: 50, texto: function (v) { v = +v; return v === 50 ? "no meio da altura" : v < 50 ? (v === 0 ? "na face de baixo" : "na metade de baixo") : v === 100 ? "na face de cima" : "na metade de cima"; } });
    var ap = m.escolha({ id: "sr09-apoio", nome: "Apoio", valor: "pontas", opcoes: [["pontas", "Apoiada nas pontas"], ["tramp", "Presa numa ponta (trampolim)"]] });
    var se = m.escolha({ id: "sr09-secao", nome: "Viga", valor: "pe", opcoes: [["pe", "Em pé"], ["deitada", "Deitada"]] });
    var quiz = document.createElement("div"); quiz.className = "sr-escolha"; quiz.setAttribute("role", "group"); quiz.setAttribute("aria-label", "Onde pôr o aço"); quiz.innerHTML = '<span class="sr-escolha-rotulo">Missão, onde pôr o aço:</span>'; m.controles.appendChild(quiz);
    var FALAS = { "No alto": "No alto ela é esmagada, e disso o concreto dá conta. Procure onde ela estica.", "No meio da altura": "No meio passa a linha neutra, que nem encurta nem estica. Procure onde ela estica.", Embaixo: "" }, resp = null;
    Object.keys(FALAS).forEach(function (n) { var b = document.createElement("button"); b.type = "button"; b.className = "sr-opcao"; b.textContent = n; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function () { resp = n; quiz.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }); quiz.appendChild(b); });
    function conta() { var F = +fo.value, u = +po.value / 100, tr = ap.valor() === "tramp", pe = se.valor() === "pe", W = pe ? 0.2 * 0.25 / 6 : 0.5 * 0.04 / 6, M = tr ? F * u * 2 : F * u * (1 - u) * 4, sg = M / W / 1000, y = +lu.value / 100 * 2 - 1; return { F: F, u: u, tr: tr, pe: pe, M: M, sg: sg, y: y, naLupa: (tr ? 1 : -1) * y * sg, quebra: sg > 28 }; } // naLupa: + esticado
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { q: 0 }, caiu = false, NX = 26, NY = 6;
    m.laco(function (t, dt, par) {
      var o = conta(), X0 = 78, X1 = 456, L = X1 - X0, YC = 158; m.suave(s, "F", o.F, dt); m.suave(s, "u", o.u, dt); m.suave(s, "h", o.pe ? 74 : 32, dt, 0.25); m.suave(s, "tr", o.tr ? 1 : 0, dt, 0.25); m.suave(s, "y", o.y, dt, 0.1); m.suave(s, "sg", o.sg, dt);
      if (o.quebra && !caiu) { caiu = true; s.v = 0; if (!par) m.som("estalo"); } if (!o.quebra) { caiu = false; s.q = 0; } if (caiu && s.q < 1) { if (par) s.q = 1; else { s.v += dt * 3; s.q = Math.min(1, s.q + s.v * dt); if (s.q >= 1) m.som("queda"); } }
      var a = s.u, I = o.pe ? 1 : 6.25, tremor = par ? 0 : Math.sin(t * 3) * 0.02, q = s.q;
      function yp(x) { var v = x <= a ? (1 - a) * x * (1 - (1 - a) * (1 - a) - x * x) : a * (1 - x) * (2 * x - x * x - a * a); return v * 6 * 8 / 3; } // 1 no meio com a carga no meio
      function yt(x) { return x <= a ? x * x * (3 * a - x) / 2 : a * a * (3 * x - a) / 2; }
      function def(x) { var v = (yp(x) * (1 - s.tr) * 0.42 + yt(x) * s.tr * 0.85) * s.F * I * (1 + tremor); v = v > 0 ? 66 * (1 - Math.exp(-v / 66)) : v; if (q) v += q * (s.tr > 0.5 ? x * 88 : 46 * (x < a ? x / a : (1 - x) / (1 - a))); return v; }
      function Pt(x, y) { var d = (def(Math.min(1, x + 0.01)) - def(Math.max(0, x - 0.01))) / (0.02 * L), c = 1 / Math.sqrt(1 + d * d), h = -y * s.h / 2; return [X0 + x * L - h * d * c, YC + def(x) + h * c]; } // y: 1 em cima, -1 embaixo
      function mom(x) { return s.tr > 0.5 ? (x < a ? -(a - x) / Math.max(a, 0.01) : 0) : x < a ? x / a : (1 - x) / (1 - a); } // + estica embaixo
      function cor(sig) { var k = Math.pow(lim(Math.abs(sig) / 16, 0, 1), 0.62); return U.mistura("#f3ead6", sig > 0 ? "#d62828" : "#0c77b8", k); }
      T.ini(); T.sombra("s1", 270, 266, 230, 9);
      if (o.tr) T.bloco("mu", 10, 66, 68, 198, "muro"); else { [X0, X1].forEach(function (x, i) { T.bloco("pi" + i, x - 17, YC + s.h / 2 + 14, 34, 264 - YC - s.h / 2 - 14, "pedra"); }); T.cam("t1", "M" + X0 + " " + n1(YC + s.h / 2) + "l-11 14h22z", { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.6 }); T.cir("t2", X1, YC + s.h / 2 + 7, 7, { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.6 }); }
      var corte = lim(s.tr > 0.5 ? 0.02 : a, 0.03, 0.97);
      for (var i = 0; i < NX; i++) for (var j = 0; j < NY; j++) { var x0 = i / NX, x1 = (i + 1) / NX, y0 = 1 - 2 * j / NY, y1 = 1 - 2 * (j + 1) / NY, ym = (y0 + y1) / 2, p = [Pt(x0, y0), Pt(x1, y0), Pt(x1, y1), Pt(x0, y1)]; if (q && Math.abs((x0 + x1) / 2 - corte) < 0.02 + 0.03 * q * (s.tr > 0.5 ? (ym + 1) / 2 : (1 - ym) / 2)) { T.cam("c" + i + "_" + j, "M0 0", { fill: "none" }); continue; } T.cam("c" + i + "_" + j, "M" + p.map(function (z) { return n1(z[0]) + " " + n1(z[1]); }).join("L") + "Z", { fill: q ? "#cdbf9f" : cor(-mom((x0 + x1) / 2) * ym * s.sg), stroke: "#4a3320", "stroke-width": 0.7, "stroke-opacity": 0.55 }); }
      var bo = [], bb = []; for (i = 0; i <= 26; i++) { bo.push(Pt(i / 26, 1)); bb.unshift(Pt(i / 26, -1)); } if (!q) { T.cam("bd", U.linha(bo.concat(bb)) + "Z", { fill: "none", stroke: "#2d1a0c", "stroke-width": 2.4 }); T.cam("ln", U.linha([0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map(function (x) { return Pt(x, 0); })), { fill: "none", stroke: "#2d1a0c", "stroke-width": 1.6, "stroke-dasharray": "7 5" }); }
      var c = Pt(a, 1), Lf = 24 + s.F * 0.5; T.bloco("mb", c[0] - 13, c[1] - 9, 26, 8, "aco"); T.seta("sf", c[0], c[1] - 10 - Lf, c[0], c[1] - 10, V.FORCA, 8 + s.F / 7); T.txt("tf", c[0] + 14 + s.F / 14, Math.max(24, c[1] - 14 - Lf * 0.55), o.F + " kN", { class: "pv-t pv-g" });
      T.fim(); pos.passo(dt);
      // a lupa e o quadradinho que muda de forma
      T2.ini(); var xl = s.tr > 0.5 ? 0.02 : a, pl = Pt(xl, s.y), LX = 536, LY = 128, R = 52, sl = (o.tr ? 1 : -1) * s.y * s.sg, k = lim(sl / 24, -0.62, 0.62); T2.lin("lf", pl[0], pl[1], LX - R * 0.8, LY - 14, "#2d1a0c", 2, { "stroke-dasharray": "4 3" }); T2.cir("lp", pl[0], pl[1], 9, { fill: "none", stroke: "#ffd25e", "stroke-width": 4 }); T2.cir("lp2", pl[0], pl[1], 11.5, { fill: "none", stroke: "#2d1a0c", "stroke-width": 1.4 });
      T2.cir("lc", LX, LY, R, { fill: "#fbf3df", stroke: "#8a5a1c", "stroke-width": 6 }); var w = 40 * (1 + k), h = 40 * (1 - k * 0.3); T2.ret("lq0", LX - 20, LY - 20, 40, 40, { fill: "none", stroke: "#6b5a44", "stroke-dasharray": "3 3", "stroke-width": 1.4 }); T2.ret("lq", LX - w / 2, LY - h / 2, w, h, { fill: cor(sl), stroke: "#2d1a0c", "stroke-width": 2 });
      if (Math.abs(sl) > 0.3) { var e = 9 + Math.abs(k) * 22, d1 = sl > 0 ? 1 : -1; [-1, 1].forEach(function (l, i) { var xa = LX + l * (sl > 0 ? w / 2 + 2 : w / 2 + 2 + e); T2.seta("ls" + i, xa, LY, xa + l * d1 * e, LY, sl > 0 ? V.TRACAO : V.COMPRESSAO, 6); }); } else T2.lin("lz", LX - 28, LY, LX + 28, LY, "#2d1a0c", 1.6, { "stroke-dasharray": "5 4" });
      T2.txt("l1", LX, LY + R + 20, o.quebra ? "quebrou" : Math.abs(o.naLupa) < 0.05 ? "linha neutra" : o.naLupa > 0 ? "esticada" : "esmagada", { "text-anchor": "middle", class: "pv-t pv-g" + (o.quebra ? " pv-perigo" : "") }); T2.txt("l2", LX, LY + R + 38, fmt(Math.abs(o.naLupa), 1) + " MPa", { "text-anchor": "middle" });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(); m.placar([["Maior tensão", fmt(o.sg, 1) + " MPa"], ["Na lupa", Math.abs(o.naLupa) < 0.05 ? "0 (linha neutra)" : fmt(Math.abs(o.naLupa), 1) + " MPa, " + (o.naLupa > 0 ? "esticada" : "esmagada")], ["Quebra com", "28 MPa"]]);
      if (resp && !(o.tr) && resp !== "Embaixo") m.diz("alerta", o.F < 80 ? "Antes de responder, leve a força a 80 kN e veja a viga trabalhar." : FALAS[resp]); else if (resp && o.F < 80) m.diz("alerta", "Antes de responder, leve a força a 80 kN e veja a viga trabalhar."); else if (resp === "Embaixo" && o.tr) m.diz("alerta", "No trampolim é o contrário: quem estica é a parte de cima. A pergunta da missão é para a viga apoiada nas pontas.");
      else if (o.quebra) m.diz("perigo", "Passou de 28 MPa e quebrou, começando pelo lado esticado." + (o.pe ? "" : " Vire a viga em pé: ela fica 2,5 vezes mais resistente.")); else if (o.tr) m.diz("ok", "No trampolim tudo se inverte: em cima estica, embaixo esmaga, e o pior lugar é junto da parede."); else m.diz("ok", "Em cima esmaga, embaixo estica, e no meio passa a linha neutra." + (o.pe ? "" : " Deitada, a mesma viga verga muito mais."));
      if (resp === "Embaixo" && o.F >= 80 && !o.tr) m.estrela(0, "Isso: embaixo a viga é esticada, e o concreto quase não aguenta puxão. O aço vai onde a peça estica.");
      if (o.tr && o.F >= 40 && !o.quebra && o.y >= 0.89) m.estrela(1, "Na face de cima, junto da parede. É por isso que o aço da marquise vai em cima.");
      if (!o.tr && o.F === 100 && o.sg < 10) m.estrela(2, "A mesma força, fora do meio, dobra menos a viga. O lugar da carga conta tanto quanto o tamanho dela.");
    });
  }

  V.registrar({ "0.3": simVento, "0.7": simEmpate, "0.8": simArco, "0.9": simRaioX });
})();
