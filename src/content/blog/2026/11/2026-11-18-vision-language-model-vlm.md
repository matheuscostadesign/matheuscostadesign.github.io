---
title: "Vision-Language Model (VLM): como funcionam modelos de visão e linguagem"
description: "Entenda como um Vision-Language Model (VLM) combina imagem e texto transformando patches visuais em tokens que um LLM lê para gerar respostas com precisão."
slug: vision-language-model-vlm
author: Matheus Costa
categories: "Modelos de IA"
image: /assets/images/posts/2026/12/fde/vision-language-model-vlm.webp
imageCaption: "Diagrama ilustrativo da arquitetura de um Vision-Language Model (VLM), conectando encoder visual, projetor e modelo de linguagem."
comments: true
---

Um Vision-Language Model (VLM) é um modelo de IA capaz de olhar para uma imagem e ler texto ao mesmo tempo, e então responder em texto. Ele funciona transformando a imagem em uma lista de números que se parecem com tokens de palavras para um modelo de linguagem, de modo que o modelo de linguagem consegue ler a imagem da mesma maneira que lê a nossa pergunta.

Neste artigo, vamos aprender como funciona um Vision-Language Model (VLM). Veremos também como um computador enxerga uma imagem como números, como um vision encoder recorta uma imagem em patches e os compreende, como o CLIP conectou imagens e texto, como um projetor transforma patches de imagem em tokens que um LLM consegue ler, como um VLM é treinado, e onde os VLMs funcionam bem e onde falham.

Vamos abordar os seguintes tópicos:

- O que é um Vision-Language Model?
- Como um computador enxerga uma imagem?
- O problema principal: imagens não são palavras
- As três partes de um VLM
- Parte 1: O vision encoder
- Como o CLIP ensinou a mesma linguagem para imagens e texto?
- Parte 2: O projetor (projector)
- Parte 3: O modelo de linguagem
- VLM em código
- Como um VLM é treinado?
- Outras formas de conectar visão e linguagem
- Onde os VLMs funcionam bem e onde falham

## O que é um Vision-Language Model?

**Um Vision-Language Model, ou VLM, é um modelo de IA que recebe tanto uma imagem quanto um texto como entrada, compreende ambos em conjunto e entrega texto como saída.**

Imagine que entregamos a um VLM a foto de uma cozinha e perguntamos: "O que posso cozinhar com as coisas sobre esta mesa?". O VLM observa a foto, identifica ovos, tomates e cebolas, e responde: "Você pode fazer uma omelete com tomates e cebolas."

Usamos VLMs todos os dias. Quando enviamos uma foto para o ChatGPT, Claude ou Gemini e fazemos uma pergunta sobre ela, é um VLM que está fazendo esse trabalho.

Um VLM é um tipo específico de modelo que lida com mais de um tipo de dado. Temos um artigo completo sobre [IA Multimodal](/blog/ia-multimodal-como-funciona) que cobre essa família maior de ponta a ponta.

Algumas tarefas comuns de um VLM:

- Descrever o que aparece em uma foto.
- Responder perguntas sobre uma imagem.
- [Ler texto](/blog/ocr-com-deep-learning-como-funciona) de uma captura de tela, de uma conta ou de um documento.
- Compreender gráficos e diagramas.

Agora, para entender como um VLM funciona, precisamos primeiro entender como um computador enxerga uma imagem.

## Como um computador enxerga uma imagem?

Um computador não enxerga um gato ou uma árvore. Ele enxerga apenas números.

Uma imagem é uma grade de minúsculos pontos coloridos chamados **pixels**. Cada pixel tem três números: quanta luz **R**ed (vermelha), **G**reen (verde) e **B**lue (azul) ele contém. Cada número vai de 0 a 255.

Por exemplo, um pixel vermelho puro é `[255, 0, 0]`, e um pixel branco é `[255, 255, 255]`.

Assim, uma foto de tamanho 336 x 336 pixels é uma grande grade de 336 x 336 = 112.896 pixels, e cada pixel possui 3 números. Isso totaliza 338.688 números.

