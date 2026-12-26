/**
 * jogo-2-conquistas.js — Sistema de jogo, parte 2 de 5:
 * conquistas, avisos flutuantes (toast), barra de XP, galeria de conquistas,
 * certificado final e card de conquistas compartilhável.
 * (O que fica salvo e a concessão de XP estão no jogo-1-estado.js.)
 */

// Funções deste arquivo que avisam quando rodam (base.js): outros arquivos
// se inscrevem com depoisDeRodar("nome", ...) em vez de embrulhar a função.
anunciarFuncao("atualizarBarraXP");           // missao-xp, jogo-extra
anunciarFuncao("atualizarGaleriaConquistas"); // cadeados
anunciarFuncao("mostrarToast");               // vida (o Mago comemora)

// ---------- Conquistas ----------

const CONQUISTAS_DEFINICOES = [
  {
    id: "primeiro-passo",
    nome: "Primeiro Passo",
    desc: "Leu a primeira runa do reino",
    icone: "🥾",
    condicao: (estado, lidas) => lidas.length >= 1,
  },
  ...reinosDados.map((bloco) => ({
    id: "guardiao-" + bloco.id,
    nome: "Guardião: " + (bloco.title.split("—")[1] || bloco.title).trim(),
    desc: "Leu todas as runas deste reino",
    icone: bloco.title.split(" ")[0],
    condicao: (estado, lidas) => bloco.subtemas.every((st) => lidas.includes(st.id)),
  })),
  {
    id: "mestre-runico",
    nome: "Mestre Rúnico",
    desc: "Leu todas as runas do reino inteiro",
    icone: "📜",
    // todas as runas que existem hoje (eram 45; as runas de cálculo somam mais)
    condicao: (estado, lidas) => Object.keys(dadosEspecificosCards).every((id) => lidas.includes(id)),
  },
  {
    id: "curioso-nato",
    nome: "Curioso Nato",
    desc: "Interagiu com o simulador de todos os 7 reinos",
    icone: "🔍",
    condicao: (estado) => blocosComSimuladorUsado(estado).length >= 7,
  },
  {
    id: "forjador-constante",
    nome: "Forjador Constante",
    desc: "Usou 5 simuladores diferentes em 5 dias diferentes",
    icone: "🔁",
    condicao: (estado) => Object.keys(estado.constancia || {}).length >= 5,
  },
  {
    id: "explorador-da-ilha",
    nome: "Explorador da Ilha",
    desc: "Leu as 6 runas negras da Ilha Amaldiçoada",
    icone: "🏴‍☠️",
    condicao: (estado) => (estado.runasNegrasLidas || []).length >= 6,
  },
  {
    id: "escriba-do-reino",
    nome: "Escriba do Reino",
    desc: "Escreveu anotações próprias em 5 runas no Caderno do Aprendiz",
    icone: "✍️",
    condicao: (estado) => Object.keys(estado.notasRunas || {}).length >= 5,
  },
  // Concedida manualmente pelo simulador Monte Sua Ponte (E.7) — só no SUCESSO,
  // não em qualquer interação, por isso não tem condição automática
  {
    id: "ponte-redimida",
    nome: "Ponte Redimida",
    desc: "Montou a ponte que resiste aos três julgamentos na Ilha Amaldiçoada",
    icone: "🌉",
    condicao: null,
  },
  // Selos de missão: concedidos manualmente em abrirModalMissao, não têm condição automática
  ...reinosDados.map((bloco) => ({
    id: "selo-" + bloco.id,
    nome: SELOS_MISSAO[bloco.id].nome,
    desc: "Venceu o Julgamento deste reino",
    icone: SELOS_MISSAO[bloco.id].icone,
    condicao: null,
  })),
  // Selos de boss: concedidos manualmente em abrirModalMissaoBoss, não têm condição automática
  ...reinosDados.map((bloco) => ({
    id: "boss-" + bloco.id,
    nome: SELOS_BOSS[bloco.id].nome,
    desc: "Venceu o Julgamento Supremo (desafio extra) deste reino",
    icone: SELOS_BOSS[bloco.id].icone,
    condicao: null,
  })),
];

function verificarConquistas() {
  const estado = obterEstadoJogo();
  const lidas = obterRunasLidas();
  let novaConquista = false;

  CONQUISTAS_DEFINICOES.forEach((def) => {
    if (!def.condicao) return; // selos de missão são manuais
    if (estado.conquistas.includes(def.id)) return;
    if (def.condicao(estado, lidas)) {
      estado.conquistas.push(def.id);
      novaConquista = true;
      mostrarToast(`Conquista: ${def.nome}`, def.icone);
    }
  });

  if (novaConquista) {
    if (typeof somTocar === "function") somTocar("conquista");
    salvarEstadoJogo(estado);
    atualizarGaleriaConquistas();
  }
}

