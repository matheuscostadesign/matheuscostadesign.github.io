---
title: "Parada Instantânea de Áudio: como interromper a fala do agente de voz sem atraso"
description: "Veja como um agente de voz para de falar instantaneamente ao ser interrompido, descartando buffers de áudio em cada etapa e cancelando novas gerações."
slug: parar-fala-instantaneamente-agentes-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/stopping-speech-on-interruption.webp
imageCaption: "Arquitetura de parada instantânea de áudio e limpeza de buffers em agentes de voz com IA"
comments: true
---

Um agente de voz para de falar instantaneamente ao ser interrompido descartando cada pedaço de áudio que está aguardando para ser reproduzido, em todas as etapas entre o agente e o nosso ouvido, e cancelando o trabalho que geraria mais áudio.

Neste artigo, vamos aprender como um agente de voz interrompe a fala instantaneamente quando sofre uma interrupção. Também veremos onde o áudio do agente fica esperando antes de chegarmos a ouvi-lo, por que parar apenas o LLM não basta, como o agente limpa cada área de espera na ordem correta, como ele ignora áudios atrasados que ainda estão a caminho, como ele lembra apenas o que realmente ouvimos, e onde essa abordagem funciona bem ou falha.

Vamos abordar os seguintes tópicos:

- O que significa parar instantaneamente?
- Como um agente de voz fala
- Onde o áudio espera antes de ouvirmos
- Por que parar apenas o LLM não é suficiente
- Etapa 1: Parar o som no nosso ouvido
- Etapa 2: Limpar o buffer do servidor
- Etapa 3: Cancelar o trabalho que gera novo áudio
- Etapa 4: Ignorar áudio atrasado com um número de resposta
- Etapa 5: Lembrar apenas o que foi ouvido
- Mantendo as áreas de espera pequenas
- Um exemplo completo
- Onde funciona bem e onde falha

## O que significa parar instantaneamente?

Quando começamos a falar enquanto o [agente de voz](/blog/system-design-agente-de-voz-tempo-real) ainda está falando, isso é chamado de [**barge-in**](/blog/o-que-e-barge-in-agentes-de-voz). Primeiro, o agente precisa detectar que realmente queremos interrompê-lo. Essa parte é chamada de [detecção de barge-in](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz).

Este artigo trata do que acontece logo em seguida. O agente já decidiu: "O usuário está me interrompendo". Agora, ele precisa ficar em silêncio.

**Parar instantaneamente significa que a voz do agente silencia em uma fração de segundo depois que o agente decide parar.**

Vamos supor que ligamos para um agente de voz para reservar um voo. O agente diz: "Temos voos às 6h, 9h, 13h e 17h". Logo após "9h", nós dizemos: "O das 9h está ótimo".

Se o agente ficar em silêncio imediatamente, a ligação parece natural. Se ele continuar falando por mais dois segundos, "13h e 17h", nós nos sentimos ignorados. Passamos a falar mais alto ou repetimos o que dissemos.

Então, a pergunta é: por que um agente continuaria falando depois de já ter decidido parar? Para responder a isso, precisamos primeiro ver como um agente de voz fala.

## Como um agente de voz fala

Um agente de voz típico possui três partes principais:

- **STT (Speech-to-Text):** Escuta nossa voz e a transforma em texto.
- **[LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model):** Lê esse texto e escreve uma resposta.
- **TTS (Text-to-Speech):** Transforma o texto da resposta em áudio.

O agente continua escutando nosso microfone mesmo enquanto está falando. É assim que ele percebe que começamos a falar.

O LLM não escreve a resposta inteira de uma vez. Ele escreve [token por token](/blog/token-streaming-em-llms). O TTS também não espera pela resposta completa. Ele [começa a gerar áudio assim que recebe as primeiras palavras](/blog/streaming-tts-sintese-de-voz). Isso é chamado de **streaming**, e ajuda o agente a [começar a falar rapidamente](/blog/time-to-first-audio-agentes-voz).

