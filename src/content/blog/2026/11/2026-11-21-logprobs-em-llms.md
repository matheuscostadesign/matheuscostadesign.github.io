---
title: "Logprobs em LLMs: o que são probabilidades logarítmicas e como usar"
description: "Logprobs em LLMs são o logaritmo da probabilidade atribuída a cada próximo token, revelando o nível de confiança do modelo em cada escolha feita."
slug: logprobs-em-llms
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/logprobs-in-llms.webp
imageCaption: "Fluxo de cálculo das probabilidades logarítmicas (Logprobs) a partir de logits e softmax em LLMs."
comments: true
---

As Probabilidades Logarítmicas (**Logprobs**, do inglês *Log Probabilities*) em LLMs são o logaritmo da probabilidade (a chance) que o modelo atribui a cada token que ele pode escrever em seguida. Elas nos dizem o quão seguro o LLM estava sobre cada token que escolheu.

Neste artigo, vamos aprender o que são Probabilidades Logarítmicas (Logprobs) em LLMs. Também veremos como um LLM atribui uma probabilidade a cada próximo token, o que é um logaritmo em palavras simples, por que usamos logprobs em vez de probabilidades comuns, como obter a probabilidade de uma frase inteira somando logprobs, o que são *top logprobs* e onde os logprobs são usados no mundo real.

Vamos abordar os seguintes tópicos:

- Como um LLM escolhe o próximo token
- O que é um logaritmo (log)?
- O que são Probabilidades Logarítmicas (Logprobs)?
- Por que usamos logprobs?
- Probabilidade de uma frase completa
- Top logprobs
- Onde os logprobs são usados?

## Como um LLM escolhe o próximo token

Um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) escreve texto um token de cada vez. Um [**token**](/blog/tokenizacao-em-llms) é um pequeno pedaço de texto. Pode ser uma palavra inteira, como `"cat"`, ou parte de uma palavra.

Em cada etapa, o LLM observa o texto até aquele momento e prevê qual token vem a seguir.

Digamos que o texto até agora seja `"My pet is a"` ("Meu animal de estimação é um"). Para facilitar o entendimento, vamos supor que o LLM conheça apenas três tokens: `"cat"` (gato), `"dog"` (cachorro) e `"car"` (carro).

O LLM não escolhe um token diretamente. Primeiro, ele atribui uma pontuação bruta a cada token que conhece. Essas pontuações brutas são chamadas de [**logits**](/blog/logits-em-machine-learning). Um logit mais alto significa que o modelo prefere mais aquele token.

Em seguida, uma função chamada [**softmax**](/blog/funcao-softmax-machine-learning) transforma esses logits em probabilidades. Uma **probabilidade** é um número entre 0 e 1 que nos informa a chance de algo acontecer. Todas as probabilidades somadas resultam em 1.

| Token | Logit | Probabilidade |
| --- | --- | --- |
| cat | 3.64 | 0.70 |
| dog | 2.61 | 0.25 |
| car | 1.00 | 0.05 |

Aqui, podemos ver que o LLM atribui 70% de chance para `"cat"`, 25% de chance para `"dog"` e apenas 5% de chance para `"car"`. As três probabilidades somam 1.

Um LLM real conhece dezenas de milhares de tokens ou mais, portanto ele atribui uma probabilidade a cada um deles em todas as etapas.

Temos um artigo detalhado sobre [Top-k e Top-p Sampling](/blog/top-k-e-top-p-sampling-llms) que explica como o LLM escolhe um token a partir dessas probabilidades.

Agora, antes de darmos o próximo passo, precisamos entender o que é um logaritmo.

## O que é um logaritmo (log)?

Um **logaritmo** (ou simplesmente **log**) responde a uma única pergunta: "Quantas vezes precisamos multiplicar um número fixo por ele mesmo para chegar a este número?"

Vamos pegar um exemplo com o número 10.

- 10 * 10 = 100, então o log de 100 (na base 10) é 2.
- 10 * 10 * 10 = 1000, então o log de 1000 (na base 10) é 3.

A resposta também pode ser uma fração ou um número negativo. Por exemplo, o log de 0.1 (na base 10) é -1, porque 0.1 = 1 / 10.