// ---------- Toast (aviso flutuante) ----------

// Coluna fixa no canto onde os toasts se empilham. Antes cada toast era fixed no
// mesmo bottom/right, e os disparados juntos (ex.: conquista + "Julgamento
// superado") nasciam um por cima do outro, cortados.
// Posição no tema-2-pecas.css (#pilha-toasts): a coluna começa ACIMA do avatar do
// Oráculo, que mora no mesmo canto, abaixo dos toasts (Oráculo z 48, toasts z 60).
const MAXIMO_TOASTS_VISIVEIS = 4;

function obterPilhaToasts() {
  let pilha = document.getElementById("pilha-toasts");
  if (!pilha) {
    pilha = document.createElement("div");
    pilha.id = "pilha-toasts";
    pilha.setAttribute("role", "status"); // leitor de tela anuncia o aviso sem roubar o foco
    pilha.setAttribute("aria-live", "polite");
    document.body.appendChild(pilha);
  }
  return pilha;
}

function mostrarToast(texto, icone) {
  const toast = criarElemento("div", null, `${icone} ${texto}`);
  toast.style.cssText = `
    background: var(--pedra-ardosia); color: var(--ouro-velho);
    border: 1px solid var(--bronze-envelhecido); border-radius: 8px;
    padding: 0.6rem 1rem; font-size: 0.8rem; font-weight: bold;
    box-shadow: 0 4px 14px rgba(0,0,0,0.6);
    opacity: 0; transform: translateY(10px); transition: opacity 0.3s ease, transform 0.3s ease;
  `;
  const pilha = obterPilhaToasts();
  pilha.appendChild(toast); // o mais novo entra embaixo e empurra os outros pra cima
  // Rajada de avisos (runa + XP + conquistas): só os 4 mais novos ficam na tela
  while (pilha.children.length > MAXIMO_TOASTS_VISIVEIS) pilha.firstElementChild.remove();
  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  });
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 350);
  }, 2600);
}

// ---------- Barra de XP (inserida na barra de navegação) ----------

function montarBarraXP() {
  const barra = document.getElementById("barra-navegacao");
  if (!barra) return;

  const container = document.createElement("div");
  container.id = "barra-xp";
  container.className = "widget-xp";
  container.innerHTML = `
    <span id="xp-nivel-nome" class="widget-xp-nome"></span>
    <div class="widget-xp-trilho">
      <div id="xp-barra-preenchida" class="widget-xp-preenchida"></div>
    </div>
  `;
  barra.appendChild(container);
  atualizarBarraXP();
}

function atualizarBarraXP() {
  const nomeEl = document.getElementById("xp-nivel-nome");
  const barraEl = document.getElementById("xp-barra-preenchida");
  if (!nomeEl || !barraEl) return;

  const estado = obterEstadoJogo();
  const nivel = calcularNivel(estado.xp);
  const limiteAtual = NIVEIS[nivel.indice].min;
  const limiteProximo = nivel.proximoLimite;

  nomeEl.textContent = `Nv.${nivel.indice + 1} ${nivel.nome} — ${estado.xp} PR`;

  if (limiteProximo === null) {
    barraEl.style.width = "100%";
  } else {
    const progresso = ((estado.xp - limiteAtual) / (limiteProximo - limiteAtual)) * 100;
    barraEl.style.width = `${limitarEntre(progresso, 0, 100)}%`;
  }

  // Item 10: o brasão do cabeçalho evolui junto com o nível
  atualizarBrasaoAvatar();
}

// ---------- Galeria de conquistas ----------

function montarGaleriaConquistas() {
  const secao = document.getElementById("galeria-conquistas");
  if (!secao) return;
  atualizarGaleriaConquistas();
}

