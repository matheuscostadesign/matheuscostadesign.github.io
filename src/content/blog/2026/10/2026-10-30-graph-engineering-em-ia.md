---
title: "Graph Engineering: como modelar fluxos de agentes complexos com grafos de estado"
description: "Graph Engineering é projetar um sistema de IA como um grafo, onde cada etapa é um nó e cada caminho entre etapas é uma aresta, em vez de um único prompt gigante."
slug: graph-engineering-em-ia
author: Matheus Costa
categories: "Engenharia Agêntica"
image: /assets/images/posts/2026/12/fde/what-is-graph-engineering.webp
imageCaption: "Diagrama conceitual de Graph Engineering mostrando nós, arestas condicionais e estado compartilhado em fluxos de agentes de IA"
comments: true
---

Graph Engineering é a prática de projetar um sistema de IA como um grafo, onde cada etapa do trabalho é um nó e cada caminho de uma etapa para outra é uma aresta. Nós dividimos o trabalho em pequenas etapas e decidimos claramente qual etapa executa depois de qual.

Neste artigo, vamos aprender sobre Graph Engineering, a prática de construir um sistema de IA como um grafo de pequenas etapas conectadas por caminhos claros, em vez de um único prompt gigante ou um único loop sem fim. Também veremos por que precisamos disso, o que nós e arestas realmente significam, como o estado viaja pelo grafo, como arestas condicionais tomam decisões, como ciclos permitem que o sistema refaça o trabalho, como ramificações paralelas economizam tempo, como checkpoints permitem pausar e retomar a execução, e onde essa abordagem funciona bem e onde ela falha.

Vamos abordar o seguinte:

- O que é Graph Engineering?
- Grafo = Nós + Arestas
- Por que precisamos de Graph Engineering?
- Os três blocos de construção: Nó, Aresta e Estado
- Vamos construir nosso primeiro grafo
- Arestas condicionais: tomando decisões dentro do grafo
- Ciclos: refazendo o trabalho quando necessário
- Uma execução completa, passo a passo
- Ramificações paralelas: fazendo várias coisas ao mesmo tempo
- Checkpoints: pausar e retomar o grafo
- Human in the loop
- Lidando com erros dentro de um grafo
- Graph Engineering vs Loop Engineering
- Onde Graph Engineering funciona bem
- Onde Graph Engineering falha
- Boas práticas em Graph Engineering
- Conclusão

## O que é Graph Engineering?

**Graph Engineering é a prática de projetar um sistema de IA como um grafo, onde cada etapa do trabalho é um nó e cada caminho de uma etapa para outra é uma aresta.**

Graph Engineering = Grafo + Engenharia.

Em palavras simples, em vez de escrever uma instrução enorme e torcer para que o modelo faça tudo corretamente de uma só vez, dividimos o trabalho em pequenas etapas e depois decidimos claramente qual etapa executa após qual etapa.

Aqui, sempre que dizemos o modelo, estamos nos referindo ao modelo de IA que lê texto e escreve texto, e sempre que dizemos uma [ferramenta (tool)](/blog/function-calling-em-llms-como-funciona), estamos nos referindo a qualquer coisa fora do modelo que nosso sistema pode chamar, como uma busca, um banco de dados ou um serviço de e-mail.

Ouvimos esse termo principalmente em torno de [agentes de IA](/blog/o-que-e-agente-de-ia-como-funciona) hoje em dia, e há um bom motivo para isso. O trabalho real nunca tem apenas uma etapa. O trabalho real tem muitas etapas, com idas e vindas, esperas, verificações e aprovações no meio. Graph Engineering é a forma como damos esse formato ao nosso sistema.

## Grafo = Nós + Arestas

Antes de mergulhar em Graph Engineering, precisamos saber o que é um grafo.

Um grafo é composto por apenas duas coisas.

- **Nós (Nodes)**: os lugares onde algo acontece.
- **Arestas (Edges)**: os caminhos que conectam um lugar a outro lugar.

A melhor maneira de aprender isso é usando um exemplo.

Digamos que estamos olhando o mapa do metrô de uma cidade. Cada estação nesse mapa é um nó. Cada trilho entre duas estações é uma aresta. Um trem parte de uma estação, percorre um trilho, chega à próxima estação e continua assim até alcançar a última estação.

