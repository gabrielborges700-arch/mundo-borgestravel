/**
 * REINO 4 — 💪 Reino dos Músculos (bloco4)
 * Resistência dos Materiais e as Fibras Internas
 *
 * Tudo deste reino num lugar só, nesta ordem:
 *  1. o quadro do mapa e a lista das runas  (reinosDados)
 *  2. o brasão                               (brasoesPorBloco)
 *  3. o texto completo de cada runa (6 runas: 4.1 a 4.6)  (dadosEspecificosCards)
 *  4. o Julgamento do Reino: 3 perguntas     (missoesPorBloco)
 *  5. o Julgamento Supremo: perguntas extras (missoesBossPorBloco)
 *  6. o guardião e as falas dele             (guardioesPorBloco)
 *
 * Para corrigir um texto, mude só o que está entre aspas e não apague
 * vírgulas nem chaves. As listas vazias nascem no reinos-comeco.js; a
 * ordem dos <script> no index.html (reino 0 a 6) é a ordem dos reinos.
 */

// ---------- 1. Quadro do mapa e lista das runas ----------
reinosDados.push({
  "id": "bloco4",
  "num": 4,
  "title": "💪 Bloco 4 — Reino dos Músculos",
  "subtitle": "Resistência dos Materiais e as Fibras Internas",
  "hex": "#c0392b",
  "subtemas": [
    {
      "id": "4.1",
      "title": "😠 4.1 — O \"Stress\" (Tensão)"
    },
    {
      "id": "4.2",
      "title": "🥨 4.2 — Mudar de Forma (Deformação)"
    },
    {
      "id": "4.3",
      "title": "🦹 4.3 — Os 5 Super Vilões"
    },
    {
      "id": "4.4",
      "title": "😴 4.4 — A Fadiga do Herói"
    },
    {
      "id": "4.5",
      "title": "🛡️ 4.5 — O Fator de Segurança"
    },
    {
      "id": "4.6",
      "title": "🥋 4.6 — Poderes Diferentes por Material"
    }
  ]
});

// ---------- 2. Brasão ----------
brasoesPorBloco[4] = {
  "campo": "#4e342e",
  "campoEscuro": "#241512",
  "borda": "#d4af37",
  "carga": "coluna",
  "lema": "FORTITUDO MATERIAE"
};

