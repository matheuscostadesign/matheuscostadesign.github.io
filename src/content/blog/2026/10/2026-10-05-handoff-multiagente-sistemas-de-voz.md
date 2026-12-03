---
title: "Handoff Multiagente em Voz: transferindo contexto entre especialistas sem quebrar a chamada"
description: "Entenda como funciona o handoff multiagente em IA de voz para transferir chamadas ao vivo e contexto entre especialistas sem derrubar a ligação."
slug: handoff-multiagente-sistemas-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/multi-agent-handoffs-in-voice-ai.webp
imageCaption: "Arquitetura de handoff multiagente em sistemas de voz com IA, transferindo instruções, ferramentas e contexto em tempo real sem interromper a chamada."
comments: true
---

Um handoff multiagente em um sistema de IA de voz é o momento em que um agente de IA transfere uma chamada telefônica ao vivo para outro agente de IA mais especializado, junto com tudo o que foi dito até aquele momento. O LLM do agente atual recomenda o handoff, nosso código alterna para as instruções e ferramentas do novo agente, e quem ligou continua na mesma chamada sem precisar repetir nada.

Neste artigo, vamos aprender como funcionam os handoffs multiagente em um sistema de IA de voz. Também veremos por que um único agente grande não é suficiente, como um handoff é descrito para o LLM como uma ferramenta, o que nosso código faz quando o LLM recomenda um handoff, como o histórico da conversa viaja para o próximo agente, o que torna um handoff fluido para quem ligou e onde os handoffs costumam falhar.

Vamos abordar o seguinte:

- O que é um sistema de IA de voz multiagente?
- Por que não usar um único agente grande?
- O que é um handoff?
- Onde o handoff acontece no pipeline de voz
- Passo 1: Descrever o handoff como uma ferramenta
- Passo 2: O LLM recomenda um handoff
- Passo 3: Nosso código troca o agente ativo
- Passo 4: O contexto viaja junto com a chamada
- Passo 5: O novo agente fala
- O fluxo completo em um único diagrama
- Tornando o handoff fluido para quem ligou
- Devolver a chamada e loops de handoff
- Juntando tudo em código

## O que é um sistema de IA de voz multiagente?

Um [agente de IA de voz](/blog/system-design-agente-de-voz-tempo-real) é um sistema construído em torno de um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) capaz de conversar conosco por meio de uma ligação telefônica ou de um aplicativo de voz. Ele ouve o que dizemos, decide o que responder e fala a resposta de volta para nós.

**Um sistema de IA de voz multiagente é um sistema de voz em que, em vez de um único agente fazer tudo, existem vários agentes de IA especializados, e cada um é bom em um tipo específico de tarefa.**

Digamos que ligamos para a central de atendimento de uma loja online. O sistema pode ter:

- Um **agente Recepcionista (Greeter)** que nos dá boas-vindas e entende por que ligamos.
- Um **agente de Pedidos (Orders)** que rastreia pedidos e altera endereços de entrega.
- Um **agente de Cobrança (Billing)** que lida com reembolsos e problemas de pagamento.

Cada agente tem suas próprias instruções, suas próprias ferramentas e sua própria tarefa delimitada. Isso é muito parecido com um escritório real, onde a pessoa na recepção nos encaminha para o departamento certo.

Mas existe uma grande diferença. Em um escritório real, nós caminhamos até outra sala. Em um sistema de IA de voz, quem ligou nunca se move. A chamada permanece na mesma linha e apenas o agente por trás da voz muda.

Temos um artigo detalhado sobre [Sistemas Multiagentes](/blog/sistemas-multiagentes-ia) que explica em profundidade quando usá-los.

## Por que não usar um único agente grande?

Agora, a pergunta é: por que precisamos de vários agentes? Por que não escrever um único agente que saiba tudo?

Podemos fazer isso em um sistema pequeno. Mas, à medida que o sistema cresce, surgem os seguintes problemas:

- **Instruções longas confundem o LLM.** Quando um único prompt tem regras de pedidos, cobrança, devoluções e reclamações todas misturadas, o LLM pode confundi-las e seguir a regra errada na hora errada.
- **Ferramentas demais dificultam a escolha.** Quando o LLM vê 40 ferramentas de uma vez, há uma chance maior de escolher a incorreta.
- **Voz exige velocidade.** Em uma ligação telefônica, uma pausa de apenas um ou dois segundos já parece estranha. Um prompt muito longo com muitas ferramentas significa mais tokens para o LLM ler a cada turno, e isso pode adicionar atraso.
- **É difícil de alterar.** Uma pequena mudança nas regras de cobrança pode quebrar o comportamento de pedidos, porque tudo vive no mesmo lugar.

Quando dividimos o trabalho, cada agente recebe um prompt curto e apenas as poucas ferramentas de que precisa.

É aí que o handoff entra em ação. Ele permite que vários agentes pequenos trabalhem juntos em uma única chamada, como se fossem um só.

## O que é um handoff?

**Um handoff acontece quando o sistema percebe que outro agente pode atender melhor à solicitação de quem ligou e passa o controle da conversa ao vivo do agente atual para esse outro agente.**

Após o handoff, o novo agente se torna o **agente ativo**. A partir desse ponto, tudo de novo que a pessoa na linha disser vai para o novo agente, até que ele transfira a chamada para outro agente ou que a ligação termine.

Três coisas importam em todo handoff:

- **Quem decide** que um handoff é necessário. Em muitos sistemas, o LLM do agente atual o recomenda. Às vezes, nosso código decide com uma regra fixa, como mudar para o agente de Cobrança logo após a identidade do cliente ser verificada.
- **O que se move** para o novo agente. Isso inclui o histórico da conversa e quaisquer fatos úteis, como o número do pedido.
- **O que quem ligou ouve** durante a troca. Isso precisa soar como uma única conversa fluida.

Vamos estudar cada um desses pontos em detalhes.

## Onde o handoff acontece no pipeline de voz

Antes de passar para o passo a passo, precisamos entender como um agente de voz é construído. Um agente de voz comum possui três partes trabalhando em sequência, como abaixo:

```text
Cliente fala
      ↓
Speech-to-Text (transforma áudio em texto)
      ↓
LLM (decide o que responder ou qual ferramenta usar)
      ↓
Text-to-Speech (transforma a resposta em áudio)
      ↓
Cliente ouve a resposta
```

Aqui, podemos ver que o LLM fica no meio do pipeline. A linha telefônica, a parte de Speech-to-Text e a parte de Text-to-Speech permanecem as mesmas durante toda a chamada.

**Um handoff altera apenas a configuração da parte do LLM: as instruções, as ferramentas e, às vezes, a voz usada pela parte de Text-to-Speech.** A conexão telefônica nunca é derrubada.

É por isso que um handoff entre agentes de IA leva muito menos tempo em comparação com [transferir uma chamada para um humano](/blog/transferencia-chamada-com-contexto-voz). Nada é discado novamente. Nosso código altera as configurações da parte do LLM no meio do pipeline, e a chamada continua.

**Observação:** Alguns agentes de voz usam um [modelo speech-to-speech](/blog/arquitetura-cascata-vs-speech-to-speech), que ouve áudio e fala áudio diretamente, sem partes separadas de Speech-to-Text e Text-to-Speech. A ideia do handoff continua a mesma nesse caso: nosso código atualiza a sessão ao vivo com as instruções e ferramentas do novo agente.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para papéis como:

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

## Passo 1: Descrever o handoff como uma ferramenta

A melhor forma de aprender isso é por meio de um exemplo.

O LLM só consegue recomendar aquilo que informamos a ele. Portanto, descrevemos cada handoff possível para o LLM como uma ferramenta, exatamente como qualquer outra ferramenta.

Para o agente Recepcionista, podemos descrever as ferramentas de handoff como abaixo:

```text
[
  {
    "name": "transfer_to_orders",
    "description": "Use this when the caller wants to track an order or change a delivery address.",
    "parameters": { "reason": "string" }
  },
  {
    "name": "transfer_to_billing",
    "description": "Use this when the caller wants a refund or has a payment problem.",
    "parameters": { "reason": "string" }
  }
]
```

Aqui, temos duas ferramentas. Cada ferramenta tem um nome, uma descrição clara e um parâmetro de entrada chamado `reason`, no qual o LLM escreve por que deseja o handoff. A descrição é muito importante, pois o LLM a utiliza para decidir quando selecionar essa ferramenta.

