---
title: "Redes Neurais: o que são e como funcionam passo a passo"
description: "Entenda como funcionam as redes neurais passo a passo: neurônios, pesos, bias, funções de ativação, forward pass, loss, gradiente descendente e backpropagation."
slug: redes-neurais-o-que-sao-como-funcionam
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/neural-network.webp
imageCaption: "Ilustração conceitual de uma rede neural artificial organizada em camadas de entrada, ocultas e de saída"
comments: true
---

Uma Rede Neural é um modelo composto por muitas pequenas unidades chamadas neurônios, organizadas em camadas, que transformam números de entrada em uma previsão. Ela aprende ajustando seus números repetidamente até que suas previsões fiquem próximas das respostas corretas.

Neste artigo, vamos aprender o que é uma Rede Neural e como ela funciona. Também veremos o que um único neurônio faz com seus pesos, bias e função de ativação, como os neurônios são organizados em camadas, como um forward pass transforma números em uma previsão por meio de um pequeno exemplo prático passo a passo, como a rede aprende com seus erros usando loss, gradiente descendente e backpropagation, e onde as Redes Neurais são usadas.

Abordaremos os seguintes tópicos:

- O que é uma Rede Neural?
- O que é um neurônio?
- Pesos e bias
- Função de ativação
- Camadas: entrada, oculta e saída
- Forward pass: um exemplo prático
- Como uma Rede Neural aprende?
- O loop de treinamento
- Onde as Redes Neurais são usadas?

## O que é uma Rede Neural?

**Uma Rede Neural é um modelo que recebe alguns números como entrada, passa esses números por muitas pequenas unidades conectadas chamadas neurônios e entrega uma previsão como saída.**

A ideia é inspirada no cérebro humano, onde bilhões de células chamadas neurônios recebem sinais e transmitem sinais adiante. Em uma Rede Neural, cada neurônio recebe números, realiza um pequeno cálculo e passa um número adiante.

A melhor maneira de aprender isso é usando um exemplo.

Digamos que queremos prever a nota da prova de um estudante, de 0 a 10. Sabemos duas coisas sobre o estudante:

- Horas estudadas: 2
- Horas dormidas: 3

Entregamos esses dois números para uma Rede Neural, e ela nos devolve um único número: a nota prevista na prova.

Portanto, uma Rede Neural faz duas coisas:

- Ela **prevê**: números de entrada entram, uma previsão sai.
- Ela **aprende**: no início, suas previsões são ruins. Mostramos a ela muitos estudantes com suas notas reais e, toda vez que ela comete um erro, ela se ajusta um pouco. Após muitos ajustes desse tipo, suas previsões se tornam boas.

Para entender ambos os processos, precisamos começar pelo menor bloco de construção: o neurônio.

## O que é um neurônio?

Um **neurônio** é a menor unidade de uma Rede Neural. Ele faz três coisas:

