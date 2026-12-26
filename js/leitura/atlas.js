/**
 * atlas.js — ATLAS DAS MARAVILHAS
 *
 * O QUE ELE FAZ
 *  - Um mapa-múndi desenhado a tinta (imagens/atlas-mundo.svg) com as obras
 *    reais citadas nas runas. ★ dourada = maravilha; ☠ vermelha = erro famoso
 *    da Ilha Amaldiçoada.
 *  - No Mundo aparecem 3 regiões (Américas, Europa, África e Ásia); tocar
 *    numa região aproxima o mapa. Tocar num ponto mostra a ficha da obra
 *    (onde fica, quando foi feita, uma curiosidade tirada da própria runa)
 *    e o botão "Ler a runa".
 *  - Abre pelo botão "🗺️ Atlas das Maravilhas" do topo e pelo link
 *    "Ver no Atlas" que aparece nas runas que citam alguma dessas obras.
 *  - Embaixo do mapa há a lista de todos os lugares (também serve para quem
 *    navega pelo teclado ou com leitor de tela).
 *
 * DE ONDE VÊM OS DADOS
 *  As frases vêm do texto das runas (já conferido). O contorno dos
 *  continentes é do Natural Earth (domínio público). As posições estão em
 *  latitude/longitude; o mapa é "equiretangular" (longitude vira x,
 *  latitude vira y), por isso a conta para pôr o ponto no lugar é simples.
 *
 * Sem bibliotecas e sem "module": funciona abrindo o index.html direto.
 * Age depois de abrirModalRuna e abrirModalRunaNegra, pelos avisos do base.js.
 */
