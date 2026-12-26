/**
 * REINO 2 — 🏙️ Condado de MecTec (bloco2)
 * Cidade de Comerciantes e Pontes Técnicas
 *
 * Tudo deste reino num lugar só, nesta ordem:
 *  1. o quadro do mapa e a lista das runas  (reinosDados)
 *  2. o brasão                               (brasoesPorBloco)
 *  3. o texto completo de cada runa (6 runas: 2.1 a 2.6)  (dadosEspecificosCards)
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
  "id": "bloco2",
  "num": 2,
  "title": "🏙️ Bloco 2 — Condado de MecTec",
  "subtitle": "Cidade de Comerciantes e Pontes Técnicas",
  "hex": "#e0a83e",
  "subtemas": [
    {
      "id": "2.1",
      "title": "📏 2.1 — A Régua Mágica"
    },
    {
      "id": "2.2",
      "title": "🌬️ 2.2 — O Peso Invisível"
    },
    {
      "id": "2.3",
      "title": "💔 2.3 — O Ponto de Ruptura"
    },
    {
      "id": "2.4",
      "title": "🧭 2.4 — A Bússola das Direções"
    },
    {
      "id": "2.5",
      "title": "⏳ 2.5 — O Tempo da Força"
    },
    {
      "id": "2.6",
      "title": "🔬 2.6 — O Laboratório do Aprendiz"
    }
  ]
});

// ---------- 2. Brasão ----------
brasoesPorBloco[2] = {
  "campo": "#b45309",
  "campoEscuro": "#6b2f04",
  "borda": "#fff2c4",
  "carga": "regua",
  "lema": "MENSURA ET VIS"
};

// ---------- 3. Texto completo de cada runa ----------
Object.assign(dadosEspecificosCards, {
  "2.1": {
    "title": "📏 2.1 — A Régua Mágica",
    "subtitle": "A busca da exatidão dimensional das coisas",
    "desc": "Antes de calcular uma força, você precisa saber exatamente onde ela atua. A medição precisa impede que as colunas fiquem desalinhadas no espaço.",
    "principal": "No antigo Egito, a unidade padrão de comprimento era o côvado real, com cerca de 52 cm, dividido em 7 palmos. A ideia de côvado vem do antebraço humano, do cotovelo à ponta dos dedos. Muita gente conta que era o braço do próprio Faraó, mas não há prova disso. Pense: se fosse o braço de cada Faraó, a medida mudaria a cada novo rei. Só que as réguas antigas que chegaram até nós medem quase o mesmo durante séculos! E tem mais: 52 cm é mais comprido que o antebraço da maioria dos adultos. Meça o seu e compare!",
    "secreta1": "Mudou o Rei, Mudou a Régua? Muita gente conta que, a cada novo Faraó, todas as réguas do império eram cortadas no tamanho do braço dele. Mas os arqueólogos encontraram réguas de reinados diferentes que medem quase o mesmo, com diferença de poucos milímetros! Faz sentido: uma medida só serve se NÃO muda. Imagine erguer uma pirâmide com a régua trocando de tamanho no meio da obra! E nem todas eram de madeira: as do dia a dia eram, mas os egípcios também faziam réguas de pedra, e até de madeira coberta de ouro! Algumas foram colocadas em túmulos, junto com os tesouros dos mortos. Por que alguém levaria uma régua para a outra vida? Para um arquiteto egípcio, sua régua era motivo de orgulho!",
    "secreta2": "A Polegada de Três Grãos: um antigo estatuto inglês da Idade Média dizia que uma polegada valia três grãos de cevada, secos e redondos, postos em fila. Muitos livros dizem que foi o rei Eduardo II, em 1324, mas os historiadores não têm certeza da data nem do rei. E pense bem: será que todo grão de cevada tem exatamente o mesmo tamanho?",
    "dica": "💡 Coluna fora do prumo é perigosa: se o topo se desloca, o peso que ela carrega deixa de descer bem pelo eixo e cria um momento fletor (força × distância) extra na base. Numa coluna que carrega 500 toneladas, cada centímetro de desvio soma 5 toneladas-força × metro de momento! Por isso as normas obrigam o engenheiro a calcular o prédio como se ele já estivesse um pouquinho torto. Meça três vezes, corte uma!",
    "desafio": "No simulador, descubra quantas posições do cursor acendem a mensagem de tolerância. Agora imagine uma régua marcada só de 5 em 5 mm, ou só em palmos egípcios (uns 7,5 cm): daria para garantir esse ±1 mm com ela? O que uma régua precisa ter para medir com essa exatidão?",
    "fechamento": "A régua divide o domínio da física e o desastre do colapso."
  },
  "2.2": {
    "title": "🌬️ 2.2 — O Peso Invisível",
    "subtitle": "Pressão atmosférica, gravidade e ventos de cisalhamento",
    "desc": "O ar parece leve, mas em massa gigante se torna uma muralha em movimento que empurra as fachadas dos nossos arranha-céus.",
    "principal": "O ar acima de você exerce uma força de aproximadamente 10 toneladas por cada metro quadrado de solo, mas você não é esmagado porque tem a mesma pressão dentro do corpo!",
    "secreta1": "Os Cavalos de Magdeburgo: em 1654, na cidade de Ratisbona, Otto von Guericke mostrou ao imperador o poder do vácuo. Alguns anos depois, em Magdeburgo, cidade onde era prefeito, ele encaixou duas meias-esferas de cobre, tirou o ar de dentro com uma bomba e mandou dois grupos de 8 cavalos puxarem, um para cada lado. Os cavalos quase nunca conseguiam separá-las! Nas poucas vezes em que conseguiam, as metades se soltavam com um estrondo comparado a um tiro de canhão. Mas bastava abrir uma torneirinha e deixar o ar entrar para que elas se separassem com facilidade. Se lá dentro não havia nada, quem estava segurando as metades juntas: o metal... ou o ar?",
    "secreta2": "Pontes na Lua: A pedra não fica mais forte na Lua: ela aguenta exatamente a mesma força que aqui. O que muda é o peso: lá, cada quilo puxa para baixo cerca de 6 vezes menos. Por isso, uma laje de pedra apoiada entre duas margens poderia receber mais de 6 vezes mais massa do que na Terra, porque até o peso dela mesma fica mais leve! Mas atenção: num ARCO de pedra, a surpresa é ao contrário. O arco se sustenta pela forma, não pela força da pedra. Como na Lua tudo fica mais leve na mesma proporção, ele aguentaria praticamente a mesma massa que na Terra.",
    "dica": "💡 Prédios altos não são aerodinâmicos como asas de avião: são 'corpos rombudos'. O vento bate de frente e empurra (pressão), mas, ao contornar as quinas, descola da parede e cria sucções gigantescas nas fachadas laterais e de trás, capazes de puxar janelas e painéis para FORA! E os redemoinhos que se soltam ora de um lado, ora do outro, fazem o prédio balançar de lado, atravessado ao vento.",
    "desafio": "Sobre a pia, encha um copo plástico até a boca, tampe com um cartão, vire de cabeça para baixo segurando o cartão e depois solte a mão. Agora, com um adulto, faça um furinho com uma tachinha no fundo do copo e repita, prevendo antes o que vai mudar. Se a água é a mesma, por que um furinho tão pequeno muda tudo?",
    "fechamento": "As forças que os olhos não veem são as que exigem maior cautela do construtor."
  },
  "2.3": {
    "title": "💔 2.3 — O Ponto de Ruptura",
    "subtitle": "A fronteira final da resistência mecânica",
    "desc": "Todos os materiais do universo têm um limite onde as ligações atômicas simplesmente se rompem. Descubra como prever esse momento fatal.",
    "principal": "O vidro comum aguenta esmagamentos gigantescos, mas é umas 10 vezes mais fraco quando é puxado (tração). Torcer também é puxar, só que na diagonal! E, quando chega ao limite, o vidro quebra sem nenhum aviso: um arranhão microscópico vira o ponto de partida de uma trinca que atravessa a peça num instante.",
    "secreta1": "A Explosão Silenciosa: painéis de vidro temperado podem estourar sozinhos, anos depois de instalados! O culpado pode ser um grãozinho microscópico de sulfeto de níquel preso no miolo do vidro. O resfriamento brusco da têmpera 'congela' esse grão numa forma de cristal instável. Com os anos, seus átomos se rearrumam devagar e o grão incha cerca de 4%. Como o vidro temperado vive esticado por dentro, ele se desfaz em milhares de pedacinhos. O calor do sol acelera essa transformação.",
    "secreta2": "Dúctil vs Frágil: Materiais como o aço dobram muito antes de quebrar (dúcteis), dando tempo de salvar vidas. Materiais como o vidro ou gesso quebram de surpresa (frágeis).",
    "dica": "💡 Material frágil trabalhando dobrado é uma armadilha: o lado que é puxado racha de repente, sem aviso. Por isso o concreto armado ganha um esqueleto de aço por dentro, e as vigas e pisos de vidro são feitos de várias lâminas coladas por uma película plástica: se uma quebra, as outras continuam segurando a peça. Pense nisto: por que uma verga de pedra sobre uma porta antiga não precisa de aço? (Dica: ela é curta, grossa e quase não dobra.)",
    "desafio": "Corte duas tiras iguais de papel de caderno, de uns 2 cm de largura, e faça com a tesoura um piquezinho de 2 mm na borda de uma delas. Puxe as pontas de cada tira até rasgar: onde o rasgo começou e qual foi mais fácil? Use isso para explicar por que o vidraceiro risca o vidro antes de quebrá-lo.",
    "fechamento": "Mapear a falha é desenhar o limite seguro da sobrevivência."
  },
  "2.4": {
    "title": "🧭 2.4 — A Bússola das Direções",
    "subtitle": "Vetores mecânicos e a canalização de forças",
    "desc": "Uma força não é apenas um peso; ela tem uma direção e um sentido. Desviar vetores é o truque de mágica favorito dos arquitetos.",
    "principal": "Os construtores das catedrais góticas lançavam por fora das paredes meios-arcos de pedra inclinados, os arcobotantes, para 'agarrar' o empurrão diagonal das abóbadas e levá-lo até enormes pilares externos, os contrafortes. E aqueles pináculos pontudos no alto dos contrafortes? Não são só enfeite: o peso deles empurra para baixo e ajuda a 'entortar' a força na direção do chão!",
    "secreta1": "Cantos Redondos Salvadores: Prédios com cantos arredondados ou recortados 'enganam' o vento. O ar contorna a torre com mais suavidade, a força de arrasto diminui e ficam mais fracos os redemoinhos que balançam o prédio de um lado para o outro. Quanto diminui? Não existe um número mágico: depende do tamanho da curva, da direção e da velocidade do vento. Por isso os engenheiros testam maquetes da torre em túneis de vento antes de construir. Você aposta em qual forma: quadrada, redonda ou com cantos recortados?",
    "secreta2": "Pontes Rotativas: Algumas pontes rodoviárias não sobem; giram lateralmente sobre um pilar central para desviar o caminho e dar passagem aos mastros dos navios.",
    "dica": "💡 Um vetor diagonal pode ser decomposto em duas forças: uma vertical (que vai para o chão) e outra horizontal (que tenta abrir a parede).",
    "desafio": "Amarre um estojo leve no meio de um barbante e segure uma ponta em cada mão. Afaste as mãos devagar, tentando deixar o barbante perfeitamente reto na horizontal: você consegue, e o que suas mãos sentem quanto mais reto ele fica? Explique usando a ideia de que a força do barbante tem uma parte vertical e outra horizontal.",
    "fechamento": "A força sem rumo destrói; o vetor direcionado ampara."
  },
  "2.5": {
    "title": "⏳ 2.5 — O Tempo da Força",
    "subtitle": "Cargas estáticas permanentes e o impacto dinâmico",
    "desc": "Um peso aplicado suavemente é diferente de um golpe rápido. O tempo de atuação de uma força altera completamente a resposta da matéria.",
    "principal": "O concreto líquido leva 28 dias após ser despejado nas fôrmas para atingir a resistência de projeto oficial, mas continua endurecendo durante décadas!",
    "secreta1": "Argamassa Medieval: Muitas pontes de pedra antigas usavam argamassa de cal, que não endurece só secando. Ela precisa 'respirar' o gás carbônico do ar, que reage com a cal e a transforma de novo em uma espécie de pedra. No miolo de um pilar grosso, onde o ar quase não chega, esse endurecimento pode demorar muitos e muitos anos. Uma ponte que ainda está terminando de endurecer por dentro... e mesmo assim já aguenta carroças! Como isso é possível?",
    "secreta2": "Velocidade Limitada: Se uma colher cair de uma torre altíssima, será que ela fura o teto de um carro? Não! Enquanto cai, a colher bate no ar, e o ar empurra para cima cada vez mais forte, até ela parar de acelerar: é a 'velocidade terminal'. A partir daí, cair de 50 ou de 500 metros dá quase no mesmo. O ar é um freio invisível! Mas atenção: objetos pesados e compactos chegam bem mais rápido ao chão, e mesmo uma colher pode machucar alguém. Por isso, nunca se joga nada do alto de uma torre.",
    "dica": "💡 Cargas vivas que se movem rápido causam vibrações na estrutura. É preciso amortecer para evitar ressonâncias perigosas.",
    "desafio": "Prenda a ponta de um elástico na beirada da mesa com livros por cima, pendure um estojo e meça quanto ele esticou parado. Depois segure o estojo onde o elástico fica sem esticar e solte, com uma almofada embaixo e o rosto longe, enquanto alguém marca o ponto mais baixo. Antes, preveja: quanto a mais ele estica, e por quê, se o peso é o mesmo?",
    "fechamento": "A paciência da matéria vence a impetuosidade do impacto."
  },
  "2.6": {
    "title": "🔬 2.6 — O Laboratório do Aprendiz",
    "subtitle": "Testar maquetes para garantir o sucesso dos gigantes",
    "desc": "Antes de erguer uma torre de 100 metros, ela é construída primeiro dentro do computador: o modelo virtual revela onde as forças se acumulam e onde poderiam surgir fendas. Para prédios altos e esbeltos, uma maquete vai ao túnel de vento. E os gigantes mais complicados vão para a mesa vibratória: um modelo em escala 1:50 da Torre de Xangai, com 632 metros, foi sacudido num laboratório para descobrir onde ele racharia num terremoto.",
    "principal": "Os túneis de vento modernos usam réplicas em miniatura de bairros inteiros para ver como os novos arranha-céus alteram as correntes de ar na rua!",
    "secreta1": "Maquete de Destruição: Como testar uma barragem gigante sem destruí-la? Os engenheiros fazem cilindros com a mesma receita de concreto da barragem e os esmagam em prensas hidráulicas enormes até eles se quebrarem. Também constroem maquetes da barragem em escala reduzida (algumas são carregadas até quebrar, de propósito!) e simulam tudo no computador. Afinal, uma barragem de verdade só pode ser testada uma vez... e ninguém quer que esse teste falhe!",
    "secreta2": "Mesas Sísmicas: plataformas hidráulicas gigantes sacodem modelos de edifícios, e às vezes prédios inteiros em tamanho real! No Japão, a mesa E-Defense, de 20 por 15 metros, já chacoalhou prédios de vários andares reproduzindo tremores gravados em terremotos de verdade. Segredo de engenheiro: o prédio não 'sente' a magnitude do sismo (a energia liberada lá na falha), e sim o quanto o chão debaixo dele balança. Isso depende da distância até a falha e do tipo de solo: no mesmo terremoto, um bairro sobre aterro pode tremer muito mais do que outro sobre rocha, a apenas 2 km dali!",
    "dica": "💡 Um erro detectado no modelo virtual ou de madeira custa uns trocados de cobre. Um erro na obra real custa o colapso do reino.",
    "desafio": "Seja o cientista do laboratório: três torres em cima da mesma mesa que treme. Antes de mexer, aposte: qual delas balança mais com um vaivém rápido, e qual com um vaivém demorado? Teste, anote o ritmo que faz cada uma dançar e ache a regra que liga esse ritmo ao número de andares. Com a sua regra, que ritmo assustaria um prédio de 30 andares?",
    "fechamento": "No pequeno teste se esconde o triunfo da grande obra."
  },
});

// ---------- 4. Julgamento do Reino: 3 perguntas ----------
missoesPorBloco.bloco2 = [
  {
    pergunta: "O que diferencia um material dúctil (como o aço) de um material frágil (como o vidro) na hora de romper?",
    opcoes: ["O dúctil racha sem aviso", "O dúctil se deforma visivelmente antes de romper, dando tempo de reação", "Ambos rompem exatamente da mesma forma"],
    correta: 1,
  },
  {
    pergunta: "Por que os engenheiros decompõem uma força diagonal em componentes vertical e horizontal?",
    opcoes: ["Só para complicar os cálculos", "Para entender separadamente o que a força faz para baixo e para os lados", "Porque forças diagonais não existem na natureza"],
    correta: 1,
  },
  {
    pergunta: "Por que se testam maquetes em laboratório antes de construir a estrutura real?",
    opcoes: ["É uma tradição sem utilidade prática", "Para detectar erros com baixo custo, antes que um erro real cause um colapso caro", "Só para fotos de divulgação"],
    correta: 1,
  },
];

// ---------- 5. Julgamento Supremo: perguntas extras ----------
missoesBossPorBloco.bloco2 = [
  {
    pergunta: "O 'Peso Invisível' estudado no Condado de MecTec se refere a qual tipo de carga?",
    opcoes: ["O peso de pessoas dentro do prédio", "Cargas como o vento e a pressão do ar, que não se veem mas empurram a estrutura", "O peso do próprio ar dentro da sala"],
    correta: 1,
  },
  {
    pergunta: "Por que o 'Tempo da Força' importa tanto — ou seja, por que a velocidade de aplicação de uma carga faz diferença (ex: impacto vs. carga lenta)?",
    opcoes: ["Não importa, só a intensidade da força conta", "Cargas aplicadas rapidamente (impacto) podem gerar efeitos bem mais severos que a mesma carga aplicada devagar", "O tempo só afeta a cor do material"],
    correta: 1,
  },
];

// ---------- 6. Guardião do reino e as falas dele ----------
guardioesPorBloco.bloco2 = {
  nome: "Voltério, o Barão das Engrenagens",
  emoji: "⚙️",
  falas: {
    saudacao: "Precisão, aprendiz, precisão! No Condado de MecTec um milímetro separa o monumento da ruína. Ajusta o monóculo e abre a primeira runa.",
    emProgresso: "As engrenagens já giram a teu favor. Cada runa calibra teu olhar — um instrumento afiado vale por dez chutes.",
    quaseLa: "Resta um único dente na engrenagem do teu saber. Encaixa-o, e o mecanismo do Condado girará completo!",
    completo: "Calibração perfeita! O Condado te reconhece como mestre da medida exata. Nada aqui range sem tua permissão.",
  },
};
