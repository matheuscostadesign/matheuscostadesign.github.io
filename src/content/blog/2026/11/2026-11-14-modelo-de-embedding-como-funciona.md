---
title: "Modelos de Embedding: como transformam textos em vetores semânticos"
description: "Entenda como um modelo de embedding converte textos em vetores numéricos que capturam significado, permitindo medir a proximidade semântica entre ideias."
slug: modelo-de-embedding-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/embedding-model.webp
imageCaption: "Diagrama conceitual mostrando como um modelo de embedding transforma textos em vetores semânticos em um espaço multidimensional"
comments: true
---

Um modelo de embedding é um modelo que transforma um trecho de texto em uma lista de números que captura o seu significado. Textos com significados semelhantes recebem listas de números semelhantes, permitindo que um computador meça o quão próximos dois significados estão.

Neste artigo, vamos aprender como um modelo de embedding funciona. Também veremos o que realmente é um embedding, como o modelo transforma texto em uma lista de números passo a passo, como ele é treinado para colocar significados semelhantes próximos uns dos outros, como medimos a proximidade entre dois embeddings, onde os modelos de embedding são usados e onde eles falham.

Vamos abordar os seguintes tópicos:

- O que é um embedding?
- Entendendo o significado como uma posição em um mapa
- O que é um modelo de embedding?
- Como um modelo de embedding funciona, passo a passo?
- Como um modelo de embedding é treinado?
- Como medimos a similaridade entre dois embeddings?
- Um exemplo simples em código
- Modelo de embedding vs LLM
- Onde usamos modelos de embedding?
- Limitações dos modelos de embedding

## O que é um embedding?

**Um embedding é uma lista de números que representa o significado de um trecho de texto.**

Por exemplo, a frase "Eu amo meu filhote" pode se tornar uma lista como a abaixo:

```text
[0.12, -0.45, 0.88, 0.03, -0.27, ..., 0.61]
```

Essa lista de números também é chamada de **vetor**. Um vetor é simplesmente uma lista ordenada de números. A quantidade de itens na lista é chamada de sua **dimensão**. Modelos de embedding reais produzem listas com algumas centenas até alguns milhares de números. Por exemplo, um modelo pequeno e popular chamado `all-MiniLM-L6-v2` produz uma lista de 384 números para cada frase.

**Observação:** Um único número nessa lista não possui um significado humano claro do tipo "este número significa animal". O significado reside na lista inteira em conjunto, e não em qualquer número isolado.

Agora, a próxima grande pergunta é: como uma lista de números pode carregar significado? Vamos entender isso usando um mapa.

## Entendendo o significado como uma posição em um mapa

A melhor forma de aprender isso é com um exemplo.

Suponha que temos um grande mapa. Nesse mapa, posicionamos palavras de modo que palavras com significados semelhantes fiquem próximas umas das outras.

```text
                 ^
                 |    filhote  cachorro
                 |        gato  gatinho
                 |
                 |
                 |                        carro   ônibus
                 |                            caminhão
                 |
                 |   maçã   banana
                 |      manga
                 +------------------------------------->
```

Aqui, podemos observar que:

- "filhote", "cachorro", "gato" e "gatinho" ficam juntos em um canto, porque todos são animais de estimação.
- "carro", "ônibus" e "caminhão" ficam juntos em outro canto, porque todos são veículos.
- "maçã", "banana" e "manga" ficam juntos em um terceiro canto, porque todas são frutas.

Cada palavra nesse mapa tem uma posição. E uma posição em um mapa plano com duas direções, que chamamos de mapa 2D, consiste em apenas dois números: o quanto para a direita e o quanto para cima. Assim, "cachorro" pode ser escrito como algo parecido com `[2.0, 9.0]` e "caminhão" como `[8.5, 5.0]`.

Isso significa que a própria posição é o significado. Duas coisas são semelhantes se suas posições estiverem próximas.

Porém, um mapa 2D tem apenas duas direções, o que é muito pouco para capturar todas as nuances de significado da linguagem humana. Por isso, um embedding real utiliza centenas de direções em vez de duas. Não conseguimos desenhar um mapa com 384 direções, mas a ideia permanece exatamente a mesma: **significados semelhantes recebem posições próximas, e significados diferentes recebem posições distantes.**

Esse mapa de significados é chamado de **espaço de embeddings** (*embedding space*).

Temos um artigo detalhado sobre [O que são Embeddings?](/blog/o-que-sao-embeddings) que explica esse conceito em profundidade.

## O que é um modelo de embedding?

