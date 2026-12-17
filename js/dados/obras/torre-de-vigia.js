/**
 * torre-de-vigia.js — BLOCO 0 · TORRE DE VIGIA (alvenaria sob o vento; missão: enxergar o mar)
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
    pedra: { id: "pedra", nome: "Pedra aparelhada", resumo: "γ 24 kN/m³ · resiste 20 MPa · não teme chuva", gama: 24, res: 20, preco: 0.5, moedas: "●●●", runa: "1.4", laudo: "pedra aparelhada, 24 kN/m³, resistência 20 MPa",
      seda: "Pedra. Pesada, cara, eterna. Os primeiros construtores não erraram nela.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><g fill="#cdbb8c" stroke="#3b2412" stroke-width="1.3"><rect x="3" y="4" width="20" height="10"/><rect x="25" y="4" width="20" height="10"/><rect x="3" y="16" width="12" height="10"/><rect x="17" y="16" width="28" height="10"/></g></svg>' },
    tijolo: { id: "tijolo", nome: "Tijolo cozido", resumo: "γ 18 kN/m³ · resiste 8 MPa · duro como pedra depois do forno", gama: 18, res: 8, preco: 0.35, moedas: "●●", runa: "1.1", laudo: "tijolo cozido, 18 kN/m³, resistência 8 MPa",
      seda: "Tijolo cozido: o truque do forno levou milênios para aparecer. Barato e firme.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><g fill="#c9734f" stroke="#3b2412" stroke-width="1.2"><rect x="3" y="4" width="13" height="6"/><rect x="18" y="4" width="13" height="6"/><rect x="33" y="4" width="12" height="6"/><rect x="3" y="12" width="6" height="6"/><rect x="11" y="12" width="13" height="6"/><rect x="26" y="12" width="13" height="6"/><rect x="41" y="12" width="4" height="6"/><rect x="3" y="20" width="13" height="6"/><rect x="18" y="20" width="13" height="6"/><rect x="33" y="20" width="12" height="6"/></g></svg>' },
    taipa: { id: "taipa", nome: "Taipa (barro cru)", resumo: "γ 16 kN/m³ · resiste 2 MPa seca · na chuva, quase nada", gama: 16, res: 2, chuva: 0.1, preco: 0.15, moedas: "●", runa: "1.1", laudo: "taipa de barro cru, 16 kN/m³, 2 MPa seca",
      seda: "Barro cru? Há 9.000 anos se faz casa assim... e há 9.000 anos a chuva as leva.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><rect x="3" y="5" width="42" height="20" rx="2" fill="#c8a877" stroke="#3b2412" stroke-width="1.3"/><path d="M8 10q6 2 12 0t12 0 10 0M8 18q6 2 12 0t12 0 10 0" fill="none" stroke="#3b2412" stroke-width=".9" opacity=".6"/><path d="M36 8l-3 7M40 7l-3 7" stroke="#5a7f9a" stroke-width="1.2"/></svg>' },
  };
  var FUN = {
    larga: { id: "larga", nome: "Sapata larga na rocha", resumo: "o solo aguenta 400 kPa", cap: 400, preco: 40, moedas: "40 moedas", seda: "Sapata larga na rocha. Base sólida: o segredo de toda torre que ficou de pé.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28l6-12 10 2 8-8 10 8 10 10z" fill="#cdbb8c" stroke="#3b2412" stroke-width="1.3"/><rect x="8" y="14" width="32" height="8" fill="#b39c72" stroke="#3b2412" stroke-width="1.2"/><rect x="18" y="2" width="12" height="12" fill="#d9c49a" stroke="#3b2412" stroke-width="1.2"/></svg>' },
    estreita: { id: "estreita", nome: "Sapata estreita", resumo: "o solo aguenta 200 kPa", cap: 200, preco: 15, moedas: "15 moedas", seda: "Sapata estreita: economiza pedra e aperta o chão. Até quando?",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28h44v-8H2z" fill="#d6c39b" stroke="#3b2412" stroke-width="1.2"/><rect x="16" y="14" width="16" height="6" fill="#b39c72" stroke="#3b2412" stroke-width="1.2"/><rect x="18" y="2" width="12" height="12" fill="#d9c49a" stroke="#3b2412" stroke-width="1.2"/></svg>' },
    mole: { id: "mole", nome: "Direto no solo mole", resumo: "o solo aguenta 80 kPa", cap: 80, preco: 0, moedas: "de graça", seda: "Direto na lama? Pergunta à torre de Pisa como terminou essa economia.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28q8-6 16-2t14 0 14 2v2H2z" fill="#9c8a6a" stroke="#3b2412" stroke-width="1.2"/><rect x="18" y="6" width="12" height="14" fill="#d9c49a" stroke="#3b2412" stroke-width="1.2" transform="rotate(8 24 20)"/><path d="M8 24h1M38 22h1M28 26h1" stroke="#3b2412" stroke-width="1.6"/></svg>' },
  };
  var EST = [
    { id: "brisa", emoji: "🌬️", nome: "a brisa do mar empurra", q: 0.4, fator: 1.0, nota: "vento de 0,4 kPa" },
    { id: "vendaval", emoji: "💨", nome: "o vendaval aperta", q: 1.0, fator: 1.1, nota: "vento de 1,0 kPa, rajadas ×1,1" },
    { id: "tempestade", emoji: "⛈️", nome: "a tempestade castiga a torre", q: 1.8, fator: 1.3, nota: "vento de 1,8 kPa ×1,3, com chuva", chuva: true },
  ];
  var TP = 0.6, ORC = 170, ESC = 3.33, XC = 150, YC = 146, H_MAR = 12;
  CAT.obras.bloco0 = {
    id: "bloco0", nome: "Torre de Vigia", icone: "🗼", guardia: "Aldric, o Porteiro do Portal", emoji: "🗝️", orcamento: ORC,
    falas: {
      nova: "O reino precisa enxergar o mar, aprendiz: 12 metros de torre, pelo menos. Mas toda torre é uma pergunta ao chão: aguentas o meu peso? Escolhe a pedra e a base, acerta altura e largura. 170 moedas no cofre.",
      pe: "Firme como a primeira pedra. O vento empurra, o chão responde, e a torre nem pisca. Enxergas o mar?",
      ouro: "De pé, vendo o mar, e com moeda sobrando. Quem conhece o chão não precisa de ouro em dobro.",
      fraca: "Está de pé... mas rangeu. Ou a folga é curta, ou a vista é curta. Reforça, ou sobe mais.",
      ferida: "Ruiu. Não te envergonhes: a torre de Pisa também começou assim, e hoje é famosa. Lê o laudo, lê a runa, e volta com uma base melhor.",
      reconstruida: "Reconstruída! A segunda torre é sempre mais sábia que a primeira. A placa de bronze é tua.",
      orcamento: "O tesoureiro cruzou os braços: isso custa mais do que o reino tem. Afina o projeto.",
      voltarFerida: "De volta à mesa. O laudo disse quem venceu: o chão, o vento ou a chuva. Mexe ali.", voltarPe: "De volta à mesa. Mais alta? Mais barata? A escolha é tua.",
    },
    cartas: [
      { id: "material", titulo: "A parede: material", opcoes: MAT, ordem: ["pedra", "tijolo", "taipa"] },
      { id: "fundacao", titulo: "A base: fundação", opcoes: FUN, ordem: ["larga", "estreita", "mole"] },
    ],
    ajustes: [
      { id: "altura", rotulo: "Altura da torre", min: 8, max: 30, passo: 1, padrao: 14, dica: "Mais alta enxerga mais longe, pesa mais e dá mais braço ao vento.",
        formatar: function (v) { return fmt(v) + " m  (" + (v >= H_MAR ? "enxerga o mar" : "não enxerga o mar: mínimo " + H_MAR + " m") + ")"; },
        falas: { alto: "Trinta metros? O vento lá em cima não tem piedade. E o peso desce todo para a base.", baixo: "Baixa assim, enxergas o quintal. O mar fica para outra vida." } },
      { id: "base", rotulo: "Largura da base", min: 3, max: 10, passo: 0.5, padrao: 6, dica: "Base larga espalha o peso no chão e segura o tombamento. Paredes de 60 cm.",
        formatar: function (v, cfg) { return fmt(v, 1) + " m  (área " + fmt(v * v, 1) + " m² · esbeltez " + fmt(cfg.altura / v, 1) + ")"; },
        falas: { baixo: "Base estreita e torre alta: um livro em pé que qualquer empurrão tomba.", alto: "Base larga dorme tranquila. Mas cada metro a mais é pedra paga." } },
    ],
    estagios: EST,
    medidor: { titulo: "Pressão no solo", valor: function (e) { return fmt(e.p) + " kPa"; }, sub: function (e, cfg) { return "o solo aguenta " + fmt(FUN[cfg.fundacao].cap) + " kPa"; } },
    tiles: [
      { rotulo: "Peso da torre", valor: function (e) { return fmt(e.W) + " kN"; }, sub: function (e) { return "paredes de 60 cm, γ " + e.gama + " kN/m³"; }, vazio: "kN sobre a base" },
      { rotulo: "Fator de segurança", fs: true, sub: "o menor entre solo, tombamento e parede (meta ≥ 1,5)" },
      { rotulo: "Momento do vento", valor: function (e) { return fmt(e.Mv) + " kN·m"; }, sub: function (e) { return "o peso resiste a " + fmt(e.Mr) + " kN·m"; } },
      { rotulo: "Tensão na parede", valor: function (e) { return fmt(e.sigma, 2) + " MPa"; }, sub: function (e) { return "resiste " + fmt(e.res, 1) + " MPa" + (e.chuva ? " (molhada)" : ""); } },
    ],
    escala: function (cfg) { return "1 : 300 · esbeltez h/b = " + fmt(cfg.altura / cfg.base, 1); },
    calcular: function (cfg) {
      var mat = MAT[cfg.material], fun = FUN[cfg.fundacao];
      var h = limitar(Number(cfg.altura), 8, 30), b = limitar(Number(cfg.base), 3, 10);
      var vol = 4 * b * TP * h;
      var r = { completo: !!(mat && fun), volume: vol };
      r.custo = custoDe([{ rotulo: "paredes", valor: mat ? mat.preco * vol : 0 }, { rotulo: "fundação", valor: fun ? fun.preco : 0 }], ORC);
      if (!r.completo) return r;
      var W = mat.gama * vol;
      var ests = EST.map(function (def, i) {
        var Mv = def.q * def.fator * b * h * h / 2, p = W / (b * b) + 6 * Mv / (b * b * b), Mr = W * b / 2;
        var sigma = W / (4 * b * TP) / 1000, res = mat.res * (def.chuva && mat.chuva ? mat.chuva : 1);
        var fsSolo = fun.cap / p, fsTomb = Mr / Mv, fsMat = res / sigma;
        var e = estagio(def, { indice: i, W: W, gama: mat.gama, Mv: Mv, Mr: Mr, p: p, sigma: sigma, res: res, chuva: !!def.chuva, fs: Math.min(fsSolo, fsTomb, fsMat), razao: p / fun.cap,
          cargaTexto: fmt(Mv) + " kN·m", esforcoTexto: fmt(p) + " / " + fmt(fun.cap) + " kPa", deflPx: 0 });
        if (p >= fun.cap) { e.resultado = "falha"; e.falha = "afunda"; e.runa = "1.4"; e.porque = "A base pediu ao chão " + fmt(p) + " kPa (peso de " + fmt(W) + " kN mais o vento), mas ele só aguentava " + fmt(fun.cap) + " kPa. O lado mais apertado afundou e a torre inclinou, como a de Pisa. Base larga ou chão firme (runas 1.4 e E.5)."; }
        else if (Mv >= Mr) { e.resultado = "falha"; e.falha = "tomba"; e.runa = "0.7"; e.porque = "O vento fez um momento de " + fmt(Mv) + " kN·m e o peso da torre só segurava " + fmt(Mr) + " kN·m. Os giros não empataram: tombou como um livro em pé empurrado pela ponta (runa 0.7)."; }
        else if (sigma >= res) { e.resultado = "falha"; e.falha = mat.chuva ? "derrete" : "esmaga"; e.runa = "1.1"; e.porque = mat.chuva ? "A chuva molhou o barro cru: a resistência caiu de 2 MPa para " + fmt(res, 1) + " MPa, menos que os " + fmt(sigma, 2) + " MPa do próprio peso. A parede amoleceu e cedeu. Tijolo só vira pedra depois do forno (runa 1.1)." : "A parede sofreu " + fmt(sigma, 2) + " MPa e só resistia " + fmt(res, 1) + ": esmagou na base (runa 1.1)."; }
        return e;
      });
      var extras = h < H_MAR ? [{ runa: null, texto: "a torre tem " + fmt(h) + " m e a missão pedia pelo menos " + H_MAR + " m para enxergar o mar: de pé, mas sem cumprir o que o reino pediu" }] : [];
      fecharVeredito(r, ests, extras);
      r.resumo = "Fator de segurança de " + fmt(r.fsMin, 2) + " no pior estágio, e a torre enxerga o mar.";
      r.itens = ["<strong>Material:</strong> " + esc(mat.laudo), "<strong>Fundação:</strong> " + esc(fun.nome.toLowerCase()) + ", solo a " + fmt(fun.cap) + " kPa",
        "<strong>Geometria:</strong> " + fmt(h) + " m de altura, base de " + fmt(b, 1) + " × " + fmt(b, 1) + " m, paredes de 60 cm (" + fmt(vol) + " m³, " + fmt(W) + " kN)"];
      r.nota = "Modelo simplificado da Mesa: torre oca de planta quadrada, vento uniforme na face, pressão no solo p = W/b² + 6M/b³, tombamento pelo peso.";
      return r;
    },
    planta: {
      fundo: function () {
        return ceu() + '<path class="ob-mar" d="M232 128q40-6 80 0t48 0v18H232z"/><path class="ob-onda" d="M250 136q8-3 16 0M290 139q8-3 16 0M330 135q8-3 16 0"/>' +
          '<path class="ob-barquinho" d="M300 128l4-10 2 10zM296 128h12l-2 4h-8z"/>' +
          '<path class="ob-margem" d="M0 146h360v64H0z"/><path class="ob-margem-borda" d="M0 146h360"/>';
      },
      estrutura: function (cfg) {
        var mat = MAT[cfg.material], fun = FUN[cfg.fundacao], esb = !mat || !fun;
        var h = Number(cfg.altura), b = Number(cfg.base), hp = h * ESC, bp = Math.max(10, b * ESC), x0 = XC - bp / 2, yT = YC - hp;
        var cor = mat ? ({ pedra: "#cdbb8c", tijolo: "#c9734f", taipa: "#c8a877" })[mat.id] : "#ddd0b0";
        var s = "";
        if (fun && fun.id === "larga") s += '<path class="ob-rocha" d="M' + (x0 - 30) + ' 146l10-8 12 2 8-6 ' + (bp + 20) + ' 0 8 6 12-2 10 8v16H' + (x0 - 30) + 'z"/><rect class="ob-fundacao" x="' + r1(x0 - 8) + '" y="146" width="' + r1(bp + 16) + '" height="10"/>';
        else if (fun && fun.id === "estreita") s += '<rect class="ob-fundacao" x="' + r1(x0 + bp * 0.1) + '" y="146" width="' + r1(bp * 0.8) + '" height="7"/>';
        else if (fun) s += '<path class="ob-lama" d="M' + (x0 - 40) + ' 146h' + (bp + 80) + 'v14H' + (x0 - 40) + 'z"/><path class="ob-pontos" d="M' + (x0 - 30) + ' 152h1M' + (x0 - 12) + ' 155h1M' + (x0 + bp + 12) + ' 151h1M' + (x0 + bp + 30) + ' 155h1"/>';
        s += '<g class="ob-tv-torre' + (esb ? " ob-esboco" : "") + '" style="transform-origin:' + r1(x0 + bp) + 'px 146px">' +
          '<rect class="ob-tv-parede" x="' + r1(x0) + '" y="' + r1(yT) + '" width="' + r1(bp) + '" height="' + r1(hp) + '" style="fill:' + cor + '"/>' +
          '<path class="ob-tv-juntas" d="' + juntas(x0, yT, bp, hp) + '"/>' +
          '<path class="ob-tv-ameias" d="M' + r1(x0 - 2) + ' ' + r1(yT) + 'h' + r1(bp + 4) + 'v-5h-4v3h-4v-3h-4v3h-4v-3h-' + r1(Math.max(0, bp - 20)) + 'v3h-4v-3z" style="fill:' + cor + '"/>' +
          '<path class="ob-tv-janela" d="M' + r1(XC - 1.5) + ' ' + r1(yT + 10) + 'v8M' + r1(XC - 1.5) + ' ' + r1(yT + hp * 0.5) + 'v8"/>' +
          '<path class="ob-tv-porta" d="M' + r1(XC - 4) + ' 146v-9q4-4 8 0v9z"/>' +
          '<path class="ob-trinca" d="M' + r1(x0 + 3) + ' ' + r1(YC - 6) + 'l6-7-3-6 6-7"/>' +
          bandeira(XC, yT - 5) + "</g>" +
          '<path class="ob-tv-vista ' + (h >= H_MAR ? "ob-tv-vista-ok" : "ob-tv-vista-nao") + '" d="M' + r1(x0 + bp) + ' ' + r1(yT) + 'L352 126"/>' +
          '<g class="ob-cotas"><path d="M' + r1(x0 - 14) + ' ' + r1(yT) + 'h6M' + r1(x0 - 14) + ' 146h6M' + r1(x0 - 11) + ' ' + r1(yT) + 'V146"/><text x="' + r1(x0 - 16) + '" y="' + r1((yT + 146) / 2 + 3) + '" text-anchor="end">h = ' + fmt(h) + ' m</text>' +
          '<path d="M' + r1(x0) + ' 168v-6M' + r1(x0 + bp) + ' 168v-6M' + r1(x0) + ' 165h' + r1(bp) + '"/><text x="' + XC + '" y="178" text-anchor="middle">b = ' + fmt(b, 1) + ' m</text></g>' +
          '<g class="ob-carga ob-carga-brisa ob-setas-vento"><path d="M30 ' + r1(yT + hp * 0.3) + 'h40l-6-4M70 ' + r1(yT + hp * 0.3) + 'l-6 4"/></g>' +
          '<g class="ob-carga ob-carga-vendaval ob-setas-vento"><path d="M20 ' + r1(yT + hp * 0.25) + 'h50l-6-4M70 ' + r1(yT + hp * 0.25) + 'l-6 4M20 ' + r1(yT + hp * 0.6) + 'h50l-6-4M70 ' + r1(yT + hp * 0.6) + 'l-6 4"/></g>' +
          '<g class="ob-carga ob-carga-tempestade ob-setas-vento ob-setas-forte"><path d="M10 ' + r1(yT + hp * 0.2) + 'h60l-6-4M70 ' + r1(yT + hp * 0.2) + 'l-6 4M10 ' + r1(yT + hp * 0.5) + 'h60l-6-4M70 ' + r1(yT + hp * 0.5) + 'l-6 4M10 ' + r1(yT + hp * 0.8) + 'h60l-6-4M70 ' + r1(yT + hp * 0.8) + 'l-6 4"/></g>' +
          '<g class="ob-andantes-planta">' + figuras(2, 146, x0 + bp + 14) + "</g>";
        return s;
      },
      legendaErguer: "🏗️ Assentando a fundação, subindo as paredes fiada a fiada, coroando com as ameias...",
    },
    mapa: function (sit, dados) {
      if (sit === "terreno") return '<path d="M138 104h20" stroke="' + TINTA + '" stroke-width="1" opacity=".45"/><path d="M140 104v-5M145 104v-5M140 101h5"' + T + ' stroke-width="1" opacity=".6"/><path d="M152 104v-8" stroke="#5a3d22" stroke-width="2.2"/><path d="M144 88h16l-1 8h-14z" fill="#d6c39b"' + T + ' stroke-width="1"/><path d="M147 91.5h10M147 94h6"' + T + ' stroke-width=".8" opacity=".7"/>';
      var caida = sit === "ferida";
      var s = '<g' + (caida ? ' transform="rotate(16 154 104)"' : "") + '><rect class="ob-mp-deck' + (sit === "fraca" ? " ob-m-range" : "") + '" x="140" y="66" width="14" height="38"' + T + ' stroke-width=".9"/>' +
        '<path d="M139 66h16v-3h-3v2h-3v-2h-4v2h-3v-2h-3z" fill="#cdbb8c"' + T + ' stroke-width=".7"/><path d="M147 72v4M147 84v4"' + T + ' stroke-width="1"/><path d="M145 104v-5q2-2 4 0v5z" fill="#3b2412"/>' +
        (caida ? '<path d="M141 100l4-5-2-5 4-5" fill="none" stroke="#a02020" stroke-width="1.1"/>' : bandeirinha(147, 63, !!(dados && dados.ouro))) + "</g>";
      if (caida) s += fumaca(146, 70);
      else s += andantes(130, 99.6, 20) + (dados && dados.reconstruida ? bronzinho(142, 100) : "");
      return s;
    },
  };
  function juntas(x0, yT, bp, hp) {
    var d = "";
    for (var y = yT + 8; y < yT + hp - 4; y += 8) d += "M" + r1(x0) + " " + r1(y) + "h" + r1(bp);
    return d;
  }
})();
