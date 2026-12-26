/**
 * oficina-conta.js — A CONTA DA OFICINA DAS PONTES (jornada de 26/12/2026, pacote J1)
 *
 * Só a engenharia, sem nada de tela. É o "método dos deslocamentos" para
 * treliça plana: o mesmo que os programas de escritório usam.
 *
 *  1. cada barra vira uma mola de rigidez EA/L na direção dela;
 *  2. somam-se as molas em cada nó (a matriz de rigidez);
 *  3. resolve-se K·u = F e acha-se quanto cada nó anda;
 *  4. a força na barra é EA/L × quanto ela esticou: positiva puxa (tração),
 *     negativa empurra (compressão).
 *
 * Quando a matriz não se resolve, a estrutura é um MECANISMO: ela se mexe
 * sem que nenhuma barra resista (falta triângulo).
 *
 * O que uma barra aguenta (Rd):
 *  - tração:      A × f
 *  - compressão:  o menor entre A × f e a carga de Euler, π²EI/L²
 *    (barra comprida entorta antes de esmagar: é a flambagem)
 *  - cabo só trabalha puxado; empurrado, afrouxa e sai da conta.
 *
 * Simplificações (ditas também na tela "Ver a conta"): barras retas com nós
 * rotulados, peso nos nós, material elástico, carroça andando devagar (sem
 * impacto). A ponte tem duas treliças iguais; a conta é de uma delas, com
 * metade do peso. Unidades: metro, kN, kN/m².
 */