Agora, substitua as estações pelas etapas do nosso trabalho e substitua os trilhos pela ordem do nosso trabalho. Esse é exatamente o grafo que construímos em Graph Engineering.

| Mapa do metrô | Nosso sistema de IA |
| --- | --- |
| Estação | Nó (Node), que significa uma pequena etapa do trabalho |
| Trilho entre duas estações | Aresta (Edge), que significa o caminho para a próxima etapa |
| Bolsa que o passageiro carrega | Estado (State), que significa a informação que viaja junto |
| Primeira estação | A etapa onde nosso sistema começa |
| Última estação | A etapa onde nosso sistema para |

Aqui, podemos ver que uma aresta é simplesmente a resposta para uma pequena pergunta. Depois que esta etapa termina, qual etapa executa em seguida?

Agora que entendemos o que é um grafo, vamos entender por que precisamos de Graph Engineering.

## Por que precisamos de Graph Engineering?

Digamos que estamos construindo um sistema que responde perguntas sobre os documentos internos de uma empresa. Um usuário faz uma pergunta e nosso sistema precisa dar uma resposta correta com as fontes adequadas.

Vamos construir esse sistema passo a passo. Em cada etapa veremos o problema e, em seguida, avançaremos para uma abordagem melhor.

### Abordagem 1: Um grande prompt

Escrevemos uma instrução longa e enviamos para o modelo.

```text
Você é um assistente prestativo. Leia a pergunta do usuário. Pesquise nos
documentos da empresa. Leia os resultados. Escreva uma resposta. Verifique se
a resposta está correta. Adicione as fontes. Se algo estiver faltando, pesquise novamente.
```

O modelo lê tudo isso e tenta fazer tudo de uma vez.

**Problema:** O modelo faz algumas partes e silenciosamente esquece as outras. Às vezes ele escreve a resposta sem pesquisar. Às vezes ele pesquisa, mas nunca verifica a resposta. E quando a saída está errada, não temos ideia de qual parte deu errado, porque tudo aconteceu dentro de uma única chamada. Não podemos consertar o que não conseguimos ver.

O problema com essa abordagem é que não há estrutura alguma. Vamos ver como a próxima abordagem resolve esse problema.

### Abordagem 2: Uma cadeia de etapas

Agora, dividimos o trabalho em chamadas separadas e as executamos uma após a outra.

```text
Etapa 1: entender a pergunta
Etapa 2: pesquisar os documentos
Etapa 3: escrever a resposta
Etapa 4: enviar a resposta
```

Isso é [prompt chaining](/blog/prompt-chaining-encadeamento-de-prompts), e é muito melhor. Cada etapa tem apenas um trabalho. Quando algo dá errado, sabemos exatamente qual etapa falhou.

**Problema:** Uma cadeia sempre avança em linha reta. Ela nunca volta atrás. Mas o trabalho real precisa voltar atrás. E se a busca não retornar nada útil? E se a resposta estiver errada e precisar ser escrita novamente? Uma cadeia reta não consegue fazer isso. Ela simplesmente segue em frente e entrega uma resposta ruim.

O problema com essa abordagem é que ela não consegue voltar. Vamos ver como a próxima abordagem resolve esse problema.

### Abordagem 3: Um loop

Agora, colocamos tudo dentro de um [loop de agente](/blog/loop-de-agente-de-ia). O modelo pensa, chama uma ferramenta, olha o resultado e pensa novamente, repetidas vezes, até decidir que o trabalho está concluído.

Isso resolve o problema de voltar atrás. O modelo pode pesquisar novamente, escrever novamente e se corrigir.

**Problema:** Agora fomos para o outro extremo. Cada decisão é tomada pelo modelo dentro de um único loop, então temos muito menos controle. O modelo repete a mesma busca com falha dez vezes. Ele pula a etapa de verificação porque se sente confiante. Ele chama uma ferramenta perigosa que nunca quisemos que chamasse naquele momento. O caminho é diferente a cada execução, então testar se torna muito difícil.

O problema com essa abordagem é que o fluxo está completamente nas mãos do modelo. Vamos ver como a próxima abordagem resolve esse problema.

### Abordagem 4: Um grafo

Então, aqui entra Graph Engineering para resolver o problema.

