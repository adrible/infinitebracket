# Brocket 0.57.1

## 0.57.1

- Copa adicionada com o ano andando: as datas dela vão da próxima rodada em diante, sem cair em dias que já passaram. Se não couber no que falta do ano, o Brocket avisa para adicionar na temporada seguinte.
- Liga com copas demais para poucas rodadas: duas copas na mesma semana jogam em dias diferentes, e nenhum time joga duas vezes no mesmo dia.
- "Ao vivo" abre bem mais rápido em ligas com muitas temporadas.
- Punições saem também quando os resultados são digitados à mão, e corrigir o jogo da escalação irregular muda os pontos extras perdidos.
- Temporada encerrada: o gráfico de posições e os destaques ficam iguais aos do ano em andamento. Nas que já estavam encerradas, o gráfico não muda mais a cada vez que abre, mas um jogo adiado continua na rodada original.
- Celular de tela estreita: o nome da liga aparece inteiro no alto.
- Dados: a edição ganha o sorteio de desempate (`draw`) e o adiamento de cada jogo, e a copa adicionada no meio do ano ganha `slots`. A chave continua `brocket-0-7`.

## 0.57.0

- Carreira: antes de cada ano, você também escolhe o que fazer com o dinheiro do clube. Segurar os gastos guarda 8% do orçamento e tira 4 de confiança. Abrir uma loja custa 10% e rende 2% por ano. Ampliar o estádio custa 10% por ano durante 3 anos e depois rende 5% por ano. Dá para ter até 3 lojas e 3 ampliações.
- As obras entram nas contas do clube e ficam com ele se você sair. Gastar demais traz as punições que já existem, e o dinheiro continua sem mudar a força.
- Plano de 5 anos, opcional: chegar à primeira divisão ou ser campeão dela, ganhar uma taça, ou passar 5 anos sem punição. Cumprir dá 15 de confiança e 15% do orçamento no ano seguinte. Perder o prazo tira 10.
- 20 conquistas, cada uma com o ano em que saiu. As novas aparecem no fim da temporada. Sem finanças, são 17.
- Quem já começou uma carreira continua nela. Os anos já encerrados contam para as conquistas que dependem só de colocação, taças, metas e caixa.
- Dados: a carreira ganha `plan`, os anos ganham `marks`, e o clube ganha `choice`, `shops`, `stadiums`, `paying` e `bonus`, só quando são usados. A chave continua `brocket-0-7`.

## 0.56.0

- Carreira com o seu time nas ligas com temporadas. Começa pelo cartão do time, no Resumo, e é opcional: sem ela, nada muda.
- Antes de cada ano, você escolhe entre até 3 metas: mais segura, a da diretoria ou ousada. A meta difícil vale mais confiança e custa menos se falhar. Dá para trocar até o primeiro jogo.
- A confiança da diretoria vai de 0 a 100 e começa em 50. Taça ou acesso além da meta dá +10, e cair de divisão tira 15. Quem mira a taça ou o acesso e para no mata-mata não perde confiança.
- Com 70 ou mais, os patrocinadores põem 5% do orçamento no ano seguinte. Abaixo de 20, eles tiram 5%. Isso só vale com as finanças ligadas, e o dinheiro continua sem mudar a força.
- Em zero, a diretoria demite você, e três clubes mandam convites na temporada seguinte. A carreira continua no clube novo, com a confiança em 50.
- A página da carreira mostra o ano a ano, com colocação, meta, taças, confiança e caixa. Trocar de time encerra a carreira, com aviso antes, e ela fica guardada para rever.
- Dados: a liga ganha os campos `career` e `careers` só quando há carreira, e o clube ganha `extra` quando os patrocinadores mudam o caixa. A chave continua `brocket-0-7`.

## 0.55.0

- Retrospectiva da temporada: quando o ano acaba, o Resumo ganha um botão que abre o ano em telas cheias. Tem a capa, o campeão, as outras taças, a zebra, as goleadas, os donos dos números, quem subiu e caiu, as punições, o seu time e o ano todo em uma tela só.
- Só entra o que aconteceu: sem punição ou sem time escolhido, a tela não aparece. As telas não passam sozinhas.
- "Enviar esta" manda a imagem da tela, e a última manda todas. No celular abre o menu de compartilhar; no computador, baixa os arquivos. Cada imagem tem 1080 por 1920.
- Vale também para as temporadas já encerradas. Nelas a meta do seu time não aparece, porque ela não fica guardada.
- Dados: nada novo é salvo. A chave continua `brocket-0-7`.

## 0.54.0

- Chance ao vivo, no alto da aba Partida: começa pela força e pela fase dos times e muda com o placar e o tempo. Cada gol diz quanto a chance mudou. Quando o jogo decide a vaga, é a chance de passar, com a ida, a prorrogação e os pênaltis na conta.
- Antes do jogo: posição, pontos, para onde cada time vai se vencer ou perder, força, últimos jogos e último encontro. A bola rola sozinha em 8 segundos; "Esperar", ou um toque em outro jogo, segura o começo.
- Resumo no fim: o seu time, quem passou, a zebra, a virada, a goleada, o gol no fim e quem mais subiu e caiu. Só entra o que aconteceu, e tocar em um jogo abre a partida dele.
- Dados: a chance não muda o resultado e nada novo é gravado. A chave continua `brocket-0-7`.

## 0.53.0

- Punições nas ligas com finanças. Dívida acima de 15% do orçamento no fim do ano dá transfer ban: o clube não ganha força na virada. Acima de 25%, ele também perde 3 pontos no meio do campeonato, e acima de 40% perde 6. Metade da dívida é perdoada depois.
- Quem cai de divisão renegocia a dívida e não é punido. Quem já garantiu título ou acesso não perde mais pontos.
- Escalação irregular: cerca de um caso a cada 3 temporadas na liga inteira. O clube perde 3 pontos e os que ganhou naquele jogo, com uma cláusula inventada. O placar não muda.
- As punições aparecem no Resumo, na manchete, na tabela, na ficha e na página do clube, e ficam guardadas nas temporadas encerradas.
- Dados: o torneio e a edição ganham o campo `penalties` só quando alguém perde pontos. A chave continua `brocket-0-7`.

## 0.52.1

- Rodada ao vivo: a velocidade normal dura uns 2 minutos por dia de jogos, a lenta uns 4 e a rápida menos de 1.

## 0.52.0

