/**
 * etapa-6.js — RUNAS DE CÁLCULO, ETAPA 6: O COMPUTADOR E O PRÉDIO INTEIRO
 *
 *   6.8  O Computador Calcula        (A Grande Aliança)
 *        elementos finitos: uma chapa com furo cortada em triângulos
 *   6.9  O Prédio Que Não Tomba      (A Grande Aliança)
 *        a estabilidade global e o coeficiente γz (NBR 6118)
 *
 * Quem põe as runas no jogo é o motor (js/calculo/motor.js), que carrega
 * antes deste arquivo. As calculadoras são feitas do mesmo jeito das outras
 * etapas (veja o cabeçalho da etapa-1.js): calcNN só liga as partes montar,
 * conta, desenhar, mostrador, passos e julgar, na ordem do roteiro escrito
 * acima dela.
 *
 * MAPA DO ARQUIVO (procure pelos títulos "// ---------- ... ----------"):
 *   6.8 — O Computador Calcula      a malha, a conta dos elementos finitos
 *                                   (montar a tabela, pôr forças e apoios,
 *                                   resolver), a chapa pintada pela tensão e
 *                                   o gráfico da convergência
 *   6.9 — O Prédio Que Não Tomba    o prédio que balança, a bola de neve do
 *                                   peso deslocado, a régua do γz e a planta
 *   Os textos, as fichas e as perguntas do Grimório
 *
 * Tirar a linha deste arquivo no index.html desfaz só esta etapa.
 */
