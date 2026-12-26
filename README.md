# Mundo Borgestrável — mapa do código

Site educativo de engenharia estrutural, num mundo medieval:
https://gabrielborges700-arch.github.io/mundo-borgestravel/

Este arquivo é o **mapa**: diz onde fica cada coisa, para achar rápido a
linha que você quer mudar.

## Como o site funciona (em 4 frases)

1. É só HTML, CSS e JavaScript puro: **não tem instalação nem "build"**.
   Abrir o `index.html` no navegador já roda o site.
2. O `index.html` carrega os arquivos **numa ordem fixa** (os `<link>` do
   CSS e os `<script>` do JS). **A ordem importa** (veja as regras de ouro).
3. O progresso fica salvo **só no navegador** de quem joga (localStorage,
   chaves `borgestravel_...`). Não há servidor nem dado pessoal.
4. O `?fr=46` no fim dos endereços obriga o navegador a baixar a versão
   nova: a cada publicação grande ele sobe (`?fr=44`, `?fr=46`...). O 36
   chegou com as 12 runas de cálculo; o 37, com as Expansões do Reino; o
   38, com as perguntas delas no Grimório; o 39, com as obras delas no Atlas; o
   40, com os nomes de Gloucester e Nova York afastados no mapa; o 41, com
   o visual novo (a "mesa do engenheiro", camada 5 do CSS); o 42, com os
   desenhos próprios no lugar dos emojis e a pintura das salas de dentro.

## Quer mudar...? É aqui.

### Conteúdo (os textos) — pasta `js/dados/`

| Quer mudar... | Arquivo |
|---|---|
| texto de uma runa, nome e cores de um reino, brasão, missões, perguntas do Julgamento, guardião | `reino-0-portal.js` ... `reino-6-grande-alianca.js` (um por reino) |
| as runas negras da Ilha Amaldiçoada | `ilha-amaldicoada.js` |
| a Crônica Fundadora e as curiosidades do Mago | `cronica-fundadora.js` |
| perguntas e respostas do Grimório do Mago | `grimorio-dados.js` (as da Guilda e da Torre ficam em `grimorio-expansoes.js`, que carrega logo depois) |
| uma das 7 obras da Mesa de Projeto (materiais, cálculo e desenhos) | `obras/torre-de-vigia.js`, `celeiro.js`, `ponte-do-mercado.js`, `ponte-dos-tendoes.js`, `sino-da-forja.js`, `mirante-trelicado.js`, `cidadela-da-alianca.js` (um por reino, do 0 ao 6) |
| as ferramentas que todas as obras usam (céu, figuras, veredito, custo) | `obras-catalogo.js` |
| as listas vazias que os reinos preenchem | `reinos-comeco.js` |

### O jogo — pastas `js/nucleo/` e `js/desafios/`

| Quer mudar... | Arquivo |
|---|---|
| XP (Poder Rúnico), níveis, o que o jogo salva, Chama do Forjador | `nucleo/jogo-1-estado.js` |
| conquistas, avisos que sobem no canto, barra de XP, galeria, certificado | `nucleo/jogo-2-conquistas.js` |
| Diário, runas favoritas, brasão do avatar, "próximo passo" | `nucleo/jogo-3-diario.js` |
| Sprint Rúnico e Torre do Desafio | `nucleo/jogo-4-sprint-torre.js` |
| Julgamento do Reino, Julgamento Supremo e o que roda ao abrir a página | `nucleo/jogo-5-julgamentos.js` |
| cadeados nas provas ainda fechadas | `desafios/cadeados.js` |
| vilões do Julgamento Supremo | `desafios/chefoes.js` |
| Julgamento em forma de duelo: arena, golpes, corações e escudos (as figuras ficam em `imagens/duelo/`) | `desafios/duelo.js` e `estilos/duelo.css` |
| a frase que explica cada resposta no duelo | `dados/duelo-porques.js` |
| o porquê de cada resposta do Julgamento e a runa para reler | `dados/duelo-porques.js` |
| Mesa de Projeto (o motor das obras) | `desafios/obras.js` |
| Código do Aprendiz (levar o progresso para outro aparelho) | `desafios/codigo-aprendiz.js` |
| Diário de Missão e o Poder Rúnico que voa | `desafios/missao-xp.js` |
| tela de abertura, visita guiada e outros extras | `desafios/jogo-extra.js` |

