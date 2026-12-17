/**
 * sino-da-forja.js — BLOCO 4 · SINO DA FORJA (tirante: tensão, canto vivo e fadiga)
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
      figuras = u.figuras, ceu = u.ceu, bandeira = u.bandeira, estagio = u.estagio,
      fecharVeredito = u.fecharVeredito, custoDe = u.custoDe, andantes = u.andantes,
      fumaca = u.fumaca, bandeirinha = u.bandeirinha, bronzinho = u.bronzinho;

  var MAT = {
    aco: { id: "aco", nome: "Tirante de aço", resumo: "escoa a 250 MPa · abaixo de 150 MPa aguenta badaladas sem fim", limite: 250, fadiga: 150, ductil: true, preco: 2.5, moedas: "●●", runa: "4.4", laudo: "tirante de aço, escoamento 250 MPa, limite de fadiga 150 MPa",
      seda: "Aço: aguenta o puxão e, se a tensão ficar abaixo do limite de fadiga, badala para sempre.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><rect x="21" y="2" width="6" height="26" rx="1" fill="#8f8a7f" stroke="#3b2412" stroke-width="1.3"/><path d="M24 6v18" stroke="#fbf3dc" stroke-width="1" stroke-dasharray="2 3"/></svg>' },
    fundido: { id: "fundido", nome: "Tirante de ferro fundido", resumo: "rompe a 150 MPa · frágil: o badalo bate e ele não avisa", limite: 150, fragil: 1.5, ductil: false, preco: 1.2, moedas: "●", runa: "2.3", laudo: "tirante de ferro fundido, ruptura 150 MPa, frágil",
      seda: "Ferro fundido segurando um sino que balança? Cada badalada é um soco. Frágil não aguenta soco.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><rect x="20" y="2" width="8" height="26" rx="1" fill="#6d6d6d" stroke="#3b2412" stroke-width="1.3"/><circle cx="24" cy="10" r="1.2" fill="#fbf3dc"/><circle cx="25" cy="20" r="1" fill="#fbf3dc"/><path d="M22 14l3 3-2 3" fill="none" stroke="#a02020" stroke-width="1.2"/></svg>' },
    aluminio: { id: "aluminio", nome: "Tirante de alumínio", resumo: "leve e bonito · escoa a 240 MPa · sem limite de fadiga: um dia cede", limite: 240, fadiga: 100, ductil: true, semLimite: true, preco: 3.5, moedas: "●●●", runa: "4.4", laudo: "tirante de alumínio, 240 MPa, sem limite de fadiga",
      seda: "Alumínio: leve, brilhante... e sem limite de fadiga. Com badaladas suficientes, sempre acaba cedendo.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><rect x="21" y="2" width="6" height="26" rx="1" fill="#dfe3e6" stroke="#3b2412" stroke-width="1.3"/><path d="M23 4v22" stroke="#fff" stroke-width="1.2"/></svg>' },
  };
  var LIG = {
    olhal: { id: "olhal", nome: "Olhal forjado e pino", resumo: "cantos arredondados · concentração de tensão ×1,0", kt: 1.0, preco: 15, moedas: "15 moedas", runa: "4.4", laudo: "olhal forjado com pino, cantos arredondados (Kt 1,0)",
      seda: "Olhal forjado, cantos redondos: a força escorrega suave, sem canto onde a trinca nasça.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><circle cx="24" cy="10" r="7" fill="none" stroke="#3b2412" stroke-width="2.4"/><rect x="21" y="16" width="6" height="12" fill="#8f8a7f" stroke="#3b2412" stroke-width="1.2"/><circle cx="24" cy="10" r="2.5" fill="#3b2412"/></svg>' },
    solda: { id: "solda", nome: "Solda improvisada de canto vivo", resumo: "canto reto · concentração de tensão ×2,0", kt: 2.0, preco: 5, moedas: "5 moedas", runa: "4.4", laudo: "solda improvisada com canto vivo (Kt 2,0)",
      seda: "Solda de canto vivo? É ali, no cantinho reto, que a trinca mora e espera.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M8 6h32v6H27v16h-6V12H8z" fill="#8f8a7f" stroke="#3b2412" stroke-width="1.2"/><path d="M27 12l3 4-2 3 3 4" fill="none" stroke="#a02020" stroke-width="1.3"/></svg>' },
    corda: { id: "corda", nome: "Amarra de corda", resumo: "barata · rompe a 40 kN · esgarça com o tempo", kt: 1.0, cordaKN: 40, preco: 2, moedas: "2 moedas", runa: "4.6", fraca: true, laudo: "amarra de corda, 40 kN, esgarça com o uso",
      seda: "Corda? Para pendurar o sino do padeiro, talvez. Este é o sino da forja.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M24 2q-6 6 0 12t0 12" fill="none" stroke="#a8733d" stroke-width="3.5"/><path d="M24 2q6 6 0 12t0 12" fill="none" stroke="#6b4a2b" stroke-width="1.5"/></svg>' },
  };
  var EST = [
    { id: "pendurar", emoji: "🔔", nome: "o sino é pendurado", fator: 1.0, nota: "só o peso do sino" },
    { id: "badalar", emoji: "🔊", nome: "o sino badala", fator: 2.0, nota: "o balanço dobra o puxão (×2,0)" },
    { id: "festa", emoji: "🎉", nome: "festa da colheita: 10.000 badaladas", fator: 2.0, fadiga: true, nota: "×2,0 repetido 10.000 vezes" },
  ];
  var ORC = 150, M_MIN = 3000, PORTICO = 30, XC = 180, YV = 72, YC = 146;
  CAT.obras.bloco4 = {
    id: "bloco4", nome: "Sino da Forja", icone: "🔔", guardia: "Brutus, o Titã das Colunas", emoji: "💪", orcamento: ORC,
    falas: {
      nova: "HA! A forja quer um sino que se ouça no vale inteiro: pelo menos 3.000 kg de bronze. Escolhe o tirante, escolhe como prendê-lo, acerta a massa e a espessura. 150 moedas. Lembra: cada badalada é um soco no tirante.",
      pe: "Agora sim! Badala, badala e o tirante nem sente. Tensão baixa, canto redondo: a fadiga não acha onde entrar.",
      ouro: "Sino grande, tirante justo, cofre com sobra. Força não é grossura: é saber onde a tensão passa.",
      fraca: "Está pendurado... mas rangeu. Folga curta, material que cansa ou corda que esgarça. Reforça antes da festa.",
      ferida: "CAIU! O sino está no chão da forja. Não foi o peso: foi o soco repetido, ou o canto vivo. Lê o laudo e volta.",
      reconstruida: "Pendurado de novo, e desta vez para ficar. A placa de bronze é tua, igual ao sino.",
      orcamento: "O tesoureiro cruzou os braços: isso custa mais do que a forja tem. Afina o projeto.",
      voltarFerida: "De volta à mesa. O laudo disse: tensão, canto vivo ou fadiga. Mexe ali.", voltarPe: "De volta à mesa. Sino maior? Tirante mais fino? Vê a tensão.",
    },
    cartas: [
      { id: "material", titulo: "O tirante: material", opcoes: MAT, ordem: ["aco", "fundido", "aluminio"] },
      { id: "ligacao", titulo: "A ligação: como prender", opcoes: LIG, ordem: ["olhal", "solda", "corda"] },
    ],
    ajustes: [
      { id: "massa", rotulo: "Massa do sino", min: 1000, max: 12000, passo: 500, padrao: 4000, dica: "Sino pesado soa longe e puxa forte: peso = massa × 9,81.",
        formatar: function (v) { return fmt(v) + " kg  (peso " + fmt(v * 9.81 / 1000, 1) + " kN" + (v >= M_MIN ? ", ouve-se no vale" : ", baixo demais: mínimo " + fmt(M_MIN) + " kg") + ")"; },
        falas: { alto: "Doze toneladas? O sino do rei! Vê quanto bronze o cofre paga.", baixo: "Mil quilos? Sininho de capela. A forja quer trovão." } },
      { id: "diametro", rotulo: "Diâmetro do tirante", min: 1, max: 5, passo: 0.25, padrao: 2.5, dica: "Tensão = força ÷ área. A área cresce com o diâmetro ao quadrado.",
        formatar: function (v) { return fmt(v, 2) + " cm  (área " + fmt(Math.PI * v * v / 4, 2) + " cm²)"; },
        falas: { alto: "Grosso como o meu braço. Nunca cansa... e o tesoureiro chora.", baixo: "Fino assim? Tensão é força sobre área, aprendiz. Área pequena, tensão gigante." } },
    ],
    estagios: EST,
    medidor: { titulo: "Tensão no tirante", valor: function (e) { return fmt(e.sigma) + " MPa"; }, sub: function (e) { return (e.fadiga ? "limite de fadiga " : "limite ") + fmt(e.limite) + " MPa"; } },
    tiles: [
      { rotulo: "Puxão no tirante", valor: function (e) { return fmt(e.F, 1) + " kN"; }, sub: function (e) { return e.nota; }, vazio: "kN no tirante" },
      { rotulo: "Fator de segurança", fs: true, sub: "limite ÷ tensão (meta ≥ 1,5)" },
      { rotulo: "Concentração de tensão", valor: function (e) { return "×" + fmt(e.kt, 1); }, sub: function (e) { return e.kt > 1 ? "canto vivo: a tensão dobra na quina" : "canto redondo: sem quina"; } },
      { rotulo: "Badaladas", valor: function (e) { return e.fadiga ? "10.000" : (e.indice === 1 ? "1" : "0"); }, sub: function (e) { return e.fadiga ? "cada uma é um ciclo de tensão" : "ciclos de carga"; } },
    ],
    escala: function () { return "1 : 60 · pórtico da forja"; },
    calcular: function (cfg) {
      var mat = MAT[cfg.material], lig = LIG[cfg.ligacao];
      var m = limitar(Number(cfg.massa), 1000, 12000), d = limitar(Number(cfg.diametro), 1, 5);
      var area = Math.PI * Math.pow(d * 10 / 2, 2), F0 = m * 9.81 / 1000;
      var r = { completo: !!(mat && lig) };
      r.custo = custoDe([{ rotulo: "tirante", valor: mat ? mat.preco * d * d : 0 }, { rotulo: "ligação", valor: lig ? lig.preco : 0 }, { rotulo: "sino de bronze", valor: m / 100 }, { rotulo: "pórtico", valor: PORTICO }], ORC);
      if (!r.completo) return r;
      var ests = EST.map(function (def, i) {
        var F = F0 * def.fator, din = def.fator > 1;
        var sigma = F * lig.kt * 1000 / area * (!mat.ductil && din ? mat.fragil : 1);
        var limite = def.fadiga ? mat.fadiga || mat.limite : mat.limite;
        var e = estagio(def, { indice: i, F: F, sigma: sigma, limite: limite, kt: lig.kt, fadiga: !!def.fadiga, fs: limite / sigma, razao: sigma / limite, cargaTexto: fmt(F, 1) + " kN", esforcoTexto: fmt(sigma) + " / " + fmt(limite) + " MPa", deflPx: din ? 4 : 1 });
        if (lig.cordaKN && F >= lig.cordaKN) { e.resultado = "falha"; e.falha = "corda"; e.runa = "4.6"; e.porque = "A corda aguentava " + fmt(lig.cordaKN) + " kN e o sino, balançando, puxou " + fmt(F, 1) + " kN. Esgarçou e partiu. Cada material tem seu poder e seu medo (runa 4.6)."; }
        else if (!mat.ductil && sigma >= limite) { e.resultado = "falha"; e.falha = "rompe"; e.runa = "2.3"; e.porque = "Com o balanço, a tensão chegou a " + fmt(sigma) + " MPa (×1,5 por ser frágil e dinâmico) contra " + fmt(limite) + " de ruptura. O ferro fundido partiu seco, sem esticar. Frágil não aguenta soco (runa 2.3)."; }
        else if (sigma >= mat.limite) { e.resultado = "falha"; e.falha = "escoa"; e.runa = "4.1"; e.porque = "Tensão de " + fmt(sigma) + " MPa" + (lig.kt > 1 ? " (dobrada no canto vivo da solda)" : "") + " contra " + fmt(mat.limite) + " de escoamento: o tirante esticou de vez, afinou e cedeu. Tensão é força sobre área (runas 4.1 e 3.4)."; }
        else if (def.fadiga && sigma > limite) { e.resultado = "falha"; e.falha = "fadiga"; e.runa = "4.4"; e.porque = "Cada badalada é um ciclo: " + fmt(sigma) + " MPa, 10.000 vezes, acima do limite de fadiga de " + fmt(limite) + " MPa" + (lig.kt > 1 ? ", e nascendo no canto vivo da solda" : "") + ". A trinca cresceu calada até romper. É o clipe dobrado e desdobrado (runa 4.4)."; }
        return e;
      });
      var extras = [];
      if (!mat.ductil) extras.push({ runa: "2.3", texto: "ferro fundido não avisa: pode partir de surpresa numa badalada qualquer (runa 2.3)" });
      if (mat.semLimite) extras.push({ runa: "4.4", texto: "alumínio não tem limite de fadiga: com badaladas suficientes, um dia cede (runa 4.4)" });
      if (lig.fraca) extras.push({ runa: "4.6", texto: "corda esgarça com o uso e o tempo; é preciso trocar e vigiar (runa 4.6)" });
      if (m < M_MIN) extras.push({ runa: null, texto: "o sino tem " + fmt(m) + " kg e a forja pedia " + fmt(M_MIN) + ": pendurado, mas ninguém o ouve no vale" });
      fecharVeredito(r, ests, extras);
      r.resumo = "Fator de segurança de " + fmt(r.fsMin, 2) + " no pior estágio, inclusive contra a fadiga das 10.000 badaladas.";
      r.itens = ["<strong>Tirante:</strong> " + esc(mat.laudo) + ", ⌀ " + fmt(d, 2) + " cm (área " + fmt(area / 100, 2) + " cm²)", "<strong>Ligação:</strong> " + esc(lig.laudo), "<strong>Sino:</strong> " + fmt(m) + " kg de bronze (" + fmt(F0, 1) + " kN)"];
      r.nota = "Modelo simplificado da Mesa: σ = F·Kt/A; o balanço dobra o puxão; frágil ×1,5 sob impacto; fadiga quando σ > limite de fadiga em 10.000 ciclos.";
      return r;
    },
    planta: {
      fundo: function () { return ceu() + '<path class="ob-margem" d="M0 146h360v64H0z"/><path class="ob-margem-borda" d="M0 146h360"/><path class="ob-forja" d="M20 146V96h70v50zM30 96l25-24 25 24"/><path class="ob-forja-boca" d="M42 146v-20q13-12 26 0v20z"/>'; },
      estrutura: function (cfg) {
        var mat = MAT[cfg.material], lig = LIG[cfg.ligacao], esb = !mat || !lig;
        var m = Number(cfg.massa), d = Number(cfg.diametro), rs = 8 + Math.cbrt(m) * 0.75, tr = Math.max(1.2, d * 1.6);
        var cor = mat ? ({ aco: "#8f8a7f", fundido: "#5c5c5c", aluminio: "#dfe3e6" })[mat.id] : "#b8a07a", ySino = YV + 14; // desenho: até 12.000 kg o sino fica acima do chão
        return '<g class="ob-sf-portico' + (esb ? " ob-esboco" : "") + '"><rect class="ob-sf-poste" x="124" y="' + YV + '" width="8" height="' + (YC - YV) + '"/><rect class="ob-sf-poste" x="228" y="' + YV + '" width="8" height="' + (YC - YV) + '"/><rect class="ob-sf-trave" x="118" y="' + (YV - 8) + '" width="124" height="8"/>' + bandeira(236, YV - 8) + "</g>" +
          '<g class="ob-sf-sino' + (esb ? " ob-esboco" : "") + '" style="transform-origin:' + XC + 'px ' + YV + 'px">' +
          '<path class="ob-sf-tirante" d="M' + XC + ' ' + YV + 'V' + ySino + '" style="stroke:' + cor + ';stroke-width:' + r1(tr) + 'px"/>' +
          (lig && lig.id === "olhal" ? '<circle class="ob-sf-olhal" cx="' + XC + '" cy="' + (YV + 3) + '" r="4"/>' : lig && lig.id === "solda" ? '<path class="ob-sf-solda" d="M' + (XC - 6) + ' ' + YV + 'h12v3h-12z"/>' : lig ? '<path class="ob-sf-corda" d="M' + (XC - 3) + ' ' + YV + 'q3 3 0 6t0 6"/>' : "") +
          '<path class="ob-trinca" d="M' + (XC - 1) + ' ' + (YV + 6) + 'l3 4-2 3 3 4"/>' +
          '<path class="ob-sf-bronze" d="M' + XC + ' ' + ySino + 'q-' + r1(rs * 0.5) + ' 2 -' + r1(rs * 0.6) + ' ' + r1(rs) + 'q-' + r1(rs * 0.3) + ' ' + r1(rs * 0.5) + ' -' + r1(rs * 0.4) + ' ' + r1(rs * 0.8) + 'h' + r1(rs * 2) + 'q-' + r1(rs * 0.1) + ' -' + r1(rs * 0.3) + ' -' + r1(rs * 0.4) + ' -' + r1(rs * 0.8) + 'q-' + r1(rs * 0.1) + ' -' + r1(rs * 0.8) + ' -' + r1(rs * 0.6) + ' -' + r1(rs) + 'z"/>' +
          '<circle class="ob-sf-badalo" cx="' + XC + '" cy="' + r1(ySino + rs * 1.9) + '" r="' + r1(rs * 0.16) + '"/></g>' +
          '<g class="ob-cotas"><text x="' + (XC + 30) + '" y="' + r1(ySino + rs) + '">' + fmt(m) + ' kg</text><text x="' + (XC + 8) + '" y="' + (YV + 16) + '">⌀ ' + fmt(d, 2) + ' cm</text></g>' +
          '<g class="ob-carga ob-carga-pendurar ob-sf-polia"><path d="M' + (XC - 40) + ' ' + (YV - 20) + 'q40-16 80 0" /></g>' +
          '<g class="ob-carga ob-carga-festa">' + figuras(5, 146, 250) + '</g>' +
          '<g class="ob-andantes-planta">' + figuras(2, 146, 262) + "</g>";
      },
      quedaPx: {},
      legendaErguer: "🏗️ Erguendo o pórtico, içando o sino de bronze, prendendo o tirante...",
    },
    mapa: function (sit, dados) {
      if (sit === "terreno") return '<path d="M136 104h22" stroke="' + TINTA + '" stroke-width="1" opacity=".45"/><path d="M138 104v-5M143 104v-5M138 101h5"' + T + ' stroke-width="1" opacity=".6"/><path d="M152 104v-8" stroke="#5a3d22" stroke-width="2.2"/><path d="M144 88h16l-1 8h-14z" fill="#d6c39b"' + T + ' stroke-width="1"/><path d="M147 91.5h10M147 94h6"' + T + ' stroke-width=".8" opacity=".7"/>';
      var caida = sit === "ferida";
      var s = '<rect x="138" y="78" width="3" height="26" fill="#5a3d22"' + T + ' stroke-width=".7"/><rect x="153" y="78" width="3" height="26" fill="#5a3d22"' + T + ' stroke-width=".7"/><rect x="136" y="76" width="22" height="3" fill="#5a3d22"' + T + ' stroke-width=".7"/>';
      if (caida) return s + '<path d="M147 79v6" stroke="#a02020" stroke-width="1" stroke-dasharray="1.5 1"/><path d="M142 104q0-8 6-9q6 1 6 9z" fill="#c9a14a"' + T + ' stroke-width=".8" transform="rotate(-28 148 104)"/>' + fumaca(150, 92);
      return s + '<path class="' + (sit === "fraca" ? "ob-m-range" : "") + '" d="M147 79v4" stroke="#3b2412" stroke-width="1"/><path d="M142 94q0-10 5-11q5 1 5 11z" fill="#c9a14a"' + T + ' stroke-width=".8"/><circle cx="147" cy="95" r="1" fill="#3b2412"/>' + (sit === "pe" ? bandeirinha(156, 76, !!(dados && dados.ouro)) : "") + andantes(128, 99.6, 10) + (dados && dados.reconstruida ? bronzinho(142, 100) : "");
    },
  };
})();
