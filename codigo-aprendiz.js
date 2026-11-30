/**
 * codigo-aprendiz.js — O CÓDIGO DO APRENDIZ (etapa F3, 30/11/2026)
 * O visual fica em estilos/codigo-aprendiz.css. Carregar DEPOIS do jogo.js.
 *
 * O QUE ELE FAZ
 *  O progresso fica só no navegador. Trocar de celular ou limpar o navegador
 *  apagava tudo. Agora o Diário (📖) ganha a seção "🔑 Código do Aprendiz":
 *   - "Gerar meu código": junta TUDO o que o site salva (todas as chaves
 *     que começam com "borgestravel_") num texto só, que dá para copiar,
 *     baixar como arquivo ou mandar para si mesmo (WhatsApp, e-mail...);
 *   - "Tenho um código": cola o texto em outro aparelho, confirma, e a
 *     jornada continua de onde parou (a página recarrega com o progresso).
 *
 * FORMATO DO CÓDIGO
 *  "BT1z." + texto compactado (deflate) em base64 sem / e +  — quando o
 *  navegador sabe compactar; senão "BT1." + o texto sem compactar.
 *  Por dentro é só um JSON { chave: valor } das chaves "borgestravel_".
 *  Nenhum dado pessoal sai do aparelho: o código fica com o próprio jovem.
 *
 * REGRAS
 *  - jogo.js não é editado: este arquivo encadeia abrirModalDiario.
 *  - Ler/gravar sempre por armazenamentoLer/armazenamentoGravar (navegacao.js).
 *
 * PARA TESTES: window.codigoAprendiz.gerar() e .ler(codigo) (devolvem Promises).
 */
