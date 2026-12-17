/**
 * celeiro.js — BLOCO 1 · CELEIRO (telhado no vão, paredes no vento)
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
      andantes = u.andantes, fumaca = u.fumaca, bandeirinha = u.bandeirinha,
      bronzinho = u.bronzinho;

  var TEL = {
    trelica: { id: "trelica", nome: "Treliça de madeira", resumo: "triângulos que não mudam de forma · aguenta 60 kN·m por metro", cap: 60, preco: 2.2, moedas: "●●●", runa: "1.3", laudo: "treliça de madeira, 60 kN·m/m",
      seda: "Treliça: triângulos travados. Empurra um canto e nada mexe. É o segredo das pontes de aço.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M3 26L24 4l21 22zM3 26h42M13 26l11-11 11 11M24 4v22" fill="none" stroke="#5a3a1c" stroke-width="2" stroke-linejoin="round"/></svg>' },
    vigas: { id: "vigas", nome: "Vigas retas", resumo: "caibros soltos, sem triângulo · aguentam 15 kN·m por metro", cap: 15, preco: 1.4, moedas: "●●", runa: "5.4", laudo: "caibros retos sem travamento, 15 kN·m/m",
      seda: "Caibros retos e soltos? Num vão curto passam. Num vão longo, vergam e abrem as paredes.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M3 26L24 6l21 20M3 26h42" fill="none" stroke="#5a3a1c" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 16l6 5M34 16l-6 5" stroke="#a02020" stroke-width="1.2"/></svg>' },
    bambu: { id: "bambu", nome: "Tesoura de bambu", resumo: "viva, leve e barata · 28 kN·m por metro · cupim e umidade à espreita", cap: 28, preco: 0.8, moedas: "●", runa: "1.6", fraca: true, laudo: "tesoura de bambu, 28 kN·m/m, sem tratamento",
      seda: "Bambu! Leve, forte, cresce sozinho. Só não gosta de cupim nem de chuva sem tratamento.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M3 26L24 5l21 21zM3 26h42M24 5v21M12 17l12 9M36 17L24 26" fill="none" stroke="#6b8e3a" stroke-width="2" stroke-linejoin="round"/><path d="M10 20h3M20 10h3M36 20h3" stroke="#3b2412" stroke-width="1.2"/></svg>' },
  };
  var PAR = {
    amarrada: { id: "amarrada", nome: "Tijolo amarrado", resumo: "fiadas travadas, cantos em L, cinta no topo · 3× mais firme", fator: 3, preco: 0.6, moedas: "●●", runa: "1.1", laudo: "alvenaria de tijolo amarrada, com cinta",
      seda: "Tijolo amarrado: paredes que se abraçam nos cantos e uma cinta no topo. Assim a alvenaria aguenta o empurrão.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><g fill="#c9734f" stroke="#3b2412" stroke-width="1.1"><rect x="4" y="6" width="14" height="6"/><rect x="20" y="6" width="14" height="6"/><rect x="4" y="14" width="7" height="6"/><rect x="13" y="14" width="14" height="6"/><rect x="29" y="14" width="10" height="6"/><rect x="4" y="22" width="14" height="6"/><rect x="20" y="22" width="14" height="6"/></g><rect x="2" y="2" width="40" height="4" fill="#8f8a7f" stroke="#3b2412" stroke-width="1"/></svg>' },
    solta: { id: "solta", nome: "Tijolo empilhado solto", resumo: "sem amarração nem cinta · só o peso segura", fator: 1, preco: 0.5, moedas: "●", runa: "1.1", laudo: "tijolo empilhado sem amarração",
      seda: "Empilhado e pronto? Alvenaria aguenta peso, não empurrão. O vento vai descobrir isso antes de ti.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><g fill="#c9734f" stroke="#3b2412" stroke-width="1.1"><rect x="6" y="4" width="14" height="6"/><rect x="6" y="12" width="14" height="6"/><rect x="6" y="20" width="14" height="6"/><rect x="24" y="4" width="14" height="6" transform="rotate(6 31 7)"/><rect x="24" y="12" width="14" height="6"/><rect x="24" y="20" width="14" height="6"/></g><path d="M20 13h4M20 21h4" stroke="#a02020" stroke-width="1.2"/></svg>' },
    madeira: { id: "madeira", nome: "Madeira com postes na terra", resumo: "firme no vento · postes enterrados sem base: apodrecem", cap: 40, preco: 50, fixo: true, moedas: "50 moedas", runa: "1.3", fraca: true, laudo: "paredes de madeira, postes enterrados sem base de pedra",
      seda: "Madeira é forte e avisa rangendo. Mas poste enterrado na terra úmida apodrece calado.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M8 28V6M20 28V6M32 28V6M44 28V6M4 10h42M4 18h42" stroke="#8a5a2b" stroke-width="2.4"/><path d="M2 28h44" stroke="#3b2412" stroke-width="1.2"/><path d="M6 26q2 3 4 0M30 26q2 3 4 0" stroke="#6b4a2b" stroke-width="1.2" fill="none"/></svg>' },
  };
  var EST = [
    { id: "colheita", emoji: "🌾", nome: "a colheita enche o celeiro", qr: 0.9, w: 0.3, nota: "telhas 0,9 kN/m², brisa 0,3 kPa" },
    { id: "vendaval", emoji: "💨", nome: "o vendaval bate na parede", qr: 0.9, w: 0.9, nota: "vento de 0,9 kPa" },
    { id: "tempestade", emoji: "⛈️", nome: "a tempestade despeja água no telhado", qr: 1.68, w: 2.08, nota: "telhas + água 1,4 kN/m² ×1,2 · vento 1,6 kPa ×1,3" },
  ];
  var H = 4, C = 16, GAMA = 18, FUND = 20, ORC = 150, ESCB = 6, XC = 180, YC = 146;
  CAT.obras.bloco1 = {
    id: "bloco1", nome: "Celeiro do Vilarejo", icone: "🏚️", guardia: "Brunilda, a Mestra Carpinteira", emoji: "🔨", orcamento: ORC,
    falas: {
      nova: "Chega mais, aprendiz. O vilarejo precisa de um celeiro: telhado que vença o vão e parede que vença o vento. Escolhe a tesoura, escolhe a parede, acerta o vão e a espessura. 150 moedas.",
      pe: "Obra aceita e sem ressalvas! Telhado firme, parede travada. A colheita dorme seca.",
      ouro: "De pé e barato: isso é carpintaria de mestre. Sobrou moeda para a festa da colheita.",
      fraca: "De pé... mas com um parafuso faltando. Ou a folga é curta, ou tem madeira apodrecendo calada. Reforça.",
      ferida: "Caiu. O vento ou o vão venceram. Nenhuma obra se entrega assim: lê o laudo, lê a runa e volta à bancada.",
      reconstruida: "Reconstruído! Quem volta à bancada depois da queda é carpinteiro de verdade. Placa de bronze.",
      orcamento: "O tesoureiro cruzou os braços: isso custa mais do que o vilarejo tem. Afina o projeto.",
      voltarFerida: "De volta à bancada. O laudo disse o que cedeu: telhado ou parede. Mexe ali.", voltarPe: "De volta à bancada. Mais largo? Mais barato? Tua a escolha.",
    },
    cartas: [
      { id: "telhado", titulo: "O telhado: como vencer o vão", opcoes: TEL, ordem: ["trelica", "vigas", "bambu"] },
      { id: "parede", titulo: "As paredes: como segurar o vento", opcoes: PAR, ordem: ["amarrada", "solta", "madeira"] },
    ],
    ajustes: [
      { id: "vao", rotulo: "Vão do telhado", min: 6, max: 16, passo: 1, padrao: 10, dica: "Largura do celeiro. O momento no telhado cresce com o vão ao quadrado.",
        formatar: function (v) { return fmt(v) + " m  (celeiro de " + fmt(v) + " × " + C + " m)"; },
        falas: { alto: "Dezesseis metros de vão? Lembra: o momento cresce com o quadrado. Dobra o vão, quadruplica o esforço.", baixo: "Vão curto é fácil de vencer. Mas cabe a colheita?" } },
      { id: "espessura", rotulo: "Espessura da parede", min: 0.2, max: 0.6, passo: 0.05, padrao: 0.3, dica: "Parede grossa pesa mais e resiste melhor ao empurrão do vento (só para tijolo).",
        formatar: function (v, cfg) { return fmt(v * 100) + " cm" + (cfg.parede === "madeira" ? "  (não muda a madeira)" : "  (peso " + fmt(GAMA * v * H, 1) + " kN por metro)"); },
        falas: { alto: "Parede grossa segura o vento, mas come tijolo e moeda.", baixo: "Vinte centímetros? Um tijolo de pé. O vento vai rir." } },
    ],
    estagios: EST,
    medidor: { titulo: "Esforço × capacidade", valor: function (e) { return fmt(e.razao * 100) + " %"; }, sub: function (e) { return e.pior === "telhado" ? "pior: o telhado" : "pior: a parede"; } },
    tiles: [
      { rotulo: "Carga no telhado", valor: function (e) { return fmt(e.cargaTelhado) + " kN"; }, sub: function (e) { return e.nota; }, vazio: "kN sobre o celeiro" },
      { rotulo: "Fator de segurança", fs: true, sub: "o menor entre telhado e parede (meta ≥ 1,5)" },
      { rotulo: "Momento no telhado", valor: function (e) { return fmt(e.M, 1) + " kN·m/m"; }, sub: function (e) { return "a tesoura aguenta " + fmt(e.capT) + " kN·m/m"; } },
      { rotulo: "Empurrão na parede", valor: function (e) { return fmt(e.Mv, 1) + " kN·m/m"; }, sub: function (e) { return "a parede segura " + fmt(e.Mr, 1) + " kN·m/m"; } },
    ],
    escala: function (cfg) { return "1 : 170 · corte transversal"; },
    calcular: function (cfg) {
      var tel = TEL[cfg.telhado], par = PAR[cfg.parede];
      var S = limitar(Number(cfg.vao), 6, 16), t = limitar(Number(cfg.espessura), 0.2, 0.6);
      var r = { completo: !!(tel && par) };
      r.custo = custoDe([{ rotulo: "telhado", valor: tel ? tel.preco * S * C / 10 : 0 }, { rotulo: "paredes", valor: par ? (par.fixo ? par.preco : par.preco * t * 2 * (S + C) * H) : 0 }, { rotulo: "fundação corrida", valor: FUND }], ORC);
      if (!r.completo) return r;
      var ests = EST.map(function (def, i) {
        var M = def.qr * S * S / 8, Mv = def.w * H * H / 2;
        var Mr = par.fixo ? par.cap : GAMA * t * H * (t / 2) * par.fator;
        var rT = M / tel.cap, rP = Mv / Mr;
        var e = estagio(def, { indice: i, M: M, capT: tel.cap, Mv: Mv, Mr: Mr, cargaTelhado: def.qr * S * C, fs: Math.min(tel.cap / M, Mr / Mv), razao: Math.max(rT, rP), pior: rT >= rP ? "telhado" : "parede",
          cargaTexto: fmt(def.qr * S * C) + " kN", esforcoTexto: fmt(Math.max(rT, rP) * 100) + " %", deflPx: limitar(rT * 10, 0, 14) });
        if (M >= tel.cap) { e.resultado = "falha"; e.falha = tel.id === "vigas" ? "verga" : "quebra"; e.runa = tel.id === "vigas" ? "5.4" : "1.3"; e.porque = "O telhado recebeu um momento de " + fmt(M, 1) + " kN·m por metro, e " + (tel.id === "vigas" ? "caibros retos e soltos só aguentam " + fmt(tel.cap) + ": vergaram e abriram as paredes. Vão longo pede triângulo (runas 5.4 e 1.3)." : "a tesoura só aguentava " + fmt(tel.cap) + ": quebrou na cumeeira (runa 1.3).") ; }
        else if (Mv >= Mr) { e.resultado = "falha"; e.falha = "tomba"; e.runa = "1.1"; e.porque = "O vento empurrou a parede com " + fmt(Mv, 1) + " kN·m por metro e ela só segurava " + fmt(Mr, 1) + ". Alvenaria aguenta peso, não empurrão: sem amarração e cinta, tombou (runa 1.1)."; }
        return e;
      });
      var extras = [];
      if (tel.fraca) extras.push({ runa: "1.6", texto: "o bambu passou, mas sem tratamento o cupim e a umidade comem a tesoura em poucos invernos (runa 1.6)" });
      if (par.fraca) extras.push({ runa: "1.3", texto: "os postes enterrados na terra úmida apodrecem calados; madeira podre quebra sem aviso (runa 1.3)" });
      fecharVeredito(r, ests, extras);
      r.resumo = "Fator de segurança de " + fmt(r.fsMin, 2) + " no pior estágio: telhado e paredes com folga.";
      r.itens = ["<strong>Telhado:</strong> " + esc(tel.laudo), "<strong>Paredes:</strong> " + esc(par.laudo) + (par.fixo ? "" : ", " + fmt(t * 100) + " cm"),
        "<strong>Geometria:</strong> vão de " + fmt(S) + " m, celeiro de " + fmt(S) + " × " + C + " m, pé-direito de " + H + " m"];
      r.nota = "Modelo simplificado da Mesa: momento M = qS²/8 por metro de telhado; parede como bloco rígido no vento, Mr = peso × t/2 (× 3 quando amarrada e cintada).";
      return r;
    },
    planta: {
      fundo: function () { return ceu() + '<path class="ob-margem" d="M0 146h360v64H0z"/><path class="ob-margem-borda" d="M0 146h360"/><path class="ob-campo" d="M0 146q60-10 120-4t120 0 120 4v2H0z"/>'; },
      estrutura: function (cfg) {
        var tel = TEL[cfg.telhado], par = PAR[cfg.parede], esb = !tel || !par;
        var S = Number(cfg.vao), t = Number(cfg.espessura), sp = S * ESCB, hp = H * ESCB, rise = sp / 4, tp = par && par.fixo ? 4 : Math.max(3, t * 16);
        var xl = XC - sp / 2, xr = XC + sp / 2, yTop = YC - hp, yC = yTop - rise;
        var corP = par ? ({ amarrada: "#c9734f", solta: "#c9734f", madeira: "#a8733d" })[par.id] : "#ddd0b0";
        var s = '<rect class="ob-fundacao" x="' + r1(xl - 6) + '" y="146" width="' + r1(sp + 12) + '" height="6"/>' +
          '<path class="ob-feno" d="M' + r1(xl + 6) + ' 146q' + r1(sp / 4) + '-18 ' + r1(sp / 2) + '-6q' + r1(sp / 4) + '-10 ' + r1(sp / 2 - 12) + ' 6z"/>' +
          '<g class="ob-ce-paredes"><rect class="ob-ce-parede ob-ce-parede-e' + (esb ? " ob-esboco" : "") + '" x="' + r1(xl) + '" y="' + r1(yTop) + '" width="' + r1(tp) + '" height="' + r1(hp) + '" style="fill:' + corP + ';transform-origin:' + r1(xl) + 'px 146px"/>' +
          '<rect class="ob-ce-parede ob-ce-parede-d' + (esb ? " ob-esboco" : "") + '" x="' + r1(xr - tp) + '" y="' + r1(yTop) + '" width="' + r1(tp) + '" height="' + r1(hp) + '" style="fill:' + corP + ';transform-origin:' + r1(xr) + 'px 146px"/>' +
          (par && par.id === "amarrada" ? '<path class="ob-ce-cinta" d="M' + r1(xl - 1) + ' ' + r1(yTop) + 'h' + r1(tp + 2) + 'v3h-' + r1(tp + 2) + 'zM' + r1(xr - tp - 1) + ' ' + r1(yTop) + 'h' + r1(tp + 2) + 'v3h-' + r1(tp + 2) + 'z"/>' : "") +
          (par && par.id === "madeira" ? '<path class="ob-ce-podre" d="M' + r1(xl) + ' 146v6M' + r1(xr) + ' 146v6"/>' : "") + "</g>";
        // telhado (grupo que verga/quebra)
        var tr = "M" + r1(xl - 6) + " " + r1(yTop) + "L" + XC + " " + r1(yC) + "L" + r1(xr + 6) + " " + r1(yTop);
        var cor = tel ? ({ trelica: "#8a5a2b", vigas: "#8a5a2b", bambu: "#6b8e3a" })[tel.id] : "#b8a07a";
        s += '<g class="ob-ce-telhado' + (esb ? " ob-esboco" : "") + '" style="transform-origin:' + XC + 'px ' + r1(yTop) + 'px">' +
          '<path class="ob-ce-tesoura" d="' + tr + 'M' + r1(xl) + ' ' + r1(yTop) + 'H' + r1(xr) + '" style="stroke:' + cor + '"/>';
        if (tel && tel.id === "trelica") s += '<path class="ob-ce-barras" d="M' + XC + ' ' + r1(yC) + 'V' + r1(yTop) + 'M' + r1(xl + sp / 4) + ' ' + r1(yTop) + 'L' + r1(XC - sp / 4) + ' ' + r1((yC + yTop) / 2) + 'M' + r1(xr - sp / 4) + ' ' + r1(yTop) + 'L' + r1(XC + sp / 4) + ' ' + r1((yC + yTop) / 2) + 'M' + r1(xl + sp / 4) + ' ' + r1(yTop) + 'L' + XC + ' ' + r1((yC + yTop) / 2 + 4) + 'L' + r1(xr - sp / 4) + ' ' + r1(yTop) + '" style="stroke:' + cor + '"/>';
        if (tel && tel.id === "bambu") s += '<path class="ob-ce-barras" d="M' + XC + ' ' + r1(yC) + 'V' + r1(yTop) + 'M' + r1(xl + sp / 3) + ' ' + r1(yTop) + 'L' + XC + ' ' + r1((yC + yTop) / 2) + 'L' + r1(xr - sp / 3) + ' ' + r1(yTop) + '" style="stroke:' + cor + ';stroke-dasharray:6 2"/>';
        s += '<path class="ob-ce-telhas" d="' + tr + '"/><path class="ob-trinca" d="M' + r1(XC - 3) + ' ' + r1(yC + 2) + 'l4 6-3 4 4 5"/>' + bandeira(XC, yC) + "</g>" +
          '<g class="ob-cotas"><path d="M' + r1(xl) + ' 170v-6M' + r1(xr) + ' 170v-6M' + r1(xl) + ' 167H' + r1(xr) + '"/><text x="' + XC + '" y="180" text-anchor="middle">vão ' + fmt(S) + ' m</text></g>' +
          '<g class="ob-carga ob-carga-colheita">' + carrocas(1, 146, xr + 10) + '</g>' +
          '<g class="ob-carga ob-carga-vendaval ob-setas-vento"><path d="M' + r1(xl - 60) + ' ' + r1(yTop + 6) + 'h40l-6-4M' + r1(xl - 20) + ' ' + r1(yTop + 6) + 'l-6 4M' + r1(xl - 60) + ' ' + r1(yTop + 16) + 'h40l-6-4M' + r1(xl - 20) + ' ' + r1(yTop + 16) + 'l-6 4"/></g>' +
          '<g class="ob-carga ob-carga-tempestade ob-setas-vento ob-setas-forte"><path d="M' + r1(xl - 70) + ' ' + r1(yTop + 4) + 'h50l-6-4M' + r1(xl - 20) + ' ' + r1(yTop + 4) + 'l-6 4M' + r1(xl - 70) + ' ' + r1(yTop + 12) + 'h50l-6-4M' + r1(xl - 20) + ' ' + r1(yTop + 12) + 'l-6 4M' + r1(xl - 70) + ' ' + r1(yTop + 20) + 'h50l-6-4M' + r1(xl - 20) + ' ' + r1(yTop + 20) + 'l-6 4"/></g>' +
          '<g class="ob-andantes-planta">' + figuras(2, 146, xr + 16) + "</g>";
        return s;
      },
      legendaErguer: "🏗️ Levantando as paredes, içando a tesoura, pregando as telhas...",
    },
    mapa: function (sit, dados) {
      if (sit === "terreno") return '<path d="M134 102h24" stroke="' + TINTA + '" stroke-width="1" opacity=".45"/><path d="M136 102v-5M141 102v-5M136 99h5"' + T + ' stroke-width="1" opacity=".6"/><path d="M152 102v-8" stroke="#5a3d22" stroke-width="2.2"/><path d="M144 86h16l-1 8h-14z" fill="#d6c39b"' + T + ' stroke-width="1"/><path d="M147 89.5h10M147 92h6"' + T + ' stroke-width=".8" opacity=".7"/>';
      var caida = sit === "ferida";
      var s = '<rect class="ob-mp-deck' + (sit === "fraca" ? " ob-m-range" : "") + '" x="134" y="86" width="24" height="16"' + T + ' stroke-width=".9"/><path d="M142 102v-7h6v7z" fill="#3b2412"/>' +
        (caida ? '<path d="M132 88l14-8 14 10" fill="#8a5a2b"' + T + ' stroke-width=".9" transform="rotate(-18 146 88)"/><path d="M138 98l3-4-2-4 3-4" fill="none" stroke="#a02020" stroke-width="1.1"/>' + fumaca(150, 84)
          : '<path d="M132 86l14-10 14 10z" fill="#8a5a2b"' + T + ' stroke-width=".9"/>' + bandeirinha(146, 76, !!(dados && dados.ouro)) + andantes(126, 97.6, 14) + (dados && dados.reconstruida ? bronzinho(136, 98) : ""));
      return s;
    },
  };
})();
