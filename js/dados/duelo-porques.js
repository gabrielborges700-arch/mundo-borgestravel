/**
 * duelo-porques.js — O PORQUÊ de cada resposta dos Julgamentos (duelo.js)
 *
 * Para cada reino, uma linha por pergunta, na mesma ordem das listas do jogo:
 * primeiro as 3 de missoesPorBloco e depois as 2 de missoesBossPorBloco.
 *   porque = por que a resposta certa é a certa (uma ou duas frases)
 *   runa   = a runa que ensina aquilo, para o botão "Reler"
 * Mudou uma pergunta? Mude aqui também (o teste testes/partes/duelo.js confere a contagem).
 */
const DUELO_PORQUES = {
  bloco0: [
    { runa: "0.7", porque: "Soma zero quer dizer que cada empurrão tem outro que o cancela. Se sobrasse força, a estrutura começaria a se mexer." },
    { runa: "0.5", porque: "As pedras em cunha se apertam umas contra as outras e levam o peso até a base. Pedra aguenta muito bem ser espremida, por isso só o encaixe basta." },
    { runa: "0.9", porque: "É um costume dos programas: vermelho no valor mais alto (esticado) e azul no mais baixo (espremido). Confira sempre a legenda, porque as cores podem ser trocadas." },
    { runa: "0.9", porque: "O computador divide a estrutura em pedacinhos e calcula cada um. Assim o erro aparece na tela, e não na obra." },
    { runa: "0.6", porque: "Tudo o que recebe peso e o leva até o chão é uma estrutura, da prateleira à passarela." }
  ],
  bloco1: [
    { runa: "1.3", porque: "Um quadrado de barras soltas nas pontas escorrega e vira losango. O triângulo só muda de forma se uma barra esticar, encurtar ou quebrar." },
    { runa: "1.2", porque: "O concreto aguenta ser esticado cerca de dez vezes menos do que ser espremido. O aço entra nos lugares em que a peça estica." },
    { runa: "1.1", porque: "O que prende os tijolos é quase só o próprio peso. O empurrão de lado tenta abrir as juntas, e elas resistem muito pouco a isso." },
    { runa: "1.6", porque: "O osso tem mais material onde o esforço é maior e fica vazado onde é menor. Treliças e peças leves usam a mesma ideia." },
    { runa: "1.5", porque: "Na fábrica, a forma, a mistura e o tempo de cura são controlados, faça chuva ou faça sol. Na obra, sobra montar." }
  ],
  bloco2: [
    { runa: "2.3", porque: "O aço estica e entorta antes de partir, e isso é um aviso. O vidro quebra de repente." },
    { runa: "2.4", porque: "Cada parte faz um trabalho: a vertical levanta ou aperta para baixo, e a horizontal empurra de lado. Juntas, elas dão de volta a força inclinada." },
    { runa: "2.6", porque: "Errar numa maquete custa pouco e não machuca ninguém. O teste mostra o que a conta pode ter deixado passar." },
    { runa: "2.2", porque: "O vento empurra um lado da construção e suga o outro. Num prédio bem alto, ele pode mandar no projeto mais do que as pessoas lá dentro." },
    { runa: "2.5", porque: "Uma carga solta de uma vez, mesmo sem cair de altura nenhuma, pode causar até o dobro do efeito. Caindo do alto, passa disso." }
  ],
  bloco3: [
    { runa: "3.2", porque: "Ação e reação têm sempre o mesmo tamanho e sentidos opostos. Se o solo for fraco demais, o prédio afunda até achar apoio que devolva a força toda." },
    { runa: "3.1", porque: "Empurre um barbante e ele dobra; puxe e ele fica firme. Com o cabo de aço é igual." },
    { runa: "3.2", porque: "Cada andar pesa sobre os de baixo. A coluna do térreo carrega a soma de todos." },
    { runa: "3.4", porque: "É como um elástico: solta e volta. Se passar do limite, sobra uma deformação que não some mais." },
    { runa: "3.5", porque: "Com tudo igual dos dois lados do meio, nenhum apoio tem motivo para carregar mais que o outro. Se a carga anda para um lado, o apoio de lá recebe mais." }
  ],
  bloco4: [
    { runa: "4.1", porque: "Tensão é força dividida por área. A mesma força numa área menor dá uma tensão maior, e é por isso que a ponta da agulha fura." },
    { runa: "4.4", porque: "Cada vaivém faz crescer um pouquinho uma trinca que quase não se vê. Depois de muitas repetições, a peça parte com uma força que aguentava no começo." },
    { runa: "4.5", porque: "O material pode vir um pouco pior, a carga um pouco maior e a obra um pouco torta. A margem cobre essas diferenças." },
    { runa: "4.3", porque: "Cada peça tem um ponto fraco: a coluna fina entorta, o cabo parte, o parafuso é cortado. O engenheiro confere um por um." },
    { runa: "4.6", porque: "O aço é feito de cristais de metal, a madeira de fibras, e o concreto de pedras coladas com pasta de cimento. Por dentro são muito diferentes, então respondem de outro jeito à força." }
  ],
  bloco5: [
    { runa: "5.5", porque: "Elas estão lá o tempo todo, dia e noite. Por isso são as primeiras a entrar na conta." },
    { runa: "5.6", porque: "Há mais de um caminho para a força chegar ao chão. Se um se fecha, ela vai pelos outros, desde que eles tenham folga para isso." },
    { runa: "5.4", porque: "Nessa conta o vão entra elevado à quarta potência: 2 × 2 × 2 × 2 = 16. A carga em cada metro é a mesma, mas a viga desce muito mais." },
    { runa: "5.3", porque: "O fixo segura na vertical e na horizontal; o rolete segura só na vertical. Assim a ponte pode crescer no calor sem se espremer." },
    { runa: "5.5", porque: "Elas chegam, andam e vão embora. Como ninguém sabe o valor exato, as normas dizem quanto considerar em cada tipo de uso." }
  ],
  bloco6: [
    { runa: "6.3", porque: "Quem assina responde pelo projeto perante a lei. No Brasil isso fica registrado na ART, a Anotação de Responsabilidade Técnica." },
    { runa: "6.1", porque: "Quando várias colunas se perderam, as vizinhas receberam a carga e as torres ficaram de pé por um tempo, e muita gente pôde sair. Depois o fogo enfraqueceu o aço." },
    { runa: "6.4", porque: "Se falta energia, a bomba de água para e o semáforo apaga. Uma rede depende da outra." },
    { runa: "6.1", porque: "Equilíbrio é as forças de dentro responderem às de fora. Segurança é o material aguentar isso e ainda sobrar." },
    { runa: "6.2", porque: "A laje entrega para a viga, a viga para a coluna, a coluna para a fundação, e a fundação para o solo. Se um elo falha, os outros sentem." }
  ]
};