O número fixo é chamado de **base**. Em LLMs, usamos o **logaritmo natural**, escrito como `ln`. Sua base é um número especial chamado `e`, que vale aproximadamente 2.718. Não precisamos calculá-lo manualmente: toda linguagem de programação faz isso por nós.

Precisamos saber três fatos sobre o logaritmo para este artigo:

- O log de 1 é 0.
- O log de qualquer número entre 0 e 1 é um número negativo. Quanto menor o número, mais negativo é o seu log.
- O log transforma multiplicação em adição: **log(a * b) = log(a) + log(b)**

Usaremos o terceiro fato muito em breve.

## O que são Probabilidades Logarítmicas (Logprobs)?

Uma **Probabilidade Logarítmica (Logprob)** é o logaritmo natural de uma probabilidade.

**logprob = ln(probabilidade)**

Pegamos a probabilidade que o LLM deu a um token e calculamos seu logaritmo natural.

Vamos ver algumas probabilidades e seus respectivos logprobs:

| Probabilidade | Logprob | Significado |
| --- | --- | --- |
| 1.0 | 0 | Totalmente seguro |
| 0.9 | -0.11 | Muito seguro |
| 0.5 | -0.69 | Chance de 50-50 |
| 0.25 | -1.39 | Pouco seguro |
| 0.1 | -2.30 | Inseguro |
| 0.01 | -4.61 | Muito inseguro |
| 0.001 | -6.91 | Quase nenhuma chance |

Aqui, podemos notar alguns pontos importantes:

- Um logprob é sempre 0 ou um número negativo. Ele nunca é positivo, porque uma probabilidade nunca é maior que 1.
- Um logprob próximo de 0 significa que o modelo está muito seguro.
- Um logprob mais negativo significa que o modelo está menos seguro.

Agora, vamos ver o fluxo completo desde o token até o seu logprob em um diagrama:

```text
┌────────────────────────────────────┐
│ Texto até agora: "My pet is a"     │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ Logits                             │
│ cat 3.64, dog 2.61, car 1.00       │
└────────────────────────────────────┘
                  ↓
               softmax
                  ↓
┌────────────────────────────────────┐
│ Probabilidades                     │
│ cat 0.70, dog 0.25, car 0.05       │
└────────────────────────────────────┘
                  ↓
          logaritmo natural
                  ↓
┌────────────────────────────────────┐
│ Logprobs                           │
│ cat -0.36, dog -1.39, car -3.00    │
└────────────────────────────────────┘
```

Aqui, podemos ver que os logits passam pela função softmax para se tornarem probabilidades, e as probabilidades passam pelo logaritmo natural para se tornarem logprobs.

Vamos ver o código correspondente para os valores de `"cat"`, `"dog"` e `"car"`:

```python
import numpy as np

logits = np.array([3.64, 2.61, 1.00])

probs = np.exp(logits) / np.exp(logits).sum()
logprobs = np.log(probs)

print("probs:   ", probs.round(2))
print("logprobs:", logprobs.round(2))
```

Ele imprimirá o seguinte:

```text
probs:    [0.7  0.25 0.05]
logprobs: [-0.36 -1.39 -3.  ]
```

Aqui, usamos `np.exp` e uma divisão para aplicar a função softmax e, em seguida, `np.log` para obter o logaritmo natural. Vale notar que `np.log` calcula o logaritmo natural, e não o logaritmo na base 10.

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

Agora, a pergunta é: por que não usamos simplesmente as probabilidades diretamente? Vamos entender isso.

## Por que usamos logprobs?

Um LLM escreve muitos tokens, um após o outro. Para obter a chance do texto inteiro, precisamos multiplicar as probabilidades de todos os tokens. Isso acontece porque a chance de um evento ocorrer e depois outro evento ocorrer em sequência é calculada multiplicando suas chances individuais.

O problema é que probabilidades são números menores que 1. Quando multiplicamos muitos números pequenos, o resultado fica minúsculo muito rapidamente.

