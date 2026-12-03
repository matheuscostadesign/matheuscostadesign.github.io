---
title: "Encerramento de Chamada em Agentes de Voz: como decidir o momento certo de desligar"
description: "Descubra quais sinais um agente de voz monitora para encerrar chamadas na hora certa, despedir-se sem cortar o áudio e evitar desligamentos precoces."
slug: encerramento-de-chamada-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/call-ending-in-voice-agents.webp
imageCaption: "Fluxo de decisão para encerramento de chamada em agentes de voz com IA, combinando sinais de término, despedida completa e prevenção de desligamento precoce."
comments: true
---

Um agente de voz decide quando encerrar a chamada observando alguns sinais, como o usuário desligar o telefone, o LLM recomendar o encerramento assim que a conversa for concluída, o usuário ficar em silêncio por tempo demais ou a ligação atingir um limite de duração. Quando o próprio agente encerra a chamada, ele faz uma despedida curta, espera esse áudio terminar de tocar e só então desliga.

Neste artigo, vamos aprender como um agente de voz decide quando encerrar a chamada. Também veremos por que desligar uma ligação é mais difícil do que parece, como o agente reage quando o usuário desliga primeiro, como o LLM recomenda encerrar a chamada usando uma ferramenta de encerramento, como o agente se despede sem cortar a própria fala, como silêncio e limites de tempo encerram uma chamada e como evitamos que o agente desligue cedo demais.

Vamos abordar o seguinte:

- O que significa encerrar uma chamada para um agente de voz?
- Por que encerrar uma chamada é difícil?
- Os sinais que encerram uma chamada
- Sinal 1: O usuário desliga
- Sinal 2: O LLM recomenda encerrar a chamada
- Despedir-se sem cortar o áudio
- Sinal 3: O usuário fica em silêncio
- Sinal 4: A chamada atinge um limite de tempo
- Sinal 5: A chamada é transferida ou cai na caixa postal
- Evitando que o agente desligue cedo demais
- O que acontece depois que a chamada termina
- Juntando tudo em código

## O que significa encerrar uma chamada para um agente de voz?

Muitos agentes de voz funcionam como um [pipeline de três etapas](/blog/system-design-agente-de-voz-tempo-real): **Speech-to-Text (STT)** transforma o que o usuário disse em texto, um **LLM (Large Language Model)** decide a resposta e **Text-to-Speech (TTS)** transforma a resposta em voz.

O fim de uma chamada é o momento em que a linha é fechada. Depois disso, nenhum áudio entra e nenhum áudio sai. Em uma ligação telefônica, isso equivale a apertar o botão vermelho no celular.

**Encerrar uma chamada significa que o agente decide que a conversa acabou, termina o que está falando e fecha a linha.**

Quando duas pessoas conversam ao telefone, elas dizem "Tudo bem, tchau" e uma delas desliga. Mas um agente de voz precisa ser instruído com exatidão sobre quando desligar e como fazer isso.

## Por que encerrar uma chamada é difícil?

Suponha que estamos construindo um agente de voz para um restaurante que reserva mesas. Ele pode cometer três erros no final de uma ligação.

**Erro 1: Ele desliga cedo demais.** O usuário diz "Obrigado" e faz uma [pausa para pensar](/blog/pausas-longas-em-agentes-de-voz). O agente acha que a conversa terminou e desliga. Mas o usuário estava prestes a dizer: "Obrigado, e eu também posso levar meu cachorro?". Agora o cliente fica irritado e precisa ligar de novo.

**Erro 2: Ele nunca desliga.** A reserva está pronta. O usuário diz "Tchau" e sai de perto sem apertar o botão vermelho. O agente mantém a linha aberta e continua falando para o vazio. [Cada minuto na linha custa dinheiro](/blog/custo-por-minuto-agentes-de-voz) pelo serviço de telefonia, pelo STT, pelo LLM e pelo TTS.

**Erro 3: Ele corta a própria despedida.** O agente começa a dizer: "Sua mesa está reservada. Tenha uma ótima noite." Porém, fecha a linha logo depois de "Sua mesa está". O usuário ouve metade de uma frase e um clique.

## Os sinais que encerram uma chamada

Um agente de voz encerra a chamada quando recebe um de alguns sinais específicos. Esses sinais são:

