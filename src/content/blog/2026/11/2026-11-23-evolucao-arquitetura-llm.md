---
title: "Arquitetura de LLMs: a evolução completa dos modelos de linguagem"
description: "Descubra como a arquitetura de LLMs evoluiu das RNNs para Attention, Transformer, escalabilidade e Mixture of Experts (MoE) usados nos modelos atuais."
slug: evolucao-arquitetura-llm
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/evolution-of-llm-architecture.webp
imageCaption: "Diagrama ilustrando a evolução da arquitetura de LLMs, desde RNNs até Transformers e Mixture of Experts (MoE)."
comments: true
---

A arquitetura de LLMs evoluiu em etapas: desde as RNNs que liam uma palavra de cada vez, passando pela Attention (Atenção), pelo Transformer, pelo aumento de escala dos modelos e chegando ao Mixture of Experts (MoE), que torna modelos gigantes mais baratos de executar.

Neste artigo, vamos aprender sobre a evolução da arquitetura de LLMs — a jornada passo a passo de como o design dos grandes modelos de linguagem mudou de simples leitores palavra por palavra para os modelos massivos de IA que usamos hoje. Também veremos por que os primeiros modelos esqueciam o que liam, como a atenção resolveu esse problema, como o Transformer eliminou as partes lentas, como tornar os modelos maiores os deixou mais inteligentes, como o Mixture of Experts deixou modelos grandes mais baratos de rodar, quais problemas ainda permanecem e o que vem a seguir.

Vamos abordar os seguintes tópicos:

- O que é uma arquitetura de LLM?
- Etapa 1: Lendo uma palavra de cada vez (RNN)
- Etapa 2: Attention (Atenção)
- Etapa 3: O Transformer
- Etapa 4: Escalabilidade (Scaling)
- Etapa 5: Mixture of Experts (MoE)
- Etapa 6: Novas direções
- Resumo da evolução

## O que é uma arquitetura de LLM?

**Uma arquitetura de LLM é a planta baixa de um [grande modelo de linguagem (Large Language Model)](/blog/como-funciona-llm-large-language-model). Ela descreve como o modelo lê o texto, como ele lembra o que leu e como ele produz a próxima palavra.**

Vamos dividir o nome em partes.

**LLM = Large (Grande) + Language (Linguagem) + Model (Modelo)**

- **Language (Linguagem)**: trabalha com texto, as palavras que lemos e escrevemos todos os dias.
- **Model (Modelo)**: é um programa de computador que aprendeu padrões a partir de uma quantidade enorme de texto.
- **Large (Grande)**: aprendeu a partir de um volume gigantesco de texto e possui um número muito grande de ajustes internos.

**Arquitetura** é simplesmente o projeto ou design. Imagine que estamos construindo uma casa. A arquitetura é a planta que nos diz onde ficam os cômodos, qual é o tamanho das portas e como a água circula. Os tijolos e o cimento são os mesmos em qualquer casa, mas é a planta que decide o quão boa a casa será.

De forma semelhante, em um LLM, os números e a matemática são parecidos entre os modelos, mas é a arquitetura que decide como o modelo lê, lembra e responde.

Cada grande salto na arquitetura de LLMs aconteceu porque o design anterior tinha um problema.

- Os primeiros modelos esqueciam o que liam.
- Depois, a atenção resolveu o esquecimento, mas os modelos ainda eram lentos.
- Em seguida, o Transformer os tornou rápidos, mas ninguém sabia o quão grande fazê-los.
- Depois, a escalabilidade os tornou inteligentes, mas caros demais para executar.
- Então, o Mixture of Experts os tornou mais baratos.
- E a história ainda continua.

Portanto, a melhor maneira de entender um LLM atual é percorrer essa linha do tempo, um problema e uma solução de cada vez.

Não se preocupe, vamos aprender cada uma dessas etapas em detalhes.

## Etapa 1: Lendo uma palavra de cada vez (RNN)

