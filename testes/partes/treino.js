/**
 * testes/partes/treino.js — o Treino do Dia (js/expansoes/treino.js e js/dados/treino-figuras.js)
 * As contas das 11 figuras refeitas por outro caminho, com centenas de sorteios; a sessão
 * de cinco perguntas em cada tamanho de tela; parar no meio e voltar; os pontos uma vez por
 * dia; e as datas de revisão (1, 3, 7, 14 e 30 dias).
 */
"use strict";
const numeros = (t) => (t.replace(/−/g, "-").match(/\d+(?:,\d+)?/g) || []).map((n) => +n.replace(",", "."));
const perto = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));

// sistema linear por eliminação, para o equilíbrio dos nós
function gauss(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
    if (Math.abs(A[p][i]) < 1e-9) return null;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; for (let c = i; c < n; c++) A[k][c] -= f * A[i][c]; b[k] -= f * b[i]; }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
  return x;
}
// força em cada barra pelo método dos nós (soma das forças = 0 em cada nó)
function barrasPelosNos({ nos, barras, no }) {
  const reac = []; nos.forEach((n, i) => { if (n[2] === 3) reac.push([i, 0], [i, 1]); if (n[2] === 2) reac.push([i, 1]); });
  const N = nos.length * 2, A = Array.from({ length: N }, () => Array(N).fill(0)), b = Array(N).fill(0);
  if (barras.length + reac.length !== N) return null;
  barras.forEach(([a, c], j) => { const dx = nos[c][0] - nos[a][0], dy = nos[c][1] - nos[a][1], L = Math.hypot(dx, dy); A[2 * a][j] = dx / L; A[2 * a + 1][j] = dy / L; A[2 * c][j] = -dx / L; A[2 * c + 1][j] = -dy / L; });
  reac.forEach(([i, d], j) => { A[2 * i + d][barras.length + j] = 1; });
  b[2 * no + 1] = 10;
  return gauss(A, b);
}
// cada juiz lê só o que o jogador lê (pergunta e desenho) e diz qual opção está certa
const JUIZ = {
  gangorra: (q) => { const [m1, d1] = numeros(q.rotulo), m2 = numeros(q.pergunta)[0]; return q.opcoes.findIndex((o) => perto(numeros(o)[0], m1 * d1 / m2)); },
  quadro: (q) => (/com diagonal/.test(q.rotulo) ? 0 : 1),
  tomba: (q) => { const m = q.desenho.match(/M([\d.]+) ([\d.]+)h([\d.]+)l([\d.]+) (-[\d.]+)h/), x = +m[1], b = +m[3], d = +m[4]; return x + b / 2 + d / 2 > x + b ? 1 : 0; },
  cabo: (q) => { const [, a, b] = numeros(q.rotulo); return a < b ? 0 : 1; },
  reacao: (q) => { const [L, P, a] = numeros(q.rotulo), B = P * a / L, v = /apoio B/.test(q.pergunta) ? B : P - B; return q.opcoes.findIndex((o) => perto(numeros(o)[0], v)); },
  tensao: (q) => { const [a1, , F1, a2, , F2] = numeros(q.rotulo), d = F1 * a2 * a2 - F2 * a1 * a1; return d === 0 ? 2 : d > 0 ? 0 : 1; },
  trelica: (q) => { const x = barrasPelosNos(q.dados); if (!x) return -1; const v = x[q.dados.alvo]; return Math.abs(v) < 1e-6 ? 2 : v > 0 ? 0 : 1; },
  resultante: (q) => { const [a, b] = numeros(q.rotulo); return q.opcoes.findIndex((o) => perto(numeros(o)[0], Math.hypot(a, b))); },
  rigidez: (q) => { const [b, h] = numeros(q.pergunta); return q.opcoes.findIndex((o) => numeros(o)[0] !== undefined && perto(numeros(o)[0], (b * h ** 3) / (h * b ** 3))); },
  flambagem: (q) => { const n = /duas/.test(q.pergunta) ? 2 : 3; return q.opcoes.indexOf(n === 2 ? "Um quarto do peso" : "Um nono do peso"); },
  // soma dos momentos das cargas à esquerda de cada corte, com as reações
  momento: (q) => {
    const r = q.rotulo, cargas = /ponta solta/.test(r) ? [[1, 1]] : /espalhada/.test(r) ? Array.from({ length: 400 }, (_, i) => [(i + 0.5) / 400, 1 / 400]) : /dois pesos/.test(r) ? [[0.25, 1], [0.75, 1]] : /peso no meio/.test(r) ? [[0.5, 1]] : [[0.25, 1]];
    const engaste = /presa/.test(r), RA = engaste ? 1 : cargas.reduce((s, [a, P]) => s + P * (1 - a), 0), M0 = engaste ? -1 : 0;
    const M = Array.from({ length: 41 }, (_, i) => { const x = i / 40; return M0 + RA * x - cargas.reduce((s, [a, P]) => s + (a < x ? P * (x - a) : 0), 0); }), max = Math.max(...M.map(Math.abs));
    return q.curvas.findIndex((c) => c.every((v, i) => Math.abs(v - M[i] / max) < 0.01));
  }
};

