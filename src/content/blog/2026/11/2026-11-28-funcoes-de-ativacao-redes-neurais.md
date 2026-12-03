---
title: "Funções de Ativação em Redes Neurais: Sigmoid, Tanh, ReLU e Softmax"
description: "Funções de ativação transformam o valor de um neurônio em saída final, permitindo aprender padrões complexos com Sigmoid, Tanh, ReLU e Softmax."
slug: funcoes-de-ativacao-redes-neurais
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/activation-functions.webp
imageCaption: "Ilustração conceitual das principais funções de ativação em redes neurais: Sigmoid, Tanh, ReLU e Softmax."
comments: true
---

Funções de Ativação são funções matemáticas que recebem o número calculado dentro de um neurônio e o transformam na saída final desse neurônio, o que permite que uma rede neural aprenda padrões curvos e complexos em vez de apenas linhas retas. Sigmoid, Tanh, ReLU e Softmax são as mais comuns.

Neste artigo, vamos aprender sobre Funções de Ativação em Redes Neurais. Também veremos onde uma função de ativação fica localizada dentro de um neurônio, por que uma rede neural precisa de não linearidade, como Sigmoid, Tanh, ReLU e Softmax funcionam com pequenos exemplos numéricos resolvidos, os problemas de gradientes desvanecentes (vanishing gradients) e ReLU morto (dying ReLU), além de qual função de ativação usar em cada camada.

Vamos cobrir os seguintes tópicos:

- O que é uma Função de Ativação?
- Onde a Função de Ativação fica dentro de um Neurônio?
- Por que precisamos de Não Linearidade?
- Sigmoid
- Tanh
- ReLU
- Softmax
- Qual Função de Ativação vai em cada camada?
- Comparação das Funções de Ativação

## O que é uma Função de Ativação?

**Uma Função de Ativação é uma função que recebe o número calculado dentro de um neurônio e o converte na saída desse neurônio.**

Uma [rede neural](/blog/redes-neurais-o-que-sao-como-funcionam) é composta por muitas pequenas unidades chamadas neurônios, organizadas em camadas. Cada neurônio recebe alguns números como entrada, realiza um pequeno cálculo e passa um número para a próxima camada. A função de ativação é a última etapa desse cálculo.

Imagine um dimmer de luz conectado a uma lâmpada. A eletricidade entra e o dimmer decide quão forte a lâmpada brilha: totalmente apagada, um pouco acesa ou totalmente acesa. A função de ativação faz o mesmo trabalho para um neurônio. O número calculado entra e a função de ativação decide com que intensidade o neurônio "dispara".

## Onde a Função de Ativação fica dentro de um Neurônio?

A melhor forma de aprender isso é por meio de um exemplo.

