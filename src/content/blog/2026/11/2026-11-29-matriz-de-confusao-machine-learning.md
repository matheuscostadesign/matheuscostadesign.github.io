---
title: "Matriz de Confusão: como funciona e como interpretar métricas"
description: "Uma matriz de confusão é uma tabela simples que compara as previsões de um modelo com as respostas reais, revelando acertos e tipos de erros."
slug: matriz-de-confusao-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/confusion-matrix.webp
imageCaption: "Diagrama ilustrando a estrutura da matriz de confusão com Verdadeiros Positivos, Falsos Positivos, Falsos Negativos e Verdadeiros Negativos"
comments: true
---

Uma matriz de confusão é uma pequena tabela que compara o que um modelo previu com as respostas reais, mostrando com que frequência ele acertou e quais tipos de erros cometeu.

Neste artigo, vamos aprender como funciona uma matriz de confusão. Também vamos ver por que precisamos dela, os quatro quadrantes TP, TN, FP e FN, como lê-la, como acurácia, precisão, recall e F1 score derivam dela, como ela funciona para mais de duas classes e como construí-la em código.

Vamos abordar os seguintes tópicos:

- O que é uma matriz de confusão?
- Por que precisamos de uma matriz de confusão
- Os quatro quadrantes: TP, TN, FP, FN
- Um exemplo real: um filtro de spam
- Como ler a matriz
- Acurácia e por que ela pode nos enganar
- Precisão: quão confiáveis são as respostas "sim"
- Recall: quantos casos reais conseguimos capturar
- F1 score: equilibrando precisão e recall
- Matriz de confusão para mais de duas classes
- Como construímos uma em ferramentas reais
- Onde uma matriz de confusão é usada

## O que é uma matriz de confusão?

Uma **matriz de confusão** é uma pequena tabela que compara o que o nosso modelo previu com qual era, de fato, a resposta real.

Ela nos mostra, em uma única visão, quantas vezes o modelo acertou, quantas vezes errou e qual tipo de erro ele cometeu.

A palavra **confusão** está ali porque essa tabela mostra exatamente onde o nosso modelo se confunde, ou seja, onde ele comete erros.

Ela é usada para modelos que preveem categorias, como "spam" ou "não é spam", "gato" ou "cachorro", "doente" ou "saudável".

## Por que precisamos de uma matriz de confusão

Suponha que construímos um modelo que analisa um e-mail e prevê "spam" ou "não é spam".

Depois que o modelo está pronto, nós [o testamos em e-mails cuja resposta verdadeira já conhecemos](/blog/divisao-treino-validacao-teste-machine-learning). Agora queremos saber uma coisa: quão bom é esse modelo?

A ideia mais simples é contar quantas previsões estavam corretas. Mas esse único número esconde muita coisa.

Por exemplo, um modelo pode acertar na maior parte do tempo e ainda assim ser completamente inútil. Veremos exatamente como isso acontece mais adiante neste artigo.

Portanto, precisamos de algo mais profundo do que um único número. Precisamos enxergar os diferentes tipos de erros que o modelo comete.

É aqui que a matriz de confusão entra em ação.

Ela divide cada previsão em grupos claros, permitindo ver não apenas com que frequência o modelo erra, mas como ele erra.

## Os quatro quadrantes: TP, TN, FP, FN

Para ler uma matriz de confusão, precisamos primeiro entender quatro conceitos.

Em um problema de sim ou não, escolhemos uma classe como a classe **positiva**. A classe positiva é aquilo que estamos tentando detectar. Para um filtro de spam, "spam" é a classe positiva.

Agora, cada previsão cai em um de quatro quadrantes.

**Verdadeiro Positivo (TP — True Positive):** o modelo disse "sim" e a resposta real também era "sim". O modelo disse que um e-mail era spam, e ele realmente era spam. Isso é um acerto.

**Verdadeiro Negativo (TN — True Negative):** o modelo disse "não" e a resposta real também era "não". O modelo disse que um e-mail não era spam, e ele realmente não era spam. Isso é um acerto.

