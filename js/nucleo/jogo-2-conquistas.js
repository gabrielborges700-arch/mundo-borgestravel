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
  const toast = document.createElement("div");
  toast.textContent = `${icone} ${texto}`;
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
    barraEl.style.width = `${Math.max(0, Math.min(100, progresso))}%`;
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
  const botaoCard = document.createElement("button");
  botaoCard.className = "btn-gotico";
  botaoCard.style.cssText = "display:block; margin:1rem auto 0; padding:0.5rem 1rem; font-size:0.75rem;";
  botaoCard.textContent = "📤 Gerar Card de Conquistas";
  botaoCard.addEventListener("click", abrirModalCardConquista);
  secao.appendChild(botaoCard);

  // Botão do Sprint Rúnico (item 9) — sempre visível; se nenhum reino
  // estiver completo ainda, o clique mostra um aviso explicando
  const botaoSprint = document.createElement("button");
  botaoSprint.className = "btn-gotico";
  botaoSprint.style.cssText = "display:block; margin:0.6rem auto 0; padding:0.5rem 1rem; font-size:0.75rem;";
  botaoSprint.textContent = "⚡ Sprint Rúnico (desafio cronometrado)";
  botaoSprint.addEventListener("click", abrirModalSprint);
  secao.appendChild(botaoSprint);

  // Botão da Torre do Desafio Infinito — mesma regra do Sprint: sempre
  // visível, e sem reino completo o clique explica como liberar
  const botaoTorre = document.createElement("button");
  botaoTorre.className = "btn-gotico";
  botaoTorre.style.cssText = "display:block; margin:0.6rem auto 0; padding:0.5rem 1rem; font-size:0.75rem;";
  botaoTorre.textContent = "🗼 Torre do Desafio Infinito";
  botaoTorre.addEventListener("click", abrirModalTorre);
  secao.appendChild(botaoTorre);

  // Botão do certificado — só aparece quando o jogador termina 100% (todas as runas + 7 missões)
  if (concluiuTudo(estado)) {
    const botaoCert = document.createElement("button");
    botaoCert.className = "btn-gotico";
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
  overlay.style.cssText = "position: fixed; inset:0; z-index:70; background:rgba(6,7,10,0.92); display:flex; align-items:center; justify-content:center; padding:1rem;";

  const painel = document.createElement("div");
  painel.className = "painel-leitura";
  painel.style.cssText = "max-width:520px; width:100%; max-height:90vh; overflow-y:auto; padding:1.5rem; position:relative;";
  painel.innerHTML = `
    <div id="area-nao-imprimir">
      <button id="fechar-modal-certificado" aria-label="Fechar" class="btn-gotico" style="position:absolute; top:0.75rem; right:0.75rem; padding:0.3rem 0.7rem; font-size:0.9rem;">✕</button>
      <h2 class="font-display" style="margin-top:0;">🎓 Gerar Certificado</h2>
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
        <div class="certificado-borda">
          <span style="font-size:3rem;">🏰</span>
          <h1 class="font-display">Certificado de Mestre Rúnico</h1>
          <p>O Mundo Borgestrável reconhece que</p>
          <h2 class="font-display"></h2>
          <p>concluiu todas as ${Object.keys(dadosEspecificosCards).length} runas e os ${reinosDados.length} Julgamentos do Reino, alcançando o título de<br><strong>Mestre Rúnico</strong></p>
          <p style="margin-top:2rem; font-style:italic;">Data: ${dataStr}</p>
          <p style="margin-top:1rem;">— Mago Aurelius, Guardião do Reino das Super Estruturas</p>
        </div>
      </div>
    `;
    certEl.querySelector("h2").textContent = nome; // texto puro: o nome digitado nunca vira HTML

    document.body.classList.add("modo-impressao-certificado");
    window.print();
  });

  window.addEventListener("afterprint", removerModoImpressaoCertificado);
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
  overlay.style.cssText = "position:fixed; inset:0; z-index:70; background:rgba(6,7,10,0.92); display:flex; align-items:center; justify-content:center; padding:1rem;";

  const painel = document.createElement("div");
  painel.className = "painel-leitura";
  painel.style.cssText = "max-width:420px; width:100%; padding:1.5rem; text-align:center; position:relative;";
  painel.innerHTML = `
    <button id="fechar-modal-card" aria-label="Fechar" class="btn-gotico" style="position:absolute; top:0.75rem; right:0.75rem; padding:0.3rem 0.7rem; font-size:0.9rem;">✕</button>
    <h2 class="font-display" style="margin-top:0;">📤 Card de Conquistas</h2>
    <canvas id="canvas-card-conquista" width="600" height="750" style="width:100%; max-width:280px; border-radius:10px; margin:1rem auto; display:block; box-shadow:0 4px 14px rgba(0,0,0,0.5);"></canvas>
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
const FONTES_CARD = ["34px MedievalSharp", "italic 22px Alegreya", "bold 26px Alegreya", "20px Cinzel", "italic 16px Alegreya"];

function fecharModalCardConquista() {
  const overlay = document.getElementById("modal-card-overlay");
  if (overlay) overlay.remove();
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
  const largura = canvas.width;
  const altura = canvas.height;

  const gradiente = ctx.createLinearGradient(0, 0, 0, altura);
  gradiente.addColorStop(0, "#f2e6c9"); // pergaminho do mapa (redesign)
  gradiente.addColorStop(1, "#e6d3a8"); // borda queimada
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, largura, altura);

  ctx.strokeStyle = "#7a1f1f"; // moldura vinho
  ctx.lineWidth = 6;
  ctx.strokeRect(15, 15, largura - 30, altura - 30);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7a1f1f"; // título em vinho
  ctx.font = "34px MedievalSharp, serif"; // letra medieval dos títulos do site (só existe no peso normal)
  ctx.fillText("🏰 Mundo Borgestrável", largura / 2, 100);

  ctx.fillStyle = "#2b1d10"; // nome em tinta sépia
  ctx.font = "italic 22px Alegreya, serif";
  ctx.fillText(nome, largura / 2, 160);

  ctx.fillStyle = "#3e5a2b"; // nível em verde-musgo (era ciano)
  ctx.font = "bold 26px Alegreya, serif";
  ctx.fillText(nivel.nome, largura / 2, 210);

  ctx.fillStyle = "#5a4228"; // números em tinta suave
  ctx.font = "20px Cinzel, serif"; // números em Cinzel: na Alegreya o zero parece um "o"
  ctx.fillText(`⚡ ${estado.xp} Poder Rúnico`, largura / 2, 260);

  const totalRunas = Object.keys(dadosEspecificosCards).length;
  ctx.fillText(`📜 ${obterRunasLidas().length} / ${totalRunas} runas lidas`, largura / 2, 295);
  ctx.fillText(`🏅 ${estado.conquistas.length} / ${CONQUISTAS_DEFINICOES.length} conquistas`, largura / 2, 330);

  const conquistadas = CONQUISTAS_DEFINICOES.filter((def) => estado.conquistas.includes(def.id));
  ctx.font = "36px serif";
  const iconesPorLinha = 6;
  const inicioY = 400;
  conquistadas.slice(0, 24).forEach((def, indice) => {
    const coluna = indice % iconesPorLinha;
    const linha = Math.floor(indice / iconesPorLinha);
    const x = 90 + coluna * 75;
    const y = inicioY + linha * 70;
    ctx.fillText(def.icone, x, y);
  });

  ctx.fillStyle = "#5a4228"; // marca-d'água em tinta suave (6,4:1 no papel)
  ctx.font = "italic 16px Alegreya, serif";
  ctx.fillText("mundoborgestravel", largura / 2, altura - 40);

  const link = document.getElementById("link-baixar-card");
  if (link && canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (blob) link.href = URL.createObjectURL(blob);
    });
  }
}