(function () {
  "use strict";
  if (typeof abrirModalDiario !== "function" || typeof armazenamentoLer !== "function") return;

  var PREFIXO = "borgestravel_";

  // ---------- juntar e espalhar o progresso ----------
  function chavesSalvas() {
    var chaves = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIXO) === 0) chaves[k] = true;
      }
    } catch (e) { /* navegador bloqueando: só a memória */ }
    if (typeof armazenamentoMemoria === "object") Object.keys(armazenamentoMemoria).forEach(function (k) { if (k.indexOf(PREFIXO) === 0) chaves[k] = true; });
    return Object.keys(chaves).sort();
  }
  function juntar() {
    var dados = {};
    chavesSalvas().forEach(function (k) { var v = armazenamentoLer(k); if (v !== null && v !== undefined) dados[k] = v; });
    return dados;
  }

  // ---------- base64 sem / e + (seguro para copiar e colar) ----------
  function bytesParaTexto(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function textoParaBytes(t) {
    t = t.replace(/-/g, "+").replace(/_/g, "/");
    while (t.length % 4) t += "=";
    var bin = atob(t), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  function podeCompactar() { return typeof CompressionStream === "function" && typeof DecompressionStream === "function" && typeof Response === "function"; }
  function passarPor(stream, bytes) {
    return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }

  function gerar() {
    var json = JSON.stringify({ v: 1, d: juntar() });
    var bytes = new TextEncoder().encode(json);
    if (!podeCompactar()) return Promise.resolve("BT1." + bytesParaTexto(bytes));
    return passarPor(new CompressionStream("deflate-raw"), bytes).then(function (z) { return "BT1z." + bytesParaTexto(z); })
      .catch(function () { return "BT1." + bytesParaTexto(bytes); });
  }

  // Devolve { ok, dados, erro }
  function ler(codigo) {
    var c = String(codigo || "").replace(/\s+/g, "");
    var ponto = c.indexOf(".");
    var tipo = ponto > 0 ? c.slice(0, ponto) : "", corpo = c.slice(ponto + 1);
    if (tipo !== "BT1" && tipo !== "BT1z") return Promise.resolve({ ok: false, erro: "Esse texto não parece um Código do Aprendiz. Ele começa com BT1." });
    var bytes;
    try { bytes = textoParaBytes(corpo); } catch (e) { return Promise.resolve({ ok: false, erro: "O código está incompleto. Copie de novo, do começo ao fim." }); }
    var abrir = tipo === "BT1z"
      ? (podeCompactar() ? passarPor(new DecompressionStream("deflate-raw"), bytes) : Promise.reject(new Error("sem")))
      : Promise.resolve(bytes);
    return abrir.then(function (b) {
      var obj = JSON.parse(new TextDecoder().decode(b));
      if (!obj || obj.v !== 1 || typeof obj.d !== "object") throw new Error("formato");
      var dados = {};
      Object.keys(obj.d).forEach(function (k) { if (k.indexOf(PREFIXO) === 0 && typeof obj.d[k] === "string") dados[k] = obj.d[k]; });
      if (!Object.keys(dados).length) throw new Error("vazio");
      return { ok: true, dados: dados };
    }).catch(function (e) {
      if (e && e.message === "sem") return { ok: false, erro: "Este navegador é antigo demais para abrir o código. Tente no Chrome, no Edge ou no Safari atualizados." };
      return { ok: false, erro: "O código está incompleto ou foi alterado. Copie de novo, do começo ao fim." };
    });
  }

  function aplicar(dados) {
    chavesSalvas().forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) {}
      if (typeof armazenamentoMemoria === "object") delete armazenamentoMemoria[k];
    });
    Object.keys(dados).forEach(function (k) { armazenamentoGravar(k, dados[k]); });
  }

  function resumo(dados) {
    var runas = 0, xp = 0;
    try { runas = JSON.parse(dados.borgestravel_runas_lidas || "[]").length; } catch (e) {}
    try { xp = JSON.parse(dados.borgestravel_jogo || "{}").xp || 0; } catch (e) {}
    return runas + (runas === 1 ? " runa lida" : " runas lidas") + " e " + xp + " de Poder Rúnico";
  }

  // ---------- a seção dentro do Diário ----------
  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }
  function botao(rotulo, acao, classe) {
    var b = el("button", "btn-gotico ca-botao" + (classe ? " " + classe : ""), rotulo);
    b.type = "button";
    b.addEventListener("click", acao);
    return b;
  }

  function montarSecao(painel) {
    var sec = el("section", "painel-pergaminho-velho ca-secao");
    sec.setAttribute("aria-labelledby", "ca-titulo");
    var h = el("h3", "font-display ca-titulo", "🔑 Código do Aprendiz");
    h.id = "ca-titulo";
    sec.appendChild(h);
    sec.appendChild(el("p", "ca-texto", "Seu progresso fica só neste aparelho. Gere o código para guardar a jornada ou continuar em outro celular ou computador."));
    var acoes = el("div", "ca-acoes");
    var area = el("div", "ca-area");
    area.setAttribute("aria-live", "polite");
    sec.appendChild(acoes);
    sec.appendChild(area);

    acoes.appendChild(botao("Gerar meu código", function () {
      area.innerHTML = "";
      area.appendChild(el("p", "ca-texto", "Gerando..."));
      gerar().then(function (codigo) {
        area.innerHTML = "";
        var caixa = el("textarea", "ca-codigo");
        caixa.readOnly = true;
        caixa.rows = 4;
        caixa.value = codigo;
        caixa.setAttribute("aria-label", "Seu Código do Aprendiz");
        caixa.addEventListener("focus", function () { caixa.select(); });
        area.appendChild(el("p", "ca-texto", "Este código guarda " + resumo(juntar()) + ". Guarde-o num lugar seguro:"));
        area.appendChild(caixa);
        var linha = el("div", "ca-acoes");
        var aviso = el("p", "ca-aviso");
        linha.appendChild(botao("📋 Copiar", function () {
          var feito = function () { aviso.textContent = "Copiado! Cole numa mensagem para você mesmo."; };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(codigo).then(feito, function () { caixa.select(); document.execCommand("copy"); feito(); });
          else { caixa.select(); document.execCommand("copy"); feito(); }
        }));
        linha.appendChild(botao("💾 Baixar arquivo", function () {
          var a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([codigo], { type: "text/plain" }));
          a.download = "codigo-do-aprendiz-borgestravel.txt";
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        }));
        if (navigator.share) linha.appendChild(botao("📤 Enviar", function () {
          navigator.share({ title: "Meu Código do Aprendiz — Mundo Borgestrável", text: codigo }).catch(function () {});
        }));
        area.appendChild(linha);
        area.appendChild(aviso);
      });
    }));

    acoes.appendChild(botao("Tenho um código", function () {
      area.innerHTML = "";
      var rot = el("label", "ca-texto", "Cole aqui o seu código:");
      rot.setAttribute("for", "ca-entrada");
      var caixa = el("textarea", "ca-codigo");
      caixa.id = "ca-entrada";
      caixa.rows = 4;
      caixa.placeholder = "BT1z....";
      var aviso = el("p", "ca-aviso");
      aviso.setAttribute("role", "status");
      area.appendChild(rot);
      area.appendChild(caixa);
      area.appendChild(botao("Continuar a jornada com este código", function () {
        ler(caixa.value).then(function (r) {
          if (!r.ok) { aviso.textContent = r.erro; aviso.classList.add("ca-erro"); return; }
          aviso.classList.remove("ca-erro");
          var ok = window.confirm("Este código tem " + resumo(r.dados) + ".\n\nO progresso deste aparelho será TROCADO por ele. Continuar?");
          if (!ok) return;
          aplicar(r.dados);
          aviso.textContent = "Pronto! Abrindo a sua jornada...";
          setTimeout(function () { location.reload(); }, 600);
        });
      }, "ca-confirmar"));
      area.appendChild(aviso);
      caixa.focus();
    }));

    painel.appendChild(sec);
  }

  var original = abrirModalDiario;
  abrirModalDiario = function () {
    var r = original.apply(this, arguments);
    var painel = document.querySelector("#modal-diario-overlay .painel-leitura");
    if (painel && !painel.querySelector(".ca-secao")) montarSecao(painel);
    return r;
  };
  window.abrirModalDiario = abrirModalDiario;

  window.codigoAprendiz = { gerar: gerar, ler: ler, juntar: juntar };
})();
