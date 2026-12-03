---
title: "Agente Plan-and-Execute: como planejar e executar tarefas complexas com IA"
description: "Um Agente Plan-and-Execute escreve todo o plano antecipadamente e o executa passo a passo. Entenda sua arquitetura, diferenças para o ReAct e como evitar falhas."
slug: agente-plan-and-execute-como-funciona
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/plan-and-execute-agent.webp
imageCaption: "Ilustração conceitual do padrão Agente Plan-and-Execute destacando as etapas de planejamento, execução e replanejamento em IA"
comments: true
---

Um Agente Plan-and-Execute é um Agente de IA que primeiro escreve o plano completo antecipadamente e depois executa esse plano passo a passo, em vez de descobrir qual será o próximo passo após cada ação.

Neste artigo, vamos aprender tudo sobre o Agente Plan-and-Execute — o que ele é, sua anatomia, como planeja e executa os passos, como se diferencia de um Agente ReAct e como lidar com seus modos de falha mais comuns.

Vamos abordar os seguintes tópicos:

- O que é um Agente Plan-and-Execute?
- Agente Plan-and-Execute vs Agente de IA
- Anatomia de um Agente Plan-and-Execute
- Como um Agente Plan-and-Execute Funciona
- Um Exemplo Completo de Execução (Trace)
- Agente Plan-and-Execute vs Agente ReAct
- Modos de Falha Comuns e Como Corrigi-los
- Resumo Rápido

## O que é um Agente Plan-and-Execute?

Um **Agente Plan-and-Execute** é um [**Agente de IA**](/blog/o-que-e-agente-de-ia-como-funciona) construído usando o padrão **Plan-and-Execute** (Planejar e Executar). Nesse padrão, o agente primeiro escreve o plano completo de antemão e depois executa o plano passo a passo. Ele não descobre o próximo passo de improviso a cada turno. Ele pensa uma vez no início, percorre o plano e só replaneja quando a realidade não corresponde ao que foi planejado.

Vamos decompor o termo:

**Agente Plan-and-Execute = Plan (Planejar) + Execute (Executar) + Agente**

**Plan (Planejar)** é a parte de pensar — um LLM forte lê a tarefa do usuário e escreve um plano completo passo a passo para resolvê-la. **Execute (Executar)** é a parte de fazer — normalmente um LLM menor e mais barato escolhe uma ferramenta para cada passo, e o runtime chama essa ferramenta. **Agente** é a camada em torno de ambos que conecta o Planejador (Planner) e o Executor, acompanha o progresso e decide quando a tarefa está concluída.

Em palavras simples:

**Agente Plan-and-Execute = Um Planner que escreve os passos + Um Executor que executa os passos + Um loop que conecta os dois.**

Pense em um Agente Plan-and-Execute como um gerente de projetos e um profissional executor em uma equipe. O gerente de projetos lê o requisito, escreve uma lista clara de tarefas e entrega essa lista. O executor pega cada tarefa, conclui e reporta o resultado. Se algo sair dos trilhos, o gerente de projetos atualiza o plano. Um Agente Plan-and-Execute funciona exatamente da mesma maneira — uma parte planeja, a outra executa.

Uma chamada simples de LLM nos entrega uma resposta e para. Um Agente Plan-and-Execute nos entrega um plano completo, executa cada etapa e continua trabalhando até que todos os passos sejam concluídos. Por isso, o padrão Agente Plan-and-Execute é utilizado sempre que uma tarefa possui muitos passos e queremos que o agente pense em toda a jornada antes de começar.

Antes de um agente planejar e executar por conta própria, a forma mais simples de executar uma tarefa como uma série de etapas é o [Prompt Chaining](/blog/prompt-chaining-encadeamento-de-prompts), em que passamos manualmente a saída de um prompt para o próximo.

## Agente Plan-and-Execute vs Agente de IA

Agora surge uma pergunta natural: se um Agente Plan-and-Execute é um LLM em um loop com ferramentas, isso não é simplesmente um Agente de IA? Vamos esclarecer esse ponto.

**Plan-and-Execute é um padrão para construir Agentes de IA. Ele não é uma categoria diferente.**

