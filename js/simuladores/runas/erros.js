/**
 * erros.js — SIMULADORES DOS ERROS FAMOSOS (Ilha Amaldiçoada, E.1 a E.6), jornada de 26/12/2026
 *
 * A Ilha só se lia. Agora cada queda se refaz: primeiro o jogador derruba a obra
 * como aconteceu de verdade, depois muda a decisão que faltou e vê ela ficar de pé.
 *
 * E.1 — Tacoma: a chapa cheia que torcia com o vento × a treliça aberta
 * E.2 — Quebec: a barra de baixo que saía da linha enquanto o braço avançava
 * E.3 — Hyatt: um tirante inteiro × dois emendados
 * E.4 — Millennium: quantas pessoas põem a ponte para dançar
 * E.5 — Pisa: as pausas que deixaram o chão endurecer, e a terra tirada do lado alto
 * E.6 — Vasa: lastro, largura do casco e as portinholas abertas
 *
 * As peças de montar vêm de simuladores-runas.js, carregado ANTES deste arquivo.
 * Os fundos ficam em js/ambiente/cenas-reais.js. Tirar este <script> devolve a
 * Ilha só de leitura (a E.7 continua com o "Monte Sua Ponte").
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, n1 = p.n1, limitar = p.limitar, fmt = p.fmt, el = p.el, attr = p.attr, texto = p.texto, seta = p.seta, moldura = p.moldura,
      slider = p.slider, chave = p.chave, mostrar = p.mostrar, escolha = p.escolha, veredito = p.veredito, cumprir = p.cumprir, aoMudar = p.aoMudar;
  var ESTICA = "#d32f2f", APERTA = "#0b5fa5"; // vermelho puxa, azul empurra

  function rotulo(pai, x, y, t, at) { at = at || {}; at.class = at.class || "sv-texto sp-letra"; at["text-anchor"] = at["text-anchor"] || "middle"; return texto(pai, x, y, t, at); }
  // plaquinha escura com letra clara, legível em cima de qualquer foto
  function placa(pai, x, y, larg, t, at) {
    var g = el("g", at || null, pai);
    el("rect", { x: x - larg / 2, y: y - 19, width: larg, height: 27, rx: 6, fill: "#2a1a0e", opacity: 0.86 }, g);
    g.letra = rotulo(g, x, y, t, { style: "fill:#ffe9b8;stroke:none" });
    return g;
  }
  // as estrelas extras do palco-vivo.js (carregado depois deste arquivo, antes de qualquer runa abrir)
  function estrelas(m, id, lista) { if (window.PV && window.PV.porEstrelas) window.PV.porEstrelas(m, id, lista); else m.estrela = function (i, fala) { if (!i) cumprir(m, fala); }; }
  function linha(ps, fecha) { return "M" + ps.map(function (q) { return n1(q[0]) + " " + n1(q[1]); }).join("L") + (fecha ? "Z" : ""); }
  function cor(base, k) { return "rgb(" + base.map(function (c) { return Math.round(limitar(c * k, 0, 255)); }).join(",") + ")"; }
  // o barulho da queda: uma vez por queda, e nunca ao abrir a página já no chão
  function baque(m, caiu, tipo) {
    if (caiu && m.noChao === false && typeof somTocar === "function") somTocar(tipo);
    m.noChao = !!caiu;
  }
  // lente redonda para ver um pedaço de perto
  function lente(svg, cx, cy, r, papel) {
    var id = p.novoId("lente"), c = el("clipPath", { id: id }, svg.querySelector("defs"));
    el("circle", { cx: cx, cy: cy, r: r }, c);
    el("circle", { cx: cx + 1, cy: cy + 4, r: r + 5, fill: "#120b06", opacity: 0.35 }, svg);
    el("circle", { cx: cx, cy: cy, r: r, fill: papel || "#f6ecd0" }, svg);
    var g = el("g", { "clip-path": "url(#" + id + ")" }, svg);
    el("circle", { cx: cx, cy: cy, r: r + 1.5, fill: "none", stroke: "#8a6420", "stroke-width": 6 }, svg);
    el("circle", { cx: cx, cy: cy, r: r + 3.6, fill: "none", stroke: "#f0cf7f", "stroke-width": 1.4 }, svg);
    return g;
  }
  // Roda a cena enquanto ela estiver à vista; para sozinha quando a runa fecha
  function animar(m, passo) {
    if (menosMovimento()) return false;
    var antes = 0, viu = false, espera = 0;
    function quadro(t) {
      if (m.raiz.isConnected) viu = true; else if (viu || ++espera > 240) return;
      if (viu && !document.hidden && m.raiz.offsetParent) passo(Math.min(0.05, (t - (antes || t)) / 1000), t / 1000);
      antes = t;
      requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
    return true;
  }
  // Olho de quem está em pé na ponte: fuga em (vx, vy), "foco" em px, altura do olho em m
  function olho(vx, vy, foco, alt) { return function (X, Y, Z) { return [vx + foco * X / Z, vy - foco * (Y - alt) / Z]; }; }
  function acaso(k) { var x = Math.sin(k * 127.1) * 43758.5; return x - Math.floor(x); }
  function fatias(z0, z1, N) { // mais fatias perto, menos longe: iguais em 1/z
    var r = []; for (var k = 0; k <= N; k++) r.push(1 / (1 / z0 + (1 / z1 - 1 / z0) * k / N)); return r;
  }

  // =====================================================================
  // E.1 — Tacoma Narrows, 1940
  // Acima do vento crítico, cada balanço rouba um pouco mais de energia do vento:
  // a torção cresce sozinha. Críticos deste modelo: 64 km/h com a chapa cheia
  // (caiu com 68) e 250 com a treliça aberta e funda da ponte nova.
  // =====================================================================
  function simTacoma(painel) {
    var m = moldura(painel, {
      id: "E.1", larg: 600, alt: 270,
      prancha: ["E.I", "Da ponte que dançou até cair"],
      intro: "Você está em pé na ponte de Tacoma. A lateral dela é uma <b>chapa cheia</b>, e o vento enrola atrás dela. " +
        "Suba o vento devagar e fique de olho no asfalto. Depois troque a chapa por uma <b>treliça aberta</b>, mais funda, como fizeram na ponte nova.",
      missao: "derrube a ponte com o vento de 1940; depois troque a lateral e segure um vento de 120 km/h.",
      nota: "Os 68 km/h são os do dia da queda. O ponto em que a torção dispara e a velocidade com que ela cresce são <b>deste modelo</b>: na ponte de verdade, a dança durou quase uma hora. As medidas são as reais: lateral de 2,4 m em 1940; treliça de 10 m e pista com grades por onde o ar passa, em 1950.",
    });
    estrelas(m, "E.1", ["segure um vento de 200 km/h", "segure 120 km/h sem trocar a chapa cheia"]);
    var svg = m.svg;
    var vento = slider(m, { id: "spe1-vento", rotulo: "Vento de lado", nome: "Vento de lado, em quilômetros por hora", min: 0, max: 200, passo: 4, valor: 20, texto: function (v) { return v + " km/h"; } });
    var lado = escolha(m, { id: "spe1-lado", nome: "Lateral da ponte", valor: "chapa", opcoes: [["chapa", "Chapa cheia"], ["trelica", "Treliça aberta"]] });
    var fundura = slider(m, { id: "spe1-altura", rotulo: "Altura da lateral", nome: "Altura da lateral da ponte, em metros", min: 1.6, max: 10, passo: 0.4, valor: 2.4, texto: function (v) { return fmt(v, 1) + " m" + (v === 2.4 ? " (a de 1940)" : v === 10 ? " (a de 1950)" : ""); } });
    var grade = chave(m, { id: "spe1-grade", rotulo: "Grades na pista" });
    var ver = olho(322, 108, 430, 5), Z = fatias(12.6, 150, 46), N = Z.length - 1, MEIA = 6.2;
    var gLonge = el("g", null, svg), gChapa = el("path", { fill: "#4f5a52", stroke: TINTA, "stroke-width": 0.6 }, svg), trel = el("path", { fill: "none", stroke: "#6f8a78", "stroke-width": 2.2 }, svg), gPista = el("g", null, svg), quads = [];
    // a torre do outro lado
    function T(X, Y) { return ver(X, Y, 150); }
    [-1, 1].forEach(function (s) { el("path", { d: linha([T(s * 8.6, -20), T(s * 7.6, 36), T(s * 6.2, 36), T(s * 6.8, -20)], true), fill: "#6f8a78", stroke: "#2b3a31", "stroke-width": 0.8 }, gLonge); });
    [[34, 36], [22, 24], [8, 10]].forEach(function (h) { el("path", { d: linha([T(-7, h[0]), T(-7, h[1]), T(7, h[1]), T(7, h[0])], true), fill: "#5f7868", stroke: "#2b3a31", "stroke-width": 0.6 }, gLonge); });
    for (var k = N - 1; k >= 0; k--) quads[k] = el("path", { stroke: "none" }, gPista);
    var beiras = el("path", { fill: "none", stroke: "#d8d2bd", "stroke-width": 2.6, "stroke-linejoin": "round" }, svg), faixas = el("path", { fill: "#e8d9a0" }, svg);
    var carro = el("g", null, svg);
    el("path", { d: "M-17 0v-12l5-10h24l5 10v12z", fill: "#7d2a22", stroke: TINTA, "stroke-width": 1.4 }, carro); el("path", { d: "M-10-13l3-6h14l3 6z", fill: "#cfe0e4" }, carro);
    [-14, 9].forEach(function (x) { el("rect", { x: x, y: -3, width: 6, height: 6, rx: 1.5, fill: "#1b1512" }, carro); });
    var pend = el("path", { fill: "none", stroke: "#2f3a36", "stroke-width": 1.1 }, svg), cabos = el("path", { fill: "none", stroke: "#26302c", "stroke-width": 4, "stroke-linecap": "round" }, svg);
    var furos = el("path", { fill: "#1d3a40", stroke: "#9aa39c", "stroke-width": 0.8 }, svg); svg.insertBefore(furos, carro);
    var ar = el("path", { fill: "none", stroke: "#ffffff", "stroke-width": 1.6, "stroke-linecap": "round", opacity: 0.6 }, svg);
    var gL = lente(svg, 76, 76, 60, "#dbe9ee"), fluxo = el("path", { fill: "none", stroke: "#3f7f96", "stroke-width": 1.8, "stroke-linecap": "round" }, gL), corte = el("g", null, gL);
    rotulo(svg, 76, 158, "de perfil", { style: "fill:#fff3d6;stroke:#2a1a0e;stroke-width:4;paint-order:stroke" });

    var e = { A: 0, cai: 0, caiu: false, dito: "" }, firme = 0, feitoQueda = false;
    // lateral mais funda, mais rígida; treliça e grades deixam o ar passar (fatores deste modelo)
    function critico() { return Math.round(64 * Math.sqrt(Number(fundura.value) / 2.4) * (lado.valor() === "chapa" ? 1 : 1.6) * (grade.ligado() ? 1.2 : 1)); }
    function desenhar(t) {
      var v = Number(vento.value), chapa = lado.valor() === "chapa", rad = Math.PI / 180, giro = Math.cos(t * 1.35 * Math.PI * 2 * 0.62), fdr = Number(fundura.value), mole = Math.min(1.3, Math.pow(v / critico(), 1.2) * (chapa ? 1.05 : 0.45) * Math.sqrt(2.4 / fdr));
      var A = e.A * giro, E = [], D = [];
      Z.forEach(function (z, i) {
        var u = (z - 14) / 136, th = A * Math.sin(u * Math.PI * 2) * rad, y = mole * Math.sin(u * Math.PI * 5) * Math.sin(t * 3.4) * (1 - e.A / 60);
        if (e.cai && u > 0.16 && u < 0.62) { y -= 5 * e.cai * e.cai * (1 + Math.sin(i * 2.3) * 0.12); th += e.cai * 0.6; }
        E.push([-MEIA * Math.cos(th), y - MEIA * Math.sin(th), z, th]); D.push([MEIA * Math.cos(th), y + MEIA * Math.sin(th), z, th]);
      });
      function P(q, dy) { return ver(q[0], q[1] - (dy || 0), q[2]); }
      function solto(i) { var u = (Z[i] - 14) / 136; return e.cai && u > 0.16 && u < 0.62; }
      var lat = "", bE = [], bD = [], fx = "", pd = "", cE = [], cD = [], fundoLado = fdr, fu = "", tl = "";
      for (var i = N - 1; i >= 0; i--) {
        var q = quads[i], some = solto(i) !== solto(i + 1);
        q.setAttribute("d", some ? "" : linha([P(E[i]), P(D[i]), P(D[i + 1]), P(E[i + 1])], true));
        q.setAttribute("fill", cor([112, 108, 101], 1 + E[i][3] * 0.9 + (i % 2 ? 0.015 : -0.015)));
        if (!some) {
          lat += linha([P(E[i]), P(E[i + 1]), P(E[i + 1], fundoLado), P(E[i], fundoLado)], true) + linha([P(D[i]), P(D[i + 1]), P(D[i + 1], fundoLado), P(D[i], fundoLado)], true);
          if (!chapa) [E, D].forEach(function (L) { tl += linha([P(L[i]), P(L[i + 1], fundoLado)]) + linha([P(L[i + 1]), P(L[i], fundoLado)]); });
          if (grade.ligado() && i % 3 === 0) [0.12, 0.42, 0.58, 0.88].forEach(function (g) { function mm(j, g) { return [E[j][0] * (1 - g) + D[j][0] * g, E[j][1] * (1 - g) + D[j][1] * g + 0.03, Z[j]]; } var d0 = g + 0.05; fu += linha([ver.apply(null, mm(i, g)), ver.apply(null, mm(i, d0)), ver.apply(null, mm(i + 1, d0)), ver.apply(null, mm(i + 1, g))], true); });
          if (i % 2 === 0) { // faixa do meio da pista
            var c1 = [(E[i][0] + D[i][0]) / 2, (E[i][1] + D[i][1]) / 2, Z[i]], c2 = [(E[i + 1][0] + D[i + 1][0]) / 2, (E[i + 1][1] + D[i + 1][1]) / 2, Z[i + 1]];
            fx += linha([ver(c1[0] - 0.12, c1[1] + 0.02, c1[2]), ver(c1[0] + 0.12, c1[1] + 0.02, c1[2]), ver(c2[0] + 0.12, c2[1] + 0.02, c2[2]), ver(c2[0] - 0.12, c2[1] + 0.02, c2[2])], true);
          }
        }
      }
      gChapa.setAttribute("d", lat); gChapa.setAttribute("fill", chapa ? "#4f5a52" : "#5b6f63"); gChapa.setAttribute("fill-opacity", chapa ? 1 : 0.22); furos.setAttribute("d", fu); trel.setAttribute("d", tl);
      faixas.setAttribute("d", fx);
      [E, D].forEach(function (L) { var a = "", novo = true; L.forEach(function (q, i) { if (solto(i)) { novo = true; return; } var c = P(q, -0.25); a += (novo ? "M" : "L") + n1(c[0]) + " " + n1(c[1]); novo = false; }); (L === E ? bE : bD).push(a); });
      beiras.setAttribute("d", bE + bD);
      // cabo principal em parábola e os pendurais
      Z.forEach(function (z, i) {
        var u = (z - 14) / 136, Y = 3 + 33 * Math.pow(2 * u - 1, 2) + (e.cai ? Math.sin(t * 3 + u * 9) * 0.8 : 0), a = ver(-7, Y, z), b = ver(7, Y, z);
        cE.push(a); cD.push(b);
        if (i % 2 === 1 && i < N) {
          var s = solto(i), pe = s ? ver(-7 + Math.sin(t * 4 + i) * 1.2, Y - 3, z) : P(E[i]), pd2 = s ? ver(7 + Math.sin(t * 4 + i) * 1.2, Y - 3, z) : P(D[i]);
          pd += "M" + n1(a[0]) + " " + n1(a[1]) + "L" + n1(pe[0]) + " " + n1(pe[1]) + "M" + n1(b[0]) + " " + n1(b[1]) + "L" + n1(pd2[0]) + " " + n1(pd2[1]);
        }
      });
      cabos.setAttribute("d", linha(cE) + linha(cD)); pend.setAttribute("d", pd);
      // o carro abandonado no meio do vão
      var ic = 15, mE = E[ic], mD = D[ic], c = ver(mE[0] * 0.25 + mD[0] * 0.75, mE[1] * 0.25 + mD[1] * 0.75, Z[ic]), esc = 430 * 1.9 / Z[ic] / 34;
      carro.setAttribute("transform", "translate(" + n1(c[0]) + " " + n1(c[1]) + ") rotate(" + n1(-mE[3] / rad) + ") scale(" + n1(esc * 100) / 100 + ")");
      // o vento passando
      var w = ""; if (v) for (var r = 0; r < 5 + v / 8; r++) { var x = ((t * (60 + v * 5) + r * 131) % 760) - 80, y0 = 34 + (r * 53) % 200, comp = 14 + v * 0.6; w += "M" + n1(x) + " " + y0 + "q" + n1(comp / 2) + " -4 " + n1(comp) + " 0"; }
      ar.setAttribute("d", w); ar.setAttribute("opacity", n1(0.3 + v / 320)); ar.setAttribute("stroke-width", n1(1.4 + v / 90));
      // a lente: o tabuleiro cortado e o ar em volta
      corte.innerHTML = "";
      corte.setAttribute("transform", "translate(76 78) rotate(" + n1(A * -0.9) + ")" + (e.cai ? " translate(0 " + n1(Math.min(90, 40 * e.cai * e.cai)) + ")" : ""));
      var alto = limitar(fdr * 5.2, 8, 52);
      if (!chapa) { el("path", { d: "M-34 0V" + alto + "H34V0M-34 " + alto + "L-17 0L0 " + alto + "L17 0L34 " + alto, fill: "none", stroke: "#4d6054", "stroke-width": 2.6, "stroke-linejoin": "round" }, corte); }
      else [-34, 34].forEach(function (x) { el("rect", { x: x - 2.2, y: -8, width: 4.4, height: 8 + alto, fill: "#4f5a52", stroke: TINTA, "stroke-width": 0.8 }, corte); });
      el("rect", { x: -35, y: -3, width: 70, height: 5, fill: "#77736b", stroke: TINTA, "stroke-width": 0.9 }, corte); if (grade.ligado()) [-26, -6, 6, 26].forEach(function (x) { el("rect", { x: x - 4, y: -3.6, width: 8, height: 6.2, fill: "#dbe9ee", stroke: "#3f7f96", "stroke-width": 0.8, "stroke-dasharray": "1.5 1.5" }, corte); });
      var f = "", s0 = (t * v * 0.9) % 22;
      if (v) [-34, -20, -4, 12, 28, 42].forEach(function (d, j) {
        for (var x0 = -14 + s0; x0 < 160; x0 += 22) {
          var perto = Math.abs(d) < 22, passou = x0 > 40, y1 = 78 + d;
          if (chapa && perto && passou) { var rr = (3 + (x0 - 40) * 0.06) * (grade.ligado() ? 0.6 : 1) * (0.7 + v / 200); if (j % 2) f += "M" + n1(x0) + " " + n1(y1) + "a" + n1(rr) + " " + n1(rr) + " 0 1 1 " + n1(rr) + " " + n1(rr); }
          else f += "M" + n1(x0) + " " + n1(y1) + "h11";
        }
      });
      fluxo.setAttribute("d", f);
    }
    function dizer() {
      var v = Number(vento.value), chapa = lado.valor() === "chapa", vc = critico(), passou = v >= vc;
      mostrar(m, [["Vento", v + " km/h"], ["A torção dispara a partir de", vc + " km/h"], ["Torção agora", fmt(e.A, 0) + "°"]]);
      if (e.caiu) veredito(m, "perigo", "Os pendurais arrebentaram um a um e o meio do vão despencou, com " + v + " km/h de vento. Troque a lateral ou baixe o vento para tentar outra vez.");
      else if (passou) veredito(m, "alerta", "Olhe o asfalto: a cada balanço a ponte rouba mais energia do vento, e a torção cresce sozinha.");
      else if (chapa && v >= 24) veredito(m, "alerta", "O asfalto sobe e desce como galope, mas ainda não torce. Era assim que ela ganhou o apelido de Gertie Galopante.");
      else if (chapa) veredito(m, "ok", "Vento fraco: a ponte quase não se mexe.");
      else veredito(m, v > vc * 0.8 ? "alerta" : "ok", v > vc * 0.8 ? "Segura por pouco: faltam " + (vc - v) + " km/h para a torção disparar." : "O ar atravessa a treliça em vez de enrolar atrás dela" + (Number(fundura.value) >= 5 ? ", e a lateral funda não deixa torcer" : "") + ". A ponte segue firme.");
      if (!passou && !e.caiu && v >= 200) m.estrela(1, "Vento de furacão, e ela só estremece. Funda, vazada e com grades: é a receita da ponte de 1950.");
      if (!passou && !e.caiu && chapa && v >= 120) m.estrela(2, "Dá para salvar a chapa cheia, mas ela precisa ficar enorme. Por isso a treliça ganhou.");
      if (feitoQueda && !chapa && v >= 120 && !passou && !e.caiu) m.estrela(0, "120 km/h e ela nem se torce. A lição de Tacoma: ponte leve também precisa de rigidez, e o vento precisa ter por onde passar.");
    }
    function recomecar() { e.cai = 0; e.caiu = false; baque(m, false); }
    var ultimo = "";
    var mexe = animar(m, function (dt, t) {
      var v = Number(vento.value), vc = critico();
      if (e.caiu) { e.cai = Math.min(4, e.cai + dt); }
      else if (v >= vc) { e.A = Math.min(46, Math.max(1.2, e.A) * (1 + dt * (0.55 + (v - vc) * 0.012))); if (e.A >= 45.9) { firme += dt; if (firme > 1.6) { e.caiu = true; baque(m, true, "queda"); e.cai = 0.01; feitoQueda = true; firme = 0; dizer(); } } }
      else { e.A = Math.max(0, e.A - dt * 16); firme = 0; }
      desenhar(t);
      var a = Math.round(e.A) + "|" + e.caiu; if (a !== ultimo) { ultimo = a; dizer(); }
    });
    aoMudar(m, function () {
      var v = Number(vento.value), est = lado.valor() + fundura.value + grade.ligado() + (v >= critico());
      if (est !== e.est) { if (e.caiu) { recomecar(); e.A = 0; } e.est = est; }
      if (!mexe) { e.caiu = v >= critico(); e.A = e.caiu ? 45 : 0; e.cai = e.caiu ? 1.6 : 0; if (e.caiu) feitoQueda = true; desenhar(0); }
      else if (!m.raiz.isConnected) desenhar(0.2);
      dizer();
    });
  }

  // =====================================================================
  // E.2 — Ponte de Quebec, 1907
  // Força na barra de baixo ~ (avanço)²; desvio = 3 mm ÷ (1 − força ÷ limite).
  // Com o limite de 1907 ajustado neste modelo, o desvio passa pelos 19 e 57 mm
  // que o inspetor mediu de verdade antes da queda.
  // =====================================================================
  function simQuebec(painel) {
    var m = moldura(painel, {
      id: "E.2", larg: 600, alt: 280,
      prancha: ["E.II", "Do gigante que não refez a conta"],
      intro: "O vão cresceu no papel, a ponte ficou mais pesada, e ninguém <b>refez a conta do peso</b>. A cada pedaço novo, a barra de baixo, perto do pilar, é mais apertada. " +
        "Avance a ponte e olhe essa barra pela lente: ela avisa antes de cair.",
      missao: "avance como em 1907 até a queda; depois refaça a conta, engrosse a barra e chegue ao meio do rio.",
      nota: "Os 19 mm e os 57 mm fora da linha são as medidas do inspetor (¾ e 2¼ de polegada), nos dias antes da queda. A força que derruba a barra e os pedaços do avanço são <b>deste modelo</b>. Na lente, a curva está aumentada.",
    });
    estrelas(m, "E.2", ["com a barra de 1907, chegue ao meio do rio aliviando a ponte", "pare a obra no último aviso: a barra de 40 a 60 mm fora da linha, sem cair"]);
    var svg = m.svg;
    var av = slider(m, { id: "spe2-avanco", rotulo: "Avanço sobre o rio", nome: "Quanto a ponte já avançou sobre o rio, em décimos do braço", min: 0, max: 10, passo: 0.5, valor: 3, texto: function (v) { return Math.round(v * 10) + "%"; } });
    var conta = escolha(m, { id: "spe2-conta", nome: "Barra de baixo", valor: "velha", opcoes: [["velha", "Como em 1907"], ["nova", "Conta refeita"]] });
    var peso = slider(m, { id: "spe2-peso", rotulo: "Peso de cada pedaço", nome: "Peso de cada pedaço da ponte, em porcentagem do peso de 1907", min: 60, max: 150, passo: 5, valor: 100, texto: function (v) { return v + "%" + (v === 100 ? " (como em 1907)" : ""); } });
    var PX = 196, PY = 206, gPilar = el("g", null, svg), gFixo = el("g", null, svg), gBraco = el("g", { class: "spe-braco" }, svg), gAgua = el("g", null, svg);
    // pilar de pedra
    el("ellipse", { cx: PX, cy: 252, rx: 60, ry: 7, fill: "#0b1a1c", opacity: 0.45 }, gPilar);
    el("path", { d: "M" + (PX - 24) + " " + PY + "h48l8 48h-64z", fill: "#a99f8a", stroke: TINTA, "stroke-width": 1.4 }, gPilar);
    [220, 236].forEach(function (y) { el("path", { d: "M" + (PX - 26 - (y - 206) / 8) + " " + y + "H" + (PX + 26 + (y - 206) / 8), stroke: "#6f6653", "stroke-width": 1 }, gPilar); });
    [-12, 8].forEach(function (x) { el("path", { d: "M" + (PX + x) + " 206v14m-14 0v16m20 0v16", stroke: "#6f6653", "stroke-width": 1 }, gPilar); });
    el("path", { d: "M" + (PX - 24) + " " + PY + "h12l4 48h-24z", fill: "#fff", opacity: 0.12 }, gPilar);
    // geometria: banzo de baixo curvo (apertado), de cima esticado
    function cima(u) { return 84 + 92 * Math.pow(u, 0.72); }
    function baixo(u) { return PY - 26 * Math.sin(Math.min(1, u) * Math.PI / 2); }
    function peca(g, a, b, larg, c, cl) { el("path", { d: "M" + n1(a[0]) + " " + n1(a[1]) + "L" + n1(b[0]) + " " + n1(b[1]), stroke: TINTA, "stroke-width": larg + 1.8, "stroke-linecap": "round" }, g); return el("path", { d: "M" + n1(a[0]) + " " + n1(a[1]) + "L" + n1(b[0]) + " " + n1(b[1]), stroke: c, "stroke-width": larg, "stroke-linecap": "round", class: cl || "" }, g); }
    function braco(g, sentido, n, passo, tens) {
      var N = Math.ceil(n), ant = null;
      for (var k = 0; k <= N; k++) {
        var u = Math.min(k, n) / 10, x = PX + sentido * u * 10 * passo, q = { c: [x, cima(u)], b: [x, baixo(u)] };
        if (ant) {
          var f = tens * Math.pow(1 - (k - 1) / 10.5, 1.2);
          peca(g, ant.b, q.c, 2.6, "#7e8b8e"); peca(g, ant.c, q.b, 2.2, "#93a0a2");
          peca(g, ant.c, q.c, 4.4, misto([137, 146, 148], [211, 47, 47], f)); peca(g, ant.b, q.b, k === 1 && sentido > 0 ? 7 : 6, misto([137, 146, 148], [11, 95, 165], f));
          el("path", { d: "M" + n1(ant.b[0]) + " " + n1(172) + "H" + n1(q.b[0]), stroke: "#4c3a2a", "stroke-width": 5 }, g);
          if (sentido > 0) { var hp = 3 + (Number(peso.value) - 60) * 0.19, wp = Math.max(0, q.b[0] - ant.b[0] - 5); el("rect", { x: n1(ant.b[0] + 2.5), y: n1(169 - hp), width: n1(wp), height: n1(hp), rx: 1, fill: Number(peso.value) > 100 ? "#8a4a34" : "#6f7d84", stroke: TINTA, "stroke-width": 1 }, g); }
        }
        if (k <= n) peca(g, q.c, q.b, k === 0 ? 7 : 3, "#87949a");
        ant = q;
      }
      return ant;
    }
    function misto(a, b, t) { t = limitar(t, 0, 1); return "rgb(" + a.map(function (c, i) { return Math.round(c + (b[i] - c) * t); }).join(",") + ")"; }
    var gL = lente(svg, 508, 74, 62), aponta = el("path", { fill: "none", stroke: "#f0cf7f", "stroke-width": 1.8, "stroke-dasharray": "5 4" }, svg);
    svg.insertBefore(aponta, gL.previousSibling.previousSibling); var gDiz = el("g", null, svg);
    var caiuAntes = false, feito = false;
    aoMudar(m, function () {
      var n = Number(av.value), nova = conta.valor() === "nova", kp = Number(peso.value) / 100, F = Math.pow(n / 10, 2) * kp, LIM = nova ? 2 : 0.7625, r = F / LIM, caiu = r >= 1, desvio = caiu ? 999 : 3 / (1 - r);
      if (caiu) feito = true; baque(m, caiu, "queda");
      gFixo.innerHTML = ""; gBraco.innerHTML = ""; gAgua.innerHTML = "";
      braco(gFixo, -1, 10, 19, Math.min(1, F * 0.8)); // o braço de trás, preso na margem
      el("rect", { x: -4, y: 166, width: 22, height: 46, fill: "#a99f8a", stroke: TINTA, "stroke-width": 1.2 }, gFixo);
      var ponta = braco(gBraco, 1, Math.max(n, 0.001), 27, Math.min(1, F * 1.1));
      // o guindaste que monta o pedaço seguinte
      if (n > 0) { el("path", { d: "M" + n1(ponta.c[0] - 14) + " " + n1(ponta.c[1] - 1) + "l8-26l20 6", fill: "none", stroke: "#3c2a18", "stroke-width": 3, "stroke-linejoin": "round" }, gBraco); el("path", { d: "M" + n1(ponta.c[0] + 14) + " " + n1(ponta.c[1] - 21) + "v18", stroke: "#23262a", "stroke-width": 1 }, gBraco); el("rect", { x: n1(ponta.c[0] + 6), y: n1(ponta.c[1] - 4), width: 16, height: 5, fill: "#8f8a7f", stroke: TINTA, "stroke-width": 0.8 }, gBraco); }
      gBraco.style.transformOrigin = PX + "px " + PY + "px";
      gBraco.style.transform = caiu ? "rotate(24deg) translate(6px, 12px)" : "";
      if (caiu) [[300, 268, 60], [380, 272, 70], [450, 268, 44]].forEach(function (a) { el("ellipse", { cx: a[0], cy: a[1], rx: a[2], ry: 8, fill: "none", stroke: "#e9f6f7", "stroke-width": 2.6, opacity: 0.75 }, gAgua); el("path", { d: "M" + (a[0] - 14) + " " + a[1] + "q4-26 0-34M" + a[0] + " " + a[1] + "q0-30 6-44M" + (a[0] + 14) + " " + a[1] + "q-2-20 6-30", fill: "none", stroke: "#fff", "stroke-width": 3, opacity: 0.7, "stroke-linecap": "round" }, gAgua); });
      // a lente
      aponta.setAttribute("d", caiu ? "" : "M" + (PX + 16) + " " + (PY - 5) + "Q330 60 446 74");
      gL.innerHTML = gDiz.innerHTML = "";
      var cx = 508, cy = 74, H = 47, b = caiu ? 40 : limitar(desvio * 0.55, 0, 40), larg = nova ? 13 : 8;
      el("path", { d: "M" + cx + " " + (cy - H - 14) + "V" + (cy + H + 14), stroke: "#8a6420", "stroke-width": 1.4, "stroke-dasharray": "4 4" }, gL);
      function eixo(t) { return [cx + b * Math.sin(Math.PI * t), cy - H + 2 * H * t]; }
      [-1, 1].forEach(function (s) {
        var d = ""; for (var k = 0; k <= 20; k++) { var q = eixo(k / 20); d += (k ? "L" : "M") + n1(q[0] + s * larg) + " " + n1(q[1]); }
        el("path", { d: d, fill: "none", stroke: TINTA, "stroke-width": nova ? 9 : 6.5 }, gL); el("path", { d: d, fill: "none", stroke: misto([137, 146, 148], [11, 95, 165], r), "stroke-width": nova ? 7 : 4.6 }, gL);
      });
      for (var j = 0; j < 9; j++) { var a1 = eixo(j / 9), a2 = eixo((j + 1) / 9), s = j % 2 ? 1 : -1; el("path", { d: "M" + n1(a1[0] - s * larg) + " " + n1(a1[1]) + "L" + n1(a2[0] + s * larg) + " " + n1(a2[1]), stroke: caiu && j > 2 && j < 7 ? "#8b1a1a" : "#5c6a6e", "stroke-width": nova ? 3.6 : 1.8, "stroke-dasharray": caiu && j > 2 && j < 7 ? "5 6" : "" }, gL); }
      seta(gL, cx, 8, cx, cy - H - 1, APERTA, 3.6); seta(gL, cx, 140, cx, cy + H + 1, APERTA, 3.6);
      placa(gDiz, 385, 34, 104, caiu ? "dobrou" : fmt(desvio, 0) + " mm");
      mostrar(m, [["Braço pronto", Math.round(n * 10) + "%"], ["Aperto na barra de baixo", fmt(r * 100, 0) + "% do que ela aguenta"], ["Fora da linha reta", caiu ? "dobrou de vez" : fmt(desvio, 0) + " mm"]]);
      if (caiu) veredito(m, "perigo", "Em quinze segundos, 19 mil toneladas de aço foram para o rio. A barra vinha avisando, e a ordem de parar não chegou à obra.");
      else if (!nova && n >= 10) veredito(m, "alerta", "Chegou com a barra velha, porque a ponte ficou mais leve. O peso manda na conta.");
      else if (!nova && desvio > 40) veredito(m, "perigo", fmt(desvio, 0) + " mm fora da linha! O inspetor mediu 57 dois dias antes da queda. Quem está lá em cima deveria descer agora.");
      else if (!nova && desvio > 14) veredito(m, "alerta", "A barra saiu 19 mm da linha. Os engenheiros acharam que ela já tinha vindo torta de fábrica.");
      else if (n >= 10) veredito(m, "ok", "O braço chegou ao meio do rio. Com o peso certo na conta, a barra ganhou aço e boas travas, e quase não saiu da linha.");
      else veredito(m, "ok", nova ? "Conta refeita com o peso de verdade: a barra está folgada." : "Por enquanto a barra está reta. Mas o peso de cada pedaço novo cai todo nela.");
      if (!nova && !caiu && n >= 10) m.estrela(1, "A barra era a mesma. O que derrubou a ponte foi o peso que ninguém somou de novo.");
      if (!nova && !caiu && desvio >= 40 && desvio <= 60) m.estrela(2, "Foi este aviso que o inspetor mandou em 1907. Você parou a tempo.");
      if (feito && nova && n >= 10 && !caiu) m.estrela(0, "A ponte cruzou o rio! Em 1917 foi assim: barras muito mais fortes, com a conta feita para o peso verdadeiro.");
    });
  }

  // =====================================================================
  // E.3 — Hyatt Regency, 1981 (em toneladas)
  // Peso próprio das duas passarelas numa ligação: 7,35 t neste modelo;
  // a ligação abria com 8,4 t (18,6 mil libras, a média medida no laudo oficial). São 6 ligações por passarela.
  // =====================================================================
  function simHyatt(painel) {
    var m = moldura(painel, {
      id: "E.3", larg: 600, alt: 290,
      prancha: ["E.III", "Do detalhe que dobrou a carga"],
      intro: "Duas passarelas, uma sobre a outra, penduradas no teto. No projeto, um <b>tirante inteiro</b> segurava as duas. Na obra, viraram <b>dois tirantes emendados</b>. " +
        "Ponha gente e olhe, na lente, a porca que segura a passarela de cima.",
      missao: "descubra com quantas pessoas a emenda abre; depois devolva o tirante inteiro e ponha 100 pessoas em cada passarela.",
      nota: "As 8,4 toneladas em que a ligação abria vêm do laudo oficial. O peso próprio e as pessoas de 70 kg, espalhadas por igual, são <b>deste modelo</b>. E um aviso do mesmo laudo: nem o tirante inteiro cumpria a norma da cidade; ele só não teria caído naquela noite. A dança somando 30% ao peso das pessoas e a chapa de reforço dobrando a ligação também são <b>deste modelo</b>.",
    });
    estrelas(m, "E.3", ["com a emenda e sem reforço, ponha o máximo de pessoas que não derruba", "salve a emenda: 100 pessoas dançando em cada passarela, sem trocar os tirantes"]);
    var svg = m.svg;
    var gente = slider(m, { id: "spe3-gente", rotulo: "Pessoas em cada passarela", nome: "Pessoas em cada passarela", min: 0, max: 100, passo: 4, valor: 12, texto: function (v) { return v + " pessoas"; } });
    var tir = escolha(m, { id: "spe3-tirante", nome: "Tirantes", valor: "dois", opcoes: [["dois", "Dois, emendados"], ["um", "Um só, inteiro"]] });
    var danca = chave(m, { id: "spe3-danca", rotulo: "Todo mundo dançando" }), refo = chave(m, { id: "spe3-reforco", rotulo: "Soldar uma chapa de reforço" });
    var CIMA = 112, BAIXO = 206, XS = [70, 200, 330], X1 = 22, X2 = 378, gTeto = el("g", null, svg), gTir = el("g", null, svg), gB = el("g", { class: "spe-cai" }, svg), gC = el("g", { class: "spe-cai" }, svg), gPo = el("g", null, svg);
    el("rect", { x: 0, y: 0, width: 400, height: 13, fill: "#4a321c", stroke: TINTA, "stroke-width": 1.4 }, gTeto);
    XS.forEach(function (x) { el("rect", { x: x - 11, y: 11, width: 22, height: 7, rx: 1, fill: "#6d6d6d", stroke: TINTA, "stroke-width": 1 }, gTeto); });
    var ROUPA = ["#7d2a22", "#2f5d7c", "#6b7c3a", "#b0732b", "#5a4a78", "#3d6d62", "#a14d5a", "#87652f"], PELE = ["#f0c9a0", "#c98f63", "#8a5a38", "#e0ad80"];
    function boneco(g, x, y, k, esc) {
      var b = el("g", { transform: "translate(" + n1(x) + " " + y + ") scale(" + (esc || 1) + ")" }, g);
      el("path", { d: "M-4 0v-11h8V0h-3v-8h-2v8z", fill: "#2f2a2a" }, b); el("path", { d: "M-5.4-10v-9q0-5 5.4-5t5.4 5v9z", fill: ROUPA[k % 8] }, b); el("circle", { cx: 0, cy: -28, r: 4.4, fill: PELE[k % 4] }, b); el("path", { d: "M-4.5-28.6a4.5 4.5 0 0 1 9 0q-4.5-2.6-9 0z", fill: ["#2a1a10", "#6b3d1c", "#1c1c1c", "#a87a3a"][(k * 3) % 4] }, b);
    }
    [gB, gC].forEach(function (g, i) {
      var y = i ? CIMA : BAIXO; g.gente = el("g", null, g);
      el("rect", { x: X1, y: y, width: X2 - X1, height: 9, fill: "#d8cfb8", stroke: TINTA, "stroke-width": 1.4 }, g); el("rect", { x: X1, y: y + 9, width: X2 - X1, height: 7, fill: "#7a7468", stroke: TINTA, "stroke-width": 1 }, g);
      XS.forEach(function (x) { el("rect", { x: x - 10, y: y + 5, width: 20, height: 15, fill: "#8f8a7f", stroke: TINTA, "stroke-width": 1.3 }, g); });
      el("rect", { x: X1, y: y - 20, width: X2 - X1, height: 20, fill: "#cfe6ee", opacity: 0.32 }, g); el("path", { d: "M" + X1 + " " + (y - 20) + "H" + X2, stroke: "#8a6420", "stroke-width": 3 }, g);
    });
    var gL = lente(svg, 494, 106, 88), gDiz = el("g", null, svg), feito = false;
    aoMudar(m, function () {
      var n = Number(gente.value), dois = tir.valor() === "dois", baile = danca.ligado(), rf = refo.ligado(), viva = n * 0.07 / 6 * (baile ? 1.3 : 1), cada = 7.35 / 2 + viva, F = dois ? 2 * cada : cada, LIM = rf ? 16.8 : 8.4, caiu = F >= LIM;
      if (caiu) feito = true; baque(m, caiu, "queda");
      [gB, gC].forEach(function (g, i) { g.gente.innerHTML = ""; g.gente.setAttribute("class", baile && !caiu ? "spe-baile" : ""); var q = Math.round(n / 4); for (var k = 0; k < q; k++) boneco(g.gente, X1 + 14 + ((k * 0.618 + i * 0.3) % 1) * (X2 - X1 - 28), i ? CIMA : BAIXO, k * 5 + i * 3, 0.92 + (k % 3) * 0.05); });
      gTir.innerHTML = "";
      XS.forEach(function (x) {
        var g = gTir;
        function vara(xx, y1, y2) { el("path", { d: "M" + xx + " " + y1 + "V" + y2, stroke: TINTA, "stroke-width": 5 }, g); el("path", { d: "M" + xx + " " + y1 + "V" + y2, stroke: "#c3c9cb", "stroke-width": 3 }, g); }
        if (dois) { vara(x - 4, 16, caiu ? CIMA + 22 : CIMA + 24); if (!caiu) vara(x + 4, CIMA + 6, BAIXO + 24); } else vara(x, 16, BAIXO + 24);
      });
      gC.style.transform = caiu ? "translateY(" + (BAIXO - CIMA + 32) + "px)" : ""; gB.style.transform = caiu ? "translateY(52px)" : "";
      gPo.innerHTML = "";
      if (caiu) for (var d = 0; d < 9; d++) el("ellipse", { cx: 30 + d * 44, cy: 268 + (d % 2) * 5, rx: 30, ry: 13, fill: "#d9cdb2", opacity: 0.5 }, gPo);
      // a lente: a viga-caixa da passarela de cima, a porca e quem puxa
      gL.innerHTML = gDiz.innerHTML = "";
      var cx = 494, cy = 106, a = F / LIM, sobe = caiu ? 34 : 10 * Math.pow(limitar(a, 0, 1), 6), xa = dois ? cx - 24 : cx, xb = cx + 24;
      function varao(x, y1, y2) { el("rect", { x: x - 6, y: y1, width: 12, height: y2 - y1, fill: "#c3c9cb", stroke: TINTA, "stroke-width": 1.4 }, gL); for (var y = y1 + 5; y < y2; y += 6) el("path", { d: "M" + (x - 6) + " " + y + "l12 -3", stroke: "#7f888b", "stroke-width": 0.9 }, gL); }
      varao(xa, 0, caiu ? cy + 6 : dois ? cy + 50 : 220);
      if (dois && !caiu) varao(xb, cy - 40, 220);
      // a caixa: dois perfis soldados; o fundo dela sobe em volta da porca quando a força chega ao limite
      el("rect", { x: cx - 62, y: cy - 26, width: 124, height: 52, fill: "#a39d90", stroke: TINTA, "stroke-width": 2, transform: caiu ? "translate(0 30)" : "" }, gL);
      el("path", { d: "M" + (cx - 62) + " " + cy + "h124", stroke: "#6f6a5e", "stroke-width": 2, transform: caiu ? "translate(0 30)" : "" }, gL);
      el("path", { d: "M" + (cx - 62) + " " + (cy + 26) + "H" + (xa - 22) + "Q" + (xa - 12) + " " + (cy + 26) + " " + (xa - 8) + " " + n1(cy + 26 - sobe * 1.2) + "H" + (xa + 8) + "Q" + (xa + 12) + " " + (cy + 26) + " " + (xa + 22) + " " + (cy + 26) + "H" + (cx + 62), fill: "#f6ecd0", stroke: a > 0.85 ? "#8b1a1a" : TINTA, "stroke-width": 2.4, transform: caiu ? "translate(0 30)" : "" }, gL);
      if (rf && !caiu) { el("rect", { x: xa - 34, y: cy + 14, width: 68, height: 13, fill: "#5f7f93", stroke: TINTA, "stroke-width": 1.6 }, gL); [-26, 26].forEach(function (d) { el("path", { d: "M" + (xa + d - 5) + " " + (cy + 27) + "l5-7 5 7z", fill: "#e0a52e", stroke: TINTA, "stroke-width": 0.8 }, gL); }); }
      function porca(x, y) { el("rect", { x: x - 15, y: y, width: 30, height: 5, fill: "#8d9699", stroke: TINTA, "stroke-width": 1.2 }, gL); el("rect", { x: x - 11, y: y + 5, width: 22, height: 12, rx: 2, fill: "#aeb6b9", stroke: TINTA, "stroke-width": 1.4 }, gL); }
      porca(xa, caiu ? cy - 4 : cy + 27 - sobe);
      if (dois && !caiu) porca(xb, cy - 44);
      if (!caiu) { seta(gL, xa - 34, cy + 38, xa - 34, cy + 38 + 0.1 + F * 4.4, ESTICA, 4.5); }
      placa(gDiz, cx, 222, 136, caiu ? "abriu!" : "porca: " + fmt(F, 1) + " t");
      mostrar(m, [["Cada passarela pesa, por ligação", fmt(cada, 1) + " t"], ["A porca de cima segura", fmt(F, 1) + " t (" + (dois ? "as duas passarelas" : "só a dela") + ")"], ["A ligação abre com", fmt(LIM, 1) + " t"]]);
      if (caiu) veredito(m, "perigo", "A porca atravessou a viga e as duas passarelas caíram. A emenda fez a de cima carregar também o peso da de baixo.");
      else if (dois && rf) veredito(m, "ok", "Com a chapa soldada, a viga não abre mais em volta da porca. O detalhe continuou ruim, mas alguém fez a conta dele.");
      else if (dois) veredito(m, "alerta", "De pé, mas olhe a conta: vazia, a porca de cima já segura mais de 7 das 8,4 toneladas possíveis. Sobra quase nada para a festa.");
      else veredito(m, "ok", "Cada passarela se pendura direto no tirante. A porca de cima só segura a passarela dela: metade da carga.");
      if (dois && !rf && !caiu && n >= 32 && 2 * (7.35 / 2 + (n + 4) * 0.07 / 6 * (baile ? 1.3 : 1)) >= LIM) m.estrela(1, n + " pessoas em cada, e nem mais quatro. No projeto, cabia muito mais que isso.");
      if (dois && rf && !caiu && baile && n >= 100) m.estrela(2, "Uma chapa de aço por ligação teria bastado. Faltou alguém conferir a emenda.");
      if (feito && !dois && n >= 100 && !caiu) m.estrela(0, "Mesmo com 100 pessoas em cada uma, a porca segura só " + fmt(F, 1) + " toneladas. O detalhe era o projeto inteiro.");
    });
  }

  // =====================================================================
  // E.4 — Millennium Bridge, 2000
  // Aqui o limite é 160 pessoas, na ordem do que os testes com gente de verdade
  // mostraram; com os amortecedores (mais de 20% do crítico) ele vai para milhares.
  // =====================================================================
  function simMillennium(painel) {
    var m = moldura(painel, {
      id: "E.4", larg: 600, alt: 280,
      prancha: ["E.IV", "Da multidão que acertou o passo"],
      intro: "Ninguém combinou nada. A ponte balança um tiquinho para o lado, cada pessoa abre as pernas para se equilibrar, e o passo dela empurra a ponte <b>no ritmo do balanço</b>. " +
        "Vá pondo gente aos poucos e descubra quando a ponte resolve dançar.",
      missao: "ache quantas pessoas fazem a ponte balançar; depois ligue os amortecedores e ponha as 280 em cima.",
      nota: "O limite de 160 pessoas é <b>deste modelo</b>, perto das 165 que os estudos da ponte de verdade apontam. O balanço está <b>aumentado</b> no desenho: na inauguração ele foi de uns 7 centímetros.",
    });
    estrelas(m, "E.4", ["sem amortecedores, ponha o máximo de gente que não faz a ponte dançar", "com a ponte dançando, acalme-a só tirando gente"]);
    var svg = m.svg;
    var gente = slider(m, { id: "spe4-gente", rotulo: "Pessoas na ponte", nome: "Pessoas na ponte", min: 0, max: 280, passo: 4, valor: 60, texto: function (v) { return v + " pessoas"; } });
    var am = chave(m, { id: "spe4-amortecedor", rotulo: "Ligar os amortecedores" });
    var ver = olho(300, 128, 430, 4.2), Z = fatias(10, 130, 30), N = Z.length - 1, MEIA = 3.2;
    var gBra = el("path", { fill: "none", stroke: "#8d979b", "stroke-width": 3, "stroke-linecap": "round" }, svg), gAm = el("path", { fill: "none", stroke: "#e0a52e", "stroke-width": 5, "stroke-linecap": "round" }, svg), base = el("path", { fill: "#5e666a" }, svg), quads = [], gP = el("g", null, svg);
    for (var k = N - 1; k >= 0; k--) quads[k] = el("path", { stroke: "none" }, gP);
    var cabos = el("path", { fill: "none", stroke: "#dfe5e6", "stroke-width": 5, "stroke-linecap": "round" }, svg), grade = el("path", { fill: "none", stroke: "#c9d2d4", "stroke-width": 1.4 }, svg), gG = el("g", null, svg), pes = [];
    var ROUPA = ["#7d2a22", "#2f5d7c", "#6b7c3a", "#b0732b", "#5a4a78", "#3d6d62", "#a14d5a", "#87652f"], PELE = ["#f0c9a0", "#c98f63", "#8a5a38", "#e0ad80"];
    for (k = 0; k < 70; k++) {
      var g = el("g", null, gG);
      el("ellipse", { cx: 0, cy: 0, rx: 9, ry: 2.4, fill: "#1a1410", opacity: 0.35 }, g);
      var pE = el("path", { d: "M-3 0v-16", stroke: "#2b2a30", "stroke-width": 5, "stroke-linecap": "round" }, g), pD = el("path", { d: "M3 0v-16", stroke: "#35333a", "stroke-width": 5, "stroke-linecap": "round" }, g);
      var tr = el("g", null, g); el("path", { d: "M-7-14v-13q0-7 7-7t7 7v13z", fill: ROUPA[k % 8] }, tr); el("path", { d: "M-7-26l-3 12M7-26l3 12", stroke: ROUPA[k % 8], "stroke-width": 3.4, "stroke-linecap": "round" }, tr); el("circle", { cx: 0, cy: -39, r: 5.6, fill: PELE[(k * 3) % 4] }, tr); el("path", { d: "M-5.8-39a5.8 5.8 0 0 1 11.6 0q-5.8-4-11.6 0z", fill: ["#2a1a10", "#6b3d1c", "#1c1c1c", "#a87a3a"][k % 4] }, tr);
      pes.push({ g: g, tr: tr, e: pE, d: pD, x: (acaso(k + 3) - 0.5) * 4.8, u: (k + acaso(k + 90) * 0.9) * 0.618034 % 1, f: k * 2.4, o: k });
    }
    var relogio = el("g", null, svg);
    el("path", { d: "M24 74a46 46 0 0 1 92 0z", fill: "#2a1a0e", opacity: 0.86 }, relogio); el("path", { d: "M34 70a36 36 0 0 1 72 0", fill: "none", stroke: "#6b9b52", "stroke-width": 7 }, relogio); el("path", { d: "M70 34a36 36 0 0 1 36 36", fill: "none", stroke: "#c0392b", "stroke-width": 7 }, relogio);
    var pont = el("path", { d: "M70 72V42", stroke: "#ffe9b8", "stroke-width": 3.4, "stroke-linecap": "round" }, relogio); el("circle", { cx: 70, cy: 72, r: 5, fill: "#f0cf7f" }, relogio);
    var pl = placa(svg, 70, 98, 104, "0 cm");
    var est = { a: 0 }, ultimo = "", dancou = false, W = 2 * Math.PI * 0.95;
    function limite() { return am.ligado() ? 5000 : 160; }
    function desenhar(t) {
      var n = Number(gente.value), S = Math.sin(t * W), forca = est.a / 7;
      function X(z) { return est.a / 7 * 1.7 * S * Math.sin(Math.PI * limitar((z - 10) / 120, 0, 1) * 0.86 + 0.42); }
      var bra = "", b = "", ca = [[], []], gr = "", amor = "";
      for (var i = N; i >= 0; i--) {
        var z = Z[i], x = X(z);
        if (i % 3 === 0) { var a1 = ver(x - 5.4, 0.9, z), a2 = ver(x - MEIA, -0.5, z), c1 = ver(x + 5.4, 0.9, z), c2 = ver(x + MEIA, -0.5, z); bra += linha([a1, a2]) + linha([c1, c2]); if (am.ligado()) amor += linha([ver(x - 4.6, 0.55, z), ver(x - 3.7, -0.15, z)]) + linha([ver(x + 4.6, 0.55, z), ver(x + 3.7, -0.15, z)]); }
        ca[0].unshift(ver(x - 5.4, 0.9, z)); ca[1].unshift(ver(x + 5.4, 0.9, z));
        if (i < N) {
          var x2 = X(Z[i + 1]);
          quads[i].setAttribute("d", linha([ver(x - MEIA, 0, z), ver(x + MEIA, 0, z), ver(x2 + MEIA, 0, Z[i + 1]), ver(x2 - MEIA, 0, Z[i + 1])], true));
          quads[i].setAttribute("fill", cor([176, 182, 184], i % 2 ? 1.02 : 0.96));
          b += linha([ver(x - MEIA, 0, z), ver(x + MEIA, 0, z), ver(x + MEIA, -0.5, z), ver(x - MEIA, -0.5, z)], true);
        }
        if (i % 2 === 0) [-MEIA, MEIA].forEach(function (s) { gr += linha([ver(x + s, 0, z), ver(x + s, 1.1, z)]); });
      }
      [-MEIA, MEIA].forEach(function (s) { gr += linha(Z.map(function (z) { return ver(X(z) + s, 1.1, z); })); });
      gBra.setAttribute("d", bra); gAm.setAttribute("d", amor); base.setAttribute("d", b); cabos.setAttribute("d", linha(ca[0]) + linha(ca[1])); grade.setAttribute("d", gr);
      // a gente: longe primeiro; no balanço, todos abrem o passo e caem no mesmo ritmo
      var q = Math.min(70, Math.round(n / 4)), vivos = [];
      pes.forEach(function (o) {
        if (o.o >= q) { o.g.setAttribute("display", "none"); return; }
        o.z = 13 + 95 * Math.pow(((o.u - t * 0.012) % 1 + 1) % 1, 1.5); vivos.push(o);
      });
      vivos.sort(function (a, b) { return b.z - a.z; }).forEach(function (o) {
        var c = ver(o.x + X(o.z), 0, o.z), esc = 430 * 1.75 / o.z / 45, junto = limitar(forca * 1.6, 0, 1), fase = (1 - junto) * (t * W + o.f) + junto * (t * W), abre = 3 + junto * 4.5, passo = Math.sin(fase);
        o.g.removeAttribute("display"); o.g.setAttribute("transform", "translate(" + n1(c[0]) + " " + n1(c[1]) + ") scale(" + n1(esc * 100) / 100 + ")");
        o.e.setAttribute("d", "M" + n1(-abre) + " " + n1(-Math.max(0, passo) * 4) + "L-2-16"); o.d.setAttribute("d", "M" + n1(abre) + " " + n1(-Math.max(0, -passo) * 4) + "L2-16");
        o.tr.setAttribute("transform", "rotate(" + n1(-passo * (2 + junto * 11)) + " 0 -10)");
        if (gG.lastChild !== o.g) gG.appendChild(o.g);
      });
      pont.setAttribute("transform", "rotate(" + n1(-80 + 160 * limitar(est.a / 7.2, 0, 1) + (est.a > 0.4 ? S * 4 : 0)) + " 70 72)");
      pl.letra.textContent = fmt(est.a, est.a >= 1 ? 0 : 1) + " cm";
    }
    function alvo() { var n = Number(gente.value), L = limite(); return n >= L ? 7 : 0.25 * n / Math.min(L, 400); }
    function dizer() {
      var n = Number(gente.value), L = limite(), solta = n >= L;
      if (solta) dancou = true;
      mostrar(m, [["Pessoas", n], ["A ponte dança a partir de", am.ligado() ? "uns milhares" : L + " pessoas"], ["Balanço para cada lado", fmt(est.a, est.a >= 1 ? 0 : 1) + " cm"]]);
      if (solta) veredito(m, "perigo", "Dançou! Todo mundo acertou o passo sem querer, e agora cada passo empurra a ponte um pouco mais.");
      else if (am.ligado()) veredito(m, "ok", "Os amortecedores engolem o empurrão de cada passo antes que ele vire balanço. Pode vir mais gente.");
      else if (n >= 130) veredito(m, "alerta", "Ainda firme, com os passos desencontrados. Mas falta pouca gente para isso mudar de repente.");
      else veredito(m, "ok", "Cada um anda no seu ritmo, e os empurrões se cancelam. A ponte quase não se mexe.");
      if (solta && !am.ligado() && est.a > 5) est.solta = true; if (am.ligado()) est.solta = false;
      if (!am.ligado() && !solta && n >= L - 4) m.estrela(1, n + " pessoas, e nem mais uma dúzia. Repare: a dança não vai chegando aos poucos, ela dispara.");
      if (est.solta && !solta && est.a < 1) m.estrela(2, "Foi o que fizeram no primeiro fim de semana: deixar entrar menos gente por vez.");
      if (dancou && am.ligado() && n >= 280) m.estrela(0, "280 pessoas e ela mal se mexe. A ponte de verdade ganhou 37 amortecedores como estes e reabriu em 2002.");
    }
    var mexe = animar(m, function (dt, t) {
      var A = alvo(); est.a += (A > est.a ? (A > 1 ? Math.max(0.25, est.a * 0.75) : 1) : -4) * dt; if (A < 1 ? Math.abs(est.a - A) < 0.12 : est.a > A) est.a = A; est.a = Math.max(0, est.a);
      desenhar(t); var a = fmt(est.a, est.a >= 1 ? 0 : 1); if (a !== ultimo) { ultimo = a; dizer(); }
    });
    aoMudar(m, function () { if (!mexe) { est.a = alvo(); desenhar(0.26); } else if (!m.raiz.isConnected) desenhar(0.2); dizer(); });
  }

  // =====================================================================
  // E.5 — Torre de Pisa, 1173 a 2001
  // Inclinações da história: 0,2° em 1178; 0,6° em 1278; 1,6° em 1360; 5,5° em 1990.
  // Terra tirada: 120 litros por dia davam 6 segundos de arco por dia; em 300
  // dias, meio grau, ou 44 cm no sétimo andar.
  // =====================================================================
  function simPisa(painel) {
    var m = moldura(painel, {
      id: "E.5", larg: 600, alt: 300,
      prancha: ["E.V", "Da torre que tropeçou e virou lenda"],
      intro: "Debaixo da torre há areia e uma argila mole, que <b>endurece quando fica muito tempo apertada</b>. As guerras pararam a obra por quase cem anos, e o chão aproveitou. " +
        "Construa das duas maneiras. Depois faça como os engenheiros de 1999: tire terra do lado <b>alto</b>.",
      missao: "veja no que dá erguer tudo sem parar; depois construa os 8 andares com as pausas e traga o topo 44 cm de volta.",
      nota: "Com as pausas, as inclinações são as da história, e tirar 120 litros de terra por dia endireitava mesmo 6 segundos de arco por dia. O andar em que a torre sem pausa cai é <b>deste modelo</b>: os estudos dizem que, se a obra não tivesse parado perto do quarto andar, o chão teria cedido. Também é <b>deste modelo</b> a queda ao cavar do lado errado.",
    });
    estrelas(m, "E.5", ["descubra o que acontece se a terra sair do lado errado", "traga o topo exatamente 22 cm de volta"]);
    var svg = m.svg;
    var obra = escolha(m, { id: "spe5-obra", nome: "A obra", valor: "direto", opcoes: [["direto", "Sem parar"], ["pausas", "Com as pausas"]] });
    var andares = slider(m, { id: "spe5-andares", rotulo: "Andares prontos", nome: "Andares prontos", min: 0, max: 8, valor: 2, texto: function (v) { return v + (v === 1 ? " andar" : " andares"); } });
    var terra = slider(m, { id: "spe5-terra", rotulo: "Dias tirando terra debaixo da torre", nome: "Dias tirando terra debaixo da torre", min: 0, max: 300, passo: 10, valor: 0, texto: function (v) { return v + " dias"; } });
    var onde = escolha(m, { id: "spe5-onde", nome: "Tirar a terra", valor: "alto", opcoes: [["alto", "Do lado alto"], ["baixo", "Do lado que afunda"]] }), cxOnde = m.controles.lastElementChild;
    var CX = 300, Y = 214, L = 84, gSolo = el("g", null, svg), gT = el("g", { class: "spe-torre" }, svg), gFrente = el("g", null, svg), feito = false;
    var idM = p.novoId("spe5m"), dg = el("linearGradient", { id: idM }, svg.querySelector("defs"));
    [[0, "#fdf6e4"], [0.35, "#efe4c8"], [0.75, "#c9b994"], [1, "#a08f6b"]].forEach(function (c) { el("stop", { offset: c[0], "stop-color": c[1] }, dg); });
    var H = [27, 21, 20, 20, 20, 20, 20, 17]; // altura de cada andar no desenho
    aoMudar(m, function () {
      var direto = obra.valor() === "direto", n = Number(andares.value), pronta = !direto && n === 8, dias = pronta ? Number(terra.value) : 0;
      var errado = onde.valor() === "baixo"; (terra.closest(".sr-slider") || terra.parentNode).hidden = !pronta; cxOnde.hidden = !pronta;
      var graus = direto ? [0, 0.1, 0.4, 1.2, 3.6][n] : [0, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 1.6, 5.5][n], caiu = direto && n >= 5;
      if (caiu) { graus = 78; feito = true; } baque(m, caiu, "queda");
      graus += (errado ? 1 : -1) * dias * 6 / 3600; var tombou = errado && dias >= 120; if (tombou) { graus = 78; caiu = true; baque(m, true, "queda"); }
      var ano = direto ? ["1173", "1174", "1176", "1178", "1180", "1182", "1184", "1186", "1188"][n] : ["1173", "1174", "1176", "1178 (e a obra para)", "1272", "1274", "1276", "1278 (para outra vez)", dias ? "2001" : "1990"][n];
      // o chão: a argila escurece onde foi apertada por mais tempo
      gSolo.innerHTML = ""; gFrente.innerHTML = "";
      var aperto = limitar(n / 8, 0, 1), bulbo = direto ? 0.3 : 0.62;
      el("path", { d: "M" + (CX - 50) + " " + (Y + 8) + "Q" + (CX - 74) + " " + (Y + 68) + " " + CX + " " + (Y + 80) + "Q" + (CX + 74) + " " + (Y + 68) + " " + (CX + 50) + " " + (Y + 8) + "Z", fill: direto ? "#c98a4a" : "#4a3524", opacity: n1(bulbo * aperto * 100) / 100 }, gSolo);
      gT.innerHTML = "";
      el("ellipse", { cx: CX, cy: Y + 3, rx: 58, ry: 6, fill: "#120b06", opacity: 0.4 }, gT);
      el("rect", { x: CX - 47, y: Y - 2, width: 94, height: 15, fill: "#b7a884", stroke: TINTA, "stroke-width": 1.4 }, gT); // o alicerce raso
      var y = Y - 2;
      for (var k = 0; k < n; k++) {
        var sino = k === 7, l = (sino ? 58 : k ? L - 4 : L), h = H[k]; y -= h;
        el("rect", { x: CX - l / 2, y: y, width: l, height: h, fill: "url(#" + idM + ")", stroke: TINTA, "stroke-width": 1.1 }, gT);
        var na = sino ? 4 : k ? 9 : 6, la = l / na;
        for (var j = 0; j < na; j++) { var ca = CX - l / 2 + la * (j + 0.5), r = la * 0.33, alt = k ? h * 0.72 : h * 0.8; el("path", { d: "M" + n1(ca - r) + " " + n1(y + h - 1.5) + "V" + n1(y + h - alt + r) + "a" + n1(r) + " " + n1(r) + " 0 0 1 " + n1(2 * r) + " 0V" + n1(y + h - 1.5) + "z", fill: k ? "#6a5a40" : "#8d7c5a", opacity: 0.85 }, gT); }
        el("rect", { x: CX - l / 2 - 2.5, y: y - 1.5, width: l + 5, height: 3.4, fill: "#f7eed6", stroke: TINTA, "stroke-width": 0.7 }, gT);
      }
      gT.style.transformOrigin = (caiu ? CX + 44 : CX) + "px " + Y + "px"; gT.style.transform = "translateY(" + n1(aperto * (direto ? 7 : 5)) + "px) rotate(" + n1(graus * 100) / 100 + "deg)";
      // prumo: a linha reta que a torre devia seguir
      if (n > 3 && !caiu) { el("path", { d: "M" + CX + " " + (Y - 4) + "V24", stroke: "#fff", "stroke-width": 2, "stroke-dasharray": "6 5" }, gFrente); }
      var fora = n === 8 && !caiu ? 4.41 + (errado ? 1 : -1) * dias * 0.44 / 300 : 0; // 6 segundos de arco por dia: 44 cm em 300 dias
      if (dias) for (var d = 0; d < 5; d++) { // os furos inclinados do lado alto (norte)
        var xf = 150 + d * 9, lx = errado ? function (x) { return 2 * CX - x; } : function (x) { return x; }; el("path", { d: "M" + lx(xf - 40) + " " + (Y - 26) + "L" + lx(xf + 78) + " " + (Y + 34), stroke: "#3b3b3b", "stroke-width": 3.4 }, gFrente);
        el("ellipse", { cx: lx(xf + 80), cy: Y + 35, rx: n1(3 + dias / 30), ry: n1(2 + dias / 50), fill: "#1f130a" }, gFrente);
      }
      if (dias) { // o monte de terra tirada
        var mh = 6 + dias / 9, mx = errado ? 510 : 90; el("path", { d: "M" + n1(mx - mh * 1.7) + " " + (Y - 2) + "Q" + n1(mx - mh * 0.5) + " " + n1(Y - 2 - mh * 1.25) + " " + mx + " " + n1(Y - 2 - mh) + "Q" + n1(mx + mh * 0.8) + " " + n1(Y - mh * 0.8) + " " + n1(mx + mh * 1.7) + " " + (Y - 2) + "Z", fill: "#7a5632", stroke: TINTA, "stroke-width": 1.2 }, gFrente);
      }
      if (n === 8 && !caiu) { // a lente: o sétimo andar visto de perto, contra o prumo
        lente(svg, 508, 92, 66, "#cfe0e6"); var GL = svg.lastChild.previousSibling.previousSibling, fim = gFrente; while (svg.lastChild !== gFrente && fim.nextSibling) fim.appendChild(fim.nextSibling);
        GL.innerHTML = ""; var xp = 464, xt = xp + fora * 17; el("rect", { x: n1(xt), y: 70, width: 90, height: 90, fill: "url(#" + idM + ")", stroke: TINTA, "stroke-width": 1.6 }, GL); el("rect", { x: n1(xt - 5), y: 66, width: 100, height: 8, fill: "#f7eed6", stroke: TINTA, "stroke-width": 1.2 }, GL);
        if (dias) { var x0 = xp + 53.3 * 0.86 * Math.tan(5.5 * Math.PI / 180) * 17; el("path", { d: "M" + n1(x0) + " 60V160", stroke: "#8b1a1a", "stroke-width": 2, "stroke-dasharray": "4 4" }, GL); }
        el("path", { d: "M" + xp + " 20V160", stroke: "#1b1512", "stroke-width": 2 }, GL); el("path", { d: "M" + xp + " 146l-5 -10h10z", fill: "#8a6420" }, GL); seta(GL, xp + 3, 108, xt - 2, 108, "#0b5fa5", 3); placa(gFrente, 508, 178, 116, fmt(fora, 2) + " m");
      }
      rotulo(gFrente, 66, Y + 24, "lado alto", { style: "fill:#fff3d6;stroke:#2a1a0e;stroke-width:4;paint-order:stroke" }); rotulo(gFrente, 530, Y + 24, "lado que afunda", { style: "fill:#fff3d6;stroke:#2a1a0e;stroke-width:4;paint-order:stroke" });
      placa(gFrente, 106, 40, 190, ano);
      mostrar(m, [["Inclinação", caiu ? "caiu" : fmt(graus, 1) + "°"], ["Sétimo andar fora do prumo", caiu ? "—" : n < 7 ? "ainda não existe" : fmt(n === 8 ? fora : 45.8 * Math.tan(graus * Math.PI / 180), 2) + " m"], ["Trazida de volta", dias && !errado ? fmt(dias * 0.44 / 3, 0) + " cm" : "0 cm"]]);
      if (tombou) veredito(m, "perigo", "Você cavou justo do lado que já afundava. A torre perdeu o apoio e tombou.");
      else if (caiu) veredito(m, "perigo", "O chão cedeu. A argila não teve tempo de endurecer, e o peso de cada andar novo afundou mais o lado mole.");
      else if (direto && n === 4) veredito(m, "perigo", "Quarto andar e ela já entorta depressa. Mais um andar e o chão não segura.");
      else if (direto) veredito(m, n > 2 ? "alerta" : "ok", n > 2 ? "O chão está cedendo do lado mole. Continuar assim, sem parar, é perigoso." : "Poucos andares, pouco peso. O chão mole ainda segura.");
      else if (n < 8) veredito(m, "ok", n >= 4 ? "Depois de quase cem anos parada, a argila apertada endureceu. Agora ela aguenta mais andares." : "A obra anda devagar. No terceiro andar vem a guerra, e o chão vai ter tempo.");
      else if (!dias) veredito(m, "alerta", "Os oito andares ficaram de pé, mas a torre foi entortando devagar, século após século. Em 1990 ela estava perto de cair.");
      else if (errado) veredito(m, "perigo", "Do lado errado! A cada dia ela entorta mais. Pare de cavar ou mude de lado.");
      else if (dias < 300) veredito(m, "ok", "O chão do lado alto cede um pouquinho, e a torre volta um pouquinho. Sem pressa: são só uns 120 litros por dia.");
      else veredito(m, "ok", "A torre voltou meio grau: 44 cm no sétimo andar. Continua torta, como o mundo gosta, e agora está segura.");
      if (tombou) m.estrela(1, "Os engenheiros testaram antes numa sapata de concreto ao lado, para ter certeza do lado e da quantidade.");
      if (!errado && dias === 150) m.estrela(2, "150 dias, 22 cm. A terra saía aos baldinhos, e a torre respondia dia a dia.");
      if (feito && dias >= 300 && !errado) m.estrela(0, "Salva! O remédio não foi segurar a torre: foi mexer no chão, com paciência.");
    });
  }

  // =====================================================================
  // E.6 — O Vasa, 1628
  // Conta simplificada de estabilidade: GM = KB + BM − KG, com 1.210 t, boca de
  // 11,7 m e calado de 4,8 m (medidas do navio). Uma rajada repentina deita o
  // navio o dobro do que o mesmo vento constante. O KG de 1628 é deste modelo.
  // =====================================================================
  function contaVasa(lastro, largo, km, fechadas) {
    var B = largo ? 12.7 : 11.7, D = 1210 + lastro, T = (largo ? 4.5 : 4.8) + lastro / 446, KB = 0.583 * T, BM = 3.45 * Math.pow(B / 11.7, 3) * 1210 / D;
    var KG = (1210 * 6.15 + lastro) / D, GM = KB + BM - KG, v = km / 3.6, port = (largo ? 1.5 : 1.2) - lastro / 446 + (fechadas ? 2 : 0);
    var s = 2 * 6000 * v * v / (D * 1000 * 9.81 * GM), ang = s >= 1 ? 90 : Math.asin(s) * 180 / Math.PI, entra = Math.atan(port / (B / 2)) * 180 / Math.PI;
    return { T: T, GM: GM, ang: ang, entra: entra, port: port, afunda: ang >= entra };
  }
  function simVasa(painel) {
    var m = moldura(painel, {
      id: "E.6", larg: 600, alt: 330,
      prancha: ["E.VI", "Do navio que afundou na estreia"],
      intro: "O Vasa cortado ao meio, visto de frente. Peso alto demais, casco estreito, pouca pedra no fundo e as <b>portinholas dos canhões abertas</b> perto da água. " +
        "Solte a rajada e veja por onde o mar entra. Depois conserte o navio.",
      missao: "afunde o Vasa como em 1628; depois mude o que quiser até ele aguentar uma rajada de 50 km/h.",
      nota: "Peso (1.210 toneladas), largura e fundura do casco são as do navio de verdade. A conta é simplificada, e a altura do peso é <b>deste modelo</b>, ajustada para ele tombar com cerca de 15 km/h de vento, o que os estudos calculam para a rajada do acidente. Repare: lastro demais também é problema, porque o navio afunda mais e as portinholas chegam perto da água.",
    });
    estrelas(m, "E.6", ["no casco estreito e com as portinholas abertas, aguente 34 km/h", "aguente 60 km/h no casco estreito com o menor lastro possível"]);
    var svg = m.svg;
    var raj = slider(m, { id: "spe6-rajada", rotulo: "Rajada de vento", nome: "Rajada de vento, em quilômetros por hora", min: 0, max: 60, passo: 2, valor: 14, texto: function (v) { return v + " km/h"; } });
    var las = slider(m, { id: "spe6-lastro", rotulo: "Mais pedra no fundo", nome: "Lastro a mais no fundo, em toneladas", min: 0, max: 300, passo: 20, valor: 0, texto: function (v) { return "+" + v + " t"; } });
    var casco = escolha(m, { id: "spe6-casco", nome: "Casco", valor: "estreito", opcoes: [["estreito", "11,7 m, como foi"], ["largo", "12,7 m"]] });
    var fech = chave(m, { id: "spe6-fechar", rotulo: "Fechar as portinholas" });
    var AGUA = 176, CX = 300, E = 11, gN = el("g", { class: "spe-navio" }, svg), gA = el("g", null, svg), gI = el("g", null, svg), afundou = false;
    var idC = p.novoId("spe6c"), dg = el("linearGradient", { id: idC }, svg.querySelector("defs"));
    [[0, "#5c3a1e"], [0.4, "#a8713c"], [0.62, "#8c5a2d"], [1, "#3f2612"]].forEach(function (c) { el("stop", { offset: c[0], "stop-color": c[1] }, dg); });
    el("rect", { x: 0, y: AGUA, width: 600, height: 160, fill: "#12606f", opacity: 0.45 }, gA); // a água passa na frente do casco
    el("path", { d: "M0 " + AGUA + "q25-4 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0", fill: "none", stroke: "#e6f6f7", "stroke-width": 2.4, opacity: 0.85, class: "spe-onda" }, gA);
    aoMudar(m, function () {
      var km = Number(raj.value), L = Number(las.value), largo = casco.valor() === "largo", f = fech.ligado(), c = contaVasa(L, largo, km, f), b = (largo ? 12.7 : 11.7) / 2 * E, Yq = AGUA + c.T * E; // Yq: a quilha
      if (c.afunda && !L && !largo && !f) afundou = true;
      baque(m, c.afunda, "agua");
      function y(h) { return n1(Yq - h * E); } // h metros acima da quilha
      gN.innerHTML = "";
      // mastro e velas (a vela enche com a rajada)
      var vela = km / 60 * 26;
      el("path", { d: "M" + CX + " " + y(3) + "V-40", stroke: TINTA, "stroke-width": 8 }, gN); el("path", { d: "M" + CX + " " + y(3) + "V-40", stroke: "#8a5a2b", "stroke-width": 5.6 }, gN);
      [[14, 60, 84], [y(13.2) - 62, y(13.2) - 6, 96]].forEach(function (q) { el("path", { d: "M" + (CX - q[2] / 2) + " " + q[0] + "h" + q[2] + "q" + n1(vela * 0.5) + " " + n1((q[1] - q[0]) / 2) + " 0 " + n1(q[1] - q[0]) + "q-" + n1(q[2] / 2) + " -" + n1(6 + vela * 0.4) + " -" + q[2] + " 0q" + n1(vela * 0.5) + " -" + n1((q[1] - q[0]) / 2) + " 0 -" + n1(q[1] - q[0]) + "z", fill: "#f1e6c8", stroke: TINTA, "stroke-width": 1.4 }, gN); el("path", { d: "M" + (CX - q[2] / 2 - 5) + " " + q[0] + "h" + (q[2] + 10), stroke: "#5a3a1c", "stroke-width": 4.4, "stroke-linecap": "round" }, gN); });
      // casco cortado
      var d = "M" + CX + " " + Yq + "C" + n1(CX + b * 0.75) + " " + y(0.2) + " " + n1(CX + b * 1.02) + " " + y(2) + " " + n1(CX + b) + " " + y(5) + "L" + n1(CX + b * 0.8) + " " + y(12.6) + "H" + n1(CX - b * 0.8) + "L" + n1(CX - b) + " " + y(5) + "C" + n1(CX - b * 1.02) + " " + y(2) + " " + n1(CX - b * 0.75) + " " + y(0.2) + " " + CX + " " + Yq + "Z";
      el("path", { d: d, fill: "url(#" + idC + ")", stroke: TINTA, "stroke-width": 2 }, gN);
      el("path", { d: d, fill: "#2a180b", transform: "translate(" + n1(CX * 0.09) + " " + n1((Yq - 40) * 0.09) + ") scale(0.91)" }, gN); // o vão de dentro
      // pedras do lastro
      var alt = 0.8 + (120 + L) / 420 * 3.6; el("path", { d: "M" + n1(CX - b * 0.55 - alt * 5) + " " + y(0.6 + alt) + "H" + n1(CX + b * 0.55 + alt * 5) + "Q" + n1(CX + b * 0.55) + " " + y(0.6) + " " + CX + " " + y(0.45) + "Q" + n1(CX - b * 0.55) + " " + y(0.6) + " " + n1(CX - b * 0.55 - alt * 5) + " " + y(0.6 + alt) + "Z", fill: "#7d7f7b", stroke: TINTA, "stroke-width": 1.2 }, gN);
      for (var k = 0; k < 16; k++) el("circle", { cx: n1(CX - b * 0.5 + (k * 0.618 % 1) * b), cy: y(0.8 + (k * 0.37 % 1) * (alt - 0.5)), r: 3.2, fill: k % 2 ? "#a4a69f" : "#62645f" }, gN);
      // cobertas, canhões e portinholas
      var dec = c.port - (f ? 2 : 0) + c.T; // altura da soleira de baixo acima da quilha
      [dec - 0.5, dec + 1.9, 12.2].forEach(function (h) { el("path", { d: "M" + n1(CX - b * (h > 9 ? 0.8 : 0.9)) + " " + y(h) + "H" + n1(CX + b * (h > 9 ? 0.8 : 0.9)), stroke: "#c08a4e", "stroke-width": 4.6 }, gN); });
      [0, 1].forEach(function (i) { [-1, 1].forEach(function (s) {
        var h = dec + i * 2.4, xb = CX + s * b * (i ? 0.9 : 0.97), aberta = i || !f, mar = !i && s > 0 && c.afunda;
        el("path", { d: "M" + n1(xb - s * 4) + " " + y(h) + "V" + y(h + 1.1), stroke: aberta ? "#1a0f06" : "#8c5a2d", "stroke-width": 9 }, gN);
        if (aberta) el("path", { d: "M" + n1(xb + s) + " " + y(h + 1.15) + "l" + s * 11 + " -4", stroke: "#a33c2a", "stroke-width": 3.4, "stroke-linecap": "round" }, gN);
        el("path", { d: "M" + n1(CX + s * b * 0.4) + " " + y(h + 0.5) + "H" + n1(aberta ? xb + s * 8 : xb - s * 9), stroke: "#1f1a14", "stroke-width": 8.4, "stroke-linecap": "round" }, gN); el("path", { d: "M" + n1(CX + s * b * 0.4) + " " + y(h + 0.5) + "H" + n1(aberta ? xb + s * 8 : xb - s * 9), stroke: "#b98a3a", "stroke-width": 5.4, "stroke-linecap": "round" }, gN);
        if (mar) el("path", { d: "M" + n1(xb) + " " + y(h + 0.7) + "q-30 6 -44 46", fill: "none", stroke: "#8fd3dd", "stroke-width": 9, "stroke-linecap": "round", opacity: 0.9 }, gN);
      }); });
      gN.style.transformOrigin = CX + "px " + AGUA + "px";
      gN.style.transform = c.afunda ? "translate(20px, 78px) rotate(72deg)" : "rotate(" + n1(c.ang * 10) / 10 + "deg)";
      gI.innerHTML = "";
      if (km) for (var r = 0; r < 4; r++) seta(gI, 26, 26 + r * 30, 40 + km * 1.7, 26 + r * 30, "#f3fbff", 3);
      if (!c.afunda) { placa(gI, 510, 40, 156, "deitou " + fmt(c.ang, 0) + "°"); }
      mostrar(m, [["O navio deita", c.afunda ? "até a água entrar" : fmt(c.ang, 0) + "°"], ["A água entra com", fmt(c.entra, 0) + "°"], ["Soleira das portinholas" + (f ? " de cima" : ""), fmt(c.port, 1) + " m acima da água"]]);
      if (c.afunda) veredito(m, "perigo", f ? "Mesmo com as portinholas de baixo fechadas, ele deitou tanto que a água entrou pelas de cima." : "A água entrou pelas portinholas de baixo, e o Vasa foi para o fundo com " + km + " km/h de vento.");
      else if (c.ang > c.entra * 0.75) veredito(m, "alerta", "Por pouco! Faltaram " + fmt(c.entra - c.ang, 0) + "° para a água chegar às portinholas.");
      else veredito(m, "ok", km >= 30 ? "Ele deita, mas volta sozinho: o empurrão da água embaixo vence o peso lá em cima." : "Com esse ventinho, ele ainda se endireita.");
      if (!largo && !f && !c.afunda && km >= 34) m.estrela(1, "Mais de 200 t de pedra só para isso. O defeito estava no desenho do casco, não na carga.");
      if (!largo && !c.afunda && km >= 60 && L && contaVasa(L - 20, false, 60, f).afunda) m.estrela(2, L + " t de pedra e portinholas fechadas. Na estreia, fechar as portinholas já teria mudado a história.");
      if (afundou && km >= 50 && !c.afunda) m.estrela(0, largo ? "Aguentou! Um metro a mais de largura muda tudo: a força que endireita cresce com o cubo da largura." : "Aguentou! Peso embaixo e portinholas fechadas: o navio deita, mas a água não acha por onde entrar.");
    });
  }

  R.registrar({ "E.1": simTacoma, "E.2": simQuebec, "E.3": simHyatt, "E.4": simMillennium, "E.5": simPisa, "E.6": simVasa });
  window.simErros = { contaVasa: contaVasa }; // PARA TESTES
})();
