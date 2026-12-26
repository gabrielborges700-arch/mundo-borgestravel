/**
 * REINO 6 — 🏰 A Grande Aliança Estrutural (bloco6)
 * O Clímax do Engenheiro Arcano
 *
 * Tudo deste reino num lugar só, nesta ordem:
 *  1. o quadro do mapa e a lista das runas  (reinosDados)
 *  2. o brasão                               (brasoesPorBloco)
 *  3. o texto completo de cada runa (6 runas: 6.1 a 6.6)  (dadosEspecificosCards)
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
  "id": "bloco6",
  "num": 6,
  "title": "🏰 Bloco 6 — A Grande Aliança Estrutural",
  "subtitle": "O Clímax do Engenheiro Arcano",
  "hex": "#ab47bc",
  "subtemas": [
    {
      "id": "6.1",
      "title": "⚔️ 6.1 — A Batalha Final"
    },
    {
      "id": "6.2",
      "title": "🤝 6.2 — O Selo dos Dois Reinos"
    },
    {
      "id": "6.3",
      "title": "🎓 6.3 — O Diploma do Engenheiro Mágico"
    },
    {
      "id": "6.4",
      "title": "🏙️ 6.4 — A Cidade Completa"
    },
    {
      "id": "6.5",
      "title": "🧠 6.5 — O Desafio do Mestre"
    },
    {
      "id": "6.6",
      "title": "🌟 6.6 — O Salão da Fama"
    }
  ]
});

// ---------- 2. Brasão ----------
brasoesPorBloco[6] = {
  "campo": "#4a1d80",
  "campoEscuro": "#25103f",
  "borda": "#ab47bc",
  "carga": "espadas",
  "lema": "UNITAS AETERNA"
};

// ---------- 3. Texto completo de cada runa ----------
Object.assign(dadosEspecificosCards, {
  "6.1": {
    "title": "⚔️ 6.1 — A Batalha Final",
    "subtitle": "O teste de esforço derradeiro das nossas metrópoles",
    "desc": "Músculos (Materiais) e Esqueletos (Análise) se unem no combate contra os cinco super-vilões mecânicos sob uma tempestade simulada.",
    "principal": "A boa engenharia é a conciliação perfeita entre a espessura do pilar, a resistência do concreto e o percurso dos vetores de força!",
    "secreta1": "A Queda das Catedrais: Numa noite de novembro de 1284, parte da abóbada da catedral de Beauvais desabou. Era a abóbada gótica mais alta já construída, com cerca de 48 m. Até hoje os engenheiros discutem o porquê. Uns culpam uma tempestade que torceu e quebrou os arcobotantes. Outros culpam pilares finos demais, que foram se entortando devagar sob o peso. Uma pista para você investigar: na reconstrução, os mestres dobraram o número de pilares do coro para encurtar os vãos. O que isso sugere sobre a causa?",
    "secreta2": "O Pêndulo de Taipé: Bem no alto da torre Taipei 101, mas não na ponta, entre os andares 87 e 92, fica pendurada uma esfera dourada de aço de 660 toneladas. Quando o vento de um tufão empurra o prédio para um lado, ela balança para o lado contrário e corta o balanço da torre em até cerca de 40%. Em 2015, no tufão Soudelor, ela chegou a se deslocar 1 metro! Nos terremotos ela também ajuda um pouco, mas o grande escudo contra os tremores é outro: o esqueleto gigante de megapilares e treliças da própria torre.",
    "dica": "💡 Na fusão dos dois reinos, lembre-se: a forma do esqueleto deve amparar o limite elástico do seu músculo molecular.",
    "desafio": "Apoie um caderno leve sobre 4 tubos de papel enrolado, um em cada canto, e tire um deles: o que acontece? Agora arrume tubos extras para poder tirar QUALQUER tubo sem o caderno tombar, usando o menor número de tubos que conseguir. Quantos você usou e onde ficaram, e por que um pilar que parece sobrando pode salvar a estrutura?",
    "fechamento": "Na aliança das partes ergue-se o colosso que nenhuma força vergará."
  },
  "6.2": {
    "title": "🤝 6.2 — O Selo dos Dois Reinos",
    "subtitle": "A chancela oficial da estabilidade e resistência",
    "desc": "O seu selo de Engenheiro Mágico gravado na pedra atesta a segurança do projeto. Assinar a obra é um pacto de honra e integridade.",
    "principal": "A assinatura de um engenheiro habilitado nos planos oficiais é um juramento com força de lei. No Brasil, ela fica registrada numa ART, a Anotação de Responsabilidade Técnica, no CREA. Mas atenção: ninguém carrega sozinho o prédio inteiro! Quem projeta responde pelo projeto, e quem constrói assina outra ART e responde pela obra. Cada guardião jura pela sua parte das vidas que vão morar ali.",
    "secreta1": "A Lenda do Construtor Romano: Conta uma lenda famosa que, na Roma Antiga, o construtor precisava ficar debaixo do arco quando tiravam o cimbre, a armação de madeira que segura o arco enquanto ele é construído. Mas os historiadores nunca acharam essa regra em nenhum texto antigo: a versão escrita mais antiga que se conhece é de um fórum da internet de 2004! Já esta lei existiu de verdade: há mais de 3.700 anos, o Código de Hamurabi, da Babilônia, mandava executar o construtor cuja casa desabasse e matasse o dono.",
    "secreta2": "Chancelas de Chumbo: No Império Bizantino, cartas e documentos oficiais eram fechados com selos de chumbo (às vezes de cera, ou até de ouro) para provar quem os tinha enviado. Muito antes, os romanos já gravavam nos próprios canos de chumbo o nome do imperador, do dono ou do fabricante. Assim dava para saber de quem era cada cano e flagrar quem fazia ligações clandestinas para roubar água!",
    "dica": "💡 Antes de o concreto engolir o aço para sempre, o engenheiro responsável pela obra confere cada barra da armadura com o projeto: a bitola, a quantidade, o espaçamento e a posição. Depois da concretagem, nenhum olho consegue enxergar um erro escondido lá dentro!",
    "desafio": "Antes de assinar a ART, teste o limite: arraste o controle Segurança para a esquerda até aparecer o aviso de perigo. Qual é o menor valor que ainda passa sem aviso? Você assinaria a obra exatamente nesse número, sabendo que responde pelas vidas lá dentro, e por quê?",
    "fechamento": "A palavra gravada do mestre dá estabilidade ao reino dos homens."
  },
  "6.3": {
    "title": "🎓 6.3 — O Diploma do Engenheiro Mágico",
    "subtitle": "A sagração oficial do aprendiz a mestre arquiteto",
    "desc": "Receber o diploma de mestre é o reconhecimento de que você domina a matemática celeste e os segredos profundos da física dos sólidos.",
    "principal": "A primeira escola formal de Engenharia Civil do mundo (École des Ponts et Chaussées) foi fundada em Paris no ano de 1747!",
    "secreta1": "O Anel de Ferro de Ritual: No Canadá, quem termina engenharia pode receber, num ritual, um anel simples (os primeiros eram de ferro; hoje a maioria é de aço inoxidável) para lembrar a responsabilidade. Diz a lenda que os anéis foram forjados com o metal da Ponte de Quebec, que desabou em 1907 por erros de projeto e de cálculo. Mas é só lenda: os primeiros foram martelados à mão por veteranos da Primeira Guerra num hospital militar de Toronto!",
    "secreta2": "A Academia Real: Muito antes de D. Pedro II, em 1792, o Rio de Janeiro já tinha a Real Academia de Artilharia, Fortificação e Desenho. Ali se formavam engenheiros militares e também civis, com aulas de pontes, canais, estradas e hidráulica, e dela descendem o IME e a Escola Politécnica da UFRJ! Por aqui ela é chamada de primeira escola de engenharia das Américas, mas o México abriu seu Real Seminário de Mineração em janeiro daquele mesmo ano. Quem chegou primeiro? Depende do que você conta como 'escola de engenharia'...",
    "dica": "💡 O diploma abre as portas do reino, mas é a sua humildade e atenção no canteiro de obras diário que transformará você num verdadeiro mestre.",
    "desafio": "Prenda um elástico de cabelo, sem apertar, no dedo mínimo da mão com que você escreve e desenhe uma ponte: onde ele encosta? Engenheiros canadenses usam o Anel de Ferro nesse mesmo dedo. Por que um lembrete que raspa no papel a cada traço pode funcionar melhor do que um diploma pendurado na parede?",
    "fechamento": "A fundação do saber é o diploma; a sua catedral se ergue todos os dias."
  },
  "6.4": {
    "title": "🏙️ 6.4 — A Cidade Completa",
    "subtitle": "Cidades inteligentes, infraestruturas e vias elevadas",
    "desc": "Nenhum edifício vive sozinho. Ruas, pontes, redes de água e saneamento trabalham juntas para manter o grande reino habitável e saudável.",
    "principal": "Uma metrópole funcional é uma criatura viva, onde os viadutos são as artérias e os canos de água são os tendões de abastecimento!",
    "secreta1": "A Higiene de Pompeia: A cidade romana de Pompeia tinha pedras elevadas no meio das ruas, como faixas de pedestre, para que as pessoas atravessassem sem tocar na água suja, e canos de chumbo sob as calçadas.",
    "secreta2": "Metrópoles Flutuantes: Existem planos contemporâneos para criar bairros modulares flutuantes ancorados que sobem e descem conforme a maré dos oceanos, adaptando-se às mudanças do clima.",
    "dica": "💡 Projete as estruturas pensando sempre em como as redes de energia, água e tráfego vão se conectar sem danificar as vigas de suporte.",
    "desafio": "Leve água a um prédio de 10 andares usando só a altura do reservatório. Agora tente 18 andares sem ligar a bomba: o que acontece com os canos da rua? Em 2007, leitores de uma revista médica britânica elegeram a água limpa e a coleta de esgoto o maior avanço da medicina desde 1840. Se a energia da cidade acabar hoje, quem fica sem água primeiro, e o que você deixaria pronto para esse dia?",
    "fechamento": "A grande cidade é o mosaico harmonioso onde as pedras individuais se amparam mutuamente."
  },
  "6.5": {
    "title": "🧠 6.5 — O Desafio do Mestre",
    "subtitle": "Resolver imprevistos complexos no canteiro de obras",
    "desc": "A teoria é limpa, mas a lama da obra traz surpresas. O verdadeiro engenheiro se destaca quando resolve crises inesperadas na fundação.",
    "principal": "Quando algo dá errado no meio da obra, nem sempre dá tempo de refazer o projeto inteiro: o engenheiro precisa achar uma solução segura e rápida usando os princípios da física, como o equilíbrio, o caminho das forças e a resistência dos materiais. Improvisar com ciência é bem diferente de improvisar no chute! E quem conhece a obra de perto, como o mestre de obras, costuma ser o melhor parceiro nessa hora.",
    "secreta1": "Desencalhar com a Lua: Em março de 2021, o gigantesco porta-contêineres Ever Given, com 400 metros de comprimento, ficou atravessado no Canal de Suez, com a proa cravada no barranco. Durante seis dias, os engenheiros dragaram cerca de 30 mil metros cúbicos de areia e argila e puxaram o navio com mais de uma dezena de rebocadores. E tinham um aliado no céu: a lua cheia trouxe uma maré de sizígia, capaz de subir a água do canal até uns 45 centímetros a mais. Com tudo isso junto, no dia 29 de março o gigante finalmente flutuou. Pense: como a Lua, a 384 mil km daqui, consegue ajudar a mover um navio de mais de 200 mil toneladas?",
    "secreta2": "Congelar a Terra: escavar um túnel em areia encharcada é pedir para tudo desmoronar. Debaixo de Londres (até sob o rio Tâmisa!), os engenheiros cravam canos no solo e fazem circular por eles salmoura a mais de 30 graus abaixo de zero. Em emergências, usam nitrogênio líquido, a 196 graus abaixo de zero, sempre dentro dos canos: ele nunca é injetado direto na terra. A água entre os grãos vira gelo e 'cola' a areia como rocha, até o revestimento de concreto do túnel endurecer. E repare: o concreto não 'seca'. Ele endurece numa reação química com a água!",
    "dica": "💡 Se o solo ceder de surpresa na sua obra, suspenda as cargas secundárias e reforce a base com estacas de injeção de concreto sob pressão.",
    "desafio": "Imprevisto: a torre já está de pé e o solo de argila mole cedeu. Com 40 moedas no cofre, deixe-a firme. Primeiro tente só alargar a sapata e veja o preço; depois experimente as estacas. Por que elas resolvem gastando menos? Troque para a areia firme e diga quando a estaca vira desperdício. O que você mandaria fazer no terreno antes de levantar a próxima torre?",
    "fechamento": "O obstáculo inesperado é a bigorna onde se forja a verdadeira perícia."
  },
  "6.6": {
    "title": "🌟 6.6 — O Salão da Fama",
    "subtitle": "Os gigantes da história da mecânica e da construção",
    "desc": "Preste homenagem aos heróis do passado que rasgaram os céus com as suas estruturas, legando as equações matemáticas que amparam o nosso presente.",
    "principal": "O salão da fama guarda os nomes e as fórmulas dos colossos que provaram que o intelecto humano molda a força bruta da matéria!",
    "secreta1": "A Mulher que Ergueu o Brooklyn: Quando o engenheiro-chefe Washington Roebling, seu marido, ficou de cama por causa da 'doença dos caixões', Emily Roebling virou os olhos, os ouvidos e a voz dele na obra da Ponte do Brooklyn por cerca de 11 anos (1872–1883). Ela nunca teve título oficial, mas levava as ordens dele aos engenheiros, negociava com fornecedores e políticos e estudou a fundo resistência dos materiais e a matemática dos cabos de suspensão, até as curvas catenárias! Ela entendia tanto do assunto que correu o boato de que a verdadeira engenheira-chefe era ela. E, quando a ponte foi inaugurada, foi a primeira pessoa a atravessá-la.",
    "secreta2": "Fornalha de Pedra Artificial: O nome 'cimento Portland' nasceu em 1824, na patente do pedreiro inglês Joseph Aspdin, que queimava calcário e argila em fornos para fabricar uma 'pedra artificial'. Mas o cimento Portland moderno só surgiu por volta de 1842, quando o filho dele, William Aspdin, passou a queimar a mistura num fogo muito mais quente (acima de 1.300 °C), até ela virar o 'clínquer'. Já a história de que Joseph cozinhava tudo no fogão de casa é lenda: nenhum documento da época confirma isso, e um fogão de cozinha nem chegaria perto desse calor!",
    "dica": "💡 Estude as pontes do engenheiro suíço Robert Maillart. Na Salginatobel (1930), o arco de concreto armado é mais fino no topo e nas bases e só engrossa onde os esforços são maiores. Na Schwandbach (1933), o arco tem apenas 20 cm de espessura, e quem impede que ele se dobre é o tabuleiro rígido apoiado sobre ele! Descubra como seguir o caminho das forças economiza material e transforma uma ponte em arte.",
    "desafio": "Pendure um colar pelas pontas na frente de uma folha presa à parede, copie a curva e vire a folha de cabeça para baixo. Em 1675, Robert Hooke escondeu numa charada de letras embaralhadas, em latim, que essa é a forma ideal de um arco. Por que uma curva que só puxa, quando invertida, vira um arco que só empurra?",
    "fechamento": "Caminhamos sobre a terra com segurança porque subimos nos ombros dos colossos do passado."
  }
});

// ---------- 4. Julgamento do Reino: 3 perguntas ----------
missoesPorBloco.bloco6 = [
  {
    pergunta: "Qual é o papel do carimbo/selo de um engenheiro num projeto oficial?",
    opcoes: ["É só uma decoração no papel", "Assume a responsabilidade jurídica e moral pela segurança da estrutura", "Serve apenas para identificar o escritório"],
    correta: 1,
  },
  {
    pergunta: "O que tornou os sistemas hiperestáticos (como a malha de aço das antigas Torres Gêmeas) importantes em situações extremas?",
    opcoes: ["Eles tornam o edifício mais barato", "Distribuem a carga por caminhos alternativos, ganhando tempo crucial em caso de dano", "Não têm nenhuma vantagem prática"],
    correta: 1,
  },
  {
    pergunta: "Por que uma cidade funcional é comparada a um organismo vivo?",
    opcoes: ["Porque tem batimento cardíaco literal", "Porque suas redes (vias, água, energia) trabalham interligadas, como órgãos que dependem uns dos outros", "É só uma metáfora sem relação com engenharia real"],
    correta: 1,
  },
];

// ---------- 5. Julgamento Supremo: perguntas extras ----------
missoesBossPorBloco.bloco6 = [
  {
    pergunta: "Numa estrutura em equilíbrio, o que precisa acontecer entre as forças internas (tensões) e as cargas externas?",
    opcoes: ["A estrutura sempre perde essa disputa e cede aos poucos, sem remédio", "As forças internas equilibram as cargas, e o material aguenta isso com folga", "Esse equilíbrio só aparece durante terremotos e ventanias fortes"],
    correta: 1,
  },
  {
    pergunta: "Por que a integração entre diferentes sistemas estruturais (fundações, vigas, colunas, lajes) é chamada de 'Grande Aliança'?",
    opcoes: ["Porque cada sistema funciona isolado, sem depender dos outros", "Porque cada parte depende das outras pra formar um conjunto seguro e funcional, como aliados numa mesma missão", "É apenas um nome decorativo, sem significado técnico"],
    correta: 1,
  },
];

// ---------- 6. Guardião do reino e as falas dele ----------
guardioesPorBloco.bloco6 = {
  nome: "Concórdia, a Rainha da Aliança",
  emoji: "👑",
  falas: {
    saudacao: "Aproxima-te do trono, aprendiz. Aqui os reinos deixam de ser sete e tornam-se UM. A Grande Aliança te aguarda — sela a primeira runa.",
    emProgresso: "Vejo os reinos se unindo no teu entendimento. Fundação fala com coluna, coluna com viga — e tu começas a ouvir a conversa.",
    quaseLa: "Um selo final te separa de unir todos os reinos sob uma só bandeira. A Aliança sussurra teu nome, aprendiz!",
    completo: "A Grande Aliança está selada! Ergue a cabeça, pois não és mais aprendiz diante deste trono — és um construtor de reinos.",
  },
};
