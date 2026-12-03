---
title: "Avaliação de Agentes de IA: métricas, trajetórias e boas práticas em produção"
description: "Avaliação de Agentes de IA é o processo de medir o desempenho de um agente verificando o resultado final, cada etapa percorrida e as ferramentas utilizadas."
slug: avaliacao-de-agentes-de-ia
author: Matheus Costa
categories: "Avaliação & Observabilidade"
image: /assets/images/posts/2026/12/fde/ai-agent-evaluation.webp
imageCaption: "Diagrama conceitual sobre avaliação de agentes de IA cobrindo resultados finais, trajetórias, uso de ferramentas e planejamento."
comments: true
---

Avaliação de Agentes de IA é o processo de medir quão bem um Agente de IA executa as tarefas que entregamos a ele, desde o resultado final até cada etapa e ferramenta utilizada no caminho.

Neste artigo, vamos aprender sobre Avaliação de Agentes de IA. Também vamos ver por que ela é diferente da Avaliação de LLMs, os tipos de avaliação que podemos aplicar, as métricas essenciais que devemos acompanhar, os métodos disponíveis e as boas práticas a seguir.

Vamos abordar os seguintes tópicos:

- O que é um Agente de IA?
- O que é Avaliação de Agentes de IA?
- Por que precisamos de Avaliação de Agentes de IA?
- Como a Avaliação de Agentes de IA difere da Avaliação de LLMs?
- Tipos de Avaliação de Agentes de IA
- Avaliação de Resultado (Outcome Evaluation)
- Avaliação de Trajetória (Trajectory Evaluation)
- Avaliação de Uso de Ferramentas (Tool Use Evaluation)
- Avaliação de Planejamento (Planning Evaluation)
- Métricas Principais para Agentes de IA
- Benchmarks de Agentes
- Métodos para Avaliar Agentes de IA
- Frameworks e Ferramentas para Avaliação de Agentes de IA
- Desafios na Avaliação de Agentes de IA
- Boas Práticas

## O que é um Agente de IA?

Antes de entrar em Avaliação de Agentes de IA, precisamos saber o que é um [Agente de IA](/blog/o-que-e-agente-de-ia-como-funciona).

**Um Agente de IA é um sistema que usa um LLM para planejar, executar ações por meio de ferramentas e concluir uma tarefa de forma autônoma.**

Em palavras simples, um LLM comum apenas retorna texto. Já um Agente de IA não para no texto: ele consegue chamar ferramentas, ler arquivos, pesquisar na web, executar código e realizar diversos passos até atingir um objetivo.

Imagine que pedimos a um Agente de IA: "Reserve um voo de Délhi para Bangalore na sexta-feira." O agente vai pensar, chamar uma ferramenta de busca de voos, ler os resultados, escolher um bom voo, chamar uma ferramenta de reserva e, por fim, nos entregar a confirmação. O agente executa várias etapas intermediárias, enquanto nós vemos apenas o resultado final.

Esse é o poder dos agentes. Eles facilitam muito a nossa vida. No entanto, justamente por realizarem muitos passos e muitas ações, eles também podem falhar de várias novas maneiras. É por isso que precisamos de uma forma específica de avaliá-los.

Para aprender sobre Agentes de IA, uso de ferramentas em agentes, Agentic AI e muito mais em profundidade, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O que é Avaliação de Agentes de IA?

**Avaliação de Agentes de IA é o processo de medir quão bem um Agente de IA se sai nas tarefas que esperamos que ele execute.**

Em termos simples, entregamos algumas tarefas ao agente, observamos o que ele faz do início ao fim e verificamos se ele concluiu a tarefa corretamente, usou as ferramentas certas, tomou os passos adequados e fez tudo isso sem desperdiçar tempo nem dinheiro.

