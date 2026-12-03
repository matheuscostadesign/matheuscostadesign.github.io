---
title: "Epoch, Batch, Batch Size e Iteração: como funcionam em Machine Learning"
description: "Entenda como Epoch, Batch, Batch Size e Iteração funcionam no treinamento de Machine Learning: lotes de amostras, etapas de aprendizado e passagens completas."
slug: epoch-batch-size-iteracao-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/epoch-batch-and-iteration.webp
imageCaption: "Ilustração conceitual demonstrando a divisão dos dados de treinamento em batches, iterações e epochs em Machine Learning."
comments: true
---

Epoch, Batch, Batch Size e Iteração são os quatro termos que descrevem como um modelo de machine learning percorre seus dados de treinamento. Um **batch** (lote) é um pequeno grupo de amostras, o **batch size** (tamanho do lote) é quantas amostras existem nesse grupo, uma **iteração** é uma etapa de aprendizado realizada sobre um único batch, e uma **epoch** (época) é uma passagem completa por todos os dados de treinamento.

Neste artigo, vamos aprender em detalhes o que são Epoch, Batch, Batch Size e Iteração em Machine Learning. Também veremos o que acontece em uma única etapa de treinamento, por que não alimentamos todos os dados de uma só vez, como calcular o número de iterações com um exemplo real, a diferença entre batch, mini-batch e stochastic gradient descent, como escolher o batch size e o número de epochs, e como tudo isso funciona na prática em um loop simples de treinamento em Python.

Vamos abordar os seguintes tópicos:

- O que acontece em uma etapa de treinamento?
- Por que não alimentamos todos os dados de uma só vez?
- O que são Batch e Batch Size?
- O que é uma Iteração?
- O que é uma Epoch?
- Calculando iterações com um exemplo
- Quando os dados não se dividem exatamente
- Batch vs Mini-Batch vs Stochastic Gradient Descent
- Como escolher o Batch Size?
- De quantas Epochs precisamos?
- Um loop simples de treinamento em Python

## O que acontece em uma etapa de treinamento?

Antes de mergulhar em epoch e batch, precisamos entender o que acontece quando um modelo aprende a partir dos dados.

