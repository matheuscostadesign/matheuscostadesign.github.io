---
title: "TensorRT-LLM: como funciona a otimização extrema de inferência em GPUs NVIDIA"
description: "TensorRT-LLM é uma biblioteca open-source da NVIDIA que acelera ao máximo a execução de LLMs em GPUs NVIDIA preparando e otimizando o modelo com antecedência."
slug: como-funciona-tensorrt-llm
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/how-does-tensorrt-llm-work.webp
imageCaption: "Arquitetura de otimização de inferência do TensorRT-LLM para execução de LLMs em alta velocidade em GPUs NVIDIA."
comments: true
---

TensorRT-LLM é uma biblioteca open-source da NVIDIA que faz com que grandes modelos de linguagem (LLMs) rodem o mais rápido possível em GPUs NVIDIA. Nós entregamos a ela um modelo pronto e ela nos devolve uma versão altamente ajustada e pronta para rodar na nossa GPU.

Neste artigo, vamos aprender como o TensorRT-LLM funciona — o motor da própria NVIDIA que extrai a maior velocidade possível de uma GPU NVIDIA ao executar um grande modelo de linguagem. Também vamos ver o que significa inferência, o que é um kernel de GPU, por que a execução normal de um modelo desperdiça muito tempo da GPU, como o TensorRT-LLM prepara o modelo com antecedência em vez de decidir tudo na hora, como fusão de kernels (kernel fusion), quantização, paged KV cache, in-flight batching, CUDA graphs e speculative decoding adicionam velocidade individualmente, como um único modelo é distribuído por várias GPUs e onde essa abordagem funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O que é inferência?
- O que é uma GPU e o que é um kernel?
- O problema: a GPU gasta seu tempo com as coisas erradas
- O que é o TensorRT-LLM?
- A grande ideia: preparar o modelo com antecedência
- A etapa de build: de um modelo a um engine
- Fusão de kernels (kernel fusion)
- Quantização
- Kernels de atenção customizados
- O paged KV cache
- In-flight batching
- CUDA graphs
- Speculative decoding
- Executando um modelo em várias GPUs
- Como realmente servimos o modelo
- O backend PyTorch: o caminho mais novo e mais fácil
- A jornada completa de uma requisição
- TensorRT-LLM vs vLLM
- Onde funciona bem e onde falha

## O que é inferência?

Vamos começar bem do início.

Um **grande modelo de linguagem**, ou **LLM** (Large Language Model), é o modelo de IA por trás de ferramentas como o ChatGPT. Nós fornecemos um texto e ele nos devolve um texto.

Um LLM tem duas fases muito diferentes em sua vida.

**A primeira fase é o treinamento (training).** É quando o modelo aprende. Ele lê uma quantidade gigantesca de texto e ajusta lentamente bilhões de números internos até ficar bom em prever palavras. O treinamento acontece uma vez, leva muito tempo e é muito caro.

**A segunda fase é a inferência (inference).** É quando o modelo trabalha. O treinamento terminou, os números estão congelados e agora nós simplesmente fazemos uma pergunta ao modelo e ele nos dá uma resposta.

**Inferência significa usar um modelo já treinado para produzir uma resposta.**

Em palavras simples, o treinamento é o estudante estudando por anos, e a inferência é o estudante respondendo à nossa pergunta hoje.

Agora, veja por que a inferência importa tanto no mundo real. O treinamento acontece uma única vez. A inferência acontece toda vez que qualquer usuário digita alguma coisa — milhões de vezes por dia. Portanto, até mesmo uma pequena economia no tempo de inferência é multiplicada por milhões.

É exatamente para isso que o TensorRT-LLM foi construído. Ele não nos ajuda a treinar um modelo. Ele torna a inferência tão rápida quanto possível.

## O que é uma GPU e o que é um kernel?

Antes de entendermos o que torna a inferência lenta, precisamos de mais duas ideias simples.

Uma **[GPU](/blog/como-gpu-funciona-deep-learning)** é um chip especial que é extremamente bom em fazer uma quantidade enorme de cálculos simples ao mesmo tempo. Um LLM é basicamente uma montanha de multiplicações e adições, então a GPU é o chip perfeito para ele.

Vamos entender a GPU com uma comparação. Um processador normal, chamado de **CPU**, é como uma pessoa muito inteligente que resolve problemas um após o outro, muito rapidamente. Uma GPU é como dez mil pessoas comuns que trabalham todas no mesmo instante. Se a tarefa for um único quebra-cabeça difícil, a pessoa inteligente vence. Se a tarefa forem dez mil pequenas somas, a multidão vence de lavada. Um LLM consiste em dez mil pequenas somas, portanto a GPU vence.

Agora, a segunda ideia. A GPU não faz nada por conta própria. A CPU precisa dizer a ela o que fazer. Ela faz isso enviando pequenos programas para a GPU.

**Um [kernel](/blog/como-funcionam-cuda-kernels) é um pequeno programa que roda na GPU e executa uma operação matemática específica.**

Por exemplo, existe um kernel que multiplica duas grandes grades de números. Existe outro kernel que soma duas listas de números. Existe ainda outro kernel que aplica uma fórmula simples a cada número de uma lista.

Assim, rodar um LLM significa que a CPU dispara milhares desses kernels um após o outro, e a GPU executa cada um deles. Disparar um kernel é chamado de **kernel launch** (lançamento de kernel).

Podemos visualizar isso da seguinte forma:

```text
COMO UM MODELO RODA EM UMA GPU

   CPU (o gerente)                      GPU (os dez mil trabalhadores)
   ------------------                   ------------------------------
   "rode o kernel 1"     ------->       kernel 1 roda, resultado salvo
   "rode o kernel 2"     ------->       kernel 2 roda, resultado salvo
   "rode o kernel 3"     ------->       kernel 3 roda, resultado salvo
        ...                                   ...
   (milhares de lançamentos para um único token)
```

Aqui podemos ver que a CPU é o gerente enviando instruções, e a GPU é a multidão de trabalhadores fazendo a matemática de fato. Para cada único token que o modelo escreve, toda essa conversa entre o gerente e os trabalhadores acontece milhares de vezes.

Guarde essa imagem na mente. Quase tudo o que o TensorRT-LLM faz gira em torno de tornar essa imagem mais limpa e mais rápida.

## O problema: a GPU gasta seu tempo com as coisas erradas

Agora, vamos ver o problema real.

Quando rodamos um modelo da maneira normal, usando um framework padrão de deep learning, o framework descobre o que fazer enquanto está executando. Ele lê o modelo camada por camada e, para cada camada, escolhe um kernel pronto e o lança.

Isso é muito flexível e muito conveniente. Podemos alterar o modelo, imprimir valores no meio do caminho e experimentar livremente. Essa liberdade é maravilhosa quando estamos construindo um modelo.

Mas essa mesma liberdade custa caro quando estamos apenas rodando um modelo pronto milhões de vezes. Vamos ver exatamente por onde o tempo vaza.

**O primeiro vazamento é o excesso de kernels pequenos.** Cada camada do modelo é quebrada em muitos passos minúsculos, e cada passo minúsculo é um kernel próprio. Uma multiplicação grande é um kernel. Somar uma pequena correção é outro kernel. Aplicar uma fórmula a cada número é outro kernel. Cada um desses kernels é pequeno e termina rápido, mas existem milhares deles.

**O segundo vazamento é o tráfego de memória.** Este é o maior de todos, então vamos entendê-lo bem. A GPU tem uma memória grande onde todos os números vivem, e uma memória muito menor e muito mais rápida bem ao lado dos trabalhadores. Todo kernel precisa puxar seus números da memória grande, fazer a matemática e empurrar a resposta de volta para a memória grande. Puxar e empurrar é lento. A matemática em si é rápida.