```text
Foto de um gato (o que nós vemos)
            ↓
O que o computador vê:

[[ [120, 85, 60], [122, 88, 61], ... ],
 [ [118, 84, 59], [121, 86, 60], ... ],
 ... ]
```

Esses números brutos não dizem diretamente "gato". Algo precisa transformar esses números brutos em significado.

## O problema principal: imagens não são palavras

Um [LLM](/blog/como-funciona-llm-large-language-model) divide o texto em pequenos pedaços chamados **[tokens](/blog/tokenizacao-em-llms)** e transforma cada token em uma lista de números chamada **[embedding](/blog/o-que-sao-embeddings)**. O LLM só entende uma sequência desses embeddings e prevê a resposta um token por vez. Já uma imagem é uma grade de pixels. Essas são duas formas de dados completamente diferentes.

Vamos entender isso com uma analogia. Suponha que um escritor só saiba ler português. Mostramos a esse escritor uma pintura e pedimos uma história sobre ela. Mas o escritor não consegue enxergar pinturas — ele só consegue ler texto em português. O que fazemos?

Contratamos dois assistentes:

- Um **especialista em pintura**, que observa a obra e anota os detalhes em suas próprias anotações privadas.
- Um **tradutor**, que converte essas anotações privadas em frases em português que o escritor consegue ler.

Agora, o escritor lê as anotações em português mais a nossa pergunta e escreve a história.

É exatamente assim que um VLM funciona. A questão é: como convertemos uma imagem em algo que pareça tokens de palavras? A resposta está nas três partes de um VLM.

## As três partes de um VLM

Os VLMs mais populares são compostos por três partes:

```text
          Imagem                        Pergunta em texto
            ↓                                   ↓
   [ Vision Encoder ]                           ↓
(especialista em pintura)                       ↓
            ↓                                   ↓
     vetores de patch                           ↓
            ↓                                   ↓
      [ Projetor ]                              ↓
       (tradutor)                               ↓
            ↓                                   ↓
     tokens visuais                      tokens de texto
            ↓                                   ↓
            +-----------------+-----------------+
                              ↓
                    [ Modelo de Linguagem ]
                          (escritor)
                              ↓
                      Resposta em texto
```

Aqui temos:

- **Vision encoder:** compreende a imagem e a transforma em um conjunto de vetores, que são listas de números.
- **Projetor (Projector):** converte esses vetores para a mesma "linguagem" dos embeddings de palavras do LLM.
- **Modelo de linguagem (Language model):** lê os tokens da imagem e os tokens de texto em conjunto e escreve a resposta.

Agora, vamos entender cada parte uma por uma.

## Parte 1: O vision encoder

