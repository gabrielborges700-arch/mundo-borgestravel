/**
 * mirante-trelicado.js — BLOCO 5 · MIRANTE TRELIÇADO (balanço: apoio, banzos e osso extra)
 *
 * Uma das 7 obras da Mesa de Projeto: materiais (cartas), réguas, orçamento,
 * calcular(cfg), a prancha (planta) e o desenho no mapa. As ferramentas de
 * desenho e de cálculo que todas as obras usam (TINTA, ceu, estagio,
 * fecharVeredito...) vêm de obras-catalogo.js, carregado ANTES deste arquivo.
 */
(function () {
  "use strict";
  var CAT = window.OBRAS_CATALOGO, u = CAT.util;
  var TINTA = u.TINTA, T = u.T, fmt = u.fmt, r1 = u.r1, limitar = u.limitar, esc = u.esc,
      figuras = u.figuras, ceu = u.ceu, bandeira = u.bandeira, hachura = u.hachura,
      estagio = u.estagio, fecharVeredito = u.fecharVeredito, custoDe = u.custoDe,
      andantes = u.andantes, fumaca = u.fumaca, bandeirinha = u.bandeirinha,
      bronzinho = u.bronzinho;

  var APO = {
    contrapeso: { id: "contrapeso", nome: "Engaste com contrapeso", resumo: "bloco de pedra atrás da borda · resiste 1.200 kN·m", Mr: 1200, preco: 40, moedas: "40 moedas", runa: "5.3", laudo: "engaste com contrapeso de pedra, 1.200 kN·m",
      seda: "Contrapeso atrás da borda. A gangorra só funciona se alguém sentar do outro lado.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28V12h22v16z" fill="#cdbb8c" stroke="#3b2412" stroke-width="1.3"/><rect x="4" y="4" width="14" height="8" fill="#8f8a7f" stroke="#3b2412" stroke-width="1.2"/><path d="M18 12h28" stroke="#5a3a1c" stroke-width="2.4"/><path d="M24 12l4 6h14" stroke="#5a3a1c" stroke-width="1.2" fill="none"/></svg>' },
    tirante: { id: "tirante", nome: "Tirante até a rocha", resumo: "cabo preso na rocha acima · resiste 900 kN·m", Mr: 900, preco: 25, moedas: "25 moedas", runa: "5.3", laudo: "tirante ancorado na rocha, 900 kN·m",
      seda: "Um tirante preso na rocha lá em cima. O puxão vira apoio. Elegante, se a rocha for honesta.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28V8h20v20z" fill="#cdbb8c" stroke="#3b2412" stroke-width="1.3"/><path d="M22 16h24" stroke="#5a3a1c" stroke-width="2.4"/><path d="M8 4l34 12" stroke="#3b2412" stroke-width="1.4"/><circle cx="8" cy="4" r="2" fill="#3b2412"/></svg>' },
    borda: { id: "borda", nome: "Só apoiado na borda", resumo: "a treliça descansa na beira · resiste 0 kN·m", Mr: 0, preco: 0, moedas: "de graça", runa: "5.3", laudo: "apoiado só na borda do penhasco",
      seda: "Só apoiado na beira? Quando a multidão for à ponta, a gangorra decide. E não é a teu favor.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28V14h18v14z" fill="#cdbb8c" stroke="#3b2412" stroke-width="1.3"/><path d="M14 14h32" stroke="#5a3a1c" stroke-width="2.4" transform="rotate(10 20 14)"/><text x="34" y="10" font-size="9" fill="#a02020">?</text></svg>' },
  };
  var TRV = {
    redundante: { id: "redundante", nome: "Treliça com barra extra", resumo: "hiperestática: se uma barra falha, outra segura · capacidade ×1,25", fator: 1.25, preco: 20, moedas: "20 moedas", runa: "5.6", laudo: "treliça hiperestática com barra extra (×1,25)",
      seda: "Barra extra: o osso de reserva. Se um caminho fecha, a força acha outro.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M3 8h42M3 24h42M3 8v16M17 8v16M31 8v16M45 8v16M3 8l14 16M17 8l14 16M31 8l14 16M17 24L31 8" fill="none" stroke="#5a3a1c" stroke-width="1.6"/><path d="M17 24L31 8" stroke="#3e5a2b" stroke-width="2.2"/></svg>' },
    isostatica: { id: "isostatica", nome: "Treliça mínima", resumo: "isostática: cada barra é essencial · capacidade ×1,0", fator: 1.0, preco: 10, moedas: "10 moedas", runa: "5.6", laudo: "treliça isostática mínima (×1,0)",
      seda: "Treliça mínima: nenhuma barra sobra. Funciona... enquanto nenhuma falhar.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M3 8h42M3 24h42M3 8v16M17 8v16M31 8v16M45 8v16M3 8l14 16M17 8l14 16M31 8l14 16" fill="none" stroke="#5a3a1c" stroke-width="1.6"/></svg>' },
    soltas: { id: "soltas", nome: "Barras sem travamento", resumo: "quadrados sem diagonal · viram losango", fator: 0, preco: 0, moedas: "de graça", runa: "1.3", laudo: "barras sem diagonais (mecanismo)",
      seda: "Quadrados sem diagonal? Empurra um canto e vira losango. Isso não é esqueleto, é dobradiça.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M3 8h42M3 24h42M3 8v16M17 8v16M31 8v16M45 8v16" fill="none" stroke="#5a3a1c" stroke-width="1.6"/><path d="M8 4l8 8" stroke="#a02020" stroke-width="1.4"/></svg>' },
  };
  var EST = [
    { id: "visitantes", emoji: "🚶", nome: "os primeiros visitantes chegam", q: 1.5, fator: 1.0, ponta: 1.0, nota: "1,5 kPa espalhados" },
    { id: "multidao", emoji: "👥", nome: "a multidão corre para a ponta", q: 4, fator: 1.2, ponta: 1.3, nota: "4 kPa ×1,2, concentrados na ponta ×1,3" },
    { id: "festa", emoji: "🎆", nome: "festa dos fogos com vento", q: 5, fator: 1.4, ponta: 1.3, nota: "5 kPa ×1,4 na ponta ×1,3" },
  ];
  var LARG = 3, GD = 6, CAP = 400, A = 0.004, E = 200e6, ORC = 170, C_MIN = 5, XB = 130, YD = 118, ESCM = 12;
  CAT.obras.bloco5 = {
    id: "bloco5", nome: "Mirante da Cachoeira", icone: "🏞️", guardia: "Ossaldo, o Arquiteto dos Esqueletos", emoji: "🦴", orcamento: ORC,
    falas: {
      nova: "Shhh... ouves a cachoeira? O reino quer um mirante em balanço sobre o abismo: pelo menos 5 metros para fora. Escolhe o apoio, escolhe o travamento, acerta o balanço e a altura da treliça. 170 moedas.",
      pe: "O esqueleto dança no vento e não cai. Cada osso no lugar, e um de reserva. Olha a cachoeira, aprendiz.",
      ouro: "De pé, em balanço, e barato. Treliça alta pede pouco aço: a altura é a alavanca do engenheiro.",
      fraca: "Está de pé... mas conta história pela metade. Ou a folga é curta, ou falta o osso extra, ou a vista é curta.",
      ferida: "Desabou no abismo. A gangorra, a barra ou a dobradiça venceram. Lê o laudo, lê a runa, e dá ao esqueleto o que faltou.",
      reconstruida: "Reconstruído, e agora com osso de reserva. A placa de bronze é tua.",
      orcamento: "O tesoureiro cruzou os braços: isso custa mais do que o reino tem. Afina o projeto.",
      voltarFerida: "De volta à mesa. Apoio, banzo ou travamento: o laudo disse qual.", voltarPe: "De volta à mesa. Mais longe sobre o abismo? Vê a altura da treliça.",
    },
    cartas: [
      { id: "apoio", titulo: "O apoio: quem segura a gangorra", opcoes: APO, ordem: ["contrapeso", "tirante", "borda"] },
      { id: "travamento", titulo: "O esqueleto: travamento", opcoes: TRV, ordem: ["redundante", "isostatica", "soltas"] },
    ],
    ajustes: [
      { id: "balanco", rotulo: "Balanço sobre o abismo", min: 3, max: 12, passo: 0.5, padrao: 6, dica: "Comprimento para fora da borda. O momento na raiz cresce com o quadrado.",
        formatar: function (v) { return fmt(v, 1) + " m" + (v >= C_MIN ? "  (vê a cachoeira)" : "  (curto: mínimo " + C_MIN + " m)"); },
        falas: { alto: "Doze metros para fora? O momento na raiz cresce ao quadrado. Pensa na gangorra.", baixo: "Três metros? Daqui não se vê a cachoeira, só a beira." } },
      { id: "altura", rotulo: "Altura da treliça", min: 0.6, max: 2.4, passo: 0.1, padrao: 1.2, dica: "Força nos banzos = momento ÷ altura. Treliça alta, banzo aliviado.",
        formatar: function (v) { return fmt(v, 1) + " m  (banzos a " + fmt(v, 1) + " m um do outro)"; },
        falas: { alto: "Treliça alta: a força nos banzos cai na mesma proporção. É o segredo das pontes de ferro.", baixo: "Baixa assim, os banzos sofrem tudo. Momento dividido por quase nada." } },
    ],
    estagios: EST,
    medidor: { titulo: "Força no banzo", valor: function (e) { return fmt(e.F) + " kN"; }, sub: function (e) { return "capacidade " + fmt(e.cap) + " kN"; } },
    tiles: [
      { rotulo: "Carga na plataforma", valor: function (e) { return fmt(e.cargaTotal) + " kN"; }, sub: function (e) { return fmt(e.w, 1) + " kN/m · " + e.nota; }, vazio: "kN sobre o balanço" },
      { rotulo: "Fator de segurança", fs: true, sub: "o menor entre banzo e tombamento (meta ≥ 1,5)" },
      { rotulo: "Momento na raiz", valor: function (e) { return fmt(e.M) + " kN·m"; }, sub: function (e, cfg) { return "o apoio resiste a " + fmt(APO[cfg.apoio].Mr) + " kN·m"; } },
      { rotulo: "Flecha na ponta", valor: function (e) { return fmt(e.flecha, 1) + " cm"; }, sub: "desenho exagerado 6×" },
    ],
    escala: function () { return "1 : 85 · corte pelo penhasco"; },
    calcular: function (cfg) {
      var apo = APO[cfg.apoio], trv = TRV[cfg.travamento];
      var c = limitar(Number(cfg.balanco), 3, 12), h = limitar(Number(cfg.altura), 0.6, 2.4);
      var r = { completo: !!(apo && trv) };
      r.custo = custoDe([{ rotulo: "treliça", valor: 6 * c * (1 + h) }, { rotulo: "apoio", valor: apo ? apo.preco : 0 }, { rotulo: "travamento", valor: trv ? trv.preco : 0 }], ORC);
      if (!r.completo) return r;
      var cap = CAP * trv.fator, I = A * h * h / 2;
      var ests = EST.map(function (def, i) {
        var w = (GD + def.q * LARG * def.fator) * def.ponta, M = w * c * c / 2, F = M / h, flecha = w * Math.pow(c, 4) / (8 * E * I) * 100;
        var e = estagio(def, { indice: i, w: w, cargaTotal: w * c, M: M, F: F, cap: cap, flecha: flecha, fs: Math.min(cap / Math.max(F, 1e-9), apo.Mr / M), razao: cap > 0 ? F / cap : 2, cargaTexto: fmt(w * c) + " kN", esforcoTexto: fmt(F) + " / " + fmt(cap) + " kN", deflPx: limitar(flecha / 100 * ESCM * 6, 0, 24) });
        if (trv.fator === 0) { e.resultado = "falha"; e.falha = "mecanismo"; e.runa = "1.3"; e.porque = "Sem diagonais, cada quadrado da treliça virou losango ao primeiro peso: um mecanismo, não uma estrutura. Só o triângulo não muda de forma (runa 1.3)."; }
        else if (apo.Mr <= M) { e.resultado = "falha"; e.falha = "tomba"; e.runa = "5.3"; e.porque = "O momento na raiz chegou a " + fmt(M) + " kN·m e o apoio só segurava " + fmt(apo.Mr) + ". A gangorra girou sobre a borda e o mirante foi para o abismo. Apoio é quem decide (runas 5.3 e 0.7)."; }
        else if (F >= cap) { e.resultado = "falha"; e.falha = "rompe"; e.runa = "5.4"; e.porque = "O banzo recebeu " + fmt(F) + " kN (momento " + fmt(M) + " ÷ altura " + fmt(h, 1) + " m) e só aguentava " + fmt(cap) + ". Rompeu na raiz. Treliça mais alta divide melhor (runas 5.4 e 4.1)."; }
        return e;
      });
      var extras = [];
      if (trv.id === "isostatica") { var fsm = Math.min.apply(null, ests.map(function (e) { return e.fs; })); if (fsm < 2) extras.push({ runa: "5.6", texto: "treliça mínima sem osso extra: se uma barra falhar, nada segura o resto, e a folga é pouca (runa 5.6)" }); }
      if (c < C_MIN) extras.push({ runa: null, texto: "o balanço tem " + fmt(c, 1) + " m e o reino pedia " + C_MIN + " m para ver a cachoeira: de pé, mas sem cumprir a missão" });
      fecharVeredito(r, ests, extras);
      r.resumo = "Fator de segurança de " + fmt(r.fsMin, 2) + " no pior estágio, com caminho alternativo para as forças.";
      r.itens = ["<strong>Apoio:</strong> " + esc(apo.laudo), "<strong>Travamento:</strong> " + esc(trv.laudo), "<strong>Geometria:</strong> balanço de " + fmt(c, 1) + " m, treliça de " + fmt(h, 1) + " m de altura, plataforma de 3 m de largura"];
      r.nota = "Modelo simplificado da Mesa: balanço com carga uniforme, M = wc²/2, força nos banzos F = M/h, banzos de 400 kN, flecha wc⁴/8EI.";
      return r;
    },
    planta: {
      fundo: function () {
        return ceu() + '<path class="ob-rocha" d="M0 60h40l20 20 30 10 40 28v92H0z"/><path class="ob-hachura-forte" d="' + hachura(30, 130, 8, 12, 8) + '"/>' +
          '<path class="ob-cascata" d="M300 60q-10 60 0 150h18q8-80 0-150z"/><path class="ob-onda" d="M296 90q6-2 12 0M298 130q6-2 12 0M296 170q6-2 12 0"/><path class="ob-rocha" d="M318 60h42v150h-42z"/>' +
          '<path class="ob-rio" d="M130 200q90-6 190 0v10H130z"/>';
      },
      estrutura: function (cfg) {
        var apo = APO[cfg.apoio], trv = TRV[cfg.travamento], esb = !apo || !trv;
        var c = Number(cfg.balanco), h = Number(cfg.altura), cp = c * ESCM, hp = h * ESCM, xT = XB + cp, yB = YD + hp;
        var s = "";
        if (apo && apo.id === "contrapeso") s += '<rect class="ob-fundacao" x="86" y="' + (YD - 18) + '" width="40" height="18"/><path class="ob-mi-raiz" d="M86 ' + YD + 'h44v' + r1(hp) + 'H86z"/>';
        if (apo && apo.id === "tirante") s += '<path class="ob-mi-tirante" d="M' + (XB + 14) + ' ' + YD + 'L44 64"/><circle class="ob-mi-pino" cx="44" cy="64" r="3"/>';
        var diag = "";
        for (var x = XB; x < xT - 1; x += 24) {
          var x2 = Math.min(x + 24, xT);
          diag += "M" + r1(x) + " " + YD + "V" + r1(yB) + "M" + r1(x2) + " " + YD + "V" + r1(yB);
          if (trv && trv.fator > 0) diag += "M" + r1(x) + " " + r1(yB) + "L" + r1(x2) + " " + YD;
          if (trv && trv.id === "redundante") diag += "M" + r1(x) + " " + YD + "L" + r1(x2) + " " + r1(yB);
        }
        s += '<g class="ob-mi-trelica' + (esb ? " ob-esboco" : "") + '" style="transform-origin:' + XB + 'px ' + YD + 'px">' +
          '<path class="ob-mi-barras" d="' + diag + '"/><path class="ob-mi-banzo ob-mi-banzo-inf" d="M' + XB + ' ' + r1(yB) + 'H' + r1(xT) + '"/><path class="ob-tabuleiro ob-mi-deck" d="M' + XB + ' ' + YD + 'Q' + r1((XB + xT) / 2) + ' ' + YD + ' ' + r1(xT) + ' ' + YD + '"/>' +
          '<path class="ob-mi-guarda" d="' + guarda(XB, YD, cp) + '"/><path class="ob-trinca" d="M' + (XB + 4) + ' ' + YD + 'l4 ' + r1(hp / 2) + '-3 ' + r1(hp / 3) + ' 4 ' + r1(hp / 4) + '"/>' + bandeira(xT - 4, YD - 12) +
          '<g class="ob-carga ob-carga-visitantes">' + figuras(2, YD, XB + 10) + '</g><g class="ob-carga ob-carga-multidao">' + figuras(4, YD, xT - 72) + '</g><g class="ob-carga ob-carga-festa">' + figuras(5, YD, xT - 90) + '<path class="ob-mi-fogos" d="M' + r1(xT + 20) + ' 60l6-8 6 8M' + r1(xT + 26) + ' 52v-8M' + r1(xT + 40) + ' 70l4-6 4 6"/></g>' +
          '<g class="ob-andantes-planta">' + figuras(2, YD, XB + 6) + "</g></g>" +
          '<g class="ob-cotas"><path d="M' + XB + ' ' + (yB + 14) + 'v-6M' + r1(xT) + ' ' + (yB + 14) + 'v-6M' + XB + ' ' + (yB + 11) + 'H' + r1(xT) + '"/><text x="' + r1((XB + xT) / 2) + '" y="' + (yB + 24) + '" text-anchor="middle">balanço ' + fmt(c, 1) + ' m</text>' +
          '<path d="M' + r1(xT + 10) + ' ' + YD + 'h6M' + r1(xT + 10) + ' ' + r1(yB) + 'h6M' + r1(xT + 13) + ' ' + YD + 'V' + r1(yB) + '"/><text x="' + r1(xT + 20) + '" y="' + r1((YD + yB) / 2 + 3) + '">h = ' + fmt(h, 1) + ' m</text></g>';
        return s;
      },
      deformar: function (el, cfg, px) {
        var c = Number(cfg.balanco), cp = c * ESCM, xT = XB + cp;
        var d = el.querySelector(".ob-mi-deck");
        if (d) d.setAttribute("d", "M" + XB + " " + YD + "Q" + r1((XB + xT) / 2) + " " + r1(YD + px * 0.5) + " " + r1(xT) + " " + r1(YD + px));
        var t = el.querySelector(".ob-mi-trelica");
        if (t) t.style.transform = "rotate(" + r1(Math.atan2(px, cp) * 180 / Math.PI * 0.5) + "deg)";
      },
      quedaPx: { rompe: 30 },
      legendaErguer: "🏗️ Cravando o apoio na rocha, montando a treliça barra a barra, estendendo a plataforma sobre o abismo...",
    },
    mapa: function (sit, dados) {
      if (sit === "terreno") return '<path d="M120 104h36" stroke="' + TINTA + '" stroke-width="1" opacity=".45"/><path d="M122 104v-5M127 104v-5M122 101h5"' + T + ' stroke-width="1" opacity=".6"/><path d="M148 104v-8" stroke="#5a3d22" stroke-width="2.2"/><path d="M140 88h16l-1 8h-14z" fill="#d6c39b"' + T + ' stroke-width="1"/><path d="M143 91.5h10M143 94h6"' + T + ' stroke-width=".8" opacity=".7"/>';
      var caida = sit === "ferida";
      var s = '<path d="M114 104V88l10-4 8 4v16z" fill="#cdbb8c"' + T + ' stroke-width=".9"/><path d="M118 98l-3 3M124 96l-4 4"' + T + ' stroke-width=".7" opacity=".6"/>';
      if (caida) return s + '<path d="M130 88l24 10" stroke="#5a3a1c" stroke-width="2"/><path d="M134 90l6 6M140 88l6 6" stroke="#5a3a1c" stroke-width="1"/><path d="M138 90l3 3-2 3" fill="none" stroke="#a02020" stroke-width="1.1"/>' + fumaca(150, 92);
      return s + '<g class="' + (sit === "fraca" ? "ob-m-range" : "") + '"><path class="ob-mp-deck" d="M128 88h28v2.5h-28z"' + T + ' stroke-width=".7"/><path d="M130 90.5v5h24v-5M136 90.5l6 5M142 90.5l6 5M148 90.5l6 5" fill="none"' + T + ' stroke-width=".8"/><path d="M130 88v-3M138 88v-3M146 88v-3M154 88v-3M130 85.5h24"' + T + ' stroke-width=".6"/></g>' + andantes(130, 82.6, 22) + (sit === "pe" ? bandeirinha(155, 85, !!(dados && dados.ouro)) : "") + (dados && dados.reconstruida ? bronzinho(132, 96) : "");
    },
  };
  function guarda(x0, y, lp) {
    var d = "M" + x0 + " " + (y - 6) + "h" + r1(lp);
    for (var x = x0 + 6; x < x0 + lp; x += 12) d += "M" + r1(x) + " " + y + "v-6";
    return d;
  }
})();
