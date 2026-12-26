/**
 * erros.js (testes) — os seis erros famosos da Ilha (E.1 a E.6), refeitos com as próprias mãos
 * Confere: cada desastre acontece na medida certa, a resposta certa cumpre a missão, a errada não, a foto de fundo abre,
 * o desenho cabe na tela e a conta do Vasa bate com o que se mediu.
 */
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  // [runa, passos, cumpre a missão?]
  const C = "clique", casos = [
    ["E.1", [["#spe1-vento", 68], ["espera", "perigo"], ["#spe1-lado-trelica", C], ["#spe1-altura", 6], ["#spe1-vento", 120]], true],
    ["E.1", [["#spe1-lado-trelica", C], ["#spe1-vento", 120]], false],
    ["E.2", [["#spe2-avanco", 9], ["espera", "perigo"], ["#spe2-conta-nova", C], ["#spe2-avanco", 10]], true],
    ["E.2", [["#spe2-conta-nova", C], ["#spe2-avanco", 10]], false],
    ["E.3", [["#spe3-gente", 48], ["espera", "perigo"], ["#spe3-tirante-um", C], ["#spe3-gente", 100]], true],
    ["E.3", [["#spe3-gente", 44], ["#spe3-tirante-um", C], ["#spe3-gente", 100]], false],
    ["E.4", [["#spe4-gente", 200], ["espera", "alerta|perigo"], ["#spe4-amortecedor", C], ["#spe4-gente", 280]], true],
    ["E.4", [["#spe4-amortecedor", C], ["#spe4-gente", 280]], false],
    ["E.5", [["#spe5-andares", 6], ["espera", "perigo"], ["#spe5-obra-pausas", C], ["#spe5-andares", 8], ["#spe5-terra", 300]], true],
    ["E.5", [["#spe5-obra-pausas", C], ["#spe5-andares", 8]], false],
    ["E.6", [["#spe6-rajada", 16], ["espera", "perigo"], ["#spe6-rajada", 0], ["#spe6-casco-largo", C], ["#spe6-rajada", 50]], true],
    ["E.6", [["#spe6-rajada", 16], ["espera", "perigo"], ["#spe6-rajada", 0], ["#spe6-lastro", 240], ["#spe6-rajada", 50]], false]
  ];
  for (const [nome, viewport] of tamanhos) {
    const onde = "erros " + nome;
    const { pagina, erros } = await abrir(navegador, url, viewport);
    for (const [id, passos, cumpre] of casos) {
      const r = await pagina.evaluate(async ([id, passos]) => {
        const pausa = (ms) => new Promise((q) => setTimeout(q, ms));
        abrirModalRunaNegra(id); await pausa(80);
        const aba = [...document.querySelectorAll("#modal-overlay .livro-aba")].find((b) => /simulador/i.test(b.textContent));
        if (!aba) return { ruim: "não achei a página do simulador" };
        aba.click(); await pausa(80);
        const caixa = document.querySelector("#modal-overlay .painel-leitura");
        for (const [sel, v] of passos) {
          if (sel === "espera") { // o desastre tem de acontecer (Tacoma balança alguns segundos antes)
            const fim = Date.now() + 14000;
            while (!caixa.querySelector(".sr-veredito") || !new RegExp(v).test(caixa.querySelector(".sr-veredito").className)) { if (Date.now() > fim) return { ruim: "o desastre não aconteceu" }; await pausa(100); }
            if (id === "E.1") await pausa(9000);
            continue;
          }
          const e = caixa.querySelector(sel); if (!e) return { ruim: "não achei " + sel };
          if (e.disabled) return { ruim: sel + " está travado" };
          if (v === "clique") e.click(); else { e.value = v; if (+e.value !== v) return { ruim: sel + " não aceita " + v }; e.dispatchEvent(new Event("input", { bubbles: true })); }
          await pausa(120);
        }
        await pausa(id === "E.1" ? 1500 : 250);
        const s = caixa.querySelector("svg.sr-desenho, .sr-palco svg, .sr-moldura svg") || [...caixa.querySelectorAll("svg")].sort((a, b) => b.clientWidth - a.clientWidth)[0], q = s.getBoundingClientRect();
        const out = { cumprida: !!caixa.querySelector(".sr-cumprida"), foto: !!caixa.querySelector("image, .cr-foto, [class*=foto]"), sobra: q.left < -1 || q.right > innerWidth + 1, nan: /NaN|undefined|Infinity/.test(s.outerHTML) };
        fecharModalRuna(); await pausa(250); return out;
      }, [id, passos]);
      if (r.ruim) { falhou(onde, id + ": " + r.ruim); await pagina.evaluate(() => fecharModalRuna()); continue; }
      if (r.cumprida !== cumpre) falhou(onde, id + (cumpre ? ": a resposta certa não cumpriu a missão" : ": aceitou uma resposta errada") + " " + JSON.stringify(passos));
      if (!r.foto) falhou(onde, id + ": sem a foto de fundo");
      if (r.sobra) falhou(onde, id + ": o desenho passa da tela");
      if (r.nan) falhou(onde, id + ": conta quebrada no desenho");
    }
    // a rajada que afundou o Vasa de verdade foi de uns 15 km/h
    const v = await pagina.evaluate(() => ({ ok: simErros.contaVasa(0, false, 14, false), cai: simErros.contaVasa(0, false, 16, false) }));
    if (v.ok.afunda || !v.cai.afunda) falhou(onde, "o Vasa devia aguentar 14 km/h e afundar com 16");
    erros.forEach((e) => falhou(onde, "erro na página: " + e));
    await pagina.close();
  }
};
