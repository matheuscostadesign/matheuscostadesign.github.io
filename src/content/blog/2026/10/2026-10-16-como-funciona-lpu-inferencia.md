---
title: "LPU (Language Processing Unit): como funciona o chip determinístico para inferência ultrarrápida"
description: "A LPU (Language Processing Unit) é um chip determinístico criado para rodar LLMs já treinados e gerar texto em altíssima velocidade mantendo o modelo no chip."
slug: como-funciona-lpu-inferencia
author: Matheus Costa
categories: "System Design de IA"
image: /assets/images/posts/2026/12/fde/how-does-an-lpu-work.webp
imageCaption: "Funcionamento da LPU (Language Processing Unit) com memória SRAM on-chip e execução determinística para inferência de LLMs"
comments: true
---

Uma LPU (Language Processing Unit) é um chip construído para uma única tarefa: executar um *large language model* (LLM) que já foi treinado e produzir texto o mais rápido possível.

Neste artigo, vamos aprender como funciona uma LPU — o chip criado para um único propósito: rodar um modelo de linguagem grande e imprimir palavras na nossa tela na maior velocidade possível. Veremos também o que realmente é uma LPU, como um modelo de linguagem escreve texto um token por vez, por que a memória (e não a matemática) é o verdadeiro gargalo, como a LPU mantém o modelo colado às unidades de computação, como o compilador planeja cada ciclo com antecedência, como centenas de chips trabalham juntos como uma linha de montagem, e onde essa arquitetura brilha e onde falha.

Vamos abordar os seguintes tópicos:

- O que é uma LPU?
- Como um LLM escreve texto, um token por vez
- O verdadeiro gargalo é a memória, não a matemática
- Por que uma GPU enfrenta dificuldades aqui
- Ideia 1: Manter o modelo dentro do chip
- O problema com a memória on-chip
- Ideia 2: Remover toda a adivinhação
- Ideia 3: Uma rede que nunca espera
- A linha de montagem
- O que acontece quando enviamos um prompt
- Por que uma LPU é rápida, tudo em um só lugar
- Onde uma LPU funciona bem
- Onde uma LPU não funciona bem
- LPU vs GPU
- Quando usar cada uma

## O que é uma LPU?

**Uma LPU é um chip construído para uma única tarefa: executar um modelo de linguagem grande que já foi treinado e gerar texto o mais rápido possível.**

LPU = Language Processing Unit (Unidade de Processamento de Linguagem).

Em palavras simples, é um processador projetado em torno da forma como um modelo de linguagem escreve texto — e de nada mais.

Vamos compará-la com os chips que já conhecemos.

- Uma **CPU** é um trabalhador generalista. Consegue fazer quase qualquer coisa, mas faz apenas poucas coisas de cada vez.
- Uma **[GPU](/blog/como-gpu-funciona-deep-learning)** é uma equipe enorme de trabalhadores. Foi feita para gráficos e, mais tarde, descobrimos que também é excelente na matemática pesada em paralelo que o machine learning exige.
- Uma **LPU** é uma especialista. Foi feita apenas para executar um modelo de linguagem que já está treinado.

O Google seguiu um caminho semelhante de especialização com seu próprio chip para machine learning, e temos um artigo detalhado sobre [como funciona uma Google TPU](/blog/como-funciona-google-tpu) que percorre esse design passo a passo.

Aqui, duas palavras são muito importantes: "já treinado". Uma LPU é construída para **[inferência](/blog/otimizacao-de-inferencia-em-llms)**, que significa usar um modelo que já terminou de aprender. Ela não foi construída para treinar um modelo.

O termo LPU foi introduzido por uma empresa chamada Groq, que fabrica esses chips. Mas as ideias por trás dele são gerais, e são exatamente essas ideias que vamos compreender aqui.

Agora, a pergunta óbvia é: já temos GPUs, e elas são extremamente poderosas, então por que precisamos de um novo chip?

Para responder a isso, precisamos primeiro entender o que um modelo de linguagem realmente faz quando escreve texto. Assim que entendermos isso, o design da LPU parecerá óbvio.

## Como um LLM escreve texto, um token por vez

