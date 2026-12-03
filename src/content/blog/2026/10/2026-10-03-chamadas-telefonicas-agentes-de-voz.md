---
title: "Telefonia em Agentes de Voz: como conectar IA para atender ligações telefônicas reais"
description: "Entenda como um agente de voz em IA atende ligações reais via provedor de telefonia, recebe áudio em streaming, processa com LLM e responde em tempo real."
slug: chamadas-telefonicas-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/phone-calls-in-voice-agents.webp
imageCaption: "Arquitetura de telefonia conectando chamadas reais da rede telefônica a um agente de voz em IA"
comments: true
---

Um agente de voz em IA atende uma ligação telefônica recebendo a chamada da rede de telefonia por meio de um provedor de telefonia e captando a voz de quem liga como um fluxo contínuo ao vivo de pequenos blocos de áudio. Ele transforma essa voz em texto, decide a resposta com um LLM, converte a resposta novamente em voz e a envia de volta na mesma ligação.

Neste artigo, vamos aprender como um agente de voz em IA atende uma chamada telefônica. Também vamos ver como a ligação viaja do telefone de quem liga até o nosso servidor, o que o número de telefone e o provedor de telefonia fazem, como a voz do interlocutor chega ao agente como um fluxo de blocos de áudio, como o agente escuta, pensa e responde na chamada, como lida com interrupções e como a chamada termina ou é transferida para um humano.

Vamos abordar os seguintes tópicos:

- O que é um agente de voz em IA em uma chamada telefônica?
- A jornada de uma chamada telefônica
- Passo 1: O usuário disca um número de telefone
- Passo 2: O provedor de telefonia recebe a chamada
- Passo 3: Nosso servidor decide o que fazer com a chamada
- Passo 4: A voz de quem liga chega ao nosso agente
- Passo 5: O agente escuta, pensa e fala
- Passo 6: A voz do agente volta para a chamada
- Lidando com interrupções em uma chamada telefônica
- Como a chamada termina

## O que é um agente de voz em IA em uma chamada telefônica?

**Um agente de voz em IA em uma chamada telefônica é um sistema que atende uma ligação real, ouve quem está ligando, entende o que a pessoa deseja e responde com uma voz natural, sem nenhum humano do nosso lado da linha.**

Suponha que ligamos para uma clínica para agendar uma consulta. Uma voz atende: "Olá, obrigado por ligar. Como posso ajudar?" Nós dizemos: "Quero agendar uma consulta para amanhã." A voz responde: "Claro, tenho um horário às 11h. Esse horário funciona para você?"

Não há nenhuma recepcionista ali. Quem está falando conosco é um agente de voz em IA.

Do ponto de vista de quem liga, parece uma chamada telefônica normal. Mas, por trás dessa ligação, a voz sai do aparelho do cliente, atravessa a rede telefônica, chega ao nosso servidor, é interpretada por modelos de IA e uma resposta retorna, muitas vezes em cerca de um segundo. Temos um artigo detalhado sobre [como projetar um agente de voz em IA em tempo real](/blog/system-design-agente-de-voz-tempo-real) que cobre todo o sistema de ponta a ponta.

Então a pergunta é: como uma ligação telefônica comum, criada para humanos conversarem com humanos, chega a um agente de IA rodando no nosso servidor?

A melhor forma de entender isso é acompanhar uma chamada telefônica do início ao fim.

## A jornada de uma chamada telefônica

Vamos ver a jornada completa em um único diagrama.

```text
+-----------------------------------+
|  Telefone de quem liga            |
+-----------------------------------+
                 ↓
+-----------------------------------+
|  Rede telefônica                  |
+-----------------------------------+
                 ↓
+-----------------------------------+
|  Provedor de telefonia            |
+-----------------------------------+
                 ↓
+-----------------------------------+
|  Nosso servidor (o agente)        |
|  Escutar -> Pensar -> Falar       |
+-----------------------------------+
                 ↓
+-----------------------------------+
|  Provedor de telefonia            |
+-----------------------------------+
                 ↓
+-----------------------------------+
|  Rede telefônica                  |
+-----------------------------------+
                 ↓
+-----------------------------------+
|  Telefone de quem liga            |
+-----------------------------------+
```

Aqui, podemos ver que a voz do usuário atravessa a rede telefônica e o provedor de telefonia até o nosso servidor. Depois, a voz do agente faz o caminho inverso pelo mesmo provedor e pela mesma rede telefônica até o aparelho do usuário. Ambas as direções permanecem abertas simultaneamente durante toda a chamada.

