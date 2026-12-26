/**
 * treino-figuras.js — AS PERGUNTAS DESENHADAS DO TREINO DO DIA (par: js/expansoes/treino.js)
 *
 * Cada gerador sorteia os números, faz a conta de verdade e devolve:
 *   { tipo, nome, runa, pergunta, opcoes, certa, porque, conta, cena(escolha) }
 *   opcoes = textos, ou { svg, nome } quando a resposta é um desenho
 *   conta  = as linhas da conta que aparecem depois da resposta
 *   cena   = o desenho em SVG; sem escolha, a pergunta; com escolha, a figura se mexe e mostra o que acontece
 * Unidades: metro, kN, kg. 1 kN = 1000 N, mais ou menos o peso de 100 kg.
 * Momento desenhado do lado que estica (positivo para baixo), como nos livros daqui.
 * O sorteio vem de fora (r), então o mesmo dia dá as mesmas perguntas.
 * O teste testes/partes/treino.js refaz as contas por outro caminho.
 */
(function (raiz) {
  "use strict";
  var TINTA = "#3b2208", PUXA = "#b3281c", EMPURRA = "#1f5f9e", FORCA = "#a3271b", REACAO = "#2f7a3a", COTA = "#7a5a34";

  // ---------- peças de desenho ----------
  function num(v, casas) { return numeroBR(v, casas === undefined ? (Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1) : casas); }
  function f1(v) { return Math.round(v * 10) / 10; }
  function texto(x, y, t, o) { o = o || {}; return '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + (o.a || "middle") + '" fill="' + (o.c || TINTA) + '" font-size="' + (o.t || 19) + '"' + (o.k ? ' class="' + o.k + '"' : "") + ">" + t + "</text>"; }
  function linha(x1, y1, x2, y2, c, g, extra) { return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + (c || TINTA) + '" stroke-width="' + (g || 2) + '" stroke-linecap="round" ' + (extra || "") + "/>"; }
  // seta que termina em (x2, y2)
  function seta(x1, y1, x2, y2, c, g, k) {
    g = g || 5;
    var L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, p = g * 2.6, bx = x2 - ux * p, by = y2 - uy * p, w = g * 1.35;
    return "<g" + (k ? ' class="' + k + '"' : "") + ">" + linha(x1, y1, bx, by, c, g) + '<path fill="' + c + '" d="M' + f1(x2) + " " + f1(y2) + "L" + f1(bx - uy * w) + " " + f1(by + ux * w) + "L" + f1(bx + uy * w) + " " + f1(by - ux * w) + 'Z"/></g>';
  }
  function cota(x1, x2, y, t) { return linha(x1, y, x2, y, COTA, 1.6) + linha(x1, y - 6, x1, y + 6, COTA, 1.6) + linha(x2, y - 6, x2, y + 6, COTA, 1.6) + texto((x1 + x2) / 2, y + 20, t, { c: COTA, t: 17 }); }
  // material fotografado (a mesma folha de tiras da Oficina das Pontes); y0/h = faixa da folha
  var FAIXAS = { madeira: [18, 40, "#96602f"], aco: [88, 32, "#9fb2c4"], cabo: [153, 14, "#cfd6dc"], escura: [196, 52, "#6f4524"] };
  function material(m, x, y, w, h) {
    var f = FAIXAS[m], esc = h / f[1];
    return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" fill="' + f[2] + '"/><svg x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" viewBox="0 ' + f[0] + " " + Math.min(1000, w / esc) + " " + f[1] + '" preserveAspectRatio="none"><image href="imagens/oficina/pecas/tiras.webp" width="1000" height="300"/></svg>' +
      '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" fill="none" stroke="rgba(43,22,8,.75)" stroke-width="1.2"/>';
  }
  function barra(m, x1, y1, x2, y2, h, dentro) {
    var L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return '<g transform="translate(' + f1(x1) + " " + f1(y1) + ") rotate(" + f1(a) + ')">' + material(m, 0, -h / 2, L, h) + (dentro || "") + "</g>";
  }
  function chao(x1, x2, y) { return linha(x1, y, x2, y, "#5c4426", 3) + '<rect x="' + x1 + '" y="' + y + '" width="' + (x2 - x1) + '" height="9" fill="url(#tr-terra)"/>'; }
  var PEDRA = "url(#tr-pedra)";
  function pedra(x, y, w, h, t) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="4" fill="' + PEDRA + '" stroke="#4d463c" stroke-width="1.8"/>' + (t ? '<g class="tr-placa">' + texto(x + w / 2, y + h / 2 + 6, t, { t: 18, c: "#fff8e6" }) + "</g>" : ""); }
  function apoioFixo(x, y) { return '<path d="M' + x + " " + y + "l-17 28h34z" + '" fill="url(#tr-ferro)" stroke="' + TINTA + '" stroke-width="1.8"/>' + chao(x - 28, x + 28, y + 28); }
  function apoioRolete(x, y) { return '<path d="M' + x + " " + y + "l-15 20h30z" + '" fill="url(#tr-ferro)" stroke="' + TINTA + '" stroke-width="1.8"/><circle cx="' + (x - 8) + '" cy="' + (y + 24) + '" r="4.2" fill="#d9c08a" stroke="' + TINTA + '" stroke-width="1.6"/><circle cx="' + (x + 8) + '" cy="' + (y + 24) + '" r="4.2" fill="#d9c08a" stroke="' + TINTA + '" stroke-width="1.6"/>' + chao(x - 28, x + 28, y + 29); }
  function engaste(x, y1, y2) { return '<rect x="' + (x - 26) + '" y="' + y1 + '" width="26" height="' + (y2 - y1) + '" fill="' + PEDRA + '" stroke="#4d463c" stroke-width="1.8"/>'; }
  var DEFS = '<defs><pattern id="tr-pedra" width="180" height="180" patternUnits="userSpaceOnUse"><rect width="180" height="180" fill="#8d867a"/><image href="imagens/textura-pedra-veios.webp" width="180" height="180" preserveAspectRatio="xMidYMid slice"/></pattern>' +
    '<linearGradient id="tr-ferro" x1="0" x2="1"><stop offset="0" stop-color="#5d6a75"/><stop offset=".45" stop-color="#b9c4cd"/><stop offset="1" stop-color="#4c5862"/></linearGradient>' +
    '<pattern id="tr-terra" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v9" stroke="#5c4426" stroke-width="2.4"/></pattern></defs>';
  function quadro(dentro, rotulo, vb) { return '<svg class="tr-svg" viewBox="' + (vb || "0 0 480 300") + '" role="img" aria-label="' + escaparHTML(rotulo) + '">' + DEFS + dentro + "</svg>"; }
  // letra de A ou B dentro de um selo
  function letra(x, y, t) { return '<circle cx="' + x + '" cy="' + y + '" r="16" fill="#5a3413" stroke="#d6af5c" stroke-width="2"/>' + texto(x, y + 7, t, { c: "#ffe3a0", t: 20 }); }

  // ---------- sorteio e opções ----------
  function um(r, lista) { return lista[Math.floor(r() * lista.length)]; }
  function inteiro(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  // junta a certa com as erradas (sem repetir) e embaralha
  function montar(r, certa, erradas, ordena) {
    var lista = [certa];
    erradas.forEach(function (e) { if (lista.indexOf(e) < 0 && lista.length < 4) lista.push(e); });
    if (ordena) lista.sort(function (a, b) { return a - b; });
    else for (var i = lista.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = lista[i]; lista[i] = lista[j]; lista[j] = t; }
    return { lista: lista, certa: lista.indexOf(certa) };
  }

  var G = {};

  // ---------- 1. Gangorra: equilíbrio dos giros ----------
  G.gangorra = function (r) {
    var m1, d1, m2, d2 = um(r, [1, 2, 3, 4]);
    do { m1 = um(r, [10, 20, 30, 40, 60]); d1 = um(r, [1, 2, 3, 4]); m2 = m1 * d1 / d2; } while (d1 === d2 || m2 % 10 || m2 < 10 || m2 > 90);
    var o = montar(r, d2, [1, 2, 3, 4], true), U = 50, X = 240, Y = 196;
    return {
      tipo: "gangorra", nome: "Gangorra", runa: "5.1",
      pergunta: "A que distância do meio o bloco de " + m2 + " kg equilibra a gangorra?",
      opcoes: o.lista.map(function (d) { return num(d) + " m"; }), certa: o.certa,
      porque: "O que gira a gangorra é o peso vezes a distância até o meio. Quem é mais leve precisa sentar mais longe.",
      conta: ["Lado esquerdo: " + m1 + " × " + d1 + " = " + m1 * d1, "Lado direito: " + m2 + " × " + d2 + " = " + m2 * d2, "Os dois lados iguais: a gangorra fica parada."],
      cena: function (e) {
        var pos = e === undefined ? null : o.lista[e], gira = pos === null ? 0 : Math.sign(m2 * pos - m1 * d1) * Math.min(13, 5 + Math.abs(m2 * pos - m1 * d1) / 10);
        var L1 = 26 + m1 * 0.42, L2 = 26 + m2 * 0.42, s = "";
        for (var i = -4; i <= 4; i++) if (i) s += linha(X + i * U, Y + 5, X + i * U, Y + 13, "#f0deb4", 2);
        s = material("madeira", X - 4.45 * U, Y, 8.9 * U, 15) + s + pedra(X - d1 * U - L1 / 2, Y - L1, L1, L1) + texto(X - d1 * U, Y - L1 - 9, m1 + " kg");
        if (pos !== null) s += '<g class="tr-cai">' + pedra(X + pos * U - L2 / 2, Y - L2, L2, L2) + texto(X + pos * U, Y - L2 - 9, m2 + " kg") + "</g>";
        var g = '<path d="M' + X + " " + (Y + 15) + 'l-26 52h52z" fill="url(#tr-ferro)" stroke="' + TINTA + '" stroke-width="2"/>' + chao(20, 460, Y + 67) + '<g class="tr-gira" style="transform-origin:' + X + "px " + (Y + 15) + "px;--ate:" + f1(gira) + 'deg">' + s + "</g>";
        if (pos === null) g += '<g opacity=".95">' + pedra(382 - L2 / 2, 34, L2, L2) + texto(382, 34 + L2 + 20, m2 + " kg") + "</g>" + texto(382, 24, "onde?", { t: 17, c: COTA }) + (d1 === 1 ? linha(X - U, Y + 28, X, Y + 28, COTA, 1.6) + linha(X - U, Y + 22, X - U, Y + 34, COTA, 1.6) + texto(X - U - 10, Y + 34, "1 m", { a: "end", c: COTA, t: 17 }) : cota(X - d1 * U, X, Y + 28, d1 + " m"));
        return quadro(g + (pos === null ? texto(X, Y + 98, "cada risco na tábua é 1 m", { t: 16, c: COTA }) : ""), "Gangorra com um bloco de " + m1 + " kg a " + d1 + " m do meio, à esquerda. Falta pôr o bloco de " + m2 + " kg à direita.");
      }
    };
  };

  // ---------- 2. Viga com um peso: quanto cada apoio segura ----------
  G.reacao = function (r) {
    var L, a, P, RB;
    do { L = um(r, [4, 5, 6, 8, 10]); a = inteiro(r, 1, L - 1); P = um(r, [6, 8, 10, 12, 20, 24, 30]); RB = P * a / L; } while (2 * a === L || Math.abs(RB - Math.round(RB)) > 1e-9);
    var lado = r() < 0.5 ? "B" : "A", RA = P - RB, certo = lado === "B" ? RB : RA, o = montar(r, certo, [P - certo, P / 2, P], true), X0 = 60, X1 = 420, Y = 150, px = X0 + (X1 - X0) * a / L;
    return {
      tipo: "reacao", nome: "Peso nos apoios", runa: "5.3",
      pergunta: "Quanto do peso o apoio " + lado + " segura?",
      opcoes: o.lista.map(function (v) { return num(v) + " kN"; }), certa: o.certa,
      porque: "O apoio mais perto do peso segura mais. A conta sai de girar a viga em torno do outro apoio.",
      conta: lado === "B" ? ["Girando em torno de A: " + P + " × " + a + " = B × " + L, "B = " + P * a + " ÷ " + L + " = " + num(RB) + " kN", "E A segura o resto: " + P + " − " + num(RB) + " = " + num(RA) + " kN"]
        : ["Girando em torno de B: " + P + " × " + (L - a) + " = A × " + L, "A = " + P * (L - a) + " ÷ " + L + " = " + num(RA) + " kN", "E B segura o resto: " + P + " − " + num(RA) + " = " + num(RB) + " kN"],
      cena: function (e) {
        var g = material("madeira", X0 - 14, Y - 9, X1 - X0 + 28, 18) + apoioFixo(X0, Y + 9) + apoioRolete(X1, Y + 9) + pedra(px - 24, Y - 57, 48, 48) + texto(px, Y - 104, P + " kN", { t: 22, c: FORCA }) + seta(px, Y - 98, px, Y - 60, FORCA, 6);
        g += texto(X0 - 34, Y + 34, "A", { t: 24 }) + texto(X1 + 36, Y + 34, "B", { t: 24 });
        if (e === undefined) g += cota(X0, px, Y + 72, a + " m") + cota(px, X1, Y + 72, (L - a) + " m");
        else {
          var h = function (v) { return 22 + 62 * v / P; };
          g += seta(X0, Y + 48 + h(RA), X0, Y + 44, REACAO, 7, "tr-sobe") + texto(X0 + 14, Y + 48 + h(RA), num(RA) + " kN", { a: "start", c: REACAO, t: 23, k: "tr-surge" });
          g += seta(X1, Y + 48 + h(RB), X1, Y + 44, REACAO, 7, "tr-sobe") + texto(X1 - 14, Y + 48 + h(RB), num(RB) + " kN", { a: "end", c: REACAO, t: 23, k: "tr-surge" });
        }
        return quadro(g, "Viga de " + L + " m apoiada nas pontas A e B, com um peso de " + P + " kN a " + a + " m de A.");
      }
    };
  };

  // ---------- treliças e quadros (conta feita pelo mesmo resolvedor da Oficina) ----------
  var MAT = { E: 200e6, A: 1e-3, I: 1e-6, peso: 0 };
  function resolver(nos, barras, cargas) {
    var C = raiz.oficinaConta;
    return C.resolver(nos.map(function (n) { return { x: n[0], y: n[1], fx: n[2] === 1 || n[2] === 3, fy: n[2] === 2 || n[2] === 3 }; }), barras.map(function (b) { return { a: b[0], b: b[1], mat: "aco" }; }), nos.map(function (n, i) { return [0, -(cargas[i] || 0)]; }));
  }
  function desenharBarras(nos, barras, P, f) {
    return barras.map(function (b, i) { var a = P(nos[b[0]]), c = P(nos[b[1]]); return f(i, a[0], a[1], c[0], c[1]); }).join("") + nos.map(function (n) { var p = P(n); return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="7" fill="url(#tr-ferro)" stroke="' + TINTA + '" stroke-width="1.8"/>'; }).join("");
  }

  // ---------- 3. Puxada ou espremida? ----------
  var TRELICAS = [
    // [nós: x, y, apoio (3 = fixo, 2 = rolete)], barras, nós que podem receber a carga
    { nos: [[0, 0, 3], [2, 0], [4, 0, 2], [2, 1.6]], barras: [[0, 1], [1, 2], [0, 3], [3, 2], [1, 3]], cargas: [1, 3] },
    { nos: [[0, 0, 3], [2, 0], [4, 0], [6, 0, 2], [2, 1.8], [4, 1.8]], barras: [[0, 1], [1, 2], [2, 3], [4, 5], [0, 4], [1, 4], [1, 5], [2, 5], [5, 3]], cargas: [1, 2] },
    { nos: [[0, 0, 3], [2, 0], [4, 0, 2], [1, 1.6], [3, 1.6]], barras: [[0, 1], [1, 2], [0, 3], [3, 1], [1, 4], [4, 2], [3, 4]], cargas: [1] },
    { nos: [[0, 0, 3], [0, 1.8, 3], [2, 0], [2, 1.8], [4, 0], [4, 1.8]], barras: [[0, 2], [2, 4], [1, 3], [3, 5], [1, 2], [2, 3], [3, 4], [4, 5]], cargas: [4, 5], balanco: true }
  ];
  G.trelica = function (r) {
    var T = um(r, TRELICAS), no = um(r, T.cargas), cargas = {}; cargas[no] = 10;
    var s = resolver(T.nos, T.barras, cargas), maior = Math.max.apply(null, s.N.map(Math.abs)), tipoDe = function (i) { return Math.abs(s.N[i]) < maior * 1e-6 ? 2 : s.N[i] > 0 ? 0 : 1; };
    var quer = um(r, [0, 0, 1, 1, 2]), boas = T.barras.map(function (b, i) { return i; }).filter(function (i) { return tipoDe(i) === quer; });
    if (!boas.length) boas = T.barras.map(function (b, i) { return i; }).filter(function (i) { return tipoDe(i) < 2; });
    var alvo = um(r, boas), certa = tipoDe(alvo);
    var xs = T.nos.map(function (n) { return n[0]; }), W = Math.max.apply(null, xs), k = Math.min(360 / W, 92), X = 240 - W * k / 2, Y = T.balanco ? 218 : 196, P = function (n) { return [X + n[0] * k, Y - n[1] * k]; };
    return {
      tipo: "trelica", nome: "Treliça", runa: "1.3", dados: { nos: T.nos, barras: T.barras, no: no, alvo: alvo },
      pergunta: "O que a barra em destaque sente?",
      opcoes: ["Está sendo puxada", "Está sendo espremida", "Não sente força nenhuma"], certa: certa,
      porque: ["Se você cortasse essa barra, os nós das pontas se afastariam: é ela que os segura juntos. Um cabo faria o mesmo trabalho.",
        "Se você tirasse essa barra, os nós das pontas se aproximariam: é ela que os mantém afastados. Um cabo aqui ficaria frouxo.",
        "Com a carga nesse lugar, os nós das pontas se equilibram sem ela. Muda a carga de lugar e ela pode passar a trabalhar."][certa],
      conta: [certa === 2 ? "Equilíbrio do nó: não sobra nenhuma força na direção dessa barra." : "Para um peso de 10 kN, a conta dos nós dá " + num(Math.abs(s.N[alvo]), 1) + " kN nessa barra.", "Vermelho: puxada. Azul: espremida. Cinza: sem força."],
      cena: function (e) {
        var p = P(T.nos[no]), g = "";
        if (T.balanco) g += engaste(X, Y - 1.8 * k - 22, Y + 22); else g += apoioFixo(P(T.nos[0])[0], Y + 3) + apoioRolete(P(T.nos.filter(function (n) { return n[2] === 2; })[0])[0], Y + 3);
        g += desenharBarras(T.nos, T.barras, P, function (i, x1, y1, x2, y2) {
          var q = tipoDe(i), cor = [PUXA, EMPURRA, "#8b7f6c"][q];
          if (e === undefined) return (i === alvo ? linha(x1, y1, x2, y2, "#f2b632", 22, 'class="tr-pisca"') : "") + barra("madeira", x1, y1, x2, y2, 11);
          return (i === alvo ? linha(x1, y1, x2, y2, "#f2b632", 24, 'opacity=".55"') : "") + linha(x1, y1, x2, y2, TINTA, 12) + linha(x1, y1, x2, y2, cor, q === 2 ? 6 : 6 + 4 * Math.abs(s.N[i]) / maior) + (q === 2 ? "" : setinhas(x1, y1, x2, y2, q === 0));
        });
        var cima = no === 3 || (T.balanco && no === 5) || T.nos[no][1] > 0;
        g += cima ? seta(p[0], p[1] - 54, p[0], p[1] - 10, FORCA, 6) + texto(p[0] + 12, p[1] - 38, "10 kN", { a: "start", c: FORCA, t: 20 }) : seta(p[0], p[1] + 10, p[0], p[1] + 56, FORCA, 6) + texto(p[0] + 12, p[1] + 48, "10 kN", { a: "start", c: FORCA, t: 20 });
        return quadro(g, "Treliça com um peso de 10 kN e uma barra em destaque.");
      }
    };
  };
  // setas nas pontas da barra: para fora se puxada, para dentro se espremida
  function setinhas(x1, y1, x2, y2, fora) {
    var L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, s = "";
    [-1, 1].forEach(function (d) { var a = d * 7, b = d * 22, de = fora ? a : b, ate = fora ? b : a; s += seta(mx + ux * de, my + uy * de, mx + ux * ate, my + uy * ate, "#fff6dc", 2.6); });
    return s;
  }

  // ---------- 4. Este quadro fica de pé? ----------
  G.quadro = function (r) {
    var n = um(r, [1, 2, 2, 3]), nos = [], barras = [], tem = [], falta = r() < 0.5, i;
    for (i = 0; i <= n; i++) { nos.push([i * 1.5, 0, 3], [i * 1.5, 1.5]); barras.push([2 * i, 2 * i + 1]); }
    for (i = 0; i < n; i++) barras.push([2 * i + 1, 2 * i + 3]);
    // para ficar de pé basta uma diagonal em um dos vãos, porque as vigas de cima amarram os outros
    var onde = Math.floor(r() * n);
    for (i = 0; i < n; i++) tem.push(!falta && (i === onde || r() < 0.25));
    tem.forEach(function (t, i) { if (t) barras.push(r() < 0.5 ? [2 * i, 2 * i + 3] : [2 * i + 1, 2 * i + 2]); });
    var s = resolver(nos, barras, { 1: 1 }), cai = !!s.mecanismo, k = Math.min(118, 380 / (n * 1.5)), W = n * 1.5 * k, X = 240 - W / 2, Y = 238, P = function (q) { return [X + q[0] * k, Y - q[1] * k]; };
    return {
      tipo: "quadro", nome: "Fica de pé?", runa: "1.3",
      pergunta: "As barras estão presas só por pinos, que giram. Com um empurrão de lado, o que acontece?",
      opcoes: ["Fica de pé", "Escorrega e cai"], certa: cai ? 1 : 0,
      porque: cai ? "Só há quadrados, e um quadrado com pinos vira losango sem nenhuma barra precisar esticar. Uma diagonal resolveria."
        : (n > 1 && tem.filter(Boolean).length < n ? "A diagonal cria dois triângulos em um dos vãos, e as vigas de cima amarram os outros vãos nele." : "A diagonal divide o quadrado em triângulos, e triângulo só muda de forma se uma barra esticar, encurtar ou quebrar."),
      conta: [cai ? "Triângulos no desenho: nenhum. A estrutura é um mecanismo." : "O empurrão desce pela diagonal até o chão."],
      cena: function (e) {
        var x1 = P(nos[1])[0], y1 = P(nos[1])[1], g = "", H = 1.5 * k, ang = 24, vai = e !== undefined && cai;
        var mexe = vai ? H * Math.sin(ang * Math.PI / 180) : 0, desce = vai ? H * (1 - Math.cos(ang * Math.PI / 180)) : 0;
        nos.forEach(function (q) { if (!q[1]) g += apoioFixo(P(q)[0], Y); });
        barras.forEach(function (b, i) {
          var a = P(nos[b[0]]), c = P(nos[b[1]]), diag = i >= 2 * n + 1, poste = nos[b[0]][0] === nos[b[1]][0];
          var peca = barra(diag ? "escura" : "madeira", a[0], a[1], c[0], c[1], diag ? 10 : 14);
          if (vai && poste) peca = '<g class="tr-gira" style="transform-origin:' + f1(a[0]) + "px " + Y + "px;--ate:" + ang + 'deg">' + peca + "</g>";
          else if (vai) peca = '<g class="tr-anda" style="--dx:' + f1(mexe) + "px;--dy:" + f1(desce) + 'px">' + peca + "</g>";
          g += peca;
        });
        var pinos = nos.map(function (q) { var p = P(q), c = '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="8" fill="url(#tr-ferro)" stroke="' + TINTA + '" stroke-width="2"/><circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="2.4" fill="' + TINTA + '"/>'; return vai && q[1] ? '<g class="tr-anda" style="--dx:' + f1(mexe) + "px;--dy:" + f1(desce) + 'px">' + c + "</g>" : c; }).join("");
        g += pinos + seta(x1 - 62, y1, x1 - 14, y1, FORCA, 7, e !== undefined && !vai ? "tr-empurra" : "");
        return quadro(g, "Quadro de " + n + (n > 1 ? " vãos" : " vão") + " com barras presas por pinos" + (tem.some(Boolean) ? ", com diagonal" : ", sem nenhuma diagonal") + ", empurrado de lado no alto.");
      }
    };
  };

  // ---------- 5. Qual é o diagrama de momento? ----------
  // cada viga: m(t) de 0 a 1 (positivo = estica embaixo) e o desenho dela
  var MOMENTOS = {
    meio: { fala: "Um peso só no meio da viga apoiada: o momento cresce em linha reta até o peso e desce igual.", m: function (t) { return t < 0.5 ? 2 * t : 2 - 2 * t; }, carga: [0.5], runa: "5.4", conta: "No meio: M = P × L ÷ 4" },
    lado: { fala: "A ponta do triângulo fica embaixo do peso, e não no meio da viga.", m: function (t) { return t < 0.25 ? t / 0.25 : (1 - t) / 0.75; }, carga: [0.25], conta: "Embaixo do peso: M = P × a × b ÷ L" },
    dois: { fala: "Entre os dois pesos iguais o momento não muda: nada empurra a viga nesse trecho além do que já entrou na conta.", m: function (t) { return t < 0.25 ? t / 0.25 : t > 0.75 ? (1 - t) / 0.25 : 1; }, carga: [0.25, 0.75], conta: "Entre os pesos: M = P × a, igual no trecho todo" },
    espalhada: { fala: "Com a carga espalhada por igual, o momento é uma curva (parábola), com o máximo no meio.", m: function (t) { return 4 * t * (1 - t); }, distribuida: true, conta: "No meio: M = q × L² ÷ 8" },
    balanco: { fala: "No balanço quem mais sofre é o engaste, e o que estica é o lado de cima. Na ponta solta o momento é zero.", m: function (t) { return -(1 - t); }, carga: [1], engaste: true, conta: "No engaste: M = P × L" }
  };
  function miniMomento(m) {
    var W = 200, X = 14, Y = 42, A = 30, d = "M" + X + " " + Y, i;
    for (i = 0; i <= 40; i++) d += "L" + f1(X + W * i / 40) + " " + f1(Y + A * m(i / 40));
    return '<svg class="tr-mini" viewBox="0 0 228 84" aria-hidden="true"><path d="' + d + "L" + (X + W) + " " + Y + 'Z" fill="rgba(179,40,28,.22)" stroke="' + PUXA + '" stroke-width="3" stroke-linejoin="round"/>' + linha(X, Y, X + W, Y, TINTA, 3) + "</svg>";
  }
  G.momento = function (r) {
    var nomes = Object.keys(MOMENTOS), certo = um(r, nomes), M = MOMENTOS[certo];
    var falas = { meio: "triângulo com a ponta no meio", lado: "triângulo com a ponta perto do apoio da esquerda", dois: "trapézio, reto no meio", espalhada: "curva com o máximo no meio", balanco: "triângulo para cima, maior no engaste", baixo: "triângulo para baixo, maior no engaste" };
    var pares = { meio: ["espalhada", "dois"], lado: ["meio", "dois"], dois: ["meio", "espalhada"], espalhada: ["meio", "dois"], balanco: ["baixo", "meio"] };
    var formas = { baixo: function (t) { return 1 - t; } }; nomes.forEach(function (n) { formas[n] = MOMENTOS[n].m; });
    var o = montar(r, certo, pares[certo]), X0 = 60, X1 = 420, Y = 118, L = X1 - X0;
    return {
      tipo: "momento", nome: "Diagrama de momento", runa: "5.4", dados: { ordem: o.lista, formas: formas },
      pergunta: "Qual é o diagrama de momento desta viga?",
      opcoes: o.lista.map(function (n) { return { svg: miniMomento(formas[n]), nome: falas[n] }; }), certa: o.certa,
      porque: M.fala, conta: [M.conta, "O desenho fica do lado da viga que estica."],
      cena: function (e) {
        var g = material("madeira", M.engaste ? X0 : X0 - 12, Y - 8, M.engaste ? L : L + 24, 16);
        g += M.engaste ? engaste(X0, Y - 42, Y + 42) : apoioFixo(X0, Y + 8) + apoioRolete(X1, Y + 8);
        if (M.distribuida) { g += linha(X0, Y - 52, X1, Y - 52, FORCA, 3.5); for (var i = 0; i <= 8; i++) g += seta(X0 + L * i / 8, Y - 50, X0 + L * i / 8, Y - 11, FORCA, 3.4); g += texto(240, Y - 64, "carga por igual", { c: FORCA }); }
        else M.carga.forEach(function (t) { g += seta(X0 + L * t, Y - 62, X0 + L * t, Y - 11, FORCA, 6) + texto(X0 + L * t, Y - 70, "P", { c: FORCA, t: 22 }); });
        if (e !== undefined) {
          var A = 62, B = 214, d = "M" + X0 + " " + B, j;
          if (M.engaste) B = 270, d = "M" + X0 + " " + B;
          for (j = 0; j <= 60; j++) d += "L" + f1(X0 + L * j / 60) + " " + f1(B + A * M.m(j / 60));
          g += '<path class="tr-surge" d="' + d + "L" + X1 + " " + B + 'Z" fill="rgba(179,40,28,.24)" stroke="' + PUXA + '" stroke-width="3" stroke-linejoin="round"/>' + linha(X0, B, X1, B, TINTA, 3);
        }
        return quadro(g, M.engaste ? "Viga presa na parede à esquerda, com um peso na ponta solta." : "Viga apoiada nas duas pontas, " + (M.distribuida ? "com carga espalhada por igual." : M.carga.length > 1 ? "com dois pesos iguais, perto de cada apoio." : M.carga[0] === 0.5 ? "com um peso no meio." : "com um peso perto do apoio da esquerda."));
      }
    };
  };

  // ---------- 6. De pé ou deitada: a rigidez da tábua ----------
  G.rigidez = function (r) {
    var c = um(r, [[5, 10], [5, 15], [5, 20], [4, 12], [6, 12]]), b = c[0], h = c[1], k = h / b, o = montar(r, k * k, [k, k * k * k, 1, k * k + k], true);
    return {
      tipo: "rigidez", nome: "Tábua de pé", runa: "5.4",
      pergunta: "A mesma tábua de " + b + " × " + h + " cm, com o mesmo peso. De pé, ela entorta quantas vezes menos?",
      opcoes: o.lista.map(function (v) { return v === 1 ? "Entorta igual" : num(v) + " vezes menos"; }), certa: o.certa,
      porque: "Na conta, a altura entra três vezes multiplicada (altura ao cubo). Por isso viga se põe de pé.",
      conta: ["I = base × altura³ ÷ 12", "Deitada: " + h + " × " + b + "³ ÷ 12 = " + num(h * b * b * b / 12, 0) + " cm⁴", "De pé: " + b + " × " + h + "³ ÷ 12 = " + num(b * h * h * h / 12, 0) + " cm⁴", "De pé ÷ deitada = " + num(k * k)],
      cena: function (e) {
        var g = "", X0 = 50, L = 260, e2 = 2.6;
        [["Deitada", 84, b, h, 1], ["De pé", 216, h, b, 1 / (k * k)]].forEach(function (v) {
          var y = v[1], alt = v[2] * e2, f = e === undefined ? 0 : 44 * v[4], n = 24, i, cima = "", baixo = "", pts = [];
          for (i = 0; i <= n; i++) { var t = i / n, w = f * Math.sin(Math.PI * t); pts.push([X0 + L * t, y - alt / 2 + w]); }
          cima = "M" + pts.map(function (p) { return f1(p[0]) + " " + f1(p[1]); }).join("L"); baixo = pts.slice().reverse().map(function (p) { return f1(p[0]) + " " + f1(p[1] + alt); }).join("L");
          g += apoioFixo(X0 + 4, y + alt / 2) + apoioRolete(X0 + L - 4, y + alt / 2);
          g += e === undefined ? material("madeira", X0, y - alt / 2, L, alt) : '<path d="' + cima + "L" + baixo + 'Z" fill="#a06a35" stroke="' + TINTA + '" stroke-width="1.6"/><path d="' + cima + '" fill="none" stroke="#d9a866" stroke-width="3"/>';
          g += pedra(X0 + L / 2 - 17, y - alt / 2 - 34 + f, 34, 34) + texto(X0 - 6, y - alt / 2 - 16, v[0], { a: "start", t: 20 });
          // o corte da tábua, à direita
          g += '<g>' + material("madeira", 402 - v[3] * e2 / 2, y - alt / 2, v[3] * e2, alt) + "</g>" + texto(402, y + alt / 2 + 20, num(v[3]) + " × " + num(v[2]) + " cm", { c: COTA, t: 17 });
        });
        return quadro(g, "Duas vigas com a mesma tábua e o mesmo peso no meio: uma deitada e outra de pé.");
      }
    };
  };

  // ---------- 7. Tensão: força dividida por área ----------
  G.tensao = function (r) {
    var F1, F2, a1, a2, s1, s2;
    do { a1 = um(r, [10, 20, 30]); a2 = um(r, [10, 20, 30, 40]); F1 = um(r, [40, 60, 80, 90, 120, 180]); F2 = um(r, [40, 80, 120, 160, 180, 240, 320]); s1 = F1 * 10 / (a1 * a1); s2 = F2 * 10 / (a2 * a2); } while (a1 === a2 || (F1 === F2) || (Math.abs(s1 - s2) < 0.15 * Math.max(s1, s2) && s1 !== s2));
    var certa = s1 === s2 ? 2 : s1 > s2 ? 0 : 1;
    return {
      tipo: "tensao", nome: "Tensão", runa: "4.1",
      pergunta: "Em qual pilar o material está mais apertado (maior tensão)?",
      opcoes: ["No pilar A", "No pilar B", "Nos dois é igual"], certa: certa,
      porque: certa === 2 ? "A força do outro é maior, mas a área também cresceu na mesma medida." : "Tensão é força dividida por área. Não basta olhar a força: conta em quanto material ela se espalha.",
      conta: ["A: " + F1 + " kN ÷ (" + a1 + " × " + a1 + " cm) = " + num(s1, s1 % 1 ? 2 : 0) + " MPa", "B: " + F2 + " kN ÷ (" + a2 + " × " + a2 + " cm) = " + num(s2, s2 % 1 ? 2 : 0) + " MPa", "1 kN por cm² são 10 MPa."],
      cena: function (e) {
        var g = "", teto = Math.max(s1, s2);
        [[130, a1, F1, s1, "A"], [350, a2, F2, s2, "B"]].forEach(function (p) {
          var w = p[1] * 2, x = p[0];
          g += pedra(x - w / 2, 84, w, 150);
          if (e !== undefined) g += '<rect class="tr-surge" x="' + (x - w / 2) + '" y="84" width="' + w + '" height="150" rx="4" fill="' + EMPURRA + '" opacity="' + f1(0.12 + 0.68 * p[3] / teto) + '"/>' + texto(x + w / 2 + 10, 170, num(p[3], p[3] % 1 ? 1 : 0) + " MPa", { a: "start", t: 23, c: EMPURRA, k: "tr-surge" });
          g += seta(x, 32, x, 80, FORCA, 6) + texto(x + 14, 54, p[2] + " kN", { a: "start", c: FORCA, t: 21 }) + letra(x - w / 2 - 28, 112, p[4]) + texto(x, 268, p[1] + " × " + p[1] + " cm", { c: COTA, t: 19 });
        });
        return quadro(chao(30, 450, 235) + g, "Pilar A de " + a1 + " por " + a1 + " cm com " + F1 + " kN. Pilar B de " + a2 + " por " + a2 + " cm com " + F2 + " kN.");
      }
    };
  };

  // ---------- 8. Duas forças em cruz ----------
  G.resultante = function (r) {
    var t = um(r, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]), a = t[0], b = t[1], c = t[2], o = montar(r, c, [a + b, Math.abs(a - b), Math.max(a, b)], true), k = 200 / Math.max(a, b * 1.15), X = 240 - a * k / 2, Y = 256;
    return {
      tipo: "resultante", nome: "Somar forças", runa: "2.4",
      pergunta: "Duas pessoas puxam o mesmo anel, uma para o lado e outra para cima. Qual é a força das duas juntas?",
      opcoes: o.lista.map(function (v) { return num(v) + " kN"; }), certa: o.certa,
      porque: "Forças em direções diferentes não se somam direto: uma leva para o lado, a outra para cima. Juntas elas puxam pela diagonal.",
      conta: [a + "² + " + b + "² = " + a * a + " + " + b * b + " = " + c * c, "Raiz de " + c * c + " = " + c + " kN"],
      cena: function (e) {
        var g = "", i;
        for (i = 0; i <= a; i++) g += linha(X + i * k, Y, X + i * k, Y - b * k, "rgba(122,90,52,.28)", 1);
        for (i = 0; i <= b; i++) g += linha(X, Y - i * k, X + a * k, Y - i * k, "rgba(122,90,52,.28)", 1);
        g += seta(X, Y, X + a * k, Y, FORCA, 7) + seta(X, Y, X, Y - b * k, FORCA, 7) + texto(X + a * k / 2, Y + 28, a + " kN", { c: FORCA, t: 22 }) + texto(X - 14, Y - b * k / 2 + 6, b + " kN", { a: "end", c: FORCA, t: 22 });
        if (e !== undefined) g += linha(X + a * k, Y, X + a * k, Y - b * k, COTA, 2, 'stroke-dasharray="7 6"') + linha(X, Y - b * k, X + a * k, Y - b * k, COTA, 2, 'stroke-dasharray="7 6"') + seta(X, Y, X + a * k, Y - b * k, REACAO, 8, "tr-surge") + texto(X + a * k + 14, Y - b * k + 20, c + " kN", { a: "start", c: REACAO, t: 25, k: "tr-surge" });
        return quadro(g + '<circle cx="' + f1(X) + '" cy="' + Y + '" r="11" fill="none" stroke="#6b6f74" stroke-width="6"/>', "Um anel puxado com " + a + " kN para o lado e " + b + " kN para cima.");
      }
    };
  };

  // ---------- 9. Tomba ou não tomba? ----------
  G.tomba = function (r) {
    var b = um(r, [80, 90, 100]), h = um(r, [140, 160, 180]), cai = r() < 0.5, f = cai ? um(r, [1.25, 1.4]) : um(r, [0.5, 0.7]), d = b * f, X = cai ? 130 : 180, Y = 248, cx = X + b / 2 + d / 2, cy = Y - h / 2;
    return {
      tipo: "tomba", nome: "Tomba?", runa: "3.5",
      pergunta: "A torre de pedra está torta e só se apoia no chão. O que acontece quando tirarem as escoras?",
      opcoes: ["Fica de pé", "Tomba"], certa: cai ? 1 : 0,
      porque: cai ? "O peso, que passa pelo meio da torre, cai fora da base. Daí em diante ela só gira mais." : "O peso, que passa pelo meio da torre, ainda cai dentro da base. O chão consegue segurar.",
      conta: ["Desça um prumo do centro da torre até o chão.", cai ? "Ele cai depois da borda da base: tomba." : "Ele cai antes da borda da base: fica."],
      cena: function (e) {
        var torre = '<path d="M' + X + " " + Y + "h" + b + "l" + f1(d) + " " + -h + "h" + -b + 'z" fill="' + PEDRA + '" stroke="#4d463c" stroke-width="2.4" stroke-linejoin="round"/>', i, g = chao(30, 450, Y);
        for (i = 1; i < 6; i++) { var y = Y - h * i / 6, dx = d * i / 6; torre += linha(X + dx + 2, y, X + b + dx - 2, y, "rgba(60,52,42,.55)", 1.6); }
        torre += '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="9" fill="#fff6dc" stroke="' + TINTA + '" stroke-width="2.5"/><path d="M' + f1(cx) + " " + f1(cy) + "v-9a9 9 0 0 1 9 9zM" + f1(cx) + " " + f1(cy) + 'v9a9 9 0 0 1-9-9z" fill="' + TINTA + '"/>';
        if (e === undefined) g += torre + barra("escura", 430, Y, X + b + d * 0.62, Y - h * 0.62, 9) + texto(X + b / 2, Y + 32, "base", { c: COTA, t: 17 });
        else {
          // ao tombar, o centro da torre gira junto em volta da borda da base
          var G0 = cai ? 20 : 0, t = G0 * Math.PI / 180, vx = cx - (X + b), vy = cy - Y, px = X + b + vx * Math.cos(t) - vy * Math.sin(t), py = Y + vx * Math.sin(t) + vy * Math.cos(t);
          g += (cai ? '<g class="tr-gira" style="transform-origin:' + (X + b) + "px " + Y + "px;--ate:" + G0 + 'deg">' + torre + "</g>" : torre) + linha(X + 3, Y + 5, X + b - 3, Y + 5, REACAO, 8) + seta(px, py + 10, px, Y + 26, cai ? FORCA : REACAO, 4.5, "tr-surge");
        }
        return quadro(g, "Torre de pedra inclinada para a direita, apoiada só no chão.");
      }
    };
  };

  // ---------- 10. O cabo mais deitado puxa mais ----------
  G.cabo = function (r) {
    var W = um(r, [10, 20, 30]), par = um(r, [[60, 30], [60, 20], [45, 20], [30, 60], [20, 45], [20, 60]]), T = par.map(function (a) { return W / (2 * Math.sin(a * Math.PI / 180)); }), certa = T[0] > T[1] ? 0 : 1;
    return {
      tipo: "cabo", nome: "Cabo deitado", runa: "3.1",
      pergunta: "O mesmo peso, pendurado de dois jeitos. Em qual os cabos são mais puxados?",
      opcoes: ["No A", "No B", "Nos dois é igual"], certa: certa,
      porque: "Só a parte do puxão que aponta para cima segura o peso. Cabo quase deitado tem pouca parte para cima, então precisa puxar muito mais.",
      conta: par.map(function (a, i) { return "AB"[i] + ": " + W + " ÷ (2 × seno de " + a + "°) = " + num(T[i], 1) + " kN em cada cabo"; }),
      cena: function (e) {
        var g = "";
        [120, 360].forEach(function (x, i) {
          var a = par[i] * Math.PI / 180, m = Math.min(92, 118 / Math.tan(a)), y0 = 46, y1 = y0 + m * Math.tan(a);
          g += '<rect x="' + (x - 108) + '" y="26" width="216" height="20" fill="' + PEDRA + '" stroke="#4d463c" stroke-width="1.8"/>';
          [-1, 1].forEach(function (s) { g += barra("cabo", x + s * m, y0, x, y1, 6); if (e !== undefined) g += linha(x + s * m, y0, x, y1, PUXA, 3 + 9 * T[i] / Math.max(T[0], T[1]), 'class="tr-surge" opacity=".85"'); });
          g += linha(x, y1, x, y1 + 18, "#555", 4) + pedra(x - 32, y1 + 18, 64, 50, W + " kN") + letra(x - 92, y1 + 44 > 250 ? 244 : Math.max(y1 + 40, 120), "AB"[i]);
          g += e === undefined ? texto(x, y0 + 24 + (par[i] < 30 ? -200 : 0), "", {}) : texto(x, Math.min(292, y1 + 92), num(T[i], 1) + " kN em cada", { c: PUXA, t: 19, k: "tr-surge" });
        });
        return quadro(g, "Dois pesos iguais de " + W + " kN. No A os cabos fazem " + par[0] + " graus com a horizontal; no B, " + par[1] + " graus.");
      }
    };
  };

  // ---------- 11. Coluna comprida entorta antes ----------
  G.flambagem = function (r) {
    var n = um(r, [2, 2, 3]), o = montar(r, 1 / (n * n), [1 / n, 1, 1 / (n * n * n)]), nomes = {};
    nomes[1] = "O mesmo peso"; nomes[1 / n] = n === 2 ? "Metade do peso" : "Um terço do peso"; nomes[1 / (n * n)] = n === 2 ? "Um quarto do peso" : "Um nono do peso"; nomes[1 / (n * n * n)] = n === 2 ? "Um oitavo do peso" : "Um vinte e sete avos";
    return {
      tipo: "flambagem", nome: "Coluna comprida", runa: "4.3",
      pergunta: "Mesmo aço e mesma grossura, mas a B é " + (n === 2 ? "duas" : "três") + " vezes mais comprida. Quanto ela aguenta antes de entortar?",
      opcoes: o.lista.map(function (v) { return nomes[v]; }), certa: o.certa,
      porque: "Coluna fina não esmaga: ela entorta de lado. E isso piora com o comprimento multiplicado por ele mesmo.",
      conta: ["Carga que entorta = π² × E × I ÷ L²", "Comprimento " + n + " vezes maior: " + n + " × " + n + " = " + n * n + " vezes menos carga"],
      cena: function (e) {
        var H = 192, y0 = 252, g = chao(40, 440, y0 + 6);
        [[150, H / n, "A", 0], [330, H, "B", 1]].forEach(function (c) {
          var x = c[0], h = c[1], y = y0 - h, d;
          if (e !== undefined && c[3]) { d = "M" + x + " " + y0 + "C" + (x + 46) + " " + f1(y0 - h * 0.33) + " " + (x + 46) + " " + f1(y0 - h * 0.67) + " " + x + " " + f1(y); g += '<path d="' + d + '" fill="none" stroke="' + TINTA + '" stroke-width="15" /><path d="' + d + '" fill="none" stroke="#a9bac9" stroke-width="12"/>' + linha(x, y0, x, y, COTA, 2, 'stroke-dasharray="6 6"'); }
          else g += barra("aco", x, y0, x, y, 14);
          g += '<circle cx="' + x + '" cy="' + y0 + '" r="8" fill="url(#tr-ferro)" stroke="' + TINTA + '" stroke-width="2"/><circle cx="' + x + '" cy="' + f1(y) + '" r="8" fill="url(#tr-ferro)" stroke="' + TINTA + '" stroke-width="2"/>';
          g += seta(x, y - 46, x, y - 10, FORCA, 6) + letra(x - 54, y0 - 24, c[2]) + texto(x + (c[3] && e !== undefined ? 62 : 30), y0 - h / 2 + 6, c[3] ? n + " × L" : "L", { a: "start", c: COTA, t: 20 });
        });
        return quadro(g, "Coluna A curta e coluna B " + n + " vezes mais comprida, com a mesma grossura.");
      }
    };
  };

  // ordem em que um jogador novo encontra os tipos: da mais visual à mais técnica
  var ORDEM = ["gangorra", "quadro", "tomba", "cabo", "reacao", "tensao", "trelica", "resultante", "rigidez", "flambagem", "momento"];
  // sem a conta da Oficina (oficina-conta.js) no site, os dois tipos que usam o resolvedor saem do sorteio
  if (typeof document !== "undefined" && !raiz.oficinaConta) ORDEM = ORDEM.filter(function (t) { return t !== "trelica" && t !== "quadro"; });
  var api = { ordem: ORDEM, gerar: function (tipo, r) { return G[tipo](r); }, trelicas: TRELICAS, momentos: MOMENTOS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  raiz.treinoFiguras = api;
})(typeof window !== "undefined" ? window : globalThis);
