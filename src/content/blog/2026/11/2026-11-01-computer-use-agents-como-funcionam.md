---
title: "Computer-Use Agents: como funcionam agentes que operam interfaces gráficas"
description: "Um Computer-Use Agent é um programa de IA que opera um computador como um humano: observa a tela, move o mouse, clica e digita para concluir um objetivo."
slug: computer-use-agents-como-funcionam
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/how-do-computer-use-agents-work.webp
imageCaption: "Diagrama ilustrativo de Computer-Use Agents operando interfaces gráficas através do ciclo perceber, pensar e agir."
comments: true
---

Um Computer-Use Agent (agente de uso de computador) é um programa de IA capaz de operar um computador da mesma forma que um ser humano. Ele olha para a tela, move o mouse, clica em botões e digita no teclado para concluir o objetivo que lhe entregamos.

Neste artigo, vamos aprender como funcionam os Computer-Use Agents.

Vamos abordar os seguintes tópicos:

- O que é um Computer-Use Agent?
- Por que precisamos de um Computer-Use Agent?
- O loop perceber, pensar e agir
- Como o agente enxerga a tela?
- Como o agente decide o que fazer?
- Como o agente executa ações?
- Passo a passo completo com um exemplo
- O system prompt e as ferramentas
- Segurança e guardrails
- Limitações dos Computer-Use Agents
- Conclusão

## O que é um Computer-Use Agent?

Um **Computer-Use Agent** é um programa de IA que consegue operar um computador da mesma maneira que um humano. Ele observa a tela, movimenta o mouse, clica em botões e digita no teclado.

Em palavras simples, nós entregamos um objetivo em linguagem natural e ele utiliza o computador para cumprir esse objetivo.

Vamos decompor o nome para deixar tudo claro:

> Computer-Use Agent = Computer (Computador) + Use (Uso) + Agent (Agente)

- **Computer** é a máquina com tela, mouse e teclado.
- **Use** significa que ele realmente opera essa máquina, exatamente como nós fazemos.
- **Agent** significa que ele age por conta própria para alcançar um objetivo, passo a passo, sem que precisemos guiar cada clique.

Portanto, um Computer-Use Agent é uma IA que usa um computador em nosso nome para concluir uma tarefa.

Suponha que digamos a ele: "Abra o navegador e reserve uma mesa para duas pessoas às 19h." O agente encontrará o ícone do navegador, clicará nele, digitará o endereço do site, preencherá o formulário e clicará no botão de reservar. Não escrevemos nenhuma linha de código para esses cliques — apenas fornecemos o objetivo em palavras simples.

Temos um artigo detalhado sobre [o que é um Agente de IA e como funciona](/blog/o-que-e-agente-de-ia-como-funciona) que explica o conceito desde os fundamentos.

## Por que precisamos de um Computer-Use Agent?

Antes dos Computer-Use Agents, automatizar uma tarefa em um computador era algo difícil para nós.

Suponha que quiséssemos um programa para reservar aquela mesa automaticamente. Tínhamos duas abordagens antigas, e ambas apresentavam problemas.

**Abordagem 1: Escrever um script para cada passo.**

Escrevemos um código que diz: clique aqui, digite isto, clique ali. Isso só funciona se a tela nunca mudar. No instante em que o site altera o layout, o script quebra. O botão muda de lugar e nosso código clica no ponto errado.

O problema dessa abordagem é que ela é frágil e quebra facilmente. Vamos ver como a abordagem seguinte tentava resolver essa questão.

**Abordagem 2: Usar uma conexão especial chamada API.**

Uma **API** é uma porta direta que um site ou aplicativo oferece para que programas conversem com ele. É confiável e rápida. Mas existe um porém: nem todo site ou aplicativo oferece essa porta.

O problema dessa abordagem é que a maioria dos aplicativos não disponibiliza essa interface. Assim, ficamos travados nesses aplicativos.

É aí que o Computer-Use Agent entra em cena para resolver o problema.

O Computer-Use Agent não precisa de uma porta especial. Ele usa a mesma tela, o mesmo mouse e o mesmo teclado que nós usamos. Se um humano consegue fazer a tarefa olhando para a tela, o agente também consegue. Essa é a grande sacada — e ela facilita muito a nossa vida.

Para os aplicativos que de fato oferecem essa porta, um padrão aberto chamado MCP agora fornece ao modelo uma maneira única e padronizada de acessá-los, o que continua sendo muito mais confiável do que clicar em uma tela. Temos um artigo completo sobre [o que é MCP (Model Context Protocol)](/blog/o-que-e-mcp-model-context-protocol) que explica isso em profundidade.

