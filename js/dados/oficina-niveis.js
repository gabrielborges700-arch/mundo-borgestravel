/**
 * oficina-niveis.js — OS 12 DESAFIOS DA OFICINA DAS PONTES (textos e números)
 *
 * Cada desafio: o vão em metros (o piso já vem pronto, com nós a cada 2 m),
 * a carga que vai passar, os materiais liberados, até onde se pode construir
 * para cima (alto) e para baixo (baixo), as âncoras a mais nas rochas e o
 * dinheiro: `orcamento` (não pode passar), `prata` e `ouro` (as estrelas).
 *
 * `gabarito` é uma solução que passa e vale ouro. Serve para a dica ("mostrar
 * um desenho") e para o teste automático provar que todo desafio tem saída:
 * mudou um número daqui, rode os testes (testes/partes/oficina.js).
 * Barra do gabarito: "x1,y1 x2,y2 material"  (m = madeira, a = aço, c = cabo);
 * com `espelho: true`, só a metade esquerda é escrita e a outra é refletida.
 *
 * Carga: eixos = [metros atrás do focinho do cavalo, peso em kN]. 10 kN são
 * mais ou menos 1 tonelada. A ponte tem duas treliças: cada uma leva metade.
 */
var OFICINA_CARGAS = {
  feno:  { nome: "Carroça de feno", total: 40, eixos: [[0.7, 3], [2.0, 3], [3.6, 17], [5.4, 17]] },
  pedra: { nome: "Carroça de pedras", total: 90, eixos: [[0.7, 3], [2.0, 3], [3.6, 42], [5.4, 42]] },
  sino:  { nome: "O grande sino da catedral", total: 140, eixos: [[0.7, 3], [2.0, 3], [3.6, 67], [5.4, 67]] },
  torre: { nome: "Torre de cerco", total: 200, eixos: [[0.7, 4], [2.0, 4], [3.8, 96], [6.0, 96]] }
};
var OFICINA_NIVEIS = [
  { id: 1, vao: 4, alto: 3, baixo: 0, fundo: 2.4, carga: "feno", materiais: ["madeira"],
    nome: "O riacho do moinho", missao: "A carroça de feno precisa chegar ao moinho. O piso sozinho dobra no meio.",
    dica: "Ligue as duas margens a um ponto acima do meio e desça dele uma barra até o piso.",
    licao: "O triângulo não muda de forma. Um quadrado de barras soltas nas pontas escorrega; o triângulo só cede se uma barra esticar ou encurtar.", runa: "1.3",
    orcamento: 120, prata: 80, ouro: 60, gabarito: "0,0 2,1 m; 2,0 2,1 m", espelho: true },
  { id: 2, vao: 6, alto: 3, baixo: 0, fundo: 2.6, carga: "feno", materiais: ["madeira"],
    nome: "A travessia do pasto", missao: "Agora são dois pontos do piso para segurar, e um só no alto pode bastar.",
    dica: "As barras inclinadas empurram as margens para fora. O piso puxa as pontas de volta e fecha o triângulo.",
    licao: "As barras inclinadas empurram para fora e o piso segura as pontas, puxado. Quem trabalha assim se chama tirante.", runa: "3.2",
    orcamento: 170, prata: 120, ouro: 95, gabarito: "0,0 3,1 m; 2,0 3,1 m", espelho: true },
  { id: 3, vao: 8, alto: 3, baixo: 0, fundo: 2.8, carga: "pedra", materiais: ["madeira"],
    nome: "Puxa e empurra", missao: "Pedra pesa mais do que feno. Repare nas cores: azul está puxada, vermelha está empurrada.",
    dica: "Repita o triângulo: pontos no alto a cada 2 m, ligados entre si e ao piso.",
    licao: "Numa ponte apoiada nas duas pontas, a parte de cima é empurrada e a de baixo é puxada. É a mesma flexão da régua, separada em barras.", runa: "2.1",
    orcamento: 280, prata: 215, ouro: 165, gabarito: "0,0 2,1 m; 2,1 4,1 m; 2,0 2,1 m; 2,1 4,0 m; 4,0 4,1 m", espelho: true },
  { id: 4, vao: 8, alto: 4, baixo: 0, fundo: 6, carga: "sino", materiais: ["madeira", "aco"],
    nome: "A vareta que entorta", missao: "O grande sino vai atravessar. Cuidado com as barras compridas que ficam empurradas.",
    dica: "Uma barra empurrada fica mais forte quando é mais curta. Desça os pontos do alto ou divida a barra ao meio.",
    licao: "Barra comprida e empurrada entorta antes de esmagar: é a flambagem. Com o dobro do comprimento, ela aguenta só um quarto.", runa: "4.3",
    orcamento: 345, prata: 270, ouro: 215, gabarito: "0,0 2,2 m; 2,2 4,2 m; 2,0 2,2 m; 2,2 4,0 m; 4,0 4,2 m", espelho: true },
  { id: 5, vao: 8, alto: 0, baixo: 4, fundo: 6.5, carga: "pedra", materiais: ["madeira"], ancoras: [[0, -3], [8, -3]],
    nome: "Escoras na rocha", missao: "Aqui não se pode construir para cima, mas o paredão tem dois apoios de ferro lá embaixo.",
    dica: "Suba uma barra inclinada de cada apoio da rocha e abra dela um leque até o piso.",
    licao: "A escora leva o peso inclinado até a rocha, e a rocha empurra de volta com a mesma força: ação e reação.", runa: "5.3",
    orcamento: 280, prata: 215, ouro: 170, gabarito: "0,-3 2,-1 m; 0,0 2,-1 m; 2,-1 2,0 m; 2,-1 4,0 m", espelho: true },
  { id: 6, vao: 10, alto: 5, baixo: 0, fundo: 7, carga: "sino", materiais: ["madeira", "aco"],
    nome: "Altura é força", missao: "Dez metros de vão e o sino por cima. Uma treliça baixinha vai sofrer.",
    dica: "Suba a linha de cima para 2 m de altura. Se faltar dinheiro, tire pontos do meio em vez de baixar tudo.",
    licao: "Quanto mais alta a treliça, menor a força nas barras de cima e de baixo. Com o dobro da altura, essa força cai pela metade.", runa: "5.4",
    orcamento: 430, prata: 330, ouro: 265, gabarito: "0,0 2,2 m; 2,2 5,2 m; 2,0 2,2 m; 2,2 4,0 m; 4,0 5,2 m", espelho: true },
  { id: 7, vao: 10, alto: 0, baixo: 3, fundo: 4.6, carga: "pedra", materiais: ["madeira", "aco"],
    nome: "De cabeça para baixo", missao: "Os barcos altos já passaram e a vista deve ficar livre: a treliça vai toda por baixo.",
    dica: "Faça a mesma treliça de antes, virada para baixo, com o ponto mais fundo no meio.",
    licao: "Com a treliça por baixo, tudo se inverte: o piso passa a ser empurrado e a linha de baixo é que fica puxada.", runa: "3.5",
    orcamento: 360, prata: 280, ouro: 225, gabarito: "0,0 2,-1 m; 2,-1 5,-2 m; 2,0 2,-1 m; 2,-1 4,0 m; 4,0 5,-2 m", espelho: true },
  { id: 8, vao: 12, alto: 6, baixo: 0, fundo: 5, carga: "pedra", materiais: ["madeira", "cabo"], ancoras: [[0, 5], [12, 5]], torres: true,
    nome: "Pendurada nas torres", missao: "As duas torres estão firmes e a oficina recebeu cabos de aço, leves e baratos.",
    dica: "Do alto de cada torre, estenda um cabo para cada ponto do piso que fica do lado dela.",
    licao: "Cabo só sabe puxar. Se alguém o empurra, ele afrouxa e sai da conta. Por isso ele trabalha pendurado, nunca de escora.", runa: "3.1",
    orcamento: 330, prata: 245, ouro: 195, gabarito: "0,5 2,0 c; 0,5 4,0 c; 0,5 6,0 c; 12,5 8,0 c; 12,5 10,0 c" },
  { id: 9, vao: 12, alto: 0, baixo: 5, fundo: 8, carga: "sino", materiais: ["madeira"], ancoras: [[0, -4], [12, -4]],
    nome: "Encurte o vão", missao: "Doze metros, só madeira e o sino. Lá embaixo, dois apoios na rocha.",
    dica: "Use as escoras dos dois lados para segurar o piso a 4 m de cada margem. Sobra um vãozinho no meio.",
    licao: "As escoras encurtam o vão: os 12 m viraram três trechos de 4 m. Vão menor pede muito menos força.", runa: "5.4",
    orcamento: 440, prata: 340, ouro: 270, gabarito: "0,-4 2,-2 m; 2,0 2,-2 m; 2,-2 4,0 m; 0,0 2,-2 m; 4,0 6,-1 m; 6,-1 6,0 m", espelho: true },
  { id: 10, vao: 14, alto: 4, baixo: 3, fundo: 5.4, carga: "sino", materiais: ["madeira", "aco"], ancoras: [[7, -3]], pilar: true,
    nome: "O pilar no rio", missao: "Os pedreiros ergueram um pilar no meio da água. Ele aguenta o que você apoiar nele.",
    dica: "Abra um V do pilar até o piso. Depois, faça uma ponte pequena de cada lado.",
    licao: "Um apoio no meio vale ouro: com peso espalhado, metade do vão pede só um quarto do momento.", runa: "5.3",
    orcamento: 460, prata: 350, ouro: 285, gabarito: "7,-3 6,0 m; 0,0 2,1 m; 2,1 4,1 m; 4,1 6,0 m; 2,0 2,1 m; 4,0 4,1 m; 2,1 4,0 m", espelho: true },
  { id: 11, vao: 14, alto: 5, baixo: 0, fundo: 5, carga: "sino", materiais: ["madeira", "aco"],
    nome: "O sino da catedral", missao: "O mesmo vão, agora sem pilar. Junte tudo o que aprendeu.",
    dica: "Mais alta no meio, onde a ponte mais sofre, e mais baixa nas pontas. Barras empurradas curtas.",
    licao: "A treliça alta no meio acompanha o momento, que é maior no centro do vão. É o desenho de muitas pontes de verdade.", runa: "6.1",
    orcamento: 750, prata: 560, ouro: 460, gabarito: "0,0 2,2 m; 2,2 5,3 m; 5,3 7,3 m; 2,0 2,2 m; 4,0 5,3 m; 6,0 5,3 m; 6,0 7,3 m; 2,2 4,0 m", espelho: true },
  { id: 12, vao: 16, alto: 6, baixo: 3, fundo: 8, carga: "torre", materiais: ["madeira", "aco", "cabo"], ancoras: [[0, -3], [16, -3]],
    nome: "A torre de cerco", missao: "Vinte toneladas sobre dezesseis metros. É o exame final da Oficina.",
    dica: "Uma treliça de 4 m de altura no meio, com aço só na linha de cima, onde a madeira esmagaria.",
    licao: "Usar o material caro só onde ele faz falta é o trabalho do engenheiro: segura e econômica ao mesmo tempo.", runa: "4.5",
    orcamento: 1150, prata: 900, ouro: 780, gabarito: "0,0 1,2 m; 1,2 2,0 m; 1,2 4,3 m; 2,0 4,3 m; 4,3 4,0 m; 4,3 6,4 a; 4,3 6,0 m; 6,0 6,4 m; 6,4 8,4 a; 6,4 8,0 m; 8,0 8,4 m", espelho: true }
];
/* A bancada livre: sem orçamento e com todos os materiais, no cenário do desafio 12 */
var OFICINA_LIVRE = { id: 13, livre: true, vao: 16, alto: 6, baixo: 5, fundo: 8, carga: "torre", materiais: ["madeira", "aco", "cabo"], ancoras: [[0, -3], [16, -3]],
  nome: "Bancada livre", missao: "Sem orçamento e com todos os materiais. Invente a sua ponte e escolha quem atravessa.",
  dica: "Experimente uma ponte famosa: arco por baixo, treliça por cima ou tudo misturado.", licao: "", runa: "6.4" };

