---
title: "One-Hot Encoding: o que é e como funciona em Machine Learning"
description: "One-Hot Encoding transforma categorias ou palavras em listas numéricas onde apenas uma posição vale 1 e as demais valem 0, indicando a categoria."
slug: one-hot-encoding-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/one-hot-encoding.webp
imageCaption: "Representação visual do One-Hot Encoding convertendo categorias em vetores binários para modelos de Machine Learning."
comments: true
---

O One-Hot Encoding é uma forma de transformar uma categoria, como uma cor ou uma palavra, em uma lista de números na qual exatamente uma posição vale 1 e todas as outras posições valem 0. A posição do número 1 indica ao modelo qual é aquela categoria.

Neste artigo, vamos aprender sobre One-Hot Encoding em Machine Learning. Também veremos por que um modelo precisa de números, o que dá errado com o simples *label encoding*, como o One-Hot Encoding funciona passo a passo com código Python, como ele é usado para representar a resposta correta em tarefas de classificação, como os LLMs o utilizam para tokens e por que os embeddings o substituem, além de entender onde ele funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- Por que um modelo precisa de números?
- O problema do *label encoding*
- O que é One-Hot Encoding?
- One-Hot Encoding passo a passo
- One-Hot Encoding em Python
- One-Hot Encoding para a resposta correta em classificação
- One-Hot Encoding de tokens em LLMs
- Por que os embeddings substituem os vetores one-hot
- Desvantagens do One-Hot Encoding

## Por que um modelo precisa de números?

Um modelo de [Machine Learning](/blog/o-que-e-machine-learning) só entende números. Internamente, ele multiplica números, soma números e compara números. Ele não consegue multiplicar a palavra "vermelho".

Porém, grande parte dos dados do mundo real não é composta por números, e sim por categorias:

- A cor de um carro: vermelho, verde, azul
- A cidade de um cliente: Deli, Mumbai, Bengaluru
- O tipo de animal em uma foto: gato, cachorro, cavalo
- A próxima palavra em uma frase

Portanto, antes de entregar esses dados a um modelo, precisamos converter cada categoria em números. A questão é como fazer isso da maneira certa. Temos um artigo detalhado sobre [Engenharia de Atributos (Feature Engineering)](/blog/feature-engineering-machine-learning) que explica como preparamos dados brutos para que um modelo possa aprender melhor.

## O problema do label encoding

A primeira ideia que vem à nossa mente é dar um número para cada categoria. Isso é chamado de **label encoding** (codificação de rótulos).

Digamos que temos três cores. Podemos representá-las como abaixo:

| Cor | Rótulo (Label) |
| --- | --- |
| vermelho | 1 |
| verde | 2 |
| azul | 3 |

Parece simples. Mas o modelo não sabe que esses números são apenas nomes. Ele os trata como números reais.

Assim, o modelo passa a acreditar nas seguintes coisas:

- azul (3) é maior do que vermelho (1)
- verde (2) está exatamente no meio do caminho entre vermelho e azul
- vermelho + verde = 1 + 2 = 3 = azul

Nada disso é verdade. Cores não têm ordem. Azul não é maior que vermelho. Vermelho mais verde não resulta em azul.

Adicionamos uma **ordem falsa** aos nossos dados. O modelo tentará aprender a partir dessa ordem falsa e acabará aprendendo padrões errados.

**Observação:** O *label encoding* funciona bem quando as categorias realmente possuem uma ordem natural — por exemplo: pequeno, médio e grande. O problema surge apenas quando não existe uma ordem natural.

Por isso, precisamos de uma maneira de converter categorias em números sem criar nenhuma ordem falsa. É aqui que o One-Hot Encoding entra em cena.

## O que é One-Hot Encoding?

**O One-Hot Encoding converte cada categoria em uma lista de 0s e 1s, na qual apenas uma posição é 1 e todas as outras posições são 0.**

Essa lista de números é chamada de **vetor**. O tamanho do vetor é igual ao número total de categorias.

