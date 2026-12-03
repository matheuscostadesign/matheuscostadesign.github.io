---
title: "LangChain: como funciona o framework para aplicações com LLMs"
description: "LangChain é um framework para construir aplicações com LLMs, conectando o modelo aos seus dados, ferramentas e lógica por meio de chains, memória e agentes."
slug: como-funciona-langchain
author: Matheus Costa
categories: "Engenharia Agêntica"
image: /assets/images/posts/2026/12/fde/how-does-langchain-work.webp
imageCaption: "Arquitetura do framework LangChain conectando prompt templates, LLMs, parsers, memória, RAG e agentes com ferramentas"
comments: true
---

LangChain é um framework que nos ajuda a construir aplicações impulsionadas por Large Language Models (LLMs). Ele fica entre nós e o LLM, conectando o modelo aos nossos dados, às nossas ferramentas e à nossa lógica.

Neste artigo, vamos aprender como o LangChain funciona. Também veremos por que precisamos dele, o que são chains, prompts, memória e output parsers, como recuperação (retrieval) e agentes se encaixam e como todo o fluxo funciona em conjunto no mundo real.

Vamos abordar o seguinte:

- O que é LangChain?
- Por que precisamos do LangChain?
- A ideia central por trás do LangChain
- LLM e Prompt Template
- O que é uma Chain?
- Output Parser
- Memória
- Retrieval e RAG
- Ferramentas e Agentes
- Um fluxo completo de como o LangChain funciona

## O que é LangChain?

**LangChain é um framework que nos ajuda a construir aplicações impulsionadas por Large Language Models.**

Antes de avançarmos, vamos entender primeiro um termo. Um **Large Language Model**, também chamado de **LLM**, é um modelo que entende e gera texto semelhante ao humano. O ChatGPT é construído sobre um LLM. Nós entregamos algum texto para ele, e ele nos devolve algum texto.

O LangChain é uma ferramenta que fica entre nós e o LLM. Ele nos ajuda a conectar o LLM com outros elementos, como nossos dados, nossas ferramentas e nossa lógica.

Em palavras simples, o LangChain nos ajuda a construir aplicações inteligentes que conversam com um LLM e realizam trabalho útil para nós.

Vamos decompor o nome para entender melhor.

> LangChain = Lang + Chain

Aqui, `Lang` significa Language (Linguagem), referindo-se ao modelo de linguagem. E `Chain` (Cadeia) significa unir várias etapas, uma após a outra. Portanto, o LangChain trata de encadear várias etapas em um fluxo contínuo.

Essa ideia de conectar prompts passo a passo, em que a saída de um prompt se torna a entrada do próximo, é chamada de Prompt Chaining. Temos um artigo detalhado sobre [como funciona o Prompt Chaining](/blog/prompt-chaining-encadeamento-de-prompts) que explica isso passo a passo.

Agora que entendemos o que é LangChain, vamos entender por que precisamos dele.

## Por que precisamos do LangChain?

Digamos que queremos construir uma aplicação simples. Passamos uma pergunta para ela e recebemos uma resposta usando um LLM. Isso é fácil. Enviamos nosso texto para o LLM e recebemos a resposta.

Mas aplicações reais não são tão simples assim. Vamos ver por quê.

Suponha que queremos que nossa aplicação faça o seguinte:

- Receba uma pergunta do usuário.
- Busque respostas nos nossos próprios documentos.
- Lembre-se das mensagens anteriores na conversa.
- Chame uma calculadora ou um mecanismo de busca quando necessário.
- Formate a resposta final de maneira limpa.

Fazer tudo isso manualmente se torna bagunçado. Precisamos escrever muito código para colar cada peça na outra. Precisamos gerenciar a ordem das etapas. Precisamos lidar com os dados trafegando de uma etapa para a próxima.

Isso é difícil de construir e ainda mais difícil de manter.

É aqui que o LangChain entra em cena para ajudar.

O LangChain nos oferece blocos de construção prontos. Nós apenas conectamos esses blocos como peças de Lego. Cada bloco faz um trabalho, e o LangChain os une.

Dessa forma, podemos usar o LangChain para resolver o problema interessante de construir aplicações complexas com LLMs de maneira muito simples.

