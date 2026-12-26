/**
 * vivos/reino-2.js — Condado do MecTec, segunda geração
 * 2.1 A pedra que precisa caber · 2.2 Os cavalos de Magdeburgo · 2.3 A máquina de romper
 * · 2.4 A catedral e o arcobotante · 2.5 O saco que cai na tábua.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  // =====================================================================
  // 2.1 — A fileira de pedras, o vão e o instrumento
  // =====================================================================
  function simMedida(painel) {
    var m = V.cena(painel, {
      id: "2.1", alt: 300, fundo: ["bancada", 0, 300],
      prancha: ["XIV-A", "Da pedra que precisa caber no vão, e do erro que cresce de pedra em pedra"],
      intro: "Cada pedra deve ter <b>75 mm</b>, e o vão inteiro só perdoa <b>1 mm</b> de erro. Corte a pedra, meça com o instrumento que quiser e veja se a fileira encaixa. " +
        "Cuidado: um instrumento grosseiro jura que está tudo certo, e o erro de uma pedra se repete em todas as outras.",
      missao: "com uma pedra só, ache a menor e a maior medida que ainda cabem no limite combinado.",
      estrelas: ["encaixe uma fileira de 10 pedras", "corte uma pedra que a régua de 5 em 5 mm jura ter 75, mas que não cabe"],
      nota: "A folga de 1 mm no vão é <b>deste modelo</b>. As contas são de verdade: o erro total é o erro de uma pedra vezes o número de pedras, e a leitura de um instrumento " +
        "vale, no melhor caso, até meia divisão para cada lado.",
    });
    var med = m.slider({ id: "slider-medicao", rotulo: "Tamanho da pedra cortada", nome: "Tamanho da pedra cortada, em milímetros", min: 50, max: 100, valor: 62, texto: function (v) { return v + " mm"; } });
    var qtd = m.slider({ id: "sr21-pedras", rotulo: "Pedras na fileira", nome: "Número de pedras na fileira", min: 1, max: 10, valor: 1, texto: function (v) { return v + (v === 1 ? " pedra" : " pedras"); } });
    var ins = m.escolha({ id: "sr21-instrumento", nome: "Medir com", valor: "r5", opcoes: [["palmo", "Palmo"], ["r5", "Régua de 5 em 5 mm"], ["mm", "Régua de 1 mm"], ["paq", "Paquímetro"]] });
    var menor = false, maior = false, T = m.tela(), T2 = m.tela(), s = {}, X0 = 96, VAO = 408, estava = null;
    function conta() {
      var a = +med.value, n = +qtd.value, i = ins.valor(), div = { palmo: 75, r5: 5, mm: 1, paq: 0.1 }[i], erro = n * (a - 75);
      return { a: a, n: n, i: i, div: div, erro: erro, cabe: Math.abs(erro) <= 1, le: Math.max(div, Math.round(a / div) * div) };
    }
    m.laco(function (t, dt, par) {
      var o = conta(), esc = VAO / (75 * o.n); // px por mm na fileira
      m.suave(s, "a", o.a, dt, 0.12); m.suave(s, "e", o.erro > 1 ? 1 : 0, dt, 0.14);
      if (estava !== null && o.cabe !== estava && !par) m.som(o.cabe ? "pedra" : "madeira"); estava = o.cabe;
      T.ini();
      // vão entre dois muros
      T.sombra("so", 300, 137, 280, 8);
      T.bloco("m1", 18, 30, X0 - 18, 104, "muro"); T.bloco("m2", X0 + VAO, 30, 582 - X0 - VAO, 104, "muro"); T.bloco("ch", 18, 134, 564, 13, "concretofrio");
      var w = s.a * esc, x = X0;
      if (s.a < 74.5) T.ret("fo", X0 + w * o.n, 50, Math.max(0, VAO - w * o.n), 84, { fill: "rgba(198,40,40,.32)" });
      for (var i = 0; i < o.n; i++) {
        var ult = i === o.n - 1 && o.erro > 1, alt = 80, y = 134 - alt;
        // a última não desce: fica apoiada na quina do muro
        T.bloco("p" + i, x + 0.6, y - (ult ? s.e * 26 : 0), w - 1.2, alt, "pedra", { rx: 2, transform: ult ? "rotate(" + n1(-s.e * 6) + " " + n1(x) + " " + 60 + ")" : "" });
        x += w;
      }
      T.fim();
      // ---------- a medição de UMA pedra ----------
      var ex = 4.4, RX = 96, RY = 226, fim = RX + s.a * ex, le = RX + o.le * ex;
      T2.ini();
      T2.txt("st", 300, 22, o.cabe ? "Encaixou!" : o.erro > 0 ? "Sobraram " + o.erro + " mm: não entra" : "Faltam " + -o.erro + " mm: fica solta", { "text-anchor": "middle", class: "pv-t pv-g " + (o.cabe ? "pv-bom" : "pv-perigo") });
      T2.bloco("pd", RX, RY - 54, s.a * ex, 54, "pedra", { rx: 2 });
      if (o.i === "paq") {
        T2.forma("pq", "M" + (RX - 16) + " " + RY + "h480v22h-480z", "aco"); T2.forma("pq1", "M" + (RX - 16) + " " + (RY + 20) + "V" + (RY - 66) + "h10l6 12v56z", "aco");
        T2.forma("pq2", "M" + n1(fim) + " " + (RY + 26) + "V" + (RY - 54) + "l6-12h10v92z", "aco"); T2.ret("pq3", fim, RY - 2, 74, 30, { class: "pv-m pv-ferro", rx: 3 }); T2.ret("pq4", fim + 8, RY + 3, 58, 18, { fill: "#c9dcb4", stroke: "#222" });
        T2.txt("pq5", fim + 37, RY + 18, fmt(o.a, 1), { "text-anchor": "middle", class: "pv-t pv-mini" });
      } else if (o.i === "palmo") {
        for (i = 0; i < 2; i++) { var px = RX + i * 75 * ex, cor = i ? "#d9ad82" : "#e6bd94"; for (var d = 0; d < 4; d++) T2.ret("d" + i + d, px + d * 82.5, RY + 1, 82.5 - 2, 34, { rx: 16, fill: cor, stroke: "#8a5a38", "stroke-width": 1.4 }), T2.eli("u" + i + d, px + d * 82.5 + 66, RY + 18, 9, 11, { fill: "#f7dcc4", stroke: "#b98863" }); }
        T2.lin("lp", RX + 75 * ex, RY - 6, RX + 75 * ex, RY + 40, "#5a2d12", 3);
      } else {
        T2.bloco("rg", RX - 6, RY, 460, 30, "regua");
        var dd = "", tam = o.i === "mm" ? 1 : 5; for (i = 0; i <= 100; i += tam) dd += "M" + n1(RX + i * ex) + " " + RY + "v" + (i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6);
        T2.cam("rt", dd, { stroke: "#3b2412", "stroke-width": o.i === "mm" ? 0.9 : 1.6, fill: "none" });
        for (i = 0; i <= 100; i += 20) T2.txt("rn" + i, RX + i * ex, RY + 27, String(i), { "text-anchor": "middle", class: "pv-t pv-mini" });
      }
      // a dúvida: meia divisão para cada lado do que se leu
      var meia = o.div / 2 * ex, a0 = Math.max(RX, le - meia), a1 = Math.min(574, le + meia);
      T2.ret("du", a0, RY - 60, Math.max(2.5, a1 - a0), 60, { fill: "#c62828", opacity: 0.26 });
      T2.lin("al", RX + 75 * ex, RY - 66, RX + 75 * ex, RY + 36, "#1f7a34", 2.4, { "stroke-dasharray": "6 4" });
      T2.txt("tl", 300, 288, o.i === "palmo" ? "leitura: 1 palmo (mais ou menos meio palmo!)" : "leitura: " + fmt(o.le, o.i === "paq" ? 1 : 0) + " mm, com dúvida de ± " + fmt(o.div / 2, o.i === "paq" ? 2 : o.i === "mm" ? 1 : 1) + " mm", { "text-anchor": "middle" });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta();
      m.placar([["Erro em cada pedra", (o.a > 75 ? "+" : "") + (o.a - 75) + " mm"], ["Erro na fileira toda", (o.erro > 0 ? "+" : "") + o.erro + " mm"], ["O vão perdoa", "± 1 mm no total"]]);
      if (o.cabe) m.diz("ok", "DENTRO DA TOLERÂNCIA. Nenhuma medida é perfeita; a obra dá certo quando o erro cabe no limite combinado.");
      else if (o.le === 75) m.diz("alerta", "O instrumento diz que está certo, mas a fileira não encaixa. A dúvida dele é maior que a folga do vão.");
      else m.diz("perigo", o.erro > 0 ? "Pedra grande demais: a última fica de fora." : "Pedra pequena demais: sobra vazio e a fileira balança.");
      if (o.n === 1) { if (o.a === 74) menor = true; if (o.a === 76) maior = true; }
      if (menor && maior) m.estrela(0, "De 74 a 76 mm, tudo passa. Quem projeta escreve isso assim: 75 ± 1 mm.");
      if (o.n === 10 && o.cabe) m.estrela(1, "Com 10 pedras, 1 mm de erro em cada vira 10 mm no fim. Por isso obra grande pede medida fina.");
      if (o.i === "r5" && o.le === 75 && !o.cabe) m.estrela(2, "De 73 a 77 mm a régua lê 75. Ela não mente: só não enxerga menos de 5 mm.");
    });
  }

  // =====================================================================
  // 2.2 — Os cavalos de Magdeburgo
  // =====================================================================
  function simMagdeburgo(painel) {
    var m = V.cena(painel, {
      id: "2.2", alt: 300, fundo: ["torneio", 0, 300],
      prancha: ["XV", "Das meias-esferas que o ar segura e dos cavalos que puxam"],
      intro: "Duas meias-esferas de cobre encostadas. Tire o ar de dentro e o ar de <b>fora</b> aperta uma contra a outra. A força que segura é a diferença de pressão vezes a área do círculo. " +
        "Escolha o tamanho da esfera, o vácuo e os cavalos. E se, em vez de um segundo time, você amarrar um lado numa árvore?",
      missao: "separe as metades usando só UM time de cavalos e a árvore.",
      estrelas: ["com todo o ar retirado, ache a menor esfera que resiste a 8 cavalos de cada lado", "separe uma esfera de 60 cm"],
      nota: "A pressão do ar (cerca de 101 kPa ao nível do mar) é de verdade, e a conta também: força = diferença de pressão × π × raio². " +
        "A força de cada cavalo (1,5 kN) é <b>deste modelo</b>. Nenhuma bomba tira 100% do ar.",
    });
    var vac = m.slider({ id: "sr22-vacuo", rotulo: "Ar retirado de dentro", nome: "Ar retirado de dentro das esferas, em porcentagem", min: 0, max: 100, passo: 5, valor: 90, texto: function (v) { return v + "%"; } });
    var dia = m.slider({ id: "sr22-diametro", rotulo: "Tamanho da esfera", nome: "Diâmetro da esfera, em centímetros", min: 20, max: 60, passo: 5, valor: 50, texto: function (v) { return v + " cm"; } });
    var cav = m.slider({ id: "sr22-cavalos", rotulo: "Cavalos em cada time", nome: "Número de cavalos em cada time", min: 1, max: 8, valor: 4, texto: function (v) { return v + (v === 1 ? " cavalo" : " cavalos"); } });
    var arv = m.chave({ id: "sr22-arvore", rotulo: "Prender um lado numa árvore" });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { ab: 0 }, solto = null, CH = 246, CX = 300, CY = 178;
    function conta() {
      var v = +vac.value / 100, d = +dia.value, n = +cav.value, F = 101.3 * v * Math.PI * d * d / 40000, P = 1.5 * n;
      return { v: v, d: d, n: n, a: arv.ligado(), F: F, P: P, solta: P >= F };
    }
    function time(k, lado, n, R, t, par, puxa, ab) {
      for (var i = n - 1; i >= 0; i--) {
        var col = Math.floor(i / 2), fila = i % 2, w = 62, h = 47.5, dist = R + 44 + ab + col * 47 + fila * 13;
        var pe = CH + (fila ? -7 : 5), tr = par ? 0 : Math.sin(t * (puxa ? 7 : 13) + i * 1.7) * (puxa ? 1.8 : 0.9);
        var x = CX + lado * dist;
        T.sombra(k + "s" + i, x + lado * w / 2, pe, 26, 4, 0.8);
        T.img(k + "c" + i, "cavalo", 0, 0, w, h, { transform: "translate(" + n1(x) + " " + n1(pe - h + tr * 0.6) + ") scale(" + lado + " 1) rotate(" + n1(par ? 0 : tr * 0.7) + " 30 47)" });
      }
      var fimX = CX + lado * (R + 50 + ab), nCor = Math.min(2, n);
      for (i = 0; i < nCor; i++) T.lin(k + "r" + i, CX + lado * (R + ab + 4), CY, fimX + lado * (Math.floor((n - 1) / 2) * 47 + 30), CH - 30 - i * 9, "#6b4a26", 2);
    }
    m.laco(function (t, dt, par) {
      var o = conta();
      m.suave(s, "R", o.d * 0.95, dt); m.suave(s, "v", o.v, dt); m.suave(s, "ab", o.solta ? 34 : 0, dt, 0.09);
      if (solto !== null && o.solta && !solto && !par) { m.som("golpe"); pos.jogar({ x: CX, y: CY, n: 26, lx: 10, ly: 60, abre: 6, g: 0, vida: 0.7, r: 5, incha: 12, cor: "#ffffff", op: 0.5 }); pos.jogar({ x: CX, y: CH, n: 18, lx: 300, vy: -20, abre: 2, g: 60, vida: 1, r: 5, incha: 9, cor: "#c9b38a", op: 0.5 }); }
      solto = o.solta;
      T.ini();
      if (o.a) { T.sombra("as", 66, CH, 60, 7); T.img("ar", "arvore", 0, 40, 160, 209); T.lin("ac", 80, 176, CX - s.R - s.ab, CY, "#6b4a26", 3); T.cam("an", "M70 172q10 6 20 0v9q-10 6-20 0z", { fill: "#8a6638", stroke: "#3b2412" }); }
      else time("e", -1, o.n, s.R, t, par, o.solta, s.ab);
      time("d", 1, o.n, s.R, t, par, o.solta, s.ab);
      T.sombra("es", CX, CH + 2, s.R + s.ab, 6);
      // carrinho que apoia a esfera
      T.bloco("ap", CX - s.R * 0.7, CY + s.R * 0.82, s.R * 1.4, Math.max(4, CH - CY - s.R * 0.82), "madeira");
      var W = s.R * 1.06;
      T.img("m1", "esfera-e", CX - W - s.ab, CY - s.R, W + 0.6, s.R * 2); T.img("m2", "esfera-d", CX - 0.6 + s.ab, CY - s.R, W + 0.6, s.R * 2);
      // o ar de fora aperta: setas do tamanho da diferença de pressão
      if (!o.solta) for (var i = 0; i < 5; i++) { var a = (-60 + i * 30) * Math.PI / 180, L = 34 * s.v, r = s.R + 4 + (par ? 0 : Math.sin(t * 5 + i) * 1.5); if (L > 4) for (var q = -1; q <= 1; q += 2) { var c = Math.cos(a) * q, z = Math.sin(a); T.seta("p" + i + q, CX + c * (r + L), CY + z * (r + L), CX + c * r, CY + z * r, "#3d8fb5", 4 + s.v * 5, { opacity: 0.92 }); } }
      T.fim(); pos.passo(dt);
      T2.ini();
      // a balança de forças
      var MX = 24, esc = 1 / Math.max(o.F, o.P, 12);
      T2.txt("t1", 14, 22, "o ar segura " + fmt(o.F, 1) + " kN"); T2.ret("b1", 14, 29, 232, 13, { class: "pv-folha", rx: 4 }); T2.ret("b1c", 15, 30, 230 * o.F * esc, 11, { fill: "#3d8fb5", rx: 3 });
      T2.txt("t2", 400, 22, "puxam " + fmt(o.P, 1) + " kN"); T2.ret("b2", 354, 29, 232, 13, { class: "pv-folha", rx: 4 }); T2.ret("b2c", 355, 30, 230 * o.P * esc, 11, { fill: "#c75b12", rx: 3 });
      T2.txt("t3", CX, 288, o.solta ? "Abriu!" : "Não abre", { "text-anchor": "middle", class: "pv-t pv-g " + (o.solta ? "pv-perigo" : "") });
      T2.fim(); void MX;
    });
    m.aoMudar(function () {
      var o = conta(), falta = Math.ceil(o.F / 1.5 - 1e-9);
      m.placar([["O ar segura com", fmt(o.F, 1) + " kN"], ["Cada lado puxa com", fmt(o.P, 1) + " kN"], ["Seriam precisos", falta + (falta === 1 ? " cavalo" : " cavalos") + " de cada lado"]]);
      if (o.solta) m.diz("ok", o.a ? "Separou! A árvore segura com a mesma força que um segundo time faria: metade dos cavalos, mesmo resultado." : "Separou! Cada time puxou mais do que o ar conseguia segurar.");
      else m.diz("neutro", "Os cavalos puxam e nada. Tire menos ar, use uma esfera menor ou chame mais cavalos.");
      if (o.solta && o.a) m.estrela(0, "Na corda, a árvore puxa de volta com a mesma força. O segundo time só fazia o papel dela.");
      if (o.v === 1 && o.n === 8 && o.d === 40 && !o.solta) m.estrela(1, "Com 40 cm o ar já segura uns 12,7 kN: mais do que os 12 kN de oito cavalos.");
      if (o.solta && o.d === 60) m.estrela(2, "Só com pouco vácuo: o dobro do tamanho dá quatro vezes a área e quatro vezes a força.");
    });
  }

  // =====================================================================
  // 2.3 — A máquina de romper: puxar × esmagar, com o gráfico sendo desenhado
  // =====================================================================
  function simRuptura(painel) {
    var m = V.cena(painel, {
      id: "2.3", alt: 300, fundo: ["forja", 0, 300],
      prancha: ["XVI", "Da máquina que puxa e esmaga, e da linha que ela desenha até o estalo"],
      intro: "Prenda uma barrinha na máquina e puxe ou esmague até romper. A folha ao lado desenha a força contra o quanto a barra mudou de tamanho. " +
        "Material <b>frágil</b> estala de repente; material <b>dúctil</b> estica, afina e avisa antes.",
      missao: "quebre o vidro puxando e depois tente quebrá-lo esmagando. Quantas vezes mais força ele aguentou esmagado?",
      estrelas: ["faça um risco no vidro e descubra quanto da força ele perde", "deixe o aço esticado para sempre, sem romper"],
      nota: "Barra de 2 cm². Os valores são redondos, mas da ordem dos reais: aço que escoa a 250 MPa e rompe a 350, vidro comum com 50 MPa puxado e 500 esmagado, concreto com 5 e 30, " +
        "madeira de pinho com 80 e 45. O risco de 0,3 mm corta a força do vidro para menos da metade (conta de Griffith). O tamanho do esticão no desenho está exagerado.",
    });
    var MAT = {
      vidro: { nome: "vidro", p: 10, e: 100, cl: "vidro", kp: 0.35, ke: 0.06 }, aco: { nome: "aço", p: 70, e: 999, esc: 50, cl: "aco", kp: 0.07, ke: 0.07 },
      concreto: { nome: "concreto", p: 1, e: 6, cl: "concreto", kp: 2, ke: 1 }, madeira: { nome: "madeira", p: 16, e: 9, cl: "madeirape", kp: 0.5, ke: 0.8 },
    };
    var mat = m.escolha({ id: "sr23-mat", nome: "Material", valor: "vidro", opcoes: [["vidro", "Vidro"], ["aco", "Aço"], ["concreto", "Concreto"], ["madeira", "Madeira"]] });
    var modo = m.escolha({ id: "sr23-modo", nome: "Carga", valor: "puxar", opcoes: [["puxar", "Puxar"], ["esmagar", "Esmagar"]] });
    var risco = m.chave({ id: "sr23-risco", rotulo: "Riscar a barra" });
    var forca = m.slider({ id: "sr23-forca", rotulo: "Força da máquina", nome: "Força da máquina, em quilonewtons", min: 0, max: 120, valor: 6, texto: function (v) { return v + " kN"; } });
    var auto = false;
    var bot = m.acao({ id: "sr23-auto", rotulo: "▶ Carregar até romper" }, function () {
      var M = MAT[mat.valor()];
      if (m.parado()) { forca.value = Math.min(120, conta().lim + 1); avisa(); return; }
      auto = !auto; if (auto) { s.a = 0; forca.value = 0; avisa(); } void M;
    });
    function avisa() { forca.dispatchEvent(new Event("input", { bubbles: true })); }
    forca.addEventListener("pointerdown", function () { auto = false; });
    var qP = false, qE = false, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { r: 0 }, foi = false, CX = 176;
    function conta() {
      var k = mat.valor(), M = MAT[k], P = modo.valor() === "puxar", f = +forca.value, r = risco.ligado(), L = P ? M.p : M.e;
      if (r && k === "vidro" && P) L = 4; // σ = K/(1,12·√(π·a)) = 0,75/(1,12·√(π·0,0003)) ≈ 22 MPa → 4,4 kN em 2 cm²
      return { k: k, M: M, P: P, f: f, r: r, lim: L, quebrou: f > L, escoa: k === "aco" && f > M.esc, muda: muda(M, k, P, Math.min(f, L)) };
    }
    function muda(M, k, P, f) { // quanto a barra muda de tamanho no desenho (px)
      if (k === "aco") return f <= 50 ? f * 0.07 : 3.5 + Math.pow((f - 50) / 20, 0.8) * (P ? 40 : 14);
      return f * (P ? M.kp : M.ke);
    }
    m.laco(function (t, dt, par) {
      if (auto && !par) { var M0 = conta(); s.a += dt * Math.max(2.2, Math.min(M0.lim, 120) / 3.6); if (Math.floor(s.a) > M0.f) { forca.value = Math.floor(s.a); avisa(); } if (conta().quebrou || s.a >= 120) auto = false; }
      bot.innerHTML = auto ? "❚❚ Parar a máquina" : "▶ Carregar até romper";
      var o = conta(), P = o.P;
      m.suave(s, "d", o.muda, dt, 0.08); m.suave(s, "f", o.f, dt, 0.1);
      if (o.quebrou && !foi) { foi = true; s.r = par ? 1 : 0; if (!par) { m.som(o.k === "vidro" ? "estalo" : o.k === "aco" ? "ferro" : o.k === "madeira" ? "estalo" : "pedra"); pos.jogar({ x: CX, y: 156, n: o.k === "vidro" ? 34 : 16, lx: 26, ly: 30, vy: -90, abre: o.k === "vidro" ? 6 : 3, g: 420, vida: 1.1, r: o.k === "vidro" ? 2.6 : 3.4, cor: { vidro: ["#d8f0f6", "#a9d8e4", "#fff"], aco: ["#ffd27a", "#fff2c0"], concreto: ["#b9b2a4", "#8d877b"], madeira: ["#c48a4e", "#8a5a2b"] }[o.k], op: 0.95, chao: 268 }); } }
      if (!o.quebrou) { foi = false; s.r = 0; } else m.suave(s, "r", 1, dt, 0.06);
      var tr = !par && o.quebrou && s.r < 0.9 ? Math.sin(t * 90) * 2 : 0;
      T.ini();
      T.sombra("so", CX, 278, 130, 9);
      T.bloco("ba", CX - 106, 258, 212, 20, "ferro"); T.bloco("c1", CX - 90, 36, 16, 224, "aco"); T.bloco("c2", CX + 74, 36, 16, 224, "aco"); T.bloco("tp", CX - 104, 20, 208, 20, "ferro");
      var h0 = 116, d = P ? s.d : -s.d, passa = o.quebrou ? Math.max(0, s.f - o.lim) : 0, aba = (o.quebrou ? s.r * (P ? 20 + passa * 0.26 : -26) : 0), yb = 236, yt = yb - h0 - d - aba; // topo da barra
      if (!P && o.quebrou) yt = yb - h0 * (1 - (0.32 + lim(passa / 120, 0, 1) * 0.36) * s.r); // quem continua apertando moe o que sobrou
      T.ret("ha", CX - 9, 40, 18, yt - 40 - 14, { class: "pv-m pv-latao" }); T.ret("ha~", CX - 9, 40, 18, yt - 40 - 14, { fill: "url(#pvLuzH)" });
      T.bloco("tr", CX - 92, yt - 30 + tr, 184, 14, "aco");
      T.bloco("g1", CX - 27, yt - 16 + tr, 54, 20, "ferro"); T.bloco("g2", CX - 27, yb - 4, 54, 24, "ferro");
      // a barrinha
      var w = 26 * (o.k === "aco" && o.escoa ? (P ? 0.94 : 1 + (o.f - 50) / 260) : 1), a = yt + 4, b = yb - 4, ym = (a + b) / 2, nk = o.k === "aco" && P && o.f > 58 ? lim((o.f - 58) / 12, 0, 1) * 8 : 0, bo = o.k === "aco" && !P && o.escoa ? lim((o.f - 50) / 70, 0, 1) * 13 : 0;
      function L(x) { return n1(CX + x); }
      if (!o.quebrou) {
        T.forma("br", "M" + L(-w / 2) + " " + n1(a) + "C" + L(-w / 2 - bo) + " " + n1(a + 20) + " " + L(-w / 2 + nk * 1.3 - bo) + " " + n1(ym - 12) + " " + L(-w / 2 + nk - bo) + " " + n1(ym) + "C" + L(-w / 2 + nk * 1.3 - bo) + " " + n1(ym + 12) + " " + L(-w / 2 - bo) + " " + n1(b - 20) + " " + L(-w / 2) + " " + n1(b) + "H" + L(w / 2) + "C" + L(w / 2 + bo) + " " + n1(b - 20) + " " + L(w / 2 - nk * 1.3 + bo) + " " + n1(ym + 12) + " " + L(w / 2 - nk + bo) + " " + n1(ym) + "C" + L(w / 2 - nk * 1.3 + bo) + " " + n1(ym - 12) + " " + L(w / 2 + bo) + " " + n1(a + 20) + " " + L(w / 2) + " " + n1(a) + "Z", o.M.cl, null, true);
        if (o.k === "vidro") T.lin("bv", CX - 7, a + 6, CX - 7, b - 6, "rgba(255,255,255,.85)", 3);
        if (o.k !== "aco" && o.f / o.lim > 0.6 && o.k !== "vidro") T.cam("bt", "M" + L(-w / 2) + " " + n1(ym) + "l7-5 5 8 6-6", { fill: "none", stroke: "#24120a", "stroke-width": 1.6 });
      } else if (P) {
        var gp = 8 + s.r * 10, z = o.k === "aco" ? [9, 9, 9] : [3, 0, 5];
        T.forma("b1", "M" + L(-w / 2) + " " + n1(a) + "H" + L(w / 2) + "V" + n1(ym - gp - 8) + "L" + L(w / 2 - z[0]) + " " + n1(ym - gp + (o.k === "madeira" ? 12 : 0)) + "L" + L(1) + " " + n1(ym - gp - (o.k === "madeira" ? 8 : -4)) + "L" + L(-w / 2 + z[2]) + " " + n1(ym - gp) + "L" + L(-w / 2) + " " + n1(ym - gp - 8) + "Z", o.M.cl, null, true);
        T.forma("b2", "M" + L(-w / 2) + " " + n1(b) + "H" + L(w / 2) + "V" + n1(ym + gp + 4) + "L" + L(w / 2 - z[0]) + " " + n1(ym + gp - (o.k === "madeira" ? 12 : 4)) + "L" + L(-2) + " " + n1(ym + gp - 1) + "L" + L(-w / 2 + z[2]) + " " + n1(ym + gp - 5) + "L" + L(-w / 2) + " " + n1(ym + gp + 4) + "Z", o.M.cl, null, true);
      } else {
        T.forma("b1", "M" + L(-w / 2) + " " + n1(a) + "H" + L(w / 2) + "L" + L(7) + " " + n1(ym) + "L" + L(-8) + " " + n1(ym - 6) + "Z", o.M.cl, null, true); T.forma("b2", "M" + L(-w / 2 - 4) + " " + n1(b) + "H" + L(w / 2 + 4) + "L" + L(9) + " " + n1(ym + 4) + "L" + L(-6) + " " + n1(ym) + "Z", o.M.cl, null, true);
        for (var i = 0; i < 6; i++) T.forma("q" + i, "M" + n1(CX + (i - 2.5) * 22) + " " + (257 - (i % 2) * 5) + "l6-9 9 3-3 8z", o.M.cl);
      }
      if (o.r) { var yr = o.quebrou && P ? ym - 30 : ym + (nk ? 8 : 0); T.cam("ri", "M" + L(-w / 2 - 1) + " " + n1(yr - 3) + "l9 3-9 3z", { fill: "#140a05", stroke: "#fff", "stroke-width": 0.6 }); }
      var F = lim(s.f, 0, 120), g = 5 + F * 0.13, c = 16 + F * 0.26;
      if (F > 0.3 && !(o.quebrou && P)) { if (P) { T.seta("s1", CX - 60, yt - 34, CX - 60, yt - 34 - c, V.FORCA, g); T.seta("s2", CX + 60, yt - 34, CX + 60, yt - 34 - c, V.FORCA, g); } else { T.seta("s1", CX - 60, yt - 34 - c, CX - 60, yt - 34, V.FORCA, g); T.seta("s2", CX + 60, yt - 34 - c, CX + 60, yt - 34, V.FORCA, g); } }
      T.fim(); pos.passo(dt);
      // ---------- a folha do ensaio ----------
      T2.ini();
      var topoF = o.lim > 900 ? 120 : Math.max(8, o.lim * 1.35), xm = o.k === "aco" ? (P ? 48 : 20) : 14, pts = [[0, 0]], teto = Math.min(o.f, o.lim);
      for (i = 1; i <= 40; i++) { var ff = teto * i / 40; pts.push([muda(o.M, o.k, P, ff), ff]); }
      var pre = [[0, 0]], tl = Math.min(o.lim, topoF); for (i = 1; i <= 40; i++) { ff = tl * i / 40; pre.push([muda(o.M, o.k, P, ff), ff]); }
      var curvas = [{ pts: pre, cor: "rgba(90,66,40,.28)", esp: 2 }, { pts: pts, cor: o.quebrou ? "#c62828" : "#0b6f7a", esp: 3 }];
      T2.grafico("gr", 336, 40, 246, 190, { xm: xm, ym: topoF, curvas: curvas, atual: [muda(o.M, o.k, P, teto), teto], limite: o.lim < topoF ? o.lim : null, ty: "força (kN)", tx: P ? "quanto esticou" : "quanto encolheu", cor: o.quebrou ? "#c62828" : "#c75b12" });
      T2.txt("t1", 459, 256, o.f + " kN em " + o.M.nome, { "text-anchor": "middle", class: "pv-t pv-g" });
      T2.txt("t2", 459, 282, o.quebrou ? "rompeu com " + (o.lim === 4 && o.r ? "pouco mais de 4" : o.lim) + " kN" : o.escoa ? "deformou para sempre" : "ainda inteiro", { "text-anchor": "middle", class: "pv-t" + (o.quebrou ? " pv-perigo" : o.escoa ? "" : " pv-bom") });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(), P = o.P;
      if (o.k === "vidro" && o.quebrou && !o.r) { if (P) qP = true; else qE = true; }
      m.placar([["Tensão na barra (2 cm²)", o.f * 5 + " MPa"], [P ? "Puxada, aguenta" : "Esmagada, aguenta", o.lim > 900 ? "não rompe, só achata" : o.lim + " kN"], ["Do outro jeito", (P ? o.M.e : o.M.p) > 900 ? "não rompe, só achata" : (P ? o.M.e : o.M.p) + " kN"]]);
      if (o.quebrou) m.diz("perigo", o.k === "aco" ? "O aço rompeu, mas só depois de esticar muito e afinar: ele avisa. É dúctil." : o.k === "madeira" ? "A madeira rasgou nas fibras." : "Estalou de repente, sem esticar nada antes: " + (o.k === "vidro" ? "o vidro" : "o concreto") + " é frágil.");
      else if (o.escoa) m.diz("alerta", P ? "O aço está esticando muito com quase a mesma força. Se soltar agora, ele não volta ao tamanho." : "O aço está achatando e engordando: ficou deformado para sempre, mas não estala.");
      else if (o.f === 0) m.diz("neutro", "Máquina parada. Aumente a força ou carregue até romper.");
      else m.diz("ok", "Inteiro, com " + Math.round(o.f / Math.min(o.lim, 120) * 100) + "% da força que ele aguenta" + (o.k === "vidro" && P ? ". Repare: nenhum sinal de quanto falta." : "."));
      if (qP && qE) m.estrela(0, "Umas 10 vezes! Por isso vidro nunca deve trabalhar sendo puxado.");
      if (o.k === "vidro" && P && o.r && o.quebrou) m.estrela(1, "Um risco de 0,3 mm derruba a força de 10 para uns 4 kN: a tensão se amontoa na pontinha dele. É assim que o vidraceiro corta vidro.");
      if (o.k === "aco" && o.escoa && !o.quebrou && P && o.f >= 60) m.estrela(2, "Isso é escoar. Numa estrutura, esse esticão visível dá tempo de sair e de consertar.");
    });
  }

  // =====================================================================
  // 2.4 — A catedral e o arcobotante (a linha das forças)
  // =====================================================================
  function simArcobotante(painel) {
    var m = V.cena(painel, {
      id: "2.4", alt: 300, fundo: ["praca", 0, 300],
      prancha: ["XVII", "Da catedral, do arco que a escora e do caminho das forças até o chão"],
      intro: "A abóbada da igreja empurra as paredes para fora. O <b>arcobotante</b> leva esse empurrão até o contraforte, e a <b>linha das forças</b> (em vermelho) desce por dentro da pedra. " +
        "Se ela sair do meio, a pedra abre trincas; se sair da base, tudo tomba. O pináculo não é enfeite: o peso dele entorta a linha de volta.",
      missao: "com empurrão 80 e ângulo 0°, use o pináculo para trazer a linha para dentro da base.",
      estrelas: ["deixe a linha no terço do meio, sem nenhuma trinca", "passe pelo vendaval com empurrão 80 sem cair"],
      nota: "Somar forças como setas, a linha das forças e a regra do terço central são de verdade. Tamanhos e pesos são <b>deste modelo</b>: contraforte de 6 m de altura, peso 200 com 2,4 m de base " +
        "(mais largo, mais pesado), empurrão entrando a 4 m do chão, e um vendaval que soma 20 ao empurrão.",
    });
    var emp = m.slider({ id: "sr24-empurrao", rotulo: "Empurrão da abóbada", nome: "Empurrão da abóbada, de 20 a 80", min: 20, max: 80, passo: 5, valor: 60, texto: String });
    var ang = m.slider({ id: "sr24-angulo", rotulo: "Inclinação do empurrão", nome: "Inclinação do empurrão para baixo, em graus", min: 0, max: 45, passo: 5, valor: 20, texto: function (v) { return v + "°"; } });
    var pin = m.slider({ id: "sr24-pinaculo", rotulo: "Peso do pináculo", nome: "Peso do pináculo, de 0 a 100", min: 0, max: 100, passo: 10, valor: 0, texto: String });
    var lar = m.slider({ id: "sr24-largura", rotulo: "Largura do contraforte", nome: "Largura da base do contraforte, em metros", min: 1.6, max: 3.2, passo: 0.2, valor: 2.4, texto: function (v) { return fmt(v, 1) + " m"; } });
    var vento = 0, passou = false;
    m.acao({ id: "sr24-vendaval", rotulo: "Vendaval!" }, function () { vento = 1; s.tv = 0; passou = false; m.som("vento"); if (m.parado()) { ver(); } });
    var ESC = 30, X0 = 316, CH = 262, T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { tomba: 0 }, caiu = false, derrubado = false;
    function conta(extra) {
      var B = +lar.value, W = 200 * B / 2.4, E = +emp.value, a = +ang.value * Math.PI / 180, P = +pin.value, H = E * Math.cos(a) + (extra || 0), Vv = E * Math.sin(a);
      // x: distância da linha até a face de dentro, a uma altura z do chão (empurrão entra a 4 m)
      function linha(z) { var w = W * (6 - z) / 6; return ((P + w) * B / 2 + H * Math.max(0, 4 - z)) / (P + w + (z < 4 ? Vv : 0)); }
      var x = linha(0); return { B: B, W: W, E: E, a: a, P: P, linha: linha, x: x, dentro: x <= B, terco: x >= B / 3 - 1e-9 && x <= 2 * B / 3 + 1e-9, N: W + P + Vv, H: H };
    }
    function ver() {
      var o = conta(), v = conta(20);
      if (vento) { derrubado = !v.dentro; passou = v.dentro; if (passou && o.E === 80) m.estrela(2, "A pedra não segura o vento pela força, e sim pelo peso. Contraforte largo e pináculo pesado mandam a linha para baixo."); fala(); }
    }
    function fala() {
      var o = conta();
      m.placar([["A linha chega ao chão a", fmt(o.x, 2) + " m da face de dentro"], ["Base do contraforte", fmt(o.B, 1) + " m"], ["Terço do meio", "de " + fmt(o.B / 3, 2) + " a " + fmt(2 * o.B / 3, 2) + " m"]]);
      if (!o.dentro) m.diz("perigo", "A linha das forças saiu da base: o contraforte tombou e a parede foi atrás.");
      else if (derrubado) m.diz("perigo", "Sem vento ficava de pé, mas o vendaval empurrou a linha para fora da base. Reforce e tente de novo.");
      else if (passou) m.diz("ok", "Passou pelo vendaval! Ainda sobrou base debaixo da linha.");
      else if (!o.terco) m.diz("alerta", "De pé, mas a linha está perto da beirada: a pedra do outro lado descola e abre trincas.");
      else m.diz("ok", "Linha no terço do meio: a pedra inteira trabalha esmagada, como ela gosta.");
    }
    m.laco(function (t, dt, par) {
      if (vento && !par) { s.tv = (s.tv || 0) + dt; if (s.tv > 1.1 && !passou && !derrubado) ver(); if (s.tv > 3) vento = 0; }
      if (par) vento = 0;
      var sopra = vento ? lim(Math.sin(Math.min(s.tv, 3) / 3 * Math.PI) * 1.4, 0, 1) : 0, o = conta(20 * sopra), base = conta(), cai = !base.dentro || derrubado;
      m.suave(s, "B", o.B * ESC, dt); m.suave(s, "P", o.P, dt);
      if (cai && !caiu) { caiu = true; s.v = 0; if (!par) m.som("queda"); } if (!cai && caiu) { caiu = false; s.tomba = 0; }
      if (cai && s.tomba < 1) { if (par) s.tomba = 1; else { s.v += dt * 1.9; s.tomba = Math.min(1, s.tomba + s.v * dt); if (s.tomba >= 1) { m.som("pedra"); pos.jogar({ x: X0 + 150, y: CH - 4, n: 40, lx: 220, vy: -60, abre: 3, g: 70, vida: 1.7, r: 9, incha: 16, cor: ["#cbb893", "#b19c78", "#ded0b2"], op: 0.6 }); } } }
      var B = s.B, GR = s.tomba * 84, T0 = CH - 180;
      T.ini();
      T.sombra("so", X0 + B / 2, CH + 2, B, 7);
      // nave em corte: parede, abóbada e telhado
      var inc = s.tomba * 9;
      T.cam("te", "M20 118L112 40L204 118Z", { class: "pv-m pv-telha", transform: "rotate(" + n1(inc) + " 180 262)" });
      T.img("nv", "nave", 22, 84, 118, 178); T.bloco("p1", 20, 112, 20, 150, "muro");
      T.bloco("p2", 176, 108, 26, 154, "muro", { transform: "rotate(" + n1(inc) + " 202 262)" });
      T.cam("ab", "M40 170Q48 96 108 92Q168 96 176 170L166 170Q158 108 108 104Q58 108 50 170Z", { class: "pv-m pv-pedra", opacity: s.tomba > 0.5 ? 0.55 : 1 });
      T.cam("ab2", "M40 170Q48 96 108 92Q168 96 176 170L166 170Q158 108 108 104Q58 108 50 170Z", { fill: "url(#pvLuzV)" });
      // o arcobotante chega no contraforte a 4 m, com a inclinação escolhida
      var yE = CH - 120, sub = Math.tan(o.a) * 60, y1 = Math.max(96, yE - 16 - sub), opA = 1 - s.tomba;
      if (opA > 0.05) { var dA = "M196 " + n1(y1) + "Q" + n1(X0 - 50) + " " + n1(yE - 14 - sub * 0.42) + " " + X0 + " " + n1(yE - 10) + "V" + n1(yE + 12) + "Q" + n1(X0 - 60) + " " + n1(yE + 6 - sub * 0.3) + " 196 " + n1(y1 + 42) + "Z"; T.forma("bo", dA, "pedra", { opacity: n1(opA * 10) / 10 }); }
      // contraforte com pináculo (gira em volta do pé de fora quando tomba)
      var G = "rotate(" + n1(GR) + " " + n1(X0 + B) + " " + CH + ")";
      T.bloco("cf", X0, T0, B, 180, "muro", { transform: G }); T.bloco("cb", X0 - 5, T0 - 6, B + 10, 9, "pedra", { transform: G });
      if (s.P > 1) { var hp = 12 + s.P * 0.5, wp = 14 + s.P * 0.24, cx = X0 + B / 2; T.forma("pn", "M" + n1(cx - wp / 2) + " " + (T0 - 6) + "V" + n1(T0 - 6 - hp * 0.42) + "L" + n1(cx) + " " + n1(T0 - 6 - hp) + "L" + n1(cx + wp / 2) + " " + n1(T0 - 6 - hp * 0.42) + "V" + (T0 - 6) + "Z", "pedra", { transform: G }, true); T.cir("pc", cx, T0 - 7 - hp, 3.2, { class: "pv-m pv-latao", transform: G }); }
      // trincas na face de dentro quando a linha sai do terço central
      var ab = lim((o.x - 2 * o.B / 3) / (o.B / 3), 0, 1);
      if (ab > 0.02) { var tt = ""; for (var i = 0; i < 5; i++) { var yt = CH - 8 - i * 20; if (i / 5 < ab) tt += "M" + X0 + " " + yt + "l" + n1(6 + ab * 14) + " " + (i % 2 ? 4 : -4) + " " + n1(ab * 16) + " " + (i % 2 ? -5 : 5); } T.cam("tr", tt, { fill: "none", stroke: "#1b0f08", "stroke-width": n1(1.4 + ab * 3), transform: G }); }
      T.fim(); pos.passo(dt);
      if (sopra > 0.05 && !par && Math.random() < 0.8) pos.jogar({ x: 0, y: 40 + Math.random() * 200, n: 2, vx: 520, abre: 0.4, vy: 0, g: 8, vida: 1.1, r: 2, cor: ["#fff", "#e8dfc8", "#9db36b"], op: 0.8 });
      T2.ini();
      if (s.tomba < 0.5) {
        // terço do meio e linha das forças
        T2.ret("tc", X0 + B / 3, CH + 2, B / 3, 9, { fill: "#4f8a3b", stroke: "#fff", "stroke-width": 0.8 }); T2.ret("ta", X0, CH + 2, B / 3, 9, { fill: "#d9a02a", stroke: "#fff", "stroke-width": 0.8 }); T2.ret("tb", X0 + 2 * B / 3, CH + 2, B / 3, 9, { fill: "#d9a02a", stroke: "#fff", "stroke-width": 0.8 });
        var pts = []; for (i = 0; i <= 14; i++) { var z = 6 - i * 6 / 14; pts.push([X0 + (z > 5.99 ? o.B / 2 : o.linha(z)) * B / o.B, CH - z * ESC]); }
        T2.cam("ll", U.linha(pts), { fill: "none", stroke: "#fff6df", "stroke-width": 7, "stroke-linejoin": "round" }); T2.cam("lf", U.linha(pts), { fill: "none", stroke: "#d32f2f", "stroke-width": 4, "stroke-linejoin": "round" });
        var L = 26 + o.E * 0.62; T2.seta("se", X0 - 6 - Math.cos(o.a) * L, yE - Math.sin(o.a) * L, X0 - 2, yE, V.FORCA, 5 + o.E * 0.1);
        T2.seta("sw", X0 + B / 2, CH - 74, X0 + B / 2, CH - 74 + 30 + o.W * 0.12, "#5a4228", 7);
        T2.cir("fp", X0 + o.x * B / o.B, CH + 6, 6, { fill: "#d32f2f", stroke: "#fff", "stroke-width": 2 });
      }
      T2.txt("tx", 508, 60, cai && s.tomba > 0.4 ? "Tombou!" : ab > 0.02 ? "trincando" : "firme", { "text-anchor": "middle", class: "pv-t pv-g " + (cai && s.tomba > 0.4 ? "pv-perigo" : ab > 0.02 ? "pv-perigo" : "pv-bom") });
      if (sopra > 0.05) T2.seta("vv", 14, 74, 14 + 84 * sopra, 74, "#3d8fb5", 14);
      T2.fim();
    });
    m.aoMudar(function () {
      derrubado = false; passou = false; var o = conta(); fala();
      if (o.E === 80 && Math.abs(o.a) < 1e-9 && o.dentro && o.P > 0) m.estrela(0, "O peso lá no alto entorta a linha para baixo. Os pináculos das catedrais fazem força!");
      if (o.terco) m.estrela(1, "Terço do meio: nenhuma junta quer abrir. É a regra dos construtores de pedra.");
    });
  }

  // =====================================================================
  // 2.5 — Pôr devagar × soltar de repente
  // =====================================================================
  function simImpacto(painel) {
    var m = V.cena(painel, {
      id: "2.5", alt: 300, fundo: ["oficina", 0, 300],
      prancha: ["XVIII", "Do saco posto devagar, do saco que cai e da tábua que o freia"],
      intro: "Um saco de areia sobre uma tábua. Posto devagar, ele empurra só o próprio peso. Solto, a tábua precisa <b>frear</b> o saco, e o empurrão cresce. " +
        "Escolha o saco, a tábua e a altura, solte e veja a tábua balançar. Por isso as pontes contam com um coeficiente de impacto.",
      missao: "solte o saco encostado na tábua (altura 0). Quantas vezes o próprio peso ele empurra?",
      estrelas: ["quebre a tábua mais grossa que conseguir (5 cm ou mais)", "solte o saco de 50 cm de altura sem quebrar a tábua"],
      nota: "A conta 1 + √(1 + 2·altura ÷ flecha) é de verdade para uma tábua que funciona como mola e um saco que não quica. São <b>deste modelo</b>: a tábua de 3 cm que desce 1 cm " +
        "com 20 kg parados e quebra com 5 vezes esse peso. A partir daí valem as regras reais: a tábua fica mais dura com o cubo da espessura e mais resistente com o quadrado.",
    });
    var jeito = m.escolha({ id: "sr25-jeito", nome: "Como o saco chega", valor: "devagar", opcoes: [["devagar", "Pôr devagar"], ["soltar", "Soltar"]] });
    var alt = m.slider({ id: "sr25-altura", rotulo: "Altura de onde cai", nome: "Altura de onde o saco é solto, em centímetros", min: 0, max: 50, valor: 0, texto: function (v) { return v + " cm"; } });
    var peso = m.slider({ id: "sr25-peso", rotulo: "Peso do saco", nome: "Massa do saco, em quilos", min: 5, max: 60, passo: 5, valor: 20, texto: function (v) { return v + " kg"; } });
    var esp = m.slider({ id: "sr25-tabua", rotulo: "Grossura da tábua", nome: "Grossura da tábua, em centímetros", min: 2, max: 6, passo: 0.5, valor: 3, texto: function (v) { return fmt(v, 1) + " cm"; } });
    alt.addEventListener("input", function () { if (+alt.value > 0 && jeito.valor() !== "soltar") document.getElementById("sr25-jeito-soltar").click(); }); // levantar o saco já é querer soltar
    m.acao({ id: "sr25-soltar", rotulo: "Soltar de novo" }, function () { if (jeito.valor() !== "soltar") document.getElementById("sr25-jeito-soltar").click(); else recomeca(); });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { fase: "fim" }, TY = 176, X0 = 92, X1 = 508;
    function conta() {
      var solta = jeito.valor() === "soltar", h = +alt.value, M = +peso.value, e = +esp.value, d = M / 20 * Math.pow(3 / e, 3), L = 100 * Math.pow(e / 3, 2); // d: flecha parada (cm); L: kg que quebram a tábua
      var f = solta ? 1 + Math.sqrt(1 + 2 * h / d) : 1;
      return { solta: solta, h: h, M: M, e: e, d: d, L: L, f: f, eq: f * M, quebra: f * M > L };
    }
    // a física anda em cm: o saco cai, encosta e balança com a tábua (mola + amortecimento)
    function recomeca() { var o = conta(); s.y = o.solta ? -o.h : -4; s.vy = 0; s.fase = o.solta ? "cai" : "pousa"; s.pico = 0; s.traco = [[0, 0]]; s.tt = 0; s.quebrou = false; s.q = 0; if (m.parado()) assenta(); }
    function assenta() { var o = conta(); s.y = o.solta ? o.d * o.f : o.d; s.fase = "fim"; s.pico = o.f; s.quebrou = o.quebra; s.q = o.quebra ? 1 : 0; }
    function PX(cm) { return cm * 1.9; }
    function flex(cm) { return cm <= 0 ? 0 : 46 * (1 - Math.exp(-cm * 7 / 46)); } // a flecha é exagerada no desenho
    recomeca();
    m.laco(function (t, dt, par) {
      var o = conta(), g = 981, w2 = g / o.d;
      if (par) assenta();
      else if (s.fase === "pousa") { s.y += dt * 14 * (o.d + 4) / 5; s.tt += dt; if (s.y >= o.d) { s.y = o.d; s.fase = "fim"; } s.pico = Math.max(s.pico, lim(s.y / o.d, 0, 1)); s.traco.push([s.tt, lim(s.y / o.d, 0, 9)]); }
      else if (s.fase === "cai" || s.fase === "bala") {
        var dl = dt * 0.28, n = 12; // câmera lenta
        for (var i = 0; i < n; i++) { var h = dl / n, ac = g - (s.y > 0 ? w2 * s.y : 0) - (s.y > 0 && s.fase === "bala" ? s.vy * Math.sqrt(w2) * (s.vy < 0 || s.passou ? 0.22 : 0) : 0); s.vy += ac * h; s.y += s.vy * h; if (s.y > 0 && s.fase === "cai") { s.fase = "bala"; s.passou = false; m.som("golpe"); pos.jogar({ x: 300, y: TY - 4, n: 16, lx: 90, vy: -30, abre: 3, g: 60, vida: 0.9, r: 4, incha: 8, cor: "#d8c49a", op: 0.6 }); } if (s.y > 0 && s.vy < 0) s.passou = true; if (s.y < 0 && s.fase === "bala") { s.y = 0; s.vy = Math.max(s.vy, 0); } if (o.quebra && s.y > 0 && s.y / o.d * o.M > o.L) { s.fase = "fim"; s.quebrou = true; m.som("estalo"); m.som("queda"); pos.jogar({ x: 300, y: TY + 20, n: 22, lx: 60, vy: -110, abre: 4, g: 420, vida: 1, r: 3, cor: ["#c48a4e", "#8a5a2b"], op: 1, chao: 262 }); break; } }
        s.tt += dl; var k = s.y > 0 ? s.y / o.d : 0; s.pico = Math.max(s.pico, k); if (s.traco.length < 240) s.traco.push([s.tt, k]);
        if (s.passou && Math.abs(s.vy) < 1.5 && Math.abs(s.y - o.d) < 0.05 * o.d + 0.01) { s.y = o.d; s.fase = "fim"; }
      } else if (o.quebra && s.quebrou) m.suave(s, "q", 1, dt, 0.12);
      m.suave(s, "e", o.e * 4.2, dt); m.suave(s, "sz", 46 + Math.sqrt(o.M) * 8, dt);
      var fl = s.quebrou ? 40 : flex(Math.max(0, s.y)), E = s.e, yb = TY + fl + (s.quebrou ? 26 * s.q : 0);
      T.ini();
      T.sombra("so", 300, 266, 230, 9);
      T.bloco("a1", X0 - 26, TY + E, 46, 264 - TY - E, "pedra"); T.bloco("a2", X1 - 20, TY + E, 46, 264 - TY - E, "pedra");
      if (!s.quebrou) { T.forma("ta", U.faixa(X0 - 22, X1 + 22, function (u) { return TY + E / 2 + fl * (1 - Math.pow(2 * u - 1, 2)) - fl * 0.02; }, E), "viga"); }
      else { var ca = 14 + s.q * 12; T.bloco("t1", X0 - 22, TY, 218, E, "viga", { transform: "rotate(" + n1(ca) + " " + X0 + " " + (TY + E) + ")" }); T.bloco("t2", X1 - 196, TY, 218, E, "viga", { transform: "rotate(" + n1(-ca) + " " + X1 + " " + (TY + E) + ")" }); }
      var S = s.sz, ySaco = s.y <= 0 ? TY + PX(s.y) : yb + (s.quebrou ? 14 : 0), am = s.fase === "bala" && s.vy > 0 ? 0.93 : 1;
      T.img("sc", "saco", 300 - S / 2 / am, ySaco - S * 0.87 * am + 3, S / am, S * 0.87 * am);
      T.fim(); pos.passo(dt);
      T2.ini();
      // de onde caiu
      if (o.solta && o.h > 0) { T2.cota("ch", 206, TY - PX(o.h), 206, TY); T2.txt("cx", 198, TY - PX(o.h) / 2 + 5, o.h + " cm", { "text-anchor": "end" }); T2.ret("fs", 300 - S / 2, TY - PX(o.h) - S * 0.87, S, S * 0.87, { fill: "none", stroke: "#fff6df", "stroke-width": 1.4, "stroke-dasharray": "5 5", rx: 14 }); }
      var agora = s.fase === "fim" ? (o.solta ? o.f : 1) : s.y > 0 ? s.y / o.d : 0, kg = agora * o.M;
      T2.seta("fz", 300, yb + E + 40 + Math.min(kg, 320) * 0.13, 300, yb + E + 3, V.FORCA, 5 + Math.min(kg, 320) * 0.05);
      // folha: quantas vezes o peso, no tempo
      var pts = s.fase === "fim" && par ? (function () { var a = [], w = Math.sqrt(w2), T9 = 4 * Math.PI / w; for (var i = 0; i <= 90; i++) { var q = i / 90 * T9; a.push([q, o.solta ? 1 + (o.f - 1) * Math.exp(-0.11 * w * Math.max(0, q - Math.PI / w)) * -Math.cos(w * q) : Math.min(1, i / 30)]); } a[0][1] = 0; return a; })() : s.traco;
      T2.grafico("gr", 420, 26, 166, 116, { xm: Math.max(0.3, pts[pts.length - 1][0]), ym: Math.max(3, o.f * 1.15, o.L / o.M > 12 ? 0 : Math.min(o.L / o.M * 1.1, 14)), curvas: [{ pts: pts.length > 1 ? pts : [[0, 0], [0.01, 0]], cor: "#c75b12", esp: 2.4 }], limite: o.L / o.M, ty: "vezes o peso", tx: "tempo" });
      T2.txt("v1", 14, 34, s.fase === "fim" || s.pico > 0.05 ? "empurrou " + fmt(s.fase === "fim" ? o.f : s.pico, 1) + "×" : "", { class: "pv-t pv-g" });
      T2.txt("v2", 14, 58, "o peso do saco");
      if (s.quebrou) T2.txt("v3", 300, 290, "A tábua quebrou!", { "text-anchor": "middle", class: "pv-t pv-g pv-perigo" });
      T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(); recomeca();
      m.placar([["Empurrão máximo", fmt(o.f, 1) + " vezes o peso (como " + Math.round(o.eq) + " kg parados)"], ["A tábua aguenta", "como " + Math.round(o.L) + " kg parados"], ["Com o saco parado ela desce", fmt(o.d, o.d < 1 ? 2 : 1) + " cm"]]);
      if (o.quebra) m.diz("perigo", "Quebrou! O saco de " + o.M + " kg bateu como se tivesse " + Math.round(o.eq) + " kg.");
      else if (!o.solta) m.diz("ok", "Devagar, a tábua desce aos poucos e segura só o peso do saco: 1 vez.");
      else if (o.h === 0) m.diz("ok", "Solto de altura zero ele já empurra 2 vezes o próprio peso, e a tábua desce o dobro antes de voltar.");
      else m.diz(o.eq > o.L * 0.7 ? "alerta" : "ok", "Caindo de " + o.h + " cm, empurrou " + fmt(o.f, 1) + " vezes o peso. Tábua mole freia mais macio do que tábua dura.");
      if (o.solta && o.h === 0) m.estrela(0, "O dobro! Soltar de repente, mesmo sem altura nenhuma, já dobra o empurrão.");
      if (o.quebra && o.e >= 5) m.estrela(1, "Tábua grossa é forte, mas é dura: freia num espacinho curto, e o tranco cresce.");
      if (o.solta && o.h === 50 && !o.quebra) m.estrela(2, "Saco leve ou tábua certa: dá para projetar para o tranco, desde que se conte com ele.");
    });
  }

  V.registrar({ "2.1": simMedida, "2.2": simMagdeburgo, "2.3": simRuptura, "2.4": simArcobotante, "2.5": simImpacto });
})();
