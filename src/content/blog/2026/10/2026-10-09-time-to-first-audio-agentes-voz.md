---
title: "Time-to-First-Audio (TTFA): por que o primeiro áudio importa mais que o tempo total"
description: "O Time-to-First-Audio importa mais que o tempo total porque o usuário só sente o silêncio até o primeiro som do agente. Entenda o papel do streaming em voz."
slug: time-to-first-audio-agentes-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/time-to-first-audio.webp
imageCaption: "Comparação entre Time-to-First-Audio e tempo total de resposta em agentes de voz com streaming"
comments: true
---

O time-to-first-audio importa mais do que o tempo total de resposta porque uma pessoa em uma chamada de voz sente apenas o silêncio antes de o agente começar a falar. Assim que o agente começa a falar, a pessoa está ocupada ouvindo, e o restante da resposta pode continuar sendo preparado em segundo plano.

Neste artigo, vamos aprender por que o time-to-first-audio importa mais que o tempo total de resposta. Também veremos o que cada um desses dois tempos mede, como as pessoas vivenciam o silêncio em uma conversa, como o streaming permite que um agente comece a falar antes de a resposta completa estar pronta, quais etapas definem o time-to-first-audio e quando o tempo total de resposta ainda importa.

Abordaremos os seguintes tópicos:

- O que é time-to-first-audio?
- O que é tempo total de resposta?
- Como as pessoas vivenciam a espera em uma chamada de voz?
- Por que o time-to-first-audio importa mais?
- Um exemplo com dois agentes de voz
- Como o streaming antecipa o primeiro áudio?
- O que define o time-to-first-audio?
- O restante da resposta precisa acompanhar o ritmo
- Quando o tempo total de resposta ainda importa?

## O que é time-to-first-audio?

Antes de mergulhar nos dois tempos, precisamos saber o que um agente de voz em IA faz.

Um **[agente de voz em IA](/blog/system-design-agente-de-voz-tempo-real)** é um sistema que ouve nossa voz, entende o que dissemos, pensa em uma resposta e fala essa resposta de volta para nós. Uma forma comum de construí-lo é por meio de uma [cadeia de três etapas](/blog/arquitetura-cascata-vs-speech-to-speech):

- **Speech-to-Text (STT):** transforma nossa voz em texto.
- **LLM (Large Language Model):** lê esse texto e escreve uma resposta em texto.
- **Text-to-Speech (TTS):** transforma o texto da resposta de volta em voz.

Agora, vamos definir o primeiro tempo.

**Time-to-first-audio é o tempo entre o momento em que o usuário para de falar e o momento em que o usuário ouve o primeiríssimo som da resposta do agente.**

Ele também é chamado de **[latência voice-to-voice](/blog/latencia-voice-to-voice-como-medir)**. Latência significa tempo de espera. Medimos esse valor em milissegundos, que escrevemos como `ms`. Um segundo corresponde a 1000 ms.

Digamos que perguntamos ao agente: "A que horas a loja fecha hoje?" Paramos de falar em 0 ms. O agente diz: "A loja fecha às 21h." O primeiro som da palavra "A" chega ao nosso ouvido em 700 ms. Portanto, o time-to-first-audio é de 700 ms.

## O que é tempo total de resposta?

**Tempo total de resposta é o tempo entre o momento em que o usuário para de falar e o momento em que o agente termina de preparar a resposta completa.**

Para um agente de voz, isso significa que o LLM escreveu todo o texto da resposta e o TTS produziu todo o áudio da resposta.

No mesmo exemplo, digamos que o agente termine de produzir o áudio da frase inteira em 1500 ms. Logo, o tempo total de resposta é de 1500 ms.

Aqui, podemos notar que o tempo total de resposta é sempre igual ou maior que o time-to-first-audio, porque o primeiro som faz parte da resposta completa.

Agora, a pergunta é: qual desses dois números o usuário realmente sente? Para responder a isso, precisamos entender como as pessoas vivenciam a espera em uma conversa.

## Como as pessoas vivenciam a espera em uma chamada de voz?

Quando duas pessoas conversam, elas [alternam turnos](/blog/turn-taking-em-agentes-de-voz). Um **turno** é a vez de uma pessoa falar. Um estudo muito conhecido sobre conversas em dez idiomas descobriu que o intervalo entre uma pessoa terminar e a outra começar é geralmente de apenas uma fração de segundo, frequentemente em torno de 200 ms.

