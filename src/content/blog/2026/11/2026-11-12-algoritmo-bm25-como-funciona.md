---
title: "Algoritmo BM25: como funciona o ranqueamento lexical em buscas e RAG"
description: "Entenda como o algoritmo BM25 ranqueia documentos em buscas e RAG usando frequência de termos, raridade (IDF), saturação e normalização de tamanho."
slug: algoritmo-bm25-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/bm25.webp
imageCaption: "Representação visual do algoritmo BM25 combinando IDF, saturação de frequência e normalização de tamanho no ranqueamento lexical"
comments: true
---

BM25 é uma fórmula de pontuação que mecanismos de busca utilizam para ranquear documentos em resposta a uma consulta. Ele atribui uma pontuação mais alta a um documento quando este contém as palavras da consulta várias vezes, quando essas palavras são raras em toda a coleção de documentos e quando o documento não é desnecessariamente longo.

Neste artigo, vamos aprender como o BM25 funciona. Também veremos por que a simples contagem de palavras falha, como o BM25 recompensa palavras raras usando IDF, como ele limita palavras repetidas usando saturação, como trata documentos longos e curtos de forma justa por meio da normalização de comprimento, um exemplo completo resolvido passo a passo com código em Python e onde o BM25 funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O problema: ranquear documentos para uma consulta
- A abordagem simples: contar palavras
- O que é BM25?
- Ideia 1: Palavras raras importam mais (IDF)
- Ideia 2: Repetir uma palavra tem limite (saturação)
- Ideia 3: Documentos longos não devem vencer injustamente (normalização de tamanho)
- A fórmula completa do BM25
- Um exemplo completo passo a passo
- BM25 em código Python
- O que k1 e b controlam?
- TF-IDF vs BM25
- Onde o BM25 funciona bem e onde falha

## O problema: ranquear documentos para uma consulta

Antes de mergulhar no BM25, precisamos entender o problema que ele resolve.

Imagine que temos uma biblioteca com um milhão de artigos. Alguém digita "ração de gato" na caixa de busca. Muitos artigos contêm essas palavras. Alguns tratam exatamente de ração de gato. Outros apenas mencionam um gato uma única vez. Alguns falam sobre ração de cachorro.

Precisamos mostrar os melhores resultados no topo. Portanto, precisamos de uma maneira de atribuir a cada artigo uma **pontuação** que indique o quão bem ele corresponde à busca. Em seguida, ordenamos os resultados por essa pontuação.

Isso é chamado de **ranqueamento**. O BM25 é uma das formas mais famosas de fazer ranqueamento. Ele é utilizado dentro de ferramentas de busca como o Elasticsearch e também em sistemas de [RAG](/blog/como-funciona-rag-retrieval-augmented-generation) para encontrar o texto certo a ser entregue a um LLM.

## A abordagem simples: contar palavras

A ideia mais natural é: contar quantas vezes os termos da consulta aparecem em cada documento. Quanto maior a contagem, maior a pontuação.

Essa contagem é chamada de **frequência do termo** (term frequency). Se "gato" aparece 3 vezes em um documento, a frequência do termo "gato" nesse documento é 3.

Parece razoável, mas surgem os seguintes problemas:

- **Problema 1:** Palavras comuns vencem. Suponha que a consulta seja "o gato". A palavra "o" aparece em praticamente todos os documentos inúmeras vezes. Assim, documentos cheios da palavra "o" vão vencer, mesmo que não falem sobre gatos.
- **Problema 2:** Repetição excessiva vence. Uma página de spam que escreve "gato gato gato gato gato" 100 vezes vai superar uma página genuína sobre gatos.
- **Problema 3:** Documentos longos vencem. Um livro de 50 páginas naturalmente contém a palavra "gato" mais vezes do que um artigo de 1 parágrafo, mesmo que o artigo seja muito mais focado em gatos.

É aí que entra o BM25 para resolver o problema. Ele corrige cada uma dessas três falhas com uma ideia específica.

## O que é BM25?

**BM25 é uma fórmula de ranqueamento que calcula a relevância de um documento para uma consulta com base na frequência com que os termos da consulta aparecem no documento, no quão raros esses termos são em toda a coleção e no tamanho do documento.**

