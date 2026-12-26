/**
 * pericia-campo.js — PERÍCIA DE CAMPO: os casos da Guilda dos Peritos vistos no lugar.
 *
 * COMO FUNCIONA
 *  A obra machucada enche a tela, em meia-luz, e a pessoa passa uma lupa por
 *  cima dela. Quando a lupa chega perto de um dos seis pontos do caso, ele
 *  brilha e aparece um cartão com o nome da pista e o custo em horas. Examinar
 *  abre a foto de perto com o texto da pista.
 *  As pistas, os custos, os textos e as horas são os mesmos do dossiê: quem
 *  manda é o js/expansoes/guilda.js. Aqui não se salva nada.
 *
 *  Computador: o cursor leva a lupa; um clique no ponto que brilha abre o cartão.
 *  Celular: o dedo leva a lupa (ela fica um pouco acima dele) e a cena desliza.
 *  Teclado: setas movem a lupa, Tab vai de ponto em ponto, Enter abre, Esc sai.
 *
 * AS IMAGENS (imagens/pericia/)
 *  <caso>.webp (2560 px), <caso>-m.webp (1600 px) e <caso>-<pista>.webp (de perto).
 *  LUGAR diz onde cada pista está na foto, em % da largura e da altura.
 *  Se a foto do lugar falhar, o dossiê continua com a lista de sempre.
 *
 * PARA TIRAR: apague as linhas do pericia-campo.js e do pericia-campo.css no
 * index.html. A Guilda volta sozinha a mostrar só o croqui e a lista.
 *
 * PARA TESTES: window.periciaCampo = { tem, abrir, fechar, mirar, estado, LUGAR }
 */
