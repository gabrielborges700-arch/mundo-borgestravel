/**
 * primeiras.js (testes) — os simuladores das runas 0.1, 0.2, 0.4, 0.5 e 0.6, em que se mexe numa cena
 * Confere: o caminho certo cumpre a missão, o errado não, toda foto da cena abre e o desenho cabe na tela.
 */
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  const nota = (n) => ['[data-nota="' + n + '"]'], segue = [".p0-seguir"], tecla = (n) => [".p0-tecla", n], reino = (n) => [".p0-reino", n], obra = (n) => [".p0-fila .sr-opcao", n], ano = (a) => ["#slider-ano", "ano", a];
  const dias = (...d) => d.flatMap((p) => [...p.map(nota), segue]), respostas = (...r) => r.flatMap((n) => [nota(n), segue]);
  const boas = dias(["fundo", "barras"], ["vibrador", "lote"], ["chuva", "prumo"], ["escoras", "laje"]);
  const casos = [ // [runa, passos, cumpre a missão?]
    ["0.1", [0, 1, 2, 3, 4, 5, 6].map(reino), true],
    ["0.1", [0, 1, 2, 3, 4, 5].map(reino), false],
    ["0.2", [...boas, ...respostas("vibrador", "fundo", "chuva", "escoras")], true],
    ["0.2", [...boas, ...respostas("lote", "fundo", "chuva", "escoras")], false],
    ["0.4", [...[6, 1, 1, 8, 3, 5].map(tecla), segue, ...[1, 6, 8, 11].map(tecla)], true],
    ["0.4", [...[6, 1, 1, 8, 3, 5].map(tecla), segue, ...[1, 6, 8].map(tecla)], false],
    ["0.4", [...[0, 8, 2, 6].map(tecla)], false], // o X é a marca de outro mestre: a parede não abre
    ["0.5", [130, 560, 1440, 1900, 2026].map(ano), true],
    ["0.5", [130, 560, 1440].map(ano), false],
    ["0.6", [obra(0), ["#p06-forcas"], obra(1), obra(2), obra(3)], true],
    ["0.6", [obra(0), obra(1), obra(2), obra(3)], false]
  ];
  for (const [nome, viewport] of tamanhos) {
    const onde = "primeiras " + nome;
    const { pagina, erros } = await abrir(navegador, url, viewport);
    for (const [id, passos, cumpre] of casos) {
      const r = await pagina.evaluate(async ([id, passos]) => {
        const pausa = (ms) => new Promise((q) => setTimeout(q, ms));
        localStorage.removeItem("borgestravel_marca_pedreiro");
        abrirModalRuna(id); await pausa(80);
        const aba = [...document.querySelectorAll('#modal-overlay [role="tab"]')].find((b) => /simulador/i.test(b.textContent));
        if (!aba) return { ruim: "não achei a página do simulador" };
        aba.click(); await pausa(120);
        const caixa = document.querySelector("#modal-overlay .painel-leitura"), fotos = new Set();
        const olha = () => caixa.querySelectorAll("svg image").forEach((i) => fotos.add(i.href.baseVal));
        olha();
        for (const [sel, n, a] of passos) {
          const e = caixa.querySelectorAll(sel)[n === "ano" ? 0 : n || 0]; if (!e) return { ruim: "não achei " + sel + " " + (n || "") };
          if (e.disabled) return { ruim: sel + " está travado" };
          if (n === "ano") { e.value = a; e.dispatchEvent(new Event("input", { bubbles: true })); } else e.click();
          await pausa(60); await new Promise((q) => requestAnimationFrame(() => requestAnimationFrame(q))); olha();
        }
        await pausa(900);
        const q = caixa.querySelector(".sv-palco svg, svg.sr-desenho, .sr-moldura svg").getBoundingClientRect();
        const quebradas = (await Promise.all([...fotos].map((f) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(null); i.onerror = () => ok(f); i.src = f; })))).filter(Boolean);
        const out = { cumprida: !!caixa.querySelector(".sr-cumprida"), fotos: fotos.size, quebradas, sobra: q.width < 200 || q.left < -1 || q.right > innerWidth + 1, larga: document.documentElement.scrollWidth > innerWidth + 1, nan: /NaN|undefined|Infinity/.test(caixa.innerHTML), travada: !!caixa.querySelector(".p0-seguir[disabled]") };
        fecharModalRuna(); await pausa(250); return out;
      }, [id, passos]);
      if (r.ruim) { falhou(onde, id + ": " + r.ruim); await pagina.evaluate(() => fecharModalRuna()); continue; }
      if (r.cumprida !== cumpre) falhou(onde, id + (cumpre ? ": o caminho certo não cumpriu a missão" : ": cumpriu a missão sem terminar") + " " + JSON.stringify(passos).slice(0, 160));
      if (!r.fotos) falhou(onde, id + ": sem foto na cena");
      r.quebradas.forEach((f) => falhou(onde, id + ": a foto não abriu: " + f));
      if (r.sobra || r.larga) falhou(onde, id + ": o desenho passa da tela");
      if (r.nan) falhou(onde, id + ": conta quebrada");
      if (id === "0.4" && passos.length === 4 && !r.travada) falhou(onde, "0.4: deixou usar a marca de outro mestre");
    }
    erros.forEach((e) => falhou(onde, "erro na página: " + e));
    await pagina.close();
  }
};
