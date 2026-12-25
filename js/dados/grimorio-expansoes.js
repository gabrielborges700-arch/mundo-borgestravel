/**
 * grimorio-expansoes.js — PERGUNTAS DO GRIMÓRIO SOBRE AS EXPANSÕES DO REINO
 * (A Guilda dos Peritos e A Torre das Eras)
 *
 * Mesmo formato do grimorio-dados.js:
 *   [código, pergunta, outros jeitos de perguntar ("|"),
 *    palavras-chave (separadas por espaço), resposta curta]
 * O código é o do card de onde a resposta saiu: "P.4" é o capítulo do Manual
 * do Perito (js/dados/guilda-casos.js), "T8.3" é o card do Andar 8 da Torre
 * (js/dados/torre-eras-dados.js), e "G.0" / "T.0" falam da expansão inteira.
 * Esses códigos não são reinos: as perguntas daqui não aparecem entre as
 * "perguntas prontas" do reino, só quando alguém pergunta.
 *
 * REGRA: toda resposta foi escrita a partir do texto JÁ CONFERIDO das
 * expansões. Nada de fato novo aqui.
 *
 * A curiosidade construtiva destas perguntas vem das "revelações" do mesmo
 * card (grimorioCuriosidadesExtra, lá embaixo), lidas na hora em que a
 * criança pede, porque os dados das expansões carregam depois do grimorio.js.
 *
 * Precisa carregar DEPOIS do grimorio-dados.js e ANTES do grimorio.js
 * (o Grimório monta o índice quando o grimorio.js roda).
 */
