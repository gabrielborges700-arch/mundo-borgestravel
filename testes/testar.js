/**
 * testes/testar.js — REDE DE PROTEÇÃO DO MUNDO BORGESTRÁVEL (etapa F2)
 *
 * Roda o site num navegador de verdade (sem você clicar em nada) e confere:
 *   1. a página abre sem erro no computador, no tablet e no celular;
 *   2. todas as runas (as 45 de leitura + as runas de cálculo) e as 7 runas
 *      negras abrem sem erro;
 *   2b. a leitura fácil: o botão "Aa" liga e desliga, e ligada nenhuma runa
 *       passa da largura nem fica com itálico;
 *   3. todos os simuladores: cada controle no mínimo, no meio e no máximo,
 *      sem erro, sem "NaN"/"undefined" na tela e sem passar da largura;
 *   4. as missões dos simuladores que têm uma resposta conhecida;
 *   5. o Grimório do Mago acha a página certa para cada pergunta;
 *   5b. as partes novas, uma por arquivo em testes/partes/ (trilha dos reinos...);
 *   6. tira prints dos 3 tamanhos em testes/prints/ (essa pasta não sobe pro site).
 *   (abre com ?semabertura para pular a tela de abertura e a visita guiada)
 *
 * COMO RODAR (no terminal, dentro da pasta do projeto):
 *   1) só na primeira vez:  npm install playwright   e depois   npx playwright install chromium
 *   2) sempre:              node testes/testar.js
 * No fim aparece "TUDO CERTO" (pode enviar) ou a lista do que quebrou.
 */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const RAIZ = path.resolve(__dirname, "..");
const PRINTS = path.join(__dirname, "prints");
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".webmanifest": "application/manifest+json" };

// Servidor simples só para o teste (o site não precisa de servidor de verdade)
function servidor() {
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split("?")[0]);
      if (p.endsWith("/")) p += "index.html";
      const arq = path.join(RAIZ, p);
      if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "Content-Type": TIPOS[path.extname(arq)] || "application/octet-stream" });
      fs.createReadStream(arq).pipe(res);
    });
    s.listen(0, () => ok(s));
  });
}

const TAMANHOS = [["computador", { width: 1440, height: 900 }], ["tablet", { width: 820, height: 1180 }], ["celular", { width: 390, height: 844 }]];
const PARTES = ["som", "trilha", "oficina", "duelo", "voo", "abertura", "polegar", "treino", "capas", "fotos", "primeira", "salao", "pericia", "torre", "laboratorio", "simuladores", "mesa", "uso", "erros", "provas", "diario", "atlas", "manual", "primeiras"];
// TAM=celular roda só um tamanho de tela
if (process.env.TAM) TAMANHOS.splice(0, 3, ...TAMANHOS.filter((t) => t[0] === process.env.TAM));
const falhas = [];
function falhou(onde, o_que) { falhas.push(onde + ": " + o_que); }

async function abrir(navegador, url, viewport) {
  const pagina = await navegador.newPage({ viewport });
  const erros = [];
  pagina.on("pageerror", (e) => erros.push("erro de script: " + e.message));
  pagina.on("console", (m) => { if (m.type() === "error") erros.push("console: " + m.text().slice(0, 200)); });
  pagina.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(url)) erros.push("arquivo não achado (" + r.status() + "): " + r.url().replace(url, "")); });
  await pagina.goto(url + "?semabertura", { waitUntil: "load" });
  await pagina.waitForTimeout(1500);
  return { pagina, erros };
}

