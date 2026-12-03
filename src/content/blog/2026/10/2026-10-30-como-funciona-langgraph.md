---
title: "LangGraph: como construir agentes com estado e fluxos cíclicos"
description: "Entenda como o LangGraph organiza aplicações com LLM em grafos de etapas com nós, arestas, estado compartilhado, memória, ferramentas e fluxo cíclico."
slug: como-funciona-langgraph
author: Matheus Costa
categories: "Engenharia Agêntica"
image: /assets/images/posts/2026/12/fde/how-does-langgraph-work.webp
imageCaption: "Arquitetura de grafos do LangGraph conectando nós, arestas condicionais e estado compartilhado para orquestrar agentes de IA"
comments: true
---

LangGraph é um framework que nos ajuda a construir aplicações impulsionadas por um LLM, nas quais o trabalho é organizado como um grafo de etapas e um estado compartilhado viaja de uma etapa para a próxima.

Neste artigo, vamos aprender como o LangGraph funciona. Também veremos por que precisamos dele, o que são grafos, estado, nós e arestas, como as ferramentas funcionam e quem realmente as chama, como a memória e o [human-in-the-loop](/blog/human-in-the-loop-agentes-ia) se encaixam por meio de um exemplo completo e quando usá-lo no mundo real.

Vamos cobrir os seguintes tópicos:

- O que é LangGraph?
- Por que precisamos do LangGraph?
- O que é um Grafo no LangGraph?
- O que é Estado (State) no LangGraph?
- Nós e Arestas
- Arestas Condicionais
- Um exemplo completo
- Ferramentas (Tools) e quem as chama
- Memória e persistência
- Human-in-the-loop
- Quando usar o LangGraph

## O que é LangGraph?

**LangGraph é um framework que nos ajuda a construir aplicações impulsionadas por um LLM, onde o trabalho é organizado como um grafo de etapas.**

Antes de avançarmos, vamos entender um termo primeiro. Um **LLM** é um Large Language Model (Grande Modelo de Linguagem). É o tipo de modelo de IA que impulsiona ferramentas como o ChatGPT. Nós fornecemos um texto a ele e ele nos devolve um texto.

Agora, vamos decompor o nome para tornar tudo mais simples.

LangGraph = Lang + Graph

`Lang` vem de linguagem, porque estamos trabalhando com modelos de linguagem. `Graph` (grafo) é uma forma de conectar etapas entre si. Portanto, LangGraph é uma maneira de conectar etapas de modelos de linguagem de forma estruturada.

Em palavras simples, o LangGraph nos permite descrever uma aplicação de IA como um conjunto de etapas e controla qual etapa é executada, em que ordem e o que acontece em seguida.

O LangGraph vem da mesma equipe por trás do LangChain e se baseia em suas ideias, adicionando grafos, loops e ramificações por cima. Temos um artigo detalhado sobre [como o LangChain funciona](/blog/como-funciona-langchain) que explica isso em profundidade.

## Por que precisamos do LangGraph?

A melhor forma de aprender isso é usando um exemplo.

Suponha que queremos construir um aplicativo simples de IA. Enviamos uma pergunta ao LLM e ele nos devolve uma resposta. Isso é fácil. Não precisamos de nenhum framework para isso.

Mas aplicações reais não são tão simples. Digamos que estamos construindo um assistente de suporte ao cliente. O assistente precisa fazer muitas coisas.

Primeiro, ele precisa ler a mensagem do usuário. Depois, precisa decidir se a pergunta é sobre cobrança ou sobre um problema técnico. Em seguida, precisa buscar o documento correto. Depois, precisa pedir ao LLM que escreva uma resposta. E, às vezes, precisa pedir a um humano que aprove a resposta antes de enviá-la.

Agora, aqui está o ponto-chave. Essas etapas não formam uma linha reta. A aplicação precisa tomar decisões. Precisa voltar em loop e tentar novamente. Precisa lembrar o que aconteceu antes. Precisa pausar e aguardar um humano.

Se escrevermos tudo isso com condições `if` e `else` comuns, o código fica bagunçado muito rápido. Torna-se difícil de ler e difícil de alterar.

É aí que entra o LangGraph para resolver o problema.

O LangGraph nos permite descrever essas etapas e decisões claramente como um grafo. Em seguida, ele executa o grafo para nós. Isso facilita muito a nossa vida.

## O que é um Grafo no LangGraph?

Antes de mergulhar no LangGraph, precisamos saber o que é um grafo.