BM significa **Best Matching** (Melhor Correspondência), e 25 é simplesmente o número da versão. Ele surgiu do trabalho de Stephen Robertson, Karen Spärck Jones e outros pesquisadores no sistema de busca Okapi na década de 1990. Por isso, também é conhecido como **Okapi BM25**.

O ponto importante é que o BM25 não compreende significado. Ele apenas analisa palavras e contagens. Buscar por significado é um método diferente, e temos um artigo detalhado sobre [Busca Semântica](/blog/busca-semantica-como-funciona) que explica como isso funciona.

Vamos entender as três ideias uma por uma.

## Ideia 1: Palavras raras importam mais (IDF)

Se pesquisarmos "o gato", qual palavra diz mais sobre o que queremos? Claramente "gato". A palavra "o" está em toda parte, portanto não informa quase nada.

**Palavras raras carregam mais informação do que palavras comuns.**

O BM25 mede o quão raro um termo é usando o **IDF**, sigla para **Inverse Document Frequency** (Frequência Inversa de Documento).

- **Frequência de documento** é o número de documentos que contêm o termo.
- **Inversa** significa que invertemos essa lógica. Menos documentos com o termo resultam em um IDF mais alto.

O BM25 comumente utiliza esta fórmula de IDF:

```text
IDF(termo) = ln( (N - n + 0.5) / (n + 0.5) + 1 )

N  = número total de documentos
n  = número de documentos que contêm o termo
ln = logaritmo natural
```

Vamos observar o comportamento dessa fórmula:

- Se um termo aparece em pouquíssimos documentos, `n` é pequeno, logo o IDF é grande.
- Se um termo aparece em quase todos os documentos, `n` fica próximo de `N`, logo o IDF fica próximo de zero.

O `ln` (logaritmo) apenas impede que os números fiquem grandes demais. Os valores `0.5` são pequenos ajustes que mantêm a fórmula segura quando `n` é 0. O `+ 1` na parte interna garante que o IDF nunca fique abaixo de zero.

Suponha que tenhamos 1.000 documentos:

```text
"o"    aparece em 990 documentos -> IDF = 0.01   (quase inútil)
"gato" aparece em 20 documentos  -> IDF = 3.89   (muito útil)
```

Problema 1 resolvido. Palavras comuns agora quase não contam na pontuação.

## Ideia 2: Repetir uma palavra tem limite (saturação)

Agora, vamos resolver o problema do spam.

Se um documento menciona "gato" uma vez, ele fala um pouco sobre gatos. Se menciona "gato" 5 vezes, ele claramente trata de gatos. Mas se menciona "gato" 100 vezes, será que ele é 20 vezes mais sobre gatos do que o documento que mencionou 5 vezes? Não. A partir de certo ponto, mais repetições não acrescentam nenhuma informação nova.

Vamos pegar um exemplo do mundo real. A primeira fatia de pizza nos deixa muito felizes. A segunda também nos deixa felizes. Na décima fatia, uma fatia extra não adiciona praticamente nenhuma felicidade. Isso é chamado de **saturação**.

O BM25 usa essa ideia. A pontuação da frequência do termo cresce rapidamente no início e depois se estabiliza. Ele usa um parâmetro chamado **k1** para controlar a velocidade com que essa curva se achata. Um valor comum é `k1 = 1.2`.

Ignorando o tamanho do documento por enquanto, a parte da frequência do termo fica assim:

```text
Parte TF = f * (k1 + 1) / (f + k1)

f = quantas vezes o termo aparece no documento
```

Vamos observar os números com `k1 = 1.2`:

```text
f = 1    -> 1.00
f = 2    -> 1.38
f = 3    -> 1.57
f = 5    -> 1.77
f = 10   -> 1.96
f = 100  -> 2.17
```

Aqui podemos ver que ir de 1 para 2 adiciona bastante pontuação, mas ir de 10 para 100 adiciona muito pouco. O valor nunca ultrapassa `k1 + 1`, que neste caso é 2,2.

Problema 2 resolvido. Escrever uma palavra 100 vezes não ajuda muito.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School ajuda você a chegar lá.

