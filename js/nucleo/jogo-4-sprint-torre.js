/**
 * jogo-4-sprint-torre.js — Sistema de jogo, parte 4 de 5:
 * Sprint Rúnico (desafio cronometrado), Torre do Desafio Infinito,
 * conquista da Ponte Redimida e Caderno do Aprendiz (anotações por runa).
 * (O que fica salvo e a concessão de XP estão no jogo-1-estado.js.)
 */

// Funções deste arquivo que avisam quando rodam (base.js): outros arquivos
// se inscrevem com depoisDeRodar("nome", ...) em vez de embrulhar a função.
anunciarFuncao("concederConquistaPonte");     // obras

// ---------- Item 9: Sprint Rúnico (desafio cronometrado) ----------

const SPRINT_DURACAO_SEGUNDOS = 60;
let sprintTimerId = null; // guarda o setInterval pra poder cancelar ao fechar

// Monta o banco de perguntas do sprint: só perguntas JÁ liberadas —
// missões normais dos blocos com todas as runas lidas, e perguntas do
// boss dos blocos cuja missão normal já foi vencida.
function montarPoolSprint() {
  const estado = obterEstadoJogo();
  const lidas = obterRunasLidas();
  const pool = [];

  reinosDados.forEach((bloco) => {
    const blocoCompleto = bloco.subtemas.every((st) => lidas.includes(st.id));
    // reino com Julgamento já vencido continua valendo (mesmo com runas novas)
    if (!blocoCompleto && !estado.missoesCompletas.includes(bloco.id)) return;
    (missoesPorBloco[bloco.id] || []).forEach((p) => pool.push(p));
    if (estado.missoesCompletas.includes(bloco.id)) {
      (missoesBossPorBloco[bloco.id] || []).forEach((p) => pool.push(p));
    }
  });

  return pool;
}

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Opções de uma pergunta na ordem de EXIBIÇÃO (embaralhada a cada chamada).
// Quase todas as respostas certas em js/dados estão na opção do meio; sem
// isso dava pra acertar tudo no chute. Cada item leva o índice ORIGINAL,
// que é o que p.correta usa — a correção continua igual.
function opcoesEmbaralhadas(pergunta) {
  return embaralhar(pergunta.opcoes.map((texto, indiceOriginal) => ({ texto, indiceOriginal })));
}

function abrirModalSprint() {
  const pool = montarPoolSprint();
  if (pool.length === 0) {
    mostrarToast("Complete as runas de um reino primeiro pra liberar o Sprint!", "⚡");
    return;
  }

  fecharModalRuna();
  fecharModalSprint();

  const overlay = document.createElement("div");
  overlay.id = "modal-sprint-overlay";
  overlay.style.cssText = "position:fixed; inset:0; z-index:70; background:rgba(6,7,10,0.92); display:flex; align-items:center; justify-content:center; padding:1rem;";

  const painel = document.createElement("div");
  painel.className = "painel-leitura";
  painel.style.cssText = "max-width:520px; width:100%; max-height:85vh; overflow-y:auto; padding:1.5rem 2rem; position:relative;";

  const estado = obterEstadoJogo();
  const premiaHoje = estado.sprintUltimoDia !== dataDeHoje();

  painel.innerHTML = `
    <button id="fechar-modal-sprint" aria-label="Fechar" class="btn-gotico"
      style="position:absolute; top:0.75rem; right:0.75rem; padding:0.3rem 0.7rem; font-size:0.9rem;">✕</button>
    <h2 class="font-display" style="margin-top:0;">⚡ Sprint Rúnico</h2>
    <p style="font-style:italic; opacity:0.85;">Responda o máximo de perguntas em ${SPRINT_DURACAO_SEGUNDOS} segundos! São as perguntas dos Julgamentos que você já liberou (${pool.length} no banco), embaralhadas.</p>
    <p style="font-size:0.78rem;">Cada acerto vale <strong>+2 Poder Rúnico</strong> — mas o prêmio só é pago <strong>uma vez por dia</strong> (o recorde conta sempre).${premiaHoje ? "" : " <strong>Hoje já foi premiado — esse sprint vale só pelo recorde e pela prática!</strong>"}</p>
    <div class="divisor-rune"></div>
    <div id="area-sprint" style="min-height:220px;">
      <button id="comecar-sprint" class="btn-gotico" style="display:block; width:100%; padding:0.8rem;">🏁 Começar o Sprint!</button>
    </div>
  `;

  overlay.appendChild(painel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (evento) => { if (evento.target === overlay) fecharModalSprint(); });
  painel.querySelector("#fechar-modal-sprint").addEventListener("click", fecharModalSprint);
  painel.querySelector("#comecar-sprint").addEventListener("click", () => iniciarSprint(painel));

  document.addEventListener("keydown", fecharComEscSprint);
}

