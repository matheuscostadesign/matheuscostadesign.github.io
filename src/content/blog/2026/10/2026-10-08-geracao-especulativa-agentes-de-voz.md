---
title: "Geração Especulativa em Agentes de Voz: preparando respostas antes de o usuário terminar"
description: "Veja como a geração especulativa prepara respostas de agentes de voz antes do usuário terminar a frase e reduz a latência percebida."
slug: geracao-especulativa-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/speculative-generation-in-voice-agents.webp
imageCaption: "Fluxo de geração especulativa em agentes de voz sobrepondo o tempo do LLM ao período de espera de silêncio"
comments: true
---

A geração especulativa com LLM (*Speculative LLM generation*) é uma técnica em que um agente de voz começa a preparar sua resposta enquanto o usuário ainda está terminando a frase, mantém essa resposta oculta e a reproduz apenas se as palavras finais do usuário coincidirem com o texto no qual a resposta se baseou.

Neste artigo, vamos aprender como a geração especulativa com LLM começa a responder antes de o usuário terminar. Também veremos para onde vai o tempo de espera em um agente de voz comum, como o agente faz uma aposta antecipada com base nas palavras coletadas até o momento, o que acontece quando a aposta está certa ou errada, como ele pode preparar a voz antecipadamente também, qual é o custo disso e quando vale a pena usar essa abordagem.

Vamos abordar os seguintes tópicos:

- A forma normal como um agente de voz responde
- Para onde vai o tempo de espera
- O que é geração especulativa com LLM?
- Como a geração especulativa com LLM funciona passo a passo
- O que acontece quando a aposta está certa
- O que acontece quando a aposta está errada
- Como o agente sabe que as palavras mudaram?
- Preparando a voz antecipadamente também
- O custo da geração especulativa com LLM
- Quando usar e quando não usar

## A forma normal como um agente de voz responde

Antes de mergulhar na geração especulativa com LLM, precisamos entender como um agente de voz comum responde.

Um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) é um sistema com o qual podemos conversar usando nossa voz, e ele nos responde também com voz. Muitos agentes de voz funcionam como uma [cadeia de três partes](/blog/arquitetura-cascata-vs-speech-to-speech):

- **Speech-to-Text (STT):** Ouve a voz do usuário e a transforma em texto.
- **LLM (Large Language Model):** Lê esse texto e escreve uma resposta.
- **Text-to-Speech (TTS):** Transforma o texto da resposta novamente em voz.

Existe mais um componente trabalhando ao lado do STT. Ele decide quando o usuário terminou de falar. Chamamos isso de **[detecção de fim de turno](/blog/turn-taking-em-agentes-de-voz)** (*end-of-turn detection*). Esse componente observa sinais como o [silêncio e as palavras ditas até o momento](/blog/deteccao-de-turno-silencio-vs-modelo), e então sinaliza: "Ok, o usuário terminou. Agora é a nossa vez."

Portanto, o fluxo normal funciona assim:

```text
Usuário fala
     ↓
STT transforma voz em texto
     ↓
Detecção de fim de turno espera e diz "usuário terminou"
     ↓
LLM começa a escrever a resposta
     ↓
TTS transforma a resposta em voz
     ↓
Usuário ouve a resposta
```

Aqui, podemos notar que o LLM não começa enquanto a detecção de fim de turno não avisar que "o usuário terminou". Tudo fica esperando em fila.

## Para onde vai o tempo de espera

Suponha que o usuário diga: "Como está o clima em Déli hoje?"

O agente não pode responder no exato instante em que o usuário para de falar. Primeiro, ele precisa [ter certeza de que o usuário realmente terminou](/blog/endpointing-em-agentes-de-voz). É possível que o usuário esteja apenas tomando fôlego para continuar com "...e amanhã?" Por isso, a detecção de fim de turno espera por um breve período de silêncio antes de confirmar que "o usuário terminou".