// ---------- 3. Texto completo de cada runa ----------
Object.assign(dadosEspecificosCards, {
  "4.1": {
    "title": "😠 4.1 — O \"Estresse\" (Tensão)",
    "subtitle": "Força dividida pela área da seção transversal",
    "desc": "Tensão é o aperto que cada pedacinho do material sente por dentro: a força dividida pela área que a recebe. Pense nisso como a densidade da força dentro do material. E ela aparece quando o material é espremido, esticado ou cortado.",
    "principal": "Uma mulher caminhando com sapatos de salto agulha exerce mais pressão sobre o piso do que um elefante de 4 toneladas apoiado nas suas quatro patas largas!",
    "secreta1": "Estresse Rúnico Programado: Os vidros laterais e traseiros de muitos carros são temperados. Na fábrica, eles recebem de propósito tensões internas permanentes: a superfície fica comprimida e o miolo, esticado. Se você bater neles com força, eles se desfazem em pequenos cubos quase inofensivos, em vez de virar lâminas afiadas. Já o para-brisa usa outro feitiço: é laminado, com uma película de plástico no meio que segura os cacos no lugar.",
    "secreta2": "O Ponto Fraco do Couro: quando uma corrente é puxada com força, os elos costumam se romper nas curvas das pontas. Mas espere: o arame tem a mesma grossura no elo inteiro! Então por que ali? Porque na curva o elo não é só esticado: ele também é dobrado e ainda é espremido pelo elo vizinho. E, com o uso, o atrito entre os elos vai gastando justamente essa curva. Esforço extra num lugar que vai ficando mais fino: é por ali que as rachaduras costumam começar.",
    "dica": "💡 Para acalmar o estresse molecular do seu material, aumente a área útil da viga ou engrosse a coluna.",
    "desafio": "Segure uma lapiseira entre as palmas das mãos (pouco grafite para fora, a ponta numa palma e a borracha na outra) e aperte de leve por 3 segundos, sem forçar. A lapiseira empurra as duas palmas com a mesma força: então por que uma delas reclama muito mais? Explique com a ideia de tensão desta runa.",
    "fechamento": "A tensão é o clamor microscópico da matéria sob pressão."
  },
  "4.2": {
    "title": "🥨 4.2 — Mudar de Forma (Deformação)",
    "subtitle": "Alongamentos e encurtamentos microscópicos",
    "desc": "Tudo no universo se deforma quando pressionado. Até a rocha mais sólida do castelo encolhe alguns micrômetros sob o peso das ameias.",
    "principal": "Todas as estruturas de concreto ou aço se deformam ligeiramente sob cargas comuns, mesmo que essa mudança seja imperceptível a olho nu!",
    "secreta1": "O Prédio que Encolhe: arranha-céus de concreto encolhem! Enquanto os andares de cima ainda estão subindo, os pilares de baixo já vão sendo espremidos pelo peso. Depois, o concreto continua perdendo água e se contraindo (retração) e vai se deformando bem devagar sob a carga (fluência). Nas torres mais altas isso passa de 10 centímetros: no Burj Khalifa, o prédio mais alto do mundo, os engenheiros calcularam uns 30 centímetros! A maior parte acontece nos primeiros anos, mas o encolhimento continua, cada vez mais lento, por décadas. Por isso os engenheiros constroem cada andar um tiquinho mais alto do que o desenho manda. Quanto mais alto você acha que o 100º andar precisa nascer?",
    "secreta2": "A Cedência Plástica: Se você ultrapassar a zona de deformação elástica, o aço se deforma plasticamente de forma irreversível, esticando como massinha de modelar até romper.",
    "dica": "💡 Projete as estruturas para terem deformações dentro de limites controláveis para evitar rachaduras em tetos e vidros de janelas.",
    "desafio": "Pendure um estojo leve num elástico e meça com a régua quanto ele esticou; depois repita com dois elásticos iguais emendados em fila. Preveja antes: o esticão muda? Meça e divida cada esticão pelo comprimento do elástico (ou da fila) antes de pendurar: o que você descobre?",
    "fechamento": "Ceder com elegância é o truque de mágica que afasta a ruptura fria."
  },
  "4.3": {
    "title": "🦹 4.3 — Os 5 Super Vilões",
    "subtitle": "Tração, compressão, flexão, torção e cisalhamento",
    "desc": "Estes são os cinco demônios da física que tentam quebrar e rasgar as vigas e os pilares das nossas fortificações.",
    "principal": "Qualquer colapso estrutural no planeta Terra é causado por um destes cinco esforços elementares ou pela sua perigosa combinação!",
    "secreta1": "A Tragédia de Tacoma Narrows: em 1940, um vento de quase 70 km/h (forte, mas nada de furacão) fez o tabuleiro de uma ponte pênsil começar a torcer. Cada torção mudava o jeito como o ar passava pela ponte, e o ar empurrava ainda mais: um ciclo que se alimentava sozinho, chamado drapejamento (flutter, em inglês). Não foi uma simples ressonância, como muita gente pensa! A ponte se retorceu como uma fita ao vento até o tabuleiro do vão central se partir e despencar na água, enquanto as torres continuaram de pé. Enigma: como um vento que sopra quase sempre igual pode criar um balanço que só aumenta?",
    "secreta2": "Cisalhamento de Cisne: O cisalhamento é a força que tenta rasgar uma seção paralela à outra, como o corte limpo de uma guilhotina.",
    "dica": "💡 Identifique qual vilão está ativo em cada seção da viga para escolher a armadura de aço correta para o seu concreto.",
    "desafio": "Desenhe uma grade de quadradinhos numa esponja de cozinha e então estique, aperte, dobre, torça e, segurando a base, empurre o topo para o lado. Em quais vilões os quadradinhos viram paralelogramos (será que é só um)? E quando você dobra a esponja, que lado espreme e qual estica?",
    "fechamento": "Os cinco demônios do colapso vigiam as fraquezas da sua fundação."
  },
  "4.4": {
    "title": "😴 4.4 — A Fadiga do Herói",
    "subtitle": "Como as vibrações repetidas cansam o metal",
    "desc": "O aço pode aguentar uma força gigante de uma vez, mas racha sob forças pequeninas se essas forças forem aplicadas e retiradas milhões de vezes.",
    "principal": "Você consegue quebrar um clipe de papel muito facilmente apenas dobrando-o repetidas vezes para a frente e para trás com os dedos!",
    "secreta1": "O Cansaço dos Eixos: em 1842, na ferrovia entre Versalhes e Paris, o eixo de ferro de uma locomotiva se partiu. O trem descarrilou, os vagões se amontoaram e pegaram fogo, e dezenas de passageiros morreram. O eixo tinha 'cansado': a cada volta da roda, o metal era dobrado para um lado e para o outro. Uma trinca minúscula foi crescendo, escondida, volta após volta. Na época, nem existia o conceito de fadiga: muitos achavam que o ferro 'cristalizava' com o tempo. Pouco depois, o engenheiro Rankine mostrou que essas trincas nascem em cantos vivos da peça. Como pode um metal forte se quebrar com uma força que ele sempre aguentou?",
    "secreta2": "Vento Vibratório: os cabos das pontes estaiadas podem começar a balançar com um vento apenas moderado. O caso mais curioso acontece com vento e chuva juntos: a água que escorre forma um 'trilho' no cabo e muda o jeito como o ar passa por ele, e o cabo começa a dançar. Milhões de oscilações repetidas podem cansar o aço com o tempo. Por isso muitos cabos ganham amortecedores e uma espiral em relevo na capa. Da próxima vez que cruzar uma ponte estaiada, procure essa espiral: para que ela serve?",
    "dica": "💡 Evite cantos retos em peças metálicas sujeitas a vibrações; os cantos arredondados suavizam o fluxo de estresse e evitam o início de trincas.",
    "desafio": "No simulador, ponha o Estresse por Ciclo em 40, depois em 60 e em 80 MPa, clicando em Aplicar Ciclo de Força até a peça romper e anotando os ciclos. Depois desça até aparecer o ∞. Esse ∞ garante que a peça nunca vai quebrar? Pense numa peça de alumínio, ou num caminhão pesado demais passando de vez em quando.",
    "fechamento": "Até as pedras mais duras se cansam se o combate se repetir sem tréguas."
  },
  "4.5": {
    "title": "🛡️ 4.5 — O Fator de Segurança",
    "subtitle": "Multiplicar a resistência para salvaguardar vidas",
    "desc": "Nunca projetamos uma viga bem no limite da força. Adicionamos uma margem generosa de segurança para absorver tempestades e erros humanos.",
    "principal": "Os cabos dos elevadores de passageiros têm uma folga enorme! Pela norma europeia, juntos eles precisam aguentar PELO MENOS 12 vezes a força que sofrem com a cabine lotada, e 16 vezes se forem só dois cabos. Nos Estados Unidos, o mínimo vai de cerca de 7,6 a 12 vezes, e quanto mais rápido o elevador, maior a folga. Por que será que aqui os engenheiros exageram tanto, se num prédio a folga total fica perto de 2?",
    "secreta1": "Olho por Olho na Babilônia: No famoso Código de Hamurabi, se um edifício desabasse e matasse o filho do proprietário, o próprio filho do construtor era executado!",
    "secreta2": "Segurança Aeroespacial: Ao contrário dos prédios, os foguetes usam fatores de segurança baixos, de cerca de 1,25 a 1,4, porque cada quilo de estrutura a mais é um quilo a menos de carga levada ao espaço. O preço disso? Os engenheiros precisam conhecer as cargas e os materiais com enorme precisão, seguir processos de fabricação rigorosamente controlados e testar tudo antes do voo. Quanto menos folga, mais conhecimento é preciso!",
    "dica": "💡 Em obras civis, as normas usam dois escudos: no cálculo, as cargas são 'infladas' e os materiais são 'enfraquecidos'. Num prédio de concreto no Brasil, tanto o peso próprio quanto as cargas variáveis (vento, multidões) são multiplicados por 1,4, enquanto a resistência do concreto é dividida por 1,4 e a do aço por 1,15. Na Europa, as cargas imprevisíveis levam um fator maior (1,5) do que o peso próprio, que é mais conhecido (1,35). Junte os dois escudos do concreto: qual é a folga total?",
    "desafio": "Cem pontes iguais no papel enfrentam cem temporais diferentes. Com fator 1, quantas caem? Vá subindo a folga até nenhuma cair e anote o número. Depois faça o mesmo do jeito dos foguetes, em que tudo é medido e testado: por que eles se contentam com menos folga? E, numa ponte de verdade, você aceitaria perder uma em cem para gastar menos?",
    "fechamento": "A margem do sábio protege o repouso do inocente."
  },
  "4.6": {
    "title": "🥋 4.6 — Poderes Diferentes por Material",
    "subtitle": "A liga metálica, a pedra antiga e as fibras modernas",
    "desc": "Cada material tem uma personalidade estrutural. A pedra adora ser esmagada; a madeira é flexível e leve; o aço aguenta puxões e empurrões como poucos, mas também tem inimigos: a ferrugem, o fogo, a fadiga e a flambagem (quando uma peça fina demais, comprimida, entorta de lado).",
    "principal": "O concreto armado é excelente na compressão; o aço heroico resiste à tração; a madeira macia amortece choques e vibrações.",
    "secreta1": "Fios de Seda Estruturais: o fio de segurança da aranha (o mesmo da moldura e dos raios da teia) é, pelo mesmo peso, cerca de 5 vezes mais forte do que o aço. E ele tem outro truque: estica cerca de um quarto do próprio comprimento antes de arrebentar, e por isso absorve cerca de 3 vezes mais energia do que o Kevlar, a fibra dos coletes à prova de bala. Por que esticar seria tão útil para parar uma mosca em pleno voo?",
    "secreta2": "Fibra de Carbono Arcana: tecidos de fibra de carbono, colados com resina como um curativo gigante, reforçam vigas e pontes de concreto quase sem acrescentar peso. Em pontes de pedra antigas, o feitiço já foi testado em laboratório (alguns arcos aguentaram duas, três vezes mais carga!) e em algumas obras, mas os guardiões do patrimônio discutem: depois de colado, ele é muito difícil de tirar sem estragar a pedra. E tem limite: se o tecido descolar, o reforço some, então as regras exigem que a estrutura original ainda aguente sozinha boa parte da carga. Por que será que os engenheiros não confiam tudo ao feitiço?",
    "dica": "💡 Conhecer a fobia de cada material evita desastres: nunca use pedra ou concreto puro para segurar forças de tração diagonal.",
    "desafio": "Puxe uma tira de papel pelas pontas e depois empurre uma ponta contra a outra; faça o mesmo com um giz de lousa: aperte pelas pontas e depois tente dobrá-lo. Qual material é bom de puxão e qual é bom de aperto? Como você juntaria os dois numa viga que não quebra?",
    "fechamento": "Cada material guarda uma runa de força; o mestre combina as suas naturezas."
  },
});

