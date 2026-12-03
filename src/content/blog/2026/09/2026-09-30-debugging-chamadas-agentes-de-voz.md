---
title: "Debugging de Chamadas em Agentes de Voz: analisando traces, timestamps e gravações"
description: "Aprenda a debugar chamadas com falhas em agentes de voz ouvindo a gravação e analisando o trace no mesmo timestamp para isolar a causa raiz."
slug: debugging-chamadas-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/debugging-voice-agent-calls.webp
imageCaption: "Fluxo de debugging de chamadas em agentes de voz combinando gravações em dois canais com traces e timestamps"
comments: true
---

Fazemos o debugging de uma chamada ruim de um agente de voz ouvindo primeiro a sua gravação para escutar o que deu errado e, em seguida, abrindo o seu trace no mesmo instante para descobrir qual etapa dentro do agente causou o problema.

Neste artigo, vamos aprender como fazer debugging de uma chamada ruim de agente de voz usando traces e gravações. Também veremos o que caracteriza uma chamada ruim, o que são uma gravação e um trace, o que precisamos salvar em cada etapa e como adicionar isso no código, como alinhar a gravação com o trace, como encontrar a causa real das falhas mais comuns e como transformar uma chamada ruim em um teste para que o problema não volte a acontecer.

Vamos abordar os seguintes tópicos:

- O que é uma chamada ruim de agente de voz?
- Por que fazer debugging de um agente de voz é difícil?
- O que é uma gravação de chamada?
- O que é um trace?
- O que devemos salvar em cada etapa?
- Como adicionamos tracing no código?
- Como alinhamos a gravação com o trace?
- Debugging passo a passo de uma chamada ruim
- Chamadas ruins comuns e o que o trace revela
- Transformando uma chamada ruim em um teste

## O que é uma chamada ruim de agente de voz?

Um **[agente de voz](/blog/system-design-agente-de-voz-tempo-real)** é um sistema construído em torno de um [LLM](/blog/como-funciona-llm-large-language-model) que escuta o que uma pessoa diz e responde falando de volta, seja por ligação telefônica ou por um aplicativo.

Muitos agentes de voz funcionam como um [pipeline de etapas](/blog/arquitetura-cascata-vs-speech-to-speech). Toda vez que o usuário fala, o áudio passa por estas etapas uma após a outra:

- **Speech-to-Text (STT):** converte a voz do usuário em texto. Esse texto é chamado de **transcrição**.
- **Detecção de turno (Turn detection):** [decide quando o usuário terminou de falar](/blog/endpointing-em-agentes-de-voz), para que o agente saiba o momento certo de responder.
- **LLM (Large Language Model):** lê a transcrição e decide o que responder. Ele também pode recomendar uma **[chamada de ferramenta (tool call)](/blog/function-calling-em-agentes-de-voz)**, como consultar um pedido em um banco de dados, e o nosso código executa essa ferramenta.
- **Text-to-Speech (TTS):** converte o texto da resposta de volta em voz.

Uma **chamada ruim** é qualquer ligação em que o usuário teve uma experiência negativa. Por exemplo:

- O agente demorou demais para responder e o usuário disse "Alô? Tem alguém aí?"
- O agente deu uma resposta errada.
- O agente [começou a falar enquanto o usuário ainda estava falando](/blog/por-que-agentes-de-voz-cortam-usuarios).
- O agente [não parou quando o usuário o interrompeu](/blog/parar-fala-instantaneamente-agentes-voz).
- O agente [pronunciou um nome ou um número de forma estranha](/blog/dicionarios-de-pronuncia-para-tts).
- A chamada foi encerrada repentinamente.

Uma reclamação nos informa apenas o sintoma, como "o agente não me entendeu". O nosso trabalho é encontrar a causa real.

## Por que fazer debugging de um agente de voz é difícil?

Suponha que um usuário reclame: "Eu disse o número do meu pedido ao agente e ele me falou sobre outro pedido."

Agora vem a pergunta: qual etapa deu errado?

- O STT ouviu o número errado.
- O STT acertou, mas o LLM trocou os dígitos.
- O LLM acertou, mas a ferramenta retornou o pedido errado.
- Tudo estava certo, mas o TTS pronunciou o número de maneira confusa.

Qualquer uma dessas quatro possibilidades pode ser a causa, e todas as quatro produzem o mesmo sintoma.

