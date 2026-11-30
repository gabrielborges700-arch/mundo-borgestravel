/**
 * testes/testar.js — REDE DE PROTEÇÃO DO MUNDO BORGESTRÁVEL (etapa F2)
 *
 * Roda o site num navegador de verdade (sem você clicar em nada) e confere:
 *   1. a página abre sem erro no computador, no tablet e no celular;
 *   2. todas as 45 runas e as 7 runas negras abrem sem erro;
 *   3. todos os simuladores: cada controle no mínimo, no meio e no máximo,
 *      sem erro, sem "NaN"/"undefined" na tela e sem passar da largura;
 *   4. as missões dos simuladores que têm uma resposta conhecida;
 *   5. o Grimório do Mago acha a página certa para cada pergunta;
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