function iniciarSprint(painel) {
  const area = painel.querySelector("#area-sprint");
  let fila = embaralhar(montarPoolSprint());
  let indice = 0;
  let acertos = 0;
  let respondidas = 0;
  let segundosRestantes = SPRINT_DURACAO_SEGUNDOS;

  area.innerHTML = `
    <div style="display:flex; justify-content:space-between; font-weight:bold; margin-bottom:0.75rem;">
      <span id="sprint-timer" style="color:var(--sprint-relogio, #ff7043);">⏱️ ${segundosRestantes}s</span>
      <span id="sprint-placar" style="color:var(--ciano-mistico);">✅ 0 / 0</span>
    </div>
    <div id="sprint-pergunta"></div>
  `;

  const timerEl = area.querySelector("#sprint-timer");
  const placarEl = area.querySelector("#sprint-placar");
  const perguntaEl = area.querySelector("#sprint-pergunta");

  function mostrarProximaPergunta() {
    if (indice >= fila.length) { // esgotou o banco: re-embaralha e continua
      fila = embaralhar(fila);
      indice = 0;
    }
    const p = fila[indice];
    indice++;

    perguntaEl.innerHTML = `<p style="font-weight:bold; margin-bottom:0.5rem; font-size:0.85rem;">${p.pergunta}</p>`;
    const opcoesContainer = document.createElement("div");
    opcoesContainer.style.cssText = "display:flex; flex-direction:column; gap:0.4rem;";

    // ordem embaralhada na tela; indiceOpcao é o índice ORIGINAL (o de p.correta)
    opcoesEmbaralhadas(p).forEach(({ texto: textoOpcao, indiceOriginal: indiceOpcao }) => {
      const botaoOpcao = document.createElement("button");
      botaoOpcao.type = "button";
      botaoOpcao.className = "btn-gotico";
      botaoOpcao.style.cssText = "text-align:left; font-size:0.78rem; padding:0.5rem 0.75rem;";
      botaoOpcao.textContent = textoOpcao;
      botaoOpcao.addEventListener("click", () => {
        respondidas++;
        if (indiceOpcao === p.correta) acertos++;
        if (typeof somTocar === "function") somTocar(indiceOpcao === p.correta ? "acerto" : "erro");
        placarEl.textContent = `✅ ${acertos} / ${respondidas}`;
        mostrarProximaPergunta();
      });
      opcoesContainer.appendChild(botaoOpcao);
    });
    perguntaEl.appendChild(opcoesContainer);
  }

  sprintTimerId = setInterval(() => {
    segundosRestantes--;
    timerEl.textContent = `⏱️ ${segundosRestantes}s`;
    if (segundosRestantes <= 10) timerEl.style.color = "var(--sprint-relogio-fim, #c0392b)";
    if (segundosRestantes <= 0) {
      clearInterval(sprintTimerId);
      sprintTimerId = null;
      encerrarSprint(area, acertos, respondidas);
    }
  }, 1000);

  mostrarProximaPergunta();
}

