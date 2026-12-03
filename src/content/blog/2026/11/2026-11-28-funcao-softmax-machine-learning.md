---
title: "Função Softmax: o que é e como funciona em redes neurais"
description: "A função Softmax transforma pontuações brutas (logits) em probabilidades entre 0 e 1 que somam exatamente 1. Entenda a fórmula, temperatura e estabilidade numérica."
slug: funcao-softmax-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/softmax-function.webp
imageCaption: "Diagrama ilustrando a conversão de pontuações brutas (logits) em distribuição de probabilidades pela função Softmax."
comments: true
---

A Função Softmax é uma fórmula matemática que transforma uma lista de pontuações brutas em probabilidades, o que significa que cada valor se torna um número entre 0 e 1, e todos os valores somam exatamente 1.

Neste artigo, vamos aprender o que é a Função Softmax e como ela funciona. Também veremos por que simplesmente dividir pela soma falha, como a etapa da exponencial resolve esse problema com um exemplo numérico passo a passo, suas propriedades importantes, como a temperatura a controla, o truque que a mantém numericamente estável no computador e onde ela é usada em modelos de classificação, LLMs e mecanismos de atenção.

Vamos cobrir os seguintes tópicos:

- O Problema: Pontuações Brutas Não São Probabilidades
- Por que Não Apenas Dividir pela Soma?
- O que é a Função Softmax?
- Um Exemplo Resolvido Passo a Passo
- Softmax em Python
- Propriedades Importantes da Softmax
- Temperatura na Softmax
- O Truque da Estabilidade Numérica
- Onde a Softmax é Usada?

## O Problema: Pontuações Brutas Não São Probabilidades

Suponha que construímos um modelo que analisa uma foto e nos diz se ela mostra um gato, um cachorro ou um pássaro.

No final, o modelo gera uma pontuação bruta para cada opção. Essas pontuações brutas são chamadas de [**logits**](/blog/logits-em-machine-learning). Uma pontuação mais alta significa que o modelo acredita mais naquela opção.

Imagine que o modelo olha para uma foto e gera estas pontuações:

- Gato: 2.0
- Cachorro: 1.0
- Pássaro: 0.1

Podemos perceber que o modelo prefere "Gato". Mas esses números são difíceis de interpretar na prática. Podemos dizer que o modelo tem "2.0 de certeza"? 2.0 de quanto?

O que realmente queremos é algo assim: "O modelo tem 66% de certeza de que é um gato, 24% de certeza de que é um cachorro e 10% de certeza de que é um pássaro."

Ou seja, queremos **probabilidades**. Para que uma lista de números represente probabilidades válidas, duas regras precisam ser cumpridas:

- Cada número deve estar entre 0 e 1.
- Todos os números devem somar exatamente 1.

Pontuações brutas não seguem nenhuma dessas duas regras. Uma pontuação pode ser 7.5, pode ser -3.2, e a soma das pontuações pode dar qualquer valor.

Portanto, precisamos de uma forma de converter pontuações brutas em probabilidades. É aqui que a Função Softmax entra em cena.

## Por que Não Apenas Dividir pela Soma?

Antes de partir para a softmax, vamos testar a ideia mais simples primeiro: dividir cada pontuação pelo total de todas as pontuações.

Para nossas pontuações 2.0, 1.0 e 0.1, o total é 3.1. Dividindo cada pontuação por 3.1 obtemos 0.65, 0.32 e 0.03. Eles somam 1. À primeira vista, parece funcionar.

Porém, pontuações podem ser negativas. Suponha que as pontuações sejam 3, 1 e -2.

O total é 3 + 1 + (-2) = 2. Agora, vamos dividir cada pontuação por 2:

- 3 / 2 = 1.5
- 1 / 2 = 0.5
- -2 / 2 = -1.0

Obtivemos 1.5, que é maior que 1, e -1.0, que é uma probabilidade negativa. Nenhum dos dois faz sentido.

Além disso, se as pontuações forem 2 e -2, o total é 0, e não é possível dividir por zero.

