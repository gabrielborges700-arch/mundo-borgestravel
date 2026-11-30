/**
 * gaveta.js — A GAVETA DO REINO + SONS DA INTERFACE (etapas D6 e D7, 30/11/2026)
 * O visual fica em estilos/gaveta.css. Carregar DEPOIS do acabamento.js.
 *
 * D6 · O quadro que abre ao entrar num reino vira uma GAVETA de jogo:
 *      - no computador ele já desliza por cima do mapa (mapa-mundo.js); no
 *        celular e no tablet agora ele SOBE com uma animação e a tela rola
 *        até ele;
 *      - ganha a barra de progresso do reino ("3 de 6 runas lidas");
 *      - ganha a "⚙️ Prévia do simulador": abre ali mesmo o simulador da
 *        próxima runa ainda não lida (o mesmo simulador do livro da runa).
 * D7 · SONS DA INTERFACE (som.js, sintetizados, sem arquivos):
 *      - "papel": som de pergaminho ao abrir a gaveta e a prévia;
 *      - "clique": clique de precisão nas gemas dos reinos, na próxima
 *        missão e nos botões da prévia.
 *      Respeitam o botão de silenciar (somTocar não toca com o mudo ligado).
 *
 * Nenhum .js existente é editado: acrescenta 2 efeitos ao EFEITOS_SOM e
 * encadeia aposRenderizarBlocos.
 */
