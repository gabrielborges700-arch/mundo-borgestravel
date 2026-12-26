/**
 * testes/partes/primeira.js — a primeira ponte (js/expansoes/primeira-ponte.js)
 * Quem chega novo passa pela história inteira com o dedo e cai na visita guiada; quem pula, quem já
 * tem progresso e quem volta não a veem de novo; e, sem o arquivo, o jogo abre como antes.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou }) {
  for (const [nome, viewport] of tamanhos) {
    const onde = "primeira ponte no " + nome, diz = (t) => falhou(onde, t);
    async function nova(guardado, opcoes, rota) {
      const ctx = await navegador.newContext(Object.assign({ viewport }, opcoes)), p = await ctx.newPage();
      p.on("pageerror", (e) => diz("erro de script: " + e.message));
      if (guardado) await p.addInitScript((g) => { if (!sessionStorage.getItem("posto")) { sessionStorage.setItem("posto", "1"); Object.keys(g).forEach((k) => localStorage.setItem(k, g[k])); } }, guardado);
      if (rota) await p.route(rota, (r) => r.abort());
      await p.goto(url, { waitUntil: "load" });
      return p;
    }
    const entrar = async (p) => { await p.waitForSelector(".ex-abertura-botao"); await p.evaluate(() => document.querySelector(".ex-abertura-botao").click()); };
    const pronta = (p) => p.waitForFunction(() => document.querySelector(".of-historia .of-agir") && oficinaPontes.estado().cam && !document.querySelector(".of-carregando"), null, { timeout: 20000 });
    const etapa = (p, e) => p.waitForFunction((e) => primeiraPonte.etapa() === e, e, { timeout: 30000 });

    for (const calmo of [false, true]) {
      const p = await nova(null, calmo ? { reducedMotion: "reduce" } : {});
      try {
        await entrar(p); await pronta(p); await p.waitForTimeout(400);
        const tela = await p.evaluate(() => {
          const r = [], v = (s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length);
          if (v(".of-historia .of-materiais") || v(".of-historia .of-ferramentas") || v(".of-historia .of-custo")) r.push("ferramentas da Oficina à vista");
          document.querySelectorAll(".of-historia .of-mesa, .of-historia .of-agir, .of-historia .of-pular").forEach((e) => { const b = e.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth || b.bottom > innerHeight) r.push(e.className + " sai da tela"); });
          return r;
        });
        tela.forEach(diz);
        await p.click(".of-agir"); await etapa(p, "caiu");
        await p.click(".of-agir"); await etapa(p, "barra1"); await p.waitForFunction(() => { const e = oficinaPontes.estado(); return Math.abs(e.cam.ox - e.eixo) < 1; }); await p.waitForTimeout(300);
        const onda = (x, y) => p.evaluate(([x, y]) => { const e = oficinaPontes.estado(), q = oficinaDesenho.ponto(e.cam, x, y, 0), r = e.tela.getBoundingClientRect(); return [q[0] + r.left, q[1] + r.top]; }, [x, y]);
        const arrastar = async (a, b) => { const q = await onda(...a), s = await onda(...b); await p.mouse.move(...q); await p.mouse.down(); await p.mouse.move((q[0] + s[0]) / 2, (q[1] + s[1]) / 2, { steps: 3 }); await p.mouse.move(...s, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(250); };
        const quantas = () => p.evaluate(() => oficinaPontes.estado().barras.length);
        await arrastar([0, 0], [2, 2]);
        if (await quantas()) diz("aceitou uma barra que não serve");
        await arrastar([0, 0], [2, 1]);
        if (await quantas() !== 1) diz("a primeira barra não entrou");
        for (const q of [[2, 0], [2, 1], [4, 0], [2, 1]]) { const s = await onda(...q); await p.mouse.click(...s); await p.waitForTimeout(250); } // as outras, tocando
        if (await quantas() !== 3) diz((await quantas()) + " barras em vez de 3");
        await etapa(p, "pronta"); await p.click(".of-agir");
        await p.waitForSelector(".of-fim-historia", { timeout: 30000 });
        // o que a fala diz: inclinadas empurradas, piso e barra do meio puxados
        const cores = await p.evaluate(() => { const n = OFICINA_NIVEIS[0], m = oficinaPontes.modelo(n, oficinaGabarito(n)), s = oficinaConta.resolver(m.nos, m.barras, oficinaConta.cargas(m.nos, m.barras, oficinaConta.rodasEm(OFICINA_CARGAS.feno, 5.6))); return m.barras.every((b, i) => { const A = m.nos[b.a], B = m.nos[b.b], inclinada = A.x !== B.x && A.y !== B.y; return inclinada ? s.N[i] < 0 : s.N[i] > 0; }); });
        const forcas = await p.evaluate(() => { const n = OFICINA_NIVEIS[0], a = oficinaPontes.avaliar(n, oficinaGabarito(n)), m = a.modelo; return a.passa && a.estrelas; });
        if (forcas !== 3) diz("a ponte da história não vale três estrelas");
        if (!cores) diz("as forças não batem com o que o Mago diz");
        await p.click(".of-fim-historia .of-principal");
        await p.waitForSelector(".ex-guia", { timeout: 5000 });
        const g = await p.evaluate(() => ({ xp: obterEstadoJogo().xp, um: JSON.parse(localStorage.borgestravel_oficina).niveis[1].estrelas, vista: localStorage.borgestravel_primeira_ponte, aberta: oficinaPontes.aberta() }));
        if (g.xp < 20 || g.um !== 3 || g.vista !== "vista" || g.aberta) diz("fim: " + JSON.stringify(g));
        await p.reload(); await p.waitForTimeout(900);
        if (await p.$(".of-cena")) diz("a história voltou depois de recarregar");
      } catch (e) { diz((calmo ? "menos movimento: " : "") + e.message.split("\n")[0]); }
      await p.context().close();
    }
    // pular com Esc leva à visita guiada
    {
      const p = await nova();
      try { await entrar(p); await pronta(p); await p.keyboard.press("Escape"); await p.waitForSelector(".ex-guia", { timeout: 5000 }); if (await p.$(".of-historia:not(.x)") && await p.evaluate(() => oficinaPontes.aberta())) diz("Esc não fechou"); if (await p.evaluate(() => obterEstadoJogo().xp)) diz("pular deu Poder Rúnico"); } catch (e) { diz("pular: " + e.message.split("\n")[0]); }
      await p.context().close();
    }
    // quem já joga, quem já viu a visita e quem não recebeu o arquivo
    const casos = [["veterano", require("../progresso-veterano.json"), null, false], ["já viu a visita", { borgestravel_guia: "visto" }, null, false], ["sem o arquivo", null, /primeira-ponte\.js/, true]];
    for (const [caso, guardado, rota, guia] of casos) {
      const g = guardado && Object.fromEntries(Object.entries(guardado.dados || guardado).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
      const p = await nova(g, {}, rota);
      try { await entrar(p); await p.waitForFunction(() => !document.querySelector(".ex-abertura"), null, { timeout: 15000 }); await p.waitForTimeout(700); if (await p.$(".of-cena")) diz(caso + ": a história apareceu"); if (guia && !(await p.$(".ex-guia"))) diz(caso + ": a visita guiada não abriu"); } catch (e) { diz(caso + ": " + e.message.split("\n")[0]); }
      await p.context().close();
    }
    console.log("• " + nome + ": a primeira ponte inteira, com menos movimento, pulando e para quem não deve ver");
  }
};