[**Agente de IA**](/blog/o-que-e-agente-de-ia-como-funciona) é a categoria — qualquer sistema em que um LLM está envolvido em [um loop](/blog/loop-de-agente-de-ia) com ferramentas e memória. Esse termo não diz *como* o loop é estruturado, *se* o agente planeja antecipadamente ou *se* o planejamento e a execução são divididos entre diferentes chamadas de LLM.

**Plan-and-Execute** é um padrão para construir esse loop, no qual o agente primeiro gera o plano completo em uma chamada de LLM e depois executa cada etapa do plano com outra chamada de LLM (ou uma série delas). O planejamento é feito uma vez no início. A execução acontece passo a passo depois disso.

Portanto, quando dizemos "Agente Plan-and-Execute", estamos nos referindo a um Agente de IA construído com o padrão Plan-and-Execute. Outros padrões como [ReAct](/blog/agente-react-como-funciona), [Reflection](/blog/reflection-agent-agente-de-reflexao) e [Agentic RAG](/blog/agentic-rag-como-funciona) também constroem Agentes de IA — eles apenas moldam o loop de maneira diferente.

Em palavras simples:

**Plan-and-Execute é uma forma de construir um Agente de IA. É um dos padrões mais comuns, especialmente para tarefas com muitos passos.**

## Anatomia de um Agente Plan-and-Execute

Um Agente Plan-and-Execute possui cinco partes. Vamos decodificar cada uma delas.

```text
+------------------------------------------------------------+
|                      O Loop do Agente                      |
|                                                            |
|   Tarefa do Usuário                                        |
|          |                                                 |
|          v                                                 |
|   +------------+                                           |
|   |  Planner   |  --->  Plano: [Passo 1, Passo 2, Passo 3] |
|   +------------+                                           |
|          |                                                 |
|          v                                                 |
|   +------------+         +-------------+                   |
|   |  Executor  |  <--->  | Ferramentas |                   |
|   +------------+         +-------------+                   |
|          |     ^                                           |
|          v     | (plano atualizado, se necessário)         |
|   +--------------+                                         |
|   |  Re-Planner  |                                         |
|   +--------------+                                         |
|          |                                                 |
|          v                                                 |
|   Resposta Final (quando a tarefa estiver concluída)       |
+------------------------------------------------------------+
```

**1. O Planner (Planejador).** É o LLM que escreve o plano. Ele lê a tarefa do usuário e produz uma lista de passos para resolvê-la. O plano geralmente é uma lista numerada, em que cada passo é uma instrução pequena e clara. Um bom Planner quebra a tarefa em etapas que o Executor consiga executar uma de cada vez.

**2. O Executor.** É a parte que executa cada passo do plano. O LLM dentro do Executor costuma ser menor e mais barato do que o Planner, já que cada passo tem um escopo bem mais restrito do que a tarefa inteira. O LLM escolhe uma ferramenta para o passo atual, o runtime chama a ferramenta e o resultado é salvo na memória. Em algumas arquiteturas, o próprio Executor é um pequeno [subagente](/blog/subagentes-de-ia-como-funcionam), como um loop ReAct. O Executor não planeja à frente — ele apenas cuida do passo atual e segue adiante.

**3. As Ferramentas (Tools).** São as ações que o Executor pode realizar — pesquisar na web, consultar um banco de dados, rodar uma calculadora, enviar um e-mail, ler um arquivo e assim por diante. Cada ferramenta tem um nome, uma descrição e um esquema de entrada (input schema).

**4. A [Memória](/blog/memoria-em-agentes-de-ia).** É o histórico contínuo do agente — a tarefa original, o plano, cada passo já executado e cada resultado obtido. O Planner lê a memória ao revisar o plano. O Executor a lê para saber o que já foi feito.

**5. O Re-Planner (Replanejador).** É o LLM que decide o que fazer depois que cada passo é executado. Ele verifica o resultado, compara com o plano e decide entre três opções — continuar para o próximo passo, atualizar o plano se algo mudou ou parar porque a tarefa foi concluída. Em algumas arquiteturas, o Re-Planner é o mesmo LLM do Planner, apenas chamado novamente com o estado mais recente.

