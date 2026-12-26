/**
 * oficina-torres.js — O CAPÍTULO 2 DA OFICINA: TORRES AO VENTO (jornada de 26/12/2026, pacote J15)
 *
 * A bancada, as barras e a conta são as mesmas das pontes. Muda a pergunta: em
 * vez de uma carroça que atravessa, algo no alto pesa e pega vento dos dois lados.
 *
 * O que se confere (os três casos de `CASOS`):
 *   1. só o peso     2. peso + vento da esquerda     3. peso + vento da direita
 * Em cada um: a força de cada barra (oficina-conta.js) e se alguma sapata é
 * arrancada do chão (nivel.segura). A torre só passa se passar nos três.
 *
 * Simplificações, ditas também em "Ver a conta": o vento chega parado e só no
 * objeto do alto; a rajada, o vento nas barras e o balanço ficam de fora.
 *
 * Este arquivo não abre nada sozinho: oficina-pontes.js chama daqui quando o
 * desafio tem `torre: true`. Dados em js/dados/oficina-niveis.js (OFICINA_TORRES).
 * Carregar depois de oficina-desenho.js e antes de oficina-pontes.js. Sem este
 * arquivo, a Oficina volta a ter só as pontes.
 */
(function () {
  "use strict";
  if (typeof window.oficinaConta === "undefined" || typeof window.oficinaDesenho === "undefined" || typeof OFICINA_TORRES === "undefined") return;
  var C = window.oficinaConta, D = window.oficinaDesenho, CHAO = -0.6; // o gramado fica 60 cm abaixo do topo das sapatas
  var CASOS = [["peso", 0], ["esquerda", 1], ["direita", -1]];
  var PECAS = ["mirante", "tanque", "sinao", "bloco", "sapata"];

  function planos(n) { return n.planos || 2; }
  function soma(l) { return (l || []).reduce(function (s, q) { return s + q[2]; }, 0); }

  // =============== O modelo e a conta ===============
  function pontos(n) { // os pontos que já existem antes de qualquer barra
    var v = n.bases.map(function (x) { return [x, 0]; });
    n.prontas.forEach(function (b) { [[b[0], b[1]], [b[2], b[3]]].forEach(function (p) { if (!v.some(function (q) { return q[0] === p[0] && q[1] === p[1]; })) v.push(p); }); });
    return v;
  }
  function modelo(n, desenho) {
    var nos = [], onde = {}, lista = [];
    function no(x, y) {
      var k = x + "," + y;
      if (!(k in onde)) { var p = { x: x, y: y }; if (y === 0 && n.bases.indexOf(x) >= 0) p.fx = p.fy = true; onde[k] = nos.length; nos.push(p); }
      return onde[k];
    }
    n.prontas.forEach(function (b) { lista.push({ a: no(b[0], b[1]), b: no(b[2], b[3]), mat: b[4], pronta: true }); });
    desenho.forEach(function (b, i) { lista.push({ a: no(b.x1, b.y1), b: no(b.x2, b.y2), mat: b.mat, doDesenho: i, numero: i + 1 }); });
    lista.forEach(function (b) { b.L = C.comprimento(nos, b); });
    return { nos: nos, barras: lista, onde: onde };
  }
  // fp = quanto do peso já chegou (0 a 1); fv = vento (-1 a 1, positivo empurra para a direita)
  function cargas(n, m, fp, fv) {
    var F = C.cargas(m.nos, m.barras, []), k = 1 / planos(n);
    // bandeira nunca fica sem vento: um terço da ventania, que mantém os cabos esticados
    if (n.brisa && Math.abs(fv) < 0.35) fv = fv < 0 ? -0.35 : 0.35;
    n.pesos.forEach(function (p) { F[m.onde[p[0] + "," + p[1]]][1] -= p[2] * k * fp; });
    n.vento.forEach(function (p) { F[m.onde[p[0] + "," + p[1]]][0] += p[2] * k * fv; });
    return F;
  }
  function uso(b, N) { var r = C.resistencia(C.MATERIAIS[b.mat], b.L, N); return { uso: r.Rd ? Math.abs(N) / r.Rd : 0, Rd: r.Rd, modo: r.modo }; }
  function piorPe(s) { // o pé mais puxado para cima
    var p = { no: -1, valor: 0 };
    s.reacoes.forEach(function (R, i) { if (R && -R[1] > p.valor) p = { no: i, valor: -R[1] }; });
    return p;
  }
  function avaliar(n, desenho) {
    var m = modelo(n, desenho), c = C.custo(m.nos, m.barras), r = { torre: true, modelo: m, custo: c, cabe: c <= n.orcamento, mecanismo: false, estrelas: 0, casos: {}, max: { uso: 0, barra: 0, N: 0 }, pe: { valor: 0, no: -1 } };
    r.pior = m.barras.map(function () { return { uso: 0, N: 0, Rd: 0 }; });
    for (var i = 0; i < CASOS.length; i++) {
      var nome = CASOS[i][0], F = cargas(n, m, 1, CASOS[i][1]), s = C.resolver(m.nos, m.barras, F);
      if (s.mecanismo) { r.mecanismo = true; r.modo = s.modo; r.caso = nome; r.passa = false; return r; }
      r.casos[nome] = { F: F, s: s };
      s.N.forEach(function (N, q) {
        if (Math.abs(N) < 1e-6) return;
        var u = uso(m.barras[q], N), v = { uso: u.uso, N: N, Rd: u.Rd, modo: u.modo, caso: nome, barra: q };
        if (u.uso > r.pior[q].uso) r.pior[q] = v;
        if (u.uso > r.max.uso) r.max = v;
      });
      var p = piorPe(s);
      if (p.valor > r.pe.valor) r.pe = { valor: p.valor, no: p.no, caso: nome };
    }
    r.arranca = r.pe.valor > n.segura + 1e-9;
    r.passa = r.max.uso <= 1 && !r.arranca;
    r.estrelas = r.passa && r.cabe ? (c <= n.ouro ? 3 : c <= n.prata ? 2 : 1) : 0;
    return r;
  }
  // os dois pontos já estão ligados pela peça pronta?
  function jaLigado(n, p, q) {
    var a = n.prontas[0], b = n.prontas[n.prontas.length - 1], x1 = Math.min(a[0], b[2]), x2 = Math.max(a[0], b[2]), y1 = Math.min(a[1], b[3]), y2 = Math.max(a[1], b[3]);
    return [p, q].every(function (k) { return k[0] >= x1 && k[0] <= x2 && k[1] >= y1 && k[1] <= y2; });
  }
  // no meio de uma peça pronta não há chapa para ligar
  function meioDaPronta(n, k) { return jaLigado(n, k, k) && !pontos(n).some(function (p) { return p[0] === k[0] && p[1] === k[1]; }); }

  // =============== O teste ===============
  // linha do tempo, em segundos: o peso chega, o vento sopra de um lado e depois do outro
  var T = { peso: 1.5, v1: 2.1, v2: 5.1, sopra: 2.7, fim: 8.2 };
  function rajada(t) { // sobe em 0,8 s, segura e solta
    if (t < 0 || t > T.sopra) return 0;
    var s = t < 0.8 ? t / 0.8 : t > 2.1 ? (T.sopra - t) / 0.6 : 1;
    return s * s * (3 - 2 * s);
  }
  function iniciar(n, r) {
    var fios = [], folhas = [], i;
    for (i = 0; i < 22; i++) fios.push({ x: Math.random(), y: 0.6 + Math.random() * (n.topo - 0.4), v: 0.8 + Math.random() * 0.6, l: 1.6 + Math.random() * 2.6 });
    for (i = 0; i < 12; i++) folhas.push({ x: Math.random(), y: 0.3 + Math.random() * n.topo * 0.8, v: 0.55 + Math.random() * 0.5, f: Math.random() * 6, c: ["#8a6a24", "#a4842e", "#6f7d2c"][i % 3] });
    return { torre: true, m: r.modelo, etapa: "sopra", tempo: 0, fp: 0, fv: 0, sopro: 0, lascas: [], pingos: [], soltas: [], quebras: 0, fios: fios, folhas: folhas, pes: {}, u: r.modelo.nos.map(function () { return [0, 0]; }) };
  }
  // kit: o que vem de oficina-pontes.js { nivel, resultado, parado, falar, som, deformada, colorir, quebrar, arrancar, lascar, terminar }
  function passo(t, dt, kit) {
    var n = kit.nivel, m = t.m, r = kit.resultado;
    t.tempo += dt;
    if (t.etapa === "sopra") {
      var antes = t.dir;
      t.fp = Math.min(1, t.tempo / T.peso); t.fp = t.fp * t.fp * (3 - 2 * t.fp);
      t.dir = t.tempo >= T.v2 ? -1 : t.tempo >= T.v1 ? 1 : 0;
      t.fv = t.dir > 0 ? rajada(t.tempo - T.v1) : t.dir < 0 ? -rajada(t.tempo - T.v2) : 0;
      if (t.dir !== antes && t.dir) { kit.falar(t.dir > 0 ? "Vento da esquerda!" : "Agora o vento vira e vem da direita!"); kit.som("vento"); }
      var s = C.resolver(m.nos, m.barras, cargas(n, m, t.fp, t.fv));
      if (s.mecanismo) { balancar(t, s, n, kit); return t; }
      kit.deformada(t, s); kit.colorir(t, s);
      if (!r.passa) {
        var pior = -1;
        m.barras.forEach(function (b, i) { if (!b.fora && b.uso > 1 + 1e-6 && (pior < 0 || b.uso > m.barras[pior].uso)) pior = i; });
        if (pior >= 0 && (!t.ultima || t.tempo - t.ultima > 0.3)) { kit.quebrar(t, pior); if (m.barras[pior].pronta) return cair(t, kit); }
        var pe = piorPe(s);
        if (pior < 0 && pe.valor > n.segura + 1e-6 && !t.pes[pe.no]) arrancarPe(t, pe, s, kit);
      }
      if (t.tempo > T.fim) kit.terminar();
    } else if (t.etapa === "balanca") {
      var q = Math.min(1, t.tempo / 1.25), amp = kit.parado() ? 0.35 : 1.5 * q * q * (0.35 + 0.65 * q);
      t.vis = m.nos.map(function (p, i) { return { x: p.x + t.modo[i][0] * amp, y: p.y + t.modo[i][1] * amp - 0.18 * amp * Math.abs(t.modo[i][0]) }; });
      if (t.tempo > 1.25) cair(t, kit);
    } else if (t.etapa === "tomba") {
      t.va += (0.25 + 1.5 * Math.sin(Math.min(1.5, t.ang))) * dt; t.ang += t.va * dt;
      var P = m.nos[t.eixo], a = -t.lado * t.ang, baixo = 9;
      t.vis = m.nos.map(function (p, i) { if (t.quieto[i]) return { x: p.x, y: p.y }; var x = p.x - P.x, y = p.y - P.y, k = { x: P.x + x * Math.cos(a) - y * Math.sin(a), y: P.y + x * Math.sin(a) + y * Math.cos(a) }; if (i !== t.eixo) baixo = Math.min(baixo, k.y); return k; });
      if (t.ang > 0.95 || baixo < CHAO + 0.1) cair(t, kit);
    } else if (t.etapa === "caindo") {
      fisica(t, dt, kit);
      if (t.tempo > (kit.parado() ? 0.9 : 2.3) && !t.avisou) { t.avisou = true; kit.terminar(); }
    }
    return t;
  }
  function balancar(t, s, n, kit) {
    t.etapa = "balanca"; t.tempo = 0;
    // o lado para onde ela vai é o do vento (ou qualquer um, se só há peso)
    var F = cargas(n, t.m, t.fp, t.fv), w = 0;
    s.modo.forEach(function (u, i) { w += u[0] * F[i][0]; });
    var lado = Math.abs(w) > 1e-9 ? (w > 0 ? 1 : -1) : 1;
    t.modo = s.modo.map(function (u) { return [u[0] * lado, u[1] * lado]; });
    t.m.barras.forEach(function (b) { b.cor = 0; b.curva = 0; b.realce = null; });
    if (!t.quebras) kit.falar(n.objeto === "estandarte" ? "O mastro está dobrando!" : t.dir ? "O vento está levando a torre!" : "Segure-se: a torre está se mexendo sozinha...");
  }
  // a sapata saiu do chão: se só há cabo nela, o cabo se solta; senão, a torre gira em volta do outro pé
  function arrancarPe(t, pe, s, kit) {
    var m = t.m, nela = m.barras.filter(function (b) { return !b.fora && (b.a === pe.no || b.b === pe.no); });
    t.pes[pe.no] = 1; t.tombou = { valor: pe.valor, x: m.nos[pe.no].x };
    kit.som("estalo"); t.treme = 8;
    kit.lascar(t, m.nos[pe.no].x, -0.3, "#6b5436", 16);
    kit.falar("O pé saiu do chão!");
    if (nela.every(function (b) { return C.MATERIAIS[b.mat].soPuxa; })) { nela.forEach(function (b) { kit.arrancar(t, b); }); return; }
    var eixo = -1, maior = 0;
    s.reacoes.forEach(function (R, i) { if (R && R[1] > maior) { maior = R[1]; eixo = i; } });
    if (eixo < 0) return cair(t, kit);
    t.etapa = "tomba"; t.tempo = 0; t.eixo = eixo; t.ang = 0; t.va = 0.05; t.lado = m.nos[eixo].x > m.nos[pe.no].x ? 1 : -1;
    t.quieto = m.nos.map(function (p, i) { return (p.fx && !m.barras.some(function (b) { return !b.fora && (b.a === i || b.b === i); })) || i === eixo; });
    m.barras.forEach(function (b) { b.cor = 0; b.curva = 0; b.realce = null; });
  }
  function cair(t, kit) {
    var dir = t.etapa === "tomba" ? t.lado : t.modo ? (t.modo.reduce(function (q, u) { return q + u[0]; }, 0) > 0 ? 1 : -1) : t.dir || 1;
    t.etapa = "caindo"; t.tempo = 0; t.treme = 12;
    if (!t.vis) t.vis = t.m.nos.map(function (p) { return { x: p.x, y: p.y }; });
    var o = lugar(kit.nivel, t);
    t.cai = { x: o.x, y: o.y, ang: o.ang, vx: dir * (t.va ? 2.4 : 1.1), vy: 0, va: -dir * 0.7 };
    t.m.nos.forEach(function (p, i) { var v = t.vis[i]; v.px = v.x - dir * 0.02 * Math.min(1, p.y / 6); v.py = v.y; v.preso = !!p.fx && !t.pes[i]; });
    t.m.barras.forEach(function (b) { b.cor = 0; b.curva = 0; b.realce = null; });
    kit.som("queda");
    return t;
  }
  var ALTURA = { mirante: 1.6, tanque: 1.4, sinao: 1.6, bloco: 0.7, estandarte: 0.1 };
  function fisica(t, dt, kit) {
    var g = 9.8, m = t.m, v = t.vis, chao = CHAO + 0.08;
    v.forEach(function (p) {
      if (p.preso) return;
      var nx = p.x + (p.x - p.px) * 0.986, ny = p.y + (p.y - p.py) * 0.986 - g * dt * dt;
      p.px = p.x; p.py = p.y; p.x = nx; p.y = ny;
      if (p.y < chao) { if (p.py > chao + 0.02) kit.lascar(t, p.x, chao, "#8d7a55", 5); p.y = chao; p.px = p.x - (p.x - p.px) * 0.4; p.py = p.y; }
    });
    for (var k = 0; k < 14; k++) m.barras.forEach(function (b) {
      if (b.fora) return;
      var A = v[b.a], B = v[b.b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-6, e = (d - b.L) / d, wa = A.preso ? 0 : 1, wb = B.preso ? 0 : 1, w = wa + wb;
      if (!w || (C.MATERIAIS[b.mat].soPuxa && e < 0)) return;
      if (k === 13 && Math.abs(d / b.L - 1) > 0.16) { kit.arrancar(t, b); return; }
      A.x += dx * e * wa / w; A.y += dy * e * wa / w; B.x -= dx * e * wb / w; B.y -= dy * e * wb / w;
    });
    if (t.tempo > 0.1 && t.tempo < 2 && Math.random() < dt * 7) {
      var vivas = m.barras.filter(function (b) { return !b.fora; });
      if (vivas.length > 2) kit.arrancar(t, vivas[Math.floor(Math.random() * vivas.length)]);
    }
    t.soltas.forEach(function (b) {
      ["1", "2"].forEach(function (q) {
        b["vy" + q] -= g * dt; b["x" + q] += b["vx" + q] * dt; b["y" + q] += b["vy" + q] * dt;
        if (b["y" + q] < chao) { b["y" + q] = chao; b["vy" + q] *= -0.15; b["vx" + q] *= 0.7; }
      });
      var dx = b.x2 - b.x1, dy = b.y2 - b.y1, d = Math.hypot(dx, dy) || 1e-6, e = (d - b.L) / d / 2;
      b.x1 += dx * e; b.y1 += dy * e; b.x2 -= dx * e; b.y2 -= dy * e;
    });
    var c = t.cai, no = kit.nivel.objeto, piso = CHAO + (no === "bloco" ? 0.1 : 0);
    if (c && no !== "estandarte") {
      c.vy -= g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.ang += c.va * dt;
      var alt = no === "bloco" ? c.y - 2.4 : c.y;
      if (alt < piso) {
        c.y += piso - alt;
        if (c.vy < -2) {
          t.treme = 12; kit.som(no === "tanque" ? "agua" : "pedra");
          for (var i = -1; i < 2; i++) kit.lascar(t, c.x + i, piso + 0.1, "#8d7a55", 8);
          if (no === "tanque" && kit.nivel.pesos[0][2] > 50 && !kit.parado()) for (i = 0; i < 46; i++) t.pingos.push({ x: c.x + (Math.random() - 0.5) * 2.6, y: 0.4 + Math.random() * 1.6, vx: (Math.random() - 0.5) * 7, vy: 1 + Math.random() * 5, t: 0.04 + Math.random() * 0.1, vida: 1.1 });
        }
        c.vy *= -0.18; c.vx *= 0.75; c.va *= 0.5;
        if (Math.abs(c.vy) < 0.5) c.vy = 0;
        c.ang = Math.max(-0.5, Math.min(0.5, c.ang));
      }
    }
    [t.lascas, t.pingos].forEach(function (l) { l.forEach(function (p) { p.vy -= g * dt; p.x += p.vx * dt; p.y = Math.max(CHAO, p.y + p.vy * dt); p.vida -= dt * 0.9; if (p.g != null) p.g += dt * 6; }); });
    t.lascas = t.lascas.filter(function (p) { return p.vida > 0; }); t.pingos = t.pingos.filter(function (p) { return p.vida > 0; });
  }

  // =============== O desenho ===============
  // onde está o que fica no alto: no meio da plataforma, no topo do mastro ou pendurado na ponta do braço
  function lugar(n, t) {
    if (t && t.cai && n.objeto !== "estandarte") return t.cai;
    var m = t && t.m, v = t && t.vis, a = n.pesos[0], b = n.pesos[n.pesos.length - 1];
    function de(p) { return v ? v[m.onde[p[0] + "," + p[1]]] : { x: p[0], y: p[1] }; }
    var A = de(a), B = de(b);
    if (n.objeto === "bloco") return { x: A.x, y: A.y, ang: t ? 0.1 * t.fv + 0.02 * Math.sin(t.tempo * 2.4) : 0 };
    if (n.objeto === "estandarte") return { x: A.x, y: A.y, ang: 0 };
    return { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, ang: Math.atan2(B.y - A.y, B.x - A.x) };
  }
  function sombra(x, c, n) {
    var a = D.ponto(c, n.bases[0] - 1.2, CHAO, 1.2), b = D.ponto(c, n.bases[n.bases.length - 1] + 1.2, CHAO, 1.2), r = (b[0] - a[0]) / 2;
    x.save(); x.translate((a[0] + b[0]) / 2, a[1]); x.scale(r, Math.max(6, 0.5 * c.u));
    var g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(14,16,6,0.42)"); g.addColorStop(0.6, "rgba(14,16,6,0.25)"); g.addColorStop(1, "rgba(14,16,6,0)");
    x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore();
  }
  function sapatas(x, c, n, t, d) {
    n.bases.forEach(function (bx) {
      var i = t ? t.m.onde[bx + ",0"] : null, v = t && t.vis && i != null && t.pes[i] ? t.vis[i] : null, p = D.ponto(c, v ? v.x : bx, v ? v.y : 0, d), e = c.u * p[2] / 100;
      D.peca(x, d > 1 ? "sapata~" : "sapata", p[0] - 75 * e, p[1] - 21 * e, 150 * e, 90 * e);
    });
  }
  var pano = null;
  function tecido() { // o estandarte: pano de brim vinho com barra dourada e uma torre bordada
    if (pano) return pano;
    pano = document.createElement("canvas"); pano.width = 360; pano.height = 300;
    var x = pano.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, "#a3262b"); g.addColorStop(1, "#7a171f"); x.fillStyle = g;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(360, 0); x.lineTo(300, 150); x.lineTo(360, 300); x.lineTo(0, 300); x.closePath(); x.fill();
    x.save(); x.clip();
    x.globalAlpha = 0.1; x.fillStyle = "#000"; for (var i = 0; i < 360; i += 3) x.fillRect(i, 0, 1, 300); x.fillStyle = "#fff"; for (i = 0; i < 300; i += 3) x.fillRect(0, i, 360, 1); x.globalAlpha = 1;
    x.restore();
    x.strokeStyle = "#d9ac4a"; x.lineWidth = 12; x.lineJoin = "miter"; x.beginPath(); x.moveTo(8, 14); x.lineTo(332, 14); x.lineTo(284, 150); x.lineTo(332, 286); x.lineTo(8, 286); x.stroke();
    x.fillStyle = "#e6bd5c"; x.fillRect(108, 120, 84, 118); x.fillRect(94, 226, 112, 18);
    [94, 122, 150, 178].forEach(function (k) { x.fillRect(k, 84, 20, 24); }); x.fillRect(94, 104, 112, 20);
    x.fillStyle = "#7a171f"; x.beginPath(); x.arc(150, 196, 17, Math.PI, 0); x.lineTo(167, 238); x.lineTo(133, 238); x.fill(); x.fillRect(142, 140, 16, 26);
    return pano;
  }
  function estandarte(x, c, o, t, agora) {
    var p = D.ponto(c, o.x, o.y - 0.15, 0), e = c.u / 100, f = t ? t.fv : 0, lado = t && t.dir < 0 && Math.abs(f) > 0.05 ? -1 : t && t.lado2 || 1, forca = Math.max(0.12, Math.abs(f)), im = tecido(), N = 30, w = 330 * e / N, alto = 275 * Math.max(0.12, Math.min(1, (o.y - CHAO) / 3)); // caído, o pano se amontoa
    if (t) t.lado2 = lado;
    x.save(); x.translate(p[0], p[1]); x.scale(lado, 1);
    var px = 0, py = 0, cai = (1 - forca) * 0.95; // sem vento o pano pende
    for (var i = 0; i < N; i++) {
      var k = i / N, ang = cai * (0.4 + 0.6 * k) + (0.12 + 0.12 * forca) * Math.sin(k * 7 - agora * (0.003 + 0.006 * forca)) * k, dx = w * Math.cos(ang), dy = w * Math.sin(ang), luz = Math.cos(k * 7 - agora * (0.003 + 0.006 * forca)) * 0.2 * (0.3 + k);
      x.save(); x.transform(dx / w, dy / w, -0.10 * Math.sin(ang), 1, px, py);
      x.drawImage(im, i * 12, 0, 12, 300, 0, 0, w + 0.7, alto * e);
      if (luz) { x.globalCompositeOperation = "source-atop"; }
      x.restore();
      x.fillStyle = luz > 0 ? "rgba(255,226,180," + (luz * 0.8).toFixed(3) + ")" : "rgba(20,4,4," + (-luz * 1.4).toFixed(3) + ")";
      if (k < 0.82) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + dx + 0.6, py + dy); x.lineTo(px + dx + 0.6, py + dy + alto * e); x.lineTo(px, py + alto * e); x.fill(); }
      px += dx; py += dy;
    }
    x.restore();
  }
  function objeto(x, c, n, t, agora) {
    var o = lugar(n, t);
    if (n.objeto === "estandarte") return estandarte(x, c, o, t, agora);
    var im = D.tamanho(n.objeto), d = n.objeto === "bloco" ? 1.25 : 1.25, p = D.ponto(c, o.x, o.y, d), e = c.u * p[2] / 100;
    if (!im) return;
    x.save(); x.translate(p[0], p[1]);
    if (n.objeto === "bloco") {
      if (!t || !t.cai) { x.rotate(-o.ang); x.strokeStyle = "#3b3a3a"; x.lineWidth = Math.max(2, 6 * e); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 45 * e); x.stroke(); D.peca(x, "bloco", -im[0] / 2 * e, 30 * e, im[0] * e, im[1] * e); }
      else { x.translate(0, 180 * e); x.rotate(-o.ang); D.peca(x, "bloco", -im[0] / 2 * e, -150 * e, im[0] * e, im[1] * e); }
    } else {
      var h = ALTURA[n.objeto] * 100 * e; // gira em torno do meio quando cai, da base quando está no lugar
      if (t && t.cai) { x.translate(0, -h); x.rotate(-o.ang); x.translate(0, h); } else x.rotate(-o.ang);
      D.peca(x, n.objeto, -im[0] / 2 * e, -(im[1] - 6) * e, im[0] * e, im[1] * e);
    }
    x.restore();
  }
  // riscos de ar e folhas passando
  function ar(x, c, n, t, dt, parado) {
    var f = Math.abs(t.fv || 0), larg = 1 / c.u;
    if (f < 0.02 || t.etapa === "caindo") return;
    var W = x.canvas.width / (x.getTransform ? x.getTransform().a : 1) * larg + 6, x0 = (0 - c.ox) / c.s; void x0;
    if (!parado) t.sopro += dt * (0.25 + 0.5 * f) * (t.fv > 0 ? 1 : -1);
    x.save(); x.lineCap = "round";
    t.fios.forEach(function (q) {
      var u = ((q.x + t.sopro * q.v) % 1 + 1) % 1, X = u * W * c.u - 3 * c.u, y = D.ponto(c, 0, q.y, 0)[1], L = q.l * c.u * (t.fv > 0 ? -1 : 1), g = x.createLinearGradient(X, y, X + L, y);
      g.addColorStop(0, "rgba(255,255,255," + (0.75 * f).toFixed(2) + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.strokeStyle = g; x.lineWidth = Math.max(1.4, 0.035 * c.u); x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + L * 0.5, y - 0.16 * c.u, X + L, y + 0.05 * c.u); x.stroke();
    });
    t.folhas.forEach(function (q) {
      var u = ((q.x + t.sopro * q.v) % 1 + 1) % 1, X = u * W * c.u - 3 * c.u, y = D.ponto(c, 0, q.y + 0.5 * Math.sin(u * 19 + q.f), 0)[1], r = Math.max(3, 0.1 * c.u);
      x.save(); x.globalAlpha = f; x.translate(X, y); x.rotate(u * 26 + q.f); x.fillStyle = q.c; x.beginPath(); x.ellipse(0, 0, r, r * 0.45, 0, 0, 7); x.fill(); x.restore();
    });
    x.restore();
  }
  function seta(x, x1, x2, y, g) {
    var s = x2 > x1 ? 1 : -1;
    x.beginPath(); x.moveTo(x1, y - g / 2); x.lineTo(x2 - s * g * 1.5, y - g / 2); x.lineTo(x2 - s * g * 1.5, y - g * 1.25); x.lineTo(x2, y); x.lineTo(x2 - s * g * 1.5, y + g * 1.25); x.lineTo(x2 - s * g * 1.5, y + g / 2); x.lineTo(x1, y + g / 2); x.closePath();
    x.fillStyle = "rgba(255,255,255,0.94)"; x.strokeStyle = "rgba(40,24,10,0.8)"; x.lineWidth = 2; x.fill(); x.stroke();
  }
  function letreiros(x, c, n, t, largura) {
    if (t.etapa !== "sopra") return;
    var f = Math.abs(t.fv), y = n.objeto === "bloco" ? 6 : n.pesos[0][1] + (n.objeto === "estandarte" ? 0 : ALTURA[n.objeto]), meio = n.objeto === "estandarte" ? 0.4 : n.objeto === "bloco" ? 0.3 : 1.9, o = lugar(n, t), p = D.ponto(c, o.x, y, 0), T10 = function (k) { return numeroBR(k / 10, 1) + " t"; };
    if (f > 0.12) {
      var s = t.fv > 0 ? 1 : -1, ex = n.objeto === "bloco" && s > 0 ? n.prontas[0][0] : o.x, q = D.ponto(c, ex, y, 0)[0] - s * meio * c.u, compr = (0.5 + 1.1 * f) * Math.min(1.5 * c.u, 80), xl = Math.max(62, Math.min(largura - 62, q - s * compr / 2));
      seta(x, q - s * compr, q, p[1], Math.max(8, 0.2 * c.u));
      D.etiqueta(x, "Vento " + T10(soma(n.vento) * f), xl, p[1] + Math.max(26, 0.6 * c.u), 13);
    } else if (t.fp < 1 && t.tempo < T.v1) D.etiqueta(x, "Peso " + T10(soma(n.pesos) * t.fp), Math.max(62, Math.min(largura - 62, p[0])), n.objeto === "bloco" ? D.ponto(c, 0, 2.6, 0)[1] : p[1], 14);
  }

  // =============== As palavras ===============
  function resultado(n, r, t, qtd, ton) { // devolve null quando a explicação é a de uma barra (a mesma das pontes)
    if (r.mecanismo && !t.tombou) {
      if (!qtd) return ["Nada embaixo", n.objeto === "estandarte" ? "O mastro gira na base como uma dobradiça: sozinho, ele deita." : "A plataforma não tem no que se apoiar. Suba os postes a partir das sapatas.", ""];
      if (n.objeto === "estandarte") return ["Faltou um cabo", "Cabo só puxa. Quando o vento virou, não havia cabo do outro lado para segurar essa altura, e o mastro dobrou.", "Cada chapa do mastro precisa de um cabo para a esquerda e outro para a direita."];
      return ["Faltou triângulo", "Um quadro de quatro barras, sem diagonal, deita de lado sem que nenhuma delas resista. Isso se chama mecanismo.", "Procure quadros sem barra de canto a canto e emendas de poste sem travessa."];
    }
    if (t.tombou) {
      return [n.objeto === "estandarte" ? "A sapata foi arrancada" : "Tombou!", "A sapata " + (t.tombou.x === n.vao / 2 ? "do meio" : t.tombou.x < n.vao / 2 ? "da esquerda" : "da direita") + " foi puxada para cima com mais de " + ton(n.segura) + ", o máximo que ela segura. Na ventania inteira seriam " + ton(r.pe.valor || t.tombou.valor) + ".",
        n.objeto === "estandarte" ? "Prenda o cabo mais longe do mastro: ele fica mais deitado e faz menos força." : "Afaste os pés. Com a base duas vezes mais larga, o vento puxa a metade."];
    }
    return null;
  }

  // ---------- "Ver a conta": o equilíbrio de fora, com o vento querendo tombar a torre ----------
  function kN(v) { return numeroBR(Math.abs(v), 1) + " kN"; }
  function equilibrio(n, r) {
    var nome = r.pe.caso || (r.max.caso === "peso" ? "esquerda" : r.max.caso), m = r.modelo, k = r.casos[nome], F = k.F, R = k.s.reacoes, dir = nome === "direita" ? -1 : 1;
    var peso = 0, vento = 0, giro = 0, pes = [];
    F.forEach(function (f, i) { peso -= f[1]; vento += f[0]; giro += f[0] * m.nos[i].y * dir; });
    R.forEach(function (q, i) { if (q && (Math.abs(q[0]) > 0.05 || Math.abs(q[1]) > 0.05)) pes.push({ x: m.nos[i].x, R: q }); });
    pes.sort(function (p, q) { return p.x - q.x; });
    var h = "<h4>2. O equilíbrio de fora</h4><p>" + (planos(n) > 1 ? "A torre tem duas treliças iguais; cada uma leva metade. " : "") + "Com o vento " + (nome === "peso" ? "fraco" : "da " + nome) + ", empurrando com <b>" + kN(vento) + "</b>, as sapatas devolvem:</p>" +
      '<p class="of-formula">Na vertical: ' + pes.map(function (q, i) { return (q.R[1] < 0 ? (i ? "− " : "−") : i ? "+ " : "") + numeroBR(Math.abs(q.R[1]), 1); }).join(" ") + " = " + kN(peso) + ", todo o peso que elas recebem</p>" +
      '<p class="of-formula">Na horizontal: elas somam ' + kN(vento) + " contra o vento</p>";
    if (nome !== "peso") {
      h += "<p>O vento bate no alto e quer girar " + (n.objeto === "estandarte" ? "o mastro" : "a torre") + ": força × altura = <b>" + numeroBR(giro, 1) + " kN·m</b>.</p>";
      if (pes.length === 2) {
        var P = dir > 0 ? pes[1] : pes[0], O = dir > 0 ? pes[0] : pes[1], base = pes[1].x - pes[0].x, mp = 0;
        F.forEach(function (f, i) { mp += -f[1] * (P.x - m.nos[i].x) * dir; });
        h += '<p class="of-formula">Girando em torno do pé da ' + (dir > 0 ? "direita" : "esquerda") + ": R × " + base + " m = " + numeroBR(mp, 1).replace("-", "−") + " (peso × distância) − " + numeroBR(giro, 1) + " (vento), então R = <b>" + (O.R[1] < 0 ? "−" : "") + kN(O.R[1]) + "</b></p>" +
          "<p>" + (mp < 0 ? "O peso entra negativo porque está para fora desse pé, no lado que tomba. " : "") + "R é a força no pé da " + (dir > 0 ? "esquerda" : "direita") + ". " + (O.R[1] < 0 ? "Deu negativo: ele é puxado para cima." : "Deu positivo: ele continua apertado contra o chão.") + "</p>";
      }
    }
    h += "<p>Cada sapata segura até <b>" + kN(n.segura) + "</b> de puxão para cima. " + (r.pe.valor > 0.05 ? "O maior puxão foi de <b>" + kN(r.pe.valor) + "</b>" + (r.arranca ? ", e por isso ela é arrancada." : ".") : "Aqui nenhuma foi puxada.") + "</p>";
    return h;
  }
  function vez(caso) { return caso === "peso" ? "só com o peso, sem ventania" : "com o vento da " + caso; }
  var SIMPLIFICA = "A torre é calculada como treliça plana: barras retas, nós que giram livres, peso e vento chegando pelos nós. O vento aqui é uma força parada, só no que está no alto. Vento de verdade vem em rajadas, bate também nas barras, faz a torre balançar e cresce com a altura. Cada sapata tem um limite de puxão, que na obra vem do peso dela e do solo. Os estais do mastro entram sem o aperto inicial que os de verdade recebem.";

  window.oficinaTorres = {
    PECAS: PECAS, CHAO: CHAO, planos: planos, pontos: pontos, modelo: modelo, cargas: cargas, avaliar: avaliar, jaLigado: jaLigado, meioDaPronta: meioDaPronta, soma: soma,
    equilibrio: equilibrio, vez: vez, SIMPLIFICA: SIMPLIFICA, iniciar: iniciar, passo: passo, resultado: resultado,
    // chamados por oficinaDesenho.pintar, na ordem da profundidade
    atras: function (x, c, n, t) { sombra(x, c, n); if (planos(n) > 1) sapatas(x, c, n, t, D.FUNDO_TRELICA); },
    meio: function (x, c, n, t, agora) { objeto(x, c, n, t, agora); },
    frente: function (x, c, n, t) { sapatas(x, c, n, t, 0); },
    porCima: function (x, c, n, t, dt, parado, largura) { ar(x, c, n, t, dt, parado); letreiros(x, c, n, t, largura); },
    ventoDe: function (n) { return soma(n.vento); }, pesoDe: function (n) { return soma(n.pesos); }
  };
})();
