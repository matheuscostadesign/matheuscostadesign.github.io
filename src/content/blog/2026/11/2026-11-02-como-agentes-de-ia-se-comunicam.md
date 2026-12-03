---
title: "Comunicação entre Agentes de IA: protocolos, mensagens e padrões de coordenação"
description: "Agentes de IA se comunicam trocando mensagens para compartilhar informações, pedir ajuda e cooperar em tarefas. Entenda os principais padrões e protocolos."
slug: como-agentes-de-ia-se-comunicam
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/how-ai-agents-communicate.webp
imageCaption: "Padrões e protocolos de comunicação entre agentes de IA, incluindo comunicação direta, centralizada, broadcast e memória compartilhada."
comments: true
---

Agentes de IA se comunicam enviando mensagens uns aos outros para compartilhar informações, pedir ajuda e trabalhar juntos na conclusão de uma tarefa. Eles podem conversar diretamente, por meio de um coordenador central, por transmissão (broadcast) ou através de memória compartilhada.

Neste artigo, vamos aprender como agentes de IA se comunicam. Vamos entender por que eles precisam se comunicar, as principais maneiras pelas quais trocam informações, o formato de uma mensagem e os protocolos que fazem vários agentes trabalharem juntos para resolver tarefas complexas.

Abordaremos os seguintes tópicos:

- O que é comunicação entre agentes?
- Por que os agentes precisam se comunicar?
- O que os agentes precisam para se comunicar
- Como uma mensagem flui entre agentes
- As formas como agentes de IA se comunicam
- Comunicação Direta
- Comunicação Centralizada
- Comunicação por Broadcast
- Comunicação por Memória Compartilhada
- Como é uma mensagem na prática
- As regras que os agentes seguem para conversar
- Desafios na comunicação entre agentes
- Boas Práticas

## O que é comunicação entre agentes?

**Comunicação entre agentes é a forma como dois ou mais agentes de IA enviam mensagens entre si para compartilhar informações, pedir ajuda e trabalhar juntos para concluir uma tarefa.**

Antes de avançar, vamos relembrar rapidamente [o que é um agente de IA](/blog/o-que-e-agente-de-ia-como-funciona). Um agente de IA é um sistema que usa um LLM para pensar, planejar e executar ações a fim de concluir uma tarefa em nosso nome. Agora, quando temos muitos desses agentes, eles precisam conversar entre si — e essa troca é o que chamamos de comunicação entre agentes.

Em palavras simples, um agente sozinho consegue fazer apenas até certo ponto. Uma tarefa real frequentemente exige vários agentes, cada um sendo bom em uma coisa. Um agente busca informações. Outro agente escreve a resposta. Outro agente revisa a resposta. Para que todos trabalhem juntos, eles precisam compartilhar seu progresso e passar resultados uns aos outros.

Digamos que estamos construindo um planejador de viagens. Um agente encontra os voos. Um agente encontra os hotéis. Um agente encontra as atividades locais. Um agente principal coleta tudo isso e monta o plano final da viagem. Nada disso funciona se os agentes não conseguirem passar informações uns para os outros. É aí que entra a comunicação entre agentes.

Pense nisso como uma equipe em um escritório. Uma pessoa cuida do design, outra cuida do código, outra cuida dos testes. Elas conversam por mensagens, e-mails e reuniões. Sem essa comunicação, a equipe não consegue entregar um produto. Da mesma forma, agentes de IA precisam de um meio limpo de comunicação para concluir uma tarefa juntos.

## Por que os agentes precisam se comunicar?

Um agente único consegue lidar com uma tarefa simples. Porém, tarefas reais são grandes e possuem muitas partes. Dividimos uma tarefa grande em partes menores e entregamos cada parte a um agente especializado. Agora, esses agentes precisam compartilhar seu trabalho. É por isso que os agentes precisam se comunicar.

Estes são os principais motivos pelos quais agentes precisam se comunicar:

- Para permitir que cada agente foque em uma única função e fique excelente nela.
- Para passar a saída de um agente como entrada para outro agente.
- Para permitir que agentes peçam ajuda uns aos outros quando ficam travados.
- Para dividir uma tarefa grande em tarefas menores distribuídas entre vários agentes.
- Para permitir que agentes trabalhem em paralelo e terminem mais rápido.
- Para permitir que agentes revisem e corrijam o trabalho uns dos outros.
- Para construir sistemas maiores onde muitos agentes atuam como uma equipe.

