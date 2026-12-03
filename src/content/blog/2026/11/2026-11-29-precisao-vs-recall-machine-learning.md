---
title: "Precisão vs Recall: diferenças e quando usar cada métrica"
description: "Precisão indica quantos itens sinalizados realmente estavam corretos, enquanto Recall mostra quantos casos reais o modelo conseguiu capturar."
slug: precisao-vs-recall-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/precision-vs-recall.webp
imageCaption: "Comparação visual entre Precisão e Recall na avaliação de modelos de classificação em Machine Learning"
comments: true
---

Precisão nos diz quantos dos itens que sinalizamos estavam realmente corretos, enquanto Recall nos diz quantos de todos os itens reais nós efetivamente conseguimos capturar.

Neste artigo, vamos aprender sobre Precisão vs Recall, os dois números que usamos para medir quão bom um sistema é ao tomar decisões de sim ou não. Também veremos como Precisão e Recall diferem entre si e quando usar cada um, quais são os quatro resultados possíveis de qualquer decisão desse tipo, por que esses dois números puxam em direções opostas e como o custo de um erro define qual métrica deve ter prioridade.

Vamos abordar os seguintes tópicos:

- O problema que estamos tentando resolver
- Os quatro resultados possíveis
- O que é Precisão?
- O que é Recall?
- Precisão vs Recall
- Quando usar cada métrica?
- Um resumo rápido das fórmulas
- Resumo

## O problema que estamos tentando resolver

Antes de entrar em Precisão e Recall, precisamos entender onde essas métricas são usadas.

Digamos que construímos um sistema que responde a uma pergunta simples de sim ou não. Por exemplo, um filtro de spam que analisa um e-mail e decide: "Este e-mail é spam ou não?"

Um sistema de sim ou não como esse é um modelo de classificação, e a classificação faz parte do aprendizado supervisionado. Temos um artigo detalhado sobre [Aprendizado Supervisionado vs Não Supervisionado](/blog/aprendizado-supervisionado-vs-nao-supervisionado) que explica isso em profundidade.

Agora, nosso sistema tomará algumas decisões corretas e algumas decisões erradas. Precisamos de uma forma de medir quão bom ele realmente é. Dizer apenas "funciona bem" não basta. Precisamos de números concretos.

É aqui que Precisão e Recall entram em cena. São dois números que nos dizem quão bom é o nosso sistema, mas eles medem duas coisas diferentes.

A melhor forma de aprender isso é com um exemplo. Por isso, ao longo de todo este artigo, vamos usar um exemplo simples: um filtro de spam que sinaliza e-mails de spam.

## Os quatro resultados possíveis

Antes de entender Precisão e Recall, precisamos primeiro entender os quatro resultados possíveis. Toda decisão que nosso filtro de spam toma cai em um de quatro quadrantes.

Digamos que um e-mail chega. Existem duas verdades possíveis: o e-mail é realmente spam ou realmente não é spam. E existem duas decisões possíveis: nosso filtro o sinaliza como spam ou não o sinaliza. Quando combinamos isso, obtemos quatro resultados.

- **Verdadeiro Positivo (True Positive):** o e-mail era realmente spam e nosso filtro o sinalizou corretamente como spam. É uma captura correta.
- **Falso Positivo (False Positive):** o e-mail não era spam, mas nosso filtro o sinalizou erroneamente como spam. É um alarme falso. Um e-mail legítimo foi enviado para a pasta de spam.
- **Falso Negativo (False Negative):** o e-mail era realmente spam, mas nosso filtro deixou passar e ele foi para a caixa de entrada. É um erro por omissão.
- **Verdadeiro Negativo (True Negative):** o e-mail não era spam e nosso filtro o deixou passar corretamente para a caixa de entrada. É uma passagem correta.

Vamos entender esses quatro quadrantes com uma tabela simples como abaixo:

```text
                         Realmente Spam       Realmente Não é Spam
                   +-----------------------+-----------------------+
   Sinalizado      |  Verdadeiro Positivo  |    Falso Positivo     |
   como spam       |   (captura correta)   |    (alarme falso)     |
                   +-----------------------+-----------------------+
   Não sinalizado  |    Falso Negativo     |  Verdadeiro Negativo  |
   como spam       |   (spam que passou)   |   (passagem correta)  |
                   +-----------------------+-----------------------+
```

Aqui, podemos ver os quatro resultados com clareza. Os quadrantes Verdadeiro Positivo e Verdadeiro Negativo são as decisões corretas. Os quadrantes Falso Positivo e Falso Negativo são os erros.

Agora que conhecemos esses quatro quadrantes, entender Precisão e Recall fica muito fácil. Vamos começar pela Precisão.

## O que é Precisão?

**A Precisão responde à seguinte pergunta: de todos os e-mails que sinalizamos como spam, quantos eram realmente spam?**