**Falso Positivo (FP — False Positive):** o modelo disse "sim", mas a resposta real era "não". O modelo disse que um e-mail era spam, mas na verdade era um e-mail normal. Isso é um erro. Também é chamado de **erro Tipo I**, que significa um alarme falso.

**Falso Negativo (FN — False Negative):** o modelo disse "não", mas a resposta real era "sim". O modelo disse que um e-mail não era spam, mas na verdade era spam. Isso também é um erro. Também é chamado de **erro Tipo II**, que significa uma falha em detectar um caso real.

Vamos colocar todos os quatro quadrantes em uma única grade, como abaixo:

```text
                           RESPOSTA REAL
                    Sim               Não
               +------------------+------------------+
   MODELO Sim  | Verdadeiro Pos.  | Falso Positivo   |
   DISSE       |      (TP)        |      (FP)        |
               |    correto       |      erro        |
               +------------------+------------------+
          Não  | Falso Negativo   | Verdadeiro Neg.  |
               |      (FN)        |      (TN)        |
               |      erro        |    correto       |
               +------------------+------------------+
```

Aqui, podemos ver como a previsão do modelo e a resposta real se encontram em cada quadrante. Quando ambos concordam, caímos em um quadrante de acerto (TP ou TN). Quando discordam, caímos em um quadrante de erro (FP ou FN). Os dois quadrantes corretos ficam na diagonal, e os dois erros ficam fora da diagonal.

Existe uma forma simples de memorizar isso. A primeira palavra diz se o modelo acertou ou errou. A segunda palavra diz o que o modelo previu.

Assim, "Falso Positivo" significa que o modelo previu positivo e isso era falso, ou seja, estava errado.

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Um exemplo real: um filtro de spam

A melhor forma de aprender isso é usando um exemplo.

Digamos que testamos nosso filtro de spam em 100 e-mails. Já sabemos a resposta verdadeira para cada um deles.

Desses 100 e-mails, suponha que 40 sejam realmente spam e 60 sejam realmente normais.

Agora nosso modelo faz suas previsões e contabilizamos os resultados nos quatro quadrantes, como abaixo:

```text
                              RESPOSTA REAL
                        Spam               Não é Spam
                  +-----------------+-----------------+
   MODELO Spam    |     TP = 35     |     FP = 5      |
   DISSE          |   (capturou)    | (alarme falso)  |
                  +-----------------+-----------------+
          Não é   |     FN = 5      |     TN = 55     |
          Spam    | (deixou passar) |  (não correto)  |
                  +-----------------+-----------------+
```

Aqui, podemos ver os quatro quadrantes preenchidos com números. O modelo capturou 35 e-mails de spam reais (TP). Ele sinalizou erroneamente 5 e-mails normais como spam (FP). Deixou passar 5 e-mails de spam reais (FN). E permitiu corretamente a passagem de 55 e-mails normais (TN).

Vamos conferir os totais. Os e-mails de spam reais são 35 + 5 = 40. Os e-mails normais reais são 5 + 55 = 60. Isso bate com os nossos 100 e-mails.

Essa tabela é a nossa matriz de confusão. Agora vamos aprender a lê-la.

## Como ler a matriz

Uma matriz de confusão sempre possui duas direções.

Uma direção é a **resposta real**, que é a verdade que já conhecemos.

A outra direção é a **previsão do modelo**, que é o palpite que o modelo fez.

Os quadrantes na diagonal principal, indo do canto superior esquerdo para o inferior direito, são as previsões corretas. No nosso exemplo, são TP = 35 e TN = 55.

Os outros quadrantes, fora da diagonal, são os erros. São FP = 5 e FN = 5.

Vamos visualizar essa ideia abaixo:

```text
   +---------------------+---------------------+
   |   CORRETO (TP)      |   ERRO (FP)         |
   |   diagonal          |   fora da diagonal  |
   +---------------------+---------------------+
   |   ERRO (FN)         |   CORRETO (TN)      |
   |   fora da diagonal  |   diagonal          |
   +---------------------+---------------------+

   Diagonal         = o modelo acertou
   Fora da diagonal = o modelo errou
```

Aqui, podemos ver uma regra simples. Os números na diagonal são as previsões corretas. Os números fora da diagonal são os erros. Um bom modelo tem números grandes na diagonal e números minúsculos em todo o resto.

