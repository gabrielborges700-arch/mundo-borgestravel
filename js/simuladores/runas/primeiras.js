/**
 * primeiras.js — AS CINCO PRIMEIRAS RUNAS (Portal de Entrada: 0.1, 0.2, 0.4, 0.5 e 0.6), jornada de 26/12/2026
 *
 * Eram só botões e texto, e são as primeiras que um jogador novo abre. Agora cada uma é uma cena para mexer:
 *
 * 0.1 — O mapa do mundo: voar até cada reino e ver que pergunta ele responde e de quem ele depende
 * 0.2 — O diário de obra: escolher o que vale a pena anotar; duas semanas depois, só o diário responde
 * 0.4 — O selo do aprendiz: talhar a própria marca de pedreiro na pedra e achar as suas pedras na parede
 * 0.5 — A linha do tempo: as obras sobem no ano certo, todas na mesma escala, e a câmera recua
 * 0.6 — Os quatro portais: a maquete de perto e o caminho das forças por dentro dela
 *
 * As peças de montar vêm de simuladores-runas.js, carregado ANTES deste arquivo. As imagens ficam em
 * imagens/primeiras/ (o mapa e as maquetes já existiam). Tirar este <script> e o <link> do
 * primeiras-runas.css devolve os painéis de antes, que continuam em simuladores.js.
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, n1 = p.n1, fmt = p.fmt, el = p.el, texto = p.texto, moldura = p.moldura, slider = p.slider, chave = p.chave,
      mostrar = p.mostrar, veredito = p.veredito, cumprir = p.cumprir, aoMudar = p.aoMudar, seta = p.seta;
  var PASTA = "imagens/", VERSAO = "?fr=50", ESTICA = "#d32f2f", APERTA = "#0b5fa5"; // vermelho puxa, azul empurra

  function rotulo(pai, x, y, t, at) { at = at || {}; at.class = at.class || "sv-texto sp-letra"; at["text-anchor"] = at["text-anchor"] || "middle"; return texto(pai, x, y, t, at); }
  // plaquinha escura com letra clara; a largura acompanha o texto
  function placa(pai, x, y, t, at) {
    var g = el("g", at || null, pai), larg = t.length * 9.6 + 22;
    el("rect", { x: n1(x - larg / 2), y: y - 19, width: n1(larg), height: 27, rx: 6, fill: "#2a1a0e", opacity: 0.86 }, g);
    rotulo(g, x, y, t, { style: "fill:#ffe9b8;stroke:none" });
    return g;
  }
  // foto dentro do desenho; se não abrir, some e fica o fundo de papel
  function foto(pai, nome, x, y, l, a, at) {
    var i = el("image", Object.assign({ href: PASTA + nome + ".webp" + VERSAO, x: x, y: y, width: l, height: a, preserveAspectRatio: "xMidYMid slice" }, at || {}), pai);
    i.addEventListener("error", function () { i.remove(); });
    return i;
  }
  function papel(svg, l, a, cor) { el("rect", { x: 0, y: 0, width: l, height: a, fill: cor || "#d9c79c" }, svg); }
  function botao(classe, html, aoClicar) {
    var b = document.createElement("button");
    b.type = "button"; b.className = classe; b.innerHTML = html;
    b.addEventListener("click", aoClicar);
    return b;
  }
  function caixa(m, classe) { var d = criarElemento("div", classe); m.controles.appendChild(d); return d; }
  function camera(g, x, y, k) { g.style.transform = "translate(" + n1(x) + "px," + n1(y) + "px) scale(" + k.toFixed(4) + ")"; }

  // =====================================================================
  // 0.1 — O mapa do mundo
  // =====================================================================
  var REINOS = {
    bloco0: { pino: [9, 80], pergunta: "Por que as coisas ficam de pé?", vem: [], por: "É a porta de entrada: não pede nada antes." },
    bloco1: { pino: [28, 63], pergunta: "De que se faz uma casa, uma torre, uma ponte?", vem: ["bloco0"], por: "Basta ter passado pelo Portal." },
    bloco2: { pino: [15, 31], pergunta: "Como se mede uma força, e o que ela faz com cada material?", vem: ["bloco1"], por: "Para medir a força, primeiro é bom conhecer os materiais do Vilarejo." },
    bloco3: { pino: [37, 22], pergunta: "Que força puxa e empurra cada peça?", vem: ["bloco2"], por: "Usa as medidas e as direções aprendidas em MecTec." },
    bloco4: { pino: [53, 53], pergunta: "A peça aguenta essa força, ou entorta e quebra?", vem: ["bloco3"], por: "Só dá para saber se a peça aguenta depois de saber quanta força chega nela, e isso é com os Tendões." },
    bloco5: { pino: [69, 27], pergunta: "Como a força anda pela estrutura inteira até o chão?", vem: ["bloco3", "bloco4"], por: "Junta os dois de antes: a força em cada peça (Tendões) e o que a peça aguenta (Músculos)." },
    bloco6: { pino: [88, 20], pergunta: "Como juntar tudo num projeto de verdade?", vem: ["bloco1", "bloco4", "bloco5"], por: "É o fim do caminho: usa os materiais, a resistência e a estrutura ao mesmo tempo." },
  };
  function semEmoji(t) { return t.replace(/^[^A-Za-zÀ-ÿ]+/, ""); }
  function simMapa(painel) {
    var L = 600, A = 375;
    var m = moldura(painel, {
      id: "0.1", larg: L, alt: A,
      prancha: ["I", "Do mundo inteiro, visto de cima"],
      intro: "Toque em cada reino para voar até lá. Cada um responde <b>uma pergunta</b> sobre as construções, e quase todos precisam de um reino anterior.",
      missao: "visite os 7 reinos e descubra de quem cada um depende.",
    });
    var svg = m.svg, vistos = new Set(), atual = null;
    papel(svg, L, A, "#b9c48a");
    var mundo = el("g", { class: "p0-camera" }, svg);
    foto(mundo, "mapa/carta", 0, 0, L, A, { preserveAspectRatio: "none" });
    var trilhas = el("g", null, mundo), pinos = {};
    function ponto(id) { var q = REINOS[id].pino; return [q[0] * L / 100, q[1] * A / 100]; }
    var lista = caixa(m, "p0-reinos"), cartao = caixa(m, "p0-cartao"), conta = criarElemento("p", "p0-conta", "0 de 7 reinos explorados");
    cartao.setAttribute("role", "status");
    cartao.innerHTML = "<p>Escolha um reino, no mapa ou nos botões.</p>";
    m.controles.appendChild(conta);
    veredito(m, "alerta", "O mapa inteiro ainda está por descobrir.");
    var dados = reinosDados.filter(function (b) { return REINOS[b.id]; });
    dados.forEach(function (b, i) {
      var c = ponto(b.id), g = el("g", { class: "p0-pino" }, mundo);
      foto(g, "mapa/" + b.id, c[0] - 40, c[1] - 46, 80, 60, { preserveAspectRatio: "xMidYMax meet" });
      var bola = el("g", { class: "p0-bola" }, g);
      el("circle", { cx: c[0], cy: c[1] + 24, r: 13, fill: "#2a1a0e", stroke: "#f0cf7f", "stroke-width": 2.4 }, bola);
      rotulo(bola, c[0], c[1] + 30, String(i), { style: "fill:#ffe9b8;stroke:none;font-size:17px" });
      g.addEventListener("click", function () { ir(b, i); });
      pinos[b.id] = g;
      b.p0 = botao("sr-opcao p0-reino", "<b>" + i + "</b> " + semEmoji(b.title).replace(/^Bloco \d+ — /, ""), function () { ir(b, i); });
      b.p0.setAttribute("aria-pressed", "false");
      lista.appendChild(b.p0);
    });
    function trilha(de, ate) {
      var a = ponto(de), b = ponto(ate), mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 26;
      el("path", { d: "M" + n1(a[0]) + " " + n1(a[1] + 24) + "Q" + n1(mx) + " " + n1(my) + " " + n1(b[0]) + " " + n1(b[1] + 24), class: "p0-trilha" }, trilhas);
    }
    function ir(b, i) {
      var q = REINOS[b.id], c = ponto(b.id);
      atual = b.id; vistos.add(b.id);
      dados.forEach(function (x) { x.p0.setAttribute("aria-pressed", x === b ? "true" : "false"); x.p0.classList.toggle("p0-visto", vistos.has(x.id)); pinos[x.id].classList.toggle("p0-aceso", vistos.has(x.id)); });
      trilhas.innerHTML = "";
      q.vem.forEach(function (d) { trilha(d, b.id); });
      // enquadra o reino e os de que ele depende
      var ps = [b.id].concat(q.vem).map(ponto), xs = ps.map(function (z) { return z[0]; }), ys = ps.map(function (z) { return z[1]; });
      var x0 = Math.min.apply(null, xs) - 80, x1 = Math.max.apply(null, xs) + 80, y0 = Math.min.apply(null, ys) - 70, y1 = Math.max.apply(null, ys) + 60;
      var k = Math.max(1, Math.min(2.1, L / (x1 - x0), A / (y1 - y0))), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      camera(mundo, p.limitar(L / 2 - cx * k, L - L * k, 0), p.limitar(A / 2 - cy * k, A - A * k, 0), k);
      var nomes = q.vem.map(function (d) { return semEmoji(reinosDados.find(function (z) { return z.id === d; }).title).replace(/^Bloco \d+ — /, ""); });
      cartao.innerHTML = "<h5>" + semEmoji(b.title) + "</h5><p class=\"p0-sub\">" + b.subtitle + "</p><p class=\"p0-pergunta\">" + q.pergunta + "</p><p><b>" +
        (nomes.length ? "Vem depois de: " + nomes.join(" e ").replace(/ e (?=.* e )/g, ", ") + ". " : "") + "</b>" + q.por + "</p>";
      conta.textContent = vistos.size + " de 7 reinos explorados";
      if (vistos.size === 7) {
        conta.textContent = "🏆 Mapa completo! Você conhece todo o horizonte.";
        cumprir(m, "Mapa completo! Você conhece todo o horizonte.");
        veredito(m, "ok", "Siga as trilhas douradas: quase tudo que vem depois passa pelo Reino dos Tendões.");
      } else veredito(m, "alerta", "Faltam " + (7 - vistos.size) + (vistos.size === 6 ? " reino." : " reinos.").replace("Faltam 1", "Falta 1"));
      if (vistos.size === 6) m.veredito.textContent = "Falta 1 reino.";
    }
    m.controles.appendChild(botao("sr-opcao p0-inteiro", "Ver o mundo inteiro", function () { trilhas.innerHTML = ""; camera(mundo, 0, 0, 1); }));
  }

  // =====================================================================
  // 0.2 — O diário de obra
  // Quatro dias de obra, duas linhas por dia. Duas semanas depois chegam quatro
  // perguntas, e a única testemunha é o que foi escrito.
  // =====================================================================
  var DIAS = [
    { nome: "Dia 1: as sapatas", cena: "Hoje a fundação ficou pronta.", notas: [
      ["fundo", "Sapata do canto apoiada a 1,60 m, em argila dura"], ["barras", "6 sapatas conferidas: 6 barras de 10 mm em cada lado"], ["bem1", "Obra começou bem"], ["humor", "O mestre estava de bom humor"]] },
    { nome: "Dia 2: os pilares", cena: "Os pilares foram concretados.", notas: [
      ["bem2", "Tudo correu bem"], ["lote", "Concreto do lote 7, 3 corpos de prova moldados"], ["vibrador", "Pilar do canto concretado às 15h; o vibrador quebrou, adensado à mão"], ["canto", "Equipe animada, cantou o dia todo"]] },
    { nome: "Dia 3: as paredes", cena: "Os pedreiros levantam as paredes.", chuva: true, notas: [
      ["prumo", "Parede da frente no prumo, conferida com o fio"], ["cansado", "Dia molhado e cansativo"], ["chuva", "Choveu das 10h às 14h, parede parada"], ["amanha", "Amanhã tem mais"]] },
    { nome: "Dia 4: a laje", cena: "A laje foi concretada em cima das escoras.", notas: [
      ["puxado", "Dia puxado, mas deu certo"], ["escoras", "20 escoras; retirar só depois de 21 dias, por ordem da engenheira"], ["igual", "Igual a ontem"], ["laje", "Laje de 10 cm, ferragem conferida antes do concreto"]] },
  ];
  var CASOS = [
    { chave: "vibrador", pergunta: "Apareceram buracos no concreto, só no pé do pilar do canto. O que aconteceu ali?", lupa: true,
      sim: "É isso. Sem o vibrador, o ar ficou preso e a massa não envolveu bem as pedras: é a bicheira, ou ninho de concretagem. A engenheira já sabe onde olhar e como mandar consertar.",
      nada: "O diário não diz. Agora é preciso abrir, examinar e ensaiar vários pilares para descobrir o que uma linha teria contado." },
    { chave: "fundo", pergunta: "O vizinho vai cavar ao lado. Até que fundura vai a sua sapata?",
      sim: "1,60 m, em argila dura. Com esse número, o engenheiro do vizinho sabe até onde pode cavar e onde precisa escorar a terra.",
      nada: "O diário não diz. A sapata está enterrada: só cavando de novo para medir." },
    { chave: "chuva", pergunta: "O dono reclama de meio dia de atraso nas paredes. De quem foi a culpa?",
      sim: "Da chuva, das 10h às 14h. Escrito no dia, com hora, ninguém discute.",
      nada: "O diário não diz. Fica a sua palavra contra a do dono." },
    { chave: "escoras", pergunta: "O carpinteiro quer levar as escoras da laje. Já pode?",
      sim: "Ainda não: a ordem é esperar 21 dias, e só se passaram 14. O concreto ganha força com o tempo, e escora tirada cedo já derrubou laje.",
      nada: "O diário não diz, e o carpinteiro garante que pode. Na dúvida, ninguém mexe até falar com a engenheira." },
  ];
  function simDiario(painel) {
    var L = 600, A = 337;
    var m = moldura(painel, {
      id: "0.2", larg: L, alt: A,
      prancha: ["II", "Da casa que o diário defendeu"],
      intro: "Você cuida do diário desta obra. Em cada dia, escolha <b>duas linhas</b> para escrever. Duas semanas depois vão chegar quatro perguntas, e só o que estiver escrito vale como resposta.",
      missao: "responda às quatro perguntas usando só o que você anotou.",
      nota: "Os 21 dias das escoras são a ordem da engenheira <b>desta obra</b>. Em cada obra é o projeto que diz o prazo.",
    });
    var svg = m.svg, anotadas, dia, caso, certos, escolhidas, fechado;
    papel(svg, L, A, "#c9d3c0");
    var gF = el("g", null, svg), chuva = el("g", { class: "p0-chuva" }, svg), marca = el("g", null, svg), gL = el("g", null, svg), gP = el("g", null, svg);
    (function () { var d = ""; for (var k = 0; k < 90; k++) { var x = (k * 137.5) % 640, y = (k * 71.3) % 380 - 20; d += "M" + n1(x) + " " + n1(y) + "l-5 22"; } el("path", { d: d, class: "p0-gotas" }, chuva); })();
    var quadro = caixa(m, "p0-quadro"), livro = caixa(m, "p0-livro");
    function cena(k, dizer) {
      var i = foto(gF, "primeiras/obra" + k, 0, 0, L, A, { class: "p0-entra" });
      while (gF.children.length > 2) gF.firstChild.remove();
      gP.innerHTML = ""; placa(gP, L / 2, A - 16, dizer);
      return i;
    }
    function mostrarLivro() {
      var h = "<h5>Diário de obra</h5>";
      if (!anotadas.length) h += "<p class=\"p0-vazio\">Ainda não há nada escrito.</p>";
      DIAS.forEach(function (d, i) { var ls = anotadas.filter(function (a) { return a.dia === i; }); if (ls.length) h += "<p><b>Dia " + (i + 1) + ".</b> " + ls.map(function (a) { return a.t + "."; }).join(" ") + "</p>"; });
      livro.innerHTML = h; livro.hidden = fechado;
    }
    // a folha do diário aparece na cena e vai se enchendo com o que foi escolhido
    function folha(d) {
      gL.innerHTML = ""; if (!escolhidas.length) return;
      var linhas = [];
      escolhidas.forEach(function (id, i) {
        var l = "", t = d.notas.filter(function (z) { return z[0] === id; })[0][1];
        ("• " + t.replace(/(\d) (mm?|barras)\b/g, "$1\u00a0$2")).split(" ").forEach(function (w) { if ((l + " " + w).length > 33) { linhas.push([l, i]); l = "   " + w; } else l += (l ? " " : "") + w; }); linhas.push([l, i]);
      });
      var H = 44 + linhas.length * 19, g = el("g", { class: escolhidas.length < 2 ? "p0-entra" : "", transform: "translate(14 12) rotate(-1.6)" }, gL);
      el("rect", { x: 4, y: 5, width: 290, height: H, rx: 3, fill: "#1a0f06", opacity: 0.35 }, g);
      el("rect", { x: 0, y: 0, width: 290, height: H, rx: 3, fill: "#fbf1d8", stroke: "#7a5a2c", "stroke-width": 1.4 }, g);
      el("path", { d: "M24 0V" + H, stroke: "#c8553d", "stroke-width": 1, opacity: 0.6 }, g);
      for (var k = 0; k < linhas.length + 1; k++) el("path", { d: "M0 " + (30 + k * 19) + "H290", stroke: "#8fb0c4", "stroke-width": 0.8, opacity: 0.7 }, g);
      el("text", { x: 32, y: 23, "font-size": 15, "font-weight": 700, fill: "#5a2c12" }, g).textContent = "Diário, dia " + (dia + 1);
      linhas.forEach(function (q, j) { var tx = el("text", { x: 32, y: 45 + j * 19, "font-size": 15.5, "font-style": "italic", fill: "#1f2f57", "xml:space": "preserve" }, g); tx.textContent = q[0]; });
    }
    function novoDia() {
      var d = DIAS[dia]; escolhidas = []; gL.innerHTML = "";
      chuva.style.display = d.chuva ? "" : "none";
      cena(dia + 1, d.nome);
      quadro.innerHTML = "<p class=\"p0-pergunta\">" + d.cena + " O que você escreve?</p>";
      var pronto = botao("sr-opcao p0-seguir", "Escrever e fechar o dia", function () {
        d.notas.forEach(function (n) { if (escolhidas.indexOf(n[0]) >= 0) anotadas.push({ dia: dia, id: n[0], t: n[1] }); });
        dia++;
        if (dia < DIAS.length) novoDia(); else { caso = 0; fechado = true; novoCaso(); }
        quadro.querySelector("button").focus({ preventScroll: true });
      });
      d.notas.forEach(function (n) {
        var b = botao("p0-linha", n[1], function () {
          var j = escolhidas.indexOf(n[0]);
          if (j >= 0) escolhidas.splice(j, 1); else { if (escolhidas.length === 2) return; escolhidas.push(n[0]); }
          quadro.querySelectorAll(".p0-linha").forEach(function (x) { var on = escolhidas.indexOf(x.dataset.nota) >= 0; x.setAttribute("aria-pressed", on ? "true" : "false"); x.disabled = !on && escolhidas.length === 2; });
          pronto.disabled = escolhidas.length !== 2; folha(d);
        });
        b.dataset.nota = n[0]; b.setAttribute("aria-pressed", "false"); quadro.appendChild(b);
      });
      pronto.disabled = true; quadro.appendChild(pronto);
      veredito(m, "alerta", "Pergunte-se: quem ler esta linha daqui a um mês vai entender o que aconteceu?");
      mostrarLivro();
    }
    function novoCaso() {
      var c = CASOS[caso]; chuva.style.display = "none"; marca.innerHTML = ""; gL.innerHTML = "";
      cena(4, "Duas semanas depois");
      if (c.lupa) lupa();
      quadro.innerHTML = "<p class=\"p0-pergunta\">" + (caso + 1) + ". " + c.pergunta + "</p><p>Ache no seu diário a linha que responde:</p>";
      function responder(id, b) {
        var tem = anotadas.some(function (a) { return a.id === c.chave; }), certa = id === c.chave, honesta = id === null && !tem;
        quadro.querySelectorAll(".p0-linha").forEach(function (x) { x.disabled = true; });
        b.classList.add(certa || honesta ? "p0-certa" : "p0-errada");
        if (certa) { certos++; veredito(m, "ok", c.sim); }
        else if (honesta || !tem) veredito(m, "perigo", (honesta ? "" : "Essa linha não responde. ") + c.nada);
        else { veredito(m, "perigo", "Essa linha não responde. Estava escrito no dia " + (anotadas.find(function (a) { return a.id === c.chave; }).dia + 1) + ". " + c.sim); }
        var s = botao("sr-opcao p0-seguir", caso < CASOS.length - 1 ? "Próxima pergunta" : "Ver como a casa ficou", function () { caso++; if (caso < CASOS.length) { novoCaso(); quadro.querySelector("button").focus({ preventScroll: true }); } else fim(); });
        quadro.appendChild(s); s.focus({ preventScroll: true });
      }
      anotadas.forEach(function (a) { var b = botao("p0-linha", "<b>Dia " + (a.dia + 1) + ".</b> " + a.t, function () { responder(a.id, b); }); b.dataset.nota = a.id; quadro.appendChild(b); });
      var nao = botao("p0-linha p0-nao", "O diário não diz", function () { responder(null, nao); }); nao.dataset.nota = "nada"; quadro.appendChild(nao);
      veredito(m, "alerta", "Quatro perguntas, e a única testemunha é o diário.");
      mostrarLivro();
    }
    function lupa() {
      var x = 447, y = 196, id = p.novoId("p0lupa"), c = el("clipPath", { id: id }, svg.querySelector("defs"));
      el("circle", { cx: 122, cy: 128, r: 92 }, c);
      el("path", { d: "M208 160L" + (x - 15) + " " + (y + 4), stroke: "#f0cf7f", "stroke-width": 3, fill: "none" }, gL);
      el("circle", { cx: x, cy: y, r: 17, fill: "none", stroke: "#f0cf7f", "stroke-width": 3 }, gL);
      el("circle", { cx: 122, cy: 128, r: 98, fill: "#2a1a0e" }, gL);
      foto(gL, "primeiras/perto", 26, 32, 192, 192, { "clip-path": "url(#" + id + ")" });
      el("circle", { cx: 122, cy: 128, r: 94, fill: "none", stroke: "#8a6420", "stroke-width": 7 }, gL);
      el("circle", { cx: 122, cy: 128, r: 97, fill: "none", stroke: "#f0cf7f", "stroke-width": 1.6 }, gL);
    }
    function fim() {
      gL.innerHTML = ""; cena(5, "Um ano depois");
      quadro.innerHTML = "<p class=\"p0-pergunta\">" + (certos === 4 ? "Quatro de quatro." : "O diário respondeu " + certos + " de 4.") + "</p><p>" +
        (certos === 4 ? "Repare no que as quatro linhas têm em comum: dizem onde, quanto, quando ou quem mandou. “Tudo correu bem” não responde pergunta nenhuma."
          : "As linhas que salvam dizem onde, quanto, quando ou quem mandou. Experimente refazer a semana trocando as frases vagas por fatos.") + "</p>";
      quadro.appendChild(botao("sr-opcao p0-seguir", "Refazer a semana", comecar));
      fechado = false; mostrarLivro();
      if (certos === 4) { cumprir(m, "O seu diário respondeu a tudo."); veredito(m, "ok", "A casa ficou pronta, e ninguém precisou quebrar nada para saber o que aconteceu."); }
      else veredito(m, "alerta", "A casa ficou pronta, mas alguma coisa custou mais caro por falta de uma linha.");
    }
    function comecar() { anotadas = []; dia = 0; certos = 0; fechado = false; gL.innerHTML = ""; novoDia(); }
    comecar();
  }

  // =====================================================================
  // 0.4 — O selo do aprendiz: a marca de pedreiro
  // Uma grade de 9 pontos tem 28 riscos possíveis (os que passam pelo ponto do
  // meio contam como dois). Com até 5 riscos cabem 28 + 378 + 3.276 + 20.475 + 98.280
  // = 122.437 desenhos.
  // =====================================================================
  var CHAVE_MARCA = "borgestravel_marca_pedreiro";
  var LUGARES = ["cima à esquerda", "cima no meio", "cima à direita", "meio à esquerda", "centro", "meio à direita", "baixo à esquerda", "baixo no meio", "baixo à direita"];
  var OUTROS = { "Mestre Odo": ["0-4", "4-8", "2-4", "4-6"], "Mestra Alba": ["1-4", "4-7", "3-4", "4-5"], "Mestre Brás": ["6-1", "1-8"], "Mestra Iria": ["0-3", "3-6", "6-7", "7-8"] };
  function risco(a, b) { return Math.min(a, b) + "-" + Math.max(a, b); }
  // o mesmo desenho em outro canto da pedra é a mesma marca: encosta no alto e à esquerda
  function forma(rs) {
    var ps = rs.map(function (r) { return r.split("-").map(Number); }), todos = [].concat.apply([], ps);
    var dx = Math.min.apply(null, todos.map(function (q) { return q % 3; })), dy = Math.min.apply(null, todos.map(function (q) { return Math.floor(q / 3); }));
    return ps.map(function (r) { return risco(r[0] - dx - dy * 3, r[1] - dx - dy * 3); }).sort().join(" ");
  }
  function talho(pai, rs, x, y, passo, grosso) { // risco de cinzel: fundo escuro e a beira que pega luz
    var d = rs.map(function (r) { r = r.split("-").map(Number); return "M" + n1(x + (r[0] % 3) * passo) + " " + n1(y + Math.floor(r[0] / 3) * passo) + "L" + n1(x + (r[1] % 3) * passo) + " " + n1(y + Math.floor(r[1] / 3) * passo); }).join("");
    var g = el("g", { fill: "none", "stroke-linecap": "round" }, pai);
    el("path", { d: d, stroke: "#fff1cf", "stroke-width": grosso, opacity: 0.75, transform: "translate(" + n1(grosso * 0.3) + " " + n1(grosso * 0.34) + ")" }, g);
    el("path", { d: d, stroke: "#3a2714", "stroke-width": grosso, opacity: 0.92 }, g);
    el("path", { d: d, stroke: "#1c1007", "stroke-width": grosso * 0.4 }, g);
    return g;
  }
  var PEDRAS = [[72, 50], [222, 50], [372, 50], [524, 50], [36, 150], [150, 150], [300, 150], [450, 150], [72, 250], [222, 250], [372, 250], [524, 250]];
  var DONOS = ["Mestre Odo", "eu", "Mestra Alba", "Mestre Brás", "Mestra Iria", "Mestre Odo", "eu", "Mestra Alba", "eu", "Mestre Brás", "Mestra Iria", "eu"];
  function simMarca(painel) {
    var L = 600, A = 300;
    var m = moldura(painel, {
      id: "0.4", larg: L, alt: A,
      prancha: ["IV", "Das marcas que os pedreiros deixaram"],
      intro: "Numa catedral que pagava por peça, cada pedreiro talhava a <b>sua marca</b> na pedra. Invente a sua, só com riscos retos: toque em dois pontos para bater um risco. Depois vá até a parede receber.",
      missao: "talhe uma marca que ninguém mais usa e ache as suas 4 pedras na parede.",
      nota: "Nesta grade de 9 pontos, com até 5 riscos, cabem 122.437 desenhos diferentes. As duas moedas por pedra são deste jogo.",
    });
    var svg = m.svg, riscos = [], antes = null, naParede = false, achadas, erradas;
    try { var g0 = JSON.parse(localStorage.getItem(CHAVE_MARCA)); if (Array.isArray(g0) && g0.length <= 5 && g0.every(function (r) { return /^[0-8]-[0-8]$/.test(r); })) riscos = g0; } catch (e) { /* começa em branco */ }
    papel(svg, L, A, "#c9ad7c");
    var gF = el("g", null, svg), gM = el("g", null, svg), gT = el("g", null, svg), po = el("g", { class: "p0-lascas" }, svg);
    var quadro = caixa(m, "p0-quadro");
    var PX = 210, PY = 62, PASSO = 90;
    function guardar() { try { localStorage.setItem(CHAVE_MARCA, JSON.stringify(riscos)); } catch (e) { /* sem espaço: a marca vale só agora */ } }
    function lascas(x, y) {
      if (menosMovimento()) return;
      po.innerHTML = "";
      for (var k = 0; k < 9; k++) { var c = el("path", { d: "M0 0l4 2-3 4z", fill: k % 2 ? "#e6cd9c" : "#a98955", style: "--vx:" + Math.round(Math.cos(k * 0.7) * 46) + "px;--vy:" + Math.round(-30 - k % 4 * 12) + "px" }, el("g", { transform: "translate(" + n1(x) + " " + n1(y) + ")" }, po)); c.setAttribute("class", "p0-lasca"); }
    }
    function bater(k) {
      if (antes === null) antes = k;
      else if (antes === k) antes = null;
      else {
        var a = antes, meio = (a + k) / 2, reto = Number.isInteger(meio) && Math.abs(a % 3 - k % 3) !== 1 && Math.abs(Math.floor(a / 3) - Math.floor(k / 3)) !== 1;
        var novos = (reto ? [risco(a, meio), risco(meio, k)] : [risco(a, k)]).filter(function (r) { return riscos.indexOf(r) < 0; });
        if (riscos.length + novos.length > 5) { antes = null; desenhar(); veredito(m, "alerta", "A marca já tem riscos demais. Pedreiro que recebe por peça quer uma marca rápida de talhar: use até 5."); return; }
        riscos = riscos.concat(novos);
        if (novos.length) lascas(PX + (k % 3) * PASSO, PY + Math.floor(k / 3) * PASSO);
        antes = null; guardar();
      }
      desenhar();
    }
    function dono() { var f = riscos.length && forma(riscos); return Object.keys(OUTROS).find(function (n) { return forma(OUTROS[n]) === f; }); }
    function julgar() {
      if (!riscos.length) veredito(m, "alerta", "Toque em um ponto e depois em outro para bater o primeiro risco.");
      else if (riscos.length === 1) veredito(m, "alerta", "Um risco só, muita gente usa. Bata pelo menos mais um para a marca ser só sua.");
      else if (dono()) veredito(m, "perigo", "Esta marca já é de " + dono() + ". No dia do pagamento, as suas moedas iriam para o bolso errado.");
      else veredito(m, "ok", "Ninguém mais usa esta marca. Pode ir até a parede.");
      return riscos.length > 1 && !dono();
    }
    function desenhar() {
      gM.innerHTML = ""; gT.innerHTML = "";
      talho(gM, riscos, PX, PY, PASSO, 11);
      for (var k = 0; k < 9; k++) (function (k) {
        var x = PX + (k % 3) * PASSO, y = PY + Math.floor(k / 3) * PASSO, g = el("g", { class: "p0-ponto" + (antes === k ? " p0-pego" : "") }, gT);
        el("circle", { cx: x, cy: y, r: 30, fill: "transparent" }, g); el("circle", { cx: x, cy: y, r: antes === k ? 12 : 8, class: "p0-furo" }, g);
        g.addEventListener("click", function () { bater(k); });
      })(k);
      quadro.querySelectorAll(".p0-tecla").forEach(function (b, k) { b.setAttribute("aria-pressed", antes === k ? "true" : "false"); });
      var ok = julgar(), ir = quadro.querySelector(".p0-seguir"); if (ir) ir.disabled = !ok;
      quadro.querySelectorAll(".p0-apagar").forEach(function (b) { b.disabled = !riscos.length; });
    }
    function bancada() {
      naParede = false; antes = null; gF.innerHTML = ""; foto(gF, "primeiras/bloco", 0, -50, 600, 400);
      quadro.innerHTML = "<p>Toque nos pontos da pedra, ou aqui:</p>";
      var pad = criarElemento("div", "p0-teclado"); pad.setAttribute("role", "group"); pad.setAttribute("aria-label", "Pontos da pedra");
      LUGARES.forEach(function (n, k) { var b = botao("p0-tecla", "", function () { bater(k); }); b.setAttribute("aria-label", "Ponto de " + n); pad.appendChild(b); });
      quadro.appendChild(pad);
      var linha = criarElemento("div", "p0-fila");
      linha.appendChild(botao("sr-opcao p0-apagar", "Apagar o último", function () { riscos.pop(); antes = null; guardar(); desenhar(); }));
      linha.appendChild(botao("sr-opcao p0-apagar", "Pedra nova", function () { riscos = []; antes = null; guardar(); desenhar(); }));
      quadro.appendChild(linha);
      quadro.appendChild(botao("sr-opcao p0-seguir", "Ir até a parede", parede));
      desenhar();
    }
    function parede() {
      naParede = true; achadas = []; erradas = []; gF.innerHTML = ""; gM.innerHTML = ""; gT.innerHTML = ""; po.innerHTML = "";
      foto(gF, "primeiras/muro", 0, 0, 600, 300);
      quadro.innerHTML = "<p class=\"p0-pergunta\">Dia de pagamento: quais pedras são suas?</p><p>Toque nelas na parede, ou pelo número:</p>";
      var pad = criarElemento("div", "p0-pedras"); quadro.appendChild(pad);
      PEDRAS.forEach(function (c, k) {
        var meu = DONOS[k] === "eu", rs = meu ? riscos : OUTROS[DONOS[k]], g = el("g", { class: "p0-pedra" }, gM);
        el("rect", { x: c[0] - 70, y: c[1] - 46, width: 140, height: 92, fill: "transparent" }, g);
        var o = forma(rs).split(" "), xs = [].concat.apply([], o.map(function (r) { return r.split("-").map(Number); })), lx = Math.max.apply(null, xs.map(function (q) { return q % 3; })), ly = Math.max.apply(null, xs.map(function (q) { return Math.floor(q / 3); }));
        talho(g, o, c[0] - lx * 9, c[1] - ly * 9, 18, 5);
        var b = botao("p0-tecla", String(k + 1), function () { pegar(k); });
        b.setAttribute("aria-label", "Pedra " + (k + 1) + (meu ? ", com a sua marca" : ", com uma marca de " + rs.length + " riscos")); pad.appendChild(b);
        g.addEventListener("click", function () { pegar(k); });
      });
      quadro.appendChild(botao("sr-opcao", "Voltar e mudar a marca", bancada));
      veredito(m, "alerta", "Você talhou 4 pedras desta parede. O mestre só paga as que você mostrar.");
    }
    function pegar(k) {
      if (achadas.indexOf(k) >= 0 || erradas.indexOf(k) >= 0) return;
      var c = PEDRAS[k], b = quadro.querySelectorAll(".p0-tecla")[k], meu = DONOS[k] === "eu";
      (meu ? achadas : erradas).push(k); b.disabled = true; b.classList.add(meu ? "p0-certa" : "p0-errada");
      el("rect", { x: c[0] - 34, y: c[1] - 34, width: 68, height: 68, rx: 8, fill: "none", stroke: meu ? "#ffd873" : "#d2694b", "stroke-width": 3.4, class: "p0-aro" }, gT);
      if (!meu) { veredito(m, "perigo", "Essa é de " + DONOS[k] + ". Compare os riscos com os da sua marca."); return; }
      if (achadas.length < 4) veredito(m, "ok", achadas.length + (achadas.length === 1 ? " pedra sua: " : " pedras suas: ") + achadas.length * 2 + " moedas. Faltam " + (4 - achadas.length) + ".");
      else {
        placa(gT, 300, 284, "4 pedras, 8 moedas");
        veredito(m, "ok", "As 4 são suas: 8 moedas. E se um dia uma delas rachar, o mestre também sabe a quem perguntar.");
        cumprir(m, "A sua marca ficou guardada neste aparelho.");
      }
    }
    bancada();
  }

  // =====================================================================
  // 0.5 — A linha do tempo, com todas as obras na mesma escala
  // =====================================================================
  // [imagem, nome, ano em que fica pronta, altura em m, proporção largura/altura da figura, altura da figura em m, frase]
  var OBRAS = [
    { id: "piramide", nome: "Grande Pirâmide de Gizé", ano: -2560, alt: 147, frase: "Já tinha uns 2.500 anos quando esta linha começa. Só perdeu o posto de mais alta do mundo por volta de 1311, para a Catedral de Lincoln." },
    { id: "coliseu", nome: "Coliseu", ano: 80, alt: 48, frase: "É mais comprido que alto: 189 m de ponta a ponta." },
    { id: "panteao", nome: "Panteão", ano: 126, alt: 43, frase: "A cúpula tem 43 m de largura, de concreto sem ferro dentro." },
    { id: "sofia", nome: "Santa Sofia", ano: 537, alt: 55, frase: "A cúpula, de uns 31 m, se apoia em quatro grandes arcos." },
    { id: "chartres", nome: "Catedral de Chartres", ano: 1220, alt: 113, frase: "A ponta mais alta, de 113 m, só foi terminada em 1513." },
    { id: "notredame", nome: "Notre-Dame de Paris", ano: 1345, alt: 69, frase: "As torres têm 69 m, e a obra durou cerca de 180 anos." },
    { id: "florenca", nome: "Cúpula de Florença", ano: 1436, alt: 116, frase: "Fechada sem o molde gigante de madeira. A altura inclui a lanterna, posta depois." },
    { id: "eiffel", nome: "Torre Eiffel", ano: 1889, alt: 330, frase: "Mais que o dobro da pirâmide, de ferro. Nasceu com 312 m; com as antenas, chega hoje a 330 m." },
    { id: "taipei", nome: "Taipei 101", ano: 2004, alt: 508, frase: "Carrega no alto uma bola de 660 toneladas que acalma o balanço do vento." },
    { id: "burj", nome: "Burj Khalifa", ano: 2010, alt: 828, frase: "O mais alto do mundo: quase seis pirâmides empilhadas." },
  ];
  var PROPORCAO = { piramide: 1.382, coliseu: 2.233, panteao: 1.471, sofia: 1.189, chartres: 1.247, notredame: 1.539, florenca: 0.773, eiffel: 0.736, taipei: 0.334, burj: 0.425 }; // largura ÷ altura de cada recorte
  var EPOCAS = [
    { max: 500, titulo: "1. Coliseu e Panteão de Roma", mat: "Pedra Travertino, Tijolo e Concreto de Cinza Vulcânica", desc: "Grandes arcos descarregam um peso imenso até as bases. A cúpula do Panteão tem 43 m de concreto sem nenhum ferro dentro e está de pé há quase 1.900 anos! E as cabanas de galhos e barro? Ficaram milhares de anos antes, na Pré-história." },
    { max: 1200, titulo: "2. Santa Sofia e Castelos Românicos", mat: "Tijolo, Pedra e Argamassa", desc: "Em 537, Constantinopla ergueu a Santa Sofia, com uma cúpula de uns 31 m que parece flutuar sobre a luz. Depois do ano 1000, a Europa se encheu de castelos e igrejas de paredes grossas e arcos redondos, herança direta de Roma." },
    { max: 1800, titulo: "3. Catedrais Góticas e Cúpulas do Renascimento", mat: "Pedra Talhada e Tijolo", desc: "Arcobotantes seguram as paredes por fora para elas subirem altíssimas e cheias de vitrais. Depois, Brunelleschi fechou a cúpula de Florença sem um cimbre (molde) gigante de madeira. Como?" },
    { max: Infinity, titulo: "4. Da Ponte de Ferro ao Arranha-céu de Aço", mat: "Ferro, Aço Estrutural e Concreto Armado", desc: "Por quase 90 anos o ferro reinou em pontes e fábricas. Então o aço barato de Bessemer (1856) permitiu esqueletos metálicos, e em 1885 Chicago ganhou o primeiro arranha-céu. Por que o aço venceu o ferro fundido?" },
  ];
  function simTempo(painel) {
    var L = 600, A = 320, CHAO = 282;
    var m = moldura(painel, {
      id: "0.5", larg: L, alt: A,
      prancha: ["V", "Das obras postas lado a lado"],
      intro: "Arraste os anos. Cada obra sobe quando fica pronta, e <b>todas têm a altura na mesma escala</b>: quando chega uma mais alta, a câmera recua e as outras encolhem.",
      missao: "descubra que obra finalmente passa a Grande Pirâmide nesta fila, e quantos anos ela esperou.",
      nota: "As figuras são maquetes, mais largas do que as obras. As alturas são as de verdade; a da pirâmide é a de quando era nova.",
    });
    var svg = m.svg;
    var ceu = p.novoId("p05ceu"), dg = el("linearGradient", { id: ceu, x1: 0, y1: 0, x2: 0, y2: 1 }, svg.querySelector("defs")), some = p.novoId("p05some"), mk = el("mask", { id: some }, svg.querySelector("defs"));
    el("stop", { offset: 0, "stop-color": "#86a6c4" }, dg); el("stop", { offset: 1, "stop-color": "#c0c2c3" }, dg);
    papel(svg, L, 170, "url(#" + ceu + ")");
    var dm = el("linearGradient", { id: some + "g", x1: 0, y1: 0, x2: 0, y2: 1 }, mk); el("stop", { offset: 0, "stop-color": "#000" }, dm); el("stop", { offset: 0.16, "stop-color": "#fff" }, dm);
    el("rect", { x: 0, y: 92, width: L, height: 290, fill: "url(#" + some + "g)" }, mk);
    foto(svg, "cenas/ventania", 0, 92, L, 290, { mask: "url(#" + some + ")" });
    var fila = el("g", null, svg), regua = el("g", null, svg), gP = el("g", null, svg), pos = 0, eu = null;
    var fig = OBRAS.map(function (o) {
      var g = el("g", { class: "p0-obra" }, fila), l = o.alt * (PROPORCAO[o.id] || 1);
      el("ellipse", { cx: l * 0.02, cy: -o.alt * 0.02, rx: l * 0.54, ry: o.alt * 0.035, fill: "#10160a", opacity: 0.5 }, g);
      foto(g, "primeiras/" + o.id, -l / 2, -o.alt, l, o.alt, { preserveAspectRatio: "none" });
      g.addEventListener("click", function () { eu = o; desenhar(); });
      o.larg = l; return g;
    });
    var ano = slider(m, { id: "slider-ano", rotulo: "Ano", nome: "Ano da linha do tempo", min: 1, max: 2026, valor: 1, texto: function (v) { return v + (v < 1000 ? " d.C." : ""); } });
    var pe = criarElemento("p", "p0-anos"); pe.innerHTML = "<span>Ano 1</span><span>Idade Média</span><span>2026</span>"; ano.parentNode.appendChild(pe);
    m.controles.appendChild(botao("sr-opcao p0-seguir", "Ir até a próxima obra", function () {
      var v = Number(ano.value), prox = OBRAS.find(function (o) { return o.ano > v; });
      ano.value = prox ? prox.ano : 1; eu = null; ano.dispatchEvent(new Event("input", { bubbles: true }));
    }));
    var ep = caixa(m, "p0-cartao"); ep.setAttribute("role", "status");
    ano.addEventListener("input", function () { eu = null; });
    var epAntes = null;
    function desenhar() {
      var v = Number(ano.value), cena = OBRAS.filter(function (o) { return o.ano <= v; }), nova = cena[cena.length - 1];
      var VAO = 0.05, maior = cena.reduce(function (a, o) { return o.alt > a.alt ? o : a; }), soma = cena.reduce(function (s, o) { return s + o.larg; }, 0);
      var k = Math.min(560 / (soma + maior.alt * VAO * 2 * cena.length), 222 / maior.alt, 1.32), vao = maior.alt * VAO * 2 * k, x = L / 2 - (soma * k + vao * (cena.length - 1)) / 2;
      var sel = eu && eu.ano <= v ? eu : nova;
      OBRAS.forEach(function (o, i) {
        var tem = o.ano <= v; fig[i].classList.toggle("p0-de-pe", tem);
        if (tem) { o.x = x + o.larg * k / 2; x += o.larg * k + vao; }
        fig[i].style.transform = "translate(" + n1(tem ? o.x : L + 60) + "px," + (tem ? CHAO : CHAO + 24) + "px) scale(" + k.toFixed(4) + ")";
      });
      // a régua da pirâmide: uma linha na altura dela atravessa a cena
      var yp = CHAO - 147 * k; regua.innerHTML = "";
      el("path", { d: "M14 " + n1(yp) + "H" + (L - 14), class: "p0-regua-fundo" }, regua);
      el("path", { d: "M14 " + n1(yp) + "H" + (L - 14), class: "p0-regua" }, regua);
      gP.innerHTML = "";
      placa(gP, p.limitar(sel.x, 40 + sel.nome.length * 5, L - 40 - sel.nome.length * 5), A - 12, sel.nome + ", " + sel.alt + " m");
      var e = EPOCAS.find(function (z) { return v < z.max; });
      if (e !== epAntes) { ep.innerHTML = "<h5>" + e.titulo + "</h5><p><b>Material Dominado: " + e.mat + "</b></p><p>" + e.desc + "</p>"; epAntes = e; }
      mostrar(m, [["Obras de pé", cena.length], ["Mais alta desta fila", maior.nome + ", " + maior.alt + " m"], sel.nome + " (" + (sel.ano < 0 ? "por volta de " + -sel.ano + " a.C." : sel.ano) + "): " + sel.frase]);
      if (maior.id === "piramide") veredito(m, "alerta", "Ninguém nesta fila passou a pirâmide ainda. A linha tracejada marca a altura dela.");
      else if (maior.id === "eiffel") { veredito(m, "ok", "A Torre Eiffel passa a pirâmide em 1889: mais de 4.400 anos depois. O que mudou não foi a coragem, foi o material: o ferro, que também aguenta ser puxado."); }
      else veredito(m, "ok", "Em pouco mais de cem anos, o aço e o concreto armado subiram mais do que em todos os milênios antes.");
      if (v >= 1889) cumprir(m, "Foi a Torre Eiffel, mais de 4.400 anos depois.");
    }
    aoMudar(m, desenhar);
  }

  // =====================================================================
  // 0.6 — Os quatro portais, por dentro
  // =====================================================================
  var PORTAIS = [
    { id: "eiffel", nome: "Torre Eiffel", mat: "ferro", perto: [360, 215, 1.12],
      fato: "Construída pra durar só 20 anos como atração provisória, virou o maior ícone e antena de Paris.",
      aperta: ["M358 60L356 150L340 222L318 290L297 370", "M362 60L365 150L386 222L415 290L455 366"], puxa: [], vento: [[205, 120], [205, 200]],
      conta: "O peso desce pelas pernas, sempre <b>empurrando</b>. Elas se abrem embaixo porque o vento quer tombar a torre: base larga segura melhor o tombo." },
    { id: "goldengate", nome: "Golden Gate", mat: "aço", perto: [360, 220, 1.1],
      fato: "A Marinha americana queria a ponte pintada com listras pretas e amarelas, para os navios a enxergarem. O arquiteto Irving Morrow defendeu outra ideia: um laranja forte, o 'Laranja Internacional', que combina com as colinas, contrasta com o céu e o mar e ainda aparece no meio da neblina. Os responsáveis pela ponte toparam! E você, qual escolheria para um navio no nevoeiro?",
      aperta: ["M226 84L226 362", "M506 78L506 342"], puxa: ["M88 288Q150 190 226 82Q292 268 358 270Q440 262 506 76Q565 180 612 266", "M282 268V196", "M320 270V250", "M412 266V240", "M452 262V182"],
      conta: "A pista fica pendurada: os cabos são <b>puxados</b> o tempo todo. Eles entregam o peso às duas torres, que são <b>empurradas</b> para baixo." },
    { id: "cristo", nome: "Cristo Redentor", mat: "concreto armado", perto: [360, 165, 1.75],
      fato: "Lá no alto do Corcovado, a uns 700 m de altura, ele enfrenta ventanias e até raios sem sair do lugar. O segredo não é ser flexível: é um esqueleto rígido de concreto armado (concreto com barras de aço por dentro), bem preso ao pedestal sobre a rocha. Por fora, veste uma 'cota de malha' de milhares de plaquinhas triangulares de pedra-sabão, que não seguram nada: são só a pele. Enigma: por que os braços abertos, que pegam vento como velas de navio, são a parte mais difícil de segurar?",
      aperta: ["M250 112L340 136", "M470 108L382 134", "M352 140V252", "M371 140V252"], puxa: ["M248 104L340 102", "M472 100L382 102"],
      conta: "Cada braço é uma prateleira presa só de um lado: em cima ele é <b>puxado</b>, e quem segura é o aço; embaixo ele é <b>empurrado</b>, e quem segura é o concreto." },
    { id: "coliseu", nome: "Coliseu", mat: "pedra, tijolo e concreto romano", perto: [356, 335, 2.5],
      fato: "O hipogeu subterrâneo tinha dezenas de montas mecânicas operadas por roldanas manuais para erguer jaulas de leões direto pra arena!",
      aperta: ["M345 282V292Q334 294 331 306V386", "M345 292Q356 294 360 306V386", "M374 282V292Q363 294 360 306", "M374 292Q385 294 388 306V386", "M317 282V292Q328 294 331 306"], puxa: [],
      conta: "Em cada arco, o peso se divide em dois e contorna o vão até os pilares, sempre <b>empurrando</b>. A pedra adora ser empurrada e detesta ser puxada: por isso arco, e não viga reta." },
  ];
  function simPortais(painel) {
    var L = 600, A = 400, E = L / 720;
    var m = moldura(painel, {
      id: "0.6", larg: L, alt: A,
      prancha: ["VI", "Do que segura quatro gigantes"],
      intro: "Escolha um portal para chegar perto da maquete. Depois ligue <b>Ver as forças</b>: azul é o que empurra, vermelho é o que puxa.",
      missao: "veja as forças por dentro dos quatro portais e ache quais têm peças puxadas.",
      nota: "São maquetes, com as proporções simplificadas. O Cristo aparece como na obra, só o esqueleto de concreto.",
    });
    var svg = m.svg, atual = null, vistas = new Set();
    papel(svg, L, A, "#a8864f");
    var fila = caixa(m, "p0-fila"), forcas = chave(m, { id: "p06-forcas", rotulo: "Ver as forças", ligado: false }), cartao = caixa(m, "p0-cartao");
    cartao.setAttribute("role", "status"); cartao.innerHTML = "<p>Os quatro portais estão abertos. Por qual você começa?</p>";
    PORTAIS.forEach(function (o, i) {
      var id = p.novoId("p06c"), c = el("clipPath", { id: id }, svg.querySelector("defs")), cx = i % 2, cy = i >> 1;
      o.quadro = [cx * 300 + 4, cy * 200 + 4, 292, 192];
      el("rect", { x: 0, y: 0, width: L, height: A }, c);
      var g = el("g", { class: "p0-portal" }, svg), dentro = el("g", { class: "p0-camera", "clip-path": "none" }, g);
      foto(dentro, "atlas/obras/" + o.id, 0, 0, 720, 480);
      var f = el("g", { class: "p0-forcas" }, dentro);
      o.aperta.forEach(function (d) { el("path", { d: d, class: "p0-forca-fundo" }, f); el("path", { d: d, class: "p0-forca", stroke: APERTA }, f); });
      o.puxa.forEach(function (d) { el("path", { d: d, class: "p0-forca-fundo" }, f); el("path", { d: d, class: "p0-forca p0-puxa", stroke: ESTICA }, f); });
      (o.vento || []).forEach(function (q) { seta(f, q[0], q[1], q[0] + 90, q[1], "#fff3d6", 5); });
      o.g = g; o.dentro = dentro; o.f = f; f.style.setProperty("--p0-g", (2.6 / o.perto[2]).toFixed(2));
      o.nomeG = placa(g, 150 + cx * 300, cy * 200 + 188, o.nome);
      g.addEventListener("click", function () { if (!atual) abrir(o); });
      o.b = botao("sr-opcao", o.nome, function () { abrir(o); }); o.b.setAttribute("aria-pressed", "false"); fila.appendChild(o.b);
    });
    var todos = botao("sr-opcao", "Ver os quatro", function () { atual = null; desenhar(); }); fila.appendChild(todos);
    function abrir(o) { atual = o; desenhar(); }
    function desenhar() {
      var on = forcas.ligado();
      if (atual && on) vistas.add(atual.id);
      PORTAIS.forEach(function (o, i) {
        var este = o === atual;
        o.b.setAttribute("aria-pressed", este ? "true" : "false"); o.b.classList.toggle("p0-visto", vistas.has(o.id));
        o.g.style.display = atual && !este ? "none" : "";
        o.nomeG.style.display = atual ? "none" : "";
        o.f.classList.toggle("p0-ligada", on);
        if (este) { var k = E * (on ? o.perto[2] : 1), c = on ? o.perto : [360, 240]; camera(o.dentro, p.limitar(L / 2 - c[0] * k, L - 720 * k, 0), p.limitar(A / 2 - c[1] * k, A - 480 * k, 0), k); }
        else camera(o.dentro, i % 2 * 300, (i >> 1) * 200, E / 2);
      });
      todos.disabled = !atual;
      var html = atual ? "<h5>" + atual.nome + "</h5><p class=\"p0-sub\">Material: " + atual.mat + "</p>" + (on ? "<p class=\"p0-pergunta\">" + atual.conta + "</p>" : "") + "<p><b>Fato do Portal:</b> " + atual.fato + "</p>" : "<p>Os quatro portais estão abertos. Por qual você começa?</p>";
      if (cartao.innerHTML !== html) cartao.innerHTML = html;
      if (vistas.size === 4) { veredito(m, "ok", "Só dois dependem de peças puxadas para ficar de pé: a Golden Gate, nos cabos, e o Cristo, na parte de cima dos braços. Quem segura o puxão, nos dois, é o aço."); cumprir(m, "Quatro materiais, as mesmas duas forças."); }
      else if (!atual) veredito(m, "alerta", "Quatro obras, quatro materiais. Por dentro de todas, só há duas coisas: peças empurradas e peças puxadas.");
      else if (!on) veredito(m, "alerta", "Agora ligue Ver as forças e siga o caminho delas até o chão.");
      else veredito(m, "ok", (atual.puxa.length ? "Aqui há peças puxadas, em vermelho." : "Aqui o peso desce só empurrando, tudo em azul.") + " Portais vistos por dentro: " + vistas.size + " de 4.");
    }
    aoMudar(m, desenhar);
  }

  R.registrar({ "0.1": simMapa, "0.2": simDiario, "0.4": simMarca, "0.5": simTempo, "0.6": simPortais });
})();
