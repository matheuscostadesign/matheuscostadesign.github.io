---
title: "Deploy em Nuvem vs On-Device: como escolher onde executar modelos de IA"
description: "No deploy em nuvem, o modelo de IA roda em servidores remotos via internet. No on-device, ele roda direto no dispositivo. Entenda quando escolher cada opção."
slug: deploy-nuvem-vs-on-device-ia
author: Matheus Costa
categories: "System Design de IA"
image: /assets/images/posts/2026/12/fde/cloud-vs-on-device-model-deployment.webp
imageCaption: "Comparação entre deploy de modelos de IA em nuvem e on-device, destacando latência, privacidade, custo e arquitetura híbrida."
comments: true
---

No **Deploy em Nuvem** (*Cloud Deployment*), o modelo de IA roda em um servidor poderoso, e o dispositivo envia a pergunta pela internet para receber a resposta. No **Deploy On-Device** (*On-device Deployment*), o modelo roda dentro do próprio dispositivo, sem entrar em contato com nenhum servidor.

Neste artigo, vamos aprender sobre Deploy em Nuvem vs On-Device — os dois lugares onde um modelo de IA pode realmente rodar e fazer seu trabalho. Também vamos ver como o Deploy em Nuvem e o Deploy On-Device diferem entre si, como cada um funciona com exemplos simples, por que um deles é muito poderoso mas fica longe enquanto o outro está muito perto mas é limitado, o que é a abordagem híbrida e quando usar cada opção.

Vamos cobrir os seguintes tópicos:

- O que é deploy?
- Treinamento e inferência
- O que é Deploy em Nuvem?
- O que é Deploy On-Device?
- A grande diferença
- O problema da viagem de ida e volta (round trip)
- Para onde vão os nossos dados?
- Qual pode ser o tamanho do modelo?
- Quem paga a conta?
- O problema da distribuição e atualização
- O que acontece quando a internet cai?
- A abordagem híbrida
- Alguns exemplos reais
- Tabela comparativa das diferenças
- Quando usar cada abordagem?
- Resumo

## O que é deploy?

Antes de entrarmos em Nuvem vs On-Device, precisamos saber o que significa fazer deploy.

Digamos que construímos um modelo de IA. Neste momento, ele é apenas um arquivo grande parado no nosso computador. Ele não consegue fazer nada por ninguém. Ninguém pode usá-lo.

**Fazer deploy significa colocar o modelo em algum lugar onde ele possa ser executado, para que pessoas reais consigam realmente usá-lo.**

Em palavras simples:

**Deploy = Um modelo + Um lugar onde ele roda**

Esse lugar é toda a questão deste artigo. Existem duas escolhas.

Podemos manter o modelo em um computador poderoso bem longe, em um data center, e deixar as pessoas acessarem esse modelo pela internet. Isso se chama **Deploy em Nuvem** (*Cloud Deployment*).

Ou podemos colocar o modelo diretamente dentro do celular, do notebook, do carro ou da câmera que a pessoa está usando. Isso se chama **Deploy On-Device**. Ele também é chamado de **Edge Deployment** (deploy na borda), porque o dispositivo fica na borda da rede, próximo ao usuário.

**Nota:** Quando falamos em dispositivo, não estamos falando apenas de um celular. Um notebook, um smartwatch, um carro, uma câmera de segurança, uma caixa de som inteligente e até um pequeno sensor em uma fábrica são todos dispositivos. A ideia permanece a mesma para todos eles.

Não se preocupe, vamos aprender sobre cada um deles em detalhes.

Antes disso, precisamos entender duas palavras: treinamento e inferência.

## Treinamento e inferência

Um modelo de IA tem duas fases muito diferentes em sua vida.

O **Treinamento** (*Training*) é a fase em que o modelo aprende. Mostramos a ele quantidades enormes de dados, repetidas vezes, e ele vai se ajustando aos poucos até ficar bom na tarefa. Esse é um trabalho extremamente pesado. Pode exigir milhares de máquinas poderosas rodando durante semanas.

A **Inferência** (*Inference*) é a fase em que o modelo responde. O aprendizado já terminou. Entregamos uma pergunta e ele nos devolve uma resposta. Esse é um trabalho muito mais leve do que o treinamento.

Para facilitar o entendimento, podemos pensar nisso como um estudante. O treinamento é o estudante estudando por anos. A inferência é o estudante sentado em uma prova respondendo a uma questão. Estudar por anos exige uma faculdade inteira. Responder a uma questão exige apenas uma caneta.

Aqui, podemos notar algo importante. O treinamento quase sempre acontece na nuvem, porque nenhum celular consegue lidar com esse tipo de trabalho.

Portanto, quando falamos sobre Deploy em Nuvem vs On-Device, estamos falando de **inferência**. Estamos fazendo uma pergunta simples:

> Onde o modelo roda quando um usuário real pergunta algo a ele?

Agora que sabemos disso, vamos entender o Deploy em Nuvem.

