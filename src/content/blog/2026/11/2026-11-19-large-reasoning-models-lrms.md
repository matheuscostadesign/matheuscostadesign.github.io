---
title: "Large Reasoning Models (LRMs): o que são modelos de raciocínio e diferenças para LLMs"
description: "Um Large Reasoning Model (LRM) é um LLM que pensa passo a passo antes de responder, gerando uma longa cadeia de raciocínio para resolver problemas complexos."
slug: large-reasoning-models-lrms
author: Matheus Costa
categories: "Modelos de IA"
image: /assets/images/posts/2026/12/fde/large-reasoning-models.webp
imageCaption: "Comparação conceitual entre Large Reasoning Models (LRMs) e LLMs tradicionais no raciocínio passo a passo"
comments: true
---

Um **Large Reasoning Model (LRM)** é um grande modelo de linguagem que não salta direto para a resposta. Ele primeiro produz uma longa cadeia de etapas intermediárias de raciocínio e, só depois, fornece a resposta final.

Neste artigo, vamos aprender o que são Large Reasoning Models (LRMs), como eles se diferenciam dos Large Language Models tradicionais, como pensam antes de responder, como são treinados e quando devemos utilizá-los.

Vamos abordar os seguintes tópicos:

- A Visão Geral
- O que é um Large Reasoning Model (LRM)?
- LLM vs LRM
- Como um LRM realmente pensa?
- Computação em tempo de teste (test-time compute): pensar por mais tempo os torna mais inteligentes
- Como os LRMs são treinados?
- Entrada e Saída: fase de treinamento vs fase de predição
- Quando usar um LRM e quando usar um LLM tradicional
- LRMs populares que devemos conhecer
- Erros comuns ao usar LRMs
- Resumo Rápido

## A Visão Geral

Antes de avançarmos, uma explicação rápida sobre **tokens**. Um token é um pequeno pedaço de texto, aproximadamente uma palavra ou parte de uma palavra. O modelo lê e escreve texto um token por vez. Quando dizemos "próximo token", estamos nos referindo ao próximo pequeno pedaço de texto que o modelo produz.

Um [Large Language Model](/blog/como-funciona-llm-large-language-model) padrão responde assim que perguntamos. Ele prevê o próximo token, um após o outro, e recebemos a resposta.

Um Large Reasoning Model faz algo diferente. Antes de dar a resposta final, ele primeiro pensa. Ele escreve um longo rascunho interno de etapas, revisa o próprio raciocínio, às vezes muda de ideia e, somente então, responde.

Em palavras simples:

**Large Reasoning Model = Um Large Language Model treinado para pensar primeiro e responder depois.**

## O que é um Large Reasoning Model (LRM)?

Vamos decompor o nome:

**LRM = Large + Reasoning + Model**

- **Large (Grande)** — possui bilhões de parâmetros, frequentemente na faixa de `7B` a `700B+`, assim como um Large Language Model comum.
- **Reasoning (Raciocínio)** — não salta direto para a resposta. Primeiro produz uma longa cadeia de etapas intermediárias.
- **Model (Modelo)** — continua sendo uma rede neural que prevê o próximo token.

Portanto, um Large Reasoning Model é um Large Language Model que foi especialmente treinado para gastar tokens extras pensando antes de entregar a resposta final.

Esses modelos também são chamados de **modelos de raciocínio** (*reasoning models*) ou **modelos pensantes** (*thinking models*). Todos esses termos significam a mesma coisa.

Exemplos que você já deve ter ouvido falar: `GPT-5.5 Thinking` da OpenAI, DeepSeek `R1`, Qwen3, Gemini 3 do Google com `Deep Think`, o modo `extended thinking` no Claude da Anthropic e o Grok 4.1 da xAI com modo `Think`.

## LLM vs LRM

A melhor maneira de entender os LRMs é compará-los com um LLM comum.

Vamos supor que fazemos aos dois um pequeno problema de matemática. Reutilizaremos esse mesmo problema ao longo de todo o artigo para manter as comparações claras.

> Uma loja vende canetas a `2` por `5` rupias e cadernos a `3` por `12` rupias. Compramos `6` canetas e `9` cadernos. Quanto pagamos no total?

