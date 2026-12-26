/**
 * REINO 1 — 🏘️ Vilarejo dos Sistemas Construtivos (bloco1)
 * A Base Concreta da Construção
 *
 * Tudo deste reino num lugar só, nesta ordem:
 *  1. o quadro do mapa e a lista das runas  (reinosDados)
 *  2. o brasão                               (brasoesPorBloco)
 *  3. o texto completo de cada runa (6 runas: 1.1 a 1.6)  (dadosEspecificosCards)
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
  "id": "bloco1",
  "num": 1,
  "title": "🏘️ Bloco 1 — Vilarejo dos Sistemas Construtivos",
  "subtitle": "A Base Concreta da Construção",
  "hex": "#ff7043",
  "subtemas": [
    {
      "id": "1.1",
      "title": "🧱 1.1 — Casas de Alvenaria"
    },
    {
      "id": "1.2",
      "title": "🏗️ 1.2 — Torres de Concreto Armado"
    },
    {
      "id": "1.3",
      "title": "🪵 1.3 — Pontes de Madeira e Aço"
    },
    {
      "id": "1.4",
      "title": "🪨 1.4 — Os Primeiros Construtores"
    },
    {
      "id": "1.5",
      "title": "🏭 1.5 — A Fábrica de Peças"
    },
    {
      "id": "1.6",
      "title": "🌱 1.6 — Construções Vivas"
    }
  ]
});

// ---------- 2. Brasão ----------
brasoesPorBloco[1] = {
  "campo": "#991b1b",
  "campoEscuro": "#5c0f0f",
  "borda": "#e2b94a",
  "carga": "torre",
  "lema": "FUNDAMENTUM FIRMUM"
};

// ---------- 3. Texto completo de cada runa ----------
Object.assign(dadosEspecificosCards, {
  "1.1": {
    "title": "🧱 1.1 — Casas de Alvenaria",
    "subtitle": "Como as paredes de tijolos suportam o peso do lar",
    "desc": "Aprenda como os pequenos blocos cerâmicos empilhados se apoiam uns nos outros para criar uma barreira rígida e protetora contra as forças exteriores.",
    "principal": "O tijolo é um dos materiais artificiais mais antigos da humanidade! Há mais de 9.000 anos já se moldavam tijolos de barro secos ao sol. Mas o truque de cozinhá-los no fogo, que os deixa duros como pedra, demorou milênios para aparecer: os tijolos cozidos mais antigos que conhecemos vêm da China e têm cerca de 6.400 anos (c. 4400 a.C.). Quanto tempo será que alguém levou para ter essa ideia?",
    "secreta1": "A Argamassa de Arroz: na China imperial, os construtores misturavam sopa de arroz grudento com cal! Uma substância do arroz, a amilopectina, organiza os cristais da cal num bloco bem compacto. O resultado é uma argamassa mais forte e mais resistente à água do que a de cal pura. Algumas muralhas feitas com ela estão de pé há séculos e aguentaram até terremotos. Quem diria que o segredo estava na cozinha?",
    "secreta2": "Adobe Antigo: Se o barro não fosse cozido no forno, ele virava adobe (seco apenas ao sol). Se houvesse uma enchente muito prolongada, a casa literalmente derretia de volta para a lama!",
    "dica": "💡 A alvenaria é incrível para suportar cargas verticais, mas péssima para aguentar empurrões de lado (forças horizontais). Por isso ela precisa ser travada: paredes que se cruzam em L e em T, cintas de concreto amarrando tudo no topo e, em muitas casas, pilares abraçando os cantos!",
    "desafio": "No simulador, descubra a menor carga que derruba a Alvenaria 🧱. Mas esse teste só aperta de cima! Agora monte com dominós deitados duas paredinhas: uma com as juntas alinhadas em coluna, outra com cada fileira deslocada meio bloco. Empurre com um dedo, na horizontal, o meio de cada uma. Qual se desmancha antes, e por quê?",
    "fechamento": "De tijolo em tijolo se erguem as muralhas que vencem o tempo."
  },
  "1.2": {
    "title": "🏗️ 1.2 — Torres de Concreto Armado",
    "subtitle": "O casamento de pedra líquida e garras de aço",
    "desc": "O concreto armado é a espinha dorsal das nossas metrópoles. Descubra como o aço, campeão contra puxões (tração), se une à brutalidade do concreto, campeão contra esmagamentos (compressão).",
    "principal": "O concreto é o segundo material mais consumido no planeta Terra pelas sociedades humanas, sendo superado apenas pela água!",
    "secreta1": "O Jardineiro Visionário: um dos grandes nomes do concreto armado não era engenheiro, mas um jardineiro francês, Joseph Monier, cansado de ver vasos de barro quebrarem e tinas de madeira apodrecerem. Em 1867, ele patenteou vasos de concreto com uma rede de ferro escondida por dentro. Outros já tinham testado a ideia antes (houve até um barco de concreto e ferro, em 1848!), mas foi Monier quem a levou dos vasos para tubos, lajes, vigas e pontes. O segredo? O ferro aguenta os puxões e o concreto aguenta os apertos.",
    "secreta2": "Cinza Vulcânica Romana: há cerca de 2.000 anos, o concreto romano resiste dentro do mar graças à pozolana, uma cinza de vulcão. A água do mar se infiltra, reage com a cal e a cinza e faz crescer cristais novos que reforçam a pedra por dentro. Ou seja, o mar, que costuma desgastar o concreto moderno, deixa o romano mais forte! E tem mais: pedrinhas de cal escondidas na mistura se dissolvem quando surge uma rachadura e a 'cicatrizam' sozinhas.",
    "dica": "💡 O concreto é a pedra artificial que suporta o esmagamento. O aço é o tendão que aguenta o puxão: quando uma viga apoiada nas pontas se dobra, a parte de baixo é esticada e o concreto ali chega a trincar, em fissuras finíssimas (a norma só tolera uns poucos décimos de milímetro). Quem segura a tração daí em diante é o aço, que impede que a viga se parta ao meio.",
    "desafio": "No simulador, carregue a viga sem aço até ela quebrar e repare de que lado a trinca nasce. Ponha o aço no lugar certo e leve a carga até 18. Agora troque para a marquise, que é presa só numa ponta: o mesmo aço ainda serve? Depois risque linhas retas numa esponja, dobre-a dos dois jeitos e mostre a alguém por que o aço muda de lado.",
    "fechamento": "Onde o concreto cinzento cria raízes, o aço heroico segura o céu."
  },
  "1.3": {
    "title": "🪵 1.3 — Pontes de Madeira e Aço",
    "subtitle": "Caminhos rígidos que cruzam desfiladeiros selvagens",
    "desc": "Provavelmente, a primeira ponte foi um tronco de árvore que o vento derrubou sobre um riacho, ligando as duas margens muito antes dos arcos de pedra. Mas como provar? A madeira apodrece e quase não deixa pistas. É por isso que as pontes mais antigas que ainda existem são de pedra! Agora, as treliças de metal e os cabos de suspensão fazem o milagre do vão livre.",
    "principal": "A geometria de triângulos nas pontes de treliça tem um segredo: com as juntas articuladas, o triângulo é o único polígono que não muda de forma! Empurre um quadrado pelo canto e ele vira um losango. Já para deformar um triângulo, seria preciso esticar ou esmagar uma das barras, e elas são feitas justamente para aguentar isso, cedendo só milímetros. É por isso que toda treliça é uma fileira de triângulos.",
    "secreta1": "A Ponte de César sobre o Reno: em apenas 10 dias, os legionários de Júlio César ergueram uma ponte de madeira enorme sobre um rio largo e caudaloso. O objetivo era castigar tribos germânicas e, acima de tudo, mostrar que Roma chegava aonde quisesse. César passou 18 dias do outro lado e, ao voltar, mandou destruir a ponte. Por que construir algo tão incrível só para derrubar depois?",
    "secreta2": "Pontes de Massa: Estudantes de engenharia competem mundialmente construindo pontes feitas de espaguete cru e cola que chegam a aguentar mais de 300 kg de carga real!",
    "dica": "💡 Muitas madeiras avisam antes de quebrar: começam a estalar e a ranger. Os mineiros antigos escutavam as escoras de madeira das minas para saber a hora de correr! Mas cuidado: madeira podre ou muito rígida pode quebrar de repente, sem aviso. O aço suporta tensões extremas mas requer tratamentos contra a ferrugem.",
    "desafio": "Passe um barbante por dentro de canudos e monte um quadrado e um triângulo com os cantos soltos. Empurre um canto de cada. Agora trave o quadrado com o menor número de canudos extras: que tamanho esse canudo precisa ter? E para travar um hexágono, quantos canudos extras você aposta que bastam? Monte e confira!",
    "fechamento": "Estender caminhos sobre abismos é a expressão máxima da inteligência rúnica."
  },
  "1.4": {
    "title": "🪨 1.4 — Os Primeiros Construtores",
    "subtitle": "A engenharia animal inspirando os homens",
    "desc": "Antes do primeiro humano cavar fundações, a natureza já projetava as suas próprias represas e ninhos ultrarresistentes.",
    "principal": "As represas dos castores conseguem empurrar um riacho para fora do leito, abrir caminhos novos para a água e transformar o fundo de um vale num pântano cheio de vida. É um ecossistema aquático completamente novo, construído por um roedor!",
    "secreta1": "Vista do Espaço (por um satélite!): a maior represa de castor do mundo fica no Canadá, no Parque Nacional Wood Buffalo, e tem cerca de 850 metros de comprimento, o mesmo que uns 8 campos de futebol enfileirados! Ninguém a tinha notado até 2007, quando um pesquisador a encontrou olhando imagens de satélite no Google Earth: ela fica num lugar tão isolado que quase ninguém chega lá a pé. Ela é 'visível do espaço' pela câmera de um satélite, não a olho nu. Quantas gerações de castores você acha que trabalharam nessa obra?",
    "secreta2": "O Pulmão de Terra: Alguns cupins africanos erguem torres de terra que, nas maiores, passam de 8 metros, mais altas que uma casa de dois andares, feitas por insetos de poucos milímetros! Dentro delas há túneis e chaminés por onde o ar circula, movido pelo vento e pelo calor do dia. Por muito tempo se contou que isso era um 'ar-condicionado', e até um prédio no Zimbábue foi projetado com essa ideia. Mas, quando cientistas mediram, viram que o ninho fica quase na temperatura do solo: a torre serve mesmo é para a colônia respirar. O ar-condicionado era lenda; o pulmão é real!",
    "dica": "💡 Olhar para a natureza e copiar as suas soluções estruturais se chama biomimética, a mais nobre escola de design.",
    "desafio": "Numa assadeira um pouco inclinada, monte uma represa de castor só com gravetos e pedrinhas e despeje água devagar do lado mais alto. Depois tape as frestas com terra molhada e folhas, primeiro do lado seco e depois do lado da água. Qual vaza menos? De que lado você acha que o castor põe a lama, e por quê?",
    "fechamento": "Toda técnica é apenas a continuação dos segredos que a terra já sussurrava."
  },
  "1.5": {
    "title": "🏭 1.5 — A Fábrica de Peças",
    "subtitle": "Pré-fabricação e a montagem rápida de reinos",
    "desc": "Por que haveríamos de moldar tudo no meio da lama? A fabricação modular de vigas e lajes fora da obra acelera a conquista das alturas.",
    "principal": "Arranha-céus pré-fabricados modernos de 30 andares podem ser erguidos do chão em apenas 15 dias de montagem mecânica no local!",
    "secreta1": "Casas pelo Correio: Nos Estados Unidos dos anos 1920, dava para escolher uma casa inteira num catálogo, como quem escolhe um brinquedo! Ela chegava de trem num kit com milhares de peças de madeira já cortadas e numeradas, centenas de quilos de pregos, telhas, portas, janelas e um manual. A família, os vizinhos ou um carpinteiro contratado montavam tudo sobre uma fundação feita no próprio terreno. Não era uma casa modular, que chega em blocos prontos: era um quebra-cabeça gigante de até 30 mil peças!",
    "secreta2": "O Palácio de Cristal: Erguido em Londres entre 1850 e 1851 para a Grande Exposição, foi um dos primeiros grandes edifícios pré-fabricados da história. Milhares de peças padronizadas de ferro fundido, ferro forjado, vidro e madeira foram feitas em fábricas e só encaixadas no local, em poucos meses. E, como tinha sido montado, pôde ser desmontado e erguido de novo em outro bairro de Londres! Um prédio que muda de endereço: quem disse que construção tem que ser para sempre?",
    "dica": "💡 A precisão da fábrica evita falhas no canteiro de obras. Menos desperdício de material, maior controle de qualidade.",
    "desafio": "Peça para alguém cronometrar: monte uma torre de 20 peças de Lego (ou outro brinquedo de encaixe) catando cada peça num monte bagunçado. Depois separe as peças antes, como numa fábrica, e cronometre só a montagem. Somando o tempo de separar, a fábrica ainda ganha? E se ela trabalhar enquanto o terreno é preparado?",
    "fechamento": "Encaixar com exatidão é poupar tempo na forja do amanhã."
  },
  "1.6": {
    "title": "🌱 1.6 — Construções Vivas",
    "subtitle": "A simbiose entre as plantas e as colunas de metal",
    "desc": "Os edifícios do futuro não são blocos estéreis. Eles respiram, purificam o ar e até regeneram as suas próprias fendas minerais.",
    "principal": "O concreto autorregenerativo contém esporos de bactérias dormentes que acordam com a umidade de uma fissura e geram calcário para curar a rachadura!",
    "secreta1": "Pontes de Raízes Vivas: nas florestas úmidas de Meghalaya, na Índia, os povos Khasi e Jaintia guiam as raízes aéreas de uma figueira (Ficus elastica) de uma margem do rio até a outra. Costuma levar mais de uma década até a ponte aguentar gente. E aí acontece o contrário de uma ponte comum: em vez de se desgastar com o tempo, ela fica mais forte, porque a árvore continua viva, as raízes engrossam e se fundem umas às outras. Algumas já têm centenas de anos! Uma ponte que cresce sozinha... qual engenheiro não queria uma dessas?",
    "secreta2": "Arquitetura Esponja: cidades-esponja usam pavimentos que deixam a água passar, telhados e fachadas verdes e jardins de chuva para 'beber' a água das tempestades. A meta da China é ousada: até 2030, 80% das áreas urbanas devem conseguir segurar ou reaproveitar cerca de 70% da chuva que cai nelas ao longo do ano. Repare: 80% é a parte da CIDADE, não da chuva! E numa tempestade gigante, fora do comum, será que a esponja dá conta de tudo?",
    "dica": "💡 Integrar a vida vegetal na fachada ajuda a resfriar o edifício naturalmente, poupando energia mágica de climatização.",
    "desafio": "Na pia, despeje meio copo de água numa bandeja inclinada e meio copo num vaso com terra fofa. Para onde vai a água em cada um? Depois jogue um copo cheio de uma vez no vaso. A terra dá conta de beber tudo? O que isso diz sobre uma cidade-esponja numa tempestade gigante?",
    "fechamento": "A estrutura perfeita não combate o ecossistema; ela vive nele."
  },
});

// ---------- 4. Julgamento do Reino: 3 perguntas ----------
missoesPorBloco.bloco1 = [
  {
    pergunta: "Por que as pontes de treliça usam triângulos na sua estrutura?",
    opcoes: ["Porque é mais bonito", "Porque, com as juntas articuladas, o triângulo é o único polígono que não muda de forma sem esticar ou esmagar uma das barras", "Porque três barras sempre pesam menos que quatro, seja qual for o tamanho delas"],
    correta: 1,
  },
  {
    pergunta: "No concreto armado, qual é o papel do aço dentro do concreto?",
    opcoes: ["Deixar o concreto mais bonito", "Resistir à tração, já que o concreto sozinho racha ao ser esticado", "Acelerar a secagem do concreto"],
    correta: 1,
  },
  {
    pergunta: "Qual é a fraqueza clássica da alvenaria simples (tijolos empilhados)?",
    opcoes: ["Não aguenta cargas verticais", "É péssima resistindo a empurrões horizontais", "Não existe fraqueza, é perfeita"],
    correta: 1,
  },
];

// ---------- 5. Julgamento Supremo: perguntas extras ----------
missoesBossPorBloco.bloco1 = [
  {
    pergunta: "Copiar as soluções estruturais da natureza tem nome: biomimética. O que ela faz na engenharia moderna?",
    opcoes: ["Estruturas feitas literalmente de plantas vivas, sem nenhuma parte técnica", "O uso de princípios encontrados na natureza (como a forma de ossos ou colmeias) pra otimizar estruturas", "Um conceito sem aplicação real"],
    correta: 1,
  },
  {
    pergunta: "Qual é a principal vantagem de fabricar peças estruturais numa fábrica (pré-moldados) em vez de tudo no canteiro de obras?",
    opcoes: ["Não tem vantagem, é só mais caro", "Maior controle de qualidade e mais rapidez na montagem no local", "Impede o uso de concreto"],
    correta: 1,
  },
];

// ---------- 6. Guardião do reino e as falas dele ----------
guardioesPorBloco.bloco1 = {
  nome: "Brunilda, a Mestra Carpinteira",
  emoji: "🔨",
  falas: {
    saudacao: "Chega mais perto da bancada, aprendiz! Aqui no Vilarejo cada sistema construtivo é uma ferramenta — e ninguém constrói castelo só com martelo. Pega a primeira runa.",
    emProgresso: "Teu cinto de ferramentas já tem peso! Cada técnica que aprendes é uma parede que não cai. Continua batendo prego.",
    quaseLa: "Falta UMA runa pra tua caixa de ferramentas ficar completa. Nenhuma obra se entrega com parafuso faltando!",
    completo: "Obra aceita e sem ressalvas! Agora conheces os ofícios do Vilarejo inteiro. Vai, que outros reinos precisam de ti.",
  },
};
