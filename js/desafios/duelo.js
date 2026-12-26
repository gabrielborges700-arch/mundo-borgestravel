/**
 * duelo.js — O JULGAMENTO EM FORMA DE DUELO
 *
 * O QUE ELE FAZ
 *  O Julgamento do Reino e o Julgamento Supremo viram uma luta na arena: uma pergunta de cada vez.
 *  Acertou, você golpeia e o adversário perde um coração. Errou, ele golpeia e você perde um escudo.
 *  Depois de cada resposta aparece o porquê (js/dados/duelo-porques.js).
 *
 * O QUE NÃO MUDA
 *  As perguntas, a nota mínima (2 de 3 e 4 de 5), o Poder Rúnico, os selos e o que fica salvo:
 *  tudo isso continua no jogo-5-julgamentos.js. No fim da luta, este arquivo só entrega a ele
 *  o número de acertos (a função "concluir") e mostra o que ele responder.
 *  Os números dos vilões e as falas vêm do chefoes.js.
 *
 * SE ALGO FALHAR
 *  Sem as figuras de imagens/duelo/, a luta segue com o emblema do adversário. Sem este arquivo,
 *  volta a janela antiga, com todas as perguntas em lista.
 *
 * API: window.dueloReino.montar(bloco, perguntas, cfg, concluir) -> true se abriu
 */
