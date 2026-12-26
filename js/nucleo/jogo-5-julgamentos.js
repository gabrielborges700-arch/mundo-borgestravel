/**
 * jogo-5-julgamentos.js — Sistema de jogo, parte 5 de 5:
 * Julgamento do Reino e Julgamento Supremo (as missões dos blocos) e a
 * inicialização do jogo quando a página termina de carregar.
 * (O que fica salvo e a concessão de XP estão no jogo-1-estado.js.)
 */

// Funções deste arquivo que avisam quando rodam (base.js): outros arquivos
// se inscrevem com depoisDeRodar("nome", ...) em vez de embrulhar a função.
anunciarFuncao("aposRenderizarBlocos");       // cadeados, painel-reino, horizonte, revelar, vida, mapa-mundo, obras, relogio, estradas, mapa-jogo, acabamento, gaveta, jogo-extra
anunciarFuncao("abrirModalMissao");           // vida
anunciarFuncao("abrirModalMissaoBoss");       // chefoes, vida

// ---------- Missões dos blocos ("Julgamento do Reino") ----------

// Chamado toda vez que app.js redesenha a lista de blocos — e também direto
// ao vencer um Julgamento, SEM re-render (pra não fechar os painéis abertos).
// Por isso tira antes os botões que uma chamada anterior já tinha posto;
// senão os reinos completos acumulavam botões repetidos.
function aposRenderizarBlocos() {
  const estado = obterEstadoJogo();
  const lidas = obterRunasLidas();

  document.querySelectorAll(".botao-julgamento-reino").forEach((botaoAntigo) => botaoAntigo.remove());

  document.querySelectorAll("[data-bloco-id]").forEach((painelDom) => {
    const blocoId = painelDom.dataset.blocoId;
    const bloco = reinosDados.find((b) => b.id === blocoId);
    if (!bloco) return;

    const blocoCompleto = bloco.subtemas.every((st) => lidas.includes(st.id));
    const missaoFeita = estado.missoesCompletas.includes(blocoId);
    // Ainda não liberou nada pra esse bloco. Quem JÁ venceu o Julgamento não
    // perde o botão quando o reino ganha runas novas (as runas de cálculo).
    if (!blocoCompleto && !missaoFeita) return;
    const cabecalho = painelDom.querySelector(".cabecalho-bloco");
    if (!cabecalho) return;

    const botao = document.createElement("button");
    botao.className = "btn-gotico botao-julgamento-reino"; // a 2ª classe marca o botão pra remoção acima
    botao.style.cssText = "margin-top:0.75rem; width:100%; font-size:0.75rem;";
    botao.textContent = missaoFeita ? "✅ Julgamento superado" : "🎯 Julgamento do Reino liberado!";
    // no mapa do computador o botão vira um selo de cera (pintura-1-mesa.css); a dica diz o que ele é
    botao.classList.add(missaoFeita ? "selo-julgamento-feito" : "selo-julgamento");
    botao.title = missaoFeita ? "Julgamento do Reino superado (clique para rever)" : "Julgamento do Reino liberado!";
    if (missaoFeita) botao.style.opacity = "0.6";

    botao.addEventListener("click", (evento) => {
      evento.stopPropagation(); // não fecha/abre o bloco ao clicar no botão
      abrirModalMissao(blocoId);
    });

    painelDom.appendChild(botao);

    // Julgamento Supremo (mini-boss): só aparece depois que a missão normal já foi vencida
    if (missaoFeita) {
      const bossFeito = estado.missoesBossCompletas.includes(blocoId);
      const botaoBoss = criarElemento("button", "btn-gotico botao-julgamento-reino");
      botaoBoss.style.cssText = "margin-top:0.5rem; width:100%; font-size:0.75rem; border-color:#c0392b;";
      botaoBoss.textContent = bossFeito ? "👑 Julgamento Supremo superado" : "🔥 Julgamento Supremo (desafio extra)";
      botaoBoss.classList.add(bossFeito ? "selo-supremo-feito" : "selo-supremo");
      botaoBoss.title = bossFeito ? "Julgamento Supremo superado (clique para rever)" : "Julgamento Supremo (desafio extra)";
      if (bossFeito) botaoBoss.style.opacity = "0.6";

      botaoBoss.addEventListener("click", (evento) => {
        evento.stopPropagation();
        abrirModalMissaoBoss(blocoId);
      });

      painelDom.appendChild(botaoBoss);
    }
  });
}