Antes de mergulhar no hardware, precisamos saber como um modelo de linguagem produz uma resposta.

Um modelo de linguagem não escreve a resposta inteira de uma só vez. Ele escreve um **[token](/blog/tokenizacao-em-llms)** por vez. Um token é um pequeno pedaço de texto — às vezes uma palavra inteira, às vezes parte de uma palavra.

Digamos que perguntamos ao modelo: "A capital da França é".

- O modelo lê a frase inteira e produz um token: "Paris".
- Agora o modelo lê "A capital da França é Paris" e produz o próximo token: ".".
- Agora o modelo lê "A capital da França é Paris." e decide que a resposta terminou.

Podemos escrever esse loop assim:

```text
entrada = "A capital da França é"

loop:
    ler o modelo inteiro
    calcular o próximo token
    adicionar esse token à entrada
    se o token significar "a resposta terminou":
        parar
```

Aqui, podemos notar o ponto mais importante sobre esse loop. Cada token precisa esperar pelo token anterior. Não podemos calcular o token número cinco antes de ter o token número quatro, porque o token número quatro faz parte da entrada do token número cinco.

Portanto, a geração de texto é uma corrente.

Essa única frase explica quase tudo sobre a LPU. Uma corrente não fica mais rápida adicionando mais trabalhadores. Ela só fica mais rápida fazendo com que cada elo da corrente termine mais depressa.

Agora, vamos ver o que realmente consome tempo dentro de um elo dessa corrente.

## O verdadeiro gargalo é a memória, não a matemática

Um modelo de linguagem é apenas uma pilha muito grande de números. Esses números são chamados de **pesos** (*weights*), ou **parâmetros** (*parameters*), e ambas as palavras significam a mesma coisa aqui. Eles foram aprendidos durante o treinamento e representam todo o conhecimento do modelo. Quando ouvimos "um modelo 70B", isso simplesmente significa um modelo que carrega 70 bilhões desses números.

Cada um desses números ocupa algum espaço. Se armazenarmos cada um em 8 bits, o que equivale a 1 byte, então 70 bilhões de números ocupam cerca de 70 GB de espaço. Logo, o próprio modelo é uma pilha de 70 GB de números parada na memória.

Armazenar cada peso em menos bits reduz essa pilha diretamente, e temos um artigo detalhado sobre [como funciona a Quantização de Modelos](/blog/quantizacao-de-modelos-llms) que explica isso em profundidade.

**Para produzir um único token, o chip precisa ler absolutamente todos os pesos do modelo, do primeiro ao último.**

E o que o chip faz com cada peso? Ele multiplica esse peso por um número e soma o resultado. Isso é uma multiplicação e uma soma. Só isso.

Assim, para cada número que movemos da memória para dentro do chip, fazemos quase nenhum trabalho com ele. Movemos muito e computamos muito pouco. O chip termina a conta e fica ocioso, esperando o próximo lote de números chegar.

Vamos usar uma analogia para facilitar o entendimento.

Imagine um chef em uma cozinha. O chef é incrivelmente rápido e consegue cozinhar qualquer prato em poucos segundos. Mas todos os livros de receita ficam guardados em um galpão do outro lado da rua. Para cada prato, o chef precisa caminhar até o galpão, carregar todos os livros de volta, ler uma linha de cada livro e cozinhar.

Cozinhar leva segundos. Caminhar leva minutos.

Tornar o chef mais rápido não ajuda em nada. O chef não é o problema. A distância até os livros é o problema.

Essa é exatamente a situação dentro de um chip que está executando um modelo de linguagem. A matemática não é o gargalo. Mover os pesos é o gargalo. Em palavras simples, o trabalho é limitado por memória (**memory bound**), e não limitado por computação (**compute bound**).

Agora que entendemos onde o tempo realmente vai embora, é hora de ver por que uma GPU tem dificuldade com isso.

## Por que uma GPU enfrenta dificuldades aqui

Uma GPU é uma máquina maravilhosa e é a razão pela qual a IA moderna existe. Mas ela foi projetada para um formato diferente de problema.

