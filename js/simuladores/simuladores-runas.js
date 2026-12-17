/**
 * simuladores-runas.js — UM SIMULADOR PARA CADA ASSUNTO (etapa C2, 30/11/2026)
 *
 * Nos blocos 1 a 6, um simulador só valia para todas as runas do reino.
 * As runas cujos desafios usam esse simulador continuam com ele; as outras
 * ganham aqui um simulador do PRÓPRIO assunto, registrado em
 * SIMULADORES_POR_RUNA (que o simuladores.js consulta antes do simulador
 * do reino). O simuladores-vivos.js já pula a cena do reino nessas runas.
 *
 * Cada simulador tem: um texto curto, uma cena desenhada (SVG, aria-hidden),
 * controles com nome e valor falados, um veredito (role="status") e a
 * "🎯 Missão do painel", que acende quando a criança a resolve.
 * Números marcados como "deste modelo" são ilustrativos e o texto avisa.
 *
 * Nenhum arquivo antigo é alterado. Carregar DEPOIS do simuladores-vivos.js.
 * CSS: estilos/simuladores-runas.css.
 *
 * Etapa 1 (Vilarejo): 1.3 Quadrado × Triângulo · 1.4 A Represa do Castor ·
 * 1.5 Corrida da Obra · 1.6 O Concreto que se Cura.
 * Etapa 2 (MecTec): 2.2 Os Cavalos de Magdeburgo · 2.3 Puxar × Esmagar ·
 * 2.4 O Arcobotante · 2.5 Devagar × De Repente.
 * Etapa 3 (NEXUS): 3.1 Treliça · 3.2 Patins · 3.3 Boia ou afunda · 3.6 Gangorra.
 * Etapa 4 (Músculos): 4.1 Tensão · 4.2 O prédio que encolhe · 4.3 Os 5 vilões · 4.6 Materiais.
 * Etapa 5 (Esqueletos): 5.1 Guindaste · 5.3 Apoios e calor · 5.6 Tire uma coluna.
 * Etapa 6 (Aliança): 6.1 Pêndulo do Taipei 101 · 6.3 Prova do diploma · 6.6 Cabos da ponte pênsil.
 */