Portanto, nosso cérebro espera uma resposta quase instantânea.

Em uma chamada de voz, não há nada para olhar. Não existe um indicador giratório de carregamento nem pontinhos de "digitando...". Existe apenas som ou silêncio.

- Quando há silêncio, o usuário não sabe o que está acontecendo. O agente me ouviu? A ligação caiu? Devo repetir o que disse?
- Quando há som, o usuário sabe que o agente está respondendo e começa a ouvir.

Por isso, o usuário sente cada instante desse silêncio. Se o silêncio durar 2 ou 3 segundos, o usuário frequentemente diz "Alô?" ou começa a falar de novo, e agora o agente e o usuário [falam um por cima do outro](/blog/o-que-e-barge-in-agentes-de-voz).

Mas, assim que o agente começa a falar, a espera acaba para o usuário. O usuário passa a estar ocupado ouvindo as palavras.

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

## Por que o time-to-first-audio importa mais?

Agora, vamos conectar esse silêncio aos dois tempos.

O usuário sente apenas um período de espera: o silêncio antes do primeiro som. Esse silêncio é o time-to-first-audio.

O restante do tempo total de resposta acontece enquanto o usuário já está ouvindo. O usuário não vivencia esse período como espera.

A melhor maneira de entender isso é com um exemplo.

Suponha que um amigo nos peça direções. Nós dizemos: "Certo, então primeiro você segue reto..." e, enquanto dizemos isso, ainda estamos pensando em qual será a próxima rua a pegar. Nosso amigo não sente que somos lentos, porque começamos a falar rápido. Nosso amigo não faz ideia de que a segunda metade das instruções ainda não estava pronta quando começamos.

Um agente de voz funciona da mesma maneira. Ele pode começar a falar a primeira parte da resposta enquanto as partes posteriores ainda estão sendo escritas e transformadas em áudio.

Existe ainda mais um motivo. Falar é lento em comparação com a velocidade com que um computador produz texto e áudio. Em uma conversa normal, uma pessoa fala aproximadamente 150 palavras por minuto, o que dá cerca de 2 a 3 palavras por segundo. Um LLM costuma escrever dezenas de tokens por segundo, e um [token](/blog/tokenizacao-em-llms) é uma palavra ou parte de uma palavra. Um bom modelo de TTS produz um segundo de áudio em muito menos de um segundo.

Isso significa que, uma vez que o agente começa a falar, o sistema normalmente permanece à frente da reprodução. O áudio das próximas palavras fica pronto antes que as palavras atuais terminem de tocar. Assim, o usuário nunca percebe o restante do trabalho.

É por isso que o time-to-first-audio é o número que decide se o agente parece rápido ou lento.

## Um exemplo com dois agentes de voz

Digamos que temos dois agentes de voz, o Agente A e o Agente B. Ambos dão a mesma resposta, que leva 5 segundos para ser falada.

O **Agente A** espera tudo terminar. Ele espera a transcrição completa, depois a resposta completa do LLM e, em seguida, o áudio completo do TTS. Só então ele começa a reproduzir.

O **Agente B** repassa cada pequena parte adiante assim que ela fica pronta. Ele começa a reproduzir o primeiro trecho curto do áudio, chamado de chunk, enquanto o restante ainda está sendo preparado.

Para fins de entendimento, vamos usar números simples. Também vamos assumir que o áudio leva 50 ms para viajar pela rede até o usuário.

| O que acontece | Agente A (espera tudo) | Agente B (faz streaming por partes) |
| --- | --- | --- |
| Transcrição final pronta | 300 ms | 300 ms |
| LLM escreve a resposta | 300 ms a 1500 ms | primeira frase em 600 ms |
| TTS produz o áudio | 1500 ms a 2300 ms | primeiro chunk em 700 ms |
| Usuário ouve o primeiro som | 2350 ms | 750 ms |
| Áudio completo da resposta pronto | 2300 ms | cerca de 2000 ms |
| Usuário ouve a última palavra | 7350 ms | cerca de 5750 ms |

Aqui, podemos ver que o tempo total de resposta de ambos os agentes é próximo, por volta de 2 segundos. Porém, o usuário do Agente A fica em silêncio por 2,35 segundos. O usuário do Agente B ouve o primeiro som em 0,75 segundo.

O usuário do Agente A frequentemente acha que a ligação caiu.

Aqui, também podemos notar que no Agente B o áudio completo da resposta fica pronto por volta de 2000 ms, mas o usuário continua ouvindo até por volta de 5750 ms. O tempo total de resposta fica escondido dentro do tempo de escuta.