**Um modelo de embedding é um modelo treinado que recebe um trecho de texto como entrada e retorna seu embedding como saída.**

O modelo de embedding decide onde cada texto vai parar no mapa de significados.

```text
 "Eu amo meu filhote"  --->  [ Modelo de Embedding ]  --->  [0.12, -0.45, 0.88, ..., 0.61]
       (texto)                                                   (embedding / vetor)
```

A entrada pode ser uma palavra, uma frase, um parágrafo ou até mesmo uma página inteira. A saída é sempre uma lista com o mesmo comprimento fixo. Uma frase curta e um parágrafo longo se tornam ambos, por exemplo, 384 números.

Isso é extremamente útil, pois agora podemos comparar quaisquer dois textos da mesma maneira, independentemente do tamanho de cada um.

Agora, vamos abrir essa caixa e ver o que acontece lá dentro.

## Como um modelo de embedding funciona, passo a passo?

A maioria dos modelos de embedding modernos é construída sobre uma arquitetura chamada **[Transformer](/blog/arquitetura-transformer-como-funciona)**. O Transformer lê todas as palavras de um texto em conjunto e entende como cada palavra se relaciona com as demais. É a mesma arquitetura que alimenta os [LLMs (Large Language Models)](/blog/como-funciona-llm-large-language-model).

Não precisamos de todos os detalhes completos do Transformer aqui. Vamos apenas acompanhar a jornada de uma frase através do modelo.

Vamos pegar a frase: "Eu amo meu filhote".

**Passo 1:** Quebramos o texto em tokens.

Primeiro, o modelo divide o texto em pequenos pedaços chamados **[tokens](/blog/tokenizacao-em-llms)**. Um token é uma palavra ou parte de uma palavra.

```text
"Eu amo meu filhote"  --->  ["Eu", "amo", "meu", "filhote"]
```

Uma palavra rara pode ser dividida em partes menores. Por exemplo, "inacreditável" pode se tornar `["in", "acredit", "ável"]`. Dessa forma, o modelo consegue lidar com qualquer palavra, mesmo palavras que nunca viu por completo.

Cada token é então substituído pelo seu número de identificação (ID) vindo da lista fixa de tokens conhecidos do modelo, chamada de **vocabulário**.

**Passo 2:** Buscamos um vetor inicial para cada token.

O modelo possui uma grande tabela onde cada token do seu vocabulário tem o seu próprio vetor inicial. Ele consulta cada token nessa tabela.

```text
"Eu"       --->  [0.3, -0.1, ...]
"amo"      --->  [0.7,  0.5, ...]
"meu"      --->  [0.2,  0.0, ...]
"filhote"  --->  [0.9, -0.4, ...]
```

Nesse estágio, cada token recebe o mesmo vetor independentemente de onde apareça. A palavra "banco" recebe o mesmo vetor em "banco da praça" e em "conta no banco". O modelo ainda não olhou para as palavras ao redor.

**Passo 3:** Deixamos os tokens olharem uns para os outros.

Agora, as camadas do Transformer entram em cena. Dentro dessas camadas, cada token observa todos os outros tokens da frase e atualiza o seu próprio vetor com base no que vê. Esse mecanismo é chamado de **[atenção](/blog/self-attention-em-transformers)** (*attention*).

Assim, após as camadas do Transformer, "banco" em "banco da praça" recebe um vetor próximo de assento e parque, enquanto "banco" em "conta no banco" recebe um vetor próximo de dinheiro. O vetor de cada token agora carrega o significado do token dentro do seu contexto.

```text
Antes:   "banco" ---> mesmo vetor em qualquer lugar
Depois:  "banco da praça" ---> vetor de banco próximo de "assento", "parque"
         "conta no banco" ---> vetor de banco próximo de "dinheiro", "empréstimo"
```

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para estas funções:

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