## O loop perceber, pensar e agir

Todo Computer-Use Agent funciona em um ciclo simples. Podemos chamá-lo de [**loop perceber, pensar e agir**](/blog/loop-de-agente-de-ia).

Em palavras simples, o agente repete continuamente três etapas até que a tarefa seja concluída:

- **Perceber (Perceive):** Olhar para a tela atual.
- **Pensar (Think):** Decidir qual será a próxima ação única.
- **Agir (Act):** Executar essa ação no computador.

Depois de agir, a tela muda. Então o agente olha novamente, pensa novamente e age novamente. O loop continua até que o objetivo seja alcançado. Não se preocupe: vamos estudar cada uma dessas três etapas em detalhes.

Podemos visualizar o fluxo abaixo:

```text
        +-------------------------------+
        |                               |
        v                               |
   +-----------+   +-----------+   +-----------+
   |  Perceber |-->|  Pensar   |-->|   Agir    |
   |  (ver a   |   | (decidir  |   | (clicar,  |
   |   tela)   |   |  próxima  |   |  digitar, |
   |           |   |   ação)   |   |   rolar)  |
   +-----------+   +-----------+   +-----------+
        ^                               |
        |       a tela muda, então      |
        +------ olha novamente ---------+

   O loop se repete até o objetivo ser alcançado.
```

Aqui podemos ver que as três etapas formam um círculo. O agente vai de `Perceber` para `Pensar` e para `Agir`; em seguida a tela muda, então ele volta para `Perceber` e inicia uma nova rodada. O loop continua girando até que o objetivo seja atingido.

Vamos entender esse loop com uma analogia simples.

Considere uma pessoa jogando videogame. Ela olha para a tela, decide pular e aperta o botão de pulo. A tela atualiza, então ela olha novamente e decide o próximo movimento. Um Computer-Use Agent funciona exatamente como essa pessoa.

Vamos comparar o loop do agente com o jogador humano em uma tabela para facilitar a compreensão.

| Etapa | Jogador Humano | Computer-Use Agent |
| --- | --- | --- |
| Perceber | Os olhos observam a tela | Tira uma captura de tela (screenshot) |
| Pensar | O cérebro decide o próximo movimento | O modelo de IA decide a próxima ação |
| Agir | A mão aperta o botão | Envia um clique ou tecla para o computador |

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para papéis como:

- Engenheiro de IA (AI Engineer)
- Forward Deployed Engineer
- Engenheiro de Agentes de IA (AI Agent Engineer)
- Harness Engineer
- Engenheiro de IA de Voz (Voice AI Engineer)
- Arquiteto de IA (AI Architect)
- Engenheiro de LLM (LLM Engineer)
- Engenheiro de Inferência de LLM (LLM Inference Engineer)
- Engenheiro de IA Generativa (Gen AI Engineer)
- Engenheiro de MLOps (MLOps Engineer)
- Engenheiro de ML (ML Engineer)
- Engenheiro de Deep Learning (Deep Learning Engineer)

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School ajuda você a chegar lá.

Agora que entendemos o loop central, vamos analisar cada uma dessas três etapas em detalhes.

## Como o agente enxerga a tela?

O agente não consegue olhar para a tela com olhos como nós fazemos. Por isso, o sistema tira uma **captura de tela (screenshot)** — uma imagem da tela naquele exato momento — e envia essa imagem para o modelo de IA.

Em palavras simples, a captura de tela é a visão do agente.

O modelo de IA usado aqui é um [**modelo de visão**](/blog/ia-multimodal-como-funciona). Um modelo de visão consegue analisar uma imagem e entender o que há dentro dela. Ele consegue ler os textos exibidos, localizar botões e compreender o layout da interface.

Mas há um detalhe importante: o modelo precisa saber a posição exata dos elementos na tela para conseguir clicar neles.

Uma tela é medida em **pixels**, que são os minúsculos pontos que formam a imagem. Cada ponto na tela possui um endereço representado por dois números: a posição horizontal e a posição vertical. Escrevemos esse endereço como `(x, y)`.

Assim, quando o modelo analisa a captura de tela, ele encontra o botão e informa o seu endereço — por exemplo, `(640, 400)`. Esse endereço diz ao computador exatamente onde clicar.

Vamos visualizar isso abaixo:

