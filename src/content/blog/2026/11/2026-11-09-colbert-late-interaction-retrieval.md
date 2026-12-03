---
title: "ColBERT: o que é e como funciona a recuperação por interação tardia"
description: "ColBERT é um método de recuperação que mantém a correspondência palavra por palavra de um reranker BERT, mas com velocidade para buscar milhões de passagens."
slug: colbert-late-interaction-retrieval
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/decoding-colbert.webp
imageCaption: "Diagrama explicativo do ColBERT e do mecanismo de recuperação por interação tardia (Late Interaction) com MaxSim."
comments: true
---

ColBERT é um método de recuperação que mantém a correspondência palavra por palavra de um reranker BERT lento, mas o torna rápido o suficiente para pesquisar milhões de passagens, usando um truque chamado interação tardia (*late interaction*).

Neste artigo, vamos aprender sobre o ColBERT, um método de recuperação que preserva a correspondência granular, palavra por palavra, de um reranker BERT lento, mas com velocidade suficiente para pesquisar milhões de passagens, usando o engenhoso truque da interação tardia.

Vamos abordar os seguintes tópicos:

- O que é o paper do ColBERT?
- Os blocos fundamentais que precisamos conhecer primeiro
- A visão geral: o que o ColBERT faz
- Os dois extremos antigos
- Interação tardia: a ideia central
- Codificando a consulta e o documento
- A operação MaxSim
- Por que máximo e não média
- Ranqueando documentos
- Treinamento: positivos e negativos
- A função de perda com números pequenos
- Recuperação rápida em escala
- O custo de um índice maior
- Os resultados
- Onde o ColBERT nos levou
- Resumo rápido

## O que é o paper do ColBERT?

**O ColBERT codifica a consulta e cada documento em um conjunto de vetores por token, separadamente, para que os documentos possam ser codificados com antecedência. No momento da busca, ele calcula a relevância com uma operação barata chamada MaxSim. Isso mantém o nível de detalhe por palavra de um reranker BERT lento, sendo rápido o suficiente para pesquisar milhões de passagens.**

O ColBERT foi introduzido em 2020 no paper *"ColBERT: Efficient and Effective Passage Search via Contextualized Late Interaction over BERT"*, de Omar Khattab e Matei Zaharia, em Stanford. O nome significa **Contextualized Late Interaction over BERT** (Interação Tardia Contextualizada sobre BERT).