Agora que aprendemos por que precisamos do LangChain, é hora de entender a ideia central por trás dele.

## A ideia central por trás do LangChain

A ideia central do LangChain é muito simples.

> Pegue pequenos blocos de construção e encadeie-os para formar um fluxo completo.

Vamos entender isso com uma analogia.

Considere uma linha de montagem de uma fábrica. Um carro é construído passo a passo. Primeiro, a carroceria é feita. Depois, o motor é adicionado. Em seguida, as rodas são fixadas. Por fim, a pintura é feita. Cada estação realiza um trabalho e passa o carro para a próxima estação.

O LangChain funciona da mesma maneira. Cada bloco realiza uma pequena tarefa. A saída de um bloco se torna a entrada do próximo bloco. Isso é a chain.

Vamos mapear essa analogia para o LangChain para facilitar o entendimento.

| Linha de montagem | LangChain |
| --- | --- |
| Matéria-prima entrando | Entrada do usuário |
| Uma única estação de trabalho | Um bloco de construção |
| O carro avançando | Dados passando para a próxima etapa |
| O carro finalizado | A resposta final |

Agora temos a visão geral. A seguir, vamos aprender sobre cada bloco de construção um por um. Não se preocupe, veremos cada um deles em detalhes.

## LLM e Prompt Template

O primeiro bloco é o **LLM**, que é o cérebro da nossa aplicação. Já sabemos que o LLM recebe texto e retorna texto.

Mas, antes de enviar texto ao LLM, precisamos prepará-lo cuidadosamente. O texto que enviamos ao LLM é chamado de **Prompt**.

Em palavras simples, um prompt é a instrução que damos ao LLM.

Na maioria das vezes, nosso prompt não é fixo. Uma parte dele muda conforme o usuário. É aí que entra o **Prompt Template**.

**Um Prompt Template é um prompt pronto com alguns espaços em branco que preenchemos em tempo de execução.**

Vamos ver o código de um prompt template abaixo:

```text
from langchain_core.prompts import PromptTemplate

template = PromptTemplate.from_template(
    "Explique {topic} em palavras simples para um iniciante."
)

prompt = template.format(topic="LangChain")
```

Aqui, criamos um template com um espaço em branco chamado `topic`. Quando chamamos `format` e passamos `topic="LangChain"`, o espaço em branco é preenchido. O prompt final se torna "Explique LangChain em palavras simples para um iniciante."

É assim que um prompt template nos ajuda a reutilizar o mesmo prompt com valores diferentes. Ele facilita muito a nossa vida.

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

Agora temos um prompt pronto. Vamos aprender como unir o prompt template ao LLM. É aqui que entra a chain.

## O que é uma Chain?

**Uma Chain é a união de vários blocos de forma que a saída de um bloco flua para o próximo bloco.**

Em palavras simples, uma chain é um pipeline de etapas.

Digamos que queremos uma chain simples. Primeiro, o prompt template preenche o tópico do usuário. Depois, o LLM lê esse prompt e fornece uma resposta. Essa é uma chain de duas etapas.

Vamos ver o código de uma chain abaixo:

```text
from langchain_openai import ChatOpenAI
from langchain_core.prompts import PromptTemplate

llm = ChatOpenAI(model="gpt-4o-mini")

template = PromptTemplate.from_template(
    "Explique {topic} em palavras simples para um iniciante."
)

chain = template | llm

result = chain.invoke({"topic": "LangChain"})
```

Aqui, podemos ver algumas coisas importantes. Criamos o bloco `llm` e o bloco `template`. Depois os unimos usando o símbolo `|`. Esse símbolo `|` é o pipe e significa "envie a saída do lado esquerdo para o lado direito".

Portanto, `template | llm` significa que o prompt preenchido pelo template vai direto para o LLM. Quando chamamos `invoke` com o nosso tópico, os dados fluem pela chain e obtemos um resultado.

Esse é o coração do LangChain. Construímos pequenos blocos e os unimos com o pipe.

Vamos visualizar essa chain abaixo:

```text
  entrada do usuário       prompt preenchido           resposta
      {topic}                    texto                  texto
         |                         |                      |
         v                         v                      v
  +------------+    pipe    +------------+    pipe    +--------+
  |  Template  | ---------> |    LLM     | ---------> | Parser |
  +------------+            +------------+            +--------+
   preenche o               o cérebro:                limpa a
   espaço em                lê o prompt e             resposta em
   branco                   gera uma resposta         um resultado
```

Aqui, podemos ver que os dados fluem da esquerda para a direita. A linha superior mostra os dados em cada conexão, e a linha inferior mostra o que cada bloco faz. O `Template` preenche o espaço em branco e passa o prompt preenchido para o `LLM`. O `LLM` é o cérebro: ele lê o prompt e passa sua resposta adiante para o `Parser`. O pipe `|` entre cada bloco é o que leva a saída de um bloco para o próximo bloco. É exatamente isso que uma chain significa.

Para aprender em profundidade como construir aplicações com LLMs usando LangChain e LangGraph, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

Agora entendemos a chain. Mas o LLM nos devolve texto puro. Muitas vezes precisamos da resposta em uma estrutura limpa. Então, vamos aprender sobre o output parser.

## Output Parser

**Um Output Parser pega o texto bruto do LLM e o converte em uma forma limpa e estruturada.**

Em palavras simples, o LLM fala em texto puro, e o output parser transforma esse texto em algo que nosso programa consegue usar facilmente.

Digamos que pedimos ao LLM uma lista de três frutas. O LLM retorna "maçã, banana, manga" como texto puro. Mas, no nosso código, precisamos de uma lista real com três itens separados. O output parser faz essa conversão para nós.

Vamos ver o código de um output parser abaixo:

```text
from langchain_core.output_parsers import StrOutputParser

parser = StrOutputParser()

chain = template | llm | parser

result = chain.invoke({"topic": "LangChain"})
```

Aqui, adicionamos mais um bloco chamado `parser` à nossa chain. Agora os dados fluem por três blocos. O template preenche o prompt, o LLM fornece uma resposta e o parser limpa essa resposta em uma string simples. O `StrOutputParser` simplesmente nos devolve texto limpo em vez do objeto de mensagem completo.

É assim que um output parser deixa o resultado final organizado e pronto para uso.

Agora, nossa chain consegue receber entrada, conversar com o LLM e limpar a saída. Mas há um problema: nossa aplicação esquece tudo depois de cada mensagem. Vamos resolver isso com memória.

## Memória

Digamos que estamos conversando com a nossa aplicação. Perguntamos: "Quem é Albert Einstein?" A aplicação responde corretamente. Depois perguntamos: "Onde ele nasceu?"

Mas há um problema. A aplicação não sabe quem é "ele", porque esqueceu a mensagem anterior. Cada chamada ao LLM começa do zero, e ele não se lembra do passado por conta própria.

É aqui que a **[Memória](/blog/memoria-em-agentes-de-ia)** entra em cena.

**Memória é a parte do LangChain que armazena as mensagens anteriores de uma conversa para que a aplicação consiga lembrar do contexto.**

Em palavras simples, a memória dá à nossa aplicação o poder de recordar o que foi dito antes.

Vamos entender como isso funciona. Cada vez que o usuário envia uma nova mensagem, o LangChain pega as mensagens antigas da memória e as adiciona ao novo prompt. Assim, o LLM enxerga a conversa completa, e não apenas a última mensagem.

Vamos ver um fluxo simples de memória abaixo:

```text
Turno 1
Armazenado na memória: "Usuário: Quem é Albert Einstein?"

Turno 2
Memória + nova mensagem são enviadas juntas:
"Usuário: Quem é Albert Einstein?
 IA: Albert Einstein foi um físico famoso.
 Usuário: Onde ele nasceu?"
```

Aqui, podemos notar que, no segundo turno, a conversa anterior é adicionada antes da nova pergunta. Agora o LLM sabe que "ele" se refere a Albert Einstein. A memória leva o contexto adiante.

É assim que a memória faz nossa aplicação parecer uma conversa de verdade. Problema resolvido.

Agora nossa aplicação consegue se lembrar do chat. Mas e se quisermos que ela responda usando nossos próprios documentos? O LLM não conhece nossos dados privados. Vamos resolver isso com retrieval.