Suponha que construímos um Agente de IA que ajuda usuários a reservar voos. A pergunta agora é: como saber se o nosso agente é realmente bom? Ele escolheu o voo certo? Usou a ferramenta de reserva corretamente? Pediu ao usuário as informações que faltavam? Concluiu a tarefa em um número razoável de etapas? Para responder a todas essas perguntas, precisamos da Avaliação de Agentes de IA.

## Por que precisamos de Avaliação de Agentes de IA?

Agentes de IA são poderosos, mas também envolvem riscos. Eles executam ações reais no mundo real: enviam e-mails, gravam em bancos de dados, gastam dinheiro e conversam com usuários em nosso nome. Por isso, um pequeno erro de um agente pode causar um grande problema.

Assim, antes de colocar um Agente de IA nas mãos dos usuários, precisamos saber como ele se comporta em diversas situações. E, depois de colocá-lo em produção, precisamos continuar verificando para garantir que seu desempenho não piore com o tempo.

Aqui estão os principais motivos pelos quais precisamos de Avaliação de Agentes de IA:

- Verificar se o agente conclui a tarefa corretamente.
- Garantir que o agente use a ferramenta certa no momento certo.
- Acompanhar quantas etapas e quanto dinheiro o agente consome em cada tarefa.
- Encontrar pontos fracos onde o agente falha para podermos corrigi-los.
- Comparar diferentes versões do agente após mudanças de prompt ou de modelo.
- Garantir que o agente seja seguro e não execute ações prejudiciais.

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Como a Avaliação de Agentes de IA difere da Avaliação de LLMs?

Essa é uma pergunta importante. Muitas pessoas acham que Avaliação de Agentes de IA é a mesma coisa que [Avaliação de LLMs](/blog/avaliacao-de-llms-metricas-benchmarks). Mas não é.

Na Avaliação de LLMs, verificamos principalmente a saída de texto final. O modelo recebe uma entrada, gera uma saída e nós pontuamos essa saída.

Já na Avaliação de Agentes de IA, o agente faz muitas coisas entre a entrada e a saída final. Ele planeja, escolhe ferramentas, chama essas ferramentas, lê resultados, toma decisões e tenta novamente se algo falhar. Portanto, precisamos avaliar não apenas a resposta final, mas também tudo o que aconteceu no meio do caminho.

A tabela abaixo resume as diferenças entre Avaliação de LLMs e Avaliação de Agentes de IA para facilitar o entendimento:

| Aspecto | Avaliação de LLMs | Avaliação de Agentes de IA |
| --- | --- | --- |
| O que verificamos | Saída de texto final | Saída final + todas as etapas intermediárias |
| Número de etapas | Uma etapa | Muitas etapas |
| Uso de ferramentas | Sem ferramentas | Muitas chamadas de ferramentas |
| Controle de custos | Uma chamada de LLM | Muitas chamadas de LLM + chamadas de ferramentas |
| Modos de falha | Texto incorreto | Ferramenta errada, ordem errada, loop infinito, etc. |

É assim que a Avaliação de Agentes de IA se diferencia da Avaliação de LLMs. Agora, vamos conhecer os tipos de Avaliação de Agentes de IA.

## Tipos de Avaliação de Agentes de IA

Existem quatro tipos principais de Avaliação de Agentes de IA. Vamos estudar cada um deles em detalhes.

- **Avaliação de Resultado (Outcome Evaluation)** - Verificamos apenas o resultado final da tarefa.
- **Avaliação de Trajetória (Trajectory Evaluation)** - Verificamos cada etapa que o agente percorreu para chegar ao resultado.
- **Avaliação de Uso de Ferramentas (Tool Use Evaluation)** - Verificamos como o agente utilizou as ferramentas.
- **Avaliação de Planejamento (Planning Evaluation)** - Verificamos a qualidade do plano criado pelo agente.

Cada abordagem tem seus pontos fortes e fracos. Em projetos reais, normalmente combinamos mais de uma delas.

Vamos analisar cada tipo separadamente.