Sem comunicação, cada agente trabalha sozinho dentro da sua própria caixa. Com comunicação, os agentes se tornam uma equipe capaz de resolver problemas muito maiores em conjunto.

Temos um artigo detalhado sobre [Sistemas Multiagentes](/blog/sistemas-multiagentes-ia) que explica como esses agentes são organizados em uma equipe funcional.

## O que os agentes precisam para se comunicar

Antes de aprender como os agentes se comunicam, precisamos conhecer os componentes principais que tornam isso possível:

- **Remetente (Sender)** — O agente que cria e envia a mensagem.
- **Destinatário (Receiver)** — O agente que recebe a mensagem e age sobre ela.
- **Mensagem (Message)** — A informação propriamente dita que está sendo compartilhada, como uma pergunta, um resultado ou uma instrução.
- **Protocolo (Protocol)** — O conjunto acordado de regras que define o formato da mensagem e como ela é enviada. Ambos os agentes precisam seguir o mesmo protocolo.
- **Canal (Channel)** — O caminho pelo qual a mensagem viaja, como uma chamada de rede, uma fila ou uma memória compartilhada.
- **Contexto Compartilhado (Shared Context)** — A memória ou estado comum que os agentes podem ler e no qual podem escrever.

Esses são os blocos de construção. Os agentes combinam essas peças para que as mensagens fluam de forma limpa de um agente para outro.

## Como uma mensagem flui entre agentes

Agora vamos ver como uma mensagem realmente flui de um agente para outro, passo a passo:

- **Passo 1:** O Agente A conclui sua parte da tarefa e prepara uma mensagem.
- **Passo 2:** O Agente A formata a mensagem seguindo o protocolo acordado.
- **Passo 3:** O Agente A envia a mensagem ao Agente B através do canal.
- **Passo 4:** O Agente B recebe a mensagem e faz a leitura.
- **Passo 5:** O Agente B realiza o seu trabalho usando as informações contidas na mensagem.
- **Passo 6:** O Agente B envia uma resposta ou passa uma nova mensagem para o próximo agente.
- **Passo 7:** Esse ciclo continua até que a tarefa completa seja concluída.

Podemos visualizar esse fluxo assim:

```text
   requisição:   Agente A  ──▶  Canal  ──▶  Agente B
   resposta:     Agente A  ◀──  Canal  ◀──  Agente B
```

Aqui podemos ver que o Agente A formata a mensagem e a envia pelo canal ao Agente B, e a resposta do Agente B retorna pelo mesmo canal. Em cada etapa, um agente também pode gravar a mensagem em memória compartilhada, registrá-la em log e verificá-la por segurança. Esse fluxo de ida e volta de mensagens é o coração de como os agentes se comunicam.

Agora é hora de conhecer as principais formas pelas quais os agentes se comunicam.

## As formas como agentes de IA se comunicam

Existem quatro formas principais de comunicação entre agentes de IA. Nós utilizamos esses padrões repetidamente, e vamos estudar cada um em detalhes:

- **Comunicação Direta** — Um agente fala diretamente com outro agente.
- **Comunicação Centralizada** — Um agente principal fica no meio e roteia todas as mensagens.
- **Comunicação por Broadcast** — Um agente envia uma mensagem para vários agentes ao mesmo tempo.
- **Comunicação por Memória Compartilhada** — Os agentes se comunicam através de uma memória comum em vez de mensagens diretas.

Em projetos reais, combinamos vários desses padrões dentro do mesmo sistema. Agora vamos analisar cada um.

## Comunicação Direta

**Comunicação Direta significa que um agente envia uma mensagem diretamente para outro agente, sem ninguém no meio.**

A melhor maneira de aprender isso é com um exemplo. Digamos que temos um agente de pesquisa e um agente de redação. O agente de pesquisa encontra os fatos e os envia diretamente para o agente de redação. O agente de redação usa esses fatos para escrever o artigo e, se precisar de mais dados, envia uma solicitação diretamente de volta ao agente de pesquisa.

