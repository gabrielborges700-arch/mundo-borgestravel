/**
 * jogo-1-estado.js — Sistema de jogo do Mundo Borgestrável (Poder Rúnico, Conquistas e Missões) — parte 1 de 5
 *
 * O sistema de jogo foi dividido em 5 arquivos (etapa M3, 11/12/2026),
 * carregados nesta ordem pelo index.html:
 *   jogo-1-estado.js        o que fica salvo, nível, sequência de dias, XP e runas negras
 *   jogo-2-conquistas.js    conquistas, avisos (toast), barra de XP, galeria, certificado
 *   jogo-3-diario.js        XP de consolo, favoritas, brasão que evolui e o Diário
 *   jogo-4-sprint-torre.js  Sprint Rúnico, Torre do Desafio, conquista da Ponte e Caderno
 *   jogo-5-julgamentos.js   Julgamento do Reino e Supremo + a inicialização
 * Os 5 dividem as mesmas variáveis globais (é como se fossem um arquivo só).
 *
 * Camada opcional por cima do que já existe (leitura de runas, simuladores).
 * Não substitui nada: só observa o que já é salvo e reage a isso.
 *
 * - XP ("Poder Rúnico"): +10 na primeira leitura de cada runa, +5 na
 *   primeira interação real com o simulador dela.
 * - Conquistas: selos automáticos por marcos (primeira runa, bloco
 *   completo, todas as 45 runas, todos os simuladores experimentados).
 * - Missões: ao terminar todas as runas de um bloco, libera um
 *   "Julgamento do Reino" (quiz de 3 perguntas). Acertar 2 de 3 dá um
 *   selo especial e um bônus de XP.
 * - Quizzes (Julgamentos, Sprint, Torre): a ORDEM das opções é embaralhada
 *   a cada vez que a pergunta aparece; a correção usa sempre o índice
 *   original (p.correta), então js/dados não muda.
 *
 * Guarda tudo numa única chave do localStorage: "borgestravel_jogo" (só o
 * nome do certificado fica à parte, em "borgestravel_nome"). Todo acesso
 * passa por armazenamentoLer/armazenamentoGravar (navegacao.js), que caem
 * pra memória quando o navegador bloqueia o localStorage.
 * Depende de reinosDados, missoesPorBloco (js/dados), obterRunasLidas(),
 * runaFoiLida() e do wrapper de armazenamento (navegacao.js) já estarem
 * carregados antes.
 */


const CHAVE_JOGO = "borgestravel_jogo";

// Mínimos de PR de cada nível. Sem atividades diárias dá pra juntar ≈1345 PR
// (runas + simuladores ≈675, Julgamentos 210, Supremos 350, desafios, Ilha).
// Ler tudo sozinho leva até o nível 4-5; o Mestre exige vencer os Julgamentos
// Supremos. Só o nível EXIBIDO depende disso — o XP salvo nunca muda.
const NIVEIS = [
  { min: 0, nome: "Aprendiz de Pedra" },
  { min: 100, nome: "Aprendiz de Argamassa" },
  { min: 250, nome: "Andarilho dos Alicerces" },
  { min: 450, nome: "Guardião das Vigas" },
  { min: 700, nome: "Cavaleiro do Aço" },
  { min: 950, nome: "Arquiteto Rúnico" },
  { min: 1200, nome: "Mestre do Reino das Super Estruturas" },
];

// Selos especiais concedidos manualmente ao vencer a missão de cada bloco
const SELOS_MISSAO = {
  bloco0: { nome: "Selo do Portal", icone: "🗺️" },
  bloco1: { nome: "Selo do Vilarejo", icone: "🏘️" },
  bloco2: { nome: "Selo de MecTec", icone: "🏙️" },
  bloco3: { nome: "Selo do Reino NEXUS", icone: "⚙️" },
  bloco4: { nome: "Selo dos Músculos", icone: "💪" },
  bloco5: { nome: "Selo dos Esqueletos", icone: "🦴" },
  bloco6: { nome: "Selo da Grande Aliança", icone: "🏰" },
};

// Selos especiais concedidos ao vencer o "Julgamento Supremo" (mini-boss) de cada bloco
const SELOS_BOSS = {
  bloco0: { nome: "Supremo do Portal", icone: "👑" },
  bloco1: { nome: "Supremo do Vilarejo", icone: "👑" },
  bloco2: { nome: "Supremo de MecTec", icone: "👑" },
  bloco3: { nome: "Supremo do Reino NEXUS", icone: "👑" },
  bloco4: { nome: "Supremo dos Músculos", icone: "👑" },
  bloco5: { nome: "Supremo dos Esqueletos", icone: "👑" },
  bloco6: { nome: "Supremo da Grande Aliança", icone: "👑" },
};