**Um grafo é uma coleção de pontos conectados por linhas.**

Em palavras simples, um grafo tem duas coisas.

- **Nós (Nodes)**: são os pontos. Cada ponto é uma unidade de trabalho.
- **Arestas (Edges)**: são as linhas. Cada linha conecta um ponto ao próximo ponto.

Digamos que desenhamos um pequeno mapa. Temos três círculos chamados A, B e C. Desenhamos uma seta de A para B e outra seta de B para C. Isso é um grafo. Os círculos são nós. As setas são arestas.

Vamos visualizar isso abaixo:

```text
   +-----+        +-----+        +-----+
   |  A  | -----> |  B  | -----> |  C  |
   +-----+        +-----+        +-----+
     nó             nó             nó
           aresta         aresta
```

Aqui, podemos ver que `A`, `B` e `C` são os nós, ou seja, as caixas que executam o trabalho. As setas entre eles são as arestas, que dizem ao grafo para onde ir em seguida. O grafo começa em `A`, vai para `B` e depois vai para `C`.

Considere um mapa simples do mundo real. Começamos em casa, depois vamos para o escritório e depois voltamos para casa. Casa e escritório são nós. As estradas entre eles são arestas.

No LangGraph, cada nó realiza algum trabalho e cada aresta informa à aplicação para onde ir a seguir. Essa é a ideia central, e todo o restante é construído sobre ela.

Projetar um sistema dessa maneira, como nós e arestas, é chamado de [Graph Engineering](/blog/graph-engineering-em-ia), e temos um artigo detalhado sobre o tema que explica isso do zero.

## O que é Estado (State) no LangGraph?

Antes de construirmos um grafo, precisamos entender mais um conceito importante chamado estado (state).

**Estado é a memória compartilhada que viaja através do grafo.**

Em palavras simples, o estado é uma caixa de informações que todo nó pode ler e na qual pode escrever. À medida que a aplicação avança de um nó para o próximo, o estado carrega os dados junto.

Digamos que estamos processando um pedido. O estado pode armazenar a mensagem do usuário, os itens do carrinho e a resposta final. O Nó 1 coloca a mensagem do usuário no estado. O Nó 2 lê essa mensagem e coloca os itens do carrinho no estado. O Nó 3 lê tudo e escreve a resposta final.

Dessa forma, os nós não precisam chamar uns aos outros diretamente. Eles apenas leem e escrevem no estado compartilhado. O estado é a cola que mantém todo o grafo unido.

Vamos ver o código de um estado simples abaixo:

```python
from typing import TypedDict

class State(TypedDict):
    message: str
    reply: str
```

Aqui, definimos um `State` usando `TypedDict`. Um `TypedDict` é apenas um dicionário no qual declaramos os nomes e os tipos dos valores que ele armazenará. Nosso estado armazena duas coisas: `message` é a entrada do usuário, e `reply` é a resposta que vamos produzir. Essa é a caixa que viajará pelo nosso grafo.

## Nós e Arestas

Agora que entendemos o estado, é hora de aprender sobre nós e arestas no LangGraph.

**Um nó é uma função Python que recebe o estado atual e retorna uma atualização para o estado.**

Em palavras simples, um nó é uma etapa de trabalho. Ele lê o estado, faz alguma coisa e devolve a parte do estado que deseja alterar.

Vamos ver o código de um nó abaixo:

```python
def write_reply(state: State):
    user_message = state["message"]
    answer = "Obrigado pela sua mensagem: " + user_message
    return {"reply": answer}
```

Aqui, criamos um nó chamado `write_reply`. Ele lê `message` do estado. Constrói uma pequena resposta. Depois retorna um dicionário com o novo valor de `reply`. O LangGraph pega esse valor retornado e atualiza o estado compartilhado com ele. O nó não altera mais nada. Ele só atualiza o que retorna.

Agora, vamos entender as arestas.

**Uma aresta conecta um nó ao próximo nó e informa ao grafo para onde ir depois que um nó termina.**

Em palavras simples, uma aresta é a seta entre as etapas. Depois que um nó termina, a aresta decide qual nó será executado em seguida.

Existem dois pontos especiais em todo grafo. O ponto `START` é onde o grafo começa. O ponto `END` é onde o grafo termina. Conectamos nosso primeiro nó ao `START` e nosso último nó ao `END`.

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School prepara você para esse caminho.

## Arestas Condicionais

Até agora, aprendemos sobre arestas normais que sempre levam ao mesmo próximo nó. Mas aplicações reais precisam tomar decisões.

