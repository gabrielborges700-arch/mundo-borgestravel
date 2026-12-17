/**
 * jogo-3-diario.js — Sistema de jogo, parte 3 de 5:
 * XP de consolo por errar uma missão, runas favoritas, brasão do
 * cabeçalho que evolui com o nível e o Diário do Aprendiz.
 * (O que fica salvo e a concessão de XP estão no jogo-1-estado.js.)
 */

// Funções deste arquivo que avisam quando rodam (base.js): outros arquivos
// se inscrevem com depoisDeRodar("nome", ...) em vez de embrulhar a função.
anunciarFuncao("abrirModalDiario");           // painel-reino, glossario, codigo-aprendiz
anunciarFuncao("atualizarBrasaoAvatar");      // palco

// ---------- Item 6: XP de consolo por errar uma missão ----------

// Concede +5 XP na PRIMEIRA derrota em cada Julgamento (normal ou Supremo),
// pra não desmotivar quem errou. Só uma vez por julgamento — errar de novo
// não dá mais nada (senão viraria farm de XP). Retorna true se concedeu.
function concederXPConsolo(chave) {
  const estado = obterEstadoJogo();
  if (!estado.consolosXP) estado.consolosXP = [];
  if (estado.consolosXP.includes(chave)) return false;
  estado.consolosXP.push(chave);
  estado.xp += 5;
  salvarEstadoJogo(estado);
  atualizarBarraXP();
  mostrarToast("Esforço reconhecido: +5 Poder Rúnico", "✨");
  return true;
}

// ---------- Item 8: Runas favoritas (estrela pra revisar depois) ----------

function runaEhFavorita(runaId) {
  const estado = obterEstadoJogo();
  return (estado.runasFavoritas || []).includes(runaId);
}

// Alterna favorito e devolve o novo estado (true = agora é favorita)
function alternarRunaFavorita(runaId) {
  const estado = obterEstadoJogo();
  if (!estado.runasFavoritas) estado.runasFavoritas = [];
  const indice = estado.runasFavoritas.indexOf(runaId);
  let favoritaAgora;
  if (indice === -1) {
    estado.runasFavoritas.push(runaId);
    favoritaAgora = true;
    mostrarToast("Runa favoritada pra revisão", "⭐");
  } else {
    estado.runasFavoritas.splice(indice, 1);
    favoritaAgora = false;
    mostrarToast("Runa removida das favoritas", "☆");
  }
  salvarEstadoJogo(estado);
  return favoritaAgora;
}

// ---------- Item 10: Brasão do cabeçalho evolui com o nível ----------

// Um ícone por nível (índices 0 a 6), do humilde 🪨 até o 🏰 de Mestre
const ICONES_BRASAO = ["🪨", "🧱", "🏗️", "🛡️", "⚔️", "🔮", "🏰"];

function atualizarBrasaoAvatar() {
  const elemento = document.getElementById("brasao-avatar");
  if (!elemento) return;
  const estado = obterEstadoJogo();
  const nivel = calcularNivel(estado.xp);
  const novoIcone = ICONES_BRASAO[nivel.indice] || "🏰";
  if (elemento.textContent !== novoIcone) elemento.textContent = novoIcone;
  elemento.title = `Nível ${nivel.indice + 1}: ${nivel.nome}`;
}

// ---------- Item 7: Diário do Aprendiz ----------

function montarBotaoDiario() {
  const barra = document.getElementById("barra-navegacao");
  if (!barra) return;

  const botao = document.createElement("button");
  botao.id = "botao-diario";
  botao.title = "Diário do Aprendiz — resumo do seu progresso";
  botao.setAttribute("aria-label", "Abrir o Diário do Aprendiz");
  botao.textContent = "📖";
  botao.className = "widget-diario";
  botao.addEventListener("click", abrirModalDiario);
  barra.appendChild(botao);
}