- 0.1 * 0.1 = 0.01
- 0.1 * 0.1 * 0.1 = 0.001
- Após 400 tokens: 0.1 multiplicado 400 vezes resulta em uma casa decimal seguida por 399 zeros e depois o número 1.

Um computador armazena cada número em um espaço limitado de memória. Um número de ponto flutuante (`float`) normal em Python não consegue armazenar um valor muito menor do que cerca de 10 elevado a -308. Qualquer valor muito menor que isso vira 0. Esse problema é chamado de **underflow** (subfluxo aritmético).

É aqui que o logaritmo entra em cena. Como o log transforma multiplicação em adição, podemos somar os logprobs em vez de multiplicar as probabilidades. Somar números negativos apenas resulta em um número mais negativo. Ele nunca se transforma em 0 por engano.

Vamos ver isso com um exemplo prático, comparando a multiplicação de probabilidades com a soma de logprobs ao longo de 400 iterações:

```python
import math

prob = 1.0
logprob = 0.0
for _ in range(400):
    prob = prob * 0.1
    logprob = logprob + math.log(0.1)

print(prob)
print(round(logprob, 2))
```

Ele imprimirá o seguinte:

```text
0.0
-921.03
```

Aqui, podemos observar que multiplicar as probabilidades nos deu `0.0`, o que está incorreto. A resposta verdadeira não é zero, ela é apenas muito pequena. Mas somar os logprobs nos deu `-921.03`, o que é exato e fácil de armazenar.

É por isso que os LLMs trabalham com logprobs durante o treinamento e também em suas saídas. Temos um artigo detalhado sobre [Cross-Entropy Loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss) que aborda como a função de perda do treinamento é construída a partir do logaritmo de uma probabilidade.

## Probabilidade de uma frase completa

Agora, vamos usar os logprobs para descobrir quão provável é uma frase inteira.

Digamos que o prompt seja `"I love"` ("Eu amo") e o LLM escreva `"to read books"` ("ler livros"). O LLM atribui as seguintes probabilidades:

| Token | Probabilidade | Logprob |
| --- | --- | --- |
| to | 0.5 | -0.69 |
| read | 0.2 | -1.61 |
| books | 0.6 | -0.51 |

Usando probabilidades comuns, nós multiplicamos:

**0.5 * 0.2 * 0.6 = 0.06**

Usando logprobs, nós somamos:

**-0.69 + (-1.61) + (-0.51) = -2.81**

Ambos nos dizem exatamente a mesma coisa. Se elevarmos `e` à potência de -2.81, obtemos de volta 0.06.

Vamos visualizar isso em um diagrama:

```text
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│ "to"          │   │ "read"        │   │ "books"       │
│ prob 0.5      │   │ prob 0.2      │   │ prob 0.6      │
│ logprob -0.69 │   │ logprob -1.61 │   │ logprob -0.51 │
└───────────────┘   └───────────────┘   └───────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            ↓
                 somar todos os logprobs
                            ↓
              ┌───────────────────────────┐
              │ Logprob da frase = -2.81  │
              │ e^(-2.81) = 0.06          │
              └───────────────────────────┘
```

Aqui, podemos ver que cada token tem seu próprio logprob, e nós os somamos para obter o logprob da frase completa.

É assim que encontramos a probabilidade de um texto inteiro sem nunca esbarrar no problema de *underflow*.

Para dominar Tokenização, Logits e Cross-Entropy, além de construir um Large Language Model (LLM) do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Top logprobs

Até agora, olhamos apenas para o token que o LLM escolheu. Mas, em cada etapa, o LLM também deu probabilidades a todos os outros tokens. Podemos aproveitar essas outras opções também.

Os **top logprobs** são os logprobs dos tokens mais prováveis em uma determinada etapa, e não apenas daquele que foi efetivamente escolhido.

Vamos voltar ao exemplo `"My pet is a"`. O LLM escolheu `"cat"`. Os 3 principais logprobs (*top 3 logprobs*) nesta etapa são:

| Token | Logprob |
| --- | --- |
| cat | -0.36 |
| dog | -1.39 |
| car | -3.00 |

Aqui, podemos ver que `"dog"` foi uma segunda opção forte e `"car"` foi uma terceira opção fraca.

