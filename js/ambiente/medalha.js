/* medalha.js — o momento da conquista (só enfeite)
 *
 * O aviso "Conquista: ..." (mostrarToast, no jogo-2-conquistas.js) deixa de
 * ser uma plaquinha igual às outras e vira uma medalha com fita, louros e
 * raios de luz. O texto, o tempo na tela e as regras continuam os do jogo:
 * aqui só se arruma o aviso que ele acabou de criar.
 *
 * O desenho mora aqui, as cores e o movimento no estilos/pintura-9-vida.css.
 * Tirar a linha deste arquivo do index.html devolve a plaquinha.
 */
(function () {
  "use strict";
  if (typeof depoisDeRodar !== "function") return;

  function raios() {
    var d = "";
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, b = 0.11;
      d += "M50 50L" + [a - b, a + b].map(function (v) { return (50 + Math.cos(v) * 49).toFixed(1) + " " + (50 + Math.sin(v) * 49).toFixed(1); }).join("L") + "Z";
    }
    return d;
  }
  function louro(lado) { // ramo de folhas subindo pela beira da medalha
    var s = '<path d="M50 88Q' + (50 + lado * 38) + " 84 " + (50 + lado * 40) + ' 44" fill="none" stroke="#5d7a34" stroke-width="2"/>';
    for (var i = 0; i < 6; i++) {
      var a = (82 - i * 17) * Math.PI / 180, x = 50 + lado * Math.cos(a) * 39, y = 50 + Math.sin(a) * 38, g = lado > 0 ? -55 - i * 12 : -125 + i * 12;
      s += '<path transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + g + ')" d="M0 0Q7-7 15 0Q7 5 0 0Z" fill="' + (i % 2 ? "#8fae52" : "#6f8f42") + '" stroke="#33441a" stroke-width="1"/>';
    }
    return s;
  }
  var DESENHO =
    '<svg class="md-raios" viewBox="0 0 100 100" focusable="false"><path d="' + raios() + '"/></svg>' +
    '<svg class="md-disco" viewBox="0 0 100 100" focusable="false">' +
      '<defs><radialGradient id="md-ouro" cx="0.36" cy="0.28" r="0.85"><stop offset="0" stop-color="#fff3c4"/><stop offset="0.4" stop-color="#f0c75e"/><stop offset="0.8" stop-color="#b8862b"/><stop offset="1" stop-color="#7d5518"/></radialGradient></defs>' +
      '<path d="M36 70L26 99L38 93L46 100L52 72ZM64 70L74 99L62 93L54 100L48 72Z" fill="#a8322a" stroke="#4a120e" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M41 74L33 95M59 74L67 95" stroke="#e3b84a" stroke-width="2" opacity="0.85"/>' +
      louro(-1) + louro(1) +
      '<circle cx="50" cy="48" r="30" fill="url(#md-ouro)" stroke="#4a3010" stroke-width="2"/>' +
      '<circle cx="50" cy="48" r="24.5" fill="#fbf0cf" stroke="#8a5f1c" stroke-width="1.6"/>' +
      '<circle cx="50" cy="48" r="27.3" fill="none" stroke="#6b4712" stroke-width="1.8" stroke-dasharray="0.1 5.6" stroke-linecap="round"/>' +
      '<path d="M27 38Q32 24 46 20" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>' +
    "</svg>";

  depoisDeRodar("mostrarToast", function (resultado, mensagem, icone) {
    var m = /^(Conquista):\s+(.+)$/.exec(String(mensagem || ""));
    var pilha = document.getElementById("pilha-toasts");
    var aviso = pilha && pilha.lastElementChild;
    if (!m || !aviso || aviso.querySelector(".md-medalha")) return;
    // O texto fica letra por letra o mesmo ("🏅 Conquista: Nome"), só repartido
    aviso.textContent = "";
    aviso.classList.add("md-conquista");
    var medalha = document.createElement("span");
    medalha.className = "md-medalha";
    medalha.innerHTML = DESENHO;
    var figura = document.createElement("span");
    figura.className = "md-icone";
    figura.textContent = String(icone || "");
    medalha.appendChild(figura);
    var dizer = document.createElement("span");
    dizer.className = "md-dizer";
    var rotulo = document.createElement("span");
    rotulo.className = "md-rotulo";
    rotulo.textContent = m[1] + ":";
    var nome = document.createElement("span");
    nome.className = "md-nome";
    nome.textContent = m[2];
    dizer.append(rotulo, " ", nome);
    aviso.append(medalha, " ", dizer);
  });
})();
