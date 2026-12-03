---
title: "Protocolos SIP e RTP: como chamadas telefônicas chegam até um agente de voz em IA"
description: "SIP e RTP conectam chamadas telefônicas a agentes de voz em IA: o SIP inicia e encerra a ligação, enquanto o RTP transporta a voz em pequenos pacotes."
slug: protocolos-sip-e-rtp-agentes-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/sip-and-rtp.webp
imageCaption: "Como os protocolos SIP, SDP e RTP estabelecem e transportam chamadas de voz para agentes de IA"
comments: true
---

SIP e RTP são os dois protocolos que conectam uma chamada telefônica a um agente de voz. O SIP estabelece e encerra a ligação, enquanto o RTP transporta a voz propriamente dita, em pequenos pacotes, nas duas direções enquanto a chamada está acontecendo.

Neste artigo, vamos aprender como SIP e RTP levam uma ligação telefônica até um agente de voz. Também vamos ver como uma chamada comum chega à internet, como o SIP faz o agente tocar e negocia o formato de áudio, como o RTP empacota a voz em pequenos blocos, o que acontece dentro do agente quando esses pacotes chegam, como o agente responde em voz e como a ligação finalmente termina.

Vamos abordar os seguintes tópicos:

- A jornada de uma chamada telefônica até um agente de voz
- O que é SIP?
- Como funciona o estabelecimento de uma chamada SIP?
- O que é SDP?
- O que é RTP?
- O que existe dentro de um pacote RTP?
- O que o agente de voz faz com os pacotes RTP
- Como o agente de voz responde falando
- Como a chamada termina
- SIP vs RTP

## A jornada de uma chamada telefônica até um agente de voz

Imagine que um cliente pega um celular comum e disca o número de suporte de uma empresa. Do outro lado, não há nenhum atendente humano. Existe um [agente de voz](/blog/system-design-agente-de-voz-tempo-real), um sistema que ouve quem liga, compreende o que foi dito e responde com voz.

O agente de voz roda em um servidor na internet. O cliente, porém, está na rede telefônica tradicional, a mesma que transporta ligações há décadas. Essa rede se chama **PSTN** (*Public Switched Telephone Network*).

Portanto, a primeira pergunta é: como uma ligação da rede telefônica chega a um servidor na internet?

A resposta é um **provedor de tronco SIP** (*SIP trunk provider*). Trata-se de uma empresa que fornece números telefônicos e conecta a rede telefônica à internet. Quando chega uma chamada em um de seus números, ela converte a ligação em tráfego de internet e a encaminha ao nosso servidor.

Temos um artigo detalhado sobre [como um agente de voz em IA atende uma chamada telefônica](/blog/chamadas-telefonicas-agentes-de-voz) que aborda todo o fluxo de ponta a ponta.

A partir desse ponto, dois protocolos fazem o trabalho principal:

- **SIP** estabelece a chamada e, mais tarde, a encerra.
- **RTP** transporta a voz enquanto a chamada está em andamento.

Em muitas arquiteturas, o agente de voz não lida diretamente com SIP e RTP. Um servidor de mídia fica na frente dele, gerencia ambos os protocolos e entrega o áudio puro para o agente de voz. Para simplificar o entendimento, vamos tratá-los como um único servidor de agente de voz neste artigo.

A jornada completa se parece com isto:

```text
+------------------------------+
| Telefone de quem liga        |
+------------------------------+
               ↓
+------------------------------+
| Rede telefônica (PSTN)       |
+------------------------------+
               ↓
+------------------------------+
| Provedor de tronco SIP       |
+------------------------------+
               ↓
  SIP: estabelece a chamada
  RTP: transporta a voz
               ↓
+------------------------------+
| Servidor do agente de voz    |
+------------------------------+
```

Agora, vamos entender cada um desses dois protocolos em detalhes.

## O que é SIP?

**SIP (*Session Initiation Protocol*) é um protocolo usado para iniciar, gerenciar e encerrar uma chamada entre duas partes pela internet.**

Pense em quando ligamos para um amigo. Primeiro, o telefone dele toca. Depois, ele atende. Em seguida, conversamos. Por fim, um dos dois desliga.

O SIP cuida de todas essas etapas, exceto a conversa em si. Ele faz o outro lado tocar, descobre quando o outro lado atendeu e gerencia o encerramento da ligação. A conversa propriamente dita é responsabilidade do RTP.