Mantemos as pequenas etapas da Abordagem 2, mantemos a capacidade de voltar da Abordagem 3 e escrevemos nós mesmos os caminhos.

```text
understand  ->  search  ->  write  ->  check
check       ->  send        (quando a resposta está boa)
check       ->  search      (quando faltam fontes)
check       ->  write       (quando a resposta está fraca)
```

Aqui, podemos ver que cada etapa é pequena e visível, o sistema pode voltar quando precisa, e o modelo toma decisões apenas nos lugares onde permitimos que ele tome decisões.

O problema está resolvido. Isso é Graph Engineering.

O exemplo que usamos aqui, no qual o sistema pesquisa, escreve, verifica e pesquisa novamente, é o que chamamos de [Agentic RAG](/blog/agentic-rag-como-funciona), e temos um artigo detalhado sobre ele que explica esse padrão em profundidade.

## Os três blocos de construção: Nó, Aresta e Estado

Todo grafo que construímos tem apenas três partes.

**Nó (Node):** Um nó é uma etapa do trabalho. É apenas uma função. Ele recebe as informações atuais, faz um pequeno trabalho e devolve as informações atualizadas. Um nó pode chamar um modelo, chamar uma ferramenta, consultar um banco de dados ou executar código comum sem nenhum modelo.

**Aresta (Edge):** Uma aresta é um caminho de um nó para outro nó. Ela responde apenas a uma pergunta. Qual nó executa em seguida?

**Estado (State):** O estado é o caderno compartilhado do grafo. Cada nó lê desse caderno e escreve nesse caderno. É assim que o segundo nó sabe o que o primeiro nó fez.

Vamos ver o estado para o nosso sistema de perguntas sobre documentos abaixo:

```text
state = {
    "question": "Qual é a nossa política de reembolso?",
    "intent": None,
    "documents": [],
    "answer": None,
    "score": None,
    "attempts": 0,
}
```

Aqui, criamos um caderno simples com valores vazios. Conforme o grafo executa, os nós vão preenchendo esses valores. O nó `understand` preenche `intent`. O nó `search` preenche `documents`. O nó `write` preenche `answer`. O nó `check` preenche `score` e `attempts`.

Esse estado é a decisão de design mais importante em Graph Engineering. Se o estado for limpo, o grafo permanece simples. Se o estado virar um depósito de chaves aleatórias, o grafo se torna impossível de entender. Tudo o que um nó coloca diante do modelo também sai desse estado, portanto mantê-lo limpo também é uma boa prática de [Engenharia de Contexto (Context Engineering)](/blog/engenharia-de-contexto-context-engineering).

Agora que aprendemos sobre os blocos de construção, é hora de construir um grafo de verdade.

## Vamos construir nosso primeiro grafo

Primeiro, vamos escrever os nós. Cada nó é uma função simples.

```text
def understand(state):
    state["intent"] = model.find_intent(state["question"])
    return state

def search(state):
    state["documents"] = db.search(state["intent"])
    return state

def write(state):
    state["answer"] = model.write_answer(state["question"], state["documents"])
    return state
```

Aqui, podemos notar que cada função faz exatamente um trabalho e retorna o estado atualizado. Não há nenhuma instrução gigante em lugar nenhum. O nó `understand` apenas encontra a intenção. O nó `search` apenas pesquisa. O nó `write` apenas escreve a resposta a partir dos documentos que o nó `search` encontrou.

Em seguida, vamos conectar esses nós com arestas.

```text
graph = Graph(state)

graph.add_node("understand", understand)
graph.add_node("search", search)
graph.add_node("write", write)

graph.add_edge("understand", "search")
graph.add_edge("search", "write")

graph.set_entry("understand")
graph.set_finish("write")
```

Aqui, primeiro adicionamos os três nós ao grafo. Depois, adicionamos duas arestas. A primeira aresta diz que, depois de `understand`, o nó `search` executa. A segunda aresta diz que, depois de `search`, o nó `write` executa. Por fim, informamos ao grafo onde começar e onde parar.

Depois disso, podemos executar o grafo.

```text
final_state = graph.run(state)
print(final_state["answer"])
```

Aqui, estamos entregando o caderno inicial ao grafo. O grafo caminha de nó em nó, cada nó atualiza o caderno e, no final, lemos a resposta no mesmo caderno.

