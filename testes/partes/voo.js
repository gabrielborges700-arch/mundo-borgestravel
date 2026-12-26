/**
 * testes/partes/voo.js — a câmera que voa até o reino (js/mapa/voo.js) e a
 * noite de verdade no mapa (js/mapa/mapa-noite.js).
 * Em cada tamanho de tela: o toque no reino voa e chega, a volta deixa a página
 * no lugar e sem sobras; o medalhão troca dia e noite; sem as imagens (nuvem ou
 * fotos da noite) e com menos movimento, o reino abre do mesmo jeito.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const achados = await pagina.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms));
      const ate = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await espera(30); } return null; };
      const p = [], q = (s) => document.querySelector(s), raiz = document.documentElement;
      const sobra = () => ["voo-ceu", "voo-lugar", "voo-alvo"].filter((c) => q("." + c)).concat(raiz.classList.contains("voo-ativo") ? "voo-ativo" : []);
      for (const id of ["bloco1", "bloco5", "ilha"].map((i) => i === "ilha" ? ilhaAmaldicoada.id : i)) {
        const cab = q('[data-bloco-id="' + id + '"] .cabecalho-bloco');
        cab.scrollIntoView({ block: "center", behavior: "instant" }); await espera(200);
        const y = scrollY; cab.click();
        if (!(await ate(() => q(".voo-ceu")))) p.push(id + ": não voou");
        if (!(await ate(() => q("#trilha-reino.tl-visivel")))) { p.push(id + ": o voo não chegou à trilha"); continue; }
        if (!(await ate(() => !sobra().length))) p.push(id + ": o voo deixou " + sobra());
        q(".tl-voltar").click(); await ate(() => !q("#trilha-reino")); await espera(1000); await ate(() => !sobra().length, 4000);
        if (sobra().length) p.push(id + ": a volta deixou " + sobra());
        const r = q('[data-bloco-id="' + id + '"] .cabecalho-bloco').getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) p.push(id + ": na volta, o reino saiu da tela (rolagem " + y + " → " + scrollY + ")");
      }
      // dois toques seguidos: um voo só
      const c2 = q('[data-bloco-id="bloco2"] .cabecalho-bloco'); c2.scrollIntoView({ block: "center", behavior: "instant" }); await espera(200);
      c2.click(); q('[data-bloco-id="bloco2"] .cabecalho-bloco').click(); await ate(() => q("#trilha-reino.tl-visivel")); await espera(1500);
      if (document.querySelectorAll("#trilha-reino").length > 1 || sobra().length) p.push("dois toques seguidos: " + sobra());
      if (q(".tl-voltar")) q(".tl-voltar").click(); await ate(() => !q("#trilha-reino")); await espera(1300);
      // dia e noite pelo medalhão
      relogioReino.definir("dia"); await espera(200); const m = () => q("button.rr-medalhao");
      if (!m()) p.push("o medalhão não é um botão"); else {
        m().click(); if (!(await ate(() => raiz.classList.contains("mn-noite")))) p.push("o medalhão não trouxe a noite");
        const n = document.querySelectorAll(".mn-foto").length; if (n < 9) p.push("só " + n + " fotos da noite no mapa");
        if (!/dia/.test(m().getAttribute("aria-label"))) p.push("o medalhão não diz que troca para o dia: " + m().getAttribute("aria-label") + " " + raiz.dataset.horaReino);
        await espera(1300); m().click(); if (!(await ate(() => !raiz.classList.contains("mn-noite")))) p.push("o medalhão não trouxe o dia de volta");
        await espera(1300);
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) p.push("a página ficou mais larga que a tela");
      return p;
    });
    achados.concat(erros).forEach((a) => falhou(nome + " / voo e noite", a));
    await pagina.close();
    // sem as imagens novas, e com menos movimento, tudo abre igual
    for (const [caso, rota, movimento] of [["sem a nuvem", "**/mapa/nuvem.webp*", "no-preference"], ["sem as fotos da noite", "**/mapa/*-noite.webp*", "no-preference"], ["menos movimento", "**/nada", "reduce"]]) {
      const ctx = await navegador.newContext({ viewport, reducedMotion: movimento }), p2 = await ctx.newPage(), er = [];
      p2.on("pageerror", (e) => er.push(e.message)); await p2.route(rota, (r) => r.abort());
      await p2.goto(url + "?semabertura&hora=noite"); await p2.waitForTimeout(1200);
      const ok = await p2.evaluate(async (semNoite) => {
        const c = document.querySelector('[data-bloco-id="bloco1"] .cabecalho-bloco'); c.scrollIntoView({ block: "center" }); c.click();
        for (let i = 0; i < 90 && !document.querySelector("#trilha-reino.tl-visivel"); i++) await new Promise((r) => setTimeout(r, 100));
        return !!document.querySelector("#trilha-reino.tl-visivel") && (!semNoite || !document.documentElement.classList.contains("mn-noite"));
      }, caso === "sem as fotos da noite");
      if (!ok) falhou(nome + " / voo e noite", caso + ": o reino não abriu direito");
      er.forEach((e) => falhou(nome + " / voo e noite", caso + ": " + e));
      await ctx.close();
    }
    console.log("• " + nome + ": voo até o reino, volta, dia e noite conferidos");
  }
};