(function () {
  "use strict";

  // ---------- As obras ----------
  var OBRAS = {
    muralha: { nome: "Grande Muralha da China", onde: "China", quando: "erguida e refeita por mais de 2 mil anos", tipo: "maravilha", runa: "0.1",
      frase: "Somando os trechos de várias dinastias, ela passa de 21 mil quilômetros: mais da metade da volta da Terra!" },
    piramide: { nome: "Grande Pirâmide de Gizé", onde: "Egito", quando: "por volta de 2560 a.C.", tipo: "maravilha", runa: "0.2",
      frase: "Um diário de papiro do inspetor Merer conta como a equipe dele levava de barco blocos de calcário das pedreiras de Tura até a pirâmide." },
    suez: { nome: "Canal de Suez", onde: "Egito", quando: "inaugurado em 1869", tipo: "maravilha", runa: "6.5",
      frase: "Em 2021, o navio gigante Ever Given ficou atravessado no canal por seis dias, até ser desencalhado com a ajuda da maré da lua cheia." },
    burj: { nome: "Burj Khalifa", onde: "Dubai, Emirados Árabes Unidos", quando: "2010", tipo: "maravilha", runa: "4.2",
      frase: "O prédio mais alto do mundo. Os engenheiros calcularam que o concreto dele encolheria uns 30 centímetros com o tempo." },
    taipei: { nome: "Taipei 101", onde: "Taipé, Taiwan", quando: "2004", tipo: "maravilha", runa: "6.1",
      frase: "Entre os andares 87 e 92 fica pendurada uma esfera de aço de 660 toneladas que corta o balanço da torre em até cerca de 40%." },
    coliseu: { nome: "Coliseu", onde: "Roma, Itália", quando: "inaugurado no ano 80", tipo: "maravilha", runa: "0.6",
      frase: "Feito de pedra, tijolo e concreto romano. Dois historiadores romanos contam que a arena chegou a ser alagada para batalhas de navios!" },
    panteao: { nome: "Panteão", onde: "Roma, Itália", quando: "por volta do ano 125", tipo: "maravilha", runa: "0.6",
      frase: "A cúpula dele ainda é a maior do mundo feita de concreto sem armadura de aço." },
    pontdugard: { nome: "Pont du Gard", onde: "Sul da França", quando: "século I", tipo: "maravilha", runa: "0.8",
      frase: "Uma ponte-aqueduto romana feita de arcos. Em alguns deles, as pedras foram encaixadas sem nenhuma argamassa." },
    notredame: { nome: "Catedral de Notre-Dame", onde: "Paris, França", quando: "obras de 1163 a cerca de 1345", tipo: "maravilha", runa: "0.5",
      frase: "Levou cerca de 180 anos para ficar pronta: gerações inteiras de construtores trabalharam nela." },
    chartres: { nome: "Catedral de Chartres", onde: "Chartres, França", quando: "corpo principal de 1194 a uns 1220", tipo: "maravilha", runa: "0.5",
      frase: "Enquanto outras catedrais levavam séculos, o corpo principal desta subiu em uns 26 anos." },
    eiffel: { nome: "Torre Eiffel", onde: "Paris, França", quando: "1889", tipo: "maravilha", runa: "3.1",
      frase: "Foi montada com 2,5 milhões de rebites de ferro colocados em brasa, que apertaram as peças ao esfriar." },
    sagrada: { nome: "Sagrada Família", onde: "Barcelona, Espanha", quando: "obras começaram em 1882", tipo: "maravilha", runa: "0.9",
      frase: "Gaudí descobria a forma ideal dos arcos com correntes penduradas de ponta-cabeça e levou essas ideias para as colunas inclinadas da basílica." },
    bigben: { nome: "Big Ben (Torre Elizabeth)", onde: "Londres, Inglaterra", quando: "1859", tipo: "maravilha", runa: "6.5",
      frase: "Para cavar uma estação de metrô colada nela, os engenheiros injetaram argamassa no solo aos poucos, para a torre não entortar." },
    brooklyn: { nome: "Ponte do Brooklyn", onde: "Nova York, EUA", quando: "1883", tipo: "maravilha", runa: "6.6",
      frase: "Quando o engenheiro-chefe adoeceu, Emily Roebling virou os olhos, os ouvidos e a voz dele na obra por cerca de 11 anos." },
    goldengate: { nome: "Ponte Golden Gate", onde: "São Francisco, EUA", quando: "1937", tipo: "maravilha", runa: "0.6",
      frase: "Uma das pontes pênseis mais famosas do mundo, feita de aço." },
    cristo: { nome: "Cristo Redentor", onde: "Rio de Janeiro, Brasil", quando: "1931", tipo: "maravilha", runa: "0.6",
      frase: "De concreto armado coberto de pedra-sabão, com braços de 28 metros de ponta a ponta." },
    // Erros famosos (runas negras da Ilha Amaldiçoada)
    millennium: { nome: "Millennium Bridge", onde: "Londres, Inglaterra", quando: "2000", tipo: "erro", runa: "E.4",
      frase: "No dia da inauguração, os passos da multidão entraram no ritmo do balanço e a ponte começou a balançar de lado. Foi fechada dois dias depois." },
    tacoma: { nome: "Ponte de Tacoma Narrows", onde: "Washington, EUA", quando: "1940", tipo: "erro", runa: "E.1",
      frase: "A \"Gertie Galopante\" se torceu num vento de apenas 68 km/h e desabou quatro meses depois de inaugurada." },
    quebec: { nome: "Ponte de Quebec", onde: "Quebec, Canadá", quando: "1907", tipo: "erro", runa: "E.2",
      frase: "Desabou durante a obra: o peso real da estrutura era maior do que o dos cálculos." },
    hyatt: { nome: "Hotel Hyatt Regency", onde: "Kansas City, EUA", quando: "1981", tipo: "erro", runa: "E.3",
      frase: "Uma mudança num detalhe das barras que penduravam as passarelas dobrou a carga numa ligação, e elas caíram durante um baile." },
    pisa: { nome: "Torre de Pisa", onde: "Pisa, Itália", quando: "obras começaram em 1173", tipo: "erro", runa: "E.5",
      frase: "O chão mole e a fundação rasa, de só 3 metros, fizeram a torre começar a inclinar ainda durante a construção." },
    vasa: { nome: "Navio Vasa", onde: "Estocolmo, Suécia", quando: "1628", tipo: "erro", runa: "E.6",
      frase: "Carregado de canhões em duas cobertas e com pouco lastro, virou e afundou na viagem de estreia." }
  };

  // ---------- Os pontos no mapa (obras muito perto uma da outra dividem o ponto) ----------
  var LUGARES = [
    { id: "tacoma", nome: "Tacoma", lat: 47.27, lon: -122.55, regiao: "americas", obras: ["tacoma"] },
    { id: "goldengate", nome: "São Francisco", lat: 37.82, lon: -122.48, regiao: "americas", obras: ["goldengate"] },
    { id: "hyatt", nome: "Kansas City", lat: 39.09, lon: -94.58, regiao: "americas", obras: ["hyatt"] },
    { id: "quebec", nome: "Quebec", lat: 46.75, lon: -71.29, regiao: "americas", rotulo: "direita", obras: ["quebec"] },
    { id: "brooklyn", nome: "Nova York", lat: 40.71, lon: -74.00, regiao: "americas", obras: ["brooklyn"] },
    { id: "cristo", nome: "Rio de Janeiro", lat: -22.95, lon: -43.21, regiao: "americas", obras: ["cristo"] },
    { id: "londres", nome: "Londres", lat: 51.51, lon: -0.11, regiao: "europa", obras: ["bigben", "millennium"] },
    { id: "paris", nome: "Paris e Chartres", lat: 48.70, lon: 2.05, regiao: "europa", obras: ["eiffel", "notredame", "chartres"] },
    { id: "pontdugard", nome: "Pont du Gard", lat: 43.95, lon: 4.54, regiao: "europa", obras: ["pontdugard"] },
    { id: "sagrada", nome: "Barcelona", lat: 41.40, lon: 2.17, regiao: "europa", obras: ["sagrada"] },
    { id: "pisa", nome: "Pisa", lat: 43.72, lon: 10.40, regiao: "europa", obras: ["pisa"] },
    { id: "roma", nome: "Roma", lat: 41.89, lon: 12.49, regiao: "europa", obras: ["coliseu", "panteao"] },
    { id: "vasa", nome: "Estocolmo", lat: 59.33, lon: 18.09, regiao: "europa", obras: ["vasa"] },
    { id: "egito", nome: "Egito", lat: 30.00, lon: 31.80, regiao: "africaAsia", obras: ["piramide", "suez"] },
    { id: "burj", nome: "Dubai", lat: 25.20, lon: 55.27, regiao: "africaAsia", obras: ["burj"] },
    { id: "muralha", nome: "Grande Muralha", lat: 40.43, lon: 116.57, regiao: "africaAsia", obras: ["muralha"] },
    { id: "taipei", nome: "Taipé", lat: 25.03, lon: 121.56, regiao: "africaAsia", obras: ["taipei"] }
  ];

  // ---------- Obras das Expansões do Reino (js/dados/atlas-expansoes.js) ----------
  // Sem aquele arquivo, o Atlas fica exatamente como era.
  var EXTRA = window.ATLAS_EXPANSOES;
  if (EXTRA) {
    Object.keys(EXTRA.obras || {}).forEach(function (id) { if (!OBRAS[id]) OBRAS[id] = EXTRA.obras[id]; });
    (EXTRA.lugares || []).forEach(function (l) {
      if (!l.juntar) { LUGARES.push(l); return; }
      var ponto = LUGARES.filter(function (x) { return x.id === l.juntar; })[0];
      if (!ponto) return;
      ponto.obras = ponto.obras.concat(l.obras);
      if (l.nome) ponto.nome = l.nome;
      if (l.rotulo) ponto.rotulo = l.rotulo;
    });
  }

  // ---------- Os recortes do mapa (oeste, leste, norte, sul em graus) ----------
  var VISTAS = {
    mundo: { nome: "🌍 Mundo", oeste: -180, leste: 180, norte: 84, sul: -58 },
    americas: { nome: "🌎 Américas", oeste: -128, leste: -34, norte: 55, sul: -35 },
    // a Europa tem um mapa próprio, mais detalhado (o recorte dele é exatamente este)
    europa: { nome: "🏰 Europa", oeste: -10, leste: 26, norte: 61.5, sul: 35, img: "imagens/atlas-europa.svg" },
    africaAsia: { nome: "🐫 África e Ásia", oeste: 26, leste: 135, norte: 52, sul: 5 }
  };
  var ORDEM_VISTAS = ["mundo", "americas", "europa", "africaAsia"];
  // A foto em relevo de cada recorte (imagens/atlas/<vista>.webp) já vem no tamanho exato dele.
  // Se ela não carregar, fica o mapa a tinta de sempre. Os nomes dos mares: [longitude, latitude, nome]
  var MARES = {
    mundo: [[-20, -27, "Oceano Atlântico"], [-152, -14, "Oceano Pacífico"], [76, -22, "Oceano Índico"], [163, 20, "Oceano Pacífico"]],
    americas: [[-104, 1, "Oceano Pacífico"], [-52, 31, "Oceano Atlântico"], [-90.5, 25, "Golfo do México"], [-75, 14.6, "Mar do Caribe"]],
    europa: [[-5.4, 45.6, "Golfo da Biscaia"], [3, 56.6, "Mar do Norte"], [5.6, 38, "Mar Mediterrâneo"], [18.6, 36.7, "Mar Jônico"]],
    africaAsia: [[64, 13, "Mar da Arábia"], [88.5, 14, "Golfo de Bengala"]]
  };

  // ---------- Ajudantes ----------
  function runaLida(runa) {
    try {
      if (/^E\./.test(runa)) return typeof runaNegraFoiLida === "function" && runaNegraFoiLida(runa);
      return typeof obterRunasLidas === "function" && obterRunasLidas().indexOf(runa) >= 0;
    } catch (e) { return false; }
  }
  // Obra das expansões: "lida" quando a criança já abriu o card da Torre ou o capítulo do Manual
  function obraLida(o) {
    try {
      if (o.torre) return !!(window.torreEras && window.torreEras.estado().lidos[o.torre.card]);
      if (o.guilda) return !!(window.guildaPeritos && window.guildaPeritos.capituloLido(o.guilda));
    } catch (e) { return false; }
    return runaLida(o.runa);
  }
  function lugarDaObra(obraId) {
    for (var i = 0; i < LUGARES.length; i++) if (LUGARES[i].obras.indexOf(obraId) >= 0) return LUGARES[i];
    return null;
  }
  // ---------- As maquetes (imagens/atlas/obras/<id>.webp e, para a estante, <id>-p.webp) ----------
  // Sem a foto, a ficha e a estante continuam valendo só com o texto.
  var FOTOS = "imagens/atlas/obras/", V = "?fr=49";
  // o que a maquete mostra, quando não é a obra inteira do lado de fora
  var MAQUETE = {
    cristo: "O esqueleto de concreto do Cristo Redentor durante a obra, com os braços em treliça",
    saopaulo: "Corte da Catedral de São Paulo, com o cone de tijolos entre as duas cúpulas, ao lado de uma corrente pendurada",
    panteao: "Corte do Panteão, com a cúpula oca por dentro e a abertura no alto",
    florenca: "A cúpula de Florença com um pedaço aberto para mostrar os anéis e as costelas",
    sagrada: "A Sagrada Família ao lado do modelo de correntes com pesinhos",
    taipei: "O Taipei 101 e, em tamanho maior, a esfera de aço que freia o balanço",
    silverbridge: "A corrente de olhais da Silver Bridge em tamanho maior, com a trinca numa das peças",
    pisa: "A Torre de Pisa com um corte do chão, mole de um lado, e um fio de prumo",
    tacoma: "A ponte de Tacoma Narrows com o tabuleiro se torcendo",
    quebec: "A ponte de Quebec com o vão da direita caído no rio",
    hyatt: "O saguão do Hyatt com as passarelas caídas",
    hartford: "A cobertura de treliça de Hartford afundando sob a neve",
    boston: "O tanque de melaço de Boston aberto, com a onda escura empurrando as casas",
    fidenas: "O anfiteatro de madeira de Fidenas com o meio desabado",
    meudon: "A locomotiva com o eixo da frente partido e os vagões subindo uns nos outros",
    gloucester: "Dois vagões em trilhos de larguras diferentes, com as caixas no chão entre eles",
    vasa: "O navio Vasa adernando no mar",
    suez: "Um navio de contêineres atravessado no canal"
  };
  function fotoDaObra(id, pequena) {
    var o = OBRAS[id];
    var alt = pequena ? "" : "Maquete: " + (MAQUETE[id] || o.nome) + ".";
    return '<img src="' + FOTOS + id + (pequena ? "-p" : "") + ".webp" + V + '" alt="' + alt + '" width="' + (pequena ? 240 : 720) + '" height="' + (pequena ? 160 : 480) +
      '" loading="lazy" decoding="async" draggable="false" onerror="if(this.parentNode)this.parentNode.classList.add(\'sem-foto\');this.remove()">';
  }
  function cartaoDaEstante(id) {
    var o = OBRAS[id], lida = obraLida(o);
    return '<li><button type="button" class="atlas-mini' + (o.tipo === "erro" ? " atlas-mini-erro" : "") + (lida ? " lida" : "") + '" data-obra="' + id + '">' +
      '<span class="atlas-mini-foto">' + fotoDaObra(id, true) + '</span>' +
      '<span class="atlas-mini-nome">' + o.nome + '</span>' + (lida ? '<span class="atlas-mini-selo" title="Você já leu">✓</span>' : "") + '</button></li>';
  }
  // A estante: as maquetes da região (ou do mundo todo), para escolher pela foto
  function estante(vistaId) {
    var ids = [];
    LUGARES.forEach(function (l) { if (vistaId === "mundo" || l.regiao === vistaId) ids = ids.concat(l.obras); });
    var lidas = ids.filter(function (id) { return obraLida(OBRAS[id]); }).length;
    return '<div class="atlas-estante"><p class="atlas-estante-titulo"><strong class="font-display">Estante de maquetes</strong> <span>' + lidas + ' de ' + ids.length + ' lidas</span></p>' +
      '<ul>' + ids.map(cartaoDaEstante).join("") + '</ul></div>';
  }
  // A obra do dia: muda todo dia; as que ainda não foram lidas vêm primeiro
  function obraDoDia() {
    var ids = Object.keys(OBRAS).filter(lugarDaObra);
    var faltam = ids.filter(function (id) { return !obraLida(OBRAS[id]); });
    if (faltam.length) ids = faltam;
    var dia = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    return ids[dia * 7 % ids.length];
  }
  // No celular a ficha fica embaixo do mapa: a janela desce até ela, deixando um pedaço do mapa à vista
  function rolarAteFicha(painel) {
    if (painel.scrollHeight <= painel.clientHeight + 4) return;
    var alvo = Math.max(0, painel.querySelector(".atlas-ficha").offsetTop - 110);
    var calmo = typeof menosMovimento === "function" && menosMovimento();
    var antes = painel.scrollTop;
    try { painel.scrollTo({ top: alvo, behavior: calmo ? "auto" : "smooth" }); } catch (e) { painel.scrollTop = alvo; }
    // se uma foto que falhou mexeu na página e o navegador cancelou a descida, vai direto
    setTimeout(function () {
      if (painel.isConnected && Math.abs(painel.scrollTop - antes) < 3) painel.scrollTop = Math.max(0, painel.querySelector(".atlas-ficha").offsetTop - 110);
    }, 600);
  }
  function irParaObra(painel, id) {
    var lugar = lugarDaObra(id);
    if (!lugar) return;
    mostrarVista(painel, lugar.regiao);
    mostrarFicha(painel, lugar.obras, painel.querySelector('.atlas-ponto[data-lugar="' + lugar.id + '"]'), id);
    rolarAteFicha(painel);
  }
  function pct(valor) { return (Math.round(valor * 1000) / 1000) + "%"; }

  // ---------- A janela do Atlas ----------
  var quemAbriu = null;

  function fecharAtlas() {
    var overlay = document.getElementById("modal-atlas-overlay");
    if (overlay) overlay.parentNode.removeChild(overlay);
    document.removeEventListener("keydown", fecharComEsc);
    if (quemAbriu && document.contains(quemAbriu)) { try { quemAbriu.focus(); } catch (e) {} }
    quemAbriu = null;
  }
  function fecharComEsc(evento) { if (evento.key === "Escape" || evento.key === "Esc") fecharAtlas(); }

  function abrirAtlas(opcoes) {
    opcoes = opcoes || {};
    if (typeof fecharModalRuna === "function") fecharModalRuna();
    fecharAtlas();
    quemAbriu = document.activeElement;

    var overlay = document.createElement("div");
    overlay.id = "modal-atlas-overlay";
    overlay.style.cssText = "position:fixed; inset:0; z-index:50; background:var(--veu-sepia, rgba(28,17,8,0.86)); display:flex; align-items:center; justify-content:center; padding:1rem;";

    var painel = document.createElement("div");
    painel.className = "painel-leitura atlas-painel";
    painel.setAttribute("role", "dialog");
    painel.setAttribute("aria-modal", "true");
    painel.setAttribute("aria-labelledby", "atlas-titulo");
    painel.style.cssText = "max-width:760px; width:100%; max-height:88vh; overflow-y:auto; padding:2rem; position:relative;";

    var abas = ORDEM_VISTAS.map(function (id) {
      return '<button type="button" class="atlas-aba" data-vista="' + id + '" aria-pressed="false">' + VISTAS[id].nome + '</button>';
    }).join("");

    painel.innerHTML =
      '<button id="fechar-modal-atlas" aria-label="Fechar o Atlas" class="btn-gotico js-botao-fechar">✕</button>' +
      '<h2 id="atlas-titulo" class="font-display js-sem-margem-topo" tabindex="-1">🗺️ Atlas das Maravilhas</h2>' +
      '<p class="atlas-intro">As obras de verdade que aparecem nas runas' + (EXTRA ? ", na Torre das Eras e na Guilda dos Peritos" : "") + '. <span class="atlas-legenda"><span class="atlas-leg-maravilha">★ maravilha</span> <span class="atlas-leg-erro">☠ erro famoso</span></span></p>' +
      '<div class="atlas-abas" role="group" aria-label="Escolha a região do mapa">' + abas + '</div>' +
      '<div class="atlas-mapa-moldura"><div class="atlas-mapa"></div></div>' +
      '<div class="atlas-dia"></div>' +
      '<div class="atlas-ficha" aria-live="polite"></div>' +
      '<details class="atlas-todas"><summary>📋 Ver a lista de todos os lugares</summary><div class="atlas-todas-lista"></div></details>';

    overlay.appendChild(painel);
    document.body.appendChild(overlay);

    overlay.addEventListener("click", function (evento) { if (evento.target === overlay) fecharAtlas(); });
    painel.querySelector("#fechar-modal-atlas").addEventListener("click", fecharAtlas);
    document.addEventListener("keydown", fecharComEsc);

    painel.querySelector(".atlas-abas").addEventListener("click", function (evento) {
      var aba = evento.target.closest(".atlas-aba");
      if (aba) mostrarVista(painel, aba.getAttribute("data-vista"));
    });
    painel.addEventListener("click", function (evento) {
      var mini = evento.target.closest(".atlas-mini");
      if (mini) irParaObra(painel, mini.getAttribute("data-obra"));
    });
    montarListaTodos(painel);

    // Abertura pedida por uma runa: mostra as obras dela
    if (opcoes.obras && opcoes.obras.length) {
      var regioes = {};
      opcoes.obras.forEach(function (id) { var l = lugarDaObra(id); if (l) regioes[l.regiao] = true; });
      var lista = Object.keys(regioes);
      mostrarVista(painel, lista.length === 1 ? lista[0] : "mundo");
      mostrarFicha(painel, opcoes.obras);
    } else {
      mostrarVista(painel, "mundo");
    }
    try { painel.querySelector("#atlas-titulo").focus(); } catch (e) {}
  }

  function mostrarVista(painel, vistaId) {
    var vista = VISTAS[vistaId] || VISTAS.mundo;
    var largura = vista.leste - vista.oeste;
    var altura = vista.norte - vista.sul;
    var mapa = painel.querySelector(".atlas-mapa");
    mapa.setAttribute("data-vista", vistaId);
    mapa.style.paddingBottom = pct(altura / largura * 100); // mantém a proporção do recorte
    painel.setAttribute("data-vista", vistaId);
    painel.style.setProperty("--atlas-razao", String(Math.round(largura / altura * 1000) / 1000));
    // A imagem do mundo inteiro (360° × 180°) é esticada e deslocada para mostrar só o recorte
    var html = vista.img
      ? '<img class="atlas-mapa-img" src="' + vista.img + '" alt="" aria-hidden="true" draggable="false" style="width:100%; height:100%; left:0; top:0;">'
      : '<img class="atlas-mapa-img" src="imagens/atlas-mundo.svg" alt="" aria-hidden="true" draggable="false" style="' +
        "width:" + pct(360 / largura * 100) + "; height:" + pct(180 / altura * 100) + "; left:" + pct(-(vista.oeste + 180) / largura * 100) + "; top:" + pct(-(90 - vista.norte) / altura * 100) + ';">';

    html += '<img class="atlas-mapa-foto" src="imagens/atlas/' + (VISTAS[vistaId] ? vistaId : "mundo") + '.webp" alt="" aria-hidden="true" draggable="false" onerror="if(this.parentNode)this.parentNode.classList.add(\'sem-foto\');this.remove()">';
    (MARES[vistaId] || []).forEach(function (m) {
      html += '<span class="atlas-mar" data-mar="' + m[2] + '" aria-hidden="true" style="left:' + pct((m[0] - vista.oeste) / largura * 100) + "; top:" + pct((vista.norte - m[1]) / altura * 100) + ';">' + m[2].replace(/ (?=\S+$)/, "<br>") + "</span>";
    });

    if (vistaId === "mundo") {
      ["americas", "europa", "africaAsia"].forEach(function (id) {
        var r = VISTAS[id];
        html += '<button type="button" class="atlas-regiao" data-vista="' + id + '" style="left:' + pct((r.oeste - vista.oeste) / largura * 100) +
          "; top:" + pct((vista.norte - r.norte) / altura * 100) + "; width:" + pct((r.leste - r.oeste) / largura * 100) +
          "; height:" + pct((r.norte - r.sul) / altura * 100) + ';" aria-label="Aproximar: ' + r.nome.replace(/^\S+ /, "") + '"><span>' + r.nome + '</span></button>';
      });
    } else {
      LUGARES.filter(function (l) { return l.regiao === vistaId; }).forEach(function (l) {
        var obras = l.obras.map(function (id) { return OBRAS[id]; });
        var temMaravilha = obras.some(function (o) { return o.tipo === "maravilha"; });
        var temErro = obras.some(function (o) { return o.tipo === "erro"; });
        var todasLidas = obras.every(obraLida);
        var classe = "atlas-ponto " + (temMaravilha ? "atlas-ponto-maravilha" : "atlas-ponto-erro") + (todasLidas ? " lido" : "");
        var rotulo = l.nome + ": " + obras.map(function (o) { return o.nome; }).join(", ") + (temErro ? " (tem erro famoso)" : "") + (todasLidas ? ", já lida" : "");
        html += '<button type="button" class="' + classe + '" data-lugar="' + l.id + '" style="left:' + pct((l.lon - vista.oeste) / largura * 100) +
          "; top:" + pct((vista.norte - l.lat) / altura * 100) + ';" aria-label="' + rotulo + '">' +
          '<span class="atlas-ponto-simbolo" aria-hidden="true">' + (temMaravilha ? "★" : "☠") + '</span>' +
          (l.obras.length > 1 ? '<span class="atlas-ponto-num" aria-hidden="true">' + l.obras.length + '</span>' : "") +
          (temMaravilha && temErro ? '<span class="atlas-ponto-caveira" aria-hidden="true">☠</span>' : "") +
          '<span class="atlas-ponto-nome' + (l.rotulo ? " atlas-ponto-nome-" + l.rotulo : "") + '" aria-hidden="true">' + l.nome + '</span></button>';
      });
    }
    mapa.classList.remove("sem-foto");
    mapa.innerHTML = html;
    // Região nova: a ficha volta a explicar o que fazer (a obra anterior pode nem estar nesta região)
    var ficha = painel.querySelector(".atlas-ficha");
    ficha.onclick = null;
    ficha.innerHTML = '<p class="atlas-ficha-vazia">' +
      (vistaId === "mundo" ? "Toque numa região do mapa ou escolha uma maquete." : "Toque num ponto do mapa ou escolha uma maquete.") + "</p>" + estante(vistaId);
    ficha.scrollTop = 0;
    var dia = painel.querySelector(".atlas-dia"), hoje = vistaId === "mundo" ? obraDoDia() : null;
    dia.innerHTML = hoje
      ? '<button type="button" class="atlas-dia-cartao" data-obra="' + hoje + '"><span class="atlas-dia-foto">' + fotoDaObra(hoje) + '</span>' +
        '<span class="atlas-dia-texto"><small>Obra do dia</small><strong class="font-display">' + OBRAS[hoje].nome + '</strong><span>' + OBRAS[hoje].frase + '</span></span></button>'
      : "";
    dia.onclick = function (evento) { var c = evento.target.closest(".atlas-dia-cartao"); if (c) irParaObra(painel, c.getAttribute("data-obra")); };

    var abas = painel.querySelectorAll(".atlas-aba");
    for (var i = 0; i < abas.length; i++) abas[i].setAttribute("aria-pressed", abas[i].getAttribute("data-vista") === vistaId ? "true" : "false");

    mapa.onclick = function (evento) {
      var regiao = evento.target.closest(".atlas-regiao");
      if (regiao) { mostrarVista(painel, regiao.getAttribute("data-vista")); return; }
      var ponto = evento.target.closest(".atlas-ponto");
      if (ponto) {
        var lugar = LUGARES.filter(function (l) { return l.id === ponto.getAttribute("data-lugar"); })[0];
        if (lugar) { mostrarFicha(painel, lugar.obras, ponto); rolarAteFicha(painel); }
      }
    };
  }

  function mostrarFicha(painel, obraIds, pontoAtivo, escolhida) {
    var ficha = painel.querySelector(".atlas-ficha");
    var pontos = painel.querySelectorAll(".atlas-ponto");
    for (var i = 0; i < pontos.length; i++) pontos[i].classList.toggle("ativo", pontos[i] === pontoAtivo);
    obraIds = obraIds.filter(function (id) { return OBRAS[id]; });
    if (obraIds.indexOf(escolhida) < 0) escolhida = obraIds[0];
    // Lugar com mais de uma obra: as miniaturas em cima trocam a ficha de baixo
    var troca = obraIds.length < 2 ? "" : '<div class="atlas-troca" role="group" aria-label="Obras deste lugar">' + obraIds.map(function (id) {
      return '<button type="button" class="atlas-troca-botao" data-obra="' + id + '" aria-pressed="' + (id === escolhida) + '"><span class="atlas-mini-foto">' + fotoDaObra(id, true) + '</span>' + OBRAS[id].nome + '</button>';
    }).join("") + '</div>';
    ficha.innerHTML = '<button type="button" class="atlas-voltar">‹ Voltar para a estante</button>' + troca + obraIds.map(function (id) {
      var o = OBRAS[id];
      var lida = obraLida(o);
      var erro = o.tipo === "erro";
      var botao = o.torre
        ? '<button type="button" class="btn-gotico atlas-ler" data-torre="' + o.torre.andar + '" data-card="' + o.torre.card + '">⏳ Ver no Andar ' + o.torre.andar + ' da Torre das Eras</button>'
        : o.guilda
          ? '<button type="button" class="btn-gotico atlas-ler" data-guilda="' + o.guilda + '">📖 Ler no Manual do Perito, ' + o.guilda + '</button>'
          : '<button type="button" class="btn-gotico atlas-ler" data-runa="' + o.runa + '">' + (erro ? "☠ Ler a runa negra " : "📜 Ler a runa ") + o.runa + '</button>';
      return '<article class="atlas-obra ' + (erro ? "atlas-obra-erro" : "atlas-obra-maravilha") + '" data-obra="' + id + '"' + (id === escolhida ? "" : " hidden") + '>' +
        '<div class="atlas-obra-foto">' + fotoDaObra(id) + '</div>' +
        '<h3 class="font-display">' + (erro ? "☠ " : "★ ") + o.nome + '</h3>' +
        '<p class="atlas-obra-onde">' + o.onde + ' · ' + o.quando + '</p>' +
        '<p class="atlas-obra-frase">' + o.frase + '</p>' +
        botao + (lida ? ' <span class="atlas-obra-lida">✓ você já leu</span>' : "") +
        '</article>';
    }).join("");
    ficha.scrollTop = 0;
    ficha.onclick = function (evento) {
      if (evento.target.closest(".atlas-voltar")) { mostrarVista(painel, painel.getAttribute("data-vista") || "mundo"); return; }
      var outra = evento.target.closest(".atlas-troca-botao");
      if (outra) {
        var id = outra.getAttribute("data-obra");
        [].forEach.call(ficha.querySelectorAll(".atlas-troca-botao"), function (b) { b.setAttribute("aria-pressed", String(b === outra)); });
        [].forEach.call(ficha.querySelectorAll(".atlas-obra"), function (a) { a.hidden = a.getAttribute("data-obra") !== id; });
        return;
      }
      var botao = evento.target.closest(".atlas-ler");
      if (!botao) return;
      var runa = botao.getAttribute("data-runa");
      fecharAtlas();
      var andar = Number(botao.getAttribute("data-torre"));
      if (andar && window.torreEras) {
        // andar ainda trancado: abre a Torre no térreo (não se pula andar)
        if (window.torreEras.andarAberto(andar)) window.torreEras.abrirCard(andar, botao.getAttribute("data-card"));
        else (window.torreSubir || window.torreEras).abrir();
        return;
      }
      var cap = botao.getAttribute("data-guilda");
      if (cap && window.guildaPeritos) { window.guildaPeritos.abrirManual(cap); return; }
      if (!runa) return;
      if (/^E\./.test(runa)) { if (typeof abrirModalRunaNegra === "function") abrirModalRunaNegra(runa); }
      else if (typeof abrirModalRuna === "function") abrirModalRuna(runa);
    };
  }

  function montarListaTodos(painel) {
    var html = "";
    ["americas", "europa", "africaAsia"].forEach(function (regiao) {
      html += '<h3 class="font-display">' + VISTAS[regiao].nome + '</h3><ul>';
      LUGARES.filter(function (l) { return l.regiao === regiao; }).forEach(function (l) {
        l.obras.forEach(function (id) {
          var o = OBRAS[id];
          html += '<li><button type="button" class="atlas-item" data-obra="' + id + '">' + (o.tipo === "erro" ? "☠ " : "★ ") + o.nome + ' <span>(' + o.onde + ')</span></button></li>';
        });
      });
      html += "</ul>";
    });
    var lista = painel.querySelector(".atlas-todas-lista");
    lista.innerHTML = html;
    lista.addEventListener("click", function (evento) {
      var item = evento.target.closest(".atlas-item");
      if (!item) return;
      irParaObra(painel, item.getAttribute("data-obra"));
    });
  }

  window.abrirAtlas = abrirAtlas;

  // ---------- Botão no topo, ao lado da Crônica ----------
  function criarBotaoTopo() {
    var cronica = document.getElementById("botao-cronica-hero");
    if (!cronica || document.getElementById("botao-atlas-hero")) return;
    var botao = document.createElement("button");
    botao.type = "button";
    botao.id = "botao-atlas-hero";
    botao.className = "btn-gotico hero-botao-cronica";
    botao.setAttribute("aria-label", "Abrir o Atlas das Maravilhas: o mapa das obras de verdade citadas nas runas");
    botao.title = "Ver no mapa as obras de verdade citadas nas runas";
    botao.textContent = "🗺️ Atlas das Maravilhas";
    botao.addEventListener("click", function () { abrirAtlas(); });
    cronica.parentNode.insertBefore(botao, cronica.nextSibling);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", criarBotaoTopo);
  else criarBotaoTopo();

  // ---------- "Ver no Atlas" dentro das runas que citam alguma obra ----------
  function aposAbrirRuna(runaId) {
    var obras = Object.keys(OBRAS).filter(function (id) { return OBRAS[id].runa === runaId; });
    var painel = document.querySelector("#modal-overlay .painel-leitura");
    if (!obras.length || !painel || painel.querySelector(".atlas-ver-no-mapa")) return;
    var caixa = document.createElement("p");
    caixa.className = "atlas-ver-no-mapa";
    var nomes = obras.map(function (id) { return OBRAS[id].nome; });
    caixa.innerHTML = '<span class="atlas-ver-fotos" aria-hidden="true">' + obras.slice(0, 4).map(function (id) { return '<span class="atlas-mini-foto">' + fotoDaObra(id, true) + '</span>'; }).join("") + '</span>' +
      '<button type="button" class="btn-gotico">🗺️ Ver no Atlas: ' + (nomes.length > 2 ? nomes.slice(0, 2).join(", ") + " e mais" : nomes.join(" e ")) + '</button>';
    caixa.addEventListener("click", function () { abrirAtlas({ obras: obras }); });
    // antes do Caderno do Aprendiz (o 2º divisor), ou no fim
    var divisores = painel.querySelectorAll(".divisor-rune");
    if (divisores.length > 1) painel.insertBefore(caixa, divisores[1]);
    else painel.appendChild(caixa);
  }
  depoisDeRodar("abrirModalRuna", function (resultado, runaId) { aposAbrirRuna(runaId); });
  depoisDeRodar("abrirModalRunaNegra", function (resultado, runaId) { aposAbrirRuna(runaId); });
})();