Uma GPU mantém os pesos do modelo em uma memória chamada **HBM**, sigla para *High Bandwidth Memory* (Memória de Alta Largura de Banda). A HBM fica bem ao lado do chip, na mesma placa pequena, e é genuinamente rápida. Mas ainda está fora do chip, e os números ainda precisam viajar por um barramento físico até alcançar as **unidades de computação** (*compute units*), que são as partes do chip que realmente multiplicam e somam.

Antes de colocar números nisso, precisamos conhecer um termo: **largura de banda** (*bandwidth*). Largura de banda é simplesmente quantos bytes a memória consegue entregar ao chip em um segundo. Se uma memória tem largura de banda de 3 TB por segundo, ela consegue entregar 3.000 GB de dados a cada segundo.

Agora, vamos colocar números aproximados na conta, apenas para ilustrar o conceito.

```text
Pesos de um modelo 70B armazenado em 8-bit = 70 GB
Pesos que precisam ser lidos por token     = 70 GB

Largura de banda HBM em uma GPU moderna    = cerca de 3 TB por segundo

Tempo para um token = 70 / 3000 = 0,023 segundos = 23 milissegundos
Tokens por segundo  = 1 / 0,023 = cerca de 43 tokens
```

Aqui, podemos ver que mesmo no caso perfeito, em que a GPU nunca desperdiça um único instante, um token leva cerca de 23 milissegundos, e um usuário recebe cerca de 43 tokens por segundo. Esse é o teto. Nenhuma quantidade extra de poder matemático vai empurrar esse número para cima, porque o fio é o limite.

Então, como uma GPU lida com isso hoje? A resposta é **[batching](/blog/continuous-batching-em-llms)**. A GPU espera muitos usuários chegarem e, então, lê o modelo uma única vez e atende todos juntos na mesma viagem. Uma caminhada até o galpão, muitos pratos cozinhados.

**Vantagem:** O número total de tokens por segundo, somando todos os usuários juntos, fica muito alto. Esse total se chama **throughput** (vazão).

**Desvantagem:** Cada usuário individual ainda espera, porque a sua própria corrente de tokens continua avançando no mesmo ritmo lento. E, para preencher um lote (*batch*), a GPU às vezes precisa esperar mais usuários aparecerem, o que adiciona ainda mais atraso.

Portanto, o *batching* nos dá alto *throughput*. Ele não nos dá velocidade para uma única pessoa.

Há mais uma coisa a notar. Uma GPU é uma máquina flexível. Ela tem caches que tentam adivinhar quais dados precisaremos a seguir, escalonadores (*schedulers*) que decidem em tempo de execução qual trabalho vai para onde e filas de espera que reordenam instruções. Toda essa flexibilidade é muito útil quando não sabemos como será o programa. Mas isso custa área no chip, custa energia e torna o tempo de execução imprevisível.

Assim, temos dois problemas agora. O modelo está longe demais, e o chip gasta muito do seu esforço tentando adivinhar.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para funções como:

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

A LPU ataca ambos os problemas diretamente. Vamos ver como.

## Ideia 1: Manter o modelo dentro do chip

A primeira ideia é a mais simples de dizer e a mais difícil de construir.

**Não guarde os pesos em uma memória fora do chip. Guarde-os dentro do próprio chip.**

A memória que vive dentro de um chip se chama **SRAM**. Ela fica colada às unidades de computação, de modo que os números quase não precisam viajar. Como não há um fio longo nem um chip de memória separado para alcançar, a SRAM é drasticamente mais rápida que a HBM.

Vamos refazer nossa conta com memória *on-chip*.

```text
Pesos que precisam ser lidos por token = 70 GB

Largura de banda da SRAM on-chip       = cerca de 80 TB por segundo

Tempo para um token = 70 / 80000 = 0,000875 segundos = 0,875 milissegundos
Tokens por segundo  = 1 / 0,000875 = cerca de 1.100 tokens
```

Aqui, podemos ver que a mesma leitura agora leva menos de um milissegundo em vez de 23 milissegundos. Isso é aproximadamente 26 vezes mais rápido e transforma 43 tokens por segundo em mais de mil tokens por segundo, para um único usuário, sem nenhum *batching*.