Agora, vamos entender cada passo um por um.

## Passo 1: O usuário disca um número de telefone

Quando construímos um agente de voz em IA para chamadas telefônicas, primeiro compramos um número de telefone de um **provedor de telefonia**.

**Um provedor de telefonia é uma empresa que conecta a rede telefônica tradicional à internet, permitindo que o nosso software faça e receba ligações telefônicas reais.**

A rede telefônica tradicional é a infraestrutura clássica que interliga telefones fixos e celulares ao redor do mundo. Ela é chamada de **PSTN**, sigla para *Public Switched Telephone Network* (Rede Telefônica Pública Comutada). Nosso servidor, por outro lado, vive na internet. Esses dois mundos não se comunicam diretamente entre si.

É aí que entra o provedor de telefonia. Ele fica posicionado entre a rede telefônica e a internet, traduzindo a comunicação entre os dois ambientes.

Agora, uma pessoa disca aquele número no celular. A rede telefônica consulta o número e identifica que ele pertence ao nosso provedor de telefonia. Assim, a rede encaminha a ligação para o provedor.

## Passo 2: O provedor de telefonia recebe a chamada

Agora a chamada chegou ao provedor de telefonia. O provedor ainda não sabe o que fazer com ela. Ele pode tocar uma mensagem gravada, encaminhar a ligação ou conectá-la a um agente de IA. Então, o provedor pergunta ao nosso servidor.

Quando configuramos o número de telefone, informamos ao provedor uma URL do nosso servidor. Essa URL é chamada de **webhook**.

**Um webhook é uma URL no nosso servidor para a qual o provedor envia uma requisição automaticamente sempre que um evento ocorre, como a chegada de uma nova ligação.**

Portanto, quando a ligação entra, o provedor dispara uma requisição web para o nosso webhook. Essa requisição carrega os detalhes da chamada, como o número de quem está ligando, o número discado e um identificador único daquela ligação.

Suponha que a requisição tenha este formato:

```text
{ "call_id": "CA123", "from": "+15551234567", "to": "+15559876543" }
```

Aqui, vemos que o provedor informa quem está ligando, qual dos nossos números foi discado e qual ID ele usará para se referir a essa chamada dali em diante.

Existe uma segunda maneira muito comum de conectar uma ligação ao nosso sistema. Em vez de um webhook, a chamada pode ser enviada via **[SIP](/blog/protocolos-sip-e-rtp-agentes-voz)**, sigla para *Session Initiation Protocol*. O SIP é o protocolo padrão para iniciar, gerenciar e encerrar chamadas de voz pela internet. Nesse modelo, o provedor encaminha a ligação para um servidor SIP do nosso lado, que transforma o áudio da chamada em um stream para o agente. O restante da lógica permanece igual. Para facilitar a explicação, vamos seguir o caminho com webhook neste artigo.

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Passo 3: Nosso servidor decide o que fazer com a chamada

Agora nosso servidor recebeu a requisição do webhook e precisa responder com instruções para o provedor. No caso de um agente de voz em IA, nosso servidor retorna duas instruções:

- Atender a ligação.
- Abrir uma conexão de áudio ao vivo para um endereço do nosso servidor, como `wss://example.com/call-audio`.

Essa conexão de áudio ao vivo geralmente é um [**WebSocket**](/blog/webrtc-vs-websocket-agentes-de-voz).

**Um WebSocket é uma conexão entre dois computadores que permanece aberta, permitindo que ambos os lados enviem dados um ao outro continuamente a qualquer instante.**

Uma requisição web convencional é como enviar uma carta e aguardar a resposta. Um WebSocket é como uma linha telefônica aberta entre dois computadores. É exatamente disso que precisamos em uma chamada ao vivo, porque quem liga continua falando e o agente continua respondendo.

Então, o provedor atende a ligação e abre uma conexão WebSocket com o nosso servidor. A partir desse instante, quem ligou está conectado ao nosso agente.

## Passo 4: A voz de quem liga chega ao nosso agente

Agora a pessoa começa a falar. Vamos ver como a voz dela chega até o agente.

