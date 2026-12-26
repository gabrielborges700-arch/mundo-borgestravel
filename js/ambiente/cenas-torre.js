/**
 * ambiente/cenas-torre.js — AS SIMULAÇÕES DA TORRE DAS ERAS EM "QUASE FOTO"
 *
 * Troca os cenários desenhados do cenas-oficio.js por fotos de cenas em 3D (imagens/torre/ e imagens/cenas/):
 *   onda(torre, força, resultado, altura)  o mar calmo ou bravo, a onda que cresce com a força e a torre em cima da rocha
 *   tanque(fluido, h, r, t, razão)         o canteiro ao entardecer, com o tanque em corte e em escala
 *   fundoCorrente(virar) e camadas(...)    a oficina, para a corrente, e o vale, para o arco de pedra
 * As contas, as setas, as cotas e os textos são os mesmos de antes. Enquanto as fotos não chegam (ou se alguma
 * falhar), valem os desenhos do cenas-oficio.js. Para voltar a eles de vez, basta tirar este arquivo do index.html.
 */
(function () {
  "use strict";
  var C = window.cenasReino, antes = window.cenasTorre;
  if (!C || !antes || !C.novoId) return;
  var V = "?fr=49";
  function n(v) { return Math.round(v * 10) / 10; }
  function u(id) { return "url(#" + id + ")"; }
  var CONJUNTO = {
    onda: ["torre/mar-calmo", "torre/mar-bravo", "torre/onda", "torre/frente", "torre/rocha", "cenas/t-muro", "cenas/t-madeira"],
    tanque: ["cenas/canteiro-tarde", "cenas/t-aco", "cenas/t-rocha"],
    corrente: ["cenas/oficina", "cenas/vale", "cenas/t-muro", "cenas/t-madeira"],
  }, pronto = {};
  function src(f) { return "imagens/" + f + ".webp" + V; }
  // busca as fotos na primeira vez; quando todas chegam, pede para a simulação se redesenhar
  function tem(nome) {
    if (nome in pronto) return pronto[nome];
    pronto[nome] = false;
    Promise.all(CONJUNTO[nome].map(function (f) {
      return new Promise(function (ok, erro) { var i = new Image(); i.onload = ok; i.onerror = erro; i.src = src(f); });
    })).then(function () {
      pronto[nome] = true;
      var c = document.querySelector(".torre-sim-desenho") && document.querySelector('[data-onda], [data-tq], input[name="torre-corrente"]:checked');
      if (c) c.dispatchEvent(new Event(c.type === "range" ? "input" : "change", { bubbles: true }));
    }, function () {});
    return false;
  }
  function foto(f, x, y, w, h, mais) { return '<image href="' + src(f) + '" x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" preserveAspectRatio="none" ' + (mais || "") + "/>"; }
  function textura(id, f, w, h, cor, extra) { return '<pattern id="' + id + '" width="' + w + '" height="' + h + '" patternUnits="userSpaceOnUse"' + (extra || "") + '><rect width="' + w + '" height="' + h + '" fill="' + cor + '"/>' + foto(f, 0, 0, w, h) + "</pattern>"; }
  function deg(id, pts, eixo) { return '<linearGradient id="' + id + '" ' + (eixo || 'x1="0" y1="0" x2="0" y2="1"') + ">" + pts.map(function (p) { return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '" stop-opacity="' + (p[2] === undefined ? 1 : p[2]) + '"/>'; }).join("") + "</linearGradient>"; }
  function halo(id, pts) { return '<radialGradient id="' + id + '">' + pts.map(function (p) { return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '" stop-opacity="' + p[2] + '"/>'; }).join("") + "</radialGradient>"; }
  function quadro(alt, legenda, defs) { return '<svg class="torre-svg-sim torre-cena-sim torre-foto-sim" viewBox="0 ' + (230 - alt) + " 480 " + alt + '" role="img" aria-label="' + legenda + '"><defs>' + defs + "</defs>"; }
  function seta(x1, y1, x2, y2, cor, g) {
    var a = Math.atan2(y2 - y1, x2 - x1), p = function (d, l) { return n(x2 - Math.cos(a) * d + Math.sin(a) * l) + " " + n(y2 - Math.sin(a) * d - Math.cos(a) * l); };
    return '<path fill="' + cor + '" stroke="#fffaf0" stroke-width="1.4" stroke-linejoin="round" d="M' + n(x1 + Math.sin(a) * g / 2) + " " + n(y1 - Math.cos(a) * g / 2) + "L" + p(g * 2.2, g / 2) + "L" + p(g * 2.2, g * 1.4) + "L" + x2 + " " + y2 + "L" + p(g * 2.2, -g * 1.4) + "L" + p(g * 2.2, -g / 2) + "L" + n(x1 - Math.sin(a) * g / 2) + " " + n(y1 + Math.cos(a) * g / 2) + 'z"/>';
  }
  // texto claro com contorno escuro: lê bem em cima de qualquer foto
  function letra(x, y, t, lado) { return '<text class="ts-cota ts-clara" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (lado || "middle") + '">' + t + "</text>"; }

  // ---------- A onda contra a torre ----------
  function onda(t, f, m, altura) {
    if (!tem("onda")) return antes.onda(t, f, m, altura);
    var k = C.novoId(), chao = 196, e = 128 / altura, w = t.base * e, cx = 292, x0 = cx - w / 2, h = 128, forca = Math.min(1, f / 3000);
    var cai = m.fsTomb < 1, escorrega = !cai && m.fsDesl < 1, bravo = cai || escorrega, madeira = t.id === "madeira", i, fiadas = 9, hf = (h - 22) / fiadas, corpo = "";
    var s = quadro(230, (cai ? "A onda derruba a torre" : escorrega ? "A onda empurra os blocos de cima da torre" : "A torre aguenta a onda"),
      textura(k + "t", madeira ? "cenas/t-madeira" : "cenas/t-muro", madeira ? 60 : 78, madeira ? 26 : hf * 6.1, madeira ? "#a4683a" : "#bdae92", madeira ? ' patternTransform="rotate(90)"' : ' patternTransform="translate(0 ' + chao + ')"') +
      deg(k + "v", [[0, "#fff4dc", 0.38], [0.28, "#fff4dc", 0.08], [0.62, "#1a0e08", 0.22], [1, "#1a0e08", 0.62]], 'x1="0" y1="0" x2="1" y2="0"') + halo(k + "l", [[0, "#fff4c0", 0.95], [0.4, "#ffd56b", 0.35], [1, "#ffd56b", 0]]) +
      deg(k + "g", [[0, "#fff", 0], [0.24, "#fff", 1]]) + '<mask id="' + k + 'f" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="' + u(k + "g") + '"/></mask>' + deg(k + "h", [[0, "#fff", 0], [0.18, "#fff", 1], [0.9, "#fff", 1], [1, "#fff", 0]], 'x1="0" y1="0" x2="1" y2="0"') + '<mask id="' + k + 'o" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="' + u(k + "h") + '"/></mask>');
    s += foto(bravo ? "torre/mar-bravo" : "torre/mar-calmo", 0, 0, 480, 230) + foto("torre/rocha", 155, 171, 267, 80);
    for (i = 0; i < fiadas; i++) { // cada fiada anda sozinha: soltas escorregam, travadas não
      var y = chao - (i + 1) * hf, enc = (i / fiadas) * w * 0.17, a = x0 + enc, b = w - enc * 2, enc2 = ((i + 1) / fiadas) * w * 0.17, dx = escorrega && i >= 5 ? 9 + (i - 5) * 2.2 : 0;
      var forma = 'd="M' + n(a) + " " + n(y + hf) + "L" + n(x0 + enc2) + " " + n(y) + "H" + n(x0 + w - enc2) + "L" + n(a + b) + " " + n(y + hf) + 'z"/>';
      corpo += '<g transform="translate(' + n(dx) + ' 0)"><path fill="' + u(k + "t") + '" ' + forma + '<path fill="' + u(k + "v") + '" stroke="#1a0e08" stroke-opacity=".5" stroke-width=".9" ' + forma;
      if (t.travada) corpo += '<path fill="none" stroke="#1a0e08" stroke-opacity=".8" stroke-width="1.3" d="M' + n(a + b * (i % 2 ? 0.36 : 0.62)) + " " + n(y + hf) + "l-3.5-" + n(hf / 2) + "h7l-3.5-" + n(hf / 2) + '"/>';
      corpo += "</g>";
    }
    var topo = chao - fiadas * hf, dt = escorrega ? 17 : 0, wt = w * 0.66, tx = cx - wt / 2 + dt;
    corpo += (cai ? "" : '<circle cx="' + n(cx + dt) + '" cy="' + n(topo - 10) + '" r="40" fill="' + u(k + "l") + '"/>') + '<g stroke="#1a0e08" stroke-width="1"><path fill="#4a4038" d="M' + n(tx - 4) + " " + n(topo) + "h" + n(wt + 8) + "v-4h-" + n(wt + 8) + 'z"/><path fill="' + (cai ? "#6a5a40" : "#ffe9a0") + '" d="M' + n(tx + 3) + " " + n(topo - 4) + "h" + n(wt - 6) + "v-13h-" + n(wt - 6) + 'z"/><path d="M' + n(cx + dt) + " " + n(topo - 4) + "v-13M" + n(cx + dt - wt * 0.2) + " " + n(topo - 4) + "v-13M" + n(cx + dt + wt * 0.2) + " " + n(topo - 4) + 'v-13"/><path fill="#7a1f1f" d="M' + n(tx) + " " + n(topo - 17) + "h" + n(wt) + "l-" + n(wt / 2) + '-10z"/></g><path fill="' + u(k + "v") + '" d="M' + n(tx) + " " + n(topo - 17) + "h" + n(wt) + "l-" + n(wt / 2) + '-10z"/>';
    s += '<g transform="' + (cai ? "rotate(27 " + n(x0 + w) + " " + chao + ")" : "") + '">' + corpo + "</g>";
    // a onda: a crista sobe com a força, sempre passando da altura em que a conta põe o empurrão, e a ponta dela bate na torre
    var ho = 84 + forca * 44, lo = 300 + forca * 70, ao = ho * 1.31;
    s += foto("torre/onda", x0 - lo * 0.955, 206 - ho * 1.19, lo, ao, 'mask="' + u(k + "o") + '"');
    s += foto("torre/frente", 0, 196, 480, 44, 'mask="' + u(k + "f") + '"');
    // as duas forças da conta: a onda na altura do braço e o peso no meio da base
    var yb = chao - m.braco * e, L = 26 + forca * 70;
    s += seta(x0 - 10 - L, yb, x0 - 8, yb, "#b23a34", 7) + letra(x0 - 14 - L, yb + 4.5, "onda", "end");
    if (!cai) s += seta(cx, 128, cx, 128 + 22 + Math.min(36, t.peso / 9000 * 36), "#2b1710", 7) + letra(x0 + w + 10, 160, "peso", "start");
    return s + "</svg>";
  }

  // ---------- O tanque: em escala de verdade (7,2 px por metro); só a chapa está engrossada, para dar para ver ----------
  function tanque(fluido, h, r, t, razao) {
    if (!tem("tanque")) return antes.tanque(fluido, h, r, t, razao);
    var k = C.novoId(), e = 7.2, chao = 190, cx = 250, w = 2 * r * e, hl = h * e, x0 = cx - w / 2, x1 = cx + w / 2, alto = hl + 14, esp = 2.5 + (t - 5) / 35 * 8, ruim = razao > 1, melaco = fluido === "melaco", i;
    var s = quadro(178, "Corte do tanque com " + (melaco ? "melaço" : "água") + (ruim ? ", com a chapa rompendo perto do fundo" : ""),
      deg(k + "l", melaco ? [[0, "#a35c22", 0.96], [0.25, "#6b3410", 0.97], [1, "#2a1005", 0.98]] : [[0, "#8fdcea", 0.72], [0.4, "#3f9fc0", 0.8], [1, "#12507a", 0.92]]) + deg(k + "b", [[0, "#000", 0.42], [0.12, "#fff", 0.2], [0.3, "#fff", 0.03], [0.8, "#000", 0.04], [1, "#000", 0.42]], 'x1="0" y1="0" x2="1" y2="0"') +
      textura(k + "a", "cenas/t-aco", 46, 46, "#8d9aa6") + textura(k + "r", "cenas/t-rocha", 70, 70, "#4a4038") + deg(k + "q", ruim ? [[0, "#000", 0], [0.5, "#c23b34", 0.25], [1, "#d8231a", 0.85]] : [[0, "#fff", 0.18], [1, "#0a0e14", 0.35]]) + deg(k + "n", [[0, "#1a0e08", 0], [1, "#1a0e08", 0.65]]));
    s += '<rect y="50" width="480" height="180" fill="#d9c9ae"/>' + foto("cenas/canteiro-tarde", 0, -10, 480, 216) + '<rect y="50" width="480" height="140" fill="#fff6e4" opacity=".16"/><rect y="196" width="480" height="36" fill="' + u(k + "r") + '"/><rect y="190" width="480" height="42" fill="' + u(k + "n") + '"/>';
    // uma pessoa de 1,75 m ao lado, para dar a escala
    var px = Math.max(18, x0 - 26);
    s += '<g transform="translate(' + n(px) + ' 190)"><ellipse cx="2" cy="0" rx="7" ry="1.4" fill="#1a0e08" opacity=".4"/><g stroke="#1a0e08" stroke-width=".7"><path fill="#3d4a66" d="M-2.8 0v-5h5.6v5h-2v-3h-1.6v3z"/><path fill="#c8622a" d="M-3-4.600v-3.400q3-1 6 0v3.400z"/><circle cy="-10.200" r="2.200" fill="#c98b5e"/><path fill="#f2c13c" d="M-3-10.800h6q-.4-3-3-3t-3 3z"/></g></g>';
    s += '<ellipse cx="' + cx + '" cy="195" rx="' + n(w / 2 + esp + 12) + '" ry="4" fill="#0d0704" opacity=".45"/><rect x="' + n(x0) + '" y="' + n(chao - alto) + '" width="' + n(w) + '" height="' + n(alto) + '" fill="#1a1410" opacity=".32"/>';
    s += '<rect x="' + n(x0) + '" y="' + n(chao - hl) + '" width="' + n(w) + '" height="' + n(hl) + '" fill="' + u(k + "l") + '"/><rect x="' + n(x0) + '" y="' + n(chao - hl) + '" width="' + n(w) + '" height="' + n(hl) + '" fill="' + u(k + "b") + '"/><ellipse cx="' + cx + '" cy="' + n(chao - hl) + '" rx="' + n(w / 2) + '" ry="' + n(Math.min(4, w * 0.03 + 1)) + '" fill="' + (melaco ? "#c8823a" : "#c4f1f5") + '"/>';
    // pressão: cresce com a profundidade
    for (i = 1; i <= 5; i++) { var y = chao - hl + hl * i / 5 - 4, c = Math.min(w * 0.42, 5 + i * Math.min(6.5, hl / 12)); if (hl > 24 || i > 3) s += '<path stroke="#fffaf0" stroke-opacity=".95" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M' + n(x0 + 3 + c) + " " + n(y) + "H" + n(x0 + 3) + "l3.5-2.500m-3.500 2.500l3.500 2.500M" + n(x1 - 3 - c) + " " + n(y) + "H" + n(x1 - 3) + "l-3.500-2.500m3.500 2.500l-3.500 2.500" + '"/>'; }
    var chapas = "M" + n(x0) + " " + chao + "v" + n(-alto) + "h" + n(-esp) + "v" + n(alto) + "zM" + n(x1) + " " + chao + "v" + n(-alto) + "h" + n(esp) + "v" + n(alto) + "z";
    s += '<path fill="' + u(k + "a") + '" d="' + chapas + '"/><path fill="' + u(k + "q") + '" stroke="#12161c" stroke-width="1.1" d="' + chapas + '"/><path fill="' + u(k + "a") + '" stroke="#12161c" stroke-width="1.1" d="M' + n(x0 - esp - 4) + " " + chao + "h" + n(w + 2 * esp + 8) + "v6h" + n(-w - 2 * esp - 8) + 'z"/>';
    for (i = 1; i < 6; i++) { var yr = chao - alto * i / 6; s += '<g fill="#e6edf2" stroke="#12161c" stroke-width=".5"><circle cx="' + n(x0 - esp / 2) + '" cy="' + n(yr) + '" r="1.1"/><circle cx="' + n(x1 + esp / 2) + '" cy="' + n(yr) + '" r="1.1"/></g>'; }
    if (ruim) {
      var jato = melaco ? ["#4a1e08", "#b06a2a"] : ["#4fa8c8", "#d6f4f8"];
      s += '<g fill="' + jato[0] + '"><path d="M' + n(x1 + esp) + " " + (chao - 14) + "q26-2 42 14h32q9 7-4 9h-74z" + '"/><path d="M' + n(x0 - esp) + " " + (chao - 14) + "q-22-2-34 14h-24q-9 7 4 9h58z" + '"/></g><g fill="none" stroke="' + jato[1] + '" stroke-width="2" stroke-linecap="round" stroke-opacity=".85"><path d="M' + n(x1 + esp + 3) + " " + (chao - 11) + 'q22 0 36 13h24"/><path d="M' + n(x0 - esp - 3) + " " + (chao - 11) + 'q-18 0-28 13h-18"/></g>';
      s += '<g stroke="#1a0506" stroke-width="2" fill="none" stroke-linejoin="round"><path d="M' + n(x0 - esp - 1) + " " + (chao - 18) + "l" + n(esp / 2 + 1) + " 6-2 4 " + n(esp / 2 + 1) + " 5M" + n(x1 + esp + 1) + " " + (chao - 18) + "l" + n(-esp / 2 - 1) + " 6 2 4 " + n(-esp / 2 - 1) + ' 5"/></g>';
    }
    // cotas
    var cy = chao + 15, hx = Math.min(454, x1 + esp + (ruim ? 90 : 16));
    var cotas = "M" + cx + " " + cy + "H" + n(x1) + "m0-4v8M" + cx + " " + (cy - 4) + "v8M" + n(hx) + " " + chao + "v" + n(-hl) + "m-4 0h8m-8 " + n(hl) + "h8";
    s += '<path fill="none" stroke="#1a0e08" stroke-width="3.6" stroke-opacity=".75" d="' + cotas + '"/><path fill="none" stroke="#fffaf0" stroke-width="1.5" d="' + cotas + '"/>' + letra((cx + x1) / 2, cy + 14, "raio") + letra(hx + 6, chao - hl / 2 + 4, "h", "start");
    return s + "</svg>";
  }

  // ---------- A corrente pendurada (quadro de 320 × 175; apoios em x = 30 e x = 290) ----------
  function fundoCorrente(virar) {
    if (!tem("corrente")) return antes.fundoCorrente(virar);
    var k = C.novoId();
    var s = "<defs>" + textura(k + "m", "cenas/t-muro", 52, 52, "#b7a88c") + textura(k + "w", "cenas/t-madeira", 60, 24, "#8a5a30", ' patternTransform="rotate(90)"') + textura("tsPedraArco", "cenas/t-muro", 34, 34, "#d5c5a6") + deg(k + "v", [[0, "#fff4dc", 0.3], [0.5, "#000", 0], [1, "#140a05", 0.55]], 'x1="0" y1="0" x2="1" y2="0"') + deg(k + "b", [[0, "#140a05", 0.55], [0.22, "#140a05", 0.05], [0.8, "#140a05", 0.1], [1, "#140a05", 0.72]]) + "</defs>";
    if (virar) {
      s += foto("cenas/vale", -42, 0, 404, 175) + '<rect width="320" height="175" fill="' + u(k + "b") + '" opacity=".7"/>';
      return s + '<path fill="' + u(k + "m") + '" stroke="#1a0e08" stroke-width="1" d="M6 150h36v26H6zM278 150h36v26h-36z"/><path fill="' + u(k + "v") + '" d="M6 150h36v26H6zM278 150h36v26h-36z"/>';
    }
    s += foto("cenas/oficina", -59, 0, 438, 175) + '<rect width="320" height="175" fill="#140a05" opacity=".3"/><rect width="320" height="175" fill="' + u(k + "b") + '"/>';
    return s + '<path fill="' + u(k + "w") + '" stroke="#1a0e08" stroke-width="1" d="M8 24h16v151H8zM296 24h16v151h-16zM4 16h32v10H4zM284 16h32v10h-32z"/><path fill="' + u(k + "v") + '" d="M8 24h16v151H8zM296 24h16v151h-16z"/><path fill="none" stroke="#c3ccd4" stroke-width="3" d="M30 24v6M290 24v6"/>';
  }
  function camadas(virar, pts) {
    if (!pronto.corrente) return antes.camadas(virar, pts);
    if (virar) return '<polyline class="ts-pedra-b" points="' + pts + '"/><polyline class="ts-pedra" style="stroke:url(#tsPedraArco)" points="' + pts + '"/><polyline class="ts-junta" points="' + pts + '"/><polyline style="stroke:#fff8e6;stroke-opacity:.35;stroke-width:2.2" transform="translate(0 -3.600)" points="' + pts + '"/>';
    return '<polyline class="ts-elo-b" points="' + pts + '"/><polyline class="ts-elo" points="' + pts + '"/><polyline style="stroke:#fff;stroke-opacity:.75;stroke-width:1;stroke-dasharray:3 5" transform="translate(0 -.7)" points="' + pts + '"/>';
  }
  // ---------- O vitral (quadro de 220 × 300) ----------
  // Duas fotos do mesmo vitral, apagado e aceso: a acesa só aparece nos vidros das relíquias já ganhas.
  // Quando a foto chega, o quadro ganha a classe tv-com-foto e os vidros desenhados saem de cena; sem ela, tudo fica como era.
  function vitral(acesos, completo) {
    var k = C.novoId(), corte = "", i, img = function (nome, mais) { return '<image href="imagens/torre/vitral-' + nome + '.webp?fr=49" x="0" y="0" width="220" height="300" preserveAspectRatio="none"' + mais + "/>"; };
    for (i = 0; i < acesos.length; i++) if (acesos[i]) corte += '<rect x="' + (i % 2 ? 112.6 : 20.6) + '" y="' + (120.6 + (3 - Math.floor(i / 2)) * 43) + '" width="86.800" height="39.800"/>';
    if (completo) corte = '<rect width="220" height="300"/>';
    return img("apagado", ' class="tv-foto" onload="this.ownerSVGElement.classList.add(\'tv-com-foto\')"') +
      (corte ? '<defs><clipPath id="' + k + 'c">' + corte + '</clipPath></defs><g class="tv-luz" clip-path="url(#' + k + 'c)">' + img("aceso", "") + "</g>" : "");
  }

  window.cenasTorre = { vitral: vitral, onda: onda, tanque: tanque, fundoCorrente: fundoCorrente, camadas: camadas };
})();
