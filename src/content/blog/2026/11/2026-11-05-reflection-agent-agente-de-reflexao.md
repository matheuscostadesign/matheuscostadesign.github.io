---
title: "Agente de Reflexão (Reflection Agent): como a IA gera, critica e refina respostas"
description: "Um Agente de Reflexão é um agente de IA que escreve um rascunho, critica o próprio texto e gera versões cada vez melhores usando esse feedback."
slug: reflection-agent-agente-de-reflexao
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/reflection-agent.webp
imageCaption: "Diagrama do ciclo de um Agente de Reflexão com geração de rascunho, crítica automatizada e refinamento iterativo."
comments: true
---

Um Agente de Reflexão (*Reflection Agent*) é um agente de IA que primeiro escreve um rascunho, depois lê e critica o próprio rascunho e, em seguida, escreve uma versão melhor usando essa crítica. Ele repete esse ciclo até que o trabalho esteja bom o suficiente.

Neste artigo, vamos aprender tudo sobre o Agente de Reflexão — o que ele é, como é construído, sua anatomia, como gera, critica e revisa o próprio trabalho e como lidar com seus modos de falha mais comuns.

Vamos cobrir os seguintes tópicos:

- O que é um Agente de Reflexão?
- Agente de Reflexão vs Agente de IA
- Anatomia de um Agente de Reflexão
- Como um Agente de Reflexão funciona
- Um exemplo completo de execução (*trace*)
- Agente de Reflexão vs Agente ReAct
- Modos de falha comuns e como corrigi-los
- Resumo rápido

## O que é um Agente de Reflexão?

Um **Agente de Reflexão** é um [**Agente de IA**](/blog/o-que-e-agente-de-ia-como-funciona) construído com o padrão **Reflection** (Reflexão). Nesse padrão, o agente primeiro escreve um rascunho, depois lê o próprio rascunho e o critica e, por fim, escreve uma versão melhor usando essa crítica. Ele repete esse loop até que o resultado seja bom o suficiente.

Vamos decompor o termo:

**Reflection Agent = Reflexão + Agente**

**Reflexão** é a parte de autorrevisão — o agente lê a própria saída, julga o que há de errado nela e escreve feedback para a próxima rodada. **Agente** é a camada em volta do LLM que executa esse loop, mantém o controle dos rascunhos e críticas e decide quando parar.

Em palavras simples:

**Agente de Reflexão = Um Gerador que escreve um rascunho + Um Crítico que revisa o rascunho + Um loop que revisa até o trabalho ficar bom.**

Pense em um Agente de Reflexão como um escritor trabalhando com um editor no mesmo texto. O escritor coloca no papel um primeiro rascunho. O editor lê e aponta o que está fraco, o que está faltando e o que está pouco claro. O escritor lê o feedback e escreve um segundo rascunho melhor. O editor lê o novo rascunho e aponta o que ainda precisa de ajuste. O loop continua até o editor não ter mais nada a acrescentar. Um Agente de Reflexão funciona exatamente da mesma forma — uma parte escreve, a outra revisa, e juntas elas continuam aprimorando o trabalho.

Uma chamada simples de LLM nos entrega um rascunho e para. Um Agente de Reflexão nos entrega um rascunho, revisa, refina e continua até que o trabalho passe pelo próprio critério de qualidade. Portanto, o Agente de Reflexão é útil sempre que a primeira tentativa raramente é boa o suficiente e queremos que o agente melhore o próprio trabalho antes de devolvê-lo.

