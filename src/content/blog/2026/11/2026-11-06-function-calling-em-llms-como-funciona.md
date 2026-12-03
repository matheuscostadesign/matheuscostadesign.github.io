---
title: "Function Calling em LLMs: como modelos executam ferramentas e APIs externas"
description: "Function Calling permite que um LLM use ferramentas e APIs externas. O modelo não executa a função: ele indica ao seu código qual chamar e com quais entradas."
slug: function-calling-em-llms-como-funciona
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/how-does-function-calling-work-in-llms.webp
imageCaption: "Fluxo de Function Calling em LLMs ilustrando a comunicação estruturada em JSON entre o modelo e a aplicação que executa APIs externas."
comments: true
---

Function Calling é a forma de permitir que um LLM utilize ferramentas externas, APIs e funções para realizar tarefas. O modelo não executa a função por conta própria. Ele apenas informa ao nosso código qual função chamar e com quais entradas.

Neste artigo, vamos aprender como o Function Calling funciona em LLMs. Veremos o que ele é, por que precisamos dele, a percepção-chave por trás do seu funcionamento e como ele impulsiona agentes e assistentes de IA passo a passo.

Vamos abordar os seguintes tópicos:

- O que é Function Calling?
- Por que precisamos de Function Calling
- A percepção-chave: o modelo não executa a função
- Como o Function Calling funciona passo a passo
- Um exemplo concreto: `get_weather(city)`
- O loop de conversa
- Function Calling em múltiplos passos e em paralelo
- Relação com Structured Outputs e JSON Mode
- Uso no mundo real: a espinha dorsal dos Agentes de IA
- Resumo rápido

## O que é Function Calling?

**Function Calling é a forma de permitir que um LLM use ferramentas externas, APIs e funções para realizar tarefas.** Também é chamado de **tool calling**, e ambos os nomes significam exatamente a mesma coisa.

Antes de avançar, vamos garantir que alguns termos estejam claros.

Um **LLM** (Large Language Model) é o modelo por trás de ferramentas como o ChatGPT. Ele lê texto e gera texto. Essa é a única coisa que ele faz por conta própria.

Uma **função** é um pequeno bloco de código que executa um trabalho específico. Por exemplo, uma função pode consultar a previsão do tempo de hoje, enviar um e-mail ou buscar um preço em um banco de dados.

Uma **API** é uma porta de entrada que permite que um programa peça algo a outro programa. Por exemplo, um serviço meteorológico oferece uma API para que o nosso programa possa consultar a temperatura atual.

Portanto, em palavras simples, Function Calling significa entregar ao LLM uma lista de funções que ele tem permissão para usar, permitindo que o LLM solicite a execução de uma delas sempre que precisar de ajuda do mundo externo.

Digamos que estamos construindo um assistente de chat. Um usuário pergunta: "Como está o clima em Paris agora?" O LLM sozinho não consegue responder a isso corretamente, porque não conhece o clima em tempo real. Mas se conectarmos uma função de clima a ele, o assistente consegue obter a resposta verdadeira.

É isso que o Function Calling nos oferece. Ele é a ponte entre o modelo que escreve texto e o mundo real, que possui dados ao vivo e ações concretas.

## Por que precisamos de Function Calling

Para entender por que precisamos dele, precisamos primeiro compreender a limitação de um LLM.

**Um LLM apenas gera texto.** Ele não consegue buscar dados em tempo real nem executar ações reais por conta própria.

Vamos tornar isso concreto com uma pequena história.

Suponha que perguntemos a um LLM puro: "Como está o clima em Paris agora?"

O modelo foi treinado com textos do passado. Ele não tem conexão ao vivo com uma estação meteorológica. Logo, só pode chutar com base em padrões antigos. Muitas vezes, responderá com uma frase confiante que parece correta, mas que na verdade foi inventada. Essa resposta inventada é chamada de **[alucinação](/blog/por-que-llms-alucinam-explicacao-tokens)**.

Agora suponha que peçamos: "Envie um e-mail para o meu gestor dizendo que vou me atrasar."

O LLM consegue redigir um e-mail perfeito. Mas não consegue enviá-lo de fato. Ele não tem mãos. Ele só consegue produzir texto.

