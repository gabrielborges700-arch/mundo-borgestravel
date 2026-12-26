/**
 * testes/partes/pericia.js — a perícia de campo da Guilda (js/expansoes/pericia-campo.js)
 * Em cada tamanho de tela e nos quatro casos: toda pista tem ponto e foto de perto; a
 * lupa acha cada uma; examinar gasta a hora certa e guarda a pista; sem horas não dá
 * para examinar mais; o laudo recebe o que foi visto; a lista antiga continua valendo;
 * sem a foto do lugar a tela cai sozinha na lista; e o Esc volta um passo de cada vez.
 */
"use strict";
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  for (const [nome, viewport] of tamanhos) {
    const { pagina, erros } = await abrir(navegador, url, viewport);
    const achados = await pagina.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms));
      const ate = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await espera(40); } return null; };
      const p = [], q = (s) => document.querySelector(s), P = periciaCampo, casos = GUILDA_DADOS.casos;
      const tecla = (key) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
      const dentro = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; };
      const carrega = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = src; });
      document.documentElement.classList.add("ex-menos-movimento"); // a lupa vai direto ao ponto
      guildaPeritos.abrir(); // a lista de casos mostra a foto de cada obra
      document.querySelectorAll(".guilda-caso-foto").forEach((i) => { i.loading = "eager"; });
      if (!(await ate(() => { const f = [...document.querySelectorAll(".guilda-caso-foto")]; return f.length === casos.length && f.every((i) => i.complete && i.naturalWidth > 300); }))) p.push("a lista da Guilda está sem as fotos dos casos");
      document.querySelectorAll(".guilda-botao-caso").forEach((b) => { if (b.offsetHeight > 60) p.push("botão do caso quebrado em várias linhas"); });
      for (const c of casos) {
        if (!P.tem(c.id)) { p.push(c.id + " ficou sem o lugar"); continue; }
        const pontos = P.LUGAR[c.id];
        for (const x of c.pistas) {
          const l = pontos[x.id]; if (!l) { p.push(c.id + ": a pista " + x.id + " não tem ponto"); continue; }
          if (l[0] < 3 || l[0] > 97 || l[1] < 6 || l[1] > 92) p.push(c.id + ": o ponto de " + x.id + " cai na beira da foto: " + l);
        }
        if (Object.keys(pontos).length !== c.pistas.length) p.push(c.id + ": ponto sobrando ou faltando");
        const fotos = await Promise.all([P.imagem(c.id, ""), P.imagem(c.id, "-m")].concat(c.pistas.map((x) => P.imagem(c.id, "-" + x.id))).map(carrega));
        if (fotos.some((w) => w < 900)) p.push(c.id + ": falta foto ou veio pequena: " + fotos);
        // entra pelo dossiê
        guildaPeritos.abrirCaso(c.id);
        const porta = q(".pcm-entrada"); if (!porta) { p.push(c.id + ": o dossiê está sem a foto de entrada"); continue; }
        porta.click();
        if (!(await ate(() => q(".pcm-pronta")))) { p.push(c.id + ": o lugar não abriu"); continue; }
        await espera(60);
        if (P.estado().sobre) p.push(c.id + ": a lupa já começa em cima de uma pista");
        ["pcm-sair", "pcm-dica", "pcm-laudo"].forEach((k) => { const b = q("." + k); if (!dentro(b)) p.push(c.id + ": botão fora da tela: " + k); else if (b.offsetHeight < 38) p.push(c.id + ": botão baixo demais: " + k + " " + b.offsetHeight); });
        // cada pista: mirar acha a certa; examinar cobra a hora certa
        for (const x of c.pistas) {
          P.mirar(x.id); await espera(20);
          const e = P.estado(); if (!e.sobre || e.sobre.id !== x.id) { p.push(c.id + ": mirar " + x.id + " achou " + (e.sobre && e.sobre.id)); continue; }
          const antes = e.j.horasRestantes; q(".pcm-cena").focus(); tecla("Enter");
          const cartao = await ate(() => !q(".pcm-cartao").hidden && q(".pcm-cartao"), 1500); if (!cartao) { p.push(c.id + ": Enter não abriu a pista " + x.id); continue; }
          if (!dentro(cartao)) p.push(c.id + ": o cartão de " + x.id + " sai da tela");
          const ex = q(".pcm-examinar");
          if (x.custo > antes) { if (ex && !ex.disabled) { ex.click(); if (P.estado().j.pistasVistas[x.id]) p.push(c.id + ": examinou " + x.id + " sem ter hora"); } tecla("Escape"); continue; }
          if (!ex) { p.push(c.id + ": sem botão de examinar em " + x.id); continue; }
          ex.click(); await espera(30);
          const j = P.estado().j;
          if (!j.pistasVistas[x.id]) p.push(c.id + ": " + x.id + " não foi guardada");
          if (Math.abs(antes - x.custo - j.horasRestantes) > 1e-6) p.push(c.id + ": " + x.id + " cobrou errado");
          const m = q(".pcm-perto-moldura"); if (!m || !m.textContent.includes(x.nome)) p.push(c.id + ": a foto de perto de " + x.id + " não abriu");
          tecla("Escape"); await espera(20);
          if (q(".pcm-lugar").classList.contains("pcm-de-perto")) p.push("Esc não fechou a foto de perto");
          if (!P.estado()) { p.push("Esc saiu do lugar inteiro"); break; }
        }
        if (!P.estado()) continue;
        if (P.estado().j.horasRestantes < 0) p.push(c.id + ": horas negativas");
        const vistas = Object.keys(P.estado().j.pistasVistas).length;
        if (document.documentElement.scrollWidth > innerWidth + 1) p.push("a página ganhou rolagem de lado");
        q(".pcm-laudo").click(); await espera(60);
        if (P.estado() || q(".pcm-lugar")) p.push(c.id + ": o lugar ficou aberto atrás do laudo");
        const jan = [].find.call(document.querySelectorAll(".gp-conteudo, .guilda-janela, [id*=guilda]"), (e) => /Laudo/.test(e.textContent)); if (!jan) p.push(c.id + ": o laudo não abriu");
        if (!vistas) p.push(c.id + ": nenhuma pista vista");
      }
      // Esc na cena volta ao dossiê; a lista continua valendo
      guildaPeritos.abrirCaso(casos[0].id); q(".pcm-entrada").click(); await ate(() => q(".pcm-pronta")); await espera(40);
      tecla("Escape"); await espera(60);
      if (q(".pcm-lugar")) p.push("Esc não saiu do lugar");
      const lista = q(".pcm-lista"); if (!lista) p.push("a lista de pistas sumiu do dossiê"); else { lista.open = true; if (lista.querySelectorAll("button").length < casos[0].pistas.length) p.push("a lista não tem todas as pistas"); }
      return p;
    });
    achados.forEach((a) => falhou("perícia " + nome, a)); erros.forEach((e) => falhou("perícia " + nome, e));
    await pagina.close();
    // sem a foto do lugar: cai na lista
    const outro = await navegador.newPage({ viewport }); await outro.route(/imagens\/pericia\/celeiro(-m)?\.webp/, (r) => r.abort());
    await outro.addInitScript(() => { try { localStorage.setItem("borgestravel_visto", "1"); } catch (e) { /* sem espaço */ } });
    await outro.goto(url + "?semabertura"); await outro.waitForFunction(() => window.guildaPeritos && window.periciaCampo);
    const caiu = await outro.evaluate(async () => { guildaPeritos.abrirCaso("celeiro"); const b = document.querySelector(".pcm-entrada"); if (b) b.click(); await new Promise((r) => setTimeout(r, 1500)); const l = document.querySelector(".pcm-lista"); return { lugar: !!document.querySelector(".pcm-lugar"), lista: !!(l && l.open) || [].some.call(document.querySelectorAll("button"), (x) => /Examinar/.test(x.textContent) && x.offsetHeight) }; });
    if (caiu.lugar || !caiu.lista) falhou("perícia " + nome, "sem a foto, não caiu na lista: " + JSON.stringify(caiu));
    await outro.close();
  }
};
