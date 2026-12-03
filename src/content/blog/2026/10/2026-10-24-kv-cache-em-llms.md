---
title: "KV Cache em LLMs: o que é e como acelera a geração autorregressiva"
description: "O KV Cache armazena as Keys e Values dos tokens já processados por um LLM, evitando recálculos repetitivos e acelerando a geração de texto."
slug: kv-cache-em-llms
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/kv-cache-in-llms.webp
imageCaption: "Diagrama conceitual do KV Cache em LLMs mostrando o reaproveitamento de Keys e Values na geração token por token."
comments: true
---

KV Cache é uma memória dentro de um Large Language Model (LLM) que guarda o trabalho já realizado para as palavras anteriores, de modo que o modelo não precise repetir o mesmo cálculo para cada nova palavra que gera. Aqui, K significa Key (chave) e V significa Value (valor).

Neste artigo, vamos aprender sobre o **KV Cache**. Começaremos entendendo como os LLMs geram texto um token por vez, veremos o papel de Key, Value e Query dentro do modelo, analisaremos o problema da computação repetida por meio de um exemplo e, em seguida, percorreremos passo a passo como o KV Cache resolve esse problema armazenando e reutilizando resultados anteriores.

## Como os LLMs geram texto

Antes de entender o KV Cache, precisamos primeiro compreender como os LLMs geram texto.

Um LLM — Large Language Model — é um modelo treinado com uma quantidade massiva de dados textuais. Ele consegue compreender e gerar linguagem humana. Quando fornecemos uma frase a ele, ele prevê o que vem a seguir.

Os LLMs geram texto **um token por vez**. Um token é um pequeno pedaço de texto — pode ser uma palavra, parte de uma palavra ou até mesmo um único caractere. Para simplificar, vamos considerar cada palavra como um token.

Suponha que fornecemos ao modelo a seguinte entrada:

```text
"I love"
```

O modelo analisa **"I"** e **"love"** e prevê o próximo token: **"teaching"**.

Agora a sequência completa passa a ser:

```text
"I love teaching"
```

O modelo analisa **"I"**, **"love"** e **"teaching"** e prevê o próximo token: **"AI"**.

Agora a sequência completa passa a ser:

```text
"I love teaching AI"
```

Esse processo continua, um token por vez, até que o modelo [decida parar](/blog/stop-tokens-em-llms).

O ponto mais importante a notar aqui é: toda vez que o modelo prevê um novo token, ele precisa olhar para **todos os tokens anteriores** para decidir o que vem a seguir.

Essa geração token por token acontece em duas fases, *prefill* e *decode*, e o KV Cache é a ponte entre elas. Temos um artigo detalhado sobre [Prefill vs Decode](/blog/prefill-vs-decode-inferencia-llms) que explica esse processo passo a passo.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para papéis como:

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School prepara você para essa jornada.

## O que acontece dentro do modelo

Agora vamos entender o que acontece dentro do modelo quando ele gera cada token.

O modelo possui um componente chamado **camada de atenção (attention layer)**, que é o coração da [arquitetura Transformer](/blog/arquitetura-transformer-como-funciona). O trabalho da camada de atenção é ajudar o modelo a descobrir quais tokens anteriores são importantes para prever o próximo token. Nem todos os tokens anteriores são igualmente úteis; alguns importam mais do que outros.

Dentro da camada de atenção, cada token é convertido em três elementos. Vamos entender cada um deles com uma analogia simples.

Imagine uma sala de aula onde um novo aluno entra e quer descobrir quem pode ajudá-lo com um assunto específico:

- **Query (Q)**: A pergunta do novo aluno — "Quem aqui sabe sobre este assunto?". Cada token que está sendo previsto recebe uma Query. Ela representa o que o token está procurando.
- **Key (K)**: O crachá que cada aluno já presente usa indicando o que ele sabe — "Eu sei sobre matemática" ou "Eu sei sobre ciências". Cada token anterior recebe uma Key. Ela descreve qual informação aquele token contém.
- **Value (V)**: As anotações reais que cada aluno tem. Depois que o novo aluno encontra a pessoa certa usando o crachá (Key), as anotações (Value) são o que ele realmente utiliza. Cada token anterior recebe um Value. Ele carrega a informação propriamente dita.