- Finanças dos clubes nas ligas com temporadas: cada um tem caixa, orçamento e gastos, em euros ou em reais. O dinheiro é sorteado sem olhar a força e não muda a força.
- Entram televisão, sócios e patrocínio, o prêmio pela colocação e o prêmio por fase das copas. Saem os gastos do ano. O que sobra acima de 60% do orçamento vira obra no clube.
- A lista de todos os clubes abre pelo Resumo, e as contas de cada um ficam na página dele. A virada mostra quem fecha no vermelho.
- Embaralhar agora é só as forças, só o dinheiro ou os dois.
- Ligas novas começam com as finanças ligadas. As que já existem não mudam: dá para ligar em Times e forças.
- Dados: a liga ganha o campo `money` quando as finanças estão ligadas. A chave continua `brocket-0-7`.

## 0.51.0

- Calendário nas ligas com temporadas: cada jogo tem dia e hora. As divisões jogam de sexta a segunda, e as copas e os jogos adiados, na quarta. A última rodada é toda no mesmo horário.
- "Jogar o dia", nas telas Jogos e Resumo, joga só o próximo dia. "Ao vivo" na liga também acompanha um dia por vez. O botão amarelo continua jogando a rodada inteira.
- De vez em quando um jogo é adiado, com o motivo e a data nova. São uns 15 em cada 1.000, no máximo um por rodada em cada divisão, e nunca nas duas últimas rodadas nem no mata-mata.
- Na tabela, o número de jogos fica amarelo em quem tem partida atrasada. O Resumo mostra os dias da rodada e os jogos adiados.
- Com mais de uma copa, elas não caem mais na mesma semana.
- Dados: as datas são calculadas e não ficam gravadas. O jogo adiado guarda só a rodada nova e o motivo. Os torneios avulsos continuam sem datas. A chave continua `brocket-0-7`.

## 0.49.0

- Rodada ao vivo mais lenta: a velocidade normal dura uns 2 minutos e meio, a lenta pouco mais de 5 e a rápida cerca de 1. O relógio espera nos gols, nas bolas na trave, nos gols anulados, nos pênaltis perdidos e no intervalo.
- Aba Partida: os lances do jogo do placar grande minuto a minuto, a pressão de cada lado, a posse, as finalizações e os escanteios. Tudo é do time, sem jogadores.
- O aviso diz o que o gol mudou na tabela: liderança, mata-mata, acesso e rebaixamento. Sem novidade, mostra a posição dos dois times naquele momento ou o placar somado da ida e volta.
- Dados: os lances são inventados em volta do placar que já foi salvo, não mudam o resultado e não são gravados. A chave continua `brocket-0-7`.

## 0.48.1

- Na aba Jogos, o nome de quem venceu volta a aparecer sem a caixa amarela em volta.
- Em "Últimos jogos", no Resumo, o V das vitórias volta a aparecer.

## 0.48.0

- Rodada ao vivo: o botão "Ao vivo", ao lado do amarelo, joga a rodada e mostra como ela foi. O relógio corre, os gols saem, e a tabela se mexe a cada um deles, com o placar de cada time na própria linha.
- O placar grande começa no jogo do seu time, ou no principal da rodada. Tocar em outro time ou jogo troca. Uma bolinha avisa quando sai gol em outra divisão, copa ou grupo.
- No mata-mata há prorrogação quando o campeonato usa, e os pênaltis saem um por um.
- Dá para pausar, acelerar até 4x e pular para o fim. O botão amarelo continua jogando na hora.
- Vale na liga e nos torneios avulsos. Nos avulsos, "Só um jogo" foi para o menu "...", como já era na liga.
- Dados: o placar sai do mesmo motor e é salvo antes de o relógio andar. Os minutos dos gols não são gravados. A chave continua `brocket-0-7`.

## 0.47.0

- Melhor campanha: nas divisões em que o mata-mata decide o título, quem termina a primeira fase em 1º lugar agora aparece ao lado do campeão. Está no Resumo, na tela do campeão e na imagem baixada, na virada de temporada, em História (Temporadas e Títulos) e na página do time.
- Ela conta separado e não soma nos títulos. Vale desde o fim da primeira fase, antes de sair o campeão.
- Na disputa de acesso, a lista com a média das colocações passa a se chamar "Campanhas na disputa", para não confundir com esta.
- Dados: nada novo é salvo. As temporadas já encerradas aparecem sozinhas. A chave continua `brocket-0-7`.

## 0.46.0

- Galeria de troféus: cada competição tem a sua taça, desenhada a partir da taça real. Abre pelo botão no fim do Início ou em História, Títulos.
- Toque em uma taça para ver quem está com ela e os campeões ano a ano. Sem campeão ainda, ela fica apagada.
- Página do time: a sala de troféus substitui a lista de títulos, com quantas vezes e em que anos.
- A tela do campeão e a imagem baixada mostram a taça da competição.
- Uma competição com nome inventado ganha uma taça de liga ou de copa, com a cor tirada do nome.
- Dados: nada novo é salvo. Os títulos já ganhos aparecem sozinhos. A chave continua `brocket-0-7`.

## 0.45.0

- Tela de abertura: ao abrir o Brocket, as placas do placar giram, a de cima caindo sobre a de baixo, até formar BROCKET. Tem as cores do ícone e dura menos de 2 segundos, com o site abrindo por baixo.
- Um toque pula a abertura. Com "Reduzir movimento" ligado no aparelho, ela não aparece.
- Nada muda nos dados salvos.

## 0.44.0

- Ao jogar a rodada ou ordenar a tabela, os times deslizam até o lugar novo, e o placar dos jogos vira. A página não sai do lugar, e a chave do mata-mata continua parada.
- Botões, linhas da tabela e jogos reagem ao toque, e as fichas sobem de baixo.
- A faixa das divisões some aos poucos na borda, em vez de cortar o nome.
- História, Temporadas: a competição fica à esquerda e o campeão à direita, com a mesma informação em menos altura.
- Com "Reduzir movimento" ligado no aparelho, nada disso se mexe.
- Nada muda nos dados salvos.

## 0.43.0