module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  // ---------- as contas, sem tela ----------
  {
    const { pagina } = await abrir(navegador, url, tamanhos[0][1]);
    const todas = await pagina.evaluate(() => {
      const l = [], F = treinoFiguras, S = treinoDoDia.semente;
      F.ordem.forEach((tipo) => { for (let s = 1; s <= 250; s++) {
        const q = F.gerar(tipo, S(s * 7919)), cena = q.cena(), depois = q.opcoes.map((o, i) => q.cena(i)).join("");
        l.push({ tipo, s, pergunta: q.pergunta, runa: q.runa, opcoes: q.opcoes.map((o) => o.nome || o), certa: q.certa, porque: q.porque, conta: q.conta, dados: q.dados && { nos: q.dados.nos, barras: q.dados.barras, no: q.dados.no, alvo: q.dados.alvo },
          curvas: tipo === "momento" ? q.dados.ordem.map((n) => Array.from({ length: 41 }, (_, i) => q.dados.formas[n](i / 40))) : null,
          rotulo: cena.match(/aria-label="([^"]*)"/)[1], desenho: tipo === "tomba" ? cena : "", ruim: /NaN|undefined|Infinity/.test(cena + depois + q.porque + q.conta.join("")) });
      } });
      return l;
    });
    const usadas = {};
    todas.forEach((q) => {
      const onde = "treino, " + q.tipo + " (sorteio " + q.s + ")", c = JUIZ[q.tipo](q);
      if (c !== q.certa) falhou(onde, "a conta refeita dá a opção " + c + " (" + q.opcoes[c] + ") e o jogo diz " + q.opcoes[q.certa]);
      if (new Set(q.opcoes).size !== q.opcoes.length || q.opcoes.length < 2 || q.opcoes.length > 4) falhou(onde, "opções repetidas ou em número errado: " + q.opcoes.join(" | "));
      if (q.ruim) falhou(onde, "saiu NaN ou undefined no desenho ou no texto");
      (usadas[q.tipo] = usadas[q.tipo] || new Set()).add(q.opcoes[q.certa]);
    });
    Object.keys(usadas).forEach((t) => { if (usadas[t].size < 2) falhou("treino, " + t, "a resposta certa é sempre a mesma"); });
    const runas = await pagina.evaluate((l) => l.filter((id) => !reinosDados.some((b) => b.subtemas.some((s) => s.id === id))), [...new Set(todas.map((q) => q.runa))]);
    if (runas.length) falhou("treino", "runa que não existe: " + runas);

    // revisão espaçada: acertar empurra para 1, 3, 7, 14 e 30 dias; errar volta para amanhã
    const datas = await pagina.evaluate(async () => {
      const T = treinoDoDia, dias = [], base = dataDeHoje;
      const caixa = () => T.ler().caixas["fig:gangorra"];
      const dif = (d) => Math.round((new Date(d + "T12:00") - new Date(base() + "T12:00")) / 864e5);
      const fazer = (ok) => { const e = T.ler(); e.hoje = { dia: base(), itens: [{ id: "fig:gangorra", s: 5 }], resp: [], xp: 0 }; expansoesReino.gravarEstado("borgestravel_treino", e); T.abrir(); const j = T.sessao(), bs = [...document.querySelectorAll(".tr-opcao")]; bs.find((b, i) => (i === j.q.certa) === ok).click(); j.janela.fechar(); return new Promise((r) => setTimeout(r, 350)); };
      for (let i = 0; i < 6; i++) { await fazer(true); dias.push(dif(caixa().dia)); }
      await fazer(false); dias.push(dif(caixa().dia));
      // o que vence hoje vem antes da novidade
      const e = T.ler(); e.caixas = { "fig:cabo": { c: 2, dia: base() }, "fig:gangorra": { c: 3, dia: diaDeslocado(9) } };
      const l = T.escolher(e, false).map((x) => x.id);
      return { dias, l };
    });
    if (datas.dias.join() !== "1,3,7,14,30,30,1") falhou("treino", "dias até rever: " + datas.dias);
    if (!datas.l.includes("fig:cabo")) falhou("treino", "a revisão que vence hoje ficou de fora: " + datas.l);
    if (datas.l.length !== 5 || new Set(datas.l).size !== 5) falhou("treino", "a sessão não tem cinco perguntas diferentes: " + datas.l);
    await pagina.close();
  }

  // ---------- a sessão, em cada tamanho ----------
  await Promise.all(tamanhos.map(async ([nome, viewport]) => {
    const ctx = await navegador.newContext({ viewport, reducedMotion: nome === "tablet" ? "reduce" : "no-preference" }), pagina = await ctx.newPage(), erros = [], eu = "treino no " + nome, diz = (t) => falhou(eu, t);
    pagina.on("pageerror", (e) => erros.push("erro de script: " + e.message));
    pagina.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(url)) erros.push("arquivo não achado: " + r.url().replace(url, "")); });
    const carregar = async () => { await pagina.goto(url + "?semabertura", { waitUntil: "load" }); await pagina.waitForFunction(() => window.treinoDoDia && document.querySelector("#portal-treino button")); await pagina.waitForTimeout(500); };
    const sobra = () => pagina.evaluate(() => { const p = document.querySelector("#modal-treino-overlay"), m = []; if (document.documentElement.scrollWidth > innerWidth + 1) m.push("a página passa da largura"); p.querySelectorAll(".tr-corpo, .tr-opcao, .tr-svg, .tr-botoes button, .tr-conta, .tr-fim").forEach((x) => { const r = x.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) m.push(x.className.baseVal || x.className); }); p.querySelectorAll(".tr-opcao, .tr-botoes button").forEach((b) => { if (!b.disabled && b.getBoundingClientRect().height < 43) m.push("botão baixo: " + b.textContent.slice(0, 20)); }); return m; });
    const responder = (ok) => pagina.evaluate((ok) => { const j = treinoDoDia.sessao(); [...document.querySelectorAll(".tr-opcao")].find((b, i) => (i === j.q.certa) === ok).click(); }, ok);
    try {
      await carregar();
      const xp0 = await pagina.evaluate(() => obterEstadoJogo().xp);
      if (!(await pagina.evaluate(() => document.documentElement.classList.contains("tr-treino-falta")))) diz("não avisa que o treino do dia falta");
      await pagina.click("#portal-treino button"); await pagina.waitForSelector(".tr-opcao");
      for (const x of await sobra()) diz("pergunta: " + x);
      await responder(true); await pagina.waitForSelector(".tr-certa .tr-selo");
      await pagina.click(".tr-seguir"); await pagina.waitForSelector(".tr-opcao:not([disabled])");
      await responder(false); await pagina.waitForSelector(".tr-errada");
      if (!(await pagina.$(".tr-reler"))) diz("errou e não aparece a runa para reler");
      for (const x of await sobra()) diz("resposta: " + x);
      // sair no meio e voltar outro dia de uso: continua na terceira, com a mesma pergunta
      const antes = await pagina.evaluate(() => JSON.parse(localStorage.getItem("borgestravel_treino")).hoje);
      await carregar();
      await pagina.click("#portal-treino button"); await pagina.waitForSelector(".tr-opcao");
      const volta = await pagina.evaluate(() => ({ resp: treinoDoDia.sessao().resp.length, itens: treinoDoDia.ler().hoje.itens }));
      if (volta.resp !== 2) diz("voltou na pergunta " + (volta.resp + 1) + " em vez da terceira");
      if (JSON.stringify(volta.itens) !== JSON.stringify(antes.itens)) diz("as perguntas do dia mudaram ao recarregar");
      for (let i = 2; i < 5; i++) {
        if (nome === "computador") { const certa = await pagina.evaluate(() => treinoDoDia.sessao().q.certa); await pagina.keyboard.press(String(certa + 1)); } else await responder(true);
        await pagina.waitForSelector(".tr-certa"); await pagina.click(".tr-seguir");
        await pagina.waitForSelector(i < 4 ? ".tr-opcao:not([disabled])" : ".tr-fim");
      }
      const placar = await pagina.textContent(".tr-placar");
      if (!/4 de 5/.test(placar) || !/17/.test(placar)) diz("placar: " + placar);
      for (const x of await sobra()) diz("resultado: " + x);
      const ganho = await pagina.evaluate(() => obterEstadoJogo().xp) - xp0;
      if (ganho < 17) diz("ganhou " + ganho + " de Poder Rúnico em vez de 17 (mais o das conquistas)");
      // treino livre não dá pontos de novo
      const xp1 = await pagina.evaluate(() => obterEstadoJogo().xp);
      await pagina.click(".tr-mais"); await pagina.waitForSelector(".tr-opcao");
      for (let i = 0; i < 5; i++) { await responder(true); await pagina.waitForSelector(".tr-certa"); await pagina.click(".tr-seguir"); await pagina.waitForSelector(i < 4 ? ".tr-opcao:not([disabled])" : ".tr-fim"); }
      if ((await pagina.evaluate(() => obterEstadoJogo().xp)) !== xp1) diz("o treino livre deu Poder Rúnico");
      await pagina.keyboard.press("Escape"); await pagina.waitForSelector("#modal-treino-overlay", { state: "detached" });
      const fim = await pagina.evaluate(() => ({ falta: document.documentElement.classList.contains("tr-treino-falta"), portal: document.getElementById("portal-treino").textContent, dias: treinoDoDia.ler().dias.length }));
      if (fim.falta) diz("continua avisando que falta o treino"); if (!/Feito hoje/.test(fim.portal)) diz("o portal não diz que já foi feito"); if (fim.dias !== 1) diz("contou " + fim.dias + " dias");
    } catch (e) { diz(e.message.split("\n")[0]); }
    erros.forEach((e) => diz(e));
    await ctx.close();
  }));
};