**Nota:** Estes são números aproximados usados apenas para mostrar a ideia. Os números reais variam conforme o modelo, a forma como os números são armazenados e a geração do hardware. O ponto a guardar é o abismo entre os dois, não os dígitos exatos.

Para sentir o que isso significa na prática, uma pessoa comum lê cerca de 5 palavras por segundo. Logo, um modelo produzindo mil tokens por segundo está escrevendo muito mais rápido do que qualquer um de nós consegue ler. As palavras deixam de aparecer uma por uma e passam a surgir em parágrafos inteiros.

O chef não atravessa mais a rua. Os livros de receita agora estão abertos sobre a bancada da cozinha.

Esse é o maior motivo pelo qual uma LPU parece tão absurdamente rápida quando a vemos escrever.

Para aprender como esses números de largura de banda se transformam em decisões reais de infraestrutura — Análise de Gargalos em Inferência de LLMs, Números que Todo Engenheiro de IA Deve Saber e arquitetura de uma Plataforma de Inferência de LLMs — conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O problema com a memória on-chip

Agora, se colocar o modelo dentro do chip é uma ideia tão boa, por que nem todo mundo faz isso?

Porque a memória *on-chip* é minúscula.

A SRAM é cara e ocupa muito espaço físico no próprio silício, e espaço no chip é o recurso mais caro que um projetista de chips tem. Um chip LPU carrega cerca de 230 MB de SRAM — uma quantidade muito generosa para memória *on-chip*, mas quase nada perto do que um modelo grande precisa.

```text
Tamanho de um modelo 70B em 8-bit = 70.000 MB
SRAM on-chip por chip LPU         = 230 MB

Chips necessários = 70.000 / 230 = cerca de 305 chips
```

Portanto, um único chip não consegue guardar o modelo. Nem perto disso.

Aqui está a troca no coração da LPU. **Ela abre mão de capacidade de memória para ganhar velocidade de memória.** Um chip GPU consegue guardar dezenas de GB, mas os lê devagar. Um chip LPU guarda apenas 230 MB, mas os lê de forma incrivelmente rápida. A LPU escolheu velocidade e agora precisa conviver com a consequência dessa escolha.

Então, entra em cena uma ideia simples para resolver isso. **Fatiar o modelo em partes e entregar uma fatia para cada chip.**

Um modelo de linguagem é feito de camadas empilhadas uma após a outra. Assim, o chip número 1 guarda as primeiras camadas, o chip número 2 guarda as camadas seguintes, e assim por diante, até o último chip guardar as camadas finais. Juntos, as centenas de chips guardam o modelo inteiro, e cada chip mantém sua fatia permanentemente dentro de si.

Agora, a próxima grande pergunta é: se o modelo está espalhado por 300 chips, eles não vão gastar todo o tempo enviando dados uns para os outros?

A resposta é não, e o motivo é simples.

A fatia de pesos parada em um chip é enorme — centenas de megabytes. Mas o que viaja de um chip para o próximo não são os pesos. É a **ativação** (*activation*), que é o pequeno pacote de números que representa a frase até aquele ponto após passar por aquelas camadas. Para um token, esse pacote tem apenas alguns kilobytes.

Logo, o que é enorme fica parado, e apenas o que é minúsculo se move.

Essa é a troca que faz todo o projeto funcionar. Aceitamos que precisamos de muitos chips e, em troca, nunca mais precisamos mover o modelo.

Tudo isso foi sobre manter o modelo perto da computação. Agora, vamos aprender sobre a segunda ideia.

## Ideia 2: Remover toda a adivinhação

A segunda ideia diz respeito ao próprio chip.

Um processador comum decide coisas enquanto está rodando. Ele tem uma cache que tenta adivinhar quais dados serão necessários a seguir. Tem um preditor de desvios (*branch predictor*) que tenta adivinhar qual caminho o programa vai tomar. Tem um escalonador (*scheduler*) que decide, enquanto o programa executa, qual unidade fará qual pedaço do trabalho. Tudo isso acontece em tempo real, milhares de vezes por segundo.

Uma LPU joga tudo isso fora.