// Deixa só uma opção marcada por pergunta (visual + aria-pressed pro leitor de tela)
function marcarOpcaoJulgamento(opcoesContainer, botaoEscolhido, classeMarcada) {
  opcoesContainer.querySelectorAll("button").forEach((b) => {
    b.classList.remove(classeMarcada);
    b.setAttribute("aria-pressed", "false");
  });
  botaoEscolhido.classList.add(classeMarcada);
  botaoEscolhido.setAttribute("aria-pressed", "true");
}

// Os dois Julgamentos usam a mesma janela (montarModalJulgamento, logo abaixo).
// Cada um só descreve o que tem de seu: textos, nota mínima, cor e prêmio.
function abrirModalMissao(blocoId) {
  const bloco = reinosDados.find((b) => b.id === blocoId);
  const perguntas = missoesPorBloco[blocoId];
  if (!bloco || !perguntas) return;

  fecharModalRuna(); // reaproveita a função de fechar modal do app.js
  montarModalJulgamento(bloco, perguntas, {
    sufixo: "missao", // ids: modal-missao-overlay, confirmar-missao...
    bordaPainel: "",
    titulo: "⚔️ Julgamento",
    intro: "O Mago Aurelius testa o que você aprendeu. Acerte pelo menos 2 de 3 perguntas para conquistar o selo deste reino.",
    minimo: 2,
    // classe .opcao-marcada do pergaminho-1-cores-fontes.css: tinta escura no ciano, que vence até o
    // creme do :hover — antes o texto creme no ciano dava contraste 1,14:1
    classeMarcada: "opcao-marcada",
    listaVencidos: "missoesCompletas", // em obterEstadoJogo()
    xp: 30,
    conquista: "selo-" + blocoId,
    avisoVitoria: () => mostrarToast(`Julgamento superado! +30 PR`, SELOS_MISSAO[blocoId].icone),
    vitoria: "Julgamento superado! 🏆",
    falaVitoria: '"O Reino reconhece a sua sabedoria. Que a próxima runa espere por você de braços abertos." — Mago Aurelius',
    derrota: "quase lá!",
    falaDerrota: "Releia as runas deste reino e tente de novo quando quiser. Feche esta janela e reabra o Julgamento quando estiver pronto.",
    chaveConsolo: "missao-" + blocoId,
    fechar: fecharModalMissao,
    fecharComEsc: fecharComEscMissao,
  });
}

function abrirModalMissaoBoss(blocoId) {
  const bloco = reinosDados.find((b) => b.id === blocoId);
  const perguntasBase = missoesPorBloco[blocoId] || [];
  const perguntasExtras = missoesBossPorBloco[blocoId] || [];
  const perguntas = [...perguntasBase, ...perguntasExtras]; // 5 perguntas no total
  if (!bloco || perguntas.length === 0) return;

  fecharModalRuna();
  fecharModalMissao();
  montarModalJulgamento(bloco, perguntas, {
    sufixo: "missao-boss",
    bordaPainel: " border-color:#c0392b;", // borda rubra
    titulo: "👑 Julgamento Supremo",
    intro: "O desafio extra do Mago Aurelius. Acerte pelo menos 4 de 5 perguntas para conquistar o selo supremo deste reino.",
    minimo: 4,
    // rubro do Julgamento Supremo com texto branco (o creme no rubro dava 4:1)
    classeMarcada: "opcao-marcada-suprema",
    listaVencidos: "missoesBossCompletas",
    xp: 50,
    conquista: "boss-" + blocoId,
    avisoVitoria: () => mostrarToast(`Julgamento Supremo superado! +50 PR`, "👑"),
    vitoria: "Julgamento Supremo superado! 👑",
    falaVitoria: '"Poucos chegam tão longe. O Reino reconhece você como verdadeiro Mestre." — Mago Aurelius',
    derrota: "ainda não é dessa vez",
    falaDerrota: "O Julgamento Supremo é exigente. Releia as runas deste reino e tente de novo quando quiser.",
    chaveConsolo: "boss-" + blocoId,
    fechar: fecharModalMissaoBoss,
    fecharComEsc: fecharComEscMissaoBoss,
  });
}