- Tabela da liga: tocar em uma coluna ordena por ela, e tocar de novo volta à classificação. O seletor no alto conta só os jogos em casa, fora de casa ou os últimos 5 de cada time.
- Ficha do time: tocar em um time de qualquer tabela abre os últimos jogos, a posição rodada a rodada, os pontos em casa e fora e o próximo jogo, com setas para o time de cima e o de baixo. A página do time continua a um toque dali.
- Ficha da partida: tocar em um jogo compara os dois times (posição, força, gols por jogo, últimos 5 e confrontos). A mesma ficha vale para o mata-mata, com a ida, a volta e os botões de jogar e digitar placar.
- Gráfico de posições: cada rodada mostra também o placar e o adversário de cada time escolhido.
- Página do time: gráfico "Ano a ano", com a posição em cada temporada, as divisões e os títulos.
- Jogar a próxima rodada não tira mais a tela do lugar: o Resumo voltava para o alto, e em Jogos a lista andava quando havia clássico. O nome "Clássico" agora fica dentro da linha do jogo, sem aumentar a altura dela.
- Correção: na tela do campeão, o nome do time cobria a parte de baixo dos botões das competições, e o toque às vezes não funcionava.
- Correção: no computador, os jogos ao lado da tabela apareciam espremidos em duas colunas.
- Correção: o lápis dos jogos no Resumo podia não abrir quando a última divisão aberta era outra.
- Nada muda nos dados salvos.

## 0.42.0

- Disputa de acesso: a melhor campanha agora é a média das colocações na primeira fase e no mata-mata, e não mais a dos pontos ganhos. No mata-mata, o vice conta como 2º, quem cai na semifinal como 3º e quem cai nas quartas como 5º. Na média igual, vale a posição na tabela.
- Dados: nada do que está salvo muda, e uma disputa já montada mantém os jogos. A chave continua `brocket-0-7`.

## 0.41.0

- Clássicos: em jogos entre rivais conhecidos, como Flamengo x Fluminense, Gre-Nal ou Real Madrid x Barcelona, jogar em casa ajuda um terço a menos e saem um pouco menos gols. O favorito continua com o mesmo peso.
- O jogo aparece marcado como "Clássico", antes e depois de jogar.
- Vale para os jogos que ainda não aconteceram, também nos campeonatos já começados. Zebra e realismo continuam iguais.
- Dados: nada novo é salvo. A chave continua `brocket-0-7`.

## 0.40.0

- A força dos times da liga não volta mais aos poucos para a original: o que um time ganha ou perde em uma temporada fica com ele, inclusive a guinada de 6 pontos.
- Continua igual: até 3 pontos por ano conforme a campanha, e a guinada rara. Os adversários de fora das copas, que não jogam a liga, seguem perto da força original.
- Vale da próxima virada de temporada em diante, também nas ligas já começadas. Nada muda nos dados salvos.

## 0.39.0

- Guinada de força: ao fim de cada temporada, cada time tem 3% de chance de ganhar ou perder 6 pontos de força de uma vez, seja qual for a campanha. Subir e cair têm a mesma chance. Os outros continuam mudando até 3 pontos.
- Depois de uma guinada, a força volta aos poucos para perto da original, como já acontecia.
- O fim da temporada marca a guinada nas listas de quem mais ganhou e mais perdeu força.
- Ligas com força fixa não têm guinada, e os adversários de fora das copas também não.
- Dados: nada novo é salvo. A chave continua `brocket-0-7`.

## O que mudou na 0.38.0

- Criar uma liga: escolha em uma lista de ligas prontas e toque em Começar. Nome, primeira temporada, divisões, copas, forças e o seu time aparecem resumidos, e cada um abre em "Mudar". "Montar a minha" continua.
- As ligas novas começam na temporada 2027, e dá para escolher o seu time antes de começar.
- Criar copa ou torneio em três passos: formato, times e conferir. Ou comece de um pronto, como a Champions League ou a Copa do Mundo.
- Os times já vêm escolhidos e se refazem quando você muda a quantidade ou as listas. Se faltar algum, o botão amarelo completa.
- Ajustes: backup em texto, importar campeonatos e Football-data.org ficam em "Avançado".
- Nada muda nos dados salvos.

## 0.36.0

- Resumo da liga com mais detalhes: cada divisão mostra o começo da tabela (os do mata-mata, ou os 4 primeiros, mais o seu time quando está fora deles), e cada competição abre os jogos da última rodada ali mesmo.
- O seu time mostra vitórias, empates, derrotas, gols e os últimos 5 jogos na divisão.
- "Se acabasse hoje" já vem aberto. Competições encerradas mostram a final e a tabela, também nas temporadas passadas.
- Nada muda nos dados salvos.

## 0.35.0

- Início: o último campeonato aberto aparece primeiro, com o próximo jogo e o botão da rodada, que joga com um toque. Os outros vêm logo abaixo, em uma lista só. "Apagar" mostra a lixeira de cada um.
- A barra de baixo tem quatro botões: Início, Criar, Times e Ajustes.
- Ligas com temporadas: as abas são sempre Resumo, Tabela, Jogos e História. A temporada se escolhe no botão do alto, que mostra o campeão de cada ano.
- Resumo: uma linha por competição e o último resultado do seu time. "Se acabasse hoje" abre com um toque.
- Tabela: junta tudo da competição aberta, do mata-mata aos números e ao gráfico de posições.
- Jogos: além das rodadas, dá para abrir as fases do mata-mata e da disputa de acesso. Depois de jogar, a aba mostra os resultados que acabaram de sair.
- História: títulos, temporadas, recordes e as estatísticas de cada competição.
- "Jogar" é a palavra em todos os botões. O botão amarelo da liga faz sempre a mesma coisa: joga a próxima rodada de todas as competições. Jogar só uma partida, só a copa ou tudo até o fim fica no menu "...".
- Times e forças, imagens, desligar temporadas e apagar também ficam no menu "...".
- Dados: nada do que está salvo muda, e a chave continua `brocket-0-7`. O último campeonato aberto fica anotado à parte, em `brocket-last`, só neste aparelho.

## 0.34.0

- Disputa de acesso: a melhor campanha agora é a média do aproveitamento na primeira fase e no mata-mata, e não só a posição na tabela. Ela decide quem joga em casa, quem pega quem e quem espera a fase seguinte. Na média igual, vale a posição na tabela.
- Ida e volta contam como dois jogos, e decisão nos pênaltis conta como empate.
- A aba da disputa mostra a campanha de cada time nas duas fases.
- O mata-mata não muda: a segunda partida continua na casa de quem ficou na frente na tabela.
- Dados: nada do que está salvo muda, e uma disputa já montada mantém os jogos. A chave continua `brocket-0-7`.

## 0.33.0

