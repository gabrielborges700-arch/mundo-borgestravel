/**
 * vivos/reino-3.js — Nexus, segunda geração
 * 3.1 A treliça que muda de cor · 3.2 O empurrão no gelo · 3.4 A balista · 3.6 A alavanca que ergue o sino.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var fmt = V.fmt, lim = V.limitar, n1 = V.n1, U = V.util;

  function mil(v) { return String(Math.round(v)).replace(/(\d)(\d{3})$/, "$1.$2"); }
  function gauss(A, b) { // resolve A·x = b com troca de linhas; null quando não há solução (mecanismo)
    var n = b.length, M = A.map(function (l, i) { return l.concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var p = c, r, k; for (r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-7) return null; var t = M[c]; M[c] = M[p]; M[p] = t;
      for (r = 0; r < n; r++) if (r !== c) { var f = M[r][c] / M[c][c]; if (f) for (k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map(function (l, i) { return l[n] / l[i]; });
  }

  // =====================================================================
  // 3.1 — A treliça: quem está sendo puxado, quem está sendo esmagado
  // =====================================================================
  function simTrelica(painel) {
    var m = V.cena(painel, {
      id: "3.1", alt: 300, fundo: ["margem", 0, 300],
      prancha: ["XIX", "Da treliça e do caminho que a carga faz pelas barras"],
      intro: "Numa treliça, cada barra só é <b>puxada</b> (vermelho) ou <b>esmagada</b> (azul), nunca dobrada. Passeie com a carroça e veja as cores mudarem de barra em barra. " +
        "Mude o desenho das barras, a altura e o peso até achar o limite.",
      missao: "tire a diagonal marcada e veja o que acontece com a treliça.",
      estrelas: ["faça a diagonal marcada mudar de cor só andando com a carroça", "aguente 60 kN bem no meio da ponte"],
      nota: "As forças são calculadas de verdade, com o equilíbrio de todos os nós juntos, numa ponte de 4 m. Vale para <b>este modelo</b>: cada barra puxada aguenta 60 kN, e a esmagada aguenta menos quanto mais comprida for (ela entorta de lado, a flambagem). O tamanho da deformação está muito exagerado.",
    });
    var pp = m.slider({ id: "sr31-no", rotulo: "Onde está a carroça", nome: "Posição da carroça na ponte, em porcento", min: 0, max: 100, passo: 5, valor: 50, texto: function (v) { return v === 50 ? "no meio" : v + "% da ponte"; } });
    var pe = m.slider({ id: "sr31-peso", rotulo: "Peso da carroça", nome: "Peso da carroça, em quilonewtons", min: 5, max: 60, passo: 5, valor: 25, texto: function (v) { return v + " kN"; } });
    var al = m.slider({ id: "sr31-altura", rotulo: "Altura da treliça", nome: "Altura da treliça, em centímetros", min: 40, max: 160, passo: 10, valor: 90, texto: function (v) { return fmt(v / 100, 1) + " m"; } });
    var tipo = m.escolha({ id: "sr31-tipo", nome: "Desenho das barras", valor: "w", opcoes: [["w", "Triângulos"], ["n", "Diagonais em N"], ["q", "Só quadrados"]] });
    var tirar = m.chave({ id: "sr31-tirar", rotulo: "Tirar a diagonal marcada" });
    var anda = 0; m.acao({ id: "sr31-atravessa", rotulo: "Atravessar!" }, function () { anda = m.parado() ? 0 : 0.001; m.som("carroca"); });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { q: 0 }, caiu = false, viu = {};
    function modelo(tp, h) { // nós em metros, barras [a, b, nome]
      var N = [], B = [], i; for (i = 0; i < 5; i++) N.push([i, 0]);
      if (tp === "w") { for (i = 0; i < 4; i++) N.push([i + 0.5, h]); for (i = 0; i < 4; i++) B.push([i, i + 1, "tirante"]); for (i = 0; i < 3; i++) B.push([5 + i, 6 + i, "topo"]); for (i = 0; i < 4; i++) B.push([i, 5 + i, "diagonal"], [5 + i, i + 1, "diagonal"]); return { N: N, B: B, m: B.findIndex(function (b) { return b[0] === 6 && b[1] === 2; }) }; }
      for (i = 1; i < 4; i++) N.push([i, h]); for (i = 0; i < 4; i++) B.push([i, i + 1, "tirante"]); B.push([5, 6, "topo"], [6, 7, "topo"], [0, 5, "diagonal"], [4, 7, "diagonal"]); for (i = 0; i < 3; i++) B.push([i + 1, 5 + i, "montante"]);
      if (tp === "n") { B.push([5, 2, "diagonal"], [7, 2, "diagonal"]); return { N: N, B: B, m: B.length - 2 }; } return { N: N, B: B, m: -1 };
    }
    function conta(a) {
      var h = +al.value / 100, tp = tipo.valor(), M = modelo(tp, h), P = +pe.value, u = a == null ? +pp.value / 100 : a, B = M.B.slice(), marc = M.m; if (tirar.ligado() && marc >= 0) B = B.filter(function (b, i) { return i !== marc; });
      var n = M.N.length * 2, K = [], f = [], i, j; for (i = 0; i < n; i++) { K.push(new Array(n).fill(0)); f.push(0); }
      B.forEach(function (b) { var A = M.N[b[0]], C = M.N[b[1]], dx = C[0] - A[0], dy = C[1] - A[1], L = Math.hypot(dx, dy), c = dx / L, z = dy / L, id = [b[0] * 2, b[0] * 2 + 1, b[1] * 2, b[1] * 2 + 1], v = [-c, -z, c, z]; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) K[id[i]][id[j]] += v[i] * v[j] / L; });
      var x = u * 4, k = Math.min(3, Math.floor(x)), r = x - k; f[k * 2 + 1] -= P * (1 - r); f[k * 2 + 3] -= P * r;
      [0, 1, 9].forEach(function (g) { for (i = 0; i < n; i++) K[g][i] = K[i][g] = 0; K[g][g] = 1; f[g] = 0; });
      var d = gauss(K, f), F = [], uso = 0, pior = -1; if (d) B.forEach(function (b, q) { var A = M.N[b[0]], C = M.N[b[1]], dx = C[0] - A[0], dy = C[1] - A[1], L = Math.hypot(dx, dy), N = ((d[b[1] * 2] - d[b[0] * 2]) * dx + (d[b[1] * 2 + 1] - d[b[0] * 2 + 1]) * dy) / L / L; var cap = N >= 0 ? 60 : Math.min(60, 75 / L / L); F.push({ N: N, cap: cap, uso: Math.abs(N) / cap }); if (F[q].uso > uso) { uso = F[q].uso; pior = q; } });
      return { N: M.N, B: B, m: tirar.ligado() ? -1 : marc, tp: tp, h: h, P: P, u: u, d: d, F: F, uso: uso, pior: pior, meca: !d, cai: !d || uso > 1 + 1e-6 };
    }
    m.laco(function (t, dt, par) {
      if (anda) { anda += dt / 5; if (anda >= 1) anda = 0; pp.value = Math.round((anda || 1) * 20) * 5; pp.dispatchEvent(new Event("input", { bubbles: true })); }
      var o = conta(anda || null), K = 110, X0 = 80, Y0 = 172; m.suave(s, "u", o.u, dt, anda ? 0.03 : 0.2); m.suave(s, "P", o.P, dt); m.suave(s, "h", o.h, dt);
      if (o.cai && !caiu) { caiu = true; s.v = 0; if (!par) m.som("estalo"); } if (!o.cai) { caiu = false; s.q = 0; } if (caiu && s.q < 1) { if (par) s.q = 1; else { s.v += dt * 2; s.q = Math.min(1, s.q + s.v * dt); if (s.q >= 1) { m.som("agua"); pos.jogar({ x: 300, y: 250, n: 40, lx: 220, vy: -160, abre: 4, g: 340, vida: 1.1, r: 4, cor: ["#d9f0f5", "#8fc3cf"], op: 0.8, chao: 262 }); } } }
      var q = s.q, mx = o.pior >= 0 ? (o.N[o.B[o.pior][0]][0] + o.N[o.B[o.pior][1]][0]) / 2 : 2; mx = lim(mx, 1, 3); var esc = 0; if (o.d) { var dm = 0; o.d.forEach(function (v) { dm = Math.max(dm, Math.abs(v)); }); esc = Math.min(0.1, 26 / Math.max(dm, 1)); }
      function P(i) { var n = o.N[i], y = n[1] * s.h / o.h, dx = o.d ? o.d[i * 2] * esc : 0, dy = o.d ? -o.d[i * 2 + 1] * esc : 0, k = n[0] <= mx ? n[0] / mx : (4 - n[0]) / (4 - mx); return [X0 + n[0] * K + dx + q * (n[1] ? 34 * k * (o.meca ? 1.6 : 0.4) : 0), Y0 - y * 80 + dy + q * 88 * k + (n[1] ? q * 26 * k : 0)]; }
      T.ini(); T.bloco("e1", -10, Y0 + 8, 102, 140, "muro"); T.bloco("e2", 508, Y0 + 8, 102, 140, "muro"); T.bloco("t1", -10, Y0 - 9, 84, 17, "pedra"); T.bloco("t2", 526, Y0 - 9, 84, 17, "pedra");
      T.cam("a1", "M" + X0 + " " + (Y0 + 1) + "l-10 13h20z", { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.6 }); T.cir("a2", X0 + 4 * K, Y0 + 8, 7, { fill: "#e3d3ad", stroke: "#2d1a0c", "stroke-width": 1.6 });
      function peso() { var x = s.u * 4, i = Math.min(3, Math.floor(x)), r = x - i, a = P(i), b = P(i + 1); return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]; }
      var w = 60 + s.P * 0.7, c = peso(); T.img("ca", "obr-carroca", c[0] - w * 0.26, c[1] - 6 - w * 0.48 * 0.94, w, w * 0.48); T.seta("sp", c[0], c[1] + 10, c[0], c[1] + 24 + s.P * 0.6, V.FORCA, 4 + s.P / 9); T.txt("tp", c[0] + 14, Math.min(284, c[1] + 24), o.P + " kN");
      T.lin("tb", P(0)[0], P(0)[1] - 7, P(0)[0], P(0)[1] - 7, "#5a3a1c", 1); T.cam("ta", U.linha([0, 1, 2, 3, 4].map(function (i) { var a = P(i); return [a[0], a[1] - 5]; })), { fill: "none", stroke: "#6b4526", "stroke-width": 5 });
      o.B.forEach(function (b, i) { var a = P(b[0]), e = P(b[1]), f = o.F[i], N = f ? f.N : 0, g = f ? f.uso : 0, cor = Math.abs(N) < 0.3 ? "#8d8f90" : N > 0 ? V.TRACAO : V.COMPRESSAO, mm = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], cur = N < 0 && !q ? Math.pow(lim(g, 0, 1), 3) * 7 : q && i === o.pior ? 20 * q : 0, nx = -(e[1] - a[1]), ny = e[0] - a[0], nn = Math.hypot(nx, ny) || 1, d = "M" + n1(a[0]) + " " + n1(a[1]) + "Q" + n1(mm[0] + nx / nn * cur * 2) + " " + n1(mm[1] + ny / nn * cur * 2) + " " + n1(e[0]) + " " + n1(e[1]);
        if (q > 0.15 && i === o.pior && N > 0) d = "M" + n1(a[0]) + " " + n1(a[1]) + "L" + n1(mm[0] - 9) + " " + n1(mm[1] + 9) + "M" + n1(mm[0] + 9) + " " + n1(mm[1] - 3) + "L" + n1(e[0]) + " " + n1(e[1]);
        var esp = 4 + Math.min(Math.abs(N), 60) * 0.13; T.cam("bo" + i, d, { fill: "none", stroke: "#1d1711", "stroke-width": esp + 3.4, "stroke-linecap": "round" }); T.cam("bc" + i, d, { fill: "none", stroke: cor, "stroke-width": esp, "stroke-linecap": "round" }); T.cam("bl" + i, d, { fill: "none", stroke: "#fff", "stroke-width": 1.2, opacity: 0.45, transform: "translate(0 -1.4)" });
        if (i === o.m) T.cir("mk", mm[0], mm[1], 13, { fill: "none", stroke: "#ffd25e", "stroke-width": 3, "stroke-dasharray": "5 4" }); });
      o.N.forEach(function (_, i) { var a = P(i); T.cir("no" + i, a[0], a[1], 5.6, { class: "pv-m pv-latao", stroke: "#2d1a0c", "stroke-width": 1.6 }); });
      T.fim(); pos.passo(dt);
      T2.ini(); if (o.d) { T2.ret("uf", 14, 14, 150, 40, { class: "pv-folha", rx: 4 }); T2.txt("ut", 22, 29, "barra mais cansada", { class: "pv-t pv-mini" }); T2.ret("ub", 22, 35, 134 * lim(o.uso, 0, 1), 12, { fill: o.uso > 1 ? "#c62828" : o.uso > 0.8 ? "#d98a1e" : "#3f8a4a" }); T2.ret("uc", 22, 35, 134, 12, { fill: "none", stroke: "#4a3320", "stroke-width": 1.2 }); }
      T2.txt("av", 586, 34, o.cai ? (o.meca ? "desabou" : "quebrou") : "", { "text-anchor": "end", class: "pv-t pv-g pv-perigo" }); T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(); if (o.meca) {
        m.placar([["Barras", String(o.B.length)], ["Resultado", "virou um mecanismo, não segura nada"]]);
        m.diz("perigo", o.tp === "q" ? "Quadrado de pinos não tem firmeza: ele vira losango e a ponte desce." : "Sem a diagonal, um triângulo virou quadrado. Quadrado de pinos tomba, e a ponte desabou.");
        if (tirar.ligado()) m.estrela(0, "Cada barra de uma treliça simples é indispensável: tire uma, e um triângulo vira quadrado."); return;
      }
      var mt = 0, mc = 0, nt = "", nc = ""; o.F.forEach(function (f, i) { if (f.N > mt) { mt = f.N; nt = o.B[i][2]; } if (-f.N > mc) { mc = -f.N; nc = o.B[i][2]; } }); var fm = o.m >= 0 ? o.F[o.m].N : 0;
      m.placar([["Mais puxada", fmt(mt, 1) + " kN" + (mt > 0.05 ? " (" + nt + ")" : "")], ["Mais esmagada", fmt(mc, 1) + " kN" + (mc > 0.05 ? " (" + nc + ")" : "")], ["Diagonal marcada", o.m < 0 ? "não tem" : Math.abs(fm) < 0.05 ? "descansando" : fmt(Math.abs(fm), 1) + " kN, " + (fm > 0 ? "puxada" : "esmagada")]]);
      if (o.cai) m.diz("perigo", o.F[o.pior].N > 0 ? "Uma barra puxada arrebentou com " + fmt(o.F[o.pior].N, 0) + " kN. Aumente a altura: ela alivia as barras de cima e de baixo." : "Uma barra esmagada entortou de lado (flambou) com " + fmt(-o.F[o.pior].N, 0) + " kN. Barra comprida flamba mais fácil.");
      else if (o.u === 0 || o.u === 1) m.diz("neutro", "Em cima do apoio, a carga vai direto para o chão e as barras descansam.");
      else m.diz(o.uso > 0.8 ? "alerta" : "ok", o.uso > 0.8 ? "De pé, mas uma barra está quase no limite." : "A carga desce de nó em nó: embaixo é puxado, em cima é esmagado, e as diagonais se revezam.");
      if (o.m >= 0 && !o.cai && Math.abs(fm) > 1) { viu[o.tp + (fm > 0 ? "t" : "c")] = true; if (viu[o.tp + "t"] && viu[o.tp + "c"]) m.estrela(1, "A mesma barra foi puxada e esmagada na mesma travessia. É por isso que diagonal de ponte não pode ser só um cabo."); }
      if (o.P === 60 && o.u === 0.5 && !o.cai) m.estrela(2, "Seis toneladas numa pontezinha de barras finas: a forma trabalha mais que o material.");
    });
  }

  // =====================================================================
  // 3.2 — O empurrão no gelo
  // =====================================================================
  function simGelo(painel) {
    var m = V.cena(painel, {
      id: "3.2", alt: 300, fundo: ["gelo", 0, 300],
      prancha: ["XX", "Dos dois patinadores que se empurram, e do sino que não se importou"],
      intro: "Parados no gelo, um empurra o outro por meio segundo. Quem empurra também é empurrado, com a <b>mesma força</b>: ação e reação. " +
        "Mude as massas, a força e quem empurra. Depois tente empurrar um sino de bronze.",
      missao: "ponha alguém de 90 kg contra alguém de 30 kg. Quem sentiu mais força? Quem saiu mais rápido?",
      estrelas: ["empurre o sino de 4 toneladas e veja quem sai andando", "faça o patinador da esquerda parar na bandeira de 8 m (meio metro para mais ou para menos)"],
      nota: "Velocidade = força × tempo ÷ massa, com meio segundo de empurrão. O atrito do patim é <b>deste modelo</b> (0,03, um gelo bem gasto; gelo bom escorrega mais longe). O sino, neste modelo, desliza tão bem quanto um patim.",
    });
    var m1 = m.slider({ id: "sr32-esq", rotulo: "Massa de quem está à esquerda", nome: "Massa da pessoa da esquerda, em quilos", min: 20, max: 120, passo: 5, valor: 50, texto: function (v) { return v + " kg"; } });
    var m2 = m.slider({ id: "sr32-dir", rotulo: "Massa de quem está à direita", nome: "Massa da pessoa da direita, em quilos", min: 20, max: 120, passo: 5, valor: 50, texto: function (v) { return v + " kg"; } });
    var fo = m.slider({ id: "sr32-forca", rotulo: "Força do empurrão", nome: "Força do empurrão, em newtons", min: 50, max: 400, passo: 10, valor: 160, texto: function (v) { return v + " N"; } });
    var com = m.escolha({ id: "sr32-com", nome: "Quem está à direita", valor: "gente", opcoes: [["gente", "Contra um amigo"], ["sino", "Contra um sino de 4 t"], ["muro", "Contra um muro"]] });
    var qual = m.escolha({ id: "sr32-quem", nome: "Quem faz a força", valor: "dois", opcoes: [["esq", "Só o da esquerda empurra"], ["dois", "Os dois empurram"], ["dir", "Só o da direita empurra"]] });
    var caixaQuem = painel.querySelector("#sr32-quem-dois").closest(".sr-escolha");
    var MU = 0.03, G = 9.8, K = 27, T = m.tela(), pos = m.particulas(), T2 = m.tela(), rel = 0, foi = false;
    m.acao({ id: "sr32-vai", rotulo: "Empurrar de novo!" }, function () { rel = 0; foi = false; m.som("golpe"); fala(); });
    function conta() { var a = +m1.value, q = com.valor(), b = q === "gente" ? +m2.value : q === "sino" ? 4000 : Infinity, F = +fo.value, v1 = F * 0.5 / a, v2 = F * 0.5 / b, D = function (v) { return v * 0.25 + v * v / (2 * MU * G); }; return { a: a, b: b, q: q, F: F, v1: v1, v2: v2, d1: D(v1), d2: q === "muro" ? 0 : D(v2) }; }
    function onde(v, t) { if (t < 0.5) return [v * t * t, v * t / 0.5]; var g = MU * G, tt = Math.min(t - 0.5, v / g); return [v * 0.25 + v * tt - g * tt * tt / 2, v - g * tt]; }
    m.laco(function (t, dt, par) {
      var o = conta(); rel += dt; var tt = par ? 99 : Math.max(0, rel - 0.5), A = onde(o.v1, tt), B = o.q === "muro" ? [0, 0] : onde(o.v2, tt), emp = !par && tt < 0.5, CH = 262, x1 = 268 - A[0] * K, x2 = 332 + B[0] * K; if (!par && tt > 0.02 && !foi) { foi = true; m.som("vento"); }
      T.ini();
      // régua no gelo
      for (var i = 0; i <= 9; i++) { T.lin("r" + i, 268 - i * K, CH + 8, 268 - i * K, CH + (i % 2 ? 13 : 18), "#23424f", 1.6); T.lin("s" + i, 332 + i * K, CH + 8, 332 + i * K, CH + (i % 2 ? 13 : 18), "#23424f", 1.6); if (i % 2 === 0 && i) { T.txt("n" + i, 268 - i * K, CH + 32, i + " m", { "text-anchor": "middle", class: "pv-t pv-mini" }); T.txt("o" + i, 332 + i * K, CH + 32, i + " m", { "text-anchor": "middle", class: "pv-t pv-mini" }); } }
      T.lin("rl", 20, CH + 8, 268, CH + 8, "#23424f", 1.6); T.lin("sl", 332, CH + 8, 580, CH + 8, "#23424f", 1.6);
      var bx = 268 - 8 * K; T.lin("bm", bx, CH + 4, bx, CH - 74, "#5a3a1c", 3.4); T.cam("bn", "M" + bx + " " + (CH - 74) + "l30 9-30 10z", { fill: "#c62828", stroke: "#7d1712", "stroke-width": 1 });
      function risco(k, xa, xb) { if (Math.abs(xb - xa) > 3) { T.lin(k, xa, CH + 1, xb, CH + 1, "#f4fbff", 2.6, { opacity: 0.85 }); T.lin(k + "2", xa, CH + 5, xb, CH + 5, "#f4fbff", 1.6, { opacity: 0.6 }); } }
      risco("g1", 268, x1); if (o.q !== "muro") risco("g2", 332, x2);
      function gente(k, x, kg, lado, nome, empurra) { var h = 62 + Math.pow(kg / 60, 0.55) * 46, w = h * 0.64 * Math.pow(kg / 60, 0.22), fora = x < 34 || x > 566; T.sombra(k + "s", x, CH + 3, w * 0.42, 5); T.img(k, nome, lado > 0 ? x - w * 0.62 : -(x + w * 0.62), CH - h, w, h, { transform: (lado > 0 ? "" : "scale(-1 1) ") + "rotate(" + (empurra ? 7 : -7) + " " + n1(x * lado) + " " + CH + ")" }); if (!fora) { T.ret(k + "e", x - lado * 30 - 40, CH - h - 44, 80, 20, { class: "pv-folha", rx: 9, opacity: empurra ? 1 : 0 }); T.txt(k + "f", x - lado * 30, CH - h - 30, empurra ? "eu empurrei" : "", { "text-anchor": "middle", class: "pv-t pv-mini" }); } if (!fora) { T.txt(k + "t", x - lado * 8, CH - h - 6, kg + " kg", { "text-anchor": "middle" }); } return h; }
      var qm = qual.valor(); gente("p1", x1 + 4, o.a, 1, "patinador-1", qm !== "dir");
      if (o.q === "gente") gente("p2", x2 - 4, o.b, -1, "patinador-2", qm !== "esq"); else if (o.q === "sino") { T.sombra("es", x2 + 78, CH + 3, 84, 8); T.img("el", "obr-sino", x2 - 12, CH - 160, 178, 162); T.txt("et", x2 + 78, CH - 156, "4.000 kg", { "text-anchor": "middle" }); } else { T.bloco("mu", 330, CH - 150, 70, 154, "muro"); T.txt("mt", 365, CH - 156, "muro", { "text-anchor": "middle" }); }
      var yf = CH - 58, L = 20 + o.F * 0.16, pd = par || emp || tt >= 0.5; T.seta("f1", 288, 40 + 26, 288 - L, 66, V.FORCA, 6 + o.F / 55); T.seta("f2", 312, 66, 312 + L, 66, V.FORCA, 6 + o.F / 55); T.txt("ft", 300, 40, "a mesma força nos dois: " + o.F + " N", { "text-anchor": "middle", class: "pv-t pv-g" });
      if (emp && dt) pos.jogar({ x: 300, y: CH, n: 2, vy: -50, abre: 3, g: 200, vida: 0.6, r: 2.6, cor: "#f4fbff" });
      var c1 = par ? o.v1 : A[1], c2 = par ? o.v2 : B[1]; if (c1 > 0.03) { T.seta("v1", x1 - 6, CH - 20, x1 - 14 - c1 * 13, CH - 20, "#0b6f7a", 6); } if (c2 > 0.03) T.seta("v2", x2 + 6, CH - 20, x2 + 14 + c2 * 13, CH - 20, "#0b6f7a", 6);
      T.fim(); pos.passo(dt);
      T2.ini(); [[12, o.v1, o.d1], [476, o.v2, o.d2]].forEach(function (p, i) { T2.ret("f" + i, p[0], 12, 112, 66, { class: "pv-folha", rx: 4 }); T2.txt("a" + i, p[0] + 8, 26, "saiu a", { class: "pv-t pv-mini" }); T2.txt("b" + i, p[0] + 8, 51, fmt(p[1], p[1] < 0.1 && p[1] > 0 ? 2 : 1) + " m/s", { class: "pv-t pv-g" }); T2.txt("c" + i, p[0] + 8, 71, p[2] > 9.5 ? "saiu da pista" : "andou " + fmt(p[2], 1) + " m", { class: "pv-t pv-mini" }); }); T2.fim();
    });
    function fala() {
      var o = conta(); m.mostra(m2, o.q === "gente"); m.mostra(caixaQuem, o.q === "gente"); m.placar([["Força em cada um", o.F + " N e " + o.F + " N (iguais!)"], ["Esquerda", fmt(o.v1, 1) + " m/s"], ["Direita", o.q === "muro" ? "o muro está preso no planeta" : fmt(o.v2, o.v2 < 0.1 ? 2 : 1) + " m/s"]]);
      if (o.q === "muro") m.diz("ok", "Você empurrou o muro e o muro empurrou você de volta. Só você saiu do lugar.");
      else if (o.q === "sino") m.diz("ok", "Ele levou os mesmos " + o.F + " N que você. Com 4 toneladas, mal se mexeu.");
      else if (o.a === o.b) m.diz("neutro", "Massas iguais: a mesma velocidade, cada um para um lado. " + (qual.valor() === "dois" ? "" : "E olhe: não importa quem empurrou."));
      else m.diz("ok", "Mesma força, e quem tem " + Math.min(o.a, o.b) + " kg saiu " + fmt(Math.max(o.a, o.b) / Math.min(o.a, o.b), 1) + " vezes mais rápido." + (qual.valor() === "dois" ? "" : " Não importa quem empurrou."));
      if (o.q === "gente" && Math.max(o.a, o.b) >= 90 && Math.min(o.a, o.b) <= 30) m.estrela(0, "Os dois sentiram a mesma força! Quem tem 30 kg saiu 3 vezes mais rápido: a mesma força move menos quem tem mais massa.");
      if (o.q === "sino") m.estrela(1, "Você! É assim que um foguete anda: empurra o gás para trás e o gás empurra o foguete para a frente.");
      if (Math.abs(o.d1 - 8) <= 0.5) m.estrela(2, "Parou na bandeira! Você acertou a força para a massa.");
      m.acordar();
    }
    m.aoMudar(function () { rel = 0; foi = false; fala(); });
  }

  // =====================================================================
  // 3.4 — A balista: a mola que guarda força e devolve em voo
  // =====================================================================
  function simBalista(painel) {
    var m = V.cena(painel, {
      id: "3.4", alt: 300, fundo: ["torneio", 0, 300],
      prancha: ["XXI", "Da balista: quanto mais dura e mais puxada, mais força ela guarda"],
      intro: "A força da corda é a rigidez vezes o quanto você puxa: <b>F = k × x</b>. Mas o que joga a pedra longe é a <b>energia</b> guardada, a área embaixo da reta no gráfico. " +
        "Regule, mire e dispare no alvo.",
      missao: "chegue a exatamente 60 kN de dois jeitos diferentes.",
      estrelas: ["acerte o alvo de longe", "dispare duas vezes com a mesma força de 60 kN e descubra que uma pedra vai bem mais longe"],
      nota: "F = k × x é a lei de Hooke, com k em kN por centímetro e x em centímetros. A energia guardada é ½·k·x². <b>Neste modelo</b> toda ela vira velocidade de uma pedra de 30 kg, sem perdas e sem vento contra; uma balista real perde boa parte.",
    });
    var k = m.slider({ id: "slider-rigidez", rotulo: "Rigidez (k)", nome: "Rigidez da corda", min: 1, max: 10, valor: 5, texto: function (v) { return String(v); } });
    var x = m.slider({ id: "slider-extensao", rotulo: "Extensão (x)", nome: "Quanto a corda é puxada", min: 1, max: 15, valor: 8, texto: function (v) { return String(v); } });
    var an = m.slider({ id: "sr34-mira", rotulo: "Mira", nome: "Ângulo da balista, em graus", min: 10, max: 75, passo: 5, valor: 40, texto: function (v) { return v + "°"; } });
    var alvo = m.escolha({ id: "sr34-alvo", nome: "Distância do alvo", valor: "25", opcoes: [["25", "Alvo perto"], ["42", "Alvo no meio"], ["60", "Alvo longe"]] });
    var voo = null, rastros = [], T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { sol: 0 }, feitos = {}, tiros60 = {}, dito = "";
    m.acao({ id: "sr34-dispara", rotulo: "Disparar!" }, function () { var o = conta(); voo = { t: 0, o: o, x0: 0 }; dito = ""; s.sol = 1; m.som("golpe"); if (m.parado()) { voo.t = o.tv; chegou(); } m.acordar(); });
    function conta() { var kk = +k.value, xx = +x.value, a = +an.value * Math.PI / 180, F = kk * xx, E = 0.5 * kk * xx * xx * 10, v = Math.sqrt(2 * E / 30), h = 2.2, vy = v * Math.sin(a), tv = (vy + Math.sqrt(vy * vy + 2 * 9.8 * h)) / 9.8; return { k: kk, x: xx, a: a, F: F, E: E, v: v, vx: v * Math.cos(a), vy: vy, h: h, tv: tv, D: v * Math.cos(a) * tv }; }
    var KX = 6.2, BX = 74, CH = 262; function px(o, t) { return [BX + o.vx * t * KX, CH - (o.h + o.vy * t - 4.9 * t * t) * KX]; }
    function chegou() {
      var o = voo.o, A = +alvo.valor(), d = o.D - A, pts = []; for (var i = 0; i <= 30; i++) pts.push(px(o, o.tv * i / 30)); rastros.push(pts); if (rastros.length > 3) rastros.shift(); var ok = Math.abs(d) <= 2; dito = ok ? "acertou" : d < 0 ? "curto" : "longo"; voo.fim = true; s.imp = 1; m.som(ok ? "acerto" : "queda"); pos.jogar({ x: BX + o.D * KX, y: CH, n: 24, vy: -90, abre: 2.4, g: 260, vida: 0.9, r: 4, cor: ["#8a6a42", "#b59562", "#5b7a35"] });
      if (ok) { m.diz("ok", "No alvo! A pedra voou " + fmt(o.D, 1) + " m."); if (A === 60) m.estrela(1, "Na mosca! Repare que dobrar a puxada multiplica a energia por quatro."); }
      else m.diz("alerta", (d < 0 ? "Faltaram " : "Passou ") + fmt(Math.abs(d), 1) + " m" + (d < 0 ? "." : " do alvo.") + " Ajuste e dispare de novo.");
      if (o.F === 60) { tiros60[o.k] = o.D; var q = Object.keys(tiros60); if (q.length > 1) m.estrela(2, "Mesma força, energias diferentes: puxar mais uma corda mole guarda mais do que puxar pouco uma corda dura."); }
    }
    m.laco(function (t, dt, par) {
      var o = conta(), A = +alvo.valor(); m.suave(s, "x", o.x, dt); m.suave(s, "k", o.k, dt); m.suave(s, "a", o.a, dt); m.suave(s, "A", A, dt, 0.3); if (s.sol > 0) s.sol = Math.max(0, s.sol - dt * (voo && !voo.fim ? 0 : 1.6)); if (voo && !voo.fim) { voo.t += dt * 1.15; if (voo.t >= voo.o.tv) { voo.t = voo.o.tv; chegou(); } }
      T.ini(); for (var i = 1; i <= 8; i++) { T.lin("rg" + i, BX + i * 10 * KX, CH + 6, BX + i * 10 * KX, CH + 14, "#fff3d0", 2); T.txt("rt" + i, BX + i * 10 * KX, CH + 29, i * 10 + " m", { "text-anchor": "middle", class: "pv-t pv-mini" }); }
      // alvo: escudo de madeira redondo num cavalete
      var ax = BX + s.A * KX; T.sombra("as", ax, CH + 3, 26, 5); T.lin("a1", ax - 14, CH + 2, ax - 3, CH - 46, "#5a3a1c", 5); T.lin("a2", ax + 14, CH + 2, ax + 3, CH - 46, "#5a3a1c", 5); [[22, "#efe3c6"], [16, "#c62828"], [10, "#efe3c6"], [4.6, "#c62828"]].forEach(function (c, j) { T.eli("ac" + j, ax, CH - 32, c[0] * 0.8, c[0], { fill: c[1], stroke: "#4a2e17", "stroke-width": j ? 0.6 : 2.4 }); });
      rastros.forEach(function (r, j) { T.cam("rs" + j, U.linha(r), { fill: "none", stroke: "#fff3d0", "stroke-width": 2.4, "stroke-dasharray": "2 7", "stroke-linecap": "round", opacity: 0.35 + 0.25 * j }); });
      // a balista, girando na mira
      var by = CH - 2.2 * KX - 22, ang = -s.a * 180 / Math.PI, tr = "rotate(" + n1(ang) + " " + BX + " " + n1(by) + ")", pux = s.sol > 0.02 ? 0 : s.x * 3.1, arco = 40 - pux * 0.24, vib = s.sol > 0 && !par ? Math.sin(t * 60) * 3 * s.sol : 0;
      T.sombra("bs", BX, CH + 3, 62, 7); T.forma("p1", "M" + (BX - 44) + " " + CH + "L" + (BX - 6) + " " + n1(by + 2) + "h12L" + (BX + 44) + " " + CH + "h-14L" + BX + " " + n1(by + 22) + "L" + (BX - 30) + " " + CH + "Z", "viga"); T.cir("w1", BX - 34, CH - 9, 13, { class: "pv-m pv-madeira", stroke: "#2d1a0c", "stroke-width": 3 }); T.cir("w2", BX + 34, CH - 9, 13, { class: "pv-m pv-madeira", stroke: "#2d1a0c", "stroke-width": 3 });
      T.bloco("tr", BX - 62, by - 6, 118, 12, "viga", { transform: tr, rx: 2 }); var gr = 4 + s.k * 1.15, bx = BX + 42; // braços do arco: mais grossos quanto mais rígidos
      T.cam("ar", "M" + n1(bx - pux * 0.32) + " " + n1(by - arco - 12) + "Q" + (bx + 16) + " " + n1(by) + " " + n1(bx - pux * 0.32) + " " + n1(by + arco + 12), { fill: "none", stroke: "#2b1a0d", "stroke-width": gr + 3, "stroke-linecap": "round", transform: tr }); T.cam("ar2", "M" + n1(bx - pux * 0.32) + " " + n1(by - arco - 12) + "Q" + (bx + 16) + " " + n1(by) + " " + n1(bx - pux * 0.32) + " " + n1(by + arco + 12), { fill: "none", stroke: U.mistura("#b98146", "#7f8a92", s.k / 10), "stroke-width": gr, "stroke-linecap": "round", transform: tr });
      var cx = bx - 8 - pux + vib; T.cam("co", "M" + n1(bx - pux * 0.32) + " " + n1(by - arco - 12) + "L" + n1(cx) + " " + n1(by) + "L" + n1(bx - pux * 0.32) + " " + n1(by + arco + 12), { fill: "none", stroke: "#f1e6cc", "stroke-width": 2.6, transform: tr });
      if (!voo || voo.fim) T.cir("pd", cx + 8, by - 9, 7.5, { class: "pv-m pv-pedra", stroke: "#2d1a0c", "stroke-width": 1, transform: tr, opacity: s.sol > 0.02 ? 0 : 1 });
      if (s.sol < 0.02) T.seta("ff", cx - 6, by, cx - 14 - o.F * 0.32, by, V.FORCA, 5 + o.F / 14, { transform: tr });
      if (voo) { var p = px(voo.o, voo.t); T.cir("vo", p[0], Math.min(p[1], CH - 5), 7.5, { class: "pv-m pv-pedra", stroke: "#2d1a0c", "stroke-width": 1 }); }
      T.fim(); pos.passo(dt);
      // gráfico F × x: a área é a energia
      T2.ini(); var gx = 420, gy = 12, gw = 168, gh = 116; T2.grafico("gr", gx, gy, gw, gh, { xm: 15.6, ym: 156, curvas: [{ pts: [[0, 0], [15, o.k * 15]], cor: "#0b6f7a", esp: 2.4 }], tx: "puxada", ty: "força" });
      var W = gw - 22, H = gh - 36, Lx = gx + 13, By = gy + gh - 15; T2.cam("ae", "M" + Lx + " " + By + "L" + n1(Lx + s.x / 15.6 * W) + " " + n1(By - s.k * s.x / 156 * H) + "V" + By + "Z", { fill: "#e0922a", opacity: 0.6 }); T2.cir("pt", Lx + s.x / 15.6 * W, By - s.k * s.x / 156 * H, 4.6, { fill: "#c75b12", stroke: "#fff8e6", "stroke-width": 1.6 }); T2.txt("tf", gx + 24, gy + 34, o.F + " kN", { class: "pv-t pv-g" }); T2.txt("te", gx + 24, gy + 52, fmt(o.E / 1000, 1) + " kJ", { class: "pv-t" });
      if (dito) T2.txt("di", 300, 40, dito === "acertou" ? "Na mosca!" : dito === "curto" ? "Curto" : "Passou", { "text-anchor": "middle", class: "pv-t pv-g " + (dito === "acertou" ? "pv-bom" : "pv-perigo") }); T2.fim();
    });
    m.aoMudar(function () {
      var o = conta(); dito = ""; if (voo && voo.fim) voo = null; m.placar([["Força na corda", o.k + " × " + o.x + " = " + o.F + " kN"], ["Energia guardada", fmt(o.E / 1000, 1) + " kJ"], ["A pedra sairia a", Math.round(o.v * 3.6) + " km/h"]]);
      m.diz(o.F === 60 ? "ok" : "neutro", o.F === 60 ? "60 kN certinho. Com outra rigidez dá para chegar no mesmo número?" : o.x >= 12 ? "Puxada longa: a energia cresce com o quadrado da puxada." : "Puxe mais ou troque a corda, mire e dispare.");
      if (o.F === 60) { feitos[o.k] = true; if (Object.keys(feitos).length > 1) m.estrela(0, "Mesma força, dois caminhos: corda dura puxada pouco, ou corda mole puxada muito."); }
    });
  }

  // =====================================================================
  // 3.6 — A alavanca de Arquimedes
  // =====================================================================
  function simAlavanca(painel) {
    var m = V.cena(painel, {
      id: "3.6", alt: 300, fundo: ["patio", 0, 300],
      prancha: ["XXII", "Da alavanca com que uma pessoa ergue uma pedra, e duas erguem um sino"],
      intro: "Peso vezes distância até o apoio: esse é o <b>momento</b>, e é ele que decide para que lado a alavanca desce. " +
        "Arraste o apoio, troque a viga e chame gente. Repare no preço: quem ganha força perde altura.",
      missao: "erga a pedra de 1.000 kg com uma pessoa só.",
      estrelas: ["levante o sino de 3 toneladas ou mais com no máximo 2 pessoas", "deixe a alavanca parada no ar, com os dois momentos iguais"],
      nota: "A conta (momento = peso × distância) é de verdade, e é a mesma da régua com moedas do desafio desta runa. <b>Neste modelo</b> cada pessoa pesa 70 kg e fica bem na ponta, a viga não pesa nem quebra, e o apoio não afunda no chão.",
    });
    var pe = m.slider({ id: "sr36-peso", rotulo: "Peso do outro lado", nome: "Peso a levantar, em quilos", min: 70, max: 4060, passo: 70, valor: 1050, texto: function (v) { return (v === 1050 ? "1.000" : mil(v)) + " kg"; } });
    var ap = m.slider({ id: "sr36-apoio", rotulo: "Apoio até o peso", nome: "Distância do apoio até o peso, em centímetros", min: 20, max: 300, passo: 10, valor: 150, texto: function (v) { return fmt(v / 100, 1) + " m"; } });
    var co = m.slider({ id: "sr36-viga", rotulo: "Comprimento da viga", nome: "Comprimento da viga, em metros", min: 4, max: 8, passo: 1, valor: 5, texto: function (v) { return v + " m"; } });
    var ge = m.slider({ id: "sr36-gente", rotulo: "Pessoas na ponta", nome: "Pessoas na ponta da alavanca", min: 1, max: 8, valor: 1, texto: function (v) { return v === 1 ? "1 pessoa" : v + " pessoas"; } });
    var T = m.tela(), pos = m.particulas(), T2 = m.tela(), s = { w: 0 }, ult = 0;
    m.acao({ id: "sr36-pula", rotulo: "Pular na ponta!" }, function () { s.pulo = 1; m.som("golpe"); m.acordar(); });
    function conta() { var P = +pe.value; if (P === 1050) P = 1000; var a = +ap.value / 100, L = +co.value, n = +ge.value, b = L - a, M1 = P * a, M2 = 70 * n * b, HF = 0.62, tl = Math.min(Math.asin(Math.min(1, HF / a)), 0.24), tr = Math.min(Math.asin(Math.min(1, HF / b)), 0.24), e = Math.abs(M1 - M2) < 1e-6 ? 0 : M2 > M1 ? 1 : -1; return { P: P, a: a, b: b, L: L, n: n, M1: M1, M2: M2, HF: HF, tl: tl, tr: tr, e: e, sobe: a * (Math.sin(tl) + Math.sin(tr)), desce: b * (Math.sin(tl) + Math.sin(tr)) }; }
    m.laco(function (t, dt, par) {
      var o = conta(), al = o.e > 0 ? o.tr : o.e < 0 ? -o.tl : 0, K = 58; m.suave(s, "a", o.a, dt); m.suave(s, "L", o.L, dt); m.suave(s, "P", o.P, dt);
      if (s.g == null || par) s.g = al; else { s.w += ((al - s.g) * 38 - s.w * 7) * dt; if (s.pulo > 0) { s.w += 2.2 * dt * s.pulo * 6; s.pulo = Math.max(0, s.pulo - dt * 3); } s.g += s.w * dt; if (s.g > o.tr) { s.g = o.tr; if (s.w > 0.25) pos.jogar({ x: 90 + o.L * K, y: 256, n: 10, vy: -40, abre: 2, g: 150, vida: 0.9, r: 5, incha: 6, cor: "#cbb893", op: 0.6 }); s.w *= -0.2; } if (s.g < -o.tl) { s.g = -o.tl; if (s.w < -0.25) { pos.jogar({ x: 86, y: 256, n: 10, vy: -40, abre: 2, g: 150, vida: 0.9, r: 5, incha: 6, cor: "#cbb893", op: 0.6 }); m.som("pedra"); } s.w *= -0.2; } }
      var CH = 262, X0 = 92, fx = X0 + s.a * K, fy = CH - o.HF * K, a = s.g, tr = "rotate(" + n1(a * 57.3) + " " + n1(fx) + " " + n1(fy) + ")"; function G(d) { return [fx + d * K * Math.cos(a), fy + d * K * Math.sin(a)]; }
      T.ini(); T.sombra("s1", X0, CH + 3, 50, 7); T.sombra("s2", fx, CH + 3, 34, 6); T.sombra("s3", X0 + s.L * K, CH + 3, 34, 5);
      T.forma("ap", "M" + n1(fx) + " " + n1(fy + 4) + "l24 " + n1(o.HF * K - 2) + "h-48z", "pedra"); T.bloco("tc", X0 - 34, CH - (o.HF - s.a * Math.sin(Math.min(o.tl, 0.24))) * K + 8, 62, Math.max(0, (o.HF - s.a * Math.sin(o.tl)) * K - 6), "madeirape");
      T.bloco("vg", fx - s.a * K - 26, fy - 7, s.L * K + 40, 12, "viga", { transform: tr, rx: 2 });
      var pL = G(-s.a), pR = G(s.L - s.a), z, nm, w, h; if (s.P < 260) { nm = "saco"; w = 34 + s.P * 0.1; h = w * 0.87; } else if (s.P < 1900) { nm = "bloco"; w = 38 + s.P * 0.026; h = w * 1.0; } else { nm = "obr-sino"; w = 74 + (s.P - 1900) * 0.026; h = w * 0.92; }
      if (nm === "bloco") T.bloco("ob", pL[0] - w / 2, pL[1] - 8 - h, w, h, "pedra", { rx: 5 }); else T.img("oi", nm, pL[0] - w / 2, pL[1] - 8 - h, w, h);
      T.txt("ot", Math.max(48, pL[0]), pL[1] - 14 - h, mil(o.P) + " kg", { "text-anchor": "middle", class: "pv-t pv-g" });
      for (var i = 0; i < o.n; i++) { var pu = (s.pulo || 0) * 14 * Math.abs(Math.sin(t * 9 + i)), gx = pR[0] - 6 - i * 13 + (i % 2) * 3; T.img("g" + i, "obr-g" + (i % 6 + 1), gx - 30, pR[1] - 74 - pu - (i % 2) * 2 - i * 13 * Math.sin(a), 56, 67); }
      // as distâncias e os momentos
      T.cota("c1", X0, CH + 14, fx, CH + 14); T.cota("c2", fx, CH + 14, X0 + s.L * K, CH + 14); T.txt("d1", (X0 + fx) / 2, CH + 31, fmt(o.a, 1) + " m", { "text-anchor": "middle" }); T.txt("d2", (fx + X0 + s.L * K) / 2, CH + 31, fmt(o.b, 1) + " m", { "text-anchor": "middle" });
      T.fim(); pos.passo(dt);
      T2.ini(); var mx = Math.max(o.M1, o.M2); T2.ret("fo", 392, 10, 198, 78, { class: "pv-folha", rx: 4 }); [["o peso", o.M1, "#5a4228"], ["as pessoas", o.M2, "#0b6f7a"]].forEach(function (p, j) { var y = 28 + j * 33; T2.txt("bt" + j, 401, y, p[0], { class: "pv-t pv-mini" }); T2.txt("bv" + j, 581, y, mil(p[1]) + " kg·m", { class: "pv-t pv-mini", "text-anchor": "end" }); T2.ret("bf" + j, 401, y + 5, 180, 12, { fill: "rgba(74,51,32,.18)", rx: 2 }); T2.ret("bm" + j, 401, y + 5, 180 * p[1] / mx, 12, { fill: p[2], rx: 2 }); }); T2.fim(); ult = o.e;
    });
    m.aoMudar(function () {
      var o = conta(); m.placar([["Momento do peso", mil(o.P) + " × " + fmt(o.a, 1) + " = " + mil(o.M1) + " kg·m"], ["Momento das pessoas", 70 * o.n + " × " + fmt(o.b, 1) + " = " + mil(o.M2) + " kg·m"], ["Para subir " + fmt(o.sobe * 100, 0) + " cm, a ponta desce", fmt(o.desce * 100, 0) + " cm"]]);
      if (o.e > 0) m.diz("ok", "Subiu " + fmt(o.sobe * 100, 0) + " cm" + (o.sobe < 0.15 ? ", só isso: a alavanca troca força por caminho." : "!"));
      else if (o.e < 0) m.diz("neutro", "O peso ainda ganha. Traga o apoio para perto dele, use uma viga maior ou chame mais gente.");
      else m.diz("ok", "Parada no ar: os dois momentos são iguais.");
      if (o.P === 1000 && o.n === 1 && o.e > 0) m.estrela(0, "Uma pessoa de 70 kg ergueu 1 tonelada. Arquimedes pedia só um ponto de apoio para mover o mundo.");
      if (o.P >= 3000 && o.n <= 2 && o.e > 0) m.estrela(1, "Três toneladas de bronze no ar! Viga comprida, apoio colado no peso.");
      if (o.e === 0) m.estrela(2, "Equilíbrio exato: é assim que uma balança funciona.");
    });
  }

  V.registrar({ "3.1": simTrelica, "3.2": simGelo, "3.4": simBalista, "3.6": simAlavanca });
})();
