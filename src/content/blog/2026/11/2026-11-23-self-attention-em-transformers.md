---
title: "Self-Attention em Transformers: o que é e como funciona a autoatenção"
description: "Self-Attention permite que cada palavra de uma frase analise todas as outras para entender o contexto, sendo a base de modelos como BERT e GPT."
slug: self-attention-em-transformers
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/self-attention-in-transformers.webp
imageCaption: "Representação do mecanismo de Self-Attention com vetores Query, Key e Value calculando pesos de atenção entre tokens."
comments: true
---

Self-Attention (autoatenção) é o mecanismo que permite que cada palavra de uma frase olhe para todas as outras palavras da mesma frase para compreender o seu significado. Ele é o coração dos Large Language Models modernos, como BERT e GPT.

Neste artigo, vamos aprender o que é Self-Attention em Transformers. Também veremos por que precisamos dela, o que são Query, Key e Value, como ela funciona passo a passo com um exemplo simples e por que entrega resultados tão impressionantes.

Vamos abordar os seguintes tópicos:

- O que é Self-Attention?
- Por que precisamos de Self-Attention?
- Vetores Query, Key e Value
- Funcionamento passo a passo da Self-Attention
- Um exemplo prático passo a passo
- Por que a Self-Attention funciona tão bem
- Multi-Head Self-Attention
- Onde a Self-Attention é utilizada

## O que é Self-Attention?

**Self-Attention é um mecanismo que permite que cada token de uma sequência observe todos os outros tokens da mesma sequência — incluindo a si mesmo — para compreender o contexto.**

Em palavras simples, **Self-Attention = Self (si mesmo) + Attention (atenção)**. A palavra "Attention" indica que cada token decide o quanto deve focar nos outros tokens.

Assim, cada palavra em uma frase olha para todas as outras palavras da mesma frase e descobre quais delas são mais importantes para definir o seu significado.

## Por que precisamos de Self-Attention?

A melhor forma de entender esse conceito é por meio de um exemplo.

Considere a frase:

> The animal did not cross the street because it was too tired.
> ("O animal não atravessou a rua porque ele estava cansado demais.")

Agora, a pergunta é: a que se refere a palavra `it`?

Como humanos, sabemos imediatamente que `it` se refere a `the animal` (o animal), pois o animal estava cansado demais para atravessar.

Agora, leia mais uma frase:

> The animal did not cross the street because it was too wide.
> ("O animal não atravessou a rua porque ela era larga demais.")

Mesma estrutura. Mesma palavra `it`. Mas agora, a que `it` se refere?

Aqui, `it` se refere a `the street` (a rua), porque a rua era larga demais.

Mudamos apenas uma palavra — de `tired` (cansado) para `wide` (larga) — e o significado de `it` mudou completamente.

Como o nosso cérebro descobriu isso? Ele analisou as palavras ao redor para entender o significado de `it`. A palavra `tired` puxou nossa atenção para `the animal`. Já a palavra `wide` puxou nossa atenção para `the street`.

É exatamente isso que acontece dentro de um [Large Language Model](/blog/como-funciona-llm-large-language-model). Cada palavra observa todas as outras palavras da mesma frase para entender seu significado. O modelo dá mais atenção às palavras que importam e menos atenção às palavras que não importam. Esse mecanismo é chamado de **Attention** (atenção).

Repare agora que cada palavra está olhando para outras palavras dentro da MESMA frase. A frase está prestando atenção em si mesma. É por isso que chamamos esse processo de **Self-Attention** (autoatenção).

Na primeira frase, `it` dedica forte atenção a `animal`. Na segunda frase, `it` dedica forte atenção a `street`. É assim que o modelo captura o verdadeiro significado de `it` nos dois casos.

Sem Self-Attention, a palavra `it` seria apenas um token genérico sem significado real. E a Self-Attention é a ideia central por trás de todo Large Language Model moderno.

## Vetores Query, Key e Value

Para cada token, a Self-Attention precisa responder a duas perguntas:

- Quais outros tokens desta frase são importantes para mim?
- Quanto foco devo dedicar a cada um deles?

Para responder a essas perguntas, criamos três vetores para cada token de entrada:

- **Query (Q):** o que este token está procurando.
- **Key (K):** o que este token oferece aos demais.
- **Value (V):** a informação real que este token carrega.

A palavra "Self" em Self-Attention vem de um fato muito importante:

> Query, Key e Value vêm todos da MESMA sequência de entrada.

É isso que caracteriza a "Self" Attention. A mesma sequência cria as perguntas (Queries), a mesma sequência cria as chaves (Keys) para combinar com essas perguntas e a mesma sequência fornece os valores (Values). A sequência está atendendo a si mesma.

