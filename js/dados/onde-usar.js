/**
 * onde-usar.js (dados) — em que lugar do jogo cada runa vira prática (js/leitura/onde-usar.js)
 *
 * Cada runa tem um ou dois lugares, escritos assim: [lugar, "por que ir lá"].
 * Lugares: "ponte:4" ou "torre:102" (Oficina, pelo id do desafio), "bancada" (a Oficina livre),
 * "obra:0" a "obra:6" (Mesa de Projeto de cada reino), "caso:celeiro" (Guilda),
 * "andar:7" (Torre das Eras), "treino" e "salao".
 */
var ONDE_USAR = {
  "0.1": [["obra:0", "Escolha a pedra e a base de uma torre que enxergue o mapa inteiro."]],
  "0.2": [["treino", "O diário guarda, o treino relembra: cinco perguntas por dia, e a que você erra volta depois."]],
  "0.3": [["torre:101", "O vento empurra o mirante. Descubra qual barra não deixa ele deitar."]],
  "0.4": [["caso:celeiro", "Perito também assina embaixo: investigue, escreva o laudo e defenda o que descobriu."]],
  "0.5": [["andar:1", "Oito épocas, do ano 27 a 1919, uma em cada andar. Comece pela arquibancada de Fidenas."]],
  "0.6": [["andar:2", "Trabalhe na cúpula de Florença, erguida sem molde, e descubra como ela se segurou no caminho."]],
  "0.7": [["ponte:2", "As barras empurram para fora, o piso puxa de volta. Quando tudo empata, a ponte fica quieta."]],
  "0.8": [["obra:6", "O arco de pedra da cidadela empurra para os lados. Escolha quem vai segurar esse empurrão."]],
  "0.9": [["ponte:3", "Mande a carroça passar e espie a força dentro de cada barra antes de alguma quebrar."]],

  "1.1": [["caso:estalagem", "Uma rachadura em escada atravessa a parede de tijolos. Descubra de onde ela vem."], ["obra:1", "Escolha a parede do celeiro: amarrada com cinta ou só empilhada?"]],
  "1.2": [["caso:celeiro", "Uma viga de concreto rachou perto do apoio. Procure o que falta lá dentro."]],
  "1.3": [["ponte:1", "Atravesse o riacho com o menor número de barras e veja por que o triângulo não escorrega."], ["torre:101", "Agora em pé: feche o triângulo que segura uma torre no vento."]],
  "1.4": [["obra:6", "O castor escolhe bem onde faz a represa. Escolha o chão da cidadela: rocha, estaca ou solo mole."]],
  "1.5": [["andar:6", "Dois tamanhos de trilho num país só. Veja por que a peça boa é a que encaixa nas outras."]],
  "1.6": [["obra:1", "O telhado do celeiro pode ser de bambu. Confira no laudo o cuidado que ele pede."]],
  "1.7": [["caso:cais", "Caiu um pedaço da marquise. Descubra o que aconteceu com o aço de dentro."]],
  "1.8": [["ponte:4", "Barra comprida e empurrada entorta. Escolha madeira ou aço, inteira ou dividida ao meio."]],

  "2.1": [["obra:2", "Meça o vão com corrente, pela planta antiga ou no olho, e veja quanto custa errar a medida."]],
  "2.2": [["torre:104", "Um mastro, dois ventos e só cabos para segurar. Ache o melhor lugar para prender cada um."]],
  "2.3": [["obra:3", "Aço, ferro forjado ou ferro fundido? Um deles quebra sem avisar."]],
  "2.4": [["ponte:5", "Só existem dois apoios, lá embaixo na rocha. Incline as escoras e leve o peso até eles."]],
  "2.5": [["obra:4", "Cada badalada é um soco no tirante. Escolha um que aguente o sino balançando todo dia."]],
  "2.6": [["bancada", "Sem limite de dinheiro: monte, teste, quebre e tente de novo quantas vezes quiser."], ["obra:2", "Vale a pena pagar pelo ensaio antes de abrir a ponte? Decida com o cofre na mão."]],
  "2.7": [["torre:106", "A torre do sino recebe peso e ventania ao mesmo tempo. Ponha o número do vento para trabalhar."]],
  "2.8": [["obra:3", "A tempestade sacode a ponte pênsil. Escolha cabo, flecha e ancoragem que aguentem a rajada."]],

  "3.1": [["ponte:8", "Cabo só sabe puxar. Pendure a ponte nas torres e use isso a seu favor."], ["torre:104", "Os mesmos cabos, agora segurando um mastro no vento."]],
  "3.2": [["ponte:5", "A escora empurra a rocha, e a rocha empurra de volta com a mesma força."]],
  "3.3": [["andar:5", "Um farol no meio do mar, segurado pelo próprio peso. Ache a pedra e a base que vencem a onda."]],
  "3.4": [["andar:4", "Trabalhe com o próprio Robert Hooke e vire uma corrente de cabeça para baixo."], ["obra:3", "Escolha um cabo que estique e avise antes de romper."]],
  "3.5": [["ponte:7", "Vire a treliça de cabeça para baixo: quem era puxado passa a ser empurrado."]],
  "3.6": [["torre:105", "O guindaste é uma alavanca: quanto mais longe o bloco, mais ele quer tombar tudo."]],
  "3.7": [["andar:4", "Veja como a mola de Hooke virou o número da rigidez que os engenheiros usam até hoje."]],

  "4.1": [["andar:8", "Um tanque de melaço com 15 metros de altura. Faça a conta que ninguém fez."]],
  "4.2": [["obra:3", "Teste a ponte pênsil e repare quanto o cabo estica quando a carga passa."]],
  "4.3": [["ponte:4", "Um dos vilões se esconde na barra comprida: ela entorta muito antes de esmagar."], ["torre:102", "O mesmo vilão nos pés de uma caixa-d'água cheia."]],
  "4.4": [["andar:7", "Um eixo de trem quebrou depois de girar milhares de vezes. Descubra por onde começou."], ["obra:4", "Pendure um sino que aguente dez mil badaladas."]],
  "4.5": [["ponte:12", "Segura e econômica: gaste o material caro só onde ele faz falta."]],
  "4.6": [["ponte:8", "Madeira e cabo na mesma ponte, cada um fazendo só o que sabe."]],
  "4.7": [["obra:2", "Poucas vigas altas ou muitas baixas? A altura entra ao quadrado na conta, e o cofre percebe."]],
  "4.8": [["caso:celeiro", "Por que a rachadura sai inclinada perto do apoio? O círculo que você viu explica."]],

  "5.1": [["torre:105", "O bloco quer girar o guindaste. Ache onde pôr os pés para os giros empatarem."]],
  "5.2": [["torre:106", "Peso e vento na mesma torre. Desenhe o caminho de cada inimigo até o chão."]],
  "5.3": [["obra:5", "Um mirante para fora do penhasco: engaste, tirante ou só apoiado na borda?"], ["ponte:10", "Um apoio no meio do rio muda a ponte inteira. Experimente."]],
  "5.4": [["ponte:6", "Dez metros de vão e o sino por cima: veja quanto a altura da treliça ajuda."], ["ponte:9", "Escoras transformam um vão grande em três pequenos."]],
  "5.5": [["andar:1", "Em Fidenas, a carga viva era uma multidão. Descubra o que a arquibancada não aguentou."]],
  "5.6": [["obra:5", "Pague por uma barra a mais e veja o que ela salva quando outra falha."]],
  "5.7": [["ponte:11", "O sino anda e a força muda de barra. Siga o peso de uma margem à outra."]],
  "5.8": [["ponte:10", "Com um pilar no meio, sobra um apoio. Veja como os dois lados se ajudam."]],

  "6.1": [["torre:106", "Peso, vento, flambagem e tombamento juntos: a prova de fogo da Oficina."]],
  "6.2": [["andar:8", "Em Boston, ninguém assinou a conta do tanque. Veja a regra que nasceu daí."]],
  "6.3": [["salao", "Cada reino acende um vitral do castelo. Veja quanto falta para a sua formatura."]],
  "6.4": [["obra:6", "Fundação, arco, muralha e beleza dividindo o mesmo cofre: erga a cidadela."]],
  "6.5": [["caso:arquivo", "Já pintaram três vezes e a parede estraga de novo. Ache a causa antes de gastar outra vez."]],
  "6.6": [["andar:5", "Conheça John Smeaton, que se chamou de engenheiro civil, e ajude a erguer o farol dele."]],
  "6.7": [["andar:6", "Por que existem normas? Comece pela briga dos trilhos na Inglaterra."]],
  "6.8": [["ponte:11", "A Oficina calcula como o computador: corta a ponte em barras e resolve todas de uma vez."]],
  "6.9": [["torre:103", "Caixa vazia e ventania: descubra por que a mais leve é a que quer tombar."]]
};
