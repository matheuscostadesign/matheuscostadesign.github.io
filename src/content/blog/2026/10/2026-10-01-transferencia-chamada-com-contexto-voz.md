---
title: "Transferência para Atendente Humano (Warm Transfer): repassando contexto completo na chamada"
description: "Entenda como um agente de voz decide acionar um humano, resume a ligação e transfere chamada e contexto juntos para o cliente nunca repetir a história."
slug: transferencia-chamada-com-contexto-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/call-transfer-with-context.webp
imageCaption: "Fluxo de transferência de chamada de um agente de voz em IA para um atendente humano com envio simultâneo de contexto"
comments: true
---

Um agente de voz transfere uma chamada para um humano com contexto ao decidir que a intervenção humana é necessária, redigir um resumo curto da ligação e encaminhar a chamada e esse resumo juntos para o atendente, de modo que quem ligou nunca precise repetir a história.

Neste artigo, vamos aprender como um agente de voz transfere uma chamada para um humano com contexto. Também veremos por que um agente de voz precisa repassar uma ligação, como ele decide o momento certo de transferir, qual contexto precisa enviar junto, a diferença entre cold transfer e warm transfer, como a chamada e o contexto trafegam juntos e o que acontece quando nenhum humano está disponível para atender.

Vamos abordar os seguintes tópicos:

- O problema: transferir uma chamada sem contexto
- O que é uma transferência de chamada com contexto?
- Quando um agente de voz decide transferir?
- Qual contexto precisa viajar junto com a chamada?
- Cold transfer vs Warm transfer
- Como a chamada e o contexto trafegam juntos?
- Juntando tudo em código
- E se nenhum humano estiver disponível?

## O problema: transferir uma chamada sem contexto

Um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) é um [agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) com o qual conversamos em uma ligação telefônica. Ele ouve o que dizemos, transforma a fala em texto, deixa um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) decidir a resposta e fala essa resposta de volta para nós.

Um agente de voz consegue resolver muitas ligações sozinho, como consultar um pedido ou agendar um horário. Mas algumas ligações precisam de um humano.

Suponha que uma cliente chamada Riya ligue para o seu banco. Ela conversa com o agente de voz por três minutos. Informa seu nome, número da conta e explica que um pagamento de 5.000 rúpias saiu da conta duas vezes. O agente verifica a identidade dela e consulta as transações. Em seguida, decide que esse reembolso precisa de um humano.

Agora, o agente transfere a ligação. Um atendente humano chamado Rahul atende e diz:

"Olá, obrigado por ligar. Pode me informar seu nome e o número da sua conta, por favor?"

Riya precisa repetir seu nome, o número da conta e toda a história. Três minutos do tempo dela foram desperdiçados, e agora ela está ainda mais irritada do que antes.

Esse é o problema. A ligação foi movida para um humano, mas a informação não foi junto com ela.

Sistemas telefônicos transferem chamadas há décadas. Portanto, a verdadeira pergunta é: como também transferimos aquilo que quem ligou já nos contou?

## O que é uma transferência de chamada com contexto?

**Uma transferência de chamada com contexto é um repasse (handoff) no qual o agente de voz move a chamada ativa para um atendente humano e, ao mesmo tempo, entrega a esse humano tudo o que o cliente já compartilhou, para que o atendente continue a conversa em vez de recomeçá-la do zero.**

Aqui, a palavra "contexto" significa as informações coletadas durante a chamada: quem é o cliente, qual é o problema, o que o agente já verificou e o que o cliente deseja.

Com contexto, a mesma ligação acontece assim:

Rahul atende a chamada. Antes mesmo de falar, a tela dele já exibe: "Riya Sharma, identidade verificada, pagamento de 5.000 rúpias cobrado em duplicidade em 12 de outubro, solicita reembolso da segunda cobrança." Rahul diz:

"Oi Riya, estou vendo aqui que o pagamento de 5.000 rúpias foi cobrado duas vezes. Vou processar o reembolso da segunda cobrança agora mesmo."

Riya não repete nada. A chamada parece uma única conversa, mesmo tendo passado de uma IA para um humano.

Uma transferência com contexto tem três etapas:

- **Decidir:** O agente decide que um humano é necessário.
- **Empacotar:** O agente reúne o contexto e escreve um resumo curto.
- **Repassar (Hand off):** O agente move a chamada e o contexto juntos para o humano.

