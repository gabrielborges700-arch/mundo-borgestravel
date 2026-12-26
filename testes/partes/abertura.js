/**
 * testes/partes/abertura.js — a tela de abertura (js/ambiente/abertura-viva.js):
 * entrar leva ao mapa pelas nuvens e não deixa sobras, com e sem o mapa de
 * profundidade, com e sem as nuvens, e com menos movimento.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou }) {
  for (const [nome, viewport] of tamanhos) {
    const casos = [["comum", {}, null, ""], ["menos movimento", { reducedMotion: "reduce" }, null, ""], ["sem a nuvem", {}, /nuvem\.webp/, ""], ["sem o mapa de profundidade", {}, /mapa-(larga|alta)\.webp/, "?abertura3d"]];
    if (nome === "celular") casos.push(["com a lona", {}, null, "?abertura3d"]);
    for (const [caso, opcoes, some, fim] of casos) {
      const ctx = await navegador.newContext(Object.assign({ viewport }, opcoes)), pagina = await ctx.newPage(), erros = [];
      pagina.on("pageerror", (e) => erros.push("erro de script: " + e.message));
      if (some) await pagina.route(some, (r) => r.abort());
      await pagina.goto(url + fim, { waitUntil: "load" });
      const achados = await pagina.evaluate(async (caso) => {
        const espera = (ms) => new Promise((r) => setTimeout(r, ms)), q = (s) => document.querySelector(s), p = [];
        const ate = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await espera(40); } return false; };
        if (!(await ate(() => q(".ex-abertura .cf-pronta")))) return ["a paisagem não apareceu"];
        if (caso === "com a lona") {
          if (!(await ate(() => q(".av-lona")))) p.push("a lona não apareceu");
        } else { await espera(1500); if (q(".av-lona")) p.push("a lona apareceu quando não devia"); }
        q(".ex-abertura-botao").click();
        await ate(() => !q(".ex-abertura"));
        if (q(".ex-abertura")) p.push("a abertura não saiu");
        if (!(await ate(() => !q(".voo-ceu")))) p.push("as nuvens ficaram na tela");
        if (caso === "menos movimento" && q(".voo-ceu")) p.push("nuvens com menos movimento");
        if (!q("#lista-blocos .tile-reino, #lista-blocos [data-bloco-id]")) p.push("o mapa não está lá");
        if (sessionStorage.getItem("borgestravel_abertura") !== "1") p.push("a abertura voltaria a cada carga");
        return p;
      }, caso);
      achados.concat(erros).forEach((e) => falhou(nome + " / abertura", caso + ": " + e));
      await ctx.close();
    }
    console.log("• " + nome + ": abertura, saída pelas nuvens e planos de reserva conferidos");
  }
};
