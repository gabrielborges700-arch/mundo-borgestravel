/**
 * testes/comparar.js — COMPARADOR DE PRINTS (rede de segurança visual, 10/12/2026)
 *
 * Prova que uma reorganização do código NÃO mudou nada na tela.
 * Tira prints de várias telas (3 tamanhos) com o relógio CONGELADO, o sorteio
 * (Math.random) FIXO e sem internet. Assim dois prints do MESMO código saem
 * idênticos, pixel por pixel, e qualquer diferença é mudança de verdade.
 *
 * COMO USAR (no terminal, dentro da pasta do projeto)
 *   1) ANTES de mexer no código:   node testes/comparar.js guardar
 *      guarda os prints de referência em testes/referencia/
 *   2) DEPOIS de mexer:            node testes/comparar.js
 *      tira os prints de novo (testes/atual/) e compara com a referência.
 *      Cada tela que mudou vira uma imagem em testes/diferencas/, com os
 *      pixels diferentes em VERMELHO.
 *   Opcional: --pasta=CAMINHO tira os prints de outra cópia do site.
 *   Opcional: --so=NOME tira só as telas cujo nome contém NOME (ex.: --so=runa).
 * No fim aparece "IDÊNTICO" (pode seguir) ou a lista das telas que mudaram.
 * (Ruído da placa de vídeo conta como igual: até 2 níveis de cor (em 255), ou
 *  até 8 níveis em menos de 0,05% da tela. Invisível a olho nu. Uma tela que
 *  difere é refeita até 2 vezes antes do alarme. A página inteira sai em partes.)
 *
 * As três pastas de prints ficam só no computador (.gitignore).
 * O progresso do "veterano" vem de testes/progresso-veterano.json.
 */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const GUARDAR = args.includes("guardar");
const opcao = (nome) => { const a = args.find((x) => x.startsWith("--" + nome + "=")); return a ? a.slice(nome.length + 3) : null; };
const RAIZ = path.resolve(opcao("pasta") || path.join(__dirname, ".."));
const SO = opcao("so");
const PASTA_REF = path.join(__dirname, "referencia");
const PASTA_ATUAL = path.join(__dirname, "atual");
const PASTA_DIF = path.join(__dirname, "diferencas");
const VETERANO = JSON.parse(fs.readFileSync(path.join(__dirname, "progresso-veterano.json"), "utf8"));

const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".webmanifest": "application/manifest+json" };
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

// Horários fixos (horário de Brasília): a tarde e a noite mudam o céu do reino
const DIA = new Date("2026-12-10T15:00:00-03:00").getTime();
const NOITE = new Date("2026-12-10T22:00:00-03:00").getTime();

const TAMANHOS = [["computador", { width: 1440, height: 900 }], ["tablet", { width: 820, height: 1180 }], ["celular", { width: 390, height: 844 }]];

// Cada tela: progresso (novato ou veterano), horário, e o que fazer antes do print
// (clique pelo próprio DOM: o Mago e o Diário flutuam e nunca ficam "parados" para o clique do Playwright)
const clicar = (seletor) => async (p) => {
  const achou = await p.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, seletor);
  if (!achou) throw new Error("não achei " + seletor);
};
const rodar = (codigo) => async (p) => { await p.evaluate(codigo); };
const TELAS = [
  { nome: "inicio" },
  { nome: "inteira", inteira: true },
  { nome: "noite", hora: NOITE },
  { nome: "menos-movimento", reduzido: true },
  { nome: "veterano-inicio", veterano: true },
  { nome: "veterano-inteira", veterano: true, inteira: true },
  { nome: "runa", acao: rodar("abrirModalRuna('0.1')") },
  { nome: "runa-simulador", veterano: true, acao: rodar("abrirModalRuna('2.4')") },
  { nome: "runa-negra", acao: rodar("abrirModalRunaNegra('E.1')") },
  { nome: "diario", veterano: true, acao: clicar("#botao-diario") },
  { nome: "atlas", acao: clicar("#botao-atlas-hero") },
  { nome: "cronica", acao: clicar("#botao-cronica-hero") },
  { nome: "mago", acao: clicar(".avatar-mago") },
  { nome: "professor", acao: rodar("location.hash = '#professor'") },
  { nome: "reino-aberto", veterano: true, acao: clicar("[data-bloco-id] .cabecalho-bloco") },
  { nome: "sprint", veterano: true, acao: rodar("abrirModalSprint()") },
];

