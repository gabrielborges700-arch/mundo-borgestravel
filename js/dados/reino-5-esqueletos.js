/**
 * REINO 5 — 🦴 Reino dos Esqueletos (bloco5)
 * Análise Estrutural e o Equilíbrio Estático
 *
 * Tudo deste reino num lugar só, nesta ordem:
 *  1. o quadro do mapa e a lista das runas  (reinosDados)
 *  2. o brasão                               (brasoesPorBloco)
 *  3. o texto completo de cada runa (6 runas: 5.1 a 5.6)  (dadosEspecificosCards)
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
  "id": "bloco5",
  "num": 5,
  "title": "🦴 Bloco 5 — Reino dos Esqueletos",
  "subtitle": "Análise Estrutural e o Equilíbrio Estático",
  "hex": "#00e5ff",
  "subtemas": [
    {
      "id": "5.1",
      "title": "⚖️ 5.1 — A Regra da Estátua (Equilíbrio)"
    },
    {
      "id": "5.2",
      "title": "💨 5.2 — Os Inimigos (Forças)"
    },
    {
      "id": "5.3",
      "title": "👟 5.3 — Os Pés no Chão (Apoios)"
    },
    {
      "id": "5.4",
      "title": "🌉 5.4 — Vãos e Vigas"
    },
    {
      "id": "5.5",
      "title": "🎒 5.5 — Cargas Vivas vs Cargas Mortas"
    },
    {
      "id": "5.6",
      "title": "🦴 5.6 — Osso Extra de Segurança"
    }
  ]
});

// ---------- 2. Brasão ----------
brasoesPorBloco[5] = {
  "campo": "#14532d",
  "campoEscuro": "#062112",
  "borda": "#00e5ff",
  "carga": "olho",
  "lema": "RATIO REGIT"
};

// ---------- 3. Texto completo de cada runa ----------
Object.assign(dadosEspecificosCards, {
  "5.1": {
    "title": "⚖️ 5.1 — A Regra da Estátua (Equilíbrio)",
    "subtitle": "Soma de forças e momentos igual a zero",
    "desc": "A primeira regra de ouro da engenharia civil é que a estrutura deve ficar parada! Nenhum movimento horizontal, vertical ou rotação é permitido.",
    "principal": "Um guindaste de torre tem um contrapeso na traseira. Mas pense neste enigma: a carga muda a cada içamento e o carrinho corre para a frente e para trás na lança... como um contrapeso FIXO poderia anular EXATAMENTE o momento da carga? Não pode! Ele é escolhido como um meio-termo: sem carga, o guindaste tende a girar para trás; com carga, para a frente. O momento que sobra desce pela torre até uma fundação pesada. Por isso todo guindaste tem uma tabela de carga (quanto mais perto da ponta, menos peso ele pode erguer) e um limitador de momento, que trava o içamento perto do limite. Se alguém passar do limite, o equilíbrio falha e o guindaste pode tombar!",
    "secreta1": "O Centro de Massa Sagrado: A Torre de Pisa se inclina assustadoramente, mas não cai porque o seu vetor de peso total ainda chega ao chão dentro do perímetro de suporte da sua base.",
    "secreta2": "Boneco Teimoso: Brinquedos que se levantam sozinhos usam uma base semiesférica superpesada que coloca o centro de gravidade no ponto mais baixo possível, forçando o equilíbrio.",
    "dica": "💡 Para equilibrar momentos, não basta comparar as forças: compare força × distância até o apoio, dos dois lados. Uma força pequena bem longe pode equilibrar uma força grande bem pertinho. É assim que uma criança consegue equilibrar um adulto na gangorra. Adivinhe quem tem de sentar mais longe do meio?",
    "desafio": "Equilibre uma régua de 30 cm pelo meio, sobre um lápis. Ponha 2 moedas empilhadas a 5 cm do centro e ache onde 1 moeda igual, do outro lado, deixa tudo parado; depois leve as 2 moedas para 10 cm e tente de novo. O que aconteceu, e o que isso revela sobre a tabela de carga de um guindaste?",
    "fechamento": "A imobilidade é o estado de paz mecânica que anula o peso do mundo."
  },
  "5.2": {
    "title": "💨 5.2 — Os Inimigos (Forças)",
    "subtitle": "Mapeamento de cargas móveis, ventos e terremotos",
    "desc": "Quem tenta derrubar o nosso castelo? Mapear as cargas móveis e as forças da natureza é o passo inicial de qualquer dimensionamento.",
    "principal": "Pontes urbanas precisam suportar não apenas o peso próprio das suas vigas, mas também os caminhões que passam por cima. Milhares ao mesmo tempo nem caberiam! Por isso a norma brasileira imagina um caminhão-tipo de 45 toneladas, cercado de carga espalhada pela pista, coloca tudo na pior posição possível e ainda multiplica por um 'coeficiente de impacto', porque veículo em movimento sacode a ponte. E não acaba aí: ao longo de décadas passam por ela milhões de caminhões, e cada passagem cansa um pouquinho o aço e o concreto. Os engenheiros chamam isso de fadiga.",
    "secreta1": "O Peso da Neve Alquímica: Em climas frios, os mestres-construtores calculam quanto pesa a neve que pode se juntar no telhado. Quanto mais inclinado ele é, mais fácil a neve escorrega, e menos peso as vigas precisam aguentar. Acima de uns 60°, os livros de regras nem contam mais a neve! Mas nem todo telhado de montanha é pontudo: muitos chalés dos Alpes têm telhados largos e pouco inclinados, de propósito, para a neve ficar em cima como um cobertor que guarda o calor da casa. Aí as vigas precisam ser bem mais fortes. E cuidado: neve que escorrega toda de uma vez cai como uma avalanche em miniatura em cima de quem passa embaixo!",
    "secreta2": "Liquefação do Solo: Durante terremotos fortes, um chão de areia encharcada pode perder a firmeza de repente e passar a se comportar como um líquido grosso. Em Niigata, no Japão, em 1964, prédios de apartamentos de 4 andares afundaram e tombaram de lado. Um deles ficou quase deitado, inclinado uns 80°! E mesmo assim, em alguns prédios, nem as janelas quebraram. O prédio aguentou firme. Quem traiu foi o chão.",
    "dica": "💡 Cargas permanentes (as 'cargas mortas') ficam lá para sempre: o peso próprio da estrutura, das paredes e dos pisos. Cargas variáveis vêm e vão: as cargas de uso, ou 'cargas vivas' (pessoas, móveis), e as forças da natureza, como o vento, que têm regras de cálculo próprias. Mapeie todas com rigor e descubra qual combinação delas é a mais traiçoeira!",
    "desafio": "Com o vão do painel em 6 m, preveja antes de testar: que carga P, parada bem no meio da ponte, leva o momento a 60 kN·m? Depois pense nos outros inimigos: o vento, que empurra a ponte de lado, e a neve, espalhada por ela toda, caberiam nesse controle? Por quê?",
    "fechamento": "Enxergar o inimigo invisível é a primeira virtude do bom construtor."
  },
  "5.3": {
    "title": "👟 5.3 — Os Pés no Chão (Apoios)",
    "subtitle": "Apoios articulados, roletes e o engaste perfeito",
    "desc": "Como a nossa viga toca as colunas? A forma como amarramos as extremidades determina como o esqueleto do prédio descarrega as tensões.",
    "principal": "Um engaste perfeito bloqueia todos os movimentos e rotações (como um poste de iluminação profundamente engastado no concreto da calçada)!",
    "secreta1": "Pontes sobre Patins: Grandes viadutos de rodovia se apoiam em blocos de borracha grossa (neoprene) para permitir que a ponte se dilate com o sol do verão sem rachar os pilares.",
    "secreta2": "Isolamento Sísmico: Muitos prédios modernos no Japão, até alguns bem altos, não ficam presos direto ao chão. Eles se apoiam em grandes almofadas feitas de camadas de borracha e aço, algumas com um miolo de chumbo, e em amortecedores a óleo. Quando a terra treme, o chão se mexe rápido embaixo, e o prédio balança devagar em cima, como um barco numa onda lenta.",
    "dica": "💡 Apoios articulados deixam a viga girar ligeiramente, reduzindo as tensões internas nos pilares de sustentação.",
    "desafio": "Apoie uma régua de plástico entre duas pilhas de livros, só encostada, e aperte o meio com o dedo, de olho nas pontas. Depois prenda as pontas com livros pesados por cima e aperte com a mesma força. Em qual caso ela verga menos, e o que exatamente os livros de cima impediram as pontas de fazer?",
    "fechamento": "A flexibilidade do pé garante a estabilidade do topo."
  },
  "5.4": {
    "title": "🌉 5.4 — Vãos e Vigas",
    "subtitle": "A distância horizontal e a deflexão central",
    "desc": "Quanto maior o espaço entre duas colunas, mais a viga central vai vergar com o peso. Aprenda a controlar a deflexão geométrica.",
    "principal": "O momento fletor no meio de uma viga apoiada nas duas pontas, carregada por igual ao longo do comprimento (como um piso cheio de gente, ou o próprio peso da viga), cresce com o QUADRADO do vão: dobre a distância entre os apoios e o momento fica 4 vezes maior! (M = q·L²/8). Agora pense: e se o peso for um só, bem no meio? Aí, dobrando o vão, o momento só dobra (M = P·L/4). Por que será?",
    "secreta1": "O Recorde do Vão Suspenso: A ponte de Çanakkale na Turquia possui o maior vão livre central do planeta, sustentando mais de 2 quilômetros de estrada sem pilares de apoio na água!",
    "secreta2": "O Perfil em I: Quando uma viga se curva para baixo, o topo é esmagado (compressão) e a base é esticada (tração). Essas tensões são máximas nas bordas e vão diminuindo até zero bem no meio da altura, na chamada linha neutra. Por isso o aço se concentra nas mesas de cima e de baixo, e o miolo fica fino. Mas fino não quer dizer inútil: a alma mantém as mesas afastadas e aguenta quase todo o cisalhamento. Tire a alma e a viga vira duas tiras soltas, muito mais fracas!",
    "dica": "💡 Se você dobrar a distância entre os pilares de suporte, a deflexão (barriga) no centro da viga aumenta 16 vezes!",
    "desafio": "Com a viga de 50 cm de altura, anote a barriga num vão de 6 m. Antes de arrastar para 12 m, preveja quanto ela vai crescer (a dica desta runa ajuda) e confira. Agora ache a menor altura de viga que deixa os 12 m dentro do limite. Se você pudesse escolher, o que faria no lugar de engrossar a viga, e o que isso atrapalharia embaixo da ponte?",
    "fechamento": "Estender caminhos sobre o vazio é triunfar sobre a gravidade."
  },
  "5.5": {
    "title": "🎒 5.5 — Cargas Vivas vs Cargas Mortas",
    "subtitle": "O peso do próprio corpo contra a carga da vida útil",
    "desc": "O esqueleto estrutural precisa carregar duas coisas: o peso dos seus próprios materiais pesados e a carga mutável das pessoas que o habitam.",
    "principal": "Numa grande catedral de pedra, quase toda a carga que as fundações suportam vem do peso das próprias pedras! Lote a catedral de gente, coloque todos os bancos e ainda junte neve no telhado: tudo isso é quase nada perto das paredes, dos pilares e das abóbadas. O maior desafio de quem construía uma catedral era fazer ela aguentar... ela mesma.",
    "secreta1": "O Peso da Sabedoria: Engenheiros de bibliotecas públicas usam fatores de carga viva especiais porque o papel prensado de milhares de livros guardados pesa muito mais do que mobiliário comum.",
    "secreta2": "A Ressonância de Multidões: Quando milhares de pessoas pulam no mesmo ritmo num show, criam impactos repetidos que podem fazer uma bancada de estádio balançar de um jeito assustador. E, se a estrutura tiver um ponto fraco, ela pode até ceder: em 2021, no estádio Goffert, na Holanda, um pedaço de arquibancada desabou enquanto torcedores pulavam comemorando um gol. Por sorte, ninguém se feriu, e a investigação achou um erro de cálculo no projeto. Por isso os engenheiros calculam o 'ritmo natural' de cada bancada, para que ele fique bem longe do ritmo dos pulos.",
    "dica": "💡 Para aliviar o esqueleto, tente usar divisórias de parede leves (como gesso acartonado) no interior do seu edifício.",
    "desafio": "Ponha a mesma multidão na ponte de pedra e na passarela de aço e compare as duas barras: em qual delas a gente pesa mais na conta? Ache uma ponte em que o povo pesa mais do que ela própria. Depois mande todo mundo pular junto e responda: em qual das quatro você faria um show, e qual você acha que vai sentir mais os pulos?",
    "fechamento": "O esqueleto ergue a matéria própria para poder acolher com segurança o sopro da vida."
  },
  "5.6": {
    "title": "🦴 5.6 — Osso Extra de Segurança",
    "subtitle": "Redundância hiperestática contra colapsos repentinos",
    "desc": "O que acontece se uma coluna falhar na batalha? Um bom esqueleto tem caminhos alternativos para as forças fugirem sem que o prédio caia.",
    "principal": "Sistemas hiperestáticos têm redundância: existem mais caminhos para as forças do que o mínimo necessário. Se um apoio for destruído, as forças procuram outro caminho pelos vizinhos. Mas só há salvação se esses vizinhos tiverem força de sobra para aguentar a carga extra! Por isso, em prédios importantes, o engenheiro testa no projeto o cenário: 'e se esta coluna sumir de repente?'",
    "secreta1": "O Exemplo das Torres Gêmeas: No terrível ataque de 2001, as torres não caíram na hora porque sua estrutura era hiperestática, cheia de caminhos alternativos para a carga. As colunas da fachada eram unidas por chapas de aço e, junto com os pisos e uma grande treliça no topo, essa trama desviou o peso das colunas destruídas para as que continuaram inteiras. A Torre Sul resistiu 56 minutos e a Torre Norte, 102. Foi o fogo, amolecendo o aço, que acabou derrubando as duas.",
    "secreta2": "O Perigo Isostático: Uma viga simplesmente apoiada não tem nenhum apoio sobrando: cada um é indispensável. Se você quebrar uma única coluna de apoio, as forças não têm outro caminho, e a viga despenca sem aviso. Quanto tempo ela leva? Para cair só 1 metro, um objeto leva quase meio segundo. Parece pouco, mas é tempo de sobra para a física agir e curto demais para alguém sair correndo de baixo dela!",
    "dica": "💡 Crie sempre ligações hiperestáticas em vigas contínuas; isso dá segurança e margem de tempo crucial em caso de acidente.",
    "desafio": "Faça uma ponte com uma régua sobre três pilhas de livros, com uma borracha no meio de cada vão, e puxe devagar a pilha do meio: a ponte caiu ou só vergou? Repita com só duas pilhas e tire uma. Qual ponte tinha um osso extra, e o que a régua precisou ter de sobra para vencer, de repente, o dobro do vão?",
    "fechamento": "Vários caminhos para as forças garantem o repouso do esqueleto rúnico."
  },
});

// ---------- 4. Julgamento do Reino: 3 perguntas ----------
missoesPorBloco.bloco5 = [
  {
    pergunta: "O que são 'cargas mortas' numa estrutura?",
    opcoes: ["Cargas temporárias, como pessoas e móveis", "O peso permanente da própria estrutura (paredes, vigas, telhado)", "Cargas que já causaram um colapso"],
    correta: 1,
  },
  {
    pergunta: "Por que sistemas hiperestáticos (com caminhos alternativos de força) costumam resistir melhor à quebra de uma peça do que sistemas isostáticos simples?",
    opcoes: ["Não resistem melhor: se uma peça quebra, tudo cai do mesmo jeito", "Se um elemento falhar, os vizinhos podem absorver a carga, evitando o colapso imediato", "Porque são feitos de um material mais forte"],
    correta: 1,
  },
  {
    pergunta: "Se você dobrar o vão entre dois apoios de uma viga sob a mesma carga distribuída, o que acontece com a deflexão no centro?",
    opcoes: ["Diminui pela metade", "Aumenta 16 vezes", "Permanece exatamente igual"],
    correta: 1,
  },
];

// ---------- 5. Julgamento Supremo: perguntas extras ----------
missoesBossPorBloco.bloco5 = [
  {
    pergunta: "Qual é a diferença entre um apoio fixo e um apoio móvel (tipo rolete) numa estrutura?",
    opcoes: ["Não existe diferença prática", "O apoio fixo restringe mais direções de movimento, enquanto o móvel permite deslocamento numa direção, absorvendo dilatação térmica, por exemplo", "O apoio móvel não suporta nenhuma carga"],
    correta: 1,
  },
  {
    pergunta: "O que são 'cargas vivas' numa estrutura?",
    opcoes: ["O peso permanente da própria estrutura", "Cargas variáveis e temporárias, como pessoas, móveis e veículos", "Cargas que já causaram um colapso"],
    correta: 1,
  },
];

// ---------- 6. Guardião do reino e as falas dele ----------
guardioesPorBloco.bloco5 = {
  nome: "Ossaldo, o Arquiteto dos Esqueletos",
  emoji: "🦴",
  falas: {
    saudacao: "Shhh... escuta o esqueleto do edifício rangendo suas histórias. Cada osso no lugar certo, e o corpo fica de pé sozinho. Abre a primeira runa, sem medo.",
    emProgresso: "Vértebra por vértebra, montas o esqueleto do teu saber. Estrutura boa é como espinha reta: ninguém nota, até faltar.",
    quaseLa: "Falta um osso no teu esqueleto de conhecimento — e esqueleto sem um osso conta história pela metade. Completa-o!",
    completo: "O esqueleto está inteiro e dança sem cair! Tu enxergas agora o que se esconde atrás das paredes — e sabes que, às vezes, a própria parede é o herói estrutural.",
  },
};