(function () {
  "use strict";
  if (typeof SIMULADORES_POR_RUNA === "undefined") return;

  var NS = SVG_NS;
  var TINTA = "#3b2412";
  var CIANO = "#0097a7", VERMELHO = "#c62828";
  var contador = 0;

  // ---------------------------------------------------------------------
  // Peças comuns
  // ---------------------------------------------------------------------
  function n1(v) { return Math.round(v * 10) / 10; }
  function limitar(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(v, casas) { return Number(v).toFixed(casas || 0).replace(".", ","); }
  function el(tag, at, pai) {
    var e = document.createElementNS(NS, tag);
    if (at) for (var k in at) if (at[k] !== undefined && at[k] !== null) e.setAttribute(k, at[k]);
    if (pai) pai.appendChild(e);
    return e;
  }
  function attr(e, at) { for (var k in at) e.setAttribute(k, at[k]); return e; }
  function texto(pai, x, y, t, at) {
    var e = el("text", Object.assign({ x: x, y: y, class: "sv-texto" }, at || {}), pai);
    e.textContent = t;
    return e;
  }
  function seta(pai, x1, y1, x2, y2, cor, largura) {
    var g = el("g", null, pai);
    var ang = Math.atan2(y2 - y1, x2 - x1), tam = 5 + largura * 1.6;
    var bx = x2 - Math.cos(ang) * tam, by = y2 - Math.sin(ang) * tam;
    el("line", { x1: n1(x1), y1: n1(y1), x2: n1(bx), y2: n1(by), stroke: cor, "stroke-width": largura, "stroke-linecap": "round" }, g);
    var px = Math.cos(ang + Math.PI / 2) * tam * 0.55, py = Math.sin(ang + Math.PI / 2) * tam * 0.55;
    el("path", { d: "M" + n1(x2) + " " + n1(y2) + "L" + n1(bx + px) + " " + n1(by + py) + "L" + n1(bx - px) + " " + n1(by - py) + "Z", fill: cor }, g);
    return g;
  }
  function hachura(svg) {
    var id = "srhach" + (++contador);
    var defs = svg.querySelector("defs") || el("defs", null, svg);
    var p = el("pattern", { id: id, width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: TINTA, "stroke-width": 1.2, opacity: 0.45 }, p);
    return "url(#" + id + ")";
  }

  // Monta a moldura de um simulador e devolve as peças
  function moldura(painel, cfg) {
    var raiz = document.createElement("div");
    raiz.className = "sr-sim sr-" + cfg.id.replace(".", "-");
    var intro = document.createElement("p");
    intro.className = "sr-intro";
    intro.innerHTML = cfg.intro;
    raiz.appendChild(intro);
    var palco = document.createElement("div");
    palco.className = "sv-palco sr-palco";
    palco.setAttribute("aria-hidden", "true");
    palco.style.aspectRatio = (cfg.larg || 600) + " / " + (cfg.alt || 260);
    var svg = el("svg", { class: "sv-cena", viewBox: "0 0 " + (cfg.larg || 600) + " " + (cfg.alt || 260), focusable: "false" }, palco);
    el("defs", null, svg);
    raiz.appendChild(palco);
    var legenda = document.createElement("p");
    legenda.className = "sv-legenda";
    legenda.setAttribute("aria-hidden", "true");
    legenda.innerHTML = "<b>Prancha " + cfg.prancha[0] + "</b> " + cfg.prancha[1];
    raiz.appendChild(legenda);
    var mostrador = document.createElement("div");
    mostrador.className = "sr-mostrador";
    mostrador.hidden = true;
    raiz.appendChild(mostrador);
    var controles = document.createElement("div");
    controles.className = "sr-controles";
    raiz.appendChild(controles);
    var veredito = document.createElement("p");
    veredito.className = "sr-veredito";
    veredito.setAttribute("role", "status");
    raiz.appendChild(veredito);
    var missao = document.createElement("p");
    missao.className = "sr-missao";
    missao.innerHTML = '<span class="sr-missao-icone" aria-hidden="true">🎯</span> <b>Missão do painel:</b> ' + cfg.missao;
    raiz.appendChild(missao);
    if (cfg.nota) {
      var nota = document.createElement("p");
      nota.className = "sr-nota";
      nota.innerHTML = cfg.nota;
      raiz.appendChild(nota);
    }
    painel.appendChild(raiz);
    return { raiz: raiz, svg: svg, controles: controles, veredito: veredito, missao: missao, mostrador: mostrador };
  }

  // Slider com rótulo, número visível e valor falado
  function slider(m, cfg) {
    var caixa = document.createElement("label");
    caixa.className = "sr-slider";
    var linha = document.createElement("span");
    linha.className = "sr-slider-rotulo";
    linha.innerHTML = cfg.rotulo + ': <b class="sr-valor"></b>';
    caixa.appendChild(linha);
    var input = document.createElement("input");
    input.type = "range";
    input.id = cfg.id;
    input.min = cfg.min; input.max = cfg.max; input.step = cfg.passo || 1; input.value = cfg.valor;
    input.setAttribute("aria-label", cfg.nome || cfg.rotulo);
    caixa.appendChild(input);
    m.controles.appendChild(caixa);
    var valor = linha.querySelector(".sr-valor");
    function mostrar() {
      var t = cfg.texto(Number(input.value));
      valor.textContent = t;
      input.setAttribute("aria-valuetext", t);
    }
    input.addEventListener("input", mostrar);
    mostrar();
    return input;
  }
  // Botão liga/desliga (aria-pressed)
  function chave(m, cfg) {
    var b = document.createElement("button");
    b.type = "button";
    b.id = cfg.id;
    b.className = "sr-chave";
    b.setAttribute("aria-pressed", cfg.ligado ? "true" : "false");
    b.innerHTML = '<span class="sr-chave-luz" aria-hidden="true"></span>' + cfg.rotulo;
    b.addEventListener("click", function () {
      b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
    });
    m.controles.appendChild(b);
    return { el: b, ligado: function () { return b.getAttribute("aria-pressed") === "true"; } };
  }
  // Mostrador em HTML (legível no celular, onde o desenho encolhe): linhas [rótulo, valor] ou HTML pronto
  function mostrar(m, linhas) {
    m.mostrador.hidden = false;
    var html = linhas.map(function (l) {
      return typeof l === "string" ? '<span class="sr-mostrador-nota">' + l + "</span>"
        : '<span class="sr-mostrador-linha">' + l[0] + ": <b>" + l[1] + "</b></span>";
    }).join("");
    if (m.mostrador.innerHTML !== html) m.mostrador.innerHTML = html;
  }
  // Grupo de botões em que só um fica escolhido (vidro/aço, puxar/esmagar)
  function escolha(m, cfg) {
    var grupo = document.createElement("div");
    grupo.className = "sr-escolha";
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", cfg.nome);
    var rot = document.createElement("span");
    rot.className = "sr-escolha-rotulo";
    rot.textContent = cfg.nome + ":";
    grupo.appendChild(rot);
    var atual = cfg.valor;
    var botoes = cfg.opcoes.map(function (op) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = cfg.id + "-" + op[0];
      b.className = "sr-opcao";
      b.textContent = op[1];
      b.setAttribute("aria-pressed", op[0] === atual ? "true" : "false");
      b.addEventListener("click", function () {
        atual = op[0];
        botoes.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
      grupo.appendChild(b);
      return b;
    });
    m.controles.appendChild(grupo);
    return { valor: function () { return atual; } };
  }
  function veredito(m, tipo, t) {
    m.veredito.className = "sr-veredito sr-" + tipo;
    if (m.veredito.textContent !== t) m.veredito.textContent = t;
  }
  function cumprir(m, mensagem) {
    if (m.missao.classList.contains("sr-cumprida")) return;
    m.missao.classList.add("sr-cumprida");
    var ok = document.createElement("span");
    ok.className = "sr-missao-ok";
    ok.textContent = " ✓ " + mensagem;
    m.missao.appendChild(ok);
    m.missao.querySelector(".sr-missao-icone").textContent = "🏅";
  }
  function aoMudar(m, fn) {
    var agendado = false;
    function rodar() { agendado = false; try { fn(); } catch (e) { if (typeof console !== "undefined") console.error("Simulador " + m.raiz.className + ":", e); } }
    function agendar() {
      if (agendado) return;
      agendado = true;
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(rodar); else setTimeout(rodar, 16);
    }
    m.raiz.addEventListener("input", agendar);
    m.raiz.addEventListener("click", agendar);
    fn();
  }
  function chao(svg, y, larg) {
    el("rect", { x: 0, y: y, width: larg, height: 300, class: "sv-chao" }, svg);
    el("line", { x1: 0, x2: larg, y1: y, y2: y, class: "sv-linha-chao" }, svg);
  }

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
    var guindaste = el("path", { d: "M430 150V30h120M430 40l20-10M520 30v34", fill: "none", stroke: TINTA, "stroke-width": 4, "stroke-linecap": "round" }, svg);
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
    var idC = "srconc" + (++contador);
    var pc = el("pattern", { id: idC, width: 26, height: 26, patternUnits: "userSpaceOnUse" }, defs);
    el("rect", { width: 26, height: 26, fill: "#b4b4ad" }, pc);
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
    var bolinhas = pos.map(function (p) { return el("ellipse", { cx: p[0], cy: p[1], rx: 6, ry: 3.6 }, gBact); });

    aoMudar(m, function () {
      var b = bact.ligado(), u = umid.ligado(), d = Number(tempo.value);
      var ativa = b && u;
      var frac = ativa ? limitar(d / 28, 0, 1) : 0;
      attr(fissura, { "stroke-width": n1(9 * (1 - frac * 0.85)), opacity: frac >= 1 ? 0.15 : 1 });
      attr(calcario, { "stroke-width": n1(7 * frac + 0.01), "stroke-dasharray": n1(220 * frac) + " 400", opacity: frac ? 1 : 0 });
      bolinhas.forEach(function (e) {
        attr(e, { fill: !b ? "none" : ativa ? "#4f8a3b" : "#8a8a80", stroke: b ? TINTA : "none", "stroke-width": 1, opacity: b ? 1 : 0, class: ativa && d < 28 ? "sr-bacteria-viva" : "" });
      });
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
        el("circle", { cx: 475, cy: 88, r: 40, fill: "#7d8f55", stroke: TINTA, "stroke-width": 1.8 }, gCena);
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
      var CY = 100, L = 300, X0 = 150;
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
      el("path", { d: "M160 " + (Y0 - 130) + "Q" + (X0 - 40) + " " + (Y0 - 150) + " " + X0 + " " + (Y0 - HE * ESC), fill: "none", stroke: TINTA, "stroke-width": 16, "stroke-linecap": "round" }, gCena);
      el("path", { d: "M160 " + (Y0 - 130) + "Q" + (X0 - 40) + " " + (Y0 - 150) + " " + X0 + " " + (Y0 - HE * ESC), fill: "none", stroke: "#d9c49a", "stroke-width": 11, "stroke-linecap": "round" }, gCena);
      // contraforte
      el("rect", { x: X0, y: Y0 - H * ESC, width: B * ESC, height: H * ESC, fill: "#d9c49a", stroke: TINTA, "stroke-width": 2 }, gCena);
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

  // =====================================================================
  // 4.1 — Tensão: salto agulha × elefante (força dividida pela área)
  // =====================================================================
  function simTensao(painel) {
    var m = moldura(painel, {
      id: "4.1", larg: 600, alt: 230,
      prancha: ["XXIII", "Do salto agulha, da pata do elefante e do piso que sente a tensão"],
      intro: "Tensão é a força dividida pela área que a recebe. A mesma força numa área pequena aperta muito mais cada pedacinho do piso. " +
        "Quem marca um piso de madeira: um elefante de 4 toneladas ou uma pessoa de salto agulha?",
      missao: "teste o elefante e a pessoa de salto agulha. Qual dos dois marca o piso?",
      nota: "As áreas de apoio (salto: 1 cm²; tênis: 150 cm²; cada pata: 1.000 cm²) e o piso que marca acima de 3 MPa são <b>deste modelo</b>. " +
        "A conta (tensão = força ÷ área) é de verdade.",
    });
    var svg = m.svg;
    var quem = escolha(m, { id: "sr41-quem", nome: "Quem pisa", valor: "salto", opcoes: [["salto", "Pessoa de salto agulha"], ["tenis", "Pessoa de tênis"], ["elefante", "Elefante"]] });
    var massa = slider(m, { id: "sr41-massa", rotulo: "Massa da pessoa", nome: "Massa da pessoa, em quilos", min: 30, max: 100, passo: 5, valor: 60, texto: function (v) { return v + " kg"; } });
    var testouSalto = false, testouElefante = false;
    var gCena = el("g", null, svg);
    var LIMITE = 3; // MPa (piso de madeira macia, deste modelo)

    aoMudar(m, function () {
      var q = quem.valor(), mk = q === "elefante" ? 4000 : Number(massa.value);
      var area = q === "salto" ? 1 : q === "tenis" ? 150 : 4000;        // cm²
      var forca = mk * 9.81;                                             // N
      var tensao = forca / (area / 10000) / 1e6;                         // MPa
      var marca = tensao > LIMITE;
      massa.closest(".sr-slider").hidden = q === "elefante";
      if (q === "salto") testouSalto = true;
      if (q === "elefante") testouElefante = true;
      gCena.innerHTML = "";
      // piso de madeira em corte
      el("rect", { x: 40, y: 170, width: 520, height: 44, fill: "#c99a5e", stroke: TINTA, "stroke-width": 2 }, gCena);
      for (var k = 0; k < 6; k++) el("path", { d: "M40 " + (178 + k * 6) + "q130 -4 260 0t260 0", fill: "none", stroke: "#8a5a2b", "stroke-width": 1, opacity: 0.6 }, gCena);
      var largApoio = q === "salto" ? 6 : q === "tenis" ? 70 : 150;
      // setas de pressão embaixo do apoio: mais juntas e grossas quanto maior a tensão
      var nSetas = q === "salto" ? 1 : 5, grossura = limitar(1.5 + Math.log10(tensao * 1000 + 1) * 1.1, 1.5, 6);
      for (var i = 0; i < nSetas; i++) {
        var xs = 300 - largApoio / 2 + (nSetas === 1 ? largApoio / 2 : i * largApoio / (nSetas - 1));
        seta(gCena, xs, 150, xs, 172 + (marca ? 8 : 0), VERMELHO, grossura);
      }
      if (marca) el("path", { d: "M" + (300 - largApoio / 2 - 6) + " 170q" + (largApoio / 2 + 6) + " 18 " + (largApoio + 12) + " 0", fill: "#7a4a24", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      // quem pisa
      if (q === "elefante") {
        el("path", { d: "M190 150v-50q0-50 80-56q90-4 120 40l20 6v60h-24v-30h-20v30h-26v-30h-60v30h-26v-30h-20v30z", fill: "#9aa0a3", stroke: TINTA, "stroke-width": 2, "stroke-linejoin": "round" }, gCena);
        el("path", { d: "M410 70q30 10 28 60", fill: "none", stroke: TINTA, "stroke-width": 9, "stroke-linecap": "round" }, gCena);
        el("path", { d: "M410 70q30 10 28 60", fill: "none", stroke: "#9aa0a3", "stroke-width": 6, "stroke-linecap": "round" }, gCena);
        el("circle", { cx: 392, cy: 66, r: 3, fill: TINTA }, gCena);
      } else {
        el("path", { d: q === "salto" ? "M260 150h70q14 0 14-12l-6-6h-60l-14 4-4 14zM263 136l-3 14" : "M262 150h80q8 0 8-10l-8-8h-70l-10 8z", fill: q === "salto" ? "#8b1a1a" : "#3f5d8a", stroke: TINTA, "stroke-width": 2 }, gCena);
        if (q === "salto") el("path", { d: "M262 136l35 0-37 14z", fill: "#5a0d0d" }, gCena);
        el("path", { d: "M290 132v-90M318 132v-90", stroke: TINTA, "stroke-width": 9, "stroke-linecap": "round" }, gCena);
        el("path", { d: "M290 132v-90M318 132v-90", stroke: "#f1d3a8", "stroke-width": 6, "stroke-linecap": "round" }, gCena);
      }
      mostrar(m, [["Força", fmt(forca / 1000, 1) + " kN"], ["Área que encosta no piso", area.toLocaleString("pt-BR") + " cm²"], ["Tensão no piso", tensao >= 1 ? fmt(tensao, 1) + " MPa" : Math.round(tensao * 1000) + " kPa"]]);
      if (marca) veredito(m, "perigo", "Marcou o piso! Toda a força num apoio minúsculo dá uma tensão de " + fmt(tensao, 1) + " MPa.");
      else veredito(m, "ok", "O piso aguenta: a força se espalha por uma área grande.");
      if (testouSalto && testouElefante) cumprir(m, "A pessoa de salto! O elefante pesa muito mais, mas espalha o peso em quatro patas largas.");
    });
  }

  // =====================================================================
  // 4.2 — O prédio que encolhe (encurtamento elástico + retração + fluência)
  // =====================================================================
  function simEncolhe(painel) {
    var m = moldura(painel, {
      id: "4.2", larg: 600, alt: 260,
      prancha: ["XXIV", "Do arranha-céu que encolhe com o próprio peso e com os anos"],
      intro: "Tudo se deforma sob carga. Os pilares de concreto de um arranha-céu são espremidos pelo peso de cima; depois, o concreto ainda perde água (retração) " +
        "e se deforma devagar sob a carga (fluência). Por isso cada andar nasce um tiquinho mais alto do que o desenho.",
      missao: "para um prédio de 828 m, como o Burj Khalifa, descubra quanto ele encolhe depois de 30 anos.",
      nota: "O concreto com rigidez de cerca de 30 GPa é real; o aperto médio de 5 MPa nos pilares e a curva da retração e da fluência são <b>deste modelo</b>, " +
        "ajustados para dar os ~30 cm que os engenheiros calcularam para o Burj Khalifa.",
    });
    var svg = m.svg;
    var altura = slider(m, { id: "sr42-altura", rotulo: "Altura do prédio", nome: "Altura do prédio, em metros", min: 100, max: 828, passo: 4, valor: 300, texto: function (v) { return v + " m"; } });
    var anos = slider(m, { id: "sr42-anos", rotulo: "Anos depois de pronto", nome: "Anos depois de o prédio ficar pronto", min: 0, max: 30, valor: 0, texto: function (v) { return v + (v === 1 ? " ano" : " anos"); } });
    chao(svg, 240, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var H = Number(altura.value), a = Number(anos.value);
      var elastico = H * 5 / 30000;                         // m: σ·H/E com σ = 5 MPa, E = 30 GPa
      var tempo = 1.2 * (1 - Math.exp(-a / 4));             // retração + fluência (deste modelo)
      var total = elastico * (1 + tempo);                   // m
      gCena.innerHTML = "";
      var hPx = 40 + H / 828 * 170, X = 300, larg = 50 - H / 828 * 14;
      var topo = 240 - hPx, desce = Math.min(total * 100 * 0.55, 40); // desenho exagerado
      el("line", { x1: X - 90, x2: X + 90, y1: topo, y2: topo, stroke: "#b26a00", "stroke-width": 2, "stroke-dasharray": "6 4" }, gCena);
      texto(gCena, X + 96, topo + 5, "altura do desenho", { class: "sv-rotulo" });
      el("path", { d: "M" + (X - larg / 2) + " 240V" + (topo + desce) + "L" + X + " " + (topo + desce - 18) + "L" + (X + larg / 2) + " " + (topo + desce) + "V240z", fill: "#c9c4b6", stroke: TINTA, "stroke-width": 2 }, gCena);
      for (var y = 236; y > topo + desce + 4; y -= 10) el("line", { x1: X - larg / 2, x2: X + larg / 2, y1: y, y2: y, stroke: TINTA, "stroke-width": 0.7, opacity: 0.5 }, gCena);
      if (desce > 3) seta(gCena, X - 70, topo, X - 70, topo + desce, VERMELHO, 3);
      mostrar(m, [["Encolheu com o peso, no dia em que ficou pronto", Math.round(elastico * 100) + " cm"], ["Com " + a + (a === 1 ? " ano" : " anos") + " de retração e fluência", Math.round(total * 100) + " cm"],
        "O desenho exagera o encolhimento para dar para ver."]);
      veredito(m, "neutro", "O topo desceu " + Math.round(total * 100) + " cm. Por isso os andares são construídos um tiquinho mais altos que o desenho.");
      if (H >= 828 && a >= 30) cumprir(m, "Uns 30 cm! Quase a altura de uma régua escolar, num prédio que não se mexe de lugar.");
    });
  }

  // =====================================================================
  // 4.3 — Os 5 vilões na esponja quadriculada
  // =====================================================================
  function simCincoViloes(painel) {
    var m = moldura(painel, {
      id: "4.3", larg: 600, alt: 240,
      prancha: ["XXV", "Da esponja quadriculada e dos cinco esforços que a deformam"],
      intro: "Desenhe uma grade numa esponja e faça força: os quadradinhos mostram o esforço. Tração estica, compressão esmaga, flexão entorta, " +
        "torção torce e cisalhamento corta de lado. Todo colapso vem de um deles ou de uma combinação.",
      missao: "use os cinco vilões, um de cada vez.",
      nota: "As deformações estão exageradas para dar para ver, como numa esponja de verdade.",
    });
    var svg = m.svg;
    var vilao = escolha(m, { id: "sr43-vilao", nome: "Esforço", valor: "tracao",
      opcoes: [["tracao", "Tração"], ["compressao", "Compressão"], ["flexao", "Flexão"], ["torcao", "Torção"], ["cisalhamento", "Cisalhamento"]] });
    var forca = slider(m, { id: "sr43-forca", rotulo: "Força", nome: "Força aplicada, de 0 a 10", min: 0, max: 10, valor: 6, texto: function (v) { return v + " de 10"; } });
    var usados = {};
    var INFO = {
      tracao: ["puxa a peça e a estica (e ela afina um pouco)", "cabos e tirantes"],
      compressao: ["empurra a peça e a esmaga (e ela engorda um pouco)", "pilares e arcos"],
      flexao: ["entorta: em cima esmaga, embaixo estica, e no meio há uma linha que nem estica nem encolhe", "vigas e lajes"],
      torcao: ["torce a peça, como um pano molhado: as linhas retas viram espirais", "eixos e vigas de borda"],
      cisalhamento: ["faz uma camada escorregar sobre a outra: os quadrados viram losangos", "parafusos, rebites e pinos"],
    };
    var gCena = el("g", null, svg);
    var NX = 10, NY = 4, LX = 360, LY = 120, X0 = 120, Y0 = 60;

    aoMudar(m, function () {
      var v = vilao.valor(), f = Number(forca.value) / 10;
      if (f > 0) usados[v] = true;
      gCena.innerHTML = "";
      function ponto(u, w) { // u de 0 a 1 (comprimento), w de 0 a 1 (altura, 0 em cima)
        var x = u * LX, y = w * LY;
        if (v === "tracao") { x = x * (1 + 0.35 * f); y = (w - 0.5) * LY * (1 - 0.12 * f) + LY / 2; x -= LX * 0.175 * f; }
        else if (v === "compressao") { x = x * (1 - 0.3 * f) + LX * 0.15 * f; y = (w - 0.5) * LY * (1 + 0.15 * f) + LY / 2; }
        else if (v === "cisalhamento") { x = x + (0.5 - w) * LY * 0.9 * f; }
        else if (v === "torcao") { var ang = (u - 0.5) * 2.4 * f; y = LY / 2 + (w - 0.5) * LY * Math.cos(ang); x = x + (w - 0.5) * 30 * Math.sin(ang); }
        else if (v === "flexao") {
          // viga que verga para baixo: o centro da curva fica ACIMA dela, a uma distância R da linha neutra.
          // Fibra de baixo (z > 0) fica num raio maior: estica; a de cima, num raio menor: encolhe.
          var k = 0.0055 * f; // curvatura (1/px)
          if (k > 1e-6) {
            var R = 1 / k, th = (u - 0.5) * LX * k, z = (w - 0.5) * LY, r = R + z;
            x = LX / 2 + r * Math.sin(th);
            y = LY / 2 - R + r * Math.cos(th);
          }
        }
        return [X0 + x, Y0 + y];
      }
      // células coloridas pela mudança de comprimento (vermelho = esticou, azul = encolheu)
      for (var i = 0; i < NX; i++) for (var j = 0; j < NY; j++) {
        var a = ponto(i / NX, j / NY), b = ponto((i + 1) / NX, j / NY), c = ponto((i + 1) / NX, (j + 1) / NY), d = ponto(i / NX, (j + 1) / NY);
        var larg0 = LX / NX, largNova = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - d[0], c[1] - d[1])) / 2;
        var r = largNova / larg0 - 1, cor = "#f2df9c";
        if (r > 0.03) cor = "rgba(198,40,40," + Math.min(0.15 + r * 1.4, 0.7) + ")";
        else if (r < -0.03) cor = "rgba(0,151,167," + Math.min(0.15 - r * 1.4, 0.7) + ")";
        el("path", { d: "M" + n1(a[0]) + " " + n1(a[1]) + "L" + n1(b[0]) + " " + n1(b[1]) + "L" + n1(c[0]) + " " + n1(c[1]) + "L" + n1(d[0]) + " " + n1(d[1]) + "Z", fill: cor, stroke: TINTA, "stroke-width": 1 }, gCena);
      }
      // setas do esforço
      var mid = Y0 + LY / 2, esq = ponto(0, 0.5), dir = ponto(1, 0.5);
      if (f > 0) {
        if (v === "tracao") { seta(gCena, esq[0] - 8, mid, esq[0] - 50, mid, "#c75b12", 4); seta(gCena, dir[0] + 8, mid, dir[0] + 50, mid, "#c75b12", 4); }
        if (v === "compressao") { seta(gCena, esq[0] - 50, mid, esq[0] - 8, mid, "#c75b12", 4); seta(gCena, dir[0] + 50, mid, dir[0] + 8, mid, "#c75b12", 4); }
        if (v === "cisalhamento") { var t0 = ponto(0.5, 0), b0 = ponto(0.5, 1); seta(gCena, t0[0] - 40, t0[1] - 12, t0[0] + 40, t0[1] - 12, "#c75b12", 4); seta(gCena, b0[0] + 40, b0[1] + 14, b0[0] - 40, b0[1] + 14, "#c75b12", 4); }
        if (v === "flexao") { var cm = ponto(0.5, 0); seta(gCena, cm[0], cm[1] - 48, cm[0], cm[1] - 6, "#c75b12", 4); }
        if (v === "torcao") {
          el("path", { d: "M" + (esq[0] - 14) + " " + (mid - 40) + "a14 40 0 1 0 0 80", fill: "none", stroke: "#c75b12", "stroke-width": 3.5 }, gCena);
          el("path", { d: "M" + (dir[0] + 14) + " " + (mid + 40) + "a14 40 0 1 0 0 -80", fill: "none", stroke: "#c75b12", "stroke-width": 3.5 }, gCena);
        }
      }
      mostrar(m, [["Esforço", { tracao: "Tração", compressao: "Compressão", flexao: "Flexão", torcao: "Torção", cisalhamento: "Cisalhamento" }[v]], ["Onde aparece", INFO[v][1]]]);
      veredito(m, "neutro", "Este vilão " + INFO[v][0] + ".");
      if (["tracao", "compressao", "flexao", "torcao", "cisalhamento"].every(function (k) { return usados[k]; }))
        cumprir(m, "Você enfrentou os cinco! Na vida real eles quase sempre atacam juntos.");
    });
  }

  // =====================================================================
  // 4.6 — O material certo para cada peça
  // =====================================================================
  function simMateriais(painel) {
    var m = moldura(painel, {
      id: "4.6", larg: 600, alt: 252,
      prancha: ["XXVI", "Do cabo, do pilar e do telhado, e do material de cada um"],
      intro: "Cada material tem a sua personalidade: a pedra adora ser esmagada, a madeira é leve, o aço aguenta puxões e empurrões, " +
        "e o concreto armado junta o concreto (bom no esmagamento) com o aço (bom no puxão). Escolha o material de cada peça.",
      missao: "escolha o melhor material para as três peças.",
    });
    var svg = m.svg;
    var MATS = [["pedra", "Pedra"], ["madeira", "Madeira"], ["aco", "Aço"], ["concreto", "Concreto armado"]];
    var cabo = escolha(m, { id: "sr46-cabo", nome: "Cabo da ponte (é puxado)", valor: "pedra", opcoes: MATS });
    var pilar = escolha(m, { id: "sr46-pilar", nome: "Pilar do castelo (é esmagado)", valor: "madeira", opcoes: MATS });
    var telhado = escolha(m, { id: "sr46-telhado", nome: "Telhado leve de um galpão", valor: "concreto", opcoes: MATS });
    var NOTAS = {
      cabo: { aco: [2, "Aço: campeão contra puxões. Cabos de ponte são de aço!"], pedra: [0, "Pedra: racha fácil quando é puxada. Não existe cabo de pedra!"],
        madeira: [0, "Madeira: não dá para fazer um cabo longo e fino que aguente uma ponte."], concreto: [0, "Concreto armado: pesado e duro, não se curva como um cabo."] },
      pilar: { pedra: [2, "Pedra: adora ser esmagada. Castelos de pedra duram séculos!"], concreto: [2, "Concreto armado: ótimo contra esmagamento, como nos prédios de hoje."],
        aco: [1, "Aço: aguenta, mas peça fina comprimida pode flambar, e o fogo é inimigo dele."], madeira: [1, "Madeira: serve para pilares pequenos, mas o fogo é um perigo."] },
      telhado: { madeira: [2, "Madeira: leve e boa para vigas de telhado."], aco: [2, "Aço: treliças de aço leves cobrem grandes galpões."],
        concreto: [1, "Concreto armado: aguenta, mas é pesado demais para um telhado leve."], pedra: [0, "Pedra: pesadíssima e fraca para ser dobrada numa viga."] },
    };
    var COR = { pedra: "#d9c49a", madeira: "#b07a43", aco: "#9aa3a8", concreto: "#a8a8a2" };
    var gCena = el("g", null, svg);
    aoMudar(m, function () {
      var c = cabo.valor(), p = pilar.valor(), t = telhado.valor();
      var nc = NOTAS.cabo[c], np = NOTAS.pilar[p], nt = NOTAS.telhado[t];
      gCena.innerHTML = "";
      el("line", { x1: 0, x2: 600, y1: 210, y2: 210, class: "sv-linha-chao" }, gCena);
      // ponte com cabo
      el("rect", { x: 30, y: 60, width: 14, height: 150, fill: "#c9c4b6", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      el("rect", { x: 20, y: 150, width: 160, height: 8, fill: "#8f8a7f", stroke: TINTA, "stroke-width": 1.4 }, gCena);
      el("path", { d: "M37 64L170 150", stroke: TINTA, "stroke-width": nc[0] === 2 ? 4 : 9, "stroke-linecap": "round" }, gCena);
      el("path", { d: "M37 64L170 150", stroke: COR[c], "stroke-width": nc[0] === 2 ? 2 : 6, "stroke-linecap": "round" }, gCena);
      if (nc[0] === 0) el("path", { d: "M100 98l8 8-6 4 8 8", fill: "none", stroke: VERMELHO, "stroke-width": 2.4 }, gCena);
      texto(gCena, 100, 240, "cabo", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
      // pilar
      el("rect", { x: 270, y: 70, width: 60, height: 140, fill: COR[p], stroke: TINTA, "stroke-width": 2 }, gCena);
      el("rect", { x: 255, y: 58, width: 90, height: 14, fill: "#c9c4b6", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      if (np[0] < 2) el("path", { d: "M300 90l-6 18 8 10-6 16", fill: "none", stroke: np[0] === 0 ? VERMELHO : "#b26a00", "stroke-width": 2.4 }, gCena);
      texto(gCena, 300, 240, "pilar", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
      // galpão com telhado
      el("rect", { x: 420, y: 140, width: 150, height: 70, fill: "#ecdfc2", stroke: TINTA, "stroke-width": 2 }, gCena);
      el("path", { d: "M410 142L495 " + (nt[0] === 0 ? 112 : 92) + "L580 142Z", fill: COR[t], stroke: TINTA, "stroke-width": 2 }, gCena);
      if (nt[0] < 2) el("path", { d: "M495 " + (nt[0] === 0 ? 112 : 92) + "v18", stroke: nt[0] === 0 ? VERMELHO : "#b26a00", "stroke-width": 3 }, gCena);
      texto(gCena, 495, 240, "telhado", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
      mostrar(m, [nc[1], np[1], nt[1]]);
      var total = nc[0] + np[0] + nt[0];
      veredito(m, total === 6 ? "ok" : total >= 4 ? "alerta" : "perigo",
        total === 6 ? "Projeto aprovado: cada peça com o material que ela pede!" : total >= 4 ? "Quase: alguma peça ficou com um material que funciona, mas não é o melhor." : "Esse projeto não para de pé: há peças com o material errado.");
      if (total === 6) cumprir(m, "Material certo no lugar certo: é assim que se escolhe numa obra de verdade.");
    });
  }

  // =====================================================================
  // 5.1 — O guindaste de torre (contrapeso, tabela de carga e limitador)
  // =====================================================================
  function simGuindaste(painel) {
    var m = moldura(painel, {
      id: "5.1", larg: 600, alt: 270,
      prancha: ["XXVII", "Do guindaste, do contrapeso e do momento que não pode passar do limite"],
      intro: "O que tomba um guindaste não é só o peso da carga: é o peso vezes a distância até a torre (o momento). Quanto mais longe na lança, menos peso ele pode erguer. " +
        "Por isso todo guindaste tem uma tabela de carga e um limitador, que trava o içamento perto do limite.",
      missao: "descubra a carga máxima com o carrinho na ponta da lança, a 40 m.",
      nota: "O limite de 120 toneladas-metro é <b>deste modelo</b>; guindastes de verdade têm tabelas próprias. A regra (momento = carga × distância) é de verdade.",
    });
    var svg = m.svg;
    var carga = slider(m, { id: "sr51-carga", rotulo: "Carga no gancho", nome: "Carga no gancho, em toneladas", min: 0.5, max: 12, passo: 0.5, valor: 4, texto: function (v) { return fmt(v, 1) + " t"; } });
    var dist = slider(m, { id: "sr51-dist", rotulo: "Distância do carrinho até a torre", nome: "Distância do carrinho até a torre, em metros", min: 5, max: 40, valor: 20, texto: function (v) { return v + " m"; } });
    var semLim = chave(m, { id: "sr51-sem-limitador", rotulo: "Desligar o limitador (perigo!)" });
    var LIM = 120;
    chao(svg, 250, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var c = Number(carga.value), d = Number(dist.value), mom = c * d, uso = mom / LIM;
      var desligado = semLim.ligado(), passa = uso > 1;
      var tomba = passa && desligado, trava = passa && !desligado;
      gCena.innerHTML = "";
      var TX = 200, TOPO = 60, ESC = 8; // 1 m = 8 px na lança
      var g = el("g", { transform: tomba ? "rotate(14 " + (TX + 20) + " 250)" : "" }, gCena);
      el("rect", { x: TX - 30, y: 238, width: 60, height: 12, fill: "#9c9c94", stroke: TINTA, "stroke-width": 1.6 }, g);
      el("rect", { x: TX - 8, y: TOPO, width: 16, height: 180, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.6 }, g);
      for (var y = TOPO + 10; y < 236; y += 16) el("path", { d: "M" + (TX - 8) + " " + y + "l16 12M" + (TX + 8) + " " + y + "l-16 12", stroke: TINTA, "stroke-width": 0.9 }, g);
      el("rect", { x: TX - 8, y: TOPO - 6, width: 40 * ESC + 8, height: 10, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.6 }, g);
      el("rect", { x: TX - 110, y: TOPO - 6, width: 102, height: 10, fill: "#e3b84a", stroke: TINTA, "stroke-width": 1.6 }, g);
      el("rect", { x: TX - 108, y: TOPO + 4, width: 34, height: 30, fill: "#7d858c", stroke: TINTA, "stroke-width": 1.6 }, g);
      texto(g, TX - 91, TOPO + 50, "contrapeso", { class: "sv-numero", "text-anchor": "middle" });
      el("path", { d: "M" + (TX - 6) + " " + (TOPO - 6) + "L" + TX + " " + (TOPO - 30) + "L" + (TX + 6) + " " + (TOPO - 6), fill: "none", stroke: TINTA, "stroke-width": 1.6 }, g);
      var xc = TX + d * ESC, cabo = 80 + (trava ? 0 : 0);
      el("rect", { x: xc - 8, y: TOPO + 4, width: 16, height: 8, fill: "#5a3a1c" }, g);
      el("line", { x1: xc, y1: TOPO + 12, x2: xc, y2: TOPO + cabo, stroke: TINTA, "stroke-width": 1.4 }, g);
      var lado = 14 + c * 2.4;
      el("rect", { x: xc - lado / 2, y: TOPO + cabo, width: lado, height: lado * 0.8, fill: "#b5583a", stroke: TINTA, "stroke-width": 1.6 }, g);
      for (var k = 10; k <= 40; k += 10) texto(gCena, TX + k * ESC, TOPO - 14, k + " m", { class: "sv-numero", "text-anchor": "middle" });
      // medidor do momento
      el("rect", { x: 560, y: 80, width: 22, height: 150, rx: 4, fill: "#f3e7c9", stroke: TINTA, "stroke-width": 1.5 }, gCena);
      texto(gCena, 571, 72, "momento", { class: "sv-numero", "text-anchor": "middle" });
      el("rect", { x: 563, y: 228 - 145 * Math.min(uso / 1.3, 1), width: 16, height: 145 * Math.min(uso / 1.3, 1), rx: 2, fill: uso > 1 ? VERMELHO : uso > 0.9 ? "#d9b04a" : "#4f8a3b" }, gCena);
      el("line", { x1: 554, x2: 588, y1: 228 - 145 / 1.3, y2: 228 - 145 / 1.3, stroke: VERMELHO, "stroke-width": 2.4 }, gCena);
      mostrar(m, [["Momento da carga", fmt(mom, 0) + " t·m (" + c.toString().replace(".", ",") + " t × " + d + " m)"], ["Uso do limite", Math.round(uso * 100) + "%"], ["Na ponta (40 m), a tabela permite", "3 t"]]);
      if (tomba) veredito(m, "perigo", "Sem o limitador, o momento passou do limite e o guindaste tombou para a frente!");
      else if (trava) veredito(m, "alerta", "O limitador travou o içamento: com " + d + " m de lança, " + fmt(c, 1) + " t passam do limite.");
      else veredito(m, "ok", "Pode içar: o momento está em " + Math.round(uso * 100) + "% do limite.");
      if (d === 40 && Math.abs(c - 3) < 0.01) cumprir(m, "3 toneladas! Perto da torre ele ergue 12 t; na ponta, só 3: a distância multiplica o peso.");
    });
  }

  // =====================================================================
  // 5.3 — Os apoios e a ponte que cresce no calor
  // =====================================================================
  function simApoios(painel) {
    var m = moldura(painel, {
      id: "5.3", larg: 600, alt: 230,
      prancha: ["XXVIII", "Da ponte que cresce com o sol e do apoio que a deixa escorregar"],
      intro: "Cada tipo de apoio deixa a viga fazer certos movimentos: o <b>engaste</b> prende tudo, até o giro; o apoio <b>articulado</b> deixa girar; " +
        "o <b>rolete</b> (ou o bloco de neoprene) deixa girar e escorregar. Com o sol, a ponte cresce. Se nenhum apoio deixar ela escorregar, algo racha!",
      missao: "esquente a ponte 40 °C sem rachar nada.",
      nota: "O quanto a ponte cresce é de verdade (concreto e aço crescem cerca de 0,012 mm por metro a cada grau). O ponto em que racha (mais de 10 °C presa) é <b>deste modelo</b>.",
    });
    var svg = m.svg;
    var esq = escolha(m, { id: "sr53-esq", nome: "Apoio da esquerda", valor: "articulado", opcoes: [["engaste", "Engaste"], ["articulado", "Articulado"]] });
    var dir = escolha(m, { id: "sr53-dir", nome: "Apoio da direita", valor: "articulado", opcoes: [["articulado", "Articulado"], ["rolete", "Rolete (neoprene)"]] });
    var calor = slider(m, { id: "sr53-calor", rotulo: "Quanto o sol esquentou a ponte", nome: "Aumento de temperatura da ponte, em graus", min: 0, max: 40, valor: 0, texto: function (v) { return "+" + v + " °C"; } });
    chao(svg, 200, 600);
    var hach = hachura(svg);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var e = esq.valor(), d = dir.valor(), dt = Number(calor.value);
      var cresce = 50 * 0.012 * dt;                  // mm, para uma ponte de 50 m
      var presa = d !== "rolete", racha = presa && dt > 10;
      gCena.innerHTML = "";
      var X1 = 110, X2 = 490, Y = 120, dx = d === "rolete" ? Math.min(cresce * 1.2, 40) : 0;
      // pilares
      [X1, X2].forEach(function (x) { el("rect", { x: x - 18, y: Y + 22, width: 36, height: 58, fill: "#c9c4b6", stroke: TINTA, "stroke-width": 1.8 }, gCena); });
      if (racha) {
        el("path", { d: "M" + (X2 - 4) + " " + (Y + 24) + "l8 14-6 10 8 14", fill: "none", stroke: VERMELHO, "stroke-width": 3 }, gCena);
        el("path", { d: "M" + (X1 + 4) + " " + (Y + 24) + "l-8 14 6 10-8 14", fill: "none", stroke: VERMELHO, "stroke-width": 3 }, gCena);
      }
      // viga (cresce para a direita se puder)
      var arco = racha ? 10 : 0;
      el("path", { d: "M" + (X1 - 40) + " " + Y + "Q300 " + (Y - arco) + " " + (X2 + 40 + dx) + " " + Y + "v20Q300 " + (Y + 20 - arco) + " " + (X1 - 40) + " " + (Y + 20) + "z", fill: "#a8a8a2", stroke: TINTA, "stroke-width": 2 }, gCena);
      // apoio da esquerda
      if (e === "engaste") { el("rect", { x: X1 - 60, y: Y - 14, width: 22, height: 48, fill: hach, stroke: TINTA, "stroke-width": 1.4 }, gCena); }
      else el("path", { d: "M" + X1 + " " + (Y + 20) + "l-12 14h24z", fill: "#e3d3ad", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      // apoio da direita
      if (d === "rolete") el("rect", { x: X2 - 14 + dx * 0.5, y: Y + 20, width: 28, height: 10, rx: 3, fill: "#2b2b2b", stroke: TINTA, "stroke-width": 1.2 }, gCena);
      else el("path", { d: "M" + X2 + " " + (Y + 20) + "l-12 14h24z", fill: "#e3d3ad", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      if (dt > 0) {
        seta(gCena, 300, Y - 20, 260, Y - 20, "#c75b12", 3);
        seta(gCena, 300, Y - 20, 340, Y - 20, "#c75b12", 3);
        texto(gCena, 300, Y - 30, "sol: +" + dt + " °C", { class: "sv-rotulo", "text-anchor": "middle" });
      }
      var mov = { engaste: "nada (nem gira)", articulado: "só girar", rolete: "girar e escorregar" };
      mostrar(m, [["A ponte de 50 m cresceu", fmt(cresce, 0) + " mm"], ["Esquerda deixa", mov[e]], ["Direita deixa", mov[d]]]);
      if (racha) veredito(m, "perigo", "Os dois apoios seguram a ponte no lugar: ela quer crescer " + fmt(cresce, 0) + " mm, empurra os pilares e eles racham!");
      else if (presa && dt > 0) veredito(m, "alerta", "A ponte está sendo apertada pelos apoios. Mais um pouco de sol e algo racha.");
      else if (dt > 0) veredito(m, "ok", "O rolete deixou a ponte escorregar " + fmt(cresce, 0) + " mm: ninguém se machucou.");
      else veredito(m, "neutro", "Ponte fria, tudo tranquilo. Agora deixe o sol esquentar.");
      if (d === "rolete" && dt >= 40) cumprir(m, "É por isso que viadutos se apoiam em blocos de neoprene: a ponte respira com o calor.");
    });
  }

  // =====================================================================
  // 5.6 — Osso extra: tire uma coluna
  // =====================================================================
  function simRedundancia(painel) {
    var m = moldura(painel, {
      id: "5.6", larg: 600, alt: 220,
      prancha: ["XXIX", "Da laje sobre colunas e da coluna que some de repente"],
      intro: "Uma laje sobre colunas. E se uma coluna sumir de repente? Com só duas, cada uma é indispensável (estrutura <b>isostática</b>). " +
        "Com mais colunas, a carga procura outro caminho pelas vizinhas (<b>redundância</b>), desde que elas tenham força de sobra.",
      missao: "ache o MENOR número de colunas que deixa a laje de pé mesmo sem uma delas.",
      nota: "Neste modelo cada coluna aguenta 50% a mais do que a parte dela do peso, e a carga se divide por igual entre as que sobram.",
    });
    var svg = m.svg;
    var n = slider(m, { id: "sr56-colunas", rotulo: "Número de colunas", nome: "Número de colunas embaixo da laje", min: 2, max: 5, valor: 2, texto: function (v) { return v + " colunas"; } });
    var tirar = chave(m, { id: "sr56-tirar", rotulo: "Tirar uma coluna" });
    chao(svg, 200, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var N = Number(n.value), sem = tirar.ligado();
      var cap = 1.5 * 100 / N, sobra = sem ? N - 1 : N, parte = 100 / sobra;
      var cai = sem && (N === 2 || parte > cap + 1e-9), limite = sem && !cai && Math.abs(parte - cap) < 1e-9;
      gCena.innerHTML = "";
      var X0 = 80, X1 = 520, tirada = sem ? Math.floor(N / 2) : -1;
      var incl = cai ? 12 : 0;
      el("rect", { x: X0, y: 70, width: X1 - X0, height: 22, fill: "#a8a8a2", stroke: TINTA, "stroke-width": 2, transform: incl ? "rotate(" + incl + " " + X0 + " 92)" : "" }, gCena);
      for (var i = 0; i < N; i++) {
        var x = N === 1 ? 300 : X0 + 20 + i * (X1 - X0 - 40) / (N - 1);
        if (i === tirada) {
          el("rect", { x: x - 10, y: 92, width: 20, height: 108, fill: "none", stroke: TINTA, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, gCena);
          el("path", { d: "M" + (x - 14) + " 190l10-8 6 6 10-10", fill: "none", stroke: VERMELHO, "stroke-width": 2.4 }, gCena);
          continue;
        }
        var cheia = parte / cap;
        el("rect", { x: x - 10, y: 92, width: 20, height: 108, fill: cheia > 1 ? "#d9a48f" : cheia >= 0.999 ? "#e8cf8a" : "#c9c4b6", stroke: TINTA, "stroke-width": 1.8 }, gCena);
        seta(gCena, x, 30, x, 66, "#c75b12", 2 + Math.min(parte, 60) / 12);
      }
      mostrar(m, [["Cada coluna aguenta", fmt(cap, 0) + "% do peso total"], ["Cada coluna que sobrou carrega", sem && N === 2 ? "a laje perdeu metade do apoio" : fmt(parte, 0) + "% do peso total"]]);
      if (!sem) veredito(m, "neutro", "Tudo de pé. Agora tire uma coluna e veja se a laje tem caminho de sobra.");
      else if (N === 2) veredito(m, "perigo", "Desabou! Com duas colunas não há caminho de sobra: cada uma era indispensável.");
      else if (cai) veredito(m, "perigo", "As colunas que sobraram não aguentaram a carga extra e a laje caiu.");
      else if (limite) veredito(m, "alerta", "De pé, mas no limite: as colunas que sobraram estão carregando tudo o que aguentam.");
      else veredito(m, "ok", "De pé! A carga encontrou outro caminho pelas colunas vizinhas, e ainda sobra força.");
      if (sem && N === 3 && !cai) cumprir(m, "3 colunas! Com 2 não há caminho de sobra; com 3, as vizinhas seguram (no limite).");
    });
  }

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
    var agua = el("rect", { x: 0, y: 210, width: 600, height: 40, fill: "rgba(74,127,168,0.4)" }, svg);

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

  // ---------------------------------------------------------------------
  // Registro: estas runas passam a ter simulador próprio
  // ---------------------------------------------------------------------
  var NOVOS = {
    "1.3": simTriangulos, "1.4": simRepresa, "1.5": simCorrida, "1.6": simAutocura,
    "2.2": simMagdeburgo, "2.3": simRuptura, "2.4": simArcobotante, "2.5": simImpacto,
    "3.1": simTrelica, "3.2": simPatins, "3.3": simDensidade, "3.6": simGangorra,
    "4.1": simTensao, "4.2": simEncolhe, "4.3": simCincoViloes, "4.6": simMateriais,
    "5.1": simGuindaste, "5.3": simApoios, "5.6": simRedundancia,
    "6.1": simPendulo, "6.3": simDiploma, "6.6": simCabos,
  };
  Object.keys(NOVOS).forEach(function (id) { SIMULADORES_POR_RUNA[id] = NOVOS[id]; });
  // As peças ficam à mostra para as runas de cálculo (js/calculo/motor.js)
  // montarem as calculadoras com a mesma cara destes simuladores.
  window.simuladoresRunas = {
    NOVOS: Object.keys(NOVOS),
    pecas: {
      el: el, attr: attr, texto: texto, seta: seta, hachura: hachura, chao: chao,
      moldura: moldura, slider: slider, chave: chave, escolha: escolha, mostrar: mostrar,
      veredito: veredito, cumprir: cumprir, aoMudar: aoMudar,
      fmt: fmt, n1: n1, limitar: limitar,
      cores: { TINTA: TINTA, CIANO: CIANO, VERMELHO: VERMELHO },
    },
  };
})();