Todas as cinco partes trabalham juntas. As quatro primeiras — Planner, Executor, Ferramentas e Memória — são indispensáveis. O Re-Planner é opcional nas configurações mais simples, mas a maioria dos agentes em produção o inclui para lidar com casos em que a realidade não corresponde ao plano.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para funções como:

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

## Como um Agente Plan-and-Execute Funciona

O fluxo é simples. O agente passa por três fases — Plan (Planejar), Execute (Executar) e Re-Plan (Replanejar).

**Fase 1: Plan (Planejar).** O usuário entrega uma tarefa ao agente. O Planner lê a tarefa e escreve um plano passo a passo. Esse plano é salvo na memória.

**Fase 2: Execute (Executar).** O Executor pega o primeiro passo do plano. O LLM recomenda a ferramenta certa, o runtime a chama, lê o resultado e salva esse resultado na memória. Em seguida, avança para o próximo passo.

**Fase 3: Re-Plan (Replanejar).** Após cada passo (ou após alguns passos), o Re-Planner lê o estado atual. Se tudo estiver nos trilhos, o Executor continua. Se um passo falhou, retornou um resultado inesperado ou tornou o restante do plano inválido, o Re-Planner atualiza o plano. Se a tarefa estiver concluída, o agente para e devolve a resposta final.

O loop continua até que o plano seja totalmente executado ou o Re-Planner decida que já temos a resposta final. Moldar essa repetição — o orçamento de passos, o gatilho de replanejamento e a condição de saída — é o que chamamos de [Loop Engineering](/blog/loop-engineering-em-ia).

Em palavras simples:

**Planeje uma vez. Execute passo a passo. Replaneje quando a realidade não corresponder ao plano.**

Para construir um AI Coding Agent do zero e dominar arquitetura de agentes, uso de ferramentas e memória em agentes, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um Exemplo Completo de Execução (Trace)

Vamos ver isso na prática. Apenas para fins de entendimento, suponha que o usuário dê ao agente a seguinte tarefa:

> "Descubra a população atual da Índia e do Japão e me diga qual país tem mais pessoas e por quanta diferença."

**Fase 1: Plan (Planejar).**

O Planner escreve o plano:

```text
1. Pesquisar a população atual da Índia.
2. Pesquisar a população atual do Japão.
3. Comparar os dois números.
4. Retornar o país com maior população e a diferença.
```

**Fase 2: Execute (Executar).**

**Passo 1.** O Executor chama a ferramenta de busca com a consulta `"população atual da Índia"`. Suponha que a ferramenta retorne `1,43 bilhão`. O resultado é salvo na memória.

**Passo 2.** O Executor chama a ferramenta de busca com a consulta `"população atual do Japão"`. Suponha que a ferramenta retorne `124 milhões`. O resultado é salvo na memória.

**Passo 3.** O Executor chama a ferramenta calculadora com `1.430.000.000 - 124.000.000`. A ferramenta retorna `1.306.000.000`. O resultado é salvo na memória.

**Passo 4.** O Executor lê a memória e produz a resposta final.

**Fase 3: Re-Plan (Replanejar).**

Após cada passo, o Re-Planner verifica o estado. Tudo está nos trilhos, então ele não altera o plano. Após o Passo 4, o Re-Planner vê que a tarefa foi concluída. O agente para.

**Resposta Final:**

> "A Índia tem mais pessoas do que o Japão por cerca de 1,31 bilhão. A Índia tem 1,43 bilhão de pessoas e o Japão tem 124 milhões de pessoas."

Aqui podemos notar que o agente não descobriu os passos um de cada vez. Ele planejou toda a jornada primeiro e depois a percorreu.

Agora, vamos voltar ao nosso tema.

## Agente Plan-and-Execute vs Agente ReAct

Um [**Agente ReAct**](/blog/agente-react-como-funciona) e um Agente Plan-and-Execute são dois padrões diferentes para construir um Agente de IA. Ambos são comuns. A diferença está em *quando* o pensamento acontece.

Um Agente ReAct pensa um passo de cada vez. A cada turno, escreve um Thought (Pensamento), escolhe uma Action (Ação), lê a Observation (Observação) e pensa novamente. Ele não planeja com antecedência. Decide o próximo passo somente após ver o resultado mais recente.