O áudio é gerado em [pequenos pedaços chamados **chunks**](https://outcomeschool.com/blog/audio-frames-and-chunk-sizes). Um chunk costuma ter apenas 20 milissegundos de som. Esses chunks viajam do servidor do agente, pela internet ou pela rede telefônica, até o nosso celular ou navegador e, finalmente, até o nosso alto-falante.

O detalhe é que o TTS frequentemente gera áudio várias vezes mais rápido do que conseguimos ouvir. Ou seja, o áudio é criado mais rápido do que é reproduzido. Por isso, o áudio excedente precisa ficar esperando em algum lugar.

## Onde o áudio espera antes de ouvirmos

Um lugar onde os dados esperam antes de serem usados é chamado de **buffer**. Um agente de voz possui buffers em várias etapas.

O áudio percorre o caminho abaixo:

```text
+--------------------------+
|           LLM            |
|  fila de texto resposta  |
+--------------------------+
             ↓
+--------------------------+
|           TTS            |
|    áudio sendo gerado    |
+--------------------------+
             ↓
+--------------------------+
|    Buffer do servidor    |
|    chunks para enviar    |
+--------------------------+
             ↓
+--------------------------+
|           Rede           |
|    chunks a caminho      |
+--------------------------+
             ↓
+--------------------------+
|  Buffer do dispositivo   |
|  chunks para reproduzir  |
+--------------------------+
             ↓
+--------------------------+
|       Alto-falante       |
|      som que ouvimos     |
+--------------------------+
```

Aqui, podemos ver que o áudio passa por várias áreas de espera:

- **Fila de texto do LLM:** Palavras que o LLM já escreveu, mas que o TTS ainda não transformou em áudio.
- **TTS:** Áudio que o TTS está sintetizando neste exato momento.
- **Buffer do servidor:** Chunks de áudio prontos no servidor, aguardando para serem enviados.
- **Rede:** Chunks de áudio já enviados, viajando até o nosso dispositivo.
- **Buffer do dispositivo:** Chunks de áudio que chegaram ao nosso celular ou navegador e estão esperando para tocar. A rede telefônica e o navegador mantêm um pequeno buffer propositalmente, para que o som não falhe caso alguns chunks cheguem atrasados. Isso costuma ser chamado de [**jitter buffer**](https://outcomeschool.com/blog/jitter-buffer). Em uma chamada telefônica, um buffer semelhante também fica na plataforma de telefonia que conecta o agente à ligação.
- **Alto-falante:** O som que está tocando neste instante.

Cada uma dessas etapas guarda um pouco de áudio. Juntas, elas podem armazenar vários segundos de fala que o agente já "disse", mas que nós ainda não ouvimos.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estas funções:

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

## Por que parar apenas o LLM não é suficiente

Na maioria das vezes, cometemos erros ao construir a lógica de parada pela primeira vez. Um erro comum é parar apenas o LLM.

Vamos ver o que acontece. O agente detecta o barge-in e para o LLM. Nenhuma palavra nova é escrita. Mas o TTS ainda está transformando a última frase em áudio. O buffer do servidor ainda tem 2 segundos de áudio. O buffer do dispositivo ainda tem meio segundo de áudio.

Assim, o usuário ouve o agente continuar falando por mais 2 ou 3 segundos depois de dizer "pare".

Outro erro comum é parar apenas no servidor. O servidor para de enviar, mas o dispositivo continua reproduzindo tudo o que já está em seu próprio buffer.

**Para parar instantaneamente, o agente precisa esvaziar todas as áreas de espera, começando pela que está mais próxima do nosso ouvido.**

Na prática, o agente executa todas as etapas abaixo com poucos milissegundos de diferença entre si. Ainda assim, a ordem importa, porque o usuário percebe primeiro o som no ouvido. Agora, vamos passar por cada etapa.

## Etapa 1: Parar o som no nosso ouvido

A maneira mais rápida de silenciar o agente é interromper o som mais próximo do usuário. Portanto, a primeira coisa que o agente faz é parar a reprodução no dispositivo e esvaziar o buffer do dispositivo.

Se o dispositivo for um navegador ou um aplicativo móvel que nós controlamos, nosso código consegue fazer isso diretamente. Ele para o player de áudio e descarta os chunks que estavam aguardando reprodução.

Se o usuário estiver em uma chamada telefônica, nosso código não consegue alcançar o interior do celular do usuário. Nesse caso, o áudio passa primeiro por uma [plataforma de telefonia](/blog/chamadas-telefonicas-agentes-de-voz), que mantém seu próprio buffer e depois reproduz o áudio na ligação.

Por isso, o agente envia uma mensagem especial para a plataforma de telefonia dizendo "clear". Por exemplo, o Twilio Media Streams oferece suporte a uma mensagem `clear`. Quando a plataforma a recebe, ela descarta todo o áudio que estava armazenado para aquela chamada.

Há mais um detalhe. Se cortarmos uma onda sonora abruptamente no meio, o alto-falante produz um pequeno estalo (click). Para evitar isso, o agente pode reduzir o volume suavemente até zero ao longo de poucos milissegundos em vez de cortar de uma vez. Alguns milissegundos são curtos demais para notarmos como atraso, mas longos o bastante para eliminar o estalo.

## Etapa 2: Limpar o buffer do servidor

Agora, o som no nosso ouvido parou. Mas o buffer do servidor ainda possui chunks prontos para serem enviados. Se não fizermos nada, o servidor continuará enviando esses dados e o dispositivo voltará a tocar.

Vamos supor que o buffer do servidor tenha 2 segundos de áudio correspondentes às palavras "13h e 17h". Então, o agente também esvazia o buffer do servidor. Cada chunk que aguardava envio é descartado, e essas palavras nunca chegam a sair do servidor.

Muitos frameworks de agentes de voz fazem isso usando uma **mensagem de interrupção (interruption message)** especial que percorre todo o pipeline. Cada etapa do pipeline recebe essa mensagem, descarta o que estava segurando e passa a mensagem adiante para a próxima etapa. Dessa maneira, nenhuma parte é esquecida.

## Etapa 3: Cancelar o trabalho que gera novo áudio

As áreas de espera agora estão vazias. Porém, o LLM e o TTS ainda estão trabalhando. Se eles continuarem, vão preencher os buffers novamente.

Por isso, o agente cancela ambos:

- Ele cancela a requisição ao TTS, para que nenhum novo áudio seja gerado.
- Ele cancela a requisição ao LLM, para que nenhuma nova palavra seja escrita.

Isso traz mais um benefício. Muitos serviços de LLM e TTS [cobram por cada token ou por cada caractere](/blog/custo-por-minuto-agentes-de-voz) processado. Se o agente os cancela cedo, não pagamos por uma resposta que ninguém vai ouvir.

Temos um artigo detalhado sobre [como o sentence chunking alimenta a saída do LLM no TTS mais rápido](/blog/sentence-chunking-para-tts) que explica passo a passo como o texto da resposta flui do LLM para o TTS.

## Etapa 4: Ignorar áudio atrasado com um número de resposta

Agora, existe mais um caso que precisa ser tratado. O agente limpou tudo e cancelou o TTS. Mas alguns chunks já estavam em trânsito na rede quando o agente limpou os buffers. Eles chegam ao dispositivo um instante depois.

Se o dispositivo reproduzir esses chunks, o usuário ouvirá um pequeno trecho da resposta antiga depois do silêncio.

É aqui que entra o número de resposta (reply number) para resolver o problema. O agente atribui um número a cada resposta. Suponha que a resposta antiga fosse a resposta número 7. Cada chunk dessa resposta carrega o número 7. Quando o usuário interrompe, o agente avança para a resposta número 8 e informa isso ao dispositivo junto com a mensagem de parada.

Agora, o dispositivo segue uma única regra: **reproduzir um chunk somente se o número de resposta dele corresponder à resposta atual.** Qualquer chunk atrasado com o número 7 é descartado.

Podemos escrever o código no dispositivo da seguinte forma:

```text
current_reply = 8

def on_audio_chunk(chunk):
    if chunk.reply_number != current_reply:
        return
    player.play(chunk.audio)
```

Aqui, podemos ver que o dispositivo verifica o número de resposta de cada chunk antes de reproduzi-lo. Um chunk atrasado da resposta 7 não corresponde à resposta atual 8, portanto é descartado. Desse modo, áudio antigo nunca é reproduzido após a parada.

## Etapa 5: Lembrar apenas o que foi ouvido

O agente agora está em silêncio. Mas ainda há mais uma coisa para corrigir, e esta diz respeito à memória.

O LLM escreveu a frase inteira: "Temos voos às 6h, 9h, 13h e 17h". Porém, o usuário ouviu apenas "Temos voos às 6h, 9h". Se o agente salvar a frase completa no [histórico da conversa](/blog/memoria-em-agentes-de-ia), o LLM acreditará que já informou o usuário sobre os voos das 13h e 17h.

Portanto, o agente deve [cortar a resposta salva mantendo apenas a parte que foi realmente reproduzida](/blog/truncamento-de-contexto-interrupcao-voz). Para fazer isso, ele precisa saber quanto tempo de áudio foi reproduzido antes da parada. Em um aplicativo, o dispositivo contabiliza os milissegundos de áudio tocados. Em uma ligação telefônica, o agente pode enviar uma mensagem `mark` depois dos seus chunks, e o Twilio devolve esse `mark` quando o áudio anterior termina de tocar. Alguns serviços de TTS também retornam timestamps indicando quando cada palavra começa no áudio. Ao cruzar o tempo reproduzido com os timestamps das palavras, o agente descobre qual foi a última palavra que o usuário ouviu.

Em seguida, o agente salva apenas essa parte no histórico, assim:

```text
Agente: Temos voos às 6h, 9h
Usuário: O das 9h está ótimo.
```

Agora, o LLM sabe exatamente o que o usuário ouviu, e sua próxima resposta faz todo sentido. Algumas APIs em tempo real oferecem uma forma direta de fazer isso. Por exemplo, a OpenAI Realtime API possui o evento `conversation.item.truncate`, no qual enviamos quantos milissegundos da resposta foram reproduzidos, e ela remove o restante.

Para aprender Memória em Agentes, Arquitetura de Agentes e como projetar um Agente de Voz em IA em Tempo Real, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Mantendo as áreas de espera pequenas

Existe também uma abordagem ainda melhor: não deixar que as áreas de espera cresçam muito desde o início.

O servidor não precisa enviar todo o áudio para o dispositivo no instante em que ele fica pronto. Em vez disso, ele pode enviar o áudio na mesma velocidade em que ele é reproduzido, mantendo apenas uma pequena margem à frente. Isso é chamado de [**pacing**](https://outcomeschool.com/blog/tts-audio-buffering). Essa técnica importa ainda mais em chamadas telefônicas, porque algumas plataformas de telefonia aceitam vários minutos de áudio de uma vez e colocam tudo na fila.

Vamos supor que o servidor mantenha apenas cerca de 200 milissegundos de áudio à frente do alto-falante. Assim, mesmo no pior cenário, o dispositivo tem muito pouco áudio para descartar. O restante permanece no servidor, onde o agente pode apagá-lo imediatamente.

Por outro lado, se a área de espera for pequena demais, uma rede lenta faz o som falhar, porque o próximo chunk não chega a tempo. Logo, existe um equilíbrio:

- **Buffer grande:** Som estável em redes lentas, mas parada lenta.
- **Buffer pequeno:** Parada rápida, mas o som pode falhar em redes lentas.

Por isso, um bom agente mantém um buffer pequeno no dispositivo e deixa o restante no servidor.

## Um exemplo completo

Vamos juntar tudo com a nossa ligação de reserva de voo.

**Etapa 1:** O agente está dizendo: "Temos voos às 6h, 9h, 13h e 17h". Essa é a resposta número 7.

**Etapa 2:** Logo após "9h", o usuário diz: "O das 9h está ótimo". O agente detecta uma interrupção real.

**Etapa 3:** Em um aplicativo, o agente faz o fade-out do som em poucos milissegundos e esvazia o buffer do dispositivo. Em uma ligação telefônica, ele envia a mensagem `clear`.

**Etapa 4:** O agente esvazia o buffer do servidor.

**Etapa 5:** O agente cancela a requisição ao TTS e a requisição ao LLM.

**Etapa 6:** O agente avança para a resposta número 8 e informa o dispositivo. Um chunk atrasado da resposta 7 chega ao dispositivo e é descartado.

**Etapa 7:** O dispositivo informa que reproduziu 2.400 milissegundos de áudio. O agente cruza esse tempo com os timestamps das palavras e salva "Temos voos às 6h, 9h" no histórico.

**Etapa 8:** O agente escuta a frase completa do usuário e a envia para o LLM. Em seguida, o agente responde: "Perfeito, vou reservar o voo das 9h para você".

Podemos escrever a lógica de parada do agente da seguinte forma:

```text
def on_interruption():
    device.fade_out_and_clear()
    server_buffer.clear()
    tts.cancel()
    llm.cancel()
    agent.reply_number += 1
    heard = text_played_so_far()
    history.save_agent_reply(heard)
```

Aqui, podemos observar que as linhas seguem da Etapa 3 à Etapa 7 do exemplo, exatamente na mesma ordem, começando pelo ponto mais próximo do ouvido.

O usuário percebe o agente parar imediatamente, e a próxima resposta faz sentido. É assim que um agente de voz para de falar instantaneamente ao ser interrompido.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Onde funciona bem e onde falha

Funciona bem quando:

- O agente controla o dispositivo, como um navegador ou aplicativo móvel, podendo esvaziar o buffer do dispositivo diretamente.
- O servidor faz o pacing do áudio e mantém o buffer do dispositivo pequeno.
- O TTS retorna timestamps por palavra, permitindo que o agente salve exatamente o que foi ouvido.

Falha ou fica mais difícil quando:

- A rede telefônica ou o celular do usuário adiciona seu próprio buffer pequeno que nenhuma mensagem do agente consegue limpar, fazendo o usuário ouvir um pequeno trecho extra de áudio.
- A rede é lenta e o buffer do dispositivo precisa ser grande para manter o som contínuo.
- O TTS não retorna timestamps por palavra, obrigando o agente a apenas estimar onde o usuário parou de ouvir, por exemplo assumindo que cada palavra tem a mesma duração.
- Uma parte do pipeline não trata a mensagem de interrupção, permitindo que áudio antigo vaze a partir desse componente.
- A detecção de barge-in dispara por causa de uma tosse ou ruído de fundo, fazendo o agente parar sem motivo e descartar a resposta. É por isso que alguns agentes primeiro abaixam o volume e [param completamente apenas depois que a interrupção é confirmada](/blog/recuperacao-falsa-interrupcao-agentes-voz).

Agora você já deve ter entendido como um agente de voz para de falar instantaneamente ao ser interrompido, onde o áudio fica armazenado, como o agente faz a limpeza na ordem correta e como ele lembra apenas o que realmente ouvimos.

## Perguntas Frequentes

### O que é a mensagem clear no Twilio Media Streams?

A mensagem `clear` instrui a plataforma de telefonia a descartar todo o áudio que estava armazenado para aquela chamada. Em uma ligação telefônica, nosso código não consegue acessar o interior do aparelho do usuário, pois o áudio passa primeiro por uma plataforma de telefonia que mantém seu próprio buffer. Assim, o agente envia `clear` para a plataforma e o áudio em espera nunca chega a ser reproduzido.

### Por que um agente de voz faz fade-out na voz em vez de cortar o áudio de uma vez?

Um agente de voz faz fade-out para evitar um estalo (click). Se cortarmos uma onda sonora subitamente no meio, o alto-falante emite um pequeno estalo. Por isso, o agente reduz o volume suavemente até zero ao longo de poucos milissegundos. Esse intervalo é curto demais para ser percebido como atraso, mas suficiente para remover o estalo.

### Como um agente de voz sabe quanto da resposta foi reproduzido em uma chamada telefônica?

Ele usa a mensagem `mark`. O agente envia uma mensagem `mark` depois dos chunks de áudio, e o Twilio devolve esse `mark` quando o áudio anterior termina de ser reproduzido. Alguns serviços de TTS também fornecem timestamps para cada palavra, permitindo que o agente cruze o tempo reproduzido com as palavras e descubra a última palavra que o usuário ouviu.

### Cancelar o LLM e o TTS cedo economiza dinheiro?

Sim. Muitos serviços de LLM e TTS cobram por cada token ou caractere processado. Quando o agente os cancela assim que o usuário interrompe, eles param de processar o restante da resposta. Dessa forma, não pagamos por uma resposta que ninguém vai ouvir.

### O que é um jitter buffer em um agente de voz?

Um jitter buffer é um pequeno buffer que a rede telefônica e o navegador mantêm intencionalmente para que o som não falhe caso alguns chunks de áudio cheguem atrasados. Ele retém um pouco de áudio antes de reproduzi-lo. Contudo, isso também significa que parte do áudio do agente ainda estará aguardando ali no momento em que o usuário interrompe.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/stopping-speech-on-interruption).