## Ideia 3: Documentos longos não devem vencer injustamente (normalização de tamanho)

Agora, o último problema: documentos longos.

Suponha que dois documentos mencionem "gato" 2 vezes. Um deles tem 10 palavras. O outro tem 1.000 palavras. No documento curto, gatos representam grande parte do texto. No documento longo, gatos são apenas uma pequena menção.

**A mesma contagem significa mais em um documento curto do que em um documento longo.**

O BM25 lida com isso comparando o tamanho do documento com o **tamanho médio dos documentos** na coleção. Esse ajuste é chamado de **normalização de tamanho** (length normalization).

Ele utiliza outro parâmetro chamado **b**, que é um número entre 0 e 1. Um valor comum é `b = 0.75`.

```text
fator de tamanho = 1 - b + b * (tamanho do documento / tamanho médio)
```

Vamos ver o que isso faz:

- Se o documento tiver exatamente o tamanho médio, o fator é 1. Nenhuma alteração.
- Se o documento for mais longo que a média, o fator é maior que 1, o que reduz a pontuação.
- Se o documento for mais curto que a média, o fator é menor que 1, o que aumenta a pontuação.

O parâmetro `b` controla o quão forte é esse efeito. Com `b = 0`, o tamanho do documento é completamente ignorado. Com `b = 1`, o tamanho tem efeito total.

Problema 3 resolvido.

## A fórmula completa do BM25

Agora temos todas as três ideias. Vamos juntá-las.

Para cada termo da consulta, o BM25 calcula:

```text
pontuação do termo = IDF(termo) * ( f * (k1 + 1) ) / ( f + k1 * (1 - b + b * |D| / avgdl) )

f      = quantas vezes o termo aparece no documento D
|D|    = tamanho do documento D (número de palavras)
avgdl  = tamanho médio dos documentos na coleção
k1     = parâmetro de saturação (comumente 1.2)
b      = parâmetro de tamanho (comumente 0.75)
```

Em seguida, ele soma as pontuações de todos os termos da consulta:

```text
BM25(documento, consulta) = soma das pontuações para cada termo na consulta
```

Aqui podemos notar que o fator de tamanho fica dentro do denominador, ao lado de `k1`. Portanto, um documento longo faz com que a pontuação se achate mais rápido. Ele precisa de mais repetições para alcançar a mesma pontuação de um documento curto.

Assim, para cada palavra da consulta, o BM25 combina três elementos:

**pontuação do termo = quão rara é a palavra * quão frequentemente ela aparece (com um limite e um ajuste pelo tamanho)**

## Um exemplo completo passo a passo

A melhor forma de aprender isso é analisando um exemplo prático.

Suponha que nossa coleção tenha apenas 4 documentos:

```text
D1: "the cat eats cat food"                  (5 palavras)
D2: "dog food is cheap"                      (4 palavras)
D3: "the cat sat on the mat near the door"   (9 palavras)
D4: "fresh food for every pet"               (5 palavras)
```

A consulta é `"cat food"`. Vamos usar `k1 = 1.2` e `b = 0.75`.

**Passo 1:** Calculamos os valores básicos.

```text
N = 4 documentos
avgdl = (5 + 4 + 9 + 5) / 4 = 5.75 palavras
```

**Passo 2:** Calculamos o IDF de cada termo da consulta.

`"cat"` aparece em D1 e D3, então `n = 2`. `"food"` aparece em D1, D2 e D4, então `n = 3`.

```text
IDF(cat)  = ln( (4 - 2 + 0.5) / (2 + 0.5) + 1 ) = ln(2.00) = 0.69
IDF(food) = ln( (4 - 3 + 0.5) / (3 + 0.5) + 1 ) = ln(1.43) = 0.36
```

Aqui vemos que `"cat"` é mais raro, portanto recebe quase o dobro do peso de `"food"`.

**Passo 3:** Calculamos a parte TF para cada documento e termo.

```text
D1: cat f=2 -> 1.43,  food f=1 -> 1.06
D2: cat f=0 -> 0,     food f=1 -> 1.14
D3: cat f=1 -> 0.81,  food f=0 -> 0
D4: cat f=0 -> 0,     food f=1 -> 1.06
```