- O seu time: no alto da tela Geral de uma liga com temporadas, escolha um time para acompanhar. Aparecem a posição dele, a meta do ano e o próximo jogo, que dá para simular ali mesmo.
- A meta sai da força do time dentro da divisão: ser campeão, subir, chegar ao mata-mata, ganhar vaga na copa, ficar na metade de cima ou não cair. O fim da temporada diz se ela foi cumprida.
- O time fica em destaque nas tabelas da liga, também nas temporadas encerradas, e entra no gráfico de posições.
- Histórico: quem caiu aparece sempre na linha de baixo de quem subiu. O pé de letras como o "g" não fica mais cortado nos nomes.
- Corrigido: o botão Simular do "Jogo da próxima rodada" só funcionava com a divisão daquele jogo já aberta antes.
- Dados: a liga ganha só o campo do time escolhido, e nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.32.0

- Confronto entre dois times: na página de um time, "Comparar com outro time" mostra vitórias, empates, gols, finais e todos os jogos entre os dois, em todos os campeonatos.
- Ida e volta contam como dois jogos. Jogo decidido nos pênaltis conta como empate, com a decisão escrita embaixo.
- Gráfico de posições: no alto da aba Números de uma divisão ou campeonato de pontos corridos, a posição de cada time rodada a rodada. Até 3 times ficam em destaque, e o toque nos escudos troca os times.
- Os dois valem para temporadas e edições já encerradas que guardaram os jogos.
- Dados: tudo sai dos jogos já salvos, nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.31.0

- A Liga Europeia agora tem 3 divisões e 60 times, 20 em cada. A terceira divisão funciona como a segunda: turno único, mata-mata com 8 e 3 acessos.
- Entram 16 times: Como, Betis, Freiburg, Bournemouth, Brentford, Leeds United, Nottingham Forest, Bologna, Monaco, Everton, Hoffenheim, Stuttgart, Fulham, Eintracht Frankfurt, Lens e Rennes.
- A supercopa da liga nova tem os 60 times, e 56 jogam a preliminar.
- A lista "Liga Europeia", com os 60 times, também pode ser escolhida em outros campeonatos.
- Dados: as ligas já criadas continuam como estão, com as mesmas divisões e os mesmos times. A chave continua `brocket-0-7`.

## 0.30.0

- Motor de partidas: a força pesa mais. Em casa, um time 10 pontos mais forte vence 72% dos jogos (antes, 64%). As opções de zebra mudam na mesma proporção.
- O "ano do time" agora muda aos poucos de uma temporada para a outra, em vez de ser sorteado do zero. Um campeão ou vice quase nunca vai direto para o fim da tabela.
- Conferido com a Premier League (1995 a 2025) e com o Brasileirão (2006 a 2026).
- Dados: nenhum resultado já jogado muda. Os jogos que faltam usam as regras novas. A chave continua `brocket-0-7`.

## 0.29.0

- A manchete avisa quando um time garante o título, a liderança ou o acesso antes do fim: "Flamengo é campeão com 3 rodadas de antecedência".
- O título e a liderança ficam na manchete até a última rodada; o acesso aparece na rodada em que sai. Na tela Geral isso vale para a primeira divisão, e as outras entram na manchete na rodada em que algo se decide. Se duas divisões decidem na mesma rodada, aparece a de cima.
- A conta testa os resultados possíveis dos jogos que faltam, inclusive os jogos entre os perseguidores, e só anuncia quando ninguém mais alcança.
- Dados: nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.28.0

- Recordes da liga: uma aba nova na tela da temporada, com os recordes de todos os tempos de cada divisão e copa. Maior pontuação, melhor ataque, melhor defesa, mais vitórias, maior invencibilidade, mais vitórias seguidas, mais títulos seguidos, maior goleada e jogo com mais gols.
- Cada recorde diz o time e o ano, e abre a lista dos cinco primeiros. O toque no nome abre a página do time.
- Pontos, ataque, defesa e vitórias de uma divisão contam a fase de pontos corridos já terminada. As sequências passam de uma temporada para a outra, dentro da mesma competição.
- Dados: tudo sai dos jogos já salvos, então as temporadas antigas entram. Uma edição apagada sai da conta. A chave continua `brocket-0-7`.

## 0.27.0

- Tela Geral da temporada com mais detalhes: jogos, gols e média do ano, o jogo principal da próxima rodada e os destaques (melhor ataque, melhor defesa, mais tempo sem perder, surpresa, decepção e maior goleada).
- Nas ligas com mata-mata, a tabela da Geral mostra todos os que estão se classificando. Nas outras divisões, um botão abre os jogos da última rodada.
- Cada campeão aparece com o número do título e a campanha. As temporadas encerradas ganham os mesmos números e destaques.
- Ataque, defesa e sequência contam só os times das divisões. Surpresa e decepção comparam a posição na tabela com a força do time naquele ano.
- Dados: tudo sai dos jogos já salvos, nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.26.0

- A manchete e a tela do campeão dizem quantas vezes o time já ganhou aquela competição: "pela 3ª vez". Vale para divisões, copas, supercopa e campeonatos sem temporadas. Torneio avulso não tem contagem.
- Em uma temporada ou edição antiga, a conta vai só até aquele título.
- Dados: nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.25.0

- Tabela de títulos na aba Histórico das temporadas: uma para cada divisão e copa, uma que soma a primeira divisão e a supercopa, e uma com tudo. Mostra todos os times que já ganharam, e o toque no nome abre a página do time.
- Conta as temporadas encerradas, as competições que já acabaram na temporada atual e as edições jogadas fora das temporadas.
- Dados: nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.24.2

- Pênaltis: a disputa agora é simulada cobrança a cobrança, com cinco para cada lado e depois as alternadas. Saem placares como 4 a 3, 4 a 2, 5 a 4 e 3 a 1. Antes só existiam 5 a 4 e 6 a 5.
- A chance de cada time vencer nos pênaltis continua a mesma.
- Dados: nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.24.1

- Mata-mata: cada confronto fica no mesmo lugar da chave do começo ao fim. Antes, a chave se rearrumava quando a fase seguinte era montada.
- A tela não sobe nem desce mais ao simular: a manchete e os confrontos já guardam o espaço de "ida", pênaltis e prorrogação.
- Supercopa: como cada fase tem um sorteio novo, a chave não mostra mais as linhas entre as fases.
- Dados: nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.24.0

