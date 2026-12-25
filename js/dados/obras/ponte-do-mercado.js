/**
 * ponte-do-mercado.js — BLOCO 2 · PONTE DO MERCADO (viga biapoiada: medir, calcular, ensaiar)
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
      estagio = u.estagio, fecharVeredito = u.fecharVeredito, custoDe = u.custoDe,
      andantes = u.andantes, fumaca = u.fumaca, placaTerreno = u.placaTerreno,
      bandeirinha = u.bandeirinha, bronzinho = u.bronzinho;

  var MED = {
    corrente: { id: "corrente", nome: "Medir com a corrente", resumo: "corrente de agrimensor, três vezes · vão exato: 24,0 m", Lv: 24, preco: 10, moedas: "10 moedas", runa: "2.1", laudo: "vão medido com corrente de agrimensor: 24,0 m",
      seda: "Medir três vezes, cortar uma. Vinte e quatro metros exatos. Agora sim calculamos.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M3 20h42" stroke="#3b2412" stroke-width="1.6"/><path d="M3 15v10M45 15v10M10 18v4M17 18v4M24 16v8M31 18v4M38 18v4" stroke="#3b2412" stroke-width="1.2"/><text x="20" y="11" font-size="8" fill="#3b2412">24 m</text></svg>' },
    planta: { id: "planta", nome: "Confiar na planta antiga", resumo: "o rio mudou: a viga vem com 23,0 m · apoio curto", Lv: 23, preco: 0, moedas: "de graça", runa: "2.1", fraca: true, laudo: "vão tirado de uma planta antiga: viga de 23,0 m para um vão de 24,0 m",
      seda: "A planta antiga? Rios se movem, margens desbarrancam. Um metro a menos de viga é um apoio no fio da navalha.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M6 4h30l6 6v18H6z" fill="#e9dcbc" stroke="#3b2412" stroke-width="1.2"/><path d="M10 12h22M10 17h18M10 22h24" stroke="#3b2412" stroke-width="1" opacity=".6"/><path d="M30 6l4 6" stroke="#a02020" stroke-width="1.2"/></svg>' },
    olho: { id: "olho", nome: "Estimar a olho", resumo: "'uns vinte metros' · a viga vem com 20,5 m", Lv: 20.5, preco: 0, moedas: "de graça", runa: "2.1", laudo: "vão estimado a olho: viga de 20,5 m para um vão de 24,0 m",
      seda: "A olho?! No Condado, um milímetro separa o monumento da ruína. Ajusta o monóculo.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M6 15q18-16 36 0q-18 16-36 0z" fill="#fbf3dc" stroke="#3b2412" stroke-width="1.4"/><circle cx="24" cy="15" r="5" fill="#3b2412"/><text x="34" y="27" font-size="9" fill="#a02020">?</text></svg>' },
  };
  var ENS = {
    completo: { id: "completo", nome: "Ensaio de carga completo", resumo: "carroças de pedra antes de abrir · defeito escondido aparece", fe: 1.0, preco: 20, moedas: "20 moedas", runa: "2.6", laudo: "ensaio de carga completo antes de abrir",
      seda: "Ensaio completo: um erro no teste custa trocados de cobre; na feira lotada, custa o reino.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M4 22h40" stroke="#3b2412" stroke-width="2.4"/><rect x="12" y="8" width="10" height="10" fill="#6d6d6d" stroke="#3b2412" stroke-width="1.2"/><rect x="26" y="8" width="10" height="10" fill="#6d6d6d" stroke="#3b2412" stroke-width="1.2"/><path d="M4 22l-2 6M44 22l2 6" stroke="#3b2412" stroke-width="1.2"/><path d="M38 4l3 3 5-6" fill="none" stroke="#3e5a2b" stroke-width="1.6"/></svg>' },
    parcial: { id: "parcial", nome: "Ensaio rápido", resumo: "uma carroça, um olhar · pega parte dos defeitos (capacidade ×0,85)", fe: 0.85, preco: 8, moedas: "8 moedas", runa: "2.6", laudo: "ensaio rápido, capacidade considerada ×0,85",
      seda: "Um ensaio rápido vê a metade. A outra metade, só a feira descobre.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M4 22h40" stroke="#3b2412" stroke-width="2.4"/><rect x="19" y="8" width="10" height="10" fill="#6d6d6d" stroke="#3b2412" stroke-width="1.2"/><path d="M4 22l-2 6M44 22l2 6" stroke="#3b2412" stroke-width="1.2"/></svg>' },
    nenhum: { id: "nenhum", nome: "Sem ensaio", resumo: "abrir logo · um defeito escondido vale capacidade ×0,7", fe: 0.7, preco: 0, moedas: "de graça", runa: "2.6", laudo: "sem ensaio: capacidade considerada ×0,7 (defeito escondido)",
      seda: "Abrir sem testar? Então a feira é o teu laboratório, e os feirantes, os teus pesos.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M4 22h40" stroke="#3b2412" stroke-width="2.4"/><path d="M4 22l-2 6M44 22l2 6" stroke="#3b2412" stroke-width="1.2"/><path d="M22 10l4 7-3 4 4 5" fill="none" stroke="#a02020" stroke-width="1.4"/><text x="30" y="12" font-size="9" fill="#a02020">?</text></svg>' },
  };
  var EST = [
    { id: "feira", emoji: "🧺", nome: "a feira abre", q: 16, fator: 1.0, nota: "barracas e gente 16 kN/m" },
    { id: "carrocas", emoji: "🐴", nome: "as carroças pesadas passam", q: 20, fator: 1.2, nota: "carroças 20 kN/m, solavanco ×1,2" },
    { id: "procissao", emoji: "🎺", nome: "a procissão marcha no mesmo passo", q: 20, fator: 1.4, nota: "multidão em ritmo 20 kN/m ×1,4" },
  ];
  var L = 24, GD = 12, ORC = 170, E = 200e6, XA = 70, XB = 290, YD = 140, ESCP = 220 / 24;
  CAT.obras.bloco2 = {
    id: "bloco2", nome: "Ponte do Mercado", icone: "🌁", guardia: "Voltério, o Barão das Engrenagens", emoji: "⚙️", orcamento: ORC,
    falas: {
      nova: "Precisão, aprendiz! O mercado quer uma ponte de vigas sobre o canal. Primeiro: quanto mede o vão? Depois: ensaias antes de abrir? Então escolhes a altura e o número de vigas. 170 moedas, e nem uma a mais.",
      pe: "Calibração perfeita. Medida certa, viga certa, ensaio feito. O Condado atravessa em paz.",
      ouro: "De pé e dentro de 80% do orçamento. Vigas altas e poucas: tu entendeste que a altura entra ao quadrado.",
      fraca: "De pé... por um fio. Ou o apoio é curto, ou a folga é. Um milímetro separa o monumento da ruína.",
      ferida: "Ruiu. No Condado, um erro de medida ou um defeito escondido custa a ponte inteira. Lê o laudo, lê a runa, mede de novo.",
      reconstruida: "Reconstruída, e com a medida certa. A placa de bronze é tua, aprendiz da precisão.",
      orcamento: "O tesoureiro cruzou os braços: isso custa mais do que o Condado tem. Afina o projeto.",
      voltarFerida: "De volta à mesa. O laudo apontou: medida, ensaio ou viga. Mexe ali.", voltarPe: "De volta à mesa. Dá para fazer mais barato? Pensa na altura da viga.",
    },
    cartas: [
      { id: "medicao", titulo: "O vão: como medir", opcoes: MED, ordem: ["corrente", "planta", "olho"] },
      { id: "ensaio", titulo: "Antes de abrir: ensaiar?", opcoes: ENS, ordem: ["completo", "parcial", "nenhum"] },
    ],
    ajustes: [
      { id: "altura", rotulo: "Altura da viga", min: 0.4, max: 1.4, passo: 0.1, padrao: 0.8, dica: "A capacidade cresce com a altura ao quadrado. O custo, só com a altura.",
        formatar: function (v) { return fmt(v, 1) + " m  (capacidade por viga " + fmt(3125 * v * v) + " kN·m)"; },
        falas: { alto: "Viga alta: resiste ao quadrado e custa na razão. É a melhor moeda que o Condado gasta.", baixo: "Baixa assim, ela verga só de olhar. A altura entra ao quadrado, aprendiz." } },
      { id: "vigas", rotulo: "Número de vigas", min: 2, max: 6, passo: 1, padrao: 3, dica: "Vigas lado a lado dividem a carga. Mais vigas, mais aço.",
        formatar: function (v) { return fmt(v) + " vigas de aço"; },
        falas: { alto: "Seis vigas? Dividem bem a carga, mas o tesoureiro conta cada uma.", baixo: "Duas vigas só. Se uma tiver defeito, a outra carrega tudo." } },
    ],
    estagios: EST,
    medidor: { titulo: "Momento na viga", valor: function (e) { return fmt(e.M) + " kN·m"; }, sub: function (e) { return "capacidade " + fmt(e.cap) + " kN·m"; } },
    tiles: [
      { rotulo: "Carga total", valor: function (e) { return fmt(e.cargaTotal) + " kN"; }, sub: function (e) { return fmt(e.w) + " kN/m · " + e.nota; }, vazio: "kN sobre o vão" },
      { rotulo: "Fator de segurança", fs: true, sub: "capacidade ÷ momento (meta ≥ 1,5)" },
      { rotulo: "Flecha da viga", valor: function (e) { return fmt(e.flecha, 1) + " cm"; }, sub: function (e) { return "1/" + fmt(L * 100 / Math.max(e.flecha, 0.01)) + " do vão"; } },
      { rotulo: "Vigas", valor: function (e, cfg) { return fmt(cfg.vigas) + " × " + fmt(cfg.altura, 1) + " m"; }, sub: function (e) { return "com " + fmt(e.Lv, 1) + " m de comprimento"; } },
    ],
    escala: function () { return "1 : 110 · vão de 24 m"; },
    calcular: function (cfg) {
      var med = MED[cfg.medicao], ens = ENS[cfg.ensaio];
      var Hv = limitar(Number(cfg.altura), 0.4, 1.4), n = Math.round(limitar(Number(cfg.vigas), 2, 6));
      var r = { completo: !!(med && ens) };
      r.custo = custoDe([{ rotulo: "vigas", valor: n * Hv * L * 2 }, { rotulo: "medição", valor: med ? med.preco : 0 }, { rotulo: "ensaio", valor: ens ? ens.preco : 0 }], ORC);
      if (!r.completo) return r;
      var cap = n * 3125 * Hv * Hv * ens.fe, I = n * 0.00625 * Hv * Hv * Hv;
      var ests = EST.map(function (def, i) {
        var w = GD + def.q * def.fator, M = w * L * L / 8, flecha = 5 * w * Math.pow(L, 4) / (384 * E * I) * 100;
        var e = estagio(def, { indice: i, w: w, cargaTotal: w * L, M: M, cap: cap, flecha: flecha, Lv: med.Lv, fs: cap / M, razao: M / cap, cargaTexto: fmt(w * L) + " kN", esforcoTexto: fmt(M) + " / " + fmt(cap) + " kN·m", deflPx: limitar(flecha / 100 * ESCP * 6, 0, 22) });
        if (med.Lv < L - 1.5) { e.resultado = "falha"; e.falha = "curta"; e.runa = "2.1"; e.porque = "Mediste a olho: a viga veio com " + fmt(med.Lv, 1) + " m para um vão de " + fmt(L, 1) + " m. Faltaram " + fmt(L - med.Lv, 1) + " m: ela não alcançou a outra margem e caiu no canal antes de a feira abrir. Mede três vezes (runa 2.1)."; }
        else if (M >= cap) { e.resultado = "falha"; e.falha = "rompe"; e.runa = ens.fe < 1 ? "2.6" : "2.3"; e.porque = "O momento chegou a " + fmt(M) + " kN·m e as vigas só aguentavam " + fmt(cap) + (ens.fe < 1 ? " (uma delas tinha um defeito escondido que o ensaio teria mostrado)" : "") + ". Romperam no meio do vão (runa " + (ens.fe < 1 ? "2.6" : "2.3") + ")."; }
        return e;
      });
      var extras = med.fraca ? [{ runa: "2.1", texto: "a viga de 23 m apoia só meio metro em cada margem: qualquer recuo a derruba (runa 2.1)" }] : [];
      fecharVeredito(r, ests, extras);
      r.resumo = "Fator de segurança de " + fmt(r.fsMin, 2) + " no pior estágio e medida conferida.";
      r.itens = ["<strong>Medição:</strong> " + esc(med.laudo), "<strong>Ensaio:</strong> " + esc(ens.laudo),
        "<strong>Vigas:</strong> " + fmt(n) + " vigas de aço com " + fmt(Hv, 1) + " m de altura (capacidade " + fmt(cap) + " kN·m)"];
      r.nota = "Modelo simplificado da Mesa: viga biapoiada, M = wL²/8, capacidade ≈ 3.125·H² kN·m por viga, flecha 5wL⁴/384EI.";
      return r;
    },
    planta: {
      fundo: function () {
        return ceu() + '<path class="ob-rio" d="M' + XA + ' 160q110 8 ' + (XB - XA) + ' 0v50H' + XA + 'z"/><path class="ob-onda" d="M110 172q8-3 16 0M180 178q8-3 16 0M250 171q8-3 16 0"/>' +
          '<path class="ob-margem" d="M0 146h' + XA + 'l-6 64H0z"/><path class="ob-margem" d="M360 146h-' + (360 - XB) + 'l6 64h64z"/><path class="ob-margem-borda" d="M0 146h' + XA + 'M' + XB + ' 146h70"/>' +
          '<rect class="ob-fundacao" x="' + (XA - 14) + '" y="138" width="14" height="30"/><rect class="ob-fundacao" x="' + XB + '" y="138" width="14" height="30"/>';
      },
      estrutura: function (cfg) {
        var med = MED[cfg.medicao], ens = ENS[cfg.ensaio], esb = !med || !ens;
        var Hv = Number(cfg.altura), n = Math.round(Number(cfg.vigas)), hp = Math.max(4, Hv * ESCP * 1.6), Lv = med ? med.Lv : L, lp = Lv * ESCP;
        var x0 = XA - 8, s = "";
        s += '<g class="ob-pm-viga' + (esb ? " ob-esboco" : "") + '" style="transform-origin:' + x0 + 'px ' + YD + 'px">' +
          '<rect class="ob-pm-aco" x="' + x0 + '" y="' + YD + '" width="' + r1(lp) + '" height="' + r1(hp) + '"/><path class="ob-pm-vigas-linhas" d="' + linhas(x0, YD, lp, hp, n) + '"/>' +
          '<path class="ob-tabuleiro ob-pm-deck" d="M' + x0 + ' ' + YD + 'Q' + r1(x0 + lp / 2) + ' ' + YD + ' ' + r1(x0 + lp) + ' ' + YD + '"/>' +
          '<path class="ob-pm-guarda" d="' + guarda(x0, YD, lp) + '"/>' +
          '<g class="ob-pm-barracas"><path d="M' + (x0 + 30) + ' ' + (YD - 2) + 'l6-12 6 12zM' + (x0 + 32) + ' ' + (YD - 2) + 'v-6h8v6M' + (x0 + lp - 60) + ' ' + (YD - 2) + 'l6-12 6 12zM' + (x0 + lp - 58) + ' ' + (YD - 2) + 'v-6h8v6"/></g>' +
          '<path class="ob-trinca" d="M' + r1(x0 + lp / 2 - 3) + ' ' + YD + 'l5 ' + r1(hp / 2) + '-4 ' + r1(hp / 3) + ' 5 ' + r1(hp / 3) + '"/>' +
          (med && med.fraca ? '<path class="ob-pm-apoio-curto" d="M' + r1(x0 + lp - 4) + ' ' + (YD + hp + 2) + 'l4 6M' + r1(x0 + lp) + ' ' + (YD + hp + 2) + 'l-4 6"/>' : "") + bandeira(x0 + lp / 2, YD - 14) + "</g>" +
          '<g class="ob-pm-secao"><rect class="ob-pm-secao-caixa" x="300" y="48" width="52" height="30" rx="2"/>' + secao(n, Hv) + '<text class="ob-pm-secao-txt" x="326" y="86" text-anchor="middle">' + fmt(n) + " vigas · " + fmt(Hv, 1) + " m</text></g>" +
          '<g class="ob-cotas" transform="translate(0 -3.5)"><path d="M' + XA + ' 200v-6M' + XB + ' 200v-6M' + XA + ' 197H' + XB + '"/><text x="180" y="208" text-anchor="middle">vão real 24,0 m · viga de ' + fmt(Lv, 1) + ' m</text></g>' +
          '<g class="ob-carga ob-carga-feira">' + figuras(6, YD, 0) + '</g><g class="ob-carga ob-carga-carrocas">' + carrocas(2, YD, 0) + '</g><g class="ob-carga ob-carga-procissao">' + figuras(9, YD, 0) + '<path class="ob-pm-estandarte" d="M60 ' + (YD - 11) + 'v-16l10 3-10 3"/></g>' +
          '<g class="ob-andantes-planta">' + figuras(3, YD, 20) + "</g>";
        return s;
      },
      deformar: function (el, cfg, px) {
        var med = MED[cfg.medicao], Lv = med ? med.Lv : L, lp = Lv * ESCP, x0 = XA - 8;
        var d = el.querySelector(".ob-pm-deck");
        if (d) d.setAttribute("d", "M" + x0 + " " + YD + "Q" + r1(x0 + lp / 2) + " " + r1(YD + 2 * px) + " " + r1(x0 + lp) + " " + YD);
        var a = el.querySelector(".ob-pm-aco");
        if (a) a.style.transform = "translateY(" + r1(px * 0.5) + "px)";
      },
      quedaPx: { rompe: 30 },
      legendaErguer: "🏗️ Medindo as margens, içando as vigas, assentando o tabuleiro...",
    },
    mapa: function (sit, dados) {
      if (sit === "terreno") return placaTerreno(100, 104);
      var caida = sit === "ferida";
      var s = '<rect x="132" y="94" width="6" height="8" fill="#b39c72"' + T + ' stroke-width=".8"/><rect x="152" y="94" width="6" height="8" fill="#b39c72"' + T + ' stroke-width=".8"/><path d="M138 100q7 3 14 0" fill="none" stroke="#5a7f9a" stroke-width="1"/>';
      if (caida) return s + '<path d="M136 94l20 8" stroke="' + TINTA + '" stroke-width="2.4"/><path d="M146 92l3 3-2 3" fill="none" stroke="#a02020" stroke-width="1.1"/>' + fumaca(148, 90);
      return s + '<path class="ob-mp-deck' + (sit === "fraca" ? " ob-m-range" : "") + '" d="M131 92h28v3h-28z"' + T + ' stroke-width=".8"/><path d="M133 92v-3M139 92v-3M145 92v-3M151 92v-3M157 92v-3M133 89.5h24"' + T + ' stroke-width=".6"/>' + andantes(133, 86.6, 22) + (sit === "pe" ? bandeirinha(145, 89, !!(dados && dados.ouro)) : "") + (dados && dados.reconstruida ? bronzinho(140, 96) : "");
    },
  };
  function linhas(x0, y, lp, hp, n) {
    var d = "";
    for (var i = 1; i < Math.min(n, 4); i++) d += "M" + x0 + " " + r1(y + hp * i / Math.min(n, 4)) + "h" + r1(lp);
    return d;
  }
  function guarda(x0, y, lp) {
    var d = "M" + x0 + " " + (y - 5) + "h" + r1(lp);
    for (var x = x0 + 6; x < x0 + lp; x += 14) d += "M" + r1(x) + " " + y + "v-5";
    return d;
  }
  function secao(n, Hv) {
    var s = "", larg = 44 / n, hh = Math.max(4, Hv * 16);
    for (var i = 0; i < n; i++) {
      var cx = 304 + larg * (i + 0.5);
      s += '<path class="ob-pm-i" d="M' + r1(cx - larg * 0.3) + ' ' + r1(74 - hh) + 'h' + r1(larg * 0.6) + 'M' + r1(cx) + ' ' + r1(74 - hh) + 'V74M' + r1(cx - larg * 0.3) + ' 74h' + r1(larg * 0.6) + '"/>';
    }
    return s;
  }
})();