O SIP não transporta nenhum áudio de voz. Ele carrega apenas mensagens de controle sobre a chamada.

As mensagens SIP são em texto puro, muito parecidas com as mensagens que um navegador web envia para um site. Uma mensagem SIP tem uma primeira linha indicando o que deseja, seguida por algumas linhas de cabeçalho e, às vezes, um corpo.

As principais mensagens SIP que precisamos conhecer são:

- `INVITE`: "Quero iniciar uma chamada com você."
- `100 Trying`: "Recebi sua solicitação e estou processando."
- `180 Ringing`: "O telefone está tocando."
- `200 OK`: "Sim, a chamada foi aceita."
- `ACK`: "Recebi seu OK, a chamada agora está estabelecida."
- `BYE`: "Quero encerrar a chamada."

As primeiras linhas de uma mensagem `INVITE` simplificada ficam assim:

```text
INVITE sip:+15550100@agent.example.com SIP/2.0
From: <sip:+15550199@provider.example.com>
To: <sip:+15550100@agent.example.com>
Call-ID: a84b4c76e66710
```

Aqui, a primeira linha diz "inicie uma chamada com este número". A linha `From` indica quem está ligando, a linha `To` mostra o número discado e `Call-ID` é um identificador único que amarra todas as mensagens dessa chamada específica.

Agora, vamos ver como essas mensagens trabalham juntas para estabelecer uma ligação.

## Como funciona o estabelecimento de uma chamada SIP?

Suponha que o provedor de tronco SIP recebe a ligação do cliente e quer repassá-la ao nosso servidor de agente de voz.

**Passo 1:** O provedor de tronco SIP envia um `INVITE` para o servidor do agente de voz. Essa mensagem informa quem está ligando, qual número foi discado e quais formatos de áudio o provedor consegue usar.

**Passo 2:** O servidor do agente responde com `100 Trying`, para que o provedor saiba que a mensagem chegou e não a reenvie.

**Passo 3:** O servidor do agente responde com `180 Ringing`. Quem está ligando passa a ouvir o som de chamada tocando.

**Passo 4:** O servidor do agente responde com `200 OK`. Isso significa que a ligação foi atendida. Essa mensagem também informa qual formato de áudio o servidor escolheu e em qual endereço deseja receber o áudio.

**Passo 5:** O provedor de tronco SIP envia um `ACK`. Agora a chamada está totalmente estabelecida.

O fluxo fica da seguinte maneira:

```text
Provedor de tronco SIP        Servidor do agente de voz
        |                                |
        |----------- INVITE ------------>|
        |<--------- 100 Trying ----------|
        |<--------- 180 Ringing ---------|
        |<----------- 200 OK ------------|
        |------------- ACK ------------->|
        |                                |
        |<========= RTP (voz) ==========>|
        |                                |
```

Aqui, notamos que assim que o `ACK` é enviado, o SIP não tem mais trabalho por enquanto, e a voz começa a fluir na forma de pacotes RTP.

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

Porém, ainda resta uma dúvida. Quando o provedor envia o `INVITE`, como ele avisa ao servidor quais formatos de áudio aceita e para onde enviar a voz? A resposta é SDP.

## O que é SDP?

**SDP (*Session Description Protocol*) é uma breve descrição textual da chamada que informa ao outro lado para onde enviar o áudio e em qual formato.**

O SDP viaja dentro do corpo das mensagens SIP. Tanto o `INVITE` quanto o `200 OK` carregam um bloco SDP.

Um SDP simplificado dentro do `INVITE` tem esta aparência:

```text
c=IN IP4 203.0.113.10
m=audio 40000 RTP/AVP 0 8
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
```

Antes de lê-lo, precisamos conhecer uma palavra: **codec**. Um codec é o método utilizado para transformar som em bytes e bytes de volta em som.

Nesse bloco, temos o seguinte:

- `c=IN IP4 203.0.113.10` é o endereço de internet no qual o provedor deseja receber o áudio.
- `m=audio 40000 RTP/AVP 0 8` informa que se trata de um stream de áudio sobre RTP, recebido na porta `40000`, e que o provedor suporta os formatos `0` e `8`.
- `a=rtpmap:0 PCMU/8000` especifica que o formato `0` é **PCMU**, o codec G.711 μ-law, a [8.000 amostras por segundo](https://outcomeschool.com/blog/sample-rates-for-voice-agents).
- `a=rtpmap:8 PCMA/8000` especifica que o formato `8` é **PCMA**, o codec G.711 A-law, também a 8.000 amostras por segundo.

O G.711 é o codec clássico da rede telefônica. Ele é muito simples e tem suporte praticamente universal.

O servidor do agente de voz lê essa lista e escolhe um formato. Em seguida, coloca seu próprio SDP dentro do `200 OK`, contendo seu próprio endereço IP, sua própria porta e o formato selecionado.

Isso é chamado de **modelo oferta/resposta** (*offer/answer model*). O `INVITE` faz uma oferta, e o `200 OK` devolve a resposta.

Agora os dois lados sabem exatamente para onde enviar o áudio e em qual formato transmiti-lo.

Chegou a hora de entender a parte que carrega a voz de verdade.

## O que é RTP?

**RTP (*Real-time Transport Protocol*) é um protocolo que transporta áudio e vídeo pela internet em pequenos pacotes, carregando as informações necessárias para reproduzi-los na ordem certa e no momento exato.**

A voz é fatiada em pequenos pedaços, e cada pedaço vai em seu próprio pacote. Em chamadas telefônicas, o tamanho mais comum é de [20 milissegundos de áudio por pacote](https://outcomeschool.com/blog/audio-frames-and-chunk-sizes).

Assim, um segundo de fala vira 50 pacotes, porque 1.000 milissegundos divididos por 20 milissegundos resultam em 50.

Pacotes RTP costumam ser enviados sobre **UDP**, uma forma rápida de enviar dados na internet que não fica esperando reenvio de pacotes perdidos.

A pergunta natural é: por que não usar um protocolo que reenvie dados perdidos?

A resposta é o tempo. Em uma conversa ao vivo, um trecho de voz que chega atrasado não serve mais para nada. Se um pacote se perder, esperar que ele seja reenviado congelaria a chamada. É muito melhor pular uma lacuna de 20 milissegundos e manter a conversa fluindo.

Temos um artigo detalhado sobre [as diferenças entre WebRTC e WebSocket em agentes de voz](/blog/webrtc-vs-websocket-agentes-de-voz) que explica em profundidade como UDP e TCP se comportam na transmissão de voz ao vivo.

## O que existe dentro de um pacote RTP?

Todo pacote RTP possui um cabeçalho, geralmente de 12 bytes, seguido pelos bytes do áudio em si.

Os campos mais importantes desse cabeçalho são:

- **Payload type (tipo de carga):** o número do formato de áudio, o mesmo acordado no SDP. Por exemplo, `0` significa PCMU.
- **Sequence number (número de sequência):** começa em um valor aleatório e aumenta de 1 em 1 a cada pacote. O receptor usa esse número para recolocar pacotes na ordem correta e identificar pacotes ausentes.
- **Timestamp (carimbo de tempo):** indica a qual instante do áudio aquele pacote pertence. O receptor o utiliza para reproduzir o som no tempo exato.
- **SSRC:** um número aleatório que identifica a fonte do áudio, permitindo ao receptor distinguir um stream de áudio de outro.

Vamos fazer a conta para uma chamada G.711 com pacotes de 20 milissegundos.

O G.711 usa 8.000 amostras por segundo, e cada amostra ocupa 1 byte.

Portanto, 20 milissegundos de áudio correspondem a:

**8.000 amostras por segundo × 0,020 segundo = 160 amostras = 160 bytes**

O timestamp sobe de 160 em 160 a cada pacote, porque cada pacote transporta 160 amostras. Em uma ligação real ele começa de um número aleatório, mas apenas para facilitar a visualização, vamos começar em 0. Os pacotes ficam assim:

| Pacote | Número de sequência | Timestamp | Bytes de áudio |
| --- | --- | --- | --- |
| 1 | 1000 | 0 | 160 |
| 2 | 1001 | 160 | 160 |
| 3 | 1002 | 320 | 160 |
| 4 | 1003 | 480 | 160 |

Suponha que o pacote 3 se perca no caminho. O receptor recebe 1000, 1001 e depois 1003. Ele percebe imediatamente que o 1002 está faltando e consegue preencher essa lacuna de 20 milissegundos com uma estimativa suave do som ausente em vez de produzir um estalo. Essa técnica se chama **[packet loss concealment](https://outcomeschool.com/blog/packet-loss-concealment)** (ocultação de perda de pacotes).

Da mesma forma, se o pacote 4 chegar antes do pacote 3, o receptor usa os números de sequência para colocá-los de volta na ordem correta. Essa breve espera e reordenação é realizada por um [jitter buffer](https://outcomeschool.com/blog/jitter-buffer) no lado receptor.

## O que o agente de voz faz com os pacotes RTP

Agora a voz chega ao servidor do agente de voz como um fluxo contínuo de pacotes RTP. Vamos ver o que acontece em seguida.

**Passo 1:** O servidor lê cada pacote RTP, verifica o número de sequência e coloca os pacotes em ordem usando um jitter buffer.

**Passo 2:** O servidor remove o cabeçalho RTP e extrai os 160 bytes de áudio G.711.

**Passo 3:** O servidor decodifica os bytes G.711 em amostras de áudio puras.

**Passo 4:** O servidor converte o áudio de 8.000 amostras por segundo para a taxa esperada pelo modelo de Speech-to-Text, que costuma ser de 16.000 amostras por segundo.

**Passo 5:** O servidor envia o áudio ao modelo de Speech-to-Text, que transforma a voz em texto aos poucos enquanto a pessoa ainda está falando.

**Passo 6:** O texto segue para o [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model), que decide o que responder.

O fluxo funciona assim:

```text
+--------------------------------------+
| Pacotes RTP (G.711, 8 kHz)           |
+--------------------------------------+
                   ↓
+--------------------------------------+
| Jitter buffer (reordenação)          |
+--------------------------------------+
                   ↓
+--------------------------------------+
| Decodificar G.711 para amostras      |
+--------------------------------------+
                   ↓
+--------------------------------------+
| Resample de 8 kHz para 16 kHz        |
+--------------------------------------+
                   ↓
+--------------------------------------+
| Speech-to-Text                       |
+--------------------------------------+
                   ↓
+--------------------------------------+
| LLM                                  |
+--------------------------------------+
```

**Nota:** Fazer resampling de 8 kHz para 16 kHz não traz de volta os [detalhes sonoros que a rede telefônica já eliminou](https://outcomeschool.com/blog/phone-audio-and-speech-recognition). Isso apenas altera o formato para que o modelo de Speech-to-Text consiga aceitar o áudio.

Para dominar System Design em IA e ML e aprender como projetar um Agente de Voz em IA em Tempo Real, do pipeline de áudio ao LLM, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como o agente de voz responde falando

Agora o agente de voz precisa devolver sua resposta ao cliente em formato de voz.

O RTP opera nas duas direções simultaneamente. O provedor envia a voz de quem liga para o servidor, e o servidor envia a voz do agente para o provedor. Cada lado transmite para o endereço IP e a porta que o outro informou no seu SDP.

**Passo 1:** O LLM gera o texto da resposta.

**Passo 2:** Um modelo de Text-to-Speech transforma o texto em áudio. Geralmente, ele produz áudio em uma taxa mais alta, como 24.000 amostras por segundo.

**Passo 3:** O servidor reduz a taxa do áudio para 8.000 amostras por segundo.

**Passo 4:** O servidor codifica o áudio em G.711, o formato acordado via SDP.

**Passo 5:** O servidor fatia o áudio em pedaços de 160 bytes, adiciona um cabeçalho RTP a cada pedaço — com o próximo número de sequência e um timestamp incrementado em 160 — e envia um pacote a cada 20 milissegundos.

Se o servidor disparasse todos os pacotes de uma só vez, o lado receptor receberia uma rajada enorme de áudio que seu jitter buffer não conseguiria comportar, e partes da resposta poderiam ser descartadas. Por isso, o servidor envia os pacotes exatamente no ritmo em que o áudio deve ser reproduzido.

Agora imagine que o cliente [interrompe o agente](/blog/o-que-e-barge-in-agentes-de-voz) no meio de uma resposta. O agente detecta a voz do cliente nos pacotes RTP de entrada, [interrompe imediatamente o envio](/blog/parar-fala-instantaneamente-agentes-voz) dos seus próprios pacotes RTP de saída e descarta o restante do áudio da resposta. O cliente ouve o agente parar de falar na hora.

**Fique atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Como a chamada termina

Por fim, a ligação precisa ser encerrada. Essa tarefa volta a ser do SIP.

Suponha que quem ligou desligue o telefone. O provedor de tronco SIP envia uma mensagem `BYE` para o servidor do agente de voz. O servidor responde com `200 OK`. Ambos os lados param de transmitir pacotes RTP e a chamada termina.

Da mesma forma, quando o agente conclui o atendimento, ele pode [encerrar a ligação por conta própria](/blog/encerramento-de-chamada-agentes-de-voz) enviando o `BYE`, e o provedor responde com `200 OK`.

O ciclo de vida completo da chamada fica assim:

```text
Provedor de tronco SIP        Servidor do agente de voz
        |                                |
        |----------- INVITE ------------>|
        |<----------- 200 OK ------------|
        |------------- ACK ------------->|
        |                                |
        |<========= RTP (voz) ==========>|
        |                                |
        |------------ BYE -------------->|
        |<----------- 200 OK ------------|
        |                                |
```

Aqui, podemos observar que em uma chamada simples o SIP atua apenas no início e no fim, enquanto o RTP preenche todo o meio da ligação.

O SIP também pode voltar a atuar durante a chamada. Por exemplo, quando o agente precisa [transferir o cliente para um atendente humano](/blog/transferencia-chamada-com-contexto-voz), ele utiliza mensagens SIP para mover a ligação até o telefone do humano.

## SIP vs RTP

A tabela abaixo resume as diferenças entre SIP e RTP para facilitar a comparação.

| Aspecto | SIP | RTP |
| --- | --- | --- |
| Função | Estabelece, gerencia e encerra a chamada | Transporta a voz durante a chamada |
| O que transporta | Mensagens de texto sobre a chamada | Pequenos pacotes de áudio |
| Quando é usado | Principalmente no início e no fim | Durante toda a conversa |
| Exemplo | `INVITE`, `200 OK`, `ACK`, `BYE` | Pacotes com número de sequência e áudio |
| Geralmente roda sobre | UDP, TCP ou TLS | UDP |

Com isso, compreendemos como SIP e RTP conduzem uma chamada telefônica até um agente de voz, desde o momento em que o telefone toca até o instante em que a ligação se encerra.

## Perguntas Frequentes

### Por que o RTP é enviado sobre UDP?

O RTP costuma ser enviado sobre UDP porque o UDP é rápido e não espera o reenvio de dados perdidos. Em uma conversa ao vivo, um trecho de voz que chega atrasado é inútil, e esperar por um pacote perdido congelaria a ligação. É melhor pular uma lacuna de 20 milissegundos e manter a conversa fluindo.

### Quantos pacotes RTP uma chamada telefônica envia por segundo?

Uma chamada telefônica normalmente envia 50 pacotes RTP por segundo em cada direção. Cada pacote carrega 20 milissegundos de áudio, e 1.000 milissegundos divididos por 20 milissegundos equivalem a 50. Com G.711 a 8.000 amostras por segundo e 1 byte por amostra, cada pacote carrega 160 bytes de áudio atrás de um cabeçalho geralmente de 12 bytes.

### O que acontece quando um pacote RTP se perde?

O receptor percebe a lacuna pelos números de sequência. Por exemplo, se ele recebe 1000, 1001 e depois 1003, sabe que o 1002 está faltando. Ele não aguarda a chegada desse pacote; em vez disso, preenche a lacuna de 20 milissegundos com uma estimativa suave do som ausente para evitar um estalo, técnica conhecida como *packet loss concealment*.

### O que é um provedor de tronco SIP (SIP trunk provider)?

Um provedor de tronco SIP é uma empresa que fornece números de telefone e conecta a rede telefônica tradicional (PSTN) à internet. Quando chega uma ligação para um desses números, ele converte a chamada em tráfego de internet e a encaminha ao servidor do agente de voz, usando SIP para estabelecer a ligação e RTP para transportar a voz.

### Fazer resampling do áudio telefônico para 16 kHz melhora sua qualidade?

Não. Fazer resampling do áudio telefônico de 8 kHz para 16 kHz não devolve os detalhes sonoros que a rede telefônica já descartou. Isso apenas converte o formato para que um modelo de Speech-to-Text que espera 16.000 amostras por segundo consiga processar o áudio.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/sip-and-rtp).