- Apagar ficou à mão: cada campeonato tem um botão de lixeira na tela Campeonatos. O torneio aberto também pode ser apagado no Início, e o menu "..." apaga a edição ou o campeonato.
- Apagar um campeonato, em andamento ou encerrado, apaga também o torneio aberto dele. Antes ele continuava no Início e, ao terminar, trazia o campeonato de volta.
- Apagar um torneio que já virou edição apaga também a edição. Antes ela continuava em Campeonatos.
- Dentro de uma divisão ou copa, a tela separa apagar as edições dela de apagar a liga inteira.
- Dados: nada é apagado sem confirmação. A chave continua `brocket-0-7`.

## 0.23.0

- Supercopa: mata-mata com todos os times da liga, em toda temporada. Ida e volta em todas as fases, final em jogo único e sorteio novo a cada fase. As fases se espalham pelo ano, e a final cai na última rodada.
- Na Liga Europeia, com 40 times, os 16 piores da temporada anterior jogam a preliminar e os outros 24 entram na fase de 32. Na primeira temporada, jogam os 16 mais fracos.
- Já vem ligada ao criar a Liga Europeia. Nas outras ligas é opcional, e uma liga que já existe ganha a supercopa por um botão no Resumo.
- A supercopa conta como título, mas não muda acesso, rebaixamento nem vagas.
- Dados: nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.22.0

- Mata-mata em ida e volta, em qualquer campeonato ou copa: um toque joga as idas e o toque seguinte joga as voltas. O placar da ida aparece na chave, nos jogos e na ficha da partida.
- "Simular rodada" dentro de uma divisão joga a mesma rodada nas outras divisões e nas copas marcadas para ela, como o botão da tela da temporada. Uma divisão atrasada alcança a outra.
- "Só um jogo" joga uma partida por vez: primeiro as idas, depois as voltas. "Simular tudo" continua indo até o campeão.
- Dados: um confronto com só a ida jogada guarda o placar dela. O resto do que está salvo não muda. A chave continua `brocket-0-7`.

## 0.21.0

- Uso sem internet: depois de abrir uma vez com internet, o Brocket fica guardado no aparelho e abre sem conexão, inclusive pela Tela de Início. Dá para jogar, criar torneios e baixar imagens.
- Os escudos reais são guardados aos poucos, em segundo plano. Os que faltarem aparecem desenhados.
- Com internet, abrir o Brocket continua trazendo a versão mais nova. Se a conexão demorar mais de 4 segundos, abre a versão guardada e baixa a nova para a próxima vez.
- Ajustes mostra se o aparelho já está pronto para o uso sem internet.
- As fontes e o gerador de imagens passam a vir do próprio site.
- Para programar: `sw.js` descobre sozinho os arquivos pelo `index.html` e pelo `style.css`. Em `fontes/` e `libs/`, arquivo que mudar precisa mudar de nome.
- Dados: nada do que está salvo muda. A chave continua `brocket-0-7`.

## 0.20.0

- Embaralhar as forças: na aba Times de uma liga com temporadas, um botão sorteia as forças de agora entre os times. "Voltar às forças originais" desfaz, mesmo depois de vários sorteios ou temporadas.
- Ao criar uma liga, dá para começar com as forças embaralhadas. As divisões são montadas antes do sorteio, pelas forças de verdade.
- O sorteio vale para os jogos que faltam. Resultados, divisões, histórico e estilo dos times ficam como estão.
- Dados: só as ligas embaralhadas ganham um campo novo, com a força original de cada time. A chave continua `brocket-0-7`.

## 0.19.0

- Liga Europeia: modelo pronto com 40 times em duas divisões de 20, a partir da temporada 2027. Pontos corridos em um turno, os 8 primeiros no mata-mata em ida e volta e final em jogo único.
- Acesso na segunda divisão: sobem o líder da primeira fase, o campeão e o vencedor de uma disputa entre o 2º e o 4º lugar das duas fases. Se o líder também for o campeão, a disputa vale duas vagas. Caem os 3 últimos da primeira divisão.
- Ao criar uma liga, cada divisão pode ter um ou dois turnos, e o campeão pode sair da tabela ou de um mata-mata com 4 ou 8 times.
- Placar corrigido na primeira fase, no mata-mata ou na disputa refaz só as fases que dependem dele, com aviso.
- Dados: ligas, campeonatos e edições salvos continuam com as regras deles. A chave continua `brocket-0-7`.

## 0.18.0

- Forças dos times atualizadas para 2027: 228 dos 295 clubes e seleções mudam. Vale 75% o momento atual (ranking mundial de clubes, Séries B e C de 2026 e ranking da FIFA, em dezembro de 2026) e 25% a força anterior. Times clássicos e Blue Lock não mudam.
- Séries A, B e C com os times de 2027. A Série C passa a ter 24 clubes, como a de verdade. Quem saiu das três divisões está na lista nova "Brasil, outros clubes".
- Temporadas: botão "Usar as forças de 2027" na aba Times, para trocar as forças de uma liga já salva. Pede confirmação e não mexe em resultados, divisões e histórico.
- Dados: temporadas, torneios em andamento, históricos e times criados ficam com as forças que já têm. As novas valem para campeonatos, ligas e edições que começarem agora.

## 0.17.0

- Campeonatos: uma lista só. As temporadas passam a ser uma parte opcional de cada campeonato, e a área separada deixa de existir.
- Ligar temporadas: depois de encerrar uma edição em pontos corridos, a próxima já vale como temporada, com os mesmos times. Acesso e rebaixamento, copas e força dos times são opções separadas.
- Desligar temporadas: o campeonato volta ao normal e guarda as edições encerradas. Ligar de novo continua de onde parou. Se a temporada estiver pela metade, o Brocket avisa antes.
- Cada campeonato abre direto na edição mais recente, com as outras nas setas do alto. Resumo, rankings, times, recordes, edições e ajustes ficam na aba Histórico.
- "Jogar edição" começa a próxima edição com as mesmas regras e os mesmos times. Para mudar, use "Nova edição com outros times ou regras" no menu "...".
- Dados: nada do que está salvo muda. As ligas criadas antes aparecem como campeonatos com temporadas ligadas, na mesma temporada e rodada.

## 0.16.0

- Temporadas: tabela, jogos, mata-mata e números de todas as competições ficam dentro da temporada. Uma faixa no alto troca de competição, e as setas trocam de temporada.
- Temporadas encerradas voltam a abrir por inteiro, para consulta, inclusive as que já estavam salvas.
- "Jogar rodada" anda uma rodada em todas as divisões e mostra os resultados. As copas se espalham pelo ano, com as finais na última rodada. "Simular a temporada inteira" fica no menu "..." e pede confirmação.
- Campeonatos: cada edição tem o botão "Abrir", com tabela, jogos, mata-mata, números e campeão.
- Ida e volta: os placares dos dois jogos passam a ficar guardados na edição. Nas edições antigas só existe a soma.
- Dados: nada do que está salvo muda.