O problema dessa abordagem são os números negativos. Precisamos de uma maneira de primeiro transformar cada pontuação em um número positivo, sem perder a ordem relativa entre elas. Vamos ver como a softmax resolve esse problema.

## O que é a Função Softmax?

**A Função Softmax recebe uma lista de pontuações brutas, eleva o número e à potência de cada pontuação e, em seguida, divide cada resultado pela soma de todos os resultados.**

Aqui, **e** é uma constante matemática fixa, aproximadamente 2,718. Elevar e à potência de uma pontuação é chamado de calcular a **exponencial** dessa pontuação, escrito como `exp(pontuacao)`.

A fórmula é a seguinte:

**softmax(x_i) = exp(x_i) / (exp(x_1) + exp(x_2) + ... + exp(x_n))**

Aqui, `x_i` é a pontuação de uma opção, e o denominador é a soma das exponenciais de todas as pontuações.

Por que usar a exponencial? Porque `exp` possui duas propriedades muito úteis:

- O resultado é sempre positivo, mesmo para uma entrada negativa. Por exemplo, `exp(-2)` é cerca de 0,135, e `exp(-100)` é um número positivo minúsculo muito próximo de 0.
- Uma entrada maior sempre gera uma saída maior. Assim, a ordem das pontuações é preservada.

Isso corrige exatamente o problema que tínhamos. Primeiro, a exponencial torna toda pontuação positiva. Depois, a divisão pelo total faz com que tudo some exatamente 1.

Vamos visualizar isso em um diagrama:

```text
┌──────────────────────────────────────┐
│ Pontuações brutas (logits)           │
│ Gato 2.0, Cachorro 1.0, Pássaro 0.1  │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Passo 1: Calcular exp de cada valor  │
│ 7.389, 2.718, 1.105                  │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Passo 2: Somar todos os valores      │
│ Total = 11.212                       │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Passo 3: Dividir cada um pelo total  │
│ 0.66, 0.24, 0.10                     │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Probabilidades (soma = 1)            │
│ Gato 66%, Cachorro 24%, Pássaro 10%  │
└──────────────────────────────────────┘
```

Aqui, podemos ver que a softmax é um pipeline curto de três etapas: exponencial, soma e divisão. Temos um artigo detalhado sobre [Funções de Ativação](/blog/funcoes-de-ativacao-redes-neurais) que explica como a softmax se compara com Sigmoid, Tanh e ReLU.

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

## Um Exemplo Resolvido Passo a Passo

A melhor forma de fixar esse conceito é resolvendo um exemplo. Vamos usar nossas pontuações: Gato 2.0, Cachorro 1.0 e Pássaro 0.1.

**Passo 1:** Calculamos a exponencial de cada pontuação.

- Gato: exp(2.0) = 7.389
- Cachorro: exp(1.0) = 2.718
- Pássaro: exp(0.1) = 1.105

Agora os três valores são positivos.

**Passo 2:** Somamos todas as exponenciais.

**Total = 7.389 + 2.718 + 1.105 = 11.212**

**Passo 3:** Dividimos cada exponencial pelo total.

- Gato: 7.389 / 11.212 = 0.659
- Cachorro: 2.718 / 11.212 = 0.242
- Pássaro: 1.105 / 11.212 = 0.099

**Passo 4:** Conferimos o resultado.

0.659 + 0.242 + 0.099 = 1.000. Cada valor está entre 0 e 1, e a soma é exatamente 1.

Logo, o modelo tem cerca de 66% de certeza de que é um gato, 24% de certeza de que é um cachorro e 10% de certeza de que é um pássaro. É assim que a softmax converte pontuações brutas em probabilidades.

Agora, vamos testar as pontuações que quebraram a abordagem de "dividir pela soma": 3, 1 e -2.

- exp(3) = 20.086
- exp(1) = 2.718
- exp(-2) = 0.135

O total é 22.939. Fazendo a divisão, obtemos 0.876, 0.118 e 0.006. Nenhum valor negativo, nada acima de 1 e a soma dá exatamente 1. Funciona perfeitamente.

