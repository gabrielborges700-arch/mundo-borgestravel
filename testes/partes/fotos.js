/**
 * testes/partes/fotos.js — as fotos que entraram no lugar dos desenhos:
 * Atlas em relevo, rostos, medalhas, Álbum, Bestiário, baú e selos, Torre das Eras
 * (vitral e simulações), castelo do fim da página e card de conquistas.
 * Primeiro com as fotos; depois com todas bloqueadas, quando o desenho antigo tem de voltar.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou }) {
  const completo = { andares: {} }; for (let i = 1; i <= 8; i++) completo.andares[i] = { vitoria: true };
  for (const [nome, viewport] of tamanhos) for (const semFotos of [false, true]) {
    const ctx = await navegador.newContext({ viewport, reducedMotion: "reduce" }), pagina = await ctx.newPage(), erros = [];
    const progresso = require("../progresso-veterano.json"), hoje = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
    await pagina.addInitScript((v) => { if (!localStorage.length) for (const k in v) localStorage.setItem(k, v[k]); }, Object.assign({}, progresso, {
      borgestravel_torre_eras: JSON.stringify(completo), borgestravel_arauto: JSON.stringify({ ultimaVisita: hoje, ultimoArauto: hoje }),
      borgestravel_bau: JSON.stringify({ abertos: ["bloco0", "bloco1", "bloco2", "bloco3", "bloco4", "bloco5", "bloco6"] }) }));
    pagina.on("pageerror", (e) => erros.push("erro de script: " + e.message));
    pagina.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(url)) erros.push(r.status() + " " + r.url().replace(url, "")); });
    if (semFotos) await pagina.route(/imagens\/(atlas|bau|capas|castelo|duelo|retratos|torre)\//, (r) => r.abort());
    await pagina.goto(url + "?semabertura", { waitUntil: "load" }); await pagina.waitForTimeout(900);
    const achados = await pagina.evaluate(async (sem) => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms)), q = (s, d = document) => d.querySelector(s), qs = (s) => [...document.querySelectorAll(s)], p = [];
      const ate = async (f, ms = 7000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) { /* ainda não montou */ } await espera(40); } return false; };
      const carregou = (i) => i && i.complete && i.naturalWidth > 0;
      const visivel = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === "visible";
      const quero = async (o_que, comFoto, semFoto) => { if (!(await ate(sem ? semFoto : comFoto))) p.push(o_que + (sem ? ": o desenho não voltou" : ": a foto não apareceu")); };

      // Atlas: as quatro vistas, com o mapa a tinta de reserva
      abrirAtlas();
      for (const v of ["mundo", "americas", "europa", "africaAsia"]) {
        qs(".atlas-aba").find((a) => a.dataset.vista === v).click();
        await quero("atlas " + v, () => carregou(q(".atlas-mapa-foto")) && q(".atlas-mapa-foto").src.includes(v), () => q(".atlas-mapa.sem-foto") && !q(".atlas-mapa-foto") && carregou(q(".atlas-mapa-img")));
        if (!q(".atlas-ponto, .atlas-regiao")) p.push("atlas " + v + ": sem pontos");
      }

      // rostos e medalhas: a foto por cima, o desenho escondido embaixo
      const caixa = document.createElement("div"); document.body.appendChild(caixa);
      for (const t of ["sprint", "torre", "vitoria", "derrota"]) {
        caixa.innerHTML = retratosReino.medalha(t);
        await quero("medalha " + t, () => q(".rt-foto", caixa) && q("g[display=none]", caixa), () => !q(".rt-foto", caixa) && !q("g[display=none]", caixa));
      }
      caixa.remove();
      if (!sem) {
        const nomes = ["mago", "decana", "arquivista", "estalajadeira", "cais", "moleiro", "ossaldo", "seda", "duende", "ogro", "aranha", "bruxa", "estudio", "medalha-sprint", "medalha-torre", "medalha-vitoria", "medalha-derrota"];
        await Promise.all(nomes.map(async (n) => { const i = new Image(); i.src = "imagens/retratos/" + n + ".webp"; try { await i.decode(); } catch (e) { p.push("retrato " + n + " não abriu"); } }));
      }

      // Álbum e Bestiário
      jogoExtra.abrirAlbum(); await espera(400); qs(".cl-foto").forEach((i) => { i.loading = "eager"; });
      await quero("álbum", () => qs(".cl-carta .cl-foto").length > 5 && qs(".cl-carta .cl-foto").every(carregou), () => !q(".cl-carta") && visivel(q(".ex-carta-icone")));
      jogoExtra.abrirBestiario(); await espera(400); qs(".cl-fera-foto").forEach((i) => { i.loading = "eager"; });
      await quero("bestiário", () => qs(".cl-fera .cl-fera-foto").length === 7 && qs(".cl-fera-foto").every(carregou), () => !q(".cl-fera") && visivel(q(".ex-fera-icone")));

      // baú e selos
      jogoExtra.abrirBau("bloco1");
      await quero("baú", () => q(".cl-com-bau .cl-bau") && visivel(q(".cl-bau-selo")), () => !q(".cl-com-bau") && visivel(q(".ex-bau-caixa")));
      jogoExtra.abrirMenu(); await espera(400);
      await quero("selos da pausa", () => qs(".cl-com-selo .cl-selo").length > 1, () => !q(".cl-com-selo"));

      // Torre das Eras: vitral e as três simulações
      torreEras.abrir();
      await quero("vitral", () => q(".torre-vitral.tv-com-foto"), () => q(".torre-vitral") && !q(".tv-com-foto") && visivel(q(".torre-vitral .tv-vidro")));
      for (const s of [["onda", 2], ["tanque", 4], ["corrente", 1]]) {
        torreEras.abrirSimulacao(...s);
        if (!(await ate(() => q(".torre-sim-desenho svg") && q(".torre-sim-desenho svg").childElementCount > 2))) p.push("simulação " + s[0] + " não abriu");
        await espera(500);
      }

      // castelo do fim da página: as luzes seguem o progresso
      const secao = q(".horizonte-reino"); secao.scrollIntoView();
      await quero("castelo", () => secao.classList.contains("cv-pronta") && carregou(q(".cv-base")), () => !secao.classList.contains("cv-pronta") && getComputedStyle(q(".horizonte-castelo")).opacity !== "0");
      if (!sem) {
        const ids = ["bloco0", "bloco1", "bloco2", "bloco3", "bloco4", "bloco5", "bloco6"], acesas = () => qs(".cv-luz").filter((e) => !e.hidden).length, bandeira = () => !!q(".cv-bandeira") && !q(".cv-bandeira").hidden;
        casteloVitrais.atualizar([], false); if (acesas() || bandeira()) p.push("castelo: luz acesa sem reino concluído");
        casteloVitrais.atualizar(ids.slice(0, 3), false); if (acesas() !== 3 || bandeira()) p.push("castelo: 3 reinos, " + acesas() + " luzes");
        casteloVitrais.atualizar(ids, true); if (acesas() !== 7 || !bandeira()) p.push("castelo: 7 reinos, " + acesas() + " luzes");
        if (!(await ate(() => qs(".cv-camada").length === 8 && qs("img.cv-camada").every(carregou)))) p.push("castelo: faltou uma luz");
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) p.push("a página passa do lado: " + document.documentElement.scrollWidth);

      // card de conquistas: continua dando para baixar
      abrirModalCardConquista(); await espera(1800);
      const link = q("#link-baixar-card"), tela = q("#canvas-card-conquista");
      if (!link || !/^(blob|data):/.test(link.href)) p.push("card: sem imagem para baixar (" + (link && link.href.slice(0, 40)) + ")");
      const ceu = tela.getContext("2d").getImageData(600, 90, 1, 1).data; if (!ceu[3]) p.push("card vazio");
      return p;
    }, semFotos).catch((e) => ["parou: " + e.message.split("\n")[0]]);
    achados.concat(erros).forEach((x) => falhou("fotos " + nome + (semFotos ? " (bloqueadas)" : ""), x));
    await ctx.close();
  }
};
