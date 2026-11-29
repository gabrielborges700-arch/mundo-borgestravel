/**
 * estradas.js — ESTRADAS COM VIDA (etapa B2 do "Reino Vivo", 29/11/2026)
 * O visual fica em estilos/estradas.css.
 *
 * O QUE ELE FAZ
 *  1. Viajantes: carroças, viajantes a pé e cavaleiros andam pelos trechos
 *     de estrada ACESOS (o trecho que sai de um reino concluído). No
 *     computador, 3 por trecho; no celular (trilha), 2. Com chuva, menos
 *     gente; com tempestade, 1 só e mais devagar; na neblina ficam apagados
 *     (CSS). À noite as lanternas acendem (CSS).
 *  2. Chaminés: cada reino ganha uma chaminé que combina com o desenho
 *     (Vilarejo e Forja já tinham). A fumaça só sai nos reinos VISITADOS
 *     (com pelo menos 1 runa lida); a Ilha amaldiçoada fica sem.
 *  3. Festa: no dia em que um reino é concluído (até a meia-noite), ele
 *     ganha bandeirolas e fogos de artifício em rajadas a cada ~6 s.
 *
 * REGRAS
 *  - Nenhum arquivo antigo é alterado: encadeia aposRenderizarBlocos e
 *    acrescenta peças ao DOM que o mapa-mundo.js já desenhou. Tudo é
 *    aria-hidden. Um erro aqui nunca derruba o mapa.
 *  - Com prefers-reduced-motion os viajantes ficam PARADOS na estrada, a
 *    fumaça para (CSS do mapa-mundo) e os fogos não aparecem.
 *  - Chave nova: borgestravel_estradas { vistos: [ids concluídos já vistos],
 *    festas: { id: "AAAA-MM-DD" } }. Na 1ª visita com esta versão, os reinos
 *    que já estavam concluídos são gravados SEM festa (como o castelo do
 *    horizonte.js).
 *
 * PARA TESTES
 *  ?festa=bloco2 (ou ?festa=todos) na URL liga a festa; e
 *  window.estradasReino: decorar(), festaAtiva(id), definirFesta(id | null),
 *  quantosPorTrecho(), trechosAcesos().
 */