O vision encoder mais comum é o **[Vision Transformer](https://outcomeschool.com/blog/decoding-vision-transformer-vit)**, também chamado de **ViT**. O **[Transformer](/blog/arquitetura-transformer-como-funciona)** é a mesma arquitetura usada dentro dos LLMs. O ViT aplica essa arquitetura a imagens.

**Passo 1:** A imagem é cortada em pequenos quadrados chamados **patches**. Por exemplo, uma imagem de 336 x 336 recortada em patches de 14 x 14 pixels gera 24 patches por lado. Isso resulta em 24 x 24 = 576 patches.

```text
+----+----+----+----+
| P1 | P2 | P3 | P4 |
+----+----+----+----+
| P5 | P6 | P7 | P8 |
+----+----+----+----+
| ...               |
+-------------------+
```

Aqui, cada quadrado é um patch. Os patches são lidos em ordem, linha por linha, exatamente como palavras em uma frase.

**Passo 2:** Cada patch é transformado em um vetor. Cada patch de 14 x 14 tem 14 x 14 x 3 = 588 números. Esses números são dispostos em uma longa lista e passam por uma camada treinada que os converte em um vetor. Agora, cada patch funciona como uma "palavra" da imagem.

**Passo 3:** O modelo adiciona um **position embedding** a cada patch, para saber exatamente onde aquele patch estava na imagem. Sem isso, o modelo não saberia se o patch de céu estava no topo ou na parte inferior.

**Passo 4:** Os patches passam por várias camadas Transformer. Em cada camada, usando uma etapa chamada **[attention](/blog/self-attention-em-transformers)**, cada patch olha para todos os outros patches. Um patch que mostra uma orelha olha para o patch que mostra um olho e para o patch que mostra pelos — e juntos eles entendem "isto é o rosto de um gato".

Ao final, obtemos um vetor para cada patch. Cada vetor agora carrega significado, e não apenas cores brutas. Essas são as anotações privadas do nosso especialista em pintura.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você atua hoje, com dedicação, você pode migrar para estas funções:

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

Agora, a próxima grande pergunta é: como o vision encoder aprende o que são as coisas? É aqui que o CLIP entra em cena.

## Como o CLIP ensinou a mesma linguagem para imagens e texto?

Muitos VLMs usam um vision encoder extraído de um modelo chamado **CLIP**, lançado pela OpenAI em 2021. CLIP significa **Contrastive Language-Image Pre-training**.

O CLIP foi treinado com cerca de 400 milhões de pares de imagens e suas legendas coletados da internet. Por exemplo, a foto de um cachorro acompanhada da legenda "um cachorro marrom brincando no parque".

O CLIP possui duas partes: um image encoder e um text encoder. O treinamento funciona da seguinte maneira:

- Pegue um lote (batch) de imagens e suas legendas.
- Transforme cada imagem em um vetor e cada legenda em um vetor.
- Faça o vetor de cada imagem ficar **próximo** do vetor de sua própria legenda.
- Faça esse vetor ficar **distante** dos vetores de todas as outras legendas do lote.

Isso se chama **[aprendizado contrastivo (contrastive learning)](https://outcomeschool.com/blog/contrastive-learning)**, porque o modelo aprende contrastando o par correto com os pares incorretos.

Depois desse treinamento, o image encoder do CLIP produz vetores que carregam significado real sobre a imagem, e esse significado já está conectado à linguagem. É por isso que ele funciona tão bem como o especialista em pintura de um VLM.

## Parte 2: O projetor (projector)

Agora temos os vetores de patch vindos do vision encoder. Porém, eles ainda estão na linguagem privada do vision encoder. O LLM não consegue lê-los diretamente.

Por exemplo, o vision encoder pode produzir vetores de tamanho 1.024, enquanto o LLM espera embeddings de tamanho 4.096. Até mesmo o significado de cada número é diferente.

É aqui que entra o **projetor (projector)** para resolver o problema.

**O projetor é uma pequena [rede neural](/blog/redes-neurais-o-que-sao-como-funcionam) que converte cada vetor de patch em um vetor com o mesmo formato de um embedding de palavra para o LLM.**

O projetor pode ser muito simples. No popular modelo **LLaVA**, a primeira versão usava uma única **camada linear**, o que significa uma multiplicação por uma tabela aprendida de números. A versão seguinte, LLaVA-1.5, passou a usar uma pequena rede de duas camadas chamada **[MLP](https://outcomeschool.com/blog/multilayer-perceptron-mlp)**, sigla para Multi-Layer Perceptron.

Depois de passar pelo projetor, cada patch se torna um **token visual (visual token)**. Para o LLM, um token visual se parece exatamente com um token de palavra, mesmo tendo vindo de uma imagem. Esse é o nosso tradutor em ação.

A mesma ideia de tradutor também permite que um LLM entenda som. Temos um artigo detalhado sobre [como um LLM aprende a compreender fala com um audio encoder e um adapter](https://outcomeschool.com/blog/audio-encoder-and-adapter) que explica esse processo passo a passo.

Agora, vamos voltar ao nosso tema.

## Parte 3: O modelo de linguagem

Agora, o LLM recebe uma longa sequência única:

```text
[token visual 1] [token visual 2] ... [token visual 576] [O] [que] [há] [nesta] [imagem] [?]
```

O LLM lê essa sequência exatamente como lê um texto normal. Por meio do mecanismo de attention, os tokens de texto olham para os tokens visuais. A palavra "nesta" olha para os tokens visuais e encontra os patches do gato.

Então, o LLM gera a resposta, um token por vez:

```text
"Este é um gato laranja dormindo em um sofá azul."
```

Esse é o nosso escritor em ação. O LLM nunca vê pixels. Ele só vê tokens. Alguns tokens vieram de palavras, e outros vieram da imagem.

## VLM em código

Vamos ver em código as dimensões dos dados conforme eles fluem por um VLM, usando Python e NumPy. Estamos usando números aleatórios apenas para ilustrar o fluxo.

```python
import numpy as np

image = np.random.rand(336, 336, 3)
patch = 14

patches_per_side = 336 // patch
num_patches = patches_per_side ** 2
print("Patches:", num_patches)

vision_dim, llm_dim = 1024, 4096
patch_vectors = np.random.rand(num_patches, vision_dim)
projector = np.random.rand(vision_dim, llm_dim)
visual_tokens = patch_vectors @ projector
print("Visual tokens:", visual_tokens.shape)

text_tokens = np.random.rand(8, llm_dim)
llm_input = np.concatenate([visual_tokens, text_tokens])
print("LLM input:", llm_input.shape)
```

Aqui temos:

- `image` é uma imagem de 336 x 336 com 3 números de cor (RGB) por pixel.
- Nós a dividimos em patches de 14 x 14, o que resulta em 24 x 24 = 576 patches.
- `patch_vectors` representa a saída do vision encoder: um vetor de tamanho 1.024 para cada patch.
- `projector` é uma tabela aprendida durante o treinamento. O símbolo `@` representa a [multiplicação de matrizes](https://outcomeschool.com/blog/matrix-multiplication-in-neural-networks). Ele converte cada vetor de tamanho 1.024 em um vetor de tamanho 4.096, o tamanho esperado pelo LLM.
- `text_tokens` representa os embeddings dos nossos 8 tokens da pergunta ("What is in this image?").
- `np.concatenate` junta os tokens visuais e os tokens de texto em uma única sequência.

Isso imprimirá o seguinte resultado:

```text
Patches: 576
Visual tokens: (576, 4096)
LLM input: (584, 4096)
```

Aqui podemos ver que o LLM recebe 584 tokens: 576 vindos da imagem e 8 vindos do texto. Todos têm exatamente a mesma dimensão, permitindo que o LLM os leia em conjunto.

**Observação:** uma única imagem consumiu 576 tokens aqui — muito mais do que os 8 tokens da nossa pergunta. É por isso que imagens tornam um VLM mais lento e mais caro do que texto puro.

**Fique atualizado:** assine a [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Como um VLM é treinado?

Agora, vamos entender como as três partes aprendem a trabalhar juntas. O LLaVA é um ótimo exemplo porque sua receita é simples.

Começamos com duas partes que já foram treinadas: um vision encoder vindo do CLIP e um LLM que já domina linguagem. Apenas o projetor é novo.

**Etapa 1:** Ensinamos o tradutor. O vision encoder e o LLM ficam **congelados (frozen)**, o que significa que seus parâmetros não são atualizados. Apenas o projetor é treinado em um grande conjunto de pares de imagem e legenda. A tarefa é olhar a imagem e produzir sua legenda. Isso ensina o projetor a converter vetores de imagem para a linguagem do LLM.

**Etapa 2:** Ensinamos o modelo a seguir instruções. O modelo é treinado em exemplos de imagens com perguntas e boas respostas. Por exemplo, a imagem de uma rua com a pergunta "É seguro atravessar?" e uma resposta útil. Nesta etapa, tanto o projetor quanto o LLM são treinados. O vision encoder geralmente continua congelado. Isso ensina o VLM a manter conversas úteis sobre imagens.

| Parte | Etapa 1 | Etapa 2 |
| --- | --- | --- |
| Vision encoder | Congelado | Congelado |
| Projetor | Treinado | Treinado |
| LLM | Congelado | Treinado |

É assim que um VLM é treinado de forma econômica, reaproveitando partes que já são excelentes em suas funções.

Para dominar IA Multimodal, Fine-tuning e Large Language Models (LLMs) em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Outras formas de conectar visão e linguagem

O design com projetor é o mais comum, mas não é o único. Veja na tabela abaixo os principais designs para facilitar seu entendimento:

| Design | Como conecta a imagem | Exemplo |
| --- | --- | --- |
| Projetor (Projector) | Transforma cada patch em um token visual e o coloca antes do texto | LLaVA |
| Conector baseado em queries (Query-based connector) | Um pequeno conjunto de queries aprendidas extrai as informações importantes da imagem, gerando menos tokens | BLIP-2 (Q-Former) |
| Cross-attention | A imagem não é adicionada como tokens. Camadas extras dentro do LLM olham para a imagem enquanto leem o texto | Flamingo |
| Multimodal nativo (Native multimodal) | O modelo é treinado com tokens de imagem e de texto juntos desde o início | Chameleon |

Aqui podemos notar o trade-off. O design com projetor é simples e preserva todos os detalhes, mas consome muitos tokens. O design baseado em queries usa menos tokens, mas pode perder detalhes pequenos.

O design do Flamingo é construído sobre cross-attention, em que o texto consulta a imagem a partir de dentro do LLM. Temos um artigo detalhado sobre [Cross Attention em Transformers](https://outcomeschool.com/blog/cross-attention-in-transformers) que explica como isso funciona.

## Onde os VLMs funcionam bem e onde falham

**Onde funcionam bem:**

- Descrever fotos e responder perguntas gerais sobre elas.
- Ler texto em capturas de tela, recibos e documentos.
- Compreender gráficos, tabelas e diagramas.
- Ajudar pessoas com baixa visão a entender o que está ao seu redor.

**Onde falham:**

- **[Alucinação](/blog/por-que-llms-alucinam-explicacao-tokens):** um VLM pode descrever coisas que não existem na imagem. Por exemplo, afirmar que há uma xícara sobre a mesa quando não há nenhuma. Um grande motivo é que o LLM tem hábitos fortes vindos do texto: xícaras costumam estar em mesas de cozinha, então ele preenche a lacuna com o que normalmente existe ali.
- **Contagem e posições exatas:** perguntas como "Quantos pássaros há no céu?" ou "A chave está à esquerda do celular?" frequentemente recebem respostas erradas.
- **Detalhes minúsculos:** quando uma imagem grande é reduzida para caber no vision encoder, textos pequenos e objetos pequenos ficam borrados. Muitos VLMs mais recentes resolvem isso cortando uma imagem grande em vários blocos (tiles) e codificando cada bloco separadamente, mas isso consome ainda mais tokens.
- **Custo:** cada imagem adiciona centenas ou até milhares de tokens, tornando o modelo mais lento e mais caro.

Agora você já compreende como um Vision-Language Model (VLM) funciona.

## Perguntas Frequentes

### O modelo de linguagem dentro de um VLM enxerga os pixels da imagem?

Não. O modelo de linguagem nunca enxerga pixels. Ele vê apenas tokens. O vision encoder transforma os patches da imagem em vetores, e o projetor transforma esses vetores em tokens visuais que se parecem com tokens de palavras. O modelo de linguagem então lê os tokens visuais e os tokens de texto juntos como uma única sequência.

### Por que enviar uma imagem para um VLM custa mais do que enviar texto?

Uma imagem adiciona centenas ou até milhares de tokens à entrada. Por exemplo, uma imagem de 336 x 336 cortada em patches de 14 x 14 gera 576 tokens visuais — muito mais do que uma pergunta curta de 8 tokens. Mais tokens deixam o modelo mais lento e mais caro.

### Por que os VLMs têm dificuldade para ler textos pequenos em uma imagem grande?

Quando uma imagem grande é reduzida para caber no vision encoder, textos pequenos e objetos pequenos ficam borrados. Muitos VLMs mais recentes resolvem isso cortando a imagem grande em vários blocos (tiles) e codificando cada bloco isoladamente. Isso preserva os detalhes pequenos, mas consome ainda mais tokens.

### O vision encoder é treinado novamente quando construímos um VLM?

Geralmente não. Em uma receita simples como a do LLaVA, o vision encoder vem do CLIP e já está treinado. Ele permanece congelado enquanto o projetor é treinado primeiro e, depois, o projetor e o LLM são treinados juntos com imagens acompanhadas de perguntas e boas respostas. Esse reaproveitamento é o que mantém o treinamento de VLMs econômico.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/vision-language-model-vlm).