## Retrieval e RAG

O LLM é treinado com dados gerais da internet. Ele não conhece os documentos da nossa empresa, nossas anotações pessoais ou nossos arquivos mais recentes.

Digamos que temos um manual da empresa de 200 páginas. Queremos que nossa aplicação responda perguntas com base nesse manual. O LLM nunca o viu. Então, como ensinamos a aplicação sobre ele?

É aqui que entra a **Recuperação (Retrieval)**.

**Retrieval significa buscar os trechos mais relevantes dos nossos próprios dados e entregá-los ao LLM junto com a pergunta.**

Esse padrão completo tem um nome. Ele é chamado de **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)**, sigla para **Retrieval-Augmented Generation** (Geração Aumentada por Recuperação). Em palavras simples, primeiro recuperamos a informação certa e depois deixamos o LLM gerar a resposta usando essa informação.

Vamos entender as etapas de como o retrieval funciona.

**Etapa 1:** Quebramos nosso documento grande em pequenos pedaços chamados [chunks](/blog/estrategias-de-chunking-para-rag).

**Etapa 2:** Convertemos cada chunk em uma lista de números chamada **[embedding](/blog/o-que-sao-embeddings)**. Um embedding é apenas uma forma de representar texto como números para que o computador possa comparar significados.

**Etapa 3:** Armazenamos todos esses embeddings em um banco de dados especial chamado **[Vector Store](/blog/banco-de-dados-vetorial-vector-database)** (banco de dados vetorial). Um vector store é um banco de dados feito para [buscar por significado](/blog/busca-semantica-como-funciona), e não apenas por palavras exatas.

**Etapa 4:** Quando o usuário faz uma pergunta, transformamos a pergunta em um embedding também e pesquisamos no vector store pelos chunks mais próximos.

**Etapa 5:** Enviamos esses chunks correspondentes mais a pergunta para o LLM, e o LLM responde usando esse conteúdo.

Podemos visualizar o fluxo de RAG abaixo:

```text
  Nosso documento
         |
         v
  +----------+    +------------+    +--------------+
  |  Chunks  | -> | Embeddings | -> | Vector Store |
  +----------+    +------------+    +--------------+
                                           ^
                                           | busca por significado
                                           |
  Pergunta do usuário --> Embedding -------+
                                           |
                                           v
                                chunks correspondentes
                                           |
                                           v
                         Pergunta do usuário + chunks encontrados
                             combinados em um único prompt
                                           |
                                           v
                              +-----------------------+
                              |          LLM          | --> Resposta
                              +-----------------------+
```

Aqui, podemos ver que a linha superior prepara nossos dados uma única vez. Dividimos o documento em chunks, transformamos cada chunk em um embedding e armazenamos tudo no `Vector Store`. Quando o usuário faz uma pergunta, transformamos a pergunta em um embedding também e pesquisamos no `Vector Store` por significado. Os chunks correspondentes e a pergunta são então combinados em um único prompt, que é enviado ao `LLM`, responsável por gerar a resposta final a partir dos nossos próprios dados.

Vamos ver um código simplificado para retrieval abaixo:

```text
relevant_chunks = vector_store.similarity_search("Qual é a política de férias?")

chain = prompt_with_context | llm | parser

result = chain.invoke({
    "context": relevant_chunks,
    "question": "Qual é a política de férias?"
})
```

Aqui, podemos ver que primeiro buscamos no vector store os chunks relacionados à política de férias. Depois passamos tanto os chunks quanto a pergunta para a nossa chain. Agora o LLM lê nossos próprios dados e responde a partir deles.

É assim que o retrieval e o RAG permitem que o LLM responda perguntas com base nos nossos dados privados. Essa é a beleza do LangChain.

Temos um artigo detalhado sobre [Agentic RAG](/blog/agentic-rag-como-funciona) que leva esse padrão de recuperação ainda mais longe.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

Agora, nossa aplicação consegue usar memória e nossos próprios documentos. Mas às vezes o LLM precisa agir no mundo real, como pesquisar na web ou fazer cálculos matemáticos. Vamos aprender sobre ferramentas e agentes.

## Ferramentas e Agentes

