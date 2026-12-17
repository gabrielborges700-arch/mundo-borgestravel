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
    if (missaoFeita) botao.style.opacity = "0.6";

    botao.addEventListener("click", (evento) => {
      evento.stopPropagation(); // não fecha/abre o bloco ao clicar no botão
      abrirModalMissao(blocoId);
    });

    painelDom.appendChild(botao);

    // Julgamento Supremo (mini-boss): só aparece depois que a missão normal já foi vencida
    if (missaoFeita) {
      const bossFeito = estado.missoesBossCompletas.includes(blocoId);
      const botaoBoss = document.createElement("button");
      botaoBoss.className = "btn-gotico botao-julgamento-reino";
      botaoBoss.style.cssText = "margin-top:0.5rem; width:100%; font-size:0.75rem; border-color:#c0392b;";
      botaoBoss.textContent = bossFeito ? "👑 Julgamento Supremo superado" : "🔥 Julgamento Supremo (desafio extra)";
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

function abrirModalMissao(blocoId) {
  const bloco = reinosDados.find((b) => b.id === blocoId);
  const perguntas = missoesPorBloco[blocoId];
  if (!bloco || !perguntas) return;

  fecharModalRuna(); // reaproveita a função de fechar modal do app.js

  const overlay = document.createElement("div");
  overlay.id = "modal-missao-overlay";
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 50;
    background: rgba(6,7,10,0.9);
    display: flex; align-items: center; justify-content: center;
    padding: 1rem;
  `;

  const painel = document.createElement("div");
  painel.className = "painel-leitura";
  painel.style.cssText = "max-width: 560px; width: 100%; max-height: 85vh; overflow-y: auto; padding: 2rem; position: relative;";

  const respostas = new Array(perguntas.length).fill(null);

  painel.innerHTML = `
    <button id="fechar-modal-missao" aria-label="Fechar" class="btn-gotico"
      style="position:absolute; top:0.75rem; right:0.75rem; padding:0.3rem 0.7rem; font-size:0.9rem;">
      ✕
    </button>
    <h2 class="font-display" style="margin-top:0;">⚔️ Julgamento: ${(bloco.title.split("—")[1] || bloco.title).trim()}</h2>
    <p style="font-style: italic; opacity: 0.85;">O Mago Aurelius testa o que você aprendeu. Acerte pelo menos 2 de 3 perguntas para conquistar o selo deste reino.</p>
    <div class="divisor-rune"></div>
    <div id="lista-perguntas-missao"></div>
    <button id="confirmar-missao" class="btn-gotico" style="width:100%; margin-top:1rem;">Confirmar respostas</button>
    <div id="resultado-missao" style="margin-top:1rem;"></div>
  `;

  const listaPerguntas = painel.querySelector("#lista-perguntas-missao");
  perguntas.forEach((p, indicePergunta) => {
    const bloco2 = document.createElement("div");
    bloco2.style.cssText = "margin-bottom:1.2rem;";
    bloco2.innerHTML = `<p style="font-weight:bold; margin-bottom:0.5rem;">${indicePergunta + 1}. ${p.pergunta}</p>`;

    const opcoesContainer = document.createElement("div");
    opcoesContainer.style.cssText = "display:flex; flex-direction:column; gap:0.4rem;";

    // ordem embaralhada na tela; indiceOpcao é o índice ORIGINAL (o de p.correta)
    opcoesEmbaralhadas(p).forEach(({ texto: textoOpcao, indiceOriginal: indiceOpcao }) => {
      const botaoOpcao = document.createElement("button");
      botaoOpcao.type = "button";
      botaoOpcao.className = "btn-gotico";
      botaoOpcao.style.cssText = "text-align:left; font-size:0.78rem; padding:0.5rem 0.75rem;";
      botaoOpcao.textContent = textoOpcao;
      botaoOpcao.setAttribute("aria-pressed", "false");
      botaoOpcao.addEventListener("click", () => {
        respostas[indicePergunta] = indiceOpcao;
        // marca visualmente qual opção está selecionada nessa pergunta (classe
        // .opcao-marcada do pergaminho-1-cores-fontes.css: tinta escura no ciano, que vence até o
        // creme do :hover — antes o texto creme no ciano dava contraste 1,14:1)
        marcarOpcaoJulgamento(opcoesContainer, botaoOpcao, "opcao-marcada");
      });
      opcoesContainer.appendChild(botaoOpcao);
    });

    bloco2.appendChild(opcoesContainer);
    listaPerguntas.appendChild(bloco2);
  });

  overlay.appendChild(painel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (evento) => {
    if (evento.target === overlay) fecharModalMissao();
  });
  painel.querySelector("#fechar-modal-missao").addEventListener("click", fecharModalMissao);

  painel.querySelector("#confirmar-missao").addEventListener("click", () => {
    if (respostas.includes(null)) {
      mostrarToast("Responda todas as perguntas antes de confirmar!", "⚠️");
      return;
    }
    let acertos = 0;
    perguntas.forEach((p, i) => {
      if (respostas[i] === p.correta) acertos++;
    });

    const resultadoEl = painel.querySelector("#resultado-missao");
    const passou = acertos >= 2;
    if (typeof somTocar === "function") somTocar(passou ? "acerto" : "erro");

    if (passou) {
      const estado = obterEstadoJogo();
      if (!estado.missoesCompletas.includes(blocoId)) {
        estado.missoesCompletas.push(blocoId);
        estado.xp += 30;
        const selo = "selo-" + blocoId;
        if (!estado.conquistas.includes(selo)) estado.conquistas.push(selo);
        salvarEstadoJogo(estado);
        atualizarBarraXP();
        atualizarGaleriaConquistas();
        mostrarToast(`Julgamento superado! +30 PR`, SELOS_MISSAO[blocoId].icone);
        if (typeof somTocar === "function") somTocar("conquista");
      }
      resultadoEl.innerHTML = `
        <div class="painel-pergaminho-velho" style="padding:1rem; border-radius:10px;">
          <strong>${acertos}/3 corretas — Julgamento superado! 🏆</strong>
          <p style="margin-top:0.5rem; font-style:italic;">"O Reino reconhece a sua sabedoria. Que a próxima runa espere por você de braços abertos." — Mago Aurelius</p>
        </div>
      `;
      aposRenderizarBlocos(); // troca (sem duplicar) o botão do bloco pra "Julgamento superado"
    } else {
      const consolo = concederXPConsolo("missao-" + blocoId);
      resultadoEl.innerHTML = `
        <div class="painel-pergaminho-velho" style="padding:1rem; border-radius:10px;">
          <strong>${acertos}/3 corretas — quase lá!</strong>
          <p style="margin-top:0.5rem;">Releia as runas deste reino e tente de novo quando quiser. Feche esta janela e reabra o Julgamento quando estiver pronto.</p>
          ${consolo ? '<p style="margin-top:0.5rem;"><strong>✨ Seu esforço não foi em vão: +5 Poder Rúnico!</strong></p>' : ""}
        </div>
      `;
    }
  });

  document.addEventListener("keydown", fecharComEscMissao);
}

function fecharComEscMissao(evento) {
  if (evento.key === "Escape") fecharModalMissao();
}

function fecharModalMissao() {
  const overlay = document.getElementById("modal-missao-overlay");
  if (overlay) overlay.remove();
  document.removeEventListener("keydown", fecharComEscMissao);
}

function abrirModalMissaoBoss(blocoId) {
  const bloco = reinosDados.find((b) => b.id === blocoId);
  const perguntasBase = missoesPorBloco[blocoId] || [];
  const perguntasExtras = missoesBossPorBloco[blocoId] || [];
  const perguntas = [...perguntasBase, ...perguntasExtras]; // 5 perguntas no total
  if (!bloco || perguntas.length === 0) return;

  fecharModalRuna();
  fecharModalMissao();

  const overlay = document.createElement("div");
  overlay.id = "modal-missao-boss-overlay";
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 50;
    background: rgba(6,7,10,0.9);
    display: flex; align-items: center; justify-content: center;
    padding: 1rem;
  `;

  const painel = document.createElement("div");
  painel.className = "painel-leitura";
  painel.style.cssText = "max-width: 560px; width: 100%; max-height: 85vh; overflow-y: auto; padding: 2rem; position: relative; border-color:#c0392b;";

  const respostas = new Array(perguntas.length).fill(null);

  painel.innerHTML = `
    <button id="fechar-modal-missao-boss" aria-label="Fechar" class="btn-gotico"
      style="position:absolute; top:0.75rem; right:0.75rem; padding:0.3rem 0.7rem; font-size:0.9rem;">
      ✕
    </button>
    <h2 class="font-display" style="margin-top:0;">👑 Julgamento Supremo: ${(bloco.title.split("—")[1] || bloco.title).trim()}</h2>
    <p style="font-style: italic; opacity: 0.85;">O desafio extra do Mago Aurelius. Acerte pelo menos 4 de 5 perguntas para conquistar o selo supremo deste reino.</p>
    <div class="divisor-rune"></div>
    <div id="lista-perguntas-missao-boss"></div>
    <button id="confirmar-missao-boss" class="btn-gotico" style="width:100%; margin-top:1rem;">Confirmar respostas</button>
    <div id="resultado-missao-boss" style="margin-top:1rem;"></div>
  `;

  const listaPerguntas = painel.querySelector("#lista-perguntas-missao-boss");
  perguntas.forEach((p, indicePergunta) => {
    const blocoPergunta = document.createElement("div");
    blocoPergunta.style.cssText = "margin-bottom:1.2rem;";
    blocoPergunta.innerHTML = `<p style="font-weight:bold; margin-bottom:0.5rem;">${indicePergunta + 1}. ${p.pergunta}</p>`;

    const opcoesContainer = document.createElement("div");
    opcoesContainer.style.cssText = "display:flex; flex-direction:column; gap:0.4rem;";

    // ordem embaralhada na tela; indiceOpcao é o índice ORIGINAL (o de p.correta)
    opcoesEmbaralhadas(p).forEach(({ texto: textoOpcao, indiceOriginal: indiceOpcao }) => {
      const botaoOpcao = document.createElement("button");
      botaoOpcao.type = "button";
      botaoOpcao.className = "btn-gotico";
      botaoOpcao.style.cssText = "text-align:left; font-size:0.78rem; padding:0.5rem 0.75rem;";
      botaoOpcao.textContent = textoOpcao;
      botaoOpcao.setAttribute("aria-pressed", "false");
      botaoOpcao.addEventListener("click", () => {
        respostas[indicePergunta] = indiceOpcao;
        // rubro do Julgamento Supremo com texto branco (o creme no rubro dava 4:1)
        marcarOpcaoJulgamento(opcoesContainer, botaoOpcao, "opcao-marcada-suprema");
      });
      opcoesContainer.appendChild(botaoOpcao);
    });

    blocoPergunta.appendChild(opcoesContainer);
    listaPerguntas.appendChild(blocoPergunta);
  });

  overlay.appendChild(painel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (evento) => {
    if (evento.target === overlay) fecharModalMissaoBoss();
  });
  painel.querySelector("#fechar-modal-missao-boss").addEventListener("click", fecharModalMissaoBoss);

  painel.querySelector("#confirmar-missao-boss").addEventListener("click", () => {
    if (respostas.includes(null)) {
      mostrarToast("Responda todas as perguntas antes de confirmar!", "⚠️");
      return;
    }
    let acertos = 0;
    perguntas.forEach((p, i) => {
      if (respostas[i] === p.correta) acertos++;
    });

    const resultadoEl = painel.querySelector("#resultado-missao-boss");
    const passou = acertos >= 4;
    if (typeof somTocar === "function") somTocar(passou ? "acerto" : "erro");

    if (passou) {
      const estado = obterEstadoJogo();
      if (!estado.missoesBossCompletas.includes(blocoId)) {
        estado.missoesBossCompletas.push(blocoId);
        estado.xp += 50;
        const selo = "boss-" + blocoId;
        if (!estado.conquistas.includes(selo)) estado.conquistas.push(selo);
        salvarEstadoJogo(estado);
        atualizarBarraXP();
        atualizarGaleriaConquistas();
        mostrarToast(`Julgamento Supremo superado! +50 PR`, "👑");
        if (typeof somTocar === "function") somTocar("conquista");
      }
      resultadoEl.innerHTML = `
        <div class="painel-pergaminho-velho" style="padding:1rem; border-radius:10px;">
          <strong>${acertos}/5 corretas — Julgamento Supremo superado! 👑</strong>
          <p style="margin-top:0.5rem; font-style:italic;">"Poucos chegam tão longe. O Reino reconhece você como verdadeiro Mestre." — Mago Aurelius</p>
        </div>
      `;
      aposRenderizarBlocos(); // troca (sem duplicar) o botão pra "Julgamento Supremo superado"
    } else {
      const consolo = concederXPConsolo("boss-" + blocoId);
      resultadoEl.innerHTML = `
        <div class="painel-pergaminho-velho" style="padding:1rem; border-radius:10px;">
          <strong>${acertos}/5 corretas — ainda não é dessa vez</strong>
          <p style="margin-top:0.5rem;">O Julgamento Supremo é exigente. Releia as runas deste reino e tente de novo quando quiser.</p>
          ${consolo ? '<p style="margin-top:0.5rem;"><strong>✨ Seu esforço não foi em vão: +5 Poder Rúnico!</strong></p>' : ""}
        </div>
      `;
    }
  });

  document.addEventListener("keydown", fecharComEscMissaoBoss);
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