Um LLM comum pode responder em `1` segundo, gerar apenas alguns tokens como "`51` rupias" e, às vezes, errar a resposta porque tenta acertar de primeira.

Um Large Reasoning Model segue um caminho diferente. Ele primeiro pensa — calculando o custo unitário, multiplicando, somando e verificando o total — e somente depois escreve a resposta final. Para um problema pequeno como esse, o rastro de raciocínio pode usar algumas centenas de tokens. Para problemas mais difíceis, pode se estender por milhares ou dezenas de milhares de tokens.

Os tokens de raciocínio geralmente ficam ocultos para o usuário final. Nós vemos apenas a resposta final. Mas o modelo pagou o custo de pensar, e é por isso que a resposta é mais precisa.

Uma visualização rápida do que cada um está fazendo:

```text
LLM:   [pergunta] ---> [resposta curta]            (rápido, às vezes errado)

LRM:   [pergunta] ---> [longo rastro de raciocínio]
                          ---> [resposta curta]    (lento, acerta com mais frequência)
```

Aqui, podemos ver que o LRM adiciona uma etapa de pensamento no meio, que o LLM ignora completamente.

Vamos organizar em tabela as diferenças entre LLM e LRM para facilitar o entendimento e ajudar você a decidir qual usar de acordo com o seu caso de uso.

| Aspecto | LLM Padrão | Large Reasoning Model (LRM) |
| --- | --- | --- |
| Estilo de resposta | Direto, em uma única tentativa | Pensa primeiro, responde depois |
| Tokens utilizados | Poucos (`100` a `500`) | Muitos (`5.000` a `50.000`) |
| Latência | `1` a `3` segundos | `10` a `120` segundos |
| Custo por consulta | Baixo | `10x` a `30x` mais alto |
| Ponto forte | Chat simples, resumos, rascunhos | Matemática, código, lógica, planejamento |
| Ponto fraco | Problemas difíceis com várias etapas | Lento e caro para tarefas fáceis |

Ambos são úteis, apenas para trabalhos diferentes.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalha hoje, com dedicação você pode migrar para essas funções:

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Como um LRM realmente pensa?

Isso foi tudo sobre a diferença entre LLMs e LRMs. Agora, vamos entender o que realmente acontece dentro de um LRM quando ele pensa.

O pensamento dentro de um LRM é apenas mais texto. Não existe nenhum componente mágico novo. O modelo escreve seu processo de pensamento em forma de tokens, da mesma maneira que escreve quaisquer outros tokens.

Esse longo bloco de texto interno costuma ser chamado de **reasoning trace** (rastro de raciocínio) ou **thinking trace** (rastro de pensamento). Para a nossa pergunta das canetas e cadernos acima, ele se parece com algo assim:

```text
<think>
Canetas: 2 canetas custam 5 rupias, então 1 caneta custa 2,5 rupias.
6 canetas custam 6 * 2,5 = 15 rupias.

Cadernos: 3 cadernos custam 12 rupias, então 1 caderno custa 4 rupias.
9 cadernos custam 9 * 4 = 36 rupias.

Total = 15 + 36 = 51 rupias.

Deixe-me verificar. 6 canetas significam 3 pacotes de 2 canetas, cada pacote a 5 rupias, então 3 * 5 = 15. Correto.
9 cadernos significam 3 pacotes de 3 cadernos, cada pacote a 12 rupias, então 3 * 12 = 36. Correto.
Total 15 + 36 = 51. Correto.
</think>

Pagamos 51 rupias no total.
```

Aqui, podemos observar três coisas acontecendo:

- O modelo divide o problema em etapas menores.
- Ele testa uma abordagem, calcula valores intermediários e os anota.
- Ele verifica a própria resposta no final antes de entregar a resposta definitiva.

Esse é o mesmo padrão que um estudante cuidadoso segue em uma folha de rascunho durante uma prova. A folha de rascunho é o rastro de raciocínio. A resposta final é o que o estudante escreve na folha de respostas.

Um diagrama de fluxo simples:

```text
   Pergunta do usuário
           |
           v
   +-----------------------+
   |    LRM pensando       |    <-- longo rascunho interno
   | (rastro de raciocínio)|        (geralmente oculto ao usuário)
   +-----------------------+
           |
           v
    Resposta final curta
```

O rastro de raciocínio fica oculto em muitos produtos (como no `GPT-5.5 Thinking`, onde vemos apenas um resumo curto) e visível em outros (como no DeepSeek `R1`).

A Outcome School oferece um programa completo sobre Reasoning Models, LLM Internals e Chain of Thought (CoT) Prompting — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning).

## Computação em tempo de teste (test-time compute): pensar por mais tempo os torna mais inteligentes

Aqui entra uma das ideias mais importantes por trás dos LRMs.

Em um LLM normal, tornamos o modelo mais inteligente [treinando um modelo maior com mais dados](/blog/evolucao-arquitetura-llm). Isso é **computação em tempo de treinamento (train-time compute)**. Pagamos uma vez durante o treinamento e, depois disso, cada resposta é rápida.

Os LRMs adicionam um segundo controle, chamado **computação em tempo de teste (test-time compute)**. Isso significa que o modelo se torna mais inteligente no momento de responder, pensando por mais tempo.

Vamos colocar isso em perspectiva com os números reais publicados pela OpenAI na competição de matemática AIME 2024 (uma prova difícil de ensino médio):

- **GPT-4o** (um LLM comum, sem raciocínio estendido): cerca de `12%` de acertos.
- **o1** (um LRM com uma tentativa completa de raciocínio): cerca de `74%` de acertos.
- **o1** com [voto majoritário](/blog/self-consistency-prompting-llms) em `64` tentativas paralelas: cerca de `83%` de acertos.
- **o1** com reclassificação (re-ranking) em `1.000` tentativas: cerca de `93%` de acertos.

A primeira linha mostra um LLM comum como referência de base. As três linhas seguintes são o mesmo modelo `o1` — o que muda de uma linha para outra é puramente quanta computação em tempo de teste permitimos que ele gaste na hora de responder. É por isso que dizemos que os LRMs escalam com **test-time compute**.

Na nossa analogia do estudante, isso equivale a dar ao mesmo aluno mais folhas de rascunho durante uma prova. Mesmo aluno, mesmo cérebro, mas um rascunho mais longo frequentemente leva a uma resposta final melhor.

Também podemos gastar computação extra na hora de responder pelo lado de fora, fazendo um LLM comum testar vários caminhos de raciocínio, julgá-los e manter apenas os bons. Temos um artigo detalhado sobre [Tree of Thoughts](/blog/tree-of-thoughts-tot-llms) que explica isso de ponta a ponta.

Mas existe um porém. Pensar mais não é de graça. Mais tokens significam mais tempo e mais custo. Dobrar os tokens de pensamento praticamente dobra o custo de saída (output) daquela consulta, e o custo de saída normalmente representa a maior parte da fatura de um LRM.

Esse trade-off — **menos velocidade, mais precisão** — é a razão central pela qual os LRMs existem como uma classe separada de modelos.

A rapidez com que esses tokens de raciocínio realmente saem é uma questão de hardware, e temos um artigo detalhado sobre [como funciona uma LPU](/blog/como-funciona-lpu-inferencia) que explica um chip construído exatamente para acelerar essa etapa.

**Nota:** Muitas APIs de LRM nos permitem controlar o quanto o modelo tem permissão para pensar. Por exemplo, podemos definir um orçamento de pensamento (*thinking budget*) de `1.024`, `8.192` ou `32.768` tokens. Um orçamento pequeno gera uma resposta rápida e barata. Um orçamento grande gera uma resposta lenta, porém mais precisa. Podemos ajustar esse controle de acordo com nosso caso de uso. APIs mais recentes estão evoluindo para o **pensamento adaptativo (adaptive thinking)**, em que o próprio modelo decide o quanto pensar com base na complexidade da consulta, em vez de definirmos um orçamento fixo.

## Como os LRMs são treinados?

Agora que entendemos como um LRM pensa na hora de responder, vamos entender como ele aprende a pensar em primeiro lugar.

