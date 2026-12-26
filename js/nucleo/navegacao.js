/**
 * navegacao.js — Navegação entre blocos e progresso salvo (Fase 8)
 *
 * - Barra fixa no topo com atalho pra cada um dos 7 blocos (rola a
 *   página até o bloco e já abre ele).
 * - Progresso salvo no navegador (localStorage): quais das 45 runas
 *   você já leu. Continua salvo mesmo se fechar a aba ou desligar o PC
 *   (só se perde se limpar os dados do navegador).
 * - Contador "X / 45 runas lidas" na barra de navegação.
 * - Botão flutuante "voltar ao topo".
 * - O caminho seguro pro localStorage (armazenamentoLer/armazenamentoGravar)
 *   mudou para o base.js, que carrega antes de todos.
 */

// irParaBloco avisa quando roda (base.js): o vida.js se inscreve (o "pouso" no reino)
anunciarFuncao("irParaBloco");

const CHAVE_PROGRESSO = "borgestravel_runas_lidas";

// (o armazenamento seguro — armazenamentoLer/armazenamentoGravar — mora no base.js)

// ---------- Progresso (localStorage) ----------

// Memória da última leitura. Desenhar o mapa pergunta "essa runa já foi
// lida?" centenas de vezes seguidas; sem esta memória, cada pergunta
// relia e decodificava o JSON inteiro. Agora só decodifica de novo quando o
// texto guardado muda (gravar uma runa nova muda o texto, então nunca fica
// desatualizada).
let runasLidasTexto;       // o texto guardado da última vez (undefined = nunca leu)
let runasLidasLista = [];  // a lista que saiu daquele texto

function listaRunasLidasAtual() {
  const texto = armazenamentoLer(CHAVE_PROGRESSO);
  if (texto !== runasLidasTexto) {
    runasLidasTexto = texto;
    // Padrão [] cobre os três casos: nada guardado, JSON estragado e JSON que não é lista
    runasLidasLista = armazenamentoLerJSON(CHAVE_PROGRESSO, []);
  }
  return runasLidasLista;
}

// Devolve uma CÓPIA: quem recebe pode mexer na lista (o marcarRunaComoLida
// faz push) sem estragar a memória acima.
function obterRunasLidas() {
  return listaRunasLidasAtual().slice();
}

function marcarRunaComoLida(runaId) {
  const lidas = obterRunasLidas();
  const jaEstavaLida = lidas.includes(runaId);
  if (!jaEstavaLida) {
    lidas.push(runaId);
    // se o navegador bloquear localStorage, o wrapper guarda em memória e o
    // site continua funcionando normal, só não salva entre visitas
    armazenamentoGravar(CHAVE_PROGRESSO, JSON.stringify(lidas));
  }
  atualizarContadorProgresso();
  // Hook do sistema de jogo (jogo-1-estado.js) — concede XP só na primeira leitura da runa
  if (!jaEstavaLida && typeof concederXPLeitura === "function") {
    concederXPLeitura(runaId);
  }
}

function runaFoiLida(runaId) {
  return listaRunasLidasAtual().includes(runaId); // só consulta: dispensa a cópia
}

function atualizarContadorProgresso() {
  const contador = document.getElementById("contador-progresso");
  if (!contador) return;
  const total = Object.keys(dadosEspecificosCards).length;
  contador.textContent = `${obterRunasLidas().length} / ${total} runas lidas`;
}

// ---------- Barra de navegação fixa ----------

function montarBarraNavegacao() {
  const barra = document.createElement("nav");
  barra.id = "barra-navegacao";
  barra.className = "barra-navegacao";
  barra.setAttribute("aria-label", "Navegação entre blocos");

  const listaBotoes = criarElemento("div", "barra-navegacao-lista");

  reinosDados.forEach((bloco) => {
    const botao = criarElemento("button", null, bloco.num);
    botao.title = bloco.title;
    botao.className = "botao-bloco-nav";
    // "data-nav-bloco" (e NÃO "data-bloco-id") de propósito: o atributo
    // data-bloco-id é o contrato dos painéis com jogo-5-julgamentos.js/app.js, e usá-lo
    // aqui faria os botões da barra serem confundidos com os painéis.
    botao.dataset.navBloco = bloco.id;
    // A cor vem dos dados de cada bloco; o CSS deriva gradiente e brilho dela
    botao.style.setProperty("--cor-reino", bloco.hex);
    botao.addEventListener("click", () => irParaBloco(bloco.id));
    listaBotoes.appendChild(botao);
  });

  // Ilha Amaldiçoada (conteúdo bônus) — botão 💀 no fim da fileira
  if (typeof ilhaAmaldicoada !== "undefined") {
    const botaoIlha = criarElemento("button", null, "💀");
    botaoIlha.title = ilhaAmaldicoada.title;
    botaoIlha.className = "botao-bloco-nav";
    botaoIlha.dataset.navBloco = ilhaAmaldicoada.id;
    botaoIlha.style.setProperty("--cor-reino", ilhaAmaldicoada.hex);
    botaoIlha.addEventListener("click", () => irParaBloco(ilhaAmaldicoada.id));
    listaBotoes.appendChild(botaoIlha);
  }

  const contador = document.createElement("span");
  contador.id = "contador-progresso";
  contador.className = "contador-progresso";

  barra.appendChild(listaBotoes);
  barra.appendChild(contador);
  document.body.insertBefore(barra, document.body.firstChild);

  atualizarContadorProgresso();
}

