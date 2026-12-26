/**
 * oficina-desenho.js — O DESENHO DA OFICINA DAS PONTES (jornada de 26/12/2026, pacote J1)
 *
 * Põe em cima da foto do vale (imagens/oficina/n1.webp ... n12.webp, modelada
 * em 3D) a ponte que a pessoa montou: tábuas, barras, nós, carroça e cavalo.
 * As peças são recortes do mesmo 3D (imagens/oficina/pecas/).
 *
 * A câmera do 3D tem uma conta simples, repetida aqui para tudo encaixar:
 *   K  = quantos pixels da foto vale 1 metro no plano da treliça da frente
 *   D  = distância da câmera até esse plano; quem está d metros mais longe
 *        encolhe por D / (D + d)
 * A foto tem 1600 x 1360 e o piso da ponte fica na altura 720,8.
 *
 * Aqui não há regra de jogo nem conta de força: só pintura.
 * Carregar depois de oficina-conta.js e antes de oficina-pontes.js.
 */
(function () {
  "use strict";
  var FOTO = [1600, 1360], CHAO = 0.53 * 1360, FUNDO_TRELICA = 2.5;
  var PASTA = "imagens/oficina/";
  var AZUL = "40,138,255", VERMELHO = "232,48,34";
  var PECAS = ["cavalo", "feno", "pedra", "sino", "torre", "roda", "rodona", "tiras", "no", "ancora", "tabuas"];
  var fotos = {};
  if (typeof OFICINA_TORRES !== "undefined") PECAS = PECAS.concat(["mirante", "tanque", "sinao", "bloco", "sapata"]); // peças do capítulo 2 (oficina-torres.js)

  function carregar(aoFim) {
    var falta = 0;
    PECAS.forEach(function (n) {
      if (fotos[n]) return;
      falta++;
      var im = new Image();
      im.onload = function () { fotos[n] = im; if (!--falta) fim(); };
      im.onerror = function () { fotos[n] = reserva(n); if (!--falta) fim(); };
      im.src = PASTA + "pecas/" + n + ".webp";
    });
    function fim() { escurecer("tiras", 0.52); escurecer("roda", 0.45); escurecer("rodona", 0.45); escurecer("sapata", 0.45); aoFim(); }
    if (!falta) fim();
  }

  // Se uma imagem não chegar (internet ruim), entra um desenho simples no lugar e o jogo continua
  function lona(w, h) { var t = document.createElement("canvas"); t.width = w; t.height = h; return t; }
  function reserva(n) {
    var t = lona.apply(null, { cavalo: [2640, 270], tiras: [1000, 300], tabuas: [400, 500], torre: [800, 720], roda: [160, 160], rodona: [200, 200], no: [72, 72], ancora: [110, 110], mirante: [360, 360], tanque: [400, 420], sinao: [360, 360], bloco: [260, 260], sapata: [150, 90] }[n] || [740, 360]), x = t.getContext("2d"), w = t.width, h = t.height, i;
    function caixa(cor, a, b, c, d) { x.fillStyle = cor; x.fillRect(a, b, c, d); }
    if (n === "tiras") { caixa("#96602f", 0, 18, w, 40); caixa("#9fb2c4", 0, 88, w, 32); caixa("#cfd6dc", 0, 152, w, 16); caixa("#6f4524", 0, 196, w, 52); }
    else if (n === "tabuas") { caixa("#8d5c30", 0, 0, w, h); for (i = 0; i < 8; i++) caixa("#5c3a1c", i * 50, 0, 4, h); }
    else if (n === "no" || n === "ancora") { x.fillStyle = n === "no" ? "#7f9bb0" : "#b59a4e"; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 2, 0, 7); x.fill(); }
    else if (n === "roda" || n === "rodona") {
      x.strokeStyle = "#5c3a1c"; x.lineWidth = w * 0.09; x.beginPath(); x.arc(w / 2, h / 2, w * 0.44, 0, 7); x.stroke(); x.lineWidth = w * 0.05;
      for (i = 0; i < 4; i++) { x.beginPath(); x.moveTo(w / 2 + w * 0.42 * Math.cos(i * 0.785), h / 2 + w * 0.42 * Math.sin(i * 0.785)); x.lineTo(w / 2 - w * 0.42 * Math.cos(i * 0.785), h / 2 - w * 0.42 * Math.sin(i * 0.785)); x.stroke(); }
    } else if (n === "mirante" || n === "sinao") { caixa("#6f4524", 50, h - 24, w - 100, 18); caixa("#7d5230", 65, 100, 16, h - 124); caixa("#7d5230", w - 81, 100, 16, h - 124); caixa(n === "sinao" ? "#c79a3a" : "#7d5230", w / 2 - 60, 150, 120, n === "sinao" ? 130 : 16); x.fillStyle = "#a5482c"; x.beginPath(); x.moveTo(20, 110); x.lineTo(w / 2, 14); x.lineTo(w - 20, 110); x.fill(); }
    else if (n === "tanque") { caixa("#8a5d35", 50, 160, 300, 236); caixa("#4c5660", 48, 190, 304, 9); caixa("#4c5660", 48, 290, 304, 9); x.fillStyle = "#7c6650"; x.beginPath(); x.moveTo(24, 162); x.lineTo(200, 60); x.lineTo(376, 162); x.fill(); }
    else if (n === "bloco") { caixa("#b9b1a0", 42, h - 121, 176, 115); x.strokeStyle = "#8d6d38"; x.lineWidth = 6; x.beginPath(); x.moveTo(80, h - 121); x.lineTo(130, 40); x.lineTo(180, h - 121); x.stroke(); }
    else if (n === "sapata") { caixa("#9a9384", 12, 50, 126, 34); caixa("#aba392", 32, 24, 86, 26); }
    else if (n === "cavalo") for (i = 0; i < 8; i++) {
      var o = i * 330, z = Math.sin(i * 0.785) * 16;
      caixa("#7a4526", o + 70, 105, 170, 62); caixa("#7a4526", o + 222, 50, 34, 90); caixa("#7a4526", o + 236, 46, 72, 32);
      caixa("#5f341b", o + 82 + z, 160, 20, 100); caixa("#5f341b", o + 112 - z, 160, 20, 100); caixa("#5f341b", o + 188 + z, 160, 20, 100); caixa("#5f341b", o + 216 - z, 160, 20, 100);
    } else { caixa("#7b4f28", 20, h - 125, n === "torre" ? 490 : 440, 40); caixa({ feno: "#d9b24a", pedra: "#a7aaae", sino: "#c79a3a", torre: "#8a5a2e" }[n], 60, n === "torre" ? 40 : 110, n === "torre" ? 400 : 340, h - (n === "torre" ? 165 : 235)); }
    return t;
  }
  function paisagem(nivel) {
    var t = lona(FOTO[0], FOTO[1]), x = t.getContext("2d"), c = lente(nivel), e = 800 - nivel.vao / 2 * c.K, d = 1600 - e, agua = CHAO + (nivel.fundo || 5) * c.K, g = x.createLinearGradient(0, 0, 0, c.hor);
    g.addColorStop(0, "#3f77a8"); g.addColorStop(1, "#dfe6da"); x.fillStyle = g; x.fillRect(0, 0, 1600, c.hor);
    x.fillStyle = "#54773a"; x.fillRect(0, c.hor, 1600, 1360); if (nivel.torre) return t.toDataURL("image/jpeg", 0.8); x.fillStyle = "#2d5a68"; x.fillRect(e, c.hor, d - e, 1360);
    x.fillStyle = "#6b5138"; x.fillRect(0, CHAO + 30, e, 1360); x.fillRect(d, CHAO + 30, 1600 - d, 1360); x.fillStyle = "#234953"; x.fillRect(e, agua, d - e, 1360);
    return t.toDataURL("image/jpeg", 0.8);
  }

  // versão na sombra de uma peça (treliça de trás e rodas do outro lado)
  function escurecer(nome, quanto) {
    var im = fotos[nome], t = document.createElement("canvas"), x;
    if (!im || fotos[nome + "~"]) return;
    t.width = im.width; t.height = im.height; x = t.getContext("2d");
    x.drawImage(im, 0, 0);
    x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(14,10,8," + quanto + ")"; x.fillRect(0, 0, t.width, t.height);
    fotos[nome + "~"] = t;
  }

  // ---------- Câmera ----------
  function lente(nivel) {
    var vao = nivel.vao, o = nivel.lente;
    if (o) return { K: o.K, D: o.D, hor: 1080 - o.olho * o.K, chao: 1080, vao: vao }; // torres: chão mais embaixo, câmera mais longe
    var K = 1600 / (1.9 * vao + 4);
    return { K: K, D: 7 + 3.325 * vao, hor: CHAO - (1.3 + 0.1 * vao) * K, chao: CHAO, vao: vao };
  }
  // Enquadra a ponte na área livre (sem painéis) e nunca deixa a foto faltar
  function enquadrar(nivel, largura, altura, livre) {
    var c = lente(nivel), w = livre.dir - livre.esq, h = livre.baixo - livre.cima;
    var cima = nivel.torre ? nivel.topo + 0.35 : Math.max(nivel.alto + 0.9, 3.4), baixo = Math.max(nivel.baixo, 0.8) + 0.9;
    // a foto cobre a tela até a mesa de ferramentas: no celular em pé sobra uma tira, que fica atrás da mesa
    var fim = livre.tudo ? altura : Math.min(altura, livre.baixo + 34), cobre = Math.max(largura / FOTO[0], fim / FOTO[1]);
    var cabe = Math.min(w / ((nivel.vao + 1.7) * c.K), h / ((cima + baixo) * c.K));
    var s = Math.max(cobre, Math.min(cabe, 1.45));
    var ox = (livre.esq + livre.dir) / 2 - s * 800;
    var oy = (livre.cima + livre.baixo) / 2 - s * (c.chao - (cima - baixo) / 2 * c.K);
    c.s = s;
    c.ox = Math.min(0, Math.max(largura - s * FOTO[0], ox));
    c.oy = Math.min(0, Math.max(fim - s * FOTO[1], oy));
    c.u = s * c.K; // pixels da tela por metro
    return c;
  }
  function ponto(c, x, y, d) {
    var k = c.D / (c.D + (d || 0));
    return [c.ox + c.s * (800 + (x - c.vao / 2) * c.K * k), c.oy + c.s * (c.hor + (c.chao - y * c.K - c.hor) * k), k];
  }
  function metros(c, px, py) { return [(((px - c.ox) / c.s) - 800) / c.K + c.vao / 2, (c.chao - (py - c.oy) / c.s) / c.K]; }

  // ---------- Barras ----------
  // onde está cada material na folha de tiras (200 px por metro) e a grossura na tela, em metros
  var TIRAS = { madeira: [38, 40, 0.2], aco: [104, 32, 0.16], cabo: [160, 16, 0.075], piso: [222, 52, 0.26], mastro: [222, 52, 0.3] };
  function tira(ctx, mat, x0, L, u, desvio, escura) {
    var t = TIRAS[mat], im = fotos[escura ? "tiras~" : "tiras"], g = Math.max(t[2] * u, mat === "cabo" ? 2.6 : 5.5), pos = 0, sx = desvio || 0;
    while (pos < L - 1e-6) {
      var pedaco = Math.min(L - pos, 5 - sx);
      ctx.drawImage(im, sx * 200, t[0] - t[1] / 2, pedaco * 200, t[1], x0 + pos * u, -g / 2, pedaco * u + 0.6, g);
      pos += pedaco; sx = 0;
    }
    return g;
  }
  // a, b = pontos na tela; op: { mat, cor (força: -1 a 1), curva, n, apagada, realce }
  function barra(ctx, a, b, L, op) {
    var dx = b[0] - a[0], dy = b[1] - a[1], comp = Math.hypot(dx, dy), u = comp / L, desvio = ((op.n || 0) * 1.37) % 3;
    if (comp < 0.5) return;
    ctx.save();
    ctx.translate(a[0], a[1]);
    ctx.rotate(Math.atan2(dy, dx));
    if (op.alfa != null) ctx.globalAlpha *= op.alfa;
    var g;
    if (op.realce) { ctx.save(); ctx.shadowColor = op.realce; ctx.shadowBlur = 14; ctx.strokeStyle = op.realce; ctx.lineWidth = Math.max(TIRAS[op.mat][2] * u, 6) + 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(comp, 0); ctx.stroke(); ctx.restore(); }
    if (op.curva) { // a barra que vai entortar: desenha em pedacinhos seguindo a onda
      var n = 14, flecha = op.curva * comp;
      for (var i = 0; i < n; i++) {
        var t0 = i / n, t1 = (i + 1) / n, y0 = flecha * Math.sin(Math.PI * t0), y1 = flecha * Math.sin(Math.PI * t1);
        ctx.save(); ctx.translate(t0 * comp, y0); ctx.rotate(Math.atan2(y1 - y0, comp / n));
        g = tira(ctx, op.mat, 0, L / n * 1.03, u, (desvio + t0 * L) % 4.4, op.escura); tinta(ctx, comp / n * 1.03, g, op.cor);
        ctx.restore();
      }
    } else { g = tira(ctx, op.mat, 0, L, u, desvio, op.escura); tinta(ctx, comp, g, op.cor); }
    if (op.cor && Math.abs(op.cor) > 0.06 && comp > 34 && !op.semSetas) setas(ctx, comp, g, op.cor);
    ctx.restore();
  }
  function tinta(ctx, comp, g, cor) {
    if (!cor) return;
    var f = Math.min(1, Math.abs(cor));
    ctx.fillStyle = "rgba(" + (cor > 0 ? VERMELHO : AZUL) + "," + ((cor > 0 ? 0.32 : 0.34) + 0.5 * f).toFixed(2) + ")";
    ctx.fillRect(0, -g / 2, comp, g);
  }
  // puxada: setas para fora (‹ ›); empurrada: setas para dentro (› ‹). Serve a quem não separa as cores
  function setas(ctx, comp, g, cor) {
    var t = Math.max(3.4, g * 0.34), m = comp / 2, d = Math.min(comp * 0.16, 16), s = cor > 0 ? 1 : -1;
    ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = Math.max(1.6, g * 0.16); ctx.lineCap = "round"; ctx.lineJoin = "round";
    [-1, 1].forEach(function (lado) {
      var x = m + lado * d, p = lado * s * t;
      ctx.beginPath(); ctx.moveTo(x - p / 2, -t); ctx.lineTo(x + p / 2, 0); ctx.lineTo(x - p / 2, t); ctx.stroke();
    });
  }
  function recorte(ctx, nome, x, y, w, h, ang) {
    var im = fotos[nome];
    if (!im) return;
    if (ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
    else ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
  }

  // ---------- O tabuleiro (tábuas vistas de cima, em perspectiva) ----------
  function tabuas(ctx, c, A, B, i) {
    var a = ponto(c, A[0], A[1], 0), b = ponto(c, B[0], B[1], 0), a2 = ponto(c, A[0], A[1], FUNDO_TRELICA), b2 = ponto(c, B[0], B[1], FUNDO_TRELICA), im = fotos.tabuas, n = 8;
    for (var k = 0; k < n; k++) { // uma tábua de cada vez, para a perspectiva não rasgar
      var t = k / n, t2 = (k + 1) / n, p = mistura(a, b, t), q = mistura(a, b, t2), p2 = mistura(a2, b2, t), sx = im.width * t;
      ctx.save();
      ctx.transform((q[0] - p[0]) / (im.width / n), (q[1] - p[1]) / (im.width / n), (p[0] - p2[0]) / im.height, (p[1] - p2[1]) / im.height, p2[0], p2[1]);
      ctx.drawImage(im, sx, 0, im.width / n, im.height, 0, 0, im.width / n + 0.5, im.height);
      ctx.restore();
    }
  }
  function mistura(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

  // ---------- A carroça ----------
  var VEICULO = {
    feno: { w: 7.4, h: 3.6, rodas: [3.6, 5.4], raio: 0.5 }, pedra: { w: 7.4, h: 3.6, rodas: [3.6, 5.4], raio: 0.5 },
    sino: { w: 7.4, h: 3.6, rodas: [3.6, 5.4], raio: 0.5 }, torre: { w: 8, h: 7.2, rodas: [3.8, 6], raio: 0.62 }
  };
  // v: { tipo, x (focinho), alturaEm(x) , cavalo: {x, y, fase, vira}, solto: {x, y, ang, alfa} }
  function rodas(ctx, c, v, d) {
    var V = VEICULO[v.tipo], nome = V.raio > 0.55 ? "rodona" : "roda", r = V.raio * 1.03;
    V.rodas.forEach(function (q) {
      var x, y;
      if (v.solto) { // o carro caiu: as rodas vão junto com ele
        var e = (V.rodas[0] + V.rodas[1]) / 2 - q, co = Math.cos(v.solto.ang), si = Math.sin(v.solto.ang);
        x = v.solto.x + e * co; y = v.solto.y + e * si + V.raio;
      } else { x = v.x - q; y = v.alturaEm(x) + V.raio; }
      var p = ponto(c, x, y, d), t = 2 * r * c.u * p[2];
      recorte(ctx, d > 1.25 ? nome + "~" : nome, p[0], p[1], t, t, (v.solto ? v.solto.x : v.x) / V.raio);
    });
  }
  function carroca(ctx, c, v) {
    var V = VEICULO[v.tipo], im = fotos[v.tipo], d = 1.25;
    if (!im) return;
    var alfa = v.solto ? v.solto.alfa : 1;
    if (alfa <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alfa;
    rodas(ctx, c, v, 1.9);
    // corpo: preso nos dois eixos
    var xm, ym, ang, meio = (V.rodas[0] + V.rodas[1]) / 2;
    if (v.solto) { xm = v.solto.x; ym = v.solto.y; ang = v.solto.ang; }
    else {
      var y1 = v.alturaEm(v.x - V.rodas[0]), y2 = v.alturaEm(v.x - V.rodas[1]);
      xm = v.x - meio; ym = (y1 + y2) / 2; ang = Math.atan2(y1 - y2, V.rodas[1] - V.rodas[0]);
    }
    var p = ponto(c, xm, ym, d), esc = c.u * p[2] / 100;
    ctx.translate(p[0], p[1]);
    ctx.rotate(-ang);
    ctx.drawImage(im, -(V.w * 100 - meio * 100) * esc, -(V.h * 100 - 10) * esc, V.w * 100 * esc, V.h * 100 * esc);
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= alfa; rodas(ctx, c, v, 0.62); ctx.restore();
  }
  function cavalo(ctx, c, h) {
    var im = fotos.cavalo, d = 1.25, p = ponto(c, h.x, h.y, d), e = c.u * p[2] / 100, q = Math.floor(h.fase * 8) % 8, w = im.width / 8;
    if (!im) return;
    // sombra de contato
    if (!h.pulo) {
      ctx.save(); ctx.translate(p[0] - 1.55 * e * 100 * (h.vira ? -1 : 1), p[1]); ctx.scale(1.25 * e * 100, 0.1 * e * 100);
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(20,12,4,0.5)"); g.addColorStop(0.55, "rgba(20,12,4,0.3)"); g.addColorStop(1, "rgba(20,12,4,0)");
      ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
    }
    ctx.save();
    ctx.translate(p[0], p[1]);
    if (h.vira) ctx.scale(-1, 1);
    ctx.drawImage(im, q * w, 0, w, im.height, -320 * e, -260 * e, 330 * e, 270 * e);
    ctx.restore();
  }

  // ---------- O quadro inteiro ----------
  // q: { nos: [{x, y}] já com a deformação, barras: [{a, b, mat, L, cor, curva, realce, fora, alfa}],
  //      soltas: [{x1,y1,x2,y2,mat,L,alfa}], veiculo, fixos: [[x, y]], numeros, pingos, lascas }
  function pintar(ctx, c, q) {
    var pos = function (n, d) { return ponto(c, q.nos[n].x, q.nos[n].y, d); };
    var T = q.nivel && q.nivel.torre ? window.oficinaTorres : null, um = T && T.planos(q.nivel) === 1;
    if (T) T.atras(ctx, c, q.nivel, q.teste);
    // 1. treliça de trás, mais escura (o mastro é um só: não tem outra atrás)
    if (!um) q.barras.forEach(function (b, i) { if (!b.fora && b.mat !== "piso") barra(ctx, pos(b.a, FUNDO_TRELICA), pos(b.b, FUNDO_TRELICA), b.L, { mat: b.mat, n: i, alfa: b.alfa, curva: b.curva, escura: true }); });
    // 2. tabuleiro
    q.barras.forEach(function (b, i) { if (!b.fora && b.mat === "piso") tabuas(ctx, c, [q.nos[b.a].x, q.nos[b.a].y], [q.nos[b.b].x, q.nos[b.b].y], i); });
    (q.soltas || []).forEach(function (b, i) { if (b.mat === "piso" && b.alfa > 0) { ctx.save(); ctx.globalAlpha *= b.alfa; tabuas(ctx, c, [b.x1, b.y1], [b.x2, b.y2], i); ctx.restore(); } });
    // 3. carroça e cavalo, entre as duas treliças
    if (q.veiculo) { carroca(ctx, c, q.veiculo); if (q.veiculo.cavalo) cavalo(ctx, c, q.veiculo.cavalo); }
    if (T) T.meio(ctx, c, q.nivel, q.teste, q.agora || 0);
    // 4. viga do piso e treliça da frente
    [true, false].forEach(function (piso) {
      q.barras.forEach(function (b, i) {
        if (b.fora || (b.mat === "piso" || b.mat === "mastro") !== piso) return;
        barra(ctx, pos(b.a, 0), pos(b.b, 0), b.L, { mat: b.mat, n: i, cor: b.cor, curva: b.curva, realce: b.realce, alfa: b.alfa });
      });
    });
    (q.soltas || []).forEach(function (b, i) { if (b.alfa > 0) barra(ctx, ponto(c, b.x1, b.y1, 0), ponto(c, b.x2, b.y2, 0), b.L, { mat: b.mat, n: i, alfa: b.alfa }); });
    if (T) T.frente(ctx, c, q.nivel, q.teste);
    // 5. chapas dos nós
    var t = Math.max(11, 0.36 * c.u), usado = {};
    q.barras.forEach(function (b) { if (!b.fora) usado[b.a] = usado[b.b] = 1; });
    Object.keys(usado).forEach(function (n) { var p = pos(n, 0); recorte(ctx, "no", p[0], p[1], t, t); });
    (q.fixos || []).forEach(function (f) { var p = ponto(c, f[0], f[1], 0); recorte(ctx, "ancora", p[0], p[1], t * 1.7, t * 1.7); });
    // 6. números das barras (na folha da conta)
    if (q.numeros) q.barras.forEach(function (b, i) {
      if (b.fora || !b.numero) return;
      var p = mistura(pos(b.a, 0), pos(b.b, 0), 0.5); etiqueta(ctx, String(b.numero || i + 1), p[0], p[1], 12);
    });
    // 7. lascas e pingos
    (q.lascas || []).forEach(function (l) {
      var p = ponto(c, l.x, l.y, 0); ctx.save(); ctx.globalAlpha = Math.max(0, l.vida); ctx.translate(p[0], p[1]); ctx.rotate(l.g); ctx.fillStyle = l.cor; ctx.fillRect(-l.t * c.u, -l.t * c.u * 0.2, 2 * l.t * c.u, l.t * c.u * 0.4); ctx.restore();
    });
    (q.pingos || []).forEach(function (l) {
      var p = ponto(c, l.x, l.y, 1); ctx.globalAlpha = Math.max(0, l.vida) * 0.8; ctx.fillStyle = "#eaf6fb"; ctx.beginPath(); ctx.arc(p[0], p[1], l.t * c.u, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    });
  }
  function etiqueta(ctx, texto, x, y, tam, fundo, tinta_) {
    ctx.save();
    ctx.font = "700 " + tam + "px Cinzel, Georgia, serif";
    var w = Math.max(tam * 1.5, ctx.measureText(texto).width + tam * 0.9), h = tam * 1.55;
    ctx.fillStyle = fundo || "rgba(33,21,11,0.92)"; ctx.strokeStyle = "rgba(214,175,92,0.95)"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, h * 0.35); else ctx.rect(x - w / 2, y - h / 2, w, h);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = tinta_ || "#fdf3d8"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(texto, x, y + 0.5);
    ctx.restore();
  }

  window.oficinaDesenho = {
    PASTA: PASTA, FOTO: FOTO, VEICULO: VEICULO, FUNDO_TRELICA: FUNDO_TRELICA,
    carregar: carregar, paisagem: paisagem, enquadrar: enquadrar, ponto: ponto, metros: metros, pintar: pintar, barra: barra, etiqueta: etiqueta,
    peca: function (ctx, nome, x, y, w, h) { if (fotos[nome]) ctx.drawImage(fotos[nome], x, y, w, h); },
    tamanho: function (nome) { var i = fotos[nome]; return i ? [i.width, i.height] : null; }, pronto: function () { return PECAS.every(function (n) { return fotos[n]; }); }
  };
})();