### Leitura — pastas `js/nucleo/` e `js/leitura/`

| Quer mudar... | Arquivo |
|---|---|
| a lista dos reinos e a janela da runa | `nucleo/app.js` |
| barra de navegação e as runas já lidas | `nucleo/navegacao.js` |
| a runa em forma de livro com abas | `leitura/livro.js` |
| o Mago: botão, janela de conversa e como ele acha a resposta | `leitura/grimorio.js` |
| o Mago: saudação, curiosidades gerais e o lugar dele na tela | `leitura/oraculo.js` |
| a tela da Crônica | `leitura/cronica.js` |
| palavras difíceis sublinhadas (glossário) | `leitura/glossario.js` |
| Atlas das Maravilhas | `leitura/atlas.js` (as obras da Torre e da Guilda ficam em `dados/atlas-expansoes.js`, que carrega logo antes) |
| "Entendeu esta runa?" (termômetro) | `leitura/termometro.js` |
| Modo Professor (roteiros de aula) | `leitura/professor.js` |
| leitura fácil (letra simples e mais espaço; botão "Aa" na runa e item 👓 no menu ⚙️) | `leitura/leitura-facil.js` e `estilos/leitura-facil.css` |

### Simuladores — pasta `js/simuladores/`

| Quer mudar... | Arquivo |
|---|---|
| os simuladores de física (sliders, botões, cálculos) | `simuladores.js` |
| acabamento dos 16 painéis (leitor de tela, contraste, visores desenhados) | `simuladores-polimento.js` |
| as cenas animadas dos simuladores | `simuladores-vivos.js` |
| um simulador para cada assunto (reinos 1 a 6) | `runas/reino-1-vilarejo.js` ... `runas/reino-6-grande-alianca.js` (um por reino) |
| os oito mais novos, de runas que antes repetiam o da vizinha (1.2, 2.6, 3.5, 4.5, 5.4, 5.5, 6.4 e 6.5) | `runas/proprios.js` |
| os erros famosos da Ilha (E.1 a E.6): derrubar como aconteceu e depois consertar | `runas/erros.js` |
| as peças de montar desses simuladores (moldura, slider, veredito...) | `simuladores-runas.js` |

### Runas de cálculo — pasta `js/calculo/`

São 12 runas a mais nos reinos (de 45 para 57), cada uma com a conta de
verdade: uma calculadora com o passo a passo, a faixa "Na faculdade" (as
matérias que ensinam aquilo), os botões "Leia antes" e perguntas para o Mago.

| Quer mudar... | Arquivo |
|---|---|
| o motor: põe as runas nos reinos, a ficha do topo, o passo a passo, o selo "cálculo" e os formatos de número | `calculo/motor.js` (visual em `estilos/calculo.css`) |
| 3.7 O Número da Rigidez, 4.7 A Forma Que Aguenta, 4.8 O Círculo de Mohr | `calculo/etapa-1.js` |
| 5.7 A Carga Que Anda, 5.8 Domando o Osso Extra | `calculo/etapa-2.js` |
| 6.7 O Livro das Regras | `calculo/etapa-3.js` |
| 1.7 Quanto Aço Vai no Concreto, 1.8 Aço, Madeira e Tijolo no Cálculo | `calculo/etapa-4.js` |
| 2.7 O Vento Tem Número, 2.8 Por Que a Ponte Balança | `calculo/etapa-5.js` |
| 6.8 O Computador Calcula, 6.9 O Prédio Que Não Tomba | `calculo/etapa-6.js` |

Cada etapa entrega as suas runas (textos, calculadora e perguntas do
Grimório) ao `runasCalculo.registrar` e precisa carregar **antes** do
`grimorio.js`. Tirar a linha de uma etapa no `index.html` desfaz só ela.

### Mapa — pasta `js/mapa/`

