---
title: "Function Calling em Agentes de Voz: executando APIs durante chamadas em tempo real"
description: "Saiba como o function calling faz agentes de voz executarem ações reais: o LLM sugere a função e os parâmetros, o código executa e o agente fala a resposta."
slug: function-calling-em-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/function-calling-in-voice-agents.webp
imageCaption: "Fluxo de function calling em um agente de voz em IA executando APIs durante uma chamada em tempo real"
comments: true
---

Function calling em um agente de voz em IA é a forma como o agente realiza uma ação real, como consultar um pedido ou reservar uma mesa, enquanto estamos conversando com ele. O LLM lê o que dissemos e recomenda a função certa junto com suas entradas, o nosso código executa essa função e o agente fala o resultado de volta para nós.

Neste artigo, vamos aprender como o function calling funciona em um agente de voz em IA. Também veremos como descrevemos nossas funções para o LLM, como o LLM escolhe uma função a partir do que o usuário disse, como nosso código a executa e devolve o resultado, como o agente transforma esse resultado em uma resposta falada, o que muda quando a entrada é voz em vez de texto digitado e como isso funciona com um modelo speech-to-speech.

Vamos abordar os seguintes tópicos:

- O que é function calling?
- Onde o function calling se encaixa em um agente de voz em IA
- Passo 1: Descrever as funções para o LLM
- Passo 2: O usuário fala
- Passo 3: O LLM escolhe uma função e suas entradas
- Passo 4: Nosso código executa a função
- Passo 5: O resultado volta para o LLM
- Passo 6: O agente fala a resposta
- O fluxo completo em um diagrama
- O que muda quando a entrada é voz
- Function calling com um modelo speech-to-speech
- Juntando tudo no código

## O que é function calling?

Um LLM (Large Language Model) produz texto. Por conta própria, ele não consegue consultar nosso banco de dados, não consegue checar a previsão do tempo agora e não consegue reservar nada. Ele só sabe o que aprendeu durante o treinamento e o que colocamos diante dele.

Porém, queremos que nosso agente realize trabalho real. O function calling resolve esse problema.

**Function calling é um recurso em que informamos ao LLM quais funções o nosso código possui, e o LLM responde com o nome da função a ser executada e as entradas que devem ser passadas para ela, em vez de uma resposta normal em texto.**

**O LLM nunca executa a função por conta própria.** Ele apenas recomenda qual função executar e com quais entradas. O nosso código, que chamamos de agente, lê essa recomendação, executa a função real e envia o resultado de volta para o LLM.

Digamos que tenhamos uma função `get_order_status(order_id)` no nosso código. O usuário pergunta: "Onde está meu pedido 4521?" O LLM não responde de memória. Ele responde com algo parecido com isto:

```text
{ "name": "get_order_status", "arguments": { "order_id": "4521" } }
```

Nosso código vê isso, chama `get_order_status("4521")`, obtém a resposta no banco de dados e a devolve ao LLM. Então, o LLM escreve a resposta final para o usuário.

Function calling também é chamado de **tool calling**, e as funções costumam ser chamadas de **tools** (ferramentas). Ambos os nomes significam a mesma coisa neste artigo. Temos um artigo detalhado sobre [como o function calling funciona em LLMs](/blog/function-calling-em-llms-como-funciona) que explica esse mecanismo em profundidade.

## Onde o function calling se encaixa em um agente de voz em IA

Um agente de voz em IA é um [agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) com o qual conversamos usando a nossa voz, e que nos responde falando. Muitos agentes de voz operam como [um pipeline de três etapas](/blog/system-design-agente-de-voz-tempo-real):

- **Speech-to-Text (STT):** transforma o que o usuário disse em texto.
- **LLM:** lê esse texto e decide a resposta.
- **Text-to-Speech (TTS):** transforma o texto da resposta em voz.

O function calling acontece em torno da etapa do meio. O LLM decide qual função chamar e o nosso código a executa. O STT e o TTS não sabem nada sobre funções. Eles apenas levam palavras para dentro e para fora.

Portanto, o LLM em um agente de voz tem duas escolhas toda vez que responde:

- Responder com texto, que vai direto para o TTS e é falado.
- Responder com uma chamada de função, que vai para o nosso código e não é falada.

A melhor maneira de aprender isso é usando um exemplo. Vamos supor que estamos construindo um agente de voz para um restaurante. Ele possui duas funções:

- `check_table(date, time, guests)`: verifica se há uma mesa livre.
- `book_table(date, time, guests, name)`: faz a reserva da mesa.

Agora, vamos acompanhar uma chamada de função do início ao fim.

## Passo 1: Descrever as funções para o LLM

O LLM não pode usar uma função que ele não conhece. Por isso, antes mesmo de a ligação telefônica começar, escrevemos uma descrição para cada função.

Cada descrição tem três partes:

- **Name (Nome):** como a função se chama.
- **Description (Descrição):** em linguagem simples, o que ela faz e quando usá-la.
- **Parameters (Parâmetros):** as entradas de que ela precisa, com seus tipos, escritos em um formato chamado JSON Schema.

Podemos escrever a descrição de `check_table` da seguinte forma:

```text
{
  "type": "function",
  "name": "check_table",
  "description": "Check if a table is free at the restaurant for a given date, time, and number of guests. Use this before booking.",
  "parameters": {
    "type": "object",
    "properties": {
      "date": { "type": "string", "description": "Date in YYYY-MM-DD format" },
      "time": { "type": "string", "description": "Time in 24-hour HH:MM format" },
      "guests": { "type": "integer", "description": "Number of people" }
    },
    "required": ["date", "time", "guests"]
  }
}
```

Aqui podemos ver que a descrição informa ao LLM quando usar a função, e os parâmetros dizem exatamente o que preencher. Esse texto é tudo o que o LLM sabe sobre a função. Por isso, uma descrição clara leva a chamadas corretas.

Da mesma forma, escrevemos uma descrição para `book_table`. Enviamos ambas as descrições ao LLM junto com o [system prompt](/blog/system-prompt-para-agentes-de-voz), para que fiquem disponíveis em todos os turnos da conversa.

## Passo 2: O usuário fala

Agora, o usuário liga para o restaurante e diz:

"Vocês têm uma mesa para quatro pessoas neste sábado às 8 da noite?"

O agente de voz escuta e [espera até o usuário terminar de falar](/blog/endpointing-em-agentes-de-voz). Em seguida, o STT transforma o áudio nas mesmas palavras em formato de texto.

Esse texto é adicionado à conversa como a mensagem do usuário, e toda a conversa, junto com as descrições das funções, é enviada ao LLM.

## Passo 3: O LLM escolhe uma função e suas entradas

O LLM lê as palavras do usuário e as descrições das funções. O usuário está perguntando sobre uma mesa livre, e `check_table` é a função para isso. Assim, em vez de escrever uma resposta falada, o LLM retorna uma chamada de função.

Ele também precisa preencher as entradas. O usuário disse "neste sábado às 8 da noite", mas a função espera uma data no formato `YYYY-MM-DD` e um horário no formato de 24 horas. Digamos que hoje seja domingo, 2026-10-18, e colocamos essa data no system prompt. Então o LLM consegue calcular que este sábado é 2026-10-24. E "8 da noite" vira `20:00`.

O LLM responde com algo como abaixo:

```text
{
  "type": "function_call",
  "call_id": "call_01",
  "name": "check_table",
  "arguments": "{ \"date\": \"2026-10-24\", \"time\": \"20:00\", \"guests\": 4 }"
}
```

Aqui temos:

- `name`: a função que o LLM recomenda.
- `arguments`: as entradas, escritas como uma string JSON.
- `call_id`: um identificador único para essa chamada, para que possamos associar o resultado a ela mais tarde.

Essa resposta não é enviada para o TTS. Nada é falado ainda.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para papéis como:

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

## Passo 4: Nosso código executa a função

Agora o nosso código assume o controle. A ação real acontece no nosso código, e não dentro do LLM.

Nosso código faz o seguinte:

- Lê o nome da função, `check_table`.
- Faz o parse dos argumentos a partir da string JSON.
- Verifica se os argumentos são válidos — por exemplo, se `guests` é um número.
- Chama a função real `check_table`, que consulta o sistema de reservas do restaurante.

Digamos que o sistema de reservas responda que há uma mesa livre às 20h. Nossa função retorna um resultado como abaixo:

```text
{ "available": true, "time": "20:00", "table": "T12" }
```

Aqui, `available` nos informa que a mesa está livre, e `table` é o ID dessa mesa.

## Passo 5: O resultado volta para o LLM

O LLM ainda não sabe a resposta. Por isso, nosso código adiciona o resultado à conversa como uma mensagem de resultado de função, usando o mesmo `call_id`, como abaixo:

```text
{
  "type": "function_call_output",
  "call_id": "call_01",
  "output": "{ \"available\": true, \"time\": \"20:00\", \"table\": \"T12\" }"
}
```

Aqui, o `call_id` informa ao LLM que esse resultado pertence à chamada de `check_table` feita no Passo 3.

Em seguida, nosso código pede para o LLM continuar. O LLM agora enxerga tudo: a pergunta do usuário, a própria chamada de função e o resultado.

Nesse ponto, o LLM pode fazer mais uma chamada de função se precisar. Ou pode escrever uma resposta normal em texto. Esse [loop](/blog/loop-de-agente-de-ia) de chamar, executar e retornar pode se repetir quantas vezes a tarefa exigir.

## Passo 6: O agente fala a resposta

Desta vez, o LLM escreve uma resposta em texto como esta:

```text
Sim, temos uma mesa para quatro pessoas neste sábado às 20 horas. Posso reservar para você?
```

Esse texto vai para o TTS e o usuário o escuta. Muitos agentes de voz fazem streaming disso, o que significa que o [TTS começa a falar as primeiras palavras](/blog/streaming-tts-sintese-de-voz) enquanto o LLM ainda está escrevendo o restante.

O usuário diz: "Sim, por favor, o nome é Rahul." Os passos 2 a 6 rodam novamente, desta vez com `book_table`. Nosso código reserva a mesa, o resultado volta ao LLM e o agente diz: "Sua mesa está reservada, Rahul. Até sábado."

## O fluxo completo em um diagrama

A jornada inteira de uma chamada de função fica assim:

```text
Usuário fala
"Uma mesa para quatro neste sábado às 8?"
        ↓
STT transforma o áudio em texto
        ↓
LLM lê o texto e as descrições das funções
        ↓
LLM retorna uma chamada de função
check_table(2026-10-24, 20:00, 4)
        ↓
Nosso código executa check_table
        ↓
Sistema de reservas retorna { available: true }
        ↓
Nosso código envia o resultado de volta ao LLM
        ↓
LLM escreve o texto da resposta
        ↓
TTS transforma o texto em voz
        ↓
Usuário ouve "Sim, temos uma mesa..."
```

Aqui podemos notar que o LLM é chamado duas vezes para uma única pergunta. Na primeira vez, ele decide qual função chamar. Na segunda vez, ele transforma o resultado em uma resposta.

## O que muda quando a entrada é voz

Function calling em um agente de voz segue a mesma ideia de um aplicativo de chat. Porém, uma chamada de voz traz alguns problemas adicionais que precisamos tratar.

**Problema 1: O STT pode ouvir as entradas de forma errada.**

Em um chat, o usuário digita "pedido 4521" e recebemos exatamente isso. Em uma ligação, o STT pode transcrever "quatro cinco dois um" ou confundir um dígito e escrever "4512". Se o LLM passar o valor errado para a função, ela vai consultar o pedido errado.

Por isso, instruímos o LLM no system prompt a [ler de volta valores importantes](/blog/dados-estruturados-em-agentes-de-voz) antes de usá-los: "Só para confirmar, o número do seu pedido é 4 5 2 1, certo?" Também fazemos nossa função validar o formato do valor e retornar um erro claro caso esteja incorreto, para que o LLM possa perguntar novamente ao usuário.

**Problema 2: Algumas funções não podem rodar sem um "sim" claro.**