// ---------- Indicador de "reino ativo" na barra (a gema acesa) ----------
// Celular e tablet (trilha vertical): acende o reino cujo painel cruza a
// faixa central da tela, conforme a pessoa rola.
// Computador (Mapa do Reino: todos os reinos numa carta só): "o meio da tela"
// não diz nada lá. O reino 4 mora no meio da carta e ficava SEMPRE aceso,
// até depois de abrir outro reino (a câmera voava e a gema era escolhida no
// meio do voo). Então ali a gema segue o reino ABERTO (o último aberto) e,
// sem nenhum aberto, o reino do "Você está aqui" (o próximo da jornada).

let observadorSecaoAtiva = null;

function acenderGemaDoReino(blocoId) {
  document.querySelectorAll(".botao-bloco-nav").forEach((botao) => {
    botao.classList.toggle("ativo", botao.dataset.navBloco === blocoId);
  });
}

function estaNoMapaDoComputador() {
  return typeof modoMapaDesktop === "function" && modoMapaDesktop();
}

// blocosAbertosDesktop é do app.js; mapaMundo.reinoAtual é o "Você está aqui"
function gemaDoMapaDoComputador() {
  if (blocosAbertosDesktop.length) return blocosAbertosDesktop[blocosAbertosDesktop.length - 1];
  return window.mapaMundo ? window.mapaMundo.reinoAtual() : null;
}

function configurarObservadorSecaoAtiva() {
  if (!("IntersectionObserver" in window)) return; // navegador antigo: só não acende, sem erro

  observadorSecaoAtiva = new IntersectionObserver(
    (entradas) => {
      if (estaNoMapaDoComputador()) return; // no computador quem decide é o reino aberto
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) acenderGemaDoReino(entrada.target.dataset.blocoId);
      });
    },
    // Só "conta" quando o painel cruza a faixa central da tela (10% do meio)
    { rootMargin: "-45% 0px -45% 0px" }
  );
}

// Chamado pelo app.js no fim de cada renderizarListaBlocos(): o innerHTML
// destrói os painéis antigos, então é preciso observar os recém-criados.
// (Todo abrir/fechar de reino redesenha, então a gema do computador é decidida aqui.)
function reobservarSecaoAtiva() {
  if (estaNoMapaDoComputador()) acenderGemaDoReino(gemaDoMapaDoComputador());
  if (!observadorSecaoAtiva) return;
  observadorSecaoAtiva.disconnect();
  document
    .querySelectorAll("#lista-blocos [data-bloco-id]")
    .forEach((painel) => observadorSecaoAtiva.observe(painel));
}

// Rola até o bloco e garante que ele esteja aberto (função de app.js)
function irParaBloco(blocoId) {
  // Sino do reino (som.js): toca a cada clique na gema, mesmo com o reino já aberto
  if (typeof somTocar === "function") somTocar("reino", blocoId);
  // Transição de portal (portal.js) — só se o reino ainda não estava aberto.
  // modoMapaDesktop e blocosAbertosDesktop são do app.js (só lidos no clique).
  const jaAberto = typeof modoMapaDesktop === "function" && modoMapaDesktop()
    ? blocosAbertosDesktop.includes(blocoId)
    : blocoAbertoId === blocoId;
  if (!jaAberto && typeof portalAoAbrirReino === "function") portalAoAbrirReino(blocoId);

  blocoAbertoId = blocoId;
  renderizarListaBlocos();

  // Espera o próximo frame pra garantir que o bloco já foi desenhado antes de rolar até ele
  requestAnimationFrame(() => {
    if (document.documentElement.classList.contains("voo-ativo")) return; // a câmera está voando (voo.js)
    const alvo = document.querySelector(`[data-bloco-id="${blocoId}"]`);
    if (alvo) window.scrollTo({ top: destinoRolagemComHeroCompacto(alvo), behavior: "smooth" });
  });
}

