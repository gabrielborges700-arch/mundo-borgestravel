/**
 * vivos/reino-1.js — Vilarejo da Alvenaria, segunda geração
 * 1.1 Esmague o pilar (carga, material, grossura e altura) · 1.5 Corrida da obra
 * (duas obras lado a lado) · 1.6 O concreto que se cura (a trinca que vaza).
 * Peças: palco-vivo.js (carregado antes). O antigo volta se esta linha sair do index.html.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 1.1 — O pilar de teste: esmaga ou flamba?
  // =====================================================================
  function simPilar(painel) {
    var m = V.cena(painel, {
      id: "1.1", alt: 300, fundo: ["canteiro", 0, 300],
      prancha: ["IX", "Do pilar de teste, dos paletes empilhados e das duas maneiras de cair"],
      intro: "Empilhe tijolos em cima do pilar até ele ceder. Quem aguenta mais: alvenaria, concreto ou madeira? Depois mexa na <b>grossura</b> e na <b>altura</b>: " +
        "um pilar gordo cai <b>esmagado</b>, mas um pilar fino e comprido entorta de lado antes disso (é a <b>flambagem</b>).",
      missao: "sustente 60 tf ou mais e ainda com folga (até 60% do que o pilar aguenta).",
      estrelas: ["faça um pilar cair por flambagem, sem ser esmagado", "segure 100 tf ou mais com um pilar de madeira"],
      nota: "Com 30 cm de grossura, a alvenaria deste teste aguenta 40 tf, a madeira 80 e o concreto 120: são valores <b>deste modelo</b> (cerca de 4, 9 e 13 MPa). " +
        "O esmagamento cresce com a área do pilar. A flambagem usa a conta de Euler, π²·E·I ÷ altura², com E de 4, 12 e 25 GPa. " +
        "tf é tonelada-força: o peso de 1 tonelada, uns 9,81 kN. Num pilar de verdade entram ainda norma, armadura e excentricidade.",
    });
    var MAT = { alvenaria: { nome: "Alvenaria", s: 40, E: 4, mat: "tijolo", pre: "a alvenaria" }, concreto: { nome: "Concreto", s: 120, E: 25, mat: "concreto", pre: "o concreto" }, madeira: { nome: "Madeira", s: 80, E: 12, mat: "madeirape", pre: "a madeira" } };
    var mat = m.escolha({ id: "botoes-material", nome: "Material do pilar", valor: "alvenaria", opcoes: [["alvenaria", "Alvenaria"], ["concreto", "Concreto"], ["madeira", "Madeira"]] });
    var carga = m.slider({ id: "slider-carga", rotulo: "Carga em cima", nome: "Carga em cima do pilar, em toneladas-força", min: 10, max: 150, valor: 30, texto: function (v) { return v + " tf (≈ " + Math.round(v * 9.81) + " kN)"; } });
    var gros = m.slider({ id: "sr11-grossura", rotulo: "Grossura do pilar", nome: "Lado do pilar quadrado, em centímetros", min: 15, max: 45, valor: 30, texto: function (v) { return v + " × " + v + " cm"; } });
    var alt = m.slider({ id: "sr11-altura", rotulo: "Altura do pilar", nome: "Altura do pilar, em metros", min: 2, max: 8, passo: 0.5, valor: 3, texto: function (v) { return fmt(v, 1) + " m"; } });
    var CH = 266, CX = 262, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { cai: 0 }, caiu = false;

    function conta() {
      var M = MAT[mat.valor()], c = +carga.value, a = +gros.value, h = +alt.value;
      var esmaga = M.s * a * a / 900, I = Math.pow(a / 100, 4) / 12, flamba = Math.PI * Math.PI * M.E * 1e6 * I / (h * h) / 9.81; // tf
      var max = Math.min(esmaga, flamba);
      return { M: M, c: c, a: a, h: h, esmaga: esmaga, flamba: flamba, max: max, uso: c / max, cai: c > max, modo: flamba < esmaga ? "flamba" : "esmaga" };
    }
    m.laco(function (t, dt, par) {
      var o = conta();
      m.suave(s, "h", 40 + o.h * 14, dt); m.suave(s, "a", o.a * 1.55, dt); m.suave(s, "c", o.c / 10, dt, 0.25);
      if (o.cai && !caiu) { caiu = true; s.v = 0; if (!par) { m.som(o.M.nome === "Madeira" ? "estalo" : "queda"); } }
      if (!o.cai && caiu) { caiu = false; s.cai = 0; }
      if (o.cai && s.cai < 1) {
        if (par) s.cai = 1; else { s.v += dt * 5; s.cai = Math.min(1, s.cai + s.v * dt); if (s.cai >= 1) pos.jogar({ x: CX, y: CH - 6, n: 34, lx: 150, vy: -70, abre: 3, g: 90, vida: 1.6, r: 9, incha: 14, cor: ["#c9b59a", "#a98f73", "#d8c8b0"], op: 0.55 }); }
      }
      var q = s.cai, uso = Math.min(o.uso, 1), W = s.a, H = s.h, topo = CH - H * (1 - q * 0.86);
      var barriga = o.modo === "flamba" ? Math.pow(uso, 3) * 16 * (1 - q) + q * 60 : 0, incha = o.modo === "esmaga" ? Math.pow(uso, 2) * 4 + q * 30 : 0;
      T.ini();
      T.sombra("so", CX, CH + 4, 120, 9);
      T.bloco("ba", CX - W / 2 - 14, CH - 6, W + 28, 12, "concretofrio");
      // o pilar: engorda quando é esmagado, faz barriga de lado quando flamba
      var e = [], d = [], n = 12;
      for (var i = 0; i <= n; i++) { var u = i / n, y = CH - 6 - (CH - 6 - topo) * u, b = Math.sin(Math.PI * u); e.push([CX - W / 2 - incha * b + barriga * b, y]); d.unshift([CX + W / 2 + incha * b + barriga * b, y]); }
      T.forma("pi", U.linha(e.concat(d)) + "Z", o.M.mat, null, true);
      if (o.M.mat === "concreto") T.cam("ar", "M" + n1(CX - W * 0.32 + barriga * 0.7) + " " + n1(CH - 8) + "V" + n1(topo + 2) + "M" + n1(CX + W * 0.32 + barriga * 0.7) + " " + n1(CH - 8) + "V" + n1(topo + 2), { stroke: "#6d3a1c", "stroke-width": 1.6, "stroke-dasharray": "7 5", opacity: 0.45, fill: "none" });
      // trincas: nascem quando passa da metade do que aguenta
      var r = U.sorteio(7), k = lim((uso - 0.5) / 0.5, 0, 1), tr = "";
      for (i = 0; i < 9; i++) { var x0 = CX + (r() - 0.5) * W * 0.8, y0 = CH - 10 - r() * (CH - topo - 16), L = (8 + r() * 26) * k * (H / 90), z = (r() - 0.5) * 8; if (i / 9 < k) tr += "M" + n1(x0 + barriga * 0.7) + " " + n1(y0) + "l" + n1(z) + " " + n1(-L / 2) + "l" + n1(-z * 1.3) + " " + n1(-L / 2); }
      T.cam("tr", tr || "M0 0", { fill: "none", stroke: "#24120a", "stroke-width": n1(1 + k * 1.6), "stroke-linecap": "round", opacity: 0.9 });
      // a mesa e os paletes: cada palete são 10 tf
      var gira = q * (o.modo === "flamba" ? 13 : 5), rot = "rotate(" + n1(gira) + " " + CX + " " + n1(topo) + ")", mesaL = 224;
      T.bloco("me", CX - mesaL / 2, topo - 11, mesaL, 11, "viga", { transform: rot });
      for (i = 0; i < 15; i++) {
        var f = lim(s.c - i, 0, 1); if (f <= 0.02) continue;
        var col = [2, 1, 3, 0, 4][i % 5], lin = Math.floor(i / 5), px = CX - 108 + col * 43.5 + lin * 0, py = topo - 11 - (lin + 1) * 33;
        var solta = f < 1 && !par ? (1 - f) * -26 : 0;
        T.img("p" + i, "carga", px, py + (1 - f) * 33 * (par ? 1 : 0) + solta, 42, par ? 33 * f : 33, { transform: rot, opacity: par ? 1 : lim(f * 1.6, 0, 1) });
      }
      T.fim();
      pos.passo(dt);
      T2.ini();
      T2.seta("s1", CX, topo - 11 - Math.ceil(s.c / 5) * 33 - 30, CX, topo - 11 - Math.ceil(s.c / 5) * 33 - 4, V.FORCA, 4 + s.c * 0.55);
      T2.cota("co", CX - 142, CH - 6, CX - 142, CH - 6 - H); T2.txt("ct", CX - 150, CH - H / 2, fmt(o.h, 1) + " m", { "text-anchor": "end" });
      // termômetro do quanto está sendo usado
      var gx = 520, gy = 70, gh = 160, v = lim(o.uso, 0, 1.25) / 1.25; m.suave(s, "g", v, dt);
      T2.ret("g0", gx, gy, 24, gh, { class: "pv-folha", rx: 4 });
      T2.ret("g1", gx + 3, gy + gh - 3 - (gh - 6) * s.g, 18, (gh - 6) * s.g, { fill: o.uso > 1 ? "#c62828" : o.uso > 0.6 ? "#d9a02a" : "#4f8a3b", rx: 2 });
      T2.lin("g2", gx - 6, gy + gh - 3 - (gh - 6) / 1.25, gx + 30, gy + gh - 3 - (gh - 6) / 1.25, "#c62828", 2.6);
      T2.txt("g3", gx + 12, gy - 8, Math.round(o.uso * 100) + "%", { "text-anchor": "middle", class: "pv-t" + (o.cai ? " pv-perigo" : "") });
      T2.txt("g4", gx - 10, gy + gh - 3 - (gh - 6) / 1.25 + 5, "limite", { "text-anchor": "end", class: "pv-t" });
      if (o.cai) T2.txt("av", CX, 26, o.modo === "flamba" ? "Entortou: flambagem!" : "Esmagado!", { "text-anchor": "middle", class: "pv-t pv-g pv-perigo" });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta();
      m.placar([["Este pilar aguenta", Math.floor(o.max) + " tf (≈ " + Math.round(o.max * 9.81) + " kN)"], ["Esmaga com", Math.round(o.esmaga) + " tf"], ["Flamba com", o.flamba > 999 ? "mais de 999 tf" : Math.round(o.flamba) + " tf"]]);
      if (o.cai) m.diz("perigo", o.modo === "flamba" ? "Colapso por flambagem! Fino e comprido demais, o pilar entortou de lado antes de " + o.M.pre + " esmagar." : "Colapso! " + o.c + " tf esmagaram " + o.M.pre + ". Engrosse o pilar ou troque o material.");
      else if (o.uso > 0.6) m.diz("alerta", "Ainda de pé, mas sem margem: já aparecem trincas, e nenhum engenheiro assinaria esse projeto.");
      else m.diz("ok", "Pilar seguro, com margem: só " + Math.round(o.uso * 100) + "% do que ele aguenta.");
      if (!o.cai && o.c >= 60 && o.uso <= 0.6) m.estrela(0, "Aguentar não basta: o projeto guarda uma sobra para o que ninguém previu.");
      if (o.cai && o.modo === "flamba") m.estrela(1, "Dobrar a altura divide por quatro a carga de flambagem. Por isso pilar fino não pode ser comprido.");
      if (!o.cai && o.M.nome === "Madeira" && o.c >= 100) m.estrela(2, "Com mais área, cada centímetro quadrado de madeira recebe menos força.");
    });
  }

  // =====================================================================
  // 1.5 — Corrida da obra: moldada no local × pré-fabricada
  // =====================================================================
  function simCorrida(painel) {
    var m = V.cena(painel, {
      id: "1.5", alt: 300, fundo: ["canteiro", 0, 300],
      prancha: ["XIII", "Da corrida entre a obra feita no lugar e a obra que chega pronta em caminhões"],
      intro: "Duas equipes começam no mesmo dia. A da esquerda <b>molda cada andar no local</b> (forma, ferro, concreto e espera). A da direita passa semanas parada, " +
        "enquanto a <b>fábrica</b> prepara as peças, e depois encaixa um andar por dia. Aperte o botão e veja quem chega primeiro. E se chover?",
      missao: "com 10 andares, faça a pré-fabricada ficar pronta em até 40 dias.",
      estrelas: ["ache um prédio em que as duas equipes terminam empatadas", "faça a obra moldada no local ganhar da pré-fabricada"],
      nota: "Os ritmos são <b>deste modelo</b>: 6 dias de trabalho por andar moldado no local, 1 dia por andar pré-fabricado depois da fábrica. " +
        "Dia de chuva para as duas equipes no canteiro, mas não para a fábrica, que é coberta. Depois de pronto, o prédio recebe uma família a cada 5 dias. Numa obra de verdade, a fundação costuma andar enquanto a fábrica trabalha.",
    });
    var and = m.slider({ id: "sr15-andares", rotulo: "Andares do prédio", nome: "Número de andares do prédio", min: 2, max: 12, valor: 10, texto: function (v) { return v + " andares"; } });
    var chuva = m.slider({ id: "sr15-chuva", rotulo: "Dias de chuva por mês", nome: "Dias de chuva por mês", min: 0, max: 15, valor: 3, texto: function (v) { return v + (v === 1 ? " dia" : " dias"); } });
    var fab = m.slider({ id: "sr15-fabrica", rotulo: "Tempo da fábrica", nome: "Dias que a fábrica leva para preparar as peças", min: 5, max: 40, valor: 30, texto: function (v) { return v + " dias"; } });
    var dia = m.slider({ id: "sr15-dia", rotulo: "Dia da obra", nome: "Dia da obra que você está vendo", min: 0, max: 144, valor: 34, texto: function (v) { return "dia " + v; } });
    var tocando = false;
    var bot = m.acao({ id: "sr15-comecar", rotulo: "▶ Começar a corrida" }, function () {
      if (m.parado()) { dia.value = Math.ceil(Math.max(conta().tl, conta().tp)); avisa(); return; }
      tocando = !tocando; if (tocando) { s.d = conta().d >= Math.max(conta().tl, conta().tp) - 0.5 ? 0 : conta().d; m.som("carroca"); } bot.innerHTML = tocando ? "❚❚ Parar" : "▶ Começar a corrida";
    });
    function avisa() { dia.dispatchEvent(new Event("input", { bubbles: true })); }
    dia.addEventListener("pointerdown", function () { if (tocando) { tocando = false; bot.innerHTML = "▶ Começar a corrida"; } });
    var gC = V.util; void gC;
    var im = m.fundo.querySelector("image"), cinza = im ? im.cloneNode(false) : null;
    if (cinza) { cinza.setAttribute("href", window.cenasReais.fundo("canteiro-chuva")); cinza.setAttribute("opacity", 0); m.fundo.appendChild(cinza); }
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = {}, CH = 262, ultE = -1, ultD = -1;

    function conta() {
      var A = +and.value, c = +chuva.value, f = +fab.value, d = +dia.value, freia = 1 / (1 - c / 30);
      return { A: A, c: c, f: f, d: d, dl: 6 * freia, dp: freia, tl: A * 6 * freia, tp: f + A * freia };
    }
    function mora(n) { return n ? ", " + n + (n === 1 ? " família" : " famílias") : ""; }
    function chove(o, d) { return o.c > 0 && (Math.floor(d) * 7 + 3) % 30 < o.c; }
    function predio(k, x, W, feitos, A, pre, cor, fam) { // fam: quantos andares já têm morador
      var hA = Math.min(18.5, 196 / A), n = Math.floor(feitos + 1e-6), resto = feitos - n;
      T.sombra(k + "so", x + W / 2, CH + 3, W * 0.62, 8);
      T.bloco(k + "f", x - 6, CH - 5, W + 12, 9, "concretofrio");
      for (var i = 0; i < A; i++) {
        var y = CH - 5 - (i + 1) * hA;
        if (i >= n) { T.ret(k + "g" + i, x, y, W, hA, { fill: "rgba(255,250,235,.16)", stroke: "#fff6df", "stroke-width": 1, "stroke-dasharray": "4 4" }); }
        if (i > n || (i === n && resto < 0.02)) continue;
        var parte = i < n ? 1 : resto;
        if (pre) {
          // o andar vem inteiro, no cabo do guindaste
          var yy = i < n ? y : y - (1 - parte) * 46;
          T.bloco(k + "l" + i, x, yy + 1, W, hA - 1.5, "concreto");
          for (var j = 0; j < 4; j++) T.ret(k + "v" + i + "_" + j, x + 8 + j * (W - 12) / 4, yy + hA * 0.25, (W - 12) / 4 - 7, hA * 0.5, { class: "pv-m pv-vidro" });
          if (i === n) { T.lin(k + "cabo", x + W / 2, 30, x + W / 2, yy - 12, "#2b2b2b", 1.4); T.cam(k + "lin", "M" + (x + 10) + " " + n1(yy) + "L" + (x + W / 2) + " " + n1(yy - 12) + "L" + (x + W - 10) + " " + n1(yy), { fill: "none", stroke: "#2b2b2b", "stroke-width": 1.1 }); }
        } else {
          // pilares, depois a laje, depois a parede de tijolo
          var pil = lim(parte / 0.35, 0, 1), laje = lim((parte - 0.3) / 0.3, 0, 1), par2 = lim((parte - 0.6) / 0.4, 0, 1), sec = i < n - 1 ? 1 : i < n ? 1 : par2;
          for (j = 0; j < 5; j++) T.bloco(k + "p" + i + "_" + j, x + j * (W - 6) / 4, y + hA * (1 - pil), 6, hA * pil, "concretofrio");
          if (laje > 0) T.bloco(k + "l" + i, x - 2, y - 1, (W + 4) * laje, 4.5, "concreto");
          for (j = 0; j < 4 && sec > 0; j++) T.bloco(k + "t" + i + "_" + j, x + 6 + j * (W - 6) / 4, y + 3.5 + (hA - 3.5) * (1 - sec), (W - 6) / 4 - 6, (hA - 3.5) * sec, "tijolo");
          if (i === n) for (j = 0; j < 3; j++) T.lin(k + "e" + j, x - 12, y + hA * (j / 2), x - 2, y + hA * (j / 2), "#8a5a2b", 2);
        }
      }
      if (!pre && feitos < A - 0.01 && feitos > 0) { var ya = CH - 5 - Math.min(A, n + 1) * hA; T.cam(k + "and", "M" + (x - 12) + " " + CH + "V" + n1(ya) + "M" + (x - 3) + " " + CH + "V" + n1(ya), { stroke: "#8a5a2b", "stroke-width": 2, fill: "none" }); }
      for (i = 0; i < fam; i++) for (j = 0; j < 2; j++) { var xj = x + W * (j ? 0.62 : 0.18), yj = CH - 5 - (i + 1) * hA + hA * 0.28; T.ret(k + "lz" + i + "_" + j, xj, yj, W * 0.2, hA * 0.52, { fill: (i + j) % 3 ? "#ffd772" : "#ffe9ae", stroke: "#4a2f1b", "stroke-width": 1.2 }); if ((i * 3 + j) % 2) T.cir(k + "mo" + i + "_" + j, xj + W * 0.1, yj + hA * 0.3, hA * 0.15, { fill: "#4a2f1b" }); }
      if (feitos >= A) { var yt = CH - 5 - A * hA; T.lin(k + "m", x + W / 2, yt, x + W / 2, yt - 26, "#3b2412", 2); T.cam(k + "b", "M" + (x + W / 2) + " " + n1(yt - 26) + "l22 6l-22 7z", { fill: cor }); }
      return CH - 5 - n * hA;
    }
    m.laco(function (t, dt, par) {
      var o = conta();
      if (tocando && !par) {
        s.d += dt * Math.max(o.tl, o.tp) / 9; var fimC = Math.ceil(Math.max(o.tl, o.tp));
        if (s.d >= fimC) { s.d = fimC; tocando = false; bot.innerHTML = "▶ Correr de novo"; m.som("acerto"); }
        if (Math.floor(s.d) !== o.d) { dia.value = Math.floor(s.d); avisa(); }
      }
      var d = tocando ? s.d : m.suave(s, "ds", o.d, dt, 0.1); if (tocando) s.ds = s.d;
      var fa = Math.floor(lim((d - o.tl) / 5, 0, o.A)), fb = Math.floor(lim((d - o.tp) / 5, 0, o.A)), fe = lim(d / o.dl, 0, o.A), fd = lim((d - o.f) / o.dp, 0, o.A), molha = chove(o, d) && (tocando || par || true);
      m.suave(s, "ch", o.c / 15, dt); m.suave(s, "mo", o.c ? (molha ? 0.45 : 0) + o.c / 15 * 0.55 : 0, dt, 0.12);
      if (cinza) cinza.setAttribute("opacity", n1(lim(s.mo * 0.95, 0, 1) * 10) / 10);
      if (tocando) { if (Math.floor(fe) > ultE && ultE >= 0) m.som("pedra"); if (Math.floor(fd) > ultD && ultD >= 0) { m.som("ferro"); pos.jogar({ x: 465, y: CH - 5 - Math.floor(fd) * Math.min(18.5, 196 / o.A), n: 8, lx: 110, vy: -14, abre: 1.4, g: 30, vida: 0.7, r: 4, incha: 6, cor: "#e6dcc8", op: 0.6 }); } }
      ultE = Math.floor(fe); ultD = Math.floor(fd);
      T.ini();
      // guindaste atrás da obra pré-fabricada
      T.img("gu", "guindaste", 300, 14, 330, 262, { opacity: d >= o.f - 0.5 ? 1 : 0.42 });
      predio("a", 62, 118, fe, o.A, false, "#c75b12", fa); predio("b", 410, 112, fd, o.A, true, "#0b6fa5", fb);
      // a fábrica no meio: a pilha de peças cresce, depois vai embora
      var pr = lim(d / o.f, 0, 1), feitas = Math.floor(o.A * pr + 1e-6), usadas = Math.floor(fd), qtd = Math.max(0, feitas - usadas);
      T.forma("fg", "M238 262V214L262 200V214L286 200V214L310 200V262Z", "tijolo"); T.ret("fp", 262, 234, 24, 28, { fill: "#4a2f1b", stroke: "#24140a" }); T.ret("fc", 243, 182, 11, 34, { class: "pv-m pv-tijolo" });
      if (pr < 1 && d > 0) for (var i = 0; i < 4; i++) { var ff = (t * 0.35 + i / 4) % 1; T.cir("fu" + i, 248 + ff * 16, 180 - ff * 44, 4 + ff * 10, { fill: "#e9e6e0", opacity: n1((1 - ff) * 6) / 10 }); }
      for (i = 0; i < qtd; i++) T.bloco("pc" + i, 318 + (i % 2) * 38, CH - 9 - Math.floor(i / 2) * 9, 35, 8, "concreto");
      // chuva
      if (s.mo > 0.05) for (i = 0; i < 46; i++) { var r = U.sorteio(i * 91 + 5), x = r() * 640, y = (r() * 300 + (par ? 0 : t * (380 + r() * 160))) % 310, z = 9 + r() * 9; if (i / 46 < s.mo) T.lin("c" + i, x, y, x - z * 0.25, y + z, "rgba(225,238,250,.75)", 1.3); }
      T.fim(); pos.passo(dt);
      T2.ini();
      T2.ret("cf", 262, 10, 76, 56, { class: "pv-folha", rx: 4 }); T2.ret("cv", 262, 10, 76, 15, { fill: "#8b1a1a", rx: 3 });
      T2.txt("c1", 300, 22, "DIA", { "text-anchor": "middle", class: "pv-t pv-mini pv-claro" }); T2.txt("c2", 300, 55, String(Math.floor(d + 1e-6)), { "text-anchor": "middle", class: "pv-t pv-g" });
      T2.txt("n1", 8, 288, "No local: " + (fe >= o.A ? "pronta" + mora(fa) : Math.floor(fe) + " de " + o.A));
      T2.txt("n2", 592, 288, "Fábrica: " + (fd >= o.A ? "pronta" + mora(fb) : d < o.f ? "moldando " + Math.round(pr * 100) + "%" : Math.floor(fd) + " de " + o.A), { "text-anchor": "end" });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(), l = Math.ceil(o.tl - 1e-9), q = Math.ceil(o.tp - 1e-9);
      m.placar([["No local fica pronta no dia", l], ["Pré-fabricada fica pronta no dia", q], ["Dias parados no canteiro", Math.round(o.c / 30 * Math.min(l, o.d)) + " por chuva até agora"]]);
      if (l === q) m.diz("ok", "Empate! Com " + o.A + " andares, as duas equipes terminam no dia " + l + ".");
      else if (l < q) m.diz("neutro", "A obra moldada no local ganha por " + (q - l) + " dias: o prédio é baixo demais para compensar a espera da fábrica.");
      else m.diz("ok", "A pré-fabricada ganha por " + (l - q) + " dias." + (o.c >= 8 ? " Com tanta chuva, trabalhar em lugar coberto faz diferença." : ""));
      if (o.A === 10 && o.tp <= 40) m.estrela(0, "A fábrica trabalha em lugar coberto e a montagem é rápida: quanto mais andares, mais ela ganha.");
      if (l === q) m.estrela(1, "Esse é o ponto de virada: abaixo dele vale moldar no local; acima, vale a fábrica.");
      if (l < q) m.estrela(2, "Em prédio baixo a espera da fábrica não se paga. Não existe um jeito que ganha sempre.");
    });
  }

  // =====================================================================
  // 1.6 — O concreto que se cura: a trinca que vaza
  // =====================================================================
  function simAutocura(painel) {
    var m = V.cena(painel, {
      id: "1.6", alt: 300, fundo: ["quimica", 0, 300],
      prancha: ["XIV", "Da caixa-d'água rachada e das bactérias pedreiras que a fecham com calcário"],
      intro: "A parede desta caixa-d'água trincou e está pingando. No <b>concreto autorregenerativo</b> há esporos de bactérias dormindo; quando a água entra na trinca, elas acordam " +
        "e fabricam calcário, que vai tapando o vazamento. Mude a largura da trinca, molhe, passe os dias e veja pela lente o que acontece lá dentro.",
      missao: "descubra as DUAS coisas que precisam estar ligadas para a trinca fechar, e avance até ela sumir.",
      estrelas: ["ache a trinca que o concreto comum, sem bactéria nenhuma, fecha sozinho", "encontre uma trinca larga demais até para as bactérias"],
      nota: "O vazamento por uma trinca cresce com o <b>cubo</b> da largura dela (é a conta de verdade para água passando por uma fresta). Trincas de até uns 0,8 mm já foram fechadas " +
        "por bactérias em laboratório, e o concreto comum molhado fecha sozinho as bem finas, de 0,1 a 0,2 mm. O ritmo (0,5 mm em 28 dias) é <b>deste modelo</b>.",
    });
    var larg = m.slider({ id: "sr16-largura", rotulo: "Largura da trinca", nome: "Largura da trinca, em milímetros", min: 0.1, max: 1.2, passo: 0.1, valor: 0.5, texto: function (v) { return fmt(v, 1) + " mm"; } });
    var bac = m.chave({ id: "sr16-bacterias", rotulo: "Concreto com bactérias" });
    var umi = m.chave({ id: "sr16-umidade", rotulo: "Água na caixa", ligado: true });
    var dias = m.slider({ id: "sr16-dias", rotulo: "Dias depois da trinca", nome: "Dias depois de a trinca abrir", min: 0, max: 60, valor: 0, texto: function (v) { return v + (v === 1 ? " dia" : " dias"); } });
    var corre = false;
    var bot = m.acao({ id: "sr16-passar", rotulo: "▶ Passar os dias" }, function () { if (m.parado()) { dias.value = 60; avisa(); return; } corre = !corre; if (corre && +dias.value >= 60) { dias.value = 0; } s.r = +dias.value; });
    function avisa() { dias.dispatchEvent(new Event("input", { bubbles: true })); }
    dias.addEventListener("pointerdown", function () { corre = false; });
    var LX = 452, LY = 128, LR = 104, rec = m.recorte("M" + (LX - LR) + " " + LY + "a" + LR + " " + LR + " 0 1 0 " + 2 * LR + " 0a" + LR + " " + LR + " 0 1 0 " + (-2 * LR) + " 0Z");
    var T = m.tela(), L = m.tela(rec.url), T2 = m.tela(), s = {}, balde = 0;

    function conta() {
      var w = +larg.value, b = bac.ligado(), u = umi.ligado(), d = +dias.value;
      var teto = !u ? 0 : b ? 0.8 : 0.2, ritmo = b ? 0.5 / 28 : 0.2 / 28, feito = Math.min(w, teto, ritmo * d);
      var resta = w - feito; if (resta < 1e-6) resta = 0;
      // descarga por metro de trinca, com 1 m de água em cima e parede de 15 cm: q = ρ·g·i·w³/(12·μ)
      var i = 1 / 0.15, q = u ? 1000 * 9.81 * i * Math.pow(resta / 1000, 3) / (12 * 0.001) : 0; // m³/s por metro
      return { w: w, b: b, u: u, d: d, feito: feito, resta: resta, teto: teto, litros: q * 1000 * 86400 * 0.1 * 0.15, fecha: w <= teto, prazo: Math.ceil(w / ritmo - 1e-9), viva: b && u && resta > 0 && w - feito > 0 && feito < teto };
    }
    var PTS = [[-LR - 20, 8], [-70, -14], [-34, 6], [2, -10], [38, 12], [74, -6], [LR + 20, 6]];
    function fenda(meia, x0, y0) { var a = [], b = []; PTS.forEach(function (q, i) { a.push([x0 + q[0], y0 + q[1] - meia * (1 + (i % 2) * 0.16)]); b.unshift([x0 + q[0], y0 + q[1] + meia * (1 + ((i + 1) % 2) * 0.16)]); }); return U.linha(a.concat(b)) + "Z"; }
    m.laco(function (t, dt, par) {
      if (corre && !par) { s.r = Math.min(60, s.r + dt * 9); if (Math.floor(s.r) !== +dias.value) { dias.value = Math.floor(s.r); avisa(); } if (s.r >= 60) corre = false; }
      bot.innerHTML = corre ? "❚❚ Parar" : "▶ Passar os dias";
      var o = conta();
      m.suave(s, "w", o.w, dt); m.suave(s, "f", o.feito, dt); m.suave(s, "u", o.u ? 1 : 0, dt, 0.35);
      var vaza = lim(Math.pow(o.resta / 0.5, 3), 0, 14) * (o.u ? 1 : 0);
      balde = par ? lim(Math.log(1 + o.litros) / Math.log(300), 0, 1) : balde + (lim(Math.log(1 + o.litros) / Math.log(300), 0, 1) - balde) * (1 - Math.exp(-dt / 0.6)); // nível do balde: escala que cabe no desenho
      T.ini();
      // caixa em corte: parede da esquerda, água, parede trincada
      T.sombra("so", 150, 262, 150, 10);
      T.bloco("fd", 24, 232, 206, 26, "concreto"); T.bloco("pe", 24, 62, 26, 172, "concreto");
      if (s.u > 0.01) { var yA = 232 - 150 * s.u, on = par ? 0 : Math.sin(t * 2) * 1.6; T.cam("ag", "M50 232V" + n1(yA + on) + "Q88 " + n1(yA - on * 2) + " 126 " + n1(yA) + "T202 " + n1(yA - on) + "V232Z", { fill: "url(#pvAguaV)" }); }
      T.bloco("pd", 200, 62, 30, 172, "concreto");
      var YC = 168, esp = 1 + s.w * 6.5; // a trinca na parede (a lente mostra ampliada)
      T.cam("tf", "M200 " + (YC - 2) + "l8-5 7 8 8-6 7 5", { fill: "none", stroke: "#1b0f08", "stroke-width": n1(esp), "stroke-linejoin": "round" });
      if (s.f > 0.01) T.cam("tc", "M200 " + (YC - 2) + "l8-5 7 8 8-6 7 5", { fill: "none", stroke: "#fdf7ea", "stroke-width": n1(1 + s.f * 6.5), "stroke-linejoin": "round" });
      // o que escapa: gota, fio ou jato
      if (vaza > 0.004) {
        var alc = lim(4 + vaza * 5.5, 4, 62), gr = lim(1.2 + vaza * 0.9, 1.2, 9);
        if (vaza > 0.35) T.cam("ja", "M230 " + YC + "Q" + n1(230 + alc * 0.8) + " " + YC + " " + n1(232 + alc) + " 242", { fill: "none", stroke: "#8fd0dc", "stroke-width": n1(gr), "stroke-linecap": "round", opacity: 0.85 });
        T.cam("ma", "M230 " + YC + "q4 20 1 66", { fill: "none", stroke: "rgba(70,60,48,.5)", "stroke-width": 5 });
        for (var i = 0; i < 4; i++) { var g = par ? 0.2 + i * 0.22 : (t * (0.6 + vaza * 0.2) + i / 4) % 1; T.eli("go" + i, 230 + (alc + 2) * Math.sqrt(g), YC + 74 * g * g, 2, 3.4, { fill: "#7fc4d6", opacity: 0.95 }); }
      }
      // balde
      T.cam("ba", "M238 226L243 262H297L302 226Z", { class: "pv-m pv-ferro" }); T.cam("ba~", "M238 226L243 262H297L302 226Z", { fill: "url(#pvLuzH)" });
      T.eli("bb", 270, 226, 32, 6.5, { fill: "#2a2d30", stroke: "#111", "stroke-width": 1 }); if (balde > 0.03) T.eli("bw", 270, 230 - balde * 4, 27 + balde * 4, 3 + balde * 3, { fill: "#6fb9c9" });
      T.ret("ka", 74, 14, 92, 40, { class: "pv-folha", rx: 3, transform: "rotate(-2 120 34)" }); T.ret("kb", 74, 14, 92, 9, { fill: "#8b1a1a", transform: "rotate(-2 120 34)" });
      var suja = o.u || s.f > 0 ? lim(o.d / 60, 0, 1) * lim(0.25 + vaza * 0.35, 0, 1) : lim(o.d / 60, 0, 1) * 0.3;
      if (suja > 0.01) T.cam("mn", "M230 " + YC + "q" + n1(3 + suja * 5) + " 30 0 " + n1(20 + suja * 44) + "h-" + n1(4 + suja * 14) + "q-" + n1(4 + suja * 6) + " -" + n1(10 + suja * 30) + " 0 -" + n1(18 + suja * 40) + "z", { fill: "#6b4a26", opacity: n1(2 + suja * 5) / 10 });
      T.cam("li", "M214 " + (YC - 4) + "L" + n1(LX - LR * 0.94) + " " + (LY - 40) + "M214 " + (YC + 4) + "L" + n1(LX - LR * 0.8) + " " + (LY + 64), { stroke: "#fff6df", "stroke-width": 1.6, "stroke-dasharray": "5 4", fill: "none" });
      T.fim();
      // ---------- lente ----------
      L.ini();
      L.ret("f", LX - LR, LY - LR, 2 * LR, 2 * LR, { class: "pv-concretofrio" });
      var r = U.sorteio(11); for (i = 0; i < 26; i++) { var a = r() * 6.28, q = Math.sqrt(r()) * LR, rr = 3 + r() * 7; L.eli("br" + i, LX + Math.cos(a) * q, LY + Math.sin(a) * q, rr, rr * 0.75, { fill: ["#8b8174", "#a39886", "#6f685e"][i % 3], opacity: 0.8 }); }
      var meia = s.w * 38, cheia = s.w > 0 ? s.f / s.w : 0;
      L.cam("fe", fenda(meia, LX, LY), { fill: "#160d08" });
      if (s.u > 0.05) L.cam("fa", fenda(meia, LX, LY), { fill: "#3f8fa3", opacity: n1(s.u * 7.5) / 10 });
      if (s.u > 0.05 && o.resta > 0) for (i = 0; i < 7; i++) { var xx = ((i / 7 + (par ? 0 : t * (0.15 + vaza * 0.06))) % 1) * 2 * LR - LR; L.lin("co" + i, LX + xx, LY + (i % 3 - 1) * meia * 0.4, LX + xx + 14, LY + (i % 3 - 1) * meia * 0.4, "rgba(220,245,250,.8)", 1.6); }
      // calcário crescendo das duas paredes para o meio
      if (s.f > 0.005) {
        var N = 30, cr = "";
        for (var lado = -1; lado <= 1; lado += 2) for (i = 0; i < N; i++) {
          var X = -LR + i * (2 * LR) / (N - 1), k = 0; while (k < PTS.length - 2 && PTS[k + 1][0] < X) k++;
          var yy = PTS[k][1] + (PTS[k + 1][1] - PTS[k][1]) * (X - PTS[k][0]) / (PTS[k + 1][0] - PTS[k][0]), h = meia * cheia * (0.82 + 0.36 * ((i * 7 + (lado > 0 ? 3 : 0)) % 5) / 4), base = LY + yy + lado * meia * 1.12;
          cr += "M" + n1(LX + X - 5) + " " + n1(base) + "L" + n1(LX + X) + " " + n1(base - lado * h * 1.1) + "L" + n1(LX + X + 5) + " " + n1(base) + "Z";
        }
        L.cam("cr", cr, { fill: "#fbf6ea", stroke: "#cbbf9f", "stroke-width": 0.7 });
        if (cheia > 0.985) L.cam("cc", fenda(meia, LX, LY), { fill: "#f7f0de", opacity: 0.88 });
      }
      // bactérias: dormindo são bolinhas; acordadas nadam e brilham
      if (o.b) for (i = 0; i < 11; i++) {
        var u0 = i / 10, bx = LX - 88 + u0 * 176, by = LY + (i % 2 ? 1 : -1) * (meia + 9), ac = o.viva;
        if (ac) { bx += par ? 0 : Math.sin(t * 1.7 + i * 2) * 9; by = LY + (i % 2 ? 1 : -1) * meia * (0.2 + 0.5 * (1 - cheia)) + (par ? 0 : Math.cos(t * 2.3 + i) * 3); }
        var gi = ac ? (par ? 20 * i : Math.sin(t * 2 + i * 1.3) * 40) : 0;
        if (ac) { L.eli("bh" + i, bx, by, 13, 9, { fill: "rgba(140,220,90,.28)" }); L.cam("bf" + i, "M" + n1(bx - 7) + " " + n1(by) + "q-6 " + (i % 2 ? 5 : -5) + " -12 0", { fill: "none", stroke: "#3f6d1f", "stroke-width": 1.4, transform: "rotate(" + n1(gi) + " " + n1(bx) + " " + n1(by) + ")" }); }
        L.eli("bc" + i, bx, by, ac ? 8.5 : 5, ac ? 4.6 : 5, { fill: ac ? "#7cc04a" : "#b9ab88", stroke: ac ? "#2f5a16" : "#5e5139", "stroke-width": 1.2, transform: "rotate(" + n1(gi) + " " + n1(bx) + " " + n1(by) + ")" });
      }
      L.fim();
      T2.ini();
      T2.cir("ar", LX, LY, LR, { fill: "none", stroke: "#5b3a17", "stroke-width": 9 }); T2.cir("ar2", LX, LY, LR + 1, { fill: "none", stroke: "#d8ab55", "stroke-width": 4 });
      T2.cota("cw", LX, LY - meia, LX, LY + meia);
      // o vaso ao lado cresce com os dias: o tempo passa mesmo depois de a trinca parar
      var cr = m.suave(s, "cr", o.d, dt), ta = 10 + cr * 1.6, vx = 566, vy = 244, bal = par ? 0 : Math.sin(t * 1.3) * ta * 0.03, cx = function (h) { return vx + bal * h * h / (ta * ta) + Math.sin(h / 17) * 2.4; };
      var hs = ["M" + vx + " " + vy]; for (var hh = 6; hh < ta + 6; hh += 6) { var hk = Math.min(hh, ta); hs.push(n1(cx(hk)) + " " + n1(vy - hk)); }
      T2.cam("vh", hs.join("L"), { fill: "none", stroke: "#4c7a35", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" });
      for (var fo = 0; fo < 8; fo++) { var hf = 9 + fo * 12.5, tm = lim((ta - hf + 3) / 16, 0, 1), ld = fo % 2 ? 1 : -1; if (tm > 0.02) T2.cam("vf" + fo, "M0 0Q" + 8 * ld + " -10 " + 19 * ld + " -7Q" + 11 * ld + " 3 0 0Z", { fill: fo % 3 ? "#5f9440" : "#77ab4e", stroke: "#365a25", "stroke-width": 0.8, transform: "translate(" + n1(cx(hf)) + " " + n1(vy - hf) + ") scale(" + tm.toFixed(2) + ")" }); }
      if (cr > 50) T2.cir("vr", cx(ta), vy - ta - 2, lim((cr - 50) * 0.75, 0.1, 7), { fill: "#d8743c", stroke: "#8a3f1b", "stroke-width": 1 });
      T2.cam("vv", "M" + (vx - 13) + " " + vy + "h26l-4 20h-18Z", { fill: "#a9582f", stroke: "#4a2411", "stroke-width": 1.4 }); T2.ret("vb", vx - 15, vy - 4, 30, 6, { fill: "#c06a3a", stroke: "#4a2411", "stroke-width": 1.2, rx: 1.5 });
      T2.txt("kc", 120, 48, "dia " + o.d, { "text-anchor": "middle", class: "pv-t pv-g" });
      T2.txt("tw", LX, LY - meia - 10, "aberta: " + fmt(o.resta, 1) + " mm", { "text-anchor": "middle" });
      T2.txt("tv", 152, 288, !o.u ? "caixa vazia" : o.litros < 0.05 ? "parou de vazar!" : "vaza " + (o.litros < 10 ? fmt(o.litros, 1) : Math.round(o.litros)) + " L por dia", { "text-anchor": "middle", class: "pv-t" + (o.u && o.litros < 0.05 ? " pv-bom" : "") });
      T2.txt("td", LX, 262, o.b ? (o.viva ? "bactérias trabalhando" : o.u ? "serviço feito" : "bactérias dormindo") : "concreto comum", { "text-anchor": "middle" });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(), pct = Math.round(o.feito / o.w * 100);
      m.placar([["Trinca fechada", pct + "%"], ["Vazamento em 10 cm de trinca", !o.u ? "sem água" : o.litros < 10 ? fmt(o.litros, 1) + " L por dia" : Math.round(o.litros) + " L por dia"], ["Fecha por completo", !o.u ? "nunca, seca" : o.fecha ? "com " + o.prazo + " dias" : "não fecha"]]);
      if (!o.u) m.diz("neutro", o.b ? "As bactérias estão dormindo: sem água, nada acontece." : "Sem água e sem bactérias, a trinca fica como está.");
      else if (o.resta === 0) m.diz("ok", "Fechou! O calcário selou a trinca e a caixa parou de vazar.");
      else if (!o.fecha && o.feito >= o.teto - 1e-9) m.diz("alerta", o.b ? "Larga demais: as bactérias fizeram o que podiam e ainda sobrou uma fresta. Aqui é caso de reparo." : "Concreto comum só tapa trinca bem fina. Esta continua vazando.");
      else if (o.d === 0) m.diz("neutro", o.b ? "A água entrou e as bactérias acordaram. Passe os dias!" : "A água entrou, e não há bactérias. Passe os dias e veja até onde o concreto comum vai.");
      else m.diz("neutro", (o.b ? "As bactérias estão trabalhando" : "O próprio cimento está criando um pouco de calcário") + ": " + pct + "% fechada.");
      if (o.b && o.u && o.resta === 0) m.estrela(0, "Bactérias e água! Uma sem a outra não fecha nada.");
      if (!o.b && o.u && o.resta === 0) m.estrela(1, "Trinca fina assim o cimento que sobrou fecha sozinho, se houver água.");
      if (o.b && o.u && !o.fecha && o.feito >= o.teto - 1e-9) m.estrela(2, "Todo material tem limite. Acima de 0,8 mm, só com conserto.");
    });
  }

  V.registrar({ "1.1": simPilar, "1.5": simCorrida, "1.6": simAutocura });
})();
