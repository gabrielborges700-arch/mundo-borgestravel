/**
 * etapa-2.js — RUNAS DE CÁLCULO, ETAPA 2: ANÁLISE ESTRUTURAL
 *
 *   5.7  A Carga Que Anda        (Reino dos Esqueletos)  linhas de influência e o caminhão da norma
 *   5.8  Domando o Osso Extra    (Reino dos Esqueletos)  método das forças, Cross e a rótula plástica
 *
 * Quem põe as runas no jogo é o motor (js/calculo/motor.js), que carrega
 * antes deste arquivo. Cada calculadora é feita do mesmo jeito da etapa 1:
 * calcNN só liga as partes (montar, conta, desenhar, mostrador, passos,
 * julgar), na ordem do roteiro escrito acima dela.
 *
 * MAPA DO ARQUIVO (procure pelos títulos "// ---------- ... ----------"):
 *   5.7 — A Carga Que Anda       a ponte, o caminhão TB-450 e a linha de influência
 *   5.8 — Domando o Osso Extra   a viga de 2 vãos: forças, Cross e a rótula plástica
 *   Os textos, as fichas e as perguntas do Grimório
 *
 * Tirar a linha deste arquivo no index.html desfaz só esta etapa.
 */
(function () {
  "use strict";
  if (typeof runasCalculo === "undefined") return;

  var F = runasCalculo.formato, n = F.n, s3 = F.s3, curto = F.curto, d1 = F.d1;
  var LARANJA = "#c75b12";

  // ---------- 5.7 — A Carga Que Anda ----------
  // O veículo-tipo TB-450 da NBR 7188: 3 eixos de 150 kN, a 1,5 m um do outro
  var EIXO = 150, ESPACO = 1.5;

  // A linha de influência de cada esforço numa viga simples de vão L
  // (1 kN no ponto x; fora da ponte não conta)
  function eta(tipo, x, L, a) {
    if (x < 0 || x > L) return 0;
    if (tipo === "reacao") return (L - x) / L;
    if (tipo === "momento") return x <= a ? x * (L - a) / L : a * (L - x) / L;
    return x < a ? -x / L : (L - x) / L; // cortante logo à direita da seção
  }
  function efeito(tipo, p, L, a) {
    return EIXO * (eta(tipo, p - ESPACO, L, a) + eta(tipo, p, L, a) + eta(tipo, p + ESPACO, L, a));
  }
  var ESFORCOS = {
    momento: { nome: "Momento na seção", leg: "momento na seção", un: "kN·m", casas: 2 },
    cortante: { nome: "Cortante na seção", leg: "cortante na seção", un: "kN", casas: 3 },
    reacao: { nome: "Reação no apoio A", leg: "reação no apoio A", un: "kN", casas: 3 },
  };

  // Roteiro: montar57 → a cada mudança: ler57 (o fim do trilho acompanha o
  // vão) → conta57 → desenhar57 (ponte57, caminhao57, linha57) →
  // mostrador57 e passos57 → julgar57.
  function calc57(painel, K) {
    var tela = montar57(painel, K);
    K.aoMudar(tela.m, function () {
      var v = ler57(tela);
      var r = conta57(v);
      desenhar57(K, tela, v, r);
      K.mostrar(tela.m, mostrador57(v, r));
      tela.conta.mostrar(passos57(v, r));
      julgar57(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar57(painel, K) {
    var m = K.moldura(painel, {
      id: "5.7", larg: 600, alt: 280,
      prancha: ["XXXVI", "Da ponte, do caminhão que passa e do mapa que diz onde ele pesa mais"],
      intro: "O caminhão da norma (o TB-450: 3 eixos de 150 kN, a 1,5 m um do outro) atravessa uma ponte de vão L. Escolha o esforço e a seção estudada: " +
        "embaixo aparece a linha de influência, e a calculadora soma cada eixo vezes a leitura da linha embaixo dele. Passeie com o caminhão e ache a posição mais perigosa.",
      missao: "com o momento na seção do meio do vão (50%), ache a posição do caminhão que faz o MAIOR momento.",
      nota: "O caminhão é o da NBR 7188, sem a 'multidão' de 5 kN/m² em volta dele e sem o coeficiente de impacto, para a conta ficar curta. A ponte é uma viga simples, apoiada nas duas pontas.",
    });
    var tela = { m: m };
    tela.qual = K.escolha(m, { id: "rc57-qual", nome: "Esforço", valor: "momento",
      opcoes: [["momento", "Momento na seção"], ["cortante", "Cortante na seção"], ["reacao", "Reação no apoio A"]] });
    tela.vao = K.slider(m, { id: "rc57-vao", rotulo: "Vão da ponte (L)", nome: "Vão da ponte, em metros",
      min: 10, max: 40, passo: 2, valor: 20, texto: function (v) { return n(v) + " m"; } });
    tela.secao = K.slider(m, { id: "rc57-secao", rotulo: "Seção estudada (a)", nome: "Posição da seção estudada, em porcentagem do vão",
      min: 0, max: 100, passo: 5, valor: 50, texto: function (v) { return v + "% do vão"; } });
    tela.pos = K.slider(m, { id: "rc57-pos", rotulo: "Posição do caminhão (eixo do meio)", nome: "Posição do eixo do meio do caminhão, em metros a partir do apoio A",
      min: -3, max: 23, passo: 0.5, valor: 4, texto: function (v) { return curto(v) + " m"; } });
    tela.conta = K.passos(m);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["5.7"] && PV.calculos["5.7"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo-2.js)
    return tela;
  }

  // Lê os controles. O caminhão pode entrar e sair da ponte: o fim do
  // trilho (o máximo do slider) acompanha o vão.
  function ler57(tela) {
    var tipo = tela.qual.valor();
    var L = Number(tela.vao.value), pct = Number(tela.secao.value);
    if (Number(tela.pos.max) !== L + 3) {
      tela.pos.max = L + 3;
      tela.pos.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return { tipo: tipo, E: ESFORCOS[tipo], L: L, pct: pct, a: L * pct / 100, p: Number(tela.pos.value) };
  }

  // Onde está cada eixo, a leitura da linha embaixo dele, o esforço de agora
  // e o pior caso (o maior em tamanho, com o seu sinal), procurado de meio em
  // meio metro, o passo do controle
  function conta57(v) {
    var tipo = v.tipo, L = v.L, a = v.a, r = {};
    r.xs = [v.p - ESPACO, v.p, v.p + ESPACO];
    r.etas = r.xs.map(function (x) { return eta(tipo, x, L, a); });
    r.V = EIXO * (r.etas[0] + r.etas[1] + r.etas[2]);
    r.pior = 0;
    for (var t = -3; t <= L + 3 + 1e-9; t += 0.5) {
      var e = efeito(tipo, t, L, a);
      if (Math.abs(e) > Math.abs(r.pior) + 1e-9) r.pior = e;
    }
    r.noPior = r.pior !== 0 && Math.abs(Math.abs(r.V) - Math.abs(r.pior)) < 1e-6;
    r.naPonte = r.xs.some(function (x) { return x >= 0 && x <= L; });
    // o pico da linha de influência (o ponto mais fundo do desenho)
    r.pico = tipo === "reacao" ? 1 : tipo === "momento" ? a * (L - a) / L : Math.max(a / L, (L - a) / L);
    return r;
  }

  // A ponte, a seção estudada, o caminhão e a linha de influência. Medidas
  // do desenho: a ponte vai de XA a XB na altura YD; a linha de influência
  // tem a base em YL e o pico 46 abaixo dela (escala k).
  function desenhar57(K, tela, v, r) {
    var g = tela.g, tipo = v.tipo, L = v.L, a = v.a;
    g.innerHTML = "";
    var geo = { XA: 70, XB: 530, YD: 118, YL: 206 };
    var esc = (geo.XB - geo.XA) / L;
    geo.px = function (x) { return geo.XA + x * esc; };
    geo.k = r.pico > 1e-9 ? 46 / r.pico : 0;
    ponte57(K, g, geo, v, r);
    var caixaSecao = tela.secao.closest(".sr-slider"); if (caixaSecao) caixaSecao.hidden = tipo === "reacao"; // o apoio A não tem seção a escolher
    // a seção estudada (a linha para no pico do momento, ou no degrau da cortante; na reação, só aponta o apoio)
    geo.xs0 = tipo === "reacao" ? geo.XA : geo.px(a);
    K.el("line", { x1: d1(geo.xs0), y1: 52, x2: d1(geo.xs0), y2: tipo === "reacao" ? geo.YD - 2 : tipo === "momento" ? d1(geo.YL + r.pico * geo.k) : geo.YL, stroke: "#5a4228", "stroke-width": 1.2, "stroke-dasharray": "5 4", opacity: 0.8 }, g);
    K.texto(g, d1(geo.xs0), 46, tipo === "reacao" ? "apoio A" : "seção a", { "text-anchor": geo.xs0 < 120 ? "start" : geo.xs0 > 480 ? "end" : "middle" });
    caminhao57(K, g, geo, r);
    linha57(K, g, geo, v, r);
    K.texto(g, 300, 18, "embaixo, a linha de influência: " + v.E.leg, { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }

  // As cabeceiras (aterros), o tabuleiro e os apoios A e B
  function ponte57(K, g, geo, v, r) {
    var TINTA = K.cores.TINTA, XA = geo.XA, XB = geo.XB, YD = geo.YD;
    K.el("rect", { x: 0, y: YD, width: XA - 6, height: 34, class: "sv-pedra" }, g);
    K.el("rect", { x: XB + 6, y: YD, width: 600 - XB - 6, height: 34, class: "sv-pedra" }, g);
    // o tabuleiro cede embaixo do caminhão (exagerado): a soma da flecha de cada eixo
    var cima = [], baixo = [], L = v.L, D = geo.D = function (x) {
      var s = 0; if (x <= 0 || x >= L) return 0;
      r.xs.forEach(function (a) { if (a <= 0 || a >= L) return; var y = x, b = L - a; if (y > a) { y = L - x; b = a; } s += b * y * (L * L - b * b - y * y) / (6 * L); });
      return 17 * Math.tanh(s / 2600);
    };
    for (var i = 0; i <= 40; i++) { var x = L * i / 40, y = D(x); cima.push(d1(geo.px(x)) + " " + d1(YD + y)); baixo.unshift(d1(geo.px(x)) + " " + d1(YD + 10 + y)); }
    K.el("path", { d: "M" + cima.join("L") + "L" + baixo.join("L") + "Z", fill: "#b9b2a4", stroke: TINTA, "stroke-width": 1.6, "stroke-linejoin": "round" }, g);
    K.apoio(g, XA, YD + 10, false);
    K.apoio(g, XB, YD + 10, true);
    K.texto(g, XA - 12, YD + 50, "A", { class: "sv-rotulo", "text-anchor": "end" });
    K.texto(g, XB + 12, YD + 50, "B", { class: "sv-rotulo" });
  }

  // O caminhão (anda para a direita): carroceria, cabine e 3 eixos
  function caminhao57(K, g, geo, r) {
    var TINTA = K.cores.TINTA, xs = r.xs, YD = geo.YD, fundo = (geo.D(xs[0]) + geo.D(xs[2])) / 2;
    var r1 = geo.px(xs[0]), r3 = geo.px(xs[2]);
    g = K.el("g", { transform: "translate(0 " + d1(fundo) + ") rotate(" + d1(Math.atan2(geo.D(xs[2]) - geo.D(xs[0]), r3 - r1) * 180 / Math.PI) + " " + d1((r1 + r3) / 2) + " " + YD + ")" }, g);
    K.el("rect", { x: d1(r1 - 12), y: 80, width: d1(Math.max(20, r3 - r1 + 4)), height: 26, rx: 2, fill: "#d9c49a", stroke: TINTA, "stroke-width": 1.6 }, g);
    K.el("path", { d: "M" + d1(r3 - 6) + " 106V88h14l8 10v8z", fill: "#c75b12", stroke: TINTA, "stroke-width": 1.6, "stroke-linejoin": "round" }, g);
    xs.forEach(function (x) {
      K.el("circle", { cx: d1(geo.px(x)), cy: YD - 7, r: 7, fill: "#3b3b3b", stroke: TINTA, "stroke-width": 1.4 }, g);
    });
    K.texto(g, d1(Math.max(64, Math.min(536, (r1 + r3) / 2))), 72, "3 × 150 kN", { class: "sv-valor rc-halo", "text-anchor": "middle" });
  }

  // A linha de influência (positivo para baixo), os valores dela e a
  // leitura embaixo de cada eixo que está na ponte
  function linha57(K, g, geo, v, r) {
    var TINTA = K.cores.TINTA, tipo = v.tipo, L = v.L, a = v.a, pico = r.pico;
    var XA = geo.XA, XB = geo.XB, YD = geo.YD, YL = geo.YL, k = geo.k, px = geo.px, xs0 = geo.xs0;
    var desenhoLI = { fill: "rgba(199, 91, 18, 0.18)", stroke: LARANJA, "stroke-width": 1.8, "stroke-linejoin": "round" };
    K.el("line", { x1: XA, y1: YL, x2: XB, y2: YL, stroke: TINTA, "stroke-width": 1.4 }, g);
    if (tipo === "reacao") {
      K.el("path", Object.assign({ d: "M" + XA + " " + YL + "V" + d1(YL + k) + "L" + XB + " " + YL + "Z" }, desenhoLI), g);
    } else if (tipo === "momento") {
      K.el("path", Object.assign({ d: "M" + XA + " " + YL + "L" + d1(px(a)) + " " + d1(YL + pico * k) + "L" + XB + " " + YL + "Z" }, desenhoLI), g);
    } else {
      K.el("path", Object.assign({ d: "M" + XA + " " + YL + "L" + d1(px(a)) + " " + d1(YL - (a / L) * k) + "V" + YL + "Z" }, desenhoLI), g);
      K.el("path", Object.assign({ d: "M" + d1(px(a)) + " " + YL + "V" + d1(YL + ((L - a) / L) * k) + "L" + XB + " " + YL + "Z" }, desenhoLI), g);
    }
    // os valores da linha (com contorno de papel: as linhas dos eixos podem passar por eles)
    var rotulo = function (x, y, t, ancora) { K.texto(g, d1(x), d1(y), t, { class: "sv-texto sv-numero rc-halo", "text-anchor": ancora || "middle" }); };
    var xRot = Math.min(Math.max(xs0, XA + 30), XB - 30);
    if (tipo === "momento" && pico > 1e-9) rotulo(xRot, YL + pico * k + 16, "pico " + n(pico, 2) + " m");
    if (tipo === "reacao") rotulo(xRot, YL + k + 16, "pico " + n(1, 3));
    if (tipo === "cortante") {
      if (L - a > 1e-9) rotulo(xRot, YL + ((L - a) / L) * k + 16, "+" + n((L - a) / L, 3));
      if (a > 1e-9) rotulo(px(a) - 4, YL - (a / L) * k - 6, n(-a / L, 3), "end");
    }
    // a leitura embaixo de cada eixo
    r.xs.forEach(function (x, i) {
      if (x < 0 || x > L) return;
      K.el("line", { x1: d1(px(x)), y1: YD + 12, x2: d1(px(x)), y2: d1(YL + r.etas[i] * k), stroke: "#3b3b3b", "stroke-width": 1, "stroke-dasharray": "2 3" }, g);
      K.el("circle", { cx: d1(px(x)), cy: d1(YL + r.etas[i] * k), r: 4, fill: "#3b3b3b" }, g);
    });
  }

  // Um esforço com as casas do seu tipo (momento sem casas, os outros com 1) e a unidade
  function valor57(v, x) { return n(x, v.tipo === "momento" ? 0 : 1) + " " + v.E.un; }

  function mostrador57(v, r) {
    return [
      [v.E.nome, valor57(v, r.V)],
      ["O pior caso", valor57(v, r.pior)],
      ["Eixos na ponte", r.xs.filter(function (x) { return x >= 0 && x <= v.L; }).length + " de 3"],
    ];
  }

  function passos57(v, r) {
    var tipo = v.tipo, E = v.E, L = v.L, a = v.a, xs = r.xs, etas = r.etas;
    var lin;
    if (tipo === "momento") lin = { t: "A linha de influência do momento na seção a = " + curto(a) + " m: quanto vale o momento ali quando 1 kN passa no ponto x.",
      c: "η = x·(L − a) ÷ L antes da seção · η = a·(L − x) ÷ L depois · pico: " + curto(a) + " × " + curto(L - a) + " ÷ " + curto(L) + " = <b>" + n(r.pico, 2) + " m</b>" };
    else if (tipo === "cortante") lin = { t: "A linha de influência da cortante na seção a = " + curto(a) + " m: um degrau de 1 bem na seção.",
      c: "η = −x ÷ L antes da seção · η = (L − x) ÷ L depois" };
    else lin = { t: "A linha de influência da reação no apoio A: vale 1 em cima do apoio A e 0 em cima do B.",
      c: "η = (L − x) ÷ L" };
    var nomes = ["x₁", "x₂", "x₃"], nEta = ["η₁", "η₂", "η₃"];
    return [
      lin,
      { t: "Onde está cada eixo (a 1,5 m um do outro; fora da ponte, não conta):",
        c: xs.map(function (x, i) { return nomes[i] + " = " + curto(x) + " m" + (x < 0 || x > L ? " (fora)" : ""); }).join(" · ") },
      { t: "A leitura da linha embaixo de cada eixo:",
        c: etas.map(function (e, i) { return nEta[i] + " = " + n(e, E.casas); }).join(" · ") + (tipo === "momento" ? " (em m)" : "") },
      { t: "Cada eixo pesa 150 kN: some peso × leitura.",
        c: "150 × (" + etas.map(function (e, i) { return i === 0 ? n(e, E.casas) : (e < 0 ? " − " : " + ") + n(Math.abs(e), E.casas); }).join("") + ") = <b>" + valor57(v, r.V) + "</b>" },
      { t: "O pior caso deste esforço: o maior valor, para cima ou para baixo (procurado de meio em meio metro). Ache a posição que dá esse valor!",
        c: "<b>" + valor57(v, r.pior) + "</b>" + (r.noPior ? " · achou: eixo do meio em x = " + curto(v.p) + " m" : "") },
    ];
  }

  // O veredito (fora da ponte, pior caso ou continue procurando) e a missão do meio do vão
  function julgar57(K, tela, v, r) {
    var m = tela.m, tipo = v.tipo, pct = v.pct;
    if (tipo === "momento" && (pct === 0 || pct === 100)) K.veredito(m, "neutro", "Com a seção em cima de um apoio, o momento da viga simples é sempre zero, passe o caminhão por onde passar. Escolha uma seção dentro do vão.");
    else if (!r.naPonte) K.veredito(m, "neutro", "O caminhão está fora da ponte: nenhum esforço. Traga-o para cima do vão.");
    else if (r.noPior) K.veredito(m, "perigo", "Esta é a posição mais perigosa para este esforço: " + valor57(v, r.V) + ". É com ela que a ponte é calculada.");
    else K.veredito(m, "alerta", "Agora: " + valor57(v, r.V) + ". O pior caso chega a " + valor57(v, r.pior) + ": continue procurando.");

    if (tipo === "momento" && pct === 50 && r.noPior) {
      K.cumprir(m, "O eixo do meio bem em cima do pico da linha, no meio do vão: é o pior lugar para o momento.");
    }
  }

  // ---------- 5.8 — Domando o Osso Extra ----------
  var MP = 150;                   // kN·m: a viga deste modelo vira rótula com esse momento
  var QC = 6 + Math.sqrt(32);     // 11,66: um vão desaba com q = QC·Mp ÷ L²

  // Roteiro: montar58 → a cada mudança: lê L1, L2 e q → conta58 (a fase:
  // elástica, rótula ou colapso) → desenhar58 (carga58, viga58, momentos58)
  // → mostrador58 → passos58 (forças ou Cross, + a parte plástica) → julgar58.
  function calc58(painel, K) {
    var tela = montar58(painel, K);
    K.aoMudar(tela.m, function () {
      var L1 = Number(tela.l1.value), L2 = Number(tela.l2.value);
      var v = { L1: L1, L2: L2, q: Number(tela.carga.value), L: L1 + L2 };
      var r = conta58(v);
      desenhar58(K, tela, v, r);
      K.mostrar(tela.m, mostrador58(v, r));
      tela.conta.mostrar(passos58(tela.metodo.valor(), v, r));
      julgar58(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar58(painel, K) {
    var m = K.moldura(painel, {
      id: "5.8", larg: 600, alt: 306,
      prancha: ["XXXVII", "Da viga de dois vãos, do apoio que sobra e da rótula que avisa"],
      intro: "Uma viga de aço sobre três apoios: um a mais do que o equilíbrio precisa. Escolha os vãos e a carga, e a calculadora resolve o osso extra de dois jeitos: " +
        "pelo método das forças ou pelo processo de Cross. Embaixo, o diagrama de momentos, desenhado do lado que é puxado. Aumente a carga e veja nascer a rótula plástica.",
      missao: "com os dois vãos de 5 m, ache a carga em que nasce a 1ª rótula plástica, e repare que a viga ainda não cai.",
      nota: "As contas são as de verdade, para uma viga com a mesma rigidez E·I nos dois vãos. O momento de plastificação Mp = 150 kN·m é <b>deste modelo</b>, perto de um perfil de aço médio.",
    });
    var tela = { m: m };
    tela.metodo = K.escolha(m, { id: "rc58-metodo", nome: "Como resolver", valor: "forcas", opcoes: [["forcas", "Método das forças"], ["cross", "Processo de Cross"]] });
    tela.l1 = K.slider(m, { id: "rc58-l1", rotulo: "Vão 1 (L1)", nome: "Vão 1, em metros", min: 2, max: 10, passo: 0.5, valor: 5, texto: function (v) { return n(v, 1) + " m"; } });
    tela.l2 = K.slider(m, { id: "rc58-l2", rotulo: "Vão 2 (L2)", nome: "Vão 2, em metros", min: 2, max: 10, passo: 0.5, valor: 5, texto: function (v) { return n(v, 1) + " m"; } });
    tela.carga = K.slider(m, { id: "rc58-q", rotulo: "Carga distribuída (q)", nome: "Carga distribuída, em quilonewtons por metro", min: 0, max: 100, passo: 1, valor: 20, texto: function (v) { return n(v) + " kN/m"; } });
    tela.conta = K.passos(m);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["5.8"] && PV.calculos["5.8"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo-2.js)
    return tela;
  }

  // A viga contínua de 2 vãos: o momento em B pela conta elástica, as cargas
  // da 1ª rótula (qy) e do colapso (qc), a fase, as reações e o momento em
  // cada ponto. No colapso, as contas usam qc: é o mecanismo que se desenha.
  function conta58(v) {
    var L1 = v.L1, L2 = v.L2, q = v.q, L = v.L, r = {};
    r.fator = (L1 * L1 - L1 * L2 + L2 * L2) / 8;     // M_B = fator · q
    r.MBel = r.fator * q;
    r.qy = MP / r.fator; r.Lmaior = Math.max(L1, L2); r.qc = QC * MP / (r.Lmaior * r.Lmaior);
    r.fase = q === 0 || q < r.qy - 1e-9 ? "elastica" : q < r.qc - 1e-9 ? "rotula" : "colapso";
    var qD = r.qD = r.fase === "colapso" ? r.qc : q;
    r.MB = r.fase === "elastica" ? r.MBel : MP;
    var RA = r.RA = q > 0 ? qD * L1 / 2 - r.MB / L1 : 0, RC = r.RC = q > 0 ? qD * L2 / 2 - r.MB / L2 : 0;
    r.RB = qD * L - RA - RC;
    if (q === 0) r.RB = 0;
    r.momento = function (x) { // momento (positivo = traciona embaixo) no ponto x
      if (q === 0) return 0;
      if (x <= L1) return RA * x - qD * x * x / 2;
      var xr = L - x;
      return RC * xr - qD * xr * xr / 2;
    };
    // no colapso, o vão maior dobra numa segunda rótula, dentro dele
    r.critico = L1 >= L2 ? 1 : 2;
    r.qualVao = L1 === L2 ? "num dos vãos" : "no vão maior";
    r.xRot = r.critico === 1 ? (Math.SQRT2 - 1) * L1 : L - (Math.SQRT2 - 1) * L2;
    // o maior momento dentro dos vãos (onde a cortante zera, a R ÷ q da ponta)
    r.Mvao = q > 0 ? Math.max(RA > 0 ? RA * RA / (2 * qD) : 0, RC > 0 ? RC * RC / (2 * qD) : 0) : 0;
    // as reações da conta elástica (o passo a passo do Cross mostra estas)
    r.RAel = q * L1 / 2 - r.MBel / L1; r.RCel = q * L2 / 2 - r.MBel / L2; r.RBel = q * L - r.RAel - r.RCel;
    return r;
  }

  // A carga, a viga com os apoios e as rótulas, e o diagrama de momentos.
  // Medidas do desenho: a viga vai de XA a XC na altura YV.
  function desenhar58(K, tela, v, r) {
    var g = tela.g;
    g.innerHTML = "";
    var geo = { XA: 40, XC: 560, YV: 100 };
    var esc = (geo.XC - geo.XA) / v.L;
    geo.px = function (x) { return geo.XA + x * esc; };
    geo.XB = geo.px(v.L1);
    carga58(K, g, geo, v);
    viga58(K, g, geo, r, v);
    metodo58(K, g, geo, tela.metodo.valor(), v, r);
    momentos58(K, g, geo, v, r);
    K.texto(g, 300, 294, "momentos em kN·m, desenhados do lado puxado", { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }

  // A carga distribuída: uma fileira de setas sobre a viga
  function carga58(K, g, geo, v) {
    if (!(v.q > 0)) return;
    var XA = geo.XA, XC = geo.XC;
    var nSetas = Math.max(6, Math.round((XC - XA) / 26));
    var topo = 66 - v.q * 0.3; // quanto mais carga, mais altas as setas
    K.el("rect", { x: XA, y: d1(topo), width: XC - XA, height: d1(geo.YV - 4 - topo), fill: LARANJA, opacity: 0.16 }, g);
    K.el("line", { x1: XA, y1: d1(topo), x2: XC, y2: d1(topo), stroke: LARANJA, "stroke-width": 1.6 }, g);
    for (var i = 0; i <= nSetas; i++) {
      var xx = XA + i * (XC - XA) / nSetas;
      K.seta(g, xx, topo, xx, geo.YV - 2, LARANJA, 1.6);
    }
    K.texto(g, 300, d1(48 - v.q * 0.3), "q = " + n(v.q) + " kN/m", { class: "sv-valor", "text-anchor": "middle" });
  }

  // A viga (no colapso, o vão maior dobra na rótula do vão), os 3 apoios,
  // as letras e as rótulas plásticas
  // Quanto cada ponto da viga desce (sem o EI): cada vão, integrado duas vezes,
  // com zero nas duas pontas. O desenho exagera e achata o que passar da conta.
  function desce58(M, x0, L) {
    var N = 40, h = L / N, inc = 0, y = [0], i;
    for (i = 1; i <= N; i++) { var m1 = M(x0 + (i - 0.5) * h); y.push(y[i - 1] + inc * h - m1 * h * h / 2); inc -= m1 * h; }
    return y.map(function (yy, k) { return yy - y[N] * k / N; });
  }
  function px58(d, max, meio) { return max * Math.tanh(d / meio); }
  function curva58(geo, v, r) {
    var pts = [], a = desce58(r.momento, 0, v.L1), b = desce58(r.momento, v.L1, v.L2);
    a.forEach(function (d, i) { pts.push([geo.px(v.L1 * i / 40), geo.YV + px58(d, 17, 260)]); });
    b.forEach(function (d, i) { if (i) pts.push([geo.px(v.L1 + v.L2 * i / 40), geo.YV + px58(d, 17, 260)]); });
    return pts;
  }
  // O que cada método imagina, desenhado em cima da viga: no das forças, a viga
  // sem o apoio B e o empurrão que a traz de volta; no de Cross, o nó B preso,
  // com o momento que cada lado pede.
  function metodo58(K, g, geo, metodo, v, r) {
    if (!(v.q > 0)) return;
    var XB = geo.XB, YV = geo.YV, CIANO = K.cores.CIANO, L = v.L;
    if (metodo === "forcas") {
      var d = desce58(function (x) { return v.q * x * (L - x) / 2; }, 0, L), k = 40 * Math.tanh(d[20] / 6000) / d[20], pts = d.map(function (y, i) { return d1(geo.px(L * i / 40)) + " " + d1(YV + y * k); });
      K.el("path", { d: "M" + pts.join("L"), fill: "none", stroke: CIANO, "stroke-width": 3, "stroke-dasharray": "7 5", opacity: 0.9 }, g);
      K.texto(g, d1(geo.px(L * 0.5) < XB ? geo.XA + 74 : geo.XC - 74), YV + 42, "sem o apoio B, desceria assim", { class: "sv-texto sv-numero rc-halo", "text-anchor": "middle" });
      var comp = 14 + 26 * Math.min(1, r.RB / 400);
      K.seta(g, d1(XB), YV + 26 + comp, d1(XB), YV + 12, CIANO, 4);
      K.texto(g, d1(XB + 12), YV + 14 + comp, "R_B = " + n(r.RB, 0) + " kN", { class: "sv-valor rc-halo" });
      return;
    }
    var M1 = v.q * v.L1 * v.L1 / 8, M2 = v.q * v.L2 * v.L2 / 8;
    K.el("rect", { x: d1(XB - 12), y: YV - 13, width: 24, height: 26, rx: 4, fill: "none", stroke: CIANO, "stroke-width": 3 }, g);
    [[-1, M1], [1, M2]].forEach(function (c) {
      var q = 9 + 15 * Math.min(1, c[1] / 300), x = XB + c[0] * 20, s = c[0];
      K.el("path", { d: "M" + d1(x) + " " + d1(YV - q) + "Q" + d1(x + s * q * 1.5) + " " + YV + " " + d1(x) + " " + d1(YV + q), fill: "none", stroke: CIANO, "stroke-width": 3 }, g);
      K.el("path", { d: "M" + d1(x - s * 5) + " " + d1(YV - q) + "l" + (s * 9) + " -5v10z", fill: CIANO }, g);
      K.texto(g, d1(XB + s * 54), YV + 38, n(c[1], 0) + " kN·m", { class: "sv-valor rc-halo", "text-anchor": s < 0 ? "end" : "start" });
    });
    K.texto(g, d1(XB), YV + 54, M1 === M2 ? "nó preso: os dois lados pedem igual" : "nó preso: ao soltar, ele gira para o lado do maior", { class: "sv-texto sv-numero rc-halo", "text-anchor": XB < 190 ? "start" : XB > 410 ? "end" : "middle" });
  }

  function viga58(K, g, geo, r, v) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO;
    var XA = geo.XA, XB = geo.XB, XC = geo.XC, YV = geo.YV;
    if (r.fase === "colapso") {
      var xOut = r.critico === 1 ? XA : XC;
      K.el("path", { d: "M" + d1(xOut) + " " + YV + "L" + d1(geo.px(r.xRot)) + " " + (YV + 22) + "L" + d1(XB) + " " + YV, fill: "none", stroke: VERMELHO, "stroke-width": 10, "stroke-linejoin": "round" }, g);
      var xOut2 = r.critico === 1 ? XC : XA;
      K.el("rect", { x: d1(Math.min(XB, xOut2)), y: YV - 5, width: d1(Math.abs(xOut2 - XB)), height: 10, fill: "#9aa7b1", stroke: TINTA, "stroke-width": 1.4 }, g);
    } else {
      var c = curva58(geo, v, r);
      K.el("path", { d: "M" + c.map(function (p) { return d1(p[0]) + " " + d1(p[1] - 5); }).join("L") + "L" + c.slice().reverse().map(function (p) { return d1(p[0]) + " " + d1(p[1] + 5); }).join("L") + "Z", fill: "#9aa7b1", stroke: TINTA, "stroke-width": 1.4, "stroke-linejoin": "round" }, g);
    }
    K.apoio(g, XA, YV + 5, false);
    K.apoio(g, d1(XB), YV + 5, true);
    K.apoio(g, XC, YV + 5, true);
    [["A", XA], ["B", XB], ["C", XC]].forEach(function (s) { K.texto(g, d1(s[1] - 15), YV + 22, s[0], { class: "sv-rotulo", "text-anchor": "end" }); });
    if (r.fase !== "elastica") {
      K.el("circle", { cx: d1(XB), cy: YV, r: 6, fill: TINTA, stroke: "#fff", "stroke-width": 1.5 }, g);
      K.texto(g, d1(XB + 15), YV + 22, "rótula", { class: "sv-texto sv-numero" });
    }
    if (r.fase === "colapso") K.el("circle", { cx: d1(geo.px(r.xRot)), cy: YV + 22, r: 6, fill: TINTA, stroke: "#fff", "stroke-width": 1.5 }, g);
  }

  // O diagrama de momentos (do lado tracionado), as linhas de ±Mp e o valor em B
  function momentos58(K, g, geo, v, r) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO;
    var XA = geo.XA, XB = geo.XB, XC = geo.XC, px = geo.px, L1 = v.L1, L2 = v.L2;
    var Y0 = 226, kM = 48 / MP, YMp = Y0 - MP * kM, YMn = Y0 + MP * kM;
    K.el("line", { x1: XA, y1: Y0, x2: XC, y2: Y0, stroke: TINTA, "stroke-width": 1.4 }, g);
    [YMp, YMn].forEach(function (y) {
      K.el("line", { x1: XA, y1: y, x2: XC, y2: y, stroke: VERMELHO, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0.7 }, g);
    });
    K.texto(g, XC + 4, YMp + 4, "Mp", { class: "sv-texto sv-numero" });
    K.texto(g, XC - 10, YMn + 13, "Mp", { class: "sv-texto sv-numero", "text-anchor": "end" });
    if (v.q > 0) {
      // vão por vão, para o bico do apoio B cair exatamente em B
      var pts = [], ponto = function (x) { pts.push(d1(px(x)) + " " + d1(Y0 + r.momento(x) * kM)); };
      for (var j = 0; j <= 40; j++) ponto(L1 * j / 40);
      for (j = 1; j <= 40; j++) ponto(L1 + L2 * j / 40);
      K.el("path", { d: "M" + XA + " " + Y0 + "L" + pts.join("L") + "L" + XC + " " + Y0 + "Z", fill: "rgba(199, 91, 18, 0.18)", stroke: LARANJA, "stroke-width": 1.8, "stroke-linejoin": "round" }, g);
      // o valor de B fica à direita do bico, longe do apoio
      K.texto(g, d1(XB + 14), d1(Y0 - r.MB * kM - 6), n(-r.MB, 1), { class: "sv-texto sv-numero rc-halo" });
    }
  }

  function mostrador58(v, r) {
    var linhaFase = "1ª rótula com q = " + n(r.qy, 1) + " kN/m · desaba com q = " + n(r.qc, 1) + " kN/m";
    var linhas = r.fase === "colapso" ? [
      ["A viga", "desabou (virou um mecanismo)"],
      ["Cargas-limite", linhaFase],
    ] : [
      ["Momento no apoio B", n(-r.MB, 1) + " kN·m (Mp = " + MP + ")"],
      ["Maior momento nos vãos", n(r.Mvao, 1) + " kN·m"],
      ["Reações", "R_A = " + n(r.RA, 1) + " · R_B = " + n(r.RB, 1) + " · R_C = " + n(r.RC, 1) + " kN"],
      ["Cargas-limite", linhaFase],
    ];
    if (r.fase !== "colapso" && Math.min(r.RA, r.RC) < -1e-9) linhas.push("Reação negativa: a ponta do vão curto quer levantar, e o apoio precisa segurá-la para baixo.");
    return linhas;
  }

  // O osso extra pelo método escolhido, e depois a parte plástica (se houver carga)
  function passos58(metodo, v, r) {
    var itens = metodo === "forcas" ? passosForcas58(v) : passosCross58(v, r);
    var plastico = passosPlastico58(v, r);
    return plastico ? itens.concat(plastico) : itens;
  }

  // Método das forças: tira o apoio B, mede a descida e a força que a desfaz
  function passosForcas58(v) {
    var L1 = v.L1, L2 = v.L2, q = v.q, L = v.L;
    var a = L1, b = L2;
    var d0 = q * a * (L * L * L - 2 * L * a * a + a * a * a) / 24, d11 = a * a * b * b / (3 * L);
    var RBf = d11 > 0 ? d0 / d11 : 0, RAf = q * L / 2 - RBf * L2 / L;
    return [
      { t: "Tire o osso extra (o apoio B): sobra uma viga simples, de vão L = L1 + L2.", c: "L = " + curto(L1) + " + " + curto(L2) + " = <b>" + curto(L) + " m</b>" },
      { t: "Sem o apoio B, quanto a viga desceria ali (a = L1 é a distância de A até B):",
        c: "δ₀ = q·a·(L³ − 2·L·a² + a³) ÷ 24EI = " + n(q) + " × " + curto(a) + " × (" + s3(L * L * L) + " − " + s3(2 * L * a * a) + " + " + s3(a * a * a) + ") ÷ 24EI = <b>" + s3(d0) + " ÷ EI</b>" },
      { t: "Quanto uma força de 1 kN para cima em B levantaria a viga (b = L2):",
        c: "δ₁₁ = a²·b² ÷ (3EI·L) = " + s3(a * a) + " × " + s3(b * b) + " ÷ (3 × " + curto(L) + ") = <b>" + s3(d11) + " ÷ EI</b>" },
      { t: "O apoio B empurra até a viga voltar a encostar nele. Repare: o EI se cancela!",
        c: "R_B × δ₁₁ = δ₀ → R_B = " + s3(d0) + " ÷ " + s3(d11) + " = <b>" + s3(RBf) + " kN</b>" },
      { t: "Com R_B conhecido, a viga vira isostática: o equilíbrio dá R_A e o momento em B.",
        c: "R_A = q·L ÷ 2 − R_B·L2 ÷ L = " + s3(RAf) + " kN → M_B = R_A·L1 − q·L1² ÷ 2 = <b>" + n(RAf * L1 - q * L1 * L1 / 2, 1) + " kN·m</b> (traciona em cima)" },
    ];
  }

  // Processo de Cross: prende o nó B, solta e distribui o desequilíbrio
  function passosCross58(v, r) {
    var L1 = v.L1, L2 = v.L2, q = v.q;
    var p1 = function (x) { return x < 0 ? "(" + n(x, 1) + ")" : n(x, 1); };
    var M1 = q * L1 * L1 / 8, M2 = q * L2 * L2 / 8, k1 = 3 / L1, k2 = 3 / L2, dd1 = k1 / (k1 + k2), dd2 = k2 / (k1 + k2), des = M2 - M1;
    return [
      { t: "Prenda o nó B. Cada vão, com a outra ponta apoiada, quer em B o momento q·L² ÷ 8:",
        c: "vão 1: " + n(q) + " × " + curto(L1) + "² ÷ 8 = " + n(M1, 1) + " · vão 2: " + n(q) + " × " + curto(L2) + "² ÷ 8 = " + n(M2, 1) + " kN·m" },
      { t: "A rigidez de cada vão (ponta de lá apoiada: 3EI ÷ L) diz quanto do desequilíbrio cada um pega:",
        c: "k₁ = 3 ÷ " + curto(L1) + " = " + n(k1, 3) + " · k₂ = 3 ÷ " + curto(L2) + " = " + n(k2, 3) + " (× EI) → d₁ = <b>" + n(dd1, 2) + "</b> · d₂ = <b>" + n(dd2, 2) + "</b>" },
      { t: "Solte o nó: os dois lados não concordam. O desequilíbrio é a diferença:",
        c: n(M2, 1) + " − " + n(M1, 1) + " = <b>" + n(des, 1) + " kN·m</b>" },
      { t: "Distribua o desequilíbrio. As pontas de lá são apoiadas, então nada é transmitido: acaba numa rodada só.",
        c: "vão 1: " + n(M1, 1) + " + " + n(dd1, 2) + " × " + p1(des) + " = " + n(M1 + dd1 * des, 1) + " · vão 2: " + n(M2, 1) + " − " + n(dd2, 2) + " × " + p1(des) + " = " + n(M2 - dd2 * des, 1) +
          " → M_B = <b>" + n(-r.MBel, 1) + " kN·m</b> (traciona em cima)" },
      { t: "Com M_B, as reações saem do equilíbrio de cada vão:",
        c: "R_A = q·L1 ÷ 2 − M_B ÷ L1 = " + s3(r.RAel) + " · R_C = " + s3(r.RCel) + " · R_B = " + s3(r.RBel) + " kN" },
    ];
  }

  // A parte plástica: até onde a viga aguenta e o que muda depois da rótula
  function passosPlastico58(v, r) {
    if (!(v.q > 0)) return null;
    var cargas = "1ª rótula: q = 8·Mp ÷ (L1² − L1·L2 + L2²) = <b>" + n(r.qy, 1) + " kN/m</b> · colapso: q = 11,66·Mp ÷ " + curto(r.Lmaior) + "² = <b>" + n(r.qc, 1) + " kN/m</b>";
    if (r.fase === "elastica") {
      return [{ t: "A viga aguenta Mp = 150 kN·m. Com |M_B| = " + n(r.MBel, 1) + " kN·m, ela ainda é elástica. Quando nascem as rótulas:", c: cargas }];
    }
    if (r.fase === "rotula") {
      return [
        { t: "A conta elástica pede |M_B| = " + n(r.MBel, 1) + " kN·m, mais do que Mp = 150: nasceu uma rótula plástica em B. O momento ali fica preso em 150, e as reações se refazem com ele:",
          c: "R_A = q·L1 ÷ 2 − Mp ÷ L1 = " + s3(r.RA) + " · R_C = " + s3(r.RC) + " · R_B = " + s3(r.RB) + " kN" },
        { t: "O resto da carga vai para os vãos. Até onde a viga aguenta:", c: cargas },
      ];
    }
    return [{ t: "A carga passou do colapso: além da rótula em B, nasceu outra " + r.qualVao + ". Com duas rótulas, aquele vão vira um mecanismo e desaba.", c: cargas }];
  }

  // O veredito de cada fase e a missão da 1ª rótula com os dois vãos de 5 m
  function julgar58(K, tela, v, r) {
    var m = tela.m;
    if (v.q === 0) K.veredito(m, "neutro", "Sem carga, a viga descansa sobre os três apoios. Ponha carga.");
    else if (r.fase === "elastica") K.veredito(m, "ok", "Elástica: o momento no apoio do meio (" + n(r.MBel, 1) + " kN·m) ainda está abaixo de Mp = 150 kN·m.");
    else if (r.fase === "rotula") K.veredito(m, "alerta", "Nasceu uma rótula plástica no apoio do meio, e a viga continua de pé! O momento em B ficou preso em 150 kN·m e o resto foi para os vãos. Ela só desaba com q = " + n(r.qc, 1) + " kN/m.");
    else K.veredito(m, "perigo", "Desabou: com a rótula do apoio e mais uma " + r.qualVao + ", a viga virou um mecanismo.");

    if (v.L1 === 5 && v.L2 === 5 && r.fase === "rotula") {
      K.cumprir(m, "Com q = 48 kN/m nasce a rótula, mas a viga só desaba perto de 70 kN/m: uns 46% de reserva, graças ao osso extra.");
    }
  }

  // ---------- Os textos, as fichas e as perguntas do Grimório ----------
  runasCalculo.registrar({
    etapa: 2,
    runas: [
      {
        id: "5.7", reino: "bloco5", titulo: "🚚 5.7 — A Carga Que Anda",
        faculdade: "Estática 1 (EESC-USP), Análise Estrutural I (UFSC) e Elementos de Mecânica das Estruturas (UFRJ), que têm cargas móveis e linhas de influência. É a base das matérias de pontes: Pontes de Concreto (EESC-USP), Pontes em Concreto Armado e Protendido (UFRJ), Pontes e Grandes Estruturas (Poli-USP) e Pontes (UFRGS).",
        leiaAntes: ["5.4", "5.5", "3.6"],
        calculadora: calc57,
        card: {
          subtitle: "Linhas de influência: onde o caminhão mais esforça a ponte",
          desc: "Num prédio, quase todas as cargas ficam paradas. Numa ponte, não: o caminhão anda, e o esforço em cada ponto muda a cada metro. A linha de influência é o mapa desse esforço: " +
            "ela mostra quanto vale, numa seção escolhida, o momento (ou a cortante, ou a reação) quando um peso de 1 kN passa em cada lugar. Com ela, achar a posição mais perigosa do caminhão " +
            "vira uma conta de somar: o peso de cada eixo vezes a leitura da linha embaixo dele.",
          principal: "No Brasil, a norma das pontes (NBR 7188) manda calcular com um caminhão inventado, o veículo-tipo TB-450: 3 eixos de 150 kN, a 1,5 m um do outro, 450 kN no total, " +
            "cercado por uma 'multidão' de 5 kN/m² no resto da ponte. Nenhum caminhão de verdade é exatamente assim: ele é um resumo dos caminhões pesados que podem aparecer. " +
            "Por que será que a norma prefere um caminhão inventado a uma lista de caminhões de verdade?",
          secreta1: "Os Pais das Cargas Que Andam: a linha de influência foi publicada em 1867 pelo engenheiro alemão Emil Winkler, que estudava pontes de ferrovia: o trem é a carga que anda mais pesada de todas! " +
            "Anos depois, Heinrich Müller-Breslau descobriu um atalho genial: o desenho da linha de influência é igual ao jeito como a estrutura se deforma quando você solta o esforço procurado " +
            "e dá um empurrãozinho nele. Imagine o empurrãozinho, e a linha aparece!",
          secreta2: "O Coeficiente de Impacto: caminhão andando pesa mais do que caminhão parado. Buracos, juntas e o balanço da suspensão dão pancadinhas na ponte, e a norma brasileira multiplica " +
            "as cargas dos caminhões por um coeficiente de impacto, maior nas pontes curtas, onde a pancada pesa mais. Lembra do saco de areia solto de repente, na runa 2.5? É o mesmo efeito, só que de pneu.",
          dica: "💡 Para achar o maior momento numa seção, ponha um eixo bem em cima do pico da linha de influência e confira os vizinhos. Para a reação num apoio, comece com um eixo em cima do apoio " +
            "e o resto do caminhão em cima da ponte.",
          desafio: "Na calculadora, escolha o momento na seção do meio do vão e passeie com o caminhão até achar o maior valor. Agora mude a seção para 25% do vão: o pior lugar do caminhão mudou? " +
            "Para terminar, troque para a reação no apoio A: onde o caminhão precisa estar, e por que a resposta não é 'no meio'?",
          fechamento: "Quem conhece o caminho da carga sabe onde a ponte precisa ser mais forte.",
        },
        grimorio: [
          ["5.7", "O que é linha de influência?", "o que e uma linha de influencia|carga que anda na ponte",
            "linha influencia carga movel anda",
            "É o mapa de um esforço numa seção escolhida: mostra quanto ele vale quando um peso de 1 kN passa em cada ponto da ponte. Para um caminhão, soma-se o peso de cada eixo vezes a leitura da linha embaixo dele."],
          ["5.7", "O que é o veículo-tipo TB-450?", "caminhao da norma de pontes|trem tipo|nbr 7188",
            "tb 450 veiculo tipo trem caminhao nbr 7188",
            "É o caminhão inventado da norma brasileira de pontes (NBR 7188): 3 eixos de 150 kN, a 1,5 m um do outro, 450 kN no total, cercado por uma 'multidão' de 5 kN/m² no resto da ponte."],
          ["5.7", "Onde o caminhão faz o maior momento na ponte?", "posicao mais perigosa do caminhao|pior lugar da carga na ponte",
            "pior posicao perigosa caminhao maior momento",
            "Com um eixo bem em cima do pico da linha de influência da seção. No meio de uma ponte simples, o pior é o eixo do meio do caminhão bem no meio do vão."],
          ["5.7", "Quem inventou a linha de influência?", "emil winkler|muller breslau",
            "winkler muller breslau inventou 1867",
            "O engenheiro alemão Emil Winkler a publicou em 1867, estudando pontes de ferrovia. Depois, Heinrich Müller-Breslau achou um atalho: o desenho da linha é igual ao jeito como a estrutura se deforma quando se solta o esforço procurado e se dá um empurrãozinho nele."],
        ],
      },
      {
        id: "5.8", reino: "bloco5", titulo: "🐉 5.8 — Domando o Osso Extra",
        faculdade: "Estática 1 e 2 (EESC-USP), com o processo dos esforços (o método das forças) e o processo de Cross. Também Análise Estrutural II (UFSC) e Análise de Estruturas (UFRJ). A rótula plástica aparece em Introdução à Análise Limite (UFRGS).",
        leiaAntes: ["5.6", "5.1", "4.7"],
        calculadora: calc58,
        card: {
          subtitle: "Estruturas hiperestáticas: método das forças, Cross e a rótula plástica",
          desc: "Na runa 5.6 você viu que o osso extra dá segurança. Mas ele cobra um preço: com mais apoios do que o mínimo, as equações do equilíbrio (runa 5.1) não bastam para achar as reações. " +
            "Falta uma informação, e ela vem da deformação: a viga precisa continuar encostada em todos os apoios. Juntar o equilíbrio com essa condição é domar o osso extra, e há vários jeitos de fazer isso.",
          principal: "Em 1930, o engenheiro americano Hardy Cross publicou um jeito de calcular estruturas hiperestáticas à mão, sem resolver sistemas enormes de equações: prende-se cada nó, " +
            "solta-se um de cada vez e distribui-se o desequilíbrio, rodada após rodada, até tudo se acertar. O processo de Cross foi a ferramenta de cálculo dos prédios de concreto por décadas, " +
            "até a chegada dos computadores. Por que um método de 'acertar aos poucos' funciona tão bem?",
          secreta1: "A Rótula Que Salva: em 1914, o engenheiro húngaro Gábor Kazinczy testou vigas de aço engastadas e viu algo surpreendente: quando o aço de um ponto escoava, a viga não caía. " +
            "Aquele ponto virava uma rótula plástica, uma dobradiça que continua segurando o momento máximo, e o esforço extra ia para outras partes da viga. Só com mais rótulas a viga vira um mecanismo " +
            "e desaba. É o osso extra trabalhando até depois do limite!",
          secreta2: "O Método das Forças: o jeito mais antigo de domar o osso extra é tirar o apoio que sobra, calcular quanto a viga desceria sem ele e descobrir a força que ele precisa fazer " +
            "para empurrar a viga de volta até encostar. Repare num detalhe mágico: se a viga tem a mesma rigidez em todo o comprimento, o E·I aparece dos dois lados da conta e se cancela. " +
            "A reação do apoio do meio não depende do material!",
          dica: "💡 Numa viga contínua de dois vãos iguais, com carga uniforme, o momento no apoio do meio vale q·L² ÷ 8, o mesmo do meio de uma viga simples de vão L, só que puxando a parte de cima. " +
            "Por isso, nas vigas contínuas de concreto, a armadura sobre o apoio fica em cima!",
          desafio: "Na calculadora, com dois vãos de 5 m, aumente a carga até nascer a primeira rótula plástica. Anote a carga e continue aumentando até a viga desabar. " +
            "Quantos por cento a mais ela aguentou depois da primeira rótula? Agora troque entre o método das forças e o processo de Cross: o momento no apoio muda?",
          fechamento: "Quem doma o osso extra transforma a sobra em reserva.",
        },
        grimorio: [
          ["5.8", "Como se calcula uma estrutura hiperestática?", "como resolver uma viga continua|metodo das forcas",
            "hiperestatica calcular resolver metodo forcas continua",
            "Juntando o equilíbrio com a deformação. No método das forças, tira-se o apoio que sobra, calcula-se quanto a viga desceria sem ele e acha-se a força que ele precisa fazer para a viga voltar a encostar."],
          ["5.8", "O que é o processo de Cross?", "metodo de cross|hardy cross|distribuicao de momentos",
            "cross hardy distribuicao processo",
            "É um jeito de calcular estruturas hiperestáticas à mão, publicado por Hardy Cross em 1930: prende-se cada nó, solta-se um de cada vez e distribui-se o desequilíbrio entre as barras, rodada após rodada, até tudo se acertar."],
          ["5.8", "O que é rótula plástica?", "analise limite|viga de aco que escoa e nao cai",
            "rotula plastica limite kazinczy escoa mecanismo",
            "É o ponto de uma viga de aço que escoou e virou uma dobradiça que continua segurando o momento máximo. Numa estrutura hiperestática, a viga não cai na primeira rótula: o esforço vai para outras partes, e ela só desaba quando vira um mecanismo. Kazinczy viu isso em 1914."],
          ["5.8", "Por que a armadura fica em cima no apoio da viga contínua?", "momento negativo|armadura negativa",
            "apoio continua negativo cima armadura",
            "Porque no apoio do meio de uma viga contínua o momento puxa a parte de cima: com dois vãos iguais e carga uniforme, ele vale q·L² ÷ 8. Como o concreto é fraco quando puxado, o aço vai onde a viga é puxada."],
        ],
      },
    ],
  });
})();
