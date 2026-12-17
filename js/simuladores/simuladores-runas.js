/**
 * simuladores-runas.js — UM SIMULADOR PARA CADA ASSUNTO (etapa C2, 30/11/2026)
 *
 * Nos blocos 1 a 6, um simulador só valia para todas as runas do reino.
 * As runas cujos desafios usam esse simulador continuam com ele; as outras
 * ganham aqui um simulador do PRÓPRIO assunto, registrado em
 * SIMULADORES_POR_RUNA (que o simuladores.js consulta antes do simulador
 * do reino). O simuladores-vivos.js já pula a cena do reino nessas runas.
 *
 * Cada simulador tem: um texto curto, uma cena desenhada (SVG, aria-hidden),
 * controles com nome e valor falados, um veredito (role="status") e a
 * "🎯 Missão do painel", que acende quando a criança a resolve.
 * Números marcados como "deste modelo" são ilustrativos e o texto avisa.
 *
 * ESTE ARQUIVO guarda só as PEÇAS DE MONTAR que todos usam (moldura, slider,
 * chave, mostrar, escolha, veredito, cumprir, aoMudar, seta, chao...) em
 * window.SIM_RUNAS.pecas. Os simuladores ficam um arquivo por reino em
 * js/simuladores/runas/ (reino-1-vilarejo.js ... reino-6-grande-alianca.js),
 * e cada um chama SIM_RUNAS.registrar({ "1.3": simTriangulos, ... }).
 * Ordem no index.html: simuladores-vivos.js, este arquivo, os 6 reinos.
 * CSS: estilos/simuladores-runas.css.
 *
 * Etapa 1 (Vilarejo): 1.3 Quadrado × Triângulo · 1.4 A Represa do Castor ·
 * 1.5 Corrida da Obra · 1.6 O Concreto que se Cura.
 * Etapa 2 (MecTec): 2.2 Os Cavalos de Magdeburgo · 2.3 Puxar × Esmagar ·
 * 2.4 O Arcobotante · 2.5 Devagar × De Repente.
 * Etapa 3 (NEXUS): 3.1 Treliça · 3.2 Patins · 3.3 Boia ou afunda · 3.6 Gangorra.
 * Etapa 4 (Músculos): 4.1 Tensão · 4.2 O prédio que encolhe · 4.3 Os 5 vilões · 4.6 Materiais.
 * Etapa 5 (Esqueletos): 5.1 Guindaste · 5.3 Apoios e calor · 5.6 Tire uma coluna.
 * Etapa 6 (Aliança): 6.1 Pêndulo do Taipei 101 · 6.3 Prova do diploma · 6.6 Cabos da ponte pênsil.
 */
