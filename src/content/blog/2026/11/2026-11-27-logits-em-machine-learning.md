---
title: "Logits em Machine Learning: o que são e como funcionam"
description: "Logits são as pontuações brutas atribuídas por modelos de Machine Learning a cada resposta antes de virarem probabilidades via Softmax ou Sigmoid."
slug: logits-em-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/logits-in-machine-learning.webp
imageCaption: "Ilustração conceitual sobre como pontuações brutas de logits são convertidas em probabilidades em modelos de Machine Learning"
comments: true
---

Logits são as pontuações brutas (*raw scores*) que um modelo de Machine Learning atribui a cada resposta possível antes que essas pontuações sejam transformadas em probabilidades. Um logit mais alto significa que o modelo está mais confiante naquela resposta, mas um logit por si só não é uma probabilidade.

Neste artigo, vamos aprender sobre logits em Machine Learning. Também veremos de onde os logits surgem dentro de um modelo, como a função Softmax transforma logits em probabilidades, como a função Sigmoid faz o mesmo para perguntas de sim ou não, por que o nome logit vem de *log-odds*, por que os modelos geram logits como saída em vez de probabilidades diretamente e como os LLMs usam logits para escolher o próximo token.

Vamos abordar os seguintes tópicos:

- O que são Logits?
- De onde vêm os Logits?
- De Logits para Probabilidades usando Softmax
- Logits para perguntas de Sim ou Não usando Sigmoid
- Por que se chama Logit?
- Por que os modelos geram Logits em vez de Probabilidades?
- Logits em LLMs

## O que são Logits?

**Logits são as pontuações brutas e não normalizadas que saem da última camada de um modelo, com uma pontuação para cada resposta possível.**

Aqui, "não normalizadas" significa que essas pontuações não são comprimidas dentro de nenhum intervalo fixo. Um logit pode ser qualquer número: positivo, negativo, pequeno ou grande. Eles também não somam 1.

Digamos que temos um modelo que analisa uma foto e nos diz se é um gato, um cachorro ou um pássaro. Para uma determinada foto, o modelo fornece os seguintes três números:

- gato: 2.0
- cachorro: 1.0
- pássaro: 0.1

Esses três números são os logits.

Aqui, podemos ver que "gato" tem a pontuação mais alta, então o modelo acredita que a foto é mais provavelmente de um gato. Mas não podemos dizer "o modelo tem 2.0 de certeza". O número 2.0 não é uma porcentagem. É apenas uma pontuação que podemos comparar com as outras pontuações.

Para obter probabilidades reais, passamos os logits por uma função como [softmax](/blog/funcao-softmax-machine-learning) ou sigmoid. Vamos aprender ambas neste artigo.

## De onde vêm os Logits?