Podemos visualizar assim:

```text
Agente de Pesquisa  ◀───────▶  Agente de Redação
```

Aqui os dois agentes conversam diretamente um com o outro, nos dois sentidos. Não há gerente no meio. Essa é a forma mais simples de comunicação entre agentes.

**Vantagens:**

- Simples de configurar e entender.
- Rápida, porque não há nenhuma camada extra no meio.

**Desvantagens:**

- Difícil de gerenciar quando há muitos agentes, pois cada agente precisa saber como alcançar todos os outros.
- Se adicionarmos um novo agente, precisamos conectá-lo manualmente a todos os demais.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalha hoje, com dedicação você pode migrar para estes cargos:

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

Isso resume a Comunicação Direta. Agora vamos aprender sobre Comunicação Centralizada.

## Comunicação Centralizada

**Comunicação Centralizada significa que um agente principal fica no meio, e todos os outros agentes falam com esse agente principal em vez de conversarem diretamente entre si.**

O agente principal costuma ser chamado de [orquestrador](/blog/orquestracao-de-ia-padroes) ou gerente. Ele recebe mensagens, decide qual agente deve agir em seguida e roteia a mensagem para o agente certo.

Digamos que estamos construindo um sistema de suporte ao cliente. O agente principal lê a pergunta do usuário. Se for uma dúvida de cobrança, o agente principal a envia ao agente de cobrança. Se for uma dúvida técnica, o agente principal a envia ao agente técnico. O agente de cobrança e o agente técnico nunca conversam entre si — eles falam apenas com o agente principal.

Podemos visualizar assim:

```text
                 ┌──────────────────┐
   Usuário ◀──▶  │ Agente Principal │
                 └──────────────────┘
                   ▲              ▲
                   │              │
                   ▼              ▼
               Agente de       Agente
               Cobrança        Técnico
```

Aqui o agente principal é o cérebro que controla o fluxo de todas as mensagens. Observe que todas as setas apontam nos dois sentidos, pois cada agente recebe trabalho do agente principal e devolve o resultado para ele.

**Vantagens:**

- Fácil de gerenciar, pois todas as mensagens passam por um único lugar.
- Fácil de adicionar um novo agente, porque só precisamos conectá-lo ao agente principal.
- Fácil de registrar em log e monitorar, pois todas as mensagens passam por um ponto central.

**Desvantagens:**

- O agente principal pode se tornar um gargalo se houver tráfego excessivo.
- Se o agente principal falhar, o sistema inteiro falha.

É assim que funciona a Comunicação Centralizada. Agora vamos para a Comunicação por Broadcast.

## Comunicação por Broadcast

**Comunicação por Broadcast significa que um agente envia a mesma mensagem para vários agentes ao mesmo tempo, e qualquer agente interessado pode agir sobre ela.**

Isso também é chamado de padrão publish-subscribe (publicação-assinatura). Um agente publica uma mensagem. Vários agentes assinam aquele tipo de mensagem. Quando a mensagem é publicada, todos os agentes assinantes a recebem.

Digamos que estamos construindo um sistema de notícias. Um agente publica um novo artigo. Um agente de resumo, um agente de tradução e um agente de verificação de fatos assinam novos artigos. No momento em que o artigo é publicado, todos os três agentes o recebem e iniciam seu trabalho em paralelo.

Podemos visualizar assim:

```text
                                         ┌──▶ Agente de Resumo
   Agente de Notícias ──▶ [Broker] ──────┼──▶ Agente de Tradução
   (Publicador)                          └──▶ Agente de Verificação de Fatos
```

Aqui o remetente não envia a mensagem diretamente para os agentes. Ele apenas publica a mensagem no broker, e o broker a entrega a cada agente assinante. É por isso que o remetente não precisa saber quem está ouvindo.

**Vantagens:**

- Muito flexível, porque o remetente não precisa conhecer os destinatários.
- Fácil de adicionar novos agentes, pois basta assinarem as mensagens de seu interesse.
- Excelente para executar muitos agentes em paralelo.

**Desvantagens:**

- Mais difícil de rastrear qual agente fez o quê.
- Pode gerar muito tráfego se muitos agentes escutarem muitas mensagens.

