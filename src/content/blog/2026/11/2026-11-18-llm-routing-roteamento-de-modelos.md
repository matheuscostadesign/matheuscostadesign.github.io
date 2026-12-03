---
title: "LLM Routing: o que é roteamento de modelos e como enviar cada consulta ao LLM ideal"
description: "LLM Routing é a prática de escolher o LLM ideal para cada consulta com base em custo, latência e qualidade, em vez de enviar tudo ao mesmo modelo."
slug: llm-routing-roteamento-de-modelos
author: Matheus Costa
categories: "Modelos de IA"
image: /assets/images/posts/2026/12/fde/llm-routing.webp
imageCaption: "Arquitetura de LLM Routing direcionando consultas para modelos pequenos, intermediários ou de fronteira conforme complexidade e custo"
comments: true
---

LLM Routing é a prática de escolher o LLM certo para cada consulta do usuário, com base em custo, latência e qualidade, em vez de enviar todas as consultas para o mesmo LLM.

Neste artigo, vamos entender o que é LLM Routing, por que ele é importante e como enviar cada consulta do usuário para o modelo ideal equilibrando custo, latência e qualidade.

Vamos abordar os seguintes tópicos:

- Visão Geral
- O que é LLM Routing?
- Por que precisamos de LLM Routing
- Anatomia de um LLM Router
- Estratégias de Roteamento
- Exemplo Completo Passo a Passo
- LLM Routing vs Mixture of Experts
- Quando o LLM Routing Vale a Pena
- Erros Comuns e Como Corrigi-los
- Resumo Rápido

## Visão Geral

O LLM Routing é a camada que fica à frente de vários LLMs. Ele analisa cada consulta do usuário e decide qual LLM deve respondê-la. O objetivo é simples: enviar as consultas fáceis para LLMs pequenos, baratos e rápidos, e enviar as consultas difíceis para LLMs grandes, inteligentes e caros. Dessa forma, economizamos custos sem perder qualidade.

Em palavras simples:

**LLM Routing = Escolher o LLM certo para cada consulta.**

## O que é LLM Routing?

**LLM Routing** é a prática de escolher o LLM ideal para cada consulta do usuário, em vez de enviar todas as consultas para o mesmo modelo.

Vamos decompor o termo:

**LLM Routing = LLM + Routing (Roteamento).**

- **LLM** significa *Large Language Model* (Grande Modelo de Linguagem), o modelo responsável por gerar a resposta. Temos um artigo detalhado sobre a [Arquitetura Transformer](/blog/arquitetura-transformer-como-funciona) que explica a base arquitetural por trás de todo LLM moderno, incluindo como o mecanismo de *Multi-Head Attention* funciona internamente.
- **Routing (Roteamento)** significa decidir qual caminho uma requisição deve seguir.

Ou seja, o LLM Routing decide o caminho de uma consulta — qual LLM irá processá-la.

Imagine que entramos em um hospital com um problema de saúde. A recepção avalia o nosso caso e nos encaminha para o médico certo. Um resfriado comum vai para o clínico geral. Um problema cardíaco vai para o cardiologista. Um problema neurológico vai para o neurologista.

A recepção é o roteador (*router*). Os médicos são os LLMs. O paciente é a consulta do nosso usuário.

Essa é exatamente a ideia por trás do LLM Routing.

## Por que precisamos de LLM Routing

Hoje temos diversos LLMs disponíveis — LLMs de fronteira (os maiores e mais inteligentes do topo do mercado, como os mais recentes da OpenAI, Anthropic e Google), LLMs de porte médio, [LLMs pequenos (SLMs)](/blog/small-language-models-slms) e até LLMs especializados em tarefas específicas como código, matemática ou visão computacional. Eles diferem em três pontos principais:

- **Custo.** LLMs de fronteira são caros. LLMs pequenos são muito baratos.
- **Latência.** LLMs maiores são mais lentos. LLMs menores são mais rápidos.
- **Qualidade.** Algumas consultas exigem o LLM mais inteligente. Muitas não exigem.

Vamos colocar isso em perspectiva com números reais:

