/**
 * vivos/mais-3.js — os que se pareciam com outros, agora com experimento próprio (4.5, 5.4 e 5.5)
 * 4.5 Cem temporais · 5.4 O vão, os pilares e o barco · 5.5 A multidão e o ritmo dos pulos.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 4.5 — Cem temporais: para que serve a folga
  // =====================================================================
  function normais(semente, quantos) { // sorteio em forma de sino; a mesma semente dá sempre os mesmos números
    var s = semente, r = []; function u() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var k = 0; k < quantos; k++) r.push(lim(Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), -2.6, 2.6)); return r;
  }
  function simTemporais(painel) {
    var m = V.cena(painel, {
      id: "4.5", alt: 300, fundo: ["tempestade", 0, 300],
      prancha: ["XLIII", "De cem pontes, de cem temporais e da folga que segura o azar"],
      intro: "Cem pontes iguais no desenho, mas nenhuma igual de verdade: o material sai um pouco diferente e cada temporal vem com uma força. " +
        "O <b>fator de segurança</b> é a folga que cobre esse azar. Fator 1 é feito na conta exata, sem folga nenhuma.",
      missao: "numa ponte comum, ache o menor fator em que nenhuma das cem cai.",
      estrelas: ["não perca nenhuma ponte comum com temporais 30% mais fortes que o previsto", "no caso do foguete, não perca nenhuma com 25% de folga ou menos"],
      nota: "As variações (18% no temporal e 10% no material da ponte comum; 5% e 3% no caso do foguete) são <b>deste modelo</b>. A ideia é de verdade: quanto menos se sabe, mais folga é preciso.",
    });
    var fator = m.slider({ id: "sp45-fator", rotulo: "Fator de segurança", nome: "Fator de segurança", min: 1, max: 2.5, passo: 0.05, valor: 1, texto: function (v) { return fmt(v, 2); } });
    var clima = m.slider({ id: "sp45-clima", rotulo: "Temporais", nome: "Força dos temporais, em relação ao previsto", min: 70, max: 150, passo: 5, valor: 100, texto: function (v) { return v === 100 ? "como previsto" : Math.abs(v - 100) + "% mais " + (v > 100 ? "fortes" : "fracos") + " que o previsto"; } });
    var sabe = m.escolha({ id: "sp45-sabe", nome: "O que se sabe", valor: "comum", opcoes: [["comum", "Ponte comum: pouca certeza"], ["foguete", "Como num foguete: tudo medido"]] });
    var sem = 0, ZS = normais(1903, 100), ZR = normais(727, 100), T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { k: 0, r: 0 };
    m.acao({ id: "sp45-sorteio", rotulo: "Outros cem temporais" }, function () { sem++; ZS = normais(1903 + sem * 7919, 100); ZR = normais(727 + sem * 6607, 100); s.k = 0; s.r = 0; m.som("vento"); fala(); });
    m.acao({ id: "sp45-ver", rotulo: "Ver uma que caiu" }, function () { var c = conta(); if (c.caem.length) { s.pres = (s.pres || 0) + 1; s.k = c.caem[s.pres % c.caem.length]; s.r = 0; s.fixa = 1; } m.acordar(); });
    function conta(f0) { var f = f0 || +fator.value, g = +clima.value / 100, co = sabe.valor() === "comum", vs = co ? 0.18 : 0.05, vr = co ? 0.1 : 0.03, o = { f: f, g: g, vs: vs, vr: vr, D: [], R: [], caem: [] }; for (var k = 0; k < 100; k++) { var d = g * (1 + vs * ZS[k]), r = f * (1 - vr * ZR[k]); o.D.push(d); o.R.push(r); if (d > r + 1e-9) o.caem.push(k); } return o; }
    function menor() { for (var f = 1; f < 5; f = Math.round((f + 0.05) * 100) / 100) if (!conta(f).caem.length) return f; return 9; }
    m.laco(function (t, dt, par) {
      var o = conta(), D, R;
      if (par) { s.k = o.caem.length ? o.caem[0] : 0; s.r = 1; } else { s.r += dt / (s.fixa ? 5 : 1.5); if (s.r >= 1) { s.r = 0; s.fixa = 0; s.k = (s.k + 1) % 100; s.bum = 0; } }
      D = o.D[s.k]; R = o.R[s.k]; var cai = D > R + 1e-9, sobe = par ? 1 : lim(s.r * (s.fixa ? 6 : 2.4), 0, 1), nv = m.suave(s, "nv", 246 - 92 * D * (0.35 + 0.65 * sobe), dt, 0.12), q = cai ? (par ? 1 : lim((s.r * (s.fixa ? 6 : 2.4) - 0.9) * 2.4, 0, 1)) : 0;
      if (q > 0.05 && !s.bum && !par) { s.bum = 1; pos.jogar({ x: 190, y: nv - 6, n: 22, lx: 150, vy: -90, abre: 4, g: 220, vida: 0.9, r: 3, cor: ["#e9fbfa", "#9fc6cc"], op: 0.8 }); }
      var esp = 7 + o.f * 9, YD = 118; T.ini();
      T.ret("nt", 0, 0, 380, 300, { fill: "#0b1a24", opacity: lim(0.1 + (o.g - 0.7) * 0.5, 0, 0.5) });
      // margens e pilares
      [[-6, 58], [328, 58]].forEach(function (b, i) { T.bloco("mg" + i, b[0], YD + 2, b[1], 190, "muro"); });
      [128, 252].forEach(function (x, i) { T.forma("pi" + i, "M" + (x - 9 - o.f * 3) + " " + (YD + 2) + "h" + (18 + o.f * 6) + "l5 178h" + (-(28 + o.f * 6)) + "Z", "pedra", { stroke: "#2b2118", "stroke-width": 1 }); });
      var e = q * q, tr = 0;
      T.forma("t0", "M40 " + (YD - esp) + "H128V" + YD + "H40Z", "concreto", { stroke: "#2b2118", "stroke-width": 1 }); T.forma("t2", "M252 " + (YD - esp) + "H344V" + YD + "H252Z", "concreto", { stroke: "#2b2118", "stroke-width": 1 });
      T.bloco("ta", 128, YD - esp, 62, esp, "concreto", { transform: "translate(0 " + n1(e * 46) + ") rotate(" + n1(e * 38) + " 128 " + YD + ")", stroke: "#2b2118", "stroke-width": 1 });
      T.bloco("tb", 190, YD - esp, 62, esp, "concreto", { transform: "translate(0 " + n1(e * 46) + ") rotate(" + n1(-e * 38) + " 252 " + YD + ")", stroke: "#2b2118", "stroke-width": 1 });
      // o rio subindo: a altura é a força deste temporal
      var on = function (x) { return nv + (par ? 0 : Math.sin(x / 24 + t * 6) * 3 * D + Math.sin(x / 11 + t * 9) * 1.4 * D); }, pts = Array.from({ length: 34 }, function (_, i) { return [i * 11.6, on(i * 11.6)]; });
      T.cam("ri", U.linha(pts) + "L383 300H0Z", { fill: "#5a6b5a", opacity: 0.86 }); T.cam("r2", U.linha(pts) + "L383 300H0Z", { fill: "url(#pvAguaV)", opacity: 0.45 }); T.cam("es", U.linha(pts), { fill: "none", stroke: "#e6efe8", "stroke-width": 2.4, opacity: 0.8 });
      for (var j = 0; j < 46; j++) { var px = ((j * 53 + (par ? 0 : t * 330)) % 420) - 20, py = (j * 71 + (par ? 0 : t * 620)) % 260; T.lin("ch" + j, px, py, px + 5 * D, py + 13, "#cfe0e6", 1.1, { opacity: j < 46 * lim(D * 0.7, 0, 1) ? 0.55 : 0 }); }
      T.fim(); if (par || Math.random() < 0.25 * D) pos.jogar({ x: 120 + (Math.random() < 0.5 ? 0 : 124), y: nv, n: 1, lx: 16, vy: -40 * D, abre: 2, g: 200, vida: 0.5, r: 2.4, cor: ["#e9fbfa"], op: 0.7 }); pos.passo(dt);
      T2.ini(); T2.ret("p0", 12, 12, 190, 62, { class: "pv-folha", rx: 3 }); T2.txt("p1", 20, 28, "Ponte " + (s.k + 1) + " de 100", { class: "pv-t" }); T2.txt("p2", 194, 28, cai ? "caiu" : "de pé", { class: "pv-t " + (cai ? "pv-perigo" : "pv-bom"), "text-anchor": "end" });
      [["temporal", D, "#5a7f93"], ["aguenta", R, "#6b8a4e"]].forEach(function (b, i) { var y = 40 + i * 16; T2.txt("b" + i, 20, y + 9, b[0], { class: "pv-t pv-mini" }); T2.ret("c" + i, 76, y, 118, 11, { fill: "rgba(74,51,32,.18)", rx: 2 }); T2.ret("d" + i, 76, y, lim(b[1] / 2.8, 0, 1) * 118, 11, { fill: b[2], rx: 2 }); });
      // os dois sinos: o que os temporais pedem e o que as pontes aguentam
      function sino(md, dp) { var r = []; for (var i = 0; i <= 90; i++) { var x = i / 30; r.push([x, Math.exp(-0.5 * Math.pow((x - md) / dp, 2)) * Math.min(1, 0.3 / dp * 0.6 + 0.35)]); } return r; }
      T2.grafico("g", 384, 12, 206, 132, { xm: 3, ym: 1.15, curvas: [{ pts: sino(o.g, o.vs * o.g), cor: "#2f6f8f", esp: 3 }, { pts: sino(o.f, o.vr * o.f), cor: "#4f8a3a", esp: 3 }], ty: "temporais e pontes", tx: "força" });
      T2.ret("q", 384, 152, 206, 136, { class: "pv-folha", rx: 3 }); T2.txt("qt", 487, 170, o.caem.length ? o.caem.length + (o.caem.length === 1 ? " caiu" : " caíram") : "nenhuma caiu", { "text-anchor": "middle", class: "pv-t pv-g " + (o.caem.length ? "pv-perigo" : "pv-bom") });
      for (var k = 0; k < 100; k++) { var x = 393 + (k % 20) * 9.5, y = 180 + Math.floor(k / 20) * 20, c = o.D[k] > o.R[k] + 1e-9; T2.cam("k" + k, c ? "M" + n1(x) + " " + (y + 4) + "l3.6 8l3.6 -8" : "M" + n1(x) + " " + (y + 4) + "h7.4", { stroke: c ? "#c62828" : "#3f7d43", "stroke-width": n1(1.6 + o.f * 1.3), fill: "none" }); T2.cam("l" + k, "M" + n1(x + 1) + " " + (y + 5) + "v9M" + n1(x + 6.4) + " " + (y + 5) + "v9", { stroke: k === s.k ? "#d2691e" : "#7b6a52", "stroke-width": k === s.k ? 2.6 : 1.2, fill: "none" }); }
      T2.fim();
    });
    function fala() {
      var o = conta(), n = o.caem.length, mn = menor(), co = sabe.valor() === "comum", f = o.f; m.mostra(painel.querySelector("#sp45-ver"), n > 0);
      m.placar([["Pontes que caíram", n + " em 100"], ["Material gasto", fmt(f, 2) + " vezes a ponte sem folga"], ["Folga", Math.round((f - 1) * 100) + "%"]]);
      if (n >= 10) m.diz("perigo", n + " pontes no chão: sem folga, qualquer azar derruba.");
      else if (n) m.diz("alerta", (n === 1 ? "Só uma caiu" : "Só " + n + " caíram") + ". Parece pouco, até você pensar em quem estava em cima.");
      else if (f > mn + 0.3) m.diz("alerta", "Todas de pé, mas com material sobrando. Folga demais também custa: dá para baixar.");
      else m.diz("ok", "As cem pontes estão de pé, e sem exagero.");
      if (!n && co && +clima.value === 100 && Math.abs(f - mn) < 0.01) m.estrela(0, "Fator " + fmt(f, 2) + ": abaixo disso alguma ponte cai, acima só se gasta mais. Agora troque para o foguete e veja como saber mais permite folgar menos.");
      if (!n && co && +clima.value >= 130) m.estrela(1, "Clima mudando pede folga maior: é por isso que as normas são revistas de tempos em tempos.");
      if (!n && !co && f <= 1.25 && +clima.value >= 100) m.estrela(2, "Quem mede cada peça e testa tudo pode levar menos peso. Num foguete, cada quilo de folga custa caro.");
    }
    m.aoMudar(function () { s.r = Math.min(s.r, 0.99); fala(); });
  }

  // =====================================================================
  // 5.4 — Vencer o vão: viga mais alta ou pilar no meio da água?
  // Viga de 20 cm de largura, E = 25 GPa, carga espalhada q; com pilares, viga contínua.
  // =====================================================================
  function simTravessia(painel) {
    var m = V.cena(painel, {
      id: "5.4", alt: 300, fundo: ["mar", -44, 346, -46, 692],
      prancha: ["XLIV", "Do vão que cresce, do pilar que ajuda e do barco que precisa passar"],
      intro: "Afaste os apoios e veja a viga vergar: dobre o vão e a barriga fica <b>16 vezes maior</b>. A cura é uma viga mais alta ou um pilar no meio da água. " +
        "Mas tem um barco que precisa passar por baixo: ele tem 4,5 m de largura e 2,3 m de altura.",
      missao: "sem pilar no meio, vença os 12 m com a viga mais baixa que ainda respeita o limite da barriga.",
      estrelas: ["vença os 12 m com viga de 25 cm ou menos e ainda passe o barco", "com o dobro da carga, vença os 12 m sem pilar no meio e passe o barco"],
      nota: "Viga de concreto de 20 cm de largura, sem contar a trinca nem o tempo (com os anos, a barriga do concreto cresce mais). O limite é o vão dividido por 250, o usado no Brasil para a aparência. Com pilares, a viga é uma peça só, contínua. No desenho a barriga está <b>aumentada</b>; as medidas do barco são deste modelo.",
    });
    var vao = m.slider({ id: "sp54-vao", rotulo: "Distância entre as margens", nome: "Distância entre as margens, em metros", min: 3, max: 12, valor: 8, texto: function (v) { return v + " m"; } });
    var alt = m.slider({ id: "sp54-altura", rotulo: "Altura da viga", nome: "Altura da viga, em centímetros", min: 20, max: 80, passo: 5, valor: 30, texto: function (v) { return v + " cm"; } });
    var pil = m.slider({ id: "sp54-pilares", rotulo: "Pilares na água", nome: "Pilares na água", min: 0, max: 2, valor: 0, texto: function (v) { return v ? String(v) : "nenhum"; } });
    var car = m.slider({ id: "sp54-carga", rotulo: "Carga", nome: "Carga em cada metro de viga, em quilonewtons", min: 5, max: 20, passo: 5, valor: 10, texto: function (v) { return v + " kN por metro"; } });
    var barco = 0, res = "", T0 = m.tela(), T = m.tela(), Tb = m.tela(), pos = m.particulas(), T2 = m.tela(), s = {};
    m.acao({ id: "sp54-barco", rotulo: "Passar o barco" }, function () { var o = conta(); res = o.larg < 4.5 ? "largo" : o.livre < 2.3 ? "alto" : "passou"; barco = 0.001; m.som("agua"); fala(); });
    function conta() {
      var L = +vao.value, h = +alt.value / 100, n = +pil.value, q = +car.value, l = L / (n + 1), EI = 25e6 * 0.2 * h * h * h / 12, Mv = n === 0 ? [0, 0] : n === 1 ? [0, q * l * l / 8, 0] : [0, 0.1 * q * l * l, 0.1 * q * l * l, 0], o = { L: L, h: h, n: n, q: q, l: l };
      o.y = function (X) { var i = Math.min(n, Math.floor(X / l + 1e-9)), x = X - i * l, a = Mv[i], b = Mv[i + 1]; return (q * x * (l * l * l - 2 * l * x * x + x * x * x) / 24 - a * x * (l - x) * (2 * l - x) / (6 * l) - b * x * (l - x) * (l + x) / (6 * l)) / EI * 1000; };
      o.bar = 0; for (var k = 0; k <= 240; k++) o.bar = Math.max(o.bar, o.y(L * k / 240)); o.lim = l * 1000 / 250; o.mom = n === 0 ? q * L * L / 8 : n === 1 ? q * l * l / 8 : 0.1 * q * l * l; o.larg = l - (n ? 0.5 : 0); o.livre = 3.1 - h - o.bar / 1000; return o;
    }
    m.laco(function (t, dt, par) {
      var o = conta(), E = 42, YT = 120, YA = YT + 3.1 * E, L = m.suave(s, "L", o.L, dt, 0.12), h = m.suave(s, "h", o.h, dt, 0.12), k = L / o.L, X1 = 300 - L * E / 2, X2 = 300 + L * E / 2, H = h * E, am = m.suave(s, "am", 1, dt, 0.3), passa = o.bar > o.lim, esc = 0.55, tre = par ? 0 : Math.sin(t * 2) * 0.02;
      function desce(X) { var d = o.y(X) * esc; return (d > 0 ? 70 * (1 - Math.exp(-d / 70)) : d) * (1 + tre); }
      if (barco) { if (par) barco = res === "passou" ? 0.8 : 0.5; else barco = Math.min(res === "passou" ? 1.4 : 0.5, barco + dt * 0.24); if (barco >= 1.4) barco = 0; if (res !== "passou" && barco >= 0.5 && !s.bate) { s.bate = 1; if (!par) { m.som("golpe"); } } } if (barco < 0.49) s.bate = 0;
      function navio(Q) { // vem de longe, passa debaixo da ponte e chega perto
        var g = barco < 0.5 ? 0.35 + 0.65 * barco * 2 : 1 + (barco - 0.5) * 1.1, bx = (o.n === 1 ? 300 - L * E / 4 : 300), y = YA - (1 - Math.min(1, g)) * 86 + Math.max(0, g - 1) * 80 + (par ? 0 : Math.sin(t * 2.2) * 1.5), w = 4.5 * E * g, a = 2.3 * E * g, op = barco > 1.15 ? lim((1.4 - barco) * 4, 0, 1) : 1, G = { opacity: op }, tr = s.bate && res !== "passou" ? { transform: "rotate(" + n1(res === "largo" ? 3 : -3) + " " + n1(bx) + " " + n1(y) + ")" } : { transform: "" };
        Object.assign(G, tr); Q.sombra("ns", bx, y + 4, w * 0.55, 7 * g, 0.4 * op);
        Q.forma("nc", "M" + n1(bx - w / 2) + " " + n1(y - 0.36 * a) + "H" + n1(bx + w / 2) + "L" + n1(bx + w * 0.36) + " " + n1(y + 4 * g) + "H" + n1(bx - w * 0.36) + "Z", "madeira", Object.assign({ stroke: "#2b1a0c", "stroke-width": 1.4 }, G));
        Q.bloco("nb", bx - w * 0.29, y - a * 0.88, w * 0.58, a * 0.53, "madeirape", Object.assign({ stroke: "#2b1a0c", "stroke-width": 1 }, G)); Q.bloco("nt", bx - w * 0.34, y - a, w * 0.68, a * 0.13, "telha", Object.assign({ stroke: "#2b1a0c", "stroke-width": 1 }, G));
        [-0.17, 0, 0.17].forEach(function (f, i) { Q.ret("nj" + i, bx + f * w - 7 * g, y - a * 0.76, 14 * g, 15 * g, Object.assign({ fill: "#ffd98a", stroke: "#2b1a0c", "stroke-width": 1 }, G)); });
      }
      T0.ini(); if (barco && barco < 0.62) navio(T0); T0.fim();
      T.ini();
      [[-10, X1 + 10], [610, X2 - 10]].forEach(function (b, i) { var x = Math.min(b[0], b[1]), w = Math.abs(b[1] - b[0]); T.bloco("mg" + i, x, YT + H + 2, w, 200, "muro"); T.bloco("mc" + i, x - 3, YT + H - 1, w + 6, 8, "pedra"); if (w > 40) T.ret("gr" + i, x, YT - 1, i ? w - 24 : w - 24, H + 1, { fill: "#6f7f45", x: i ? x + 24 : x }); });
      for (var p = 1; p <= o.n; p++) { var px = X1 + (X2 - X1) * p / (o.n + 1); T.bloco("pl" + p, px - 10, YT + H, 20, 196, "pedra", { stroke: "#2b2118", "stroke-width": 1 }); T.bloco("pc" + p, px - 16, YT + H - 1, 32, 8, "concreto"); T.cam("pe" + p, "M" + n1(px - 20) + " " + n1(YA + 2) + "q10 -5 20 0t20 0", { stroke: "#eafaf8", "stroke-width": 2, fill: "none", opacity: 0.8 }); }
      var a = [], b = []; for (var i = 0; i <= 72; i++) { var X = o.L * i / 72, xx = X1 + X * E * k, yy = YT + desce(X); a.push([xx, yy]); b.unshift([xx, yy + H]); } a.unshift([X1 - 15, YT]); a.push([X2 + 15, YT]); b.unshift([X2 + 15, YT + H]); b.push([X1 - 15, YT + H]);
      T.forma("vg", U.linha(a.concat(b)) + "Z", "concreto", { stroke: "#2b2118", "stroke-width": 1.4 });
      // vermelho onde a barriga passou do limite
      T.cam("ve", U.linha(b), { fill: "none", stroke: passa ? "#d32f2f" : "#3f8f5a", "stroke-width": 3.4, opacity: 0.85 });
      // sacos: a carga em cada metro
      var filas = Math.round(o.q / 5), ns = Math.max(3, Math.floor((X2 - X1) / 27)); for (var f = 0; f < filas; f++) for (var c = 0; c < ns; c++) { var u = (c + 0.5) / ns; T.img("s" + f + "_" + c, "saco", X1 + (X2 - X1) * u - 15, YT + desce(o.L * u) - 22 - f * 16, 30, 26); }
      T.lin("nv", X1, YT + H + 1, X2, YT + H + 1, "#fff8e6", 1.8, { "stroke-dasharray": "6 5" });
      T.fim();
      Tb.ini(); if (barco >= 0.62) navio(Tb); Tb.fim();
      if (s.bate && !par && Math.random() < 0.3 && res !== "passou") pos.jogar({ x: 300, y: YA - 60, n: 2, lx: 120, vy: -40, abre: 3, g: 200, vida: 0.7, r: 2.4, cor: ["#8a6a3a", "#c9b28a"], op: 0.9 }); pos.passo(dt);
      T2.ini(); T2.ret("q", 12, 10, 178, 60, { class: "pv-folha", rx: 3 }); T2.txt("q1", 20, 27, "barriga " + fmt(o.bar, o.bar < 10 ? 1 : 0) + " mm", { class: "pv-t " + (passa ? "pv-perigo" : "pv-bom") }); 
      T2.ret("q3", 20, 36, 162, 12, { fill: "rgba(74,51,32,.18)", rx: 2 }); T2.ret("q4", 20, 36, lim(o.bar / o.lim / 2, 0.005, 1) * 162, 12, { fill: passa ? "#c62828" : "#3f8f5a", rx: 2 }); T2.lin("q5", 101, 32, 101, 52, "#2b1a0c", 2); T2.txt("q6", 101, 64, "limite: " + fmt(o.lim, 0) + " mm", { class: "pv-t pv-mini", "text-anchor": "middle" });
      T2.cota("ct", X1, 288, X1 + (X2 - X1) / (o.n + 1), 288); T2.txt("cv", X1 + (X2 - X1) / (o.n + 1) / 2, 281, fmt(o.l, o.l % 1 ? 1 : 0) + " m", { class: "pv-t", "text-anchor": "middle" }); T2.fim();
    });
    var ch0 = "";
    function fala() {
      var o = conta(), passa = o.bar > o.lim;
      m.placar([["Barriga", fmt(o.bar, o.bar < 10 ? 1 : 0) + " de " + fmt(o.lim, 0) + " mm"], ["Maior momento", fmt(o.mom, 0) + " kN·m"], ["Passagem livre", fmt(Math.max(0, o.larg), 1) + " m por " + fmt(o.livre, 2) + " m de altura"]]);
      if (res === "largo") m.diz("perigo", "O barco bateu: entre os apoios só cabem " + fmt(o.larg, 1) + " m, e ele tem 4,5 m de largura.");
      else if (res === "alto") m.diz("perigo", "O teto do barco bateu na viga: sobram " + fmt(o.livre, 2) + " m de altura, e ele precisa de 2,30 m.");
      else if (passa) m.diz(o.bar > 2 * o.lim ? "perigo" : "alerta", "A barriga passou do limite: " + fmt(o.bar, 0) + " mm, quando o vão aceita " + fmt(o.lim, 0) + ". Suba a viga ou ponha um pilar.");
      else if (res === "passou") m.diz("ok", "O barco passou, e a viga está dentro do limite.");
      else m.diz("ok", o.bar < o.lim * 0.35 ? "Quase não verga. Dá até para usar uma viga mais baixa." : "Dentro do limite: ninguém vê a barriga nem estranha o piso.");
      if (o.L === 12 && Math.round(o.h * 100) === 55 && !o.n && o.q === 10) m.estrela(0, "55 cm! Com 50 cm a barriga já passa. Repare: 12 m dividido por 55 cm dá perto de 22; muita gente de obra começa a conta de cabeça com um décimo a um doze avos do vão, por segurança.");
      if (!passa && res === "passou" && o.L === 12 && o.h < 0.251) m.estrela(1, "Um pilar corta o vão pela metade, e a viga pode ter menos da metade da altura. O preço é uma obra dentro da água.");
      if (!passa && res === "passou" && o.L === 12 && !o.n && o.q >= 20) m.estrela(2, "Viga alta rouba a passagem de baixo. Toda ponte sobre rio navegável vive essa briga.");
    }
    m.aoMudar(function () { var c = [vao.value, alt.value, pil.value, car.value].join(); if (c !== ch0) { ch0 = c; if (res) { res = ""; barco = 0; } } fala(); });
  }

  // =====================================================================
  // 5.5 — A multidão, o peso da ponte e o ritmo dos pulos
  // =====================================================================
  var PAS = { pedra: [400, 9, 1500, "pedra"], concreto: [175, 6, 500, "concreto"], aco: [40, 4.5, 200, "aço"], madeira: [25, 5, 165, "madeira"] }; // peso (kN), ritmo próprio vazia (por segundo), quanto aguenta de gente (kN)
  function simPulos(painel) {
    var m = V.cena(painel, {
      id: "5.5", alt: 300, fundo: ["cidade-baia", -26, 300],
      prancha: ["XLV", "Do peso que fica, do peso que vai embora e do pulo no ritmo errado"],
      intro: "Toda ponte carrega o próprio corpo (a <b>carga morta</b>, que nunca sai) e quem passa por cima (a <b>carga viva</b>). Troque o material, chame a multidão e faça todo mundo pular. " +
        "Se o ritmo dos pulos casa com o ritmo da ponte, ela embala.",
      missao: "ache uma passarela em que a multidão, parada, pesa mais que a própria ponte.",
      estrelas: ["ache o ritmo de pulo que derruba a passarela de aço com 60 pessoas ou menos", "com a mesma gente e no mesmo ritmo, salve a passarela"],
      nota: "Passarela de 10 m por 2 m, com 75 kg por pessoa. Pesos próprios, ritmos, resistências e a força do pulo (fora do ritmo, cerca do dobro do peso) são valores redondos <b>deste modelo</b>. A gente em cima deixa a ponte mais pesada e o balanço mais lento, como na vida real.",
    });
    var mat = m.escolha({ id: "sp55-mat", nome: "Passarela de", valor: "concreto", opcoes: [["pedra", "Pedra"], ["concreto", "Concreto"], ["aco", "Aço"], ["madeira", "Madeira"]] });
    var gente = m.slider({ id: "sp55-gente", rotulo: "Multidão", nome: "Número de pessoas na passarela", min: 0, max: 100, passo: 5, valor: 30, texto: function (v) { return v + " pessoas"; } });
    var pula = m.chave({ id: "sp55-pula", rotulo: "Todo mundo pulando junto" });
    var amo = m.chave({ id: "sp55-amortecedor", rotulo: "Amortecedores embaixo" });
    var ritmo = m.slider({ id: "sp55-ritmo", rotulo: "Ritmo", nome: "Pulos por segundo", min: 1, max: 4, passo: 0.1, valor: 1.6, texto: function (v) { return fmt(v, 1) + " pulos por segundo"; } });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { fase: 0, am: 0, q: 0 }, caiu0 = "";
    function conta() { var k = mat.valor(), P = PAS[k], n = +gente.value, o = { k: k, P: P, morta: P[0], n: n, viva: n * 0.75, pulo: pula.ligado() && n > 0 }; o.f = P[1] * Math.sqrt(P[0] / (P[0] + o.viva)); var r = +ritmo.value / o.f, z = amo.ligado() ? 0.3 : 0.1; o.D = 1 / Math.hypot(1 - r * r, 2 * z * r); o.max = o.pulo ? o.viva * (1 + o.D) : o.viva; o.cai = o.max > P[2]; return o; }
    m.laco(function (t, dt, par) {
      var o = conta(), Y = 150, X1 = 74, X2 = 526, esp = { pedra: 16, concreto: 24, aco: 11, madeira: 13 }[o.k], est = lim(o.viva / o.morta * 9, 0, 17), alvo = o.pulo ? lim(o.viva / o.morta * 5 * o.D, 0, 34) : 0;
      if (par) { s.am = alvo; s.fase = Math.PI / 2; s.q = o.cai ? 1 : 0; } else { s.fase += dt * 2 * Math.PI * +ritmo.value * 0.6; s.am += (alvo - s.am) * (1 - Math.exp(-dt / (alvo > s.am ? 1.1 : 0.4))); if (o.cai && (o.pulo ? s.am > alvo * 0.8 : true)) { if (!s.q) { m.som("queda"); pos.jogar({ x: 300, y: Y + 30, n: 34, lx: 200, vy: -60, abre: 3, g: 90, vida: 1.4, r: 7, incha: 16, cor: ["#b9b2a4", "#8f8878"], op: 0.5 }); } s.q = Math.min(1, s.q + dt * 1.8); } else if (!o.cai) s.q = 0; }
      var bal = s.am * Math.sin(s.fase), q = s.q * s.q, est2 = m.suave(s, "es", est, dt, 0.15);
      function y(u) { var v = Y + (est2 + bal) * Math.sin(Math.PI * u) * (1 - q); return v + q * 96 * (1 - Math.abs(2 * u - 1)); } function x(u) { return X1 + (X2 - X1) * u; }
      T.ini();
      [[-10, X1 + 22], [X2 - 22, 610]].forEach(function (b, i) { T.bloco("mg" + i, b[0], Y + esp / 2 + 2, b[1] - b[0], 170, "muro"); T.bloco("mc" + i, b[0] - 4, Y + esp / 2 - 1, b[1] - b[0] + 8, 9, "pedra"); });
      if (o.k === "pedra" && !o.cai) T.forma("ar", "M" + (X1 + 20) + " " + (Y + 104) + "Q300 " + (Y + 12) + " " + (X2 - 20) + " " + (Y + 104) + "V" + Y + "H" + (X1 + 20) + "Z", "pedra", { stroke: "#2b2118", "stroke-width": 1.4 });
      if (o.k === "aco") { var N = 12; for (var j = 0; j < N; j++) { var u0 = 0.05 + j * 0.9 / N, u1 = u0 + 0.9 / N, um = (u0 + u1) / 2; T.cam("tr" + j, "M" + n1(x(u0)) + " " + n1(y(u0) + 5) + "L" + n1(x(um)) + " " + n1(y(um) + 32) + "L" + n1(x(u1)) + " " + n1(y(u1) + 5), { fill: "none", stroke: "#4f5b63", "stroke-width": 4 }); } T.cam("ba", U.linha(Array.from({ length: 25 }, function (_, i) { var u = 0.0875 + i / 24 * 0.825; return [x(u), y(u) + 32]; })), { fill: "none", stroke: "#4f5b63", "stroke-width": 5 }); }
      if (o.k === "madeira") [0.25, 0.75].forEach(function (u, i) { T.lin("es" + i, i ? X2 - 20 : X1 + 20, Y + 74, x(u), y(u) + 5, "#5d3d1e", 9); });
      if (amo.ligado()) [0.3, 0.5, 0.7].forEach(function (u, i) { var yy = y(u) + esp / 2 + (o.k === "aco" ? 26 : o.k === "pedra" ? 12 : 2); T.bloco("a" + i, x(u) - 13, yy + 16, 26, 14, "ferro"); T.cam("am" + i, "M" + n1(x(u)) + " " + n1(yy) + "l-6 3l12 3l-12 3l12 3l-6 3", { stroke: "#e0a02a", "stroke-width": 2.6, fill: "none" }); });
      var a = [], b = []; for (var i = 0; i <= 48; i++) { var u = i / 48; a.push([x(u) + (i ? i === 48 ? 26 : 0 : -26), y(u) - esp / 2]); b.unshift([x(u) + (i ? i === 48 ? 26 : 0 : -26), y(u) + esp / 2]); }
      T.forma("pi", U.linha(a.concat(b)) + "Z", { pedra: "pedra", concreto: "concreto", aco: "aco", madeira: "viga" }[o.k], { stroke: "#2b2118", "stroke-width": 1.4 });
      for (var k = 0; k < o.n; k++) { var ff = k * 2 % 3, uu = 0.05 + 0.9 * (k + 0.5) / o.n, al = 54 - o.n * 0.2 + k * 7 % 6, pl = o.pulo && !o.cai ? Math.max(0, Math.cos(s.fase)) * 15 : 0, px = x(uu), py = y(uu) - esp / 2 + 2 - (2 - ff) * 3 - pl; if (par && o.pulo && !o.cai) py -= 6; T.img("g" + k, "obr-g" + (k * 5 % 6 + 1), px - al * 0.42, py - al, al * 0.84, al, { opacity: q > 0.6 ? 0.9 : 1, transform: (k % 2 ? "translate(" + n1(px * 2) + " 0) scale(-1 1)" : "") + (q ? " rotate(" + n1((k * 37 % 60 - 30) * q) + " " + n1(px) + " " + n1(py) + ")" : "") }); }
      // guarda-corpo na frente
      T.cam("gc", U.linha(a.map(function (p) { return [p[0], p[1] - 15]; })), { fill: "none", stroke: "#3a2a1a", "stroke-width": 2, opacity: 0.85 }); for (i = 0; i <= 12; i++) { var g = a[i * 4]; T.lin("gp" + i, g[0], g[1] - 15, g[0], g[1], "#3a2a1a", 1.6, { opacity: 0.85 }); }
      T.fim(); pos.passo(dt);
      T2.ini(); T2.ret("q", 60, 252, 480, 38, { class: "pv-folha", rx: 3 }); var tot = o.morta + o.viva, w = 464 * o.morta / tot; T2.ret("b0", 68, 260, w, 22, { fill: "#7f7a6d" }); T2.ret("b1", 68 + w, 260, 464 - w, 22, { fill: "#d98427" });
      if (w > 96) T2.txt("t0", 68 + w / 2, 276, "ponte " + Math.round(100 * o.morta / tot) + "%", { "text-anchor": "middle", class: "pv-t pv-claro" }); if (464 - w > 84) T2.txt("t1", 68 + w + (464 - w) / 2, 276, "gente " + Math.round(100 * o.viva / tot) + "%", { "text-anchor": "middle", class: "pv-t" });
      if (o.pulo) { T2.ret("r", 12, 10, 206, 62, { class: "pv-folha", rx: 3 }); [["pulos", +ritmo.value, "#c75b12"], ["ponte", o.f, "#0b6fa5"]].forEach(function (c, i) { var y0 = 30 + i * 28; T2.txt("rt" + i, 20, y0 + 4, c[0], { class: "pv-t pv-mini" }); T2.lin("rl" + i, 60, y0, 208, y0, "rgba(74,51,32,.4)", 2); for (var z = 0; z < 24; z++) { var pp = 60 + (z + (par ? 0 : 1 - (s.fase / 2 / Math.PI * c[1] / +ritmo.value) % 1)) * 62 / c[1]; T2.lin("rz" + i + "_" + z, Math.min(208, pp), y0 - 8, Math.min(208, pp), y0 + 8, c[2], 3, { opacity: pp < 208 ? 1 : 0 }); } }); }
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(), fr = o.viva / (o.viva + o.morta), ch = o.n + "|" + ritmo.value; m.mostra(ritmo, pula.ligado()); m.mostra(amo.el || painel.querySelector("#sp55-amortecedor"), true);
      m.placar([["Carga morta (a ponte)", o.morta + " kN"], ["Carga viva (a gente)", fmt(o.viva, 0) + " kN"], o.pulo ? ["Batida dos pulos", fmt(o.max, 0) + " de " + o.P[2] + " kN"] : ["A multidão é", Math.round(fr * 100) + "% do total"]]);
      if (!o.n) m.diz("ok", "Ponte vazia: ela só carrega a si mesma.");
      else if (o.cai) m.diz("perigo", o.D > 2.5 ? "Caiu! Os pulos entraram no ritmo da ponte, e cada um empurrou na hora certa, como quem embala um balanço." : "Caiu: a batida dos pulos passou do que esta passarela aguenta.");
      else if (o.pulo && o.D > 2.2 && o.viva / o.morta > 0.2) m.diz("alerta", "Está embalando: o ritmo dos pulos está perto do ritmo da ponte.");
      else if (o.pulo) m.diz(fr < 0.2 ? "ok" : "alerta", fr < 0.2 ? "Todo mundo pula e a ponte pesada nem liga." : "Os pulos batem com cerca do dobro do peso, mas fora do ritmo da ponte.");
      else if (o.viva > o.morta) m.diz("alerta", "A multidão pesa mais que a ponte! Cada pessoa que entra muda muito a conta desta passarela leve.");
      else m.diz("ok", fr < 0.2 ? "A ponte mal percebe a multidão: quase tudo o que ela carrega é o próprio corpo." : "A ponte ainda pesa mais, mas a gente já conta bastante.");
      if (o.viva > o.morta && !o.pulo) m.estrela(0, "Ponte leve, multidão pesada: " + fmt(o.viva, 0) + " kN de gente contra " + o.morta + " de ponte. Na de pedra, nem cheia a gente passa de um sexto.");
      if (o.pulo && o.k === "aco" && o.cai && o.n <= 60) { caiu0 = ch; m.estrela(1, "Por isso soldados quebram a marcha ao cruzar uma passarela."); }
      if (o.pulo && o.k === "aco" && !o.cai && amo.ligado() && caiu0 === ch) m.estrela(2, "O amortecedor engole a energia de cada pulo antes de ela se somar à do próximo.");
    });
  }

  V.registrar({ "4.5": simTemporais, "5.4": simTravessia, "5.5": simPulos });
})();
