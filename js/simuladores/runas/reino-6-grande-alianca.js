/**
 * reino-6-grande-alianca.js — SIMULADORES DAS RUNAS DO REINO 6 (Grande Aliança)
 *
 * 6.1 — O pêndulo do Taipei 101 (amortecedor de massa)
 * 6.3 — A prova do diploma: projetar uma viga de madeira
 * 6.6 — Os cabos da ponte pênsil (a flecha e a força no cabo)
 *
 * As peças de montar (moldura, slider, chave, mostrar, veredito, cumprir...)
 * vêm de simuladores-runas.js, carregado ANTES deste arquivo.
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, VERMELHO = p.VERMELHO, n1 = p.n1, fmt = p.fmt, el = p.el, attr = p.attr,
      texto = p.texto, seta = p.seta, moldura = p.moldura, slider = p.slider, mostrar = p.mostrar,
      veredito = p.veredito, cumprir = p.cumprir, aoMudar = p.aoMudar, chao = p.chao, pintada = p.pintada;

  // =====================================================================
  // 6.1 — O pêndulo do Taipei 101 (amortecedor de massa)
  // =====================================================================
  function simPendulo(painel) {
    var m = moldura(painel, {
      id: "6.1", larg: 600, alt: 270,
      prancha: ["XXX", "Da torre no tufão e da esfera dourada que balança ao contrário"],
      intro: "No alto do Taipei 101, entre os andares 87 e 92, fica pendurada uma esfera de aço de 660 toneladas. Quando o vento empurra o prédio para um lado, " +
        "ela balança para o lado contrário e diminui o balanço da torre em até cerca de 40%.",
      missao: "ponha a esfera inteira (660 t) e veja quanto o balanço diminui.",
      nota: "Os 660 t e a redução de até cerca de 40% são da runa. Dizer que a redução cresce em linha reta com a massa é uma simplificação <b>deste modelo</b>.",
    });
    var svg = m.svg;
    var massa = slider(m, { id: "sr61-massa", rotulo: "Massa da esfera", nome: "Massa da esfera, em toneladas", min: 0, max: 660, passo: 60, valor: 0, texto: function (v) { return v + " t"; } });
    chao(svg, 255, 600);
    var torre = el("g", null, svg), esfera = el("g", null, svg);
    // torre em "gomos", como o Taipei 101
    var TX = 300;
    el("rect", { x: TX - 34, y: 205, width: 68, height: 50, fill: "#8fa8a0", stroke: TINTA, "stroke-width": 1.8 }, torre);
    for (var k = 0; k < 6; k++) el("path", { d: "M" + (TX - 26) + " " + (205 - k * 26) + "l-6-26h64l-6 26z", fill: "#a7beb6", stroke: TINTA, "stroke-width": 1.6 }, torre);
    for (var f = 0; f < 6; f++) el("path", { d: "M" + (TX - 25) + " " + (194 - f * 26) + "h50M" + (TX - 27) + " " + (187 - f * 26) + "h54", class: "cr-janelas-torre", fill: "none" }, torre);
    el("path", { d: "M" + (TX - 24) + " 218h48M" + (TX - 24) + " 228h48", class: "cr-janelas-torre", fill: "none" }, torre);
    el("path", { d: "M" + (TX - 8) + " 255v-16h16v16z", class: "cr-porta-torre", fill: "none" }, torre);
    el("rect", { x: TX - 12, y: 30, width: 24, height: 22, fill: "#8fa8a0", stroke: TINTA, "stroke-width": 1.6 }, torre);
    el("line", { x1: TX, y1: 30, x2: TX, y2: 8, stroke: TINTA, "stroke-width": 2 }, torre);
    var fio = el("line", { stroke: TINTA, "stroke-width": 1.6 }, esfera);
    var bola = el("circle", { r: 13, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.8 }, esfera);
    var vento = el("g", null, svg);
    var ampl = 1, fase = 0, ultimo = 0, rodando = false;
    var movimento = !menosMovimento();

    function desenhar(t) {
      var ang = Math.sin(t) * 3.2 * ampl;                     // graus de inclinação da torre (exagerado)
      attr(torre, { transform: "rotate(" + n1(ang) + " " + TX + " 255)" });
      var rad = ang * Math.PI / 180, topoX = TX + Math.sin(rad) * 190, topoY = 255 - Math.cos(rad) * 190;
      var desvio = Number(massa.value) ? -Math.sin(t) * 16 : 0;  // a esfera vai ao contrário
      attr(fio, { x1: n1(topoX), y1: n1(topoY - 20), x2: n1(topoX + desvio), y2: n1(topoY + 14) });
      attr(bola, { cx: n1(topoX + desvio), cy: n1(topoY + 24), r: n1(6 + Number(massa.value) / 660 * 9), opacity: Number(massa.value) ? 1 : 0 });
      attr(fio, { opacity: Number(massa.value) ? 1 : 0 });
    }
    function quadro(agora) {
      if (!document.contains(m.raiz)) { rodando = false; return; }
      fase += Math.min((agora - (ultimo || agora)) / 1000, 0.05) * 2.4;
      ultimo = agora;
      desenhar(fase);
      requestAnimationFrame(quadro);
    }
    vento.innerHTML = "";
    [70, 120, 170].forEach(function (y) { seta(vento, 40, y, 110, y, "#5f6f78", 2.5); });
    texto(vento, 40, 52, "tufão", { class: "sv-rotulo sr-grande" });

    aoMudar(m, function () {
      var mm = Number(massa.value);
      ampl = 1 - 0.4 * mm / 660;
      if (movimento && typeof requestAnimationFrame === "function") {
        if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
      } else desenhar(Math.PI / 2);
      mostrar(m, [["Balanço do topo", Math.round(ampl * 100) + "% do balanço sem a esfera"], ["Massa da esfera", mm + " t"]]);
      if (!mm) veredito(m, "alerta", "Sem a esfera, a torre balança tudo o que o tufão manda.");
      else veredito(m, "ok", "A esfera balança ao contrário da torre e corta o balanço em " + Math.round((1 - ampl) * 100) + "%.");
      if (mm >= 660) cumprir(m, "Uns 40% a menos! Em 2015, no tufão Soudelor, a esfera chegou a se deslocar 1 metro.");
    });
  }

  // =====================================================================
  // 6.3 — A prova do diploma: projetar uma viga de madeira
  // =====================================================================
  function simDiploma(painel) {
    var m = moldura(painel, {
      id: "6.3", larg: 600, alt: 230,
      prancha: ["XXXI", "Da viga que o aprendiz projeta para ganhar o diploma"],
      intro: "A prova final do aprendiz: projetar a viga de madeira de um piso. Viga fraca demais é perigo; viga grossa demais é desperdício de material e de dinheiro. " +
        "O diploma sai quando a viga aguenta entre 1,5 e 3 vezes o que vai receber (o <b>fator de segurança</b>).",
      missao: "com um vão de 6 m, projete uma viga com fator de segurança entre 1,5 e 3.",
      nota: "As contas são de verdade (momento = q·L²/8 e a resistência cresce com a altura ao quadrado). A carga de 4 kN por metro, a largura de 15 cm e a madeira que rompe com 30 MPa são <b>deste modelo</b>.",
    });
    var svg = m.svg;
    var vao = slider(m, { id: "sr63-vao", rotulo: "Vão (distância entre os apoios)", nome: "Vão da viga, em metros", min: 2, max: 8, passo: 0.5, valor: 4, texto: function (v) { return fmt(v, 1) + " m"; } });
    var alt = slider(m, { id: "sr63-altura", rotulo: "Altura da viga", nome: "Altura da viga, em centímetros", min: 10, max: 50, valor: 20, texto: function (v) { return v + " cm"; } });
    var Q = 4, B = 0.15, FR = 30;
    chao(svg, 200, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var L = Number(vao.value), h = Number(alt.value) / 100;
      var M = Q * L * L / 8;                       // kN·m
      var W = B * h * h / 6;                       // m³
      var sigma = M / W / 1000;                    // MPa
      var fs = FR / sigma;
      var aprovado = fs >= 1.5 && fs <= 3;
      gCena.innerHTML = "";
      var px = 60 * Math.min(L, 8) / 1, X0 = 300 - px / 2 * 0.95, X1 = 300 + px / 2 * 0.95;
      var hPx = 8 + h * 60, flecha = Math.min(4 / fs * 10, 30);
      [X0, X1].forEach(function (x) { el("rect", { x: x - 14, y: 150, width: 28, height: 50, fill: "#c9c4b6", stroke: TINTA, "stroke-width": 1.6 }, gCena); });
      el("path", { d: "M" + (X0 - 10) + " " + (150 - hPx) + "Q300 " + (150 - hPx + flecha * 2) + " " + (X1 + 10) + " " + (150 - hPx) + "V150Q300 " + (150 + flecha * 2) + " " + (X0 - 10) + " 150Z",
        fill: fs < 1 ? "#d9a48f" : "#b07a43", stroke: TINTA, "stroke-width": 1.8 }, gCena);
      if (fs < 1) el("path", { d: "M300 " + (150 + flecha) + "l-6-12 8-6-6-12", fill: "none", stroke: VERMELHO, "stroke-width": 2.6 }, gCena);
      for (var x = X0 + 10; x < X1; x += 30) seta(gCena, x, 150 - hPx - 34, x, 150 - hPx - 4, "#c75b12", 2);
      // seção da viga, à direita
      el("rect", { x: 540, y: 40, width: 22, height: hPx, fill: "#b07a43", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      texto(gCena, 551, 34, "seção", { class: "sv-numero", "text-anchor": "middle" });
      if (aprovado) {
        el("path", { d: "M40 30h70v44h-70z", fill: "#fbf3dc", stroke: "#b8892c", "stroke-width": 2 }, gCena);
        texto(gCena, 75, 52, "DIPLOMA", { class: "sv-rotulo", "text-anchor": "middle" });
        el("circle", { cx: 100, cy: 68, r: 8, fill: "#b3261e" }, gCena);
      }
      mostrar(m, [["Momento no meio da viga", fmt(M, 1) + " kN·m"], ["Tensão na madeira", fmt(sigma, 1) + " MPa"], ["Fator de segurança", fmt(fs, 2)]]);
      if (fs < 1) veredito(m, "perigo", "A viga quebra! Ela recebe mais do que aguenta.");
      else if (fs < 1.5) veredito(m, "alerta", "Aguenta, mas a folga é pequena demais: nenhum engenheiro assinaria.");
      else if (fs > 3) veredito(m, "alerta", "Segura, mas exagerada: madeira e dinheiro jogados fora. Diminua a altura.");
      else veredito(m, "ok", "Diploma concedido! A viga é segura e econômica.");
      if (L >= 6 && aprovado) cumprir(m, "Projeto equilibrado: segurança sem desperdício. Bem-vindo ao Salão dos Engenheiros!");
    });
  }

  // =====================================================================
  // 6.6 — Os cabos da ponte pênsil (a flecha e a força no cabo)
  // =====================================================================
  function simCabos(painel) {
    var m = moldura(painel, {
      id: "6.6", larg: 600, alt: 240,
      prancha: ["XXXII", "Dos cabos da ponte pênsil e da curva que Emily Roebling estudou"],
      intro: "Emily Roebling estudou a matemática dos cabos de suspensão para levar adiante a Ponte do Brooklyn. Um cabo pendurado entre duas torres faz uma curva; " +
        "o quanto ele desce no meio é a <b>flecha</b>. Quanto mais esticado (flecha pequena), maior a força que puxa o cabo!",
      missao: "deixe a flecha em 20 m e depois em 40 m. O que acontece com a força no cabo?",
      nota: "A conta é de verdade para um cabo que segura um tabuleiro de peso uniforme: força horizontal = (peso por metro) × vão² ÷ (8 × flecha). O vão de 486 m é o vão central da Ponte do Brooklyn.",
    });
    var svg = m.svg;
    var flecha = slider(m, { id: "sr66-flecha", rotulo: "Flecha do cabo (quanto ele desce no meio)", nome: "Flecha do cabo, em metros", min: 10, max: 60, passo: 5, valor: 40, texto: function (v) { return v + " m"; } });
    var L = 486, viu20 = false, viu40 = false;
    var gCena = el("g", null, svg);
    el("rect", { x: 0, y: 210, width: 600, height: 40, fill: "rgba(74,127,168,0.4)" }, svg); // a água

    aoMudar(m, function () {
      var f = Number(flecha.value);
      var H = L / (8 * f);      // força horizontal em "pesos do tabuleiro inteiro" (w·L)
      if (f === 20) viu20 = true;
      if (f === 40) viu40 = true;
      gCena.innerHTML = "";
      var X0 = 90, X1 = 510, TOPO = 40, DECK = 170, esc = (DECK - 30 - TOPO) / 60;
      var yMeio = TOPO + f * esc;
      // torres
      [X0, X1].forEach(function (x) {
        el("rect", { x: x - 12, y: TOPO - 6, width: 24, height: 216, fill: "#c9b48a", stroke: TINTA, "stroke-width": 1.8 }, gCena);
        el("path", { d: "M" + (x - 6) + " " + (TOPO + 40) + "h12v30h-12zM" + (x - 6) + " " + (TOPO + 90) + "h12v30h-12z", fill: "#5a3a1c" }, gCena);
      });
      // cabo (parábola) e pendurais
      var d = "M" + X0 + " " + TOPO + "Q300 " + (2 * yMeio - TOPO) + " " + X1 + " " + TOPO;
      for (var i = 1; i < 14; i++) {
        var u = i / 14, x = X0 + (X1 - X0) * u, y = TOPO + 4 * f * esc * u * (1 - u);
        el("line", { x1: x, y1: y, x2: x, y2: DECK, stroke: TINTA, "stroke-width": 1 }, gCena);
      }
      el("path", { d: d, fill: "none", stroke: TINTA, "stroke-width": 4 + Math.min(H, 6) }, gCena);
      el("path", { d: d, fill: "none", stroke: H > 2.5 ? VERMELHO : "#7d858c", "stroke-width": 1.5 + Math.min(H, 6) * 0.6 }, gCena);
      el("rect", { x: X0 - 40, y: DECK, width: X1 - X0 + 80, height: 10, fill: "#8f8a7f", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      el("line", { x1: 300, x2: 300, y1: TOPO, y2: yMeio, stroke: "#b26a00", "stroke-width": 1.6, "stroke-dasharray": "4 3" }, gCena);
      texto(gCena, 308, (TOPO + yMeio) / 2 + 4, "flecha", { class: "sv-rotulo" });
      mostrar(m, [["Força que puxa o cabo (no meio)", fmt(H, 2) + " vezes o peso de todo o tabuleiro"], ["Vão", "486 m"]]);
      veredito(m, H > 2.5 ? "alerta" : "ok", H > 2.5 ? "Cabo esticado demais: a força dispara e o cabo e as torres sofrem." : "Uma flecha razoável deixa a força no cabo sob controle.");
      if (viu20 && viu40) cumprir(m, "Com o dobro da flecha, a força cai pela metade: a força é inversamente proporcional à flecha!");
    });
  }

  R.registrar({ "6.1": simPendulo, "6.3": simDiploma, "6.6": simCabos });
})();