É aqui que entra a **aresta condicional (conditional edge)**.

**Uma aresta condicional é uma aresta que escolhe o próximo nó com base no estado atual.**

Em palavras simples, uma aresta condicional é como uma bifurcação em uma estrada. Com base no que está no estado, o grafo escolhe um caminho ou outro.

Digamos que um usuário envia uma mensagem. Precisamos verificar se é uma pergunta sobre cobrança ou uma dúvida técnica. Se for cobrança, vamos para o nó de cobrança (`billing`). Se for técnica, vamos para o nó técnico (`technical`). Essa decisão é tomada por uma aresta condicional.

Podemos visualizar essa bifurcação abaixo:

```text
                               +------------+
                     cobrança  |  billing   |
                     --------> |    (nó)    |
   +----------+     /          +------------+
   |  rotear  | ---+
   | mensagem |     \          +------------+
   +----------+      --------> | technical  |
                   não cobrança|    (nó)    |
                               +------------+
```

Aqui, podemos ver que a etapa `rotear mensagem` olha para o estado e escolhe um caminho. Se a mensagem contiver a palavra `bill` (ou cobrança), o grafo vai para o nó `billing`. Caso contrário, o grafo vai para o nó `technical`. É assim que uma aresta condicional ramifica o grafo com base no estado.

Vamos ver o código de uma função de aresta condicional abaixo:

```python
def route_message(state: State):
    if "bill" in state["message"]:
        return "billing"
    return "technical"
```

Aqui, criamos uma função chamada `route_message`. Ela lê `message` do estado. Se a mensagem contiver a palavra `bill`, ela retorna o texto `billing`. Caso contrário, retorna o texto `technical`. O LangGraph lê esse texto retornado e envia o grafo para o nó correspondente. Dessa forma, o grafo pode se ramificar em diferentes direções.

## Um exemplo completo

Agora, a melhor maneira de reunir tudo é construir o mesmo exemplo de cobrança do início ao fim.

Vamos relembrar nosso assistente de suporte ao cliente. Ele lê uma mensagem do usuário, decide se a mensagem é sobre cobrança ou sobre um problema técnico e, em seguida, responde com a equipe correta. Já vimos o estado e a função de roteamento. Agora, vamos montar o grafo completo passo a passo.

Primeiro, definimos o estado e os dois nós abaixo:

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    message: str
    reply: str

def billing(state: State):
    return {"reply": "Esta é a equipe de cobrança. Vamos ajudar você com o seu pagamento."}

def technical(state: State):
    return {"reply": "Esta é a equipe técnica. Vamos ajudar você a resolver o problema."}
```

Aqui, definimos nosso `State` com `message` e `reply`. Criamos dois nós: o nó `billing` escreve uma resposta da equipe de cobrança, e o nó `technical` escreve uma resposta da equipe técnica. Também importamos `StateGraph`, que é o construtor que usamos para criar nosso grafo, juntamente com `START` e `END`, que são os pontos de início e fim.

Em seguida, trazemos de volta nossa função de roteamento abaixo:

```python
def route_message(state: State):
    if "bill" in state["message"]:
        return "billing"
    return "technical"
```

Aqui, temos a mesma função `route_message` que vimos antes. Ela lê `message` do estado. Se a mensagem contiver a palavra `bill`, ela retorna `billing`. Caso contrário, retorna `technical`. Essa é a função que decide qual nó será executado em seguida.

Depois disso, construímos o grafo e conectamos as partes conforme abaixo:

```python
builder = StateGraph(State)
builder.add_node("billing", billing)
builder.add_node("technical", technical)

builder.add_conditional_edges(START, route_message)
builder.add_edge("billing", END)
builder.add_edge("technical", END)