O próprio nome já entrega a ideia: apenas uma posição fica "quente" (*hot*), o que significa que ela vale 1. Todas as outras posições ficam "frias" (*cold*), o que significa que elas valem 0.

Para as nossas três cores, obtemos o seguinte:

| Cor | vermelho | verde | azul |
| --- | --- | --- | --- |
| vermelho | 1 | 0 | 0 |
| verde | 0 | 1 | 0 |
| azul | 0 | 0 | 1 |

Vamos visualizar isso em um diagrama:

```text
┌──────────────┐
│   "verde"    │
└──────┬───────┘
       │
       ↓
    consulta sua posição
    vermelho = 0, verde = 1, azul = 2
       │
       ↓
┌──────────────┐
│  [0, 1, 0]   │
└──────────────┘
```

Aqui, podemos ver que "verde" ocupa a posição 1 na nossa lista de cores. Começamos a contar as posições a partir do 0, como faz a maioria das linguagens de programação. Portanto, seu vetor possui o valor 1 na posição 1 e 0 em todas as demais posições.

Agora não existe ordem falsa. Nenhuma cor é maior que outra, e nenhuma cor fica no meio entre outras duas. Se compararmos quaisquer duas cores, seus vetores diferem em exatamente duas posições. Assim, cada cor é igualmente diferente de qualquer outra cor. Cada cor ganha sua própria coluna.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje: com dedicação, você pode migrar para estas funções:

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

## One-Hot Encoding passo a passo

A melhor maneira de aprender isso é por meio de um exemplo prático.

Suponha que temos estes dados sobre carros:

| Carro | Cor |
| --- | --- |
| A | verde |
| B | vermelho |
| C | azul |
| D | verde |

**Passo 1:** Encontramos todas as categorias únicas. Aqui, elas são vermelho, verde e azul. Portanto, temos 3 categorias.

**Passo 2:** Damos a cada categoria uma posição fixa. A cor vermelho fica na posição 0, verde fica na posição 1 e azul fica na posição 2.

**Passo 3:** Para cada linha, criamos um vetor com 3 zeros. Em seguida, colocamos o número 1 na posição correspondente à sua categoria.

**Passo 4:** Substituímos a coluna única "Cor" pelas 3 novas colunas.

Nossos dados agora ficam assim:

| Carro | vermelho | verde | azul |
| --- | --- | --- | --- |
| A | 0 | 1 | 0 |
| B | 1 | 0 | 0 |
| C | 0 | 0 | 1 |
| D | 0 | 1 | 0 |

Aqui, podemos notar duas coisas:

- Cada linha tem exatamente um número 1.
- O Carro A e o Carro D têm a mesma cor, portanto possuem exatamente o mesmo vetor.

É assim que uma única coluna de palavras se transforma em três colunas de números que o modelo consegue utilizar.

## One-Hot Encoding em Python

Vamos ver o código para o One-Hot Encoding em Python puro:

```python
colors = ["red", "green", "blue"]

def one_hot(color):
    vector = [0] * len(colors)
    index = colors.index(color)
    vector[index] = 1
    return vector

for color in ["green", "red", "blue", "green"]:
    print(color, one_hot(color))
```

Aqui, temos o seguinte funcionamento:

- `colors` é a lista de todas as categorias únicas. A ordem dessa lista define a posição fixa de cada cor.
- `[0] * len(colors)` cria um vetor com 3 zeros.
- `colors.index(color)` encontra a posição da cor informada.
- `vector[index] = 1` torna aquela única posição ativa (*hot*).

Isso imprimirá o seguinte resultado:

```text
green [0, 1, 0]
red [1, 0, 0]
blue [0, 0, 1]
green [0, 1, 0]
```

O resultado corresponde exatamente à tabela que montamos manualmente.

**Observação:** Em projetos reais, não escrevemos isso manualmente. As bibliotecas fazem esse trabalho por nós — por exemplo, `pd.get_dummies` no pandas e `OneHotEncoder` no scikit-learn. Elas seguem exatamente a mesma ideia.

## One-Hot Encoding para a resposta correta em classificação