(async () => {
  const s = await servidor();
  const url = "http://localhost:" + s.address().port + "/";
  fs.mkdirSync(PRINTS, { recursive: true });
  const navegador = await chromium.launch();

  // As partes novas ficam em testes/partes/ (SO=trilha roda só uma delas)
  const SO = process.env.SO;
  for (const parte of PARTES) if (!SO || SO === parte) await require("./partes/" + parte + ".js")({ navegador, url, tamanhos: TAMANHOS, falhou, abrir });
  if (SO) { await navegador.close(); s.close(); console.log(falhas.length ? "FALHOU:\n" + falhas.join("\n") : "TUDO CERTO"); process.exit(falhas.length ? 1 : 0); }

  for (const [nome, viewport] of TAMANHOS) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    await pagina.screenshot({ path: path.join(PRINTS, nome + "-inicio.png") });
    await pagina.screenshot({ path: path.join(PRINTS, nome + "-pagina-inteira.png"), fullPage: true });

    // A página não pode ter rolagem para o lado
    const largura = await pagina.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    if (largura[0] > largura[1] + 1) falhou(nome, "a página passa da largura da tela (" + largura[0] + " > " + largura[1] + ")");

    // Todas as runas abrem
    const runas = await pagina.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms));
      const problemas = [];
      const ids = [];
      reinosDados.forEach((b) => b.subtemas.forEach((r) => ids.push(r.id)));
      for (const id of ids) {
        try { abrirModalRuna(id); await espera(60); if (!document.getElementById("modal-overlay")) problemas.push(id + " não abriu"); fecharModalRuna(); }
        catch (e) { problemas.push(id + ": " + e.message); }
      }
      if (typeof abrirModalRunaNegra === "function" && typeof ilhaAmaldicoada !== "undefined") {
        for (const r of ilhaAmaldicoada.runasNegras) {
          try { abrirModalRunaNegra(r.id); await espera(60); fecharModalRuna(); } catch (e) { problemas.push(r.id + ": " + e.message); }
        }
      }
      return { total: ids.length, problemas };
    });
    runas.problemas.forEach((p) => falhou(nome + " / runa", p));

    // Leitura fácil (F5): o "Aa" liga e desliga; ligada, nenhuma página de runa
    // passa da largura e não sobra itálico fora dos simuladores
    const leitura = await pagina.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms));
      if (!window.leituraFacil) return ["o leitura-facil.js não carregou"];
      const problemas = [];
      const ligada = () => document.documentElement.classList.contains("leitura-facil");
      abrirModalRuna("0.1"); await espera(60);
      const aa = document.querySelector("#modal-overlay #botao-leitura-facil");
      if (!aa) problemas.push("a runa abriu sem o botão Aa");
      else {
        aa.click(); if (!ligada() || aa.getAttribute("aria-pressed") !== "true") problemas.push("o Aa não ligou");
        aa.click(); if (ligada() || aa.getAttribute("aria-pressed") !== "false") problemas.push("o Aa não desligou");
      }
      fecharModalRuna();
      leituraFacil.ligar(true);
      // sem animação: a folha que vira desliza de lado e enganaria a medida da largura
      const parado = document.createElement("style");
      parado.textContent = "*, *::before, *::after { animation: none !important; transition: none !important; }";
      document.head.appendChild(parado);
      const abrir = [];
      reinosDados.forEach((b) => b.subtemas.forEach((r) => abrir.push([r.id, () => abrirModalRuna(r.id)])));
      if (typeof ilhaAmaldicoada !== "undefined") ilhaAmaldicoada.runasNegras.forEach((r) => abrir.push([r.id, () => abrirModalRunaNegra(r.id)]));
      for (const [id, abre] of abrir) {
        abre(); await espera(40);
        const painel = document.querySelector("#modal-overlay .painel-leitura");
        for (const pg of ["historia", "segredos", "simulador", "desafio"]) {
          if (window.livroRuna) livroRuna.irPara(pg);
          if (painel.scrollWidth > painel.clientWidth + 1) problemas.push(id + " (" + pg + "): o texto passa da largura");
        }
        const inclinado = Array.from(painel.querySelectorAll("*")).find((e) => !e.closest(".sim-painel") && e.textContent.trim() && getComputedStyle(e).fontStyle !== "normal");
        if (inclinado) problemas.push(id + ": sobrou itálico em «" + inclinado.textContent.trim().slice(0, 30) + "»");
        fecharModalRuna();
      }
      parado.remove();
      leituraFacil.ligar(false);
      return problemas;
    });
    leitura.forEach((p) => falhou(nome + " / leitura fácil", p));

    // Todos os simuladores, controle por controle
    const sims = await pagina.evaluate(async () => {
      const quadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const problemas = [];
      const ids = [];
      reinosDados.forEach((b) => b.subtemas.forEach((r) => ids.push(r.id)));
      for (const id of ids) {
        let caixa;
        try { caixa = criarPainelSimulacao(id); } catch (e) { problemas.push(id + " não montou: " + e.message); continue; }
        if (!caixa) continue;
        const casca = document.createElement("div");
        casca.style.width = "100%";
        casca.appendChild(caixa);
        document.body.appendChild(casca);
        const checar = (onde) => {
          const h = caixa.innerHTML;
          const m = h.match(/.{0,50}(NaN|undefined|Infinity).{0,20}/);
          if (m) problemas.push(id + " mostra '" + m[1] + "' (" + onde + "): " + m[0].replace(/<[^>]+>/g, " "));
          if (casca.scrollWidth > casca.clientWidth + 2) problemas.push(id + " passa da largura (" + onde + ")");
        };
        await quadro(); checar("início");
        for (const s of caixa.querySelectorAll("input[type=range]")) {
          for (const v of [s.min, s.max, String((+s.min + +s.max) / 2), s.min]) {
            s.value = v; s.dispatchEvent(new Event("input", { bubbles: true })); await quadro(); checar(s.id + "=" + s.value);
          }
        }
        for (const b of caixa.querySelectorAll("button")) { b.click(); await quadro(); checar("clique " + (b.id || b.textContent.trim().slice(0, 20))); }
        casca.remove();
      }
      return problemas;
    });
    sims.forEach((p) => falhou(nome + " / simulador", p));

    erros.forEach((e) => falhou(nome, e));
    console.log("• " + nome + ": " + runas.total + " runas e os simuladores conferidos");
    await pagina.close();
  }

  // Missões com resposta conhecida + Grimório (uma vez só)
  const { pagina, erros } = await abrir(navegador, url, { width: 1280, height: 800 });
  const extra = await pagina.evaluate(async () => {
    const quadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const problemas = [];
    async function missao(id, passos) {
      if (!SIMULADORES_POR_RUNA[id]) return;
      const caixa = document.createElement("div");
      document.body.appendChild(caixa);
      SIMULADORES_POR_RUNA[id](caixa); await quadro();
      for (const [sel, v] of passos) {
        const e = caixa.querySelector(sel);
        if (!e) { problemas.push("missão " + id + ": não achei " + sel); caixa.remove(); return; }
        if (v === "clique") e.click(); else { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }
        await quadro();
      }
      if (!caixa.querySelector(".sr-cumprida")) problemas.push("missão " + id + " não foi cumprida com a resposta certa");
      caixa.remove();
    }
    await missao("2.4", [["#sr24-empurrao", 80], ["#sr24-angulo", 0], ["#sr24-pinaculo", 100]]);
    await missao("3.3", [["#sr33-mat-concreto", "clique"], ["#sr33-forma-barco", "clique"], ["#sr33-parede", 1]]);
    await missao("3.6", [["#sr36-moedas-esq", 3], ["#sr36-dist-esq", 5], ["#sr36-moedas-dir", 1], ["#sr36-dist-dir", 15]]);
    await missao("4.2", [["#sr42-altura", 828], ["#sr42-anos", 30]]);
    await missao("5.1", [["#sr51-dist", 40], ["#sr51-carga", 3]]);
    await missao("5.3", [["#sr53-dir-rolete", "clique"], ["#sr53-calor", 40]]);
    // runas de cálculo (js/calculo): só confere as etapas que estão no index.html
    await missao("3.7", [["#rc37-mat-aco", "clique"], ["#rc37-area", 1], ["#rc37-comp", 1], ["#rc37-forca", 20]]);
    await missao("4.7", [["#rc47-girar", "clique"]]);
    await missao("4.8", [["#rc48-sx", 0], ["#rc48-sy", 0], ["#rc48-txy", 40]]);
    await missao("5.7", [["#rc57-qual-momento", "clique"], ["#rc57-secao", 50], ["#rc57-pos", 10]]);
    await missao("5.8", [["#rc58-q", 50]]);
    await missao("6.7", [["#rc67-w", 400]]);
    await missao("1.7", [["#rc17-h", 35], ["#rc17-b", 25]]);
    await missao("1.8", [["#rc18-tubo", 8], ["#rc18-mat-madeira", "clique"], ["#rc18-lado", 17], ["#rc18-mat-alvenaria", "clique"], ["#rc18-fpk", 5.5]]);
    await missao("2.7", [["#rc27-uso-hospital", "clique"], ["#rc27-h", 40], ["#rc27-cat", 4]]);
    await missao("2.8", [["#rc28-pilar", "clique"]]);
    await missao("6.8", [["#rc68-fina", "clique"], ["#rc68-malha", 4]]);
    await missao("6.9", [["#rc69-andares", 30], ["#rc69-nucleo", 7.5], ["#rc69-peso-leve", "clique"]]);
    // as oito runas com simulador próprio (js/simuladores/runas/proprios.js)
    await missao("1.2", [["#sp12-aco-baixo", "clique"], ["#sp12-carga", 18], ["#sp12-peca-marquise", "clique"], ["#sp12-aco-cima", "clique"], ["#sp12-carga", 18]]);
    await missao("2.6", [["#sp26-ritmo", 2]]);
    await missao("3.5", [["#sp35-pos", 2], ["#sp35-grossura", 2]]);
    await missao("4.5", [["#sp45-fator", 1.65]]);
    await missao("5.4", [["#sp54-vao", 12], ["#sp54-altura", 55]]);
    await missao("5.5", [["#sp55-mat-aco", "clique"], ["#sp55-gente", 60]]);
    await missao("6.4", [["#sp64-andares", 18], ["#sp64-bomba", "clique"], ["#sp64-altura", 30]]);
    await missao("6.5", [["#sp65-solo-mole", "clique"], ["#sp65-estacas", 4]]);
    // e as respostas erradas que não podem passar
    async function naoPassa(id, passos) {
      const antes = problemas.length; await missao(id, passos);
      if (problemas.length === antes) problemas.push("missão " + id + " aceitou uma resposta errada"); else problemas.length = antes;
    }
    await naoPassa("1.2", [["#sp12-aco-baixo", "clique"], ["#sp12-carga", 18], ["#sp12-peca-marquise", "clique"], ["#sp12-carga", 18]]);
    await naoPassa("2.6", [["#sp26-ritmo", 1]]);
    await naoPassa("3.5", [["#sp35-pos", 3], ["#sp35-grossura", 1]]);
    await naoPassa("4.5", [["#sp45-fator", 2]]);
    await naoPassa("5.4", [["#sp54-vao", 12], ["#sp54-altura", 50]]);
    await naoPassa("5.5", [["#sp55-mat-pedra", "clique"], ["#sp55-gente", 100]]);
    await naoPassa("6.4", [["#sp64-andares", 18], ["#sp64-altura", 60]]);
    await naoPassa("6.5", [["#sp65-solo-mole", "clique"], ["#sp65-lado", 4]]);

    let grimorio = 0;
    if (window.grimorioMago) {
      const g = window.grimorioMago;
      g.ENTRADAS.forEach((e) => {
        grimorio++;
        const x = g.buscar(e.pergunta);
        if (!x.melhor || x.melhor.e.i !== e.i) problemas.push("Grimório não acha a própria pergunta: " + e.pergunta);
      });
    }
    return { problemas, grimorio };
  });
  extra.problemas.forEach((p) => falhou("missões/Grimório", p));
  erros.forEach((e) => falhou("missões/Grimório", e));
  console.log("• missões conferidas e " + extra.grimorio + " perguntas do Grimório");
  await pagina.close();

  await navegador.close();
  s.close();
  console.log("Prints em: " + PRINTS);
  if (falhas.length) {
    console.log("\n✖ " + falhas.length + " PROBLEMA(S):");
    falhas.forEach((f) => console.log("  - " + f));
    process.exit(1);
  }
  console.log("\n✔ TUDO CERTO");
})().catch((e) => { console.error(e); process.exit(2); });
