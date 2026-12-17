/**
 * etapa-1.js — RUNAS DE CÁLCULO, ETAPA 1: RESISTÊNCIA DOS MATERIAIS
 *
 *   3.7  O Número da Rigidez   (Reino NEXUS)          módulo de elasticidade e Poisson
 *   4.7  A Forma Que Aguenta   (Reino dos Músculos)   momento de inércia, flexão e flexão composta
 *   4.8  O Círculo de Mohr     (Reino dos Músculos)   tensões principais e o maior cisalhamento
 *
 * Cada runa traz: o texto (como as outras runas), a calculadora com a conta
 * passo a passo, a ficha "Na faculdade" + "Leia antes" e perguntas novas
 * para o Grimório do Mago. Quem põe tudo isso no jogo é o motor
 * (js/calculo/motor.js), que carrega antes deste arquivo.
 *
 * Tirar a linha deste arquivo no index.html desfaz só esta etapa.
 */
(function () {
  "use strict";
  if (typeof runasCalculo === "undefined") return;

  var num = runasCalculo.num, sig = runasCalculo.sig;
  var LARANJA = "#c75b12", ROXO = "#7a4fb0";

  // Números com o sinal de menos de verdade (−20, e não -20)
  function n(v, casas) { return num(v, casas).replace(/^-/, "−"); }
  function s3(v) { return sig(v, 3).replace(/^-/, "−"); }
  // Até 2 casas, sem zeros sobrando: 2 · 2,5 · 0,75
  function curto(v) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    for (var c = 0; c < 2; c++) if (Math.abs(v * Math.pow(10, c) - Math.round(v * Math.pow(10, c))) < 1e-9) return n(v, c);
    return n(v, 2);
  }
  // Número negativo entre parênteses, para caber numa conta: 60 + (−20)
  function par(v) { return v < 0 ? "(" + curto(v) + ")" : curto(v); }

  // Linha de cota com tracinhos nas pontas
  function cota(K, g, x1, y1, x2, y2) {
    K.el("line", { x1: x1, y1: y1, x2: x2, y2: y2, class: "sv-cota" }, g);
    if (y1 === y2) {
      K.el("line", { x1: x1, y1: y1 - 5, x2: x1, y2: y1 + 5, class: "sv-cota" }, g);
      K.el("line", { x1: x2, y1: y2 - 5, x2: x2, y2: y2 + 5, class: "sv-cota" }, g);
    } else {
      K.el("line", { x1: x1 - 5, y1: y1, x2: x1 + 5, y2: y1, class: "sv-cota" }, g);
      K.el("line", { x1: x2 - 5, y1: y2, x2: x2 + 5, y2: y2, class: "sv-cota" }, g);
    }
  }
  // Apoio de viga: triângulo (com rolinhos, se for o apoio que desliza)
  function apoio(K, g, x, y, rolete) {
    K.el("path", { d: "M" + x + " " + y + "l-11 18h22z", class: "sv-apoio-claro" }, g);
    if (rolete) {
      K.el("circle", { cx: x - 6, cy: y + 22, r: 3.2, class: "sv-apoio-claro" }, g);
      K.el("circle", { cx: x + 6, cy: y + 22, r: 3.2, class: "sv-apoio-claro" }, g);
    }
  }
  function d1(v) { return Math.round(v * 10) / 10; }

  // =====================================================================
  // 3.7 — O NÚMERO DA RIGIDEZ (módulo de elasticidade e Poisson)
  // =====================================================================
  // E em GPa; lim = tensão (MPa) em que a reta de Hooke acaba: o aço e o
  // alumínio escoam, o concreto racha (puxado) e a madeira rompe.
  var MATERIAIS = {
    aco: { nome: "aço", art: "o", E: 200, nu: 0.30, lim: 250, jeito: "escoa", cor: "#9aa7b1" },
    aluminio: { nome: "alumínio", art: "o", E: 70, nu: 0.33, lim: 240, jeito: "escoa", cor: "#cfd6da" },
    concreto: { nome: "concreto", art: "o", E: 27, nu: 0.20, lim: 2.9, jeito: "racha", cor: "#bdb6a8" },
    madeira: { nome: "madeira", art: "a", E: 18, nu: 0.40, lim: 120, jeito: "rompe", cor: "#c69259" },
  };
  function limTexto(M) { return n(M.lim, M.lim < 10 ? 1 : 0); }

  function calc37(painel, K) {
    var TINTA = K.cores.TINTA;
    var m = K.moldura(painel, {
      id: "3.7", larg: 600, alt: 210,
      prancha: ["XXXIII", "Da barra puxada, do número que a faz esticar e do quanto ela afina"],
      intro: "Uma barra presa na parede é puxada pela força P. A calculadora faz a conta com o número da rigidez do material (o módulo E): " +
        "a tensão, a deformação, quanto a barra estica e quanto ela afina (o coeficiente de Poisson). Troque o material e veja como o E muda tudo.",
      missao: "ache a força que estica exatamente 1 mm uma barra de aço de 1 m de comprimento e 1 cm² de área.",
      nota: "Os valores de E e de Poisson são os dos livros e das normas. Os limites (aço 250 MPa, alumínio 240, concreto 2,9 quando puxado, madeira 120) são valores típicos. " +
        "A madeira tem um Poisson para cada direção: 0,4 é um valor típico. O desenho exagera o esticão e o afinamento, para dar para ver.",
    });
    var svg = m.svg;
    var mat = K.escolha(m, { id: "rc37-mat", nome: "Material", valor: "aco",
      opcoes: [["aco", "Aço"], ["aluminio", "Alumínio"], ["concreto", "Concreto"], ["madeira", "Madeira"]] });
    var forca = K.slider(m, { id: "rc37-forca", rotulo: "Força que puxa (P)", nome: "Força que puxa a barra, em quilonewtons",
      min: 0, max: 100, passo: 1, valor: 10, texto: function (v) { return n(v) + " kN"; } });
    var area = K.slider(m, { id: "rc37-area", rotulo: "Área da seção (A)", nome: "Área da seção da barra, em centímetros quadrados",
      min: 0.5, max: 10, passo: 0.5, valor: 2, texto: function (v) { return n(v, 1) + " cm²"; } });
    var comp = K.slider(m, { id: "rc37-comp", rotulo: "Comprimento (L)", nome: "Comprimento da barra, em metros",
      min: 0.5, max: 10, passo: 0.5, valor: 3, texto: function (v) { return n(v, 1) + " m"; } });
    var conta = K.passos(m);
    var hach = K.hachura(svg);
    var g = K.el("g", null, svg);

    K.aoMudar(m, function () {
      var M = MATERIAIS[mat.valor()];
      var Pk = Number(forca.value), Acm = Number(area.value), Lm = Number(comp.value);
      var Pn = Pk * 1000, Amm = Acm * 100, Lmm = Lm * 1000, Empa = M.E * 1000;
      var sigma = Pn / Amm, eps = sigma / Empa, delta = eps * Lmm;
      var d = Math.sqrt(4 * Amm / Math.PI), afina = M.nu * eps * d;
      var passou = sigma > M.lim, quebrou = passou && M.jeito !== "escoa";

      // ---- desenho ----
      g.innerHTML = "";
      var X0 = 44, L0 = 360, CY = 98, H2 = 17;
      K.el("rect", { x: 14, y: 34, width: 30, height: 128, fill: hach }, g);
      K.el("line", { x1: X0, y1: 34, x2: X0, y2: 162, stroke: TINTA, "stroke-width": 2.4 }, g);
      K.el("rect", { x: X0, y: CY - H2, width: L0, height: 2 * H2, class: "sv-tracejado" }, g);
      var dVis = passou && M.jeito === "escoa" ? Math.max(delta, 4) : delta;
      var s = quebrou ? 30 : 110 * (1 - Math.exp(-dVis / 1.5));
      var hh = H2 - Math.min(14, M.nu * s * 0.45) / 2;
      var fim = X0 + L0 + s, meio = (X0 + fim) / 2;
      var tinta = { fill: M.cor, stroke: TINTA, "stroke-width": 1.6, "stroke-linejoin": "round" };
      if (quebrou) {
        // duas partes com a borda em zigue-zague
        var zig = function (xc) {
          var pts = [];
          for (var i = 0; i <= 5; i++) pts.push(d1(xc + (i % 2 ? 5 : -4)) + " " + d1(CY - hh + 2 * hh * i / 5));
          return pts;
        };
        var esq = zig(meio - 14), dir = zig(meio + 14);
        K.el("path", Object.assign({ d: "M" + X0 + " " + d1(CY - hh) + "L" + esq.join("L") + "L" + X0 + " " + d1(CY + hh) + "Z" }, tinta), g);
        K.el("path", Object.assign({ d: "M" + d1(fim) + " " + d1(CY - hh) + "L" + dir.join("L") + "L" + d1(fim) + " " + d1(CY + hh) + "Z" }, tinta), g);
      } else if (passou) {
        // escoou: a barra afina no meio (estricção), como na runa 2.3
        var ap = 7;
        K.el("path", Object.assign({ d: "M" + X0 + " " + d1(CY - hh) + "H" + d1(meio - 40) + "Q" + d1(meio) + " " + d1(CY - hh + ap) + " " + d1(meio + 40) + " " + d1(CY - hh) +
          "H" + d1(fim) + "V" + d1(CY + hh) + "H" + d1(meio + 40) + "Q" + d1(meio) + " " + d1(CY + hh - ap) + " " + d1(meio - 40) + " " + d1(CY + hh) + "H" + X0 + "Z" }, tinta), g);
      } else {
        K.el("rect", Object.assign({ x: X0, y: d1(CY - hh), width: d1(L0 + s), height: d1(2 * hh), rx: 2 }, tinta), g);
      }
      if (M.jeito === "rompe" && !quebrou) {
        // veios da madeira
        [-0.45, 0.1, 0.55].forEach(function (k) {
          K.el("path", { d: "M" + (X0 + 10) + " " + d1(CY + k * hh) + "q90 -4 180 0t" + d1(L0 + s - 200) + " 0", fill: "none", stroke: "#8a5a2b", "stroke-width": 1, opacity: 0.55 }, g);
        });
      }
      // garra e força
      K.el("rect", { x: d1(fim), y: CY - 22, width: 16, height: 44, rx: 2, fill: "#4a4a4a", stroke: TINTA, "stroke-width": 1.6 }, g);
      if (Pk > 0) {
        var lenA = 16 + Math.min(Pk, 100) * 0.42;
        K.seta(g, fim + 18, CY, fim + 18 + lenA, CY, LARANJA, 4);
        K.texto(g, d1(fim + 20), CY + 26, "P = " + n(Pk) + " kN", { class: "sv-valor" });
      }
      // cotas: o esticão (em cima) e o comprimento (embaixo)
      if (!quebrou && delta > 0) {
        var yC = CY - H2 - 12;
        cota(K, g, X0 + L0, yC, d1(fim), yC);
        K.texto(g, d1(X0 + L0 + s / 2), yC - 8, "δ " + (passou ? "> " : "= ") + s3(delta) + " mm", { "text-anchor": "middle" });
      }
      var yL = CY + H2 + 14;
      cota(K, g, X0, yL, X0 + L0, yL);
      K.texto(g, X0 + L0 / 2, yL + 17, "L = " + n(Lm, 1) + " m", { "text-anchor": "middle" });
      K.texto(g, 300, 200, "barra de " + M.nome + " · E = " + n(M.E) + " GPa · ν = " + n(M.nu, 2), { class: "sv-valor", "text-anchor": "middle" });
      K.texto(g, 590, 22, "esticão exagerado no desenho", { class: "sv-texto sv-nota", "text-anchor": "end" });

      // ---- números e conta ----
      K.mostrar(m, [
        ["Número da rigidez d" + M.art + " " + M.nome, "E = " + n(M.E) + " GPa · ν = " + n(M.nu, 2)],
        ["Tensão", s3(sigma) + " MPa (limite: " + limTexto(M) + " MPa)"],
        ["A barra", quebrou ? "quebrou" : passou ? "escoou: mais de " + s3(delta) + " mm, e não volta" : "estica " + s3(delta) + " mm e afina " + s3(afina) + " mm"],
      ]);
      var itens = [
        { t: "Arrumar as unidades: força em newtons (N) e medidas em milímetros (mm).",
          c: "P = " + n(Pk) + " kN = " + n(Pn) + " N · A = " + n(Acm, 1) + " cm² = " + n(Amm) + " mm² · L = " + n(Lm, 1) + " m = " + n(Lmm) + " mm" },
        { t: "Tensão: a força dividida pela área (runa 4.1). 1 MPa é 1 N em cada mm².",
          c: "σ = P ÷ A = " + n(Pn) + " ÷ " + n(Amm) + " = <b>" + s3(sigma) + " MPa</b>" },
        { t: "Deformação: a tensão dividida pelo número da rigidez (E = " + n(M.E) + " GPa = " + n(Empa) + " MPa).",
          c: "ε = σ ÷ E = " + s3(sigma) + " ÷ " + n(Empa) + " = <b>" + s3(eps) + "</b> (" + s3(eps * 100) + " % do comprimento)" },
        { t: "Alongamento: a deformação vezes o comprimento.",
          c: "δ = ε × L = " + s3(eps) + " × " + n(Lmm) + " = <b>" + s3(delta) + " mm</b>" },
        { t: "Afinamento (Poisson): a grossura diminui ν vezes a deformação. Barra redonda de " + n(d, 1) + " mm de grossura:",
          c: "ν × ε × d = " + n(M.nu, 2) + " × " + s3(eps) + " × " + n(d, 1) + " = <b>" + s3(afina) + " mm</b> a menos" },
        { t: "Tudo numa fórmula só:",
          c: "δ = P × L ÷ (E × A) = " + n(Pn) + " × " + n(Lmm) + " ÷ (" + n(Empa) + " × " + n(Amm) + ") = <b>" + s3(delta) + " mm</b>" },
      ];
      if (passou) {
        itens.push("<b>⚠️ Atenção:</b> a tensão passou do limite d" + M.art + " " + M.nome + " (" + limTexto(M) + " MPa). As contas acima só valem até esse limite: " +
          (M.jeito === "escoa" ? "daqui em diante a barra estica muito mais e não volta." : "a barra já quebrou."));
      }
      conta.mostrar(itens);

      if (Pk === 0) K.veredito(m, "neutro", "Sem força, a barra fica do tamanho em que nasceu. Puxe e veja o número da rigidez trabalhar.");
      else if (!passou) K.veredito(m, "ok", "Elástico: a tensão (" + s3(sigma) + " MPa) está abaixo do limite d" + M.art + " " + M.nome + " (" + limTexto(M) + " MPa). Soltando a força, a barra volta ao tamanho de antes.");
      else if (M.jeito === "escoa") K.veredito(m, "perigo", "Passou do limite elástico (" + limTexto(M) + " MPa): " + M.art + " " + M.nome + " escoa e fica esticado para sempre. Daqui em diante, a conta da reta de Hooke não vale mais!");
      else if (M.jeito === "racha") K.veredito(m, "perigo", "Rachou! Puxado, o concreto só aguenta uns 2,9 MPa. Por isso, onde o concreto é puxado, quem trabalha é o aço da armadura.");
      else K.veredito(m, "perigo", "Rompeu de repente, sem avisar: puxada além de uns 120 MPa, a madeira se parte.");

      if (mat.valor() === "aco" && Acm === 1 && Lm === 1 && Math.abs(delta - 1) < 1e-6) {
        K.cumprir(m, "20 kN, o peso de umas 2 toneladas, para esticar só 1 mm! É a rigidez de 200 GPa do aço em ação.");
      }
    });
  }

  // =====================================================================
  // 4.7 — A FORMA QUE AGUENTA (momento de inércia, flexão e flexão composta)
  // =====================================================================
  var MADEIRA_E = 14.5;      // GPa (madeira de construção, perto de uma C30)
  var MADEIRA_LIM = 12;      // MPa que ela aguenta com segurança (deste modelo)
  var CONCRETO_TRACAO = 2.9; // MPa: o concreto puxado racha (o mesmo da runa 3.7)

  function calc47(painel, K) {
    var TINTA = K.cores.TINTA, CIANO = K.cores.CIANO, VERMELHO = K.cores.VERMELHO;
    var m = K.moldura(painel, {
      id: "4.7", larg: 600, alt: 260,
      prancha: ["XXXIV", "Da tábua deitada, da tábua em pé e do pilar com a carga fora do centro"],
      intro: "Escolha a seção (largura b e altura h) e veja o momento de inércia mudar. No modo <b>Viga</b>, uma tábua de madeira vence um vão com uma carga no meio, " +
        "e a calculadora confere a tensão e a flecha. No modo <b>Pilar</b>, um pilar curto de concreto recebe uma carga fora do centro: é a flexão composta. " +
        "O botão Girar troca b com h, como virar a tábua de lado.",
      missao: "a tábua de 20 × 5 cm, deitada, é reprovada. Sem trocar a madeira nem a carga, faça a viga passar. Quantas vezes o I aumentou?",
      nota: "As fórmulas são as de verdade (I = b·h³ ÷ 12, Navier e a flecha P·L³ ÷ 48·E·I). A madeira deste modelo tem E = 14,5 GPa e aguenta com segurança 12 MPa, " +
        "perto de uma madeira de construção; a flecha máxima de L ÷ 200 é a da norma de madeira. O desenho exagera a flecha.",
    });
    var svg = m.svg;
    var cm = function (v) { return n(v) + " cm"; };
    var modo = K.escolha(m, { id: "rc47-modo", nome: "Peça", valor: "viga", opcoes: [["viga", "Viga (flexão)"], ["pilar", "Pilar (flexão composta)"]] });
    var largura = K.slider(m, { id: "rc47-b", rotulo: "Largura da seção (b)", nome: "Largura da seção, em centímetros", min: 2, max: 40, passo: 1, valor: 20, texto: cm });
    var altura = K.slider(m, { id: "rc47-h", rotulo: "Altura da seção (h)", nome: "Altura da seção, em centímetros", min: 2, max: 40, passo: 1, valor: 5, texto: cm });
    var girar = document.createElement("button");
    girar.type = "button";
    girar.id = "rc47-girar";
    girar.className = "sr-opcao";
    girar.innerHTML = '<span aria-hidden="true">↻</span> Girar a seção (troca b e h)';
    m.controles.appendChild(girar);
    var carga = K.slider(m, { id: "rc47-carga", rotulo: "Carga no meio do vão (P)", nome: "Carga no meio do vão, em quilonewtons",
      min: 0, max: 20, passo: 0.5, valor: 3, texto: function (v) { return curto(v) + " kN"; } });
    var vao = K.slider(m, { id: "rc47-vao", rotulo: "Vão da viga (L)", nome: "Vão da viga, em metros",
      min: 1, max: 8, passo: 0.5, valor: 2, texto: function (v) { return n(v, 1) + " m"; } });
    var normal = K.slider(m, { id: "rc47-n", rotulo: "Carga no pilar (N)", nome: "Carga no pilar, em quilonewtons",
      min: 0, max: 600, passo: 10, valor: 200, texto: function (v) { return n(v) + " kN"; } });
    var exc = K.slider(m, { id: "rc47-e", rotulo: "Distância da carga ao centro (e)", nome: "Distância da carga ao centro do pilar, em centímetros",
      min: 0, max: 20, passo: 0.5, valor: 3, texto: function (v) { return curto(v) + " cm"; } });
    var conta = K.passos(m);
    var g = K.el("g", null, svg);

    function avisar(inp) { inp.dispatchEvent(new Event("input", { bubbles: true })); }
    girar.addEventListener("click", function () {
      var b = largura.value;
      largura.value = altura.value;
      altura.value = b;
      avisar(largura); avisar(altura);
    });
    function ver(inp, sim) { var caixa = inp.closest(".sr-slider"); if (caixa) caixa.hidden = !sim; }
    // cada modo lembra a sua seção: a tábua começa 20 × 5 e o pilar, 20 × 30
    var secoes = { viga: [20, 5], pilar: [20, 30] }, modoAntes = "viga";
    var viuReprovar = false;

    K.aoMudar(m, function () {
      var md = modo.valor();
      if (md !== modoAntes) {
        secoes[modoAntes] = [Number(largura.value), Number(altura.value)];
        largura.value = secoes[md][0];
        altura.value = secoes[md][1];
        modoAntes = md;
        avisar(largura); avisar(altura);
      }
      var viga = md === "viga";
      ver(carga, viga); ver(vao, viga); ver(normal, !viga); ver(exc, !viga);

      var B = Number(largura.value), H = Number(altura.value);
      var A = B * H, I = B * H * H * H / 12, y = H / 2;
      g.innerHTML = "";

      // ---- a seção, em escala (1 cm = 4,5 px) ----
      var ESC = 4.5, SX = 125, SY = 128;
      var w = (viga ? B : H) * ESC, hp = (viga ? H : B) * ESC;
      K.el("rect", { x: d1(SX - w / 2), y: d1(SY - hp / 2), width: d1(w), height: d1(hp), class: viga ? "sv-madeira" : "sv-pedra" }, g);
      K.texto(g, SX, 18, viga ? "a seção da tábua" : "a seção do pilar, vista de cima", { class: "sv-rotulo", "text-anchor": "middle" });
      if (viga) {
        K.el("line", { x1: d1(SX - w / 2 - 12), y1: SY, x2: d1(SX + w / 2 + 12), y2: SY, stroke: TINTA, "stroke-width": 1.4, "stroke-dasharray": "6 4" }, g);
        K.texto(g, SX, 246, "b = " + B + " cm · h = " + H + " cm", { "text-anchor": "middle" });
      } else {
        // o terço central (na direção da carga) e o ponto onde a carga cai
        K.el("rect", { x: d1(SX - w / 6), y: d1(SY - hp / 2), width: d1(w / 3), height: d1(hp), fill: "#4f8a3b", opacity: 0.35 }, g);
        K.el("circle", { cx: d1(SX + Number(exc.value) * ESC), cy: SY, r: 5, fill: LARANJA, stroke: TINTA, "stroke-width": 1.4 }, g);
        K.texto(g, SX, 246, "h = " + H + " cm (na direção da carga) · b = " + B + " cm", { "text-anchor": "middle" });
      }

      var itens, ok, M, sigMPa, flecha, flechaLim;
      if (viga) {
        var Pk = Number(carga.value), Lm = Number(vao.value);
        M = Pk * Lm / 4;                   // kN·m
        var Mcm = M * 100;                 // kN·cm
        var sigKN = Mcm * y / I;           // kN/cm²
        sigMPa = sigKN * 10;
        flecha = Pk * Math.pow(Lm, 3) / (48 * MADEIRA_E * I) * 1e5; // mm
        flechaLim = Lm * 1000 / 200;
        var okT = sigMPa <= MADEIRA_LIM + 1e-9, okF = flecha <= flechaLim + 1e-9;
        ok = okT && okF;

        // diagrama de tensões ao lado da seção
        var DX = 292, topo = SY - H * ESC / 2, base = SY + H * ESC / 2;
        var px = function (v) { return 46 * (1 - Math.exp(-Math.abs(v) / 14)); };
        var a = px(sigMPa), aL = px(MADEIRA_LIM);
        K.el("line", { x1: DX, y1: d1(topo - 8), x2: DX, y2: d1(base + 8), stroke: TINTA, "stroke-width": 1.4 }, g);
        if (a > 0.2) {
          K.el("path", { d: "M" + DX + " " + d1(topo) + "H" + d1(DX - a) + "L" + DX + " " + SY + "Z", fill: CIANO, opacity: 0.55, stroke: CIANO, "stroke-width": 1.2 }, g);
          K.el("path", { d: "M" + DX + " " + d1(base) + "H" + d1(DX + a) + "L" + DX + " " + SY + "Z", fill: VERMELHO, opacity: 0.5, stroke: VERMELHO, "stroke-width": 1.2 }, g);
        }
        [-1, 1].forEach(function (k) {
          K.el("line", { x1: d1(DX + k * aL), y1: d1(topo - 6), x2: d1(DX + k * aL), y2: d1(base + 6), stroke: VERMELHO, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0.8 }, g);
        });
        K.texto(g, DX, d1(topo - 12), "espreme " + s3(sigMPa) + " MPa", { "text-anchor": "middle", class: "sv-texto sv-numero" });
        K.texto(g, DX, d1(base + 20), "estica " + s3(sigMPa) + " MPa", { "text-anchor": "middle", class: "sv-texto sv-numero" });
        K.texto(g, DX, d1(base + 34), "tracejado: o limite", { "text-anchor": "middle", class: "sv-texto sv-numero" });

        // a viga vista de lado, com a flecha exagerada
        var X1 = 368, X2 = 584, YV = 120, esp = Math.max(3, Math.min(36, H * 1.1));
        var amp = Pk > 0 ? 42 * (1 - Math.exp(-flecha / 12)) : 0, XM = (X1 + X2) / 2;
        K.el("line", { x1: X1, y1: YV, x2: X2, y2: YV, class: "sv-tracejado" }, g);
        K.el("path", { d: "M" + X1 + " " + YV + "Q" + XM + " " + d1(YV + 2 * amp) + " " + X2 + " " + YV + "V" + d1(YV + esp) + "Q" + XM + " " + d1(YV + esp + 2 * amp) + " " + X1 + " " + d1(YV + esp) + "Z",
          class: "sv-madeira" }, g);
        apoio(K, g, X1, d1(YV + esp), false);
        apoio(K, g, X2, d1(YV + esp), true);
        if (Pk > 0) {
          K.seta(g, XM, d1(YV + amp - 26 - Math.min(Pk, 20) * 1.6), XM, d1(YV + amp - 2), LARANJA, 4);
          K.texto(g, XM, 26, "P = " + curto(Pk) + " kN", { class: "sv-valor", "text-anchor": "middle" });
        }
        K.texto(g, XM, 212, "flecha " + s3(flecha) + " mm (até " + s3(flechaLim) + ")", { "text-anchor": "middle" });
        cota(K, g, X1, 226, X2, 226);
        K.texto(g, XM, 246, "L = " + n(Lm, 1) + " m", { "text-anchor": "middle" });

        K.mostrar(m, [
          ["Momento de inércia", "I = " + s3(I) + " cm⁴"],
          ["Tensão máxima", s3(sigMPa) + " MPa (até " + MADEIRA_LIM + " MPa)"],
          ["Flecha", s3(flecha) + " mm (até " + s3(flechaLim) + " mm)"],
        ]);
        itens = [
          { t: "Momento no meio do vão: a carga no meio de uma viga apoiada nas duas pontas (runa 3.6).",
            c: "M = P × L ÷ 4 = " + curto(Pk) + " × " + curto(Lm) + " ÷ 4 = <b>" + curto(M) + " kN·m</b> = " + curto(Mcm) + " kN·cm" },
          { t: "Momento de inércia do retângulo: a altura entra ao cubo!",
            c: "I = b × h³ ÷ 12 = " + B + " × " + H + "³ ÷ 12 = <b>" + s3(I) + " cm⁴</b>" },
          { t: "A fibra mais longe da linha neutra fica na metade da altura.",
            c: "y = h ÷ 2 = <b>" + curto(y) + " cm</b>" },
          { t: "Tensão da flexão (fórmula de Navier). Com kN e cm, sai em kN/cm²; vezes 10, em MPa.",
            c: "σ = M × y ÷ I = " + curto(Mcm) + " × " + curto(y) + " ÷ " + s3(I) + " = " + s3(sigKN) + " kN/cm² = <b>" + s3(sigMPa) + " MPa</b> (em cima espreme, embaixo estica)" },
          { t: "Flecha no meio, com o E da madeira (runa 3.7): 14,5 GPa = 14.500 MPa. Força em N e medidas em mm:",
            c: "δ = P × L³ ÷ (48 × E × I) = " + n(Pk * 1000) + " × " + n(Lm * 1000) + "³ ÷ (48 × 14.500 × " + n(I * 1e4) + ") = <b>" + s3(flecha) + " mm</b> (máximo: L ÷ 200 = " + s3(flechaLim) + " mm)" },
        ];
        if (Pk === 0) K.veredito(m, "neutro", "Sem carga, a viga nem enverga. Ponha peso no meio do vão.");
        else if (!okT && !okF) K.veredito(m, "perigo", "Reprovada duas vezes: a tensão (" + s3(sigMPa) + " MPa) passou de " + MADEIRA_LIM + " MPa e a flecha (" + s3(flecha) + " mm) passou de L ÷ 200.");
        else if (!okT) K.veredito(m, "perigo", "Reprovada na tensão: " + s3(sigMPa) + " MPa é mais do que os " + MADEIRA_LIM + " MPa que esta madeira aguenta com segurança.");
        else if (!okF) K.veredito(m, "alerta", "Aguenta, mas enverga demais: a flecha (" + s3(flecha) + " mm) passou de L ÷ 200. O piso balançaria e o forro racharia.");
        else K.veredito(m, "ok", "Aprovada! Tensão de " + s3(sigMPa) + " MPa (até " + MADEIRA_LIM + ") e flecha de " + s3(flecha) + " mm (até " + s3(flechaLim) + ").");
        if (B === 20 && H === 5 && Pk > 0 && !ok) viuReprovar = true;
        if (viuReprovar && B === 5 && H === 20 && ok && Pk > 0) {
          K.cumprir(m, "16 vezes! Em pé, a mesma tábua ficou 16 vezes mais rígida (I) e 4 vezes mais forte: o que Galileu notou em 1638.");
        }
      } else {
        var N = Number(normal.value), e = Number(exc.value);
        var sN = N / A, Mp = N * e, sM = Mp * y / I;     // kN/cm²
        var c1 = sN * 10, c2 = sM * 10;                   // MPa
        var lado = c1 + c2, oposto = c1 - c2, nucleo = H / 6;
        var tracao = oposto < -1e-9;

        // o pilar visto de lado
        var XC = 455, PW = H * 2.6, TOP = 44, BASE = 176, YD = 206;
        var xl = XC - PW / 2, xr = XC + PW / 2, xe = XC + e * 2.6;
        K.el("rect", { x: d1(xl), y: TOP, width: d1(PW), height: BASE - TOP, class: "sv-pedra" }, g);
        K.el("line", { x1: XC, y1: TOP - 8, x2: XC, y2: BASE + 6, stroke: TINTA, "stroke-width": 1.2, "stroke-dasharray": "6 4", opacity: 0.7 }, g);
        if (xe > xr - 2) {
          // carga fora do pilar: ela chega por um consolo
          K.el("path", { d: "M" + d1(xr) + " " + TOP + "H" + d1(xe + 9) + "V" + (TOP + 10) + "L" + d1(xr) + " " + (TOP + 26) + "Z", class: "sv-pedra" }, g);
        }
        if (N > 0) {
          K.seta(g, d1(xe), 6, d1(xe), TOP - 2, LARANJA, 4);
          K.texto(g, d1(xe + (e > 0 ? 8 : -8)), 18, "N = " + n(N) + " kN", { class: "sv-valor", "text-anchor": e > 0 ? "start" : "end" });
        }
        if (e > 0) {
          cota(K, g, XC, TOP + 40, d1(xe), TOP + 40);
          K.texto(g, d1((XC + xe) / 2), TOP + 34, "e", { "text-anchor": "middle", class: "sv-valor" });
        }
        // a base: terço central (verde), ponto da carga e o diagrama de tensões
        K.el("line", { x1: d1(xl - 8), y1: YD, x2: d1(xr + 8), y2: YD, stroke: TINTA, "stroke-width": 1.6 }, g);
        K.el("rect", { x: d1(XC - PW / 6), y: YD - 3, width: d1(PW / 3), height: 6, fill: "#4f8a3b", opacity: 0.85 }, g);
        var kd = function (v) { return 28 * (1 - Math.exp(-Math.abs(v) / 5)); };
        if (N > 0) {
          if (!tracao) {
            K.el("path", { d: "M" + d1(xl) + " " + YD + "H" + d1(xr) + "V" + d1(YD + kd(lado)) + "L" + d1(xl) + " " + d1(YD + kd(oposto)) + "Z", fill: CIANO, opacity: 0.5, stroke: CIANO, "stroke-width": 1.2 }, g);
          } else {
            var x0 = xl + (-oposto) / (lado - oposto) * PW;
            K.el("path", { d: "M" + d1(x0) + " " + YD + "H" + d1(xr) + "V" + d1(YD + kd(lado)) + "Z", fill: CIANO, opacity: 0.5, stroke: CIANO, "stroke-width": 1.2 }, g);
            K.el("path", { d: "M" + d1(xl) + " " + YD + "H" + d1(x0) + "L" + d1(xl) + " " + d1(YD - kd(oposto)) + "Z", fill: VERMELHO, opacity: 0.55, stroke: VERMELHO, "stroke-width": 1.2 }, g);
          }
          K.texto(g, d1(xr + 6), d1(YD + 20), "espreme " + s3(lado), { class: "sv-texto sv-numero" });
          K.texto(g, d1(xl - 6), d1(YD + (tracao ? -10 : 20)), (tracao ? "estica " + s3(-oposto) : "espreme " + s3(oposto)), { class: "sv-texto sv-numero", "text-anchor": "end" });
        }
        K.texto(g, XC, 252, "tensões na base, em MPa (verde: o terço central)", { "text-anchor": "middle", class: "sv-texto sv-numero" });

        ok = !tracao;
        K.mostrar(m, [
          ["Lado da carga", "espreme " + s3(lado) + " MPa"],
          ["Lado de lá", tracao ? "estica " + s3(-oposto) + " MPa" : "espreme " + s3(oposto) + " MPa"],
          ["Terço central", "e até " + n(nucleo, 2) + " cm"],
        ]);
        itens = [
          { t: "Área da seção.", c: "A = b × h = " + B + " × " + H + " = <b>" + n(A) + " cm²</b>" },
          { t: "A parte que espreme a seção inteira por igual (compressão simples).",
            c: "N ÷ A = " + n(N) + " ÷ " + n(A) + " = " + s3(sN) + " kN/cm² = <b>" + s3(c1) + " MPa</b>" },
          { t: "A carga fora do centro também dobra o pilar: momento = força × distância.",
            c: "M = N × e = " + n(N) + " × " + curto(e) + " = <b>" + curto(Mp) + " kN·cm</b>" },
          { t: "A parte da flexão, com I = b·h³ ÷ 12 e y = h ÷ 2 (h é a medida na direção da carga).",
            c: "I = " + s3(I) + " cm⁴ · y = " + curto(y) + " cm → M × y ÷ I = " + s3(sM) + " kN/cm² = <b>" + s3(c2) + " MPa</b>" },
          { t: "Somando as duas partes (flexão composta): σ = N ÷ A ± M × y ÷ I.",
            c: "lado da carga: " + s3(c1) + " + " + s3(c2) + " = <b>" + s3(lado) + " MPa espremendo</b> · lado de lá: " + s3(c1) + " − " + s3(c2) + " = <b>" +
              (tracao ? s3(-oposto) + " MPa esticando" : s3(oposto) + " MPa espremendo") + "</b>" },
          { t: "Regra do terço central (runa 2.4): nenhum lado estica se e ≤ h ÷ 6.",
            c: "h ÷ 6 = " + n(nucleo, 2) + " cm → e = " + curto(e) + " cm fica <b>" + (e <= nucleo + 1e-9 ? "DENTRO" : "FORA") + "</b>" },
        ];
        if (N === 0) K.veredito(m, "neutro", "Sem carga, o pilar descansa. Ponha peso nele.");
        else if (!tracao) K.veredito(m, "ok", e === 0 ? "Carga no centro: a seção inteira espreme por igual (" + s3(c1) + " MPa)."
          : "A seção inteira está espremida: a carga caiu dentro do terço central (e até " + n(nucleo, 2) + " cm).");
        else if (-oposto > CONCRETO_TRACAO) K.veredito(m, "perigo", "O lado de lá estica " + s3(-oposto) + " MPa, mais do que os 2,9 MPa que o concreto aguenta puxado (runa 3.7): ele racha. Um pilar assim precisa de armadura.");
        else K.veredito(m, "alerta", "A carga saiu do terço central: o lado de lá já estica " + s3(-oposto) + " MPa. O concreto ainda aguenta (até uns 2,9 MPa), mas está no limite.");
      }
      conta.mostrar(itens);
    });
  }

  // =====================================================================
  // 4.8 — O CÍRCULO DE MOHR (tensões principais)
  // =====================================================================
  // Desenha um quadradinho de material girado "fi" graus (anti-horário), com
  // as tensões normais sA (faces de normal fi) e sB (faces de normal fi+90°)
  // e o cisalhamento tau. Positivo puxa (vermelho), negativo espreme (ciano).
  function quadradinho(K, g, cx, cy, a, fi, sA, sB, tau) {
    var TINTA = K.cores.TINTA, CIANO = K.cores.CIANO, VERMELHO = K.cores.VERMELHO;
    var r = fi * Math.PI / 180;
    var ux = Math.cos(r), uy = -Math.sin(r), vx = -Math.sin(r), vy = -Math.cos(r);
    var cantos = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(function (k) {
      return d1(cx + a * (k[0] * ux + k[1] * vx)) + " " + d1(cy + a * (k[0] * uy + k[1] * vy));
    });
    K.el("path", { d: "M" + cantos.join("L") + "Z", fill: "#e9dcbc", stroke: TINTA, "stroke-width": 1.6 }, g);
    var tam = function (v) { return 6 + Math.min(Math.abs(v), 120) * 0.2; };
    function normal(nx, ny, v) {
      if (Math.abs(v) < 0.5) return;
      var L = tam(v), cor = v > 0 ? VERMELHO : CIANO;
      [1, -1].forEach(function (k) {
        var fx = cx + k * nx * (a + 13), fy = cy + k * ny * (a + 13);
        var ox = fx + k * nx * L, oy = fy + k * ny * L;
        if (v > 0) K.seta(g, fx, fy, ox, oy, cor, 2.4); else K.seta(g, ox, oy, fx, fy, cor, 2.4);
      });
    }
    normal(ux, uy, sA);
    normal(vx, vy, sB);
    if (Math.abs(tau) >= 0.5) {
      var L = Math.min(tam(tau), 2 * a - 2), sg = tau > 0 ? 1 : -1;
      [[ux, uy, vx, vy], [-ux, -uy, -vx, -vy], [vx, vy, ux, uy], [-vx, -vy, -ux, -uy]].forEach(function (f) {
        var px = cx + f[0] * (a + 6), py = cy + f[1] * (a + 6);
        var dx = f[2] * sg * L / 2, dy = f[3] * sg * L / 2;
        K.seta(g, px - dx, py - dy, px + dx, py + dy, ROXO, 2);
      });
    }
  }

  function calc48(painel, K) {
    var TINTA = K.cores.TINTA;
    var m = K.moldura(painel, {
      id: "4.8", larg: 600, alt: 280,
      prancha: ["XXXV", "Do quadradinho que gira e do círculo que guarda todas as tensões"],
      intro: "Num quadradinho de material agem σx, σy e o cisalhamento τxy. Mexa nos três e veja o círculo de Mohr nascer: o centro é a média, o raio sai de Pitágoras, " +
        "e as pontas do círculo no eixo são as tensões principais. Positivo puxa, negativo espreme.",
      missao: "faça o teste do giz: deixe só o cisalhamento (σx = 0 e σy = 0, com τxy diferente de zero). Em que ângulo aparece o maior puxão, e de que tamanho?",
      nota: "As contas são as dos livros de Resistência dos Materiais. Aqui, o τ positivo do círculo fica para cima; alguns livros desenham para baixo, " +
        "mas o círculo e as tensões principais são os mesmos. O ângulo θ sai do eixo x, girando no sentido anti-horário.",
    });
    var svg = m.svg;
    var mpa = function (v) { return v === 0 ? "0" : n(v) + " MPa" + (v > 0 ? " (puxa)" : " (espreme)"); };
    var sxI = K.slider(m, { id: "rc48-sx", rotulo: "Tensão na direção x (σx)", nome: "Tensão normal na direção x, em megapascals",
      min: -100, max: 100, passo: 5, valor: 60, texto: mpa });
    var syI = K.slider(m, { id: "rc48-sy", rotulo: "Tensão na direção y (σy)", nome: "Tensão normal na direção y, em megapascals",
      min: -100, max: 100, passo: 5, valor: -20, texto: mpa });
    var txyI = K.slider(m, { id: "rc48-txy", rotulo: "Cisalhamento (τxy)", nome: "Tensão de cisalhamento, em megapascals",
      min: -100, max: 100, passo: 5, valor: 30, texto: function (v) { return n(v) + " MPa"; } });
    var conta = K.passos(m);
    var g = K.el("g", null, svg);

    K.aoMudar(m, function () {
      var sx = Number(sxI.value), sy = Number(syI.value), t = Number(txyI.value);
      var C = (sx + sy) / 2, a = (sx - sy) / 2, R = Math.sqrt(a * a + t * t);
      var s1 = C + R, s2 = C - R;
      var ponto = R < 1e-9;
      var dois = ponto ? 0 : Math.atan2(2 * t, sx - sy) * 180 / Math.PI;
      var th = dois / 2;

      // ---- desenho ----
      g.innerHTML = "";
      quadradinho(K, g, 82, 78, 21, 0, sx, sy, t);
      K.texto(g, 150, 70, "1 · como chega", { class: "sv-rotulo" });
      quadradinho(K, g, 82, 206, 21, th, s1, s2, 0);
      K.texto(g, 150, 198, "2 · girado " + n(th, 1) + "°", { class: "sv-rotulo" });
      K.texto(g, 150, 216, ponto ? "(igual em toda direção)" : "só σ1 e σ2, sem τ", { class: "sv-texto sv-numero" });

      var OX = 432, OY = 140, k = 112 / Math.max(Math.abs(s1), Math.abs(s2), 20);
      K.seta(g, 282, OY, 590, OY, TINTA, 1.4);
      K.seta(g, OX, 266, OX, 14, TINTA, 1.4);
      K.texto(g, 586, OY - 8, "σ", { class: "sv-rotulo", "text-anchor": "end" });
      K.texto(g, OX - 8, 22, "τ", { class: "sv-rotulo", "text-anchor": "end" });
      var cx = OX + C * k;
      if (ponto) {
        K.el("circle", { cx: d1(cx), cy: OY, r: 5, fill: TINTA }, g);
      } else {
        K.el("circle", { cx: d1(cx), cy: OY, r: d1(R * k), fill: "rgba(199, 91, 18, 0.12)", stroke: TINTA, "stroke-width": 1.8 }, g);
        var X = [OX + sx * k, OY - t * k], Y = [OX + sy * k, OY + t * k];
        K.el("line", { x1: d1(X[0]), y1: d1(X[1]), x2: d1(Y[0]), y2: d1(Y[1]), class: "sv-tracejado" }, g);
        K.el("circle", { cx: d1(X[0]), cy: d1(X[1]), r: 4.5, fill: ROXO }, g);
        K.el("circle", { cx: d1(Y[0]), cy: d1(Y[1]), r: 4.5, fill: ROXO }, g);
        // X e Y: o rótulo fica do lado de fora do círculo
        [[X, "X"], [Y, "Y"]].forEach(function (q) {
          var ux = (q[0][0] - cx) / (R * k), uy = (q[0][1] - OY) / (R * k);
          K.texto(g, d1(q[0][0] + ux * 14), d1(q[0][1] + uy * 14 + 4), q[1], { class: "sv-rotulo", "text-anchor": "middle" });
        });
        K.el("circle", { cx: d1(cx), cy: d1(OY - R * k), r: 3.5, fill: TINTA }, g);
        K.texto(g, d1(cx + 8), d1(OY - R * k + 14), "τmax", { class: "sv-texto sv-numero" });
        K.el("circle", { cx: d1(OX + s1 * k), cy: OY, r: 5, fill: LARANJA, stroke: TINTA, "stroke-width": 1.2 }, g);
        K.el("circle", { cx: d1(OX + s2 * k), cy: OY, r: 5, fill: LARANJA, stroke: TINTA, "stroke-width": 1.2 }, g);
        K.texto(g, d1(OX + s1 * k + 4), OY + 18, "σ1", { class: "sv-rotulo" });
        K.texto(g, d1(OX + s2 * k - 4), OY + 18, "σ2", { class: "sv-rotulo", "text-anchor": "end" });
      }
      K.el("circle", { cx: d1(cx), cy: OY, r: 2.5, fill: TINTA }, g);

      // ---- números e conta ----
      K.mostrar(m, [
        ["Centro e raio", "C = " + curto(C) + " MPa · R = " + n(R, 1) + " MPa"],
        ["Tensões principais", "σ1 = " + n(s1, 1) + " · σ2 = " + n(s2, 1) + " MPa"],
        ["Ângulo do σ1", ponto ? "qualquer direção" : "θ = " + n(th, 1) + "°"],
      ]);
      var angulo;
      if (ponto) angulo = { t: "Para que lado girar o quadradinho:", c: "o círculo virou um ponto: <b>qualquer direção</b> é principal" };
      else if (sx === sy) angulo = { t: "Para que lado girar o quadradinho (com σx = σy, a tangente fica infinita):", c: "2θ = " + n(dois, 1) + "° → <b>θ = " + n(th, 1) + "°</b> (a direção do σ1)" };
      else angulo = { t: "Para que lado girar o quadradinho:",
        c: "tg 2θ = 2τxy ÷ (σx − σy) = " + curto(2 * t) + " ÷ " + par(sx - sy) + " → 2θ = " + n(dois, 1) + "° → <b>θ = " + n(th, 1) + "°</b> (a direção do σ1)" };
      conta.mostrar([
        { t: "Centro do círculo: a média das duas tensões normais.",
          c: "C = (σx + σy) ÷ 2 = (" + curto(sx) + " + " + par(sy) + ") ÷ 2 = <b>" + curto(C) + " MPa</b>" },
        { t: "Raio: a hipotenusa de um triângulo (Pitágoras).",
          c: "R = √[((σx − σy) ÷ 2)² + τxy²] = √(" + par(a) + "² + " + par(t) + "²) = <b>" + n(R, 1) + " MPa</b>" },
        { t: "Tensões principais: as duas pontas do círculo no eixo.",
          c: "σ1 = C + R = <b>" + n(s1, 1) + " MPa</b> · σ2 = C − R = <b>" + n(s2, 1) + " MPa</b>" },
        { t: "O maior cisalhamento é o próprio raio, a 45° das direções principais.",
          c: "τmax = R = <b>" + n(R, 1) + " MPa</b>" },
        angulo,
      ]);

      if (ponto) K.veredito(m, "neutro", "O círculo virou um ponto: a tensão é igual em todas as direções, e não há cisalhamento em nenhuma delas.");
      else if (s1 > 1e-9) K.veredito(m, "alerta", "O maior puxão é σ1 = " + n(s1, 1) + " MPa, a " + n(th, 1) + "° do eixo x. Num material frágil (concreto, giz, vidro), a rachadura nasce perpendicular a essa direção.");
      else K.veredito(m, "ok", "Tudo espremido: até o maior valor, σ1 = " + n(s1, 1) + " MPa, aperta. Nenhuma direção é puxada, e o concreto adora isso.");

      if (sx === 0 && sy === 0 && t !== 0) K.cumprir(m, "45° e σ1 = τ! Torcer cria cisalhamento puro, e o maior puxão fica a 45°: por isso o giz quebra em espiral.");
    });
  }

  // =====================================================================
  // OS TEXTOS, AS FICHAS E AS PERGUNTAS DO GRIMÓRIO
  // =====================================================================
  var RM = "Mecânica dos Sólidos (EESC-USP e UFSC), Resistência dos Materiais (UFRJ) e Resistência dos Materiais e Estática das Construções (Poli-USP)";

  runasCalculo.registrar({
    etapa: 1,
    runas: [
      {
        id: "3.7", reino: "bloco3", titulo: "🔢 3.7 — O Número da Rigidez",
        faculdade: RM + ". O E do concreto volta em Materiais de Construção.",
        leiaAntes: ["3.4", "4.1", "4.2"],
        calculadora: calc37,
        card: {
          subtitle: "Módulo de elasticidade e coeficiente de Poisson",
          desc: "Na runa 3.4 você viu que o aço é uma mola gigante. Agora essa mola ganha um número: o módulo de elasticidade E, a tensão dividida pela deformação (E = σ ÷ ε). " +
            "Quanto maior o E, mais teimoso é o material: o aço tem uns 200 GPa, o alumínio 70, um concreto comum uns 27 e a madeira uns 18, puxada ao longo das fibras. " +
            "E tem mais: quem estica também afina. Quanto afina é o coeficiente de Poisson, ν.",
          principal: "A rolha de cortiça é campeã por um motivo escondido: o coeficiente de Poisson dela é quase zero! Empurrada para dentro da garrafa, ela encolhe sem engordar dos lados " +
            "e escorrega pelo gargalo. Uma rolha de borracha maciça, com Poisson perto de 0,5, engorda quando é apertada e trava. Se as garrafas fossem tampadas com borracha, o que daria mais trabalho: pôr a rolha ou tirar?",
          secreta1: "O Homem Que Sabia Demais: o número da rigidez também se chama módulo de Young, por causa do inglês Thomas Young, que o descreveu em 1807. Young era médico, " +
            "mostrou que a luz se comporta como onda e ainda deu os primeiros passos para decifrar os hieróglifos da Pedra de Roseta, antes de o francês Champollion terminar o serviço. " +
            "Mas a ideia já tinha passado por outras cabeças: Leonhard Euler a usava em 1727, e o italiano Giordano Riccati fez experimentos com ela em 1782. Por que será que o nome ficou com Young?",
          secreta2: "Os Materiais do Contra: existem materiais que, puxados, ENGORDAM em vez de afinar. O coeficiente de Poisson deles é negativo! São os auxéticos. " +
            "Em 1987, o pesquisador Roderic Lakes mostrou como fazer uma espuma assim: apertando a espuma comum por todos os lados e aquecendo, até as paredinhas dobrarem para dentro. " +
            "Hoje se estudam auxéticos para capacetes, joelheiras e coletes, porque numa pancada o material corre para o lugar atingido. Como seria um tênis feito disso?",
          dica: "💡 Nas contas de projeto, use E = 200 GPa para os perfis de aço (NBR 8800) e 210 GPa para as barras do concreto armado (NBR 6118). " +
            "O E do concreto sai da própria resistência: num concreto de 30 MPa, a norma dá uns 27 GPa. E o Poisson? 0,3 para o aço e 0,2 para o concreto.",
          desafio: "Na runa 4.2 você emendou dois elásticos em fila. Agora pendure o mesmo estojo em dois elásticos iguais lado a lado, dividindo o peso. " +
            "A conta δ = P·L ÷ (E·A) promete o quê para o esticão, se a área dobrou? Meça e confira. Depois, na calculadora, descubra quantos quilos seriam precisos " +
            "para esticar só 1 mm uma barra de aço de 1 m de comprimento e 1 cm² de área.",
          fechamento: "Cada material guarda um número secreto; quem o conhece prevê quanto a forma vai ceder.",
        },
        grimorio: [
          ["3.7", "O que é o módulo de elasticidade?", "o que e o modulo de young|o que e o numero da rigidez|quanto o material estica",
            "modulo elasticidade young rigidez numero gpa",
            "É o número da rigidez de cada material: a tensão dividida pela deformação (E = σ ÷ ε). Quanto maior, menos o material estica. O aço tem uns 200 GPa, o alumínio 70, um concreto comum uns 27 e a madeira uns 18, puxada ao longo das fibras."],
          ["3.7", "O que é o coeficiente de Poisson?", "por que a barra afina quando estica|o que e poisson",
            "poisson coeficiente afina engorda grossura",
            "É quanto a peça afina quando é esticada, comparado com o quanto ela estica. O aço tem uns 0,3, o concreto 0,2, a borracha quase 0,5 e a cortiça quase zero. E existem os auxéticos, que engordam quando são puxados: o Poisson deles é negativo!"],
          ["3.7", "Por que a rolha de cortiça entra na garrafa?", "rolha de cortica|por que a rolha nao trava",
            "rolha cortica garrafa gargalo",
            "Porque o coeficiente de Poisson da cortiça é quase zero: empurrada para dentro, ela encolhe sem engordar dos lados e escorrega pelo gargalo. Uma rolha de borracha maciça engordaria e travaria."],
          ["3.7", "Quem foi Thomas Young?", "por que se chama modulo de young|young e os hieroglifos",
            "thomas young hieroglifos roseta luz",
            "Um médico e cientista inglês que descreveu o módulo de elasticidade em 1807; por isso ele também se chama módulo de Young. Young mostrou que a luz se comporta como onda e deu os primeiros passos para decifrar os hieróglifos da Pedra de Roseta!"],
        ],
      },
      {
        id: "4.7", reino: "bloco4", titulo: "🏋️ 4.7 — A Forma Que Aguenta",
        faculdade: RM + ". A flexão composta volta em Concreto Armado, no cálculo dos pilares.",
        leiaAntes: ["3.6", "4.3", "3.7"],
        calculadora: calc47,
        card: {
          subtitle: "Momento de inércia, flexão e flexão composta",
          desc: "Duas vigas com a mesma quantidade de madeira podem ter forças muito diferentes. O segredo é a forma: quanto mais material longe do meio da altura (a linha neutra), " +
            "mais a viga resiste a dobrar. O número que mede isso é o momento de inércia, I. Num retângulo, I = b·h³ ÷ 12: a altura h entra ao cubo! " +
            "Com ele, a tensão da flexão sai da fórmula de Navier: σ = M·y ÷ I.",
          principal: "Galileu Galilei escreveu em 1638, no livro Duas Novas Ciências, que uma régua em pé (de cutelo) aguenta mais do que deitada, na proporção da largura pela espessura. " +
            "Uma tábua de 20 × 5 cm em pé é 4 vezes mais forte e 16 vezes mais rígida do que deitada, com a mesma madeira! É por isso que as vigas dos telhados quase sempre ficam em pé. " +
            "Será que existe uma forma ainda melhor do que o retângulo em pé?",
          secreta1: "O Segredo do Perfil I: a resposta para a pergunta de Galileu é tirar material do meio, onde a tensão é pequena, e levar para longe, onde ela é grande. " +
            "Assim nasce o perfil I: duas mesas largas lá longe e uma alma fina segurando as duas. Com a mesma quantidade de aço, ele fica bem mais rígido do que um retângulo. " +
            "A natureza usa o mesmo truque: o bambu e os ossos longos são ocos. Por que o miolo de uma viga quase não faz falta?",
          secreta2: "O Terço Central Revelado: lembra da regra da runa 2.4, de que a seta precisa cair no terço central da base? Ela sai da flexão composta! " +
            "Num pilar com a carga fora do centro, a tensão é σ = N ÷ A ± M·y ÷ I: uma parte espreme tudo por igual e a outra dobra. Enquanto a carga ficar a até h ÷ 6 do centro, " +
            "a primeira parte vence e a base inteira continua espremida. Passou disso, um lado começa a ser puxado, e a pedra racha. Como os construtores antigos sabiam disso sem a fórmula?",
          dica: "💡 Para escolher a viga, os engenheiros usam o módulo resistente W = I ÷ y (no retângulo, W = b·h² ÷ 6): a maior tensão é σ = M ÷ W. " +
            "E não esqueça a flecha, que depende de E·I: uma viga pode aguentar a tensão e, mesmo assim, envergar demais.",
          desafio: "Apoie uma régua de 30 cm entre dois livros, deitada, ponha uma borracha no meio e veja quanto ela desce. Agora ponha a régua em pé (de cutelo), " +
            "segurando de leve para ela não tombar. Se a régua tem 3 cm de largura e 3 mm de espessura, quantas vezes menos ela deve descer em pé? Faça a conta com I = b·h³ ÷ 12 e confira.",
          fechamento: "Não é a quantidade de matéria que vence a flexão, e sim o lugar onde ela mora.",
        },
        grimorio: [
          ["4.7", "O que é o momento de inércia?", "o que e o I da viga|momento de inercia da secao",
            "momento inercia secao forma altura cubo",
            "É o número que mede como o material da seção está espalhado em relação à linha neutra. No retângulo, I = b·h³ ÷ 12: a altura entra ao cubo, então a mesma tábua em pé fica muitas vezes mais rígida do que deitada."],
          ["4.7", "Por que a viga em pé aguenta mais que deitada?", "tabua de cutelo|regua em pe e deitada|viga de galileu",
            "deitada cutelo tabua regua galileu pe",
            "Porque a altura entra ao cubo no momento de inércia. Galileu escreveu em 1638 que a régua em pé aguenta mais que deitada, na proporção da largura pela espessura: uma tábua de 20 × 5 cm em pé é 4 vezes mais forte e 16 vezes mais rígida."],
          ["4.7", "Como se calcula a tensão de flexão?", "formula de navier|sigma igual a M y sobre I",
            "navier tensao flexao formula calcula",
            "Com a fórmula de Navier: σ = M·y ÷ I. Na linha neutra a tensão é zero; de um lado a viga espreme e do outro estica, e o maior valor fica na fibra mais longe do meio. Para escolher a viga, usa-se o módulo resistente W = I ÷ y."],
          ["4.7", "O que é flexão composta?", "carga fora do centro do pilar|pilar com excentricidade|de onde vem o terco central",
            "flexao composta excentricidade terco central pilar",
            "É quando a peça é espremida e dobrada ao mesmo tempo, como um pilar com a carga fora do centro: σ = N ÷ A ± M·y ÷ I. Se a carga ficar a até h ÷ 6 do centro (o terço central), a base inteira continua espremida."],
        ],
      },
      {
        id: "4.8", reino: "bloco4", titulo: "⭕ 4.8 — O Círculo de Mohr",
        faculdade: RM + ". Volta em Concreto Armado (os estribos) e em Mecânica dos Solos (o critério de Mohr-Coulomb).",
        leiaAntes: ["4.1", "4.3", "4.7"],
        calculadora: calc48,
        card: {
          subtitle: "Tensões principais e o maior cisalhamento",
          desc: "Num pontinho qualquer de uma viga, a tensão muda conforme a direção em que você olha. Gire o quadradinho de material e, numa certa direção, o puxão fica o maior possível (σ1); " +
            "na direção perpendicular, fica o menor (σ2), sem nenhum cisalhamento. São as tensões principais. Em 1882, o engenheiro alemão Christian Otto Mohr mostrou que " +
            "todas essas tensões cabem num círculo desenhado à mão.",
          principal: "Por que as vigas de concreto racham inclinadas perto dos apoios? Ali o cisalhamento é grande e o maior puxão (σ1) fica inclinado. O concreto, que é fraco quando puxado, " +
            "racha perpendicular a ele, de través. Por isso as vigas levam estribos: anéis de aço que costuram essas rachaduras. O círculo de Mohr mostra o ângulo exato. " +
            "Em que lugar da viga você acha que os estribos ficam mais juntinhos?",
          secreta1: "O Engenheiro das Ferrovias: Christian Otto Mohr (1835–1918) começou projetando pontes de ferrovia na Alemanha e depois virou professor. Além do círculo, ele deixou " +
            "um jeito de calcular flechas de vigas que até hoje se ensina, a analogia de Mohr, e uma ideia de ruptura que, juntada à do francês Coulomb, virou o critério de Mohr-Coulomb, " +
            "usado para saber quando solos e rochas cedem. Um círculo só pode mesmo explicar tanta coisa?",
          secreta2: "Ossos Torcidos: os médicos reconhecem no raio-x quando um osso quebrou por torção: a fratura sai em espiral, inclinada, como a do giz torcido. " +
            "Acontece, por exemplo, em quedas de esqui, com o pé preso na bota enquanto o corpo gira. É o círculo de Mohr escondido dentro da perna: torcer cria cisalhamento, " +
            "e o maior puxão aparece a 45°. Que outro objeto você acha que quebraria em espiral?",
          dica: "💡 Para materiais frágeis (concreto, vidro, giz, ferro fundido), compare o maior puxão, σ1, com a resistência à tração. Para os dúcteis, como o aço, " +
            "quem costuma mandar é o maior cisalhamento, τmax = R, o raio do círculo.",
          desafio: "Segure um giz de lousa pelas pontas e torça até quebrar. A quebra sai reta ou em espiral? Na calculadora, deixe só o cisalhamento (σx = 0 e σy = 0) " +
            "e descubra em que ângulo fica o maior puxão. Agora explique: por que o giz se partiu nessa direção, e o que mudaria num pedaço de arame?",
          fechamento: "Gire o olhar, e a tensão revela o seu rosto verdadeiro.",
        },
        grimorio: [
          ["4.8", "O que é o círculo de Mohr?", "circulo de mohr|como achar as tensoes principais",
            "mohr circulo desenho",
            "É um desenho que mostra num círculo só todas as tensões de um ponto, em todas as direções. O centro é a média (σx + σy) ÷ 2 e o raio sai de Pitágoras. Christian Otto Mohr o publicou em 1882."],
          ["4.8", "O que são tensões principais?", "maior e menor tensao|sigma 1 e sigma 2",
            "principais maior menor sigma direcao",
            "São o maior e o menor valor da tensão num ponto, nas direções em que o cisalhamento some; uma é perpendicular à outra. No círculo de Mohr, são as duas pontas do círculo no eixo: σ1 = C + R e σ2 = C − R."],
          ["4.8", "Por que o giz torcido quebra em espiral?", "giz quebra a 45 graus|fratura em espiral",
            "giz espiral torcido 45 graus",
            "Porque torcer cria cisalhamento, e aí o maior puxão aparece inclinado a 45°. O giz é frágil e quebra pela tração, então a quebra segue essa espiral. Os ossos quebrados por torção também mostram a fratura em espiral."],
          ["4.8", "Por que a viga de concreto racha inclinada perto do apoio?", "rachadura inclinada na viga|para que servem os estribos",
            "racha inclinada apoio estribo estribos cisalhamento",
            "Perto dos apoios o cisalhamento é grande, e o maior puxão fica inclinado. O concreto, fraco quando puxado, racha perpendicular a ele, de través. Para costurar essas rachaduras, a viga leva estribos de aço."],
        ],
      },
    ],
  });
})();