## Como o streaming antecipa o primeiro áudio?

A técnica que o Agente B utiliza se chama [streaming](/blog/token-streaming-em-llms).

**Streaming significa que cada etapa envia sua saída para a etapa seguinte em pequenos pedaços assim que cada pedaço fica pronto, em vez de esperar pela saída inteira.**

Vamos ver como cada etapa faz streaming:

- **STT:** transcreve nossa fala enquanto ainda estamos falando. Assim, quando paramos, a maior parte do texto já está disponível.
- **LLM:** escreve a resposta um token por vez. O agente não espera pela resposta completa. Ele [coleta tokens até ter a primeira frase ou uma expressão curta](/blog/sentence-chunking-para-tts).
- **TTS:** começa a transformar essa primeira frase em áudio imediatamente. Ele envia o áudio em pequenos chunks, e o primeiro chunk começa a tocar enquanto os próximos chunks estão sendo gerados.

Podemos desenhar o caminho do primeiro pedaço em um diagrama como o abaixo:

```text
Usuário para de falar
        ↓
Agente decide que o usuário terminou
        ↓
STT entrega a transcrição final
        ↓
LLM escreve a primeira frase
        ↓
TTS gera o primeiro chunk de áudio
        ↓
Usuário ouve o primeiro som
```

Enquanto o usuário ouve o primeiro som, o LLM continua escrevendo a segunda frase e o TTS continua gerando áudio para ela. Todas as etapas trabalham ao mesmo tempo em partes diferentes da resposta.

É assim que o streaming faz o time-to-first-audio depender apenas do primeiro pedaço pequeno, e não da resposta inteira.

## O que define o time-to-first-audio?

Agora, vamos entender [quais etapas se somam para formar o time-to-first-audio](/blog/orcamento-de-latencia-agentes-de-voz). Apenas as etapas no caminho do primeiro pedaço entram na conta:

- **Endpointing:** o agente precisa [decidir que o usuário terminou de falar](/blog/endpointing-em-agentes-de-voz). Se esperar tempo demais depois que o usuário para, essa espera soma diretamente ao silêncio. Se decidir cedo demais, ele [interrompe o usuário](/blog/por-que-agentes-de-voz-cortam-usuarios).
- **Transcrição final:** o STT precisa finalizar as últimas palavras.
- **[Time to first token (TTFT)](/blog/prefill-vs-decode-inferencia-llms) do LLM:** o LLM precisa ler a conversa e produzir seu primeiro token. Um prompt mais longo ou um modelo maior costuma tornar isso mais lento.
- **Primeira frase:** o LLM precisa escrever tokens suficientes para o TTS começar, geralmente a primeira frase ou expressão.
- **Tempo do TTS até o primeiro chunk de áudio:** o TTS precisa gerar seu primeiro chunk de áudio.
- **Rede:** o áudio precisa viajar do servidor até o telefone ou navegador do usuário.

Aqui, podemos observar que o tamanho da resposta completa não aparece nessa lista. Uma resposta de 10 palavras e uma resposta de 100 palavras têm praticamente o mesmo time-to-first-audio, se tudo operar em streaming.

Para fazer um agente parecer mais rápido, precisamos encurtar as etapas desse caminho. Deixar a resposta completa mais rápida ajuda muito pouco se o primeiro pedaço continuar lento.

Algumas formas comuns de fazer isso:

- Executar os servidores perto do usuário e manter o modelo carregado, para que o tempo de rede e o tempo de inicialização permaneçam baixos.
- Manter o prompt curto, para que o primeiro token do LLM chegue rapidamente.
- Enviar a primeira expressão curta ao TTS em vez de esperar por uma primeira frase longa.
- Usar um [modelo de TTS que comece a produzir áudio a partir de uma pequena quantidade de texto](/blog/streaming-tts-sintese-de-voz).
- Ajustar o endpointing para que o agente não espere mais tempo do que o necessário após o usuário parar de falar.

Se você quiser se aprofundar em Métricas de Desempenho de Inferência de LLMs, Análise de Gargalos de Inferência de LLMs e como Projetar um Agente de Voz em IA em Tempo Real, nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School ensina tudo desde os fundamentos.

## O restante da resposta precisa acompanhar o ritmo

Agora, vamos discutir a condição por trás de tudo isso.

