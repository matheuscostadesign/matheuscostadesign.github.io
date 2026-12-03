---
title: "GPU para Deep Learning: como funciona a arquitetura paralela para treinar e rodar IA"
description: "Entenda como a GPU funciona para Deep Learning usando processamento paralelo massivo em multiplicações de matrizes para treinar e rodar modelos de IA rápido."
slug: como-gpu-funciona-deep-learning
author: Matheus Costa
categories: "System Design de IA"
image: /assets/images/posts/2026/12/fde/how-does-a-gpu-work-for-deep-learning.webp
imageCaption: "Arquitetura paralela de uma GPU aplicada ao treinamento e inferência de modelos de Deep Learning e IA"
comments: true
---

Uma GPU funciona para Deep Learning executando um número gigantesco de cálculos simples ao mesmo tempo. Deep Learning é, em sua maior parte, multiplicação de matrizes, que pode ser dividida em muitos pequenos cálculos paralelos — e é por isso que a GPU torna tudo muito rápido.

Neste artigo, vamos aprender como uma GPU funciona para Deep Learning. Também veremos por que a GPU é perfeita para essa tarefa, como ela consegue fazer tanta matemática ao mesmo tempo e por que empresas como a NVIDIA impulsionam praticamente toda a IA moderna.

Vamos cobrir os seguintes tópicos:

- O que é uma GPU?
- Por que a GPU é perfeita para Deep Learning?
- CPU vs GPU
- O professor de matemática e os milhares de alunos
- Por que Deep Learning é majoritariamente multiplicação de matrizes
- Trabalho serial vs trabalho paralelo
- Memória da GPU (VRAM) e largura de banda de memória
- Por que o modelo precisa caber na VRAM
- Tensor Cores e menor precisão (FP16, BF16, INT8)
- CUDA e a pilha de software (cuDNN)
- Treinamento vs inferência em GPUs
- Múltiplas GPUs trabalhando juntas
- Por que as GPUs da NVIDIA dominam a IA moderna

## O que é uma GPU?

Uma **GPU** é um chip especial dentro de um computador que é extremamente eficiente em executar um número gigantesco de cálculos simples ao mesmo tempo.

GPU significa **Graphics Processing Unit** (Unidade de Processamento Gráfico). Como o próprio nome indica, ela foi criada originalmente para desenhar gráficos, como as imagens em videogames.

Vamos pensar por que gráficos precisam de tantos cálculos. Uma tela é formada por pontos minúsculos chamados pixels. Uma tela comum possui milhões desses pixels. Para desenhar um jogo, o computador precisa decidir a cor de cada um desses milhões de pixels, muitas vezes por segundo.

Isso representa uma quantidade imensa de trabalho. Mas aqui está a parte interessante: cada pixel pode ser calculado por conta própria, sem esperar pelos outros. Eles são independentes.

Por isso, engenheiros construíram um chip capaz de fazer milhões de pequenos cálculos independentes ao mesmo tempo. Esse chip é a GPU.

Mais tarde, as pessoas perceberam algo importante. O Deep Learning precisa exatamente do mesmo tipo de trabalho. Ele também exige milhões de cálculos pequenos e independentes executados simultaneamente. Assim, a GPU, que havia sido criada para jogos, tornou-se o coração da IA moderna.

## Por que a GPU é perfeita para Deep Learning?

Antes de aprofundarmos, vamos relembrar rapidamente o que é Deep Learning.

**Deep Learning** é uma forma de ensinar um computador a aprender padrões a partir de dados usando algo chamado **[rede neural](/blog/redes-neurais-o-que-sao-como-funcionam)**.

Em palavras simples, uma rede neural é uma grande coleção de números, chamados **pesos** (weights), que são ajustados repetidamente até que o computador comece a fornecer respostas corretas.

Agora, a pergunta importante é: o que uma rede neural realmente faz com esses números?

A resposta é simples. Ela faz muita multiplicação e soma. Esse é o trabalho principal, repetido milhões e milhões de vezes.

Uma CPU também consegue fazer esse trabalho, mas faz de forma lenta porque executa apenas alguns cálculos por vez. Uma GPU consegue executar milhares desses cálculos ao mesmo tempo.