function atualizarGaleriaConquistas() {
  const secao = document.getElementById("galeria-conquistas");
  if (!secao) return;

  const estado = obterEstadoJogo();

  secao.innerHTML = `
    <h2 class="font-display" style="text-align:center; font-size:1.2rem; color: var(--ouro-velho); margin-bottom:0.25rem;">
      🏅 Galeria de Conquistas
    </h2>
    <p class="font-body" style="text-align:center; opacity:0.75; font-size:0.8rem; margin-bottom:1rem;">
      ${estado.conquistas.length} de ${CONQUISTAS_DEFINICOES.length} selos conquistados
    </p>
    <div id="grade-conquistas" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(90px, 1fr)); gap:0.6rem;"></div>
  `;

  const grade = secao.querySelector("#grade-conquistas");
  CONQUISTAS_DEFINICOES.forEach((def) => {
    const conquistada = estado.conquistas.includes(def.id);
    const item = document.createElement("div");
    item.title = `${def.nome} — ${def.desc}`;
    item.style.cssText = `
      display:flex; flex-direction:column; align-items:center; gap:0.25rem;
      padding:0.6rem 0.3rem; border-radius:10px; text-align:center;
      background: var(--pedra-ardosia); border: 1px solid var(--bronze-envelhecido);
      opacity: ${conquistada ? "1" : "0.35"};
    `;
    item.innerHTML = `
      <span style="font-size:1.6rem; filter: grayscale(${conquistada ? "0" : "1"});">${def.icone}</span>
      <span style="font-size:0.62rem; color: var(--pergaminho); line-height:1.2;">${def.nome}</span>
    `;
    grade.appendChild(item);
  });

  // Botão do card compartilhável — sempre disponível
  const botaoCard = criarElemento("button", "btn-gotico");
  botaoCard.style.cssText = "display:block; margin:1rem auto 0; padding:0.5rem 1rem; font-size:0.75rem;";
  botaoCard.textContent = "📤 Gerar Card de Conquistas";
  botaoCard.addEventListener("click", abrirModalCardConquista);
  secao.appendChild(botaoCard);

  // Botão do Sprint Rúnico (item 9) — sempre visível; se nenhum reino
  // estiver completo ainda, o clique mostra um aviso explicando
  const botaoSprint = criarElemento("button", "btn-gotico");
  botaoSprint.classList.add("js-botao-extra");
  botaoSprint.textContent = "⚡ Sprint Rúnico (desafio cronometrado)";
  botaoSprint.addEventListener("click", abrirModalSprint);
  secao.appendChild(botaoSprint);

  // Botão da Torre do Desafio Infinito — mesma regra do Sprint: sempre
  // visível, e sem reino completo o clique explica como liberar
  const botaoTorre = criarElemento("button", "btn-gotico");
  botaoTorre.classList.add("js-botao-extra");
  botaoTorre.textContent = "🗼 Torre do Desafio Infinito";
  botaoTorre.addEventListener("click", abrirModalTorre);
  secao.appendChild(botaoTorre);

  // Botão do certificado — só aparece quando o jogador termina 100% (todas as runas + 7 missões)
  if (concluiuTudo(estado)) {
    const botaoCert = criarElemento("button", "btn-gotico");
    botaoCert.style.cssText = "display:block; margin:0.6rem auto 0; padding:0.6rem 1.2rem; font-size:0.8rem; border-color:var(--ouro-velho);";
    botaoCert.textContent = "🎓 Baixar Certificado de Mestre Rúnico";
    botaoCert.addEventListener("click", abrirModalCertificado);
    secao.appendChild(botaoCert);
  }
}

function concluiuTudo(estado) {
  const lidas = obterRunasLidas();
  return Object.keys(dadosEspecificosCards).every((id) => lidas.includes(id)) &&
    estado.missoesCompletas.length >= reinosDados.length;
}

// ---------- Certificado final (imprimível / salvar como PDF) ----------

