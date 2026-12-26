/**
 * testes/partes/polegar.js — a barra de baixo do celular (js/ambiente/barra-polegar.js):
 * aparece só no celular, cada botão leva aonde diz, a gaveta de jogos abre todos
 * os jogos e fecha de todos os jeitos, e a barra some com uma janela aberta.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou }) {
  for (const [nome, viewport] of tamanhos) {
    const ctx = await navegador.newContext({ viewport, reducedMotion: "reduce" }), pagina = await ctx.newPage(), erros = [];
    pagina.on("pageerror", (e) => erros.push("erro de script: " + e.message));
    // o Arauto do dia abre sozinho e esconde a barra (certo no jogo); aqui ele já foi lido
    await pagina.addInitScript(() => { const d = new Date(), h = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); localStorage.setItem("borgestravel_arauto", JSON.stringify({ ultimaVisita: h, ultimoArauto: h })); });
    await pagina.goto(url + "?semabertura", { waitUntil: "load" });
    const achados = await pagina.evaluate(async (celular) => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms)), q = (s) => document.querySelector(s), p = [];
      const ate = async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await espera(30); } return false; };
      const visivel = (e) => !!e && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility === "visible" && e.getBoundingClientRect().top < innerHeight;
      const esc = () => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      const janela = () => [...document.querySelectorAll('[aria-modal="true"], [id^="modal-"][id$="-overlay"]')].find((e) => !e.closest(".bp-gaveta-fundo"));
      const fechaTudo = async () => { for (let i = 0; i < 8 && janela(); i++) { esc(); await ate(() => !janela(), 700); if (janela()) { const x = janela().querySelector('[aria-label*="echar"], .modal-fechar'); if (x) x.click(); await espera(120); } } };
      await espera(500);
      if (!celular) { if (visivel(q(".bp-barra"))) p.push("a barra apareceu fora do celular"); return p; }
      if (!(await ate(() => visivel(q(".bp-barra"))))) return ["a barra não apareceu"];
      const toca = (id) => q('.bp-item[data-bp="' + id + '"]').click();
      [...document.querySelectorAll(".bp-item")].forEach((b) => { const r = b.getBoundingClientRect(); if (r.width < 44 || r.height < 44) p.push("botão pequeno: " + b.dataset.bp); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height * 0.7); if (!b.contains(t)) p.push("algo cobre o botão " + b.dataset.bp + ": " + (t && (t.id || t.className))); });
      if (document.documentElement.scrollWidth > innerWidth) p.push("a página ficou mais larga que a tela");
      toca("mapa"); await espera(100);
      if (Math.abs(q("#lista-blocos").getBoundingClientRect().top) > innerHeight * 0.4) p.push("Mapa não levou ao mapa");
      toca("diario"); if (!(await ate(() => q("#modal-diario-overlay")))) p.push("Diário não abriu"); await fechaTudo();
      toca("mago"); if (!(await ate(() => q("#oraculo-container .balao-fala")))) p.push("o Mago não abriu");
      else { const x = q('#oraculo-container .balao-fala [aria-label*="echar"]'); if (x) x.click(); else esc(); await ate(() => !q("#oraculo-container .balao-fala"), 1500); }
      toca("continuar"); if (!(await ate(janela))) p.push("Continuar não abriu nada"); else if (visivel(q(".bp-barra"))) p.push("a barra não some com a janela aberta"); await fechaTudo();
      if (janela()) p.push("uma janela ficou aberta");
      await espera(1200); // a janela da runa devolve o foco um pouco depois
      // a gaveta: cada jogo abre a sua janela
      toca("jogos"); await espera(60);
      const total = document.querySelectorAll(".bp-jogo").length;
      if (total < 7) p.push("faltam jogos na gaveta: " + total);
      if (!q(".bp-gaveta").contains(document.activeElement)) p.push("o foco não entrou na gaveta");
      esc(); if (!(await ate(() => !q(".bp-gaveta-fundo"), 1500))) p.push("Esc não fechou a gaveta");
      if (janela()) p.push("o Esc que fechou a gaveta abriu outra janela: " + (janela().id || janela().className));
      if (document.activeElement !== q('.bp-item[data-bp="jogos"]')) p.push("o foco não voltou para Jogos: " + (document.activeElement.id || document.activeElement.className || document.activeElement.tagName));
      toca("jogos"); await espera(60); q(".bp-gaveta-fundo").click(); if (!(await ate(() => !q(".bp-gaveta-fundo"), 1500))) p.push("tocar fora não fechou a gaveta");
      for (let i = 0; i < total; i++) {
        toca("jogos"); await espera(60);
        const b = document.querySelectorAll(".bp-jogo")[i], n = b.textContent; b.click();
        if (b.classList.contains("bp-trancado")) { if (!q(".bp-gaveta-fundo")) p.push("jogo trancado fechou a gaveta: " + n); esc(); await ate(() => !q(".bp-gaveta-fundo"), 1500); continue; }
        if (!(await ate(janela, 2500))) p.push("não abriu: " + n);
        await fechaTudo();
        if (janela()) { p.push("não fechou: " + n); break; }
      }
      // a galeria
      const grade = q("#grade-conquistas"), a = [...grade.children].filter((x) => x.offsetParent !== null || !x.classList.contains("bp-guardado")).length;
      if (a > 12) p.push("a galeria não encurtou: " + a);
      q("#bp-ver-selos").click(); if ([...grade.children].some((x) => x.classList.contains("bp-guardado"))) p.push("Ver os selos não mostrou todos");
      return p;
    }, viewport.width < 768);
    achados.concat(erros).forEach((e) => falhou(nome + " / polegar", e));
    await ctx.close();
    console.log("• " + nome + ": barra do polegar conferida");
  }
};