Um modelo possui muitos números internos chamados **parâmetros** (também conhecidos como pesos ou *weights*). No início, esses números são [aleatórios](https://outcomeschool.com/blog/random-weight-initialization), portanto o modelo entrega respostas erradas. O treinamento é o processo de atualizar esses parâmetros passo a passo para que as respostas passem a ser corretas.

Digamos que estamos treinando um modelo para identificar se uma foto mostra um gato ou um cachorro. Temos 1000 fotos rotuladas. Cada foto acompanhada de sua resposta correta é chamada de **amostra** (também chamada de exemplo ou *sample*).

Uma etapa de treinamento tem três partes:

- **Forward pass:** Entregamos algumas amostras ao modelo, e o modelo faz seus palpites (previsões).
- **Loss (perda):** Comparamos os palpites com as respostas corretas e calculamos um único número que indica o quão errado o modelo está. Esse número é chamado de **loss**. Uma loss alta significa muito errado. Uma loss pequena significa quase certo.
- **Atualização (*Update*):** Alteramos levemente os parâmetros na direção que torna a loss menor. Isso é feito usando o **[gradiente descendente](/blog/gradiente-descendente-como-funciona)**, que descobre para qual lado cada parâmetro deve se mover a fim de reduzir a loss.

Veja esse fluxo em um diagrama:

```text
┌────────────────────────────────────┐
│ Algumas amostras (fotos)           │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ Forward pass: palpites do modelo   │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ Loss: o quão errados estão os      │
│ palpites, por exemplo 0,8          │
└────────────────────────────────────┘
                  ↓
┌────────────────────────────────────┐
│ Atualização: ajusta um pouco os    │
│ parâmetros para reduzir a loss     │
└────────────────────────────────────┘
```

Aqui, podemos observar que uma etapa de treinamento recebe algumas amostras e termina com parâmetros ligeiramente melhores. O modelo repete essa etapa muitas vezes, e a loss continua diminuindo.

Temos um artigo detalhado sobre [Backpropagation](https://outcomeschool.com/blog/math-behind-backpropagation) que explica passo a passo como o modelo descobre em qual direção cada parâmetro precisa se mover.

Agora, surge a pergunta: em uma única etapa, quantas amostras entregamos ao modelo? Todas as 1000? Ou apenas algumas? É exatamente aqui que entram em cena batch, iteração e epoch.

## Por que não alimentamos todos os dados de uma só vez?

A ideia mais simples seria entregar todas as amostras ao modelo em uma única etapa. Com 1000 fotos pequenas, isso até funciona. Porém, conjuntos de dados reais são gigantescos. Um dataset pode conter milhões de imagens, e um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) pode ser treinado em trilhões de tokens.

Alimentar todos os dados de uma só vez cria dois grandes problemas:

- **Memória:** O computador (geralmente uma GPU) precisa manter todas as amostras e todos os cálculos intermediários na memória ao mesmo tempo. Milhões de imagens simplesmente não cabem.
- **Aprendizado lento:** O modelo faz apenas uma única atualização depois de analisar o conjunto de dados inteiro. Se o dataset for enorme, esperamos muito tempo para cada única atualização.

É aí que o batch entra para resolver o problema. Em vez do dataset completo, entregamos ao modelo um pequeno grupo de amostras, atualizamos os parâmetros, depois entregamos o próximo pequeno grupo, atualizamos novamente, e assim por diante. Dessa forma, o modelo já começa a melhorar logo após o primeiro pequeno grupo.

## O que são Batch e Batch Size?

**Um batch é um pequeno grupo de amostras que o modelo processa em conjunto em uma única etapa de treinamento.**

**Batch size é o número de amostras contidas em um batch.**

Digamos que temos 1000 fotos e escolhemos um batch size de 100. Então, dividimos as 1000 fotos em grupos de 100 fotos cada. Cada grupo é um batch.

Veja isso em um diagrama:

```text
┌────────────────────────────────────────┐
│ Dados de treino: 1000 fotos            │
└────────────────────────────────────────┘
                     ↓
       dividido com batch size 100
                     ↓
┌──────────┐ ┌──────────┐     ┌──────────┐
│ Batch 1  │ │ Batch 2  │     │ Batch 10 │
│ fotos    │ │ fotos    │ ... │ fotos    │
│ 1-100    │ │ 101-200  │     │ 901-1000 │
└──────────┘ └──────────┘     └──────────┘
```

Aqui, podemos ver que 1000 fotos com um batch size de 100 nos dão 10 batches. Cada batch possui exatamente 100 fotos.

Um detalhe importante a notar: a loss de um batch é a média das losses de todas as amostras daquele batch. Portanto, um batch gera um único número de loss e uma única atualização de parâmetros.

## O que é uma Iteração?

**Uma iteração é uma etapa completa de treinamento executada sobre um único batch: forward pass, cálculo da loss e atualização.**

Toda vez que o modelo processa um batch e atualiza seus parâmetros uma vez, contamos uma iteração. O batch são os dados, e a iteração é a etapa que realizamos com esses dados.

Assim, com 10 batches, o modelo precisa de 10 iterações para ver cada foto uma vez. A Iteração 1 usa o Batch 1, a Iteração 2 usa o Batch 2, e assim sucessivamente até que a Iteração 10 use o Batch 10.

**Nota:** A iteração também é chamada de **step** (passo). Muitas ferramentas de treinamento exibem no console `"step 500"`, o que significa que 500 iterações foram concluídas.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalha hoje, com dedicação você pode migrar para estas funções:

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

## O que é uma Epoch?

**Uma epoch é uma passagem completa por todo o conjunto de dados de treinamento.**

Quando o modelo viu cada amostra dos dados de treinamento exatamente uma vez, uma epoch está concluída. No nosso exemplo, 10 iterações formam 1 epoch.

Uma única passagem geralmente não é suficiente. Cada atualização move os parâmetros apenas um pouco. Por isso, percorremos os mesmos dados repetidas vezes. Se treinarmos por 5 epochs, o modelo verá cada foto 5 vezes.

Antes de cada epoch, normalmente fazemos o **shuffle** (embaralhamento) dos dados, o que significa misturar a ordem das amostras. Dessa maneira, os batches são diferentes em cada epoch, e o modelo não aprende nenhum vício baseado na ordem em que os dados estavam organizados.

Veja o loop de epochs em um diagrama:

```text
┌──────────────────────────────────────────┐
│ Epoch 1: embaralhar 1000 fotos           │
└──────────────────────────────────────────┘
                     ↓
┌──────────────────────────────────────────┐
│ Iteração 1: atualizar no Batch 1         │
│ Iteração 2: atualizar no Batch 2         │
│ ...                                      │
│ Iteração 10: atualizar no Batch 10       │
└──────────────────────────────────────────┘
                     ↓
┌──────────────────────────────────────────┐
│ Epoch 2: embaralhar 1000 fotos           │
└──────────────────────────────────────────┘
                     ↓
┌──────────────────────────────────────────┐
│ Iterações 11 a 20: Batches 1 a 10        │
└──────────────────────────────────────────┘
                     ↓
┌──────────────────────────────────────────┐
│ Epochs 3 e 4: iterações 21 a 40          │
└──────────────────────────────────────────┘
                     ↓
┌──────────────────────────────────────────┐
│ Epoch 5: iterações 41 a 50               │
└──────────────────────────────────────────┘
```

Aqui, vemos que cada epoch possui 10 iterações, e a contagem total de iterações continua subindo ao longo das epochs. Após 5 epochs, o modelo realizou 50 atualizações.

## Calculando iterações com um exemplo

Vamos juntar os quatro conceitos na prática:

- Número de amostras: 1000
- Batch size: 100
- Número de epochs: 5

O número de iterações em uma epoch é igual ao número de batches:

**iterações por epoch = número de amostras / batch size = 1000 / 100 = 10**

O número total de iterações durante todo o treinamento é:

**total de iterações = iterações por epoch * número de epochs = 10 * 5 = 50**

Portanto, o modelo faz 50 atualizações em seus parâmetros e vê cada foto 5 vezes.

## Quando os dados não se dividem exatamente

Agora, vamos mudar um pouco o exemplo. Suponha que temos 1050 fotos e o batch size continue sendo 100.

1050 / 100 = 10,5. Porém, não existe meia iteração.

Então, formamos 10 batches completos de 100 fotos cada, o que cobre 1000 fotos. As 50 fotos restantes se tornam mais um batch. Assim, obtemos 11 batches e 11 iterações em uma epoch.

Veja isso em um diagrama:

```text
┌────────────────────────────────────────┐
│ Dados de treino: 1050 fotos            │
└────────────────────────────────────────┘
                     ↓
       dividido com batch size 100
                     ↓
┌──────────┐     ┌──────────┐ ┌──────────┐
│ Batch 1  │     │ Batch 10 │ │ Batch 11 │
│ 100      │ ... │ 100      │ │ 50       │
│ fotos    │     │ fotos    │ │ fotos    │
└──────────┘     └──────────┘ └──────────┘
```

Aqui, podemos observar que do Batch 1 ao Batch 10 cada lote tem 100 fotos, enquanto o Batch 11 contém as 50 fotos restantes.

É por isso que arredondamos para cima. A fórmula correta é:

**iterações por epoch = ceil(número de amostras / batch size)**

Aqui, `ceil` (função teto) significa arredondar para cima para o próximo número inteiro. Logo, `ceil(1050 / 100) = ceil(10.5) = 11`.

Para 3 epochs, o total será `11 * 3 = 33` iterações.

**Nota:** Algumas ferramentas de treinamento oferecem a opção de descartar o último batch menor (*drop last*). Nesse caso, teremos 10 iterações por epoch, e aquelas 50 fotos restantes serão ignoradas naquela epoch (mas como embaralhamos os dados antes de cada nova epoch, outras fotos ficarão de fora na próxima).

Para aprender Epoch, Batch, Batch Size e Iteração junto com todo o restante dos Fundamentos de Machine Learning em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Batch vs Mini-Batch vs Stochastic Gradient Descent

O batch size define qual tipo de gradiente descendente estamos utilizando. Existem três tipos principais:

**Batch Gradient Descent:** O batch size é igual ao dataset inteiro. Com 1000 fotos, o batch size é 1000. Assim, há apenas 1 iteração por epoch.

- **Vantagem:** Cada atualização é muito precisa, pois leva em conta todos os dados de uma vez.
- **Desvantagem:** Exige muita memória, e o modelo recebe apenas uma atualização por epoch, tornando o aprendizado lento.

**Stochastic Gradient Descent (SGD):** O batch size é 1. O modelo atualiza seus parâmetros após cada única amostra. A palavra *stochastic* (estocástico) significa aleatório, porque cada atualização depende de uma única amostra escolhida aleatoriamente. Com 1000 fotos, há 1000 iterações por epoch.

- **Vantagem:** Exige pouquíssima memória e realiza muitas atualizações por epoch.
- **Desvantagem:** Cada atualização é baseada em apenas uma amostra, portanto tem bastante ruído (*noisy*). Além disso, a GPU é excelente em processar muitas amostras em paralelo; processando uma amostra por vez, a maior parte desse poder computacional é desperdiçada.

**Mini-Batch Gradient Descent:** O batch size fica em um meio-termo, como 32, 64 ou 128. Com 1000 fotos e um batch size de 100, há 10 iterações por epoch.

- **Vantagem:** As atualizações são suficientemente precisas, o uso de memória fica sob controle e a GPU permanece bem utilizada.
- **Desvantagem:** Precisamos escolher um bom batch size, e cada atualização ainda carrega um leve ruído.

Veja na tabela abaixo as diferenças entre Batch, Mini-Batch e Stochastic Gradient Descent para facilitar a comparação:

| Tipo | Batch size | Iterações por epoch (1000 amostras) | Atualizações |
| --- | --- | --- | --- |
| Batch Gradient Descent | 1000 (todas) | 1 | Precisas, porém lentas |
| Mini-Batch Gradient Descent | 100 | 10 | Equilibradas |
| Stochastic Gradient Descent | 1 | 1000 | Rápidas, porém ruidosas |

Na prática, quase todo treinamento moderno utiliza mini-batches. Muitas pessoas e bibliotecas também usam o nome [SGD](https://outcomeschool.com/blog/optimizers-in-deep-learning) quando, na verdade, estão se referindo ao mini-batch gradient descent.

## Como escolher o Batch Size?

Existe um *trade-off* claro nessa escolha.

**Batch size maior:**

- Cada atualização é mais precisa, pois tira a média sobre mais amostras.
- Aproveita melhor o paralelismo da GPU, fazendo cada epoch terminar mais rápido.
- Exige mais memória.
- Gera menos atualizações por epoch.

**Batch size menor:**

- Exige menos memória.
- Gera mais atualizações por epoch.
- Cada atualização tem mais ruído. Um pouco de ruído costuma ajudar o modelo a generalizar melhor, o que significa funcionar bem em dados novos que ele nunca viu antes.
- Usa a GPU de forma menos eficiente.

Uma prática comum é começar com um batch size como 32, 64 ou 128 e depois aumentar caso a memória da GPU permita e o modelo continue aprendendo bem. Essas potências de 2 são escolhas populares por alinhamento de hardware, embora qualquer número funcione.

**Nota:** Quando alteramos o batch size, geralmente precisamos ajustar também a [**taxa de aprendizado (*learning rate*)**](https://outcomeschool.com/blog/learning-rate-schedules-and-warmup). A learning rate define o tamanho do passo em cada atualização. Um batch maior costuma funcionar bem com uma learning rate maior.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

## De quantas Epochs precisamos?

Com poucas epochs demais, o modelo ainda não aprendeu o suficiente. Isso é chamado de **[underfitting](/blog/bias-variance-tradeoff-vies-variancia)**. O modelo apresenta mau desempenho tanto nos dados de treinamento quanto em dados novos.

Com epochs demais, o modelo começa a decorar os dados de treinamento em vez de aprender o padrão geral. Isso é chamado de **[overfitting](https://outcomeschool.com/blog/regularization-in-machine-learning)**. O modelo vai muito bem nos dados de treinamento, mas mal em dados novos.

Então, como encontrar o número ideal? A resposta está no **[conjunto de validação (*validation set*)](/blog/divisao-treino-validacao-teste-machine-learning)**. Separamos uma parte dos dados na qual o modelo nunca treina. Ao final de cada epoch, verificamos a loss nesse conjunto de validação:

- Se a loss de validação continua caindo, o modelo ainda está aprendendo. Continuamos o treinamento.
- Se a loss de validação para de cair e começa a subir, enquanto a loss de treinamento continua caindo, o modelo começou a sofrer overfitting. Paramos por aí.

Interromper o treinamento exatamente nesse ponto é chamado de **[early stopping](https://outcomeschool.com/blog/early-stopping)** (parada antecipada). Dessa forma, não precisamos adivinhar o número perfeito de epochs com antecedência: definimos um número alto, e o early stopping decide a hora certa de parar.

O número de epochs depende muito do tamanho do dataset e da tarefa. Um modelo pequeno em um dataset pequeno pode precisar de 50 ou 100 epochs. Já um grande LLM treinado em trilhões de tokens frequentemente vê a maior parte dos seus dados apenas uma única vez, o que equivale a cerca de 1 epoch.

Temos um artigo detalhado sobre [Hyperparameter Tuning](https://outcomeschool.com/blog/hyperparameter-tuning) que aborda como buscamos bons valores para configurações como essas.

## Um loop simples de treinamento em Python

Agora, vamos ver como epoch, batch, batch size e iteração aparecem no código. Usaremos o caso de 1050 amostras e um batch size de 100:

```python
import math
import random

num_samples = 1050
batch_size = 100
num_epochs = 3

data = list(range(num_samples))
print("Iterations per epoch:", math.ceil(num_samples / batch_size))

total_iterations = 0
for epoch in range(num_epochs):
    random.shuffle(data)
    for start in range(0, num_samples, batch_size):
        batch = data[start:start + batch_size]
        total_iterations += 1
    print(f"Epoch {epoch + 1} done, last batch size: {len(batch)}")

print("Total iterations:", total_iterations)
```

Aqui, temos os seguintes elementos:

- `data`, que representa nossas 1050 amostras. Para facilitar o entendimento, cada amostra é apenas um número.
- O laço externo `for epoch in range(num_epochs)`, que executa uma vez por epoch.
- `random.shuffle(data)`, que mistura a ordem das amostras antes de cada epoch começar.
- O laço interno, que avança pelos dados de 100 em 100 amostras. Cada execução desse laço interno corresponde a uma iteração.
- `data[start:start + batch_size]`, que seleciona um batch. No último batch restam apenas 50 amostras, então o fatiamento do Python nos entrega exatamente essas 50.
- Dentro desse bloco interno (logo antes de `total_iterations += 1`), é o ponto onde um modelo real executa sua etapa de treinamento: forward pass, cálculo da loss e atualização dos parâmetros.

Esse código exibirá a seguinte saída:

```text
Iterations per epoch: 11
Epoch 1 done, last batch size: 50
Epoch 2 done, last batch size: 50
Epoch 3 done, last batch size: 50
Total iterations: 33
```

Podemos notar que os números batem exatamente com o nosso cálculo manual: 11 iterações por epoch, o último batch possui 50 amostras e 3 epochs resultam em 33 iterações no total.

Com isso, compreendemos claramente o que são Epoch, Batch, Batch Size e Iteração, como esses conceitos se conectam e como escolhê-los ao treinar um modelo de machine learning.

## Perguntas Frequentes

### Qual é a diferença entre uma epoch e uma iteração?

Uma epoch é uma passagem completa por todo o conjunto de dados de treinamento, enquanto uma iteração é uma única etapa de treinamento realizada sobre um batch. Uma epoch é composta por várias iterações. Por exemplo, com 1000 amostras e um batch size de 100, uma epoch possui 10 iterações, e 5 epochs totalizam 50 iterações.

### Uma iteração é a mesma coisa que um step?

Sim. Uma iteração também é chamada de *step* (passo). Em uma iteração, o modelo recebe um batch, faz suas previsões no forward pass, calcula a loss e atualiza seus parâmetros uma vez. Muitas ferramentas de treinamento imprimem `"step 500"`, o que significa que 500 iterações já foram realizadas.

### Por que embaralhamos (shuffle) os dados antes de cada epoch?

Embaralhamos os dados antes de cada epoch para que a composição dos batches seja diferente a cada nova passagem. O embaralhamento mistura a ordem das amostras para impedir que o modelo aprenda padrões artificiais decorrentes da ordem dos dados. Assim, cada epoch percorre as mesmas amostras em uma nova sequência.

### Um grande LLM treina por muitas epochs?

Não. Um grande LLM treinado em trilhões de tokens geralmente vê a maior parte de seus dados apenas uma vez, o que representa cerca de 1 epoch. Em contraste, um modelo pequeno em um conjunto de dados reduzido pode precisar de 50 ou 100 epochs. O número ideal de epochs depende do tamanho do dataset e da complexidade da tarefa.

### Devemos alterar a learning rate quando mudamos o batch size?

Sim, na maioria das vezes. A *learning rate* (taxa de aprendizado) determina o tamanho de cada atualização nos parâmetros; por isso, quando alteramos o batch size, geralmente precisamos ajustar a learning rate também. Um batch maior costuma funcionar bem em conjunto com uma learning rate maior.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/epoch-batch-and-iteration).