É aqui que a GPU entra em cena para salvar o dia. Ela foi construída exatamente para o tipo de trabalho que o Deep Learning exige.

Para entender isso com clareza, precisamos primeiro compreender a diferença entre uma CPU e uma GPU.

## CPU vs GPU

Uma **CPU** é o cérebro principal de um computador. CPU significa **Central Processing Unit** (Unidade Central de Processamento).

Uma CPU possui um número pequeno de **núcleos** (cores) muito poderosos. Um núcleo é a parte que realmente executa o cálculo. Uma CPU comum de notebook tem algo como 4, 8 ou 16 núcleos.

Cada núcleo de CPU é muito inteligente e muito rápido. Ele consegue lidar com tarefas complexas, tomar decisões e alternar rapidamente entre muitos trabalhos diferentes. É por isso que a CPU executa o nosso sistema operacional, nossos aplicativos e quase tudo no computador.

Uma **GPU** é diferente. Uma GPU possui milhares de núcleos menores e mais simples.

Cada núcleo de GPU não é tão inteligente quanto um núcleo de CPU. Ele não é bom em tomadas de decisão complexas. Mas é excelente em fazer uma coisa simples: multiplicar e somar números. E, como existem milhares deles, eles conseguem fazer milhares desses trabalhos simples todos ao mesmo tempo.

Vamos organizar a diferença entre uma CPU e uma GPU em uma tabela para facilitar o entendimento.

| Ponto | CPU | GPU |
| --- | --- | --- |
| Número de núcleos | Poucos (4 a 64) | Milhares |
| Poder de cada núcleo | Muito poderoso e inteligente | Mais simples |
| Melhor em | Tarefas complexas, decisões, rodar apps | Muitos cálculos simples simultâneos |
| Estilo de trabalho | Poucas coisas, muito rápido | Um número gigantesco de coisas, juntas |

Portanto, a CPU é construída para poucos trabalhos difíceis feitos rapidamente. A GPU é construída para um número massivo de trabalhos fáceis feitos em conjunto.

Podemos visualizar os dois chips lado a lado conforme abaixo:

```text
        CPU                              GPU
+-------------------+      +-------------------------------+
|  +-----+ +-----+  |      | [] [] [] [] [] [] [] [] [] [] |
|  |Core | |Core |  |      | [] [] [] [] [] [] [] [] [] [] |
|  +-----+ +-----+  |      | [] [] [] [] [] [] [] [] [] [] |
|  +-----+ +-----+  |      | [] [] [] [] [] [] [] [] [] [] |
|  |Core | |Core |  |      | [] [] [] [] [] [] [] [] [] [] |
|  +-----+ +-----+  |      | [] [] [] [] [] [] [] [] [] [] |
+-------------------+      +-------------------------------+
  Poucos núcleos             Milhares de núcleos pequenos
     grandes
```

Aqui podemos ver que a CPU tem poucos núcleos grandes e poderosos, enquanto a GPU tem milhares de núcleos pequenos e simples agrupados juntos. Os núcleos grandes da CPU são ótimos para poucos trabalhos difíceis, e os muitos núcleos pequenos da GPU são ótimos para uma quantidade enorme de trabalhos fáceis feitos ao mesmo tempo.

Agora, a melhor maneira de entender isso é por meio de um exemplo.

## O professor de matemática e os milhares de alunos

Digamos que temos uma folha gigante com um milhão de contas simples. Cada conta é algo como `3 x 4` ou `7 + 2`. Nada difícil. Apenas um milhão delas.

**Abordagem 1: Um professor de matemática.**

Imagine um professor de matemática brilhante. Esse professor é extremamente inteligente e muito rápido. Ele se senta e começa a resolver as contas uma após a outra.

O professor é rápido, mas existe apenas um professor. Portanto, mesmo em alta velocidade, resolver um milhão de contas uma por uma leva muito tempo.

Esse professor é como um **núcleo de CPU**. Muito poderoso, mas resolve as contas em fila, uma depois da outra.

**O problema dessa abordagem é que um único trabalhador, por mais rápido que seja, ainda faz as contas uma de cada vez. Vamos ver como a próxima abordagem resolve esse problema.**