- Recebe alguns números como entrada.
- Multiplica cada entrada por um número chamado **peso** (*weight*) e soma todos eles junto com mais um número chamado **[bias](https://outcomeschool.com/blog/bias-in-artificial-neural-network)** (viés).
- Passa esse total por uma função chamada [**função de ativação**](/blog/funcoes-de-ativacao-redes-neurais) e entrega um número como saída.

Vamos ver um único neurônio em um diagrama:

```text
       x1 = 2                    x2 = 3
     (estudadas)               (dormidas)
          │                         │
          ↓                         ↓
┌───────────────────┐     ┌───────────────────┐
│ x1 * w1           │     │ x2 * w2           │
│ 2 * 0.5 = 1.0     │     │ 3 * 0.25 = 0.75   │
└─────────┬─────────┘     └─────────┬─────────┘
          │                         │
          └────────────┬────────────┘
                       ↓
┌─────────────────────────────────────────────┐
│ soma ponderada z = 1.0 + 0.75 + b           │
│ bias b = 0.25                               │
│ z = 2.0                                     │
└──────────────────────┬──────────────────────┘
                       ↓
┌─────────────────────────────────────────────┐
│ ativação: ReLU(2.0) = 2.0                   │
└──────────────────────┬──────────────────────┘
                       ↓
                 saída = 2.0
```

Aqui, podemos ver que o neurônio recebe duas entradas, multiplica cada uma pelo seu próprio peso, soma o bias e depois passa o total pela função de ativação para obter a saída.

Agora, vamos entender cada parte uma por uma.

## Pesos e bias

Um **peso** diz ao neurônio o quão importante uma entrada é.

- Um peso grande significa que a entrada importa muito.
- Um peso pequeno significa que a entrada importa pouco.
- Um peso negativo significa que a entrada empurra a saída para baixo.

Digamos que as horas estudadas importem mais para a nota da prova do que as horas dormidas. Nesse caso, o peso para horas estudadas será maior do que o peso para horas dormidas.

O **bias** é um número extra que o neurônio adiciona independentemente de quais sejam as entradas. Ele permite que o neurônio desloque sua saída para cima ou para baixo. Por exemplo, mesmo um estudante que estudou 0 horas pode tirar alguma nota, e o bias ajuda o neurônio a capturar isso.

O neurônio multiplica cada entrada pelo seu peso, soma tudo e depois adiciona o bias. Esse total é chamado de **soma ponderada** (*weighted sum*). Escrevemos isso da seguinte forma:

**z = (w1 * x1) + (w2 * x2) + b**

Aqui, `x1` e `x2` são as entradas, `w1` e `w2` são os pesos, e `b` é o bias.

Com os nossos números, w1 = 0.5, w2 = 0.25 e b = 0.25, obtemos:

**z = (0.5 * 2) + (0.25 * 3) + 0.25 = 1.0 + 0.75 + 0.25 = 2.0**

**Muito importante:** Nós não definimos os pesos e o bias manualmente. A rede encontra os valores certos por conta própria durante o aprendizado. Esses números são chamados de **parâmetros** da rede. Quando dizemos que um modelo tem 7 bilhões de parâmetros, isso significa que ele possui 7 bilhões desses pesos e biases.

**Planejando sua transição para IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje: com dedicação, você pode migrar para estas funções:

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

## Função de ativação

Após a soma ponderada, o neurônio passa o resultado por uma **função de ativação**.

Agora, a pergunta é: por que precisamos dela?

Se um neurônio apenas multiplica e soma, empilhar muitos neurônios juntos ainda nos dará apenas multiplicação e soma. A rede inteira se torna uma única grande fórmula de linha reta, não importa quantos neurônios usemos. Uma linha reta não consegue capturar padrões complexos como reconhecer um rosto em uma foto.

A função de ativação adiciona uma pequena dobra (curvatura) à saída. Quando empilhamos muitos neurônios com essas dobras, a rede consegue aprender padrões curvos e complexos.

A função de ativação mais comum é a **ReLU** (*Rectified Linear Unit*, ou Unidade Linear Retificada). Sua regra é:

- Se o número for positivo, mantenha-o como está.
- Se o número for negativo, transforme-o em 0.

**ReLU(z) = max(0, z)**

Em nosso neurônio, a soma ponderada é 2.0. Portanto, a saída do neurônio é ReLU(2.0) = 2.0. Se a soma ponderada fosse -0.5, a saída seria ReLU(-0.5) = 0.

Existem outras funções de ativação também, como Sigmoid e Tanh, mas o papel delas é o mesmo.

É assim que um único neurônio funciona. Agora, vamos ver como muitos neurônios trabalham em conjunto.

## Camadas: entrada, oculta e saída

Um neurônio sozinho consegue aprender apenas padrões simples. Por isso, conectamos muitos neurônios entre si e os organizamos em **camadas** (*layers*). Temos um artigo detalhado sobre [Perceptron Multicamadas (MLP)](https://outcomeschool.com/blog/multilayer-perceptron-mlp) que explica por que empilhar neurônios em camadas resolve problemas que um único neurônio não consegue resolver.

Existem três tipos de camadas:

- **Camada de entrada (Input layer):** Armazena os números de entrada. Não realiza nenhum cálculo. Em nosso exemplo, ela guarda as horas estudadas e as horas dormidas.
- **Camada oculta (Hidden layer):** Fica entre a entrada e a saída. Seus neurônios encontram padrões úteis nas entradas. Chamamos de oculta porque vemos apenas a entrada e a saída final, não os valores internos dela. Uma rede pode ter uma ou muitas camadas ocultas.
- **Camada de saída (Output layer):** Entrega a previsão final. Em nosso exemplo, ela fornece a nota prevista na prova.

Vamos ver uma pequena rede com 2 entradas, 2 neurônios ocultos e 1 neurônio de saída em um diagrama:

```text
CAMADA DE ENTRADA
┌───────────────────┐     ┌───────────────────┐
│ x1 = 2 (estudou)  │     │ x2 = 3 (dormiu)   │
└─────────┬─────────┘     └─────────┬─────────┘
          │                         │
          └────────────┬────────────┘
                       │
          ┌────────────┴────────────┐
          ↓                         ↓
CAMADA OCULTA
┌───────────────────┐     ┌───────────────────┐
│ neurônio h1       │     │ neurônio h2       │
└─────────┬─────────┘     └─────────┬─────────┘
          │                         │
          └────────────┬────────────┘
                       ↓
CAMADA DE SAÍDA
┌─────────────────────────────────────────────┐
│ neurônio y (nota prevista na prova)         │
└─────────────────────────────────────────────┘
```

Aqui, podemos ver que ambas as entradas vão para ambos os neurônios ocultos, e ambos os neurônios ocultos vão para o neurônio de saída. Cada conexão possui seu próprio peso. Assim, esta pequena rede tem 4 pesos entre a camada de entrada e a camada oculta, e 2 pesos entre a camada oculta e a camada de saída.

Quando cada neurônio de uma camada está conectado a todos os neurônios da próxima camada, chamamos isso de **camada totalmente conectada** (*fully connected layer*).

Quando uma rede possui muitas camadas ocultas, nós a chamamos de **Rede Neural Profunda** (*Deep Neural Network*), e o aprendizado com essas redes é chamado de **Deep Learning**.

Para aprender sobre Redes Neurais, Feed Forward Neural Networks (FFNNs) e Funções de Ativação, além de construir uma Rede Neural do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Forward pass: um exemplo prático

O **forward pass** (propagação direta) é o processo de mover os números de entrada através da rede, camada por camada, desde a camada de entrada até a camada de saída, para obter uma previsão.

Vamos fazer um forward pass completo em nossa pequena rede com as mesmas entradas, x1 = 2 (horas estudadas) e x2 = 3 (horas dormidas).

Os pesos e biases são dados abaixo. Para facilitar o entendimento, escolhemos números simples. Em uma rede real, eles [começam como pequenos números aleatórios](https://outcomeschool.com/blog/random-weight-initialization).

- Neurônio oculto h1: pesos 0.5 e 0.25, bias 0.25
- Neurônio oculto h2: pesos -1.0 e 0.5, bias 0
- Neurônio de saída y: pesos 1.5 (vindo de h1) e 2.0 (vindo de h2), bias 0.5

**Passo 1:** Calculamos o neurônio oculto h1.

**z1 = (0.5 * 2) + (0.25 * 3) + 0.25 = 1.0 + 0.75 + 0.25 = 2.0**

**h1 = ReLU(2.0) = 2.0**

**Passo 2:** Calculamos o neurônio oculto h2.

**z2 = (-1.0 * 2) + (0.5 * 3) + 0 = -2.0 + 1.5 + 0 = -0.5**

**h2 = ReLU(-0.5) = 0**

Aqui, podemos ver a ReLU em ação. A soma ponderada foi negativa, então a ReLU a transformou em 0.

**Passo 3:** Calculamos o neurônio de saída y. Ele recebe h1 e h2 como suas entradas.

**y = (1.5 * 2.0) + (2.0 * 0) + 0.5 = 3.0 + 0 + 0.5 = 3.5**

Aqui, não usamos ReLU no neurônio de saída, porque queremos o número bruto como a nota prevista. Portanto, a rede prevê uma nota de prova igual a 3.5.

É assim que o forward pass funciona: multiplicar, somar, ativar e passar adiante, camada por camada.

Redes reais possuem de milhares a bilhões de pesos, então elas realizam todas essas multiplicações juntas [usando matrizes](https://outcomeschool.com/blog/matrix-multiplication-in-neural-networks), mas a ideia central permanece exatamente a mesma.

## Como uma Rede Neural aprende?

Agora, a próxima grande pergunta é: como a rede corrige seus erros?

Digamos que a nota real do nosso estudante foi 5, mas nossa rede previu 3.5. A rede aprende com esse erro usando três conceitos:

- **Loss (Função de perda):** mede o quão errada está a previsão.
- **Gradiente descendente (Gradient descent):** ajusta cada peso e bias um pouco na direção que reduz a loss.
- **Backpropagation (Retropropagação):** descobre essa direção para cada peso e bias na rede.

Vamos entender cada um deles.

### Loss

A **loss** (perda) é um único número que diz o quão errada está a previsão. Uma loss alta significa um erro grande. Uma loss igual a 0 significa uma previsão perfeita.

Uma maneira comum de calcular a loss é pegar a diferença entre a resposta correta e a previsão, e elevá-la ao quadrado. Isso é chamado de **erro quadrático** (*squared error*).

**loss = (alvo - previsão)^2**

Em nosso exemplo:

**loss = (5 - 3.5)^2 = 1.5^2 = 2.25**

Elevamos a diferença ao quadrado para que a loss seja sempre positiva, e para que erros maiores recebam uma loss muito maior.

Temos um artigo detalhado sobre [Funções de Perda L1 e L2](https://outcomeschool.com/blog/l1-and-l2-loss-functions) que explica profundamente o erro quadrático e outras funções de perda.

O objetivo do aprendizado é **alterar os pesos e biases de modo que a loss se torne a menor possível.**

### Gradiente descendente

Agora, a pergunta é: em qual direção devemos alterar cada peso? Devemos aumentá-lo ou diminuí-lo? E em quanto?

Imagine que estamos no topo de uma colina cercados por uma neblina densa e queremos chegar ao ponto mais baixo do vale. Não conseguimos enxergar o vale, mas conseguimos sentir a inclinação do chão sob nossos pés. Então, damos um pequeno passo morro abaixo, sentimos a inclinação novamente e damos outro pequeno passo. Passo a passo, chegamos ao fundo.

Isso é exatamente o que o **[gradiente descendente](/blog/gradiente-descendente-como-funciona)** faz.

- A altura da colina é a loss.
- Nossa posição na colina corresponde aos valores atuais dos pesos e biases.
- A inclinação sob nossos pés é chamada de **gradiente**. Ela nos diz, para cada peso, se aumentá-lo vai aumentar ou diminuir a loss, e com qual intensidade.

Assim, para cada peso, nós o movemos um pequeno passo na direção que reduz a loss:

**novo peso = peso antigo - taxa de aprendizado * gradiente**

A **taxa de aprendizado** (*learning rate*) é um número pequeno, como 0.01, que controla o tamanho de cada passo. Se o passo for grande demais, podemos passar direto e pular o fundo do vale. Se o passo for pequeno demais, o aprendizado se torna muito lento.

### Backpropagation

Agora, a próxima pergunta é: como descobrimos o gradiente para cada peso, especialmente os pesos profundos dentro das camadas ocultas?

É aqui que o **[backpropagation](https://outcomeschool.com/blog/math-behind-backpropagation)** entra em cena.

O **backpropagation** é o método para encontrar o gradiente de cada peso e bias movendo-se de trás para frente através da rede, da camada de saída até a camada de entrada.

A ideia é começar a partir do erro na saída e voltar camada por camada para descobrir o quanto cada peso contribuiu para aquele erro.

- Primeiro, olhamos para a saída. A previsão 3.5 ficou abaixo do esperado em 1.5. Portanto, a saída precisa subir.
- Em seguida, verificamos quais pesos do neurônio de saída causaram isso. O peso vindo de h1 foi multiplicado por h1 = 2.0, então ele teve um grande efeito. O peso vindo de h2 foi multiplicado por h2 = 0, então ele não teve nenhum efeito nesta previsão.
- Depois disso, voltamos uma camada para trás, até h1. Como h1 alimenta a saída por meio de um peso positivo de 1.5, um h1 maior gera uma previsão maior. Logo, os pesos e o bias que entram em h1 também precisam aumentar.
- Por fim, h2 foi 0 por causa da ReLU, então não participou desta previsão. Seus pesos não contribuíram para este erro, portanto não mudam desta vez.

Vamos ver os números. Para o peso de saída vindo de h1, o backpropagation fornece um gradiente de -6. O sinal negativo significa que aumentar esse peso reduz a loss. Com uma taxa de aprendizado de 0.01, o gradiente descendente o atualiza da seguinte maneira:

**novo peso = 1.5 - 0.01 * (-6) = 1.5 + 0.06 = 1.56**

Fazendo o mesmo para cada peso e bias, uma rodada altera os valores assim:

- Peso de saída vindo de h1: 1.5 passa a ser 1.56
- Bias de saída: 0.5 passa a ser 0.53
- Pesos que entram em h1: 0.5 passa a ser 0.59, e 0.25 passa a ser 0.385
- Bias de h1: 0.25 passa a ser 0.295
- Tudo conectado a h2: nenhuma alteração, porque h2 foi 0

Agora, vamos fazer o forward pass novamente com esses novos valores:

**h1 = ReLU((0.59 * 2) + (0.385 * 3) + 0.295) = ReLU(1.18 + 1.155 + 0.295) = 2.63**

**y = (1.56 * 2.63) + (2.0 * 0) + 0.53 = 4.1028 + 0.53 = 4.6328**

**loss = (5 - 4.6328)^2 = 0.1348** (arredondado)

A previsão subiu de 3.5 para cerca de 4.63, e a loss caiu de 2.25 para cerca de 0.13, em apenas uma rodada. A rede aprendeu um pouco.

O backpropagation usa a regra da cadeia do cálculo diferencial para fazer essa conta com exatidão para cada peso. Na prática, bibliotecas como o [PyTorch](https://outcomeschool.com/blog/how-does-pytorch-work) calculam todos os gradientes para nós automaticamente.

Se quisermos nos aprofundar em Funções de Perda, Gradiente Descendente, a Matemática por trás do Gradiente Descendente e Backpropagation, cobrimos tudo isso em nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O loop de treinamento

O aprendizado não acontece em apenas uma rodada. A rede repete os mesmos passos vez após vez. Essa repetição é chamada de **loop de treinamento** (*training loop*).

Vamos ver o loop de treinamento em um diagrama:

```text
┌────────────────────────────────────────┐
│ Passo 1: Forward pass                  │
│ entradas 2 e 3 geram previsão 3.5      │
└───────────────────┬────────────────────┘
                    ↓
┌────────────────────────────────────────┐
│ Passo 2: Calcular a loss               │
│ (5 - 3.5)^2 = 2.25                     │
└───────────────────┬────────────────────┘
                    ↓
┌────────────────────────────────────────┐
│ Passo 3: Backpropagation               │
│ achar o gradiente de cada peso         │
└───────────────────┬────────────────────┘
                    ↓
┌────────────────────────────────────────┐
│ Passo 4: Gradiente descendente         │
│ atualizar cada peso com pequeno passo  │
└───────────────────┬────────────────────┘
                    ↓
          repetir desde o Passo 1
```

Aqui, podemos ver que cada rodada executa um forward pass, mede a loss, encontra os gradientes movendo-se para trás e atualiza os pesos. Em seguida, o loop recomeça com os pesos atualizados.

Se continuarmos repetindo esses passos no nosso único estudante, a loss diminui conforme a tabela abaixo (números arredondados):

| Rodada | Previsão | Loss |
| --- | --- | --- |
| 1 | 3.5 | 2.25 |
| 2 | 4.6328 | 0.1348 |
| 3 | 4.9443 | 0.0031 |
| 4 | 4.9931 | 0.00005 |

Aqui, notamos que a previsão chega cada vez mais perto da nota real 5 a cada rodada.

Em um treinamento real, usamos milhares ou milhões de exemplos, não um único estudante, e repetimos esse loop sobre todos eles muitas vezes. Dessa forma, a rede aprende pesos que funcionam bem para todos os estudantes. Temos um artigo detalhado sobre [Epoch, Batch, Batch Size e Iteração](/blog/epoch-batch-size-iteracao-machine-learning) que explica como essa repetição sobre os dados é organizada.

É assim que uma Rede Neural aprende.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Onde as Redes Neurais são usadas?

As Redes Neurais são usadas em praticamente todos os lugares na IA moderna. Alguns exemplos:

- **Reconhecimento de imagens:** encontrar rostos em fotos, ler dígitos escritos à mão e detectar objetos em carros autônomos.
- **Voz e fala:** converter nossa voz em texto.
- **Linguagem:** ChatGPT, Claude e Gemini são baseados em LLMs (*Large Language Models*), que são Redes Neurais muito grandes que [preveem o próximo token](/blog/modelos-autorregressivos-ia).
- **[Recomendações](https://outcomeschool.com/blog/recommendation-system):** sugerir vídeos, músicas e produtos com base no que gostamos anteriormente.
- **Saúde:** identificar sinais de doenças em exames médicos de imagem.

Todas essas aplicações usam a mesma ideia central que aprendemos neste artigo: neurônios com pesos e biases, organizados em camadas, fazendo previsões com um forward pass e aprendendo com loss, backpropagation e gradiente descendente. As principais diferenças estão no tamanho da rede, na maneira como as camadas são organizadas e nos dados a partir dos quais ela aprende.

Agora certamente compreendemos o que é uma Rede Neural, como ela funciona e onde é utilizada.

## Perguntas Frequentes

### Uma Rede Neural é igual ao cérebro humano?

Não. Uma Rede Neural é apenas inspirada no cérebro humano. No cérebro, bilhões de células chamadas neurônios recebem sinais e transmitem sinais adiante. Em uma Rede Neural, cada neurônio é um pequeno cálculo matemático: ele recebe números, multiplica-os por pesos, soma um bias, aplica uma função de ativação e passa um número adiante.

### Qual é a diferença entre uma Rede Neural e Deep Learning?

Uma Rede Neural Profunda (*Deep Neural Network*) é uma Rede Neural com muitas camadas ocultas, e o aprendizado com redes desse tipo é chamado de Deep Learning. Portanto, o Deep Learning utiliza exatamente os mesmos blocos de construção: neurônios com pesos e biases organizados em camadas, apenas com muitas camadas ocultas entre a entrada e a saída.

### O que significa quando um modelo tem 7 bilhões de parâmetros?

Significa que o modelo possui 7 bilhões de pesos e biases. Esses números são chamados de parâmetros da rede. Nós não os definimos manualmente. A rede encontra os valores certos sozinha durante o treinamento, ajustando-os repetidas vezes até que suas previsões fiquem próximas das respostas corretas.

### O que é a taxa de aprendizado (learning rate) em uma Rede Neural?

A taxa de aprendizado é um número pequeno, como 0.01, que controla o tamanho de cada passo quando o gradiente descendente atualiza um peso. Se o passo for muito grande, a rede pode pular e passar direto pelo ponto mais baixo da loss. Se o passo for muito pequeno, o aprendizado se torna muito lento.

### Um LLM é uma Rede Neural?

Sim. [LLMs (Large Language Models)](/blog/como-funciona-llm-large-language-model), como os modelos por trás do ChatGPT, Claude e Gemini, são Redes Neurais muito grandes que preveem o próximo token. Eles usam a mesma ideia central de neurônios com pesos e biases organizados em camadas. As principais diferenças são o tamanho da rede, a forma como as camadas são estruturadas e os dados com os quais ela aprende.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/neural-network).
