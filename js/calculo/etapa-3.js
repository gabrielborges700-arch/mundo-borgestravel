/**
 * etapa-3.js — RUNAS DE CÁLCULO, ETAPA 3: AÇÕES E SEGURANÇA
 *
 *   6.7  O Livro das Regras   (Cidadela da Aliança)  estados-limites e combinação de ações
 *
 * Quem põe a runa no jogo é o motor (js/calculo/motor.js), que carrega
 * antes deste arquivo. A calculadora é feita do mesmo jeito da etapa 1:
 * calc67 só liga as partes (montar, conta, desenhar, mostrador, passos,
 * julgar), na ordem do roteiro escrito acima dela.
 *
 * MAPA DO ARQUIVO (procure pelos títulos "// ---------- ... ----------"):
 *   6.7 — O Livro das Regras   o prédio com vento e as barras das combinações
 *   O texto, a ficha e as perguntas do Grimório
 *
 * Tirar a linha deste arquivo no index.html desfaz só esta etapa.
 */
(function () {
  "use strict";
  if (typeof runasCalculo === "undefined") return;

  var F = runasCalculo.formato, n = F.n, curto = F.curto, d1 = F.d1;
  var LARANJA = "#c75b12";

  // ---------- 6.7 — O Livro das Regras ----------
  // NBR 6118, Tabela 11.2: o ψ0 entra na combinação última; o ψ2, na quase permanente
  var USOS = {
    casa: { nome: "casa", em: "na casa", psi0: 0.5, psi2: 0.3 },
    escritorio: { nome: "escritório", em: "no escritório", psi0: 0.7, psi2: 0.4 },
    biblioteca: { nome: "biblioteca", em: "na biblioteca", psi0: 0.8, psi2: 0.6 },
  };
  var PSI0_VENTO = 0.6;   // o ψ2 do vento é 0: o vento forte quase nunca está lá
  var GAMA = 1.4;         // NBR 6118, Tabela 11.1: o que pesa contra (o que ajuda entra com 1,0)
  var NRD = 3000;         // kN: o que o pilar deste modelo aguenta

  // Roteiro: montar67 → a cada mudança: lê o uso, o pilar e G, Q, W →
  // conta67 (as combinações) → desenhar67 (predio67 e barras67) →
  // mostrador67 e passos67 → julgar67.
  function calc67(painel, K) {
    var tela = montar67(painel, K);
    K.aoMudar(tela.m, function () {
      var v = { U: USOS[tela.uso.valor()], la: tela.lado.valor() === "la",
        G: Number(tela.sG.value), Q: Number(tela.sQ.value), W: Number(tela.sW.value) };
      var r = conta67(v);
      desenhar67(K, tela, v, r);
      K.mostrar(tela.m, mostrador67(v, r));
      tela.conta.mostrar(passos67(v, r));
      julgar67(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar67(painel, K) {
    var m = K.moldura(painel, {
      id: "6.7", larg: 600, alt: 280,
      prancha: ["XXXVIII", "Do pilar, das três ações e da regra que escolhe a pior"],
      intro: "Num prédio, três ações chegam a um pilar: o peso G, que nunca sai; o uso Q, de gente e móveis; e o vento W, que empurra o prédio de lado, aperta o pilar de lá e puxa o do lado do vento. " +
        "Escolha os valores, e a calculadora segue o livro das regras: monta as combinações do estado-limite último (ELU), escolhe a pior e confere com o que o pilar aguenta. Na última barra, o dia comum (ELS).",
      missao: "com o pilar de lá, ache um vento forte o bastante para a combinação em que o vento manda virar a pior.",
      nota: "G, Q e W são as forças que chegam a este pilar, já calculadas. O pilar <b>deste modelo</b> aguenta NRd = 3.000 kN, com as resistências do concreto e do aço já divididas pelos seus coeficientes (1,4 e 1,15). Os coeficientes das ações são os da NBR 6118.",
    });
    var tela = { m: m };
    tela.uso = K.escolha(m, { id: "rc67-uso", nome: "Uso do prédio", valor: "casa",
      opcoes: [["casa", "Casa"], ["escritorio", "Escritório"], ["biblioteca", "Biblioteca"]] });
    tela.lado = K.escolha(m, { id: "rc67-pilar", nome: "Qual pilar", valor: "la",
      opcoes: [["la", "O de lá (o vento aperta)"], ["vento", "O do lado do vento (o vento puxa)"]] });
    var kn = function (v) { return n(v) + " kN"; };
    tela.sG = K.slider(m, { id: "rc67-g", rotulo: "Peso permanente (G)", nome: "Peso permanente que chega ao pilar, em quilonewtons",
      min: 100, max: 2000, passo: 50, valor: 900, texto: kn });
    tela.sQ = K.slider(m, { id: "rc67-q", rotulo: "Uso: gente e móveis (Q)", nome: "Carga de uso que chega ao pilar, em quilonewtons",
      min: 0, max: 1000, passo: 25, valor: 300, texto: kn });
    tela.sW = K.slider(m, { id: "rc67-w", rotulo: "Vento (W)", nome: "Força que o vento faz no pilar, em quilonewtons",
      min: 0, max: 1000, passo: 25, valor: 200, texto: kn });
    tela.conta = K.passos(m);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["6.7"] && PV.calculos["6.7"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo.js)
    return tela;
  }

  // As combinações do ELU (duas, cada uma com uma ação variável principal) e
  // a do dia comum (ELS). No pilar de lá o vento aperta; no do lado do vento,
  // ele puxa, e aí o peso só ajuda com 1,0.
  function conta67(v) {
    var G = v.G, Q = v.Q, W = v.W, U = v.U, r = {};
    if (v.la) {
      r.c1 = GAMA * G + GAMA * (Q + PSI0_VENTO * W);   // o uso manda
      r.c2 = GAMA * G + GAMA * (W + U.psi0 * Q);        // o vento manda
    } else {
      r.c1 = GAMA * G + GAMA * Q;                        // sem vento: deste lado ele alivia, e o que alivia fica de fora
      r.c2 = G - GAMA * W;                               // o vento puxa: o peso ajuda só com 1,0, e o uso fica de fora
    }
    r.els = G + U.psi2 * Q;                              // quase permanente (o ψ2 do vento é 0)
    r.manda = v.la && r.c2 > r.c1 + 1e-9 ? 2 : 1;
    r.Nd = v.la ? Math.max(r.c1, r.c2) : r.c1;
    r.passa = r.Nd <= NRD + 1e-9; r.arranca = !v.la && r.c2 < -1e-9;
    return r;
  }

  function desenhar67(K, tela, v, r) {
    tela.g.innerHTML = "";
    predio67(K, tela.g, v, r);
    barras67(K, tela.g, v, r);
  }

  // O prédio: chão, 3 pilares (o escolhido em laranja), 4 lajes, as setas do
  // vento e, se a tração vencer, a seta vermelha do "arranca!"
  function predio67(K, g, v, r) {
    var TINTA = K.cores.TINTA, CIANO = K.cores.CIANO, VERMELHO = K.cores.VERMELHO, la = v.la, W = v.W;
    var YC = 248, XE = 74, XM = 144, XD = 214, AND = 42, TOPO = YC - 4 * AND;
    K.el("rect", { x: 14, y: YC, width: 268, height: 40, class: "sv-chao" }, g);
    K.el("line", { x1: 14, y1: YC, x2: 282, y2: YC, class: "sv-linha-chao" }, g);
    [XE, XM, XD].forEach(function (x) {
      var este = (x === XD && la) || (x === XE && !la);
      K.el("rect", { x: x - 5, y: TOPO, width: 10, height: YC - TOPO, fill: este ? LARANJA : "#d6cfbf", stroke: TINTA, "stroke-width": este ? 1.8 : 1.1 }, g);
    });
    for (var i = 1; i <= 4; i++) {
      K.el("rect", { x: XE - 14, y: YC - AND * i - 3, width: XD - XE + 28, height: 7, fill: "#b9b2a4", stroke: TINTA, "stroke-width": 1.2 }, g);
    }
    if (W > 0) {
      var comp = 12 + 30 * W / 1000;
      [100, 142, 184, 226].forEach(function (y) { K.seta(g, d1(XE - 18 - comp), y, XE - 18, y, CIANO, 2.2); });
      K.texto(g, d1(XE - 18 - comp / 2), 90, "vento", { class: "sv-texto sv-numero", "text-anchor": "middle" });
      K.texto(g, XE, TOPO - 12, "puxado", { class: "sv-texto sv-numero", "text-anchor": "middle" });
      K.texto(g, XD, TOPO - 12, "apertado", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    }
    if (r.arranca) {
      K.seta(g, XE + 18, YC + 26, XE + 18, YC + 2, VERMELHO, 2.4);
      K.texto(g, XE + 26, YC + 20, "arranca!", { class: "sv-texto sv-numero" });
    }
  }

  // As cores das pilhas: G em cinza, Q em laranja, W em azul
  var COR_G = "#b9b2a4", COR_Q = "rgba(199, 91, 18, 0.6)", COR_W = "rgba(0, 151, 167, 0.55)";

  // As 3 barras do gráfico: cada uma, uma pilha de pedaços [valor, cor, letra]
  // (a do vento puxando é desenhada de outro jeito: veja barraPuxa67)
  function listaBarras67(v, r) {
    var G = v.G, Q = v.Q, W = v.W, U = v.U;
    var els = { nome: "ELS: dia comum", total: r.els, leve: true, pedacos: [[G, COR_G, "G"], [U.psi2 * Q, COR_Q, "Q"]] };
    return v.la ? [
      { nome: "ELU: uso manda", total: r.c1, pedacos: [[GAMA * G, COR_G, "G"], [GAMA * Q, COR_Q, "Q"], [GAMA * PSI0_VENTO * W, COR_W, "W"]] },
      { nome: "ELU: vento manda", total: r.c2, pedacos: [[GAMA * G, COR_G, "G"], [GAMA * W, COR_W, "W"], [GAMA * U.psi0 * Q, COR_Q, "Q"]] },
      els,
    ] : [
      { nome: "ELU: sem vento", total: r.c1, pedacos: [[GAMA * G, COR_G, "G"], [GAMA * Q, COR_Q, "Q"]] },
      { nome: "ELU: vento puxa", total: r.c2, puxa: true },
      els,
    ];
  }

  // O gráfico das forças no pilar: a escala (com espaço para a tração), a
  // linha do zero, as 3 barras com os destaques e, por último, o NRd
  function barras67(K, g, v, r) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO;
    var barras = listaBarras67(v, r);
    var vMax = Math.max(NRD, r.c1, r.c2, r.els) * 1.1, vMin = Math.min(0, r.c2) * 1.1;
    var YT = 44, YB = 226;
    var esc = { py: function (x) { return YB - (x - vMin) / (vMax - vMin) * (YB - YT); }, LB: 44 };
    esc.y0 = esc.py(0);
    var yN = esc.py(NRD);
    K.texto(g, 420, 24, "as forças no pilar, em kN", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    K.el("line", { x1: 300, y1: d1(esc.y0), x2: 545, y2: d1(esc.y0), stroke: TINTA, "stroke-width": 1.4 }, g);
    K.texto(g, 296, d1(esc.y0 + 4), "0", { class: "sv-texto sv-numero", "text-anchor": "end" });
    var XS = [335, 420, 505];
    barras.forEach(function (b, j) {
      var x = XS[j] - esc.LB / 2;
      if (b.puxa) barraPuxa67(K, g, esc, x, XS[j], v, r);
      else barraPilha67(K, g, esc, x, XS[j], b);
      // a pior combinação de compressão ganha contorno laranja; a tração, vermelho
      var destaque = v.la ? j === r.manda - 1 : j === 0, perigoTracao = r.arranca && j === 1;
      if (destaque || perigoTracao) {
        var yt = Math.min(esc.py(b.total), esc.y0), yb = Math.max(esc.py(b.total), esc.y0);
        K.el("rect", { x: x - 3, y: d1(yt - 3), width: esc.LB + 6, height: d1(yb - yt + 6), rx: 2, fill: "none", stroke: perigoTracao ? VERMELHO : LARANJA, "stroke-width": 2.5 }, g);
      }
      K.texto(g, XS[j], d1(b.total >= 0 ? esc.py(b.total) - 7 : esc.py(b.total) + 16), n(b.total), { class: "sv-valor rc-halo", "text-anchor": "middle" });
      b.nome.split(": ").forEach(function (linha, i) { K.texto(g, XS[j], 259 + 14 * i, linha, { class: "sv-texto sv-numero", "text-anchor": "middle" }); });
    });
    // o que o pilar aguenta (desenhada por último, por cima das barras)
    K.el("line", { x1: 300, y1: d1(yN), x2: 528, y2: d1(yN), stroke: VERMELHO, "stroke-width": 1.3, "stroke-dasharray": "5 4" }, g);
    K.texto(g, 532, d1(yN + 4), "NRd", { class: "sv-texto sv-numero" });
  }

  // Uma barra empilhada: cada pedaço em cima do outro, com a letra se couber
  function barraPilha67(K, g, esc, x, xMeio, b) {
    var TINTA = K.cores.TINTA, py = esc.py, base = 0;
    b.pedacos.forEach(function (p) {
      if (p[0] <= 0) return;
      var yA = py(base + p[0]), yZ = py(base);
      K.el("rect", { x: x, y: d1(yA), width: esc.LB, height: d1(yZ - yA), fill: p[1], stroke: TINTA, "stroke-width": 1.2, opacity: b.leve ? 0.6 : 1 }, g);
      if (yZ - yA >= 14) K.texto(g, xMeio, d1((yA + yZ) / 2 + 4), p[2], { class: "sv-rotulo", "text-anchor": "middle" });
      base += p[0];
    });
  }

  // A barra do vento puxando: o peso G (com 1,0) sobe; a seta azul é o vento
  // (1,4·W) puxando para baixo; o traço grosso marca o que sobra
  function barraPuxa67(K, g, esc, x, xMeio, v, r) {
    var TINTA = K.cores.TINTA, CIANO = K.cores.CIANO, VERMELHO = K.cores.VERMELHO;
    var py = esc.py, y0 = esc.y0, LB = esc.LB, arranca = r.arranca;
    var yG = py(v.G), yR = py(r.c2), yS = Math.min(yR, y0);
    if (yS - yG > 0.5) K.el("rect", { x: x, y: d1(yG), width: LB, height: d1(yS - yG), fill: COR_G, stroke: TINTA, "stroke-width": 1.2, opacity: 0.35 }, g);
    if (!arranca && y0 - yR > 0.5) K.el("rect", { x: x, y: d1(yR), width: LB, height: d1(y0 - yR), fill: COR_G, stroke: TINTA, "stroke-width": 1.2 }, g);
    if (arranca) K.el("rect", { x: x, y: d1(y0), width: LB, height: d1(yR - y0), fill: "rgba(198, 40, 40, 0.45)", stroke: VERMELHO, "stroke-width": 1.2 }, g);
    // a letra G vai na parte que sobrou do peso (ou, se o vento levou tudo, na parte clara)
    if (!arranca && y0 - yR >= 14) K.texto(g, xMeio, d1((y0 + yR) / 2 + 4), "G", { class: "sv-rotulo", "text-anchor": "middle" });
    else if (arranca && y0 - yG >= 14) K.texto(g, xMeio, d1((y0 + yG) / 2 + 4), "G", { class: "sv-rotulo", "text-anchor": "middle" });
    if (yR - yG > 10) {
      K.seta(g, x + LB + 9, d1(yG), x + LB + 9, d1(yR), CIANO, 2.4);
      K.texto(g, x + LB + 15, d1((yG + yR) / 2 + 4), "W", { class: "sv-rotulo" });
    }
    K.el("line", { x1: x - 4, y1: d1(yR), x2: x + LB + 4, y2: d1(yR), stroke: arranca ? VERMELHO : TINTA, "stroke-width": 3 }, g);
  }

  // Qual ação variável é a principal na pior combinação
  function nomeManda67(r) { return r.manda === 2 ? "o vento manda" : "o uso manda"; }

  function mostrador67(v, r) {
    return v.la ? [
      ["Pior combinação (ELU)", n(r.Nd) + " kN, quando " + nomeManda67(r)],
      ["O pilar aguenta", "NRd = " + n(NRD) + " kN"],
      ["Dia comum (ELS)", n(r.els) + " kN"],
    ] : [
      ["Compressão máxima (ELU)", n(r.c1) + " kN (NRd = " + n(NRD) + ")"],
      ["Com o vento puxando", n(r.c2) + " kN" + (r.arranca ? " (tração)" : "")],
      ["Dia comum (ELS)", n(r.els) + " kN"],
    ];
  }

  // As ações e os coeficientes, as 2 combinações do pilar escolhido, a
  // conferência Sd ≤ Rd e, no fim, o dia comum
  function passos67(v, r) {
    var G = v.G, Q = v.Q, W = v.W, U = v.U, c1 = r.c1, c2 = r.c2, passa = r.passa;
    var itens = [
      { t: "As ações, com os valores que o livro manda usar (os valores característicos):",
        c: "G = " + n(G) + " kN (permanente) · Q = " + n(Q) + " kN (uso) · W = " + n(W) + " kN (vento)" },
      { t: "Os coeficientes da NBR 6118: γ = 1,4 infla o que pesa contra; ψ0 diz que parte de uma ação variável se soma quando a outra é a principal.",
        c: "γ = 1,4 · ψ0 do uso (" + U.nome + ") = " + curto(U.psi0) + " · ψ0 do vento = 0,6" },
    ];
    if (v.la) {
      itens.push(
        { t: "Combinação 1: o uso é o principal e entra inteiro; o vento entra com 60%.",
          c: "Nd = 1,4·G + 1,4·(Q + 0,6·W) = 1,4 × " + n(G) + " + 1,4 × (" + n(Q) + " + 0,6 × " + n(W) + ") = <b>" + n(c1) + " kN</b>" },
        { t: "Combinação 2: o vento é o principal; o uso entra com " + Math.round(U.psi0 * 100) + "%.",
          c: "Nd = 1,4·G + 1,4·(W + " + curto(U.psi0) + "·Q) = 1,4 × " + n(G) + " + 1,4 × (" + n(W) + " + " + curto(U.psi0) + " × " + n(Q) + ") = <b>" + n(c2) + " kN</b>" },
        { t: "A pior manda, e ela precisa caber no que o pilar aguenta (Sd ≤ Rd):",
          c: "Nd = " + n(r.Nd) + (passa ? " ≤ " : " > ") + "NRd = " + n(NRD) + " kN → <b>" + (passa ? "passou" : "não passou") + "</b>" });
    } else {
      itens.push(
        { t: "Combinação 1, sem vento: deste lado ele alivia o pilar, e o que alivia fica de fora.",
          c: "Nd = 1,4·G + 1,4·Q = 1,4 × " + n(G) + " + 1,4 × " + n(Q) + " = <b>" + n(c1) + " kN</b>" },
        { t: "Combinação 2, o vento puxa. Agora o peso ajuda, e a regra só confia em 1,0 dele; o uso fica de fora, porque o prédio pode estar vazio.",
          c: "Nd = 1,0·G − 1,4·W = " + n(G) + " − 1,4 × " + n(W) + " = <b>" + n(c2) + " kN</b>" + (r.arranca ? " (tração!)" : "") },
        { t: "A compressão máxima precisa caber no pilar; e, se a combinação 2 ficar negativa, a fundação precisa segurá-lo para baixo.",
          c: n(c1) + (passa ? " ≤ " : " > ") + n(NRD) + " kN → <b>" + (passa ? "passou" : "não passou") + "</b> · combinação 2: <b>" + (r.arranca ? "tração de " + n(-c2) + " kN" : "continua apertado") + "</b>" });
    }
    itens.push({ t: "E num dia comum (ELS, combinação quase permanente): sem o 1,4 e com o ψ2. O vento forte quase nunca está lá, e o ψ2 dele é 0.",
      c: "N = G + " + curto(U.psi2) + "·Q = " + n(G) + " + " + curto(U.psi2) + " × " + n(Q) + " = <b>" + n(r.els) + " kN</b>: é com essa que se calculam a fluência e a flecha" });
    return itens;
  }

  // O veredito (não passou, arranca ou passou) e a missão: o vento como ação principal
  function julgar67(K, tela, v, r) {
    var m = tela.m, U = v.U;
    if (!r.passa) K.veredito(m, "perigo", "Não passou: a pior combinação pede " + n(r.Nd) + " kN, mais do que os " + n(NRD) + " kN que o pilar aguenta. É hora de um pilar maior ou de um concreto mais forte.");
    else if (r.arranca) K.veredito(m, "alerta", "O vento arranca: na combinação em que ele puxa, sobra uma tração de " + n(-r.c2) + " kN. O pilar e a fundação precisam segurar o prédio para baixo, com estacas que trabalham puxadas ou um bloco bem pesado.");
    else if (v.la) K.veredito(m, "ok", "Passou: a pior combinação (" + nomeManda67(r) + ") pede " + n(r.Nd) + " kN, e o pilar aguenta " + n(NRD) + " kN. Num dia comum, ele leva só " + n(r.els) + " kN.");
    else K.veredito(m, "ok", "Passou: comprimido no máximo com " + n(r.c1) + " kN, e nem o vento puxando tira todo o aperto: sobram " + n(r.c2) + " kN.");

    if (v.la && r.manda === 2) {
      var k = (1 - U.psi0) / (1 - PSI0_VENTO);
      K.cumprir(m, "O vento virou a ação principal! " + U.em.charAt(0).toUpperCase() + U.em.slice(1) + ", isso acontece quando W passa de " + curto(k) + " × Q. Cada ação variável tem a sua vez de ser a principal, e a pior combinação manda.");
    }
  }

  // ---------- O texto, a ficha e as perguntas do Grimório ----------
  runasCalculo.registrar({
    etapa: 3,
    runas: [
      {
        id: "6.7", reino: "bloco6", titulo: "📜 6.7 — O Livro das Regras",
        faculdade: "Ações e Segurança nas Estruturas (UFSC), uma matéria inteira sobre isto: estados-limites, coeficientes de ponderação, ações e combinações. Os estados-limites também abrem as matérias de concreto, como Fundamentos de Concreto Armado I (UFRJ), e voltam em toda matéria de aço, madeira e alvenaria.",
        leiaAntes: ["4.5", "5.5", "5.6"],
        calculadora: calc67,
        card: {
          subtitle: "Ações, coeficientes e estados-limites: as duas provas de toda estrutura",
          desc: "Toda estrutura precisa passar em duas provas. Na primeira, o estado-limite último (ELU), a pergunta é: ela cai? Rompe, tomba, flamba ou vira um mecanismo? Na segunda, o estado-limite de serviço (ELS), " +
            "a pergunta é outra: ela incomoda? Uma viga que enverga demais, trinca as paredes ou treme quando alguém passa não caiu, mas reprovou. As regras das duas provas estão nas normas, o livro das regras do engenheiro.",
          principal: "No Brasil, o livro das regras começa pela NBR 8681, Ações e segurança nas estruturas, e continua nas normas de cada material, como a NBR 6118, a do concreto. Elas separam as ações em famílias: " +
            "as permanentes (o peso da própria obra, que nunca sai), as variáveis (gente, móveis, vento e temperatura, que vêm e vão) e as excepcionais (explosões, choques de veículos, incêndios). " +
            "E mandam fazer uma conta curiosa: uma ação variável é escolhida como a principal e entra inteira, e as outras entram reduzidas por um fator chamado ψ0 (psi zero). Depois, cada uma tem a sua vez de ser a principal, " +
            "e a pior combinação manda. Por que será que a norma não acredita no prédio lotado bem no minuto do vento mais forte em 50 anos?",
          secreta1: "A Explosão de Ronan Point: em 16 de maio de 1968, dois meses depois da inauguração, um vazamento de gás explodiu num apartamento do 18º andar de Ronan Point, um prédio de 22 andares em Londres. " +
            "A explosão empurrou para fora painéis de parede que seguravam os andares de cima, e um canto inteiro do prédio desabou. Quatro pessoas morreram. A investigação chamou o fenômeno de colapso progressivo, " +
            "e as regras mudaram: as peças da obra precisam ser bem amarradas, para que a perda de uma não derrube tudo. É a ideia do osso extra da runa 5.6, virando lei!",
          secreta2: "O Número da Norma Não É a Média: a resistência do concreto que vai no projeto, o fck, é um valor que 95% das amostras superam: só 5% dos corpos de prova podem ficar abaixo dele. " +
            "Com as cargas variáveis, a ideia é parecida: os valores das normas brasileiras têm de 25% a 35% de chance de serem ultrapassados em 50 anos. Já o peso próprio entra pela média, porque varia pouco. " +
            "Repare: mesmo a carga do livro ainda pode ser passada. É por isso que, em cima dela, ainda entram os coeficientes de segurança!",
          dica: "💡 Para lembrar das duas provas: o ELU pergunta 'cai?' e usa as cargas infladas pelo 1,4; o ELS pergunta 'incomoda?' e usa as cargas de um dia comum, sem o 1,4. " +
            "Numa viga de concreto, por exemplo, a flecha que aparece a olho nu não deve passar de L/250: 2 cm num vão de 5 m.",
          desafio: "Na calculadora, com o pilar de lá, aumente o vento até a combinação em que ele manda virar a pior, e anote o vento. Agora troque o uso para Biblioteca e repita: precisou de mais ou de menos vento? Por quê? " +
            "Para fechar, escolha o pilar do lado do vento e baixe o peso G: a partir de quanto o vento arranca o pilar do chão?",
          fechamento: "Quem segue o livro das regras não confia na sorte: confia na pior combinação.",
        },
        grimorio: [
          ["6.7", "O que é estado-limite último?", "elu|estado limite ultimo|quando a estrutura cai|por que multiplicar a carga por 1,4|colapso progressivo|ronan point",
            "elu estado limite ultimo ruina colapso progressivo multiplicar inflar",
            "É a prova do 'cai ou não cai': a estrutura não pode romper, tombar, flambar, virar um mecanismo nem desabar em cadeia, como o canto do prédio de Ronan Point, em Londres, em 1968. Nela, as cargas entram infladas pelos coeficientes de segurança (1,4 num prédio de concreto) e as resistências entram divididas pelos coeficientes dos materiais."],
          ["6.7", "O que é estado-limite de serviço?", "els|estado limite de servico|flecha excessiva",
            "els estado limite servico flecha fissura vibracao incomoda",
            "É a prova do 'incomoda ou não incomoda': flecha demais, paredes trincadas ou um piso que treme. Ela usa as cargas de um dia comum, sem o 1,4. Numa viga de concreto, a flecha visível não deve passar de L/250."],
          ["6.7", "O que é combinação de ações?", "combinacao de cargas|coeficiente psi|psi zero|acao variavel principal",
            "combinacao acoes psi principal secundaria somar",
            "É a regra de como somar as cargas. Uma ação variável é a principal e entra inteira; as outras entram reduzidas pelo ψ0, porque é raro todas chegarem ao máximo no mesmo minuto. Cada ação variável tem a sua vez de ser a principal, e a pior combinação manda."],
          ["6.7", "O que é o valor característico?", "fck|valor da norma|quantil de 5%",
            "caracteristico valor fck quantil probabilidade 50 anos",
            "É o valor que vai no projeto. Na resistência do concreto (o fck), só 5% das amostras podem ficar abaixo dele. Nas cargas variáveis, ele tem de 25% a 35% de chance de ser ultrapassado em 50 anos. Por isso, em cima dele, ainda entram os coeficientes de segurança."],
        ],
      },
    ],
  });
})();