O [Programa de AI e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

**Passo 4:** Combinamos todos os vetores dos tokens em um único vetor.

Agora, temos um vetor para cada token. Mas queremos um único vetor para a frase inteira. Portanto, o modelo os combina. Essa etapa é chamada de **pooling**.

A forma mais comum é o **mean pooling** (pooling por média), que consiste em calcular a média de todos os vetores de tokens, número por número.

```text
"Eu"       ---> [0.2, 0.6]
"amo"      ---> [0.8, 0.4]
"meu"      ---> [0.1, 0.5]
"filhote"  ---> [0.9, 0.5]
---------------------------
Média      ---> [0.5, 0.5]   <--- um vetor para a frase inteira
```

Aqui, para facilitar o entendimento, usamos apenas dois números por token. Os primeiros números são 0.2, 0.8, 0.1 e 0.9. A soma deles é 2.0, e a média é 2.0 / 4 = 0.5. Fazemos o mesmo para os segundos números. Modelos reais fazem exatamente a mesma operação com centenas de números.

Alguns modelos usam uma abordagem diferente. Eles adicionam um token especial no início do texto, frequentemente chamado de `[CLS]`, e utilizam o vetor final apenas desse token especial como o resumo da frase inteira. Ambas as formas nos entregam um único vetor para o texto completo.

**Passo 5:** Normalizamos o vetor.

Por fim, muitos modelos de embedding redimensionam o vetor para que seu comprimento se torne exatamente 1. O comprimento de um vetor é o quão distante seu ponto está do centro do mapa. Isso é chamado de **normalização**. Ela não altera a direção do vetor, apenas o seu tamanho.

Por que fazemos isso? Porque nos importamos com a direção do vetor — que é o que carrega o significado — e não com o seu tamanho. A normalização torna a comparação entre dois vetores simples e justa.

A jornada completa fica assim:

```text
             "Eu amo meu filhote"
                      ↓
             [ Passo 1: Tokens ]
        ("Eu", "amo", "meu", "filhote")
                      ↓
         [ Passo 2: Tabela de busca ]
       (um vetor inicial por token)
                      ↓
           [ Passo 3: Transformer ]
     (vetores atualizados pelo contexto)
                      ↓
             [ Passo 4: Pooling ]
          (média em um único vetor)
                      ↓
           [ Passo 5: Normalizar ]
            (comprimento igual a 1)
                      ↓
       [0.12, -0.45, 0.88, ..., 0.61]
                (o embedding)
```

É assim que um modelo de embedding transforma texto em um embedding.

## Como um modelo de embedding é treinado?

Agora a pergunta é: como o modelo aprende a colocar "Eu amo meu filhote" perto de "Eu adoro meu cachorro" e longe de "A bolsa de valores caiu hoje"?

Bem no início, todos os números dentro do modelo são aleatórios, então ele posiciona os textos no mapa de maneira aleatória. Na prática, geralmente começamos a partir de um Transformer que já leu uma quantidade gigantesca de texto e entende bem a linguagem. Porém, mesmo esse modelo ainda não posiciona frases semelhantes próximas umas das outras no mapa. O treinamento corrige isso.

A forma mais comum de treinar um modelo de embedding é chamada de **[aprendizado contrastivo](https://outcomeschool.com/blog/contrastive-learning)** (*contrastive learning*).

Aqui, o modelo aprende contrastando — isto é, comparando — coisas que são semelhantes com coisas que são diferentes.

Imagine que temos um professor que mostra três frases ao modelo de cada vez:

- **Âncora (Anchor):** "Como eu asso um bolo?"
- **Positivo (Positive):** "Passos para fazer um bolo em casa" (significado semelhante)
- **Negativo (Negative):** "Como eu troco o pneu de um carro?" (significado diferente)

O professor dá uma única regra ao modelo: **aproxime a âncora do positivo e afaste a âncora do negativo.**

```text
Antes do treinamento:              Depois do treinamento:

  pergunta-bolo                      pergunta-bolo  passos-bolo
                 pergunta-pneu           (próximos entre si)
     passos-bolo
                                                        pergunta-pneu
                                                        (bem distante)
```

O modelo gera embeddings para todas as três frases e verifica o quão próximas elas estão. Se o positivo não estiver próximo o suficiente, ou se o negativo estiver próximo demais, o modelo recebe uma penalidade. Essa penalidade é chamada de **perda** (*loss*). Os parâmetros do modelo são então ajustados levemente para reduzir essa perda.

Repetimos isso para milhões de exemplos como esse. Aos poucos, o modelo aprende um mapa onde significados semelhantes ficam agrupados.

De onde vêm esses pares semelhantes? Eles vêm de dados que naturalmente possuem pares de textos relacionados, por exemplo:

- Uma pergunta e sua resposta em um site de perguntas e respostas.
- O título de um artigo e o seu primeiro parágrafo.
- Uma consulta de busca e a página em que as pessoas clicaram.

**Observação:** Frequentemente não precisamos escolher um negativo manualmente para cada exemplo. O modelo treina com um lote (*batch*) de pares de uma só vez e, para cada âncora, trata os positivos de todos os outros pares do lote como negativos. Esse truque é chamado de **in-batch negatives** (negativos no lote) e fornece uma grande quantidade de exemplos negativos praticamente de graça.

Portanto, ninguém diz ao modelo o que cada número significa. Ele aprende apenas com base em "estes dois são semelhantes e estes dois não são". O mapa de significados emerge por conta própria a partir desse treinamento.

## Como medimos a similaridade entre dois embeddings?

Agora já temos embeddings. A próxima grande pergunta é: como descobrimos o quão próximos dois embeddings estão?

O método mais popular é a **[similaridade de cosseno](/blog/similaridade-de-cosseno-embeddings)** (*cosine similarity*). Ela mede o ângulo entre dois vetores.

Imagine cada embedding como uma seta que parte do centro do mapa.

- Se duas setas apontam na mesma direção, os significados são semelhantes. A similaridade de cosseno fica próxima de 1.
- Se duas setas formam um ângulo reto, os significados não têm relação. A similaridade de cosseno fica próxima de 0.
- Se duas setas apontam em direções opostas, a similaridade de cosseno fica próxima de -1.

Quando os vetores estão normalizados para o comprimento 1, a similaridade de cosseno se torna equivalente a um cálculo simples chamado **produto escalar** (*dot product*). O produto escalar consiste em multiplicar os números correspondentes das duas listas e somar os resultados.

Vamos ver um pequeno exemplo com vetores de dois números:

```text
A = [0.6, 0.8]
B = [0.8, 0.6]

Produto escalar = (0.6 x 0.8) + (0.8 x 0.6)
                = 0.48 + 0.48
                = 0.96
```

Ambos os vetores têm comprimento 1, e o resultado é 0.96, que é muito próximo de 1. Portanto, A e B têm significados muito semelhantes.

## Um exemplo simples em código

Agora, vamos ver o código para usar um modelo de embedding. Utilizaremos a biblioteca `sentence-transformers` em Python.

```python
from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")

sentences = [
    "I love my puppy",
    "I adore my dog",
    "The stock market crashed today",
]

embeddings = model.encode(sentences)
print(embeddings.shape)

scores = util.cos_sim(embeddings[0], embeddings[1:])
print(scores)
```

Aqui, fizemos o seguinte:

- Carregamos um modelo de embedding pequeno chamado `all-MiniLM-L6-v2`.
- Passamos três frases para ele.
- `model.encode` transformou cada frase em um embedding. O formato (*shape*) será `(3, 384)`, o que significa 3 frases, cada uma com 384 números.
- `util.cos_sim` mediu a similaridade de cosseno entre a primeira frase e as outras duas.

Quando executamos esse código, a pontuação entre `"I love my puppy"` e `"I adore my dog"` será alta, enquanto a pontuação entre `"I love my puppy"` e `"The stock market crashed today"` será muito menor. Os números exatos dependem do modelo, mas o padrão permanece o mesmo.

Funciona perfeitamente. As duas primeiras frases recebem uma pontuação alta, mesmo usando palavras diferentes.

**Mantenha-se atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Modelo de embedding vs LLM

Muitas pessoas confundem um modelo de embedding com um LLM, pois ambos são construídos sobre a arquitetura Transformer. Veja na tabela abaixo as diferenças entre um modelo de embedding e um LLM para facilitar o entendimento.

| Ponto | Modelo de Embedding | LLM |
| --- | --- | --- |
| Entrada | Texto | Texto |
| Saída | Uma lista fixa de números | Novo texto, um token por vez |
| Função principal | Entender e comparar significados | Gerar respostas e conteúdo |
| Tamanho | Geralmente pequeno e rápido | Geralmente grande e mais lento |
| Custo por uso | Muito baixo | Mais alto |
| Exemplos de uso | Busca, correspondência, agrupamento | Chat, escrita, raciocínio |

Eles costumam trabalhar juntos, como veremos a seguir.

## Onde usamos modelos de embedding?

Vamos ver os casos de uso mais comuns.

- **[Busca semântica](/blog/busca-semantica-como-funciona):** Buscar por significado em vez de palavras exatas. Se pesquisarmos "celular barato", também podemos encontrar um produto descrito como "smartphone econômico".
- **[RAG (Retrieval-Augmented Generation)](/blog/como-funciona-rag-retrieval-augmented-generation):** Antes de um LLM responder a uma pergunta, usamos embeddings para encontrar os documentos mais relevantes nos nossos próprios dados e os entregamos ao LLM. Dessa forma, o LLM consegue responder utilizando nossos documentos privados.
- **[Recomendações](https://outcomeschool.com/blog/recommendation-system):** Sugerir artigos, músicas ou produtos que sejam próximos em significado ao que o usuário já gostou.
- **Clustering (Agrupamento):** Agrupar milhares de avaliações de clientes em tópicos automaticamente, pois avaliações semelhantes caem próximas umas das outras no mapa.
- **Detecção de duplicatas:** Encontrar dois chamados de suporte que fazem a mesma pergunta usando palavras diferentes.

O fluxo comum em busca semântica e RAG funciona assim:

```text
Etapa A (uma única vez):
    Todos os documentos ---> Modelo de Embedding ---> Armazenar vetores no banco de dados

Etapa B (a cada consulta):
    Pergunta do usuário ---> Modelo de Embedding ---> Vetor da consulta
                                                             ↓
                     Encontrar os vetores armazenados mais próximos (maior similaridade)
                                                             ↓
                                     Retornar os documentos correspondentes
```

Aqui, geramos os embeddings de todos os nossos documentos apenas uma vez e armazenamos os vetores em um **[banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database)**, que é um banco projetado para armazenar e pesquisar vetores. Depois, para cada pergunta, geramos o embedding apenas da pergunta e [encontramos os documentos mais próximos](/blog/busca-ann-approximate-nearest-neighbor). Isso é muito rápido.

Se você quiser se aprofundar em Embeddings, RAG e Bancos de Dados Vetoriais — e até construir um Tutor de IA do zero — tudo isso é abordado no [Programa de AI e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Limitações dos modelos de embedding

Modelos de embedding são poderosos, mas possuem limitações que precisamos conhecer.

- **Comprimento fixo de entrada:** Cada modelo consegue ler apenas um número limitado de tokens por vez. Textos muito longos são cortados, então geralmente precisamos [dividir documentos longos em chunks menores](/blog/estrategias-de-chunking-para-rag) primeiro.
- **Modelos diferentes, mapas diferentes:** Embeddings de um modelo não podem ser comparados com embeddings de outro modelo. Cada modelo constrói o seu próprio mapa. Se trocarmos o modelo, precisamos gerar novamente os embeddings de todos os nossos dados.
- **Semelhante nem sempre é correto:** "O filme foi bom" e "O filme não foi bom" ainda podem cair razoavelmente próximos, porque compartilham quase todas as palavras e o mesmo assunto. Embeddings capturam muito bem o tópico, mas podem deixar passar pequenos detalhes como a palavra "não".
- **Conhecimento de domínio:** Um modelo genérico pode ter desempenho fraco em textos muito especializados, como documentos médicos ou jurídicos. Nesse caso, usamos um modelo treinado para esse tipo de texto ou fazemos [fine-tuning](/blog/como-funciona-fine-tuning-llms) em um modelo existente, o que significa treinar um pouco mais um modelo genérico usando nossos próprios textos especializados.

Temos um artigo detalhado sobre [como embeddings esparsos e densos diferem](/blog/embeddings-esparsos-vs-densos) que explica onde essas limitações mais afetam os resultados e como métodos esparsos baseados em palavras ajudam a cobrir essas lacunas.

Agora, você já deve ter uma visão clara de como um modelo de embedding funciona.

## Perguntas Frequentes

### Podemos comparar embeddings de dois modelos de embedding diferentes?

Não. Embeddings gerados por um modelo não podem ser comparados com embeddings de outro modelo, porque cada modelo constrói o seu próprio mapa de significados. Se trocarmos o modelo de embedding, precisamos reprocessar e gerar novos embeddings para todos os nossos dados com o novo modelo, para que todos os vetores vivam no mesmo mapa.

### Uma frase curta e um parágrafo longo recebem embeddings do mesmo tamanho?

Sim. Um modelo de embedding sempre retorna uma lista com o mesmo comprimento fixo, independentemente do tamanho da entrada. Por exemplo, o `all-MiniLM-L6-v2` transforma tanto uma frase curta quanto um parágrafo longo em 384 números. É por isso que conseguimos comparar quaisquer dois textos da mesma forma.

### Um único número dentro de um embedding tem algum significado?

Não. Um número isolado em um embedding não tem um significado humano claro como "este número significa animal". O significado vive na lista inteira em conjunto. O modelo nunca é instruído sobre o que cada número significa; ele aprende apenas quais textos são semelhantes e quais não são, e o mapa de significados surge a partir desse treinamento.

### Um modelo de embedding consegue entender negações como "não"?

Nem sempre. "O filme foi bom" e "O filme não foi bom" ainda podem ficar relativamente próximos no espaço vetorial, porque compartilham a maioria das palavras e o mesmo tema. Embeddings capturam muito bem o tópico, mas podem perder pequenos detalhes como a palavra "não" — portanto, semelhante nem sempre significa correto.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/embedding-model).
