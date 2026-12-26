/**
 * proprios.js — SIMULADORES PRÓPRIOS DE OITO RUNAS que antes repetiam o de outra
 *
 * 1.2 — De que lado vai o aço: a viga e a marquise
 * 2.6 — A mesa que treme: três torres e um ritmo
 * 3.5 — A viga pendurada em dois cabos
 * 4.5 — Cem temporais: para que serve a folga
 * 5.4 — O vão, a altura da viga e a barriga
 * 5.5 — O peso da passarela contra o peso da multidão
 * 6.4 — A água que sobe sozinha e a que precisa de bomba
 * 6.5 — O solo cedeu: sapata ou estaca?
 *
 * As peças de montar (moldura, slider, chave, mostrar, veredito, cumprir...)
 * vêm de simuladores-runas.js, carregado ANTES deste arquivo. Os fundos ficam
 * em js/ambiente/cenas-reais.js. Tirar este <script> devolve às oito runas o
 * simulador antigo do reino (os textos dos desafios falam dos novos).
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, CIANO = p.CIANO, VERMELHO = p.VERMELHO, n1 = p.n1, limitar = p.limitar, fmt = p.fmt, el = p.el, texto = p.texto,
      seta = p.seta, moldura = p.moldura, slider = p.slider, chave = p.chave, mostrar = p.mostrar, escolha = p.escolha,
      veredito = p.veredito, cumprir = p.cumprir, aoMudar = p.aoMudar, chao = p.chao;
  var CONCRETO = "#c9c4b6", FRIO = "#a8a8a2", ACO = "#8f8a7f", FERRO = "#6d6d6d", MADEIRA = "#b07a43", TIJOLO = "#b5583a", PEDRA = "#d9c49a";
  var ESTICA = "#d32f2f", APERTA = "#0b5fa5"; // as cores de força do site: vermelho puxa, azul empurra

  // Contorno de uma peça comprida que verga: eixo(t) dá o ponto do meio, com t de 0 a 1
  function tira(eixo, alt, t1, t2) {
    var cima = [], baixo = [], N = 24;
    for (var k = 0; k <= N; k++) {
      var t = t1 + (t2 - t1) * k / N, a = eixo(Math.max(0, t - 0.01)), b = eixo(Math.min(1, t + 0.01)), q = eixo(t);
      var L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      cima.push([q[0] - nx * alt / 2, q[1] - ny * alt / 2]); baixo.unshift([q[0] + nx * alt / 2, q[1] + ny * alt / 2]);
    }
    return "M" + cima.concat(baixo).map(function (c) { return n1(c[0]) + " " + n1(c[1]); }).join("L") + "Z";
  }
  // Linha paralela ao eixo, afastada "d" para baixo
  function fio(eixo, d, t1, t2) {
    var s = "", N = 24;
    for (var k = 0; k <= N; k++) {
      var t = t1 + (t2 - t1) * k / N, a = eixo(Math.max(0, t - 0.01)), b = eixo(Math.min(1, t + 0.01)), q = eixo(t);
      var L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      s += (k ? "L" : "M") + n1(q[0] - (b[1] - a[1]) / L * d) + " " + n1(q[1] + (b[0] - a[0]) / L * d);
    }
    return s;
  }
  function rotulo(pai, x, y, t, at) { at = at || {}; at.class = at.class || "sv-numero"; at["text-anchor"] = at["text-anchor"] || "middle"; return texto(pai, x, y, t, at); }

  // =====================================================================
  // 1.2 — De que lado vai o aço: a viga e a marquise
  // Viga de 4 m apoiada nas pontas (M = qL²/8) e marquise de 2 m presa na
  // parede (M = qL²/2): com a mesma carga q, o momento é o MESMO (2q), só que
  // do lado contrário. Seção de 20 x 40 cm, tração do concreto 2,5 MPa.
  // =====================================================================
  function simArmadura(painel) {
    var m = moldura(painel, {
      id: "1.2", larg: 600, alt: 250,
      prancha: ["XL", "Do aço que mora do lado que estica"],
      intro: "O concreto aguenta muito aperto e pouquíssimo puxão. Por isso o aço vai do lado que <b>estica</b>. Na viga apoiada nas duas pontas, estica embaixo. " +
        "E na marquise, presa numa ponta só? Ponha carga e veja onde a trinca nasce.",
      missao: "faça a viga e a marquise segurarem 18 kN por metro, uma de cada vez.",
      nota: "A carga e o ponto em que tudo quebra valem para as peças <b>deste modelo</b> (20 × 40 cm, três barras de 10 mm). O lado que estica é de verdade: na marquise de verdade, aço embaixo não segura nada.",
    });
    var svg = m.svg;
    var peca = escolha(m, { id: "sp12-peca", nome: "Peça", valor: "viga", opcoes: [["viga", "Viga"], ["marquise", "Marquise"]] });
    var aco = escolha(m, { id: "sp12-aco", nome: "Aço", valor: "sem", opcoes: [["sem", "Sem aço"], ["cima", "Em cima"], ["baixo", "Embaixo"]] });
    var carga = slider(m, { id: "sp12-carga", rotulo: "Carga espalhada", nome: "Carga espalhada, em quilonewtons por metro", min: 0, max: 24, valor: 4, texto: function (v) { return v + " kN/m"; } });
    chao(svg, 222, 600);
    var gCena = el("g", null, svg), feito = {};
    var M_TRINCA = 13.3, M_QUEBRA = 38; // kN·m

    aoMudar(m, function () {
      var viga = peca.valor() === "viga", onde = aco.valor(), q = Number(carga.value), mom = 2 * q;
      var lado = viga ? "baixo" : "cima", certo = onde === lado;
      var trinca = mom > M_TRINCA, quebra = certo ? mom > M_QUEBRA : trinca;
      gCena.innerHTML = "";
      var H = 40, Y = 118, X1 = viga ? 100 : 168, X2 = viga ? 500 : 468, desce = quebra ? 0 : (trinca ? 5 + (mom - M_TRINCA) * 0.45 : mom * 0.18);
      // apoios
      (viga ? [[X1 + 10, 34], [X2 - 10, 34]] : [[136, 48]]).forEach(function (a) { el("ellipse", { cx: a[0], cy: 223, rx: a[1], ry: 5, fill: "#120b06", opacity: 0.38 }, gCena); });
      if (viga) [X1 + 10, X2 - 10].forEach(function (x) { el("rect", { x: x - 17, y: Y + H / 2 + 1, width: 34, height: 222 - Y - H / 2, fill: PEDRA, stroke: TINTA, "stroke-width": 1.4 }, gCena); });
      else {
        el("rect", { x: 104, y: 22, width: 64, height: 202, fill: "#cdb991", stroke: TINTA, "stroke-width": 1.6 }, gCena);
        el("rect", { x: 116, y: 156, width: 34, height: 68, rx: 2, fill: "#5a3a1c", stroke: TINTA, "stroke-width": 1.2 }, gCena);
      }
      function eixo(t) { return [X1 + (X2 - X1) * t, Y + (viga ? desce * 4 * t * (1 - t) : desce * 1.5 * t * t)]; }
      // a peça inteira, ou os pedaços dela depois de quebrar
      var partes = [[0, 1, ""]];
      if (quebra) partes = viga ? [[0, 0.5, "rotate(13 " + (X1 + 10) + " " + (Y + H / 2) + ")"], [0.5, 1, "rotate(-13 " + (X2 - 10) + " " + (Y + H / 2) + ")"]]
        : [[0, 0.04, ""], [0.05, 1, "translate(2 4) rotate(19 " + (X1 + 8) + " " + (Y + H / 2) + ")"]];
      partes.forEach(function (pt) {
        var g = el("g", pt[2] ? { transform: pt[2] } : null, gCena);
        // a carga: fiadas de tijolo em cima da peça
        var fi = q / 24 * 34;
        if (q > 0) for (var t = pt[0]; t < pt[1] - 0.01; t += 0.05) {
          var a = eixo(t + 0.025), b = (X2 - X1) * 0.05;
          el("rect", { x: n1(a[0] - b / 2 + 0.6), y: n1(a[1] - H / 2 - fi), width: n1(b - 1.2), height: n1(fi), fill: TIJOLO, stroke: TINTA, "stroke-width": 0.6 }, g);
        }
        el("path", { d: tira(eixo, H, pt[0], pt[1]), fill: CONCRETO, stroke: TINTA, "stroke-width": 1.6 }, g);
        // os lados que esticam e que apertam
        if (q > 0 && !quebra) {
          var forca = limitar(mom / M_QUEBRA, 0.15, 1);
          el("path", { d: fio(eixo, viga ? H / 2 - 4 : -H / 2 + 4, 0.03, 0.97), fill: "none", stroke: ESTICA, "stroke-width": 6, "stroke-opacity": n1(forca * 0.75), "stroke-linecap": "round" }, g);
          el("path", { d: fio(eixo, viga ? -H / 2 + 4 : H / 2 - 4, 0.03, 0.97), fill: "none", stroke: APERTA, "stroke-width": 6, "stroke-opacity": n1(forca * 0.75), "stroke-linecap": "round" }, g);
        }
        // o aço, como num raio X
        if (onde !== "sem") {
          var d = onde === "baixo" ? H / 2 - 10 : -H / 2 + 10, dentro = viga ? 0.02 : -0;
          el("path", { d: fio(eixo, d, Math.max(pt[0], dentro), Math.min(pt[1], 0.98)), fill: "none", stroke: "#3b1d10", "stroke-width": 6.4, "stroke-linecap": "round" }, g);
          el("path", { d: fio(eixo, d, Math.max(pt[0], dentro), Math.min(pt[1], 0.98)), fill: "none", stroke: "#c8713a", "stroke-width": 3.6, "stroke-linecap": "round" }, g);
          if (!viga && pt[0] === 0) el("path", { d: "M" + (X1 - 34) + " " + (Y + d) + "H" + X1, fill: "none", stroke: "#c8713a", "stroke-width": 3.6, "stroke-linecap": "round" }, g);
        }
        // trincas: finas quando o aço segura
        if (trinca && !quebra) {
          var sinal = viga ? 1 : -1, ts = viga ? [0.34, 0.42, 0.5, 0.58, 0.66] : [0.03, 0.1, 0.18];
          ts.forEach(function (t, k) {
            var a = eixo(t), alt = (viga ? 1 - Math.abs(t - 0.5) * 2.6 : 1 - t * 3) * H * 0.62;
            el("path", { d: "M" + n1(a[0]) + " " + n1(a[1] + sinal * H / 2) + "l" + (k % 2 ? 2 : -2) + " " + n1(-sinal * alt / 2) + "l" + (k % 2 ? -3 : 3) + " " + n1(-sinal * alt / 2), fill: "none", stroke: "#1d120a", "stroke-width": 1.5 }, g);
          });
        }
      });
      if (q > 0 && !quebra) {
        rotulo(gCena, viga ? 300 : 330, viga ? Y + H / 2 + 26 + desce : Y - H / 2 - q / 24 * 34 - 10, "estica", { class: "sv-texto sp-letra", style: "fill:" + ESTICA });
        rotulo(gCena, viga ? 300 : 330, viga ? Y - H / 2 - q / 24 * 34 - 10 : Y + H / 2 + 22, "aperta", { class: "sv-texto sp-letra", style: "fill:" + APERTA });
      }
      mostrar(m, [["Momento na peça", fmt(mom, 0) + " kN·m"], ["O concreto sozinho trinca em", "13,3 kN·m"], ["Com o aço do lado certo, quebra em", M_QUEBRA + " kN·m"]]);
      var nome = viga ? "A viga" : "A marquise";
      if (quebra && onde === "sem") veredito(m, "perigo", nome + " quebrou de repente, sem avisar: concreto sozinho não sabe esticar.");
      else if (quebra && !certo) veredito(m, "perigo", nome + " quebrou como se não tivesse aço: ele ficou do lado que aperta, e a trinca nasceu do outro.");
      else if (quebra) veredito(m, "perigo", nome + " passou do que as três barras seguram. Precisaria de mais aço.");
      else if (trinca) veredito(m, "ok", "O concreto trincou do lado que estica, mas o aço assumiu o puxão. Trincas bem finas assim são esperadas.");
      else veredito(m, onde === "sem" || !certo ? "alerta" : "ok", "Por enquanto o concreto aguenta o puxão sozinho." + (certo ? "" : " Suba a carga e veja até quando."));
      if (q >= 18 && !quebra) feito[viga ? "viga" : "marquise"] = 1;
      if (feito.viga && feito.marquise) cumprir(m, "Na viga, aço embaixo; na marquise, aço em cima. A regra é uma só: o aço mora do lado que estica.");
    });
  }

  // =====================================================================
  // 2.6 — A mesa que treme: três torres e um ritmo
  // Cada torre é um oscilador de um grau de liberdade com período T = andares/10
  // (regra de bolso) e 5% de amortecimento; o balanço do topo em relação à base
  // é r²/√((1−r²)²+(2ζr)²) vezes o vaivém do chão.
  // =====================================================================
  function simMesaTreme(painel) {
    var m = moldura(painel, {
      id: "2.6", larg: 600, alt: 260,
      prancha: ["XLI", "Da mesa que treme e da torre que entra na dança"],
      intro: "Na mesa vibratória, o chão balança para lá e para cá. Cada torre tem um <b>ritmo preferido</b>: as altas são lentas, as baixas são rápidas. " +
        "Quando o chão acerta o ritmo de uma delas, ela balança cada vez mais. É a <b>ressonância</b>.",
      missao: "ache o ritmo que faz o topo da torre de 20 andares balançar mais de 6 vezes o vaivém do chão.",
      nota: "Os ritmos são os do prédio de verdade, pela regra de bolso “andares ÷ 10 = segundos de cada vaivém”; numa maquete eles mudam com o tamanho. Cada torre está simplificada num só movimento, com 5% de amortecimento (15% com os amortecedores).",
    });
    var svg = m.svg;
    var ritmo = slider(m, { id: "sp26-ritmo", rotulo: "Cada vaivém do chão dura", nome: "Duração de cada vaivém do chão, em segundos", min: 0.3, max: 3, passo: 0.1, valor: 0.7, texto: function (v) { return fmt(v, 1) + " s"; } });
    var amort = chave(m, { id: "sp26-amortecedor", rotulo: "Pôr amortecedores" });
    chao(svg, 230, 600);
    var gMesa = el("g", null, svg), gTxt = el("g", null, svg);
    var BASE = 200, AND = 8.1;
    var TORRES = [{ n: 5, x: 130, l: 62 }, { n: 10, x: 300, l: 66 }, { n: 20, x: 470, l: 70 }];
    var idV = p.novoId("sp26"), gv = el("linearGradient", { id: idV, x1: 0, y1: 0, x2: 1, y2: 0.4 }, svg.querySelector("defs"));
    [["#dff2f6", 0], ["#8fb9c9", 0.45], ["#4d7488", 1]].forEach(function (c) { el("stop", { offset: c[1], "stop-color": c[0] }, gv); });
    el("rect", { x: 46, y: BASE, width: 508, height: 13, rx: 2, fill: ACO, stroke: TINTA, "stroke-width": 1.4 }, gMesa);
    [110, 300, 490].forEach(function (x) { el("circle", { cx: x, cy: BASE + 21, r: 7.5, fill: FERRO, stroke: TINTA, "stroke-width": 1.2 }, svg); });
    TORRES.forEach(function (t) {
      t.g = el("g", null, gMesa); t.lajes = [];
      t.vidro = el("path", { fill: "url(#" + idV + ")", stroke: "none" }, t.g);
      t.colM = el("path", { fill: "none", stroke: "#5d6c78", "stroke-width": 2.4 }, t.g);
      t.colE = el("path", { fill: "none", stroke: "#4c5a66", "stroke-width": 4.4, "stroke-linejoin": "round" }, t.g);
      t.colD = el("path", { fill: "none", stroke: "#4c5a66", "stroke-width": 4.4, "stroke-linejoin": "round" }, t.g);
      for (var k = 1; k <= t.n; k++) t.lajes.push(el("rect", { x: t.x - t.l / 2 - 3, y: n1(BASE - k * AND - 1.6), width: t.l + 6, height: 3.4, rx: 0.8, fill: CONCRETO, stroke: TINTA, "stroke-width": 0.6 }, t.g));
      t.num = rotulo(gTxt, t.x, 250, "", { class: "sv-texto sp-letra" });
    });
    function forma(t, topo) { // desloca cada andar: quase nada embaixo, tudo no topo
      var e = "M" + (t.x - t.l / 2) + " " + BASE, d = "M" + (t.x + t.l / 2) + " " + BASE, c = "M" + t.x + " " + BASE, volta = "";
      for (var k = 1; k <= t.n; k++) {
        var dx = n1(topo * Math.pow(k / t.n, 1.3)), y = n1(BASE - k * AND);
        t.lajes[k - 1].setAttribute("transform", "translate(" + dx + " 0)");
        volta = "L" + n1(t.x + t.l / 2 + dx) + " " + y + volta; c += "L" + n1(t.x + dx) + " " + y;
        e += "L" + n1(t.x - t.l / 2 + dx) + " " + y; d += "L" + n1(t.x + t.l / 2 + dx) + " " + y;
      }
      t.vidro.setAttribute("d", e + volta + "L" + (t.x + t.l / 2) + " " + BASE + "Z"); t.colM.setAttribute("d", c); t.colE.setAttribute("d", e); t.colD.setAttribute("d", d);
    }
    var T = 0.7, z = 0.05, fase = 0, antes = 0, rodando = false, CHAO = 6, px = 3.4;
    function resposta(t) { // [quantas vezes o vaivém do chão, atraso]
      var r = (t.n / 10) / T, a = 1 - r * r, b = 2 * z * r;
      return [r * r / Math.hypot(a, b), Math.atan2(b, a)];
    }
    function quadro(agora) {
      if (!svg.isConnected) { rodando = false; return; }
      if (agora) { fase += Math.min(0.05, (agora - antes) / 1000) * 2 * Math.PI / T; antes = agora; }
      gMesa.setAttribute("transform", "translate(" + n1(CHAO * Math.sin(fase)) + " 0)");
      TORRES.forEach(function (t) { forma(t, limitar(t.r[0], 0, 14) * px * Math.sin(fase - t.r[1])); });
      if (rodando) requestAnimationFrame(quadro);
    }
    aoMudar(m, function () {
      T = Number(ritmo.value); z = amort.ligado() ? 0.15 : 0.05;
      TORRES.forEach(function (t) { t.r = resposta(t); t.num.textContent = t.n + " andares: " + fmt(t.r[0], 1) + "×"; });
      if (typeof menosMovimento === "function" && menosMovimento()) { // parada, no ponto em que cada uma mais se inclina
        rodando = false; gMesa.setAttribute("transform", "");
        TORRES.forEach(function (t) { forma(t, limitar(t.r[0], 0, 14) * px); });
      } else if (!rodando) { rodando = true; antes = typeof performance !== "undefined" ? performance.now() : 0; requestAnimationFrame(quadro); }
      var ordem = TORRES.slice().sort(function (a, b) { return b.r[0] - a.r[0]; }), pior = ordem[0], alta = TORRES[2];
      mostrar(m, TORRES.map(function (t) { return ["Topo da torre de " + t.n, "balança " + fmt(t.r[0], 1) + " vezes o vaivém do chão"]; }));
      if (pior.r[0] >= 5) veredito(m, "perigo", "Ressonância! O chão acertou o ritmo da torre de " + pior.n + " andares: o topo balança " + fmt(pior.r[0], 0) + " vezes mais que o chão.");
      else if (pior.r[0] >= 2) veredito(m, "alerta", "A torre de " + pior.n + " andares está começando a dançar. Perto do ritmo dela, o balanço cresce depressa.");
      else veredito(m, "ok", "Nenhuma torre entrou no ritmo do chão: todas balançam pouco.");
      if (alta.r[0] > 6) cumprir(m, "A torre alta é lenta: ela só entra na dança com um vaivém demorado, de uns 2 segundos. Terremoto igual, prédios diferentes, estrago diferente.");
    });
  }

  // =====================================================================
  // 3.5 — A viga pendurada em dois cabos (vão de 6 m, carga de 60 kN)
  // Forças pelo equilíbrio; cada cabo estica F/k (Hooke), k = 10 kN/mm por
  // cabo de grossura 1. Engrossar o cabo não muda a força, só o quanto ele estica.
  // =====================================================================
  function simDoisCabos(painel) {
    var m = moldura(painel, {
      id: "3.5", larg: 600, alt: 260,
      prancha: ["XLII", "Da carga dividida entre dois cabos e da viga que se inclina"],
      intro: "Uma viga leve de 6 m, pendurada em dois cabos, leva 60 kN. No meio, a divisão é justa: 30 para cada um. Empurre a carga para o lado e veja quem trabalha mais.",
      missao: "tire a carga do meio e, mesmo assim, deixe a viga nivelada.",
      nota: "O quanto cada cabo estica está <b>aumentado</b> no desenho para dar para ver. A rigidez (10 kN para esticar 1 mm) é deste modelo; a divisão das forças é de verdade.",
    });
    var svg = m.svg;
    var pos = slider(m, { id: "sp35-pos", rotulo: "Carga a", nome: "Distância da carga até o cabo da esquerda, em metros", min: 1, max: 5, passo: 0.5, valor: 3, texto: function (v) { return fmt(v, 1) + " m do cabo esquerdo"; } });
    var gros = slider(m, { id: "sp35-grossura", rotulo: "Grossura do cabo esquerdo", nome: "Grossura do cabo esquerdo, em relação ao direito", min: 1, max: 3, passo: 0.5, valor: 1, texto: function (v) { return v === 1 ? "igual ao direito" : fmt(v, 1) + "× o direito"; } });
    chao(svg, 230, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var a = Number(pos.value), g = Number(gros.value), FE = 60 * (6 - a) / 6, FD = 60 * a / 6, eE = FE / (10 * g), eD = FD / 10;
      gCena.innerHTML = "";
      var X1 = 120, X2 = 480, TOPO = 40, Y0 = 138, ESC = 8;
      // o pórtico que segura tudo
      [70, 530].forEach(function (x) { el("rect", { x: x - 11, y: TOPO - 10, width: 22, height: 200, fill: ACO, stroke: TINTA, "stroke-width": 1.5 }, gCena); el("rect", { x: x - 26, y: 224, width: 52, height: 8, fill: FERRO, stroke: TINTA, "stroke-width": 1.2 }, gCena); });
      el("rect", { x: 52, y: TOPO - 22, width: 496, height: 20, fill: ACO, stroke: TINTA, "stroke-width": 1.6 }, gCena);
      var yE = Y0 + eE * ESC, yD = Y0 + eD * ESC, xc = X1 + (X2 - X1) * a / 6, yc = yE + (yD - yE) * a / 6, ang = Math.atan2(yD - yE, X2 - X1) * 180 / Math.PI;
      // nível de antes da carga
      el("line", { x1: 92, x2: 508, y1: Y0, y2: Y0, stroke: "#fff8e6", "stroke-width": 2, "stroke-dasharray": "7 5", opacity: 0.9 }, gCena);
      [[X1, yE, 3 + g * 2.2, FE, eE, 1], [X2, yD, 5.2, FD, eD, -1]].forEach(function (c) {
        el("rect", { x: c[0] - 9, y: TOPO - 4, width: 18, height: 9, fill: FERRO, stroke: TINTA, "stroke-width": 1.1 }, gCena);
        el("line", { x1: c[0], x2: c[0], y1: TOPO + 4, y2: n1(c[1]), stroke: "#2b2f33", "stroke-width": c[2] + 1.8 }, gCena);
        el("line", { x1: c[0], x2: c[0], y1: TOPO + 4, y2: n1(c[1]), stroke: "#c3ccd2", "stroke-width": c[2] }, gCena);
        el("line", { x1: c[0], x2: c[0], y1: TOPO + 4, y2: n1(c[1]), stroke: "#5f6a72", "stroke-width": c[2], "stroke-dasharray": "2 4" }, gCena);
        texto(gCena, c[0] + c[5] * 16, 82, fmt(c[3], 0) + " kN", { class: "sv-texto sr-grande sr-num", "text-anchor": c[5] > 0 ? "start" : "end", style: "fill:" + ESTICA });
        texto(gCena, c[0] + c[5] * 16, 104, "estica " + fmt(c[4], 1) + " mm", { class: "sv-texto sp-letra", "text-anchor": c[5] > 0 ? "start" : "end" });
      });
      var v = el("g", { transform: "translate(" + n1(X1) + " " + n1(yE) + ") rotate(" + n1(ang) + ")" }, gCena), L = Math.hypot(X2 - X1, yD - yE);
      el("rect", { x: -24, y: 0, width: n1(L + 48), height: 17, fill: MADEIRA, stroke: TINTA, "stroke-width": 1.6 }, v);
      el("rect", { x: n1(L * a / 6 - 27), y: -39, width: 54, height: 39, fill: FERRO, stroke: TINTA, "stroke-width": 1.6 }, v);
      rotulo(v, n1(L * a / 6), -14, "60 kN", { class: "sv-texto sv-claro sp-letra", style: "fill:#fff" });
      seta(gCena, xc, yc + 20, xc, yc + 46, VERMELHO, 4);
      var des = eD - eE, nivel = Math.abs(des) < 0.05;
      mostrar(m, [["Cabo esquerdo", fmt(FE, 0) + " kN, estica " + fmt(eE, 1) + " mm"], ["Cabo direito", fmt(FD, 0) + " kN, estica " + fmt(eD, 1) + " mm"], ["Desnível", nivel ? "nenhum" : fmt(Math.abs(des), 1) + " mm"]]);
      if (nivel && a === 3) veredito(m, "ok", "Tudo igual dos dois lados: mesma força, mesmo esticão, viga nivelada.");
      else if (nivel) veredito(m, "ok", "Nivelada! O cabo esquerdo leva mais força, mas é mais grosso e estica o mesmo tanto que o direito.");
      else veredito(m, "alerta", "A viga desceu mais do lado " + (des < 0 ? "esquerdo" : "direito") + ": ali o cabo estica " + fmt(Math.abs(des), 1) + " mm a mais.");
      if (nivel && a !== 3) cumprir(m, fmt(FE, 0) + " kN de um lado, " + fmt(FD, 0) + " do outro, e a viga reta: quem trabalha mais ganha um cabo mais grosso, na mesma proporção.");
    });
  }

  // =====================================================================
  // 4.5 — Cem temporais: para que serve a folga
  // 100 pontes; em cada uma o temporal e a resistência saem um pouco diferentes
  // do previsto (sorteio fixo, sempre o mesmo). Cai quando o temporal passa da
  // resistência vezes a folga.
  // =====================================================================
  function normais(semente, quantos) { // números de um sorteio em forma de sino, sempre os mesmos
    var s = semente, r = [];
    function u() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var k = 0; k < quantos; k++) r.push(limitar(Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), -2.6, 2.6));
    return r;
  }
  var ZS = normais(1903, 100), ZR = normais(727, 100);
  function precisa(k, vs, vr) { return (1 + vs * ZS[k]) / (1 - vr * ZR[k]); }
  function simCemTemporais(painel) {
    var m = moldura(painel, {
      id: "4.5", larg: 600, alt: 250,
      prancha: ["XLIII", "De cem pontes, de cem temporais e da folga que segura o azar"],
      intro: "Cem pontes iguais no desenho, mas nenhuma igual de verdade: o material sai um pouco diferente e cada temporal vem com uma força. " +
        "O <b>fator de segurança</b> é a folga que cobre esse azar. Fator 1 é feito na conta exata, sem folga nenhuma.",
      missao: "numa ponte comum, ache o menor fator em que nenhuma das cem cai.",
      nota: "As variações (18% no temporal e 10% no material da ponte comum; 5% e 3% no caso do foguete) e o custo são <b>deste modelo</b>. A ideia é de verdade: quanto menos se sabe, mais folga é preciso.",
    });
    var svg = m.svg;
    var fator = slider(m, { id: "sp45-fator", rotulo: "Fator de segurança", nome: "Fator de segurança", min: 1, max: 2.5, passo: 0.05, valor: 1, texto: function (v) { return fmt(v, 2); } });
    var sabe = escolha(m, { id: "sp45-sabe", nome: "O que se sabe", valor: "comum", opcoes: [["comum", "Ponte comum: pouca certeza"], ["foguete", "Como num foguete: tudo medido"]] });
    var gCena = el("g", null, svg);
    function caem(f, c) { var r = []; for (var k = 0; k < 100; k++) if (precisa(k, c[0], c[1]) > f + 1e-9) r.push(k); return r; }

    aoMudar(m, function () {
      var f = Number(fator.value), comum = sabe.valor() === "comum", c = comum ? [0.18, 0.10] : [0.05, 0.03], mortas = caem(f, c), n = mortas.length;
      var menor = 1; while (caem(menor, c).length) menor = Math.round((menor + 0.05) * 100) / 100;
      gCena.innerHTML = "";
      var ex = 1.2 + f * 2.2; // a ponte engrossa com a folga
      for (var k = 0; k < 100; k++) {
        var x = 42 + (k % 20) * 26.2, y = 40 + Math.floor(k / 20) * 39, caiu = mortas.indexOf(k) >= 0;
        var g = el("g", { transform: "translate(" + n1(x) + " " + n1(y) + ")" }, gCena);
        el("path", { d: "M1 24V9h3v15zM17 24V9h3v15z", fill: "#7b6a52", stroke: TINTA, "stroke-width": 0.5 }, g);
        if (caiu) {
          el("path", { d: "M0 9L10.5 21L21 9", fill: "none", stroke: "#c62828", "stroke-width": n1(ex), "stroke-linejoin": "bevel" }, g);
          el("path", { d: "M7 25l2-2.6 2 1.6 3-1.8", fill: "none", stroke: "#c62828", "stroke-width": 1.4 }, g);
        } else el("path", { d: "M-1.5 9H22.5", fill: "none", stroke: "#35603a", "stroke-width": n1(ex) }, g);
      }
      rotulo(gCena, 300, 30, n === 0 ? "nenhuma caiu" : n === 1 ? "1 de 100 caiu" : n + " de 100 caíram", { class: "sv-texto sr-grande sr-num", style: "fill:" + (n ? "#a11d1d" : "#28512d") });
      mostrar(m, [["Pontes que caíram", n + " em 100"], ["Material gasto", fmt(f, 2) + "× a ponte sem folga"], ["Folga", Math.round((f - 1) * 100) + "%"]]);
      if (n >= 10) veredito(m, "perigo", n + " pontes no chão: feita na conta exata, qualquer azar derruba.");
      else if (n > 0) veredito(m, "alerta", (n === 1 ? "Só uma caiu" : "Só " + n + " caíram") + ". Parece pouco, até você pensar em quem estava em cima.");
      else if (f > menor + 0.3) veredito(m, "alerta", "Todas de pé, mas com material sobrando. Folga demais também custa: dá para baixar.");
      else veredito(m, "ok", "As cem pontes estão de pé, e sem exagero.");
      if (comum && !n && Math.abs(f - menor) < 0.01) cumprir(m, "Fator " + fmt(f, 2) + ": abaixo disso alguma ponte cai, acima só se gasta mais. Agora troque para o foguete e veja como saber mais permite folgar menos.");
    });
  }

  // =====================================================================
  // 5.4 — O vão, a altura da viga e a barriga
  // Viga apoiada, carga espalhada q = 10 kN/m, seção de 20 cm × h,
  // E = 25 GPa: M = qL²/8, barriga = 5qL⁴/(384EI), limite L/250.
  // =====================================================================
  function simVao(painel) {
    var m = moldura(painel, {
      id: "5.4", larg: 600, alt: 265,
      prancha: ["XLIV", "Do vão que cresce e da viga que faz barriga"],
      intro: "Afaste as margens e veja a viga vergar. A carga por metro é sempre a mesma, mas a barriga cresce com o vão multiplicado por ele mesmo <b>quatro vezes</b>: dobre o vão e ela fica 16 vezes maior. A cura é a altura.",
      missao: "vença os 12 m com a viga mais baixa que ainda respeita o limite da barriga.",
      nota: "Viga de concreto de 20 cm de largura, com 10 kN por metro, sem contar a trinca nem o tempo (com os anos, a barriga do concreto cresce mais). O limite é o vão dividido por 250, o usado no Brasil para a aparência. No desenho a barriga está <b>aumentada</b>.",
    });
    var svg = m.svg;
    var vao = slider(m, { id: "sp54-vao", rotulo: "Vão", nome: "Vão entre os apoios, em metros", min: 3, max: 12, passo: 1, valor: 5, texto: function (v) { return v + " m"; } });
    var alt = slider(m, { id: "sp54-altura", rotulo: "Altura da viga", nome: "Altura da viga, em centímetros", min: 20, max: 80, passo: 5, valor: 30, texto: function (v) { return v + " cm"; } });
    chao(svg, 235, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var L = Number(vao.value), h = Number(alt.value), I = 0.2 * Math.pow(h / 100, 3) / 12, bar = 5 * 10 * Math.pow(L, 4) / (384 * 25e6 * I) * 1000, lim = L * 1000 / 250, mom = 10 * L * L / 8;
      gCena.innerHTML = "";
      var X1 = 300 - L * 21, X2 = 300 + L * 21, H = Math.max(9, h * 0.42), Y = 112, desce = Math.min(bar * 0.75, 78), passa = bar > lim;
      [X1, X2].forEach(function (x) { el("rect", { x: n1(x - 13), y: Y + 6, width: 26, height: 134, fill: PEDRA, stroke: TINTA, "stroke-width": 1.5 }, gCena); el("rect", { x: n1(x - 18), y: Y - 1, width: 36, height: 9, fill: FRIO, stroke: TINTA, "stroke-width": 1.3 }, gCena); });
      function eixo(t) { return [X1 - 14 + (X2 - X1 + 28) * t, Y - H / 2 - 1 + desce * (3.2 * t - 6.4 * t * t * t + 3.2 * t * t * t * t)]; }
      el("path", { d: tira(eixo, H, 0, 1), fill: CONCRETO, stroke: TINTA, "stroke-width": 1.6 }, gCena);
      // a gente e o piso: carga igual em cada metro
      for (var k = 0; k <= L * 2; k++) { var q = eixo((k + 0.35) / (L * 2 + 0.7)), y1 = q[1] - H / 2; seta(gCena, q[0], y1 - 24, q[0], y1 - 3, VERMELHO, 2.4); }
      // a linha reta e o limite
      el("line", { x1: n1(X1), x2: n1(X2), y1: Y - 1, y2: Y - 1, stroke: "#fff8e6", "stroke-width": 1.8, "stroke-dasharray": "6 5" }, gCena);
      var yl = Y - 1 + Math.min(lim * 0.75, 78);
      el("line", { x1: n1(300 - Math.min(64, L * 12)), x2: n1(300 + Math.min(64, L * 12)), y1: n1(yl), y2: n1(yl), stroke: passa ? VERMELHO : "#2e7d32", "stroke-width": 3.4 }, gCena);
      rotulo(gCena, 300, n1(Math.max(yl, Y - 1 + desce) + 18), "limite " + fmt(lim, 0) + " mm", { class: "sv-texto sp-letra", style: "fill:" + (passa ? "#a11d1d" : "#1f5a24") });
      el("line", { x1: n1(X1), x2: n1(X2), y1: 222, y2: 222, stroke: TINTA, "stroke-width": 1.6 }, gCena);
      [X1, X2].forEach(function (x) { el("line", { x1: n1(x), x2: n1(x), y1: 215, y2: 229, stroke: TINTA, "stroke-width": 1.6 }, gCena); });
      rotulo(gCena, 300, 246, "vão de " + L + " m", { class: "sv-texto sp-letra" });
      mostrar(m, [["Barriga no meio", fmt(bar, bar < 10 ? 1 : 0) + " mm"], ["Limite (vão ÷ 250)", fmt(lim, 0) + " mm"], ["Momento no meio", fmt(mom, 0) + " kN·m"]]);
      if (passa) veredito(m, bar > 2 * lim ? "perigo" : "alerta", "A barriga passou do limite: " + fmt(bar, 0) + " mm, quando o vão aceita " + fmt(lim, 0) + ". Suba a altura da viga ou aproxime os apoios.");
      else if (bar < lim * 0.35) veredito(m, "ok", "Quase não verga. Dá até para usar uma viga mais baixa.");
      else veredito(m, "ok", "Dentro do limite: ninguém vê a barriga nem estranha o piso.");
      if (L === 12 && h === 55) cumprir(m, "55 cm! Com 50 cm a barriga já passa. Repare: 12 m dividido por 55 cm dá perto de 22; muita gente de obra começa a conta de cabeça com um décimo a um doze avos do vão, por segurança.");
    });
  }

  // =====================================================================
  // 5.5 — O peso da passarela contra o peso da multidão
  // Passarela de 10 m × 2 m; pesos próprios típicos, 75 kg por pessoa.
  // =====================================================================
  var PASSARELAS = { pedra: [400, "Pedra"], concreto: [175, "Concreto"], aco: [40, "Aço"], madeira: [25, "Madeira"] };
  function simMultidao(painel) {
    var m = moldura(painel, {
      id: "5.5", larg: 600, alt: 260,
      prancha: ["XLV", "Do peso que fica e do peso que vai embora"],
      intro: "Toda ponte carrega duas coisas: o próprio corpo (a <b>carga morta</b>, que nunca sai) e quem passa por cima (a <b>carga viva</b>). Troque o material, chame a multidão e veja quem pesa mais.",
      missao: "ache uma passarela em que a multidão pesa mais que a própria ponte.",
      nota: "Passarela de 10 m por 2 m, com 75 kg por pessoa. Os pesos próprios são valores redondos <b>deste modelo</b>. Pulando juntos, os pés batem com cerca do dobro do peso: também é um valor do modelo, porque na vida real depende do ritmo.",
    });
    var svg = m.svg;
    var mat = escolha(m, { id: "sp55-mat", nome: "Passarela de", valor: "concreto", opcoes: [["pedra", "Pedra"], ["concreto", "Concreto"], ["aco", "Aço"], ["madeira", "Madeira"]] });
    var gente = slider(m, { id: "sp55-gente", rotulo: "Multidão", nome: "Número de pessoas na passarela", min: 0, max: 100, passo: 5, valor: 30, texto: function (v) { return v + " pessoas"; } });
    var pula = chave(m, { id: "sp55-pula", rotulo: "Todo mundo pulando junto" });
    chao(svg, 205, 600);
    var gCena = el("g", null, svg);
    var ROUPA = ["#8d3b32", "#2f5d7c", "#d2a044", "#4b6b3c", "#6b4a7a", "#c9b79a", "#3f4650", "#b5673a"], PELE = ["#8d5a3b", "#c68c5f", "#e3b48c", "#5f3b26"];

    aoMudar(m, function () {
      var k0 = mat.valor(), morta = PASSARELAS[k0][0], n = Number(gente.value), pulo = pula.ligado() && n > 0, viva = n * 0.75 * (pulo ? 2 : 1), total = morta + viva, fr = viva / total;
      gCena.innerHTML = "";
      var X1 = 95, X2 = 505, Y = 118, esp = { pedra: 34, concreto: 22, aco: 13, madeira: 12 }[k0], verga = limitar(viva / morta * 7, 0, 13);
      // apoios nas margens
      [X1 - 6, X2 + 6].forEach(function (x) { el("rect", { x: x - 24, y: Y + 4, width: 48, height: 84, fill: "#cdb991", stroke: TINTA, "stroke-width": 1.5 }, gCena); });
      function eixo(t) { return [X1 - 26 + (X2 - X1 + 52) * t, Y + (k0 === "pedra" ? 0 : verga * 4 * t * (1 - t))]; }
      var cor = { pedra: PEDRA, concreto: CONCRETO, aco: ACO, madeira: MADEIRA }[k0];
      if (k0 === "pedra") el("path", { d: "M" + (X1 + 18) + " " + (Y + 70) + "Q300 " + (Y - 16) + " " + (X2 - 18) + " " + (Y + 70) + "V" + (Y - 6) + "H" + (X1 + 18) + "Z", fill: PEDRA, stroke: TINTA, "stroke-width": 1.6 }, gCena);
      if (k0 === "aco") for (var j = 0; j < 10; j++) { var a = eixo(0.07 + j * 0.086), b = eixo(0.07 + (j + 1) * 0.086); el("path", { d: "M" + n1(a[0]) + " " + n1(a[1] + 4) + "L" + n1((a[0] + b[0]) / 2) + " " + n1((a[1] + b[1]) / 2 + 30) + "L" + n1(b[0]) + " " + n1(b[1] + 4) + (j ? "" : "") , fill: "none", stroke: "#566069", "stroke-width": 3.4, "stroke-linejoin": "round" }, gCena); }
      if (k0 === "aco") el("path", { d: fio(eixo, 30, 0.113, 0.887), fill: "none", stroke: "#566069", "stroke-width": 4.4, "stroke-linecap": "round" }, gCena);
      el("path", { d: tira(eixo, k0 === "pedra" ? 14 : esp, 0, 1), fill: cor, stroke: TINTA, "stroke-width": 1.6 }, gCena);
      // a multidão, em três fileiras; o sorteio é fixo para ninguém trocar de roupa
      var g = el("g", pulo ? { class: "sp-pula" } : null, gCena), meia = (k0 === "pedra" ? 14 : esp) / 2;
      for (var k = 0; k < n; k++) {
        var fil = k * 2 % 3, q = eixo(0.08 + 0.84 * (k + 0.5) / n), al = 21 + (k * 7 % 5), y0 = q[1] - meia + 1 - (2 - fil) * 3.5;
        var pp = el("g", { transform: "translate(" + n1(q[0]) + " " + n1(y0) + ")" }, g);
        el("path", { d: "M-2.6 0L-1.6 " + (-al * 0.45) + "H1.6L2.6 0H1L0 " + (-al * 0.36) + "L-1 0Z", fill: "#2f2a2a" }, pp);
        el("path", { d: "M-3.4 " + n1(-al * 0.42) + "L-3 " + n1(-al * 0.8) + "Q0 " + n1(-al * 0.88) + " 3 " + n1(-al * 0.8) + "L3.4 " + n1(-al * 0.42) + "Z", fill: ROUPA[k * 5 % 8], stroke: "#1c120a", "stroke-width": 0.5 }, pp);
        el("circle", { cx: 0, cy: n1(-al * 0.95), r: 2.6, fill: PELE[k * 3 % 4], stroke: "#1c120a", "stroke-width": 0.5 }, pp);
      }
      // a barra: quanto é ponte, quanto é gente
      var LB = 440, xb = 80, yb = 216, w = LB * (1 - fr);
      el("rect", { x: xb - 4, y: yb - 4, width: LB + 8, height: 30, rx: 5, fill: "#2a1a0e" }, gCena);
      el("rect", { x: xb, y: yb, width: n1(w), height: 22, fill: "#8b8577" }, gCena);
      if (viva > 0) el("rect", { x: n1(xb + w), y: yb, width: n1(LB - w), height: 22, fill: "#e08a2e" }, gCena);
      if (w > 90) rotulo(gCena, n1(xb + w / 2), yb + 16, "ponte " + Math.round((1 - fr) * 100) + "%", { class: "sv-texto sv-claro sp-letra", style: "fill:#fff" });
      if (LB - w > 70) rotulo(gCena, n1(xb + w + (LB - w) / 2), yb + 16, "gente " + Math.round(fr * 100) + "%", { class: "sv-texto sv-claro sp-letra", style: "fill:#2a1407" });
      mostrar(m, [["Carga morta (a ponte)", fmt(morta, 0) + " kN"], ["Carga viva (a gente)", fmt(viva, 0) + " kN" + (pulo ? ", já com os pulos" : "")], ["A multidão é", Math.round(fr * 100) + "% do total"]]);
      if (!n) veredito(m, "ok", "Ponte vazia: ela só carrega a si mesma.");
      else if (viva > morta && pulo) veredito(m, "perigo", "A multidão pulando já bate mais forte que o peso da ponte inteira. Ponte leve sente cada pulo: é aqui que o ritmo vira perigo.");
      else if (viva > morta) veredito(m, "alerta", "A multidão pesa mais que a ponte! Cada pessoa que entra muda muito a conta desta passarela leve.");
      else if (fr < 0.2) veredito(m, "ok", "A ponte mal percebe a multidão: quase tudo o que ela carrega é o próprio corpo.");
      else veredito(m, "ok", "A ponte ainda pesa mais, mas a gente já conta bastante.");
      if (viva > morta && !pulo) cumprir(m, "Ponte leve, multidão pesada: " + fmt(viva, 0) + " kN de gente contra " + fmt(morta, 0) + " de ponte. Na de pedra, nem cheia a gente passa de um sexto.");
    });
  }

  // =====================================================================
  // 6.4 — A água que sobe sozinha e a que precisa de bomba
  // Cada metro de desnível dá 10 kPa. Sem contar o que se perde no caminho.
  // =====================================================================
  function simAgua(painel) {
    var m = moldura(painel, {
      id: "6.4", larg: 600, alt: 265,
      prancha: ["XLVI", "Da água que sobe até a altura de onde desceu"],
      intro: "A água da cidade desce do reservatório e quer subir de novo até a mesma altura: cada metro dá 10 kPa de pressão. Reservatório baixo não alcança os andares de cima. Alto demais, <b>estoura os canos da rua</b>.",
      missao: "leve água a um prédio de 18 andares sem estourar a rede da rua.",
      nota: "O modelo não conta a pressão que se perde no caminho, só a altura. Os limites da rua (de 100 a 400 kPa) são os que as redes no Brasil costumam seguir. Cada andar tem 3 m.",
    });
    var svg = m.svg;
    var res = slider(m, { id: "sp64-altura", rotulo: "Altura do reservatório", nome: "Altura da água no reservatório, em metros", min: 5, max: 60, passo: 1, valor: 15, texto: function (v) { return v + " m"; } });
    var and = slider(m, { id: "sp64-andares", rotulo: "Prédio", nome: "Andares do prédio", min: 2, max: 18, passo: 1, valor: 8, texto: function (v) { return v + " andares"; } });
    var bomba = chave(m, { id: "sp64-bomba", rotulo: "Cisterna e bomba no prédio" });
    chao(svg, 225, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var H = Number(res.value), N = Number(and.value), bb = bomba.ligado(), P = H * 10, estoura = P > 400, fraca = P < 100;
      var sobe = Math.floor(H / 3), com = estoura || fraca ? 0 : bb ? N : Math.min(N, sobe), Y = 214, E = 3.1; // px por metro
      gCena.innerHTML = "";
      // rede enterrada
      el("path", { d: "M120 " + Y + "v20H440v-20", fill: "none", stroke: "#33383c", "stroke-width": 11, "stroke-linejoin": "round" }, gCena);
      el("path", { d: "M120 " + Y + "v20H440v-20", fill: "none", stroke: estoura ? "#c62828" : fraca ? "#8fa3ad" : "#3f9fd0", "stroke-width": 6, "stroke-linejoin": "round" }, gCena);
      // reservatório
      var ya = Y - H * E, xt = 120;
      el("path", { d: "M" + (xt - 24) + " " + Y + "L" + (xt - 17) + " " + n1(ya + 8) + "M" + (xt + 24) + " " + Y + "L" + (xt + 17) + " " + n1(ya + 8), stroke: "#4c4338", "stroke-width": 5, fill: "none" }, gCena);
      for (var y = Y - 4, s = 1; y > ya + 26; y -= 20, s = -s) el("path", { d: "M" + (xt - 21 * s) + " " + n1(y) + "L" + (xt + 21 * s) + " " + n1(y - 20), stroke: "#6d6152", "stroke-width": 2, fill: "none" }, gCena);
      el("line", { x1: xt, x2: xt, y1: n1(ya + 4), y2: Y, stroke: "#3f9fd0", "stroke-width": 5 }, gCena);
      el("path", { d: "M" + (xt - 36) + " " + n1(ya - 8) + "h72v22q-36 12-72 0z", fill: MADEIRA, stroke: TINTA, "stroke-width": 1.5 }, gCena);
      el("path", { d: "M" + (xt - 41) + " " + n1(ya - 7) + "L" + xt + " " + n1(ya - 27) + "L" + (xt + 41) + " " + n1(ya - 7) + "Z", fill: TIJOLO, stroke: TINTA, "stroke-width": 1.4 }, gCena);
      // até onde ela sobe sozinha
      el("line", { x1: xt + 38, x2: 560, y1: n1(ya), y2: n1(ya), stroke: "#1177b0", "stroke-width": 2.6, "stroke-dasharray": "9 6" }, gCena);
      texto(gCena, 176, n1(ya + (ya < 40 ? 17 : -7)), "a água sobe até aqui", { class: "sv-texto sp-letra", style: "fill:#0b5a8a" });
      // o prédio
      var xp = 390, wp = 108, an = 3 * E;
      el("rect", { x: xp, y: n1(Y - N * an), width: wp, height: n1(N * an), fill: CONCRETO, stroke: TINTA, "stroke-width": 1.6 }, gCena);
      el("rect", { x: xp - 4, y: n1(Y - N * an - 4), width: wp + 8, height: 5, fill: FRIO, stroke: TINTA, "stroke-width": 1 }, gCena);
      for (var k = 1; k <= N; k++) for (var c = 0; c < 6; c++) el("rect", { x: xp + 9 + c * 15.8, y: n1(Y - k * an + 1.8), width: 11, height: n1(an - 3.8), rx: 0.8, fill: k <= com ? "#7fd4ff" : "#3a3f45", stroke: "#22303a", "stroke-width": 0.6 }, gCena);
      if (bb) {
        el("rect", { x: xp + wp + 8, y: Y - 17, width: 34, height: 17, rx: 2, fill: "#5f7f95", stroke: TINTA, "stroke-width": 1.4 }, gCena);
        el("circle", { cx: xp + wp + 25, cy: Y - 8.5, r: 6, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.2 }, gCena);
        el("path", { d: "M" + (xp + wp + 25) + " " + (Y - 17) + "V" + n1(Y - N * an - 12) + "H" + (xp + wp / 2 + 17), fill: "none", stroke: "#3f9fd0", "stroke-width": 4, "stroke-linejoin": "round" }, gCena);
        el("rect", { x: xp + wp / 2 - 17, y: n1(Y - N * an - 19), width: 34, height: 15, rx: 2, fill: "#4f94c4", stroke: TINTA, "stroke-width": 1.3 }, gCena);
      }
      if (estoura) { // o jato
        for (var j = -3; j <= 3; j++) el("path", { d: "M270 " + (Y + 16) + "q" + (j * 7) + " -52 " + (j * 17) + " " + (-34 - (3 - Math.abs(j)) * 9), fill: "none", stroke: "#bfe8fb", "stroke-width": 4.2, "stroke-linecap": "round", opacity: 0.9 }, gCena);
        el("path", { d: "M252 " + (Y + 6) + "l10 6 8-9 8 10 11-7", fill: "none", stroke: TINTA, "stroke-width": 2 }, gCena);
      }
      rotulo(gCena, 280, 256, "na rua: " + P + " kPa", { class: "sv-texto sp-letra", style: "fill:" + (estoura || fraca ? "#a11d1d" : TINTA) });
      mostrar(m, [["Pressão na rua", P + " kPa (" + H + " m × 10)"], ["Sozinha, a água chega até o", sobe + "º andar"], ["Andares com água", com + " de " + N]]);
      if (estoura) veredito(m, "perigo", "Estourou um cano! " + P + " kPa passam dos 400 que a rede da rua aguenta com folga. A rua inteira ficou sem água.");
      else if (fraca) veredito(m, "perigo", "A pressão na rua ficou abaixo de 100 kPa: chega um fiozinho de água, e sujeira pode entrar nos canos.");
      else if (com < N) veredito(m, "alerta", "Do " + (com + 1) + "º andar para cima, torneira seca: a água não sobe além da altura do reservatório.");
      else veredito(m, "ok", bb ? "Todos têm água: a rua enche a cisterna, e a bomba do prédio faz o resto." : "Todos têm água, só com a força da altura. Nenhuma bomba, nenhuma conta de luz.");
      if (N === 18 && com === N) cumprir(m, "A rua não precisa aguentar a pressão do prédio mais alto: ela entrega a água embaixo, e a bomba sobe os 18 andares. Cada um cuida da sua parte.");
    });
  }

  // =====================================================================
  // 6.5 — O solo cedeu: sapata ou estaca?
  // Pilar de 800 kN. Sapata quadrada: tensão = P / lado². Com estacas, a sapata
  // vira o bloco que as reúne e cada estaca leva 200 kN até o chão firme.
  // =====================================================================
  var SOLOS = { areia: [300, "areia firme", "#cfa869"], aterro: [120, "aterro", "#8a6a45"], mole: [50, "argila mole", "#6f7a72"] };
  function simSolo(painel) {
    var m = moldura(painel, {
      id: "6.5", larg: 600, alt: 270,
      prancha: ["XLVII", "Do chão que cedeu e do mestre que não gastou à toa"],
      intro: "Imprevisto: a escavadeira achou <b>argila mole</b> onde o projeto esperava areia firme, e a torre começou a inclinar. Aumente a sapata para espalhar o peso ou crave estacas até o chão firme. Mas cuidado com o cofre.",
      missao: "na argila mole, segure a torre gastando no máximo 40 moedas.",
      nota: "O quanto cada solo aguenta (300, 120 e 50 kPa), a carga de cada estaca (200 kN) e os preços são <b>deste modelo</b>. Na obra, quem diz é a sondagem do terreno, e o cálculo é de um engenheiro de fundações.",
    });
    var svg = m.svg;
    var solo = escolha(m, { id: "sp65-solo", nome: "Solo", valor: "mole", opcoes: [["areia", "Areia firme"], ["aterro", "Aterro"], ["mole", "Argila mole"]] });
    var lado = slider(m, { id: "sp65-lado", rotulo: "Lado da sapata", nome: "Lado da sapata, em metros", min: 1, max: 4.5, passo: 0.25, valor: 1.75, texto: function (v) { return fmt(v, 2) + " m"; } });
    var est = slider(m, { id: "sp65-estacas", rotulo: "Estacas", nome: "Número de estacas", min: 0, max: 6, passo: 1, valor: 0, texto: function (v) { return v === 0 ? "nenhuma" : v === 1 ? "1 estaca" : v + " estacas"; } });
    var gSolo = el("g", null, svg), gCena = el("g", null, svg), idG = p.novoId("sp65");
    var gr = el("radialGradient", { id: idG }, svg.querySelector("defs"));
    [[0, 0.85], [0.5, 0.4], [1, 0]].forEach(function (s) { el("stop", { offset: s[0], "stop-color": "#e0301e", "stop-opacity": s[1] }, gr); });
    // os preços: 4 moedas por m³ de concreto (altura = um terço do lado) e 6 por estaca
    function custo(b, n) { return Math.round(b * b * b / 3 * 4 + n * 6); }

    aoMudar(m, function () {
      var s = SOLOS[solo.valor()], b = Number(lado.value), n = Number(est.value), P = 800, tensao = P / (b * b), cabe = n < 2 || b >= 1.5 && (n < 5 || b >= 2);
      var uso = n ? P / (200 * n) : tensao / s[0], cede = uso > 1.001 || !cabe, gasto = custo(b, n);
      gSolo.innerHTML = ""; gCena.innerHTML = "";
      var Y = 122, FIRME = 236, E = 40, fundo = Y + 34, af = cede ? limitar((uso - 1) * 5, 3, 13) : 0, ang = cede ? limitar((uso - 1) * 2.2, 2, 8) : 0;
      el("rect", { x: 0, y: Y, width: 600, height: 150, fill: s[2], opacity: 0.62, class: "sp-solo" }, gSolo);
      if (solo.valor() === "mole") for (var w = 0; w < 4; w++) el("path", { d: "M0 " + (Y + 34 + w * 22) + "q38-7 75 0t75 0 75 0 75 0 75 0 75 0 75 0 75 0", fill: "none", stroke: "#cfe0dc", "stroke-width": 1.5, opacity: 0.4 }, gSolo);
      el("path", { d: "M0 " + FIRME + "l60-5 90 4 110-6 120 6 100-5 120 5V270H0z", fill: "#7d7466", stroke: TINTA, "stroke-width": 1.4 }, gSolo);
      texto(gSolo, 14, 258, "chão firme", { class: "sv-texto sv-claro sp-letra", style: "fill:#fff" });
      texto(gSolo, 14, Y + 26, s[1], { class: "sv-texto sv-claro sp-letra", style: "fill:#fff" });
      // a força entrando no chão
      var wb = b * E, cx = 300;
      if (!n) el("ellipse", { cx: cx, cy: fundo + 8 + af, rx: n1(wb * 0.72), ry: n1(Math.min(wb * 0.95, 76)), fill: "url(#" + idG + ")", opacity: n1(limitar(tensao / 320, 0.12, 1)) }, gCena);
      var g = el("g", { transform: "translate(0 " + n1(af) + ") rotate(" + n1(ang) + " " + cx + " " + fundo + ")" }, gCena);
      // estacas
      for (var k = 0; k < n; k++) {
        var xe = n === 1 ? cx : cx - wb / 2 + 9 + (wb - 18) * k / (n - 1);
        el("rect", { x: n1(xe - 5), y: fundo - 2, width: 10, height: FIRME - fundo + 9 - af, fill: FRIO, stroke: TINTA, "stroke-width": 1.3 }, g);
      }
      // sapata, pilar e torre
      var hs = Math.min(24, 10 + b * 4);
      el("path", { d: "M" + n1(cx - wb / 2) + " " + fundo + "v" + -8 + "L" + (cx - 13) + " " + n1(fundo - hs) + "H" + (cx + 13) + "L" + n1(cx + wb / 2) + " " + (fundo - 8) + "v8z", fill: CONCRETO, stroke: TINTA, "stroke-width": 1.7 }, g);
      el("rect", { x: cx - 9, y: Y - 6, width: 18, height: n1(fundo - hs - Y + 7), fill: CONCRETO, stroke: TINTA, "stroke-width": 1.4 }, g);
      el("rect", { x: cx - 38, y: 14, width: 76, height: Y - 18, fill: "#cdb991", stroke: TINTA, "stroke-width": 1.7 }, g);
      el("path", { d: "M" + (cx - 44) + " 15v-11h14v6h12v-6h12v6h12v-6h12v6h12v-6h14v11z", fill: "#cdb991", stroke: TINTA, "stroke-width": 1.5 }, g);
      [[-20, 34], [8, 34], [-20, 66], [8, 66]].forEach(function (j) { el("path", { d: "M" + (cx + j[0]) + " " + (j[1] + 18) + "v-12a6 6 0 0 1 12 0v12z", fill: "#2f3a44", stroke: TINTA, "stroke-width": 1 }, g); });
      if (!n) for (var q = 0; q < 5; q++) { var xs = cx - wb / 2 + wb * (q + 0.5) / 5; seta(gCena, xs, fundo + af + 26 + limitar(tensao / 14, 4, 34), xs, fundo + af + 4, APERTA, 2.6); }
      // o cofre
      var cheio = limitar(gasto / 120, 0, 1);
      el("rect", { x: 556, y: 20, width: 20, height: 90, rx: 3, fill: "#2a1a0e", stroke: TINTA, "stroke-width": 1.2 }, gCena);
      el("rect", { x: 559, y: n1(107 - 84 * cheio), width: 14, height: n1(84 * cheio), rx: 2, fill: gasto > 40 ? "#c9822b" : "#e3b84a" }, gCena);
      el("line", { x1: 550, x2: 582, y1: 107 - 28, y2: 107 - 28, stroke: "#fff3cf", "stroke-width": 2 }, gCena);
      el("rect", { x: 434, y: 48, width: 112, height: 30, rx: 5, fill: "#2a1a0e", opacity: 0.88 }, gCena);
      rotulo(gCena, 490, 69, gasto + " moedas", { class: "sv-texto sv-claro sp-letra", style: "fill:" + (gasto > 40 ? "#ffb35c" : "#ffd873") });
      mostrar(m, n ? [["Peso da torre", "800 kN"], ["Cada estaca leva", fmt(P / n, 0) + " kN (aguenta 200)"], ["Custo", gasto + " moedas"]]
        : [["Aperto no solo", fmt(tensao, 0) + " kPa (800 kN ÷ " + fmt(b * b, 1) + " m²)"], ["O solo aguenta", s[0] + " kPa"], ["Custo", gasto + " moedas"]]);
      if (!cabe) veredito(m, "alerta", "As estacas não cabem debaixo de um bloco tão pequeno. Aumente o lado da sapata.");
      else if (cede && n) veredito(m, "perigo", "Estacas de menos: cada uma recebeu " + fmt(P / n, 0) + " kN e só aguenta 200. A torre inclinou.");
      else if (cede) veredito(m, "perigo", "O solo cedeu e a torre inclinou: a sapata aperta " + fmt(tensao, 0) + " kPa, e " + s[1] + " aguenta " + s[0] + ".");
      else if (gasto > 40) veredito(m, "alerta", "De pé, mas o cofre chorou: " + gasto + " moedas. Tem jeito mais barato.");
      else veredito(m, "ok", "Torre firme por " + gasto + " moedas. " + (n ? "As estacas pulam o solo ruim e se apoiam no chão firme." : "Este solo dá conta com uma sapata simples."));
      if (solo.valor() === "mole" && !cede && gasto <= 40) cumprir(m, "Firme por " + gasto + " moedas! Só com sapata, seriam 85. Agora troque o solo: na areia firme a estaca é que vira desperdício.");
    });
  }

  R.registrar({ "1.2": simArmadura, "2.6": simMesaTreme, "3.5": simDoisCabos, "4.5": simCemTemporais, "5.4": simVao, "5.5": simMultidao, "6.4": simAgua, "6.5": simSolo });
})();