## 0.15.0

- Backup em arquivo: "Salvar backup" abre o menu de compartilhar no iPhone e baixa o arquivo nos outros aparelhos; "Abrir backup" lê o arquivo. O backup em texto continua, e os antigos são aceitos.
- Lembrete de backup na tela inicial, no máximo uma vez por semana e só quando algo mudou.
- O Brocket pede ao navegador para manter os dados guardados. Ajustes mostra a resposta e a data do último backup.
- Dados: os escudos que o Brocket desenhava e gravava em versões antigas deixam de ocupar espaço. Os escudos colados ou importados ficam.

## 0.14.3

- Tela do campeão: as abas voltam a responder ao toque. O nome do time ficava por cima delas.
- Mando de campo equilibrado: os times alternam jogos em casa e fora. Antes, o primeiro do sorteio jogava todos em casa no turno único. Vale para torneios e temporadas novos.
- Criar torneio: pede confirmação antes de substituir um que não terminou; marcar outro pacote não apaga os times escolhidos; a montagem dos grupos e o sorteio da prévia não se perdem ao mudar de tela; a prévia conta certo os classificados.
- Campeonatos: apagar um que está em uso avisa antes e não perde a edição em andamento; renomear muda também as edições salvas.
- Digitar placar: até 30 gols por time em cada jogo.
- Importar campeonatos: um texto errado avisa e não muda nada.
- "Buscar escudos oficiais" mantém os times escolhidos e a força deles.
- Dados: torneios, temporadas e edições já criados continuam como estão.

## 0.14.2

- Ícone próprio na Tela de Início do iPhone e na aba do navegador.
- Aberto pela Tela de Início, o Brocket ocupa a tela inteira, com o topo na cor do placar.
- Dados: nada muda no que está salvo. O app da Tela de Início guarda os dados separado do Safari; para levar os torneios, exporte o backup em Ajustes e importe no app.

## 0.14.1

- "Cabeças de chave por força": quando a quantidade de times exige rodada preliminar, só os times mais fortes entram direto. Antes, times fracos também pulavam a preliminar.
- A prévia do mata-mata mostra quem entra direto e os jogos da preliminar, iguais aos do torneio criado.
- Dados: torneios já criados continuam como estão.

## 0.14.0

- Ligas prontas da Inglaterra, Espanha, Itália, Alemanha e França, com os times de 2026/27 e escudos reais. Têm só a primeira divisão, sem rebaixamento.
- Os quatro primeiros de cada liga vão à Champions League da temporada seguinte, com 28 clubes de fora.
- Os modelos Premier League, La Liga, Serie A Italiana, Bundesliga e Ligue 1 usam os times do país, e não mais o pacote europeu misto.
- Campeonatos criados por uma temporada não repetem o nome de outro que já existe.

## 0.13.0

- Motor de partidas novo, ajustado com os jogos do Brasileirão de 2017 a 2026. As opções de zebra e de realismo continuam, com efeito mais claro.
- Ataque e defesa: cada time tem um estilo próprio, e a média dos dois é a força. Dá para corrigir onde já se corrigia a força.
- Fase: os últimos 5 jogos do campeonato somam ou tiram até 3 pontos de força. A tabela marca quem está em fase boa ou má.
- Ano do time: nas ligas e temporadas, cada time rende um pouco acima ou abaixo da força o ano todo. A tabela fica mais espalhada, como no Brasileirão real: campeão perto de 78 pontos e último perto de 26, em média.
- Goleadas deixam de ser cortadas. O limite continua em 9 gols por time.
- Final em jogo único em campo neutro. Prorrogação em ida e volta conta o mando da volta.
- Dados: nada muda nos resultados já jogados. Só o estilo corrigido à mão é gravado, no campo `style` do time.

## 0.12.0

- Aba "Campeões" na temporada: campeões e vices de cada competição por ano, quem subiu e quem caiu.
- Página de cada time: títulos, campanha e força por temporada, vitórias, maior vitória e maior derrota. Abre ao tocar no nome do time.
- A página conta também as edições antigas salvas em Campeonatos.
- Código: `js/telas-historico.js`.

## 0.11.0

- Copas nas temporadas: Copa do Brasil (32 times, mata-mata) e Libertadores (32 times, grupos e mata-mata), com vagas pela classificação do ano anterior.
- Vão à Libertadores os 6 primeiros da Série A e o campeão da Copa do Brasil. Se ele já tiver vaga, entra o 7º.
- A tabela, a tela da temporada e a virada de ano mostram quem está com vaga.
- Ligas criadas antes ganham o botão "Adicionar copas". Ligas próprias podem ter copa nacional e continental com outros nomes, adversários e vagas.
- Pacote sul-americano com 25 clubes: entram Lanús, Rosario Central, Universitario, Libertad, Junior, Bolívar e Sporting Cristal.

## 0.10.1

- O botão do rodapé que simulava um jogo não vira mais "Simular tudo" quando o mata-mata começa.
- "Simular tudo até o fim" fica no menu "..." e pede confirmação.
- Toque duplo não aciona mais o botão que acabou de aparecer no mesmo lugar.
- Rodapé com fundo e linha próprios, para não se confundir com os confrontos.

## 0.10.0

- Temporadas: até 4 divisões ligadas, com acesso e rebaixamento, um ano depois do outro. "Brasil pronto" traz as Séries A, B e C, com 20 times cada.
- Tela da temporada com todas as divisões, quem subiria e quem cairia hoje. "Próxima temporada" mostra a virada antes de confirmar.
- A força dos times muda até 3 pontos por temporada, conforme a campanha. Dá para corrigir à mão ou deixar fixa.
- Um campeonato de pontos corridos que já existe pode virar uma das divisões e continuar o histórico.
- O torneio único continua separado: abrir uma temporada não apaga o torneio em andamento.
- Dados: a chave continua `brocket-0-7`, com a parte nova `seasons`. Jogos das temporadas ficam em formato curto (cerca de 7 mil caracteres por edição, contra 57 mil).
- Pacotes: Série B completada até 20 times e Série C nova, com escudos reais.
- Código: `js/temporadas.js` (regras) e `js/telas-temporada.js` (telas). Testes: `node --test`.