Aqui podemos notar algo interessante. `"food"` aparece uma vez em D2, D4 e D1. Mas D2 recebe 1,14, enquanto D1 e D4 recebem 1,06. Por quê? Porque D2 é mais curto (4 palavras) do que D1 e D4 (5 palavras). A normalização de tamanho está funcionando.

Da mesma forma, `"cat"` aparece uma vez em D3, mas D3 recebe apenas 0,81 porque é um documento longo (9 palavras).

**Passo 4:** Multiplicamos pelo IDF e somamos.

```text
D1: 0.69 x 1.43 + 0.36 x 1.06 = 0.99 + 0.38 = 1.37
D2: 0.36 x 1.14               = 0.41
D3: 0.69 x 0.81               = 0.56
D4: 0.36 x 1.06               = 0.38
```

**Passo 5:** Ranqueamos os documentos.

```text
1º: D1 (1.37)  "the cat eats cat food"
2º: D3 (0.56)  "the cat sat on the mat near the door"
3º: D2 (0.41)  "dog food is cheap"
4º: D4 (0.38)  "fresh food for every pet"
```

Isso faz total sentido. D1 contém ambas as palavras, então vence com folga. D3 fica em segundo lugar porque `"cat"` é a palavra mais rara e importante. D2 supera D4 apenas por ser mais curto.

É assim que o BM25 ranqueia documentos.

## BM25 em código Python

Agora, vamos ver o código para o mesmo exemplo. Podemos escrevê-lo da seguinte forma:

```python
import math

docs = [
    "the cat eats cat food",
    "dog food is cheap",
    "the cat sat on the mat near the door",
    "fresh food for every pet",
]
query = "cat food"
k1, b = 1.2, 0.75

tokenized = [d.split() for d in docs]
N = len(tokenized)
avgdl = sum(len(d) for d in tokenized) / N

def idf(term):
    n = sum(1 for d in tokenized if term in d)
    return math.log((N - n + 0.5) / (n + 0.5) + 1)

def bm25(doc):
    score = 0.0
    for term in query.split():
        f = doc.count(term)
        tf_part = f * (k1 + 1) / (f + k1 * (1 - b + b * len(doc) / avgdl))
        score += idf(term) * tf_part
    return score

for i, doc in enumerate(tokenized, 1):
    print(f"D{i}: {bm25(doc):.2f}")
```

Aqui temos:

- `tokenized` divide cada documento em uma lista de palavras.
- `N` é o número de documentos e `avgdl` é o tamanho médio.
- `idf(term)` conta quantos documentos contêm o termo e aplica a fórmula de IDF.
- `bm25(doc)` percorre os termos da consulta, conta cada termo no documento, aplica a saturação e o fator de tamanho, multiplica pelo IDF e soma tudo.

O código exibirá a seguinte saída:

```text
D1: 1.37
D2: 0.41
D3: 0.56
D4: 0.38
```

Funciona perfeitamente e coincide exatamente com o nosso cálculo manual.

**Observação:** Mecanismos de busca reais não percorrem todos os documentos dessa maneira. Eles constroem um **[índice invertido](/blog/indice-invertido-como-funciona)** primeiro. Um índice invertido é como o índice remissivo no final de um livro. Para cada palavra, ele armazena a lista de documentos que a contêm, junto com as contagens. Assim, para `"cat food"`, o mecanismo olha apenas os documentos na lista de `"cat"` e na lista de `"food"`. É por isso que a busca com BM25 é muito rápida, mesmo em milhões de documentos.

**Fique por dentro:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## O que k1 e b controlam?

Vamos resumir os dois parâmetros:

- **k1** controla a saturação. Um `k1` pequeno significa que a repetição para de ajudar muito rapidamente. Um `k1` grande significa que a repetição continua ajudando por mais tempo. Com `k1 = 0`, apenas a presença da palavra importa, não a contagem. Valores comuns ficam entre 1.2 e 2.0.
- **b** controla a normalização de tamanho. Com `b = 0`, o tamanho é ignorado. Com `b = 1`, o tamanho tem peso total. O valor comum é 0.75.

