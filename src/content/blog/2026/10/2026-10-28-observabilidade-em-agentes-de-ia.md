---
title: "Observabilidade em Agentes de IA: traces, spans e monitoramento em produção"
description: "Observabilidade em Agentes de IA significa registrar cada passo que o agente executa, como pensamentos e chamadas de ferramentas, para entender seu comportamento."
slug: observabilidade-em-agentes-de-ia
author: Matheus Costa
categories: "Avaliação & Observabilidade"
image: /assets/images/posts/2026/12/fde/ai-agent-observability.webp
imageCaption: "Arquitetura de observabilidade em agentes de IA com traces, spans e métricas em produção"
comments: true
---

Observabilidade em Agentes de IA é a prática de registrar tudo o que um Agente de IA faz internamente, passo a passo, para que possamos entender por que ele se comportou de determinada maneira.

Neste artigo, vamos aprender sobre Observabilidade em Agentes de IA. Também veremos por que precisamos dela, como ela difere do monitoramento tradicional de software, o que devemos observar dentro de um agente, os conceitos-chave como traces e spans, as métricas que precisamos acompanhar, as ferramentas disponíveis e as melhores práticas a seguir.

Vamos abordar os seguintes tópicos:

- O que é um Agente de IA?
- O que é Observabilidade?
- O que é Observabilidade em Agentes de IA?
- Por que precisamos de Observabilidade em Agentes de IA?
- Como a Observabilidade em Agentes de IA difere da Observabilidade tradicional?
- Os Três Pilares da Observabilidade
- Traces e Spans
- O que devemos observar dentro de um Agente de IA?
- Métricas Principais para Observabilidade em Agentes de IA
- Como a Observabilidade em Agentes de IA funciona
- Ferramentas e Frameworks para Observabilidade em Agentes de IA
- Observabilidade vs Avaliação
- Desafios na Observabilidade em Agentes de IA
- Melhores Práticas

## O que é um Agente de IA?

Antes de mergulhar na Observabilidade em Agentes de IA, precisamos saber o que é um [Agente de IA](/blog/o-que-e-agente-de-ia-como-funciona).

**Um Agente de IA é um sistema que usa um LLM para planejar, executar ações usando ferramentas e concluir uma tarefa por conta própria.**

Em palavras simples, um LLM (Large Language Model) apenas gera texto. Mas um Agente de IA não para no texto. Ele pode raciocinar, chamar ferramentas, ler arquivos, pesquisar na web, executar código e realizar vários passos para atingir um objetivo.

Suponha que perguntemos a um Agente de IA: "Encontre o voo mais barato de Delhi para Bangalore na sexta-feira e faça a reserva." O agente vai pensar no que fazer, chamar uma ferramenta de busca de voos, ler os resultados, escolher o voo mais barato, chamar uma ferramenta de reserva e, por fim, nos entregar a confirmação.

O agente executa muitos passos intermediários, e nós vemos apenas o resultado final.

Esse é o poder dos agentes. Eles facilitam nossa vida. Porém, como realizam muitos passos e muitas ações, muita coisa acontece por dentro que não conseguimos enxergar de fora. É exatamente por isso que precisamos de observabilidade.

## O que é Observabilidade?

Vamos primeiro entender a palavra.

**Observabilidade = Observar + Habilidade**

Portanto, observabilidade é a capacidade de observar o que está acontecendo dentro de um sistema analisando os dados que ele produz.

Em palavras simples, observabilidade significa que conseguimos responder à pergunta: "O que está acontecendo dentro do meu sistema agora e por quê?"

Imagine que nosso carro está fazendo um barulho estranho. Olhamos o painel e verificamos a velocidade, o nível de combustível e a temperatura do motor. A partir desses sinais, conseguimos entender o que se passa dentro do motor sem precisar desmontá-lo por inteiro.

Esse painel nos dá observabilidade sobre o carro.

Um médico faz a mesma coisa com o corpo humano. O médico não consegue olhar diretamente para dentro de nós, então utiliza um raio-X, um exame de sangue e um monitor cardíaco. A partir desses sinais, ele entende o que está acontecendo internamente.

