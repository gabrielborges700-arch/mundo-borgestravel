/**
 * torre-subir.js — A TORRE DAS ERAS POR FORA (par: estilos/torre-subir.css; fotos: imagens/torre/)
 *
 * Em vez da lista de andares, a torre inteira, para subir. Cada andar é um arco
 * aberto para a época dele: Fidenas embaixo, Boston lá em cima. Andar trancado
 * tem uma grade de ferro. Venceu a missão, a relíquia vai para a chave do arco,
 * o elevador leva o aprendiz para cima e a grade seguinte se ergue. As oito
 * relíquias acendem a rosácea do alto.
 *
 *   torreSubir.abrir()          entra na torre, no andar em que a pessoa está
 *   torreSubir.voltou()         o torre-eras.js chama quando a janela de um andar
 *                               fecha: se há vitória nova, faz a subida
 *   torreSubir.vestir(j, n)     põe a foto da época no alto da janela do andar n
 *
 * Os textos, as missões, as simulações e o que fica salvo continuam no
 * torre-eras.js; aqui só se lê (torreEras.estado e torreEras.andarAberto).
 * Se as fotos não chegarem, abre a lista de sempre.
 * Para desfazer: tirar do index.html as duas linhas (este js e o css).
 */
(function () {
  "use strict";
  var X = window.expansoesReino, T = window.torreEras;
  if (!X || !T || typeof document === "undefined") return;
  var P = "imagens/torre/", V = ".webp?fr=50", A = T.DADOS.andares, N = A.length, s = null;
  var FOCO = [52, 34, 40, 62, 42, 58, 62, 48]; // altura do que importa em cada foto, em %, para a faixa da janela
  var VIDROS = ["#f0b040", "#e2452e", "#35b7b7", "#ee6b24", "#f2cf3c", "#9a5ad0", "#3fae5a", "#3a93d8"];

  function vencidos() { var e = T.estado().andares, l = {}; A.forEach(function (a) { l[a.numero] = !!(e[a.numero] && e[a.numero].vitoria); }); return l; }
  function quantos(v) { return A.filter(function (a) { return v[a.numero]; }).length; }
  function atual(v) { for (var i = 0; i < N; i++) if (!v[A[i].numero] && T.andarAberto(A[i].numero)) return A[i].numero; return N; }
  function parado() { return menosMovimento() || document.documentElement.classList.contains("ex-menos-movimento"); }
  function som(tipo) { if (typeof somTocar === "function") somTocar(tipo); }
  function depoisDe(ms, fn) { var dono = s, t = setTimeout(function () { if (s === dono) fn(); }, ms); s.tempos.push(t); }
  function emblema(e, tam) { return (window.emblemas && emblemas.emSvg(e, 50, 50, tam)) || '<text x="50" y="66" text-anchor="middle" font-size="46">' + e + "</text>"; }
  function foto(nome, classe) { return '<img class="' + classe + '" alt="" decoding="async" src="' + P + nome + V + '">'; }

  // ---------- montar ----------
  function andar(a, v) {
    var n = a.numero, li = document.createElement("li");
    li.className = "te8-andar te8-lado-" + (n % 2 ? "dir" : "esq");
    li.style.setProperty("--k", n - 1);
    li.innerHTML = '<button type="button" class="te8-arco"><span class="te8-modulo" aria-hidden="true"><span class="te8-vao">' +
      '<img class="te8-epoca" alt="" decoding="async" width="1280" height="860" src="' + P + "era-" + n + (s.leve ? "-p" : "") + V + '"></span><span class="te8-luz"></span>' + foto("grade" + (s.leve ? "-p" : ""), "te8-grade") + foto("arco" + (s.leve ? "-p" : ""), "te8-pedra") + "</span>" +
      '<svg class="te8-selo" viewBox="0 0 100 100" aria-hidden="true"></svg>' +
      '<span class="te8-placa"><small>' + escaparHTML(a.lugar.split(",")[0] + ", " + a.ano) + "</small><b>" + escaparHTML(a.titulo) + '</b><i class="te8-estado"></i></span></button>';
    li.querySelector(".te8-epoca").onerror = function () { this.remove(); };
    li.querySelector("button").addEventListener("click", function () { entrar(n); });
    s.andares[n] = li;
    pintarAndar(a, v);
    return li;
  }
  function pintarAndar(a, v) {
    var n = a.numero, li = s.andares[n], feito = v[n], livre = T.andarAberto(n), b = li.querySelector("button");
    li.classList.toggle("te8-feito", feito); li.classList.toggle("te8-trancado", !livre); li.classList.toggle("te8-agora", livre && !feito);
    li.querySelector(".te8-selo").innerHTML = '<circle cx="50" cy="50" r="46" class="te8-aro"/><circle cx="50" cy="50" r="38" class="te8-fundo"/>' +
      (feito ? emblema(a.reliquia.icone, 58) : '<text x="50" y="68" text-anchor="middle">' + n + "</text>");
    var estado = feito ? "Relíquia: " + a.reliquia.nome : livre ? "Portal aberto" : "Vença o Andar " + (n - 1) + " para erguer a grade";
    li.querySelector(".te8-estado").textContent = estado;
    b.setAttribute("aria-label", "Andar " + n + ": " + a.titulo + ". " + a.lugar + ", " + a.ano + ". " + estado);
    b.setAttribute("aria-disabled", livre ? "false" : "true");
  }
  function rosacea(v, tudo) { // um gomo por relíquia, no sentido do relógio a partir do alto
    var h = "", k, a0, a1;
    function p(r, a) { return (50 + r * Math.cos(a)).toFixed(2) + " " + (50 + r * Math.sin(a)).toFixed(2); }
    for (k = 0; k < N; k++) {
      a0 = (k - 0.5) / N * 2 * Math.PI - Math.PI / 2; a1 = a0 + 2 * Math.PI / N;
      h += '<path class="te8-gomo' + (v[A[k].numero] ? " te8-aceso" : "") + '" style="--cor:' + VIDROS[k] + '" d="M' + p(21, a0) + " L" + p(50, a0) + " A50 50 0 0 1 " + p(50, a1) + " L" + p(21, a1) + ' A21 21 0 0 0 ' + p(21, a0) + 'Z"/>';
    }
    return h + '<circle class="te8-ampulheta' + (tudo ? " te8-aceso" : "") + '" cx="50" cy="50" r="20.5"/>';
  }
  function placar(v) {
    var q = quantos(v);
    s.raiz.querySelector(".te8-placar").innerHTML = "<b>" + q + "</b> de " + N + " relíquias";
    s.raiz.querySelector(".te8-rosacea").innerHTML = rosacea(v, q === N);
    s.raiz.classList.toggle("te8-completa", q === N);
  }

  function abrir() {
    if (s) return;
    var v = vencidos(), raiz = document.createElement("div"), larg = Math.min(window.innerWidth * 0.9, 780), leve = larg * Math.min(2, window.devicePixelRatio || 1) < 900;
    raiz.id = "torre-subir"; raiz.className = "te8-cena te8-esperando"; raiz.tabIndex = -1;
    raiz.setAttribute("role", "dialog"); raiz.setAttribute("aria-modal", "true"); raiz.setAttribute("aria-label", "A Torre das Eras");
    s = { raiz: raiz, leve: leve, andares: {}, viu: v, tempos: [], quadro: 0, quemAbriu: document.activeElement, piso: atual(v) };
    var p = leve ? "-p" : "";
    raiz.innerHTML = '<div class="te8-rolagem" tabindex="-1"><div class="te8-mundo"><div class="te8-ceu" aria-hidden="true"><div class="te8-estrelas"></div>' +
      [[8, 12, 34, 0], [26, 62, 46, -30], [43, -8, 40, -55], [58, 55, 38, -12], [71, 4, 30, -70], [84, 66, 26, -44]].map(function (n) { return '<img class="te8-nuvem" alt="" src="imagens/mapa/nuvem.webp?fr=50" style="bottom:' + n[0] + "%;left:" + n[1] + "%;width:" + n[2] + "%;animation-delay:" + n[3] + 's">'; }).join("") + "</div>" +
      '<div class="te8-chao">' + foto("terra", "te8-terra") + '<div class="te8-fala"><img alt="" src="imagens/retratos/mago.webp?fr=50"><p><strong>Mago Aurelius:</strong> “Cada arco desta torre se abre para um momento real em que a engenharia aprendeu na marra. Comece por baixo: cada missão vencida ergue a grade de cima.”<small>' + escaparHTML(T.DADOS.aviso) + "</small></p></div></div>" +
      foto("base" + p, "te8-base") + '<ol class="te8-andares"></ol>' +
      '<div class="te8-alto">' + foto("topo" + p, "te8-telhado") + '<svg class="te8-rosacea" viewBox="0 0 100 100" aria-hidden="true"></svg></div>' +
      '<div class="te8-elevador" aria-hidden="true"><i class="te8-corda"></i>' + foto("cesto" + p, "te8-cesto") + '<img class="te8-heroi" alt="" src="imagens/trilhas/heroi.webp?fr=50"></div></div></div>' +
      '<header class="te8-topo"><button type="button" class="te8-sair"><span aria-hidden="true">‹</span> Sair</button><h2>A Torre das Eras</h2><p class="te8-placar"></p></header>' +
      '<button type="button" class="te8-lista">Ver em lista</button><div class="te8-festa" aria-live="polite"></div>';
    document.body.appendChild(raiz); document.body.classList.add("te8-aberta");
    s.rolagem = raiz.querySelector(".te8-rolagem"); s.mundo = raiz.querySelector(".te8-mundo"); s.elevador = raiz.querySelector(".te8-elevador");
    var ol = raiz.querySelector(".te8-andares");
    A.forEach(function (a) { ol.appendChild(andar(a, v)); });
    placar(v); levar(s.piso, true);
    raiz.querySelector(".te8-sair").addEventListener("click", function () { fechar(); });
    raiz.querySelector(".te8-lista").addEventListener("click", function () { T.abrir(); });
    raiz.querySelectorAll(".te8-ceu img, .te8-elevador img, .te8-terra, .te8-fala img").forEach(function (i) { i.addEventListener("error", function () { i.remove(); }); });
    ["wheel", "touchstart", "mousedown"].forEach(function (e) { s.rolagem.addEventListener(e, function () { if (s) s.viagem = null; }, { passive: true }); });
    s.rolagem.addEventListener("scroll", profundidade, { passive: true });
    window.addEventListener("resize", aoMedir); window.addEventListener("keydown", teclas, true);
    raiz.focus({ preventScroll: true });
    // sem a pedra do arco não há torre: volta a lista
    var dono = s, pedra = new Image();
    pedra.onload = function () {
      if (s !== dono) return;
      raiz.classList.remove("te8-esperando");
      var novato = !quantos(v) && !parado();
      s.rolagem.scrollTop = novato ? 0 : lugar(s.piso);
      profundidade();
      if (novato) depoisDe(900, function () { viajar(lugar(1), 3600); }); // desce do telhado até a porta
    };
    pedra.onerror = function () { if (s === dono) { fechar(true); T.abrir(); } };
    pedra.src = P + "arco" + p + V;
  }
  function fechar(seco) {
    if (!s) return;
    var velho = s; s = null;
    velho.tempos.forEach(clearTimeout); cancelAnimationFrame(velho.quadro);
    window.removeEventListener("resize", aoMedir); window.removeEventListener("keydown", teclas, true);
    document.body.classList.remove("te8-aberta"); velho.raiz.classList.add("te8-saindo");
    if (seco || parado()) velho.raiz.remove(); else setTimeout(function () { velho.raiz.remove(); }, 320);
    X.atualizarPortal("torre");
    if (velho.quemAbriu && document.contains(velho.quemAbriu)) try { velho.quemAbriu.focus({ preventScroll: true }); } catch (e) {}
  }
  function teclas(ev) {
    if (!s || X.janelaAberta()) return; // com a janela do andar aberta, as teclas são dela
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); fechar(); return; }
    if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
      ev.preventDefault();
      var foco = 0; for (var n in s.andares) if (s.andares[n].contains(document.activeElement)) foco = +n;
      focar(foco ? Math.max(1, Math.min(N, foco + (ev.key === "ArrowUp" ? 1 : -1))) : s.piso);
      return;
    }
    if (ev.key === "Tab") {
      var l = Array.prototype.filter.call(s.raiz.querySelectorAll("button"), function (b) { return b.offsetParent !== null; }), i = l.indexOf(document.activeElement);
      if (ev.shiftKey ? i <= 0 : i === l.length - 1) { ev.preventDefault(); l[ev.shiftKey ? l.length - 1 : 0].focus(); }
    }
  }
  function focar(n) { s.andares[n].querySelector("button").focus({ preventScroll: true }); viajar(lugar(n), 420); }

  // ---------- a câmera ----------
  function lugar(n) { var li = s.andares[n]; return Math.max(0, li.offsetTop + li.offsetParent.offsetTop + li.offsetHeight / 2 - s.rolagem.clientHeight * 0.53); }
  function viajar(para, tempo, fim) {
    var de = s.rolagem.scrollTop, t0 = null, dono = s, esta = s.viagem = {};
    if (parado() || !tempo) { s.rolagem.scrollTop = para; if (fim) fim(); return; }
    requestAnimationFrame(function passo(t) {
      if (s !== dono) return;
      if (s.viagem !== esta) { if (fim) fim(); return; } // a pessoa pegou na rolagem: a câmera solta
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / tempo), g = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      s.rolagem.scrollTop = de + (para - de) * g;
      if (p < 1) requestAnimationFrame(passo); else { s.viagem = null; if (fim) fim(); }
    });
  }
  function livrarTexto() { // a placa que passa por baixo do alto da tela ou do "Ver em lista" some, para um texto não cair em cima do outro
    var fim = s.raiz.querySelector(".te8-sair").getBoundingClientRect().bottom + 6, l = s.raiz.querySelector(".te8-lista").getBoundingClientRect(), sob = {}, n, r;
    for (n in s.andares) { r = s.andares[n].querySelector(".te8-placa").getBoundingClientRect(); sob[n] = r.top < fim || (r.right > l.left - 6 && r.left < l.right && r.bottom > l.top - 6 && r.top < l.bottom); }
    for (n in sob) s.andares[n].classList.toggle("te8-sob", sob[n]);
  }
  function profundidade() { // a paisagem de cada arco anda um pouco menos que a pedra
    if (!s || s.quadro) return;
    s.quadro = requestAnimationFrame(function () {
      if (!s) return;
      s.quadro = 0;
      livrarTexto();
      if (parado()) return;
      var alto = s.rolagem.clientHeight, y = s.rolagem.scrollTop;
      for (var n in s.andares) {
        var li = s.andares[n], meio = li.offsetTop + li.offsetParent.offsetTop + li.offsetHeight / 2 - y, f = Math.max(-1, Math.min(1, (meio - alto / 2) / (alto / 2 + li.offsetHeight / 2))), i = li.querySelector(".te8-epoca");
        if (i && Math.abs(f) < 1) i.style.transform = "translateY(" + (-50 - f * 6).toFixed(2) + "%)";
      }
    });
  }
  function aoMedir() { if (s) { s.rolagem.scrollTop = lugar(s.piso); profundidade(); } }
  function levar(n, seco) { s.piso = n; s.elevador.classList.toggle("te8-parado", !!seco || parado()); s.elevador.style.setProperty("--piso", n - 1); }

  // ---------- entrar num andar e voltar dele ----------
  function entrar(n) {
    if (s.subindo) return;
    if (!T.andarAberto(n)) {
      var li = s.andares[n]; li.classList.remove("te8-treme"); void li.offsetWidth; li.classList.add("te8-treme");
      som("erro");
      if (typeof mostrarToast === "function") mostrarToast("Vença a missão do Andar " + (n - 1) + " para erguer esta grade.", "🔒");
      return;
    }
    som("clique"); s.viagem = null;
    T.abrirAndar(n);
  }
  function voltou() {
    if (!s) return;
    var antes = s.viu, v = vencidos(), novo = 0;
    A.forEach(function (a) { if (v[a.numero] && !antes[a.numero]) novo = a.numero; });
    s.viu = v;
    if (!novo) return;
    var a = A.filter(function (x) { return x.numero === novo; })[0], calma = parado();
    s.subindo = true;
    s.rolagem.scrollTop = lugar(novo);
    depoisDe(calma ? 0 : 450, function () {
      pintarAndar(a, v); placar(v); s.andares[novo].classList.add("te8-ganhou"); som("conquista");
      depoisDe(calma ? 0 : 1300, function () { if (novo < N) subir(novo + 1, v); else coroar(); });
    });
  }
  function subir(n, v) {
    var a = A.filter(function (x) { return x.numero === n; })[0];
    levar(n);
    viajar(lugar(n), 2300);
    depoisDe(parado() ? 0 : 2250, function () {
      pintarAndar(a, v); som("reino"); // a grade se ergue pela transição do css
      s.subindo = false;
      s.andares[n].querySelector("button").focus({ preventScroll: true });
    });
  }
  function coroar() { // as oito relíquias: a câmera sobe até a rosácea e os vidros acendem um por um
    var calma = parado(), gomos = s.raiz.querySelectorAll(".te8-gomo"), meio = s.raiz.querySelector(".te8-ampulheta"), alto = s.raiz.querySelector(".te8-rosacea");
    s.raiz.classList.remove("te8-completa");
    gomos.forEach(function (g) { g.classList.remove("te8-aceso"); }); meio.classList.remove("te8-aceso");
    var r = alto.getBoundingClientRect(), para = Math.max(0, s.rolagem.scrollTop + r.top + r.height / 2 - s.rolagem.clientHeight * 0.42);
    viajar(para, 2400);
    gomos.forEach(function (g, i) { depoisDe(calma ? 0 : 2300 + i * 260, function () { g.classList.add("te8-aceso"); som("xp"); }); });
    depoisDe(calma ? 60 : 2300 + N * 260 + 300, function () {
      meio.classList.add("te8-aceso"); s.raiz.classList.add("te8-completa"); som("reino"); s.subindo = false;
      var f = s.raiz.querySelector(".te8-festa"), b = document.createElement("button");
      f.innerHTML = "<h3>" + escaparHTML(T.DADOS.topo.nome) + "</h3><p>Oito épocas, oito obras, oito relíquias. A rosácea inteira acendeu, e a luz dela agora se vê do reino todo.</p>";
      b.type = "button"; b.textContent = "Descer a torre"; b.addEventListener("click", function () { f.innerHTML = ""; focar(1); });
      f.appendChild(b); b.focus({ preventScroll: true });
    });
  }

  // ---------- a foto da época no alto da janela do andar ----------
  function vestir(j, n) {
    if (!j || !j.painel) return;
    function por() {
      var faixa = j.painel.querySelector(".pt-faixa-janela"), i = faixa && faixa.querySelector(".te8-faixa");
      if (!faixa) return false;
      j.painel.classList.toggle("te8-vestida", !!n);
      if (!n) { if (i) i.remove(); return true; }
      if (i && i.dataset.n === String(n)) return true;
      if (i) i.remove();
      i = new Image(); i.className = "te8-faixa"; i.alt = ""; i.dataset.n = n; i.style.objectPosition = "50% " + FOCO[n - 1] + "%";
      i.onerror = function () { i.remove(); j.painel.classList.remove("te8-vestida"); };
      i.src = P + "era-" + n + (window.innerWidth < 768 ? "-p" : "") + V;
      faixa.appendChild(i);
      return true;
    }
    if (!por()) { requestAnimationFrame(por); setTimeout(por, 80); } // a faixa entra logo depois da janela (pintura.js)
  }

  window.torreSubir = { abrir: abrir, fechar: fechar, voltou: voltou, vestir: vestir, aberta: function () { return !!s; }, estado: function () { return s; } };
})();