Funciona perfeitamente. Mas esse grafo ainda é uma linha reta, exatamente como a Abordagem 2. Agora, vamos dar a ele o poder de tomar decisões.

**Nota:** O código neste artigo é mantido simples apenas para facilitar o entendimento. As bibliotecas reais construídas para esse trabalho nos oferecem as mesmas três ideias de nó, aresta e estado, apenas com nomes ligeiramente diferentes. O [LangGraph](/blog/como-funciona-langgraph) é a mais popular delas, e temos um artigo detalhado sobre ele que explica como funciona passo a passo.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para funções como:

- Engenheiro de IA (AI Engineer)
- Forward Deployed Engineer
- Engenheiro de Agentes de IA (AI Agent Engineer)
- Harness Engineer
- Voice AI Engineer
- Arquiteto de IA (AI Architect)
- Engenheiro de LLM (LLM Engineer)
- Engenheiro de Inferência de LLM (LLM Inference Engineer)
- Engenheiro de IA Generativa (Gen AI Engineer)
- Engenheiro de MLOps (MLOps Engineer)
- Engenheiro de ML (ML Engineer)
- Engenheiro de Deep Learning (Deep Learning Engineer)

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Arestas condicionais: tomando decisões dentro do grafo

Uma aresta normal sempre vai para o mesmo próximo nó. Uma **aresta condicional (conditional edge)** olha para o estado primeiro e depois decide qual nó executa em seguida.

Vamos adicionar um nó `check` que atribui uma nota à nossa resposta.

```text
def check(state):
    state["score"] = model.rate_answer(state["answer"], state["documents"])
    state["attempts"] = state["attempts"] + 1
    return state
```

Aqui, usamos o modelo como revisor, o que corresponde ao padrão [LLM as a Judge](/blog/llm-as-a-judge-avaliacao-ia). Ele lê a resposta junto com os documentos e dá uma nota de zero a dez. Também estamos contando as tentativas, e veremos muito em breve por que essa contagem importa tanto.

Agora, vamos escrever a função de roteamento.

```text
def route_after_check(state):
    if state["score"] >= 8:
        return "send"
    if not state["documents"]:
        return "search"
    return "write"
```

Aqui, podemos ver que a decisão é código puro e está totalmente em nossas mãos. Se a nota for boa, vamos para `send`. Se não houver documentos, voltamos para `search`. Em qualquer outro caso, voltamos para `write` e tentamos novamente.

Em seguida, conectamos essa função como uma aresta condicional.

```text
graph.add_node("check", check)
graph.add_node("send", send)

graph.add_edge("write", "check")
graph.add_conditional_edge("check", route_after_check)

graph.set_finish("send")
```

Seguimos as seguintes etapas:

- Adicionamos o nó `check` e o nó `send`. O nó `send` é um pequeno nó que simplesmente entrega a resposta final ao usuário.
- Adicionamos uma aresta normal de `write` para `check`, para que toda resposta passe por revisão.
- Adicionamos uma aresta condicional saindo de `check`. Essa aresta tem três destinos possíveis, e nossa função de roteamento escolhe um deles lendo o estado.
- Movemos o ponto de término de `write` para `send`, porque `send` agora é a última estação do nosso grafo.

**Nota:** O modelo deu a nota, mas o modelo não escolheu o caminho. O caminho foi escolhido pelo nosso próprio código. Esse é o coração de Graph Engineering. Deixamos o modelo fazer o raciocínio e mantemos o controle do fluxo conosco.

Para aprender Graph Engineering, Orquestração e Roteamento, e LLM as a Judge em profundidade, todos esses temas são abordados no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Ciclos: refazendo o trabalho quando necessário

No grafo acima, `check` pode nos enviar de volta para `write`, e `write` nos envia novamente para `check`. Esse movimento de ida e volta entre dois nós é chamado de **ciclo (cycle)**.

Um ciclo é algo muito poderoso, porque é assim que um sistema se autocorrige. Escrever, revisar, escrever melhor, revisar novamente. É exatamente assim que um ser humano trabalha, e essa também é a ideia por trás de um [Reflection Agent](/blog/reflection-agent-agente-de-reflexao).

Mas há um porém. Um ciclo pode executar para sempre. Se o revisor nunca der uma nota oito, nosso grafo vai continuar escrevendo e verificando até nosso orçamento acabar.

