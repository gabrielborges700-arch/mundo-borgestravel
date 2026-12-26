/**
 * testes/partes/provas.js — o Sprint Rúnico e a Torre do Desafio em cena (js/expansoes/provas-vivas.js)
 * Em cada tamanho de tela: acerto soma, erro mostra a resposta certa e o porquê com o relógio
 * parado, prêmio uma vez por dia, recorde, runas para reler, todas as perguntas cabendo na
 * tela, Esc no meio; e as perguntas simples, que voltam se uma imagem não carregar.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  // libera o banco inteiro (as 7 lutas vencidas) e zera prêmio e recorde
  const preparar = (pagina) => pagina.evaluate(() => {
    const e = obterEstadoJogo(); e.missoesCompletas = reinosDados.map((b) => b.id); e.missoesBossCompletas = e.missoesCompletas.slice();
    e.sprintUltimoDia = e.torreUltimoDia = null; e.sprintRecorde = e.torreRecorde = 0; salvarEstadoJogo(e);
    // o segundo do Sprint passa em 40 ms, só no teste
    const velho = window.setInterval; window.setInterval = (f, ms, ...r) => velho(f, ms === 1000 ? 40 : ms, ...r);
  });
  const est = (pagina) => pagina.evaluate(() => { const e = obterEstadoJogo(); return { xp: e.xp, sr: e.sprintRecorde, tr: e.torreRecorde }; });
  const responder = (pagina, certo) => pagina.evaluate((ok) => {
    const t = document.querySelector(".pv-mesa .js-enunciado").textContent, p = montarPoolSprint().find((x) => x.pergunta === t);
    [...document.querySelectorAll(".pv-mesa .js-escolha-pergunta")].find((b) => (+b.dataset.i === p.correta) === ok).click();
    const e = document.querySelector(".pv-explica"); return e ? { certa: e.querySelector(".pv-certa").textContent === p.opcoes[p.correta], porque: (e.querySelector(".pv-porque") || {}).textContent || "" } : null;
  }, certo);
  const cabe = (pagina) => pagina.evaluate(() => {
    const p = document.querySelector(".pv-jogando"), r = []; if (p.scrollWidth > p.clientWidth + 1) r.push("passa na largura");
    document.querySelectorAll(".pv-hud > *, .pv-mesa button, .js-botao-fechar, .pv-cena canvas").forEach((e) => { const q = e.getBoundingClientRect(); if (q.width && (q.left < -1 || q.right > innerWidth + 1)) r.push(e.className + " passa do lado"); });
    const b = [...document.querySelectorAll(".pv-mesa button")].pop().getBoundingClientRect(); if (b.bottom > innerHeight + 1) r.push("o último botão fica fora da tela (" + Math.round(b.bottom - innerHeight) + ")");
    return r;
  });
  const desenhou = (pagina) => pagina.evaluate(() => { const c = document.querySelector(".pv-cena canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let v = new Set(); for (let i = 0; i < d.length; i += 4001 * 4) v.add(d[i] + "," + d[i + 1] + "," + d[i + 2]); return v.size; });

  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport), diz = (t) => falhou("provas " + nome, t);
    await preparar(pagina); let antes = await est(pagina);
    // ---------- Sprint ----------
    await pagina.evaluate(() => abrirModalSprint()); await pagina.click("#comecar-sprint"); await pagina.waitForSelector(".pv-sprint .js-escolha-pergunta");
    for (let i = 0; i < 4; i++) await responder(pagina, true);
    const x = await responder(pagina, false);
    if (!x || !x.certa || x.porque.length < 20) diz("Sprint: o erro não mostrou a resposta certa e o porquê");
    const t1 = await pagina.textContent("#sprint-timer"); await pagina.waitForTimeout(400); const t2 = await pagina.textContent("#sprint-timer");
    if (t1 !== t2) diz("Sprint: o relógio andou durante a leitura");
    if ((await desenhou(pagina)) < 20) diz("Sprint: a cena não foi desenhada");
    if (!/4 \/ 5/.test(await pagina.textContent("#sprint-placar"))) diz("Sprint: placar errado");
    await pagina.click(".pv-seguir"); await pagina.waitForSelector("#repetir-sprint", { timeout: 15000 });
    let d = await est(pagina);
    if (d.xp - antes.xp !== 8 || d.sr !== 4) diz("Sprint: 4 acertos deram " + (d.xp - antes.xp) + " de Poder e recorde " + d.sr);
    if (!(await pagina.$(".pv-reler button"))) diz("Sprint: não ofereceu a runa do erro");
    if (!/32 m/.test(await pagina.textContent(".pv-mesa"))) diz("Sprint: faltou o tamanho da ponte");
    (await cabe(pagina)).filter((t) => !/último/.test(t)).forEach((t) => diz("fim do Sprint: " + t));
    // de novo no mesmo dia: sem prêmio; Esc no meio para o relógio
    antes = d; await pagina.click("#repetir-sprint"); await pagina.waitForSelector(".pv-sprint .js-escolha-pergunta"); await responder(pagina, true);
    await pagina.waitForSelector("#repetir-sprint", { timeout: 15000 }); d = await est(pagina);
    if (d.xp !== antes.xp || d.sr !== 4) diz("Sprint repetido no dia pagou de novo ou baixou o recorde");
    await pagina.click("#repetir-sprint"); await pagina.keyboard.press("Escape");
    if (await pagina.evaluate(() => !!document.querySelector("#modal-sprint-overlay") || sprintTimerId !== null)) diz("Sprint: Esc não fechou ou deixou o relógio correndo");
    // ---------- Torre ----------
    antes = await est(pagina); await pagina.evaluate(() => abrirModalTorre()); await pagina.click("#comecar-torre"); await pagina.waitForSelector(".pv-torre .js-escolha-pergunta");
    const total = await pagina.evaluate(() => montarPoolSprint().length); let ruins = new Set();
    for (let i = 0; i < total; i++) { // o banco inteiro, com o porquê por cima da pergunta seguinte
      (await cabe(pagina)).forEach((t) => ruins.add(t));
      await responder(pagina, true);
    }
    ruins.forEach((t) => diz("Torre: " + t));
    if (!new RegExp("Andar " + total + " · " + total * 3 + " m").test(await pagina.textContent("#torre-andar"))) diz("Torre: andar errado");
    for (let i = 1; i <= 3; i++) {
      const y = await responder(pagina, false); if (!y || !y.certa || y.porque.length < 20) diz("Torre: erro " + i + " sem a resposta certa e o porquê");
      (await cabe(pagina)).forEach((t) => diz("Torre, erro " + i + ": " + t)); await pagina.waitForTimeout(250);
      if ((await desenhou(pagina)) < 20) diz("Torre: a cena não foi desenhada");
      await pagina.click(".pv-seguir");
    }
    d = await est(pagina); if (d.xp - antes.xp !== Math.min(30, total) || d.tr !== total) diz("Torre: prêmio " + (d.xp - antes.xp) + " e recorde " + d.tr + " para " + total + " andares");
    const runa = await pagina.$(".pv-reler button"); if (!runa || !/^\d\.\d+ — \S/.test(await runa.textContent())) diz("Torre: não ofereceu a runa do erro");
    else { await runa.click(); await pagina.waitForSelector("#modal-overlay .painel-leitura"); if (await pagina.$("#modal-torre-overlay")) diz("Torre: ficou aberta por trás da runa"); await pagina.evaluate(() => fecharModalRuna()); }
    erros.forEach((t) => diz(t)); await pagina.close();
  }
  // sem as imagens, as perguntas simples continuam valendo
  {
    const { pagina } = await abrir(navegador, url, tamanhos[0][1]); await pagina.route("**/imagens/provas/**", (r) => r.abort()); await preparar(pagina);
    for (const [abre, botao, caixa] of [["abrirModalSprint", "#comecar-sprint", "#sprint-pergunta"], ["abrirModalTorre", "#comecar-torre", "#torre-pergunta"]]) {
      await pagina.evaluate((a) => window[a](), abre); await pagina.click(botao); await pagina.waitForSelector(caixa + " .js-escolha-pergunta").catch(() => falhou("provas", "sem as imagens, " + abre + " não mostrou perguntas"));
      if (await pagina.$(".pv-cena")) falhou("provas", "sem as imagens, a cena abriu mesmo assim"); await pagina.keyboard.press("Escape");
    }
    await pagina.close();
  }
};