(function () {
  "use strict";
  if (typeof document === "undefined" || typeof reinosDados === "undefined") return;

  var NS = "http://www.w3.org/2000/svg";
  var TINTA = "#3b2412";
  var CHAVE = "borgestravel_estradas";
  var ID_ILHA = typeof ilhaAmaldicoada !== "undefined" ? ilhaAmaldicoada.id : "ilha";
  var ORDEM = reinosDados.map(function (b) { return b.id; });

  function combina(consulta) {
    try { return !!(window.matchMedia && window.matchMedia(consulta).matches); } catch (e) { return false; }
  }
  function movimento() { return !combina("(prefers-reduced-motion: reduce)"); }

  var festaFixa = null; // festa forçada para testes ("todos", um id ou null)
  try {
    var pedido = new URLSearchParams(window.location.search).get("festa");
    if (pedido) festaFixa = pedido;
  } catch (e) { /* navegador antigo */ }

  // ---------------------------------------------------------------------
  // Save (mesmo invólucro do navegacao.js quando existe)
  // ---------------------------------------------------------------------
  function ler() {
    try {
      var bruto = typeof armazenamentoLer === "function" ? armazenamentoLer(CHAVE) : window.localStorage.getItem(CHAVE);
      return bruto ? JSON.parse(bruto) : null;
    } catch (e) { return null; }
  }
  function gravar(estado) {
    try {
      var txt = JSON.stringify(estado);
      if (typeof armazenamentoGravar === "function") armazenamentoGravar(CHAVE, txt);
      else window.localStorage.setItem(CHAVE, txt);
    } catch (e) {}
  }
  function hojeIso() {
    var d = new Date(), m = String(d.getMonth() + 1), dia = String(d.getDate());
    return d.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (dia.length < 2 ? "0" + dia : dia);
  }

  // ---------------------------------------------------------------------
  // Progresso (só lê as funções do app.js)
  // ---------------------------------------------------------------------
  function progresso(id) {
    var bloco = reinosDados.find(function (b) { return b.id === id; });
    if (!bloco || typeof calcularProgressoBloco !== "function") return { completo: false, iniciado: false };
    try { return calcularProgressoBloco(bloco); } catch (e) { return { completo: false, iniciado: false }; }
  }
  function concluidos() { return ORDEM.filter(function (id) { return progresso(id).completo; }); }

  // Reino concluído agora (fora da lista de vistos) ganha festa com a data de hoje
  function atualizarFestas() {
    var feitos = concluidos();
    var estado = ler();
    if (!estado || !Array.isArray(estado.vistos)) {
      gravar({ vistos: feitos, festas: {} }); // 1ª visita: grava sem festa
      return {};
    }
    var festas = estado.festas && typeof estado.festas === "object" ? estado.festas : {};
    var hoje = hojeIso(), mudou = false;
    feitos.forEach(function (id) {
      if (estado.vistos.indexOf(id) < 0) { festas[id] = hoje; mudou = true; }
    });
    // festas antigas saem do save; reino "desconcluído" (progresso zerado) sai dos vistos
    Object.keys(festas).forEach(function (id) {
      if (festas[id] !== hoje || feitos.indexOf(id) < 0) { delete festas[id]; mudou = true; }
    });
    if (mudou || estado.vistos.length !== feitos.length) gravar({ vistos: feitos, festas: festas });
    return festas;
  }
  function festaAtiva(id, festas) {
    if (id === ID_ILHA) return false;
    if (festaFixa === "todos" || festaFixa === id) return true;
    festas = festas || (ler() || {}).festas || {};
    return festas[id] === hojeIso() && progresso(id).completo;
  }

  // ---------------------------------------------------------------------
  // Figuras: gravura a tinta como as ilustrações do mapa-mundo.js (contorno
  // escuro, cores chapadas, sombra hachurada #mm-hachura e sombra no chão).
  // Origem no pé, de frente para a direita.
  // ---------------------------------------------------------------------
  var TI = ' stroke="' + TINTA + '" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"';
  var HACH = ' fill="url(#mm-hachura)"';
  function n2(v) { return Math.round(v * 100) / 100; }
  function sombraChao(rx, cx) { return '<ellipse class="ed-sombra-chao" cx="' + (cx || 0) + '" cy="0.4" rx="' + rx + '" ry="' + n2(rx * 0.13) + '"/>'; }
  // perna "a tinta": traço escuro largo com a cor por dentro (fica contornada)
  function perna(d, cor, classe) {
    return '<g class="ed-perna ' + classe + '"><path d="' + d + '" fill="none" stroke="' + TINTA + '" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + cor + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }
  // Cavalo de perfil (focinho em x≈21, cauda em x≈−17, pé em y=0)
  function cavalo(dx, pelo, crina) {
    var escuro = "#4a2e16";
    var g = '<g transform="translate(' + dx + ' 0)">' +
      // pernas do lado de lá (mais escuras), depois o corpo, depois as de cá
      perna("M10.4-10L11.4-4.6L11-0.4", escuro, "ed-perna-b") +
      perna("M-7.6-10L-9.2-4.8L-8.2-0.4", escuro, "ed-perna-a") +
      '<path d="M-12.6-13C-16.6-12.4-17.8-8-16.2-3.8C-15.2-6.2-14.6-9.4-12.4-10.8z" fill="' + crina + '"' + TI + '/>' +
      '<path d="M-12.5-9.5C-14-12.5-12-15.6-8-15.8C-3-16 2-15.4 5.5-15.6C7.5-15.8 9-17.5 10.5-20C11.8-22.2 13-24.2 14.2-25.6L14.6-27.8L16-25.9' +
        'C17.6-24.6 19.6-22 21.2-19.4C21.8-18.4 21.2-17.2 20-17.3C18.6-17.4 17.4-18 16.2-18.6C14.6-19 13.4-17.4 12.6-15C12-13 11.6-11 10.6-9.6' +
        'C7-8.2-3-8-8-8.4C-10.5-8.6-12-8.6-12.5-9.5z" fill="' + pelo + '"' + TI + '/>' +
      '<path d="M-11.6-10.2C-6-11.2 4-11 10.9-10.4L10.6-9.6C7-8.2-3-8-8-8.4C-10.5-8.6-12-8.6-12.5-9.5z' +
        'M-12.3-11.6C-12.9-13.4-11.6-14.9-9.6-15.3C-10.6-13.8-10.8-12.4-10.2-10.8z"' + HACH + '/>' +
      '<path d="M10.3-20.3C11.6-22.6 12.9-24.6 14.3-25.9L13.4-23.4L14.6-22.6L12.6-21.4L13.4-20.2L11.4-19.3z" fill="' + crina + '"' + TI + ' stroke-width=".7"/>' +
      '<circle cx="17.3" cy="-23" r=".6" fill="' + TINTA + '"/>' +
      '<path d="M16.6-24.6L20.6-19.1M15.6-19.4L20.4-18.2" fill="none" stroke="' + TINTA + '" stroke-width=".6"/>' +
      perna("M8.4-10L9-4.6L8.8-0.4", pelo, "ed-perna-a") +
      perna("M-9.6-10L-11.2-4.8L-10.2-0.4", pelo, "ed-perna-b") +
      "</g>";
    return g;
  }
  // Roda de raios (gira no próprio centro)
  function roda(cx, cy, r) {
    var raios = "";
    for (var k = 0; k < 8; k++) {
      var a = k * Math.PI / 4;
      raios += "M" + n2(cx + Math.cos(a) * 1.2) + " " + n2(cy + Math.sin(a) * 1.2) + "L" + n2(cx + Math.cos(a) * (r - 1.3)) + " " + n2(cy + Math.sin(a) * (r - 1.3));
    }
    return '<g class="ed-roda"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#e6d4a8"' + TI + '/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + n2(r - 1.3) + '" fill="none" stroke="' + TINTA + '" stroke-width=".55"/>' +
      '<path d="' + raios + '" fill="none" stroke="' + TINTA + '" stroke-width=".75" stroke-linecap="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="1.3" fill="#5a3a1c"' + TI + ' stroke-width=".6"/></g>';
  }
  function lanterna(x, y) {
    return '<path d="M' + x + " " + n2(y - 2.6) + 'v-1.2" stroke="' + TINTA + '" stroke-width=".6"/>' +
      '<path d="M' + n2(x - 1.3) + " " + n2(y - 2.4) + "h2.6l-.3 3.6h-2z" + '" fill="#5a3a1c" stroke="' + TINTA + '" stroke-width=".5"/>' +
      '<path class="ed-lanterna" d="M' + n2(x - 0.8) + " " + n2(y - 1.9) + "h1.6l-.2 2.4h-1.2z" + '"/>';
  }
  var FIGURAS = {
    // Carroça de lona puxada por um cavalo, com o carroceiro
    carroca: function () {
      return sombraChao(26, 4) +
        '<path d="M2-11L28.4-12.2" fill="none" stroke="' + TINTA + '" stroke-width="1.3" stroke-linecap="round"/>' +
        cavalo(14, "#9a6232", "#3b2412") +
        '<path d="M28.2-15.8C27-14 25.8-13.4 24.4-13.3" fill="none" stroke="#6b3a1a" stroke-width="1.6"/>' +
        '<path d="M30.5-19.3C22-18 12-17.4 4-18.6" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>' +
        // caixa da carroça
        '<path d="M-30-9H0.5L-1-13.6H-29z" fill="#9a6a3a"' + TI + '/>' +
        '<path d="M-29.6-11.3H-0.4M-22-9v-4.6M-14-9v-4.6M-6-9v-4.6" fill="none" stroke="' + TINTA + '" stroke-width=".5" opacity=".55"/>' +
        // lona com arcos e a sombra do lado de cá
        '<path d="M-29.2-13.6C-30.4-27.6-0.4-27.6-1.6-13.6z" fill="#f1e5c6"' + TI + '/>' +
        '<path d="M-22.6-13.6C-23.4-19-23-22.8-21.6-24.6M-15.4-13.6C-15.6-19.4-15.4-23.4-15.2-25.4M-8.2-13.6C-7.8-19-8.2-22.8-9.4-24.6" fill="none" stroke="' + TINTA + '" stroke-width=".55" opacity=".7"/>' +
        '<path d="M-29.2-13.6C-29.6-18-29-21-27.6-23C-26.8-19.8-26.6-16.6-26.2-13.6z M-8.2-13.6C-7.8-19-8.2-22.8-9.4-24.6C-4.2-22.8-1.2-19-1.6-13.6z"' + HACH + '/>' +
        // carroceiro no banco da frente
        '<path d="M-1.4-13.6C-1.6-19.4 4.2-19.6 4.2-13.6z" fill="#5f7445"' + TI + '/>' +
        '<path d="M2.4-17.6L7-15.6" fill="none" stroke="' + TINTA + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<circle cx="1.5" cy="-21.4" r="2.1" fill="#f1d3a8"' + TI + ' stroke-width=".8"/>' +
        '<path d="M-1.4-22.4H4.6M-0.4-22.4C-0.4-25.4 3.4-25.4 3.4-22.4" fill="#6b4626"' + TI + ' stroke-width=".8"/>' +
        lanterna(-0.6, -19.6) +
        roda(-22, -6.2, 6.2) + roda(-6.2, -5.2, 5.2);
    },
    // Peregrino de capuz com cajado, trouxa e lanterna
    pe: function () {
      return sombraChao(6) +
        perna("M-0.4-8L-1.4-3.6L-1-0.4", "#4a2e16", "ed-perna-b") +
        '<ellipse cx="-5.6" cy="-16.4" rx="2.9" ry="3.9" fill="#c9a46a"' + TI + '/>' +
        '<path d="M-7.6-15.2Q-5.6-14 -3.6-15.6M-5.4-20.2L-2-18.6" fill="none" stroke="' + TINTA + '" stroke-width=".55"/>' +
        '<path d="M-3.2-19.6C-4.6-15-5-11-4.4-7L3.8-7C4.4-11 3.8-15 2.6-19.6z" fill="#7a5230"' + TI + '/>' +
        '<path d="M-3.2-19.6C-4.6-15-5-11-4.4-7L-1.6-7C-2.2-11-1.8-15-0.8-19.6z"' + HACH + '/>' +
        '<path d="M-4.3-12.4H4" fill="none" stroke="' + TINTA + '" stroke-width="1"/>' +
        '<path d="M-3.4-19C-4.2-23.6-1-26.2 1.4-25.7C3.8-25 4.6-22 3.6-19.2z" fill="#694326"' + TI + '/>' +
        '<path d="M1.6-23.8C3-23.4 3.5-21.1 2.5-20.1L0.8-20.5z" fill="#f1d3a8" stroke="' + TINTA + '" stroke-width=".5"/>' +
        perna("M0.6-8L1.4-3.6L1.8-0.4", "#5a3a1c", "ed-perna-a") +
        '<path d="M5.2-27.4L6.6 0" fill="none" stroke="' + TINTA + '" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M5.2-27.4L6.6 0" fill="none" stroke="#a87a44" stroke-width=".9" stroke-linecap="round"/>' +
        '<path d="M1.6-18.2C3.4-17.4 4.8-16.6 5.6-15.4" fill="none" stroke="' + TINTA + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M1.6-18.2C3.4-17.4 4.8-16.6 5.6-15.4" fill="none" stroke="#7a5230" stroke-width="1.1" stroke-linecap="round"/>' +
        '<circle cx="5.8" cy="-15.2" r="1.05" fill="#f1d3a8" stroke="' + TINTA + '" stroke-width=".5"/>' +
        '<path d="M5.4-26.6Q7.6-26.6 7.8-24.6" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>' +
        lanterna(7.8, -21.4);
    },
    // Cavaleiro mensageiro: elmo, capa ao vento e lança com flâmula
    cavaleiro: function () {
      return sombraChao(17) +
        '<path d="M-4.2-14L9.6-37" fill="none" stroke="' + TINTA + '" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M-4.2-14L9.6-37" fill="none" stroke="#a87a44" stroke-width=".8" stroke-linecap="round"/>' +
        '<path class="ed-flamula-lanca" d="M8.9-35.8C11.4-35.4 13.6-34.6 16.2-35L13.6-33.4L16-31.8C13.4-32 11-32.6 7.9-34z" fill="#b3261e"' + TI + ' stroke-width=".7"/>' +
        cavalo(0, "#5c3a1e", "#2a170a") +
        '<path d="M-5-16.2H5.4L4.6-10.6H-4.2z" fill="#8b1a1a"' + TI + '/>' +
        '<path d="M-4.2-12.2H4.8" fill="none" stroke="#e3b84a" stroke-width=".8"/>' +
        '<path d="M-1.8-23.2C-5.4-21.4-7.8-18.4-9.2-15.2C-6-16.2-3.4-16.6-1.6-16.4z" fill="#3f5d8a"' + TI + '/>' +
        '<path d="M-2.2-16.2C-2.7-20.2-1.6-23.6 0.4-24.2C2.4-23.6 3.1-20.2 2.6-16.2z" fill="#b8892c"' + TI + '/>' +
        '<path d="M-2.2-16.2C-2.7-20.2-1.6-23.6 0.4-24.2C-0.4-21.6-0.4-19 0-16.2z"' + HACH + '/>' +
        perna("M0.4-16.4L2.4-12L1.6-9.2", "#4a2e16", "ed-perna-fixa") +
        '<circle cx="0.7" cy="-26.4" r="2.1" fill="#f1d3a8"' + TI + ' stroke-width=".8"/>' +
        '<path d="M-1.6-26.2C-1.8-29.8 3.2-29.8 3-26.2z" fill="#a9b0b4"' + TI + ' stroke-width=".8"/>' +
        '<path d="M0.6-29.4V-31" stroke="' + TINTA + '" stroke-width=".8"/>' +
        '<path d="M1.6-21.6L6.4-18.8" fill="none" stroke="' + TINTA + '" stroke-width="2.3" stroke-linecap="round"/>' +
        '<path d="M1.6-21.6L6.4-18.8" fill="none" stroke="#b8892c" stroke-width="1" stroke-linecap="round"/>' +
        '<path d="M6.4-18.8C10-18.6 14-19.6 16.6-19" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>';
    },
  };
  var TIPOS = ["carroca", "pe", "cavaleiro"];
  // velocidade em unidades da carta (1600 × 1000) ou em px da trilha, por segundo
  var VELOCIDADE = { carroca: 22, pe: 13, cavaleiro: 36 };

  // ---------------------------------------------------------------------
  // Geometria: o "d" de cada trecho é sempre "M x y C x1 y1 x2 y2 x y"
  // ---------------------------------------------------------------------
  function lerCubica(d) {
    var n = String(d || "").match(/-?\d+(?:\.\d+)?/g);
    if (!n || n.length < 8) return null;
    n = n.slice(0, 8).map(Number);
    return [[n[0], n[1]], [n[2], n[3]], [n[4], n[5]], [n[6], n[7]]];
  }
  function ponto(b, t) {
    var u = 1 - t;
    return [
      u * u * u * b[0][0] + 3 * u * u * t * b[1][0] + 3 * u * t * t * b[2][0] + t * t * t * b[3][0],
      u * u * u * b[0][1] + 3 * u * u * t * b[1][1] + 3 * u * t * t * b[2][1] + t * t * t * b[3][1],
    ];
  }
  function comprimento(b) {
    var total = 0, ant = b[0];
    for (var i = 1; i <= 24; i++) { var p = ponto(b, i / 24); total += Math.hypot(p[0] - ant[0], p[1] - ant[1]); ant = p; }
    return total;
  }
  function r1(v) { return Math.round(v * 10) / 10; }

  // Quantos viajantes por trecho aceso, pelo modo e pelo clima do dia
  function climaHoje() { return document.documentElement.getAttribute("data-clima-reino") || "sol"; }
  function quantosPorTrecho(carta) {
    var c = climaHoje();
    if (c === "tempestade") return 1;
    if (c === "chuva") return carta ? 2 : 1;
    return carta ? 3 : 2;
  }
  function lentidao() {
    var c = climaHoje();
    return c === "tempestade" ? 1.6 : c === "chuva" ? 1.3 : 1;
  }

  // Um grupo <g> com os viajantes de todos os trechos acesos
  function htmlViajantes(trechos, carta) {
    var qtd = quantosPorTrecho(carta), escala = carta ? 1.3 : 0.62, lento = lentidao(), anima = movimento();
    var html = "";
    trechos.forEach(function (tr, i) {
      var b = lerCubica(tr.d);
      if (!b) return;
      var comp = comprimento(b);
      var paraDireita = b[3][0] >= b[0][0];
      for (var k = 0; k < qtd; k++) {
        var tipo = TIPOS[(i + k) % 3];
        var volta = k % 2 === 1; // metade anda no sentido contrário (do fim para o começo)
        var olhaDireita = volta ? !paraDireita : paraDireita;
        var dur = Math.max(6, comp / (VELOCIDADE[tipo] * (carta ? 1 : 0.55)) * lento);
        var fase = (k / qtd + i * 0.37) % 1; // espalha os viajantes ao longo do trecho
        var figura = '<g transform="scale(' + (olhaDireita ? escala : -escala) + " " + escala + ')"><g class="ed-passo">' + FIGURAS[tipo]() + "</g></g>";
        if (anima) {
          var inicio = "-" + r1(dur * fase) + "s";
          html += '<g class="ed-viajante ed-' + tipo + '" data-ed-trecho="' + i + '" opacity="0">' +
            '<animateMotion dur="' + r1(dur) + 's" begin="' + inicio + '" repeatCount="indefinite" calcMode="linear" keyPoints="' + (volta ? "1;0" : "0;1") + '" keyTimes="0;1" path="' + tr.d + '"/>' +
            '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.07;0.93;1" dur="' + r1(dur) + 's" begin="' + inicio + '" repeatCount="indefinite"/>' +
            figura + "</g>";
        } else {
          // sem movimento: parados ao longo do trecho
          var p = ponto(b, 0.22 + 0.56 * ((k + 0.5) / qtd));
          html += '<g class="ed-viajante ed-' + tipo + ' ed-parado" data-ed-trecho="' + i + '" transform="translate(' + r1(p[0]) + " " + r1(p[1]) + ')">' + figura + "</g>";
        }
      }
    });
    return html;
  }

  function montarViajantes(svg, trechos, carta, antesDe) {
    var chave = (carta ? "c" : "t") + "|" + trechos.map(function (t) { return t.i; }).join(",") + "|" + climaHoje() + "|" + (movimento() ? 1 : 0);
    var g = svg.querySelector(":scope > .ed-viajantes");
    if (g && g.getAttribute("data-ed-chave") === chave) return;
    if (!g) {
      g = document.createElementNS(NS, "g");
      g.setAttribute("class", "ed-viajantes");
      if (antesDe && antesDe.parentNode === svg) svg.insertBefore(g, antesDe); else svg.appendChild(g);
    }
    g.setAttribute("data-ed-chave", chave);
    g.innerHTML = htmlViajantes(trechos, carta);
  }

  function trechosCarta(terreno) {
    var lista = [];
    terreno.querySelectorAll(".mm-estrada > .mm-estrada-seg.mm-acesa").forEach(function (p) {
      lista.push({ i: p.getAttribute("data-mm-seg"), d: p.getAttribute("d") });
    });
    return lista;
  }
  function trechosTrilha(svg) {
    var lista = [];
    svg.querySelectorAll(":scope > .mm-estrada-seg.mm-acesa").forEach(function (p, i) {
      lista.push({ i: i, d: p.getAttribute("d") });
    });
    return lista;
  }

  function viajantes() {
    // computador: dentro da carta, por cima da estrada e da ponte, por baixo do cartucho
    document.querySelectorAll("#lista-blocos .mm-mapa > .mm-terreno").forEach(function (terreno) {
      montarViajantes(terreno, trechosCarta(terreno), true, terreno.querySelector(":scope > .mm-rosa") || terreno.querySelector(":scope > .mm-cartucho"));
    });
    // celular: dentro do SVG da trilha (o mapa-mundo.js redesenha esse SVG
    // a cada mudança de tamanho; o observador abaixo põe os viajantes de volta)
    document.querySelectorAll("#lista-blocos > .mm-trilha-svg").forEach(function (svg) {
      montarViajantes(svg, trechosTrilha(svg), false, null);
    });
  }

  // ---------------------------------------------------------------------
  // Chaminés, casinhas, fumaça, bandeirolas e fogos (viewBox 160 × 120 das
  // ilustrações do mapa-mundo.js)
  // ---------------------------------------------------------------------
  var TC = ' stroke="' + TINTA + '" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"';
  var PEDRA = "#ecdfc2", TELHA = "#8a5a2b", TIJOLO = "#b65c3c";

  // Chaminé de tijolo com capitel; a base acompanha o telhado (yE à esquerda, yD à direita)
  function chamine(x, w, yTopo, yE, yD) {
    var fiadas = "";
    for (var y = yTopo + 2.6; y < Math.min(yE, yD) - 0.6; y += 2.4) {
      fiadas += "M" + n2(x + 0.4) + " " + n2(y) + "h" + n2(w - 0.8);
      var meio = Math.round((y - yTopo) / 2.4) % 2 ? x + w * 0.5 : x + w * 0.25;
      fiadas += "M" + n2(meio) + " " + n2(y) + "v-2.4";
    }
    return '<path d="M' + x + " " + yE + "V" + yTopo + "H" + n2(x + w) + "V" + yD + 'z" fill="' + TIJOLO + '"' + TC + '/>' +
      '<path d="' + fiadas + '" fill="none" stroke="#5a2a14" stroke-width=".45" opacity=".7"/>' +
      '<path d="M' + n2(x + w * 0.62) + " " + yTopo + "H" + n2(x + w) + "V" + yD + "L" + n2(x + w * 0.62) + " " + n2(yE + (yD - yE) * 0.62) + 'z"' + HACH + '/>' +
      '<path d="M' + n2(x - 1.1) + " " + n2(yTopo - 2) + "h" + n2(w + 2.2) + "v2h" + n2(-(w + 2.2)) + 'z" fill="#8f4a30"' + TC + ' stroke-width="1"/>';
  }
  // Casinha de pedra com telhado, porta em arco, janela e chaminé
  function casinha(x0, yb, w, h, rh) {
    var yb2 = yb - h, ax = x0 + w / 2, ay = yb2 - rh;
    var rE = [x0 - 2.2, yb2 + 1.2], rD = [x0 + w + 2.2, yb2 + 1.2];
    function noTelhado(x) { return ay + (x - ax) * (rD[1] - ay) / (rD[0] - ax); }
    var cx = x0 + w * 0.66, cw = Math.max(2.6, w * 0.16);
    var porta = x0 + w * 0.24, jan = x0 + w * 0.62;
    var fiadas = "M" + n2(x0) + " " + n2(yb - h * 0.36) + "h" + w + "M" + n2(x0) + " " + n2(yb - h * 0.7) + "h" + w;
    return chamine(n2(cx), n2(cw), n2(ay + rh * 0.12), n2(noTelhado(cx)), n2(noTelhado(cx + cw))) +
      '<path d="M' + x0 + " " + yb + "V" + yb2 + "H" + (x0 + w) + "V" + yb + 'z" fill="' + PEDRA + '"' + TC + '/>' +
      '<path d="' + fiadas + '" fill="none" stroke="' + TINTA + '" stroke-width=".5" opacity=".45"/>' +
      '<path d="M' + n2(x0 + w * 0.72) + " " + yb2 + "H" + (x0 + w) + "V" + yb + "H" + n2(x0 + w * 0.72) + 'z"' + HACH + '/>' +
      '<path d="M' + n2(porta) + " " + yb + "v" + n2(-h * 0.46) + "a" + n2(w * 0.1) + " " + n2(w * 0.1) + " 0 0 1 " + n2(w * 0.2) + " 0v" + n2(h * 0.46) + 'z" fill="#5a3a1c"' + TC + ' stroke-width="1"/>' +
      '<path class="ed-janela" d="M' + n2(jan) + " " + n2(yb2 + h * 0.28) + "h" + n2(w * 0.17) + "v" + n2(h * 0.3) + "h" + n2(-w * 0.17) + 'z"' + TC + ' stroke-width=".8"/>' +
      '<path d="M' + n2(rE[0]) + " " + n2(rE[1]) + "L" + n2(ax) + " " + n2(ay) + "L" + n2(rD[0]) + " " + n2(rD[1]) + 'z" fill="' + TELHA + '"' + TC + '/>' +
      '<path d="M' + n2(ax) + " " + n2(ay) + "L" + n2(rD[0]) + " " + n2(rD[1]) + "H" + n2(ax + (rD[0] - ax) * 0.25) + 'z"' + HACH + '/>' +
      '<path d="M' + n2(x0 + 1) + " " + n2(yb2 - rh * 0.35) + "H" + n2(x0 + w - 1) + "M" + n2(x0 + w * 0.22) + " " + n2(yb2 - rh * 0.68) + "H" + n2(x0 + w * 0.78) + '" fill="none" stroke="' + TINTA + '" stroke-width=".5" opacity=".55"/>' +
      fumaca(n2(cx + cw / 2), n2(ay + rh * 0.12 - 3.4), 0.8);
  }
  // Fumaça: 4 nuvenzinhas que sobem, crescem e somem (com movimento reduzido,
  // ficam paradas em diagonal)
  var NUVEM = "M-3 1.2C-5.2 1.2-5.6-1.8-3.4-2.4C-3.4-4.8-0.2-5.6 1-3.6C2.8-4.6 5-3 4.2-1C5.6-0.2 5 1.6 3.4 1.2z";
  function fumaca(x, y, s, escura) {
    var p = "";
    for (var i = 0; i < 4; i++) {
      var tx = n2(i * 2.6), ty = n2(-i * 6), es = n2(0.55 + i * 0.28);
      p += '<g transform="translate(' + tx + " " + ty + ')"><path class="ed-baforada ed-baforada-' + i + '" transform="scale(' + es + ')" d="' + NUVEM + '"/></g>';
    }
    return '<g class="ed-fumaca' + (escura ? " ed-fumaca-escura" : "") + '" transform="translate(' + x + " " + y + ") scale(" + (s || 1) + ')">' + p + "</g>";
  }
  var CENARIO = {
    bloco0: function () { return casinha(1, 101, 16, 11, 8); },          // casinha do guardião do Portal
    bloco1: function () { return fumaca(121, 19, 1); },                   // a chaminé do Vilarejo já existe
    bloco2: function () { return chamine(88, 4.6, 11, 18, 24.9) + fumaca(90.3, 7.6, 0.85); }, // telhado da torre do relógio
    bloco3: function () { return casinha(6, 88, 15, 10, 7); },            // pedágio na cabeceira da ponte
    bloco4: function () { return fumaca(112, 21, 1.05, true); },          // a chaminé da Forja já existe
    bloco5: function () { return casinha(111, 104, 21, 12, 9); },         // cabana do vigia
    bloco6: function () { return chamine(111.6, 5, 57, 70, 70) + fumaca(114.1, 53.6, 0.9); }, // muralha da Aliança
  };

  // Bandeirolas: varais presos na própria construção de cada reino
  var VARAIS = {
    bloco0: [[47, 45, 80, 24, 7], [80, 24, 113, 45, 7]],
    bloco1: [[53, 35, 109, 29, 14]],
    bloco2: [[37, 70, 64, 40, 6], [96, 40, 132, 60, 6]],
    bloco3: [[80, 20, 17, 86, 4], [80, 20, 143, 86, 4]],
    bloco4: [[24, 54, 80, 29, 5], [80, 29, 136, 54, 5]],
    bloco5: [[80, 27, 34, 100, 6], [80, 27, 122, 84, 5]],
    bloco6: [[25, 38, 80, 12, 9], [80, 12, 135, 38, 9]],
  };
  var CORES_FLAMULA = ["ed-flamula-a", "ed-flamula-b", "ed-flamula-c", "ed-flamula-d"];
  function htmlBandeirolas(id) {
    var varais = VARAIS[id] || [];
    var cordas = "", flamulas = "", nos = "", conta = 0;
    varais.forEach(function (v) {
      var a = [v[0], v[1]], b = [v[2], v[3]];
      var c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + v[4] * 2];
      cordas += "M" + a[0] + " " + a[1] + "Q" + n2(c[0]) + " " + n2(c[1]) + " " + b[0] + " " + b[1];
      nos += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r=".9"/><circle cx="' + b[0] + '" cy="' + b[1] + '" r=".9"/>';
      var comp = Math.hypot(b[0] - a[0], b[1] - a[1]) + v[4];
      var n = Math.max(3, Math.round(comp / 9));
      for (var i = 0; i < n; i++) {
        var t = (i + 0.5) / n, u = 1 - t;
        var x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1];
        flamulas += '<g transform="translate(' + n2(x) + " " + n2(y) + ')"><path class="ed-flamula ' + CORES_FLAMULA[conta % 4] + " ed-flamula-t" + (conta % 3) +
          '" d="M-3.4 0H3.4Q1.8 3.5 0.25 8.2Q-1.6 3.5-3.4 0z"/></g>';
        conta++;
      }
    });
    return '<g class="ed-bandeirolas"><path class="ed-varal" d="' + cordas + '"/>' + flamulas + '<g class="ed-no">' + nos + "</g></g>";
  }

  // Fogos: 3 foguetes que sobem, estouram em faíscas e caem; pausa (ciclo de 6 s)
  function htmlFogos() {
    var fogos = [[36, 12, "a"], [124, 4, "b"], [80, -12, "c"]];
    var s = fogos.map(function (f, i) {
      var faiscas = "", pontas = "", miolo = "";
      for (var k = 0; k < 16; k++) {
        var a = k * Math.PI / 8 + i * 0.2, c = Math.cos(a), sn = Math.sin(a);
        faiscas += "M" + n2(f[0] + c * 5) + " " + n2(f[1] + sn * 5) + "L" + n2(f[0] + c * 11.5) + " " + n2(f[1] + sn * 11.5);
        pontas += '<circle cx="' + n2(f[0] + c * 13.6) + '" cy="' + n2(f[1] + sn * 13.6) + '" r="1.05"/>';
      }
      for (var m = 0; m < 8; m++) {
        var b = m * Math.PI / 4 + Math.PI / 8;
        miolo += '<circle cx="' + n2(f[0] + Math.cos(b) * 6.2) + '" cy="' + n2(f[1] + Math.sin(b) * 6.2) + '" r=".8"/>';
      }
      return '<g class="ed-fogo ed-fogo-' + i + " ed-fogo-cor-" + f[2] + '">' +
        '<g class="ed-foguete"><path class="ed-rastro" d="M' + f[0] + " " + (f[1] + 40) + "V" + (f[1] + 3) + '"/><circle class="ed-cabeca" cx="' + f[0] + '" cy="' + (f[1] + 3) + '" r="1.1"/></g>' +
        '<g class="ed-estouro"><circle class="ed-clarao" cx="' + f[0] + '" cy="' + f[1] + '" r="4"/>' +
          '<path class="ed-faiscas" d="' + faiscas + '"/><g class="ed-pontas">' + pontas + '</g><g class="ed-miolo">' + miolo + "</g></g></g>";
    }).join("");
    return '<span class="ed-fogos" aria-hidden="true"><svg viewBox="0 0 160 120" focusable="false" aria-hidden="true">' + s + "</svg></span>";
  }

  function decorarIlustracoes(festas) {
    ORDEM.concat([ID_ILHA]).forEach(function (id) {
      var visitado = id !== ID_ILHA && progresso(id).iniciado;
      var festa = festaAtiva(id, festas);
      document.querySelectorAll('#lista-blocos [data-bloco-id="' + id + '"]').forEach(function (painel) {
        painel.classList.toggle("ed-visitado", visitado);
        painel.classList.toggle("ed-festa", festa);
        painel.querySelectorAll("svg.mm-ilustra").forEach(function (svg) {
          if (CENARIO[id] && !svg.querySelector(":scope > .ed-chamine")) {
            var g = document.createElementNS(NS, "g");
            g.setAttribute("class", "ed-chamine");
            g.innerHTML = CENARIO[id]();
            svg.appendChild(g);
          }
          var band = svg.querySelector(":scope > .ed-bandeirolas");
          if (festa && !band) svg.insertAdjacentHTML("beforeend", htmlBandeirolas(id));
          if (!festa && band) band.remove();
        });
        painel.querySelectorAll(".mm-local").forEach(function (local) {
          var fogos = local.querySelector(":scope > .ed-fogos");
          if (festa && !fogos) local.insertAdjacentHTML("beforeend", htmlFogos());
          if (!festa && fogos) fogos.remove();
        });
      });
    });
  }

  // ---------------------------------------------------------------------
  // Ciclo
  // ---------------------------------------------------------------------
  var ocupado = false;
  function decorar() {
    if (ocupado) return;
    ocupado = true;
    try {
      var festas = atualizarFestas();
      decorarIlustracoes(festas);
      viajantes();
    } catch (e) { /* enfeite: nunca derruba o mapa */ }
    ocupado = false;
  }

  if (typeof aposRenderizarBlocos === "function") {
    var aposOriginal = aposRenderizarBlocos;
    aposRenderizarBlocos = function () {
      var resultado = aposOriginal.apply(this, arguments);
      try { decorar(); } catch (e) {}
      return resultado;
    };
  }

  // A trilha do celular é redesenhada pelo mapa-mundo.js depois de um quadro
  // (e a cada mudança de tamanho): quando o SVG dela perde os viajantes, eles voltam.
  var agendado = false;
  function decorarDepois() {
    if (agendado) return;
    agendado = true;
    setTimeout(function () { agendado = false; decorar(); }, 30);
  }
  function vigiar() {
    var lista = document.getElementById("lista-blocos");
    if (!lista || typeof MutationObserver !== "function") return;
    new MutationObserver(function () {
      var svg = lista.querySelector(":scope > .mm-trilha-svg");
      if (svg && !svg.querySelector(":scope > .ed-viajantes")) decorarDepois();
      var terreno = lista.querySelector(".mm-mapa > .mm-terreno");
      if (terreno && !terreno.querySelector(":scope > .ed-viajantes")) decorarDepois();
    }).observe(lista, { childList: true, subtree: true });
    // o clima pode mudar (climaReino.definir): refaz os viajantes
    new MutationObserver(decorarDepois).observe(document.documentElement, { attributes: true, attributeFilter: ["data-clima-reino"] });
  }

  function iniciar() { decorar(); vigiar(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
  // a festa acaba à meia-noite: confere a cada minuto e ao voltar para a aba
  setInterval(decorar, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) decorar(); });

  window.estradasReino = {
    decorar: decorar,
    festaAtiva: function (id) { return festaAtiva(id); },
    definirFesta: function (id) { festaFixa = id || null; decorar(); return festaFixa; },
    quantosPorTrecho: quantosPorTrecho,
    // desenhos isolados (para a prancheta de conferência)
    figura: function (tipo) { return FIGURAS[tipo] ? FIGURAS[tipo]() : ""; },
    cenario: function (id) { return (CENARIO[id] ? CENARIO[id]() : "") + htmlBandeirolas(id); },
    trechosAcesos: function () { return concluidos().filter(function (id) { return ORDEM.indexOf(id) < ORDEM.length - 1; }).length; },
  };
})();
