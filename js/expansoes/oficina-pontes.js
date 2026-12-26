/**
 * oficina-pontes.js — A OFICINA DAS PONTES (jornada de 26/12/2026, pacote J1)
 *
 * Um jogo de montar treliças: a pessoa liga os pontos com barras, toca em
 * "Testar" e a carroça atravessa. As forças vêm da conta de verdade
 * (oficina-conta.js); as cores são as do resto do site: quem é puxada (vermelho) e quem é empurrada
 * (azul); a barra que passa do limite parte.
 *
 * Partes deste arquivo:
 *   1. progresso guardado          4. o teste (carroça, quebra, queda)
 *   2. a escolha do desafio        5. o resultado e a folha "Ver a conta"
 *   3. a bancada (montar)          6. entrada no jogo (portal, conquistas)
 *
 * Progresso: chave própria "borgestravel_oficina" = { niveis: { 3: { estrelas,
 * melhor (menor custo aprovado), barras (o último desenho) } }, livre: [...] }.
 * O save antigo do jogo não muda. Nada fica trancado.
 *
 * O capítulo 2 (torres ao vento, desafios 101 a 106) usa esta mesma bancada; o que
 * só as torres têm está em oficina-torres.js (TR). Sem ele, ficam só as pontes.
 *
 * Precisa de: oficina-niveis.js, oficina-conta.js, oficina-desenho.js, expansoes.js.
 * O visual fica em estilos/oficina-pontes.css.
 */