// ---------- Estado (localStorage) ----------

function obterEstadoJogo() {
  try {
    const salvo = armazenamentoLer(CHAVE_JOGO);
    if (!salvo) return estadoJogoPadrao();
    const estado = JSON.parse(salvo);
    return Object.assign(estadoJogoPadrao(), estado);
  } catch (erro) {
    return estadoJogoPadrao();
  }
}

function estadoJogoPadrao() {
  return {
    xp: 0,
    runasComXP: [],
    simuladoresComXP: [],
    conquistas: [],
    missoesCompletas: [],
    missoesBossCompletas: [],
    desafiosResolvidos: [],
    ultimaVisita: null,
    streakDias: 0,
    streakRecorde: 0,
    consolosXP: [],          // item 6: blocos que já deram o XP de consolo por errar a missão
    runasFavoritas: [],      // item 8: runas marcadas com estrela pra revisar depois
    sprintUltimoDia: null,   // item 9: última data em que o sprint premiou XP (1x por dia)
    sprintRecorde: 0,        // item 9: recorde de acertos num sprint
    constancia: {},          // item 11: mapa "AAAA-MM-DD" -> runaId (1 simulador novo por dia)
    runasNegrasLidas: [],    // Ilha Amaldiçoada: ids "E.x" já lidos (separado das 45 runas
                             // de propósito — não pode inflar o contador nem o certificado)
    torreRecorde: 0,         // Torre do Desafio Infinito: andar mais alto já alcançado
    torreUltimoDia: null,    // Torre: última data em que premiou XP (1x por dia)
    notasRunas: {},          // Caderno do Aprendiz: mapa runaId -> texto da anotação
  };
}

function salvarEstadoJogo(estado) {
  try {
    // se o navegador bloquear localStorage, o wrapper guarda em memória e o
    // jogo continua funcionando na sessão atual, só não salva entre visitas
    armazenamentoGravar(CHAVE_JOGO, JSON.stringify(estado));
  } catch (erro) {
    // estado impossível de serializar: melhor perder esse save do que travar o jogo
  }
}

// ---------- Nível ----------

function calcularNivel(xp) {
  let atual = NIVEIS[0];
  let indice = 0;
  for (let i = 0; i < NIVEIS.length; i++) {
    if (xp >= NIVEIS[i].min) {
      atual = NIVEIS[i];
      indice = i;
    }
  }
  const proximo = NIVEIS[indice + 1] || null;
  return { nome: atual.nome, indice, proximoLimite: proximo ? proximo.min : null };
}

// ---------- Streak diário ("Chama do Forjador") ----------

// Bônus de XP concedido ao bater certos marcos de dias seguidos
const MARCOS_STREAK = { 3: 15, 7: 40, 14: 80, 30: 200 };

// Formata como "AAAA-MM-DD" no fuso LOCAL do jogador. (toISOString usa UTC:
// em Brasília o "dia" virava às 21h.) Streak, Sprint, Torre e constância
// comparam essas strings, então o formato precisa ser sempre este.
function formatarDiaLocal(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function dataDeHoje() {
  return formatarDiaLocal(new Date()); // formato "AAAA-MM-DD"
}

// Hoje deslocado em dias (−1 = ontem, +1 = amanhã), no mesmo formato
function diaDeslocado(dias) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return formatarDiaLocal(data);
}

function atualizarStreak() {
  const estado = obterEstadoJogo();
  const hoje = dataDeHoje();

  if (estado.ultimaVisita === hoje) return; // já contou hoje, não faz nada

  // Saves antigos gravavam o dia em UTC: quem visitou à noite pode ter
  // "amanhã" salvo. Conta como hoje, senão a troca pro horário local
  // apagaria a chama de quem volta na mesma noite.
  if (estado.ultimaVisita === diaDeslocado(1)) return;

  const ontemStr = diaDeslocado(-1);

  if (estado.ultimaVisita === ontemStr) {
    estado.streakDias += 1; // visitou ontem também: streak continua
  } else {
    estado.streakDias = 1; // quebrou a sequência (ou é a primeira visita): reinicia
  }

  estado.ultimaVisita = hoje;
  if (estado.streakDias > estado.streakRecorde) estado.streakRecorde = estado.streakDias;

  const bonus = MARCOS_STREAK[estado.streakDias] || 0;
  if (bonus > 0) estado.xp += bonus;

  salvarEstadoJogo(estado);

  if (bonus > 0) {
    mostrarToast(`Chama de ${estado.streakDias} dias seguidos! +${bonus} PR`, "🔥");
  } else if (estado.streakDias > 1) {
    mostrarToast(`Chama do Forjador: ${estado.streakDias} dias seguidos`, "🔥");
  }
}

