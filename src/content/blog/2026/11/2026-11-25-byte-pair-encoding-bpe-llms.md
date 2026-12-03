---
title: "Byte Pair Encoding (BPE): como funciona o algoritmo de tokenização em LLMs"
description: "BPE (Byte Pair Encoding) é o algoritmo de tokenização usado pela maioria dos LLMs, mesclando pares frequentes de caracteres para criar subpalavras comuns."
slug: byte-pair-encoding-bpe-llms
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/bpe-in-llms.webp
imageCaption: "Ilustração conceitual do algoritmo Byte Pair Encoding (BPE) quebrando textos em subpalavras para processamento em LLMs."
comments: true
---

BPE (Byte Pair Encoding) é o algoritmo de tokenização usado pela maioria dos Large Language Models (LLMs) modernos. Ele começa com caracteres individuais e continua mesclando o par de peças mais frequente até construir um vocabulário de subpalavras comuns.

Neste artigo, vamos aprender sobre **BPE (Byte Pair Encoding)** — o algoritmo de tokenização usado pela maioria dos Large Language Models (LLMs) modernos para quebrar textos em pedaços menores antes de processá-los.

Vamos entender o que é BPE, por que ele é necessário e como funciona passo a passo com um exemplo simples.

## O que é Tokenização?

Antes de entender o BPE, precisamos primeiro entender a [tokenização](/blog/tokenizacao-em-llms).

Quando digitamos uma frase como "Eu amo ensinar IA", nós enxergamos palavras. Porém, um modelo não entende palavras diretamente. Ele trabalha com números. Portanto, o primeiro passo é quebrar o texto em pequenos pedaços chamados **tokens**. Cada token é então convertido em um número. Esse processo de quebrar texto em tokens é chamado de [**tokenização**](/blog/tokenizacao-em-llms).

Pense nisso como uma barra de chocolate. A barra inteira é a frase. Cada pedacinho que você destaca é um token. O modelo processa vários tokens de uma só vez.

Agora, a pergunta é: como decidimos onde cortar? Quão grande ou pequeno deve ser cada token?

É aqui que entram em cena as diferentes abordagens de tokenização.

## O Problema: Como Quebrar Texto em Tokens?

Existem diferentes maneiras de quebrar texto em tokens. Vamos analisar as duas abordagens mais simples e entender por que elas não funcionam bem.

**Abordagem 1: Tokenização em Nível de Palavra (Word-Level)**

A ideia mais simples é tratar cada palavra como um token.

Para a frase "Eu amo ensinar", os tokens seriam: "Eu", "amo", "ensinar".

Isso parece fácil. Mas o problema dessa abordagem é que o modelo precisa conhecer todas as palavras do idioma. Pense nisso — existem centenas de milhares de palavras apenas em inglês. Além disso, há nomes próprios, termos técnicos, palavras de outros idiomas, erros de digitação e palavras novas sendo criadas todos os dias.

Se o modelo encontrar uma palavra que nunca viu antes — como "ChatGPT" ou "tokenização" —, ele não sabe o que fazer. Ele trata a palavra desconhecida inteira como um único token "desconhecido" (`unknown`) e perde todo o significado.

**Abordagem 2: Tokenização em Nível de Caractere (Character-Level)**

O outro extremo é tratar cada caractere como um token.

Para a frase "I love", os tokens seriam: "I", " ", "l", "o", "v", "e".

Agora o modelo consegue lidar com qualquer palavra — porque toda palavra é composta por caracteres, e o número de caracteres únicos é muito pequeno em comparação ao número de palavras. Por exemplo, o inglês tem apenas 26 letras. Mesmo incluindo dígitos, pontuação e espaços, o total continua muito pequeno. Nenhuma palavra é "desconhecida".

Porém, o problema dessa abordagem é que os tokens ficam pequenos demais. O modelo precisa processar muito mais tokens para o mesmo texto. Uma frase de 10 palavras pode virar mais de 50 tokens. Isso torna o treinamento muito lento e dificulta para o modelo compreender o significado — porque um único caractere como "l" carrega pouquíssimo significado por conta própria.