Em termos simples, se nossa frase de entrada for `"The animal did not cross the street"`, então Q, K e V são todos derivados da própria frase `"The animal did not cross the street"`.

Temos um artigo detalhado sobre a [matemática por trás da Atenção — Q, K e V](https://outcomeschool.com/blog/math-behind-attention-qkv) que aprofunda esse tema.

**Nota:** Essa é a principal diferença entre Self-Attention e [Cross-Attention](https://outcomeschool.com/blog/cross-attention-in-transformers). Na Cross-Attention, a Query vem de uma sequência, enquanto a Key e o Value vêm de outra sequência. Já na Self-Attention, todos os três vêm da mesma sequência.

Para facilitar o entendimento, vamos usar uma analogia.

Imagine que estamos em uma biblioteca procurando um livro sobre machine learning.

- A **Query** é o tema que estamos buscando: "machine learning".
- A **Key** é a etiqueta escrita em cada livro na prateleira.
- O **Value** é o conteúdo real dentro do livro.

Comparamos nossa Query com cada Key. As Keys que melhor combinam com a nossa Query nos entregam os Values mais relevantes.

A Self-Attention funciona exatamente da mesma maneira.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para funções como:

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

## Funcionamento passo a passo da Self-Attention

Agora é hora de aprender os passos exatos da Self-Attention.

**Passo 1:** Começamos com os embeddings de entrada. Cada token da frase é convertido em um vetor.

**Passo 2:** Criamos três vetores para cada token multiplicando o embedding por três matrizes de pesos diferentes.

- Q = Input x W_Q
- K = Input x W_K
- V = Input x W_V

Aqui, `W_Q`, `W_K` e `W_V` são matrizes de pesos que o modelo aprende durante o treinamento.

**Passo 3:** Calculamos o produto escalar (dot product) de `Q` com a transposta de `K`. Trata-se de uma [multiplicação de matrizes](https://outcomeschool.com/blog/matrix-multiplication-in-neural-networks) que nos fornece as pontuações de atenção (attention scores). Usamos a transposta para que as dimensões se alinhem corretamente para a multiplicação.

- Scores = Q . K^T

A pontuação indica o quanto um token deve prestar atenção a outro token. Uma pontuação mais alta significa uma correspondência mais forte entre a Query de um token e a Key de outro.

**Passo 4:** Escalamos as pontuações dividindo-as pela raiz quadrada da dimensão dos vetores Key. Aqui, `d_k` é a dimensão do vetor Key.

- Scaled Scores = (Q . K^T) / sqrt(d_k)

Esse escalonamento é feito para manter os números em uma faixa estável, de modo que o [softmax](/blog/funcao-softmax-machine-learning) não produza valores extremos. Sem essa divisão, os gradientes podem se tornar muito pequenos durante o treinamento. Temos um artigo detalhado sobre a [matemática por trás do fator de escala √dₖ na Atenção](https://outcomeschool.com/blog/scaling-dot-product-attention) explicando isso passo a passo.

**Passo 5:** Aplicamos softmax sobre as pontuações escaladas. Isso converte as pontuações em probabilidades. Cada linha da matriz agora soma 1.

- Attention Weights = softmax((Q . K^T) / sqrt(d_k))

Esses pesos indicam, para cada token, quanto de atenção ele deve dedicar a cada outro token.

**Passo 6:** Multiplicamos os pesos de atenção pela matriz de Values `V`. Isso nos entrega a saída final.

- Output = Attention Weights . V

A saída é uma nova representação de cada token, na qual o significado do token foi enriquecido pelo contexto dos demais tokens.

Portanto, a fórmula completa da Self-Attention é:

**Attention(Q, K, V) = softmax((Q . K^T) / sqrt(d_k)) . V**

Podemos visualizar o fluxo completo da Self-Attention abaixo:

```text
      Embeddings de Entrada
               |
               ↓
   +-----------+-----------+
   |           |           |
   ↓           ↓           ↓
   Q           K           V
   |           |           |
   +-----+-----+           |
         |                 |
         ↓                 |
       Q . K^T             |
         |                 |
         ↓                 |
  Dividir por sqrt(d_k)    |
         |                 |
         ↓                 |
       Softmax             |
         |                 |
         ↓                 |
    Pesos de Atenção       |
         |                 |
         +--------+--------+
                  |
                  ↓
             Multiplicar
                  |
                  ↓
                Saída
```

Aqui podemos ver que Q, K e V são todos criados a partir da mesma entrada. Em seguida, Q e K são usados para calcular os pesos de atenção, e V é usado para produzir a saída final.

Se você quiser se aprofundar no mecanismo de atenção, nas matrizes Q/K/V e no funcionamento interno dos Transformers, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um exemplo prático passo a passo

Vamos usar um exemplo pequeno para tornar tudo concreto.

Considere a frase:

> I love AI

Temos três tokens: `I`, `love`, `AI`.

**Passo 1:** Cada token é convertido em um vetor de embedding.

**Passo 2:** Criamos vetores Q, K e V para cada token usando as matrizes de pesos aprendidas. Agora temos:

- Q para `I`, Q para `love`, Q para `AI`
- K para `I`, K para `love`, K para `AI`
- V para `I`, V para `love`, V para `AI`

**Passo 3:** Para o token `I`, pegamos seu vetor Query e calculamos o produto escalar com os vetores Key de todos os três tokens: `I`, `love` e `AI`. Isso gera três pontuações.

**Passo 4:** Escalamos essas pontuações dividindo por `sqrt(d_k)`.

**Passo 5:** Aplicamos softmax para obter os pesos de atenção. Apenas para fins didáticos, vamos supor que o resultado para o token `I` seja:

- Peso para `I` = 0,070
- Peso para `love` = 0,707
- Peso para `AI` = 0,223

Isso significa que o token `I` está dedicando 7% de atenção a si mesmo, 70,7% a `love` e 22,3% a `AI`.

O mesmo cálculo acontece para todos os tokens. Assim, a matriz completa de pesos de atenção fica como abaixo:

```text
                  Atende para
                 I     love    AI
            +-------+-------+-------+
         I  | 0.070 | 0.707 | 0.223 |
            +-------+-------+-------+
De     love | 0.333 | 0.333 | 0.333 |
            +-------+-------+-------+
         AI | 0.168 | 0.533 | 0.299 |
            +-------+-------+-------+
```

Aqui, cada linha soma 1 por causa do softmax. Os números são apenas ilustrativos. Cada linha mostra o quanto aquele token está prestando atenção em cada outro token da frase. Como toda linha precisa obrigatoriamente somar 1, um token tem de distribuir sua atenção mesmo quando não há nada relevante para focar — e é por isso que os primeiros tokens acabam atuando como [attention sinks](https://outcomeschool.com/blog/how-do-attention-sinks-work).

**Passo 6:** Calculamos a saída final para `I` como uma soma ponderada dos vetores Value:

- Saída para `I` = 0,070 x V(`I`) + 0,707 x V(`love`) + 0,223 x V(`AI`)

Essa saída é a nova representação de `I`, carregando agora o contexto da frase inteira. Como `love` recebeu o maior peso, a nova representação de `I` é fortemente influenciada pelo significado de `love`.

O mesmo processo ocorre para todos os outros tokens ao mesmo tempo. Assim, de uma só vez, obtemos a nova representação sensível ao contexto de cada token da frase.

Funciona com perfeição.

## Por que a Self-Attention funciona tão bem

Vamos entender agora por que a Self-Attention entrega resultados tão superiores.

Antes da Self-Attention, modelos como [RNN](https://outcomeschool.com/blog/recurrent-neural-network) e LSTM [processavam tokens um por um em sequência](https://outcomeschool.com/blog/how-do-rnns-and-transformers-differ). Isso era lento e fazia a conexão entre palavras distantes enfraquecer. A [Self-Attention resolveu esses dois problemas](/blog/evolucao-arquitetura-llm).

- **Paralelização:** Todos os tokens são processados ao mesmo tempo. Não precisamos esperar um token terminar antes de processar o próximo. Isso torna o treinamento muito rápido em GPUs.
- **Dependências de longo alcance:** Cada token consegue olhar diretamente para qualquer outro token, mesmo que estejam muito distantes na frase. Não há degradação com a distância. O preço disso é o custo computacional, motivo pelo qual modelos de contexto longo frequentemente adotam [Sliding Window Attention](https://outcomeschool.com/blog/how-does-sliding-window-attention-work), onde cada token olha apenas para os tokens vizinhos.
- **Compreensão contextual:** Cada token ganha um significado mais rico com base nas palavras ao redor. A mesma palavra pode ter representações diferentes em frases diferentes, dependendo do contexto.
- **Flexibilidade:** A Self-Attention não depende da ordem sequencial de computação. Ela consegue lidar com sequências longas e capturar relações complexas.

Essa é a beleza da Self-Attention.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Multi-Head Self-Attention

Agora vamos conhecer brevemente a [Multi-Head Self-Attention](https://outcomeschool.com/blog/multi-head-attention-in-transformers).

Na Self-Attention simples, temos apenas um conjunto de Q, K e V. Porém, um único conjunto não é suficiente para capturar todos os diferentes tipos de relações existentes em uma frase.

É aí que entra a Multi-Head Self-Attention.

Na Multi-Head Self-Attention, executamos a Self-Attention várias vezes em paralelo, cada uma com seu próprio conjunto de matrizes `W_Q`, `W_K` e `W_V`. Cada execução paralela é chamada de "head" (cabeça). Cada cabeça aprende a focar em um aspecto diferente da frase.

Por exemplo:

- Uma cabeça pode focar na relação sujeito-objeto.
- Outra cabeça pode focar no tempo verbal.
- Outra cabeça pode focar em dependências entre palavras distantes.

Depois que todas as cabeças concluem seu trabalho, concatenamos suas saídas e passamos o resultado por mais uma camada linear. Isso gera a saída final da Multi-Head Self-Attention.

Podemos visualizar a Multi-Head Self-Attention abaixo:

```text
                 Entrada
                    |
   +--------+-------+-------+--------+
   |        |               |        |
   ↓        ↓               ↓        ↓
 Head 1   Head 2    ...   Head N-1  Head N
   |        |               |        |
   ↓        ↓               ↓        ↓
 Saída 1  Saída 2         Saída N-1 Saída N
   |        |               |        |
   +--------+-------+-------+--------+
                    |
                    ↓
               Concatenar
                    |
                    ↓
              Camada Linear
                    |
                    ↓
               Saída Final
```

Aqui, cada cabeça executa Self-Attention em paralelo com suas próprias matrizes `W_Q`, `W_K` e `W_V`. Suas saídas são combinadas e passam por uma camada linear para gerar a saída final.

Portanto, **Multi-Head Self-Attention = várias Self-Attentions rodando em paralelo**.

Dessa forma, o modelo captura muitos tipos diferentes de relações na mesma frase ao mesmo tempo.

Para dominar Self-Attention, Multi-Head Attention e Arquitetura Transformer desde os fundamentos, conheça o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Onde a Self-Attention é utilizada

Agora, vamos ver onde a Self-Attention é aplicada na prática.

- **Encoder de Transformers:** A Self-Attention é o bloco fundamental do [encoder](https://outcomeschool.com/blog/encoder-vs-decoder-in-transformers). Cada camada do encoder utiliza Self-Attention para que todo token de entrada possa observar todos os outros tokens de entrada.
- **Decoder de Transformers (Masked Self-Attention):** O decoder também utiliza Self-Attention, mas com uma pequena alteração. O decoder gera um token de cada vez, e um token não pode olhar para tokens futuros. Por isso, usamos [Masked Self-Attention](https://outcomeschool.com/blog/causal-masking-in-attention), na qual os tokens futuros são ocultados por uma máscara. Cada token pode olhar para si mesmo e para os tokens anteriores, mas nunca para os tokens posteriores.

A Self-Attention é o motivo pelo qual modelos como BERT, GPT e muitos outros Large Language Models modernos funcionam tão bem. Sem Self-Attention, a [arquitetura Transformer](/blog/arquitetura-transformer-como-funciona) não existiria como a conhecemos hoje.

Isso resume tudo sobre Self-Attention em Transformers.

Agora você já compreendeu o que é Self-Attention, como ela funciona passo a passo e por que é tão eficaz.

## Perguntas Frequentes

### Qual é a diferença entre Self-Attention e Cross-Attention?

Na Self-Attention, Query, Key e Value vêm todos da mesma sequência de entrada. Na Cross-Attention, a Query vem de uma sequência e a Key e o Value vêm de outra sequência. É por isso que a Self-Attention é descrita como uma sequência prestando atenção em si mesma.

### A Self-Attention processa tokens um por um como uma RNN?

Não. A Self-Attention processa todos os tokens ao mesmo tempo, portanto não precisamos esperar um token terminar antes de processar o próximo. RNNs e LSTMs processavam tokens um por um, o que era lento. O processamento paralelo torna o treinamento muito rápido em GPUs.

### Um token presta atenção em si mesmo na Self-Attention?

Sim. Cada token observa todos os outros tokens da mesma sequência, incluindo a si mesmo. Por exemplo, na frase `"I love AI"`, o token `I` pode dedicar parte de sua atenção a si mesmo, além de `love` e `AI`, e os pesos de cada linha somam 1.

### Por que o decoder usa Masked Self-Attention?

O decoder gera um token de cada vez, e um token não pode olhar para tokens futuros. Por isso, uma máscara oculta os tokens futuros. Cada token pode observar a si mesmo e aos tokens anteriores, mas não aos tokens que vêm depois dele.

### As matrizes de pesos Q, K e V são fixas?

Não. As matrizes de pesos `W_Q`, `W_K` e `W_V` são aprendidas pelo modelo durante o treinamento. Multiplicamos cada embedding de entrada por essas três matrizes para criar os vetores Query, Key e Value de cada token.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/self-attention-in-transformers).