**Em uma LPU, o compilador decide tudo antes mesmo de o chip ser ligado.**

Aqui, um **compilador** é simplesmente um programa que pega o nosso trabalho e o transforma nas instruções exatas que um chip vai seguir. Em uma máquina comum, o compilador prepara as instruções e o chip ainda toma muitas decisões por conta própria. Em uma LPU, o compilador toma todas essas decisões também — e as toma com antecedência.

Aqui, mais um termo vai nos ajudar: **ciclo de clock** (*clock cycle*). Todo chip tem um batimento cardíaco interno, e cada batida individual se chama ciclo de clock. Um chip moderno bate mais de um bilhão de vezes por segundo, e cada pequena ação dentro do chip acontece em uma dessas batidas.

Agora, o compilador conhece o modelo completamente. Ele conhece cada camada, cada multiplicação e cada número que precisa se mover. Então, ele escreve um plano completo que determina qual unidade faz o quê em qual batida exata, e qual pedaço de dado estará em qual fio em qual batida exata.

O chip não decide nada. Ele apenas segue o plano.

Vamos usar uma analogia.

Considere um cruzamento movimentado com semáforos. Cada carro chega quando quiser. Os semáforos reagem, carros esperam, alguns passam rápido, outros ficam presos. Funciona, mas ninguém consegue dizer exatamente quando um carro específico vai chegar do outro lado.

Agora considere uma tabela de horários ferroviária. O trem parte às 9:00, chega à próxima estação às 9:14 e parte novamente às 9:15. Nada é decidido na hora. Tudo foi decidido meses antes, e toda a malha foi construída para que o plano se cumpra.

Uma GPU é o cruzamento com semáforos. Uma LPU é a tabela de horários ferroviária.

Isso nos traz dois grandes ganhos.

**Primeiro**, todo o espaço do chip que teria ido para caches, preditores e escalonadores agora fica livre. Esse espaço é entregue para mais unidades de computação e mais SRAM. Nada é gasto tentando adivinhar.

**Segundo**, o tempo de execução se torna exato. Se perguntarmos a uma LPU quanto tempo uma requisição vai levar, ela consegue nos dar a resposta com precisão de ciclo de clock, antes mesmo de executá-la. Esse tipo de previsibilidade é muito difícil de obter em um chip comum.

Essa abordagem é chamada de **execução determinística** (*deterministic execution*), o que simplesmente significa que o mesmo trabalho sempre leva exatamente o mesmo tempo, porque nada é deixado ao acaso. Também é descrita como *software-defined hardware* (hardware definido por software), porque o plano do software está fazendo o trabalho que o hardware normalmente faz sozinho.

Até aqui, aprendemos como um chip se comporta. Agora, é hora de entender como centenas deles se comportam juntos.

## Ideia 3: Uma rede que nunca espera

Temos centenas de chips, e cada um deles guarda uma fatia do modelo. Agora esses chips precisam conversar uns com os outros a cada único token.

Normalmente, chips conversam entre si da mesma forma que computadores conversam em uma rede. Um chip envia uma mensagem, o outro responde dizendo que recebeu a mensagem, duas mensagens às vezes chegam no mesmo instante e uma precisa esperar, e a fila de espera às vezes enche. Cada um desses pequenos eventos adiciona um pequeno atraso, e ninguém consegue prever de antemão o tamanho desse atraso. Quando os dados precisam atravessar centenas de chips em sequência, esses pequenos atrasos se acumulam em um grande atraso.

Uma LPU lida com isso de maneira diferente. Todos os chips rodam sob um clock sincronizado, e o compilador planeja o movimento entre chips exatamente da mesma forma que planeja o movimento dentro de um chip.

Assim, o chip número 7 sabe que no ciclo número 4.120 o dado vindo do chip número 6 vai chegar em um fio específico. Ele não pergunta. Ele não espera. Ele não verifica. Ele simplesmente lê aquele fio naquele ciclo exato, e o dado está lá.

Não há *handshake*, não há confirmação de recebimento (*acknowledgement*) e não há nova tentativa (*retry*), porque não existe nada de incerto.