Portanto, todo ciclo precisa ter uma condição de parada. É por isso que estávamos contando as tentativas dentro do nó `check`.

```text
def route_after_check(state):
    if state["score"] >= 8:
        return "send"
    if state["attempts"] >= 3:
        return "ask_human"
    if not state["documents"]:
        return "search"
    return "write"
```

Aqui, adicionamos duas linhas essenciais. Depois de três tentativas, o grafo para de tentar por conta própria e passa o trabalho para um humano por meio de um novo nó `ask_human`. Também precisamos adicionar esse nó ao grafo, caso contrário o grafo não saberá para onde esse caminho leva.

```text
graph.add_node("ask_human", ask_human)
graph.add_edge("ask_human", "send")
```

Aqui, adicionamos o nó `ask_human` e o conectamos a `send`, de modo que até esse caminho de fallback chegue corretamente à última estação.

Nosso grafo completo agora se parece com o abaixo:

```text
understand  ->  search  ->  write  ->  check
check       ->  send        (a nota está boa)
check       ->  ask_human   (três tentativas encerradas)
check       ->  search      (não há documentos)
check       ->  write       (a resposta está fraca)
ask_human   ->  send
```

Aqui, podemos ver o formato completo do nosso sistema em uma única tela. Cada etapa é um nó, cada linha é uma aresta e não há comportamento oculto em lugar nenhum.

Nosso sistema agora falha de forma segura e previsível em vez de executar para sempre.

**Muito importante:** Todo ciclo no nosso grafo precisa ter um limite rígido.

## Uma execução completa, passo a passo

Agora, vamos percorrer uma execução completa e ver como o caderno de estado fica depois de cada nó. Essa é a melhor maneira de sentir como um grafo realmente funciona.

**Etapa 1:** O usuário faz uma pergunta, então o estado inicial é:

```text
question: "Qual é a nossa política de reembolso?"
intent: None, documents: [], answer: None, score: None, attempts: 0
```

**Etapa 2:** O nó `understand` executa e preenche a intenção:

```text
intent: "duração e condições da política de reembolso"
```

**Etapa 3:** O nó `search` executa e preenche os documentos:

```text
documents: ["policy-v3.pdf", "faq-refunds.md"]
```

**Etapa 4:** O nó `write` executa e preenche a resposta:

```text
answer: "Reembolsos são permitidos em até 30 dias."
```

**Etapa 5:** O nó `check` executa. A resposta não tem fontes, então o revisor dá uma nota baixa:

```text
score: 5, attempts: 1
```

**Etapa 6:** A aresta condicional lê o estado. A nota está abaixo de oito, os documentos estão presentes e as tentativas estão abaixo de três, então o caminho volta para `write`.

**Etapa 7:** O nó `write` executa novamente e, desta vez, escreve uma resposta melhor com fontes:

```text
answer: "Reembolsos são permitidos em até 30 dias após a compra, conforme policy-v3.pdf."
```

**Etapa 8:** O nó `check` executa novamente:

```text
score: 9, attempts: 2
```

**Etapa 9:** A aresta condicional lê o estado novamente. A nota é oito ou mais, então o caminho vai para `send`, e o grafo para ali.

Aqui, podemos notar algo muito bonito. O sistema encontrou seu próprio erro e o corrigiu e, ainda assim, nunca saiu do nosso controle, porque escrevemos nós mesmos cada caminho.

Isso foi tudo sobre uma única execução do nosso grafo. Agora, vamos ver como podemos deixar nosso grafo mais rápido.

## Ramificações paralelas: fazendo várias coisas ao mesmo tempo

Às vezes duas etapas não têm nada a ver uma com a outra. Pesquisar nossos documentos internos e pesquisar na web pública são tarefas completamente independentes. Executá-las uma depois da outra apenas desperdiça tempo.

Em um grafo, podemos enviar um nó para dois nós ao mesmo tempo.

```text
graph.add_edge("understand", "search_docs")
graph.add_edge("understand", "search_web")

graph.add_edge("search_docs", "merge")
graph.add_edge("search_web", "merge")
```

Aqui, podemos ver duas coisas. Primeiro, `understand` tem duas arestas de saída, então ambas as buscas começam juntas. Isso é chamado de fan-out. Segundo, ambas as buscas apontam para o mesmo nó `merge`, então o grafo espera as duas terminarem e só então continua. Isso é chamado de fan-in.