- O usuário desliga.
- O LLM recomenda encerrar a chamada porque a conversa foi concluída.
- O usuário fica em silêncio por tempo demais.
- A chamada atinge um limite de tempo.
- A chamada é transferida para um humano ou cai em uma caixa postal.

Vamos analisar cada um deles em detalhes.

## Sinal 1: O usuário desliga

Esse é o sinal mais simples, porque o usuário decide por nós.

Em uma ligação telefônica, quando o usuário aperta o botão vermelho, a rede telefônica envia uma mensagem para o outro lado informando que a chamada terminou. No **[SIP (Session Initiation Protocol)](/blog/protocolos-sip-e-rtp-agentes-voz)**, o protocolo que transporta a maior parte das chamadas pela internet, essa mensagem se chama `BYE`. Em um aplicativo ou site, a conexão entre o usuário e o agente é encerrada.

Aqui o agente não precisa decidir nada. Ele precisa reagir rápido: interromper o LLM e o TTS, parar de enviar áudio e executar as rotinas de limpeza. Caso contrário, continuará pagando pelo LLM e pelo TTS falando sozinhos.

## Sinal 2: O LLM recomenda encerrar a chamada

Na maior parte das vezes, queremos que o próprio agente decida que a conversa terminou. Esse é o sinal mais difícil.

A abordagem ingênua consiste em procurar palavras-chave. Se o usuário disser "tchau" ou "obrigado", desligamos.

O problema dessa abordagem é que palavras isoladas não revelam o significado real. Veja alguns exemplos:

- "Obrigado, e só mais uma coisa." O usuário não terminou.
- "Tá bom, tchau. Ah, espera, que horas vocês fecham?" O usuário não terminou.
- "Certo, é só isso." O usuário terminou, mas não há "tchau" nem "obrigado" na frase.

Vamos ver como a próxima abordagem resolve esse problema.

A abordagem melhor é deixar o LLM decidir, porque o LLM entende a conversa inteira, não apenas a última palavra.

Um LLM pode usar **[function calling](/blog/function-calling-em-agentes-de-voz)**. Nós descrevemos uma função para o LLM e, quando essa função é necessária, o LLM responde com o nome dela em vez de retornar apenas uma resposta de texto comum. O LLM nunca executa a função por conta própria. Ele apenas a recomenda, e nosso código a executa.

Portanto, damos ao LLM uma função chamada `end_call` e a descrevemos como abaixo:

```text
{
  "type": "function",
  "name": "end_call",
  "description": "End the phone call. Use this only when the user's request is fully handled and the user has clearly said goodbye or said they need nothing else.",
  "parameters": {
    "type": "object",
    "properties": {
      "reason": {
        "type": "string",
        "description": "Why the call is ending, for example: booking_done or user_said_goodbye"
      }
    },
    "required": ["reason"]
  }
}
```

Aqui, podemos ver que a descrição impõe duas condições que precisam ser verdadeiras ao mesmo tempo: a solicitação foi totalmente atendida e o usuário deixou claro que terminou. O campo `reason` nos ajuda mais tarde, quando formos analisar por que nossas chamadas terminaram.

Também adicionamos algumas linhas ao [system prompt](/blog/system-prompt-para-agentes-de-voz), que é o conjunto de instruções que o LLM lê antes de cada resposta:

```text
When the booking is done, ask if the user needs anything else.
If the user says no or says goodbye, say a short goodbye and then use the end_call tool.
Never use end_call while the user is still asking for something.
```

Agora, vamos observar novamente a ligação do restaurante:

- Usuário: "Reserve uma mesa para duas pessoas às 20h."
- Agente: "Pronto. Sua mesa para duas pessoas está reservada para as 20h. Posso ajudar em mais alguma coisa?"
- Usuário: "Não, é só isso, obrigado."
- Agente: "Tenha uma ótima noite. Tchau." Junto com essa resposta, o LLM recomenda `end_call` com o motivo `booking_done`.

O LLM leu a conversa completa. Ele viu que a reserva foi concluída e que o usuário respondeu não à pergunta "mais alguma coisa?". Assim, recomendou encerrar a chamada.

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

## Despedir-se sem cortar o áudio

Agora, a próxima grande pergunta é: em que momento exato nosso código deve fechar a linha?

