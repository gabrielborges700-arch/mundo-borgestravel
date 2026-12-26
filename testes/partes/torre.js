/**
 * testes/partes/torre.js — a subida da Torre das Eras (js/expansoes/torre-subir.js)
 * Em cada tamanho de tela: os oito andares e as fotos chegam; andar trancado não abre e
 * avisa; o aberto leva à janela certa com a foto da época; vencer guarda a relíquia, leva
 * o elevador e ergue a grade seguinte; a oitava acende a rosácea; a lista antiga continua
 * à mão; o Esc fecha um passo de cada vez; sem as fotos a lista abre sozinha.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const achados = await pagina.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms));
      const ate = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await espera(40); } return null; };
      const p = [], q = (s) => document.querySelector(s), S = torreSubir, E = expansoesReino, CH = "borgestravel_torre_eras";
      const tecla = (key) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
      const vencer = (n) => { const a = {}; for (let i = 1; i <= n; i++) a[i] = { vitoria: true, dia: "2026-12-20" }; localStorage.setItem(CH, JSON.stringify({ andares: a, lidos: {} })); };
      const dentro = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; };
      const andares = () => [].slice.call(document.querySelectorAll(".te8-andar")), li = (n) => andares()[n - 1];
      const entrar = async () => { S.abrir(); return ate(() => q(".te8-cena") && !q(".te8-esperando")); };
      const semCortina = () => { const t = q(".toast, #toast"); return t ? t.textContent : document.body.textContent; };
      // 1. a porta: o cartão da torre
      const cartao = q("#portal-torre"); if (!cartao || !cartao.classList.contains("pt-portal") || !cartao.querySelector(".cn-faixa")) p.push("o cartão da torre está sem a foto");
      cartao.querySelector("button").click();
      if (!(await ate(() => q(".te8-cena") && !q(".te8-esperando")))) return p.concat("a torre não abriu");
      if (andares().length !== 8) p.push("não são oito andares: " + andares().length);
      const fotos = [].slice.call(document.querySelectorAll(".te8-cena img")); await ate(() => fotos.every((i) => i.complete));
      const ruins = fotos.filter((i) => !i.naturalWidth); if (ruins.length) p.push("foto que não chegou: " + ruins[0].src);
      const epocas = [].slice.call(document.querySelectorAll(".te8-epoca")).map((i) => i.naturalWidth); if (epocas.length !== 8 || epocas.some((w) => w < 700)) p.push("foto de época pequena: " + epocas);
      // quem chega vê a torre do alto e desce até a porta
      if (!(await ate(() => { const r = li(1).getBoundingClientRect(); return r.top > 0 && r.top < innerHeight * 0.6; }))) p.push("a câmera não desceu até o primeiro andar");
      ["te8-sair", "te8-lista"].forEach((k) => { const b = q("." + k); if (!dentro(b)) p.push("botão fora da tela: " + k); else if (b.offsetHeight < 44) p.push("botão baixo demais: " + k); });
      if (document.documentElement.scrollWidth > innerWidth + 1 || q(".te8-rolagem").scrollWidth > innerWidth + 1) p.push("a torre ganhou rolagem de lado");
      // andares encostados, sem fresta, do 1 para cima
      for (let n = 1; n < 8; n++) { const a = li(n).getBoundingClientRect(), b = li(n + 1).getBoundingClientRect(); if (Math.abs(b.bottom - a.top) > 1) p.push("fresta entre os andares " + n + " e " + (n + 1) + ": " + (a.top - b.bottom)); }
      const placas = andares().filter((l) => { const r = l.querySelector(".te8-placa").getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1 || r.width < 90; }); if (placas.length) p.push("placa fora da tela: " + placas[0].textContent);
      // em nenhum ponto da subida um texto de placa aparece por baixo do alto da tela ou do "Ver em lista"
      { const rol = q(".te8-rolagem"), volta = rol.scrollTop, passo = Math.max(60, Math.round(rol.scrollHeight / 70)); let vistas = new Set(), pior = "";
        const quadros = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const texto = (e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
        rol.dispatchEvent(new WheelEvent("wheel"));
        for (let y = rol.scrollHeight; y >= -passo && !pior; y -= passo) {
          rol.scrollTop = Math.max(0, y); await quadros();
          const fixos = [q(".te8-sair").getBoundingClientRect(), texto(q(".te8-topo h2")), texto(q(".te8-placar")), q(".te8-lista").getBoundingClientRect()];
          andares().forEach((l, i) => { const r = l.querySelector(".te8-placa").getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
            if (!l.classList.contains("te8-sob")) { vistas.add(i + 1); if (fixos.some((f) => r.left < f.right && r.right > f.left && r.top < f.bottom && r.bottom > f.top)) pior = "placa do andar " + (i + 1) + " por baixo dos botões do alto ou da lista"; } });
        }
        if (pior) p.push(pior); if (vistas.size !== 8) p.push("placa que nunca aparece: só vi " + [...vistas]);
        rol.scrollTop = volta; await quadros(); }
      // 2. só o primeiro está aberto; a grade não deixa passar
      if (andares().map((l) => l.classList.contains("te8-trancado")).join() !== "false,true,true,true,true,true,true,true") p.push("grades erradas para quem chega");
      li(2).querySelector("button").click(); await espera(120);
      if (E.janelaAberta()) p.push("entrou num andar trancado");
      if (!/Andar 1/.test(semCortina())) p.push("a grade não avisou o que falta");
      // 3. entrar no 1: janela certa, com a foto da época
      li(1).querySelector("button").click(); await espera(120);
      if (!E.janelaAberta()) return p.concat("o andar 1 não abriu");
      if (!q(".expansoes-modal, .js-modal") && !E.janelaAberta().painel) p.push("sem janela");
      if (!E.janelaAberta().painel.textContent.includes(torreEras.DADOS.andares[0].titulo)) p.push("abriu o andar errado");
      if (!(await ate(() => q(".te8-faixa"), 3000)) || !/era-1/.test(q(".te8-faixa").src)) p.push("a janela ficou sem a foto da época");
      tecla("Escape"); await espera(300);
      if (E.janelaAberta()) p.push("Esc não fechou a janela do andar"); if (!S.aberta()) return p.concat("Esc fechou a torre junto com a janela");
      if (S.estado().subindo) p.push("subiu sem vitória");
      // 4. vencer o 1: relíquia, elevador e grade do 2
      li(1).querySelector("button").click(); await espera(120); vencer(1); E.janelaAberta().fechar();
      if (!(await ate(() => li(1).classList.contains("te8-feito") && li(2).classList.contains("te8-agora") && !S.estado().subindo))) p.push("a vitória não abriu o andar 2");
      if (S.estado().piso !== 2) p.push("o elevador ficou no " + S.estado().piso);
      if (!/^1 de 8/.test(q(".te8-placar").textContent)) p.push("placar: " + q(".te8-placar").textContent);
      if (document.activeElement !== li(2).querySelector("button")) p.push("o foco não foi para o andar novo");
      await espera(1500);
      const c = q(".te8-cesto").getBoundingClientRect(), a2 = li(2).getBoundingClientRect(); if (c.bottom < a2.top || c.top > a2.bottom) p.push("o cesto não parou no andar 2");
      if (document.querySelectorAll(".te8-gomo.te8-aceso").length !== 1) p.push("a rosácea devia ter um gomo aceso");
      // 5. a lista continua à mão, por cima da torre
      q(".te8-lista").click(); await espera(150);
      const j = E.janelaAberta(); if (!j) p.push("Ver em lista não abriu"); else { const r = j.painel.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height, innerHeight - r.top) / 2); if (!j.painel.contains(e)) p.push("a lista abriu atrás da torre"); j.fechar(); }
      await espera(250); tecla("Escape"); await espera(450);
      if (S.aberta() || q(".te8-cena")) p.push("Esc não fechou a torre"); if (q("#modal-pausa-overlay, .ex-menu")) p.push("Esc abriu a Pausa"); if (document.body.classList.contains("te8-aberta")) p.push("a página ficou presa");
      // 6. a oitava relíquia acende tudo
      vencer(7); await entrar(); if (S.estado().piso !== 8) p.push("não chegou no andar 8: " + S.estado().piso);
      li(8).querySelector("button").click(); await espera(120); vencer(8); E.janelaAberta().fechar();
      if (!(await ate(() => q(".te8-festa h3"), 12000))) p.push("a coroação não terminou");
      else { if (document.querySelectorAll(".te8-gomo.te8-aceso").length !== 8) p.push("faltou acender gomo"); if (!dentro(q(".te8-festa button"))) p.push("o botão da coroação sai da tela"); if (!dentro(q(".te8-rosacea"))) p.push("a rosácea não aparece na coroação"); }
      S.fechar(true);
      // quem já tinha tudo não vê a festa outra vez
      await entrar(); await espera(300); if (q(".te8-festa h3")) p.push("a coroação repetiu"); if (!q(".te8-completa")) p.push("a rosácea completa apagou"); S.fechar(true);
      return p;
    });
    achados.forEach((a) => falhou("torre, " + nome, a));
    erros.forEach((e) => falhou("torre, " + nome, "erro na página: " + e));
    await pagina.context().close().catch(() => {});

    // sem as fotos: a lista de sempre. E com menos movimento, tudo no lugar na hora
    for (const modo of ["sem fotos", "menos movimento"]) {
      const o = await abrir(navegador, url, viewport);
      if (modo === "sem fotos") await o.pagina.route(/imagens\/torre\/(arco|era|grade|base|topo)/, (r) => r.abort());
      else await o.pagina.emulateMedia({ reducedMotion: "reduce" });
      const r = await o.pagina.evaluate(async (modo) => {
        const espera = (ms) => new Promise((r) => setTimeout(r, ms)), q = (s) => document.querySelector(s);
        const ate = async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await espera(40); } return null; };
        localStorage.setItem("borgestravel_torre_eras", '{"andares":{},"lidos":{}}');
        torreSubir.abrir();
        if (modo === "sem fotos") { const j = await ate(() => expansoesReino.janelaAberta()); return j && !torreSubir.aberta() && !q(".te8-cena") ? "" : "a lista não abriu no lugar da torre"; }
        await ate(() => !q(".te8-esperando")); await espera(150);
        const t = q(".te8-andar").getBoundingClientRect().top; if (t < 0 || t > innerHeight * 0.6) return "não chegou direto no andar 1: " + t;
        torreEras.abrirAndar(1); localStorage.setItem("borgestravel_torre_eras", '{"andares":{"1":{"vitoria":true,"dia":""}},"lidos":{}}'); expansoesReino.janelaAberta().fechar();
        return (await ate(() => torreSubir.estado().piso === 2 && document.querySelectorAll(".te8-andar")[1].classList.contains("te8-agora"), 900)) ? "" : "a subida esperou animação";
      }, modo);
      if (r) falhou("torre, " + nome + ", " + modo, r);
      o.erros.filter((e) => modo !== "sem fotos" || !/ERR_FAILED|Failed to load/.test(e)).forEach((e) => falhou("torre, " + nome + ", " + modo, "erro na página: " + e));
      await o.pagina.context().close().catch(() => {});
    }
  }
};
