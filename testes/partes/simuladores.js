/**
 * testes/partes/simuladores.js — todos os simuladores (jornada de 26/12)
 * 1) Todo controle à vista tem de mudar o desenho: cada um vai do começo ao fim do curso,
 *    e a forma, o lugar ou a cor das peças da cena têm de mudar (mudar só um número escrito não vale).
 * 2) Toda missão e toda estrela tem solução: a receita de cada uma está em RECEITAS.
 * Só um simulador: SIM=2.4 SO=simuladores TAM=computador node testes/testar.js
 */
"use strict";
// "id=valor" move o controle deslizante; "id" aperta o botão; "~300" espera. Uma receita para a missão e uma para cada estrela.
const serie = (id, a, b, passo) => Array.from({ length: Math.round((b - a) / passo) + 1 }, (_, i) => id + "=" + (a + i * passo)).join(" ");
const RECEITAS = {
  "0.3": ["slider-vento=100 botao-reforco", "sr03-forma-red sr03-base=14 slider-vento=120", "botao-reforco slider-vento=150 sr03-altura=14 sr03-base=8 sr03-forma-quad ~400 botao-reforco sr03-base=14 sr03-forma-red"],
  "0.7": ["sr07-xl=0 sr07-xr=100 col-mais col-dir-mais sr07-xl=20 sr07-xl=0", "sr07-xl=30 sr07-xr=70", "@sorteio"],
  "0.8": ["/Pilar Esquerdo/ /Pilar Direito/ /Ombro Esquerdo/ /Ombro Direito/ /Pedra de Fecho/", "sr08-pilar=160 sr08-armacao sr08-peso=60", "sr08-peso=40 sr08-forma-ach"],
  "0.9": ["slider-forca=90 /Embaixo/", "sr09-secao-pe slider-forca=60 sr09-lupa=95 sr09-apoio-tramp", "sr09-apoio-pontas slider-forca=100 sr09-secao-pe sr09-pos=5"],
  "1.1": ["botoes-material-concreto slider-carga=60 sr11-altura=3 sr11-grossura=45", "botoes-material-madeira sr11-altura=8 sr11-grossura=15 slider-carga=60 ~600", "sr11-altura=2 sr11-grossura=45 slider-carga=100"],
  "1.2": ["sp12-aco-baixo sp12-carga=18 sp12-peca-marquise sp12-aco-cima sp12-carga=18", "sp12-altura=60 sp12-barras=5 sp12-carga=40", "sp12-barras=1 sp12-carga=16"],
  "1.3": ["sr13-forma-quadrado sr13-barras=1 sr13-forca=10", "sr13-forma-hexagono sr13-barras=3 sr13-forca=10", "sr13-forma-quadrado sr13-corda sr13-barras=2 sr13-forca=10 ~200 sr13-lado ~200"],
  "1.4": ["sr14-agua=1 sr14-agua=2", "sr14-lama sr14-base=1.7 sr14-tronco ~200", "sr14-lama sr14-base=2.8 sr14-tronco ~200"],
  "1.5": ["sr15-andares=10 sr15-chuva=0 sr15-fabrica=20", "sr15-andares=3 sr15-chuva=15 sr15-fabrica=30", "sr15-andares=2 sr15-chuva=0 sr15-fabrica=40"],
  "1.6": ["sr16-bacterias sr16-largura=0.5 sr16-dias=60", "sr16-bacterias sr16-largura=0.1 sr16-dias=60", "sr16-bacterias sr16-largura=1.2 sr16-dias=60"],
  "2.1": ["slider-medicao=74 slider-medicao=76", "sr21-pedras=10 slider-medicao=75", "sr21-instrumento-r5 sr21-pedras=10 slider-medicao=77"],
  "2.2": ["sr22-arvore sr22-cavalos=8 sr22-vacuo=50", "sr22-cavalos=8 sr22-vacuo=100 sr22-diametro=40", "sr22-vacuo=40 sr22-diametro=60"],
  "2.3": ["sr23-forca=60 sr23-modo-esmagar sr23-forca=120", "sr23-modo-puxar sr23-forca=1 sr23-risco sr23-forca=60", "sr23-mat-aco sr23-forca=40"],
  "2.4": ["sr24-empurrao=80 sr24-angulo=0 sr24-pinaculo=100", "sr24-empurrao=20 sr24-angulo=45 sr24-largura=3.2", "sr24-empurrao=80 sr24-vendaval ~200"],
  "2.5": ["sr25-jeito-soltar sr25-altura=0 sr25-soltar", "sr25-tabua=5 sr25-peso=60 sr25-altura=50 sr25-soltar", "sr25-tabua=6 sr25-peso=5 sr25-soltar"],
  "2.6": ["sp26-ritmo=2", "sp26-tipo-igual sp26-ritmo=1.1 sp26-forca=19", "sp26-amortecedor"],
  "3.1": ["sr31-tirar", "sr31-tirar sr31-no=0 sr31-no=20 sr31-no=40 sr31-no=60 sr31-no=80 sr31-no=100", "sr31-altura=120 sr31-no=50 sr31-peso=60"],
  "3.2": ["sr32-esq=90 sr32-dir=30 sr32-vai ~300", "sr32-com-sino sr32-vai ~300", "sr32-esq=90 sr32-forca=380"],
  "3.3": ["sr33-forma-barco", "sr33-parede=3 sr33-carga=12", "sr33-agua-rio sr33-parede=10 sr33-carga=5 sr33-agua-morto"],
  "3.4": ["slider-rigidez=6 slider-extensao=10 slider-rigidez=5 slider-extensao=12", "slider-rigidez=10 slider-extensao=13 sr34-mira=45 sr34-alvo-60 sr34-dispara", "slider-rigidez=6 slider-extensao=10 sr34-dispara slider-rigidez=5 slider-extensao=12 sr34-dispara"],
  "3.5": ["sp35-pos=2 sp35-grossura=2", "sp35-pos=2.5 sp35-grossura=3 sp35-peso=120", "sp35-peso=60 sp35-largar ~300"],
  "3.6": ["sr36-viga=8 sr36-apoio=30 sr36-peso=980", "sr36-gente=2 sr36-apoio=20 sr36-peso=3010", "sr36-gente=1 sr36-viga=4 sr36-apoio=100 sr36-peso=210"],
  "4.1": ["sr41-chao-tabua sr41-quem-elefante sr41-quem-salto sr41-massa=60", "sr41-chao-neve sr41-quem-raquete sr41-massa=40", "sr41-chao-tabua sr41-quem-salto sr41-massa=30"],
  "4.2": ["sr42-altura=828 sr42-anos=30", "sr42-aperto=12 sr42-folga=3 sr42-anos=30", "sr42-concreto-comum sr42-aperto=12 sr42-anos=30 sr42-folga=2"],
  "4.3": ["sr43-vilao-compressao sr43-vilao-flexao sr43-vilao-torcao sr43-vilao-cisalhamento sr43-vilao-tracao", "sr43-mat-giz sr43-forca=10 sr43-vilao-compressao ~80 sr43-vilao-flexao ~80 sr43-vilao-torcao ~80 sr43-vilao-cisalhamento ~80 sr43-vilao-tracao ~80", "sr43-mat-aco sr43-vilao-compressao ~80 sr43-vilao-flexao ~80 sr43-vilao-torcao ~80 sr43-vilao-cisalhamento ~80"],
  "4.4": ["slider-estresse=100 sr44-auto slider-estresse=20 sr44-auto", "slider-estresse=100 sr44-risco sr44-auto", "sr44-risco botao-reset slider-estresse=100 botao-ciclo botao-ciclo botao-ciclo botao-ciclo botao-ciclo slider-estresse=50 sr44-auto"],
  "4.5": ["sp45-fator=1.65", "sp45-fator=2.5 sp45-clima=130", "sp45-sabe-foguete sp45-clima=100 sp45-fator=1.25"],
  "4.6": ["sr46-pilar-pedra sr46-cabo-aco sr46-telhado-madeira sr46-gente=40", "sr46-gente=60 sr46-vento ~300", "sr46-vento sr46-gente=40 sr46-pilar-pedra sr46-cabo-corda sr46-telhado-madeira"],
  "5.1": ["sr51-contrapeso=10 sr51-vento=0 sr51-carga=3 sr51-dist=40", "sr51-contrapeso=16 sr51-erguer", "sr51-erguer sr51-contrapeso=15 sr51-vento=60 sr51-dist=15 sr51-carga=5"],
  "5.2": ["slider-vao=8 slider-carga-p=10", "slider-carga-p=20 slider-vao=4 sr52-engaste ~100", "sr52-engaste slider-vao=10 slider-carga-p=20 sr52-neve"],
  "5.3": ["sr53-dir-rolete sr53-folga=30 sr53-calor=40", "sr53-comp=100 sr53-folga=45 sr53-calor=40 sr53-calor=-30", "sr53-dir-articulado sr53-esq-engaste sr53-calor=-30"],
  "5.4": ["sp54-vao=12 sp54-altura=55", "sp54-altura=25 sp54-pilares=1 sp54-barco ~300", "sp54-pilares=0 sp54-carga=20 sp54-altura=70 sp54-barco ~300"],
  "5.5": ["sp55-mat-aco sp55-gente=60", "sp55-pula sp55-ritmo=3.1", "sp55-amortecedor"],
  "5.6": ["sr56-colunas=3 sr56-tirar", "sr56-colunas=5 sr56-ponta", "sr56-colunas=7 sr56-peso=150 sr56-tirar"],
  "6.1": ["sr61-massa=660 sr61-cabo=11.5", "sr61-cabo=20", "sr61-quem-terremoto"],
  "6.2": ["slider-estetica=70", "sr62-manut=15 slider-seguranca=80 sr62-anos sr62-anos sr62-anos sr62-anos sr62-anos sr62-tempestade", "slider-seguranca=55 sr62-tempestade"],
  "6.3": ["sr63-vao=6 sr63-viga=60 sr63-pilar=10 sr63-sapata=60", "sr63-vao=10 sr63-viga=100 sr63-pilar=14 sr63-sapata=80", "sr63-vao=6 sr63-viga=55 sr63-pilar=10 sr63-sapata=55"],
  "6.4": ["sp64-andares=18 sp64-bomba sp64-altura=30", "sp64-bomba sp64-andares=10 sp64-uso=10 sp64-altura=40", "sp64-uso=0 sp64-andares=12 sp64-luz"],
  "6.5": ["sp65-estacas=4", "sp65-estacas=0 sp65-solo-areia sp65-chuva sp65-peso=1200 sp65-lado=2.75", "sp65-chuva sp65-solo-mole sp65-peso=1600 sp65-estacas=8 sp65-lado=2.5"],
  "6.6": ["sr66-vao=480 sr66-flecha=20 sr66-flecha=40", "sr66-flecha=45 sr66-carga=200", "sr66-virar"],
  "E.1": ["spe1-lado-chapa spe1-vento=120 ~600 spe1-lado-trelica spe1-altura=10", "spe1-lado-trelica spe1-altura=10 spe1-grade spe1-vento=200", "spe1-lado-chapa spe1-altura=10 spe1-vento=120"],
  "E.2": ["spe2-avanco=10 spe2-conta-nova", "spe2-conta-velha spe2-peso=75", "spe2-peso=100 spe2-avanco=8.5"],
  "E.3": ["spe3-gente=48 spe3-tirante-um spe3-gente=100", "spe3-tirante-dois spe3-gente=44", "spe3-reforco spe3-danca spe3-gente=100"],
  "E.4": ["spe4-gente=160 spe4-amortecedor spe4-gente=280", "spe4-amortecedor spe4-gente=156", "spe4-gente=200 spe4-gente=100"],
  "E.5": ["spe5-andares=8 spe5-obra-pausas spe5-terra=300", "spe5-onde-baixo", "spe5-onde-alto spe5-terra=150"],
  "E.6": ["spe6-lastro=0 spe6-rajada=30 spe6-casco-largo spe6-rajada=50", "spe6-casco-estreito spe6-lastro=220 spe6-rajada=34", "spe6-fechar spe6-lastro=200 spe6-rajada=60"],
  "E.7": ["ponte-rocha ponte-boa ponte-caixa ponte-testar", "ponte-rasa ponte-testar ponte-topo ponte-testar ponte-rocha ponte-flamba ponte-testar", "ponte-junta ponte-testar ponte-boa ponte-lamina ponte-testar ponte-bamba ponte-testar"],
  // as runas de cálculo que ganharam a obra de verdade em cima do gráfico
  "1.7": ["rc17-vao=5 rc17-q=20 rc17-h=35 rc17-b=25", "rc17-ensaio", "rc17-vao=8 rc17-q=40 rc17-ensaio"],
  "2.7": ["rc27-v0=40 rc27-cat=5 rc27-uso-hospital rc27-h=40", "rc27-v0=50 rc27-h=80", "rc27-v0=45 rc27-uso-galpao"],
  "2.8": ["rc28-pilar rc28-h=1.6", "rc28-pilar rc28-h=1 rc28-passo=1.75", "rc28-amort"],
  "4.8": ["rc48-sx=0 rc48-sy=0", "rc48-txy=0 rc48-sx=80 rc48-romper", "rc48-mat-aco rc48-romper"],
  "6.7": ["rc67-w=900", "rc67-pilar-vento rc67-g=300", "rc67-pilar-la rc67-g=1600"],
  "6.8": ["rc68-malha=4 rc68-fina", "rc68-malha=1 rc68-puxar", "rc68-malha=4 rc68-puxar"],
  "1.8": ["rc18-h=3 rc18-n=150 " + serie("rc18-tubo", 6, 25, 1) + " rc18-mat-madeira " + serie("rc18-lado", 6, 30, 1) + " rc18-mat-alvenaria " + serie("rc18-fpk", 2, 12, 0.5), "rc18-mat-aco rc18-tubo=8 rc18-h=6 rc18-carregar", "rc18-tubo=25 rc18-h=2 rc18-carregar"],
  "3.7": ["rc37-mat-aco rc37-area=1 rc37-comp=1 rc37-forca=20", "rc37-mat-madeira rc37-forca=100", "rc37-mat-aco rc37-forca=100 rc37-soltar"],
  "4.7": ["rc47-b=5 rc47-h=20", "rc47-b=20 rc47-h=5 rc47-vao=6 rc47-carga=3", "rc47-modo-pilar rc47-h=30 rc47-e=10"],
  "5.7": ["rc57-secao=50 rc57-vao=20 rc57-pos=10", "rc57-qual-reacao rc57-pos=1.5", "rc57-qual-momento rc57-vao=40 rc57-secao=25 rc57-pos=11.5"],
  "5.8": ["rc58-l1=5 rc58-l2=5 rc58-q=48", "rc58-l1=4 rc58-l2=4 rc58-q=12 rc58-tirar", "rc58-tirar rc58-l1=4 rc58-l2=9 rc58-q=60"],
  "6.9": ["rc69-peso-leve rc69-andares=30 rc69-nucleo=7.5", "rc69-andares=40 rc69-nucleo=3 rc69-peso-pesado", "rc69-peso-leve rc69-nucleo=10 rc69-v0=45"],
};
// Controles que só trabalham depois de outro: o que apertar antes de medir.
const PREPARA = {
  "1.2": { "sp12-barras": "sp12-aco-baixo" },
  "1.3": { "sr13-barras": "sr13-forma-hexagono", "sr13-corda": "sr13-barras=1" },
  "1.8": { "rc18-lado": "rc18-mat-madeira", "rc18-esp-14": "rc18-mat-alvenaria rc18-esp-19", "rc18-esp-19": "rc18-mat-alvenaria", "rc18-fpk": "rc18-mat-alvenaria" },
  "4.7": { "rc47-n": "rc47-modo-pilar", "rc47-e": "rc47-modo-pilar" },
  "5.5": { "sp55-ritmo": "sp55-pula" },
  "E.5": { "spe5-terra": "spe5-obra-pausas spe5-andares=8", "spe5-onde-baixo": "spe5-obra-pausas spe5-andares=8 spe5-terra=120", "spe5-onde-alto": "spe5-obra-pausas spe5-andares=8 spe5-terra=120 spe5-onde-baixo" },
};
module.exports = async function ({ navegador, url, tamanhos, falhou, abrir }) {
  const so = process.env.SIM ? process.env.SIM.split(",") : null;
  const faz = async (id, receitas) => { // dentro da página
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms)), quadro = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0)));
    fecharModalRuna(); (id[0] === "E" ? abrirModalRunaNegra : abrirModalRuna)(id); livroRuna.irPara("simulador"); await espera(60);
    const P = document.querySelector("#modal-overlay .sim-painel"), ruins = [];
    for (let i = 0; i < receitas.length; i++) {
      if (receitas[i] === null) { ruins.push(id + ": falta a receita " + (i + 1)); continue; }
      for (const t of receitas[i].match(/\/[^/]+\/|\S+/g)) {
        if (t === "@sorteio") { // 0.7: sorteia e resolve pela soma dos momentos
          P.querySelector("#sr07-sorteio").click(); await quadro();
          const g = P.querySelector(".sr-mostrador").innerText.match(/(\d+) e (\d+) kN/), D = (g[1] * P.querySelector("#sr07-xl").value + g[2] * P.querySelector("#sr07-xr").value) / 100, E = +g[1] + +g[2] - D;
          for (const [q, id2] of [[E - 4, "col-"], [D - 4, "col-dir-"]]) for (let n = 0; n < Math.abs(q); n++) { P.querySelector("#" + id2 + (q > 0 ? "mais" : "menos")).click(); await quadro(); }
          continue;
        }
        if (t[0] === "~") { await espera(+t.slice(1)); continue; }
        const [k, v] = t.split("="), e = k[0] === "/" ? Array.from(P.querySelectorAll("button")).find((b) => b.offsetParent && b.textContent.includes(k.slice(1, -1))) : P.querySelector("#" + CSS.escape(k));
        if (!e || !e.offsetParent) { ruins.push(id + ": o controle " + k + " não está à vista"); continue; }
        if (v === undefined) e.click(); else { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }
        await quadro();
      }
      await espera(150);
      const feita = i ? P.querySelectorAll(".pv-desafio")[i - 1].classList.contains("pv-feito") : !!P.querySelector(".sr-missao.sr-cumprida");
      if (!feita) ruins.push(id + ": " + (i ? "a estrela " + (i + 1) : "a missão") + " não acendeu · " + (P.querySelector(".sr-mostrador") || {}).innerText + " · " + (P.querySelector(".sr-veredito") || {}).innerText);
    }
    return ruins;
  };
  const mede = async (id, preparos) => { // dentro da página: cada controle, do começo ao fim do curso
    const quadro = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0))), ruins = [];
    const abre = async () => { fecharModalRuna(); (id[0] === "E" ? abrirModalRunaNegra : abrirModalRuna)(id); livroRuna.irPara("simulador"); await quadro(); await quadro(); return document.querySelector("#modal-overlay .sim-painel"); };
    let P = await abre(); const cena = () => Array.from(P.querySelectorAll("svg")).map((g) => [g.getBoundingClientRect(), g]).sort((a, b) => b[0].width * b[0].height - a[0].width * a[0].height).map((x) => x[1])[0]; if (!cena()) return ruins;
    const retrato = () => Array.from(cena().querySelectorAll("path,rect,circle,ellipse,line,image,use,polygon,polyline")).filter((e) => !e.closest("defs,clipPath,mask") && e.checkVisibility({ opacityProperty: true }) && +getComputedStyle(e).opacity > 0.03).map((e) => {
      const b = e.getBoundingClientRect(), c = getComputedStyle(e); return { c: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], d: (e.getAttribute("d") || "").length, t: [e.tagName, e.getAttribute("href") || "", c.fill, c.stroke, Math.round(c.opacity * 8)].join() };
    });
    const mudou = (a, b) => { // quantas peças andaram 3 px ou mais, trocaram de cor, nasceram ou sumiram
      let n = Math.abs(a.length - b.length); for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i].t !== b[i].t || Math.max(...a[i].c.map((v, k) => Math.abs(v - b[i].c[k]))) >= 3) n++; return n;
    };
    const assenta = async () => { for (let i = 0; i < 4; i++) await quadro(); };
    const ids = Array.from(P.querySelectorAll("input[type=range],button[aria-pressed]")).map((e) => e.id).filter(Boolean);
    for (const k of ids) {
      P = await abre(); const e = P.querySelector("#" + CSS.escape(k)); if (!e) continue;
      for (const t of ((preparos || {})[k] || "").split(" ").filter(Boolean)) { const [q, v] = t.split("="), x = P.querySelector("#" + CSS.escape(q)); if (v === undefined) x.click(); else { x.value = v; x.dispatchEvent(new Event("input", { bubbles: true })); } await assenta(); }
      if (!e.offsetParent || e.disabled) { ruins.push(id + ": " + k + " está escondido; diga em PREPARA como chegar nele"); continue; }
      cena().scrollIntoView({ block: "center" }); await assenta();
      if (e.type === "range") {
        // com a máquina cheia um quadro pode atrasar: antes de acusar, mede outra vez com mais calma
        let n, parados; for (const calma of [0, 150]) {
          const f = []; let antes = null; for (let i = 0; i <= 4; i++) { const s = +e.step || 1; e.value = +e.min + Math.round((e.max - e.min) * i / 4 / s) * s; if (e.value === antes) continue; antes = e.value; e.dispatchEvent(new Event("input", { bubbles: true })); await assenta(); if (calma) { await new Promise((ok) => setTimeout(ok, calma)); await assenta(); } f.push(retrato()); }
          n = f.slice(1).map((x, i) => mudou(f[i], x)); parados = n.filter((x) => !x).length; if (parados < n.length && parados <= 1) break;
        }
        if (parados === n.length) ruins.push(id + ": " + k + " não muda nada no desenho"); else if (parados > 1) ruins.push(id + ": " + k + " fica parado em " + parados + " dos " + n.length + " trechos (" + n + ")");
      } else if (e.getAttribute("aria-pressed") !== "true" || !e.closest(".sr-escolha")) { const a = retrato(); e.click(); const fica = e.getAttribute("aria-pressed"); await assenta(); await quadro(); if (id !== "0.8" && e.isConnected && e.getAttribute("aria-pressed") !== fica) ruins.push(id + ": " + k + " volta sozinho depois do toque"); if (!mudou(a, retrato())) ruins.push(id + ": " + k + " não muda nada no desenho"); }
    }
    return ruins;
  };
  for (const [nome, viewport] of tamanhos) {
    let todas = null; const fila = [], paginas = [];
    await Promise.all([0, 1, 2].map(async () => { // três páginas dividem o trabalho
      const { pagina, erros } = await abrir(navegador, url, viewport); paginas.push([pagina, erros]);
      await pagina.emulateMedia({ reducedMotion: "reduce" });
      if (!todas) { todas = await pagina.evaluate(() => reinosDados.flatMap((b) => b.subtemas).map((x) => x.id).concat(["E.1", "E.2", "E.3", "E.4", "E.5", "E.6", "E.7"])); if (!fila.length) fila.push(...todas.filter((id) => !so || so.includes(id))); }
      while (fila.length) {
        const id = fila.shift(), conta = (lista) => lista.forEach((x) => falhou("simuladores " + nome, x));
        if (RECEITAS[id] && !process.env.SOMEDE) conta(await pagina.evaluate(`(${faz})(${JSON.stringify(id)}, ${JSON.stringify(RECEITAS[id])})`));
        if (!process.env.SORECEITA) conta(await pagina.evaluate(`(${mede})(${JSON.stringify(id)}, ${JSON.stringify(PREPARA[id] || null)})`));
      }
    }));
    for (const [pagina, erros] of paginas) { erros.forEach((e) => falhou("simuladores " + nome, e)); await pagina.context().close(); }
  }
};
