/**
 * testes/partes/duelo.js — os Julgamentos em forma de luta (js/desafios/duelo.js)
 * Os porquês contra as perguntas e as runas; em cada tamanho de tela: vencer, perder,
 * prêmio só na primeira vitória, sair no meio com Esc, jogar só com o teclado, nada passando
 * da tela; e a janela antiga em lista, que volta se o duelo não estiver carregado.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  {
    const { pagina, erros } = await abrir(navegador, url, tamanhos[0][1]);
    const e = await pagina.evaluate(() => {
      const e = [];
      reinosDados.forEach((b) => {
        const n = missoesPorBloco[b.id].length + missoesBossPorBloco[b.id].length, q = DUELO_PORQUES[b.id] || [];
        if (q.length !== n) e.push(b.id + " tem " + q.length + " porquês para " + n + " perguntas");
        q.forEach((x, i) => { if (!b.subtemas.some((s) => s.id === x.runa)) e.push(b.id + ", pergunta " + (i + 1) + ": a runa " + x.runa + " não é deste reino"); });
        if (!VILOES_CHEFOES[b.id]) e.push(b.id + " sem adversário");
      });
      return e;
    });
    e.forEach((t) => falhou("duelo", t));
    // sem o duelo, a janela em lista continua valendo o mesmo selo
    const lista = await pagina.evaluate(() => {
      const guarda = window.dueloReino; window.dueloReino = null; abrirModalMissao("bloco0");
      const grupos = document.querySelectorAll("#lista-perguntas-missao .js-coluna-opcoes");
      missoesPorBloco.bloco0.forEach((p, i) => [...grupos[i].children].find((x) => x.textContent === p.opcoes[p.correta]).click());
      const b = document.querySelector("#confirmar-missao"); if (b) b.click(); const t = (document.querySelector("#resultado-missao") || {}).textContent || ""; fecharModalMissao(); window.dueloReino = guarda; return { t, venceu: obterEstadoJogo().missoesCompletas.includes("bloco0") };
    });
    if (!/3\/3/.test(lista.t) || !lista.venceu) falhou("duelo", "a janela em lista (reserva) não registrou a vitória: " + lista.t.trim().slice(0, 80));
    erros.forEach((x) => falhou("duelo", x)); await pagina.close();
  }
  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const diz = (t) => falhou("duelo no " + nome, t), est = () => pagina.evaluate(() => { const e = obterEstadoJogo(); return { xp: e.xp, m: e.missoesCompletas.slice(), b: e.missoesBossCompletas.slice() }; });
    const abrirLuta = (sup, b) => pagina.evaluate(([s, b]) => (s ? abrirModalMissaoBoss : abrirModalMissao)(b), [sup, b]);
    const responder = async (certo) => {
      await pagina.evaluate((ok) => { const d = dueloReino.estado(), c = d.perguntas[d.vez].correta; [...document.querySelectorAll(".du-opcao")].find((b) => (+b.dataset.i === c) === ok).click(); }, certo);
      if (!(await pagina.evaluate(() => document.querySelector(".du-porque span").textContent.length > 20))) diz("resposta sem o porquê");
    };
    const seguir = () => pagina.evaluate(() => document.querySelector(".du-cena .du-seguir").click());
    const cabe = async (onde) => { const p = await pagina.evaluate(() => { const L = innerWidth, A = innerHeight, r = []; document.querySelectorAll(".du-mesa, .du-placa, .du-x, .du-opcao, .du-seguir, .du-lado").forEach((e) => { const q = e.getBoundingClientRect(); if (q.width && (q.left < -1 || q.right > L + 1)) r.push(e.className); }); const m = document.querySelector(".du-mesa"); if (m && m.offsetHeight && (Math.abs(m.getBoundingClientRect().bottom - A) > 2)) r.push("a mesa não encosta embaixo"); if (m && m.scrollHeight > m.clientHeight + 2) r.push("a mesa precisa rolar"); return r; }); if (p.length) diz(onde + ": " + p.join(", ")); };
    // vence os 7 reinos, conferindo se todas as perguntas cabem na tela
    for (const b of await pagina.evaluate(() => reinosDados.map((x) => x.id))) for (const sup of [false, true]) {
      const antes = await est(); await abrirLuta(sup, b); await pagina.waitForSelector(".du-cena .du-seguir"); await cabe(b + ", começo"); await seguir();
      const n = await pagina.evaluate(() => dueloReino.estado().perguntas.length);
      for (let i = 0; i < n; i++) { await cabe(b + ", pergunta " + (i + 1)); await responder(!(sup && i === 1)); await cabe(b + ", porquê " + (i + 1)); await seguir(); }
      const d = await est(), ok = (sup ? d.b : d.m).includes(b);
      if (!ok) diz("venceu " + b + (sup ? " (supremo)" : "") + " e o selo não ficou salvo");
      if (d.xp <= antes.xp) diz("vitória em " + b + " sem Poder Rúnico");
      if (sup && !(await pagina.$(".du-reler"))) diz("errou uma e não ofereceu a runa para reler");
      await pagina.evaluate(() => dueloReino.estado().cfg.fechar()); await pagina.waitForFunction(() => !dueloReino.estado());
    }
    // lutar de novo não paga outra vez; perder não tira nada
    let a = await est(); await abrirLuta(false, "bloco1"); await seguir(); for (let i = 0; i < 3; i++) { await responder(true); await seguir(); } let d = await est(); if (d.xp !== a.xp) diz("a segunda vitória pagou Poder Rúnico de novo");
    await pagina.evaluate(() => dueloReino.estado().cfg.fechar()); await pagina.waitForFunction(() => !dueloReino.estado());
    a = await est(); await abrirLuta(true, "bloco2"); await seguir(); for (let i = 0; i < 2; i++) { await responder(false); await seguir(); }
    if (!/0\/5/.test(await pagina.textContent("#resultado-missao-boss"))) diz("dois erros não encerraram a luta"); d = await est(); if (d.b.length !== a.b.length || d.xp < a.xp) diz("perder mexeu no que já estava ganho");
    // só com o teclado, e Esc no meio
    await pagina.evaluate(() => dueloReino.estado().cfg.fechar()); await pagina.waitForFunction(() => !dueloReino.estado());
    await abrirLuta(false, "bloco3"); await pagina.evaluate(() => document.querySelector(".du-seguir").focus()); await pagina.keyboard.press("Enter"); await pagina.keyboard.press("2");
    if (!(await pagina.evaluate(() => dueloReino.estado().respondida))) diz("a tecla 2 não respondeu"); await pagina.keyboard.press("Enter"); if ((await pagina.evaluate(() => dueloReino.estado().vez)) !== 1) diz("Enter não passou para a próxima pergunta");
    await pagina.keyboard.press("Escape"); await pagina.waitForTimeout(200); if (await pagina.$(".du-cena")) diz("Esc não fechou o duelo"); if (await pagina.$(".ex-menu")) diz("Esc abriu o menu por cima"); if (await pagina.evaluate(() => document.body.classList.contains("du-aberta"))) diz("a página ficou travada depois de sair");
    erros.forEach((x) => diz(x)); await pagina.close();
  }
};