Agora, vamos entender cada parte uma por uma.

## Quando um agente de voz decide transferir?

Se o agente transferir cedo demais, os humanos recebem chamadas que o agente poderia ter resolvido. Se transferir tarde demais, quem ligou fica frustrado.

Um agente de voz normalmente transfere a chamada nas seguintes situações:

- **O cliente pede para falar com um humano.** O cliente diz "Quero falar com uma pessoa". Esse é o sinal mais claro, e o agente deve respeitá-lo.
- **A tarefa está fora do que o agente pode fazer.** A empresa não permite que o agente aprove reembolsos, altere dados jurídicos ou lide com denúncias de fraude.
- **O agente ficou travado.** O agente falhou em entender o cliente duas ou três vezes seguidas.
- **O cliente está irritado.** As palavras do cliente — ou, em alguns sistemas, o [tom de voz](https://outcomeschool.com/blog/emotion-matching-in-voice-agents) — demonstram raiva ou aflição, e um humano pode conduzir melhor a situação.
- **Uma regra de negócio exige.** Por exemplo, toda ligação sobre encerramento de conta deve ir para um humano.

Temos um artigo detalhado sobre [agentes Human-in-the-Loop](/blog/human-in-the-loop-agentes-ia) que explica como um agente entrega o controle a um humano nos momentos certos.

Agora, a pergunta é: como o agente toma essa decisão?

A resposta é que [damos ao LLM uma ferramenta (tool)](/blog/function-calling-em-llms-como-funciona) com um nome como `transfer_to_human`. No [system prompt](/blog/system-prompt-para-agentes-de-voz), descrevemos quando essa ferramenta deve ser usada. Quando o LLM identifica uma dessas situações, ele recomenda chamar essa ferramenta acompanhada de um motivo.

**Nota:** O LLM nunca transfere a chamada por conta própria. Ele apenas recomenda a ferramenta e seus parâmetros de entrada, e o nosso código executa a transferência de fato.

Algumas regras são importantes demais para ficarem nas mãos do LLM. Por exemplo, "o agente falhou em entender o cliente três vezes" ou "o cliente mencionou fraude". Nesses casos, nosso código verifica a regra diretamente e dispara a transferência, mesmo que o LLM não tenha recomendado. Dessa forma, as regras mais críticas nunca dependem apenas do LLM.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para estas funções:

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Qual contexto precisa viajar junto com a chamada?

Agora que o agente decidiu transferir, ele precisa empacotar o contexto. O atendente humano tem apenas alguns segundos para ler antes de dizer alô, então o contexto precisa ser curto e útil.

Um bom pacote de contexto contém os seguintes itens:

- **Identidade de quem ligou:** Nome, número de telefone e número da conta do cliente.
- **Status de verificação:** Se o agente já verificou a identidade do cliente. Isso poupa o humano de fazer as perguntas de segurança novamente.
- **Motivo da transferência:** Por que a chamada chegou a um humano. Por exemplo, "reembolso precisa de aprovação humana" ou "cliente pediu para falar com um humano".
- **Resumo do problema:** Duas ou três frases sobre o que o cliente deseja.
- **O que já foi feito:** O que o agente já verificou ou tentou. Por exemplo, "encontrados dois pagamentos de 5.000 rúpias em 12 de outubro".
- **Humor do cliente:** Se quem ligou está calmo ou irritado.
- **Transcrição completa:** O texto integral da conversa, mantido como respaldo.

Aqui, o item mais importante é o resumo. Uma transcrição de três minutos é longa demais para ler em poucos segundos. Por isso, o agente pede ao LLM que transforme a transcrição em um resumo curto.

Podemos escrever o prompt para o resumo da seguinte forma:

```text
Você está preparando uma nota de transferência para um atendente humano de suporte.
Leia a transcrição da chamada abaixo e escreva uma nota curta com:
- O problema principal do cliente em uma frase
- O que já foi verificado ou feito
- O que o cliente deseja a seguir
Mantenha em menos de 60 palavras. Use apenas fatos da transcrição.

Transcrição:
{transcript}
```

Aqui, pedimos ao LLM que utilize apenas fatos da transcrição, pois o humano vai confiar nessa nota. Se o LLM [adicionar um detalhe que o cliente nunca disse](/blog/por-que-llms-alucinam-explicacao-tokens), o humano agirá com base em informações erradas.

Pelo mesmo motivo, dados factuais como o número da conta e o status de verificação vêm do nosso próprio sistema, não do LLM. O LLM escreve apenas o resumo. Temos um artigo detalhado sobre [como um agente de voz gerencia o estado da conversa ao longo de uma chamada longa](/blog/estado-da-conversa-agentes-de-voz) que explica como esses fatos são preservados durante a ligação.

O pacote final de contexto se parece com isto:

```json
{
  "caller_name": "Riya Sharma",
  "phone": "+91-98xxxxxx10",
  "account_id": "ACC-48213",
  "identity_verified": true,
  "transfer_reason": "Refund of duplicate payment needs human approval",
  "summary": "Payment of 5,000 rupees was charged twice on 12 October. Agent confirmed both charges. Caller wants the second charge refunded.",
  "caller_mood": "frustrated",
  "transcript_id": "call-7731"
}
```

Aqui, a transcrição completa não vai dentro do pacote. Apenas o seu ID está presente, para que a tela do atendente humano possa carregá-la caso seja necessário.

Para aprender Fundamentos de LLM, Engenharia de Prompt e Engenharia de Contexto em profundidade, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Cold transfer vs Warm transfer

Agora, é hora de conhecer as duas formas de repassar a chamada.

### Cold transfer

**Uma cold transfer (também chamada de transferência cega ou blind transfer) ocorre quando o agente de voz envia a chamada para um humano ou para uma fila e sai da ligação imediatamente, sem conversar com o humano antes.**

Suponha que o agente diga para Riya: "Estou conectando você a um especialista agora." Em seguida, envia a ligação para a equipe de reembolsos e encerra sua participação. O próximo humano livre atende a chamada.

**Vantagem:** É rápida e simples. Quem ligou entra na fila sem nenhuma espera adicional.

**Desvantagem:** Ninguém confirma se o humano leu o contexto. Se o contexto não chegou à tela do atendente, o cliente precisa repetir tudo.

### Warm transfer

O problema da cold transfer é que ninguém confirma o repasse. É aí que entra a warm transfer.

**Uma warm transfer (também chamada de transferência assistida ou attended transfer) ocorre quando o agente de voz primeiro se conecta ao humano, faz um breve resumo da chamada e só então conecta o cliente ao atendente.**

Uma warm transfer funciona nas seguintes etapas:

**Etapa 1:** O agente diz ao cliente: "Por favor, aguarde um momento enquanto conecto você a um especialista." O cliente ouve música de espera.

**Etapa 2:** O agente inicia uma nova ligação para um atendente humano.

**Etapa 3:** Quando o humano atende, o agente fala um breve resumo: "Estou com Riya Sharma na linha. A identidade dela foi verificada. Um pagamento de 5.000 rúpias foi cobrado duas vezes, e ela deseja o reembolso da segunda cobrança."

Esse briefing falado costuma ser chamado de **whisper** (sussurro), porque apenas o humano o ouve, e o cliente não.

**Etapa 4:** O agente une o cliente e o humano em uma única chamada.

**Etapa 5:** O agente sai da ligação. Agora, apenas Riya e Rahul estão conversando.

**Vantagem:** O humano ouve o contexto antes de falar com o cliente, e o cliente percebe que o atendente já conhece a história.

**Desvantagem:** Leva mais tempo, e o cliente aguarda em espera durante o briefing. Além disso, exige que um humano esteja livre naquele exato momento.

Veja na tabela abaixo as diferenças entre cold transfer e warm transfer para entender melhor e decidir qual usar conforme o seu caso de uso.

| Critério | Cold transfer | Warm transfer |
| --- | --- | --- |
| Agente fala com o humano primeiro | Não | Sim |
| Velocidade | Rápida | Mais lenta |
| Cliente aguarda em espera | Apenas na fila | Também durante o briefing |
| Entrega de contexto | Apenas na tela do humano | Na tela e falada |
| Risco de o cliente repetir dados | Maior | Menor |
| Melhor para | Chamadas simples, filas grandes | Chamadas complexas ou sensíveis |

Na prática, muitas equipes usam cold transfer para uma fila em chamadas simples e warm transfer para clientes irritados ou casos de alto valor.

## Como a chamada e o contexto trafegam juntos?

Agora, a próxima grande pergunta é: como o contexto chega ao humano certo no exato instante em que a chamada toca?

A chamada e o contexto trafegam por dois caminhos diferentes.

- **A chamada** é áudio. Ela [trafega pelo sistema telefônico](/blog/chamadas-telefonicas-agentes-de-voz).
- **O contexto** é dado. Ele trafega pelo nosso software, como o sistema de CRM (Customer Relationship Management) que os atendentes humanos usam.

Se esses dois caminhos não estiverem vinculados, Rahul atende a ligação, mas a tela dele não mostra nada ou exibe os dados de outro cliente.

Portanto, precisamos de uma forma de conectar a chamada ao contexto. Existem duas abordagens comuns para isso.

### Forma 1: Enviar o contexto dentro da chamada

Ligações telefônicas pela internet costumam usar um protocolo chamado **[SIP (Session Initiation Protocol)](/blog/protocolos-sip-e-rtp-agentes-voz)**. O SIP é o conjunto de regras que os sistemas telefônicos usam para iniciar, mover e encerrar chamadas.

As mensagens SIP carregam cabeçalhos (headers), que são pequenos blocos rotulados de informação anexados à chamada. O agente de voz pode anexar uma pequena porção de dados à chamada em um cabeçalho. Por exemplo, pode anexar o ID da conta e o motivo da transferência. Alguns sistemas usam cabeçalhos personalizados que começam com `X-`, e existe também um cabeçalho padrão chamado `User-to-User`, criado justamente para passar esse tipo de dado junto com uma ligação.

Quando a chamada chega ao sistema telefônico do humano, o sistema lê o cabeçalho e abre os detalhes corretos do cliente na tela do atendente. Isso é chamado de **screen pop**, porque os dados de quem ligou aparecem instantaneamente na tela quando a chamada chega.

O SIP também possui um método chamado `REFER`, muito usado em cold transfers. Com o `REFER`, o agente de voz diz ao sistema telefônico "por favor, mova esta chamada para este outro destino" e depois sai da ligação.

### Forma 2: Armazenar o contexto e consultá-lo depois

A segunda forma consiste em armazenar o pacote de contexto em um banco de dados, usando o ID da chamada como chave. Quando a chamada chega ao humano, o software do atendente consulta esse ID da chamada e carrega o pacote.

Aqui, o cabeçalho precisa carregar apenas o ID da chamada, e não o resumo inteiro. Cabeçalhos têm limites de tamanho, então um ID curto é muito mais seguro do que um texto longo.

A maioria dos sistemas reais combina as duas formas: um ID curto viaja dentro da chamada, e o contexto completo fica aguardando no banco de dados.

Podemos visualizar isso no diagrama abaixo:

```text
+-------------------------------------------+
|               Agente de Voz               |
+-------------------------------------------+
           |                      |
           ↓                      ↓
     chamada + ID         pacote de contexto
           |                      |
           ↓                      ↓
+--------------------+ +--------------------+
| Sistema Telefônico | |   Banco de Dados   |
+--------------------+ +--------------------+
           |                      |
           ↓                      ↓
+-------------------------------------------+
|  Atendente humano: chamada + screen pop   |
+-------------------------------------------+
```

Aqui, o software do humano usa o ID vindo da chamada para carregar o pacote correspondente no banco de dados.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Juntando tudo em código

Agora, vamos ver o código de um fluxo simples de transferência. Mantive apenas as linhas importantes do código e removi as demais para manter a clareza.

Primeiro, definimos a ferramenta que o LLM pode recomendar, como abaixo:

```python
transfer_tool = {
    "name": "transfer_to_human",
    "description": "Transfer the call to a human agent. Use when the caller "
                   "asks for a human, is upset, or needs something you cannot do.",
    "parameters": {
        "type": "object",
        "properties": {
            "reason": { "type": "string" },
            "team": { "type": "string", "enum": ["refunds", "fraud", "general"] }
        },
        "required": ["reason", "team"]
    }
}
```

Aqui, descrevemos a ferramenta e suas duas entradas: o motivo (`reason`) e a equipe (`team`) que deve receber a chamada.

Em seguida, escrevemos a função que nosso código executa quando o LLM recomenda essa ferramenta:

```python
async def handle_transfer(call, reason, team):
    summary = await llm_summarize(call.transcript)
    context = {
        "caller_name": call.customer.name,
        "account_id": call.customer.account_id,
        "identity_verified": call.customer.verified,
        "transfer_reason": reason,
        "summary": summary,
        "transcript_id": call.id,
    }

    await context_store.save(call.id, context)

    if not await has_free_agent(team):
        return await offer_callback(call, context)

    await call.say("I am connecting you to a specialist. Please hold for a moment.")

    await call.transfer(
        destination=team_queue(team),
        headers={ "X-Context-Id": call.id },
    )
```

Aqui, conseguimos enxergar claramente as três etapas que discutimos:

- **Decidir:** O LLM recomendou `transfer_to_human` com um motivo e uma equipe.
- **Empacotar:** Combinamos um resumo curto gerado pelo LLM com fatos vindos do nosso próprio sistema.
- **Repassar:** Salvamos o contexto e transferimos a chamada com o ID da chamada em um cabeçalho.

Esse código executa uma cold transfer para a fila de uma equipe, com o contexto já aguardando na tela do humano.

Se nenhum humano da equipe estiver livre, o código oferece um retorno de ligação (callback) no lugar.

Outro detalhe importante a observar é a ordem das operações. Salvamos o contexto antes de transferir a chamada. Se transferirmos primeiro, a ligação pode chegar ao humano antes que o contexto seja salvo, e a tela não exibirá nada.

Se você quiser se aprofundar em uso de ferramentas em agentes, arquitetura de agentes, como projetar um agente de voz em IA em tempo real e construir um agente de IA de codificação do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## E se nenhum humano estiver disponível?

Às vezes, todos os atendentes humanos estão ocupados ou a equipe está fora do expediente à noite. Por isso, antes de transferir, nosso código verifica se existe algum humano livre naquela equipe.

Se ninguém estiver livre, o agente de voz pode fazer o seguinte:

- **Informar o tempo de espera ao cliente.** "Todos os nossos especialistas estão ocupados no momento. O tempo estimado de espera é de cerca de 6 minutos."
- **Oferecer retorno de ligação (callback).** O agente agenda uma ligação de retorno, salva o contexto junto com ela, e o humano que retornar depois vê exatamente o mesmo resumo.
- **Abrir um chamado (ticket).** Para horários fora do expediente, o agente cria um ticket de suporte com o contexto completo, para que a equipe assuma na manhã seguinte.

Em todos os casos, o contexto é salvo primeiro. Assim, sempre que um humano finalmente conversar com o cliente, ele retoma exatamente de onde o agente parou.

Agora já entendemos como um agente de voz transfere uma chamada para um humano com contexto, como decide quando transferir, o que envia junto e como a chamada e o contexto chegam juntos ao atendente.

## Perguntas Frequentes

### O LLM transfere a chamada por conta própria?

Não. O LLM nunca transfere a chamada sozinho. Ele apenas recomenda uma ferramenta como `transfer_to_human` junto com um motivo, e o nosso código realiza a transferência de fato. Para as regras mais críticas, como um cliente mencionar fraude, nosso código verifica a regra diretamente e dispara a transferência mesmo que o LLM não tenha recomendado.

### Por que o número da conta e o status de verificação não devem vir do LLM?

Porque o atendente humano vai confiar na nota de repasse e agir com base nela. Se o LLM inventar ou adicionar um detalhe que o cliente nunca disse, o humano tomará decisões com informações erradas. Por isso, fatos como número da conta e status de verificação vêm do nosso próprio sistema, e o LLM escreve apenas o resumo curto.

### O que é um whisper em uma warm transfer?

Um whisper é o breve resumo falado que o agente de voz faz ao atendente humano durante uma warm transfer. Apenas o humano ouve esse áudio, e o cliente não. Por exemplo, o agente informa quem está na linha, que a identidade já foi verificada e o que o cliente precisa antes de conectar o cliente à chamada.

### Por que o contexto é salvo antes de transferir a chamada?

Porque, se transferirmos primeiro, a ligação pode chegar ao humano antes que o contexto termine de ser salvo, fazendo a tela do atendente aparecer vazia. Salvar o contexto antes garante que, no momento em que o humano atender a ligação — ou retornar depois —, o resumo correspondente já estará pronto esperando.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/call-transfer-with-context).