- LLM de fronteira: cerca de `15 dólares` por 1 milhão de tokens de saída.
- LLM pequeno: cerca de `0,50 dólar` por 1 milhão de tokens de saída.

Essa é uma diferença de custo de `30x`.

Agora, aqui está o ponto central. A maioria das consultas dos usuários é simples — "Quanto é 2 + 2?", "Resuma este e-mail", "Qual é a capital da França?". Enviar todas essas consultas para um LLM de fronteira é um desperdício de dinheiro e de tempo.

É aí que o LLM Routing entra em cena para resolver o problema. Ele envia cada consulta para o LLM mais adequado, de acordo com o nosso caso de uso.

## Anatomia de um LLM Router

Veja a visão de alto nível abaixo:

```text
                     ┌────────────────┐
consulta do usuário →│                │
                     │   LLM Router   │
                     │                │
                     └───────┬────────┘
                             │
                 ┌───────────┼───────────┐
                 ▼           ▼           ▼
           ┌──────────┐ ┌──────────┐ ┌──────────┐
           │   LLM    │ │   LLM    │ │  LLM de  │
           │ Pequeno  │ │  Médio   │ │Fronteira │
           └──────────┘ └──────────┘ └──────────┘
```

Aqui podemos observar quatro partes. Vamos decodificar cada uma delas.

**1. A Consulta (The Query).** A entrada bruta enviada pelo usuário. Essa é a única informação que o roteador enxerga.

**2. O Roteador (The Router).** Um componente pequeno e rápido que decide qual LLM deve lidar com essa consulta. O roteador pode ser um conjunto de regras, um pequeno classificador, uma busca por embeddings ou até mesmo um próprio LLM pequeno.

**3. O Pool de LLMs (The LLM Pool).** Um conjunto de LLMs com diferentes pontos fortes, custos e velocidades. Podemos manter um LLM pequeno, um LLM médio, um LLM de fronteira e um LLM especialista em código juntos nesse pool.

**4. O LLM Selecionado (The Selected LLM).** O único LLM que o roteador escolheu para aquela consulta específica. A consulta é então encaminhada para ele, e a resposta gerada é devolvida ao usuário.

É assim que um LLM Router é estruturado.

**Nota:** O próprio roteador precisa ser extremamente rápido. Uma boa regra prática é manter a latência do roteador abaixo de 10% da latência do LLM escolhido. Se o LLM selecionado leva 1 segundo, o roteador deve adicionar no máximo 100 ms.

**Planejando sua transição para IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com dedicação você pode migrar para estas funções:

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

## Estratégias de Roteamento

Agora, vamos entender as formas mais comuns de construir o roteador. Vamos percorrer cinco estratégias.

### 1. Roteamento Baseado em Regras (Rule-based Routing)

É a estratégia mais simples. Analise palavras-chave, comprimento ou padrões na consulta e escolha um LLM.

Exemplo de código:

```python
def route(query: str) -> str:
    q = query.lower()
    if "code" in q or "function" in q or "bug" in q:
        return "code-llm"
    if len(q) < 50:
        return "small-llm"
    if len(q) < 200:
        return "mid-llm"
    return "frontier-llm"
```

Aqui temos uma pequena função que seleciona um LLM com base em regras simples. Uma consulta sobre código vai para o LLM de código. Uma consulta muito curta vai para o LLM pequeno. Uma consulta de tamanho médio vai para o LLM intermediário. Qualquer coisa mais longa vai para o LLM de fronteira.

**Vantagem:** Muito rápido e muito barato. Nenhuma chamada de modelo é necessária para fazer o roteamento.

**Desvantagem:** Frágil. Uma consulta como "Why is my Python script broken?" ("Por que meu script Python quebrou?") pode escapar da verificação de palavras-chave, já que nenhuma das palavras `code`, `function` ou `bug` aparece nela. Novos padrões quebram as regras facilmente.

### 2. Roteamento Baseado em Classificador (Classifier-based Routing)

Aqui treinamos um pequeno classificador em dados históricos contendo pares `(consulta, melhor-LLM)`. Em tempo de execução, o classificador recebe a consulta e prevê o LLM ideal.

