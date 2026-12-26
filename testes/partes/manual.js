/**
 * testes/partes/manual.js — os experimentos do Manual do Perito (js/expansoes/manual-vivo.js):
 * as contas batem com valores feitos à mão; os oito capítulos mostram o desenho e os controles
 * à vista; cada missão só se cumpre do jeito certo e paga +5 PR uma vez; a leitura de fissuras
 * aponta a resposta; nada sobra para o lado; sem as fotos, o capítulo volta a ser só texto.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou }) {
  for (const [nome, viewport] of tamanhos) for (const semFotos of [false, true]) {
    const ctx = await navegador.newContext({ viewport, reducedMotion: semFotos ? "no-preference" : "reduce" }), pagina = await ctx.newPage(), erros = [];
    const progresso = require("../progresso-veterano.json"), hoje = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
    await pagina.addInitScript((v) => { if (!localStorage.length) for (const k in v) localStorage.setItem(k, v[k]); }, Object.assign({}, progresso, {
      borgestravel_arauto: JSON.stringify({ ultimaVisita: hoje, ultimoArauto: hoje }),
      borgestravel_bau: JSON.stringify({ abertos: ["bloco0", "bloco1", "bloco2", "bloco3", "bloco4", "bloco5", "bloco6"] }) }));
    pagina.on("pageerror", (e) => erros.push("erro de script: " + e.message));
    pagina.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(url)) erros.push(r.status() + " " + r.url().replace(url, "")); });
    if (semFotos) await pagina.route(/imagens\/(cenas|manual)\//, (r) => r.abort());
    await pagina.goto(url + "?semabertura", { waitUntil: "load" }); await pagina.waitForTimeout(700);
    const achados = await pagina.evaluate(async (sem) => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms)), q = (s) => document.querySelector(s), qs = (s) => [...document.querySelectorAll(s)], p = [];
      const ate = async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) { /* ainda não */ } await espera(30); } return false; };
      const M = window.manualVivo, C = M.CONTA, perto = (a, b, tol, oque) => { if (Math.abs(a - b) > tol) p.push(oque + ": " + a + " em vez de " + b); };
      guildaPeritos.abrirManual(); if (qs(".guilda-botao-capitulo").length !== 8) p.push("lista com " + qs(".guilda-botao-capitulo").length + " capítulos");
      if (sem) {
        for (let i = 1; i <= 8; i++) { guildaPeritos.abrirManual("P." + i); if (!(await ate(() => !q(".mv")))) p.push("P." + i + ": sem fotos, o experimento vazio ficou na tela"); if (!q(".expansao-card h3, .expansao-card h2, .expansao-card h4") || q(".expansao-conteudo").innerText.length < 700) p.push("P." + i + ": sem fotos, o texto sumiu"); }
        return p;
      }
      qs(".guilda-cap-foto").forEach((i) => { i.loading = "eager"; }); if (!(await ate(() => qs(".guilda-cap-foto").length === 8 && qs(".guilda-cap-foto").every((i) => i.complete && i.naturalWidth)))) p.push("capítulo sem foto na lista");
      // contas feitas à mão
      let v = C.viga(100, 2.5, false); perto(v.M, 125, 0.01, "momento no meio do vão"); perto(v.V, 50, 0.01, "cortante no meio do vão");
      v = C.viga(120, 1, false); perto(v.M, 96, 0.01, "momento a 1 m do apoio"); perto(v.V, 96, 0.01, "cortante a 1 m do apoio"); if (!v.rompe || C.viga(120, 1, true).rompe) p.push("o estribo não mudou a ruptura");
      perto(C.recalque("direita", 50).um, 100, 0.01, "distorção"); if (C.recalque("igual", 60).racha || C.recalque("meio", 15).racha || !C.recalque("meio", 20).racha) p.push("limite de fissura do recalque");
      perto(C.ferrugem(50, 40, true).t0, 50, 0.01, "40 mm no mar"); perto(C.ferrugem(50, 25, false).t0, 50, 0.01, "25 mm no campo"); perto(C.ferrugem(1, 20, true).t0, 12.5, 0.01, "metade do cobrimento, um quarto do tempo");
      perto(C.pilar(1, false), 248.05, 0.1, "Euler com 1 m"); perto(C.pilar(2, false), 62.01, 0.1, "Euler com 2 m"); perto(C.pilar(3, true), 110.2, 0.1, "Euler travado");
      perto(C.fadiga(112, true), 2e6, 1, "curva S-N"); perto(C.fadiga(80, true) / C.fadiga(160, true), 8, 1e-6, "dobrar a tensão"); if (C.agua(10, true, false) !== 0 || C.agua(10, false, true) <= C.agua(10, false, false)) p.push("altura da umidade");
      const pr = () => JSON.parse(localStorage.getItem("borgestravel_guilda") || "{}").ensaios || {};
      const xp = () => obterEstadoJogo().xp;
      // cada capítulo: tentativa errada, missão certa, e o desenho muda
      const casos = { "P.1": [[{ F: 150, a: 2.5, estribos: true }], [{ F: 120, a: 1, estribos: false }, { estribos: true }]], "P.4": [[{ onde: "meio", mm: 60 }], [{ onde: "igual", mm: 60 }]], "P.5": [[{ anos: 50, cob: 35, mar: true }, { anos: 60, cob: 40, mar: false }], [{ anos: 50, cob: 40, mar: true }]], "P.6": [[{ anos: 10, fechada: true }], [{ anos: 10, barreira: true }]], "P.7": [[{ L: 3, P: 60 }, { L: 2.5, P: 60, trava: true }], [{ L: 3, P: 60, trava: true }]] };
      const conferir = async (cap) => {
        guildaPeritos.abrirManual(cap); if (!(await ate(() => q(".mv-pronto")))) { p.push(cap + ": não abriu"); return false; }
        await espera(60); const m = q(".guilda-janela"), r = q(".mv-cena").getBoundingClientRect(); if (r.height < 150 || r.top < 0 || r.bottom > innerHeight) p.push(cap + ": desenho fora da vista"); if (m.scrollWidth > m.clientWidth + 1) p.push(cap + ": sobra para o lado");
        qs(".mv button, .mv input").forEach((b) => { const h = b.getBoundingClientRect(); if (h.height < 33 || h.right > innerWidth) p.push(cap + ": controle pequeno ou cortado: " + (b.textContent || b.dataset.campo)); }); if (!q(".mv-texto") || q(".mv-texto").innerText.length < 500) p.push(cap + ": texto do capítulo sumiu"); return true;
      };
      const pixel = () => { const c = q(".mv-cena canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 3989) s = (s * 31 + d[i]) % 1000003; return s; };
      for (const cap in casos) {
        if (!(await conferir(cap))) continue; const [ruins, certos] = casos[cap], antes = pixel(), a = M.atual();
        for (const e of ruins) { a.por(e); await espera(40); if (pr()[cap]) p.push(cap + ": aceitou " + JSON.stringify(e)); } if (pixel() === antes) p.push(cap + ": o desenho não mudou");
        const x0 = xp(); for (const e of certos) { a.por(e); await espera(40); } if (!pr()[cap]) p.push(cap + ": não aceitou a resposta certa"); const x1 = xp(); a.por(certos[certos.length - 1]); if (xp() !== x1) p.push(cap + ": pagou duas vezes"); if (x1 - x0 !== 5) p.push(cap + ": pagou " + (x1 - x0) + " PR"); if (!q(".mv-ok")) p.push(cap + ": não avisou que cumpriu");
      }
      // os controles de verdade também mexem
      if (await conferir("P.4")) { const i = q('.mv input[data-campo="mm"]'), t = q(".mv-fala").textContent; i.value = 40; i.dispatchEvent(new Event("input", { bubbles: true })); q('.mv-opcao[data-valor="esquerda"]').click(); if (q(".mv-fala").textContent === t || !/esquerda/.test(q(".mv-fala").textContent) || q('.mv-opcao[data-valor="esquerda"]').getAttribute("aria-pressed") !== "true") p.push("P.4: os controles não mexeram"); }
      // o selo: cedo não vale; depois, só a viva
      if (await conferir("P.3")) { const a = M.atual(), b = qs(".mv-palpite button"), o = a.valores().ordem; b[o.indexOf("viva")].click(); if (pr()["P.3"]) p.push("P.3: aceitou sem esperar"); a.por({ semanas: 20 }); b[o.indexOf("respira")].click(); b[o.indexOf("parada")].click(); if (pr()["P.3"]) p.push("P.3: aceitou a errada"); b[o.indexOf("viva")].click(); if (!pr()["P.3"]) p.push("P.3: não aceitou a certa"); }
      // a máquina: canto vivo rompe, furo redondo passa (com menos movimento, vai direto ao fim)
      if (await conferir("P.8")) { const a = M.atual(); a.por({ ds: 80 }); q(".mv-botao").click(); if (!(await ate(() => /Rompeu/.test(q(".mv-fala").textContent)))) p.push("P.8: o canto vivo não rompeu"); if (pr()["P.8"]) p.push("P.8: aceitou o canto vivo"); q('.mv-opcao[data-valor="true"]').click(); q(".mv-botao").click(); if (!(await ate(() => pr()["P.8"]))) p.push("P.8: o furo redondo não passou"); }
      // a leitura das fissuras
      if (await conferir("P.2")) for (let i = 0; i < 9; i++) { const ops = qs(".mv-respostas button"); if (ops.length !== 4 || new Set(ops.map((o) => o.textContent)).size !== 4 || ops.filter((o) => o.dataset.certa === "sim").length !== 1) p.push("P.2: opções erradas"); const erra = i === 2; ops.find((o) => o.dataset.certa === (erra ? "nao" : "sim")).click(); if (!q(".mv-respostas .mv-certa")) p.push("P.2: não mostrou a certa"); if (pr()["P.2"] && i < 6) p.push("P.2: valeu antes de quatro seguidas"); q(".mv-botao").click(); if (i === 6 && !pr()["P.2"]) p.push("P.2: quatro seguidas não valeram"); }
      guildaPeritos.abrirManual(); if (qs(".guilda-cap-feito").length !== 8) p.push("lista sem as missões cumpridas"); if (guildaPeritos.estado().lidos["P.4"] !== true) p.push("perdeu os capítulos lidos");
      return p;
    }, semFotos);
    erros.concat(achados).forEach((m) => falhou("manual " + nome + (semFotos ? " sem fotos" : ""), m));
    await ctx.close();
  }
};