## Softmax em Python

Agora, vamos escrever o código da softmax em Python usando NumPy, uma biblioteca popular para trabalhar com listas numéricas:

```python
import numpy as np

def softmax(scores):
    exps = np.exp(scores)
    return exps / exps.sum()

scores = np.array([2.0, 1.0, 0.1])
probs = softmax(scores)
print(probs.round(2))
print(probs.sum().round(2))
```

Aqui, temos:

- `np.exp(scores)` calcula a exponencial de cada pontuação de uma só vez.
- `exps.sum()` soma todas as exponenciais.
- `exps / exps.sum()` divide cada exponencial pelo total.

Isso imprimirá o seguinte resultado:

```text
[0.66 0.24 0.1 ]
1.0
```

Aqui, vemos os mesmos 0.66, 0.24 e 0.10 que calculamos à mão, com soma igual a 1.

## Propriedades Importantes da Softmax

Agora, vamos entender as propriedades que tornam a softmax tão útil.

**Propriedade 1: As saídas sempre somam 1.** Dividimos cada exponencial pela soma de todas as exponenciais. Assim, cada saída é uma fração do total, e todas as frações juntas formam o todo. É por isso que podemos interpretá-las como probabilidades.

**Propriedade 2: Ela preserva a ordem.** A maior pontuação sempre recebe a maior probabilidade, e a menor pontuação sempre recebe a menor probabilidade. No nosso exemplo, Gato tinha a maior pontuação e ficou com a maior probabilidade.

**Propriedade 3: Ela amplifica as diferenças.** Quando uma pontuação é maior que outra em 1 unidade, sua probabilidade fica cerca de 2,718 vezes maior. No nosso exemplo, Gato (2.0) está 1 ponto acima de Cachorro (1.0), e 0.659 / 0.242 é aproximadamente 2,72. Se uma pontuação for maior que outra em 5 unidades, sua probabilidade será cerca de 148 vezes maior. Portanto, uma pequena vantagem nas pontuações se transforma em uma vantagem bem maior nas probabilidades.

É daí também que vem o nome. Softmax é uma versão "suave" (soft) de escolher o máximo (max). Um máximo "rígido" (hard max) daria 100% para a opção principal e 0% para todas as outras. A softmax dá a maior parte da fatia para a opção principal, mas ainda mantém uma parcela para as demais.

**Propriedade 4: Apenas as diferenças entre as pontuações importam.** Se somarmos o mesmo número a todas as pontuações, as probabilidades não mudam. As pontuações 2.0, 1.0, 0.1 e as pontuações 102.0, 101.0, 100.1 produzem exatamente o mesmo resultado. Usaremos essa propriedade muito em breve.

Para dominar Redes Neurais, Funções de Ativação, Logits e Cross-Entropy, e construir uma Rede Neural do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Temperatura na Softmax

Às vezes, queremos controlar quão "afiadas" (concentradas) ou quão "achatadas" (distribuídas) são as probabilidades. Para isso, usamos a **temperatura**.

A temperatura é um único número positivo. Dividimos cada pontuação pela temperatura antes de aplicar a softmax:

**softmax(x_i / T)**

Aqui, `T` é a temperatura.

Veja o que acontece com nossas pontuações 2.0, 1.0 e 0.1:

| Temperatura | Gato | Cachorro | Pássaro | Efeito |
| --- | --- | --- | --- | --- |
| 0.5 | 0.86 | 0.12 | 0.02 | Mais concentrada, a opção principal domina |
| 1.0 | 0.66 | 0.24 | 0.10 | Softmax normal |
| 2.0 | 0.50 | 0.30 | 0.19 | Mais achatada, opções ficam mais próximas |

**Nota:** Os valores em cada linha estão arredondados para duas casas decimais, por isso uma linha pode somar 0.99 em vez de 1.

Aqui, podemos observar que:

- Uma **temperatura baixa** (abaixo de 1) aumenta a distância entre as pontuações. A opção principal recebe quase toda a probabilidade.
- Uma **temperatura alta** (acima de 1) diminui a distância entre as pontuações. As probabilidades ficam mais equilibradas.