function montarChamaForjador() {
  const barra = document.getElementById("barra-navegacao");
  if (!barra) return;

  const elemento = document.createElement("span");
  elemento.id = "chama-forjador";
  elemento.title = "Dias seguidos visitando o reino";
  elemento.className = "widget-chama";
  barra.appendChild(elemento);
  atualizarChamaForjador();
}

function atualizarChamaForjador() {
  const elemento = document.getElementById("chama-forjador");
  if (!elemento) return;
  const estado = obterEstadoJogo();
  elemento.textContent = estado.streakDias > 0 ? `🔥 ${estado.streakDias}d` : "";
}

// ---------- Desafios resolvidos (marcação manual pelo jogador) ----------

function desafioFoiResolvido(runaId) {
  return obterEstadoJogo().desafiosResolvidos.includes(runaId);
}

function marcarDesafioResolvido(runaId) {
  const estado = obterEstadoJogo();
  if (estado.desafiosResolvidos.includes(runaId)) return;
  estado.desafiosResolvidos.push(runaId);
  estado.xp += 5;
  salvarEstadoJogo(estado);
  atualizarBarraXP();
  mostrarToast("Desafio resolvido! +5 Poder Rúnico", "🏆");
  if (typeof somTocar === "function") somTocar("acerto");
  verificarConquistas();
}

// ---------- Concessão de XP ----------

function concederXPLeitura(runaId) {
  const estado = obterEstadoJogo();
  if (estado.runasComXP.includes(runaId)) return;
  estado.runasComXP.push(runaId);
  estado.xp += 10;
  salvarEstadoJogo(estado);
  atualizarBarraXP();
  mostrarToast(`+10 Poder Rúnico`, "✨");
  if (typeof somTocar === "function") somTocar("xp");
  verificarConquistas();
}

// ---------- Ilha Amaldiçoada (runas negras) ----------

function runaNegraFoiLida(runaId) {
  return (obterEstadoJogo().runasNegrasLidas || []).includes(runaId);
}

function concederXPRunaNegra(runaId) {
  const estado = obterEstadoJogo();
  if (!estado.runasNegrasLidas) estado.runasNegrasLidas = [];
  if (estado.runasNegrasLidas.includes(runaId)) return;
  estado.runasNegrasLidas.push(runaId);
  estado.xp += 10;
  salvarEstadoJogo(estado);
  atualizarBarraXP();
  mostrarToast("+10 Poder Rúnico", "💀");
  if (typeof somTocar === "function") somTocar("xp");
  verificarConquistas();
}

function notificarSimuladorUsado(runaId) {
  const estado = obterEstadoJogo();

  // Item 11: registra o uso pro selo de constância (independe do XP,
  // conta também quando o jogador REVISITA um simulador em outro dia)
  const registrouConstancia = registrarConstancia(estado, runaId);

  const primeiraVez = !estado.simuladoresComXP.includes(runaId);
  if (primeiraVez) {
    estado.simuladoresComXP.push(runaId);
    estado.xp += 5;
  }

  if (!primeiraVez && !registrouConstancia) return; // nada mudou, não salva à toa

  salvarEstadoJogo(estado);
  if (primeiraVez) {
    atualizarBarraXP();
    mostrarToast(`+5 Poder Rúnico`, "🛠️");
    if (typeof somTocar === "function") somTocar("xp");
  }
  verificarConquistas();
}

// Item 11 ("Forjador Constante"): guarda no máximo 1 simulador por dia,
// e só se for um simulador que ainda não contou em nenhum outro dia.
// Retorna true se registrou algo novo.
function registrarConstancia(estado, runaId) {
  if (!estado.constancia) estado.constancia = {};
  const hoje = dataDeHoje();
  if (estado.constancia[hoje]) return false; // hoje já contou
  if (Object.values(estado.constancia).includes(runaId)) return false; // esse simulador já contou noutro dia
  estado.constancia[hoje] = runaId;
  return true;
}

function blocosComSimuladorUsado(estado) {
  const blocos = new Set();
  estado.simuladoresComXP.forEach((runaId) => blocos.add(runaId.split(".")[0]));
  return Array.from(blocos);
}
