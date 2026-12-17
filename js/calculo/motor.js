/**
 * motor.js — O MOTOR DAS RUNAS DE CÁLCULO (plano de 17/12/2026)
 *
 * As runas de cálculo ensinam COMO SE CALCULA o que as outras runas só
 * explicam. São 12, em 6 etapas; cada etapa mora num arquivo próprio
 * (js/calculo/etapa-1.js ... etapa-6.js) e entrega aqui as suas runas:
 *
 *     runasCalculo.registrar({ etapa: 1, runas: [ { id, reino, titulo,
 *       card, faculdade, leiaAntes, calculadora, grimorio }, ... ] });
 *
 * O QUE ESTE ARQUIVO FAZ POR ELAS
 *  1. põe a runa no FIM da lista do reino (reinosDados) e o texto dela em
 *     dadosEspecificosCards: mapa, contador, Diário, Álbum, julgamentos,
 *     conquistas e testes passam a enxergá-la sozinhos;
 *  2. registra a calculadora em SIMULADORES_POR_RUNA: ela vira a página
 *     "Simulador" do livro, com XP, polimento e testes de sempre;
 *  3. põe as perguntas no Grimório do Mago (o grimorio.js monta o índice
 *     quando carrega: por isso as etapas carregam ANTES dele);
 *  4. abre no topo da runa a ficha "Na faculdade" + "Leia antes";
 *  5. marca o cartão da runa na lista do reino com o selo "cálculo".
 *
 * PEÇAS DAS CALCULADORAS (o 2º argumento da função calculadora)
 *  As mesmas do simuladores-runas.js (window.SIM_RUNAS.pecas: moldura,
 *  slider, escolha, chave, mostrar, veredito, cumprir, aoMudar, el, texto,
 *  seta...), mais:
 *   cores            { TINTA, CIANO, VERMELHO }, as tintas dos desenhos;
 *   passos(m)        o PASSO A PASSO: a conta resolvida com os números que
 *                    o jogador escolheu, e que muda junto com os controles;
 *   num(v, casas)    número no jeito brasileiro (1.234,5), nunca "NaN";
 *   sig(v, alg)      número com poucos algarismos significativos;
 *   n, s3, curto, par  os mesmos, com o sinal de menos de verdade (−20);
 *   d1(v)            coordenada de desenho com 1 casa;
 *   cota(g, ...)     linha de cota; apoio(g, x, y, rolete) apoio de viga.
 *
 * MAPA DO ARQUIVO (procure pelos títulos "// ---------- ... ----------"):
 *   Números                    num, sig e os formatos com o menos de verdade
 *   O passo a passo            a caixa "A conta, passo a passo"
 *   As peças das calculadoras  as do SIM_RUNAS + as daqui, juntas uma vez só
 *   Registro                   reino, texto, calculadora e perguntas do Mago
 *   A ficha no topo da runa    "Na faculdade" + "Leia antes"
 *   O selo nos cartões         o selo "cálculo" na lista do reino
 *   Avisos e o que fica à mostra
 *
 * Carregar DEPOIS do grimorio-dados.js e do simuladores-runas.js, e ANTES
 * do grimorio.js e do livro.js. CSS: estilos/calculo.css.
 * Tirar a linha de uma etapa no index.html desfaz só aquela etapa.
 *
 * PARA TESTES: runasCalculo.ids (as runas registradas, na ordem).
 */