| Quer mudar... | Arquivo |
|---|---|
| o mapa-mundo ilustrado | `mapa-mundo.js` |
| anéis de progresso e Painel do Reino (coroas) | `painel-reino.js` |
| o castelo do Horizonte do Reino | `horizonte.js` |
| estradas com viajantes | `estradas.js` |
| o mapa como palco e o painel de jogo | `palco.js` |
| placas que se abrem, peão e névoa | `mapa-jogo.js` |
| brilho do selo e caminhos vivos | `acabamento.js` |
| a gaveta do reino e os sons da interface | `gaveta.js` |
| o reino por dentro: a cena em 3D com uma pedra para cada runa, o herói que anda e o botão "Ver em lista" | `trilha-reino.js` (visual em `estilos/trilha-reino.css`; fotos em `imagens/trilhas/`) |
| onde fica cada pedra da trilha | `dados/trilhas-dos-reinos.js` |
| a câmera que voa do mapa até o reino, e volta | `voo.js` (visual em `estilos/voo.css`) |
| o mapa à noite: luar, janelas acesas e o medalhão que troca o dia pela noite | `mapa-noite.js` (visual em `estilos/mapa-noite.css`; fotos em `imagens/mapa/`) |

### Ambiente — pastas `js/ambiente/` e `js/nucleo/`

| Quer mudar... | Arquivo |
|---|---|
| brasões desenhados dos reinos | `ambiente/brasoes.js` |
| estrelas, lua e partículas do fundo | `ambiente/efeitos.js` |
| sons (todos feitos no próprio navegador) | `ambiente/som.js` |
| barulhos da obra: madeira, ferro, pedra, queda, vento, carroça, pancada | `ambiente/som-da-obra.js` |
| a transição de portal | `ambiente/portal.js` |
| quadros que surgem ao rolar e cartas que entram em cascata | `ambiente/revelar.js` |
| "vida no mapa" (as 20 animações) | `ambiente/vida.js` |
| a hora do reino (amanhecer, dia, noite) | `ambiente/relogio.js` |
| o clima do dia | `ambiente/clima.js` |
| o pergaminho do Arauto (o recado do dia) | `ambiente/arauto.js` |
| a barra de baixo do celular (Mapa, Jogos, Continuar, Diário, Mago) e a gaveta de jogos | `ambiente/barra-polegar.js` (visual em `estilos/barra-polegar.css`) |
| a profundidade da abertura, que acompanha o mouse ou o celular | `ambiente/abertura-viva.js` (visual em `estilos/abertura-viva.css`) |
| a foto do experimento de cada runa, no livro e na lista | `ambiente/capas-runas.js` (visual em `estilos/capas-runas.css`; fotos em `imagens/capas/`) |
| a frase embaixo de cada foto | `dados/capas-runas.js` |
| o simulador da runa em tela grande (desenho sempre à vista) | `leitura/laboratorio.js` (visual em `estilos/laboratorio.css`) |
| "Onde usar esta runa" (cartões no fim da leitura) e o botão da próxima runa | `leitura/onde-usar.js`; os lugares e as frases em `dados/onde-usar.js` (visual em `estilos/onde-usar.css`) |
| a Mesa de Projeto em tela grande (desenho e botão de erguer sempre à vista, laudo no lugar das escolhas) | `desafios/obras-mesa.js` (visual em `estilos/obras-mesa.css`) |
| o kit comum: salvar, "menos movimento", avisos, montar HTML/SVG, números e datas | `nucleo/base.js` |

### Expansões do Reino — pasta `js/expansoes/`

Uma seção nova logo antes da galeria de conquistas, com um portal para
cada expansão. Nenhuma delas tranca o jogo principal.

