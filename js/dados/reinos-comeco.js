/**
 * reinos-comeco.js — o começo do conteúdo do Mundo Borgestrável
 * Nasceu da junção de 3 protótipos (Lovable, Base44 e BORGESTR-VEL) e foi
 * ampliado depois com o sistema de jogo.
 * Os arquivos de js/dados não têm lógica, só dados (textos, cores e estrutura):
 *  - os 7 blocos (0 a 6) com 45 runas, mais a Ilha Amaldiçoada com
 *    7 runas negras (E.1 a E.7) — 52 runas no total;
 *  - as missões de cada bloco, as perguntas extras do boss
 *    ("Julgamento Supremo") e os guardiões dos reinos.
 *
 * Até a etapa M2 da modularização (11/12/2026) era tudo um arquivo só,
 * o js/dados. Agora este arquivo cria as listas VAZIAS e cada reino põe
 * nelas a sua parte, na ordem dos <script> do index.html:
 *   reino-0-portal.js ... reino-6-grande-alianca.js, ilha-amaldicoada.js
 *   e cronica-fundadora.js (os textos longos).
 */

// Estrutura dos 7 blocos e seus subtemas (runas)
const reinosDados = [];

// Brasões heráldicos de cada bloco (origem: Lovable)
const brasoesPorBloco = {};

// Conteúdo detalhado de cada uma das 45 runas (origem: Base44, versão mais completa)
const dadosEspecificosCards = {};

// ---------------------------------------------------------------------
// Missões dos blocos ("Julgamento do Reino") — 3 perguntas por bloco,
// liberadas quando todas as runas daquele bloco já foram lidas.
// Cada pergunta usa fatos e conceitos que já aparecem nas curiosidades
// das próprias runas do bloco, então não exige conteúdo novo.
// ---------------------------------------------------------------------
const missoesPorBloco = {};

// Perguntas extras (mais difíceis) do "Julgamento Supremo" — mini-boss opcional de cada bloco.
// Somadas às 3 perguntas normais de missoesPorBloco, formam um total de 5 perguntas (precisa 4/5 pra passar).
const missoesBossPorBloco = {};

// =====================================================================
// Guardiões dos Reinos — um personagem por bloco (+ o Cronista da Ilha).
// A fala certa é escolhida pelo app.js conforme o progresso do jogador:
// saudacao (0 runas) → emProgresso → quaseLa (falta 1) → completo.
// Voz no estilo do Mago Aurelius: "tu", 2-3 frases, 1 analogia + 1 empurrão.
// =====================================================================
const guardioesPorBloco = {};

// Função utilitária: extrai o "nome curto" de um bloco a partir do título completo
function nomeCurtoReino(title) {
  const parts = title.split("—");
  return (parts[1] || title).trim();
}