// Sugere o próximo passo natural: primeira runa não lida; se o bloco está
// todo lido, a missão pendente; depois o Julgamento Supremo; e por fim o certificado.
function sugerirProximoPasso() {
  const estado = obterEstadoJogo();
  const lidas = obterRunasLidas();

  for (const bloco of reinosDados) {
    const nomeBloco = (bloco.title.split("—")[1] || bloco.title).trim();

    const runaPendente = bloco.subtemas.find((st) => !lidas.includes(st.id));
    if (runaPendente) {
      return {
        texto: `Leia a runa ${runaPendente.title}`,
        acao: () => { fecharModalDiario(); abrirModalRuna(runaPendente.id); },
      };
    }
    if (!estado.missoesCompletas.includes(bloco.id)) {
      return {
        texto: `Encare o Julgamento do reino "${nomeBloco}"`,
        acao: () => { fecharModalDiario(); abrirModalMissao(bloco.id); },
      };
    }
    if (!estado.missoesBossCompletas.includes(bloco.id)) {
      return {
        texto: `Desafie o Julgamento Supremo de "${nomeBloco}"`,
        acao: () => { fecharModalDiario(); abrirModalMissaoBoss(bloco.id); },
      };
    }
  }

  return { texto: "Tudo completo! Baixe seu Certificado de Mestre Rúnico 🎓", acao: null };
}

