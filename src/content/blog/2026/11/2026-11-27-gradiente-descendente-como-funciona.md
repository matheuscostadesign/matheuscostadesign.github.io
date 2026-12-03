---
title: "Gradiente Descendente: como funciona a matemática por trás do algoritmo"
description: "O Gradiente Descendente é o algoritmo de otimização que reduz a perda de um modelo ajustando seus pesos passo a passo na direção de maior queda do erro."
slug: gradiente-descendente-como-funciona
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/math-behind-gradient-descent.webp
imageCaption: "Representação visual da curva de perda e da otimização de pesos passo a passo no algoritmo de Gradiente Descendente"
comments: true
---

O Gradiente Descendente (*Gradient Descent*) é o algoritmo de otimização utilizado para treinar modelos de Machine Learning. Ele reduz a perda (*loss*) movendo os pesos do modelo, passo a passo, na direção em que a perda diminui mais rapidamente.

Neste artigo, vamos aprender sobre a matemática por trás do gradiente descendente por meio de um exemplo numérico passo a passo.

O gradiente descendente é o algoritmo de otimização mais fundamental usado para treinar modelos de [Machine Learning](/blog/o-que-e-machine-learning) e Deep Learning. Compreender a matemática por trás dele nos dá uma visão clara de como os modelos realmente aprendem. Não se preocupe: vamos passar por cada conceito passo a passo para que tudo seja fácil de entender.

Vamos abordar os seguintes tópicos:

- O que é uma Função de Perda (Loss Function)?
- O que é o Gradiente Descendente?
- A Intuição por trás do Gradiente Descendente
- A Matemática por trás do Gradiente Descendente
- Exemplo Numérico Passo a Passo
- Gradiente Descendente com Múltiplos Parâmetros
- O Papel da Taxa de Aprendizado (Learning Rate)
- Tipos de Gradiente Descendente
- Gradiente Descendente em Python

## Visão Geral

Antes de entrarmos nos detalhes, vamos entender o panorama geral.

Um modelo aprende ajustando seus pesos (*weights*) para que suas previsões fiquem cada vez mais próximas dos valores reais. O gradiente descendente é o algoritmo que diz ao modelo exatamente como ajustar esses pesos. Ele continua empurrando os pesos suavemente na direção que reduz o erro, passo a passo, até que o erro seja o menor possível.

Em palavras simples:

**Gradiente Descendente = Uma maneira simples de deslizar para baixo na curva de erro, passo a passo, até chegarmos ao ponto mais baixo.**

## O que é uma Função de Perda (Loss Function)?

Antes de aprendermos sobre o gradiente descendente, precisamos primeiro entender o que é uma **função de perda (*loss function*)**.

Uma **função de perda** é uma função matemática que mede o quão distante a previsão do modelo está do valor real. Em termos simples, ela nos diz o quão errado o modelo está.

Digamos que estamos construindo um modelo que prevê preços de imóveis. O preço real de uma casa é 60 e nosso modelo prevê 50. O erro é 60 - 50 = 10. Uma forma comum de medir esse erro é elevá-lo ao quadrado. Assim, a perda passa a ser (60 - 50)² = 100.

Elevamos o erro ao quadrado por duas razões. Primeiro, elevar ao quadrado torna todos os erros positivos, de modo que erros negativos e positivos não se anulem mutuamente. Segundo, elevar ao quadrado penaliza erros grandes muito mais do que erros pequenos.

Quando temos muitos exemplos de dados, calculamos a média desses erros quadráticos em todo o conjunto de dados (*dataset*). Isso é chamado de **Erro Quadrático Médio (*Mean Squared Error* — MSE)**, e é uma das funções de perda mais comuns em Machine Learning.

**Nosso objetivo durante o treinamento é tornar essa perda a menor possível.** E é exatamente aí que o gradiente descendente entra em cena.

## O que é o Gradiente Descendente?

Vamos decompor o termo em inglês: **Gradient Descent = Gradient + Descent** (Gradiente + Descida).

- **Gradiente (*Gradient*)** significa a inclinação de uma superfície em uma direção específica.
- **Descendente (*Descent*)** significa ir para baixo (descer).

Portanto, **Gradiente Descendente** significa descer na direção da inclinação mais acentuada.

