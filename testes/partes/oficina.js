/**
 * testes/partes/oficina.js — a Oficina das Pontes (js/expansoes/oficina-*.js)
 * A conta contra casos resolvidos à mão, os 12 desenhos de gabarito aprovados com três
 * estrelas, e em cada tamanho de tela: montar arrastando e tocando, desfazer, apagar,
 * testar, ganhar estrelas e Poder Rúnico, ver a conta, cair por falta de triângulo e sair com Esc.
 * No capítulo das torres (oficina-torres.js): os seis gabaritos, as torres erradas que têm de
 * cair, o equilíbrio com o vento e uma torre inteira na tela, certa e tombada.
 */
"use strict";
const perto = (a, b, folga) => Math.abs(a - b) <= (folga == null ? 0.02 : folga) * Math.max(1, Math.abs(b));

module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  // ---------- a conta, sem tela ----------
  {
    const { pagina, erros } = await abrir(navegador, url, tamanhos[0][1]);
    const r = await pagina.evaluate(() => OFICINA_NIVEIS.map((n) => {
      const g = oficinaGabarito(n), a = oficinaPontes.avaliar(n, g);
      return { id: n.id, passou: a.passa, custo: a.custo, ouro: n.ouro, ordem: n.ouro < n.prata && n.prata < n.orcamento, runa: !!document.querySelector && reinosDados.some((b) => b.subtemas.some((s) => s.id === n.runa)) };
    }));
    if (r.length !== 12) falhou("oficina", r.length + " desafios em vez de 12");
    r.forEach((n) => {
      if (!n.passou) falhou("oficina", "o gabarito do desafio " + n.id + " não passa");
      if (n.custo > n.ouro) falhou("oficina", "o gabarito do desafio " + n.id + " custa " + n.custo + " e não dá três estrelas (" + n.ouro + ")");
      if (!n.ordem) falhou("oficina", "preços fora de ordem no desafio " + n.id);
      if (!n.runa) falhou("oficina", "a runa do desafio " + n.id + " não existe");
    });
    // equilíbrio: em cada instante, a soma das reações é o peso que está na ponte
    const eq = await pagina.evaluate(() => { const n = OFICINA_NIVEIS[3], a = oficinaPontes.avaliar(n, oficinaGabarito(n)); return oficinaPontes.equilibrio ? oficinaPontes.equilibrio(n, a) : null; });
    if (eq && !perto(eq.reacoes, eq.peso, 0.001)) falhou("oficina", "reações " + eq.reacoes + " não somam o peso " + eq.peso);
    const tr = await pagina.evaluate(() => {
      const T = oficinaTorres, uma = (n, g) => T.avaliar(n, oficinaGabarito(g ? { gabarito: g } : n)), acha = (id) => OFICINA_TORRES.find((n) => n.id === id);
      const certas = OFICINA_TORRES.map((n) => {
        const a = uma(n);
        return { id: n.id, passa: a.passa, est: a.estrelas, custo: a.custo, ordem: n.ouro < n.prata && n.prata < n.orcamento, cabe: a.custo <= n.ouro, runa: reinosDados.some((b) => b.subtemas.some((s) => s.id === n.runa)) };
      });
      const erradas = {
        "sem diagonal": uma(acha(101), "2,0 2,4 m; 4,0 4,4 m"),
        "poste comprido": uma(acha(102), "2,0 2,4 m; 2,4 2,6 m; 4,0 4,4 m; 4,4 4,6 m; 2,4 4,4 m; 2,0 4,4 m; 2,4 4,6 m"),
        "base estreita": uma(acha(103), "3,0 3,3 m; 3,3 3,6 m; 5,0 5,3 m; 5,3 5,6 m; 3,3 5,3 m; 3,0 5,3 m; 5,3 3,6 m"),
        "cabo de um lado só": uma(acha(104), "0,0 6,10 c; 3,0 6,5 c"),
        "cabo perto demais": uma(acha(104), "3,0 6,10 c; 9,0 6,10 c; 3,0 6,5 c; 9,0 6,5 c")
      };
      return { certas, erradas: Object.keys(erradas).map((k) => ({ k, passa: erradas[k].passa, mec: !!erradas[k].mecanismo, arranca: !!erradas[k].arranca, uso: erradas[k].max ? erradas[k].max.uso : 0 })) };
    });
    if (tr.certas.length !== 6) falhou("oficina", tr.certas.length + " torres em vez de 6");
    tr.certas.forEach((n) => {
      if (!n.passa || n.est !== 3) falhou("oficina", "o gabarito da torre " + n.id + " não dá três estrelas");
      if (!n.ordem || !n.cabe) falhou("oficina", "preços errados na torre " + n.id);
      if (!n.runa) falhou("oficina", "a runa da torre " + n.id + " não existe");
    });
    const espera = { "sem diagonal": (x) => x.mec, "poste comprido": (x) => x.uso > 1, "base estreita": (x) => x.arranca, "cabo de um lado só": (x) => x.mec, "cabo perto demais": (x) => x.arranca };
    tr.erradas.forEach((x) => { if (x.passa || !espera[x.k](x)) falhou("oficina", "a torre errada (" + x.k + ") não falhou como devia"); });
    // o mirante resolvido à mão: treliça de 2 m por 4 m, meia carga de 4 t e meio vento de 0,8 t no alto
    const mao = await pagina.evaluate(() => { const n = OFICINA_TORRES[0], a = oficinaTorres.avaliar(n, oficinaGabarito(n)); return { N: Math.abs(a.max.N) }; });
    if (!perto(mao.N, 19.3, 0.02)) falhou("oficina", "o poste do mirante devia levar 19,3 kN e leva " + mao.N);
    erros.forEach((e) => falhou("oficina", e));
    await pagina.close();
  }

  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const eu = "oficina no " + nome, diz = (t) => falhou(eu, t);
    const xp = () => pagina.evaluate(() => obterEstadoJogo().xp);
    const naTela = (x, y) => pagina.evaluate(([x, y]) => { const e = oficinaPontes.estado(), p = oficinaDesenho.ponto(e.cam, x, y, 0), r = e.tela.getBoundingClientRect(); return [p[0] + r.left, p[1] + r.top]; }, [x, y]);
    const barras = () => pagina.evaluate(() => oficinaPontes.estado().barras.length);
    const arrastar = async (a, b) => { const p = await naTela(...a), q = await naTela(...b); await pagina.mouse.move(...p); await pagina.mouse.down(); await pagina.mouse.move((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, { steps: 3 }); await pagina.mouse.move(...q, { steps: 3 }); await pagina.mouse.up(); };
    const tocar = async (a) => { const p = await naTela(...a); await pagina.mouse.click(...p); };
    const pronto = () => pagina.waitForFunction(() => { const e = oficinaPontes.estado(); return e && e.nivel && e.cam && !document.querySelector(".of-carregando"); }, null, { timeout: 15000 });
    try {
      const xp0 = await xp();
      await pagina.click("#portal-oficina button");
      await pagina.waitForSelector(".of-visivel .of-cartao");
      const cartoes = await pagina.$$eval(".of-cartao", (l) => l.length);
      if (cartoes !== 19) diz(cartoes + " cartões em vez de 19");
      const semFoto = await pagina.$$eval(".of-cartao img", async (l) => { const r = []; for (const i of l) { i.loading = "eager"; try { await i.decode(); } catch (e) { r.push(i.src.split("/").pop()); } } return r; });
      if (semFoto.length) diz("cartão sem imagem: " + semFoto.join(", "));
      await pagina.click('.of-cartao[data-nivel="1"]'); await pronto();
      // os quatro cantos do trabalho têm de estar à vista em todos os desafios
      for (const id of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 101, 102, 103, 104, 105, 106]) {
        await pagina.evaluate((id) => oficinaPontes.entrarNoNivel(id), id); await pronto(); await pagina.waitForTimeout(150);
        const fora = await pagina.evaluate(() => {
          const e = oficinaPontes.estado(), n = e.nivel, mesa = document.querySelector(".of-mesa").getBoundingClientRect(), topo = document.querySelector(".of-carga").getBoundingClientRect(), m = [];
          const cantos = n.bases ? oficinaTorres.modelo(n, []).nos.map((q) => [q.x, q.y]) : [[0, 0], [n.vao, 0], [0, -n.baixo], [n.vao, -n.baixo], [n.vao / 2, n.alto]].concat(n.ancoras || []);
          cantos.forEach((q) => { const p = oficinaDesenho.ponto(e.cam, q[0], q[1], 0); if (p[0] < 2 || p[0] > innerWidth - 2 || p[1] > mesa.top + 4 || p[1] < topo.bottom - 24) m.push(q.join(",")); });
          const larg = [...document.querySelectorAll(".of-mesa, .of-topo, .of-mesa button")].filter((x) => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1 || x.scrollWidth > x.clientWidth + 2; }).map((x) => x.className);
          return { m, larg };
        });
        if (fora.m.length) diz("desafio " + id + ": pontos fora da vista: " + fora.m.join(" | "));
        if (fora.larg.length) diz("desafio " + id + ": passa da largura: " + fora.larg.join(", "));
      }
      // desafio 1 montado com o dedo: uma barra arrastando, as outras tocando
      await pagina.evaluate(() => oficinaPontes.entrarNoNivel(1)); await pronto();
      const g = await pagina.evaluate(() => oficinaGabarito(OFICINA_NIVEIS[0]).map((q) => [[q.x1, q.y1], [q.x2, q.y2]]));
      const ligados = new Set((await pagina.evaluate(() => { const v = OFICINA_NIVEIS[0].vao, l = []; for (let x = 0; x <= v; x += 2) l.push(x + ",0"); return l; })));
      let falta = g.slice(), arrasta = true, voltas = 0;
      while (falta.length && voltas++ < 40) {
        const i = falta.findIndex((q) => ligados.has(q[0].join()) || ligados.has(q[1].join())); if (i < 0) break;
        let [a, b] = falta.splice(i, 1)[0]; if (!ligados.has(a.join())) [a, b] = [b, a];
        if (arrasta) await arrastar(a, b); else { await tocar(a); await pagina.waitForTimeout(40); await tocar(b); }
        arrasta = !arrasta; ligados.add(a.join()); ligados.add(b.join()); await pagina.waitForTimeout(40);
      }
      const nb = await barras();
      if (nb !== g.length) diz("montei " + g.length + " barras com o dedo e ficaram " + nb);
      await pagina.click(".of-f-desfazer"); if (await barras() !== nb - 1) diz("Desfazer não tirou a última barra");
      const ult = g.find((q) => true); void ult;
      await pagina.evaluate(() => { const n = OFICINA_NIVEIS[0]; oficinaGabarito(n).forEach((q) => oficinaPontes.porBarra([q.x1, q.y1], [q.x2, q.y2], q.mat)); });
      if (await barras() !== nb) diz("repetir o desenho duplicou barras (" + await barras() + ")");
      await pagina.click(".of-testar");
      await pagina.waitForSelector(".of-resultado.of-ganhou", { timeout: 30000 });
      const est = await pagina.$$eval(".of-resultado .of-cheia", (l) => l.length);
      if (est !== 3) diz("o gabarito do desafio 1 deu " + est + " estrelas");
      if (await xp() !== xp0 + 30) diz("Poder Rúnico: esperava +30 e veio +" + (await xp() - xp0));
      await pagina.waitForTimeout(700); // o cartão sobe com uma animação
      const caixa = await pagina.$eval(".of-resultado", (e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1 && e.scrollWidth <= e.clientWidth + 1; });
      if (!caixa) diz("o resultado não cabe na tela");
      await pagina.evaluate(() => [...document.querySelectorAll(".of-res-botoes button")].find((b) => /conta/i.test(b.textContent)).click());
      await pagina.waitForSelector(".of-conta");
      if (/NaN|undefined|Infinity/.test(await pagina.$eval(".of-conta", (e) => e.textContent))) diz("a conta mostra valor inválido");
      if (await pagina.$eval(".of-conta", (e) => e.scrollWidth > e.clientWidth + 1)) diz("a conta passa da largura");
      await pagina.keyboard.press("Escape");
      // repetir não dá Poder Rúnico de novo
      await pagina.evaluate(() => { oficinaPontes.entrarNoNivel(1); }); await pronto();
      if (await barras() !== nb) diz("a ponte aprovada não ficou guardada");
      await pagina.click(".of-testar"); await pagina.waitForSelector(".of-resultado.of-ganhou", { timeout: 30000 });
      if (await xp() !== xp0 + 30) diz("repetir o desafio deu Poder Rúnico de novo");
      // sem triângulo, cai
      await pagina.evaluate(() => { oficinaPontes.entrarNoNivel(2); }); await pronto();
      await pagina.evaluate(() => { oficinaPontes.porBarra([0, 0], [2, 2], "madeira"); oficinaPontes.porBarra([2, 2], [4, 2], "madeira"); });
      await pagina.click(".of-testar"); await pagina.waitForSelector(".of-resultado:not(.of-ganhou)", { timeout: 30000 });
      if (!/tri[âa]ngulo/i.test(await pagina.$eval(".of-resultado", (e) => e.textContent))) diz("sem triângulo, o resultado não explica a falta");
      // uma torre inteira na tela: a certa aguenta o vento dos dois lados e mostra a conta
      const xp1 = await xp(), monta = async (id, g) => { await pagina.evaluate((id) => oficinaPontes.entrarNoNivel(id), id); await pronto(); await pagina.evaluate((g) => { const n = oficinaPontes.estado().nivel; oficinaPontes.estado().barras.length = 0; oficinaGabarito(g ? { gabarito: g } : n).forEach((q) => oficinaPontes.porBarra([q.x1, q.y1], [q.x2, q.y2], q.mat)); }, g || null); await pagina.click(".of-testar"); };
      await monta(101);
      await pagina.waitForSelector(".of-resultado.of-ganhou", { timeout: 40000 });
      if (await pagina.$$eval(".of-resultado .of-cheia", (l) => l.length) !== 3) diz("a torre 1 não deu três estrelas");
      if (await xp() <= xp1) diz("a torre aprovada não deu Poder Rúnico");
      await pagina.evaluate(() => [...document.querySelectorAll(".of-res-botoes button")].find((b) => /conta/i.test(b.textContent)).click());
      await pagina.waitForSelector(".of-conta");
      if (/NaN|undefined|Infinity/.test(await pagina.$eval(".of-conta", (e) => e.textContent))) diz("a conta da torre mostra valor inválido");
      if (!/equil[íi]brio de fora/i.test(await pagina.$eval(".of-conta", (e) => e.textContent))) diz("a conta da torre não mostra o equilíbrio de fora");
      if (await pagina.$eval(".of-conta", (e) => e.scrollWidth > e.clientWidth + 1)) diz("a conta da torre passa da largura");
      await pagina.keyboard.press("Escape");
      // de base estreita, tomba e diz por quê
      await monta(103, "3,0 3,3 m; 3,3 3,6 m; 5,0 5,3 m; 5,3 5,6 m; 3,3 5,3 m; 3,0 5,3 m; 5,3 3,6 m");
      await pagina.waitForSelector(".of-resultado:not(.of-ganhou)", { timeout: 40000 });
      if (!/tombou/i.test(await pagina.$eval(".of-resultado", (e) => e.textContent))) diz("a torre de base estreita não tombou");
      // Esc volta um passo de cada vez até sair
      for (let i = 0; i < 5 && await pagina.evaluate(() => oficinaPontes.aberta()); i++) { await pagina.keyboard.press("Escape"); await pagina.waitForTimeout(450); }
      if (await pagina.evaluate(() => !!document.querySelector("#oficina") || document.body.classList.contains("of-aberta"))) diz("Esc não saiu da Oficina");
      if (!/1 de 12/.test(await pagina.$eval("#portal-oficina", (e) => e.textContent))) diz("o portal não mostra a ponte aprovada");
    } catch (e) { diz("parou no meio: " + e.message.split("\n").slice(0,16).join(" · ")); }
    erros.forEach(diz);
    await pagina.close();
  }
};