Observabilidade segue a mesma ideia para software. Coletamos sinais de um sistema em execução e, a partir desses sinais, compreendemos seu estado interno.

## O que é Observabilidade em Agentes de IA?

**Observabilidade em Agentes de IA é a prática de registrar e compreender tudo o que um Agente de IA faz internamente, passo a passo, para que possamos ver por que ele se comportou daquela forma.**

Em palavras simples, um Agente de IA executa vários passos ocultos antes de nos entregar a resposta final. A observabilidade expõe esses passos ocultos para que possamos enxergar cada pensamento, cada [chamada de ferramenta (tool call)](/blog/function-calling-em-llms-como-funciona) e cada decisão tomada pelo agente.

Voltemos ao nosso agente de reserva de voos. De fora, vemos apenas a mensagem final: "Seu voo está reservado." Mas, por dentro, muitas coisas aconteceram:

- O agente pensou sobre a tarefa.
- O agente chamou a ferramenta de busca de voos com determinados parâmetros de entrada.
- A ferramenta de busca retornou uma lista de voos.
- O agente escolheu um voo.
- O agente chamou a ferramenta de reserva.
- A ferramenta de reserva retornou uma confirmação.

A Observabilidade em Agentes de IA registra todos esses passos ocultos. Assim, quando algo dá errado, não precisamos adivinhar. Podemos simplesmente abrir o registro e ver exatamente o que aconteceu em cada etapa.

Pense nisso como a caixa-preta de um avião. A caixa-preta grava tudo durante o voo. Se algo der errado, abrimos a caixa-preta e entendemos exatamente o que ocorreu. A Observabilidade em Agentes de IA é a caixa-preta do nosso agente.

## Por que precisamos de Observabilidade em Agentes de IA?

Agentes de IA são poderosos, mas também são imprevisíveis. O mesmo agente pode seguir caminhos diferentes para a mesma tarefa. Ele chama ferramentas reais, gasta dinheiro de verdade, envia e-mails reais e conversa com usuários reais.

Assim, quando um agente falha, o erro fica escondido em algum ponto no meio de vários passos. Sem observabilidade, ficamos completamente cegos.

Suponha que um usuário reclame: "O agente reservou o voo errado." Onde está o erro?

- O LLM entendeu mal o pedido do usuário?
- O agente chamou a ferramenta de busca com as datas erradas?
- A ferramenta de busca retornou dados incorretos?
- O agente escolheu o voo errado a partir de uma lista correta?
- A ferramenta de reserva falhou e o agente ignorou o erro?

Sem observabilidade, não conseguimos responder a nenhuma dessas perguntas. Só podemos adivinhar, e adivinhar não é engenharia.

Aqui estão os principais motivos pelos quais precisamos de Observabilidade em Agentes de IA:

- Ver cada passo que o agente executou, do início ao fim.
- Encontrar o passo exato em que o agente errou.
- Acompanhar quanto dinheiro e quantos tokens cada tarefa está nos custando.
- Acompanhar o quão lento ou rápido nosso agente está.
- Capturar erros, novas tentativas (retries) e chamadas de ferramentas que falharam.
- Entender por que o agente tomou determinada decisão.
- Monitorar o agente ao vivo em produção e receber alertas quando algo quebrar.
- Coletar dados reais que depois podemos usar para melhorar o agente.

Há mais um motivo. Nem todo passo errado é um acidente. Quando um atacante esconde uma instrução maliciosa dentro de uma página ou de um e-mail que nosso agente lê, o trace costuma ser o único lugar que mostra o que realmente aconteceu. Temos um artigo detalhado sobre [Prompt Injection em LLMs](/blog/prompt-injection-em-llms-defesa) que cobre esse ataque de ponta a ponta.

## Como a Observabilidade em Agentes de IA difere da Observabilidade tradicional?

Fazemos observabilidade para software tradicional há muitos anos. Então surge a pergunta: por que precisamos de um tipo especial de observabilidade para Agentes de IA?

A resposta é que Agentes de IA se comportam de maneira muito diferente do software comum.