Em palavras simples, a Precisão verifica com que frequência nosso filtro acertou quando disparou um alarme. Ela olha apenas para os e-mails que sinalizamos e pergunta quantos deles eram verdadeiramente spam.

Digamos que nosso filtro sinalizou 10 e-mails como spam. Desses 10, apenas 8 eram realmente spam e 2 eram na verdade e-mails legítimos. Logo, nossa Precisão é de 8 em 10, o que dá 80%.

A fórmula é simples:

```text
                        Verdadeiro Positivo
   Precisão = -----------------------------------------
              Verdadeiro Positivo + Falso Positivo
```

Aqui, podemos ver que a Precisão se importa apenas com os e-mails que sinalizamos. A parte de baixo da fórmula corresponde a todos os e-mails sinalizados (capturas corretas mais alarmes falsos). A parte de cima corresponde apenas às capturas corretas.

Assim, uma Precisão alta significa que, quando nosso filtro diz "isto é spam", podemos confiar nele. Muito poucos e-mails bons são sinalizados por engano.

**Quando a Precisão é baixa:** significa que nosso filtro está sinalizando e-mails legítimos demais como spam. Isso é irritante, porque um e-mail importante pode se perder na pasta de spam.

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

## O que é Recall?

Agora que aprendemos sobre Precisão, é hora de aprender sobre Recall.

**O Recall responde à seguinte pergunta: de todos os e-mails que eram realmente spam, quantos nós realmente capturamos?**

Em palavras simples, o Recall verifica quantos dos e-mails de spam reais nosso filtro conseguiu encontrar. Ele olha para todo o spam verdadeiro que existe e pergunta quanto dele conseguimos capturar.

Digamos que existiam 20 e-mails de spam reais no total. Nosso filtro capturou 8 deles e deixou passar 12. Logo, nosso Recall é de 8 em 20, o que dá 40%.

A fórmula é simples:

```text
                       Verdadeiro Positivo
   Recall = -----------------------------------------
            Verdadeiro Positivo + Falso Negativo
```

Aqui, podemos ver que o Recall se importa com todo o spam real. A parte de baixo da fórmula corresponde a todos os e-mails de spam verdadeiros (os que capturamos mais os que deixamos passar). A parte de cima corresponde apenas aos que capturamos.

Assim, um Recall alto significa que nosso filtro captura a maior parte do spam. Muito pouco spam consegue escapar para a caixa de entrada.

**Quando o Recall é baixo:** significa que muito spam está passando pelo nosso filtro e chegando à caixa de entrada. Nosso filtro está deixando escapar casos demais.

## Precisão vs Recall

Agora chegamos à parte mais interessante. Precisão e Recall geralmente puxam em direções opostas. Quando tentamos aumentar um, o outro costuma cair. É como um cabo de guerra.

Vamos entender por quê.

Suponha que tornamos nosso filtro muito rigoroso, de modo que ele sinaliza um e-mail como spam apenas quando tem 100% de certeza. Agora ele raramente gerará um alarme falso. Portanto, nossa Precisão sobe. Mas, por ser tão rigoroso, ele também deixará passar muitos e-mails de spam sobre os quais não tinha certeza absoluta. Logo, nosso Recall cai.

Agora suponha que tornamos nosso filtro muito permissivo, sinalizando um e-mail como spam diante de qualquer pequena dúvida. Agora ele capturará quase todo o spam. Portanto, nosso Recall sobe. Mas ele também sinalizará erroneamente muitos e-mails legítimos. Logo, nossa Precisão cai.

Podemos visualizar esse cabo de guerra assim:

```text
   Filtro muito rigoroso                  Filtro muito permissivo

   Sinaliza só com 100% de certeza        Sinaliza em qualquer dúvida
                 |                                      |
                 v                                      v
          Precisão SOBE                           Recall SOBE
          Recall DESCE                            Precisão DESCE
```

Aqui, podemos ver claramente o trade-off. Normalmente não conseguimos deixar ambos muito altos ao mesmo tempo. Por isso, precisamos decidir qual deles importa mais para o nosso problema.

Vamos organizar em tabela as diferenças entre Precisão e Recall para facilitar o entendimento.

| Ponto | Precisão | Recall |
| --- | --- | --- |
| Pergunta principal | Dos itens que sinalizamos, quantos estavam corretos? | De todos os casos reais, quantos conseguimos capturar? |
| Foco | Estar correto quando disparamos um alarme | Não deixar escapar os casos reais |
| Denominador da fórmula | Verdadeiro Positivo + Falso Positivo | Verdadeiro Positivo + Falso Negativo |
| Valor baixo significa | Alarmes falsos demais | Casos perdidos demais |
| Prioridade | Evitar alarmes falsos | Evitar deixar casos passarem |

Para aprender Aprendizado Supervisionado e Não Supervisionado, Regressão Linear e Regressão Logística, além de Avaliação e Testes do zero, cobrimos esses três pilares no nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Quando usar cada métrica?

