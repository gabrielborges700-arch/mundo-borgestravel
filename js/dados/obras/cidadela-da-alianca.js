/**
 * cidadela-da-alianca.js — BLOCO 6 · CIDADELA DA ALIANÇA (beleza × segurança, fundação, arco, cerco)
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

  var FUN = {
    rocha: { id: "rocha", nome: "Alicerce na rocha", resumo: "o chão aguenta 500 kPa", cap: 500, preco: 40, moedas: "40 moedas", runa: "1.4", laudo: "alicerce na rocha, 500 kPa",
      seda: "Rocha sob a cidadela. Os sete reinos concordam: tudo começa pela base.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28l8-12 10 2 8-8 10 8 8 10z" fill="#cdbb8c" stroke="#3b2412" stroke-width="1.3"/><rect x="12" y="10" width="24" height="8" fill="#b39c72" stroke="#3b2412" stroke-width="1.2"/></svg>' },
    estacas: { id: "estacas", nome: "Estacas até a rocha", resumo: "atravessam a lama · 500 kPa, mais caras", cap: 500, preco: 60, moedas: "60 moedas", runa: "1.4", laudo: "estacas cravadas até a rocha, 500 kPa",
      seda: "Estacas até a rocha: caras, mas transformam lama em chão firme.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 14h44v14H2z" fill="#9c8a6a" stroke="#3b2412" stroke-width="1.2"/><path d="M10 10v16M24 10v16M38 10v16" stroke="#5a3a1c" stroke-width="3"/><rect x="4" y="4" width="40" height="6" fill="#b39c72" stroke="#3b2412" stroke-width="1.2"/><path d="M2 28h44" stroke="#3b2412" stroke-width="1.6"/></svg>' },
    mole: { id: "mole", nome: "Direto no solo mole", resumo: "o chão aguenta 120 kPa", cap: 120, preco: 0, moedas: "de graça", runa: "1.4", laudo: "direto no solo mole, 120 kPa",
      seda: "Na lama? Muralha pesada em chão mole é a história de Pisa contada de novo.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 28q8-6 16-2t14 0 14 2v2H2z" fill="#9c8a6a" stroke="#3b2412" stroke-width="1.2"/><rect x="14" y="6" width="20" height="14" fill="#d9c49a" stroke="#3b2412" stroke-width="1.2" transform="rotate(6 24 20)"/></svg>' },
  };
  var SAL = {
    contrafortes: { id: "contrafortes", nome: "Arco com contrafortes", resumo: "o empuxo do arco encontra ombros · resiste 600 kN", capH: 600, preco: 40, moedas: "40 moedas", runa: "0.8", laudo: "arco de pedra com contrafortes, 600 kN de empuxo",
      seda: "Arco com contrafortes: o arco empurra para fora, e os ombros de pedra respondem. Ação e reação em pedra.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M10 28V14q14-16 28 0v14" fill="none" stroke="#3b2412" stroke-width="2.4"/><path d="M2 28V18h8v10M38 28V18h8v10" fill="#cdbb8c" stroke="#3b2412" stroke-width="1.2"/></svg>' },
    sem: { id: "sem", nome: "Arco sem contrafortes", resumo: "mais leve e barato · a muralha segura só 150 kN de empuxo", capH: 150, preco: 20, moedas: "20 moedas", runa: "0.8", laudo: "arco de pedra sem contrafortes, 150 kN",
      seda: "Arco sem contrafortes? Lindo no desenho. Mas quem segura o empurrão para fora, aprendiz?",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M10 28V14q14-16 28 0v14" fill="none" stroke="#3b2412" stroke-width="2.4"/><path d="M6 18l-4 3M42 18l4 3" stroke="#a02020" stroke-width="1.4"/></svg>' },
    madeira: { id: "madeira", nome: "Vigas de madeira no vão", resumo: "sem empuxo · 12 m de vão vergam com os anos", capH: 1e9, preco: 15, moedas: "15 moedas", runa: "1.3", fraca: true, laudo: "vigas de madeira de 12 m, sem empuxo",
      seda: "Madeira no vão grande: não empurra as paredes, mas verga com os anos e apodrece calada.",
      icone: '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M6 12h36" stroke="#a8733d" stroke-width="4"/><path d="M6 12v16M42 12v16" stroke="#3b2412" stroke-width="2"/><path d="M14 14q10 6 20 0" fill="none" stroke="#6b4a2b" stroke-width="1.2"/></svg>' },
  };
  var EST = [
    { id: "inauguracao", emoji: "👑", nome: "a inauguração lota os salões", q: 4, fator: 1.0, nota: "multidão de 4 kPa nos salões" },
    { id: "cerco", emoji: "⚔️", nome: "o cerco: o aríete bate na muralha", q: 1, fator: 1.0, ariete: 240, nota: "aríete de 240 kN a meia altura" },
    { id: "tempestade", emoji: "⛈️", nome: "a tempestade de inverno", q: 1, fator: 1.0, vento: 2.08, nota: "vento 1,6 kPa ×1,3, chuva" },
  ];
  var ORC = 170, PER = 120, GAMA = 24, PRECO_M3 = 0.015, S = 12, RISE = 3, W_ARC = 20, NORMA = 30, BELEZA_OURO = 35, H_MIN = 8, YC = 146;
  function espessura(beleza, h, fun, sal) {
    var estrutural = (100 - beleza) / 100 * ORC - (fun ? fun.preco : 0) - (sal ? sal.preco : 0);
    return limitar(estrutural / (PER * h * PRECO_M3), 0.3, 3.0);
  }
  CAT.obras.bloco6 = {
    id: "bloco6", nome: "Cidadela da Aliança", icone: "🏰", guardia: "Concórdia, a Rainha da Aliança", emoji: "👑", orcamento: ORC,
    falas: {
      nova: "Aproxima-te do trono. A cidadela é a obra dos sete reinos: fundação, arco, muralha, e beleza. O cofre tem 170 moedas: o que fores gastar em vitrais e torres, falta na espessura da muralha. A norma do reino exige pelo menos 30% em segurança. O conselho quer muralhas de 8 m.",
      pe: "A Grande Aliança está selada em pedra. Bela e segura, como uma cidade deve ser.",
      ouro: "Bela E segura: eis a Cidade Completa. Quem acha que é um ou outro ainda não entendeu a Aliança.",
      fraca: "De pé, mas a Aliança não está inteira. Falta folga, falta altura, ou há madeira que o tempo vai cobrar.",
      ferida: "A cidadela ruiu, ou o fiscal a interditou. Nenhum reino sozinho a salva: lê o laudo e une-os de novo.",
      reconstruida: "Reconstruída pela segunda aliança. A placa de bronze é tua, construtor de reinos.",
      orcamento: "O tesoureiro cruzou os braços: isso custa mais do que o reino tem. Afina o projeto.",
      voltarFerida: "De volta ao trono. Fundação, arco, muralha ou norma: o laudo disse qual.", voltarPe: "De volta ao trono. Mais beleza cabe? Só se a muralha aguentar.",
    },
    cartas: [
      { id: "fundacao", titulo: "A fundação: onde apoiar", opcoes: FUN, ordem: ["rocha", "estacas", "mole"] },
      { id: "salao", titulo: "O salão: como vencer o vão de 12 m", opcoes: SAL, ordem: ["contrafortes", "sem", "madeira"] },
    ],
    ajustes: [
      { id: "beleza", rotulo: "Parte do cofre para a beleza", min: 0, max: 80, passo: 5, padrao: 30, dica: "Vitrais, torres e douração. O que vai para a beleza sai da espessura da muralha. A norma exige 30% de segurança.",
        formatar: function (v, cfg) { var fun = FUN[cfg.fundacao], sal = SAL[cfg.salao]; return fmt(v) + " % beleza · " + fmt(100 - v) + " % segurança  (muralha de " + fmt(espessura(v, cfg.altura, fun, sal), 2) + " m)"; },
        falas: { alto: "Tanto em vitrais? Linda... mas passa de 70% e o fiscal a interdita antes da festa. A norma pede 30% de segurança.", baixo: "Zero de beleza? Segura como um calabouço. Ninguém quer morar num." } },
      { id: "altura", rotulo: "Altura das muralhas", min: 6, max: 18, passo: 1, padrao: 10, dica: "Muralha alta impõe respeito, custa pedra e dá braço ao vento e ao aríete.",
        formatar: function (v) { return fmt(v) + " m" + (v >= H_MIN ? "  (o conselho aprova)" : "  (baixa: o conselho pede " + H_MIN + " m)"); },
        falas: { alto: "Dezoito metros de muralha! O mesmo cofre, espalhado em mais altura, fica fino.", baixo: "Seis metros? Qualquer escada de cerco a vence." } },
    ],
    estagios: EST,
    medidor: { titulo: "Esforço × capacidade", valor: function (e) { return fmt(e.razao * 100) + " %"; }, sub: function (e) { return "pior: " + e.pior; } },
    tiles: [
      { rotulo: "Espessura da muralha", valor: function (e) { return fmt(e.t, 2) + " m"; }, sub: "o que sobrou do cofre virou pedra", vazio: "m que o cofre comprou" },
      { rotulo: "Fator de segurança", fs: true, sub: "o menor entre solo, arco e muralha (meta ≥ 1,5)" },
      { rotulo: "Empuxo do arco", valor: function (e) { return fmt(e.Harc) + " kN"; }, sub: function (e, cfg) { return "o salão resiste a " + (SAL[cfg.salao].capH > 1e6 ? "∞ (sem empuxo)" : fmt(SAL[cfg.salao].capH) + " kN"); } },
      { rotulo: "Pressão no solo", valor: function (e) { return fmt(e.p) + " kPa"; }, sub: function (e, cfg) { return "o chão aguenta " + fmt(FUN[cfg.fundacao].cap) + " kPa"; } },
    ],
    escala: function (cfg) { return "1 : 240 · " + fmt(100 - cfg.beleza) + " % segurança"; },
    calcular: function (cfg) {
      var fun = FUN[cfg.fundacao], sal = SAL[cfg.salao];
      var beleza = limitar(Number(cfg.beleza), 0, 80), h = limitar(Number(cfg.altura), 6, 18);
      var t = espessura(beleza, h, fun, sal);
      var r = { completo: !!(fun && sal), t: t };
      r.custo = custoDe([{ rotulo: "fundação", valor: fun ? fun.preco : 0 }, { rotulo: "salão", valor: sal ? sal.preco : 0 }, { rotulo: "muralhas", valor: PER * h * t * PRECO_M3 }, { rotulo: "beleza", valor: beleza / 100 * ORC }], ORC);
      r.custo.dentro = true; // a beleza é o que sobra: o cofre fecha sempre
      if (!r.completo) return r;
      var W = GAMA * t * h, p = W / (t + 0.6), Mr = GAMA * t * h * t / 2;
      var ests = EST.map(function (def, i) {
        var Harc = (W_ARC + def.q * def.fator * 3) * S * S / (8 * RISE);
        var Mv = def.ariete ? def.ariete * (h / 2) / 4 : def.vento ? def.vento * h * h / 2 : 0.2 * h * h / 2;
        var rs = p / fun.cap, ra = sal.capH > 1e6 ? 0 : Harc / sal.capH, rm = Mv / Mr;
        var pior = rs >= ra && rs >= rm ? "o solo" : ra >= rm ? "o arco" : "a muralha";
        var e = estagio(def, { indice: i, t: t, p: p, Harc: Harc, Mv: Mv, Mr: Mr, fs: Math.min(fun.cap / p, sal.capH / Math.max(Harc, 1e-9), Mr / Math.max(Mv, 1e-9)), razao: Math.max(rs, ra, rm), pior: pior,
          cargaTexto: def.ariete ? fmt(def.ariete) + " kN" : def.vento ? fmt(def.vento, 2) + " kPa" : fmt(def.q) + " kPa", esforcoTexto: fmt(Math.max(rs, ra, rm) * 100) + " %", deflPx: 0 });
        if (i === 0 && 100 - beleza < NORMA) { e.resultado = "falha"; e.falha = "norma"; e.runa = "6.4"; e.porque = "Só " + fmt(100 - beleza) + " % do cofre foi para a segurança, e a norma do reino exige no mínimo " + NORMA + " %. O fiscal interditou a cidadela antes da inauguração: abaixo da norma, nenhuma beleza salva a obra (runa 6.4)."; }
        else if (p >= fun.cap) { e.resultado = "falha"; e.falha = "afunda"; e.runa = "1.4"; e.porque = "A muralha de " + fmt(t, 2) + " m pediu ao chão " + fmt(p) + " kPa e ele só aguentava " + fmt(fun.cap) + ". Afundou de um lado e rachou. Fundação é o primeiro reino (runas 1.4 e E.5)."; }
        else if (Harc >= sal.capH) { e.resultado = "falha"; e.falha = "abre"; e.runa = "0.8"; e.porque = "O arco do salão empurrou as paredes para fora com " + fmt(Harc) + " kN e, sem contrafortes, elas só seguravam " + fmt(sal.capH) + ". Abriram, e a pedra de fecho caiu. Todo arco precisa de ombros (runa 0.8)."; }
        else if (Mv >= Mr) { e.resultado = "falha"; e.falha = "tomba"; e.runa = "6.1"; e.porque = (def.ariete ? "O aríete bateu com " + fmt(def.ariete) + " kN" : "O vento empurrou") + " e fez " + fmt(Mv) + " kN·m por metro de muralha; com " + fmt(t, 2) + " m de espessura ela só resistia " + fmt(Mr) + ". Tombou. Beleza demais, muralha de menos (runas 6.1 e 6.4)."; }
        return e;
      });
      var extras = [];
      if (sal.fraca) extras.push({ runa: "1.3", texto: "vigas de madeira de 12 m vergam com os anos e apodrecem caladas (runa 1.3)" });
      if (h < H_MIN) extras.push({ runa: null, texto: "muralhas de " + fmt(h) + " m; o conselho pedia " + H_MIN + " m: de pé, mas sem cumprir o que o reino pediu" });
      r.ouroExtra = beleza >= BELEZA_OURO; // ouro só se também for bela
      fecharVeredito(r, ests, extras);
      r.ouro = r.veredito === "pe" && beleza >= BELEZA_OURO;
      r.resumo = "Fator de segurança de " + fmt(r.fsMin, 2) + " no pior estágio, com " + fmt(beleza) + " % do cofre em beleza.";
      r.itens = ["<strong>Fundação:</strong> " + esc(fun.laudo), "<strong>Salão:</strong> " + esc(sal.laudo), "<strong>Muralhas:</strong> " + fmt(h) + " m de altura, " + fmt(t, 2) + " m de espessura (" + fmt(100 - beleza) + " % do cofre em segurança)", "<strong>Beleza:</strong> " + fmt(beleza) + " % do cofre em vitrais, torres e douração"];
      r.nota = "Modelo simplificado da Mesa: a espessura da muralha é o que o cofre compra depois da beleza; p = W/(t+0,6); empuxo do arco H = wS²/8f; muralha no aríete e no vento como bloco rígido (Mr = W·t/2).";
      return r;
    },
    planta: {
      fundo: function () { return ceu() + '<path class="ob-colina" d="M0 150q90-30 180-24t180 24v60H0z"/><path class="ob-margem" d="M0 146h360v64H0z"/><path class="ob-margem-borda" d="M0 146h360"/>'; },
      estrutura: function (cfg) {
        var fun = FUN[cfg.fundacao], sal = SAL[cfg.salao], esb = !fun || !sal;
        var beleza = Number(cfg.beleza), h = Number(cfg.altura), t = espessura(beleza, h, fun, sal), hp = h * 4.2, tp = Math.max(3, t * 7), yT = YC - hp;
        var torres = beleza >= 20 ? 2 : beleza >= 10 ? 1 : 0, vitrais = beleza >= 30, ouro = beleza >= 50;
        var s = "";
        if (fun && fun.id === "rocha") s += '<path class="ob-rocha" d="M40 146l12-8 16 2 12-6 200 0 12 6 16-2 12 8v16H40z"/>';
        if (fun && fun.id === "estacas") s += '<path class="ob-lama" d="M40 146h280v14H40z"/><path class="ob-estacas" d="M70 146v18M110 146v18M150 146v18M210 146v18M250 146v18M290 146v18"/>';
        if (fun && fun.id === "mole") s += '<path class="ob-lama" d="M40 146h280v14H40z"/><path class="ob-pontos" d="M60 152h1M90 155h1M130 151h1M230 155h1M270 151h1M300 154h1"/>';
        // muralhas esquerda e direita (grupos que tombam/afundam)
        s += '<g class="ob-ci-muralha ob-ci-mur-e' + (esb ? " ob-esboco" : "") + '" style="transform-origin:60px 146px"><rect class="ob-ci-pedra" x="60" y="' + r1(yT) + '" width="60" height="' + r1(hp) + '"/><path class="ob-ci-ameias" d="M58 ' + r1(yT) + 'h64v-6h-6v4h-7v-4h-7v4h-7v-4h-7v4h-7v-4h-7v4h-7v-4h-9z"/><path class="ob-ci-esp" d="M60 ' + r1(yT + 4) + 'h' + r1(tp) + 'v' + r1(hp - 4) + 'h-' + r1(tp) + 'z"/></g>' +
          '<g class="ob-ci-muralha ob-ci-mur-d' + (esb ? " ob-esboco" : "") + '" style="transform-origin:300px 146px"><rect class="ob-ci-pedra" x="240" y="' + r1(yT) + '" width="60" height="' + r1(hp) + '"/><path class="ob-ci-ameias" d="M238 ' + r1(yT) + 'h64v-6h-6v4h-7v-4h-7v4h-7v-4h-7v4h-7v-4h-7v4h-7v-4h-9z"/><path class="ob-ci-esp" d="M' + r1(300 - tp) + ' ' + r1(yT + 4) + 'h' + r1(tp) + 'v' + r1(hp - 4) + 'h-' + r1(tp) + 'z"/></g>';
        // salão central com arco (ou vigas)
        var yS = Math.min(yT + 10, 112);
        s += '<g class="ob-ci-salao' + (esb ? " ob-esboco" : "") + '"><rect class="ob-ci-pedra" x="120" y="' + r1(yS) + '" width="120" height="' + r1(YC - yS) + '"/>';
        if (sal && sal.id !== "madeira") s += '<path class="ob-ci-arco" d="M150 146V128q30-30 60 0v18"/><path class="ob-ci-fecho" d="M176 113h8l-1 6h-6z"/>';
        else if (sal) s += '<path class="ob-ci-vigas" d="M126 122h108M126 128h108"/><path class="ob-ci-arco" d="M150 146v-18h60v18" style="stroke-dasharray:none"/>';
        if (sal && sal.id === "contrafortes") s += '<path class="ob-ci-contraforte" d="M120 146v-24l-14 6v18zM240 146v-24l14 6v18z"/>';
        if (vitrais) s += '<path class="ob-ci-vitral" d="M136 ' + r1(yS + 10) + 'h8v12h-8zM216 ' + r1(yS + 10) + 'h8v12h-8z"/>';
        s += '<path class="ob-ci-cupula' + (ouro ? " ob-ci-ouro" : "") + '" d="M150 ' + r1(yS) + 'q30-26 60 0z"/>' + (ouro ? '<circle class="ob-ci-ouro" cx="180" cy="' + r1(yS - 15) + '" r="2.5"/>' : "") + bandeira(180, yS - 13) + "</g>";
        for (var i = 0; i < torres; i++) { var xt = i === 0 ? 48 : 312; s += '<g class="ob-ci-torre' + (esb ? " ob-esboco" : "") + '"><rect class="ob-ci-pedra" x="' + (xt - 8) + '" y="' + r1(yT - 16) + '" width="16" height="' + r1(hp + 16) + '"/><path class="ob-ci-teto' + (ouro ? " ob-ci-ouro" : "") + '" d="M' + (xt - 10) + ' ' + r1(yT - 16) + 'l10-14 10 14z"/><path class="ob-ci-flamula" d="M' + xt + ' ' + r1(yT - 30) + 'v-8l8 2-8 2"/></g>'; }
        s += '<path class="ob-trinca" d="M130 ' + r1(yT + 10) + 'l5 8-4 5 6 6"/><path class="ob-ci-fita" d="M40 120h280"/><text class="ob-ci-fita-txt" x="180" y="117" text-anchor="middle">INTERDITADA PELA NORMA</text>' +
          '<g class="ob-cotas"><path d="M30 ' + r1(yT) + 'h6M30 146h6M33 ' + r1(yT) + 'V146"/><text x="27" y="' + r1((yT + 146) / 2) + '" text-anchor="middle" transform="rotate(-90 27 ' + r1((yT + 146) / 2) + ')">h = ' + fmt(h) + ' m</text><text x="180" y="175" text-anchor="middle">muralha de ' + fmt(t, 2) + ' m · beleza ' + fmt(beleza) + ' %</text></g>' +
          '<g class="ob-carga ob-carga-inauguracao">' + figuras(5, 146, 150) + '</g>' +
          '<g class="ob-carga ob-carga-cerco ob-ci-ariete"><rect x="0" y="' + r1(YC - hp / 2 - 4) + '" width="34" height="8" rx="2"/><circle cx="6" cy="' + r1(YC - 3) + '" r="3"/><circle cx="28" cy="' + r1(YC - 3) + '" r="3"/><path d="M6 ' + r1(YC - hp / 2) + 'v' + r1(hp / 2 - 6) + 'M28 ' + r1(YC - hp / 2) + 'v' + r1(hp / 2 - 6) + '"/></g>' +
          '<g class="ob-andantes-planta">' + figuras(3, 146, 150) + "</g>";
        return s;
      },
      quedaPx: {},
      legendaErguer: "🏗️ Alicerçando, erguendo as muralhas, fechando o arco do salão, dourando as torres...",
    },
    mapa: function (sit, dados) {
      if (sit === "terreno") return '<path d="M144 104h14" stroke="' + TINTA + '" stroke-width="1" opacity=".45"/><path d="M146 104v-4M150 104v-4M146 101.5h4"' + T + ' stroke-width="1" opacity=".6"/><path d="M155 104v-7" stroke="#5a3d22" stroke-width="2"/><path d="M148 90h12l-1 7h-10z" fill="#d6c39b"' + T + ' stroke-width="1"/><path d="M150 93h8M150 95h5"' + T + ' stroke-width=".8" opacity=".7"/>';
      var caida = sit === "ferida";
      var s = '<g' + (caida ? ' transform="rotate(14 157 100)"' : "") + ' class="' + (sit === "fraca" ? "ob-m-range" : "") + '"><rect class="ob-mp-deck" x="147" y="70" width="11" height="30"' + T + ' stroke-width=".9"/><path d="M146 70h13v-3h-3v2h-3v-2h-3v2h-3v-2h-1z" fill="#cdbb8c"' + T + ' stroke-width=".7"/><path d="M152.5 76v3M152.5 86v3"' + T + ' stroke-width="1"/>' +
        (caida ? '<path d="M149 96l3-5-2-5 3-4" fill="none" stroke="#a02020" stroke-width="1.1"/>' : bandeirinha(152.5, 67, !!(dados && dados.ouro))) + "</g>";
      return s + (caida ? fumaca(150, 74) : andantes(130, 95.6, 14) + (dados && dados.reconstruida ? bronzinho(147, 96) : ""));
    },
  };
})();