Também escrevemos as instruções do agente Recepcionista dizendo: "Descubra por que a pessoa está ligando. Se for sobre um pedido, transfira para o agente de Pedidos. Se for sobre um pagamento, transfira para o agente de Cobrança. Não tente resolver esses problemas por conta própria."

## Passo 2: O LLM recomenda um handoff

Digamos que quem ligou seja a Priya. O Recepcionista já perguntou o nome dela e o número do pedido, A1234, e já verificou a identidade dela. Agora ela fala.

Cliente: "Oi, fui cobrada duas vezes pelo meu pedido."

A parte de Speech-to-Text transforma esse áudio em texto e o entrega ao LLM do agente Recepcionista. O LLM lê o texto, lê suas instruções e analisa as ferramentas disponíveis.

A partir do texto e das descrições das ferramentas, ele identifica que se trata de um problema de pagamento. Assim, em vez de uma resposta normal, ele retorna uma [chamada de ferramenta (tool call)](/blog/function-calling-em-agentes-de-voz) como abaixo:

```text
{ "tool": "transfer_to_billing", "arguments": { "reason": "caller was charged twice" } }
```

**O LLM nunca transfere a chamada por conta própria.** Ele apenas recomenda o handoff. Nosso código, que executa o agente, lê essa recomendação e realiza a troca de fato.

Para dominar o uso de ferramentas em agentes, arquitetura de agentes e construir um AI Coding Agent do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Passo 3: Nosso código troca o agente ativo

Quando nosso código vê a chamada da ferramenta `transfer_to_billing`, ele faz o seguinte:

- Marca o agente de Cobrança como o novo agente ativo.
- Carrega as instruções do agente de Cobrança no lugar das instruções do Recepcionista.
- Carrega as ferramentas do agente de Cobrança, como `check_payment` e `issue_refund`, no lugar das ferramentas do Recepcionista.
- Se o agente de Cobrança usar uma voz diferente, informa à parte de Text-to-Speech para usar essa voz.

A parte de Speech-to-Text e a linha telefônica não mudam em nada.

Agora, o agente de Cobrança já possui suas instruções e suas ferramentas. Porém, ele ainda não sabe o que Priya disse até o momento. Esse é o nosso próximo passo.

## Passo 4: O contexto viaja junto com a chamada

Se o agente de Cobrança começar com a memória vazia, ele pode dizer: "Olá, como posso ajudar você hoje?". Nesse caso, quem ligou precisa explicar o problema de novo, o que gera uma péssima experiência.

Então, como podemos evitar isso? A resposta é: passamos o contexto para o novo agente junto com a chamada.

Existem duas formas comuns de fazer isso:

**Forma 1:** Passamos o histórico completo, ou seja, a lista integral de mensagens da chamada até agora. O agente de Cobrança lê tudo o que o cliente e o Recepcionista disseram.

**Vantagem:** Nada se perde.

**Desvantagem:** Em uma ligação longa, esse histórico fica muito grande. Mais tokens significam mais custo e mais atraso em cada turno, e sistemas de voz não toleram muito atraso.

**Forma 2:** Passamos um resumo curto com fatos-chave. Antes da troca, nosso código, ou o próprio LLM, escreve uma nota curta como esta:

```text
{ "reason": "charged twice", "order_id": "A1234", "caller_name": "Priya", "verified": true }
```

Aqui, `verified` indica que a identidade da cliente já foi confirmada, de modo que o agente de Cobrança não peça essa validação novamente.

**Vantagem:** É curto, então o novo agente continua rápido.

**Desvantagem:** Se o resumo deixar passar algo importante, o novo agente não saberá disso.

Na prática, muitos sistemas combinam as duas abordagens: passam um resumo curto dos fatos mais as últimas mensagens da conversa. Precisamos escolher com base no nosso caso de uso.

Temos um artigo detalhado sobre [como um agente de voz gerencia o estado da conversa ao longo de uma chamada extensa](/blog/estado-da-conversa-agentes-de-voz) que cobre esse tema de ponta a ponta.

## Passo 5: O novo agente fala

Agora, o agente de Cobrança tem suas instruções, suas ferramentas e o contexto. Seu LLM lê tudo isso e escreve a primeira resposta.

Agente de Cobrança: "Priya, entendi que você foi cobrada duas vezes pelo pedido A1234. Deixe-me verificar os pagamentos para você."

