/**
 * REINO 0 — 🗺️ Portal de Entrada (bloco0)
 * Introdução e Conceitos Intuitivos
 *
 * Tudo deste reino num lugar só, nesta ordem:
 *  1. o quadro do mapa e a lista das runas  (reinosDados)
 *  2. o brasão                               (brasoesPorBloco)
 *  3. o texto completo de cada runa (9 runas: 0.1 a 0.9)  (dadosEspecificosCards)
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
  "id": "bloco0",
  "num": 0,
  "title": "🗺️ Bloco 0 — Portal de Entrada",
  "subtitle": "Introdução e Conceitos Intuitivos",
  "hex": "#5c6bc0",
  "subtemas": [
    {
      "id": "0.1",
      "title": "🗺️ 0.1 — O Mapa do Mundo"
    },
    {
      "id": "0.2",
      "title": "📖 0.2 — O Diário de Bordo"
    },
    {
      "id": "0.3",
      "title": "🧭 0.3 — A Pergunta do Aprendiz"
    },
    {
      "id": "0.4",
      "title": "🔑 0.4 — O Selo do Aprendiz"
    },
    {
      "id": "0.5",
      "title": "🕰️ 0.5 — A Linha do Tempo Mágica"
    },
    {
      "id": "0.6",
      "title": "🌍 0.6 — O Mundo Real Espiando"
    },
    {
      "id": "0.7",
      "title": "⚖️ 0.7 — O Empate Perfeito"
    },
    {
      "id": "0.8",
      "title": "🧩 0.8 — Tudo é Feito de Peças"
    },
    {
      "id": "0.9",
      "title": "🔮 0.9 — A Bola de Cristal do Engenheiro"
    }
  ]
});

// ---------- 2. Brasão ----------
brasoesPorBloco[0] = {
  "campo": "#1e3a8a",
  "campoEscuro": "#0f1f52",
  "borda": "#d4af37",
  "carga": "compasso",
  "lema": "INITIUM SAPIENTIAE"
};

// ---------- 3. Texto completo de cada runa ----------
Object.assign(dadosEspecificosCards, {
  "0.1": {
    "title": "🗺️ 0.1 — O Mapa do Mundo",
    "subtitle": "Descubra a totalidade da sua jornada arcana",
    "desc": "Antes de colocar o primeiro tijolo no solo, o grande Engenheiro Mágico projeta os olhos sobre o horizonte inteiro. Este mapa representa os 7 reinos que você vai conquistar.",
    "principal": "Se você somar todos os trechos que várias dinastias ergueram ao longo de mais de dois mil anos, a Grande Muralha da China passa de 21 mil quilômetros, mais da metade da volta da Terra! Só que ela não é uma muralha só. É um labirinto de muros, fossos e fortes, com trechos reconstruídos em cima de outros mais antigos, e até rios e montanhas usados como barreira. Então, quanto mede a muralha de verdade? Depende do que você decide contar!",
    "secreta1": "Aqui Há Dragões? Cartógrafos antigos enchiam os mares e as terras distantes de serpentes marinhas, feras e dragões. Mas a famosa frase 'Aqui há dragões' só aparece escrita em dois globos antigos conhecidos. Num deles, um pequeno globo de cobre feito por volta de 1510, o Globo Hunt-Lenox, está gravado perto da costa leste da Ásia, logo abaixo da linha do Equador: \"HC SVNT DRACONES\" (Aqui há dragões). Quantas 'verdades' que todo mundo repete ninguém nunca foi conferir?",
    "secreta2": "A Ilha Que Não Existia: Por mais de 100 anos, mapas famosos espalhados pela Europa desenharam a península da Califórnia como uma ilha gigante, separada do continente. O mais curioso: navegadores espanhóis já tinham ido até o fundo do golfo em 1539 e visto que ali era terra firme! Mesmo assim, o erro foi copiado de mapa em mapa, até que, em 1747, o rei Fernando VI da Espanha decretou que a Califórnia não era uma ilha.",
    "dica": "💡 Um mapa errado copiado de mestre em mestre vira dogma, e nem quem vai lá ver com os próprios olhos consegue derrubá-lo fácil. O engenheiro confere as suas fundações e as suas medidas pessoalmente, sem confiar no boato.",
    "desafio": "Toque nos 7 reinos do mapa até aparecer 'Mapa completo!' e leia o subtítulo de cada um. Repare na ordem: Mecânica dos Sólidos, depois Resistência dos Materiais, depois Análise Estrutural. Se você fosse o mestre, mudaria essa ordem? Qual desses três reinos não dá para pular sem que os seguintes desabem, e por quê?",
    "fechamento": "Todo grande construtor domina a visão do todo antes de esculpir a primeira pedra."
  },
  "0.2": {
    "title": "📖 0.2 — O Diário de Bordo",
    "subtitle": "O registro imutável do seu progresso",
    "desc": "O diário de bordo é a sua memória viva. Sem o registro de cada avanço, a maior das catedrais desmorona em confusão e desordem.",
    "principal": "No Diário de Obra, o engenheiro anota os acontecimentos importantes da construção: o começo, cada etapa, os acidentes, os dias parados por causa da chuva. Em vários países, como Portugal, a lei obriga a manter na obra um livro assim, o Livro de Obra. No Brasil, o Diário de Obra é exigido em muitos contratos, principalmente nas obras públicas, e muitas obras exigem que se escreva nele todos os dias. E onde a lei não obriga, nenhum bom engenheiro trabalha sem ele: se um dia a obra der problema, é o diário que conta o que aconteceu!",
    "secreta1": "O Diário Mais Velho do Mundo: Em 2013, arqueólogos encontraram num antigo porto do Mar Vermelho o \"Diário de Merer\", os papiros escritos mais antigos já achados, com uns 4.500 anos. Dia após dia, provavelmente pela mão de um escriba, ele registra o trabalho da equipe do inspetor egípcio Merer, que levava de barco blocos de calcário branco das pedreiras de Tura até a Grande Pirâmide de Gizé!",
    "secreta2": "A Origem do Diário (Log Book): Há uns 400 anos, os marinheiros jogavam ao mar uma tábua de madeira (o 'log', que em inglês quer dizer 'tora') presa a uma linha cheia de nós. Depois contavam quantos nós escapavam pelas mãos enquanto a areia de uma pequena ampulheta caía. É por isso que até hoje a velocidade dos navios se mede em nós! Quem media a velocidade era a tora, junto com a corda cheia de nós. O livro não media nada: só guardava os números que o 'log' revelava, e por isso ganhou o nome de 'log book'.",
    "dica": "💡 Registrar cada evento, todo o santo dia, é o escudo supremo que separa um mestre confiável de um aventureiro imprudente.",
    "desafio": "Escreva quatro dias de diário, duas linhas por dia, e responda às quatro perguntas que chegam duas semanas depois. Compare as linhas que ajudaram com as que não serviram para nada: o que as boas têm que as outras não têm? E se você achasse, num diário de obra de verdade, sete dias seguidos com 'tudo correu bem', o que desconfiaria?",
    "fechamento": "A caneta e a pedra guardam a mesma verdade quando escritas com disciplina."
  },
  "0.3": {
    "title": "🧭 0.3 — A Pergunta do Aprendiz",
    "subtitle": "A eterna batalha do equilíbrio contra a força invisível",
    "desc": "O aprendiz pergunta: Como é que as maiores estruturas do mundo, como arranha-céus e pontes que cruzam braços de mar por dezenas de quilômetros, aguentam os empurrões do vento, que nunca para mas também nunca sopra igual e chega em rajadas, sem caírem no chão?",
    "principal": "Arranha-céus de concreto e aço, como o Burj Khalifa, são feitos para vergar um pouquinho com o vento, como uma vara de pescar gigante, em vez de resistir duros como pedra. O topo balança de verdade! Mas balançar não faz a energia do vento sumir: ela fica guardada na estrutura, como numa mola esticada, e é o amortecimento (atritos minúsculos dentro dos materiais e nas ligações) que vai gastando essa energia aos poucos. Por isso os engenheiros também atacam o problema pela forma: o Burj Khalifa tem planta em Y e vai 'encolhendo' em degraus que sobem em espiral. A cada andar, o vento encontra um formato diferente e não consegue organizar os redemoinhos que empurrariam o prédio sempre no mesmo ritmo. O engenheiro dele diz que o prédio 'confunde o vento'!",
    "secreta1": "Por que ficam de pé? Toda estrutura está numa eterna queda de braço invisível: a gravidade puxa as pedras implacavelmente para baixo, enquanto a rigidez dos materiais e as fundações respondem empurrando o exato mesmo peso para cima! Se der empate perfeito (todas as forças sobre a torre somam zero e nenhuma consegue fazê-la girar), a torre fica imóvel. Os engenheiros escrevem assim: ΣF = 0 e ΣM = 0. Atenção, aprendiz: isso não é o 'ação e reação' de Newton! Esse par de forças existe sempre, até numa pedra em queda livre: a Terra puxa a pedra, a pedra puxa a Terra de volta, e mesmo assim a pedra despenca.",
    "secreta2": "Por que caem? Quando esse empate falha. A Torre de Pisa foi erguida sobre argila e areia fina deixadas pelo rio Arno, com uma fundação de só uns 3 metros. Do lado sul o chão é mais mole e afundou mais. Repare: o chão continua empurrando para cima exatamente o peso da torre (senão ela já teria desabado!). O que falhou foi o chão não ser igualmente firme dos dois lados. E vem a armadilha: quanto mais ela inclina, mais peso vai para o lado mole, que afunda ainda mais. Ela já se inclinava em 1178, com só três andares, e quase tombou no fim do século XX. Para salvá-la, os engenheiros tiraram terra de baixo do lado norte, e ela voltou um pouquinho.",
    "dica": "💡 Cuidado com a armadilha: rígido não é o mesmo que frágil! O aço é quase três vezes mais rígido que o vidro e, mesmo assim, entorta e avisa antes de romper, enquanto o vidro se estilhaça sem aviso. O inimigo do engenheiro não é a rigidez, é a fragilidade. O segredo da engenharia moderna está na tolerância, na elasticidade programada e em bases sólidas.",
    "desafio": "Com o vento em 30 km/h, o Desvio é 3,5 cm. Antes de mexer, preveja o Desvio em 60 e em 120 km/h; depois confira no slider. Agora ligue os Amortecedores Rúnicos: qual número muda, o Desvio ou o Balanço? Por que o pêndulo lá no alto acalma um deles e não o outro?",
    "fechamento": "O silêncio do edifício é, na verdade, uma dança de forças que empatam a cada milésimo de segundo."
  },
  "0.4": {
    "title": "🔑 0.4 — O Selo do Aprendiz",
    "subtitle": "A sua marca imutável no Mundo Borgestrável",
    "desc": "Para assinar os seus diários e as suas futuras pontes, você deve forjar um selo pessoal na bigorna rúnica do reino. Quem é você na hierarquia dos construtores?",
    "principal": "Os canteiros das catedrais góticas gravavam pequenas marcas de linhas e ângulos, verdadeiras runas de pedreiro, em muitas das pedras que talhavam, e muitas vezes bem à vista! Elas serviam para contar quantas peças cada um tinha feito (e quanto ia receber) e para saber quem tinha talhado cada pedra se algo saísse errado. Quer um enigma? Na catedral de Lincoln, onde se pagava por peça, há marcas por toda parte. Na de Exeter, onde se pagava salário por semana, quase não há. Adivinhe por quê?",
    "secreta1": "O que é ser um Engenheiro Mágico? Ser engenheiro é usar a física e a matemática como feitiços de verdade. Em vez de conjurar relâmpagos, você usa a inteligência para canalizar forças gigantescas pelas vigas, mantendo as pessoas seguras e as cidades vivas!",
    "secreta2": "O Selo e a Cinza: no Império Romano, documentos importantes, como testamentos, eram escritos em tabuinhas de cera, amarradas com um fio e lacradas com os selos de várias testemunhas, impressos com anéis-sinete. O truque é o contrário do que parece: o selo não era indestrutível, era feito para ser quebrado! Para ler o texto de dentro era preciso rompê-lo, e qualquer fraude ficava à vista. Já a cinza vulcânica ia para outro lugar: o concreto. Misturada com cal, ela reage com a água do mar e forma cristais raros que ajudam píeres e quebra-mares romanos a resistir há cerca de 2.000 anos.",
    "dica": "💡 O brasão que você esculpe na sua bigorna é a garantia de que as suas pontes suportarão os exércitos e as tempestades.",
    "desafio": "Talhe a sua marca na pedra, só com riscos retos, e depois ache as suas 4 pedras na parede para receber. Por que linhas retas, e não curvas ou o nome inteiro? E se dois pedreiros da mesma catedral escolhessem a mesma marca, o que aconteceria no dia do pagamento, e no dia em que uma pedra rachasse?",
    "fechamento": "O selo de um construtor é a sua palavra gravada sobre a matéria."
  },
  "0.5": {
    "title": "🕰️ 0.5 — A Linha do Tempo Mágica",
    "subtitle": "Como evoluímos da cabana de gravetos ao titã de aço",
    "desc": "A engenharia é uma corrente de conhecimentos que atravessa as eras. Cada geração se apoia nas costas dos construtores que vieram antes.",
    "principal": "Muitas catedrais góticas da Idade Média levaram mais de um século para ficar prontas: Notre-Dame de Paris levou cerca de 180 anos, e a de Colônia, começada em 1248, só foi concluída em 1880, depois de ficar quase 400 anos parada pela metade! Atravessaram gerações inteiras de mestres. Mas nem todas: o corpo principal da Catedral de Chartres subiu em uns 26 anos. Que segredo terão tido aqueles construtores?",
    "secreta1": "O Hamster Humano: os engenheiros romanos erguiam pedras enormes com o \"polyspastos\", um guindaste de madeira gigante cheio de polias! Girando um guincho, quatro homens levantavam cerca de 3 toneladas, segundo cálculos modernos. Mas o guincho podia ser trocado por uma enorme roda de madeira com trabalhadores caminhando lá dentro, como hamsters. A roda girava um eixo que enrolava a corda, e as polias multiplicavam a força deles: a carga podia dobrar para cerca de 6 toneladas, com metade da equipe! Por que será que uma roda maior dá mais força? (E quem eram esses 'hamsters'? As fontes antigas só dizem 'homens': podiam ser escravos ou trabalhadores pagos.)",
    "secreta2": "O Grande Salto do Ferro: até o século XVIII, quase todas as pontes da Europa eram de pedra ou de madeira. (Do outro lado do mundo, os chineses já penduravam pontes em correntes de ferro, como a de Luding, de 1706, e os incas teciam pontes de corda sobre os abismos dos Andes!) A Iron Bridge (Inglaterra, 1779) espantou o mundo como a primeira grande ponte de ferro fundido e abriu caminho para as pontes e os prédios de metal: primeiro veio quase um século de ferro e, só depois, a era do aço! (Mas atenção: os chineses já tinham fundido uma torre inteira de ferro em 1061...)",
    "dica": "💡 Nunca despreze os métodos antigos: a gravidade que puxava as pedras dos romanos é a mesma que puxa as suas vigas hoje. Os cientistas disparam lasers contra espelhos que os astronautas deixaram na Lua e medem a órbita dela com precisão de milímetros: a força da gravidade não mudou nem um trilionésimo por ano. Ela é a operária mais teimosa do universo!",
    "desafio": "Arraste a linha do tempo do ano 1 até 2026 e anote em que anos o Material Dominado muda. Repare: o concreto aparece com os romanos, some da lista por mais de mil anos e só volta no fim, já com ferro dentro. Por que o concreto sozinho não bastava para erguer um arranha-céu?",
    "fechamento": "Nós nos erguemos mais alto porque subimos nos tijolos assentados pelos nossos antepassados."
  },
  "0.6": {
    "title": "🌍 0.6 — O Mundo Real Espiando",
    "subtitle": "Quatro monumentos reais revelados pelos portais mágicos",
    "desc": "Através destes portais, o nosso reino medieval se conecta diretamente com o futuro. Observe como os conceitos que você estuda sustentam colossos de todas as eras: o Coliseu, de pedra, tijolo e concreto romano; a Torre Eiffel, de ferro; o Cristo Redentor, de concreto armado coberto de pedra-sabão; e a Golden Gate, de aço. Materiais diferentes, as mesmas leis!",
    "principal": "Portais ativos revelando a Torre Eiffel, Golden Gate, Cristo Redentor e o lendário Coliseu de Roma!",
    "secreta1": "O Coliseu Inundado? Dois historiadores romanos contam que a arena foi alagada para batalhas navais de mentirinha (as naumaquias). Só que um deles escreveu mais de cem anos depois, e o hipogeu, o labirinto de túneis construído logo em seguida debaixo da arena, deixou o alagamento quase impossível. Faça a conta: uma arena de uns 83 m por 48 m, com 1,5 m de água, daria uns 4,7 milhões de litros, quase duas piscinas olímpicas. Em 2007, um engenheiro calculou que um aqueduto encheria tudo em 2 a 5 horas. Possível no papel; provado, nunca! E por que um navio de guerra de verdade encalharia ali?",
    "secreta2": "O Laranja Contra a Neblina: a Marinha dos EUA queria a Golden Gate pintada com listras pretas e amarelas, para que os navios a vissem bem. Mas venceu o arquiteto Irving Morrow, com o \"Laranja Internacional\". Ele escolheu a cor porque a achou bonita com as colinas ao redor, o mar azul e a neblina cinza, e de quebra ela ajuda a ponte a ser vista nos dias de nevoeiro. Uma única cor resolveu beleza e segurança ao mesmo tempo: engenharia também é arte!",
    "dica": "💡 A boa engenharia resolve problemas geográficos e de segurança com soluções elegantes e funcionalidade.",
    "desafio": "Abra os 4 portais e leia cada fato. Para o enigma do Cristo Redentor, teste em casa: segure um livro com o braço esticado e depois junto ao peito. Qual posição cansa mais rápido? O que isso revela sobre os braços abertos do Cristo, com 28 m de ponta a ponta, num dia de ventania?",
    "fechamento": "O concreto armado do presente é herdeiro do concreto romano. Os romanos ergueram o Panteão, que ainda hoje é a maior cúpula de concreto sem armadura do mundo, mas nunca puseram ferro dentro do concreto. E o concreto puro aguenta muito bem ser esmagado, mas racha fácil quando é puxado. Só no século XIX alguém teve a ideia de esconder barras de ferro lá dentro, e aí nasceu a verdadeira pedra filosofal."
  },
  "0.7": {
    "title": "⚖️ 0.7 — O Empate Perfeito",
    "subtitle": "A eterna lição de que forças opostas criam a paz",
    "desc": "Como fazer com que as coisas fiquem quietas? Para que uma casa ou ponte permaneça em repouso absoluto, não basta que as forças de reação anulem todas as forças que a puxam para baixo ou a empurram de lado: os giros (momentos) também precisam se anular (ΣF = 0 e ΣM = 0). Senão, mesmo com as forças empatadas, ela pode tombar, como um livro em pé que você empurra pela ponta de cima.",
    "principal": "O Cristo Redentor tem 30 metros de altura, fora o pedestal, e seus braços abertos medem 28 metros de ponta a ponta, o comprimento de uma quadra oficial de basquete. O vento do Corcovado empurra a estátua e cria um momento que tenta tombá-la. Quem segura é o esqueleto de concreto armado escondido dentro dela, preso firme ao pedestal, e não um centro de massa 'perfeito'. Esse esqueleto foi projetado pelo engenheiro Heitor da Silva Costa, com cálculos atribuídos ao francês Albert Caquot. Na base, a estrutura reage com um momento igual e contrário ao do vento: é o empate perfeito, ΣM = 0! E os braços abertos funcionam como vigas em balanço gigantes. Desafio: por que braços tão compridos, presos só pelo 'ombro', não despencam?",
    "secreta1": "A Primeira Lei da Estrutura (o nome verdadeiro é Equilíbrio Estático, herdeiro da 1ª Lei de Newton): se você colocar uma carga de 10 toneladas sobre uma viga, as colunas de apoio precisam empurrar de volta para o céu essas 10 toneladas e mais o peso da própria viga. A soma de todas as forças precisa dar zero: ΣF = 0. As colunas são preguiçosas: empurram só o tanto que a carga pede, nem um grama a mais. E se empurrassem mais? O prédio levitaria! Para empurrar mais, é preciso um apoio que faz força de propósito. Foi assim que, entre 1850 e 1870, Chicago levantou prédios inteiros: centenas de homens giravam macacos de rosca ao mesmo tempo, e o Hotel Tremont subiu quase 2 metros com os hóspedes lá dentro! Mas toda coluna tem limite. Se a carga passar do que ela aguenta, ela se esmaga ou se entorta de lado (os engenheiros chamam isso de flambagem). Sem conseguir devolver o empurrão, deixa a viga despencar.",
    "secreta2": "A Força do Solo: As fundações não sustentam o edifício sozinhas. É a terra abaixo delas que deve ter força suficiente para suportar a pressão sem que as pedras afundem na areia.",
    "dica": "💡 No repouso de uma ponte reside o combate físico mais feroz que existe: o empate eterno entre as ações (as cargas que a empurram para baixo) e as reações dos apoios, que a empurram para cima com exatamente a mesma força.",
    "desafio": "O painel começa com Soma F: 2 kN. Use os botões L e R de Gravidade e de Colunas até aparecer Equilíbrio Perfeito. Depois tente deixar a Soma F em 0 kN com um lado mais pesado que a sua coluna: o que o painel avisa? Mesmo em equilíbrio, a viga continua sofrendo tensões por dentro. Então o que exatamente ficou zerado?",
    "fechamento": "Uma estrutura perfeita é aquela onde o conflito físico termina num silêncio absoluto."
  },
  "0.8": {
    "title": "🧩 0.8 — Tudo é Feito de Peças",
    "subtitle": "A decomposição dos colossos estruturais",
    "desc": "Quase tudo o que você vê no mundo — desde uma simples cabana até o arranha-céu mais alto — é o encaixe ordenado de peças mais simples. Quase todo edifício gigante é montado com muitas peças, mas existem exceções incríveis. O Templo Kailasa, na Índia, e as igrejas de Lalibela, na Etiópia, foram esculpidos de cima para baixo na rocha viva, como uma escultura do tamanho de um prédio. Ali, um golpe errado não tinha conserto: não dava para trocar a peça! Repare que até eles foram feitos peça por peça, só que ao contrário, tirando pedra em vez de colocar.",
    "principal": "Algumas pontes romanas em arco estão de pé há mais de 2.000 anos, como a Ponte Fabrício, em Roma, de 62 a.C.! O segredo dos arcos está nas pedras em forma de cunha (as aduelas), que se apertam umas contra as outras sob compressão. Em alguns arcos, como os da Pont du Gard, na França, os blocos foram encaixados sem nenhuma argamassa. Em muitas outras obras, os romanos usaram sua arma secreta: um concreto feito com cal e cinza de vulcão, tão resistente que dura até hoje.",
    "secreta1": "A Runa Central do Arco: A pedra localizada no topo do arco romano é chamada de \"Pedra de Fecho\" (ou aduela de fecho). Mas não se deixe enganar pela fama: num arco pronto, todas as aduelas passam a compressão de mão em mão até os pilares, e a pedra de fecho não trabalha sozinha. Tire qualquer outra pedra e o arco também desaba! O verdadeiro poder dela é ser a última a entrar: só quando ela se encaixa é que o arco passa a se sustentar sozinho e o cimbre, o molde de madeira que o segurava durante a obra, pode ser retirado.",
    "secreta2": "Modularidade Moderna: Muitas pontes modernas são montadas como Legos gigantes: as vigas são pré-fabricadas em fôrmas industriais de altíssima precisão e levadas ao local por guindastes titânicos. Outras crescem no próprio lugar, pedaço por pedaço, avançando em balanço a partir dos pilares sobre o vazio, sem nenhum escoramento tocando o chão!",
    "dica": "💡 Se você quer construir o impossível, divida o colosso em pequenas pedras que consiga carregar com as suas próprias mãos.",
    "desafio": "Monte as pedras do arco rúnico romano no simulador e coloque a Pedra de Fecho para travar o sistema!",
    "fechamento": "Separadas, as pedras caem; encaixadas sob a pressão certa, suportam o próprio mundo."
  },
  "0.9": {
    "title": "🔮 0.9 — A Bola de Cristal do Engenheiro",
    "subtitle": "Prever o estresse interno da matéria antes que ela quebre",
    "desc": "Como podemos garantir que uma viga suportará o peso sem estalar ou deformar? Os engenheiros usam equações de feitiçaria matemática para espiar o interior da matéria, sabendo exatamente onde ela sofrerá mais esforço.",
    "principal": "A engenharia moderna usa programas de simulação baseados no Método dos Elementos Finitos, que fatia a viga em milhares de pedacinhos e faz as contas de cada um, para pintar a tensão interna das vigas com cores brilhantes na tela.",
    "secreta1": "Gaudí e as Maquetes Invertidas: para projetar a igreja da Colônia Güell, o mestre Antoni Gaudí pendurou de cabeça para baixo uma enorme maquete de cordões, esticados por centenas de saquinhos de chumbinho (bolinhas de chumbo de caça)! Cada cordão puxado pelo peso desenhava sozinho a curva ideal de um arco. Por que de ponta-cabeça? Uma corda pendurada só pode ser puxada. Desvire a mesma forma e ela vira um arco de pedra que só é empurrado. Foi nesse laboratório que ele testou as colunas inclinadas que depois levou para a Sagrada Família.",
    "secreta2": "A Cor do Perigo: Nas simulações, as cores são uma régua que vai do azul (fundo da escala) ao vermelho (topo). No mapa mais usado, o de von Mises, o vermelho marca onde o material está sendo mais exigido e o azul onde está mais folgado, esteja ele esticado ou esmagado! Já no mapa 'com sinal', o vermelho costuma mostrar o material sendo esticado (Tração) e o azul o material sendo esmagado (Compressão). E atenção: vermelho não quer dizer 'vai estalar'. O computador pinta de vermelho o maior valor do modelo, mesmo que esteja longe de romper. Só comparando com a resistência do material dá para saber!",
    "dica": "💡 Um bom engenheiro consegue enxergar as linhas de força invisíveis cruzando a viga antes mesmo do material reclamar.",
    "desafio": "Mova o slider de força da viga e observe as cores: a parte de cima (ciano) é esmagada, a de baixo (vermelha) é esticada. Em casa, dobre uma borracha escolar com as mãos: de que lado aparecem as rugas e de que lado ela se abre? Onde ficaria a linha que nem encolhe nem estica?",
    "fechamento": "Cálculo não é para decorar, é o par de óculos mágicos que nos deixa ver o invisível."
  },
});

// ---------- 4. Julgamento do Reino: 3 perguntas ----------
missoesPorBloco.bloco0 = [
  {
    pergunta: "Para uma estrutura ficar parada (em equilíbrio), o que deve acontecer com a soma de todas as forças que atuam nela?",
    opcoes: ["Deve ser zero", "Deve ser igual ao peso do telhado", "Deve dobrar a cada segundo"],
    correta: 0,
  },
  {
    pergunta: "Num arco de pedra sem cimento, como os blocos se sustentam?",
    opcoes: ["Colados com argamassa forte", "Pelo encaixe sob compressão, empurrando uns aos outros", "Amarrados com cordas de fibra"],
    correta: 1,
  },
  {
    pergunta: "Num mapa de cores de uma simulação de elementos finitos em que esticar conta como positivo e espremer como negativo, que cor costuma marcar a tração (material sendo esticado)?",
    opcoes: ["Azul", "Verde", "Vermelho"],
    correta: 2,
  },
];

// ---------- 5. Julgamento Supremo: perguntas extras ----------
missoesBossPorBloco.bloco0 = [
  {
    pergunta: "A 'Bola de Cristal do Engenheiro' representa, na prática, qual ferramenta moderna?",
    opcoes: ["Um instrumento de medição de peso", "Simulações computacionais que preveem o comportamento da estrutura antes de ela ser construída", "Uma superstição sem uso real"],
    correta: 1,
  },
  {
    pergunta: "Qual destes é um exemplo do 'Mundo Real' da engenharia estrutural no dia a dia?",
    opcoes: ["Só pontes e arranha-céus gigantes", "Também elementos comuns, como estantes, playgrounds e passarelas de pedestres", "Apenas prédios tombados como patrimônio histórico"],
    correta: 1,
  },
];

// ---------- 6. Guardião do reino e as falas dele ----------
guardioesPorBloco.bloco0 = {
  nome: "Aldric, o Porteiro do Portal",
  emoji: "🗝️",
  falas: {
    saudacao: "Bem-vindo ao limiar, aprendiz! Todo castelo começa com uma porta — e toda sabedoria, com uma primeira runa. Escolhe uma e gira a chave.",
    emProgresso: "Sinto o Portal reconhecer teus passos. Cada runa lida é uma dobradiça a menos rangendo — segue em frente!",
    quaseLa: "Uma única runa te separa de atravessar o Portal por inteiro. Não deixes a porta entreaberta, aprendiz!",
    completo: "O Portal está escancarado e te saúda! Que os outros reinos ouçam teus passos, mestre das primeiras pedras.",
  },
};
