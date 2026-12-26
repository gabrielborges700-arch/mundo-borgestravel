/**
 * etapa-5.js — RUNAS DE CÁLCULO, ETAPA 5: VENTO E DINÂMICA
 *
 *   2.7  O Vento Tem Número          (Condado de MecTec)
 *        a força do vento num prédio (NBR 6123)
 *   2.8  Por Que a Ponte Balança     (Condado de MecTec)
 *        a frequência natural de uma passarela e a ressonância (NBR 6118)
 *
 * Quem põe as runas no jogo é o motor (js/calculo/motor.js), que carrega
 * antes deste arquivo. As calculadoras são feitas do mesmo jeito das outras
 * etapas (veja o cabeçalho da etapa-1.js): calcNN só liga as partes montar,
 * conta, desenhar, mostrador, passos e julgar, na ordem do roteiro escrito
 * acima dela.
 *
 * MAPA DO ARQUIVO (procure pelos títulos "// ---------- ... ----------"):
 *   2.7 — O Vento Tem Número        o terreno, as setas do vento no prédio e
 *                                   as barras do mesmo prédio em cada terreno
 *   2.8 — Por Que a Ponte Balança   a passarela que balança, a seção em T e a
 *                                   curva da ressonância
 *   Os textos, as fichas e as perguntas do Grimório
 *
 * Tirar a linha deste arquivo no index.html desfaz só esta etapa.
 */