(function () {
  "use strict";
  if (typeof SIMULADORES_POR_RUNA === "undefined") return;

  var TINTA = COR_TINTA; // kit comum (base.js)
  var CIANO = "#0097a7", VERMELHO = "#c62828";
  var contador = 0;
  // id único para padrões SVG (hachura, concreto...); um só contador para todos os simuladores
  function novoId(prefixo) { return prefixo + (++contador); }

  // ---------------------------------------------------------------------
  // Peças comuns
  // ---------------------------------------------------------------------
  var n1 = arredondar1, limitar = limitarEntre; // kit comum (base.js)
  function fmt(v, casas) { return Number(v).toFixed(casas || 0).replace(".", ","); }
  var el = criarSVG; // kit comum (base.js)
  function attr(e, at) { for (var k in at) e.setAttribute(k, at[k]); return e; }
  function texto(pai, x, y, t, at) {
    var e = el("text", Object.assign({ x: x, y: y, class: "sv-texto" }, at || {}), pai);
    e.textContent = t;
    return e;
  }
  function seta(pai, x1, y1, x2, y2, cor, largura) {
    var g = el("g", null, pai);
    var ang = Math.atan2(y2 - y1, x2 - x1), tam = 5 + largura * 1.6;
    var bx = x2 - Math.cos(ang) * tam, by = y2 - Math.sin(ang) * tam;
    el("line", { x1: n1(x1), y1: n1(y1), x2: n1(bx), y2: n1(by), stroke: cor, "stroke-width": largura, "stroke-linecap": "round" }, g);
    var px = Math.cos(ang + Math.PI / 2) * tam * 0.55, py = Math.sin(ang + Math.PI / 2) * tam * 0.55;
    el("path", { d: "M" + n1(x2) + " " + n1(y2) + "L" + n1(bx + px) + " " + n1(by + py) + "L" + n1(bx - px) + " " + n1(by - py) + "Z", fill: cor }, g);
    return g;
  }
  function hachura(svg) {
    var id = novoId("srhach");
    var defs = svg.querySelector("defs") || el("defs", null, svg);
    var p = el("pattern", { id: id, width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: TINTA, "stroke-width": 1.2, opacity: 0.45 }, p);
    return "url(#" + id + ")";
  }

  // Monta a moldura de um simulador e devolve as peças
  function moldura(painel, cfg) {
    var raiz = document.createElement("div");
    raiz.className = "sr-sim sr-" + cfg.id.replace(".", "-");
    var intro = document.createElement("p");
    intro.className = "sr-intro";
    intro.innerHTML = cfg.intro;
    raiz.appendChild(intro);
    var palco = document.createElement("div");
    palco.className = "sv-palco sr-palco";
    palco.setAttribute("aria-hidden", "true");
    palco.style.aspectRatio = (cfg.larg || 600) + " / " + (cfg.alt || 260);
    var svg = el("svg", { class: "sv-cena", viewBox: "0 0 " + (cfg.larg || 600) + " " + (cfg.alt || 260), focusable: "false" }, palco);
    el("defs", null, svg);
    raiz.appendChild(palco);
    var legenda = document.createElement("p");
    legenda.className = "sv-legenda";
    legenda.setAttribute("aria-hidden", "true");
    legenda.innerHTML = "<b>Prancha " + cfg.prancha[0] + "</b> " + cfg.prancha[1];
    raiz.appendChild(legenda);
    var mostrador = document.createElement("div");
    mostrador.className = "sr-mostrador";
    mostrador.hidden = true;
    raiz.appendChild(mostrador);
    var controles = document.createElement("div");
    controles.className = "sr-controles";
    raiz.appendChild(controles);
    var veredito = document.createElement("p");
    veredito.className = "sr-veredito";
    veredito.setAttribute("role", "status");
    raiz.appendChild(veredito);
    var missao = document.createElement("p");
    missao.className = "sr-missao";
    missao.innerHTML = '<span class="sr-missao-icone" aria-hidden="true">🎯</span> <b>Missão do painel:</b> ' + cfg.missao;
    raiz.appendChild(missao);
    if (cfg.nota) {
      var nota = document.createElement("p");
      nota.className = "sr-nota";
      nota.innerHTML = cfg.nota;
      raiz.appendChild(nota);
    }
    painel.appendChild(raiz);
    return { raiz: raiz, svg: svg, controles: controles, veredito: veredito, missao: missao, mostrador: mostrador };
  }

  // Slider com rótulo, número visível e valor falado
  function slider(m, cfg) {
    var caixa = document.createElement("label");
    caixa.className = "sr-slider";
    var linha = document.createElement("span");
    linha.className = "sr-slider-rotulo";
    linha.innerHTML = cfg.rotulo + ': <b class="sr-valor"></b>';
    caixa.appendChild(linha);
    var input = document.createElement("input");
    input.type = "range";
    input.id = cfg.id;
    input.min = cfg.min; input.max = cfg.max; input.step = cfg.passo || 1; input.value = cfg.valor;
    input.setAttribute("aria-label", cfg.nome || cfg.rotulo);
    caixa.appendChild(input);
    m.controles.appendChild(caixa);
    var valor = linha.querySelector(".sr-valor");
    function mostrar() {
      var t = cfg.texto(Number(input.value));
      valor.textContent = t;
      input.setAttribute("aria-valuetext", t);
    }
    input.addEventListener("input", mostrar);
    mostrar();
    return input;
  }
  // Botão liga/desliga (aria-pressed)
  function chave(m, cfg) {
    var b = document.createElement("button");
    b.type = "button";
    b.id = cfg.id;
    b.className = "sr-chave";
    b.setAttribute("aria-pressed", cfg.ligado ? "true" : "false");
    b.innerHTML = '<span class="sr-chave-luz" aria-hidden="true"></span>' + cfg.rotulo;
    b.addEventListener("click", function () {
      b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
    });
    m.controles.appendChild(b);
    return { el: b, ligado: function () { return b.getAttribute("aria-pressed") === "true"; } };
  }
  // Mostrador em HTML (legível no celular, onde o desenho encolhe): linhas [rótulo, valor] ou HTML pronto
  function mostrar(m, linhas) {
    m.mostrador.hidden = false;
    var html = linhas.map(function (l) {
      return typeof l === "string" ? '<span class="sr-mostrador-nota">' + l + "</span>"
        : '<span class="sr-mostrador-linha">' + l[0] + ": <b>" + l[1] + "</b></span>";
    }).join("");
    if (m.mostrador.innerHTML !== html) m.mostrador.innerHTML = html;
  }
  // Grupo de botões em que só um fica escolhido (vidro/aço, puxar/esmagar)
  function escolha(m, cfg) {
    var grupo = document.createElement("div");
    grupo.className = "sr-escolha";
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", cfg.nome);
    var rot = document.createElement("span");
    rot.className = "sr-escolha-rotulo";
    rot.textContent = cfg.nome + ":";
    grupo.appendChild(rot);
    var atual = cfg.valor;
    var botoes = cfg.opcoes.map(function (op) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = cfg.id + "-" + op[0];
      b.className = "sr-opcao";
      b.textContent = op[1];
      b.setAttribute("aria-pressed", op[0] === atual ? "true" : "false");
      b.addEventListener("click", function () {
        atual = op[0];
        botoes.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
      grupo.appendChild(b);
      return b;
    });
    m.controles.appendChild(grupo);
    return { valor: function () { return atual; } };
  }
  function veredito(m, tipo, t) {
    m.veredito.className = "sr-veredito sr-" + tipo;
    if (m.veredito.textContent !== t) m.veredito.textContent = t;
  }
  function cumprir(m, mensagem) {
    if (m.missao.classList.contains("sr-cumprida")) return;
    m.missao.classList.add("sr-cumprida");
    var ok = document.createElement("span");
    ok.className = "sr-missao-ok";
    ok.textContent = " ✓ " + mensagem;
    m.missao.appendChild(ok);
    m.missao.querySelector(".sr-missao-icone").textContent = "🏅";
  }
  function aoMudar(m, fn) {
    var agendado = false;
    function rodar() { agendado = false; try { fn(); } catch (e) { if (typeof console !== "undefined") console.error("Simulador " + m.raiz.className + ":", e); } }
    function agendar() {
      if (agendado) return;
      agendado = true;
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(rodar); else setTimeout(rodar, 16);
    }
    m.raiz.addEventListener("input", agendar);
    m.raiz.addEventListener("click", agendar);
    fn();
  }
  function chao(svg, y, larg) {
    el("rect", { x: 0, y: y, width: larg, height: 300, class: "sv-chao" }, svg);
    el("line", { x1: 0, x2: larg, y1: y, y2: y, class: "sv-linha-chao" }, svg);
  }

  // ---------------------------------------------------------------------
  // Registro: cada arquivo de js/simuladores/runas/ chama SIM_RUNAS.registrar
  // com as runas do seu reino, que passam a ter simulador próprio
  // ---------------------------------------------------------------------
  var NOVOS = [];
  function registrar(mapa) {
    Object.keys(mapa).forEach(function (id) { SIMULADORES_POR_RUNA[id] = mapa[id]; NOVOS.push(id); });
  }
  window.SIM_RUNAS = {
    registrar: registrar,
    pecas: { TINTA: TINTA, CIANO: CIANO, VERMELHO: VERMELHO, n1: n1, limitar: limitar, fmt: fmt, el: el, attr: attr, texto: texto, seta: seta, hachura: hachura, moldura: moldura, slider: slider, chave: chave, mostrar: mostrar, escolha: escolha, veredito: veredito, cumprir: cumprir, aoMudar: aoMudar, chao: chao, novoId: novoId },
  };
  window.simuladoresRunas = { NOVOS: NOVOS };
})();