Essa é a verdadeira questão. Dar mais peso à Precisão ou ao Recall depende do custo do erro. Vamos entender com dois exemplos.

**Quando a Precisão importa mais:** pense no nosso filtro de spam. Aqui, sinalizar erroneamente um e-mail legítimo como spam custa caro. Uma mensagem importante do nosso chefe ou do banco pode se perder na pasta de spam. Por isso, queremos ter muita certeza antes de sinalizar. Nesse caso, nos importamos mais com a Precisão. Um alarme falso é pior do que deixar passar um spam ocasional.

**Quando o Recall importa mais:** agora pense em um exame médico que verifica a presença de uma doença grave. Aqui, deixar passar um paciente doente é muito perigoso. Se dissermos a uma pessoa doente que ela está saudável, ela não receberá tratamento, e isso pode custar uma vida. Por isso, queremos capturar todos os casos possíveis, mesmo que isso gere alguns alarmes falsos. Nesse caso, nos importamos mais com o Recall. Deixar passar um caso é muito pior do que um alarme falso.

Portanto, a regra é simples:

- Se um alarme falso custa caro, priorizamos a Precisão.
- Se deixar passar um caso real custa caro, priorizamos o Recall.

Esses mesmos dois números também são usados para avaliar sistemas modernos de IA. Um [pipeline de RAG](/blog/como-funciona-rag-retrieval-augmented-generation), por exemplo, é avaliado por Context Precision e Context Recall exatamente dessa maneira. Temos um artigo detalhado sobre [Avaliação de LLMs](/blog/avaliacao-de-llms-metricas-benchmarks) que aborda isso de ponta a ponta.

**Nota:** às vezes queremos um bom equilíbrio entre ambos. Nesse caso, usamos uma métrica combinada chamada [F1 Score](/blog/matriz-de-confusao-machine-learning), que reúne Precisão e Recall em um único número. Podemos explorar esse tema em outro artigo.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

## Um resumo rápido das fórmulas

Vamos deixar ambas as fórmulas lado a lado para nunca mais esquecê-las.

```text
                        Verdadeiro Positivo
   Precisão = -----------------------------------------
              Verdadeiro Positivo + Falso Positivo

                       Verdadeiro Positivo
   Recall = -----------------------------------------
            Verdadeiro Positivo + Falso Negativo
```

Aqui, podemos notar um detalhe importante. Ambas as fórmulas têm Verdadeiro Positivo na parte de cima. A única diferença está na parte de baixo. A Precisão soma o Falso Positivo, e o Recall soma o Falso Negativo.

## Resumo

Vamos recapitular rapidamente o que aprendemos.

- Toda decisão de sim ou não cai em quatro quadrantes: Verdadeiro Positivo, Falso Positivo, Falso Negativo e Verdadeiro Negativo.
- Precisão pergunta: de todos os itens que sinalizamos, quantos estavam corretos?
- Recall pergunta: de todos os casos reais, quantos conseguimos capturar?
- Precisão e Recall normalmente puxam em direções opostas, como em um cabo de guerra.
- Priorizamos Precisão quando um alarme falso custa caro.
- Priorizamos Recall quando deixar passar um caso real custa caro.

É assim que Precisão e Recall nos ajudam a avaliar nosso sistema sob duas perspectivas diferentes.

Agora já devemos ter compreendido bem Precisão vs Recall.

## Perguntas Frequentes

### Um modelo pode ter Precisão alta e Recall alto ao mesmo tempo?

Geralmente não ao mesmo tempo. Precisão e Recall puxam em direções opostas como em um cabo de guerra. Um filtro muito rigoroso eleva a Precisão, mas reduz o Recall, enquanto um filtro muito permissivo eleva o Recall, mas reduz a Precisão. Portanto, precisamos decidir qual deles importa mais para o nosso problema.

### O que devemos usar quando queremos equilibrar Precisão e Recall?

Usamos o F1 Score. Ele é uma métrica combinada única que une Precisão e Recall em um só número. É útil quando não queremos favorecer um em detrimento do outro e precisamos de um bom equilíbrio entre ambos.

### Precisão e Recall usam Verdadeiros Negativos?

Não. Nenhuma das duas fórmulas inclui Verdadeiros Negativos. Ambas têm Verdadeiro Positivo no numerador. A única diferença está no denominador, onde a Precisão soma Falso Positivo e o Recall soma Falso Negativo.

### Por que o Recall importa mais em um exame médico?

O Recall importa mais porque deixar passar um paciente doente é muito perigoso. Se dissermos a uma pessoa doente que ela está saudável, ela não receberá tratamento. Por isso, queremos capturar todos os casos possíveis, mesmo que isso signifique alguns alarmes falsos.

### Precisão e Recall são usados para avaliar pipelines de RAG?

Sim. Os mesmos dois conceitos são usados para avaliar sistemas modernos de IA. Um pipeline de RAG, por exemplo, é avaliado por Context Precision e Context Recall exatamente da mesma forma.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/precision-vs-recall).