Precisávamos de uma solução que nos desse o melhor dos dois mundos — nem grande demais, nem pequena demais. É aí que o **BPE** entra em ação para resolver o problema.

## O que é BPE (Byte Pair Encoding)?

**BPE (Byte Pair Encoding)** é um algoritmo de tokenização que quebra o texto em pedaços que ficam em um meio-termo entre caracteres e palavras.

Ele funciona encontrando repetidamente o **par** mais comum de tokens adjacentes e mesclando-os em um só.

Assim, o BPE começa com caracteres individuais e continua mesclando os pares mais frequentes até construir um vocabulário de pedaços comuns — chamados de **subpalavras** (subwords). Essas subpalavras podem ser palavras completas (como "the"), partes de palavras (como "ing", "un", "tion") ou até caracteres isolados.

Pense nisso como aprender taquigrafia. Quando você começa a fazer anotações, escreve cada letra. Mas, com o tempo, percebe que algumas combinações aparecem com muita frequência — como "ing" ou "tion". Então, você cria atalhos para elas. O BPE faz exatamente a mesma coisa de forma automática.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço, você pode migrar para essas funções:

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Como o BPE Funciona: Passo a Passo

A melhor maneira de aprender isso é por meio de um exemplo.

Suponha que temos o seguinte texto a partir do qual queremos construir nosso vocabulário:

```text
low low low low low
lower lower
newest newest newest newest newest newest
widest widest widest
```

Para facilitar o entendimento, vamos contar as frequências das palavras:

- "low" aparece 5 vezes
- "lower" aparece 2 vezes
- "newest" aparece 6 vezes
- "widest" aparece 3 vezes

### Passo 1: Comece com Caracteres

Começamos quebrando cada palavra em caracteres individuais. Também adicionamos um símbolo especial de fim de palavra "_" ao final de cada palavra para que o modelo saiba onde as palavras terminam.

```text
l o w _        (frequência: 5)
l o w e r _    (frequência: 2)
n e w e s t _  (frequência: 6)
w i d e s t _  (frequência: 3)
```

Nosso vocabulário inicial é composto por todos os caracteres individuais: `{l, o, w, e, r, n, s, t, i, d, _}`

### Passo 2: Encontre o Par Mais Frequente

Agora, observamos todos os pares de tokens adjacentes em todo o nosso texto e contamos com que frequência cada par aparece.

Para facilitar o entendimento, vamos contar alguns pares importantes:

- "e s" aparece em "newest" (6 vezes) e "widest" (3 vezes) = 9 vezes
- "s t" aparece em "newest" (6 vezes) e "widest" (3 vezes) = 9 vezes
- "t _" aparece em "newest" (6 vezes) e "widest" (3 vezes) = 9 vezes
- "l o" aparece em "low" (5 vezes) e "lower" (2 vezes) = 7 vezes
- "o w" aparece em "low" (5 vezes) e "lower" (2 vezes) = 7 vezes

O par mais frequente é "e s", com 9 ocorrências. Nós mesclamos esse par em um único token "es".

### Passo 3: Mescle e Atualize

Depois de mesclar "e s" em "es", nossas palavras agora ficam assim:

```text
l o w _         (frequência: 5)
l o w e r _     (frequência: 2)
n e w es t _    (frequência: 6)
w i d es t _    (frequência: 3)
```

Nosso vocabulário agora é: `{l, o, w, e, r, n, s, t, i, d, _, es}`

Aqui, podemos ver que "e" e "s" foram mesclados em "es" em todos os lugares onde apareciam juntos.

### Passo 4: Repita

Repetimos o mesmo processo. Encontramos o próximo par mais frequente. Agora "es t" aparece 9 vezes (6 de "newest" e 3 de "widest"). Nós o mesclamos em "est".