No software tradicional, a mesma entrada sempre gera a mesma saída. Se chamamos uma função com `2 + 2`, ela sempre retorna `4`. O caminho é fixo. O comportamento é previsível.

Mas um Agente de IA é **não determinístico**. Isso significa que a mesma entrada pode gerar saídas diferentes e seguir caminhos distintos a cada execução. O agente pode levar 3 passos hoje e 6 passos amanhã para a mesma tarefa. Ele pode chamar uma ferramenta em uma execução e pulá-la em outra.

Além disso, no software comum, um erro geralmente é claro. O programa funciona ou trava com uma mensagem de erro.

Já um Agente de IA pode falhar silenciosamente. Ele pode fornecer uma resposta que parece perfeita, mas está completamente errada. Não há travamento, nem erro em vermelho. A saída apenas está silenciosamente incorreta.

A tabela abaixo resume as diferenças entre a Observabilidade Tradicional e a Observabilidade em Agentes de IA para ajudar você a decidir quais pontos extras precisa acompanhar.

| Observabilidade Tradicional | Observabilidade em Agentes de IA |
| --- | --- |
| Mesma entrada gera mesma saída | Mesma entrada pode gerar saídas diferentes |
| Caminho de execução fixo | O caminho muda a cada execução |
| Erros são falhas explícitas (crashes) | Falhas podem ser silenciosas e parecer corretas |
| Monitoramos CPU, memória, requisições | Também monitoramos tokens, custo, chamadas de ferramentas e raciocínio |
| Verificamos principalmente "rodou?" | Também verificamos "a resposta foi boa?" |
| Logs são linhas simples de texto | Também capturamos prompts, respostas e decisões |

Portanto, a Observabilidade em Agentes de IA inclui tudo o que existe na observabilidade tradicional, somado a vários elementos novos específicos para agentes.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você atua hoje, com dedicação, você pode migrar para funções como:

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

## Os Três Pilares da Observabilidade

A observabilidade se sustenta em três pilares clássicos. Esses três pilares vêm do software tradicional e também se aplicam a Agentes de IA.

**1. Logs**

Logs são registros simples em texto de eventos que aconteceram. Para um agente, um log pode ser uma linha como: "Agente chamou a ferramenta de busca de voos de Delhi para Bangalore na sexta-feira."

**2. Métricas**

Métricas são números que medimos ao longo do tempo. Para um agente, uma métrica pode ser a quantidade de tokens usados, o custo por tarefa ou o tempo médio de execução.

**3. Traces**

Traces mostram a jornada completa de uma requisição enquanto ela percorre o sistema, passo a passo. Para um agente, um trace exibe cada pensamento, cada chamada de ferramenta e cada chamada ao LLM dentro de uma única tarefa.

Para Agentes de IA, **traces são o pilar mais importante**. Isso porque um agente executa tantos passos internamente que precisamos enxergar a jornada completa para entender seu comportamento. Vamos, portanto, entender os traces em detalhes.

## Traces e Spans

Essas duas palavras, **trace** e **span**, são o coração da Observabilidade em Agentes de IA. Vamos compreendê-las com um exemplo simples.

**Um span é o registro de um único passo ou operação dentro do agente.**

**Um trace é o registro completo de uma execução inteira do agente, composto por vários spans.**

Em palavras simples, um span é um passo, e um trace é a história completa formada por vários passos.

Voltemos ao nosso agente de reserva de voos. Quando um usuário pede ao agente para reservar um voo, acontece uma execução completa. Essa execução completa é um **trace**.

Dentro desse trace, cada pequeno passo é um **span**:

- Span 1: O agente recebe a requisição do usuário.
- Span 2: O LLM raciocina e decide buscar voos.
- Span 3: O agente chama a ferramenta de busca de voos.
- Span 4: O agente lê os resultados da busca.
- Span 5: O LLM escolhe o voo mais barato.
- Span 6: O agente chama a ferramenta de reserva.
- Span 7: O agente retorna a confirmação final.

Assim, esse único trace possui sete spans. Cada span registra detalhes úteis, como entrada, saída, tempo gasto e eventuais erros.

