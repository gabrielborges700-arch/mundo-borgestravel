/**
 * reino-4-musculos.js — SIMULADORES DAS RUNAS DO REINO 4 (Músculos)
 *
 * 4.1 — Tensão: salto agulha × elefante (força dividida pela área)
 * 4.2 — O prédio que encolhe (encurtamento elástico + retração + fluência)
 * 4.3 — Os 5 vilões na esponja quadriculada
 * 4.6 — O material certo para cada peça
 *
 * As peças de montar (moldura, slider, chave, mostrar, veredito, cumprir...)
 * vêm de simuladores-runas.js, carregado ANTES deste arquivo.
 */
(function () {
  "use strict";
  var R = window.SIM_RUNAS;
  if (!R) return;
  var p = R.pecas;
  var TINTA = p.TINTA, VERMELHO = p.VERMELHO, n1 = p.n1, limitar = p.limitar, fmt = p.fmt,
      el = p.el, texto = p.texto, seta = p.seta, moldura = p.moldura, slider = p.slider,
      mostrar = p.mostrar, escolha = p.escolha, veredito = p.veredito, cumprir = p.cumprir,
      aoMudar = p.aoMudar, chao = p.chao, pintada = p.pintada;

  // =====================================================================
  // 4.1 — Tensão: salto agulha × elefante (força dividida pela área)
  // =====================================================================
  function simTensao(painel) {
    var m = moldura(painel, {
      id: "4.1", larg: 600, alt: 230,
      prancha: ["XXIII", "Do salto agulha, da pata do elefante e do piso que sente a tensão"],
      intro: "Tensão é a força dividida pela área que a recebe. A mesma força numa área pequena aperta muito mais cada pedacinho do piso. " +
        "Quem marca um piso de madeira: um elefante de 4 toneladas ou uma pessoa de salto agulha?",
      missao: "teste o elefante e a pessoa de salto agulha. Qual dos dois marca o piso?",
      nota: "As áreas de apoio (salto: 1 cm²; tênis: 150 cm²; cada pata: 1.000 cm²) e o piso que marca acima de 3 MPa são <b>deste modelo</b>. " +
        "A conta (tensão = força ÷ área) é de verdade.",
    });
    var svg = m.svg;
    var quem = escolha(m, { id: "sr41-quem", nome: "Quem pisa", valor: "salto", opcoes: [["salto", "Pessoa de salto agulha"], ["tenis", "Pessoa de tênis"], ["elefante", "Elefante"]] });
    var massa = slider(m, { id: "sr41-massa", rotulo: "Massa da pessoa", nome: "Massa da pessoa, em quilos", min: 30, max: 100, passo: 5, valor: 60, texto: function (v) { return v + " kg"; } });
    var testouSalto = false, testouElefante = false;
    var gCena = el("g", null, svg);
    var LIMITE = 3; // MPa (piso de madeira macia, deste modelo)

    aoMudar(m, function () {
      var q = quem.valor(), mk = q === "elefante" ? 4000 : Number(massa.value);
      var area = q === "salto" ? 1 : q === "tenis" ? 150 : 4000;        // cm²
      var forca = mk * 9.81;                                             // N
      var tensao = forca / (area / 10000) / 1e6;                         // MPa
      var marca = tensao > LIMITE;
      massa.closest(".sr-slider").hidden = q === "elefante";
      if (q === "salto") testouSalto = true;
      if (q === "elefante") testouElefante = true;
      gCena.innerHTML = "";
      // piso de madeira em corte
      el("rect", { x: 40, y: 170, width: 520, height: 44, fill: "#c99a5e", stroke: TINTA, "stroke-width": 2 }, gCena);
      for (var k = 0; k < 6; k++) el("path", { d: "M40 " + (178 + k * 6) + "q130 -4 260 0t260 0", fill: "none", stroke: "#8a5a2b", "stroke-width": 1, opacity: 0.6 }, gCena);
      var largApoio = q === "salto" ? 6 : q === "tenis" ? 70 : 150;
      // setas de pressão embaixo do apoio: mais juntas e grossas quanto maior a tensão
      var nSetas = q === "salto" ? 1 : 5, grossura = limitar(1.5 + Math.log10(tensao * 1000 + 1) * 1.1, 1.5, 6);
      for (var i = 0; i < nSetas; i++) {
        var xs = 300 - largApoio / 2 + (nSetas === 1 ? largApoio / 2 : i * largApoio / (nSetas - 1));
        seta(gCena, xs, 150, xs, 172 + (marca ? 8 : 0), VERMELHO, grossura);
      }
      if (marca) el("path", { d: "M" + (300 - largApoio / 2 - 6) + " 170q" + (largApoio / 2 + 6) + " 18 " + (largApoio + 12) + " 0", fill: "#7a4a24", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      // quem pisa
      if (pintada(gCena, q)) {
        // o elefante, o salto e o tênis pintados estão no cenas-runas.js
      } else if (q === "elefante") {
        el("path", { d: "M190 150v-50q0-50 80-56q90-4 120 40l20 6v60h-24v-30h-20v30h-26v-30h-60v30h-26v-30h-20v30z", fill: "#9aa0a3", stroke: TINTA, "stroke-width": 2, "stroke-linejoin": "round" }, gCena);
        el("path", { d: "M410 70q30 10 28 60", fill: "none", stroke: TINTA, "stroke-width": 9, "stroke-linecap": "round" }, gCena);
        el("path", { d: "M410 70q30 10 28 60", fill: "none", stroke: "#9aa0a3", "stroke-width": 6, "stroke-linecap": "round" }, gCena);
        el("circle", { cx: 392, cy: 66, r: 3, fill: TINTA }, gCena);
      } else {
        el("path", { d: q === "salto" ? "M260 150h70q14 0 14-12l-6-6h-60l-14 4-4 14zM263 136l-3 14" : "M262 150h80q8 0 8-10l-8-8h-70l-10 8z", fill: q === "salto" ? "#8b1a1a" : "#3f5d8a", stroke: TINTA, "stroke-width": 2 }, gCena);
        if (q === "salto") el("path", { d: "M262 136l35 0-37 14z", fill: "#5a0d0d" }, gCena);
        el("path", { d: "M290 132v-90M318 132v-90", stroke: TINTA, "stroke-width": 9, "stroke-linecap": "round" }, gCena);
        el("path", { d: "M290 132v-90M318 132v-90", stroke: "#f1d3a8", "stroke-width": 6, "stroke-linecap": "round" }, gCena);
      }
      mostrar(m, [["Força", fmt(forca / 1000, 1) + " kN"], ["Área que encosta no piso", area.toLocaleString("pt-BR") + " cm²"], ["Tensão no piso", tensao >= 1 ? fmt(tensao, 1) + " MPa" : Math.round(tensao * 1000) + " kPa"]]);
      if (marca) veredito(m, "perigo", "Marcou o piso! Toda a força num apoio minúsculo dá uma tensão de " + fmt(tensao, 1) + " MPa.");
      else veredito(m, "ok", "O piso aguenta: a força se espalha por uma área grande.");
      if (testouSalto && testouElefante) cumprir(m, "A pessoa de salto! O elefante pesa muito mais, mas espalha o peso em quatro patas largas.");
    });
  }

  // =====================================================================
  // 4.2 — O prédio que encolhe (encurtamento elástico + retração + fluência)
  // =====================================================================
  function simEncolhe(painel) {
    var m = moldura(painel, {
      id: "4.2", larg: 600, alt: 260,
      prancha: ["XXIV", "Do arranha-céu que encolhe com o próprio peso e com os anos"],
      intro: "Tudo se deforma sob carga. Os pilares de concreto de um arranha-céu são espremidos pelo peso de cima; depois, o concreto ainda perde água (retração) " +
        "e se deforma devagar sob a carga (fluência). Por isso cada andar nasce um tiquinho mais alto do que o desenho.",
      missao: "para um prédio de 828 m, como o Burj Khalifa, descubra quanto ele encolhe depois de 30 anos.",
      nota: "O concreto com rigidez de cerca de 30 GPa é real; o aperto médio de 5 MPa nos pilares e a curva da retração e da fluência são <b>deste modelo</b>, " +
        "ajustados para dar os ~30 cm que os engenheiros calcularam para o Burj Khalifa.",
    });
    var svg = m.svg;
    var altura = slider(m, { id: "sr42-altura", rotulo: "Altura do prédio", nome: "Altura do prédio, em metros", min: 100, max: 828, passo: 4, valor: 300, texto: function (v) { return v + " m"; } });
    var anos = slider(m, { id: "sr42-anos", rotulo: "Anos depois de pronto", nome: "Anos depois de o prédio ficar pronto", min: 0, max: 30, valor: 0, texto: function (v) { return v + (v === 1 ? " ano" : " anos"); } });
    chao(svg, 240, 600);
    var gCena = el("g", null, svg);

    aoMudar(m, function () {
      var H = Number(altura.value), a = Number(anos.value);
      var elastico = H * 5 / 30000;                         // m: σ·H/E com σ = 5 MPa, E = 30 GPa
      var tempo = 1.2 * (1 - Math.exp(-a / 4));             // retração + fluência (deste modelo)
      var total = elastico * (1 + tempo);                   // m
      gCena.innerHTML = "";
      var hPx = 40 + H / 828 * 170, X = 300, larg = 50 - H / 828 * 14;
      var topo = 240 - hPx, desce = Math.min(total * 100 * 0.55, 40); // desenho exagerado
      el("line", { x1: X - 90, x2: X + 90, y1: topo, y2: topo, stroke: "#b26a00", "stroke-width": 2, "stroke-dasharray": "6 4" }, gCena);
      texto(gCena, X + 96, topo + 5, "altura do desenho", { class: "sv-rotulo" });
      el("path", { d: "M" + (X - larg / 2) + " 240V" + (topo + desce) + "L" + X + " " + (topo + desce - 18) + "L" + (X + larg / 2) + " " + (topo + desce) + "V240z", fill: "#c9c4b6", stroke: TINTA, "stroke-width": 2 }, gCena);
      el("path", { d: "M" + (X - larg / 2 + 3) + " 236V" + (topo + desce + 4) + "H" + (X + larg / 2 - 3) + "V236z", fill: "none", class: "cr-vidros" }, gCena);
      for (var y = 236; y > topo + desce + 4; y -= 10) el("line", { x1: X - larg / 2, x2: X + larg / 2, y1: y, y2: y, stroke: TINTA, "stroke-width": 0.7, opacity: 0.5 }, gCena);
      if (desce > 3) seta(gCena, X - 70, topo, X - 70, topo + desce, VERMELHO, 3);
      mostrar(m, [["Encolheu com o peso, no dia em que ficou pronto", Math.round(elastico * 100) + " cm"], ["Com " + a + (a === 1 ? " ano" : " anos") + " de retração e fluência", Math.round(total * 100) + " cm"],
        "O desenho exagera o encolhimento para dar para ver."]);
      veredito(m, "neutro", "O topo desceu " + Math.round(total * 100) + " cm. Por isso os andares são construídos um tiquinho mais altos que o desenho.");
      if (H >= 828 && a >= 30) cumprir(m, "Uns 30 cm! Quase a altura de uma régua escolar, num prédio que não se mexe de lugar.");
    });
  }

  // =====================================================================
  // 4.3 — Os 5 vilões na esponja quadriculada
  // =====================================================================
  function simCincoViloes(painel) {
    var m = moldura(painel, {
      id: "4.3", larg: 600, alt: 240,
      prancha: ["XXV", "Da esponja quadriculada e dos cinco esforços que a deformam"],
      intro: "Desenhe uma grade numa esponja e faça força: os quadradinhos mostram o esforço. Tração estica, compressão esmaga, flexão entorta, " +
        "torção torce e cisalhamento corta de lado. Todo colapso vem de um deles ou de uma combinação.",
      missao: "use os cinco vilões, um de cada vez.",
      nota: "As deformações estão exageradas para dar para ver, como numa esponja de verdade.",
    });
    var svg = m.svg;
    var vilao = escolha(m, { id: "sr43-vilao", nome: "Esforço", valor: "tracao",
      opcoes: [["tracao", "Tração"], ["compressao", "Compressão"], ["flexao", "Flexão"], ["torcao", "Torção"], ["cisalhamento", "Cisalhamento"]] });
    var forca = slider(m, { id: "sr43-forca", rotulo: "Força", nome: "Força aplicada, de 0 a 10", min: 0, max: 10, valor: 6, texto: function (v) { return v + " de 10"; } });
    var usados = {};
    var INFO = {
      tracao: ["puxa a peça e a estica (e ela afina um pouco)", "cabos e tirantes"],
      compressao: ["empurra a peça e a esmaga (e ela engorda um pouco)", "pilares e arcos"],
      flexao: ["entorta: em cima esmaga, embaixo estica, e no meio há uma linha que nem estica nem encolhe", "vigas e lajes"],
      torcao: ["torce a peça, como um pano molhado: as linhas retas viram espirais", "eixos e vigas de borda"],
      cisalhamento: ["faz uma camada escorregar sobre a outra: os quadrados viram losangos", "parafusos, rebites e pinos"],
    };
    var gCena = el("g", null, svg);
    var NX = 10, NY = 4, LX = 360, LY = 120, X0 = 120, Y0 = 60;

    aoMudar(m, function () {
      var v = vilao.valor(), f = Number(forca.value) / 10;
      if (f > 0) usados[v] = true;
      gCena.innerHTML = "";
      function ponto(u, w) { // u de 0 a 1 (comprimento), w de 0 a 1 (altura, 0 em cima)
        var x = u * LX, y = w * LY;
        if (v === "tracao") { x = x * (1 + 0.35 * f); y = (w - 0.5) * LY * (1 - 0.12 * f) + LY / 2; x -= LX * 0.175 * f; }
        else if (v === "compressao") { x = x * (1 - 0.3 * f) + LX * 0.15 * f; y = (w - 0.5) * LY * (1 + 0.15 * f) + LY / 2; }
        else if (v === "cisalhamento") { x = x + (0.5 - w) * LY * 0.9 * f; }
        else if (v === "torcao") { var ang = (u - 0.5) * 2.4 * f; y = LY / 2 + (w - 0.5) * LY * Math.cos(ang); x = x + (w - 0.5) * 30 * Math.sin(ang); }
        else if (v === "flexao") {
          // viga que verga para baixo: o centro da curva fica ACIMA dela, a uma distância R da linha neutra.
          // Fibra de baixo (z > 0) fica num raio maior: estica; a de cima, num raio menor: encolhe.
          var k = 0.0055 * f; // curvatura (1/px)
          if (k > 1e-6) {
            var R = 1 / k, th = (u - 0.5) * LX * k, z = (w - 0.5) * LY, r = R + z;
            x = LX / 2 + r * Math.sin(th);
            y = LY / 2 - R + r * Math.cos(th);
          }
        }
        return [X0 + x, Y0 + y];
      }
      // células coloridas pela mudança de comprimento (vermelho = esticou, azul = encolheu)
      for (var i = 0; i < NX; i++) for (var j = 0; j < NY; j++) {
        var a = ponto(i / NX, j / NY), b = ponto((i + 1) / NX, j / NY), c = ponto((i + 1) / NX, (j + 1) / NY), d = ponto(i / NX, (j + 1) / NY);
        var larg0 = LX / NX, largNova = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - d[0], c[1] - d[1])) / 2;
        var r = largNova / larg0 - 1, cor = "#f2df9c";
        if (r > 0.03) cor = "rgba(198,40,40," + Math.min(0.15 + r * 1.4, 0.7) + ")";
        else if (r < -0.03) cor = "rgba(0,151,167," + Math.min(0.15 - r * 1.4, 0.7) + ")";
        el("path", { d: "M" + n1(a[0]) + " " + n1(a[1]) + "L" + n1(b[0]) + " " + n1(b[1]) + "L" + n1(c[0]) + " " + n1(c[1]) + "L" + n1(d[0]) + " " + n1(d[1]) + "Z", fill: cor, stroke: TINTA, "stroke-width": 1 }, gCena);
      }
      // setas do esforço
      var mid = Y0 + LY / 2, esq = ponto(0, 0.5), dir = ponto(1, 0.5);
      if (f > 0) {
        if (v === "tracao") { seta(gCena, esq[0] - 8, mid, esq[0] - 50, mid, "#c75b12", 4); seta(gCena, dir[0] + 8, mid, dir[0] + 50, mid, "#c75b12", 4); }
        if (v === "compressao") { seta(gCena, esq[0] - 50, mid, esq[0] - 8, mid, "#c75b12", 4); seta(gCena, dir[0] + 50, mid, dir[0] + 8, mid, "#c75b12", 4); }
        if (v === "cisalhamento") { var t0 = ponto(0.5, 0), b0 = ponto(0.5, 1); seta(gCena, t0[0] - 40, t0[1] - 12, t0[0] + 40, t0[1] - 12, "#c75b12", 4); seta(gCena, b0[0] + 40, b0[1] + 14, b0[0] - 40, b0[1] + 14, "#c75b12", 4); }
        if (v === "flexao") { var cm = ponto(0.5, 0); seta(gCena, cm[0], cm[1] - 48, cm[0], cm[1] - 6, "#c75b12", 4); }
        if (v === "torcao") {
          el("path", { d: "M" + (esq[0] - 14) + " " + (mid - 40) + "a14 40 0 1 0 0 80", fill: "none", stroke: "#c75b12", "stroke-width": 3.5 }, gCena);
          el("path", { d: "M" + (dir[0] + 14) + " " + (mid + 40) + "a14 40 0 1 0 0 -80", fill: "none", stroke: "#c75b12", "stroke-width": 3.5 }, gCena);
        }
      }
      mostrar(m, [["Esforço", { tracao: "Tração", compressao: "Compressão", flexao: "Flexão", torcao: "Torção", cisalhamento: "Cisalhamento" }[v]], ["Onde aparece", INFO[v][1]]]);
      veredito(m, "neutro", "Este vilão " + INFO[v][0] + ".");
      if (["tracao", "compressao", "flexao", "torcao", "cisalhamento"].every(function (k) { return usados[k]; }))
        cumprir(m, "Você enfrentou os cinco! Na vida real eles quase sempre atacam juntos.");
    });
  }

  // =====================================================================
  // 4.6 — O material certo para cada peça
  // =====================================================================
  function simMateriais(painel) {
    var m = moldura(painel, {
      id: "4.6", larg: 600, alt: 252,
      prancha: ["XXVI", "Do cabo, do pilar e do telhado, e do material de cada um"],
      intro: "Cada material tem a sua personalidade: a pedra adora ser esmagada, a madeira é leve, o aço aguenta puxões e empurrões, " +
        "e o concreto armado junta o concreto (bom no esmagamento) com o aço (bom no puxão). Escolha o material de cada peça.",
      missao: "escolha o melhor material para as três peças.",
    });
    var svg = m.svg;
    var MATS = [["pedra", "Pedra"], ["madeira", "Madeira"], ["aco", "Aço"], ["concreto", "Concreto armado"]];
    var cabo = escolha(m, { id: "sr46-cabo", nome: "Cabo da ponte (é puxado)", valor: "pedra", opcoes: MATS });
    var pilar = escolha(m, { id: "sr46-pilar", nome: "Pilar do castelo (é esmagado)", valor: "madeira", opcoes: MATS });
    var telhado = escolha(m, { id: "sr46-telhado", nome: "Telhado leve de um galpão", valor: "concreto", opcoes: MATS });
    var NOTAS = {
      cabo: { aco: [2, "Aço: campeão contra puxões. Cabos de ponte são de aço!"], pedra: [0, "Pedra: racha fácil quando é puxada. Não existe cabo de pedra!"],
        madeira: [0, "Madeira: não dá para fazer um cabo longo e fino que aguente uma ponte."], concreto: [0, "Concreto armado: pesado e duro, não se curva como um cabo."] },
      pilar: { pedra: [2, "Pedra: adora ser esmagada. Castelos de pedra duram séculos!"], concreto: [2, "Concreto armado: ótimo contra esmagamento, como nos prédios de hoje."],
        aco: [1, "Aço: aguenta, mas peça fina comprimida pode flambar, e o fogo é inimigo dele."], madeira: [1, "Madeira: serve para pilares pequenos, mas o fogo é um perigo."] },
      telhado: { madeira: [2, "Madeira: leve e boa para vigas de telhado."], aco: [2, "Aço: treliças de aço leves cobrem grandes galpões."],
        concreto: [1, "Concreto armado: aguenta, mas é pesado demais para um telhado leve."], pedra: [0, "Pedra: pesadíssima e fraca para ser dobrada numa viga."] },
    };
    var COR = { pedra: "#d9c49a", madeira: "#b07a43", aco: "#9aa3a8", concreto: "#a8a8a2" };
    var gCena = el("g", null, svg);
    aoMudar(m, function () {
      var c = cabo.valor(), p = pilar.valor(), t = telhado.valor();
      var nc = NOTAS.cabo[c], np = NOTAS.pilar[p], nt = NOTAS.telhado[t];
      gCena.innerHTML = "";
      el("line", { x1: 0, x2: 600, y1: 210, y2: 210, class: "sv-linha-chao" }, gCena);
      // ponte com cabo
      el("rect", { x: 30, y: 60, width: 14, height: 150, fill: "#c9c4b6", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      el("rect", { x: 20, y: 150, width: 160, height: 8, fill: "#8f8a7f", stroke: TINTA, "stroke-width": 1.4 }, gCena);
      el("path", { d: "M37 64L170 150", stroke: TINTA, "stroke-width": nc[0] === 2 ? 4 : 9, "stroke-linecap": "round" }, gCena);
      el("path", { d: "M37 64L170 150", stroke: COR[c], "stroke-width": nc[0] === 2 ? 2 : 6, "stroke-linecap": "round" }, gCena);
      if (nc[0] === 0) el("path", { d: "M100 98l8 8-6 4 8 8", fill: "none", stroke: VERMELHO, "stroke-width": 2.4 }, gCena);
      texto(gCena, 100, 240, "cabo", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
      // pilar
      el("rect", { x: 270, y: 70, width: 60, height: 140, fill: COR[p], stroke: TINTA, "stroke-width": 2 }, gCena);
      el("rect", { x: 255, y: 58, width: 90, height: 14, fill: "#c9c4b6", stroke: TINTA, "stroke-width": 1.6 }, gCena);
      if (np[0] < 2) el("path", { d: "M300 90l-6 18 8 10-6 16", fill: "none", stroke: np[0] === 0 ? VERMELHO : "#b26a00", "stroke-width": 2.4 }, gCena);
      texto(gCena, 300, 240, "pilar", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
      // galpão com telhado
      el("rect", { x: 420, y: 140, width: 150, height: 70, fill: "#ecdfc2", stroke: TINTA, "stroke-width": 2 }, gCena);
      pintada(gCena, "galpao");
      el("path", { d: "M410 142L495 " + (nt[0] === 0 ? 112 : 92) + "L580 142Z", fill: COR[t], stroke: TINTA, "stroke-width": 2 }, gCena);
      if (nt[0] < 2) el("path", { d: "M495 " + (nt[0] === 0 ? 112 : 92) + "v18", stroke: nt[0] === 0 ? VERMELHO : "#b26a00", "stroke-width": 3 }, gCena);
      texto(gCena, 495, 240, "telhado", { class: "sv-rotulo sr-grande", "text-anchor": "middle" });
      mostrar(m, [nc[1], np[1], nt[1]]);
      var total = nc[0] + np[0] + nt[0];
      veredito(m, total === 6 ? "ok" : total >= 4 ? "alerta" : "perigo",
        total === 6 ? "Projeto aprovado: cada peça com o material que ela pede!" : total >= 4 ? "Quase: alguma peça ficou com um material que funciona, mas não é o melhor." : "Esse projeto não para de pé: há peças com o material errado.");
      if (total === 6) cumprir(m, "Material certo no lugar certo: é assim que se escolhe numa obra de verdade.");
    });
  }

  R.registrar({ "4.1": simTensao, "4.2": simEncolhe, "4.3": simCincoViloes, "4.6": simMateriais });
})();