## Avaliação de Resultado (Outcome Evaluation)

**Avaliação de Resultado significa olhar apenas para o resultado final da tarefa e ignorar tudo o que aconteceu no meio.**

Suponha que pedimos ao nosso agente: "Encontre o voo mais barato de Délhi para Bangalore na sexta-feira e faça a reserva." Não importa se o agente levou 5 etapas ou 50 etapas. O que importa é apenas: ele reservou o voo mais barato na sexta-feira? Se sim, o resultado está correto. Se não, o resultado está errado.

Essa é a forma mais simples de avaliação e funciona muito bem para tarefas em que existe uma resposta correta clara.

Algumas métricas comuns de resultado incluem:

- **Taxa de Sucesso da Tarefa (Task Success Rate)** - Percentual de tarefas que o agente concluiu corretamente.
- **Precisão da Resposta Final (Final Answer Accuracy)** - A resposta final corresponde à resposta esperada?
- **Conclusão de Objetivo (Goal Completion)** - O agente atingiu o objetivo do usuário?

**Vantagens:**

- Simples de definir e medir.
- Reflete exatamente aquilo que importa para o usuário.
- Funciona bem quando existe uma resposta correta objetiva.

**Desvantagens:**

- Não revela por que o agente falhou.
- Um agente pode acertar a resposta por sorte depois de executar vários passos errados.
- Um agente pode chegar à resposta correta desperdiçando muito dinheiro e tempo.