O classificador pode ser uma simples [regressão logística](https://outcomeschool.com/blog/linear-regression-vs-logistic-regression) aplicada sobre embeddings da consulta, uma pequena rede neural ou um [Modelo System One](https://outcomeschool.com/blog/jev-and-system-one-models-explained) como o Jev, que retorna o LLM escolhido acompanhado de uma probabilidade calibrada.

**Vantagem:** Aprende com dados reais. Captura padrões sutis que regras simples deixam passar.

**Desvantagem:** Exige dados de treinamento rotulados e um ciclo contínuo de retreinamento.

O Fugu, da Sakana AI, é um modelo real construído sobre essa ideia — uma cabeça de seleção leve lê a consulta e pontua cada modelo para escolher o melhor. Temos um artigo detalhado sobre o [Sakana Fugu](https://outcomeschool.com/blog/decoding-sakana-fugu) que aborda como ele aprende qual modelo é o mais indicado.

### 3. Roteamento Baseado em Embeddings (Embedding-based Routing)

Nessa estratégia, convertemos cada consulta em [um embedding](/blog/o-que-sao-embeddings) — um vetor numérico que captura seu significado semântico. Também mantemos um pequeno conjunto de embeddings de referência, um para cada LLM, representando o tipo de consulta em que cada modelo se destaca. Como consultas idênticas ou recorrentes acabam gerando embeddings repetidas vezes nesse fluxo, temos um artigo detalhado sobre [como funciona um Cache de Embeddings](/blog/cache-de-embeddings-como-funciona) explicando como o armazenamento em cache elimina esse custo repetido.

Para cada nova consulta, encontramos o embedding de referência mais próximo. O LLM associado àquela referência assume o atendimento da consulta.

**Vantagem:** Não requer treinamento. É fácil adicionar um novo LLM — basta incluir mais uma referência.

**Desvantagem:** A qualidade depende diretamente de quão bons e representativos são os embeddings de referência.

### 4. LLM como Roteador (LLM-as-Router)

Aqui utilizamos um LLM pequeno e barato no papel de roteador. Esse LLM roteador é um modelo separado cuja única função é ler a consulta e escolher qual LLM de destino deve respondê-la. A ideia é simples: o roteador fala o mesmo idioma natural da consulta, portanto consegue compreender intenção e nível de dificuldade muito melhor do que regras fixas.

Exemplo de código:

```python
def route_with_llm(query: str) -> str:
    prompt = f"""Pick the best LLM for this query.
Options: small-llm, mid-llm, frontier-llm, code-llm.
Query: {query}
Answer with one word from the options:"""
    return router_llm(prompt).strip()
```

Nesse exemplo, `router_llm` é o LLM pequeno e barato atuando como roteador. Ele lê a consulta e devolve o nome do LLM de destino que deve ser acionado — um entre `small-llm`, `mid-llm`, `frontier-llm` ou `code-llm`. O próprio roteador é independente desses LLMs de destino.

**Vantagem:** Altamente flexível. Não exige treinamento. Podemos alterar as regras de roteamento apenas ajustando o prompt.

**Desvantagem:** Adiciona uma chamada extra de LLM antes da chamada principal. Precisamos manter esse LLM roteador muito pequeno e rápido.

### 5. Roteamento em Cascata (Cascade Routing)

Esta é a estratégia que gera maior economia de custos. Envie a consulta primeiro para o LLM mais barato. Se a resposta parecer ter baixa confiança ou estiver incorreta, escale para um LLM maior.

```text
consulta → LLM pequeno → confiante? ── sim ──▶ retornar resposta
                             │
                            não
                             ▼
                         LLM médio  → confiante? ── sim ──▶ retornar resposta
                                          │
                                         não
                                          ▼
                                   LLM de fronteira ──────▶ retornar resposta
```

Aqui vemos uma cadeia sequencial. Cada LLM ou resolve a consulta e entrega a resposta, ou repassa a tarefa para um modelo maior.

A verificação "confiante?" pode ser uma autoavaliação feita pelo próprio LLM, um modelo verificador dedicado ou uma heurística simples, como o tamanho da resposta e a presença de frases como "Não sei".

Um pequeno exemplo em código:

```python
def cascade(query: str) -> str:
    answer = small_llm(query)
    if is_confident(answer):
        return answer
    answer = mid_llm(query)
    if is_confident(answer):
        return answer
    return frontier_llm(query)
```

Aqui implementamos uma cascata simples. Cada etapa retorna a resposta imediatamente ou escala para o próximo LLM da fila.

**Vantagem:** Excelente redução de custos. A maioria das consultas é resolvida logo pelo LLM mais barato.

**Desvantagem:** Lento para consultas difíceis, pois elas acabam pagando a latência acumulada de duas ou três chamadas de LLM.

### Comparando as Estratégias

Vamos organizar em uma tabela as diferenças entre as estratégias de roteamento para facilitar seu entendimento na hora de decidir qual utilizar no seu caso de uso.

| Estratégia | Velocidade | Custo | Flexibilidade | Exige Treinamento |
| --- | --- | --- | --- | --- |
| Baseada em Regras | Muito Rápida | Muito Baixo | Baixa | Não |
| Baseada em Classificador | Rápida | Baixo | Média | Sim |
| Baseada em Embeddings | Rápida | Baixo | Média | Não |
| LLM como Roteador | Média | Médio | Alta | Não |
| Cascata (Cascade) | Lenta em consultas difíceis | O menor na média | Alta | Não |

Não existe um vencedor absoluto aqui. Escolhemos a estratégia de acordo com o caso de uso. Para um sistema pequeno com poucos tipos claros de consulta, o roteamento baseado em regras é suficiente. Para um produto em larga escala com consultas variadas, o modelo em cascata ou o LLM como roteador funciona melhor.

Para dominar Orquestração, Roteamento e Embeddings, temos um programa completo sobre o tema — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Exemplo Completo Passo a Passo

Digamos que executamos um chatbot com quatro LLMs atrás de um roteador — `small-llm`, `mid-llm`, `frontier-llm` e `code-llm`.

Usaremos um roteador simples baseado em regras para facilitar a compreensão.

**Consulta 1:** "Quanto é 2 + 2?"

- Decisão do roteador: `small-llm` (comprimento curto, sem palavra-chave de código).
- Custo: muito baixo. Latência: cerca de 100 ms.
- Resposta: "4".

**Consulta 2:** "Resuma este e-mail de 3 linhas para mim: Olá João, você pode revisar o rascunho do meu relatório de vendas do 3º trimestre até sexta-feira? Obrigada, Sara."

- Decisão do roteador: `mid-llm` (comprimento médio, sem palavra-chave de código).
- Custo: baixo. Latência: cerca de 500 ms.
- Resposta: um resumo limpo de uma única linha.

**Consulta 3:** "Corrija o bug nesta função Python que calcula a sequência de Fibonacci."

- Decisão do roteador: `code-llm` (as palavras "bug" e "função" correspondem às palavras-chave de código).
- Custo: baixo. Latência: cerca de 700 ms.
- Resposta: a função Python corrigida.

**Consulta 4:** "Projete um sistema multiagente abrangente para diagnóstico médico que cubra análise de sintomas, diagnósticos diferenciais, recomendações de tratamento, casos extremos como doenças raras, considerações éticas e os trade-offs entre precisão e latência."

- Decisão do roteador: `frontier-llm` (comprimento extenso, sem palavra-chave de código).
- Custo: alto. Latência: cerca de 3 s.
- Resposta: uma arquitetura detalhada em múltiplas etapas.

Vamos reunir as quatro consultas no fluxo abaixo:

```text
"Quanto é 2 + 2?"            ──▶ router ──▶ small-llm     ──▶ rápido e barato
"Resuma este e-mail..."      ──▶ router ──▶ mid-llm       ──▶ equilibrado
"Corrija o bug nesta..."     ──▶ router ──▶ code-llm      ──▶ especialista
"Projete um multiagente..."  ──▶ router ──▶ frontier-llm  ──▶ inteligente e lento
```

Aqui vemos claramente que cada consulta foi enviada para o LLM certo com base na sua natureza. Matemática simples foi para o modelo pequeno. Resumo foi para o modelo médio. Código foi para o especialista em código. Raciocínio complexo foi para o modelo de fronteira. A recepção fez o trabalho certo.

Agora, pense no impacto financeiro. Sem roteamento, todas as quatro consultas teriam ido diretamente para o LLM de fronteira. Com o roteamento, apenas uma delas precisou dele. Isso representa uma economia gigantesca ao longo de milhões de consultas.

Funciona perfeitamente.

Agora, vamos voltar ao nosso tema.

## LLM Routing vs Mixture of Experts

Uma dúvida natural costuma surgir: LLM Routing é a mesma coisa que Mixture of Experts (MoE)?

A resposta é: não, embora a intuição seja parecida.

- **LLM Routing** escolhe um LLM completo dentre vários LLMs completos, no nível da consulta inteira.
- **Mixture of Experts** escolhe algumas pequenas sub-redes especialistas dentro de um único LLM, no nível de cada token individual.

Veja na tabela abaixo as diferenças entre LLM Routing e Mixture of Experts:

| Aspecto | LLM Routing | Mixture of Experts |
| --- | --- | --- |
| Onde reside | Fora dos LLMs, na camada de aplicação | Dentro de um único LLM, na camada do modelo |
| O que roteia | Uma consulta completa do usuário | Um único token por vez |
| O que seleciona | Um LLM completo | Algumas sub-redes especialistas |
| Quem controla | A pessoa desenvolvedora da aplicação | A arquitetura interna do modelo |

Ambos usam um roteador. Ambos ativam apenas um subconjunto de computação. Contudo, o LLM Routing opera no nível de sistema e arquitetura de software, enquanto o Mixture of Experts opera dentro de um único modelo neural. Temos um artigo completo sobre [Mixture of Experts](/blog/mixture-of-experts-moe-ia) que detalha esse roteamento interno ao modelo.

Se quiser aprofundar seus conhecimentos em Mixture of Experts e no funcionamento interno dos LLMs, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Quando o LLM Routing Vale a Pena

Implementar LLM Routing traz um custo real de engenharia. Por isso, só devemos adicioná-lo quando o retorno compensar. Aqui estão os sinais claros de que vale a pena:

- **Alto volume de consultas.** Alguns milhares de consultas por dia raramente justificam um roteador. Milhões de consultas por dia quase sempre justificam.
- **Dificuldade mista nas consultas.** Se a maioria das consultas é simples, mas uma parcela é difícil, o roteamento traz ganhos enormes. Se todas as consultas têm o mesmo grau de complexidade, um único LLM já resolve.
- **Pressão por redução de custos.** Se a fatura de API de LLMs está alta, o roteamento reduz esse valor rapidamente.
- **Múltiplos LLMs já em uso.** Se você já utiliza dois ou mais LLMs por motivos distintos no produto, um roteador organiza e limpa essa lógica improvisada.

Se nenhum desses cenários se aplicar ao seu projeto, usar um único LLM de porte médio costuma ser a escolha mais inteligente e simples.

**Mantenha-se atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Erros Comuns e Como Corrigi-los

Vamos revisar os erros mais frequentes na implementação de roteadores e como corrigir cada um deles.

**1. O próprio roteador é pesado demais.**

Se usarmos um LLM de fronteira como roteador, o custo de rotear pode sair mais caro do que a economia gerada. Use um LLM minúsculo, um classificador leve ou regras simples para atuar como roteador.

**2. Ausência de caminho de fallback.**

O LLM escolhido pode falhar, sofrer timeout ou retornar uma resposta ruim. Mantenha sempre um LLM de contingência (*fallback*). Se o LLM pequeno falhar, faça fallback para o LLM médio, e assim por diante.

**3. O roteador adiciona latência excessiva.**

Um roteador que adiciona 500 ms antes mesmo da chamada principal destrói a experiência do usuário. Mantenha o roteador ágil — regras executam em microssegundos, classificadores em poucos milissegundos e LLMs pequenos devem ficar abaixo de 200 ms.

**4. Misturar roteamento com orquestração.**

O roteamento escolhe um único LLM para responder uma única consulta. A [Orquestração](/blog/orquestracao-de-ia-padroes) coordena múltiplos LLMs ao longo de várias etapas encadeadas. Não confunda os dois conceitos. Construa o roteador como um componente focado e isolado.

**5. Falta de observabilidade.**

Devemos registrar em logs qual LLM atendeu cada consulta, além do custo, da latência e da qualidade obtida. Sem esses registros, é impossível calibrar o roteador ou detectar decisões ruins de roteamento.

**6. Rotear com base no sinal errado.**

Rotear olhando apenas para o comprimento da consulta não basta. Uma consulta curtíssima como "Prove a hipótese de Riemann" é extremamente difícil. Já uma consulta longa como "Por favor, resuma este e-mail abaixo para mim, muito obrigado" é fácil. Utilize sinais de intenção e dificuldade real, não apenas contagem de caracteres.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **LLM Routing** é a prática de escolher o LLM ideal para cada consulta do usuário.
- **Por que importa:** equilibra custo, latência e qualidade. LLMs de fronteira podem custar `30x` mais do que modelos pequenos.
- **Anatomia:** Consulta → Roteador → Pool de LLMs → LLM Selecionado → Resposta.
- **Estratégias de Roteamento:** baseada em regras, baseada em classificador, baseada em embeddings, LLM como roteador e cascata (*cascade*).
- **Roteamento em Cascata** economiza mais custos ao escalar apenas quando o LLM mais barato não demonstra confiança suficiente.
- **LLM Routing vs Mixture of Experts:** o roteamento escolhe um LLM completo no nível da consulta, enquanto o MoE escolhe sub-redes especialistas dentro de um mesmo LLM no nível do token.
- **Quando vale a pena:** alto volume de consultas, dificuldade variada entre perguntas, pressão real por custos ou uso prévio de múltiplos LLMs.
- **Erros Comuns:** roteador pesado, falta de fallback, roteador lento, confundir roteamento com orquestração, ausência de observabilidade e roteamento baseado no sinal errado.

Agora compreendemos em detalhes como funciona o LLM Routing.

## Perguntas Frequentes

### LLM Routing é a mesma coisa que orquestração de IA?

Não. O roteamento escolhe um único LLM para responder uma única consulta. A orquestração coordena vários LLMs ao longo de múltiplas etapas. Não devemos confundir os dois papéis, e o ideal é construir o roteador como um componente dedicado e focado.

### Quão rápido deve ser um roteador de LLM?

O roteador precisa ser muito rápido. Uma boa regra prática é manter a latência própria do roteador abaixo de 10% da latência do LLM escolhido. Se o modelo selecionado leva 1 segundo, o roteador deve adicionar no máximo 100 ms. Regras rodam em microssegundos, classificadores levam poucos milissegundos e LLMs pequenos devem responder em menos de 200 ms.

### Podemos usar um LLM de fronteira como roteador?

É uma péssima ideia. Se usarmos um LLM de fronteira como roteador, o custo do roteamento pode superar toda a economia obtida. Devemos usar um LLM minúsculo, um classificador ou regras simples para cumprir esse papel.

### O tamanho da consulta é um bom sinal para roteamento?

Sozinho, não. Uma consulta curta como "Prove a hipótese de Riemann" é dificílima, enquanto uma consulta longa como "Por favor, resuma este e-mail para mim, obrigado" é simples. Devemos considerar sinais de intenção e dificuldade, e não apenas o comprimento do texto.

### Qual estratégia de roteamento gera a maior economia de custos?

O Roteamento em Cascata (*Cascade Routing*) gera a maior economia. Ele envia a consulta primeiro ao LLM mais barato e só escala para um LLM maior quando a resposta apresenta baixa confiança. A contrapartida é que consultas difíceis ficam mais lentas, já que acumulam duas ou três chamadas seguidas de modelos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/llm-routing).