Assim, quando rodamos dez kernels pequenos em sequência, os mesmos números são puxados e empurrados de volta dez vezes. Os trabalhadores terminam suas somas quase instantaneamente e ficam ociosos, esperando a próxima entrega de números. A GPU parece ocupada, mas na maior parte do tempo está apenas esperando.

**O terceiro vazamento é o overhead de lançamento (launch overhead).** Cada lançamento de kernel custa um pouco de tempo no lado da CPU. Um lançamento não é nada. Milhares de lançamentos para cada único token, para cada usuário, acumulam-se em um atraso real. Às vezes a CPU nem consegue preparar os lançamentos rápido o suficiente, e a poderosa GPU fica parada esperando seu gerente falar.

**O quarto vazamento são os kernels genéricos.** Um kernel pronto é escrito para funcionar com qualquer modelo, qualquer tamanho e qualquer GPU. Ser genérico significa que ele não pode ser perfeito para o nosso modelo exato na nossa GPU exata. Sempre existe uma versão mais rápida possível.

Vamos ver o vazamento em um diagrama simples:

```text
EXECUÇÃO NORMAL: muitos kernels pequenos, números viajando de um lado para o outro

memória grande da GPU:  [ números ]
                           |  ^        |  ^        |  ^
                           v  |        v  |        v  |
                        kernel 1     kernel 2    kernel 3
                       (multiplica)   (soma)    (aplica fórmula)

   puxa, calcula, salva -> puxa, calcula, salva -> puxa, calcula, salva

   a matemática é rápida, a viagem é lenta, os trabalhadores ficam esperando
```

Aqui podemos notar que os números fazem a viagem lenta de ida e volta até a memória grande três vezes separadas, uma para cada kernel, mesmo que os três kernels estejam fazendo um único trabalho conectado.

Portanto, o problema é claro. A GPU tem um poder enorme, e uma execução normal desperdiça grande parte dele viajando pela memória, lançando kernels e rodando kernels genéricos, em vez de fazer matemática.

É aí que o TensorRT-LLM entra em cena para resolver o problema.

## O que é o TensorRT-LLM?

Agora que entendemos o problema, vamos entender a solução.

**TensorRT-LLM é uma biblioteca open-source da NVIDIA que faz grandes modelos de linguagem rodarem o mais rápido possível em GPUs NVIDIA.**

Em palavras simples, nós entregamos a ela um modelo pronto e ela nos devolve uma versão altamente ajustada e pronta para rodar desse modelo, extraindo o máximo de velocidade da nossa GPU específica.

Vamos decompor o nome.

**TensorRT-LLM = Tensor + RT + LLM.**

- **Tensor** é simplesmente o nome para uma grade de números. Um único número, uma lista de números, uma tabela de números e versões maiores disso são todos tensores. Tudo dentro de um modelo é composto por tensores.
- **RT** significa **Runtime**, que é a parte que efetivamente executa o modelo.
- **LLM** nos diz que esta biblioteca foi construída especialmente para grandes modelos de linguagem.

O TensorRT-LLM é construído sobre uma ferramenta mais antiga da NVIDIA chamada **TensorRT**, que faz o mesmo tipo de otimização de velocidade para vários tipos de modelos de IA. O TensorRT-LLM adiciona tudo o que é específico de grandes modelos de linguagem por cima dela, como o [KV cache](/blog/kv-cache-em-llms), o agrupamento (batching) de vários usuários juntos e a divisão de um modelo gigante entre várias GPUs.

**O TensorRT-LLM faz todo o seu raciocínio com antecedência, para que na hora da resposta a GPU não faça nada além de matemática.**

Essa única frase é o coração deste artigo.

Para atingir essa velocidade, o TensorRT-LLM usa um conjunto de técnicas que trabalham juntas:

- **Fusão de kernels (kernel fusion)**, que une muitas pequenas operações matemáticas em uma só, para que os números viajem menos.
- **Quantização**, que armazena os números do modelo em um formato menor, ocupando menos espaço e se movendo mais rápido.
- **Kernels de atenção customizados**, que são programas escritos sob medida para a parte mais pesada do modelo.
- **O paged KV cache**, que distribui memória em pequenos blocos para que nada fique reservado e desperdiçado.
- **In-flight batching**, que mantém cada vaga na GPU preenchida com trabalho ativo o tempo todo.
- **CUDA graphs**, que reproduzem toda uma sequência gravada de passos com uma única instrução.
- **Speculative decoding**, que produz vários tokens no tempo normalmente gasto para produzir apenas um.
- **Execução multi-GPU**, que divide um modelo grande demais para uma única GPU entre várias delas.

A maioria dessas ideias não é exclusiva da NVIDIA. Temos um artigo detalhado sobre [Otimização de Inferência em LLMs](/blog/otimizacao-de-inferencia-em-llms) que cobre toda essa família de técnicas de ponta a ponta.

Não se preocupe, vamos aprender cada uma delas em detalhes. Vamos começar com a ideia que amarra todas elas juntas.

## A grande ideia: preparar o modelo com antecedência

Vamos entender a ideia central com uma comparação simples.

Suponha que abrimos um restaurante. Existem duas maneiras de cozinhar.

**A primeira maneira é cozinhar sob demanda do zero.** Um cliente faz o pedido e só então abrimos o livro de receitas, vamos ao mercado, compramos os legumes, picamos tudo e acendemos o fogão. Todo pedido repete todo esse processo. É muito flexível, porque podemos cozinhar literalmente qualquer coisa que um cliente pedir. Mas todo cliente espera muito tempo.

**A segunda maneira é preparar tudo com antecedência.** Antes de o restaurante abrir, decidimos o cardápio, picamos todos os legumes, pré-misturamos os molhos e organizamos cada utensílio exatamente onde a mão do cozinheiro vai alcançar. Agora, quando o pedido chega, o cozinheiro só precisa fazer o cozimento final. A comida sai muito rápido. O preço que pagamos é que o cardápio é fixo. Nós nos preparamos para aqueles pratos, e cozinhar algo completamente diferente exige preparar tudo de novo.

Um framework normal de deep learning é o primeiro restaurante. O TensorRT-LLM é o segundo restaurante.

**Com antecedência, o TensorRT-LLM estuda o modelo inteiro, decide a maneira mais rápida possível de rodar cada parte dele na nossa GPU exata e salva esse plano. Na hora da resposta, ele simplesmente segue o plano salvo.**

Essa etapa de preparação é chamada de **build**, e o que ela produz é chamado de **engine**.

Um **engine** é um único arquivo preparado que guarda os números do modelo junto com o plano exato para rodá-los rapidamente em um tipo específico de GPU. Não é mais um livro de receitas; é uma cozinha totalmente preparada.

Agora, por que preparar com antecedência ajuda tanto? Porque durante o build o TensorRT-LLM tem todo o tempo do mundo. Ele pode testar vários kernels diferentes para a mesma operação, cronometrar de fato cada um na GPU real e ficar com o vencedor. Ele pode olhar para dez operações pequenas lado a lado e decidir fundi-las em uma só. Nada disso é possível enquanto um usuário está esperando uma resposta.

Assim, podemos resumir a troca de forma muito simples: gastamos alguns minutos uma única vez em troca de velocidade em todas as requisições daí em diante.

## A etapa de build: de um modelo a um engine

Agora, vamos percorrer o build passo a passo para que tudo fique bem concreto.