function abrirModalCertificado() {
  fecharModalRuna();
  const nomeSalvo = armazenamentoLer("borgestravel_nome") || "";

  const overlay = document.createElement("div");
  overlay.id = "modal-certificado-overlay";
  overlay.classList.add("js-modal-fundo-escuro"); // visual em estilos/pecas-do-js.css

  const painel = criarElemento("div", "painel-leitura");
  painel.style.cssText = "max-width:520px; width:100%; max-height:90vh; overflow-y:auto; padding:1.5rem; position:relative;";
  painel.innerHTML = `
    <div id="area-nao-imprimir">
      <button id="fechar-modal-certificado" aria-label="Fechar" class="btn-gotico js-botao-fechar">✕</button>
      <h2 class="font-display js-sem-margem-topo">🎓 Gerar Certificado</h2>
      <p>Parabéns por completar o Reino inteiro! Digite seu nome pra aparecer no certificado:</p>
      <input id="input-nome-certificado" type="text" placeholder="Seu nome" class="chat-input" style="width:100%; padding:0.5rem; margin:0.5rem 0; box-sizing:border-box;">
      <button id="botao-gerar-certificado" class="btn-gotico" style="width:100%; margin-top:0.5rem;">🖨️ Gerar e Imprimir / Salvar como PDF</button>
      <p style="font-size:0.75rem; opacity:0.7; margin-top:0.5rem;">Na janela de impressão que abrir, escolha "Salvar como PDF" no destino.</p>
    </div>
    <div id="certificado-imprimivel"></div>
  `;
  // O nome entra pelo DOM, não pelo HTML: um nome com aspas ou "<" quebrava o atributo value
  painel.querySelector("#input-nome-certificado").value = nomeSalvo;
  overlay.appendChild(painel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (evento) => { if (evento.target === overlay) fecharModalCertificado(); });
  painel.querySelector("#fechar-modal-certificado").addEventListener("click", fecharModalCertificado);

  painel.querySelector("#botao-gerar-certificado").addEventListener("click", () => {
    const nome = painel.querySelector("#input-nome-certificado").value.trim() || "Aprendiz do Reino";
    armazenamentoGravar("borgestravel_nome", nome);

    // Título fixo: o certificado só aparece pra quem concluiu tudo, e esse feito é
    // de Mestre Rúnico qualquer que seja o nível de XP (a curva de níveis vai até
    // 1200 PR, que exige os Supremos — antes o certificado podia dizer "Guardião das Vigas")
    const dataStr = new Date().toLocaleDateString("pt-BR");

    const certEl = painel.querySelector("#certificado-imprimivel");
    certEl.innerHTML = `
      <div class="certificado-conteudo">
        ${arteCertificado()}
        <div class="certificado-borda">
          <h1 class="font-display">Certificado de Mestre Rúnico</h1>
          <p>O Mundo Borgestrável reconhece que</p>
          <h2 class="font-display"></h2>
          <p class="certificado-feito">concluiu todas as ${Object.keys(dadosEspecificosCards).length} runas e os ${reinosDados.length} Julgamentos do Reino, alcançando o título de<br><strong>Mestre Rúnico</strong></p>
          <p class="certificado-data">Data: ${dataStr}</p>
          <p class="certificado-assina">— Mago Aurelius, Guardião do Reino das Super Estruturas</p>
        </div>
      </div>
    `;
    certEl.querySelector("h2").textContent = nome; // texto puro: o nome digitado nunca vira HTML
    certEl.querySelector("h2").classList.toggle("nome-longo", nome.length > 34); // letra menor para caber numa linha
    certEl.querySelector("h2").classList.toggle("nome-muito-longo", nome.length > 52);

    document.body.classList.add("modo-impressao-certificado");
    window.print();
  });

  window.addEventListener("afterprint", removerModoImpressaoCertificado);
}