(function () {
  if (typeof GRIMORIO_DADOS === "undefined") return;
  [
    // ---------------- A Guilda dos Peritos ----------------
    ["G.0", "O que é a Guilda dos Peritos?", "como funciona a guilda|guilda dos peritos|como viro perito-mor",
      "guilda peritos casos laudo tribunal estrelas brasao",
      "É uma expansão do Reino em que você vira perito: investiga 4 casos de obras com problema, gasta as horas da agenda revelando pistas, escreve o laudo e defende a conclusão no Tribunal. Cada caso vale até 3 estrelas, e quem junta as 12 vira Perito-Mor. O portal fica na seção Expansões do Reino, antes da galeria de conquistas."],
    ["P.2", "O que faz um perito de engenharia?", "como trabalha um perito|o que e pericia|metodo do perito",
      "perito pericia metodo observar medir hipoteses",
      "Ele descobre por que uma obra deu problema seguindo cinco passos: observar, medir, levantar hipóteses, testar e escrever o laudo. Começa pelo que a estrutura mostra e só depois ouve as pessoas, porque cada uma vê a obra do seu ponto de vista. Está no capítulo P.2 do Manual do Perito, na Guilda dos Peritos."],
    ["P.1", "O que a direção de uma rachadura revela?", "como ler uma fissura|o que a fissura diz|fissura vertical no meio da viga",
      "fissura fissuras rachadura direcao ler croqui",
      "Toda fissura conta que força a criou. Numa viga de concreto, as fissuras verticais no meio do vão vêm da flexão, e as diagonais perto dos apoios vêm do esforço cortante. O perito desenha cada uma num croqui, com comprimento, direção e abertura. Está no capítulo P.1 do Manual do Perito."],
    ["P.3", "Como saber se uma rachadura ainda está crescendo?", "selo de gesso|testemunho de gesso|fissura parada ou ativa",
      "gesso selo testemunho ativa estabilizada crescendo",
      "O perito cola uma faixa fina de gesso atravessando a fissura e escreve a data ao lado. O gesso não estica: se a fissura se mexer, o selo racha em dias ou semanas; se ficar inteiro por meses, ela provavelmente parou. Fissura parada é cicatriz, fissura que abre é ferida. Está no capítulo P.3 do Manual do Perito."],
    ["P.4", "O que é recalque diferencial?", "o que e recalque|predio afundando de um lado|rachadura em escada na parede",
      "recalque diferencial afunda afundando escada",
      "É quando uma parte do prédio afunda no solo mais do que a outra. A parede em cima é torcida e aparecem fissuras inclinadas, muitas vezes em escada pelas juntas dos tijolos, apontando para o lado que afundou mais. Portas que emperram costumam ser o primeiro aviso. Está no capítulo P.4 do Manual do Perito e no Andar 3 da Torre das Eras."],
    ["P.5", "Por que o concreto estoura e deixa o ferro à mostra?", "ferrugem no concreto|corrosao de armadura|o que e carbonatacao|marquise com ferro aparecendo",
      "corrosao armadura ferrugem carbonatacao cloretos maresia cobrimento",
      "O aço dentro do concreto é protegido pela alcalinidade do concreto. O gás carbônico do ar (a carbonatação) e o sal da maresia acabam com essa proteção, o aço enferruja e a ferrugem ocupa várias vezes o volume do aço: ela incha e empurra o concreto para fora. Por isso a norma pede um cobrimento maior perto do mar. Está no capítulo P.5 do Manual do Perito."],
    ["P.6", "O que é o pó branco que aparece na parede?", "salitre na parede|o que e eflorescencia|umidade subindo pela parede|parede molhada embaixo",
      "salitre eflorescencia umidade ascendente capilaridade mofo",
      "É a eflorescência, que muita gente chama de salitre. A água do solo sobe pela parede por capilaridade, como num guardanapo, trazendo sais; quando ela evapora, os sais ficam como pó ou crosta branca. A proteção fica na viga baldrame, impermeabilizada antes de a parede subir. Está no capítulo P.6 do Manual do Perito."],
    ["P.7", "O que aconteceu no Hartford Civic Center?", "teto da arena que caiu com a neve",
      "hartford civic center neve 1978",
      "Em janeiro de 1978, horas depois de um jogo de basquete, a cobertura de treliça dessa arena nos Estados Unidos desabou sob a neve: as barras comprimidas do topo flambaram, uma puxando a outra. Como a arena já estava vazia, ninguém morreu. Está no capítulo P.7 do Manual do Perito."],
    ["P.8", "Por que a Silver Bridge caiu?", "ponte de prata|ponte que caiu no rio ohio",
      "silver bridge ohio olhal 1967",
      "Em 15 de dezembro de 1967, essa ponte sobre o rio Ohio, nos Estados Unidos, caiu na hora do rush: uma trinca pequena num olhal, uma das peças de aço da corrente da ponte, cresceu por corrosão sob tensão. Morreram 46 pessoas, e o país passou a exigir a inspeção das pontes a cada dois anos. Está no capítulo P.8 do Manual do Perito."],

    // ---------------- A Torre das Eras ----------------
    ["T.0", "O que é a Torre das Eras?", "como funciona a torre das eras|torre das eras|o que e o vitral da torre",
      "eras andares vitral reliquia reliquias",
      "É uma expansão do Reino com 8 andares, cada um um portal para um momento real da história da engenharia, de Fidenas, no ano 27, a Boston, em 1919. Em cada andar você lê 4 cards e cumpre uma missão ao lado de um mestre; vencer acende uma relíquia no vitral e abre o andar de cima. O portal fica na seção Expansões do Reino."],
    ["T1.2", "O que aconteceu em Fidenas?", "anfiteatro de fidenas|desastre de atilio|arena de madeira que desabou",
      "fidenas atilio anfiteatro tacito gladiadores",
      "No ano 27, perto de Roma, um liberto chamado Atílio ergueu uma arena de madeira para lutas de gladiadores, sem fundação firme e com as peças mal presas. Lotada, ela desabou. Tácito fala em 50 mil mortos ou feridos, número antigo que pode ter exagero. Depois, o Senado passou a exigir terreno firme para os anfiteatros. Está no Andar 1 da Torre das Eras."],
    ["T6.3", "Por que existem normas técnicas?", "para que serve uma norma|o que e uma nbr|por que seguir a norma",
      "norma normas nbr abnt padronizacao",
      "Uma norma técnica é um acordo escrito sobre como fazer algo, para que as peças encaixem, os riscos sejam conhecidos e qualquer profissional confira o trabalho do outro. Muitas nasceram de desastres: depois de Fidenas, o Senado romano exigiu terreno firme para os anfiteatros. No Brasil, quem organiza as normas é a ABNT, fundada em 1940. Está nos Andares 1 e 6 da Torre das Eras."],
    ["T2.3", "Como Brunelleschi fez a cúpula de Florença?", "cupula de florenca|cupula sem molde|duomo de florenca",
      "brunelleschi florenca duomo espinha peixe",
      "Sem molde de madeira por baixo: ele assentou os tijolos em espinha de peixe, travando cada anel novo nos de baixo, e embutiu anéis na alvenaria que seguram a cúpula como os aros de um barril. Fechada em 1436, ela pesa cerca de 37 mil toneladas e ainda é a maior cúpula de alvenaria do mundo. Está no Andar 2 da Torre das Eras."],
    ["T8.3", "O que é tração circunferencial?", "tracao de anel|por que a cupula abre para fora|aro do barril",
      "circunferencial anel aro barril",
      "É o esforço que aparece em volta de uma cúpula, de um tanque ou de um cano com pressão: a carga empurra para fora, e a borda, como o aro de um barril, é esticada para segurar tudo junto. Por isso a cúpula de Florença tem anéis embutidos e a parede de um tanque precisa de chapa mais grossa embaixo. Está nos Andares 2 e 8 da Torre das Eras."],
    ["T3.2", "Por que derrubaram a torre de Bernini?", "campanario de sao pedro|torre do sino de bernini|quem foi bernini",
      "bernini campanario basilica demolicao",
      "Em 1641, com a torre de sinos de Bernini quase pronta na fachada da Basílica de São Pedro, apareceram grandes rachaduras, e em 1646 o papa Inocêncio X mandou demoli-la. Na época Bernini levou a culpa, mas estudos modernos apontam também as fundações feitas antes por Maderno e o papa Urbano VIII, que pediu torres cada vez mais altas. Está no Andar 3 da Torre das Eras."],
    ["T4.2", "Que forma um arco deve ter para ficar de pé?", "corrente virada de cabeca para baixo|arco ideal|corrente pendurada",
      "corrente pendurada virada ideal",
      "Robert Hooke descobriu: assim como pende uma corrente flexível, virada ao contrário fica de pé o arco rígido. Na corrente cada elo só puxa; virada, cada pedra só empurra, que é o que a pedra faz bem. Ele escondeu a ideia num anagrama em 1676, revelado só depois da morte dele. Está no Andar 4 da Torre das Eras, com o simulador A Corrente Pendurada."],
    ["T4.4", "Quem salvou a cúpula de São Pedro em 1748?", "giovanni poleni|cupula de sao pedro rachada",
      "poleni 1748 bento",
      "O matemático Giovanni Poleni, chamado pelo papa Bento XIV. Ele usou uma corrente carregada com pesos para descobrir por onde as forças corriam dentro da cúpula rachada e indicou os reparos, que incluíram novos anéis de ferro. A ideia de Hooke virou ferramenta de perícia. Está no Andar 4 da Torre das Eras."],
    ["T5.3", "Como o farol de Smeaton aguentava as ondas?", "farol de eddystone|cauda de andorinha|torre de smeaton",
      "farol eddystone ondas onda cauda andorinha carvalho",
      "Smeaton se inspirou num tronco de carvalho, largo embaixo e afinando para cima, e usou pedra pesada com cada bloco encaixado no vizinho em cauda de andorinha, como peças de quebra-cabeça. Peso, base larga e peças travadas vencem o momento que a onda faz para tombar a torre. O farol acendeu em 1759 e enfrentou o mar por mais de cem anos. Está no Andar 5 da Torre das Eras."],
    ["T5.3", "O que é momento tombador?", "momento resistente|tombamento de uma torre",
      "tombador resistente tombamento",
      "É a força que empurra de lado vezes a altura em que ela age. A estrutura responde com o momento resistente: o próprio peso vezes a distância até a borda da base. Fica de pé quem tem o resistente maior que o tombador, com folga, por isso peso e base larga ajudam tanto. Está no Andar 5 da Torre das Eras, com o simulador A Onda Contra a Torre."],
    ["T6.2", "O que foi a Batalha das Bitolas?", "o que e bitola|bitola de trem|distancia entre os trilhos",
      "bitola bitolas trilhos brunel stephenson gloucester",
      "Na Inglaterra dos anos 1840, a ferrovia de Brunel usava trilhos com mais de 2,1 m entre si, e as dos Stephenson, cerca de 1,435 m. Onde as duas se encontravam, todo mundo tinha de trocar de trem. Em 1846 uma lei escolheu a bitola padrão, que já tinha muito mais quilômetros de trilho: o compatível venceu o melhor. Está no Andar 6 da Torre das Eras."],
    ["T6.4", "Quais bitolas de trem existem no Brasil?", "bitolas do brasil|bitola metrica",
      "metrica bitola brasil",
      "Convivem principalmente a métrica, de 1 metro, e a larga, de 1,60 m. Em vários pontos do país é preciso trocar a carga de trem ou usar trilhos com três linhas para os dois tipos passarem. A bitola padrão, de 1,435 m, é a mais usada no mundo. Está no Andar 6 da Torre das Eras."],
    ["T7.2", "Por que o trem de Versalhes descarrilou em 1842?", "acidente de versalhes|eixo de trem quebrado|acidente de meudon",
      "versalhes meudon 1842 eixo descarrilou",
      "Em 8 de maio de 1842, voltando lotado das festas de Versalhes, o trem perdeu um eixo da locomotiva da frente, que se partiu. Os vagões se amontoaram e pegaram fogo, e as portas trancadas por fora impediram muita gente de sair. Depois disso a França deixou de trancar os passageiros, e os eixos passaram a ser testados. Está no Andar 7 da Torre das Eras."],
    ["T7.3", "Por que cantos vivos são perigosos?", "canto vivo no eixo|canto arredondado|onde nasce a trinca de fadiga",
      "canto cantos vivo concentracao arredondado",
      "A tensão se concentra nos cantos vivos, como o degrau em que um eixo muda de diâmetro, e é ali que as trincas de fadiga gostam de nascer. Arredondar essas transições deixa a força passar suave: foi a solução de Rankine e de outros engenheiros depois dos eixos que quebravam. Está no Andar 7 da Torre das Eras."],
    ["T7.4", "O que é a curva de Wöhler?", "ensaio de fadiga|quem foi wohler",
      "wohler curva ensaio ciclos",
      "É o gráfico da tensão contra o número de ciclos que uma peça aguenta. Entre 1856 e 1870, August Wöhler girou eixos milhões de vezes e mostrou que, quanto menor a tensão, mais ciclos o eixo aguenta, e que alguns aços quase não cansam abaixo de certa tensão. Está no Andar 7 da Torre das Eras."],
    ["T8.2", "O que foi a inundação de melaço de Boston?", "tanque de melaco|desastre do melaco|onda de melaco",
      "melaco boston 1919 inundacao",
      "Em 15 de janeiro de 1919, um tanque com mais de 8 milhões de litros de melaço se rompeu em Boston, e a onda escura matou 21 pessoas. Quem cuidou da obra foi um tesoureiro sem formação técnica, que não fez o teste com água e pintou o tanque de marrom para esconder os vazamentos. Um estudo de 2014 concluiu que a chapa tinha cerca de metade da espessura necessária. Está no Andar 8 da Torre das Eras."],
    ["T8.3", "Como se calcula a tensão na parede de um tanque?", "formula do tanque|tanque cheio de liquido aguenta|pressao no fundo do tanque",
      "tanque parede chapa espessura",
      "Com σ = p · r / t: a tensão cresce com a pressão e com o raio e diminui com a espessura da chapa. A pressão do líquido cresce com a profundidade (p = ρ · g · h), por isso a parte de baixo é a mais exigida. No tanque de Boston, a conta dá cerca de 164 MPa. Está no Andar 8 da Torre das Eras, com o simulador Encher o Tanque."],
  ].forEach(function (linha) { GRIMORIO_DADOS.push(linha); });

  // Curiosidade construtiva destas perguntas: as revelações do card de mesmo
  // código, lidas na hora (o grimorio.js chama isto se existir).
  window.grimorioCuriosidadesExtra = function (codigo) {
    var limpar = function (t) { return String(t || "").replace(/<[^>]+>/g, ""); };
    var achar = function (lista) { return (lista || []).filter(function (c) { return c.id === codigo; })[0]; };
    var card = null;
    if (window.TORRE_ERAS_DADOS) window.TORRE_ERAS_DADOS.andares.forEach(function (a) { card = card || achar(a.cards); });
    if (!card && window.GUILDA_DADOS) card = achar(window.GUILDA_DADOS.manual);
    if (!card) return [];
    return (card.revelacoes || []).map(function (r) { return limpar(r.titulo) + ": " + limpar(r.texto); });
  };
})();