Essa mesma regra funciona até quando temos muitas classes, como veremos mais adiante.

## Acurácia e por que ela pode nos enganar

Agora, vamos usar esses quatro números para medir o modelo.

A métrica mais comum é a **acurácia** (*accuracy*).

**Acurácia** significa a fração de todas as previsões que estavam corretas.

Nós a calculamos assim:

```text
Acurácia = (TP + TN) / (TP + TN + FP + FN)
         = (35 + 55) / (35 + 55 + 5 + 5)
         = 90 / 100
         = 0,90  (o que significa 90%)
```

Aqui, podemos ver que nosso modelo acerta 90% das vezes. Mas a acurácia sozinha pode nos enganar.

Suponha que apenas 1 e-mail em cada 100 seja spam, e 99 sejam normais. Agora imagine um modelo preguiçoso que simplesmente diz "não é spam" para todos os e-mails.

Esse modelo preguiçoso acertará 99 vezes em 100. Portanto, sua acurácia é de 99%. Mas ele nunca captura um único e-mail de spam. Ele é completamente inútil.

Esse problema acontece com **dados desbalanceados** (*imbalanced data*), quando uma classe é muito mais comum do que a outra.

Portanto, a acurácia sozinha não basta. Precisamos de métricas que olhem mais fundo.

## Precisão: quão confiáveis são as respostas "sim"

A primeira métrica mais aprofundada é a **precisão** (*precision*).

A **precisão** responde a uma pergunta: de todas as vezes em que o modelo disse "sim", quantas estavam realmente corretas?

Quando o modelo diz "isto é spam", com que frequência podemos acreditar nele?

Nós a calculamos usando apenas os quadrantes previstos como positivos, conforme abaixo:

```text
Precisão = TP / (TP + FP)
         = 35 / (35 + 5)
         = 35 / 40
         = 0,875  (o que significa 87,5%)
```

Aqui, vemos que, quando nosso modelo marca um e-mail como spam, ele acerta cerca de 87,5% das vezes. Nos outros 12,5% das vezes, ele sinaliza erroneamente um e-mail normal.

A precisão importa mais quando um alarme falso custa caro. Em um filtro de spam, um alarme falso significa que um e-mail real e importante é enviado para a pasta de spam, e o usuário pode nunca vê-lo. Por isso, queremos que a precisão seja alta.

## Recall: quantos casos reais conseguimos capturar

A próxima métrica é o **recall** (também chamado de revocação ou sensibilidade).

O **recall** responde a uma pergunta diferente: de todos os casos reais de "sim", quantos o modelo realmente conseguiu capturar?

De todos os e-mails de spam que realmente existiam, quantos o modelo encontrou?

Nós o calculamos usando apenas os quadrantes que são realmente positivos, conforme abaixo:

```text
Recall = TP / (TP + FN)
       = 35 / (35 + 5)
       = 35 / 40
       = 0,875  (o que significa 87,5%)
```

Aqui, podemos ver que nosso modelo capturou 87,5% de todo o spam real. Os outros 12,5% passaram direto para a caixa de entrada.

O recall importa mais quando deixar passar um caso custa caro. Digamos que o modelo detecta uma doença grave. Deixar passar um paciente doente (um falso negativo) pode ser muito perigoso. Nesse caso, queremos que o recall seja muito alto, mesmo que isso signifique alguns alarmes falsos a mais.

Portanto, precisão e recall observam o mesmo modelo de dois ângulos diferentes. Um pergunta "suas respostas 'sim' são confiáveis?", e o outro pergunta "você conseguiu capturar tudo?". Temos um artigo detalhado sobre [Precisão vs Recall](/blog/precisao-vs-recall-machine-learning) que explica em profundidade quando usar cada um.

Vamos ver exatamente quais quadrantes cada métrica utiliza, como abaixo:

```text
PRECISÃO lê a LINHA em que o MODELO DISSE "Sim":

               +---------------+---------------+
   MODELO Sim  |   TP = 35     |   FP = 5      |  ---> Precisão = TP / (TP + FP)
   DISSE       +---------------+---------------+

RECALL lê a COLUNA em que a RESPOSTA REAL é "Sim":

                  REAL = Sim
               +---------------+
   MODELO Sim  |   TP = 35     |
   DISSE       +---------------+  ---> Recall = TP / (TP + FN)
          Não  |   FN = 5      |
               +---------------+
```

Aqui, podemos ver a diferença num relance. A precisão percorre a linha de tudo o que o modelo chamou de "sim", verificando quantos desses palpites estavam corretos. O recall percorre a coluna de tudo o que era verdadeiramente "sim", verificando quantos desses casos reais o modelo conseguiu capturar. Ambos compartilham o quadrante TP, mas cada um o combina com um quadrante de erro diferente.

Para dominar Aprendizado Supervisionado e Não Supervisionado, Regressão Logística e Avaliação e Testes em profundidade, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## F1 score: equilibrando precisão e recall

Muitas vezes, quando a precisão sobe, o recall desce, e vice-versa.

Se fizermos o modelo dizer "sim" com muita facilidade, ele captura mais casos reais, então o recall sobe. Mas ele também dispara mais alarmes falsos, então a precisão cai.

Se tornarmos o modelo muito rigoroso, ele dispara menos alarmes falsos, então a precisão sobe. Mas ele deixa passar mais casos reais, então o recall cai.

Por isso, precisamos de um único número que equilibre ambos. Esse número é o **F1 score**.

O **F1 score** é a **média harmônica** da precisão e do recall. Uma média harmônica é um tipo especial de média que permanece baixa se qualquer um dos dois números for baixo. Assim, um modelo bom em um aspecto mas ruim no outro recebe um F1 score baixo.

Nós o calculamos assim:

```text
F1 = 2 * (Precisão * Recall) / (Precisão + Recall)
   = 2 * (0,875 * 0,875) / (0,875 + 0,875)
   = 1,53125 / 1,75
   = 0,875  (o que significa 87,5%)
```

Aqui, podemos ver que o F1 score é 87,5%. Como nossa precisão e nosso recall eram iguais, o F1 score cai no mesmo valor. Quando são diferentes, o F1 score fica mais próximo do menor dos dois.

Assim, o F1 score nos fornece um número equilibrado para avaliar um modelo, especialmente quando nossos dados são desbalanceados.