// Desenho do certificado (folha A4 deitada): moldura, paisagem, louros e lacre.
// É SVG, e não fundo de CSS, porque o navegador imprime mesmo com "gráficos de fundo" desligado.
function arteCertificado() {
  const canto = (t) => `<g transform="${t}"><path d="M44 150V44h106" fill="none" stroke="#b8892c" stroke-width="3"/><path d="M58 130c0-40 32-72 72-72M58 98c0-22 18-40 40-40" fill="none" stroke="#b8892c" stroke-width="2"/><path d="M44 28l16 16-16 16-16-16z" fill="#8b1a1a" stroke="#d4af37" stroke-width="2"/><circle cx="98" cy="98" r="5" fill="#d4af37"/></g>`;
  const louro = (t) => { let f = ""; for (let i = 0; i < 9; i++) { const a = 1.32 - i * 0.25, x = 97 * Math.cos(a), y = 97 * Math.sin(a), g = (a * 180) / Math.PI; f += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="15" ry="5.5" transform="rotate(${(g - 62).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/><ellipse cx="${(x * 0.88).toFixed(1)}" cy="${(y * 0.88).toFixed(1)}" rx="12" ry="4.5" transform="rotate(${(g - 118).toFixed(0)} ${(x * 0.88).toFixed(1)} ${(y * 0.88).toFixed(1)})"/>`; } return `<g transform="${t}" fill="#b8892c">${f}</g>`; };
  let pontas = ""; for (let i = 0; i < 24; i++) pontas += `<circle cx="${(62 * Math.cos((i * Math.PI) / 12)).toFixed(1)}" cy="${(62 * Math.sin((i * Math.PI) / 12)).toFixed(1)}" r="9"/>`;
  const torre = (x, y, l) => `<path d="M${x} 214V${y}h${l}V214z" fill="#4a2d3f"/><path d="M${x - 5} ${y}l${l / 2 + 5} -34 ${l / 2 + 5} 34z" fill="#8b1a1a"/><rect x="${x + l / 2 - 3}" y="${y + 12}" width="6" height="13" fill="#ffd76a"/>`;
  return `<svg class="certificado-arte" viewBox="0 0 1123 794" preserveAspectRatio="none" aria-hidden="true">
    <defs><radialGradient id="ctPapel" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#fffaf0"/><stop offset="0.7" stop-color="#f8ebcb"/><stop offset="1" stop-color="#e6cf9c"/></radialGradient>
    <linearGradient id="ctCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a63"/><stop offset="0.6" stop-color="#b8607a"/><stop offset="1" stop-color="#f3bd72"/></linearGradient>
    <radialGradient id="ctLacre" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#d2493f"/><stop offset="0.6" stop-color="#8b1a1a"/><stop offset="1" stop-color="#5a0f0f"/></radialGradient>
    <clipPath id="ctMedalha"><circle cx="561" cy="148" r="70"/></clipPath></defs>
    <rect width="1123" height="794" fill="#3b2412"/><rect x="14" y="14" width="1095" height="766" fill="url(#ctPapel)" stroke="#d4af37" stroke-width="5"/>
    <rect x="30" y="30" width="1063" height="734" fill="none" stroke="#7a1f1f" stroke-width="2"/><rect x="44" y="44" width="1035" height="706" fill="none" stroke="#b8892c" stroke-width="1.2"/>
    ${canto("")}${canto("translate(1123 0) scale(-1 1)")}${canto("translate(0 794) scale(1 -1)")}${canto("translate(1123 794) scale(-1 -1)")}
    ${louro("translate(561 148)")}${louro("translate(561 148) scale(-1 1)")}
    <g clip-path="url(#ctMedalha)"><rect x="491" y="78" width="140" height="140" fill="url(#ctCeu)"/><circle cx="600" cy="108" r="10" fill="#fff1c9"/>
      <path d="M485 196l30-34 26 22 34-38 30 32 32-24v70H485z" fill="#7d5480"/>${torre(526, 158, 18)}${torre(549, 134, 24)}${torre(578, 152, 18)}<path d="M514 184h94v34h-94z" fill="#4a2d3f"/><path d="M553 218v-14a8 8 0 0 1 16 0v14z" fill="#ffd76a"/><path d="M485 206h152v20H485z" fill="#2f1d2b"/></g>
    <circle cx="561" cy="148" r="70" fill="none" stroke="#d4af37" stroke-width="6"/><circle cx="561" cy="148" r="75" fill="none" stroke="#7a5518" stroke-width="1.5"/>
    <path d="M330 442h196M596 442h196" stroke="#b8892c" stroke-width="1.6"/><path d="M561 434l8 8-8 8-8-8z" fill="#8b1a1a"/>
    <g transform="translate(925 632)"><path d="M-26 40l-18 74 30-14 14 28 14-28 30 14-18-74z" fill="#7a1f1f"/><g fill="url(#ctLacre)">${pontas}</g><circle r="62" fill="url(#ctLacre)"/><circle r="46" fill="none" stroke="#f0c9a0" stroke-opacity="0.65" stroke-width="2.5"/><path d="M-22 22v-26h8v7h7v-7h14v7h7v-7h8v26h-16v-8a6 6 0 0 0-12 0v8z" fill="#fbe3bd" fill-opacity="0.9"/></g>
  </svg>`;
}

function removerModoImpressaoCertificado() {
  document.body.classList.remove("modo-impressao-certificado");
  window.removeEventListener("afterprint", removerModoImpressaoCertificado);
}

function fecharModalCertificado() {
  const overlay = document.getElementById("modal-certificado-overlay");
  if (overlay) overlay.remove();
  document.body.classList.remove("modo-impressao-certificado");
}

// ---------- Card de conquistas compartilhável (imagem via canvas) ----------

function abrirModalCardConquista() {
  fecharModalRuna();
  const estado = obterEstadoJogo();
  const nivel = calcularNivel(estado.xp);
  const nomeSalvo = armazenamentoLer("borgestravel_nome") || "Aprendiz do Reino";

  const overlay = document.createElement("div");
  overlay.id = "modal-card-overlay";
  overlay.classList.add("js-modal-fundo-escuro"); // visual em estilos/pecas-do-js.css

  const painel = criarElemento("div", "painel-leitura");
  painel.style.cssText = "max-width:420px; width:100%; padding:1.5rem; text-align:center; position:relative;";
  painel.innerHTML = `
    <button id="fechar-modal-card" aria-label="Fechar" class="btn-gotico js-botao-fechar">✕</button>
    <h2 class="font-display js-sem-margem-topo">📤 Card de Conquistas</h2>
    <canvas id="canvas-card-conquista" width="1200" height="1500" role="img" aria-label="Card de conquistas do aprendiz" style="width:100%; max-width:330px; border-radius:10px; margin:1rem auto; display:block; box-shadow:0 4px 14px rgba(0,0,0,0.5);"></canvas>
    <a id="link-baixar-card" class="btn-gotico" style="display:inline-block; text-decoration:none; padding:0.6rem 1.2rem;" download="mundo-borgestravel-conquistas.png">⬇️ Baixar imagem</a>
  `;
  overlay.appendChild(painel);
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (evento) => { if (evento.target === overlay) fecharModalCardConquista(); });
  painel.querySelector("#fechar-modal-card").addEventListener("click", fecharModalCardConquista);

  const canvasCard = painel.querySelector("#canvas-card-conquista");
  desenharCardConquista(canvasCard, nomeSalvo, nivel, estado);

  // As letras do card vêm do Google Fonts. Se alguma ainda não tiver
  // chegado, o 1º desenho sai com a letra de reserva (serif); assim que
  // elas carregam, o card é desenhado de novo (e a imagem de baixar é
  // refeita). Sem internet ou sem document.fonts, fica o 1º desenho.
  if (document.fonts && document.fonts.load) {
    Promise.all(FONTES_CARD.map((fonte) => document.fonts.load(fonte)))
      .then(() => { if (canvasCard.isConnected) desenharCardConquista(canvasCard, nomeSalvo, nivel, estado); })
      .catch(() => {});
  }
}

// Letras usadas no desenho do card (as mesmas do site novo)
const FONTES_CARD = ["34px MedievalSharp", "italic 30px Alegreya", "bold 24px Alegreya", "20px Cinzel", "italic 16px Alegreya"];

function fecharModalCardConquista() {
  const overlay = document.getElementById("modal-card-overlay");
  if (overlay) overlay.remove();
}

// Desenho de fundo do card: céu do entardecer, montanhas, castelo e ponte.
// Só enfeite: os dados do aprendiz são escritos por desenharCardConquista.
function pintarPaisagemCard(ctx, x, y, l, a) {
  const forma = (cor, pontos) => {
    ctx.fillStyle = cor; ctx.beginPath();
    pontos.forEach(([px, py], i) => (i ? ctx.lineTo(x + px * l, y + py * a) : ctx.moveTo(x + px * l, y + py * a)));
    ctx.closePath(); ctx.fill();
  };
  const caixa = (cor, px, py, pl, pa) => { ctx.fillStyle = cor; ctx.fillRect(x + px * l, y + py * a, pl * l, pa * a); };
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, l, a); ctx.clip();
  const ceu = ctx.createLinearGradient(0, y, 0, y + a);
  [[0, "#241a4a"], [0.45, "#5b3a78"], [0.72, "#b8607a"], [1, "#f0b36a"]].forEach(([p, cor]) => ceu.addColorStop(p, cor));
  ctx.fillStyle = ceu; ctx.fillRect(x, y, l, a);
  ctx.fillStyle = "#fff4d0"; // estrelas em lugares fixos: o card sai sempre igual
  [[.05, .12], [.12, .3], [.19, .08], [.27, .22], [.34, .1], [.44, .06], [.58, .12], [.66, .05], [.72, .26], [.9, .34], [.95, .1], [.08, .45], [.63, .3]].forEach(([px, py], i) => {
    ctx.beginPath(); ctx.arc(x + px * l, y + py * a, i % 3 ? 1.3 : 2, 0, 7); ctx.fill();
  });
  ctx.fillStyle = "rgba(255,240,200,0.18)"; ctx.beginPath(); ctx.arc(x + .82 * l, y + .24 * a, 46, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff1c9"; ctx.beginPath(); ctx.arc(x + .82 * l, y + .24 * a, 27, 0, 7); ctx.fill();
  forma("#6d4a80", [[0, .72], [.1, .48], [.2, .66], [.32, .4], [.45, .7], [.6, .5], [.72, .68], [.86, .44], [1, .64], [1, 1], [0, 1]]);
  forma("#46315f", [[0, .84], [.16, .68], [.34, .82], [.5, .72], [.68, .84], [.84, .7], [1, .8], [1, 1], [0, 1]]);
  // castelo
  const pedra = "#2a1c3c";
  [[.36, .5, .055], [.445, .36, .07], [.53, .24, .06], [.605, .42, .055]].forEach(([px, py, pl]) => {
    caixa(pedra, px, py, pl, .6);
    forma("#8b1a1a", [[px - .012, py], [px + pl / 2, py - .2], [px + pl + .012, py]]);
  });
  caixa(pedra, .33, .66, .36, .4);
  for (let i = 0; i < 12; i++) caixa(pedra, .33 + i * .0305, .62, .018, .06);
  [[.38, .6], [.472, .48], [.472, .6], [.552, .36], [.552, .5], [.625, .54]].forEach(([px, py]) => caixa("#ffd76a", px, py, .015, .07));
  // ponte de arcos dos dois lados
  caixa("#1f1530", 0, .84, .34, .05); caixa("#1f1530", .68, .84, .32, .05);
  [.02, .1, .18, .26, .7, .78, .86, .94].forEach((px) => {
    caixa("#1f1530", px, .84, .018, .2);
    ctx.strokeStyle = "#1f1530"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + (px + .049) * l, y + .985 * a, .031 * l, Math.PI, 0); ctx.stroke();
  });
  forma("#17101f", [[0, .97], [.3, .93], [.5, .95], [.7, .93], [1, .97], [1, 1], [0, 1]]);
  ctx.restore();
}