Algumas funções alteram algo no mundo real, como reservar uma mesa, cancelar um pedido ou realizar um pagamento. Se o agente agir com base em uma palavra mal ouvida, pode reservar ou cancelar a coisa errada.

Para funções assim, o agente primeiro [pede confirmação ao usuário](/blog/human-in-the-loop-agentes-ia), e nosso código executa a função apenas depois que o usuário concorda claramente. É por isso que nosso agente do restaurante perguntou "Posso reservar para você?" antes de chamar `book_table`. Temos um artigo detalhado sobre [como guardrails mantêm um agente de voz seguro em chamadas ao vivo](/blog/guardrails-seguranca-agentes-de-voz) explicando as outras verificações que nosso código executa antes de uma ação.

**Problema 3: O usuário ouve silêncio enquanto a função roda.**

Em um chat, o usuário vê um indicador de carregamento (spinner). Em uma ligação, não existe spinner. Se o sistema de reservas levar três segundos, o usuário ouve três segundos de silêncio e pode achar que a ligação caiu.

Para resolver isso, o agente costuma [falar uma frase curta](/blog/filler-phrases-latencia-agentes-voz), como "Deixa eu verificar isso para você", enquanto a função está sendo executada. Muitos LLMs conseguem retornar um texto curto e uma chamada de função na mesma resposta, permitindo que o agente fale a frase e rode a função ao mesmo tempo. Temos um artigo detalhado sobre [como um agente de voz oculta o atraso de uma chamada lenta de ferramenta](/blog/chamadas-lentas-ferramentas-agentes-voz) que cobre esse processo de ponta a ponta.

**Problema 4: O usuário pode interromper enquanto a função está rodando.**

O usuário pode [começar a falar novamente](/blog/o-que-e-barge-in-agentes-de-voz) enquanto a função ainda está em execução. Por exemplo: "Na verdade, coloque para as 9 da noite." O agente precisa decidir o que fazer com a chamada anterior. Se a função apenas lê dados, como `check_table`, nosso código pode descartar o resultado antigo e rodá-la novamente para as 21h. Se a função altera dados, como `book_table`, nosso código precisa garantir que não crie duas reservas — uma para as 20h e outra para as 21h.

**Problema 5: O resultado precisa ser fácil de falar em voz alta.**

Uma função pode retornar uma tabela, uma lista longa ou um link. Isso fica ótimo em uma tela, mas é difícil de acompanhar quando falado. Por isso, instruímos o LLM a transformar o resultado em frases faladas curtas. Por exemplo, em vez de ler dez horários disponíveis, o agente diz: "Temos mesas às 19, 20 e 21 horas. Qual horário funciona melhor para você?"

Para aprender sobre uso de ferramentas em agentes, arquitetura de agentes, como projetar um agente de voz em IA em tempo real e construir um agente de programação em IA do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Function calling com um modelo speech-to-speech

Alguns agentes de voz não usam o pipeline de três etapas. Eles utilizam um [modelo speech-to-speech](/blog/arquitetura-cascata-vs-speech-to-speech), que recebe o áudio do usuário diretamente e produz o áudio de resposta diretamente, sem um STT e um TTS separados.

O function calling continua funcionando da mesma maneira aqui. A única diferença é que o modelo ouve áudio e fala áudio, em vez de ler e escrever texto.

Vamos usar a OpenAI Realtime API como exemplo. O fluxo funciona assim:

- Enviamos as descrições das funções nas configurações da sessão no início, com um evento `session.update`.
- O usuário fala e o modelo ouve o áudio diretamente.
- Quando o modelo decide chamar uma função, ele envia eventos com o nome da função e os argumentos. O evento `response.function_call_arguments.done` nos avisa que os argumentos estão completos.
- Nosso código executa a função.
- Nosso código envia o resultado de volta com um evento `conversation.item.create`, como um item do tipo `function_call_output` com o mesmo `call_id`.
- Nosso código então envia um evento `response.create` para pedir uma nova resposta ao modelo, e o modelo fala a resposta com sua própria voz.

Aqui podemos perceber que os mesmos seis passos acontecem nesse fluxo também.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Juntando tudo no código