## O que é Deploy em Nuvem?

**No Deploy em Nuvem, o modelo vive em um servidor poderoso em um data center, e o dispositivo envia a pergunta pela internet para obter a resposta.**

O dispositivo em si quase não faz nada. Ele apenas coleta a pergunta, envia, espera e mostra a resposta.

A melhor maneira de aprender isso é com um exemplo.

Digamos que abrimos o ChatGPT no nosso celular e digitamos "Explique a gravidade para uma criança". O celular não pensa. O celular empacota nossa frase em uma requisição de rede e a envia para um servidor. Esse servidor abriga um modelo muito grande. O modelo lê nossa frase, produz a resposta e envia a resposta de volta para o nosso celular. O celular apenas a exibe.

Podemos visualizar o Deploy em Nuvem assim:

```text
   Nosso celular                 Internet                    Servidor na nuvem
   -------------                 --------                    -----------------

   [ Pergunta ]  --------------------------------------->  [ Modelo muito grande ]
                                                                      |
                                                                  pensando
                                                                      |
   [ Resposta ]  <---------------------------------------  [      Resposta      ]

                         O processamento acontece longe
```

Aqui, podemos ver que o celular é apenas um mensageiro. Todo o trabalho real é feito no servidor.

É assim que a maioria dos produtos de IA funciona hoje. ChatGPT, Claude, Gemini, ferramentas de geração de imagens e quase todo recurso de IA dentro de um site são implantados na nuvem.

Temos um artigo detalhado sobre [como funciona o vLLM](/blog/como-funciona-vllm) que explica como um servidor desse tipo lida com milhares de usuários ao mesmo tempo.

**Vantagens:**

- O modelo pode ser tão grande quanto quisermos, porque o servidor é muito poderoso.
- Podemos atualizar o modelo a qualquer momento, e todos os usuários recebem a nova versão instantaneamente. Ninguém precisa instalar nada.
- O mesmo modelo atende a todos os usuários, tenham eles um celular antigo ou um novo.
- Podemos acompanhar o que está acontecendo, coletar logs e corrigir problemas rapidamente.

**Desvantagens:**

- O usuário precisa ter internet. Sem internet significa sem resposta.
- Cada resposta exige uma viagem de ida e volta pela rede, então existe um atraso.
- Os dados do usuário saem do dispositivo e vão para um servidor pertencente a outra empresa.
- Pagamos por cada requisição, para sempre. A conta nunca para de chegar.
- Se o nosso servidor cair, o recurso para de funcionar para todos os usuários no mesmo instante.

Isso foi tudo sobre Deploy em Nuvem. Agora é hora de aprender sobre Deploy On-Device.

## O que é Deploy On-Device?

**No Deploy On-Device, o modelo vive dentro do próprio dispositivo, e o dispositivo executa o modelo em seu próprio hardware sem entrar em contato com nenhum servidor.**

Não há requisição de rede. Não há servidor. A pergunta nunca sai do dispositivo.

Vamos pegar um exemplo. Quando desbloqueamos o celular com o rosto, o telefone está rodando um modelo de IA. Esse modelo olha para a imagem da câmera e decide se aquela pessoa é o dono ou não. Ele faz isso em uma fração de segundo, mesmo em modo avião, mesmo em um subsolo sem sinal.

Podemos visualizar o Deploy On-Device assim:

```text
   Nosso celular
   --------------------------------------------------------

     [ Pergunta ]  ---->  [ Modelo pequeno ]  ---->  [ Resposta ]

   --------------------------------------------------------
                Nada nunca sai do dispositivo
```

Aqui, podemos ver que não existe nenhuma seta saindo para fora. Todo o ciclo é fechado dentro do dispositivo.

Muitos recursos que usamos todos os dias rodam on-device. O teclado que prevê a próxima palavra, o cancelamento de ruído nas chamadas, a palavra de ativação ("Hey" / "Ok") que acorda o assistente, a tradução offline, o app de fotos que encontra todas as imagens do nosso cachorro e o sistema de direção autônoma dentro de um carro estão todos rodando no dispositivo.

Temos um artigo detalhado sobre [como o llama.cpp roda LLMs localmente em hardware comum](/blog/como-llama-cpp-roda-llms-localmente) que mostra como até mesmo um grande modelo de linguagem consegue rodar em um notebook ou celular comum.

**Vantagens:**

- Funciona sem internet.
- É muito rápido, porque não existe viagem de ida e volta pela rede.
- Os dados do usuário permanecem no dispositivo, então a privacidade é muito maior.
- Não pagamos conta de servidor por cada requisição. O próprio hardware do usuário faz o trabalho.

**Desvantagens:**

- O modelo precisa ser pequeno, porque um celular tem memória limitada e energia limitada.
- Um modelo menor costuma ser menos capaz do que um modelo gigante na nuvem.
- Rodar o modelo consome bateria e aquece o dispositivo.
- Cada dispositivo é diferente, então precisamos fazer o modelo funcionar tanto em celulares antigos quanto em novos.
- Atualizar o modelo significa lançar uma atualização do aplicativo, e muitos usuários demoram semanas para atualizar ou nunca atualizam.
- Não conseguimos ver facilmente o que deu errado, porque tudo aconteceu dentro do dispositivo do usuário.