// A nota e o prêmio, iguais no duelo (js/desafios/duelo.js) e na janela em lista.
// Guarda a vitória, dá o Poder Rúnico (só na primeira vez) e devolve o texto do resultado.
function concluirJulgamento(blocoId, total, acertos, cfg) {
  const passou = acertos >= cfg.minimo;
  if (typeof somTocar === "function") somTocar(passou ? "acerto" : "erro");

  if (passou) {
    const estado = obterEstadoJogo();
    const vencidos = estado[cfg.listaVencidos];
    if (!vencidos.includes(blocoId)) { // o prêmio só vem na primeira vitória
      vencidos.push(blocoId);
      estado.xp += cfg.xp;
      if (!estado.conquistas.includes(cfg.conquista)) estado.conquistas.push(cfg.conquista);
      salvarEstadoJogo(estado);
      atualizarBarraXP();
      atualizarGaleriaConquistas();
      cfg.avisoVitoria();
      if (typeof somTocar === "function") somTocar("conquista");
    }
    aposRenderizarBlocos(); // troca (sem duplicar) o botão do bloco pra "superado"
    return { passou, selo: SELOS_MISSAO[blocoId] && SELOS_MISSAO[blocoId].icone, html: `
      <div class="painel-pergaminho-velho js-caixa">
        <strong>${acertos}/${total} corretas — ${cfg.vitoria}</strong>
        <p style="margin-top:0.5rem; font-style:italic;">${cfg.falaVitoria}</p>
      </div>
    ` };
  }
  const consolo = concederXPConsolo(cfg.chaveConsolo);
  return { passou, html: `
    <div class="painel-pergaminho-velho js-caixa">
      <strong>${acertos}/${total} corretas — ${cfg.derrota}</strong>
      <p style="margin-top:0.5rem;">${cfg.falaDerrota}</p>
      ${consolo ? '<p style="margin-top:0.5rem;"><strong>✨ Seu esforço não foi em vão: +5 Poder Rúnico!</strong></p>' : ""}
    </div>
  ` };
}