O LLM recomendou `end_call` e escreveu "Tenha uma ótima noite. Tchau.". Mas essas palavras ainda não foram faladas. Elas ainda precisam se transformar em áudio no TTS, viajar pela rede e tocar no telefone do usuário. Isso leva alguns segundos.

Se nosso código fechar a linha no instante em que receber `end_call`, o usuário ouvirá apenas "Tenha uma ótima" e depois um clique. Esse é o Erro 3 que vimos antes.

Logo, a regra é: **feche a linha somente depois que o áudio da despedida terminar de tocar.**

O fluxo fica assim:

```text
+-----------------------------------+
| LLM escreve "Tchau"               |
| e recomenda end_call              |
+-----------------------------------+
                  ↓
+-----------------------------------+
| TTS transforma "Tchau" em áudio   |
+-----------------------------------+
                  ↓
+-----------------------------------+
| Áudio toca para o usuário         |
+-----------------------------------+
                  ↓
+-----------------------------------+
| Agente aguarda a reprodução       |
| terminar completamente            |
+-----------------------------------+
                  ↓
+-----------------------------------+
| Agente fecha a linha              |
+-----------------------------------+
```

Aqui, o passo essencial é a espera. Nosso código não fecha a linha imediatamente. Ele marca a chamada como "encerrando", deixa a despedida tocar por inteiro e só então fecha a linha. Também podemos adicionar uma pausa curta, em torno de meio segundo, após o término do áudio, para que a última palavra não seja cortada.

Outro detalhe importante: no function calling normal, nosso código envia o resultado de uma função de volta ao LLM, e o LLM escreve outra resposta. Para `end_call`, não queremos isso, porque o LLM poderia então dizer "A chamada foi encerrada." para o usuário. Portanto, `end_call` não dispara uma nova resposta.

Além disso, o usuário ainda pode falar enquanto a despedida está tocando. Se o usuário disser "Espera, mais uma pergunta", o agente precisa interromper a despedida, cancelar o encerramento e voltar à conversa, exatamente como em qualquer outra [interrupção (barge-in)](/blog/o-que-e-barge-in-agentes-de-voz).

## Sinal 3: O usuário fica em silêncio

Agora, vamos lidar com o Erro 2, em que o agente nunca desliga.

Às vezes, o usuário se afasta do telefone ou a rede derruba o áudio dele. A linha continua aberta, mas não há ninguém ali.

Para isso, o agente usa um **timeout de silêncio** (silence timeout). Trata-se de um temporizador que inicia sempre que o usuário para de falar. Se o usuário falar novamente, o temporizador reinicia. Se o tempo acabar, o agente entra em ação.

Um bom agente não desliga no primeiro silêncio. Ele segue etapas como estas:

- **Passo 1:** O usuário fica em silêncio por cerca de 10 segundos. O agente pergunta: "Você ainda está aí?"
- **Passo 2:** O usuário continua em silêncio por mais 10 segundos. O agente diz: "Não estou conseguindo ouvir você. Pode ligar novamente quando quiser."
- **Passo 3:** O agente espera essa mensagem terminar de tocar e fecha a linha.

Os números exatos dependem do nosso caso de uso. Uma ligação em que o usuário está lendo um número longo de cartão precisa de um timeout maior do que uma chamada rápida de reserva.

O silêncio deve ser medido apenas pelo lado do usuário. Enquanto o agente está falando, ou aguardando uma [ferramenta lenta](/blog/chamadas-lentas-ferramentas-agentes-voz) como um sistema de reservas, o temporizador não pode contar esses segundos. Caso contrário, o agente perguntará "Você ainda está aí?" quando é ele mesmo quem está deixando o usuário esperando.

## Sinal 4: A chamada atinge um limite de tempo

Mesmo uma ligação saudável não pode durar para sempre. Por isso, definimos uma **duração máxima de chamada** (maximum call duration), por exemplo 15 ou 30 minutos, conforme o caso de uso.

Isso nos protege de uma ligação presa em loop, de uma chamada em que outra máquina do outro lado fica conversando indefinidamente com nosso agente e de uma conta muito alta causada por uma única ligação.

Quando o limite está próximo, o agente avisa primeiro — por exemplo, um minuto antes: "Nosso tempo está quase acabando." Depois, ao atingir o limite, ele se despede, aguarda o áudio terminar e fecha a linha.

