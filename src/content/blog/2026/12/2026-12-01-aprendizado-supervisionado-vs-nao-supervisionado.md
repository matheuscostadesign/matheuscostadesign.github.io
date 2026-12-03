---
title: "Aprendizado Supervisionado vs Não Supervisionado em Machine Learning"
description: "Entenda a diferença entre Aprendizado Supervisionado, que aprende com dados rotulados, e Não Supervisionado, que descobre padrões sem rótulos."
slug: aprendizado-supervisionado-vs-nao-supervisionado
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/supervised-vs-unsupervised-learning.webp
imageCaption: "Comparação entre Aprendizado Supervisionado com dados rotulados e Aprendizado Não Supervisionado em Machine Learning."
comments: true
---

O Aprendizado Supervisionado aprende a partir de dados que vêm com rótulos (respostas), exatamente como estudar com um professor, enquanto o Aprendizado Não Supervisionado encontra padrões em dados sem nenhum rótulo, como aprender sem um professor.

Neste artigo, vamos aprender sobre Aprendizado Supervisionado vs Não Supervisionado em Machine Learning.

Pré-requisito: [O que é Machine Learning?](/blog/o-que-e-machine-learning)

Como já aprendemos, machine learning consiste em capacitar computadores para aprender padrões a partir de dados. Porém, a forma como eles aprendem depende de os dados virem acompanhados de rótulos (respostas) ou não. Isso nos leva às duas grandes categorias de aprendizado:

- Aprendizado Supervisionado (*Supervised Learning*)
- Aprendizado Não Supervisionado (*Unsupervised Learning*)

Ambas resolvem tipos completamente diferentes de problemas, e compreender essa diferença é essencial antes de começar a construir qualquer modelo de ML.

## Aprendizado Supervisionado

O aprendizado supervisionado é como aprender com um professor.

Você também pode pensar nisso da seguinte forma: você está resolvendo exercícios de matemática com o gabarito ao lado. Você aprende comparando suas respostas com as respostas corretas.

Você fornece ao modelo:

- Dados de entrada
- Rótulos de saída corretos

O objetivo é que o modelo aprenda o mapeamento entre entradas e saídas para que consiga fazer previsões sobre dados novos e nunca vistos antes.

Temos um artigo detalhado sobre [por que dividimos os dados em conjuntos de treino, validação e teste](/blog/divisao-treino-validacao-teste-machine-learning) que explica como verificamos essas previsões em dados que o modelo nunca viu.

Vamos observar alguns exemplos de aprendizado supervisionado:

- Prever preços de imóveis
- Classificar e-mails como spam ou não spam
- Reconhecer dígitos em imagens
- Prever se um cliente vai cancelar um serviço (*churn*)

Como funciona?

- Forneça ao modelo os dados + os rótulos corretos (respostas).
- O modelo faz previsões.
- Compare as previsões com os rótulos corretos (respostas).
- Ajuste os pesos usando um algoritmo de otimização.
- Repita até que o erro seja minimizado.

Tipos de Aprendizado Supervisionado

- Classificação (*Classification*): categorizar dados em classes predefinidas (detecção de spam, reconhecimento de imagens).
- Regressão (*Regression*): prever valores numéricos contínuos (preços de imóveis, cotações de ações, previsão de temperatura).

Agora, vamos observar o conjunto de dados de exemplo para aprendizado supervisionado.

Um conjunto de dados simples usado para previsão de preços de imóveis: esse dataset contém os atributos (*features*: Área, Quartos, Nota de Localização) + o rótulo (*label*: Preço), necessários para o aprendizado supervisionado.

| Área (pés²) | Quartos | Nota de Localização | Preço (₹ Lakhs) |
| --- | --- | --- | --- |
| 1200 | 2 | 7.5 | 85 |
| 1500 | 3 | 8.0 | 110 |
| 900 | 2 | 6.8 | 70 |
| 1800 | 3 | 8.5 | 130 |
| 1100 | 2 | 7.0 | 78 |

Aqui, **Preço** é o rótulo (a variável de saída). O modelo aprende a prever o preço com base nos atributos.

