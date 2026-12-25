/**
 * reino-3-nexus.js — SIMULADORES DAS RUNAS DO REINO 3 (NEXUS)
 *
 * 3.1 — O caminho das forças numa treliça (resolvida nó por nó)
 * 3.2 — Ação e reação nos patins
 * 3.3 — Boia ou afunda? (densidade e o barco de concreto)
 * 3.6 — A gangorra das moedas (momento = força × distância)
 *
 * As peças de montar (moldura, slider, chave, mostrar, veredito, cumprir...)
 * vêm de simuladores-runas.js, carregado ANTES deste arquivo.
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, CIANO = p.CIANO, VERMELHO = p.VERMELHO, limitar = p.limitar, fmt = p.fmt,
      el = p.el, texto = p.texto, seta = p.seta, moldura = p.moldura, slider = p.slider,
      chave = p.chave, mostrar = p.mostrar, escolha = p.escolha, veredito = p.veredito,
      cumprir = p.cumprir, aoMudar = p.aoMudar, chao = p.chao, pintada = p.pintada;

  // =====================================================================
  // 3.1 — O caminho das forças numa treliça (resolvida nó por nó)
  // =====================================================================
  // Resolve A·x = b por eliminação de Gauss com pivô; devolve null se for singular
  function resolverSistema(A, b) {
    var n = b.length, M = A.map(function (l, i) { return l.concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var piv = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      if (Math.abs(M[piv][c]) < 1e-9) return null;
      var t = M[c]; M[c] = M[piv]; M[piv] = t;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === c) continue;
        var f = M[r2][c] / M[c][c];
        if (f) for (var k = c; k <= n; k++) M[r2][k] -= f * M[c][k];
      }
    }
    return M.map(function (l, i) { return l[n] / l[i]; });
  }
  function simTrelica(painel) {
    var m = moldura(painel, {
      id: "3.1", larg: 600, alt: 250,
      prancha: ["XIX", "Da treliça e do caminho que a carga faz pelas barras"],
      intro: "Numa treliça, a carga chega pelos <b>nós</b> e cada barra só é puxada ou esmagada, nunca dobrada. " +
        "Mova a carga de nó em nó: as cores mostram o caminho das forças, calculado nó por nó, como os engenheiros fazem.",
      missao: "tire a diagonal marcada e veja o que acontece com a treliça.",
      nota: "As forças nas barras são calculadas de verdade (equilíbrio de cada nó) para uma carga de 10 kN. A espessura da cor mostra o tamanho da força.",
    });
    var svg = m.svg;
    var pos = slider(m, { id: "sr31-no", rotulo: "Nó onde fica a carga", nome: "Nó de baixo onde fica a carga, do 1 ao 3", min: 1, max: 3, valor: 2,
      texto: function (v) { return v === 2 ? "o do meio" : v === 1 ? "o 1º (perto da esquerda)" : "o 3º (perto da direita)"; } });
    var tirar = chave(m, { id: "sr31-tirar", rotulo: "Tirar a diagonal marcada" });

    // nós: 5 embaixo (B0..B4) e 4 em cima (T0..T3); 1 unidade = 1 m
    var NOS = [], h = 0.9;
    for (var i = 0; i < 5; i++) NOS.push([i, 0]);
    for (var j = 0; j < 4; j++) NOS.push([j + 0.5, h]);
    var B = function (i) { return i; }, T = function (j) { return 5 + j; };
    var BARRAS = [];
    for (var a = 0; a < 4; a++) BARRAS.push([B(a), B(a + 1), "baixo"]);
    for (var c = 0; c < 3; c++) BARRAS.push([T(c), T(c + 1), "cima"]);
    for (var d = 0; d < 4; d++) { BARRAS.push([B(d), T(d), "diag"]); BARRAS.push([T(d), B(d + 1), "diag"]); }
    var MARCADA = BARRAS.findIndex(function (bb) { return bb[0] === T(1) && bb[1] === B(2); });
    var X0 = 80, Y0 = 190, ESC = 110;
    function px(no) { return [X0 + NOS[no][0] * ESC, Y0 - NOS[no][1] * ESC]; }

    // Método dos nós, montado como um sistema de equações:
    //   - cada nó dá 2 equações (soma das forças em x = 0 e em y = 0),
    //     então 9 nós dão 18 equações (linhas 2n e 2n+1 da matriz A);
    //   - as incógnitas são as 15 forças nas barras e as 3 reações dos
    //     apoios (2 no fixo da esquerda, 1 no rolete da direita): 18 também;
    //   - força positiva = barra tracionada (puxada), negativa = comprimida.
    // Com a diagonal tirada a conta nem é feita: a treliça vira um mecanismo
    // e o desenho mostra o desabamento (ver aoMudar logo abaixo).
    function resolver(noCarga) {
      var N = NOS.length, P = 10, A = [], rhs = [];
      for (var r = 0; r < 2 * N; r++) { A.push(new Array(BARRAS.length + 3).fill(0)); rhs.push(0); }
      BARRAS.forEach(function (bb, k) {
        var dx = NOS[bb[1]][0] - NOS[bb[0]][0], dy = NOS[bb[1]][1] - NOS[bb[0]][1], L = Math.hypot(dx, dy);
        var ux = dx / L, uy = dy / L;
        A[2 * bb[0]][k] += ux; A[2 * bb[0] + 1][k] += uy;   // tração puxa o nó a em direção ao b
        A[2 * bb[1]][k] -= ux; A[2 * bb[1] + 1][k] -= uy;
      });
      var R = BARRAS.length;
      A[2 * B(0)][R] = 1; A[2 * B(0) + 1][R + 1] = 1; A[2 * B(4) + 1][R + 2] = 1; // apoio fixo à esquerda, rolete à direita
      rhs[2 * B(noCarga) + 1] = P; // carga para baixo: A·x = -F → +P
      return resolverSistema(A, rhs);
    }
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var no = Number(pos.value), semDiag = tirar.ligado();
      gCena.innerHTML = "";
      el("path", { d: "M" + X0 + " " + (Y0 + 6) + "l-12 18h24z", class: "sv-apoio-claro" }, gCena);
      el("circle", { cx: X0 + 4 * ESC, cy: Y0 + 13, r: 7, class: "sv-apoio-claro" }, gCena);
      el("line", { x1: 30, x2: 570, y1: Y0 + 24, y2: Y0 + 24, class: "sv-linha-chao" }, gCena);
      if (semDiag) {
        // sem a diagonal a treliça vira um mecanismo: o meio afunda e tudo desaba
        BARRAS.forEach(function (bb, k) {
          if (k === MARCADA) return;
          var p1 = px(bb[0]), p2 = px(bb[1]);
          var cai = function (p, idx) { return NOS[idx][0] >= 1.5 && NOS[idx][0] <= 2.5 ? [p[0], p[1] + 46] : NOS[idx][0] > 2.5 ? [p[0], p[1] + 20] : p; };
          var q1 = cai(p1, bb[0]), q2 = cai(p2, bb[1]);
          el("line", { x1: q1[0], y1: q1[1], x2: q2[0], y2: q2[1], stroke: TINTA, "stroke-width": 6, "stroke-linecap": "round" }, gCena);
          el("line", { x1: q1[0], y1: q1[1], x2: q2[0], y2: q2[1], stroke: "#c9a46a", "stroke-width": 3.5, "stroke-linecap": "round" }, gCena);
        });
        var pm = px(MARCADA >= 0 ? BARRAS[MARCADA][1] : 2);
        texto(gCena, pm[0], 40, "Desabou!", { class: "sv-aviso sr-grande", "text-anchor": "middle" });
        mostrar(m, [["Barras", "14 de 15"], ["Resultado", "a treliça virou um mecanismo e não segura nada"]]);
        veredito(m, "perigo", "Sem a diagonal, o retângulo do meio virou um quadrado de pinos: ele tomba de lado e a treliça desaba.");
        cumprir(m, "Cada barra de uma treliça simples é indispensável: tire uma, e um triângulo vira quadrado.");
        return;
      }
      var x = resolver(no), maxT = 0, maxC = 0, qualT = "", qualC = "";
      var NOMES = { baixo: "banzo de baixo", cima: "banzo de cima", diag: "diagonal" };
      BARRAS.forEach(function (bb, k) {
        var f = x ? x[k] : 0, p1 = px(bb[0]), p2 = px(bb[1]);
        var cor = Math.abs(f) < 0.05 ? "#c9a46a" : f > 0 ? VERMELHO : CIANO;
        var larg = 3 + Math.min(Math.abs(f), 12) * 0.7;
        el("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: TINTA, "stroke-width": larg + 3, "stroke-linecap": "round" }, gCena);
        el("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: cor, "stroke-width": larg, "stroke-linecap": "round" }, gCena);
        if (k === MARCADA) {
          var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
          el("circle", { cx: mx, cy: my, r: 11, fill: "none", stroke: "#b26a00", "stroke-width": 2.4, "stroke-dasharray": "4 3" }, gCena);
        }
        if (f > maxT) { maxT = f; qualT = NOMES[bb[2]]; }
        if (-f > maxC) { maxC = -f; qualC = NOMES[bb[2]]; }
      });
      NOS.forEach(function (_, k) { var p = px(k); el("circle", { cx: p[0], cy: p[1], r: 5, fill: "#f3e7c9", stroke: TINTA, "stroke-width": 1.8 }, gCena); });
      var pc = px(B(no));
      // peso pendurado no nó: a carga puxa o nó para baixo
      el("line", { x1: pc[0], y1: pc[1] + 5, x2: pc[0], y2: pc[1] + 14, stroke: TINTA, "stroke-width": 2 }, gCena);
      el("rect", { x: pc[0] - 14, y: pc[1] + 14, width: 28, height: 20, rx: 3, fill: "#6d6d6d", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      seta(gCena, pc[0] + 24, pc[1] + 8, pc[0] + 24, pc[1] + 48, "#c75b12", 4);
      texto(gCena, pc[0] + 34, pc[1] + 40, "10 kN", { class: "sv-rotulo sr-grande" });
      m.mostrador.innerHTML = "";
      mostrar(m, [["Mais puxada", fmt(maxT, 1) + " kN (" + qualT + ")"], ["Mais esmagada", fmt(maxC, 1) + " kN (" + qualC + ")"]]);
      var leg = document.createElement("span");
      leg.className = "sr-mostrador-nota";
      leg.innerHTML = '<span class="sr-cor sr-cor-tracao">puxada (tração)</span> &nbsp; <span class="sr-cor sr-cor-compressao">esmagada (compressão)</span>';
      m.mostrador.appendChild(leg);
      veredito(m, "ok", "A carga desce pelas barras até os apoios: o banzo de baixo é puxado e o de cima é esmagado, como numa viga.");
    });
  }

  // =====================================================================
  // 3.2 — Ação e reação nos patins
  // =====================================================================
  function simPatins(painel) {
    var m = moldura(painel, {
      id: "3.2", larg: 600, alt: 220,
      prancha: ["XX", "Dos dois patinadores que se empurram"],
      intro: "Duas pessoas de patins, paradas, se empurram com as mãos. Quem empurra também é empurrado, com a MESMA força: é ação e reação. " +
        "Mas quem tem menos massa sai mais rápido.",
      missao: "ponha alguém de 90 kg contra alguém de 30 kg. Quem sentiu mais força? Quem saiu mais rápido?",
      nota: "O empurrão (200 N por meio segundo) é <b>deste modelo</b>. A regra é de verdade: força igual nos dois, e a velocidade é maior em quem tem menos massa.",
    });
    var svg = m.svg;
    var m1 = slider(m, { id: "sr32-esq", rotulo: "Massa de quem está à esquerda", nome: "Massa da pessoa da esquerda, em quilos", min: 20, max: 100, passo: 5, valor: 40, texto: function (v) { return v + " kg"; } });
    var m2 = slider(m, { id: "sr32-dir", rotulo: "Massa de quem está à direita", nome: "Massa da pessoa da direita, em quilos", min: 20, max: 100, passo: 5, valor: 40, texto: function (v) { return v + " kg"; } });
    var F = 200, DT = 0.5;
    chao(svg, 190, 600);
    var gCena = el("g", null, svg);
    function pessoa(g, x, massa, olhaDir) {
      var s = 0.75 + massa / 160, base = 190;
      var c = el("g", { transform: "translate(" + x + " " + base + ") scale(" + s + ")" }, g);
      if (pintada(c, "patinador", olhaDir)) return;
      el("rect", { x: -18, y: -12, width: 36, height: 6, rx: 3, fill: "#5a3a1c" }, c);
      el("circle", { cx: -11, cy: -3, r: 4, fill: "#3b2412" }, c); el("circle", { cx: 11, cy: -3, r: 4, fill: "#3b2412" }, c);
      el("path", { d: "M-6-12l3-26M6-12l-3-26", stroke: TINTA, "stroke-width": 5, "stroke-linecap": "round" }, c);
      el("path", { d: "M-9-38h18l-2-30h-14z", fill: olhaDir ? "#3f5d8a" : "#8b1a1a", stroke: TINTA, "stroke-width": 1.6 }, c);
      el("circle", { cx: 0, cy: -78, r: 9, fill: "#f1d3a8", stroke: TINTA, "stroke-width": 1.6 }, c);
      el("path", { d: olhaDir ? "M6-62l22 4" : "M-6-62l-22 4", stroke: TINTA, "stroke-width": 5, "stroke-linecap": "round" }, c);
    }
    aoMudar(m, function () {
      var a = Number(m1.value), b = Number(m2.value);
      var v1 = F * DT / a, v2 = F * DT / b;
      gCena.innerHTML = "";
      var desl1 = Math.min(v1 * 40, 150), desl2 = Math.min(v2 * 40, 150);
      var xe = 270 - desl1, xd = 330 + desl2;
      pessoa(gCena, xe, a, true);
      pessoa(gCena, xd, b, false);
      // forças iguais (laranja) e velocidades (azul, proporcionais)
      seta(gCena, xe + 10, 70, xe - 40, 70, "#c75b12", 5);
      seta(gCena, xd - 10, 70, xd + 40, 70, "#c75b12", 5);
      texto(gCena, xe - 15, 56, "200 N", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
      texto(gCena, xd + 15, 56, "200 N", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
      seta(gCena, xe, 205, xe - 10 - v1 * 22, 205, CIANO, 4);
      seta(gCena, xd, 205, xd + 10 + v2 * 22, 205, CIANO, 4);
      mostrar(m, [["Força em cada um", "200 N e 200 N (iguais!)"], ["Velocidade da esquerda", fmt(v1, 1) + " m/s"], ["Velocidade da direita", fmt(v2, 1) + " m/s"]]);
      if (a === b) veredito(m, "neutro", "Massas iguais: os dois saem com a mesma velocidade, cada um para um lado.");
      else veredito(m, "ok", "A força foi a mesma nos dois, mas quem tem " + Math.min(a, b) + " kg saiu " + fmt(Math.max(a, b) / Math.min(a, b), 1) + " vezes mais rápido.");
      if (Math.max(a, b) >= 90 && Math.min(a, b) <= 30) cumprir(m, "Os dois sentiram 200 N! Mas quem tem 30 kg saiu 3 vezes mais rápido: a mesma força move menos quem tem mais massa.");
    });
  }

  // =====================================================================
  // 3.3 — Boia ou afunda? (densidade e o barco de concreto)
  // =====================================================================
  function simDensidade(painel) {
    var m = moldura(painel, {
      id: "3.3", larg: 600, alt: 240,
      prancha: ["XXI", "Do bloco que afunda e do barco de concreto que boia"],
      intro: "Um cubo de 1 metro de lado numa piscina. Ele boia se a massa dele for menor que a da água que cabe no espaço que ele ocupa (1 tonelada). " +
        "Um bloco maciço de concreto afunda. E um barco oco, feito do mesmo concreto?",
      missao: "faça um barco de CONCRETO boiar.",
      nota: "Densidades aproximadas, em toneladas por metro cúbico: água 1, gelo 0,92, madeira 0,6 (varia muito com a espécie), concreto 2,4 e aço 7,8.",
    });
    var svg = m.svg;
    var mat = escolha(m, { id: "sr33-mat", nome: "Material", valor: "concreto", opcoes: [["madeira", "Madeira"], ["gelo", "Gelo"], ["concreto", "Concreto"], ["aco", "Aço"]] });
    var forma = escolha(m, { id: "sr33-forma", nome: "Forma", valor: "bloco", opcoes: [["bloco", "Bloco maciço"], ["barco", "Barco oco"]] });
    var parede = slider(m, { id: "sr33-parede", rotulo: "Grossura da parede do barco", nome: "Grossura da parede do barco, em centímetros", min: 1, max: 20, valor: 10,
      texto: function (v) { return v + " cm"; } });
    var DENS = { madeira: 0.6, gelo: 0.92, concreto: 2.4, aco: 7.8 };
    var NOME = { madeira: "madeira", gelo: "gelo", concreto: "concreto", aco: "aço" };
    var gCena = el("g", null, svg);
    var TOPO = 70, FUNDO = 225, L = 120, ESC = 120;

    aoMudar(m, function () {
      var mt = mat.valor(), barco = forma.valor() === "barco", t = Number(parede.value) / 100;
      var volMat = barco ? Math.min(1, 5 * t - 8 * t * t) : 1;   // 5 faces finas (fundo e 4 lados), sem contar as quinas duas vezes
      var massa = DENS[mt] * volMat;                              // toneladas
      var afundado = massa;                                       // metros de calado (1 t de água por metro de altura, base 1 m²)
      var boia = afundado < 1 && !(!barco && DENS[mt] >= 1);
      gCena.innerHTML = "";
      el("rect", { x: 40, y: TOPO, width: 520, height: FUNDO - TOPO, fill: "rgba(74,127,168,0.35)", stroke: "#2f5f86", "stroke-width": 2 }, gCena);
      el("path", { d: "M60 " + (TOPO + 8) + "q14-6 28 0t28 0M420 " + (TOPO + 8) + "q14-6 28 0t28 0", fill: "none", stroke: "#f3f7fa", "stroke-width": 2 }, gCena);
      var yBase = boia ? TOPO + afundado * ESC : FUNDO - 2;
      var x = 300 - L / 2, cor = { madeira: "#b07a43", gelo: "#dff1f7", concreto: "#a8a8a2", aco: "#8f969b" }[mt];
      if (barco) {
        var tp = Math.max(4, t * ESC);
        el("path", { d: "M" + x + " " + (yBase - L) + "V" + yBase + "H" + (x + L) + "V" + (yBase - L) + "H" + (x + L - tp) + "V" + (yBase - tp) + "H" + (x + tp) + "V" + (yBase - L) + "Z",
          fill: cor, stroke: TINTA, "stroke-width": 2 }, gCena);
      } else {
        el("rect", { x: x, y: yBase - L, width: L, height: L, fill: cor, stroke: TINTA, "stroke-width": 2 }, gCena);
      }
      el("rect", { x: 40, y: TOPO, width: 520, height: FUNDO - TOPO, fill: "rgba(74,127,168,0.18)" }, gCena); // a água por cima do que afundou
      mostrar(m, [["Massa do " + (barco ? "barco" : "bloco") + " de " + NOME[mt], fmt(massa, 2) + " t"], ["Água que ele pode empurrar para o lado", "até 1 t"],
        [boia ? "Parte afundada" : "Resultado", boia ? Math.round(afundado * 100) + " cm de 100" : "afundou"]]);
      if (boia) veredito(m, "ok", "Boia! A água empurrada para o lado pesa tanto quanto " + (barco ? "o barco" : "o bloco") + ".");
      else veredito(m, "perigo", "Afundou: " + (barco ? "o barco" : "o bloco") + " pesa mais do que a água que cabe no espaço dele.");
      if (mt === "concreto" && barco && boia) cumprir(m, "O concreto é 2,4 vezes mais denso que a água, mas o barco é quase todo ar por dentro!");
    });
  }

  // =====================================================================
  // 3.6 — A gangorra das moedas (momento = força × distância)
  // =====================================================================
  function simGangorra(painel) {
    var m = moldura(painel, {
      id: "3.6", larg: 600, alt: 230,
      prancha: ["XXII", "Da régua sobre o lápis e das moedas que se equilibram"],
      intro: "Uma régua de 30 cm equilibrada sobre um lápis, na marca de 15 cm. O que gira a régua não é só o peso: é o peso vezes a distância até o apoio (o <b>momento</b>). " +
        "Quando os momentos dos dois lados empatam, ela fica reta.",
      missao: "equilibre 3 moedas de um lado com só 1 moeda do outro.",
      nota: "Pode testar em casa com moedas iguais, como no desafio desta runa: a conta é de verdade.",
    });
    var svg = m.svg;
    var ne = slider(m, { id: "sr36-moedas-esq", rotulo: "Moedas à esquerda", nome: "Moedas à esquerda", min: 1, max: 6, valor: 3, texto: function (v) { return String(v); } });
    var de = slider(m, { id: "sr36-dist-esq", rotulo: "Distância à esquerda", nome: "Distância das moedas da esquerda até o lápis, em centímetros", min: 1, max: 15, valor: 5, texto: function (v) { return v + " cm"; } });
    var nd = slider(m, { id: "sr36-moedas-dir", rotulo: "Moedas à direita", nome: "Moedas à direita", min: 1, max: 6, valor: 1, texto: function (v) { return String(v); } });
    var dd = slider(m, { id: "sr36-dist-dir", rotulo: "Distância à direita", nome: "Distância das moedas da direita até o lápis, em centímetros", min: 1, max: 15, valor: 10, texto: function (v) { return v + " cm"; } });
    chao(svg, 205, 600);
    var gCena = el("g", null, svg);
    var CX = 300, CY = 150, ESC = 15; // 1 cm = 15 px

    aoMudar(m, function () {
      var Me = Number(ne.value) * Number(de.value), Md = Number(nd.value) * Number(dd.value);
      var ang = limitar((Md - Me) * 1.2, -14, 14); // graus: positivo gira para a direita (lado direito desce)
      gCena.innerHTML = "";
      el("circle", { cx: CX, cy: CY + 14, r: 12, fill: "#e3b84a", stroke: TINTA, "stroke-width": 2 }, gCena);
      el("path", { d: "M" + (CX - 12) + " " + (CY + 14) + "L" + CX + " 205L" + (CX + 12) + " " + (CY + 14), fill: "#f1d3a8", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      var g = el("g", { transform: "rotate(" + ang + " " + CX + " " + CY + ")" }, gCena);
      el("rect", { x: CX - 15 * ESC, y: CY - 3, width: 30 * ESC, height: 12, rx: 2, fill: "#e8d9a8", stroke: TINTA, "stroke-width": 1.8 }, g);
      for (var k = 0; k <= 30; k++) el("line", { x1: CX - 15 * ESC + k * ESC, x2: CX - 15 * ESC + k * ESC, y1: CY - 3, y2: CY + (k % 5 ? 2 : 5), stroke: TINTA, "stroke-width": 1 }, g);
      function pilha(lado, n, dist) {
        var xc = CX + lado * dist * ESC;
        for (var i = 0; i < n; i++) el("ellipse", { cx: xc, cy: CY - 7 - i * 6, rx: 11, ry: 4, fill: "#c9a14a", stroke: TINTA, "stroke-width": 1.4 }, g);
      }
      pilha(-1, Number(ne.value), Number(de.value));
      pilha(1, Number(nd.value), Number(dd.value));
      mostrar(m, [["Momento da esquerda", Number(ne.value) + " × " + Number(de.value) + " = " + Me], ["Momento da direita", Number(nd.value) + " × " + Number(dd.value) + " = " + Md]]);
      if (Me === Md) veredito(m, "ok", "Equilibrada! Os momentos empataram: " + Me + " = " + Md + ".");
      else veredito(m, "neutro", "A régua gira para o lado de momento maior: a " + (Me > Md ? "esquerda" : "direita") + " desce.");
      if (Me === Md && ((Number(ne.value) === 3 && Number(nd.value) === 1) || (Number(ne.value) === 1 && Number(nd.value) === 3)))
        cumprir(m, "1 moeda 3 vezes mais longe vale tanto quanto 3 moedas: é o segredo da alavanca!");
    });
  }

  R.registrar({ "3.1": simTrelica, "3.2": simPatins, "3.3": simDensidade, "3.6": simGangorra });
})();