O LLM é muito bom em linguagem, mas não é bom em tudo. Por exemplo, o LLM é fraco em matemática exata e não conhece informações em tempo real de hoje.

Digamos que perguntamos: "Como está o clima em Delhi agora?" O LLM não tem como saber disso, porque não possui conexão ao vivo com a previsão do tempo.

É aí que entra a ideia de **Ferramentas (Tools)**.

**Uma Tool é uma função externa, como uma calculadora, um mecanismo de busca ou um serviço de clima, que pode ser executada para fazer algo que o LLM não consegue fazer sozinho.**

Em palavras simples, uma ferramenta é um ajudante que é executado quando o LLM não consegue realizar o trabalho por conta própria.

Agora, há um ponto muito importante que as pessoas costumam entender errado. O LLM não executa a ferramenta sozinho. O LLM apenas [recomenda qual ferramenta usar](/blog/function-calling-em-llms-como-funciona) e qual entrada passar para ela. A chamada real à ferramenta é feita pelo nosso código. O LLM é o conselheiro, e o nosso código é o executor.

Portanto, a próxima grande pergunta é: quem recebe a recomendação do LLM e executa a ferramenta de fato? É aqui que entra o **[Agente (Agent)](/blog/o-que-e-agente-de-ia-como-funciona)**.

**Um Agente é um controlador inteligente que usa o LLM para decidir qual ferramenta usar e em qual ordem, então executa essa ferramenta, pega o resultado de volta e o entrega ao LLM, até que a tarefa esteja completa.**

Em palavras simples, o agente [trabalha em loop](/blog/loop-de-agente-de-ia). Ele pergunta ao LLM o que fazer em seguida. O LLM recomenda uma ferramenta e a entrada para ela. O agente executa essa ferramenta, observa o resultado e envia o resultado de volta ao LLM. Então pergunta novamente ao LLM qual é o próximo passo. Ele continua fazendo isso até concluir a tarefa.

Vamos ver um exemplo numérico passo a passo de como um agente funciona. Suponha que o usuário pergunte: "Quanto é 25 vezes 18, e isso é maior que 400?"

**Etapa 1:** O agente envia a pergunta ao LLM. O LLM recomenda a ferramenta de calculadora com a entrada `25 * 18`.

**Etapa 2:** O agente executa a ferramenta de calculadora com `25 * 18`. A ferramenta retorna `450`.

**Etapa 3:** O agente envia `450` de volta ao LLM. O LLM compara `450` com `400` e vê que `450` é maior que `400`.

**Etapa 4:** O LLM formula a resposta final: "25 vezes 18 é 450, que é maior que 400."

Aqui, podemos notar que a conta não foi chutada. O agente executou uma ferramenta real para o cálculo e depois o LLM raciocinou sobre o resultado. Isso torna a resposta confiável.

Quando essas etapas, decisões e loops do agente ficam complexos, podemos organizá-los como um grafo e deixar o framework executá-los por nós. Temos um artigo detalhado sobre [como funciona o LangGraph](/blog/como-funciona-langgraph) que explica isso passo a passo.

**Nota:** O agente usa o LLM como seu cérebro para tomar decisões e as ferramentas como suas mãos para executar ações.

É assim que ferramentas e agentes dão à nossa aplicação o poder de realizar trabalho real.

Para se aprofundar em Agentes de IA e uso de ferramentas, e construir um AI Coding Agent do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

Agora que aprendemos sobre cada bloco de construção, vamos juntar todos eles em um fluxo completo.

## Um fluxo completo de como o LangChain funciona

Vamos conectar tudo o que aprendemos em uma única história. Suponha que um usuário abra nossa aplicação e faça uma pergunta sobre o manual da nossa empresa.

**Etapa 1:** O usuário digita a pergunta na nossa aplicação.

**Etapa 2:** O LangChain busca as mensagens anteriores na memória e as adiciona como contexto.

**Etapa 3:** O LangChain usa retrieval para buscar os chunks correspondentes no vector store.

**Etapa 4:** O prompt template combina a pergunta, a memória e os chunks recuperados em um único prompt final.

**Etapa 5:** Esse prompt flui para o LLM por meio da chain.