function encerrarSprint(area, acertos, respondidas) {
  const estado = obterEstadoJogo();
  const hoje = dataDeHoje();

  let xpGanho = 0;
  if (estado.sprintUltimoDia !== hoje && acertos > 0) {
    xpGanho = acertos * 2;
    estado.xp += xpGanho;
    estado.sprintUltimoDia = hoje;
  }

  const novoRecorde = acertos > (estado.sprintRecorde || 0);
  if (novoRecorde) estado.sprintRecorde = acertos;

  salvarEstadoJogo(estado);
  atualizarBarraXP();
  if (xpGanho > 0) mostrarToast(`Sprint concluído! +${xpGanho} Poder Rúnico`, "⚡");
  verificarConquistas();

  area.innerHTML = `
    <div class="painel-pergaminho-velho" style="padding:1rem; border-radius:10px; text-align:center;">
      <strong style="font-size:1rem;">⏱️ Tempo esgotado!</strong>
      <p style="margin:0.5rem 0;">Você acertou <strong>${acertos}</strong> de ${respondidas} pergunta(s).</p>
      ${novoRecorde ? `<p style="margin:0.5rem 0;"><strong>🏆 Novo recorde pessoal!</strong></p>` : `<p style="margin:0.5rem 0; font-size:0.8rem;">Recorde atual: ${estado.sprintRecorde}</p>`}
      ${xpGanho > 0 ? `<p style="margin:0.5rem 0;"><strong>⚡ +${xpGanho} Poder Rúnico!</strong></p>` : `<p style="margin:0.5rem 0; font-size:0.8rem;">Sem XP dessa vez (prêmio diário já pago) — mas a prática forja o mestre!</p>`}
      <button id="repetir-sprint" class="btn-gotico" style="margin-top:0.5rem; font-size:0.75rem;">🔄 Correr de novo</button>
    </div>
  `;
  const botaoRepetir = area.querySelector("#repetir-sprint");
  botaoRepetir.addEventListener("click", () => iniciarSprint(document.querySelector("#modal-sprint-overlay .painel-leitura")));
}

function fecharComEscSprint(evento) {
  if (evento.key === "Escape") fecharModalSprint();
}

function fecharModalSprint() {
  if (sprintTimerId) {
    clearInterval(sprintTimerId);
    sprintTimerId = null;
  }
  const overlay = document.getElementById("modal-sprint-overlay");
  if (overlay) overlay.remove();
  document.removeEventListener("keydown", fecharComEscSprint);
}

// ---------- Torre do Desafio Infinito ----------
// Por turnos, sem cronômetro: sobe 1 andar por acerto, perde 1 vida por
// erro, 0 vidas encerra. Usa o mesmo banco de perguntas liberadas do
// Sprint (montarPoolSprint). Anti-farm: +1 PR por andar, teto de
// TORRE_TETO_XP_DIA por dia, prêmio pago 1x por dia (torreUltimoDia).

const TORRE_VIDAS = 3;
const TORRE_TETO_XP_DIA = 30;

