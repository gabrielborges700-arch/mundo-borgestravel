/**
 * guilda-casos.js — OS TEXTOS DA GUILDA DOS PERITOS
 * O motor fica em js/expansoes/guilda.js; o visual em estilos/guilda.css.
 *
 * O QUE TEM AQUI
 *  - manual: os 8 capítulos do Manual do Perito (cards de leitura)
 *  - casos: os 4 casos da primeira versão. Cada caso tem a abertura, o
 *    desenho (nome de um desenho do guilda.js), as pistas com o custo em
 *    horas do perito, as 3 perguntas do laudo, a contestação do Tribunal,
 *    a recomendação e o fecho.
 *  - Em cada opção, "certa: true" marca a resposta certa e "porque" é o
 *    comentário do Mago quando a criança escolhe aquela opção.
 *
 * Para corrigir um texto, mude só o que está entre aspas e não apague
 * vírgulas nem chaves. A ordem das opções aqui não importa: na tela elas
 * aparecem embaralhadas.
 */
window.GUILDA_DADOS = {
  patentes: [
    { id: "aprendiz", nome: "Perito Aprendiz", icone: "🔍", estrelas: 1, texto: "Resolveu o primeiro caso." },
    { id: "perito", nome: "Perito", icone: "🧭", estrelas: 6, texto: "Juntou 6 estrelas no Brasão da Guilda." },
    { id: "mor", nome: "Perito-Mor", icone: "🏅", estrelas: 12, texto: "Fechou os 4 casos com 3 estrelas cada." },
  ],

  manual: [
    {
      id: "P.1", icone: "🔍", titulo: "A Fissura Fala", subtitulo: "Flexão e cisalhamento escritos no concreto",
      texto: [
        "Toda rachadura é uma frase que a estrutura escreve. O perito aprende a ler a <strong>direção</strong>, a <strong>posição</strong> e a <strong>abertura</strong> da fissura para descobrir que força a criou.",
        "Numa viga de concreto armado apoiada nas pontas e carregada, a parte de baixo é esticada pelo <strong>Momento Fletor</strong>. Como o concreto resiste pouco à tração, aparecem fissuras verticais no meio do vão, começando embaixo e subindo. Perto dos apoios a história muda: lá manda o <strong>Esforço Cortante</strong>, que cria tensões inclinadas, e as fissuras aparecem em diagonal, mais ou menos a 45 graus, subindo em direção à carga.",
        "Por isso a viga leva barras de aço embaixo, contra a flexão, e <strong>estribos</strong>, os anéis de aço em volta, contra o cisalhamento. Fissuras finas de flexão são normais no concreto armado; o perito se preocupa quando elas abrem demais ou mudam de padrão.",
      ],
      revelacoes: [
        { titulo: "A diagonal traiçoeira", texto: "A ruptura por cisalhamento costuma ser mais perigosa que a de flexão porque avisa pouco. A viga bem dimensionada que falha por flexão enverga e racha bastante antes de cair. A que falha por cisalhamento pode romper de repente, na diagonal. Por isso as normas pedem uma margem cuidadosa para o cisalhamento." },
        { titulo: "O mapa de fissuras", texto: "Na vistoria, o perito desenha cada fissura num croqui, com comprimento, direção e abertura medida. Um desenho bem feito, comparado meses depois com outro, mostra se a estrutura está estável ou piorando. O desenho vira prova." },
      ],
      dica: "Para ler uma fissura, faça três perguntas: onde ela está (meio do vão ou perto do apoio), para onde ela aponta (vertical ou diagonal) e se ela está aumentando.",
      pense: "Uma fissura diagonal perto do apoio sobe em direção à carga ou em direção ao apoio?",
      desafio: "Apoie uma barra de sabão em pedra entre dois livros e aperte o meio com o dedo até rachar. A rachadura começou em cima ou embaixo?",
    },
    {
      id: "P.2", icone: "🧭", titulo: "O Método do Perito", subtitulo: "Observar, medir, suspeitar, testar e escrever",
      texto: [
        "O palpiteiro olha a rachadura e já sabe a resposta. O perito desconfia da primeira ideia, inclusive da própria. Ele segue cinco passos, sempre na mesma ordem: <strong>observar</strong> (o que a estrutura mostra), <strong>medir</strong> (quanto, onde e desde quando), <strong>levantar hipóteses</strong> (quais causas poderiam deixar aquele sinal), <strong>testar</strong> (que ensaio separa uma hipótese da outra) e <strong>escrever o laudo</strong>.",
        "As pessoas contam muita coisa útil, mas cada uma vê a obra do seu ponto de vista. Por isso o perito começa pelo que a estrutura mostra e só depois ouve os depoimentos, comparando um com o outro.",
        "No Brasil, a vistoria de prédios tem até uma norma própria, a ABNT NBR 16747, sobre inspeção predial. E o laudo de uma obra de verdade é assinado por um engenheiro ou arquiteto habilitado, que registra a responsabilidade técnica no conselho da profissão.",
      ],
      revelacoes: [
        { titulo: "O tempo do perito", texto: "Ensaios custam tempo e dinheiro: abrir um pedaço do concreto, furar o solo, chamar um laboratório. Um bom perito escolhe primeiro o ensaio que mais separa as hipóteses, e não o mais fácil de fazer." },
        { titulo: "Ninguém escolhe lado", texto: "Muitas vezes a culpa é dividida: um projeto fraco e um uso exagerado, ou uma obra mal feita e um vazamento esquecido. O laudo justo diz exatamente isso, mesmo quando uma das partes queria ouvir outra coisa." },
      ],
      dica: "Antes de dar a resposta, pergunte: que outra causa deixaria este mesmo sinal? Se você não consegue descartar a outra, ainda falta um teste.",
      pense: "Por que o perito anota a data de cada medição?",
    },
    {
      id: "P.3", icone: "🩹", titulo: "O Selo de Gesso", subtitulo: "Como saber se uma fissura ainda está viva",
      texto: [
        "Uma fissura parada é uma cicatriz. Uma fissura que continua abrindo é uma ferida. O perito precisa saber qual das duas tem na frente.",
        "Na vistoria de prédios, uma técnica comum é o <strong>testemunho</strong>: uma pequena faixa de gesso aplicada sobre a fissura, atravessando os dois lados, com a data escrita ao lado. O gesso é frágil e não estica. Se a fissura continua se movendo, o selo racha em dias ou semanas. Se o selo fica inteiro por meses, a fissura provavelmente está <strong>estabilizada</strong>.",
        "Hoje também existem réguas de fissura, lâminas transparentes com traços de espessuras diferentes, e medidores colados que registram décimos de milímetro. A ideia é sempre a mesma: medir a mesma fissura ao longo do tempo.",
      ],
      revelacoes: [
        { titulo: "A fissura que respira", texto: "Algumas fissuras abrem no calor e fecham no frio, num vaivém do dia ou da estação. Elas não estão piorando, só acompanham a dilatação térmica. Por isso o perito anota a hora e a temperatura de cada medição." },
        { titulo: "O remendo que esconde", texto: "Tapar uma fissura com massa e pintar por cima, sem descobrir a causa, só apaga a pista. Se a causa continuar, a fissura volta, às vezes maior. O conserto certo começa pelo diagnóstico." },
      ],
      dica: "Uma medição sozinha diz pouco; duas medições separadas por semanas dizem muito. Escreva a data, o local exato e a abertura em milímetros.",
      pense: "Se o selo de gesso de uma fissura rachou em duas semanas, a fissura está viva ou estabilizada?",
      desafio: "Cole uma tira de fita crepe atravessando a fresta de uma porta fechada e escreva a data. Abra e feche a porta uma vez. O que aconteceu com a fita?",
    },
    {
      id: "P.4", icone: "🏚️", titulo: "O Chão que Afunda de um Lado", subtitulo: "Recalque diferencial e as fissuras inclinadas",
      texto: [
        "Todo prédio afunda um pouquinho no solo depois de pronto: isso se chama <strong>recalque</strong>. Se o prédio inteiro desce por igual, quase nada acontece. O problema é quando uma parte desce mais que a outra: o <strong>recalque diferencial</strong>.",
        "Quando um canto afunda mais, a parede em cima dele é torcida e rasgada. Nas paredes de alvenaria aparecem <strong>fissuras inclinadas</strong>, muitas vezes em forma de escada, seguindo as juntas de argamassa entre os tijolos. Os livros de patologia das construções ensinam que essas fissuras se inclinam em direção ao ponto que mais afundou: a fissura “aponta” para o culpado.",
        "As causas mais comuns são solos diferentes debaixo do mesmo prédio, um aterro mal compactado, raízes de árvores grandes, uma escavação no terreno vizinho e água que amolece o solo, como um cano vazando por anos no mesmo lugar.",
      ],
      revelacoes: [
        { titulo: "Portas que emperram", texto: "Antes de a fissura aparecer, a casa costuma dar outros sinais: portas e janelas que começam a raspar ou emperrar, piso que fica inclinado, rodapés que se abrem. Para o perito, tudo isso é pista." },
        { titulo: "A torre mais famosa do recalque", texto: "A Torre de Pisa, na Itália, inclinou porque o solo de um dos lados é mais mole. Entre 1990 e 2001, engenheiros tiraram aos poucos um pouco de terra do lado mais alto, e a torre voltou cerca de 45 centímetros para o prumo. A história completa está na Ilha Amaldiçoada." },
      ],
      dica: "Para achar o canto que afundou, siga a inclinação das fissuras e confira com um nível ou um prumo. Olho cansado engana; instrumento não.",
      pense: "Por que um prédio que afunda inteiro por igual quase não racha?",
    },
    {
      id: "P.5", icone: "🧂", titulo: "A Ferrugem que Estoura o Concreto", subtitulo: "Corrosão de armadura, a doença do litoral",
      texto: [
        "O aço dentro do concreto vive protegido como um cavaleiro de armadura. O concreto novo é muito alcalino, e essa alcalinidade cria uma película que protege o aço da ferrugem.",
        "Dois inimigos atacam esse escudo. O primeiro é o gás carbônico do ar, que entra pelos poros e baixa a alcalinidade ao longo dos anos: a <strong>Carbonatação</strong>. O segundo são os <strong>cloretos</strong>, o sal que vem com a maresia. Sem a proteção, o aço enferruja, e a ferrugem ocupa várias vezes o volume do aço que a formou.",
        "Esse inchaço empurra o concreto de dentro para fora, abre fissuras paralelas às barras e faz pedaços caírem, deixando o aço à mostra. É a doença mais comum das varandas e marquises à beira-mar.",
      ],
      revelacoes: [
        { titulo: "O cobrimento é o escudo", texto: "A camada de concreto entre a barra e a superfície se chama cobrimento. A norma brasileira de concreto (NBR 6118) pede cobrimentos maiores perto do mar: numa viga em zona marinha, 40 milímetros, contra 25 milímetros numa área rural. Um centímetro a menos pode encurtar muito a vida da estrutura." },
        { titulo: "A fissura que segue a barra", texto: "As fissuras de corrosão têm assinatura: correm retas, acompanhando as barras, muitas vezes com manchas cor de ferrugem escorrendo. Fissura de flexão não faz isso. É assim que o perito reconhece o culpado de longe." },
      ],
      dica: "Concreto estufado, com manchas marrons e aço aparecendo numa marquise ou varanda, pede vistoria. Não é só estética.",
      pense: "Por que a parte de baixo de uma marquise costuma estragar antes da parte de cima?",
      desafio: "Coloque um prego em água pura e outro em água com bastante sal. Espere três dias. Qual enferrujou mais?",
    },
    {
      id: "P.6", icone: "💧", titulo: "A Água que Sobe pela Parede", subtitulo: "Umidade ascendente e as manchas brancas",
      texto: [
        "Encoste a ponta de um guardanapo na água e veja: a água sobe sozinha pelo papel. Isso é <strong>capilaridade</strong>, a água subindo por canais muito finos. Tijolo, argamassa e concreto são cheios desses canais.",
        "Se a parede encosta no solo úmido sem uma barreira, a água do chão sobe por ela. Isso se chama <strong>umidade ascendente</strong>. A marca típica é uma faixa úmida na parte de baixo, quase com a mesma altura ao longo de toda a parede, com tinta estufada, reboco esfarelando e cheiro de mofo.",
        "A água traz sais dissolvidos do solo e do próprio tijolo. Quando ela evapora na superfície, os sais ficam e formam um pó ou crostas brancas: a <strong>eflorescência</strong>, que muita gente chama de salitre.",
      ],
      revelacoes: [
        { titulo: "A barreira escondida", texto: "Nas casas brasileiras, a proteção costuma ficar na viga baldrame, a viga que corre rente ao chão debaixo das paredes: ela é impermeabilizada antes de a parede subir. Se alguém economiza nessa etapa, a conta chega anos depois, na pintura." },
        { titulo: "A tinta que piora", texto: "Pintar por cima com uma tinta que não deixa passar vapor prende a água dentro da parede. Os sais cristalizam por baixo da tinta, empurram e ela estufa de novo, às vezes mais alto. A parede precisa secar e respirar." },
      ],
      dica: "Para separar goteira de umidade do chão, olhe a forma da mancha: a do chão começa rente ao piso e tem altura parecida em toda a parede; a de goteira começa em cima ou num ponto só.",
      pense: "Por que a mancha de umidade ascendente para numa certa altura e não sobe até o teto?",
      desafio: "Coloque um tijolo (ou um pedaço de giz grosso) em pé num prato com um dedo de água. Marque a altura da parte molhada depois de uma hora.",
    },
    {
      id: "P.7", icone: "🥢", titulo: "O Pilar que Entorta de Lado", subtitulo: "Flambagem, a fraqueza dos magrelos",
      texto: [
        "Aperte uma régua de plástico pelas pontas, de cima para baixo. Ela não esmaga: ela entorta de lado, de repente. Esse fenômeno se chama <strong>flambagem</strong> e ameaça toda peça comprida, fina e comprimida, como pilares esbeltos e barras de treliça.",
        "No século XVIII, o matemático Leonhard Euler descobriu a regra: a carga que uma barra aguenta antes de flambar cai com o <strong>quadrado do comprimento</strong>. Dobre o comprimento de um pilar e ele aguenta só um quarto da carga. Já um pilar mais grosso ganha muito mais força contra a flambagem do que contra o esmagamento.",
        "Por isso o perito desconfia de pilar muito fino e alto, de travamento que foi retirado numa reforma e de peças comprimidas que já estão tortas.",
      ],
      revelacoes: [
        { titulo: "O teto que caiu na madrugada", texto: "Em janeiro de 1978, horas depois de um jogo de basquete, a cobertura de treliça do Hartford Civic Center, nos Estados Unidos, desabou sob a neve. As barras comprimidas do topo flambaram, uma puxando a outra. Como a arena já estava vazia, ninguém morreu." },
        { titulo: "O travamento salva", texto: "Uma régua presa no meio por um dedo aguenta muito mais antes de entortar: é como se ela tivesse metade do comprimento. Contraventamentos e vigas que travam os pilares fazem exatamente isso." },
      ],
      dica: "Se um pilar ou barra comprimida está visivelmente curvado, não é só “feio”: ele já começou a flambar e perdeu boa parte da força.",
      pense: "Por que um palito de churrasco curto é difícil de entortar apertando pelas pontas, e um comprido entorta fácil?",
    },
    {
      id: "P.8", icone: "🔁", titulo: "A Trinca que Cresce sem Pressa", subtitulo: "Fadiga dos metais e a lição da Silver Bridge",
      texto: [
        "Dobre um clipe de papel para lá e para cá. Ele não quebra na primeira vez, mas quebra depois de muitas. Os metais se cansam com cargas que vão e voltam, mesmo bem abaixo do limite que aguentariam numa vez só. Isso é <strong>fadiga</strong>.",
        "A fadiga começa numa trinca minúscula, quase sempre num ponto onde a tensão se concentra: um furo, um canto vivo, um defeito de solda, uma marca de ferrugem. A cada vaivém a trinca cresce um pouquinho, até a peça romper de repente.",
        "Por isso pontes de aço, guindastes e plataformas são inspecionados de tempos em tempos, procurando trincas antes que fiquem grandes. Em ligações soldadas, o perito olha com atenção especial o pé da solda, onde as trincas de fadiga costumam nascer.",
      ],
      revelacoes: [
        { titulo: "A ponte de prata", texto: "Em 15 de dezembro de 1967, a Silver Bridge, sobre o rio Ohio, nos Estados Unidos, caiu na hora do rush. A investigação encontrou uma trinca pequena num olhal, uma das grandes peças de aço que formavam a corrente da ponte, causada por corrosão sob tensão. Morreram 46 pessoas. Depois dela, os Estados Unidos passaram a exigir a inspeção das pontes a cada dois anos." },
        { titulo: "A peça sem reserva", texto: "Na Silver Bridge, cada elo da corrente era essencial: quando um quebrou, não havia outro caminho para a carga. Hoje os engenheiros procuram projetar com caminhos de sobra, para que uma peça trincada não derrube tudo." },
      ],
      dica: "Contra a fadiga, cantos arredondados ajudam muito: a tensão escorre pela curva em vez de se amontoar no canto vivo.",
      pense: "Por que um avião é inspecionado contando os pousos e decolagens, e não só os anos?",
    },
  ],

  casos: [
    // ------------------------------------------------------------------ 1
    {
      id: "celeiro", numero: 1, icone: "🌾", nome: "O Caso da Viga do Celeiro",
      lugar: "Vilarejo dos Sistemas Construtivos", desenho: "viga",
      testemunhas: "Brunilda, a Mestra Carpinteira, e o moleiro Tobias",
      defesa: { nome: "Duende do Chute", icone: "👺", cliente: "o pedreiro" },
      manual: ["P.1", "P.2"],
      abertura: [
        { quem: "Mago Aurelius", fala: "Aprendiz, até agora você construiu. Hoje vai fazer o caminho de volta: olhar uma obra machucada e descobrir o que a machucou. Leve a lupa e deixe o palpite em casa." },
        { quem: "Moleiro Tobias", fala: "Apareceram rachaduras na viga da entrada do celeiro depois que comecei a guardar os sacos de trigo em cima do mezanino." },
      ],
      legendaDesenho: "Croqui da viga da entrada: fissuras diagonais perto dos dois apoios, subindo em direção ao meio.",
      horas: 3,
      dicaDecana: "Um bom perito começa pelo que a própria estrutura mostra, e só depois ouve as pessoas.",
      pistas: [
        { id: "medicao", icone: "📏", nome: "Medir a abertura com a régua de fissura", custo: 0.5, texto: "As fissuras diagonais têm 0,4 mm de abertura, larga para uma viga de celeiro. No meio do vão, embaixo, só há fissuras verticais finíssimas, normais no concreto armado." },
        { id: "moleiro", icone: "🧑‍🌾", nome: "Ouvir o moleiro Tobias", custo: 0.5, texto: "“Em março eu dobrei a quantidade de sacos no mezanino. Antes ficava a metade.” A viga recebe o peso do mezanino pelas pontas." },
        { id: "pedreiro", icone: "🧱", nome: "Ouvir o pedreiro", custo: 0.5, texto: "“Os estribos? Pus uns a menos, mais afastados. Viga de celeiro não precisa de tanto ferro.”" },
        { id: "estribos", icone: "🔨", nome: "Abrir o concreto num ponto e contar os estribos", custo: 1, chave: true, texto: "Perto do apoio, os estribos estão a cada 30 cm, quando o projeto pedia a cada 15 cm. Metade dos anéis que seguram o cisalhamento ficou de fora." },
        { id: "ferrugem", icone: "🧪", nome: "Procurar manchas de ferrugem", custo: 1, texto: "Nenhuma mancha marrom, nenhum concreto estufado. As fissuras não seguem as barras de aço." },
        { id: "nivel", icone: "📐", nome: "Conferir os apoios com o nível", custo: 1, texto: "Os dois pilares que seguram a viga estão no nível. Nenhum dos apoios afundou." },
      ],
      laudo: [
        {
          pergunta: "Causa: o que machucou a viga?",
          opcoes: [
            { texto: "Excesso de carga no mezanino somado a poucos estribos", certa: true, porque: "Isso mesmo: carga dobrada e estribos pela metade. As duas coisas juntas explicam as diagonais." },
            { texto: "Um dos apoios afundou (recalque)", porque: "Se um apoio tivesse afundado, o nível mostraria e as fissuras não estariam iguais dos dois lados." },
            { texto: "Corrosão da armadura", porque: "Se fosse corrosão, a fissura seguiria a barra e teria manchas de ferrugem." },
            { texto: "O calor do verão", porque: "Calor cria fissuras finas que abrem e fecham, não diagonais largas perto dos apoios." },
          ],
        },
        {
          pergunta: "Mecanismo: como a fissura se formou?",
          opcoes: [
            { texto: "Tensões inclinadas perto dos apoios rasgaram o concreto em diagonal", certa: true, porque: "Exato: perto do apoio o esforço é inclinado, e sem estribos suficientes o concreto rasga na diagonal." },
            { texto: "A parte de baixo da viga foi esticada no meio do vão", porque: "Isso faria fissuras verticais no meio do vão, e as que importam aqui são diagonais perto dos apoios." },
            { texto: "A ferrugem inchou e empurrou o concreto", porque: "Não há ferrugem nenhuma, e a fissura não acompanha as barras." },
          ],
        },
        {
          pergunta: "Conceito: que esforço da estrutura está por trás?",
          opcoes: [
            { texto: "Esforço Cortante (cisalhamento)", certa: true, porque: "Sim! Diagonal perto do apoio é a assinatura do cisalhamento." },
            { texto: "Momento Fletor (flexão)", porque: "Flexão escreve vertical no meio do vão. Aqui a frase está em diagonal, perto do apoio." },
            { texto: "Fadiga", porque: "Fadiga pede vaivém de carga por muito tempo; o problema começou logo depois de março." },
          ],
        },
      ],
      tribunal: {
        fala: "A viga sempre aguentou! A culpa é toda do moleiro, que encheu o mezanino. Meu cliente, o pedreiro, não tem nada com isso!",
        pergunta: "O que o perito responde ao Duende?",
        opcoes: [
          { texto: "Os dois têm parte da culpa: a carga dobrou, e os estribos eram metade do projeto", certa: true, porque: "Um perito justo diz exatamente isso, sem escolher lado." },
          { texto: "O senhor tem razão: a culpa é só do moleiro", porque: "Com os estribos do projeto, a viga teria muito mais folga. O pedreiro também tem parte." },
          { texto: "A culpa é só do pedreiro: o moleiro pode pôr quanto peso quiser", porque: "Nenhuma viga aguenta qualquer peso. Dobrar a carga sem consultar ninguém também pesou." },
        ],
      },
      recomendacao: {
        pergunta: "Que recomendação vai no laudo?",
        opcoes: [
          { texto: "Tirar a carga do mezanino, escorar a viga, reforçar contra o cisalhamento e pôr selos de gesso para acompanhar", certa: true, porque: "Começa pela causa, protege as pessoas e acompanha a fissura. É assim que se conserta." },
          { texto: "Passar massa nas fissuras, pintar e seguir usando", porque: "Pintar só esconde a pista. A carga e a falta de estribos continuam lá." },
          { texto: "Demolir o celeiro inteiro", porque: "Exagero: a viga tem conserto, e o resto do celeiro está bem." },
        ],
      },
      fecho: {
        decana: "Bem-vindo à Guilda, Perito Aprendiz.",
        aurelius: "Você leu a diagonal, mediu, ouviu os dois lados e propôs um conserto que começa pela causa. É isso que separa o perito do palpiteiro.",
      },
    },

    // ------------------------------------------------------------------ 2
    {
      id: "estalagem", numero: 2, icone: "🍺", nome: "O Caso da Parede da Estalagem",
      lugar: "Condado de MecTec", desenho: "parede",
      testemunhas: "Voltério, o Barão das Engrenagens, e a estalajadeira Matilde",
      defesa: { nome: "Ogro Vesgo", icone: "👹", cliente: "o construtor da estalagem" },
      manual: ["P.3", "P.4"],
      abertura: [
        { quem: "Estalajadeira Matilde", fala: "Uma rachadura torta apareceu na parede dos fundos e a porta da despensa começou a emperrar. Meus hóspedes já estão comentando!" },
        { quem: "Decana Lupércia", fala: "Fissura em parede de tijolo tem muitas causas possíveis. Hoje você vai precisar de paciência e de um instrumento." },
      ],
      legendaDesenho: "Croqui da parede dos fundos: fissura inclinada em escada, pelas juntas dos tijolos, descendo em direção ao canto direito. Há um selo de gesso sobre ela.",
      horas: 3,
      dicaDecana: "Uma medição só diz pouco. Procure saber se a fissura ainda está se mexendo.",
      pistas: [
        { id: "selo", icone: "🩹", nome: "Ler o selo de gesso colocado há três semanas", custo: 0.5, chave: true, texto: "O selo, com a data de três semanas atrás, está rachado bem em cima da fissura. A fissura ainda está se mexendo: ela está viva." },
        { id: "nivel", icone: "📐", nome: "Passar o nível no piso e no topo da parede", custo: 1, texto: "O canto direito dos fundos está 3 cm mais baixo que o esquerdo. A porta da despensa fica justamente desse lado." },
        { id: "cano", icone: "🚰", nome: "Procurar vazamentos perto da parede", custo: 0.5, texto: "A caixa de passagem da água, no canto direito, está com o cano quebrado. O chão em volta está sempre encharcado, há meses." },
        { id: "poco", icone: "⛏️", nome: "Abrir um poço de inspeção ao lado da fundação", custo: 1.5, texto: "Debaixo do canto direito, o solo é argila mole e encharcada. Debaixo do canto esquerdo, o solo está firme e seco." },
        { id: "vizinho", icone: "🔨", nome: "Ouvir o ferreiro vizinho", custo: 0.5, texto: "“Eu bato o martelo o dia inteiro, mas faço isso há vinte anos e nunca rachou nada.” A forja fica do lado esquerdo, o lado que não afundou." },
        { id: "cupim", icone: "🪲", nome: "Examinar o madeiramento do telhado", custo: 1, texto: "O madeiramento está são, sem cupim e sem goteira. O telhado não tem relação com a fissura." },
      ],
      laudo: [
        {
          pergunta: "Causa: o que machucou a parede?",
          opcoes: [
            { texto: "O cano quebrado encharcou e amoleceu o solo debaixo do canto direito, que afundou", certa: true, porque: "Isso: água encharcando argila por meses, e o canto direito desceu." },
            { texto: "A vibração do martelo do ferreiro", porque: "A forja está do lado que não afundou, e bate há vinte anos sem rachar nada." },
            { texto: "Cupim no telhado", porque: "O madeiramento está são. O telhado não explica a parede torta." },
            { texto: "O calor do forno da cozinha", porque: "Calor não faz um canto ficar 3 cm mais baixo que o outro." },
          ],
        },
        {
          pergunta: "Mecanismo: como a fissura se formou?",
          opcoes: [
            { texto: "Um canto desceu mais que o outro e rasgou a parede em diagonal, na direção do canto que afundou", certa: true, porque: "Perfeito: a fissura inclinada aponta para o canto que desceu." },
            { texto: "A parede inteira afundou por igual", porque: "Se descesse por igual, quase não racharia, e o nível mostraria os dois cantos iguais." },
            { texto: "A argamassa encolheu ao secar", porque: "Retração faz fissuras finas e espalhadas, não uma diagonal que continua abrindo." },
          ],
        },
        {
          pergunta: "Conceito: que fenômeno está por trás?",
          opcoes: [
            { texto: "Recalque diferencial", certa: true, porque: "Sim! Partes da fundação afundando quantidades diferentes." },
            { texto: "Flambagem", porque: "Flambagem é peça comprida e comprimida entortando de lado, como um pilar fino." },
            { texto: "Dilatação térmica", porque: "Dilatação abre e fecha com a temperatura; aqui a fissura só cresce." },
          ],
        },
      ],
      tribunal: {
        fala: "Eu olhei essa parede de pertinho: está retinha! Essa rachadura é antiga, parou faz tempo. É só passar massa!",
        pergunta: "O que o perito responde ao Ogro?",
        opcoes: [
          { texto: "O nível mostra 3 cm de diferença, e o selo de gesso rachou em três semanas: a fissura está viva", certa: true, porque: "Instrumento e testemunho vencem o olho. A fissura está ativa." },
          { texto: "Concordo, a fissura parece antiga", porque: "Parecer não é prova. O selo rachado diz que ela continua se mexendo." },
          { texto: "Vamos esperar mais um ano para ver", porque: "Com o cano quebrado, esperar só deixa o canto afundar mais." },
        ],
      },
      recomendacao: {
        pergunta: "Que recomendação vai no laudo?",
        opcoes: [
          { texto: "Consertar o vazamento, chamar um engenheiro para reforçar a fundação do canto, e só depois tratar a parede, com novos selos de gesso", certa: true, porque: "Primeiro a causa (a água), depois o apoio, por último o acabamento, sempre acompanhando." },
          { texto: "Passar massa na fissura e pintar a parede", porque: "A água continua amolecendo o solo, e a fissura volta maior." },
          { texto: "Trocar a porta da despensa por uma menor", porque: "A porta só emperra porque o canto está descendo. Trocar a porta não para o recalque." },
        ],
      },
      fecho: {
        decana: "Você não confiou no olho e mediu duas vezes. É assim que se faz.",
        aurelius: "A fissura apontava para o canto, o selo dizia que ela estava viva e o poço mostrou o solo mole. Três pistas, uma só história.",
      },
    },

    // ------------------------------------------------------------------ 3
    {
      id: "cais", numero: 3, icone: "🌊", nome: "O Caso da Marquise do Cais",
      lugar: "Reino NEXUS, no cais do porto", desenho: "marquise",
      testemunhas: "Seda, a Tecelã dos Tendões de Aço, e o mestre do cais Bartolomeu",
      defesa: { nome: "Aranha-Tecelã dos Cabos", icone: "🕷️", cliente: "a construtora do cais" },
      manual: ["P.5"],
      abertura: [
        { quem: "Mestre do cais Bartolomeu", fala: "Caiu um pedaço de concreto da marquise do armazém, quase em cima de um carregador! Ela tem só quinze anos." },
        { quem: "Seda, a Tecelã", fala: "Dentro do concreto moram os meus tendões de aço. Se eles estão doentes, quero saber por quê." },
      ],
      legendaDesenho: "Croqui da parte de baixo da marquise: fissuras retas e paralelas, manchas marrons e um pedaço caído com a barra de aço à mostra.",
      horas: 3,
      dicaDecana: "Olhe para onde a fissura corre. Ela está seguindo alguma coisa escondida?",
      pistas: [
        { id: "direcao", icone: "🔍", nome: "Examinar de perto a direção das fissuras", custo: 0.5, chave: true, texto: "As fissuras correm retas, paralelas umas às outras, exatamente na linha das barras de aço. Há manchas marrons escorrendo delas." },
        { id: "cobrimento", icone: "📏", nome: "Medir o cobrimento das barras no pedaço caído", custo: 1, chave: true, texto: "Entre a barra e a superfície há só 1,5 cm de concreto. Para uma obra à beira-mar, o projeto pedia uns 4 cm." },
        { id: "sal", icone: "🧂", nome: "Mandar um pedaço do concreto ao laboratório", custo: 1.5, texto: "O laboratório encontrou muito cloreto, o sal da maresia, perto da barra. O escudo do aço foi rompido." },
        { id: "carga", icone: "📦", nome: "Perguntar o que se guarda em cima da marquise", custo: 0.5, texto: "Nada. A marquise é só uma cobertura contra chuva; ninguém sobe nela nem guarda peso ali." },
        { id: "navio", icone: "⚓", nome: "Ouvir o carregador sobre o dia da queda", custo: 0.5, texto: "“Não teve batida nenhuma. O pedaço simplesmente soltou e caiu, numa manhã calma.”" },
        { id: "pintura", icone: "🖌️", nome: "Ver quando a marquise foi pintada", custo: 0.5, texto: "Foi pintada há dois anos por cima das manchas, sem tratar nada. As manchas voltaram em poucos meses." },
      ],
      laudo: [
        {
          pergunta: "Causa: o que machucou a marquise?",
          opcoes: [
            { texto: "O sal da maresia atravessou um cobrimento fino demais e o aço enferrujou", certa: true, porque: "Isso: cobrimento de 1,5 cm à beira-mar deixa o sal chegar rápido no aço." },
            { texto: "Peso demais em cima da marquise", porque: "Ninguém guarda nada em cima dela. Não houve excesso de carga." },
            { texto: "Uma batida de navio", porque: "O carregador conta que foi numa manhã calma, sem batida." },
            { texto: "Recalque de um dos pilares", porque: "Recalque faria fissuras inclinadas, não fissuras retas acompanhando as barras." },
          ],
        },
        {
          pergunta: "Mecanismo: como o concreto se soltou?",
          opcoes: [
            { texto: "A ferrugem ocupou mais volume que o aço, inchou e estourou o concreto por dentro", certa: true, porque: "Exato: a ferrugem incha e empurra o cobrimento até ele soltar." },
            { texto: "O concreto foi esticado embaixo pela flexão", porque: "Flexão faria fissuras atravessadas no meio do vão, sem manchas de ferrugem." },
            { texto: "O concreto derreteu com o sol", porque: "Concreto não derrete com o sol." },
          ],
        },
        {
          pergunta: "Conceito: que fenômeno está por trás?",
          opcoes: [
            { texto: "Corrosão de armadura por cloretos", certa: true, porque: "Sim! A doença do litoral." },
            { texto: "Esforço Cortante", porque: "Cortante escreve diagonais perto dos apoios. Aqui a frase segue as barras." },
            { texto: "Umidade ascendente", porque: "Umidade ascendente sobe do chão pelas paredes. A marquise está no alto." },
          ],
        },
      ],
      tribunal: {
        fala: "Aço dentro do concreto nunca enferruja! Eu garanto, eu entendo de fios de aço. Isso foi azar!",
        pergunta: "O que o perito responde à Aranha?",
        opcoes: [
          { texto: "O aço só fica protegido enquanto o cobrimento segura o sal; com 1,5 cm à beira-mar, o escudo durou pouco", certa: true, porque: "A proteção existe, mas depende de cobrimento suficiente. Aqui faltou." },
          { texto: "A senhora tem razão, foi azar", porque: "Não foi azar: as fissuras seguem as barras e o cobrimento era um terço do necessário." },
          { texto: "A culpa é de quem pintou a marquise", porque: "A pintura escondeu as manchas, mas a doença já existia por causa do cobrimento fino." },
        ],
      },
      recomendacao: {
        pergunta: "Que recomendação vai no laudo?",
        opcoes: [
          { texto: "Isolar a área embaixo, retirar o concreto solto, limpar ou trocar o aço, refazer o cobrimento com material adequado e vistoriar as outras marquises do cais", certa: true, porque: "Primeiro proteger quem passa embaixo, depois tratar a causa, e procurar o mesmo problema nas vizinhas." },
          { texto: "Pintar de novo, com uma tinta mais bonita", porque: "Foi o que fizeram há dois anos. As manchas voltaram em meses." },
          { texto: "Colar o pedaço caído de volta", porque: "O aço continuaria enferrujando por dentro e soltaria tudo de novo." },
        ],
      },
      fecho: {
        decana: "Você seguiu a fissura até o aço doente. Ótima leitura.",
        aurelius: "Nas cidades à beira-mar, marquises e varandas pedem vistoria de tempos em tempos. Um centímetro de concreto a mais pode valer décadas.",
      },
    },

    // ------------------------------------------------------------------ 4
    {
      id: "arquivo", numero: 4, icone: "📚", nome: "O Caso do Arquivo Mofado",
      lugar: "Reino dos Esqueletos, no Arquivo dos Projetos", desenho: "umidade",
      testemunhas: "Ossaldo, o Arquiteto dos Esqueletos, e a arquivista Inês",
      defesa: { nome: "Bruxa do Bolor", icone: "🧙‍♀️", cliente: "o pintor do Arquivo" },
      manual: ["P.6"],
      abertura: [
        { quem: "Arquivista Inês", fala: "A tinta da parte de baixo das paredes estufa e cai, e aparece um pó branco. Já pintamos três vezes! Tenho medo pelos projetos guardados." },
        { quem: "Ossaldo, o Arquiteto", fala: "Aposto que é goteira. Só pode ser o telhado." },
      ],
      legendaDesenho: "Croqui da parede do Arquivo: faixa úmida na parte de baixo, quase da mesma altura em toda a parede, tinta estufada e manchas brancas.",
      horas: 3,
      dicaDecana: "Repare na forma da mancha. Ela começa em cima ou embaixo?",
      pistas: [
        { id: "altura", icone: "📏", nome: "Medir a altura da mancha em vários pontos", custo: 0.5, chave: true, texto: "A mancha começa rente ao piso e sobe até uns 80 cm, quase a mesma altura ao longo de toda a parede." },
        { id: "telhado", icone: "🏠", nome: "Subir no telhado e procurar goteiras", custo: 1.5, texto: "O telhado está perfeito, sem telha quebrada nem calha entupida. O forro em cima está seco." },
        { id: "po", icone: "🧂", nome: "Examinar o pó branco", custo: 0.5, texto: "É sal: cristais brancos que aparecem onde a água evapora. Eflorescência." },
        { id: "baldrame", icone: "⛏️", nome: "Abrir o piso junto à parede e olhar a viga baldrame", custo: 1, chave: true, texto: "A viga baldrame, rente ao chão, não tem impermeabilização nenhuma. O tijolo de cima encosta direto no concreto úmido." },
        { id: "terreno", icone: "🌿", nome: "Ver como é o terreno em volta", custo: 0.5, texto: "O Arquivo fica numa baixada, perto de um riacho. O chão em volta fica úmido o ano todo, e mais ainda na estação das chuvas." },
        { id: "pintor", icone: "🖌️", nome: "Ouvir o pintor", custo: 0.5, texto: "“Usei uma tinta impermeável bem grossa, das melhores, para a água não passar.”" },
      ],
      laudo: [
        {
          pergunta: "Causa: de onde vem a água?",
          opcoes: [
            { texto: "Do solo úmido, subindo pela parede por falta de impermeabilização na viga baldrame", certa: true, porque: "Isso: chão úmido o ano todo e nenhuma barreira entre ele e a parede." },
            { texto: "De uma goteira no telhado", porque: "O telhado e o forro estão secos, e a mancha começa embaixo, não em cima." },
            { texto: "De um cano furado dentro da parede", porque: "Um cano furado faria uma mancha num ponto só, não uma faixa com a mesma altura em toda a parede." },
            { texto: "Da respiração das pessoas no Arquivo", porque: "Condensação aparece em superfícies frias espalhadas, não numa faixa rente ao piso." },
          ],
        },
        {
          pergunta: "Mecanismo: como a água chega a 80 cm de altura?",
          opcoes: [
            { texto: "Sobe pelos poros finos do tijolo e da argamassa, por capilaridade, e evapora na superfície deixando os sais", certa: true, porque: "Exato: a água sobe pelos canais finos e, ao evaporar, deixa o sal para trás." },
            { texto: "A água da chuva bate na parede e escorre para baixo", porque: "Então a mancha começaria do lado de fora, no alto, e o forro estaria molhado." },
            { texto: "O peso do telhado espreme a água para fora do tijolo", porque: "Tijolo não guarda água para ser espremido pelo peso." },
          ],
        },
        {
          pergunta: "Conceito: que fenômeno está por trás?",
          opcoes: [
            { texto: "Umidade ascendente, com eflorescência", certa: true, porque: "Sim! A Bruxa do Bolor adora esse truque." },
            { texto: "Carbonatação", porque: "Carbonatação é o gás carbônico enfraquecendo a proteção do aço no concreto." },
            { texto: "Recalque diferencial", porque: "Recalque faz fissuras inclinadas, não manchas de umidade com sal." },
          ],
        },
      ],
      tribunal: {
        fala: "É só pintar com uma tinta ainda mais grossa! Quanto mais impermeável a tinta, menos água passa. Hihihi!",
        pergunta: "O que o perito responde à Bruxa?",
        opcoes: [
          { texto: "A tinta impermeável prende a água dentro da parede; os sais cristalizam por baixo e empurram a pintura", certa: true, porque: "Isso mesmo: a parede precisa secar e respirar. A tinta grossa piora." },
          { texto: "Boa ideia, vamos pintar com duas demãos", porque: "Já pintaram três vezes e sempre estufou. Mais tinta não tira a água do chão." },
          { texto: "É só colocar um ventilador no Arquivo", porque: "Ventilar ajuda a secar, mas a água continua subindo do chão." },
        ],
      },
      recomendacao: {
        pergunta: "Que recomendação vai no laudo?",
        opcoes: [
          { texto: "Criar uma barreira contra a umidade na base das paredes, melhorar a drenagem do terreno, trocar o reboco estragado por um que deixe a parede respirar e só pintar depois de seca", certa: true, porque: "Tira a água pela raiz, deixa a parede secar e só então cuida do acabamento." },
          { texto: "Pintar de novo com a mesma tinta impermeável", porque: "Já foram três vezes. A tinta é parte do problema." },
          { texto: "Trocar o telhado inteiro", porque: "O telhado está perfeito. A água vem de baixo." },
        ],
      },
      fecho: {
        decana: "Você não gastou o dia no telhado só porque alguém apostou nele. Seguiu a mancha até o chão.",
        aurelius: "Água é o inimigo mais paciente das construções. Quem a corta pela raiz, protege a obra por muitos anos.",
      },
    },
  ],

  aviso: "Na vida real, quem dá o laudo de uma obra é um engenheiro ou arquiteto habilitado. Aqui você aprende a ler os sinais e a seguir o método.",
};
