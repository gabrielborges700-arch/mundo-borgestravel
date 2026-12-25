/**
 * torre-eras-dados.js — OS TEXTOS DA TORRE DAS ERAS
 * O Mago Aurelius abre uma torre cujos andares são portais para momentos
 * reais da história da engenharia. Cada andar tem 4 cards (o mestre, o
 * problema, o conceito e o legado), uma missão com 3 decisões e uma
 * relíquia que acende um vidro do vitral. O jogo fica em
 * js/expansoes/torre-eras.js.
 *
 * REGRA DOS FATOS: o que é lenda vem dito como lenda, com quem contou.
 * Números antigos (mortos em Fidenas, em Versalhes) vêm como estimativas.
 * As vítimas são tratadas com respeito, sem detalhe mórbido.
 *
 * FORMATO
 *  andar: { numero, id, icone, lugar, ano, titulo, mestre, resumo,
 *           cards: [card x4], missao: { nome, abertura, decisoes: [x3], fecho },
 *           reliquia: { icone, nome, texto }, conquista: { id, nome, desc, icone },
 *           simulacao?: "corrente" | "onda" | "tanque" }
 *  card: { id, icone, titulo, subtitulo, texto[], revelacoes[{titulo,texto}],
 *          dica, pense, desafio?, fechamento }
 *  decisão: { cena, pergunta, opcoes: [{ texto, certa?, consequencia }] }
 */