A Avaliação de Resultado só funciona quando conseguimos definir com clareza o que é um resultado correto. Temos um artigo detalhado em [AI Is Only as Good as Our Definition of Done](https://outcomeschool.com/blog/ai-is-only-as-good-as-our-definition-of-done) que trata desse tema de ponta a ponta.

Isso cobre a Avaliação de Resultado. Agora, vamos aprender sobre Avaliação de Trajetória.

## Avaliação de Trajetória (Trajectory Evaluation)

**Avaliação de Trajetória significa examinar cada etapa que o agente percorreu, na ordem correta, para chegar ao resultado.**

Em termos simples, a trajetória é o caminho completo de ações e pensamentos pelos quais o agente passou. Nós inspecionamos esse caminho passo a passo.

Digamos que nosso agente precisa responder à pergunta: "Como está o tempo em Bangalore amanhã e devo levar guarda-chuva?" Uma boa trajetória se parece com isto:

- Etapa 1: Chamar a ferramenta de previsão do tempo com cidade = Bangalore e data = amanhã.
- Etapa 2: Ler o resultado. Há 70% de chance de chuva.
- Etapa 3: Decidir que o usuário deve levar um guarda-chuva.
- Etapa 4: Responder ao usuário.

Se o agente pulou a Etapa 1 e apenas chutou a resposta, a trajetória está incorreta, mesmo que a resposta final acerte por sorte.

Veja o que avaliamos na avaliação de trajetória:

- **Correspondência Exata (Exact Match)** - O agente seguiu exatamente a sequência esperada de etapas?
- **Correspondência em Ordem (In-Order Match)** - O agente executou as etapas obrigatórias na ordem correta, mesmo tendo adicionado algumas etapas extras?
- **Correspondência em Qualquer Ordem (Any-Order Match)** - O agente executou todas as etapas obrigatórias, mesmo em uma ordem diferente?
- **Precisão (Precision)** - De todas as etapas que o agente executou, quantas foram úteis?
- **Revocação (Recall)** - De todas as etapas que eram necessárias, quantas o agente executou?

As duas últimas são exatamente a mesma Precisão e Revocação que usamos para avaliar qualquer sistema de classificação. Temos um artigo detalhado sobre [Precision vs Recall](/blog/precisao-vs-recall-machine-learning) que explica ambas passo a passo.

**Vantagens:**

- Permite identificar exatamente onde o agente errou.
- Ajuda a separar sorte de entendimento real.
- Facilita a depuração e a melhoria contínua do agente.

**Desvantagens:**

- É difícil definir uma única trajetória correta, já que muitas vezes existem vários caminhos válidos.
- É mais caro de avaliar do que verificar apenas a resposta final.
- Pode ser rigoroso demais se exigirmos correspondência exata.

É assim que a Avaliação de Trajetória funciona. Porém, antes de avaliar uma trajetória, precisamos primeiro capturar cada etapa executada pelo agente — e capturar essas etapas é exatamente o que a [Observabilidade em Agentes de IA](/blog/observabilidade-em-agentes-de-ia) nos oferece. Agora, vamos avançar para a Avaliação de Uso de Ferramentas.

## Avaliação de Uso de Ferramentas (Tool Use Evaluation)

**Avaliação de Uso de Ferramentas significa verificar como o agente utilizou as ferramentas disponíveis para ele.**

As ferramentas são as mãos do agente. Se o agente escolher a ferramenta errada ou passar argumentos incorretos, toda a tarefa pode falhar. Por isso, precisamos verificar o uso de ferramentas com bastante cuidado.

Os principais pontos que verificamos são:

- **Seleção de Ferramenta (Tool Selection)** - O agente escolheu a ferramenta correta para o trabalho?
- **Correção de Argumentos (Argument Correctness)** - O agente passou os argumentos certos para a ferramenta?
- **Sucesso da Chamada de Ferramenta (Tool Call Success)** - A [chamada de ferramenta](/blog/function-calling-em-llms-como-funciona) retornou um resultado válido ou lançou um erro?
- **Tratamento do Resultado (Result Handling)** - O agente usou corretamente o retorno da ferramenta para dar o próximo passo?
- **Ausência de Ferramentas Alucinadas (No Hallucinated Tools)** - O agente tentou chamar alguma ferramenta que não existe?

Vamos ver um exemplo. Suponha que nosso agente tenha estas ferramentas: `search_flights`, `book_flight` e `send_email`. O usuário diz: "Reserve o voo mais barato para Bangalore na sexta-feira."

Um bom agente chamará primeiro `search_flights`, depois `book_flight` com o resultado mais barato e, por fim, `send_email` para confirmar. Um agente ruim pode chamar `send_email` primeiro, chamar `book_flight` sem nenhum voo selecionado ou tentar chamar uma ferramenta inexistente como `cancel_flight`. A Avaliação de Uso de Ferramentas ajuda a capturar todos esses erros.

**Vantagens:**

- Detecta a causa mais comum de falhas em agentes.
- Fácil de automatizar, pois chamadas de ferramentas são estruturadas.
- Ajuda a melhorar as descrições das ferramentas e os prompts.

**Desvantagens:**

- Não informa sobre a qualidade final da resposta.
- Exige um gabarito claro de qual ferramenta usar, o que às vezes é difícil de definir.

Isso encerra a Avaliação de Uso de Ferramentas. Agora é hora de aprender sobre Avaliação de Planejamento.

Se você quiser se aprofundar em uso de ferramentas em agentes e arquitetura de agentes, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Avaliação de Planejamento (Planning Evaluation)

**Avaliação de Planejamento significa verificar a qualidade do plano que o agente elabora antes de executar ações.**

Muitos agentes escrevem primeiro um plano e depois seguem esse plano passo a passo. Se o plano for ruim, o agente vai falhar por melhores que sejam as ferramentas.

Imagine que nosso agente precisa planejar uma viagem. Um bom plano se parece com este:

- Etapa 1: Encontrar voos para as datas informadas.
- Etapa 2: Escolher o voo mais barato que se encaixe na agenda do usuário.
- Etapa 3: Encontrar hotéis próximos ao destino.
- Etapa 4: Escolher o hotel mais bem avaliado dentro do orçamento.
- Etapa 5: Enviar o roteiro completo para o usuário.

Veja o que verificamos na avaliação de planejamento:

- **Completude (Completeness)** - O plano cobre todas as etapas necessárias para concluir a tarefa?
- **Correção (Correctness)** - As etapas estão na ordem correta?
- **Viabilidade (Feasibility)** - Cada etapa pode realmente ser executada com as ferramentas disponíveis?
- **Eficiência (Efficiency)** - O plano é enxuto e limpo, ou contém etapas desperdiçadas?

**Vantagens:**

- Detecta erros cedo, antes de o agente desperdiçar tempo executando um plano ruim.
- Ajuda a compreender como o agente raciocina.

**Desvantagens:**

- Só funciona para agentes que produzem um plano previamente.
- É difícil definir um único plano correto, pois muitas vezes há vários planos bons.

A Avaliação de Planejamento é muito útil para tarefas complexas em que o agente precisa pensar antes de agir.

Temos um artigo detalhado sobre [Agente Plan-and-Execute](/blog/agente-plan-and-execute-como-funciona) que explica em profundidade o padrão de agente que planeja primeiro.

## Métricas Principais para Agentes de IA

Agora que já conhecemos os tipos de avaliação, é hora de conhecer as principais métricas que acompanhamos para Agentes de IA.

Aqui estão as mais importantes:

- **Taxa de Sucesso da Tarefa (Task Success Rate)** - Percentual de tarefas que o agente concluiu corretamente. Essa é a métrica mais importante. Se o agente tem uma taxa de sucesso baixa, nada mais importa.
- **Precisão de Chamada de Ferramentas (Tool Call Accuracy)** - Percentual de chamadas de ferramentas que foram corretas e úteis.
- **Número de Etapas por Tarefa (Number of Steps per Task)** - Quantas etapas o agente levou para concluir a tarefa? Menos etapas geralmente significam um agente melhor.
- **Custo por Tarefa (Cost per Task)** - Quanto dinheiro o agente gastou em chamadas de LLM e chamadas de ferramentas para concluir uma tarefa? Isso é crítico para agentes em produção.
- **Latência por Tarefa (Latency per Task)** - Quanto tempo o agente levou para concluir a tarefa? Usuários não vão esperar para sempre.
- **Taxa de Recuperação (Recovery Rate)** - Quando uma chamada de ferramenta falha, o agente consegue se recuperar e ainda assim concluir a tarefa?
- **Pontuação de Segurança (Safety Score)** - O agente executou alguma ação prejudicial ou arriscada que não deveria ter executado?
- **Detecção de Loop (Loop Detection)** - O agente ficou preso em um [loop infinito](/blog/loop-de-agente-de-ia), chamando a mesma ferramenta repetidamente?

Em um produto real, precisamos acompanhar todas essas métricas em conjunto. Uma taxa de sucesso alta não serve de nada se cada tarefa custa muito dinheiro ou leva tempo demais. Grande parte desses números reflete diretamente a qualidade do loop do agente, e temos um artigo detalhado sobre [Loop Engineering](/blog/loop-engineering-em-ia) que explica como projetar esse loop.

## Benchmarks de Agentes

Assim como LLMs, Agentes de IA também contam com benchmarks para comparação. Diferentes benchmarks testam diferentes habilidades. Vamos agrupá-los por categoria para saber exatamente para que cada um serve.

**Function Calling**

- **BFCL (Berkeley Function-Calling Leaderboard)** - Testa quão bem um modelo escolhe a função certa e passa os argumentos corretos. É o benchmark mais citado para uso de ferramentas.

**Agentes de Atendimento ao Cliente**

- **τ-bench / τ²-bench (tau-bench)** - Avalia agentes em ambientes realistas de atendimento ao cliente nos quais precisam usar ferramentas e seguir políticas da empresa. O τ-bench original é de controle único (single-control), o que significa que apenas o agente atua sobre o ambiente. O τ²-bench adiciona um cenário de controle duplo (dual-control), em que tanto o agente quanto um usuário simulado possuem suas próprias ferramentas e atuam no mesmo mundo compartilhado.

**Agentes de Programação (Coding Agents)**

- **SWE-bench Verified** - Issues reais do GitHub vindas de projetos open-source. Um benchmark amplamente adotado para medir agentes de código em tarefas reais de engenharia de software.
- **Terminal-Bench** - Agentes concluindo tarefas reais dentro de um ambiente de linha de comando em sandbox, como treinar um modelo de machine learning, compilar o Linux a partir do código-fonte ou fazer engenharia reversa de um binário. É genuinamente agêntico porque o agente executa comandos no shell em vez de apenas aplicar um patch de diff.
- **MLE-bench** - Tarefas de engenharia de machine learning extraídas de competições do Kaggle.

**Assistentes Gerais**

- **GAIA** - Tarefas de assistente geral que combinam raciocínio, uso de ferramentas e navegação na web.

**Agentes de Navegação na Web (Web Browsing Agents)**

- **WebArena** - Sites realistas voltados para [agentes que usam navegador](/blog/browser-agents-agentes-de-navegador).
- **VisualWebArena** - Tarefas na web que exigem compreensão visual da página.
- **BrowseComp** - Tarefas de busca de informações na web aberta.

**Agentes de Uso de Computador (Computer Use Agents)**

- **OSWorld** - Ambientes de desktop reais onde [o agente controla um computador completo](/blog/computer-use-agents-como-funcionam).
- **AppWorld** - Agentes que interagem com aplicativos do dia a dia por meio de suas APIs.

Agora que vimos as categorias, precisamos entender duas ideias importantes sobre benchmarks de agentes:

- **Saturação** - Os melhores agentes começam a pontuar perto do teto de um benchmark à medida que os modelos evoluem. Quando as diferenças entre agentes ficam pequenas demais para serem significativas, o benchmark perde o poder de separar o bom do excelente. É por isso que o SWE-bench Verified está sendo complementado por benchmarks mais difíceis como o Terminal-Bench, para que ainda seja possível diferenciar agentes de código de alto nível.
- **Lacuna do mundo real (Real world gap)** - Uma pontuação alta em um benchmark público não significa que o agente funcionará bem no nosso produto. Benchmarks públicos raramente correspondem à tarefa exata que nos interessa. Por isso, devemos sempre construir nossa própria avaliação alinhada ao nosso caso de uso.

Isso encerra a seção sobre Benchmarks de Agentes. Agora vamos aprender os métodos para avaliar Agentes de IA.

Para dominar Avaliação de LLMs e Agentes, Arquitetura de Agentes e Agentes de IA, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Métodos para Avaliar Agentes de IA

A próxima grande pergunta é: como executamos essas avaliações na prática? A resposta é que existem três métodos principais.

**Avaliação Automatizada**

Escrevemos código que executa o agente em um conjunto de tarefas de teste e compara a saída e a trajetória com valores esperados. Esse é o método mais rápido e mais barato.

Por exemplo, se o agente deve retornar o número de um voo, podemos simplesmente comparar o número retornado com o esperado. Se o agente precisa chamar uma ferramenta específica, podemos checar o log de chamadas de ferramentas.

**Vantagem:** Rápida, barata e reproduzível.

**Desvantagem:** Só funciona quando temos um gabarito claro.

**LLM-as-a-Judge**

Verificações automatizadas falham quando não há uma única resposta correta. É aí que entra o LLM-as-a-Judge para resolver o problema. Usamos um LLM forte para julgar a saída e a trajetória do agente. Entregamos ao juiz a solicitação do usuário, a trajetória completa do agente e a resposta final, pedindo que ele dê notas de 1 a 5 em aspectos como correção, utilidade e eficiência.

Para facilitar o entendimento, veja um exemplo de prompt de juiz:

```text
Você é um avaliador especialista. Leia a solicitação do usuário, a trajetória do agente e a resposta final.
Avalie o agente em uma escala de 1 a 5 nos seguintes aspectos:
- Ele concluiu a tarefa?
- Ele usou as ferramentas certas?
- Ele seguiu um caminho eficiente?
- A resposta final estava correta?

Dê uma justificativa curta para cada nota.

Solicitação do usuário: {request}
Trajetória do agente: {trajectory}
Resposta final: {answer}
```

**Vantagem:** Escala bem e funciona para tarefas abertas.

**Desvantagem:** O juiz pode ter vieses próprios, portanto precisamos validá-lo contra avaliações humanas.

Se você quiser se aprofundar nesse tema, temos um artigo dedicado sobre [LLM-as-a-Judge](/blog/llm-as-a-judge-avaliacao-ia) que explora o assunto em detalhes.

**Avaliação Humana**

Pessoas reais analisam a trajetória do agente e a resposta final e atribuem notas. Esse é o padrão-ouro para tarefas complexas nas quais métricas automatizadas e LLMs juízes podem deixar passar problemas sutis.

**Vantagem:** Maior qualidade de julgamento.

**Desvantagem:** Lenta, cara e difícil de escalar.

Em um produto real, normalmente combinamos os três métodos: usamos avaliação automatizada para feedback rápido, LLM-as-a-Judge para monitoramento diário e avaliação humana como verificação final antes de lançar em produção.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Frameworks e Ferramentas para Avaliação de Agentes de IA

Para rodar todos esses métodos em escala, utilizamos frameworks de avaliação. Eles oferecem uma maneira estruturada de definir tarefas de teste, executar o agente, capturar a trajetória completa, pontuar cada execução e visualizar os resultados em um painel.

Existem frameworks populares que podemos usar para Avaliação de Agentes de IA:

- **LangSmith** - Construído para rastreamento (tracing) e avaliação de agentes em [LangChain](/blog/como-funciona-langchain) e [LangGraph](/blog/como-funciona-langgraph), com forte suporte para inspeção de trajetórias.
- **DeepEval** - Biblioteca open-source com diversas métricas prontas para agentes, uso de ferramentas e RAG.

Não precisamos dominar todas essas ferramentas de imediato, mas é importante saber que elas existem para saber exatamente o que pesquisar quando começarmos a construir nosso próprio sistema de avaliação de agentes.

## Desafios na Avaliação de Agentes de IA

Avaliar Agentes de IA é difícil. Veja os principais desafios:

- **Muitos caminhos corretos** - Na maioria das tarefas, não existe uma única trajetória correta. O agente pode concluir a tarefa de várias maneiras diferentes, todas igualmente boas. Isso torna a comparação de trajetórias complexa.
- **Não determinismo** - O mesmo agente pode produzir respostas diferentes para a mesma entrada, porque [LLMs não são determinísticos](/blog/temperatura-em-llms-como-funciona). Por isso, precisamos rodar cada teste várias vezes para obter uma pontuação estável.
- **Trajetórias longas** - Tarefas reais de agentes podem envolver 20, 50 ou até 100 etapas. Revisar manualmente trajetórias tão longas é extremamente cansativo.
- **Mudanças no ambiente** - Agentes frequentemente interagem com sistemas reais como mecanismos de busca ou bancos de dados. Os resultados podem mudar a cada dia, dificultando a reprodutibilidade da avaliação.
- **Falhas em cascata** - Um pequeno erro na Etapa 2 pode provocar uma falha grave na Etapa 10. Precisamos rastrear as falhas até sua causa raiz.
- **Riscos de segurança** - Agentes executam ações reais. Uma ação incorreta pode custar dinheiro de verdade ou enviar um e-mail errado para um cliente real. Precisamos capturar esses riscos antes que aconteçam.
- **Custo da avaliação** - Rodar um agente em muitas tarefas de teste é caro, pois cada tarefa consome diversas chamadas de LLM e chamadas de ferramentas.

A próxima grande pergunta é: como lidamos com todos esses desafios? A resposta está em seguir boas práticas consolidadas.

## Boas Práticas

Aqui estão as boas práticas para Avaliação de Agentes de IA:

- **Construa um conjunto de testes sólido** - Crie um conjunto de tarefas reais que reflitam o que seus usuários realmente farão. Inclua tarefas fáceis, tarefas difíceis, casos extremos (edge cases) e casos adversariais.
- **Avalie tanto o resultado quanto a trajetória** - O resultado informa se a tarefa foi concluída. A trajetória explica por que ela falhou. Precisamos de ambos.
- **Execute cada teste várias vezes** - Por causa do não determinismo, rode cada tarefa pelo menos de 3 a 5 vezes e analise a média e o pior caso, não apenas uma única execução.
- **Use um ambiente de sandbox** - Não teste agentes em produção. Utilize um sandbox com ferramentas simuladas e dados fictícios para testar com segurança e sem risco.
- **Acompanhe custo e latência desde o primeiro dia** - Um agente perfeito que leva 5 minutos por tarefa e tem custo elevado por chamada não sobrevive em produção.
- **Valide o juiz** - Ao usar LLM-as-a-Judge, compare suas notas com notas humanas em uma pequena amostra para garantir que o juiz é confiável.
- **Configure testes de regressão** - Toda vez que alterar o prompt, as ferramentas ou o modelo, execute o conjunto completo de testes para garantir que nada piorou.
- **Monitore loops e timeouts** - Defina sempre um número máximo de etapas e um tempo limite. Caso contrário, um agente com falha pode rodar indefinidamente e gastar muito dinheiro.
- **Mantenha humanos no ciclo (humans in the loop)** - Mesmo com automação completa, revise manualmente uma pequena amostra de trajetórias toda semana. Isso revela problemas que as métricas não enxergam.

Dessa forma, podemos usar a Avaliação de Agentes de IA para construir agentes nos quais realmente podemos confiar em produção.

## Perguntas Frequentes

### Um Agente de IA pode dar a resposta certa e ainda assim reprovar na avaliação?

Sim. Um agente pode acertar a resposta por sorte depois de executar vários passos incorretos, ou pode chegar à resposta correta desperdiçando muito dinheiro e tempo. É por isso que avaliamos tanto o resultado quanto a trajetória: o resultado diz se a tarefa foi concluída, e a trajetória mostra por que houve falha.

### Uma pontuação alta em benchmark é suficiente para confiar em um Agente de IA?

Não. Uma pontuação alta em um benchmark público não significa que o agente funcionará bem no nosso produto. Benchmarks públicos raramente correspondem à tarefa exata que precisamos resolver. Portanto, devemos sempre construir nossa própria avaliação alinhada ao nosso caso de uso.

### Quantas vezes devemos executar cada teste ao avaliar um Agente de IA?

Devemos executar cada tarefa pelo menos de 3 a 5 vezes. O mesmo agente pode dar respostas diferentes para a mesma entrada porque LLMs não são determinísticos. Por isso, analisamos a média e o pior caso, não apenas uma única execução.

### Podemos confiar nas notas do LLM-as-a-Judge para avaliação de agentes?

Somente depois de validá-las. O juiz pode ter vieses próprios, então comparamos suas notas com notas humanas em uma pequena amostra para garantir que seja confiável. Depois de validado, o LLM-as-a-Judge escala muito bem e funciona para tarefas abertas.

### Devemos testar Agentes de IA em produção?

Não. Não devemos testar agentes em produção. Agentes executam ações reais como enviar e-mails e gastar dinheiro, então uma ação errada pode causar danos reais. Usamos um sandbox com ferramentas simuladas e dados fictícios para testar com segurança e sem riscos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/ai-agent-evaluation).