```text
   Tela (medida em pixels)

   (0,0)                                 (1280,0)
     +---------------------------------------+
     |                                       |
     |           +--------------+            |
     |           |    Buscar    | <-- botão em (640, 400)
     |           +--------------+            |
     |                                       |
     |  [navegador]                          |
     |   ícone em (50, 760)                  |
     +---------------------------------------+
   (0,800)                             (1280,800)

   x cresce para a direita -->
   y cresce para baixo     v
```

Aqui podemos ver que cada ponto da tela tem um endereço escrito como `(x, y)`. O valor de `x` aumenta conforme avançamos para a direita, e o valor de `y` aumenta conforme descemos. O modelo lê a captura de tela, encontra o botão `Buscar` e informa o endereço `(640, 400)` para que o computador saiba exatamente onde clicar.

Alguns agentes também leem uma lista textual oculta de tudo o que existe na tela, chamada **árvore de acessibilidade (accessibility tree)**. Em termos simples, trata-se de uma lista direta que informa: "Existe um botão chamado Buscar nesta posição." Isso ajuda o agente a encontrar botões sem precisar adivinhar. Muitos agentes utilizam a captura de tela e essa lista em conjunto.

É assim que o agente enxerga e localiza elementos na tela.

Se você quiser se aprofundar em como um único modelo lê uma imagem e raciocina sobre ela em texto — IA Multimodal e Fundamentos de LLMs —, o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School aborda esse tema em detalhes.

## Como o agente decide o que fazer?

Agora que o agente consegue enxergar, ele precisa decidir a próxima ação. Essa é a etapa de **pensar**.

Aqui entra em cena um tipo especial de modelo de IA. Ele é construído sobre um **Large Language Model (LLM)**, uma IA treinada para compreender linguagem e raciocinar com ela. Unimos essa capacidade linguística ao modelo de visão da etapa anterior. Dessa forma, o mesmo modelo consegue tanto enxergar a tela quanto raciocinar em palavras sobre o próximo passo.

Fornecemos três informações ao modelo:

- **O objetivo:** o que queremos, em linguagem natural.
- **A captura de tela atual:** como a tela está neste exato momento.
- **O histórico:** as ações já executadas até agora.

O modelo analisa os três itens e responde a uma única pergunta: "Qual é a única próxima ação que me aproxima mais do objetivo?"

O raciocínio do modelo funciona assim: "O objetivo é reservar uma mesa. A tela mostra uma área de trabalho com um navegador. O navegador está fechado. Portanto, minha próxima ação é clicar no ícone do navegador em `(50, 760)`."

O modelo não decide todos os passos de uma vez. Ele decide apenas o próximo passo. Isso é fundamental porque, depois da ação, a tela muda, e a nova captura de tela pode ser diferente do que o modelo esperava. Decidir um passo de cada vez mantém o agente flexível.

É assim que o agente pensa.

## Como o agente executa ações?

Agora chegamos à etapa de **agir**. O modelo decidiu uma ação em palavras. Mas palavras sozinhas não clicam em um mouse. Por isso, o sistema traduz a decisão do modelo em um comando real para o computador.

O agente pode executar um pequeno conjunto de ações básicas — exatamente as mesmas ações que fazemos todos os dias:

- `click(x, y)` para clicar em uma posição.
- `type("algum texto")` para digitar texto.
- `scroll(direcao)` para rolar a página para cima ou para baixo.
- `key("Enter")` para pressionar uma tecla especial.
- `screenshot()` para tirar uma nova captura da tela.

O modelo retorna sua escolha em um formato limpo e estruturado para que o sistema consiga lê-la facilmente. Esse formato se chama **JSON**, uma maneira simples de escrever dados usando rótulos e valores para que um programa consiga interpretá-los. Veja abaixo um exemplo do que o modelo retorna:

```json
{
  "reasoning": "O navegador está fechado. Vou abri-lo primeiro.",
  "action": "click",
  "x": 50,
  "y": 760
}
```

Aqui vemos que o modelo devolveu três informações úteis. O campo `reasoning` explica por que ele escolheu essa ação, o que nos ajuda a auditar e confiar no processo. O campo `action` é `click`. Os campos `x` e `y` indicam o endereço na tela onde o clique deve acontecer.

O sistema lê esse JSON e executa um clique real do mouse em `(50, 760)`. O navegador abre, uma nova captura de tela é tirada e o loop continua.

É assim que o agente transforma uma decisão em uma ação real no computador.

## Passo a passo completo com um exemplo

A melhor maneira de aprender isso é acompanhando um exemplo prático. Suponha que nosso objetivo seja: "Pesquisar a previsão do tempo em Londres."

Vamos percorrer o loop passo a passo.

