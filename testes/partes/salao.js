/**
 * testes/partes/salao.js — o Salão dos Vitrais (js/expansoes/salao-vitrais.js)
 * Em cada tamanho de tela: cada vitral acende na fração das runas lidas; o painel
 * diz a conta certa e leva à próxima runa; concluir um reino espera o livro fechar,
 * acende o vitral e só então abre o baú, uma vez só; com os sete vem o grande final;
 * sem as fotos o baú abre direto; e com menos movimento tudo acontece sem animação.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const achados = await pagina.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms));
      const ate = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await espera(40); } return null; };
      const p = [], q = (s) => document.querySelector(s), S = salaoVitrais, tecla = (key) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
      const naTela = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; };
      const lerTudo = (b, menos) => b.subtemas.slice(0, b.subtemas.length - (menos || 0)).forEach((r) => { if (!runaFoiLida(r.id)) marcarRunaComoLida(r.id); });
      // 1. as duas portas
      if (!q(".horizonte-reino .svt-entrada")) p.push("falta a porta embaixo do castelo");
      const portal = [].find.call(document.querySelectorAll(".expansao-portal"), (e) => /Salão dos Vitrais/.test(e.textContent));
      if (!portal) p.push("falta o cartão do salão"); else if (!portal.classList.contains("pt-portal")) p.push("o cartão do salão está sem a foto");
      // 2. meio reino lido: a luz sobe na mesma fração
      reinosDados[1].subtemas.slice(0, 4).forEach((r) => marcarRunaComoLida(r.id));
      S.abrir();
      if (!(await ate(() => q(".svt-base") && S.estado()))) return p.concat("o salão não abriu");
      const f1 = 4 / reinosDados[1].subtemas.length;
      if (!(await ate(() => Math.abs(S.estado().nivel[1] - f1) < 1e-6))) p.push("o vitral 1 parou em " + S.estado().nivel[1] + " e devia ir a " + f1);
      if (S.estado().nivel[3] !== 0) p.push("vitral de reino sem runa lida acendeu");
      if (document.querySelectorAll(".svt-janela").length !== 7) p.push("não são sete vitrais");
      // o corte sobe junto com a fração e nunca sai da caixa da foto
      const alto = (k, f) => Math.min(...S.recorte(k, f).match(/[\d.-]+%/g).map(parseFloat).filter((_, i) => i % 2));
      for (let k = 0; k < 7; k++) { if (!(alto(k, 0.2) > alto(k, 0.6) && alto(k, 0.6) > alto(k, 1))) p.push("o corte do vitral " + k + " não sobe"); if (alto(k, 1) < -0.5) p.push("o topo do vitral " + k + " sai da foto: " + alto(k, 1)); }
      // 3. escolher cada um
      for (let k = 0; k < 7; k++) {
        q(".svt-cena").querySelectorAll(".svt-janela")[k].click(); await espera(60);
        const b = reinosDados[k], c = calcularProgressoBloco(b), t = q(".svt-painel").textContent;
        if (!t.includes(c.completo ? "Todas as " + c.total : c.lidas + " de " + c.total)) p.push("painel do vitral " + k + ": " + t);
        if (!naTela(q(".svt-painel"))) p.push("o painel do vitral " + k + " sai da tela");
        await espera(420);
        const r = document.querySelectorAll(".svt-janela")[k].getBoundingClientRect(), x = r.left + r.width / 2; if (x < 0 || x > innerWidth) p.push("o vitral " + k + " escolhido ficou fora da vista");
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) p.push("a página ganhou rolagem de lado");
      const alvos = [].filter.call(document.querySelectorAll(".svt-cena button:not(.svt-janela)"), (b) => b.offsetHeight < 44); if (alvos.length) p.push("botão baixo demais: " + alvos[0].textContent);
      document.querySelectorAll(".svt-janela")[1].click(); await espera(60);
      q(".svt-acoes .svt-botao").click();
      if (!(await ate(() => q("#modal-overlay")))) p.push("Ler a próxima runa não abriu o livro");
      else if (!runaFoiLida(reinosDados[1].subtemas[4].id)) p.push("abriu a runa errada");
      if (S.aberto()) p.push("o salão ficou aberto atrás do livro");
      fecharModalRuna(); await espera(400);
      // 4. concluir o reino 1: nada em cima do livro; depois o salão, depois o baú
      lerTudo(reinosDados[1], 1);
      abrirModalRuna(reinosDados[1].subtemas.at(-1).id); await espera(2200);
      if (S.aberto() || q(".ex-bau")) p.push("a festa cobriu o livro aberto");
      if (JSON.parse(localStorage.borgestravel_bau).abertos.includes("bloco1")) p.push("o baú foi anotado antes da festa");
      fecharModalRuna();
      // o "Novo título!" pode vir antes: toca nele
      const abriu = await ate(() => { const n = q(".vida-nivel"); if (n) n.click(); return S.aberto() && q(".svt-base"); });
      if (!abriu) return p.concat("a festa do reino não abriu");
      const bot = await ate(() => q(".svt-vitoria .svt-botao"));
      if (!bot) return p.concat("o vitral não terminou de acender");
      if (!/baú/i.test(bot.textContent)) p.push("botão da festa: " + bot.textContent);
      if (S.estado().nivel[1] !== 1) p.push("o vitral 1 não ficou cheio");
      if (!/1 de 7/.test(q(".svt-placar").textContent)) p.push("placar: " + q(".svt-placar").textContent);
      if (q(".ex-bau")) p.push("o baú abriu junto com o salão");
      await espera(750);
      if (!naTela(q(".svt-painel"))) p.push("o painel da festa sai da tela");
      bot.click();
      if (!(await ate(() => q(".ex-bau")))) p.push("o baú não abriu depois da festa");
      if (!JSON.parse(localStorage.borgestravel_bau).abertos.includes("bloco1")) p.push("o baú não ficou anotado");
      await espera(500); if (S.aberto()) p.push("o salão não saiu de trás do baú");
      tecla("Escape"); await espera(500);
      renderizarListaBlocos(); await espera(900); if (S.aberto() || q(".ex-bau")) p.push("a festa repetiu");
      // 5. os sete: grande final
      const bau = JSON.parse(localStorage.borgestravel_bau);
      reinosDados.forEach((b) => lerTudo(b));
      S.abrir(); await ate(() => q(".svt-base"));
      if (!(await ate(() => S.estado().nivel.every((n) => n === 1)))) p.push("com tudo lido, nem todos acenderam");
      const gf = await ate(() => [].find.call(document.querySelectorAll(".svt-botao"), (b) => /grande final/.test(b.textContent)));
      if (!gf) p.push("falta o botão do grande final"); else { gf.click(); if (!(await ate(() => q(".svt-grande h3"), 15000))) p.push("o grande final não terminou"); else { if (!(await ate(() => naTela(q(".svt-painel")), 3000))) p.push("o painel final sai da tela"); } if (!q(".svt-velas")) p.push("as velas não acenderam"); }
      tecla("Escape"); await espera(500);
      if (S.aberto()) p.push("Esc não fechou o salão"); if (q("#modal-pausa-overlay, .ex-menu")) p.push("Esc abriu a Pausa"); if (document.body.classList.contains("svt-aberta")) p.push("a página ficou presa");
      return p;
    });
    achados.forEach((a) => falhou("salão, " + nome, a));
    erros.forEach((e) => falhou("salão, " + nome, "erro na página: " + e));
    await pagina.context().close().catch(() => {});

    // sem as fotos: o baú vem direto. E com menos movimento, sem esperar animação
    for (const modo of ["sem fotos", "menos movimento"]) {
      const o = await abrir(navegador, url, viewport);
      if (modo === "sem fotos") await o.pagina.route(/imagens\/salao\//, (r) => r.abort());
      else await o.pagina.emulateMedia({ reducedMotion: "reduce" });
      const r = await o.pagina.evaluate(async (modo) => {
        const espera = (ms) => new Promise((r) => setTimeout(r, ms)), q = (s) => document.querySelector(s);
        const ate = async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await espera(40); } return null; };
        reinosDados[0].subtemas.forEach((r) => marcarRunaComoLida(r.id)); let foi = 0;
        salaoVitrais.festejar(["bloco0"], () => { foi++; });
        if (modo === "sem fotos") { await ate(() => foi); await espera(300); return foi === 1 && !salaoVitrais.aberto() ? "" : "o baú não veio direto (" + foi + ")"; }
        const b = await ate(() => q(".svt-vitoria .svt-botao"), 3000); if (!b) return "a festa não chegou ao fim";
        if (salaoVitrais.estado().ar) return "teve chuva de papel"; b.click(); await espera(200); return foi === 1 ? "" : "não seguiu para o baú";
      }, modo);
      if (r) falhou("salão, " + nome + ", " + modo, r);
      await o.pagina.context().close().catch(() => {});
    }
  }
};