Os spans também podem ser aninhados uns dentro dos outros. Por exemplo, um span de "planejamento" pode conter um span de "chamada ao LLM" dentro dele. Esse aninhamento forma uma árvore, e essa árvore nos mostra a estrutura completa do trabalho do agente.

Quando projetamos o agente desde o início como um grafo de pequenos passos, cada nó nos entrega um span limpo naturalmente. Temos um artigo detalhado sobre [Graph Engineering em IA](/blog/graph-engineering-em-ia) que explica isso passo a passo.

Podemos visualizar um trace da seguinte forma:

```text
TRACE: Reservar um voo de Delhi para Bangalore
│
├── SPAN: Receber requisição do usuário
├── SPAN: Planejar a tarefa
│       └── SPAN: Chamada ao LLM (decidir buscar voos)
├── SPAN: Chamada de ferramenta (busca de voos)
│       ├── entrada: Delhi -> Bangalore, sexta-feira
│       └── saída:   lista de 12 voos
├── SPAN: Escolher o voo mais barato
│       └── SPAN: Chamada ao LLM (escolher voo)
├── SPAN: Chamada de ferramenta (reserva)
│       └── saída:   reserva confirmada
└── SPAN: Retornar confirmação final
```

Aqui, podemos ver que o trace é a árvore inteira, e cada ramificação é um span. Alguns spans guardam spans menores dentro de si. Ao olhar essa árvore, entendemos toda a jornada do agente em um único olhar.

Também podemos enxergar um trace como um relatório médico completo de uma consulta, e cada span como um exame individual dentro desse relatório. Juntos, eles contam a história completa.

Mais um detalhe importante. Quando um usuário tem uma conversa longa com o agente, essa conversa inteira pode gerar vários traces, um para cada requisição enviada pelo usuário. Agrupamos todos esses traces em uma **sessão (session)**. Assim, o quadro geral é simples: uma sessão contém vários traces, e cada trace contém vários spans.

Podemos visualizar essa hierarquia abaixo:

```text
SESSÃO  (uma conversa completa do usuário)
│
├── TRACE 1  (requisição: "buscar voos")
│       ├── SPAN: Chamada ao LLM
│       └── SPAN: Chamada de ferramenta (busca)
│
└── TRACE 2  (requisição: "reservar o primeiro voo")
        ├── SPAN: Chamada ao LLM
        └── SPAN: Chamada de ferramenta (reserva)
```

Aqui, vemos que a sessão é a caixa maior, os traces ficam dentro dela e os spans ficam dentro de cada trace.

Agora, voltemos ao nosso assunto.

## O que devemos observar dentro de um Agente de IA?

Agora que entendemos traces e spans, a próxima pergunta é: o que exatamente devemos capturar dentro de cada span?

Um Agente de IA possui muitas peças em movimento. Precisamos observar cada uma delas. Vamos analisá-las uma por uma.

**1. Chamadas ao LLM**

Esta é a parte mais importante. Toda vez que o agente conversa com o LLM, devemos capturar o prompt completo enviado, a resposta completa recebida, o nome do modelo, a [configuração de temperatura](/blog/temperatura-em-llms-como-funciona) que controla o quão criativas são as respostas, a quantidade de tokens de entrada, a quantidade de tokens de saída e o custo.

Isso nos ajuda a entender o que o agente estava pensando e quanto isso custou.

**2. Chamadas de ferramentas (Tool calls)**

Agentes usam ferramentas para executar ações. Para cada chamada de ferramenta, devemos capturar qual ferramenta foi acionada, qual entrada foi passada para ela, qual saída foi retornada e se ela obteve sucesso ou falhou.

Na maioria das vezes, agentes falham porque chamam a ferramenta errada ou passam parâmetros incorretos. Portanto, esse dado é extremamente valioso.

**3. Etapas de raciocínio e planejamento**

Agentes frequentemente pensam antes de agir. Precisamos capturar esse raciocínio para entender por que o agente escolheu determinada ação.

**4. Memória e contexto**

Muitos agentes utilizam [memória](/blog/memoria-em-agentes-de-ia) para lembrar passos anteriores ou conversas passadas. Precisamos observar o que o agente leu da memória e o que gravou na memória.

**5. Retries e erros**

