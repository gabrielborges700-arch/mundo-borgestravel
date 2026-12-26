/**
 * ambiente/castelo-vitrais.js — O CASTELO DO FIM DA PÁGINA, EM QUASE FOTO
 *
 * O horizonte.js continua dono da regra (que vitral acende, o texto lido em voz
 * alta e a legenda). Aqui só a imagem: a foto do castelo ao anoitecer e, por cima,
 * uma camada de luz para cada vitral aceso, já com o clarão na pedra e o reflexo
 * no lago. Com os sete acesos, a bandeira dourada sobe na torre do meio.
 * Se a foto não carregar, ficam os desenhos de antes.
 */
(function () {
  "use strict";
  var V = "?fr=50", P = "imagens/castelo/";
  // onde cada luz cai na foto: esquerda, topo, largura e altura, em %
  var LUGAR = {
    bloco0: [34.7, 49.06, 5.6, 50.94],
    bloco1: [38.8, 49.22, 5.7, 50.78],
    bloco2: [42.9, 49.06, 5.8, 50.94],
    bloco3: [47.15, 49.22, 5.6, 50.78],
    bloco4: [51.2, 49.06, 5.8, 50.94],
    bloco5: [55.35, 49.22, 5.8, 50.78],
    bloco6: [59.65, 49.22, 5.45, 50.78],
    bandeira: [49.7, 5.16, 6.5, 9.38]
  };
  var cena = null, camadas = {}, ultimo = null, fila = [];

  function camada(id, arquivo) {
    // a bandeira é uma tira de doze quadros (quem a faz tremular é o CSS); as luzes são fotos soltas
    var tira = id === "bandeira", img = document.createElement(tira ? "span" : "img"), q = LUGAR[id];
    if (!tira) { img.alt = ""; img.decoding = "async"; }
    img.className = "cv-camada" + (tira ? " cv-bandeira" : " cv-luz");
    img.style.cssText = "left:" + q[0] + "%;top:" + q[1] + "%;width:" + q[2] + "%;height:" + q[3] + "%";
    img.addEventListener("error", function () { img.remove(); });
    if (tira) img.style.backgroundImage = 'url("' + P + arquivo + ".webp" + V + '")'; else img.src = P + arquivo + ".webp" + V;
    cena.appendChild(img);
    return (camadas[id] = img);
  }
  function aplicar(ids, completo) {
    ultimo = [ids, completo];
    if (!cena) return;
    Object.keys(LUGAR).forEach(function (id) {
      var aceso = id === "bandeira" ? completo : ids.indexOf(id) >= 0;
      if (aceso && !camadas[id]) camada(id, id === "bandeira" ? "bandeira" : id.replace("bloco", "luz-"));
      if (camadas[id]) camadas[id].hidden = !aceso;
    });
  }
  function pulsar(id) {
    var c = camadas[id];
    if (!c) { fila.push(id); return; } // a foto ainda está chegando: pisca depois
    c.classList.remove("cv-pulsa"); void c.offsetWidth; c.classList.add("cv-pulsa");
    c.addEventListener("animationend", function () { c.classList.remove("cv-pulsa"); }, { once: true });
  }
  function montar(secao) {
    var dono = secao.querySelector(".horizonte-cena");
    if (!dono || cena) return;
    var caixa = document.createElement("div"); caixa.className = "cv-foto"; caixa.setAttribute("aria-hidden", "true");
    var base = document.createElement("img");
    base.alt = ""; base.className = "cv-base"; base.width = 2000; base.height = 640; base.loading = "lazy"; base.decoding = "async";
    base.addEventListener("load", function () {
      cena = caixa; secao.classList.add("cv-pronta");
      if (ultimo) aplicar(ultimo[0], ultimo[1]);
      var f = fila; fila = []; f.forEach(function (id) { if (camadas[id]) pulsar(id); });
    });
    base.addEventListener("error", function () { caixa.remove(); });
    base.srcset = P + "base-p.webp" + V + " 1200w, " + P + "base.webp" + V + " 2000w";
    base.sizes = "(max-width: 800px) 1000px, 100vw";
    base.src = P + "base.webp" + V;
    caixa.appendChild(base);
    dono.insertBefore(caixa, dono.firstChild);
  }
  // O card de conquistas usa a mesma foto. Aberto direto do arquivo (sem servidor) o navegador
  // não deixa salvar uma imagem com foto dentro; ali fica o desenho.
  var guardadas = {};
  function pegar(arquivo) {
    return guardadas[arquivo] || (guardadas[arquivo] = new Promise(function (sim) {
      var img = new Image();
      img.onload = function () { img.pronta = true; sim(img); };
      img.onerror = function () { sim(null); };
      img.src = P + arquivo + ".webp" + V;
      guardadas[arquivo + "*"] = img;
    }));
  }
  function noCard(ctx, x, y, l, a, refazer) {
    if (location.protocol === "file:" || !LUGAR.bandeira) return false;
    var ids = ultimo ? ultimo[0].slice() : [], arquivos = ["base"].concat(ids.map(function (id) { return id.replace("bloco", "luz-"); }), ultimo && ultimo[1] ? ["bandeira"] : []);
    var imgs = arquivos.map(function (n) { pegar(n); return guardadas[n + "*"]; });
    if (!imgs.every(function (i) { return i.pronta; })) {
      Promise.all(arquivos.map(pegar)).then(function (r) { if (r.every(Boolean)) refazer(); });
      return false;
    }
    var W = l * 1.12, H = W * 640 / 2000;
    if (H < a) { H = a; W = H * 2000 / 640; }
    var x0 = x + (l - W) / 2, y0 = y + (a - H) / 2;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, l, a); ctx.clip();
    imgs.forEach(function (img, i) {
      if (!i) { ctx.drawImage(img, x0, y0, W, H); return; }
      var bandeira = arquivos[i] === "bandeira", q = LUGAR[bandeira ? "bandeira" : ids[i - 1]];
      ctx.globalCompositeOperation = bandeira ? "source-over" : "screen";
      if (bandeira) ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight / 12, x0 + q[0] / 100 * W, y0 + q[1] / 100 * H, q[2] / 100 * W, q[3] / 100 * H);
      else ctx.drawImage(img, x0 + q[0] / 100 * W, y0 + q[1] / 100 * H, q[2] / 100 * W, q[3] / 100 * H);
    });
    ctx.restore();
    return true;
  }
  window.casteloVitrais = { montar: montar, atualizar: aplicar, pulsar: pulsar, noCard: noCard };
})();