Agora vamos ver o código da parte de function calling do nosso agente de voz de restaurante. Para facilitar o entendimento, vamos mantê-lo enxuto e usar funções auxiliares chamadas `stt`, `llm` e `tts_speak` para as partes de STT, LLM e TTS.

Primeiro, escrevemos as funções reais e um mapa ligando os nomes às funções, como abaixo:

```python
import json

def check_table(date, time, guests):
    return {"available": True, "time": time, "table": "T12"}

def book_table(date, time, guests, name):
    return {"booked": True, "booking_id": "B-7781"}

FUNCTIONS = {
    "check_table": check_table,
    "book_table": book_table,
}
```

Aqui, `FUNCTIONS` permite que nosso código encontre a função real a partir do nome que o LLM retorna.

Depois disso, escrevemos o loop que executa toda vez que o usuário termina de falar:

```python
def handle_user_turn(audio, conversation):
    text = stt(audio)
    conversation.append({"role": "user", "content": text})

    while True:
        reply = llm(conversation, tools=TOOL_DESCRIPTIONS)
        conversation.extend(reply.items)

        if not reply.function_calls:
            tts_speak(reply.text)
            return

        for call in reply.function_calls:
            args = json.loads(call.arguments)
            result = FUNCTIONS[call.name](**args)
            conversation.append({
                "type": "function_call_output",
                "call_id": call.call_id,
                "output": json.dumps(result),
            })
```

Aqui temos:

- `stt(audio)` transforma a voz do usuário em texto, e adicionamos isso à conversa.
- `llm(...)` recebe toda a conversa e `TOOL_DESCRIPTIONS`, que é a lista de descrições das funções do Passo 1.
- `conversation.extend(reply.items)` salva a resposta do LLM, incluindo quaisquer chamadas de função, para que o LLM possa enxergar suas próprias chamadas na próxima rodada.
- Se a resposta não tiver chamadas de função, é uma resposta normal em texto. Falamos o texto com `tts_speak` e encerramos o turno.
- Se a resposta tiver chamadas de função, encontramos cada função real em `FUNCTIONS`, executamos com os argumentos e adicionamos o resultado com o mesmo `call_id`.
- O loop `while` então chama o LLM novamente, para que ele leia os resultados e decida entre chamar outra função ou escrever a resposta final.

Aqui mantivemos apenas as linhas essenciais do código e omitimos partes como tratamento de erros, confirmação antes de reservar e frases de preenchimento (filler speech) por questão de concisão.

Agora já ficou claro como o function calling funciona em um agente de voz em IA: desde descrever as funções e executá-las no nosso código até falar o resultado de volta para o usuário.

## Perguntas Frequentes

### O LLM executa a função por conta própria em um agente de voz em IA?

Não. O LLM nunca executa a função por conta própria. Ele apenas recomenda qual função executar e com quais entradas. O nosso código, que chamamos de agente, lê essa recomendação, executa a função real e envia o resultado de volta para o LLM, que então escreve a resposta falada pelo TTS.

### Function calling é a mesma coisa que tool calling?

Sim. Function calling também é chamado de tool calling, e as funções costumam ser chamadas de tools (ferramentas). Ambos os termos significam a mesma coisa: informamos ao LLM quais funções nosso código possui, e o LLM responde com o nome da função a executar e as entradas a passar para ela.

### Por que o LLM é chamado duas vezes para uma única pergunta?

O LLM é chamado uma vez para decidir qual função acionar e com quais entradas. Depois que nosso código executa a função e envia o resultado de volta, o LLM é chamado novamente para transformar esse resultado em uma resposta. Se precisar de mais dados, ele pode fazer outra chamada de função antes de escrever a resposta final.

### A chamada de função é falada em voz alta para o usuário?

Não. Uma chamada de função vai para o nosso código e não é enviada para o TTS, então nada é falado naquele momento. Apenas uma resposta normal em texto vai para o TTS. Muitos LLMs conseguem retornar um texto curto e uma chamada de função na mesma resposta, permitindo que o agente diga "Deixa eu verificar isso para você" enquanto a função é executada.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/function-calling-in-voice-agents).