(function () {
  "use strict";
  if (typeof runasCalculo === "undefined") return;

  var F = runasCalculo.formato, n = F.n, s3 = F.s3, curto = F.curto, d1 = F.d1;
  var LARANJA = "#c75b12", VERDE = "#4f8a3b";

  // ---------- 2.7 — O Vento Tem Número ----------
  // NBR 6123, com a tabela de 1988 para o fator S2. A velocidade básica V0 é
  // uma rajada de 3 s, a 10 m de altura, em campo aberto e plano, que só é
  // passada uma vez a cada 50 anos, em média. Ela é corrigida pelo relevo
  // (S1 = 1: terreno plano), pelo terreno e pela altura (S2) e pela
  // importância da construção (S3): Vk = V0·S1·S2·S3, e q = 0,613·Vk² (N/m²).
  // O prédio tem planta quadrada de 20 × 20 m e Ca = 1,3 (um valor típico).
  var TERRENO27 = {   // b e p para as classes A, B e C (rajadas de 3, 5 e 10 s)
    1: { b: [1.10, 1.11, 1.12], p: [0.06, 0.065, 0.07], nome: "I — beira de mar, lago ou rio largo" },
    2: { b: [1.00, 1.00, 1.00], p: [0.085, 0.09, 0.10], nome: "II — campo aberto, poucas árvores" },
    3: { b: [0.94, 0.94, 0.93], p: [0.10, 0.105, 0.115], nome: "III — sítios e subúrbio de casas baixas" },
    4: { b: [0.86, 0.85, 0.84], p: [0.12, 0.125, 0.135], nome: "IV — bairro cheio de casas e prédios baixos" },
    5: { b: [0.74, 0.73, 0.71], p: [0.15, 0.16, 0.175], nome: "V — centro de cidade grande" },
  };
  var FR27 = [1.00, 0.98, 0.95];                    // o fator de rajada (da categoria II)
  var CLASSE27 = ["A", "B", "C"], RAJADA27 = [3, 5, 10];   // a rajada de cada classe, em segundos
  var USO27 = {   // o fator S3 (grupos 1, 2 e 3 da norma)
    hospital: { s3: 1.10, nome: "hospital" },
    moradia: { s3: 1.00, nome: "casa, prédio ou escritório" },
    galpao: { s3: 0.95, nome: "galpão ou silo" },
  };
  var LARG27 = 20, CA27 = 1.3;   // a largura da fachada (m) e o coeficiente de arrasto
  var LIM27 = 1.2;               // kN/m²: o projeto-padrão da missão (um exemplo)
  var ROMANO = ["", "I", "II", "III", "IV", "V"];
  // O expoente p com até 3 casas, sem zeros sobrando: 0,1 · 0,105 · 0,06
  function expoente27(p) { return n(p, 3).replace(/0+$/, ""); }

  // Roteiro: montar27 → a cada mudança: lê o vento da região, o terreno, a
  // altura e o uso → conta27 → desenhar27 (terreno27, setas27, predio27 e
  // barras27) → mostrador27 e passos27 → julgar27 (o veredito e a missão).
  function calc27(painel, K) {
    var tela = montar27(painel, K);
    K.aoMudar(tela.m, function () {
      var v = { V0: Number(tela.v0.value), cat: Number(tela.cat.value), H: Number(tela.altura.value), uso: tela.uso.valor() };
      var r = conta27(v);
      desenhar27(K, tela, v, r);
      K.mostrar(tela.m, mostrador27(v, r));
      tela.conta.mostrar(passos27(v, r));
      julgar27(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar27(painel, K) {
    var m = K.moldura(painel, {
      id: "2.7", larg: 600, alt: 280,
      prancha: ["XLI", "Do vento do mapa, do terreno que o freia e da força que chega à fachada"],
      intro: "Um prédio de planta quadrada, com 20 m de lado, enfrenta a maior tempestade que a norma espera para a região. " +
        "Escolha o vento da região, o terreno em volta, a altura e o uso, e a calculadora faz a conta da NBR 6123: o vento no topo, a pressão, a força e o momento na base. " +
        "As barras mostram o mesmo prédio em cada terreno, comparado com um projeto-padrão calculado para 1,2 kN/m² no topo.",
      missao: "um projeto-padrão de hospital foi calculado para 1,2 kN/m² no topo. Numa região com V0 = 40 m/s, ache um terreno onde ele serve com pelo menos 40 m de altura.",
      nota: "A conta é a da NBR 6123, com a tabela de 1988 para o fator S2: terreno plano (S1 = 1), planta de 20 × 20 m e coeficiente de arrasto Ca = 1,3, um valor típico para prédios assim. " +
        "O limite de 1,2 kN/m² do projeto-padrão é só um exemplo, para a missão. A norma ainda tem os coeficientes de pressão de cada parte da fachada, o vento enviesado, a vizinhança e, para prédios flexíveis, o cálculo dinâmico.",
    });
    var tela = { m: m };
    tela.v0 = K.slider(m, { id: "rc27-v0", rotulo: "Vento da região (V0)", nome: "Velocidade básica do vento na região, em metros por segundo",
      min: 30, max: 50, passo: 1, valor: 40, texto: function (v) { return n(v) + " m/s (" + n(v * 3.6) + " km/h)"; } });
    tela.cat = K.slider(m, { id: "rc27-cat", rotulo: "Terreno em volta", nome: "Categoria do terreno em volta, de 1 a 5",
      min: 1, max: 5, passo: 1, valor: 3, texto: function (v) { return TERRENO27[v].nome; } });
    tela.altura = K.slider(m, { id: "rc27-h", rotulo: "Altura do prédio (H)", nome: "Altura do prédio, em metros",
      min: 5, max: 80, passo: 5, valor: 30, texto: function (v) { return n(v) + " m (uns " + n(Math.max(1, Math.round(v / 3))) + " andares)"; } });
    tela.uso = K.escolha(m, { id: "rc27-uso", nome: "Uso do prédio", valor: "moradia",
      opcoes: [["hospital", "Hospital"], ["moradia", "Casa, prédio ou escritório"], ["galpao", "Galpão ou silo"]] });
    tela.conta = K.passos(m);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["2.7"] && PV.calculos["2.7"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo.js)
    return tela;
  }

  // A classe vem da maior medida da fachada: até 20 m é A, até 50 m é B e,
  // passando disso, C. Rajada curta é pequena e não pega um prédio grande
  // inteiro de uma vez; por isso, quanto maior o prédio, mais longa a rajada.
  function classe27(H) { var d = Math.max(H, LARG27); return d <= 20 ? 0 : d <= 50 ? 1 : 2; }
  function s2_27(r, z) { return r.b * r.fr * Math.pow(z / 10, r.p); }
  function vk27(v, r, z) { return v.V0 * s2_27(r, z) * r.s3; }   // S1 = 1

  // A conta da norma no topo, e depois a força e o momento: a soma de todas
  // as faixas da fachada, cada uma com o seu q (que cresce com a altura).
  // Como q vai com (z/10)^(2p), a soma sai exata: q médio = q do topo ÷ (2p + 1).
  function conta27(v) {
    var t = TERRENO27[v.cat], r = { c: classe27(v.H) };
    r.b = t.b[r.c]; r.p = t.p[r.c]; r.fr = FR27[r.c];
    r.s3 = USO27[v.uso].s3;
    r.S2 = s2_27(r, v.H);
    r.Vk = vk27(v, r, v.H);
    r.q = 0.613 * r.Vk * r.Vk / 1000;               // kN/m²
    r.qm = r.q / (2 * r.p + 1);                      // a média na fachada
    r.F = CA27 * LARG27 * v.H * r.qm;                // kN
    r.zF = v.H * (2 * r.p + 1) / (2 * r.p + 2);      // a altura em que a força toda age
    r.M = r.F * r.zF;                                // kN·m
    r.passa = r.q <= LIM27 + 1e-9;
    return r;
  }

  function desenhar27(K, tela, v, r) {
    tela.g.innerHTML = "";
    terreno27(K, tela.g, v.cat);
    setas27(K, tela.g, v, r);
    predio27(K, tela.g, v, r);
    barras27(K, tela.g, v);
  }

  // O chão e, à esquerda (de onde vem o vento), o terreno da categoria, em
  // silhueta atrás das setas: água, campo, casas baixas, bairro ou prédios altos
  var Y27 = 246, ESC27 = 2.4, XP0 = 196, XP1 = 244, ESCV27 = 2;   // o chão, px por metro, o prédio, px por m/s
  function y27(z) { return Y27 - z * ESC27; }
  function terreno27(K, g, cat) {
    K.el("rect", { x: 14, y: Y27, width: 286, height: 40, class: "sv-chao" }, g);
    if (cat === 1) agua27(K, g);
    else if (cat === 2) capim27(K, g);
    else if (cat === 3) sitios27(K, g);
    else blocos27(K, g, cat === 4 ? [14, 22, 12, 26, 16, 20, 12, 24] : [48, 70, 56, 84, 62, 76], cat === 4 ? 16 : 22);
    K.el("line", { x1: 14, y1: Y27, x2: 300, y2: Y27, class: "sv-linha-chao" }, g);
  }
  function agua27(K, g) {
    var CIANO = K.cores.CIANO;
    K.el("rect", { x: 14, y: Y27, width: 168, height: 40, fill: CIANO, opacity: 0.3 }, g);
    for (var i = 0; i < 6; i++) {
      K.el("path", { d: "M" + (22 + i * 26) + " " + (Y27 - 3) + "q6.5 -5 13 0t13 0", fill: "none", stroke: CIANO, "stroke-width": 1.6 }, g);
    }
  }
  function capim27(K, g) {
    for (var x = 22; x < 180; x += 12) {
      K.el("path", { d: "M" + x + " " + Y27 + "l2 -6l2 6l2 -5", fill: "none", stroke: VERDE, "stroke-width": 1.2 }, g);
    }
  }
  function sitios27(K, g) {
    [30, 92, 150].forEach(function (x) {   // casinhas de uns 3 m, com telhado
      K.el("path", { d: "M" + x + " " + Y27 + "v-9h18v9z", class: "sv-torre", opacity: 0.8 }, g);
      K.el("path", { d: "M" + (x - 2) + " " + (Y27 - 9) + "l11 -7l11 7z", class: "sv-torre", opacity: 0.8 }, g);
    });
    [64, 124].forEach(function (x) {       // árvores
      K.el("line", { x1: x, y1: Y27, x2: x, y2: Y27 - 10, stroke: K.cores.TINTA, "stroke-width": 1.4, opacity: 0.6 }, g);
      K.el("circle", { cx: x, cy: Y27 - 16, r: 8, class: "sv-morro" }, g);
    });
  }
  function blocos27(K, g, alturas, larg) {
    var x = 22;
    alturas.forEach(function (h) {
      K.el("rect", { x: x, y: Y27 - h, width: larg, height: h, class: "sv-torre", opacity: 0.55 }, g);
      x += larg + 4;
    });
  }

  // As setas do vento, de 5 em 5 m até 80 m: o comprimento é a velocidade
  // naquela altura (Vk). Acima do prédio o vento passa direto (setas claras).
  // A linha que liga as caudas é o perfil do vento.
  function setas27(K, g, v, r) {
    var xf = XP0 - 3, pts = [];
    for (var z = 0; z <= 80; z += 2.5) pts.push(d1(xf - vk27(v, r, z) * ESCV27) + " " + d1(y27(z)));
    K.el("path", { d: "M" + pts.join("L"), fill: "none", stroke: LARANJA, "stroke-width": 1.3, opacity: 0.8 }, g);
    for (z = 5; z <= 80; z += 5) {
      var s = K.seta(g, d1(xf - vk27(v, r, z) * ESCV27), d1(y27(z)), xf, d1(y27(z)), LARANJA, 1.5);
      if (z > v.H) s.setAttribute("opacity", "0.35");
    }
  }

  // O prédio em escala, com os andares de 3 em 3 m (e a placa, se for
  // hospital); dentro, a força resultante na altura em que ela age; em cima,
  // o vento e a pressão que a norma dá para o topo
  function predio27(K, g, v, r) {
    var TINTA = K.cores.TINTA, yt = y27(v.H), xm = (XP0 + XP1) / 2;
    K.el("rect", { x: XP0, y: d1(yt), width: XP1 - XP0, height: d1(v.H * ESC27), class: "sv-torre" }, g);
    for (var z = 3; z < v.H - 0.5; z += 3) K.el("line", { x1: XP0, y1: d1(y27(z)), x2: XP1, y2: d1(y27(z)), class: "sv-torre-andares" }, g);
    if (v.uso === "hospital" && v.H >= 15) {
      K.el("circle", { cx: xm, cy: d1(yt + 12), r: 7.5, class: "sv-janelas" }, g);
      K.texto(g, xm, d1(yt + 16), "H", { class: "sv-texto sv-numero", "text-anchor": "middle", "font-weight": 700 });
    }
    var yF = d1(y27(r.zF));
    K.seta(g, XP0 + 5, yF, XP1 - 5, yF, TINTA, 2.2);
    if (v.H >= 15) K.texto(g, XP1 + 7, yF + 4, "F = " + n(r.F) + " kN", { class: "sv-texto sv-numero" });
    K.texto(g, xm, d1(yt - 22), "q = " + n(r.q, 2) + " kN/m²", { class: "sv-valor rc-halo", "text-anchor": "middle" });
    K.texto(g, xm, d1(yt - 8), "Vk = " + n(r.Vk, 1) + " m/s", { class: "sv-texto sv-numero rc-halo", "text-anchor": "middle" });
  }

  // As barras: a pressão no topo deste mesmo prédio em cada um dos cinco
  // terrenos (o escolhido em laranja), e o limite do projeto-padrão em vermelho
  var GX0_27 = 372, GX1_27 = 576, GY0_27 = 228, ESCQ27 = 50;   // 3 kN/m² = 150 px
  function gy27(q) { return GY0_27 - Math.min(q, 3) * ESCQ27; }
  function xBarra27(c) { return 396 + (c - 1) * 40; }
  function barras27(K, g, v) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO, qs = [];
    eixos27(K, g);
    for (var c = 1; c <= 5; c++) {
      qs[c] = conta27(Object.assign({}, v, { cat: c })).q;
      var barra = { x: xBarra27(c) - 13, y: d1(gy27(qs[c])), width: 26, height: d1(GY0_27 - gy27(qs[c])) };
      if (c === v.cat) K.el("rect", Object.assign(barra, { fill: LARANJA, stroke: TINTA, "stroke-width": 1.4 }), g);
      else K.el("rect", Object.assign(barra, { class: "sv-torre" }), g);
    }
    K.el("line", { x1: GX0_27, y1: gy27(LIM27), x2: GX1_27, y2: gy27(LIM27), stroke: VERMELHO, "stroke-width": 1.8, "stroke-dasharray": "6 4" }, g);
    // os valores e os nomes vêm por último, com contorno claro, para a linha não cortar os números
    for (c = 1; c <= 5; c++) {
      var cls = c === v.cat ? "sv-valor" : "sv-texto sv-numero";
      K.texto(g, xBarra27(c), d1(gy27(qs[c]) - 6), n(qs[c], 2), { class: cls + " rc-halo", "text-anchor": "middle" });
      K.texto(g, xBarra27(c), GY0_27 + 16, ROMANO[c], { class: cls, "text-anchor": "middle" });
    }
  }
  // O título, a legenda do limite, os eixos (kN/m² à esquerda) e o nome embaixo
  function eixos27(K, g) {
    var TINTA = K.cores.TINTA, VERMELHO = K.cores.VERMELHO;
    K.texto(g, 474, 26, "q no topo, em cada terreno", { class: "sv-texto", "text-anchor": "middle" });
    K.el("line", { x1: 398, y1: 44, x2: 420, y2: 44, stroke: VERMELHO, "stroke-width": 1.8, "stroke-dasharray": "6 4" }, g);
    K.texto(g, 425, 48, "projeto-padrão: 1,2 kN/m²", { class: "sv-texto sv-numero" });
    K.el("line", { x1: GX0_27, y1: GY0_27, x2: GX1_27, y2: GY0_27, stroke: TINTA, "stroke-width": 1.4 }, g);
    K.el("line", { x1: GX0_27, y1: GY0_27, x2: GX0_27, y2: gy27(3) - 6, stroke: TINTA, "stroke-width": 1.4 }, g);
    [0, 1, 2, 3].forEach(function (q) {
      if (q > 0) K.el("line", { x1: GX0_27, y1: gy27(q), x2: GX1_27, y2: gy27(q), class: "sv-tracejado" }, g);
      K.texto(g, GX0_27 - 6, gy27(q) + 4, String(q), { class: "sv-texto sv-numero", "text-anchor": "end" });
    });
    K.texto(g, GX0_27 - 6, gy27(3) + 17, "kN/m²", { class: "sv-texto sv-numero", "text-anchor": "end" });   // a unidade, embaixo do 3
    K.texto(g, 476, GY0_27 + 33, "terreno (categoria)", { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }

  function mostrador27(v, r) {
    var linhas = [
      ["Vento no topo", "Vk = " + n(r.Vk, 1) + " m/s (" + n(r.Vk * 3.6) + " km/h)"],
      ["Pressão no topo", "q = " + n(r.q, 2) + " kN/m² (como " + n(r.q * 1000 / 9.81) + " kg em cada m²)"],
      ["Força do vento no prédio", "F = " + n(r.F) + " kN (o peso de " + n(r.F / 9.81) + " toneladas)"],
      ["Momento na base", "M = " + n(r.M) + " kN·m"],
    ];
    if (v.H >= 50) linhas.push("Prédio alto: se ele balançar mais devagar que uma vez por segundo (frequência abaixo de 1 Hz), a NBR 6123 pede também o cálculo dinâmico. Balanço e ritmo são o assunto da runa 2.8.");
    return linhas;
  }

  // A classe, o S2, o vento no topo, a pressão, a força (com o q médio) e o momento
  function passos27(v, r) {
    var cl = CLASSE27[r.c];
    return [
      { t: "A classe: a maior medida da fachada decide a duração da rajada. Rajada curta é pequena e não abraça um prédio grande de uma vez.",
        c: "maior medida = " + n(Math.max(v.H, LARG27)) + " m → <b>classe " + cl + "</b> (rajada de " + RAJADA27[r.c] + " s)" },
      { t: "O fator S2 junta o terreno e a altura. Na categoria " + ROMANO[v.cat] + ", classe " + cl + ", a tabela da norma dá b = " + n(r.b, 2) + ", p = " + expoente27(r.p) + " e Fr = " + n(r.fr, 2) + ".",
        c: "S2 = b × Fr × (z ÷ 10)<sup>p</sup> = " + n(r.b, 2) + " × " + n(r.fr, 2) + " × (" + n(v.H) + " ÷ 10)<sup>" + expoente27(r.p) + "</sup> = <b>" + n(r.S2, 3) + "</b>" },
      { t: "O vento no topo: o do mapa, corrigido pelo relevo (S1 = 1, terreno plano), pelo S2 e pela importância (S3 = " + n(r.s3, 2) + ", " + USO27[v.uso].nome + ").",
        c: "Vk = V0 × S1 × S2 × S3 = " + n(v.V0) + " × 1,00 × " + n(r.S2, 3) + " × " + n(r.s3, 2) + " = <b>" + n(r.Vk, 1) + " m/s</b>" },
      { t: "A pressão do vento, que vai com o quadrado da velocidade:",
        c: "q = 0,613 × Vk² = 0,613 × " + n(r.Vk, 1) + "² = " + n(r.q * 1000) + " N/m² = <b>" + n(r.q, 2) + " kN/m²</b>" },
      { t: "A força: o q cresce com a altura, então entra a média dele na fachada de 20 m, vezes o Ca = 1,3, que junta o empurrão na frente e a sucção atrás.",
        c: "F = Ca × área × q médio = 1,3 × " + n(LARG27 * v.H) + " m² × " + n(r.qm, 3) + " kN/m² = <b>" + n(r.F) + " kN</b>" },
      { t: "O momento na base: é como se a força toda empurrasse a " + n(r.zF, 1) + " m do chão (um pouco acima do meio, porque lá em cima venta mais).",
        c: "M = " + n(r.F) + " × " + n(r.zF, 1) + " = <b>" + n(r.M) + " kN·m</b>" },
    ];
  }

  // O veredito (comparado com o projeto-padrão) e a missão: o hospital de 40 m
  function julgar27(K, tela, v, r) {
    var m = tela.m, qt = n(r.q, 2) + " kN/m²";
    if (!r.passa) K.veredito(m, "perigo", "O projeto-padrão não serve aqui: no topo, o vento empurra " + qt + ", e ele foi calculado para 1,2. Seria preciso reforçar a estrutura e a fachada, ou construir num lugar mais protegido.");
    else if (r.q > 1.0) K.veredito(m, "alerta", "Serve, mas no limite: " + qt + " no topo, pertinho do 1,2 do projeto-padrão.");
    else K.veredito(m, "ok", "Serve com folga: " + qt + " no topo, abaixo do 1,2 do projeto-padrão.");

    if (v.uso === "hospital" && v.V0 === 40 && v.H >= 40 && r.passa) {
      K.cumprir(m, "Achou! No terreno " + ROMANO[v.cat] + ", o hospital de " + n(v.H) + " m leva " + qt + " no topo: as construções em volta freiam o vento. À beira-mar, com esse mesmo vento, nem um hospital de 5 m caberia no projeto-padrão.");
    }
  }

  // ---------- 2.8 — Por Que a Ponte Balança ----------
  // Uma passarela de concreto armado (C30, E ≈ 30 GPa), biapoiada, com seção
  // em T: a mesa (o piso) de 2,5 × 0,15 m e a alma de 0,40 m × (h − 0,15).
  // Massa: o concreto (2.500 kg/m³) mais 150 kg/m de piso e guarda-corpo.
  // Amortecimento: cerca de 1,3% no concreto armado; com o amortecedor, a
  // ponte é contada como se tivesse 5% (uma conta simplificada).
  // A regra da NBR 6118 (item 23.3, tabela 23.1): f > 1,2 × 4,5 Hz = 5,4 Hz.
  var E28 = 30e9, RHO28 = 2500, EXTRA28 = 150;      // Pa, kg/m³, kg/m
  var MESA_B = 2.5, MESA_T = 0.15, ALMA_B = 0.40;    // m
  var ZETA28 = 0.013, ZETA_AMORT = 0.05;
  var LIM28 = 1.2 * 4.5;                             // Hz
  var RESSOA28 = 12;   // a partir de quantas vezes o balanço ampliado conta como ressonância

  // Roteiro: montar28 → a cada mudança: lê o vão, a altura da viga, o ritmo
  // dos passos, o pilar e o amortecedor → conta28 → desenhar28 (passarela28,
  // secaoT28 e curva28) → mostrador28 e passos28 → julgar28 (o veredito e a missão).
  function calc28(painel, K) {
    var tela = montar28(painel, K);
    K.aoMudar(tela.m, function () {
      var v = { L: Number(tela.vao.value), h: Number(tela.altura.value), fp: Number(tela.passo.value),
        pilar: tela.pilar.ligado(), amort: tela.amort.ligado() };
      var r = conta28(v);
      desenhar28(K, tela, v, r);
      K.mostrar(tela.m, mostrador28(v, r));
      tela.conta.mostrar(passos28(v, r));
      julgar28(K, tela, v, r);
      if (tela.vivo) tela.vivo(v, r);
    });
  }

  function montar28(painel, K) {
    var m = K.moldura(painel, {
      id: "2.8", larg: 600, alt: 280,
      prancha: ["XLII", "Da passarela que balança, do ritmo dos passos e da conta que foge da ressonância"],
      intro: "Uma passarela de concreto vence um vão, e gente anda em cima. Toda estrutura tem um ritmo natural de balanço; se os passos baterem nesse ritmo, cada passada soma no balanço: é a ressonância. " +
        "Escolha o vão, a altura da viga, o ritmo dos passos, um pilar no meio e um amortecedor, e veja no gráfico quanto o balanço cresce.",
      missao: "a travessia tem 30 m. Deixe a passarela dentro da regra da NBR 6118 (f > 5,4 Hz) sem encurtar a travessia.",
      nota: "A passarela é de concreto armado (C30, E ≈ 30 GPa), com seção em T e 150 kg/m de piso e guarda-corpo. A frequência é a da viga biapoiada (com o pilar, cada tramo balança como uma). " +
        "O amortecimento do concreto armado é de cerca de 1,3%; o amortecedor entra de forma simplificada, como se a ponte passasse a ter 5%. A regra f > 5,4 Hz é a da NBR 6118 para passarelas; quando ela não dá, faz-se uma análise dinâmica mais completa.",
    });
    var tela = { m: m };
    tela.vao = K.slider(m, { id: "rc28-vao", rotulo: "Vão da passarela (L)", nome: "Vão da passarela, em metros",
      min: 10, max: 40, passo: 1, valor: 30, texto: function (v) { return n(v) + " m"; } });
    tela.altura = K.slider(m, { id: "rc28-h", rotulo: "Altura da viga (h)", nome: "Altura da viga em T, em metros",
      min: 0.5, max: 2.5, passo: 0.1, valor: 1, texto: function (v) { return n(v, 1) + " m"; } });
    tela.passo = K.slider(m, { id: "rc28-passo", rotulo: "Ritmo dos passos (fp)", nome: "Ritmo dos passos, em passos por segundo",
      min: 1, max: 3.5, passo: 0.05, valor: 2, texto: function (v) { return n(v, 2) + " Hz (" + jeitoDeAndar28(v) + ")"; } });
    tela.pilar = K.chave(m, { id: "rc28-pilar", rotulo: "Pilar no meio do vão" });
    tela.amort = K.chave(m, { id: "rc28-amort", rotulo: "Amortecedor" });
    tela.conta = K.passos(m);
    tela.g = K.el("g", null, m.svg);
    tela.vivo = window.PV && PV.calculos["2.8"] && PV.calculos["2.8"](m, tela); // a obra de verdade, em cima do gráfico (vivos/calculo.js)
    return tela;
  }
  // O nome do ritmo: andando, a gente dá de 1,6 a 2,4 passos por segundo
  function jeitoDeAndar28(fp) {
    if (fp < 1.6) return "andar bem devagar";
    if (fp <= 2.4) return "andar";
    if (fp <= 2.7) return "andar bem rápido";
    return "correr";
  }

  // A seção em T: a área, o centro (de baixo para cima), a inércia (cada
  // retângulo em torno do próprio centro mais área × distância², o teorema de
  // Steiner) e a massa de cada metro
  function secao28(h) {
    var A1 = MESA_B * MESA_T, y1 = h - MESA_T / 2, A2 = ALMA_B * (h - MESA_T), y2 = (h - MESA_T) / 2;
    var s = { A: A1 + A2 };
    s.yc = (A1 * y1 + A2 * y2) / s.A;
    s.I = MESA_B * Math.pow(MESA_T, 3) / 12 + A1 * Math.pow(y1 - s.yc, 2) +
      ALMA_B * Math.pow(h - MESA_T, 3) / 12 + A2 * Math.pow(y2 - s.yc, 2);   // m⁴
    s.m = s.A * RHO28 + EXTRA28;                                             // kg/m
    return s;
  }
  // As vezes com 1 casa (ou 2, abaixo de 1: a ponte quase nem sente o empurrão)
  function vezes28(D) { return n(D, D < 0.995 ? 2 : 1); }
  // Quantas vezes o balanço é ampliado por um empurrão de ritmo fe
  function amplia28(fe, f, zeta) { var r = fe / f; return 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * zeta * r, 2)); }

  // A frequência natural do tramo (viga biapoiada) e o balanço ampliado pelo
  // passo e pelo eco dele (a 2ª harmônica, no dobro do ritmo)
  function conta28(v) {
    var r = secao28(v.h);
    r.Ls = v.pilar ? v.L / 2 : v.L;
    r.raiz = Math.sqrt(E28 * r.I / r.m);       // m²/s
    r.f = Math.PI / (2 * r.Ls * r.Ls) * r.raiz;
    r.zeta = v.amort ? ZETA_AMORT : ZETA28;
    r.r1 = v.fp / r.f;
    r.D1 = amplia28(v.fp, r.f, r.zeta);
    r.D2 = amplia28(2 * v.fp, r.f, r.zeta);
    r.pico = 1 / (2 * r.zeta);                 // o balanço ampliado na ressonância exata
    r.passa = r.f > LIM28;
    r.ressoa = r.D1 >= RESSOA28;
    r.segurado = !r.ressoa && r.D1 >= r.pico / 2;   // no ritmo, mas o amortecedor segura o pico abaixo de 12
    r.eco = !r.ressoa && r.D2 >= RESSOA28;
    return r;
  }

  function desenhar28(K, tela, v, r) {
    tela.g.innerHTML = "";
    passarela28(K, tela.g, v, r);
    secaoT28(K, tela.g, v, r);
    curva28(K, tela.g, v, r);
  }

  // A passarela de lado: os encontros, o pilar do meio (se houver), três
  // pessoas andando e, tracejado, até onde o piso sobe e desce: uma onda no
  // vão inteiro ou, com o pilar, uma para cada lado (um sobe, o outro desce).
  // O balanço desenhado cresce com o passo ou com o eco (que empurra uns 4 vezes mais fraco).
  var XA28 = 40, XB28 = 290, YP28 = 94, YG28 = 152;   // as pontas, o piso e o chão
  function passarela28(K, g, v, r) {
    var XM = (XA28 + XB28) / 2, yApoio = YP28 + 6;
    K.el("rect", { x: 14, y: YG28, width: 292, height: 12, class: "sv-chao" }, g);
    K.el("line", { x1: 14, y1: YG28, x2: 306, y2: YG28, class: "sv-linha-chao" }, g);
    K.el("rect", { x: XA28 - 18, y: yApoio + 18, width: 36, height: YG28 - yApoio - 18, class: "sv-pedra" }, g);
    K.el("rect", { x: XB28 - 18, y: d1(yApoio + 25.2), width: 36, height: d1(YG28 - yApoio - 25.2), class: "sv-pedra" }, g);
    if (v.pilar) {
      K.el("rect", { x: XM - 6, y: yApoio + 18, width: 12, height: YG28 - yApoio - 18, class: "sv-pedra" }, g);
      K.apoio(g, XM, yApoio, false);
    }
    K.apoio(g, XA28, yApoio, false);
    K.apoio(g, XB28, yApoio, true);
    K.el("rect", { x: XA28 - 8, y: YP28, width: XB28 - XA28 + 16, height: 6, class: "sv-pedra" }, g);
    balanco28(K, g, v, r);
    [0.25, 0.5, 0.75].forEach(function (t) { pessoa28(K, g, XA28 + t * (XB28 - XA28), YP28); });
    K.cota(g, XA28, 40, XB28, 40);
    K.texto(g, XM, 33, "L = " + n(v.L) + " m" + (v.pilar ? " (2 tramos de " + curto(v.L / 2) + " m)" : ""), { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }
  function balanco28(K, g, v, r) {
    var B = Math.max(r.D1, r.D2 / 4), A = 24 * (1 - Math.exp(-B / 10)), ondas = v.pilar ? 2 : 1;
    [-1, 1].forEach(function (lado) {
      var pts = [];
      for (var i = 0; i <= 40; i++) {
        var t = i / 40;
        pts.push(d1(XA28 + t * (XB28 - XA28)) + " " + d1(YP28 + 3 + lado * A * Math.sin(ondas * Math.PI * t)));
      }
      K.el("path", { d: "M" + pts.join("L"), class: "sv-tracejado sv-tracejado-forte" }, g);
    });
  }
  // Uma pessoa andando, de pé no ponto (x, y)
  function pessoa28(K, g, x, y) {
    var TINTA = K.cores.TINTA;
    K.el("circle", { cx: d1(x), cy: y - 21, r: 3.6, fill: TINTA }, g);
    K.el("path", { d: "M" + d1(x) + " " + (y - 17) + "v9M" + d1(x - 4.5) + " " + y + "L" + d1(x) + " " + (y - 8) + "L" + d1(x + 4.5) + " " + y +
      "M" + d1(x - 5) + " " + (y - 10) + "L" + d1(x) + " " + (y - 15) + "L" + d1(x + 5) + " " + (y - 10),
      fill: "none", stroke: TINTA, "stroke-width": 1.5, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  }

  // A seção em T em escala (1 m = 32 px) com a altura h, e ao lado a
  // frequência natural que sai dela
  var SX28 = 92, SY28 = 188, ESC28 = 32;
  function secaoT28(K, g, v, r) {
    var w = MESA_B * ESC28, t = MESA_T * ESC28, wa = ALMA_B * ESC28, ha = (v.h - MESA_T) * ESC28, yb = SY28 + t + ha;
    K.texto(g, SX28, SY28 - 10, "a seção", { class: "sv-rotulo", "text-anchor": "middle" });
    K.el("path", { d: "M" + d1(SX28 - w / 2) + " " + SY28 + "h" + d1(w) + "v" + d1(t) + "h" + d1(-(w - wa) / 2) + "v" + d1(ha) +
      "h" + d1(-wa) + "v" + d1(-ha) + "h" + d1(-(w - wa) / 2) + "z", class: "sv-pedra" }, g);
    K.cota(g, SX28 + w / 2 + 10, SY28, SX28 + w / 2 + 10, d1(yb));
    K.texto(g, SX28 + w / 2 + 16, d1((SY28 + yb) / 2 + 4), "h = " + n(v.h, 1) + " m", { class: "sv-texto sv-numero" });
    K.texto(g, 246, 206, "f = " + n(r.f, 2) + " Hz", { class: "sv-valor", "text-anchor": "middle" });
    K.texto(g, 246, 222, "o ritmo da ponte", { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }

  // O gráfico: quanto o balanço é ampliado (D) para cada ritmo de empurrão,
  // de 0 a 8 Hz. As faixas do andar e do eco, a zona da norma (depois de
  // 5,4 Hz), a curva da ponte (o pico fica na frequência natural) e os pontos
  // do passo e do eco
  var GX0_28 = 352, GX1_28 = 576, GY0_28 = 222, GY1_28 = 66, FMAX28 = 8, DMAX28 = 20;
  function gx28(f) { return GX0_28 + Math.min(f, FMAX28) / FMAX28 * (GX1_28 - GX0_28); }   // 28 px por Hz
  function gy28(D) { return GY0_28 - Math.min(D, DMAX28) / DMAX28 * (GY0_28 - GY1_28); }   // 7,8 px por vez
  function curva28(K, g, v, r) {
    faixas28(K, g);
    eixos28(K, g);
    linhaCurva28(K, g, v, r);
    pontos28(K, g, v, r);
  }
  function faixas28(K, g) {
    var faixa = function (f0, f1, cor, opac) {
      K.el("rect", { x: d1(gx28(f0)), y: GY1_28, width: d1(gx28(f1) - gx28(f0)), height: GY0_28 - GY1_28, fill: cor, opacity: opac }, g);
    };
    faixa(1.6, 2.4, LARANJA, 0.14);
    faixa(3.2, 4.8, LARANJA, 0.07);
    faixa(LIM28, FMAX28, VERDE, 0.12);
    K.el("line", { x1: d1(gx28(LIM28)), y1: GY0_28, x2: d1(gx28(LIM28)), y2: GY1_28, stroke: VERDE, "stroke-width": 1.8, "stroke-dasharray": "5 4" }, g);
    K.texto(g, d1(gx28(2)), GY0_28 + 30, "andar", { class: "sv-texto sv-numero sv-justo", "text-anchor": "middle" });
    K.texto(g, d1(gx28(4)), GY0_28 + 30, "eco do andar", { class: "sv-texto sv-numero sv-justo", "text-anchor": "middle" });
    K.texto(g, d1(gx28((LIM28 + FMAX28) / 2)), GY0_28 + 30, "norma", { class: "sv-texto sv-numero", "text-anchor": "middle" });
  }
  // Os eixos (o ritmo embaixo, em Hz; as vezes à esquerda), o título e a legenda
  function eixos28(K, g) {
    var TINTA = K.cores.TINTA;
    K.texto(g, 464, 26, "quanto o balanço cresce", { class: "sv-texto", "text-anchor": "middle" });
    K.el("circle", { cx: 404, cy: 42, r: 4.5, fill: LARANJA, stroke: TINTA, "stroke-width": 1.2 }, g);
    K.texto(g, 412, 46, "passo", { class: "sv-texto sv-numero" });
    K.el("circle", { cx: 456, cy: 42, r: 4, fill: "none", stroke: LARANJA, "stroke-width": 2 }, g);
    K.texto(g, 464, 46, "eco do passo", { class: "sv-texto sv-numero" });
    K.el("line", { x1: GX0_28, y1: GY0_28, x2: GX1_28, y2: GY0_28, stroke: TINTA, "stroke-width": 1.4 }, g);
    K.el("line", { x1: GX0_28, y1: GY0_28, x2: GX0_28, y2: GY1_28 - 6, stroke: TINTA, "stroke-width": 1.4 }, g);
    [0, 2, 4, 6, 8].forEach(function (f) {
      K.el("line", { x1: d1(gx28(f)), y1: GY0_28, x2: d1(gx28(f)), y2: GY0_28 + 4, stroke: TINTA, "stroke-width": 1.2 }, g);
      K.texto(g, d1(gx28(f)), GY0_28 + 15, f === 8 ? "8 Hz" : String(f), { class: "sv-texto sv-numero", "text-anchor": "middle" });
    });
    [0, 10, 20].forEach(function (D) {
      if (D > 0) K.el("line", { x1: GX0_28, y1: d1(gy28(D)), x2: GX1_28, y2: d1(gy28(D)), class: "sv-tracejado" }, g);
      K.texto(g, GX0_28 - 6, d1(gy28(D) + 4), String(D), { class: "sv-texto sv-numero", "text-anchor": "end" });
    });
    K.texto(g, GX0_28 - 6, GY1_28 + 17, "vezes", { class: "sv-texto sv-numero", "text-anchor": "end" });   // a unidade, embaixo do 20
  }
  // A curva D(ritmo) da ponte, cortada em 20 vezes. O pico ganha um rótulo,
  // menos quando o ponto do passo ou do eco já está em cima dele (o valor
  // aparece no ponto); se a frequência natural passa de 8 Hz, o pico fica
  // fora do gráfico, à direita
  function linhaCurva28(K, g, v, r) {
    var pts = [];
    for (var i = 0; i <= 400; i++) {
      var fe = i / 400 * FMAX28;
      pts.push(d1(gx28(fe)) + " " + d1(gy28(amplia28(fe, r.f, r.zeta))));
    }
    K.el("path", { d: "M" + pts.join("L"), fill: "none", stroke: K.cores.TINTA, "stroke-width": 2.2, "stroke-linejoin": "round" }, g);
    if (r.f > FMAX28) {
      K.texto(g, GX1_28, GY1_28 + 14, "pico em " + n(r.f, 1) + " Hz →", { class: "sv-texto sv-numero rc-halo", "text-anchor": "end" });
      return;
    }
    var x = d1(gx28(r.f)), ancora = x < GX0_28 + 40 ? "start" : x > GX1_28 - 40 ? "end" : "middle";
    K.el("line", { x1: x, y1: GY0_28, x2: x, y2: d1(gy28(r.pico)), class: "sv-tracejado" }, g);
    var perto = function (fe) { return Math.abs(gx28(fe) - x) < 36; };
    if (perto(v.fp) || perto(2 * v.fp)) return;
    K.texto(g, x, d1(gy28(r.pico) - 6), "pico: " + n(r.pico) + " vezes", { class: "sv-texto sv-numero rc-halo", "text-anchor": ancora });
  }
  // O ponto do passo (cheio, com o valor) e o do eco (vazado; o valor só
  // aparece quando ele empurra o balanço para cima de 2 vezes)
  function pontos28(K, g, v, r) {
    var TINTA = K.cores.TINTA;
    var xe = d1(gx28(2 * v.fp)), ye = d1(gy28(r.D2));
    K.el("circle", { cx: xe, cy: ye, r: 4.5, fill: "none", stroke: LARANJA, "stroke-width": 2 }, g);
    if (r.D2 >= 2) K.texto(g, xe + 8, ye + 14, vezes28(r.D2) + "×", { class: "sv-texto sv-numero rc-halo" });
    var x = d1(gx28(v.fp)), y = d1(gy28(r.D1)), direita = x > GX1_28 - 50;
    K.el("circle", { cx: x, cy: y, r: 5.5, fill: LARANJA, stroke: TINTA, "stroke-width": 1.4 }, g);
    K.texto(g, direita ? x - 9 : x + 9, y < GY1_28 + 24 ? y + 18 : y - 8, vezes28(r.D1) + "×", { class: "sv-valor rc-halo", "text-anchor": direita ? "end" : "start" });
  }

  function mostrador28(v, r) {
    return [
      ["Ritmo natural da ponte", "f = " + n(r.f, 2) + " Hz (" + n(r.f, 1) + " balanços por segundo)"],
      ["Ritmo dos passos", "fp = " + n(v.fp, 2) + " Hz · o eco do passo: " + n(2 * v.fp, 2) + " Hz"],
      ["Quanto o passo amplia o balanço", "D = " + vezes28(r.D1) + " vezes (o eco: " + vezes28(r.D2) + ")"],
      ["A regra da NBR 6118", "f > 5,4 Hz: " + (r.passa ? "passa ✔" : "não passa ✘")],
    ];
  }

  // A seção, a massa, o tramo, a frequência, a regra da norma e o balanço
  // ampliado pelo passo e pelo eco
  function passos28(v, r) {
    return [
      { t: "A seção em T: a mesa (o piso) de 2,5 × 0,15 m e a alma de 0,40 m. A inércia I mede quanto ela resiste a dobrar: a alma conta com a altura ao cubo.",
        c: "h = " + n(v.h, 1) + " m → A = " + n(r.A, 3) + " m² · I = " + s3(r.I) + " m⁴" },
      { t: "A massa de cada metro: o concreto (2.500 kg/m³) mais 150 kg/m de piso e guarda-corpo.",
        c: "m = " + n(r.A, 3) + " × 2.500 + 150 = <b>" + n(r.m) + " kg/m</b>" },
      { t: v.pilar ? "Com o pilar no meio, cada tramo tem a metade do vão e balança como uma viga biapoiada (um lado sobe enquanto o outro desce)." : "Sem pilar, o tramo que balança é o vão inteiro.",
        c: "Ls = " + (v.pilar ? n(v.L) + " ÷ 2 = " : "") + "<b>" + curto(r.Ls) + " m</b>" },
      { t: "A rigidez da viga (E·I, com o E do concreto C30: 30 GPa, ou 30 bilhões de N/m²) comparada com a massa: viga dura e leve balança rápido.",
        c: "√(E·I ÷ m) = √(30.000.000.000 × " + s3(r.I) + " ÷ " + n(r.m) + ") = " + n(r.raiz) + " m²/s" },
      { t: "A frequência natural da viga biapoiada: quantos balanços ela dá por segundo, sozinha.",
        c: "f = π ÷ (2 × Ls²) × √(E·I ÷ m) = π ÷ (2 × " + curto(r.Ls) + "²) × " + n(r.raiz) + " = <b>" + n(r.f, 2) + " Hz</b>" },
      { t: "A regra da NBR 6118 para passarelas: a frequência tem de passar de 1,2 × 4,5 Hz, para ficar longe do passo e do eco dele.",
        c: "f = " + n(r.f, 2) + " Hz " + (r.passa ? "> 5,4 Hz ✔" : "≤ 5,4 Hz ✘") },
      { t: "O passo: a razão entre os ritmos (r) e quantas vezes o balanço é ampliado (D). Quem segura o pico é o amortecimento, ζ = " + (v.amort ? "5% (com o amortecedor)" : "1,3% (o do concreto armado)") + ".",
        c: "r = " + n(v.fp, 2) + " ÷ " + n(r.f, 2) + " = " + n(r.r1, 2) + " → D = 1 ÷ √((1 − r²)² + (2·ζ·r)²) = <b>" + vezes28(r.D1) + " vezes</b>" },
      { t: "O eco do passo: cada passada também empurra no dobro do ritmo, mais fraco (cerca de 10% do peso da pessoa, contra uns 40% do passo).",
        c: "2 × " + n(v.fp, 2) + " = " + n(2 * v.fp, 2) + " Hz → D = <b>" + vezes28(r.D2) + " vezes</b>" },
    ];
  }

  // O veredito (aprovada, ressonância, ressonância segurada pelo amortecedor,
  // eco ou fora da regra) e a missão:
  // a travessia de 30 m dentro da regra
  function julgar28(K, tela, v, r) {
    var m = tela.m, ft = n(r.f, 2) + " Hz";
    if (r.passa) K.veredito(m, "ok", "Aprovada: a ponte balança a " + ft + ", acima dos 5,4 Hz da NBR 6118. Nem o passo nem o eco dele chegam perto desse ritmo.");
    else if (r.ressoa) K.veredito(m, "perigo", "Ressonância! O passo (" + n(v.fp, 2) + " Hz) bate no ritmo da ponte (" + ft + "): cada passada chega na hora certa, e o balanço fica " + n(r.D1) + " vezes maior." + (v.amort ? "" : " Um amortecedor seguraria o pico."));
    else if (r.segurado) K.veredito(m, "alerta", "O passo (" + n(v.fp, 2) + " Hz) bate no ritmo da ponte (" + ft + "), mas o amortecimento segura o balanço em " + n(r.D1) + " vezes (sem o amortecedor, seriam " + n(1 / (2 * ZETA28)) + "). A regra da norma, porém, olha a frequência: aqui, só uma análise dinâmica completa diria se a passarela fica confortável.");
    else if (r.eco) K.veredito(m, "alerta", "O eco do passo (" + n(2 * v.fp, 2) + " Hz) acerta o ritmo da ponte (" + ft + "). Ele empurra mais fraco que o passo, mas faz a ponte balançar: é por isso que a norma pede mais de 5,4 Hz.");
    else K.veredito(m, "alerta", "Fora da regra: a ponte balança a " + ft + ", abaixo dos 5,4 Hz da norma. Com este ritmo ela não entra em ressonância, mas outro jeito de andar pode acertar." + saida28(v));

    if (r.passa && v.L === 30) {
      K.cumprir(m, "Aprovada! " + (v.pilar ? "Com o pilar no meio, cada tramo ficou com 15 m e a frequência foi a " + ft + ". Dividir o vão por 2 multiplica a frequência por 4: contra o balanço, encurtar o tramo vale mais que engrossar a viga." : "A travessia de 30 m passou com " + ft + "."));
    }
  }
  // Uma pista para sair do "fora da regra"
  function saida28(v) {
    if (v.amort) return " O amortecedor segura o pico em 10 vezes, mas a regra olha a frequência: aqui, só uma análise dinâmica completa diria se a passarela fica confortável.";
    if (!v.pilar && v.h >= 2) return " Engrossar a viga ajuda pouco: experimente um pilar no meio do vão.";
    return "";
  }

  // ---------- Os textos, as fichas e as perguntas do Grimório ----------
  runasCalculo.registrar({
    etapa: 5,
    runas: [
      {
        id: "2.7", reino: "bloco2", titulo: "🪁 2.7 — O Vento Tem Número",
        faculdade: "Sistemas Estruturais (EESC-USP), que já traz o vento da NBR 6123 com as isopletas; Ações e Segurança nas Estruturas (UFSC); Estruturas de Concreto Armado II (UFRJ), em que o vento entra no projeto do edifício junto com a estabilidade global; e a optativa Ação do Vento nas Edificações (Poli-USP), com aerodinâmica, túnel de vento e a resposta dinâmica. Lá aparecem os coeficientes de pressão, que dizem onde a fachada é empurrada e onde é puxada.",
        leiaAntes: ["2.2", "2.4", "6.7"],
        calculadora: calc27,
        card: {
          subtitle: "Do mapa do vento à força na fachada: a conta da NBR 6123",
          desc: "Na runa 2.2, você viu que o vento empurra a fachada e puxa as quinas. Mas com quanta força? A NBR 6123 transforma o vento em números: o vento da região, o terreno em volta, a altura e a importância do prédio. " +
            "Aqui você faz essa conta e descobre por que o mesmo projeto não serve em qualquer lugar.",
          principal: "O vento da norma não é o de um dia qualquer: é uma rajada de 3 segundos tão forte que só aparece, em média, uma vez a cada 50 anos. No Brasil, essa velocidade básica (V0) vai de 30 a 50 m/s, conforme a região, e está desenhada num mapa de linhas, as isopletas. " +
            "Depois, três fatores ajustam o vento ao lugar: o relevo (S1), o terreno e a altura (S2) e a importância da construção (S3). No fim, a pressão: q = 0,613 × Vk². Repare no quadrado! " +
            "Se a velocidade do vento dobrar, a força dobra ou quadruplica?",
          secreta1: "O Vento Enviesado: em 1978, depois da pergunta de uma estudante de engenharia, o engenheiro William LeMessurier refez as contas do Citicorp Center, em Nova York, um arranha-céu de 59 andares apoiado em quatro pilares gigantes, um no meio de cada lado. " +
            "Ele descobriu que o vento batendo enviesado, pela quina, forçava muito mais algumas barras da estrutura, e que as ligações tinham sido parafusadas, e não soldadas como no projeto. " +
            "Durante semanas, soldadores reforçaram as ligações com chapas de aço à noite, depois que os escritórios esvaziavam, enquanto o furacão Ella se aproximava. Ele virou para o mar, e a história ficou em segredo até 1995.",
          secreta2: "As Torres que Caíram em Grupo: em 1º de novembro de 1965, na usina de Ferrybridge, na Inglaterra, três das oito torres de resfriamento, de concreto e com mais de 100 m de altura, desabaram num dia de vento forte. " +
            "Uma torre tinha sido testada sozinha no túnel de vento, mas lá elas ficavam juntas: o vento, espremido e agitado entre as torres da frente, chegou mais forte às de trás. " +
            "Desde então, os engenheiros olham a vizinhança: a NBR 6123 tem um anexo só para o efeito dos prédios vizinhos.",
          dica: "💡 O terreno é o freio do vento. Perto do chão, casas, árvores e prédios roubam a força dele; à beira-mar, nada o segura. Por isso, a mesma tempestade empurra o topo de um prédio de 30 m à beira-mar com quase o dobro da pressão que no centro de uma cidade grande. " +
            "E lembre do quadrado: 10% a mais de vento dão 21% a mais de força.",
          desafio: "Na calculadora, ponha um prédio de 30 m à beira-mar (terreno I) e depois no centro de uma cidade grande (terreno V): quantas vezes a força total do vento muda? " +
            "Depois, no terreno III, suba o V0 de 40 para 44 m/s, só 10% a mais: quanto a pressão no topo cresceu? Por que não foram só 10%?",
          fechamento: "O vento não se vê, mas se mede. Quem sabe os números dele constrói sem medo da tempestade.",
        },
        grimorio: [
          ["2.7", "Como se calcula a força do vento num prédio?", "calcular o vento|forca do vento no predio|pressao do vento|carga de vento|vento da norma",
            "calcular forca pressao vento norma carga",
            "Pela NBR 6123. Parte-se da velocidade básica do lugar (V0, do mapa de isopletas) e corrige-se pelo relevo (S1), pelo terreno e pela altura (S2) e pela importância da construção (S3): Vk = V0·S1·S2·S3. A pressão é q = 0,613·Vk², em N/m², e a força é F = Ca·q·A, em que Ca depende da forma do prédio e A é a área da fachada."],
          ["2.7", "O que é a velocidade básica do vento?", "mapa do vento|isopletas|velocidade do vento da regiao|vento de projeto",
            "isopletas isopleta basica mapa velocidade rajada",
            "É a rajada de 3 segundos que, em média, só é passada uma vez a cada 50 anos, medida a 10 m de altura em campo aberto e plano. Ela vem do mapa de isopletas da NBR 6123, linhas que ligam os lugares com o mesmo vento: no Brasil, vai de 30 a 50 m/s."],
          ["2.7", "Por que o vento é mais forte lá no alto?", "vento aumenta com a altura|perfil do vento|rugosidade do terreno|vento na cidade e no campo|categoria do terreno",
            "altura alto rugosidade terreno perfil categoria",
            "Porque perto do chão o vento é freado: casas, árvores e prédios roubam a força dele, e lá em cima ele passa livre. Na NBR 6123, isso entra no fator S2, que cresce com a altura e diminui quanto mais rugoso é o terreno. À beira-mar, o vento chega forte até embaixo; no centro de uma cidade grande, só fica forte bem no alto."],
          ["2.7", "Por que um hospital leva mais vento no cálculo?", "fator estatistico|importancia da construcao|predio que nao pode cair",
            "hospital estatistico importancia bombeiros",
            "Porque ele precisa continuar de pé justamente depois de uma tempestade. Na NBR 6123, o fator S3 aumenta o vento em 10% (1,10) para hospitais, quartéis de bombeiros e centrais de comunicação; casas, prédios e escritórios usam 1,00; e galpões e silos, onde fica pouca gente, 0,95."],
        ],
      },
      {
        id: "2.8", reino: "bloco2", titulo: "🎸 2.8 — Por Que a Ponte Balança",
        faculdade: "Mecânica das Estruturas II (Poli-USP), com a dinâmica de sistemas de um grau de liberdade: vibração livre, choque e carga que se repete; e Análise Dinâmica das Estruturas (UFRJ), com o fator de amplificação, a ressonância, os modos de vibração e os programas de computador. Essas contas servem para passarelas, lajes de academia e arquibancadas, e os casos difíceis vão para uma análise dinâmica completa.",
        leiaAntes: ["2.5", "3.7", "4.7"],
        calculadora: calc28,
        card: {
          subtitle: "Frequência natural, ressonância e a regra da NBR 6118",
          desc: "Na runa 2.5, você leu que as cargas que se movem podem causar ressonâncias perigosas. Aqui você vê isso acontecer: uma passarela de concreto, gente andando em cima e a conta do ritmo natural da ponte. " +
            "Descubra em que ritmo de passo ela entra em ressonância e como os engenheiros fogem dele.",
          principal: "Toda estrutura tem a sua nota, como a corda de um violão: empurre e solte, e ela balança sempre no mesmo ritmo, a frequência natural, medida em hertz (balanços por segundo). " +
            "Se alguém empurrar exatamente nesse ritmo, cada empurrão chega na hora certa e soma no balanço, como no balanço do parquinho: é a ressonância. Uma passarela de concreto de 30 m pode balançar a menos de 2 Hz, bem no ritmo dos nossos passos! " +
            "Por isso, a NBR 6118 pede que as passarelas balancem acima de 5,4 Hz. Se o nosso passo é de uns 2 Hz, por que a norma exige mais que o dobro?",
          secreta1: "O Passo Quebrado: em 12 de abril de 1831, uma tropa de cerca de 70 soldados atravessava a ponte pênsil de Broughton, perto de Manchester, na Inglaterra, marchando em passo certo. " +
            "A ponte começou a balançar no ritmo das botas, uma peça de ferro se rompeu e o tabuleiro despencou no rio. Ninguém morreu, mas muitos se feriram. " +
            "Desde então, o exército britânico manda os soldados quebrarem o passo ao atravessar pontes: cada um no seu ritmo, para os empurrões não se somarem.",
          secreta2: "A Ponte que Dançava: em maio de 2010, a ponte de Volgogrado, sobre o rio Volga, na Rússia, começou a ondular como uma serpente: a pista subia e descia em ondas, com os carros em cima. " +
            "Não era gente: era o vento, soltando redemoinhos no mesmo ritmo natural da ponte. Ela foi fechada e examinada, e depois ganhou amortecedores para cortar o balanço. O vento também sabe empurrar no ritmo certo!",
          dica: "💡 Quer saber o ritmo de uma viga sem conta difícil? Olhe a flecha! Numa viga biapoiada, f ≈ 18 ÷ √δ, em que δ é quanto ela desce com o próprio peso, em milímetros. " +
            "Uma viga que desce 100 mm balança a menos de 2 Hz; uma que desce 9 mm, a uns 6 Hz. Viga dura balança rápido, e balanço rápido fica longe dos passos.",
          desafio: "Na calculadora, com a passarela de 30 m, arraste o ritmo dos passos bem devagar: em que ritmo ela entra em ressonância? " +
            "Depois, monte uma passarela de uns 4 Hz (por exemplo, 25 m com viga de 1,5 m) e ande a 2 Hz: o passo não ressoa, mas quem ressoa? " +
            "E no parquinho, com cuidado: empurre um balanço no ritmo dele e depois fora do ritmo. Qual sobe mais?",
          fechamento: "Toda ponte tem a sua nota. O engenheiro afina a estrutura para que nenhum passo toque essa música.",
        },
        grimorio: [
          ["2.8", "O que é ressonância?", "ponte em ressonancia|entrar em ressonancia|ressonancia na estrutura|empurrar no ritmo|por que a ponte balanca",
            "ressonancia ritmo amplificacao empurrar",
            "É quando alguém empurra uma estrutura exatamente no ritmo natural dela: cada empurrão chega na hora certa e soma no balanço, como no balanço do parquinho. Numa passarela de concreto, o balanço pode ficar dezenas de vezes maior do que com o mesmo empurrão parado. Quem segura o pico é o amortecimento."],
          ["2.8", "O que é frequência natural?", "frequencia propria|ritmo natural da estrutura|quantas vezes balanca por segundo|hertz da ponte",
            "frequencia natural propria hertz vibracao",
            "É o ritmo em que uma estrutura balança sozinha depois de um empurrão, medido em hertz (balanços por segundo). Ela cresce com a rigidez e cai com a massa e com o vão: numa viga, dobrar o vão divide a frequência por quatro. Nas passarelas, a NBR 6118 pede mais de 5,4 Hz, longe do ritmo dos passos."],
          ["2.8", "Por que soldados quebram o passo numa ponte?", "soldados marchando na ponte|marchar na ponte|quebrar o passo|ponte de broughton",
            "soldados marchar marcha passo broughton tropa",
            "Porque dezenas de soldados batendo o pé juntos empurram a ponte sempre no mesmo ritmo, e esse ritmo pode ser o da ponte. Em 1831, a ponte pênsil de Broughton, na Inglaterra, caiu sob uma tropa que marchava em passo certo. Desde então, os soldados britânicos quebram o passo ao atravessar pontes."],
          ["2.8", "O que é amortecimento?", "amortecimento da estrutura|por que a vibracao para|amortecedor da ponte|como parar a vibracao",
            "amortecimento amortecer dissipar energia vibracao",
            "É o que vai gastando a energia de uma vibração até ela parar: o atrito dentro do material, nas juntas e no ar. No concreto armado ele é pequeno (cerca de 1,3%), e por isso, em ressonância, o balanço cresce muito. Um amortecedor bem afinado, como uma massa presa em molas, aumenta esse número e corta o pico."],
        ],
      },
    ],
  });
})();