/* Desenrola o gabarito: "x1,y1 x2,y2 m; ..." (com espelho, a outra metade é refletida) */
function oficinaGabarito(nivel) {
  var MAT = { m: "madeira", a: "aco", c: "cabo" }, vistas = {}, lista = [];
  function por(x1, y1, x2, y2, m) {
    var k = x1 < x2 || (x1 === x2 && y1 < y2) ? [x1, y1, x2, y2] : [x2, y2, x1, y1];
    if (vistas[k]) return;
    vistas[k] = 1; lista.push({ x1: x1, y1: y1, x2: x2, y2: y2, mat: MAT[m] });
  }
  var partes = (nivel.gabarito || "").split(";").filter(function (t) { return t.trim(); }).map(function (t) {
    var p = t.trim().split(" "), a = p[0].split(",").map(Number), b = p[1].split(",").map(Number);
    return [a[0], a[1], b[0], b[1], p[2]];
  });
  partes.forEach(function (p) { por.apply(null, p); });
  if (nivel.espelho) partes.forEach(function (p) { por(nivel.vao - p[0], p[1], nivel.vao - p[2], p[3], p[4]); });
  return lista;
}
if (typeof module !== "undefined" && module.exports) module.exports = { niveis: OFICINA_NIVEIS, cargas: OFICINA_CARGAS, livre: OFICINA_LIVRE, gabarito: oficinaGabarito };
