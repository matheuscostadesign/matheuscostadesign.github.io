---
title: "Feature Engineering: o que é engenharia de atributos em Machine Learning"
description: "Feature Engineering é o processo de usar conhecimento de domínio para criar atributos a partir de dados brutos e elevar o poder preditivo de modelos de ML."
slug: feature-engineering-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/feature-engineering.webp
imageCaption: "Ilustração do processo de Feature Engineering transformando dados brutos em atributos úteis para algoritmos de Machine Learning."
comments: true
---

Feature Engineering (engenharia de atributos) é o processo de usar o conhecimento de domínio sobre os dados para criar atributos (*features*) que fazem os algoritmos de Machine Learning funcionarem. Quando feita corretamente, ela aumenta o poder preditivo do modelo.

Neste artigo, vamos aprender o que é Feature Engineering em Machine Learning.

## Feature Engineering é uma arte

Feature engineering é o processo de usar o **conhecimento de domínio** sobre os dados para criar atributos que fazem os algoritmos de [Machine Learning](/blog/o-que-e-machine-learning) funcionarem. Quando executada corretamente, a engenharia de atributos aumenta o poder preditivo dos algoritmos de machine learning ao criar atributos a partir de dados brutos que facilitam o processo de aprendizado. Feature Engineering é uma arte.

**As etapas envolvidas na resolução de qualquer problema em machine learning são as seguintes:**

- Coleta de dados.
- Limpeza de dados.
- **Feature engineering**.
- Definição do modelo.
- Treinamento, teste do modelo e previsão da saída.

Feature engineering é a arte mais importante em machine learning — é o que cria a enorme diferença entre um bom modelo e um modelo ruim. Vamos ver na prática o que a engenharia de atributos abrange.

Suponha que recebemos um conjunto de dados de "data e hora do voo vs status". A partir desses dados de data e hora, precisamos prever o status do voo.

|  | Date_Time_Combined | Status |
| --- | --- | --- |
| 0 | 2018-02-14 20:40 | Atrasado |
| 1 | 2018-02-15 10:30 | No Horário |
| 2 | 2018-02-14 07:40 | No Horário |
| 3 | 2018-02-15 18:10 | Atrasado |
| 4 | 2018-02-14 10:20 | No Horário |

Como o status do voo depende da hora do dia, e não da data completa com hora, vamos criar o novo atributo `Hour_Of_Day`. Usando o atributo `Hour_Of_Day`, a máquina vai aprender muito melhor, pois esse atributo está diretamente relacionado ao status do voo.

|  | Hour_Of_Day | Status |
| --- | --- | --- |
| 0 | 20 | Atrasado |
| 1 | 10 | No Horário |
| 2 | 7 | No Horário |
| 3 | 18 | Atrasado |
| 4 | 10 | No Horário |

Aqui, criar o novo atributo `Hour_Of_Day` é feature engineering.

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

Vamos ver outro exemplo. Suponha que recebemos a latitude, a longitude e outros dados com o rótulo `Price_Of_House` (preço da casa). Precisamos prever o preço do imóvel naquela região. A latitude e a longitude não têm muita utilidade se analisadas isoladamente. Por isso, aqui vamos usar a técnica de engenharia de atributos chamada **crossed column** (coluna cruzada). Vamos combinar a latitude e a longitude para formar um único atributo. Combiná-las em um só atributo ajudará o modelo a aprender melhor.

Aqui, combinar dois atributos para criar um único atributo útil é feature engineering.

Às vezes, utilizamos a técnica de **bucketized column** (coluna em faixas ou *buckets*). Suponha que recebemos um conjunto de dados no qual uma coluna é a idade e a saída é uma classificação (X, Y, Z). Ao analisar os dados, percebemos que a saída (X, Y, Z) depende da faixa etária: de 11 a 20 anos resulta em X, de 21 a 40 anos resulta em Y, e de 41 a 70 anos resulta em Z. Nesse caso, criamos 3 faixas (*buckets*) para os intervalos 11-20, 21-40 e 41-70. Criamos então o novo atributo em faixas `Age_Range`, contendo os valores numéricos 1, 2 e 3, onde 1 corresponde à primeira faixa, 2 à segunda faixa e 3 à terceira faixa.

Aqui, criar as faixas de `Age_Range` é feature engineering.

Temos um artigo detalhado sobre [One-hot Encoding](/blog/one-hot-encoding-machine-learning) que explica como transformamos categorias em números sem introduzir uma ordem artificial.

Às vezes, remover um atributo indesejado também é feature engineering, pois um atributo sem relação com o problema degrada o desempenho do modelo.

**Agora, as etapas para fazer feature engineering são as seguintes:**

- Fazer um brainstorming de atributos.
- Criar os atributos.
- Verificar como esses atributos funcionam com o modelo.
- Recomeçar do primeiro passo até que os atributos funcionem perfeitamente.

É isso o que fazemos em feature engineering. Temos um artigo detalhado sobre [Feature Store](https://outcomeschool.com/blog/feature-store) que explica como equipes armazenam esses atributos uma única vez e os reutilizam tanto no treinamento quanto em previsões em tempo real.

**Algumas palavras sobre feature engineering ditas por especialistas**

> Feature engineering é outro tópico que parece não receber artigos de revisão, livros ou sequer capítulos de livros, mas é absolutamente vital para o sucesso em ML. Grande parte do sucesso do machine learning é, na verdade, o sucesso em construir atributos que um algoritmo de aprendizado consiga compreender.

> Na verdade, o sucesso de todos os algoritmos de Machine Learning depende de como você apresenta os dados.

> Os algoritmos que usamos são muito padronizados entre participantes do Kaggle. Nós gastamos a maior parte do nosso esforço em feature engineering.

> Feature engineering é o processo de transformar dados brutos em atributos que representam melhor o problema subjacente para os modelos preditivos, resultando em maior precisão do modelo em dados nunca vistos.

> Feature engineering transforma suas entradas em coisas que o algoritmo consegue entender.

Por último, mas não menos importante, **Automated Feature Engineering** (engenharia de atributos automatizada) é o tema em alta no momento. No entanto, ela exige muitos recursos. Poucas empresas já começaram a trabalhar com isso.

**Mantenha-se atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Perguntas Frequentes

### Remover atributos também faz parte de feature engineering?

Sim. Remover um atributo indesejado também é feature engineering. Um atributo que não tem relação com a saída pode degradar o desempenho do modelo. Portanto, além de criar novos atributos, também devemos descartar aqueles que não ajudam.

### Onde o feature engineering se encaixa em um projeto de machine learning?

O feature engineering vem depois da coleta e limpeza dos dados e antes da definição do modelo. Depois dele, treinamos e testamos o modelo e prevemos a saída. É a etapa que cria a grande diferença entre um bom modelo e um modelo ruim.

### O que é uma crossed column em feature engineering?

Uma *crossed column* (coluna cruzada) combina dois atributos em um único atributo útil. Por exemplo, latitude e longitude não têm muita utilidade isoladamente quando queremos prever o preço de um imóvel. Combiná-las em um único atributo ajuda o modelo a aprender melhor.

### O feature engineering pode ser automatizado?

Sim. Automated Feature Engineering é um tópico em alta atualmente, e algumas empresas já começaram a trabalhar nisso. Porém, exige muitos recursos computacionais e técnicos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/feature-engineering).