graph = builder.compile()
```

Aqui, podemos ver toda a conexão montada. Criamos um `StateGraph` e passamos nosso `State` para ele. Adicionamos nossos dois nós com `add_node`. Depois adicionamos uma aresta condicional a partir de `START` usando `add_conditional_edges`, que chama `route_message` para escolher o próximo nó. Adicionamos uma aresta de `billing` para `END` e de `technical` para `END`, para que o grafo pare após responder. Por fim, chamamos `compile`, que transforma nossa descrição em um grafo executável.

Depois disso, executamos o grafo com uma mensagem sobre cobrança abaixo:

```python
result = graph.invoke({"message": "I have a question about my bill"})
print(result["reply"])
```

Aqui, chamamos `invoke` e passamos o estado inicial com uma `message` sobre uma cobrança (`bill`). O grafo lê a mensagem, a aresta condicional a envia para o nó `billing`, o nó escreve a resposta e recebemos o estado final. Então imprimimos o campo `reply` desse estado.

Isso imprimirá o seguinte:

```text
Esta é a equipe de cobrança. Vamos ajudar você com o seu pagamento.
```

Funciona perfeitamente. A mensagem continha a palavra `bill`, então o grafo escolheu o caminho de cobrança por conta própria.

Agora, vamos executar o grafo com uma mensagem diferente abaixo:

```python
result = graph.invoke({"message": "My app is not working"})
print(result["reply"])
```

Isso imprimirá o seguinte:

```text
Esta é a equipe técnica. Vamos ajudar você a resolver o problema.
```

Desta vez a mensagem não tinha a palavra `bill`, então a aresta condicional enviou o grafo para o nó `technical`. Este é o mesmo exemplo de cobrança que estávamos construindo, agora rodando do início ao fim.

Podemos visualizar o fluxo completo abaixo:

```text
                               +------------+
                      bill     |  billing   | ---> END
                     --------> |    (nó)    |
   +-------+        /          +------------+
   | START | ----->+
   +-------+        \          +------------+
                     --------> | technical  | ---> END
                     sem bill  |    (nó)    |
                               +------------+
```

Aqui, podemos ver que o grafo começa em `START`. A aresta condicional lê `message` do estado e escolhe um caminho. Se a mensagem contiver `bill`, o grafo vai para o nó `billing`. Caso contrário, vai para o nó `technical`. O nó escolhido escreve `reply` no estado e o grafo segue para `END`. Recebemos o estado final de volta com `message` e `reply` preenchidos.

Para aprender a construir aplicações agênticas como esta — Agentes de IA, Arquitetura de Agentes e Orquestração e Roteamento — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School, onde construímos um AI Coding Agent do zero.

## Ferramentas (Tools) e quem as chama

Agora, é hora de aprender sobre um conceito muito importante chamado ferramentas (tools). Esta também é a parte em que costumamos nos confundir, então devemos ler com atenção.

Primeiro, vamos lembrar o que um LLM realmente é. **Um LLM apenas recebe texto e devolve texto.** Ele não consegue pesquisar na web por conta própria. Ele não consegue ler nosso banco de dados. Ele não consegue enviar um e-mail. Ele só consegue produzir palavras.

Mas aplicações reais precisam de ações reais. Podemos precisar pesquisar na web, consultar um pedido ou verificar a previsão do tempo. É aí que entra a **ferramenta (tool)**.

**Uma ferramenta é uma função normal que realiza uma ação real, como pesquisar na web ou ler um banco de dados.**

Agora, aqui está o ponto crucial, e precisamos ter muita clareza sobre ele.

**O LLM não chama a ferramenta. O LLM apenas recomenda qual ferramenta usar.**

Em palavras simples, o LLM lê a solicitação do usuário e diz: "Devemos usar a ferramenta de busca, e a entrada deve ser clima em Delhi." Isso é tudo o que o LLM faz. Ele retorna essa recomendação como texto. Ele não executa nada.

Podemos visualizar a recomendação do LLM abaixo:

```text
tool:  search
input: weather in Delhi
```

Aqui, podemos ver que o LLM produziu apenas um pequeno trecho de texto. Ele indicou o nome da ferramenta e a entrada. Ele não executou a busca. Ele apenas deu uma recomendação.

Então, agora a pergunta é: quem realmente chama a ferramenta? A resposta é o **agente**.

Em palavras simples, o [agente](/blog/o-que-e-agente-de-ia-como-funciona) é o código que roda ao redor do LLM. Aqui, o LangGraph é esse agente. Ele lê a recomendação do LLM, chama a função real da ferramenta, obtém o resultado e depois devolve esse resultado ao LLM.

Vamos entender isso com uma analogia simples. Pense no LLM como um médico e no agente como um farmacêutico. O médico examina o paciente e escreve uma receita. O médico apenas recomenda o medicamento. O médico não entrega o medicamento. O farmacêutico lê a receita e efetivamente entrega o medicamento. Da mesma forma, o LLM apenas recomenda a ferramenta, e o agente realmente a chama.

Vamos ver esse fluxo passo a passo.

- **Passo 1:** O usuário faz uma pergunta.
- **Passo 2:** O LLM lê a pergunta e recomenda uma ferramenta com alguma entrada. Ele não executa a ferramenta.
- **Passo 3:** O agente lê essa recomendação e efetivamente chama a ferramenta.
- **Passo 4:** A ferramenta é executada e retorna um resultado.
- **Passo 5:** O agente devolve o resultado para o LLM.
- **Passo 6:** O LLM lê o resultado e escreve a resposta final.

Podemos visualizar esse fluxo abaixo:

```text
   pergunta do usuário
            |
            v
   +-----------------+
   |     nó LLM      |   recomenda uma ferramenta (mas não a chama)
   +-----------------+
            |
            v
   +-----------------+
   |     agente      |   lê a recomendação
   +-----------------+
            |
            v
   +-----------------+
   |  nó ferramenta  |   chama a ferramenta de fato e obtém o resultado
   +-----------------+
            |
            v   o resultado volta para o nó LLM
   +-----------------+
   |     nó LLM      |   lê o resultado e escreve a resposta final
   +-----------------+