**Passo 1:** O sistema tira uma captura de tela. A tela mostra uma área de trabalho com o ícone de um navegador. O modelo pensa: "Preciso de um navegador. Vou clicar no ícone do navegador." Ele retorna uma ação de clique na posição do ícone. O sistema clica e o navegador abre.

**Passo 2:** Uma nova captura de tela é tirada. O modelo vê um navegador vazio com uma barra de endereços. Ele pensa: "Vou clicar primeiro na barra de endereços." Ele retorna um clique na barra de endereços. O sistema clica.

**Passo 3:** Uma nova captura de tela é tirada. Agora a barra de endereços está ativa. O modelo pensa: "Agora vou digitar a pesquisa." Ele retorna uma ação de digitação com o texto `previsao do tempo em Londres`. O sistema digita o texto.

**Passo 4:** Uma nova captura de tela é tirada. O texto está na barra. O modelo pensa: "Agora vou pressionar Enter para buscar." Ele retorna uma ação de tecla para `Enter`. O sistema pressiona Enter.

**Passo 5:** Uma nova captura de tela é tirada. Os resultados de busca mostram a previsão do tempo em Londres. O modelo pensa: "O objetivo foi concluído." Então ele retorna uma ação de conclusão (`done`) e para.

Veja esse percurso em uma pequena tabela para visualizar o loop com clareza:

| Passo | O que o modelo enxerga | Ação executada |
| --- | --- | --- |
| 1 | Área de trabalho com ícone do navegador | Clicar no ícone do navegador |
| 2 | Navegador vazio | Clicar na barra de endereços |
| 3 | Barra de endereços ativa | Digitar `previsao do tempo em Londres` |
| 4 | Texto na barra | Pressionar `Enter` |
| 5 | Resultados da previsão do tempo | Concluído (`Done`) |

Aqui conseguimos notar o padrão: olhar, decidir uma ação, executá-la, olhar novamente. O agente nunca planeja os cinco passos com antecedência. Ele reage a cada nova captura de tela. É isso que o faz funcionar mesmo quando a tela se comporta de forma inesperada.

Dessa maneira, podemos usar o loop perceber, pensar e agir para resolver o problema interessante de operar qualquer aplicativo.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os novos artigos de IA e Machine Learning diretamente na sua caixa de entrada.

## O system prompt e as ferramentas

Agora vem a pergunta: como o modelo sabe quais ações ele tem permissão para executar? A resposta está no [**system prompt**](/blog/system-prompt-como-funciona) e nas [**ferramentas (tools)**](/blog/function-calling-em-llms-como-funciona).

Um **system prompt** é um conjunto de instruções iniciais que entregamos ao modelo antes de a tarefa começar. Ele diz ao modelo quem ele é e como deve se comportar.

Em palavras simples, o system prompt é o livro de regras do agente.

Um system prompt simplificado se parece com isto:

```text
Você é um agente de uso de computador (computer-use agent).
Você consegue ver a tela por meio de capturas de tela.
Você pode executar estas ações: click, type, scroll, key, screenshot.
Sempre retorne uma ação por vez em formato JSON.
Explique seu raciocínio antes de cada ação.
Pare quando o objetivo estiver concluído.
```

Aqui, dissemos três coisas importantes ao modelo: dissemos quem ele é (um computer-use agent), quais ações está autorizado a usar e em qual formato deve responder (o JSON estruturado que vimos anteriormente).

A lista de ações permitidas costuma ser chamada de **ferramentas (tools)** do agente. Uma ferramenta é simplesmente uma capacidade que o agente pode acionar, como clicar ou digitar. O modelo escolhe a ferramenta adequada para cada etapa.

É assim que o modelo aprende o seu papel e os seus poderes antes de começar.

Para dominar system prompts, uso de ferramentas em agentes, Arquitetura de Agentes e o Padrão ReAct — além de construir um agente de programação com IA do zero —, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Segurança e guardrails

Um Computer-Use Agent consegue fazer coisas reais em um computador real. Por isso, a segurança é extremamente importante.

Imagine que o agente está preenchendo um formulário e encontra um botão escrito "excluir conta". Nós não queremos que o agente clique nesse botão sem a nossa permissão.

É aí que entra a ideia de [**guardrails**](/blog/guardrails-em-llms-como-funcionam). Um guardrail é uma regra de segurança que impede o agente de realizar ações perigosas por conta própria.

Alguns guardrails comuns:

- **Aprovação humana:** Para ações arriscadas, como pagamentos ou exclusão de dados, o agente [pausa e pede nossa confirmação primeiro](/blog/human-in-the-loop-agentes-ia).
- **Ações bloqueadas:** Algumas ações, como alterar configurações do sistema, simplesmente não são permitidas.
- **Área restrita:** O agente frequentemente roda dentro de um espaço isolado e seguro, para não conseguir acessar nossos arquivos pessoais importantes.

Esses guardrails garantem que o agente continue útil sem causar danos. Devemos sempre manter um ser humano no controle em tarefas sensíveis.

## Limitações dos Computer-Use Agents

Agora que aprendemos como o agente funciona, é hora de entender seus limites. Computer-Use Agents são poderosos, mas não são perfeitos.

- **Eles podem ser lentos.** Cada passo exige uma captura de tela e uma decisão do modelo. Muitos passos significam muitas rodadas, o que consome tempo.
- **Eles podem cometer erros.** O modelo pode interpretar mal a tela e clicar no botão errado.
- **Eles podem travar.** Se uma tela parecer confusa, o agente pode ficar tentando a mesma ação repetidamente.
- **Eles custam mais caro.** Analisar imagens e raciocinar a cada passo consome bastante poder computacional.

É por isso que, por enquanto, os utilizamos principalmente em tarefas nas quais aquela porta direta — a API — não existe. Quando uma API está disponível, nós a preferimos, porque é mais rápida e mais confiável.

Quando toda a tarefa acontece dentro de um navegador web, um Browser Agent também consegue ler a estrutura da página e clicar em cada elemento pelo seu número, em vez de procurar sua posição em uma captura de tela. Temos um artigo detalhado sobre [como funcionam os Browser Agents](/blog/browser-agents-agentes-de-navegador) que explica isso passo a passo.

A tecnologia está evoluindo muito rápido. Os agentes estão ficando cada vez melhores em enxergar a tela, decidir ações e se recuperar de erros.

## Conclusão

Agora já entendemos como funcionam os Computer-Use Agents.

Um Computer-Use Agent olha para a tela, decide uma ação e a executa, repetidamente, até que o objetivo seja alcançado. Esse é o loop perceber, pensar e agir. Ele utiliza um modelo de visão para enxergar, um modelo de linguagem para raciocinar e um pequeno conjunto de ações — como clicar e digitar — para agir.

A beleza dessa ideia é simples: se um humano consegue realizar uma tarefa olhando para a tela e usando mouse e teclado, o agente também consegue, sem precisar de nenhuma porta especial dentro do aplicativo.

## Perguntas Frequentes

### Devemos usar um Computer-Use Agent ou uma API?

Quando uma API está disponível, preferimos a API, pois ela é mais rápida e mais confiável. Computer-Use Agents são mais lentos, custam mais caro e podem interpretar a tela de forma incorreta. Por isso, por enquanto, os usamos principalmente em tarefas nas quais o aplicativo não oferece uma API. Para aplicativos que oferecem uma API, o MCP fornece ao modelo uma maneira padronizada de acessá-los.

### Um Computer-Use Agent planeja todos os passos com antecedência?

Não. O modelo decide apenas a única próxima ação. Após cada ação, a tela muda e a nova captura de tela pode ser diferente do que o modelo esperava. Decidir um passo de cada vez mantém o agente flexível, permitindo que funcione mesmo quando a tela se comporta de forma inesperada.

### Por que um Computer-Use Agent é melhor do que um script de cliques quando um site muda?

Um script de cliques só funciona se a tela nunca mudar, quebrando assim que o botão muda de posição. Um Computer-Use Agent analisa uma nova captura de tela a cada passo, encontra o botão onde quer que ele esteja e então decide onde clicar. Se um humano consegue fazer a tarefa olhando para a tela, o agente também consegue.

### Um Computer-Use Agent usa apenas capturas de tela para enxergar?

Nem sempre. Alguns agentes também leem uma lista textual oculta de tudo o que há na tela, chamada árvore de acessibilidade (accessibility tree), que indica informações como "Existe um botão chamado Buscar nesta posição." Isso ajuda o agente a localizar botões sem adivinhar. Muitos agentes combinam a captura de tela com essa lista.

### Um Computer-Use Agent pode clicar em botões arriscados, como excluir conta, por conta própria?

Não deveria, e os guardrails impedem isso. Para ações de risco, como pagamentos ou exclusão de dados, o agente pausa e pede aprovação humana antes. Algumas ações são bloqueadas completamente, e o agente costuma rodar em um ambiente isolado e seguro para não conseguir acessar arquivos pessoais importantes.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-do-computer-use-agents-work).