Em palavras simples, **o gradiente descendente é um algoritmo de otimização que encontra os valores dos pesos capazes de minimizar a função de perda.** Ele faz isso ajustando repetidamente os pesos na direção que reduz a perda.

## A Intuição por trás do Gradiente Descendente

A melhor maneira de aprender isso é por meio de uma analogia prática.

Suponha que estamos no topo de uma colina cercados por uma neblina densa. Não conseguimos enxergar o fundo do vale. A única coisa que conseguimos sentir é a inclinação do chão sob os nossos pés. Nosso objetivo é chegar ao fundo do vale (o ponto mais baixo).

Então, o que faríamos? Sentiríamos a inclinação do terreno com os pés e daríamos um passo na direção em que o chão desce. Se a inclinação for muito íngreme, damos um passo maior. Se a inclinação for suave, damos um passo menor. Continuamos repetindo esse processo até que o chão pareça plano, o que significa que chegamos ao fundo do vale.

Isso é exatamente o que o gradiente descendente faz. A colina é a função de perda. O fundo do vale é a perda mínima. A inclinação que sentimos sob os pés é o gradiente. E cada passo que damos é uma atualização de pesos.

## A Matemática por trás do Gradiente Descendente

Agora, vamos entender a matemática real por trás do gradiente descendente. Vamos manter tudo simples e avançar passo a passo.

### O que é uma Derivada?

Uma **derivada** nos informa a taxa de variação de uma função. Em palavras simples, ela nos diz a inclinação da função em um determinado ponto.

Digamos que estamos dirigindo um carro. O velocímetro nos mostra o quão rápido nossa posição está mudando com o tempo. Essa velocidade é a derivada da nossa posição em relação ao tempo.

Da mesma forma, no gradiente descendente, precisamos saber a inclinação da função de perda no valor atual do peso. A derivada nos diz exatamente isso.

Para uma função `f(w)`, a derivada é escrita conforme abaixo:

```text
f'(w) = df(w)/dw
```

Aqui, `f'(w)` nos diz o quanto a saída de `f` muda quando alteramos `w` por uma quantidade minúscula.

- Se a derivada for **positiva**, a função está subindo (a inclinação aponta para cima).
- Se a derivada for **negativa**, a função está descendo (a inclinação aponta para baixo).
- Se a derivada for **zero**, a função está plana (estamos em um ponto de mínimo ou de máximo).

### A Regra de Atualização

Agora que sabemos o que a derivada (gradiente) nos informa, podemos definir como atualizar o peso. A regra de atualização do gradiente descendente é a seguinte:

```text
w_new = w_old - α * f'(w_old)
```

Onde:

- `w_old` é o valor atual do peso
- `w_new` é o valor atualizado do peso
- `α` (alfa) é a **taxa de aprendizado (*learning rate*)**, um pequeno número positivo que controla o tamanho do passo
- `f'(w_old)` é o gradiente (derivada) calculado no peso atual

Surge então a pergunta: por que subtraímos o gradiente?

Porque queremos descer a ladeira (reduzir a perda). Se o gradiente for positivo (inclinação subindo para a direita), subtraí-lo nos move para a esquerda (descendo a ladeira). Se o gradiente for negativo (inclinação descendo para a direita), subtrair um número negativo equivale a somar, então nos movemos para a direita (também descendo a ladeira). Dessa maneira, não importa de qual lado do ponto mínimo estejamos, sempre nos moveremos em direção ao mínimo.

Essa é a beleza do sinal de menos na regra de atualização.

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

## Exemplo Numérico Passo a Passo

A melhor maneira de consolidar esse entendimento é acompanhando um exemplo concreto com números reais.

Digamos que nossa função de perda seja:

```text
f(w) = (w - 3)²
```

Aqui, sabemos que o mínimo dessa função ocorre em `w = 3`, porque `(3 - 3)² = 0`. Mas vamos assumir que o modelo não sabe disso. Ele começa com um palpite inicial e utiliza o gradiente descendente para encontrar o mínimo.

A derivada de `f(w) = (w - 3)²` é:

```text
f'(w) = 2 * (w - 3)
```

Agora, vamos começar com `w = 0` e uma taxa de aprendizado `α = 0.1`, aplicando a regra de atualização passo a passo.