Uma [rede neural](/blog/redes-neurais-o-que-sao-como-funcionam) é composta por camadas. Cada camada recebe números como entrada, multiplica-os por seus pesos (*weights*), adiciona um [viés (bias)](https://outcomeschool.com/blog/bias-in-artificial-neural-network) e passa o resultado para a próxima camada. Os pesos e o viés são os números que o modelo aprende durante o treinamento.

A última camada possui uma saída para cada resposta possível. Se o nosso modelo escolhe entre 3 respostas (também chamadas de classes), a última camada fornece 3 números. Esses números são os logits. Para uma pergunta de sim ou não, a última camada fornece apenas 1 número, o que significa apenas 1 logit.

Vamos ver isso em um diagrama:

```text
┌──────────────────────────────┐
│   Entrada: foto de um gato   │
└──────────────────────────────┘
               ↓
┌──────────────────────────────┐
│       Camadas ocultas        │
└──────────────────────────────┘
               ↓
┌──────────────────────────────┐
│   Última camada: 3 saídas    │
└──────────────────────────────┘
               ↓
┌──────────────────────────────┐
│ Logits                       │
│ gato:     2.0                │
│ cachorro: 1.0                │
│ pássaro:  0.1                │
└──────────────────────────────┘
               ↓
┌──────────────────────────────┐
│           Softmax            │
└──────────────────────────────┘
               ↓
┌──────────────────────────────┐
│ Probabilidades               │
│ gato:     0.659              │
│ cachorro: 0.242              │
│ pássaro:  0.099              │
└──────────────────────────────┘
```

Aqui, podemos observar que os logits ficam posicionados entre a última camada e as probabilidades finais. A última camada não aplica nenhuma [função de ativação](/blog/funcoes-de-ativacao-redes-neurais) em suas saídas. Portanto, os logits são o resultado puro da multiplicação pelos pesos somado ao viés.

Agora, a próxima grande pergunta é: como transformamos essas pontuações brutas em probabilidades? Vamos entender isso.

## De Logits para Probabilidades usando Softmax

Quando um modelo escolhe uma resposta dentre várias opções, usamos uma função chamada **softmax** para converter os logits em probabilidades.

A softmax faz duas coisas:

- Torna todos os números positivos elevando `e` (um número especial, aproximadamente 2.718) à potência de cada logit.
- Divide cada um desses números positivos pelo total da soma deles, de modo que todos juntos somem 1.

A fórmula é:

**softmax(z_i) = exp(z_i) / (exp(z_1) + exp(z_2) + ... + exp(z_n))**

Aqui, `z_i` é o logit da resposta `i`, `n` é o número de respostas, e `exp(z_i)` significa `e` elevado à potência `z_i`.

A melhor maneira de aprender isso é com um exemplo prático. Vamos usar nossos logits: gato 2.0, cachorro 1.0, pássaro 0.1.

**Passo 1:** Elevamos `e` à potência de cada logit.

- gato: exp(2.0) = 7.389
- cachorro: exp(1.0) = 2.718
- pássaro: exp(0.1) = 1.105

**Passo 2:** Somamos todos os valores obtidos.

7.389 + 2.718 + 1.105 = 11.212

**Passo 3:** Dividimos cada um pelo total.

- gato: 7.389 / 11.212 = 0.659
- cachorro: 2.718 / 11.212 = 0.242
- pássaro: 1.105 / 11.212 = 0.099

Agora temos 0.659 + 0.242 + 0.099 = 1.000. Essas são probabilidades reais. Isso significa que o modelo considera que há 65,9% de chance de a foto ser de um gato.

Mais um ponto importante para notar: a ordem nunca muda. O maior logit sempre recebe a maior probabilidade. A softmax altera apenas a escala, não o ranking.

Outra propriedade fundamental: se somarmos o mesmo número a todos os logits, as probabilidades não mudam absolutamente nada. Por exemplo, os logits 12.0, 11.0 e 10.1 também resultam em 0.659, 0.242 e 0.099. Apenas as diferenças (intervalos) entre os logits importam.

**Planejando sua transição para IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje; com dedicação, você pode migrar para estas funções:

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

## Logits para perguntas de Sim ou Não usando Sigmoid

Alguns modelos respondem apenas a perguntas de sim ou não. Por exemplo: "Este e-mail é spam?"

Um modelo desse tipo fornece apenas um logit. Para transformar esse único logit em uma probabilidade, usamos uma função chamada **sigmoid**.

**sigmoid(z) = 1 / (1 + exp(-z))**

A função sigmoid comprime qualquer número para dentro do intervalo entre 0 e 1:

- Um logit igual a 0 resulta em uma probabilidade de 0.5. O modelo está indeciso.
- Um logit positivo grande resulta em uma probabilidade próxima de 1. O modelo diz sim.
- Um logit negativo grande resulta em uma probabilidade próxima de 0. O modelo diz não.

Digamos que nosso modelo detector de spam forneça um logit de 2.0. Então:

sigmoid(2.0) = 1 / (1 + exp(-2.0)) = 1 / (1 + 0.135) = 0.881

Portanto, o modelo considera que há 88,1% de chance de o e-mail ser spam.

Se o logit for -1.0, então sigmoid(-1.0) = 0.269, o que significa apenas 26,9% de chance de ser spam.

## Por que se chama Logit?

O nome vem da **função logit** da estatística. Para entendê-la, precisamos primeiro saber o que são **chances (*odds*)**.

As chances (*odds*) comparam a probabilidade de algo acontecer com a probabilidade de não acontecer:

**odds = p / (1 - p)**

Aqui, `p` é a probabilidade. Suponha que a probabilidade de chover amanhã seja 0.8. Então a probabilidade de não chover é 0.2, e as chances (*odds*) são 0.8 / 0.2 = 4. Isso significa que chover é 4 vezes mais provável do que não chover.

Agora, o **logit** de uma probabilidade é o logaritmo natural de suas chances (*odds*). O logaritmo natural de um número responde a uma única pergunta: `e` elevado a qual potência resulta neste número? Por exemplo, log(4) = 1.386, porque exp(1.386) é aproximadamente 4.

Assim, a fórmula é:

**logit(p) = log(p / (1 - p))**

Portanto, logit = log + odds = *log-odds* (logaritmo das chances). É daí que vem o nome.

Vamos aplicar nosso exemplo da chuva nessa fórmula:

logit(0.8) = log(0.8 / 0.2) = log(4) = 1.386

Agora, se colocarmos 1.386 na função sigmoid, recuperamos exatamente 0.8:

sigmoid(1.386) = 1 / (1 + exp(-1.386)) = 1 / (1 + 0.25) = 0.8

Vamos visualizar isso em um diagrama:

```text
┌────────────────────────────┐
│    Probabilidade: 0.8      │
└────────────────────────────┘
              ↓
         função logit
              ↓
┌────────────────────────────┐
│        Logit: 1.386        │
└────────────────────────────┘
              ↓
           sigmoid
              ↓
┌────────────────────────────┐
│    Probabilidade: 0.8      │
└────────────────────────────┘
```

Aqui, podemos ver que a função sigmoid e a função logit desfazem a operação uma da outra (são funções inversas). A função logit recebe uma probabilidade e devolve uma pontuação. A função sigmoid recebe essa pontuação e devolve a mesma probabilidade original.

É por isso que a pontuação bruta de um modelo binário (sim ou não) é chamada de logit. Ela representa exatamente o *log-odds* da resposta "sim".

Alguns valores úteis para referência:

- p = 0.5 resulta em logit 0 (chances iguais)
- p = 0.9 resulta em logit 2.197
- p = 0.1 resulta em logit -2.197

Com o passar do tempo, o nome "logits" passou a ser usado também para as pontuações brutas que entram na função softmax em modelos com muitas classes. Nesse caso, um logit não é estritamente o *log-odds* de uma única classe isolada, mas a ideia central permanece a mesma: uma pontuação bruta que uma função converte em probabilidade.

## Por que os modelos geram Logits em vez de Probabilidades?

Surge então a pergunta: se no fim das contas precisamos de probabilidades, por que o modelo já não entrega probabilidades diretamente? Existem duas razões principais.

**Razão 1: Estabilidade numérica.**

Os computadores armazenam números com precisão limitada. O valor de `exp(1000)` é grande demais para um computador armazenar, tornando-se infinito (`inf`). Na verdade, muitos modelos utilizam números de 32 bits e, nesse formato, até mesmo `exp(100)` já ultrapassa o limite. Um único valor infinito quebra todo o cálculo.

Quando mantemos os logits brutos, podemos aplicar um truque matemático simples: subtraímos o maior logit de todos os logits antes de calcular `exp`. Como aprendemos antes, somar ou subtrair o mesmo número de todos os logits não altera as probabilidades finais. Porém, após essa subtração, o maior valor que entra em `exp` passa a ser 0, e exp(0) = 1. Assim, nenhum valor jamais fica grande demais para ser armazenado.

Vamos ver o código correspondente:

```python
import numpy as np

def softmax(logits):
    shifted = logits - np.max(logits)
    exps = np.exp(shifted)
    return exps / np.sum(exps)

logits = np.array([2.0, 1.0, 0.1])
print(softmax(logits).round(3))

big_logits = np.array([1000.0, 999.0, 998.1])
print(softmax(big_logits).round(3))
```

Isso imprimirá a seguinte saída:

```text
[0.659 0.242 0.099]
[0.659 0.242 0.099]
```

Aqui, podemos comprovar que ambos os conjuntos de logits produzem exatamente as mesmas probabilidades, pois as diferenças entre seus valores são idênticas. Sem a subtração do maior valor, `np.exp(1000.0)` retornaria `inf` (infinito), e o resultado final se tornaria `nan`, que significa "não é um número" (*not a number*).

**Razão 2: As funções de perda (loss functions) recebem logits diretamente.**

Durante o treinamento, medimos o quão errado o modelo está utilizando uma **função de perda (*loss function*)**. Para problemas de classificação, a mais comum é a [**perda de entropia cruzada (*cross-entropy loss*)**](https://outcomeschool.com/blog/math-behind-cross-entropy-loss). Ela precisa do [logaritmo da probabilidade](/blog/logprobs-em-llms) da resposta correta.

Se primeiro calcularmos a softmax e depois aplicarmos o logaritmo, surge um problema grave: uma probabilidade minúscula pode ser arredondada pelo computador para exatamente 0, e o logaritmo de 0 é menos infinito (`-inf`). Em vez disso, a função de perda recebe os logits diretamente e combina softmax e logaritmo em um único cálculo numericamente estável:

**log(softmax(z_i)) = z_i - log(exp(z_1) + exp(z_2) + ... + exp(z_n))**

Aqui, o lado direito da equação opera diretamente sobre os logits. Usando o mesmo truque de subtrair primeiro o maior logit, a soma dentro do logaritmo será sempre de pelo menos 1, garantindo que o resultado nunca vire menos infinito por erro de arredondamento.

É por esse motivo que, nas bibliotecas mais populares, as funções de perda esperam receber logits como entrada:

- No [PyTorch](https://outcomeschool.com/blog/how-does-pytorch-work), `nn.CrossEntropyLoss` recebe logits, e `nn.BCEWithLogitsLoss` recebe o logit único de um modelo de sim ou não.
- No TensorFlow, passamos `from_logits=True` para informar à função de perda que a entrada consiste em logits.

**Nota:** Muitas vezes cometemos o erro de aplicar softmax dentro da arquitetura do modelo e depois passar esse resultado para uma função de perda que já aplica softmax internamente. Dessa forma, a softmax acaba sendo aplicada duas vezes, fazendo com que o modelo aprenda de maneira deficiente.

Há ainda mais um benefício prático: quando precisamos apenas descobrir qual é a melhor resposta, podemos escolher diretamente o maior logit. Não precisamos calcular a softmax de forma alguma, pois ela nunca altera o ranking entre as opções.

Para dominar Redes Neurais, Logits e Entropia Cruzada, além de construir uma Rede Neural do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Logits em LLMs

Agora, vamos entender como os logits funcionam dentro de um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model).

Um LLM gera texto [um token por vez](/blog/modelos-autorregressivos-ia). Um [token](/blog/tokenizacao-em-llms) é uma palavra ou um pedaço de uma palavra. O LLM conhece uma lista fixa de tokens chamada de **vocabulário**.

Para escolher o próximo token, o LLM gera um logit para cada token existente em seu vocabulário. Por exemplo, se o vocabulário tiver 50.000 tokens, o LLM produzirá 50.000 logits a cada passo de geração. Um logit maior indica que o LLM avalia aquele token como uma continuação mais adequada.

Digamos que a entrada seja `"The sky is"` ("O céu está"). Vamos observar isso em um diagrama:

```text
┌────────────────────────────────────┐
│       Entrada: "The sky is"        │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│                LLM                 │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ 50.000 logits, um por token        │
│ "blue"   :  2.0                    │
│ "clear"  :  1.0                    │
│ "dark"   :  0.1                    │
│ "banana" : -5.0                    │
│ ... e mais 49.996 tokens           │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ Temperatura e top-k                │
│ (modificam os logits)              │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ Softmax gera as probabilidades     │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ Escolhe o próximo token, ex "blue" │
└────────────────────────────────────┘
```

Aqui, podemos notar que os logits são exatamente o ponto onde conseguimos controlar como o LLM escolhe o próximo token. Dois controles muito comuns atuam diretamente sobre os logits.

**Temperatura (*Temperature*):** Dividimos cada logit por um número chamado [temperatura](/blog/temperatura-em-llms-como-funciona) antes de aplicar a softmax. Uma temperatura igual a 1.0 mantém os logits exatamente como estão.

Apenas para facilitar o entendimento, vamos considerar um vocabulário reduzido de três tokens com logits 2.0, 1.0 e 0.1.

| Temperatura | Logits após a divisão | Probabilidades |
| --- | --- | --- |
| 0.5 | 4.0, 2.0, 0.2 | 0.864, 0.117, 0.019 |
| 1.0 | 2.0, 1.0, 0.1 | 0.659, 0.242, 0.099 |
| 2.0 | 1.0, 0.5, 0.05 | 0.502, 0.304, 0.194 |

A partir dessa tabela, podemos observar que:

- Uma temperatura baixa aumenta a distância entre os logits, fazendo com que o token do topo concentre a maior parte da probabilidade. A saída torna-se mais focada e previsível.
- Uma temperatura alta diminui a distância entre os logits, deixando as probabilidades mais próximas umas das outras. A saída torna-se mais variada e criativa.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

**Top-k:** Mantemos apenas os `k` maiores logits e definimos todos os demais logits como menos infinito. Após passar pela softmax, menos infinito transforma-se em uma probabilidade igual a 0, garantindo que esses tokens descartados jamais possam ser escolhidos.

Por exemplo, usando top-k = 2 no nosso exemplo `"The sky is"`, apenas `"blue"` (2.0) e `"clear"` (1.0) permanecem. Aplicar softmax sobre 2.0 e 1.0 resulta em 0.731 e 0.269. Um token sem sentido para o contexto, como `"banana"`, nunca poderá ser sorteado.

Temos um artigo detalhado sobre [Top-K e Top-P Sampling](/blog/top-k-e-top-p-sampling-llms) que explica esse funcionamento passo a passo.

Depois disso, o próximo token é sorteado aleatoriamente seguindo essas probabilidades, de forma que tokens com maior probabilidade são escolhidos com mais frequência. Quando, em vez de sortear, sempre escolhemos diretamente o token com o maior logit, chamamos essa estratégia de **[greedy decoding](/blog/greedy-decoding-vs-beam-search)** (decodificação gulosa). Mais uma vez, não precisamos calcular a softmax para fazer isso, já que o maior logit sempre corresponderá à maior probabilidade.

Também temos um artigo detalhado sobre [Constrained Decoding](/blog/constrained-decoding-em-llms) explicando como definir determinados logits como menos infinito mantém a saída do modelo estritamente dentro de um formato fixo, como JSON.

Com isso, compreendemos claramente o que são logits, como eles se transformam em probabilidades, por que os modelos os geram como saída e como os LLMs os utilizam para selecionar o próximo token.

## Perguntas Frequentes

### Um logit pode ser negativo?

Sim. Um logit pode ser qualquer número: positivo, negativo, pequeno ou grande. Os logits não são limitados a nenhum intervalo fixo e não somam 1. Em um modelo binário (sim ou não), um logit negativo grande resulta em uma probabilidade próxima de 0 após passar pela função sigmoid, significando que o modelo responde "não".

### O que significa um logit igual a 0?

Um logit igual a 0 significa que o modelo está indeciso em um problema de sim ou não. Quando passamos 0 pela função sigmoid, obtemos uma probabilidade de 0.5. Em termos de chances (*odds*), uma probabilidade de 0.5 representa chances iguais para sim e para não (1 para 1), e o logaritmo de 1 é 0.

### Devemos aplicar softmax antes de passar os logits para a função de perda?

Não. Funções de perda como `nn.CrossEntropyLoss` no PyTorch recebem os logits brutos e combinam a operação de softmax e o logaritmo em um único cálculo estável. Se aplicarmos softmax na saída do modelo e passarmos o resultado para uma função de perda que já aplica softmax internamente, a operação será executada duas vezes e o modelo aprenderá mal.

### Precisamos da softmax para escolher a resposta mais provável?

Não. A softmax altera apenas a escala dos valores, nunca a ordem do ranking, de modo que o maior logit sempre terá a maior probabilidade. Quando precisamos apenas da resposta mais provável, basta selecionar diretamente o maior logit. É exatamente assim que o *greedy decoding* funciona em um LLM: ele sempre escolhe o token com o maior logit.

### Somar o mesmo número a todos os logits altera as probabilidades?

Não. Se somarmos ou subtrairmos uma mesma constante de todos os logits, as probabilidades geradas pela softmax permanecem exatamente iguais, pois apenas as diferenças relativas entre os logits importam. É graças a essa propriedade que podemos subtrair o maior logit antes de calcular `exp`, evitando que qualquer valor ultrapasse o limite de armazenamento numérico do computador.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/logits-in-machine-learning).