Assim, o token atual usa sua **Query** para comparar com as **Keys** de todos os tokens anteriores. Essa comparação produz **pontuações de atenção (attention scores)** — números que dizem ao modelo quanto foco dar a cada token anterior. Uma pontuação mais alta significa que aquele token é mais relevante; uma pontuação mais baixa significa que ele é menos relevante. O modelo então usa essas pontuações para coletar os **Values** dos tokens relevantes. Se você quiser se aprofundar em como Q, K e V são calculados, temos um artigo detalhado sobre [a matemática por trás da atenção: Q, K, V](https://outcomeschool.com/blog/math-behind-attention-qkv).

É assim que a camada de atenção funciona.

Agora, vamos ver o problema.

Para aprender em profundidade a camada de atenção, os detalhes internos de Q/K/V e a arquitetura Transformer, conheça o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O problema: computação repetida

Toda vez que o modelo prevê o próximo token, ele calcula Key, Value e Query para **todos os tokens da sequência** — não apenas para o token novo.

Vamos ver o que acontece passo a passo com o nosso exemplo:

**Passo 1:** A entrada é **"I love"**

O modelo calcula Key, Value e Query para:

- "I"
- "love"

Ele usa esses valores para prever o próximo token: **"teaching"**.

**Passo 2:** A entrada é **"I love teaching"**

O modelo calcula Key, Value e Query para:

- "I" (já calculado no Passo 1, mas calculado novamente)
- "love" (já calculado no Passo 1, mas calculado novamente)
- "teaching" (novo)

Ele usa esses valores para prever o próximo token: **"AI"**.

**Passo 3:** A entrada é **"I love teaching AI"**

O modelo calcula Key, Value e Query para:

- "I" (já calculado no Passo 1 e no Passo 2, mas calculado novamente)
- "love" (já calculado no Passo 1 e no Passo 2, mas calculado novamente)
- "teaching" (já calculado no Passo 2, mas calculado novamente)
- "AI" (novo)

Consegue perceber o problema?

A Key e o Value de **"I"** foram calculados no Passo 1. Mesmo assim, o modelo os calcula novamente no Passo 2 e mais uma vez no Passo 3. O mesmo acontece com **"love"** e **"teaching"**.

**O modelo está repetindo o mesmo trabalho para tokens que já viu.** Isso é desperdício de computação.

À medida que a sequência fica mais longa, esse problema piora. Se o modelo já gerou 100 tokens, no passo seguinte ele recalcularia a Key e o Value de todos os 100 tokens anteriores apenas para prever um único token novo. Isso torna a geração de texto muito lenta.

## O que é KV Cache?

**KV Cache é uma memória onde salvamos a Key e o Value de cada token que já foi processado, para que o modelo não precise calculá-los novamente.**

É aí que o KV Cache entra em cena para resolver o problema. A ideia por trás do **KV Cache** é simples: **calcule a Key e o Value de cada token uma única vez, armazene-os e reutilize-os em todos os passos futuros**.

Pense nisso como fazer anotações. Imagine que você está em uma reunião. Toda vez que alguém novo fala, em vez de pedir para todos os participantes anteriores repetirem o que já disseram, você simplesmente lê suas anotações e só presta atenção em quem está falando agora. As anotações são o seu cache.

Vamos ver como o mesmo exemplo funciona com o KV Cache:

**Passo 1:** A entrada é **"I love"**

O modelo calcula Key, Value e Query para:

- "I"
- "love"

Ele salva a Key e o Value de **"I"** e **"love"** no **KV Cache**.

Ele usa esses valores para prever o próximo token: **"teaching"**.

**O KV Cache agora contém:** Key e Value de "I", "love"

**Passo 2:** A entrada é apenas **"teaching"** (somente o novo token)

O modelo recupera a Key e o Value de **"I"** e **"love"** diretamente do KV Cache. **Nenhum recálculo é necessário.**

Ele calcula Key, Value e Query apenas para o novo token: **"teaching"**.

Ele salva a Key e o Value de **"teaching"** no KV Cache.

Ele usa todos esses valores juntos para prever o próximo token: **"AI"**.

**O KV Cache agora contém:** Key e Value de "I", "love", "teaching"

**Passo 3:** A entrada é apenas **"AI"** (somente o novo token)

O modelo recupera a Key e o Value de **"I"**, **"love"** e **"teaching"** do KV Cache. **Nenhum recálculo é necessário.**

Ele calcula Key, Value e Query apenas para o novo token: **"AI"**.

Ele salva a Key e o Value de **"AI"** no KV Cache.

**O KV Cache agora contém:** Key e Value de "I", "love", "teaching", "AI"

Assim, em vez de recalcular a Key e o Value de todos os tokens a cada passo, o modelo calcula apenas para o **novo token** e reutiliza os valores em cache de todos os tokens anteriores.

É assim que o **KV Cache** evita computação repetida.

Essa mesma ideia pode ir um passo além ao reutilizar as Keys e Values em cache entre várias requisições que compartilham o mesmo texto inicial. Temos um artigo detalhado sobre [Prompt Caching](/blog/prompt-caching-como-funciona) que explica como isso funciona.

**Mantenha-se atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Por que apenas Key e Value são armazenados em cache, e não a Query

Você naturalmente pode se perguntar: por que armazenamos em cache apenas a Key e o Value, e não a Query?

A Query só é necessária para o **token atual** — aquele que está sendo gerado naquele exato momento. O token atual usa sua Query para comparar com as Keys de todos os tokens anteriores e descobrir quais são relevantes. Assim que a previsão termina, aquela Query não é mais necessária.

Já a Key e o Value de cada token passado são necessários em **todos os passos futuros**, porque todo novo token precisa consultar todos os tokens anteriores para fazer sua previsão.

Portanto, precisamos armazenar apenas as Keys e os Values. É por isso que o mecanismo se chama **KV Cache** — ele faz cache das **K**eys e dos **V**alues.

## Quanto mais rápido isso fica

Vamos comparar as duas abordagens lado a lado:

**Sem KV Cache:**

```text
Passo 1: Calcula K, V, Q para 2 tokens
Passo 2: Calcula K, V, Q para 3 tokens  (2 recalculados)
Passo 3: Calcula K, V, Q para 4 tokens  (3 recalculados)
Passo 4: Calcula K, V, Q para 5 tokens  (4 recalculados)
...
Passo N: Calcula K, V, Q para (N+1) tokens  (N recalculados)
```

A quantidade de computação continua crescendo a cada passo.

**Com KV Cache:**

```text
Passo 1: Calcula K, V, Q para 2 tokens → Salva K, V de 2 tokens no cache
Passo 2: Calcula K, V, Q para 1 token  → Reutiliza K, V de 2 tokens do cache
Passo 3: Calcula K, V, Q para 1 token  → Reutiliza K, V de 3 tokens do cache
Passo 4: Calcula K, V, Q para 1 token  → Reutiliza K, V de 4 tokens do cache
...
Passo N: Calcula K, V, Q para 1 token  → Reutiliza K, V de N tokens do cache
```

Após o primeiro passo, o modelo faz o cálculo apenas para **um novo token** por passo, em vez de recalcular a sequência inteira.

Para colocar isso em perspectiva: se o modelo estiver gerando uma sequência de 100 tokens, sem KV Cache o número total de cálculos de Key e Value ao longo de todos os passos seria 2 + 3 + 4 + ... + 100 = **5.049 cálculos**. Com KV Cache, seria 2 + 1 + 1 + ... + 1 = **101 cálculos**. Isso representa aproximadamente **50 vezes menos computação**. Quanto mais longa a sequência, maior a economia.

É isso que torna o KV Cache tão eficaz para acelerar a geração de texto.

## O trade-off: velocidade vs memória

O KV Cache torna a geração mais rápida, mas traz um trade-off: ele consome memória extra para armazenar todas as informações de Key e Value de cada token gerado até o momento.

À medida que a sequência cresce, o cache também fica maior. Para sequências muito longas com milhares de tokens, o cache pode consumir [uma quantidade significativa de memória](/blog/memoria-de-gpu-em-llms-vram).

Para um chat que nunca termina, uma solução comum é manter apenas uma janela recente de tokens somada aos primeiros [attention sinks](https://outcomeschool.com/blog/how-do-attention-sinks-work), mantendo o cache em um tamanho fixo. Essa é uma entre várias técnicas de [KV Cache Compression](https://outcomeschool.com/blog/kv-cache-compression) que reduzem essa memória, sendo que outras conseguem fazer isso sem descartar um único token.

Portanto, o KV Cache é um trade-off: **usamos mais memória para economizar tempo de computação**. Para a maioria dos casos de uso, esse trade-off vale muito a pena, pois o ganho de velocidade é expressivo.

Ao servir um LLM para muitos usuários ao mesmo tempo, gerenciar essa memória do KV Cache de forma eficiente torna-se crítico. Temos um artigo detalhado sobre [vLLM](/blog/como-funciona-vllm) que explica como um sistema de serving lida com isso de ponta a ponta.

Agora você entendeu como funciona o KV Cache em LLMs.

No próximo artigo, vamos aprender sobre **[PagedAttention](/blog/paged-attention-em-llms)**, a técnica que resolve o problema de desperdício de memória do KV Cache.

## Perguntas Frequentes

### O modelo ainda calcula alguma coisa para o novo token quando o KV Cache está ativo?

Sim. Com o KV Cache, o modelo ainda calcula a Key, o Value e a Query para o novo token. Ele apenas pula o retrabalho dos tokens anteriores, cujas Keys e Values são lidas diretamente do cache. Em seguida, ele salva a Key e o Value do novo token no cache para os passos futuros.

### O KV Cache pode ser reutilizado entre requisições diferentes?

Sim. A mesma ideia pode ir um passo além ao reutilizar as Keys e Values em cache entre diversas requisições que compartilham o mesmo texto inicial. Isso se chama Prompt Caching e parte do mesmo princípio do KV Cache de calcular uma vez e reutilizar.

### Como evitar que o KV Cache cresça indefinidamente em um chat longo?

Uma solução comum é manter apenas uma janela recente de tokens somada aos primeiros attention sinks. Dessa forma, o cache permanece com um tamanho fixo. Essa é uma entre várias técnicas de KV Cache Compression, e existem outras que reduzem o uso de memória sem descartar nenhum token.

### O KV Cache resolve o problema de memória dos LLMs?

Não. O KV Cache economiza tempo de computação, mas consome memória adicional, e esse cache cresce conforme a sequência fica mais longa. Ao servir um LLM para muitos usuários simultaneamente, gerenciar essa memória torna-se essencial. O PagedAttention é a técnica que resolve o problema de desperdício de memória do KV Cache.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/kv-cache-in-llms).
