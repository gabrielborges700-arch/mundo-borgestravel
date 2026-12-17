/**
 * base.js — KIT COMUM (etapa O1 da reorganização, 10/12/2026)
 *
 * Ferramentas que vários arquivos usavam, cada um com a sua própria cópia.
 * Agora moram aqui, num lugar só: um conserto vale para o site inteiro.
 * Carregar ANTES de todos os outros .js (é o primeiro <script> do index.html).
 *
 *   armazenamentoLer(chave)          lê o que ficou guardado no aparelho
 *   armazenamentoGravar(chave, valor) guarda no aparelho
 *   armazenamentoLerJSON(chave, padrao) lê uma lista/objeto guardado (ou o padrão)
 *   combinaMidia("(min-width: 768px)") true se a tela combina com a consulta
 *   menosMovimento()                 true se a pessoa pediu "reduzir movimento"
 *   SVG_NS                           o endereço oficial do SVG (para desenhar pelo código)
 *   COR_TINTA                        "#3b2412", a tinta marrom dos desenhos (mapa, obras, simuladores)
 *   criarElemento(tag, classe, texto) peça de HTML pronta, com classe e texto
 *   criarBotao(rotulo, acao, classe)  botão btn-gotico que roda a ação no clique
 *   criarSVG(tag, atributos, pai)    peça de SVG pronta, já dentro do pai
 *   escaparHTML(texto)               texto seguro para pôr dentro do HTML
 *   limitarEntre(valor, min, max)    prende o número entre min e max
 *   arredondar1(valor)               arredonda para 1 casa decimal
 *   numeroBR(valor, casas)           "1.234,50" (número no jeito brasileiro)
 *   dataISO(data)                    "2026-12-17" (pelo relógio do aparelho)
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

// Lê um valor guardado como JSON (lista ou objeto). Volta o padrão quando não
// há nada guardado, quando o texto está estragado ou quando o tipo não bate
// (esperava objeto e veio lista, por exemplo). Ex.: armazenamentoLerJSON("borgestravel_bau", null)
function armazenamentoLerJSON(chave, padrao) {
  let valor;
  try { valor = JSON.parse(armazenamentoLer(chave)); } catch (erro) { return padrao; }
  if (valor === null) return padrao; // nada guardado
  const esperaObjeto = padrao !== null && typeof padrao === "object";
  if (esperaObjeto && (typeof valor !== "object" || Array.isArray(valor) !== Array.isArray(padrao))) return padrao;
  return valor;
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
// A tinta marrom-escura de todos os traços desenhados pelo código (mapa, obras, simuladores)
const COR_TINTA = "#3b2412";

// Cria uma peça de HTML já com a classe e o texto. Ex.: criarElemento("p", "aviso", "Oi")
function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

// Cria um botão no estilo do site (btn-gotico) que roda a ação ao ser clicado.
// Ex.: criarBotao("Fechar", fechar, "ex-secundario")
function criarBotao(rotulo, acao, classe) {
  const botao = criarElemento("button", "btn-gotico " + (classe || ""), rotulo);
  botao.type = "button";
  botao.addEventListener("click", acao);
  return botao;
}

// Cria uma peça de SVG com os atributos (os vazios ficam de fora) e já põe dentro do pai.
// Ex.: criarSVG("circle", { cx: 10, cy: 10, r: 4 }, desenho)
function criarSVG(tag, atributos, pai) {
  const elemento = document.createElementNS(SVG_NS, tag);
  if (atributos) {
    for (const nome in atributos) {
      if (atributos[nome] !== undefined && atributos[nome] !== null) elemento.setAttribute(nome, atributos[nome]);
    }
  }
  if (pai) pai.appendChild(elemento);
  return elemento;
}

// ---------- Textos e números (etapa 5: antes havia uma cópia em cada arquivo) ----------

// Deixa um texto seguro para entrar no HTML: & < > " viram códigos que só aparecem
// como letra (assim um texto nunca vira tag sem querer).
function escaparHTML(texto) {
  return String(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Prende um número entre um mínimo e um máximo. Ex.: limitarEntre(15, 0, 10) dá 10.
function limitarEntre(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

// Arredonda para 1 casa decimal (deixa os desenhos SVG com números curtos).
function arredondar1(valor) {
  return Math.round(valor * 10) / 10;
}

// Número no jeito brasileiro, com casas fixas. Ex.: numeroBR(1234.5, 2) dá "1.234,50".
// Navegador sem toLocaleString: arredonda e troca o ponto pela vírgula.
function numeroBR(valor, casas) {
  casas = casas || 0;
  try { return Number(valor).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }); }
  catch (e) { return String(Math.round(valor * Math.pow(10, casas)) / Math.pow(10, casas)).replace(".", ","); }
}

// A data no formato "2026-12-17" (pelo relógio do aparelho, não pelo de Londres).
function dataISO(data) {
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return data.getFullYear() + "-" + mes + "-" + dia;
}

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
