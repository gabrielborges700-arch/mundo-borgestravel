/**
 * testes/partes/mesa.js — a Mesa de Projeto em tela grande (js/desafios/obras-mesa.js)
 * Nas sete obras: a janela cabe na tela; o desenho e o botão de erguer continuam à vista em
 * todas as escolhas e medidas; o teste leva ao laudo, que toma o lugar das escolhas; e o
 * botão do laudo devolve a mesa.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const onde = "mesa " + nome;
    const { pagina, erros } = await abrir(navegador, url, viewport);
    await pagina.emulateMedia({ reducedMotion: "reduce" });
    const ruins = await pagina.evaluate(async () => {
      const r = [], espera = (ms) => new Promise((ok) => setTimeout(ok, ms)), largo = innerWidth >= 1000;
      obrasReino.DURACAO_ESTAGIO = 40; obrasReino.DURACAO_ERGUER = 40;
      for (const id of obrasReino.ORDEM) {
        obrasReino.abrirModalObra(id); await espera(60);
        const j = document.querySelector(".ob-janela.om"), q = (s) => j.querySelector(s);
        if (!j) { r.push(id + ": a mesa não abriu em tela grande"); continue; }
        const caixa = j.getBoundingClientRect(), cena = q("#ob-cena");
        if (caixa.left < -1 || caixa.right > innerWidth + 1 || caixa.bottom > innerHeight + 1 || j.scrollWidth > j.clientWidth + 1) r.push(id + ": a mesa sai da tela");
        if (cena.getBoundingClientRect().width < caixa.width * (largo ? 0.55 : 0.88)) r.push(id + ": desenho pequeno");
        const vista = (quem) => {
          const d = cena.getBoundingClientRect(), b = q("#ob-erguer").getBoundingClientRect();
          if (Math.min(d.bottom, innerHeight) - Math.max(d.top, 0) < d.height * 0.9) r.push(id + ": o desenho some em " + quem);
          if (b.bottom > innerHeight + 1 || b.top < 0) r.push(id + ": o botão de erguer some em " + quem);
        };
        for (const c of Array.from(j.querySelectorAll(".ob-cartas")).map((x) => x.id)) {
          const carta = document.getElementById(c).querySelector(".ob-carta");
          carta.scrollIntoView({ block: "center" }); carta.click(); await espera(20); vista(c);
          if (!document.getElementById(c).querySelector('[aria-pressed="true"]')) r.push(id + ": a carta não ficou marcada");
        }
        for (const a of j.querySelectorAll('.ob-ajuste input')) {
          a.focus(); await espera(20); vista(a.id);
          const p = a.getBoundingClientRect(), topo = document.elementFromPoint(p.left + p.width / 2, p.top + p.height / 2);
          if (topo !== a) r.push(id + ": " + a.id + " fica coberto por " + (topo && (topo.id || topo.className)));
        }
        // o projeto pode passar do orçamento: baixa as medidas até caber
        for (let k = 0; k < 30 && q("#ob-erguer").disabled; k++) j.querySelectorAll('.ob-ajuste input').forEach((a) => { a.stepDown(); a.dispatchEvent(new Event("input", { bubbles: true })); });
        if (q("#ob-erguer").disabled) { r.push(id + ": não dá para erguer"); continue; }
        q("#ob-erguer").click(); await espera(420);
        if (!q(".ob-laudo")) await espera(600);
        if (!q(".ob-laudo")) { r.push(id + ": sem laudo"); continue; }
        if (q(".ob-secao").offsetHeight || q("#ob-erguer").offsetHeight) r.push(id + ": as escolhas continuam embaixo do laudo");
        if (q("#ob-m-medidor").textContent === "—" || !q("#ob-medidores").offsetHeight) r.push(id + ": medidores vazios no laudo");
        q("#ob-voltar").click(); await espera(30);
        if (q(".ob-laudo") || !q(".ob-secao").offsetHeight || !q("#ob-erguer").offsetHeight) r.push(id + ": a mesa não voltou depois do laudo");
      }
      obrasReino.fecharModalObra();
      if (document.querySelector(".ob-overlay")) r.push("a mesa não fechou");
      return r;
    });
    ruins.slice(0, 12).forEach((x) => falhou(onde, x));
    erros.forEach((x) => falhou(onde, x));
    await pagina.close();
  }
};