Agora que aprendemos sobre ambos, vamos entender a grande diferença entre eles.

## A grande diferença

Todo o resto deriva deste único ponto:

> No Deploy em Nuvem, os dados viajam até o modelo. No Deploy On-Device, o modelo viaja até os dados.

Essa é toda a ideia.

Podemos visualizar os dois lados juntos assim:

```text
   Deploy em Nuvem                       Deploy On-Device
   ---------------                       ----------------

    [ Um modelo grande ]                 +----------+ +----------+ +----------+
       ^      ^      ^                   | Usuário1 | | Usuário2 | | Usuário3 |
       |      |      |                   | +modelo  | | +modelo  | | +modelo  |
     dados  dados  dados                 +----------+ +----------+ +----------+
       |      |      |
   [Usu. 1][Usu. 2][Usu. 3]              Nenhum dado sai de nenhuma caixa

   Um modelo, os dados se movem          Muitas cópias, nada se move
```

Aqui, podemos ver a diferença com clareza. À esquerda, existe apenas um modelo, e todas as setas apontam para ele. À direita, não há nenhuma seta saindo para fora, porque cada dispositivo carrega sua própria cópia do modelo.

Na nuvem, enviamos uma única cópia do modelo para um data center e, a partir daí, bilhões de pedaços de dados dos usuários viajam até ele, uma requisição de cada vez.

No dispositivo, enviamos uma cópia do modelo para cada aparelho uma única vez e, depois disso, nenhum dado jamais viaja para lugar nenhum.

Assim que entendemos essa única frase, cada vantagem e cada desvantagem se torna óbvia. Vamos passar por elas uma por uma.

## O problema da viagem de ida e volta (round trip)

Vamos falar de velocidade primeiro, porque é aqui que a diferença é mais fácil de sentir.

Quando enviamos uma pergunta para a nuvem, nossos dados precisam viajar fisicamente. Eles vão do celular até a torre de telefonia, da torre através de vários cabos — às vezes cruzando um oceano — até finalmente chegarem ao servidor. Depois, toda a jornada acontece novamente no sentido inverso para a resposta.

Podemos ver a jornada assim:

```text
   Celular --> Torre --> Cabos --> Data center --> Modelo executa
                                                         |
   Celular <-- Torre <-- Cabos <-- Data center <--   Resposta
```

Essa viagem custa tempo antes mesmo de o modelo começar a pensar. Em uma boa conexão, pode levar cerca de 50 a 200 milissegundos. Em uma conexão fraca, pode ser muito pior.

No dispositivo, toda essa jornada não existe. A pergunta vai de uma parte do celular para outra parte do mesmo celular, e isso leva quase zero tempo.

Para um aplicativo de chat, 200 milissegundos está ótimo. Ninguém percebe.

Mas agora vamos pegar um caso de uso real em que isso não está nada bem. Considere um carro autônomo. A câmera vê uma criança entrando na rua. Se o carro enviar essa imagem para um servidor na nuvem e esperar a resposta, ele continua se movendo durante a espera. A 100 quilômetros por hora, uma espera de 200 milissegundos significa que o carro já percorreu cerca de 5 metros de olhos fechados. E se a rede cair por dois segundos, o carro fica completamente cego por mais de 50 metros.

Portanto, para esse caso de uso, enviar os dados para longe não é uma opção. O modelo precisa ficar dentro do carro.

A mesma lógica vale para cancelamento de ruído durante uma ligação, efeitos de câmera ao vivo, sugestões de teclado e desbloqueio facial. Todos esses recursos precisam parecer instantâneos, então todos eles são implantados on-device.

**Esta é a primeira regra: se a resposta precisa ser instantânea ou não dá para confiar na rede, vamos de on-device.**

Para aprender Engenharia de Inferência de LLMs e Deploy e Serving de Modelos em profundidade, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Para onde vão os nossos dados?

Agora vamos discutir privacidade.

No Deploy em Nuvem, os dados do usuário saem do dispositivo. Sua voz, sua foto, sua mensagem ou seu laudo médico viajam pela internet e pousam em uma máquina pertencente a uma empresa.

Essa empresa pode ser muito cuidadosa. Pode criptografar tudo e apagar rapidamente. Mas o fato simples permanece: os dados saíram das mãos do usuário.

No Deploy On-Device, os dados nunca saem. Não há nada para interceptar, nada para vazar e nada para armazenar em um servidor.

Isso importa muito em certas situações. Um aplicativo hospitalar lendo laudos de pacientes, um app de banco lendo documentos de um cliente, um teclado lendo tudo o que digitamos e um app de fotos analisando imagens da nossa família são todos extremamente sensíveis. Em muitos países, existem também leis sobre para onde os dados dos usuários podem viajar.