A parte de Text-to-Speech transforma essa resposta em áudio, e a cliente a escuta.

Aqui, podemos notar que Priya não precisou repetir nada, nem o nome nem o número do pedido. O agente de Cobrança continuou a mesma conversa do ponto exato em que o Recepcionista parou.

É assim que um handoff se conclui.

## O fluxo completo em um único diagrama

Vamos reunir todos os passos em um único diagrama, como abaixo:

```text
Cliente: "Fui cobrada duas vezes."
                ↓
Speech-to-Text transforma áudio em texto
                ↓
LLM do agente Recepcionista lê o texto
                ↓
LLM recomenda: transfer_to_billing
                ↓
Recepcionista diz: "Deixe-me conectar você."
                ↓
Nosso código troca o agente ativo
(novas instruções, novas ferramentas, mesma chamada)
                ↓
Nosso código passa o contexto
(histórico completo ou resumo curto)
                ↓
LLM do agente de Cobrança escreve sua resposta
                ↓
Text-to-Speech fala a resposta
                ↓
Cliente ouve o agente de Cobrança
```

Aqui, podemos ver que a chamada nunca para. Apenas o agente no meio muda, e o histórico acompanha essa transição.

## Tornando o handoff fluido para quem ligou

Em um chat de texto, uma pequena pausa durante um handoff não incomoda. Em uma chamada de voz, o silêncio dá a sensação de que a ligação caiu. Por isso, precisamos projetar o handoff pensando especificamente em uma ligação de voz.

Algumas práticas ajudam bastante:

- **Dizer algo antes da troca.** O Recepcionista pode dizer "Claro, vou conectar você com nossa equipe de cobrança" enquanto nosso código prepara o agente de Cobrança. Isso [cobre o pequeno atraso](/blog/filler-phrases-latencia-agentes-voz).
- **Não fazer o novo agente cumprimentar novamente.** Orientamos o novo agente em suas instruções a continuar a conversa, e não a iniciar uma nova.
- **Definir a estratégia de voz.** Se todos os agentes usarem a mesma voz, quem ligou ouve um único assistente. Se cada agente tiver uma voz diferente, quem ligou ouve uma nova pessoa, então o agente anterior precisa avisar sobre a transferência.
- **Continuar ouvindo durante a troca.** Se o cliente falar enquanto a transição está acontecendo, nosso código deve guardar esse áudio e entregar o texto correspondente ao novo agente, para que nada do que foi dito se perca.
- **Manter a troca rápida.** Carregamos as instruções e ferramentas de todos os agentes no início da chamada, para que a alternância leve quase nenhum tempo.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Devolver a chamada e loops de handoff

Agora, a próxima grande pergunta é: o que acontece depois que o agente de Cobrança termina o trabalho dele?

Quem ligou pode dizer: "Obrigado. Além disso, onde está o meu outro pedido?". Essa não é uma dúvida de cobrança. Portanto, o agente de Cobrança precisa de uma maneira de devolver ou encaminhar a chamada. Damos a ele uma ferramenta como `transfer_to_greeter` ou `transfer_to_orders`, e os mesmos cinco passos acontecem novamente.

Porém, surge o seguinte problema. Suponha que o Recepcionista ache que uma dúvida é de cobrança e a envie para o agente de Cobrança. O agente de Cobrança acha que é sobre pedidos e envia para o agente de Pedidos. O agente de Pedidos acha que é de cobrança e envia de volta para o agente de Cobrança. O cliente continua ouvindo "deixe-me transferir você" e ninguém responde à pergunta.

Isso se chama **loop de handoff** (handoff loop).

Podemos evitar esse problema das seguintes maneiras:

- Escrever descrições claras e sem sobreposição para cada ferramenta de handoff, de modo que cada agente saiba exatamente o que pertence a quem.
- Definir um limite de quantos handoffs podem ocorrer em uma mesma chamada. Após atingir o limite, o agente atual deve responder ou a chamada é encaminhada para um humano.
- Passar o motivo do handoff no contexto, para que o agente receptor saiba por que a chamada chegou até ele e não a devolva pelo mesmo motivo.

Se você quiser se aprofundar em Sistemas Multiagentes, Orquestração e Roteamento e no Design de um Agente de Voz em IA em Tempo Real, temos um programa completo sobre isso — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Juntando tudo em código

