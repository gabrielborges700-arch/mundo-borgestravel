/**
 * ILHA AMALDIÇOADA — Reino dos Erros Famosos (conteúdo bônus)
 *
 * Fica FORA de reinosDados e de dadosEspecificosCards de propósito:
 * o certificado final e o contador "X/45 runas lidas" derivam daquelas
 * estruturas, e as runas negras não podem inflar essas contas.
 * A leitura das runas negras é guardada em runasNegrasLidas (jogo-1-estado.js),
 * nunca em borgestravel_runas_lidas.
 *
 * Neste arquivo: a Ilha com as 7 runas negras (E.1 a E.7) e o guardião
 * dela (o Cronista). Carregar DEPOIS do reino-6 (o guardião da Ilha é o
 * último da lista de guardiões).
 */

const ilhaAmaldicoada = {
  id: "ilha",
  num: "☠",
  title: "💀 Ilha Amaldiçoada — Reino dos Erros Famosos",
  subtitle: "Falhas reais (e nem todas desabaram!) que ensinaram o mundo a construir",
  hex: "#7a1414",
  runasNegras: [
    {
      id: "E.1",
      title: "🌪️ E.1 — A Ponte Que Dançou Até Cair",
      subtitle: "Tacoma Narrows, 1940 — quando o vento virou maestro",
      desc: "No estado de Washington foi erguida uma ponte pênsil moderna, esbelta e elegante como uma lâmina de aço. Ainda durante a construção, os próprios operários a apelidaram de 'Gertie Galopante', porque com qualquer vento o tabuleiro subia e descia como o dorso de um cavalo a galope. Depois da inauguração, motoristas vinham de longe só para 'cavalgar' a ponte, como numa montanha-russa. Ninguém imaginava que aquela brincadeira era um aviso... Quatro meses após a inauguração, num vento de apenas 68 km/h, ela se torceu como um pergaminho até se romper.",
      principal: "O tabuleiro era fino, sólido e sem aberturas: uma verdadeira parede de aço contra o vento. Naquela manhã ele já subia e descia; por volta das 10 horas, uma braçadeira escorregou no cabo, no meio da ponte, e a dança de sobe e desce virou uma torção de um lado para o outro. E aqui está o enigma: o vento daquele dia não precisava bater num ritmo certo. Era a própria ponte que, ao torcer, moldava os redemoinhos do ar, e eles empurravam sempre no instante exato de aumentar a torção — a ponte roubava um pouco de energia do vento a cada balanço. Uma armadilha que se alimentava sozinha! A estrutura respondia dançando cada vez mais forte (o temível 'flutter' aeroelástico). Depois de quase uma hora se contorcendo, os pendurais que seguravam o tabuleiro foram arrebentando um a um, como cordas de alaúde, e um pedaço de uns 180 metros despencou nas águas. Curioso: as torres e os grandes cabos continuaram de pé!",
      secreta1: "O Último Passageiro: a única vítima foi um cão chamado Tubby, que se recusou a sair do carro abandonado no meio do vão. Todos os humanos escaparam.",
      secreta2: "Aula Eterna: o colapso foi filmado em película e até hoje é exibido nas universidades de engenharia do mundo inteiro — o desastre se tornou o professor.",
      dica: "💡 Vento não é só força que empurra: é força que DANÇA. Estruturas esbeltas precisam de rigidez à torção e de formas que quebrem o ritmo dos redemoinhos.",
      licao: {
        runaId: "0.3",
        texto: "O segredo estava na runa do vento: quem entende como o ar ataca uma estrutura projeta tabuleiros que cortam a dança antes do primeiro passo. Hoje, toda grande ponte pênsil é testada antes de existir: um modelo em miniatura enfrenta tempestades de mentira num túnel de vento, e computadores simulam o ar passando por ela, para que a ponte de verdade nunca dance com o vento.",
      },
      fechamento: "A Gertie caiu para que nenhuma outra ponte precisasse dançar.",
    },
    {
      id: "E.2",
      title: "🌉 E.2 — O Gigante Que Subestimou o Próprio Peso",
      subtitle: "Ponte de Quebec, 1907 — a soberba antes da queda",
      desc: "No Canadá, estava sendo construída a maior ponte em balanço do mundo, um colosso de aço sobre o rio São Lourenço. Mas o peso próprio real da estrutura era maior do que o dos cálculos originais. Quando o inspetor avisou que as barras de aço já estavam se curvando, os engenheiros da obra acharam que a curva tinha vindo de fábrica. O mestre-engenheiro, que comandava de longe, em Nova York, mandou um telegrama: 'Não ponham mais carga na ponte!'. Mas a ordem ficou parada no escritório da empresa, longe da obra, e os homens continuaram trabalhando lá em cima... até as cinco e meia da tarde.",
      principal: "Semanas antes da queda, o inspetor já anotava barras comprimidas do braço sul saindo da linha reta. Dois dias antes, viu que justamente as barras que iam falhar estavam curvadas, e a curva crescia dia após dia. Mesmo assim, a obra não parou. Em 29 de agosto de 1907, em quinze segundos, 19 mil toneladas de aço desabaram, levando 75 trabalhadores. Em 1916, na segunda tentativa, o vão central caiu durante o içamento — mais 13 vidas. Só em 1917 o gigante ficou de pé.",
      secreta1: "O Anel de Ferro: os engenheiros canadenses usam um anel no dedo mínimo como voto de humildade. Conta a lenda que os anéis seriam forjados do aço da ponte caída. Lenda bonita, mas falsa: os primeiros foram feitos por veteranos feridos na Primeira Guerra, num hospital militar de Toronto, e hoje a maioria é de aço inoxidável. Por que será que uma história inventada pega tão bem?",
      secreta2: "Ela Vive: a Ponte de Quebec está de pé até hoje, ainda como a ponte em balanço de maior vão do mundo. A vitória final honrou os que tombaram.",
      dica: "💡 O peso próprio é a primeira carga de toda estrutura — e a mais traiçoeira de subestimar, porque cresce junto com cada correção do projeto.",
      licao: {
        runaId: "0.9",
        texto: "A runa das vigas guarda a resposta: toda barra tem um limite de compressão antes de flambar, e recalcular o peso a cada mudança não é fraqueza — é ofício. Ouvir o aviso da obra teria salvado 75 vidas.",
      },
      fechamento: "Quem carrega o próprio peso com humildade jamais desaba de soberba.",
    },
    {
      id: "E.3",
      title: "🏨 E.3 — A Passarela Pendurada Pela Metade",
      subtitle: "Hyatt Regency, 1981 — o detalhe que dobrou a carga",
      desc: "Em Kansas City, três passarelas suspensas cruzavam o salão de um hotel luxuoso. Duas delas, a do 2º e a do 4º andar, ficavam exatamente uma sobre a outra, penduradas nas mesmas barras de aço. Durante um baile com o salão lotado, as duas despencaram sobre a multidão: 114 vidas perdidas. Muitos dizem que foi o desabamento acidental mais mortal da história dos EUA. Mas uma fábrica que ruiu em 1860 pode ter matado ainda mais gente, e os registros antigos não batem. Quem tem razão?",
      principal: "No projeto original, um único tirante contínuo atravessava as duas passarelas, e cada uma se pendurava nele de forma independente. Durante a construção, o fabricante do aço propôs trocar por DOIS tirantes, e os engenheiros do projeto aprovaram sem refazer as contas. Ninguém percebeu que a conexão da passarela de cima passaria a segurar também todo o peso da de baixo. Uma troca que parecia inocente dobrou a carga naquela junta.",
      secreta1: "A Prova do Cotidiano: o engenheiro Henry Petroski explicou o erro com uma corda pendurada num celeiro e dois homens. Se cada um segura a corda com as próprias mãos, cada mão aguenta só o próprio dono. Mas se cortarem a corda entre os dois e o de baixo se agarrar ao de cima, as mãos do de cima passam a aguentar os DOIS.",
      secreta2: "O Legado: o caso virou um dos exemplos mais estudados de ética profissional no mundo. Os engenheiros responsáveis perderam suas licenças, e a profissão aprendeu a lição do jeito mais duro: uma mudança num detalhe, como a ligação de uma barra, precisa ser revisada e aprovada pelo engenheiro responsável pelo projeto antes de ir para a obra. Afinal, quem confere a mudança que parece pequena? Uma troca 'pequena' pode dobrar a carga numa peça!",
      dica: "💡 Numa estrutura, o caminho que a carga percorre até o chão é sagrado. Mudar um detalhe de conexão muda o caminho inteiro — e precisa de novo cálculo, sempre.",
      licao: {
        runaId: "0.7",
        texto: "A runa do equilíbrio ensina a seguir o caminho das forças com os próprios olhos: some os pesos que cada junta realmente carrega, e a troca fatal teria sido reprovada em minutos.",
      },
      fechamento: "Não há detalhe pequeno quando pessoas caminham por cima dele.",
    },
    {
      id: "E.4",
      title: "🚶 E.4 — A Ponte Que Sincronizou a Multidão",
      subtitle: "Millennium Bridge, 2000 — o passo que virou pêndulo",
      desc: "Londres inaugurou sua elegante ponte de pedestres sobre o Tâmisa para celebrar o novo milênio. No dia da abertura, milhares atravessaram — e a ponte começou a balançar de um lado para o outro. Quanto mais gente, mais balanço. Dois dias depois, foi fechada.",
      principal: "Ao sentir o piso oscilar de leve, cada pessoa abria mais as pernas e ajustava o passo para não perder o equilíbrio. Muitas acabavam pisando no mesmo ritmo do balanço e, todas juntas, empurravam a ponte sem querer. Sem perceber, a multidão virou um motor empurrando a ponte lateralmente, num ciclo que se realimentava (excitação lateral sincronizada).",
      secreta1: "O Apelido: os londrinos a batizaram de 'Wobbly Bridge' — a Ponte Bamba. O nome pegou mais que o oficial.",
      secreta2: "A Cura: quase dois anos, 37 amortecedores viscosos e uns 50 amortecedores de massa sintonizada depois, ela reabriu. E nunca mais balançou daquele jeito. Hoje é uma das travessias mais amadas de Londres.",
      dica: "💡 Pessoas também são carga dinâmica: caminham, correm, dançam — e podem, sem querer, entrar em ritmo com a estrutura. Frequência própria não é detalhe: é destino.",
      licao: {
        runaId: "0.3",
        texto: "A mesma sabedoria da runa do vento vale para multidões: toda estrutura tem um ritmo natural, e o projeto precisa afastá-lo do ritmo de quem a usa — ou amortecê-lo, como fizeram os curandeiros da Ponte Bamba.",
      },
      fechamento: "Até o passo mais leve derruba gigantes, quando mil passos batem juntos.",
    },
    {
      id: "E.5",
      title: "🗼 E.5 — A Torre Que Tropeçou e Virou Lenda",
      subtitle: "Pisa, 1173 — o erro que o mundo aprendeu a amar",
      desc: "Na Itália, os construtores de um campanário de mármore ergueram uns três andares, e o chão mole — argila e areia, sob uma fundação rasa de apenas três metros — já começava a ceder sob o peso. Então as guerras de Pisa pararam a obra por quase cem anos… e, em silêncio, o solo continuou trabalhando debaixo da torre. Quando a construção recomeçou, a torre passou a se inclinar, século após século, até os engenheiros do fim do século XX conseguirem segurá-la. E depois disso ela até 'desentortou' sozinha mais uns 4 centímetros!",
      principal: "Fundação rasa demais sobre solo mole e desigual: o lado sul afundou mais que o norte, e cada andar novo aumentava o peso e o desaprumo. Os construtores seguintes até curvaram o eixo da torre tentando compensar — por isso ela tem um leve formato de banana.",
      secreta1: "O Resgate Moderno: a torre ficou fechada de 1990 a 2001. Primeiro os engenheiros testaram cintas de aço e centenas de toneladas de chumbo como contrapeso. Depois, entre 1999 e 2001, tiraram solo com todo o cuidado de baixo do lado ALTO da fundação e deixaram a torre 'cair de volta' quase meio metro (cerca de 45 centímetros no topo). Ela está estável — e ainda torta, como o mundo a quer.",
      secreta2: "Sorte de Séculos: cálculos modernos mostram que a torre esteve várias vezes à beira do colapso. E o que a salvou foi justamente a obra ter parado! As guerras interromperam a construção por décadas, e nesse tempo o solo argiloso foi se apertando sob o peso e ficando mais firme. Se tivessem construído tudo de uma vez, o chão teria cedido. O charme sobreviveu por pouco — e por muito socorro.",
      dica: "💡 Nenhuma estrutura é mais forte que o chão que a segura. Investigar o solo antes de fundar não é gasto: é a diferença entre monumento e ruína.",
      licao: {
        runaId: "0.7",
        texto: "A runa do equilíbrio conta a mesma história: peso mal distribuído sobre apoio desigual gera tombamento. Fundações profundas até o solo firme teriam feito de Pisa… apenas mais um campanário reto e esquecido.",
      },
      fechamento: "Pisa ensina rindo o que outras ruínas ensinaram chorando.",
    },
    {
      id: "E.6",
      title: "⛵ E.6 — O Navio Que Afundou na Estreia",
      subtitle: "Vasa, 1628 — o orgulho mais pesado que o lastro",
      desc: "O rei da Suécia encomendou um dos navios de guerra mais bem armados do seu tempo, com 64 canhões, a maioria de bronze, enfileirados em DUAS cobertas, e tinha pressa. Conta-se que ele exigiu a segunda coberta no meio da obra, mas os arqueólogos examinaram o casco tábua por tábua e não acharam nenhum remendo. O perigo já estava no desenho: peso demais lá em cima, casco estreito demais e pouco lastro lá embaixo. O Vasa zarpou majestoso diante de toda Estocolmo e navegou cerca de 1300 metros. Na primeira rajada de vento, deitou de lado e voltou a se aprumar. Na segunda, deitou de novo, e a água entrou pelas portinholas dos canhões de baixo, que estavam abertas para a salva de tiros da festa. Em minutos, o navio afundou diante da multidão.",
      principal: "Estabilidade é uma disputa entre o peso lá em cima e o empurrão da água cá embaixo: quanto mais baixo o peso e mais largo o casco, mais forte o navio se endireita quando tomba de lado. O Vasa perdeu nas duas frentes: canhões e madeiramento pesados demais no alto, pouco espaço para lastro no fundo e um casco estreito demais. Bastou o vento deitá-lo de lado para a água entrar pelas portinholas dos canhões. O orgulho do rei pesou mais.",
      secreta1: "O Teste Ignorado: antes da viagem, trinta homens correram de um bordo ao outro do convés — o navio balançou tanto que o teste foi interrompido. Zarparam mesmo assim. O rei estava longe, em guerra, e cobrava pressa. Ninguém na época sabia calcular a estabilidade de um navio. E quem teria coragem de segurar no porto a joia da coroa sem uma ordem dele?",
      secreta2: "A Ressurreição: em 1961, após 333 anos no fundo gelado do porto, o Vasa foi içado quase intacto. Hoje é o museu mais visitado da Escandinávia — o fracasso virou tesouro.",
      dica: "💡 Mudar o projeto no meio da obra sem recalcular o conjunto é convidar a física para o naufrágio. E nenhum teste reprovado deve ser silenciado por autoridade nenhuma.",
      licao: {
        runaId: "0.7",
        texto: "A runa do equilíbrio rege até os mares: centro de gravidade alto e base leve derrubam navios, torres e empilhamentos igualmente. Quem faz o teste — e respeita o resultado — não afunda na estreia.",
      },
      fechamento: "O mar não reconhece coroas: reconhece centros de gravidade.",
    },
    {
      id: "E.7",
      title: "🌉 E.7 — A Redenção",
      subtitle: "Monte a ponte que a Ilha nunca conseguiu erguer",
      simulador: true, // runa especial: sem XP de leitura — o desafio é o simulador
      desc: "No coração da Ilha jaz um vão que nunca foi vencido. Os fantasmas dos seis erros rondam cada peça do estaleiro: o solo mole de Pisa, o peso subestimado e as barras mal travadas de Quebec, a lâmina fina da Gertie... Escolha fundação, estrutura e tabuleiro com sabedoria — e erga a ponte que redime todas as quedas.",
      principal: "Aqui não há crônica pra ler — há uma ponte pra construir. Cada peça amaldiçoada repete um erro famoso das runas negras, e só a combinação sábia sobrevive aos três julgamentos: os pedestres, as carroças e a tempestade.",
      dica: "💡 Se a ponte cair, repara em COMO ela caiu — cada colapso aponta exatamente pra crônica que ensina a evitá-lo.",
      fechamento: "Quem aprende com as quedas dos outros constrói pontes que não caem.",
    },
  ],
};

// ---------- Guardião da Ilha (o Cronista) ----------
guardioesPorBloco.ilha = {
  nome: "O Cronista Caído",
  emoji: "🕯️",
  falas: {
    saudacao: "Aproxima-te da vela, viajante... Eu registro os erros que o orgulho tentou apagar. Lê estas crônicas sombrias — cada queda aqui escrita salvou mil obras lá fora.",
    emProgresso: "Sim... tu lês sem desviar os olhos. É preciso coragem pra aprender com ruínas. As crônicas restantes ainda sussurram — volta a elas.",
    quaseLa: "Resta uma única crônica sem leitura... Termina-a, e nenhum erro desta ilha te pegará desprevenido no mundo dos vivos.",
    completo: "Leste todas as quedas... e te ergueste com elas. A Ilha nada mais tem a te ensinar — apenas a te agradecer. Constrói o que nós não conseguimos.",
  },
};