// Roteiro de abrirModalDiario:
//   1. lê o progresso (estado do jogo, runas lidas, nível)
//   2. monta as partes do diário como texto: linhas por reino, favoritas,
//      anotações do caderno e o "próximo passo" (sugerirProximoPasso)
//   3. junta tudo no painel, põe na tela e liga os botões
//      (fechar, próximo passo, abrir favorita, abrir anotação, Esc)
function abrirModalDiario() {
  fecharModalRuna();
  fecharModalDiario(); // evita empilhar dois diários

  const estado = obterEstadoJogo();
  const lidas = obterRunasLidas();
  const nivel = calcularNivel(estado.xp);
  const totalRunas = Object.keys(dadosEspecificosCards).length;

  const overlay = document.createElement("div");
  overlay.id = "modal-diario-overlay";
  overlay.style.cssText = "position:fixed; inset:0; z-index:50; background:rgba(6,7,10,0.85); display:flex; align-items:center; justify-content:center; padding:1rem;";

  const painel = document.createElement("div");
  painel.className = "painel-leitura";
  painel.style.cssText = "max-width:520px; width:100%; max-height:85vh; overflow-y:auto; padding:1.5rem 2rem; position:relative;";

  // Progresso por bloco (linha a linha)
  const linhasBlocos = reinosDados.map((bloco) => {
    const lidasNoBloco = bloco.subtemas.filter((st) => lidas.includes(st.id)).length;
    const totalNoBloco = bloco.subtemas.length;
    const completo = lidasNoBloco === totalNoBloco;
    const missao = estado.missoesCompletas.includes(bloco.id) ? " ⚔️" : "";
    const boss = estado.missoesBossCompletas.includes(bloco.id) ? " 👑" : "";
    // Nome no matiz do reino escurecido (30% da cor + preto) — ver .diario-reino no CSS
    const corTexto = typeof misturarCorReino === "function"
      ? misturarCorReino(bloco.hex, "#000000", 0.3) : "#2a1f14";
    return `<li style="margin-bottom:0.3rem; ${completo ? "opacity:0.85;" : ""}">
      <span class="diario-reino" style="--cor-reino:${bloco.hex}; --cor-reino-texto:${corTexto};">${bloco.title}</span>
      <span style="white-space:nowrap;">— ${lidasNoBloco}/${totalNoBloco} runas${completo ? " ✓" : ""}${missao}${boss}</span>
    </li>`;
  }).join("");

  // Lista de favoritas (item 8) — clicáveis pra abrir direto a runa
  const favoritas = (estado.runasFavoritas || []).filter((id) => dadosEspecificosCards[id]);
  const listaFavoritas = favoritas.length
    ? favoritas.map((id) => `
        <button type="button" class="btn-gotico botao-favorita-diario" data-runa-id="${id}"
          style="display:block; width:100%; text-align:left; font-size:0.75rem; padding:0.4rem 0.7rem; margin-bottom:0.35rem;">
          ⭐ ${dadosEspecificosCards[id].title}
        </button>`).join("")
    : `<p style="font-size:0.8rem; opacity:0.7;">Nenhuma favorita ainda. Abra uma runa e clique na ☆ pra marcar pra revisão.</p>`;

  // Anotações do Caderno do Aprendiz — mesma mecânica das favoritas
  const idsComNota = Object.keys(estado.notasRunas || {}).filter((id) => dadosEspecificosCards[id]);
  const listaNotas = idsComNota.length
    ? idsComNota.map((id) => `
        <button type="button" class="btn-gotico botao-nota-diario" data-runa-id="${id}"
          style="display:block; width:100%; text-align:left; font-size:0.75rem; padding:0.4rem 0.7rem; margin-bottom:0.35rem;">
          📝 ${dadosEspecificosCards[id].title}
        </button>`).join("")
    : `<p style="font-size:0.8rem; opacity:0.7;">Nenhuma anotação ainda. Abra uma runa e escreva no 📝 Caderno do Aprendiz.</p>`;

  const passo = sugerirProximoPasso();

  painel.innerHTML = `
    <button id="fechar-modal-diario" aria-label="Fechar" class="btn-gotico"
      style="position:absolute; top:0.75rem; right:0.75rem; padding:0.3rem 0.7rem; font-size:0.9rem;">✕</button>

    <h2 class="font-display" style="margin-top:0;">📖 Diário do Aprendiz</h2>
    <p style="font-style:italic; opacity:0.85; margin-top:-0.25rem;">O registro da sua jornada pelo Reino.</p>
    <div class="divisor-rune"></div>

    <p><strong>${ICONES_BRASAO[nivel.indice] || "🏰"} Nível ${nivel.indice + 1}: ${nivel.nome}</strong> — ${estado.xp} Poder Rúnico</p>
    <p>🔥 Chama do Forjador: ${estado.streakDias || 0} dia(s) seguidos (recorde: ${estado.streakRecorde || 0})</p>
    <p>📜 Runas lidas: ${lidas.length}/${totalRunas} &nbsp;·&nbsp; ⚔️ Julgamentos: ${estado.missoesCompletas.length}/7 &nbsp;·&nbsp; 👑 Supremos: ${estado.missoesBossCompletas.length}/7</p>
    <p>🏆 Desafios resolvidos: ${estado.desafiosResolvidos.length} &nbsp;·&nbsp; 🏅 Selos: ${estado.conquistas.length}/${CONQUISTAS_DEFINICOES.length}${estado.sprintRecorde ? ` &nbsp;·&nbsp; ⚡ Recorde no Sprint: ${estado.sprintRecorde}` : ""}${estado.torreRecorde ? ` &nbsp;·&nbsp; 🗼 Torre: andar ${estado.torreRecorde}` : ""}</p>

    <div class="divisor-losango"><span>❖</span></div>

    <h3 class="font-display" style="font-size:0.95rem;">Progresso por reino</h3>
    <ul style="list-style:none; padding:0; font-size:0.8rem;">${linhasBlocos}</ul>

    <h3 class="font-display" style="font-size:0.95rem;">⭐ Runas favoritas (revisão)</h3>
    ${listaFavoritas}

    <h3 class="font-display" style="font-size:0.95rem;">📝 Caderno do Aprendiz</h3>
    ${listaNotas}

    <div class="divisor-rune"></div>

    <div class="painel-pergaminho-velho" style="padding:1rem; border-radius:10px;">
      <strong>👉 Próximo passo sugerido:</strong>
      <p style="margin:0.5rem 0 0;">${passo.texto}</p>
      ${passo.acao ? '<button id="botao-proximo-passo" class="btn-gotico" style="display:block; margin-top:0.75rem; font-size:0.75rem;">Ir agora ➜</button>' : ""}
    </div>
  `;

  overlay.appendChild(painel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (evento) => { if (evento.target === overlay) fecharModalDiario(); });
  painel.querySelector("#fechar-modal-diario").addEventListener("click", fecharModalDiario);

  const botaoPasso = painel.querySelector("#botao-proximo-passo");
  if (botaoPasso && passo.acao) botaoPasso.addEventListener("click", passo.acao);

  painel.querySelectorAll(".botao-favorita-diario").forEach((botao) => {
    botao.addEventListener("click", () => {
      fecharModalDiario();
      abrirModalRuna(botao.dataset.runaId);
    });
  });

  painel.querySelectorAll(".botao-nota-diario").forEach((botao) => {
    botao.addEventListener("click", () => {
      fecharModalDiario();
      abrirModalRuna(botao.dataset.runaId);
    });
  });

  document.addEventListener("keydown", fecharComEscDiario);
}

function fecharComEscDiario(evento) {
  if (evento.key === "Escape") fecharModalDiario();
}

function fecharModalDiario() {
  const overlay = document.getElementById("modal-diario-overlay");
  if (overlay) overlay.remove();
  document.removeEventListener("keydown", fecharComEscDiario);
}
