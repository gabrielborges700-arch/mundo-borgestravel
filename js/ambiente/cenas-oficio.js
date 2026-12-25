/**
 * cenas-oficio.js — O ARAUTO NA MURALHA E OS DESENHOS DAS SIMULAÇÕES DA TORRE (visual novo)
 *
 * 1. Junta a faixa "arauto" às do cenas-salas.js (cenasReino.faixa). Quem a põe no lugar é o pintura.js.
 * 2. window.cenasTorre desenha as simulações da Torre das Eras (torre-eras.js chama a cada mudança):
 *      onda(torre, forca, resultado, altura)     a torre de pé, tombada ou com os blocos escorregando
 *      tanque(fluido, h, r, t, razao)            o corte do tanque: altura, raio e chapa seguem os controles
 *      fundoCorrente(virar) e camadas(virar, pontos)   os pilares, os elos e as pedras do arco
 *    As contas ficam no torre-eras.js; aqui só se desenha o resultado. Sem este arquivo, só falta o desenho.
 */
(function () {
  "use strict";
  var C = window.cenasReino;
  if (!C || !C.pecas) return;
  var P = C.pecas, n = P.n, deg = P.deg, halo = P.halo, D = "#2b1710";
  function u(id) { return "url(#" + id + ")"; }
  function tijolos(x, y, w, h, fiada, larg) {
    var d = ""; for (var j = 0, yy = y; yy < y + h; yy += fiada, j++) { d += "M" + x + " " + n(yy) + "h" + w; for (var xx = x + (j % 2) * larg / 2; xx < x + w; xx += larg) d += "M" + n(xx) + " " + n(yy) + "v" + fiada; }
    return d;
  }

  // ---------- 1. O arauto ----------
  function arauto() {
    var k = C.novoId(), r = P.sorteio(41), i, s;
    s = '<svg class="cn-faixa cn-faixa-arauto" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' +
      deg(k + "c", [[0, "#4f86b8"], [0.55, "#f3b98a"], [1, "#ffe6b0"]]) + halo(k + "s", [[0, "#fff6d0"], [0.18, "#ffe9a8", 0.9], [1, "#ffd27a", 0]]) + deg(k + "m", [[0, "#b9a489"], [1, "#77614d"]]) +
      deg(k + "o", [[0, "#fff0b4"], [0.45, "#d9a236"], [1, "#8a5a14"]]) + '</defs><rect width="1200" height="300" fill="' + u(k + "c") + '"/>';
    var raios = ""; for (i = 0; i < 20; i++) { var a = Math.PI * (1 + i / 20), b = a + 0.075; raios += "M600 190L" + n(600 + Math.cos(a) * 800) + " " + n(190 + Math.sin(a) * 800) + "L" + n(600 + Math.cos(b) * 800) + " " + n(190 + Math.sin(b) * 800) + "z"; }
    s += '<path fill="#fff3c8" opacity=".28" d="' + raios + '"/><circle cx="600" cy="190" r="270" fill="' + u(k + "s") + '"/>';
    s += '<g class="cn-nuvens">' + P.nuvem(40, 90, 320, "#fff4e2", 0.85) + P.nuvem(860, 70, 340, "#fff4e2", 0.85) + P.nuvem(330, 46, 170, "#fff4e2", 0.6) + "</g>";
    // reino ao longe
    s += '<path fill="#8a7fa6" opacity=".55" d="M0 214l90-60 70 40 110-84 120 90 90-46 120 60 130-70 100 52 140-92 120 80 110-54V300H0z"/><path fill="#6c7f6a" opacity=".85" d="M0 232q200-44 420-12t420-8 360-4v92H0z"/>';
    var casas = [[60, 1], [150, 0.8], [980, 0.9], [1080, 1.05], [900, 0.7], [250, 0.7]];
    casas.forEach(function (c, q) { var e = c[1] * 62; s += '<path fill="#f3dfb4" stroke="' + D + '" stroke-width="1.6" d="M' + c[0] + " 236v" + n(-e * 0.6) + "h" + n(e) + "v" + n(e * 0.6) + 'z"/><path fill="' + ["#a33a2a", "#7a4a86", "#3f6f86"][q % 3] + '" stroke="' + D + '" stroke-width="1.6" d="M' + n(c[0] - 8) + " " + n(236 - e * 0.6) + "l" + n(e / 2 + 8) + " " + n(-e * 0.55) + "l" + n(e / 2 + 8) + " " + n(e * 0.55) + 'z"/><path fill="#5a3a1c" d="M' + n(c[0] + e * 0.4) + " 236v-16h" + n(e * 0.2) + 'v16z"/>'; });
    // bandeirolas
    [[-20, 20, 470, 78], [730, 78, 1220, 20]].forEach(function (l, q) {
      var mx = (l[0] + l[2]) / 2, my = Math.max(l[1], l[3]) + 40; s += '<path fill="none" stroke="' + D + '" stroke-width="2" d="M' + l[0] + " " + l[1] + "Q" + mx + " " + my + " " + l[2] + " " + l[3] + '"/>';
      for (i = 1; i < 11; i++) { var t = i / 11, x = (1 - t) * (1 - t) * l[0] + 2 * t * (1 - t) * mx + t * t * l[2], y = (1 - t) * (1 - t) * l[1] + 2 * t * (1 - t) * my + t * t * l[3]; s += '<path fill="' + ["#b23a34", "#e0b23c", "#2f5d9c", "#f6ead0"][(i + q) % 4] + '" stroke="' + D + '" stroke-width="1.3" d="M' + n(x - 13) + " " + n(y - 1) + "h26l-13 27z" + '"/>'; }
    });
    // muralha
    s += '<path fill="' + u(k + "m") + '" stroke="' + D + '" stroke-width="2" d="M-6 306V244h34v-22h52v22h52v-22h52v22h52v-22h52v22h52v-22h52v22h40V230h332v14h40v-22h52v22h52v-22h52v22h52v-22h52v22h52v-22h52v22h40v62z"/><path stroke="' + D + '" stroke-opacity=".3" stroke-width="1.6" d="' + tijolos(0, 256, 1200, 44, 16, 46) + '"/><path stroke="#f3e2c0" stroke-opacity=".6" stroke-width="3" d="M434 233h332"/>';
    // estandartes dos dois lados
    [476, 724].forEach(function (x) { s += '<path stroke="#6b4423" stroke-width="7" d="M' + x + ' 232V60"/><path stroke="#a5713f" stroke-width="2" d="M' + (x - 1.5) + ' 232V60"/><circle cx="' + x + '" cy="56" r="7" fill="' + u(k + "o") + '" stroke="' + D + '" stroke-width="1.5"/><g class="cn-balanca"><path fill="#7a1f1f" stroke="' + D + '" stroke-width="1.8" d="M' + (x - 30) + " 72h60v88l-30-20-30 20z" + '"/><path fill="none" stroke="#e0b23c" stroke-width="3" d="M' + (x - 24) + " 78h48v70l-24-16-24 16z" + '"/><path fill="none" stroke="#f6dd8c" stroke-width="4" stroke-linejoin="round" d="M' + (x - 13) + " 122v-14a13 14 0 0 1 26 0v14M" + (x - 18) + ' 124h36"/></g>'; });
    // o arauto, com a trombeta
    s += '<g stroke="' + D + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path fill="#2f5d9c" d="M560 236q-4-44 14-74h40q18 30 14 74z"/><path fill="#234a80" stroke="none" d="M604 163h10q18 30 14 72h-16q4-40-8-72z"/><path fill="#e0b23c" d="M584 162h20l6 74h-32z"/><path fill="none" stroke="#7a1f1f" stroke-width="3" d="M586 206v-8a8 9 0 0 1 16 0v8M583 207h22"/><path fill="#7a1f1f" d="M560 214q34 9 70 0v9q-36 9-70 0z"/>' +
      '<path fill="#e0ad80" d="M586 152h16v14q-8 6-16 0z"/><path fill="#efc39a" d="M576 128q0-20 18-20t18 20v8q-1 18-18 20-17-2-18-20z"/><path fill="#8a4a20" d="M574 134q-4-30 20-30t20 30q-4-8-6-16-10 6-26 2-4 6-8 14z"/><path fill="#b23a34" d="M568 112q2-26 28-26 24 0 26 24-26 8-54 2z"/><path fill="#fffaf0" d="M614 96q22-34 44-24-6 24-40 30z"/><path fill="none" stroke-width="1.4" d="M620 98q16-16 30-20"/><path fill="#f6dd8c" d="M566 110q26 8 58-2l1 8q-30 10-59 2z"/>' +
      '<g fill="' + D + '" stroke="none"><ellipse cx="596" cy="131" rx="2.2" ry="2.8"/><ellipse cx="608" cy="130" rx="2" ry="2.8"/></g><ellipse cx="606" cy="140" rx="5" ry="3.5" fill="#d9694f" stroke="none" opacity=".5"/>' +
      '<path fill="' + u(k + "o") + '" d="M610 142l112-34 8-3q14-10 26-24l8 46q-16-4-30-6l-8 1-114 28q-5-4-2-8z"/><path fill="#8a5a14" d="M757 81q8 20 7 46-9-3-13-22-2-16 6-24z"/>' +
      '<g class="cn-pano"><path fill="#7a1f1f" d="M636 140l70-20 4 62-18-8-14 20-16-12-18 16z"/><path fill="none" stroke="#e0b23c" stroke-width="2.5" d="M643 146l57-17 3 42"/><path fill="none" stroke="#f6dd8c" stroke-width="3.5" d="M660 172l-1-12a12 13 0 0 1 24-6l1 12M655 174l34-9"/></g>' +
      '<path fill="#2f5d9c" d="M612 168q22 4 34-22l12 6q-8 38-42 40z"/><path fill="#efc39a" d="M644 150q-4-9 4-12l12-3q6 4 3 10l-9 9q-6 2-10-4z"/><path fill="#2f5d9c" d="M572 168q-16 14-12 38l22 10 6-10-14-10q0-10 8-18z"/><path fill="#efc39a" d="M580 204q8-4 14 3l4 9q-8 6-16 1z"/><path fill="#fbf0d2" d="M584 210l34 4v16l-34-4z"/><path stroke="#8b6a3d" stroke-width="1.6" d="M590 217l22 3M590 222l18 2"/></g>';
    // ondas do som
    s += '<g fill="none" stroke="#fff6d0" stroke-width="4.5" stroke-linecap="round"><path class="cn-faisca" d="M782 78q12 20 9 44"/><path class="cn-faisca cn-faisca-2" d="M802 66q18 30 13 64"/><path class="cn-faisca cn-faisca-3" d="M822 54q24 40 17 84"/></g>';
    // pombas com cartas
    [[250, 110, 1], [330, 150, 0.7], [930, 128, 0.9], [1010, 96, 0.65]].forEach(function (p) { s += '<g class="cn-pedra-voo"><g transform="translate(' + p[0] + " " + p[1] + ") scale(" + p[2] + ')" fill="#fffaf0" stroke="' + D + '" stroke-width="1.8" stroke-linejoin="round"><path d="M-30 6q12-10 30-6 10-6 20-2l8 4-9 2q-6 14-26 12-8-1-23-10z"/><path d="M-6 0q-14-26-2-34 14 8 18 34z"/><path d="M4 0q6-26 22-28-2 18-12 30z"/><path fill="#f3dfb4" d="M20 10l16 4-3 11-16-4z"/></g></g>'; });
    return s + "</svg>";
  }
  if (C.faixa) { var antes = C.faixa; C.faixa = function (nome) { return nome === "arauto" ? arauto() : antes(nome); }; }

  // ---------- 2. As simulações da Torre ----------
  function quadro(alt, legenda, defs) { return '<svg class="torre-svg-sim torre-cena-sim" viewBox="0 ' + (230 - alt) + " 480 " + alt + '" role="img" aria-label="' + legenda + '"><defs>' + defs + "</defs>"; }
  function seta(x1, y1, x2, y2, cor, g) {
    var a = Math.atan2(y2 - y1, x2 - x1), p = function (d, l) { return n(x2 - Math.cos(a) * d + Math.sin(a) * l) + " " + n(y2 - Math.sin(a) * d - Math.cos(a) * l); };
    return '<path fill="' + cor + '" stroke="#fffaf0" stroke-width="1.2" stroke-linejoin="round" d="M' + n(x1 + Math.sin(a) * g / 2) + " " + n(y1 - Math.cos(a) * g / 2) + "L" + p(g * 2.2, g / 2) + "L" + p(g * 2.2, g * 1.4) + "L" + x2 + " " + y2 + "L" + p(g * 2.2, -g * 1.4) + "L" + p(g * 2.2, -g / 2) + "L" + n(x1 - Math.sin(a) * g / 2) + " " + n(y1 + Math.cos(a) * g / 2) + 'z"/>';
  }
  function letra(x, y, t, cor, lado) { return '<text class="ts-cota" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (lado || "middle") + '" fill="' + (cor || "#2b1710") + '">' + t + "</text>"; }

  // m: resultado de avaliarOnda. A altura da onda e a seta crescem com a força
  function onda(t, f, m, altura) {
    var k = C.novoId(), chao = 196, e = 128 / altura, w = t.base * e, cx = 292, x0 = cx - w / 2, h = 128, forca = Math.min(1, f / 3000);
    var cai = m.fsTomb < 1, escorrega = !cai && m.fsDesl < 1, madeira = t.id === "madeira", i, s, corpo = "", fiadas = 9, hf = (h - 22) / fiadas;
    s = quadro(230, (cai ? "A onda derruba a torre" : escorrega ? "A onda empurra os blocos de cima da torre" : "A torre aguenta a onda"),
      deg(k + "c", cai || escorrega ? [[0, "#33425e"], [1, "#8b93a0"]] : [[0, "#5d8fb4"], [1, "#f0d7a8"]]) + deg(k + "m", [[0, "#2f7f94"], [1, "#0f3a4c"]]) + deg(k + "p", madeira ? [[0, "#c48a4c"], [0.5, "#a4683a"], [1, "#6b3d1c"]] : [[0, "#e9dfca"], [0.5, "#c9bba0"], [1, "#8d7d66"]], 'x1="0" y1="0" x2="1" y2="0"') + deg(k + "o", [[0, "#8fd0d2"], [1, "#1f6a80"]]) + halo(k + "l", [[0, "#fff4c0", 0.95], [1, "#ffd56b", 0]]));
    s += '<rect width="480" height="230" fill="' + u(k + "c") + '"/>' + P.nuvem(20, 40, 150, cai || escorrega ? "#6a748a" : "#fff4e2", 0.85) + P.nuvem(330, 28, 130, cai || escorrega ? "#5a647a" : "#fff4e2", 0.8);
    s += '<path fill="' + u(k + "m") + '" d="M0 176q30-8 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0v60H0z"/>';
    // rocha
    s += '<path fill="#5a5148" stroke="' + D + '" stroke-width="1.8" d="M206 214l14-14 18-5h112l26 8 22 14v20H196z"/><path fill="#7d7264" d="M222 201l18-4h108l14 5-30 3-40-2-34 3z"/>';
    // torre em fiadas: cada uma pode andar (blocos soltos escorregam, travados não)
    for (i = 0; i < fiadas; i++) {
      var y = chao - (i + 1) * hf, enc = (i / fiadas) * w * 0.17, a = x0 + enc, b = w - enc * 2, enc2 = ((i + 1) / fiadas) * w * 0.17, dx = escorrega && i >= 5 ? 9 + (i - 5) * 2.2 : 0;
      corpo += '<g transform="translate(' + n(dx) + ' 0)"><path fill="' + u(k + "p") + '" stroke="' + D + '" stroke-width="1.3" d="M' + n(a) + " " + n(y + hf) + "L" + n(x0 + enc2) + " " + n(y) + "H" + n(x0 + w - enc2) + "L" + n(a + b) + " " + n(y + hf) + 'z"/>';
      if (madeira) corpo += '<path stroke="' + D + '" stroke-opacity=".45" stroke-width="1" d="M' + n(a + b * 0.25) + " " + n(y) + "v" + n(hf) + "M" + n(a + b * 0.5) + " " + n(y) + "v" + n(hf) + "M" + n(a + b * 0.75) + " " + n(y) + "v" + n(hf) + '"/>';
      else if (t.travada) corpo += '<path fill="none" stroke="' + D + '" stroke-opacity=".6" stroke-width="1.1" d="M' + n(a + b * (i % 2 ? 0.36 : 0.62)) + " " + n(y + hf) + "l-3.5-" + n(hf / 2) + "h7l-3.5-" + n(hf / 2) + '"/>';
      else corpo += '<path stroke="' + D + '" stroke-opacity=".5" stroke-width="1" d="M' + n(a + b * (i % 2 ? 0.33 : 0.6)) + " " + n(y) + "v" + n(hf) + '"/>';
      corpo += "</g>";
    }
    var topo = chao - fiadas * hf, dt = escorrega ? 17 : 0, wt = w * 0.66, tx = cx - wt / 2 + dt;
    corpo += '<g stroke="' + D + '" stroke-width="1.3">' + (cai ? "" : '<circle cx="' + n(cx + dt) + '" cy="' + n(topo - 9) + '" r="34" fill="' + u(k + "l") + '" stroke="none"/>') + '<path fill="#7a1f1f" d="M' + n(tx - 4) + " " + n(topo) + "h" + n(wt + 8) + 'v-4h-' + n(wt + 8) + 'z"/><path fill="#ffe38a" d="M' + n(tx + 3) + " " + n(topo - 4) + "h" + n(wt - 6) + "v-13h-" + n(wt - 6) + 'z"/><path d="M' + n(cx + dt) + " " + n(topo - 4) + 'v-13"/><path fill="#7a1f1f" d="M' + n(tx) + " " + n(topo - 17) + "h" + n(wt) + "l-" + n(wt / 2) + "-10z" + '"/></g>';
    s += '<g transform="' + (cai ? "rotate(27 " + n(x0 + w) + " " + chao + ")" : "") + '">' + corpo + "</g>";
    // onda: cresce com a força e quebra na torre
    var ho = 26 + forca * 96, yo = 190 - ho;
    s += '<path fill="' + u(k + "o") + '" stroke="#0f3a4c" stroke-width="1.8" stroke-linejoin="round" d="M-6 236V' + n(190 - ho * 0.25) + "Q70 " + n(190 - ho * 0.35) + " 120 " + n(yo + 12) + "Q160 " + n(yo - 14) + " " + n(x0 - 22) + " " + n(yo + 4) + "q14 4 12 " + n(ho * 0.24) + "q-14-" + n(ho * 0.16) + "-34-" + n(ho * 0.08) + "q-26 14-18 " + n(ho * 0.42) + "q8 " + n(ho * 0.3) + " 34 " + n(ho * 0.34) + 'V236z"/>';
    s += '<g fill="none" stroke="#eafaf8" stroke-width="3.2" stroke-linecap="round"><path d="M124 ' + n(yo + 13) + "Q164 " + n(yo - 9) + " " + n(x0 - 24) + " " + n(yo + 8) + '"/><path stroke-opacity=".6" stroke-width="2" d="M60 ' + n(196 - ho * 0.2) + "q50-6 86-" + n(ho * 0.5) + "M30 " + n(206 - ho * 0.1) + "q80-4 126-" + n(ho * 0.3) + '"/></g><g fill="#f4fdfb" stroke="#0f3a4c" stroke-opacity=".35">';
    for (i = 0; i < 6 + forca * 10; i++) { var r = P.sorteio(i + 7), px = x0 - 26 + r() * 34, py = yo - 10 + r() * ho * 0.5; s += '<circle cx="' + n(px) + '" cy="' + n(py) + '" r="' + n(1.8 + r() * 3.4) + '"/>'; }
    s += '</g><path fill="#8fd0d2" stroke="#0f3a4c" stroke-width="1.6" d="M-6 214q24-10 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0v24H-6z"/><path fill="none" stroke="#eafaf8" stroke-width="2.4" d="M-6 217q24-10 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0"/>';
    // as duas forças da conta: a onda na altura do braço e o peso no meio da base
    var yb = chao - m.braco * e, L = 26 + forca * 70;
    s += seta(x0 - 10 - L, yb, x0 - 8, yb, "#b23a34", 7) + letra(x0 - 14 - L, yb + 4.5, "onda", "#fffaf0", "end");
    if (!cai) s += seta(cx, 132, cx, 132 + 20 + Math.min(34, t.peso / 9000 * 34), "#2b1710", 6) + letra(x0 + w + 12, 160, "peso", "#2b1710", "start");
    return s + "</svg>";
  }

  // desenho em escala de verdade (7,2 px por metro); só a chapa está engrossada, para dar para ver
  function tanque(fluido, h, r, t, razao) {
    var k = C.novoId(), e = 7.2, chao = 190, cx = 250, w = 2 * r * e, hl = h * e, x0 = cx - w / 2, x1 = cx + w / 2, alto = hl + 14, esp = 2.5 + (t - 5) / 35 * 8, ruim = razao > 1, melaco = fluido === "melaco", i, s;
    s = quadro(178, "Corte do tanque com " + (melaco ? "melaço" : "água") + (ruim ? ", com a chapa rompendo perto do fundo" : ""), deg(k + "c", [[0, "#a9cfdc"], [1, "#f6e8c4"]]) + deg(k + "l", melaco ? [[0, "#8a4a1a"], [1, "#3a1a08"]] : [[0, "#7cc8dc"], [1, "#1f6a90"]]) + deg(k + "a", ruim ? [[0, "#8d9aa6"], [0.55, "#8d6a62"], [1, "#c23b34"]] : [[0, "#a9b4be"], [1, "#5d6a76"]]));
    s += '<rect width="480" height="230" fill="' + u(k + "c") + '"/><g fill="#c9b98f" opacity=".75"><path d="M0 190v-46h34v-22h30v30h26v-54h30v40h24v52zM480 190v-40h-26v-30h-34v18h-26v52z"/></g><path fill="#9a8a66" stroke="' + D + '" stroke-width="1.6" d="M-4 190H484V236H-4z"/><path fill="#b8a67c" d="M-4 191H484v6H-4z"/>';
    // uma pessoa de 1,75 m ao lado, para dar a escala
    var px = Math.max(18, x0 - 26);
    s += '<g transform="translate(' + n(px) + ' 190)" stroke="' + D + '" stroke-width=".9"><path fill="#7a1f1f" d="M-2.8 0v-8h5.6v8h-2v-4h-1.6v4z"/><circle cy="-10.4" r="2.3" fill="#efc39a"/><path fill="#e8b23c" d="M-2.8-11h5.6q-.4-2.8-2.8-2.8t-2.8 2.8z"/></g>';
    s += '<rect x="' + n(x0) + '" y="' + n(chao - hl) + '" width="' + n(w) + '" height="' + n(hl) + '" fill="' + u(k + "l") + '"/><path fill="none" stroke="' + (melaco ? "#e0a050" : "#eafaf8") + '" stroke-width="2.4" d="M' + n(x0) + " " + n(chao - hl) + "H" + n(x1) + '"/>';
    // pressão: cresce com a profundidade
    for (i = 1; i <= 5; i++) { var y = chao - hl + hl * i / 5 - 4, c = Math.min(w * 0.42, 5 + i * Math.min(6.5, hl / 12)); if (hl > 24 || i > 3) s += '<path stroke="#fffaf0" stroke-opacity=".85" stroke-width="1.8" stroke-linecap="round" fill="none" d="M' + n(x0 + 3 + c) + " " + n(y) + "H" + n(x0 + 3) + "l3.5-2.5m-3.5 2.5l3.5 2.5M" + n(x1 - 3 - c) + " " + n(y) + "H" + n(x1 - 3) + "l-3.5-2.5m3.5 2.5l-3.5 2.5" + '"/>'; }
    s += '<g stroke="' + D + '" stroke-width="1.3"><path fill="' + u(k + "a") + '" d="M' + n(x0) + " " + chao + "v" + n(-alto) + "h" + n(-esp) + "v" + n(alto) + "zM" + n(x1) + " " + chao + "v" + n(-alto) + "h" + n(esp) + "v" + n(alto) + 'z"/><path fill="#5d6a76" d="M' + n(x0 - esp - 4) + " " + chao + "h" + n(w + 2 * esp + 8) + "v6h" + n(-w - 2 * esp - 8) + 'z"/></g>';
    if (ruim) {
      s += '<g stroke="#5b0f18" stroke-width="1.8" fill="none" stroke-linejoin="round"><path d="M' + n(x0 - esp - 1) + " " + (chao - 16) + "l" + n(esp / 2 + 1) + " 5-2 4 " + n(esp / 2 + 1) + " 5M" + n(x1 + esp + 1) + " " + (chao - 16) + "l" + n(-esp / 2 - 1) + " 5 2 4 " + n(-esp / 2 - 1) + ' 5"/></g><g fill="' + (melaco ? "#5a2a10" : "#5fb4d0") + '" stroke="' + D + '" stroke-width="1.1"><path d="M' + n(x1 + esp) + " " + (chao - 12) + "q26-2 40 12h30q8 6-4 8h-70z" + '"/><path d="M' + n(x0 - esp) + " " + (chao - 12) + "q-22-2-32 12h-22q-8 6 4 8h54z" + '"/></g>';
    }
    // cotas
    var cy = chao + 15, hx = Math.min(454, x1 + esp + (ruim ? 84 : 16));
    s += '<path fill="none" stroke="' + D + '" stroke-width="1.3" d="M' + cx + " " + cy + "H" + n(x1) + "m0-4v8M" + cx + " " + (cy - 4) + "v8M" + n(hx) + " " + chao + "v" + n(-hl) + "m-4 0h8m-8 " + n(hl) + 'h8"/>' + letra((cx + x1) / 2, cy + 13, "raio") + letra(hx + 5, chao - hl / 2 + 4, "h", "", "start");
    return s + "</svg>";
  }

  // A Corrente Pendurada (quadro de 320 × 175; apoios em x = 30 e x = 290)
  function fundoCorrente(virar) {
    var k = C.novoId(), s = "<defs>" + deg(k + "c", [[0, virar ? "#a9cfdc" : "#e9dcc0"], [1, "#fbf3df"]]) + deg(k + "p", [[0, "#d8c8a8"], [1, "#8d7d66"]], 'x1="0" y1="0" x2="1" y2="0"') + '</defs><rect width="320" height="175" fill="' + u(k + "c") + '"/>';
    if (virar) return s + '<path fill="#b9c99a" d="M0 150q80-26 160-14t160-8v47H0z"/><path fill="#9cb07a" d="M0 160q100-14 200-4t120-4v23H0z"/><path fill="' + u(k + "p") + '" stroke="' + D + '" stroke-width="1.3" d="M6 150h36v26H6zM278 150h36v26h-36z"/><path stroke="' + D + '" stroke-opacity=".4" d="M6 158h36M6 167h36M18 150v8M30 158v9M278 158h36M278 167h36M290 150v8M302 158v9"/>';
    return s + '<path stroke="#8a6320" stroke-opacity=".16" stroke-width="1" d="' + tijolos(0, 0, 320, 175, 17, 40) + '"/><path fill="#a4683a" stroke="' + D + '" stroke-width="1.3" d="M8 24h16v151H8zM296 24h16v151h-16z"/><path stroke="' + D + '" stroke-opacity=".35" d="M13 30v140M19 26v140M301 30v140M307 26v140"/><path fill="#7a4726" stroke="' + D + '" stroke-width="1.3" d="M4 16h32v10H4zM284 16h32v10h-32z"/><path fill="none" stroke="#5d6a76" stroke-width="3" d="M30 24v6M290 24v6"/>';
  }
  function camadas(virar, pts) {
    return virar ? '<polyline class="ts-pedra-b" points="' + pts + '"/><polyline class="ts-pedra" points="' + pts + '"/><polyline class="ts-junta" points="' + pts + '"/>' : '<polyline class="ts-elo-b" points="' + pts + '"/><polyline class="ts-elo" points="' + pts + '"/>';
  }
  window.cenasTorre = { onda: onda, tanque: tanque, fundoCorrente: fundoCorrente, camadas: camadas };
})();