| Quer mudar... | Arquivo |
|---|---|
| a seção, os portais, a janela comum, o card de leitura e o XP das expansões | `expansoes/expansoes.js` (visual em `estilos/expansoes.css`) |
| A Guilda dos Peritos: Casa da Guilda, dossiê com croqui e pistas, laudo, Tribunal, veredito e estrelas | `expansoes/guilda.js` (visual em `estilos/guilda.css`) |
| A perícia de campo: o lugar de cada caso em tela cheia, com a lupa que acha as pistas e a foto de perto de cada uma ("Ver as pistas em lista" abre a investigação de sempre) | `expansoes/pericia-campo.js` (visual em `estilos/pericia-campo.css`; fotos em `imagens/pericia/`); tirar as duas linhas do `index.html` devolve a lista |
| os 4 casos da Guilda e os 8 capítulos do Manual do Perito | `dados/guilda-casos.js` |
| A Torre das Eras: lista de andares, vitral, missões e as 3 simulações (corrente, onda, tanque) | `expansoes/torre-eras.js` (visual em `estilos/torre-eras.css`) |
| A subida da Torre das Eras: um arco por andar, a grade, o elevador e a rosácea do topo ("Ver em lista" abre a lista de sempre) | `expansoes/torre-subir.js` (visual em `estilos/torre-subir.css`; fotos em `imagens/torre/`); tirar as duas linhas do `index.html` devolve a lista |
| os 8 andares da Torre (cards, missões, relíquias) e os números das simulações | `dados/torre-eras-dados.js` |
| Oficina das Pontes: o jogo de montar treliça, o dinheiro, as estrelas e a ponte que quebra | `expansoes/oficina-pontes.js` (visual em `estilos/oficina-pontes.css`; cenários em `imagens/oficina/`) |
| A primeira ponte: a história que abre o jogo para quem nunca entrou (consertar a ponte do moinho); `?primeiraponte` mostra de novo | `expansoes/primeira-ponte.js` |
| a conta da treliça (força em cada barra, esmagar, esticar e flambar) | `expansoes/oficina-conta.js` |
| o desenho da ponte, dos carros e das forças (vermelho puxa, azul empurra) | `expansoes/oficina-desenho.js` |
| o capítulo 2 da Oficina, as torres ao vento: os dois lados do vento, a sapata que arranca, a queda e a conta do equilíbrio | `expansoes/oficina-torres.js`; tirar a linha do `index.html` deixa só as pontes |
| os 12 desafios de ponte e os 6 de torre da Oficina: medidas, carga, vento, moedas e dicas | `dados/oficina-niveis.js` |
| o Treino do Dia: cinco perguntas, pontos e datas de revisão (1, 3, 7, 14 e 30 dias) | `expansoes/treino.js` (visual em `estilos/treino.css`) |
| as figuras e as contas das perguntas do Treino | `dados/treino-figuras.js` |
| o Sprint Rúnico e a Torre do Desafio em cena (ponte que cresce, torre que sobe e tomba, resposta certa com o porquê) | `expansoes/provas-vivas.js` (visual em `estilos/provas-vivas.css`; prêmio e recorde seguem no `nucleo/jogo-4-sprint-torre.js`) |
| o Diário como livro aberto, com o próximo passo e o placar das aventuras | `expansoes/diario-vivo.js` (visual em `estilos/diario-vivo.css`; o conteúdo antigo segue no `nucleo/jogo-3-diario.js`) |

Os scripts carregam depois dos reinos e antes do `palco.js`. Tirar as
linhas de `js/expansoes/` e `estilos/expansoes.css` do `index.html`
desfaz tudo; tirar só as de uma expansão desfaz só ela.

### Visual (CSS) — pasta `estilos/`

O visual vem em camadas, nesta ordem (a de baixo ganha da de cima):

| Camada | Arquivos |
|---|---|
| 1. o tema base (era o antigo `style.css`) | `tema-1-base.css` ... `tema-8-progresso.css` |
| 2. o redesign "pergaminho", vestido por cima | `pergaminho-1-cores-fontes.css`, `pergaminho-2-molduras.css`, `pergaminho-3-animacoes.css` |
| 3. um arquivo por recurso | mesmo nome do JS: `obras.css`, `relogio.css`, `gaveta.css`... |
| 4. `pecas-do-js.css` | os estilos que antes vinham escritos dentro do JavaScript (classes `js-...`) |
| 5. por último, a pintura (o visual novo) | `pintura-1-mesa.css` ... `pintura-12-obras.css` |

O visual novo ("mesa do engenheiro": mapa pintado sobre a mesa de madeira,
barra de couro, faixas ilustradas no alto das janelas):

