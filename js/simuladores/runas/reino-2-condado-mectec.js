/**
 * reino-2-condado-mectec.js — SIMULADORES DAS RUNAS DO REINO 2 (Condado MecTec)
 *
 * 2.2 — Os Cavalos de Magdeburgo (o ar empurra; a árvore vale um time)
 * 2.3 — Puxar × Esmagar (frágil sem aviso, dúctil que avisa)
 * 2.4 — O Arcobotante (somar setas; a resultante precisa cair na base)
 * 2.5 — Devagar × De Repente (o peso solto vale o dobro)
 *
 * As peças de montar (moldura, slider, chave, mostrar, veredito, cumprir...)
 * vêm de simuladores-runas.js, carregado ANTES deste arquivo.
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, CIANO = p.CIANO, VERMELHO = p.VERMELHO, fmt = p.fmt, el = p.el,
      texto = p.texto, seta = p.seta, hachura = p.hachura, moldura = p.moldura, slider = p.slider,
      chave = p.chave, mostrar = p.mostrar, escolha = p.escolha, veredito = p.veredito,
      cumprir = p.cumprir, aoMudar = p.aoMudar, chao = p.chao, pintada = p.pintada;

  // =====================================================================
  // 2.2 — Os Cavalos de Magdeburgo (o ar empurra; a árvore vale um time)
  // =====================================================================
  function simMagdeburgo(painel) {
    var m = moldura(painel, {
      id: "2.2", larg: 600, alt: 240,
      prancha: ["XV", "Das meias-esferas que o ar segura e dos cavalos que puxam"],
      intro: "Duas meias-esferas de cobre encostadas. Tire o ar de dentro: o ar de FORA passa a empurrar uma contra a outra. " +
        "A força que segura é a diferença de pressão vezes a área. E se, em vez de dois times de cavalos, um lado ficar preso numa árvore?",
      missao: "separe as metades usando só UM time de cavalos e a árvore.",
      nota: "A pressão do ar (cerca de 101 kPa) é de verdade. As esferas de 50 cm e a força de cada cavalo (1,5 kN) são <b>deste modelo</b>.",
    });
    var svg = m.svg;
    var vacuo = slider(m, { id: "sr22-vacuo", rotulo: "Ar retirado de dentro", nome: "Ar retirado de dentro das esferas, em porcentagem", min: 0, max: 100, passo: 10, valor: 90,
      texto: function (v) { return v + "%"; } });
    var cavalos = slider(m, { id: "sr22-cavalos", rotulo: "Cavalos em cada time", nome: "Número de cavalos em cada time", min: 1, max: 8, valor: 8,
      texto: function (v) { return v + (v === 1 ? " cavalo" : " cavalos"); } });
    var arvore = chave(m, { id: "sr22-arvore", rotulo: "Prender um lado numa árvore" });

    var AREA = Math.PI * 0.25 * 0.25, PATM = 101.3, CAVALO = 1.5;
    chao(svg, 205, 600);
    var gCena = el("g", null, svg);
    function cavalo(g, x, olhaDir) {
      // mesma silhueta do cavalo das estradas (estradas.js), puxando para fora: de costas para a esfera
      var s = olhaDir ? 1 : -1;
      var c = el("g", { transform: "translate(" + x + " 205) scale(" + s * 1.25 + " 1.25)" }, g);
      var pernas = "M10.4-10L11.4-4.6L11-0.4M-7.6-10L-9.2-4.8L-8.2-0.4M8.4-10L9-4.6L8.8-0.4M-9.6-10L-11.2-4.8L-10.2-0.4";
      el("path", { d: pernas, fill: "none", stroke: TINTA, "stroke-width": 2.8, "stroke-linecap": "round", "stroke-linejoin": "round" }, c);
      el("path", { d: pernas, fill: "none", stroke: "#7a4a24", "stroke-width": 1.4, "stroke-linecap": "round", "stroke-linejoin": "round" }, c);
      el("path", { d: "M-12.6-13C-16.6-12.4-17.8-8-16.2-3.8C-15.2-6.2-14.6-9.4-12.4-10.8z", fill: "#3b2412", stroke: TINTA, "stroke-width": 1 }, c);
      el("path", { d: "M-12.5-9.5C-14-12.5-12-15.6-8-15.8C-3-16 2-15.4 5.5-15.6C7.5-15.8 9-17.5 10.5-20C11.8-22.2 13-24.2 14.2-25.6L14.6-27.8L16-25.9" +
        "C17.6-24.6 19.6-22 21.2-19.4C21.8-18.4 21.2-17.2 20-17.3C18.6-17.4 17.4-18 16.2-18.6C14.6-19 13.4-17.4 12.6-15C12-13 11.6-11 10.6-9.6" +
        "C7-8.2-3-8-8-8.4C-10.5-8.6-12-8.6-12.5-9.5z", fill: "#7a4a24", stroke: TINTA, "stroke-width": 1.1, "stroke-linejoin": "round" }, c);
      el("path", { d: "M10.3-20.3C11.6-22.6 12.9-24.6 14.3-25.9L13.4-23.4L14.6-22.6L12.6-21.4L13.4-20.2L11.4-19.3z", fill: "#3b2412" }, c);
      el("circle", { cx: 17.3, cy: -23, r: 0.6, fill: TINTA }, c);
    }

    aoMudar(m, function () {
      var v = Number(vacuo.value) / 100, n = Number(cavalos.value), comArvore = arvore.ligado();
      var forcaAr = PATM * v * AREA;          // kN que seguram as metades
      var puxao = n * CAVALO;                 // kN: a força que atravessa a junta é a de UM time
      var separa = puxao > forcaAr;
      gCena.innerHTML = "";
      var CX = 300, CY = 150, R = 38, folga = separa ? 26 : 0;
      // setas do ar empurrando (de fora para dentro)
      for (var k = 0; k < 10; k++) {
        var a = k * Math.PI / 5 + Math.PI / 10, comp = 6 + 22 * v;
        var x2 = CX + Math.cos(a) * (R + 4) + (Math.cos(a) > 0 ? folga : -folga), y2 = CY + Math.sin(a) * (R + 4);
        if (v > 0) seta(gCena, x2 + Math.cos(a) * comp, y2 + Math.sin(a) * comp, x2, y2, CIANO, 2.4);
      }
      // meias-esferas
      el("path", { d: "M" + (CX - folga) + " " + (CY - R) + "A" + R + " " + R + " 0 0 0 " + (CX - folga) + " " + (CY + R) + "Z", fill: "#c47a3c", stroke: TINTA, "stroke-width": 2 }, gCena);
      el("path", { d: "M" + (CX + folga) + " " + (CY - R) + "A" + R + " " + R + " 0 0 1 " + (CX + folga) + " " + (CY + R) + "Z", fill: "#b06a30", stroke: TINTA, "stroke-width": 2 }, gCena);
      el("rect", { x: CX - folga - 3, y: CY - R - 4, width: 6, height: 2 * R + 8, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.2 }, gCena);
      el("rect", { x: CX + folga - 3, y: CY - R - 4, width: 6, height: 2 * R + 8, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.2 }, gCena);
      // cordas e times
      var yCorda = CY;
      el("line", { x1: CX - folga - R, y1: yCorda, x2: 168, y2: 186, stroke: "#6b4626", "stroke-width": 2.4 }, gCena);
      var nVisiveis = Math.min(n, 3);
      for (var i = 0; i < nVisiveis; i++) cavalo(gCena, 150 - i * 48, false);
      if (n > 3) texto(gCena, 30, 150, "× " + n, { class: "sv-rotulo sr-grande" });
      if (comArvore) {
        el("line", { x1: CX + folga + R, y1: yCorda, x2: 470, y2: 150, stroke: "#6b4626", "stroke-width": 2.4 }, gCena);
        el("rect", { x: 466, y: 100, width: 18, height: 105, fill: "#7a4a24", stroke: TINTA, "stroke-width": 1.8 }, gCena);
        if (!pintada(gCena, "copa", 475, 92, 1.45)) el("circle", { cx: 475, cy: 88, r: 40, fill: "#7d8f55", stroke: TINTA, "stroke-width": 1.8 }, gCena);
      } else {
        el("line", { x1: CX + folga + R, y1: yCorda, x2: 432, y2: 186, stroke: "#6b4626", "stroke-width": 2.4 }, gCena);
        for (var j = 0; j < nVisiveis; j++) cavalo(gCena, 450 + j * 48, true);
        if (n > 3) texto(gCena, 540, 150, "× " + n, { class: "sv-rotulo sr-grande" });
      }
      mostrar(m, [["O ar segura as metades com", fmt(forcaAr, 1) + " kN"], ["Puxão que chega na junta", fmt(puxao, 1) + " kN"],
        ["Cavalos trabalhando", (comArvore ? n : 2 * n) + (comArvore ? " (a árvore faz o papel do outro time)" : "")]]);
      if (separa) veredito(m, "ok", "As metades se soltaram! O puxão de um time passou da força do ar.");
      else veredito(m, "neutro", "Não separa: o ar de fora empurra as metades com mais força do que o puxão dos cavalos.");
      if (comArvore && separa) cumprir(m, "Com a árvore, metade dos cavalos faz o mesmo serviço: ela puxa de volta como o outro time puxaria.");
    });
  }

  // =====================================================================
  // 2.3 — Puxar × Esmagar (frágil sem aviso, dúctil que avisa)
  // =====================================================================
  function simRuptura(painel) {
    var m = moldura(painel, {
      id: "2.3", larg: 600, alt: 200,
      prancha: ["XVI", "Do vidro que estala sem aviso e do aço que avisa antes de romper"],
      intro: "Escolha o material e o jeito de carregar a barra. O vidro aguenta esmagamentos enormes, mas é umas 10 vezes mais fraco quando é puxado, " +
        "e quebra sem aviso. O aço estica bastante antes de romper: ele avisa.",
      missao: "quebre o vidro puxando e depois tente quebrá-lo esmagando. Quantas vezes mais força ele aguentou esmagado?",
      nota: "A diferença de 10 vezes do vidro vem da runa. As forças da escala (de 0 a 120) são <b>deste modelo</b>.",
    });
    var svg = m.svg;
    var mat = escolha(m, { id: "sr23-mat", nome: "Material", valor: "vidro", opcoes: [["vidro", "Vidro"], ["aco", "Aço"]] });
    var modo = escolha(m, { id: "sr23-modo", nome: "Carga", valor: "puxar", opcoes: [["puxar", "Puxar"], ["esmagar", "Esmagar"]] });
    var forca = slider(m, { id: "sr23-forca", rotulo: "Força na barra", nome: "Força na barra, de 0 a 120", min: 0, max: 120, passo: 2, valor: 6,
      texto: function (v) { return String(v); } });
    var quebrouPuxando = false, maxEsmagadoVidro = 0;
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var M = mat.valor(), P = modo.valor() === "puxar", f = Number(forca.value);
      gCena.innerHTML = "";
      var limite, estado, alongPx = 0;
      if (M === "vidro") {
        limite = P ? 10 : 100;
        estado = f > limite ? "quebrou" : "inteiro";
        alongPx = 0;
      } else {
        // aço: elástico até 50; depois escoa (estica muito); rompe puxando acima de 70; esmagando, só achata
        if (f <= 50) { estado = "elastico"; alongPx = f * 0.06; }
        else if (P && f > 70) { estado = "rompeu"; alongPx = 30; }
        else { estado = "escoou"; alongPx = 3 + (f - 50) * (P ? 1.3 : 0.5); }
      }
      if (M === "vidro" && P && f > 10) quebrouPuxando = true;
      if (M === "vidro" && !P) maxEsmagadoVidro = Math.max(maxEsmagadoVidro, Math.min(f, 100));
      var CY = 100, L = 300;
      var meio = L + (P ? alongPx : -alongPx);
      var x0 = 300 - meio / 2, x1 = 300 + meio / 2;
      var grossura = M === "aco" && !P && estado === "escoou" ? 34 + (f - 50) * 0.25 : 30;
      var cor = M === "vidro" ? "rgba(160, 210, 225, 0.75)" : "#9aa3a8";
      if (estado === "quebrou" || estado === "rompeu") {
        var gap = 26;
        if (M === "vidro") {
          el("path", { d: "M" + x0 + " " + (CY - 15) + "H" + (295 - gap / 2) + "l6 8-5 7 4 9-5 6H" + x0 + "z", fill: cor, stroke: TINTA, "stroke-width": 1.6 }, gCena);
          el("path", { d: "M" + x1 + " " + (CY - 15) + "H" + (305 + gap / 2) + "l-5 9 6 6-4 8 5 7H" + x1 + "z", fill: cor, stroke: TINTA, "stroke-width": 1.6 }, gCena);
          [[296, 70], [306, 128], [290, 138], [312, 66], [300, 150]].forEach(function (c) {
            el("path", { d: "M" + c[0] + " " + c[1] + "l6 -4 3 6z", fill: cor, stroke: TINTA, "stroke-width": 1 }, gCena);
          });
        } else {
          el("path", { d: "M" + x0 + " " + (CY - 15) + "H" + (270) + "q16 6 22 13q-6 7-22 13H" + x0 + "z", fill: cor, stroke: TINTA, "stroke-width": 1.6 }, gCena);
          el("path", { d: "M" + x1 + " " + (CY - 15) + "H" + (330) + "q-16 6-22 13q6 7 22 13H" + x1 + "z", fill: cor, stroke: TINTA, "stroke-width": 1.6 }, gCena);
        }
      } else if (M === "aco" && P && estado === "escoou") {
        // estricção: a barra afina no meio antes de romper
        var aperto = Math.min(9, (f - 50) * 0.45);
        el("path", { d: "M" + x0 + " " + (CY - 15) + "H270Q300 " + (CY - 15 + aperto) + " 330 " + (CY - 15) + "H" + x1 + "V" + (CY + 15) + "H330Q300 " + (CY + 15 - aperto) + " 270 " + (CY + 15) + "H" + x0 + "Z",
          fill: cor, stroke: TINTA, "stroke-width": 1.6 }, gCena);
      } else {
        el("rect", { x: x0, y: CY - grossura / 2, width: x1 - x0, height: grossura, rx: 3, fill: cor, stroke: TINTA, "stroke-width": 1.6 }, gCena);
        if (M === "vidro") el("path", { d: "M" + (x0 + 14) + " " + (CY - 9) + "h60", stroke: "#fff", "stroke-width": 3, opacity: 0.7, "stroke-linecap": "round" }, gCena);
      }
      // garras e setas
      el("rect", { x: x0 - 26, y: CY - 24, width: 26, height: 48, fill: "#4a4a4a", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      el("rect", { x: x1, y: CY - 24, width: 26, height: 48, fill: "#4a4a4a", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      if (f > 0) {
        var c = 14 + Math.min(f, 120) * 0.45;
        if (P) { seta(gCena, x0 - 30, CY, x0 - 30 - c, CY, "#c75b12", 4); seta(gCena, x1 + 30, CY, x1 + 30 + c, CY, "#c75b12", 4); }
        else { seta(gCena, x0 - 30 - c, CY, x0 - 30, CY, "#c75b12", 4); seta(gCena, x1 + 30 + c, CY, x1 + 30, CY, "#c75b12", 4); }
      }
      el("line", { x1: 0, x2: 600, y1: 180, y2: 180, class: "sv-linha-chao" }, gCena);
      texto(gCena, 300, 172, M === "vidro" ? "barra de vidro" : "barra de aço", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });

      mostrar(m, [["Força", String(f)], ["O vidro aguenta", "10 puxando · 100 esmagando"], ["O aço", "estica a partir de 50 · rompe puxando acima de 70"]]);
      if (M === "vidro" && estado === "quebrou") veredito(m, "perigo", P ? "O vidro estalou de repente, sem esticar nada antes: é frágil!" : "Até o vidro tem limite: esmagado com mais de 100, ele se despedaça.");
      else if (M === "vidro") veredito(m, "neutro", P ? "O vidro aguenta, mas não dá nenhum sinal de quanto falta para quebrar." : "Esmagado, o vidro aguenta muito: siga aumentando!");
      else if (estado === "elastico") veredito(m, "ok", "O aço estica um pouquinho e voltaria ao tamanho se você soltasse (elástico).");
      else if (estado === "escoou") veredito(m, "alerta", P ? "O aço está esticando muito e afinando no meio: está avisando que vai romper!" : "O aço está achatando e engordando: ficou deformado para sempre, mas não estalou.");
      else veredito(m, "perigo", "O aço rompeu, mas só depois de esticar muito e avisar: é dúctil.");
      if (quebrouPuxando && maxEsmagadoVidro >= 90) cumprir(m, "Umas 10 vezes! Por isso vidro nunca deve trabalhar sendo puxado.");
    });
  }

  // =====================================================================
  // 2.4 — O Arcobotante (somar setas; a resultante precisa cair na base)
  // =====================================================================
  function simArcobotante(painel) {
    var m = moldura(painel, {
      id: "2.4", larg: 600, alt: 280,
      prancha: ["XVII", "Do contraforte, do pináculo e da seta que precisa cair na base"],
      intro: "O arcobotante traz o empurrão inclinado da abóbada até o contraforte. Somando as forças como setas, a seta final (a <b>resultante</b>) " +
        "precisa chegar ao chão <b>dentro da base</b>; se cair fora, o contraforte tomba. O peso do pináculo, lá no alto, ajuda a entortar essa seta para baixo.",
      missao: "com empurrão 80 e ângulo 0°, use o pináculo para trazer a seta final para dentro da base.",
      nota: "Somar forças como setas e a regra do terço central são de verdade. Os tamanhos e pesos são <b>deste modelo</b> (contraforte de 2,4 m de base e peso 200).",
    });
    var svg = m.svg;
    var emp = slider(m, { id: "sr24-empurrao", rotulo: "Empurrão da abóbada", nome: "Empurrão da abóbada, de 20 a 80", min: 20, max: 80, passo: 5, valor: 60, texto: function (v) { return String(v); } });
    var ang = slider(m, { id: "sr24-angulo", rotulo: "Inclinação do empurrão", nome: "Inclinação do empurrão para baixo, em graus", min: 0, max: 45, passo: 5, valor: 20, texto: function (v) { return v + "°"; } });
    var pin = slider(m, { id: "sr24-pinaculo", rotulo: "Peso do pináculo", nome: "Peso do pináculo, de 0 a 100", min: 0, max: 100, passo: 10, valor: 0, texto: function (v) { return String(v); } });

    var W = 200, B = 2.4, HE = 4, H = 6;
    var ESC = 30, X0 = 300, Y0 = 240; // 1 m = 30 px; canto de baixo, à esquerda, do contraforte
    chao(svg, Y0, 600);
    var hach = hachura(svg);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var E = Number(emp.value), t = Number(ang.value) * Math.PI / 180, P = Number(pin.value);
      var Fx = E * Math.cos(t), Fy = W + P + E * Math.sin(t);
      var x = (1.2 * W + 1.2 * P + HE * E * Math.cos(t)) / Fy; // onde a resultante corta o chão, a partir da borda de dentro
      var dentro = x <= B, terco = x >= B / 3 && x <= 2 * B / 3;
      gCena.innerHTML = "";
      // abóbada e arcobotante (lado esquerdo)
      el("path", { d: "M40 " + Y0 + "V" + (Y0 - 150) + "q60-40 120 0V" + Y0, fill: "#ecdfc2", stroke: TINTA, "stroke-width": 2 }, gCena);
      pintada(gCena, "catedral", Y0);
      el("path", { d: "M160 " + (Y0 - 130) + "Q" + (X0 - 40) + " " + (Y0 - 150) + " " + X0 + " " + (Y0 - HE * ESC), fill: "none", stroke: TINTA, "stroke-width": 16, "stroke-linecap": "round" }, gCena);
      el("path", { d: "M160 " + (Y0 - 130) + "Q" + (X0 - 40) + " " + (Y0 - 150) + " " + X0 + " " + (Y0 - HE * ESC), fill: "none", stroke: "#d9c49a", "stroke-width": 11, "stroke-linecap": "round" }, gCena);
      // contraforte
      el("rect", { x: X0, y: Y0 - H * ESC, width: B * ESC, height: H * ESC, fill: "#d9c49a", stroke: TINTA, "stroke-width": 2 }, gCena);
      pintada(gCena, "juntas", X0, Y0 - H * ESC, B * ESC, H * ESC);
      el("rect", { x: X0 + B * ESC * 0.65, y: Y0 - H * ESC, width: B * ESC * 0.35, height: H * ESC, fill: hach }, gCena);
      // pináculo (cresce com o peso)
      if (P > 0) {
        var hp = 16 + P * 0.5;
        el("path", { d: "M" + (X0 + 8) + " " + (Y0 - H * ESC) + "L" + (X0 + B * ESC / 2) + " " + (Y0 - H * ESC - hp) + "L" + (X0 + B * ESC - 8) + " " + (Y0 - H * ESC) + "Z", fill: "#cbb38a", stroke: TINTA, "stroke-width": 2 }, gCena);
      }
      // terço central da base
      el("rect", { x: X0 + B / 3 * ESC, y: Y0 + 3, width: B / 3 * ESC, height: 8, fill: "#4f8a3b", opacity: 0.8 }, gCena);
      // setas: empurrão (no ponto de chegada) e resultante (chegando ao chão)
      var px = X0, py = Y0 - HE * ESC, k = 0.9;
      seta(gCena, px - Math.cos(t) * E * k, py - Math.sin(t) * E * k, px - 2, py, "#c75b12", 4);
      var xr = X0 + Math.min(x, 7) * ESC, s = 0.42;
      seta(gCena, xr - Fx * s, Y0 - Fy * s, xr, Y0 - 2, dentro ? (terco ? "#2f6a22" : "#b26a00") : VERMELHO, 5);
      if (P > 0) seta(gCena, X0 + B * ESC / 2, Y0 - H * ESC - 30 - P * 0.5, X0 + B * ESC / 2, Y0 - H * ESC - 6 - P * 0.5 + 24, "#5a4228", 3);
      texto(gCena, X0 + B * ESC + 10, Y0 - 12, "base", { class: "sv-rotulo sr-grande" });

      mostrar(m, [["A seta final chega ao chão a", fmt(x, 2) + " m da borda de dentro"], ["Base do contraforte", "2,4 m (terço central: de 0,8 a 1,6 m)"]]);
      if (!dentro) veredito(m, "perigo", "A seta final cai FORA da base: o contraforte tomba para fora!");
      else if (!terco) veredito(m, "alerta", "De pé, mas a seta caiu fora do terço central: um lado da base começa a ser puxado, e a pedra não gosta disso.");
      else veredito(m, "ok", "Firme! A seta final cai no terço central da base: a pedra toda trabalha esmagada.");
      if (E >= 80 && Number(ang.value) === 0 && dentro) cumprir(m, "O peso lá em cima entortou a seta para baixo: é para isso que servem os pináculos!");
    });
  }

  // =====================================================================
  // 2.5 — Devagar × De Repente (o peso solto vale o dobro)
  // =====================================================================
  function simImpacto(painel) {
    var m = moldura(painel, {
      id: "2.5", larg: 600, alt: 240,
      prancha: ["XVIII", "Do saco posto devagar e do saco que cai"],
      intro: "Um saco de areia sobre uma tábua. Posto devagar, ele empurra só o próprio peso. Solto de repente, a tábua precisa frear o saco, " +
        "e o empurrão fica bem maior. Por isso as pontes contam com um 'coeficiente de impacto'.",
      missao: "solte o saco encostado na tábua (altura 0). Quantas vezes o próprio peso ele empurra?",
      nota: "A conta (1 + √(1 + 2·altura/flecha)) é de verdade para uma tábua que se comporta como mola. " +
        "A flecha de 1 cm com o saco parado e o limite de 5 vezes o peso são <b>deste modelo</b>.",
    });
    var svg = m.svg;
    var jeito = escolha(m, { id: "sr25-jeito", nome: "Como o saco chega", valor: "devagar", opcoes: [["devagar", "Pôr devagar"], ["soltar", "Soltar"]] });
    var alt = slider(m, { id: "sr25-altura", rotulo: "Altura de onde cai", nome: "Altura de onde o saco é solto, em centímetros", min: 0, max: 20, valor: 0,
      texto: function (v) { return v + " cm"; } });
    var DELTA = 1, LIM = 5;
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var solto = jeito.valor() === "soltar", h = Number(alt.value);
      var fator = solto ? 1 + Math.sqrt(1 + 2 * h / DELTA) : 1;
      var quebrou = fator > LIM;
      gCena.innerHTML = "";
      el("rect", { x: 0, y: 210, width: 600, height: 40, class: "sv-chao" }, gCena);
      el("rect", { x: 110, y: 160, width: 40, height: 50, fill: "#b9a27a", stroke: TINTA, "stroke-width": 1.8 }, gCena);
      el("rect", { x: 450, y: 160, width: 40, height: 50, fill: "#b9a27a", stroke: TINTA, "stroke-width": 1.8 }, gCena);
      var flecha = Math.min(fator * 6, 34);
      if (quebrou) {
        el("path", { d: "M120 160L290 " + (190) + "l8 6-6 6L120 170z", fill: "#b07a43", stroke: TINTA, "stroke-width": 1.6 }, gCena);
        el("path", { d: "M480 160L310 " + (190) + "l-6 8 8 4L480 170z", fill: "#b07a43", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      } else {
        el("path", { d: "M120 150Q300 " + (150 + flecha * 2) + " 480 150V160Q300 " + (160 + flecha * 2) + " 120 160Z", fill: "#b07a43", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      }
      // o saco: no alto (se vai ser solto de uma altura) ou em cima da tábua
      var ySaco = quebrou ? 175 : 150 + flecha - 1;
      var yDesenho = solto && h > 0 && !quebrou ? ySaco : ySaco;
      el("path", { d: "M270 " + yDesenho + "q-6-34 10-44h40q16 10 10 44z", fill: "#d9c49a", stroke: TINTA, "stroke-width": 1.8 }, gCena);
      el("path", { d: "M290 " + (yDesenho - 44) + "l10-8 10 8", fill: "none", stroke: TINTA, "stroke-width": 1.8 }, gCena);
      texto(gCena, 300, yDesenho - 16, "20 kg", { class: "sv-rotulo", "text-anchor": "middle" });
      if (solto && h > 0) {
        for (var k = 0; k < 3; k++) el("line", { x1: 282 + k * 18, x2: 282 + k * 18, y1: yDesenho - 60 - h * 2, y2: yDesenho - 50, stroke: TINTA, "stroke-width": 1.6, "stroke-dasharray": "4 4" }, gCena);
        texto(gCena, 340, yDesenho - 54 - h, "caiu de " + h + " cm", { class: "sv-texto sv-nota" });
      }
      seta(gCena, 300, 20, 300, 20 + Math.min(fator, 7) * 12, "#c75b12", 4 + Math.min(fator, 7) * 0.6);
      mostrar(m, [["Empurrão na tábua", fmt(fator, 1) + " vezes o peso parado (≈ " + Math.round(20 * fator) + " kgf)"], ["A tábua deste modelo aguenta", "5 vezes o peso parado"]]);
      if (quebrou) veredito(m, "perigo", "A tábua quebrou! Caindo de " + h + " cm, o saco empurrou " + fmt(fator, 1) + " vezes o próprio peso.");
      else if (!solto) veredito(m, "ok", "Posto devagar, o saco empurra só o próprio peso: 20 kgf.");
      else veredito(m, "alerta", "Solto, o saco empurra " + fmt(fator, 1) + " vezes o próprio peso, mesmo sendo o mesmo saco!");
      if (solto && h === 0) cumprir(m, "2 vezes! Soltar de repente, mesmo sem altura, dobra o empurrão.");
    });
  }

  R.registrar({ "2.2": simMagdeburgo, "2.3": simRuptura, "2.4": simArcobotante, "2.5": simImpacto });
})();