// Sorteio fixo: o mesmo Math.random a cada visita (estrelas, viajantes, perguntas)
function sorteioFixo() {
  let s = 20261210;
  Math.random = function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Rolagem instantânea: a rolagem "suave" anda no relógio REAL e o print pegaria
// a página no meio do caminho (cada vez num ponto diferente)
function rolagemInstantanea() {
  const sem = (o) => (o && typeof o === "object" ? Object.assign({}, o, { behavior: "instant" }) : o);
  [window, Element.prototype].forEach((alvo) => ["scrollTo", "scroll", "scrollBy"].forEach((m) => {
    const original = alvo[m];
    if (typeof original === "function") alvo[m] = function (a, ...resto) { return original.call(this, sem(a), ...resto); };
  }));
  const siv = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (a) { return siv.call(this, sem(a)); };
  // conta os avisos de rolagem do navegador (o teste espera o aviso chegar)
  window.__rolagens = 0;
  window.addEventListener("scroll", () => { window.__rolagens++; }, { passive: true, capture: true });
  document.addEventListener("DOMContentLoaded", () => {
    const s = document.createElement("style");
    s.textContent = "*, html { scroll-behavior: auto !important; }";
    document.head.appendChild(s);
  });
}
// As animações SMIL dos SVG (viajantes nas estradas) também andam no relógio real:
// antes do print, todas param no instante zero
function congelarSVG() {
  document.querySelectorAll("svg").forEach((s) => { try { s.pauseAnimations(); s.setCurrentTime(0); } catch (e) {} });
}
function progressoInicial(dados) {
  try { localStorage.clear(); Object.keys(dados).forEach((k) => localStorage.setItem(k, dados[k])); } catch (e) {}
}

async function tirarPrint(navegador, base, nomeTamanho, viewport, tela, pasta) {
  const contexto = await navegador.newContext({
    viewport, deviceScaleFactor: 1, locale: "pt-BR", timezoneId: "America/Sao_Paulo",
    reducedMotion: tela.reduzido ? "reduce" : "no-preference",
  });
  const hora = tela.hora || DIA;
  await contexto.clock.install({ time: hora });
  await contexto.route((u) => !u.href.startsWith(base), (r) => r.abort()); // sem internet: só o site local
  await contexto.addInitScript(sorteioFixo);
  await contexto.addInitScript(rolagemInstantanea);
  await contexto.addInitScript(progressoInicial, tela.veterano ? VETERANO : {});
  const pagina = await contexto.newPage();
  await pagina.clock.pauseAt(hora + 1000);
  const erros = [];
  pagina.on("pageerror", (e) => erros.push("erro de script: " + e.message));

  await pagina.goto(base + "?semabertura", { waitUntil: "load" });
  // Primeiro o navegador diz o que está na tela (IntersectionObserver anda no
  // tempo REAL); só depois o relógio congelado anda. Na ordem contrária, a
  // "rede de segurança" do revelar.js às vezes mostrava tudo, às vezes não.
  await pagina.waitForTimeout(400);
  await pagina.clock.runFor(3000);
  await pagina.waitForTimeout(250);
  if (tela.acao) {
    try { await tela.acao(pagina); } catch (e) { erros.push("não consegui abrir: " + e.message.split("\n")[0]); }
    // As transições do CSS (o voo da câmera do mapa leva 0,9 s) andam no tempo
    // REAL, e quem acende a gema do reino é o IntersectionObserver no meio do voo
    await pagina.waitForTimeout(1300);
    // A gema acesa na barra dos reinos é decidida DURANTE o voo da câmera (defeito
    // antigo, anotado para a etapa O3): no fim do voo, o site confere de novo
    await pagina.evaluate(() => { if (typeof reobservarSecaoAtiva === "function") reobservarSecaoAtiva(); });
    await pagina.waitForTimeout(250);
    await pagina.clock.runFor(2000);
    await pagina.waitForTimeout(250);
  }
  await pagina.clock.runFor(500);

  // As estrelinhas do céu (efeitos.js) piscam sozinhas e ficavam 1 tom diferentes
  // a cada print: são enfeite sorteado, então saem da comparação (só elas)
  await pagina.addStyleTag({ content: "#fundo-magico .estrela { visibility: hidden !important; }" });
  const arquivos = [];
  const print = async (nome) => {
    // Um último aviso de "rolou": quem se move com a rolagem (lua, estrelas)
    // recalcula na posição FINAL (um aviso atrasado deixava a estrela torta)
    await pagina.evaluate(() => window.dispatchEvent(new Event("scroll")));
    await pagina.clock.runFor(300);
    await pagina.evaluate(congelarSVG);
    const arquivo = nomeTamanho + "-" + nome + ".png";
    await pagina.screenshot({ path: path.join(pasta, arquivo), animations: "disabled", caret: "hide" });
    arquivos.push(arquivo);
  };
  if (!tela.inteira) await print(tela.nome);
  else {
    // A PÁGINA INTEIRA em partes, rolando como quem lê (o print "fullPage" do
    // navegador redimensiona a tela no meio da captura e pegava estados de passagem)
    const altura = await pagina.evaluate(() => document.documentElement.scrollHeight);
    for (let parte = 1, y = 0; ; parte++, y += viewport.height) {
      const antes = await pagina.evaluate((y) => {
        const r = { avisos: window.__rolagens, mudou: Math.round(window.scrollY) !== Math.min(y, document.documentElement.scrollHeight - innerHeight) };
        window.scrollTo(0, y);
        return r;
      }, y);
      // o aviso "rolou" do navegador chega em tempo REAL: espera ele chegar
      // (no celular ele recolhe os botões flutuantes, que voltam 0,7 s depois)
      for (let i = 0; antes.mudou && i < 40; i++) {
        if ((await pagina.evaluate(() => window.__rolagens)) > antes.avisos) break;
        await pagina.waitForTimeout(25);
      }
      await pagina.waitForTimeout(150);
      await pagina.clock.runFor(1000);
      await pagina.waitForTimeout(100);
      await print(tela.nome + "-" + parte);
      if (y + viewport.height >= altura || parte >= 12) break;
    }
  }
  await contexto.close();
  return { erros, arquivos };
}

// Compara dois PNG dentro do próprio navegador (sem biblioteca nova)
async function compararImagens(pagina, arqA, arqB) {
  const a = "data:image/png;base64," + fs.readFileSync(arqA).toString("base64");
  const b = "data:image/png;base64," + fs.readFileSync(arqB).toString("base64");
  return pagina.evaluate(async ([a, b]) => {
    const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
    const [ia, ib] = await Promise.all([carregar(a), carregar(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) {
      return { diferentes: -1, tamanho: ia.width + "×" + ia.height + " → " + ib.width + "×" + ib.height };
    }
    const w = ia.width, h = ia.height;
    const ca = new OffscreenCanvas(w, h).getContext("2d"); ca.drawImage(ia, 0, 0);
    const cb = new OffscreenCanvas(w, h).getContext("2d"); cb.drawImage(ib, 0, 0);
    const da = ca.getImageData(0, 0, w, h).data, db = cb.getImageData(0, 0, w, h).data;
    const saida = new ImageData(w, h); const o = saida.data;
    let diferentes = 0, maior = 0;
    for (let i = 0; i < da.length; i += 4) {
      // até 2 níveis de 255 por cor é ruído da placa de vídeo (invisível a olho nu)
      const muda = Math.abs(da[i] - db[i]) > 2 || Math.abs(da[i + 1] - db[i + 1]) > 2 || Math.abs(da[i + 2] - db[i + 2]) > 2 || Math.abs(da[i + 3] - db[i + 3]) > 2;
      if (muda) {
        diferentes++; o[i] = 255; o[i + 1] = 0; o[i + 2] = 0; o[i + 3] = 255;
        maior = Math.max(maior, Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]));
      }
      else { const cinza = (da[i] + da[i + 1] + da[i + 2]) / 3; o[i] = o[i + 1] = o[i + 2] = 255 - (255 - cinza) * 0.25; o[i + 3] = 255; }
    }
    if (!diferentes) return { diferentes: 0 };
    // RUÍDO: diferença fraca (até 8 níveis) E minúscula (menos de 0,05% da tela).
    // Mudança de verdade (algo que andou, sumiu ou trocou de cor) é forte ou grande.
    if (maior <= 8 && diferentes < w * h * 0.0005) return { diferentes: 0, ruido: diferentes };
    const cc = new OffscreenCanvas(w, h); cc.getContext("2d").putImageData(saida, 0, 0);
    const blob = await cc.convertToBlob({ type: "image/png" });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return { diferentes, total: w * h, imagem: btoa(bin) };
  }, [a, b]);
}

const iguais = async (pg, a, b) => fs.existsSync(a) && fs.existsSync(b) && (await compararImagens(pg, a, b)).diferentes === 0;
const copiar = (de, para) => fs.copyFileSync(de, para);

(async () => {
  const pasta = GUARDAR ? PASTA_REF : PASTA_ATUAL;
  if (!GUARDAR && !fs.existsSync(PASTA_REF)) {
    console.log("Ainda não há referência. Rode primeiro (no código ANTIGO):  node testes/comparar.js guardar");
    process.exit(2);
  }
  // começa do zero (sem prints velhos); com --so, só as telas pedidas são refeitas
  if (!SO) fs.rmSync(pasta, { recursive: true, force: true });
  fs.mkdirSync(pasta, { recursive: true });
  if (!GUARDAR) fs.rmSync(PASTA_DIF, { recursive: true, force: true });
  const RASCUNHO = [path.join(__dirname, "atual", "_conferir1"), path.join(__dirname, "atual", "_conferir2")];
  RASCUNHO.forEach((r) => { fs.rmSync(r, { recursive: true, force: true }); fs.mkdirSync(r, { recursive: true }); });

  const s = await servidor();
  const base = "http://localhost:" + s.address().port + "/";
  const navegador = await chromium.launch();
  const comparador = await navegador.newPage();
  const problemas = [], mudaram = [], instaveis = [];
  let total = 0;

  for (const [nomeTamanho, viewport] of TAMANHOS) {
    for (const tela of TELAS) {
      const nomeTela = nomeTamanho + "-" + tela.nome;
      if (SO && !nomeTela.includes(SO)) continue;
      const r = await tirarPrint(navegador, base, nomeTamanho, viewport, tela, pasta);
      r.erros.forEach((e) => problemas.push(nomeTela + ": " + e));
      total += r.arquivos.length;

      if (GUARDAR) {
        // A referência precisa ser ESTÁVEL: tira de novo; se mudar, a 3ª decide (2 de 3)
        const r2 = await tirarPrint(navegador, base, nomeTamanho, viewport, tela, RASCUNHO[0]);
        const diferentes = [];
        for (const arq of r.arquivos) if (!(await iguais(comparador, path.join(pasta, arq), path.join(RASCUNHO[0], arq)))) diferentes.push(arq);
        if (r2.arquivos.length !== r.arquivos.length) instaveis.push(nomeTela + " (o número de partes variou)");
        if (diferentes.length) {
          await tirarPrint(navegador, base, nomeTamanho, viewport, tela, RASCUNHO[1]);
          for (const arq of diferentes) {
            const [a, b, c] = [path.join(pasta, arq), path.join(RASCUNHO[0], arq), path.join(RASCUNHO[1], arq)];
            if (await iguais(comparador, a, c)) continue;          // 1ª = 3ª: fica a 1ª
            if (await iguais(comparador, b, c)) { copiar(c, a); continue; } // 2ª = 3ª: fica a 3ª
            instaveis.push(arq);
          }
        }
        continue;
      }

      // Comparação: o que diferir é refeito até 2 vezes (o tempo real às vezes
      // pega uma animação de passagem; mudança de verdade aparece TODA vez)
      let pendentes = [];
      for (const arq of r.arquivos) {
        const ref = path.join(PASTA_REF, arq);
        if (!fs.existsSync(ref)) { mudaram.push(arq + ": não existe na referência"); continue; }
        if (!(await iguais(comparador, ref, path.join(pasta, arq)))) pendentes.push(arq);
      }
      for (let tentativa = 0; pendentes.length && tentativa < 2; tentativa++) {
        await tirarPrint(navegador, base, nomeTamanho, viewport, tela, RASCUNHO[0]);
        const ainda = [];
        for (const arq of pendentes) {
          if (await iguais(comparador, path.join(PASTA_REF, arq), path.join(RASCUNHO[0], arq))) copiar(path.join(RASCUNHO[0], arq), path.join(pasta, arq));
          else ainda.push(arq);
        }
        pendentes = ainda;
      }
      for (const arq of pendentes) {
        const d = await compararImagens(comparador, path.join(PASTA_REF, arq), path.join(pasta, arq));
        if (d.diferentes === -1) { mudaram.push(arq + ": o tamanho mudou (" + d.tamanho + ")"); continue; }
        fs.mkdirSync(PASTA_DIF, { recursive: true });
        fs.writeFileSync(path.join(PASTA_DIF, arq), Buffer.from(d.imagem, "base64"));
        mudaram.push(arq + ": " + d.diferentes + " pixels diferentes (" + (100 * d.diferentes / d.total).toFixed(3) + "%)");
      }
    }
    console.log("• " + nomeTamanho + ": prints " + (GUARDAR ? "tirados e conferidos" : "comparados"));
  }
  // as partes da página inteira que sumiram (a página encurtou)
  if (!GUARDAR && !SO) {
    for (const arq of fs.readdirSync(PASTA_REF)) if (!fs.existsSync(path.join(pasta, arq))) mudaram.push(arq + ": não foi tirado agora (a página encurtou?)");
  }
  await navegador.close(); s.close();
  RASCUNHO.forEach((r) => fs.rmSync(r, { recursive: true, force: true }));

  if (GUARDAR) {
    console.log("\nReferência guardada: " + total + " prints em " + PASTA_REF);
    if (instaveis.length) { console.log("\n⚠ Telas instáveis (mudam sozinhas; a comparação delas pode dar alarme falso):"); instaveis.forEach((p) => console.log("  - " + p)); }
    if (problemas.length) { console.log("\nAvisos:"); problemas.forEach((p) => console.log("  - " + p)); }
    return;
  }
  problemas.forEach((p) => mudaram.push(p));
  if (mudaram.length) {
    console.log("\n✖ " + mudaram.length + " TELA(S) MUDARAM:");
    mudaram.forEach((m) => console.log("  - " + m));
    if (fs.existsSync(PASTA_DIF)) console.log("Veja em vermelho: " + PASTA_DIF);
    process.exit(1);
  }
  console.log("\n✔ IDÊNTICO: " + total + " prints iguais à referência, pixel por pixel");
})().catch((e) => { console.error(e); process.exit(2); });
