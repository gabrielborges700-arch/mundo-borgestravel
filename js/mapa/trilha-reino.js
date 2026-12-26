/**
 * trilha-reino.js — O REINO POR DENTRO (jornada de 26/12/2026, pacote J2)
 *
 * Ao entrar num reino, em vez de só a lista de runas, a pessoa entra no LUGAR:
 * uma cena 3D (imagens/trilhas/) com uma trilha de pedras. Cada pedra é uma
 * runa. O herói anda pela trilha até a próxima runa ainda não lida.
 *
 *  - Pedra dourada = runa já lida; pedra pulsando = a próxima; as outras
 *    também abrem (nada fica trancado, como sempre foi no jogo).
 *  - Tocar numa pedra mostra a ficha dela embaixo: "Ler a runa" e "Simulador".
 *  - No começo da trilha fica a Mesa de Projeto; no fim, o Julgamento.
 *  - "Ver em lista" volta para a lista de antes, e a escolha fica guardada
 *    em borgestravel_vista_reino ("lista" ou "trilha").
 *
 * Não muda regra nem progresso: usa as mesmas funções de abrir runa, obra e
 * julgamento. Os lugares das pedras vêm de js/dados/trilhas-dos-reinos.js.
 * Se a imagem não carregar, a cena não abre e a lista fica como era.
 * O visual fica em estilos/trilha-reino.css. Carregar DEPOIS do gaveta.js.
 */
