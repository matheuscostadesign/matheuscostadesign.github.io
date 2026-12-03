---
title: "Machine Learning: o que é e como funciona na prática"
description: "Machine Learning é o campo da ciência da computação que dá aos computadores a capacidade de aprender padrões a partir de dados sem programação explícita."
slug: o-que-e-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/machine-learning.webp
imageCaption: "Representação visual dos fundamentos de Machine Learning e do aprendizado de padrões a partir de dados."
comments: true
---

Machine Learning é um campo da ciência da computação que dá aos computadores a capacidade de aprender a partir de dados sem serem explicitamente programados.

Mais um artigo sobre Introdução ao Machine Learning. Acredite, este texto será a introdução mais simples que você vai encontrar sobre o termo **Machine Learning**. Então, vamos começar sem perder tempo.

## O que é Machine Learning?

Vamos começar pela definição da Wikipédia.

> **Machine learning** é um campo da ciência da computação que dá aos computadores a capacidade de aprender sem serem explicitamente programados.

Isso significa que existem **algoritmos genéricos de machine learning** capazes de revelar informações interessantes sobre um conjunto de dados sem que você precise escrever um código personalizado específico para aquele problema.

Em vez de escrever código específico para o problema, você fornece dados ao **algoritmo genérico de machine learning**, e ele encontra o **padrão** oculto nesses dados.

Por exemplo, um algoritmo de classificação é capaz de agrupar dados em diferentes categorias. O mesmo algoritmo que reconhece dígitos manuscritos também pode classificar e-mails como spam ou não spam. O algoritmo permanece o mesmo; apenas os dados de treinamento mudam, fazendo com que ele aprenda regras diferentes ao encontrar padrões distintos nos dados.

<figure>
  <img src="/assets/images/posts/2026/12/fde/machine-learning-generic-algo-examples.webp" alt="Exemplos de algoritmos genéricos de Machine Learning aplicados a diferentes problemas usando apenas conjuntos de dados distintos" loading="lazy" />
  <figcaption>O mesmo algoritmo genérico de Machine Learning pode resolver problemas diferentes apenas mudando os dados de treinamento.</figcaption>
</figure>