O provedor não espera a pessoa terminar uma frase. Ele nos envia a voz enquanto ela acontece, em pequenos pedaços. Cada pedaço é chamado de [**chunk de áudio**](https://outcomeschool.com/blog/audio-frames-and-chunk-sizes) (*audio chunk*) ou **frame de áudio** (*audio frame*).

Em uma chamada telefônica, cada chunk costuma carregar **20 milissegundos** de som. Isso significa que cada segundo de ligação chega na forma de 50 pequenos chunks, um atrás do outro, mesmo quando o interlocutor está em silêncio.

Suponha que a pessoa diga: "Quero agendar uma consulta." Isso leva cerca de 2 segundos para ser falado. Assim, nosso servidor recebe cerca de 100 pequenos chunks, um a cada 20 milissegundos, enquanto a pessoa ainda está falando.

A próxima pergunta é: qual é o formato de cada chunk?

O áudio que chega ao nosso servidor costuma vir em um formato telefônico antigo e simples. O som é amostrado **8.000 vezes por segundo**, o que corresponde a uma [taxa de amostragem](https://outcomeschool.com/blog/sample-rates-for-voice-agents) (*sample rate*) de **8 kHz**. Cada valor medido é compactado em **1 byte** por meio de um método chamado **mu-law** (escrito como μ-law). Esse formato faz parte do padrão **G.711**, utilizado nas redes telefônicas há décadas. Algumas redes empregam um método muito parecido chamado **A-law**, mas o princípio é o mesmo.

A conta para um único chunk fica assim:

**8.000 amostras por segundo × 0,02 segundo = 160 amostras = 160 bytes**

Ou seja, cada chunk de 20 milissegundos tem apenas 160 bytes de áudio.

O provedor encapsula cada chunk dentro de uma pequena mensagem e o envia pelo WebSocket. Antes disso, converte os bytes de áudio em texto usando codificação **base64**, para que possam trafegar dentro de uma mensagem textual.

Uma mensagem de mídia tem esta aparência:

```text
{ "event": "media", "call_id": "CA123", "payload": "fn5+fn5+..." }
```

Aqui, podemos observar que:

- `event` indica que esta mensagem transporta áudio.
- `call_id` identifica a qual chamada esse áudio pertence.
- `payload` contém os 20 milissegundos de áudio de quem liga, codificados em texto base64.

Além das mensagens de áudio, o provedor também envia uma mensagem quando o stream começa e outra quando ele é encerrado. Temos um artigo detalhado sobre [como funciona a entrada de teclado DTMF em um agente de voz](/blog/dtmf-teclado-em-agentes-de-voz) que explica como as teclas pressionadas pelo usuário chegam ao agente.

Agora nosso servidor recebe um fluxo constante da voz de quem ligou.

## Passo 5: O agente escuta, pensa e fala

Antes que os modelos de IA possam usar esse áudio, nosso servidor faz uma preparação. Primeiro, decodifica o texto base64 de volta para bytes. Depois, converte os bytes mu-law de volta em valores normais de áudio. Em seguida, costuma converter o áudio de 8 kHz para **16 kHz**, porque muitos modelos de Speech-to-Text esperam áudio em 16 kHz. Essa conversão é chamada de **resampling** (reamostragem).

**Nota:** Fazer resampling de 8 kHz para 16 kHz não recupera os [detalhes sonoros que já foram perdidos no áudio telefônico de 8 kHz](https://outcomeschool.com/blog/phone-audio-and-speech-recognition). Isso apenas coloca o áudio no formato exigido pelo modelo.

Agora, o áudio preparado passa por um pipeline composto por algumas etapas. Um pipeline típico tem esta estrutura:

```text
+--------------------------------------+
|  Áudio de quem liga (16 kHz)         |
+--------------------------------------+
                   ↓
+--------------------------------------+
|  VAD: Alguém está falando?           |
+--------------------------------------+
                   ↓
+--------------------------------------+
|  STT: Fala -> Texto                  |
+--------------------------------------+
                   ↓
+--------------------------------------+
|  LLM: Texto -> Texto da resposta     |
+--------------------------------------+
                   ↓
+--------------------------------------+
|  TTS: Texto da resposta -> Fala      |
+--------------------------------------+
                   ↓
+--------------------------------------+
|  Áudio do agente                     |
+--------------------------------------+
```

Vamos entender cada componente.

**VAD (Voice Activity Detection):** Examina cada pequeno chunk e decide se ele contém fala humana ou apenas silêncio e ruído. Ajuda o agente a detectar quando a pessoa começa a falar e quando para.

**STT (Speech-to-Text):** Converte a fala do usuário em texto. Em ligações telefônicas, o STT normalmente opera em modo streaming: ele entrega transcrições parciais enquanto o usuário ainda está falando e o texto final assim que o usuário termina.

**LLM (Large Language Model):** Lê o texto junto com o histórico da conversa até ali e [as instruções que definimos](/blog/system-prompt-para-agentes-de-voz), como "Você é uma recepcionista de clínica." Em seguida, escreve o texto da resposta. Se a resposta depender de dados reais, como horários livres na agenda, o LLM [recomenda uma ferramenta e seus argumentos](/blog/function-calling-em-llms-como-funciona), nosso código executa essa ferramenta e devolve o resultado para o LLM.

**TTS (Text-to-Speech):** Converte o texto da resposta em uma voz natural.

Temos um artigo completo sobre [agentes de voz em arquitetura cascata vs speech-to-speech](/blog/arquitetura-cascata-vs-speech-to-speech) que explica como esse pipeline se compara a um modelo único speech-to-speech.

Vamos visualizar isso com o exemplo da nossa clínica:

- A pessoa diz: "Quero agendar uma consulta para amanhã."
- O VAD percebe que a pessoa começou a falar e, depois, identifica cerca de meio segundo de silêncio. Com isso, o agente [decide que o usuário concluiu o turno](/blog/endpointing-em-agentes-de-voz).
- O STT retorna o texto: "Quero agendar uma consulta para amanhã."
- O LLM recomenda chamar uma ferramenta para consultar horários livres amanhã. Nosso código executa a consulta, encontra um horário às 11h e devolve esse resultado ao LLM. Então o LLM gera: "Claro, tenho um horário às 11h. Esse horário funciona para você?"
- O TTS transforma essa frase em voz.

Para manter a latência baixa, essas etapas não esperam umas pelas outras terminarem completamente. O LLM [envia a resposta em pequenos pedaços](/blog/token-streaming-em-llms) enquanto ainda está escrevendo e, [assim que a primeira frase fica pronta](/blog/sentence-chunking-para-tts), o TTS já começa a sintetizá-la em voz. Dessa forma, o usuário começa a ouvir a resposta enquanto o restante dela ainda está sendo gerado.

Outro detalhe importante: em muitos sistemas, o agente fala primeiro. Assim que a chamada é atendida, ele reproduz uma saudação como "Olá, obrigado por ligar. Como posso ajudar?" Essa saudação é um áudio de TTS enviado logo no início da ligação.

Para aprender uso de ferramentas em agentes, Arquitetura de Agentes, como projetar um Agente de Voz em IA em Tempo Real e construir um AI Coding Agent do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Passo 6: A voz do agente volta para a chamada

Agora o agente tem uma resposta em voz. Porém, essa voz está no formato do modelo de TTS, que geralmente é 16 kHz, 24 kHz ou superior — e não no formato mu-law de 8 kHz usado na ligação telefônica.

Portanto, nosso servidor faz a mesma preparação no sentido inverso:

- Primeiro, aplica resampling no áudio do TTS reduzindo-o para 8 kHz.
- Depois, codifica o áudio em mu-law, fazendo cada amostra ocupar 1 byte.
- Em seguida, fatia o áudio em pequenos chunks e codifica cada chunk em base64.
- Por fim, envia cada chunk ao provedor pelo mesmo WebSocket.

A mensagem enviada de volta tem este formato:

```text
{ "event": "media", "call_id": "CA123", "payload": "//7+/v7+..." }
```

Como podemos ver, ela tem exatamente a mesma estrutura da mensagem que recebemos. Apenas a direção muda.

O provedor recebe esses chunks em ordem e os reproduz na chamada telefônica. A rede telefônica leva o som até o telefone do usuário, que ouve: "Claro, tenho um horário às 11h. Esse horário funciona para você?"

Então o usuário responde, e todo o ciclo se repete a cada turno até a ligação encerrar.

**Fique atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Lidando com interrupções em uma chamada telefônica

Quem liga nem sempre espera o agente terminar de falar. Muitas vezes, a pessoa começa a falar enquanto o agente ainda está respondendo. Isso é chamado de [**barge-in**](/blog/o-que-e-barge-in-agentes-de-voz).

Suponha que o agente esteja dizendo: "Claro, tenho um horário às 11h, e também tenho um horário às..." e o cliente interrompe: "11h está ótimo."

O agente precisa parar de falar imediatamente. Porém, nosso servidor já enviou vários chunks de áudio ao provedor. O provedor [armazena esses chunks em uma fila](https://outcomeschool.com/blog/tts-audio-buffering), chamada de buffer, e os reproduz na ordem em que chegaram. Mesmo que o servidor pare de mandar novos chunks, o usuário continuaria ouvindo os antigos que ficaram na fila.

Então, como [fazer o agente parar de falar instantaneamente](/blog/parar-fala-instantaneamente-agentes-voz)? A resposta é enviar uma mensagem de **clear** (limpeza). Muitos provedores de telefonia oferecem suporte a esse comando, embora o nome exato possa variar de um provedor para outro.

Nosso servidor [continua ouvindo quem liga mesmo enquanto o agente está falando](/blog/half-duplex-vs-full-duplex-agentes-voz). Quando o VAD identifica que o usuário realmente começou a falar — e que [não se trata apenas de um ruído curto](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz) —, nosso servidor executa três ações:

- Interrompe o LLM e o TTS para que parem de gerar o restante da resposta.
- Envia uma mensagem `clear` para o provedor, como `{ "event": "clear", "call_id": "CA123" }`, instruindo o provedor a descartar todo o áudio do agente que estava na fila aguardando reprodução.
- [Atualiza o histórico da conversa](/blog/truncamento-de-contexto-interrupcao-voz), para que o LLM saiba que o usuário ouviu apenas parte da resposta.

Com isso, o agente fica em silêncio na hora e escuta o que o cliente está dizendo.

## Como a chamada termina

Existem três maneiras comuns de uma ligação chegar ao fim.

**Quem liga desliga o telefone:** O provedor percebe que a chamada foi encerrada, envia um evento de parada (`stop`) para o nosso servidor e fecha o WebSocket. Nosso servidor encerra o pipeline e salva os dados da ligação, como a transcrição e a duração.

**O agente encerra a chamada:** Quando a tarefa é concluída, o agente diz algo como: "Sua consulta está agendada. Tenha um ótimo dia." Em seguida, nosso servidor instrui o provedor a encerrar a chamada. Em muitos agentes, o LLM recomenda uma ferramenta de "[encerrar chamada](/blog/encerramento-de-chamada-agentes-de-voz)", e nosso código a executa depois que a despedida termina de ser reproduzida.

**O agente transfere a chamada para um humano:** Às vezes, o cliente pede para falar com uma pessoa real, ou a solicitação é complexa demais para o agente. Nesse caso, o LLM recomenda uma ferramenta de "[transferir chamada](/blog/transferencia-chamada-com-contexto-voz)", e nosso código instrui o provedor a conectar o cliente a outro número de telefone, como a recepção da clínica. O provedor redireciona a ligação para esse número e nosso agente sai da chamada.

Agora ficou claro como um agente de voz em IA atende uma chamada telefônica, como a ligação percorre da rede telefônica até o servidor, como a voz chega em pequenos chunks de áudio, como o agente escuta, pensa e responde na chamada, como lida com interrupções e como a ligação se encerra.

## Perguntas Frequentes

### O que um provedor de telefonia faz para um agente de voz em IA?

Um provedor de telefonia conecta a rede telefônica tradicional à internet, permitindo que o nosso software faça e receba ligações telefônicas reais. Ele fornece um número de telefone, recebe a chamada da rede telefônica, pergunta ao nosso servidor o que fazer por meio de um webhook e, em seguida, transmite a voz de quem liga para o agente enquanto reproduz a voz do agente de volta na ligação.

### Qual é o tamanho de um chunk de áudio em uma chamada telefônica?

Um chunk de áudio em uma chamada telefônica geralmente carrega 20 milissegundos de som. O áudio telefônico é medido 8.000 vezes por segundo e cada valor é compactado em 1 byte usando mu-law, de modo que um chunk tem 160 amostras, equivalentes a 160 bytes. O provedor codifica esses bytes em texto base64 antes de enviá-los pelo WebSocket.

### Por que um agente de voz em IA converte o áudio telefônico para 16 kHz?

Um agente de voz em IA converte o áudio telefônico de 8 kHz para 16 kHz porque muitos modelos de Speech-to-Text esperam áudio em 16 kHz. Essa conversão é chamada de resampling. Ela não recupera os detalhes sonoros que foram perdidos no áudio telefônico de 8 kHz; apenas coloca o áudio no formato que o modelo espera receber.

### Uma chamada telefônica pode chegar a um agente de voz em IA sem webhook?

Sim. Em vez de usar um webhook, a chamada pode ser enviada via SIP (*Session Initiation Protocol*), que é o padrão para iniciar, gerenciar e encerrar chamadas de voz pela internet. Nessa configuração, o provedor encaminha a ligação para um servidor SIP do nosso lado, que transforma o áudio da chamada em um stream para o agente.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/phone-calls-in-voice-agents).