Depois disso, o LLM precisa de algum tempo para produzir os [primeiros tokens](/blog/token-streaming-em-llms) da resposta. Um [token](/blog/tokenizacao-em-llms) é um pequeno pedaço de texto, como uma palavra ou parte de uma palavra. Em seguida, o TTS precisa de algum tempo para gerar o primeiro trecho de áudio.

Assim, o usuário espera por todas essas etapas, uma atrás da outra:

- A espera de silêncio da detecção de fim de turno
- O tempo que o LLM leva para produzir seus primeiros tokens
- O tempo que o TTS leva para produzir o primeiro áudio

Em uma conversa real entre duas pessoas, o intervalo entre uma pessoa parar e a outra começar costuma ficar bem abaixo de um segundo. Quando um agente de voz soma todas essas esperas, esse [intervalo](/blog/latencia-voice-to-voice-como-medir) fica longo, e a conversa parece lenta e robótica. Temos um artigo detalhado sobre [como construir um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica como cada uma dessas esperas se acumula.

A espera de silêncio e o processamento do LLM acontecem um depois do outro. Agora, a pergunta é: conseguimos fazer com que aconteçam ao mesmo tempo?

A resposta é sim. É aqui que a geração especulativa com LLM entra em cena.

## O que é geração especulativa com LLM?

**Geração especulativa com LLM significa que o agente envia as palavras do usuário para o LLM antes de ter certeza de que o usuário terminou de falar, mantendo a resposta pronta, mas ainda sem reproduzi-la.**

A palavra **especulativa** significa "baseada em uma aposta". O agente aposta que as palavras recebidas até agora já são as palavras finais do usuário. Ele inicia o trabalho com base nessa aposta. Mais tarde, quando a detecção de fim de turno confirma que o turno acabou, o agente verifica se sua aposta estava correta.

- Se a aposta estava correta, a resposta já está pronta e o agente a reproduz imediatamente.
- Se a aposta estava errada, o agente descarta a resposta antecipada e recomeça com as palavras corretas.

Imagine que frequentamos a mesma casa de chá todos os dias. Assim que entramos e dizemos "Uma xícara de...", o dono da loja já começa a preparar o chá, pois é o que pedimos na maioria das vezes. Se completarmos com "...chá", a bebida sai muito rápido. Se completarmos com "...café", ele deixa aquele chá de lado e prepara o café. Ele desperdiça uma xícara de chá, mas na maior parte dos dias recebemos nosso chá muito mais rápido.

É exatamente isso que a geração especulativa com LLM faz com a resposta. Parte do trabalho é descartada, mas na maioria das vezes o usuário recebe a resposta com muito mais rapidez.

**Observação:** O termo "[speculative decoding](/blog/speculative-decoding-em-llms)" (decodificação especulativa) refere-se a uma ideia diferente. O speculative decoding faz o próprio LLM gerar tokens mais rápido usando um modelo menor e mais veloz para prever alguns tokens adiante. Aqui, estamos falando de acionar o LLM mais cedo dentro de um agente de voz, antes de confirmar o fim do turno do usuário. Alguns frameworks de agentes de voz chamam essa técnica de **geração preemptiva** (*preemptive generation*).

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School foi desenhado para levar você até lá.

## Como a geração especulativa com LLM funciona passo a passo

A melhor maneira de entender isso é acompanhando um exemplo.

Suponha que o usuário diga: "Reserve uma mesa para dois às 20h."

O STT não espera pela frase inteira. Ele continua enviando texto enquanto o usuário ainda está falando. Chamamos esses trechos iniciais de **transcrições intermediárias** (*interim transcripts* ou *partial transcripts*). Quando o STT tem confiança sobre um trecho da fala, ele envia uma **transcrição final** (*final transcript*) para aquele segmento.

**Passo 1:** O usuário está falando. O STT envia textos intermediários como "Reserve uma", depois "Reserve uma mesa", depois "Reserve uma mesa para dois".

**Passo 2:** O usuário diz "...às 20h" e para. O STT envia a transcrição final "Reserve uma mesa para dois às 20h."

**Passo 3:** O agente não espera pela detecção de fim de turno. Ele envia "Reserve uma mesa para dois às 20h." imediatamente para o LLM. Essa é a requisição especulativa.

**Passo 4:** O LLM começa a escrever a resposta: "Claro, deixe-me verificar se há uma mesa para dois disponível às 20h." O agente armazena essa resposta em uma área temporária. Chamamos essa área de **buffer**. Nada é reproduzido para o usuário ainda.

**Passo 5:** Ao mesmo tempo, a detecção de fim de turno continua aguardando o período de silêncio.

**Passo 6:** A espera de silêncio termina e a detecção de fim de turno confirma que "o usuário terminou". Nesse momento, a primeira parte da resposta já está no buffer.

**Passo 7:** O agente compara as palavras usadas na requisição especulativa com as palavras finais do turno. Elas são idênticas. Então, o agente reproduz a resposta do buffer imediatamente.

Podemos visualizar as duas linhas do tempo lado a lado abaixo:

```text
Agente normal:

Usuário para de falar
     ↓
Espera de silêncio
     ↓
Fim de turno confirmado
     ↓
LLM inicia
     ↓
Primeiros tokens do LLM prontos
     ↓
TTS gera o primeiro áudio
     ↓
Resposta começa a tocar

Agente especulativo:

Usuário para de falar
     ↓
Processamento do LLM e espera de silêncio rodam ao mesmo tempo
     ↓
Fim de turno confirmado, primeiros tokens do LLM já estão no buffer
     ↓
TTS gera o primeiro áudio
     ↓
Resposta começa a tocar
```

Aqui podemos ver que, no agente especulativo, o processamento do LLM e a espera de silêncio se sobrepõem. O tempo de que o LLM precisa fica escondido dentro do tempo que o agente já teria de esperar de qualquer forma.

É assim que a geração especulativa com LLM começa a responder antes de o usuário terminar.

## O que acontece quando a aposta está certa

Quando a aposta está certa, as palavras finais coincidem com as palavras enviadas ao LLM, portanto a resposta no buffer é exatamente a resposta que o agente teria gerado de qualquer modo.

Isso significa que o usuário recebe a mesma resposta, só que mais rápido.

A economia pode chegar a todo o tempo que o LLM leva para produzir seus primeiros tokens, porque esse trabalho agora roda dentro da espera de silêncio. Em muitos agentes de voz, essa é uma das maiores esperas de toda a cadeia. Escondê-la faz o agente parecer muito mais natural.

Vamos usar alguns números apenas para ilustrar. Suponha que a espera de silêncio seja de 500 milissegundos e o LLM precise de 400 milissegundos para gerar seus primeiros tokens.

- **Agente normal:** 500 + 400 = 900 milissegundos antes que o TTS possa sequer começar.
- **Agente especulativo:** Os 400 milissegundos de trabalho do LLM rodam dentro dos 500 milissegundos de espera de silêncio. Assim, o TTS pode começar já aos 500 milissegundos.

Aqui vemos que o agente economiza 400 milissegundos em cada turno em que a aposta acerta. Se o LLM precisar de mais tempo do que a espera de silêncio, a economia será igual à duração da espera de silêncio, já que apenas essa parcela pode ser sobreposta.

Agora, voltemos ao assunto principal.

## O que acontece quando a aposta está errada

Agora, vamos ver o caso contrário.

Suponha que o usuário diga "Reserve uma mesa para dois..." e faça uma [pausa para pensar](/blog/pausas-longas-em-agentes-de-voz). O STT envia uma transcrição final para essas palavras, e o agente trata essa pausa como um possível final de turno. Ele envia "Reserve uma mesa para dois" para o LLM. O LLM começa a escrever: "Claro, para qual horário?"

Mas o usuário continua: "...às 20h, perto da janela."

Agora as palavras mudaram. A resposta antecipada "Claro, para qual horário?" está errada diante das novas palavras. Se o agente a reproduzir, o usuário ficará confuso, pois já informou o horário.

Portanto, assim que as novas palavras chegam do STT, o agente executa os seguintes passos:

- Cancela a requisição em andamento no LLM, para que ele pare de gerar mais tokens.
- Descarta tudo o que está no buffer.
- Quando o STT envia a transcrição final da frase completa "Reserve uma mesa para dois às 20h, perto da janela.", o agente envia esse texto ao LLM como uma nova requisição especulativa.

**O usuário nunca ouve a resposta errada.** A resposta antecipada ficou apenas no buffer. Ela nunca foi reproduzida.

Nesse cenário, a primeira requisição é desperdiçada, mas a nova requisição ainda começa antes da confirmação do fim de turno. Logo, o agente não perde nada em precisão. A única perda é o trabalho desperdiçado pelo LLM na primeira requisição.

## Como o agente sabe que as palavras mudaram?

O agente guarda uma cópia exata das palavras que enviou na requisição especulativa. Quando a detecção de fim de turno confirma que "o usuário terminou", o agente compara essa cópia com as palavras finais do turno.

- Se ambas forem iguais, o agente usa a resposta armazenada no buffer.
- Se forem diferentes, o agente descarta a resposta do buffer e faz uma nova requisição.

Alguns agentes também verificam outros dados enviados junto com a requisição, e não apenas as palavras. Por exemplo, o histórico da conversa e a lista de [ferramentas (*tools*) que o LLM pode recomendar](/blog/function-calling-em-llms-como-funciona). Uma ferramenta é uma função que o código do nosso agente pode executar, como consultar um sistema de reservas. Se qualquer um desses elementos tiver mudado nesse meio-tempo, a resposta antecipada deixa de ser válida e também precisa ser descartada.

**Observação:** O agente nunca deve reproduzir uma resposta especulativa antes de o fim do turno ser confirmado. Toda a técnica só é segura porque a resposta antecipada permanece oculta até que a verificação passe.

Para aprender sobre uso de ferramentas em agentes, arquitetura de agentes e como projetar um Agente de Voz em IA em Tempo Real de ponta a ponta, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Preparando a voz antecipadamente também

Agora, vamos entender como iniciar a geração de voz mais cedo.

Podemos aplicar a mesma ideia ao TTS. Assim que o LLM produzir a primeira frase da resposta especulativa, o agente pode [enviar essa frase ao TTS](/blog/sentence-chunking-para-tts) e guardar o áudio gerado no buffer também.

Então, quando o fim de turno for confirmado e as palavras coincidirem, o agente nem precisará esperar pelo TTS. O [primeiro áudio](/blog/time-to-first-audio-agentes-voz) já estará pronto e começará a tocar imediatamente.

Se as palavras não coincidirem, o agente descarta tanto o texto quanto o áudio armazenados no buffer.

**Vantagem:** A resposta pode começar a tocar quase no exato instante em que o turno é confirmado.

**Desvantagem:** Se a aposta estiver errada, o agente desperdiça tanto o trabalho do LLM quanto o do TTS.

É por isso que muitas arquiteturas executam apenas o LLM antecipadamente por padrão, e só adiantam o TTS quando o ganho extra de velocidade compensa o desperdício adicional.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## O custo da geração especulativa com LLM

A geração especulativa com LLM tem um custo. Cada aposta errada representa uma requisição pela qual pagamos, mas que nunca usamos.

Suponha que o usuário faça três pausas no meio de uma frase longa. O agente pode acabar enviando quatro requisições especulativas para um único turno — uma para cada pausa e uma para o final real — e somente a última será aproveitada. Se o provedor de LLM cobrar por token, esses tokens descartados continuam custando dinheiro. O mesmo vale para o TTS.

O outro custo é a carga (*load*). Mais requisições significam mais trabalho para os servidores de LLM. Se muitos usuários estiverem falando simultaneamente, essa carga extra pode deixar as respostas mais lentas para todos.

Por isso, o agente precisa equilibrar dois fatores:

- Começar cedo, para que a resposta seja rápida.
- Não disparar com frequência excessiva, para manter o desperdício baixo.

Uma prática comum para controlar o desperdício é iniciar a requisição especulativa apenas quando chega uma transcrição final do STT, e não a cada transcrição intermediária. Transcrições intermediárias mudam com muita frequência enquanto o usuário fala, de modo que disparar uma requisição a cada atualização geraria muito trabalho descartado.

## Quando usar e quando não usar

A geração especulativa com LLM funciona bem quando:

- Os usuários falam em frases curtas e diretas, como reservas, pedidos e perguntas simples.
- Respostas rápidas são essenciais, como em ligações de atendimento ao cliente.
- O custo extra de algumas requisições desperdiçadas é aceitável.

Ela funciona pior quando:

- Os usuários falam frases longas com muitas pausas, como contar uma história ou ditar uma mensagem, porque as apostas erram repetidamente e quase todo o trabalho acaba descartado.
- A requisição ao LLM é muito cara e cada chamada desperdiçada pesa no orçamento.

Mais um ponto fundamental a observar: uma requisição especulativa deve apenas preparar uma resposta. Ela nunca deve executar uma ação no mundo real, porque a aposta ainda pode se provar errada.

Imagine que a resposta especulativa inclua uma chamada de ferramenta (*tool call*) para registrar um pedido. O LLM apenas recomenda a chamada da ferramenta, e o código do nosso agente é quem a executa. Portanto, o agente deve segurar essa chamada de ferramenta e executá-la somente depois que o fim do turno for confirmado, jamais durante a etapa especulativa.

Temos um artigo detalhado sobre [como um agente de voz oculta o atraso de uma chamada lenta de ferramenta](/blog/chamadas-lentas-ferramentas-agentes-voz) que explica quais ferramentas são seguras para iniciar antecipadamente.

Agora compreendemos como a geração especulativa com LLM começa a responder antes de o usuário terminar, como ela esconde o tempo do LLM dentro da espera de silêncio, o que acontece quando a aposta acerta ou erra e quando vale a pena aplicá-la.

## Perguntas Frequentes

### Qual é a diferença entre geração especulativa com LLM e speculative decoding?

As duas técnicas resolvem problemas diferentes. O speculative decoding acelera a geração de tokens dentro do próprio LLM, permitindo que um modelo menor e mais rápido adivinhe alguns tokens adiante. Já a geração especulativa com LLM inicia o LLM mais cedo dentro de um agente de voz, antes da confirmação do fim de turno do usuário, para que o processamento do LLM se sobreponha à espera de silêncio.

### Quanto tempo a geração especulativa com LLM consegue economizar?

Ela pode economizar até todo o tempo de que o LLM precisa para gerar seus primeiros tokens, porque esse trabalho ocorre durante a espera de silêncio. Se o LLM demorar mais do que a espera de silêncio, a economia equivale à duração da espera de silêncio, já que apenas essa parte consegue se sobrepor. Por exemplo, com uma espera de silêncio de 500 milissegundos e 400 milissegundos de processamento do LLM, o agente economiza 400 milissegundos.

### O agente deve iniciar uma requisição especulativa a cada transcrição intermediária?

Não. Uma prática comum para manter o desperdício baixo é disparar a requisição especulativa apenas em uma transcrição final do STT. Transcrições intermediárias mudam constantemente enquanto o usuário fala, então acionar o LLM para cada uma delas geraria grande quantidade de trabalho descartado e custo adicional.

### Uma requisição especulativa pode executar uma chamada de ferramenta (tool call)?

Não. Uma requisição especulativa deve apenas preparar uma resposta, pois a aposta ainda pode estar incorreta. O LLM apenas recomenda a chamada de ferramenta, como registrar um pedido, e o código do nosso agente a executa. Logo, o agente deve reter essa chamada e executá-la somente após o fim de turno ser confirmado.

### O que é geração preemptiva em um agente de voz?

Geração preemptiva (*preemptive generation*) é o nome que alguns frameworks de agentes de voz dão à mesma ideia da geração especulativa com LLM. O agente envia as palavras do usuário ao LLM antes de ter certeza de que o usuário terminou, guarda a resposta em um buffer e a reproduz somente se as palavras finais coincidirem.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/speculative-generation-in-voice-agents).