| Quer mudar... | Arquivo |
|---|---|
| a mesa, a barra de cima, o mapa pintado, as placas e a galeria | `estilos/pintura-1-mesa.css` |
| a abertura ilustrada | `estilos/pintura-2-abertura.css` e o desenho em `js/ambiente/cenas.js` |
| faixas das janelas de desafio, dos portais e da Guilda/Torre | `estilos/pintura-3-janelas.css` e os desenhos em `js/ambiente/cenas-janelas.js` |
| o livro das runas e a gaveta dos reinos (uma paisagem por reino) | `estilos/pintura-4-livro.css` e `js/ambiente/cenas-reinos.js` |
| Diário, Atlas, Álbum, Bestiário, pausa, certificado, Professor | `estilos/pintura-5-salas.css` e `js/ambiente/cenas-salas.js` |
| Mesa de Projeto, Torre, Crônica e Guilda por dentro | `estilos/pintura-6-oficina.css` (a paisagem da prancha está em `js/dados/obras-catalogo.js`) |
| certificado impresso (diploma) e card de conquistas | desenho em `js/nucleo/jogo-2-conquistas.js` (`arteCertificado`, `desenharCardConquista`); tamanhos do certificado no fim de `estilos/pintura-6-oficina.css` |
| rosto de quem fala, conversa do Mago, medalha do resultado | `js/ambiente/retratos.js` e `estilos/pintura-7-detalhes.css` |
| faixa do Arauto e desenhos vivos das simulações da Torre | `js/ambiente/cenas-oficio.js` (as contas ficam em `expansoes/torre-eras.js`); controles em `estilos/pintura-7-detalhes.css` |
| mapas do Atlas | `imagens/atlas-mundo.svg` e `imagens/atlas-europa.svg` (os pontos das obras são postos pelo `leitura/atlas.js`) |
| desenhos no lugar dos emojis | os desenhos em `js/ambiente/emblemas-1.js`, `-2.js` e `-3.js` (um por emoji); a troca em `js/ambiente/emblemas.js`; tamanho e borda em `estilos/emblemas.css` |
| cenário pintado dos simuladores das runas (céu, cidade, oficina, rio...) | `js/ambiente/cenas-runas.js` e `estilos/pintura-8-simuladores.css` (as contas ficam em `js/simuladores/`); tirar as duas linhas do `index.html` devolve o papel quadriculado |
| cenário realista dos 40 simuladores com cenário (vale, cidade, oficina, forja, porto...) e os materiais das peças (pedra, tijolo, aço, madeira) | `js/ambiente/cenas-reais.js`, `estilos/pintura-9-cenas-reais.css` e `imagens/cenas/` (imagens próprias, montadas em 3D no Blender, sem foto de terceiros); as peças seguem as medidas que o simulador calcula, e se uma imagem não abrir volta o cenário pintado |
| mapa realista: a carta do computador, a trilha do celular, os oito lugares e os viajantes | `js/mapa/mapa-real.js`, `estilos/pintura-10-mapa-real.css` e `imagens/mapa/` (também próprias, em 3D); tirar as duas linhas do `index.html` devolve o mapa desenhado |
| cortina de carregamento: o castelo e a barra que aparecem antes de o jogo chegar, com lições curtas (os `<link>` do CSS ficam no começo do `<body>` por causa dela) | o `<style>` e o `<script>` da cortina no `index.html`; tirar os dois devolve o carregamento antigo. Ao pôr ou tirar um `<script>`, acertar o `total` |
| abertura, faixas dos reinos e faixas das janelas em quase foto | `js/ambiente/cenas-fotos.js`, `estilos/pintura-11-fotos.css`, `imagens/abertura/`, `imagens/reinos/` e `imagens/janelas/` (também próprias, em 3D); tirar as duas linhas do `index.html` devolve os desenhos, e se uma imagem não abrir o desenho volta sozinho |
| as sete obras da Mesa de Projeto em quase foto: o lugar de cada obra, a pedra, a madeira, o sino, as carroças e as pessoas | `js/ambiente/obras-reais.js`, `estilos/pintura-12-obras.css` e `imagens/cenas/obra-*.webp` e `obr-*.webp` (também próprias, em 3D); contas, medidas e quedas continuam em `js/dados/obras/`; tirar as duas linhas do `index.html` devolve as obras desenhadas, e se uma imagem não abrir o desenho volta sozinho |
| Atlas em relevo, rostos, medalhas do resultado, selos de cera e vitral da Torre em foto | `estilos/foto-retoques.css`, com `js/leitura/atlas.js` (nomes dos mares), `js/ambiente/retratos.js`; fotos em `imagens/atlas/`, `imagens/retratos/` e `imagens/torre/` |
| fotos do Álbum e do Bestiário e o baú que se abre | `js/ambiente/colecoes.js` e `estilos/colecoes.css`; fotos em `imagens/bau/`, `imagens/capas/` e `imagens/duelo/` |
| o mar, o canteiro e a oficina das simulações da Torre das Eras | `js/ambiente/cenas-torre.js` (as contas ficam em `expansoes/torre-eras.js`) |
| a imagem que aparece quando alguém manda o link do site, e o ícone e o nome na tela inicial do celular | `imagens/og-borgestravel.jpg`, `site.webmanifest`, `imagens/icone-*.png` e `apple-touch-icon.png` |
| o castelo do fim da página: um vitral aceso por reino e a bandeira dourada (também aparece no card de conquistas) | `js/ambiente/castelo-vitrais.js` e `estilos/castelo-vitrais.css`; fotos em `imagens/castelo/` (a regra de acender é do `mapa/horizonte.js`) |
| Salão dos Vitrais: o castelo por dentro, a luz que sobe a cada runa, a festa do reino concluído (vem antes do baú) e o grande final | `js/expansoes/salao-vitrais.js` e `estilos/salao-vitrais.css`; fotos em `imagens/salao/` |
| vida do mapa: balão, barco, rebanho, acampamento, árvores da trilha | `js/mapa/mapa-vida.js` e `estilos/pintura-9-vida.css`; tirar a linha do `.js` desfaz |
| medalha no aviso de conquista e a luz de quando a janela abre | `js/ambiente/medalha.js` e `estilos/pintura-9-vida.css`; tirar a linha do `.js` devolve a plaquinha |
| quem põe cada faixa em cada janela | `js/ambiente/pintura.js` |