(function (raiz) {
  "use strict";
  var MATERIAIS = {
    // seção 10 x 10 cm; tensão de cálculo 10 MPa; E = 10 GPa; 700 kg/m³
    madeira: { nome: "Madeira", A: 0.01, I: 8.333e-6, E: 10e6, f: 10e3, peso: 0.07, preco: 10, maximo: 4.5, secao: "seção de 10 × 10 cm" },
    // tubo quadrado 60 x 60 x 4 mm; fy/1,1 = 227 MPa; E = 200 GPa; 7850 kg/m³
    aco: { nome: "Aço", A: 8.96e-4, I: 4.71e-7, E: 200e6, f: 227e3, peso: 0.07, preco: 24, maximo: 6.5, secao: "tubo de 60 × 60 × 4 mm" },
    // cabo de aço com 2 cm² de metal; tensão de cálculo 600 MPa; E = 160 GPa
    cabo: { nome: "Cabo", A: 2e-4, I: 0, E: 160e6, f: 600e3, peso: 0.016, preco: 6, maximo: 12, soPuxa: true, secao: "cabo com 2 cm² de aço" },
    // viga do tabuleiro (já vem pronta): 15 x 15 cm, bem mais forte que as barras
    piso: { nome: "Piso", A: 0.0225, I: 4.219e-5, E: 10e6, f: 10e3, peso: 0.16, preco: 0, maximo: 99, secao: "viga de 15 × 15 cm" },
    // mastro das torres (também já vem pronto): a mesma peça, em pé e sem tábuas em cima
    mastro: { nome: "Mastro", A: 0.0225, I: 4.219e-5, E: 10e6, f: 10e3, peso: 0.16, preco: 0, maximo: 99, secao: "peça de 15 × 15 cm" }
  };
  var CARGA_PISO = 0.8; // kN/m de tábuas e guarda-corpo, por treliça

  function comprimento(nos, b) { return Math.hypot(nos[b.a].x - nos[b.b].x, nos[b.a].y - nos[b.b].y); }
  function euler(mat, L) { return Math.PI * Math.PI * mat.E * mat.I / (L * L); }
  function resistencia(mat, L, N) {
    var esmaga = mat.A * mat.f;
    if (N >= 0) return { Rd: esmaga, modo: "tracao" };
    if (mat.soPuxa) return { Rd: 0, modo: "frouxo" };
    var e = euler(mat, L);
    return e < esmaga ? { Rd: e, modo: "flambagem", euler: e } : { Rd: esmaga, modo: "compressao", euler: e };
  }

  // Resolve um caso. nos: [{x, y, fx?, fy?}] (fx/fy = apoio trava nessa direção)
  // barras: [{a, b, mat}]; cargas: [[Fx, Fy] por nó] (para cima é positivo)
  function resolver(nos, barras, cargas) {
    var ativas = barras.map(function () { return true; });
    for (var volta = 0; volta < 12; volta++) {
      var s = umaVez(nos, barras, cargas, ativas);
      if (s.mecanismo) return s;
      // cabo empurrado afrouxa; se depois precisar, volta
      var mudou = false;
      barras.forEach(function (b, i) {
        if (!MATERIAIS[b.mat].soPuxa || b.fora) return;
        var puxa = s.alonga[i] > 1e-9;
        if (ativas[i] && !puxa && s.N[i] < -1e-6) { ativas[i] = false; mudou = true; }
        else if (!ativas[i] && puxa) { ativas[i] = true; mudou = true; }
      });
      if (!mudou) return s;
    }
    return s;
  }

  // pontas soltas (nó com uma barra só, sem apoio) ficam penduradas: não contam
  function pontasSoltas(nos, barras, ativas) {
    var vale = barras.map(function (b, i) { return ativas[i] && !b.fora; }), mudou = true;
    while (mudou) {
      mudou = false;
      var graus = nos.map(function () { return 0; });
      barras.forEach(function (b, i) { if (vale[i]) { graus[b.a]++; graus[b.b]++; } });
      barras.forEach(function (b, i) {
        if (!vale[i] || b.mat === "piso" || b.mat === "mastro") return;
        [b.a, b.b].forEach(function (n) { if (vale[i] && graus[n] === 1 && !nos[n].fx && !nos[n].fy) { vale[i] = false; mudou = true; } });
      });
    }
    return vale;
  }

  function umaVez(nos, barras, cargas, ativas) {
    var vale = pontasSoltas(nos, barras, ativas), n = nos.length, gl = [], ngl = 0, usado = nos.map(function () { return false; });
    barras.forEach(function (b, i) { if (vale[i]) { usado[b.a] = true; usado[b.b] = true; } });
    nos.forEach(function (p, i) { gl.push([p.fx || !usado[i] ? -1 : ngl++, p.fy || !usado[i] ? -1 : ngl++]); });
    var K = [], F = new Float64Array(ngl), i, j;
    for (i = 0; i < ngl; i++) K.push(new Float64Array(ngl));
    var dados = barras.map(function (b) {
      var L = comprimento(nos, b), m = MATERIAIS[b.mat];
      return { L: L, c: (nos[b.b].x - nos[b.a].x) / L, s: (nos[b.b].y - nos[b.a].y) / L, k: m.E * m.A / L };
    });
    var kmax = 0;
    barras.forEach(function (b, q) {
      if (!vale[q]) return;
      var d = dados[q], v = [-d.c, -d.s, d.c, d.s], g = gl[b.a].concat(gl[b.b]);
      kmax = Math.max(kmax, d.k);
      for (var r = 0; r < 4; r++) for (var t = 0; t < 4; t++) if (g[r] >= 0 && g[t] >= 0) K[g[r]][g[t]] += d.k * v[r] * v[t];
    });
    for (i = 0; i < n; i++) { if (gl[i][0] >= 0) F[gl[i][0]] += cargas[i][0]; if (gl[i][1] >= 0) F[gl[i][1]] += cargas[i][1]; }

    // Eliminação de Gauss com troca de linhas e colunas (acha também o mecanismo)
    var u = new Float64Array(ngl), col = [], M = K.map(function (l) { return l.slice(); }), y = F.slice();
    for (i = 0; i < ngl; i++) col.push(i);
    for (var p = 0; p < ngl; p++) {
      var maior = 0, li = p, co = p;
      for (i = p; i < ngl; i++) for (j = p; j < ngl; j++) { var a = Math.abs(M[i][j]); if (a > maior) { maior = a; li = i; co = j; } }
      if (maior < kmax * 1e-9) return mecanismo(M, col, p, ngl, gl, nos, vale);
      if (li !== p) { var tl = M[li]; M[li] = M[p]; M[p] = tl; var ty = y[li]; y[li] = y[p]; y[p] = ty; }
      if (co !== p) { for (i = 0; i < ngl; i++) { var tc = M[i][co]; M[i][co] = M[i][p]; M[i][p] = tc; } var tk = col[co]; col[co] = col[p]; col[p] = tk; }
      for (i = p + 1; i < ngl; i++) {
        var q = M[i][p] / M[p][p];
        if (!q) continue;
        for (j = p; j < ngl; j++) M[i][j] -= q * M[p][j];
        y[i] -= q * y[p];
      }
    }
    for (i = ngl - 1; i >= 0; i--) { var soma = y[i]; for (j = i + 1; j < ngl; j++) soma -= M[i][j] * u[col[j]]; u[col[i]] = soma / M[i][i]; }

    var desloc = gl.map(function (g) { return [g[0] >= 0 ? u[g[0]] : 0, g[1] >= 0 ? u[g[1]] : 0]; });
    var alonga = barras.map(function (b, q) { var d = dados[q]; return (desloc[b.b][0] - desloc[b.a][0]) * d.c + (desloc[b.b][1] - desloc[b.a][1]) * d.s; });
    var N = barras.map(function (b, q) { return vale[q] ? dados[q].k * alonga[q] : 0; });
    // reações: o que falta para fechar o equilíbrio em cada apoio
    var reacoes = nos.map(function (p, i) { return p.fx || p.fy ? [-cargas[i][0], -cargas[i][1]] : null; });
    barras.forEach(function (b, q) {
      var d = dados[q];
      if (reacoes[b.a]) { reacoes[b.a][0] -= N[q] * d.c; reacoes[b.a][1] -= N[q] * d.s; }
      if (reacoes[b.b]) { reacoes[b.b][0] += N[q] * d.c; reacoes[b.b][1] += N[q] * d.s; }
    });
    return { mecanismo: false, desloc: desloc, N: N, alonga: alonga, reacoes: reacoes, vale: vale };
  }

  // o jeito como a estrutura se mexe sem resistência (para mostrar na tela)
  function mecanismo(M, col, p, ngl, gl, nos, vale) {
    var x = new Float64Array(ngl), u = new Float64Array(ngl), i, j;
    x[p] = 1;
    for (i = p - 1; i >= 0; i--) { var s = 0; for (j = i + 1; j <= p; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
    var maior = 0;
    for (i = 0; i < ngl; i++) { u[col[i]] = x[i]; maior = Math.max(maior, Math.abs(x[i])); }
    return { mecanismo: true, vale: vale, modo: gl.map(function (g) { return [g[0] >= 0 ? u[g[0]] / maior : 0, g[1] >= 0 ? u[g[1]] / maior : 0]; }) };
  }

  // Cargas: o peso próprio nos nós + as rodas da carroça, repartidas entre os
  // dois nós do piso mais próximos (como uma tábua apoiada em duas vigas)
  function cargas(nos, barras, rodas) {
    var F = nos.map(function () { return [0, 0]; });
    barras.forEach(function (b) {
      if (b.fora) return;
      var P = (MATERIAIS[b.mat].peso + (b.mat === "piso" ? CARGA_PISO : 0)) * comprimento(nos, b) / 2;
      F[b.a][1] -= P; F[b.b][1] -= P;
    });
    (rodas || []).forEach(function (r) {
      barras.some(function (b) {
        if (b.mat !== "piso" || b.fora) return false;
        var A = nos[b.a], B = nos[b.b], t = (r.x - A.x) / (B.x - A.x);
        if (t < 0 || t > 1) return false;
        F[b.a][1] -= r.P * (1 - t); F[b.b][1] -= r.P * t;
        return true;
      });
    });
    return F;
  }

  // As rodas com a frente da carroça em x
  function rodasEm(carga, x) { return carga.eixos.map(function (e) { return { x: x - e[0], P: e[1] / 2 }; }); }
  function custo(nos, barras) {
    return Math.round(barras.reduce(function (s, b) { return s + MATERIAIS[b.mat].preco * comprimento(nos, b); }, 0));
  }

  // A travessia inteira, parando a cada `passo` metros: a pior situação de cada barra
  function travessia(nos, barras, carga, x0, x1, passo) {
    var recuo = Math.max.apply(null, carga.eixos.map(function (e) { return e[0]; }));
    var pior = barras.map(function () { return { uso: 0, N: 0, modo: "", x: 0 }; }), max = { uso: 0, barra: -1, x: 0 };
    // a força muda em linha reta entre um nó e outro: o pior momento é sempre
    // com um eixo em cima de um nó. Param-se nesses pontos e numa malha entre eles.
    var paradas = [];
    for (var g = x0; g <= x1 + recuo + 1e-6; g += passo || 0.25) paradas.push(g);
    nos.forEach(function (n) { if (Math.abs(n.y) < 1e-9) carga.eixos.forEach(function (e) { paradas.push(n.x + e[0]); }); });
    paradas.sort(function (a, b) { return a - b; });
    for (var i = 0; i < paradas.length; i++) {
      if (i && paradas[i] - paradas[i - 1] < 1e-9) continue;
      var x = paradas[i], s = resolver(nos, barras, cargas(nos, barras, rodasEm(carga, x)));
      if (s.mecanismo) return { mecanismo: true, modo: s.modo, x: x };
      s.N.forEach(function (N, q) {
        if (Math.abs(N) < 1e-6) return;
        var r = resistencia(MATERIAIS[barras[q].mat], comprimento(nos, barras[q]), N), uso = r.Rd ? Math.abs(N) / r.Rd : 0;
        if (uso > pior[q].uso) pior[q] = { uso: uso, N: N, Rd: r.Rd, modo: r.modo, x: x };
        if (uso > max.uso) max = { uso: uso, barra: q, x: x, N: N, Rd: r.Rd, modo: r.modo };
      });
    }
    return { mecanismo: false, pior: pior, max: max, passa: max.uso <= 1 };
  }

  var api = { MATERIAIS: MATERIAIS, CARGA_PISO: CARGA_PISO, comprimento: comprimento, euler: euler, resistencia: resistencia, resolver: resolver, cargas: cargas, rodasEm: rodasEm, custo: custo, travessia: travessia };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  raiz.oficinaConta = api;
})(typeof window !== "undefined" ? window : this);