Agora, vamos ver o código para um handoff simples. Podemos escrevê-lo assim:

```text
MAX_HANDOFFS = 3

agents = {
    "greeter": Agent(GREETER_PROMPT,
                     tools=[transfer_to_orders, transfer_to_billing],
                     voice="voice_a"),
    "orders": Agent(ORDERS_PROMPT,
                    tools=[track_order, transfer_to_billing, transfer_to_greeter],
                    voice="voice_a"),
    "billing": Agent(BILLING_PROMPT,
                     tools=[check_payment, issue_refund, transfer_to_orders, transfer_to_greeter],
                     voice="voice_a"),
}

active = "greeter"
history = []
handoffs = 0

def handle_turn(user_text):
    global active, handoffs
    history.append({ "role": "user", "content": user_text })

    while True:
        agent = agents[active]
        result = llm.run(agent.instructions, agent.tools, history)

        if result.tool_name and result.tool_name.startswith("transfer_to_"):
            if handoffs >= MAX_HANDOFFS:
                transfer_to_human(history)
                return
            speak("Sure, let me connect you.", agent.voice)
            active = result.tool_name.replace("transfer_to_", "")
            handoffs += 1
            history.append({ "role": "system", "content": "Handoff reason: " + result.arguments["reason"] })
            continue

        history.append({ "role": "assistant", "content": result.text })
        speak(result.text, agent.voice)
        return
```

Aqui, mantive apenas as linhas importantes do código e removi outras linhas por concisão, como a execução de ferramentas comuns como `check_payment`.

Nesse exemplo, temos:

- `agents`: cada agente tem suas próprias instruções, suas próprias ferramentas e sua própria voz. Todos os três usam a mesma voz aqui, então o cliente ouve um único assistente.
- `active`: o nome do agente que está falando no momento. Em sua essência, um handoff é a mudança desse único valor.
- `history`: uma lista compartilhada de mensagens para toda a chamada. Todo agente lê a mesma lista, portanto o contexto viaja junto com a ligação. Essa é a Forma 1 do Passo 4.
- `handle_turn`: é executada toda vez que a parte de Speech-to-Text nos entrega o que quem ligou disse.
- Quando o LLM recomenda uma ferramenta `transfer_to_`, nosso código fala uma frase curta, troca `active`, adiciona o motivo ao histórico e executa o laço novamente, para que o novo agente responda imediatamente.
- `MAX_HANDOFFS`: interrompe um loop de handoff. Se o LLM recomendar um quarto handoff na mesma chamada, nosso código envia a ligação para um humano.

Com isso, fica claro como funcionam os handoffs multiagente em um sistema de IA de voz, como o contexto acompanha a chamada e como manter a transição fluida para quem ligou.

## Perguntas Frequentes

### A chamada telefônica cai durante um handoff multiagente?

Não. A chamada telefônica não cai durante um handoff. A linha telefônica, a parte de Speech-to-Text e a parte de Text-to-Speech continuam as mesmas durante toda a ligação. Um handoff altera apenas as instruções, as ferramentas e, às vezes, a voz da parte do LLM, mantendo quem ligou na mesma linha.

### Um handoff entre agentes de IA é mais rápido do que transferir uma chamada para um humano?

Sim. Um handoff entre agentes de IA leva muito menos tempo em comparação com transferir uma chamada para um humano, porque nada é discado novamente. Nosso código altera apenas as configurações da parte do LLM, e a chamada continua. Se carregarmos as instruções e ferramentas de todos os agentes no início da ligação, a troca praticamente não consome tempo.

### Cada agente em um sistema de IA de voz deve usar uma voz diferente?

Não necessariamente. Se todos os agentes usarem a mesma voz, quem ligou ouve um único assistente. Se cada agente tiver uma voz diferente, quem ligou ouve uma nova pessoa, então o agente anterior precisa avisar o cliente sobre a transferência.

### Os handoffs funcionam com um modelo speech-to-speech?

Sim. Um modelo speech-to-speech ouve áudio e fala áudio diretamente, sem partes separadas de Speech-to-Text e Text-to-Speech. A ideia de handoff permanece a mesma: nosso código atualiza a sessão ao vivo com as instruções e ferramentas do novo agente.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/multi-agent-handoffs-in-voice-ai).