Suponha que um neurônio receba duas entradas: `x1 = 2` e `x2 = 3`. O neurônio tem um peso para cada entrada, `w1 = 0.5` e `w2 = 0.25`, e um bias, `b = -0.25`. Pesos e [bias](https://outcomeschool.com/blog/bias-in-artificial-neural-network) são os números que a rede aprende durante o treinamento.

**Passo 1:** O neurônio calcula a soma ponderada. Chamamos esse número de `z`.

**z = (w1 * x1) + (w2 * x2) + b**

Colocando nossos números:

z = (0.5 * 2) + (0.25 * 3) + (-0.25) = 1 + 0.75 - 0.25 = 1.5

**Passo 2:** O neurônio passa `z` pela função de ativação. Vamos usar a Sigmoid aqui. Aprenderemos sobre ela em detalhes em breve.

sigmoid(1.5) = 0.818

Portanto, a saída deste neurônio é `0.818`, e esse número segue para a próxima camada.

Vamos ver isso em forma de diagrama:

```text
┌────────────────────┐  ┌────────────────────┐
│ x1 * w1            │  │ x2 * w2            │
│ 2 * 0.5 = 1        │  │ 3 * 0.25 = 0.75    │
└─────────┬──────────┘  └─────────┬──────────┘
          └───────────┬───────────┘
                      ↓
┌────────────────────────────────────────────┐
│ Soma ponderada + bias                      │
│ z = 1 + 0.75 + (-0.25) = 1.5               │
└─────────────────────┬──────────────────────┘
                      ↓
┌────────────────────────────────────────────┐
│ Função de ativação                         │
│ sigmoid(1.5) = 0.818                       │
└─────────────────────┬──────────────────────┘
                      ↓
┌────────────────────────────────────────────┐
│ A saída 0.818 segue para a próxima camada  │
└────────────────────────────────────────────┘
```

Aqui, podemos ver que a função de ativação fica logo após a soma ponderada. Cada neurônio em uma camada executa essas duas etapas: primeiro a soma ponderada e depois a função de ativação.

Para aprender Redes Neurais, Redes Neurais Feed Forward (FFNNs) e Funções de Ativação do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que precisamos de Não Linearidade?

Agora, a pergunta é: por que não podemos simplesmente passar `z` diretamente para a próxima camada? Por que precisamos dessa etapa extra?

A resposta é a não linearidade.

A soma ponderada é um cálculo **linear**. Linear significa que, se desenharmos esse cálculo em um gráfico, ele será sempre uma linha reta. Ele apenas multiplica e soma.

É aí que surge o problema. Se empilharmos dois cálculos lineares, ainda obtemos um cálculo linear.

Suponha que a camada 1 faça `y = 2x + 1` e a camada 2 faça `out = 3y + 4`. Se substituirmos a primeira na segunda:

out = 3 * (2x + 1) + 4 = 6x + 7

Isso é novamente uma linha reta. Mesmo que empilhemos 100 camadas desse tipo, o resultado continua sendo uma única linha reta. Ou seja, sem uma função de ativação, uma rede neural profunda não é mais poderosa do que uma única camada.

Mas os padrões do mundo real não são linhas retas. Reconhecer um gato em uma foto, compreender uma frase ou prever preços de imóveis exige curvas, dobras e formatos complexos.

É nesse ponto que a função de ativação entra em ação. Ela é uma função **não linear**, o que significa que o seu gráfico não é uma linha reta. Quando colocamos uma função não linear após cada camada, empilhar camadas finalmente adiciona poder real. Cada camada consegue dobrar o padrão um pouco mais e, juntas, muitas camadas conseguem aprender padrões altamente complexos.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para estas funções:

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

Agora, vamos conhecer as funções de ativação mais comuns uma por uma.

## Sigmoid

**Sigmoid é uma função de ativação que comprime qualquer número para um valor entre 0 e 1.**

A fórmula é:

**sigmoid(z) = 1 / (1 + e^(-z))**

Aqui, `e` é uma constante matemática fixa, aproximadamente 2,718.

Vamos observar alguns valores:

| z | sigmoid(z) |
| --- | --- |
| -10 | 0.00005 |
| -2 | 0.119 |
| 0 | 0.5 |
| 2 | 0.881 |
| 10 | 0.99995 |

Aqui, podemos notar que um número muito negativo fica próximo de 0, um número muito positivo fica próximo de 1 e 0 se torna exatamente 0,5. O gráfico tem o formato suave de um "S".

Como a saída está sempre entre 0 e 1, podemos interpretá-la como uma probabilidade. Por exemplo, 0,881 pode significar "88,1% de chance de este e-mail ser spam".

**Vantagem:**

- A saída fica entre 0 e 1, funcionando muito bem como probabilidade para uma resposta do tipo sim/não.

**Desvantagem: Gradientes Desvanecentes (Vanishing Gradients)**

Antes de entrar nesse problema, precisamos saber uma coisa sobre o treinamento. Durante o treinamento, a rede descobre o quanto cada peso precisa mudar para reduzir o erro. Esse valor é chamado de **gradiente**. Um gradiente grande significa uma mudança grande. Um gradiente minúsculo significa quase nenhuma mudança, fazendo com que o peso praticamente pare de aprender.

O gradiente viaja para trás por todas as camadas e, em cada camada, é multiplicado pela inclinação (derivada) da função de ativação naquele ponto, juntamente com os pesos. Há um artigo detalhado sobre [Backpropagation](https://outcomeschool.com/blog/math-behind-backpropagation) que explica passo a passo como o gradiente flui no sentido reverso.

A inclinação da sigmoid é, no máximo, 0,25 (em z = 0). Em z = 10, a inclinação é de apenas cerca de 0,00005, porque a curva é quase plana nessa região.

Agora, suponha que o gradiente passe por 10 camadas e cada sigmoid forneça sua melhor inclinação de 0,25:

0.25 * 0.25 * ... (10 vezes) = 0.00000095

Vamos ver isso em um diagrama:

```text
┌────────────────────────────────────┐
│ Gradiente na saída                 │
│ gradiente = 1                      │
└─────────────────┬──────────────────┘
                  ↓
               * 0.25
                  ↓
┌────────────────────────────────────┐
│ Após 1 camada sigmoid              │
│ gradiente = 0.25                   │
└─────────────────┬──────────────────┘
                  ↓
               * 0.25
                  ↓
┌────────────────────────────────────┐
│ Após 2 camadas sigmoid             │
│ gradiente = 0.0625                 │
└─────────────────┬──────────────────┘
                  ↓
               * 0.25
                  ↓
┌────────────────────────────────────┐
│ Após 3 camadas sigmoid             │
│ gradiente = 0.015625               │
└─────────────────┬──────────────────┘
                  ↓
        * 0.25, mais 7 vezes
                  ↓
┌────────────────────────────────────┐
│ Após 10 camadas sigmoid            │
│ gradiente = 0.00000095             │
└────────────────────────────────────┘
```

Aqui, podemos ver que o gradiente fica 4 vezes menor a cada camada sigmoid e é praticamente zero quando chega às primeiras camadas. Assim, as camadas iniciais quase param de aprender. Esse fenômeno é chamado de problema do **[gradiente desvanecente (vanishing gradient)](https://outcomeschool.com/blog/vanishing-and-exploding-gradients)**.

Outro pequeno problema é que as saídas da sigmoid são sempre positivas, nunca centradas em 0. Isso torna o treinamento um pouco mais lento.

**Onde é usada:** A Sigmoid é usada principalmente na **camada de saída** para classificação binária (sim/não), como spam ou não spam. Hoje em dia, ela raramente é usada em [camadas ocultas](https://outcomeschool.com/blog/multilayer-perceptron-mlp).

Isso foi tudo sobre a Sigmoid. Agora, vamos passar para a Tanh.

## Tanh

**Tanh (Tangente Hiperbólica) é uma função de ativação que comprime qualquer número para um valor entre -1 e 1.**

A fórmula é:

**tanh(z) = (e^z - e^(-z)) / (e^z + e^(-z))**

Vamos ver alguns valores:

| z | tanh(z) |
| --- | --- |
| -10 | quase -1 |
| -2 | -0.964 |
| 0 | 0 |
| 2 | 0.964 |
| 10 | quase 1 |

Aqui, podemos notar que a tanh também tem formato de "S", assim como a sigmoid. A diferença é que a saída vai de -1 a 1, e 0 continua sendo 0.

**Vantagens:**

- A saída é centrada em 0. Entradas negativas geram saídas negativas e entradas positivas geram saídas positivas. Isso geralmente torna o treinamento mais rápido do que com a sigmoid.
- A inclinação em z = 0 é 1, o que é 4 vezes maior do que a melhor inclinação da sigmoid.

**Desvantagem:**

- A tanh ainda fica plana para números positivos grandes ou negativos grandes. Em z = 3, a inclinação já cai para cerca de 0,0099. Portanto, redes profundas com tanh ainda sofrem com **gradientes desvanecentes**.

**Onde é usada:** A Tanh é usada em **camadas ocultas** de redes menores e dentro de modelos sequenciais mais antigos, como [RNNs](https://outcomeschool.com/blog/recurrent-neural-network) e [LSTMs](https://outcomeschool.com/blog/lstm-and-gru). Também é utilizada em uma camada de saída quando a resposta precisa estar entre -1 e 1.

Chegou a hora de aprender sobre a função mais popular de todas: ReLU.

## ReLU

**ReLU (Rectified Linear Unit) é uma função de ativação que mantém um número positivo exatamente como está e transforma qualquer número negativo em 0.**

A fórmula é:

**relu(z) = max(0, z)**

Vamos ver alguns valores:

| z | relu(z) |
| --- | --- |
| -10 | 0 |
| -2 | 0 |
| 0 | 0 |
| 2 | 2 |
| 10 | 10 |

Se o número for negativo, a saída é 0. Caso contrário, o número passa sem alterações.

Mesmo que cada metade seja uma linha reta, a dobra em 0 torna a ReLU não linear. E muitos neurônios ReLU juntos, cada um dobrando em um ponto diferente, conseguem construir formatos extremamente complexos.

**Vantagens:**

- Para números positivos, a inclinação é sempre exatamente 1. Ela nunca fica plana do lado positivo, portanto a ReLU não encolhe o gradiente enquanto ele flui para trás por muitas camadas. Essa é uma das principais razões pelas quais redes muito profundas se tornaram muito mais fáceis de treinar.
- É muito rápida de calcular. Não há exponencial `e` nem divisão, apenas uma comparação com 0.
- Muitos neurônios produzem exatamente 0, de modo que apenas alguns ficam ativos ao mesmo tempo. Isso é chamado de **esparsidade (sparsity)** e torna a rede mais simples e eficiente.

**Desvantagem: ReLU Morto (Dying ReLU)**

Para números negativos, a saída é 0 e a inclinação também é 0.

Agora, suponha que, durante o treinamento, os pesos de um neurônio mudem de tal maneira que seu `z` fique negativo para todas as entradas. Então, o neurônio sempre produzirá 0 e seu gradiente será sempre 0. Como o gradiente é 0, seus pesos nunca mais mudam. O neurônio fica travado e para de aprender. Isso é chamado de problema do **dying ReLU** (ReLU morto).

Então, como podemos resolver isso? A resposta é o **Leaky ReLU**. Em vez de retornar 0 para números negativos, ele retorna um valor minúsculo:

**leaky_relu(z) = max(0.01 * z, z)**

Para z = -2, o Leaky ReLU retorna -0,02 em vez de 0. A inclinação para números negativos agora é 0,01, e não 0, permitindo que o neurônio continue aprendendo e volte a ficar ativo.

**Onde é usada:** ReLU e suas variantes são a escolha padrão para **camadas ocultas** na maioria das redes neurais modernas. Muitos LLMs modernos usam variantes mais suaves da ReLU, como [GELU e SwiGLU](https://outcomeschool.com/blog/feed-forward-networks-in-llms), que seguem a mesma ideia central.

Se você quiser se aprofundar em Backpropagation, Descida do Gradiente (Gradient Descent) e Funções de Perda (Loss Functions), e construir uma Rede Neural do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

Isso foi tudo sobre a ReLU. Agora, vamos passar para a Softmax.

## Softmax

**Softmax é uma função de ativação que converte uma lista de números em uma lista de probabilidades cuja soma é igual a 1.**

Sigmoid, Tanh e ReLU operam sobre um número de cada vez. A Softmax é diferente: ela trabalha sobre toda a lista de números da camada de saída em conjunto.

A fórmula é:

**softmax(z_i) = e^(z_i) / (soma de e^(z_j) para todo j)**

Aqui, `z_i` é a pontuação de uma classe. Elevamos `e` a essa pontuação e dividimos o resultado pela soma de `e` elevado a cada pontuação da lista. Isso garante que toda saída seja positiva e que todas as saídas somem exatamente 1.

Suponha que uma rede precise decidir se uma imagem é de um gato, um cachorro ou um pássaro. A camada de saída gera três pontuações brutas: `[2.0, 1.0, 0.1]`. Essas pontuações brutas são chamadas de [**logits**](/blog/logits-em-machine-learning).

**Passo 1:** Elevamos `e` a cada pontuação: e^2.0 = 7.389, e^1.0 = 2.718 e e^0.1 = 1.105.

**Passo 2:** Somamos os valores: 7.389 + 2.718 + 1.105 = 11.212.

**Passo 3:** Dividimos cada resultado pelo total. Para Gato, 7.389 / 11.212 = 0.659.

Após a softmax:

| Classe | Pontuação (logit) | Probabilidade |
| --- | --- | --- |
| Gato | 2.0 | 0.659 |
| Cachorro | 1.0 | 0.242 |
| Pássaro | 0.1 | 0.099 |

Aqui, podemos ver que as probabilidades somam 0.659 + 0.242 + 0.099 = 1.0, e a maior pontuação recebe a maior probabilidade. Há um artigo detalhado sobre [Cross-Entropy Loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss) que explica como essas probabilidades são usadas para medir o erro durante o treinamento.

**Onde é usada:** A Softmax é usada na **camada de saída** quando a rede precisa escolher uma resposta entre várias classes. Um LLM também utiliza softmax para transformar suas pontuações em probabilidades para cada token do seu vocabulário e, em seguida, [escolhe o próximo token](/blog/top-k-e-top-p-sampling-llms) a partir delas. Temos um artigo completo sobre a [Função Softmax](/blog/funcao-softmax-machine-learning) que aborda temperatura e o truque de estabilidade numérica do início ao fim.

Agora, vamos ver todas as quatro funções em código.

```python
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def tanh(z):
    return np.tanh(z)

def relu(z):
    return np.maximum(0, z)

def softmax(z):
    e = np.exp(z)
    return e / e.sum()

z = np.array([-2.0, 0.0, 2.0])
print("sigmoid:", np.round(sigmoid(z), 3))
print("tanh:   ", np.round(tanh(z), 3))
print("relu:   ", relu(z))
print("softmax:", np.round(softmax(np.array([2.0, 1.0, 0.1])), 3))
```

Aqui, escrevemos cada fórmula como uma pequena função em Python usando NumPy. Passamos os mesmos três números `-2`, `0` e `2` para sigmoid, tanh e relu. Para a softmax, passamos os três logits do nosso exemplo de gato, cachorro e pássaro.

A saída impressa será:

```text
sigmoid: [0.119 0.5   0.881]
tanh:    [-0.964  0.     0.964]
relu:    [0. 0. 2.]
softmax: [0.659 0.242 0.099]
```

Esses são exatamente os números que calculamos nas tabelas acima.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Qual Função de Ativação vai em cada camada?

Agora, a próxima grande pergunta é: qual função de ativação devemos usar em cada camada?

Uma rede neural possui três tipos de camadas:

- **Camada de entrada (Input layer):** Recebe os dados brutos. Não possui função de ativação.
- **Camadas ocultas (Hidden layers):** São as camadas intermediárias que aprendem os padrões.
- **Camada de saída (Output layer):** Entrega a resposta final.

Nas camadas ocultas, o papel da função de ativação é adicionar não linearidade e permitir que o gradiente flua bem. Na camada de saída, o papel é entregar a resposta no formato adequado.

Vamos visualizar isso em um diagrama:

```text
┌───────────────────────────────────────┐
│ Camada de entrada                     │
│ dados brutos, sem ativação            │
└───────────────────┬───────────────────┘
                    ↓
┌───────────────────────────────────────┐
│ Camada oculta 1                       │
│ ReLU (escolha padrão)                 │
└───────────────────┬───────────────────┘
                    ↓
┌───────────────────────────────────────┐
│ Camada oculta 2                       │
│ ReLU (escolha padrão)                 │
└───────────────────┬───────────────────┘
                    ↓
┌───────────────────────────────────────┐
│ Camada de saída                       │
│ a ativação depende da tarefa          │
└───────────────────┬───────────────────┘
      ┌─────────────┼─────────────┐
      ↓             ↓             ↓
┌───────────┐ ┌───────────┐ ┌───────────┐
│ É spam?   │ │ Gato/Cão  │ │ Preço     │
│ Sigmoid   │ │ Softmax   │ │ Nenhuma   │
└───────────┘ └───────────┘ └───────────┘
```

Aqui, podemos observar que as camadas ocultas usam ReLU, e a camada de saída usa a função de ativação correspondente ao tipo de resposta esperada:

- **Sim ou não** (spam ou não spam): Sigmoid, que retorna uma probabilidade entre 0 e 1.
- **Uma entre várias classes** (gato, cachorro ou pássaro): Softmax, que retorna probabilidades que somam 1.
- **Qualquer número** (o preço de uma casa): nenhuma função de ativação, para que a saída possa assumir qualquer valor.

## Comparação das Funções de Ativação

Veja na tabela abaixo as principais diferenças entre Sigmoid, Tanh, ReLU e Softmax para facilitar a compreensão.

| Característica | Sigmoid | Tanh | ReLU | Softmax |
| --- | --- | --- | --- | --- |
| Fórmula | 1 / (1 + e^(-z)) | (e^z - e^(-z)) / (e^z + e^(-z)) | max(0, z) | e^(z_i) / soma de e^(z_j) |
| Faixa de saída | 0 a 1 | -1 a 1 | 0 a infinito | 0 a 1, todas somam 1 |
| Centrada em 0 | Não | Sim | Não | Não |
| Opera sobre | Um número | Um número | Um número | Lista inteira de números |
| Principal limitação | Gradientes desvanecentes | Gradientes desvanecentes | ReLU morto (Dying ReLU) | Não usada em camadas ocultas |
| Velocidade | Mais lenta (usa e) | Mais lenta (usa e) | Muito rápida (uma comparação) | Mais lenta (usa e) |
| Mais usada em | Camada de saída, sim/não | Camadas ocultas, RNNs | Camadas ocultas (padrão) | Camada de saída, várias classes |

Agora você já compreende o que são funções de ativação, por que uma rede neural precisa de não linearidade e onde utilizar Sigmoid, Tanh, ReLU e Softmax.

## Perguntas Frequentes

### Uma rede neural consegue funcionar sem função de ativação?

Ela consegue executar, mas não consegue aprender padrões complexos. Sem uma função de ativação, cada camada faz apenas um cálculo linear, e empilhar cálculos lineares continua resultando em uma única linha reta. Assim, mesmo uma rede profunda com 100 camadas não seria mais poderosa do que uma única camada.

### Por que a ReLU é preferida em relação à Sigmoid nas camadas ocultas?

A ReLU é preferida porque sua inclinação é sempre exatamente 1 para números positivos, o que evita que o gradiente encolha ao fluir para trás por muitas camadas. Já a Sigmoid tem inclinação máxima de 0,25, fazendo com que o gradiente se torne minúsculo e as primeiras camadas quase parem de aprender. Além disso, a ReLU é muito mais rápida de calcular.

### Qual é a diferença entre ReLU e Leaky ReLU?

A ReLU transforma todo número negativo em 0, fazendo com que um neurônio cuja entrada seja sempre negativa receba gradiente 0 e pare de aprender. A Leaky ReLU retorna um valor minúsculo em vez de 0 — 0,01 vezes a entrada — para números negativos. Sua inclinação no lado negativo é 0,01, permitindo que o neurônio continue aprendendo e possa voltar a ficar ativo.

### LLMs usam funções de ativação?

Sim. Muitos LLMs modernos utilizam variantes mais suaves da ReLU, como GELU e [SwiGLU](https://outcomeschool.com/blog/swiglu), que seguem a mesma ideia central. Um LLM também usa a softmax para transformar suas pontuações em probabilidades para cada token do seu vocabulário e, em seguida, escolher o próximo token a partir delas.

### Por que não há função de ativação na camada de saída ao prever um preço?

Quando a rede precisa prever qualquer número, como o preço de uma casa, a saída não deve ser comprimida para uma faixa fixa. A Sigmoid forçaria o valor entre 0 e 1, e a ReLU bloquearia valores negativos. Por isso, não usamos função de ativação, permitindo que a saída assuma qualquer valor.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/activation-functions).