function desenharCardConquista(canvas, nome, nivel, estado) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    // Navegador sem canvas 2D (ou com ele bloqueado): o modal abre mesmo
    // assim, só esconde o botão de baixar, que não teria imagem nenhuma
    const linkSemImagem = document.getElementById("link-baixar-card");
    if (linkSemImagem) linkSemImagem.style.display = "none";
    return;
  }
  // Tudo é medido num papel de 600 × 750; a imagem sai com o dobro, bem nítida.
  const largura = 600, altura = 750, meio = largura / 2;
  ctx.setTransform(canvas.width / largura, 0, 0, canvas.height / altura, 0, 0);
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  const moldura = (margem, cor, grossura) => { ctx.strokeStyle = cor; ctx.lineWidth = grossura; ctx.strokeRect(margem, margem, largura - 2 * margem, altura - 2 * margem); };
  const texto = (oQue, y, cor, fonte, x = meio, maximo) => { ctx.fillStyle = cor; ctx.font = fonte; ctx.fillText(oQue, x, y, maximo); };

  // o desenho próprio do reino (emblemas.js) ou, sem ele, o próprio emoji
  const desenho = (emoji, x, y, tamanho, cor) => { if (!(window.emblemas && window.emblemas.noCanvas(ctx, emoji, x, y, tamanho))) texto(emoji, y + tamanho * .36, cor, `${Math.round(tamanho)}px serif`, x); };

  // couro, moldura de latão, pergaminho e a paisagem no alto
  const couro = ctx.createLinearGradient(0, 0, largura, altura);
  couro.addColorStop(0, "#4a2a18"); couro.addColorStop(1, "#22130a");
  ctx.fillStyle = couro; ctx.fillRect(0, 0, largura, altura);
  const papel = ctx.createRadialGradient(meio, 430, 60, meio, 430, 480);
  papel.addColorStop(0, "#faf0d6"); papel.addColorStop(1, "#dcc391");
  ctx.fillStyle = papel; ctx.fillRect(24, 24, largura - 48, altura - 48);
  // a foto do castelo, com os vitrais que a pessoa já acendeu; se ainda não chegou, o desenho (e o card se refaz quando ela chegar)
  const comFoto = window.casteloVitrais && window.casteloVitrais.noCard(ctx, 24, 24, largura - 48, 226, () => { if (canvas.isConnected) desenharCardConquista(canvas, nome, nivel, estado); });
  if (!comFoto) pintarPaisagemCard(ctx, 24, 24, largura - 48, 226);
  moldura(9, "#8a6320", 2); moldura(21, "#d4af37", 6); moldura(30, "rgba(138,99,32,0.7)", 1.2);
  ctx.fillStyle = "#d4af37";
  [[21, 21], [largura - 21, 21], [21, altura - 21], [largura - 21, altura - 21]].forEach(([cx, cy]) => {
    ctx.beginPath(); ctx.moveTo(cx, cy - 15); ctx.lineTo(cx + 15, cy); ctx.lineTo(cx, cy + 15); ctx.lineTo(cx - 15, cy); ctx.closePath(); ctx.fill();
  });

  // faixa do título
  ctx.fillStyle = "#5a1414";
  [[52, 1], [largura - 52, -1]].forEach(([bx, lado]) => { ctx.beginPath(); ctx.moveTo(bx, 236); ctx.lineTo(bx + 60 * lado, 236); ctx.lineTo(bx + 60 * lado, 284); ctx.lineTo(bx, 284); ctx.lineTo(bx + 16 * lado, 260); ctx.closePath(); ctx.fill(); });
  const faixa = ctx.createLinearGradient(0, 222, 0, 276);
  faixa.addColorStop(0, "#a02626"); faixa.addColorStop(1, "#741717");
  ctx.fillStyle = faixa; ctx.fillRect(86, 222, largura - 172, 54);
  ctx.strokeStyle = "#e3bf55"; ctx.lineWidth = 2; ctx.strokeRect(91, 227, largura - 182, 44);
  texto("Mundo Borgestrável", 260, "#fdf0cc", "34px MedievalSharp, serif");

  texto(nome, 326, "#2b1d10", "italic 30px Alegreya, serif", meio, 480); // nome em tinta sépia
  texto(nivel.nome, 358, "#3e5a2b", "bold 24px Alegreya, serif", meio, 480); // nível em verde-musgo

  // três medalhões: poder, runas e conquistas (o anel mostra quanto já foi)
  const totalRunas = Object.keys(dadosEspecificosCards).length, lidas = obterRunasLidas().length;
  [
    { x: 130, icone: "⚡", numero: `${estado.xp}`, rotulo: "Poder Rúnico", parte: 1 },
    { x: meio, icone: "📜", numero: `${lidas} / ${totalRunas}`, rotulo: "runas lidas", parte: totalRunas ? lidas / totalRunas : 0 },
    { x: 470, icone: "🏅", numero: `${estado.conquistas.length} / ${CONQUISTAS_DEFINICOES.length}`, rotulo: "conquistas", parte: estado.conquistas.length / CONQUISTAS_DEFINICOES.length },
  ].forEach((m) => {
    ctx.fillStyle = "#2b1d10"; ctx.beginPath(); ctx.arc(m.x, 420, 38, 0, 7); ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = "#b9a274"; ctx.beginPath(); ctx.arc(m.x, 420, 38, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#d4a017"; ctx.beginPath(); ctx.arc(m.x, 420, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, m.parte)); ctx.stroke();
    ctx.fillStyle = "#f1e4c3"; ctx.beginPath(); ctx.arc(m.x, 420, 31, 0, 7); ctx.fill();
    desenho(m.icone, m.x, 420, 40, "#2b1d10");
    texto(m.numero, 487, "#2b1d10", "20px Cinzel, serif", m.x); // números em Cinzel: na Alegreya o zero parece um "o"
    texto(m.rotulo, 508, "#5a4228", "italic 16px Alegreya, serif", m.x);
  });
  ctx.strokeStyle = "#8a6320"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(110, 530); ctx.lineTo(280, 530); ctx.moveTo(320, 530); ctx.lineTo(490, 530); ctx.stroke();
  texto("◆", 536, "#8b1a1a", "16px serif");

  // selos conquistados, em moedas: quanto menos selos, maiores eles ficam
  const conquistadas = CONQUISTAS_DEFINICOES.filter((def) => estado.conquistas.includes(def.id)).slice(0, 24);
  const porLinha = conquistadas.length <= 5 ? 5 : conquistadas.length <= 12 ? 6 : 8;
  const passo = porLinha === 5 ? 92 : porLinha === 6 ? 78 : 56, raio = passo * 0.42;
  const linhas = Math.ceil(conquistadas.length / porLinha), topo = 614 - ((linhas - 1) * (raio * 2 + 4)) / 2;
  conquistadas.forEach((def, indice) => {
    const linha = Math.floor(indice / porLinha), nesta = Math.min(porLinha, conquistadas.length - linha * porLinha);
    const x = meio + (indice % porLinha - (nesta - 1) / 2) * passo, y = topo + linha * (raio * 2 + 4);
    const ouro = ctx.createRadialGradient(x - raio * .3, y - raio * .4, 2, x, y, raio);
    ouro.addColorStop(0, "#fff0b8"); ouro.addColorStop(.6, "#dcb440"); ouro.addColorStop(1, "#a87a1e");
    ctx.fillStyle = ouro; ctx.beginPath(); ctx.arc(x, y, raio, 0, 7); ctx.fill();
    ctx.strokeStyle = "#7a5518"; ctx.lineWidth = 2; ctx.stroke();
    desenho(def.icone, x, y, raio * 1.3, "#2b1d10");
  });

  texto("mundoborgestravel", altura - 42, "#5a4228", "italic 16px Alegreya, serif"); // marca-d'água em tinta suave

  const link = document.getElementById("link-baixar-card");
  if (link && canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (blob) link.href = URL.createObjectURL(blob);
    });
  }
}