Aqui, o on-device nos dá algo que a nuvem não consegue entregar facilmente. O usuário não precisa confiar em nós, porque nós nunca recebemos os dados dele em primeiro lugar.

**Nota:** Existe uma opção intermediária também. Uma empresa pode rodar o modelo em seus próprios servidores, dentro do seu próprio prédio. Isso se chama **deploy on-premise**. Os dados ainda viajam, mas viajam apenas dentro da rede interna da empresa e nunca chegam a uma empresa externa. Hospitais, bancos e órgãos governamentais usam muito isso. Essa abordagem entrega a privacidade do on-device com o poder da nuvem, mas a empresa precisa comprar e manter todo esse hardware caro por conta própria.

Podemos comparar o quão longe os dados do usuário viajam em cada opção assim:

```text
   On-device     [ Dados ]                             Os dados nunca saem
                                                       do dispositivo

   On-premise    [ Dados ] ---> [ Servidor próprio     Os dados saem do dispositivo,
                                  da empresa ]         mas ficam dentro da empresa

   Nuvem         [ Dados ] ---> [ Servidor de          Os dados saem do dispositivo
                                  outra empresa ]      e também saem da empresa
```

Aqui, podemos notar que privacidade não é uma questão de sim ou não. É uma questão de distância. Quanto mais curta a jornada dos dados, menos lugares existem de onde eles podem vazar.

**Esta é a segunda regra: se os dados são profundamente pessoais ou a lei restringe a movimentação deles, vamos de on-device.**

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode fazer a transição para papéis como:

- AI Engineer
- Forward Deployed Engineer
- AI Agent Engineer
- Harness Engineer
- Voice AI Engineer
- AI Architect
- LLM Engineer
- LLM Inference Engineer
- Gen AI Engineer
- MLOps Engineer
- ML Engineer
- Deep Learning Engineer

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Qual pode ser o tamanho do modelo?

Agora vamos falar de poder computacional — e é aqui que a nuvem vence com folga.

Um servidor na nuvem pode ter vários [chips especializados](/blog/como-gpu-funciona-deep-learning) trabalhando juntos, com centenas de gigabytes de memória rápida e uma fonte de energia que nunca se preocupa com bateria. Ele consegue rodar um modelo com centenas de bilhões de parâmetros.

**Nota:** Parâmetros são os números internos que um modelo aprende durante o treinamento. Mais parâmetros normalmente significam que o modelo sabe mais e raciocina melhor, mas também significam que o arquivo do modelo é maior e precisa de mais memória para rodar.

Um celular é um mundo completamente diferente. Ele tem uma bateria pequena, memória limitada compartilhada com todos os outros aplicativos e não pode esquentar na nossa mão. Um modelo que roda confortavelmente em um celular costuma ter, no máximo, alguns bilhões de parâmetros — e mesmo assim precisa ser comprimido para caber.

Vamos colocar alguns números nisso, apenas para facilitar o entendimento. Um grande modelo na nuvem pode ter centenas de gigabytes de tamanho. Um modelo que cabe em um celular costuma ficar entre algumas centenas de megabytes e alguns poucos gigabytes. É uma diferença enorme.

Para fazer um modelo caber em um dispositivo, usamos técnicas como:

- **[Quantização](/blog/quantizacao-de-modelos-llms)** (*Quantization*): armazenar os números do modelo com menos precisão, por exemplo usando 4 bits em vez de 16 bits. Isso pode reduzir o modelo a um quarto do seu tamanho mantendo a maior parte da qualidade.
- **Poda** (*Pruning*): remover as partes do modelo que contribuem muito pouco, como podar os galhos de uma árvore que não dão frutos.
- **[Destilação](/blog/destilacao-de-conhecimento-llms)** (*Distillation*): treinar um modelo pequeno para copiar o comportamento de um modelo grande, como um estudante aprendendo diretamente com um professor.

Podemos visualizar essa redução assim:

```text
   Modelo grande na nuvem
   [##############################################]  centenas de gigabytes
                        |
                        |  Quantização - menos bits para cada número
                        |  Poda        - remove as partes que fazem muito pouco
                        |  Destilação  - treina uma cópia pequena do modelo grande
                        v
   Modelo pequeno on-device
   [##]                                              no máximo alguns gigabytes
```

Aqui, podemos ver que o modelo precisa passar por um processo de compressão antes de poder morar dentro de um celular. Cada técnica remove um pouco de peso, e o que sai no final é um arquivo muito menor.

Essas técnicas são muito eficazes, mas não fazem mágica. Um modelo pequeno comprimido não vai igualar um modelo gigante na nuvem em raciocínio difícil, documentos longos ou conhecimento profundo de mundo.