Existe ainda mais um problema. Em uma conversa, um atraso de dois segundos parece muito longo. Se lermos apenas o log final do chat em texto, não conseguimos ver esses atrasos, não conseguimos ouvir o ruído de fundo e não conseguimos ver quem estava falando por cima de quem.

Portanto, precisamos de duas coisas:

- Algo que nos mostre **o que o usuário realmente vivenciou**. Essa é a gravação.
- Algo que nos mostre **o que aconteceu dentro do agente, etapa por etapa, com marcações de tempo**. Esse é o trace.

É aqui que a combinação de gravações e traces entra em cena. Vamos entender cada um deles.

## O que é uma gravação de chamada?

**Uma gravação de chamada é o áudio salvo da ligação inteira, do primeiro ao último segundo.** Ela representa exatamente o que o usuário ouviu e disse.

A melhor prática é gravar a chamada em **dois canais**, o que significa que a voz do usuário é salva em um canal e a voz do agente é salva no outro canal, assim como os lados esquerdo e direito de um arquivo estéreo.

Dois canais nos ajudam de três formas:

- Conseguimos ver quando [tanto o usuário quanto o agente estavam falando ao mesmo tempo](https://outcomeschool.com/blog/overlapping-speech-in-voice-agents).
- Conseguimos ouvir apenas o lado do usuário para verificar ruído de fundo ou uma palavra pouco clara.
- Conseguimos [medir o intervalo de silêncio](/blog/latencia-voice-to-voice-como-medir) entre o momento em que o usuário para de falar e o momento em que o agente começa.

Em uma ferramenta de áudio, uma gravação de dois canais exibe uma forma de onda para cada interlocutor, como abaixo:

```text
Tempo (segundos)  0         1         2         3         4         5
                  |---------|---------|---------|---------|---------|
Canal do usuário  ||||||||||||||                      ||||||
Canal do agente                               ||||||||||||||||||
```

Aqui, conseguimos enxergar dois problemas apenas olhando o diagrama. Primeiro, o usuário para em 1,4 segundo, mas o agente só começa em 2,8 segundos, fazendo o usuário esperar em silêncio por 1,4 segundo. Segundo, o usuário volta a falar em 3,6 segundos enquanto o agente ainda está falando, e o agente continua falando até 4,6 segundos.

Contudo, a gravação só nos diz **o que** aconteceu. Ela não nos diz **por que** aconteceu. Para isso, precisamos do trace.

## O que é um trace?

**Um trace é uma linha do tempo de cada etapa executada pelo agente durante a chamada, contendo o horário de início, o horário de término, a entrada e a saída de cada etapa.**

Cada etapa dentro do trace é chamada de **span**. Por exemplo, uma etapa de STT é um span, uma requisição ao LLM é um span e uma etapa de TTS é um span.

Um trace é como a página de rastreamento de uma encomenda: coletada às 10:02, chegou ao centro de distribuição às 11:40, saiu para entrega às 14:15. Se a encomenda atrasa, a página de rastreamento mostra exatamente qual parada demorou demais.

Normalmente, organizamos a estrutura assim:

- **Uma chamada = um trace.** Todo trace recebe um ID único. Armazenamos o mesmo ID junto com a gravação.
- **Um turno do usuário = um span pai.** Um turno é uma rodada completa de "usuário fala, agente responde".
- **Cada etapa dentro do turno = um span filho** dentro desse turno.

Veja como um turno aparece dentro de um trace:

```text
Trace: call_8f2a  (uma chamada)
  |
  +-- Turno 3                      12.40s -> 15.90s
        |
        +-- stt                    12.40s -> 13.10s   "cadê o pedido 4512"
        |
        +-- turn_detection         13.10s -> 13.60s   usuario_terminou = sim
        |
        +-- llm                    13.60s -> 15.20s   primeiro token em 14.90s
        |     |
        |     +-- tool: get_order  13.95s -> 14.70s   order_id = 4512
        |
        +-- tts                    15.20s -> 15.90s   primeiro áudio em 15.45s
```

Aqui podemos notar alguns pontos importantes:

- O span do LLM contém o span da ferramenta dentro dele, porque o nosso código executou a ferramenta enquanto a requisição ao LLM estava em andamento.
- Do momento em que o usuário parou de falar (por volta de 13,10s) até o primeiro áudio da resposta (15,45s), o usuário esperou cerca de 2,35 segundos.
- A maior parte dessa espera corresponde ao LLM e à chamada de ferramenta.

É assim que um trace nos mostra onde o tempo foi gasto. Temos um artigo detalhado sobre [Observabilidade em Agentes de IA](/blog/observabilidade-em-agentes-de-ia) que explica traces e spans em profundidade.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estes papéis:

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

## O que devemos salvar em cada etapa?

Um trace só é útil se salvarmos os detalhes certos em cada span. Todo span precisa registrar qualquer erro ocorrido nele. Veja o que mais devemos salvar em cada etapa.

**Span de STT:**

- O texto final da transcrição.
- O score de confiança (confidence score), caso o STT forneça esse dado. Um score baixo indica que o STT não tinha certeza sobre as palavras.
- O horário de início e de término da fala do usuário.

**Span de detecção de turno (Turn detection):**

- Quando o agente decidiu que o usuário havia terminado de falar.
- Quanto tempo durou o silêncio antes de essa decisão ser tomada.

**Span do LLM:**

- A entrada completa enviada ao LLM, incluindo o [system prompt](/blog/system-prompt-para-agentes-de-voz) e o [histórico da conversa](/blog/estado-da-conversa-agentes-de-voz).
- O texto completo de saída.
- O **time to first token**, ou seja, quanto tempo o LLM levou para produzir o primeiro trecho da resposta.
- A quantidade de tokens de entrada e de saída.

**Span de ferramenta (Tool span):**

- O nome da ferramenta e os parâmetros de entrada recebidos.
- A saída retornada ou o erro ocorrido.

**Span de TTS:**

- O texto exato enviado ao TTS.
- O [time to first audio](/blog/time-to-first-audio-agentes-voz), que mede quanto tempo levou até o primeiro som sair.

**Eventos de interrupção:**

- Quando o [usuário começou a falar enquanto o agente estava falando](/blog/o-que-e-barge-in-agentes-de-voz).
- Se o agente parou e com que rapidez.

Com esses detalhes, cada span nos mostra tanto "o que entrou" quanto "o que saiu", e vamos usar isso nas etapas de debugging.

## Como adicionamos tracing no código?

Uma escolha bastante comum é o **OpenTelemetry**, um padrão aberto para criar traces e spans. Diversas ferramentas de tracing conseguem ler esse formato.

Veja o código para adicionar spans ao redor das etapas de um turno em Python:

```python
from opentelemetry import trace

tracer = trace.get_tracer("voice-agent")

def handle_turn(call_id, audio):
    with tracer.start_as_current_span("turn") as turn_span:
        turn_span.set_attribute("call.id", call_id)

        with tracer.start_as_current_span("stt") as span:
            transcript, confidence = speech_to_text(audio)
            span.set_attribute("stt.transcript", transcript)
            span.set_attribute("stt.confidence", confidence)

        with tracer.start_as_current_span("llm") as span:
            reply = run_llm(transcript)
            span.set_attribute("llm.output", reply)

        with tracer.start_as_current_span("tts") as span:
            span.set_attribute("tts.input_text", reply)
            speak(reply)
```

Nesse exemplo, fizemos o seguinte:

- Criamos um `tracer` com o nome `voice-agent`.
- Abrimos um span `turn` para o turno completo e salvamos o `call.id` nele, para conseguirmos localizar esse trace a partir da gravação depois.
- Abrimos um span filho para cada etapa: `stt`, `llm` e `tts`. Por serem abertos dentro do span `turn`, eles se tornam seus filhos automaticamente.
- Salvamos a entrada e a saída de cada etapa usando `set_attribute`.

O horário de início e o horário de término de cada span são gravados automaticamente quando o bloco `with` começa e termina.

Aqui mantivemos apenas as linhas essenciais do código e omitimos o restante por brevidade. Em um agente real, as etapas funcionam em streaming, o que significa que o [TTS começa a falar antes de o LLM terminar a resposta completa](/blog/sentence-chunking-para-tts), mas a ideia de spans permanece exatamente a mesma.

Para aprender Monitoramento e Logging, além de como projetar um Agente de Voz em IA em Tempo Real do zero, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como alinhamos a gravação com o trace?

Agora que entendemos o que são gravações e traces, chegou a hora de aprender a usá-los juntos.

A gravação e o trace são conectados por dois elementos:

- **O mesmo call ID.** Quando encontramos a chamada ruim, conseguimos abrir tanto a gravação quanto o trace correspondentes.
- **O mesmo relógio.** A gravação começa no segundo zero, mas os spans armazenam o horário real do relógio, como `10:15:32.40`. Por isso, salvamos o horário exato em que a gravação começou e subtraímos esse valor de cada timestamp dos spans. Assim, o segundo 12,40 da gravação representa exatamente o mesmo instante que o segundo 12,40 no trace.

Se os dois relógios não baterem, vamos olhar para a parte errada do trace e culpar a etapa errada.

Algumas ferramentas de observabilidade de voz exibem a forma de onda da gravação na parte superior e os spans do trace logo abaixo, na mesma linha do tempo, como mostrado a seguir:

```text
Tempo (s)       12        13        14        15        16
                |---------|---------|---------|---------|
Áudio usuário       |||||||
Áudio agente                                      ||||||
stt                 [=====]
turn_detection             [===]
llm                             [==============]
tool: get_order                    [======]
tts                                             [=====]
```

Nesse gráfico, vemos que o usuário parou de falar por volta de 13,1 segundos e o agente começou a falar por volta de 15,5 segundos. A barra mais longa entre esses pontos é o span do LLM, e cerca de metade dele corresponde à chamada de ferramenta.

## Debugging passo a passo de uma chamada ruim

A melhor maneira de dominar esse processo é acompanhar um exemplo prático.

Imagine que um usuário reclame: "Eu pedi para cancelar o pedido 4512 e o agente cancelou o pedido 4521."

**Passo 1:** localizamos a chamada. Pesquisamos a ligação usando o telefone do usuário ou o horário da reclamação e obtemos o `call ID`.

**Passo 2:** ouvimos a gravação no momento do problema. Pulamos para o trecho em que o usuário informa o número do pedido e escutamos o canal do usuário. Ele diz "quatro cinco um dois". Portanto, o erro não veio do usuário.

**Passo 3:** abrimos o trace no mesmo timestamp. Buscamos o `call ID` na ferramenta de tracing e vamos até o turno que começa no mesmo segundo em que o usuário disse o número.

**Passo 4:** verificamos cada span em ordem e comparamos a entrada com a saída. Começamos pela primeira etapa e avançamos uma por uma:

- Span de STT: a transcrição é "cancelar pedido 4521". O usuário disse 4512, mas o STT escreveu 4521. O score de confiança também está baixo, indicando que o próprio STT estava inseguro.
- Span do LLM: a entrada é "cancelar pedido 4521", e o LLM recomendou corretamente a ferramenta de cancelamento com `order_id = 4521`. Nosso código executou essa ferramenta.
- Span de ferramenta: a ferramenta cancelou o pedido 4521, exatamente conforme solicitado.

**Passo 5:** identificamos o primeiro span em que a saída está errada. Neste caso, é o span de STT. Todas as etapas seguintes funcionaram corretamente a partir de uma entrada incorreta.

**A regra de ouro para debugar um pipeline é: precisamos encontrar a primeira etapa em que uma entrada correta virou uma saída errada.** As etapas posteriores apenas propagaram o erro adiante.

**Passo 6:** corrigimos a causa real. Agora sabemos que se trata de um [problema do STT com dígitos](/blog/dados-estruturados-em-agentes-de-voz). Possíveis correções incluem:

- Usar um modelo de STT ou uma configuração de STT que lide melhor com dígitos falados.
- Fazer o agente [repetir o número do pedido e pedir confirmação ao usuário](/blog/confirmacao-e-correcao-agentes-de-voz) antes de cancelar.

Se tivéssemos olhado apenas o log final da conversa em texto, teríamos visto o LLM dizendo "4521" e culpado o LLM. Teríamos alterado o prompt, e o problema continuaria existindo.

## Chamadas ruins comuns e o que o trace revela

Agora vamos conferir os tipos mais comuns de chamadas ruins e onde devemos olhar na gravação e no trace.

| Sintoma sentido pelo usuário | O que checamos na gravação | O que o trace normalmente mostra |
| --- | --- | --- |
| O agente demorou para responder | Um longo silêncio depois que o usuário para de falar | Um time to first token alto no LLM, uma ferramenta lenta ou TTS lento |
| O agente deu uma resposta errada | O que o usuário realmente disse | Uma transcrição errada do STT, ou transcrição correta com resposta errada do LLM |
| O agente cortou o usuário | O agente começa a falar enquanto o usuário ainda fala | A detecção de turno decidiu cedo demais, geralmente em uma pausa curta |
| O agente não parou quando interrompido | Os dois canais têm voz ao mesmo tempo | Ausência de evento de interrupção, ou o TTS continuou tocando depois dele |
| O agente falou uma palavra de modo estranho | Como o agente pronunciou a palavra | O texto exato enviado ao TTS, como "Dr." ou um número sem formatação |
| O agente esqueceu algo dito antes | O usuário falou a informação claramente antes | O histórico enviado ao LLM não contém aquele trecho anterior |
| A chamada caiu de repente | Onde o áudio é interrompido | Um erro em algum span, ou uma ferramenta de encerramento de chamada que foi executada |

Aqui fica claro que a gravação é sempre a nossa primeira verificação, pois representa o que o usuário ouviu. Depois, o trace revela qual etapa foi a responsável.

Outro ponto importante é o caso da resposta lenta. Nunca devemos chutar qual etapa está lenta — precisamos ler as durações dos spans no trace. Por exemplo, podemos suspeitar do LLM, mas o trace pode mostrar que uma [ferramenta de banco de dados levou 1,5 segundo](/blog/chamadas-lentas-ferramentas-agentes-voz).

**Fique atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Transformando uma chamada ruim em um teste

Assim que descobrimos a causa, salvamos a chamada ruim como um **caso de teste**. A gravação e o trace nos fornecem tudo de que precisamos:

- Da gravação, recortamos o áudio do usuário naquele turno, por exemplo o trecho em que ele diz "cancelar pedido 4512".
- Do trace, extraímos o histórico da conversa que o LLM recebeu naquele momento.
- Escrevemos o resultado esperado correto, por exemplo "o STT deve transcrever 4512" ou "o agente deve repetir o número antes de cancelar".

No nosso exemplo, o teste alimenta o trecho de áudio salvo no STT e verifica se a transcrição contém "4512". Um segundo teste entrega o histórico salvo ao LLM e verifica se ele repete o número para o usuário antes de recomendar a ferramenta de cancelamento.

Assim, toda vez que alterarmos o modelo de STT, o prompt ou as configurações de detecção de turno, [executamos novamente todos esses casos de teste salvos](/blog/testes-chamadores-simulados-agentes-voz). Se um bug antigo voltar, o teste falha antes de a mudança chegar aos usuários.

Agora você já entende como debugar uma chamada ruim de um agente de voz com traces e gravações, como alinhá-los na mesma linha do tempo, como identificar a primeira etapa que falhou e como transformar cada chamada ruim em um teste automatizado.

## Perguntas Frequentes

### Devemos verificar a gravação ou o trace primeiro?

Verificamos a gravação primeiro. A gravação é exatamente o que o usuário ouviu e disse, portanto ela mostra o que deu errado. Depois, abrimos o trace no mesmo instante, porque o trace revela qual etapa dentro do agente causou o problema.

### Por que uma chamada de agente de voz deve ser gravada em dois canais?

Porque dois canais salvam a voz do usuário e a voz do agente separadamente. Isso nos permite ver quando ambos falaram ao mesmo tempo, ouvir apenas o lado do usuário para checar ruído de fundo ou uma palavra pouco clara, e medir o intervalo de silêncio entre o fim da fala do usuário e o início da fala do agente.

### Conseguimos debugar um agente de voz usando apenas o log do chat?

Não. Um log de chat não mostra os atrasos, não permite ouvir ruído de fundo nem mostra quem falou por cima de quem. Ele também pode nos levar a culpar a etapa errada. Por exemplo, se o STT transcreveu o número errado, o log mostra o LLM falando aquele número, e acabaríamos alterando o prompt de forma equivocada.

### O que acontece se os relógios da gravação e do trace não baterem?

Acabamos olhando para a parte errada do trace e culpando a etapa errada. A gravação começa no segundo zero, enquanto os spans armazenam o horário real do relógio. Por isso, salvamos o horário exato em que a gravação iniciou e o subtraímos de todos os timestamps de spans, garantindo que ambos usem a mesma linha do tempo.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/debugging-voice-agent-calls).