**Abordagem 2: Milhares de alunos.**

Agora imagine um grande salão com milhares de estudantes. Cada aluno não é tão rápido nem tão genial quanto o professor. Mas cada aluno consegue facilmente resolver uma conta simples como `3 x 4`.

Entregamos uma conta para cada aluno. Todos resolvem sua conta no mesmo instante. De uma só vez, milhares de contas são resolvidas juntas.

Isso é como uma **GPU**. Milhares de trabalhadores simples, todos resolvendo contas simples ao mesmo tempo.

Para um único problema difícil, o professor vence. Mas, para um milhão de contas simples, os milhares de alunos terminam muito mais rápido, porque trabalham todos juntos.

Essa é toda a ideia. O Deep Learning é exatamente o segundo tipo de problema. É uma pilha gigante de contas pequenas e simples. Por isso, a GPU, com seus milhares de pequenos trabalhadores, é a ferramenta perfeita.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para funções como:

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School foi estruturado para levar você até lá.

Mas por que o Deep Learning é uma pilha gigante de contas simples? Vamos entender isso agora.

## Por que Deep Learning é majoritariamente multiplicação de matrizes

Essa é a ideia mais importante de todo este artigo, então vamos devagar.

Dentro de uma rede neural, os números não são armazenados como uma única lista longa. Eles são organizados em grades de números. Uma grade de números é chamada de **matriz**.

Em palavras simples, uma **matriz** é apenas um conjunto de números organizados em linhas e colunas, como uma tabela.

Por exemplo, uma matriz pequena se parece com isto:

```text
[ 1  2 ]
[ 3  4 ]
```