(function () {
  "use strict";
  if (typeof window.oficinaConta === "undefined" || typeof window.oficinaDesenho === "undefined" || typeof window.expansoesReino === "undefined") return;

  var C = window.oficinaConta, D = window.oficinaDesenho, X = window.expansoesReino;
  var TR = window.oficinaTorres || null, TORRES = TR ? OFICINA_TORRES : [];
  var CHAVE = "borgestravel_oficina";
  var MOEDA = "🪙";
  var j = null; // o jogo aberto (tudo o que muda fica aqui)

  function parado() { return menosMovimento() || document.documentElement.classList.contains("ex-menos-movimento"); }
  function som(t) { if (typeof somTocar === "function") somTocar(t); }
  function el(tag, classe, html) { var e = criarElemento(tag, classe); if (html != null) e.innerHTML = html; return e; }
  function n1(v, casas) { return numeroBR(v, casas == null ? 1 : casas); }
  // duas forças lado a lado: com casas bastantes para a diferença aparecer (10,3 t e 10,0 t, e não 10 t e 10 t)
  function comparar(a, b) { var c = Math.abs(Math.abs(a) - Math.abs(b)) < 1 ? 2 : 1; return [a, b].map(function (k) { return n1(Math.abs(k) / 10, c) + " t"; }); }
  function toneladas(kN) { return n1(Math.abs(kN) / 10, Math.abs(kN) < 100 ? 1 : 0) + " t"; }

  // =============== 1. Progresso ===============
  function progresso() { var p = X.lerEstado(CHAVE); if (!p.niveis || typeof p.niveis !== "object") p.niveis = {}; return p; }
  function doNivel(p, id) { return p.niveis[id] || (p.niveis[id] = {}); }
  function estrelasDe(id) { var q = progresso().niveis[id]; return q && q.estrelas || 0; }
  function resumo(lista) { // sem lista: as doze pontes
    var feitos = 0, soma = 0, ouros = 0;
    (lista || OFICINA_NIVEIS).forEach(function (n) { var e = estrelasDe(n.id); if (e) feitos++; if (e === 3) ouros++; soma += e; });
    return { feitos: feitos, estrelas: soma, ouros: ouros, total: (lista || OFICINA_NIVEIS).length };
  }
  function proximoNivel() { return OFICINA_NIVEIS.concat(TORRES).find(function (n) { return !estrelasDe(n.id); }) || null; }
  function guardarDesenho() {
    if (j.historia) return;
    var p = progresso();
    if (j.nivel.livre) p.livre = compactar(j.barras); else doNivel(p, j.nivel.id).barras = compactar(j.barras);
    X.gravarEstado(CHAVE, p);
  }
  // barra guardada curtinha: [x1, y1, x2, y2, "madeira"]
  function compactar(bs) { return bs.map(function (b) { return [b.x1, b.y1, b.x2, b.y2, b.mat]; }); }
  function abrirDesenho(lista, nivel) {
    if (!Array.isArray(lista)) return [];
    return lista.filter(function (b) {
      return Array.isArray(b) && b.length === 5 && b.slice(0, 4).every(Number.isInteger) && nivel.materiais.indexOf(b[4]) >= 0 &&
        dentro(nivel, b[0], b[1]) && dentro(nivel, b[2], b[3]) && (b[0] !== b[2] || b[1] !== b[3]);
    }).map(function (b) { return { x1: b[0], y1: b[1], x2: b[2], y2: b[3], mat: b[4] }; });
  }

  // =============== O modelo: do desenho para nós e barras ===============
  function dentro(nivel, x, y) {
    if (nivel.torre && y === 0) return nivel.bases.indexOf(x) >= 0;
    return x >= 0 && x <= nivel.vao && y <= nivel.alto && y >= -nivel.baixo;
  }
  function modelo(nivel, desenho) {
    if (nivel.torre) return TR.modelo(nivel, desenho);
    var nos = [], onde = {}, lista = [];
    function no(x, y) {
      var k = x + "," + y;
      if (!(k in onde)) {
        var n = { x: x, y: y };
        if ((x === 0 && y === 0) || (nivel.ancoras || []).some(function (a) { return a[0] === x && a[1] === y; })) n.fx = n.fy = true;
        if (x === nivel.vao && y === 0) n.fy = true; // a outra margem é um apoio que desliza
        onde[k] = nos.length; nos.push(n);
      }
      return onde[k];
    }
    for (var x = 0; x < nivel.vao; x += 2) lista.push({ a: no(x, 0), b: no(x + 2, 0), mat: "piso" });
    desenho.forEach(function (b, i) { lista.push({ a: no(b.x1, b.y1), b: no(b.x2, b.y2), mat: b.mat, doDesenho: i, numero: i + 1 }); });
    lista.forEach(function (b) { b.L = C.comprimento(nos, b); });
    return { nos: nos, barras: lista };
  }
  function carga(nivel) { return OFICINA_CARGAS[j && nivel.livre ? j.cargaLivre : nivel.carga]; }
  function tipoCarga(nivel) { return nivel.livre ? j.cargaLivre : nivel.carga; }
  function custo(nivel, desenho) { var m = modelo(nivel, desenho); return C.custo(m.nos, m.barras); }
  function avaliar(nivel, desenho, qual) { // usado pelo jogo e pelos testes
    if (nivel.torre) return TR.avaliar(nivel, desenho);
    var m = modelo(nivel, desenho), t = C.travessia(m.nos, m.barras, OFICINA_CARGAS[qual || nivel.carga], 0, nivel.vao, 0.25);
    var c = C.custo(m.nos, m.barras), cabe = nivel.livre || c <= nivel.orcamento;
    t.modelo = m; t.custo = c; t.cabe = cabe;
    t.estrelas = !t.mecanismo && t.passa && cabe ? (nivel.livre ? 1 : c <= nivel.ouro ? 3 : c <= nivel.prata ? 2 : 1) : 0;
    return t;
  }

  // =============== 2. A escolha do desafio ===============
  // `historia` (só a primeira ponte usa, js/expansoes/primeira-ponte.js) toma conta das falas, do que se pode montar e do fim
  function abrir(id, historia) {
    if (j) fechar();
    var raiz = el("div", "of-cena"), quemAbriu = document.activeElement;
    raiz.id = "oficina";
    raiz.setAttribute("role", "dialog"); raiz.setAttribute("aria-modal", "true"); raiz.setAttribute("aria-label", "Oficina das Pontes");
    document.body.appendChild(raiz);
    document.body.classList.add("of-aberta");
    j = { raiz: raiz, quemAbriu: quemAbriu, cargaLivre: "torre", historia: historia || null };
    window.addEventListener("keydown", teclas, true);
    window.addEventListener("resize", aoMudarTela);
    void raiz.offsetWidth;
    raiz.classList.add("of-visivel");
    if (id) entrarNoNivel(id); else mostrarEscolha();
  }
  function fechar() {
    if (!j) return;
    var raiz = j.raiz, volta = j.quemAbriu;
    pararQuadros();
    j = null;
    window.removeEventListener("keydown", teclas, true);
    window.removeEventListener("resize", aoMudarTela);
    document.body.classList.remove("of-aberta");
    raiz.classList.remove("of-visivel");
    setTimeout(function () { raiz.remove(); }, parado() ? 0 : 300);
    X.atualizarPortal("oficina");
    if (volta && document.contains(volta)) try { volta.focus({ preventScroll: true }); } catch (e) {}
  }
  function estrelasHTML(q) { return '<span class="of-estrelas" role="img" aria-label="' + q + " de 3 estrelas" + '">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= q ? "of-cheia" : "") + '">★</i>'; }).join("") + "</span>"; }

  function mostrarEscolha() {
    pararQuadros();
    j.nivel = null;
    var r = resumo(OFICINA_NIVEIS.concat(TORRES)), prox = proximoNivel();
    var t = el("div", "of-escolha");
    t.innerHTML = '<header class="of-topo"><button type="button" class="of-botao of-sair" aria-label="Sair da Oficina"><span aria-hidden="true">‹</span> Sair</button>' +
      '<div class="of-titulo"><h2 class="font-display" tabindex="-1">Oficina das Pontes</h2><p>Monte a treliça, teste e veja a força em cada barra.</p></div>' +
      '<span class="of-placar" title="Estrelas ganhas">★ ' + r.estrelas + "<small> de " + 3 * r.total + "</small></span></header><div class=\"of-grade\"></div>";
    var grade = t.querySelector(".of-grade");
    function capitulo(titulo, texto) { if (!TORRES.length) return; var c = el("div", "of-capitulo", '<h3 class="font-display">' + titulo + "</h3><p>" + texto + "</p>"); grade.appendChild(c); }
    capitulo("Capítulo 1: Pontes", "A carga anda e cada barra trabalha na sua hora.");
    OFICINA_NIVEIS.concat([OFICINA_LIVRE], TORRES).forEach(function (n) {
      if (n === TORRES[0]) capitulo("Capítulo 2: Torres ao vento", "O peso fica parado no alto, e o vento sopra dos dois lados.");
      var e = n.livre ? 0 : estrelasDe(n.id), b = el("button", "of-cartao" + (prox && prox.id === n.id ? " of-proximo" : "") + (e ? " of-feito" : "") + (n.livre ? " of-livre" : ""));
      b.type = "button";
      b.setAttribute("data-nivel", n.id);
      b.innerHTML = '<img alt="" loading="lazy" width="320" height="200" src="' + D.PASTA + "mini-" + (n.livre ? "livre" : (n.torre ? "t" : "n") + n.id) + '.webp"><span class="of-cartao-num font-display">' + (n.livre ? "✦" : n.num || n.id) + '</span>' +
        '<span class="of-cartao-texto"><strong class="font-display"></strong><small></small>' + (n.livre ? "" : estrelasHTML(e)) + "</span>";
      b.querySelector("strong").textContent = n.nome;
      b.querySelector("small").textContent = n.livre ? "Sem orçamento, todos os materiais" : n.torre ? n.prontas[n.prontas.length - 1][3] + " m de altura · " + toneladas(TR.pesoDe(n)) + " no alto" : n.vao + " m · " + OFICINA_CARGAS[n.carga].nome.toLowerCase().replace("o grande sino da catedral", "o grande sino");
      if (prox && prox.id === n.id) b.setAttribute("aria-describedby", "of-aqui");
      b.addEventListener("click", function () { som("papel"); entrarNoNivel(n.id); });
      grade.appendChild(b);
    });
    t.querySelector(".of-sair").addEventListener("click", function () { som("clique"); fechar(); });
    j.raiz.replaceChildren(t);
    t.querySelector("h2").focus({ preventScroll: true });
    var alvo = prox && t.querySelector('[data-nivel="' + prox.id + '"]');
    if (alvo && r.feitos) alvo.scrollIntoView({ block: "center" });
  }

  // =============== 3. A bancada ===============
  function entrarNoNivel(id) {
    var n = OFICINA_NIVEIS.concat([OFICINA_LIVRE], TORRES).find(function (q) { return q.id === id; });
    if (!n) return mostrarEscolha();
    pararQuadros();
    var p = progresso(), salvo = j.historia ? [] : n.livre ? p.livre : (p.niveis[id] || {}).barras;
    j.nivel = n; j.barras = abrirDesenho(salvo, n); j.passado = []; j.mat = n.materiais[0]; j.apagar = false; j.inicio = null; j.mira = null; j.escolhida = null;
    j.modo = "montar"; j.dica = 0; j.fantasma = null; j.teste = null; j.cursor = [n.torre ? n.bases[0] : 0, 0]; j.teclado = false; j.fala = ""; j.ajuda = !n.livre && id === 1 && !estrelasDe(1) && !j.historia;
    montarTela(n);
    var im = j.foto, esta = j, faltam = 2;
    j.raiz.classList.add("of-carregando");
    function chegou() {
      if (j !== esta || esta.nivel !== n) return;
      if (--faltam) return;
      j.raiz.classList.remove("of-carregando");
      medir(); atualizarPainel(); pedirQuadro();
    }
    im.onload = function () { chegou(); };
    im.onerror = function () { im.onerror = null; im.src = D.paisagem(n); }; // sem a foto, uma paisagem simples
    im.src = D.PASTA + (n.foto || "n" + (n.livre ? 12 : n.id)) + ".webp";
    D.carregar(chegou);
  }

  function montarTela(n) {
    var t = el("div", "of-bancada"), q = n.torre ? { total: TR.pesoDe(n), nome: "vento de " + toneladas(TR.ventoDe(n)) } : OFICINA_CARGAS[tipoCarga(n)];
    t.innerHTML = '<img class="of-foto" alt=""><canvas class="of-tela" tabindex="0" role="application"></canvas>' +
      '<header class="of-topo"><button type="button" class="of-botao of-voltar"><span aria-hidden="true">‹</span> Desafios</button>' +
      '<div class="of-titulo"><h2 class="font-display"></h2><p class="of-missao" aria-live="polite"></p></div>' +
      '<span class="of-carga"></span></header>' +
      '<div class="of-ficha" hidden></div>' +
      '<footer class="of-mesa"><div class="of-materiais" role="group" aria-label="Material"></div>' +
      '<div class="of-ferramentas" role="group" aria-label="Ferramentas"></div>' +
      '<div class="of-custo"><span class="of-custo-num"></span><span class="of-barra"><i></i></span></div>' +
      '<button type="button" class="of-testar font-display">Testar</button></footer><div class="of-folha" hidden></div>';
    t.querySelector("h2").textContent = n.livre ? n.nome : (n.num || n.id) + ". " + n.nome;
    t.querySelector(".of-tela").setAttribute("aria-label", "Bancada de montagem. Setas movem o ponto, Enter marca o começo e o fim da barra, Delete apaga, T testa.");
    j.foto = t.querySelector(".of-foto"); j.tela = t.querySelector(".of-tela"); j.ctx = j.tela.getContext("2d");
    j.missao = t.querySelector(".of-missao"); j.ficha = t.querySelector(".of-ficha"); j.mesa = t.querySelector(".of-mesa"); j.folha = t.querySelector(".of-folha"); j.topo = t.querySelector(".of-topo");
    t.querySelector(".of-voltar").addEventListener("click", function () { som("papel"); mostrarEscolha(); });
    t.querySelector(".of-testar").addEventListener("click", function () { if (j.modo === "montar") testar(); else voltarAMontar(); });

    // a carga: num desafio é fixa; na bancada livre a pessoa escolhe
    var alvo = t.querySelector(".of-carga");
    if (n.livre) {
      var s = el("select", "of-escolher-carga");
      s.setAttribute("aria-label", "Quem atravessa");
      Object.keys(OFICINA_CARGAS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = OFICINA_CARGAS[k].nome + " (" + toneladas(OFICINA_CARGAS[k].total) + ")"; o.selected = k === j.cargaLivre; s.appendChild(o); });
      s.addEventListener("change", function () { j.cargaLivre = s.value; if (j.modo !== "montar") voltarAMontar(); pedirQuadro(); });
      alvo.appendChild(s);
    } else alvo.innerHTML = '<img alt="" src="' + D.PASTA + "carga-" + (n.objeto || n.carga) + '.webp"><b>' + toneladas(q.total) + "</b><small>" + escaparHTML(q.nome) + "</small>";

    var caixa = t.querySelector(".of-materiais");
    n.materiais.forEach(function (m) {
      var M = C.MATERIAIS[m], b = el("button", "of-material of-m-" + m, '<i aria-hidden="true"></i><span>' + M.nome + "</span><small>" + M.preco + " por metro</small>");
      b.type = "button"; b.setAttribute("data-mat", m);
      b.addEventListener("click", function () { som("clique"); j.mat = m; j.apagar = false; limparEscolha(); atualizarPainel(); });
      caixa.appendChild(b);
    });
    var f = t.querySelector(".of-ferramentas");
    [["apagar", "🧽", "Apagar", function () { j.apagar = !j.apagar; limparEscolha(); atualizarPainel(); }],
     ["desfazer", "↩️", "Desfazer", desfazer],
     ["limpar", "🗑️", "Limpar", function () { if (!j.barras.length) return; lembrar(); j.barras = []; mudou(); falar("Bancada limpa. Se foi sem querer, toque em Desfazer."); }],
     ["dica", "💡", "Dica", darDica]].forEach(function (q) {
      var b = el("button", "of-ferramenta of-f-" + q[0], '<i aria-hidden="true">' + q[1] + "</i><span>" + q[2] + "</span>");
      b.type = "button"; b.addEventListener("click", function () { som("clique"); if (j.modo !== "montar") voltarAMontar(); q[3](); });
      f.appendChild(b);
    });
    ligarDedo(j.tela);
    j.raiz.replaceChildren(t);
    falar(n.missao);
    if (j.historia) j.historia.montar(t, j);
  }

  function falar(texto) { if (j.historia) return; j.fala = texto; if (j.missao) j.missao.textContent = texto; }
  function avisar(texto) { if (typeof mostrarToast === "function") mostrarToast(texto, "🔧"); else falar(texto); }

  function atualizarPainel() {
    if (!j || !j.nivel) return;
    var n = j.nivel, c = custo(n, j.barras), raiz = j.raiz, passou = !n.livre && c > n.orcamento;
    raiz.querySelectorAll(".of-material").forEach(function (b) { b.setAttribute("aria-pressed", String(!j.apagar && b.getAttribute("data-mat") === j.mat)); });
    raiz.querySelector(".of-f-apagar").setAttribute("aria-pressed", String(j.apagar));
    raiz.querySelector(".of-f-desfazer").disabled = !j.passado.length;
    raiz.querySelector(".of-f-limpar").disabled = !j.barras.length;
    var alvo = raiz.querySelector(".of-custo"), topo = n.livre ? 0 : n.orcamento;
    alvo.classList.toggle("of-estourou", passou);
    alvo.querySelector(".of-custo-num").innerHTML = MOEDA + " <b>" + c + "</b>" + (n.livre ? "<small> gastos</small>" : "<small> de " + n.orcamento + "</small>");
    var barra = alvo.querySelector(".of-barra");
    barra.hidden = !!n.livre;
    if (!n.livre) {
      barra.innerHTML = '<i style="width:' + Math.min(100, 100 * c / topo).toFixed(1) + '%"></i>' +
        '<em class="' + (c <= n.ouro ? "of-vale" : "") + '" style="left:' + 100 * n.ouro / topo + '%" title="Até ' + n.ouro + ': três estrelas">★★★</em>' +
        '<em class="' + (c <= n.prata ? "of-vale" : "") + '" style="left:' + 100 * n.prata / topo + '%" title="Até ' + n.prata + ': duas estrelas">★★</em>';
      barra.setAttribute("title", "Três estrelas até " + n.ouro + ", duas até " + n.prata);
    }
    var b = raiz.querySelector(".of-testar");
    b.textContent = j.modo === "montar" ? "Testar" : "Parar";
    b.classList.toggle("of-parar", j.modo !== "montar");
    b.disabled = j.modo === "montar" && passou;
    if (j.historia) j.historia.painel(b);
    raiz.querySelector(".of-bancada").classList.toggle("of-testando", j.modo !== "montar");
    if (passou) falar("Passou do orçamento. Tire uma barra ou troque o material.");
  }

  function lembrar() { j.passado.push(JSON.stringify(j.barras)); if (j.passado.length > 60) j.passado.shift(); }
  function desfazer() { if (!j.passado.length) return; j.barras = JSON.parse(j.passado.pop()); mudou(); }
  function mudou() {
    limparEscolha();
    j.numeros = false;
    guardarDesenho();
    if (j.nivel) falar(j.nivel.missao);
    atualizarPainel();
    pedirQuadro();
  }
  function limparEscolha() { j.inicio = null; j.mira = null; j.escolhida = null; j.ficha.hidden = true; pedirQuadro(); }

  // ---------- Regras de encaixe ----------
  function naBarra(b, x, y) { // o ponto está no meio desta barra?
    var dx = b.x2 - b.x1, dy = b.y2 - b.y1, t = (x - b.x1) * dy - (y - b.y1) * dx, p = (x - b.x1) * dx + (y - b.y1) * dy, L = dx * dx + dy * dy;
    return t === 0 && p > 0 && p < L;
  }
  function temNo(x, y) {
    var n = j.nivel;
    if (n.torre) { if (TR.pontos(n).some(function (a) { return a[0] === x && a[1] === y; })) return true; }
    else if (y === 0 && x % 2 === 0 && x >= 0 && x <= n.vao) return true;
    if ((n.ancoras || []).some(function (a) { return a[0] === x && a[1] === y; })) return true;
    return j.barras.some(function (b) { return (b.x1 === x && b.y1 === y) || (b.x2 === x && b.y2 === y); });
  }
  function todosNos() {
    var v = {}, n = j.nivel;
    if (n.torre) TR.pontos(n).forEach(function (a) { v[a] = a; });
    else for (var x = 0; x <= n.vao; x += 2) v[x + ",0"] = [x, 0];
    (n.ancoras || []).forEach(function (a) { v[a] = a; });
    j.barras.forEach(function (b) { v[[b.x1, b.y1]] = [b.x1, b.y1]; v[[b.x2, b.y2]] = [b.x2, b.y2]; });
    return Object.keys(v).map(function (k) { return v[k]; });
  }
  function mesma(a, b) { return (a.x1 === b.x1 && a.y1 === b.y1 && a.x2 === b.x2 && a.y2 === b.y2) || (a.x1 === b.x2 && a.y1 === b.y2 && a.x2 === b.x1 && a.y2 === b.y1); }
  // por que esta barra não pode? ("" = pode)
  function impedimento(p, q, mat) {
    var L = Math.hypot(p[0] - q[0], p[1] - q[1]), M = C.MATERIAIS[mat];
    if (!L) return "nada";
    if (j.nivel.torre) {
      if ([p, q].some(function (k) { return k[1] === 0 && !dentro(j.nivel, k[0], 0); })) return "No chão, só dá para apoiar nas sapatas de pedra.";
      if (p[1] === 0 && q[1] === 0) return "As sapatas já estão firmes no chão, não precisam de barra entre elas.";
      if (TR.jaLigado(j.nivel, p, q)) return "A peça pronta já liga esses pontos.";
      if (TR.meioDaPronta(j.nivel, p) || TR.meioDaPronta(j.nivel, q)) return "Aqui não há chapa de ferro. Ligue nas pontas da peça pronta.";
    }
    if (!dentro(j.nivel, q[0], q[1])) return "Fora da área de montagem.";
    if (L > M.maximo + 1e-9) return M.nome + " só vai até " + n1(M.maximo) + " m nesta oficina. Essa teria " + n1(L) + " m.";
    if (!j.nivel.torre && p[1] === 0 && q[1] === 0 && p[0] >= 0 && p[0] <= j.nivel.vao) return "O piso já liga esses pontos.";
    if (!temNo(p[0], p[1]) && !temNo(q[0], q[1])) return "Comece ou termine num ponto que já existe, senão a barra fica solta no ar.";
    return "";
  }
  // põe a barra, partindo-a nos nós que estão no caminho (senão ela passaria por cima sem se ligar)
  function porBarra(p, q, mat) {
    var ruim = impedimento(p, q, mat);
    if (j.historia && !j.historia.podePor({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] }, mesma)) { som("erro"); return false; }
    if (ruim) { if (ruim !== "nada") { falar(ruim); som("erro"); } return false; }
    var inteira = { x1: p[0], y1: p[1], x2: q[0], y2: q[1], mat: mat };
    var cortes = todosNos().filter(function (k) { return naBarra(inteira, k[0], k[1]); });
    cortes.push(p, q);
    cortes.sort(function (a, b) { return (a[0] - b[0]) || (a[1] - b[1]); });
    lembrar();
    // a ponta nova caiu no meio de outra barra? parte a outra também
    [p, q].forEach(function (k) {
      j.barras.slice().forEach(function (b) {
        if (!naBarra(b, k[0], k[1])) return;
        j.barras.splice(j.barras.indexOf(b), 1, { x1: b.x1, y1: b.y1, x2: k[0], y2: k[1], mat: b.mat }, { x1: k[0], y1: k[1], x2: b.x2, y2: b.y2, mat: b.mat });
      });
    });
    var pos = 0;
    for (var i = 1; i < cortes.length; i++) {
      var a = cortes[i - 1], b = cortes[i], nova = { x1: a[0], y1: a[1], x2: b[0], y2: b[1], mat: mat };
      if (j.nivel.torre ? TR.jaLigado(j.nivel, a, b) : a[1] === 0 && b[1] === 0) continue;
      var velha = j.barras.findIndex(function (v) { return mesma(v, nova); });
      if (velha >= 0) { if (j.barras[velha].mat !== mat) { j.barras[velha].mat = mat; pos++; } continue; }
      j.barras.push(nova); pos++;
    }
    if (!pos) { j.passado.pop(); return false; }
    som(mat === "madeira" ? "madeira" : "ferro");
    mudou();
    if (j.historia) j.historia.pos();
    return true;
  }
  function tirarBarra(i) { lembrar(); j.barras.splice(i, 1); som("papel"); mudou(); }

  // ---------- Dedo e mouse ----------
  function pontoPerto(px, py, comecando) {
    var m = D.metros(j.cam, px, py), n = j.nivel, raio = Math.max(0.62, 30 / j.cam.u), melhor = null, dist = 1e9;
    // os pontos que já existem puxam mais
    todosNos().forEach(function (k) { var d = Math.hypot(k[0] - m[0], k[1] - m[1]) * 0.72; if (d < dist && d < raio) { dist = d; melhor = k; } });
    var x = Math.round(m[0]), y = Math.round(m[1]);
    x = limitarEntre(x, 0, n.vao); y = limitarEntre(y, -n.baixo, n.alto);
    var d = Math.hypot(x - m[0], y - m[1]);
    if (d < dist && d < (comecando ? raio * 0.8 : 1.6)) melhor = [x, y];
    return melhor;
  }
  function barraPerto(px, py) {
    var m = D.metros(j.cam, px, py), melhor = -1, dist = Math.max(0.3, 16 / j.cam.u);
    j.barras.forEach(function (b, i) {
      var dx = b.x2 - b.x1, dy = b.y2 - b.y1, t = limitarEntre(((m[0] - b.x1) * dx + (m[1] - b.y1) * dy) / (dx * dx + dy * dy), 0.08, 0.92);
      var d = Math.hypot(b.x1 + t * dx - m[0], b.y1 + t * dy - m[1]);
      if (d < dist) { dist = d; melhor = i; }
    });
    return melhor;
  }
  function ligarDedo(tela) {
    var apertou = null;
    function onde(ev) { var r = tela.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
    tela.addEventListener("pointerdown", function (ev) {
      if (!j || !j.cam || (ev.button && ev.button !== 0)) return;
      if (j.modo !== "montar") { if (j.modo === "fim" && !j.historia) voltarAMontar(); return; }
      if (j.historia && !j.ajuda) return;
      ev.preventDefault(); tela.focus({ preventScroll: true });
      j.teclado = false;
      try { tela.setPointerCapture(ev.pointerId); } catch (e) {}
      var p = onde(ev), k = pontoPerto(p[0], p[1], true), b = barraPerto(p[0], p[1]);
      apertou = { x: p[0], y: p[1], andou: false, id: ev.pointerId };
      if (j.apagar) { if (b >= 0) tirarBarra(b); apertou.apagando = true; return; }
      // segundo toque: fecha a barra começada antes
      if (j.inicio && !j.arrastando && k) {
        var ini = j.inicio;
        j.inicio = null; j.mira = null;
        if (k[0] === ini[0] && k[1] === ini[1]) { limparEscolha(); apertou = null; return; }
        porBarra(ini, k, j.mat); apertou = null; pedirQuadro(); return;
      }
      if (k && (temNo(k[0], k[1]) || b < 0)) { j.inicio = k; j.arrastando = true; j.mira = k; j.escolhida = null; j.ficha.hidden = true; }
      else if (b >= 0) { j.inicio = null; escolherBarra(b); }
      pedirQuadro();
    });
    tela.addEventListener("pointermove", function (ev) {
      if (!j || !j.cam || j.modo !== "montar") return;
      var p = onde(ev);
      if (apertou && Math.hypot(p[0] - apertou.x, p[1] - apertou.y) > 9) apertou.andou = true;
      if (apertou && apertou.apagando) { var b = barraPerto(p[0], p[1]); if (b >= 0 && apertou.andou) tirarBarra(b); return; }
      j.dedo = ev.pointerType === "touch" ? p : null;
      var k = pontoPerto(p[0], p[1], !j.inicio);
      if (String(k) !== String(j.mira)) { j.mira = k; pedirQuadro(); }
      else if (j.dedo && j.arrastando) pedirQuadro();
    });
    function soltou(ev) {
      if (!j || !apertou || ev.pointerId !== apertou.id) return;
      var andou = apertou.andou;
      apertou = null;
      if (!j.arrastando) return;
      j.arrastando = false; j.dedo = null;
      var ini = j.inicio, k = j.mira;
      if (ev.type === "pointercancel") { limparEscolha(); return; }
      if (andou && k && (k[0] !== ini[0] || k[1] !== ini[1])) { j.inicio = null; j.mira = null; porBarra(ini, k, j.mat); pedirQuadro(); }
      else if (ini && !temNo(ini[0], ini[1])) { limparEscolha(); falar("Comece num ponto que já existe: uma chapa de ferro."); }
      else { falar("Agora toque onde a barra termina."); pedirQuadro(); } // toque simples: espera o segundo ponto
    }
    tela.addEventListener("pointerup", soltou);
    tela.addEventListener("pointercancel", soltou);
    tela.addEventListener("pointerleave", function () { if (j && !j.arrastando && !j.inicio && j.mira) { j.mira = null; pedirQuadro(); } });
    tela.addEventListener("contextmenu", function (ev) { ev.preventDefault(); if (!j || j.modo !== "montar") return; var p = onde(ev), b = barraPerto(p[0], p[1]); if (b >= 0) tirarBarra(b); });
  }

  // toque numa barra: a ficha dela
  function escolherBarra(i) {
    var b = j.barras[i], L = Math.hypot(b.x1 - b.x2, b.y1 - b.y2), M = C.MATERIAIS[b.mat], t = C.resistencia(M, L, 1), c = C.resistencia(M, L, -1);
    j.escolhida = i;
    j.ficha.hidden = false;
    j.ficha.innerHTML = '<button type="button" class="of-ficha-x" aria-label="Fechar a ficha">✕</button><strong class="font-display">' + M.nome + ", " + n1(L, 2) + " m</strong><p>Puxada, aguenta <b>" + toneladas(t.Rd) + "</b>. " +
      (M.soPuxa ? "Empurrada, não aguenta nada: cabo só puxa." : "Empurrada, aguenta <b>" + toneladas(c.Rd) + "</b>" + (c.modo === "flambagem" ? ", porque comprida assim ela entorta antes." : ".")) + '</p><div class="of-ficha-botoes"></div>';
    var caixa = j.ficha.querySelector(".of-ficha-botoes");
    j.nivel.materiais.forEach(function (m) {
      if (m === b.mat || L > C.MATERIAIS[m].maximo) return;
      caixa.appendChild(criarBotao("Trocar por " + C.MATERIAIS[m].nome.toLowerCase(), function () { lembrar(); j.barras[i].mat = m; som("clique"); mudou(); }));
    });
    caixa.appendChild(criarBotao("Apagar", function () { tirarBarra(i); }));
    j.ficha.querySelector(".of-ficha-x").addEventListener("click", limparEscolha);
    pedirQuadro();
  }

  function darDica() {
    j.dica++;
    if (j.dica === 1 || !j.nivel.gabarito) { falar("Dica: " + j.nivel.dica); if (j.nivel.gabarito) j.dica = 1; return; }
    j.fantasma = j.fantasma ? null : oficinaGabarito(j.nivel);
    falar(j.fantasma ? "Este é um desenho que funciona. Ligue os tracejados ou invente o seu." : "Dica: " + j.nivel.dica);
    pedirQuadro();
  }

  // ---------- Teclado ----------
  function teclas(ev) {
    if (!j) return;
    if (ev.key === "Escape") {
      ev.stopImmediatePropagation(); ev.preventDefault();
      if (j.historia) return j.historia.sair();
      if (!j.nivel) return fechar();
      if (!j.folha.hidden) return fecharFolha();
      if (j.modo !== "montar") return voltarAMontar();
      if (j.inicio || j.escolhida != null) return limparEscolha();
      return mostrarEscolha();
    }
    if (ev.key === "Tab") return prenderFoco(ev);
    if (!j.nivel || document.activeElement !== j.tela || j.modo !== "montar") return;
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key], c = j.cursor;
    if (d) {
      ev.preventDefault(); j.teclado = true;
      j.cursor = [limitarEntre(c[0] + d[0], 0, j.nivel.vao), limitarEntre(c[1] + d[1], -j.nivel.baixo, j.nivel.alto)];
      j.mira = j.cursor;
      if (j.nivel.torre) j.missao.textContent = "Ponto a " + j.cursor[0] + " m da esquerda, " + (j.cursor[1] ? "a " + j.cursor[1] + " m do chão" : "no chão") + (temNo(j.cursor[0], j.cursor[1]) ? " (já existe)" : "") + ".";
      else j.missao.textContent = "Ponto a " + j.cursor[0] + " m da margem, " + (j.cursor[1] < 0 ? -j.cursor[1] + " m abaixo do piso" : j.cursor[1] ? j.cursor[1] + " m acima do piso" : "no piso") + (temNo(j.cursor[0], j.cursor[1]) ? " (já existe)" : "") + ".";
      pedirQuadro();
    } else if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault(); j.teclado = true;
      if (!j.inicio) { j.inicio = c; falar("Começo marcado. Vá até o outro ponto e aperte Enter."); }
      else { var ini = j.inicio; j.inicio = null; if (ini[0] === c[0] && ini[1] === c[1]) falar(j.nivel.missao); else porBarra(ini, c, j.mat); j.mira = c; }
      pedirQuadro();
    } else if (ev.key === "Delete" || ev.key === "Backspace") {
      ev.preventDefault();
      var i = j.escolhida; if (i == null) i = j.barras.findIndex(function (b) { return (b.x1 === c[0] && b.y1 === c[1]) || (b.x2 === c[0] && b.y2 === c[1]); });
      if (i >= 0) tirarBarra(i);
    } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); desfazer(); }
    else if (ev.key.toLowerCase() === "t" && !ev.ctrlKey) { ev.preventDefault(); testar(); }
  }
  function prenderFoco(ev) {
    var f = [].filter.call(j.raiz.querySelectorAll("button, select, summary, [tabindex]"), function (e) { return !e.disabled && e.tabIndex >= 0 && e.getClientRects().length; });
    if (!f.length) return;
    var i = f.indexOf(document.activeElement), novo = ev.shiftKey ? (i <= 0 ? f.length - 1 : -1) : (i === f.length - 1 || i < 0 ? 0 : -1);
    if (novo >= 0) { ev.preventDefault(); f[novo].focus(); }
  }

  // ---------- Medidas e quadros ----------
  function medir() {
    if (!j || !j.nivel) return;
    var w = j.raiz.clientWidth, h = j.raiz.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    j.w = w; j.h = h; j.dpr = dpr;
    j.tela.width = Math.round(w * dpr); j.tela.height = Math.round(h * dpr);
    j.cam = D.enquadrar(j.nivel, w, h, { esq: 8, dir: w - 8, cima: j.topo.offsetHeight + 6, baixo: h - j.mesa.offsetHeight - 6, tudo: !!j.historia });
    j.eixo = j.cam.ox;
    j.foto.style.width = D.FOTO[0] * j.cam.s + "px";
    ajeitarFoto();
  }
  function ajeitarFoto() { j.foto.style.transform = "translate(" + j.cam.ox.toFixed(1) + "px," + j.cam.oy.toFixed(1) + "px)"; }
  // na história, em tela estreita, a câmera começa na carroça e segue com ela até a ponte
  function filmar(x) {
    if (!j.historia) return;
    var q = 1 - limitarEntre((x + 0.6) / 4.6, 0, 1), quanto = Math.max(0, Math.min(-j.eixo, 3 * j.cam.u)) * q * q * (3 - 2 * q);
    if (Math.abs(j.eixo + quanto - j.cam.ox) < 0.3) return;
    j.cam.ox = j.eixo + quanto; ajeitarFoto();
  }
  var espera = 0;
  function aoMudarTela() { clearTimeout(espera); espera = setTimeout(function () { if (j && j.nivel && j.cam) { medir(); pedirQuadro(); } }, 120); }
  function pararQuadros() { if (j && j.quadro) { cancelAnimationFrame(j.quadro); j.quadro = 0; } }
  function pedirQuadro() { if (j && j.nivel && j.cam && !j.quadro) j.quadro = requestAnimationFrame(quadro); }
  function quadro(agora) {
    if (!j) return;
    j.quadro = 0;
    if (!j.nivel || !j.cam) return;
    var dt = Math.min(0.05, j.antes ? (agora - j.antes) / 1000 : 0.016), segue = false;
    j.antes = agora;
    if (j.modo === "montar") segue = pintarMontagem(agora); else segue = passoDoTeste(dt);
    if (segue) pedirQuadro(); else j.antes = 0;
  }
  function comecarPintura() { var x = j.ctx; x.setTransform(j.dpr, 0, 0, j.dpr, 0, 0); x.clearRect(0, 0, j.w, j.h); return x; }

  function bolinha(x, p, r, cor, borda) { x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = cor; x.fill(); if (borda) { x.strokeStyle = borda; x.lineWidth = 2; x.stroke(); } }
  function tracejado(x, a, b, cor, g) { x.save(); x.setLineDash([9, 8]); x.lineCap = "round"; x.lineWidth = g || 4; x.strokeStyle = cor; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.restore(); }

  function pintarMontagem(agora) {
    filmar(j.historia && !j.ajuda && !j.barras.length ? -0.6 : 9);
    var x = comecarPintura(), n = j.nivel, c = j.cam, m = modelo(n, j.barras), P = function (k) { return D.ponto(c, k[0], k[1], 0); };
    m.barras.forEach(function (b) { if (b.doDesenho != null && b.doDesenho === j.escolhida) b.realce = "#ffe08a"; if (j.numeros && j.pior) b.cor = 0; });
    D.pintar(x, c, { nos: m.nos, barras: m.barras, fixos: n.ancoras, nivel: n, agora: agora, veiculo: j.historia ? { tipo: tipoCarga(n), x: -0.6, alturaEm: function () { return 0; }, cavalo: { x: -0.6, y: 0, fase: 0.15 } } : null });
    if (j.historia && !j.ajuda) return false; // a história ainda não pediu nada: sem malha nem anéis
    // a malha: um pontinho por metro; quem está ao alcance da barra fica mais claro
    var ini = j.inicio, M = C.MATERIAIS[j.mat];
    if (!j.apagar) for (var gx = 0; gx <= n.vao; gx++) for (var gy = -n.baixo; gy <= n.alto; gy++) {
      if (n.torre && (!dentro(n, gx, gy) || TR.meioDaPronta(n, [gx, gy]))) continue;
      var alcanca = ini && Math.hypot(gx - ini[0], gy - ini[1]) <= M.maximo + 1e-9 && !(gx === ini[0] && gy === ini[1]);
      if (ini && !alcanca) continue;
      bolinha(x, P([gx, gy]), alcanca ? Math.max(2.6, 0.055 * c.u) : Math.max(1.7, 0.035 * c.u), alcanca ? "rgba(255,240,196,0.95)" : "rgba(255,246,220,0.72)", alcanca ? "rgba(60,36,14,0.55)" : null);
    }
    // os pontos que já existem: anéis dourados
    todosNos().forEach(function (k) { var p = P(k), r = Math.max(7, 0.2 * c.u); x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.strokeStyle = "rgba(255,216,115,0.95)"; x.lineWidth = 2.4; x.stroke(); });
    if (j.fantasma) j.fantasma.forEach(function (g) {
      if (j.barras.some(function (b) { return mesma(b, g); })) return;
      tracejado(x, P([g.x1, g.y1]), P([g.x2, g.y2]), "rgba(40,22,8,0.5)", 7); tracejado(x, P([g.x1, g.y1]), P([g.x2, g.y2]), { madeira: "#ffe2a0", aco: "#bfe0ff", cabo: "#ffffff" }[g.mat], 4);
    });
    // a barra que está sendo puxada
    if (ini) {
      var a = P(ini), k = j.mira, b = k && P(k);
      if (k && (k[0] !== ini[0] || k[1] !== ini[1])) {
        var ruim = impedimento(ini, k, j.mat), L = Math.hypot(k[0] - ini[0], k[1] - ini[1]);
        if (ruim) tracejado(x, a, b, "#ff6a4d", 5); else D.barra(x, a, b, L, { mat: j.mat, alfa: 0.88 });
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - 24;
        if (j.dedo) { mx = limitarEntre(j.dedo[0], 70, j.w - 70); my = j.dedo[1] - 70; } // em cima do dedo, para não ficar tapado
        D.etiqueta(x, ruim && L > M.maximo ? n1(L) + " m: comprida demais" : ruim ? "não encaixa" : n1(L) + " m · " + Math.round(L * M.preco), mx, Math.max(j.topo.offsetHeight + 16, my), 13, ruim ? "rgba(122,28,16,0.95)" : null);
        bolinha(x, b, Math.max(8, 0.2 * c.u), ruim ? "rgba(255,106,77,0.5)" : "rgba(255,232,160,0.75)", "#fff6d8");
      }
      bolinha(x, a, Math.max(9, 0.22 * c.u), "rgba(255,206,90,0.85)", "#fff6d8");
    } else if (j.mira && !j.apagar) {
      var p = P(j.mira);
      x.beginPath(); x.arc(p[0], p[1], Math.max(12, 0.32 * c.u), 0, 7); x.strokeStyle = temNo(j.mira[0], j.mira[1]) || j.teclado ? "#fff6d8" : "rgba(255,246,220,0.55)"; x.lineWidth = j.teclado ? 4 : 2.5; x.stroke();
    }
    if (j.numeros) m.barras.forEach(function (b) { if (b.numero) { var p = P([(m.nos[b.a].x + m.nos[b.b].x) / 2, (m.nos[b.a].y + m.nos[b.b].y) / 2]); D.etiqueta(x, String(b.numero), p[0], p[1], 12); } });
    return ajudaDoPrimeiro(x, agora, P);
  }

  // no primeiro desafio, uma mãozinha mostra o gesto
  function ajudaDoPrimeiro(x, agora, P) {
    if (!j.ajuda || j.inicio) return false;
    var falta = oficinaGabarito(j.nivel).filter(function (g) { return !j.barras.some(function (b) { return mesma(b, g); }); })[0];
    var bt = j.raiz.querySelector(".of-testar");
    bt.classList.toggle("of-chama", !falta);
    if (j.historia && !falta) return false;
    if (!falta) { falar("Pronto: três barras, dois triângulos. Toque em Testar."); return false; }
    falar("Arraste de uma chapa de ferro até o outro ponto, como a mãozinha mostra.");
    var a = P([g0(falta)[0], g0(falta)[1]]), b = P([g0(falta)[2], g0(falta)[3]]), t = parado() ? 1 : Math.min(1, ((agora / 1000) % 2.4) / 1.5), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    tracejado(x, a, b, "rgba(255,240,190,0.9)", 4);
    bolinha(x, q, 11, "rgba(255,255,255,0.35)", "#ffffff");
    x.font = "30px serif"; x.textAlign = "center"; x.textBaseline = "top"; x.fillText("👆", q[0] + 4, q[1] - 2);
    return !parado();
  }
  function g0(g) { return temNo(g.x1, g.y1) ? [g.x1, g.y1, g.x2, g.y2] : [g.x2, g.y2, g.x1, g.y1]; }

  // =============== 4. O teste ===============
  function testar() {
    var n = j.nivel;
    if (!n.livre && custo(n, j.barras) > n.orcamento) { atualizarPainel(); som("erro"); return; }
    limparEscolha(); fecharFolha();
    j.numeros = false; j.ajuda = false; j.raiz.querySelector(".of-testar").classList.remove("of-chama");
    if (n.torre) {
      j.modo = "testar"; j.apagar = false; j.resultado = avaliar(n, j.barras); j.teste = TR.iniciar(n, j.resultado);
      falar("Primeiro só o peso: " + toneladas(TR.pesoDe(n)) + ".");
      som("pedra"); atualizarPainel(); pedirQuadro();
      return;
    }
    var r = avaliar(n, j.barras, tipoCarga(n)), Q = carga(n), recuo = Math.max.apply(null, Q.eixos.map(function (e) { return e[0]; }));
    j.modo = "testar"; j.apagar = false;
    j.resultado = r;
    j.teste = {
      m: r.modelo, carga: Q, tipo: tipoCarga(n), x: -0.6, fim: n.vao + recuo + 1.2, vel: (n.vao + recuo + 2) / (5.6 + 0.34 * n.vao), fase: 0, recuo: recuo,
      cede: !!(j.historia && r.mecanismo), etapa: r.mecanismo && !j.historia ? "balanca" : "anda", tempo: 0, lascas: [], pingos: [], soltas: [], quebras: 0, u: r.modelo.nos.map(function () { return [0, 0]; })
    };
    falar(r.mecanismo ? "Segure-se: a ponte está se mexendo sozinha..." : "Lá vem " + { feno: "a carroça de feno", pedra: "a carroça de pedras", sino: "o grande sino", torre: "a torre de cerco" }[j.teste.tipo] + ".");
    som(r.mecanismo ? "estalo" : "carroca");
    atualizarPainel();
    if (parado() && !r.mecanismo) j.teste.vel *= 1.6;
    if (j.historia) j.historia.andando(!r.mecanismo);
    pedirQuadro();
  }
  function voltarAMontar() {
    j.modo = "montar"; j.teste = null;
    fecharFolha();
    falar(j.nivel.missao);
    atualizarPainel(); pedirQuadro();
  }

  function alturaDoPiso(t) {
    return function (x) {
      var y = 0;
      if (x <= 0 || x >= j.nivel.vao) return 0;
      t.m.barras.some(function (b) {
        if (b.mat !== "piso" || b.fora) return false;
        var A = t.m.nos[b.a].x, B = t.m.nos[b.b].x;
        if (x < A || x > B) return false;
        var q = (x - A) / (B - A);
        y = t.vis[b.a].y * (1 - q) + t.vis[b.b].y * q;
        return true;
      });
      return y;
    };
  }
  // o quanto se exagera a deformação para o olho ver (na vida real são milímetros)
  var EXAGERO = 26;
  function deformada(t, s) {
    var lim = 0.34;
    t.u = t.u.map(function (u, i) {
      var ax = s ? s.desloc[i][0] * EXAGERO : 0, ay = s ? s.desloc[i][1] * EXAGERO : 0;
      ax = limitarEntre(ax, -lim, lim); ay = limitarEntre(ay, -lim, lim);
      return [u[0] + (ax - u[0]) * 0.35, u[1] + (ay - u[1]) * 0.35];
    });
    t.vis = t.m.nos.map(function (p, i) { return { x: p.x + t.u[i][0], y: p.y + t.u[i][1] }; });
  }
  function colorir(t, s) {
    t.m.barras.forEach(function (b, i) {
      if (b.fora) return;
      var N = s.N[i], r = C.resistencia(C.MATERIAIS[b.mat], b.L, N), uso = r.Rd ? Math.abs(N) / r.Rd : 0;
      b.uso = uso; b.N = N; b.modoRd = r.modo; b.Rd = r.Rd;
      b.cor = Math.abs(N) < 0.4 ? 0 : (N > 0 ? 1 : -1) * Math.max(0.1, Math.min(1, uso));
      b.curva = r.modo === "flambagem" && uso > 0.45 ? Math.min(0.09, (uso - 0.45) * 0.09) * (i % 2 ? 1 : -1) : 0;
      b.realce = uso > 0.9 ? (N > 0 ? "rgba(255,110,70,0.95)" : "rgba(90,170,255,0.9)") : null;
    });
  }

  function passoDoTeste(dt) {
    var t = j.teste, m = t.m, s;
    if (t.torre) {
      TR.passo(t, dt, { nivel: j.nivel, resultado: j.resultado, parado: parado, falar: falar, som: som, deformada: deformada, colorir: colorir, quebrar: quebrar, arrancar: arrancar, lascar: lascar, terminar: terminar });
      pintarTeste(t, dt);
      return j.modo === "testar" || (t.etapa === "caindo" && t.tempo <= 5);
    }
    t.tempo += dt;
    if (t.etapa === "anda") {
      var devagar = t.quebras ? 0.35 : 1, dx = t.vel * dt * devagar;
      t.x += dx; t.fase += dx / 0.89;
      if (t.cede) { // a história: o piso solto afunda na emenda até a carroça cair
        var afunda = 0.05 * limitarEntre(t.x / 2, 0, 1) + 0.24 * Math.pow(limitarEntre((t.x - 3.6) / 2.2, 0, 1), 1.6);
        t.vis = m.nos.map(function (p) { return { x: p.x, y: p.y - (p.x > 0 && p.x < j.nivel.vao ? afunda : 0) }; });
        if (t.x >= 5.9) return cair(t);
        pintarTeste(t); return true;
      }
      s = C.resolver(m.nos, m.barras, C.cargas(m.nos, m.barras, C.rodasEm(t.carga, t.x)));
      if (s.mecanismo) return cair(t);
      deformada(t, s); colorir(t, s);
      // passou do limite? (a decisão é da conta feita antes, ponto a ponto)
      if (!j.resultado.passa) {
        var pior = -1;
        m.barras.forEach(function (b, i) { if (!b.fora && b.uso > 1 + 1e-6 && (pior < 0 || b.uso > m.barras[pior].uso)) pior = i; });
        if (pior >= 0 && (!t.ultima || t.tempo - t.ultima > 0.38)) quebrar(t, pior);
      }
      if (t.x > t.fim) { terminar(); }
    } else if (t.etapa === "balanca") { // mecanismo: mexe-se sem resistência
      var amp = parado() ? 0.25 : 0.55 * Math.min(1, t.tempo / 1.5) * Math.sin(t.tempo * 5.2 - 1.2);
      t.vis = m.nos.map(function (p, i) { var q = j.resultado.modo[i]; return { x: p.x + q[0] * amp, y: p.y + q[1] * amp }; });
      if (t.tempo > 1.7) return cair(t);
    } else if (t.etapa === "caindo") {
      fisica(t, dt);
      if (t.tempo > (parado() ? 0.9 : 2.6) && !t.avisou) { t.avisou = true; terminar(); }
      if (t.tempo > 7) { pintarTeste(t); return false; }
    }
    pintarTeste(t);
    return j.modo === "testar" || (t.etapa === "caindo" && t.tempo <= 7);
  }

  function pintarTeste(t, dt) {
    filmar(j.barras.length ? 9 : t.x);
    var x = comecarPintura(), sac = t.treme ? t.treme : 0;
    if (sac && !parado()) { x.translate((Math.random() - 0.5) * sac, (Math.random() - 0.5) * sac); t.treme = sac * 0.86 < 0.4 ? 0 : sac * 0.86; }
    if (t.torre) {
      D.pintar(x, j.cam, { nos: t.vis || t.m.nos, barras: t.m.barras, soltas: t.soltas, lascas: t.lascas, pingos: t.pingos, nivel: j.nivel, teste: t, agora: j.antes || 0 });
      TR.porCima(x, j.cam, j.nivel, t, dt || 0, parado(), j.w);
      return;
    }
    var alt = alturaDoPiso(t), v = null;
    if (t.etapa !== "balanca") {
      v = { tipo: t.tipo, x: t.x, alturaEm: alt, solto: t.solto, cavalo: t.cavalo || { x: t.x, y: (alt(t.x - 0.7) + alt(t.x - 2)) / 2, fase: t.fase } };
    } else v = { tipo: t.tipo, x: -0.6, alturaEm: alt, cavalo: { x: -0.6, y: 0, fase: 0.15 } };
    D.pintar(x, j.cam, { nos: t.vis || t.m.nos, barras: t.m.barras, soltas: t.soltas, fixos: j.nivel.ancoras, veiculo: v, lascas: t.lascas, pingos: t.pingos });
  }

  function lascar(t, x, y, cor, n) {
    if (parado()) return;
    for (var i = 0; i < n; i++) t.lascas.push({ x: x, y: y, vx: (Math.random() - 0.5) * 5, vy: 1 + Math.random() * 3.4, t: 0.05 + Math.random() * 0.1, g: Math.random() * 6, vida: 1, cor: cor });
  }
  function quebrar(t, i) {
    var b = t.m.barras[i], A = t.vis[b.a], B = t.vis[b.b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    b.fora = true; t.quebras++; t.ultima = t.tempo; t.treme = 9;
    if (!t.primeira) { t.primeira = { barra: i, uso: b.uso, N: b.N, Rd: b.Rd, modo: b.modoRd, x: t.x, L: b.L, mat: b.mat }; falar(b.modoRd === "flambagem" ? "Uma barra entortou e partiu!" : b.N > 0 ? "Uma barra esticou demais e partiu!" : "Uma barra foi esmagada!"); }
    som("estalo");
    lascar(t, mx, my, b.mat === "madeira" ? "#c08a4e" : "#b9c6d2", 14);
    // as duas metades ficam soltas no ar
    [[A, { x: mx, y: my }], [{ x: mx, y: my }, B]].forEach(function (p) { soltar(t, p[0], p[1], b.mat, b.L / 2); });
  }
  function soltar(t, a, b, mat, L) {
    t.soltas.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, vx1: (Math.random() - 0.5) * 0.8, vy1: 0, vx2: (Math.random() - 0.5) * 0.8, vy2: 0, mat: mat, L: L, alfa: 1 });
  }

  // ---------- A queda (só efeito; a decisão já foi tomada pela conta) ----------
  function cair(t) {
    t.etapa = "caindo"; t.tempo = 0; t.treme = 14;
    if (!t.vis) t.vis = t.m.nos.map(function (p) { return { x: p.x, y: p.y }; });
    t.m.nos.forEach(function (p, i) { t.vis[i].px = t.vis[i].x; t.vis[i].py = t.vis[i].y; t.vis[i].preso = p.fx && p.fy; });
    t.m.barras.forEach(function (b) { b.cor = 0; b.curva = 0; b.realce = null; });
    som("queda");
    if (!j.resultado.mecanismo && !t.primeira) falar("A ponte caiu!"); else if (j.resultado.mecanismo) falar("A ponte se desfez antes de a carroça chegar.");
    // o cavalo escapa num salto para a margem mais perto; a carga fica
    if (t.x > 0 && t.x < t.fim - 1.2) {
      var volta = t.x < j.nivel.vao / 2 && t.x < 6;
      t.salto = { x0: t.x, y0: alturaDoPiso(t)(t.x - 1), x1: volta ? -1.2 : Math.max(t.x, j.nivel.vao + 3.4), vira: volta, dura: volta ? 0.9 : 0.9 + 0.03 * j.nivel.vao };
      var V = D.VEICULO[t.tipo], q = (V.rodas[0] + V.rodas[1]) / 2;
      if (t.x - q > -0.6 && t.x - q < j.nivel.vao + 0.6) t.solto = { x: t.x - q, y: 0, ang: 0, vy: 0, va: (Math.random() < 0.5 ? -1 : 1) * 0.5, alfa: 1 };
    }
    pintarTeste(t);
    return true;
  }
  function espirrar(t, x) {
    if (parado()) return;
    for (var i = 0; i < 16; i++) t.pingos.push({ x: x + (Math.random() - 0.5) * 0.9, y: -j.nivel.fundo, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4.5, t: 0.03 + Math.random() * 0.07, vida: 1 });
  }
  function fisica(t, dt) {
    var g = 9.8, agua = -j.nivel.fundo, m = t.m, v = t.vis;
    // nós: caem ligados uns aos outros pelas barras que sobraram
    v.forEach(function (p) {
      if (p.preso) return;
      var molhado = p.y < agua, a = molhado ? 0.86 : 0.986, nx = p.x + (p.x - p.px) * a, ny = p.y + (p.y - p.py) * a - (molhado ? 0.6 : g) * dt * dt;
      if (!molhado && ny < agua) espirrar(t, nx);
      p.px = p.x; p.py = p.y; p.x = nx; p.y = ny;
    });
    for (var k = 0; k < 14; k++) m.barras.forEach(function (b) {
      if (b.fora) return;
      var A = v[b.a], B = v[b.b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-6, e = (d - b.L) / d, wa = A.preso ? 0 : 1, wb = B.preso ? 0 : 1, w = wa + wb;
      if (!w) return;
      if (k === 13 && Math.abs(d / b.L - 1) > 0.16) { arrancar(t, b); return; }
      A.x += dx * e * wa / w; A.y += dy * e * wa / w; B.x -= dx * e * wb / w; B.y -= dy * e * wb / w;
    });
    // aos poucos os nós cedem e a ponte se separa em pedaços
    if (t.tempo > 0.12 && Math.random() < dt * 7) {
      var vivas = m.barras.filter(function (b) { return !b.fora; });
      if (vivas.length > 3) arrancar(t, vivas[Math.floor(Math.random() * vivas.length)]);
    }
    t.soltas.forEach(function (b) {
      ["1", "2"].forEach(function (q) {
        var molhado = b["y" + q] < agua, antes = b["y" + q];
        b["vy" + q] += (molhado ? -0.5 : -g) * dt; if (molhado) { b["vy" + q] *= 0.88; b["vx" + q] *= 0.9; }
        b["x" + q] += b["vx" + q] * dt; b["y" + q] += b["vy" + q] * dt;
        if (antes >= agua && b["y" + q] < agua) espirrar(t, b["x" + q]);
      });
      var dx = b.x2 - b.x1, dy = b.y2 - b.y1, d = Math.hypot(dx, dy) || 1e-6, e = (d - b.L) / d / 2; // não estica
      b.x1 += dx * e; b.y1 += dy * e; b.x2 -= dx * e; b.y2 -= dy * e;
      if (b.y1 < agua - 0.4 && b.y2 < agua - 0.4) b.alfa = Math.max(0, b.alfa - dt * 0.55);
    });
    m.barras.forEach(function (b) { if (!b.fora && v[b.a].y < agua - 0.5 && v[b.b].y < agua - 0.5) b.alfa = Math.max(0, (b.alfa == null ? 1 : b.alfa) - dt * 0.55); });
    if (t.solto) {
      var c = t.solto, molhou = c.y < agua - 0.4;
      if (!molhou && c.y + c.vy * dt < agua - 0.4) { espirrar(t, c.x - 1); espirrar(t, c.x); espirrar(t, c.x + 1); t.treme = 8; }
      c.vy += (molhou ? -0.4 : -g) * dt; if (molhou) { c.vy *= 0.86; c.va *= 0.94; c.alfa = Math.max(0, c.alfa - dt * 0.4); }
      c.y += c.vy * dt; c.ang += c.va * dt;
    }
    if (t.salto) {
      var s = t.salto, f = Math.min(1, t.tempo / s.dura);
      t.cavalo = { x: s.x0 + (s.x1 - s.x0) * f, y: s.y0 * (1 - f) + 1.5 * Math.sin(Math.PI * f), fase: t.fase + f * 1.4, vira: s.vira && f > 0.08, pulo: f < 1 };
    }
    [t.lascas, t.pingos].forEach(function (l) {
      l.forEach(function (p) { p.vy -= g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt * 0.9; if (p.g != null) p.g += dt * 6; });
    });
    t.lascas = t.lascas.filter(function (p) { return p.vida > 0; }); t.pingos = t.pingos.filter(function (p) { return p.vida > 0; });
  }
  function arrancar(t, b) { b.fora = true; soltar(t, t.vis[b.a], t.vis[b.b], b.mat, b.L); }

  // =============== 5. O resultado ===============
  function terminar() {
    var n = j.nivel, r = j.resultado, t = j.teste, ganhou = r.estrelas > 0;
    j.modo = "fim";
    atualizarPainel();
    if (j.historia) { if (ganhou) { som("conquista"); premiar(n, r); } j.historia.fim(ganhou); return; }
    var titulo, texto, dica = "", torre = !!n.torre, especial = torre && !ganhou ? TR.resultado(n, r, t, j.barras.length, toneladas) : null, coisa = torre ? "torre" : "ponte";
    if (ganhou) {
      var folga = r.max.uso;
      titulo = n.livre ? "A ponte aguentou!" : ["", torre ? "Torre aprovada!" : "Ponte aprovada!", "Boa " + coisa + ", e econômica!", "Obra de mestre!"][r.estrelas];
      texto = n.livre ? "A barra mais exigida trabalhou a " + Math.round(100 * folga) + "% do que aguenta." : n.licao;
      if (!n.livre && r.estrelas < 3) dica = "Custou " + r.custo + ". Com até " + (r.estrelas === 1 ? n.prata + " são duas estrelas e com até " + n.ouro + ", três." : n.ouro + " são três estrelas.");
      premiar(n, r);
    } else if (especial) { titulo = especial[0]; texto = especial[1]; dica = especial[2];
    } else if (r.mecanismo) {
      titulo = "Faltou triângulo";
      texto = j.barras.length ? "A ponte se mexeu sem nenhuma barra resistir: há um quadro sem diagonal ou um ponto do piso sem apoio. Isso se chama mecanismo." : "O piso são tábuas emendadas com dobradiças: sozinho, ele cai. As barras é que seguram os pontos do meio.";
      dica = "Procure quadrados sem diagonal e pontos do piso sem barra.";
    } else {
      var f = t.primeira || { modo: r.max.modo, mat: r.max.barra >= 0 ? r.modelo.barras[r.max.barra].mat : "madeira", N: r.max.N, Rd: r.max.Rd, L: r.modelo.barras[r.max.barra].L };
      if (torre && t.primeira && r.pior[f.barra] && r.pior[f.barra].uso > f.uso) { f.N = r.pior[f.barra].N; f.Rd = r.pior[f.barra].Rd; f.modo = r.pior[f.barra].modo; } // a força com a ventania inteira
      var nome = f.mat === "mastro" ? "peça do mastro" : f.mat === "piso" ? (torre ? "viga pronta" : "viga do piso") : "barra de " + C.MATERIAIS[f.mat].nome.toLowerCase();
      var q = comparar(f.N, f.Rd);
      if (f.modo === "flambagem") { titulo = "Entortou!"; texto = "A " + nome + " de " + n1(f.L, 1) + " m foi empurrada com " + q[0] + ". Comprida assim, ela entorta com " + q[1] + ". É a flambagem."; dica = "Encurte a barra, divida-a com um triângulo ou use um material mais rígido."; }
      else if (f.N > 0) { titulo = "Esticou e partiu"; texto = "A " + nome + " foi puxada com " + q[0] + ", e só aguenta " + q[1] + "."; dica = torre ? "Afaste os pés ou divida a força com mais uma barra." : "Aumente a altura da treliça ou divida a força com mais uma barra."; }
      else { titulo = "Esmagou"; texto = "A " + nome + " foi empurrada com " + q[0] + ", e só aguenta " + q[1] + "."; dica = torre ? "Afaste os pés ou use um material mais forte nesse lugar." : "Aumente a altura da treliça ou use um material mais forte nesse lugar."; }
      if (t.etapa !== "caindo") dica = "A " + coisa + " ainda ficou de pé, mas com uma barra partida ninguém a liberaria. " + dica;
    }
    som(ganhou ? "conquista" : "erro");
    falar(ganhou ? (torre ? "Aguentou o peso e o vento dos dois lados." : "A carga chegou do outro lado.") : titulo + (/[!.]$/.test(titulo) ? "" : "."));
    var caixa = el("div", "of-resultado" + (ganhou ? " of-ganhou" : ""));
    caixa.setAttribute("role", "status");
    caixa.innerHTML = (ganhou && !n.livre ? estrelasHTML(r.estrelas) : "") + '<h3 class="font-display"></h3><p></p>' + (dica ? "<p class=\"of-res-dica\"></p>" : "") + '<div class="of-res-botoes"></div>';
    caixa.querySelector("h3").textContent = titulo;
    caixa.querySelector("p").textContent = texto;
    if (dica) caixa.querySelector(".of-res-dica").textContent = dica;
    var bs = caixa.querySelector(".of-res-botoes"), seg = (torre ? TORRES : OFICINA_NIVEIS).find(function (q) { return q.id === n.id + 1; });
    if (ganhou && !n.livre) bs.appendChild(criarBotao(seg ? "Próximo desafio" : "Ver os desafios", function () { som("papel"); if (seg) entrarNoNivel(seg.id); else mostrarEscolha(); }, "of-principal"));
    else bs.appendChild(criarBotao("Mexer na " + coisa, function () { som("clique"); voltarAMontar(); }, "of-principal"));
    if (!r.mecanismo) bs.appendChild(criarBotao("Ver a conta", function () { som("papel"); verConta(); }));
    if (ganhou && !n.livre) { if (r.estrelas < 3) bs.appendChild(criarBotao("Economizar mais", function () { som("clique"); voltarAMontar(); })); }
    if (n.runa && !n.livre) bs.appendChild(criarBotao("📖 Runa " + n.runa, function () { var id = n.runa; fechar(); if (typeof abrirModalRuna === "function") abrirModalRuna(id); }, "of-runa"));
    mostrarFolha(caixa, "of-folha-res");
  }
  function premiar(n, r) {
    if (n.livre) return;
    var p = progresso(), q = doNivel(p, n.id), antes = q.estrelas || 0;
    q.estrelas = Math.max(antes, r.estrelas);
    q.melhor = q.melhor ? Math.min(q.melhor, r.custo) : r.custo;
    X.gravarEstado(CHAVE, p);
    if (!antes) X.darXP(20, n.torre ? "Torre aprovada!" : "Ponte aprovada!", n.torre ? "🏗️" : "🌉");
    if (antes < 3 && r.estrelas === 3) X.darXP(10, "Três estrelas!", "⭐");
    if (n.torre) {
      X.darConquista("oficina_torre");
      if (resumo(TORRES).feitos === TORRES.length) X.darConquista("oficina_torres");
      X.atualizarPortal("oficina");
      return;
    }
    var s = resumo();
    X.darConquista("oficina_primeira");
    if (s.feitos === s.total) X.darConquista("oficina_todas");
    if (s.ouros === s.total) X.darConquista("oficina_ouro");
    X.atualizarPortal("oficina");
  }
  function mostrarFolha(conteudo, classe) {
    j.folha.className = "of-folha " + classe;
    j.folha.replaceChildren(conteudo);
    j.folha.hidden = false;
    var b = conteudo.querySelector(".of-principal, button");
    if (b) b.focus({ preventScroll: true });
  }
  function fecharFolha() { if (j.folha) { j.folha.hidden = true; j.folha.replaceChildren(); } }

  // ---------- "Ver a conta" ----------
  function kN(v) { return n1(Math.abs(v), 1) + " kN"; }
  function contaHTML(n, r, Q) {
    var m = r.modelo, x = r.max.x, i = r.max.barra, b = m.barras[i], M = C.MATERIAIS[b.mat], N = r.max.N, A = m.nos[b.a], B = m.nos[b.b];
    var caso = n.torre && r.casos[r.max.caso], F = caso ? caso.F : C.cargas(m.nos, m.barras, C.rodasEm(Q, x)), s = caso ? caso.s : C.resolver(m.nos, m.barras, F);
    var total = F.reduce(function (q, f) { return q - f[1]; }, 0), ap = [];
    m.nos.forEach(function (p, k) { if (s.reacoes[k]) ap.push({ x: p.x, y: p.y, R: s.reacoes[k], dois: !!(p.fx && p.fy) }); });
    var usado = ap.filter(function (a) { return Math.abs(a.R[0]) > 0.05 || Math.abs(a.R[1]) > 0.05; });
    var nome = b.mat === "mastro" ? "a peça do mastro entre " + A.y + " e " + B.y + " m de altura" : b.mat === "piso" ? "a viga " + (n.torre ? "pronta" : "do piso") + " entre " + A.x + " e " + B.x + " m" : "a barra " + b.numero + " (" + M.nome.toLowerCase() + ", " + n1(b.L, 2) + " m)";
    var h = '<h3 class="font-display">A conta desta ' + (n.torre ? "torre" : "ponte") + "</h3>" +
      "<p>A pior hora foi " + (n.torre ? TR.vez(r.max.caso) : "com o focinho do cavalo a <b>" + n1(x, 1) + " m</b> da margem") + ". Quem mais trabalhou foi " + nome + ", <b>" + (N > 0 ? "puxada" : "empurrada") + " com " + kN(N) + "</b> (" + toneladas(N) + ").</p>";
    h += "<h4>1. Quanto essa barra aguenta</h4>" + '<p class="of-formula">Material: A × f = ' + String(M.A).replace(".", ",") + " m² × " + numeroBR(M.f, 0) + " kN/m² = <b>" + kN(M.A * M.f) + "</b></p>";
    if (N < 0) {
      var e = C.euler(M, b.L);
      h += '<p class="of-formula">Entortar (Euler): π² × E × I ÷ L² = 9,87 × ' + numeroBR(M.E * M.I, 1) + " ÷ " + n1(b.L, 2) + "² = <b>" + kN(e) + "</b></p><p>Vale o menor dos dois: <b>" + kN(Math.min(e, M.A * M.f)) + "</b>" + (e < M.A * M.f ? ". Quem manda aqui é a flambagem." : ". Aqui ela esmaga antes de entortar.") + "</p>";
    }
    h += '<p class="of-formula">Uso = ' + kN(N) + " ÷ " + kN(r.max.Rd) + " = <b>" + Math.round(100 * r.max.uso) + "%</b>" + (r.max.uso > 1 ? ": passou de 100%, partiu." : ".") + "</p>";
    if (n.torre) h += TR.equilibrio(n, r);
    else h += "<h4>2. O equilíbrio de fora</h4><p>Cada treliça segura metade do peso: <b>" + kN(total) + "</b> para baixo, contando a madeira e o piso. Os apoios devolvem o mesmo para cima:</p>" +
      '<p class="of-formula">' + usado.filter(function (a) { return Math.abs(a.R[1]) > 0.05; }).map(function (a) { return (a.R[1] < 0 ? "−" : "") + n1(Math.abs(a.R[1]), 1); }).join(" + ").replace(/\+ −/g, "− ") + " = " + kN(usado.reduce(function (q, a) { return q + a.R[1]; }, 0)) + "</p>";
    if (!n.torre && usado.length === 2 && Math.abs(usado[0].y) < 1e-9 && Math.abs(usado[1].y) < 1e-9) {
      var mom = F.reduce(function (q, f, k) { return q - f[1] * m.nos[k].x; }, 0);
      h += '<p class="of-formula">Girando em torno da margem esquerda: R × ' + n.vao + " m = soma de (peso × distância) = " + numeroBR(mom, 1) + " kN·m, então R = <b>" + kN(mom / n.vao) + "</b></p>";
    }
    // o equilíbrio de um nó: a ponta mais movimentada da barra mais exigida
    var no = [b.a, b.b].filter(function (k) { return !s.reacoes[k]; })[0];
    if (no != null) {
      var sx = [], sy = [];
      m.barras.forEach(function (q, k) {
        if (q.a !== no && q.b !== no || Math.abs(s.N[k]) < 0.05) return;
        var O = m.nos[q.a === no ? q.b : q.a], c = (O.x - m.nos[no].x) / q.L, d = (O.y - m.nos[no].y) / q.L;
        if (Math.abs(s.N[k] * c) >= 0.05) sx.push(s.N[k] * c); if (Math.abs(s.N[k] * d) >= 0.05) sy.push(s.N[k] * d);
      });
      if (Math.abs(F[no][0]) >= 0.05) sx.push(F[no][0]); if (Math.abs(F[no][1]) >= 0.05) sy.push(F[no][1]);
      var soma = function (l) { return l.map(function (v, k) { return (v < 0 ? (k ? " − " : "−") : k ? " + " : "") + n1(Math.abs(v), 1); }).join("") + " = " + n1(Math.abs(l.reduce(function (a, v) { return a + v; }, 0)) < 0.05 ? 0 : l.reduce(function (a, v) { return a + v; }, 0), 1); };
      h += "<h4>3. O equilíbrio de um nó</h4><p>No nó a " + (n.torre ? m.nos[no].x + " m da esquerda e " + m.nos[no].y + " m do chão" : m.nos[no].x + " m da margem e " + (m.nos[no].y < 0 ? -m.nos[no].y + " m abaixo" : m.nos[no].y + " m acima") + " do piso") + ", " + (n.torre ? "com " + (r.max.caso === "peso" ? "o peso" : "o peso e o vento") + ", " : "") + "tudo se anula. É assim que se acha a força de cada barra:</p>" +
        '<p class="of-formula">Na horizontal: ' + soma(sx) + "</p>" + '<p class="of-formula">Na vertical: ' + soma(sy) + "</p>";
    }
    h += "<details><summary>A maior força em cada barra</summary><div class=\"of-tabela\"><table><thead><tr><th>Barra</th><th>Material</th><th>Tamanho</th><th>Força</th><th>Aguenta</th><th>Uso</th></tr></thead><tbody>" +
      m.barras.map(function (q, k) {
        var p = r.pior[k];
        return '<tr class="' + (k === i ? "of-pior" : "") + '"><td>' + (q.mat === "mastro" ? "mastro " + m.nos[q.a].y + "–" + m.nos[q.b].y : q.mat === "piso" ? (n.torre ? "viga " : "piso ") + m.nos[q.a].x + "–" + m.nos[q.b].x : q.numero) + "</td><td>" + (q.mat === "piso" || q.mat === "mastro" ? "peça pronta" : C.MATERIAIS[q.mat].nome.toLowerCase()) + "</td><td>" + n1(q.L, 2) + " m</td><td class=\"" + (p.N > 0 ? "of-puxa" : p.N < 0 ? "of-empurra" : "") + '">' + (p.N ? (p.N > 0 ? "puxa " : "empurra ") + n1(Math.abs(p.N), 1) : "sem força") + "</td><td>" + (p.N ? n1(p.Rd, 1) : "") + "</td><td>" + (p.N ? Math.round(100 * p.uso) + "%" : "0%") + "</td></tr>";
      }).join("") + "</tbody></table></div><p><small>Forças em kN. 10 kN são mais ou menos 1 tonelada.</small></p></details>";
    if (n.torre) h += "<details><summary>O que esta conta simplifica</summary><p>" + TR.SIMPLIFICA + " A deformação aparece uns " + EXAGERO + " vezes maior do que é.</p></details>";
    else h += "<details><summary>O que esta conta simplifica</summary><p>A ponte é calculada como treliça plana: barras retas, nós que giram livres e o peso chegando pelos nós. A deformação aparece uns " + EXAGERO + " vezes maior do que é, para dar para ver. O limite do material já tem um desconto de segurança, mas a carga entra com o valor real. Numa obra de verdade a carga também é aumentada (cerca de 1,5 vez), e ainda se conferem vento, freada, vibração, ligações, fundação e a flexão do piso.</p></details>";
    return h;
  }
  function verConta() {
    var caixa = el("div", "of-conta");
    caixa.innerHTML = '<button type="button" class="of-conta-x" aria-label="Fechar a conta">✕</button>' + contaHTML(j.nivel, j.resultado, j.nivel.torre ? null : carga(j.nivel));
    caixa.querySelector(".of-conta-x").addEventListener("click", function () { som("clique"); voltarAMontar(); j.numeros = false; pedirQuadro(); });
    // atrás da folha, a ponte inteira com o número de cada barra
    j.modo = "montar"; j.teste = null;
    atualizarPainel();
    j.numeros = true;
    mostrarFolha(caixa, "of-folha-conta");
    pedirQuadro();
  }

  // =============== 6. Entrada no jogo ===============
  X.registrarConquistas([
    { id: "oficina_primeira", nome: "Primeira Ponte", desc: "Aprove uma ponte na Oficina das Pontes.", icone: "🌉", condicao: null },
    { id: "oficina_todas", nome: "Mestre das Treliças", desc: "Aprove os 12 desafios da Oficina das Pontes.", icone: "🏗️", condicao: null },
    { id: "oficina_ouro", nome: "Ponte de Ouro", desc: "Ganhe três estrelas em todos os desafios da Oficina.", icone: "🏅", condicao: null }
  ].concat(TR ? [
    { id: "oficina_torre", nome: "Contra o Vento", desc: "Aprove uma torre no capítulo 2 da Oficina.", icone: "🏗️", condicao: null },
    { id: "oficina_torres", nome: "Senhor das Torres", desc: "Aprove as seis torres da Oficina.", icone: "🏰", condicao: null }
  ] : []));
  X.adicionarPortal({
    id: "oficina", icone: "🌉", titulo: "Oficina das Pontes",
    texto: "Monte pontes de treliça, mande a carroça atravessar e veja a força de verdade em cada barra. Se faltar triângulo, ela cai." + (TR ? " No capítulo 2, torres contra a ventania." : ""),
    rotuloBotao: "Entrar na Oficina", abrir: function () { abrir(); },
    progresso: function () { var r = resumo(), q = resumo(TORRES); return r.feitos || q.feitos ? r.feitos + " de " + r.total + " pontes" + (q.feitos ? " e " + q.feitos + " de " + q.total + " torres aprovadas · " : " aprovadas · ") + (r.estrelas + q.estrelas) + " estrelas" : TR ? "12 pontes, 6 torres e uma bancada livre" : "12 desafios e uma bancada livre"; }
  });

  window.oficinaPontes = {
    abrir: abrir, fechar: fechar, avaliar: avaliar, modelo: modelo, contaHTML: contaHTML,
    aberta: function () { return !!j; }, estado: function () { return j; }, porBarra: porBarra, testar: testar, voltarAMontar: voltarAMontar, mostrarFolha: mostrarFolha, redesenhar: function () { atualizarPainel(); pedirQuadro(); }, entrarNoNivel: entrarNoNivel, resumo: resumo, resumoTudo: function () { return resumo(OFICINA_NIVEIS.concat(TORRES)); }
  };
})();