Dito isso, a diferença diminui a cada ano. Os [modelos pequenos (SLMs)](/blog/small-language-models-slms) estão ficando melhores, e os chips de celular estão ficando mais potentes. Um modelo pequeno hoje já consegue fazer muitas coisas que exigiam um modelo gigante na nuvem poucos anos atrás. Portanto, tarefas que hoje precisam ir para a nuvem podem rodar confortavelmente no dispositivo amanhã.

**Esta é a terceira regra: se a tarefa exige inteligência máxima, vamos para a nuvem.**

Se quiser se aprofundar em Quantização e Otimizações, Compressão de Modelos, Destilação de Conhecimento e SLMs, tudo isso é abordado no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School, onde também construímos um Large Language Model (LLM) do zero.

## Quem paga a conta?

Agora vamos discutir custo, porque essa decisão muitas vezes se resume a dinheiro.

No Deploy em Nuvem, pagamos pelos servidores e pagamos por cada requisição. Dez usuários custam pouco. Dez milhões de usuários custam muito. O custo cresce a cada novo usuário e nunca para. É um custo contínuo que carregamos para sempre.

No Deploy On-Device, o custo pesado fica no início. Investimos esforço de engenharia para encolher o modelo, fazê-lo rodar em muitos dispositivos diferentes e testá-lo em todo lugar. Mas, depois que o aplicativo é publicado, cada resposta não nos custa nada, porque o próprio aparelho do usuário faz o trabalho. Dez usuários e dez milhões de usuários custam o mesmo para nós.

Podemos ver como os dois custos se comportam assim:

```text
   Custo para nós
      ^
      |                                          /
      |                                       /      Nuvem
      |                                    /         (cresce com cada usuário)
      |                                 /
      |  +---------------------------/-------------  On-device
      |  |                        /                  (pago uma vez, depois fixo)
      |  |                     /
      |  |                  /
      |  |               /
      |  |            /
      +--+-----------------------------------------> Número de usuários
```

Aqui, podemos notar que as duas linhas se cruzam em um ponto. A linha do on-device começa alta, por causa daquele custo inicial de engenharia, e depois permanece reta para sempre. A linha da nuvem começa perto de zero e continua subindo a cada novo usuário. Antes do ponto de cruzamento, a nuvem é mais barata. Depois do ponto de cruzamento, a nuvem se torna muito mais cara e nunca para de crescer.

Há um porém aqui. O custo não desaparece; ele apenas muda para o usuário. O usuário paga essa conta em bateria, em espaço de armazenamento e em um celular aquecido. Portanto, precisamos ter bom senso e só rodar on-device quando realmente vale a pena.

**Esta é a quarta regra: se temos um número enorme de usuários fazendo uma tarefa simples e repetida, o on-device economiza muito dinheiro.**

## O problema da distribuição e atualização

Vamos discutir mais uma diferença prática que muita gente esquece ao comparar as duas opções.

No Deploy em Nuvem, o modelo fica no nosso próprio servidor. Se descobrirmos um erro no modelo na segunda-feira de manhã, podemos substituí-lo e, na segunda-feira à tarde, todos os usuários do mundo já estarão usando a versão corrigida. O usuário nem percebe que algo mudou. Essa é uma vantagem enorme, e é o motivo pelo qual equipes que experimentam muito preferem a nuvem.

No Deploy On-Device, o modelo está dentro do aplicativo que o usuário instalou. Dois problemas entram em cena aqui.

**Problema 1:** O modelo precisa ser baixado. Se o nosso modelo tiver 2 GB, ou o nosso aplicativo passa a ter 2 GB — o que quase ninguém vai instalar — ou baixamos o modelo separadamente após a primeira abertura, o que faz o usuário esperar e gastar seus dados móveis. Muitos usuários vão abandonar o app durante essa espera.

**Problema 2:** O modelo não pode ser corrigido rapidamente. Lançamos uma nova versão do aplicativo e ficamos esperando. Alguns usuários atualizam no mesmo dia. Alguns atualizam depois de um mês. Alguns nunca atualizam. Assim, uma versão antiga e quebrada do nosso modelo continua rodando em dispositivos reais por muito tempo, e não há nada que possamos fazer.

Digamos que corrigimos o modelo na segunda-feira de manhã. A parcela de usuários que realmente recebe a nossa correção se parece com isto:

```text
   Nuvem
   Segunda   [##################################################]  100%

   On-device
   Segunda   [                                                  ]    0%
   Dia 3     [###############                                   ]   30%
   Semana 2  [###################################               ]   70%
   Mês 2     [##########################################        ]   85%
   Depois    [#############################################     ]   90%
                                                                    e para por aqui
```

Aqui, podemos ver a dor real. Na nuvem, a correção chega a todo mundo em minutos. No dispositivo, a correção se arrasta lentamente por semanas e nunca alcança 100% das pessoas, porque alguns usuários simplesmente nunca atualizam seus aplicativos.

Existe ainda mais uma coisa. O dispositivo em si não está sob o nosso controle. Um celular básico de três anos atrás e um modelo topo de linha recém-lançado são máquinas completamente diferentes, com chips diferentes, memórias diferentes e velocidades diferentes. Nosso modelo precisa funcionar em todos eles, e testar isso direito exige bastante esforço.