window.TORRE_ERAS_DADOS = {
  andares: [
    // =================================================================
    {
      numero: 1, id: "fidenas", icone: "🏟️", lugar: "Fidenas, perto de Roma", ano: "27 d.C.",
      titulo: "A Arquibancada de Atílio", mestre: "O Senado romano (o cliente que fez a regra)",
      resumo: "Carga acidental e o apoio no solo: a multidão é a carga mais traiçoeira, e toda carga termina no chão.",
      cards: [
        {
          id: "T1.1", icone: "🪙", titulo: "O Liberto que Tinha Pressa",
          subtitulo: "Quem era Atílio e por que a multidão foi até Fidenas",
          texto: [
            "Atílio era um liberto, um homem que tinha sido escravizado e ganhado a liberdade. Segundo o historiador Tácito, ele resolveu promover lutas de gladiadores em Fidenas, uma cidadezinha a poucos quilômetros de Roma, e ergueu para isso uma arena de madeira.",
            "O momento parecia perfeito para lucrar. O imperador Tibério gostava pouco de espetáculos e eles andavam raros em Roma. Quando se espalhou a notícia de lutas ali perto, gente de todas as idades saiu da cidade para assistir. Tácito escreve, com desprezo, que Atílio não agiu por ser rico nem para agradar a cidade, mas por um lucro mesquinho.",
          ],
          revelacoes: [
            { titulo: "Quem Conta a História", texto: "Quase tudo o que sabemos vem de dois escritores antigos, Tácito, nos Anais, e Suetônio, na vida de Tibério. Os dois escreveram décadas depois e tinham opinião forte sobre o assunto. Por isso os números que eles dão são tratados como estimativas." },
          ],
          dica: "Antes de olhar a madeira, olhe o dono da obra. Pressa e economia em excesso aparecem em quase todo desastre da história.",
          pense: "Se um espetáculo raro atrai muito mais gente do que o normal, que número de pessoas o construtor devia ter usado na conta?",
          fechamento: "A obra começa no projeto, mas o perigo pode começar na intenção.",
        },
        {
          id: "T1.2", icone: "🏟️", titulo: "A Arquibancada que Caiu",
          subtitulo: "O maior desastre de construção do mundo romano",
          texto: [
            "Tácito conta que Atílio construiu o anfiteatro sem fundação firme e com as peças de madeira mal presas umas às outras. No dia do espetáculo, cheio de gente, a estrutura desabou para dentro e para fora, levando o público junto.",
            "Tácito fala em cerca de 50 mil mortos ou feridos, e Suetônio em cerca de 20 mil mortos. São números antigos e podem ter exagero, mas mostram que foi uma tragédia enorme. Pesquisadores que reconstruíram a arena no computador concluíram que um anfiteatro de madeira do tamanho da arena de Verona comportaria uma multidão dessa ordem.",
          ],
          revelacoes: [
            { titulo: "A Ajuda que Veio Depois", texto: "Tácito registra também o outro lado: depois do desabamento, famílias ricas de Roma abriram as casas e pagaram médicos para cuidar dos feridos. A cidade se mobilizou como hoje faria a Defesa Civil." },
          ],
          dica: "Quando uma estrutura cai com gente em cima, o laudo procura sempre três coisas: a carga, as ligações e o apoio. Em Fidenas, as três falharam.",
          pense: "Por que uma arquibancada lotada é mais perigosa do que uma parede de pedra do mesmo tamanho?",
          fechamento: "A plateia aplaude a arena, mas quem a segura é o chão.",
        },
        {
          id: "T1.3", icone: "👥", titulo: "A Carga que Anda",
          subtitulo: "Carga permanente, carga acidental e o caminho até o solo",
          texto: [
            "Toda obra carrega dois tipos de peso. A Carga Permanente é o peso da própria obra, que está sempre ali: madeira, pedra, telhado. A Carga Acidental, também chamada de variável, é o que vem e vai: pessoas, móveis, vento, chuva. Numa arquibancada vazia, a madeira manda. Lotada, quem manda é a multidão.",
            "E a multidão é traiçoeira: muda de lugar, se aperta num canto e, quando todos se levantam ou pulam juntos, bate na estrutura como um martelo. Por isso as normas pedem para arquibancadas uma carga por metro quadrado bem maior do que para um quarto de casa. Todo esse peso desce pelas peças até a fundação, e a fundação entrega tudo ao solo.",
          ],
          revelacoes: [
            { titulo: "O Caminho da Carga", texto: "Os engenheiros chamam de caminho das cargas a rota que cada quilo faz até o chão: do assento para a viga, da viga para o pilar, do pilar para a fundação, da fundação para o solo. Se um elo da corrente falha, todos os de cima perdem o apoio. É a mesma ideia da runa 3.2, A Lei da Reação." },
          ],
          dica: "Calcule a estrutura para a pior arrumação razoável da carga acidental, não para a média. A multidão nunca se distribui como no desenho.",
          pense: "Se mil pessoas pulam no mesmo ritmo numa arquibancada, o peso delas parece maior ou menor do que paradas? Por quê?",
          desafio: "Fique de pé numa balança de banheiro e dobre os joelhos de repente para baixo e para cima. Veja o ponteiro pular além do seu peso.",
          fechamento: "Pedra parada pesa uma vez; gente pulando pesa muitas.",
        },
        {
          id: "T1.4", icone: "📜", titulo: "A Lei que Nasceu do Pó",
          subtitulo: "Como uma tragédia virou regra de construção",
          texto: [
            "Depois de Fidenas, o Senado romano agiu. Segundo Tácito, proibiu que alguém com menos de 400 mil sestércios de patrimônio organizasse lutas de gladiadores e passou a exigir que os anfiteatros fossem construídos sobre terreno de firmeza comprovada. Atílio foi mandado para o exílio.",
            "É uma das primeiras vezes registradas em que um desastre vira regra escrita para construir. A ideia é a mesma das normas técnicas de hoje: aprender com o erro para ele não se repetir. No Brasil, quem organiza as normas é a ABNT, fundada em 1940, e cada NBR guarda dentro dela lições pagas caro por alguém, em algum lugar.",
          ],
          revelacoes: [
            { titulo: "Por que Exigir Dinheiro?", texto: "Exigir patrimônio mínimo parece estranho, mas a ideia do Senado era que o organizador tivesse como responder pelos prejuízos e não fizesse tudo no improviso para lucrar. Hoje a responsabilidade vem de outro jeito: um profissional habilitado assina o projeto e responde por ele." },
          ],
          dica: "Quando ler uma norma e achar uma exigência exagerada, pergunte qual desastre ela evita. Quase sempre existe um.",
          pense: "Qual regra de segurança da sua escola ou do seu prédio você acha que nasceu de algum acidente?",
          fechamento: "Toda norma é uma cicatriz que virou conselho.",
        },
      ],
      missao: {
        nome: "A Arena de Madeira",
        abertura: "Aprendiz, segure meu cajado. Este portal leva a Fidenas, no ano 27. Atílio contratou carpinteiros para erguer uma arena de madeira em poucas semanas, e você vai trabalhar como ajudante deles. O portal não muda o passado, mas o que você decidir aqui fica com você.",
        decisoes: [
          {
            cena: "Atílio aponta um terreno baixo, perto do rio, onde a terra é fofa e úmida. “Aqui é barato e fica pertinho da estrada.”",
            pergunta: "Onde a arena deve se apoiar?",
            opcoes: [
              { texto: "No terreno fofo perto do rio, com estacas curtas de madeira", consequencia: "Aurelius afunda o cajado na lama até a metade. “Com milhares de pessoas em cima, este chão vai ceder. Uma fundação é tão boa quanto o solo que a recebe.”" },
              { texto: "Num terreno firme, mesmo um pouco mais longe e mais caro", certa: true, consequencia: "Aurelius concorda. “Toda carga termina no chão. Escolher o solo é a primeira decisão de qualquer obra, e foi exatamente isso que o Senado passou a exigir depois.”" },
              { texto: "Tanto faz: quem segura a arena é a madeira, não o chão", consequencia: "“Se o apoio cede, a melhor madeira do mundo cai junto”, diz o Mago. “A arquibancada é só o começo do caminho da carga.”" },
            ],
          },
          {
            cena: "O carpinteiro-chefe pergunta para quantas pessoas deve calcular os degraus. Atílio responde: “Faça para gente sentada, quietinha. Madeira custa caro.”",
            pergunta: "Que carga a arquibancada deve aguentar?",
            opcoes: [
              { texto: "Só o peso de pessoas sentadas e paradas, como Atílio quer", consequencia: "“Multidão não fica quieta”, lembra Aurelius. “Ela levanta, grita, pula e se aperta num canto. Calcular só para gente parada é calcular para um público que não existe.”" },
              { texto: "Gente de pé, se mexendo e lotando os degraus, com uma boa folga", certa: true, consequencia: "“Isso é pensar como engenheiro”, diz o Mago. “A carga acidental muda de lugar e de intensidade, e a folga existe porque a gente nunca sabe tudo.”" },
              { texto: "Só o peso da madeira, que é o que fica lá sempre", consequencia: "“Essa é a carga permanente”, explica Aurelius. “Ela é a menor parte da conta numa arquibancada cheia. Quem pesa de verdade é o público.”" },
            ],
          },
          {
            cena: "O portal avança alguns dias. A arena caiu, como contam Tácito e Suetônio. Em Roma, os senadores discutem o que fazer, e um deles pergunta a sua opinião.",
            pergunta: "Que regra o Senado deve criar?",
            opcoes: [
              { texto: "Proibir para sempre qualquer espetáculo em qualquer lugar", consequencia: "“Proibir tudo não ensina nada”, diz Aurelius. “As pessoas vão continuar se reunindo. O que precisa mudar é o jeito de construir.”" },
              { texto: "Exigir terreno firme e um organizador que responda pela obra", certa: true, consequencia: "“Foi o que o Senado fez, segundo Tácito”, conta o Mago. “Terreno de firmeza comprovada e um patrimônio mínimo de 400 mil sestércios para organizar lutas. Atílio foi exilado. Nasceu ali uma das primeiras normas de construção da história.”" },
              { texto: "Deixar como está: foi azar, e azar não se repete", consequencia: "“Não foi azar”, responde Aurelius, sério. “Foi chão fraco, peça mal presa e pressa. Quem chama erro de azar fica livre para errar de novo.”" },
            ],
          },
        ],
        fecho: "Você viu a primeira lição da Torre: toda carga desce até o chão, e a multidão é a carga que mais engana. Atrás do desastre veio uma regra escrita, o avô das nossas normas. Volte comigo. O próximo andar fica em Florença, onde um homem teimoso vai fechar um buraco no céu.",
      },
      reliquia: { icone: "🪨", nome: "Pedra Firme de Fidenas", texto: "Lembra que toda obra começa pelo chão que vai segurá-la." },
      conquista: { id: "torre-andar-1", nome: "Lição de Fidenas", desc: "Concluiu o Andar 1 da Torre das Eras", icone: "🏟️" },
    },
    // =================================================================
    {
      numero: 2, id: "florenca", icone: "⛪", lugar: "Florença", ano: "1420 a 1436",
      titulo: "A Cúpula Sem Molde", mestre: "Filippo Brunelleschi",
      resumo: "Empuxo e tração circunferencial: toda curva empurra para fora, e a obra precisa se segurar em cada etapa.",
      cards: [
        {
          id: "T2.1", icone: "🔧", titulo: "O Ourives Teimoso",
          subtitulo: "Filippo Brunelleschi, o mestre do Andar 2",
          texto: [
            "Filippo Brunelleschi nasceu em Florença em 1377 e começou a vida como ourives, trabalhando com metal e mecanismos delicados. Em 1401 perdeu para Lorenzo Ghiberti o concurso para as portas de bronze do Batistério, e a derrota mudou seu rumo.",
            "Segundo seu biógrafo Antonio Manetti, ele passou anos em Roma medindo e desenhando ruínas antigas, entre elas a cúpula do Panteão. Voltou sabendo mais de construção antiga do que qualquer pessoa da cidade. Em 1418, Florença abriu um concurso para fechar o teto da catedral, e o ourives entrou na disputa.",
          ],
          revelacoes: [
            { titulo: "A Máquina dos Bois", texto: "Para levantar milhões de tijolos e pedras pesadas, Brunelleschi inventou um guindaste movido por bois com um sistema de engrenagens que invertia o sentido do cabo sem precisar virar os animais. Era uma solução de ourives, de quem entendia de mecanismo, aplicada numa obra gigante." },
          ],
          dica: "Muitos grandes engenheiros vieram de outros ofícios. Saber como as coisas funcionam por dentro vale tanto quanto saber fazer contas.",
          pense: "O que um ourives, acostumado a peças pequenas, pode ensinar a quem constrói peças enormes?",
          fechamento: "Quem perde um concurso pode estar ganhando um caminho.",
        },
        {
          id: "T2.2", icone: "🕳️", titulo: "O Buraco no Teto",
          subtitulo: "Um vão que ninguém no mundo sabia fechar",
          texto: [
            "A Catedral de Santa Maria del Fiore estava quase pronta havia décadas, mas tinha um problema: sobre o cruzamento da nave havia um tambor de oito lados com mais de 40 metros de vão, sem teto. A chuva entrava, e ninguém sabia como cobrir aquilo.",
            "O jeito tradicional seria apoiar os tijolos sobre um cimbre, um molde gigante de madeira, até a argamassa secar. Para aquele vão e aquela altura, seria preciso uma floresta inteira, e o próprio molde pesaria uma enormidade. E havia uma regra: o projeto aprovado em 1367 não permitia arcobotantes, os braços de pedra que seguram as catedrais góticas por fora.",
          ],
          revelacoes: [
            { titulo: "A Lenda da Terra com Moedas", texto: "Giorgio Vasari, que escreveu mais de cem anos depois, conta que alguém propôs encher a catedral de terra misturada com moedas, para apoiar a cúpula e depois o povo tirar a terra procurando o dinheiro. Como veio de um biógrafo tardio, trate como lenda. Mas pense no peso dessa montanha sobre o piso." },
          ],
          dica: "Escoramento também tem peso e também precisa de apoio. Numa obra grande, o andaime pode virar uma obra por si só.",
          pense: "Por que um molde de madeira para um vão de 40 metros é um problema tão grande quanto a própria cúpula?",
          fechamento: "Às vezes o problema não é a obra pronta, mas a obra pela metade.",
        },
        {
          id: "T2.3", icone: "🛢️", titulo: "Os Aros do Barril",
          subtitulo: "Como Brunelleschi impediu a cúpula de abrir como uma flor",
          texto: [
            "Uma cúpula pesa para baixo, mas também empurra para fora, como uma tampa de panela que quer escorregar pelas bordas. Cada fatia da cúpula quer tombar para longe do centro.",
            "A cúpula de Florença, construída entre 1420 e 1436, pesa cerca de 37 mil toneladas segundo estimativas do Museu Galileo, com mais de quatro milhões de tijolos. Para ela não se abrir, Brunelleschi embutiu na alvenaria anéis que trabalham como os aros de ferro de um barril: as tábuas querem se afastar, e o aro, esticado, segura todas juntas. Esse esforço tem nome: Tração Circunferencial, ou tração de anel. Ela aparece em toda cúpula, em todo tanque e em todo cano com pressão.",
          ],
          revelacoes: [
            { titulo: "A Espinha de Peixe", texto: "Sem molde por baixo, como os tijolos inclinados não escorregavam enquanto a argamassa secava? Brunelleschi intercalou tijolos em pé, num zigue-zague que lembra uma espinha de peixe. Eles travam cada anel novo nos de baixo, e cada volta se equilibra sozinha antes de fechar. A obra se segura em cada etapa, e não só no fim." },
            { titulo: "O Rival na Mesma Obra", texto: "Ghiberti, o vencedor do concurso de 1401, foi nomeado para dividir a chefia da cúpula. Biógrafos admiradores de Brunelleschi contam que ele se fingiu de doente para mostrar que a obra parava sem ele. É história de fã: trate como lenda." },
          ],
          dica: "Sempre que uma estrutura curva recebe carga, pergunte para onde ela empurra e quem segura esse empurrão. Na cúpula, um anel na base pode segurar tudo, puxado como um cinto.",
          pense: "Por que um balão de festa costuma rasgar em volta, e não de cima para baixo?",
          desafio: "Vire uma tigela plástica fina de boca para baixo e aperte o topo. Depois passe um elástico justo em volta da borda e aperte de novo. O que mudou na borda?",
          fechamento: "Quem domina o empurrão para fora domina o céu de pedra.",
        },
        {
          id: "T2.4", icone: "🌸", titulo: "A Cúpula que Ainda Está Lá",
          subtitulo: "O legado de Florença e as rachaduras vigiadas",
          texto: [
            "A cúpula foi fechada em 1436 e está de pé até hoje, quase seis séculos depois. Continua sendo a maior cúpula de alvenaria do mundo. Ela ensinou três ideias que você vai reencontrar em todo o Reino: a obra precisa se segurar em cada etapa, toda curva empurra para fora, e um anel bem colocado pode segurar esse empurrão.",
            "Ela não é perfeita. Tem rachaduras antigas, algumas abertas há séculos, e engenheiros italianos as acompanham com instrumentos há décadas. Saber que uma estrutura tem fissuras não é motivo de pânico: o importante é saber se elas crescem, por quê e o que fazer. É exatamente o trabalho da Guilda dos Peritos.",
          ],
          revelacoes: [
            { titulo: "O Segredo Guardado", texto: "Brunelleschi desconfiava de quem pudesse copiar suas ideias e deixou poucos desenhos. Até hoje os pesquisadores discutem detalhes de como ele fez a cúpula. Conhecimento que não é escrito corre o risco de morrer com o mestre." },
          ],
          dica: "Uma fissura antiga e parada pode ser só uma cicatriz. Uma fissura que cresce é um aviso. Para saber qual é qual, é preciso medir com o tempo.",
          pense: "Por que um engenheiro de hoje gostaria tanto de ter os cadernos de Brunelleschi?",
          fechamento: "Seis séculos de pé: a melhor prova de que a conta estava certa.",
        },
      ],
      missao: {
        nome: "A Cúpula Sem Molde",
        abertura: "Aprendiz, segure meu cajado e não solte. Este portal leva a Florença, no ano de 1420. A catedral está pronta há décadas, mas tem um buraco no teto do tamanho de uma praça. Ninguém no mundo sabe fechar um vão assim. Um ourives baixinho e teimoso diz que sabe. Você vai trabalhar com ele.",
        decisoes: [
          {
            cena: "Brunelleschi aponta o tambor de oito lados: “Os mestres querem um molde de madeira para apoiar os tijolos até a argamassa secar. Faça as contas, aprendiz.” Aurelius sussurra: “Para um vão de mais de 40 metros, quantas florestas seriam precisas?”",
            pergunta: "Como sustentar os tijolos enquanto a argamassa seca?",
            opcoes: [
              { texto: "Um molde gigante de madeira, como sempre se fez", consequencia: "O Mago mostra a conta: o molde seria tão pesado que precisaria de fundação própria, e a Corporação da Lã, que paga a obra, recusa o custo. Escoramento também é carga." },
              { texto: "Encher a nave de terra com moedas, para o povo tirar depois", consequencia: "“Vasari conta que alguém propôs isso mesmo!”, ri Aurelius. “Mas quanto pesaria essa montanha sobre o piso da catedral? E quanto tempo para tirar tudo?”" },
              { texto: "Construir em anéis que se seguram sozinhos, com tijolos em espinha de peixe", certa: true, consequencia: "Brunelleschi sorri. Cada anel se trava no de baixo e se equilibra antes de fechar a volta. A obra se segura em cada etapa." },
            ],
          },
          {
            cena: "A cúpula sobe e o tambor começa a receber o empurrão. Brunelleschi: “Sinto a pedra querendo abrir, como as tábuas de um barril.”",
            pergunta: "Como segurar o empurrão para fora?",
            opcoes: [
              { texto: "Contrafortes gigantes por fora, como nas catedrais góticas", consequencia: "A Corporação lembra que o projeto aprovado em 1367 não permite arcobotantes. Uma solução também precisa respeitar as regras e a forma combinada." },
              { texto: "Anéis embutidos na alvenaria, como aros de barril", certa: true, consequencia: "Certo. O anel trabalha em tração circunferencial e fecha o cinto em volta da cúpula. Você ganha a relíquia Aro de Florença." },
              { texto: "Paredes mais grossas, sem mais nada", consequencia: "O Mago mostra que mais peso também empurra mais para fora. Engrossar ajuda pouco se ninguém segura o empurrão." },
            ],
          },
          {
            cena: "Chega a notícia: Ghiberti vai dividir a chefia. Aurelius: “Os biógrafos dizem que Brunelleschi se fingiu de doente para provar que a obra parava sem ele. É lenda de fã, mas a lição é real.”",
            pergunta: "Como registrar o método para a obra não depender de um homem só?",
            opcoes: [
              { texto: "Guardar segredo, como Brunelleschi costumava fazer", consequencia: "“E se o mestre adoecer de verdade?”, pergunta Aurelius. “Até hoje discutimos como ele fez certas partes, porque ele deixou pouco escrito.”" },
              { texto: "Desenhar o método em pergaminho e ensinar aos mestres de obra", certa: true, consequencia: "“Isso é memória técnica”, diz o Mago. “Projeto, desenho e registro fazem a obra sobreviver a quem a pensou.”" },
              { texto: "Deixar cada pedreiro fazer do seu jeito", consequencia: "“Cada anel de um jeito, e a cúpula vira uma colcha de retalhos”, responde Aurelius. “Uma obra grande precisa de um método só.”" },
            ],
          },
        ],
        fecho: "A cúpula ficou pronta em 1436 e está de pé até hoje. Você viu três ideias que vai reencontrar em todo o Reino: a obra precisa se segurar em cada etapa, toda curva empurra para fora, e o conhecimento que não é escrito morre com o mestre. O próximo andar fica em Roma, e lá o chão é que vai trair o artista.",
      },
      reliquia: { icone: "⭕", nome: "Aro de Florença", texto: "O cinto que segura o empurrão para fora de toda cúpula e todo tanque." },
      conquista: { id: "torre-andar-2", nome: "Herdeiro de Florença", desc: "Concluiu o Andar 2 da Torre das Eras", icone: "⛪" },
    },
    // =================================================================
    {
      numero: 3, id: "roma", icone: "🔔", lugar: "Roma", ano: "1638 a 1646",
      titulo: "Os Campanários de Bernini", mestre: "Gian Lorenzo Bernini",
      resumo: "Recalque e fissuras: quando o chão cede, a parede escreve o aviso, e a culpa precisa de investigação, não de fofoca.",
      cards: [
        {
          id: "T3.1", icone: "🗿", titulo: "O Artista do Papa",
          subtitulo: "Gian Lorenzo Bernini, o mestre do Andar 3",
          texto: [
            "Gian Lorenzo Bernini foi o escultor mais famoso da Roma do século XVII. Suas estátuas parecem se mexer, e o papa Urbano VIII, da família Barberini, era seu grande protetor. Para a Basílica de São Pedro, Bernini fez o enorme baldaquino de bronze sobre o altar.",
            "Em fevereiro de 1629, dias depois da morte do arquiteto Carlo Maderno, Urbano nomeou Bernini arquiteto da obra de São Pedro. Era uma honra gigante para um homem de trinta anos que tinha começado como escultor. Mas escultura e fundação são assuntos diferentes, e Roma ia lembrar isso a ele.",
          ],
          revelacoes: [
            { titulo: "Artista e Engenheiro", texto: "Naquela época não havia curso de engenharia. Arquitetos, escultores e mestres de obra aprendiam construção na prática. Por isso a mesma pessoa podia desenhar uma estátua e uma torre, com acertos e erros." },
          ],
          dica: "Talento numa área não substitui conhecimento em outra. Um bom projetista sabe quando chamar quem entende de solo.",
          pense: "Por que uma torre de sino exige mais da fundação do que uma estátua, mesmo muito pesada?",
          fechamento: "A fama sobe rápido; a torre sobe devagar e cobra a fundação.",
        },
        {
          id: "T3.2", icone: "🔔", titulo: "As Torres que Racharam a Fachada",
          subtitulo: "O campanário que Roma derrubou",
          texto: [
            "Maderno tinha deixado na fachada de São Pedro as bases de duas torres de sino que nunca terminou. Em 1638, Urbano VIII encarregou Bernini de completá-las e pediu torres mais altas e mais ricas, com cerca de 65 metros acima do topo da fachada. A torre do lado sul subiu quase inteira.",
            "Em 1641 surgiram grandes rachaduras na fachada e na abóbada da Loggia das Bênçãos, e Roma inteira comentou que o peso da torre estava afundando a basílica. A obra parou. Depois da morte de Urbano, o novo papa, Inocêncio X, mandou examinar o caso e, em fevereiro de 1646, ordenou a demolição da torre.",
          ],
          revelacoes: [
            { titulo: "De Quem Era a Culpa?", texto: "Na época, Bernini levou a culpa. Estudos modernos, como o da historiadora Sarah McPhee, apontam que a responsabilidade maior era das fundações que o próprio Maderno tinha feito e do papa que exigiu uma torre cada vez mais alta e pesada. A falta de dinheiro da Guerra de Castro também pesou para a obra parar." },
          ],
          dica: "Quando uma obra antiga recebe mais carga do que foi pensada para ter, a primeira pergunta é: a fundação foi feita para isso?",
          pense: "Se a fundação foi feita por outro arquiteto, décadas antes, quem deveria conferir se ela aguenta a torre nova?",
          fechamento: "Torre nova em fundação velha é pergunta que precisa de resposta antes da primeira pedra.",
        },
        {
          id: "T3.3", icone: "📏", titulo: "O Chão que Cede Devagar",
          subtitulo: "Recalque diferencial e as fissuras que apontam",
          texto: [
            "Todo prédio afunda um pouco quando é construído, porque o solo se aperta embaixo do peso. Isso se chama Recalque. Se a obra inteira desce por igual, quase nada racha. O perigo é o Recalque Diferencial: um lado desce mais que o outro, e as paredes são torcidas no meio.",
            "Bernini se defendeu dizendo que o movimento da fachada era assentamento, o chão se acomodando. Em parte tinha razão: era o solo cedendo sob um peso novo. Nas alvenarias, o recalque diferencial costuma deixar fissuras inclinadas, que sobem apontando para o lado que afundou mais, muitas vezes em escada pelas juntas dos tijolos.",
          ],
          revelacoes: [
            { titulo: "O Capítulo P.4", texto: "Esse padrão de fissura está no Manual do Perito, capítulo P.4, O Chão que Afunda de um Lado, e aparece no Caso da Parede da Estalagem da Guilda. A Torre conta a história; a Guilda treina o olho." },
          ],
          dica: "Fissura inclinada em parede de tijolo? Procure de que lado ela desce. Esse lado costuma estar se afastando para baixo.",
          pense: "Por que uma torre alta colada numa fachada comprida é uma combinação perigosa para o recalque diferencial?",
          desafio: "Apoie um livro grosso sobre duas esponjas iguais. Depois troque uma das esponjas por uma mais mole. O que acontece com o livro e com o que estiver em cima dele?",
          fechamento: "O chão fala devagar, mas a parede traduz em linhas.",
        },
        {
          id: "T3.4", icone: "⚖️", titulo: "O Julgamento da Torre",
          subtitulo: "Peritos, rivais e a volta por cima de Bernini",
          texto: [
            "Inocêncio X entregou o caso à Congregação da Fábrica de São Pedro, um grupo que examinou a situação da basílica. Arquitetos deram opiniões, e o maior rival de Bernini, Francesco Borromini, o criticou diante do papa, segundo o biógrafo Filippo Baldinucci. A torre foi derrubada em 1646 e os bens de Bernini foram retidos como garantia contra novos danos.",
            "Bernini não desistiu. Em 1651 terminou a Fonte dos Quatro Rios, na Praça Navona, com um obelisco apoiado sobre uma rocha de mármore oca, provando que sabia lidar com grandes estruturas. Anos depois desenhou a colunata da própria Praça de São Pedro, que está lá até hoje.",
          ],
          revelacoes: [
            { titulo: "A Verdade Revelada pelo Tempo", texto: "Nos anos difíceis, Bernini esculpiu por conta própria uma estátua chamada A Verdade Revelada pelo Tempo, hoje na Galeria Borghese, em Roma. Era o recado dele: com o tempo, a verdade sobre a torre ia aparecer. E os historiadores de hoje lhe dão boa parte da razão." },
          ],
          dica: "Num laudo, separe fato de opinião. Rival dando palpite não é prova; medição e investigação são.",
          pense: "Por que é melhor investigar um problema com um grupo de especialistas do que decidir pela opinião de um só?",
          fechamento: "A fissura não tem dono: tem causa.",
        },
      ],
      missao: {
        nome: "A Torre de Bernini",
        abertura: "Aprendiz, segure firme. Este portal leva a Roma, em 1638. O papa Urbano VIII quer as torres de sino mais lindas da cristandade em cima da fachada de São Pedro, e Bernini precisa de um ajudante que entenda de chão. Esse ajudante é você.",
        decisoes: [
          {
            cena: "O papa pede torres mais altas e mais enfeitadas do que Maderno tinha planejado. Bernini olha os desenhos e depois olha para você.",
            pergunta: "O que conferir antes de subir a torre mais pesada?",
            opcoes: [
              { texto: "Só o desenho da torre, que é o que o papa vai ver", consequencia: "“Desenho bonito não segura peso”, diz Aurelius. “A torre vai descer inteira para uma fundação que outro homem fez para outra torre.”" },
              { texto: "As fundações que Maderno deixou e o solo embaixo delas", certa: true, consequencia: "“Isso”, diz o Mago. “Carga nova em fundação antiga exige verificação. Foi justamente o que faltou, segundo os críticos da época.”" },
              { texto: "Se dá para pôr ainda mais estátuas no topo", consequencia: "“Mais peso lá no alto, sem saber o que tem embaixo?”, pergunta Aurelius. “Isso é apostar com a basílica inteira.”" },
            ],
          },
          {
            cena: "Em 1641, aparecem rachaduras na fachada e na abóbada da Loggia das Bênçãos. Os romanos fofocam nas praças.",
            pergunta: "Qual é o primeiro passo diante das rachaduras?",
            opcoes: [
              { texto: "Tapar com argamassa para ninguém ver e continuar a obra", consequencia: "“Esconder fissura é apagar a mensagem sem ler”, diz o Mago. “E não dá para saber se ela está crescendo.”" },
              { texto: "Parar de carregar a torre, marcar as fissuras e medir se elas crescem", certa: true, consequencia: "“É o que um perito faria”, aprova Aurelius. “Marcar, medir e acompanhar com o tempo. Só assim se sabe se é assentamento parado ou movimento ativo.”" },
              { texto: "Acelerar a obra para terminar antes que piore", consequencia: "“Mais peso, mais rápido, sobre um chão que já está cedendo?”, pergunta o Mago. “Isso transforma aviso em desastre.”" },
            ],
          },
          {
            cena: "1645. A Congregação examina o caso diante de Inocêncio X. Borromini acusa Bernini de ter feito a torre pesada demais.",
            pergunta: "Como Bernini deve se defender?",
            opcoes: [
              { texto: "Jogar toda a culpa no papa que já morreu", consequencia: "“Culpar quem não pode responder não convence ninguém”, diz Aurelius. “A Congregação quer causas, não culpados de ocasião.”" },
              { texto: "Mostrar as medições, explicar a fundação antiga e reconhecer o peso a mais", certa: true, consequencia: "“Fatos, números e honestidade”, diz o Mago. “Mesmo assim a torre foi derrubada em 1646. Mas a história, contada com os fatos, acabou dando a Bernini boa parte da razão.”" },
              { texto: "Rasgar os desenhos para ninguém poder analisar", consequencia: "“Sem registro, ninguém aprende nada com o erro”, responde Aurelius. “E quem esconde prova parece culpado.”" },
            ],
          },
        ],
        fecho: "A torre caiu em 1646, mas Bernini se reergueu com a Fonte dos Quatro Rios e com a colunata de São Pedro. Você aprendeu que o chão cede, que a parede avisa, e que a culpa se descobre investigando, não fofocando. O próximo andar fica em Londres, onde um homem curioso vai pendurar uma corrente para descobrir a forma de um arco.",
      },
      reliquia: { icone: "🔔", nome: "Sino de Roma", texto: "Toca para lembrar que torre nova pede fundação conferida." },
      conquista: { id: "torre-andar-3", nome: "Perito de Roma", desc: "Concluiu o Andar 3 da Torre das Eras", icone: "🔔" },
    },
    // =================================================================
    {
      numero: 4, id: "londres", icone: "⛓️", lugar: "Londres", ano: "década de 1670",
      titulo: "A Corrente Virada", mestre: "Robert Hooke",
      resumo: "A Lei de Hooke e o arco que é a corrente pendurada de cabeça para baixo.",
      simulacao: "corrente",
      cards: [
        {
          id: "T4.1", icone: "🔬", titulo: "O Curioso da Royal Society",
          subtitulo: "Robert Hooke, o mestre do Andar 4",
          texto: [
            "Robert Hooke foi um inglês que queria entender tudo. A partir de 1662 cuidou dos experimentos da Royal Society, a famosa sociedade de cientistas de Londres. Em 1665 publicou a Micrographia, um livro com desenhos do que via no microscópio, e foi ali que usou a palavra célula para os buraquinhos da cortiça.",
            "Depois do Grande Incêndio de Londres, em 1666, Hooke virou um dos agrimensores da cidade e trabalhou ao lado do amigo Christopher Wren na reconstrução. Os dois desenharam juntos o Monumento ao Grande Incêndio, uma coluna de pedra com mais de 60 metros, terminada em 1677.",
          ],
          revelacoes: [
            { titulo: "Um Homem de Muitas Brigas", texto: "Hooke vivia disputando com outros cientistas quem tinha descoberto o quê, inclusive com Isaac Newton. Por isso às vezes publicava suas ideias em forma de anagrama: as letras embaralhadas provavam depois que a ideia era dele, sem entregá-la logo." },
          ],
          dica: "Muita engenharia nasceu de experimentos simples feitos com cuidado: uma mola, um peso, uma régua e paciência para anotar.",
          pense: "Por que alguém publicaria uma descoberta com as letras embaralhadas?",
          fechamento: "Curiosidade é o primeiro instrumento de medição.",
        },
        {
          id: "T4.2", icone: "🏛️", titulo: "A Cidade para Reconstruir",
          subtitulo: "Que forma um arco deve ter para ficar de pé?",
          texto: [
            "Londres precisava de igrejas novas depois do incêndio, e Wren projetava a nova Catedral de São Paulo, com uma cúpula enorme. A pergunta que atormentava os construtores era antiga: que forma deve ter um arco, ou uma cúpula, para ficar de pé só com pedras, sem se abrir?",
            "Hooke encontrou uma resposta e, em 1676, publicou-a escondida num anagrama em latim. A solução só foi revelada depois da morte dele, em 1705: assim como pende a corrente flexível, assim, virada ao contrário, fica de pé o arco rígido.",
          ],
          revelacoes: [
            { titulo: "A Cúpula de Wren", texto: "Na Catedral de São Paulo, Wren escondeu entre a cúpula de dentro e a de fora um cone de tijolos que segura a lanterna de pedra lá no alto. Historiadores da engenharia mostram que a forma desse cone se aproxima muito da curva da corrente virada que Hooke tinha descoberto." },
          ],
          dica: "Quando não souber a forma ideal de uma estrutura, procure na natureza ou num modelo simples. A gravidade faz a conta por você.",
          pense: "Por que um arco em semicírculo perfeito nem sempre é a melhor forma para uma ponte muito carregada?",
          fechamento: "A pergunta era de pedra; a resposta veio de uma corrente.",
        },
        {
          id: "T4.3", icone: "🪀", titulo: "Assim como a Extensão, a Força",
          subtitulo: "A Lei de Hooke e o material que volta",
          texto: [
            "Em outro anagrama, de 1676, Hooke escondeu a frase ut tensio, sic vis: assim como a extensão, assim é a força. Ele a revelou em 1678. Quer dizer que uma mola, um fio ou uma barra se esticam em proporção à força: o dobro da força dá o dobro do alongamento.",
            "Essa é a Lei de Hooke, a base da Elasticidade. Enquanto o material está no trecho elástico, tira-se a força e ele volta ao tamanho original, como um elástico. Passando do limite, ele fica deformado para sempre ou rompe. Toda viga e todo pilar que você calcular no Reino supõem que o material trabalha nesse trecho em que volta.",
          ],
          revelacoes: [
            { titulo: "Da Mola ao Concreto", texto: "Bem mais tarde, outros cientistas transformaram a ideia de Hooke numa propriedade do material, o Módulo de Elasticidade: quanto maior, mais duro o material é para esticar. O aço é muito mais rígido que a madeira, e é essa diferença que entra nas contas das runas dos Músculos." },
          ],
          dica: "Se 1 kg estica uma mola 2 cm, 3 kg esticam 6 cm, desde que a mola não passe do limite elástico. Proporção é a alma da Lei de Hooke.",
          pense: "Por que uma ponte balança um pouquinho quando um caminhão passa e depois volta ao lugar?",
          desafio: "Pendure um saquinho num elástico e meça o comprimento com uma régua. Acrescente moedas de cinco em cinco e anote. O elástico estica sempre o mesmo tanto a cada cinco moedas?",
          fechamento: "Material bom é o que estica e volta.",
        },
        {
          id: "T4.4", icone: "🌉", titulo: "A Corrente que Atravessou Séculos",
          subtitulo: "De Poleni a Gaudí",
          texto: [
            "Em 1748, a cúpula da Basílica de São Pedro, em Roma, estava cheia de rachaduras, e o papa Bento XIV chamou o matemático Giovanni Poleni. Ele usou uma corrente carregada com pesos para descobrir a forma em que as forças corriam dentro da cúpula e indicou os reparos necessários, que incluíram novos anéis de ferro em volta dela. A ideia de Hooke virou ferramenta de perícia.",
            "No começo do século XX, o arquiteto catalão Antoni Gaudí levou a ideia ao extremo: fez maquetes de cabeça para baixo com cordas e saquinhos de peso para achar a forma da igreja da Colônia Güell. Fotografava a maquete e virava a foto. Você conhece Gaudí da runa 0.9.",
          ],
          revelacoes: [
            { titulo: "Tração Vira Compressão", texto: "Na corrente pendurada, cada elo só puxa: tudo trabalha em tração. Virando a forma de cabeça para baixo, cada pedra só empurra: tudo trabalha em compressão, exatamente o que a pedra faz bem. Por isso essa forma dispensa que o arco dobre." },
          ],
          dica: "Se a carga muda de lugar, a corrente muda de forma. Um arco bom acompanha a carga que vai receber.",
          pense: "Se você pendurar um peso grande no meio da corrente, que forma o arco virado deve ter?",
          fechamento: "O que a corrente pendura, a pedra sustenta.",
        },
      ],
      missao: {
        nome: "A Forma do Arco",
        abertura: "Aprendiz, este portal leva a Londres, depois do Grande Incêndio de 1666. A cidade inteira está em obras, e o Sr. Hooke tem uma corrente na mão e uma ideia na cabeça. Você vai ajudá-lo nos experimentos.",
        decisoes: [
          {
            cena: "Wren pergunta a Hooke qual é a melhor forma para um arco de pedra que só recebe o próprio peso. Hooke balança uma corrente presa pelas pontas e sorri.",
            pergunta: "Como descobrir a melhor forma do arco?",
            opcoes: [
              { texto: "Desenhar um semicírculo perfeito, que é a forma mais bonita", consequencia: "“Bonito, mas não necessariamente o melhor”, diz Aurelius. “O semicírculo nem sempre acompanha o caminho das forças e pode precisar de muito material nos lados.”" },
              { texto: "Pendurar uma corrente com o mesmo peso e virar a forma de cabeça para baixo", certa: true, consequencia: "“Isso”, diz o Mago. “A corrente só trabalha puxando. Virada, a pedra só trabalha empurrando, que é o que ela faz de melhor.”" },
              { texto: "Fazer o arco o mais fino possível para pesar menos", consequencia: "“Fino demais e qualquer carga fora do lugar faz o arco dobrar e rachar”, responde Aurelius. “Primeiro a forma certa, depois a espessura.”" },
            ],
          },
          {
            cena: "No laboratório da Royal Society, Hooke pendura um peso de 1 kg numa mola, que estica 2 cm. Ele pede a você para prever o próximo teste.",
            pergunta: "Quanto a mola estica com 3 kg, se continuar no trecho elástico?",
            opcoes: [
              { texto: "2 cm, como antes", consequencia: "“Se fosse assim, a mola não sentiria o peso a mais”, ri o Mago. “A força triplicou.”" },
              { texto: "6 cm", certa: true, consequencia: "“Ut tensio, sic vis”, diz Hooke, contente. “O triplo da força, o triplo da extensão. É a lei que leva meu nome.”" },
              { texto: "9 cm", consequencia: "“Isso seria se crescesse com o quadrado”, explica Aurelius. “Na Lei de Hooke, cresce na mesma proporção.”" },
            ],
          },
          {
            cena: "Hooke pendura um peso grande bem no meio da corrente. Ela deixa de ser uma curva suave e forma um bico embaixo.",
            pergunta: "Se o arco vai receber essa carga no meio, que forma ele deve ter?",
            opcoes: [
              { texto: "A mesma curva suave de antes, a carga não importa", consequencia: "“A corrente já mostrou que a carga importa”, diz o Mago. “Um arco com a forma errada para a carga começa a dobrar e a rachar.”" },
              { texto: "A forma nova da corrente, virada, com uma ponta em cima no meio", certa: true, consequencia: "“Exato. A forma do arco segue a carga”, diz Aurelius. “Foi o que Gaudí fez com cordas e saquinhos de peso, mais de dois séculos depois.”" },
              { texto: "Nenhuma: arco nenhum aguenta carga no meio", consequencia: "“Aguenta, se tiver a forma certa ou espessura de sobra”, responde o Mago. “O segredo é desenhar para a carga que vai existir.”" },
            ],
          },
        ],
        fecho: "Você viu duas ideias de Hooke que sustentam o Reino até hoje: o material que estica na proporção da força e volta, e o arco que é a corrente virada. Experimente a Corrente Pendurada neste andar. O próximo portal leva a um rochedo no mar, onde a onda derrubou todos os faróis antes de chegar um certo Sr. Smeaton.",
      },
      reliquia: { icone: "⛓️", nome: "Corrente de Hooke", texto: "Pendurada, puxa; virada, empurra. A forma que segue a carga." },
      conquista: { id: "torre-andar-4", nome: "Discípulo de Hooke", desc: "Concluiu o Andar 4 da Torre das Eras", icone: "⛓️" },
    },
    // =================================================================
    {
      numero: 5, id: "eddystone", icone: "🗼", lugar: "Rochedo de Eddystone, Inglaterra", ano: "1756 a 1759",
      titulo: "A Torre Contra a Onda", mestre: "John Smeaton",
      resumo: "Peso próprio contra a onda: tombamento, base larga e blocos travados em cauda de andorinha.",
      simulacao: "onda",
      cards: [
        {
          id: "T5.1", icone: "📐", titulo: "O Primeiro Engenheiro Civil",
          subtitulo: "John Smeaton, o mestre do Andar 5",
          texto: [
            "John Smeaton nasceu perto de Leeds, na Inglaterra, em 1724. Começou fazendo instrumentos científicos de precisão e entrou para a Royal Society, onde estudou moinhos de vento e rodas d’água com experimentos cuidadosos, medindo tudo em modelos.",
            "Smeaton passou a se apresentar como engenheiro civil, para se diferenciar dos engenheiros militares, que construíam fortes e pontes para os exércitos. Em 1771 fundou com colegas uma sociedade de engenheiros que ficou conhecida como os Smeatonianos. Muitos o chamam de pai da engenharia civil.",
          ],
          revelacoes: [
            { titulo: "Modelos Antes da Obra", texto: "Smeaton testava em pequenos modelos antes de construir em tamanho real. Essa ideia de experimentar em escala, medindo resultados, virou um dos pilares da engenharia moderna e é parente dos simuladores que você usa no Reino." },
          ],
          dica: "Se o problema é grande demais para testar inteiro, teste um pedaço ou um modelo. Medir vale mais que adivinhar.",
          pense: "Que diferença existe entre construir para a guerra e construir para a cidade?",
          fechamento: "A engenharia civil ganhou nome com um fazedor de instrumentos.",
        },
        {
          id: "T5.2", icone: "🌊", titulo: "O Rochedo que Engolia Faróis",
          subtitulo: "Dois faróis destruídos antes de Smeaton",
          texto: [
            "Os rochedos de Eddystone ficam no mar, a cerca de 20 quilômetros de Plymouth, no sul da Inglaterra. Ficam quase cobertos na maré alta e afundaram muitos navios. Um farol ali salvaria vidas, mas o mar batia com força terrível.",
            "O primeiro farol, de Henry Winstanley, ficou pronto em 1698 e foi destruído pela Grande Tempestade de 1703, com o próprio construtor dentro. O segundo, de John Rudyerd, era uma torre de madeira com camadas de pedra embaixo como lastro e resistiu quase meio século, até pegar fogo em 1755. Em 1756, a missão passou para Smeaton.",
          ],
          revelacoes: [
            { titulo: "O Mar como Carga", texto: "Uma onda de tempestade empurra a torre de lado e tenta tombá-la, como um empurrão no alto de uma garrafa. Para resistir, a torre precisa de peso, de uma base larga e de partes que não se separem." },
          ],
          dica: "Força de lado no alto de uma estrutura é perigosa porque age com um braço grande. Quanto mais alto o empurrão, maior o tombamento.",
          pense: "Por que um farol de madeira, leve, sofre mais com a onda do que um de pedra, pesado?",
          fechamento: "Dois faróis caíram para que o terceiro aprendesse.",
        },
        {
          id: "T5.3", icone: "🌳", titulo: "O Tronco de Carvalho",
          subtitulo: "Tombamento, peso próprio e a cauda de andorinha",
          texto: [
            "A onda cria um Momento Tombador: a força vezes a altura em que ela bate. A torre responde com um Momento Resistente: o próprio peso vezes a distância até a borda da base, em volta da qual ela tombaria. Fica de pé quem tem o resistente maior que o tombador, com folga.",
            "Smeaton se inspirou no tronco de um carvalho, largo embaixo e afinando para cima, e construiu de pedra pesada, granito por fora e pedra de Portland por dentro. Cada bloco foi cortado com encaixes em cauda de andorinha, travando no vizinho como peças de quebra-cabeça, e os blocos de baixo foram encaixados na própria rocha. A torre trabalha como uma peça só.",
          ],
          revelacoes: [
            { titulo: "A Cal que Endurece na Água", texto: "A argamassa comum de cal não endurece debaixo d’água. Smeaton fez testes e descobriu que a cal feita de calcário com um pouco de argila endurecia mesmo molhada. Foi um dos passos que levaram ao cimento moderno: a patente do cimento Portland, de Joseph Aspdin, veio em 1824." },
          ],
          dica: "Contra o tombamento, três armas: mais peso, base mais larga e peças bem travadas. Smeaton usou as três.",
          pense: "Por que uma garrafa vazia tomba mais fácil do que uma cheia? E uma garrafa fina mais que um pote largo?",
          desafio: "Empilhe dez peças de dominó soltas e sopre de lado com um canudo. Depois prenda as peças com fita adesiva e sopre de novo. O que mudou?",
          fechamento: "Peso embaixo, travas no meio e a onda perde a briga.",
        },
        {
          id: "T5.4", icone: "🏖️", titulo: "O Farol que Voltou para a Praia",
          subtitulo: "Mais de um século de pé, e uma mudança de endereço",
          texto: [
            "O farol de Smeaton acendeu em 1759 e enfrentou o mar por mais de cem anos. Em 1877 os engenheiros decidiram substituí-lo, não porque a torre estivesse falhando, mas porque o rochedo embaixo dela estava sendo desgastado e rachado pelas ondas. A torre era mais forte que o chão.",
            "A parte de cima foi desmontada pedra por pedra e remontada em Plymouth Hoe, uma colina à beira-mar, onde está até hoje e pode ser visitada. Ela é conhecida como a Torre de Smeaton. Smeaton aparece também na runa 6.6 do Reino.",
          ],
          revelacoes: [
            { titulo: "A Fundação de Novo", texto: "Repare que, mais uma vez, a história termina no chão. A torre aguentou o mar, mas ninguém controla a pedra natural embaixo dela. Em toda obra, a fundação e o solo são a última palavra." },
          ],
          dica: "Uma estrutura pode durar mais do que o apoio dela. Por isso a inspeção olha também o terreno, e não só a obra.",
          pense: "Por que remontar a torre em outro lugar em vez de simplesmente demoli-la?",
          fechamento: "A torre venceu o mar; quem cansou foi a pedra embaixo.",
        },
      ],
      missao: {
        nome: "O Farol de Pedra",
        abertura: "Aprendiz, sinta o cheiro de sal. Este portal leva a Plymouth, em 1756. Dois faróis já caíram no rochedo de Eddystone, um levado pela tempestade e outro pelo fogo. O Sr. Smeaton foi chamado para fazer o terceiro e quer saber o que você pensa.",
        decisoes: [
          {
            cena: "Smeaton espalha na mesa amostras de madeira, de pedra e de ferro. “O mar vai bater nisto todos os dias por cem anos.”",
            pergunta: "De que material fazer a torre?",
            opcoes: [
              { texto: "Madeira leve, fácil de levar de barco até o rochedo", consequencia: "“Foi a escolha de Rudyerd, e o farol queimou em 1755”, lembra Aurelius. “E leve demais é ruim contra a onda: falta peso para segurar o tombamento.”" },
              { texto: "Pedra pesada, granito e pedra de Portland", certa: true, consequencia: "“O peso próprio é a melhor defesa contra o tombamento”, diz o Mago. “E pedra não pega fogo.”" },
              { texto: "Ferro fino, que é forte e moderno", consequencia: "“Ferro fino é leve e enferruja com o sal”, responde Aurelius. “Falta peso, e a corrosão no mar não perdoa.”" },
            ],
          },
          {
            cena: "Smeaton desenha três silhuetas de torre. Aurelius aponta um carvalho torto lá fora: “Esse aí aguenta tempestade há duzentos anos.”",
            pergunta: "Que forma a torre deve ter?",
            opcoes: [
              { texto: "Um cilindro reto e fino, como uma vela", consequencia: "“Base estreita é braço curto contra o tombamento”, explica o Mago. “A onda empurra lá em cima e a vela tomba.”" },
              { texto: "Larga e pesada embaixo, afinando para cima, como um tronco de carvalho", certa: true, consequencia: "“Isso”, diz Aurelius. “Base larga aumenta o momento resistente, e o peso concentrado embaixo ajuda. Foi a inspiração de Smeaton.”" },
              { texto: "Mais larga em cima do que embaixo, para caber mais lâmpadas", consequencia: "“Peso lá em cima e base pequena embaixo é receita de tombamento”, diz o Mago, fazendo a garrafa de cabeça para baixo balançar." },
            ],
          },
          {
            cena: "Os blocos estão cortados. O mestre de obras pergunta como prendê-los entre si e à rocha.",
            pergunta: "Como prender os blocos?",
            opcoes: [
              { texto: "Só com argamassa comum entre eles", consequencia: "“Argamassa comum não endurece direito molhada, e a onda vai lavar as juntas”, diz Aurelius. “Os blocos acabariam soltos.”" },
              { texto: "Com encaixes em cauda de andorinha, presos à rocha e com cal que endurece na água", certa: true, consequencia: "“Assim a torre trabalha como uma peça só”, diz o Mago. “Smeaton testou a cal até achar uma que endurecia molhada, um passo a caminho do cimento moderno.”" },
              { texto: "Empilhados soltos, porque o peso já basta", consequencia: "“Cada bloco solto pode escorregar sozinho”, responde Aurelius. “O peso só funciona inteiro se as peças estiverem travadas.”" },
            ],
          },
        ],
        fecho: "O farol de Smeaton acendeu em 1759 e ficou de pé até 1877, quando foi o rochedo, e não a torre, que cansou. Você viu o tombamento, o peso próprio e a importância de travar as peças. Experimente A Onda Contra a Torre neste andar. O próximo portal leva à Inglaterra dos trens, onde dois gênios brigaram pela largura dos trilhos.",
      },
      reliquia: { icone: "🗼", nome: "Pedra em Cauda de Andorinha", texto: "Peças travadas trabalham como uma só contra o empurrão do mar." },
      conquista: { id: "torre-andar-5", nome: "Farol de Smeaton", desc: "Concluiu o Andar 5 da Torre das Eras", icone: "🗼" },
    },
    // =================================================================
    {
      numero: 6, id: "bitolas", icone: "🚂", lugar: "Inglaterra", ano: "década de 1840",
      titulo: "A Batalha das Bitolas", mestre: "Isambard Kingdom Brunel e os Stephenson",
      resumo: "Padronização: uma solução boa sozinha pode perder para uma solução que encaixa com todas as outras. Por isso existem normas.",
      cards: [
        {
          id: "T6.1", icone: "🎩", titulo: "O Engenheiro de Cartola",
          subtitulo: "Brunel, os Stephenson e duas ideias de trilho",
          texto: [
            "Isambard Kingdom Brunel tinha 26 anos quando, em 1833, virou engenheiro-chefe da Great Western Railway, a ferrovia que ligaria Londres a Bristol. Ambicioso, escolheu uma Bitola, a distância entre os trilhos, de 7 pés e um quarto de polegada, mais de 2,1 metros.",
            "Do outro lado estavam George Stephenson e o filho Robert, pioneiros das locomotivas. As linhas deles usavam 4 pés e 8 polegadas e meia, cerca de 1,435 metro, uma medida herdada dos vagões das minas de carvão. As duas bitolas iam crescer pelo país até se encontrarem.",
          ],
          revelacoes: [
            { titulo: "Por que Mais Larga?", texto: "Brunel queria trens mais estáveis e mais rápidos, com caldeiras grandes e vagões largos, andando suaves. Trilhos mais afastados dão uma base mais larga, a mesma ideia do farol de Smeaton contra o tombamento." },
          ],
          dica: "Uma decisão técnica isolada pode ser ótima. A pergunta seguinte é sempre: ela conversa com o resto do sistema?",
          pense: "Por que uma base mais larga deixa um trem mais estável numa curva?",
          fechamento: "Dois gênios, duas medidas, um país só.",
        },
        {
          id: "T6.2", icone: "📦", titulo: "A Confusão de Gloucester",
          subtitulo: "Quando duas bitolas se encontram",
          texto: [
            "Na cidade de Gloucester, as duas bitolas se encontraram. Um trem de bitola larga não podia seguir num trilho de bitola estreita, e vice-versa. Toda carga e todo passageiro precisavam descer e trocar de trem. Os relatos da época falam de bagagem perdida, mercadoria quebrada e muita gritaria nas plataformas.",
            "O Parlamento criou em 1845 uma comissão para decidir o caso. Nos testes, as locomotivas de Brunel foram mais rápidas. Mas a bitola dos Stephenson já tinha muitas vezes mais quilômetros de trilho no país. Em 1846 veio a lei, o Gauge Act: as novas linhas de passageiros da Grã-Bretanha teriam a bitola padrão, salvo exceções.",
          ],
          revelacoes: [
            { titulo: "O Melhor e o Compatível", texto: "A bitola larga era tecnicamente melhor em alguns pontos, mas perdeu porque a outra já encaixava em quase tudo. Na engenharia, compatibilidade muitas vezes vale mais do que o ótimo isolado." },
          ],
          dica: "Toda troca de padrão no meio do caminho gera um ponto de baldeação: tempo, custo e risco. Padronizar cedo economiza muito.",
          pense: "O que aconteceria se cada estado do Brasil tivesse uma tomada diferente?",
          fechamento: "O trilho mais rápido parou na plataforma de Gloucester.",
        },
        {
          id: "T6.3", icone: "📏", titulo: "Por que Existem Normas",
          subtitulo: "Padronização, rigidez e acordo técnico",
          texto: [
            "Uma Norma Técnica é um acordo escrito sobre como fazer algo: medidas, materiais, ensaios, cargas, limites. Ela não diz que existe uma única solução genial, e sim qual solução todos vão usar para que as peças encaixem, os riscos sejam conhecidos e qualquer profissional consiga conferir o trabalho do outro.",
            "Nas estruturas acontece o mesmo. Graças às normas, o aço de um fornecedor tem a resistência esperada, um bloco de concreto tem a medida certa e um engenheiro em Natal calcula a mesma carga de vento que outro calcularia em Porto Alegre para a mesma situação. A bitola foi uma das primeiras grandes lições de que a padronização é uma decisão de engenharia, e não só de burocracia.",
          ],
          revelacoes: [
            { titulo: "A Tomada Brasileira", texto: "O Brasil adotou um padrão próprio de plugues e tomadas, a NBR 14136, que se tornou obrigatório nas lojas a partir de 2011. Muita gente reclamou dos adaptadores, mas a ideia era exatamente a da bitola: acabar com a mistura de formatos." },
          ],
          dica: "Quando a norma parecer arbitrária, lembre-se de que o mais importante às vezes é todo mundo escolher a mesma coisa.",
          pense: "Que objeto do seu dia a dia só funciona porque segue um padrão, como pilhas, parafusos ou cabos de celular?",
          fechamento: "Norma é o idioma comum das obras.",
        },
        {
          id: "T6.4", icone: "🛤️", titulo: "O Último Trem Largo",
          subtitulo: "O fim da bitola de Brunel e as bitolas do Brasil",
          texto: [
            "A Great Western Railway foi convertendo suas linhas aos poucos. Em maio de 1892, num fim de semana de trabalho intenso, milhares de operários mudaram os últimos trilhos para a bitola padrão. Brunel tinha morrido em 1859, deixando pontes, túneis e navios que são admirados até hoje.",
            "A bitola de 1,435 m virou a mais usada do mundo, mas a confusão não sumiu de todo lugar. No Brasil convivem bitolas diferentes, principalmente a métrica, de 1 metro, e a larga, de 1,60 m. Em vários pontos do país é preciso trocar a carga de trem ou usar trilhos com três linhas para os dois tipos passarem.",
          ],
          revelacoes: [
            { titulo: "A Medida das Minas", texto: "A bitola de 4 pés e 8 polegadas e meia veio dos carrinhos das minas de carvão do norte da Inglaterra, que os Stephenson conheciam bem. Uma decisão local, tomada sem pensar no país inteiro, acabou virando o padrão do planeta." },
          ],
          dica: "Escolhas pequenas viram padrões enormes. Ao começar um sistema, pense em como ele vai crescer e se conectar.",
          pense: "Por que mudar a bitola de uma ferrovia inteira é tão caro e demorado?",
          fechamento: "A medida certa é a que todos usam.",
        },
      ],
      missao: {
        nome: "Os Trilhos da Discórdia",
        abertura: "Aprendiz, ouve o apito? Este portal leva à Inglaterra de 1845. As ferrovias crescem por todo lado, mas não se entendem. O Parlamento quer uma decisão, e você vai ajudar a comissão das bitolas.",
        decisoes: [
          {
            cena: "Brunel defende sua bitola de 7 pés diante da comissão, com uma maquete de trem nas mãos.",
            pergunta: "Qual é a vantagem real da bitola larga?",
            opcoes: [
              { texto: "Base mais larga: trens mais estáveis, caldeiras maiores e mais velocidade", certa: true, consequencia: "“Isso mesmo”, diz Aurelius. “Nos testes, as locomotivas de Brunel foram mais rápidas. A ideia técnica era boa.”" },
              { texto: "Era mais barata de construir", consequencia: "“Pelo contrário”, responde o Mago. “Trilhos mais afastados pedem aterros, pontes e túneis mais largos, e isso custa mais.”" },
              { texto: "Nenhuma: Brunel escolheu por acaso", consequencia: "“Brunel nunca fazia nada por acaso”, ri Aurelius. “Ele tinha motivos técnicos, e bons.”" },
            ],
          },
          {
            cena: "Um comerciante de Gloucester chega furioso: “Minha carga de louça desce de um trem, espera na chuva e sobe no outro. Metade chega quebrada!”",
            pergunta: "O que o encontro das duas bitolas causa?",
            opcoes: [
              { texto: "Nada, os trens se adaptam sozinhos", consequencia: "“Roda não estica”, diz o Mago. “Um trem largo não cabe num trilho estreito.”" },
              { texto: "Baldeação: troca de trem, atraso, custo e carga danificada", certa: true, consequencia: "“É o preço de não ter padrão”, diz Aurelius. “Cada ponto de troca vira um gargalo para o país inteiro.”" },
              { texto: "Trens mais rápidos, porque há duas opções", consequencia: "“Duas opções que não se encaixam deixam tudo mais lento”, responde o Mago." },
            ],
          },
          {
            cena: "A comissão precisa recomendar uma bitola para as linhas novas. Todos olham para você.",
            pergunta: "Qual recomendação faz mais sentido para o país?",
            opcoes: [
              { texto: "A bitola larga, porque é tecnicamente melhor, mesmo com muito menos trilho já feito", consequencia: "“Converter milhares de quilômetros custaria uma fortuna”, diz Aurelius. “O melhor sozinho nem sempre é o melhor para o sistema.”" },
              { texto: "A bitola padrão, porque já cobre muito mais trilhos e o essencial é tudo encaixar", certa: true, consequencia: "“Foi o que o Parlamento decidiu com o Gauge Act de 1846”, diz o Mago. “Brunel tinha boas razões, mas a compatibilidade venceu. É por isso que existem normas.”" },
              { texto: "Cada empresa escolhe a sua, e o mercado resolve", consequencia: "“Foi isso que criou a confusão de Gloucester”, lembra Aurelius. “Sem padrão, cada encontro vira uma plataforma de baldeação.”" },
            ],
          },
        ],
        fecho: "Em 1892 caiu o último trilho largo da Great Western. Você aprendeu que uma solução boa sozinha pode perder para a que encaixa com todas as outras, e é por isso que existem normas técnicas. O próximo portal leva à França de 1842, onde um eixo que parecia perfeito se partiu sem aviso.",
      },
      reliquia: { icone: "🛤️", nome: "Trilho Padrão", texto: "A medida que todos usam vale mais que a medida perfeita de um só." },
      conquista: { id: "torre-andar-6", nome: "Bitola Única", desc: "Concluiu o Andar 6 da Torre das Eras", icone: "🚂" },
    },
    // =================================================================
    {
      numero: 7, id: "versalhes", icone: "⚙️", lugar: "Entre Versalhes e Paris", ano: "1842",
      titulo: "O Eixo que se Cansou", mestre: "William John Macquorn Rankine",
      resumo: "Fadiga e concentração de tensão: o metal pode romper com cargas pequenas repetidas, e os cantos vivos são onde tudo começa.",
      cards: [
        {
          id: "T7.1", icone: "🎓", titulo: "O Jovem dos Eixos",
          subtitulo: "Rankine, o mestre do Andar 7",
          texto: [
            "William John Macquorn Rankine nasceu na Escócia em 1820 e trabalhava com ferrovias desde muito jovem. Tinha pouco mais de vinte anos quando os eixos de trem começaram a quebrar de um jeito que ninguém entendia: sem excesso de carga, sem aviso, depois de muito tempo funcionando bem.",
            "Rankine estudou o problema com outros engenheiros da época e ajudou a descrever o que acontecia, propondo também uma solução para os eixos. Mais tarde virou professor na Universidade de Glasgow e escreveu manuais de mecânica aplicada que foram usados por gerações de engenheiros.",
          ],
          revelacoes: [
            { titulo: "Um Nome em Muitos Livros", texto: "Se você seguir na engenharia, vai encontrar Rankine de novo: no empuxo de terra contra muros de arrimo e no ciclo das máquinas a vapor. Ele foi um dos que transformaram a experiência prática dos canteiros em teoria que se ensina." },
          ],
          dica: "Quando uma peça quebra sem motivo aparente, o motivo existe: só ainda não foi procurado no lugar certo.",
          pense: "Como uma peça pode funcionar bem por anos e de repente quebrar com uma carga normal?",
          fechamento: "Juventude e curiosidade resolveram um mistério de ferro.",
        },
        {
          id: "T7.2", icone: "🚃", titulo: "O Trem das Fontes",
          subtitulo: "O acidente ferroviário de 8 de maio de 1842",
          texto: [
            "Em 8 de maio de 1842, multidões foram aos jardins de Versalhes para as festas em homenagem ao rei Luís Filipe. No fim do dia, um trem lotado, com cerca de 770 passageiros e puxado por duas locomotivas, voltava para Paris.",
            "Entre as estações de Meudon e Bellevue, um eixo da locomotiva da frente se partiu. O trem descarrilou, os vagões se amontoaram sobre as locomotivas e pegaram fogo. As portas dos vagões ficavam trancadas por fora, como era costume, e muitas pessoas não conseguiram sair. As estimativas de mortos vão de 52 a cerca de 200. Entre as vítimas estava o explorador Jules Dumont d’Urville.",
          ],
          revelacoes: [
            { titulo: "Uma Capela e uma Mudança", texto: "Em Meudon foi construída depois a capela de Notre-Dame-des-Flammes, em memória das vítimas. E a França deixou de trancar os passageiros dentro dos vagões, uma lição de segurança que vale até hoje para qualquer saída de emergência." },
          ],
          dica: "Um acidente raramente tem uma causa só. Em Versalhes, um eixo cansado começou a tragédia, e as portas trancadas a pioraram.",
          pense: "Por que as saídas de emergência dos prédios precisam abrir sempre para fora e sem chave?",
          fechamento: "Uma peça pequena, uma porta trancada, uma lição enorme.",
        },
        {
          id: "T7.3", icone: "📎", titulo: "O Metal que Cansa",
          subtitulo: "Fadiga e concentração de tensão",
          texto: [
            "Dobre um clipe de papel uma vez e ele aguenta. Dobre para lá e para cá muitas vezes e ele quebra, mesmo sem você fazer mais força. Isso é Fadiga: uma rachadura minúscula nasce e cresce um pouquinho a cada ciclo de carga, até sobrar tão pouco metal que a peça se parte de repente.",
            "Um eixo de trem gira e, a cada volta, cada ponto da superfície passa por tração e compressão. São milhões de ciclos. E a rachadura gosta de nascer onde a tensão se concentra: nos cantos vivos, como o degrau em que o eixo muda de diâmetro. Isso se chama Concentração de Tensão. A solução de Rankine e de outros da época foi arredondar essas transições, para a força passar suave.",
          ],
          revelacoes: [
            { titulo: "As Marcas de Praia", texto: "Quando uma peça quebra por fadiga, a superfície da quebra costuma mostrar linhas curvas parecidas com as marcas que a maré deixa na areia. Cada linha é uma parada no crescimento da rachadura. Os peritos leem essas marcas como quem lê os anéis de uma árvore." },
          ],
          dica: "Canto vivo concentra tensão; canto arredondado espalha. Em peças que vibram ou giram, todo raio de curva importa.",
          pense: "Por que as janelas dos aviões são arredondadas e nunca quadradas?",
          desafio: "Dobre um clipe de papel para frente e para trás, contando as dobras até ele quebrar. Faça de novo com dobras mais suaves. Quebra com mais ou com menos dobras?",
          fechamento: "O metal não esquece nenhuma volta.",
        },
        {
          id: "T7.4", icone: "📈", titulo: "A Curva de Wöhler",
          subtitulo: "Da tragédia ao ensaio de fadiga",
          texto: [
            "Depois de Versalhes, uma comissão do governo francês recomendou testar os eixos para saber quanto tempo duravam e registrar o uso de cada um, para trocá-los antes de chegar ao limite. Era o começo da manutenção planejada.",
            "Entre 1856 e 1870, o engenheiro alemão August Wöhler testou eixos em máquinas que os faziam girar milhões de vezes. Ele mostrou que, quanto menor a tensão, mais ciclos o eixo aguenta, e que para alguns aços existe uma tensão abaixo da qual a peça praticamente não cansa. O gráfico que relaciona tensão e número de ciclos é chamado até hoje de curva de Wöhler.",
          ],
          revelacoes: [
            { titulo: "A Fadiga Continua", texto: "A fadiga voltou em muitos desastres depois, como os aviões Comet nos anos 1950 e a plataforma Alexander L. Kielland em 1980, que perdeu uma perna por uma trinca que nasceu numa solda. O capítulo P.8 do Manual do Perito conta o caso da Silver Bridge, de 1967." },
          ],
          dica: "Peça que sofre carga repetida precisa de três coisas: cantos suaves, inspeção periódica e prazo de troca.",
          pense: "Por que contar quantos quilômetros um eixo já rodou é tão importante quanto saber quanto ele pesa?",
          fechamento: "O que gira precisa ser vigiado.",
        },
      ],
      missao: {
        nome: "O Mistério dos Eixos",
        abertura: "Aprendiz, segure o cajado, mas com respeito. Este portal leva à França, poucos dias depois de 8 de maio de 1842. Uma comissão quer entender por que um eixo perfeito se partiu entre Versalhes e Paris, e o jovem Rankine, do outro lado do mar, estuda os mesmos eixos.",
        decisoes: [
          {
            cena: "O eixo partido está sobre a mesa. Ele parecia bom, não estava sobrecarregado e tinha rodado muito tempo sem problema.",
            pergunta: "O que mais provavelmente aconteceu?",
            opcoes: [
              { texto: "O eixo era fraco desde o primeiro dia", consequencia: "“Se fosse fraco, teria quebrado logo no começo”, diz Aurelius. “Ele rodou muito tempo bem. Algo mudou com o uso.”" },
              { texto: "Uma rachadura pequena cresceu aos poucos com as voltas repetidas", certa: true, consequencia: "“Isso é fadiga”, diz o Mago. “Cada volta abre a trinca um pouquinho, até sobrar pouco metal e a peça partir de repente.”" },
              { texto: "Alguém sabotou o trem", consequencia: "“Sem nenhuma prova, isso é fofoca, não perícia”, responde Aurelius. “A superfície da quebra conta outra história.”" },
            ],
          },
          {
            cena: "Rankine examina vários eixos quebrados. Todos racharam no mesmo tipo de lugar.",
            pergunta: "Onde as rachaduras costumam nascer?",
            opcoes: [
              { texto: "No meio liso do eixo, longe de tudo", consequencia: "“O meio liso é justamente onde a força passa mais tranquila”, diz o Mago." },
              { texto: "No canto vivo, onde o diâmetro do eixo muda de repente", certa: true, consequencia: "“Concentração de tensão”, diz Aurelius. “No degrau de canto vivo, a força se espreme e a trinca nasce ali.”" },
              { texto: "Em qualquer lugar, por igual", consequencia: "“Se fosse por igual, não haveria padrão”, responde o Mago. “E Rankine encontrou um padrão muito claro.”" },
            ],
          },
          {
            cena: "A comissão pede sua recomendação para os eixos das ferrovias.",
            pergunta: "O que recomendar?",
            opcoes: [
              { texto: "Eixos mais grossos, e mais nada", consequencia: "“Mais grosso ajuda, mas o canto vivo continua lá, e a fadiga também”, diz Aurelius. “Não basta engordar a peça.”" },
              { texto: "Cantos arredondados, testes dos eixos, registro do uso e troca antes do limite", certa: true, consequencia: "“Foi o caminho que a engenharia seguiu”, diz o Mago. “Forma suave, ensaio, inspeção e prazo de troca. E a França deixou de trancar os passageiros nos vagões.”" },
              { texto: "Nada, foi uma fatalidade", consequencia: "“Chamar de fatalidade é desistir de aprender”, responde Aurelius. “A fadiga pode ser prevista e vigiada.”" },
            ],
          },
        ],
        fecho: "Você viu que o metal cansa, que o canto vivo é onde a trinca nasce, e que peças que giram precisam de forma suave, ensaio e inspeção. Wöhler depois transformou isso em curva e número. Falta o último andar: Boston, em 1919, onde uma conta de uma linha teria salvado um bairro.",
      },
      reliquia: { icone: "⚙️", nome: "Eixo Arredondado de Rankine", texto: "O canto suave por onde a força passa sem rasgar." },
      conquista: { id: "torre-andar-7", nome: "Caçador de Fadiga", desc: "Concluiu o Andar 7 da Torre das Eras", icone: "⚙️" },
    },
    // =================================================================
    {
      numero: 8, id: "boston", icone: "🍯", lugar: "Boston, Estados Unidos", ano: "1919",
      titulo: "A Conta que Ninguém Fez", mestre: "Os peritos do tribunal e a regra que veio depois",
      resumo: "Tração na parede de tanques (σ = p · r / t) e a responsabilidade técnica: alguém precisa fazer a conta e assinar.",
      simulacao: "tanque",
      cards: [
        {
          id: "T8.1", icone: "🧾", titulo: "O Tanque do Tesoureiro",
          subtitulo: "Quem construiu o tanque e como",
          texto: [
            "Em 1915, uma empresa de álcool industrial construiu em Boston, no bairro de North End, um tanque enorme para guardar melaço, o xarope grosso da cana usado para fazer álcool. Tinha cerca de 15 metros de altura e 27 de diâmetro e cabia mais de 8 milhões de litros.",
            "Quem cuidou da obra foi Arthur Jell, tesoureiro da empresa, sem formação de engenheiro ou arquiteto. Segundo a investigação feita depois, ele não fez o teste básico de encher o tanque com água para procurar vazamentos e ignorou os avisos: o tanque gemia quando era enchido e vazava tanto que foi pintado de marrom para esconder as manchas.",
          ],
          revelacoes: [
            { titulo: "O Aviso Ignorado", texto: "Vazamento e barulho são a estrutura falando. Num tanque, uma gota escorrendo pela chapa é uma pergunta que precisa de resposta técnica, não de tinta." },
          ],
          dica: "Teste de estanqueidade com água antes de usar é um passo simples que revela costura ruim, chapa fina e vazamento antes que o produto de verdade entre.",
          pense: "Por que pintar um vazamento é pior do que não fazer nada?",
          fechamento: "Quem esconde o aviso fica sem o aviso.",
        },
        {
          id: "T8.2", icone: "🌊", titulo: "A Onda Escura",
          subtitulo: "15 de janeiro de 1919",
          texto: [
            "Em 15 de janeiro de 1919, depois de dias de frio intenso, a temperatura em Boston subiu rápido para acima de 4 °C. Pouco depois do meio-dia, o tanque se rompeu. Uma onda de melaço varreu as ruas próximas, derrubou construções e chegou a entortar a estrutura de uma ferrovia elevada.",
            "Morreram 21 pessoas, e cerca de 150 ficaram feridas. O resgate foi difícil, porque o melaço grosso prendia tudo e todos. Moradores do bairro contaram por muito tempo que, nos dias quentes, ainda se sentia o cheiro doce no ar.",
          ],
          revelacoes: [
            { titulo: "Um Líquido que Pesa Muito", texto: "O melaço é bem mais pesado que a água, cerca de 1,4 vez. Um tanque cheio dele empurra as paredes com mais força do que o mesmo tanque cheio de água. Quem projeta precisa saber o que vai guardar dentro." },
          ],
          dica: "Num tanque, a densidade do líquido entra direto na conta da pressão. Trocar água por melaço, óleo ou grão muda tudo.",
          pense: "Por que o tanque teria mais chance de romper logo depois de ser enchido até o alto?",
          fechamento: "O doce virou onda porque a conta ficou amarga.",
        },
        {
          id: "T8.3", icone: "🧮", titulo: "A Fórmula do Cinto de Aço",
          subtitulo: "σ = p · r / t, a tração na parede",
          texto: [
            "O líquido empurra a parede do tanque para fora em todas as direções, e a parede responde puxando em volta, com Tração Circunferencial, a mesma do anel da cúpula de Florença. A conta cabe numa linha: σ = p · r / t. A tensão na parede (σ) cresce com a pressão (p) e com o raio (r) e diminui com a espessura da chapa (t).",
            "A pressão de um líquido cresce com a profundidade: p = ρ · g · h. Por isso a parte mais exigida de um tanque é a de baixo. Um estudo de 2014, com análise de engenharia moderna, concluiu que o aço do tanque de Boston tinha cerca de metade da espessura que deveria ter, mesmo pelas regras da época. Uma reportagem de 2015 contou ainda que o aço tinha pouco manganês, o que o deixava mais quebradiço no frio.",
          ],
          revelacoes: [
            { titulo: "Faça a Conta", texto: "Com melaço (ρ ≈ 1.400 kg/m³), 15 m de altura, raio de cerca de 13,5 m e chapa de cerca de 17 mm embaixo: p ≈ 1.400 × 9,81 × 15 ≈ 206 kPa e σ ≈ 206.000 × 13,5 ÷ 0,017 ≈ 164 MPa. Os números da chapa são aproximados, mas mostram o tamanho do problema. Teste você mesmo no simulador Encher o Tanque." },
          ],
          dica: "Dobre o raio sem mudar a espessura e a tensão dobra. Tanque maior pede chapa mais grossa, principalmente embaixo.",
          pense: "Por que caixas d’água grandes têm cintas ou chapas mais grossas perto da base?",
          desafio: "Encha um saquinho plástico fino com água até a metade e depois até a boca. Segure pela boca e veja onde ele estica mais. Repita com um saquinho largo e um estreito.",
          fechamento: "Toda conta que ninguém faz um dia é cobrada.",
        },
        {
          id: "T8.4", icone: "🖋️", titulo: "A Assinatura do Engenheiro",
          subtitulo: "O processo e a responsabilidade técnica",
          texto: [
            "As vítimas e os moradores processaram a empresa. Um auditor nomeado pelo tribunal, Hugh W. Ogden, ouviu testemunhas e peritos por cerca de três anos e concluiu que a empresa era responsável: o tanque não era seguro. A empresa pagou 628 mil dólares em indenizações, uma fortuna na época.",
            "Depois do desastre, as regras de construção mudaram e passaram a exigir que obras como essa fossem acompanhadas por arquiteto ou engenheiro habilitado. No Brasil, a ideia está na ART, a Anotação de Responsabilidade Técnica, criada pela Lei 6.496 de 1977: toda obra ou serviço de engenharia tem um profissional que assina e responde por ela.",
          ],
          revelacoes: [
            { titulo: "Perícia em Tribunal", texto: "O caso de Boston é um dos grandes exemplos de perícia de engenharia num processo: técnicos explicando a um juiz por que uma estrutura falhou. É o mesmo trabalho que você treina na Guilda dos Peritos." },
          ],
          dica: "Assinar um projeto é dizer: eu fiz a conta, eu conferi e eu respondo. Nunca assine o que não verificou.",
          pense: "Por que a lei exige um responsável técnico mesmo em obras pequenas?",
          fechamento: "Uma assinatura de engenheiro vale pelas contas que existem embaixo dela.",
        },
      ],
      missao: {
        nome: "O Tanque de North End",
        abertura: "Aprendiz, este é o último portal. Ele leva a Boston, em 1915. Um tanque gigante de melaço está sendo erguido às pressas, e o tesoureiro da empresa está no comando. Você é o único ali que já passou pelos sete andares da Torre.",
        decisoes: [
          {
            cena: "O tanque está montado. Jell esfrega as mãos: “O navio de melaço chega amanhã. Vamos encher!”",
            pergunta: "O que fazer antes de encher com melaço?",
            opcoes: [
              { texto: "Encher com água até o topo e procurar vazamentos e deformações", certa: true, consequencia: "“É o teste que Jell não fez direito”, diz Aurelius. “Água é barata e revela costura ruim e chapa fina antes que o produto de verdade entre.”" },
              { texto: "Nada: se vazar, pinta-se de marrom", consequencia: "“Foi exatamente o que fizeram”, diz o Mago, sério. “Esconder o vazamento é apagar o último aviso.”" },
              { texto: "Encher só até a metade com água e já liberar", consequencia: "“A parte de baixo é a mais exigida e só sente a pressão máxima com o tanque cheio”, explica Aurelius. “Meio teste é meia verdade.”" },
            ],
          },
          {
            cena: "Um desenhista propõe aumentar o raio do tanque para caber mais melaço, mantendo a mesma chapa. “É só uma rodela maior!”",
            pergunta: "Pela fórmula σ = p · r / t, dobrando o raio e mantendo a espessura, a tensão na parede...",
            opcoes: [
              { texto: "cai pela metade", consequencia: "“Raio maior é cinto maior, e o cinto puxa mais, não menos”, diz o Mago." },
              { texto: "dobra", certa: true, consequencia: "“Exato”, diz Aurelius. “O raio está em cima na fórmula. Tanque maior pede chapa mais grossa.”" },
              { texto: "não muda", consequencia: "“Mudaria se o raio não estivesse na fórmula”, responde o Mago. “Mas ele está, multiplicando.”" },
            ],
          },
          {
            cena: "A prefeitura pergunta quem deve responder pelo projeto e pelas contas do tanque.",
            pergunta: "Quem deve assinar?",
            opcoes: [
              { texto: "O tesoureiro, que conhece os custos", consequencia: "“Conhecer o preço não é conhecer a estrutura”, diz Aurelius. “Foi esse o erro de Boston.”" },
              { texto: "Um engenheiro habilitado, que faz as contas, confere e responde por elas", certa: true, consequencia: "“Foi a regra que veio depois do desastre”, diz o Mago. “No Brasil, isso é a ART: alguém que assina embaixo e responde pela obra.”" },
              { texto: "Ninguém: tanque é só uma lata grande", consequencia: "“Uma lata com 8 milhões de litros no meio de um bairro”, responde Aurelius. “Toda obra que pode ferir alguém precisa de um responsável.”" },
            ],
          },
        ],
        fecho: "O tanque de Boston se rompeu em 1919 porque ninguém fez a conta de uma linha nem assumiu a responsabilidade. Você subiu os oito andares, de Fidenas a Boston, e viu como cada desastre e cada mestre deixaram uma regra que usamos até hoje. O vitral está completo. Você é agora Guardião das Eras.",
      },
      reliquia: { icone: "🖋️", nome: "Pena da Responsabilidade", texto: "A assinatura de quem fez a conta e responde por ela." },
      conquista: { id: "torre-andar-8", nome: "Conta Feita", desc: "Concluiu o Andar 8 da Torre das Eras", icone: "🍯" },
    },
  ],
  topo: { id: "torre-guardiao", nome: "Guardião das Eras", desc: "Completou o vitral da Torre das Eras, do Andar 1 ao 8", icone: "🪟" },
  // Simulações em texto (números aproximados, só para o jogo)
  simulacoes: {
    tanque: {
      densidades: [
        { id: "agua", nome: "Água", rho: 1000 },
        { id: "melaco", nome: "Melaço", rho: 1400 },
      ],
      limite: 85, // MPa: limite de segurança aproximado usado no jogo
      boston: { h: 15, r: 13.5, t: 17, fluido: "melaco" },
    },
    onda: {
      altura: 22, // m, altura do farol no jogo
      torres: [
        { id: "madeira", nome: "Torre de madeira leve (tipo Rudyerd)", peso: 1500, base: 7, travada: false },
        { id: "pedra-solta", nome: "Torre de pedra, blocos soltos", peso: 9000, base: 8, travada: false },
        { id: "smeaton", nome: "Torre de pedra em cauda de andorinha (Smeaton)", peso: 9000, base: 8, travada: true },
      ],
    },
  },
  aviso: "As missões da Torre usam fatos históricos conferidos. O que é lenda vem dito como lenda, com quem contou, e os números antigos são estimativas.",
};