Na maior parte do tempo, os valores padrão funcionam bem. Nós os alteramos apenas quando testamos nos nossos próprios dados e observamos uma melhoria clara.

## TF-IDF vs BM25

O BM25 é frequentemente comparado a um método mais antigo chamado **TF-IDF**, que simplesmente multiplica a frequência do termo pelo IDF.

A tabela abaixo resume as diferenças entre TF-IDF e BM25 para facilitar o entendimento:

| Aspecto | TF-IDF | BM25 |
| --- | --- | --- |
| Recompensa palavras raras | Sim, com IDF | Sim, com IDF |
| Efeito de repetir uma palavra | Continua crescendo (geralmente suavizado com log, mas sem limite rígido) | Se achata em direção a um limite fixo (saturação) |
| Lida com o tamanho do documento | Geralmente por meio de uma normalização separada | Integrado na fórmula, controlado por `b` |
| Parâmetros para ajustar | Quase nenhum | `k1` e `b` |
| Qualidade do ranqueamento | Boa | Geralmente superior, padrão comum em mecanismos de busca |

## Onde o BM25 funciona bem e onde falha

**Vantagens:**

- É rápido, mesmo em milhões de documentos, graças ao índice invertido.
- Não precisa de treinamento nem de GPU.
- É excelente em correspondências exatas, como códigos de produtos, mensagens de erro, nomes e termos técnicos raros.
- É fácil explicar por que um documento ficou bem ranqueado.

**Desvantagens:**

- Não entende significado. Uma busca por "carro" não encontrará um documento que diga apenas "automóvel".
- Ignora a ordem das palavras. "cachorro morde homem" e "homem morde cachorro" parecem idênticos para ele.
- Não entende que "não é bom" é diferente de "bom".

É por isso que sistemas de busca modernos costumam usar **[busca híbrida](/blog/busca-hibrida-hybrid-search-rag)**. Eles executam o BM25 para correspondência exata de palavras junto com a **[busca vetorial](/blog/banco-de-dados-vetorial-vector-database)** (que encontra textos com significado semelhante usando [embeddings](/blog/o-que-sao-embeddings)) e depois combinam ambos os resultados. O BM25 captura as palavras exatas; a busca vetorial captura o significado. Temos um artigo detalhado sobre [como embeddings esparsos e densos diferem](/blog/embeddings-esparsos-vs-densos) que compara esses dois tipos de busca lado a lado.

Agora você já deve ter entendido como o BM25 funciona, como ele pontua documentos e onde ele se destaca ou encontra limitações.

Para dominar RAG, Bancos de Dados Vetoriais e Embeddings, e construir um AI Tutor do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Perguntas Frequentes

### O que significa BM em BM25?

BM significa Best Matching (Melhor Correspondência), e 25 é simplesmente o número da versão. O BM25 surgiu do trabalho de Stephen Robertson, Karen Spärck Jones e outros pesquisadores no sistema de busca Okapi na década de 1990. Por isso, também é chamado de Okapi BM25.

### O BM25 precisa de treinamento ou de GPU?

Não. O BM25 não precisa de treinamento nem de GPU. Ele apenas analisa palavras e contagens usando uma fórmula fixa com dois parâmetros, `k1` e `b`. Na maior parte do tempo, os valores padrão desses parâmetros funcionam bem, e só os ajustamos quando testamos nos nossos próprios dados e vemos uma melhoria clara.

### Por que a busca com BM25 é rápida em milhões de documentos?

A busca com BM25 é rápida porque mecanismos de busca reais constroem primeiro um índice invertido. Para cada palavra, o índice invertido armazena a lista de documentos que a contêm, junto com as contagens. Assim, o mecanismo analisa apenas os documentos presentes nas listas das palavras da consulta, em vez de percorrer toda a base.

### O BM25 consegue encontrar documentos que usam sinônimos?

Não. O BM25 não entende significado, portanto uma busca por "carro" não corresponderá a um documento que contenha apenas "automóvel". É por isso que sistemas modernos de busca frequentemente combinam o BM25 com busca vetorial, que encontra textos com significado semelhante usando embeddings. O BM25 captura as palavras exatas e a busca vetorial captura o significado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/bm25).