A reflexão é o recurso a que recorremos quando não existe um verificador exato para a tarefa. Temos um artigo detalhado em [AI Is Only as Good as Our Definition of Done](https://outcomeschool.com/blog/ai-is-only-as-good-as-our-definition-of-done) que explica isso passo a passo.

## Agente de Reflexão vs Agente de IA

Agora surge uma pergunta natural: se um Agente de Reflexão é um LLM em um loop, isso não é apenas um Agente de IA? Vamos esclarecer isso.

**Reflexão é um padrão para construir Agentes de IA. Não é uma categoria diferente.**

[**Agente de IA**](/blog/o-que-e-agente-de-ia-como-funciona) é a categoria ampla — qualquer sistema em que um LLM é envolvido por [um loop](/blog/loop-de-agente-de-ia) com ferramentas e memória. **Reflexão** é uma maneira específica de moldar esse loop, na qual o agente gera uma saída, a critica e usa a crítica para produzir uma versão melhor. Outros padrões como [ReAct](/blog/agente-react-como-funciona), [Plan-and-Execute](/blog/agente-plan-and-execute-como-funciona) e [Agentic RAG](/blog/agentic-rag-como-funciona) moldam o loop de maneiras diferentes.

Em palavras simples:

**Reflexão é uma forma de construir um Agente de IA. É um dos padrões mais comuns, especialmente para tarefas em que a qualidade importa mais do que a velocidade.**

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para estes cargos:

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

## Anatomia de um Agente de Reflexão

Um Agente de Reflexão possui cinco partes. Vamos decodificar cada uma delas.

```text
+--------------------------------------------------------+
|                     Loop do Agente                     |
|                                                        |
|   Tarefa do Usuário                                    |
|       |                                                |
|       v                                                |
|   +-----------+         +---------+                    |
|   |  Gerador  |  ---->  | Crítico |                    |
|   +-----------+         +---------+                    |
|       ^                      |                         |
|       |                      v                         |
|       |                +------------+                  |
|       +-- (revisar) -- |   Parar?   | -> Saída Final   |
|                        +------------+                  |
+--------------------------------------------------------+
```

**1. O Gerador (*Generator*).** É o LLM que escreve o rascunho. Ele lê a tarefa do usuário e produz a primeira versão da saída. Nas rodadas seguintes, lê o rascunho anterior e a crítica, e escreve uma versão revisada que resolve o feedback.

**2. O Crítico (*Critic*).** É o LLM que revisa o rascunho. Ele lê o rascunho e escreve uma crítica — o que está errado, o que está faltando, o que pode melhorar. A crítica é o sinal que o Gerador usa para melhorar o próximo rascunho. Na maioria das configurações, o Crítico é o mesmo LLM que o Gerador, apenas chamado com um prompt diferente que pede para revisar o rascunho. Usar dois modelos separados também é possível. O Crítico é essencialmente [LLM as a Judge](/blog/llm-as-a-judge-avaliacao-ia) usado dentro do loop — um LLM lendo e avaliando a saída de outro LLM com base em um conjunto de critérios.

**3. As Ferramentas (*Tools*).** São recursos auxiliares opcionais que o Crítico pode usar para embasar sua revisão — pesquisar na web para checar uma afirmação, rodar um teste unitário para validar o código, consultar um banco de dados para verificar um fato, etc. Agentes de Reflexão sem ferramentas dependem apenas do próprio julgamento do Crítico. Um Crítico que consegue realmente executar o código, conferir uma citação ou verificar um fato é muito mais forte do que um que critica apenas com base no próprio conhecimento.

**4. A [Memória](/blog/memoria-em-agentes-de-ia).** É o histórico em andamento do agente — a tarefa original, cada rascunho, cada crítica e a contagem de revisões. O Gerador a lê para saber o que corrigir. O Crítico a lê para acompanhar o que já foi apontado, evitando repetir o mesmo feedback. Na prática, manter o histórico completo estoura a janela de contexto após algumas rodadas, então a maioria das implementações mantém apenas o último rascunho e a última crítica, ou resume as rodadas anteriores.

**5. A Verificação de Parada (*Stop Check*).** É a parte que decide quando encerrar o loop. Ela pode parar quando o Crítico diz que o rascunho está bom o suficiente, quando o número máximo de rodadas é atingido ou quando duas rodadas seguidas produzem a mesma crítica. Sem uma Verificação de Parada, o loop pode rodar para sempre. Decidir quando um loop termina é um dos problemas centrais de [Loop Engineering](/blog/loop-engineering-em-ia).

Todas as cinco partes trabalham em conjunto.

Para dominar Agentes de IA, arquitetura de agentes, uso de ferramentas, memória em agentes e LLM as a Judge, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como um Agente de Reflexão funciona

O fluxo é simples. O agente passa por três fases — Gerar (*Generate*), Criticar (*Critique*) e Revisar (*Revise*) — com uma Verificação de Parada após cada Crítica para decidir se revisa novamente ou encerra.

**Fase 1: Gerar.** O usuário fornece uma tarefa ao agente. O Gerador escreve o primeiro rascunho. O rascunho é salvo na memória.

**Fase 2: Criticar.** O Crítico lê o rascunho e escreve uma crítica — o que está errado, o que falta e o que pode ser melhorado. A crítica é salva na memória. A Verificação de Parada então lê a crítica e decide entre três caminhos: o rascunho está bom o suficiente (para e retorna), o número máximo de rodadas foi atingido (para e retorna o último rascunho) ou o loop segue para a Revisão.

**Fase 3: Revisar.** O Gerador lê o último rascunho e a última crítica, e escreve um novo rascunho que incorpora o feedback. O novo rascunho é salvo na memória. O loop retorna para a Fase 2 (Criticar).

O loop continua até que a Verificação de Parada seja acionada.

```text
+----------+      +----------+      +--------+
|  Gerar   | ---> | Criticar | ---> | Parar? | ---> [sim] ---> Saída Final
+----------+      +----------+      +--------+
                       ^                |
                       |                v [não]
                       |           +---------+
                       +---<-------| Revisar |
                                   +---------+
```

Aqui podemos ver que a Verificação de Parada fica logo após a Crítica — assim o agente nunca desperdiça uma rodada de Revisão quando o primeiro rascunho já está bom o suficiente.

Esse formato, em que cada etapa é um nó e cada seta é uma aresta, é exatamente o que projetamos em [Graph Engineering](/blog/graph-engineering-em-ia), e temos um artigo detalhado que cobre isso de ponta a ponta.

**Gere um rascunho. Critique o rascunho. Pare se estiver bom o suficiente; caso contrário, revise.**

## Um exemplo completo de execução (*trace*)

Vamos ver isso em ação. Apenas para fins de entendimento, suponha que o usuário dê ao agente a seguinte tarefa:

> "Escreva uma descrição de produto de um parágrafo para um mouse sem fio voltado para quem trabalha em escritório."

**Fase 1: Gerar.**

O Gerador escreve o primeiro rascunho:

```text
Este mouse sem fio é bom para trabalho de escritório. Ele se conecta ao seu
computador e permite clicar e rolar a página. A bateria dura muito tempo.
Ele é confortável de segurar.
```

O rascunho é salvo na memória.

**Fase 2: Criticar.**

O Crítico lê o rascunho e escreve a crítica:

```text
- O rascunho é genérico demais. Não menciona recursos específicos que
  importam para quem trabalha em escritório, como cliques silenciosos ou
  uma pegada confortável.
- O rascunho não menciona a duração da bateria em números concretos.
- A frase "bom para trabalho de escritório" é fraca. O leitor não descobre
  por que ele é bom.
- O rascunho não tem um gancho de abertura claro.
```

A crítica é salva na memória.

**Fase 3: Revisar.**

O Gerador lê o rascunho anterior e a crítica, e escreve um segundo rascunho:

```text
Mantenha o foco durante reuniões longas e dias de trabalho silenciosos com
nosso mouse sem fio de cliques silenciosos, projetado para profissionais de
escritório que valorizam uma mesa limpa e livre de distrações. A pegada
ergonômica mantém sua mão relaxada por horas, e a roda de rolagem de precisão
facilita a leitura rápida de documentos extensos. Uma única pilha AA alimenta
o mouse por até 18 meses, para você esquecer os cabos de carregamento de vez.
```

O novo rascunho é salvo na memória.

**Nota:** O agente inventou "18 meses" de duração de bateria para atender ao pedido do crítico por "números concretos". O primeiro rascunho não tinha esse número, e o Gerador criou um do nada. Esse é um risco real — quando o Crítico pede detalhes específicos que o modelo na verdade não possui, o Gerador pode fabricá-los. Vamos abordar isso nos modos de falha.

**Verificação de Parada.** O Crítico lê o novo rascunho e não encontra nada importante para corrigir. A Verificação de Parada é acionada. O agente encerra.

**Saída Final:**

> O segundo rascunho acima é retornado ao usuário.

Aqui podemos notar que o agente não acertou a resposta de primeira. Ele escreveu um primeiro rascunho fraco, releu, encontrou os problemas e reescreveu um segundo rascunho muito mais forte — tudo por conta própria.

## Agente de Reflexão vs Agente ReAct

Um [**Agente ReAct**](/blog/agente-react-como-funciona) e um Agente de Reflexão são dois padrões diferentes para construir um Agente de IA. Ambos são comuns. A diferença está em *para que* o loop serve.

Um Agente ReAct usa o loop para **explorar** — ele pensa, escolhe uma ferramenta, lê o resultado e pensa novamente para descobrir o que fazer em seguida. O loop serve para coletar informações e executar ações.

Um Agente de Reflexão usa o loop para **melhorar** — ele escreve um rascunho, revisa o rascunho e escreve um rascunho melhor. O loop serve para polir a saída até que ela fique boa o suficiente.

Vamos ver essa diferença visualmente.

```text
Agente ReAct - o loop serve para explorar:

  +------------+   +------+   +------------+
  | Pensamento |-->| Ação |-->| Observação |--+
  +------------+   +------+   +------------+  |
         ^                                    |
         +-- (loop até a resposta final) -----+

Agente de Reflexão - o loop serve para melhorar:

  +---------+   +---------+   +---------+
  | Gerador |-->| Crítico |-->| Revisar |--+
  +---------+   +---------+   +---------+  |
       ^                                   |
       +-- (loop até ficar bom) -----------+
```

Aqui podemos ver que o Agente ReAct faz loops para descobrir o que fazer, enquanto o Agente de Reflexão faz loops para tornar a saída melhor. O Agente ReAct para quando tem informações suficientes para responder. O Agente de Reflexão para quando a saída atinge seu próprio padrão de qualidade.

Vamos colocar as diferenças entre um Agente ReAct e um Agente de Reflexão em uma tabela para facilitar sua escolha de acordo com o caso de uso.

| Propriedade | Agente ReAct | Agente de Reflexão |
| --- | --- | --- |
| Objetivo do loop | Explorar — coletar informações e agir | Melhorar — criticar e revisar a saída |
| O que muda a cada rodada | A ação escolhida e a observação | O próprio rascunho |
| Ferramentas | Centrais — o agente age por meio de ferramentas | Opcionais — usadas principalmente para embasar a crítica |
| Condição de parada | O agente tem o suficiente para responder | O Crítico está satisfeito ou atingiu o máximo de rodadas |
| Melhor para | Tarefas que precisam de informações externas | Tarefas em que qualidade importa mais que velocidade |
| Custo | Cresce com o número de chamadas de ferramentas | Cresce com o número de rodadas de revisão |
| Visibilidade | O raciocínio é visível a cada turno | Cada rascunho e crítica é visível a cada rodada |

Em palavras simples:

**Use ReAct quando a tarefa precisa de informações do mundo externo. Use Reflexão quando a tarefa precisa que a saída seja polida.**

Devemos pular a Reflexão completamente quando:

- O primeiro rascunho costuma já estar correto — perguntas e respostas simples, classificação ou buscas diretas.
- A latência importa mais do que o polimento — chat em tempo real, [agentes de voz](/blog/system-design-agente-de-voz-tempo-real).

Se você quiser se aprofundar no padrão ReAct, arquitetura de agentes, avaliação de LLMs e agentes e LLM as a Judge, temos um programa completo sobre isso — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Modos de falha comuns e como corrigi-los

Um Agente de Reflexão é poderoso, mas tem seu próprio conjunto de erros que precisamos tratar.

**1. Crítico brando (*Soft Critic*).** O Crítico elogia o rascunho de qualquer jeito e nunca aponta problemas reais. O agente para na primeira rodada e entrega uma saída fraca. Para corrigir isso, devemos dar ao Crítico um system prompt claro que exija pelo menos três problemas específicos por crítica e informar que "sem problemas" só é permitido se o rascunho for genuinamente forte frente a uma lista de critérios explícitos.

**2. Crítico inútil (*Useless Critic*).** O Crítico encontra problemas, mas escreve feedback vago como "deixe melhor" ou "melhore a redação". O Gerador não consegue agir com base nisso. Para corrigir, devemos instruir o Crítico a escrever feedback concreto e acionável — "a segunda frase está longa demais, divida-a em duas" em vez de "melhore a fluidez".

**3. Revisões piores (*Worse Revisions*).** O Gerador lê a crítica e escreve um rascunho pior que o anterior. Para corrigir isso, devemos manter o rascunho anterior na memória e fazer a Verificação de Parada comparar o novo rascunho com o anterior — se o novo não resolver a crítica ou for claramente pior, voltamos para o rascunho anterior.

**4. Loop infinito (*Endless Loop*).** O Crítico sempre encontra algo para ajustar, fazendo o loop nunca terminar. Para corrigir isso, devemos definir um número máximo de rodadas (geralmente 2 ou 3 bastam) e uma condição de parada que dispara quando duas rodadas seguidas produzem críticas com as mesmas reclamações.

**5. Explosão de custo (*Cost Explosion*).** Cada rodada de Crítica e Revisão custa uma chamada ao Crítico e uma chamada ao Gerador. Um Agente de Reflexão de 5 rodadas custa aproximadamente 1 geração inicial + 5 críticas + 5 revisões = 11 chamadas de LLM para uma única tarefa. Para corrigir isso, devemos limitar o número de rodadas, usar um [modelo menor](/blog/small-language-models-slms) para o Crítico quando a crítica for estruturada em critérios bem definidos e pular a reflexão completamente para tarefas em que o primeiro rascunho normalmente já é suficiente.

**6. Desvio da tarefa (*Drift From the Task*).** O Crítico continua sugerindo mudanças que deixam o rascunho mais longo, sofisticado ou detalhado — mas que se afastam do que o usuário pediu originalmente. Para corrigir isso, devemos incluir a tarefa original em todo prompt do Crítico e pedir que ele verifique primeiro se o rascunho responde ao pedido do usuário antes de sugerir qualquer outra melhoria.

**7. Alucinação via crítica (*Hallucination via Critique*).** Quando o Crítico pede detalhes específicos que o Gerador na verdade não tem — como uma duração concreta de bateria, um número real de benchmark ou uma citação verificada — o Gerador pode inventar o valor para satisfazer a crítica. O novo rascunho parece melhor, mas agora está errado. Para corrigir isso, devemos fornecer ferramentas reais ao Crítico para verificar fatos (busca na web, consulta ao banco de dados, execução de código) ou adicionar uma regra no prompt do Crítico dizendo: "não peça detalhes específicos que não estejam na tarefa original ou nos rascunhos anteriores".

Agora entendemos o que é um Agente de Reflexão e como lidar com os modos de falha comuns.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Resumo rápido

Vamos recapitular o que aprendemos:

- **Agente de Reflexão** é um Agente de IA construído com o padrão Reflection — gerar um rascunho, criticá-lo, revisá-lo e repetir até que o trabalho esteja bom o suficiente.
- **Agente de Reflexão = Reflexão + Agente** — o Gerador escreve o rascunho, o Crítico revisa e o loop do Agente refina até a Verificação de Parada ser acionada.
- **Anatomia** possui cinco partes — o Gerador, o Crítico, as Ferramentas, a Memória e a Verificação de Parada.
- **O fluxo** tem três fases — Gerar, Criticar e Revisar — em loop até a saída atingir o nível desejado.
- **Reflexão vs ReAct** — ReAct faz loops para explorar o mundo; Reflexão faz loops para melhorar a saída. Use ReAct quando a tarefa precisa de informações externas. Use Reflexão quando a tarefa precisa de uma saída polida.
- **Modos de falha comuns** são Crítico brando, Crítico inútil, Revisões piores, Loop infinito, Explosão de custo, Desvio da tarefa e Alucinação via crítica — todos podem ser tratados com um prompt rigoroso para o Crítico, um limite rígido de rodadas, ferramentas reais de verificação sempre que possível e uma Verificação de Parada que proteja contra revisões ruins.
- **Reflexão** é um dos padrões mais comuns para construir Agentes de IA que precisam produzir resultados de alta qualidade e bem acabados.

## Perguntas Frequentes

### O Crítico precisa ser um modelo diferente do Gerador?

Não. Na maioria das configurações, o Crítico é o mesmo LLM que o Gerador, apenas chamado com um prompt diferente que pede para revisar o rascunho. Usar dois modelos separados também é possível. De qualquer forma, o Crítico funciona como um LLM as a Judge dentro do loop.

### O Crítico precisa de ferramentas para funcionar?

Não, ferramentas são opcionais. Sem ferramentas, o Crítico depende apenas do próprio julgamento. Mas um Crítico capaz de executar código, conferir uma citação ou verificar um fato com uma busca ou consulta ao banco de dados é muito mais forte do que um que critica apenas com base no próprio conhecimento.

### Quantas rodadas de reflexão costumam ser suficientes?

Frequentemente 2 ou 3 rodadas são suficientes. Precisamos definir um número máximo de rodadas porque o Crítico sempre consegue encontrar algo para ajustar. Cada rodada extra custa uma chamada ao Crítico e uma ao Gerador, então um limite rígido também mantém o custo sob controle.

### Um Agente de Reflexão pode deixar a saída menos precisa?

Sim. Quando o Crítico pede detalhes específicos que o Gerador não possui — como um número concreto ou uma citação verificada — o Gerador pode inventar o valor. O novo rascunho parece melhor, mas agora está incorreto. Corrigimos isso dando ferramentas reais ao Crítico para verificar fatos ou instruindo-o a não pedir especificidades que não estejam na tarefa original ou nos rascunhos anteriores.

### Quando devemos evitar o padrão de Reflexão?

Devemos evitar a Reflexão quando o primeiro rascunho costuma já estar correto, como em perguntas e respostas simples, classificação ou consultas diretas. Também devemos evitá-la quando a latência importa mais do que o polimento, como em chats em tempo real ou agentes de voz.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/reflection-agent).