(function () {
  "use strict";
  if (typeof runasCalculo === "undefined") return;

  var F = runasCalculo.formato, n = F.n, d1 = F.d1;
  var LARANJA = "#c75b12", VERDE = "#4f8a3b", CONCRETO = "#9a917f";

  function soma(lista) { return lista.reduce(function (s, x) { return s + x; }, 0); }
  // Número grande em potência de 10, com 3 algarismos: 7,79 × 10⁸
  function cientifico(x) {
    var e = Math.floor(Math.log10(x)), m = Math.round(x / Math.pow(10, e) * 100) / 100;
    if (m >= 10) { m /= 10; e++; }
    return n(m, 2) + " × 10<sup>" + e + "</sup>";
  }

  // ---------- 6.8 — O Computador Calcula ----------
  // Uma chapa de aço muito grande, puxada em x com σ0 = 50 MPa, com um furo
  // redondo no meio. Pela simetria, basta calcular um quarto da região em
  // volta do furo, até 5 raios do centro; as bordas de fora recebem as forças
  // que o resto da chapa faria (as tensões da solução de Kirsch, de 1898).
  // Os elementos são os triângulos mais simples (CST: a tensão é a mesma no
  // triângulo todo), em estado plano de tensão. Medidas em raios do furo: a
  // tensão não depende do tamanho. A resposta exata, no alto do furo, é
  // σ = 3·σ0 = 150 MPa: é com ela que o erro do computador é medido.
  var S0_68 = 50, BORDA68 = 5;          // MPa; o quarto vai até 5 raios
  var E68 = 200000, NU68 = 0.3;         // MPa: o aço (a tensão não depende do E)
  var REFINO68 = 1.3;                   // a malha mais fina perto do furo: anéis em (j ÷ nr)^1,3
  var NIVEIS68 = 5, EXATA68 = 3 * S0_68;
  var resolvidas68 = {};                // as malhas já resolvidas, por nível e refino (a chapa é sempre a mesma)

  // Roteiro: montar68 → a cada mudança: lê o tamanho da malha e o refino perto
  // do furo → conta68 (malha68 e resolver68, guardando o que já foi resolvido)
  // → desenhar68 (chapa68, legenda68 e grafico68) → mostrador68 e passos68 →
  // julgar68 (o veredito e a missão).
  function calc68(painel, K) {
    var tela = montar68(painel, K);
    K.aoMudar(tela.m, function () {
      var v = { nivel: Number(tela.nivel.value), fina: tela.fina.ligado() };
      var r = conta68(v);
      desenhar68(K, tela, v, r);
      K.mostrar(tela.m, mostrador68(v, r));
      tela.conta.mostrar(passos68(v, r));
      julgar68(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar68(painel, K) {
    var m = K.moldura(painel, {
      id: "6.8", larg: 600, alt: 280,
      prancha: ["XLIII", "Da chapa cortada em triângulos, da tabela gigante e da resposta que converge"],
      intro: "Uma chapa de aço bem grande é puxada com 50 MPa e tem um furo redondo no meio. Perto do furo, a tensão aumenta: quanto? " +
        "O computador corta a chapa em triângulos, escreve as equações de cada canto e resolve todas juntas. Escolha quantos triângulos ele usa e onde ficam os menores, e compare a resposta com a conta exata.",
      missao: "faça o computador errar menos de 5% na tensão do furo usando no máximo 256 triângulos.",
      nota: "Pela simetria, o computador calcula só um quarto da região em volta do furo, até 5 raios do centro; as bordas recebem as forças que o resto da chapa faria. " +
        "Os triângulos são os mais simples que existem, com a mesma tensão no triângulo todo (CST). A conta exata é a de Kirsch, de 1898: no alto do furo, a tensão é 3 vezes a de longe. Os programas de verdade usam elementos mais espertos e malhas com milhões de pedaços.",
    });
    var tela = { m: m };
    tela.nivel = K.slider(m, { id: "rc68-malha", rotulo: "Triângulos na malha", nome: "Tamanho da malha, de 1 a 5",
      min: 1, max: NIVEIS68, passo: 1, valor: 2, texto: function (v) { return n(triangulos68(v)) + " triângulos"; } });
    tela.fina = K.chave(m, { id: "rc68-fina", rotulo: "Malha mais fina perto do furo" });
    tela.conta = K.passos(m);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["6.8"] && PV.calculos["6.8"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo.js)
    return tela;
  }
  // A malha do nível k tem 2^k fatias em volta do furo e 2^(k−1) anéis; cada
  // quadrinho vira 2 triângulos: 4, 16, 64, 256 e 1.024
  function triangulos68(nivel) { return Math.pow(2, nivel) * Math.pow(2, nivel - 1) * 2; }

  function conta68(v) {
    var chave = v.nivel + (v.fina ? "f" : "u");
    if (!resolvidas68[chave]) resolvidas68[chave] = resolver68(malha68(v.nivel, v.fina ? REFINO68 : 1));
    return resolvidas68[chave];
  }

  // A malha: os nós vão de 0° (no eixo x) a 90° (no eixo y), do furo até a
  // borda, pela reta que sai do centro. Com refino, os anéis se apertam perto
  // do furo. O nó (i, j) é o número i·(nr + 1) + j: assim, os vizinhos têm
  // números próximos e a tabela fica numa faixa estreita.
  function malha68(nivel, refino) {
    var nt = Math.pow(2, nivel), nr = nt / 2, nos = [], tri = [];
    for (var i = 0; i <= nt; i++) {
      var th = Math.PI / 2 * i / nt, furo = [Math.cos(th), Math.sin(th)];
      var borda = 2 * i < nt ? [BORDA68, BORDA68 * Math.tan(th)] : 2 * i === nt ? [BORDA68, BORDA68] :
        i === nt ? [0, BORDA68] : [BORDA68 / Math.tan(th), BORDA68];
      for (var j = 0; j <= nr; j++) {
        var t = Math.pow(j / nr, refino);
        nos.push([furo[0] + t * (borda[0] - furo[0]), furo[1] + t * (borda[1] - furo[1])]);
      }
    }
    var id = function (a, b) { return a * (nr + 1) + b; };
    for (i = 0; i < nt; i++) for (j = 0; j < nr; j++) {
      var p = id(i, j), q = id(i + 1, j), r = id(i + 1, j + 1), s = id(i, j + 1);
      // o quadrinho vira 2 triângulos pela diagonal mais curta (triângulos menos achatados)
      if (dist68(nos[p], nos[r]) <= dist68(nos[q], nos[s])) tri.push([p, q, r], [p, r, s]);
      else tri.push([p, q, s], [q, r, s]);
    }
    return { nos: nos, tri: tri, nt: nt, nr: nr, id: id };
  }
  function dist68(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  // A conta dos elementos finitos, do jeito de todo programa: monta a tabela
  // de rigidez, põe as forças das bordas e os apoios da simetria, resolve
  // K·u = F e calcula a tensão de cada triângulo
  function resolver68(mh) {
    var sis = montarTabela68(mh);
    forcasBorda68(mh, sis);
    apoiosSimetria68(mh, sis);
    var contas = cholesky68(sis);
    return tensoes68(mh, sis, substituir68(sis), contas);
  }

  // A tabela K guarda só a faixa perto da diagonal (cada nó só conversa com
  // os vizinhos, e o resto é zero): K[i][j], com j ≥ i, mora em pos68(i, j)
  function montarTabela68(mh) {
    var nd = 2 * mh.nos.length, faixa = 0;
    mh.tri.forEach(function (t) { faixa = Math.max(faixa, 2 * (Math.max(t[0], t[1], t[2]) - Math.min(t[0], t[1], t[2])) + 1); });
    var D = E68 / (1 - NU68 * NU68);
    var sis = { nd: nd, faixa: faixa, K: new Float64Array(nd * (faixa + 1)), F: new Float64Array(nd), B: [], A: [],
      D: [[D, D * NU68, 0], [D * NU68, D, 0], [0, 0, D * (1 - NU68) / 2]] };
    mh.tri.forEach(function (t, e) {
      var el = rigidez68(mh, t, sis.D), gl = [2 * t[0], 2 * t[0] + 1, 2 * t[1], 2 * t[1] + 1, 2 * t[2], 2 * t[2] + 1];
      sis.B[e] = el.B; sis.A[e] = el.A;
      for (var p = 0; p < 6; p++) for (var q = 0; q < 6; q++) {
        if (gl[q] >= gl[p]) sis.K[pos68(sis, gl[p], gl[q])] += el.k[p][q];
      }
    });
    return sis;
  }
  function pos68(sis, i, j) { return i * (sis.faixa + 1) + (j - i); }

  // A tabelinha 6 × 6 de um triângulo: k = t·A·Bᵀ·D·B (espessura t = 1).
  // B tira a deformação do quanto os 3 cantos andam; D é a lei de Hooke da chapa.
  function rigidez68(mh, t, D) {
    var a = mh.nos[t[0]], b = mh.nos[t[1]], c = mh.nos[t[2]];
    var A2 = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    var by = [b[1] - c[1], c[1] - a[1], a[1] - b[1]], cx = [c[0] - b[0], a[0] - c[0], b[0] - a[0]];
    var B = [[], [], []];
    for (var i = 0; i < 3; i++) {
      B[0].push(by[i] / A2, 0); B[1].push(0, cx[i] / A2); B[2].push(cx[i] / A2, by[i] / A2);
    }
    var A = Math.abs(A2) / 2, k = [];
    for (var p = 0; p < 6; p++) {
      k.push([]);
      for (var q = 0; q < 6; q++) {
        var s = 0;
        for (var x = 0; x < 3; x++) for (var y = 0; y < 3; y++) s += B[x][p] * D[x][y] * B[y][q];
        k[p].push(A * s);
      }
    }
    return { A: A, B: B, k: k };
  }

  // As forças nas bordas de fora (x = 5 e y = 5): as tensões de Kirsch
  // empurrando cada aresta, repartidas entre os dois nós (2 pontos de Gauss)
  function forcasBorda68(mh, sis) {
    var gauss = [0.5 - 0.5 / Math.sqrt(3), 0.5 + 0.5 / Math.sqrt(3)];
    for (var i = 0; i < mh.nt; i++) {
      var p = mh.id(i, mh.nr), q = mh.id(i + 1, mh.nr), a = mh.nos[p], b = mh.nos[q];
      var naDireita = 2 * i < mh.nt, metade = dist68(a, b) / 2;   // as arestas da borda x = 5 vêm antes da quina
      gauss.forEach(function (s) {
        var k = kirsch68(a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1]));
        var tx = naDireita ? k.sx : k.txy, ty = naDireita ? k.txy : k.sy;
        sis.F[2 * p] += metade * (1 - s) * tx; sis.F[2 * p + 1] += metade * (1 - s) * ty;
        sis.F[2 * q] += metade * s * tx; sis.F[2 * q + 1] += metade * s * ty;
      });
    }
  }
  // A solução de Kirsch (1898): as tensões em volta de um furo de raio 1
  // numa chapa infinita puxada em x com σ0, em coordenadas polares e depois em x e y
  function kirsch68(x, y) {
    var r2 = 1 / (x * x + y * y), r4 = r2 * r2, th = Math.atan2(y, x);
    var c2 = Math.cos(2 * th), s2 = Math.sin(2 * th), c = Math.cos(th), s = Math.sin(th), h = S0_68 / 2;
    var srr = h * (1 - r2) + h * (1 - 4 * r2 + 3 * r4) * c2;
    var stt = h * (1 + r2) - h * (1 + 3 * r4) * c2;
    var srt = -h * (1 + 2 * r2 - 3 * r4) * s2;
    return {
      sx: srr * c * c + stt * s * s - 2 * srt * s * c,
      sy: srr * s * s + stt * c * c + 2 * srt * s * c,
      txy: (srr - stt) * s * c + srt * (c * c - s * s),
    };
  }

  // Os apoios da simetria: no eixo x, os nós não sobem nem descem; no eixo y,
  // não vão para os lados. A linha e a coluna da incógnita presa viram zero,
  // com 1 na diagonal: a equação passa a dizer "este deslocamento é zero"
  function apoiosSimetria68(mh, sis) {
    sis.presas = [];
    for (var j = 0; j <= mh.nr; j++) sis.presas.push(2 * mh.id(0, j) + 1, 2 * mh.id(mh.nt, j));
    sis.presas.forEach(function (I) {
      for (var J = Math.max(0, I - sis.faixa); J <= Math.min(sis.nd - 1, I + sis.faixa); J++) {
        if (J >= I) sis.K[pos68(sis, I, J)] = 0; else sis.K[pos68(sis, J, I)] = 0;
      }
      sis.K[pos68(sis, I, I)] = 1;
      sis.F[I] = 0;
    });
  }

  // Resolver: a tabela vira um produto de duas triangulares (Cholesky, K = Uᵀ·U),
  // na própria faixa. Devolve quantas contas de multiplicar e somar foram feitas.
  function cholesky68(sis) {
    var K = sis.K, nd = sis.nd, fx = sis.faixa, contas = 0;
    for (var i = 0; i < nd; i++) {
      var d = K[pos68(sis, i, i)];
      for (var p = Math.max(0, i - fx); p < i; p++) { var u = K[pos68(sis, p, i)]; d -= u * u; contas++; }
      d = Math.sqrt(d);
      K[pos68(sis, i, i)] = d;
      for (var j = i + 1; j <= Math.min(nd - 1, i + fx); j++) {
        var t = K[pos68(sis, i, j)];
        for (p = Math.max(0, j - fx); p < i; p++) { t -= K[pos68(sis, p, i)] * K[pos68(sis, p, j)]; contas++; }
        K[pos68(sis, i, j)] = t / d;
      }
    }
    return contas;
  }
  // ... e as duas triangulares se resolvem de uma ponta à outra: Uᵀ·y = F e U·u = y
  function substituir68(sis) {
    var K = sis.K, nd = sis.nd, fx = sis.faixa, y = new Float64Array(nd), u = new Float64Array(nd), i, p, s;
    for (i = 0; i < nd; i++) {
      for (s = sis.F[i], p = Math.max(0, i - fx); p < i; p++) s -= K[pos68(sis, p, i)] * y[p];
      y[i] = s / K[pos68(sis, i, i)];
    }
    for (i = nd - 1; i >= 0; i--) {
      for (s = y[i], p = i + 1; p <= Math.min(nd - 1, i + fx); p++) s -= K[pos68(sis, i, p)] * u[p];
      u[i] = s / K[pos68(sis, i, i)];
    }
    return u;
  }

  // A tensão σx de cada triângulo (σ = D·B·u) e o pico: a média, pela área,
  // dos triângulos que tocam o alto do furo, o ponto (0, 1). E as contas da
  // tabela: quantos números não são zero (cada par de nós vizinhos dá 2 × 2).
  function tensoes68(mh, sis, u, contas) {
    var sx = new Float64Array(mh.tri.length), alto = mh.id(mh.nt, 0), somaS = 0, somaA = 0, pares = {}, nPares = 0;
    mh.tri.forEach(function (t, e) {
      var B = sis.B[e], ex = 0, ey = 0;
      for (var a = 0; a < 3; a++) { ex += B[0][2 * a] * u[2 * t[a]]; ey += B[1][2 * a + 1] * u[2 * t[a] + 1]; }
      sx[e] = sis.D[0][0] * ex + sis.D[0][1] * ey;
      if (t.indexOf(alto) >= 0) { somaS += sx[e] * sis.A[e]; somaA += sis.A[e]; }
      t.forEach(function (a) { t.forEach(function (b) { var k = a * 100000 + b; if (!pares[k]) { pares[k] = 1; nPares++; } }); });
    });
    var r = { malha: mh, sx: sx, pico: somaS / somaA, tri: mh.tri.length, nos: mh.nos.length, incognitas: sis.nd,
      presas: sis.presas.length, naoZeros: 4 * nPares, contas: contas };
    r.livres = r.incognitas - r.presas;
    r.kt = r.pico / S0_68;
    r.erro = (EXATA68 - r.pico) / EXATA68 * 100;   // positivo: o computador diz menos que a conta exata
    return r;
  }

  function desenhar68(K, tela, v, r) {
    tela.g.innerHTML = "";
    chapa68(K, tela.g, v, r);
    legenda68(K, tela.g);
    grafico68(K, tela.g, v);
  }

  // A cor de cada tensão: do papel (zero) ao vermelho (150 MPa, tração) e ao
  // ciano (−50 MPa, compressão), como no mapa "com sinal" da runa 0.9
  var PAPEL68 = [251, 243, 220], VERMELHO68 = [198, 40, 40], CIANO68 = [0, 151, 167];
  function cor68(s) {
    var alvo = s >= 0 ? VERMELHO68 : CIANO68, t = Math.min(1, s >= 0 ? s / EXATA68 : -s / S0_68);
    return "#" + [0, 1, 2].map(function (i) {
      var c = Math.round(PAPEL68[i] + t * (alvo[i] - PAPEL68[i]));
      return (c < 16 ? "0" : "") + c.toString(16);
    }).join("");
  }

  // A chapa: o quarto calculado (o furo no canto de baixo, à esquerda), com
  // cada triângulo pintado pela sua tensão; o furo de verdade tracejado (nas
  // malhas grossas, a borda do computador é feita de retas), as linhas de
  // simetria e as setas que puxam a chapa
  var PX68 = 44, PY68 = 238, ESC68 = 36;   // o centro do furo na tela e px por raio (5 raios = 180 px)
  function px68(x) { return PX68 + x * ESC68; }
  function py68(y) { return PY68 - y * ESC68; }
  function chapa68(K, g, v, r) {
    var TINTA = K.cores.TINTA, mh = r.malha, larg = [1.3, 1.1, 0.9, 0.6, 0.35][v.nivel - 1];
    mh.tri.forEach(function (t, e) {
      var pts = t.map(function (i) { return d1(px68(mh.nos[i][0])) + "," + d1(py68(mh.nos[i][1])); }).join(" ");
      K.el("polygon", { points: pts, fill: cor68(r.sx[e]), stroke: TINTA, "stroke-width": larg, "stroke-opacity": 0.6, "stroke-linejoin": "round" }, g);
    });
    K.el("path", { d: "M" + px68(1) + " " + PY68 + "A" + ESC68 + " " + ESC68 + " 0 0 0 " + PX68 + " " + py68(1), class: "sv-tracejado" }, g);
    var simetria = { stroke: TINTA, "stroke-width": 1.4, "stroke-dasharray": "9 3 2 3", fill: "none" };
    K.el("line", Object.assign({ x1: PX68, y1: py68(1), x2: PX68, y2: py68(BORDA68) }, simetria), g);
    K.el("line", Object.assign({ x1: px68(1), y1: PY68, x2: px68(BORDA68), y2: PY68 }, simetria), g);
    K.texto(g, px68(3), PY68 + 15, "simetria", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    [0.5, 1.5, 2.5, 3.5, 4.5].forEach(function (y) { K.seta(g, px68(BORDA68) + 4, d1(py68(y)), px68(BORDA68) + 28, d1(py68(y)), TINTA, 1.6); });
    K.texto(g, px68(BORDA68) + 16, PY68 + 15, "50 MPa", { class: "sv-texto sv-numero", "text-anchor": "middle" });
    K.texto(g, px68(2.5), py68(BORDA68) - 12, "um quarto da chapa", { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }

  // A régua das cores, de −50 a 150 MPa
  var LX68 = 266, LY0_68 = 238, LY1_68 = 58;
  function ly68(s) { return LY0_68 - (s + S0_68) / (EXATA68 + S0_68) * (LY0_68 - LY1_68); }
  function legenda68(K, g) {
    for (var s = -S0_68; s < EXATA68; s += 5) {
      K.el("rect", { x: LX68, y: d1(ly68(s + 5)), width: 10, height: d1(ly68(s) - ly68(s + 5) + 0.4), fill: cor68(s + 2.5) }, g);
    }
    K.el("rect", { x: LX68, y: LY1_68, width: 10, height: LY0_68 - LY1_68, fill: "none", stroke: K.cores.TINTA, "stroke-width": 1 }, g);
    [-50, 0, 50, 100, 150].forEach(function (s) {
      K.texto(g, LX68 + 14, d1(ly68(s) + 4), n(s), { class: "sv-texto sv-numero" });
    });
    K.texto(g, LX68 + 5, LY1_68 - 10, "MPa", { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }

  // O gráfico da convergência: quantas vezes o furo aumenta a tensão, para
  // cada malha, nos dois jeitos de malha (o escolhido forte, o outro claro).
  // A linha de cima é a conta exata; a faixa verde, o erro abaixo de 5%.
  var GX0_68 = 352, GX1_68 = 576, GY0_68 = 214, GY1_68 = 62, KTMAX68 = 3.2;
  function gx68(nivel) { return 372 + (nivel - 1) * 48; }
  function gy68(kt) { return GY0_68 - (Math.max(1, Math.min(kt, KTMAX68)) - 1) / (KTMAX68 - 1) * (GY0_68 - GY1_68); }
  function grafico68(K, g, v) {
    eixos68(K, g);
    var curvas = [!v.fina, v.fina].map(function (fina) {
      var kts = [];
      for (var k = 1; k <= NIVEIS68; k++) kts.push(conta68({ nivel: k, fina: fina }).kt);
      return { fina: fina, kts: kts };
    });
    curvas.forEach(function (c, i) { curva68(K, g, c, i === 1); });
    pontoAtual68(K, g, v, curvas[1].kts[v.nivel - 1]);
  }
  function eixos68(K, g) {
    var TINTA = K.cores.TINTA;
    K.texto(g, 464, 26, "quantas vezes o furo aumenta a tensão", { class: "sv-texto", "text-anchor": "middle" });
    K.el("line", { x1: 362, y1: 42, x2: 380, y2: 42, stroke: LARANJA, "stroke-width": 2.2 }, g);
    K.texto(g, 384, 46, "uniforme", { class: "sv-texto sv-numero" });
    K.el("line", { x1: 448, y1: 42, x2: 466, y2: 42, stroke: VERDE, "stroke-width": 2.2 }, g);
    K.texto(g, 470, 46, "fina perto do furo", { class: "sv-texto sv-numero" });
    K.el("rect", { x: GX0_68, y: d1(gy68(3)), width: GX1_68 - GX0_68, height: d1(gy68(2.85) - gy68(3)), fill: VERDE, opacity: 0.16 }, g);
    K.el("line", { x1: GX0_68, y1: d1(gy68(3)), x2: GX1_68, y2: d1(gy68(3)), stroke: VERDE, "stroke-width": 1.8, "stroke-dasharray": "6 4" }, g);
    K.texto(g, GX0_68 + 6, d1(gy68(3) - 6), "exata: 3 vezes (Kirsch, 1898)", { class: "sv-texto sv-numero rc-halo" });
    K.texto(g, GX0_68 + 6, d1(gy68(2.85) + 13), "erro < 5%", { class: "sv-texto sv-numero rc-halo" });
    K.el("line", { x1: GX0_68, y1: GY0_68, x2: GX1_68, y2: GY0_68, stroke: TINTA, "stroke-width": 1.4 }, g);
    K.el("line", { x1: GX0_68, y1: GY0_68, x2: GX0_68, y2: GY1_68 - 6, stroke: TINTA, "stroke-width": 1.4 }, g);
    [1, 2, 3].forEach(function (kt) {
      K.texto(g, GX0_68 - 6, d1(gy68(kt) + 4), String(kt), { class: "sv-texto sv-numero", "text-anchor": "end" });
    });
    for (var k = 1; k <= NIVEIS68; k++) {
      K.el("line", { x1: gx68(k), y1: GY0_68, x2: gx68(k), y2: GY0_68 + 4, stroke: TINTA, "stroke-width": 1.2 }, g);
      K.texto(g, gx68(k), GY0_68 + 16, n(triangulos68(k)), { class: "sv-texto sv-numero", "text-anchor": "middle" });
    }
    K.texto(g, 464, GY0_68 + 34, "triângulos na malha", { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }
  function curva68(K, g, c, forte) {
    var cor = c.fina ? VERDE : LARANJA, pts = c.kts.map(function (kt, i) { return gx68(i + 1) + " " + d1(gy68(kt)); });
    var grupo = K.el("g", { opacity: forte ? 1 : 0.4 }, g);
    K.el("path", { d: "M" + pts.join("L"), fill: "none", stroke: cor, "stroke-width": forte ? 2.2 : 1.6, "stroke-linejoin": "round" }, grupo);
    c.kts.forEach(function (kt, i) { K.el("circle", { cx: gx68(i + 1), cy: d1(gy68(kt)), r: 3.2, fill: cor }, grupo); });
  }
  // O ponto da malha escolhida, maior, com o valor (embaixo dele, quando já
  // está perto da linha da conta exata)
  function pontoAtual68(K, g, v, kt) {
    var x = gx68(v.nivel), y = d1(gy68(kt)), cor = v.fina ? VERDE : LARANJA;
    K.el("circle", { cx: x, cy: y, r: 6.5, fill: cor, stroke: K.cores.TINTA, "stroke-width": 1.4 }, g);
    K.texto(g, v.nivel === NIVEIS68 ? x + 4 : x, kt > 2.55 ? y + 21 : y - 11, n(kt, 2), { class: "sv-valor rc-halo", "text-anchor": v.nivel === NIVEIS68 ? "end" : "middle" });
  }

  function mostrador68(v, r) {
    return [
      ["A malha", n(r.tri) + " triângulos, " + n(r.nos) + " nós e " + n(r.incognitas) + " incógnitas"],
      ["Tensão no alto do furo", "σ = " + n(r.pico, 1) + " MPa (" + n(r.kt, 2) + " vezes os 50 MPa de longe)"],
      ["A conta exata (Kirsch)", "σ = 150 MPa (3 vezes)"],
      ["Erro do computador", n(Math.abs(r.erro), 1) + "% " + (r.erro >= 0 ? "para menos" : "para mais")],
    ];
  }

  // A malha, as incógnitas, a tabelinha de cada triângulo, a tabela gigante,
  // a solução, a tensão no alto do furo e o erro
  function passos68(v, r) {
    var mh = r.malha, total = r.incognitas * r.incognitas;
    return [
      { t: "A malha: o quarto de chapa foi cortado em " + mh.nt + " fatias em volta do furo e " + mh.nr + " " + (mh.nr === 1 ? "anel" : "anéis") + " até a borda. Cada quadrinho virou 2 triângulos.",
        c: mh.nt + " × " + mh.nr + " × 2 = <b>" + n(r.tri) + " triângulos</b>, com " + n(r.nos) + " nós (os cantos)" },
      { t: "As incógnitas: cada nó pode andar em x e em y. Nas linhas de simetria, um dos dois movimentos fica preso.",
        c: "2 × " + n(r.nos) + " = " + n(r.incognitas) + " incógnitas (" + n(r.presas) + " presas pela simetria)" },
      { t: "Cada triângulo ganha a sua tabelinha de rigidez, de 6 × 6 números: quanto ele empurra os 3 cantos quando eles andam.",
        c: "k = t·A·B<sup>T</sup>·D·B → " + n(r.tri) + " tabelinhas" },
      { t: "A montagem: as tabelinhas se somam numa tabela gigante. Cada nó só conversa com os vizinhos: por isso, nas malhas grandes, quase tudo nela é zero.",
        c: n(r.incognitas) + " × " + n(r.incognitas) + " = " + n(total) + " números, e só " + n(r.naoZeros) + " não são zero (" + n(r.naoZeros / total * 100, 1) + "%)" },
      { t: "Resolver K·u = F: as " + n(r.livres) + " equações ao mesmo tempo, para achar quanto cada nó anda. O computador faz isso em milésimos de segundo.",
        c: "cerca de " + contas68(r.contas) + " contas de multiplicar e somar" },
      { t: "A tensão no triângulo do alto do furo, onde a chapa é mais esticada: ela sai de quanto os 3 cantos dele andaram (σ = D·B·u).",
        c: "σ = " + n(r.pico, 1) + " MPa → " + n(r.pico, 1) + " ÷ 50 = <b>" + n(r.kt, 2) + " vezes</b>" },
      { t: "Comparando com a conta exata de Kirsch: no alto do furo, σ = 3 × 50 = 150 MPa.",
        c: "erro = (150 − " + n(r.pico, 1) + ") ÷ 150 = <b>" + n(r.erro, 1) + "%</b>" },
    ];
  }
  function contas68(c) { return c < 10000 ? n(c) : n(Math.round(c / 1000)) + " mil"; }

  // O veredito (pelo erro contra a conta exata) e a missão: menos de 5% com
  // até 256 triângulos, o que só a malha mais fina perto do furo consegue
  function julgar68(K, tela, v, r) {
    var m = tela.m, e = n(Math.abs(r.erro), 1) + "%", kt = n(r.kt, 2);
    if (r.erro > 10) K.veredito(m, "perigo", "Malha grossa demais: o computador diz " + kt + " vezes, mas a resposta certa é 3. Ele erra " + e + " para menos, e quem confiasse nesse número subestimaria o perigo do furo.");
    else if (r.erro > 5) K.veredito(m, "alerta", "Quase: o computador já diz " + kt + " vezes, com erro de " + e + ". Refine mais um pouco.");
    else K.veredito(m, "ok", "Convergiu: " + kt + " vezes, só " + e + " longe da conta exata. Refinar mais muda pouco a resposta e custa muito mais conta.");

    if (r.erro <= 5 && r.tri <= 256) {
      K.cumprir(m, "Achou! Com a malha mais fina perto do furo, " + n(r.tri) + " triângulos bastaram para errar só " + e + ". A malha uniforme só chega lá com 1.024, quatro vezes mais: o engenheiro gasta os pedaços onde a tensão muda depressa.");
    }
  }

  // ---------- 6.9 — O Prédio Que Não Tomba ----------
  // Um prédio de planta quadrada (20 × 20 m), com andares de 3 m, travado
  // contra o vento só por um núcleo de concreto no meio (a caixa da escada e
  // dos elevadores): um tubo quadrado de concreto C30 com paredes de 25 cm.
  // Os pilares seguram só o peso. O núcleo é uma viga em balanço presa no
  // chão, com a rigidez do concreto fissurado da NBR 6118 (0,8·Eci·Ic, com
  // Eci = 5.600·√30 MPa). O vento é o da runa 2.7 (NBR 6123), no terreno IV,
  // com Ca = 1,3; o peso é o do andar inteiro. Tudo entra vezes 1,4.
  // γz = 1 ÷ (1 − ΔM ÷ M1): a NBR 6118 chama de nós fixos se γz ≤ 1,1 e aceita
  // majorar os esforços do vento por 0,95·γz até γz = 1,3.
  var LADO69 = 20, ANDAR69 = 3, PAREDE69 = 0.25, CA69 = 1.3, GAMA69 = 1.4;
  var ECI69 = 5600 * Math.sqrt(30) * 1000;   // kN/m² (30.672 MPa)
  var TERRENO69 = { b: [0.86, 0.85, 0.84], p: [0.12, 0.125, 0.135] }, FR69 = [1.00, 0.98, 0.95];   // categoria IV, classes A, B e C (runa 2.7)
  var PESO69 = { leve: 9, comum: 12, pesado: 14 };   // kN/m² de andar (o pré-dimensionamento usa de 9 a 14)
  var GREENHILL69 = 7.837;   // um mastro com peso espalhado flamba quando o peso total passa de 7,837·EI ÷ H²

  // Roteiro: montar69 → a cada mudança: lê os andares, o núcleo, o peso e o
  // vento → conta69 → desenhar69 (predio69, planta69, bolas69 e regua69) →
  // mostrador69 e passos69 → julgar69 (o veredito e a missão).
  function calc69(painel, K) {
    var tela = montar69(painel, K);
    K.aoMudar(tela.m, function () {
      var v = { n: Number(tela.andares.value), b: Number(tela.nucleo.value), peso: tela.peso.valor(), V0: Number(tela.v0.value) };
      var r = conta69(v);
      desenhar69(K, tela, v, r);
      K.mostrar(tela.m, mostrador69(v, r));
      tela.conta.mostrar(passos69(v, r));
      julgar69(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar69(painel, K) {
    var m = K.moldura(painel, {
      id: "6.9", larg: 600, alt: 280,
      prancha: ["XLIV", "Do prédio que balança, do peso que sai do prumo e da bola de neve que a norma mede"],
      intro: "Um prédio de 20 × 20 m é travado contra o vento por um núcleo de concreto, a caixa da escada e dos elevadores. O vento entorta o prédio; aí o peso dos andares sai do prumo e empurra mais. " +
        "Escolha os andares, o tamanho do núcleo, o peso de cada andar e o vento, e veja a bola de neve e o γz da NBR 6118.",
      missao: "um prédio de 30 andares precisa ser de nós fixos (γz até 1,10), mas a planta só tem lugar para um núcleo de até 7,5 m. Ache um jeito.",
      nota: "Só o núcleo trava o prédio (os pilares seguram só o peso): ele é um tubo quadrado de concreto C30, com paredes de 25 cm e sem portas, contado como uma viga em balanço presa no chão, com a rigidez do concreto fissurado da NBR 6118 (0,8 × Eci). " +
        "O vento é o da runa 2.7, no terreno IV, e o peso é o do andar inteiro; tudo entra vezes 1,4, numa conta simplificada. Num prédio de verdade, os pórticos de vigas e pilares também ajudam, e o computador da runa 6.8 faz a conta do conjunto.",
    });
    var tela = { m: m };
    tela.andares = K.slider(m, { id: "rc69-andares", rotulo: "Andares", nome: "Número de andares do prédio",
      min: 4, max: 40, passo: 1, valor: 20, texto: function (v) { return n(v) + " andares (H = " + n(ANDAR69 * v) + " m)"; } });
    tela.nucleo = K.slider(m, { id: "rc69-nucleo", rotulo: "Lado do núcleo (b)", nome: "Lado do núcleo de concreto, em metros",
      min: 3, max: 10, passo: 0.5, valor: 6, texto: function (v) { return n(v, 1) + " × " + n(v, 1) + " m"; } });
    tela.peso = K.escolha(m, { id: "rc69-peso", nome: "Peso de cada andar", valor: "comum",
      opcoes: [["leve", "Leve (9 kN/m²)"], ["comum", "Comum (12 kN/m²)"], ["pesado", "Pesado (14 kN/m²)"]] });
    tela.v0 = K.slider(m, { id: "rc69-v0", rotulo: "Vento da região (V0)", nome: "Velocidade básica do vento na região, em metros por segundo",
      min: 30, max: 50, passo: 1, valor: 35, texto: function (v) { return n(v) + " m/s (" + n(v * 3.6) + " km/h)"; } });
    tela.conta = K.passos(m);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["6.9"] && PV.calculos["6.9"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo-2.js)
    return tela;
  }

  // A conta: o peso de cálculo de cada andar, a força do vento em cada andar
  // (a de 2.7, numa faixa de 3 m da fachada; o último andar leva meia faixa),
  // a rigidez do núcleo, quanto cada andar anda (1ª ordem), o momento do
  // vento (M1), o do peso deslocado (ΔM) e o γz. Antes de tudo, a flambagem:
  // se o peso total passa do limite de Greenhill, não há γz que salve.
  function conta69(v) {
    var r = { H: ANDAR69 * v.n, z: [], F: [], q: [] }, maior = Math.max(ANDAR69 * v.n, LADO69);
    r.c = maior <= 20 ? 0 : maior <= 50 ? 1 : 2;                          // a classe da runa 2.7
    r.I = (Math.pow(v.b, 4) - Math.pow(v.b - 2 * PAREDE69, 4)) / 12;     // m⁴
    r.EI = 0.8 * ECI69 * r.I;                                            // kN·m²
    r.P = GAMA69 * PESO69[v.peso] * LADO69 * LADO69;                     // kN por andar
    for (var i = 1; i <= v.n; i++) {
      var z = ANDAR69 * i, s2 = TERRENO69.b[r.c] * FR69[r.c] * Math.pow(z / 10, TERRENO69.p[r.c]);
      var q = 0.613 * Math.pow(v.V0 * s2, 2) / 1000;                     // kN/m²
      r.z.push(z); r.q.push(GAMA69 * q);
      r.F.push(GAMA69 * CA69 * LADO69 * (i === v.n ? ANDAR69 / 2 : ANDAR69) * q);
    }
    r.u = r.z.map(function (zi) { return soma(r.F.map(function (Fj, j) { return Fj * balanco69(zi, r.z[j]); })) / r.EI; });
    r.M1 = soma(r.F.map(function (Fj, j) { return Fj * r.z[j]; }));
    r.somaU = soma(r.u);
    r.dM = r.P * r.somaU;
    r.razao = r.dM / r.M1;
    r.N = r.P * v.n;
    r.Ncr = GREENHILL69 * r.EI / (r.H * r.H);
    r.flamba = r.N >= r.Ncr;
    r.gz = r.flamba ? Infinity : 1 / (1 - r.razao);
    r.gz2 = Math.round(r.gz * 100) / 100;   // o γz é lido com 2 casas: a régua da norma usa o mesmo número que aparece na tela
    r.Ftot = soma(r.F);
    r.topo = r.u[v.n - 1];
    return r;
  }
  // Quanto um balanço anda na altura z com uma força de 1 kN na altura a (÷ EI)
  function balanco69(z, a) { return z <= a ? z * z * (3 * a - z) / 6 : a * a * (3 * z - a) / 6; }

  function desenhar69(K, tela, v, r) {
    tela.g.innerHTML = "";
    K.el("rect", { x: 14, y: Y69, width: 286, height: 28, class: "sv-chao" }, tela.g);
    K.el("line", { x1: 14, y1: Y69, x2: 300, y2: Y69, class: "sv-linha-chao" }, tela.g);
    vento69(K, tela.g, v, r);
    predio69(K, tela.g, v, r);
    planta69(K, tela.g, v);
    bolas69(K, tela.g, r);
    regua69(K, tela.g, r);
  }

  // O prédio de lado, em escala (1 m = 1,6 px), com o balanço exagerado (1 cm
  // vira 1 px; se passar de 70 px, tudo encolhe junto). O contorno tracejado é
  // o prédio no prumo; a linha laranja, quanto o vento sozinho o entorta.
  var Y69 = 252, ESC69 = 1.6, XC69 = 150, MEIA69 = 16, EXAG69 = 100, BAL_MAX69 = 70;
  function y69(z) { return Y69 - z * ESC69; }
  function balancos69(r) {
    var esc = EXAG69, tot = r.flamba ? 1 : r.gz;
    if (r.topo * tot * esc > BAL_MAX69 || r.flamba) esc = BAL_MAX69 / (r.topo * tot);
    return {
      total: [0].concat(r.u.map(function (u) { return u * tot * esc; })),
      vento: [0].concat(r.u.map(function (u) { return u * esc; })),
    };
  }
  function predio69(K, g, v, r) {
    var TINTA = K.cores.TINTA, b = balancos69(r), zs = [0].concat(r.z), d = b.total;
    var lado = function (dx) { return zs.map(function (z, i) { return d1(XC69 + dx + d[i]) + " " + d1(y69(z)); }); };
    var esq = lado(-MEIA69), dir = lado(MEIA69).reverse();
    K.el("path", { d: "M" + esq.concat(dir).join("L") + "Z", class: "sv-torre" }, g);
    for (var i = 1; i < v.n; i++) {
      K.el("line", { x1: d1(XC69 - MEIA69 + d[i]), y1: d1(y69(zs[i])), x2: d1(XC69 + MEIA69 + d[i]), y2: d1(y69(zs[i])), class: "sv-torre-andares", style: "stroke-width:" + { leve: 0.7, comum: 1.5, pesado: 2.8 }[v.peso] }, g);
    }
    var nb = v.b * ESC69 / 2, nucleo = lado(-nb).concat(lado(nb).reverse());
    K.el("path", { d: "M" + nucleo.join("L") + "Z", fill: CONCRETO, stroke: TINTA, "stroke-width": 1, opacity: 0.85 }, g);
    K.el("path", { d: "M" + (XC69 - MEIA69) + " " + Y69 + "V" + d1(y69(r.H)) + "H" + (XC69 + MEIA69) + "V" + Y69, class: "sv-tracejado" }, g);
    if (!r.flamba && r.gz > 1.005) {
      K.el("path", { d: "M" + zs.map(function (z, i) { return d1(XC69 + b.vento[i]) + " " + d1(y69(z)); }).join("L"), fill: "none", stroke: LARANJA, "stroke-width": 1.6, "stroke-dasharray": "5 3" }, g);
    }
    pesoNoTopo69(K, g, r, d[v.n]);
  }
  // O peso de cima, fora do prumo, e quanto o topo andou
  function pesoNoTopo69(K, g, r, dTopo) {
    var x = d1(XC69 + dTopo), yt = d1(y69(r.H));
    var cp = ((r.P / GAMA69 / LADO69 / LADO69) - 9) / 5; K.seta(g, x, yt - 22 - cp * 26, x, yt - 4, K.cores.TINTA, 2 + cp * 5);
    K.texto(g, x - 6, yt - 16, "peso", { class: "sv-texto sv-numero", "text-anchor": "end" });
    var rotulo = r.flamba ? "o prédio flamba" : "topo: " + cm69(r.topo * r.gz * 100) + " cm";
    K.texto(g, d1(XC69 + MEIA69 + dTopo + 8), yt + 6, rotulo, { class: "sv-texto sv-numero rc-halo" });
  }
  // As setas do vento de cálculo em uns 6 andares, de cima para baixo, com pelo
  // menos 9 px entre elas (no prédio baixo, elas embolavam): o comprimento é a
  // pressão (20 px por kN/m²)
  function vento69(K, g, v, r) {
    var x1 = XC69 - MEIA69 - 3, ultimoY = -Infinity;
    for (var j = 6; j >= 1; j--) {
      var i = Math.max(1, Math.round(v.n * j / 6)) - 1, y = y69(r.z[i]);
      if (y - ultimoY < 9) continue;
      ultimoY = y;
      K.seta(g, d1(x1 - r.q[i] * 20), d1(y), x1, d1(y), LARANJA, 1.5);
    }
  }
  // A planta do andar (1 m = 2,5 px), com o núcleo no meio. Fica embaixo, à
  // esquerda: ali as setas do vento são curtas, e o lado direito do prédio
  // fica livre para o balanço e o rótulo do topo.
  var PLX69 = 22, PLY69 = 190, PL69 = 2.5;
  function planta69(K, g, v) {
    var lado = LADO69 * PL69, cx = PLX69 + lado / 2, cy = PLY69 + lado / 2, nb = v.b * PL69, oco = Math.max(0, nb - 2 * Math.max(2, PAREDE69 * PL69));
    K.texto(g, cx, PLY69 - 7, "planta", { class: "sv-rotulo", "text-anchor": "middle" });
    K.el("rect", { x: PLX69, y: PLY69, width: lado, height: lado, class: "sv-torre" }, g);
    K.el("rect", { x: d1(cx - nb / 2), y: d1(cy - nb / 2), width: d1(nb), height: d1(nb), fill: CONCRETO, stroke: K.cores.TINTA, "stroke-width": 1 }, g);
    K.el("rect", { x: d1(cx - oco / 2), y: d1(cy - oco / 2), width: d1(oco), height: d1(oco), class: "sv-torre" }, g);
  }

  // A bola de neve: o vento entorta o prédio (a 1ª bola) e cada volta do
  // peso deslocado empurra mais um pouco, ΔM ÷ M1 vezes a volta anterior.
  // A área de cada bola é o tamanho do empurrão. Se o prédio flamba, elas crescem.
  var BX69 = [362, 416, 470, 524], BY69 = 82, BR69 = 20;
  function bolas69(K, g, r) {
    var razao = r.flamba ? 1.15 : r.razao, u1 = r.topo * 100, nomes = ["o vento", "volta 1", "volta 2", "volta 3"];
    K.texto(g, 464, 26, "a bola de neve do peso deslocado", { class: "sv-texto", "text-anchor": "middle" });
    for (var k = 0; k < 4; k++) {
      var c = Math.pow(razao, k), raio = Math.max(1.8, Math.min(BR69 * 1.3, BR69 * Math.sqrt(c)));
      K.el("circle", { cx: BX69[k], cy: BY69, r: d1(raio), fill: "#ffffff", stroke: K.cores.TINTA, "stroke-width": 1.3 }, g);
      if (k > 0) K.texto(g, BX69[k] - 27, BY69 + 5, "+", { class: "sv-valor", "text-anchor": "middle" });
      K.texto(g, BX69[k], BY69 + 38, nomes[k], { class: "sv-texto sv-numero", "text-anchor": "middle" });
      if (!r.flamba) K.texto(g, BX69[k], BY69 + 52, (k ? "+" : "") + cm69(u1 * c) + " cm", { class: "sv-texto sv-numero sv-justo", "text-anchor": "middle" });
    }
    K.texto(g, 554, BY69 + 5, "+ …", { class: "sv-valor" });
    // O fim: quanto o topo anda no total ou, se o prédio flamba, o aviso em duas linhas (numa só, não cabe)
    var fim = r.flamba ? ["Cada volta empurra mais que a anterior:", "a bola de neve não para."] :
      ["No topo: " + cm69(u1) + " cm × γz = " + cm69(u1 * r.gz) + " cm"];
    fim.forEach(function (t, i) {
      K.texto(g, 464, BY69 + 74 - 14 * (fim.length - 1 - i), t, { class: "sv-texto sv-numero", "text-anchor": "middle" });
    });
  }
  // Centímetros com as casas que fazem sentido; abaixo de 0,01 cm, três casas,
  // para o prédio baixo não parecer parado de vez (0,005 cm, e não 0,00)
  function cm69(x) { return x >= 10 ? n(x) : x >= 1 ? n(x, 1) : x >= 0.01 ? n(x, 2) : n(x, 3); }
  // Um número com pelo menos 2 algarismos que importam e, no mínimo, "minimo"
  // casas: 3.046 · 0,453 · 0,00013 (em vez de 0,000)
  function pequeno69(x, minimo) { return n(x, Math.max(minimo, x > 0 ? 1 - Math.floor(Math.log10(x)) : 0)); }

  // A régua do γz: nós fixos até 1,1, nós móveis até 1,3 e, depois, flexível demais
  var RX0_69 = 352, RX1_69 = 576, RY69 = 192, GZMAX69 = 1.5;
  function rx69(gz) { return RX0_69 + (Math.min(gz, GZMAX69) - 1) / (GZMAX69 - 1) * (RX1_69 - RX0_69); }
  function regua69(K, g, r) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO;
    [[1, 1.1, VERDE, "nós fixos"], [1.1, 1.3, LARANJA, "nós móveis"], [1.3, GZMAX69, VERMELHO, "flexível demais"]].forEach(function (z) {
      K.el("rect", { x: d1(rx69(z[0])), y: RY69, width: d1(rx69(z[1]) - rx69(z[0])), height: 12, fill: z[2], opacity: 0.35 }, g);
      K.texto(g, d1((rx69(z[0]) + rx69(z[1])) / 2), RY69 - 7, z[3], { class: "sv-texto sv-numero", "text-anchor": "middle" });
    });
    K.el("rect", { x: RX0_69, y: RY69, width: RX1_69 - RX0_69, height: 12, fill: "none", stroke: TINTA, "stroke-width": 1.2 }, g);
    [[1, "1,0", "start"], [1.1, "1,1", "middle"], [1.3, "1,3", "middle"], [GZMAX69, "1,5", "end"]].forEach(function (t) {
      K.texto(g, d1(rx69(t[0])), RY69 + 26, t[1], { class: "sv-texto sv-numero", "text-anchor": t[2] });
    });
    if (r.flamba) {
      K.texto(g, 464, RY69 + 46, "γz: não existe (o prédio flamba)", { class: "sv-valor", "text-anchor": "middle" });
      return;
    }
    var x = d1(rx69(r.gz));
    K.el("line", { x1: x, y1: RY69 - 4, x2: x, y2: RY69 + 16, stroke: TINTA, "stroke-width": 3 }, g);
    K.texto(g, Math.max(400, Math.min(528, x)), RY69 + 46, "γz = " + n(r.gz2, 2) + (r.gz > GZMAX69 ? " →" : ""), { class: "sv-valor", "text-anchor": "middle" });
  }

  function mostrador69(v, r) {
    return [
      ["O peso do prédio", "N = " + n(r.N) + " kN de cálculo (o prédio pesa umas " + n(r.N / GAMA69 / 9.81) + " toneladas)"],
      ["O vento no prédio", "F = " + n(r.Ftot) + " kN · M1 = " + n(r.M1) + " kN·m"],
      ["O topo anda", r.flamba ? "sem parar (o núcleo flamba com o peso)" : cm69(r.topo * 100) + " cm com o vento e " + cm69(r.topo * r.gz * 100) + " cm com o peso deslocado"],
      ["γz", r.flamba ? "não existe: o prédio flamba" : n(r.gz2, 2) + " (" + (r.gz2 <= 1.1 ? "nós fixos" : r.gz2 <= 1.3 ? "nós móveis" : "flexível demais") + ")"],
    ];
  }

  // O peso, o vento e o M1, a rigidez do núcleo e então: ou a flambagem, ou
  // o deslocamento, o peso deslocado (ΔM), o γz e a regra da norma
  function passos69(v, r) {
    var pk = PESO69[v.peso], b = v.b, lista = [
      { t: "O peso de cálculo de cada andar: " + pk + " kN/m² (andar " + v.peso + ") em 20 × 20 m, vezes 1,4.",
        c: "P = 1,4 × " + pk + " × 400 = <b>" + n(r.P) + " kN</b> por andar · no prédio todo: N = " + n(v.n) + " × " + n(r.P) + " = " + n(r.N) + " kN" },
      { t: "O vento de cálculo em cada andar: a pressão da runa 2.7 (terreno IV, classe " + ["A", "B", "C"][r.c] + ") numa faixa de 20 × 3 m da fachada, com Ca = 1,3, vezes 1,4. O momento de 1ª ordem soma cada força vezes a sua altura.",
        c: "F total = " + n(r.Ftot) + " kN → M1 = Σ F × z = <b>" + n(r.M1) + " kN·m</b>" },
      { t: "A rigidez do núcleo: um tubo quadrado de " + n(b, 1) + " m com paredes de 25 cm. A NBR 6118 manda contar o concreto fissurado: 0,8 × Eci, com Eci = 5.600 × √30 = 30.672 MPa.",
        c: "I = (" + n(b, 1) + "⁴ − " + n(b - 2 * PAREDE69, 1) + "⁴) ÷ 12 = " + n(r.I, 2) + " m⁴ → EI = 0,8 × 30.672.000 × " + n(r.I, 2) + " = " + cientifico(r.EI) + " kN·m²" },
    ];
    if (r.flamba) {
      return lista.concat([
        { t: "Antes do vento, a flambagem: um mastro com o peso espalhado na altura enverga sozinho quando o peso total passa de 7,84 × EI ÷ H² (a conta de Greenhill, de 1881).",
          c: "Ncr = 7,84 × " + cientifico(r.EI) + " ÷ " + n(r.H) + "² = " + n(r.Ncr) + " kN, menor que N = " + n(r.N) + " kN ✘" },
      ]);
    }
    return lista.concat([
      { t: "Quanto o prédio anda com o vento (1ª ordem): o núcleo enverga como uma viga em balanço, presa no chão.",
        c: "no topo: u = <b>" + cm69(r.topo * 100) + " cm</b>" },
      { t: "O peso deslocado: cada andar, fora do prumo, empurra o prédio com um momento a mais, o seu peso vezes quanto ele andou.",
        c: "ΔM = Σ P × u = " + n(r.P) + " × " + pequeno69(r.somaU, 3) + " m = <b>" + pequeno69(r.dM, 0) + " kN·m</b>" },
      { t: "O γz soma a bola de neve inteira: cada volta é ΔM ÷ M1 da anterior, e 1 + r + r² + … = 1 ÷ (1 − r).",
        c: "r = " + pequeno69(r.dM, 0) + " ÷ " + n(r.M1) + " = " + pequeno69(r.razao, 3) + " → γz = 1 ÷ (1 − " + pequeno69(r.razao, 3) + ") = <b>" + n(r.gz2, 2) + "</b>" },
      { t: "A regra da NBR 6118:",
        c: r.gz2 <= 1.1 ? "γz ≤ 1,1: nós fixos ✔ (a 2ª ordem fica abaixo de 10% e pode ser desprezada)" :
          r.gz2 <= 1.3 ? "1,1 < γz ≤ 1,3: nós móveis (os esforços do vento entram × 0,95 × γz = " + n(0.95 * r.gz2, 2) + ")" :
          "γz > 1,3: a conta aproximada não vale, e o prédio está flexível demais ✘" },
    ]);
  }

  // O veredito (flamba, flexível demais, nós móveis ou nós fixos) e a
  // missão: 30 andares de nós fixos com núcleo de até 7,5 m
  function julgar69(K, tela, v, r) {
    var m = tela.m, gz = n(r.gz2, 2), pct = Math.round((r.gz2 - 1) * 100);
    if (r.flamba) K.veredito(m, "perigo", "O prédio não fica de pé nem sem vento: o peso dele passa do que o núcleo aguenta sem envergar. É a flambagem da runa 1.8, no prédio inteiro. Aumente o núcleo ou tire andares.");
    // Com γz acima de 2, cada volta passa da metade da anterior (r > 0,5) e, em todos os
    // estados da calculadora, o peso já passa de 59% do que faz o núcleo flambar
    else if (r.gz2 > 2) K.veredito(m, "perigo", "Flexível demais: γz = " + gz + ". Cada volta da bola de neve passa da metade da anterior, e o peso do prédio já passa da metade do que faz o núcleo flambar. A conta aproximada nem vale mais (a NBR 6118 só aceita até 1,3). Aumente o núcleo, tire andares ou alivie o peso.");
    else if (r.gz2 > 1.3) K.veredito(m, "perigo", "Flexível demais: γz = " + gz + ". A bola de neve aumenta os esforços em " + n(pct) + "%, e a NBR 6118 não aceita a conta aproximada acima de 1,3. Aumente o núcleo, tire andares ou alivie o peso.");
    else if (r.gz2 > 1.1) K.veredito(m, "alerta", "Nós móveis: γz = " + gz + ". O peso deslocado aumenta os esforços em " + n(pct) + "%, mais que os 10% que a norma deixa desprezar. Pela NBR 6118, os esforços do vento entram multiplicados por 0,95 × γz = " + n(0.95 * r.gz2, 2) + ".");
    else K.veredito(m, "ok", "Nós fixos: γz = " + gz + ". O peso deslocado aumenta os esforços em " + (pct < 1 ? "menos de 1%" : "só " + n(pct) + "%") + ", e a NBR 6118 deixa desprezar (até 10%).");

    if (v.n >= 30 && v.b <= 7.5 && !r.flamba && r.gz2 <= 1.1) {
      K.cumprir(m, "Achou! Com andares leves (divisórias de gesso no lugar de paredes de tijolo, por exemplo), o peso caiu 25% e o γz ficou em " + gz + ". Quando o núcleo não pode crescer, aliviar o peso também segura a bola de neve.");
    }
  }

  // ---------- Os textos, as fichas e as perguntas do Grimório ----------
  runasCalculo.registrar({
    etapa: 6,
    runas: [
      {
        id: "6.8", reino: "bloco6", titulo: "💻 6.8 — O Computador Calcula",
        faculdade: "Análise Estrutural II (UFSC) e Análise Matricial de Estruturas (UFRJ), com o método dos deslocamentos escrito em matrizes, do jeito que o computador faz; e Método dos Elementos Finitos (UFRJ), Introdução ao Método dos Elementos Finitos (EESC-USP), Métodos de Elementos Finitos (UFSC, optativa) e O Método dos Elementos Finitos (Poli-USP, eletiva), com chapas, malhas e convergência. A Poli também apresenta o método em Mecânica das Estruturas I, e muitos cursos usam o Ftool, programa de pórticos criado na PUC-Rio para o ensino.",
        leiaAntes: ["0.9", "3.7", "5.8"],
        calculadora: calc68,
        card: {
          subtitle: "Elementos finitos: a peça em pedaços e a resposta que converge",
          desc: "Na runa 0.9, você viu o computador pintar a tensão com cores. Mas de onde vêm esses números? Ele corta a peça em milhares de pedacinhos simples, escreve as equações de cada canto e resolve todas ao mesmo tempo. " +
            "Aqui você monta a malha de uma chapa com furo e descobre quando dá para confiar na resposta.",
          principal: "O Método dos Elementos Finitos troca uma peça complicada por muitos pedaços simples, os elementos, ligados pelos cantos, os nós. Cada pedaço sabe só uma coisa: quanto empurra os vizinhos quando os seus cantos andam, a rigidez dele. " +
            "O computador junta tudo numa tabela gigante e resolve milhares de equações de uma vez. O nome vem daí: no cálculo da escola, os pedaços seriam infinitamente pequenos; no computador, eles têm tamanho de verdade, são finitos. " +
            "Mas, com pedaços grandes, será que o computador acerta?",
          secreta1: "Nasceu nas Asas: no verão de 1952, o engenheiro civil Ray Clough, professor da Universidade da Califórnia em Berkeley, foi trabalhar na Boeing, onde a equipe de Jon Turner tentava calcular uma asa de avião em forma de triângulo, a asa delta. " +
            "A saída foi cortar a asa em pedaços e montar as equações de todos juntos: o artigo de 1956, de Turner, Clough e colegas, virou um marco. Em 1960, Clough deu o nome que ficou, Método dos Elementos Finitos. " +
            "Hoje, o mesmo método calcula prédios, pontes, barragens, carros e até ossos.",
          secreta2: "A Malha que Afundou uma Plataforma: em 23 de agosto de 1991, no Gandsfjord, um fiorde da Noruega, a base de concreto da plataforma de petróleo e gás Sleipner A afundou durante um teste em que era enchida de água aos poucos. " +
            "Uma parede rachou, a água entrou e a estrutura gigante foi parar no fundo, provocando um tremor de magnitude 3. A investigação achou o culpado: um modelo de elementos finitos mal aproximado, que calculou tensões 47% menores que as reais, e algumas paredes ficaram finas demais. " +
            "Refeita com cuidado, a conta previu a ruptura a 62 m de profundidade; a de verdade veio a 65 m.",
          dica: "💡 Para saber se pode confiar no computador, o engenheiro faz o teste da malha: refina e roda de novo. Se a resposta quase não muda, ela convergiu. " +
            "E ele não gasta pedaços à toa: põe a malha fina onde a tensão muda depressa, em volta de furos, cantos e apoios, e deixa os pedaços grandes onde nada acontece.",
          desafio: "Na calculadora, comece com 4 triângulos e vá refinando: quanto a resposta muda de um passo para o outro? Depois, cumpra a missão. " +
            "Em casa, desenhe um círculo e tente imitá-lo com 4, 8 e 16 retas: com quantas ele já parece redondo? É o que o computador faz com a borda do furo, e por que a malha grossa erra justamente ali.",
          fechamento: "O computador conta depressa, mas não pensa: a malha boa e a dúvida certa são trabalho do engenheiro.",
        },
        grimorio: [
          ["6.8", "O que é o Método dos Elementos Finitos?", "metodo dos elementos finitos|como o computador calcula uma estrutura|como funciona o programa de calculo|o que e mef|quem inventou os elementos finitos|quem criou os elementos finitos|quem foi ray clough",
            "metodo mef malha nos rigidez equacoes",
            "É o jeito como os programas calculam estruturas: a peça é cortada em muitos pedaços simples, os elementos, ligados pelos cantos, os nós. Cada pedaço tem a sua tabela de rigidez; o computador junta todas numa tabela gigante e resolve milhares de equações de uma vez, achando quanto cada nó anda e, daí, as tensões. O nome foi dado por Ray Clough, em 1960."],
          ["6.8", "Por que refinar a malha do computador?", "malha de elementos finitos|malha grossa|malha fina|refinar a malha|convergencia da malha|teste de convergencia|o que e uma malha|malha do computador",
            "malha refinar convergencia triangulos",
            "Porque, com pedaços grandes, o computador erra, e erra principalmente onde a tensão muda depressa, em volta de furos e cantos: ali, a malha grossa dá tensões menores que as reais. O engenheiro refina a malha e roda de novo até a resposta quase não mudar (o teste de convergência), e põe os pedaços pequenos só onde precisa."],
          ["6.8", "Por que um furo aumenta a tensão numa chapa?", "concentracao de tensao|tensao em volta do furo|furo na chapa|furo na viga|solucao de kirsch",
            "furo furos concentracao kirsch",
            "Porque as linhas de força precisam desviar do furo e se apertam nas bordas dele. Numa chapa larga puxada, um furo redondo triplica a tensão bem na borda, seja ele grande ou pequeno: a conta é de Ernst Gustav Kirsch, de 1898. Cantos vivos são ainda piores; por isso, furos e aberturas ganham cantos arredondados e reforço."],
          ["6.8", "O computador pode errar o cálculo de uma estrutura?", "computador erra|confiar no computador|erro no programa|plataforma sleipner",
            "sleipner errar erro confiar",
            "O computador faz as contas certas, mas do modelo que recebeu: se a malha for grossa ou o modelo estiver errado, a resposta sai errada com toda a precisão. Em 1991, a base da plataforma Sleipner A afundou na Noruega porque um modelo de elementos finitos calculou tensões 47% menores que as reais. Por isso, o engenheiro confere o computador com contas à mão e testes de malha."],
        ],
      },
      {
        id: "6.9", reino: "bloco6", titulo: "🏢 6.9 — O Prédio Que Não Tomba",
        faculdade: "Estruturas de Concreto Armado II (UFRJ), em que o vento, a estabilidade global e as estruturas deslocáveis e indeslocáveis entram no projeto de um edifício; Projeto de Estruturas em Concreto Armado (UFSC, optativa), com a análise e a estabilidade global dos edifícios; e Resistência dos Materiais e Estática das Construções II (Poli-USP), com a teoria de 2ª ordem e a estabilidade do equilíbrio. No escritório, o γz sai dos programas de projeto, e quem decide como travar o prédio é o engenheiro.",
        leiaAntes: ["2.7", "1.8", "6.7"],
        calculadora: calc69,
        card: {
          subtitle: "Estabilidade global: o peso que empurra quando o prédio balança",
          desc: "Na runa 2.7, o vento empurrou o prédio; na 1.8, um pilar fino envergou com a carga. Agora as duas coisas se juntam: quando o vento entorta o prédio, o peso dos andares sai do prumo e empurra para o mesmo lado. " +
            "A NBR 6118 mede essa bola de neve com um número, o γz. Aqui você faz a conta de um prédio inteiro.",
          principal: "Quando o vento entorta um prédio, o peso de cada andar fica um pouquinho fora do prumo e empurra o prédio para o mesmo lado: ele anda mais, o peso sai mais do prumo, e assim por diante. " +
            "É o efeito de 2ª ordem, uma bola de neve que, num prédio bem travado, derrete depressa: cada volta é bem menor que a anterior. O coeficiente γz soma todas as voltas de uma vez. Até 1,1, a bola de neve aumenta os esforços em menos de 10%, e a norma deixa desprezar. " +
            "Se o vento dobrar, o γz muda?",
          secreta1: "Uma Invenção Brasileira: o γz foi criado pelos engenheiros brasileiros Mário Franco e Augusto Carlos de Vasconcelos, que o apresentaram em 1991, num congresso internacional no Rio de Janeiro. " +
            "A ideia é supor que cada volta da bola de neve é sempre a mesma fração da anterior, como numa progressão geométrica, e somar todas as voltas com uma conta só. " +
            "Ficou tão prática que entrou na NBR 6118, a norma de concreto, e virou rotina no projeto de prédios no Brasil.",
          secreta2: "O Arranha-céu que Podia Virar: a Torre John Hancock, em Boston, terminada em 1976, ficou famosa pelas janelas que se soltavam e caíam na calçada. Mas houve um susto maior: uma análise mostrou que o prédio inteiro podia tombar com um certo tipo de vento, e que ele era mais instável pelos lados estreitos. " +
            "Para isso não acontecer, foram acrescentadas umas 1.500 toneladas de barras diagonais de aço, ao custo de 5 milhões de dólares. E, no 58º andar, dois pesos de cerca de 300 toneladas amortecem o balanço.",
          dica: "💡 O γz não depende da força do vento! Se o vento dobrar, o prédio anda o dobro, e o peso deslocado também empurra o dobro: a razão entre os dois fica igual. " +
            "Quem manda no γz é o peso dos andares, a altura (que conta ao cubo) e a rigidez do que trava o prédio, como o núcleo da escada e dos elevadores.",
          desafio: "Na calculadora, mude só o vento, de 30 para 50 m/s: o topo anda mais, mas o γz muda? Depois, com o núcleo de 6 m, passe de 15 para 30 andares: quantas vezes o γz − 1 cresceu? Por que a altura pesa tanto? " +
            "Por fim, cumpra a missão: o que dá para mudar quando o núcleo não pode crescer?",
          fechamento: "Prédio alto não cai só por causa do vento: cai quando o próprio peso entra na dança. Quem trava o balanço trava a bola de neve.",
        },
        grimorio: [
          ["6.9", "O que é estabilidade global de um prédio?", "estabilidade global|efeito de segunda ordem|efeitos de segunda ordem|efeito p delta|predio pode tombar",
            "estabilidade global segunda ordem deslocado prumo",
            "É a capacidade do prédio inteiro de continuar de pé quando balança. O vento entorta o prédio, o peso dos andares sai do prumo e empurra para o mesmo lado, e o prédio anda mais: é o efeito de 2ª ordem. Num prédio bem travado, essa bola de neve derrete depressa; num prédio flexível demais, ela cresce até derrubá-lo."],
          ["6.9", "O que é o coeficiente gama z?", "gama z|coeficiente gama z|nos fixos|nos moveis|nos fixos e nos moveis|estrutura de nos fixos",
            "gamaz gama coeficiente fixos moveis",
            "É o número da NBR 6118 que mede quanto o peso deslocado aumenta os esforços do vento: γz = 1 ÷ (1 − ΔM ÷ M1). Até 1,1, a estrutura é de nós fixos e o efeito pode ser desprezado; de 1,1 a 1,3, os esforços do vento são multiplicados por 0,95 × γz; acima disso, é preciso enrijecer o prédio. Foi criado pelos brasileiros Mário Franco e Augusto Carlos de Vasconcelos, em 1991."],
          ["6.9", "Para que serve o núcleo de concreto de um prédio?", "nucleo rigido|caixa da escada e do elevador|contraventamento|o que trava o predio contra o vento|pilar parede",
            "nucleo contraventamento travar rigidez",
            "O núcleo é a caixa de paredes de concreto em volta da escada e dos elevadores. Por ser um tubo largo e fechado, ele é muito rígido e trava o prédio contra o vento, segurando o balanço e a bola de neve da 2ª ordem. Dobrar o lado do núcleo deixa ele umas 8 vezes mais rígido."],
          ["6.9", "O que aconteceu com a Torre John Hancock?", "torre john hancock|predio john hancock|hancock tower|arranha ceu que podia virar",
            "hancock boston",
            "A torre, terminada em 1976 em Boston, ficou famosa pelas janelas que se soltavam e caíam na calçada. Mas o susto maior veio de uma análise: o prédio inteiro podia tombar com certo tipo de vento, e era mais instável pelos lados estreitos. A correção custou 5 milhões de dólares, com umas 1.500 toneladas de barras diagonais de aço; e, no 58º andar, dois pesos de cerca de 300 toneladas amortecem o balanço."],
        ],
      },
    ],
  });
})();
