/**
 * testes/partes/diario.js — o Diário como livro aberto (js/expansoes/diario-vivo.js)
 * Em cada tamanho: nada do Diário antigo se perde, o próximo passo aparece sem rolar, o placar
 * mostra os números certos do progresso salvo e cada aventura abre a janela dela.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const f = (m) => falhou("diário " + nome, m);
    await pagina.evaluate(() => {
      const e = obterEstadoJogo(); e.xp = 300; e.missoesCompletas = ["bloco0", "bloco1"]; e.missoesBossCompletas = ["bloco0"]; e.runasFavoritas = ["1.2"]; e.notasRunas = { "1.1": "oi" };
      e.sprintRecorde = 12; e.torreRecorde = 21; e.runasNegrasLidas = ["E.1", "E.2"]; salvarEstadoJogo(e);
      localStorage.setItem("borgestravel_guilda", JSON.stringify({ casos: { celeiro: { estrelas: 3 } } }));
      localStorage.setItem("borgestravel_oficina", JSON.stringify({ niveis: { 1: { estrelas: 3 }, 101: { estrelas: 1 } } }));
    });
    const antes = await pagina.evaluate(() => JSON.stringify(Object.assign({}, localStorage)));
    await pagina.evaluate(() => abrirModalDiario());
    await pagina.waitForTimeout(700);
    const r = await pagina.evaluate(() => {
      const p = document.querySelector("#modal-diario-overlay .painel-leitura"), t = p.innerText, b = document.querySelector("#botao-proximo-passo").getBoundingClientRect(), q = p.getBoundingClientRect();
      const falta = [["Painel do Reino", /painel do reino/i], ["Progresso por reino", /progresso por reino/i], ["favoritas", /runas favoritas/i], ["Caderno", /caderno do aprendiz/i], ["Palavras", /palavras descobertas/i], ["Código", /código do aprendiz/i], ["nível", /300 de Poder Rúnico, faltam/], ["selos", /selos/]].filter((x) => !x[1].test(t)).map((x) => x[0]);
      const c = {}; p.querySelectorAll(".dv-aventura").forEach((a) => { c[a.querySelector("b").textContent] = a.querySelector("small").textContent; });
      const cortado = [...p.querySelectorAll(".dv-pagina *")].filter((e) => { const z = e.getBoundingClientRect(); return z.width && (z.left < q.left - 1 || z.right > q.right + 1); }).length;
      return { falta, c, cortado, passo: b.bottom <= Math.min(innerHeight, q.bottom) && b.top >= q.top, sobra: p.scrollWidth > p.clientWidth + 1, favorita: !!p.querySelector(".botao-favorita-diario"), nota: !!p.querySelector(".botao-nota-diario") };
    });
    if (r.falta.length) f("sumiu do Diário: " + r.falta.join(", "));
    if (!r.passo) f("o próximo passo não aparece sem rolar");
    if (r.sobra || r.cortado) f("algo passa da largura (" + r.cortado + ")");
    if (!r.favorita || !r.nota) f("favorita ou anotação sumiu");
    const certo = { "Oficina das Pontes": "2 de 18 desafios", "Guilda dos Peritos": "1 de 4 casos", "Erros Famosos": "2 de 7 histórias", "Salão dos Vitrais": "1 de 7 supremos", "Sprint Rúnico": "Recorde: 12 acertos", "Torre do Desafio": "Recorde: 21 andares", "Treino do Dia": "Falta o de hoje" };
    for (const k in certo) if (r.c[k] !== certo[k]) f(k + ": esperava “" + certo[k] + "” e veio “" + r.c[k] + "”");
    const total = Object.keys(r.c).length;
    if (total !== 9) f("esperava 9 aventuras e vieram " + total);
    if ((await pagina.evaluate(() => JSON.stringify(Object.assign({}, localStorage)))) !== antes) f("abrir o Diário mudou o progresso salvo");
    // cada aventura fecha o Diário e abre a janela dela
    for (let i = 0; i < total; i++) {
      const ok = await pagina.evaluate(async (n) => {
        if (!document.querySelector("#modal-diario-overlay")) abrirModalDiario();
        const antes = new Set(document.body.children), b = document.querySelectorAll(".dv-aventura")[n], nomeA = b.querySelector("b").textContent; b.click();
        await new Promise((z) => setTimeout(z, 500));
        const novas = [...document.body.children].filter((e) => !antes.has(e) && e.getBoundingClientRect().height > innerHeight * 0.5);
        return { nomeA, abriu: novas.length > 0 || !!document.querySelector("#modal-overlay"), fechou: !document.querySelector("#modal-diario-overlay") };
      }, i);
      if (!ok.abriu || !ok.fechou) f("“" + ok.nomeA + "” não abriu a partir do Diário");
      await pagina.reload({ waitUntil: "load" });
      await pagina.waitForFunction(() => typeof abrirModalDiario === "function" && window.diarioVivo);
      await pagina.waitForTimeout(300);
    }
    if (erros.length) f("erros no console: " + erros.slice(0, 3).join(" | "));
    console.log("• " + nome + ": Diário com " + total + " aventuras conferidas");
    await pagina.context().close();
  }
};