Temos um artigo detalhado sobre [como funciona uma Support Vector Machine (SVM)](https://outcomeschool.com/blog/support-vector-machine-svm) que explica passo a passo um desses algoritmos de classificação.

Mas a verdadeira pergunta é: como a máquina adquire a capacidade de aprender — e ainda por cima sem ser explicitamente programada?

Afinal, todos sabemos que tudo o que uma máquina faz acontece porque ela foi explicitamente programada para fazer aquilo.

A capacidade de aprender sem ser explicitamente programada resume-se a encontrar o **padrão**.

Vamos descobrir como ela encontra esse **padrão** analisando o conjunto de dados abaixo:

| x1 | x2 | y |
| --- | --- | --- |
| 4 | 2 | 8 |
| 1 | 2 | 5 |
| 0 | 5 | 10 |
| 2 | 1 | 4 |

Cada linha da tabela é apenas uma tripla: `x1`, `x2` e `y`. Existe um padrão simples escondido aí. Para cada linha, `y` está relacionado aos valores de `x1` e `x2`. Tente descobrir o padrão por conta própria antes de continuar a leitura.

Neste caso, com um pouco de papel e lápis, você consegue perceber que:

```text
y = x1 + 2 × x2
```

E também podemos escrever essa relação da seguinte forma:

```text
y = w1 × x1 + w2 × x2

onde w1 = 1 e w2 = 2
```

Encontramos o **padrão** aqui. A relação entre `y`, `x1` e `x2` vem das constantes `w1` e `w2`. Essas constantes atuam como os **pesos** (weights) na equação linear que conecta `y` a `x1` e `x2`.

O que realmente fizemos aqui foi o seguinte:

Construímos um **modelo** simples: um modelo linear, pois ele representa uma relação em linha reta entre as entradas (`x1` e `x2`) e a saída (`y`):

```text
y = w1 × x1 + w2 × x2
```

Em seguida, aprendemos os **pesos** observando o conjunto de dados.

Pesos aprendidos: **w1 = 1 e w2 = 2**

Encontramos o **padrão** e aprendemos os **pesos**.

Depois de aprender os pesos `w1` e `w2`, podemos usá-los para **prever** `y` para quaisquer novos valores de `x1` e `x2`, mesmo aqueles que **não** estavam no nosso conjunto de dados original. Por exemplo, se `x1 = 3` e `x2 = 4`, basta substituí-los na equação `y = x1 + 2 × x2` e você obtém `y = 11`.

Acabamos de construir um modelo capaz de **prever** resultados para qualquer nova entrada.

Mas repare: fizemos tudo isso nós mesmos, sem usar nenhuma máquina.

Esse era um conjunto de dados pequeno que representava uma relação linear entre as entradas (`x1` e `x2`) e a saída (`y`), e conseguimos encontrar o padrão manualmente. Agora imagine um conjunto de dados com milhares ou milhões de linhas e, em vez de apenas duas entradas (`x1` e `x2`), você tem centenas ou milhares de entradas. De repente, "encontrar o padrão" deixa de ser algo que pode ser feito à mão.

É exatamente aí que o Machine Learning brilha.

Todo o trabalho de um modelo de Machine Learning consiste em:

**Receber dados → Encontrar o padrão → Aprender os pesos (w1, w2).**

Esses pesos tornam-se o "conhecimento" do modelo.

Portanto, quando dizemos que *a máquina aprende*, queremos dizer simplesmente o seguinte: **ela continua ajustando os pesos até que o y previsto corresponda ao y real da forma mais próxima possível.**

- **y real (actual y)** é o valor verdadeiro do seu conjunto de dados, o gabarito (ground truth), **representado por y**.
- **y previsto (predicted y)** é o valor que o modelo calcula usando os pesos atuais, **representado por ŷ**.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você atua hoje, com dedicação você pode migrar para funções como:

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

**Mas de onde vêm esses pesos?**

O processo de aprendizado funciona assim:

- **Começar com [pesos aleatórios](https://outcomeschool.com/blog/random-weight-initialization)**: no início, o modelo não sabe nada.
- **Fazer uma previsão usando esses pesos**: `ŷ = w1 × x1 + w2 × x2`.
- **Comparar a previsão com o valor real (y)**: isso nos mostra o quão errada foi a previsão. **Erro = y real - y previsto = y − ŷ.**
- **Ajustar os pesos**: o modelo altera levemente `w1` e `w2` para que a próxima previsão fique um pouco melhor.
- **Repetir esse processo milhares de vezes**: cada iteração aproxima o modelo do padrão verdadeiro.

Todo esse ciclo é chamado de **treinamento** (training).

Vamos ver, passo a passo, como isso acontece.

```text
ŷ = w1 × x1 + w2 × x2
```

```text
Erro = y real - y previsto = y − ŷ
```

### Passo 1

Assuma pesos iniciais: **w1 = 0, w2 = 0**

Calcule o `ŷ` previsto com esses pesos para cada linha.

| x1 | x2 | y real | ŷ previsto | erro (y − ŷ) |
| --- | --- | --- | --- | --- |
| 4 | 2 | 8 | 0.0000 | 8.0000 |
| 1 | 2 | 5 | 0.0000 | 5.0000 |
| 0 | 5 | 10 | 0.0000 | 10.0000 |
| 2 | 1 | 4 | 0.0000 | 4.0000 |

### Passo 2

Ajustado: **w1 = 0.225000, w2 = 0.400000**

| x1 | x2 | y real | ŷ previsto | erro (y − ŷ) |
| --- | --- | --- | --- | --- |
| 4 | 2 | 8 | 1.7000 | 6.3000 |
| 1 | 2 | 5 | 1.0250 | 3.9750 |
| 0 | 5 | 10 | 2.0000 | 8.0000 |
| 2 | 1 | 4 | 0.8500 | 3.1500 |

### Passo 3

Ajustado: **w1 = 0.402375, w2 = 0.718500**

| x1 | x2 | y real | ŷ previsto | erro (y − ŷ) |
| --- | --- | --- | --- | --- |
| 4 | 2 | 8 | 3.0465 | 4.9535 |
| 1 | 2 | 5 | 1.8394 | 3.1606 |
| 0 | 5 | 10 | 3.5925 | 6.4075 |
| 2 | 1 | 4 | 1.5233 | 2.4767 |

### ...

### ...

### ...

### Passo 1000

Ajustado: **w1 = 1 e w2 = 2**

| x1 | x2 | y real | ŷ previsto | erro (y − ŷ) |
| --- | --- | --- | --- | --- |
| 4 | 2 | 8 | 8 | 0 |
| 1 | 2 | 5 | 5 | 0 |
| 0 | 5 | 10 | 10 | 0 |
| 2 | 1 | 4 | 4 | 0 |

Estamos testando diferentes valores de `w1` e `w2`. Ao longo de muitas iterações, os erros diminuem e os pesos caminham na direção dos valores que explicam os dados (neste exemplo, exatamente `w1 = 1` e `w2 = 2`).

A técnica de ajustar gradualmente os pesos é conduzida por algo que você ouvirá em todo lugar no universo de Machine Learning: [**Gradiente Descendente**](/blog/gradiente-descendente-como-funciona) (*Gradient Descent*). Esse é o algoritmo que ajuda o modelo a dar passos graduais em direção a pesos melhores, fazendo com que o erro diminua com o tempo. Explicar o Gradiente Descendente em profundidade foge ao escopo deste artigo, mas agora você já entende por que precisamos dele.

Por enquanto, pense no **Gradiente Descendente** como o mecanismo que **guia** o modelo para encontrar os melhores pesos que se ajustam aos dados.

Na verdade, podemos programar todo esse processo por conta própria. Cada etapa do ciclo de aprendizado — prever, medir o erro, ajustar os pesos e repetir — pode ser escrita em apenas algumas linhas de código.

O código Python a seguir demonstra como implementar o modelo linear `y = w1 * x1 + w2 * x2` e aprender os pesos usando gradiente descendente durante 1000 passos. **Omitimos alguns detalhes técnicos, como o funcionamento exato da taxa de aprendizado (`learning_rate`) e da fórmula do gradiente, para manter o exemplo simples para fins didáticos**.

```python
import numpy as np

X = np.array([[4, 2],
              [1, 2],
              [0, 5],
              [2, 1]], dtype=float)

y = np.array([8, 5, 10, 4], dtype=float)

w = np.array([0.0, 0.0])
learning_rate = 0.01
steps = 1000
n = X.shape[0]

for step in range(steps):
    y_pred = np.dot(X, w)
    error = y - y_pred
    gradient = -(2/n) * np.dot(X.T, error)
    w = w - learning_rate * gradient

    if (step+1) % 10 == 0:
        print(f"Após o Passo {step+1}: w1 = {w[0]:.6f}, w2 = {w[1]:.6f}")

print("\nPesos finais aprendidos:")
print(f"w1 = {w[0]:.6f}, w2 = {w[1]:.6f}")

x_new = np.array([3, 4])
y_new = np.dot(x_new, w)
print(f"\nPrevisão para x1=3, x2=4: y = {y_new:.2f}")
```

Você pode executar esse código em um interpretador Python na sua máquina local ou em um editor online e observar como os pesos aprendem gradualmente o padrão e as previsões melhoram ao longo do tempo.

**Mantenha-se atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

Como engenheiros de Machine Learning, nosso fluxo de trabalho funciona assim:

- Entender os dados.
- Escolher o modelo adequado: um modelo linear se a relação for simples, um [modelo baseado em árvores](https://outcomeschool.com/blog/decision-trees-and-random-forests) se as fronteiras de decisão forem complexas, ou um modelo de deep learning quando os padrões forem altamente não lineares ou o volume de dados for grande.
- Treinar o modelo para aprender os pesos.
- [Avaliar](/blog/divisao-treino-validacao-teste-machine-learning).
- [Colocar em produção (deploy)](/blog/deploy-nuvem-vs-on-device-ia) para fazer previsões em novos dados.

Temos um artigo detalhado sobre [como funciona o Tradeoff entre Viés e Variância (Bias-Variance Tradeoff)](/blog/bias-variance-tradeoff-vies-variancia) que explica como escolher um modelo que não seja nem simples demais nem complexo demais.

Machine Learning = Aprender os melhores pesos a partir dos dados.

Uma vez que o modelo aprende os pesos corretos, ele se torna capaz de prever saídas para novas entradas que nunca viu antes. Essa é a "mágica" do machine learning, mas como você pôde ver, não há mágica nenhuma — é apenas matemática.

Antes de encerrar, vale a pena entender onde o Machine Learning se encaixa no universo mais amplo da Inteligência Artificial.

<figure>
  <img src="/assets/images/posts/2026/12/fde/ai-landscape.webp" alt="Diagrama hierárquico mostrando a relação entre Inteligência Artificial, Machine Learning, Deep Learning, IA Generativa e LLMs" loading="lazy" />
  <figcaption>Panorama da Inteligência Artificial: como IA, Machine Learning, Deep Learning, IA Generativa e LLMs se relacionam entre si.</figcaption>
</figure>

Para colocar tudo em contexto, veja como os diferentes termos de IA se relacionam:

- **Inteligência Artificial (IA)**: o campo mais amplo, abrangendo qualquer sistema que imita inteligência semelhante à humana.
- **Machine Learning (ML)**: um subconjunto da IA que aprende padrões a partir de dados (exatamente o que acabamos de explorar).
- **Deep Learning (DL)**: um subconjunto do ML que utiliza [redes neurais](/blog/redes-neurais-o-que-sao-como-funcionam) com muitas camadas.
- [**IA Generativa**](/blog/o-que-e-ia-generativa): modelos de deep learning capazes de criar novos conteúdos — texto, imagem, áudio e vídeo.
- **LLMs (Large Language Models)**: um tipo específico de IA generativa especializado em compreender e gerar linguagem humana.

Isso resume o essencial sobre Machine Learning.

Se você quiser se aprofundar nos fundamentos de Machine Learning, Gradiente Descendente, Regressão Linear e Deep Learning, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Perguntas Frequentes

### Machine Learning é a mesma coisa que Inteligência Artificial?

Não. Inteligência Artificial é o campo mais amplo, cobrindo qualquer sistema que imita inteligência semelhante à humana. Machine Learning é um subconjunto da IA que aprende padrões a partir de dados. Deep Learning é um subconjunto ainda mais específico de Machine Learning que usa redes neurais com muitas camadas.

### Precisamos escrever um código novo para cada problema de Machine Learning?

Não. O Machine Learning usa algoritmos genéricos, então fornecemos os dados ao algoritmo e ele encontra o padrão oculto nesses dados. O mesmo algoritmo de classificação que reconhece dígitos manuscritos também pode classificar e-mails como spam ou não spam. Apenas os dados de treinamento mudam.

### O que os pesos de um modelo realmente representam?

Os pesos são o conhecimento do modelo. Eles são as constantes que ligam as entradas à saída, como `w1` e `w2` em uma equação linear. Uma vez que o modelo aprende os pesos corretos, ele consegue prever saídas para novas entradas que nunca viu antes.

### Qual é o papel do Gradiente Descendente no treinamento?

O Gradiente Descendente é o mecanismo que guia o modelo para encontrar os melhores pesos. Ele ajuda o modelo a avançar passo a passo em direção a pesos melhores, de modo que o erro entre o valor previsto e o valor real diminua ao longo do tempo.

### Existe alguma mágica na forma como uma máquina aprende?

Não. Não existe mágica alguma, apenas matemática. O modelo começa com pesos aleatórios, faz uma previsão, compara com o valor real e ajusta levemente os pesos. Ele repete esse ciclo milhares de vezes até que o valor previsto se aproxime ao máximo do valor real.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/machine-learning).