Assim, quando você fornecer novos dados de entrada nunca vistos (área, número de quartos e nota de localização), o modelo conseguirá prever o preço.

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

## Aprendizado Não Supervisionado

O aprendizado não supervisionado é como aprender sem um professor.

Você também pode pensar nisso da seguinte forma: você está explorando uma cidade nova sem um mapa. Você observa padrões, como regiões movimentadas e regiões tranquilas, mesmo que ninguém diga qual é qual.

Aqui, o conjunto de dados contém **apenas os dados de entrada**, sem rótulos e sem saídas predefinidas.

O objetivo é descobrir padrões ocultos, estruturas ou agrupamentos dentro dos dados.

Vamos observar alguns exemplos de aprendizado não supervisionado:

- Agrupar clientes em segmentos
- Encontrar padrões no comportamento de usuários de um site
- Detectar anomalias (fraudes, transações incomuns)
- Reduzir dimensões ([PCA - Análise de Componentes Principais](https://outcomeschool.com/blog/principal-component-analysis-pca))

Como funciona?

- Forneça ao modelo apenas dados brutos.
- O modelo analisa a estrutura dos dados.
- Ele tenta agrupar, comprimir ou encontrar relações sem orientação externa.

Tipos de Aprendizado Não Supervisionado

- Agrupamento (*Clustering*): reunir pontos de dados semelhantes ([K-Means](https://outcomeschool.com/blog/k-means-clustering), [Clustering Hierárquico](https://outcomeschool.com/blog/hierarchical-clustering)).
- Redução de Dimensionalidade (*Dimensionality Reduction*): comprimir dados preservando informações importantes (PCA - *Principal Component Analysis*).
- [Modelagem Generativa](/blog/o-que-e-ia-generativa): aprender a estrutura dos dados para gerar amostras completamente novas ([Variational Autoencoders](https://outcomeschool.com/blog/variational-autoencoders)).

Vamos observar o conjunto de dados de exemplo para aprendizado não supervisionado.

Um conjunto de dados usado para segmentação de usuários de um aplicativo fitness: dados brutos e sem rótulos de usuários do app.

Um aplicativo fitness quer entender o comportamento dos usuários e identificar diferentes perfis, mesmo que não exista nenhum rótulo.

| ID do Usuário | Passos Diários | Minutos Ativos | Treinos Semanais | Batimento Médio | Horas de Sono | Ingestão de Água (L) | Pontuação de Engajamento |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 12.500 | 75 | 5 | 72 | 7,5 | 2,8 | 88 |
| 2 | 9.200 | 50 | 3 | 78 | 6,8 | 2,1 | 75 |
| 3 | 4.800 | 18 | 1 | 85 | 6,0 | 1,5 | 52 |
| 4 | 15.000 | 92 | 6 | 68 | 8,0 | 3,2 | 93 |
| 5 | 8.000 | 40 | 2 | 80 | 6,5 | 1,9 | 67 |
| 6 | 13.400 | 80 | 4 | 74 | 7,2 | 2,6 | 85 |
| 7 | 5.600 | 25 | 1 | 82 | 6,2 | 1,7 | 58 |
| 8 | 10.500 | 60 | 3 | 76 | 7,0 | 2,3 | 78 |

Não existe **nenhum rótulo** aqui. Um algoritmo como o K-Means vai tentar agrupar os usuários em clusters com base nesses atributos.

Após aplicar o K-Means, o modelo encontra padrões naturais que correspondem a personas reais do universo fitness.

| ID do Usuário | Passos Diários | Minutos Ativos | Treinos Semanais | Batimento Médio | Horas de Sono | Ingestão de Água (L) | Pontuação de Engajamento | Segmento |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 12.500 | 75 | 5 | 72 | 7,5 | 2,8 | 88 | **Entusiastas de Estilo de Vida Ativo** |
| 2 | 9.200 | 50 | 3 | 78 | 6,8 | 2,1 | 75 | **Usuários de Fitness Moderado** |
| 3 | 4.800 | 18 | 1 | 85 | 6,0 | 1,5 | 52 | **Usuários Ocupados com Baixa Atividade** |
| 4 | 15.000 | 92 | 6 | 68 | 8,0 | 3,2 | 93 | **Entusiastas de Estilo de Vida Ativo** |
| 5 | 8.000 | 40 | 2 | 80 | 6,5 | 1,9 | 67 | **Usuários de Fitness Moderado** |
| 6 | 13.400 | 80 | 4 | 74 | 7,2 | 2,6 | 85 | **Entusiastas de Estilo de Vida Ativo** |
| 7 | 5.600 | 25 | 1 | 82 | 6,2 | 1,7 | 58 | **Usuários Ocupados com Baixa Atividade** |
| 8 | 10.500 | 60 | 3 | 76 | 7,0 | 2,3 | 78 | **Usuários de Fitness Moderado** |

**Sem nenhum rótulo**, o modelo ainda assim identifica grupos significativos, como Entusiastas de Estilo de Vida Ativo, Usuários de Fitness Moderado e Usuários Ocupados com Baixa Atividade.

Para dominar Aprendizado Supervisionado e Não Supervisionado, Regressão Linear e Regressão Logística, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Diferenças entre Aprendizado Supervisionado e Não Supervisionado

Vamos resumir as diferenças em formato de tabela.

| Aprendizado Supervisionado | Aprendizado Não Supervisionado |
| --- | --- |
| Dados rotulados | Dados não rotulados |
| Prevê o rótulo de saída. | Descobre padrões ocultos, agrupa dados semelhantes ou reduz a dimensionalidade dos dados. |
| Tipos: Classificação, Regressão | Tipos: Agrupamento (Clustering), Redução de Dimensionalidade |
| Exemplos: Detecção de spam, previsão de preços | Exemplos: Segmentação de clientes, detecção de anomalias |
| Algoritmos: [Regressão Linear, Regressão Logística](https://outcomeschool.com/blog/linear-regression-vs-logistic-regression), Árvores de Decisão, Random Forests | Algoritmos: K-Means Clustering, Clustering Hierárquico, Análise de Componentes Principais (PCA) |
| Use quando você conhece a variável-alvo, deseja fazer previsões e tem dados rotulados ou pode gerar rótulos. | Use quando você deseja explorar os dados, não possui rótulos disponíveis e precisa encontrar agrupamentos ou estruturas naturais. |

Tanto o aprendizado supervisionado quanto o não supervisionado são partes essenciais do machine learning. O aprendizado supervisionado ajuda você a prever, enquanto o aprendizado não supervisionado ajuda você a descobrir.

Temos um artigo detalhado sobre [como funcionam Árvores de Decisão e Random Forests](https://outcomeschool.com/blog/decision-trees-and-random-forests) que explica dois desses algoritmos supervisionados passo a passo.

**Mantenha-se atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Perguntas Frequentes

### O K-Means é aprendizado supervisionado ou não supervisionado?

O K-Means é aprendizado não supervisionado. Ele é um algoritmo de clustering que agrupa pontos de dados semelhantes sem nenhum rótulo. Por exemplo, ele pode agrupar usuários de um aplicativo fitness em segmentos como Entusiastas de Estilo de Vida Ativo, Usuários de Fitness Moderado e Usuários Ocupados com Baixa Atividade.

### Qual é a diferença entre classificação e regressão?

Ambas são tipos de aprendizado supervisionado. A classificação categoriza dados em classes predefinidas, como detecção de spam ou reconhecimento de imagens. Já a regressão prevê valores numéricos contínuos, como preços de imóveis, cotações de ações ou previsões de temperatura.

### A modelagem generativa é um tipo de aprendizado não supervisionado?

Sim. A modelagem generativa é um dos tipos de aprendizado não supervisionado, junto com clustering e redução de dimensionalidade. Ela aprende a estrutura dos dados para gerar amostras completamente novas, como fazem os Variational Autoencoders.

### Quando devemos escolher aprendizado não supervisionado em vez de supervisionado?

Devemos escolher o aprendizado não supervisionado quando queremos explorar os dados, os rótulos não estão disponíveis e precisamos encontrar agrupamentos ou estruturas naturais. Se conhecemos a variável-alvo, queremos fazer previsões e temos dados rotulados, o aprendizado supervisionado é a melhor escolha.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/supervised-vs-unsupervised-learning).