Muitas APIs de LLMs nos permitem solicitar esses valores. Geralmente, existem duas opções:

- `logprobs`: defina como `true` para obter o logprob de cada token que o LLM escrever.
- `top_logprobs`: defina como um número, por exemplo `3`, para obter também as 3 principais escolhas em cada etapa.

A resposta da API para um token fica parecida com o exemplo abaixo:

```json
{
  "token": "cat",
  "logprob": -0.36,
  "top_logprobs": [
    { "token": "cat", "logprob": -0.36 },
    { "token": "dog", "logprob": -1.39 },
    { "token": "car", "logprob": -3.0 }
  ]
}
```

Aqui, recebemos o token escolhido, seu logprob e as 3 principais opções com seus respectivos logprobs.

Agora, vamos ver onde utilizamos tudo isso na prática.

## Onde os logprobs são usados?

### 1. Estimativa de confiança

O logprob nos diz o quão seguro o LLM estava. Para converter um logprob de volta em uma probabilidade, elevamos `e` à potência do logprob.

**probabilidade = e^(logprob)**

Por exemplo, um logprob de -0.11 equivale a uma probabilidade de 0.9, ou seja, 90% de certeza. Um logprob de -2.30 equivale a uma probabilidade de 0.1, que representa apenas 10% de certeza.

Para uma resposta longa, podemos analisar o logprob médio de todos os seus tokens. Com base nisso, podemos exibir a resposta diretamente ao usuário quando o LLM estiver seguro, ou pedir que um humano a revise quando o LLM estiver inseguro.

### 2. Classificação com LLMs

Digamos que queremos usar um LLM para identificar se uma avaliação de cliente é positiva ou negativa. Pedimos ao LLM para responder com apenas uma palavra: `"Positive"` ou `"Negative"`.

Em seguida, lemos os 2 principais logprobs do primeiro token:

| Token | Logprob | Probabilidade |
| --- | --- | --- |
| Positive | -0.05 | 0.95 |
| Negative | -3.00 | 0.05 |

Aqui, obtemos não apenas o rótulo da classificação, mas também uma pontuação de confiança. O LLM tem 95% de certeza de que a avaliação é positiva. Podemos definir um limiar (*threshold*), por exemplo "aceitar automaticamente apenas se a probabilidade for maior que 0.8", e enviar o restante para revisão humana.

### 3. Perplexidade (Perplexity)

