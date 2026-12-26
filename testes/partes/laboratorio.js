/**
 * testes/partes/laboratorio.js — o simulador da runa em tela grande (js/leitura/laboratorio.js)
 * Em todas as runas: o simulador abre sem erro e sem sobrar para os lados; o desenho é largo e
 * continua à vista quando se rola até o último controle; e as outras páginas ficam como eram.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const onde = "laboratorio " + nome;
    const { pagina, erros } = await abrir(navegador, url, viewport);
    await pagina.emulateMedia({ reducedMotion: "reduce" }); // sem o virar da página, a medida é a final
    const ruins = await pagina.evaluate(async () => {
      const r = [], espera = (ms) => new Promise((ok) => setTimeout(ok, ms)), largo = innerWidth >= 1000;
      const runas = reinosDados.flatMap((b) => b.subtemas).map((x) => [x.id, abrirModalRuna])
        .concat(["E.1", "E.2", "E.3", "E.4", "E.5", "E.6", "E.7"].map((id) => [id, abrirModalRunaNegra]));
      let bancadas = 0;
      for (const [id, abre] of runas) {
        if (typeof fecharModalRuna === "function") fecharModalRuna();
        abre(id);
        const livro = document.querySelector("#modal-overlay .painel-leitura");
        if (!livro) { r.push(id + ": não abriu"); continue; }
        const aba = Array.from(livro.querySelectorAll('[role="tab"]')).find((x) => /Simul/.test(x.textContent));
        if (!aba) continue; // esta runa não tem simulador
        aba.click(); await espera(30);
        const cena = livro.querySelector(".lab-cena");
        if (!cena) continue; // simulador sem desenho: a página de sempre
        bancadas++;
        if (Array.from(livro.querySelectorAll(".sv-oculto")).some((x) => x.offsetHeight)) r.push(id + ": o painel antigo aparece junto do desenho");
        const caixa = livro.getBoundingClientRect(), c = cena.getBoundingClientRect();
        if (caixa.left < -1 || caixa.right > innerWidth + 1) r.push(id + ": o livro sai da tela");
        if (c.width < caixa.width * (largo ? 0.5 : 0.84)) r.push(id + ": desenho pequeno, " + Math.round(c.width) + " de " + Math.round(caixa.width));
        livro.querySelectorAll('.livro-abas [role="tab"], .lab-mexer input, .lab-mexer button').forEach((x) => {
          const q = x.getBoundingClientRect();
          if (q.width && (q.left < caixa.left - 1 || q.right > caixa.right + 1)) r.push(id + ": cortado " + x.textContent.trim().slice(0, 20));
        });
        const usos = Array.from(livro.querySelectorAll(".lab-mexer input, .lab-mexer button")).filter((x) => x.offsetParent);
        if (usos.length) {
          usos[usos.length - 1].scrollIntoView({ block: "end" }); await espera(10);
          const d = cena.getBoundingClientRect(), u = usos[usos.length - 1].getBoundingClientRect();
          const visto = Math.min(d.bottom, innerHeight) - Math.max(d.top, 0);
          if (visto < d.height * 0.8) r.push(id + ": o desenho some ao mexer no último controle");
          else if (!largo && u.top < d.bottom - 1) r.push(id + ": o desenho cobre o controle");
        }
        // virando a página, a capa e a janela de sempre voltam
        const hist = Array.from(livro.querySelectorAll('[role="tab"]')).find((x) => /Hist/.test(x.textContent));
        if (hist && id === "2.4") {
          hist.click(); await espera(30);
          const capa = livro.querySelector(".cr-capa, .livro-capa, .pt-capa");
          if (capa && !capa.offsetHeight) r.push(id + ": a capa não voltou na História");
          if (cena.offsetHeight) r.push(id + ": o simulador ficou aberto na História");
        }
      }
      if (bancadas < 50) r.push("só " + bancadas + " simuladores em tela grande");
      fecharModalRuna();
      return r;
    });
    ruins.slice(0, 12).forEach((x) => falhou(onde, x));
    erros.forEach((x) => falhou(onde, x));
    await pagina.close();
  }
};
