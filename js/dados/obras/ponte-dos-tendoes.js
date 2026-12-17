/**
 * ponte-dos-tendoes.js — BLOCO 3 · PONTE DOS TENDÕES (ponte pênsil)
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
      figuras = u.figuras, carrocas = u.carrocas, ceu = u.ceu, bandeira = u.bandeira,
      hachura = u.hachura, estagio = u.estagio, fecharVeredito = u.fecharVeredito,
      custoDe = u.custoDe, andantes = u.andantes;

  var MAT = {
    aco: { id: "aco", nome: "Aço trançado", resumo: "escoa a 250 MPa · dúctil: estica e avisa", limite: 250, E: 200, ductil: true, preco: 1.0, moedas: "●●●", runa: "3.4", laudo: "aço trançado, escoamento a 250 MPa, dúctil",
      seda: "Fios de aço trançados: avisam esticando antes de romper. Caros, mas honestos.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M3 15q6-8 12 0t12 0 12 0 6 0" fill="none" stroke="#3b2412" stroke-width="4"/><path d="M3 15q6-8 12 0t12 0 12 0 6 0" fill="none" stroke="#fbf3dc" stroke-width="1.2" stroke-dasharray="3 3"/></svg>' },
    forjado: { id: "forjado", nome: "Ferro forjado", resumo: "escoa a 200 MPa · dúctil, como as pontes de correntes antigas", limite: 200, E: 190, ductil: true, preco: 0.7, moedas: "●●", runa: "3.1", laudo: "ferro forjado, escoamento a 200 MPa, dúctil",
      seda: "Ferro forjado, como nas velhas pontes de correntes. Honesto, mas pede espessura.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><g fill="none" stroke="#3b2412" stroke-width="2.4"><rect x="3" y="9" width="12" height="12" rx="6"/><rect x="12" y="9" width="12" height="12" rx="6"/><rect x="21" y="9" width="12" height="12" rx="6"/><rect x="30" y="9" width="12" height="12" rx="6"/></g></svg>' },
    fundido: { id: "fundido", nome: "Ferro fundido", resumo: "rompe a 150 MPa · frágil: quebra sem aviso", limite: 150, E: 100, ductil: false, fragil: 1.5, preco: 0.5, moedas: "●", runa: "2.3", laudo: "ferro fundido, ruptura à tração a 150 MPa, frágil",
      seda: "Ferro fundido? Duro como pedra... e quebra como pedra. Pergunta ao ferreiro o que acontece quando puxam.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><g fill="#6d6d6d" stroke="#3b2412" stroke-width="1.6"><rect x="3" y="8" width="13" height="14" rx="2"/><rect x="17" y="8" width="13" height="14" rx="2"/><rect x="31" y="8" width="13" height="14" rx="2"/></g><g fill="#fbf3dc" opacity=".8"><circle cx="9" cy="13" r="1.3"/><circle cx="24" cy="17" r="1.1"/><circle cx="37" cy="12" r="1.4"/></g><path d="M22 10l3 4-2 3 3 3" fill="none" stroke="#a02020" stroke-width="1.2"/></svg>' },
  };
  var ANC = {
    rocha: { id: "rocha", nome: "Bloco na rocha", resumo: "segura até 3.000 kN de puxão", capacidade: 3000, preco: 30, falha: "ancora", moedas: "30 moedas", seda: "Rocha. Agora sim alguém segura a outra ponta do cabo.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28l8-16 10 2 8-8 10 10 8 12z" fill="#cdbb8c" stroke="#3b2412" stroke-width="1.4"/><path d="M8 24l-3 3M16 20l-5 5M26 16l-6 6M34 20l-5 5M40 24l-3 3" stroke="#3b2412" stroke-width="1"/><rect x="18" y="16" width="12" height="9" fill="#b39c72" stroke="#3b2412" stroke-width="1.2"/></svg>' },
    areia: { id: "areia", nome: "Bloco na areia", resumo: "segura até 1.000 kN, só pelo atrito", capacidade: 1000, preco: 10, falha: "ancora", moedas: "10 moedas", seda: "Areia... perto é. Firme, veremos.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 20h44v8H2z" fill="#e3d3ad" stroke="#3b2412" stroke-width="1.2"/><path d="M6 24h1M12 26h1M18 23h1M28 25h1M36 23h1M42 26h1" stroke="#3b2412" stroke-width="1.4"/><rect x="18" y="10" width="12" height="10" fill="#b39c72" stroke="#3b2412" stroke-width="1.2"/><path d="M30 15h8l-3-2M38 15l-3 2" fill="none" stroke="#a02020" stroke-width="1.2"/></svg>' },
    torre: { id: "torre", nome: "Só nas torres", resumo: "segura 0 kN de puxão horizontal", capacidade: 0, preco: 0, falha: "torre", moedas: "de graça", seda: "Amarrar só na torre? E quem puxa do outro lado, aprendiz?",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><rect x="21" y="4" width="6" height="24" fill="#8f8a7f" stroke="#3b2412" stroke-width="1.2"/><path d="M24 6q-10 6-18 22M24 6q10 6 18 22" fill="none" stroke="#3b2412" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M4 26h40" stroke="#3b2412" stroke-width="1.2"/><text x="36" y="14" font-size="10" fill="#a02020">?</text></svg>' },
  };
  var EST = [
    { id: "aldeoes", emoji: "🚶", nome: "os aldeões atravessam", q: 12, fator: 1.0, nota: "multidão de 12 kN/m" },
    { id: "carrocas", emoji: "🐴", nome: "as carroças pesadas passam", q: 20, fator: 1.2, nota: "carroças de 20 kN/m, solavanco ×1,2" },
    { id: "tempestade", emoji: "⛈️", nome: "a tempestade castiga o vão", q: 16, fator: 1.4, nota: "vento e chuva de 16 kN/m, rajadas ×1,4" },
  ];
  var L = 60, G = 8, ORC = 170, FOLGA = 3, PRECO_TORRE = 1.5, EXAG = 8;
  var ESC = 200 / 60, X1 = 80, X2 = 280, YD = 140, XA1 = 36, XA2 = 324, YA = 150;

  function geometria(cfg, extraPx) {
    var f = Number(cfg.flecha), fpx = f * ESC, yTop = YD - (f + FOLGA) * ESC, xm = (X1 + X2) / 2, sag = fpx + (extraPx || 0);
    var cabo = "M" + X1 + " " + r1(yTop) + "Q" + xm + " " + r1(yTop + 2 * sag) + " " + X2 + " " + r1(yTop);
    var deck = "M" + (X1 - 12) + " " + YD + "L" + X1 + " " + YD + "Q" + xm + " " + r1(YD + 2 * (extraPx || 0)) + " " + X2 + " " + YD + "L" + (X2 + 12) + " " + YD;
    var pend = "";
    for (var x = X1 + 20; x < X2; x += 20) {
      var t = (x - X1) / (X2 - X1);
      var yc = (1 - t) * (1 - t) * yTop + 2 * (1 - t) * t * (yTop + 2 * sag) + t * t * yTop;
      var yd = YD + 2 * (1 - t) * t * (extraPx || 0);
      pend += "M" + x + " " + r1(yc) + "V" + r1(yd);
    }
    var estais = "M" + XA1 + " " + YA + "L" + X1 + " " + r1(yTop) + "M" + XA2 + " " + YA + "L" + X2 + " " + r1(yTop);
    var P0 = [X1, yTop], C = [xm, yTop + 2 * sag], P2 = [X2, yTop];
    var e = sub(P0, C, P2, 0, 0.34), d = sub(P0, C, P2, 0.66, 1);
    var rompido = "M" + r1(e[0][0]) + " " + r1(e[0][1]) + "Q" + r1(e[1][0]) + " " + r1(e[1][1]) + " " + r1(e[2][0]) + " " + r1(e[2][1]) + "q-6 22 2 38" +
      "M" + r1(d[2][0]) + " " + r1(d[2][1]) + "Q" + r1(d[1][0]) + " " + r1(d[1][1]) + " " + r1(d[0][0]) + " " + r1(d[0][1]) + "q6 22-2 38";
    return { yTop: yTop, cabo: cabo, deck: deck, pend: pend, estais: estais, xm: xm, rompido: rompido };
  }
  function sub(P0, C, P2, a, b) {
    function p(t) { return [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P2[1]]; }
    function tg(t) { return [2 * (1 - t) * (C[0] - P0[0]) + 2 * t * (P2[0] - C[0]), 2 * (1 - t) * (C[1] - P0[1]) + 2 * t * (P2[1] - C[1])]; }
    var A = p(a), B = p(b), tA = tg(a), k = (b - a) / 2;
    return [A, [A[0] + tA[0] * k, A[1] + tA[1] * k], B];
  }
  function traco(d) { return limitar(1.2 + (d - 5) * 0.32, 1.2, 4.2); }

  CAT.obras.bloco3 = {
    id: "bloco3", nome: "Ponte dos Tendões", icone: "🌉", guardia: "Seda, a Tecelã dos Tendões de Aço", emoji: "🪢", orcamento: ORC,
    falas: {
      nova: "Vês o vão, aprendiz? Do outro lado fica o mercado, e ninguém atravessa a nado. Escolhe o cabo, escolhe onde prendê-lo, acerta a flecha e a espessura. O tesoureiro te deu 170 moedas. Os números não mentem; o ferreiro, às vezes.",
      pe: "Ela canta ao vento e não se rompe. Os cabos trabalham como tendões: puxam, avisam, aguentam. Isto é obra de quem leu os números.",
      ouro: "De pé, e ainda sobrou moeda no cofre. Engenheiro bom não é o que gasta mais: é o que sabe onde a força passa.",
      fraca: "De pé... por enquanto. Folga pequena não tem onde errar. Eu, no teu lugar, não dormiria tranquila na próxima grande tempestade.",
      ferida: "Os destroços ainda estão no rio. Não baixes os olhos: toda ponte que caiu ensinou a seguinte a ficar de pé. Lê o laudo, lê a runa e volta à mesa.",
      reconstruida: "Reconstruída! Grava isto: os melhores construtores não são os que nunca erraram, são os que voltaram ao canteiro. A placa de bronze é tua.",
      orcamento: "O tesoureiro cruzou os braços: isso custa mais do que o reino tem. Afina o projeto.",
      voltarFerida: "De volta à mesa. O laudo disse onde a força venceu: mexe ali.", voltarPe: "De volta à mesa. Dá para fazer melhor, ou mais barato?",
    },
    cartas: [
      { id: "material", titulo: "O cabo: material", opcoes: MAT, ordem: ["aco", "forjado", "fundido"] },
      { id: "ancoragem", titulo: "A ancoragem: onde prender", opcoes: ANC, ordem: ["rocha", "areia", "torre"] },
    ],
    ajustes: [
      { id: "flecha", rotulo: "Flecha do cabo", min: 5, max: 12, passo: 0.5, padrao: 7, dica: "Quanto o cabo desce entre as torres. Mais flecha: torres mais altas, cabo puxa menos.",
        formatar: function (v) { return fmt(v, 1) + " m  (1/" + fmt(L / v, 1) + " do vão · torres de " + fmt(v + FOLGA) + " m)"; },
        falas: { baixo: "Cabo esticado como corda de alaúde. Sabes quanto ele vai puxar?", alto: "Torres altas custam pedra, mas o cabo agradece: quanto mais flecha, menos puxão." } },
      { id: "diametro", rotulo: "Espessura do cabo", min: 5, max: 14, passo: 0.5, padrao: 8, dica: "Diâmetro de cada um dos 2 cabos. Tensão = força ÷ área.",
        formatar: function (v) { return fmt(v, 1) + " cm  (área dos 2 cabos: " + fmt(2 * Math.PI * v * v / 4) + " cm²)"; },
        falas: { alto: "Cabo grosso dorme tranquilo. O tesoureiro, não.", baixo: "Fino assim? Lembra: tensão é força dividida por área. Área pequena, tensão grande." } },
    ],
    estagios: EST,
    medidor: { titulo: "Tensão no cabo", valor: function (e) { return fmt(e.tensaoEf) + " MPa"; }, sub: function (e, cfg) { return "limite " + fmt(MAT[cfg.material].limite) + " MPa"; } },
    tiles: [
      { rotulo: "Carga total", valor: function (e) { return fmt(e.cargaTotal) + " kN"; }, sub: function (e) { return fmt(e.w, 1) + " kN/m · " + e.nota; }, vazio: "kN sobre o vão" },
      { rotulo: "Fator de segurança", fs: true, sub: "limite ÷ tensão (meta ≥ 1,5)" },
      { rotulo: "Flecha do tabuleiro", valor: function (e) { return fmt(e.flechaExtra, 1) + " cm"; }, sub: "desenho exagerado " + EXAG + "×" },
      { rotulo: "Puxão na ancoragem", valor: function (e) { return fmt(e.H) + " kN"; }, sub: function (e, cfg) { return "segura " + fmt(ANC[cfg.ancoragem].capacidade) + " kN"; } },
    ],
    escala: function (cfg) { return "1 : 90 · f/L = 1/" + fmt(L / cfg.flecha, 1); },
    calcular: function (cfg) {
      var mat = MAT[cfg.material], anc = ANC[cfg.ancoragem];
      var f = limitar(Number(cfg.flecha), 5, 12), d = limitar(Number(cfg.diametro), 5, 14);
      var area = 2 * Math.PI * Math.pow(d * 10 / 2, 2);
      var r = { completo: !!(mat && anc), areaCm2: area / 100, alturaTorre: f + FOLGA };
      r.custo = custoDe([
        { rotulo: "cabo", valor: mat ? mat.preco * d * d : 0 }, { rotulo: "ancoragem", valor: anc ? anc.preco : 0 }, { rotulo: "torres", valor: 2 * (f + FOLGA) * PRECO_TORRE },
      ], ORC);
      if (!r.completo) return r;
      var Lc = L * (1 + (8 / 3) * Math.pow(f / L, 2));
      var ests = EST.map(function (def, i) {
        var w = G + def.q * def.fator, H = w * L * L / (8 * f), Tn = H * Math.sqrt(1 + Math.pow(4 * f / L, 2));
        var tensao = Tn * 1000 / area, din = def.fator > 1, tEf = mat.ductil ? tensao : tensao * (din ? mat.fragil : 1);
        var e = estagio(def, { indice: i, w: w, cargaTotal: w * L, H: H, T: Tn, tensao: tensao, tensaoEf: tEf, fs: mat.limite / tEf, razao: tEf / mat.limite,
          flechaExtra: (3 * L / (16 * f)) * (Tn * Lc / (mat.E * area)) * 100, cargaTexto: fmt(w * L) + " kN", esforcoTexto: fmt(tEf) + " / " + fmt(mat.limite) + " MPa" });
        e.deflPx = limitar(e.flechaExtra / 100 * ESC * EXAG, 0, 26);
        if (anc.capacidade < H) {
          e.resultado = "falha"; e.falha = anc.falha; e.runa = "3.2";
          e.porque = anc.id === "torre"
            ? "Sem ancoragem, ninguém segura a outra ponta: o cabo puxa o alto das torres para dentro do vão com " + fmt(H) + " kN e elas vergam antes de o primeiro aldeão chegar ao meio. Toda tração precisa de uma reação do outro lado (runa 3.2)."
            : "O cabo puxou a ancoragem com " + fmt(H) + " kN, mas a areia só segurava " + fmt(anc.capacidade) + " kN pelo atrito. O bloco deslizou, o cabo afrouxou e o tabuleiro cedeu. A reação do chão tem de ser tão forte quanto o puxão (runa 3.2).";
        } else if (tEf >= mat.limite) {
          e.resultado = "falha"; e.falha = mat.ductil ? "escoa" : "cabo"; e.runa = mat.ductil ? "3.4" : "2.3";
          e.porque = mat.ductil
            ? "O cabo chegou a " + fmt(tensao) + " MPa, acima do limite de escoamento de " + fmt(mat.limite) + " MPa: passou do limite elástico, esticou de vez e não voltou. O tabuleiro afundou. Mais flecha ou cabo mais grosso (runas 3.4 e 4.1)."
            : "A tensão chegou a " + fmt(tensao) + " MPa e, com o solavanco, vale ×1,5 para um material frágil: " + fmt(tEf) + " MPa contra " + fmt(mat.limite) + " MPa de ruptura. O ferro fundido partiu seco, sem esticar antes. Frágil não avisa (runa 2.3).";
        }
        return e;
      });
      var extras = mat.ductil ? [] : [{ runa: "2.3", texto: "ferro fundido não avisa: pode quebrar de surpresa na grande tempestade, por mais folga que tenha (runa 2.3)" }];
      fecharVeredito(r, ests, extras);
      r.resumo = "Fator de segurança de " + fmt(r.fsMin, 2) + " no pior estágio: há folga para o peso que ninguém previu.";
      r.itens = [
        "<strong>Material:</strong> " + esc(mat.laudo),
        "<strong>Ancoragem:</strong> " + esc(anc.nome.toLowerCase()) + ", segura " + fmt(anc.capacidade) + " kN",
        "<strong>Geometria:</strong> flecha " + fmt(f, 1) + " m (1/" + fmt(L / f, 1) + " do vão), 2 cabos de " + fmt(d, 1) + " cm (área " + fmt(area / 100) + " cm²), torres de " + fmt(f + FOLGA) + " m",
      ];
      r.nota = "Modelo simplificado da Mesa: cabo parabólico com carga uniforme num vão de 60 m, dois cabos, valores de material típicos e arredondados.";
      return r;
    },
    planta: {
      fundo: function () {
        return ceu() +
          '<path class="ob-colina" d="M0 150q40-26 90-14L0 160z"/><path class="ob-colina" d="M360 150q-40-26-90-14l90 24z"/>' +
          '<path class="ob-rio" d="M88 168q92 10 184 0v42H88z"/><path class="ob-onda" d="M120 178q8-3 16 0M180 184q8-3 16 0M240 177q8-3 16 0M150 194q8-3 16 0M210 196q8-3 16 0"/>' +
          '<path class="ob-margem" d="M0 146h88l-10 64H0z"/><path class="ob-margem" d="M360 146h-88l10 64h78z"/><path class="ob-margem-borda" d="M0 146h88M272 146h88"/>' +
          '<path class="ob-hachura" d="' + hachura(14, 162, 6, 12, 6) + hachura(298, 162, 6, 12, -6) + '"/>';
      },
      estrutura: function (cfg) {
        var g = geometria(cfg, 0), mat = MAT[cfg.material], anc = ANC[cfg.ancoragem], esb = !mat || !anc, tr = traco(Number(cfg.diametro));
        var cc = "ob-cabo ob-cabo-" + (mat ? mat.id : "esboco"), s = "";
        if (anc && anc.id === "rocha") s += '<path class="ob-rocha" d="M8 146l10-10 14 2 12 8-4 20H6z"/><path class="ob-rocha" d="M352 146l-10-10-14 2-12 8 4 20h30z"/><path class="ob-hachura-forte" d="M14 150l-6 6M26 148l-10 10M38 150l-10 10M346 150l6 6M334 148l10 10M322 150l10 10"/><rect class="ob-ancora ob-ancora-e" x="26" y="146" width="20" height="14" rx="1"/><rect class="ob-ancora ob-ancora-d" x="314" y="146" width="20" height="14" rx="1"/>';
        else if (anc && anc.id === "areia") s += '<path class="ob-areia" d="M4 146h80v10H4z"/><path class="ob-areia" d="M276 146h80v10h-80z"/><path class="ob-pontos" d="M10 150h1M20 153h1M30 149h1M50 152h1M62 149h1M74 153h1M286 150h1M298 153h1M310 149h1M330 152h1M342 149h1M352 153h1"/><rect class="ob-ancora ob-ancora-e" x="26" y="134" width="20" height="12" rx="1"/><rect class="ob-ancora ob-ancora-d" x="314" y="134" width="20" height="12" rx="1"/>';
        var hT = YD - g.yTop + 6;
        s += '<rect class="ob-torre ob-torre-e' + (esb ? " ob-esboco" : "") + '" x="' + (X1 - 4) + '" y="' + r1(g.yTop) + '" width="8" height="' + r1(hT) + '"/><rect class="ob-torre ob-torre-d' + (esb ? " ob-esboco" : "") + '" x="' + (X2 - 4) + '" y="' + r1(g.yTop) + '" width="8" height="' + r1(hT) + '"/>' +
          '<path class="ob-torre-base" d="M' + (X1 - 8) + ' ' + (YD + 6) + 'h16v4h-16zM' + (X2 - 8) + ' ' + (YD + 6) + 'h16v4h-16z"/>';
        if (anc && anc.id !== "torre") s += '<path class="' + cc + ' ob-estais" d="' + g.estais + '" style="stroke-width:' + tr + 'px"/>';
        else if (anc) s += '<path class="ob-no" d="M' + (X1 - 6) + ' ' + r1(g.yTop + 2) + 'h12M' + (X2 - 6) + ' ' + r1(g.yTop + 2) + 'h12"/>';
        s += '<path class="' + cc + ' ob-cabo-principal' + (esb ? " ob-esboco" : "") + '" d="' + g.cabo + '" style="stroke-width:' + tr + 'px"/>';
        if (mat && mat.id === "aco") s += '<path class="ob-cabo-brilho ob-def-cabo" d="' + g.cabo + '" style="stroke-width:' + Math.max(0.6, tr * 0.35) + 'px"/>';
        if (mat && mat.id === "forjado") s += '<path class="ob-cabo-elos ob-def-cabo" d="' + g.cabo + '" style="stroke-width:' + Math.max(0.8, tr * 0.45) + 'px"/>';
        if (mat && mat.id === "fundido") s += '<path class="ob-cabo-bolhas ob-def-cabo" d="' + g.cabo + '" style="stroke-width:' + Math.max(0.8, tr * 0.4) + 'px"/>';
        s += '<path class="ob-pendurais' + (esb ? " ob-esboco" : "") + '" d="' + g.pend + '"/><path class="ob-tabuleiro' + (esb ? " ob-esboco" : "") + '" d="' + g.deck + '"/>' +
          '<path class="ob-trinca" d="M' + (g.xm - 6) + ' ' + (YD - 3) + 'l5 8-4 5 6 6"/>' +
          '<path class="ob-cabo-rompido" d="' + g.rompido + '" style="stroke-width:' + Math.max(1.6, tr) + 'px"/>' + bandeira(X1, g.yTop) +
          '<g class="ob-cotas"><path d="M' + X1 + ' 196V190M' + X2 + ' 196V190M' + X1 + ' 193H' + X2 + '"/><text x="' + g.xm + '" y="205" text-anchor="middle">vão ' + fmt(L) + ' m</text>' +
          '<path d="M' + (g.xm + 46) + ' ' + r1(g.yTop) + 'H' + (g.xm + 54) + 'M' + (g.xm + 46) + ' ' + r1(g.yTop + Number(cfg.flecha) * ESC) + 'H' + (g.xm + 54) + 'M' + (g.xm + 50) + ' ' + r1(g.yTop) + 'V' + r1(g.yTop + Number(cfg.flecha) * ESC) + '"/>' +
          '<text x="' + (g.xm + 56) + '" y="' + r1(g.yTop + Number(cfg.flecha) * ESC / 2 + 3.5) + '">f = ' + fmt(cfg.flecha, 1) + ' m</text></g>' +
          '<g class="ob-carga ob-carga-aldeoes">' + figuras(5, YD) + '</g><g class="ob-carga ob-carga-carrocas">' + carrocas(2, YD) + '</g><g class="ob-andantes-planta">' + figuras(3, YD) + "</g>";
        return s;
      },
      deformar: function (el, cfg, px) {
        var g = geometria(cfg, px);
        var c = el.querySelector(".ob-cabo-principal"), p = el.querySelector(".ob-pendurais"), t = el.querySelector(".ob-tabuleiro");
        if (c) c.setAttribute("d", g.cabo);
        el.querySelectorAll(".ob-def-cabo").forEach(function (e) { e.setAttribute("d", g.cabo); });
        if (p) p.setAttribute("d", g.pend);
        if (t) t.setAttribute("d", g.deck);
      },
      quedaPx: { escoa: 40, ancora: 30 },
      legendaErguer: "🏗️ Erguendo as torres, lançando os cabos, assentando o tabuleiro...",
    },
    mapa: function (sit, dados) {
      var bronze = !!(dados && dados.reconstruida), ouro = !!(dados && dados.ouro);
      if (sit === "terreno") return '<path d="M98 113h58" stroke="' + TINTA + '" stroke-width="1" opacity=".45"/><path d="M102 113v-5M107 113v-5M102 110h5M146 113v-5M151 113v-5M146 110h5"' + T + ' stroke-width="1" opacity=".6"/><path d="M126 113v-9" stroke="#5a3d22" stroke-width="2.4"/><path d="M115 96h22l-1 9h-20z" fill="#d6c39b"' + T + ' stroke-width="1.1"/><path d="M118 100h16M118 102.5h10"' + T + ' stroke-width=".9" opacity=".7"/><path d="M131 100.5l3 3M134 100.5l-3 3"' + T + ' stroke-width=".9" opacity=".7"/>';
      var s = '<rect x="94" y="109" width="7" height="5" fill="#b39c72"' + T + ' stroke-width=".8"/><rect x="151" y="109" width="7" height="5" fill="#b39c72"' + T + ' stroke-width=".8"/>' +
        '<rect x="106" y="91" width="4" height="22" fill="#8f8a7f"' + T + ' stroke-width=".9"/><rect x="144" y="91" width="4" height="22" fill="#8f8a7f"' + T + ' stroke-width=".9"' + (sit === "ferida" ? ' transform="rotate(-14 146 113)"' : "") + "/>";
      if (sit === "ferida") return s + '<path d="M97 111L108 91Q127 120 143 99" fill="none"' + T + ' stroke-width="1.2"/><path d="M143 99q4 6 2 12" fill="none" stroke="#a02020" stroke-width="1.1" stroke-dasharray="2 1.5"/><path class="ob-mp-deck" d="M98 105h26v3H98z"' + T + ' stroke-width=".8"/><path class="ob-mp-deck" d="M126 108l28-6 1 3-28 7z"' + T + ' stroke-width=".8"/><path d="M122 103l2 4-2 3 3 3" fill="none" stroke="#a02020" stroke-width="1.2"/><g class="ob-mp-fumaca"><circle cx="138" cy="100" r="2.2"/><circle cx="141" cy="95" r="2.8"/><circle cx="145" cy="89" r="3.2"/></g>';
      s += '<path d="M97 111L108 91Q127 112 146 91L157 111" fill="none"' + T + ' stroke-width="1.2"/><path d="M114 97.5v8M120 100.5v5M127 101.5v4M134 100.5v5M140 97.5v8" fill="none"' + T + ' stroke-width=".6"/>' +
        '<path class="ob-mp-deck' + (sit === "fraca" ? " ob-m-range" : "") + '" d="M98 105h58v3H98z"' + T + ' stroke-width=".8"/>' + andantes(100, 101.6, 54);
      if (sit === "pe") s += '<path d="M108 91V84"' + T + ' stroke-width=".9"/><path d="M108 84l6 2.2-6 2.2z" fill="' + (ouro ? "#d4af37" : "#fbf3dc") + '"' + T + ' stroke-width=".6"/>';
      if (bronze) s += '<rect x="122" y="109" width="10" height="3.5" rx=".6" fill="#b08850"' + T + ' stroke-width=".5"/>';
      return s;
    },
  };
})();