É assim que a máquina continua se comportando como um único chip gigante, mesmo sendo feita de centenas de chips pequenos.

## A linha de montagem

Agora que temos todas as três ideias, vamos juntá-las e observar a máquina como um todo.

Pense em uma linha de montagem de fábrica de carros. A estação 1 monta o chassi, a estação 2 instala o motor, a estação 3 encaixa as portas, e assim por diante. O carro se move de estação em estação, e cada estação mantém suas próprias ferramentas bem ao lado, permanentemente.

Um conjunto de chips LPU trabalhando juntos é exatamente isso.

- Cada chip é uma estação.
- A fatia de pesos do modelo é o conjunto de ferramentas mantido permanentemente naquela estação.
- A ativação, aquele pequeno pacote de números, é o carro avançando pela linha.
- O compilador é o cronograma da fábrica que define qual estação faz o quê em qual segundo.

A ativação entra no primeiro chip, passa por suas camadas, segue para o segundo chip e continua fluindo adiante até sair do último chip como o próximo token.

E aqui existe mais uma vantagem. No instante em que o chip número 1 passou seu trabalho para o chip número 2, o chip número 1 está livre. Ele não fica ocioso esperando o token completar toda a jornada. Ele começa imediatamente a trabalhar na próxima requisição. Assim, a linha permanece sempre cheia, exatamente como uma linha de montagem real.

É assim que centenas de chips pequenos se comportam como uma única máquina veloz. Agora, vamos acompanhar uma requisição real do começo ao fim.

## O que acontece quando enviamos um prompt

**Passo 1: O modelo é carregado, uma única vez.**

Muito antes de nossa requisição chegar, o compilador preparou o plano e o modelo foi distribuído pelos chips. Cada chip carregou sua fatia na própria SRAM. Isso acontece uma única vez. Depois disso, os pesos nunca mais se movem.

**Passo 2: O prompt é lido.**

Enviamos "A capital da França é". Todas as palavras desse prompt já são conhecidas, então não existe corrente para esperar, e todas as palavras podem ser empurradas juntas pela máquina. Essa primeira etapa se chama **[prefill](/blog/prefill-vs-decode-inferencia-llms)**.

Aqui, podemos notar algo importante. Como muitas palavras viajam juntas, uma única leitura dos pesos realiza trabalho útil para todas elas ao mesmo tempo. Logo, o *prefill* não é limitado por memória (*memory bound*); ele é limitado por computação (*compute bound*), e até mesmo uma GPU lida bem com ele. Temos um artigo detalhado sobre [Desagregação Prefill-Decode](/blog/desagregacao-prefill-decode-llms) que explica como grandes sistemas de serving aproveitam essa diferença para rodar as duas fases em máquinas separadas.

**Passo 3: O primeiro token é produzido.**

Os números fluem pelo chip 1, chip 2, chip 3 e assim por diante por cada chip da linha. Do último chip sai um token: "Paris". O tempo entre a nossa requisição e essa primeira palavra se chama **time to first token** (tempo até o primeiro token), e o termo geral para esse tempo de espera é **latência** (*latency*). Menor latência significa que a resposta começa a chegar mais cedo.

**Passo 4: O token é realimentado na entrada.**

Agora "Paris" é adicionado à frase, e toda a jornada se repete para produzir o próximo token. Essa etapa, um token por vez, se chama **decode**.

E o *decode* é exatamente a fase limitada por memória que discutimos antes. Uma viagem por todo o modelo produz apenas uma palavra. Essa é a parte lenta em uma GPU, e é exatamente a parte que a LPU foi construída para resolver.

Também existe uma forma via software de atacar o mesmo problema, e temos um artigo detalhado sobre [Speculative Decoding](/blog/speculative-decoding-em-llms) que explica como um modelo pode produzir vários tokens em uma única viagem.

**Passo 5: O loop continua.**

Cada viagem pela linha produz exatamente um token. Como os pesos já estão dentro dos chips e cada movimento foi planejado com antecedência, cada viagem é extremamente curta. Por isso, as palavras aparecem na nossa tela em um [stream](/blog/token-streaming-em-llms) suave e veloz.

**Passo 6: O modelo para.**