(function () {
  "use strict";
  if (typeof document === "undefined") return;

  /*LUGAR*/
  var LUGAR = {
    celeiro: { medicao: [31.9, 37.4], moleiro: [90.3, 75.9], pedreiro: [10.7, 88], estribos: [66.2, 37.9], ferrugem: [50.1, 41.2], nivel: [75.1, 46.7] },
    estalagem: { selo: [74.3, 55], nivel: [84.1, 43.7], cano: [93.2, 70.9], poco: [70.2, 72.8], vizinho: [8, 64.2], cupim: [50.1, 23] },
    cais: { direcao: [43.7, 33.8], cobrimento: [67.9, 77], sal: [80.4, 72.6], carga: [88.3, 16.7], navio: [39.3, 83.3], pintura: [29.9, 73.5] },
    arquivo: { altura: [43.5, 62.6], telhado: [6.9, 13.6], po: [56.2, 65.7], baldrame: [37.2, 78.3], terreno: [29.4, 39.9], pintor: [48, 80.4] }
  };
  /*FIM-LUGAR*/
  // onde a lupa começa: num canto com o que olhar, mas longe das pistas
  var INICIO = { celeiro: [0.42, 0.2], estalagem: [0.5, 0.52], cais: [0.6, 0.3], arquivo: [0.68, 0.42] };
  var ENTRADA = { celeiro: "Entrar no celeiro", estalagem: "Ir aos fundos da estalagem", cais: "Ir ao cais", arquivo: "Entrar no Arquivo" };
  var ALCANCE = 0.62; // quanto do raio da lupa conta como "em cima do ponto"
  var AUMENTO = 2.1;
  var esc = escaparHTML, s = null;

  function imagem(caso, resto) { return "imagens/pericia/" + caso + (resto || "") + ".webp?fr=50"; }
  function tem(id) { return !!LUGAR[id]; }
  function parado() { return document.documentElement.classList.contains("ex-menos-movimento") || (typeof menosMovimento === "function" && menosMovimento()); }
  function toque(tipo) { if (typeof somTocar === "function") somTocar(tipo); }
  function horas(h) { return numeroBR(h, h % 1 ? 1 : 0) + " h"; }

  // ---------- abrir e fechar ----------
  // j: a jogada da Guilda. acoes: { examinar(pista) → true se coube nas horas, laudo(), lista(), sair() }
  function abrir(j, acoes) {
    var c = j.caso;
    if (s || !tem(c.id)) return false;
    var raiz = criarElemento("div", "pcm-lugar");
    raiz.setAttribute("role", "dialog"); raiz.setAttribute("aria-modal", "true"); raiz.setAttribute("aria-label", "Perícia de campo: " + c.nome);
    raiz.innerHTML =
      '<div class="pcm-cena" tabindex="0" role="application" aria-label="Lugar da obra. Use as setas para mover a lupa e Tab para ir de ponto em ponto.">' +
        '<div class="pcm-foto"><img class="pcm-fundo" alt="" draggable="false"><span class="pcm-brilhos" aria-hidden="true"></span></div>' +
        '<div class="pcm-lupa" aria-hidden="true"><span class="pcm-cabo"></span><span class="pcm-vidro"><img alt="" draggable="false"></span><span class="pcm-aro"></span></div>' +
        '<div class="pcm-pontos"></div>' +
      '</div>' +
      '<header class="pcm-topo"><button type="button" class="btn-gotico pcm-sair">← Dossiê</button>' +
        '<span class="pcm-nome font-display">' + esc(c.nome) + '</span>' +
        '<span class="pcm-horas" role="status"></span></header>' +
      '<p class="pcm-aviso" role="status">Procure o que a obra está contando. Quando a lupa brilhar, ali tem uma pista.</p>' +
      '<div class="pcm-cartao" hidden></div>' +
      '<footer class="pcm-base"><ul class="pcm-bolsa" aria-label="Pistas do caso"></ul>' +
        '<span class="pcm-acoes"><button type="button" class="btn-gotico pcm-dica">💬 Dica<span class="pcm-seta"> da Decana</span></button><button type="button" class="btn-gotico pcm-laudo">Montar o laudo<span class="pcm-seta"> →</span></button></span></footer>' +
      '<div class="pcm-perto" hidden></div>' +
      '<p class="pcm-carregando">Chegando ao lugar…</p>';
    s = { raiz: raiz, j: j, caso: c, acoes: acoes, antes: document.activeElement, x: (INICIO[c.id] || [0.5, 0.5])[0], y: (INICIO[c.id] || [0.5, 0.5])[1], achadas: {}, sobre: null, cartao: null, quieto: Date.now(), relogio: 0, quadro: 0 };
    c.pistas.forEach(function (p) { if (j.pistasVistas[p.id]) s.achadas[p.id] = true; });
    Object.keys(j.pistasAchadas || {}).forEach(function (k) { s.achadas[k] = true; });
    document.body.appendChild(raiz);
    document.documentElement.classList.add("pcm-aberta");
    pontos(); bolsa(); marcarHoras(); ligar();
    carregar();
    return true;
  }
  function carregar() {
    var c = s.caso, pequena = window.innerWidth < 1100 && (window.devicePixelRatio || 1) * window.innerHeight * 1.6 < 2300;
    var fundo = s.raiz.querySelector(".pcm-fundo"), vidro = s.raiz.querySelector(".pcm-vidro img"), meu = s;
    fundo.onload = function () {
      if (s !== meu) return;
      s.raiz.classList.add("pcm-pronta"); vidro.src = imagem(c.id, pequena ? "-m" : "");
      vidro.onerror = function () { vidro.onerror = null; vidro.src = fundo.src; };
      medir(); s.cena.focus({ preventScroll: true });
    };
    fundo.onerror = function () { if (s === meu) { var lista = s.acoes.lista; fechar(); if (lista) lista(true); } };
    fundo.src = imagem(c.id, "-m");
  }
  function fechar() {
    if (!s) return;
    var v = s; s = null;
    clearInterval(v.relogio); cancelAnimationFrame(v.quadro);
    window.removeEventListener("keydown", v.tecla, true); window.removeEventListener("resize", v.medir);
    v.raiz.remove(); document.documentElement.classList.remove("pcm-aberta");
    if (v.antes && v.antes.isConnected) { try { v.antes.focus({ preventScroll: true }); } catch (e) { /* sem foco */ } }
  }
  function sairPara(nome) { var f = s && s.acoes[nome]; fechar(); if (f) f(); }

  // ---------- medidas: a foto cobre a cena e desliza junto com a lupa ----------
  function medir() {
    if (!s) return;
    var L = s.cena.clientWidth, A = s.cena.clientHeight, w = Math.max(L, A * 1.6), h = w / 1.6;
    s.L = L; s.A = A; s.w = w; s.h = h; s.raio = Math.round(limitarEntre(Math.min(L, A) * (L < 768 ? 0.23 : 0.19), 76, 175));
    s.foto.style.width = w + "px"; s.foto.style.height = h + "px";
    s.lupa.style.setProperty("--pcm-raio", s.raio + "px");
    s.lente.style.width = w * AUMENTO + "px"; s.lente.style.height = h * AUMENTO + "px";
    pintar();
  }
  // onde a foto fica quando a lupa está em (x, y), de 0 a 1 da cena
  function canto() { return [(s.L - s.w) * s.x, (s.A - s.h) * s.y]; }
  function pintar() {
    if (!s || !s.w) return;
    var c = canto(), lx = s.x * s.L, ly = s.y * s.A, fx = lx - c[0], fy = ly - c[1], r = s.raio;
    s.foto.style.transform = s.pontos.style.transform = "translate3d(" + c[0] + "px," + c[1] + "px,0)";
    s.lupa.style.transform = "translate3d(" + (lx - r) + "px," + (ly - r) + "px,0)";
    s.lente.style.transform = "translate3d(" + (r - fx * AUMENTO) + "px," + (r - fy * AUMENTO) + "px,0)";
    s.raiz.classList.toggle("pcm-embaixo", ly > s.A * 0.6); // com a lupa embaixo, os avisos sobem
    // qual ponto está debaixo da lupa
    var melhor = null, perto = r * ALCANCE;
    s.caso.pistas.forEach(function (p) {
      var q = LUGAR[s.caso.id][p.id]; if (!q) return;
      var d = Math.hypot(q[0] / 100 * s.w - fx, q[1] / 100 * s.h - fy);
      if (d < perto) { perto = d; melhor = p; }
    });
    if (melhor !== s.sobre) chegou(melhor);
  }
  function chegou(p) {
    s.sobre = p;
    s.raiz.classList.toggle("pcm-em-cima", !!p);
    s.pontos.querySelectorAll("button").forEach(function (b) { b.classList.toggle("pcm-ponto-aceso", !!p && b.getAttribute("data-ponto") === p.id); });
    if (!p) return;
    s.quieto = Date.now();
    if (!s.achadas[p.id]) { s.achadas[p.id] = true; (s.j.pistasAchadas = s.j.pistasAchadas || {})[p.id] = true; toque("clique"); bolsa(p.id); }
    if (!s.cartao) aviso(p.icone + " " + p.nome + (s.j.pistasVistas[p.id] ? " · já examinada" : " · " + horas(p.custo)), true);
  }
  // leva a lupa até um ponto da foto (%), com a cena deslizando junto
  function mirar(id) {
    var q = LUGAR[s.caso.id][id]; if (!q || !s.w) return;
    // px = x*L - (L-w)*x = x*w → x é a própria fração da foto
    irPara(q[0] / 100, q[1] / 100);
  }
  function irPara(x, y, direto) {
    x = limitarEntre(x, 0.02, 0.98); y = limitarEntre(y, 0.02, 0.98);
    cancelAnimationFrame(s.quadro);
    if (direto || parado()) { s.x = x; s.y = y; pintar(); return; }
    var ax = s.x, ay = s.y, t0 = 0, meu = s;
    s.quadro = requestAnimationFrame(function passo(t) {
      if (s !== meu) return;
      t0 = t0 || t; var k = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - k, 3);
      s.x = ax + (x - ax) * e; s.y = ay + (y - ay) * e; pintar();
      if (k < 1) s.quadro = requestAnimationFrame(passo);
    });
  }

  // ---------- o que se vê em volta ----------
  function aviso(texto, forte) { var a = s.raiz.querySelector(".pcm-aviso"); a.innerHTML = esc(texto); a.classList.toggle("pcm-aviso-forte", !!forte); }
  function marcarHoras() {
    var j = s.j, total = Math.round(s.caso.horas * 2), resta = Math.round(j.horasRestantes * 2), h = "", i;
    for (i = 0; i < total; i++) h += '<i class="' + (i < resta ? "pcm-hora-cheia" : "") + '"></i>';
    s.raiz.querySelector(".pcm-horas").innerHTML = '<span class="pcm-horas-texto">⏳ ' + horas(j.horasRestantes) + '<span class="sr-only"> restantes de ' + horas(s.caso.horas) + '</span></span><span class="pcm-horas-barra" aria-hidden="true">' + h + '</span>';
    var falta = s.caso.pistas.some(function (p) { return !j.pistasVistas[p.id] && p.custo <= j.horasRestantes + 1e-9; });
    s.raiz.classList.toggle("pcm-sem-horas", !falta);
    if (!falta) aviso("As horas acabaram. Monte o laudo com o que você descobriu.", true);
  }
  function bolsa(nova) {
    var ul = s.raiz.querySelector(".pcm-bolsa"); ul.innerHTML = "";
    s.caso.pistas.forEach(function (p) {
      var li = criarElemento("li"), vista = s.j.pistasVistas[p.id], achada = s.achadas[p.id], b = document.createElement("button");
      b.type = "button"; b.setAttribute("data-bolsa", p.id);
      b.className = "pcm-vaga" + (vista ? " pcm-vaga-vista" : achada ? " pcm-vaga-achada" : "") + (nova === p.id ? " pcm-vaga-nova" : "");
      if (vista) b.innerHTML = '<img alt="" src="' + imagem(s.caso.id, "-" + p.id) + '"><span aria-hidden="true">✓</span>';
      else b.innerHTML = '<span aria-hidden="true">' + (achada ? p.icone : "?") + '</span>';
      b.setAttribute("aria-label", vista ? "Rever: " + p.nome : achada ? "Achada: " + p.nome + ", " + horas(p.custo) : "Pista ainda não achada");
      if (achada) b.title = p.nome;
      b.disabled = !achada && !vista;
      b.addEventListener("click", function () { if (vista) verDePerto(p); else { mirar(p.id); abrirCartao(p); } });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  // botões invisíveis em cima de cada ponto: é por eles que o teclado e o leitor de tela chegam às pistas
  function pontos() {
    s.cena = s.raiz.querySelector(".pcm-cena"); s.foto = s.raiz.querySelector(".pcm-foto"); s.lupa = s.raiz.querySelector(".pcm-lupa"); s.lente = s.raiz.querySelector(".pcm-vidro img"); s.pontos = s.raiz.querySelector(".pcm-pontos");
    var brilhos = s.raiz.querySelector(".pcm-brilhos");
    s.caso.pistas.forEach(function (p) {
      var q = LUGAR[s.caso.id][p.id]; if (!q) return;
      var b = document.createElement("button"), g = document.createElement("i");
      b.type = "button"; b.className = "pcm-ponto"; b.setAttribute("data-ponto", p.id); b.setAttribute("aria-label", p.nome + ", " + horas(p.custo));
      b.style.left = g.style.left = q[0] + "%"; b.style.top = g.style.top = q[1] + "%"; g.setAttribute("data-brilho", p.id);
      b.addEventListener("focus", function () { if (s && b.matches(":focus-visible")) mirar(p.id); });
      b.addEventListener("click", function (ev) { if (ev.detail === 0) { ev.stopPropagation(); mirar(p.id); abrirCartao(p); } });
      s.pontos.appendChild(b); brilhos.appendChild(g);
    });
  }

  // ---------- cartão do ponto e a foto de perto ----------
  function abrirCartao(p) {
    if (s.j.pistasVistas[p.id]) { verDePerto(p); return; }
    var cabe = p.custo <= s.j.horasRestantes + 1e-9, k = s.raiz.querySelector(".pcm-cartao");
    s.cartao = p; s.raiz.classList.add("pcm-escolhendo");
    k.innerHTML = '<p class="pcm-cartao-nome">' + p.icone + " " + esc(p.nome) + "</p>" +
      '<p class="pcm-cartao-custo">' + (cabe ? "Custa " + horas(p.custo) + ". Você tem " + horas(s.j.horasRestantes) + "." : "Custa " + horas(p.custo) + ", e só restam " + horas(s.j.horasRestantes) + ".") + "</p>";
    var linha = criarElemento("p", "pcm-cartao-botoes");
    if (cabe) linha.appendChild(criarBotao("Examinar", function () { examinar(p); }, "pcm-examinar"));
    linha.appendChild(criarBotao(cabe ? "Agora não" : "Entendi", fecharCartao, "pcm-depois"));
    k.appendChild(linha); k.hidden = false;
    linha.querySelector("button").focus({ preventScroll: true });
  }
  function fecharCartao() {
    if (!s || !s.cartao) return;
    s.cartao = null; s.raiz.classList.remove("pcm-escolhendo"); s.raiz.querySelector(".pcm-cartao").hidden = true; s.cena.focus({ preventScroll: true });
  }
  function examinar(p) {
    if (!s.acoes.examinar(p)) return;
    fecharCartao(); toque("runa"); s.achadas[p.id] = true; s.quieto = Date.now();
    verDePerto(p, true); bolsa(p.id); marcarHoras();
  }
  function verDePerto(p, nova) {
    var v = s.raiz.querySelector(".pcm-perto");
    v.innerHTML = '<figure class="pcm-perto-moldura" role="group" aria-label="' + esc(p.nome) + '"><img alt="" src="' + imagem(s.caso.id, "-" + p.id) + '">' +
      '<figcaption><strong>' + p.icone + " " + esc(p.nome) + "</strong><span>" + p.texto + "</span></figcaption></figure>";
    var img = v.querySelector("img"); img.onerror = function () { img.remove(); };
    var b = criarBotao(nova ? "Guardar a pista" : "Voltar à cena", fecharPerto, "pcm-guardar"); v.querySelector("figcaption").appendChild(b);
    v.onclick = function (ev) { if (ev.target === v) fecharPerto(); };
    v.hidden = false; s.raiz.classList.add("pcm-de-perto"); b.focus({ preventScroll: true });
  }
  function fecharPerto() {
    if (!s) return;
    s.raiz.querySelector(".pcm-perto").hidden = true; s.raiz.classList.remove("pcm-de-perto"); s.quieto = Date.now();
    var fim = s.raiz.classList.contains("pcm-sem-horas"); (fim ? s.raiz.querySelector(".pcm-laudo") : s.cena).focus({ preventScroll: true });
  }

  // ---------- mãos: cursor, dedo e teclado ----------
  function ligar() {
    var dedo = null, meu = s;
    function levar(ev) {
      var r = s.cena.getBoundingClientRect(), alto = ev.pointerType === "mouse" ? 0 : s.raio * 0.95;
      irPara((ev.clientX - r.left) / s.L, (ev.clientY - r.top - alto) / s.A, true);
    }
    s.cena.addEventListener("pointermove", function (ev) { if (!s || s.cartao || !s.w) return; if (ev.pointerType === "mouse" || dedo === ev.pointerId) levar(ev); });
    s.cena.addEventListener("pointerdown", function (ev) {
      if (!s.w || ev.button > 0) return;
      if (s.cartao) { fecharCartao(); return; }
      dedo = ev.pointerId; if (ev.pointerType !== "mouse" && s.cena.setPointerCapture) { try { s.cena.setPointerCapture(ev.pointerId); } catch (e) { /* segue sem captura */ } }
      levar(ev); ev.preventDefault(); s.cena.focus({ preventScroll: true });
    });
    s.cena.addEventListener("pointerup", function (ev) { if (!s || dedo !== ev.pointerId) return; dedo = null; if (s.sobre && !s.cartao) abrirCartao(s.sobre); });
    s.cena.addEventListener("pointercancel", function () { dedo = null; });
    s.raiz.querySelector(".pcm-sair").addEventListener("click", function () { sairPara("sair"); });
    s.raiz.querySelector(".pcm-laudo").addEventListener("click", function () { sairPara("laudo"); });
    s.raiz.querySelector(".pcm-dica").addEventListener("click", function () { s.j.dica = true; aviso("Decana Lupércia: “" + s.caso.dicaDecana.replace(/<[^>]+>/g, "") + "”", true); cintilar(true); });
    s.tecla = function (ev) {
      if (!s) return;
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); if (s.raiz.classList.contains("pcm-de-perto")) fecharPerto(); else if (s.cartao) fecharCartao(); else sairPara("sair"); return; }
      if (ev.key === "Tab") { prender(ev); return; }
      if (document.activeElement !== s.cena || s.cartao) return;
      var p = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], q = ev.shiftKey ? 0.08 : 0.03;
      if (p) { ev.preventDefault(); irPara(s.x + p[0] * q, s.y + p[1] * q * 1.6, true); }
      else if ((ev.key === "Enter" || ev.key === " ") && s.sobre) { ev.preventDefault(); abrirCartao(s.sobre); }
    };
    s.medir = medir;
    window.addEventListener("keydown", s.tecla, true); window.addEventListener("resize", medir);
    s.relogio = setInterval(function () { if (s === meu && Date.now() - s.quieto > 14000) cintilar(); }, 2500);
  }
  // o Tab não sai da perícia; com uma janelinha aberta, fica dentro dela
  function prender(ev) {
    var onde = s.raiz.classList.contains("pcm-de-perto") ? s.raiz.querySelector(".pcm-perto") : s.cartao ? s.raiz.querySelector(".pcm-cartao") : s.raiz;
    var f = Array.prototype.filter.call(onde.querySelectorAll('button, [tabindex="0"]'), function (e) { return !e.disabled && e.offsetParent !== null; });
    if (!f.length) return;
    var i = f.indexOf(document.activeElement), para = ev.shiftKey ? i - 1 : i + 1;
    if (i === -1 || para < 0 || para >= f.length) { ev.preventDefault(); f[ev.shiftKey ? f.length - 1 : 0].focus(); }
  }
  // quem fica um tempo sem achar nada vê um brilho rápido num ponto que falta
  function cintilar(todos) {
    s.quieto = Date.now();
    var falta = s.caso.pistas.filter(function (p) { return !s.achadas[p.id]; });
    if (!falta.length || s.cartao || s.raiz.classList.contains("pcm-de-perto")) return;
    (todos ? falta : [falta[Math.floor(Math.random() * falta.length)]]).forEach(function (p) {
      var g = s.raiz.querySelector('[data-brilho="' + p.id + '"]'); if (!g) return;
      g.classList.remove("pcm-cintila"); void g.offsetWidth; g.classList.add("pcm-cintila");
    });
  }

  window.periciaCampo = { tem: tem, abrir: abrir, fechar: fechar, mirar: function (id) { if (s) mirar(id); }, estado: function () { return s; }, imagem: imagem, entrada: function (id) { return ENTRADA[id]; }, LUGAR: LUGAR };
})();