O próprio BERT é um transformer apenas de codificador (*encoder-only*), a metade que lê um texto nas duas direções e constrói uma compreensão profunda de cada token presente nele. Temos um artigo detalhado sobre [Encoder vs Decoder em Transformers](https://outcomeschool.com/blog/encoder-vs-decoder-in-transformers) que explica como cada metade funciona.

## Os blocos fundamentais que precisamos conhecer primeiro

Antes de mergulhar no paper, precisamos conhecer alguns termos simples. Não se preocupe, cada um deles representa apenas uma ideia direta.

- **Token** — uma palavra ou subpalavra, a unidade que o modelo lê.
- **[Embedding](/blog/o-que-sao-embeddings)** — um vetor que captura o significado de um token.
- **[Similaridade de cosseno](/blog/similaridade-de-cosseno-embeddings)** — uma pontuação de -1 a 1 que indica o quão alinhados dois vetores estão. Para vetores de comprimento unitário, ela é igual ao produto escalar (*dot product*).
- **[Reranker](/blog/reranker-em-rag-como-funciona)** — um modelo que recalcula a pontuação de relevância de um pequeno conjunto de documentos candidatos.
- **Offline / online** — trabalho feito antecipadamente (offline) versus trabalho feito no momento da consulta (online).

Isso é tudo de que precisamos. Agora, vamos passar para a visão geral.

## A visão geral: o que o ColBERT faz

Antes de entrar nos detalhes, vamos ver o fluxo simples da entrada até a saída.

```text
   Documento ->  BERT  ->  conjunto de vetores por token   (feito OFFLINE, uma vez)

   Consulta  ->  BERT  ->  conjunto de vetores por token   (feito no momento da busca)
                                  |
                                  v
              pontuação barata de MaxSim entre os dois conjuntos  ->  relevância
```

Todo o truque é este: codificar a consulta e o documento **separadamente** em vetores por token, para que todos os documentos possam ser pré-computados offline. No momento da consulta, apenas uma etapa barata de pontuação é executada. Vamos decodificar por que esse é um meio-termo tão eficiente.

## Os dois extremos antigos

Antes do ColBERT, a recuperação baseada em BERT vinha em dois formatos, cada um com uma falha.

- **Cross-encoder (preciso, porém lento)**: envia a consulta e o documento **juntos** para o BERT, de modo que cada palavra da consulta presta atenção a cada palavra do documento. Muito preciso, mas o BERT precisa ser executado do zero para **cada** par consulta-documento. Nada pode ser pré-computado. Em milhões de passagens, isso é inviavelmente lento (o paper mediu um reranker BERT levando mais de 10 segundos por consulta).
- **Dual encoder de vetor único (rápido, porém impreciso)**: codifica toda a consulta em **um único** vetor e todo o documento em **um único** vetor, calculando depois um único produto escalar. Esse é o estilo DPR: rápido e pré-computável, mas comprimir uma passagem inteira em um só vetor perde o detalhe no nível das palavras, fazendo a qualidade cair.

Vamos colocar os dois lado a lado, junto com a abordagem proposta pelo ColBERT:

```text
  1. Cross-encoder  (preciso, lento)

     consulta + documento juntos  ->  BERT  ->  pontuação
     BERT roda uma vez por par, nada pode ser armazenado antes

  2. Dual encoder de vetor único  (rápido, impreciso)

     consulta   ->  BERT  ->  [ um vetor ]
                                          >--  um produto escalar  ->  pontuação
     documento  ->  BERT  ->  [ um vetor ]

  3. Interação tardia, ColBERT  (preciso e rápido)

     consulta   ->  BERT  ->  [ v1  v2  v3 ]
                                          >--  MaxSim  ->  pontuação
     documento  ->  BERT  ->  [ v1  v2  v3  v4  v5 ]
```

Aqui podemos ver a diferença com clareza. No primeiro caso, a consulta e o documento entram **juntos** no BERT, então nada pode ser armazenado antecipadamente. No segundo caso, entram separadamente, mas cada lado é espremido em um único vetor, perdendo o detalhe palavra por palavra. No terceiro caso, entram separadamente **e** cada lado mantém um vetor por token, entregando o melhor dos dois mundos.

O segundo modelo é o estilo por trás da maior parte da busca vetorial usada hoje. Temos um artigo detalhado sobre [como funciona a Busca Semântica](/blog/busca-semantica-como-funciona) que explica esse fluxo de vetor único passo a passo.

Portanto, a pergunta era: **podemos manter o detalhe por palavra do cross-encoder, mas ainda assim pré-computar os documentos como no dual encoder?** A terceira linha é a resposta, e vamos decodificá-la a seguir.

## Interação tardia: a ideia central

A resposta do ColBERT é a **interação tardia** (*late interaction*). Codifica-se a consulta e o documento em **conjuntos de vetores por token**, de forma separada. Como o codificador de documentos nunca vê a consulta, os vetores de cada documento podem ser calculados **uma única vez, offline**, e armazenados.

A interação no nível das palavras ainda acontece, mas de forma **tardia**: depois que ambos os lados já foram codificados, e por meio de uma operação barata em vez de dentro do BERT. Essa é a diferença em relação ao modelo de vetor único, que praticamente não tem interação no nível de tokens. O ColBERT mantém o princípio de que "cada palavra da consulta pode encontrar sua correspondência no documento", apenas executado de forma barata.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estes cargos:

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

## Codificando a consulta e o documento

Um único BERT é compartilhado para ambos os lados, sendo informado sobre qual é qual por meio de um token marcador:

- A **consulta** recebe um marcador `[Q]`. Consultas curtas são preenchidas (*padded*) com tokens `[MASK]` até atingir um comprimento fixo, e o BERT preenche essas posições com termos extras úteis — uma espécie de expansão de consulta aprendida (*learned query expansion*).
- O **documento** recebe um marcador `[D]`, e tokens de pontuação são descartados para economizar espaço.

Cada vetor de token é então projetado para um tamanho pequeno (128 números) e normalizado para comprimento unitário. Assim, um documento se torna uma **matriz** de vetores de tokens, e não um único vetor. Tornar os vetores unitários significa que a similaridade de cosseno passa a ser simplesmente um produto escalar:

```text
q1 = [0.6, 0.8, 0.0]   (comprimento = sqrt(0.36 + 0.64) = 1)
d1 = [0.8, 0.6, 0.0]   (comprimento = sqrt(0.64 + 0.36) = 1)

dot = 0.6*0.8 + 0.8*0.6 + 0.0*0.0 = 0.48 + 0.48 = 0.96
```

Como ambos têm comprimento unitário, esse `0.96` **é** a similaridade de cosseno entre eles.

Para aprender Tokenização, Embeddings e Arquitetura Transformer em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## A operação MaxSim

Agora chegamos ao coração do ColBERT: pontuar um documento com **MaxSim**. Esta é a única fórmula do paper:

```text
S(q, d) = soma sobre i de ( max sobre j de ( Eq_i · Ed_j ) )
```

Primeiro, vamos definir cada símbolo:

- `S(q, d)` é a pontuação de relevância do documento `d` para a consulta `q`
- `Eq_i` é o vetor do i-ésimo token da consulta
- `Ed_j` é o vetor do j-ésimo token do documento
- `·` é o produto escalar, que aqui **é** a similaridade de cosseno, pois normalizamos cada vetor para comprimento unitário na seção anterior
- `max sobre j` significa: para um token da consulta, pegue sua melhor correspondência entre todos os tokens do documento
- `soma sobre i` significa: some essas melhores correspondências ao longo de todos os tokens da consulta

Em palavras simples, a regra é: para **cada** token da consulta, encontre o token do documento que **melhor corresponde** a ele e, depois, **some** essas melhores correspondências.

Vamos calcular isso com uma consulta de 2 tokens e um documento de 3 tokens. Mantemos os mesmos `q1` e `d1` da seção anterior, então um dos números já é familiar. Nossos pequenos vetores, todos de comprimento unitário:

```text
Tokens da consulta          Tokens do documento
q1 = [0.6, 0.8, 0.0]        d1 = [0.8, 0.6, 0.0]
q2 = [0.0, 0.6, 0.8]        d2 = [0.0, 0.0, 1.0]
                            d3 = [1.0, 0.0, 0.0]
```

**Passo 1:** o produto escalar de cada token da consulta com cada token do documento, termo a termo.

```text
q1 · d1 = 0.6*0.8 + 0.8*0.6 + 0.0*0.0 = 0.48 + 0.48 + 0.00 = 0.96
q1 · d2 = 0.6*0.0 + 0.8*0.0 + 0.0*1.0 = 0.00 + 0.00 + 0.00 = 0.00
q1 · d3 = 0.6*1.0 + 0.8*0.0 + 0.0*0.0 = 0.60 + 0.00 + 0.00 = 0.60

q2 · d1 = 0.0*0.8 + 0.6*0.6 + 0.8*0.0 = 0.00 + 0.36 + 0.00 = 0.36
q2 · d2 = 0.0*0.0 + 0.6*0.0 + 0.8*1.0 = 0.00 + 0.00 + 0.80 = 0.80
q2 · d3 = 0.0*1.0 + 0.6*0.0 + 0.8*0.0 = 0.00 + 0.00 + 0.00 = 0.00
```

Colocando esses seis números em uma pequena tabela:

```text
              d1     d2     d3
   q1  ->  [ 0.96   0.00   0.60 ]
   q2  ->  [ 0.36   0.80   0.00 ]
```

**Passo 2:** pegue o máximo em cada linha, o que representa o melhor token do documento para cada token da consulta.

```text
   q1: max(0.96, 0.00, 0.60) = 0.96   (melhor correspondência é d1)
   q2: max(0.36, 0.80, 0.00) = 0.80   (melhor correspondência é d2)
```

**Passo 3:** some esses máximos.

```text
   score = 0.96 + 0.80 = 1.76
```

Portanto, o documento recebe a pontuação `1.76`. Em palavras: cada palavra da consulta encontrou seu melhor lar no documento (`q1` em `d1`, `q2` em `d2`), e somamos o quão bem cada palavra da consulta foi correspondida.

Aqui usamos vetores de 3 números, uma consulta de 2 tokens e um documento de 3 tokens apenas para facilitar o entendimento. No ColBERT real, cada vetor tem 128 números, a consulta é preenchida até 32 tokens e uma passagem pode chegar a algumas centenas de tokens; assim, a tabela acima se torna uma grade de 32 por 300 números. Os passos permanecem exatamente os mesmos.

Vamos olhar para a fórmula mais uma vez:

```text
S(q, d) = soma sobre i de ( max sobre j de ( Eq_i · Ed_j ) )
```

Agora cada parte dessa fórmula está clara. O produto escalar é a similaridade de um token da consulta com um token do documento, o `max` escolhe o melhor token do documento para aquele token da consulta, e a soma reúne essas melhores correspondências ao longo de toda a consulta.

## Por que máximo e não média

Por que usar o **máximo** sobre os tokens do documento, e não a média? Porque um documento é relevante se ele **contém** uma boa correspondência para uma palavra da consulta, mesmo que a maioria de suas outras palavras não tenha relação.

Vamos pegar a linha de `q1` que acabamos de calcular e testar as duas abordagens.

```text
Similaridades de q1 com o documento: [0.96, 0.00, 0.60]

MaxSim usa:    0.96        (recompensa a correspondência forte)
Média resulta: (0.96 + 0.00 + 0.60) / 3 = 1.56 / 3 = 0.52   (dilui a correspondência forte)
```

A média é pouco mais da metade do máximo, e a única coisa que a derrubou foi `d2`, um token que não tem nada a ver com a consulta. Agora imagine a mesma passagem com mais 200 tokens não relacionados. A média continuaria caindo em direção a zero, enquanto o máximo permaneceria em `0.96`.

O máximo captura a pergunta "o documento contém algum token que significa o mesmo que esta palavra da consulta?". Uma média afogaria aquela correspondência forte de `0.96` em meio a tokens irrelevantes. Por isso, o máximo é a escolha certa.

## Ranqueando documentos

Para ranquear, calculamos o MaxSim para cada candidato e ordenamos. Acima, pontuamos o documento A com `1.76`. Agora, considere um documento B com dois tokens:

```text
b1 = [1.0, 0.0, 0.0]
b2 = [0.8, 0.0, 0.6]
```

Os mesmos três passos, com os mesmos tokens de consulta:

```text
q1 · b1 = 0.6*1.0 + 0.8*0.0 + 0.0*0.0 = 0.60
q1 · b2 = 0.6*0.8 + 0.8*0.0 + 0.0*0.6 = 0.48
q2 · b1 = 0.0*1.0 + 0.6*0.0 + 0.8*0.0 = 0.00
q2 · b2 = 0.0*0.8 + 0.6*0.0 + 0.8*0.6 = 0.48

   q1: max(0.60, 0.48) = 0.60
   q2: max(0.00, 0.48) = 0.48

   score(B) = 0.60 + 0.48 = 1.08
```

Como `1.76 > 1.08`, o ColBERT ranqueia o documento A acima do documento B. Os máximos somados se transformam diretamente em um ranking. Repare por que B perdeu: nenhum de seus tokens é uma correspondência forte para `q2` — o melhor que ele oferece é `0.48`, enquanto o documento A tinha `d2` em `0.80`.

## Treinamento: positivos e negativos

Até aqui, aprendemos como o ColBERT pontua um documento. Agora a pergunta é: de onde vêm esses vetores? O BERT não sabe por conta própria que um token da consulta e um token do documento devem apontar na mesma direção. Ele precisa ser ensinado, e é ensinado por meio de exemplos.

O ColBERT é treinado em **triplas**, e cada tripla tem três partes:

```text
   <  q  ,  d+  ,  d-  >

   q   =  a consulta
   d+  =  uma passagem que RESPONDE à consulta        (o positivo)
   d-  =  uma passagem que NÃO responde à consulta    (o negativo)
```

Para uma tripla, executamos o MaxSim duas vezes — uma para `d+` e outra para `d-` — e obtemos duas pontuações. O objetivo do treinamento é simples de explicar: **fazer a pontuação do positivo ser maior do que a pontuação do negativo.**

Essa é a beleza dessa configuração de treinamento. Nunca dizemos ao modelo o que qualquer vetor individual deve ser. Apenas dizemos a ele qual dos dois documentos deve vencer. Ao longo de milhões de triplas, o BERT aprende gradualmente a posicionar um token da consulta e os tokens do documento que o respondem na mesma direção, que é exatamente o que torna possível `q1 · d1 = 0.96`.

Ensinar um modelo aproximando um exemplo positivo e afastando um negativo é a ideia central do [Aprendizado Contrastivo (Contrastive Learning)](https://outcomeschool.com/blog/contrastive-learning), e temos um artigo detalhado que aborda isso de ponta a ponta.

## A função de perda com números pequenos

Para transformar "o positivo deve vencer" em um número que o modelo possa reduzir, o ColBERT usa uma **função de perda de entropia cruzada softmax em pares** (*pairwise softmax [cross-entropy loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss)*) sobre as duas pontuações. Vamos calculá-la com os dois scores que já temos.

Suponha que `d+` seja o documento A, que pontuou `1.76`, e `d-` seja o documento B, que pontuou `1.08`.

**Passo 1:** eleve `e` à potência de cada pontuação.

```text
e^1.76 = 5.812
e^1.08 = 2.945
```

**Passo 2:** some os dois valores para obter o total.

```text
5.812 + 2.945 = 8.757
```

**Passo 3:** divida o valor do positivo pelo total. Essa é a probabilidade softmax de escolher o documento correto.

```text
p = 5.812 / 8.757 = 0.664
```

**Passo 4:** a perda (*loss*) é o logaritmo natural negativo dessa probabilidade.

```text
loss = -ln(0.664) = 0.41
```

Assim, a perda para essa tripla é `0.41`. Agora, vamos ver o que acontece depois que o treinamento afasta as duas pontuações — digamos que o positivo suba para `2.5` e o negativo caia para `0.5`:

```text
e^2.5 = 12.182
e^0.5 = 1.649

p    = 12.182 / (12.182 + 1.649) = 12.182 / 13.831 = 0.881
loss = -ln(0.881) = 0.13
```

A perda caiu de `0.41` para `0.13`. Aqui podemos ver que a perda só diminui quando a **diferença** entre o positivo e o negativo cresce. Essa única pressão, aplicada ao longo de milhões de triplas, é o que ensina cada vetor de token para onde apontar.

## Recuperação rápida em escala

O MaxSim não é apenas barato. Ele também é **amigável à poda** (*pruning-friendly*). Cada token da consulta pode procurar de forma independente seus tokens de documento mais próximos em um [índice vetorial](/blog/banco-de-dados-vetorial-vector-database), sem precisar pontuar cada documento. Isso permite que o ColBERT funcione em dois modos:

- **Reranking**: recalcula a pontuação dos melhores candidatos vindos de um primeiro estágio barato.
- **Recuperação ponta a ponta (*end-to-end*)**: indexa todos os vetores de tokens dos documentos e recupera diretamente entre milhões de passagens, em dois estágios (um filtro de [vizinhos mais próximos aproximados (ANN)](/blog/busca-ann-approximate-nearest-neighbor) seguido de MaxSim exato sobre os sobreviventes).

Isso é exatamente o que um cross-encoder não consegue fazer, porque sua representação do documento depende da consulta.

Temos um programa completo sobre RAG, Bancos de Dados Vetoriais e Embeddings. Confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School, onde também construímos um Tutor de IA do zero.

## O custo de um índice maior

Todo design tem um preço, e precisamos ser honestos sobre o preço que o ColBERT paga. Armazenar **um vetor por token** em vez de um vetor por passagem torna o índice muito maior.

Vamos calcular isso para uma única passagem de 100 tokens:

```text
Modelo de vetor único:  1 vetor     x 128 números =     128 números
ColBERT:                100 vetores x 128 números =  12.800 números
```

Isso significa 100 vezes mais armazenamento para a mesma passagem. Multiplique isso por 8,8 milhões de passagens e o índice para o MS MARCO chega a cerca de **154 GB**, enquanto um índice de vetor único para as mesmas passagens cabe em poucos gigabytes.

Portanto, o ColBERT compra sua precisão com espaço em disco.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Os resultados

O ColBERT praticamente igualou a qualidade de um reranker BERT completo por uma pequena fração do custo. No benchmark de passagens MS MARCO:

| Método | Qualidade (MRR@10) | Latência de reranking |
| --- | --- | --- |
| BERT reranker | 34.7 | ~10.700 ms |
| ColBERT (rerank) | 34.9 | ~61 ms |

O ColBERT foi cerca de **170 vezes mais rápido** com praticamente a mesma qualidade, usando muito menos computação. E executado de ponta a ponta sobre todas as 8,8 milhões de passagens, ele recuperou resultados em bem menos de um segundo com altíssimo *recall*, entregando uma qualidade muito superior à dos métodos baratos por palavra-chave e de vetor único.

## Onde o ColBERT nos levou

O ColBERT criou todo um paradigma de recuperação. Vamos decodificar seu legado, parte por parte.

- **Uma terceira opção.** A interação tardia (multivetor) hoje ocupa lugar ao lado dos modelos densos de vetor único (DPR), dos [vetores esparsos aprendidos](/blog/embeddings-esparsos-vs-densos) (SPLADE) e da [busca por palavras-chave](/blog/busca-hibrida-hybrid-search-rag) como um dos principais estilos de recuperação — um meio-termo mais preciso que o vetor único e muito mais barato que um reranker completo.
- **Índices menores.** O **ColBERTv2** atacou o problema de armazenamento diretamente com compressão residual, armazenando cada vetor como um centroide próximo mais uma pequena correção. Isso reduziu o índice do MS MARCO de cerca de 154 GB para aproximadamente 16 a 25 GB — uma redução de 6 a 10 vezes —, com qualidade ainda melhor que o original.
- **Serving mais rápido.** O **PLAID** tornou o ColBERTv2 prático em produção ao podar candidatos usando esses centroides antes mesmo de tocar nos vetores completos, reduzindo a latência para algumas dezenas de milissegundos.
- **Além do texto.** A ideia de interação tardia se espalhou para imagens. O **ColPali** executa MaxSim sobre os [patches](https://outcomeschool.com/blog/decoding-vision-transformer-vit) de uma **imagem** de documento (como uma captura de tela de página) contra os tokens da consulta, possibilitando recuperação visual de documentos com gráficos, tabelas e páginas escaneadas, sem sequer precisar extrair o texto.
- **Dentro de sistemas RAG.** Recuperadores de interação tardia são hoje um primeiro estágio comum em [Retrieval-Augmented Generation (RAG)](/blog/como-funciona-rag-retrieval-augmented-generation), onde a qualidade do que recuperamos define a qualidade do que o modelo responde.

Em tudo isso, a ideia central permanece: **manter a correspondência palavra por palavra, mas adiá-la para um MaxSim barato para que os documentos possam ser pré-computados e a busca continue rápida.**

## Resumo rápido

Decodificamos o paper do ColBERT parte por parte. Vamos recapitular cada ponto em uma linha.

- **ColBERT** codifica consulta e documento separadamente em vetores por token e depois pontua com um MaxSim barato.
- **Os dois extremos antigos**: cross-encoders são precisos, mas lentos demais para escalar; modelos de vetor único são rápidos, mas imprecisos.
- **Interação tardia**: manter a correspondência no nível de palavras, mas executá-la de forma tardia e barata para que os documentos sejam pré-computados offline.
- **Codificação**: um BERT compartilhado com marcadores `[Q]` e `[D]`, projetado para vetores unitários de 128 números (para que o cosseno seja igual ao produto escalar).
- **MaxSim**: `S(q, d) = soma sobre i de ( max sobre j de ( Eq_i · Ed_j ) )`, o que significa que, para cada token da consulta, pegamos seu token de documento mais compatível e somamos esses máximos.
- **Por que máximo**: recompensa um documento por conter uma correspondência forte (0.96), em vez de diluí-la com uma média (0.52).
- **Ranqueamento**: o documento A, com pontuação 1.76, vence o documento B, com 1.08.
- **Treinamento**: triplas de consulta, passagem positiva e passagem negativa, com o único objetivo de fazer o positivo pontuar mais alto.
- **A função de perda**: entropia cruzada softmax em pares, que caiu de 0.41 para 0.13 conforme a distância entre as duas pontuações aumentou.
- **Rápido em escala**: o MaxSim é amigável à poda, permitindo tanto reranking quanto recuperação ponta a ponta em milhões de passagens.
- **O custo**: um vetor por token torna o índice cerca de 100 vezes maior, em torno de 154 GB para o MS MARCO.
- **Os resultados**: praticamente a mesma qualidade de um reranker BERT (34.9 vs 34.7 MRR) com cerca de 170 vezes mais velocidade.
- **O legado**: interação tardia como um dos principais paradigmas de recuperação, ColBERTv2 para índices comprimidos, PLAID para serving rápido e ColPali para recuperação visual de documentos.

Agora decodificamos o ColBERT parte por parte e entendemos como adiar a correspondência palavra por palavra para um MaxSim barato preserva a precisão granular enquanto escala para milhões de passagens.

## Perguntas Frequentes

### Por que o ColBERT consegue pré-computar documentos enquanto um cross-encoder não consegue?

O ColBERT consegue pré-computar documentos porque seu codificador de documentos nunca vê a consulta. Assim, os vetores de tokens de cada documento são calculados uma única vez, offline, e armazenados. Já um cross-encoder envia a consulta e o documento juntos para o BERT, fazendo com que a representação do documento dependa da consulta e exigindo que o BERT rode novamente para cada par consulta-documento.

### O ColBERT é melhor do que um recuperador denso de vetor único?

O ColBERT é mais preciso, mas custa mais armazenamento. Um modelo de vetor único comprime uma passagem inteira em um só vetor e perde o detalhe no nível das palavras. O ColBERT mantém um vetor por token, o que torna o índice cerca de 100 vezes maior — em torno de 154 GB para o MS MARCO em vez de poucos gigabytes.

### O ColBERT pode ser usado como recuperador de primeiro estágio e não apenas como reranker?

Sim. O ColBERT pode fazer reranking dos melhores candidatos vindos de um primeiro estágio barato ou executar recuperação ponta a ponta sobre milhões de passagens. No modo ponta a ponta, ele usa primeiro um filtro de vizinhos mais próximos aproximados (ANN) e depois aplica o MaxSim exato nos sobreviventes. Isso funciona porque o MaxSim é amigável à poda.

### O ColBERT é usado em sistemas RAG?

Sim. Recuperadores de interação tardia são hoje um primeiro estágio comum em Retrieval-Augmented Generation (RAG). No RAG, a qualidade do que recuperamos determina a qualidade da resposta do modelo. O ColBERT mantém a correspondência no nível de palavras continuando rápido, o que o torna uma ótima escolha para essa etapa.

### A interação tardia funciona apenas para texto?

Não. A ideia de interação tardia se estendeu para imagens por meio do ColPali. O ColPali executa MaxSim sobre os patches de uma imagem de documento — como uma captura de tela de página — contra os tokens da consulta. Isso permite a recuperação visual de documentos contendo gráficos, tabelas e páginas escaneadas sem precisar extrair o texto.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/decoding-colbert).