**Esta é a quinta regra: se precisamos mudar o modelo com frequência ou não podemos arcar com um download grande, a nuvem é muito mais segura.**

## O que acontece quando a internet cai?

Vamos pensar em um momento simples do dia a dia.

Um viajante pousa em um novo país. Ainda não tem chip local e o Wi-Fi do aeroporto não está funcionando. Ele aponta a câmera do celular para uma placa escrita em um idioma que não consegue ler e precisa de uma tradução naquela hora.

Se o recurso de tradução estiver implantado na nuvem, nada acontece. O aplicativo mostra um ícone de carregamento e depois um erro. O usuário fica travado.

Se o modelo de tradução estiver no dispositivo, o celular lê a placa e mostra o significado ali mesmo. Funciona perfeitamente, com zero barras de sinal.

Podemos ver as duas situações assim:

```text
   Zero barras de sinal
   --------------------

   Nuvem       [ Celular ]  --X-->  [ Servidor ]        Carregando, depois erro
                           caminho quebrado

   On-device   [ Celular ]  ---->  [ Modelo pequeno ]  ---->  Tradução exibida
                           tudo dentro do celular
```

Aqui, podemos ver que o caminho da nuvem tem um elo quebrado no meio, e um único elo quebrado já basta para parar o recurso inteiro. O caminho on-device não tem nenhum elo que possa quebrar.

A mesma coisa acontece em um vilarejo com sinal fraco, em uma garagem no subsolo, dentro de um túnel de metrô e em um avião.

Portanto, disponibilidade não é um detalhe pequeno. Para alguns produtos, funcionar offline é a própria razão de o produto ser útil.

**Esta é a sexta regra: se o recurso precisa continuar funcionando sem internet, ele tem que ser on-device.**

Temos um programa completo sobre tópicos de MLOps e LLMOps como Deploy em Nuvem vs On-Device, Monitoramento e Logging, e Infraestrutura e Plataforma — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## A abordagem híbrida

Até agora, aprendemos sobre nuvem e on-device como duas escolhas separadas. Mas, no mundo real, não precisamos escolher apenas uma.

É aí que entra a abordagem híbrida para salvar o dia.

**Na abordagem híbrida, um modelo pequeno roda no dispositivo e lida com o trabalho fácil, e o grande modelo na nuvem só é chamado quando a tarefa é genuinamente difícil.**

Podemos visualizar isso assim:

```text
          [ Pergunta do usuário ]
                     |
                     v
       [ Modelo pequeno no dispositivo ]
                     |
          Consigo resolver isso?
                     |
           +---------+---------+
           |                   |
          Sim                 Não
           |                   |
           v                   v
   [ Responde no        [ Envia para o grande
     dispositivo ]        modelo na nuvem ]
                               |
                               v
                         [ Resposta ]
```

Aqui, podemos ver que a maioria das perguntas é respondida ali mesmo no dispositivo, de forma rápida e privada. Apenas as difíceis viajam para a nuvem.

Vamos pegar um caso de uso real. Um [assistente de voz](/blog/system-design-agente-de-voz-tempo-real) funciona exatamente assim. A detecção da palavra de ativação (*wake word*) roda sempre no dispositivo, ouvindo silenciosamente. Quando ouve a palavra de ativação, um pequeno modelo on-device tenta lidar com comandos simples como "defina um timer para dez minutos" ou "ligue a lanterna". Esses comandos nunca tocam na internet. Mas, quando pedimos algo como "escreva um poema sobre as monções", o assistente envia isso para a nuvem, porque o modelo pequeno não consegue fazer isso bem.

A abordagem híbrida nos dá velocidade e privacidade no caso comum, e inteligência total no caso difícil e raro. Ela também nos dá um plano de contingência seguro, porque quando a rede cai, o dispositivo ainda consegue lidar com as tarefas simples em vez de falhar por completo.

Quase todos os problemas ficam resolvidos. É por isso que a maioria dos produtos sérios acaba chegando aqui.

Temos um artigo detalhado sobre [LLM Routing (roteamento de modelos)](/blog/llm-routing-roteamento-de-modelos) que explica como um sistema decide qual modelo deve atender qual requisição.

