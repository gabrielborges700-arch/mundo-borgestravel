/**
 * testes/partes/trilha.js — os reinos em que se entra (js/mapa/trilha-reino.js)
 * Em cada tamanho de tela: os 8 reinos abrem, toda pedra leva à runa certa,
 * ler uma runa acende a pedra e leva o herói à próxima, a Mesa e o Julgamento
 * abrem, "Ver em lista" fica guardado, e sem a imagem fica a lista de sempre.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const achados = await pagina.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms));
      const ate = async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await espera(40); } return null; };
      const p = [], q = (s) => document.querySelector(s), cena = () => q("#trilha-reino.tl-visivel");
      const tocar = (id) => q('[data-bloco-id="' + id + '"] .cabecalho-bloco').click();
      const fechado = () => !q('[id$="-overlay"]');
      const ids = reinosDados.map((b) => b.id).concat(ilhaAmaldicoada.id);
      tocar(ids[0]);
      if (!(await ate(cena))) return ["tocar no reino não abriu a trilha"];
      for (const id of ids) {
        const b = reinosDados.find((x) => x.id === id), runas = b ? b.subtemas : ilhaAmaldicoada.runasNegras;
        if (trilhaReino.aberta() !== id) trilhaReino.abrir(id);
        if (!(await ate(() => trilhaReino.aberta() === id && document.querySelectorAll("#trilha-reino").length === 1))) { p.push(id + " não abriu"); continue; }
        await espera(500);
        const pedras = document.querySelectorAll(".tl-pedra");
        if (pedras.length !== runas.length) p.push(id + ": " + pedras.length + " pedras para " + runas.length + " runas");
        pedras[1].click(); // a escolhida abre a runa no segundo toque; aqui só interessa a ficha
        for (let i = 0; i < pedras.length; i++) {
          pedras[i].click(); await espera(30);
          if (!q(".tl-ficha small").textContent.includes(runas[i].id)) p.push(id + ": a pedra " + (i + 1) + " mostra a ficha errada");
          // depois que a câmera para, a pedra escolhida tem de estar à vista
          q(".tl-palco").style.transition = "none"; await espera(20);
          const r = pedras[i].getBoundingClientRect(), f = q(".tl-ficha").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (x < 0 || x > innerWidth || y < 0 || (y > f.top && x > f.left && x < f.right)) p.push(id + ": a pedra " + runas[i].id + " ficou escondida");
          q(".tl-palco").style.transition = "";
        }
        const fx = q(".tl-ficha"); if (fx.scrollWidth > fx.clientWidth + 1) p.push(id + ": a ficha passa da largura");
      }
      // ler a 0.1 acende a pedra e passa para a 0.2
      trilhaReino.abrir("bloco0"); await ate(() => trilhaReino.aberta() === "bloco0"); await espera(600);
      document.querySelector(".tl-marco").click(); document.querySelectorAll(".tl-pedra")[0].click(); q(".tl-principal").click();
      if (!(await ate(() => q("#modal-overlay")))) p.push("Ler a runa não abriu o livro");
      await espera(200); if (q("#modal-overlay")) fecharModalRuna();
      if (!(await ate(() => q(".tl-lida")))) p.push("ler a 0.1 não acendeu a pedra");
      if (!(await ate(() => /0\.2/.test(q(".tl-ficha small").textContent)))) p.push("depois de ler a 0.1 o herói não foi para a 0.2");
      // simulador, mesa e julgamento
      document.querySelectorAll(".tl-ficha button")[1].click();
      if (!(await ate(() => q("#modal-overlay .sim-painel")))) p.push("o botão Simulador não abriu o simulador");
      fecharModalRuna(); await ate(fechado);
      q(".tl-marco").click(); if (!/Faltam/.test(q(".tl-ficha p").textContent)) p.push("o Julgamento trancado não explica quantas faltam");
      q(".tl-mesa").click(); q(".tl-principal").click();
      if (!(await ate(() => q("#modal-obra-overlay")))) p.push("a Mesa de Projeto não abriu"); else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      if (!(await ate(fechado, 1500))) { const x = q("#modal-obra-overlay"); if (x) x.remove(); p.push("Esc não fechou a Mesa por cima da trilha"); }
      if (!trilhaReino.aberta()) p.push("fechar a Mesa fechou a trilha junto");
      // lista e volta
      q(".tl-lista").click(); await espera(500);
      if (q("#trilha-reino") || armazenamentoLer("borgestravel_vista_reino") !== "lista") p.push("Ver em lista não guardou a escolha");
      const volta = q(".tl-abrir"); if (!volta) p.push("a lista ficou sem o botão Ver como trilha"); else { volta.click(); if (!(await ate(cena))) p.push("Ver como trilha não voltou"); }
      // Esc volta ao mapa (e não abre a Pausa junto)
      document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); await espera(500);
      if (q("#trilha-reino")) p.push("Esc não voltou da trilha para o mapa");
      if (q(".ex-menu")) { p.push("o Esc da trilha abriu a Pausa"); q(".ex-menu").remove(); }
      const denovo = q(".tl-abrir"); if (denovo) { denovo.click(); await ate(cena); }
      q(".tl-voltar") && q(".tl-voltar").click(); await espera(500);
      if (document.body.classList.contains("tl-aberta") || q("#trilha-reino")) p.push("Mapa não fechou a trilha");
      return p;
    });
    achados.forEach((a) => falhou(nome + " / trilha", a));
    erros.forEach((e) => falhou(nome + " / trilha", e));
    await pagina.close();
    // sem a imagem: a lista de sempre
    const p2 = await navegador.newPage({ viewport });
    await p2.route("**/imagens/trilhas/**", (r) => r.abort());
    await p2.goto(url + "?semabertura"); await p2.waitForTimeout(900);
    const lista = await p2.evaluate(async () => { document.querySelector('[data-bloco-id="bloco0"] .cabecalho-bloco').click(); await new Promise((r) => setTimeout(r, 1200)); return !document.querySelector("#trilha-reino") && !document.body.classList.contains("tl-aberta") && !!document.querySelector(".gv-gaveta"); });
    if (!lista) falhou(nome + " / trilha", "sem a imagem, a lista não abriu");
    await p2.close();
    console.log("• " + nome + ": trilhas dos 8 reinos conferidas");
  }
};