(function () {
  "use strict";
  var PASTA = "imagens/duelo/";
  // quem luta em cada Julgamento Supremo; no Julgamento do Reino é sempre o Guardião de Pedra
  var FIGURA = { bloco0: "duende", bloco1: "bruxa", bloco2: "ogro", bloco3: "aranha", bloco4: "gargula", bloco5: "troll", bloco6: "dragao" };
  var PROVOCA = {
    guardiao: "Pedra não se move com palpite.",
    duende: "Hihihi! Chutou como eu!",
    bruxa: "Mais uma gotinha na sua parede…",
    ogro: "Viu? No olho também não deu certo!",
    aranha: "Mais um fio que arrebenta!",
    gargula: "Vai e volta… e você rachou um pouco.",
    troll: "A viga rangeu! Mais um pulo e ela vai!",
    dragao: "Uma peça a menos no seu castelo!"
  };
  var GUARDIAO = { nome: "Guardião de Pedra", icone: "🗿", fala: "Quem quer o selo deste reino responde a mim. Pode errar uma vez, e só uma.", derrota: "Passe. Este reino reconhece o que você aprendeu." };
  var d = null; // a luta aberta

  function el(tag, classe, html) { var e = criarElemento(tag, classe); if (html != null) e.innerHTML = html; return e; }
  function som(t) { if (typeof somTocar === "function") somTocar(t); }
  function parado() { return typeof menosMovimento === "function" && menosMovimento(); }
  function coracao(c) { return '<svg class="' + c + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.4 2 11.8 2 7.9 2 4.9 4.3 2.8 7 2.8c2 0 3.8 1.1 5 3 1.2-1.9 3-3 5-3 2.7 0 5 2.1 5 5.1 0 3.9-3 7.5-10 13.1z"/></svg>'; }
  function escudo(c) { return '<svg class="' + c + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 3 4.8v7c0 5.2 3.7 8.9 9 10.5 5.3-1.6 9-5.3 9-10.5v-7z"/><path class="du-esc-risco" d="M12 4.5v15M5.5 10.5h13"/></svg>'; }
  function repetir(n, f) { var s = ""; for (var i = 0; i < n; i++) s += f; return s; }
  function depois(ms, fn) { var esta = d; var t = setTimeout(function () { if (d === esta) fn(); }, ms); d.relogios.push(t); }

  // =============== Montar a arena ===============
  function montar(bloco, perguntas, cfg, concluir) {
    if (typeof DUELO_PORQUES === "undefined") return false;
    if (d) desligar();
    var supremo = cfg.sufixo === "missao-boss", quem = supremo ? FIGURA[bloco.id] : "guardiao";
    var vilao = supremo ? (window.VILOES_CHEFOES || {})[bloco.id] : GUARDIAO;
    if (!quem || !vilao) return false;
    var nomeReino = (bloco.title.split("—")[1] || bloco.title).trim();
    var venceuAntes = obterEstadoJogo()[cfg.listaVencidos].indexOf(bloco.id) >= 0;
    var raiz = el("div", "du-cena du-" + quem + (supremo ? " du-supremo" : ""));
    raiz.id = "modal-" + cfg.sufixo + "-overlay";
    raiz.setAttribute("role", "dialog"); raiz.setAttribute("aria-modal", "true"); raiz.setAttribute("aria-label", cfg.titulo.replace(/^\S+\s/, "") + ": " + nomeReino);
    raiz.dataset.reino = bloco.id;
    raiz.innerHTML =
      '<div class="du-arena" aria-hidden="true"><picture><source media="(max-aspect-ratio: 4/5)" srcset="' + PASTA + 'arena-alta.webp"><img class="du-fundo" alt="" src="' + PASTA + 'arena.webp"></picture>' +
        '<div class="du-clarao"></div><div class="du-chao"></div>' +
        '<div class="du-vilao"><div class="du-corpo"><span class="du-emblema">' + vilao.icone + '</span>' +
          ["calmo", "ataque", "ferido"].map(function (p) { return '<img class="du-pose du-pose-' + p + '" alt="" src="' + PASTA + quem + "-" + p + '.webp">'; }).join("") + "</div></div>" +
        '<svg class="du-corte" viewBox="0 0 200 200"><path d="M22 168 Q96 96 182 26"/><path d="M36 40 Q104 104 172 176"/></svg>' +
        '<canvas class="du-faiscas"></canvas><div class="du-dor"></div></div>' +
      '<header class="du-topo">' +
        '<div class="du-lado du-eu"><p class="du-nome font-display">Você</p><div class="du-vida" role="img"></div></div>' +
        '<div class="du-placa"><p class="du-reino font-display">' + nomeReino + '</p><p class="du-conta"></p></div>' +
        '<div class="du-lado du-ele"><p class="du-nome font-display">' + vilao.nome + '</p><div class="du-vida" role="img"></div></div>' +
        '<button type="button" id="fechar-modal-' + cfg.sufixo + '" class="du-x" aria-label="Sair do Julgamento">✕</button></header>' +
      '<p class="du-balao" aria-live="polite"></p>' +
      '<section class="du-mesa"><div class="du-miolo"></div></section>' +
      '<div class="du-fim" id="resultado-' + cfg.sufixo + '" hidden></div>';
    document.body.appendChild(raiz);
    document.body.classList.add("du-aberta");
    d = {
      raiz: raiz, cfg: cfg, bloco: bloco, perguntas: perguntas, concluir: concluir, vilao: vilao, quem: quem, supremo: supremo, reino: nomeReino,
      escudos: perguntas.length - cfg.minimo + 1, erros: 0, acertos: 0, seguidos: 0, vez: -1, falhas: [], relogios: [], faiscas: [], quemAbriu: document.activeElement, venceuAntes: venceuAntes
    };
    raiz.querySelectorAll(".du-pose").forEach(function (im) { im.onerror = function () { im.remove(); if (!raiz.querySelector(".du-pose-calmo")) raiz.classList.add("du-sem-figura"); }; });
    raiz.querySelector(".du-fundo").onerror = function () { this.remove(); };
    raiz.querySelector(".du-x").addEventListener("click", cfg.fechar);
    raiz.addEventListener("keydown", teclas);
    document.addEventListener("keydown", cfg.fecharComEsc);
    vigia.observe(document.body, { childList: true });
    window.addEventListener("resize", medir);
    vidas(); apresentar(); medir(); ligarFaiscas();
    requestAnimationFrame(function () { raiz.classList.add("du-visivel"); });
    return true;
  }

  // a figura cabe sempre entre o alto da tela e a mesa, que cresce e encolhe com o texto
  function medir() {
    if (!d) return;
    var A = window.innerHeight, em_pe = window.innerWidth / A < 0.8, mesa = d.raiz.querySelector(d.fim ? ".du-fim" : ".du-mesa").offsetHeight;
    var teto = d.raiz.querySelector(em_pe ? ".du-topo" : ".du-placa").getBoundingClientRect().bottom + (em_pe ? 6 : -A * 0.03);
    var chao = Math.min(A * (em_pe ? 0.62 : 0.69), A - mesa + A * 0.012), alto = Math.max(A * 0.2, Math.min(A * (em_pe ? 0.4 : 0.56), chao - teto));
    d.raiz.style.setProperty("--chao", Math.round(chao) + "px"); d.raiz.style.setProperty("--alto", Math.round(alto) + "px"); d.raiz.style.setProperty("--teto", Math.round(teto) + "px");
  }

  // a janela é tirada da página pelas funções fecharModalMissao/fecharModalMissaoBoss: ao sumir, desliga tudo
  var vigia = new MutationObserver(function () { if (d && !document.body.contains(d.raiz)) desligar(); });
  function desligar() {
    if (!d) return;
    vigia.disconnect(); d.relogios.forEach(clearTimeout); cancelAnimationFrame(d.quadro); window.removeEventListener("resize", medirFaiscas); window.removeEventListener("resize", medir);
    if (d.raiz.parentNode) d.raiz.remove();
    document.body.classList.remove("du-aberta");
    var q = d.quemAbriu; d = null;
    if (q && document.contains(q)) { try { q.focus({ preventScroll: true }); } catch (e) {} }
  }

  // =============== O que está na tela ===============
  function vidas() {
    var n = d.perguntas.length, eu = d.raiz.querySelector(".du-eu .du-vida"), ele = d.raiz.querySelector(".du-ele .du-vida");
    if (!eu.children.length) { eu.innerHTML = repetir(d.escudos, escudo("du-escudo")); ele.innerHTML = repetir(n, coracao("du-coracao")); }
    [].forEach.call(eu.children, function (e, i) { e.classList.toggle("du-perdido", i >= d.escudos - d.erros); });
    [].forEach.call(ele.children, function (e, i) { e.classList.toggle("du-perdido", i < d.acertos); });
    eu.setAttribute("aria-label", "Seus escudos: " + (d.escudos - d.erros) + " de " + d.escudos);
    ele.setAttribute("aria-label", "Corações de " + d.vilao.nome + ": " + (n - d.acertos) + " de " + n);
  }
  function pose(p, ms) {
    d.raiz.classList.remove("du-esta-calmo", "du-esta-ataque", "du-esta-ferido");
    d.raiz.classList.add("du-esta-" + p);
    if (ms) depois(ms, function () { pose("calmo"); });
  }
  function falar(t, ms) { if (ms) depois(ms, function () { falar(""); }); var b = d.raiz.querySelector(".du-balao"); b.textContent = t ? "“" + t + "”" : ""; b.classList.remove("du-fala"); void b.offsetWidth; b.classList.toggle("du-fala", !!t); }
  function miolo(html) { var m = d.raiz.querySelector(".du-miolo"); m.innerHTML = html; m.parentNode.scrollTop = 0; m.classList.remove("du-entra"); void m.offsetWidth; m.classList.add("du-entra"); requestAnimationFrame(medir); return m; }
  function conta(t) { d.raiz.querySelector(".du-conta").textContent = t; }

  function apresentar() {
    pose("calmo"); falar(d.vilao.fala);
    var n = d.perguntas.length;
    conta(n + " perguntas");
    var m = miolo('<h2 class="du-titulo font-display" tabindex="-1">' + (d.supremo ? "Julgamento Supremo" : "Julgamento do Reino") + "</h2>" +
      '<p class="du-regra">Cada acerto é um golpe seu. Acerte pelo menos <b>' + d.cfg.minimo + " de " + n + "</b> para conquistar o selo" + (d.supremo ? " supremo" : "") + "; com o segundo erro, a luta acaba.</p>" +
      (d.venceuAntes ? '<p class="du-nota">Você já venceu aqui. Lutar de novo é treino e não muda o seu selo.</p>' : ""));
    var b = criarBotao("Começar o duelo", function () { proxima(); }, "btn-gotico du-seguir"); b.type = "button"; m.appendChild(b);
    m.querySelector("h2").focus({ preventScroll: true });
  }

  function proxima() {
    d.vez++;
    if (d.vez >= d.perguntas.length || d.erros >= d.escudos) return terminar();
    var p = d.perguntas[d.vez]; d.respondida = false;
    falar(""); pose("calmo"); conta("Pergunta " + (d.vez + 1) + " de " + d.perguntas.length);
    var m = miolo('<h2 class="du-pergunta" tabindex="-1"></h2><div class="du-opcoes"></div><div class="du-porque" aria-live="polite"></div>');
    m.querySelector("h2").textContent = p.pergunta;
    opcoesEmbaralhadas(p).forEach(function (o, i) {
      var b = el("button", "du-opcao", '<span class="du-letra font-display" aria-hidden="true">' + "ABC"[i] + '</span><span class="du-texto"></span>');
      b.type = "button"; b.dataset.i = o.indiceOriginal; b.querySelector(".du-texto").textContent = o.texto;
      b.addEventListener("click", function () { responder(b, o.indiceOriginal); });
      m.querySelector(".du-opcoes").appendChild(b);
    });
    m.querySelector("h2").focus({ preventScroll: true });
  }

  function responder(botao, i) {
    if (d.respondida) return; d.respondida = true;
    var p = d.perguntas[d.vez], certo = i === p.correta, saber = (DUELO_PORQUES[d.bloco.id] || [])[d.vez], m = d.raiz.querySelector(".du-miolo");
    m.querySelectorAll(".du-opcao").forEach(function (b) {
      var eCerta = +b.dataset.i === p.correta; b.disabled = true;
      b.classList.toggle("du-certa", eCerta); b.classList.toggle("du-errada", b === botao && !certo); b.classList.toggle("du-apagada", !eCerta && b !== botao);
    });
    if (certo) { d.acertos++; d.seguidos++; golpe(); }
    else { d.erros++; d.seguidos = 0; d.falhas.push(d.vez); apanhar(); }
    vidas();
    var ultima = d.vez === d.perguntas.length - 1 || d.erros >= d.escudos;
    var q = m.querySelector(".du-porque");
    q.innerHTML = '<p><b class="' + (certo ? "du-ok" : "du-ruim") + '">' + (certo ? (d.seguidos > 2 ? d.seguidos + " golpes seguidos!" : "Certo!") : "Não foi dessa vez.") + "</b> <span></span></p>";
    q.querySelector("span").textContent = saber ? saber.porque : "";
    var b = criarBotao(ultima ? "Ver o resultado" : "Próxima pergunta", function () { proxima(); }, "btn-gotico du-seguir"); b.type = "button"; q.appendChild(b);
    m.classList.add("du-respondida"); medir();
    b.focus({ preventScroll: true });
    if (q.scrollIntoView) q.scrollIntoView({ block: "nearest", behavior: parado() ? "auto" : "smooth" });
  }

  // =============== Os golpes ===============
  function piscar(classe, ms) { d.raiz.classList.remove(classe); void d.raiz.offsetWidth; d.raiz.classList.add(classe); depois(ms, function () { d.raiz.classList.remove(classe); }); }
  function numero(t, classe) { var s = el("span", "du-numero " + classe); s.setAttribute("aria-hidden", "true"); s.textContent = t; d.raiz.querySelector(".du-arena").appendChild(s); depois(1100, function () { s.remove(); }); }
  function golpe() {
    som("golpe"); som("acerto");
    if (parado()) { pose("ferido", 900); return; }
    piscar("du-golpe", 650); depois(130, function () { pose("ferido", 950); estourar(0.5, 0.42, 46 + 16 * d.seguidos, d.supremo ? "#ffd27a" : "#ffe3a0"); numero("−1", "du-no-vilao"); });
  }
  function apanhar() {
    som("golpe"); som("erro"); falar(PROVOCA[d.quem], 3200);
    pose("ataque", 1150);
    if (!parado()) { piscar("du-tapa", 700); depois(260, function () { estourar(0.5, 0.86, 26, "#ff7a4a"); }); }
  }

  // =============== Fim da luta ===============
  function terminar() {
    var r = d.concluir(d.acertos), n = d.perguntas.length, fim = d.raiz.querySelector(".du-fim");
    d.fim = true; d.raiz.classList.add("du-acabou", r.passou ? "du-venceu" : "du-perdeu");
    conta(d.acertos + " de " + n);
    if (r.passou) { falar(d.vilao.derrota); pose("ferido"); if (!parado()) { depois(500, function () { estourar(0.5, 0.45, 150, "#ffc45a"); }); depois(900, function () { estourar(0.5, 0.35, 90, "#ffe9b0"); }); } }
    else { falar(d.supremo ? "Volte quando tiver relido as runas." : "Releia as runas deste reino e volte."); pose("ataque", 1600); }
    fim.hidden = false;
    fim.innerHTML = r.html;
    if (d.falhas.length) {
      var ul = el("ul", "du-rever"), vistas = {};
      d.falhas.forEach(function (i) {
        var s = (DUELO_PORQUES[d.bloco.id] || [])[i]; if (!s || vistas[s.runa]) return; vistas[s.runa] = 1;
        var sub = d.bloco.subtemas.filter(function (x) { return x.id === s.runa; })[0]; if (!sub) return;
        var li = el("li"), b = criarBotao("Reler " + sub.title.replace(/^\S+\s+/, ""), function () { d.cfg.fechar(); desligar(); abrirModalRuna(s.runa); }, "du-reler"); b.type = "button"; li.appendChild(b); ul.appendChild(li);
      });
      if (ul.children.length) { fim.appendChild(el("p", "du-rever-titulo", r.passou ? "Para não errar da próxima vez:" : "Comece por aqui:")); fim.appendChild(ul); }
    }
    var bs = el("div", "du-fim-botoes"), bloco = d.bloco, abre = d.supremo ? abrirModalMissaoBoss : abrirModalMissao, fecha = d.cfg.fechar;
    var sair = criarBotao(r.passou ? "Voltar ao reino" : "Sair", function () { fecha(); }, "btn-gotico"); sair.type = "button";
    var outra = null;
    if (!r.passou || d.supremo) outra = criarBotao("Lutar de novo", function () { fecha(); desligar(); abre(bloco.id); }, "btn-gotico");
    else outra = criarBotao("Enfrentar o Supremo", function () { fecha(); desligar(); abrirModalMissaoBoss(bloco.id); }, "btn-gotico");
    outra.type = "button"; (r.passou ? [sair, outra] : [outra, sair]).forEach(function (b) { bs.appendChild(b); });
    fim.appendChild(bs); (r.passou ? sair : outra).classList.add("du-seguir");
    fim.setAttribute("tabindex", "-1"); fim.focus({ preventScroll: true });
  }

  // =============== Teclado ===============
  function teclas(ev) {
    if (!d) return;
    var k = ev.key.toLowerCase(), i = "123".indexOf(k); if (i < 0) i = "abc".indexOf(k);
    if (k.length === 1 && i >= 0 && !d.respondida && d.vez >= 0 && !ev.ctrlKey && !ev.metaKey) { var b = d.raiz.querySelectorAll(".du-opcao")[i]; if (b) { ev.preventDefault(); b.click(); } return; }
    if (ev.key !== "Tab") return;
    var f = [].filter.call(d.raiz.querySelectorAll("button:not([disabled]), a[href]"), function (e) { return e.offsetParent !== null; }); if (!f.length) return;
    var a = document.activeElement, pr = f[0], ul = f[f.length - 1];
    if (ev.shiftKey && (a === pr || f.indexOf(a) < 0)) { ev.preventDefault(); ul.focus(); }
    else if (!ev.shiftKey && a === ul) { ev.preventDefault(); pr.focus(); }
  }

  // =============== Faíscas: brasas das tochas e estouros dos golpes ===============
  function medirFaiscas() {
    if (!d) return; var c = d.tela, k = Math.min(1.5, window.devicePixelRatio || 1);
    d.L = c.clientWidth; d.A = c.clientHeight; c.width = d.L * k; c.height = d.A * k; d.ctx.setTransform(k, 0, 0, k, 0, 0);
  }
  function ligarFaiscas() {
    d.tela = d.raiz.querySelector(".du-faiscas"); if (parado()) return;
    d.ctx = d.tela.getContext("2d"); medirFaiscas(); window.addEventListener("resize", medirFaiscas);
    var antes = 0, esta = d;
    (function passo(t) {
      if (d !== esta) return; d.quadro = requestAnimationFrame(passo);
      var dt = Math.min(0.05, (t - antes) / 1000 || 0.016); antes = t;
      if (document.hidden) return;
      if (d.faiscas.length < 260 && Math.random() < dt * 9) d.faiscas.push({ x: (Math.random() < 0.5 ? 0.16 : 0.84) * d.L + (Math.random() - 0.5) * d.L * 0.12, y: d.A * (0.55 + Math.random() * 0.2), vx: (Math.random() - 0.5) * 16, vy: -24 - Math.random() * 40, v: 1, q: 0.28 + Math.random() * 0.2, r: 0.8 + Math.random() * 1.4, cor: "#ffb14a", sobe: 1 });
      var c = d.ctx; c.clearRect(0, 0, d.L, d.A); c.globalCompositeOperation = "lighter";
      d.faiscas = d.faiscas.filter(function (f) {
        f.v -= dt * f.q; if (f.v <= 0) return false;
        f.vy += (f.sobe ? -4 : 520) * dt; f.vx *= 1 - dt * (f.sobe ? 0.2 : 1.6); f.x += f.vx * dt; f.y += f.vy * dt;
        c.globalAlpha = Math.min(1, f.v * 1.6); c.strokeStyle = f.cor; c.lineWidth = f.r * (0.4 + f.v * 0.8); c.lineCap = "round";
        c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x - f.vx * 0.025, f.y - f.vy * 0.025 + 0.1); c.stroke(); return true;
      });
      c.globalAlpha = 1;
    })(performance.now());
  }
  function estourar(x, y, n, cor) {
    if (!d.ctx) return; var r = d.raiz.querySelector(".du-vilao").getBoundingClientRect(), cx = y > 0.8 ? d.L * x : r.left + r.width * 0.5, cy = y > 0.8 ? d.A * y : r.top + r.height * y;
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 80 + Math.random() * 420; d.faiscas.push({ x: cx + Math.cos(a) * 12, y: cy + Math.sin(a) * 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, v: 1, q: 0.9 + Math.random() * 1.1, r: 1.2 + Math.random() * 2.4, cor: cor }); }
  }

  window.dueloReino = { montar: montar, estado: function () { return d; } };
})();