O nó `merge` junta os dois resultados.

```text
def merge(state):
    state["documents"] = state["doc_results"] + state["web_results"]
    return state
```

Aqui, simplesmente juntamos as duas listas na chave `documents`, e o restante do nosso grafo nem precisa saber que duas buscas aconteceram.

Fan-out e fan-in são dois dos padrões comuns que usamos para coordenar várias etapas juntas. Temos um artigo detalhado sobre [Orquestração de IA](/blog/orquestracao-de-ia-padroes) que cobre esses padrões de ponta a ponta.

**Nota:** Quando dois nós executam ao mesmo tempo, eles devem escrever em chaves diferentes do estado. Se ambos escreverem na mesma chave, um sobrescreverá silenciosamente o outro, e passaremos horas procurando esse bug.

## Checkpoints: pausar e retomar o grafo

Um grafo longo leva tempo. Ele chama modelos, chama ferramentas e espera por serviços lentos. Agora, o que acontece se o nosso servidor reiniciar no meio de uma execução? Em um loop simples, tudo se perde, e o usuário precisa recomeçar do zero.

É aqui que entra o **checkpointing**.

Depois que cada nó termina, o grafo salva o estado. Esse estado salvo é chamado de checkpoint. Se algo quebrar, carregamos o último checkpoint e continuamos exatamente daquele nó.

```text
graph = Graph(state, checkpointer=Database())

final_state = graph.run(state, thread_id="user-123")
```

Aqui, fornecemos um armazenamento ao grafo e atribuímos um identificador a essa execução específica. Depois de cada nó, o estado é salvo associado a esse ID. Se essa execução quebrar depois do nó `search`, chamamos `run` novamente com o mesmo `thread_id`, e o grafo começa em `write` em vez de começar em `understand`.

Isso só é possível porque todo o progresso do nosso sistema vive dentro de um único objeto de estado simples. Esse é mais um motivo pelo qual manter um estado limpo é tão valioso.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

Até agora, aprendemos como um grafo executa por conta própria. Agora é hora de aprender sobre o momento em que um humano entra no grafo.

## Human in the loop

Algumas etapas nunca devem acontecer sem um humano dizendo sim. Enviar um e-mail para um cliente. Emitir um reembolso. Excluir um registro. Enviar código para o aplicativo em produção.

Como nosso trabalho está dividido em nós, podemos simplesmente parar o grafo antes desse nó.

```text
graph.add_node("send_email", send_email, interrupt_before=True)
```

Aqui, marcamos um nó como ponto de parada. Quando o grafo chega a `send_email`, ele salva o estado e pausa. Nada é enviado ainda.

Agora, um humano abre o trabalho pendente, lê o rascunho e toma uma decisão.

```text
if human_says_yes:
    graph.resume(thread_id="user-123")
else:
    graph.update_state(thread_id="user-123", changes={"answer": edited_answer})
    graph.resume(thread_id="user-123")
```

Aqui, podemos ver que o humano pode permitir que o grafo continue ou primeiro corrigir a resposta dentro do estado e então permitir que ele continue. O grafo nem sabe que um humano tocou nele. Ele apenas lê o estado e segue adiante.

É assim que obtemos a velocidade da automação com a segurança da [revisão humana (Human in the Loop)](/blog/human-in-the-loop-agentes-ia).

Se quisermos nos aprofundar em Arquitetura de Agentes, Memória em Agentes e Uso de Ferramentas em Agentes, todos esses temas são ensinados desde os fundamentos no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Lidando com erros dentro de um grafo

Ferramentas falham. Redes falham. Modelos retornam saídas quebradas. Em um grande prompt, uma falha derruba tudo. Em um grafo, uma falha é apenas um nó se comportando mal, e podemos guardar isso dentro do estado como qualquer outra informação.

```text
def search(state):
    try:
        state["documents"] = db.search(state["intent"])
        state["error"] = None
    except Exception:
        state["error"] = "serviço de busca fora do ar"
    return state
```

Aqui, capturamos a falha e a escrevemos no estado em vez de deixar o grafo inteiro quebrar.

Em seguida, escrevemos uma função de roteamento que lê esse erro e decide o que fazer.