**Passo 1: Começamos com o modelo treinado.** Este é o modelo finalizado vindo de onde quer que o tenhamos obtido, com todos os seus números aprendidos, chamados de **pesos (weights)**. Pesos são simplesmente os números que o modelo aprendeu durante o treinamento.

**Passo 2: Descrevemos o modelo para o TensorRT-LLM.** O TensorRT-LLM já possui definições prontas para as famílias de modelos populares, então na maioria das vezes não precisamos escrever nada. Ele lê o modelo e constrói um mapa interno de cada operação e de como elas se conectam.

**Passo 3: O TensorRT-LLM otimiza esse mapa.** É aqui que o trabalho pesado acontece. Ele funde operações, remove trabalho desnecessário e reorganiza tudo em um formato mais rápido. Vamos aprender essas técnicas nas próximas seções.

**Passo 4: Ele escolhe o melhor kernel para cada operação.** Para cada pedaço de matemática, ele testa várias versões de kernel na nossa GPU real, mede quanto tempo cada uma realmente leva e mantém a mais rápida. Isso é chamado de **kernel auto-tuning** (autoajuste de kernels). Note que a resposta vencedora pode ser diferente em GPUs diferentes, e é exatamente por isso que o engine fica amarrado a um tipo de GPU.

**Passo 5: Ele grava o arquivo de engine.** O plano preparado e os pesos são salvos juntos em um único arquivo que podemos carregar e executar.

Podemos visualizar todo o build da seguinte maneira:

```text
A ETAPA DE BUILD

  modelo treinado --->  TensorRT-LLM build   --->  arquivo de engine
  (pesos)               - funde operações          (pesos + o plano exato
                        - remove trabalho extra     para rodá-los rápido)
                        - testa vários kernels
                        - cronometra na GPU real
                          e mantém o mais rápido

  acontece UMA VEZ, leva minutos       usado em TODA requisição depois disso
```

Aqui podemos ver que todo o trabalho de decisão é empurrado para o build único à esquerda, de modo que o lado direito, que acontece milhões de vezes, fique apenas com matemática pura e nada mais.

**Observação:** Como o plano foi ajustado para uma GPU específica, uma precisão específica e um conjunto específico de limites de tamanho, um engine não é livremente portável. Se mudarmos para uma GPU diferente ou quisermos permitir prompts muito mais longos, precisamos construir um novo engine. Essa rigidez é o preço honesto da velocidade, e voltaremos a ela no final do artigo.

Agora, vamos aprender as técnicas individuais que acontecem dentro do build e dentro do runtime.

## Fusão de kernels (kernel fusion)

Esta é a técnica mais importante, então vamos entendê-la muito bem.

**Fusão de kernels significa combinar vários kernels pequenos em um único kernel maior, para que os números sejam puxados da memória uma única vez em vez de várias vezes.**

Lembre-se do problema que vimos antes. A parte lenta não é a matemática. A parte lenta são os números viajando entre a memória grande da GPU e os trabalhadores.

Vamos pegar um pequeno exemplo concreto. Suponha que o modelo precise fazer três coisas em sequência nos mesmos números:

- Multiplicar os números por uma grande grade de pesos.
- Somar um pequeno valor de correção ao resultado.
- Aplicar uma fórmula simples a cada número, do tipo que transforma valores negativos em zero.

Sem fusão, isso resulta em três kernels. Os números saem da memória grande, são multiplicados e voltam. Saem de novo, passam pela soma e voltam. Saem uma terceira vez, recebem a fórmula e voltam. Três viagens de ida e volta.

Com a fusão, o TensorRT-LLM escreve um único kernel que faz as três coisas enquanto os números ainda estão na memória rápida ao lado dos trabalhadores. Os números saem uma vez, as três operações acontecem e eles voltam uma vez. Uma viagem de ida e volta em vez de três.

Veja a diferença abaixo:

```text
SEM FUSÃO (3 viagens de ida e volta)

 memória grande -> multiplica -> memória grande -> soma -> memória grande -> fórmula -> memória grande

COM FUSÃO (1 viagem de ida e volta)

 memória grande -> [ multiplica + soma + fórmula, tudo na memória rápida ] -> memória grande
```

Aqui podemos ver que a matemática real é exatamente a mesma nos dois casos, e a resposta também é exatamente a mesma. A única coisa que mudou foi quantas viagens lentas os números precisaram fazer. Cortamos de três para uma.

A fusão também elimina dois lançamentos de kernel, então a CPU também tem menos trabalho.

Agora, multiplique essa economia por cada camada do modelo, por cada token de cada resposta e por cada usuário. É por isso que a fusão sozinha já proporciona um grande ganho de velocidade.

O TensorRT-LLM faz fusão de forma agressiva, e isso é muito mais fácil para ele do que para um framework normal, porque durante o build ele enxerga o modelo inteiro de uma vez e sabe que nada vai mudar depois.

É assim que a fusão de kernels transforma muitas viagens lentas em uma só. Agora, vamos para a próxima técnica.

## Quantização

Agora vamos aprender a segunda grande técnica.

Para entendê-la, precisamos saber como um modelo armazena seus números.

Cada peso dentro de um modelo é um número com casa decimal, como `0.372`. O computador armazena esse número usando uma quantidade fixa de espaço, medida em **bits**. Um bit é a menor unidade de memória de um computador.

Os modelos costumam ser treinados usando 16 bits ou 32 bits para cada número. Mais bits significa que o número é armazenado com mais precisão.

**Quantização significa armazenar os números do modelo usando menos bits.**

Em palavras simples, encolhemos cada número para uma forma menor e mais aproximada.

Vamos entender com uma comparação. Suponha que estamos anotando um preço. Poderíamos escrever `19.9999999` ou poderíamos escrever `20`. A versão curta ocupa muito menos espaço para escrever, leva muito menos tempo para ler e, para a maioria dos propósitos, é igualmente útil. Quantização é exatamente isso, aplicado a cada número do modelo.

Assim, podemos pegar um modelo armazenado em 16 bits por número e armazená-lo em 8 bits por número, ou até em 4 bits por número. O TensorRT-LLM suporta vários desses formatos menores, e as GPUs mais recentes da NVIDIA possuem hardware especial que executa esses formatos menores com extrema rapidez.

Agora, por que isso ajuda tanto? Existem três motivos, e todos os três importam.

**O primeiro motivo é menos memória usada.** Um modelo em 8 bits ocupa cerca de metade do espaço do mesmo modelo em 16 bits. Assim, um modelo que não cabia na nossa GPU passa a caber, e o espaço economizado vira margem para atender mais usuários ao mesmo tempo.

**O segundo motivo é menos viagem pela memória.** Já sabemos que mover números é a parte lenta. Se cada número tem metade do tamanho, movê-los leva cerca de metade do tempo. Esse é um ganho direto exatamente sobre o que era o gargalo.

**O terceiro motivo é matemática mais rápida.** GPUs NVIDIA modernas têm hardware dedicado para fazer cálculos com esses números menores, e esse hardware roda várias vezes mais rápido do que a mesma matemática em números maiores.

Mas há um detalhe importante: arredondar números perde um pouco de informação. Se formos descuidados, as respostas do modelo ficam piores.

Por isso, a quantização é feita com cuidado. Algumas partes sensíveis do modelo são mantidas em precisão maior enquanto o restante é reduzido. O arredondamento é calibrado passando uma pequena amostra de texto pelo modelo e observando a faixa real dos números, para que o arredondamento seja ajustado ao que realmente acontece em vez de ser chutado. O TensorRT-LLM traz diversos [métodos de quantização](/blog/quantizacao-de-modelos-llms) bem testados que fazem isso corretamente.