function abrirModalTorre() {
  const pool = montarPoolSprint(); // mesmas perguntas já liberadas do Sprint
  if (pool.length === 0) {
    mostrarToast("Complete as runas de um reino primeiro pra liberar a Torre!", "🗼");
    return;
  }

  fecharModalRuna();
  fecharModalTorre();

  const overlay = document.createElement("div");
  overlay.id = "modal-torre-overlay";
  overlay.style.cssText = "position:fixed; inset:0; z-index:70; background:rgba(6,7,10,0.92); display:flex; align-items:center; justify-content:center; padding:1rem;";

  const painel = document.createElement("div");
  painel.className = "painel-leitura";
  painel.style.cssText = "max-width:520px; width:100%; max-height:85vh; overflow-y:auto; padding:1.5rem 2rem; position:relative;";

  const estado = obterEstadoJogo();
  const premiaHoje = estado.torreUltimoDia !== dataDeHoje();

  painel.innerHTML = `
    <button id="fechar-modal-torre" aria-label="Fechar" class="btn-gotico"
      style="position:absolute; top:0.75rem; right:0.75rem; padding:0.3rem 0.7rem; font-size:0.9rem;">✕</button>
    <h2 class="font-display" style="margin-top:0;">🗼 Torre do Desafio Infinito</h2>
    <p style="font-style:italic; opacity:0.85;">Suba um andar a cada acerto — sem tempo, mas com apenas ${TORRE_VIDAS} vidas. Erre ${TORRE_VIDAS} vezes e a escalada acaba! (${pool.length} pergunta(s) no banco${estado.torreRecorde ? ` · recorde: andar ${estado.torreRecorde}` : ""})</p>
    <p style="font-size:0.78rem;">Cada andar vale <strong>+1 Poder Rúnico</strong> (máx. ${TORRE_TETO_XP_DIA} por dia, prêmio pago <strong>uma vez por dia</strong> — o recorde conta sempre).${premiaHoje ? "" : " <strong>Hoje já foi premiado — essa escalada vale pelo recorde e pela prática!</strong>"}</p>
    <div class="divisor-rune"></div>
    <div id="area-torre" style="min-height:220px;">
      <button id="comecar-torre" class="btn-gotico" style="display:block; width:100%; padding:0.8rem;">🧗 Começar a escalada!</button>
    </div>
  `;

  overlay.appendChild(painel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (evento) => { if (evento.target === overlay) fecharModalTorre(); });
  painel.querySelector("#fechar-modal-torre").addEventListener("click", fecharModalTorre);
  painel.querySelector("#comecar-torre").addEventListener("click", () => iniciarTorre(painel));

  document.addEventListener("keydown", fecharComEscTorre);
}

function iniciarTorre(painel) {
  const area = painel.querySelector("#area-torre");
  let fila = embaralhar(montarPoolSprint());
  let indice = 0;
  let andar = 0;
  let vidas = TORRE_VIDAS;

  area.innerHTML = `
    <div style="display:flex; justify-content:space-between; font-weight:bold; margin-bottom:0.75rem;">
      <span id="torre-andar" style="color:var(--ouro-velho);">🗼 Andar 0</span>
      <span id="torre-vidas">${"❤️".repeat(vidas)}</span>
    </div>
    <div id="torre-pergunta"></div>
  `;

  const andarEl = area.querySelector("#torre-andar");
  const vidasEl = area.querySelector("#torre-vidas");
  const perguntaEl = area.querySelector("#torre-pergunta");

  function mostrarProximaPergunta() {
    if (indice >= fila.length) { // esgotou o banco: re-embaralha e continua
      fila = embaralhar(fila);
      indice = 0;
    }
    const p = fila[indice];
    indice++;

    perguntaEl.innerHTML = `<p style="font-weight:bold; margin-bottom:0.5rem; font-size:0.85rem;">${p.pergunta}</p>`;
    const opcoesContainer = document.createElement("div");
    opcoesContainer.style.cssText = "display:flex; flex-direction:column; gap:0.4rem;";

    // ordem embaralhada na tela; indiceOpcao é o índice ORIGINAL (o de p.correta)
    opcoesEmbaralhadas(p).forEach(({ texto: textoOpcao, indiceOriginal: indiceOpcao }) => {
      const botaoOpcao = document.createElement("button");
      botaoOpcao.type = "button";
      botaoOpcao.className = "btn-gotico";
      botaoOpcao.style.cssText = "text-align:left; font-size:0.78rem; padding:0.5rem 0.75rem;";
      botaoOpcao.textContent = textoOpcao;
      botaoOpcao.addEventListener("click", () => {
        if (typeof somTocar === "function") somTocar(indiceOpcao === p.correta ? "acerto" : "erro");
        if (indiceOpcao === p.correta) {
          andar++;
          andarEl.textContent = `🗼 Andar ${andar}`;
        } else {
          vidas--;
          vidasEl.textContent = "❤️".repeat(vidas) + "🖤".repeat(TORRE_VIDAS - vidas);
          if (vidas <= 0) {
            encerrarTorre(area, andar);
            return;
          }
        }
        mostrarProximaPergunta();
      });
      opcoesContainer.appendChild(botaoOpcao);
    });
    perguntaEl.appendChild(opcoesContainer);
  }

  mostrarProximaPergunta();
}