**Etapa 6:** Se a tarefa exigir uma ação, o LLM recomenda uma ferramenta, e o agente executa essa ferramenta e traz o resultado de volta ao LLM.

**Etapa 7:** O LLM produz uma resposta.

**Etapa 8:** O output parser limpa a resposta em um formato organizado.

**Etapa 9:** A resposta limpa é exibida ao usuário, e as novas mensagens são salvas na memória para o próximo turno.

O fluxo completo se parece com o diagrama abaixo:

```text
   Pergunta do usuário
           |
           v
  +------------+        +-----------+        +---------------+
  |  Memória   | -----> |  Prompt   | <----- | Retrieval /   |
  | (contexto) |        | Template  |        | Vector Store  |
  +------------+        +-----------+        +---------------+
        ^                     |
        |                     v
        |               +-----------+  agente chama  +--------+
        |               |    LLM    | <------------> | Tools  |
        |               +-----------+ (LLM recomenda)+--------+
        |                     |
        |                     v
        |               +-----------+
        |               |  Parser   |
        |               +-----------+
        |                     |
        |                     v
        |         Resposta limpa ao usuário
        |                     |
        +---------------------+
          salva novas mensagens
```

Aqui, podemos ver como todos os blocos trabalham juntos. A pergunta primeiro reúne contexto da `Memória` e chunks correspondentes do `Retrieval`. O `Prompt Template` combina tudo em um único prompt e envia ao `LLM`. Quando uma ação é necessária, o `LLM` recomenda uma ferramenta, e o `Agente` executa essa ferramenta e devolve o resultado ao `LLM`. A resposta passa então pelo `Parser` para ficar limpa e, por fim, retorna ao usuário enquanto as novas mensagens são salvas na `Memória` para o próximo turno.

Aqui, podemos ver como cada bloco faz um trabalho e passa seu resultado para o próximo bloco. A entrada entra por um lado, percorre a chain e a resposta final sai pelo outro lado. Essa é exatamente a linha de montagem sobre a qual falamos no início.

É assim que o LangChain funciona de ponta a ponta. Vamos recapitular rapidamente o que aprendemos.

LangChain é um framework que nos ajuda a construir aplicações impulsionadas por LLMs. Ele nos fornece pequenos blocos de construção e nos permite encadeá-los.

Aprendemos sobre o prompt template que prepara o texto, a chain que conecta os blocos e o output parser que limpa o resultado. Aprendemos sobre a memória que lembra a conversa, o retrieval e o RAG que trazem nossos próprios dados, e as ferramentas e agentes que realizam ações reais.

Agora você já entendeu como o LangChain funciona.

## Perguntas Frequentes

### LangChain é um LLM?

Não. LangChain não é um LLM. Ele é um framework que fica entre nós e o LLM. Ele nos fornece blocos de construção prontos, como prompt templates, chains, output parsers, memória, retrieval e ferramentas, ajudando a conectar o LLM aos nossos dados, às nossas ferramentas e à nossa lógica.

### O LLM executa ferramentas sozinho no LangChain?

Não. O LLM apenas recomenda qual ferramenta usar e qual entrada passar para ela. A chamada real à ferramenta é feita pelo nosso código por meio do agente. O agente executa a ferramenta, pega o resultado de volta e o entrega ao LLM, até que a tarefa seja concluída.

### Um LLM lembra das mensagens anteriores sem memória?

Não. Cada chamada ao LLM começa do zero, e ele não se lembra do passado por conta própria. A memória do LangChain armazena as mensagens anteriores e as adiciona a cada novo prompt, para que o LLM veja a conversa completa e saiba, por exemplo, a quem "ele" se refere.

### O que o símbolo pipe faz em uma chain do LangChain?

O pipe `|` envia a saída do lado esquerdo para o lado direito. Por exemplo, `template | llm | parser` significa que o prompt preenchido vai para o LLM, e a resposta do LLM vai para o parser. É assim que unimos pequenos blocos em uma única chain.

### Quando devemos usar LangGraph em vez de uma chain simples do LangChain?

Devemos usar LangGraph quando as etapas, decisões e loops do agente se tornam complexos. Nesse caso, podemos organizá-los como um grafo e deixar que o framework os execute por nós.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-langchain-work).
