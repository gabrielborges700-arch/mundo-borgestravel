/**
 * base.js — KIT COMUM (etapa O1 da reorganização, 10/12/2026)
 *
 * Ferramentas que vários arquivos usavam, cada um com a sua própria cópia.
 * Agora moram aqui, num lugar só: um conserto vale para o site inteiro.
 * Carregar ANTES de todos os outros .js (é o primeiro <script> do index.html).
 *
 *   armazenamentoLer(chave)          lê o que ficou guardado no aparelho
 *   armazenamentoGravar(chave, valor) guarda no aparelho
 *   combinaMidia("(min-width: 768px)") true se a tela combina com a consulta
 *   menosMovimento()                 true se a pessoa pediu "reduzir movimento"
 *   SVG_NS                           o endereço oficial do SVG (para desenhar pelo código)
 */

// ---------- Armazenamento (veio do navegacao.js) ----------
// Em alguns navegadores (file://, modo privado, webviews) o localStorage
// não existe ou LANÇA exceção só de ser acessado. Quando a gravação falha,
// o valor fica guardado neste objeto: o progresso funciona normal durante
// a visita, só não sobrevive a fechar a aba.

const armazenamentoMemoria = {};

function armazenamentoLer(chave) {
  // Se a última gravação dessa chave falhou, a memória tem o valor mais novo
  if (Object.prototype.hasOwnProperty.call(armazenamentoMemoria, chave)) {
    return armazenamentoMemoria[chave];
  }
  try {
    return window.localStorage.getItem(chave);
  } catch (erro) {
    return null; // navegador bloqueando e nada gravado ainda nesta visita
  }
}

function armazenamentoGravar(chave, valor) {
  const texto = String(valor);
  try {
    window.localStorage.setItem(chave, texto);
    // Gravou de verdade: o localStorage volta a ser a fonte (assim outra aba
    // aberta do site continua enxergando o progresso mais recente)
    delete armazenamentoMemoria[chave];
  } catch (erro) {
    // bloqueado (ou sem espaço): guarda só na memória desta visita
    armazenamentoMemoria[chave] = texto;
  }
}

// ---------- Tela e acessibilidade ----------

// true se a tela combina com a consulta CSS; navegador sem matchMedia = false
function combinaMidia(consulta) {
  try { return !!(window.matchMedia && window.matchMedia(consulta).matches); } catch (e) { return false; }
}

// true se o aparelho pede "reduzir movimento": as animações ficam paradas
function menosMovimento() {
  return combinaMidia("(prefers-reduced-motion: reduce)");
}

// ---------- Desenho ----------
const SVG_NS = "http://www.w3.org/2000/svg";