Temos, portanto, duas grandes lacunas:

- **Lacuna de dados em tempo real:** o modelo não sabe nada do que aconteceu após seu treinamento e não consegue consultar informações externas.
- **Lacuna de ação:** o modelo não consegue fazer nada no mundo real — não envia, não reserva, não salva e não paga nada.

Precisávamos de uma solução para isso, e o Function Calling foi introduzido justamente para resolver esse problema.

A ideia é simples. Nossa aplicação já sabe como consultar o clima ao vivo e como enviar e-mails — isso é código comum que nós escrevemos. O modelo, por sua vez, é excelente em entender linguagem e decidir o que fazer. Então, e se deixarmos o modelo decidir qual função usar e deixarmos nossa aplicação realmente executá-la?

É exatamente assim que o Function Calling fecha ambas as lacunas. Ele entra em cena para conectar o modelo de linguagem inteligente às ferramentas reais que nosso código já possui.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## A percepção-chave: o modelo não executa a função

Esta é a ideia mais importante de todo o artigo, então vamos desacelerar aqui.

**O modelo não executa a função. Ele apenas gera uma solicitação estruturada pedindo que ela seja executada. Nossa aplicação é quem executa a função.**

Vale ler isso novamente, porque a maioria dos iniciantes se confunde exatamente neste ponto.

O LLM nunca toca no serviço de meteorologia. Ele nunca envia o e-mail. Ele não consegue fazer isso. Tudo o que ele pode fazer é gerar texto.

Assim, quando o modelo decide que uma função é necessária, ele faz a única coisa que sabe fazer — gera texto. Só que desta vez o texto é especial. É uma mensagem limpa e estruturada que diz: "Por favor, execute a função chamada `get_weather` com o argumento `city` definido como `Paris`." Aqui, um **argumento** significa simplesmente um valor de entrada que passamos para uma função.

Essa mensagem estruturada é escrita em **JSON**. JSON é um formato de texto simples para organizar dados em pares de chave e valor. Veremos um JSON real em instantes.

Portanto, o fluxo é dividido entre dois participantes:

```text
LLM (o cérebro)                  Nossa Aplicação (as mãos)
---------------                  -------------------------
Lê a pergunta
Decide que uma tool é necessária
Emite solicitação JSON     -->   Lê a solicitação JSON
  (nome + argumentos)            Executa a função real
                                 Obtém o resultado real
Escreve a resposta final   <--   Envia o resultado de volta
em linguagem natural
```

Aqui podemos ver que o modelo é o cérebro e a nossa aplicação são as mãos. O cérebro decide o que fazer, e as mãos realmente fazem.

Essa separação é o que mantém tudo seguro e correto. Nosso código permanece totalmente no controle. O modelo só pode sugerir uma chamada de função. Ele nunca consegue executar nada sozinho. Nós decidimos se vamos executá-la e o que fazer com o resultado.

Essa é a percepção-chave. Depois que você entende isso, todo o resto fica fácil.

Essa divisão entre decidir e executar é a base sobre a qual agentes reais são construídos. Para se aprofundar em Agentes de IA, Agentic AI e Arquitetura de Agentes, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School, onde abordamos esses temas desde os fundamentos.

## Como o Function Calling funciona passo a passo

Agora, vamos percorrer o processo completo do início ao fim. Existem cinco passos claros. Vamos analisar cada um deles em detalhes.

Antes de ler cada passo, vamos visualizar a viagem completa de ida e volta como um único loop:

```text
     prompt do usuário + esquemas das ferramentas
                          |
                          v
        +-----------------------------------+
        |                LLM                |
        |  decide que uma tool é necessária |
        |  e emite uma chamada JSON         |
        +-----------------------------------+
                          |
      chamada JSON        |   (nome + argumentos)
                          v
        +-----------------------------------+
        |          Nossa Aplicação          |
        |  executa a função real / API      |
        +-----------------------------------+
                          |
     resultado real       |   (dados ao vivo)
                          v
        +-----------------------------------+
        |                LLM                |
        |  lê o resultado e escreve a       |
        |  resposta final em texto normal   |
        +-----------------------------------+
                          |
                          v
             resposta final ao usuário
```

