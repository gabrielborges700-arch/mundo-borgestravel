/**
 * som-da-obra.js — OS SONS DAS COISAS (madeira, ferro, pedra, vento, a carroça, a queda)
 *
 * O som.js tem os sinos e os "plins" do jogo. Aqui ficam os barulhos do que
 * acontece na cena: a barra que encaixa, a que estala, a ponte que cai, a
 * rajada na torre, a aduela que assenta, a pancada no duelo. Também sem
 * arquivo de áudio: tudo sai de ruído filtrado e de tons que somem depressa.
 *
 * Só acrescenta efeitos ao EFEITOS_SOM; quem toca é o somTocar de sempre, então
 * o botão de mudo e o volume valem aqui também. Cada receita recebe o contexto,
 * a hora e a saída, para o teste poder medir o som sem alto-falante
 * (somDaObra.receitas).
 *
 * Para desfazer: tirar a linha do index.html. O som.js troca cada um destes
 * nomes pelo sino que tocava antes (RESERVA_SOM).
 */
(function () {
  "use strict";
  if (typeof EFEITOS_SOM !== "object" || !EFEITOS_SOM) return;
  var ruidos = [];
  function acaso(a, b) { return a + Math.random() * (b - a); }

  // dois segundos de ruído branco, feitos uma vez por contexto
  function ruido(c) {
    for (var i = 0; i < ruidos.length; i++) if (ruidos[i][0] === c) return ruidos[i][1];
    var b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
    for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ruidos.push([c, b]);
    return b;
  }
  // um sopro de ruído filtrado: sobe em "ataque" segundos e some no fim de "dura"
  function sopro(c, t, saida, o) {
    var f = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain();
    f.buffer = ruido(c); f.loop = true;
    q.type = o.tipo || "bandpass"; q.Q.value = o.Q || 0.8; q.frequency.setValueAtTime(o.f, t);
    (o.vai || []).forEach(function (p) { q.frequency.exponentialRampToValueAtTime(p[1], t + p[0]); });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + (o.ataque || 0.003));
    if (o.segura) g.gain.setValueAtTime(o.v, t + o.segura);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dura);
    f.connect(q); q.connect(g); g.connect(saida);
    f.start(t, Math.random() * 1.5); f.stop(t + o.dura + 0.05);
    return g;
  }
  // um corpo que vibra: tons que nascem juntos e somem depressa (o que cai de altura desce de tom)
  function corpo(c, t, saida, tons, dura, v, desce) {
    tons.forEach(function (f, i) {
      var o = c.createOscillator(), g = c.createGain(), d = dura / (1 + i * 0.55);
      o.frequency.setValueAtTime(f, t); if (desce) o.frequency.exponentialRampToValueAtTime(f * desce, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v / (1 + i * 0.8), t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(saida); o.start(t); o.stop(t + d + 0.03);
    });
  }

  function madeira(c, t, s, v) {
    var a = acaso(0.94, 1.07); v = v || 1;
    corpo(c, t, s, [310 * a, 742 * a, 1290 * a], 0.13, 0.5 * v, 0.96);
    sopro(c, t, s, { f: 1500 * a, Q: 1.1, v: 0.5 * v, dura: 0.045 });
  }
  function ferro(c, t, s, v) {
    var a = acaso(0.96, 1.05); v = v || 1;
    corpo(c, t, s, [523 * a, 1372 * a, 2110 * a, 3390 * a], 0.5, 0.26 * v);
    sopro(c, t, s, { f: 2600, Q: 0.9, v: 0.35 * v, dura: 0.03 });
  }
  function pedra(c, t, s, v) {
    var a = acaso(0.92, 1.08); v = v || 1;
    corpo(c, t, s, [118 * a, 196 * a], 0.2, 0.7 * v, 0.55);
    sopro(c, t, s, { tipo: "lowpass", f: 900, v: 0.7 * v, dura: 0.12, vai: [[0.1, 260]] });
    sopro(c, t + 0.05, s, { f: 1900, Q: 0.6, v: 0.12 * v, dura: 0.16 });
  }
  function estalo(c, t, s, v) {
    v = v || 1;
    for (var i = 0, h = 0; i < 4; i++) { sopro(c, t + h, s, { f: acaso(1200, 2700), Q: 0.7, v: (i ? 0.45 : 1) * v, dura: 0.035 + 0.02 * i }); h += acaso(0.018, 0.05); }
    corpo(c, t, s, [230, 520], 0.16, 0.5 * v, 0.7);
  }
  function queda(c, t, s) {
    estalo(c, t, s, 0.8);
    // o ronco: grave, demora a sumir
    sopro(c, t + 0.08, s, { tipo: "lowpass", f: 420, Q: 0.5, v: 1.15, ataque: 0.16, segura: 0.55, dura: 2.1, vai: [[0.7, 240], [2, 90]] });
    sopro(c, t + 0.12, s, { f: 800, Q: 0.5, v: 0.2, ataque: 0.2, dura: 1.5, vai: [[1.4, 300]] });
    corpo(c, t + 0.3, s, [74, 51], 0.9, 0.55, 0.6);
    // pedaços que batem no chão, cada vez mais espaçados e mais fracos
    for (var i = 0, h = 0.22; i < 9; i++) { (i % 3 === 1 ? pedra : madeira)(c, t + h, s, 0.75 * (1 - i / 11)); h += acaso(0.06, 0.13) * (1 + i * 0.22); }
  }
  function vento(c, t, s) {
    sopro(c, t, s, { f: 260, Q: 1.5, v: 0.95, ataque: 0.7, segura: 1.2, dura: 2.9, vai: [[0.8, 620], [1.5, 430], [2.8, 230]] });
    sopro(c, t + 0.1, s, { f: 900, Q: 3.5, v: 0.22, ataque: 0.8, segura: 1.1, dura: 2.4, vai: [[0.9, 1500], [2.3, 700]] });
  }
  function carroca(c, t, s) {
    // rodas na madeira e quatro passos do cavalo por volta
    var g = sopro(c, t, s, { tipo: "lowpass", f: 210, Q: 0.6, v: 0.62, ataque: 0.5, segura: 2.1, dura: 3.2 });
    var l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6.5; lg.gain.value = 0.16; l.connect(lg); lg.connect(g.gain); l.start(t + 0.5); l.stop(t + 2.1);
    for (var i = 0; i < 13; i++) {
      var h = t + 0.12 + i * 0.22 + (i % 2) * 0.035, v = 0.42 * Math.min(1, (i + 1) / 3) * Math.min(1, (14 - i) / 4);
      corpo(c, h, s, [i % 2 ? 560 : 470, 1120], 0.06, v, 0.8); sopro(c, h, s, { f: 1500, Q: 1.4, v: v * 0.7, dura: 0.03 });
    }
  }
  function agua(c, t, s) {
    sopro(c, t, s, { tipo: "lowpass", f: 2800, v: 0.6, ataque: 0.02, dura: 0.9, vai: [[0.8, 420]] });
    for (var i = 0; i < 6; i++) corpo(c, t + 0.15 + i * acaso(0.06, 0.12), s, [acaso(520, 1100)], 0.07, 0.16, 1.5);
  }
  function golpe(c, t, s) {
    corpo(c, t, s, [165, 92], 0.3, 0.7, 0.4);
    sopro(c, t, s, { tipo: "lowpass", f: 1700, v: 0.5, dura: 0.1, vai: [[0.09, 300]] });
    for (var i = 0; i < 4; i++) sopro(c, t + 0.07 + i * acaso(0.03, 0.06), s, { f: acaso(1400, 2600), Q: 2, v: 0.2, dura: 0.03 });
  }

  // nome: [quanto ocupa da fila, receita]
  var RECEITAS = { madeira: [0.05, madeira], ferro: [0.05, ferro], pedra: [0.09, pedra], estalo: [0.05, estalo], queda: [0.3, queda], vento: [0.05, vento], carroca: [0.05, carroca], agua: [0.05, agua], golpe: [0.09, golpe] };
  Object.keys(RECEITAS).forEach(function (nome) {
    EFEITOS_SOM[nome] = [RECEITAS[nome][0], function (t) { RECEITAS[nome][1](somContexto, t, somBarramentoEfeitos); }];
  });
  window.somDaObra = { receitas: RECEITAS };
})();