// A janela de um Julgamento: perguntas com opções embaralhadas, botão de
// confirmar, nota e prêmio. "cfg" vem de abrirModalMissao / abrirModalMissaoBoss.
function montarModalJulgamento(bloco, perguntas, cfg) {
  const blocoId = bloco.id;
  const s = cfg.sufixo;

  // com o duelo.js carregado, o Julgamento é uma luta na arena; a lista abaixo fica de reserva
  if (window.dueloReino && window.dueloReino.montar(bloco, perguntas, cfg, (acertos) => concluirJulgamento(blocoId, perguntas.length, acertos, cfg))) return;

  const overlay = document.createElement("div");
  overlay.id = "modal-" + s + "-overlay";
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 50;
    background: rgba(6,7,10,0.9);
    display: flex; align-items: center; justify-content: center;
    padding: 1rem;
  `;

  const painel = criarElemento("div", "painel-leitura");
  painel.style.cssText = "max-width: 560px; width: 100%; max-height: 85vh; overflow-y: auto; padding: 2rem; position: relative;" + cfg.bordaPainel;

  const respostas = new Array(perguntas.length).fill(null);

  painel.innerHTML = `
    <button id="fechar-modal-${s}" aria-label="Fechar" class="btn-gotico js-botao-fechar">
      ✕
    </button>
    <h2 class="font-display js-sem-margem-topo">${cfg.titulo}: ${(bloco.title.split("—")[1] || bloco.title).trim()}</h2>
    <p class="js-texto-nota">${cfg.intro}</p>
    <div class="divisor-rune"></div>
    <div id="lista-perguntas-${s}"></div>
    <button id="confirmar-${s}" class="btn-gotico" style="width:100%; margin-top:1rem;">Confirmar respostas</button>
    <div id="resultado-${s}" style="margin-top:1rem;"></div>
  `;

  const listaPerguntas = painel.querySelector("#lista-perguntas-" + s);
  perguntas.forEach((p, indicePergunta) => {
    const blocoPergunta = document.createElement("div");
    blocoPergunta.style.cssText = "margin-bottom:1.2rem;";
    blocoPergunta.innerHTML = `<p style="font-weight:bold; margin-bottom:0.5rem;">${indicePergunta + 1}. ${p.pergunta}</p>`;

    const opcoesContainer = document.createElement("div");
    opcoesContainer.classList.add("js-coluna-opcoes");

    // ordem embaralhada na tela; indiceOpcao é o índice ORIGINAL (o de p.correta)
    opcoesEmbaralhadas(p).forEach(({ texto: textoOpcao, indiceOriginal: indiceOpcao }) => {
      const botaoOpcao = document.createElement("button");
      botaoOpcao.type = "button";
      botaoOpcao.className = "btn-gotico";
      botaoOpcao.classList.add("js-escolha-pergunta");
      botaoOpcao.textContent = textoOpcao;
      botaoOpcao.setAttribute("aria-pressed", "false");
      botaoOpcao.addEventListener("click", () => {
        respostas[indicePergunta] = indiceOpcao;
        marcarOpcaoJulgamento(opcoesContainer, botaoOpcao, cfg.classeMarcada);
      });
      opcoesContainer.appendChild(botaoOpcao);
    });

    blocoPergunta.appendChild(opcoesContainer);
    listaPerguntas.appendChild(blocoPergunta);
  });

  overlay.appendChild(painel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (evento) => {
    if (evento.target === overlay) cfg.fechar();
  });
  painel.querySelector("#fechar-modal-" + s).addEventListener("click", cfg.fechar);

  painel.querySelector("#confirmar-" + s).addEventListener("click", () => {
    if (respostas.includes(null)) {
      mostrarToast("Responda todas as perguntas antes de confirmar!", "⚠️");
      return;
    }
    let acertos = 0;
    perguntas.forEach((p, i) => {
      if (respostas[i] === p.correta) acertos++;
    });

    painel.querySelector("#resultado-" + s).innerHTML = concluirJulgamento(blocoId, perguntas.length, acertos, cfg).html;
  });

  document.addEventListener("keydown", cfg.fecharComEsc);
}

function fecharComEscMissao(evento) {
  if (evento.key === "Escape") fecharModalMissao();
}

function fecharModalMissao() {
  const overlay = document.getElementById("modal-missao-overlay");
  if (overlay) overlay.remove();
  document.removeEventListener("keydown", fecharComEscMissao);
}

function fecharComEscMissaoBoss(evento) {
  if (evento.key === "Escape") fecharModalMissaoBoss();
}

function fecharModalMissaoBoss() {
  const overlay = document.getElementById("modal-missao-boss-overlay");
  if (overlay) overlay.remove();
  document.removeEventListener("keydown", fecharComEscMissaoBoss);
}

// ---------- Inicialização ----------

document.addEventListener("DOMContentLoaded", () => {
  montarBarraXP();
  montarChamaForjador();
  montarBotaoDiario();
  atualizarStreak();
  atualizarChamaForjador();
  montarGaleriaConquistas();
  verificarConquistas();
  atualizarBrasaoAvatar();
});