```

Aqui, podemos ver a divisão clara de trabalho. O nó LLM apenas pensa e recomenda. O nó de ferramenta apenas executa a ação real. O agente conecta os dois. O LLM recomenda e o agente chama. Essa é a ideia central, e devemos sempre mantê-la em mente.

No LangGraph, isso se encaixa perfeitamente no que já aprendemos. O LLM é um nó. A ferramenta é outro nó. Depois do nó LLM, uma aresta condicional verifica uma coisa simples: o LLM recomendou uma ferramenta? Se sim, o grafo vai para o nó da ferramenta, executa a ferramenta e faz um loop de volta para o nó LLM com o resultado. Se não, o grafo vai para `END` com a resposta final.

É por isso que o LangGraph é tão útil para construir agentes. Ele nos oferece uma forma limpa de executar esse loop de recomendar, chamar e responder.

Esse padrão, em que o LLM nomeia uma ferramenta e sua entrada e o agente a executa, é chamado de function calling. Temos um artigo detalhado sobre [como o function calling funciona em LLMs](/blog/function-calling-em-llms-como-funciona) que cobre isso de ponta a ponta.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Memória e persistência

Agora, vamos entender um recurso muito útil chamado memória.

**Memória no LangGraph significa que o grafo consegue lembrar o estado ao longo de várias execuções.**

Em palavras simples, sem memória, o grafo esquece tudo assim que termina. Com memória, o grafo pode salvar o estado e continuar depois do mesmo ponto.

Digamos que estamos construindo um assistente de chat. O usuário diz "Meu nome é Amit". Mais tarde, o usuário pergunta "Qual é o meu nome?". Para que a segunda pergunta funcione, o assistente precisa lembrar a primeira mensagem. É aí que entra a memória.

No LangGraph, adicionamos memória usando algo chamado **checkpointer**. Um checkpointer é um pequeno auxiliar que salva o estado após cada etapa. Quando o usuário retorna, o grafo carrega o estado salvo e continua.

Dessa forma, nossa aplicação pode manter conversas longas e retomar exatamente de onde parou. O estado não é mais perdido. Ele é persistido, o que significa que fica armazenado com segurança.

## Human-in-the-loop

Agora, é hora de aprender sobre outro recurso poderoso chamado human-in-the-loop.

**Human-in-the-loop significa que o grafo pode pausar e aguardar que um humano verifique ou aprove uma etapa antes de prosseguir.**

Em palavras simples, às vezes não queremos que a IA aja totalmente por conta própria. Queremos que uma pessoa revise o trabalho primeiro.

Digamos que nosso assistente escreveu uma resposta para um cliente, mas a resposta envolve um reembolso. Não queremos enviar um reembolso automaticamente. Então, o grafo pausa, um humano revisa a resposta e somente após a aprovação o grafo continua.

Como o LangGraph salva o estado com um checkpointer, ele pode parar em qualquer nó e aguardar. O humano verifica o estado, toma uma decisão e o grafo retoma exatamente daquele ponto. Isso nos dá controle e segurança em fluxos de trabalho importantes.

Para se aprofundar em uso de ferramentas em agentes, memória em agentes e sistemas multiagente, esses temas são abordados de ponta a ponta no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Quando usar o LangGraph

Agora, já entendemos como o LangGraph funciona. Vamos entender quando devemos usá-lo.

A tabela abaixo resume as diferenças entre uma chamada simples de LLM e o LangGraph para ajudar você a decidir qual utilizar de acordo com seu caso de uso.

| Situação | Chamada simples de LLM | LangGraph |
| --- | --- | --- |
| Uma pergunta, uma resposta | Melhor opção | Não necessário |
| Muitas etapas em sequência | Difícil de gerenciar | Fácil de gerenciar |
| Decisões e ramificações | Bagunçado com `if` e `else` | Limpo com arestas condicionais |
| Voltar em loop para tentar novamente | Difícil | Suporte nativo |
| Chamar ferramentas ou ações | O LLM só pode recomendar | O agente chama a ferramenta |
| Lembrar execuções anteriores | Trabalho manual | O checkpointer cuida disso |
| Pausar para um humano | Muito difícil | Suporte a human-in-the-loop |

Aqui, podemos ver o padrão com clareza. Para uma única pergunta e uma única resposta, uma chamada direta ao LLM é suficiente. Mas quando nossa aplicação tem muitas etapas, decisões, loops, ferramentas, memória e revisões humanas, o LangGraph torna a nossa vida muito mais fácil.

Agora sabemos onde podemos usar o LangGraph.

Vamos relembrar rapidamente todo o fluxo com uma tabela de analogias simples. Ela mapeia cada peça do LangGraph para um papel do mundo real para fixar na memória.

| Peça do LangGraph | Papel no mundo real |
| --- | --- |
| State (Estado) | O caderno compartilhado em que todos escrevem |
| Node (Nó) | Um trabalhador executando uma tarefa |
| Edge (Aresta) | O caminho de um trabalhador para o próximo |
| Conditional edge (Aresta condicional) | Uma bifurcação na estrada |
| Tool (Ferramenta) | Uma ação real, como pesquisar na web |
| LLM | O conselheiro que apenas recomenda a ferramenta |
| Agent (Agente) | O trabalhador que realmente chama a ferramenta |
| Checkpointer | O botão de salvar |
| Human-in-the-loop | O gerente que aprova o trabalho |

Aqui, podemos perceber como cada peça técnica corresponde a algo que já conhecemos do dia a dia. O estado é o caderno compartilhado. Os nós são trabalhadores. As arestas são os caminhos. A aresta condicional é uma bifurcação. A ferramenta é uma ação real. O LLM é o conselheiro que apenas recomenda a ferramenta, e o agente é o trabalhador que realmente a chama. O checkpointer é o botão de salvar. O human-in-the-loop é o gerente que aprova.

É assim que o LangGraph funciona. Descrevemos nossa aplicação de IA como um grafo de nós e arestas, deixamos um estado compartilhado carregar os dados, usamos arestas condicionais para tomar decisões e usamos um checkpointer para memória e aprovação humana. Também devemos lembrar do ponto principal sobre ferramentas: o LLM apenas recomenda qual ferramenta usar, e o agente realmente chama a ferramenta. O framework executa o grafo para nós, e obtemos uma forma clara e poderosa de construir aplicações complexas de IA de maneira muito simples.

## Perguntas Frequentes

### Qual é a diferença entre LangGraph e LangChain?

O LangGraph vem da mesma equipe por trás do LangChain e se baseia em suas ideias. Ele adiciona grafos, loops e ramificações por cima. No LangGraph, descrevemos a aplicação como nós e arestas, um estado compartilhado carrega os dados e o framework decide qual etapa é executada em seguida.

### Precisamos do LangGraph para um aplicativo simples de perguntas e respostas?

Não. Para uma pergunta e uma resposta, uma chamada simples de LLM é a melhor opção, e não precisamos de nenhum framework. O LangGraph se torna útil quando nossa aplicação tem muitas etapas, decisões, loops, chamadas de ferramentas, memória ou aprovação humana.

### Os nós no LangGraph chamam uns aos outros diretamente?

Não. Cada nó lê do estado compartilhado, realiza seu trabalho e retorna apenas a parte do estado que deseja alterar. As arestas então decidem qual nó será executado em seguida. O estado é a cola que mantém todo o grafo unido.

### Um grafo no LangGraph pode voltar em loop para uma etapa anterior?

Sim, voltar em loop é um recurso nativo. Por exemplo, depois do nó LLM, uma aresta condicional verifica se o LLM recomendou uma ferramenta. Se sim, o grafo vai para o nó da ferramenta, executa a ferramenta e faz um loop de volta para o nó LLM com o resultado. Se não, segue para `END`.

### Por que o human-in-the-loop depende do checkpointer?

Porque o checkpointer salva o estado após cada etapa. Isso permite que o grafo pare em qualquer nó e aguarde. Um humano verifica o estado salvo, toma uma decisão e o grafo retoma exatamente daquele ponto.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-langgraph-work).