## 0.9.0

- Visual novo em todas as telas: placar de estádio com a organização de um jornal.
- Tela do torneio com manchete, abas (Tabela ou Grupos, Jogos, Mata-mata, Campeão, Números) e a ação principal sempre à mão.
- Mata-mata em chave inteira na tela do celular. Fases com mais de 16 times ficam em uma lista separada.
- Tela do campeão nova, com troféu, caminho até o título e imagem para baixar.
- Baixar imagens, criar outro torneio e apagar ficam no menu "..." do torneio.
- Escudos reais dos clubes e bandeiras das seleções, carregados do serviço público de imagens da ESPN. Enquanto carregam, sem internet ou para times sem escudo conhecido, aparece um escudo desenhado com as cores do time.
- Escudos importados pela pessoa têm prioridade, e os dados salvos não mudam.
- `style.css` refeito do zero, sem `!important`.

As notas abaixo descrevem versões anteriores, inclusive o visual antigo.

# Brocket 0.8.4

Versão organizada com correções de lógica, navegação e visual, sem duplicar funcionalidades já existentes.

## 0.8.4

- Reformulação visual do mata-mata, com cards mais limpos e legíveis.
- Final refeita em visual dark premium, sem o bloco branco anterior.
- Card recolhido mostra o status resumido entre parênteses: `(PR)`, `(PEN)` ou `(PR + PEN)`.
- Detalhes do confronto agora mostram Ida, Volta/Jogo e Decisão, sem repetir o placar dos pênaltis.
- Clique no card para expandir; o botão/aviso de detalhes foi removido.
- Detalhes agora usam apenas um marcador central `+`/`−`, sem botão de texto.
- Contraste dos placares reforçado para não serem ofuscados pelo fundo.
- Background do mata-mata e exportação em PNG mais polidos.
- Motor de placares mantido.


## Principais ajustes

- Mantida chave estável de armazenamento (`brocket-0-7`) para preservar dados entre versões.
- Migração aceita dados da 0.8.4 sem apagar campeonatos, times ou pacotes.
- Liga/Pontos corridos continua limitada a 24 times.
- Grupos e mata-mata continuam permitindo até 48 times.
- Formato Copa 48 mantido automaticamente:
  - 12 grupos de 4
  - classificam 1º, 2º e 8 melhores terceiros
  - mata-mata começa com 32 times
- Classificados aparecem explicitamente, incluindo melhores terceiros.
- Tabelas mantêm `Pos` e coluna de movimento sem título.
- Tabela mobile melhorada com scroll interno e colunas mais compactas.
- Rodadas de liga e grupos agora aparecem por seletor, sem listar tudo de uma vez.
- Estatística "Final com mais gols" considera apenas `stage === "Final"`.
- Títulos nos pênaltis contam apenas pênaltis na final.
- Efeito dourado aplicado ao campeão na final e na tabela.
- Chaveamento visual mais limpo, com final mais destacada.
- Simular tudo limpa a variação de posição para evitar movimentos acumulados absurdos.
- Modo Médio ficou menos propenso a zebras.
- Hotbar com mais respiro inferior para não cobrir conteúdo.

## Funcionalidades já existentes mantidas

- Resultados manuais.
- Grupos manuais.
- Pacotes personalizados.
- Exportar/importar backup.
- Limpar dados locais apenas em Configurações.

## Como subir

Suba somente estes arquivos na raiz do GitHub:

- index.html
- style.css
- pasta js, com dados.js, simulacao.js, torneio.js e telas.js
- README.md

O antigo script.js não é mais usado e pode ser apagado.

## Organização do código

Os scripts são carregados pelo index.html nesta ordem:

- `js/dados.js`: pacotes de times, modelos, gravação no navegador, backup, importação e histórico.
- `js/simulacao.js`: sorteio, tabelas, mata-mata e resultados. Não acessa a tela.
- `js/temporadas.js`: divisões, copas, calendário e virada de ano.
- `js/edicoes.js`: reabre edições encerradas e guarda as regras da próxima.
- `js/torneio.js`: tela do torneio (tabela, jogos, mata-mata, campeão), escudos e imagens exportadas.
- `js/telas-temporada.js`: telas das temporadas.
- `js/ao-vivo.js`: a conta da rodada ao vivo, com os minutos dos gols. `js/telas-ao-vivo.js`: o relógio e a tela dela.
- `js/trofeus.js`: o desenho de cada troféu e a escolha de qual usar.
- `js/telas-trofeus.js`: galeria, página de cada taça e sala de troféus do time.
- `js/telas-historico.js`: aba Histórico e página do time.
- `js/telas.js`: as outras telas, os formulários e os botões.

Para rodar os testes: `node --test`.


## Brocket 0.8.4

- Visual do chaveamento mais polido.
- Campeão com destaque dourado mais uniforme.
- Zebra média menos aleatória.
- Botão "Gerar torneio" também no topo.
- Tabela mobile sem scroll horizontal, mantendo Pos, Time, Pts, J, V e SG.
- Card gigante de classificados removido; Copa 48 agora mostra só regra curta.
- Limpeza automática de grupos manuais incompatíveis.
- Botão para apagar torneio atual.
- Base preparada para exibição coerente de ida/volta com A.P. e pênaltis.

- Correção mais completa de ida/volta: A.P. atualiza o placar da volta e pênaltis só aparecem se o agregado continuar empatado.
- Montagem manual de grupos com contador por grupo e bloqueio de grupo incompleto.


## Brocket 0.8.4

Correção pontual da tabela mobile:

- Cabeçalho continua limpo: Pos, Time, Pts, J, V e SG.
- A variação de posição aparece dentro da célula Time, alinhada como “coluna fake”.
- Remove o “—” quando não houve mudança.
- Simular tudo mantém a variação da última rodada simulada.


## Brocket 0.8.4

Patch de lógica e tabela:

- Recalibra a partida individual, com a mesma fórmula para todos os formatos.
- Favoritos fortes ficam mais consistentes, sem acabar com zebra.
- Corrige o ranking Melhores Defesas: agora ordena pelo menor GC primeiro.
- Remove o negrito forte da coluna J/Jogos no mobile.
- Mantém Pts como principal destaque da tabela.


## Brocket 0.8.4

Patch de ranking e zebra:

