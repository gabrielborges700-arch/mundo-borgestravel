/* mapa-vida.js — a vida miúda do mapa (só enfeite)
 *
 * Desenha as coisinhas que moram na carta: o balão, o barco de pesca, as
 * ovelhas e o pastor, o acampamento, a lavoura, o cervo, as gaivotas, os
 * tufos de capim — e, na trilha do celular e do tablet, as árvores que
 * nascem por trás dos quadros.
 *
 * Quem chama é o mapa-mundo.js:
 *   mapaVida.carta()                    texto HTML que vai por cima do terreno
 *   mapaVida.capim()                    tufos e flores, dentro do SVG do terreno
 *   mapaVida.trilha(quadros, esquerda)  texto SVG da trilha
 *
 * Nada aqui recebe clique, foco ou leitura de tela, e nada guarda progresso.
 * O movimento mora no estilos/pintura-9-vida.css e some com "Menos movimento".
 * Para desfazer: tirar do index.html a linha deste arquivo e a do CSS
 * (o mapa-mundo.js percebe e volta ao mapa de antes).
 */
(function () {
  "use strict";
  var T = "#3b2412"; // tinta da carta
  var LARG = 1600, ALT = 1000;

  function n(v) { return String(Math.round(v * 10) / 10); }
  function cam(d, cor, l, resto) {
    return '<path d="' + d + '" fill="' + (cor || "none") + '"' +
      (l ? ' stroke="' + T + '" stroke-width="' + l + '" stroke-linejoin="round" stroke-linecap="round"' : "") + (resto || "") + "/>";
  }
  function bola(x, y, r, cor, l, resto) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + cor + '"' + (l ? ' stroke="' + T + '" stroke-width="' + l + '"' : "") + (resto || "") + "/>";
  }
  function chao(x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#2b1d10" opacity="0.2"/>'; }
  function g(classe, dentro) { return '<g class="' + classe + '">' + dentro + "</g>"; }
  function em(x, y, e, dentro) { return '<g transform="translate(' + n(x) + " " + n(y) + ") scale(" + e + ')">' + dentro + "</g>"; }

  // ---------- As figuras (origem no pé, no meio) ----------
  function ovelha(cor) {
    return chao(0, 0, 13, 2.6) + cam("M-6-3v3M-2-3v3M4-3v3M7-3v3", "", 1.6) +
      cam("M-9-4q-5-2-3-7q0-6 6-5q3-5 8-2q6-2 7 3q5 2 2 7q0 5-6 4z", cor || "#fbf4e2", 1.5) +
      cam("M-6-9q2-2 4 0M0-11q2-2 4 0M3-6q2-2 4 0", "", 0.9, ' opacity="0.45"') +
      g("mv-pasta", cam("M9-12q6-2 8 3q1 4-3 5q-4 0-6-4z", "#5a4330", 1.3) + cam("M10-12l-3-2 1 4z", "#5a4330", 1) + bola(14, -8.5, 0.8, "#fff"));
  }
  function pastor() {
    return chao(1, 0, 10, 2.4) + cam("M12 0V-34q0-6-5-6q-4 0-4 4", "", 1.8) +
      cam("M-4 0v-8h3v8M1 0v-8h3v8", "#5a4330", 1.3) + cam("M-7-7q-1-17 7-18q8 1 7 18z", "#4f6b8a", 1.5) + cam("M-3-24q3 9 0 17h-4q-1-13 4-17z", "#000", 0, ' opacity="0.13"') +
      cam("M5-18l7-1", "", 2.4) + bola(0, -29, 5, "#f1cfa4", 1.4) + cam("M-9-31q9-4 18 0q-3-2-4-3q-1-6-5-6t-5 6q-1 1-4 3z", "#a8733d", 1.4);
  }
  function balao() {
    return cam("M-8 66L-19 41M8 66L19 41M0 66V48", "", 1.2) + cam("M-9 66H9L7 79H-7z", "#a8733d", 1.8) + cam("M-8 70H8M-7.5 74.500H7.5", "", 0.9, ' opacity="0.6"') +
      cam("M0-40C28-40 40-19 40 2C40 23 22 38 18 48H-18C-22 38-40 23-40 2C-40-19-28-40 0-40Z", "#f6e7c0", 2.2) +
      cam("M0-40C-24-34-31-14-30 6C-29 24-19 38-15 48H-18C-22 38-40 23-40 2C-40-19-28-40 0-40ZM0-40C-9-32-12-14-12 6C-12 24-7 38-5 48H5C7 38 12 24 12 6C12-14 9-32 0-40ZM0-40C24-34 31-14 30 6C29 24 19 38 15 48H18C22 38 40 23 40 2C40-19 28-40 0-40Z", "#a8322a") +
      cam("M-39-5Q0 9 39-5V8Q0 22-39 8Z", "#e3b84a", 1.2) + cam("M0-1l3 5.5 6 0.8-4.5 4.2 1.2 6-5.7-3-5.7 3 1.2-6-4.5-4.2 6-0.800z", "#7a1f1a") +
      cam("M12-38C30-32 40-16 40 2C40 23 22 38 18 48H8C18 34 28 20 28 2C28-14 22-30 12-38Z", "#2b1d10", 0, ' opacity="0.16"') +
      cam("M-22-26Q-31-16-32-3", "", 0, ' stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="0.55"') +
      cam("M0-40C28-40 40-19 40 2C40 23 22 38 18 48H-18C-22 38-40 23-40 2C-40-19-28-40 0-40Z", "", 2.2) + cam("M-18 48H18L17 53H-17Z", "#7a1f1a", 1.6) +
      bola(-3.5, 62.5, 2.8, "#f1cfa4", 1) + bola(3.5, 62, 2.8, "#d9a878", 1) +
      cam("M-40 2l-9 6v9l9-6zM40 2l9 6v9l-9-6z", "#e3b84a", 1.2, ' opacity="0"');
  }
  function barcoPesca() {
    return cam("M-4-6V-34", "", 2) + cam("M-3-33Q14-24 15-9H-3Z", "#d98f4a", 1.5) + cam("M-3-33Q14-24 15-9L6-9Q8-22-3-33Z", "#000", 0, ' opacity="0.12"') +
      cam("M-22-7H22Q20 3 12 3H-13Q-20 3-22-7Z", "#7a4a24", 1.8) + cam("M-20-3H20", "", 1, ' opacity="0.6"') +
      cam("M-16-7q-1-9 4-9t4 9z", "#4f6b8a", 1.3) + bola(-12, -19, 3.2, "#f1cfa4", 1.2) + cam("M-17-20q5-5 10 0z", "#e3b84a", 1.1) +
      cam("M-9-12L-33-24", "", 1.4) + cam("M-33-24V2", "", 0.8, ' opacity="0.8"') +
      cam("M-40 5q7-4 14 0t14 0t14 0t14 0t14 0", "", 0, ' stroke="#fff" stroke-width="1.8" opacity="0.75" stroke-linecap="round"');
  }
  function gaivota(e) { return cam("M" + -9 * e + " " + -2 * e + "Q" + -5 * e + " " + -7 * e + " 0 0Q" + 5 * e + " " + -7 * e + " " + 9 * e + " " + -2 * e, "", 1.8); }
  function acampamento() {
    return chao(-4, 1, 44, 5) +
      cam("M-34 0L-14-32L8 0Z", "#d9b877", 2) + cam("M-14-32L8 0H-4Z", "#000", 0, ' opacity="0.16"') + cam("M-14-32L-20 0H-7Z", "#5a3a1c", 1.3) + cam("M-14-32L-18-38M-14-32L-10-38", "", 1.8) +
      cam("M-14-37V-46", "", 1.3) + g("mv-flamula", cam("M-14-46l12 3.5-12 3.500z", "#a8322a", 1.1)) +
      cam("M20 1l16-5M36 1L20-4", "", 3) + g("mv-fogo", cam("M28-22q9 9 4 16q-2 4-6 3q-7-2-4-10q3 1 3 3q3-5 3-12z", "#f2a03c", 1.2) + cam("M28-11q4 5 0 8q-4-2 0-8z", "#fbe08a")) +
      cam("M44 1h9v-7h-9z", "#8a5a2b", 1.3);
  }
  function fumo() { return bola(0, 0, 4, "#fffaf0", 0, ' class="mv-fumo" opacity="0.7"') + bola(3, -9, 5, "#fffaf0", 0, ' class="mv-fumo mv-fumo-2" opacity="0.55"') + bola(-1, -19, 6, "#fffaf0", 0, ' class="mv-fumo mv-fumo-3" opacity="0.35"'); }
  function lavoura() {
    var s = cam("M-46 0L-30-32L34-34L50-2Z", "#c39a5b", 1.8), k;
    for (k = 0; k < 6; k++) { // fileiras de trigo que somem na distância
      var x0 = -38 + k * 15.6, x1 = -25 + k * 11.2;
      s += cam("M" + n(x0) + "-2L" + n(x1) + "-32", "", 0, ' stroke="' + (k % 2 ? "#8fa04a" : "#e6c05a") + '" stroke-width="6.5" stroke-linecap="round"') +
        cam("M" + n(x0) + "-2L" + n(x1) + "-32", "", 0, ' stroke="#6d5a24" stroke-width="1.2" stroke-dasharray="1.5 3" opacity="0.7"');
    }
    return s + cam("M-46 0L-30-32L34-34L50-2Z", "", 1.8) +
      // espantalho
      em(56, 4, 1, cam("M0 0V-22M-9-17H9", "", 2) + cam("M-6-18h12l1 10h-14z", "#a8322a", 1.2) + bola(0, -24, 4, "#e8cf8e", 1.2) + cam("M-7-26h14l-4-2-1-5h-4l-1 5z", "#7a4a24", 1.1));
  }
  function cervo() {
    return chao(0, 0, 15, 2.6) + cam("M-9 0v-11M-6 0v-10M6 0v-11M9 0v-10", "", 2) + cam("M-11-9q-2-9 5-9h11q3-7 6-11l5 2q-1 9-5 13q0 5-4 6h-12q-4 1-6-1z", "#b07a45", 1.6) +
      cam("M-11-15l-3 3", "", 2) + cam("M13-29q3-3 7 1q1 3-2 3h-5z", "#b07a45", 1.5) + cam("M13-30q-4-5-2-10M12-35l-4-2M15-30q1-5 5-8M17-34l4 0", "", 1.5) + bola(16, -27.5, 0.9, T) +
      cam("M-5-15l1 1M-1-16l1 1M3-14l1 1", "", 0, ' stroke="#f6e7c0" stroke-width="1.8" stroke-linecap="round"');
  }
  function pinheiro(luz) {
    return '<ellipse cx="3" cy="1" rx="13" ry="3" fill="#1c2a10" opacity="0.28"/>' + cam("M0 1V-6", "", 3.2) +
      cam("M0-20L-13-4H13ZM0-29L-11-13H11ZM0-38L-8.5-22H8.500Z", luz ? "#6b8f45" : "#54773a", 1.6) + cam("M0-38L8.5-22H4L11-13H5L13-4H1Z", "#14220a", 0, ' opacity="0.24"') + cam("M-1-34l-4 8M-2-24l-5 7", "", 0, ' stroke="#c4d98c" stroke-width="1.5" opacity="0.7" stroke-linecap="round"');
  }
  function copada(luz) {
    return '<ellipse cx="3" cy="1" rx="13" ry="3" fill="#1c2a10" opacity="0.28"/>' + cam("M-2 1q1-8 0-14h4q-1 6 0 14z", "#7a4a24", 1.3) +
      cam("M-11-12q-6-5-1-11q-2-9 8-9q7-6 12 1q8 1 6 9q5 7-3 10q-5 4-10 1q-7 3-12-1z", luz ? "#8fae52" : "#6f8f42", 1.6) + cam("M5-32q9 0 9 8q5 7-3 10q-5 4-9 2q12-7 3-20z", "#14220a", 0, ' opacity="0.22"') +
      cam("M-9-22q1-6 7-6", "", 0, ' stroke="#dbe8a4" stroke-width="1.8" opacity="0.75" stroke-linecap="round"');
  }
  function arbusto() { return cam("M-10 1q-4-7 3-8q2-6 8-3q7-3 8 4q5 2 1 7z", "#7f9c48", 1.3) + bola(-2, -4, 1.2, "#c0392b") + bola(4, -5, 1.2, "#c0392b"); }

  // Com as fotos (js/mapa/mapa-real.js), cada figura vira a foto dela, no mesmo pé.
  // Só o fogo ganha um brilho por cima, para continuar vivo.
  var R = window.mapaReal;
  if (R) {
    ovelha = function (cor) { return R.figura(!cor ? "ovelha" : cor === "#6b5644" ? "ovelha3" : "ovelha2"); };
    pastor = function () { return R.figura("pastor"); };
    balao = function () { return R.figura("balao"); };
    barcoPesca = function () { return R.figura("barco"); };
    lavoura = function () { return R.figura("lavoura"); };
    cervo = function () { return R.figura("cervo"); };
    pinheiro = function () { return R.figura("pinheiro"); };
    copada = function () { return R.figura("copada"); };
    arbusto = function () { return R.figura("arbusto"); };
    acampamento = function () { return R.figura("acampamento") + '<circle class="mv-fogo" cx="18.5" cy="-5" r="13" fill="url(#mr-brasa)"/>'; };
    fumo = function () { return [[0, 0, 7], [3, -9, 9], [-1, -19, 11]].map(function (b, i) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="url(#mr-fumo)" class="mv-fumo mv-fumo-' + (i + 1) + '"/>'; }).join(""); };
  }

  // ---------- A carta do computador ----------
  // Cada enfeite é um quadradinho próprio por cima do terreno: assim o
  // navegador só move uma figura pequena, e não redesenha a carta inteira.
  function peca(classe, x, y, w, h, dentro, meioY) {
    var topo = h * (meioY === undefined ? 1 : meioY);
    return '<span class="mv-peca ' + classe + '" aria-hidden="true" style="left:' + n((x - w / 2) / LARG * 100) + "%;top:" + n((y - topo) / ALT * 100) + "%;width:" + n(w / LARG * 100) + '%">' +
      '<svg viewBox="' + n(-w / 2) + " " + n(-topo) + " " + w + " " + h + '" focusable="false">' + dentro + "</svg></span>";
  }
  function carta() {
    return '<span class="mv-vida" aria-hidden="true">' +
      peca("mv-rebanho", 240, 550, 165, 77, em(-52, -8, 1.1, pastor()) + em(-16, -14, 1.05, ovelha()) + em(18, -26, 0.85, ovelha("#efe2c4")) + em(28, -5, 1.15, ovelha()) + em(56, -15, 0.8, ovelha("#6b5644"))) +
      peca("mv-lavoura", 706, 786, 150, 58, em(-8, -8, 1.15, lavoura())) +
      peca("mv-acampamento", 880, 778, 140, 74, em(0, -7, 1.15, acampamento())) +
      peca("mv-fumaca", 914, 742, 40, 60, em(0, -6, 1, fumo())) +
      peca("mv-cervo", 1344, 676, 90, 56, em(-16, -8, 1, cervo()) + em(22, -5, 0.7, cervo())) +
      peca("mv-pescador", 1138, 906, 84, 50, em(6, -9, 0.95, barcoPesca())) +
      peca("mv-balao", 1192, 452, 104, 136, em(0, -8, 1, balao()), 0.4) +
      peca("mv-gaivotas", 1500, 694, 90, 40, em(-20, -14, 1, gaivota(1)) + em(10, -26, 1, gaivota(0.75)) + em(24, -10, 1, gaivota(0.6))) +
      peca("mv-aguias", 1470, 440, 80, 40, em(-14, -14, 1, gaivota(1.1)) + em(18, -24, 1, gaivota(0.7))) +
      "</span>";
  }
  // Tufos de capim, flores e pedrinhas soltas pelo terreno
  function capim() {
    var tufos = [[470, 420], [520, 300], [200, 640], [420, 780], [610, 700], [760, 640], [900, 330], [980, 700], [1010, 610], [1340, 330], [1080, 690], [1500, 380], [1240, 700], [300, 420], [700, 330], [940, 820], [1060, 330], [480, 900]];
    var flores = [[180, 520], [288, 560], [500, 460], [846, 690], [1000, 790], [1290, 660], [1420, 640], [620, 400], [350, 640], [1110, 480]];
    var s = tufos.map(function (p) { return "M" + p[0] + " " + p[1] + "q-1-6-5-8M" + p[0] + " " + p[1] + "q0-7 1-10M" + p[0] + " " + p[1] + "q2-6 6-7"; }).join("");
    return '<g class="mv-capim">' + cam(s, "", 0, ' stroke="#4f6530" stroke-width="1.8" stroke-linecap="round" opacity="0.75"') +
      flores.map(function (p, i) { var c = ["#c0392b", "#e3b84a", "#fbf4e2"][i % 3]; return bola(p[0], p[1], 2.4, c, 0.8) + bola(p[0] + 9, p[1] + 4, 2, c, 0.8) + bola(p[0] + 3, p[1] + 9, 2.2, c, 0.8); }).join("") +
      [[560, 520], [1300, 250], [90, 700], [1010, 480]].map(function (p) { return cam("M" + p[0] + " " + p[1] + "l3-7 7-3 7 3 3 7z", "#b9a98a", 1.3) + cam("M" + (p[0] + 16) + " " + p[1] + "l2-4 5-1 3 5z", "#a4947a", 1.2); }).join("") + "</g>";
  }

  // ---------- A trilha do celular e do tablet ----------
  // quadros: [{ x, y, w, h }] de cada cartão, em px da lista. As árvores
  // nascem por trás da borda de cima do cartão, no vão entre um e outro.
  // esquerda: distância da lista até a beira da tela.
  function trilha(quadros, esquerda) {
    if (!quadros.length) return "";
    var margem = quadros[0].x + esquerda, direita = quadros[0].x + quadros[0].w;
    var s = "", mata = [
      [[0.06, "p"], [0.13, "c"], [0.9, "a"]], [[0.1, "c"], [0.88, "p"], [0.95, "p"]], [[0.08, "o"], [0.17, "o"], [0.9, "c"]], [[0.07, "p"], [0.86, "a"], [0.94, "c"]],
      [[0.09, "c"], [0.16, "p"], [0.92, "o"]], [[0.06, "a"], [0.9, "p"], [0.96, "c"]], [[0.1, "p"], [0.17, "p"], [0.91, "c"]], [[0.08, "a"], [0.9, "p"]]
    ];
    quadros.forEach(function (q, i) {
      if (!i) return;
      mata[i % mata.length].forEach(function (p, k) {
        // no tablet o desenho do lugar é da altura do cartão: não cobrir o telhado
        if (margem >= 90 && (i % 2 ? p[0] > 0.5 : p[0] < 0.5)) return;
        var x = q.x + q.w * p[0], luz = (i + k) % 2;
        s += p[1] === "o" ? em(x, q.y + 1, 0.85, ovelha(k % 2 ? "#efe2c4" : "")) : em(x, q.y + 4, p[1] === "a" ? 0.9 : 0.52 + 0.06 * ((i + k) % 3), p[1] === "p" ? pinheiro(luz) : p[1] === "c" ? copada(luz) : arbusto());
      });
      // no tablet sobra terra dos dois lados: um bosque aqui, um rebanho ali
      if (margem < 90) return;
      var lado = i % 2 ? -1 : 1, bx = lado < 0 ? quadros[0].x - margem * 0.5 : direita + margem * 0.5, by = q.y + q.h * 0.75;
      if (i === 6) s += em(bx, by, 0.85, lavoura());
      else if (i === 7) s += em(bx, by - 20, 1.2, em(-14, 0, 1, gaivota(1)) + em(16, -14, 1, gaivota(0.7)) + em(10, 12, 1, gaivota(0.6)));
      else if (i % 4 === 1) s += em(bx, by, 0.8, em(-30, 0, 1, pinheiro(1)) + em(26, 4, 1.1, pinheiro()) + em(0, 14, 1.25, copada(1)));
      else if (i % 4 === 2) s += em(bx, by, 0.9, em(-26, 6, 1, pastor()) + em(4, 0, 1, ovelha()) + em(26, 14, 1, ovelha("#efe2c4")));
      else if (i % 4 === 3) s += em(bx, by, 0.85, acampamento());
      else s += em(bx, by, 0.9, em(0, 6, 1, cervo()) + em(34, -2, 0.9, copada()));
    });
    return '<g class="mv-mata">' + s + "</g>";
  }

  window.mapaVida = { carta: carta, capim: capim, trilha: trilha };
})();
