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
 *  As mesmas do simuladores-runas.js (moldura, slider, escolha, chave,
 *  mostrar, veredito, cumprir, aoMudar, el, texto, seta...), mais:
 *   passos(m)        o PASSO A PASSO: a conta resolvida com os números que
 *                    o jogador escolheu, e que muda junto com os controles;
 *   num(v, casas)    número no jeito brasileiro (1.234,5), nunca "NaN";
 *   sig(v, alg)      número com poucos algarismos significativos;
 *   n, s3, curto, par  os mesmos, com o sinal de menos de verdade (−20);
 *   cota(g, ...)     linha de cota; apoio(g, x, y, rolete) apoio de viga.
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

  // ---------------------------------------------------------------------
  // Números
  // ---------------------------------------------------------------------
  // Número no jeito brasileiro (1.234,5). Valor estranho vira "—": a tela
  // nunca mostra NaN nem Infinity.
  function num(v, casas) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    casas = casas || 0;
    var t = Math.abs(v) < 0.5 * Math.pow(10, -casas) ? 0 : v; // sem "-0"
    try {
      return t.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
    } catch (e) {
      return t.toFixed(casas).replace(".", ",");
    }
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
  // Coordenada de desenho com 1 casa (SVG mais curto)
  function d1(v) { return Math.round(v * 10) / 10; }

  // ---------------------------------------------------------------------
  // O passo a passo (vai dentro da calculadora, antes do veredito)
  // ---------------------------------------------------------------------
  // passos(m).mostrar([ { t: "o que se faz", c: "a conta com os números" }, ... ])
  function passos(m, titulo) {
    var caixa = document.createElement("div");
    caixa.className = "rc-passos";
    var cab = document.createElement("p");
    cab.className = "rc-passos-titulo";
    cab.innerHTML = '<span aria-hidden="true">🧮</span> <b>' + (titulo || "A conta, passo a passo") + "</b>";
    caixa.appendChild(cab);
    var lista = document.createElement("ol");
    lista.className = "rc-passos-lista";
    caixa.appendChild(lista);
    m.raiz.insertBefore(caixa, m.veredito);
    return {
      caixa: caixa,
      mostrar: function (itens) {
        var html = itens.filter(Boolean).map(function (it) {
          if (typeof it === "string") return "<li>" + it + "</li>";
          return "<li>" + (it.t ? '<span class="rc-passo-texto">' + it.t + "</span>" : "") +
            (it.c ? '<span class="rc-conta">' + it.c + "</span>" : "") + "</li>";
        }).join("");
        if (lista.innerHTML !== html) lista.innerHTML = html;
      },
    };
  }

  // As peças juntas: as do simuladores-runas.js + as daqui (montadas 1 vez)
  var pecasProntas = null;
  function pecas() {
    if (pecasProntas) return pecasProntas;
    var base = window.SIM_RUNAS && window.SIM_RUNAS.pecas;
    if (!base) return null;
    var el = base.el;
    pecasProntas = Object.assign({}, base, {
      cores: { TINTA: base.TINTA, CIANO: base.CIANO, VERMELHO: base.VERMELHO },
      passos: passos, num: num, sig: sig, n: nm, s3: s3, curto: curto, par: par, d1: d1,
      // linha de cota com tracinhos nas pontas (horizontal ou vertical)
      cota: function (g, x1, y1, x2, y2) {
        el("line", { x1: x1, y1: y1, x2: x2, y2: y2, class: "sv-cota" }, g);
        if (y1 === y2) {
          el("line", { x1: x1, y1: y1 - 5, x2: x1, y2: y1 + 5, class: "sv-cota" }, g);
          el("line", { x1: x2, y1: y2 - 5, x2: x2, y2: y2 + 5, class: "sv-cota" }, g);
        } else {
          el("line", { x1: x1 - 5, y1: y1, x2: x1 + 5, y2: y1, class: "sv-cota" }, g);
          el("line", { x1: x2 - 5, y1: y2, x2: x2 + 5, y2: y2, class: "sv-cota" }, g);
        }
      },
      // apoio de viga: triângulo, com rolinhos se for o apoio que desliza
      apoio: function (g, x, y, rolete) {
        el("path", { d: "M" + x + " " + y + "l-11 18h22z", class: "sv-apoio-claro" }, g);
        if (rolete) {
          el("circle", { cx: x - 6, cy: y + 22, r: 3.2, class: "sv-apoio-claro" }, g);
          el("circle", { cx: x + 6, cy: y + 22, r: 3.2, class: "sv-apoio-claro" }, g);
        }
      },
    });
    return pecasProntas;
  }

  function montarCalculadora(painel, r) {
    var p = pecas();
    if (!p) {
      var aviso = document.createElement("p");
      aviso.className = "sr-intro";
      aviso.textContent = "A calculadora desta runa precisa do arquivo dos simuladores (simuladores-runas.js).";
      painel.appendChild(aviso);
      return;
    }
    r.calculadora(painel, p);
  }

  // ---------------------------------------------------------------------
  // Registro
  // ---------------------------------------------------------------------
  function registrarRuna(r) {
    if (typeof reinosDados === "undefined" || typeof dadosEspecificosCards === "undefined") return;
    var reino = reinosDados.find(function (b) { return b.id === r.reino; });
    if (!reino) {
      if (window.console) console.warn("Runa de cálculo " + r.id + ": não achei o reino " + r.reino);
      return;
    }
    if (!reino.subtemas.some(function (s) { return s.id === r.id; })) {
      reino.subtemas.push({ id: r.id, title: r.titulo });
    }
    dadosEspecificosCards[r.id] = Object.assign({ title: r.titulo }, r.card);
    if (ids.indexOf(r.id) < 0) ids.push(r.id);
    fichas[r.id] = { faculdade: r.faculdade || "", leiaAntes: r.leiaAntes || [] };

    if (typeof r.calculadora === "function" && typeof SIMULADORES_POR_RUNA !== "undefined") {
      SIMULADORES_POR_RUNA[r.id] = function (painel) { montarCalculadora(painel, r); };
    }
    if (r.grimorio && typeof GRIMORIO_DADOS !== "undefined") {
      if (window.grimorioMago) {
        if (window.console) console.warn("Runa de cálculo " + r.id + ": o Grimório já montou o índice (carregue as etapas antes do grimorio.js)");
      } else {
        r.grimorio.forEach(function (linha) { GRIMORIO_DADOS.push(linha); });
      }
    }
  }

  function registrar(etapa) {
    if (!etapa || !etapa.runas) return;
    if (etapas.indexOf(etapa.etapa) < 0) etapas.push(etapa.etapa);
    etapa.runas.forEach(function (r) {
      try { registrarRuna(r); }
      catch (e) { if (window.console) console.error("Runa de cálculo " + (r && r.id) + ":", e); }
    });
  }

  // ---------------------------------------------------------------------
  // A ficha no topo da runa: "Na faculdade" + "Leia antes"
  // ---------------------------------------------------------------------
  // Entra logo depois do subtítulo, na página História do livro (o livro.js
  // etiqueta as páginas depois deste aviso: ele carrega mais tarde).
  function nomeSemIcone(id) {
    var t = String((dadosEspecificosCards[id] && dadosEspecificosCards[id].title) || id);
    return t.replace(/^\S+\s*/, "").replace(/\s*—\s*/, " ");
  }

  function inserirFicha(runaId) {
    var f = fichas[runaId];
    if (!f) return;
    var painel = document.querySelector("#modal-overlay .painel-leitura");
    if (!painel || painel.querySelector(".rc-ficha")) return;
    var h2 = painel.querySelector(":scope > h2");
    var subtitulo = h2 && h2.nextElementSibling;
    if (!subtitulo || subtitulo.tagName !== "P") return;

    var ficha = document.createElement("div");
    ficha.className = "rc-ficha";
    ficha.setAttribute("role", "note");
    ficha.setAttribute("aria-label", "Ficha da runa de cálculo");

    var selo = document.createElement("p");
    selo.className = "rc-ficha-selo";
    selo.innerHTML = '<span aria-hidden="true">📐</span> Runa de cálculo: aqui você aprende a fazer a conta, com uma calculadora na página Simulador.';
    ficha.appendChild(selo);

    if (f.faculdade) {
      var fac = document.createElement("p");
      fac.className = "rc-ficha-linha";
      fac.innerHTML = '<b><span aria-hidden="true">🎓</span> Na faculdade:</b> ' + f.faculdade;
      ficha.appendChild(fac);
    }

    var antes = f.leiaAntes.filter(function (id) { return dadosEspecificosCards[id]; });
    if (antes.length) {
      var linha = document.createElement("p");
      linha.className = "rc-ficha-linha";
      linha.innerHTML = '<b><span aria-hidden="true">🔗</span> Leia antes:</b> ';
      antes.forEach(function (id) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "rc-leia";
        b.textContent = nomeSemIcone(id);
        b.setAttribute("aria-label", "Abrir a runa " + nomeSemIcone(id));
        b.addEventListener("click", function () {
          if (typeof abrirModalRuna === "function") abrirModalRuna(id);
        });
        linha.appendChild(b);
      });
      ficha.appendChild(linha);
    }

    subtitulo.insertAdjacentElement("afterend", ficha);
  }

  // O selo "cálculo" no cartão da runa, na lista do reino
  function marcarCartoes() {
    if (!ids.length) return;
    document.querySelectorAll(".espada-card .runa-numero").forEach(function (n) {
      var id = n.textContent.trim();
      if (ids.indexOf(id) < 0) return;
      var card = n.closest(".espada-card");
      if (!card || card.querySelector(".rc-selo")) return;
      card.classList.add("rc-card");
      var selo = document.createElement("span");
      selo.className = "rc-selo";
      selo.textContent = "cálculo";
      selo.title = "Runa de cálculo: com calculadora e conta passo a passo";
      n.insertAdjacentElement("afterend", selo);
    });
  }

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