A **[Perplexidade (Perplexity)](https://outcomeschool.com/blog/perplexity-in-language-models)** é um número que nos informa o quão surpreso um modelo fica diante de um trecho de texto. Uma perplexidade menor significa que o modelo achou o texto mais natural.

Nós a calculamos a partir dos logprobs:

**perplexidade = e^(-(logprob médio))**

Vamos pegar nossa frase `"to read books"` novamente. Os logprobs são -0.69, -1.61 e -0.51.

**Passo 1:** Somamos os logprobs: -0.69 + (-1.61) + (-0.51) = -2.81.

**Passo 2:** Encontramos a média dividindo pelo número de tokens: -2.81 / 3 = cerca de -0.94.

**Passo 3:** Invertemos o sinal para obter 0.94.

**Passo 4:** Elevamos `e` à potência de 0.94, o que resulta em cerca de 2.56.

Portanto, a perplexidade é de aproximadamente 2.56. Isso significa que, em média, o modelo estava tão indeciso quanto se estivesse escolhendo entre cerca de 2.56 tokens igualmente prováveis em cada etapa. Se o modelo tivesse certeza absoluta de cada token, a perplexidade seria 1.

Usamos a perplexidade para comparar modelos de linguagem sobre o mesmo texto. O modelo com menor perplexidade prevê melhor aquele texto.

**Mantenha-se atualizado:** Inscreva-se em nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

### 4. Detecção de risco de alucinação

Uma [**alucinação**](/blog/por-que-llms-alucinam-explicacao-tokens) ocorre quando um LLM escreve algo que parece convincente, mas está errado.

Digamos que o LLM escreva `"A Torre Eiffel foi construída em 1889."` Se o token `"1889"` tiver um logprob de -0.02, o LLM estava muito seguro. Se tiver um logprob de -2.5, o LLM estava inseguro, e os *top logprobs* mostrarão outros anos logo atrás com probabilidades próximas.

Um logprob muito baixo em um token importante — como um nome próprio, uma data ou um número — é um sinal de alerta. Isso não prova que a resposta esteja errada, assim como uma resposta com alta confiança ainda pode estar incorreta. Porém, ajuda a localizar exatamente quais partes da resposta precisamos verificar.

### 5. Treinamento com Aprendizado por Reforço (Reinforcement Learning)

No [**Aprendizado por Reforço (RL)**](/blog/aprendizado-por-reforco-reinforcement-learning), o LLM aprende a partir de recompensas. Uma boa resposta recebe uma recompensa positiva e uma resposta ruim recebe uma recompensa negativa.

Os métodos de **[Policy Gradient](https://outcomeschool.com/blog/policy-gradient-reinforce)** treinam o LLM da seguinte maneira: para cada resposta gerada, pegamos os logprobs de seus tokens e os empurramos em uma direção baseada na recompensa:

- Se a recompensa for positiva, aumentamos os logprobs dos tokens daquela resposta, para que o LLM escreva respostas semelhantes com mais frequência.
- Se a recompensa for negativa, diminuímos os logprobs daqueles tokens, para que o LLM escreva respostas desse tipo com menos frequência.

Vamos visualizar o caso de uma recompensa positiva em um diagrama:

```text
┌────────────────────────────────────┐
│ O LLM escreve uma resposta         │
│ "to read books"                    │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ A resposta recebe uma recompensa   │
│ recompensa = +1 (boa resposta)     │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ O treinamento aumenta os logprobs  │
│ de "to", "read" e "books"          │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ Na próxima vez, o LLM escreve      │
│ esse tipo de resposta mais vezes   │
└────────────────────────────────────┘
```

Aqui, podemos ver que uma recompensa positiva empurra para cima os logprobs dos tokens presentes na resposta. Uma recompensa negativa os empurra para baixo da mesma forma.

De maneira simplificada, o treinamento tenta tornar este valor o maior possível:

**objetivo = recompensa * (soma dos logprobs dos tokens da resposta)**

Os logprobs também são usados para verificar [o quanto o LLM treinado se afastou do LLM original](https://outcomeschool.com/blog/kl-divergence), comparando os logprobs dos dois modelos sobre os mesmos tokens. Isso evita que o treinamento altere o comportamento do LLM de forma excessiva.

Agora compreendemos claramente o que são Probabilidades Logarítmicas (Logprobs) em LLMs, por que as utilizamos e onde elas são aplicadas.

## Perguntas Frequentes

### Um logprob pode ser positivo?

Não. Um logprob é sempre 0 ou um número negativo. Isso acontece porque uma probabilidade nunca é maior que 1, e o logaritmo de qualquer número entre 0 e 1 é negativo. Um logprob exatamente igual a 0 significa uma probabilidade de 1, indicando que o modelo estava completamente seguro.

### Como convertemos um logprob de volta em uma probabilidade?

Elevamos `e` à potência do logprob. Por exemplo, um logprob de -0.11 resulta em uma probabilidade de 0.9, o que representa 90% de certeza. Um logprob de -2.30 resulta em uma probabilidade de 0.1, ou apenas 10% de certeza.

### Qual é a diferença entre logits e logprobs?

Logits são as pontuações brutas que o LLM atribui a cada token que conhece, sendo que um logit maior significa que o modelo prefere mais aquele token. Os logprobs surgem após duas etapas adicionais: primeiro, a função softmax transforma os logits em probabilidades que somam 1 e, em seguida, o logaritmo natural transforma essas probabilidades em logprobs.

### Um logprob alto significa que a resposta está correta?

Não. Um logprob alto significa apenas que o LLM estava seguro quanto àquele token, mas uma resposta dita com convicção ainda pode estar errada. Da mesma forma, um logprob muito baixo em um token importante — como um nome, uma data ou um número — não prova que a resposta esteja errada, mas funciona como um sinal de alerta útil para identificarmos quais partes precisam ser checadas.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/logprobs-in-llms).