Um LLM comum é treinado em duas etapas principais: [pré-treinamento](/blog/pre-treinamento-llm-como-funciona) em uma quantidade enorme de texto da internet e [instruction tuning](/blog/instruction-tuning-em-llms) para aprender a seguir nossos prompts.

Os LRMs adicionam mais uma etapa por cima: **[aprendizado por reforço](/blog/aprendizado-por-reforco-reinforcement-learning) em tarefas de raciocínio**.

A ideia é simples:

- Entregue ao modelo um problema difícil com uma resposta correta conhecida.
- Deixe-o gerar muitos rastros longos de raciocínio em paralelo (um grupo de `16`, `32` ou `64` rastros para o mesmo problema).
- Verifique quais rastros levam à resposta final correta. Problemas de matemática têm uma resposta exata clara, então essa verificação é fácil e automática.
- Pontue cada rastro em relação ao restante do grupo. Os rastros que tiveram desempenho acima da média do grupo são reforçados. Os que tiveram desempenho abaixo são penalizados.
- Atualize o modelo para que ele tenha maior probabilidade de seguir os bons padrões de raciocínio na próxima vez.

**Nota:** Essa pontuação relativa ao grupo é o coração do **[GRPO (Group Relative Policy Optimization)](https://outcomeschool.com/blog/group-relative-policy-optimization-grpo)**, o algoritmo usado para treinar o DeepSeek `R1`. O truque de "comparar com o grupo, e não com um alvo absoluto" é o que torna o [RLVR](https://outcomeschool.com/blog/reinforcement-learning-with-verifiable-rewards-rlvr) estável nessa escala.

Isso é chamado de **Reinforcement Learning with Verifiable Rewards (RLVR)** — Aprendizado por Reforço com Recompensas Verificáveis. A palavra **verificável** é importante. Significa que a recompensa vem de um verificador automático simples, e não de uma opinião humana como acontece no [Deep RL from Human Preferences](https://outcomeschool.com/blog/decoding-deep-rl-from-human-preferences). O verificador pode ser:

- Matemática: o número final corresponde à resposta correta?
- Código: o código gerado passa em todos os testes unitários?
- Lógica: a resposta corresponde à solução conhecida do quebra-cabeça?

Como a recompensa é automática, podemos executar esse ciclo de treinamento milhões de vezes sem nenhum humano no meio. Na nossa analogia do estudante, estamos ensinando ao aluno quais tipos de padrões na folha de rascunho levam à resposta final certa. Deixamos que ele tente várias vezes, pontuamos cada tentativa e recompensamos as vencedoras. Com o tempo, o modelo aprende hábitos úteis como:

- Quebrar o problema em partes antes de resolver.
- Testar uma etapa, conferir a unidade e só então continuar.
- Identificar um erro, voltar atrás e tentar uma abordagem diferente.

É exatamente isso que vemos nos longos rastros de raciocínio.

Para aprender Aprendizado por Reforço, RLHF e o treinamento por trás dos Modelos de Raciocínio, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Entrada e Saída: fase de treinamento vs fase de predição

Agora, vamos juntar tudo analisando exemplos exatos do que entra no modelo e do que sai dele, tanto na fase de treinamento quanto na fase de predição, para LLM e para LRM.

### Fase de treinamento: LLM Padrão

No treinamento de um LLM, o modelo recebe um trecho de texto com o próximo token oculto. Ele precisa prever esse token.

**Entrada para o modelo:**

```text
A capital da França é
```

**Saída do modelo (o próximo token previsto):**

```text
Paris
```

O próximo token real nos dados também é "Paris". O modelo acertou, portanto a perda (*loss*) é pequena. Se o modelo tivesse previsto "Londres", a perda seria grande e os pesos seriam ajustados para corrigir isso.

### Fase de treinamento: Large Reasoning Model

No treinamento de um LRM, o modelo recebe um problema difícil com uma resposta correta conhecida. Ele gera várias tentativas completas para resolvê-lo.

**Entrada para o modelo:**

```text
Uma loja vende canetas a 2 por 5 rupias e cadernos a 3 por 12 rupias.
Compramos 6 canetas e 9 cadernos. Quanto pagamos no total?
```

**Saída do modelo (um dos `16` rastros tentados):**

```text
<think>
Canetas: 2 canetas custam 5 rupias, então 1 caneta custa 2,5 rupias.
6 canetas custam 6 * 2,5 = 15 rupias.

Cadernos: 3 cadernos custam 12 rupias, então 1 caderno custa 4 rupias.
9 cadernos custam 9 * 4 = 36 rupias.

Total = 15 + 36 = 51 rupias.

Deixe-me verificar. 6 canetas significam 3 pacotes de 2 canetas, cada pacote a 5 rupias, então 3 * 5 = 15. Correto.
9 cadernos significam 3 pacotes de 3 cadernos, cada pacote a 12 rupias, então 3 * 12 = 36. Correto.
Total 15 + 36 = 51. Correto.
</think>

Pagamos 51 rupias no total.
```

Durante o treinamento, pede-se ao modelo que produza muitas tentativas desse tipo para o mesmo problema — por exemplo, `16` rastros em paralelo. Um verificador simples compara a resposta final de cada rastro com a resposta correta conhecida "51 rupias". Talvez `6` rastros tenham chegado a `51`, e `10` tenham errado, chegando a valores como `48` ou `54`. Os `6` bons pontuam acima da média do grupo e são reforçados. Os `10` errados pontuam abaixo da média do grupo e são penalizados. O modelo é então atualizado para produzir mais rastros do tipo que gerou recompensa.

### Fase de predição: LLM Padrão

O modelo já está treinado. Enviamos um prompt e ele produz uma resposta.

**Entrada para o modelo:**

```text
Escreva um haicai sobre chuva.
```

**Saída do modelo:**

```text
Gotas nas folhas,
O céu cinza chora à terra,
A primavera parte.
```

O modelo vai direto do prompt para a resposta. Não há etapa interna de pensamento. O usuário vê toda a saída.

### Fase de predição: Large Reasoning Model

O modelo já está treinado. Enviamos um prompt, ele produz um rastro de pensamento e depois a resposta final.

**Entrada para o modelo:**

```text
Uma loja vende canetas a 2 por 5 rupias e cadernos a 3 por 12 rupias.
Compramos 6 canetas e 9 cadernos. Quanto pagamos no total?
```

**Saída do modelo:**

```text
<think>
Canetas: 2 canetas custam 5 rupias, então 1 caneta custa 2,5 rupias.
6 canetas custam 6 * 2,5 = 15 rupias.

Cadernos: 3 cadernos custam 12 rupias, então 1 caderno custa 4 rupias.
9 cadernos custam 9 * 4 = 36 rupias.

Total = 15 + 36 = 51 rupias.

Deixe-me verificar. 6 canetas significam 3 pacotes de 2 canetas, cada pacote a 5 rupias, então 3 * 5 = 15. Correto.
9 cadernos significam 3 pacotes de 3 cadernos, cada pacote a 12 rupias, então 3 * 12 = 36. Correto.
Total 15 + 36 = 51. Correto.
</think>

Pagamos 51 rupias no total.
```

O texto dentro de `<think>...</think>` é o longo rastro de raciocínio. A linha depois dele é a resposta final. Em muitos produtos, o usuário vê apenas "Pagamos 51 rupias no total." — o rastro fica oculto.

Note que este é o mesmo problema que usamos no exemplo de treinamento acima. Durante o treinamento, esse foi um dos `16` rastros tentados que foram pontuados contra a resposta conhecida "51". Durante a predição, o modelo agora produz o mesmo tipo de rastro porque foi exatamente isso que o treinamento o recompensou para fazer.

### Recapitulação rápida dos quatro casos

No treinamento de LLM, a entrada é um trecho de texto e a saída é o próximo token. A perda mede quão próximo o token previsto está do próximo token real. No treinamento de LRM, a entrada é um problema difícil com resposta conhecida e a saída é um rastro completo de raciocínio terminando em uma resposta final. A recompensa verifica se a resposta final está correta.

Na predição de LLM, a entrada é um prompt do usuário e a saída é uma resposta direta. Na predição de LRM, a entrada é um prompt do usuário e a saída é um longo rastro interno de pensamento seguido por uma resposta final curta.

**Fique atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Quando usar um LRM e quando usar um LLM tradicional

Agora que vimos exatamente o que entra e o que sai de ambos os modelos, chegamos à pergunta mais prática para qualquer Engenheiro de IA: quando usar um LRM e quando usar um LLM comum.

Usamos um **LLM comum** quando:

- A tarefa é curta e direta.
- Queremos uma resposta rápida de chat, um resumo simples ou um rascunho de e-mail.
- A latência importa mais do que a precisão perfeita.
- O custo por consulta precisa ser baixo porque estamos fazendo milhões de chamadas.

Usamos um **LRM** quando:

- A tarefa exige várias etapas de reflexão cuidadosa.
- Uma resposta errada sai caro. Exemplos: matemática complexa, problemas difíceis de programação, questões científicas, planejamento em múltiplas etapas, análise profunda de dados e depuração de lógicas complicadas.
- Podemos esperar `30` segundos ou mais.
- Podemos arcar com o custo mais alto de tokens.

E quando a resposta não é texto, mas sim uma decisão — como qual categoria, qual equipe ou se algo é seguro ou não — existe uma terceira opção construída exatamente para isso. A Outcome School tem um artigo detalhado sobre [Jev and System One Models](https://outcomeschool.com/blog/jev-and-system-one-models-explained) que explica como esse tipo de modelo retorna uma decisão tipada com probabilidade calibrada em uma fração de segundo.

## LRMs populares que devemos conhecer

Agora, vamos conhecer os LRMs populares que vale a pena acompanhar:

- **OpenAI GPT-5.5 Thinking** — o principal modelo de raciocínio atual da OpenAI. O rastro de raciocínio bruto fica oculto e vemos apenas um breve resumo junto com a resposta final.
- **DeepSeek `R1` e `R1-Zero`** — pesos abertos (*open weights*), exibe o rastro completo de raciocínio e utiliza RLVR como etapa central de treinamento. O `R1-Zero` é a demonstração mais pura de RLVR, treinado apenas com recompensas baseadas em regras sobre o modelo base, sem **SFT (Supervised Fine-Tuning, isto é, treinamento com exemplos escritos por humanos)** no meio. A linha mais recente da DeepSeek ([V3.1 e V4](https://outcomeschool.com/blog/decoding-deepseek-v4)) reúne os modos com raciocínio e sem raciocínio em um único modelo.
- **Qwen3** — pesos abertos da Alibaba. Um modelo unificado que suporta tanto um modo de pensamento (*thinking mode*) quanto um modo sem pensamento (*non-thinking mode*), com um controle explícito de orçamento de pensamento.
- **Google Gemini 3 com Deep Think** — o modo de raciocínio do Google dentro da família Gemini. Ele pode gastar dezenas de segundos, e às vezes minutos, de computação em tempo de teste em um problema realmente difícil.
- **Anthropic Claude Opus 4.7 com extended thinking** — o modo de raciocínio da Anthropic, disponível como recurso de primeira classe em toda a família Claude 4.7.
- **xAI Grok 4.1 com modo Think** — o modelo de raciocínio da xAI. Ele combina a etapa de pensamento com o DeepSearch no X e na web.

Todos eles compartilham a mesma ideia central: pensar primeiro, responder depois. As diferenças estão no tamanho do modelo, nos dados de treinamento e no fato de o rastro de raciocínio ser exibido ou ocultado para nós.

## Erros comuns ao usar LRMs

Agora, vamos observar alguns erros comuns que devemos evitar.

**Erro 1: Usar um LRM para tudo.**

Se usarmos um LRM para um simples "traduza esta frase" ou "resuma este parágrafo", estaremos pagando de `10x` a `30x` mais e esperando `30` segundos por uma tarefa que um LLM normal concluiria em `1` segundo. Devemos rotear apenas as tarefas difíceis para o LRM.

**Erro 2: Ignorar o custo dos tokens de raciocínio.**

Mesmo que o rastro de raciocínio esteja oculto, ainda pagamos por ele. Uma consulta que retorna `200` tokens visíveis pode ter usado `15.000` tokens de raciocínio nos bastidores. Devemos sempre verificar o modelo de cobrança.

**Erro 3: Adicionar "pense passo a passo" no prompt de um LRM.**

O modelo já é treinado para pensar passo a passo. Adicionar instruções extras de "pense com cuidado" geralmente não ajuda e, às vezes, confunde o modelo. Mantenha o prompt limpo e apenas apresente o problema.

**Erro 4: Não definir um orçamento de pensamento (thinking budget) em tráfego de produção.**

Se deixarmos um LRM pensar pelo tempo que quiser, um único prompt difícil pode consumir dezenas de milhares de tokens de raciocínio. O custo por consulta oscila drasticamente, e uma entrada ruim pode dominar a fatura do dia. Em tráfego de produção, devemos definir um orçamento de pensamento — por exemplo, `8.192` tokens para a maioria dos fluxos e `32.768` apenas para os realmente difíceis. O pensamento adaptativo ajuda, mas um limite superior rígido é o padrão mais seguro.

**Erro 5: Tratar o rastro de raciocínio como a resposta final.**

O rastro de raciocínio é um rascunho. Ele pode conter etapas intermediárias erradas, valores provisórios e correções. Devemos exibir apenas a resposta final ao usuário final, nunca o rastro bruto.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **LRM** significa **Large Reasoning Model**. É um Large Language Model treinado para pensar primeiro e responder depois.
- **Rastro de raciocínio (reasoning trace)** é o longo rascunho interno de tokens que o modelo produz antes da resposta final.
- **Computação em tempo de teste (test-time compute)** é a ideia de que podemos tornar um modelo mais inteligente permitindo que ele pense por mais tempo no momento de responder.
- **RLVR** (*Reinforcement Learning with Verifiable Rewards*) é a técnica de treinamento que ensina o modelo a escrever bons rastros de raciocínio usando verificadores automáticos, como respostas matemáticas e testes unitários.
- **LRMs são ideais para problemas difíceis e com múltiplas etapas.** Para tarefas simples, um LLM tradicional é mais rápido e mais barato.
- **LRMs populares**: `GPT-5.5 Thinking`, DeepSeek `R1`, Qwen3, Gemini 3 com Deep Think, Claude Opus 4.7 com extended thinking e Grok 4.1 com modo Think.

Agora, entendemos o que são os Large Reasoning Models (LRMs).

## Perguntas Frequentes

### Um Large Reasoning Model é um tipo diferente de rede neural em relação a um LLM?

Não. Um Large Reasoning Model continua sendo uma rede neural que prevê o próximo token, exatamente como um Large Language Model. O pensamento dentro de um LRM é apenas mais texto, e não existe nenhum componente mágico novo. A diferença é que ele foi especialmente treinado para gastar tokens extras pensando antes de fornecer a resposta final.

### Podemos ver o rastro de raciocínio de um LRM?

Depende do produto. O rastro de raciocínio fica oculto em muitos produtos, como o `GPT-5.5 Thinking`, onde vemos apenas um resumo curto e a resposta final. Ele é visível em outros, como o DeepSeek `R1`, que exibe o rastro completo de raciocínio.

### O treinamento com RLVR precisa de humanos para pontuar as respostas?

Não. No RLVR, a recompensa vem de um verificador automático simples, não de uma opinião humana. Em matemática, ele verifica se o número final corresponde à resposta correta; em código, verifica se o código passa em todos os testes unitários. Por causa disso, o ciclo de treinamento pode rodar milhões de vezes sem nenhum humano no meio.

### Um mesmo modelo pode suportar modo com pensamento e modo sem pensamento?

Sim. O Qwen3 é um modelo unificado que suporta tanto um modo de pensamento quanto um modo sem pensamento, com um controle explícito de orçamento de pensamento. A linha mais recente da DeepSeek, V3.1 e V4, também reúne os modos com e sem pensamento em um único modelo.

### O que é pensamento adaptativo (adaptive thinking) em LRMs?

Pensamento adaptativo é quando o modelo decide o quanto precisa pensar com base na complexidade da consulta. Isso difere de definirmos um orçamento fixo de pensamento, como `1.024` ou `32.768` tokens. O pensamento adaptativo ajuda, mas em tráfego de produção um limite superior rígido continua sendo o padrão mais seguro.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/large-reasoning-models).