Em algum momento, o modelo produz um [token especial que indica que a resposta terminou](/blog/stop-tokens-em-llms), e o loop se encerra.

## Por que uma LPU é rápida, tudo em um só lugar

Vamos reunir todos os motivos em um único lugar.

- **Os pesos nunca viajam.** Eles vivem dentro do chip em SRAM, removendo a etapa mais lenta de todo o processo.
- **Apenas o que é pequeno se move.** As ativações têm poucos kilobytes, enquanto os pesos têm gigabytes.
- **Nada é gasto tentando adivinhar.** Não há caches nem preditores, então toda essa área do chip realiza trabalho útil.
- **O tempo é planejado, não descoberto na hora.** O compilador conhece cada ciclo com antecedência, então nenhuma unidade espera para saber o que fazer a seguir.
- **Os chips nunca negociam.** Eles compartilham um único clock, então nenhum chip pergunta a outro se o dado está pronto e nenhum chip espera em fila.
- **A linha permanece cheia.** Assim que um chip termina sua parte, ele já começa a próxima requisição.

Tudo somado, é por isso que um único usuário vê centenas de tokens por segundo em vez de algumas dezenas, sem esperar nenhum lote (*batch*) encher.

Se quisermos ir fundo no que torna a inferência rápida — KV Cache, Paged Attention, Continuous Batching, Speculative Decoding e vLLM — nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School cobre tudo de ponta a ponta.

## Onde uma LPU funciona bem

- **Aplicações de chat**, em que a resposta deve parecer instantânea em vez de ir sendo digitada lentamente.
- **[Assistentes de voz](/blog/system-design-agente-de-voz-tempo-real) e tradução ao vivo**, em que um atraso de até meio segundo é percebido imediatamente.
- **[Agentes de IA](/blog/o-que-e-agente-de-ia-como-funciona)**, em que o modelo usa uma ferramenta como busca ou calculadora, lê o resultado, pensa novamente e usa outra ferramenta. Aqui o modelo executa várias vezes para uma única tarefa, então cada milissegundo economizado se multiplica muitas vezes.
- **[Modelos de raciocínio (Reasoning Models)](/blog/large-reasoning-models-lrms)**, que produzem uma longa cadeia de tokens de pensamento antes de entregar a resposta final. Um modelo que precisa escrever 2.000 tokens de raciocínio é exatamente o cenário em que a velocidade de geração decide tudo.
- **Cargas de trabalho que exigem tempo previsível**, porque o compilador consegue informar a latência exata com antecedência.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Onde uma LPU não funciona bem

Também precisamos ser honestos sobre os limites.

- **Ela não consegue treinar modelos.** O treinamento altera os pesos continuamente e precisa armazenar muitos números extras de controle que registram como cada peso deve ser corrigido. Isso exige muito mais memória, e os pesos não ficam parados. Uma LPU é construída exatamente sobre a premissa oposta: a de que os pesos nunca mudam.
- **Ela precisa de muitos chips para um único modelo.** Como a memória *on-chip* é pequena, um modelo grande precisa de centenas de chips para conseguir rodar. Não existe configuração pequena.
- **Ela não é flexível.** Tudo é planejado com antecedência. Um novo modelo, ou até uma mudança na forma como os números são armazenados, significa que todo o plano precisa ser reconstruído. Uma GPU aceita quase qualquer coisa que jogarmos nela, imediatamente.
- **Conversas longas pressionam a memória.** Durante a geração, o modelo também mantém um **[KV cache](/blog/kv-cache-em-llms)**, que é um resumo salvo de tudo o que ele já leu para não precisar reler o passado. Essa cache vive na mesma preciosa memória *on-chip* e cresce conforme o tamanho da conversa.
- **Custo por token é outra questão.** Para um trabalho em que ninguém está sentado esperando — como ler e rotular um milhão de documentos durante a madrugada —, uma GPU atendendo um lote (*batch*) muito grande pode sair mais barata para o mesmo volume. Nesse caso, a latência não importa nada, apenas a produção total.

## LPU vs GPU

Vamos tabular as diferenças entre uma LPU e uma GPU para facilitar a comparação.