Nos textos, **continue escrevendo o emoji normal** (🌉, 📜...): na tela o
`emblemas.js` põe o desenho do reino no lugar. Emoji que ainda não tem desenho
aparece como emoji mesmo, sem quebrar nada. Para criar um, copie uma linha
de `emblemas-3.js`: a explicação do formato está no topo de `emblemas-1.js`.

As faixas são desenhos SVG originais, feitos no próprio código. Para voltar
ao visual antigo, desfaça a publicação dele no GitHub ("Revert").

**Estilo no JavaScript:** em vez de escrever `style="..."` ou
`elemento.style.cssText = "..."` no JS, crie uma classe `js-nome` em
`estilos/pecas-do-js.css` e só ponha a classe no JS
(`elemento.classList.add("js-nome")`). Procure o nome da classe para achar
quem usa. Fica no JS só o que é calculado na hora (posição, cor do reino,
largura de uma barra que muda).

As 8 partes do tema:

| Quer mudar... | Arquivo |
|---|---|
| cores e fontes (as variáveis), reset, acessibilidade, fundo, animações | `tema-1-base.css` (seções 1–5) |
| balão de fala, cards, painéis, botões, janelas e avisos do jogo | `tema-2-pecas.css` (6–17) |
| a capa do site e a Crônica | `tema-3-capa-cronica.css` (18–18b) |
| barra de navegação e botões de som | `tema-4-barra-som.css` (19–19b) |
| mapa, brasões, Ilha, Guardiões, Caderno, clima | `tema-5-mapa-reinos.css` (20–23) |
| transição de portal e texturas | `tema-6-portal-texturas.css` (24–25) |
| simuladores | `tema-7-simuladores.css` (26) |
| cadeados, anéis e coroas, horizonte, espaço do Mago | `tema-8-progresso.css` (27–30) |

## O kit comum (`js/nucleo/base.js`)

Ferramentas pequenas que o site inteiro usa. **Antes de escrever uma função
de ajuda nova, veja se ela já está aqui.** Dentro de um arquivo, dá para
dar um apelido curto, como já se faz: `var el = criarSVG;`.