Isso resume a Comunicação por Broadcast. Agora é hora de aprender sobre a Comunicação por Memória Compartilhada.

## Comunicação por Memória Compartilhada

**Comunicação por Memória Compartilhada significa que os agentes não enviam mensagens diretamente uns aos outros. Em vez disso, eles leem e escrevem em uma memória comum que todos conseguem acessar.**

Essa memória comum costuma ser chamada de blackboard (quadro-negro). Um agente escreve seu resultado no blackboard. Outro agente lê esse resultado, faz o seu trabalho e escreve seu próprio resultado de volta. Isso continua até que a tarefa esteja concluída.

Digamos que estamos resolvendo um problema matemático complexo com vários agentes. O primeiro agente escreve os valores conhecidos no blackboard. O segundo agente lê esses valores, resolve uma parte e escreve a resposta parcial. O terceiro agente lê a resposta parcial e conclui a solução. Nenhum agente envia uma mensagem direta — todos se comunicam pelo blackboard compartilhado.

Podemos visualizar assim:

```text
   Agente 1 ◀──▶ ┌─────────────────────────┐ ◀──▶ Agente 2
                 │  Memória Compartilhada  │
                 │       (Blackboard)      │
   Agente 3 ◀──▶ └─────────────────────────┘ ◀──▶ Agente 4
```

Aqui a memória compartilhada é o ponto único onde todo o trabalho converge. Todas as setas apontam nos dois sentidos, porque cada agente lê do blackboard e escreve de volta nele.

**Vantagens:**

- Os agentes não precisam conhecer uns aos outros, apenas a memória compartilhada.
- Fácil de adicionar novos agentes que leem e escrevem na mesma memória.
- Excelente para tarefas em que vários agentes constroem um mesmo resultado crescente.

**Desvantagens:**

- Precisamos tratar o caso em que dois agentes escrevem ao mesmo tempo.
- A memória compartilhada pode ficar bagunçada se muitos agentes escreverem nela sem regras.

Dessa forma, podemos usar a Comunicação por Memória Compartilhada para permitir que muitos agentes trabalhem juntos no mesmo problema.

Agora que aprendemos os quatro padrões, vou reuni-los em uma tabela para facilitar sua compreensão e ajudar você a decidir qual usar no seu caso.

| Padrão | Como os agentes conversam | Analogia do mundo real | Melhor para |
| --- | --- | --- | --- |
| Direta | Um agente para outro, sem intermediário | Duas pessoas conversando frente a frente | Poucos agentes em um fluxo fixo |
| Centralizada | Todos os agentes falam com um agente principal | Um gerente distribuindo tarefas | Controle claro e facilidade de log |
| Broadcast | Um agente envia para vários ao mesmo tempo | Um professor anunciando para uma turma | Muitos agentes reagindo em paralelo |
| Memória Compartilhada | Agentes leem e escrevem em uma memória comum | Um quadro branco onde todos escrevem | Muitos agentes construindo um único resultado |

Em projetos reais, frequentemente misturamos esses padrões. Por exemplo, um agente principal pode usar Comunicação Centralizada para controlar o fluxo geral e decidir qual agente executa em seguida. Depois, dentro de uma dessas etapas, um grupo de agentes pode usar Comunicação por Memória Compartilhada para ler e escrever os mesmos dados enquanto colaboram. A combinação ideal depende do caso de uso.

Para aprender como projetar esses padrões de comunicação em sistemas reais — Sistemas Multiagentes, Orquestração e Roteamento e Arquitetura de Agentes — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como é uma mensagem na prática

Agora, a próxima grande pergunta é: como realmente se parece uma mensagem entre dois agentes? A resposta é que uma mensagem geralmente é um pequeno bloco estruturado de dados que ambos os agentes conseguem entender.

Uma boa mensagem costuma ter os seguintes campos:

- **Sender (Remetente)** — Qual agente enviou a mensagem.
- **Receiver (Destinatário)** — Para qual agente a mensagem se destina.
- **Type (Tipo)** — A natureza da mensagem, como uma requisição, um resultado ou um erro.
- **Content (Conteúdo)** — A informação em si, como a pergunta, a resposta ou os dados.
- **Context (Contexto)** — Informações extras que ajudam o destinatário, como o ID da tarefa ou o histórico anterior.