**Observação:** O KV cache também pode ser quantizado, não apenas os pesos, o que é uma das técnicas de [compressão de KV Cache](https://outcomeschool.com/blog/kv-cache-compression). Vamos aprender o que é o KV cache em instantes, e ele consome uma quantidade enorme de memória, portanto encolhê-lo nos permite atender muito mais usuários ao mesmo tempo.

Assim, bem feita, a quantização nos entrega um modelo menor e mais rápido cujas respostas permanecem muito próximas das originais. Feita de forma descuidada, nos entrega um modelo rápido que não é tão bom. É por isso que ela sempre precisa ser verificada em exemplos reais antes de irmos para produção.

Isso foi tudo sobre quantização. Agora, vamos olhar para a parte individualmente mais pesada do modelo.

## Kernels de atenção customizados

Agora vamos olhar para a parte do modelo onde o TensorRT-LLM concentra a maior parte do seu esforço.

Dentro de um grande modelo de linguagem, a operação mais importante se chama **[atenção (attention)](/blog/self-attention-em-transformers)**. Em palavras simples, a atenção é como o modelo olha para trás, para todas as palavras anteriores, para decidir qual deve ser a próxima palavra. Quando o modelo está prestes a escrever uma palavra, a atenção é a etapa em que ele pergunta: "quais das palavras anteriores importam mais para o que estou escrevendo agora?".

A atenção é cara, e fica mais cara à medida que a conversa cresce, porque há mais palavras anteriores para consultar. Portanto, a atenção costuma ser a maior consumidora individual de tempo em todo o modelo.

Agora vem a parte importante. A atenção não é uma única operação. Escrita de forma direta, ela é uma cadeia de várias operações, uma atrás da outra, cada uma fazendo sua própria viagem até a memória grande. Esse é exatamente o padrão que já sabemos ser um desperdício.

Por isso, o TensorRT-LLM não executa a atenção como uma cadeia. Ele usa **kernels de atenção customizados**, que são kernels escritos sob medida para realizar toda a etapa de atenção de uma só vez, mantendo os resultados intermediários na memória rápida ao lado dos trabalhadores e nunca os gravando na memória grande.

O kernel mais famoso desse tipo é o Flash Attention, e existe um artigo detalhado sobre [Flash Attention](https://outcomeschool.com/blog/decoding-flash-attention) que explica como ele funciona.

Esses kernels são escritos por engenheiros que conhecem a GPU profundamente, e existem versões diferentes para situações diferentes. Há uma versão ajustada para ler um prompt longo e outra versão ajustada para escrever um token por vez. Há versões ajustadas para cada geração de GPU NVIDIA, porque cada geração possui pequenas diferenças de hardware.

Essa é uma das maiores razões pelas quais o TensorRT-LLM é rápido em hardware NVIDIA. A NVIDIA fabrica a GPU, então a NVIDIA sabe exatamente como escrever um kernel que se encaixa perfeitamente nela.

Até aqui, aprendemos como o TensorRT-LLM acelera a matemática. Agora é hora de aprender como ele gerencia a memória enquanto está respondendo.

## O paged KV cache

Para entender isso, precisamos primeiro entender o **KV cache**. Vamos construir o conceito aos poucos.

O modelo trabalha com **[tokens](/blog/tokenizacao-em-llms)**. Um token é um pequeno pedaço de texto, aproximadamente uma palavra ou parte de uma palavra. Nosso prompt é quebrado em tokens, e a resposta é produzida como tokens.

Existem duas fases em toda resposta. Primeiro, o modelo lê o nosso prompt inteiro de uma vez, e essa fase se chama **[prefill](/blog/prefill-vs-decode-inferencia-llms)**. Depois, ele escreve a resposta um token por vez, e essa fase se chama **decode**. O prefill é o modelo digerindo a nossa pergunta, e o decode é o modelo escrevendo a resposta.

Durante o decode, para escrever cada novo token, a atenção precisa olhar para trás para todos os tokens que vieram antes. Para isso, o modelo calcula um pequeno conjunto de valores para cada token — uma espécie de anotação sobre o que aquele token significa naquele contexto. Se ele jogasse essas anotações fora, teria que recalculá-las para toda a conversa antes de escrever cada nova palavra. Isso seria dolorosamente lento.

Então ele as guarda.

**O KV cache é a coleção dessas anotações salvas, um conjunto por token, mantidas na memória da GPU para que o modelo nunca precise recalculá-las.**

Aqui está o fato crucial: o KV cache continua crescendo. Cada novo token adiciona mais um conjunto de anotações. E cada usuário atendido tem o seu próprio KV cache. Assim, todos esses caches vivem juntos na mesma memória limitada da GPU, e a quantidade de memória livre para o KV cache é o que decide quantos usuários conseguimos atender ao mesmo tempo.

A maneira ingênua de gerenciar essa memória é cheia de desperdício. Como não sabemos de antemão o quão longa será uma resposta, o motor ingênuo reserva um bloco gigante de memória para a resposta mais longa possível, para cada requisição, logo no início. A maioria das respostas acaba sendo curta, então grande parte desse espaço reservado nunca é usada e não pode ser entregue a mais ninguém.

Por isso, o TensorRT-LLM usa um **[paged KV cache](/blog/paged-attention-em-llms)**.

**Um paged KV cache divide a memória em muitos blocos pequenos de tamanho igual e os entrega um de cada vez, apenas quando uma requisição realmente precisa de mais espaço.**

Os blocos não precisam ficar lado a lado na memória. Uma pequena tabela lembra quais blocos pertencem a qual requisição e em qual ordem.

Veja como funciona abaixo:

```text
PAGED KV CACHE

Memória da GPU: [B1][B2][B3][B4][B5][B6][B7][B8][B9] ... um pool de blocos iguais

Requisição A -> B1, B4, B7     (3 blocos, entregues um por vez conforme a resposta cresceu)
Requisição B -> B2, B3         (2 blocos)
Requisição C -> B5             (1 bloco, acabou de começar)

livres e prontos para uso: B6, B8, B9
```

Aqui podemos ver que nada é reservado para uma resposta que talvez nunca chegue. Cada requisição mantém apenas os blocos que está genuinamente usando e, no instante em que termina, todos os seus blocos voltam imediatamente para o pool livre para o próximo usuário.

O problema está resolvido. Não há reserva de espaço para uma resposta que pode nunca vir e, como todo bloco tem o mesmo tamanho, qualquer bloco livre serve para qualquer requisição, então quase nada é desperdiçado.

Há ainda um bônus excelente que vem de graça com o uso de blocos. Duas requisições que começam exatamente com o mesmo texto podem apontar para os exatos mesmos blocos em vez de cada uma guardar uma cópia. Digamos que toda conversa no nosso produto comece com o mesmo conjunto longo de instruções. Esse início idêntico é armazenado uma única vez e compartilhado por todos. Isso se chama **[reutilização de prefixo (prefix reuse)](/blog/prompt-caching-como-funciona)** e economiza tanto memória quanto o trabalho de processar esse início novamente.

Assim, o paged KV cache nos permite acomodar muito mais usuários na mesma GPU. Agora, vamos ver como a GPU é mantida ocupada.

## In-flight batching

Agora, vamos aprender como o TensorRT-LLM mantém a GPU ocupada.

Primeiro, o que é um **batch** (lote)? Um batch é um grupo de requisições que a GPU processa juntas de uma só vez. Uma GPU é uma multidão de dez mil trabalhadores, então dar a ela apenas uma requisição por vez deixa a maior parte da multidão ociosa. O batching é a forma de manter todos trabalhando.

Mas o jeito simples de fazer batching tem um problema. No **batching estático (static batching)**, reunimos um grupo de requisições, rodamos todas juntas e esperamos todas terminarem antes de começar o próximo grupo.

Aqui está a pegadinha: as respostas têm tamanhos completamente diferentes. A resposta de um usuário tem 20 tokens; a de outro tem 800. No batching estático, a curta termina cedo e sua vaga fica ali vazia, esperando a longa, porque o grupo inteiro anda junto. Essa vaga vazia é tempo desperdiçado de GPU — e pode ficar desperdiçada por muito tempo.

É aí que o **in-flight batching** entra em cena. Esse é o nome que o TensorRT-LLM dá à técnica que outros motores chamam de [continuous batching](/blog/continuous-batching-em-llms).

**O in-flight batching remove cada requisição finalizada do batch no exato momento em que ela termina e puxa imediatamente uma requisição da fila de espera para ocupar seu lugar, sem aguardar o restante do batch.**

Lembre-se de que o decode escreve um token por passo, então existem muitos passos pequenos. A cada passo, o TensorRT-LLM verifica quais requisições acabaram de terminar, remove essas requisições, libera seus blocos de KV cache e puxa novas requisições da fila de espera para as vagas liberadas. O batch fica sempre cheio de trabalho ativo.

Vamos comparar as duas abordagens abaixo:

```text
BATCHING ESTÁTICO: o batch inteiro espera pela requisição mais lenta

passo:   1    2    3    4    5    6    7    8
Req A:   X    X    X   fim   -    -    -    -      <- vaga ociosa, desperdiçada
Req B:   X    X    X    X    X    X    X   fim

IN-FLIGHT BATCHING: uma vaga liberada é preenchida imediatamente

passo:   1    2    3    4    5    6    7    8
vaga 1:  A    A    A    C    C    C    D    D      <- A terminou, C entrou, depois D
vaga 2:  B    B    B    B    B    B    B   fim
```

Aqui podemos ver que, no batching estático, a requisição A terminou no passo 3, mas sua vaga permaneceu vazia por cinco passos inteiros. No in-flight batching, a requisição C entrou nessa vaga imediatamente, e a requisição D entrou logo depois quando C terminou. A GPU nunca fica parada.

Existe mais uma ideia útil que trabalha junto com isso, chamada **chunked prefill** (prefill em blocos). Ler um prompt muito longo de uma única vez é um trabalho pesado que bloquearia todos os outros usuários por um momento. Por isso, o TensorRT-LLM pode quebrar esse prompt longo em pedaços menores (chunks) e processá-los um pedaço por vez, intercalados entre os passos de escrita de tokens dos outros usuários. Isso mantém as respostas de todos fluindo suavemente em vez de um prompt gigante causar um engasgo no servidor inteiro.

O chunked prefill distribui o trabalho, mas as duas fases ainda compartilham a mesma GPU. Em escala muito grande, [sistemas de model serving](/blog/model-serving-ia-em-producao) dão um passo além e executam prefill e decode em GPUs separadas. Temos um artigo detalhado sobre [Desagregação de Prefill e Decode](/blog/desagregacao-prefill-decode-llms) que explica isso passo a passo.

O in-flight batching e o paged KV cache se encaixam perfeitamente. O paged KV cache libera instantaneamente a memória de uma requisição concluída, e o in-flight batching usa imediatamente essa memória liberada e essa vaga livre para um novo usuário. Juntos, eles mantêm tanto a memória da GPU quanto os trabalhadores da GPU totalmente utilizados.

## CUDA graphs

Agora, vamos corrigir o terceiro vazamento que identificamos antes: o overhead de lançamento.

Lembre-se de que a CPU precisa lançar cada kernel na GPU, e cada lançamento custa um pouco de tempo. Quando o modelo escreve um token, milhares de kernels são lançados. Quando o modelo é pequeno ou o batch é pequeno, a GPU termina cada kernel tão rápido que a CPU não consegue acompanhar, e a GPU fica parada esperando a próxima instrução.

**CUDA** é o sistema da NVIDIA para programar a GPU, e um **CUDA graph** é uma forma de gravar toda uma sequência de lançamentos de kernels uma única vez e depois reproduzir a sequência inteira com uma única instrução.

Em palavras simples, em vez de o gerente gritar três mil instruções separadas para os trabalhadores a cada token, o gerente entrega uma lista preparada e diz "façam toda esta lista". Os trabalhadores executam a lista inteira sozinhos, sem esperar pelo gerente novamente.

Veja como fica abaixo:

```text
SEM CUDA GRAPH                        COM CUDA GRAPH

CPU: "rode o kernel 1"                CPU: "rode o grafo gravado"
CPU: "rode o kernel 2"                       |
CPU: "rode o kernel 3"                       v
       ...                            A GPU roda todos os 3000 kernels
CPU: "rode o kernel 3000"             por conta própria, em sequência
(GPU espera entre instruções)         (sem espera no meio)
```

Aqui podemos ver que os mesmos três mil kernels rodam nos dois casos, mas no segundo caso a CPU falou apenas uma vez. Todos os pequenos intervalos entre instruções desaparecem.

Isso funciona tão bem no TensorRT-LLM por um motivo específico: cada passo que escreve um token executa exatamente a mesma sequência de operações do passo anterior, repetidas vezes. Uma sequência repetida e imutável é exatamente aquilo em que um CUDA graph brilha ao gravar e reproduzir.

Agora que aprendemos como o TensorRT-LLM elimina as esperas, é hora de aprender como ele produz mais de um token de cada vez.

## Speculative decoding

Agora vamos aprender uma técnica que ataca um problema completamente diferente.

Eis o problema: escrever um token por vez é fundamentalmente lento, e não porque a GPU seja fraca. É lento porque cada token precisa esperar pelo anterior. O modelo não pode escrever a quinta palavra até ter escrito a quarta. Assim, para cada token, puxamos todos os pesos do modelo da memória apenas para produzir um pequeno pedaço de texto. Os dez mil trabalhadores mal estão se esforçando, e quase todo o custo está na viagem para buscar os pesos.

Aqui está a percepção-chave: produzir cinco tokens de uma vez custaria quase o mesmo que produzir um único token, porque a parte cara é buscar os pesos, e nós os buscaríamos uma única vez de qualquer forma. O único problema é que não sabemos quais são os próximos cinco tokens.

É aí que entra o **[speculative decoding](/blog/speculative-decoding-em-llms)**.

**O speculative decoding tenta adivinhar vários tokens à frente usando algo barato e rápido e depois verifica todos os palpites com o modelo real em um único passo, mantendo os palpites que estavam certos.**

Vamos acompanhar passo a passo.

**Passo 1:** Um palpiteiro (guesser) barato e rápido propõe os próximos tokens — digamos, quatro deles. Esse palpiteiro pode ser um modelo muito menor, uma pequena peça extra acoplada ao modelo principal ou até mesmo uma [busca simples de padrões de texto vistos anteriormente](https://outcomeschool.com/blog/n-gram-speculation-in-llms).

**Passo 2:** O modelo grande verifica todos os quatro tokens sugeridos em uma única passagem. Essa é a parte inteligente: verificar quatro tokens juntos custa quase o mesmo que produzir um, porque os pesos são buscados uma única vez.

**Passo 3:** O modelo grande faz a comparação. Ele mantém cada token sugerido desde o início que coincida com o que ele próprio teria produzido e descarta tudo a partir do primeiro erro em diante.

**Passo 4:** Se todos os quatro palpites estavam certos, acabamos de produzir quatro tokens pelo preço aproximado de um. Se o segundo palpite estava errado, mantemos o primeiro token, corrigimos o segundo por conta própria e recomeçamos a partir dali.

Veja o diagrama abaixo:

```text
SPECULATIVE DECODING

palpiteiro propõe:      [o]   [gato]   [sentou]   [no]
modelo grande verifica os quatro em UMA passagem
modelo grande concorda: [o]   [gato]   [sentou]    X   <- discordou aqui

mantidos: "o gato sentou" (3 tokens) + o token correto escolhido pelo modelo grande
custo: aproximadamente um passo normal
```

Aqui podemos ver que três tokens sugeridos sobreviveram e um foi rejeitado, portanto este único passo produziu quatro tokens no total em vez de apenas um.

Agora vem a promessa mais importante dessa técnica: **a resposta final é exatamente o que o modelo grande teria escrito sozinho.** Todo palpite é verificado, e qualquer palpite errado é descartado. Não estamos trocando qualidade por velocidade; estamos apenas aproveitando a capacidade ociosa que já estava parada de qualquer forma.

O TensorRT-LLM suporta vários estilos de palpite, desde usar um pequeno modelo separado até usar cabeças extras de previsão acopladas ao modelo principal, como em [Medusa](https://outcomeschool.com/blog/decoding-medusa) e [EAGLE](https://outcomeschool.com/blog/decoding-eagle), permitindo escolher o que melhor se adapta à nossa arquitetura.

É assim que o speculative decoding utiliza a capacidade que iria para o lixo de qualquer maneira.

## Executando um modelo em várias GPUs

Agora vamos lidar com o caso em que o modelo é simplesmente grande demais para uma única GPU.

Os maiores modelos guardam centenas de bilhões de números. Mesmo após a quantização, nenhuma GPU isolada tem memória suficiente para armazenar todos eles. Por isso, precisamos distribuir o modelo entre várias GPUs, e o TensorRT-LLM traz isso integrado.

Existem duas formas principais de dividir um modelo, e o TensorRT-LLM suporta ambas — inclusive combinadas, se necessário.

**A primeira forma é o paralelismo de tensores (tensor parallelism).** Aqui, cortamos cada camada individual do modelo em pedaços e entregamos um pedaço para cada GPU. Todas as GPUs trabalham no mesmo token no mesmo instante, cada uma fazendo sua parte da matemática, e depois combinam suas respostas parciais na resposta completa. Todas as GPUs ficam ocupadas ao mesmo tempo, o que torna o processo rápido, mas elas precisam conversar entre si após certos passos para combinar seus pedaços. Essa comunicação é rápida quando as GPUs estão dentro da mesma máquina conectadas por links de alta velocidade, e lenta quando estão em máquinas diferentes conectadas por uma rede comum.

**A segunda forma é o paralelismo de pipeline (pipeline parallelism).** Aqui, não cortamos nenhuma camada. Em vez disso, damos o primeiro grupo de camadas à primeira GPU, o próximo grupo à segunda GPU, e assim por diante. O trabalho flui por elas como uma linha de montagem. As GPUs mal precisam conversar entre si, então isso funciona melhor entre máquinas diferentes, mas uma requisição atravessa as GPUs uma após a outra, fazendo com que algumas GPUs esperem enquanto outras trabalham.

Podemos visualizar ambos os métodos abaixo:

```text
PARALELISMO DE TENSORES           PARALELISMO DE PIPELINE
(corta cada camada na horizontal) (corta a pilha de camadas)

  camada 1: [GPU0 | GPU1]         camadas  1-20 : GPU0
  camada 2: [GPU0 | GPU1]         camadas 21-40 : GPU1
  camada 3: [GPU0 | GPU1]         camadas 41-60 : GPU2

  ambas as GPUs trabalham no      o trabalho flui pela linha,
  mesmo token juntas e depois     uma GPU por vez para uma
  combinam seus resultados        determinada requisição
```

Aqui podemos ver que o paralelismo de tensores corta cada camada lateralmente para que todas as GPUs compartilhem cada passo, enquanto o paralelismo de pipeline corta a pilha de camadas em seções processadas uma após a outra.

No caminho clássico de engine, o número de GPUs que queremos usar é decidido na hora do build, porque o engine precisa ser preparado com o modelo já dividido dessa maneira. Esse é mais um motivo pelo qual o engine fica amarrado a uma configuração específica.

Agora já sabemos como um modelo grande demais para uma única GPU ainda pode ser servido. Vamos ver como colocamos tudo isso na frente de usuários reais.

## Como realmente servimos o modelo

Depois que o nosso modelo está pronto para rodar, precisamos de algo que receba requisições pela rede, execute-as e devolva as respostas. O TensorRT-LLM oferece algumas maneiras de fazer isso.

**A maneira mais simples é o servidor integrado.** O TensorRT-LLM traz um comando que inicia um servidor em torno do nosso modelo e o expõe na rede. Esse servidor fala o mesmo formato de requisição e resposta usado pela API da OpenAI.

Esse último ponto importa mais do que parece. Um número enorme de ferramentas e aplicações já foi escrito para conversar com a API da OpenAI. Se o nosso servidor fala a mesma língua, podemos apontar essas ferramentas existentes para o nosso próprio servidor mudando apenas o endereço, sem reescrever a nossa aplicação. Rodamos nosso próprio modelo, na nossa própria GPU, e nosso código mal percebe a diferença.

**A segunda maneira é por meio do Triton Inference Server.** O Triton é o sistema de serving de propósito geral da NVIDIA, usado para rodar todos os tipos de modelos de IA em produção. Ele possui um backend para TensorRT-LLM, permitindo servir o nosso modelo dentro do Triton e obter tudo o que o Triton oferece, como health checks, métricas, execução de vários modelos lado a lado e padrões consolidados de deploy.

**A terceira maneira é diretamente a partir do nosso próprio código.** O TensorRT-LLM oferece uma interface em Python, então podemos carregar um modelo e gerar texto diretamente dentro do nosso programa. Essa é a forma mais fácil de experimentar.

Veja o uso mais simples abaixo:

```python
from tensorrt_llm import LLM

llm = LLM(model="model-name-or-path")

output = llm.generate("O que é inferência em aprendizado de máquina?")

print(output)
```

Aqui carregamos um modelo em uma linha e fizemos uma pergunta em mais uma linha. Por trás dessas duas linhas simples, toda a maquinaria que estudamos está rodando: os kernels fundidos, o paged KV cache, o in-flight batching e todo o resto.

**Observação:** Existe também um caminho empacotado. A NVIDIA empacota modelos em contêineres prontos chamados **NIM** (NVIDIA Inference Microservice). Muitos desses contêineres usam TensorRT-LLM por dentro, de modo que muitas pessoas o utilizam sem nunca construir um engine manualmente.

## O backend PyTorch: o caminho mais novo e mais fácil

Agora precisamos falar sobre como o TensorRT-LLM evoluiu, porque isso importa muito para a forma como o usamos hoje.

Tudo o que descrevemos até aqui segue o caminho original, que consiste em construir um engine com antecedência e depois executá-lo. Esse caminho oferece velocidade excelente, mas vimos o seu custo: o build leva tempo, o engine fica preso a um tipo de GPU e a um conjunto de limites de tamanho, e dar suporte a uma arquitetura de modelo recém-lançada dá trabalho.

Novos modelos surgem constantemente. Esperar por um build toda vez é desconfortável.

Por isso, o TensorRT-LLM adicionou uma segunda forma de trabalhar, construída diretamente sobre o **[PyTorch](https://outcomeschool.com/blog/how-does-pytorch-work)**, que é o framework popular no qual a maioria dos modelos é escrita. Nas versões recentes, esse caminho via PyTorch se tornou o padrão.

**Nesse caminho mais novo, não existe um build separado feito com antecedência. Nós apontamos o TensorRT-LLM para um modelo e ele roda, aplicando suas otimizações enquanto carrega.**

Agora vem a pergunta óbvia: perdemos velocidade? Na maior parte, não. Veja por quê. Os maiores ganhos que aprendemos na verdade não dependem do build antecipado:

- Os kernels de atenção customizados são kernels escritos sob medida e são usados de qualquer forma.
- O paged KV cache é um gerenciador de memória em tempo de execução e funciona de qualquer forma.
- O in-flight batching é um escalonador (scheduler) em tempo de execução e funciona de qualquer forma.
- A quantização pode ser aplicada de qualquer forma.
- Os CUDA graphs são gravados em tempo de execução e funcionam de qualquer forma.
- O speculative decoding é uma técnica de tempo de execução e funciona de qualquer forma.

O que o build antecipado oferece de exclusivo é a fusão profunda de ponta a ponta no modelo inteiro e o autoajuste exaustivo de kernels (kernel auto-tuning), no qual muitas opções de kernels são cronometradas de fato na GPU real e a vencedora é escolhida. Esses são ganhos reais e, para um deploy estável e de alto volume em uma GPU fixa, valem o tempo de build.

Assim, temos uma forma limpa de escolher. Se queremos o caminho mais fácil, suporte mais rápido a novos modelos e liberdade para mudar nossa configuração, usamos o caminho PyTorch. Se temos um modelo fixo em uma GPU fixa atendendo um tráfego gigantesco e cada fração final de velocidade importa, o engine construído com antecedência continua disponível para nós.

## A jornada completa de uma requisição

Aprendemos várias ideias separadas. Agora vamos juntá-las e acompanhar uma única requisição do começo ao fim para que o quadro completo fique cristalino.

**Antes de qualquer usuário chegar:** Preparamos o modelo. Ou construímos um engine com antecedência, ou deixamos o caminho mais novo em PyTorch carregar e otimizar o modelo ao iniciar. De qualquer maneira, ao final dessa etapa os kernels fundidos estão escolhidos, a quantização foi aplicada, o modelo está dividido entre as GPUs solicitadas e a memória do KV cache está configurada como um pool único de pequenos blocos. O servidor agora está escutando.

**Passo 1:** Nossa pergunta chega ao servidor. Ela é quebrada em tokens.

**Passo 2:** O escalonador verifica se o início da nossa pergunta já está no KV cache vindo de uma requisição anterior — por exemplo, o mesmo conjunto longo de instruções com o qual toda conversa começa. Se estiver, essa parte é reutilizada em vez de ser processada de novo.

**Passo 3:** O que for novo é processado, o que corresponde ao prefill. Se o nosso prompt for muito longo, ele é quebrado em chunks para não bloquear os outros usuários que aguardam o próximo token.

**Passo 4:** Nossa requisição entra no batch ativo. O in-flight batching tinha uma vaga livre porque alguma requisição anterior acabou de terminar e seus blocos voltaram para o pool.

**Passo 5:** Agora a resposta é escrita, um passo de cada vez. Em cada passo, os kernels fundidos e os kernels de atenção customizados fazem a matemática, toda a sequência gravada é reproduzida como um único CUDA graph para que a CPU nunca vire o gargalo, e o speculative decoding tenta produzir vários tokens em vez de um. Nosso KV cache recebe mais um bloco sempre que o atual enche.

**Passo 6:** Cada token é [enviado via streaming de volta para nós](/blog/token-streaming-em-llms) assim que é produzido, para que possamos começar a ler a resposta antes mesmo de ela terminar.

**Passo 7:** Nossa resposta termina. Nossa requisição sai do batch imediatamente, todos os nossos blocos retornam ao pool livre e um usuário da fila assume nossa vaga logo no passo seguinte.

Veja a jornada completa no diagrama abaixo:

```text
   nossa pergunta
         |
         v
  +-------------------------------------------------+
  |  servidor (integrado ou Triton)                 |
  +-------------------------------------------------+
         |
         v
  reutilizar o início compartilhado do KV cache?
         |
    +----+----+
    |         |
   sim       não
    |         |
    |         v
    |   processar (prefill, em chunks se for longo)
    |         |
    +----+----+
         |
         v
  entrar no batch ativo (in-flight batching)
         |
         v
  escrever um passo por vez:
    kernels fundidos + atenção customizada (menos tráfego)
    reproduzido como um CUDA graph         (sem esperar pela CPU)
    speculative decoding                   (vários tokens por passo)
    mais um bloco de KV cache ao encher    (nada reservado ou desperdiçado)
         |
         v
  tokens enviados em streaming de volta para nós
         |
         v
  finalizado: blocos liberados, vaga entregue ao próximo usuário
```

Aqui podemos ver que cada ideia que aprendemos tem o seu lugar exato na jornada. A preparação acontece uma única vez no topo, as técnicas de memória decidem quantos de nós podem ser atendidos juntos e as técnicas de velocidade decidem o quão rápido cada um dos nossos tokens sai.

É assim que o TensorRT-LLM funciona do início ao fim.

## TensorRT-LLM vs vLLM

O [`vLLM`](/blog/como-funciona-vllm) é o outro motor muito popular para servir grandes modelos de linguagem, então é natural perguntar como os dois se comparam. Vamos olhar o cenário honesto, sem favorecer nenhum dos dois.

Vamos começar pelo que eles têm em comum, porque é muita coisa. Ambos atendem muitos usuários ao mesmo tempo. Ambos usam um paged KV cache para que memória não seja desperdiçada. Ambos usam continuous batching — que o TensorRT-LLM chama de in-flight batching — para que nenhuma vaga fique ociosa. Ambos suportam quantização, speculative decoding, chunked prefill e divisão de um modelo em várias GPUs. Ambos oferecem um servidor compatível com a API da OpenAI, de modo que migrar de um para o outro geralmente significa mudar um endereço e quase nada mais. Ideias fluíram nas duas direções entre esses projetos, e eles ficaram cada vez mais próximos ao longo do tempo.

Agora, as diferenças.

**A primeira diferença é para quem eles são construídos.** O TensorRT-LLM é construído pela NVIDIA para GPUs NVIDIA, e está disposto a ir até o nível de kernels escritos sob medida e ajustados por geração de GPU para vencer. O vLLM é construído para rodar bem em uma ampla variedade de hardware de diferentes empresas. Assim, o TensorRT-LLM troca portabilidade por profundidade, e o vLLM troca profundidade por alcance.

**A segunda diferença é quanta preparação é esperada.** O caminho clássico do TensorRT-LLM pede que construamos um engine primeiro, amarrado à nossa GPU e aos nossos limites de tamanho. O vLLM não pede nada com antecedência: apontamos para um modelo e ele já serve. O caminho mais novo em PyTorch no TensorRT-LLM reduziu bastante essa distância, mas o ecossistema, a documentação e os hábitos em torno do vLLM ainda são mais simples para quem está começando hoje.

**A terceira diferença é a velocidade com que novos modelos chegam.** O vLLM tem uma comunidade open-source gigantesca, e o suporte para um modelo recém-lançado costuma aparecer lá em poucos dias. O TensorRT-LLM cobre muito bem os modelos importantes e a NVIDIA age rápido nos grandes lançamentos, mas o modelo novíssimo ou muito incomum tem mais chance de rodar primeiro no vLLM.

**A quarta diferença é velocidade bruta.** A resposta honesta é que depende do modelo, da GPU, da carga de trabalho e da versão de cada ferramenta. Em hardware NVIDIA com um engine bem ajustado, o TensorRT-LLM costuma ser a opção mais rápida disponível, que é exatamente aquilo para o qual foi construído. Mas ambos os projetos melhoram a cada poucas semanas, e comparativos publicados ficam desatualizados rapidamente. Portanto, não existe um vencedor permanente aqui, e a única comparação que realmente importa é a que rodamos no nosso próprio modelo com o nosso próprio tráfego.

Veja na tabela abaixo o resumo das diferenças entre TensorRT-LLM e vLLM:

| Ponto | TensorRT-LLM | vLLM |
| --- | --- | --- |
| Construído por | NVIDIA, para GPUs NVIDIA | Comunidade open-source, para vários tipos de hardware |
| Preparação necessária | Build de engine no caminho clássico; nenhuma no caminho mais novo em PyTorch | Nenhuma, basta apontar para um modelo |
| Profundidade de otimização | Muito profunda, até kernels ajustados por geração de GPU | Ampla e sólida, mas construída para manter portabilidade |
| Suporte a novos modelos | Bom e rápido para grandes lançamentos | Geralmente o mais rápido, graças à enorme comunidade |
| Facilidade para começar | O novo caminho em PyTorch melhorou muito esse aspecto | Simples desde o primeiro dia |
| Mais conhecido por | Maior velocidade em hardware NVIDIA | Flexibilidade, alcance e a maior comunidade |

Então, como escolher? Se toda a nossa frota é NVIDIA, nosso modelo e configuração são estáveis, nosso tráfego é enorme e a velocidade decide diretamente o nosso custo, o TensorRT-LLM é uma escolha muito forte. Se queremos nos mover rápido, testar muitos modelos diferentes, rodar em hardware misto ou manter nossa configuração flexível, o vLLM é uma escolha muito forte. Para muitos casos do dia a dia, ambos vão atender muito bem.

Esses dois também não são as únicas opções. Temos um artigo detalhado sobre [como funciona o SGLang](/blog/como-funciona-sglang), que cobre um terceiro motor popular, construído em torno de compartilhamento preciso de prefixos usando uma radix tree.

## Onde funciona bem e onde falha

Vamos encerrar com um resumo honesto, porque toda ferramenta tem um formato de problema em que se encaixa perfeitamente e outro em que não funciona tão bem.

**Onde funciona bem:**

- Entrega velocidade excelente em GPUs NVIDIA, porque a NVIDIA otimiza o seu próprio hardware com kernels escritos sob medida e escolhas de kernels medidas na prática.
- Atende muitos usuários ao mesmo tempo com altíssima eficiência, graças ao paged KV cache e ao in-flight batching trabalhando juntos.
- Suporta quantização muito bem, permitindo encaixar modelos maiores em menos memória e rodá-los mais rápido em hardware projetado para formatos numéricos menores.
- Escala de uma GPU para muitas GPUs e muitas máquinas, permitindo servir até os maiores modelos existentes.
- Integra-se a uma arquitetura completa de produção via Triton e contêineres NIM prontos, sendo não apenas uma biblioteca, mas uma história completa de deploy.
- Reduz o custo por requisição, porque mais usuários na mesma GPU significa diluir o custo do hardware caro entre mais pessoas.

**Onde falha:**

- Roda apenas em GPUs NVIDIA. Não há portabilidade para outro hardware, e isso é intencional por design.
- No caminho clássico, o engine fica amarrado a um tipo específico de GPU, uma precisão e um conjunto de limites de tamanho; mudar qualquer um desses itens exige construir tudo de novo.
- A etapa de build leva tempo e adiciona mais um passo ao nosso processo de deploy, criando um atrito que não existe em motores mais simples.
- Uma arquitetura de modelo recém-lançada ou incomum pode não ter suporte no primeiro dia, e adicionar esse suporte por conta própria dá bastante trabalho.
- Quantização não é gratuita. Se feita sem verificação cuidadosa nos nossos próprios exemplos, as respostas podem piorar silenciosamente enquanto os números de velocidade parecem maravilhosos.
- O speculative decoding nem sempre ajuda. Se o palpiteiro errar com frequência, pagamos pelo custo dos palpites, jogamos os resultados fora e a velocidade pode até piorar. Precisa ser medido no nosso tráfego real.
- Existem muitos parâmetros para ajustar, como tamanhos de batch, limites de memória e escolhas de precisão, e uma configuração mal ajustada pode facilmente ficar mais lenta do que um motor simples com padrões sensatos.

Agora já devemos entender bem como o TensorRT-LLM funciona. Ele pega um modelo pronto e faz todo o trabalho pesado de decisão com antecedência, fundindo operações pequenas em grandes para que os números viajem menos, encolhendo os números para que viajem mais rápido e cronometrando diversas opções de kernels na GPU real para manter a mais rápida.

Depois, enquanto está respondendo, distribui a memória do KV cache em pequenos blocos para que nada fique reservado e desperdiçado, troca requisições finalizadas por requisições da fila a cada passo para que nenhuma vaga fique ociosa, reproduz sequências inteiras gravadas de kernels para que a CPU nunca vire gargalo e sugere tokens à frente verificando-os em uma única passagem para finalmente aproveitar a capacidade ociosa.

Cada uma dessas ideias ataca o mesmo inimigo: uma GPU poderosa que é mantida esperando. Remova a espera e o mesmo chip atende muito mais pessoas.

Dessa forma, podemos usar o TensorRT-LLM para resolver o desafio de servir um grande modelo de linguagem para um número enorme de usuários, de forma rápida e barata, no hardware que já possuímos.

## Perguntas Frequentes

### O TensorRT-LLM pode ser usado para treinar um modelo?

Não. O TensorRT-LLM não serve para treinar modelos. Ele foi construído exclusivamente para inferência, ou seja, usar um modelo já treinado para gerar respostas. Todo o seu propósito é tornar essa inferência a mais rápida possível em GPUs NVIDIA.

### O TensorRT-LLM roda em GPUs de outras empresas?

Não. O TensorRT-LLM roda exclusivamente em GPUs NVIDIA, e isso é proposital. Ele troca portabilidade por profundidade, usando kernels escritos sob medida e ajustados para cada geração de GPU NVIDIA. Se precisarmos rodar em hardware misto de diferentes fabricantes, o vLLM foi construído pensando nesse tipo de alcance.

### Podemos mover um engine do TensorRT-LLM para uma GPU diferente?

Não no caminho clássico. O engine é ajustado para um tipo específico de GPU, uma precisão específica e um conjunto de limites de tamanho. Se migrarmos para uma GPU diferente ou quisermos permitir prompts muito mais longos, precisamos construir um novo engine. O caminho mais novo em PyTorch evita essa etapa separada de build.

### O speculative decoding altera as respostas no TensorRT-LLM?

Não. A resposta final é exatamente a mesma que o modelo grande teria escrito sozinho. Cada token sugerido é verificado pelo modelo grande, e qualquer palpite incorreto é descartado. Não estamos trocando qualidade por velocidade, mas se o palpiteiro errar com frequência, a velocidade pode acabar piorando.

### Aplicações construídas para a API da OpenAI conseguem conversar com um servidor TensorRT-LLM?

Sim. O servidor integrado do TensorRT-LLM fala o mesmo formato de requisição e resposta usado pela API da OpenAI. Assim, podemos apontar ferramentas existentes para o nosso próprio servidor alterando apenas o endereço, sem precisar reescrever a aplicação.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-tensorrt-llm-work).