| Função | Para que serve |
|---|---|
| `armazenamentoLer(chave)` / `armazenamentoGravar(chave, valor)` | ler e guardar no aparelho (funciona até com o localStorage bloqueado) |
| `armazenamentoLerJSON(chave, padrao)` | ler uma lista ou objeto guardado; volta o `padrao` se não houver nada, se estiver estragado ou se o tipo não bater |
| `menosMovimento()` / `combinaMidia(consulta)` | "reduzir movimento" ligado? a tela combina com a consulta CSS? |
| `criarElemento(tag, classe, texto)` | peça de HTML pronta |
| `criarBotao(rotulo, acao, classe)` | botão no estilo do site, que roda a ação no clique |
| `criarSVG(tag, atributos, pai)` | peça de SVG pronta, já dentro do pai |
| `COR_TINTA` | `"#3b2412"`, a tinta marrom dos traços desenhados pelo código |
| `escaparHTML(texto)` | texto seguro para pôr dentro do HTML |
| `limitarEntre(valor, min, max)` / `arredondar1(valor)` | prende um número entre dois limites / 1 casa decimal |
| `numeroBR(valor, casas)` / `dataISO(data)` | `"1.234,50"` / `"2026-12-17"` |
| `anunciarFuncao` / `antesDeRodar` / `depoisDeRodar` | os avisos entre arquivos (regra de ouro 3) |

## O que fica salvo no navegador

| Chave | O que guarda | Quem cuida |
|---|---|---|
| `borgestravel_jogo` | XP, conquistas, missões, favoritas, dias seguidos | `nucleo/jogo-1-estado.js` |
| `borgestravel_runas_lidas` | runas já lidas | `nucleo/navegacao.js` |
| `borgestravel_obras` | obras da Mesa de Projeto | `desafios/obras.js` |
| `borgestravel_termometro` | respostas do "Entendeu?" | `leitura/termometro.js` |
| `borgestravel_guilda` | melhores estrelas de cada caso da Guilda e os capítulos do Manual já abertos | `expansoes/guilda.js` |
| `borgestravel_torre_eras` | andares vencidos e cards lidos da Torre | `expansoes/torre-eras.js` |
| `borgestravel_oficina` | pontes montadas, estrelas e gasto de cada desafio da Oficina | `expansoes/oficina-pontes.js` |
| `borgestravel_primeira_ponte` | se a história da primeira ponte já foi vista | `expansoes/primeira-ponte.js` |
| `borgestravel_treino` | o treino de hoje e quando cada assunto volta | `expansoes/treino.js` |
| `borgestravel_vista_reino` | se o reino abre como trilha ou como lista | `mapa/trilha-reino.js` |
| outras (`_som`, `_horizonte`, `_glossario`, `_bau`, `_leitura_facil`...) | preferências e lembretes pequenos | o arquivo do recurso |

O Código do Aprendiz (`desafios/codigo-aprendiz.js`) junta todas elas num
código só, para levar o progresso a outro aparelho.

Para ler as runas lidas, use `obterRunasLidas()` ou `runaFoiLida(id)`
(`nucleo/navegacao.js`): elas guardam a última lista na memória e só
decodificam o save de novo quando ele muda, porque o mapa faz essa
pergunta centenas de vezes a cada desenho.

## Regras de ouro (para não quebrar nada)

1. **A ordem dos arquivos importa.** No JS: `base.js` primeiro, depois os
   dados (`js/dados`), depois quem usa. No CSS: tema → pergaminho → recursos.
   Quando duas regras de CSS empatam, ganha a que vem depois.
2. **Nada de `type="module"`**: o site precisa abrir direto do arquivo,
   sem servidor.
3. **Avisos em vez de embrulhos** (`base.js`). O arquivo dono da função
   escreve, no topo, `anunciarFuncao("nome")`. Quem quer agir depois dela
   escreve `depoisDeRodar("nome", function (resultado) { ... })`. Os
   inscritos rodam na ordem dos `<script>`.
4. **Função de outro arquivo? Use com `typeof`**, por exemplo
   `if (typeof mostrarToast === "function") mostrarToast(...)`: um arquivo
   faltando não derruba o resto.
5. **Imagem no CSS**: o caminho é contado a partir do arquivo CSS. De
   dentro de `estilos/`, use `../imagens/...`.
6. **Cuidado com quem usa**: respeitar "menos movimento" (`menosMovimento()`),
   teclado e leitor de tela; texturas com menos de 100 KB; nenhum dado
   pessoal (o público é jovem — LGPD).
7. **Antes de publicar, os testes** (precisam do Node e do Playwright; o
   jeito de instalar está no topo do `testes/testar.js`):
   - `node testes/testar.js` — tem que terminar em "TUDO CERTO";
   - `node testes/comparar.js` — prints iguais à referência, quando a
     mudança não deveria mexer no visual.