Uma mensagem simples pode se parecer com o exemplo abaixo. Ela está escrita em JSON, que é apenas um formato de texto simples usado para armazenar dados de forma clara e legível.

```text
{
  "sender": "research_agent",
  "receiver": "writing_agent",
  "type": "result",
  "content": "Aqui estão os cinco fatos principais sobre o tema...",
  "context": {
    "task_id": "trip-123",
    "step": "research"
  }
}
```

Aqui podemos ver que a mensagem informa claramente quem a enviou, para quem ela vai, qual é o seu tipo e o que ela contém. Como o formato é fixo, ambos os agentes conseguem lê-la sem confusão. É por isso que um formato de mensagem claro é tão importante quando agentes se comunicam.

**Fique por dentro:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## As regras que os agentes seguem para conversar

Um protocolo é o conjunto acordado de regras que todos os agentes seguem para conversar entre si. Ambos os agentes precisam seguir o mesmo protocolo, exatamente como duas pessoas precisam falar o mesmo idioma para se entenderem.

Estes são alguns protocolos e padrões populares:

- **[MCP (Model Context Protocol)](/blog/o-que-e-mcp-model-context-protocol)** — Um padrão aberto que conecta agentes e modelos a ferramentas e fontes de dados de maneira uniforme. Ele ajuda um agente a usar ferramentas externas sem código customizado para cada uma.
- **A2A (Agent2Agent Protocol)** — Um padrão criado para que agentes conversem com outros agentes, mesmo quando construídos por equipes ou empresas diferentes.
- **APIs HTTP e REST** — A abordagem clássica, na qual um agente chama a API de outro agente pela rede.
- **Filas de Mensagens (Message Queues)** — Ferramentas como Kafka ou RabbitMQ que permitem que agentes enviem mensagens por meio de uma fila, dispensando que remetente e destinatário estejam online ao mesmo tempo.

Um ponto positivo a observar é que esse ecossistema está convergindo, não se fragmentando. Tanto o MCP quanto o A2A agora estão sob a Linux Foundation e trabalham juntos: usamos MCP para conectar um agente às suas ferramentas e usamos A2A para conectar um agente a outro agente. Assim, em vez de cada equipe criar suas próprias regras, temos padrões comuns que todos podem compartilhar. Há mais um padrão aberto que vale conhecer aqui, chamado OKF, que descreve o que nossos dados e sistemas realmente significam, para que o agente saiba o que está vendo assim que um protocolo o conecta. Temos um artigo detalhado sobre [O que é OKF (Open Knowledge Format)?](/blog/o-que-e-okf-open-knowledge-format) que cobre isso de ponta a ponta.

Não precisamos escolher apenas uma opção. Podemos usar uma chamada de API simples para dois agentes dentro do mesmo sistema e um protocolo padrão como o A2A quando agentes de empresas diferentes precisam conversar. A escolha certa depende do nosso caso de uso.

Se você quiser se aprofundar em protocolos como o Model Context Protocol (MCP) e na arquitetura multiagente completa, temos um programa dedicado a isso — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Desafios na comunicação entre agentes

Estes são os principais desafios:

- **Formatos diferentes** — Se dois agentes usam formatos de mensagem diferentes, eles não se entendem. Precisamos de um protocolo comum.
- **Perda de mensagens** — Uma mensagem pode se perder na rede. Precisamos planejar retentativas e confirmações.
- **Latência** — Cada mensagem adiciona atraso. Quanto mais os agentes conversam, mais lento o sistema fica.
- **Loops** — Dois agentes podem ficar enviando mensagens de um lado para o outro indefinidamente. Precisamos adicionar limites para interromper loops infinitos.
- **Informações incorretas** — Um agente pode enviar informações erradas ou inventadas, e o próximo agente vai confiar nelas. Um único erro pode se espalhar por todos os agentes.
- **Segurança** — Uma mensagem maliciosa pode induzir um agente a realizar algo prejudicial. Precisamos validar todas as mensagens.
- **Ordem das mensagens** — As mensagens podem chegar fora de ordem. Precisamos tratar isso para que os agentes não ajam sobre informações desatualizadas.
- **[Observabilidade](/blog/observabilidade-em-agentes-de-ia)** — Com muitas mensagens fluindo em várias direções, fica difícil saber o que está acontecendo dentro do sistema.

