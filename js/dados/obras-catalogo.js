/**
 * obras-catalogo.js — AS 7 OBRAS DO REINO (etapa A2 do "Reino Vivo", 12/11/2026)
 *
 * Este arquivo cria window.OBRAS_CATALOGO = { ordem, obras, util } e guarda
 * em util as ferramentas que todas as obras usam (céu, figuras, carroças,
 * estagio, fecharVeredito, custoDe, andantes...). Cada obra mora no seu
 * próprio arquivo em js/dados/obras/ e se registra em OBRAS_CATALOGO.obras:
 *   bloco0 torre-de-vigia.js · bloco1 celeiro.js · bloco2 ponte-do-mercado.js
 *   bloco3 ponte-dos-tendoes.js · bloco4 sino-da-forja.js
 *   bloco5 mirante-trelicado.js · bloco6 cidadela-da-alianca.js
 * Ordem no index.html: este arquivo, depois as 7 obras, depois obras.js.
 *
 * Cada obra é feita de DADOS e DESENHOS:
 *   - cartas (2 decisões de 3 opções), ajustes (2 réguas), orçamento;
 *   - calcular(cfg): o modelo físico, função pura que devolve custo, os 3
 *     estágios de carga com números, o veredito (pe / fraca / ferida), o
 *     porquê da queda com a runa que ensina, e o que vai no laudo;
 *   - planta: o desenho em escala (SVG) e como ele se deforma e cai;
 *   - mapa(dados): a obra desenhada dentro do lugar do reino no mapa.
 * Quem usa tudo isso é o obras.js (a Mesa de Projeto, o save, a placa e o
 * mapa).
 *
 * Fatos: valores de material típicos e arredondados (aço estrutural escoa
 * ≈ 250 MPa, ferro forjado ≈ 200, ferro fundido rompe à tração ≈ 150,
 * alvenaria de pedra γ ≈ 24 kN/m³, tijolo ≈ 18, taipa ≈ 16; tijolo cozido
 * resiste à chuva, taipa não). Fórmulas de livro: H = wL²/8f, σ = F/A,
 * M = wL²/8, M = wc²/2, p = W/b² + 6M/b³, Mr = W·b/2. As runas citadas já
 * dizem o mesmo em palavras: 0.7, 1.1, 1.3, 1.4, 2.1, 2.2, 2.3, 2.6, 3.1,
 * 3.2, 3.4, 4.1, 4.4, 4.5, 4.6, 5.3, 5.5, 5.6, 6.1, 6.4 e E.5.
 */