Até aqui, usamos o One-Hot Encoding para os dados de entrada (*input*). Ele também é usado para representar a resposta correta, que é chamada de **alvo** (*target*).

Digamos que estamos construindo um modelo que analisa uma foto e diz se ela mostra um gato, um cachorro ou um cavalo. Essa tarefa é chamada de **classificação**.

O modelo não devolve uma única resposta seca. Ele entrega uma probabilidade para cada classe. Por exemplo, o modelo diz: gato 0.7, cachorro 0.2, cavalo 0.1. Esses números somam 1. A [função softmax](/blog/funcao-softmax-machine-learning) no final do modelo é quem os produz.

Agora, suponha que a foto seja realmente de um gato. Não escrevemos a resposta correta como gato = 1, cachorro = 2, cavalo = 3, pois isso adicionaria novamente uma ordem falsa. Em vez disso, representamos a resposta como um vetor one-hot, conforme abaixo:

| Classe | Resposta correta (one-hot) | Previsão do modelo |
| --- | --- | --- |
| gato | 1 | 0.7 |
| cachorro | 0 | 0.2 |
| cavalo | 0 | 0.1 |

Agora, tanto a resposta correta quanto a previsão são vetores de mesmo tamanho. Assim, podemos compará-los posição por posição.

A maneira mais comum de compará-los é usando a [**perda de entropia cruzada (cross-entropy loss)**](https://outcomeschool.com/blog/math-behind-cross-entropy-loss). A perda (*loss*) é um número que indica o quão errado o modelo está. Quanto menor, melhor.

**Cross-entropy loss = -(soma em todas as classes de target_i * log(prediction_i))**

Aqui, `target_i` é o valor da resposta correta na posição `i`, `prediction_i` é a probabilidade que o modelo atribui à posição `i`, e `log` é o logaritmo natural.

Agora, o alvo em formato one-hot torna essa conta muito simples. O alvo vale 0 para cachorro e cavalo, de modo que esses termos se tornam 0. Sobra apenas o termo do gato, porque o seu alvo vale 1.

**Cross-entropy loss = -log(previsão para a classe correta)**

Vamos ver isso em um diagrama:

```text
┌──────────────────────────────┐
│ resposta correta: [1, 0, 0]  │
│ previsão: [0.7, 0.2, 0.1]    │
└──────────────┬───────────────┘
               │
               ↓
     o 1 está na posição 0,
     então mantemos só 0.7
               │
               ↓
┌──────────────────────────────┐
│ perda = -log(0.7) = 0.36     │
└──────────────────────────────┘
```

Aqui, podemos observar que o alvo one-hot seleciona apenas a probabilidade da classe correta, e a perda é calculada somente a partir desse único número.

Agora, vamos comparar dois cenários:

- Se o modelo diz gato = 0.7, a perda é -log(0.7) = 0.36.
- Se o modelo diz gato = 0.2, a perda é -log(0.2) = 1.61.

Percebemos claramente que, quando o modelo atribui uma probabilidade baixa à classe correta, a perda fica alta. Durante o treinamento, o modelo atualiza seus parâmetros para empurrar essa perda para baixo. Em outras palavras, ele aprende a atribuir uma probabilidade maior à classe correta.

Para aprender Funções de Perda, Logits, Entropia Cruzada e Embeddings em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## One-Hot Encoding de tokens em LLMs

Agora, vamos avançar para os [LLMs (Large Language Models)](/blog/como-funciona-llm-large-language-model).

Um LLM lê textos na forma de [**tokens**](/blog/tokenizacao-em-llms). Um token é uma palavra inteira ou um pedaço de uma palavra. O LLM possui uma lista fixa com todos os tokens que conhece. Essa lista é chamada de **vocabulário**.

Digamos, apenas para facilitar o entendimento, que o nosso vocabulário tenha somente 4 tokens:

| Posição | Token |
| --- | --- |
| 0 | I |
| 1 | love |
| 2 | AI |
| 3 | books |

Nesse caso, cada token pode ser escrito como um vetor one-hot de tamanho 4:

- "I" torna-se [1, 0, 0, 0]
- "love" torna-se [0, 1, 0, 0]
- "AI" torna-se [0, 0, 1, 0]
- "books" torna-se [0, 0, 0, 1]

A mesma ideia é usada no lado da saída (*output*). Quando o LLM é treinado para prever o próximo token, o próximo token correto é representado como um alvo one-hot sobre todo o vocabulário, e utilizamos a mesma perda de entropia cruzada que acabamos de aprender.

Porém, um vocabulário real não tem apenas 4 tokens. Ele geralmente tem de 50.000 a mais de 100.000 tokens. Vamos ver o que acontece nesse cenário.

## Por que os embeddings substituem os vetores one-hot

Digamos que o vocabulário tenha 50.000 tokens. Nesse caso, cada token se transforma em um vetor de 50.000 números, onde 49.999 deles são 0 e apenas um deles é 1.

Isso cria dois grandes problemas:

- **Grande demais:** Cada token exige 50.000 números, sendo quase todos iguais a 0. Isso representa um enorme desperdício de memória e processamento.
- **Sem significado semântico:** Cada vetor one-hot é igualmente diferente de qualquer outro vetor one-hot. Assim, "gato" (*cat*) fica tão distante de "gatinho" (*kitten*) quanto de "carro" (*car*). O vetor não nos diz absolutamente nada sobre significado.

É aqui que os [**embeddings**](/blog/o-que-sao-embeddings) entram em ação para resolver o problema.

Um **embedding** é uma lista curta de números que representa um token — por exemplo, 768 números em vez de 50.000 números. Esses valores são aprendidos durante o treinamento, de modo que tokens com significados parecidos terminam com embeddings parecidos. Temos um artigo detalhado sobre [Word2Vec](https://outcomeschool.com/blog/word2vec) que explica como esses vetores de palavras cheios de significado são aprendidos a partir de textos.

Todos os embeddings ficam armazenados juntos em uma tabela chamada **matriz de embeddings** (*embedding matrix*). Ela possui uma linha para cada token do vocabulário.

Se multiplicarmos um vetor one-hot pela matriz de embeddings, obtemos exatamente uma linha dessa matriz. O número 1 seleciona a sua respectiva linha, enquanto todos os 0s descartam as demais linhas.

Vamos visualizar isso em um diagrama:

```text
┌────────────────────────────────┐
│    vetor one-hot para "AI"     │
│          [0, 0, 1, 0]          │
└───────────────┬────────────────┘
                │
                ↓
      multiplicar pela
                │
                ↓
┌────────────────────────────────┐
│      matriz de embeddings      │
│    (4 tokens x 3 números)      │
│                                │
│ linha 0: I       0.1  0.2  0.3 │
│ linha 1: love    0.4  0.5  0.6 │
│ linha 2: AI      0.7  0.8  0.9 │
│ linha 3: books   1.0  1.1  1.2 │
└───────────────┬────────────────┘
                │
                ↓
      o 1 na posição 2
      seleciona a linha 2
                │
                ↓
┌────────────────────────────────┐
│       embedding de "AI"        │
│         [0.7, 0.8, 0.9]        │
└────────────────────────────────┘
```

Aqui, podemos ver que o número 1 na posição 2 seleciona a linha 2 da matriz. O resultado é o embedding de "AI".

Podemos escrever o código para isso conforme abaixo:

```python
import numpy as np

one_hot = np.array([0, 0, 1, 0])

embedding_matrix = np.array([
    [0.1, 0.2, 0.3],
    [0.4, 0.5, 0.6],
    [0.7, 0.8, 0.9],
    [1.0, 1.1, 1.2],
])

print(one_hot @ embedding_matrix)
print(embedding_matrix[2])
```

Aqui, o operador `@` representa a [multiplicação de matrizes](https://outcomeschool.com/blog/matrix-multiplication-in-neural-networks). A primeira instrução de impressão multiplica o vetor one-hot pela matriz. A segunda acessa diretamente a linha 2.

Isso imprimirá o seguinte:

```text
[0.7 0.8 0.9]
[0.7 0.8 0.9]
```

Ambas as formas produzem exatamente a mesma resposta. Porém, a segunda maneira é muito mais rápida, pois não multiplica milhares de zeros.

É exatamente isso que um LLM faz. Ele nunca constrói o vetor one-hot gigante. Ele pega a posição do token — chamada de **token ID** — e busca diretamente aquela linha na matriz de embeddings. Essa operação é chamada de **embedding lookup** (busca de embedding).

Portanto, a ideia conceitual do one-hot continua lá nos bastidores, mas o embedding substitui o vetor one-hot gigante por um vetor curto e carregado de significado.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Desvantagens do One-Hot Encoding

O One-Hot Encoding funciona muito bem quando o número de categorias é pequeno, como cores, dias da semana ou alguns poucos tipos de produtos. Contudo, ele apresenta algumas desvantagens:

- **Muito largo:** Cada categoria adiciona uma nova coluna. Uma coluna com 10.000 cidades diferentes transforma-se em 10.000 colunas.
- **Esparso:** Quase todos os valores são 0. Dados nos quais a maioria dos valores é 0 são chamados de dados **esparsos** (*sparse data*). Armazenar e processar tantos zeros desperdiça memória e tempo.
- **Difícil de aprender com muitas categorias:** Quando existem milhares de categorias, muitas colunas têm pouquíssimos números 1. Assim, o modelo vê diversas categorias apenas poucas vezes e precisa de muito mais dados para aprender algo útil sobre cada uma delas.
- **Sem noção de similaridade:** Toda categoria é igualmente diferente de qualquer outra categoria. A codificação não consegue demonstrar que "Mumbai" está mais próxima de "Pune" do que de "Londres".
- **Novas categorias:** Se uma categoria inédita aparecer após o treinamento — por exemplo, uma nova cor "amarelo" —, não existirá nenhuma coluna para representá-la.

Para um número pequeno de categorias sem ordem natural, o One-Hot Encoding é a escolha certa. Já para um número muito grande de categorias, como os tokens de um LLM, os embeddings são a melhor opção.

Agora compreendemos claramente o que é o One-Hot Encoding, como ele funciona e onde é utilizado em Machine Learning.

## Perguntas Frequentes

### Quando devemos usar label encoding em vez de One-Hot Encoding?

Devemos usar *label encoding* quando as categorias realmente possuem uma ordem natural — por exemplo, pequeno, médio e grande. Quando as categorias não têm ordem natural, como cores ou cidades, o *label encoding* cria uma ordem falsa a partir da qual o modelo aprende padrões incorretos; nesses casos, o One-Hot Encoding é a escolha certa.

### Como fazemos One-Hot Encoding no pandas ou no scikit-learn?

Em projetos reais, não escrevemos o One-Hot Encoding manualmente. Utilizamos bibliotecas prontas, como `pd.get_dummies` no pandas e `OneHotEncoder` no scikit-learn. Elas seguem exatamente a mesma lógica: encontram as categorias únicas, atribuem uma posição fixa para cada uma e colocam o valor 1 nessa posição em cada linha correspondente.

### Os LLMs realmente constroem vetores one-hot para os tokens?

Não. Um LLM nunca constrói o vetor one-hot gigante na memória. Ele recebe o *token ID* e seleciona diretamente a respectiva linha na matriz de embeddings, em uma operação chamada *embedding lookup*. Isso gera exatamente o mesmo resultado matemático de multiplicar um vetor one-hot pela matriz de embeddings, mas é muito mais rápido.

### Por que o One-Hot Encoding não funciona bem para um número muito grande de categorias?

Porque cada categoria adiciona uma nova coluna, tornando os dados extremamente largos e esparsos, com quase todos os valores iguais a 0. Além disso, com milhares de categorias, o modelo vê muitas delas apenas poucas vezes durante o treino. Para um número muito grande de categorias, como os tokens de um LLM, os embeddings são a melhor alternativa.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/one-hot-encoding).