- Corrige “Melhor defesa em ligas”: agora menor número de gols sofridos fica primeiro.
- Troca “GP” por “gols” no ranking de ataque.
- Troca “GC” por “gols sofridos” no ranking de defesa.
- Ajusta a zebra pela chance antes do placar sair:
  - tudo continua possível;
  - azarão pode vencer favorito;
  - azarão golear favorito fica mais raro;
  - favorito golear azarão continua possível.

## Brocket 0.8.4

Refinamento pós 0.8.4.1:

- Novo motor universal de placares, usado por liga, grupos, mata-mata e ida/volta.
- Placares comuns ficam mais frequentes e placares caóticos ficam mais raros.
- Diferença de força afeta a chance antes do placar sair; o placar não é reduzido depois.
- Corrige jogo único de mata-mata para permitir empate antes de prorrogação/pênaltis.
- Remove o texto grande “Rebaix.” da tabela e usa marcador visual compacto.
- “Melhor defesa em ligas” vira “Menos gols sofridos em ligas”.
- Exportação PNG/JPEG passa a gerar uma tabela própria, sem rodadas, botões ou hotbar.
- Exportação usa largura maior e nomes completos com marcadores discretos.
- Remove botão redundante de criar campeonato no card vazio da página Campeonatos.
- Simplifica rótulos: Campeonato + Temporada/Edição + Divisão + Formato.
- Mantém STORAGE estável em `brocket-0-7`.


## 0.8.4
- Remoção de campeonato pela lista e pela configuração.
- Campeonato salvo passa a ser a fonte do nome quando a edição é salva no histórico.
- Nome principal segue Campeonato — Divisão — Temporada.
- Tabela mobile mais compacta para caber melhor os nomes.
- Status de campeão/promovido/rebaixado vira marcador lateral no mobile.


## 0.8.4

- Corrige a redundância entre Torneio único e Salvar como edição.
- Em edição, usa apenas o campeonato selecionado; o campo de nome do torneio fica oculto.
- Remove exportação JPEG, mantendo apenas PNG.
- Compacta a tabela mobile para caber melhor o nome dos times.
- Melhora layout do mata-mata/final e aplica polimento visual geral.
- Mantém o motor universal de placares da 0.8.4.2.


## 0.8.4
- Troca marcadores laterais duros por brilho suave nas linhas.
- Classificados/promovidos ficam em negrito e brilho verde, sem selo “Class.”.
- Campeão ganha brilho dourado suave.
- Rebaixados ficam com brilho vermelho suave, sem texto ocupando coluna.


## Brocket 0.8.4
- Mata-mata com apenas o classificado em negrito.
- Final mais compacta e alinhada ao estilo dos demais cards.
- Ida/volta em formato curto com short names.
- Times personalizados podem receber short name opcional.
- Pacotes personalizados aceitam: Nome, força, short.


## 0.8.4
- Exportação PNG alinhada ao visual novo da tabela.
- Destaques dourado, verde e vermelho aplicados no PNG.
- Exportação sem “Class.” ou “Rebaix.” textual.
- Short names do mata-mata preservados.
- Motor de placares mantido.


## 0.8.4 final
- Quantidade escolhida pelo usuário é respeitada para grupos e mata-mata.
- Grupos ajustam automaticamente a quantidade de grupos para caber os times escolhidos.
- Opções de tamanho em grupos/mata-mata vão de 2 a 64 sem pular tamanhos.
- Correção reforçada do espaçamento Pos/Time.


## 0.8.4
- Negrito fica reservado aos classificados/promovidos/campeão.
- Rebaixados e times normais ficam sem negrito pesado.
- Sorteio padrão de grupos agora é por potes, divididos pelo power dos times.
- O sorteio por potes distribui os mais fortes em potes e embaralha dentro dos grupos.
- Mantido STORAGE brocket-0-7 e motor de placares.

## Ajuste bracket 0.8.4

- Refeito o desenho do mata-mata para seguir estrutura clássica de bracket.
- Linhas horizontais e verticais reforçadas para conectar as fases.
- Removida duplicação de A.P. no card e nos detalhes.
- Final mantida dark, com campeão mais legível.
- Tabela ajustada para reduzir corte de nomes longos.

## 0.8.4

Atualização oficial 0.8.4:

- Reconhecimento automático de campeonato por nome.
- Templates para Champions, Libertadores, Copa do Mundo, Mundial de Clubes, Brasileirão, Premier League, La Liga, Serie A, Bundesliga e Ligue 1.
- Botão de aplicar template e aplicação automática quando o nome é reconhecido.
- Integração opcional com football-data.org, usando token salvo apenas no localStorage.
- Busca opcional de times/escudos por código de competição.
- Fallback para escudo automático Brocket quando não houver API, token ou URL.
- Tabela de grupos sem rolagem horizontal no mobile.
- Uso de short name no mobile, sem quebrar o nome em duas linhas.
- Partidas de grupo com short name no mobile.

## Correção da 0.8.4

- Setinhas de variação de posição restauradas dentro da coluna #.
- Botão de buscar escudos oficiais adicionado também no card de template.
- Interface deixa claro que escudo oficial depende de token football-data.org salvo e busca pela API.
- O token não é embutido no código público; deve ser salvo no localStorage pelo usuário.

## Correção desktop da 0.8.4

- A hotbar inferior passa a ser apenas mobile/tablet.
- No desktop, a barra inferior não cobre mais o mata-mata.
- Ajustado o container do chaveamento para não criar rolagem vertical interna feia.
- Mata-mata ficou mais compacto em notebooks e desktops médios.
- Mantida a versão 0.8.4.

## Correção desktop sem scroll da 0.8.4

- O layout do mata-mata agora recalcula a largura dos cards conforme a largura do desktop.
- Remove scroll interno no computador.
- Aumenta altura base dos cards para evitar sobreposição vertical.
- Em notebook/desktop médio, o mata-mata usa short name para caber sem rolagem.
- Detalhes expandidos passam a abrir como sobreposição controlada, sem empurrar/sobrepor a chave inteira.
- Mantida a versão 0.8.4.

## Ajuste estético da 0.8.4

- Adicionada navegação superior para desktop.
- Hotbar inferior passa a ficar focada em mobile/tablet.
- Menus, cards, botões, inputs, abas e painéis foram padronizados.
- Visual geral ficou mais sóbrio, menos neon e menos “template de IA”.
- Mata-mata recebeu camada visual mais limpa, com conectores atrás dos cards.
- Cards do bracket ganharam espaçamento e altura mais estáveis para evitar sobreposição.
- Mantidas as funcionalidades, estrutura de arquivos e versão 0.8.4.