// ---------- 4. Julgamento do Reino: 3 perguntas ----------
missoesPorBloco.bloco4 = [
  {
    pergunta: "O que é 'tensão' (stress) na engenharia estrutural?",
    opcoes: ["O nervosismo do engenheiro", "A força interna distribuída pela área da seção do material", "Só existe em materiais líquidos"],
    correta: 1,
  },
  {
    pergunta: "O que causa a fadiga de um material metálico (como um eixo ou cabo)?",
    opcoes: ["Uma única força gigante aplicada uma vez", "Pequenas forças repetidas milhões de vezes, mesmo que fracas individualmente", "Exposição à luz do sol"],
    correta: 1,
  },
  {
    pergunta: "Por que os engenheiros usam um 'fator de segurança' em vez de projetar no limite exato da força do material?",
    opcoes: ["Para gastar mais material sem motivo", "Para ter margem contra erros, imprevistos e desgaste ao longo do tempo", "É só uma formalidade sem função real"],
    correta: 1,
  },
];

// ---------- 5. Julgamento Supremo: perguntas extras ----------
missoesBossPorBloco.bloco4 = [
  {
    pergunta: "Quais são, em geral, os principais 'vilões' (modos de falha) que ameaçam uma estrutura?",
    opcoes: ["Só o vento e a chuva", "Tração excessiva, compressão excessiva, cisalhamento, flambagem e fadiga, entre outros", "Apenas o peso próprio da estrutura"],
    correta: 1,
  },
  {
    pergunta: "Por que materiais diferentes (aço, madeira, concreto) têm propriedades mecânicas tão diferentes entre si?",
    opcoes: ["Todos os materiais se comportam exatamente igual sob carga", "Cada um tem uma estrutura interna própria, que define sua resistência, rigidez e comportamento sob força", "É só uma questão da cor do material"],
    correta: 1,
  },
];

// ---------- 6. Guardião do reino e as falas dele ----------
guardioesPorBloco.bloco4 = {
  nome: "Brutus, o Titã das Colunas",
  emoji: "💪",
  falas: {
    saudacao: "HA! Mais um ombro pra segurar o teto do mundo! No Reino dos Músculos, a compressão é rainha. Empurra a primeira runa e mostra tua força.",
    emProgresso: "Teus ombros já aguentam mais peso que ontem! Mas cuidado: coluna forte não é coluna grossa — é coluna esperta. Segue treinando.",
    quaseLa: "UMA runa, aprendiz! Um último agachamento e carregas o reino inteiro nas costas. Não amoleças agora!",
    completo: "Agora sim! Nem Atlas seguraria este reino melhor que tu. Os Músculos rugem teu nome pelos corredores de pedra!",
  },
};