(function () {
  "use strict";
  if (typeof TRILHAS_REINOS === "undefined" || typeof reinosDados === "undefined") return;

  var CHAVE_VISTA = "borgestravel_vista_reino";
  var MEDIDAS = { larga: [1600, 900], alta: [900, 1500] };
  var cena = null; // a cena aberta: { id, raiz, palco, forma, itens, atual }

  function parado() { return menosMovimento() || document.documentElement.classList.contains("ex-menos-movimento"); }
  function vistaEmLista() { return armazenamentoLer(CHAVE_VISTA) === "lista"; }
  function som(tipo) { if (typeof somTocar === "function") somTocar(tipo); }

  // ---------- Os dados de cada reino, num formato só ----------
  function semNumero(titulo) { return titulo.replace(/^[^\d]*\S+\s*—\s*/, "").trim(); }
  function reino(id) {
    if (typeof ilhaAmaldicoada !== "undefined" && id === ilhaAmaldicoada.id) {
      return {
        id: id, ilha: true, cor: ilhaAmaldicoada.hex, titulo: ilhaAmaldicoada.title, subtitulo: ilhaAmaldicoada.subtitle,
        runas: ilhaAmaldicoada.runasNegras.map(function (r) {
          return { id: r.id, titulo: semNumero(r.title), texto: r.subtitle || r.desc || "", simulador: !!r.simulador };
        })
      };
    }
    var b = reinosDados.find(function (x) { return x.id === id; });
    if (!b) return null;
    return {
      id: id, num: b.num, cor: b.hex, titulo: b.title, subtitulo: b.subtitle,
      runas: b.subtemas.map(function (s) {
        var d = (typeof dadosEspecificosCards !== "undefined" && dadosEspecificosCards[s.id]) || {};
        return { id: s.id, titulo: semNumero(d.title || s.title), texto: d.subtitle || d.desc || "", temDesafio: !!d.desafio };
      })
    };
  }
  function foiLida(r, runa) {
    if (!r.ilha) return runaFoiLida(runa.id);
    if (runa.simulador) return (obterEstadoJogo().simuladoresComXP || []).indexOf(runa.id) >= 0;
    return typeof runaNegraFoiLida === "function" && runaNegraFoiLida(runa.id);
  }
  function abrirRuna(r, runa, noSimulador) {
    if (r.ilha) { abrirModalRunaNegra(runa.id); return; }
    abrirModalRuna(runa.id);
    if (noSimulador && window.livroRuna && livroRuna.irPara) livroRuna.irPara("simulador");
  }
  var ORDEM = reinosDados.map(function (b) { return b.id; }).concat(typeof ilhaAmaldicoada !== "undefined" ? [ilhaAmaldicoada.id] : []);
  function nomeDoReino(r) { return semNumero(r.titulo) || r.titulo; }

  // ---------- Montar ----------
  function forma() { return window.innerWidth / window.innerHeight < 0.95 ? "alta" : "larga"; }
  function endereco(id, f) { return "imagens/trilhas/" + id + "-" + f + ".webp"; }

  function abrir(id, opcoes) {
    var r = reino(id), f = forma();
    if (!r || !TRILHAS_REINOS[id]) return;
    var img = new Image();
    img.onload = function () { montar(r, f, img, opcoes || {}); };
    img.onerror = function () { if (cena) fechar(true); if (opcoes && opcoes.pronto) opcoes.pronto(); }; // sem a imagem fica a lista de sempre
    img.src = endereco(id, f);
  }

  function montar(r, f, img, opcoes) {
    var trocando = !!cena, antiga = cena && cena.raiz;
    var onde = TRILHAS_REINOS[r.id][f];
    var raiz = criarElemento("div", "tl-cena tl-" + f);
    raiz.id = "trilha-reino";
    raiz.style.setProperty("--cor-reino", r.cor);
    raiz.setAttribute("role", "dialog");
    raiz.setAttribute("aria-label", "Trilha de " + nomeDoReino(r));

    var camera = criarElemento("div", "tl-camera"), palco = criarElemento("div", "tl-palco");
    img.className = "tl-foto";
    img.alt = "";
    palco.appendChild(img);
    palco.appendChild(criarElemento("div", "tl-ar")); // poeira de luz (só enfeite)

    // o caminho já andado, em dourado
    var svg = criarSVG("svg", { "class": "tl-caminho", viewBox: "0 0 " + MEDIDAS[f].join(" "), "aria-hidden": "true" }, palco);
    var pontos = onde.trilha.map(function (p) { return (p[0] * MEDIDAS[f][0] / 100).toFixed(0) + "," + (p[1] * MEDIDAS[f][1] / 100).toFixed(0); }).join(" ");
    var linha = criarSVG("polyline", { points: pontos }, svg);

    var itens = r.runas.map(function (runa, i) {
      var p = onde.runas[i];
      if (!p) return null;
      var alto = p[1] - p[3], b = criarElemento("button", "tl-pedra");
      b.type = "button";
      b.style.left = p[2] * 0.5 + p[0] * 0.5 + "%";
      b.style.top = p[3] + "%";
      b.style.height = alto + "%";
      b.style.width = alto * 0.62 * MEDIDAS[f][1] / MEDIDAS[f][0] + "%";
      b.innerHTML = '<span class="tl-luz"></span><span class="tl-placa font-display"><b></b><i></i></span><span class="tl-nome font-body"></span>';
      b.querySelector("b").textContent = runa.id;
      b.querySelector(".tl-nome").textContent = runa.titulo;
      b.addEventListener("click", function () { som("clique"); escolher(i, true); });
      palco.appendChild(b);
      return { runa: runa, botao: b, x: p[0], y: p[1], meio: (p[1] + p[3]) / 2 };
    }).filter(Boolean);

    // a Mesa de Projeto e o Julgamento
    var mesa = null, marco = null;
    if (!r.ilha && window.obrasReino && obrasReino.OBRAS && obrasReino.OBRAS[r.id]) {
      mesa = ponto("tl-mesa", onde.mesa, "Mesa de Projeto", function () { som("clique"); fichaObra(); });
      palco.appendChild(mesa);
    }
    if (!r.ilha) {
      marco = ponto("tl-marco", onde.marco, "Julgamento do Reino", function () { som("clique"); fichaJulgamento(); });
      palco.appendChild(marco);
    }

    var heroi = criarElemento("div", "tl-heroi");
    heroi.setAttribute("aria-hidden", "true");
    heroi.innerHTML = '<span class="tl-heroi-escudo"></span>';
    palco.appendChild(heroi);
    camera.appendChild(palco);
    raiz.appendChild(camera);

    // alto da tela: nome, progresso, fechar
    var topo = criarElemento("header", "tl-topo");
    topo.innerHTML = '<button type="button" class="tl-botao tl-voltar" aria-label="Voltar ao mapa"><span aria-hidden="true">‹</span> Mapa</button>' +
      '<div class="tl-titulo"><h2 class="font-display"></h2><p class="font-body"></p><span class="tl-barra" role="progressbar" aria-valuemin="0" aria-label="Runas lidas neste reino"><i></i></span></div>' +
      '<button type="button" class="tl-botao tl-lista">Ver em lista</button>';
    topo.querySelector("h2").textContent = nomeDoReino(r);
    topo.querySelector(".tl-voltar").addEventListener("click", function () { som("clique"); fechar(false); });
    topo.querySelector(".tl-lista").addEventListener("click", function () { som("papel"); armazenamentoGravar(CHAVE_VISTA, "lista"); fechar(true); });
    raiz.appendChild(topo);

    // passar para o reino vizinho sem voltar ao mapa
    [["ant", -1, "‹", "Reino anterior"], ["prox", 1, "›", "Próximo reino"]].forEach(function (v) {
      var id = ORDEM[ORDEM.indexOf(r.id) + v[1]];
      if (!id) return;
      var b = criarElemento("button", "tl-vizinho tl-" + v[0], v[2]);
      b.type = "button";
      b.title = v[3] + ": " + nomeDoReino(reino(id));
      b.setAttribute("aria-label", b.title);
      b.addEventListener("click", function () { som("papel"); trocarReino(id); });
      raiz.appendChild(b);
    });

    var ficha = criarElemento("section", "tl-ficha");
    ficha.setAttribute("aria-live", "polite");
    raiz.appendChild(ficha);

    cena = { id: r.id, reino: r, raiz: raiz, camera: camera, palco: palco, forma: f, onde: onde, itens: itens, linha: linha, heroi: heroi, ficha: ficha, topo: topo, mesa: mesa, marco: marco, atual: -1, tipo: "runa" };
    document.body.appendChild(raiz);
    document.body.classList.add("tl-aberta");
    atualizar();
    if (!trocando) { window.addEventListener("keydown", teclas, true); window.addEventListener("resize", aoMudarTela); }
    void raiz.offsetWidth;
    raiz.classList.add("tl-visivel");
    if (antiga) setTimeout(function () { antiga.remove(); }, parado() ? 0 : 450);

    // começa na próxima runa (o herói vem andando pela trilha)
    var i = opcoes.runa != null ? opcoes.runa : proxima();
    escolher(i, false);
    andarAte(i, true);
    if (opcoes.pronto) opcoes.pronto(); // as nuvens do voo podem abrir
  }

  function ponto(classe, p, nome, acao) {
    var b = criarElemento("button", "tl-ponto " + classe);
    b.type = "button";
    b.style.left = p[0] + "%";
    b.style.top = p[1] + "%";
    b.innerHTML = '<span class="tl-ponto-selo" aria-hidden="true"></span><span class="tl-ponto-nome font-display"></span>';
    b.querySelector(".tl-ponto-nome").textContent = nome;
    b.addEventListener("click", acao);
    return b;
  }

  // ---------- Situação das pedras ----------
  function proxima() {
    var i = cena.itens.findIndex(function (it) { return !foiLida(cena.reino, it.runa); });
    return i < 0 ? cena.itens.length - 1 : i;
  }
  function atualizar() {
    if (!cena) return;
    var r = cena.reino, lidas = 0, prox = -1;
    cena.itens.forEach(function (it, i) {
      var lida = foiLida(r, it.runa), resolvido = it.runa.temDesafio && typeof desafioFoiResolvido === "function" && desafioFoiResolvido(it.runa.id);
      if (lida) lidas++; else if (prox < 0) prox = i;
      it.botao.classList.toggle("tl-lida", lida);
      it.botao.classList.toggle("tl-proxima", i === prox);
      it.botao.querySelector("i").textContent = resolvido ? "★" : lida ? "✓" : "";
      it.botao.setAttribute("aria-label", it.runa.id + " — " + it.runa.titulo + (lida ? " (já lida)" : i === prox ? " (a próxima)" : ""));
    });
    var total = cena.itens.length;
    cena.topo.querySelector("p").textContent = lidas === total ? "Trilha completa! Todas as runas lidas." : lidas + " de " + total + " runas lidas";
    var barra = cena.topo.querySelector(".tl-barra");
    barra.setAttribute("aria-valuemax", String(total));
    barra.setAttribute("aria-valuenow", String(lidas));
    barra.querySelector("i").style.width = 100 * lidas / total + "%";
    cena.completo = lidas === total;
    // o dourado vai até a última runa lida em sequência
    var fim = prox < 0 ? 1 : prox === 0 ? 0 : fracaoNaTrilha(cena.itens[prox - 1]);
    cena.linha.style.strokeDasharray = (fim * comprimento()).toFixed(0) + " 9999";
    cena.linha.style.opacity = fim ? "" : "0";
    if (cena.marco) {
      var estado = obterEstadoJogo(), venceu = (estado.missoesCompletas || []).indexOf(r.id) >= 0, supremo = (estado.missoesBossCompletas || []).indexOf(r.id) >= 0;
      cena.marco.classList.toggle("tl-livre", cena.completo || venceu);
      cena.marco.classList.toggle("tl-vencido", venceu);
      cena.marco.querySelector(".tl-ponto-selo").textContent = supremo ? "👑" : venceu ? "🏆" : cena.completo ? "⚔️" : "🔒";
    }
    if (cena.mesa) cena.mesa.querySelector(".tl-ponto-selo").textContent = "📐";
  }

  // ---------- A trilha: achar o ponto mais perto e fazer o herói andar ----------
  function pontoMaisPerto(it) {
    var m = MEDIDAS[cena.forma], melhor = 0, dist = 1e9;
    cena.onde.trilha.forEach(function (p, k) {
      var d = Math.hypot((p[0] - it.x) * m[0], (p[1] - it.y) * m[1]);
      if (d < dist) { dist = d; melhor = k; }
    });
    return melhor;
  }
  function fracaoNaTrilha(it) {
    var m = MEDIDAS[cena.forma], k = pontoMaisPerto(it), t = cena.onde.trilha, soma = 0, ate = 0;
    for (var i = 1; i < t.length; i++) {
      soma += Math.hypot((t[i][0] - t[i - 1][0]) * m[0], (t[i][1] - t[i - 1][1]) * m[1]);
      if (i === k) ate = soma;
    }
    return soma ? ate / soma : 0;
  }
  function comprimento() {
    var m = MEDIDAS[cena.forma], t = cena.onde.trilha, soma = 0;
    for (var i = 1; i < t.length; i++) soma += Math.hypot((t[i][0] - t[i - 1][0]) * m[0], (t[i][1] - t[i - 1][1]) * m[1]);
    return soma / 100;
  }
  function porHeroi(p) {
    cena.heroi.style.left = p[0] + "%";
    cena.heroi.style.top = p[1] + "%";
    cena.heroi.style.setProperty("--longe", String(0.55 + 0.45 * (p[1] - 40) / 60));
  }
  function andarAte(i, chegando) {
    var it = cena.itens[i];
    if (!it) return;
    var t = cena.onde.trilha, perto = pontoMaisPerto(it), alvo = limitarEntre(perto + (i ? -2 : cena.forma === "alta" ? 1 : 2), 0, t.length - 1); // para ao lado da pedra, sem tapar o número
    var aqui = cena.passo == null ? Math.max(0, alvo - 14) : cena.passo;
    if (cena.quadro) cancelAnimationFrame(cena.quadro);
    if (parado() || aqui === alvo) { cena.passo = alvo; porHeroi(t[alvo]); return; }
    var esta = cena, inicio = null, dura = Math.min(1700, 90 * Math.abs(alvo - aqui)) + (chegando ? 200 : 0);
    cena.heroi.classList.add("tl-andando");
    cena.quadro = requestAnimationFrame(function passo(agora) {
      if (cena !== esta) return;
      if (inicio === null) inicio = agora;
      var f = Math.min(1, (agora - inicio) / dura), v = aqui + (alvo - aqui) * (f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2);
      var a = Math.floor(v), b = Math.min(a + 1, t.length - 1), q = v - a;
      cena.passo = v;
      porHeroi([t[a][0] + (t[b][0] - t[a][0]) * q, t[a][1] + (t[b][1] - t[a][1]) * q]);
      if (f < 1) cena.quadro = requestAnimationFrame(passo);
      else { cena.passo = alvo; cena.heroi.classList.remove("tl-andando"); }
    });
  }

  // ---------- A câmera: a cena cobre a tela e se inclina para o que foi escolhido ----------
  function medir() {
    var m = MEDIDAS[cena.forma], w = cena.raiz.clientWidth, h = cena.raiz.clientHeight, k;
    if (cena.forma === "alta") k = Math.max(w * 1.06 / m[0], (h - (cena.ficha.offsetHeight || 0) + 16) / m[1]); // a ficha fica embaixo, fora da cena
    else k = Math.max(w / m[0], h / m[1]);
    cena.lar = m[0] * k; cena.alt = m[1] * k;
    cena.palco.style.width = cena.lar + "px";
    cena.palco.style.height = cena.alt + "px";
    cena.raiz.style.setProperty("--tl-u", cena.alt * (cena.forma === "alta" ? 0.62 : 1) / 100 + "px");
  }
  function olhar(x, y, zoom) {
    var w = cena.raiz.clientWidth, h = cena.raiz.clientHeight, z = zoom || 1, fichaAlta = cena.ficha.offsetHeight || 0;
    var livre = cena.forma === "alta" ? h - fichaAlta + 16 : h; // no celular a ficha é o chão da tela
    var dx = limitarEntre(w / 2 - x / 100 * cena.lar * z, w - cena.lar * z, 0);
    var dy = limitarEntre(livre * 0.5 - y / 100 * cena.alt * z, livre - cena.alt * z, 0);
    cena.palco.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + z + ")";
  }

  // ---------- As fichas (embaixo) ----------
  function ficha(partes) {
    var f = cena.ficha;
    f.innerHTML = '<div class="tl-ficha-texto"><small class="font-display"></small><h3 class="font-display"></h3><p class="font-body"></p></div><div class="tl-ficha-botoes"></div>';
    f.querySelector("small").textContent = partes.marca;
    f.querySelector("h3").textContent = partes.titulo;
    f.querySelector("p").textContent = partes.texto;
    partes.botoes.forEach(function (b) { f.querySelector(".tl-ficha-botoes").appendChild(criarBotao(b[0], b[1], b[2])); });
    medir();
    f.classList.remove("tl-ficha-nova");
    void f.offsetWidth;
    f.classList.add("tl-ficha-nova");
  }
  function marcarEscolhido(botao) {
    cena.palco.querySelectorAll(".tl-escolhida").forEach(function (b) { b.classList.remove("tl-escolhida"); });
    if (botao) botao.classList.add("tl-escolhida");
  }
  function escolher(i, clicou) {
    var it = cena.itens[i];
    if (!it) return;
    var r = cena.reino, lida = foiLida(r, it.runa), prox = it.botao.classList.contains("tl-proxima");
    // segundo toque na mesma pedra abre a runa
    if (clicou && cena.atual === i && cena.tipo === "runa") { abrirRuna(r, it.runa); return; }
    cena.atual = i; cena.tipo = "runa";
    marcarEscolhido(it.botao);
    var botoes = [[lida ? "📖 Reler a runa" : "📖 Ler a runa", function () { abrirRuna(r, it.runa); }, "tl-principal"]];
    if (!r.ilha) botoes.push(["⚙️ Simulador", function () { abrirRuna(r, it.runa, true); }, "tl-segundo"]);
    ficha({ marca: (r.ilha ? "Runa negra " : "Runa ") + it.runa.id + (lida ? " · já lida" : prox ? " · a próxima da trilha" : ""), titulo: it.runa.titulo, texto: it.runa.texto, botoes: botoes });
    if (clicou) andarAte(i);
    olhar(it.x, it.meio, cena.forma === "alta" ? 1 : 1.05);
  }
  function fichaObra() {
    var o = obrasReino.OBRAS[cena.id];
    cena.tipo = "obra";
    marcarEscolhido(cena.mesa);
    ficha({ marca: "Mesa de Projeto", titulo: o.nome || o.titulo || "A obra deste reino", texto: "Projete a obra deste reino e teste se ela fica de pé.", botoes: [["📐 Abrir a mesa", function () { obrasReino.abrirModalObra(cena.id); }, "tl-principal"]] });
    olhar(cena.onde.mesa[0], cena.onde.mesa[1], cena.forma === "alta" ? 1 : 1.05);
  }
  function fichaJulgamento() {
    var estado = obterEstadoJogo(), venceu = (estado.missoesCompletas || []).indexOf(cena.id) >= 0, falta = cena.itens.filter(function (it) { return !foiLida(cena.reino, it.runa); }).length;
    var id = cena.id, botoes = [], texto;
    cena.tipo = "julgamento";
    marcarEscolhido(cena.marco);
    if (cena.completo || venceu) {
      texto = venceu ? "Você já venceu este Julgamento. O Supremo é o desafio extra, com o vilão do reino." : "Você leu a trilha inteira. O Mago Aurelius espera por você.";
      botoes.push([venceu ? "🏆 Rever o Julgamento" : "⚔️ Enfrentar o Julgamento", function () { abrirModalMissao(id); }, venceu ? "tl-segundo" : "tl-principal"]);
      if (venceu) botoes.unshift(["👑 Julgamento Supremo", function () { abrirModalMissaoBoss(id); }, "tl-principal"]);
    } else {
      texto = falta === 1 ? "Falta 1 runa para o Julgamento abrir." : "Faltam " + falta + " runas para o Julgamento abrir.";
      botoes.push(["Ir para a próxima runa", function () { som("clique"); var i = proxima(); cena.atual = -1; escolher(i, true); }, "tl-principal"]);
    }
    ficha({ marca: "Fim da trilha", titulo: "Julgamento do Reino", texto: texto, botoes: botoes });
    olhar(cena.onde.marco[0], cena.onde.marco[1] + 8, cena.forma === "alta" ? 1 : 1.05);
  }

  // ---------- Fechar, trocar, teclado ----------
  function limparAbertos() {
    blocoAbertoId = null;
    if (typeof blocosAbertosDesktop !== "undefined") blocosAbertosDesktop = [];
  }
  function fechar(ficaNaLista) {
    if (!cena) return;
    var raiz = cena.raiz, id = cena.id;
    if (cena.quadro) cancelAnimationFrame(cena.quadro);
    cena = null;
    document.body.classList.remove("tl-aberta");
    window.removeEventListener("keydown", teclas, true);
    window.removeEventListener("resize", aoMudarTela);
    raiz.classList.remove("tl-visivel");
    setTimeout(function () { raiz.remove(); }, parado() ? 0 : 380);
    var y = window.scrollY;
    if (!ficaNaLista) { limparAbertos(); renderizarListaBlocos(); }
    var volta = document.querySelector('[data-bloco-id="' + id + '"] .cabecalho-bloco[tabindex]');
    if (volta && !ficaNaLista) {
      volta.focus({ preventScroll: true });
      // no computador a página fica onde estava; no celular, o reino volta para o meio da tela
      if (typeof modoMapaDesktop === "function" && modoMapaDesktop()) window.scrollTo({ top: y, behavior: "instant" });
      else volta.scrollIntoView({ block: "center", behavior: "instant" });
    }
    if (!ficaNaLista && window.vooReino) vooReino.voltar(id);
  }
  function trocarReino(id) {
    conhecidos = [id];
    if (typeof modoMapaDesktop === "function" && modoMapaDesktop()) { blocosAbertosDesktop = [id]; }
    blocoAbertoId = id;
    renderizarListaBlocos();
    if (typeof somTocar === "function") somTocar("reino", id);
    abrir(id);
  }
  function temJanelaPorCima() {
    return [].some.call(document.querySelectorAll('[id$="-overlay"], .livro-overlay, [aria-modal="true"], .ex-janela, .ex-overlay, #oraculo-container .gm-balao'), function (e) {
      return e !== cena.raiz && !cena.raiz.contains(e) && e.getClientRects().length > 0;
    });
  }
  function teclas(ev) {
    if (!cena || temJanelaPorCima()) return;
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); fechar(false); return; }
    var passo = ev.key === "ArrowRight" || ev.key === "ArrowUp" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? -1 : 0;
    if (passo) {
      var i = limitarEntre(cena.atual + passo, 0, cena.itens.length - 1);
      ev.preventDefault();
      if (i !== cena.atual || cena.tipo !== "runa") { som("clique"); cena.tipo = ""; escolher(i, true); cena.itens[i].botao.focus({ preventScroll: true }); }
    }
  }
  var esperaTela = 0;
  function aoMudarTela() {
    clearTimeout(esperaTela);
    esperaTela = setTimeout(function () {
      if (!cena) return;
      if (forma() !== cena.forma) { abrir(cena.id, { runa: Math.max(0, cena.atual) }); return; }
      medir();
      var it = cena.itens[Math.max(0, cena.atual)];
      olhar(it.x, it.meio, 1);
    }, 160);
  }

  // ---------- Quando abrir: a pessoa entrou num reino pelo mapa ----------
  var conhecidos = [], tocou = 0;
  document.addEventListener("click", function (ev) {
    if (ev.target && ev.target.closest && ev.target.closest("#lista-blocos, #barra-navegacao, #missao-atual")) tocou = Date.now();
  }, true);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") tocou = Date.now(); }, true);

  function reinosAbertos() {
    if (typeof modoMapaDesktop === "function" && modoMapaDesktop()) return blocosAbertosDesktop.slice();
    return blocoAbertoId ? [blocoAbertoId] : [];
  }
  depoisDeRodar("aposRenderizarBlocos", function () {
    var agora = reinosAbertos(), novo = agora.find(function (id) { return conhecidos.indexOf(id) < 0; });
    conhecidos = agora;
    if (cena) { depoisDeLer(); return; }
    if (novo && Date.now() - tocou < 1500 && !vistaEmLista()) entrar(novo);
  });
  // pelo mapa, a câmera voa até o reino (voo.js); sem ele, a trilha só aparece
  function entrar(id) {
    if (!window.vooReino || !TRILHAS_REINOS[id]) { abrir(id); return; }
    new Image().src = endereco(id, forma()); // a cena vai carregando durante o voo
    vooReino.ir(id, function (pronto) {
      if (reinosAbertos().indexOf(id) < 0) { pronto(); return; } // fechou no meio do caminho
      abrir(id, { pronto: pronto });
    });
  }
  // voltou da leitura: acende a pedra e segue para a próxima
  function depoisDeLer() {
    var antes = cena.palco.querySelectorAll(".tl-lida").length;
    atualizar();
    if (cena.palco.querySelectorAll(".tl-lida").length > antes) cena.andarDepois = true;
  }
  depoisDeFecharJanela(function () {
    if (!cena || !cena.andarDepois) return;
    cena.andarDepois = false;
    if (cena.completo && cena.marco) { andarAte(cena.itens.length - 1); fichaJulgamento(); som("conquista"); return; }
    var i = proxima();
    cena.tipo = ""; escolher(i, false); andarAte(i);
  });
  // avisa quando a última janela aberta por cima da cena fecha
  function depoisDeFecharJanela(fn) {
    if (typeof MutationObserver !== "function") return;
    var tinha = false;
    new MutationObserver(function () {
      if (!cena) { tinha = false; return; }
      var tem = temJanelaPorCima();
      if (tinha && !tem) setTimeout(fn, 60);
      tinha = tem;
    }).observe(document.body, { childList: true, subtree: false, attributes: false });
  }

  // na lista, um botão para voltar à trilha
  depoisDeRodar("aposRenderizarBlocos", function () {
    document.querySelectorAll("#lista-blocos .gv-gaveta[data-gv-bloco]").forEach(function (painel) {
      if (painel.querySelector(".tl-abrir")) return;
      var id = painel.getAttribute("data-gv-bloco"), alvo = painel.querySelector(".gv-progresso");
      if (!TRILHAS_REINOS[id] || !alvo) return;
      var b = criarBotao("🗺️ Ver como trilha", function (ev) {
        ev.stopPropagation();
        armazenamentoGravar(CHAVE_VISTA, "trilha");
        abrir(id);
      }, "tl-abrir");
      alvo.parentNode.insertBefore(b, alvo);
    });
  });

  // deixa pronta a cena do reino em que a pessoa está jogando
  window.addEventListener("load", function () {
    setTimeout(function () {
      if (vistaEmLista()) return;
      var b = reinosDados.find(function (x) { return x.subtemas.some(function (s) { return !runaFoiLida(s.id); }); });
      if (b) new Image().src = endereco(b.id, forma());
    }, 3500);
  });

  window.trilhaReino = {
    abrir: abrir, fechar: fechar, atualizar: atualizar,
    aberta: function () { return cena ? cena.id : null; }
  };
})();