## Sinal 5: A chamada é transferida ou cai na caixa postal

Às vezes, não é o agente quem encerra a conversa:

- **Transferência para um humano:** O usuário pede para falar com uma pessoa ou o agente não consegue ajudar. O agente [transfere a chamada para um humano](/blog/transferencia-chamada-com-contexto-voz). Depois que a transferência é concluída, o agente sai da ligação, embora a chamada continue com o atendente humano.
- **Caixa postal:** Em uma [chamada ativa (outbound)](/blog/agentes-de-voz-ativos-outbound), na qual o agente faz a discagem, a ligação pode cair na secretária eletrônica. O agente [detecta isso](/blog/deteccao-de-caixa-postal-amd-voz), deixa um recado curto (ou nenhum recado) e desliga.

Nos dois casos, a decisão de sair vem da própria tarefa, e não de uma despedida. A transferência geralmente também é implementada como uma ferramenta, como `transfer_call`, que o LLM recomenda da mesma maneira que `end_call`.

## Evitando que o agente desligue cedo demais

Agora, vamos resolver o Erro 1. Desligar cedo demais é pior do que desligar tarde, porque o usuário perde o que estava fazendo e precisa ligar novamente.

Podemos usar algumas travas de segurança:

- **Perguntar antes de encerrar.** O agente pergunta "Posso ajudar em mais alguma coisa?" antes de encerrar a chamada, e só desliga depois que o usuário diz não. Essa única pergunta evita muitos desligamentos precoces.
- **Escrever uma descrição rigorosa da ferramenta.** A descrição de `end_call` precisa deixar muito claro quando usá-la e quando não usá-la. Uma descrição vaga como "Encerra a chamada" pode fazer o LLM recomendá-la cedo demais.
- **Verificar o estado no nosso código.** Nosso código pode verificar se uma tarefa importante já foi concluída antes de aceitar `end_call`. Por exemplo, se uma reserva foi iniciada mas ainda não foi salva, nosso código recusa desligar e instrui o LLM a finalizar a reserva primeiro.
- **Permitir que o usuário cancele o encerramento.** Como vimos antes, se o usuário falar durante a despedida, o agente cancela o encerramento.
- **Testar com muitas conversas.** Nós [executamos chamadas de teste](/blog/avaliacao-de-agentes-de-voz) e contamos quantas vezes o agente desligou cedo demais ou nunca desligou, refinando em seguida o prompt e a descrição da ferramenta.

Aqui, percebemos que o LLM recomenda, mas nosso código tem a palavra final, porque desligar uma ligação é uma ação irreversível.

Para aprender uso de ferramentas em agentes, avaliação de LLMs e agentes e como projetar um Agente de Voz em IA em Tempo Real, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O que acontece depois que a chamada termina

A linha está fechada, mas o agente ainda executa as etapas de limpeza:

- Parar todos os temporizadores, o STT, o LLM e o TTS, para não continuar pagando por eles.
- Salvar a transcrição completa da chamada.
- Salvar o motivo pelo qual a chamada terminou, como `booking_done`, `user_hung_up`, `silence_timeout` ou `max_duration`.
- Enviar qualquer acompanhamento posterior, como uma confirmação de reserva por mensagem de texto.

O motivo salvo nos ajuda a encontrar problemas. Suponha que 20 por cento das nossas chamadas terminem com `silence_timeout`. Isso indica que algo está errado, como perguntas confusas ou áudio do usuário que não está chegando ao agente.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Juntando tudo em código

Agora, vamos ver o código de um agente que lida com todos esses sinais. Para facilitar o entendimento, esta é uma versão simples em Python, em que funções auxiliares como `speak` e `hang_up` representam as partes reais do nosso pipeline de voz.

```text
import asyncio

SILENCE_LIMIT = 10
MAX_CALL_SECONDS = 900

class Call:
    def __init__(self, line):
        self.line = line
        self.ending = False
        self.end_reason = None

    async def end(self, goodbye, reason):
        self.ending = True
        self.end_reason = reason
        await speak(self.line, goodbye)
        await asyncio.sleep(0.5)
        if self.ending:
            await hang_up(self.line)

    async def on_llm_tool_call(self, name, args, reply_text):
        if name == "end_call":
            if booking_in_progress(self):
                return "Finish the booking before ending the call."
            await self.end(reply_text, args["reason"])
            return None

    def on_user_speech(self):
        self.ending = False
        self.end_reason = None
```