Vamos ver o caso de temperatura baixa (T = 0.5) em um diagrama:

```text
┌──────────────────────────────────────┐
│ Pontuações: 2.0, 1.0, 0.1            │
│ Diferenças: 1.0 e 0.9                │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Dividir cada pontuação por 0.5       │
│ 4.0, 2.0, 0.2                        │
│ Diferenças: 2.0 e 1.8                │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Softmax                              │
│ 0.86, 0.12, 0.02                     │
└──────────────────────────────────────┘
```

Aqui, vemos que dividir por 0.5 dobra as diferenças entre as pontuações. A softmax amplifica essas diferenças maiores, fazendo Gato saltar de 0.66 para 0.86. Dividir por 2.0 faz o oposto: reduz as diferenças pela metade e aproxima as probabilidades entre si.

Essa é exatamente a configuração de ["temperatura"](/blog/temperatura-em-llms-como-funciona) que vemos nas ferramentas de LLM. Uma temperatura baixa faz o LLM escolher o token mais provável quase sempre, resultando em respostas focadas e previsíveis. Uma temperatura alta dá uma chance real a outros tokens, tornando a resposta mais variada e criativa.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## O Truque da Estabilidade Numérica

Existe um problema prático quando executamos a softmax em um computador.

A função exponencial cresce muito rápido. `exp(10)` é cerca de 22.026. `exp(100)` é um número com 44 dígitos. E `exp(1000)` é tão grande que o computador nem consegue armazená-lo, registrando-o como infinito.

Suponha que as pontuações sejam 1002.0, 1001.0 e 1000.1. Vamos rodar nossa função softmax sobre elas:

```python
print(softmax(np.array([1002.0, 1001.0, 1000.1])))
```

O NumPy exibe um aviso de overflow e imprime o seguinte:

```text
[nan nan nan]
```

Aqui, `nan` significa "not a number" (não é um número). Cada exponencial virou infinito, e infinito dividido por infinito não tem resposta definida.

Como podemos corrigir isso? A resposta está na Propriedade 4: apenas as diferenças entre as pontuações importam. Portanto, podemos subtrair o mesmo número de todas as pontuações e as probabilidades não serão alteradas.

O truque é subtrair a **pontuação máxima** de todas as pontuações antes de calcular a exponencial:

- 1002.0 - 1002.0 = 0
- 1001.0 - 1002.0 = -1.0
- 1000.1 - 1002.0 = -1.9

Agora, a maior pontuação é 0, logo a maior exponencial é `exp(0)` = 1. Todas as demais exponenciais ficam entre 0 e 1. Nada mais pode crescer demais.

Vamos visualizar isso em um diagrama:

```text
┌──────────────────────────────────────┐
│ Pontuações: 1002, 1001, 1000.1       │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Subtrair o máximo (1002)             │
│ 0, -1.0, -1.9                        │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Calcular exp de cada valor           │
│ 1.000, 0.368, 0.150                  │
└──────────────────────────────────────┘
                   ↓
┌──────────────────────────────────────┐
│ Dividir cada um pelo total (1.518)   │
│ 0.66, 0.24, 0.10                     │
└──────────────────────────────────────┘
```

Aqui, vemos que obtemos 0.66, 0.24 e 0.10 novamente. Essas pontuações têm as mesmas diferenças que 2.0, 1.0 e 0.1, portanto geram as mesmas probabilidades.

Nosso código atualizado com temperatura e o truque de estabilidade:

```python
import numpy as np

def softmax(scores, temperature=1.0):
    scores = scores / temperature
    scores = scores - scores.max()
    exps = np.exp(scores)
    return exps / exps.sum()

print(softmax(np.array([1002.0, 1001.0, 1000.1])).round(2))
print(softmax(np.array([2.0, 1.0, 0.1]), temperature=0.5).round(2))
print(softmax(np.array([2.0, 1.0, 0.1]), temperature=2.0).round(2))
```