| Ponto | GPU | LPU |
| --- | --- | --- |
| Construída para | Qualquer matemática paralela, treinamento e inferência | Executar um modelo de linguagem já treinado |
| Onde vivem os pesos | HBM, ao lado do chip | SRAM, dentro do chip |
| Velocidade da memória | Cerca de 3 TB por segundo | Cerca de 80 TB por segundo |
| Tamanho de memória por chip | Dezenas de GB | Cerca de 230 MB |
| Chips necessários para um modelo grande | Poucos | Centenas |
| Quem planeja o trabalho | O hardware, durante a execução | O compilador, antes de executar |
| Caches e predição de desvios | Presentes | Ausentes |
| Comunicação chip a chip | Mensagens, com espera e respostas | Um clock compartilhado, sem espera |
| Tempo de execução | Varia de execução para execução | Exato e conhecido com antecedência |
| Velocidade para um único usuário | Moderada | Muito alta |
| Batching | Necessário para boa vazão total | Não necessário para boa velocidade |
| Suporte a treinamento | Sim | Não |
| Flexibilidade | Muito alta | Baixa, tudo é planejado antecipadamente |

## Quando usar cada uma

**Use uma GPU** quando estivermos treinando um modelo, quando estivermos experimentando e mudando coisas com frequência, quando precisarmos rodar vários tipos diferentes de modelos na mesma máquina ou quando estivermos executando um trabalho grande em lote onde ninguém está esperando pela saída em tempo real. Quando permanecemos na GPU, um motor como o [TensorRT-LLM](/blog/como-funciona-tensorrt-llm) extrai quase tudo o que esse hardware consegue oferecer.

**Use uma LPU** quando o modelo é fixo e já está treinado, e quando a velocidade da resposta é algo que nossos usuários realmente sentem. Chat, voz, agentes e modelos de raciocínio se encaixam nesse grupo.

A lição maior aqui vai além de um único chip. Durante anos, tornamos os modelos mais rápidos adicionando mais poder matemático. A LPU nos mostra que, quando uma carga de trabalho se torna limitada por memória (*memory bound*), o ganho vem de mover menos dados, não de computar mais. Encurte a distância entre os números e a computação, planeje cada movimento com antecedência e a mesma matemática subitamente termina muitas vezes mais rápido.

Agora já entendemos como uma LPU funciona.

## Perguntas Frequentes

### Quem criou a LPU?

O termo LPU foi introduzido por uma empresa chamada Groq, que fabrica esses chips. LPU significa Language Processing Unit (Unidade de Processamento de Linguagem). As ideias por trás dela, no entanto, são gerais: manter os pesos do modelo dentro do chip, deixar o compilador planejar cada passo com antecedência e rodar muitos chips sob um único clock compartilhado.

### Adicionar mais poder computacional torna a geração de tokens de um LLM mais rápida?

Não, não para um único usuário. Gerar um token é uma tarefa limitada por memória (*memory bound*), não limitada por computação (*compute bound*). Para produzir um token, o chip precisa ler cada peso do modelo, mas executa apenas uma multiplicação e uma soma com cada peso. Assim, o chip termina a conta e fica esperando pelos dados, e o ganho real vem de mover menos dados, não de computar mais.

### A LPU foi construída para acelerar o prefill ou o decode?

A LPU foi construída principalmente para resolver o *decode*, em que uma viagem por todo o modelo produz apenas um token. No *prefill*, todas as palavras do prompt já são conhecidas e viajam juntas, então uma única leitura dos pesos realiza trabalho útil para todas elas. Isso torna o *prefill* limitado por computação (*compute bound*), e até mesmo uma GPU lida bem com ele.

### Dividir um modelo entre centenas de chips LPU não o deixa mais lento?

Não. Os pesos nunca se movem entre os chips. Cada chip mantém sua fatia do modelo permanentemente na própria SRAM. A única coisa que viaja de um chip para o seguinte é a ativação, que tem apenas alguns kilobytes para um token. Como todos os chips compartilham o mesmo clock e seguem o plano do compilador, nenhum chip espera por outro.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-an-lpu-work).