Aqui podemos ver que tudo se move em círculo. O prompt do usuário e os esquemas das ferramentas entram no modelo. O modelo não responde imediatamente — ele emite uma chamada de função em JSON. Essa chamada vai para a nossa aplicação, que executa a função real e obtém dados ao vivo. O resultado volta para o modelo e, somente então, o modelo escreve a resposta final para o usuário. O modelo e a nossa aplicação se revezam, e nosso código executa toda ação real.

**Passo 1: Descrevemos as funções disponíveis.**

Antes de a conversa começar, informamos ao modelo quais funções existem. Para cada função, fornecemos três coisas:

- **name** — como a função se chama, por exemplo `get_weather`.
- **description** — uma frase clara explicando o que ela faz, por exemplo "Obtém o clima atual para uma cidade."
- **parameters** — as entradas de que a função precisa, escritas como um **JSON schema**.

Um **JSON schema** é apenas uma descrição do formato dos dados. Ele indica quais campos existem, qual é o tipo de cada campo (texto, número, etc.) e quais são obrigatórios. Ele não contém valores reais. É como um formulário em branco que descreve quais caixas devem ser preenchidas.

**Passo 2: O usuário faz uma pergunta.**

O usuário digita algo, por exemplo: "Como está o clima em Paris?" Enviamos essa mensagem ao modelo junto com as descrições das funções do Passo 1.

**Passo 3: O modelo decide e retorna uma chamada JSON.**

O modelo lê a pergunta e a lista de funções. Ele entende que responder exige dados meteorológicos em tempo real. Por isso, não escreve uma frase comum. Em vez disso, retorna uma solicitação JSON estruturada nomeando a função `get_weather` e definindo o argumento `city` como `Paris`.

**Passo 4: Nosso código executa a função.**

Nossa aplicação lê esse JSON. Ela chama a função real `get_weather` com `city = "Paris"`. Essa função se comunica com a API meteorológica e obtém o resultado real, por exemplo, 18 graus e ensolarado.

**Passo 5: Enviamos o resultado de volta e o modelo escreve a resposta final.**

Enviamos o resultado do clima de volta ao modelo. Agora o modelo tem os dados em tempo real que lhe faltavam. Ele escreve uma frase clara e natural: "O clima em Paris está atualmente em 18 graus e ensolarado."

Esse é o loop completo. O modelo pediu uma ferramenta, nós a executamos, devolvemos o resultado e o modelo finalizou a resposta em linguagem natural.

Veja esses cinco passos resumidos em um único esquema:

```text
Passo 1: Descrevemos funções  -->  [ name, description, parameters ]
Passo 2: Usuário pergunta     -->  "Como está o clima em Paris?"
Passo 3: Modelo retorna JSON  -->  { "name": "get_weather",
                                     "arguments": { "city": "Paris" } }
Passo 4: Nosso código executa -->  get_weather("Paris") => 18C, ensolarado
Passo 5: Enviamos resultado   -->  modelo escreve a resposta final
```

É assim que o Function Calling funciona em alto nível. Agora, vamos torná-lo totalmente concreto com JSON real.

## Um exemplo concreto: `get_weather(city)`

A melhor maneira de aprender isso é analisando um exemplo. Vamos construir o assistente de clima de ponta a ponta.

Primeiro, no Passo 1, descrevemos nossa função para o modelo. Fazemos isso conforme abaixo:

```json
{
  "name": "get_weather",
  "description": "Get the current weather for a given city.",
  "parameters": {
    "type": "object",
    "properties": {
      "city": {
        "type": "string",
        "description": "The name of the city, for example Paris."
      }
    },
    "required": ["city"]
  }
}
```

Aqui podemos ver as três partes sobre as quais falamos. O `name` é `get_weather`. A `description` diz ao modelo o que a função faz. A parte `parameters` é o JSON schema. Ela informa que existe uma entrada chamada `city`, que seu `type` é `string` (ou seja, texto) e que ela é obrigatória (`required`). Repare que ainda não há nenhuma cidade real aqui — este é apenas o formulário em branco que descreve o formato esperado.

Em seguida, no Passo 2, o usuário faz uma pergunta, e nós a enviamos ao modelo junto com a descrição acima.

No Passo 3, o modelo decide que a função é necessária e retorna uma chamada JSON conforme abaixo:

```json
{
  "name": "get_weather",
  "arguments": {
    "city": "Paris"
  }
}
```

Aqui podemos notar que o modelo preencheu o formulário em branco. Ele escolheu a função `get_weather` e definiu o argumento `city` como `Paris`. O modelo não executou nada. Ele apenas produziu essa solicitação estruturada. É exatamente dessa requisição estruturada que vínhamos falando.

Agora vem o Passo 4. Nossa aplicação lê esse JSON e chama a função real. Em termos simples, nosso código executa:

```python
result = get_weather(city="Paris")
```

E recebe como retorno da API:

```json
{
  "temperature": 18,
  "condition": "sunny"
}
```

Aqui chamamos a função real `get_weather` com `city` definido como `Paris`. Essa função conversa com a API de clima e nos devolve o resultado em tempo real — 18 graus e ensolarado.

Por fim, no Passo 5, enviamos esse resultado de volta ao modelo como uma nova mensagem. O modelo agora possui os dados ao vivo que estavam faltando e escreve a resposta final:

> O clima em Paris está atualmente em 18 graus e ensolarado.

Problema resolvido! O usuário recebeu uma resposta correta e em tempo real. O modelo forneceu a linguagem, e a nossa função forneceu os dados reais. Dessa forma, conseguimos usar o Function Calling para resolver esse tipo de problema de maneira muito simples.

## O loop de conversa

Agora vamos entender a conversa como uma troca de mensagens em idas e vindas, porque as mensagens fluem em uma ordem específica.

Uma conversa com Function Calling não é uma única pergunta e resposta. Ela é um pequeno loop de mensagens entre nós e o modelo. Cada turno adiciona uma nova mensagem ao histórico, e mantemos o histórico completo para que o modelo sempre veja o que aconteceu antes.

Vamos acompanhar as mensagens uma por uma no nosso exemplo do clima:

```text
Mensagem 1 (user)     : "Como está o clima em Paris?"
Mensagem 2 (model)    : chamada de função -> get_weather(city="Paris")
Mensagem 3 (tool)     : resultado -> { "temperature": 18, "condition": "sunny" }
Mensagem 4 (model)    : "O clima em Paris está em 18 graus e ensolarado."
```

Aqui podemos ver quatro mensagens. O usuário fala primeiro. O modelo responde, mas em vez de escrever uma frase, pede uma ferramenta. Nós executamos a ferramenta e adicionamos o resultado como uma mensagem especial do tipo `tool`. Em seguida, o modelo lê o resultado e escreve a frase final.

O ponto importante a observar é o papel (role) de cada mensagem. A mensagem `user` é o que a pessoa digitou. A mensagem `model` pode ser tanto uma frase normal quanto uma chamada de função. A mensagem `tool` é o resultado que o nosso código devolve ao histórico.

Portanto, depois que nosso código executa uma função, sempre enviamos o resultado de volta para a mesma conversa. O modelo então decide o que fazer em seguida. Às vezes, escreve a resposta final. Outras vezes, solicita outra função. Esse é o loop, e nós o mantemos rodando até que o modelo produza uma resposta normal sem novas chamadas de função.

Essa troca contínua é exatamente o loop no qual um agente de IA opera. Temos um artigo detalhado sobre o [Loop de Agente de IA](/blog/loop-de-agente-de-ia) que explica como um agente continua ciclando por chamadas de ferramentas até concluir a tarefa.

## Function Calling em múltiplos passos e em paralelo

Até agora usamos apenas uma função. Mas tarefas reais frequentemente precisam de mais. Vamos ver dois casos.

**Function Calling em múltiplos passos (multi-step).**

Às vezes, o modelo precisa que funções sejam executadas uma após a outra, onde a segunda solicitação depende da primeira.

Digamos que o usuário pergunte: "O que devo vestir em Paris hoje?" Para responder bem, o modelo precisa primeiro saber o clima. Então ele recomenda `get_weather(city="Paris")`. Nosso código executa a função e devolve "18 graus e ensolarado". Agora o modelo tem o que precisa e escreve a recomendação de vestuário. Se a tarefa exigisse ainda mais dados, o modelo poderia recomendar outra função antes de responder. Cada rodada é apenas mais um turno do mesmo loop que acabamos de aprender.