```text
def route_after_search(state):
    if state["error"]:
        return "search_web"
    if not state["documents"]:
        return "ask_human"
    return "write"
```

Depois, substituímos a aresta normal que sai de `search` por uma aresta condicional, conforme abaixo:

```text
graph.add_conditional_edge("search", route_after_search)
```

Aqui, podemos notar que uma falha agora é apenas um caminho normal no nosso grafo. Quando nossa própria busca está fora do ar, fazemos fallback para a busca na web. Quando não há absolutamente nada a partir do qual responder, perguntamos a um humano. Nada quebra, e o usuário sempre recebe alguma resposta.

É assim que construímos um sistema que continua funcionando mesmo em um dia ruim.

Agora que conhecemos o grafo completo, é hora de compará-lo com a outra forma popular de construir sistemas de IA.

## Graph Engineering vs Loop Engineering

[Loop Engineering](/blog/loop-engineering-em-ia) trata de um agente pensando em loop, decidindo sua própria próxima ação e parando quando sente que o trabalho está concluído. Graph Engineering trata de muitas pequenas etapas, com os caminhos entre elas escritos por nós.

Vamos tabular as diferenças entre Loop Engineering e Graph Engineering para facilitar o entendimento.

| Ponto | Loop Engineering | Graph Engineering |
| --- | --- | --- |
| Quem decide a próxima etapa | O modelo decide | Nosso código decide, usando a saída do modelo |
| Estrutura | Um loop de pensar e agir | Muitos nós conectados por arestas |
| Caminho em cada execução | Diferente todas as vezes | Mesmo caminho para a mesma situação |
| Testes | Difíceis, porque o caminho muda o tempo todo | Fáceis, podemos testar um nó de cada vez |
| Encontrar um bug | Lemos um longo histórico de tudo o que o modelo fez | Olhamos para o único nó que falhou |
| Liberdade do modelo | Muito alta | Apenas onde permitimos |
| Melhor para | Tarefas abertas e desconhecidas | Trabalhos conhecidos com estágios claros |

Para dominar Loop Engineering, Graph Engineering e Sistemas Multi-Agente, no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School construímos um AI Coding Agent do zero.

## Onde Graph Engineering funciona bem

- **Trabalho com estágios claros.** Tickets de suporte, processamento de reembolsos, revisão de documentos e redação de relatórios têm todos uma forma natural de estágios.
- **Trabalho que precisa de aprovação.** Como podemos pausar em qualquer nó, a revisão humana se encaixa de maneira muito natural.
- **Trabalho que precisa ser repetível.** A mesma entrada segue o mesmo caminho, então podemos testar e confiar no sistema.
- **Trabalho de longa duração.** Checkpoints permitem que um grafo sobreviva a reinicializações e continue por horas ou até dias.
- **Trabalho com partes independentes.** Ramificações paralelas concluem várias buscas ou várias verificações juntas.
- **Trabalho que precisa ser explicado.** Podemos mostrar o caminho exato que foi percorrido, nó por nó. Em bancos, saúde e área jurídica, isso importa muito.

## Onde Graph Engineering falha

- **Trabalho verdadeiramente aberto.** Se não conseguimos nem nomear os estágios, desenhar um grafo é apenas adivinhação. Um loop se encaixa melhor nesse caso.
- **Trabalho muito simples.** Se uma única chamada ao modelo responde à pergunta, um grafo só adiciona trabalho sem benefício.
- **Grafos que crescem sem cuidado.** Um grafo com sessenta nós e arestas indo para todos os lados é pior do que um grande prompt, porque agora a bagunça está espalhada por vários arquivos.
- **Um estado bagunçado.** Quando cada nó adiciona algumas chaves e ninguém remove nada, o estado vira um ferro-velho e nenhum nó pode ser entendido sozinho.
- **Dependências ocultas.** Se um nó precisa silenciosamente de uma chave que apenas algum nó anterior escreve, mover os nós de lugar vai quebrar o grafo de um jeito muito difícil de encontrar.
- **Ciclos sem limites.** Uma única condição de parada esquecida, e nosso grafo fica rodando em círculos a noite toda, e nós pagamos por cada rodada.

## Boas práticas em Graph Engineering

**Mantenha cada nó pequeno.** Um nó, um trabalho. Se não conseguirmos descrever um nó em uma frase curta, ele deve ser dividido em dois nós.