| Passo | w (antes) | Gradiente: 2(w - 3) | Novo w: w - 0.1 * gradiente |
| --- | --- | --- | --- |
| 1 | 0 | 2(0 - 3) = -6 | 0 - 0.1 * (-6) = 0.6 |
| 2 | 0.6 | 2(0.6 - 3) = -4.8 | 0.6 - 0.1 * (-4.8) = 1.08 |
| 3 | 1.08 | 2(1.08 - 3) = -3.84 | 1.08 - 0.1 * (-3.84) = 1.464 |
| 4 | 1.464 | 2(1.464 - 3) = -3.072 | 1.464 - 0.1 * (-3.072) = 1.7712 |
| 5 | 1.7712 | 2(1.7712 - 3) = -2.4576 | 1.7712 - 0.1 * (-2.4576) = 2.0170 |

Aqui, podemos observar claramente que `w` está chegando cada vez mais perto de 3 a cada passo. O gradiente também vai ficando menor a cada iteração, o que significa que os passos diminuem automaticamente à medida que nos aproximamos do mínimo. É exatamente assim que o gradiente descendente converge para o ponto mínimo.

Para aprender sobre gradiente descendente, funções de perda e otimizadores em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Gradiente Descendente com Múltiplos Parâmetros

No exemplo acima, tínhamos apenas um peso `w`. Contudo, em uma [rede neural](/blog/redes-neurais-o-que-sao-como-funcionam) real, temos milhões de pesos. Então, como o gradiente descendente lida com múltiplos pesos simultaneamente?

Digamos que temos dois pesos, `w1` e `w2`, e nossa função de perda é `L(w1, w2)`. Precisamos descobrir como a perda varia em relação a cada peso separadamente. Isso é chamado de **derivada parcial**.

Pense da seguinte maneira: suponha que estamos ajustando uma TV que possui dois botões giratórios — um para o volume e outro para o brilho. Para entender o efeito isolado de cada botão, giramos um botão de cada vez enquanto mantemos o outro fixo. É exatamente isso que uma derivada parcial faz.

A derivada parcial de `L` em relação a `w1` é escrita conforme abaixo:

```text
∂L/∂w1
```

Aqui, o símbolo `∂` é apenas uma forma matemática de escrever "derivada em relação a uma variável enquanto mantemos todas as outras fixas".

O **gradiente** é o vetor que reúne todas as derivadas parciais. Para dois pesos, o gradiente é:

```text
gradiente = [∂L/∂w1, ∂L/∂w2]
```

E a regra de atualização para cada peso torna-se:

```text
w1_new = w1_old - α * ∂L/∂w1

w2_new = w2_old - α * ∂L/∂w2
```

Cada peso é atualizado de maneira independente usando sua própria derivada parcial. É assim que o gradiente descendente escala para milhões ou até mesmo bilhões de parâmetros em uma rede neural moderna.

## O Papel da Taxa de Aprendizado (Learning Rate)