Às vezes uma ferramenta falha e o agente tenta novamente. Devemos capturar cada retry e cada erro para saber onde o agente está encontrando dificuldades.

**6. A saída final**

Por fim, devemos capturar a resposta final que o agente entregou ao usuário, para que possamos verificar se ela foi correta e útil.

Quando capturamos todos esses elementos, obtemos uma visão completa do agente. Nada fica escondido.

Para aprender como agentes usam ferramentas, gerenciam memória e raciocinam passo a passo em uma tarefa, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Métricas Principais para Observabilidade em Agentes de IA

Capturar traces nos conta a história completa de cada execução. Mas também precisamos de números que possamos acompanhar ao longo do tempo. Esses números são chamados de métricas. Vejamos as principais métricas que devemos monitorar.

**Latência**

É o tempo que o agente leva para concluir uma tarefa. Devemos acompanhar o tempo total e também o tempo de cada etapa. Uma ferramenta lenta ou uma chamada lenta ao LLM pode tornar o agente inteiro lento.

**Uso de Tokens**

É a quantidade de tokens que o agente utiliza em cada tarefa. Tokens são os pequenos fragmentos de texto que o LLM lê e escreve. Mais tokens significam maior custo.

**Custo**

É o valor gasto em cada tarefa. Como agentes fazem muitas chamadas ao LLM, o custo pode crescer muito rápido. Por isso, precisamos acompanhá-lo de perto.

**Número de Passos**

Indica quantos passos o agente levou para concluir a tarefa. Se um agente executa passos demais, está desperdiçando tempo e dinheiro, ou ficou [preso em um loop](/blog/loop-de-agente-de-ia).

**Taxa de Sucesso de Chamadas de Ferramentas**

É o percentual de chamadas de ferramentas que tiveram sucesso. Uma taxa baixa indica que algo nas nossas ferramentas ou no nosso agente está quebrado em algum ponto.

**Taxa de Erros**

Indica com que frequência o agente encontra erros. Uma taxa de erros crescente é um alerta precoce de que algo está saindo do controle.

**Taxa de Sucesso da Tarefa**

É a métrica mais importante. Ela nos diz com que frequência o agente realmente conclui a tarefa de forma correta.

Agora conhecemos as métricas principais. Ao acompanhá-las ao longo do tempo, conseguimos perceber rapidamente quando nosso agente começa a piorar.

## Como a Observabilidade em Agentes de IA funciona

Agora, vamos entender como a observabilidade funciona na prática. O processo envolve algumas etapas simples.

**Etapa 1: Instrumentação**

Primeiro, adicionamos **instrumentação** ao nosso agente. Instrumentação significa adicionar pequenos trechos de código que registram o que o agente está fazendo em cada passo.

Em palavras simples, colocamos pequenos sensores em todos os pontos importantes do agente. Esses sensores anotam a entrada, a saída, o tempo gasto e eventuais erros.

A melhor parte é que a maioria dos frameworks modernos de agentes já vem com essa instrumentação embutida, então não precisamos escrever muito código por conta própria.

**Etapa 2: Coleta dos dados**

Conforme o agente executa, a instrumentação produz traces, spans e métricas. Esses dados são coletados e enviados para uma plataforma de observabilidade.

**Etapa 3: Armazenamento e conexão dos dados**

A plataforma armazena todos os spans e os conecta em traces completos. Assim, todos os passos de uma execução são agrupados em uma única história clara.

**Etapa 4: Visualização dos dados**

A plataforma exibe esses dados em um dashboard. Podemos ver cada trace como uma árvore de spans e clicar em qualquer span para inspecionar o prompt exato, a resposta, a entrada da ferramenta e a saída da ferramenta.

**Etapa 5: Alertas**

Por fim, configuramos alertas. Assim, se o custo subir de repente, a taxa de erros aumentar ou o agente ficar lento, somos notificados imediatamente.

Podemos visualizar todo esse fluxo abaixo:

```text
AGENTE DE IA  (com instrumentação)
│   registra cada passo
▼
Traces, Spans e Métricas
│   enviados para
▼
PLATAFORMA DE OBSERVABILIDADE
(armazena e conecta spans em traces completos)
│
├───────────────────┐
▼                   ▼
DASHBOARD           ALERTAS
(ver cada passo)    (notificam em caso de alto
                     custo, erros e lentidão)
```

Aqui percebemos que todo o fluxo é direto: registrar tudo, coletar, conectar, visualizar e gerar alertas.

Um padrão muito importante nesse ecossistema é o **OpenTelemetry**. O OpenTelemetry é um padrão open-source que define como traces, métricas e logs são coletados em um formato comum. Por ser um padrão compartilhado, podemos coletar os dados uma única vez e enviá-los para diversas ferramentas diferentes. É por isso que a maioria das plataformas de observabilidade oferece suporte ao OpenTelemetry.

O OpenTelemetry inclusive conta hoje com **convenções específicas de GenAI**. Elas definem nomes padronizados para atributos próprios de IA, como o nome do modelo, a quantidade de tokens e o custo. Assim, todas as ferramentas leem esses campos da mesma forma, sem precisarmos nos preocupar com cada ferramenta usando um nome diferente para a mesma informação.

Temos um programa completo sobre MLOps e LLMOps que aborda Monitoramento e Logging, Deploy de Modelos e Serving em profundidade — o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Ferramentas e Frameworks para Observabilidade em Agentes de IA

Agora, vamos conhecer algumas ferramentas populares que ajudam na Observabilidade em Agentes de IA. Não precisamos construir tudo do zero. Essas ferramentas já oferecem tracing, dashboards e alertas prontos para uso.

- **LangSmith** — Plataforma de observabilidade e avaliação criada pela equipe do [LangChain](/blog/como-funciona-langchain). Fornece traces detalhados de cada passo do agente.
- **Langfuse** — Plataforma open-source de observabilidade para aplicações de LLM e agentes. Captura traces, custos e métricas.
- **Arize Phoenix** — Ferramenta open-source para tracing e avaliação de aplicações de LLM, construída sobre OpenTelemetry.
- **OpenTelemetry** — Padrão aberto para coletar traces, métricas e logs em um formato unificado.
- **Laminar** — Plataforma open-source e nativa em OpenTelemetry, criada especificamente para rastrear agentes de longa duração, e não apenas chamadas isoladas de LLM.
- **Datadog e Grafana** — Plataformas tradicionais de observabilidade que agora também oferecem suporte ao monitoramento de LLMs e agentes.

Podemos escolher qualquer uma delas de acordo com o nosso caso de uso. Muitas oferecem suporte a OpenTelemetry, o que evita ficar preso a um único fornecedor.

**Fique por dentro:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Observabilidade vs Avaliação

Muitas pessoas confundem observabilidade com avaliação. Vamos esclarecer essa diferença, porque elas são distintas, mas trabalham juntas.

**A observabilidade nos diz o que o agente fez. A avaliação nos diz o quão bom ele foi.**

Em palavras simples, a observabilidade registra a história completa de cada execução. A avaliação, por sua vez, julga se aquela história teve um bom resultado.

Suponha que nosso agente de viagens reservou um voo. A observabilidade mostra cada passo que ele executou para fazer a reserva. A avaliação verifica se ele escolheu o voo mais barato, usou as datas corretas e concluiu a tarefa adequadamente.

Portanto, a observabilidade vem primeiro. Ela fornece os dados brutos. Em seguida, a avaliação usa esses dados para pontuar o agente.

Aqui fica claro que as duas caminham lado a lado. Sem observabilidade, não temos nada para avaliar. E sem avaliação, nossos dados de observabilidade não carregam julgamento de qualidade.

Se você quiser se aprofundar em como medimos a qualidade dos agentes, recomendo fortemente ler sobre [Avaliação de Agentes de IA](/blog/avaliacao-de-agentes-de-ia) como próximo passo.

## Desafios na Observabilidade em Agentes de IA

A Observabilidade em Agentes de IA é poderosa, mas traz alguns desafios dos quais precisamos estar cientes.