**Function Calling em paralelo (parallel).**

Às vezes, o modelo precisa de várias informações que não dependem umas das outras. Nesse caso, ele pode solicitar mais de uma chamada de função ao mesmo tempo.

Digamos que o usuário peça: "Compare o clima em Paris e em Londres." As duas cidades são independentes, então o modelo pode retornar duas chamadas de função juntas, conforme abaixo:

```json
[
  { "name": "get_weather", "arguments": { "city": "Paris" } },
  { "name": "get_weather", "arguments": { "city": "London" } }
]
```

Aqui podemos ver duas chamadas em uma única lista. Nossa aplicação executa ambas as funções, coleta os dois resultados e envia ambos de volta ao modelo. O modelo então escreve uma única resposta combinada comparando as duas cidades.

**Nota:** Mesmo com chamadas em múltiplos passos e em paralelo, a percepção-chave não muda. O modelo apenas sugere as chamadas. Nosso código sempre as executa. Continuamos no controle o tempo todo.

É assim que o Function Calling escala de uma ferramenta simples para várias ferramentas trabalhando juntas.

Esse padrão de executar uma ferramenta, ler o resultado e então decidir o próximo passo é exatamente como um [Agente ReAct](/blog/agente-react-como-funciona) funciona, tema que abordamos em um artigo separado.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Relação com Structured Outputs e JSON Mode

Vimos que o modelo retorna JSON limpo para uma chamada de função. Agora vamos conectar isso a dois conceitos relacionados, porque iniciantes costumam confundi-los.

**Structured outputs** significa pedir ao modelo que retorne sua resposta em um formato fixo e previsível em vez de texto livre. Por exemplo, podemos querer que a resposta venha sempre como JSON com os campos `name`, `age` e `city`.

**JSON mode** é uma configuração que [força o modelo a responder apenas com JSON válido](/blog/constrained-decoding-em-llms), nunca com palavras extras ao redor.

Como esses recursos se relacionam com o Function Calling? Eles compartilham a mesma base. O Function Calling funciona porque o modelo é capaz de produzir um objeto JSON estrito e bem formado que obedece ao esquema que fornecemos. Essa capacidade de seguir um esquema é a mesma base por trás de structured outputs e JSON mode.

Veja a diferença entre eles na tabela abaixo para facilitar o entendimento:

| Conceito | O que faz | Quem executa algo |
| --- | --- | --- |
| Structured outputs | Força a resposta em um formato fixo de dados | Ninguém executa código; é apenas a resposta |
| JSON mode | Força a resposta a conter apenas JSON válido | Ninguém executa código; é apenas a resposta |
| Function Calling | Retorna uma solicitação JSON nomeando uma função e seus argumentos | Nossa aplicação executa a função real |

Aqui podemos ver a diferença central. Structured outputs e JSON mode tratam do formato da resposta. O Function Calling vai um passo além — o JSON que ele retorna é um pedido para que nosso código execute uma ação real. Function Calling é structured output colocado em ação.

Function Calling é onde começam os verdadeiros agentes que usam ferramentas. Cobrimos uso de ferramentas em Agentes, Model Context Protocol (MCP) e como construir um Agente de Programação com IA do zero em nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Uso no mundo real: a espinha dorsal dos Agentes de IA

Agora que entendemos como funciona, vamos ver por que isso importa tanto.

**Function Calling é a espinha dorsal dos agentes e assistentes de IA.**

Um **[Agente de IA](/blog/o-que-e-agente-de-ia-como-funciona)** é um sistema que não apenas conversa — ele trabalha em direção a um objetivo executando ações. Para executar ações, precisa usar ferramentas. E a forma como ele usa ferramentas é por meio do Function Calling. Sem ele, um agente só conseguiria falar, nunca agir.

Veja alguns exemplos de uso no mundo real:

- Um assistente de viagens chama `search_flights`, depois `book_flight` e depois `send_confirmation_email`.
- Um assistente de programação chama `read_file`, `edit_file` e `run_tests` para corrigir um bug.
- Um bot de suporte chama `lookup_order`, `check_refund_policy` e `issue_refund`.
- Um assistente de dados chama `run_sql_query` para responder perguntas a partir de um banco de dados ao vivo.

