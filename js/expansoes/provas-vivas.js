/**
 * provas-vivas.js — o Sprint Rúnico e a Torre do Desafio Infinito em cena
 *
 * Sprint: cada acerto levanta mais um arco da ponte e a carroça avança, enquanto o dia
 * vira noite nos 60 segundos. Torre: cada acerto põe um andar de 3 m debaixo da coroa,
 * cada erro tira a torre do prumo e o terceiro a derruba.
 * Nos dois, depois de um erro aparece a resposta certa e o porquê (js/dados/duelo-porques.js),
 * e no Sprint o relógio espera a leitura. No fim, as runas dos erros ficam à mão para reler.
 *
 * O banco de perguntas, o prêmio, o recorde e o que fica salvo continuam no
 * js/nucleo/jogo-4-sprint-torre.js: aqui só se troca o miolo (iniciarSprint e iniciarTorre).
 * Se uma imagem não carregar, vale o miolo antigo. Tirar a linha deste arquivo e a do
 * estilos/provas-vivas.css no index.html desfaz tudo.
 */
(function () {
  "use strict";
  if (typeof iniciarSprint !== "function" || typeof iniciarTorre !== "function") return;
  var antigo = { sprint: iniciarSprint, torre: iniciarTorre, abrirSprint: abrirModalSprint, abrirTorre: abrirModalTorre };
  var V = "?fr=49", P = "imagens/provas/", O = "imagens/oficina/pecas/", fotos = {};
  var LISTA = {
    sprint: { vale: P + "vale.webp", noite: P + "vale-fim.webp", vao: P + "vao.webp", cavalo: O + "cavalo.webp", feno: O + "feno.webp", roda: O + "roda.webp" },
    torre: { andar1: P + "andar1.webp", andar2: P + "andar2.webp", coroa: P + "coroa.webp", terra: "imagens/torre/terra-p.webp", nuvem: "imagens/mapa/nuvem.webp", heroi: "imagens/trilhas/heroi.webp" }
  };
  // alturas conhecidas, em metros, para a régua da torre
  var MARCOS = [[6, "uma girafa"], [30, "o Cristo Redentor, sem o pedestal"], [57, "a Torre de Pisa"], [96, "a torre do Big Ben"], [147, "a Grande Pirâmide, quando era nova"], [330, "a Torre Eiffel"]];
  var ANDAR = 3, VAO = 8;

  function carregar(qual) {
    return Promise.all(Object.keys(LISTA[qual]).map(function (n) {
      if (fotos[n]) return fotos[n];
      return new Promise(function (ok, nao) { var i = new Image(); i.onload = function () { fotos[n] = i; ok(i); }; i.onerror = nao; i.src = LISTA[qual][n] + V; });
    }));
  }
  function parado() { return typeof menosMovimento === "function" && menosMovimento(); }
  function som(n) { if (typeof somTocar === "function") somTocar(n); }
  function limite(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function suave(t) { t = limite(t, 0, 1); return t * t * (3 - 2 * t); }
  function quica(t) { t = limite(t, 0, 1); return t < 0.6 ? Math.pow(t / 0.6, 2) : 1 - 0.09 * Math.sin((t - 0.6) / 0.4 * Math.PI); }
  function porqueDe(p) {
    if (typeof DUELO_PORQUES === "undefined") return null;
    for (var b in DUELO_PORQUES) {
      var i = (missoesPorBloco[b] || []).concat(missoesBossPorBloco[b] || []).indexOf(p);
      if (i >= 0) return DUELO_PORQUES[b][i] || null;
    }
    return null;
  }

  // ---------- A tela de desenho ----------
  // pintar(ctx, L, A, dt) roda a cada quadro enquanto a tela existir
  function tela(cv, pintar) {
    var ctx = cv.getContext("2d"), antes = 0;
    function quadro(t) {
      if (!cv.isConnected) return;
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), L = Math.round(r.width * d), A = Math.round(r.height * d);
      if (L && A) {
        if (cv.width !== L || cv.height !== A) { cv.width = L; cv.height = A; }
        ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, r.width, r.height);
        pintar(ctx, r.width, r.height, antes ? Math.min((t - antes) / 1000, 0.05) : 0.016);
      }
      antes = t; requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }
  // cobre a caixa inteira com a imagem; desliza (0 a 1) escolhe o pedaço na largura
  function cobrir(ctx, im, L, A, desliza, alto) {
    var e = Math.max(L * 1.16 / im.width, A / im.height), w = im.width * e, h = im.height * e;
    ctx.drawImage(im, -(w - L) * desliza, -(h - A) * alto, w, h);
  }

  // ---------- A ponte do Sprint ----------
  function cenaPonte(cv) {
    var s = { vaos: 0, x: -1.4, cam: -1.4, fase: 0.15, dia: 0, alvoDia: 0, caindo: [], nasce: 9, po: [], fim: false }, folha = document.createElement("canvas");
    s.acertou = function () { s.vaos++; s.nasce = parado() ? 9 : 0; };
    s.errou = function () { if (!parado()) s.caindo.push({ x: s.vaos * VAO, t: 0 }); };
    tela(cv, function (ctx, L, A, dt) {
      var u = A / (A > 250 ? 13 : 11.6), piso = A * 0.60, d = ctx.getTransform().a, i;
      s.nasce += dt; s.dia += (s.alvoDia - s.dia) * Math.min(1, dt * 2);
      // a carroça só entra no arco novo depois que ele assentou
      var alvo = (s.vaos - (s.nasce < 0.55 ? 1 : 0)) * VAO - 1.4, falta = alvo - s.x, passo = parado() ? falta : Math.min(falta, Math.max(3.2, falta * 1.5) * dt);
      if (falta > 0.01) { s.x += passo; s.fase = (s.fase + passo / 3.1) % 1; }
      s.cam += (s.x - s.cam) * (parado() ? 1 : Math.min(1, dt * 3));
      var X = function (x) { return L * (L < 520 ? 0.64 : 0.52) + (x - s.cam) * u; };
      var anda = 1 - Math.exp(-(s.cam + 1.4) / 160);
      cobrir(ctx, fotos.vale, L, A, 0.12 + anda * 0.8, 0.12);
      if (s.dia > 0.01) { ctx.globalAlpha = s.dia; cobrir(ctx, fotos.noite, L, A, 0.12 + anda * 0.8, 0.12); ctx.globalAlpha = 1; }
      // a neblina do fundo do vale
      var g = ctx.createLinearGradient(0, A * 0.55, 0, A); g.addColorStop(0, "rgba(225,232,236,0)"); g.addColorStop(1, s.dia > 0.5 ? "rgba(96,84,104,0.55)" : "rgba(222,230,232,0.55)"); ctx.fillStyle = g; ctx.fillRect(0, A * 0.55, L, A * 0.45);
      // ponte e carroça numa folha à parte, para escurecerem juntas
      if (folha.width !== cv.width || folha.height !== cv.height) { folha.width = cv.width; folha.height = cv.height; }
      var f = folha.getContext("2d"); f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = "source-over"; f.globalAlpha = 1; f.clearRect(0, 0, folha.width, folha.height); f.setTransform(d, 0, 0, d, 0, 0);
      var alt = VAO * fotos.vao.height / fotos.vao.width, base = piso + 8.05 * u;
      function vao(k, dy, alfa, ang) {
        var x = X(k * VAO); if (x > L + VAO * u || x < -VAO * u - 2) return;
        f.save(); f.globalAlpha = alfa; f.translate(x, base - dy * u); if (ang) f.rotate(ang);
        f.drawImage(fotos.vao, 0, -alt * u, VAO * u + 1, alt * u); f.restore();
      }
      // o próximo arco, só no risco
      if (!s.fim) vao(s.vaos, 0, 0.16);
      carroca(f, X(s.x), piso, u, s);
      for (i = Math.floor((s.cam - L / u) / VAO); i < s.vaos; i++) { var novo = i === s.vaos - 1 && s.nasce < 0.55, q = s.nasce / 0.55; vao(i, novo ? 5 * (1 - quica(q)) : 0, novo ? Math.min(1, q * 3) : 1); }
      s.caindo = s.caindo.filter(function (c) { return (c.t += dt) < 1.3; });
      s.caindo.forEach(function (c) { var t = Math.max(0, c.t - 0.25); vao(c.x / VAO, -4.9 * t * t, 0.75 * (1 - suave((c.t - 0.5) / 0.8)), t * 0.5); });
      if (s.nasce > 0.3 && s.nasce < 0.34 && s.vaos) for (i = 0; i < 10; i++) s.po.push({ x: s.vaos * VAO - Math.random() * VAO, y: 0.2, vx: (Math.random() - 0.5) * 2, vy: Math.random() * 1.6, v: 1 });
      if (s.dia > 0.01) { f.globalCompositeOperation = "source-atop"; f.fillStyle = "rgba(24,20,46," + (0.62 * s.dia).toFixed(3) + ")"; f.fillRect(0, 0, L, A); f.globalCompositeOperation = "source-over"; }
      ctx.drawImage(folha, 0, 0, L, A);
      s.po = s.po.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.v -= dt * 1.4; return p.v > 0; });
      s.po.forEach(function (p) { var r = u * (0.7 + (1 - p.v) * 0.9), px = X(p.x), py = piso - p.y * u, n = ctx.createRadialGradient(px, py, 0, px, py, r); n.addColorStop(0, "rgba(214,200,172," + (p.v * 0.34).toFixed(3) + ")"); n.addColorStop(1, "rgba(214,200,172,0)"); ctx.fillStyle = n; ctx.fillRect(px - r, py - r, 2 * r, 2 * r); });
      // a lanterna da carroça
      if (s.dia > 0.25) { var a = (s.dia - 0.25) / 0.75, lx = X(s.x - 2.7), ly = piso - 1.5 * u, G = ctx.createRadialGradient(lx, ly, 0, lx, ly, 6 * u); G.addColorStop(0, "rgba(255,190,96," + (0.62 * a).toFixed(3) + ")"); G.addColorStop(0.3, "rgba(255,160,64," + (0.24 * a).toFixed(3) + ")"); G.addColorStop(1, "rgba(255,150,50,0)"); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = G; ctx.fillRect(lx - 6 * u, ly - 6 * u, 12 * u, 12 * u); ctx.globalCompositeOperation = "source-over"; }
    });
    return s;
  }
  // focinho do cavalo em (x, y); as peças são as da Oficina, a 100 pontos por metro
  function carroca(f, x, y, u, s) {
    var e = u / 100, im = fotos.feno, c = fotos.cavalo, w = c.width / 8;
    function roda(q) { f.save(); f.translate(x - q * u, y - 0.5 * u); f.rotate(s.x / 0.5); f.drawImage(fotos.roda, -0.52 * u, -0.52 * u, 1.04 * u, 1.04 * u); f.restore(); }
    f.save(); f.globalAlpha = 0.8; f.translate(0.1 * u, -0.1 * u); roda(3.6); roda(5.4); f.restore();
    f.drawImage(im, x - 740 * e, y - 350 * e, 740 * e, 360 * e);
    f.drawImage(c, Math.floor(s.fase * 8) % 8 * w, 0, w, c.height, x - 320 * e, y - 260 * e, 330 * e, 270 * e);
    roda(3.6); roda(5.4);
  }

  // ---------- A torre ----------
  var CEU = [[0, [104, 160, 212], [214, 232, 240]], [45, [82, 140, 204], [236, 226, 206]], [100, [70, 88, 156], [244, 178, 122]], [160, [34, 36, 88], [150, 92, 120]], [260, [8, 10, 34], [30, 34, 78]], [900, [2, 3, 14], [10, 12, 38]]];
  function cor(h, q) {
    var i = 0; while (i < CEU.length - 2 && h > CEU[i + 1][0]) i++;
    var a = CEU[i], b = CEU[i + 1], t = limite((h - a[0]) / (b[0] - a[0]), 0, 1);
    return "rgb(" + a[q].map(function (v, k) { return Math.round(v + (b[q][k] - v) * t); }).join(",") + ")";
  }
  function cenaTorre(cv) {
    var s = { andares: 0, topo: 0, nasce: 9, ang: 0, alvo: 0, cai: -1, erros: 0, bal: 0 }, astros = [];
    for (var i = 0; i < 90; i++) astros.push([Math.random(), Math.random(), 0.4 + Math.random() * 1.1]);
    s.acertou = function () { s.andares++; s.nasce = parado() ? 9 : 0; };
    s.errou = function () { s.erros++; s.alvo = [0, 0.042, 0.1, 0.1][s.erros]; s.bal = parado() ? 0 : 1; if (parado()) s.ang = s.alvo; if (s.erros >= 3) s.cai = 0; };
    tela(cv, function (ctx, L, A, dt) {
      var u = A > 400 ? Math.min(A / 14.5, L / 9.6) : A / 10.5, cx = L * (L > 460 ? 0.44 : 0.42), topo = s.andares * ANDAR;
      s.nasce += dt; s.bal = Math.max(0, s.bal - dt * 0.9); if (s.cai >= 0) s.cai = parado() ? 9 : s.cai + dt;
      var caiu = s.cai > 1.5; if (caiu && topo > 24 && s.topo > 24) s.topo = 24; // desce depressa, por alta que fosse
      s.topo += ((caiu ? 0 : topo) - s.topo) * (parado() ? 1 : Math.min(1, dt * (caiu ? 2.6 : 4)));
      s.ang += (s.alvo - s.ang) * Math.min(1, dt * 5);
      var G = Math.max(A * 0.87, A * 0.5 + s.topo * u), Y = function (z) { return G - z * u; }, h = Math.max(0, s.topo - 6);
      var g = ctx.createLinearGradient(0, 0, 0, A); g.addColorStop(0, cor(h * 1.15, 1)); g.addColorStop(1, cor(h, 2)); ctx.fillStyle = g; ctx.fillRect(0, 0, L, A);
      var ne = limite((h - 110) / 110, 0, 1); if (ne) astros.forEach(function (p) { ctx.fillStyle = "rgba(255,250,232," + (ne * 0.85).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(p[0] * L, (p[1] * A + s.topo * 0.6) % A, p[2], 0, 7); ctx.fill(); });
      // nuvens de 12 m em 12 m, mais devagar que a torre
      for (var n = 0; n < 40; n++) { var z = 9 + n * 11, y = G - z * u * 0.8 - s.topo * u * 0.0, w = L * (0.5 + (n * 37 % 30) / 100), px = ((n * 53 % 100) / 100 * 1.3 - 0.4) * L; if (y < -w || y > A + w) continue; ctx.globalAlpha = 0.75 * (1 - ne * 0.6); ctx.drawImage(fotos.nuvem, px, y, w, w * fotos.nuvem.height / fotos.nuvem.width); } ctx.globalAlpha = 1;
      var T = fotos.terra, tw = Math.max(L * 1.7, A * 1.7), th = tw * T.height / T.width, ty = A * 0.87 + (G - A * 0.87) * 0.55; if (ty - th * 0.62 < A) { ctx.drawImage(T, cx - tw * 0.5, ty - th * 0.6, tw, th); if (G < A + 40) { ctx.fillStyle = "rgba(20,24,10,0.35)"; ctx.beginPath(); ctx.ellipse(cx + 0.8 * u, G, 3.4 * u, 0.42 * u, 0, 0, 7); ctx.fill(); } }
      // a torre, inclinada em torno do pé (ou do pedaço mais baixo que ainda aparece)
      var pe = Math.min(G, A * 1.05), giro = s.ang + Math.sin(s.bal * 14) * 0.02 * s.bal, esc = ANDAR / 2.6;
      if (caiu) entulho();
      ctx.save(); ctx.translate(cx, pe); ctx.rotate(giro); ctx.translate(-cx, -pe);
      function peca(im, larg, z, k) {
        var w = larg * esc * u, hh = w * im.height / im.width, x = cx, y = Y(z), a = 0;
        if (s.cai > 0) { var t = Math.max(0, s.cai - 0.05 * (s.andares - k)); x += (1.6 + (k % 3)) * t * u * (0.6 + 0.12 * (k - s.andares + 5)); y += 4.9 * t * t * u - 1.2 * t * u; a = t * (0.5 + 0.35 * (k % 2)); }
        ctx.save(); ctx.translate(x, y - hh / 2); ctx.rotate(a); ctx.drawImage(im, -w / 2, -hh / 2, w, hh); ctx.restore();
      }
      // o que sobrou, no gramado, e o aprendiz inteiro ao lado
      function entulho() {
        function pedaco(im, larg, x, z, a) { var w = larg * esc * u, h2 = w * im.height / im.width; ctx.save(); ctx.translate(cx + x * u, Y(z)); ctx.rotate(a); ctx.drawImage(im, -w / 2, -h2 / 2, w, h2); ctx.restore(); }
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, G + 0.12 * u); ctx.clip();
        if (s.andares > 2) pedaco(fotos.andar1, 4.8, 1.5, 1.1, 1.75);
        if (s.andares > 1) pedaco(fotos.andar2, 4.8, -1.9, 0.8, -0.42);
        pedaco(fotos.coroa, 5.2, 0.7, 0.55, 0.22); ctx.restore();
        var H = fotos.heroi, hh = 2.5 * u, hw = hh * H.width / H.height; ctx.drawImage(H, Math.max(4, cx - 4.4 * u - hw / 2), G + 0.45 * u - hh, hw, hh);
      }
      var q = limite(s.nasce / 0.6, 0, 1), sobe = s.nasce < 0.6 ? 2.6 * (1 - quica(q)) : 0;
      for (var k = Math.max(0, Math.floor((G - A) / u / ANDAR) - 1); k < s.andares && !caiu; k++) peca(fotos["andar" + (k % 2 + 1)], 4.8, k * ANDAR - 0.23 + (k === s.andares - 1 ? sobe * 0.55 : 0), k);
      var zt = topo - 0.115 + sobe;
      if (!(s.cai > 0)) { var H = fotos.heroi, hh = 2.5 * u, hw = hh * H.width / H.height; ctx.drawImage(H, cx - hw / 2, Y(zt + 0.78) - hh, hw, hh); }
      if (!caiu) peca(fotos.coroa, 5.2, zt, s.andares);
      ctx.restore();
      // o fio de prumo: mostra quanto a torre saiu da vertical
      if (s.erros && !(s.cai > 0)) {
        var bx = cx + Math.sin(giro) * (pe - Y(topo)), by = pe - Math.cos(giro) * (pe - Y(topo)), fio = Math.min(A - by - 14, 5.2 * u); ctx.strokeStyle = "#ffe08f"; ctx.lineWidth = 2; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(bx + 2.9 * u, by - 0.4 * u); ctx.lineTo(bx + 2.9 * u, by + fio); ctx.stroke();
        ctx.fillStyle = "#e0a93c"; ctx.beginPath(); ctx.moveTo(bx + 2.9 * u - 6, by + fio); ctx.lineTo(bx + 2.9 * u + 6, by + fio); ctx.lineTo(bx + 2.9 * u, by + fio + 14); ctx.fill();
      }
      // a régua, com alturas conhecidas
      ctx.font = "600 12px " + (getComputedStyle(cv).fontFamily || "serif"); ctx.textAlign = "right"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(20,12,6,0.75)"; ctx.lineJoin = "round";
      for (var m = Math.max(0, Math.floor((G - A) / u / 3) * 3); Y(m) > 0; m += 3) { var ry = Y(m); if (ry > A) continue; ctx.fillStyle = "#fdf3d8"; ctx.fillRect(L - (m % 15 ? 8 : 14), ry - 1, 14, 2); if (m % 15 === 0 && m) { ctx.strokeText(m + " m", L - 18, ry + 4); ctx.fillText(m + " m", L - 18, ry + 4); } }
    });
    return s;
  }

  // ---------- Perguntas ----------
  // responde(certo, pergunta) decide o que vem depois
  function perguntar(caixa, p, aviso, responde) {
    caixa.innerHTML = "";
    if (aviso) caixa.appendChild(aviso);
    caixa.appendChild(criarElemento("p", "js-enunciado", p.pergunta));
    var lista = criarElemento("div", "js-coluna-opcoes");
    opcoesEmbaralhadas(p).forEach(function (o) {
      var b = criarElemento("button", "btn-gotico js-escolha-pergunta", o.texto); b.type = "button"; b.dataset.i = o.indiceOriginal;
      b.addEventListener("click", function () { responde(o.indiceOriginal === p.correta, p, o.texto); });
      lista.appendChild(b);
    });
    caixa.appendChild(lista);
  }
  function explicar(caixa, p, dito, rotulo, seguir) {
    var q = porqueDe(p), d = criarElemento("div", "pv-explica"); d.setAttribute("role", "status");
    caixa.innerHTML = "";
    d.appendChild(criarElemento("p", "js-enunciado", p.pergunta));
    d.appendChild(criarElemento("p", "pv-errada", dito));
    d.appendChild(criarElemento("p", "pv-certa", p.opcoes[p.correta]));
    if (q) d.appendChild(criarElemento("p", "pv-porque", q.porque));
    var b = criarElemento("button", "btn-gotico pv-seguir", rotulo); b.type = "button"; b.addEventListener("click", seguir); d.appendChild(b);
    caixa.appendChild(d); b.focus({ preventScroll: true });
  }
  function fila() {
    var f = [], ultima = null;
    return function () { if (!f.length) { f = embaralhar(montarPoolSprint()); if (f.length > 1 && f[0] === ultima) f.push(f.shift()); } return (ultima = f.shift()); };
  }
  // as runas dos erros, para reler
  function reler(caixa, errei, fechar) {
    var ids = []; errei.forEach(function (p) { var q = porqueDe(p); if (q && ids.indexOf(q.runa) < 0) ids.push(q.runa); });
    if (!ids.length) return;
    var d = criarElemento("div", "pv-reler"); d.appendChild(criarElemento("p", "", "Vale reler:"));
    ids.slice(0, 3).forEach(function (id) {
      var nome = id; reinosDados.forEach(function (b) { b.subtemas.forEach(function (s) { if (s.id === id) nome = String(s.title || id).replace(/^[^\d]+/, ""); }); });
      var b = criarElemento("button", "btn-gotico", nome); b.type = "button"; b.addEventListener("click", function () { fechar(); abrirModalRuna(id); }); d.appendChild(b);
    });
    caixa.appendChild(d);
  }
  function montar(painel, area, tipo, hud, desc) {
    painel.classList.add("pv-jogando", "pv-" + tipo);
    area.innerHTML = '<div class="pv-cena"><canvas role="img" aria-label="' + desc + '"></canvas><div class="pv-hud">' + hud + '</div><p class="pv-fala" aria-live="polite"></p></div><div class="pv-mesa" id="' + tipo + '-pergunta"></div>';
    painel.scrollTop = 0;
    var fala = area.querySelector(".pv-fala"), relogio = 0;
    return {
      cv: area.querySelector("canvas"), mesa: area.querySelector(".pv-mesa"),
      dizer: function (t, fica) { clearTimeout(relogio); fala.textContent = t; fala.classList.toggle("pv-visivel", !!t); if (!fica) relogio = setTimeout(function () { fala.classList.remove("pv-visivel"); }, 2600); }
    };
  }
  // depois do prêmio (jogo-4), põe por cima o que esta partida mostrou
  function fechoDe(mesa, titulo, resumo) {
    var t = mesa.querySelector("strong"); if (t) t.textContent = titulo;
    var p = mesa.querySelector("p"); if (p) p.insertAdjacentElement("afterend", criarElemento("p", "js-margem-meia", resumo));
  }

  // ---------- Sprint ----------
  function sprint(painel) {
    var area = painel.querySelector("#area-sprint"), total = SPRINT_DURACAO_SEGUNDOS, resta = total, acertos = 0, feitas = 0, espera = false, errei = [], prox = fila();
    if (sprintTimerId) clearInterval(sprintTimerId);
    var m = montar(painel, area, "sprint", '<span id="sprint-timer">⏱️ ' + resta + 's</span><span id="sprint-placar">✅ 0 / 0</span>', "Uma ponte de arcos sobre o vale: cada acerto levanta mais um arco e a carroça avança."), c = cenaPonte(m.cv);
    var relogio = area.querySelector("#sprint-timer"), placar = area.querySelector("#sprint-placar");
    m.dizer("Cada acerto levanta um arco. Leve a carroça longe antes de anoitecer!");
    function nova() { espera = false; relogio.classList.remove("pv-pausa"); perguntar(m.mesa, prox(), null, responde); }
    function responde(certo, p, dito) {
      feitas++; som("pedra"); som(certo ? "acerto" : "erro");
      if (certo) { acertos++; c.acertou(); if (acertos % 5 === 0) m.dizer(acertos * VAO + " m de ponte!"); } else { errei.push(p); c.errou(); }
      placar.textContent = "✅ " + acertos + " / " + feitas;
      if (certo) return nova();
      espera = true; relogio.classList.add("pv-pausa"); m.dizer("O arco caiu. O relógio espera você ler.", true);
      explicar(m.mesa, p, dito, "Seguir", function () { m.dizer(""); nova(); });
    }
    sprintTimerId = setInterval(function () {
      if (espera) return;
      resta--; relogio.textContent = "⏱️ " + resta + "s"; c.alvoDia = suave((total - resta) / total);
      if (resta === 10) { relogio.classList.add("pv-fim"); m.dizer("Já é quase noite!"); }
      if (resta > 0) return;
      clearInterval(sprintTimerId); sprintTimerId = null; c.fim = true; m.dizer("");
      encerrarSprint(m.mesa, acertos, feitas);
      fechoDe(m.mesa, "Anoiteceu!", acertos ? "A carroça atravessou " + acertos + (acertos === 1 ? " arco" : " arcos") + ": " + acertos * VAO + " m de ponte, todos de pé só com pedra comprimida." : "A carroça nem saiu do lugar. O próximo arco é seu!");
      reler(m.mesa, errei, fecharModalSprint);
    }, 1000);
    nova();
  }

  // ---------- Torre ----------
  function torre(painel) {
    var area = painel.querySelector("#area-torre"), andar = 0, vidas = TORRE_VIDAS, errei = [], prox = fila(), aviso = null;
    var m = montar(painel, area, "torre", '<span id="torre-andar">🗼 Andar 0</span><span id="torre-vidas">' + "❤️".repeat(vidas) + "</span>", "Uma torre de pedra: cada acerto põe mais um andar e cada erro a tira do prumo."), c = cenaTorre(m.cv);
    var andarEl = area.querySelector("#torre-andar"), vidasEl = area.querySelector("#torre-vidas");
    m.dizer("Cada acerto põe um andar de " + ANDAR + " m.");
    function nova() { perguntar(m.mesa, prox(), aviso, responde); aviso = null; }
    function responde(certo, p, dito) {
      som("pedra"); som(certo ? "acerto" : "erro");
      if (certo) {
        andar++; c.acertou(); andarEl.textContent = "🗼 Andar " + andar + " · " + andar * ANDAR + " m";
        var h = andar * ANDAR, marco = MARCOS.filter(function (x) { return x[0] <= h && x[0] > h - ANDAR; })[0], q = porqueDe(p);
        if (marco) m.dizer("A torre alcançou " + marco[1] + ": " + marco[0] + "\u00a0m!");
        if (q) { aviso = criarElemento("p", "pv-acerto"); aviso.appendChild(criarElemento("strong", "", "Certo! ")); aviso.appendChild(document.createTextNode(q.porque)); }
        return nova();
      }
      errei.push(p); vidas--; c.errou(); vidasEl.textContent = "❤️".repeat(vidas) + "🖤".repeat(TORRE_VIDAS - vidas);
      m.dizer(vidas === 2 ? "A torre saiu do prumo." : vidas === 1 ? "Mais torta! O próximo erro derruba." : "O peso saiu de cima da base: a torre tombou.", true);
      explicar(m.mesa, p, dito, vidas ? "Seguir" : "Ver o resultado", function () {
        if (vidas) { m.dizer(""); return nova(); }
        encerrarTorre(m.mesa, andar);
        var maior = MARCOS.filter(function (x) { return x[0] <= andar * ANDAR; }).pop();
        fechoDe(m.mesa, "A torre tombou!", andar ? "Foram " + andar * ANDAR + " m de altura" + (maior ? ", mais que " + maior[1] + " (" + maior[0] + " m)." : ".") : "Ela caiu antes do primeiro andar. Tente outra vez!");
        reler(m.mesa, errei, fecharModalTorre);
      });
    }
    nova();
  }

  // ---------- Troca do miolo, com o antigo de reserva ----------
  function troca(qual, novo, velho) {
    return function (painel) {
      var alvo = painel.querySelector("#area-" + qual), b = alvo && alvo.querySelector("button");
      if (Object.keys(LISTA[qual]).every(function (n) { return fotos[n]; })) return novo(painel);
      if (b) b.disabled = true;
      var fez = false, vai = function (f) { return function () { if (!fez && painel.isConnected) { fez = true; f(painel); } }; };
      carregar(qual).then(vai(novo), vai(velho)); setTimeout(vai(velho), 8000);
    };
  }
  window.iniciarSprint = troca("sprint", sprint, antigo.sprint);
  window.iniciarTorre = troca("torre", torre, antigo.torre);
  // as fotos já vêm vindo enquanto a pessoa lê as regras
  window.abrirModalSprint = function () { carregar("sprint").catch(function () {}); return antigo.abrirSprint.apply(this, arguments); };
  window.abrirModalTorre = function () { carregar("torre").catch(function () {}); return antigo.abrirTorre.apply(this, arguments); };
})();