var runasCalculo = (function () {
  "use strict";

  var ids = [];       // runas de cálculo registradas, na ordem
  var fichas = {};    // id -> { faculdade, leiaAntes }
  var etapas = [];    // números das etapas que carregaram

  // ---------- Números ----------

  // Número no jeito brasileiro (1.234,5), pelo numeroBR do kit comum.
  // Valor estranho vira "—": a tela nunca mostra NaN nem Infinity.
  function num(v, casas) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    casas = casas || 0;
    var t = Math.abs(v) < 0.5 * Math.pow(10, -casas) ? 0 : v; // sem "-0"
    return numeroBR(t, casas);
  }
  // Com "alg" algarismos significativos: 0,00123 · 1,23 · 1.230
  function sig(v, alg) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    if (v === 0) return "0";
    alg = alg || 3;
    var casas = alg - 1 - Math.floor(Math.log10(Math.abs(v)));
    return num(v, Math.max(0, Math.min(6, casas)));
  }

  // Com o sinal de menos de verdade (−20, e não -20)
  function nm(v, casas) { return num(v, casas).replace(/^-/, "\u2212"); }
  function s3(v) { return sig(v, 3).replace(/^-/, "\u2212"); }
  // Até 2 casas, sem zeros sobrando: 2 · 2,5 · 0,75
  function curto(v) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    for (var c = 0; c < 2; c++) if (Math.abs(v * Math.pow(10, c) - Math.round(v * Math.pow(10, c))) < 1e-9) return nm(v, c);
    return nm(v, 2);
  }
  // Negativo entre parênteses, para caber numa conta: 60 + (−20)
  function par(v) { return v < 0 ? "(" + curto(v) + ")" : curto(v); }
  // Coordenada de desenho com 1 casa (SVG mais curto): o arredondar1 do kit
  var d1 = arredondar1;

  // ---------- O passo a passo ----------
  // Vai dentro da calculadora, antes do veredito:
  //   passos(m).mostrar([ { t: "o que se faz", c: "a conta com os números" }, ... ])
  // Um item pode ser só um texto. Itens vazios (null, false) são pulados, para
  // a calculadora poder escrever passos que só existem em alguns casos.
  function passos(m, titulo) {
    var caixa = criarElemento("div", "rc-passos");
    var cab = criarElemento("p", "rc-passos-titulo");
    cab.innerHTML = '<span aria-hidden="true">🧮</span> <b>' + (titulo || "A conta, passo a passo") + "</b>";
    caixa.appendChild(cab);
    var lista = criarElemento("ol", "rc-passos-lista");
    caixa.appendChild(lista);
    m.raiz.insertBefore(caixa, m.veredito);
    return {
      caixa: caixa,
      mostrar: function (itens) {
        var html = itens.filter(Boolean).map(passoHTML).join("");
        if (lista.innerHTML !== html) lista.innerHTML = html; // não mexe no que não mudou
      },
    };
  }
  // Um passo da lista: o texto ("o que se faz") e a conta, em linhas separadas
  function passoHTML(it) {
    if (typeof it === "string") return "<li>" + it + "</li>";
    return "<li>" + (it.t ? '<span class="rc-passo-texto">' + it.t + "</span>" : "") +
      (it.c ? '<span class="rc-conta">' + it.c + "</span>" : "") + "</li>";
  }

  // ---------- As peças das calculadoras ----------
  // As do simuladores-runas.js (SIM_RUNAS.pecas) + as daqui, juntas uma vez só.
  var pecasProntas = null;
  function pecas() {
    if (pecasProntas) return pecasProntas;
    var base = window.SIM_RUNAS && window.SIM_RUNAS.pecas;
    if (!base) return null;
    pecasProntas = Object.assign({}, base, {
      cores: { TINTA: base.TINTA, CIANO: base.CIANO, VERMELHO: base.VERMELHO },
      passos: passos, num: num, sig: sig, n: nm, s3: s3, curto: curto, par: par, d1: d1,
      cota: cota, apoio: apoio,
    });
    return pecasProntas;
  }
  // Linha de cota com tracinhos nas pontas (horizontal ou vertical)
  function cota(g, x1, y1, x2, y2) {
    criarSVG("line", { x1: x1, y1: y1, x2: x2, y2: y2, class: "sv-cota" }, g);
    if (y1 === y2) {
      criarSVG("line", { x1: x1, y1: y1 - 5, x2: x1, y2: y1 + 5, class: "sv-cota" }, g);
      criarSVG("line", { x1: x2, y1: y2 - 5, x2: x2, y2: y2 + 5, class: "sv-cota" }, g);
    } else {
      criarSVG("line", { x1: x1 - 5, y1: y1, x2: x1 + 5, y2: y1, class: "sv-cota" }, g);
      criarSVG("line", { x1: x2 - 5, y1: y2, x2: x2 + 5, y2: y2, class: "sv-cota" }, g);
    }
  }
  // Apoio de viga: triângulo (do y ao y + 18), com rolinhos se for o apoio
  // que desliza (centro em y + 22: o fundo fica em y + 25,2)
  function apoio(g, x, y, rolete) {
    criarSVG("path", { d: "M" + x + " " + y + "l-11 18h22z", class: "sv-apoio-claro" }, g);
    if (rolete) {
      criarSVG("circle", { cx: x - 6, cy: y + 22, r: 3.2, class: "sv-apoio-claro" }, g);
      criarSVG("circle", { cx: x + 6, cy: y + 22, r: 3.2, class: "sv-apoio-claro" }, g);
    }
  }

  function montarCalculadora(painel, r) {
    var p = pecas();
    if (!p) {
      painel.appendChild(criarElemento("p", "sr-intro", "A calculadora desta runa precisa do arquivo dos simuladores (simuladores-runas.js)."));
      return;
    }
    r.calculadora(painel, p);
  }

  // ---------- Registro ----------
  // registrar recebe uma etapa inteira; cada runa passa pelas 4 partes de
  // registrarRuna. Um erro numa runa não impede as outras.
  function registrar(etapa) {
    if (!etapa || !etapa.runas) return;
    if (etapas.indexOf(etapa.etapa) < 0) etapas.push(etapa.etapa);
    etapa.runas.forEach(function (r) {
      try { registrarRuna(r); }
      catch (e) { if (window.console) console.error("Runa de cálculo " + (r && r.id) + ":", e); }
    });
  }

  function registrarRuna(r) {
    if (typeof reinosDados === "undefined" || typeof dadosEspecificosCards === "undefined") return;
    if (!porNoReino(r)) return;
    dadosEspecificosCards[r.id] = Object.assign({ title: r.titulo }, r.card);
    if (ids.indexOf(r.id) < 0) ids.push(r.id);
    fichas[r.id] = { faculdade: r.faculdade || "", leiaAntes: r.leiaAntes || [] };
    registrarCalculadora(r);
    registrarPerguntas(r);
  }

  // 1. A runa entra no fim da lista do seu reino (uma vez só)
  function porNoReino(r) {
    var reino = reinosDados.find(function (b) { return b.id === r.reino; });
    if (!reino) {
      if (window.console) console.warn("Runa de cálculo " + r.id + ": não achei o reino " + r.reino);
      return false;
    }
    if (!reino.subtemas.some(function (s) { return s.id === r.id; })) {
      reino.subtemas.push({ id: r.id, title: r.titulo });
    }
    return true;
  }

  // 2. A calculadora vira a página "Simulador" do livro da runa
  function registrarCalculadora(r) {
    if (typeof r.calculadora !== "function" || typeof SIMULADORES_POR_RUNA === "undefined") return;
    SIMULADORES_POR_RUNA[r.id] = function (painel) { montarCalculadora(painel, r); };
  }

  // 3. As perguntas entram no Grimório do Mago, se ele ainda não montou o índice
  function registrarPerguntas(r) {
    if (!r.grimorio || typeof GRIMORIO_DADOS === "undefined") return;
    if (window.grimorioMago) {
      if (window.console) console.warn("Runa de cálculo " + r.id + ": o Grimório já montou o índice (carregue as etapas antes do grimorio.js)");
      return;
    }
    r.grimorio.forEach(function (linha) { GRIMORIO_DADOS.push(linha); });
  }

  // ---------- A ficha no topo da runa ----------
  // "Na faculdade" + "Leia antes". Entra logo depois do subtítulo, na página
  // História do livro (o livro.js etiqueta as páginas depois deste aviso: ele
  // carrega mais tarde). Roteiro: fichaSelo, fichaFaculdade, fichaLeiaAntes.
  function inserirFicha(runaId) {
    var f = fichas[runaId];
    if (!f) return;
    var painel = document.querySelector("#modal-overlay .painel-leitura");
    if (!painel || painel.querySelector(".rc-ficha")) return;
    var h2 = painel.querySelector(":scope > h2");
    var subtitulo = h2 && h2.nextElementSibling;
    if (!subtitulo || subtitulo.tagName !== "P") return;

    var ficha = criarElemento("div", "rc-ficha");
    ficha.setAttribute("role", "note");
    ficha.setAttribute("aria-label", "Ficha da runa de cálculo");
    ficha.appendChild(fichaSelo());
    if (f.faculdade) ficha.appendChild(fichaFaculdade(f.faculdade));
    var antes = f.leiaAntes.filter(function (id) { return dadosEspecificosCards[id]; });
    if (antes.length) ficha.appendChild(fichaLeiaAntes(antes));
    subtitulo.insertAdjacentElement("afterend", ficha);
  }

  // O aviso de que esta runa tem conta e calculadora
  function fichaSelo() {
    var selo = criarElemento("p", "rc-ficha-selo");
    selo.innerHTML = '<span aria-hidden="true">📐</span> Runa de cálculo: aqui você aprende a fazer a conta, com uma calculadora na página Simulador.';
    return selo;
  }

  // Em que matérias da faculdade este assunto aparece
  function fichaFaculdade(texto) {
    var fac = criarElemento("p", "rc-ficha-linha");
    fac.innerHTML = '<b><span aria-hidden="true">🎓</span> Na faculdade:</b> ' + texto;
    return fac;
  }

  // Um botão para cada runa que ajuda a entender esta
  function fichaLeiaAntes(antes) {
    var linha = criarElemento("p", "rc-ficha-linha");
    linha.innerHTML = '<b><span aria-hidden="true">🔗</span> Leia antes:</b> ';
    antes.forEach(function (id) {
      var b = criarElemento("button", "rc-leia", nomeSemIcone(id));
      b.type = "button";
      b.setAttribute("aria-label", "Abrir a runa " + nomeSemIcone(id));
      b.addEventListener("click", function () {
        if (typeof abrirModalRuna === "function") abrirModalRuna(id);
      });
      linha.appendChild(b);
    });
    return linha;
  }

  // "🧱 1.1 — Casas de Alvenaria" vira "1.1 Casas de Alvenaria"
  function nomeSemIcone(id) {
    var t = String((dadosEspecificosCards[id] && dadosEspecificosCards[id].title) || id);
    return t.replace(/^\S+\s*/, "").replace(/\s*—\s*/, " ");
  }

  // ---------- O selo nos cartões ----------
  // O selo "cálculo" no cartão da runa, na lista do reino
  function marcarCartoes() {
    if (!ids.length) return;
    document.querySelectorAll(".espada-card .runa-numero").forEach(function (n) {
      var id = n.textContent.trim();
      if (ids.indexOf(id) < 0) return;
      var card = n.closest(".espada-card");
      if (!card || card.querySelector(".rc-selo")) return;
      card.classList.add("rc-card");
      var selo = criarElemento("span", "rc-selo", "cálculo");
      selo.title = "Runa de cálculo: com calculadora e conta passo a passo";
      n.insertAdjacentElement("afterend", selo);
    });
  }

  // ---------- Avisos e o que fica à mostra ----------
  if (typeof depoisDeRodar === "function") {
    depoisDeRodar("abrirModalRuna", function (resultado, runaId) {
      try { inserirFicha(String(runaId)); }
      catch (e) { if (window.console) console.error("Ficha da runa de cálculo:", e); }
    });
    depoisDeRodar("renderizarListaBlocos", function () { marcarCartoes(); });
  }

  return {
    ids: ids,
    etapas: etapas,
    registrar: registrar,
    pecas: pecas,
    num: num,
    sig: sig,
    // os mesmos formatos, para usar fora das calculadoras (textos das etapas)
    formato: { n: nm, s3: s3, curto: curto, par: par, d1: d1 },
  };
})();
