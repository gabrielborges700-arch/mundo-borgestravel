/*
 * =============================================================================
 *  diario-vivo.js — o Diário do Aprendiz como um livro aberto
 *  VERSÃO EXPLICADA PARA HUMANOS
 * =============================================================================
 * O Diário era uma tira comprida, e o próximo passo ficava lá embaixo. Aqui ele
 * vira duas páginas no computador (à esquerda, quem você é e até onde foi; à
 * direita, o próximo passo e o placar das aventuras) e uma página bem mais
 * curta no celular, com o próximo passo logo no começo.
 *
 * Nada do Diário antigo some: este arquivo só muda as peças de lugar depois que
 * o Diário abre, junta um placar com a Oficina, a Guilda, a Torre das Eras, os
 * erros famosos, a Mesa de Projeto, o Treino, o Sprint, a Torre do Desafio e o
 * Salão, e mostra quanto falta para o próximo nível.
 *
 * Não guarda nada novo. Para voltar ao Diário antigo, tire do index.html a
 * linha deste script e a do diario-vivo.css.
 * =============================================================================
 */
(function () {
  "use strict";
  if (typeof depoisDeRodar !== "function" || typeof abrirModalDiario !== "function") return;
  var V = "?fr=49", P = "imagens/diario/";

  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }
  function semReino() { return typeof montarPoolSprint === "function" && montarPoolSprint().length === 0; }
  function conta(lista) { return Array.isArray(lista) ? lista.length : 0; }

  // cada aventura: nome, foto, quanto já foi feito (de 0 a 1), a frase curta e como entrar
  function aventuras() {
    var e = obterEstadoJogo(), l = [], w = window;
    if (w.oficinaPontes) { var o = (w.oficinaPontes.resumoTudo || w.oficinaPontes.resumo)();
      l.push({ nome: "Oficina das Pontes", foto: "oficina", parte: o.feitos / o.total, frase: o.feitos ? o.feitos + " de " + o.total + " desafios" : o.total + " desafios", abrir: function () { w.oficinaPontes.abrir(); } }); }
    if (w.guildaPeritos) { var casos = w.guildaPeritos.DADOS.casos, feitos = casos.filter(function (c) { return w.guildaPeritos.estrelasDe(c.id) > 0; }).length;
      l.push({ nome: "Guilda dos Peritos", foto: "guilda", parte: feitos / casos.length, frase: feitos ? feitos + " de " + casos.length + " casos" : casos.length + " casos", abrir: function () { w.guildaPeritos.abrir(); } }); }
    if (w.torreEras) { var and = w.torreEras.DADOS.andares, est = w.torreEras.estado().andares, ven = and.filter(function (a) { return est[a.numero] && est[a.numero].vitoria; }).length;
      l.push({ nome: "Torre das Eras", foto: "torre", parte: ven / and.length, frase: ven ? ven + " de " + and.length + " andares" : and.length + " andares", abrir: function () { (w.torreSubir || w.torreEras).abrir(); } }); }
    if (typeof ilhaAmaldicoada !== "undefined") { var er = ilhaAmaldicoada.runasNegras.map(function (r) { return r.id; }), li = er.filter(function (id) { return (e.runasNegrasLidas || []).indexOf(id) >= 0; }).length;
      l.push({ nome: "Erros Famosos", foto: "erros", parte: li / er.length, frase: li ? li + " de " + er.length + " histórias" : er.length + " histórias", abrir: function () { var prox = er.filter(function (id) { return (e.runasNegrasLidas || []).indexOf(id) < 0; })[0] || er[0]; abrirModalRunaNegra(prox); } }); }
    if (w.obrasReino) { var pe = w.obrasReino.obrasDePe(), tot = w.obrasReino.ORDEM.length, so = w.obrasReino.obterEstadoObras(), ob = w.obrasReino.ORDEM.filter(function (id) { return !so[id] || so[id].estado !== "pe"; })[0] || w.obrasReino.ORDEM[0];
      l.push({ nome: "Mesa de Projeto", foto: "obras", parte: pe / tot, frase: pe ? pe + " de " + tot + " obras de pé" : tot + " obras", abrir: function () { w.obrasReino.abrirModalObra(ob); } }); }
    if (w.salaoVitrais) { var bo = conta(e.missoesBossCompletas);
      l.push({ nome: "Salão dos Vitrais", foto: "salao", parte: bo / 7, frase: bo ? bo + " de 7 supremos" : "7 vitrais", abrir: function () { w.salaoVitrais.abrir(); } }); }
    if (w.treinoDoDia) { var hoje = w.treinoDoDia.feitoHoje();
      l.push({ nome: "Treino do Dia", foto: "treino", parte: hoje ? 1 : 0, frase: hoje ? "Feito hoje" : "Falta o de hoje", abrir: function () { w.treinoDoDia.abrir(); } }); }
    if (typeof abrirModalSprint === "function") l.push({ nome: "Sprint Rúnico", foto: "sprint", fechado: semReino(), frase: semReino() ? "Leia um reino inteiro" : e.sprintRecorde ? "Recorde: " + plural(e.sprintRecorde, "acerto", "acertos") : "Contra o relógio", abrir: function () { abrirModalSprint(); } });
    if (typeof abrirModalTorre === "function") l.push({ nome: "Torre do Desafio", foto: "infinita", fechado: semReino(), frase: semReino() ? "Leia um reino inteiro" : e.torreRecorde ? "Recorde: " + plural(e.torreRecorde, "andar", "andares") : "Três vidas, sem fim", abrir: function () { abrirModalTorre(); } });
    return l;
  }

  function placar() {
    var s = criarElemento("section", "dv-aventuras"), g = criarElemento("div", "dv-grade");
    s.appendChild(criarElemento("h3", "font-display", "Suas aventuras"));
    aventuras().forEach(function (a) {
      var b = criarElemento("button", "dv-aventura"), t = criarElemento("span", "dv-texto"), i = document.createElement("img");
      b.type = "button"; b.addEventListener("click", function () { fecharModalDiario(); a.abrir(); });
      i.src = P + a.foto + ".webp" + V; i.alt = ""; i.width = 400; i.height = 225; i.loading = "lazy";
      i.onerror = function () { i.remove(); };
      t.appendChild(criarElemento("b", "", a.nome)); t.appendChild(criarElemento("small", "", a.frase));
      b.appendChild(i); b.appendChild(t);
      if (a.fechado) b.disabled = true;
      if (a.parte != null) { var f = criarElemento("span", "dv-fita"); f.setAttribute("aria-hidden", "true"); f.style.setProperty("--parte", Math.round(100 * Math.min(1, a.parte)) + "%"); b.appendChild(f); if (a.parte >= 1) b.classList.add("dv-feita"); }
      g.appendChild(b);
    });
    s.appendChild(g);
    return s;
  }

  // o nível com a barra até o próximo, no lugar das linhas de texto
  function ficha(linhas) {
    var e = obterEstadoJogo(), n = calcularNivel(e.xp), f = criarElemento("div", "dv-ficha"), piso = NIVEIS[n.indice].min, teto = n.proximoLimite;
    var nome = criarElemento("p", "dv-nivel"); nome.appendChild(criarElemento("strong", "font-display", n.nome)); nome.appendChild(criarElemento("span", "", "Nível " + (n.indice + 1)));
    var barra = criarElemento("span", "dv-barra"); barra.setAttribute("aria-hidden", "true"); barra.style.setProperty("--parte", (teto ? Math.round(100 * (e.xp - piso) / (teto - piso)) : 100) + "%");
    f.appendChild(nome); f.appendChild(barra);
    f.appendChild(criarElemento("p", "dv-falta", numeroBR(e.xp) + " de Poder Rúnico" + (teto ? ", faltam " + numeroBR(teto - e.xp) + " para o próximo nível" : ", o nível mais alto")));
    var dias = e.streakDias || 0, extra = plural(dias, "dia seguido", "dias seguidos") + " (recorde: " + (e.streakRecorde || 0) + ") · " + conta(e.conquistas) + " de " + CONQUISTAS_DEFINICOES.length + " selos";
    f.appendChild(criarElemento("p", "dv-falta", extra));
    linhas.forEach(function (p) { p.remove(); });
    return f;
  }

  function arrumar() {
    var painel = document.querySelector("#modal-diario-overlay .painel-leitura");
    if (!painel || painel.querySelector(".dv-pagina")) return;
    var esq = criarElemento("div", "dv-pagina dv-esquerda"), dir = criarElemento("div", "dv-pagina dv-direita");
    var filhos = Array.prototype.slice.call(painel.children), achou = false, linhas = [];
    var miolo = filhos.filter(function (n) { if (achou) return true; if (n.classList.contains("divisor-rune")) { achou = true; return true; } return false; });
    if (!miolo.length) return;
    painel.insertBefore(esq, miolo[0]); painel.insertBefore(dir, miolo[0]);
    var naDireita = false, losango = false, passo = painel.querySelector("#botao-proximo-passo"), caixa = passo && passo.closest(".js-caixa");
    miolo.forEach(function (n) {
      if (n.classList.contains("divisor-rune")) { n.remove(); return; }
      if (n.classList.contains("divisor-losango")) { losango = true; n.remove(); return; }
      if (n.tagName === "P" && !losango) { linhas.push(n); return; }
      if (n.tagName === "H3" && /favoritas/i.test(n.textContent)) naDireita = true;
      (naDireita || n === caixa ? dir : esq).appendChild(n);
    });
    esq.insertBefore(ficha(linhas), esq.firstChild);
    dir.insertBefore(placar(), dir.firstChild);
    var largo = !window.matchMedia || matchMedia("(min-width: 960px)").matches, codigo = dir.lastElementChild;
    if (largo && codigo && /Código do Aprendiz/.test(codigo.textContent)) esq.appendChild(codigo); // as duas páginas terminam juntas
    if (caixa) { caixa.classList.add("dv-passo"); var onde = largo ? dir : esq; onde.insertBefore(caixa, onde.firstChild); }
    painel.classList.add("dv-livro");
    painel.scrollTop = 0;
  }
  depoisDeRodar("abrirModalDiario", function () { try { arrumar(); } catch (erro) { if (window.console) console.warn("diario-vivo:", erro); } });
  window.diarioVivo = { aventuras: aventuras, arrumar: arrumar };
})();