```text
l o w _         (frequência: 5)
l o w e r _     (frequência: 2)
n e w est _     (frequência: 6)
w i d est _     (frequência: 3)
```

Vocabulário: `{l, o, w, e, r, n, s, t, i, d, _, es, est}`

Continuamos repetindo esse processo. A próxima mesclagem poderia ser "est _" em "est_". Depois "l o" em "lo". Depois "lo w" em "low". E assim por diante.

A cada mesclagem, nosso vocabulário cresce em um token, e nosso texto passa a ser representado usando menos pedaços e pedaços maiores.

### Passo 5: Pare Quando Concluir

Continuamos mesclando até atingir o **tamanho de vocabulário** desejado. Esse tamanho é um número que escolhemos antecipadamente. LLMs modernos normalmente usam tamanhos de vocabulário entre 32.000 e 256.000 tokens. Por exemplo, o LLaMA 3 usa um vocabulário de cerca de 128 mil tokens, enquanto o Gemma usa cerca de 256 mil tokens.

O vocabulário final contém uma mistura de:

- Palavras completas comuns, como "the", "is", "and"
- Subpalavras comuns, como "ing", "tion", "est", "un"
- Caracteres individuais para combinações raras

É assim que o BPE constrói seu vocabulário.

## Como o BPE Tokeniza Novos Textos

Assim que o BPE termina o treinamento, ele possui duas coisas: um vocabulário e uma **lista ordenada de regras de mesclagem** (merge rules). A ordem importa. Durante o treinamento, o BPE aprendeu essas mesclagens em uma sequência específica — primeiro "e s" em "es", depois "es t" em "est", depois "l o" em "lo", e assim por diante. Essa sequência exata é salva.

Agora, quando o BPE precisa tokenizar um texto novo, ele não faz apenas uma busca simples por subpalavras no vocabulário. Em vez disso, ele **reproduz as mesmas regras de mesclagem na exata ordem em que foram aprendidas durante o treinamento**.

Vamos supor que queremos tokenizar a palavra "lowest". Veja como funciona:

**Início:** Quebre a palavra em caracteres individuais: `l o w e s t`

**Aplique a regra de mesclagem 1** ("e s" em "es"): `l o w es t`

**Aplique a regra de mesclagem 2** ("es t" em "est"): `l o w est`

**Aplique a regra de mesclagem 3** ("l o" em "lo"): `lo w est`

**Aplique a regra de mesclagem 4** ("lo w" em "low"): `low est`

Resultado: "lowest" é tokenizada como `["low", "est"]`.

De forma semelhante, para a palavra "newer":

**Início:** `n e w e r`

As regras de mesclagem são aplicadas em ordem. As regras que correspondem a pares adjacentes nessa palavra vão sendo aplicadas passo a passo, produzindo no final: `["new", "er"]`.

Para uma palavra rara como "widestness":

**Início:** `w i d e s t n e s s`

As regras de mesclagem são aplicadas em ordem. Mesclagens comuns como "e s" em "es" e "es t" em "est" serão acionadas quando houver correspondência. Os caracteres restantes ficam como pedaços menores. A palavra é quebrada em subpalavras conhecidas do vocabulário.

**Por que a ordem importa?** Porque diferentes ordens de mesclagem podem produzir resultados diferentes. Se fizéssemos apenas uma busca gulosa (greedy lookup) — tentando encontrar as maiores subpalavras correspondentes no vocabulário —, poderíamos obter tokenizações diferentes daquelas que o modelo espera. Ao reproduzir as regras de mesclagem na exata ordem de treinamento, obtemos tokenizações consistentes e corretas todas as vezes.

Essa é a beleza do BPE. Ele nunca encontra uma palavra completamente desconhecida. Mesmo que uma palavra nunca tenha sido vista antes, o BPE consegue quebrá-la em pedaços menores aplicando as regras de mesclagem. No pior caso, ele recorre a caracteres individuais — mas isso raramente acontece em idiomas comuns. Problema resolvido.

É assim que o BPE tokeniza novos textos.

