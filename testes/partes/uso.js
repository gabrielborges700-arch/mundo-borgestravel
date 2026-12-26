/**
 * uso.js (testes) — "Onde usar esta runa" e o botão da próxima runa
 * Confere: as 57 runas têm lugar que existe, com foto; cada cartão leva mesmo ao lugar; o botão anda na trilha.
 */
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const onde = "uso " + nome;
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const espera = (ms) => pagina.waitForTimeout(ms);
    const desafio = () => pagina.evaluate(() => { const a = [...document.querySelectorAll("#modal-overlay .livro-aba")].pop(); a.click(); });

    const tabela = await pagina.evaluate(() => {
      const ids = reinosDados.flatMap((b) => b.subtemas.map((s) => s.id)), ruins = [];
      ids.forEach((id) => {
        if (!(ONDE_USAR[id] || []).length) ruins.push(id + " sem lugar");
        (ONDE_USAR[id] || []).forEach((u) => { const l = ondeUsar.lugar(u[0]); if (!l || !l.nome || !l.foto) ruins.push(id + " " + u[0]); });
      });
      Object.keys(ONDE_USAR).forEach((id) => { if (!ids.includes(id)) ruins.push(id + " não existe"); });
      return { total: ids.length, ruins, chaves: [...new Set(Object.values(ONDE_USAR).flat().map((u) => u[0]))] };
    });
    if (tabela.total !== 57 || tabela.ruins.length) falhou(onde, "tabela de lugares: " + JSON.stringify(tabela.ruins));

    // todas as fotos abrem
    const fotos = await pagina.evaluate(async (cs) => (await Promise.all([...new Set(cs.map((c) => ondeUsar.lugar(c).foto))].map(async (f) => { const i = new Image(); i.src = f; try { await i.decode(); return i.naturalWidth >= 300 ? "" : f + " pequena"; } catch (e) { return f + " não abriu"; } }))).filter(Boolean), tabela.chaves);
    fotos.forEach((f) => falhou(onde, f));

    // cada lugar abre a janela certa e a runa se fecha (um de cada tipo; a tabela acima já conferiu todos)
    const umDeCada = tabela.chaves.filter((c, i, l) => l.findIndex((x) => x.split(":")[0] === c.split(":")[0]) === i).concat("andar:7");
    for (const chave of umDeCada) {
      const r = await pagina.evaluate(async (c) => {
        const id = Object.keys(ONDE_USAR).find((k) => ONDE_USAR[k].some((u) => u[0] === c));
        abrirModalRuna(id);
        await new Promise((q) => setTimeout(q, 60));
        [...document.querySelectorAll("#modal-overlay .livro-aba")].pop().click();
        const b = document.querySelector('.uso-carta[data-uso="' + c + '"]');
        if (!b || !b.getClientRects().length) return id + ": cartão fora da página do desafio";
        b.click();
        await new Promise((q) => setTimeout(q, 250));
        if (document.querySelector("#modal-overlay")) return id + ": a runa não fechou";
        return "";
      }, chave);
      if (r) falhou(onde, chave + ": " + r);
      await espera(350);
      const topo = await pagina.evaluate(() => {
        const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
        let n = e; while (n && n.parentElement && n.parentElement !== document.body) n = n.parentElement;
        return n ? (n.id || "") + "." + String(n.className) : "";
      });
      const certo = { ponte: /of-|oficina/, torre: /of-|oficina/, bancada: /of-|oficina/, obra: /obra|ob-/, caso: /pc-|guilda|pericia/, andar: /te-|te8|torre|ts-/, treino: /tr|treino/, salao: /sv|salao/ }[chave.split(":")[0]];
      if (!certo.test(topo)) falhou(onde, chave + " abriu outra coisa: " + topo);
      // página nova é o jeito mais seguro de fechar qualquer janela
      await pagina.reload(); await espera(250);
    }

    // próxima runa: anda na trilha, atravessa de reino e para no fim
    await pagina.evaluate(() => abrirModalRuna("0.9")); await espera(200); await desafio(); await espera(200);
    const visivel = () => pagina.evaluate(() => { const b = document.querySelector(".uso-proxima"), f = document.querySelector(".livro-proxima"); return { b: !!(b && b.getClientRects().length), f: !!(f && f.getClientRects().length), t: b ? b.textContent : "" }; });
    let v = await visivel();
    if (!v.b || v.f || v.t !== "Runa 1.1 ›") falhou(onde, "botão da próxima runa na 0.9: " + JSON.stringify(v));
    await pagina.click(".uso-proxima"); await espera(600);
    if (!(await pagina.evaluate(() => /Alvenaria|1\.1|Tijolo/i.test(document.querySelector("#modal-overlay .painel-leitura").textContent)))) falhou(onde, "a 0.9 não levou à 1.1");
    v = await visivel();
    if (v.b || !v.f) falhou(onde, "na primeira página o botão devia ser o do livro: " + JSON.stringify(v));
    await pagina.evaluate(() => { fecharModalRuna(); abrirModalRuna("6.9"); }); await espera(300); await desafio(); await espera(200);
    v = await visivel();
    if (v.b || !v.f) falhou(onde, "a última runa devia mostrar Fim: " + JSON.stringify(v));
    // cartões e botão cabem na página
    await espera(700);
    const fora = await pagina.evaluate(() => { const p = document.querySelector("#modal-overlay .painel-leitura").getBoundingClientRect(); return [...document.querySelectorAll(".uso-carta, .uso-texto > *")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < p.left || r.right > p.right || e.scrollWidth > e.clientWidth + 1; }).map((e) => e.className); });
    if (fora.length) falhou(onde, "não cabe na página: " + fora.join(", "));
    if (erros.length) falhou(onde, "erros: " + erros.slice(0, 3).join(" | "));
    await pagina.close();
  }
};