Aqui, primeiro dividimos pela temperatura, depois subtraímos a pontuação máxima e, por fim, fazemos o cálculo usual de exponencial e divisão.

Isso imprimirá o seguinte:

```text
[0.66 0.24 0.1 ]
[0.86 0.12 0.02]
[0.5  0.3  0.19]
```

Funciona perfeitamente. Bibliotecas populares como o PyTorch usam exatamente esse mesmo truque por dentro de sua implementação de softmax.

## Onde a Softmax é Usada?

Agora, vamos ver onde a softmax é utilizada em sistemas reais de IA.

**A saída de um modelo de classificação:**

Quando um modelo precisa escolher uma resposta a partir de uma lista fixa de opções, a última etapa geralmente é a softmax. Nosso modelo de gato, cachorro e pássaro é um exemplo. Outro exemplo é um modelo que lê uma avaliação de produto e classifica se ela é positiva, negativa ou neutra. A softmax transforma as pontuações finais em probabilidades, e escolhemos a opção com maior probabilidade. Há um artigo detalhado sobre [Cross-Entropy Loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss) que explica como essas probabilidades são usadas para medir o erro durante o treinamento.

**Previsão do próximo token em LLMs:**

Um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) escreve texto [um token por vez](/blog/modelos-autorregressivos-ia). Um token é uma palavra ou parte de uma palavra. A cada passo, o LLM atribui uma pontuação bruta a cada token do seu vocabulário, que é a lista completa de tokens que ele conhece. Essa lista pode ter mais de 100.000 tokens. A softmax converte essas pontuações em probabilidades. Em seguida, o próximo token é [escolhido com base nessas probabilidades](/blog/top-k-e-top-p-sampling-llms). É também aqui que a configuração de temperatura entra em ação.

**Atenção em Transformers:**

[Transformers](/blog/arquitetura-transformer-como-funciona) são a arquitetura por trás dos LLMs. Dentro deles, um mecanismo chamado [**atenção (attention)**](/blog/self-attention-em-transformers) decide o quanto cada token deve focar em todos os outros tokens. Ele primeiro calcula uma pontuação para cada par de tokens. Depois, a softmax transforma essas pontuações em pesos que somam 1. Ou seja, cada token divide seu foco total de 100% entre os tokens que consegue enxergar, dando mais atenção aos mais relevantes.

Agora você já compreende o que é a Função Softmax, como ela funciona e onde é aplicada.

## Perguntas Frequentes

### Por que ela se chama softmax?

A softmax recebe esse nome porque é uma versão "suave" (soft) de escolher o máximo. Um máximo rígido (hard max) dá 100% para a opção principal e 0% para todas as outras. A softmax entrega a maior parte da fatia para a opção principal, mas ainda mantém uma parcela para as demais opções, garantindo que a maior pontuação receba sempre a maior probabilidade.

### O que são logits?

Logits são as pontuações brutas que um modelo gera no final, uma pontuação para cada opção. Um logit maior significa que o modelo acredita mais naquela opção. Logits podem ser qualquer número, como 7.5 ou -3.2, e podem somar qualquer valor; por isso usamos a softmax para convertê-los em probabilidades.

### A softmax pode retornar uma probabilidade exatamente igual a 0?

Não. A softmax calcula a exponencial de cada pontuação, e a exponencial é sempre positiva, mesmo para uma pontuação negativa. Portanto, cada opção recebe alguma fração do total. Para uma pontuação muito baixa, como -100, a exponencial é um número positivo minúsculo bem próximo de 0, então essa opção recebe uma fatia muito pequena, mas nunca exatamente 0.

### Somar o mesmo número a todas as pontuações altera a saída da softmax?

Não. Somar o mesmo número a todas as pontuações não altera as probabilidades, pois apenas as diferenças entre as pontuações importam. As pontuações 2.0, 1.0, 0.1 e as pontuações 102.0, 101.0, 100.1 geram exatamente o mesmo resultado. É por isso que podemos subtrair a pontuação máxima antes de calcular a exponencial para manter a softmax estável em um computador.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/softmax-function).