**Projete o estado primeiro.** Escreva cada chave, o que ela guarda e qual nó a preenche. Faça isso antes de escrever um único nó.

**Mantenha as decisões no código, não em prosa.** Deixe o modelo fornecer a nota, o rótulo ou a escolha. Deixe nosso próprio código ler esse valor e escolher o caminho. Esse único hábito nos dá a maior parte do controle.

**Coloque um limite em todo ciclo.** Conte as tentativas dentro do estado e tenha sempre um caminho de saída para o caso de a contagem terminar.

**Tenha sempre uma saída.** Todo caminho no grafo precisa chegar a um fim, inclusive os caminhos de erro. Um caminho que não leva a lugar nenhum é um sistema travado.

**Transforme falhas em caminhos.** Escreva o erro no estado e faça o roteamento a partir dele. Não deixe que uma chamada de ferramenta com falha derrube toda a execução.

**Desenhe o grafo no papel.** Se não conseguimos desenhá-lo, nossos colegas de equipe e usuários nunca vão entendê-lo. Um grafo que não pode ser desenhado é complexo demais.

**Registre logs de cada nó.** Salve qual nó executou, o que entrou e o que saiu. Quando algo dá errado, esse log nos leva direto ao nó culpado. É isso que nos dá [observabilidade](/blog/observabilidade-em-agentes-de-ia) real no nosso sistema.

**Teste nó por nó.** Cada nó é apenas uma função de estado para estado, então podemos testá-lo sozinho com um estado fixo e sem nenhum modelo. Essa é uma vantagem enorme em relação a um grande prompt.

**Comece com uma linha reta.** Construa primeiro o caminho funcional mais simples. Adicione ramificações, ciclos e trabalho paralelo apenas quando um problema real pedir por eles.

## Conclusão

Graph Engineering é uma ideia simples. Divida o trabalho em pequenas etapas, escreva os caminhos entre essas etapas e mantenha todo o progresso dentro de um único estado compartilhado.

Quando fazemos isso, nosso sistema de IA deixa de ser uma caixa-preta que às vezes funciona. Ele se torna um sistema que podemos ver, testar, pausar, retomar, corrigir e explicar para qualquer pessoa.

O modelo continua fazendo o raciocínio. O grafo decide para onde esse raciocínio vai.

Agora você já entendeu Graph Engineering e pode começar a desenhar seu próprio grafo para o sistema que está construindo.

## Perguntas Frequentes

### Graph Engineering é a mesma coisa que prompt chaining?

Não. O prompt chaining divide o trabalho em chamadas separadas que executam uma após a outra, mas uma cadeia sempre avança em linha reta e nunca volta atrás. Graph Engineering mantém essas pequenas etapas e adiciona a capacidade de voltar, ramificar e tomar decisões, com os caminhos entre as etapas escritos por nós.

### O modelo escolhe a próxima etapa em Graph Engineering?

Não. O modelo pode fornecer uma nota, um rótulo ou uma escolha, mas nosso próprio código lê esse valor do estado e escolhe o caminho. Deixamos o modelo fazer o raciocínio e mantemos o controle do fluxo conosco. Esse é o coração de Graph Engineering.

### Todo nó em um grafo precisa chamar um modelo de IA?

Não. Um nó é apenas uma função que recebe o estado atual, executa uma pequena tarefa e retorna o estado atualizado. Um nó pode chamar um modelo, chamar uma ferramenta, consultar um banco de dados ou executar código comum sem nenhum modelo. É também por isso que podemos testar cada nó separadamente.

### LangGraph é a mesma coisa que Graph Engineering?

Não. Graph Engineering é a prática de projetar um sistema de IA como nós, arestas e estado. LangGraph é a biblioteca mais popular construída para esse trabalho. Essas bibliotecas nos oferecem as mesmas três ideias de nó, aresta e estado, apenas com nomes ligeiramente diferentes.

### O que acontece se dois nós paralelos escreverem na mesma chave do estado?

Um sobrescreverá silenciosamente o outro. Quando dois nós executam ao mesmo tempo em ramificações paralelas, eles devem escrever em chaves diferentes do estado. Um nó de merge pode então juntar os resultados, de modo que o restante do grafo não precise saber que duas ramificações executaram juntas.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/what-is-graph-engineering).