Se quisermos nos aprofundar em Tokenização e no funcionamento interno de LLMs, e construir um Large Language Model (LLM) do zero, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Por que o BPE é Usado em LLMs Modernos

O BPE é o algoritmo de tokenização utilizado pela maioria dos LLMs modernos. Veja os motivos:

**Lida com palavras desconhecidas:** O BPE consegue tokenizar qualquer palavra, mesmo palavras que nunca viu antes, quebrando-as em subpalavras conhecidas. Nenhuma palavra é completamente "desconhecida".

**Tamanho de vocabulário eficiente:** Em vez de precisar de milhões de entradas para cada palavra possível, o BPE cria um vocabulário compacto de 32.000 a 256.000 tokens capaz de representar qualquer texto. Isso facilita muito a nossa vida.

**Equilibra significado e eficiência:** Palavras comuns como "the" e "is" são mantidas como tokens únicos — rápidos de processar e cheios de significado. Palavras raras são quebradas em subpalavras — ainda compreensíveis e gerenciáveis. Isso nos dá o melhor dos dois mundos.

**Funciona em diversos idiomas:** O BPE opera no nível de caracteres (ou bytes), portanto consegue lidar com qualquer idioma, qualquer sistema de escrita e quaisquer caracteres especiais. O mesmo algoritmo funciona para inglês, chinês, árabe e código-fonte, sem nenhuma alteração no algoritmo em si.

Os modelos usam variantes do BPE, mas a ideia central permanece a mesma — o BPE ou suas variantes estão no coração de como os LLMs modernos leem e processam textos.

Assim que o texto é dividido em tokens, o Transformer assume o controle. Temos um artigo detalhado sobre [Encoder vs Decoder em Transformers](https://outcomeschool.com/blog/encoder-vs-decoder-in-transformers) que explica os dois blocos responsáveis por processar esses tokens.

Agora, entendemos o que é BPE (Byte Pair Encoding) e como ele funciona.

**Mantenha-se atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Perguntas Frequentes

### O BPE é melhor do que a tokenização em nível de palavra?

Sim. A tokenização em nível de palavra exige que o modelo conheça cada palavra, e uma palavra nunca vista como "ChatGPT" se torna um único token "desconhecido" que perde todo o significado. O BPE quebra essa palavra em subpalavras conhecidas. Assim, nenhuma palavra é completamente desconhecida.

### Por que não usar apenas tokenização em nível de caractere?

A tokenização em nível de caractere torna os tokens pequenos demais. Uma frase de 10 palavras pode virar mais de 50 tokens, o que deixa o treinamento muito lento. Também torna mais difícil para o modelo compreender o significado, pois um único caractere carrega pouquíssimo significado por si só. O BPE fica no meio-termo entre caracteres e palavras.

### Qual tamanho de vocabulário os LLMs usam com o BPE?

LLMs modernos costumam usar tamanhos de vocabulário entre 32.000 e 256.000 tokens. Esse tamanho é um número escolhido previamente, e o BPE continua mesclando pares até atingi-lo. Por exemplo, o LLaMA 3 usa cerca de 128 mil tokens, enquanto o Gemma usa cerca de 256 mil tokens.

### O BPE usa uma busca gulosa pela maior correspondência para tokenizar novos textos?

Não. O BPE reproduz a lista ordenada de regras de mesclagem na mesma sequência em que foram aprendidas durante o treinamento. Uma busca gulosa pelas maiores subpalavras correspondentes poderia gerar tokenizações diferentes das que o modelo espera. Reproduzir as mesclagens em ordem garante tokenizações consistentes e corretas todas as vezes.

### O BPE pode falhar ao tokenizar uma palavra?

Não. O BPE consegue quebrar qualquer palavra, mesmo uma que nunca tenha visto antes, em pedaços menores aplicando as regras de mesclagem. No pior cenário, ele recorre a caracteres individuais. Isso raramente ocorre em idiomas comuns.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/bpe-in-llms).