Existe mais um padrão útil que vale a pena conhecer. Às vezes o modelo roda na nuvem, mas o aprendizado acontece no dispositivo. Isso se chama **[Federated Learning](https://outcomeschool.com/blog/federated-learning)** (Aprendizado Federado). Cada dispositivo aprende um pouco com os dados do seu próprio usuário, e apenas a pequena atualização aprendida é enviada de volta — nunca os dados brutos em si. O teclado do nosso celular melhora dessa forma.

Podemos visualizar o Federated Learning assim:

```text
       Celular 1            Celular 2            Celular 3
   [ dados do usu. ]    [ dados do usu. ]    [ dados do usu. ]    ficam no celular
           |                    |                    |
      aprendizado          aprendizado          aprendizado       acontece no celular
           |                    |                    |
   [  atualização  ]    [  atualização  ]    [  atualização  ]    só isso viaja
           |                    |                    |
           +--------------------+--------------------+
                                |
                                v
                 [ Modelo aprimorado na nuvem ]
```

Aqui, podemos notar que a caixa de dados do usuário aparece apenas no topo e nunca desce. Apenas a pequena atualização viaja até a nuvem. Assim, o modelo na nuvem continua ficando melhor sem nunca ver o que ninguém digitou.

Agora entendemos todas as três opções. Vamos olhar alguns exemplos reais antes de resumir.

## Alguns exemplos reais

A melhor forma de tornar isso concreto é olhar para recursos que já usamos todos os dias e perguntar onde cada um roda e por quê.

| Recurso | Onde roda | Por quê |
| --- | --- | --- |
| Desbloqueio facial no celular | On-device | Precisa ser instantâneo, precisa funcionar offline e o rosto é um dado muito pessoal |
| Previsão de palavras no teclado | On-device | Roda a cada toque de tecla, então uma viagem pela rede é impossível |
| Cancelamento de ruído em uma ligação | On-device | Precisa processar o som em tempo real, sem atraso algum |
| Tradução offline de uma placa | On-device | O usuário frequentemente está sem sinal justamente quando precisa |
| Direção autônoma em um carro | On-device | Um atraso ou queda de rede pode causar um acidente |
| ChatGPT respondendo uma pergunta longa | Nuvem | Precisa de um modelo muito grande que não cabe em um celular |
| Geração de imagem a partir de texto | Nuvem | Trabalho muito pesado que drenaria rapidamente a bateria do celular |
| Busca nas próprias fotos por palavras | On-device ou híbrido | As fotos são privadas e o índice de busca já está no celular |
| Assistente de voz | Híbrido | Palavra de ativação e comandos simples on-device; perguntas difíceis na nuvem |
| Hospital lendo laudos de pacientes | On-premise | Os dados não têm permissão para sair da rede própria do hospital |

Aqui, podemos notar um padrão claro. Tudo o que precisa ser instantâneo, privado ou offline vai para o dispositivo. Tudo o que precisa de inteligência profunda vai para a nuvem. E tudo o que precisa dos dois acaba sendo híbrido.

**Fique atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning direto no seu e-mail.

## Tabela comparativa das diferenças

Vamos organizar em tabela as diferenças entre Deploy em Nuvem e Deploy On-Device para facilitar o entendimento e ajudar você a decidir qual usar de acordo com o seu caso de uso.

| Critério | Deploy em Nuvem | Deploy On-Device |
| --- | --- | --- |
| Onde o modelo roda | Em um servidor em um data center | Dentro do dispositivo do usuário |
| Para onde vão os dados | Viajam pela internet até o servidor | Nunca saem do dispositivo |
| Precisa de internet | Sim, sempre | Não |
| Velocidade | Mais lento, por causa da viagem de ida e volta na rede | Mais rápido, sem nenhuma viagem pela rede |
| Tamanho do modelo | Muito grande, centenas de bilhões de parâmetros | Pequeno, geralmente alguns bilhões no máximo, e comprimido |
| Qualidade da resposta | Mais alta, já que o modelo é o mais forte disponível | Boa o suficiente para tarefas focadas, mais fraca em raciocínio difícil |
| Privacidade | Menor, já que os dados saem das mãos do usuário | Maior, já que os dados ficam com o usuário |
| Custo para nós | Pagamos por cada requisição, para sempre | Principalmente um custo único de engenharia |
| Custo para o usuário | Apenas seus dados de internet | Bateria, espaço de armazenamento e aquecimento |
| Atualização do modelo | Instantânea para todos, basta atualizar o servidor | Exige atualização do app, e muitos usuários demoram a atualizar |
| Diferenças de hardware | Apenas um tipo de máquina para se preocupar | Precisa funcionar em milhares de dispositivos diferentes |
| Visibilidade para nós | Podemos ver logs e corrigir problemas rapidamente | Muito difícil ver o que aconteceu no dispositivo do usuário |
| Melhor para | Raciocínio difícil, documentos longos, geração, conhecimento amplo | Tarefas instantâneas, privadas, repetitivas e offline |

## Quando usar cada abordagem?

**Use Deploy em Nuvem quando:**

- A tarefa precisa do modelo mais forte possível, como raciocínio profundo, compreensão de documentos longos ou geração de alta qualidade.
- Os usuários já estão online enquanto usam o recurso, por exemplo em um site.
- Queremos melhorar o modelo com frequência e entregar a mudança para todos imediatamente.
- O número de usuários é pequeno o suficiente para que a conta do servidor seja confortável.
- O modelo é grande demais para caber em um dispositivo.
- Precisamos ver logs, medir qualidade e corrigir problemas rapidamente.

**Use Deploy On-Device quando:**

- A resposta precisa parecer instantânea, como efeitos de câmera, sugestões de teclado ou um carro reagindo à estrada.
- Os dados são muito pessoais, como prontuários médicos, fotos privadas ou tudo o que o usuário digita.
- O recurso precisa funcionar sem internet.
- Temos um número muito grande de usuários fazendo a mesma tarefa simples, e a conta da nuvem ficaria pesada demais.
- A tarefa é restrita e focada, de modo que um modelo pequeno consegue executá-la bem.

**Use a abordagem híbrida quando:**

- A maioria das requisições é fácil, mas algumas são difíceis.
- Queremos privacidade e velocidade no caso comum, sem abrir mão da qualidade no caso raro.
- Precisamos de um fallback seguro, para que o recurso continue funcionando de forma básica mesmo quando a rede cai.

**Use Deploy On-Premise quando:**

- Os dados não têm permissão legal para sair da organização, como prontuários de pacientes ou documentos bancários.
- Precisamos do poder de um modelo grande, mas não podemos enviar os dados para uma empresa externa.
- A organização é grande o suficiente para comprar e manter seu próprio hardware.

## Resumo

Vamos fazer uma recapitulação rápida de tudo o que aprendemos:

- Deploy significa colocar um modelo em um lugar onde ele possa rodar para usuários reais. Existem dois lugares principais: a nuvem e o dispositivo.
- O treinamento quase sempre acontece na nuvem. Este artigo trata de inferência, que é o modelo respondendo a uma pergunta real.
- No Deploy em Nuvem, os dados viajam até o modelo. O modelo pode ser enorme e muito capaz, mas existe atraso de rede, dependência de internet, preocupação com privacidade e uma cobrança a cada requisição.
- No Deploy On-Device, o modelo viaja até os dados. É instantâneo, privado, funciona offline e não custa por requisição, mas o modelo precisa ser pequeno e consome a bateria do usuário.
- A viagem de ida e volta (round trip) é o que torna a nuvem mais lenta. Para carros autônomos, efeitos de câmera e palavras de ativação, esse atraso não é aceitável.
- Quantização, poda (pruning) e destilação são as técnicas que usamos para encolher um modelo até caber em um dispositivo.
- Distribuir um modelo para dispositivos é difícil. Ele precisa ser baixado e, uma vez publicado, não conseguimos corrigi-lo rapidamente.
- O deploy on-premise é uma opção intermediária, em que a empresa roda o modelo em seus próprios servidores dentro do seu próprio prédio.
- A abordagem híbrida resolve tarefas fáceis no dispositivo e envia apenas as difíceis para a nuvem. A maioria dos produtos reais acaba seguindo esse caminho.
- O Federated Learning permite que o modelo aprenda com os dados dos usuários sem que esses dados jamais saiam do dispositivo.

Agora você já compreende o Deploy em Nuvem vs On-Device e pode decidir o lugar certo para rodar o seu modelo de acordo com o seu caso de uso.

## Perguntas Frequentes

### O que é Edge Deployment?

Edge Deployment é outro nome para Deploy On-Device. O modelo roda diretamente dentro do celular, notebook, carro ou câmera que a pessoa está usando. Chama-se *edge* (borda) porque o dispositivo fica na borda da rede, bem próximo ao usuário.

### O Deploy On-Device é sempre mais barato do que o Deploy em Nuvem?

Não. O Deploy On-Device tem um custo inicial alto de engenharia para encolher o modelo e fazê-lo funcionar em muitos dispositivos, então a nuvem é mais barata até que o número de usuários cresça o suficiente. Depois disso, a conta da nuvem continua crescendo a cada novo usuário. Além disso, o custo não desaparece no dispositivo: ele passa para o usuário em forma de bateria, armazenamento e aquecimento.

### Um modelo pequeno on-device consegue igualar um modelo grande na nuvem?

Não. Quantização, poda e destilação são muito eficazes, mas um modelo pequeno comprimido não iguala um modelo gigante na nuvem em raciocínio difícil, documentos longos ou conhecimento profundo de mundo. Dito isso, a diferença diminui a cada ano conforme os modelos pequenos evoluem e os chips dos celulares ficam mais fortes.

### Um modelo chega a aprender no próprio dispositivo?

Sim, com o Federated Learning. O treinamento quase sempre acontece na nuvem, mas no Federated Learning cada dispositivo aprende um pouco com os dados do seu próprio usuário. Apenas a pequena atualização aprendida é enviada de volta — nunca os dados brutos em si. O teclado do nosso celular melhora dessa maneira.

### Deploy On-Premise é a mesma coisa que Deploy On-Device?

Não. No Deploy On-Premise, uma empresa roda o modelo em seus próprios servidores dentro do seu próprio prédio. Os dados ainda saem do dispositivo, mas permanecem dentro da rede interna da empresa. Ele entrega a privacidade do on-device com o poder da nuvem, mas a empresa precisa comprar e manter todo o hardware.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/cloud-vs-on-device-model-deployment).