// Onde a página deve parar pra mostrar o bloco logo abaixo da barra (lê o
// scroll-margin-top do tema-4-barra-som.css como folga). Rolando de perto do topo, o efeitos.js compacta
// o hero NO MEIO do caminho (.hero-compacto) e tudo abaixo dele sobe ~60px (~150px
// no PC); o scrollIntoView calculava o ponto antes disso e o título do reino
// terminava escondido embaixo da barra. Então a conta já é feita com o hero
// compacto, que é como ele vai estar no fim (todo reino fica bem abaixo dos 160px
// de rolagem em que ele compacta). A classe liga e desliga no mesmo quadro, sem
// transição, então nada pisca na tela.
function destinoRolagemComHeroCompacto(alvo) {
  const margemTopo = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0;
  const medirDestino = () => alvo.getBoundingClientRect().top + window.scrollY - margemTopo;

  const hero = document.querySelector(".hero-principal");
  if (!hero || hero.classList.contains("hero-compacto")) return medirDestino();

  hero.classList.add("hero-sem-transicao", "hero-compacto");
  const destino = medirDestino();
  hero.classList.remove("hero-compacto");
  void hero.offsetHeight; // aplica a volta ainda sem transição (senão o hero animaria)
  hero.classList.remove("hero-sem-transicao");
  return destino;
}

// ---------- Botão "voltar ao topo" ----------

// z-index 45 (o mesmo dos botões de som): acima da barra (40) e ABAIXO do véu
// dos modais (50/70/80) — com um modal aberto o ↑ fica sob o véu e não cobre
// o fim do painel do modal
function montarBotaoVoltarTopo() {
  const botao = document.createElement("button");
  botao.id = "botao-topo";
  botao.setAttribute("aria-label", "Voltar ao topo");
  botao.textContent = "↑";
  botao.style.cssText = `
    position: fixed; bottom: 1rem; left: 1rem; z-index: 45;
    width: 42px; height: 42px; border-radius: 50%;
    background: var(--pedra-ardosia); color: var(--ouro-velho);
    border: 1px solid var(--bronze-envelhecido); font-size: 1.1rem; cursor: pointer;
    box-shadow: 0 4px 10px rgba(0,0,0,0.5);
    display: none;
  `;
  botao.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(botao);

  // Só mexe no estilo quando o botão troca de estado (a rolagem dispara
  // dezenas de vezes por segundo). passive: a rolagem nunca espera este código.
  let visivel = false;
  window.addEventListener("scroll", () => {
    const deveAparecer = window.scrollY > 400;
    if (deveAparecer === visivel) return;
    visivel = deveAparecer;
    botao.style.display = visivel ? "block" : "none";
  }, { passive: true });
}

// ---------- Flutuantes que se recolhem ao rolar (só no celular) ----------
// No celular o som (esquerda), o ↑ e o Mago (direita) cobriam as pontas dos
// botões de Julgamento quando eles passavam pelo pé da tela. Agora, abaixo de
// 1024 px, eles descem e somem enquanto a pessoa rola PARA BAIXO e voltam ao
// rolar para cima ou ao parar de rolar (0,7 s). Só mexe numa classe do <body>;
// o CSS (tema-4-barra-som.css, "Flutuantes recolhidos") faz o resto.
// Nunca recolhe com o chat do Mago aberto nem com o foco do teclado num deles.
function configurarFlutuantesRecolhiveis() {
  const celular = window.matchMedia ? window.matchMedia("(max-width: 1023.98px)") : null;
  const CLASSE = "flutuantes-recolhidos";
  let ultimoY = window.scrollY;
  let relogio = null;

  function mostrar() { document.body.classList.remove(CLASSE); }

  function podeRecolher() {
    if (!celular || !celular.matches) return false;
    if (document.querySelector("#oraculo-container .balao-fala")) return false;
    const foco = document.activeElement;
    if (foco && foco.closest && foco.closest("#botao-topo, .som-controles, #oraculo-container")) return false;
    return true;
  }

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    const delta = y - ultimoY;
    ultimoY = y;
    if (Math.abs(delta) < 4) return; // tremidinha do dedo não conta
    if (delta > 0 && y > 120 && podeRecolher()) document.body.classList.add(CLASSE);
    else mostrar();
    clearTimeout(relogio);
    relogio = setTimeout(mostrar, 700); // parou de rolar: eles voltam
  }, { passive: true });

  if (celular && celular.addEventListener) celular.addEventListener("change", mostrar);
}

document.addEventListener("DOMContentLoaded", () => {
  montarBarraNavegacao();
  montarBotaoVoltarTopo();
  configurarFlutuantesRecolhiveis();
  configurarObservadorSecaoAtiva();
});