(function () {
  "use strict";
  var movimento = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---------------------------------------------------------------------
  // D7 · dois efeitos novos no motor de som
  // ---------------------------------------------------------------------
  var ruido = null;
  function bufferRuido(c) {
    if (ruido && ruido.sampleRate === c.sampleRate) return ruido;
    var n = Math.floor(c.sampleRate * 0.4);
    ruido = c.createBuffer(1, n, c.sampleRate);
    var d = ruido.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return ruido;
  }
  if (typeof EFEITOS_SOM === "object" && EFEITOS_SOM && !EFEITOS_SOM.papel) {
    // pergaminho sendo desenrolado: dois sopros de ruído filtrado
    EFEITOS_SOM.papel = [0.3, function (t) {
      var c = somContexto;
      [[0, 0.22, 2600], [0.12, 0.2, 3600]].forEach(function (p) {
        var fonte = c.createBufferSource();
        fonte.buffer = bufferRuido(c);
        var filtro = c.createBiquadFilter();
        filtro.type = "bandpass";
        filtro.frequency.value = p[2];
        filtro.Q.value = 0.9;
        var ganho = c.createGain();
        ganho.gain.setValueAtTime(0.0001, t + p[0]);
        ganho.gain.linearRampToValueAtTime(0.22, t + p[0] + 0.03);
        ganho.gain.exponentialRampToValueAtTime(0.0001, t + p[0] + p[1]);
        fonte.connect(filtro); filtro.connect(ganho); ganho.connect(somBarramentoEfeitos);
        fonte.start(t + p[0]);
        fonte.stop(t + p[0] + p[1] + 0.05);
      });
    }];
    // clique de mecanismo: curtinho e agudo
    EFEITOS_SOM.clique = [0.05, function (t) {
      if (typeof tocarNota === "function") {
        tocarNota(2093, t, 0.035, "triangle", 0.16);
        tocarNota(1318.5, t + 0.012, 0.04, "square", 0.04);
      }
    }];
  }
  function tocar(tipo) { if (typeof somTocar === "function") somTocar(tipo); }

  document.addEventListener("click", function (ev) {
    var alvo = ev.target && ev.target.closest && ev.target.closest(".botao-bloco-nav, #missao-atual, .gv-previa summary, .hud-acoes .btn-gotico");
    if (alvo) tocar("clique");
  }, true);

  // ---------------------------------------------------------------------
  // D6 · a gaveta
  // ---------------------------------------------------------------------
  function blocoPorId(id) { return reinosDados.find(function (b) { return b.id === id; }); }
  function nomeRuna(id) {
    var d = typeof dadosEspecificosCards !== "undefined" ? dadosEspecificosCards[id] : null;
    return d && d.title ? d.title : id;
  }
  function runaDaPrevia(bloco) {
    var lidas = typeof obterRunasLidas === "function" ? obterRunasLidas() : [];
    var comSim = bloco.subtemas.filter(function (s) {
      return typeof SIMULADORES_POR_RUNA !== "undefined" && (SIMULADORES_POR_RUNA[s.id] || (typeof SIMULADORES_POR_BLOCO !== "undefined" && SIMULADORES_POR_BLOCO[s.id.split(".")[0]]));
    });
    var naoLida = comSim.find(function (s) { return lidas.indexOf(s.id) < 0; });
    return (naoLida || comSim[0] || {}).id || null;
  }

  // Gavetas abertas agora: no computador, o .painel-runas-aberto; no celular
  // e no tablet, o próprio quadro do reino com a lista de runas à mostra
  function gavetasAbertas() {
    var achadas = [];
    document.querySelectorAll("#lista-blocos .painel-runas-aberto").forEach(function (painel) {
      var titulo = painel.querySelector(".titulo-reino");
      var bloco = reinosDados.find(function (b) { return titulo && titulo.textContent.trim() === b.title; });
      if (bloco) achadas.push([painel, bloco]);
    });
    document.querySelectorAll("#lista-blocos > .painel-reino-premium[data-bloco-id]").forEach(function (painel) {
      var lista = painel.querySelector(":scope > .lista-runas");
      if (!lista || lista.style.display !== "grid") return;
      var bloco = blocoPorId(painel.getAttribute("data-bloco-id"));
      if (bloco) achadas.push([painel, bloco]);
    });
    return achadas;
  }

  function decorarGaveta(painel, bloco) {
    if (painel.querySelector(".gv-progresso")) return;
    var lista = painel.querySelector(":scope > .lista-runas") || painel.querySelector(".lista-runas");
    if (!lista || lista.parentNode !== painel) return;
    painel.classList.add("gv-gaveta");
    painel.setAttribute("data-gv-bloco", bloco.id);

    var pr = typeof calcularProgressoBloco === "function" ? calcularProgressoBloco(bloco) : { lidas: 0, total: bloco.subtemas.length };
    var pct = pr.total ? Math.round(100 * pr.lidas / pr.total) : 0;
    var prog = document.createElement("div");
    prog.className = "gv-progresso";
    prog.innerHTML = '<span class="gv-progresso-texto"></span><span class="gv-progresso-barra" role="progressbar" aria-valuemin="0"><i></i></span>';
    prog.querySelector(".gv-progresso-texto").textContent = pr.lidas === pr.total ? "Reino completo! Todas as runas lidas." : pr.lidas + " de " + pr.total + " runas lidas";
    var barra = prog.querySelector(".gv-progresso-barra");
    barra.setAttribute("aria-valuemax", String(pr.total));
    barra.setAttribute("aria-valuenow", String(pr.lidas));
    barra.setAttribute("aria-label", "Progresso do reino");
    barra.querySelector("i").style.width = pct + "%";
    var divisor = painel.querySelector(":scope > .divisor-rune");
    painel.insertBefore(prog, divisor || lista);

    var runa = runaDaPrevia(bloco);
    if (runa && typeof criarPainelSimulacao === "function") {
      var previa = document.createElement("details");
      previa.className = "gv-previa";
      var resumo = document.createElement("summary");
      resumo.innerHTML = '<span class="gv-previa-icone" aria-hidden="true">⚙️</span><span><b>Prévia do simulador</b><small></small></span>';
      resumo.querySelector("small").textContent = "Experimente antes de ler: " + nomeRuna(runa);
      previa.appendChild(resumo);
      previa.addEventListener("toggle", function () {
        if (!previa.open || previa.querySelector(".painel-pergaminho-velho")) return;
        tocar("papel");
        var sim = criarPainelSimulacao(runa);
        if (!sim) return;
        var abrir = document.createElement("button");
        abrir.type = "button";
        abrir.className = "btn-gotico gv-abrir-runa";
        abrir.textContent = "📖 Ler a runa inteira";
        abrir.addEventListener("click", function () { if (typeof abrirModalRuna === "function") abrirModalRuna(runa); });
        previa.appendChild(sim);
        previa.appendChild(abrir);
      });
      painel.insertBefore(previa, lista);
    }
  }

  var abertas = {};
  function cuidarGavetas() {
    var vistas = {};
    gavetasAbertas().forEach(function (par) {
      var painel = par[0];
      try { decorarGaveta(painel, par[1]); } catch (e) { if (window.console) console.error("gaveta:", e); return; }
      var id = painel.getAttribute("data-gv-bloco");
      if (!id) return;
      vistas[id] = true;
      if (abertas[id]) return;
      // acabou de abrir
      tocar("papel");
      var noPalco = painel.parentElement && painel.parentElement.classList.contains("mm-palco");
      if (!noPalco) {
        if (movimento) painel.classList.add("gv-subindo");
        setTimeout(function () {
          var r = painel.getBoundingClientRect();
          var topo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--altura-barra-nav")) || 60;
          if (r.top < topo || r.top > window.innerHeight * 0.6) {
            window.scrollTo({ top: window.scrollY + r.top - topo - 12, behavior: movimento ? "smooth" : "auto" });
          }
        }, 60);
      }
    });
    abertas = vistas;
  }

  if (typeof aposRenderizarBlocos === "function") {
    var original = aposRenderizarBlocos;
    aposRenderizarBlocos = function () {
      var r = original.apply(this, arguments);
      cuidarGavetas();
      return r;
    };
    window.aposRenderizarBlocos = aposRenderizarBlocos;
  }
  // na primeira carga não toca som nem rola (nada foi aberto agora)
  function primeira() {
    gavetasAbertas().forEach(function (par) {
      decorarGaveta(par[0], par[1]);
      var id = par[0].getAttribute("data-gv-bloco");
      if (id) abertas[id] = true;
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(primeira, 0); });
  else primeira();

  window.gavetaReino = { cuidar: cuidarGavetas };
})();