- **Alto volume de dados:** Agentes executam muitos passos, gerando uma quantidade enorme de dados de trace. Armazenar e pesquisar tudo isso pode se tornar caro.
- **Dados sensíveis:** Prompts e entradas de ferramentas podem conter informações privadas de usuários. Precisamos ter cuidado para ocultar ou mascarar esses dados sensíveis.
- **Comportamento não determinístico:** Como o agente segue um caminho diferente a cada vez, é difícil comparar duas execuções diretamente.
- **Custo da própria observabilidade:** Registrar tudo adiciona um pouco de tempo extra e custo. Precisamos equilibrar o quanto registramos.
- **Conectar os passos:** Em um agente complexo com vários [subagentes](/blog/subagentes-de-ia-como-funcionam), é difícil conectar todos os spans em um único trace limpo. É necessária uma boa instrumentação para manter a história completa.

## Melhores Práticas

Por fim, vamos conferir algumas melhores práticas para Observabilidade em Agentes de IA. Elas ajudam a extrair o máximo de valor.

- **Faça tracing de tudo desde o primeiro dia.** Não espere um problema acontecer para adicionar observabilidade. Adicione-a enquanto constrói o agente.
- **Capture prompts e respostas completos.** Não registre apenas "LLM chamado". Registre a entrada e a saída reais para conseguir depurar depois.
- **Use um padrão comum como OpenTelemetry.** Isso mantém sua arquitetura flexível e evita dependência de uma única ferramenta.
- **Monitore custo e tokens em cada execução.** Os custos de agentes crescem rápido, então acompanhe desde o início.
- **Mascare dados sensíveis.** Sempre oculte informações privadas de usuários antes de armazenar os traces.
- **Configure alertas.** Deixe que os alertas avisem você assim que algo quebrar.
- **Conecte observabilidade com avaliação.** Use os traces coletados para pontuar e melhorar seu agente.
- **Mantenha traces de execuções passadas.** Eles ajudam a identificar padrões e aprimorar o agente ao longo do tempo.

Seguindo essas práticas, sempre saberemos o que nosso agente está fazendo e por quê.

É assim que a Observabilidade em Agentes de IA transforma um agente misterioso de caixa-preta em um sistema claro e compreensível no qual podemos confiar, depurar e evoluir.

Agora entendemos o que é Observabilidade em Agentes de IA, por que precisamos dela, o que devemos observar, os conceitos fundamentais de traces e spans, as métricas que devemos acompanhar e as ferramentas que podemos usar para aplicá-la bem.

## Perguntas Frequentes

### Precisamos escrever o código de instrumentação por conta própria?

Na maioria das vezes, não. A maior parte dos frameworks modernos de agentes já possui instrumentação integrada, então não precisamos escrever muito código manualmente. A instrumentação consiste nos pequenos trechos de código que registram entrada, saída, tempo gasto e erros em cada etapa importante do agente.

### O que é mais importante para agentes de IA: logs, métricas ou traces?

Traces são o elemento mais importante para agentes de IA. Um agente executa tantos passos internamente que precisamos enxergar a jornada completa de uma requisição para compreender seu comportamento. Um trace mostra cada pensamento, cada chamada de ferramenta e cada chamada ao LLM de uma única tarefa.

### O que é uma sessão na observabilidade de agentes de IA?

Uma sessão é o agrupamento de todos os traces de uma conversa completa do usuário. Cada requisição enviada pelo usuário cria seu próprio trace, e cada trace contém vários spans. Portanto, uma sessão contém vários traces, e cada trace contém vários spans.

### Quando devemos adicionar observabilidade a um agente de IA?

Devemos adicioná-la desde o primeiro dia, ainda na fase de construção do agente. Não devemos esperar um problema aparecer primeiro. Fazer tracing de tudo desde o início garante que sempre teremos o registro completo de cada execução quando algo der errado.

### É seguro armazenar prompts completos nos traces?

Somente se mascararmos dados sensíveis antes. Prompts e entradas de ferramentas podem conter informações privadas dos usuários, por isso precisamos ocultá-las antes de salvar os traces. Ainda assim, continuamos capturando prompts e respostas completos, pois uma linha genérica como "LLM chamado" não basta para depurar problemas depois.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/ai-agent-observability).
