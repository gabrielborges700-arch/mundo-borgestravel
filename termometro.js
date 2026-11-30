/**
 * termometro.js — O TERMÔMETRO DO JOVEM: "Entendi?" (etapa F6, 30/11/2026)
 * O visual fica em estilos/termometro.css. Carregar DEPOIS do livro.js.
 *
 * O QUE ELE FAZ
 *  No fim de cada runa (na última página do livro), a pergunta
 *  "Entendeu esta runa?" com dois botões: 👍 Entendi · 🤔 Ficou difícil.
 *  - A resposta fica guardada neste aparelho ("borgestravel_termometro"),
 *    e a runa mostra o que o jovem respondeu da última vez.
 *  - Se FORMULARIO abaixo estiver preenchido, a resposta também vai,
 *    ANÔNIMA, para um Formulário Google seu: só o número da runa e a
 *    resposta. Nada de nome, e-mail ou aparelho (são menores de idade; LGPD).
 *
 * COMO LIGAR O FORMULÁRIO (opcional, uma vez só)
 *  1. Crie um Formulário Google com 2 perguntas de "Resposta curta":
 *     "Runa" e "Resposta".
 *  2. No formulário: ⋮ > "Gerar link preenchido", escreva X nas duas
 *     respostas, clique em "Gerar link" e copie o link.
 *  3. No link aparecem dois pedaços "entry.NÚMERO=X". Copie os números.
 *  4. Preencha abaixo: acao = o endereço do formulário trocando "viewform"
 *     por "formResponse"; runa e resposta = "entry.NÚMERO" de cada um.
 *  As respostas aparecem na aba "Respostas" do formulário (dá para abrir
 *  numa planilha e ver quais runas estão difíceis).
 *
 * REGRAS: nenhum .js existente é editado; encadeia abrirModalRuna e
 * abrirModalRunaNegra, depois que o livro.js montou as páginas.
 */
(function () {
  "use strict";

  var FORMULARIO = {
    acao: "",      // ex.: "https://docs.google.com/forms/d/e/XXXX/formResponse"
    runa: "",      // ex.: "entry.123456789"
    resposta: "",  // ex.: "entry.987654321"
  };

  var CHAVE = "borgestravel_termometro";
  var ler = typeof armazenamentoLer === "function" ? armazenamentoLer : function () { return null; };
  var gravar = typeof armazenamentoGravar === "function" ? armazenamentoGravar : function () {};

  function respostas() {
    try { return JSON.parse(ler(CHAVE) || "{}") || {}; } catch (e) { return {}; }
  }
  function salvar(runa, valor) {
    var r = respostas();
    r[runa] = valor;
    gravar(CHAVE, JSON.stringify(r));
  }
  function enviar(runa, valor) {
    if (!FORMULARIO.acao || !FORMULARIO.runa || !FORMULARIO.resposta || typeof fetch !== "function") return;
    var corpo = new URLSearchParams();
    corpo.append(FORMULARIO.runa, runa);
    corpo.append(FORMULARIO.resposta, valor);
    // no-cors: o Google aceita a resposta; a página não precisa ler o retorno
    fetch(FORMULARIO.acao, { method: "POST", mode: "no-cors", body: corpo }).catch(function () {});
  }

  var TEXTOS = {
    entendi: "Boa, aprendiz! Essa runa já é sua.",
    dificil: "Obrigado por contar! Releia os Segredos ou pergunte ao Mago 🧙‍♂️ aqui embaixo, no canto da tela.",
  };

  function montar(runa) {
    var painel = document.querySelector("#modal-overlay .painel-leitura");
    if (!painel || painel.querySelector(".tm-caixa")) return;

    var caixa = document.createElement("div");
    caixa.className = "tm-caixa";
    // Vai junto com a ÚLTIMA página do livro (o desafio / a lição)
    var paginas = painel.querySelectorAll(":scope > [data-livro-pg]");
    if (paginas.length) caixa.setAttribute("data-livro-pg", paginas[paginas.length - 1].getAttribute("data-livro-pg"));

    var pergunta = document.createElement("p");
    pergunta.className = "tm-pergunta font-display";
    pergunta.id = "tm-pergunta-" + runa.replace(".", "-");
    pergunta.textContent = "Entendeu esta runa?";
    caixa.appendChild(pergunta);

    var grupo = document.createElement("div");
    grupo.className = "tm-botoes";
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-labelledby", pergunta.id);
    var retorno = document.createElement("p");
    retorno.className = "tm-retorno";
    retorno.setAttribute("role", "status");

    var anterior = respostas()[runa];
    [["entendi", "👍 Entendi"], ["dificil", "🤔 Ficou difícil"]].forEach(function (op) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn-gotico tm-botao tm-" + op[0];
      b.textContent = op[1];
      b.setAttribute("aria-pressed", anterior === op[0] ? "true" : "false");
      b.addEventListener("click", function () {
        grupo.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        salvar(runa, op[0]);
        enviar(runa, op[0]);
        retorno.textContent = TEXTOS[op[0]];
      });
      grupo.appendChild(b);
    });
    caixa.appendChild(grupo);
    caixa.appendChild(retorno);
    if (anterior) retorno.textContent = "Da última vez você respondeu: " + (anterior === "entendi" ? "Entendi." : "Ficou difícil.");

    var rodape = painel.querySelector(":scope > .livro-rodape");
    if (rodape) painel.insertBefore(caixa, rodape); else painel.appendChild(caixa);
  }

  ["abrirModalRuna", "abrirModalRunaNegra"].forEach(function (nome) {
    var original = window[nome];
    if (typeof original !== "function") return;
    window[nome] = function (runa) {
      var r = original.apply(this, arguments);
      try { montar(String(runa)); } catch (e) { if (window.console) console.error("termometro:", e); }
      return r;
    };
  });

  window.termometroRunas = { respostas: respostas, FORMULARIO: FORMULARIO };
})();