Agora que conhecemos os desafios, é hora de aprender as boas práticas que nos ajudam a resolvê-los.

## Boas Práticas

Estas são as boas práticas para comunicação entre agentes:

- **Use um protocolo comum** — Escolha um protocolo e faça todos os agentes segui-lo. Isso elimina ambiguidades e garante que os agentes se entendam.
- **Mantenha as mensagens pequenas e claras** — Uma mensagem deve carregar apenas o que o destinatário precisa. Mensagens menores são mais rápidas e mais fáceis de depurar.
- **Defina um número máximo de mensagens** — Sempre estabeleça um limite de quantas mensagens podem trafegar para uma única tarefa. Isso impede loops infinitos entre agentes.
- **Valide todas as mensagens** — Verifique cada mensagem recebida antes de agir sobre ela. Isso protege o sistema contra mensagens inválidas ou maliciosas.
- **Registre todas as mensagens em log** — Registre quem enviou o quê, quando e para quem. Você precisará desses logs para depurar e melhorar o sistema.
- **Lide com falhas com resiliência** — Planeje para mensagens perdidas, timeouts e retentativas. Um sistema confiável espera falhas e se recupera delas.
- **Dê a cada agente uma única função clara** — Quando cada agente tem uma responsabilidade bem focada, as mensagens permanecem simples e o sistema continua limpo.
- **Mantenha um contexto compartilhado** — Armazene o estado da tarefa em um local compartilhado para que todos os agentes trabalhem com as mesmas informações atualizadas.
- **Mantenha humanos no loop para ações críticas** — Para ações de alto risco, como realizar um pagamento ou enviar um e-mail, peça aprovação humana antes da execução.

É assim que agentes de IA se comunicam.

## Perguntas Frequentes

### Qual é a diferença entre MCP e A2A?

O MCP conecta um agente às suas ferramentas, enquanto o A2A conecta um agente a outro agente. O MCP é um padrão aberto que liga agentes e modelos a ferramentas e fontes de dados de maneira padronizada. O A2A foi criado para que agentes conversem entre si, mesmo quando desenvolvidos por equipes ou empresas diferentes. Ambos agora fazem parte da Linux Foundation e trabalham em conjunto.

### Podemos misturar diferentes padrões de comunicação entre agentes em um mesmo sistema?

Sim. Em projetos reais, frequentemente misturamos esses padrões. Por exemplo, um agente principal pode usar Comunicação Centralizada para controlar o fluxo geral e decidir qual agente executa em seguida. Depois, em uma dessas etapas, um grupo de agentes pode usar Comunicação por Memória Compartilhada para ler e escrever os mesmos dados. A combinação ideal depende do caso de uso.

### A Comunicação Direta é uma boa escolha quando temos muitos agentes?

Não. A Comunicação Direta é simples e rápida, mas fica difícil de gerenciar com muitos agentes, pois cada agente precisa saber como alcançar todos os demais. Adicionar um novo agente exige conectá-lo manualmente a todos os outros. A Comunicação Centralizada é mais fácil de gerenciar nesse cenário, pois só precisamos conectar o novo agente ao agente principal.

### Como impedir que dois agentes de IA fiquem trocando mensagens para sempre?

Definimos um número máximo de mensagens que podem trafegar em uma única tarefa. Dois agentes podem ficar enviando mensagens de ida e volta indefinidamente, e esse limite interrompe loops infinitos. Registrar cada mensagem em log também ajuda a ver quem enviou o quê, quando e para quem, facilitando a depuração desse tipo de problema.

### O que acontece se um agente enviar uma informação errada para outro agente?

O próximo agente vai confiar nessa informação, e um único erro pode se espalhar por todos os agentes. Uma mensagem maliciosa pode até induzir um agente a executar algo prejudicial. É por isso que precisamos validar toda mensagem recebida antes de agir sobre ela e manter humanos no loop para ações críticas, como fazer um pagamento ou enviar um e-mail.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-ai-agents-communicate).