O time-to-first-audio importa mais apenas se o restante da resposta conseguir acompanhar a reprodução. Se o áudio acabar no meio da resposta, o usuário ouve uma pausa abrupta. Uma lacuna no meio de uma frase costuma soar como se a ligação tivesse falhado, e o usuário volta a desconfiar do agente.

Portanto, duas condições precisam continuar verdadeiras após o primeiro som:

- O LLM precisa escrever tokens mais rápido do que o agente os fala. Como vimos, isso normalmente é fácil, porque falar é lento.
- O TTS precisa [produzir áudio mais rápido do que o tempo real](https://outcomeschool.com/blog/tts-audio-buffering). Isso significa que ele precisa produzir um segundo de áudio em menos de um segundo. Isso costuma ser medido pelo **fator de tempo real (real-time factor)**, que é o tempo gasto para produzir o áudio dividido pela duração do áudio. Um fator de tempo real abaixo de 1 é obrigatório.

Se ambas as condições forem verdadeiras, o áudio na fila de reprodução nunca se esgota, e o usuário ouve uma resposta contínua e fluida.

**Fique atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Quando o tempo total de resposta ainda importa?

O tempo total de resposta não desaparece. Ele ainda importa em alguns casos:

- **Quando o agente precisa agir antes de responder.** Digamos que o usuário pergunte qual é o saldo da conta. O LLM [recomenda uma ferramenta](/blog/function-calling-em-llms-como-funciona) para buscar o saldo, nosso código executa essa ferramenta e a resposta real só pode começar quando a ferramenta retornar. Nesses casos, o agente costuma dizer uma [frase curta](/blog/filler-phrases-latencia-agentes-voz) como "Deixe-me verificar isso para você." Isso antecipa o primeiro áudio, mas o usuário ainda espera pela resposta de fato.
- **Quando a resposta é muito longa.** O usuário precisa ouvir até a última palavra para obter a resposta completa. Por isso, em voz, devemos manter as respostas curtas e colocar a resposta principal na primeira frase.
- **Quando o usuário interrompe.** Se o usuário cortar a fala, o agente precisa parar de falar e descartar o restante da resposta. O trabalho feito para a parte não falada é desperdiçado, mas os servidores ainda gastaram tempo e dinheiro com ele.
- **Quando contabilizamos custo e capacidade.** Os servidores realizam o trabalho completo em cada resposta. O trabalho total ainda determina quantas chamadas uma máquina consegue atender e quanto cada chamada custa.

Agora já entendemos por que o time-to-first-audio importa mais do que o tempo total de resposta, como o streaming antecipa o primeiro som, quais etapas o definem e quando o tempo total de resposta ainda importa.

## Perguntas Frequentes

### Time-to-first-audio é o mesmo que latência voice-to-voice?

Sim. O time-to-first-audio também é chamado de latência voice-to-voice. É o tempo entre o momento em que o usuário para de falar e o momento em que o usuário ouve o primeiríssimo som da resposta do agente. Nós o medimos em milissegundos.

### Uma resposta mais longa aumenta o time-to-first-audio?

Não. Se todas as etapas funcionarem com streaming, uma resposta de 10 palavras e uma resposta de 100 palavras têm praticamente o mesmo time-to-first-audio. Apenas as etapas no caminho do primeiro pequeno trecho entram na conta, e o comprimento total da resposta não é uma delas.

### O que é o fator de tempo real (real-time factor) de um modelo de TTS?

O fator de tempo real é o tempo gasto para produzir o áudio dividido pela duração desse áudio. Um modelo de TTS precisa de um fator de tempo real abaixo de 1, o que significa produzir um segundo de áudio em menos de um segundo. Caso contrário, o áudio acaba no meio da resposta e o usuário ouve uma pausa indesejada.

### Por que um agente de voz diz "Deixe-me verificar isso para você"?

Um agente de voz fala uma frase curta como essa quando precisa executar uma ferramenta antes de poder responder, por exemplo, para consultar o saldo de uma conta. A frase curta antecipa o primeiro áudio, evitando que o usuário fique em silêncio. Contudo, o usuário ainda aguarda a resposta real até que a ferramenta retorne.

### Por que um agente de voz deve colocar a resposta principal na primeira frase?

Porque o usuário precisa ouvir até a última palavra para obter a resposta completa. Quando a resposta é muito longa, o tempo total de resposta volta a importar. Por isso, em agentes de voz, mantemos as respostas curtas e colocamos a informação principal logo na primeira frase.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/time-to-first-audio).
