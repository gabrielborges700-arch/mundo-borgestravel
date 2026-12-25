/**
 * reino-1-vilarejo.js — SIMULADORES DAS RUNAS DO REINO 1 (Vilarejo)
 *
 * 1.3 — Quadrado × Triângulo (por que toda treliça é feita de triângulos)
 * 1.4 — A Represa do Castor (a água empurra mais embaixo)
 * 1.5 — Corrida da Obra (pré-fabricar ou moldar no local)
 * 1.6 — O Concreto que se Cura (bactérias dormentes + umidade)
 *
 * As peças de montar (moldura, slider, chave, mostrar, veredito, cumprir...)
 * vêm de simuladores-runas.js, carregado ANTES deste arquivo.
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, CIANO = p.CIANO, VERMELHO = p.VERMELHO, n1 = p.n1, limitar = p.limitar,
      fmt = p.fmt, el = p.el, attr = p.attr, texto = p.texto, seta = p.seta, hachura = p.hachura,
      moldura = p.moldura, slider = p.slider, chave = p.chave, mostrar = p.mostrar,
      veredito = p.veredito, cumprir = p.cumprir, aoMudar = p.aoMudar,
      chao = p.chao, novoId = p.novoId, pintada = p.pintada;

  // =====================================================================
  // 1.3 — Quadrado × Triângulo (por que toda treliça é feita de triângulos)
  // =====================================================================
  function simTriangulos(painel) {
    var m = moldura(painel, {
      id: "1.3", larg: 600, alt: 260,
      prancha: ["XI", "Do quadrado que vira losango e do triângulo que não cede"],
      intro: "Duas armações de barras presas por <b>pinos</b> (juntas que deixam girar). Empurre o canto de cima e compare: " +
        "o quadrado tomba para o lado e vira losango; o triângulo só muda de forma se uma barra esticar ou encurtar.",
      missao: "ponha a barra diagonal no quadrado e empurre com força 10. Ele ainda tomba?",
    });
    var svg = m.svg;
    chao(svg, 222, 600);
    var hach = hachura(svg);
    var forca = slider(m, { id: "sr13-forca", rotulo: "Empurrão no canto de cima", nome: "Empurrão no canto de cima, de 0 a 10",
      min: 0, max: 10, valor: 3, texto: function (v) { return v + " de 10"; } });
    var diag = chave(m, { id: "sr13-diagonal", rotulo: "Barra diagonal no quadrado" });

    // apoios (dois por armação)
    function apoio(x) {
      el("path", { d: "M" + x + " 214l-11 8h22z", class: "sv-apoio-claro" }, svg);
      el("rect", { x: x - 13, y: 222, width: 26, height: 5, fill: hach }, svg);
    }
    var Q = { x: 70, w: 160, base: 214, alt: 140 };
    var T = { x: 370, w: 170, base: 214, alt: 140 };
    [Q.x, Q.x + Q.w, T.x, T.x + T.w].forEach(apoio);
    texto(svg, Q.x + Q.w / 2, 250, "Quadrado", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
    texto(svg, T.x + T.w / 2, 250, "Triângulo", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
    m.mostrador.hidden = false;
    m.mostrador.innerHTML = '<span class="sr-cor sr-cor-tracao">vermelho: barra puxada (tração)</span>' +
      '<span class="sr-cor sr-cor-compressao">azul: barra esmagada (compressão)</span>';

    var gQ = el("g", null, svg), gT = el("g", null, svg), gSetas = el("g", null, svg);
    function barra(g, x1, y1, x2, y2, tipo) {
      var cor = tipo === "tracao" ? VERMELHO : tipo === "compressao" ? CIANO : TINTA;
      el("line", { x1: n1(x1), y1: n1(y1), x2: n1(x2), y2: n1(y2), stroke: TINTA, "stroke-width": 9, "stroke-linecap": "round" }, g);
      el("line", { x1: n1(x1), y1: n1(y1), x2: n1(x2), y2: n1(y2), stroke: tipo ? cor : "#c9a46a", "stroke-width": 5.5, "stroke-linecap": "round" }, g);
    }
    function pino(g, x, y) { el("circle", { cx: n1(x), cy: n1(y), r: 5, fill: "#f3e7c9", stroke: TINTA, "stroke-width": 1.8 }, g); }

    aoMudar(m, function () {
      var f = Number(forca.value), comDiag = diag.ligado();
      gQ.innerHTML = ""; gT.innerHTML = ""; gSetas.innerHTML = "";
      // quadrado: sem diagonal é um mecanismo e tomba (ângulo cresce com o empurrão); com diagonal trava
      var ang = comDiag ? 0 : f * 3.2 * Math.PI / 180;
      var dx = Math.sin(ang) * Q.alt, topo = Q.base - Math.cos(ang) * Q.alt;
      var p1 = [Q.x, Q.base], p2 = [Q.x + Q.w, Q.base], p3 = [Q.x + Q.w + dx, topo], p4 = [Q.x + dx, topo];
      var tipoQ = comDiag && f > 0;
      barra(gQ, p1[0], p1[1], p4[0], p4[1], null);
      barra(gQ, p2[0], p2[1], p3[0], p3[1], tipoQ ? "compressao" : null);
      barra(gQ, p4[0], p4[1], p3[0], p3[1], tipoQ ? "compressao" : null);
      if (comDiag) barra(gQ, p1[0], p1[1], p3[0], p3[1], f > 0 ? "tracao" : null);
      [p1, p2, p3, p4].forEach(function (p) { pino(gQ, p[0], p[1]); });
      // triângulo: não muda de forma; com empurrão para a direita, a barra da esquerda é puxada e a da direita, esmagada
      var a = [T.x, T.base], b = [T.x + T.w, T.base], c = [T.x + T.w / 2, T.base - T.alt];
      barra(gT, a[0], a[1], b[0], b[1], null);
      barra(gT, a[0], a[1], c[0], c[1], f > 0 ? "tracao" : null);
      barra(gT, b[0], b[1], c[0], c[1], f > 0 ? "compressao" : null);
      [a, b, c].forEach(function (p) { pino(gT, p[0], p[1]); });
      // setas do empurrão
      if (f > 0) {
        var comp = 18 + f * 4.5;
        seta(gSetas, p4[0] - comp - 10, p4[1], p4[0] - 9, p4[1], "#c75b12", 4);
        seta(gSetas, c[0] - comp - 10, c[1], c[0] - 9, c[1], "#c75b12", 4);
      }

      var graus = Math.round(ang * 180 / Math.PI);
      if (!comDiag && f > 0) veredito(m, "perigo", "O quadrado tombou " + graus + "° e virou losango! O triângulo continua igualzinho.");
      else if (comDiag && f > 0) veredito(m, "ok", "Com a diagonal, o quadrado virou dois triângulos e travou. A diagonal agora é puxada (tração).");
      else veredito(m, "neutro", "Sem empurrão, as duas armações ficam paradas.");
      if (comDiag && f >= 10) cumprir(m, "Não tomba! Por isso toda treliça é uma fileira de triângulos.");
    });
  }

  // =====================================================================
  // 1.4 — A Represa do Castor (a água empurra mais embaixo)
  // =====================================================================
  function simRepresa(painel) {
    var m = moldura(painel, {
      id: "1.4", larg: 600, alt: 260,
      prancha: ["XII", "Da represa do castor e da água que empurra mais no fundo"],
      intro: "A pressão da água cresce com a profundidade: no fundo ela empurra muito mais do que perto da superfície. " +
        "Por isso uma represa precisa ser <b>mais larga na base</b>. Mude a altura da água e a largura da base da represa de gravetos e lama.",
      missao: "deixe a água em 1 m, depois em 2 m, e compare o empurrão total. Quantas vezes ele cresceu?",
      nota: "A pressão (≈ 9,8 kPa a cada metro de água) e o empurrão total (cresce com a altura ao quadrado) são física de verdade. " +
        "A regra de quando a represa segura é <b>deste modelo</b>, só para comparar.",
    });
    var svg = m.svg;
    var altura = slider(m, { id: "sr14-agua", rotulo: "Altura da água", nome: "Altura da água, em metros", min: 0.5, max: 2, passo: 0.1, valor: 1,
      texto: function (v) { return fmt(v, 1) + " m"; } });
    var base = slider(m, { id: "sr14-base", rotulo: "Largura da base da represa", nome: "Largura da base da represa, em metros", min: 0.4, max: 3, passo: 0.1, valor: 1.4,
      texto: function (v) { return fmt(v, 1) + " m"; } });

    var FUNDO = 225, ESC = 75; // px por metro
    var DX = 330;              // pé da represa do lado da água
    el("rect", { x: 0, y: FUNDO, width: 600, height: 40, class: "sv-chao" }, svg);
    el("line", { x1: 0, x2: 600, y1: FUNDO, y2: FUNDO, class: "sv-linha-chao" }, svg);
    var agua = el("path", { class: "sr-agua" }, svg);
    var ondas = el("path", { class: "sr-onda" }, svg);
    var gPressao = el("g", null, svg);
    var represa = el("path", { class: "sr-represa" }, svg);
    var galhos = el("path", { class: "sr-galhos" }, svg);
    var vazamento = el("path", { class: "sr-vazamento" }, svg);
    var visitou1 = false, visitou2 = false;

    aoMudar(m, function () {
      var h = Number(altura.value), b = Number(base.value);
      var H = h + 0.25, topoL = 0.35;           // a represa é um pouco mais alta que a água
      var yAgua = FUNDO - h * ESC, yTopo = FUNDO - H * ESC;
      var xBaseD = DX + b * ESC, xTopoE = DX + (b - topoL) * ESC * 0.35, xTopoD = xTopoE + topoL * ESC;
      // regra deste modelo: base / altura da água
      var r = b / h, estado = r >= 1 ? "segura" : r >= 0.7 ? "vaza" : "rompe";
      var tomba = estado === "rompe" ? 9 : 0;
      attr(represa, { d: "M" + DX + " " + FUNDO + "L" + n1(xTopoE) + " " + n1(yTopo) + "L" + n1(xTopoD) + " " + n1(yTopo) + "L" + n1(xBaseD) + " " + FUNDO + "Z",
        transform: tomba ? "rotate(" + tomba + " " + n1(xBaseD) + " " + FUNDO + ")" : "" });
      var risc = "";
      for (var k = 1; k < 6; k++) {
        var yy = FUNDO - (FUNDO - yTopo) * k / 6;
        risc += "M" + n1(DX + (xTopoE - DX) * k / 6 + 4) + " " + n1(yy) + "l" + n1((xBaseD - DX) * 0.55) + " " + (k % 2 ? 5 : -4);
      }
      attr(galhos, { d: risc, transform: represa.getAttribute("transform") });
      // água do lado esquerdo
      attr(agua, { d: "M0 " + FUNDO + "V" + n1(yAgua) + "H" + n1(DX + (xTopoE - DX) * (h / H)) + "L" + DX + " " + FUNDO + "Z" });
      attr(ondas, { d: "M20 " + n1(yAgua + 6) + "q12-6 24 0t24 0M120 " + n1(yAgua + 10) + "q12-6 24 0t24 0M220 " + n1(yAgua + 5) + "q12-6 24 0t24 0" });
      // setas de pressão: crescem com a profundidade
      gPressao.innerHTML = "";
      for (var i = 1; i <= 4; i++) {
        var prof = h * i / 4, y = yAgua + prof * ESC;
        var comp = 10 + prof * 34;
        var xParede = DX + (xTopoE - DX) * ((FUNDO - y) / (FUNDO - yTopo));
        seta(gPressao, xParede - comp - 6, y - 4, xParede - 4, y - 4, CIANO, 3);
      }
      // vazamento
      attr(vazamento, { d: estado === "vaza" ? "M" + n1(xBaseD - 6) + " " + (FUNDO - 10) + "q18 2 30 10M" + n1(xBaseD - 10) + " " + (FUNDO - 20) + "q24 4 40 20" : "",
        opacity: estado === "vaza" ? 1 : 0 });
      // números
      var pFundo = 9.81 * h, forcaTotal = 9.81 * h * h / 2;
      mostrar(m, [["Pressão no fundo", fmt(pFundo, 1) + " kPa"], ["Empurrão total", fmt(forcaTotal, 1) + " kN por metro de represa"]]);

      if (estado === "segura") veredito(m, "ok", "A represa segura! A base larga aguenta o empurrão maior lá embaixo.");
      else if (estado === "vaza") veredito(m, "alerta", "Está vazando pelo pé da represa: a base está estreita para essa altura de água.");
      else veredito(m, "perigo", "A represa rompeu! Muita água para uma base tão estreita.");
      if (Math.abs(h - 1) < 0.05) visitou1 = true;
      if (Math.abs(h - 2) < 0.05) visitou2 = true;
      if (visitou1 && visitou2) cumprir(m, "4 vezes! A água dobrou, e o empurrão total cresceu com a altura ao quadrado.");
    });
  }

  // =====================================================================
  // 1.5 — Corrida da Obra (pré-fabricar ou moldar no local)
  // =====================================================================
  function simCorrida(painel) {
    var m = moldura(painel, {
      id: "1.5", larg: 600, alt: 170,
      prancha: ["XIII", "Da torre moldada na chuva e da torre montada com peças"],
      intro: "Uma torre de 10 andares. Moldar o concreto no local depende do tempo: em dia de chuva a concretagem para. " +
        "Peças pré-fabricadas são feitas na fábrica, mas antes é preciso projetar e fabricar tudo. Quem termina primeiro?",
      missao: "com 10 dias de chuva no mês, ache quanto da torre precisa ser pré-fabricado para terminar em menos de 40 dias.",
      nota: "Os prazos são <b>deste modelo</b>: 6 dias por andar moldado no local (sem chuva), 1 dia por andar montado, e 20 dias de projeto e fábrica antes da montagem. " +
        "Na vida real, as peças também precisam caber no caminhão e no guindaste!",
    });
    var svg = m.svg;
    var pre = slider(m, { id: "sr15-pre", rotulo: "Parte pré-fabricada", nome: "Parte da torre pré-fabricada, em porcentagem", min: 0, max: 100, passo: 10, valor: 30,
      texto: function (v) { return v + "%"; } });
    var chuva = slider(m, { id: "sr15-chuva", rotulo: "Dias de chuva no mês", nome: "Dias de chuva no mês", min: 0, max: 15, valor: 5,
      texto: function (v) { return v + (v === 1 ? " dia" : " dias"); } });

    function dias(p, d) {
      var andarMoldado = 6 / (1 - d / 30);
      return (p > 0 ? 20 : 0) + 10 * (p * 1 + (1 - p) * andarMoldado);
    }
    // a cena: a torre de 10 andares, com os andares pré-fabricados em cinza e os moldados em concreto, e a chuva
    chao(svg, 150, 600);
    var gTorre = el("g", null, svg), gChuva = el("g", null, svg);
    var guindaste = el("g", null, svg);
    el("path", { d: "M430 150V30h120M430 40l20-10M520 30v34", fill: "none", stroke: TINTA, "stroke-width": 7, "stroke-linecap": "round" }, guindaste);
    el("path", { d: "M430 150V30h120M430 40l20-10", fill: "none", stroke: "#e3b84a", "stroke-width": 4, "stroke-linecap": "round" }, guindaste);
    el("path", { d: "M520 32v32", stroke: TINTA, "stroke-width": 1.6 }, guindaste);
    var peca = el("rect", { x: 506, y: 64, width: 28, height: 10, fill: "#6d7b8a", stroke: TINTA, "stroke-width": 1.4 }, svg);

    // corrida em HTML (legível no celular)
    var corrida = document.createElement("div");
    corrida.className = "sr-corrida";
    corrida.innerHTML =
      '<p class="sr-corrida-titulo">Dias até a torre ficar pronta <span>(meta: 40 dias)</span></p>' +
      '<div class="sr-raia"><span class="sr-raia-nome">Tudo moldado</span><span class="sr-raia-trilho"><span class="sr-raia-barra"></span><i class="sr-meta"></i></span><b class="sr-raia-num"></b></div>' +
      '<div class="sr-raia"><span class="sr-raia-nome">Sua escolha</span><span class="sr-raia-trilho"><span class="sr-raia-fabrica"></span><span class="sr-raia-barra"></span><i class="sr-meta"></i></span><b class="sr-raia-num"></b></div>' +
      '<p class="sr-corrida-legenda"><span class="sr-cor sr-cor-fabrica">cinza: projeto e fábrica</span></p>';
    m.mostrador.hidden = false;
    m.mostrador.appendChild(corrida);
    var raias = corrida.querySelectorAll(".sr-raia");
    var MAXD = 130;
    corrida.querySelectorAll(".sr-meta").forEach(function (i) { i.style.left = (40 / MAXD * 100) + "%"; });

    aoMudar(m, function () {
      var p = Number(pre.value) / 100, d = Number(chuva.value);
      var dTudo = dias(0, d), dSua = dias(p, d);
      [[raias[0], dTudo, 0], [raias[1], dSua, p > 0 ? 20 : 0]].forEach(function (z) {
        var barra = z[0].querySelector(".sr-raia-barra"), fab = z[0].querySelector(".sr-raia-fabrica");
        barra.style.width = limitar(z[1] / MAXD * 100, 0, 100) + "%";
        barra.className = "sr-raia-barra " + (z[1] < 40 ? "sr-rapida" : z[1] <= 70 ? "sr-media" : "sr-lenta");
        if (fab) { fab.style.width = (z[2] / MAXD * 100) + "%"; fab.style.display = z[2] ? "" : "none"; }
        z[0].querySelector(".sr-raia-num").textContent = Math.round(z[1]) + " dias";
      });
      // torre: andares de baixo para cima; pré-fabricados primeiro
      gTorre.innerHTML = "";
      var nPre = Math.round(p * 10);
      for (var k = 0; k < 10; k++) {
        var y = 150 - (k + 1) * 12;
        el("rect", { x: 250, y: y, width: 100, height: 12, fill: k < nPre ? "#8d9aa8" : "#c9c4b6", stroke: TINTA, "stroke-width": 1.4 }, gTorre);
        el("rect", { x: 262, y: y + 3, width: 14, height: 6, fill: "#3b2412", opacity: 0.6 }, gTorre);
        el("rect", { x: 324, y: y + 3, width: 14, height: 6, fill: "#3b2412", opacity: 0.6 }, gTorre);
      }
      attr(peca, { opacity: p > 0 ? 1 : 0 });
      attr(guindaste, { opacity: p > 0 ? 1 : 0.35 });
      gChuva.innerHTML = "";
      for (var c = 0; c < d; c++) {
        var x = 40 + (c % 8) * 22 + (c > 7 ? 11 : 0), yy = 20 + (c > 7 ? 26 : 0);
        el("line", { x1: x, y1: yy, x2: x - 6, y2: yy + 16, stroke: "#4a7fa8", "stroke-width": 3, "stroke-linecap": "round" }, gChuva);
      }
      var t = "Tudo moldado: " + Math.round(dTudo) + " dias. Sua torre: " + Math.round(dSua) + " dias.";
      veredito(m, dSua < 40 ? "ok" : dSua <= dTudo ? "neutro" : "alerta",
        t + (dSua < 40 ? " Dentro da meta!" : dSua > dTudo ? " Pré-fabricar pouco não compensa os 20 dias de fábrica." : ""));
      if (d >= 10 && dSua < 40) cumprir(m, "Com 10 dias de chuva, só com 90% ou mais de peças pré-fabricadas a torre fica pronta antes da meta.");
    });
  }

  // =====================================================================
  // 1.6 — O Concreto que se Cura (bactérias dormentes + umidade)
  // =====================================================================
  function simAutocura(painel) {
    var m = moldura(painel, {
      id: "1.6", larg: 600, alt: 250,
      prancha: ["XIV", "Do concreto vivo que fecha a própria rachadura"],
      intro: "No concreto autorregenerativo há esporos de bactérias dormindo. Quando uma fissura deixa a umidade entrar, " +
        "elas acordam e produzem calcário, que vai fechando a rachadura. Ligue e desligue cada ingrediente e avance os dias.",
      missao: "descubra as DUAS coisas que precisam estar ligadas para a fissura fechar, e avance até ela sumir.",
      nota: "O tempo de cura (umas 4 semanas) é <b>deste modelo</b>: na vida real depende da largura da fissura, da temperatura e da receita do concreto.",
    });
    var svg = m.svg;
    var bact = chave(m, { id: "sr16-bacterias", rotulo: "Concreto com bactérias", ligado: true });
    var umid = chave(m, { id: "sr16-umidade", rotulo: "Umidade entra na fissura" });
    var tempo = slider(m, { id: "sr16-dias", rotulo: "Dias depois da fissura", nome: "Dias depois de a fissura abrir", min: 0, max: 60, valor: 0,
      texto: function (v) { return v + (v === 1 ? " dia" : " dias"); } });

    var defs = svg.querySelector("defs");
    var idC = novoId("srconc");
    var pc = el("pattern", { id: idC, width: 26, height: 26, patternTransform: "rotate(24) scale(1.9 1.6)", patternUnits: "userSpaceOnUse" }, defs);
    el("rect", { width: 26, height: 26, fill: "#b4b4ad" }, pc);
    // pedrinhas de tamanhos diferentes, como num concreto cortado
    [[4, 15, 3.4, 2.4], [13, 4, 2.6, 2], [21, 21, 3, 2.2]].forEach(function (g) { el("ellipse", { cx: g[0], cy: g[1], rx: g[2], ry: g[3], fill: "#cbc7ba" }, pc); });
    el("circle", { cx: 6, cy: 7, r: 2.2, fill: "#94948c" }, pc);
    el("circle", { cx: 18, cy: 16, r: 3, fill: "#9c9c94" }, pc);
    el("rect", { x: 40, y: 50, width: 520, height: 170, rx: 6, fill: "url(#" + idC + ")", stroke: TINTA, "stroke-width": 2 }, svg);
    // a fissura: um caminho em zigue-zague, desenhado como faixa larga (escura) e o calcário (branco) por cima
    var caminho = "M300 50L292 78L306 102L294 128L310 152L298 178L306 204L300 220";
    var fissura = el("path", { d: caminho, fill: "none", stroke: "#2b1208", "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
    var calcario = el("path", { d: caminho, fill: "none", stroke: "#f6f1e2", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": "0 400" }, svg);
    var gotas = el("g", null, svg);
    var gBact = el("g", null, svg);
    var pos = [[262, 70], [338, 92], [270, 140], [334, 168], [258, 196], [342, 60], [280, 108], [322, 132]];
    var bolinhas = pos.map(function (p) { return el("ellipse", { cx: p[0], cy: p[1], rx: 9.5, ry: 6 }, gBact); });
    var gRostos = el("g", null, svg);

    aoMudar(m, function () {
      var b = bact.ligado(), u = umid.ligado(), d = Number(tempo.value);
      var ativa = b && u;
      var frac = ativa ? limitar(d / 28, 0, 1) : 0;
      attr(fissura, { "stroke-width": n1(9 * (1 - frac * 0.85)), opacity: frac >= 1 ? 0.15 : 1 });
      attr(calcario, { "stroke-width": n1(7 * frac + 0.01), "stroke-dasharray": n1(220 * frac) + " 400", opacity: frac ? 1 : 0 });
      bolinhas.forEach(function (e) {
        attr(e, { fill: !b ? "none" : ativa ? "#4f8a3b" : "#8a8a80", stroke: b ? TINTA : "none", "stroke-width": 1, opacity: b ? 1 : 0, class: ativa && d < 28 ? "sr-bacteria-viva" : "" });
      });
      gRostos.innerHTML = "";
      if (b) pos.forEach(function (p) { pintada(gRostos, "bacteria", p[0], p[1], ativa); });
      gotas.innerHTML = "";
      if (u) [[300, 42], [290, 30], [312, 34]].forEach(function (g) { el("path", { d: "M" + g[0] + " " + g[1] + "q-4 6 0 8q4-2 0-8z", fill: "#4a7fa8" }, gotas); });
      if (!b) veredito(m, "alerta", "Concreto comum: sem bactérias, a fissura continua aberta.");
      else if (!u) veredito(m, "neutro", "As bactérias estão dormindo: sem umidade, nada acontece.");
      else if (frac >= 1) veredito(m, "ok", "A fissura fechou! O calcário que as bactérias fizeram selou a rachadura.");
      else if (d === 0) veredito(m, "neutro", "A umidade entrou: as bactérias acordaram. Avance os dias!");
      else veredito(m, "neutro", "As bactérias estão trabalhando: a fissura já está " + Math.round(frac * 100) + "% fechada.");
      if (ativa && frac >= 1) cumprir(m, "Bactérias + umidade! Uma sem a outra não fecha nada.");
    });
  }

  R.registrar({ "1.3": simTriangulos, "1.4": simRepresa, "1.5": simCorrida, "1.6": simAutocura });
})();