A **taxa de aprendizado (*learning rate*, `α`)** controla o tamanho de cada passo dado durante o gradiente descendente. [Escolher a taxa de aprendizado certa](https://outcomeschool.com/blog/hyperparameter-tuning) é extremamente importante. Vamos ver o que acontece com diferentes taxas de aprendizado usando a nossa mesma função `f(w) = (w - 3)²`, partindo de `w = 0`.

**Taxa de aprendizado muito pequena (α = 0.01):**

```text
Passo 1: gradiente = 2(0 - 3) = -6, novo w = 0 - 0.01 * (-6) = 0.06
Passo 2: gradiente = 2(0.06 - 3) = -5.88, novo w = 0.06 - 0.01 * (-5.88) = 0.1188
```

Aqui, podemos notar que `w` quase não sai do lugar. De fato, após 20 passos com `α = 0.01`, `w` chega apenas a cerca de `0.997`, ainda bem longe de 3. Compare isso com `α = 0.1`, que alcançou cerca de 2.02 em apenas 5 passos (e 1.77 no 4º passo). Treinar com uma taxa de aprendizado minúscula tornará o processo extremamente lento.

**Taxa de aprendizado ideal (α = 0.1):**

Como vimos no nosso exemplo numérico anterior, `w` avança de forma constante e segura em direção a 3. Este é o cenário ideal.

**Taxa de aprendizado muito grande (α = 1.5):**

```text
Passo 1: gradiente = 2(0 - 3) = -6, novo w = 0 - 1.5 * (-6) = 9
Passo 2: gradiente = 2(9 - 3) = 12, novo w = 9 - 1.5 * 12 = -9
```

Aqui, `w` saltou de 0 direto para 9 (ultrapassando completamente o ponto mínimo 3, fenômeno conhecido como *overshooting*) e, em seguida, saltou de 9 para -9 (ficando ainda mais distante). O valor está divergindo em vez de convergir. Isso significa que a taxa de aprendizado é grande demais e o gradiente descendente jamais encontrará o mínimo.

Portanto, a taxa de aprendizado deve ser escolhida com muito cuidado. Se for pequena demais, o treinamento fica lento. Se for grande demais, o treinamento torna-se instável. Na prática, valores como 0.001 ou 0.01 costumam ser usados como ponto de partida. Para modelos grandes como Transformers, valores ainda menores, como `1e-4`, são comuns.

Essa mesma taxa de aprendizado reaparece quando pegamos um modelo pré-treinado e o adaptamos aos nossos próprios dados. Temos um artigo detalhado sobre [Como funciona o fine-tuning?](/blog/como-funciona-fine-tuning-llms) que mostra esse ciclo de atualização em ação.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Tipos de Gradiente Descendente

Até agora, trabalhamos com uma função simples `f(w) = (w - 3)²` para aprender a matemática. No entanto, na prática, a perda é calculada sobre um conjunto de dados de treinamento. Esse *dataset* pode ser gigantesco (milhões de exemplos), e calcular o gradiente sobre todos os exemplos de uma só vez pode ser muito lento. É aí que entram os diferentes tipos de gradiente descendente.

**Batch Gradient Descent (Gradiente Descendente em Lote Completo):** É o formato que estivemos discutindo até aqui. Ele utiliza todo o conjunto de dados de treinamento para calcular o gradiente em cada passo. O gradiente obtido é muito preciso, mas o cálculo torna-se lento para grandes volumes de dados.

**Stochastic Gradient Descent — SGD (Gradiente Descendente Estocástico):** Em vez de usar o conjunto de dados inteiro, o [SGD](https://outcomeschool.com/blog/optimizers-in-deep-learning) utiliza apenas um único ponto de dado escolhido aleatoriamente para calcular o gradiente em cada passo. Isso torna cada passo muito mais rápido, porém o gradiente fica ruidoso (*noisy*), pois se baseia em apenas um exemplo por vez.

**Nota:** No Deep Learning moderno, o termo "SGD" costuma ser usado de maneira ampla para se referir ao *mini-batch SGD*. Por exemplo, `torch.optim.SGD` no PyTorch funciona com qualquer [tamanho de lote (batch size)](/blog/epoch-batch-size-iteracao-machine-learning), e não apenas com um único exemplo. O nome acabou pegando mesmo que, na prática, o tamanho do lote quase sempre seja maior que um.

**Mini-Batch Gradient Descent (Gradiente Descendente em Mini-Lotes):** Este é o meio-termo ideal. Ele utiliza um pequeno lote (*batch*) de exemplos de dados (comumente 32, 64 ou 128, e às vezes muito maior para grandes modelos rodando em GPUs modernas) para calcular o gradiente. É muito mais rápido que o *Batch Gradient Descent* e bem menos ruidoso que o SGD puro.

Vamos resumir as diferenças em uma tabela para facilitar o entendimento:

| Tipo | Dados Usados por Passo | Velocidade | Precisão do Gradiente |
| --- | --- | --- | --- |
| Batch Gradient Descent | Dataset inteiro | Lenta | Alta |
| Stochastic Gradient Descent | 1 exemplo de dado | Rápida | Baixa (ruidosa) |
| Mini-Batch Gradient Descent | Um lote (ex.: 32 a 1024) | Moderada | Moderada |

Na prática, o **mini-batch gradient descent** é a abordagem mais utilizada no mercado porque oferece um excelente equilíbrio entre velocidade computacional e precisão de convergência.

Para dominar SGD, *mini-batch gradient descent* e ajuste de hiperparâmetros desde a base, temos um programa completo — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Gradiente Descendente em Python

Agora, vamos ver o gradiente descendente em ação com código Python. Utilizaremos a mesma função `f(w) = (w - 3)²` conforme abaixo:

```python
w = 0.0
learning_rate = 0.1

for step in range(50):
    gradient = 2 * (w - 3)
    w = w - learning_rate * gradient
    loss = (w - 3) ** 2
    print(f"Step {step + 1}: w = {w:.4f}, loss = {loss:.6f}")
```

Aqui, começamos com `w = 0.0` e uma taxa de aprendizado de `0.1`. Em cada passo, calculamos o gradiente, atualizamos o peso e imprimimos o valor atual de `w` junto com a perda (*loss*).

O último passo imprime o seguinte resultado:

```text
Step 50: w = 3.0000, loss = 0.000000
```

Após 50 passos, `w` é essencialmente 3 e a perda é essencialmente 0. O modelo encontrou o ponto mínimo com sucesso.

É assim que o gradiente descendente funciona em código. Em frameworks reais de Deep Learning como [PyTorch](https://outcomeschool.com/blog/how-does-pytorch-work) e TensorFlow, o exato mesmo princípio é aplicado, mas os gradientes são calculados automaticamente usando retropropagação (*backpropagation*). Temos um artigo detalhado sobre a [Matemática por trás do Backpropagation](https://outcomeschool.com/blog/math-behind-backpropagation) que explica passo a passo como esses gradientes são efetivamente computados.

## Juntando Tudo

Vamos recapitular o que aprendemos:

- A **função de perda (*loss function*)** mede o quão errada está a previsão do modelo.
- O **gradiente descendente** é o algoritmo que minimiza a perda ajustando os pesos.
- O **gradiente** (derivada) nos informa a direção e a inclinação da curva.
- A **regra de atualização** `w_new = w_old - α * gradiente` move o peso em direção ao ponto mínimo.
- A **taxa de aprendizado (*learning rate*)** controla o tamanho de cada passo.
- Na prática, o **mini-batch gradient descent** é utilizado para treinar grandes modelos.

É assim que funciona a matemática por trás do gradiente descendente — a base fundamental de como toda rede neural aprende.

## Perguntas Frequentes

### Por que subtraímos o gradiente em vez de somá-lo?

Porque queremos descer na curva e reduzir a perda. Se o gradiente for positivo, subtraí-lo move o peso para a esquerda, que é o sentido de descida. Se o gradiente for negativo, subtraí-lo equivale a somar, movendo o peso para a direita, que também é o sentido de descida. De qualquer forma, sempre caminhamos em direção ao mínimo.

### Com qual taxa de aprendizado devemos começar?

Na prática, valores como 0.001 ou 0.01 costumam ser adotados como ponto de partida. Para modelos grandes como Transformers, valores ainda menores, como `1e-4`, são comuns. Se a taxa de aprendizado for pequena demais, o treinamento será lento; se for grande demais, o treinamento ficará instável e poderá divergir.

### O SGD no PyTorch sempre usa apenas um único exemplo de dado?

Não. No Deep Learning moderno, o termo SGD é frequentemente usado de modo abrangente para significar *mini-batch SGD*. Por exemplo, `torch.optim.SGD` no PyTorch aceita qualquer tamanho de lote (*batch size*), não apenas um. O nome permaneceu por tradição, embora o tamanho do lote seja quase sempre maior que um na prática.

### Por que elevamos o erro ao quadrado no Erro Quadrático Médio (MSE)?

Elevamos o erro ao quadrado por dois motivos. Primeiro, elevar ao quadrado torna todos os erros positivos, evitando que erros positivos e negativos se cancelem ao calcular a média. Segundo, elevar ao quadrado penaliza erros grandes com muito mais rigor do que erros pequenos.

### Calculamos gradientes manualmente no PyTorch e no TensorFlow?

Não. Frameworks como PyTorch e TensorFlow aplicam o mesmo princípio do gradiente descendente, mas todos os gradientes são calculados automaticamente por meio do algoritmo de *backpropagation* (diferenciação automática).

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/math-behind-gradient-descent).
