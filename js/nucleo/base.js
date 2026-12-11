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
 *   anunciarFuncao("nome")           a função global passa a avisar quando roda (O3)
 *   depoisDeRodar("nome", fn)        fn roda logo depois dela (antesDeRodar: logo antes)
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

// ---------- Avisos: "depois que tal função rodar, faça isto" (etapa O3) ----------
// Antes, cada arquivo que queria agir depois de uma função do jogo a
// EMBRULHAVA: guardava a antiga e punha outra no lugar. Funcionava, mas
// prendia tudo à ordem exata dos <script>, e um erro num embrulho derrubava
// os que vinham depois. Agora o arquivo dono da função a deixa avisar, uma vez:
//     anunciarFuncao("aposRenderizarBlocos");               (no topo do jogo-5-julgamentos.js)
// e quem precisa se inscreve, em qualquer arquivo:
//     depoisDeRodar("aposRenderizarBlocos", function () { decorar(); });
// Os inscritos rodam na ordem em que se inscreveram (a dos <script> no
// index.html) e recebem (resultado, ...os argumentos da chamada). Um erro num
// inscrito vai para o console e não impede os outros. antesDeRodar() é igual,
// mas roda antes da função e recebe só os argumentos.
const inscritosAntes = {};
const inscritosDepois = {};

function antesDeRodar(nome, fn) {
  (inscritosAntes[nome] || (inscritosAntes[nome] = [])).push(fn);
}

function depoisDeRodar(nome, fn) {
  (inscritosDepois[nome] || (inscritosDepois[nome] = [])).push(fn);
}

function rodarInscritos(lista, rotulo, valores) {
  if (!lista) return;
  lista.slice().forEach(function (fn) {
    try { fn.apply(null, valores); }
    catch (erro) { if (window.console) console.error(rotulo + ":", erro); }
  });
}

// Só funciona com função declarada com "function nome() {}" num <script>
// comum: ela é uma propriedade do window. Chamar no TOPO do arquivo dono
// (a declaração já existe ali), antes que alguém guarde a versão sem aviso.
function anunciarFuncao(nome) {
  const original = window[nome];
  window[nome] = function () {
    const argumentos = Array.prototype.slice.call(arguments);
    rodarInscritos(inscritosAntes[nome], "antes de " + nome, argumentos);
    const resultado = original.apply(this, arguments);
    rodarInscritos(inscritosDepois[nome], "depois de " + nome, [resultado].concat(argumentos));
    return resultado;
  };
}
