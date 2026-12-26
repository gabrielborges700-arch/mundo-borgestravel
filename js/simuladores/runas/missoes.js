/*
 * missoes.js — Uma "🎯 Missão do painel" para os dez simuladores mais antigos,
 * que eram só de mexer: 0.3, 0.7, 0.8, 0.9, 1.1, 2.1, 3.4, 4.4, 5.2 e 6.2.
 * Só lê os números que o simulador mostra; nenhum controle nem conta muda.
 * Tirar a linha deste arquivo do index.html desfaz.
 */
(function () {
  "use strict";
  if (typeof depoisDeRodar !== "function") return;

  // olhar(p, m): devolve true quando a missão foi cumprida; m guarda o que já aconteceu
  var MISSOES = {
    "0.3": {
      pede: "com vento de 100 km/h ou mais, deixe o balanço em no máximo ±4 cm.",
      feito: "O balanço caiu, mas o desvio ficou igual: o amortecedor engole o vai e vem, não o empurrão constante.",
      olhar: function (p) { var b = /±([\d.,]+)/.exec(p.txt("#leitura-desvio")); return p.num("#slider-vento") >= 100 && b && numero(b[1]) <= 4; }
    },
    "0.7": {
      pede: "primeiro, faça as forças somarem zero com a viga ainda girando. Depois, deixe tudo em equilíbrio.",
      meio: "Metade feita: soma zero e mesmo assim gira. Agora pare a viga.",
      feito: "Para ficar parada, a viga precisa das duas contas: forças somando zero e momentos somando zero.",
      olhar: function (p, m) {
        var t = p.txt("#resultado-equilibrio");
        if (/viga gira/.test(t)) m.meio = true;
        return m.meio && /EQUILÍBRIO PERFEITO/.test(t);
      }
    },
    "0.8": {
      pede: "monte o arco inteiro, até a pedra de fecho.",
      feito: "Só agora a armação de madeira pode sair: antes da pedra de fecho, um lado não tem o outro para se apoiar.",
      olhar: function (p) { var b = p.todos("#botoes-pedras button"); return b.length > 0 && b.every(function (x) { return x.getAttribute("aria-pressed") === "true"; }); }
    },
    "0.9": {
      pede: "aumente a força até 80 kN ou mais, olhe o desenho e responda: se esta viga fosse de concreto, em que lugar o aço faria mais falta?",
      feito: "Isso: embaixo a viga é esticada, e o concreto quase não aguenta puxão. O aço vai onde a peça estica.",
      respostas: [
        ["No alto", "No alto ela é esmagada, e disso o concreto dá conta. Procure onde ela estica."],
        ["No meio da altura", "No meio passa a linha neutra, que nem encurta nem estica. Procure onde ela estica."],
        ["Embaixo", ""]
      ],
      cedo: "Antes de responder, leve a força a 80 kN e veja a viga trabalhar.",
      olhar: function (p, m) { return m.certa === true; },
      pode: function (p) { return p.num("#slider-forca") >= 80; }
    },
    "1.1": {
      pede: "sustente 60 tf ou mais e ainda com folga.",
      feito: "Aguentar não basta: o projeto guarda uma sobra para o que ninguém previu.",
      olhar: function (p) { var c = numero(p.txt("#valor-carga")), r = numero(p.txt("#valor-max")); return c >= 60 && c <= r * 0.6; }
    },
    "2.1": {
      pede: "ache a menor e a maior medida que ainda passam no limite combinado.",
      meio: "Uma ponta achada. Agora procure a outra.",
      feito: "De 74 a 76 mm, tudo passa. Quem projeta escreve isso assim: 75 ± 1 mm.",
      olhar: function (p, m) { var v = numero(p.txt("#valor-medicao")); if (v === 74) m.menor = true; if (v === 76) m.maior = true; m.meio = m.menor || m.maior; return m.menor && m.maior; }
    },
    "3.4": {
      pede: "chegue a exatamente 60 kN de dois jeitos diferentes.",
      meio: "Um jeito achado. Agora mude a rigidez e chegue aos mesmos 60 kN.",
      feito: "Mesma força, cabos diferentes: o mais rígido estica menos para puxar igual.",
      olhar: function (p, m) {
        m.jeitos = m.jeitos || {};
        if (numero(p.txt("#valor-forca")) === 60) m.jeitos[p.txt("#valor-rigidez")] = 1;
        var n = Object.keys(m.jeitos).length; m.meio = n === 1; return n >= 2;
      }
    },
    "4.4": {
      pede: "faça a barra romper por cansaço. Depois mude a força do vaivém e aplique 30 ciclos sem ela romper.",
      meio: "Rompeu. Agora ache um vaivém que ela aguente 30 vezes ou mais.",
      feito: "Não foi mais resistência, foi menos tensão em cada ciclo. É assim que se projeta contra a fadiga.",
      olhar: function (p, m) {
        var c = numero(p.txt("#valor-ciclos")), t = p.txt("#valor-limite"), vida = t === "∞" ? Infinity : numero(t);
        if (c > 0 && c >= vida) m.meio = true;
        return m.meio && c >= 30 && c < vida;
      }
    },
    "5.2": {
      pede: "a viga começou com 4 m, 20 kN e momento de 20 kN·m. Leve o vão a 8 m sem passar desse momento.",
      feito: "O dobro do vão só deixou metade da carga. Vão grande custa caro: por isso as pontes longas mudam de forma.",
      olhar: function (p) { var l = p.num("#slider-vao"), q = p.num("#slider-carga-p"); return l >= 8 && l * q / 4 <= 20; }
    },
    "6.2": {
      pede: "dê à beleza o maior número de pontos que a cidade aguenta sem ficar perigosa.",
      feito: "30 é o mínimo de segurança deste jogo. A beleza usa o que sobra depois dele, nunca antes.",
      olhar: function (p) { return numero(p.txt("#valor-seguranca")) === 30; }
    }
  };

  function numero(t) { return parseFloat(String(t).replace(/[^\d.,-]/g, "").replace(",", ".")); }
  function el(tag, classe, texto) { var e = document.createElement(tag); if (classe) e.className = classe; if (texto) e.textContent = texto; return e; }

  function pendurar(painel, runaId) {
    var M = MISSOES[runaId], corpo = painel && painel.querySelector(":scope > div");
    if (!M || !corpo || painel.querySelector(".sr-missao")) return;
    var p = {
      txt: function (s) { var e = painel.querySelector(s); return e ? e.textContent.trim() : ""; },
      num: function (s) { var e = painel.querySelector(s); return e ? Number(e.value) : NaN; },
      todos: function (s) { return Array.prototype.slice.call(painel.querySelectorAll(s)); }
    };
    var m = {}, pronta = false;
    var caixa = el("div", "sr-missao sr-missao-antiga"), icone = el("span", "sr-missao-icone", "🎯");
    icone.setAttribute("aria-hidden", "true");
    caixa.append(icone, " ", el("b", null, "Missão do painel:"), " " + M.pede);
    var fala = el("span", "sr-missao-ok"); fala.setAttribute("role", "status"); fala.hidden = true;

    if (M.respostas) {
      var linha = el("span", "sr-missao-respostas");
      M.respostas.forEach(function (r) {
        var b = el("button", null, r[0]); b.type = "button";
        b.addEventListener("click", function () {
          if (pronta) return;
          if (!M.pode(p)) dizer(M.cedo); else if (r[1]) dizer(r[1]); else { m.certa = true; b.classList.add("sr-certa"); }
        });
        linha.appendChild(b);
      });
      caixa.appendChild(linha);
    }
    caixa.appendChild(fala);
    corpo.appendChild(caixa);

    function dizer(t) { fala.hidden = false; fala.textContent = t; }
    function conferir() {
      if (pronta) return;
      var ok = false;
      try { ok = !!M.olhar(p, m); } catch (e) {}
      if (ok) {
        pronta = true; icone.textContent = "🏅"; caixa.classList.add("sr-cumprida"); dizer("✓ " + M.feito);
      } else if (m.meio && M.meio) dizer(M.meio);
    }
    // os botões e barras do simulador respondem antes; aqui o número já é o novo
    // (o arco só marca a pedra um instante depois do toque: e celular lento atrasa o placar: por isso as outras olhadas)
    ["input", "click"].forEach(function (t) { painel.addEventListener(t, function () { conferir(); [80, 300, 900].forEach(function (d) { setTimeout(conferir, d); }); }); });
  }

  depoisDeRodar("criarPainelSimulacao", function (painel, runaId) { try { pendurar(painel, runaId); } catch (e) {} });
})();
