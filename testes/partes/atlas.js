/**
 * testes/partes/atlas.js — o Atlas das Maravilhas com a estante de maquetes:
 * as 32 obras têm foto (pequena e grande) e ficha certa; a estante, a obra do dia,
 * a troca de obra no mesmo lugar e o "voltar" funcionam; a ficha fica à vista nos
 * três tamanhos; com as fotos bloqueadas, o texto e os botões continuam.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou }) {
  for (const [nome, viewport] of tamanhos) for (const semFotos of [false, true]) {
    const ctx = await navegador.newContext({ viewport, reducedMotion: "reduce" }), pagina = await ctx.newPage(), erros = [];
    const progresso = require("../progresso-veterano.json"), hoje = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
    await pagina.addInitScript((v) => { if (!localStorage.length) for (const k in v) localStorage.setItem(k, v[k]); }, Object.assign({}, progresso, {
      borgestravel_arauto: JSON.stringify({ ultimaVisita: hoje, ultimoArauto: hoje }),
      borgestravel_bau: JSON.stringify({ abertos: ["bloco0", "bloco1", "bloco2", "bloco3", "bloco4", "bloco5", "bloco6"] }) }));
    pagina.on("pageerror", (e) => erros.push("erro de script: " + e.message));
    pagina.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(url)) erros.push(r.status() + " " + r.url().replace(url, "")); });
    if (semFotos) await pagina.route(/imagens\/atlas\/obras\//, (r) => r.abort());
    await pagina.goto(url + "?semabertura", { waitUntil: "load" }); await pagina.waitForTimeout(800);
    const achados = await pagina.evaluate(async (sem) => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms)), q = (s, d = document) => d.querySelector(s), qs = (s, d = document) => [...d.querySelectorAll(s)], p = [];
      const ate = async (f, ms = 7000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) { /* ainda não */ } await espera(30); } return false; };
      const carregou = (i) => !!i && i.complete && i.naturalWidth > 0;
      const aVista = (e) => { const r = e.getBoundingClientRect(), m = q(".atlas-painel").getBoundingClientRect(); return r.height > 0 && r.top < Math.min(innerHeight, m.bottom) - 60 && r.bottom > m.top + 60 && r.left >= m.left - 1 && r.right <= m.right + 1; };
      abrirAtlas();
      const minis = () => qs(".atlas-mini");
      minis().forEach((m) => qs("img", m).forEach((i) => { i.loading = "eager"; }));
      if (minis().length !== 32) p.push("estante do mundo com " + minis().length + " obras");
      const ids = minis().map((m) => m.dataset.obra);
      if (new Set(ids).size !== ids.length) p.push("obra repetida na estante");
      if (!sem && !(await ate(() => minis().every((m) => carregou(q("img", m)))))) p.push("miniatura sem foto: " + minis().filter((m) => !carregou(q("img", m))).map((m) => m.dataset.obra));
      if (sem && !(await ate(() => minis().every((m) => q(".sem-foto", m) && q(".atlas-mini-nome", m).textContent)))) p.push("sem fotos: a estante perdeu os nomes");
      // a obra do dia leva à ficha dela
      const dia = q(".atlas-dia-cartao"), doDia = dia && dia.dataset.obra;
      if (!dia) p.push("sem obra do dia"); else { dia.click(); if (!q('.atlas-obra[data-obra="' + doDia + '"]:not([hidden])')) p.push("a obra do dia não abriu " + doDia); }
      // cada maquete da estante abre a sua ficha, com foto grande, texto e botão, e o ponto certo aceso no mapa
      for (const id of ids) {
        q('.atlas-aba[data-vista="mundo"]').click();
        q('.atlas-mini[data-obra="' + id + '"]').click();
        const fichas = qs(".atlas-obra:not([hidden])");
        if (fichas.length !== 1 || fichas[0].dataset.obra !== id) { p.push(id + ": abriu a ficha errada"); continue; }
        const f = fichas[0], foto = q("img", f); if (foto) foto.loading = "eager";
        if (!sem && !(await ate(() => carregou(q("img", f)) && q("img", f).alt.startsWith("Maquete: ")))) p.push(id + ": sem foto grande");
        if (sem && !(await ate(() => q(".atlas-obra-foto.sem-foto", f)))) p.push(id + ": a moldura vazia ficou");
        if (!q("h3", f).textContent || !q(".atlas-obra-frase", f).textContent || !q(".atlas-ler", f)) p.push(id + ": ficha incompleta");
        if (qs(".atlas-ponto.ativo").length !== 1) p.push(id + ": o ponto não acendeu no mapa");
        if (!(await ate(() => aVista(f), 2500))) p.push(id + ": a ficha ficou fora da janela"); // a janela desce devagar até a ficha
      }
      // lugar com quatro obras: as miniaturas trocam a ficha
      q('.atlas-aba[data-vista="europa"]').click(); q('.atlas-ponto[data-lugar="roma"]').click();
      const trocas = qs(".atlas-troca-botao"); if (trocas.length !== 4) p.push("Roma com " + trocas.length + " obras");
      trocas.forEach((b) => { b.click(); const a = qs(".atlas-obra:not([hidden])"); if (a.length !== 1 || a[0].dataset.obra !== b.dataset.obra || qs('.atlas-troca-botao[aria-pressed="true"]').length !== 1) p.push("Roma: não trocou para " + b.dataset.obra); });
      q(".atlas-voltar").click(); if (!q(".atlas-estante") || q(".atlas-obra")) p.push("voltar não trouxe a estante");
      // a lista escrita continua levando à ficha
      q(".atlas-todas").open = true; q('.atlas-item[data-obra="suez"]').click(); if (!q('.atlas-obra[data-obra="suez"]:not([hidden])')) p.push("a lista não abriu Suez");
      const painel = q(".atlas-painel"), mapa = q(".atlas-mapa").getBoundingClientRect();
      if (painel.scrollWidth > painel.clientWidth + 1) p.push("a janela passa do lado");
      if (innerWidth >= 960) { const f = q(".atlas-ficha").getBoundingClientRect(); if (f.left < mapa.right) p.push("a ficha não está ao lado do mapa"); if (mapa.width < 520) p.push("mapa pequeno: " + Math.round(mapa.width)); }
      // o botão da ficha abre a runa certa e fecha o Atlas
      q('.atlas-aba[data-vista="americas"]').click(); q('.atlas-ponto[data-lugar="cristo"]').click(); q(".atlas-obra:not([hidden]) .atlas-ler").click(); await espera(300);
      if (q("#modal-atlas-overlay")) p.push("o Atlas não fechou ao abrir a runa"); if (!q("#modal-overlay .painel-leitura")) p.push("a runa do Cristo não abriu");
      // da runa para o Atlas
      const ver = q("#modal-overlay .atlas-ver-no-mapa button"); if (!ver) p.push("a runa não leva ao Atlas"); else { ver.click(); if (qs(".atlas-obra").length < 2) p.push("a runa 0.6 deveria trazer as obras dela"); }
      return p;
    }, semFotos).catch((e) => ["parou: " + e.message.split("\n")[0]]);
    achados.concat(erros).forEach((x) => falhou("atlas " + nome + (semFotos ? " (bloqueadas)" : ""), x));
    await ctx.close();
  }
};