(function () {
  "use strict";
  var TINTA = COR_TINTA; // kit comum (base.js)
  var T = ' stroke="' + TINTA + '" stroke-linejoin="round" stroke-linecap="round"';

  var fmt = numeroBR; // kit comum (base.js)
  function r1(v) { return Math.round(v * 10) / 10; }
  var limitar = limitarEntre, esc = escaparHTML; // kit comum (base.js)

  // Figuras de carga que atravessam (base dos pés em yBase)
  function figuras(n, yBase, x0) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var x = (x0 || 0) + i * 18;
      s += '<g class="ob-figura" transform="translate(' + x + ' 0)"><circle cx="0" cy="' + (yBase - 11) + '" r="2.4"/><path d="M0 ' + (yBase - 8.5) + 'V' + (yBase - 3) + 'M0 ' + (yBase - 3) + 'l-2.4 3M0 ' + (yBase - 3) + 'l2.4 3M-2.6 ' + (yBase - 6.5) + 'h5.2"/></g>';
    }
    return s;
  }
  function carrocas(n, yBase, x0) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var x = (x0 || 0) + i * 46;
      s += '<g class="ob-carroca" transform="translate(' + x + ' 0)"><rect x="0" y="' + (yBase - 13) + '" width="22" height="9" rx="1"/><path d="M4 ' + (yBase - 13) + 'v-4h14v4"/><circle cx="5" cy="' + (yBase - 2.5) + '" r="2.6"/><circle cx="17" cy="' + (yBase - 2.5) + '" r="2.6"/>' +
        '<path d="M22 ' + (yBase - 8) + 'h6l4-5 3 2-2 4v6M30 ' + (yBase - 1) + 'v-4M34 ' + (yBase - 1) + 'v-4"/></g>';
    }
    return s;
  }
  // Céu, nuvens, raio, vento e chuva (iguais em todas as pranchas)
  function ceu() {
    return '<rect class="ob-ceu" x="0" y="36" width="360" height="174"/>' +
      // paisagem ao fundo: sol, serra azulada e morros (só pintura; as cores ficam em pintura-6-oficina.css)
      '<defs><linearGradient id="obSolo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d9a55"/><stop offset=".07" stop-color="#6d8a48"/><stop offset=".07" stop-color="#8f6f43"/><stop offset=".14" stop-color="#a8864f"/><stop offset="1" stop-color="#7d6040"/></linearGradient>' +
      '<linearGradient id="obAgua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb0bd"/><stop offset="1" stop-color="#2f6f86"/></linearGradient>' +
      '<linearGradient id="obPedra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfb29c"/><stop offset="1" stop-color="#85796a"/></linearGradient></defs>' +
      '<g class="ob-paisagem"><circle class="ob-sol-halo" cx="306" cy="106" r="30"/><circle class="ob-sol" cx="306" cy="106" r="11"/>' +
      '<path class="ob-serra" d="M0 134L26 112L44 124L78 92L104 116L128 102L160 128L196 108L226 126L262 100L290 120L322 98L360 122V210H0z"/>' +
      '<path class="ob-serra-neve" d="M78 92l-10 9 6 1 4-3 5 4 7-1zM262 100l-10 7 6 1 4-2 5 3 6-1z"/>' +
      '<path class="ob-morro" d="M0 142Q40 122 88 138T180 136T272 134T360 140V210H0z"/>' +
      '<path class="ob-morro-perto" d="M0 156Q52 138 110 152T224 150T360 154V210H0z"/></g>' +
      '<g class="ob-nuvens"><path d="M44 74q6-12 18-8q6-12 20-4q12-2 10 10H48q-8 0-4 2z"/><path d="M250 64q6-12 18-8q6-12 20-4q12-2 10 10H254q-8 0-4 2z"/></g>' +
      '<g class="ob-raio"><path d="M186 46l-9 20h8l-8 22 18-28h-9l8-14z"/></g>' +
      '<g class="ob-vento"><path d="M14 104q20-6 40 0t36 0"/><path d="M270 98q20-6 40 0t36 0"/><path d="M130 86q14-5 28 0t28 0"/></g>' +
      '<g class="ob-chuva"><path d="M40 96l-4 12M70 90l-4 12M104 100l-4 12M136 92l-4 12M170 98l-4 12M204 90l-4 12M236 100l-4 12M268 92l-4 12M300 98l-4 12M330 92l-4 12"/></g>';
  }
  function bandeira(x, yTop) {
    return '<path class="ob-bandeira-haste" d="M' + x + ' ' + r1(yTop) + 'V' + r1(yTop - 14) + '"/><path class="ob-bandeira" d="M' + x + ' ' + r1(yTop - 14) + 'l14 4-14 4z"/>';
  }
  function hachura(x0, y0, n, passo, comp) {
    var d = "";
    for (var i = 0; i < n; i++) d += "M" + (x0 + i * passo) + " " + y0 + "l" + (-comp) + " " + comp;
    return d;
  }
  // monta um estágio com o resultado padrão
  function estagio(def, dados) {
    var e = { id: def.id, emoji: def.emoji, nome: def.nome, nota: def.nota || "", resultado: "ok", falha: null };
    for (var k in dados) e[k] = dados[k];
    return e;
  }
  // regra comum de veredito: primeira falha derruba; FS < 1,5 = ressalva
  function fecharVeredito(r, estagios, extrasFraca) {
    var queda = null, fsMin = Infinity, range = false;
    estagios.forEach(function (e) {
      if (queda) { e.resultado = "nao"; return; }
      if (e.resultado === "falha") { queda = e; return; }
      if (e.fs < 1.5) { e.resultado = "range"; range = true; }
      fsMin = Math.min(fsMin, e.fs);
    });
    var motivos = [];
    if (!queda && range) motivos.push({ runa: "4.5", texto: "o fator de segurança ficou em " + fmt(fsMin, 2) + ", abaixo de 1,5: obra calculada quase no exato não tem onde errar (runa 4.5)" });
    if (!queda && extrasFraca) extrasFraca.forEach(function (m) { motivos.push(m); });
    r.estagios = estagios;
    r.veredito = queda ? "ferida" : (motivos.length ? "fraca" : "pe");
    r.fsMin = isFinite(fsMin) ? fsMin : null;
    r.motivosFraca = motivos;
    r.ouro = r.veredito === "pe" && r.custo.total <= 0.8 * r.custo.orcamento && !(r.ouroExtra === false);
    if (queda) r.queda = { indice: queda.indice, estagio: queda.indice + 1, nome: queda.nome, tipo: queda.falha, runa: queda.runa, porque: queda.porque };
    return r;
  }
  function custoDe(itens, orcamento) {
    var total = 0;
    itens.forEach(function (i) { total += i.valor; });
    return { itens: itens, total: Math.round(total), orcamento: orcamento, dentro: Math.round(total) <= orcamento };
  }

  var OBRAS = {};
  var ORDEM = ["bloco0", "bloco1", "bloco2", "bloco3", "bloco4", "bloco5", "bloco6"];


  // Dois andantes que vão e voltam num trecho do mapa (x0, y da cabeça, comprimento)
  function andantes(x0, y, comp) {
    return '<g class="ob-andantes" style="--ob-anda:' + comp + 'px"><g class="ob-andante"><circle cx="' + x0 + '" cy="' + y + '" r="1.3"/><path d="M' + x0 + ' ' + (y + 1.4) + 'v2.2M' + x0 + ' ' + (y + 3.6) + 'l-1 1.3M' + x0 + ' ' + (y + 3.6) + 'l1 1.3"/></g>' +
      '<g class="ob-andante ob-andante-2"><circle cx="' + x0 + '" cy="' + y + '" r="1.3"/><path d="M' + x0 + ' ' + (y + 1.4) + 'v2.2M' + x0 + ' ' + (y + 3.6) + 'l-1 1.3M' + x0 + ' ' + (y + 3.6) + 'l1 1.3"/></g></g>';
  }
  function fumaca(cx, cy) {
    return '<g class="ob-mp-fumaca"><circle cx="' + cx + '" cy="' + cy + '" r="2.2"/><circle cx="' + (cx + 3) + '" cy="' + (cy - 5) + '" r="2.8"/><circle cx="' + (cx + 7) + '" cy="' + (cy - 11) + '" r="3.2"/></g>';
  }
  function placaTerreno(x, y) {
    // placa de madeira "aqui cabe uma obra", com estacas (x,y = canto inferior esquerdo da área)
    return '<path d="M' + x + ' ' + y + 'h58" stroke="' + TINTA + '" stroke-width="1" opacity=".45"/><path d="M' + (x + 4) + ' ' + y + 'v-5M' + (x + 9) + ' ' + y + 'v-5M' + (x + 4) + ' ' + (y - 3) + 'h5M' + (x + 48) + ' ' + y + 'v-5M' + (x + 53) + ' ' + y + 'v-5M' + (x + 48) + ' ' + (y - 3) + 'h5"' + T + ' stroke-width="1" opacity=".6"/>' +
      '<path d="M' + (x + 28) + ' ' + y + 'v-9" stroke="#5a3d22" stroke-width="2.4"/><path d="M' + (x + 17) + ' ' + (y - 17) + 'h22l-1 9h-20z" fill="#d6c39b"' + T + ' stroke-width="1.1"/><path d="M' + (x + 20) + ' ' + (y - 13) + 'h16M' + (x + 20) + ' ' + (y - 10.5) + 'h10"' + T + ' stroke-width=".9" opacity=".7"/><path d="M' + (x + 33) + ' ' + (y - 12.5) + 'l3 3M' + (x + 36) + ' ' + (y - 12.5) + 'l-3 3"' + T + ' stroke-width=".9" opacity=".7"/>';
  }
  function bandeirinha(x, yTop, ouro) {
    return '<path d="M' + x + ' ' + yTop + 'V' + (yTop - 7) + '"' + T + ' stroke-width=".9"/><path d="M' + x + ' ' + (yTop - 7) + 'l6 2.2-6 2.2z" fill="' + (ouro ? "#d4af37" : "#fbf3dc") + '"' + T + ' stroke-width=".6"/>';
  }
  function bronzinho(x, y) { return '<rect x="' + x + '" y="' + y + '" width="10" height="3.5" rx=".6" fill="#b08850"' + T + ' stroke-width=".5"/>'; }
  var util = { fmt: fmt, r1: r1, limitar: limitar, esc: esc, figuras: figuras, carrocas: carrocas, ceu: ceu, bandeira: bandeira, hachura: hachura, estagio: estagio, fecharVeredito: fecharVeredito, custoDe: custoDe, andantes: andantes, fumaca: fumaca, placaTerreno: placaTerreno, bandeirinha: bandeirinha, bronzinho: bronzinho, T: T, TINTA: TINTA };

  window.OBRAS_CATALOGO = { ordem: ORDEM, obras: OBRAS, util: util };
})();
