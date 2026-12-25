/**
 * atlas-expansoes.js — OBRAS DAS EXPANSÕES DO REINO NO ATLAS DAS MARAVILHAS
 * (A Torre das Eras e A Guilda dos Peritos)
 *
 * Mesmo formato das obras do atlas.js, com uma diferença: em vez de "runa",
 * cada obra diz onde ela é contada:
 *   torre:  { andar: 5, card: "T5.2" }  → o botão sobe a esse andar da Torre
 *   guilda: "P.7"                        → o botão abre esse capítulo do Manual
 * As frases saíram do texto JÁ CONFERIDO das expansões. Nada de fato novo.
 *
 * LUGARES: um lugar novo vira um ponto novo no mapa. "juntar" põe a obra num
 * ponto que já existe (obras muito perto dividem o ponto, como Paris e
 * Chartres); "nome", junto com "juntar", troca o nome desse ponto.
 * "rotulo": "esquerda" ou "direita" tira o nome de baixo do ponto e põe ao
 * lado, quando ele encostaria num ponto vizinho (Gloucester e Londres; o
 * Rio Ohio e o nome comprido de Nova York).
 *
 * Precisa carregar ANTES do atlas.js. Tirar esta linha do index.html
 * devolve o Atlas exatamente como era.
 */
window.ATLAS_EXPANSOES = {
  obras: {
    fidenas: { nome: "Anfiteatro de Fidenas", onde: "Fidenas, perto de Roma, Itália", quando: "ano 27", tipo: "erro", torre: { andar: 1, card: "T1.2" },
      frase: "Uma arena de madeira erguida sem fundação firme e com as peças mal presas desabou lotada. Depois, o Senado romano passou a exigir terreno firme para os anfiteatros." },
    florenca: { nome: "Cúpula da Catedral de Florença", onde: "Florença, Itália", quando: "de 1420 a 1436", tipo: "maravilha", torre: { andar: 2, card: "T2.3" },
      frase: "Brunelleschi a ergueu sem molde de madeira por baixo, com anéis que seguram a cúpula como os aros de um barril. Ainda é a maior cúpula de alvenaria do mundo." },
    torresbernini: { nome: "Torres de sino de Bernini", onde: "Basílica de São Pedro, Roma, Itália", quando: "de 1638 a 1646", tipo: "erro", torre: { andar: 3, card: "T3.2" },
      frase: "As torres da fachada racharam a parede em 1641 e foram demolidas em 1646. O chão embaixo de um lado afundou mais do que o do outro." },
    saopaulo: { nome: "Catedral de São Paulo", onde: "Londres, Inglaterra", quando: "reconstruída depois do Grande Incêndio de 1666", tipo: "maravilha", torre: { andar: 4, card: "T4.2" },
      frase: "Entre a cúpula de dentro e a de fora, Wren escondeu um cone de tijolos que segura a lanterna de pedra lá no alto, numa forma muito parecida com a corrente virada de Hooke." },
    eddystone: { nome: "Farol de Smeaton", onde: "Rochedos de Eddystone, perto de Plymouth, Inglaterra", quando: "de 1756 a 1759", tipo: "maravilha", torre: { andar: 5, card: "T5.2" },
      frase: "Inspirado num tronco de carvalho e feito de pedras encaixadas em cauda de andorinha, enfrentou o mar por mais de cem anos." },
    gloucester: { nome: "A confusão das bitolas", onde: "Gloucester, Inglaterra", quando: "década de 1840", tipo: "erro", torre: { andar: 6, card: "T6.2" },
      frase: "Ali as duas bitolas de trem se encontravam, e toda carga e todo passageiro tinham de descer e trocar de trem. Em 1846 uma lei escolheu uma bitola padrão." },
    meudon: { nome: "Acidente ferroviário de Versalhes", onde: "Entre Meudon e Bellevue, perto de Paris, França", quando: "8 de maio de 1842", tipo: "erro", torre: { andar: 7, card: "T7.2" },
      frase: "Um eixo da locomotiva da frente se partiu, e os vagões, com as portas trancadas por fora, se amontoaram e pegaram fogo. Depois, uma comissão do governo francês recomendou testar os eixos." },
    boston: { nome: "Tanque de melaço de North End", onde: "Boston, EUA", quando: "15 de janeiro de 1919", tipo: "erro", torre: { andar: 8, card: "T8.2" },
      frase: "O tanque, com mais de 8 milhões de litros de melaço, se rompeu, e a onda escura matou 21 pessoas. Ninguém tinha feito o teste com água." },
    hartford: { nome: "Hartford Civic Center", onde: "Hartford, EUA", quando: "janeiro de 1978", tipo: "erro", guilda: "P.7",
      frase: "Horas depois de um jogo de basquete, a cobertura de treliça desabou sob a neve: as barras comprimidas do topo flambaram. A arena já estava vazia." },
    silverbridge: { nome: "Silver Bridge", onde: "Rio Ohio, EUA", quando: "15 de dezembro de 1967", tipo: "erro", guilda: "P.8",
      frase: "Caiu na hora do rush por uma trinca pequena num olhal, uma das peças de aço da corrente da ponte. Depois, os EUA passaram a inspecionar as pontes a cada dois anos." }
  },
  lugares: [
    { juntar: "roma", obras: ["fidenas", "torresbernini"] },
    { juntar: "pisa", nome: "Pisa e Florença", rotulo: "direita", obras: ["florenca"] },
    { juntar: "londres", obras: ["saopaulo"] },
    { juntar: "paris", obras: ["meudon"] },
    { juntar: "brooklyn", nome: "Nova York, Boston e Hartford", rotulo: "direita", obras: ["boston", "hartford"] },
    { id: "eddystone", nome: "Eddystone", lat: 50.18, lon: -4.27, regiao: "europa", obras: ["eddystone"] },
    { id: "gloucester", nome: "Gloucester", lat: 51.86, lon: -2.24, regiao: "europa", rotulo: "esquerda", obras: ["gloucester"] },
    { id: "silverbridge", nome: "Rio Ohio", lat: 38.84, lon: -82.14, regiao: "americas", obras: ["silverbridge"] }
  ]
};
