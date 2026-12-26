/**
 * REINO 3 — ⚙️ Reino NEXUS (Tendões) (bloco3)
 * Mecânica dos Sólidos e os Elos das Forças
 *
 * Tudo deste reino num lugar só, nesta ordem:
 *  1. o quadro do mapa e a lista das runas  (reinosDados)
 *  2. o brasão                               (brasoesPorBloco)
 *  3. o texto completo de cada runa (6 runas: 3.1 a 3.6)  (dadosEspecificosCards)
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
  "id": "bloco3",
  "num": 3,
  "title": "⚙️ Bloco 3 — Reino NEXUS (Tendões)",
  "subtitle": "Mecânica dos Sólidos e os Elos das Forças",
  "hex": "#9e9e9e",
  "subtemas": [
    {
      "id": "3.1",
      "title": "🩸 3.1 — O Elo Secreto (Tendões)"
    },
    {
      "id": "3.2",
      "title": "🌀 3.2 — A Lei da Reação"
    },
    {
      "id": "3.3",
      "title": "⚙️ 3.3 — A Régua Universal"
    },
    {
      "id": "3.4",
      "title": "🧪 3.4 — A Poção da Elasticidade"
    },
    {
      "id": "3.5",
      "title": "🪞 3.5 — O Espelho das Forças"
    },
    {
      "id": "3.6",
      "title": "🗝️ 3.6 — A Chave-Mestra"
    }
  ]
});

// ---------- 2. Brasão ----------
brasoesPorBloco[3] = {
  "campo": "#3a3540",
  "campoEscuro": "#1c1a20",
  "borda": "#c0c0c0",
  "carga": "engrenagem",
  "lema": "VINCULA OCCULTA"
};

// ---------- 3. Texto completo de cada runa ----------
Object.assign(dadosEspecificosCards, {
  "3.1": {
    "title": "🩸 3.1 — O Elo Secreto (Tendões)",
    "subtitle": "Como as conexões e os nós estabilizam as treliças",
    "desc": "Nenhuma viga trabalha sozinha. Os tendões mecânicos e os nós de união transferem os esforços de tração e compressão por toda a teia rígida.",
    "principal": "Numa treliça metálica, o segredo está nos triângulos: quando as cargas chegam pelos nós, o peso que tentaria dobrar a estrutura se transforma em forças puras de puxar ou empurrar ao longo das barras! E os nós? No modelo dos engenheiros, eles são simples dobradiças, que não seguram giro nenhum.",
    "secreta1": "Kigumi Japonês: os carpinteiros japoneses ergueram pagodes de cinco andares que aguentam terremotos há mais de mil anos. O esqueleto é feito de encaixes de madeira, peças que se prendem umas nas outras como um quebra-cabeça. Muita gente jura que não há nenhum prego. É lenda: os carpinteiros também usavam pregos de ferro forjados um a um, os wakugi, em partes como os beirais. E contra o tremor? Os encaixes não travam. Eles deixam cada andar balançar e escorregar um pouquinho, e o atrito entre as peças vai 'comendo' a energia do terremoto. No centro há um enorme pilar, o shinbashira, e os engenheiros ainda discutem exatamente como ele ajuda. Às vezes, ser flexível é mais forte do que ser rígido!",
    "secreta2": "Os Rebites de Eiffel: A Torre Eiffel foi montada com 2,5 milhões de rebites de ferro aplicados em brasa. Ao esfriar, o ferro se contraiu, apertando as peças com pressões brutais.",
    "dica": "💡 Pense nos cabos de aço como os tendões do corpo: eles não aguentam compressão (ficam frouxos), mas suportam trações colossais.",
    "desafio": "Monte um quadrado com 4 tiras de papelão presas nos cantos por colchetes bailarina e empurre um canto: ele vira losango. Estique um barbante numa diagonal, amarrado nos cantos, e empurre de um lado e depois do outro: por que ele só segura num sentido? Quantos barbantes você precisa para travar o quadrado nos dois?",
    "fechamento": "O elo forte distribui a força; o nó firme une o esqueleto."
  },
  "3.2": {
    "title": "🌀 3.2 — A Lei da Reação",
    "subtitle": "Ação e reação no combate eterno contra o solo",
    "desc": "Se o prédio empurra o solo para baixo, o solo precisa ter energia rúnica suficiente para empurrar o prédio de volta com a mesma força exata.",
    "principal": "Quando você dá um passo na terra, o planeta inteiro empurra a sola do seu pé para cima com exatamente a mesma força que você faz para baixo!",
    "secreta1": "O Coice da Catapulta: ação e reação! Toda máquina de arremesso leva um tranco de volta ao disparar. O onagro, uma catapulta romana, dava um solavanco tão violento que, segundo o escritor romano Amiano Marcelino, uma base de pedra embaixo dele se despedaçava. Por isso ele ficava sobre torrões de terra ou tijolos, que amortecem o golpe. Já os grandes trabucos medievais de contrapeso tinham armações enormes que balançavam no disparo, e alguns até ganharam rodas para que a máquina pudesse se mexer. Por que será que deixar a máquina se mover pode ser melhor do que prendê-la com força ao chão?",
    "secreta2": "Prédios de Ventosa: num furacão, o vento que passa por cima do telhado o puxa para cima, como a asa de um avião! Por isso, em zonas de furacão, o telhado é amarrado às paredes com cintas de aço, e as paredes são presas à fundação com chumbadores. Tudo forma uma corrente contínua até o chão, e o peso da casa e da fundação segura o telhado. Mas uma corrente é tão forte quanto o seu elo mais fraco: se um só elo falhar, o telhado sai voando.",
    "dica": "💡 O equilíbrio estático exige que a soma de todas as forças verticais e reações das fundações resulte em zero absoluto.",
    "desafio": "De pé numa balança de banheiro, ao lado de uma mesa firme e pesada, anote o número e preveja: ele sobe ou desce se você apertar o tampo para baixo com as mãos, e se empurrar a borda de leve para cima, por baixo? Teste e explique: quem passou a empurrar você, e para que lado?",
    "fechamento": "Empurre a terra com sabedoria, e ela amparará os seus pés."
  },
  "3.3": {
    "title": "⚙️ 3.3 — A Régua Universal",
    "subtitle": "Densidade e o cálculo do peso próprio das coisas",
    "desc": "Um cubo de madeira não pesa o mesmo que um cubo de ferro. Dominar a densidade das substâncias é crucial para não sobrecarregar as colunas.",
    "principal": "O aço estrutural é incrivelmente denso: um metro cúbico deste metal pesa 7,8 toneladas, enquanto o mesmo volume de água pesa apenas 1 tonelada!",
    "secreta1": "Barcos de Concreto: Durante as guerras mundiais, devido à escassez de aço, foram construídos cargueiros inteiros feitos de concreto armado que flutuavam graças ao volume de água deslocado.",
    "secreta2": "A Fumaça Sólida: o aerogel de grafeno criado na China em 2013 é tão absurdamente leve que um bloco dele fica em pé sobre uma flor de cerejeira, ou na pontinha de uma espiga de capim, sem dobrá-la! O esqueleto de carbono pesa menos do que o ar que caberia no mesmo espaço... então por que ele não sai voando como um balão?",
    "dica": "💡 Num prédio de concreto, a maior parte do esforço de uma coluna (muitas vezes três quartos ou mais) serve só para aguentar o peso do próprio prédio acima dela: lajes, vigas, paredes e pisos. Pessoas e móveis pesam bem menos do que você imagina. O maior peso que um prédio carrega é ele mesmo! Leveza com resistência é o Santo Graal.",
    "desafio": "Com uma balança de cozinha, pese o mesmo copo cheio de água, depois de sal, depois de pipoca, descontando o copo vazio (200 mL de água devem dar uns 200 g: confira!). Se uma coluna tivesse de sustentar um bloco de cada, todos do mesmo tamanho, qual pediria a coluna mais forte, e quantas vezes mais que a da pipoca?",
    "fechamento": "A balança justa equilibra a matéria densa e a geometria leve."
  },
  "3.4": {
    "title": "🧪 3.4 — A Poção da Elasticidade",
    "subtitle": "A Lei de Hooke e o limite elástico dos metais",
    "desc": "O aço é como uma mola gigante. Desde que você não puxe demais, ele se deforma sob o peso e sempre volta ao tamanho original.",
    "principal": "O aço estrutural é teimosamente rígido: puxe uma barra de 1 metro com toda a força que ela aguenta sem se estragar e ela estica só 1 a 2 milímetros! Mas, até esse limite, ele é elástico no sentido dos engenheiros: se deforma em proporção exata à força (a Lei de Hooke) e volta sempre ao tamanho original quando a força some.",
    "secreta1": "Relógio de Fita: os primeiros relógios portáteis apareceram no início dos anos 1500, logo depois da Idade Média, e eram pendurados no pescoço, não guardados no bolso! Eles funcionavam com uma fita de aço enrolada em espiral, a mola real. Mas a mola tinha um defeito: dava muita força quando estava bem enrolada e pouca quando estava quase solta, e o relógio adiantava ou atrasava. Nada de força constante! Para igualar a força, os relojoeiros usavam o fuso, um cone com um cordão enrolado, que dá mais alavanca justamente quando a mola está mais fraca. Consegue imaginar como um cone resolve isso?",
    "secreta2": "A Mola que Não Voltou: Se você esticar demais uma mola de metal, você ultrapassa o seu 'limite de escoamento' e ela nunca mais volta ao formato original. O mesmo acontece com as vigas metálicas sobrecarregadas: ficam deformadas para sempre. E o elástico de borracha? Ele é um bicho estranho: estica várias vezes o próprio tamanho e quase sempre volta, só fica um pouco mais mole depois do primeiro grande esticão. Ah, e atenção: nada disso é fadiga! Fadiga é o cansaço causado por esforços pequenos repetidos milhões de vezes (você vai enfrentá-la na runa 4.4).",
    "dica": "💡 Garanta sempre que as tensões de serviço do seu projeto fiquem bem abaixo do limite de proporcionalidade elástica do material.",
    "desafio": "No simulador, deixe a rigidez em 4 e ponha a extensão em 2, depois 4, depois 8: o que acontece com a força? Agora pendure num elástico um saquinho e vá pondo 1, 2, 3, 4, 5 punhados iguais de feijão, medindo com a régua quanto ele estica a cada punhado. O elástico segue a mesma regra do cabo do começo ao fim?",
    "fechamento": "Dobrar-se com honra para recuperar a postura é a dança da estabilidade."
  },
  "3.5": {
    "title": "🪞 3.5 — O Espelho das Forças",
    "subtitle": "A simetria espacial e a divisão justa de cargas",
    "desc": "Se o seu prédio for simétrico, o peso se divide de forma idêntica entre as colunas esquerda e direita, trazendo paz imediata ao esqueleto.",
    "principal": "Estruturas simétricas anulam naturalmente os momentos laterais de rotação, facilitando a vida dos construtores!",
    "secreta1": "O Desafio Assimétrico: o Museu Guggenheim de Bilbao, de Frank Gehry, tem curvas tão malucas que foi projetado com o CATIA, um programa criado para desenhar aviões de caça! O computador transformou as maquetes em números, calculou a posição de cada barra da estrutura de aço e o formato exato de cada uma das 33 mil chapas de titânio, e ainda guiou as máquinas que as cortaram. Pense bem: como você explicaria a um ferreiro o formato de uma parede que nunca é reta?",
    "secreta2": "O Peso da Lança: Se uma estátua medieval segurar uma alabarda comprida esticada para um lado, o centro de gravidade do conjunto escorrega para esse lado. Resultado: o pé desse lado passa a carregar mais peso do que o outro. E se o centro de gravidade sair da área entre os pés, a estátua tomba! Por isso os escultores costumam apoiar a ponta da alabarda no chão: ela vira um terceiro apoio e devolve o equilíbrio.",
    "dica": "💡 Se o projeto exigir assimetria, compense adicionando contrapesos ou fundações mais largas do lado mais carregado.",
    "desafio": "Uma viga leve, pendurada em dois cabos iguais, leva 60 kN bem no meio: anote quanto cada cabo estica. Antes de arrastar o peso para 2 m do cabo esquerdo, preveja quantos kN vão para cada lado. Confira e depois deixe a viga reta de novo sem tirar o peso do lugar, mexendo só na grossura do cabo. Que proporção apareceu entre a força e a grossura?",
    "fechamento": "Na divisão igual de deveres estruturais reside a estabilidade do reino."
  },
  "3.6": {
    "title": "🗝️ 3.6 — A Chave-Mestra",
    "subtitle": "Alavancas, momentos e o binário de forças",
    "desc": "Uma força não vale só pelo seu tamanho (medido em newtons; o kg mede massa!). O poder que ela tem de fazer algo girar, chamado momento, depende também da distância até o apoio. Duvida? Tente abrir uma porta empurrando bem pertinho da dobradiça. O momento fletor é o pior pesadelo do iniciante.",
    "principal": "Contam escritores antigos, que viveram séculos depois dele, que o matemático e engenheiro Arquimedes, encantado com as máquinas que multiplicam a força, teria dito: \"Dê-me um lugar onde me apoiar, e eu moverei a Terra!\" Hoje a frase é lembrada como o grito de guerra da alavanca. Mas faça as contas: que comprimento essa alavanca precisaria ter? E onde, no espaço, ficaria o ponto de apoio?",
    "secreta1": "O Guindaste dos Imperadores: os romanos erguiam blocos de várias toneladas com o polyspastos, um guindaste de madeira cheio de polias que multiplicavam a força. O motor? Homens caminhando dentro de uma enorme roda de madeira, como hamsters numa rodinha! Estudiosos de hoje estimam que, com essa roda, o guindaste levantasse cerca de 6 toneladas. E quem eram esses caminhantes? Vitrúvio, o engenheiro romano que descreveu a máquina, escreveu só 'homens'. Podiam ser escravos, trabalhadores livres pagos por dia, ou os dois. A fonte não conta. E você, como descobriria?",
    "secreta2": "O Segredo da Chave de Rodas: É muito mais fácil afrouxar o parafuso enferrujado de um carro se você alongar o braço da chave, pois você gera um momento de rotação muito maior com o mesmo esforço.",
    "dica": "💡 Momento é igual a Força multiplicada pela Distância. Vigas longas sem apoios intermediários geram momentos massivos nas paredes de fixação.",
    "desafio": "Equilibre uma régua de 30 cm sobre um lápis, na marca de 15 cm, e empilhe 2 moedas iguais a 5 cm do lápis: preveja e teste onde 1 moeda sozinha equilibra do outro lado. E se fossem 4 moedas empilhadas no mesmo lugar, onde teria de ficar a moeda solitária, e o que Arquimedes pediria para resolver?",
    "fechamento": "A distância multiplica a força; o mestre domina o braço da alavanca."
  },
});

// ---------- 4. Julgamento do Reino: 3 perguntas ----------
missoesPorBloco.bloco3 = [
  {
    pergunta: "Segundo a Lei da Ação e Reação, quando um prédio empurra o solo pra baixo, o que o solo faz?",
    opcoes: ["Nada, ele só absorve", "Empurra o prédio de volta com a mesma força exata", "Empurra com metade da força"],
    correta: 1,
  },
  {
    pergunta: "Por que cabos de aço são ótimos para tração mas péssimos para compressão?",
    opcoes: ["Eles enferrujam rápido", "Por serem finos e flexíveis, ficam frouxos ao serem comprimidos, mas esticam com firmeza sob tração", "Eles não suportam nenhum tipo de força"],
    correta: 1,
  },
  {
    pergunta: "Por que a maior parte da carga que desce por uma coluna de prédio alto (muitas vezes dois terços ou mais!) vem só do peso do próprio edifício acima dela?",
    opcoes: ["Porque as colunas de baixo são feitas de material mais fraco", "Porque o peso próprio de todos os andares de cima se acumula nelas", "Isso é um mito: as colunas só sustentam pessoas e móveis"],
    correta: 1,
  },
];

// ---------- 5. Julgamento Supremo: perguntas extras ----------
missoesBossPorBloco.bloco3 = [
  {
    pergunta: "Na 'Poção da Elasticidade', o que caracteriza o comportamento elástico de um material?",
    opcoes: ["Ele quebra imediatamente sob qualquer força", "Ele se deforma sob carga, mas volta à forma original quando a carga é removida, até um certo limite", "Ele nunca retorna à forma original"],
    correta: 1,
  },
  {
    pergunta: "O 'Espelho das Forças' ilustra qual princípio?",
    opcoes: ["Que, com carga simétrica, o peso se divide igual entre os dois apoios", "Que forças só existem em pares visualmente idênticos", "Que espelhos mágicos conseguem anular forças estruturais"],
    correta: 0,
  },
];

// ---------- 6. Guardião do reino e as falas dele ----------
guardioesPorBloco.bloco3 = {
  nome: "Seda, a Tecelã dos Tendões de Aço",
  emoji: "🪢",
  falas: {
    saudacao: "Vês estes cabos, aprendiz? Finos como fio de teia, fortes como juramento. No Reino NEXUS aprenderás que puxar também é sustentar. Tece tua primeira runa.",
    emProgresso: "Teu fio ganha têmpera a cada runa. O aço tracionado é honesto: avisa esticando antes de romper. Mas desconfia do vidro e do ferro fundido, que partem quase sem aviso. Escuta o material e segue tecendo.",
    quaseLa: "Um último fio e tua teia estará inteira. Nenhum tendão aguenta sozinho o que a teia completa sustenta!",
    completo: "A teia está tecida e canta ao vento sem se romper. O NEXUS te chama de irmão dos cabos, aprendiz — honra rara.",
  },
};