Uma rede neural recebe os dados de entrada como uma matriz e possui seus próprios pesos armazenados como outra matriz. Para produzir uma resposta, ela combina essas duas matrizes usando uma operação chamada [**multiplicação de matrizes**](https://outcomeschool.com/blog/matrix-multiplication-in-neural-networks).

Não precisamos de toda a matemática formal. Precisamos apenas entender o que a multiplicação de matrizes realmente é na essência.

**A multiplicação de matrizes é apenas um número imenso de passos de "multiplicar e somar".**

Para obter um único número no resultado, multiplicamos alguns números entre si e depois somamos tudo. Essa pequena ação única é chamada de **multiply-add** (multiplicação-soma). Em seguida, repetimos isso para cada posição do resultado.

Vamos ver um exemplo minúsculo para que isso fique concreto.

Suponha que multiplicamos estas duas matrizes:

```text
[ 1  2 ]     [ 5  6 ]
[ 3  4 ]  x  [ 7  8 ]
```

Para obter o número superior esquerdo do resultado, pegamos a primeira linha `[1, 2]` e a primeira coluna `[5, 7]`, e então fazemos:

```text
(1 x 5) + (2 x 7) = 5 + 14 = 19
```

Essa é uma cadeia de multiplicação-soma para uma posição. Depois repetimos a mesma ideia para as outras três posições até preencher o resultado.

Agora, aqui está o ponto-chave: cada posição do resultado é calculada por conta própria. O número superior esquerdo não precisa do número superior direito. Eles são **independentes**.

Em uma rede neural real, essas matrizes não são 2 por 2. Elas têm milhares de linhas e milhares de colunas. Portanto, uma única multiplicação de matrizes pode envolver **milhões de operações de multiplicação-soma**, e todas elas são independentes.

Milhões de pequenas operações independentes de multiplicação-soma. Essa é exatamente a folha com um milhão de contas simples do nosso exemplo. E já sabemos quem é melhor nesse tipo de trabalho: a GPU, com seus milhares de núcleos trabalhando todos juntos.

É por isso que sempre repetimos: **Deep Learning é majoritariamente multiplicação de matrizes, e multiplicação de matrizes consiste em milhões de pequenas contas independentes feitas ao mesmo tempo.**

Para aprender como redes neurais transformam dados nessas multiplicações de matrizes — e até construir uma Rede Neural do zero — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Trabalho serial vs trabalho paralelo

Agora, vamos colocar dois termos importantes lado a lado com clareza.

**Serial** significa fazer as coisas uma após a outra, em fila. Primeiro termina uma, depois começa a próxima.

**Paralelo** significa fazer muitas coisas ao mesmo tempo, juntas.

Uma CPU trabalha majoritariamente de forma serial para esse tipo de matemática. Ela é como o professor solitário. Ela faz a multiplicação-soma número um, depois a número dois, depois a número três. Mesmo que cada passo seja rápido, fazer milhões deles em fila leva tempo.

Uma GPU trabalha de forma paralela. Ela é como os milhares de alunos. Ela distribui milhares de operações de multiplicação-soma para seus milhares de núcleos, e todas terminam juntas.

Aqui está uma imagem simples da diferença:

```text
CPU (serial):
  soma 1 -> soma 2 -> soma 3 -> soma 4 -> ... -> soma 1.000.000

GPU (paralelo):
  soma 1 ---|
  soma 2 ---|
  soma 3 ---|---> todas feitas juntas, em lotes
  soma 4 ---|
  ...    ---|
```

Como as operações de multiplicação-soma na multiplicação de matrizes são independentes, elas se encaixam perfeitamente no trabalho paralelo. Nada precisa esperar por nada.

Assim, a GPU termina a mesma montanha de cálculos muito mais rápido do que a CPU. Essa velocidade é exatamente o que o Deep Learning precisa, porque treinar um modelo significa repetir essa matemática bilhões de vezes.

É assim que a GPU transforma dias de trabalho em horas, e horas em minutos.

Agora, vamos voltar ao tema.

## Memória da GPU (VRAM) e largura de banda de memória

Fazer os cálculos rapidamente é apenas metade da história. A GPU também precisa manter todos esses números bem próximos dela para conseguir trabalhar sem ficar esperando.

Para isso, uma GPU possui sua própria memória especial chamada **VRAM**, sigla para **Video Random Access Memory** (Memória de Acesso Aleatório de Vídeo).

De forma simples, a VRAM é o espaço de trabalho pessoal da GPU. É onde a GPU mantém os números com os quais está trabalhando no momento, como os pesos do modelo e os dados que estão sendo processados.

Pense nela como uma mesa de trabalho. Quanto maior a mesa, mais papéis conseguimos espalhar e trabalhar ao mesmo tempo. A VRAM é essa mesa para a GPU.

Agora existe mais um conceito importante: **largura de banda de memória** (memory bandwidth).

**Largura de banda de memória** é a velocidade com que a GPU consegue mover números entre a sua memória e os seus núcleos.

Digamos que temos uma mesa cheia de papéis, mas uma porta muito estreita para levar e trazer papéis. Mesmo com uma mesa grande, o trabalho desacelera porque os papéis não conseguem passar rápido. Uma porta larga significa que os papéis se movem depressa. A largura de banda de memória é a largura dessa porta.

GPUs são construídas com largura de banda de memória altíssima. Isso significa que os milhares de núcleos nunca ficam ociosos esperando pelos números. Os números continuam fluindo rapidamente, e os núcleos continuam trabalhando.

Podemos visualizar como os números fluem dentro da GPU conforme abaixo:

```text
+-----------------------------------+
|   VRAM (a mesa grande)            |
|   pesos + dados ficam aqui        |
+-----------------------------------+
                  |
                  |  largura de banda de memória
                  |  (quão larga é a porta)
                  v
+-----------------------------------+
|   Milhares de núcleos da GPU      |
|   fazem a matemática multiply-add |
+-----------------------------------+
```

Aqui podemos ver que os números ficam na VRAM — a grande mesa da GPU — e depois viajam até os milhares de núcleos através da largura de banda de memória, a porta. Uma porta mais larga significa que os núcleos são alimentados mais rápido e nunca esperam, fazendo com que os cálculos continuem fluindo sem pausa.

Portanto, duas coisas importam em uma GPU: quantos cálculos ela consegue fazer e quão rápido ela consegue alimentar esses cálculos com números. Uma boa GPU é forte nos dois aspectos.

## Por que o modelo precisa caber na VRAM

Isso nos leva a um ponto muito prático com o qual todo mundo que trabalha com IA se depara.

**Para treinar ou rodar um modelo em uma GPU, o modelo e seus dados precisam caber dentro da VRAM.**

Lembre-se: a VRAM é a mesa da GPU. Se o modelo for grande demais para a mesa, simplesmente não conseguimos espalhá-lo ali para trabalhar nele.

Vamos entender o tamanho com uma ideia simples. Cada peso em uma rede neural é um número, e cada número ocupa espaço na memória. Um modelo grande tem bilhões de pesos. Bilhões de números ocupam muito espaço.

Por exemplo, um modelo com bilhões de pesos pode precisar de [muitos gigabytes de VRAM apenas para armazenar os pesos](/blog/memoria-de-gpu-em-llms-vram). Durante o treinamento, ele precisa de ainda mais espaço para guardar números intermediários de trabalho.

É por isso que ouvimos falar de GPUs com grande capacidade de VRAM, como 24 GB, 40 GB ou 80 GB. Quanto maior o modelo, mais VRAM precisamos.

**Nota:** Esse também é o motivo pelo qual modelos muito grandes são divididos entre várias GPUs. A mesa de uma única GPU não é grande o suficiente, então várias GPUs dividem a carga. Falaremos sobre múltiplas GPUs um pouco mais adiante.

Portanto, ao escolher uma GPU para Deep Learning, não olhamos apenas para a velocidade dela. Também olhamos para quanta VRAM ela possui, porque isso decide o tamanho do modelo que conseguimos executar.

## Tensor Cores e menor precisão (FP16, BF16, INT8)

Agora sabemos que a GPU possui milhares de núcleos normais realizando operações de multiplicação-soma. Mas os fabricantes de GPU adicionaram algo ainda melhor para Deep Learning.

Essas unidades especiais são chamadas de **Tensor Cores**.

Um **Tensor Core** é uma unidade especial dentro da GPU construída para fazer multiplicação de matrizes ainda mais rápido do que um núcleo comum.

Em palavras simples, um núcleo normal faz algumas operações de multiplicação-soma por vez. Um Tensor Core foi projetado para processar um bloco pequeno inteiro de matemática matricial de uma só tacada. Como o Deep Learning é majoritariamente matemática de matrizes, os Tensor Cores entregam um salto enorme de velocidade.

Para ir ainda mais rápido, os Tensor Cores usam algo chamado **menor precisão** (lower precision). Vamos entender o que isso significa.

Um número em um computador pode ser armazenado com mais detalhes ou menos detalhes.

- **FP32** significa um número armazenado com 32 bits de detalhe. Essa é alta precisão, muito exata, mas ocupa mais espaço e tempo.
- **FP16** e **BF16** significam um número armazenado com 16 bits de detalhe. Essa é menor precisão, um pouco menos exata, mas ocupa metade do espaço e é mais rápida de computar.
- **INT8** significa um número armazenado como um número inteiro pequeno usando apenas 8 bits. Essa é uma precisão ainda menor, ainda mais compacta e ainda mais rápida.

Aqui, FP significa **floating point** (ponto flutuante), que é simplesmente um número que pode ter parte decimal, como `3.14`. BF significa **brain floating point**, um formato criado especialmente para Deep Learning. INT significa **integer** (inteiro), ou seja, um número sem casas decimais.

Agora, a pergunta natural é: se a menor precisão é menos exata, por que usá-la?

A resposta é que o Deep Learning nem sempre precisa de precisão perfeita. Uma rede neural está fazendo reconhecimento aproximado de padrões, não contabilidade bancária exata. Um arredondamento minúsculo aqui e ali geralmente não altera a resposta final de forma significativa.

Assim, ao usar FP16 ou BF16, a GPU faz os cálculos aproximadamente duas vezes mais rápido e usa metade da memória, quase sem perda na qualidade do modelo. Essa é uma troca excelente, e é por isso que [menor precisão é tão usada em Deep Learning](https://outcomeschool.com/blog/mixed-precision-training).

INT8 é frequentemente usado em **inferência**, que significa usar um modelo depois de treinado, para fazê-lo rodar ainda mais rápido e leve. Explicaremos inferência claramente na próxima seção.

Converter deliberadamente os números de um modelo treinado para essa precisão menor é chamado de **quantização** (quantization). Temos um artigo detalhado sobre [como funciona a Quantização de Modelos](/blog/quantizacao-de-modelos-llms) que explica como fazemos isso sem perder muita acurácia.

Portanto, Tensor Cores somados a menor precisão são um grande motivo pelo qual as GPUs modernas são tão rápidas em Deep Learning.

Se você quiser se aprofundar em Quantization, Model Compression e nas otimizações que tornam modelos menores e mais rápidos, o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School cobre esses temas de ponta a ponta.

## CUDA e a pilha de software (cuDNN)

Até agora falamos sobre o hardware da GPU. Mas hardware sozinho não basta. Precisamos de software para dizer à GPU o que fazer. É aqui que o **[CUDA](/blog/como-funcionam-cuda-kernels)** entra em cena.

**CUDA** é a plataforma de software da NVIDIA que permite aos programadores executarem seu código na GPU.

A ideia simples é esta: o código normal é escrito para a CPU. O CUDA é a ponte que permite a um programa enviar seus cálculos pesados para a GPU.

Em cima do CUDA, a NVIDIA construiu outra biblioteca chamada **cuDNN**, sigla para **CUDA Deep Neural Network library**.

O cuDNN é uma caixa de ferramentas pronta com operações de Deep Learning altamente otimizadas, como multiplicação de matrizes e os blocos básicos de redes neurais. Os engenheiros da NVIDIA investiram um esforço enorme para fazer essas operações rodarem o mais rápido possível na GPU.

Agora vem a parte que facilita a nossa vida. A maioria das pessoas nunca escreve CUDA ou cuDNN diretamente. Nós usamos frameworks de Deep Learning como **[PyTorch](https://outcomeschool.com/blog/how-does-pytorch-work)** ou **[TensorFlow](https://outcomeschool.com/blog/how-does-the-machine-learning-library-tensorflow-work)**.

Esses frameworks ficam acima do cuDNN, que fica acima do CUDA, que fica acima da GPU.

Vamos visualizar a pilha completa de forma simples:

```text
Nosso código Python (PyTorch / TensorFlow)
            |
          cuDNN   (operações rápidas de Deep Learning)
            |
          CUDA    (ponte para a GPU)
            |
          GPU     (o hardware que executa a matemática)
```

Assim, quando escrevemos poucas linhas simples em PyTorch, todas essas camadas trabalham juntas para rodar nossos cálculos nos milhares de núcleos da GPU.

Por exemplo, no PyTorch movemos nosso trabalho para a GPU com uma linha curta conforme abaixo:

```python
import torch

x = torch.randn(1000, 1000).to("cuda")
y = torch.randn(1000, 1000).to("cuda")

result = x @ y
```

Aqui podemos ver que `.to("cuda")` move nossos números para a GPU. Depois disso, a multiplicação `x @ y` roda na GPU usando todos aqueles núcleos e Tensor Cores. Escrevemos código simples, e o CUDA e o cuDNN fizeram o trabalho pesado por baixo dos panos.

A NVIDIA ainda constrói mais uma camada sobre essa pilha, pensada exclusivamente para rodar um grande modelo de linguagem (LLM) já pronto o mais rápido que o hardware permite. Temos um artigo detalhado sobre [como funciona o TensorRT-LLM](/blog/como-funciona-tensorrt-llm) que mostra isso passo a passo.

É assim que a pilha de software nos permite aproveitar todo o poder da GPU sem precisar escrever código de baixo nível.

## Treinamento vs inferência em GPUs

Já usamos as palavras treinamento e inferência. Agora vamos entender ambas claramente, porque a GPU é utilizada nas duas fases, mas de maneiras diferentes.

**Treinamento** é a fase em que o modelo aprende. Mostramos muitos dados ao modelo, ele faz palpites, medimos o quanto ele errou e então ele ajusta seus pesos para se sair melhor na próxima vez. Esse ciclo se repete continuamente sobre volumes gigantescos de dados.

O treinamento é extremamente pesado. Ele executa a matemática de matrizes para frente (forward) para gerar um palpite e, em seguida, executa ainda mais matemática para trás (backward) para atualizar os pesos. Por isso, o treinamento exige muito poder de GPU e muita VRAM. Essa é a parte mais cara na construção de um modelo de IA.

**Inferência** é a fase em que usamos o modelo já treinado para obter respostas. Por exemplo, quando digitamos uma pergunta em um chatbot e ele responde, isso é inferência.

A inferência é mais leve do que o treinamento. Ela faz apenas o cálculo para frente (forward) para produzir uma resposta. Não faz a atualização para trás (backward), porque o modelo já está treinado.

Vamos resumir a diferença entre treinamento e inferência em uma tabela para facilitar a compreensão.

| Ponto | Treinamento | Inferência |
| --- | --- | --- |
| Objetivo | Ensinar o modelo | Usar o modelo treinado |
| Matemática envolvida | Forward e backward | Apenas forward |
| Poder de GPU necessário | Muito alto | Menor |
| Quando acontece | Uma vez, durante a construção | Toda vez que um usuário pergunta |

Precisões menores como INT8 são frequentemente usadas na inferência, porque queremos que as respostas saiam rápidas e baratas depois que o modelo já foi treinado.

Assim, a GPU nos ajuda tanto a construir o modelo quanto a [servi-lo aos usuários em produção](/blog/model-serving-ia-em-producao).

Para dominar treinamento de modelos, Fine-tuning e Engenharia de Inferência de LLMs do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Múltiplas GPUs trabalhando juntas

Às vezes, uma única GPU simplesmente não é suficiente. O modelo pode ser grande demais para caber na VRAM de uma GPU, ou o treinamento pode ser tão pesado que uma GPU levaria tempo demais.

É aí que surge a ideia de usar [**múltiplas GPUs trabalhando juntas**](https://outcomeschool.com/blog/distributed-training).

Existem duas formas principais de fazer isso. Vamos entender ambas em palavras simples.

**Paralelismo de dados (Data parallelism).** Colocamos uma cópia completa do modelo em cada GPU. Depois dividimos os dados de treinamento em pedaços e entregamos um pedaço diferente para cada GPU. Cada GPU treina no seu pedaço ao mesmo tempo e, em seguida, elas compartilham o que aprenderam e se mantêm sincronizadas. Isso acelera o treinamento porque várias GPUs aprendem juntas.

**Paralelismo de modelo (Model parallelism).** Quando o modelo é grande demais para caber em uma GPU, cortamos o próprio modelo em partes e colocamos partes diferentes em GPUs diferentes. Cada GPU mantém e executa apenas a sua parte, passando os resultados de uma para outra. Isso nos permite rodar um modelo muito maior do que a VRAM de qualquer GPU individual.

Para que as GPUs trabalhem bem juntas, elas precisam se comunicar em altíssima velocidade. A NVIDIA criou uma conexão de alta velocidade chamada **NVLink** para isso, permitindo que as GPUs troquem números entre si rapidamente sem causar gargalos.

Aqui está uma visualização simples do paralelismo de dados:

```text
       Dados de treinamento divididos em partes
        /                 |                 \
     GPU 1              GPU 2              GPU 3
 (modelo completo)  (modelo completo)  (modelo completo)
        \                 |                 /
           compartilham e ficam sincronizadas
```

Portanto, combinando muitas GPUs, conseguimos treinar modelos enormes que uma única GPU jamais conseguiria suportar sozinha.

**Fique atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos de IA e Machine Learning diretamente na sua caixa de entrada.

## Por que as GPUs da NVIDIA dominam a IA moderna

Agora vamos conectar tudo e responder a uma pergunta que muita gente faz: por que NVIDIA é o nome que ouvimos por trás de quase toda a IA moderna?

Existem alguns motivos claros.

Primeiro, as GPUs da NVIDIA têm o hardware certo: milhares de núcleos, Tensor Cores especiais, grande quantidade de VRAM, altíssima largura de banda de memória e conexões NVLink rápidas entre GPUs. Tudo isso é exatamente o que o Deep Learning exige.

Segundo — e igualmente importante —, a NVIDIA também construiu o software. CUDA e cuDNN existem há muitos anos e são amplamente confiáveis. Os frameworks mais populares, PyTorch e TensorFlow, foram construídos para funcionar de maneira fluida sobre eles. Assim, quando um pesquisador escreve código, ele simplesmente funciona nas GPUs da NVIDIA.

Essa combinação de hardware forte e software maduro explica por que a NVIDIA se tornou a escolha padrão.

A NVIDIA não é a única empresa construindo chips para esse fim. O Google construiu seu próprio acelerador, a TPU, para o mesmo trabalho. Temos um artigo detalhado sobre [como funciona uma Google TPU](/blog/como-funciona-google-tpu) que explica essa arquitetura passo a passo. Outras empresas foram um passo além e construíram um chip focado exclusivamente em rodar modelos de linguagem já treinados, e temos um artigo detalhado sobre [como funciona uma LPU](/blog/como-funciona-lpu-inferencia) que explora esse design em profundidade.

É por isso que **Large Language Models (LLMs)** — o tipo de IA por trás de chatbots e assistentes de escrita — são treinados em clusters gigantescos de GPUs NVIDIA. Esses modelos têm bilhões de pesos e exigem bilhões de multiplicações de matrizes. Treiná-los pode levar milhares de GPUs rodando juntas por semanas.

Vamos recapitular toda a jornada de uma vez: Deep Learning é majoritariamente multiplicação de matrizes. Multiplicação de matrizes são milhões de pequenas operações independentes de multiplicação-soma. Uma GPU tem milhares de núcleos que executam essas operações em paralelo, Tensor Cores que as fazem ainda mais rápido em menor precisão e uma VRAM veloz para alimentá-los. CUDA e cuDNN permitem que nosso código simples use todo esse poder. E quando uma GPU não basta, muitas GPUs se unem para treinar os maiores modelos do mundo.

É assim que uma GPU funciona para Deep Learning.

## Perguntas Frequentes

### Podemos treinar um modelo de Deep Learning em uma CPU em vez de uma GPU?

Sim, mas é lento. Uma CPU também consegue fazer o trabalho de multiplicação e soma, mas executa apenas alguns cálculos por vez, majoritariamente de forma serial. Uma GPU possui milhares de núcleos que executam esses cálculos independentes em paralelo, motivo pelo qual ela transforma dias de trabalho em horas no Deep Learning.

### Usar FP16 ou BF16 prejudica a qualidade do modelo?

Normalmente, quase nada. Uma rede neural realiza reconhecimento aproximado de padrões, então um arredondamento minúsculo aqui e ali geralmente não muda a resposta final de maneira relevante. Com FP16 ou BF16, a GPU faz os cálculos cerca de duas vezes mais rápido e usa metade da memória, o que é uma troca excelente.

### Precisamos escrever código CUDA para usar uma GPU em Deep Learning?

Não. A maioria das pessoas nunca escreve CUDA ou cuDNN diretamente. Usamos frameworks como PyTorch ou TensorFlow, que ficam sobre o cuDNN e o CUDA. No PyTorch, podemos mover nossos números para a GPU com `.to("cuda")`, e os cálculos passam a rodar nos núcleos da GPU e nos Tensor Cores.

### O que acontece se um modelo for grande demais para a VRAM de uma GPU?

Não conseguimos rodá-lo nessa única GPU, então o dividimos entre múltiplas GPUs. Isso se chama paralelismo de modelo (model parallelism), onde diferentes partes do modelo ficam em GPUs diferentes e trocam resultados entre si. A NVIDIA criou o NVLink para que essas GPUs consigam passar números entre si rapidamente.

### A inferência precisa de tanto poder de GPU quanto o treinamento?

Não. O treinamento executa a matemática de matrizes para frente (forward) e depois ainda mais matemática para trás (backward) para atualizar os pesos, exigindo muito poder de GPU e VRAM. A inferência executa apenas o cálculo para frente, sendo mais leve. Precisões menores como INT8 são frequentemente usadas na inferência para gerar respostas rápidas e baratas.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-a-gpu-work-for-deep-learning).