Temos um artigo detalhado sobre [Como funcionam a curva ROC e a AUC](https://outcomeschool.com/blog/roc-curve-and-auc) que explica como esse compromisso entre ser rigoroso e ser permissivo se comporta em todos os limiares de decisão de uma só vez.

## Matriz de confusão para mais de duas classes

Até agora, usamos um problema de sim ou não. Mas uma matriz de confusão também funciona quando existem muitas classes.

Digamos que construímos um modelo que olha para a foto de um animal e prevê "Gato", "Cachorro" ou "Pássaro".

Agora a matriz se torna uma grade maior, com uma linha e uma coluna para cada classe, como abaixo:

```text
                          RESPOSTA REAL
                   Gato    Cachorro  Pássaro
               +--------+----------+---------+
   MODELO Gato |   40   |    3     |    2    |
   DISSE       +--------+----------+---------+
      Cachorro |    4   |   35     |    1    |
               +--------+----------+---------+
       Pássaro |    2   |    2     |   38    |
               +--------+----------+---------+
```

Aqui, podemos ver a mesma ideia de antes, apenas maior. Os quadrantes na diagonal (40, 35, 38) são as previsões corretas. Todos os outros quadrantes são erros.

Vamos ler um erro. O número 3 na linha superior significa que o modelo disse "Gato" 3 vezes quando o animal real era, na verdade, um Cachorro. Isso nos mostra que o modelo às vezes confunde cachorros com gatos.

Também podemos medir precisão e recall para cada classe isoladamente. Por exemplo, podemos perguntar quão bom o modelo é em encontrar gatos e, separadamente, quão bom é em encontrar cachorros. A mesma ideia dos quatro quadrantes é aplicada a uma classe de cada vez.

Uma matriz de confusão não diz apenas "o modelo errou". Ela mostra exatamente quais classes o modelo mistura entre si, para que saibamos onde melhorar.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

## Como construímos uma em ferramentas reais

No trabalho real de [machine learning](/blog/o-que-e-machine-learning), não desenhamos essas tabelas à mão. Usamos ferramentas prontas.

Uma biblioteca Python popular para isso é a **scikit-learn**. Ela tem uma função integrada para essa tarefa.

Passamos a ela duas listas. Uma lista contém as respostas reais. A outra lista contém as previsões do modelo. A função então conta os quatro quadrantes para nós.

Podemos escrever o código assim:

```python
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay

real_answers = ["spam", "spam", "not spam", "spam", "not spam"]
predictions  = ["spam", "not spam", "not spam", "spam", "not spam"]

matrix = confusion_matrix(real_answers, predictions)
print(matrix)

ConfusionMatrixDisplay.from_predictions(real_answers, predictions)
```

Isso imprimirá o seguinte resultado:

```text
[[2 0]
 [1 2]]
```

Aqui, passamos as respostas reais e as previsões, e `confusion_matrix` retorna a grade de números. A grade acima é a matriz de confusão contabilizada para nós. Na scikit-learn, as linhas são as respostas reais e as colunas são as previsões, e as classes são ordenadas alfabeticamente, então `"not spam"` vem primeiro. A parte `ConfusionMatrixDisplay` desenha a matriz como uma imagem colorida, para que possamos lê-la num relance. Esse mesmo código funciona tanto para duas classes quanto para muitas classes.

## Onde uma matriz de confusão é usada

Agora, vamos ver onde uma matriz de confusão é utilizada.

Uma matriz de confusão é usada em praticamente qualquer lugar onde um modelo prevê categorias. Aqui estão alguns exemplos:

- **Filtros de spam de e-mail** a utilizam para equilibrar a captura de spam e o bloqueio de e-mails legítimos.
- **Exames médicos** a utilizam para garantir que o modelo não deixe passar pacientes doentes.
- **Detecção de fraude** em bancos a utiliza para identificar fraudes evitando alarmes falsos em clientes honestos.
- **Reconhecimento de imagens** a utiliza para identificar quais objetos um modelo confunde entre si.
- **Classificação de texto** a utiliza quando um modelo organiza textos em categorias, como avaliações positivas ou negativas.

Em cada um desses casos, a matriz de confusão nos ajuda a escolher a métrica certa para a tarefa, quer nos importemos mais com precisão, recall ou com um equilíbrio entre ambos.

Agora já devemos ter entendido como funciona uma matriz de confusão, como lê-la e como ela nos ajuda a avaliar um modelo.

## Perguntas Frequentes

### O que são erros Tipo I e Tipo II em uma matriz de confusão?

Um erro Tipo I é um Falso Positivo, e um erro Tipo II é um Falso Negativo. Um erro Tipo I é um alarme falso, no qual o modelo disse "sim", mas a resposta real era "não". Um erro Tipo II é uma falha em detectar, na qual o modelo disse "não", mas a resposta real era "sim".

### Como se parece uma boa matriz de confusão?

Uma boa matriz de confusão tem números grandes na diagonal principal e números minúsculos em todo o resto. A diagonal, que vai do canto superior esquerdo ao inferior direito, concentra as previsões corretas. Os quadrantes fora da diagonal concentram os erros. Essa regra vale tanto para duas classes quanto para muitas classes.

### Por que o F1 score usa a média harmônica?

O F1 score usa a média harmônica porque ela permanece baixa se a precisão ou o recall for baixo. Assim, um modelo que é bom em uma métrica mas ruim na outra recebe um F1 score baixo. Quando precisão e recall são diferentes, o F1 score fica mais próximo do menor valor.

### Na scikit-learn, o que significam as linhas e colunas de uma matriz de confusão?

Na scikit-learn, as linhas representam as respostas reais e as colunas representam as previsões. As classes são ordenadas alfabeticamente; portanto, em um filtro de spam, `"not spam"` aparece primeiro. A biblioteca faz a contagem dos quadrantes automaticamente e também pode desenhar a matriz como um gráfico colorido.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/confusion-matrix).