Antes dos Transformers, o design mais popular para ler texto era a **[Rede Neural Recorrente (RNN — Recurrent Neural Network)](https://outcomeschool.com/blog/recurrent-neural-network)**.

Uma rede neural é um programa de computador composto por um número enorme de números conectados que aprende padrões a partir de exemplos. Mostrar muitos exemplos para que ela aprenda com eles é chamado de **treinamento**. Não se preocupe com os detalhes internos. Para este artigo, precisamos apenas entender como cada design lê o texto.

**Nota:** Um modelo não lê palavras inteiras. Primeiro, ele corta o texto em pequenos pedaços chamados **[tokens](/blog/tokenizacao-em-llms)**. Um token pode ser uma palavra inteira, parte de uma palavra ou um sinal de pontuação. Para facilitar o entendimento, usaremos o termo palavra ao longo deste artigo, mas sempre que dissermos palavra, o modelo está na verdade trabalhando com um token.

Suponha que entregamos a uma RNN a frase: "O gato sentou no tapete."

Uma RNN lê a frase uma palavra de cada vez, da esquerda para a direita. Após ler cada palavra, ela atualiza uma única memória pequena e segue para a próxima palavra. Essa memória é como uma pequena anotação. Depois de ler "O", a anotação guarda algo sobre "O". Depois de "gato", a anotação é reescrita para lembrar "O gato". E assim por diante, até o fim.

No final, a frase inteira fica espremida nessa única anotação pequena.

Vamos visualizar isso em um diagrama:

```text
 Palavra:     O        gato      sentou      no       tapete
              |          |          |         |          |
              v          v          v         v          v
 Nota:     [nota] -> [nota]  -> [nota]  -> [nota]  -> [nota]
                                                         |
                                                         v
                                               a frase inteira
                                             vive nesta única nota
```

Aqui existe apenas uma anotação. A seta de uma nota para a próxima mostra que a mesma anotação é reescrita após cada palavra. A única coisa carregada do passado para a frente é essa nota, nada mais.

Isso funcionava para frases curtas. Mas havia um grande problema.

**Problema 1: Ela esquece.**

Digamos que o texto seja muito longo, como um parágrafo inteiro. Quando o modelo chega ao fim, a anotação foi reescrita tantas vezes que as primeiras palavras quase desapareceram. Se o parágrafo começa com "Riya foi ao mercado" e termina com "e então ela comprou", o modelo tem dificuldade para lembrar que "ela" se refere a Riya.

```text
 Riya  foi  ao  mercado  e  então  ela  comprou
  |                                 |
  |  a nota é reescrita várias e    |
  |  várias vezes entre estas duas  |
  v                                 v
 "Riya" é gravada na       agora "Riya" quase já
 nota logo no início       se apagou da anotação
```

Aqui podemos ver que "Riya" entrou na nota no começo, mas cada palavra seguinte sobrescreveu a nota um pouco mais. Quando o modelo chega em "ela", sobrou muito pouco de "Riya".

**Problema 2: É lenta para treinar.**

O modelo precisa ler a palavra 1 antes da palavra 2, e a palavra 2 antes da palavra 3. Isso significa que ele não consegue ler todas as palavras ao mesmo tempo. Assim, mesmo que tenhamos um computador muito poderoso capaz de fazer milhares de operações em paralelo, a RNN usa esse poder um passo de cada vez.

Versões aprimoradas da RNN, chamadas [LSTM e GRU](https://outcomeschool.com/blog/lstm-and-gru), reduziram bastante o esquecimento, mas não o eliminaram, e a leitura lenta uma por uma continuou existindo.

O problema dessa abordagem é o esquecimento e o treinamento lento. Vamos ver como a próxima abordagem resolve isso.

## Etapa 2: Attention (Atenção)

Aqui entra a **Attention (Atenção)** em cena.

**Attention é um mecanismo que permite ao modelo olhar para trás, para todas as palavras da entrada, e decidir quanto foco dar a cada uma enquanto processa a palavra atual.**

Em palavras simples, em vez de manter uma única anotação minúscula, mantemos a página inteira aberta à nossa frente. Quando precisamos entender uma palavra, olhamos diretamente para quaisquer palavras anteriores que importam para ela.

Vamos ver a diferença com um diagrama:

```text
 RNN:

   Riya -> foi -> ao -> mercado -> e -> então -> ela
   (uma pequena nota passada pela cadeia, reescrita a cada passo)

 Attention:

   Riya    foi    ao    mercado    e    então    ela
    ^       ^      ^       ^       ^      ^       |
    |       |      |       |       |      |       |
    +-------+------+-------+-------+------+-------+
         "ela" olha diretamente para cada palavra anterior
```

Aqui, na RNN, "ela" só consegue ver a nota que chegou até ela através da cadeia. Na atenção, "ela" tem uma linha direta para cada palavra anterior. Nada se perde no caminho.

**Attention = Olhar para cada palavra + Decidir quanto cada uma importa + Misturá-las proporcionalmente**

Vamos pegar o exemplo novamente: "Riya foi ao mercado e então ela comprou mangas."

Quando o modelo está processando a palavra "ela", a atenção permite olhar para todas as palavras anteriores e perguntar: quais palavras me ajudam a entender "ela"? A resposta é "Riya". Então, o modelo dá alta atenção a "Riya" e baixa atenção a palavras como "ao" e "e".

### Como a atenção decide onde focar

A melhor maneira de aprender isso é com um exemplo.

Suponha que o modelo esteja processando "ela". Para facilitar o entendimento, vamos considerar apenas 4 das palavras anteriores. A atenção atribui a cada palavra uma pontuação que indica o quão importante ela é. Em seguida, converte essas pontuações em pesos que somam 1.

- Riya: 0,70
- foi: 0,10
- mercado: 0,15
- então: 0,05

Aqui vemos que "Riya" recebe 70 por cento do foco. O modelo então constrói sua compreensão de "ela" principalmente a partir de "Riya", um pouco de "mercado" e muito pouco das outras.

Vamos ver como o modelo constrói "ela" a partir desses pesos:

```text
   0,70 x Riya     ----+
   0,10 x foi      ----+
   0,15 x mercado  ----+----> compreensão de "ela"
   0,05 x então    ----+
   ----
   1,00  (os pesos somam 1)
```

Aqui, cada palavra anterior é multiplicada pelo seu peso e todas são somadas. Como "Riya" tem o maior peso, o resultado é composto majoritariamente por "Riya".

Isso é tudo o que a atenção faz. **Uma mistura ponderada das outras palavras, onde os pesos dizem o quanto cada palavra importa.**

Essa ideia simples é o coração de todo LLM moderno.

### Query, Key e Value

Dentro da atenção, cada palavra desempenha três papéis. Vamos usar a analogia de uma biblioteca.

- **Query (Consulta)**: a pergunta que estamos fazendo. Quando estamos em "ela", a consulta é "quem é essa pessoa?"
- **Key (Chave)**: a etiqueta em cada livro. Cada palavra anterior carrega uma etiqueta que diz do que ela trata. A palavra "Riya" carrega uma etiqueta como "nome de uma pessoa".
- **Value (Valor)**: o conteúdo dentro do livro. A informação real que a palavra carrega.

O modelo compara a consulta (Query) com cada chave (Key). As chaves que combinam bem recebem pontuações altas. Depois, ele coleta os valores (Values), ponderados por essas pontuações. Isso nos dá a mistura ponderada que vimos acima.

Veja como o fluxo funciona:

```text
 Query de "ela": quem é essa pessoa?
          |
          v
 Comparar a query com cada key:
   Key de "Riya"    : nome de pessoa -> combinação forte
   Key de "foi"     : uma ação       -> combinação fraca
   Key de "mercado" : um lugar       -> combinação fraca
          |
          v
 Coletar os values, ponderados pela combinação
          |
          v
 Compreensão de "ela", construída principalmente pelo value de "Riya"
```

Aqui, a query é a pergunta, as keys decidem quais palavras a respondem bem, e os values são as informações que finalmente coletamos. A key só ajuda na correspondência. O conteúdo real vem do value.

Temos um artigo detalhado sobre [a matemática por trás de Q, K e V](https://outcomeschool.com/blog/math-behind-attention-qkv) que explica isso passo a passo com números reais.

### Self-Attention

Quando as palavras de uma frase prestam atenção em outras palavras da mesma frase, chamamos isso de **[Self-Attention](/blog/self-attention-em-transformers)**. A frase está olhando para si mesma. Essa é a forma de atenção utilizada dentro dos LLMs.

### Multi-Head Attention

Uma única atenção consegue focar em um tipo de relação por vez. Porém, uma frase possui muitas relações. "ela" se relaciona com "Riya" pelo sentido, "comprou" se relaciona com "mangas" pela gramática, e assim por diante.

Então, em vez de uma única atenção, executamos várias atenções lado a lado. Cada uma é chamada de **head (cabeça)**. Uma cabeça aprende a rastrear nomes, outra aprende a rastrear gramática, outra aprende a rastrear posição, e assim por diante. Depois combinamos o que todas as cabeças encontraram.

Isso se chama **[Multi-Head Attention](https://outcomeschool.com/blog/multi-head-attention-in-transformers)**. É como ter uma equipe de leitores onde cada leitor procura uma coisa diferente na mesma frase.

```text
                   A frase
                      |
         +------------+------------+
         |            |            |
         v            v            v
    +----------+ +----------+ +----------+
    |  Head 1  | |  Head 2  | |  Head 3  |
    | rastreia | | rastreia | | rastreia |
    |  nomes   | | gramática| | posição  |
    +----------+ +----------+ +----------+
         |            |            |
         +------------+------------+
                      |
                      v
          Combinar todas as cabeças
```

Aqui, todas as cabeças leem a mesma frase ao mesmo tempo, mas cada cabeça procura um tipo diferente de relação. No final, combinamos o que todas descobriram em um único resultado.

A atenção resolveu o problema do esquecimento, porque agora nenhuma palavra da entrada é espremida para fora da memória. Cada palavra pode ser consultada diretamente.

Porém, no início, a atenção foi adicionada por cima das RNNs. A RNN ainda lia a entrada uma palavra de cada vez, e a atenção apenas ajudava o modelo a olhar para trás para o que a RNN já havia lido. Assim, a leitura lenta palavra por palavra continuava lá.

O problema dessa abordagem é que o modelo ainda lia devagar, uma palavra de cada vez. Vamos ver como a próxima abordagem resolve esse problema.

Para aprender o Mecanismo de Atenção, matrizes Q, K e V, Self-Attention e Multi-Head Attention em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Etapa 3: O Transformer

Em 2017, um artigo científico intitulado "Attention Is All You Need" fez uma pergunta ousada: se a atenção está fazendo o trabalho pesado de verdade, por que manter a RNN?

Então, eles removeram a RNN completamente e construíram um modelo feito apenas de atenção e algumas peças simples de matemática. Esse modelo recebeu o nome de **[Transformer](/blog/arquitetura-transformer-como-funciona)**.

**Um Transformer é um modelo que lê todas as palavras da entrada ao mesmo tempo e usa atenção para entender como elas se relacionam entre si.**

### O que existe dentro de um Transformer

Um Transformer é feito de blocos empilhados uns sobre os outros. Cada bloco tem duas partes principais:

- **Multi-Head Attention**: as palavras olham umas para as outras e reúnem informações. Esta é a etapa de observação.
- **[Feed-Forward Network](https://outcomeschool.com/blog/feed-forward-networks-in-llms)**: uma camada simples de matemática pela qual cada palavra passa individualmente para processar o que reuniu. Esta é a etapa de pensamento.

Empilhamos muitos desses blocos. Os blocos iniciais aprendem coisas simples como gramática. Os blocos mais profundos aprendem conceitos maiores como significado e raciocínio. Um modelo pequeno tem cerca de 12 blocos. Um modelo grande tem 100 ou mais.

Veja como os blocos são empilhados:

```text
           Palavras de entrada
                    |
                    v
   +-------------------------------+
   |  Bloco 1                      |
   |   Multi-Head Attention        |  <- etapa de observação
   |   Feed-Forward Network        |  <- etapa de pensamento
   +-------------------------------+
                    |
                    v
   +-------------------------------+
   |  Bloco 2                      |
   |   Multi-Head Attention        |
   |   Feed-Forward Network        |
   +-------------------------------+
                    |
                    v
                  . . .
                    |
                    v
   +-------------------------------+
   |  Bloco N                      |
   |   Multi-Head Attention        |
   |   Feed-Forward Network        |
   +-------------------------------+
                    |
                    v
         Prever a próxima palavra
```

Aqui, as palavras entram pelo topo, passam por cada bloco um após o outro e o último bloco prevê a próxima palavra. Cada bloco executa os mesmos dois passos: observar e depois pensar.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para estes cargos:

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

### O problema da ordem das palavras

Existe um problema interessante. Como o Transformer lê todas as palavras de uma vez, ele não sabe naturalmente qual palavra veio primeiro. "Cachorro morde homem" e "Homem morde cachorro" pareceriam iguais para ele.

É aí que entra o **Positional Encoding (Codificação Posicional)** para salvar o dia. Antes de as palavras entrarem no modelo, adicionamos um pequeno sinal a cada palavra que indica sua posição: palavra 1, palavra 2, palavra 3 e assim por diante. Agora o modelo conhece a ordem.

O Transformer original usava um sinal fixo para isso. Os LLMs modernos usam formas mais novas de fazer o mesmo trabalho, como o **[Rotary Position Embedding (RoPE)](https://outcomeschool.com/blog/math-behind-rope-rotary-position-embedding)**, utilizado no LLaMA e em muitos outros modelos. O método mudou, mas a ideia continua a mesma: informar ao modelo onde cada palavra está posicionada.

### Encoder, Decoder e Decoder-only

O Transformer original tinha duas metades.

- **Encoder (Codificador)**: lê a entrada e a compreende.
- **Decoder (Decodificador)**: escreve a saída uma palavra de cada vez, olhando para o que o encoder entendeu e para o que ele próprio já escreveu.

Essa estrutura foi construída para tradução. Ler em inglês, escrever em francês.

Mais tarde, pesquisadores descobriram que, para gerar texto, precisamos apenas da metade do decoder. Entregue algumas palavras a ele e ele prevê a próxima palavra. Em seguida, adicione essa palavra à entrada e preveja a seguinte. Esse é o **[Decoder-only Transformer](https://outcomeschool.com/blog/encoder-vs-decoder-in-transformers)**, e é o design usado pelo GPT e por quase todos os modelos de chat atuais.

```text
 Encoder-Decoder (construído para tradução):

   "O gato sentou"  --->  [ Encoder ]  --->  [ Decoder ]  --->  "Le chat s'est assis"

 Decoder-only (usado por modelos de chat):

   "A capital da Índia é"       --->  [ Decoder ]  --->  "Nova"
   "A capital da Índia é Nova"  --->  [ Decoder ]  --->  "Délhi"
```

Aqui, o modelo decoder-only tem um único fluxo. A palavra que ele produz é adicionada de volta à entrada e ele prevê novamente. Esse ciclo continua até a resposta ficar completa.

Esse ciclo é chamado de geração autorregressiva, e temos um artigo detalhado sobre [Modelos Autorregressivos](/blog/modelos-autorregressivos-ia) que explica como ele funciona.

### Por que o Transformer venceu

O Transformer processa todas as palavras em paralelo. Isso combinou perfeitamente com as [GPUs](/blog/como-gpu-funciona-deep-learning), que são chips projetados para executar milhares de pequenos cálculos ao mesmo tempo. Um treinamento que levava semanas em RNNs passou a levar dias em Transformers.

```text
 RNN (uma palavra por passo):

   Passo 1   Passo 2   Passo 3   Passo 4   Passo 5
      O    ->  gato  -> sentou ->   no   -> tapete

 Transformer (todas as palavras em um único passo):

   Passo 1
      O       gato     sentou      no      tapete
      |        |         |         |         |
      +--------+---------+---------+---------+
              todas processadas juntas
```

Aqui, a RNN precisa de 5 passos para 5 palavras, e cada passo precisa esperar o anterior terminar. O Transformer processa todas as 5 palavras em um único passo, mantendo todos os núcleos da GPU ocupados ao mesmo tempo.

Temos um artigo detalhado sobre [como RNNs e Transformers se diferenciam](https://outcomeschool.com/blog/how-do-rnns-and-transformers-differ) que cobre essa comparação de ponta a ponta.

**Nota:** Essa leitura em paralelo se aplica à entrada e ao treinamento. Enquanto escreve a resposta, o modelo ainda produz uma palavra de cada vez, como vimos no ciclo decoder-only acima. A leitura é paralela, a escrita é uma por uma. Guarde isso na mente — será importante quando chegarmos ao KV Cache mais adiante.

E essa velocidade abriu as portas para a próxima etapa. Se o treinamento é rápido, por que não treinar um modelo maior com mais dados?

Isso foi tudo sobre o Transformer. Ele resolveu o treinamento lento. Agora, a próxima grande pergunta é: quão grande devemos fazê-lo?

Se você quiser se aprofundar na Arquitetura Transformer, Positional Encodings e Arquitetura Encoder-Decoder, além de construir um Large Language Model (LLM) do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Etapa 4: Escalabilidade (Scaling)

**Escalar significa tornar o modelo maior de três maneiras: mais parâmetros, mais dados de treinamento e mais computação.**

Vamos entender cada uma delas.

- **Parâmetros**: os ajustes internos do modelo. Imagine que um modelo é um painel gigante com bilhões de pequenos botões giratórios. O treinamento gira cada botão um pouco para tornar as previsões melhores. O número de botões é o número de parâmetros.
- **Dados**: o texto com o qual o modelo aprende. Livros, sites, artigos, código e assim por diante.
- **Computação (Compute)**: a quantidade total de cálculos realizados durante o treinamento. Mais computação significa mais GPUs rodando por mais tempo.

### A descoberta surpreendente

Por volta de 2020, pesquisadores notaram algo surpreendente. Quando aumentavam parâmetros, dados e computação juntos, o modelo melhorava de forma suave e previsível. Não havia um muro repentino. Quanto maior, melhor ele ficava.

Essas descobertas são chamadas de **Scaling Laws (Leis de Escala)**. Elas forneceram uma fórmula que dizia: se gastarmos esta quantidade de computação, o modelo atingirá aproximadamente este nível de qualidade.

Por isso, os modelos cresceram muito rápido.

- O GPT-2 tinha cerca de 1,5 bilhão de parâmetros.
- O GPT-3 tinha cerca de 175 bilhões de parâmetros — mais de 100 vezes maior, apenas um ano depois.

E o GPT-3 fazia coisas que o GPT-2 não conseguia. Ele conseguia escrever redações, responder perguntas e até escrever código, tudo isso sem ter sido treinado especificamente para essas tarefas. Essas novas capacidades que surgem apenas em grande escala são chamadas de **habilidades emergentes (emergent abilities)**.

**Nota:** Alguns pesquisadores argumentam que essas habilidades não surgem de repente. Elas crescem suavemente com o tamanho e apenas parecem repentinas por causa da forma como as medimos. O termo ainda é amplamente usado, portanto vale a pena conhecê-lo.

### Equilibrando dados e tamanho

Então veio uma correção. Em 2022, um artigo científico chamado [Chinchilla](https://outcomeschool.com/blog/chinchilla-scaling-laws) descobriu que muitos modelos grandes estavam subtreinados. Eles tinham parâmetros demais e dados de menos.

A lição foi simples: **para obter o melhor resultado, aumente os dados junto com os parâmetros.** Um modelo menor treinado com muito mais dados pode superar um modelo maior treinado com menos dados. É por isso que modelos posteriores, como o LLaMA, foram treinados com trilhões de tokens.

### O problema do custo

A escalabilidade funcionou, mas criou um novo problema.

Em um Transformer normal, todos os parâmetros são usados para cada palavra individual. Se um modelo tem 175 bilhões de parâmetros e fazemos uma pergunta de 100 palavras, todos os 175 bilhões de parâmetros trabalham para cada uma dessas 100 palavras. Isso é chamado de modelo **denso (dense)**, porque tudo fica ativo o tempo todo.

```text
 Modelo denso:

   palavra 1    --->  todos os 175 bilhões de parâmetros trabalham  --->  saída
   palavra 2    --->  todos os 175 bilhões de parâmetros trabalham  --->  saída
   palavra 3    --->  todos os 175 bilhões de parâmetros trabalham  --->  saída
    ...
   palavra 100  --->  todos os 175 bilhões de parâmetros trabalham  --->  saída
```

Aqui, seja a palavra um simples "o" ou um termo técnico difícil, o modelo inteiro trabalha nela. Não há como fazer menos esforço para uma palavra fácil.

Portanto, dobrar o tamanho do modelo dobra o custo de cada resposta. O treinamento ficou muito caro, e executar o modelo para milhões de usuários ficou ainda mais caro.

O problema dessa abordagem é que cada aumento de tamanho traz o mesmo aumento no custo de execução. Vamos ver como a próxima abordagem resolve esse problema.

## Etapa 5: Mixture of Experts (MoE)

Aqui entra o **[Mixture of Experts (MoE)](/blog/mixture-of-experts-moe-ia)** para resolver a questão.

**Mixture of Experts é uma arquitetura em que o modelo é dividido em muitas partes menores chamadas especialistas (experts) e, para cada palavra, apenas alguns especialistas são utilizados.**

Vamos decompor o conceito.

**Mixture of Experts = Muitos Especialistas + Um Roteador que escolhe alguns deles**

Imagine que vamos a um grande hospital. O hospital tem um cardiologista, um ortopedista, um dermatologista e um oftalmologista. Quando entramos, a recepcionista ouve o nosso problema e nos encaminha para um ou dois médicos relevantes. Todos os quatro médicos não examinam cada paciente.

- Os médicos são os **especialistas (experts)**.
- A recepcionista é o **roteador (router)**, também chamado de gate.
- Enviar cada paciente apenas a alguns médicos é chamado de **ativação esparsa (sparse activation)**.

### Como o MoE funciona dentro do Transformer

Lembra da Feed-Forward Network dentro de cada bloco do Transformer — a etapa de pensamento após a atenção? Em um modelo MoE, essa única rede feed-forward é substituída por muitas redes feed-forward, os especialistas. Um pequeno roteador fica posicionado à frente deles.

Para cada palavra:

- O roteador analisa a palavra e dá uma pontuação para cada especialista.
- Ele escolhe os poucos especialistas com maior pontuação, geralmente o top 1 ou top 2.
- Apenas esses especialistas processam a palavra.
- Suas saídas são combinadas e passadas adiante.

A parte de atenção continua igual. Apenas a etapa de pensamento se torna uma equipe de especialistas.

Vamos visualizar isso em um diagrama:

```text
             Palavra entra
                   |
                   v
 +--------------------------------------+
 |         Multi-Head Attention         |   igual a antes
 +--------------------------------------+
                   |
                   v
 +--------------------------------------+
 |               Roteador               |   dá uma nota a cada especialista
 +--------------------------------------+
   |    |    |    |    |    |    |    |
  0,4  0,1  0,3  0,0  0,1  0,0  0,1  0,0    pontuações
   |         |
   v         v
 [E1] [E2] [E3] [E4] [E5] [E6] [E7] [E8]    8 especialistas
  on   off  on   off  off  off  off  off    apenas os 2 maiores trabalham
   |         |
   +----+----+
        |
        v
 Combinar as duas saídas e passar adiante
```

Aqui, o roteador deu as maiores pontuações ao Especialista 1 e ao Especialista 3, então apenas esses dois fazem o trabalho para esta palavra. Os outros seis ficam ociosos para esta palavra. Para a próxima palavra, o roteador pode escolher um par diferente.

### Parâmetros totais vs. parâmetros ativos

Esta é a ideia central, então vamos analisá-la com números.

Suponha que começamos com um modelo de cerca de 7 bilhões de parâmetros e, em cada bloco, substituímos sua única Feed-Forward Network (a etapa de pensamento) por 8 Feed-Forward Networks especialistas. Esse é o design básico do Mixtral 8x7B. O nome significa 8 especialistas construídos sobre a arquitetura de um modelo base de 7 bilhões. O modelo não vira 8 x 7 = 56 bilhões, porque a parte de atenção e as outras peças compartilhadas não são duplicadas. Apenas a Feed-Forward Network é copiada 8 vezes. Junto com as partes compartilhadas, o modelo tem cerca de 47 bilhões de parâmetros no total.

**Nota:** Os números aqui estão arredondados para facilitar o entendimento.

Agora, para cada palavra, o roteador escolhe apenas 2 dos 8 especialistas. Assim, o trabalho realizado para cada palavra usa cerca de 13 bilhões de parâmetros.

- **Parâmetros totais**: cerca de 47 bilhões. Este é o conhecimento que o modelo guarda.
- **Parâmetros ativos**: cerca de 13 bilhões. Este é o trabalho feito por palavra.

```text
 Parâmetros totais (o que o modelo sabe):

   [ partes compartilhadas ] [E1] [E2] [E3] [E4] [E5] [E6] [E7] [E8]  = cerca de 47 bi

 Parâmetros ativos (o que trabalha para uma palavra):

   [ partes compartilhadas ] [E1]      [E3]                           = cerca de 13 bi
```

Aqui, todos os 8 especialistas vivem dentro do modelo, mas para qualquer palavra específica, apenas 2 deles acordam junto com as partes compartilhadas.

Isso significa que o modelo tem o conhecimento de um modelo de 47 bilhões, mas um custo de execução próximo ao de um modelo de 13 bilhões. Não é exatamente igual, porque o roteador e as partes compartilhadas também realizam algum trabalho, mas é muito mais barato do que executar todos os 47 bilhões. Essa é a beleza do MoE.

Dessa forma, podemos usar o MoE para resolver o problema do custo sem abrir mão do conhecimento.

Modelos maiores, como o DeepSeek-V3, levam isso muito mais longe. Ele possui cerca de 671 bilhões de parâmetros totais, mas apenas cerca de 37 bilhões ficam ativos para cada palavra.

### O que cada especialista aprende

Mais um detalhe importante: nós não dizemos aos especialistas no que eles devem se especializar. Durante o treinamento, o roteador e os especialistas aprendem juntos. Alguns especialistas acabam lidando com pontuação, outros lidam com números, outros lidam com trechos de código e outros com determinados tipos de palavras. A divisão nem sempre é perfeitamente limpa, mas acontece por conta própria.

### Os problemas do MoE

O MoE não vem de graça. Ele tem seus próprios desafios.

- **Memória**: mesmo que apenas 2 especialistas trabalhem por palavra, todos os 8 precisam estar carregados na memória, porque a próxima palavra pode ir para um par diferente. Portanto, o MoE economiza computação, mas não economiza memória.
- **Balanceamento de carga (Load balancing)**: se o roteador continuar enviando tudo para os mesmos dois especialistas, os demais especialistas nunca aprendem. Por isso, adicionamos uma pequena regra extra durante o treinamento que incentiva o roteador a distribuir o trabalho. Sem isso, o MoE falha.
- **Complexidade de treinamento**: decisões de roteamento tornam o treinamento menos estável e mais difícil de acertar.

Ainda assim, o MoE é o motivo pelo qual conseguimos ter modelos com centenas de bilhões de parâmetros que respondem em um tempo razoável. A maioria dos maiores modelos atuais usa MoE de alguma forma.

Isso foi tudo sobre Mixture of Experts. Ele resolveu o custo da etapa de pensamento. Mas a etapa de atenção tem seu próprio custo, e isso nos traz ao que está acontecendo agora.

Temos um programa completo sobre Mixture of Experts (MoE), técnicas de otimização e escalabilidade e funcionamento interno de LLMs — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Etapa 6: Novas direções

Atualmente, os pesquisadores estão trabalhando em várias direções ao mesmo tempo. Vamos conhecer as mais importantes.

### O problema do contexto longo

O texto que entregamos ao modelo de uma única vez é chamado de **contexto**. Hoje, queremos entregar livros inteiros, conversas longas e grandes bases de código. Isso cria um problema.

A atenção compara cada palavra com todas as outras palavras. Se a entrada tem 1.000 palavras, são 1.000 x 1.000 = 1 milhão de comparações. Se a entrada tem 100.000 palavras, são 10 bilhões de comparações. Dobrar o tamanho da entrada torna essas comparações quatro vezes mais caras.

```text
 4 palavras  ->  4 x 4 = 16 comparações

             O    gato  sentou   no
   O         x     x      x      x
   gato      x     x      x      x
   sentou    x     x      x      x
   no        x     x      x      x

 8 palavras  ->  8 x 8 = 64 comparações  (2 vezes as palavras, 4 vezes o custo)
```

Aqui, cada linha é uma palavra olhando para cada coluna. Adicionar uma palavra acrescenta uma nova linha inteira e uma nova coluna inteira, fazendo com que a grade cresça muito mais rápido do que a entrada.

Além disso, enquanto gera a resposta, o modelo armazena as chaves (keys) e valores (values) de todas as palavras anteriores para não precisar calculá-los novamente. Esse armazenamento é chamado de **[KV Cache](/blog/kv-cache-em-llms)**. Para entradas longas, o KV Cache fica gigantesco e consome muita memória.

Alguns designs surgiram para resolver isso:

- **[Grouped Query Attention (GQA)](https://outcomeschool.com/blog/grouped-query-attention)**: várias cabeças de atenção compartilham as mesmas chaves e valores em vez de cada cabeça ter os seus próprios. Isso reduz drasticamente o KV Cache com pouquíssima perda de qualidade. Usado no LLaMA 3 e em muitos outros modelos.
- **[Multi-Head Latent Attention (MLA)](https://outcomeschool.com/blog/kv-cache-compression)**: comprime as chaves e valores em um formato menor antes de armazená-los e os expande de volta quando necessário. Usado nos modelos DeepSeek.
- **[Sliding Window Attention](https://outcomeschool.com/blog/how-does-sliding-window-attention-work)**: cada palavra olha apenas para uma janela fixa de palavras próximas em vez de tudo. A informação ainda viaja longe ao passar por vários blocos. Usado no Mistral.

Vamos ver cada um deles em um diagrama. Primeiro, o GQA:

```text
 Multi-Head Attention:                 Grouped Query Attention:

   Head 1 -> própria Key + Value         Head 1 --+
   Head 2 -> própria Key + Value         Head 2 --+--> Key + Value compartilhadas (grupo A)
   Head 3 -> própria Key + Value         Head 3 --+
   Head 4 -> própria Key + Value         Head 4 --+

   Head 5 -> própria Key + Value         Head 5 --+
   Head 6 -> própria Key + Value         Head 6 --+--> Key + Value compartilhadas (grupo B)
   Head 7 -> própria Key + Value         Head 7 --+
   Head 8 -> própria Key + Value         Head 8 --+

   8 conjuntos guardados no KV Cache     2 conjuntos guardados no KV Cache
```

Aqui, as cabeças são divididas em grupos, e todas as cabeças de um grupo compartilham um único conjunto de chaves e valores. Com 8 cabeças em 2 grupos, o KV Cache fica quatro vezes menor. Cada cabeça ainda faz sua própria consulta (query), então a qualidade permanece quase a mesma.

Agora, vamos ver o MLA:

```text
 Atenção normal:

   Key + Value (grande)  ------------------------------->  salvo no KV Cache (grande)

 Multi-Head Latent Attention:

   Key + Value (grande)  --> comprimir -->  forma pequena  -->  salvo no KV Cache (pequeno)
                                                 |
                                                 v
                            expandir ao tamanho completo só quando necessário
```

Aqui, em vez de armazenar chaves e valores grandes, o MLA armazena uma versão pequena e comprimida. Quando o modelo precisa deles, ele expande essa forma pequena de volta. Assim, o KV Cache ocupa muito menos espaço e o modelo ainda obtém a informação completa quando olha para trás.

Por fim, vamos ver a Sliding Window Attention:

```text
 Atenção completa:

   p1   p2   p3   p4   p5   p6   p7   p8
    ^    ^    ^    ^    ^    ^    ^    |
    +----+----+----+----+----+----+----+
        p8 olha para todas as 7 palavras anteriores

 Sliding Window Attention (janela = 3):

   p1   p2   p3   p4   p5   p6   p7   p8
                        ^    ^    ^    |
                        +----+----+----+
        p8 olha apenas para as 3 palavras mais próximas

 Como a informação ainda viaja longe:

   Bloco 1:  p5 coleta informações de p2, p3, p4
   Bloco 2:  p8 coleta de p5, p6, p7, e p5 já carrega p2, p3, p4
```

Aqui, no Bloco 1, `p5` já reuniu informações de `p2`, `p3` e `p4`. No Bloco 2, quando `p8` olha para `p5`, ela recebe indiretamente essas informações também. Portanto, mesmo com uma janela pequena, a informação vinda de longe ainda chega, um bloco de cada vez.

Por causa dessas ideias, os modelos passaram de ler cerca de 2.000 tokens de cada vez para ler um milhão de tokens de cada vez.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

### Um novo tipo de memória: State Space Models

Alguns pesquisadores voltaram à ideia de ler uma palavra de cada vez, mas com uma memória muito mais inteligente. Esses modelos são chamados de **State Space Models (Modelos de Espaço de Estados)**, e o mais popular deles é o **Mamba**.

Em palavras simples, o Mamba mantém uma memória contínua como uma RNN, de modo que seu custo cresce em linha reta com o tamanho da entrada, em vez de crescer ao quadrado. Porém, diferentemente da RNN antiga, ele observa cada palavra que chega e decide o que manter e o que descartar da memória. Assim, informações importantes de muito tempo atrás sobrevivem bem melhor do que na RNN antiga.

Veja uma comparação aproximada de como o custo cresce. Os números servem apenas para comparação, não são medições reais:

```text
 Tamanho da entrada:   1.000       2.000       4.000       8.000  palavras

 Custo da Attention:   1 unidade   4 unidades  16 unidades 64 unidades  (ao quadrado)
 Custo do Mamba:       1 unidade   2 unidades  4 unidades  8 unidades   (linha reta)
```

Aqui, cada vez que a entrada dobra, o custo da atenção fica 4 vezes maior, mas o custo do Mamba apenas dobra. Para entradas muito longas, essa diferença se torna imensa.

Hoje também vemos modelos **híbridos** que combinam alguns blocos de atenção com muitos blocos Mamba, a fim de obter a precisão da atenção com a velocidade do Mamba.

### Um único modelo para texto, imagens e áudio

Os primeiros LLMs liam apenas texto. Agora, o mesmo design do Transformer está sendo usado para imagens, áudio e vídeo. Uma imagem é [cortada em pequenos recortes (patches)](https://outcomeschool.com/blog/decoding-vision-transformer-vit), cada recorte é transformado em um token exatamente como uma palavra, e a mesma atenção cuida disso. Áudio e vídeo são tratados de forma semelhante. Esses são os chamados modelos **[multimodais](/blog/ia-multimodal-como-funciona)**.

### Pensar por mais tempo em vez de crescer mais

Durante anos, o caminho para um modelo mais inteligente era construir um modelo maior. Agora existe uma segunda via: deixar o modelo pensar por mais tempo antes de responder.

Os **[Modelos de Raciocínio (Reasoning models)](/blog/large-reasoning-models-lrms)** geram uma longa cadeia de passos de raciocínio antes de entregar a resposta final. Nesses passos, eles frequentemente testam caminhos diferentes e verificam o próprio trabalho. Isso é chamado de escalabilidade em **tempo de inferência (inference time)**. Inferência é simplesmente o nome dado ao momento em que o modelo está respondendo. Isso significa que gastamos mais computação na hora de responder, em vez de gastar apenas no treinamento.

Assim, a história da escalabilidade agora tem duas direções: escalar o treinamento e escalar o pensamento.

## Resumo da evolução

Aqui está toda a jornada em uma única imagem:

```text
 RNN  --->  Attention  --->  Transformer  --->  Scaling  --->  MoE  --->  Novas Direções

 esquece    resolve o        remove a           torna o        reduz o    contexto longo,
 e lenta    esquecimento     RNN lenta          modelo capaz   custo      Mamba, raciocínio
```

Aqui, cada seta representa um problema sendo resolvido. Cada etapa manteve o que funcionava na etapa anterior e corrigiu o maior problema que ela não resolvia.

Vamos resumir toda a jornada em uma tabela para facilitar o entendimento.

| Etapa | Ideia principal | Problema que resolveu | Problema que deixou para trás |
| --- | --- | --- | --- |
| RNN | Ler uma palavra de cada vez com uma única memória | Conseguia ler textos de qualquer tamanho | Esquecia palavras iniciais, lenta para treinar |
| Attention | Olhar para cada palavra anterior com pesos | Esquecimento | Ainda lenta com a RNN por baixo |
| Transformer | Apenas atenção, todas as palavras em paralelo | Treinamento lento | Quão grande fazê-lo |
| Scaling | Mais parâmetros, dados e computação | Qualidade do modelo | O custo cresce junto com o tamanho |
| Mixture of Experts | Usar apenas alguns especialistas por palavra | Custo de execução de modelos grandes | Memória, balanceamento de carga |
| Novas direções | GQA, MLA, Mamba, multimodal, raciocínio | Contexto longo, novos tipos de entrada, respostas mais inteligentes | Ainda em evolução |

Aqui conseguimos ver o padrão com clareza. Cada etapa manteve a parte boa da etapa anterior e resolveu seu maior problema.

- A Attention manteve a ideia de ler texto e resolveu o esquecimento.
- O Transformer manteve a atenção e removeu a parte lenta.
- O Scaling manteve o Transformer e o tornou maior.
- O MoE manteve o tamanho e cortou o custo.
- As ideias mais recentes mantêm tudo isso e vão além, trazendo contextos mais longos, novos tipos de entrada e respostas mais inteligentes.

Agora já entendemos a evolução da arquitetura de LLMs, da atenção à escalabilidade, passando pelo Mixture of Experts e além. Da próxima vez que ouvirmos falar de um novo modelo, podemos fazer uma pergunta simples: qual problema desta linha do tempo ele está tentando resolver?

## Perguntas Frequentes

### Um modelo Mixture of Experts usa menos memória do que um modelo denso?

Não. O MoE economiza computação, mas não memória. Mesmo que apenas alguns especialistas trabalhem para cada palavra, todos os especialistas precisam estar carregados na memória, porque a próxima palavra pode ser enviada para um par diferente. Portanto, o custo de execução por palavra cai, mas o modelo completo ainda precisa caber na memória.

### O Mixtral 8x7B é um modelo de 56 bilhões de parâmetros?

Não. O Mixtral 8x7B tem cerca de 47 bilhões de parâmetros no total, e não 56 bilhões. Apenas a Feed-Forward Network é copiada 8 vezes, enquanto a parte de atenção e as demais partes compartilhadas não são duplicadas. Para cada palavra, apenas 2 dos 8 especialistas são utilizados, o que significa que cerca de 13 bilhões de parâmetros ficam ativos.

### Um modelo maior é sempre melhor do que um menor?

Não. O artigo do Chinchilla descobriu que muitos modelos grandes eram subtreinados, com parâmetros demais e dados de menos. Um modelo menor treinado com muito mais dados pode superar um modelo maior treinado com menos dados. Portanto, para obter o melhor resultado, devemos aumentar os dados junto com os parâmetros.

### Um Transformer escreve a resposta inteira em paralelo?

Não. O Transformer lê a entrada em paralelo, e o treinamento também é feito em paralelo. Porém, enquanto escreve a resposta, o modelo ainda produz uma palavra de cada vez. Cada nova palavra é adicionada de volta à entrada e o modelo faz uma nova previsão até a resposta ficar completa.

### O Mamba é apenas uma RNN?

Não. O Mamba mantém uma memória contínua como uma RNN, fazendo seu custo crescer em linha reta conforme o tamanho da entrada. Mas, diferentemente da RNN antiga, ele observa cada palavra que chega e decide o que guardar e o que descartar. Por isso, informações importantes de muito tempo atrás sobrevivem muito melhor.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/evolution-of-llm-architecture).
