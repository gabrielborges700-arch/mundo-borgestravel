/**
 * vivos/ilha.js — Ilha Amaldiçoada
 * E.7 Monte Sua Ponte: a ponte é desenhada com as peças escolhidas (do fundo do rio ao tabuleiro)
 * e passa por três julgamentos. Cada peça amaldiçoada cai do jeito que a obra de verdade caiu.
 */
(function () {
  "use strict";
  var V = window.PV; if (!V) return;
  var lim = V.limitar, n1 = V.n1, U = V.util;
  var GRUPOS = [
    { k: "fundacao", rotulo: "1. Fundação", opcoes: [
      { v: "rocha", texto: "Estacas até a rocha firme" },
      { v: "rasa", texto: "Base rasa em solo mole", erro: "E.5", fase: 1, colapso: "A fundação rasa afunda mais de um lado e a ponte entorta até tombar! A Torre de Pisa começou a inclinar pelo mesmo motivo, ainda durante a obra, e chegou a correr risco de cair, até que, por volta do ano 2000, engenheiros tiraram terra de baixo do lado mais alto para endireitá-la um pouquinho." },
      { v: "topo", texto: "Topo pesado, base leve", erro: "E.6", fase: 1, colapso: "O centro de gravidade lá no alto vira a ponte na primeira carga: o destino do navio Vasa!" }] },
    { k: "estrutura", rotulo: "2. Estrutura", opcoes: [
      { v: "boa", texto: "Treliça calculada com folga de segurança" },
      { v: "flamba", texto: "Barras comprimidas com travamento interno economizado", erro: "E.2", fase: 2, colapso: "As barras comprimidas flambam com o peso das carroças, o mesmo erro da Ponte de Quebec! Só que lá, em 1907, nem precisou de carroça: a ponte ainda estava em obra e desabou com o próprio peso, que era bem maior do que a conta dizia." },
      { v: "junta", texto: "Tirante duplo improvisado", erro: "E.3", fase: 2, colapso: "A junta improvisada carrega o dobro do previsto e rompe: o erro fatal do Hyatt Regency!" }] },
    { k: "tabuleiro", rotulo: "3. Tabuleiro", opcoes: [
      { v: "caixa", texto: "Tabuleiro rígido e aerodinâmico" },
      { v: "lamina", texto: "Lâmina fina e flexível", erro: "E.1", fase: 3, colapso: "Um vento de uns 68 km/h, forte mas nada fora do comum, fez o tabuleiro dançar em torção até romper: a Gertie Galopante renasceu! A culpa não foi da força do vento. Foi do formato da ponte." },
      { v: "bamba", texto: "Passarela leve sem amortecedores", erro: "E.4", fase: 3, colapso: "A multidão entra no ritmo do balanço, e quanto mais ela acompanha, mais a passarela balança: a Ponte Bamba de Londres! Ela fechou dois dias depois da inauguração e só reabriu quase dois anos depois, cheia de amortecedores." }] },
  ];
  var FASES = ["os pedestres atravessam", "as carroças pesadas passam", "a tempestade castiga o vão"];

  function simPonte(painel) {
    var m = V.cena(painel, {
      id: "E.7", alt: 320, fundo: ["margem", -34, 300],
      prancha: ["VII", "Da ponte que redime a Ilha"],
      intro: "Escolha <strong>uma peça de cada grupo</strong> e veja a ponte nascer, do fundo do rio ao tabuleiro. Depois teste contra três julgamentos: pedestres, carroças pesadas e tempestade. " +
        "Seis peças são amaldiçoadas, e cada uma cai do jeito que a obra de verdade caiu.",
      missao: "erga uma ponte que resista aos três julgamentos.",
      estrelas: ["veja três quedas diferentes", "descubra as seis quedas da Ilha"],
      nota: "As histórias são reais e estão nas crônicas da Ilha. A cena é uma caricatura: o tamanho dos estragos e o tempo que levam foram apertados para caber em poucos segundos.",
    });
    var esc = {}, tst = null, fim = null, quedas = {}, NS = "http://www.w3.org/2000/svg";
    GRUPOS.forEach(function (g) {
      var c = document.createElement("div"); c.className = "sr-escolha pv-pecas"; c.setAttribute("role", "group"); c.setAttribute("aria-label", g.rotulo); c.innerHTML = '<span class="sr-escolha-rotulo">' + g.rotulo + "</span>"; m.controles.appendChild(c);
      g.opcoes.forEach(function (o) { var b = document.createElement("button"); b.type = "button"; b.className = "sr-opcao"; b.id = "ponte-" + o.v; b.textContent = o.texto; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function () { esc[g.k] = o; tst = fim = null; c.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); m.som(g.k === "fundacao" ? "pedra" : g.k === "estrutura" ? "ferro" : "madeira"); s["n" + g.k] = m.parado() ? 0 : 1; }); c.appendChild(b); });
    });
    var s = {}, T0 = m.tela(), T = m.tela(), pos = m.particulas(), T2 = m.tela();
    var bt = m.acao({ id: "ponte-testar", rotulo: "Escolha as 3 peças para testar" }, function () { tst = { f: 1, t: 0 }; fim = null; if (m.parado()) { var r = ruim(); fim = r || "ok"; tst.f = r ? r.fase : 3; tst.t = 1; } m.som(m.parado() ? "acerto" : "madeira"); mudou(); });
    var rl = m.acao({ id: "ponte-reler", rotulo: "Reler a crônica" }, function () { if (fim && fim.erro && typeof abrirModalRunaNegra === "function") abrirModalRunaNegra(fim.erro); });
    function ruim() { var p = null; GRUPOS.forEach(function (g) { var o = esc[g.k]; if (o && o.erro && (!p || o.fase < p.fase)) p = o; }); return p; }
    function mudou() { diga(); m.acordar(); }
    var YD = 128, YA = 186, YM = 232, YR = 272, PXS = [205, 395], XA = 48, XB = 552;
    m.laco(function (t, dt, par) {
      var tudo = GRUPOS.every(function (g) { return esc[g.k]; }), r = tst ? ruim() : null, F = esc.fundacao && esc.fundacao.v, E = esc.estrutura && esc.estrutura.v, D = esc.tabuleiro && esc.tabuleiro.v;
      ["fundacao", "estrutura", "tabuleiro"].forEach(function (k) { s["n" + k] = Math.max(0, (s["n" + k] || 0) - dt * 2.4); });
      if (tst && !fim) { tst.t += dt / 3.4; if (r && r.fase === tst.f && tst.t > 0.42) { fim = r; s.q = 0; m.som(r.erro === "E.4" || r.erro === "E.1" ? "vento" : "estalo"); mudou(); } else if (tst.t >= 1) { if (tst.f >= 3) { fim = "ok"; m.som("acerto"); mudou(); } else { tst.f++; tst.t = 0; m.som(tst.f === 2 ? "carroca" : "vento"); mudou(); } } }
      var cai = fim && fim.erro ? fim.erro : null; if (!cai) s.q = 0; else if (par) s.q = 1; else { var antes = s.q; s.q = Math.min(1, s.q + dt / (cai === "E.1" || cai === "E.4" ? 3.2 : 1.3)); if (antes < 0.72 && s.q >= 0.72 && cai !== "E.4") { m.som("queda"); pos.jogar({ x: 300, y: YA, n: 44, lx: 230, vy: -190, abre: 2.4, g: 300, vida: 1.1, r: 4, cor: ["#d8ecf4", "#9cc6d8"], op: 0.8, chao: YA + 8 }); } }
      var q = s.q, q2 = q * q, temp = m.suave(s, "te", tst && tst.f === 3 ? 1 : 0, dt, 0.4) || s.te;
      // fundo: água, lama e rocha em corte
      T0.ini(); T0.ret("no", 0, 0, 600, 320, { fill: "#16202c", opacity: n1(s.te * 0.62) });
      T0.ret("ag", 0, YA, 600, YM - YA + 6, { fill: "#2f6f8c", opacity: 0.93 }); for (var i = 0; i < 16; i++) { var on = par ? 0 : Math.sin(t * (1.4 + s.te * 3) + i) * (2 + s.te * 4); T0.cam("on" + i, "M" + (i * 40 - 10) + " " + n1(YA + 2 + on) + "q10 " + n1(-4 - s.te * 6) + " 20 0t20 0", { fill: "none", stroke: "#d9eef5", "stroke-width": 1.8, opacity: 0.75 }); }
      T0.bloco("la", -4, YM, 608, YR - YM + 6, "reboco"); T0.ret("la2", 0, YM, 600, YR - YM + 6, { fill: "#5d4a2c", opacity: 0.72 }); T0.forma("ro", "M0 " + YR + "Q80 " + (YR - 7) + " 160 " + YR + "T330 " + (YR - 2) + "T600 " + (YR - 4) + "V320H0Z", "muro"); T0.txt("tl", 300, YM + 25, "lama mole", { "text-anchor": "middle" }); T0.txt("tr", 300, YR + 30, "rocha firme", { "text-anchor": "middle" });
      T0.forma("me", "M-4 " + (YD + 4) + "H" + XA + "L" + (XA + 16) + " " + (YR + 4) + "H-4Z", "pedra"); T0.forma("md", "M604 " + (YD + 4) + "H" + XB + "L" + (XB - 16) + " " + (YR + 4) + "H604Z", "pedra");
      if (s.te > 0.1 && !par) for (i = 0; i < 40; i++) { var rx = ((i * 97 + t * 420) % 720) - 60, ry = ((i * 53 + t * 620) % 260) - 20; T0.lin("ch" + i, rx, ry, rx - 7, ry + 15, "#cfe2ec", 1.1, { opacity: s.te * 0.55 }); } T0.fim();
      // como cada pilar e o tabuleiro se mexem
      var tre = tst && !fim && !par ? Math.sin(t * 26) * 0.5 : 0, af = [0, 0], gi = [0, 0];
      if (cai === "E.5") { af = [44 * q, 12 * q]; gi = [-9 * q, 4 * q]; } if (cai === "E.6") { gi = [62 * q2, 74 * q2]; af = [18 * q2, 18 * q2]; }
      function topo(i) { var a = gi[i] / 57.3, H = YM - YD - 12; return [PXS[i] + H * Math.sin(a), YM + af[i] - H * Math.cos(a)]; }
      var p0 = topo(0), p1 = topo(1), osc = par ? 0.9 : Math.sin(t * 5.2), amp = 0;
      if (tst && tst.f === 3 && D === "lamina") amp = cai === "E.1" ? 10 + 20 * Math.min(1, q * 1.5) : 9 * tst.t; if (tst && D === "bamba") amp = cai === "E.4" ? 14 + 8 * q : tst.f === 3 ? 11 * tst.t : tst.f === 1 ? 4 * tst.t : 0;
      var quebra = cai === "E.1" ? lim((q - 0.55) / 0.45, 0, 1) : cai === "E.2" ? q2 : cai === "E.3" ? q2 : 0;
      function y0(x) { var a = p0[1] - 12, b = p1[1] - 12, y; if (x < PXS[0]) y = YD + (a - YD) * (x - XA) / (PXS[0] - XA); else if (x < PXS[1]) y = a + (b - a) * (x - PXS[0]) / 190; else y = b + (YD - b) * (x - PXS[1]) / (XB - PXS[1]); return y; }
      function yD(x, lado) { var y = y0(x), v = (x - PXS[0]) / 190; if (D === "bamba" && amp) y += amp * 0.55 * osc * Math.sin((x - XA) / 504 * Math.PI * 4); if (D === "lamina" && amp) y += (lado || 0) * amp * osc * Math.sin((x - XA) / 504 * Math.PI * 2); if (D === "lamina" && !tst) y += 5 * Math.sin(lim(v, 0, 1) * Math.PI); if (quebra && v > 0 && v < 1) y += cai === "E.3" ? quebra * 78 * v : quebra * 84 * (v < 0.5 ? v * 2 : 2 - 2 * v); return y; }
      var qued = cai === "E.6" ? q2 : 0, cg = qued ? "translate(" + n1(60 * qued) + " " + n1(70 * qued) + ") rotate(" + n1(14 * qued) + " 300 " + YD + ")" : null;
      T.ini();
      // fundações e pilares
      [0, 1].forEach(function (i) {
        var x = PXS[i], pv = "translate(0 " + n1(af[i]) + ") rotate(" + n1(gi[i]) + " " + x + " " + YM + ")", ent = s.nfundacao * s.nfundacao, sobe = "translate(0 " + n1(ent * 60) + ") " + pv, o = 1 - ent * 0.7;
        if (!F) { T.ret("pf" + i, x - 13, YD + 12, 26, YM - YD, { fill: "#fff", "fill-opacity": 0.28, stroke: "#2d1a0c", "stroke-dasharray": "6 5", "stroke-width": 1.8 }); return; }
        if (F === "rocha") { [-14, 0, 14].forEach(function (d, j) { T.bloco("es" + i + j, x + d - 4, YM, 8, YR - YM + 12, "aco", { opacity: o }); }); T.bloco("bl" + i, x - 24, YM - 8, 48, 13, "concreto", { opacity: o }); T.bloco("pi" + i, x - 11, YD + 12, 22, YM - YD - 18, "concreto", { transform: sobe, opacity: o }); }
        if (F === "rasa") { T.bloco("bl" + i, x - 19, YM - 4, 38, 11, "concreto", { transform: sobe, opacity: o }); T.bloco("pi" + i, x - 11, YD + 12, 22, YM - YD - 14, "concreto", { transform: sobe, opacity: o }); }
        if (F === "topo") { T.bloco("bl" + i, x - 7, YM - 2, 14, 10, "madeirape", { transform: sobe, opacity: o }); T.bloco("pi" + i, x - 5, YD + 48, 10, YM - YD - 48, "madeirape", { transform: sobe, opacity: o }); T.bloco("tp" + i, x - 30, YD + 12, 60, 40, "pedra", { transform: sobe, opacity: o }); T.txt("tpt" + i, x, YD + 37, "pesado", { "text-anchor": "middle", transform: sobe, class: "pv-t pv-mini" }); }
      });
      // estrutura entre os apoios
      var esE = s.nestrutura * s.nestrutura, oE = 1 - esE, dyE = -esE * 90, h = 24, trE = (cg ? cg + " " : "") + "translate(0 " + n1(dyE) + ")", N = 14;
      if (!E) T.cam("ef", "M" + XA + " " + (YD + 10) + "H" + XB + "V" + (YD + 10 + h) + "H" + XA + "Z", { fill: "#fff", "fill-opacity": 0.14, stroke: "#2d1a0c", "stroke-dasharray": "6 5", "stroke-width": 1.6 });
      else for (i = 0; i < N; i++) {
        var xa = XA + 504 * i / N, xb = XA + 504 * (i + 1) / N, ya = yD(xa) + 9 + tre, yb = yD(xb) + 9 + tre, meio = Math.abs(i - 6.5) < 3, dobra = E === "flamba" ? (meio ? 1 : 0.25) * (cai === "E.2" ? 6 + 22 * Math.sqrt(q) : tst && tst.f === 2 ? 14 * tst.t : 0) * (i % 2 ? 1 : -1) : 0, cr = E === "boa" ? "#5a656d" : "#8a5b3a", g = E === "boa" ? 4.4 : 2.6, ex = { transform: trE, opacity: n1(oE), "stroke-linecap": "round" };
        var X0 = i / N, somb = { transform: trE, opacity: n1(oE), "stroke-linecap": "round" };
        if (E === "junta") { var sol = cai === "E.3" && xa > 260 && xa < 400 ? q2 * 40 : 0; T.lin("tb" + i, xa, ya + h, xb, yb + h, "#2d1a0c", 5, somb); T.lin("tc" + i, xa, ya + h, xb, yb + h, "#8f9aa2", 3, ex); T.lin("ta" + i, xa + 9, ya - 6, xa + 9, ya + h * 0.55, "#2f3a41", 2.4, ex); T.lin("tz" + i, xa + 17, ya + h * 0.45 + sol, xa + 17, ya + h + 6, "#2f3a41", 2.4, ex); T.ret("tn" + i, xa + 5, ya + h * 0.45 - 1, 16, 5, { fill: cai === "E.3" || (tst && tst.f === 2) ? "#d3342b" : "#c98a2b", stroke: "#2d1a0c", "stroke-width": 0.8, transform: trE, opacity: n1(oE) }); }
        else {
          T.cam("di" + i, i % 2 ? "M" + n1(xa) + " " + n1(ya + h) + "Q" + n1((xa + xb) / 2 + dobra) + " " + n1((ya + yb + h) / 2 + dobra * 0.4) + " " + n1(xb) + " " + n1(yb) : "M" + n1(xa) + " " + n1(ya) + "Q" + n1((xa + xb) / 2 + dobra) + " " + n1((ya + yb + h) / 2 + dobra * 0.4) + " " + n1(xb) + " " + n1(yb + h), { fill: "none", stroke: Math.abs(dobra) > 5 ? "#d3342b" : cr, "stroke-width": g, transform: trE, opacity: n1(oE), "stroke-linecap": "round" });
          if (E === "boa") { T.lin("dx" + i, xa, i % 2 ? ya : ya + h, xb, i % 2 ? yb + h : yb, "#7b8890", 2.2, ex); T.lin("ve" + i, xa, ya, xa, ya + h, cr, 3, ex); }
          T.lin("ci" + i, xa, ya + h, xb, yb + h, "#2b3238", g + 2.2, somb); T.lin("cj" + i, xa, ya + h, xb, yb + h, cr, g, ex);
        }
      }
      // tabuleiro: borda da frente e de trás, para se ver a torção
      var eT = s.ntabuleiro * s.ntabuleiro, trD = (cg ? cg + " " : "") + "translate(0 " + n1(-eT * 110) + ")", oT = n1(1 - eT);
      if (!D) T.ret("tf", XA, YD - 6, 504, 14, { fill: "#fff", "fill-opacity": 0.2, stroke: "#2d1a0c", "stroke-dasharray": "6 5", "stroke-width": 1.8 });
      else {
        var fr = [], tr = [], ba = [], esp = D === "caixa" ? 12 : D === "lamina" ? 3.5 : 5; for (i = 0; i <= 36; i++) { var x = XA - 4 + 512 * i / 36; fr.push([x, yD(x, 1) + tre]); tr.unshift([x, yD(x, -1) - 9 + tre]); ba.unshift([x + (D === "caixa" ? 0 : 0), yD(x, 1) + esp + tre]); }
        var rasga = quebra > 0.05 && cai === "E.1"; T.cam("tt", U.linha(fr.concat(tr)) + "Z", { fill: D === "bamba" ? "#c9b48a" : "#9d9a92", stroke: "#2d1a0c", "stroke-width": 1.2, transform: trD, opacity: oT }); T.forma("tl", U.linha(fr.concat(ba)) + "Z", D === "caixa" ? "concretofrio" : D === "lamina" ? "aco" : "madeira", { transform: trD, opacity: oT });
        if (D === "caixa") { T.cam("tab1", U.linha(ba.map(function (p) { return [p[0], p[1] - 3]; })), { fill: "none", stroke: "#fff", "stroke-width": 1.4, opacity: 0.6 * oT, transform: trD }); }
        if (D !== "lamina") { T.cam("co1", U.linha(tr.map(function (p) { return [p[0], p[1] - 11]; })), { fill: "none", stroke: "#4a3320", "stroke-width": 1.6, transform: trD, opacity: oT }); for (i = 0; i <= 18; i++) { x = XA + 504 * i / 18; T.lin("cp" + i, x, yD(x, -1) - 20, x, yD(x, -1) - 9, "#4a3320", 1.4, { transform: trD, opacity: oT }); } }
        if (rasga) T.cam("rg", "M292 " + n1(yD(292, 1) - 14) + "l10 9l-7 6l11 12", { fill: "none", stroke: "#1a0f08", "stroke-width": 4 });
      }
      // quem atravessa
      var f = tst ? tst.f : 0, u = tst ? (fim === "ok" ? 1.08 : tst.t) : 0;
      function anda(k, img, x, w, h, i) { if (x < -w || x > 640) { T.img(k, img, -200, 0, w, h); return; } var dentro = x > XA && x < XB, y = dentro ? yD(x) - 4 : YD + 3, pul = par || fim ? 0 : Math.abs(Math.sin(t * 7 + i)) * 2.4, cd = q && cai !== "E.4" && cai !== "E.5" && dentro ? lim((q - 0.35) * 1.6, 0, 1) : 0; if (cai === "E.6" || cai === "E.2" || cai === "E.3" || cai === "E.1") y += cd * 40; T.img(k, img, x - w / 2, y - h - pul, w, h, { opacity: n1(1 - lim(cd * 2 - 1, 0, 1)), transform: cai === "E.5" && dentro ? "rotate(" + n1(-6 * q) + " " + n1(x) + " " + n1(y) + ")" : D === "bamba" && amp ? "rotate(" + n1(osc * amp * 0.7) + " " + n1(x) + " " + n1(y) + ")" : null }); }
      for (i = 0; i < 6; i++) anda("ge" + i, "obr-g" + (i + 1), f === 1 || (f === 3 && D === "bamba") ? -110 + u * 640 + i * 27 : -300, 29, 35, i); for (i = 0; i < 2; i++) anda("ca" + i, "obr-carroca", f === 2 ? -30 + u * 620 - i * 104 + 60 : -300, 92, 44, i);
      T.fim(); pos.passo(dt);
      if (s.te > 0.3 && !par && Math.random() < 0.5) pos.jogar({ x: -5, y: 60 + Math.random() * 120, vx: 460, vy: 20, abre: 0.3, g: 0, vida: 1.5, r: 1.8, cor: ["#dfeaf0"], op: 0.6 });
      T2.ini(); // os três julgamentos, no alto
      ["Pedestres", "Carroças", "Tempestade"].forEach(function (n, i) { var ok = fim === "ok" || f > i + 1, at = f === i + 1, x = 14 + i * 122, ruimA = at && cai; T2.ret("j" + i, x, 12, 116, 26, { class: "pv-folha", rx: 5 }); T2.ret("jp" + i, x + 3, 32, 110 * (ok ? 1 : at ? lim(tst.t, 0, 1) : 0), 4, { fill: ruimA ? "#c62828" : "#3f8a4a" }); T2.txt("jt" + i, x + 58, 28, n + (ok ? " ✓" : ruimA ? " ✗" : ""), { "text-anchor": "middle", class: "pv-t pv-mini" + (ruimA ? " pv-perigo" : ok ? " pv-bom" : "") }); });
      if (cai) T2.txt("cl", 300, 72, cai === "E.4" ? "Interditada!" : "Colapso!", { "text-anchor": "middle", class: "pv-t pv-g pv-perigo" }); if (fim === "ok") T2.txt("cl", 300, 72, "A ponte resiste!", { "text-anchor": "middle", class: "pv-t pv-g pv-bom" }); T2.fim();
      return !!(tst && !fim) || undefined;
    });
    function diga() {
      var n = GRUPOS.filter(function (g) { return esc[g.k]; }).length; bt.disabled = n < 3 || !!(tst && !fim); bt.textContent = n < 3 ? "Escolha as 3 peças para testar" : tst && !fim ? "Testando…" : tst ? "Testar de novo" : "Testar a ponte!"; m.mostra(rl, !!(fim && fim.erro)); if (fim && fim.erro) rl.textContent = "Reler a crônica " + fim.erro;
      m.placar([["Peças escolhidas", n + " de 3"], ["Julgamento", !tst ? "ainda não começou" : fim === "ok" ? "venceu os três" : "nº " + tst.f + " de 3"], ["Quedas descobertas", Object.keys(quedas).length + (fim && fim.erro && !quedas[fim.erro] ? 1 : 0) + " de 6"]]);
      if (fim === "ok") { m.diz("ok", "A ponte resiste aos três julgamentos! A Ilha começa a se redimir: você construiu com a sabedoria de quem leu as quedas."); if (typeof concederConquistaPonte === "function") concederConquistaPonte(); m.estrela(0, "Rocha firme embaixo, treliça travada no meio e tabuleiro que não dança em cima. Cada peça responde a uma queda da história."); }
      else if (fim) { quedas[fim.erro] = 1; m.diz("perigo", fim.colapso); var k = Object.keys(quedas).length; if (k >= 3) m.estrela(1, "Três quedas, três motivos diferentes. Engenharia se aprende muito com o que caiu."); if (k >= 6) m.estrela(2, "As seis quedas da Ilha. Agora você sabe o que perguntar diante de qualquer ponte."); }
      else if (tst) m.diz("neutro", "Julgamento " + tst.f + ": " + FASES[tst.f - 1] + "…"); else m.diz("neutro", n < 3 ? "Monte de baixo para cima: fundação, estrutura e tabuleiro." : "Ponte pronta. Coragem: mande os pedestres.");
    }
    m.aoMudar(diga); diga();
  }
  V.registrar({ "E.7": simPonte });
})();
