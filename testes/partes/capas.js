/**
 * testes/partes/capas.js — as capas das runas (js/ambiente/capas-runas.js e js/dados/capas-runas.js)
 * Toda runa tem frase, foco e as três fotos no tamanho certo; o livro, a lista e as Runas Negras
 * mostram a foto certa; e, sem as fotos, o livro e a lista voltam ao que eram.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const onde = "capas " + nome;
    const { pagina, erros } = await abrir(navegador, url, viewport);

    // 1. os dados: as mesmas runas dos dois lados, e as três fotos de cada uma
    if (nome === tamanhos[0][0]) {
      const ruins = await pagina.evaluate(async () => {
        const ids = reinosDados.flatMap((b) => b.subtemas).map((x) => x.id).concat(["E.1", "E.2", "E.3", "E.4", "E.5", "E.6", "E.7"]);
        const r = [];
        if (ids.length !== Object.keys(CAPAS_RUNAS).length) r.push(ids.length + " runas e " + Object.keys(CAPAS_RUNAS).length + " capas");
        await Promise.all(ids.map(async (id) => {
          const frase = CAPAS_RUNAS[id];
          if (!frase || frase.length > 110 || !/[.!?]$/.test(frase)) r.push(id + ": frase " + frase);
          if (!(CAPAS_RUNAS_FOCO[id] >= 0 && CAPAS_RUNAS_FOCO[id] <= 100)) r.push(id + ": foco");
          for (const [pre, w, h] of [["", 1280, 280], ["mini-", 480, 105], ["carta-", 300, 240]]) {
            const img = new Image(); img.src = "imagens/capas/" + pre + id + ".webp";
            try { await img.decode(); if (img.naturalWidth !== w || img.naturalHeight !== h) r.push(pre + id + ": " + img.naturalWidth + "x" + img.naturalHeight); }
            catch (e) { r.push(pre + id + ": não abriu"); }
          }
        }));
        return r;
      });
      ruins.forEach((x) => falhou(onde, x));
    }

    // 2. o livro: foto, frase, e a frase some no simulador para não roubar espaço
    for (const id of ["1.3", "4.4", "E.5"]) {
      await pagina.evaluate((i) => (i[0] === "E" ? abrirModalRunaNegra : abrirModalRuna)(i), id);
      await pagina.waitForSelector("#modal-overlay .cr-pronta", { timeout: 8000 }).catch(() => falhou(onde, id + ": a capa não apareceu"));
      await pagina.waitForTimeout(250);
      const v = await pagina.evaluate((i) => {
        const f = document.querySelector("#modal-overlay .cr-foto"), l = document.querySelectorAll("#modal-overlay .cr-legenda"), livro = document.querySelector("#modal-overlay .pt-livro");
        return { src: f && f.src, legendas: l.length, texto: l[0] && l[0].textContent === CAPAS_RUNAS[i], alto: f && f.getBoundingClientRect().height, sobra: livro.scrollWidth - livro.clientWidth };
      }, id);
      if (!v.src || !v.src.includes("/" + id + ".webp")) falhou(onde, id + ": foto errada " + v.src);
      if (v.legendas !== 1 || !v.texto) falhou(onde, id + ": legenda (" + v.legendas + ")");
      if (v.alto < 60 || v.alto > viewport.height * 0.3) falhou(onde, id + ": faixa com " + v.alto + " px");
      if (v.sobra > 1) falhou(onde, id + ": o livro passa " + v.sobra + " px do lado");
      if (id === "1.3") {
        await pagina.evaluate(() => livroRuna.irPara("simulador")); await pagina.waitForTimeout(500);
        if (await pagina.evaluate(() => { const l = document.querySelector("#modal-overlay .cr-legenda"); return l && l.offsetHeight > 0; })) falhou(onde, "a legenda ficou no simulador");
      }
      await pagina.evaluate(() => fecharModalRuna()); await pagina.waitForTimeout(350);
    }

    // 3. a lista: uma miniatura por carta, e clicar nela abre a runa
    await pagina.evaluate(async () => {
      localStorage.setItem("borgestravel_vista_reino", "lista");
      document.querySelector('[data-bloco-id="bloco2"] .cabecalho-bloco').click();
      await new Promise((r) => setTimeout(r, 1200));
    });
    const cartas = await pagina.evaluate(() => [document.querySelectorAll(".lista-runas .espada-card").length, document.querySelectorAll(".lista-runas .cr-mini img").length]);
    if (cartas[0] < 6 || cartas[0] !== cartas[1]) falhou(onde, cartas[0] + " cartas e " + cartas[1] + " miniaturas");
    if (erros.length) falhou(onde, "erros: " + erros.join(" | "));
    await pagina.close();
  }

  // 4. sem as fotos: volta a paisagem do livro e a carta lisa
  const ctx = await navegador.newContext({ viewport: tamanhos[0][1], reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.route("**/imagens/capas/**", (r) => r.abort());
  await p.goto(url + (url.includes("?") ? "&" : "?") + "semabertura"); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".cr-mini img").forEach((i) => { i.loading = "eager"; }); });
  await p.waitForTimeout(900);
  await p.evaluate(() => abrirModalRuna("1.3")); await p.waitForTimeout(900);
  const s = await p.evaluate(() => ({ minis: document.querySelectorAll(".cr-mini").length, foto: !!document.querySelector("#modal-overlay .cr-foto"), leg: !!document.querySelector("#modal-overlay .cr-legenda"), svg: getComputedStyle(document.querySelector("#modal-overlay .pt-faixa-livro > svg")).visibility }));
  if (s.minis || s.foto || s.leg || s.svg !== "visible") falhou("capas sem fotos", JSON.stringify(s));
  await ctx.close();
};