Um Agente Plan-and-Execute pensa uma vez no início. Ele escreve o plano inteiro antecipadamente e depois executa cada passo. Só replaneja se algo der errado.

Vamos visualizar essa diferença.

```text
Agente ReAct - o LLM pensa a cada passo:

  +---------+   +--------+   +-------------+
  | Thought |-->| Action |-->| Observation |--+
  +---------+   +--------+   +-------------+  |
       ^                                      |
       +-- (loop até a resposta final) -------+

Agente Plan-and-Execute - o LLM pensa uma vez e depois executa:

  +-------+   +---------+   +---------+   +---------+
  | Plano |-->| Passo 1 |-->| Passo 2 |-->| Passo 3 |--> Resposta Final
  +-------+   +---------+   +---------+   +---------+
                                 ^
                                 +-- (replaneja apenas se um passo falhar)
```

Aqui podemos ver que o Agente ReAct volta ao LLM a cada passo, enquanto o Agente Plan-and-Execute chama o LLM uma vez para planejar e depois executa cada passo em sequência. O Agente ReAct paga o custo de pensar em cada turno. O Agente Plan-and-Execute paga o custo de pensar uma vez no início.

Veja na tabela abaixo as diferenças entre um Agente ReAct e um Agente Plan-and-Execute para ajudar você a decidir qual usar no seu caso de uso.

| Propriedade | Agente ReAct | Agente Plan-and-Execute |
| --- | --- | --- |
| Quando o LLM planeja | Um passo de cada vez | Plano completo no início; replaneja só se necessário |
| Chamadas de LLM por tarefa | Uma chamada de LLM por passo | Uma chamada grande de planejamento + chamadas menores por passo |
| Custo | Mais alto quando muitos passos são necessários | Mais baixo para tarefas com muitos passos previsíveis |
| Latência | Mais lento em tarefas longas (muitas chamadas grandes) | Mais rápido em tarefas longas (chamadas do Executor podem ser menores) |
| Adaptabilidade | Muito alta — adapta-se a cada turno | Menor — adapta-se apenas ao replanejar |
| Melhor para | Tarefas abertas em que o próximo passo não é claro | Tarefas de múltiplos passos com caminho claro até a resposta |
| Visibilidade | O raciocínio é visível a cada turno | O plano inteiro é visível desde o início |

Em palavras simples:

**Use ReAct quando o próximo passo depender do resultado anterior. Use Plan-and-Execute quando os passos puderem ser planejados antecipadamente.**

Se você quiser se aprofundar no padrão ReAct, arquitetura de agentes, orquestração, roteamento e sistemas multiagentes, a Outcome School oferece o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning).

## Modos de Falha Comuns e Como Corrigi-los

Um Agente Plan-and-Execute é poderoso, mas possui seu próprio conjunto de erros que precisamos tratar.

**1. Plano Ruim (Bad Plan).** O Planner escreve um plano incompleto, fora de ordem ou que pula etapas importantes. Toda a execução sai dos trilhos desde o começo. Para corrigir isso, devemos fornecer ao Planner um system prompt claro com exemplos de bons planos, listar as ferramentas disponíveis e pedir que escreva passos pequenos e concretos em vez de instruções vagas.

**2. Desvio de Passo (Step Drift).** O Executor lê um passo como "pesquise na documentação a política de retentativas" e faz uma busca pública na web em vez disso. O resultado é tecnicamente uma pesquisa, mas não corresponde ao que o Planner tinha em mente. Para corrigir isso, devemos tornar cada passo do plano específico — incluir o nome exato da ferramenta, a entrada exata e a saída esperada. Quanto menor e mais claro o passo, menor a chance de o Executor desviar.

**3. Ausência de Replanejamento (No Re-Planning).** Um passo falha ou retorna uma surpresa, mas o agente continua executando o restante do plano às cegas. A resposta final sai errada. Para corrigir isso, devemos sempre rodar o Re-Planner após cada passo, ou pelo menos após qualquer passo que retorne um erro ou resultado inesperado. O Re-Planner lê o novo estado e decide se o restante do plano continua válido.