function encerrarTorre(area, andar) {
  const estado = obterEstadoJogo();
  const hoje = dataDeHoje();

  let xpGanho = 0;
  if (estado.torreUltimoDia !== hoje && andar > 0) {
    xpGanho = Math.min(andar, TORRE_TETO_XP_DIA);
    estado.xp += xpGanho;
    estado.torreUltimoDia = hoje;
  }

  const novoRecorde = andar > (estado.torreRecorde || 0);
  if (novoRecorde) estado.torreRecorde = andar;

  salvarEstadoJogo(estado);
  atualizarBarraXP();
  if (xpGanho > 0) mostrarToast(`Escalada concluída! +${xpGanho} Poder Rúnico`, "🗼");
  verificarConquistas();

  area.innerHTML = `
    <div class="painel-pergaminho-velho" style="padding:1rem; border-radius:10px; text-align:center;">
      <strong style="font-size:1rem;">💔 As vidas acabaram!</strong>
      <p style="margin:0.5rem 0;">Você chegou ao <strong>andar ${andar}</strong> da Torre.</p>
      ${novoRecorde ? `<p style="margin:0.5rem 0;"><strong>🏆 Novo recorde pessoal!</strong></p>` : `<p style="margin:0.5rem 0; font-size:0.8rem;">Recorde atual: andar ${estado.torreRecorde}</p>`}
      ${xpGanho > 0 ? `<p style="margin:0.5rem 0;"><strong>🗼 +${xpGanho} Poder Rúnico!</strong></p>` : `<p style="margin:0.5rem 0; font-size:0.8rem;">Sem XP dessa vez (prêmio diário já pago) — mas cada escalada afia a lâmina!</p>`}
      <button id="repetir-torre" class="btn-gotico" style="margin-top:0.5rem; font-size:0.75rem;">🔄 Escalar de novo</button>
    </div>
  `;
  const botaoRepetir = area.querySelector("#repetir-torre");
  botaoRepetir.addEventListener("click", () => iniciarTorre(document.querySelector("#modal-torre-overlay .painel-leitura")));
}

function fecharComEscTorre(evento) {
  if (evento.key === "Escape") fecharModalTorre();
}

function fecharModalTorre() {
  const overlay = document.getElementById("modal-torre-overlay");
  if (overlay) overlay.remove();
  document.removeEventListener("keydown", fecharComEscTorre);
}

// Chamada pelo simulador Monte Sua Ponte (simuladores.js) quando a ponte
// sobrevive aos 3 estágios de carga. 1x só — depois vira no-op.
function concederConquistaPonte() {
  const estado = obterEstadoJogo();
  if (estado.conquistas.includes("ponte-redimida")) return;
  estado.conquistas.push("ponte-redimida");
  salvarEstadoJogo(estado);
  mostrarToast("Conquista: Ponte Redimida", "🌉");
  if (typeof somTocar === "function") somTocar("conquista");
  atualizarGaleriaConquistas();
}

// ---------- Caderno do Aprendiz (anotações por runa) ----------
// Sem XP direto de propósito (anti-farm): escrever premia só via a
// conquista "Escriba do Reino" (5 runas com nota).

const NOTA_RUNA_MAX = 600;

function obterNotaRuna(runaId) {
  const notas = obterEstadoJogo().notasRunas || {};
  return notas[runaId] || "";
}

function salvarNotaRuna(runaId, texto) {
  const estado = obterEstadoJogo();
  if (!estado.notasRunas) estado.notasRunas = {};
  const limpo = (texto || "").slice(0, NOTA_RUNA_MAX).trim();
  if (limpo) {
    estado.notasRunas[runaId] = limpo;
  } else {
    delete estado.notasRunas[runaId]; // nota apagada não ocupa o save
  }
  salvarEstadoJogo(estado);
  verificarConquistas();
}