Em todos os casos, o padrão é exatamente o mesmo que aprendemos. Descrevemos as ferramentas. O usuário define um objetivo. O modelo recomenda quais ferramentas executar e em qual ordem. Nosso código executa as ferramentas e devolve os resultados. O modelo continua avançando até que o objetivo seja concluído.

Descrever essas ferramentas uma única vez, de modo que toda aplicação de IA possa reutilizá-las, é exatamente o que um padrão aberto chamado MCP nos oferece. Temos um artigo detalhado sobre [O que é MCP (Model Context Protocol)?](/blog/o-que-e-mcp-model-context-protocol) que cobre isso de ponta a ponta.

É por isso que o Function Calling é tão poderoso. Ele transforma um modelo que só sabe escrever texto em um sistema capaz de agir no mundo real — e faz isso de forma segura e controlada, porque nosso código executa cada ação.

Esse último ponto também é a nossa fronteira de segurança mais forte. O modelo apenas pede e nosso código decide, de modo que um modelo que tenha sido enganado ainda não consegue executar aquilo que nosso código se recusa a rodar. Temos um artigo detalhado sobre [Prompt Injection em LLMs](/blog/prompt-injection-em-llms-defesa) que explica como um modelo pode ser enganado e como projetamos defesas ao redor disso.

> Function Calling é a ponte entre linguagem e ação.

## Resumo rápido

Vamos recapitular rapidamente tudo o que aprendemos:

- **Function Calling** (também chamado de tool calling) permite que um LLM utilize ferramentas externas, APIs e funções.
- Precisamos dele porque um LLM apenas gera texto — ele não consegue buscar dados em tempo real nem executar ações reais sozinho.
- A percepção-chave é que o modelo não executa a função. Ele apenas gera uma solicitação JSON estruturada com o nome da função e os argumentos. Nossa aplicação executa a função.
- O fluxo tem cinco passos: descrevemos as funções, o usuário pergunta, o modelo retorna uma chamada JSON, nosso código executa a função e enviamos o resultado de volta para que o modelo escreva a resposta final.
- A conversa é um loop de mensagens `user`, `model` e `tool` que continua até que o modelo entregue uma resposta normal.
- O modelo pode recomendar funções em múltiplos passos ou várias em paralelo, mas nosso código sempre as executa.
- O Function Calling se apoia na mesma capacidade de seguir esquemas que sustenta structured outputs e JSON mode.
- Ele é a espinha dorsal dos agentes e assistentes de IA, pois permite que um modelo de texto execute ações reais e controladas.

É assim que o Function Calling funciona em LLMs.

## Perguntas Frequentes

### Function Calling é a mesma coisa que tool calling?

Sim. Function Calling também é chamado de tool calling, e ambos os nomes significam exatamente a mesma coisa. Em ambos os casos, fornecemos ao LLM uma lista de funções que ele tem permissão para usar, e o LLM pode pedir que uma delas seja executada quando precisar de ajuda do mundo externo.

### Qual é a diferença entre Function Calling e MCP?

Function Calling é como o modelo solicita que uma ferramenta seja executada, informando o nome da função e os argumentos em JSON. Já o MCP é um padrão aberto para descrever essas ferramentas uma única vez, de modo que qualquer aplicação de IA possa reutilizá-las. Portanto, MCP trata de descrever ferramentas para reuso, enquanto Function Calling trata de o modelo solicitá-las.

### O Function Calling é seguro caso o modelo seja enganado?

Ele representa a nossa fronteira de segurança mais forte. O modelo apenas solicita uma chamada de função, e nosso código decide se deve executá-la ou não. Assim, mesmo que o modelo seja enganado, ele não consegue realizar nada que nosso código se recuse a executar. Nossa aplicação permanece totalmente no controle de cada ação real.

### O modelo sempre retorna uma chamada de função quando há ferramentas disponíveis?

Não. O modelo retorna uma chamada de função apenas quando decide que uma ferramenta é necessária. Depois que nosso código devolve um resultado, às vezes o modelo pede outra função e, outras vezes, escreve a resposta final. O loop termina quando o modelo fornece uma resposta normal sem mais chamadas de função.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-function-calling-work-in-llms).