**4. Planejamento Excessivo (Over-Planning).** O Planner escreve um plano gigante com 30 passos para uma tarefa que precisaria de 3. Cada passo extra custa uma chamada de LLM e uma [chamada de ferramenta (tool call)](/blog/function-calling-em-llms-como-funciona). Para corrigir isso, devemos instruir o Planner a escrever o menor plano possível que resolva a tarefa e a agrupar passos que possam ser feitos juntos.

**5. Plano Desatualizado (Plan Becomes Outdated).** O plano estava correto no início, mas após alguns passos a situação mudou — uma pesquisa trouxe informações novas, uma ferramenta retornou dados em outro formato ou uma etapa revelou que uma premissa estava errada. O restante do plano não faz mais sentido. Para corrigir isso, o Re-Planner precisa reescrever os passos restantes com base no estado mais recente, em vez de simplesmente continuar com o plano original.

**6. Replanejamento Infinito (Infinite Re-Planning).** O Re-Planner fica reescrevendo o plano sem gerar progresso. O agente entra em loop infinito. Para corrigir isso, devemos definir um número máximo de replanejamentos, um número máximo total de passos e uma condição de parada acionada quando o plano não muda por dois replanejamentos consecutivos.

Agora entendemos o que é um Agente Plan-and-Execute e como lidar com seus modos de falha mais comuns.

**Mantenha-se atualizado:** Assine a [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **Agente Plan-and-Execute** é um Agente de IA construído usando o padrão Plan-and-Execute — planeja toda a tarefa antecipadamente e depois executa o plano passo a passo.
- **Agente Plan-and-Execute = Plan + Execute + Agente** — o Planner escreve o plano, o Executor executa cada passo e o loop do Agente conecta os dois.
- **A anatomia** possui cinco partes — o Planner, o Executor, as Ferramentas, a Memória e o Re-Planner.
- **O fluxo** tem três fases — Planejar uma vez, Executar passo a passo e Replanejar quando a realidade não corresponder ao plano.
- **Plan-and-Execute vs ReAct** — o ReAct pensa um passo de cada vez; o Plan-and-Execute pensa uma vez no início. Use ReAct para tarefas abertas. Use Plan-and-Execute para tarefas de múltiplos passos com um caminho claro.
- **Modos de falha comuns** são Plano Ruim, Desvio de Passo, Ausência de Replanejamento, Planejamento Excessivo, Plano Desatualizado e Replanejamento Infinito — todos podem ser resolvidos com um system prompt claro, passos pequenos e um Re-Planner rigoroso.
- **Plan-and-Execute** é um dos padrões mais comuns para construir Agentes de IA que precisam lidar com tarefas longas e de múltiplos passos de forma confiável.

## Perguntas Frequentes

### O Planner e o Executor usam o mesmo LLM?

Normalmente não. O Planner é um LLM forte que escreve o plano completo, enquanto o LLM dentro do Executor costuma ser menor e mais barato, já que cada passo é muito mais restrito do que a tarefa inteira. Em algumas arquiteturas, o Re-Planner é o mesmo LLM que o Planner, apenas chamado novamente com o estado mais recente.

### O Re-Planner é obrigatório em um Agente Plan-and-Execute?

Não. O Re-Planner é opcional nas configurações mais simples. O Planner, o Executor, as Ferramentas e a Memória são as partes obrigatórias. Ainda assim, a maioria dos agentes em produção inclui um Re-Planner para lidar com casos em que a realidade não corresponde ao plano.

### O próprio Executor pode ser um agente?

Sim. Em algumas arquiteturas, o próprio Executor é um pequeno subagente, como um loop ReAct. De qualquer forma, o Executor não planeja à frente. Ele apenas resolve o passo atual, salva o resultado na memória e passa para o próximo passo.

### Como impedir que um Agente Plan-and-Execute fique replanejando para sempre?

Colocamos limites rígidos no loop. Definimos um número máximo de replanejamentos, um número máximo total de passos e uma condição de parada que dispara quando o plano não muda por dois replanejamentos seguidos. Dessa forma, o agente não consegue ficar reescrevendo o plano indefinidamente sem avançar.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/plan-and-execute-agent).
