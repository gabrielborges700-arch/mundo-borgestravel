/**
 * manual-vivo.js — um experimento em cada capítulo do Manual do Perito (Guilda)
 *
 * P.1 viga que fissura   P.2 leia a fissura (perguntas com as cenas dos outros)
 * P.3 selo de gesso      P.4 chão que afunda      P.5 ferrugem no concreto
 * P.6 água na parede     P.7 barra que flamba     P.8 trinca de fadiga
 *
 * O guilda.js chama manualVivo.montar(janela, "P.1") depois de escrever o capítulo.
 * As contas estão em CONTA (testadas em testes/partes/manual.js); o desenho usa as fotos
 * de imagens/cenas. Missão cumprida fica em borgestravel_guilda.ensaios e vale +5 PR uma vez.
 * Sem este arquivo, o Manual volta a ser só leitura.
 */
(function () {
  "use strict";
  var EXP = window.expansoesReino, CHAVE = "borgestravel_guilda", V = "?fr=50", C = "imagens/cenas/", LA = 960, AL = 540, fotos = {};
  if (!EXP) return;
  var IMG = { reboco: "t-reboco", tijolo: "t-tijolo", concreto: "t-concreto", aco: "t-aco", viga: "t-viga", solo: "solo-corte", oficina: "oficina", patio: "patio", bancada: "bancada", mar: "mar" };
  var USA = { "P.1": "oficina concreto aco", "P.3": "reboco", "P.4": "patio solo tijolo concreto viga", "P.5": "patio mar concreto", "P.6": "reboco tijolo solo viga concreto", "P.7": "oficina aco viga", "P.8": "bancada aco" };
  function lim(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function suave(t) { t = lim(t, 0, 1); return t * t * (3 - 2 * t); }
  function n1(x) { return x.toFixed(1).replace(".", ","); }
  function n0(x) { return Math.round(x).toLocaleString("pt-BR"); }
  function parado() { return typeof menosMovimento === "function" && menosMovimento(); }
  function sorte(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  // ---------- As contas ----------
  var CONTA = {
    // viga de 5 m, 20 x 50 cm, concreto de 25 MPa, 4 barras de 16 mm; carga F (kN) a a metros do apoio esquerdo; sem o peso próprio
    viga: function (F, a, estribos) {
      var L = 5, M = F * a * (L - a) / L, Ve = F * (L - a) / L, Vd = F * a / L, V = Math.max(Ve, Vd);
      return { M: M, Ve: Ve, Vd: Vd, V: V, Mr: 21, Vr: 70, My: 163, flexao: M > 21, diagonal: V > 70, rompe: !estribos && V > 95, escoa: M > 163 };
    },
    // parede de 10 m; a distorção (diferença de recalque / distância) racha a alvenaria perto de 1/300
    recalque: function (onde, mm) { var d = onde === "igual" ? 0 : mm / 5000; return { d: d, um: d ? 1 / d : Infinity, racha: d >= 1 / 300, forte: d >= 1 / 150 }; },
    // frente de ataque x = k√t; k ajustado para o cobrimento de norma da viga (25 mm no campo, 40 mm no mar) durar 50 anos
    ferrugem: function (anos, cob, mar) {
      var k = (mar ? 40 : 25) / Math.sqrt(50), t0 = Math.pow(cob / k, 2), d = anos - t0;
      return { x: k * Math.sqrt(anos), t0: t0, oxida: d > 1e-6, fissura: d > 5, cai: d > 12, idade: Math.max(0, d) };
    },
    agua: function (anos, barreira, fechada) { return barreira ? 0 : (fechada ? 1.3 : 0.8) * (1 - Math.exp(-anos / 2)); },
    // barra redonda de aço de 40 mm, pontas que giram: E = 200 GPa, I = π·40⁴/64
    pilar: function (L, trava) { return Math.PI * Math.PI * 200e9 * (Math.PI * Math.pow(0.04, 4) / 64) / (L * L) / 1000 * (trava ? 4 : 1); },
    // curva S-N com expoente 3: classe 56 no canto vivo e 112 no furo redondo (MPa a 2 milhões de ciclos)
    fadiga: function (ds, redondo) { return 2e6 * Math.pow((redondo ? 112 : 56) / ds, 3); },
    selo: { parada: function () { return 0.4; }, viva: function (s) { return 0.4 + 0.025 * s; }, respira: function (s) { return 0.4 + 0.12 * Math.sin(2 * Math.PI * s / 26); } }
  };

  // ---------- Pincéis ----------
  function carregar(cap) {
    var lista = USA[cap] ? USA[cap].split(" ") : Object.keys(IMG).filter(function (n) { return n !== "bancada"; }), menor = window.innerWidth < 768;
    return Promise.all(lista.map(function (n) {
      if (fotos[n]) return null;
      return new Promise(function (ok, nao) { var i = new Image(); i.onload = function () { fotos[n] = i; ok(); }; i.onerror = nao; i.src = C + IMG[n] + (menor && /^(oficina|patio|bancada|mar)$/.test(n) ? "-p" : "") + ".webp" + V; });
    }));
  }
  function textura(x, n, e, dx, dy) { var p = x.createPattern(fotos[n], "repeat"); if (p.setTransform) p.setTransform(new DOMMatrix([e, 0, 0, e, dx || 0, dy || 0])); return p; }
  function fundo(x, n, alto, esc) { var f = fotos[n], e = Math.max(LA / f.width, AL / f.height), w = f.width * e, h = f.height * e; x.drawImage(f, (LA - w) / 2, (AL - h) * (alto == null ? 1 : alto), w, h); if (esc) { x.fillStyle = "rgba(24,14,8," + esc + ")"; x.fillRect(0, 0, LA, AL); } }
  function bloco(x, X, Y, W, H, cor) { x.fillStyle = cor; x.fillRect(X, Y, W, H); }
  function volume(x, X, Y, W, H, deitado) { // luz em cima (ou à esquerda), sombra embaixo
    var g = deitado ? x.createLinearGradient(X, 0, X + W, 0) : x.createLinearGradient(0, Y, 0, Y + H);
    g.addColorStop(0, "rgba(255,248,230,0.42)"); g.addColorStop(0.25, "rgba(255,248,230,0.04)"); g.addColorStop(1, "rgba(20,12,6,0.5)"); x.fillStyle = g; x.fillRect(X, Y, W, H);
  }
  function sombra(x, cx, y, w, f) { var g = x.createRadialGradient(cx, 0, 0, cx, 0, w / 2); g.addColorStop(0, "rgba(10,6,2," + (f || 0.45) + ")"); g.addColorStop(1, "rgba(10,6,2,0)"); x.save(); x.translate(0, y); x.scale(1, 0.09); x.fillStyle = g; x.fillRect(cx - w / 2, -w / 2, w, w); x.restore(); }
  // pontos no meio, com um tremor que é sempre o mesmo para a mesma fissura
  function quebrar(P, sem, treme) {
    var R = [P[0]], i, k;
    for (i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 9)), nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1);
      for (k = 1; k <= n; k++) { var t = k / n, q = k === n ? 0 : (sorte(sem + i * 31 + k * 7.3) - 0.5) * 2 * treme; R.push([a[0] + (b[0] - a[0]) * t + nx * q, a[1] + (b[1] - a[1]) * t + ny * q]); } }
    return R;
  }
  // fenda escura com beirada clara; quanto = 0 a 1 do comprimento, larg = abertura no pé (px); cheia: não afina na ponta
  function fenda(x, P, larg, quanto, sem, treme, cheia) {
    if (quanto <= 0.02 || larg <= 0) return;
    var R = quebrar(P, sem || 1, treme == null ? 3 : treme), n = Math.max(2, Math.ceil(R.length * Math.min(1, quanto))), A = [], B = [], i;
    for (i = 0; i < n; i++) { var p = R[Math.max(0, i - 1)], q = R[Math.min(R.length - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = larg / 2 * (cheia ? 1 : (1 - 0.85 * i / (n - 1))) * (0.75 + 0.5 * sorte(i + (sem || 1) * 3)), ox = -(q[1] - p[1]) / d * w, oy = (q[0] - p[0]) / d * w; A.push([R[i][0] + ox, R[i][1] + oy]); B.unshift([R[i][0] - ox, R[i][1] - oy]); }
    function traco() { x.beginPath(); A.concat(B).forEach(function (p, k) { x[k ? "lineTo" : "moveTo"](p[0], p[1]); }); x.closePath(); }
    x.save(); x.translate(1.3, 1.3); traco(); x.strokeStyle = "rgba(255,246,226,0.5)"; x.lineWidth = 1.4; x.stroke(); x.restore();
    traco(); x.fillStyle = "#170d07"; x.strokeStyle = "#170d07"; x.lineWidth = 0.9; x.fill(); x.stroke();
  }
  function seta(x, a, b, cor, g) {
    if (x.mudo) return;
    var an = Math.atan2(b[1] - a[1], b[0] - a[0]), h = g * 2.4; x.save(); x.strokeStyle = x.fillStyle = cor; x.lineWidth = g; x.lineCap = "round"; x.shadowColor = "rgba(0,0,0,0.5)"; x.shadowBlur = 5; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] - Math.cos(an) * h, b[1] - Math.sin(an) * h); x.stroke();
    x.translate(b[0], b[1]); x.rotate(an); x.beginPath(); x.moveTo(0, 0); x.lineTo(-h * 1.3, -h * 0.75); x.lineTo(-h * 1.3, h * 0.75); x.closePath(); x.fill(); x.restore();
  }
  // plaquinha; a letra nunca fica menor que 12 pontos na tela
  function placa(x, t, X, Y, tam, al, cor) {
    if (x.mudo) return; // na leitura das fissuras, nada pode contar a resposta
    var f = Math.max(tam, 12.5 / x.escala); x.font = "700 " + f + "px " + x.letra; var w = x.measureText(t).width + f * 1.1, h = f * 1.65;
    var l = al === "left" ? X : al === "right" ? X - w : X - w / 2; l = lim(l, 6, LA - w - 6); Y = lim(Y, 6, AL - h - 6);
    x.fillStyle = cor || "rgba(36,20,10,0.88)"; x.strokeStyle = "rgba(214,175,92,0.8)"; x.lineWidth = 1.3; x.beginPath(); if (x.roundRect) x.roundRect(l, Y, w, h, h / 3); else x.rect(l, Y, w, h); x.fill(); x.stroke();
    x.fillStyle = "#fdf3d8"; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(t, l + f * 0.55, Y + h * 0.53);
  }
  function apoio(x, cx, y, h) { x.fillStyle = textura(x, "aco", 0.6); x.beginPath(); x.moveTo(cx - 9, y); x.lineTo(cx + 9, y); x.lineTo(cx + 34, y + h); x.lineTo(cx - 34, y + h); x.closePath(); x.fill(); x.save(); x.clip(); volume(x, cx - 34, y, 68, h, true); x.restore(); }

  // ---------- P.1 A viga ----------
  function pintarViga(x, e) {
    var c = CONTA.viga(e.F, e.a, e.estribos), X0 = 90, W = 780, Y = 236, H = 92, X = function (m) { return X0 + m / 5 * W; }, a = X(e.a), i;
    var q = e.q == null ? 1 : e.q, cai = c.rompe ? q : 0, f = Math.min(1, c.M / c.My), flecha = 3 + 9 * f * f + (c.escoa ? 26 * q : 0);
    fundo(x, "oficina", 1, 0.18);
    sombra(x, 480, 478, 900, 0.5); apoio(x, X(0.12), Y + H, 468 - Y - H); apoio(x, X(4.88), Y + H, 468 - Y - H);
    var S = document.createElement("canvas"); S.width = LA; S.height = 200; var s = S.getContext("2d"); s.translate(0, -Y + 40);
    bloco(s, X0, Y, W, H, textura(s, "concreto", 0.9)); volume(s, X0, Y, W, H);
    // as barras de dentro, como num raio X
    s.save(); s.globalAlpha = 0.5; s.lineWidth = 7; s.strokeStyle = "#5a3018"; s.beginPath(); s.moveTo(X0 + 12, Y + H - 14); s.lineTo(X0 + W - 12, Y + H - 14); s.stroke(); s.lineWidth = 3.5; s.beginPath(); s.moveTo(X0 + 12, Y + 13); s.lineTo(X0 + W - 12, Y + 13); s.stroke();
    if (e.estribos) { s.lineWidth = 3; for (i = X0 + 18; i < X0 + W - 10; i += 23) { s.beginPath(); s.moveTo(i, Y + 12); s.lineTo(i, Y + H - 11); s.stroke(); } } s.restore();
    for (i = 0; i < 23; i++) { // flexão: em cada seção, a altura cresce com o momento
      var m = 0.42 + i * 0.19, Mx = m < e.a ? c.Ve * m : c.Vd * (5 - m); if (Mx <= c.Mr) continue;
      var p = Math.sqrt(1 - c.Mr / Mx), px = X(m) + (sorte(i) - 0.5) * 12, lean = (e.a - m) * 5;
      fenda(s, [[px, Y + H], [px + lean * 0.4, Y + H - 34], [px + lean, Y + H - H * 0.82]], 1.2 + 3.2 * Mx / c.My + (c.escoa && Math.abs(m - e.a) < 0.3 ? 7 * q : 0), p * (sorte(i + 9) > 0.5 ? 1 : 0.72), i + 2, 2.4);
    }
    [[c.Ve, 0.12, 1], [c.Vd, 4.88, -1]].forEach(function (l, k) { // cortante: diagonal do apoio para a carga
      if (l[0] <= c.Vr || (cai && l[0] === c.V)) return; var g = lim((l[0] - c.Vr) / 25, 0.25, 1), pe = X(l[1]) + l[2] * 22, fim = l[2] > 0 ? Math.min(pe + 112, a - 16) : Math.max(pe - 112, a + 16);
      fenda(s, [[pe, Y + H - 3], [(pe + fim) / 2, Y + H * 0.5], [fim, Y + 5]], e.estribos ? 2.2 : 3 + 6 * g, g, 50 + k, 3);
      if (e.estribos) fenda(s, [[pe + l[2] * 44, Y + H - 5], [fim + l[2] * -8, Y + 26]], 1.7, g, 60 + k, 3);
    });
    // a viga enverga; na ruptura, o pedaço da carga escorrega pela diagonal e gira no outro apoio
    var esq = c.Ve >= c.Vd, lado = esq ? 1 : -1, pe0 = X(esq ? 0.12 : 4.88) + lado * 22, topo0 = esq ? Math.min(pe0 + 112, a - 16) : Math.max(pe0 - 112, a + 16);
    function metade(fixa) {
      var M = document.createElement("canvas"); M.width = LA; M.height = 200; var m = M.getContext("2d"); m.drawImage(S, 0, 0); m.globalCompositeOperation = "destination-out"; m.translate(0, -Y + 40);
      var linha = quebrar([[pe0, Y + H + 2], [(pe0 + topo0) / 2, Y + H * 0.5], [topo0, Y - 2]], 50, 4), longe = (fixa === esq) ? LA + 9 : -9; m.beginPath(); m.moveTo(longe, Y + H + 9); m.lineTo(pe0, Y + H + 9); linha.forEach(function (p) { m.lineTo(p[0], p[1]); }); m.lineTo(topo0, Y - 9); m.lineTo(longe, Y - 9); m.closePath(); m.fill(); return M;
    }
    (cai ? [[metade(true), 0], [metade(false), 1]] : [[S, 0]]).forEach(function (par) {
      for (i = X0; i < X0 + W; i += 3) {
        var u = (i - X0) / W, ua = e.a / 5, d = flecha * (u < ua ? Math.sin(u / ua * Math.PI / 2) : Math.sin((1 - u) / (1 - ua) * Math.PI / 2));
        if (par[1]) d += 58 * cai * (esq ? (X0 + W - i) / (X0 + W - pe0) : (i - X0) / (pe0 - X0));
        x.drawImage(par[0], i, 0, 3.4, 200, i, Y - 40 + d, 3.4, 200);
      }
    });
    // o macaco que empurra
    var ty = Y + flecha + (cai ? 50 * cai : 0); bloco(x, a - 30, ty - 16, 60, 16, textura(x, "aco", 0.6)); volume(x, a - 30, ty - 16, 60, 16); bloco(x, a - 13, 60, 26, ty - 76, textura(x, "aco", 0.6)); volume(x, a - 13, 60, 26, ty - 76, true); bloco(x, a - 34, 0, 68, 92, "#7c2320"); volume(x, a - 34, 0, 68, 92, true);
    bloco(x, 0, 0, LA, 24, textura(x, "aco", 0.6)); volume(x, 0, 0, LA, 24);
    if (e.F > 0) placa(x, n0(e.F) + " kN", a, 104, 22, a > 700 ? "right" : "left");
    return c;
  }

  // ---------- P.3 O selo ----------
  function pintarSelo(x, e) {
    bloco(x, 0, 0, LA, AL, textura(x, "reboco", 1.3)); volume(x, 0, 0, LA, AL); bloco(x, 0, 0, LA, AL, "rgba(120,86,44,0.16)");
    e.ordem.forEach(function (tipo, k) {
      var cx = 170 + k * 310, s = e.semanas, ab = CONTA.selo[tipo](s), desvio = Math.abs(ab - 0.4), i;
      fenda(x, [[cx - 14 + k * 9, 0], [cx + 10, 90], [cx - 8, 178], [cx + 12, 262], [cx - 6 + k * 6, 330]], ab * 11, 1, 5 + k * 9, 4, true);
      // a faixa de gesso, com a data
      x.save(); x.translate(cx + 2, 166); x.rotate((k - 1) * 0.03); x.shadowColor = "rgba(40,24,10,0.45)"; x.shadowBlur = 8; x.shadowOffsetY = 3; x.fillStyle = "#f4f0e6"; x.beginPath(); x.ellipse(0, 0, 76, 25, 0, 0, 7); x.fill(); x.shadowColor = "transparent"; x.strokeStyle = "rgba(140,120,90,0.4)"; x.stroke();
      if (desvio > 0.03) fenda(x, [[-4, -25], [5, -8], [-3, 8], [3, 25]], 0.8 + desvio * 9, 1, 3 + k, 2, true); x.restore();
      // o cartão com as medições
      var X = cx - 128, Y = 316, W = 256, H = 196; x.save(); x.shadowColor = "rgba(40,24,10,0.5)"; x.shadowBlur = 12; x.shadowOffsetY = 5; bloco(x, X, Y, W, H, "#fffaf0"); x.restore();
      x.strokeStyle = "rgba(43,100,112,0.16)"; x.lineWidth = 1; for (i = 0; i <= 5; i++) { x.beginPath(); x.moveTo(X + 14, Y + 60 + i * 24); x.lineTo(X + W - 14, Y + 60 + i * 24); x.stroke(); }
      var f = Math.max(21, 12.5 / x.escala); x.fillStyle = "#3b2412"; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.font = "700 " + f + "px " + x.letra; x.fillText((x.escala < 0.6 ? "" : "Fissura ") + "ABC"[k], X + 14, Y + 36); x.textAlign = "right"; x.fillStyle = "#8b1a1a"; x.fillText(ab.toFixed(2).replace(".", ",") + " mm", X + W - 14, Y + 36);
      var px = function (w) { return X + 18 + w / 26 * (W - 36); }, py = function (v) { return Y + 180 - (v - 0.2) * 128; }; x.strokeStyle = "#8b1a1a"; x.lineWidth = 3; x.beginPath(); for (i = 0; i <= s; i += 2) x[i ? "lineTo" : "moveTo"](px(i), py(CONTA.selo[tipo](i))); x.stroke();
      x.fillStyle = "#8b1a1a"; for (i = 0; i <= s; i += 2) { x.beginPath(); x.arc(px(i), py(CONTA.selo[tipo](i)), 4.5, 0, 7); x.fill(); }
    });
  }

  // ---------- P.4 O recalque ----------
  var CX = 200, CW = 560, CT = 226, CB = 418;
  function casa(soVaos) { // a fachada inteira, sem deformar (ou só as portas e janelas)
    var S = document.createElement("canvas"); S.width = LA; S.height = AL; var x = S.getContext("2d");
    if (!soVaos) { bloco(x, CX - 12, CB - 4, CW + 24, 34, textura(x, "concreto", 0.8)); volume(x, CX - 12, CB - 4, CW + 24, 34); bloco(x, CX, CT, CW, CB - CT, textura(x, "tijolo", 0.5, CX, CT)); volume(x, CX, CT, CW, CB - CT); }
    function vao(X, Y, W, H, porta) { bloco(x, X - 7, Y - 12, W + 14, 12, textura(x, "concreto", 0.6)); bloco(x, X - 6, Y, W + 12, H + (porta ? 0 : 7), textura(x, "viga", 0.4)); bloco(x, X, Y + (porta ? 6 : 5), W, H - (porta ? 6 : 5), porta ? textura(x, "viga", 0.5, 0, 30) : "#26343d"); if (porta) { volume(x, X, Y, W, H, true); x.fillStyle = "#d9ab45"; x.beginPath(); x.arc(X + W - 12, Y + H * 0.55, 4, 0, 7); x.fill(); } else { var g = x.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(0, "rgba(190,220,236,0.75)"); g.addColorStop(0.5, "rgba(120,160,184,0.25)"); g.addColorStop(1, "rgba(200,226,238,0.4)"); x.fillStyle = g; x.fillRect(X, Y + 5, W, H - 5); bloco(x, X + W / 2 - 3, Y, 6, H, textura(x, "viga", 0.4)); bloco(x, X, Y + H / 2 - 2, W, 5, textura(x, "viga", 0.4)); } }
    vao(CX + 82, CT + 58, 78, 66); vao(CX + CW - 160, CT + 58, 78, 66); vao(CX + CW / 2 - 34, CT + 66, 68, CB - CT - 66, true); if (soVaos) return S;
    // telhado
    x.fillStyle = "#8f4327"; x.beginPath(); x.moveTo(CX - 38, CT + 8); x.lineTo(CX + 52, CT - 84); x.lineTo(CX + CW - 52, CT - 84); x.lineTo(CX + CW + 38, CT + 8); x.closePath(); x.fill(); x.save(); x.clip();
    for (var l = 0; l < 7; l++) for (var t = 0; t < 50; t++) { var X = CX - 44 + t * 13.4 + (l % 2) * 6.7, Y = CT - 84 + l * 13.3; x.fillStyle = "hsl(" + (13 + sorte(l * 50 + t) * 7) + ",55%," + (34 + sorte(l * 7 + t * 3) * 13) + "%)"; x.beginPath(); x.ellipse(X, Y + 5, 6.5, 11, 0, 0, 7); x.fill(); x.strokeStyle = "rgba(40,14,6,0.5)"; x.lineWidth = 1; x.stroke(); } volume(x, CX - 40, CT - 84, CW + 80, 92); x.restore();
    bloco(x, CX - 40, CT + 6, CW + 80, 9, textura(x, "viga", 0.5)); bloco(x, CX, CT + 15, CW, 12, "rgba(20,10,4,0.4)");
    return S;
  }
  function escada(X, Y, passos, s) { var P = [[X, Y]], i; for (i = 0; i < passos; i++) { X += s * 20; P.push([X, Y]); Y -= 12.5; P.push([X, Y]); } return P; }
  var FACHADA = null, VAOS = null;
  function pintarRecalque(x, e) {
    var c = CONTA.recalque(e.onde, e.mm), px = e.mm * 0.5, i, S = document.createElement("canvas"); S.width = LA; S.height = AL; var s = S.getContext("2d"); if (!FACHADA) { FACHADA = casa(); VAOS = casa(true); } s.drawImage(FACHADA, 0, 0);
    if (c.racha) { var g = lim((c.d - 1 / 300) / (1 / 83 - 1 / 300), 0, 1), L = 1.8 + 6.5 * g, q = 0.45 + 0.55 * Math.min(1, g * 2.2), yb = CT + (CB - CT) - 17;
      // a fissura sobe na direção de quem afundou mais
      var F = { direita: [[CX + CW / 2 + 44, 7, 1], [CX + CW - 124, 5, 1]], esquerda: [[CX + CW / 2 - 44, 7, -1], [CX + 124, 5, -1]], meio: [[CX + 34, 9, 1], [CX + CW - 34, 9, -1]] }[e.onde];
      F.forEach(function (f, k) { fenda(s, escada(f[0], yb, k && e.onde !== "meio" ? f[1] : 11, f[2]), L * (k && e.onde !== "meio" ? 0.6 : 1), q, 4 + k, 0.8); }); s.drawImage(VAOS, 0, 0); } // a fissura para na beira da janela
    function desce(X) { var u = lim((X - CX) / CW, 0, 1); if (e.onde === "igual") return px; if (e.onde === "direita") return px * suave((u - 0.35) / 0.65); if (e.onde === "esquerda") return px * suave((0.65 - u) / 0.65); return px * suave(1 - Math.abs(u - 0.5) / 0.5); }
    fundo(x, "patio", 0.1); var f = fotos.solo; x.drawImage(f, 0, 0, f.width, f.height * 0.36, 0, 402, LA, 140);
    // o solo mole
    if (e.onde !== "igual") { var cx = { esquerda: CX + 30, meio: CX + CW / 2, direita: CX + CW - 30 }[e.onde], G = x.createRadialGradient(cx, 0, 0, cx, 0, 150); G.addColorStop(0, "rgba(38,30,26,0.78)"); G.addColorStop(1, "rgba(38,30,26,0)"); x.save(); x.beginPath(); x.rect(0, 424, LA, 130); x.clip(); x.translate(0, 500); x.scale(1, 0.55); x.fillStyle = G; x.fillRect(cx - 150, -150, 300, 300); x.restore(); }
    for (i = CX - 42; i < CX + CW + 42; i += 3) x.drawImage(S, i, 120, 3.4, 332, i, 120 + desce(i), 3.4, 332);
    x.setLineDash([9, 7]); x.strokeStyle = "rgba(253,243,216,0.95)"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(CX - 90, CB + 30); x.lineTo(CX + CW + 90, CB + 30); x.stroke(); x.setLineDash([]);
    if (e.mm) { var xs = { esquerda: CX - 58, meio: CX + CW / 2 + 74, direita: CX + CW + 58, igual: CX + CW + 58 }[e.onde]; seta(x, [xs, CB - 26], [xs, CB + 30 + px], "#ffd873", 7); placa(x, "desceu " + e.mm + " mm", xs, CB + 46 + px, 21); }
    placa(x, "descida desenhada 9 vezes maior", 16, 14, 17, "left"); return c;
  }

  // ---------- P.5 A ferrugem ----------
  function pintarFerrugem(x, e) {
    var c = CONTA.ferrugem(e.anos, e.cob, e.mar), E = 5.2, base = 440, X0 = 110, X1 = 850, by = base - (e.cob + 6) * E, R = 6.25 * E, bx = [200, 387, 573, 760], i;
    fundo(x, e.mar ? "mar" : "patio", 0.7); bloco(x, 0, 0, LA, AL, e.mar ? "rgba(20,40,60,0.12)" : "rgba(30,24,10,0.12)");
    function contorno(n) { x.beginPath(); x.moveTo(X0, base); for (var k = 0; k <= 30; k++) x.lineTo(X0 + (sorte(k) - 0.5) * 16, base - k * 15); for (k = 0; k <= 30; k++) x.lineTo(X1 + (sorte(k + 40) - 0.5) * 16, base - 450 + k * 15); x.closePath(); }
    var g = lim((c.idade - 12) / 6, 0, 1), alto = Math.min(by + 2, base - 6);
    x.save(); contorno();
    if (c.cai) { // os pedaços que faltam embaixo
      x.save(); x.beginPath(); x.rect(0, 0, LA, AL); buraco(x); x.clip("evenodd"); contorno(); }
    x.fillStyle = textura(x, "concreto", 1.1); x.fill(); x.save(); x.clip(); for (i = 0; i < 150; i++) { x.fillStyle = "rgba(" + (sorte(i) > 0.5 ? "96,88,78" : "190,180,164") + ",0.34)"; x.beginPath(); x.ellipse(X0 + sorte(i * 3) * (X1 - X0), sorte(i * 5 + 1) * 440, 5 + sorte(i * 7) * 13, 4 + sorte(i * 11) * 9, sorte(i) * 3, 0, 7); x.fill(); }
    // a frente que avança de baixo para cima
    if (e.anos > 0) { var fy = base - c.x * E, G = x.createLinearGradient(0, fy - 12, 0, base); G.addColorStop(0, e.mar ? "rgba(36,120,150,0)" : "rgba(176,96,30,0)"); G.addColorStop(0.12, e.mar ? "rgba(36,120,150,0.42)" : "rgba(176,96,30,0.4)"); G.addColorStop(1, e.mar ? "rgba(20,92,124,0.62)" : "rgba(160,80,20,0.55)"); x.fillStyle = G; x.beginPath(); x.moveTo(X0 - 10, base); for (i = 0; i <= 40; i++) x.lineTo(X0 - 10 + i * 19, fy + (sorte(i * 2.1) - 0.5) * 11); x.lineTo(X1 + 20, base); x.closePath(); x.fill(); }
    x.restore();
    if (c.cai) x.restore();
    function buraco(k) { k.moveTo(X0 + 150, base + 2); k.lineTo(X0 + 60 + 40 * (1 - g), alto); k.lineTo(X1 - 90 - 220 * (1 - g), alto); k.lineTo(X1 - 160 - 200 * (1 - g), base + 2); k.closePath(); }
    if (c.oxida) { var o = lim(c.idade / 12, 0.12, 1); bx.forEach(function (b) { var H = x.createRadialGradient(b, by, R * 0.8, b, by, R * (1.15 + 0.9 * o)); H.addColorStop(0, "rgba(140,58,16,0.85)"); H.addColorStop(1, "rgba(140,58,16,0)"); x.fillStyle = H; x.beginPath(); x.arc(b, by, R * (1.15 + 0.9 * o), 0, 7); x.fill(); }); }
    if (c.fissura) { var q = lim((c.idade - 5) / 6, 0.3, 1); for (i = 0; i < 3; i++) if (!c.cai) { fenda(x, [[bx[i] + R, by], [(bx[i] + bx[i + 1]) / 2, by + 5], [bx[i + 1] - R, by]], 2 + 3.5 * q, q, 20 + i, 4, true); } bx.forEach(function (b, k) { if (!c.cai || k === 3) fenda(x, [[b, by + R], [b + 4, base]], 2 + 4 * q, 1, 30 + k, 3, true); }); }
    bx.forEach(function (b) { // as barras, vistas de ponta
      var r = R * (1 - 0.10 * lim(c.idade / 20, 0, 1)), H = x.createRadialGradient(b - r * 0.35, by - r * 0.4, r * 0.1, b, by, r); if (c.oxida) { H.addColorStop(0, "#c4713a"); H.addColorStop(1, "#5a2410"); } else { H.addColorStop(0, "#e6edf0"); H.addColorStop(0.6, "#8896a0"); H.addColorStop(1, "#49545c"); }
      x.fillStyle = H; x.beginPath(); x.arc(b, by, r, 0, 7); x.fill(); x.strokeStyle = "rgba(20,12,6,0.6)"; x.lineWidth = 2; x.stroke(); });
    if (c.cai) { x.fillStyle = textura(x, "concreto", 1.1); [[300, 478, 60, 26, 0.2], [430, 492, 86, 30, -0.1], [560, 484, 48, 24, 0.5], [365, 510, 34, 18, 1]].forEach(function (p) { x.save(); x.translate(p[0], p[1]); x.rotate(p[4]); x.fillRect(-p[2] / 2, -p[3] / 2, p[2], p[3]); volume(x, -p[2] / 2, -p[3] / 2, p[2], p[3]); x.restore(); }); }
    // a cota do cobrimento
    x.strokeStyle = "#ffd873"; x.lineWidth = 3; x.beginPath(); x.moveTo(884, base); x.lineTo(884, by + R); x.moveTo(872, base); x.lineTo(896, base); x.moveTo(872, by + R); x.lineTo(896, by + R); x.stroke(); placa(x, e.cob + " mm", 940, (base + by + R) / 2 - 18, 21, "right");
    placa(x, e.mar ? "sal da maresia" : "gás carbônico do ar", 480, 490, 19); return c;
  }

  // ---------- P.6 A água ----------
  function pintarAgua(x, e) {
    var h = CONTA.agua(e.anos, e.barreira, e.fechada), P = 408, M = 212, X0 = 60, X1 = 900, y = P - h * M, i, f = fotos.solo;
    x.fillStyle = "#0000"; bloco(x, 0, 0, LA, P, textura(x, "reboco", 1.4)); volume(x, 0, -200, LA, P + 330);
    // o canto sem reboco mostra o tijolo
    x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(232, 0); for (i = 0; i <= 14; i++) x.lineTo(218 + sorte(i + 3) * 44 - i * 2, i * P / 14); x.lineTo(0, P); x.closePath(); x.save(); x.shadowColor = "rgba(0,0,0,0.6)"; x.shadowBlur = 9; x.fillStyle = textura(x, "tijolo", 0.62); x.fill(); x.restore(); x.restore();
    if (h > 0.03) { // a mancha
      x.save(); x.beginPath(); x.moveTo(0, P); for (i = 0; i <= 48; i++) x.lineTo(i * 20, y + (sorte(i * 1.7) - 0.5) * 17 + 7 * Math.sin(i * 0.8)); x.lineTo(LA, P); x.closePath(); x.save(); x.clip(); var g = x.createLinearGradient(0, y - 10, 0, P); g.addColorStop(0, "rgba(86,66,38,0.34)"); g.addColorStop(1, "rgba(52,44,30,0.66)"); x.fillStyle = g; x.fillRect(0, 0, LA, P); x.restore(); x.strokeStyle = "rgba(110,80,40,0.4)"; x.lineWidth = 3; x.stroke(); x.restore();
      var v = lim(e.anos / 6, 0, 1); for (i = 0; i < 620 * v; i++) { x.fillStyle = "rgba(255,255,250," + (0.35 + sorte(i * 2) * 0.55) + ")"; x.beginPath(); x.arc(sorte(i * 3.3) * LA, y + 4 + Math.pow(sorte(i * 5.1), 1.7) * 62, 0.7 + Math.pow(sorte(i * 7), 2) * 2.4, 0, 7); x.fill(); }
      if (e.fechada) for (i = 0; i < 13; i++) { // bolhas que estufam e placas que caem
        var bx = 290 + (i * 0.618 % 1) * 610, bY = y + 24 + sorte(i * 4 + 2) * Math.max(24, P - y - 78), r = (13 + sorte(i * 6) * 25) * lim(v * 1.6 - i * 0.05, 0, 1), k, cai = i % 2 === 0 && v > 0.5; if (r < 3) continue;
        var forma = function (dx, dy, f) { x.beginPath(); for (k = 0; k < 14; k++) { var an = k / 14 * Math.PI * 2, rr = r * f * (0.72 + 0.5 * sorte(i * 17 + k * 3)); x[k ? "lineTo" : "moveTo"](bx + dx + Math.cos(an) * rr * 1.25, bY + dy + Math.sin(an) * rr * 0.85); } x.closePath(); };
        if (cai) { forma(2, 3, 1.1); x.fillStyle = "rgba(24,14,6,0.5)"; x.fill(); forma(-1, -1, 1.1); x.fillStyle = "#cdbd97"; x.fill(); forma(1.5, 1.5, 1); x.fillStyle = "#84694a"; x.fill(); x.save(); x.clip(); x.globalAlpha = 0.5; x.fillStyle = textura(x, "reboco", 0.8); x.fillRect(bx - 90, bY - 70, 180, 140); x.globalAlpha = 1; for (k = 0; k < 16; k++) bloco(x, bx + (sorte(i + k * 2.3) - 0.5) * r * 2.4, bY + (sorte(i * 3 + k) - 0.5) * r * 1.6, 2, 2, "rgba(255,255,250,0.7)"); x.restore(); }
        else { var b = x.createRadialGradient(bx - r * 0.4, bY - r * 0.45, 1, bx, bY, r * 1.3); b.addColorStop(0, "rgba(226,208,166,0.85)"); b.addColorStop(0.55, "rgba(150,126,88,0.45)"); b.addColorStop(1, "rgba(48,32,14,0.5)"); forma(0, 0, 1); x.fillStyle = b; x.fill(); }
      }
      else for (i = 0; i < 8; i++) { x.globalAlpha = 0.5 * v; x.strokeStyle = "#ffffff"; x.lineWidth = 2.6; var ax = 300 + i * 82, k = ((e.t || 0) * 0.5 + sorte(i)) % 1; x.beginPath(); for (var q = 0; q < 12; q++) x[q ? "lineTo" : "moveTo"](ax + Math.sin(q * 0.8 + k * 6) * 5, y + 30 - q * 4 - k * 26); x.stroke(); x.globalAlpha = 1; }
    }
    // do piso para baixo: baldrame e solo
    x.drawImage(f, 0, f.height * 0.16, f.width, f.height * 0.3, 0, P + 8, LA, AL - P - 8); bloco(x, 0, P - 3, LA, 15, textura(x, "viga", 0.5)); volume(x, 0, P - 3, LA, 15);
    bloco(x, 120, P + 12, LA - 240, 58, textura(x, "concreto", 0.9)); volume(x, 120, P + 12, LA - 240, 58);
    if (e.barreira) { bloco(x, 112, P + 9, LA - 224, 9, "#14110f"); bloco(x, 112, P + 9, LA - 224, 2, "rgba(255,255,255,0.28)"); }
    for (i = 0; i < 6; i++) { var ux = 110 + i * 100, t = ((e.t || 0) * 0.6 + i * 0.17) % 1, topo = e.barreira ? P + 26 : P - 24; seta(x, [ux, AL - 6 - t * 8], [ux, Math.max(topo, AL - 60 - t * 30)], "rgba(96,190,232,0.95)", 5); }
    if (h > 0.03) { x.strokeStyle = "#ffd873"; x.lineWidth = 3; x.beginPath(); x.moveTo(926, P); x.lineTo(926, y); x.moveTo(914, y); x.lineTo(938, y); x.stroke(); placa(x, n0(h * 100) + " cm", 950, y - 44, 22, "right"); }
    placa(x, e.barreira ? "baldrame protegido" : "baldrame sem proteção", 945, P + 26, 19, "right"); return h;
  }

  // ---------- P.7 A flambagem ----------
  function pintarPilar(x, e) {
    var Pc = CONTA.pilar(e.L, e.trava), passou = e.P > Pc, q = e.q == null ? 1 : e.q, base = 474, h = e.L * 74, cx = 480, topo = base - h, i;
    var am = passou ? h * 0.17 * q : 1.5 + 5 * Math.min(1, e.P / Pc), enc = passou ? h * 0.09 * q : 0; topo += enc; var H = base - topo;
    fundo(x, "oficina", 1, 0.2); sombra(x, cx, 496, 560, 0.55);
    [-1, 1].forEach(function (s) { bloco(x, cx + s * 176 - 15, 30, 30, 460, textura(x, "aco", 0.7)); volume(x, cx + s * 176 - 15, 30, 30, 460, true); });
    bloco(x, cx - 214, 474, 428, 28, textura(x, "aco", 0.7)); volume(x, cx - 214, 474, 428, 28); bloco(x, cx - 200, 16, 400, 34, "#7c2320"); volume(x, cx - 200, 16, 400, 34);
    if (topo - 24 > 50) { bloco(x, cx - 17, 50, 34, topo - 72, textura(x, "aco", 0.6)); volume(x, cx - 17, 50, 34, topo - 72, true); } bloco(x, cx - 150, topo - 24, 300, 24, textura(x, "aco", 0.7)); volume(x, cx - 150, topo - 24, 300, 24);
    // a forma: meia onda, ou uma onda inteira quando o meio está preso
    function P(u) { return [cx + am * Math.sin(Math.PI * u * (e.trava ? 2 : 1)) * (e.trava ? 0.62 : 1), base - u * H]; }
    var A = [], B = []; for (i = 0; i <= 40; i++) { var p = P(i / 40), a = P(Math.max(0, i / 40 - 0.01)), b = P(Math.min(1, i / 40 + 0.01)), d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * 7.5, ny = (b[0] - a[0]) / d * 7.5; A.push([p[0] + nx, p[1] + ny, p[0], p[1]]); B.unshift([p[0] - nx, p[1] - ny]); }
    x.beginPath(); A.concat(B).forEach(function (p, k) { x[k ? "lineTo" : "moveTo"](p[0], p[1]); }); x.closePath(); x.fillStyle = passou ? "#9c4a36" : "#8f9ca6"; x.fill(); x.strokeStyle = "rgba(20,12,6,0.75)"; x.lineWidth = 1.6; x.stroke();
    x.strokeStyle = "rgba(255,255,255,0.65)"; x.lineWidth = 3; x.beginPath(); A.forEach(function (p, k) { x[k ? "lineTo" : "moveTo"](p[2] - 2.5, p[3]); }); x.stroke();
    if (e.trava) { var m = P(0.5); bloco(x, cx - 162, m[1] - 9, 324, 18, textura(x, "viga", 0.5)); volume(x, cx - 162, m[1] - 9, 324, 18); bloco(x, cx - 15, m[1] - 14, 30, 28, "#3a2a1c"); volume(x, cx - 15, m[1] - 14, 30, 28); }
    x.strokeStyle = "#fdf3d8"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx + 226, base); x.lineTo(cx + 226, base - h); for (i = 0; i <= e.L + 0.01; i++) { x.moveTo(cx + 216, base - i * 74); x.lineTo(cx + 236, base - i * 74); } x.stroke(); placa(x, n1(e.L) + " m", cx + 246, base - h / 2 - 16, 23, "left");
    if (e.P > 0) seta(x, [cx - 236, topo - 74], [cx - 236, topo - 6], passou ? "#ff8a70" : "#ffd873", 9); placa(x, n0(e.P) + " kN", cx - 236, topo + 6, 23); return { Pc: Pc, passou: passou };
  }

  // ---------- P.8 A fadiga ----------
  function pintarFadiga(x, e) {
    var N = CONTA.fadiga(e.ds, e.redondo), u = Math.min(1, e.n / N), q = e.n >= N && N < 1e7 ? (e.q == null ? 1 : e.q) : 0, Y = 150, H = 230, cx = 480, r = 46, vai = e.ligada ? Math.sin((e.t || 0) * 26) * 2.4 : 0, sep = q * 46;
    fundo(x, "bancada", 1, 0.12); sombra(x, cx, 432, 860, 0.5);
    function lado(s) {
      x.save(); if (q) { x.translate(s * sep, 0); x.rotate(s * q * 0.02); x.beginPath(); if (s < 0) x.rect(-50, 0, cx + 50, AL); else x.rect(cx, 0, LA, AL); x.clip(); } else x.translate(vai, 0);
      x.beginPath(); x.rect(cx - 330, Y, 660, H); if (e.redondo) { x.moveTo(cx + r, Y + H / 2); x.arc(cx, Y + H / 2, r, 0, Math.PI * 2, true); x.closePath(); } else { x.moveTo(cx - r, Y + H / 2 - r); x.lineTo(cx - r, Y + H / 2 + r); x.lineTo(cx + r, Y + H / 2 + r); x.lineTo(cx + r, Y + H / 2 - r); x.closePath(); }
      x.shadowColor = "rgba(0,0,0,0.5)"; x.shadowBlur = 14; x.shadowOffsetY = 6; x.fillStyle = textura(x, "aco", 1); x.fill("evenodd"); x.shadowColor = "transparent"; x.save(); x.clip("evenodd"); volume(x, cx - 330, Y, 660, H); x.restore(); x.strokeStyle = "rgba(240,248,252,0.7)"; x.lineWidth = 2; x.stroke();
      (q ? [s] : [-1, 1]).forEach(function (g) { var gx = cx + g * 330 - (g < 0 ? 96 : 0); bloco(x, gx, Y - 22, 96, H + 44, "#7c2320"); volume(x, gx, Y - 22, 96, H + 44); for (var k = 0; k < 3; k++) { x.fillStyle = "#c9d2d8"; x.beginPath(); x.arc(cx + g * 378, Y + 30 + k * 85, 12, 0, 7); x.fill(); x.strokeStyle = "#39424a"; x.lineWidth = 2; x.stroke(); } });
      x.restore();
    }
    lado(-1); if (q) lado(1);
    // a trinca nasce na beira do furo e anda para fora, devagar e depois depressa
    if (!q && u > 0.02) { var an = Math.min(1, 0.08 + 0.26 * u + 0.6 * Math.pow(u, 5)) * (H / 2 - r), o = e.redondo ? 0 : r - 1; [[o, -1], [-o, 1]].forEach(function (l, k) { var y0 = Y + H / 2 + l[1] * (e.redondo ? r : r - 1); fenda(x, [[cx + l[0], y0], [cx + l[0] * 0.75 + 3, y0 + l[1] * an * 0.5], [cx + l[0] * 0.6, y0 + l[1] * an]], 3 + 5 * u + Math.max(0, vai), 1, 7 + k, 2); }); }
    seta(x, [cx - 330 - 70, 96], [cx - 330 - 130 + 2, 96], "#ffd873", 8); seta(x, [cx + 400, 96], [cx + 458, 96], "#ffd873", 8);
    placa(x, n0(e.n) + (e.n === 1 ? " vaivém" : " vaivéns"), cx, 84, 25, null, q ? "#8f2626" : null); return { N: N, rompeu: e.n >= N && N < 1e7, aguentou: e.n >= 1e7 };
  }

  // ---------- Os controles de cada capítulo ----------
  // campos: [chave, rótulo, mínimo, máximo, passo, como escrever] ou [chave, rótulo, [[valor, nome], ...]]
  var ENSAIOS = {
    "P.1": {
      titulo: "Aperte a viga até ela falar", alt: "Viga de concreto entre dois apoios, com um macaco empurrando para baixo", de: { F: 50, a: 2.5, estribos: false }, pintar: pintarViga,
      campos: [["F", "Força do macaco", 0, 160, 5, function (v) { return v + " kN"; }], ["a", "Onde ele empurra", 0.7, 4.3, 0.1, function (v) { return Math.abs(v - 2.5) < 0.05 ? "no meio do vão" : "a " + n1(Math.min(v, 5 - v)) + " m do apoio"; }], ["estribos", "Estribos", [[false, "Sem estribos"], [true, "Com estribos"]]]],
      missao: "Rompa a viga na diagonal. Depois repita a mesma carga com os estribos.",
      fala: function (e, c) {
        if (c.rompe) return "Rompeu na diagonal, de repente. O cortante de " + n0(c.V) + " kN passou do que o concreto segura sozinho, e não havia estribo para costurar a fenda.";
        if (c.escoa) return "O aço de baixo esticou de vez: a viga enverga muito e as fissuras verticais escancaram. Ela avisou antes de cair.";
        if (c.diagonal && e.estribos) return "As diagonais aparecem, mas ficam finas: os estribos costuram a fenda e a viga continua de pé.";
        if (c.diagonal) return "Apareceu uma diagonal perto do apoio, subindo em direção à carga. É o esforço cortante escrevendo.";
        if (c.flexao) return "Fissuras verticais embaixo, no trecho onde o momento é maior (" + n0(c.M) + " kN·m). São da flexão, e finas assim são normais.";
        return e.F ? "Ainda não rachou: a tração embaixo está abaixo do que o concreto aguenta." : "Sem carga, a viga não conta nada.";
      },
      cumpriu: function (e, c, m) { if (c.rompe) m.F = Math.max(m.F || 0, 1); return !!m.F && e.estribos && c.V > 95 && !c.escoa; }, anima: function (c) { return c.rompe || c.escoa; }
    },
    "P.3": {
      titulo: "Qual das três está viva?", alt: "Parede com três fissuras, cada uma com um selo de gesso e um cartão com as medições", pintar: pintarSelo,
      de: { semanas: 0 }, novo: function (e) { e.ordem = [["viva", "respira", "parada"], ["respira", "parada", "viva"], ["parada", "viva", "respira"], ["respira", "viva", "parada"]][Math.floor(Math.random() * 4)]; },
      campos: [["semanas", "Tempo de espera", 0, 26, 2, function (v) { return v ? v + " semanas" : "hoje"; }]], palpite: ["Fissura A", "Fissura B", "Fissura C"],
      missao: "Espere, compare as medições e aponte a fissura que continua abrindo.",
      fala: function (e) { return e.semanas === 0 ? "As três têm 0,40 mm. Com uma medição só, não dá para saber qual é a perigosa." : e.semanas < 12 ? "Dois selos já racharam. Mas uma fissura que só respira com o calor também racha o gesso: continue medindo." : "Agora há história para ler. Uma linha sobe sem parar, uma vai e volta com a temperatura e uma não sai do lugar."; },
      responder: function (e, i) {
        if (e.semanas < 12) return [false, "Ainda é cedo. Com menos de 12 semanas, a que respira e a que cresce se parecem."];
        var t = e.ordem[i]; return t === "viva" ? [true, "É essa. Abriu em toda medição, sem voltar: a causa continua agindo."] : t === "respira" ? [false, "Essa vai e volta. Ela acompanha o calor e o frio; veja se a linha desce depois de subir."] : [false, "Essa está parada: 0,40 mm em todas as medições. É cicatriz."];
      }
    },
    "P.4": {
      titulo: "Afunde a casa e veja onde ela racha", alt: "Casa de tijolo sobre o solo, que afunda onde você escolhe", de: { onde: "direita", mm: 0 }, pintar: pintarRecalque,
      campos: [["onde", "Quem afunda", [["esquerda", "Canto esquerdo"], ["meio", "Meio"], ["direita", "Canto direito"], ["igual", "Tudo igual"]]], ["mm", "Quanto desce", 0, 60, 5, function (v) { return v + " mm"; }]],
      missao: "Faça a casa descer 60 mm sem abrir nenhuma fissura.",
      fala: function (e, c) {
        if (!e.mm) return "Escolha quem afunda e desça o chão.";
        if (e.onde === "igual") return "A casa inteira desceu " + e.mm + " mm e nenhum tijolo foi torcido. Sem diferença, não há fissura.";
        var um = " A diferença é de 1 para " + n0(c.um) + "."; if (!c.racha) return "Ainda não rachou." + um + " Em parede de tijolo, as fissuras costumam começar perto de 1 para 300.";
        return (e.onde === "meio" ? "As fissuras sobem dos dois lados em direção ao meio, que afundou." : "A fissura sobe em escada para a " + e.onde + ", apontando o canto que afundou.") + um + (c.forte ? " Passou de 1 para 150: já é dano sério." : "");
      },
      cumpriu: function (e) { return e.onde === "igual" && e.mm >= 60; }
    },
    "P.5": {
      titulo: "Quanto tempo o aço fica limpo?", alt: "Concreto cortado, com quatro barras de aço perto da face de baixo", de: { anos: 0, cob: 15, mar: true }, pintar: pintarFerrugem,
      campos: [["anos", "Idade da obra", 0, 80, 1, function (v) { return v + (v === 1 ? " ano" : " anos"); }], ["cob", "Cobrimento", 10, 50, 5, function (v) { return v + " mm"; }], ["mar", "Lugar", [[false, "Campo"], [true, "Beira-mar"]]]],
      missao: "Na beira-mar, chegue aos 50 anos com o aço ainda limpo.",
      fala: function (e, c) {
        if (c.cai) return "O concreto caiu e o aço ficou à mostra, " + n0(c.idade) + " anos depois de começar a enferrujar.";
        if (c.fissura) return "A ferrugem ocupa mais espaço que o aço e empurra. A fissura corre de barra em barra e desce até a face.";
        if (c.oxida) return "O ataque chegou às barras com " + n0(c.t0) + " anos. Por fora ainda não se vê nada.";
        return "O aço está protegido. " + (e.mar ? "O sal" : "O gás carbônico") + " entrou " + n0(c.x) + " mm e, neste modelo, chega às barras com " + n0(c.t0) + " anos.";
      },
      cumpriu: function (e, c) { return e.mar && e.anos >= 50 && !c.oxida; }
    },
    "P.6": {
      titulo: "Até onde a água sobe?", alt: "Parede rebocada sobre o baldrame e o solo úmido, com a mancha de umidade", de: { anos: 0, barreira: false, fechada: false }, pintar: pintarAgua, vivo: true,
      campos: [["anos", "Tempo", 0, 10, 0.5, function (v) { return v === 0 ? "obra nova" : String(v).replace(".", ",") + (v <= 1 ? " ano" : " anos"); }], ["fechada", "Tinta", [[false, "Deixa respirar"], [true, "Não deixa"]]], ["barreira", "Baldrame", [[false, "Sem proteção"], [true, "Impermeabilizado"]]]],
      missao: "Chegue aos 10 anos com a parede seca.",
      fala: function (e, h) {
        if (e.barreira) return "A camada preta corta os canais finos: a água do chão para no baldrame. Por isso ela é feita antes de a parede subir.";
        if (h < 0.03) return "Parede nova, seca. O solo está úmido e o baldrame não tem proteção.";
        if (e.fechada) return "A tinta não deixa a água sair, então ela sobe mais, até " + n0(h * 100) + " cm, e os sais estufam a pintura por trás.";
        return "A mancha está com " + n0(h * 100) + " cm. Ela para de subir quando a parede seca pela frente na mesma velocidade em que a água chega. O pó branco são os sais que ficaram.";
      },
      cumpriu: function (e) { return e.barreira && e.anos >= 10; }
    },
    "P.7": {
      titulo: "Aperte a barra até ela fugir de lado", alt: "Barra fina de aço em pé numa prensa", de: { L: 3, P: 10, trava: false }, pintar: pintarPilar,
      campos: [["L", "Altura da barra", 1, 5, 0.5, function (v) { return n1(v) + " m"; }], ["P", "Força da prensa", 0, 120, 5, function (v) { return v + " kN"; }], ["trava", "Meio da barra", [[false, "Solto"], [true, "Travado"]]]],
      missao: "Com 3 m ou mais de altura, segure 60 kN sem a barra entortar.",
      fala: function (e, c) {
        if (c.passou) return "Entortou de lado. Com " + n1(e.L) + " m" + (e.trava ? " e o meio travado" : "") + ", esta barra só aguenta " + n0(c.Pc) + " kN antes de flambar. Para esmagar o aço seriam precisos uns 314 kN.";
        return "Continua reta. Limite com " + n1(e.L) + " m" + (e.trava ? " e o meio travado" : "") + ": " + n0(c.Pc) + " kN." + (e.trava ? " O travamento corta o comprimento ao meio e a força fica 4 vezes maior." : e.L >= 2 ? " Com a metade da altura seriam " + n0(c.Pc * 4) + " kN." : "");
      },
      cumpriu: function (e, c) { return e.L >= 3 && e.P >= 60 && !c.passou; }, anima: function (c) { return c.passou; }
    },
    "P.8": {
      titulo: "Puxe e solte até cansar o aço", alt: "Chapa de aço com um furo no meio, presa numa máquina que puxa e solta", de: { ds: 120, redondo: false, n: 0, ligada: false }, pintar: pintarFadiga, vivo: true, maquina: true,
      campos: [["ds", "Força de cada puxão", 40, 200, 10, function (v) { return v + " MPa"; }], ["redondo", "Forma do furo", [[false, "Canto vivo"], [true, "Redondo"]]]],
      missao: "Com puxões de 80 MPa ou mais, passe de 5 milhões de vaivéns.",
      fala: function (e, c) {
        if (c.rompeu) return "Rompeu com " + n0(c.N) + " vaivéns. Parada, esta chapa aguentaria bem mais que " + e.ds + " MPa; foi a repetição que cansou o aço" + (e.redondo ? "." : ", a partir do canto vivo.");
        if (c.aguentou) return "Dez milhões de vaivéns e nenhuma ruptura. Com puxões fracos, a vida fica muito longa.";
        if (e.ligada) return "A trinca começa quase invisível e, no fim, anda depressa.";
        return "Ligue a máquina. Se o puxão dobra, a vida cai para um oitavo, mais ou menos.";
      },
      cumpriu: function (e) { return e.ds >= 80 && e.n > 5e6; }
    }
  };

  // P.2: uma cena sorteada e a pergunta "que causa escreveu isto?"
  var LEITURAS = [
    { p: "P.1", e: { F: 110, a: 2.5, estribos: true }, r: "O momento fletor, no meio do vão", q: "Fissuras verticais, embaixo, no meio do vão: é a flexão esticando a parte de baixo." },
    { p: "P.1", e: { F: 105, a: 0.9, estribos: false, q: 0 }, r: "O esforço cortante, perto do apoio", q: "Diagonal perto do apoio, subindo para a carga: é o cortante." },
    { p: "P.4", e: { onde: "direita", mm: 45 }, r: "O canto direito que afundou", q: "A escada sobe para a direita: ela aponta o canto que desceu mais." },
    { p: "P.4", e: { onde: "esquerda", mm: 45 }, r: "O canto esquerdo que afundou", q: "A escada sobe para a esquerda: ela aponta o canto que desceu mais." },
    { p: "P.4", e: { onde: "meio", mm: 50 }, r: "O meio da casa que afundou", q: "Uma fissura de cada lado, as duas subindo para o meio: foi ele que desceu." },
    { p: "P.5", e: { anos: 41, cob: 30, mar: true }, r: "A ferrugem das barras", q: "Fissura que corre de barra em barra, com mancha marrom: é a ferrugem empurrando o concreto." },
    { p: "P.6", e: { anos: 6, barreira: false, fechada: false }, r: "A água que sobe do chão", q: "Faixa úmida que nasce no piso, com altura parecida na parede toda e pó branco: é umidade ascendente." }
  ];

  // ---------- Montagem ----------
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function feito(cap) { var g = EXP.lerEstado(CHAVE); return !!(g.ensaios && g.ensaios[cap]); }
  function guardar(cap) {
    var g = guildaPeritos.estado(); if (g.ensaios && g.ensaios[cap]) return false; g.ensaios = g.ensaios || {}; g.ensaios[cap] = true; EXP.gravarEstado(CHAVE, g);
    EXP.darXP(5, "Experimento do Manual do Perito", "🔍"); return true;
  }
  var atual = null;
  function montar(janela, cap) {
    var artigo = janela.conteudo.querySelector(".expansao-card"), leitura = cap === "P.2", d = ENSAIOS[cap]; if (!artigo || !(d || leitura)) return;
    var caixa = el("section", "mv"); caixa.setAttribute("aria-label", "Experimento"); artigo.insertBefore(caixa, artigo.firstChild); artigo.classList.add("mv-artigo");
    // o texto vai para uma coluna própria
    var texto = el("div", "mv-texto"); while (caixa.nextSibling) texto.appendChild(caixa.nextSibling); artigo.appendChild(texto);
    var cena = el("div", "mv-cena"), cv = el("canvas"); cv.width = LA; cv.height = AL; cv.setAttribute("role", "img"); cena.appendChild(cv);
    var titulo = el("h4", "mv-titulo font-display", leitura ? "Leia a fissura" : d.titulo), fala = el("p", "mv-fala"), missao = el("p", "mv-missao"), painel = el("div", "mv-painel"); fala.setAttribute("aria-live", "polite");
    [cena, titulo, painel, fala, missao].forEach(function (e) { caixa.appendChild(e); });
    var ctx = cv.getContext("2d"), E, memo = {}, ultimo = null, antes = 0, sujo = true, s = atual = { cap: cap, cv: cv };
    function pintar() {
      var w = cv.clientWidth || LA, dp = Math.min(window.devicePixelRatio || 1, 2), k = Math.min(1.7, Math.max(0.6, w * dp / LA)); if (cv.width !== Math.round(LA * k)) { cv.width = Math.round(LA * k); cv.height = Math.round(AL * k); }
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.escala = w / LA; ctx.letra = getComputedStyle(cv).fontFamily; ctx.globalAlpha = 1; ctx.mudo = leitura; s.conta = d.pintar(ctx, E); return s.conta;
    }
    function missaoTexto(novo) { var ok = feito(cap); missao.innerHTML = "<strong>" + (ok ? "Missão cumprida" : "Missão") + ":</strong> " + (leitura ? "acerte quatro leituras seguidas." : d.missao) + (novo ? " +5 de Poder Rúnico." : ""); missao.classList.toggle("mv-ok", ok); }
    function cumprir() { var n = guardar(cap); missaoTexto(n); }
    function quadro(t) {
      if (!cv.isConnected) return; var dt = antes ? Math.min((t - antes) / 1000, 0.05) : 0.016; antes = t;
      if (d && d.vivo && !parado()) { E.t = (E.t || 0) + dt; sujo = true; }
      if (E && E.q != null && E.q < 1 && !leitura) { E.q = parado() ? 1 : Math.min(1, E.q + dt * 2.6); sujo = true; }
      if (E && E.ligada) { rodar(dt); sujo = true; }
      if (sujo && d && cv.clientWidth) { sujo = false; pintar(); }
      requestAnimationFrame(quadro);
    }
    function mudou() {
      if (E.q != null) E.q = 1; var c = d.pintar === pintarFadiga ? null : pintar(), quebra = !!(c && d.anima && d.anima(c)); if (quebra && !ultimo) { E.q = 0; if (typeof somTocar === "function") somTocar("estalo"); } ultimo = quebra; if (!c) c = pintar();
      fala.textContent = d.fala(E, c); fala.classList.toggle("mv-ruim", !!(c && (c.rompe || c.escoa || c.passou || c.cai || c.forte || c.rompeu))); if (d.cumpriu && d.cumpriu(E, c, memo)) cumprir(); sujo = true;
    }
    s.por = function (v) { for (var k in v) E[k] = v[k]; if (s.acertar) s.acertar(); mudou(); }; s.valores = function () { return E; }; s.pintar = pintar;

    // a máquina da fadiga: leva uns 4 segundos até o fim da vida (ou até 10 milhões)
    function rodar(dt) {
      var N = Math.min(1e7, CONTA.fadiga(E.ds, E.redondo)); E.n = parado() ? N : Math.min(N, E.n + N * dt / 4);
      if (E.n >= N - 1e-6) { E.n = N; E.ligada = false; if (CONTA.fadiga(E.ds, E.redondo) < 1e7) { E.q = 0; if (typeof somTocar === "function") somTocar("estalo"); } s.botao.textContent = "Pôr uma chapa nova"; var c = pintar(); fala.textContent = d.fala(E, c); fala.classList.toggle("mv-ruim", c.rompeu); if (d.cumpriu(E)) cumprir(); }
    }
    if (leitura) { lerFissuras(); return; }

    E = JSON.parse(JSON.stringify(d.de)); if (d.novo) d.novo(E); if (d.anima || d.maquina) E.q = 1;
    var acertos = [];
    d.campos.forEach(function (c) {
      if (Array.isArray(c[2])) {
        var g = el("div", "mv-escolha"); g.setAttribute("role", "group"); g.setAttribute("aria-label", c[1]); g.appendChild(el("span", "mv-rotulo", c[1])); var linha = el("div", "mv-opcoes"); g.appendChild(linha);
        c[2].forEach(function (o) { var b = el("button", "mv-opcao", o[1]); b.type = "button"; b.dataset.campo = c[0]; b.dataset.valor = o[0]; b.addEventListener("click", function () { E[c[0]] = o[0]; zerar(); certo(); mudou(); }); linha.appendChild(b); acertos.push(function () { b.setAttribute("aria-pressed", E[c[0]] === o[0] ? "true" : "false"); }); }); painel.appendChild(g);
      } else {
        var l = el("label", "mv-campo"), r = el("span", "mv-rotulo", c[1]), v = el("output", "mv-valor"), i = el("input"); i.type = "range"; i.min = c[2]; i.max = c[3]; i.step = c[4]; i.dataset.campo = c[0]; r.appendChild(v); l.appendChild(r); l.appendChild(i);
        i.addEventListener("input", function () { E[c[0]] = Number(i.value); zerar(); certo(); mudou(); }); painel.appendChild(l); acertos.push(function () { i.value = E[c[0]]; v.textContent = c[5](E[c[0]]); i.setAttribute("aria-valuetext", v.textContent); i.style.setProperty("--p", (100 * (E[c[0]] - c[2]) / (c[3] - c[2])) + "%"); });
      }
    });
    function certo() { acertos.forEach(function (f) { f(); }); } s.acertar = certo;
    function zerar() { if (d.maquina) { E.n = 0; E.ligada = false; E.q = 1; s.botao.textContent = "Ligar a máquina"; } }
    if (d.maquina) { var b = s.botao = el("button", "mv-botao", "Ligar a máquina"); b.type = "button"; b.addEventListener("click", function () { if (E.ligada) return; if (E.n > 0) { zerar(); mudou(); return; } E.ligada = true; b.textContent = "Puxando e soltando…"; fala.textContent = d.fala(E, {}); }); painel.appendChild(b); }
    if (d.palpite) { var p = el("div", "mv-opcoes mv-palpite"); d.palpite.forEach(function (n, i) { var b = el("button", "mv-opcao", n); b.type = "button"; b.addEventListener("click", function () { var r = d.responder(E, i); fala.textContent = r[1]; fala.classList.toggle("mv-ruim", !r[0]); if (r[0]) cumprir(); }); p.appendChild(b); }); painel.appendChild(p); }
    certo(); missaoTexto(); cv.setAttribute("aria-label", d.alt);
    carregar(cap).then(function () { if (!cv.isConnected) return; mudou(); caixa.classList.add("mv-pronto"); requestAnimationFrame(quadro); }, falhou);
    // sem as fotos, sobra o capítulo de sempre
    function falhou() { if (!cv.isConnected) return; while (texto.firstChild) artigo.appendChild(texto.firstChild); texto.remove(); caixa.remove(); artigo.classList.remove("mv-artigo"); }

    function lerFissuras() {
      var saco = [], seguidas = 0, vez = null; missaoTexto(); cv.setAttribute("aria-label", "Uma obra com um sinal para você ler"); s.jogo = function () { return { vez: vez, seguidas: seguidas }; };
      function proxima() {
        if (!saco.length) saco = LEITURAS.slice().sort(function () { return Math.random() - 0.5; }); if (saco[0] === vez) saco.push(saco.shift()); vez = saco.shift(); d = { pintar: ENSAIOS[vez.p].pintar }; E = Object.assign({}, vez.e); pintar();
        fala.textContent = "Olhe onde o sinal está e para onde ele aponta."; fala.classList.remove("mv-ruim"); painel.innerHTML = ""; painel.appendChild(el("p", "mv-pergunta", "O que escreveu este sinal?")); var ops = el("div", "mv-opcoes mv-respostas");
        [vez].concat(LEITURAS.filter(function (l) { return l !== vez; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3)).sort(function () { return Math.random() - 0.5; }).forEach(function (l) {
          var b = el("button", "mv-opcao", l.r); b.type = "button"; b.dataset.certa = l === vez ? "sim" : "nao"; b.addEventListener("click", function () {
            var ok = l === vez; seguidas = ok ? seguidas + 1 : 0; ops.querySelectorAll("button").forEach(function (o) { o.disabled = true; if (o.dataset.certa === "sim") o.classList.add("mv-certa"); }); if (!ok) b.classList.add("mv-errada"); if (typeof somTocar === "function") somTocar(ok ? "acerto" : "erro");
            fala.textContent = (ok ? "Isso. " : "Não foi essa. ") + vez.q + (seguidas > 1 ? " " + seguidas + " seguidas." : ""); fala.classList.toggle("mv-ruim", !ok); if (seguidas >= 4) cumprir(); var n = el("button", "mv-botao", "Outra fissura"); n.type = "button"; n.addEventListener("click", proxima); painel.appendChild(n);
          }); ops.appendChild(b);
        }); painel.appendChild(ops);
      }
      carregar(cap).then(function () { if (!cv.isConnected) return; proxima(); caixa.classList.add("mv-pronto"); new ResizeObserver(function () { if (cv.isConnected && vez) pintar(); }).observe(cv); }, falhou);
    }
  }
  window.manualVivo = { montar: montar, feito: feito, CONTA: CONTA, ENSAIOS: ENSAIOS, LEITURAS: LEITURAS, atual: function () { return atual; } };
})();