Aqui, temos:

- `end()` fala a despedida, aguarda até o áudio terminar de tocar e mais um breve instante (0,5 segundo), e só então fecha a linha caso o encerramento não tenha sido cancelado pelo usuário.
- `self.ending` é a flag que marca a chamada como "encerrando". Se o usuário falar durante a despedida, `on_user_speech()` redefine essa flag para `False`, e o agente não desliga.
- `on_llm_tool_call()` é executada quando o LLM recomenda uma função. Para `end_call`, ela recusa encerrar se uma reserva ainda estiver em andamento. Caso contrário, encerra a chamada e retorna `None`, para que o LLM não gere outra resposta.

Agora, vamos adicionar o temporizador de silêncio (10 segundos antes de perguntar se o usuário ainda está na linha) e o limite de tempo (900 segundos, ou 15 minutos):

```text
    async def watch_silence(self):
        while not self.ending:
            await wait_for_user_silence(self.line, SILENCE_LIMIT)
            await speak(self.line, "Are you still there?")
            heard = await wait_for_user_speech(self.line, SILENCE_LIMIT)
            if not heard:
                await self.end("I am not able to hear you. Please call again anytime.", "silence_timeout")

    async def watch_duration(self):
        await asyncio.sleep(MAX_CALL_SECONDS - 60)
        await speak(self.line, "We are almost out of time.")
        await asyncio.sleep(60)
        await self.end("Thank you for calling. Goodbye.", "max_duration")

    async def on_line_closed(self):
        self.ending = True
        self.end_reason = self.end_reason or "user_hung_up"
        stop_pipeline(self.line)
        save_transcript_and_reason(self)
```

Aqui, temos:

- `watch_silence()` pergunta "Você ainda está aí?" após 10 segundos de silêncio do usuário e encerra a chamada com `silence_timeout` se ainda não houver resposta. O auxiliar `wait_for_user_silence` conta apenas os segundos em que o agente não está falando nem esperando uma ferramenta.
- `watch_duration()` avisa o usuário um minuto antes do limite e depois encerra a chamada com `max_duration`.
- `on_line_closed()` é executada sempre que a linha fecha, independentemente de quem a fechou. Se o usuário desligou primeiro, o motivo registrado é `user_hung_up`.

Mantive apenas as linhas essenciais do código e omiti o restante por concisão.

Com isso, fica claro como um agente de voz decide quando encerrar a chamada, como se despede sem cortar a própria fala e como evita desligar cedo demais.

## Perguntas Frequentes

### Um agente de voz deve desligar quando o usuário diz "tchau"?

Não. Palavras isoladas não garantem o significado. Um usuário pode dizer "Tá bom, tchau. Ah, espera, que horas vocês fecham?" e ainda não ter terminado, ou dizer "Certo, é só isso." sem usar a palavra "tchau". Por isso, deixamos o LLM decidir com uma ferramenta `end_call`, já que ele entende a conversa inteira e não apenas a última palavra.

### O LLM encerra a chamada por conta própria?

Não. O LLM nunca executa a função sozinho. Ele recomenda `end_call`, e nosso código a executa. Nosso código tem a palavra final, porque desligar não pode ser desfeito. Por exemplo, se uma reserva foi iniciada mas não foi salva, nosso código se recusa a desligar e pede ao LLM para finalizar a reserva primeiro.

### Por que `end_call` não dispara outra resposta do LLM?

Porque o LLM poderia então dizer "A chamada foi encerrada." para o usuário. No function calling normal, nosso código envia o resultado de uma função de volta ao LLM, e o LLM escreve outra resposta. Para `end_call`, pulamos essa etapa, garantindo que a despedida seja a última coisa que o usuário ouve.

### Quanto tempo deve durar o timeout de silêncio em um agente de voz?

Depende do caso de uso. Um padrão comum é perguntar "Você ainda está aí?" após cerca de 10 segundos de silêncio do usuário e encerrar a chamada após mais 10 segundos sem resposta. Uma ligação em que o usuário lê um número longo de cartão exige um timeout maior do que uma chamada rápida de reserva.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/call-ending-in-voice-agents).
