---
title: "Latência Voice-to-Voice: como medir corretamente o tempo de resposta em agentes de voz"
description: "A latência voice-to-voice mede o tempo entre o fim da fala do usuário e o primeiro som do agente. Veja como medir usando gravação em dois canais e percentis."
slug: latencia-voice-to-voice-como-medir
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/voice-to-voice-latency.webp
imageCaption: "Medição precisa da latência voice-to-voice em agentes de voz com gravação em linha do tempo única"
comments: true
---

A latência voice-to-voice de um agente de voz é medida como o tempo decorrido desde o momento em que o usuário termina de falar até o momento em que o usuário ouve o primeiro som da resposta do agente. Medimos isso gravando ambas as vozes em uma única linha do tempo, encontrando o fim da fala do usuário e o início da fala do agente, e subtraindo um valor do outro.

Neste artigo, vamos aprender como a latência voice-to-voice de um agente de voz é medida. Também veremos onde o tempo é gasto dentro de um agente de voz, por que os logs do servidor fornecem a resposta errada, como uma gravação em dois canais fornece a resposta correta, como automatizamos essa medição em muitas chamadas, por que analisamos percentis em vez da média, e onde essa abordagem funciona bem e onde falha.

Abordaremos os seguintes tópicos:

- O que é latência voice-to-voice?
- Por que essa latência é importante?
- Para onde vai o tempo?
- Abordagem 1: Usar os logs no servidor
- Abordagem 2: Adicionar timestamps em cada etapa
- Abordagem 3: Gravar a chamada em uma única linha do tempo
- Automatizando a medição em muitas chamadas
- Por que olhamos para percentis e não para a média?
- Onde funciona bem e onde falha

## O que é latência voice-to-voice?

Um **[agente de voz](/blog/system-design-agente-de-voz-tempo-real)** é um sistema de IA com o qual conversamos usando nossa voz e que nos responde usando sua própria voz. Um agente de suporte em uma ligação telefônica é um bom exemplo.

**Latência** é o tempo de espera entre uma ação e o seu resultado.

**Latência voice-to-voice é o tempo decorrido desde o momento em que o usuário para de falar até o momento em que o usuário ouve o primeiro som da resposta do agente.**

A melhor maneira de aprender isso é usando um exemplo.

Digamos que ligamos para o agente de voz de uma pizzaria e dizemos:

```text
"Eu quero uma pizza grande de queijo."
```

Terminamos a palavra "queijo" e ficamos em silêncio. Então esperamos. Depois de algum tempo, ouvimos o agente dizer "Claro, uma pizza grande de queijo."

O intervalo de silêncio entre o fim da nossa palavra "queijo" e o primeiro som de "Claro" é a latência voice-to-voice.

```text
Usuário falando: [Eu quero uma pizza grande de queijo.]
                                                      |<-- intervalo -->|
Agente falando:                                                         [Claro, uma pizza grande...]
```

Aqui, podemos notar duas coisas:

- O ponto inicial é o fim da voz do usuário, e não o momento em que o agente decidiu que o usuário havia terminado.
- O ponto final é o primeiro som que chega ao ouvido do usuário, e não o momento em que o agente criou a resposta. Contamos apenas até o primeiro som, porque [o usuário deixa de esperar assim que o agente começa a falar](/blog/time-to-first-audio-agentes-voz).

Se escolhermos o ponto inicial errado ou o ponto final errado, obteremos um número incorreto. Veremos isso em detalhes.

## Por que essa latência é importante?

Quando dois humanos conversam, o intervalo entre uma pessoa terminar de falar e a outra começar é muito curto. Um estudo muito conhecido sobre conversas em dez idiomas descobriu que esse intervalo costuma ser de apenas cerca de 200 milissegundos, o que equivale a um quinto de segundo.

Portanto, nosso cérebro espera uma resposta rápida também de um agente de voz.

Quando um agente de voz demora demais, o usuário começa a sentir que há algo errado. O usuário diz "Alô?", ou começa a falar novamente, e agora ambos estão falando ao mesmo tempo. A conversa se quebra.

Por isso, as equipes que desenvolvem agentes de voz acompanham esse número de perto. E, para melhorar um número, precisamos primeiro medi-lo corretamente.

## Para onde vai o tempo?

Antes de partir para a medição, precisamos saber o que acontece dentro de um agente de voz entre o fim da nossa voz e o início da resposta dele.

Um agente de voz comum funciona como uma [cadeia de etapas](/blog/arquitetura-cascata-vs-speech-to-speech):

- **Speech-to-Text (STT):** converte nossa voz em texto.
- **LLM (Large Language Model):** lê o texto e escreve o texto da resposta.
- **Text-to-Speech (TTS):** converte o texto da resposta em voz.

No entanto, o tempo não é gasto apenas nessas três etapas. Vamos ver a jornada completa de um turno, com alguns números de exemplo apenas para facilitar o entendimento:

```text
Usuário para de falar
        ↓
Áudio viaja do telefone até o servidor                       50 ms
        ↓
Agente aguarda em silêncio para ter certeza de que acabou    500 ms
        ↓
STT entrega o texto final                                    100 ms
        ↓
LLM gera a primeira parte da resposta                        300 ms
        ↓
TTS gera o primeiro trecho de áudio                          150 ms
        ↓
Áudio viaja do servidor até o telefone                       50 ms
        ↓
Telefone faz buffer do áudio antes de reproduzi-lo           50 ms
        ↓
Usuário ouve o primeiro som
```

Total = 50 + 500 + 100 + 300 + 150 + 50 + 50 = 1200 milissegundos.

Aqui, podemos ver que a latência voice-to-voice é a soma de todas essas etapas, e não apenas dos modelos de IA.

Temos um artigo detalhado sobre [como construir um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica como dividir esse total entre cada etapa.

Duas etapas aqui precisam de uma pequena explicação.

**A espera em silêncio:** o agente não tem como saber que o usuário terminou no instante exato em que a voz para. O usuário pode estar apenas respirando. Por isso, o agente aguarda algum tempo de silêncio antes de decidir que o turno acabou. Essa decisão é chamada de **[endpointing](/blog/turn-taking-em-agentes-de-voz)**. Essa espera costuma ser uma das maiores parcelas do total e também é a parte que uma medição errada deixa passar com mais facilidade.

Temos um artigo detalhado sobre [como o endpointing decide quando o usuário terminou de falar](/blog/endpointing-em-agentes-de-voz) que explica essa espera passo a passo.

**O buffer no telefone:** o áudio trafega pela internet em pequenos pedaços, e esses pedaços não chegam em uma velocidade perfeitamente uniforme. Assim, o telefone mantém alguns pedaços em uma pequena área de espera antes de reproduzi-los, para que o som não falhe. Essa área de espera é chamada de [**jitter buffer**](https://outcomeschool.com/blog/jitter-buffer). Ela adiciona um pequeno atraso.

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

Agora, a pergunta é: como medimos esse total corretamente? Vamos analisar as abordagens uma por uma.

## Abordagem 1: Usar os logs no servidor

Nosso servidor já grava logs. Portanto, a primeira ideia é usá-los.

O servidor registra uma linha de log quando o agente decide que o usuário terminou. Depois, registra outra linha de log quando o primeiro trecho do áudio de resposta sai do servidor.

```text
10:15:02.300  Fim do turno do usuário detectado
10:15:02.850  Primeiro áudio de resposta enviado
```

Aqui, a diferença é de 550 milissegundos. Parece ótimo.

Mas esse número está errado. Vamos ver por quê.

- O log inicia o cronômetro quando o agente decidiu que o usuário havia terminado, e não quando o usuário realmente parou de falar. Assim, a espera em silêncio de 500 ms não é contabilizada. Além disso, os 50 ms que o áudio levou para chegar ao servidor também não são contabilizados.
- O log para o cronômetro quando o áudio sai do servidor, e não quando o usuário o ouve. Assim, os 50 ms no caminho de volta e os 50 ms no buffer do telefone não entram na conta.

No nosso exemplo, a latência real é de 1200 ms, mas o log do servidor diz 550 ms. Isso significa que o log do servidor esconde mais da metade do tempo de espera.

O problema dessa abordagem é que ela mede apenas a parte da jornada que acontece dentro do servidor. Vamos ver como a próxima abordagem tenta resolver esse problema.

## Abordagem 2: Adicionar timestamps em cada etapa

Agora, podemos [adicionar um timestamp em cada etapa da jornada](/blog/observabilidade-em-agentes-de-ia), incluindo no telefone do usuário.

O telefone registra o horário em que a voz do usuário termina. O servidor registra o horário em cada etapa. O telefone registra novamente o horário em que o primeiro som de resposta é reproduzido.

Essa abordagem é útil para uma coisa: ela nos diz quanto tempo cada etapa leva. Se o LLM ficar lento de repente, conseguimos perceber imediatamente.

Mas existe um problema. O telefone e o servidor têm dois relógios diferentes. Esses relógios nunca estão perfeitamente sincronizados. O relógio do telefone pode estar adiantado ou atrasado em relação ao relógio do servidor em dezenas de milissegundos, ou até mais.

Digamos que o relógio do telefone esteja 80 ms adiantado em relação ao relógio do servidor. Quando subtraímos um horário do telefone de um horário do servidor para descobrir quanto tempo uma etapa levou, obtemos um erro de 80 ms no resultado, e o resultado não mostra que esse erro existe.

Há mais um problema. Mesmo o total, que usa apenas os dois horários registrados no telefone, não é exato.

- "Quando a voz do usuário termina" não é fácil para o telefone saber com precisão. O telefone precisa usar seu próprio detector de silêncio e marca o fim um pouco tarde ou um pouco cedo demais.
- "Quando o primeiro som de resposta toca" também não é exato. O aplicativo registra o horário em que entrega o áudio ao alto-falante, mas o sistema de áudio do telefone adiciona seu próprio pequeno atraso antes de o som realmente sair.

O problema dessa abordagem é que os timestamps por etapa vêm de relógios diferentes, e os pontos de início e fim do total continuam sem ser exatos. Vamos ver como a próxima abordagem resolve isso.

## Abordagem 3: Gravar a chamada em uma única linha do tempo

É aqui que entra a **gravação em dois canais**.

A ideia é gravar toda a conversa, exatamente como o usuário a ouve, em um único arquivo de áudio com dois canais.

- O **canal esquerdo** contém a voz do usuário.
- O **canal direito** contém a voz do agente, exatamente como ela é reproduzida no lado do usuário.

Agora, ambas as vozes estão na mesma linha do tempo, gravadas pelo mesmo relógio. Assim, não existe diferença entre dois relógios.

```text
Esquerdo (usuário): ~~~~~~~~~~~~~~~~~~~~~~~______________________________
Direito  (agente):  _____________________________________~~~~~~~~~~~~~~~~
                                           ^             ^
                                    usuário para   agente começa
```

Aqui, `~` significa som e `_` significa silêncio.

Agora, a medição é simples:

**Etapa 1:** Encontre o momento em que a voz do usuário termina no canal esquerdo.

**Etapa 2:** Encontre o momento em que a voz do agente começa no canal direito.

**Etapa 3:** Subtraia o primeiro momento do segundo momento.

Digamos que a voz do usuário termine em 4,20 segundos no arquivo e a voz do agente comece em 5,40 segundos. Então a latência voice-to-voice é 5,40 − 4,20 = 1,20 segundo, o que equivale a 1200 milissegundos.

Mais um ponto importante a notar. Fazemos a medição na gravação depois que a chamada terminou. Portanto, podemos olhar para o áudio tanto antes quanto depois de qualquer instante. Não precisamos ficar esperando em silêncio para ter certeza de que o usuário terminou, como o agente fez durante a chamada ao vivo. Podemos encontrar onde a voz do usuário realmente terminou com muito mais precisão.

Essa abordagem captura cada parte da jornada:

- O tempo de viagem em ambas as direções.
- A espera em silêncio.
- O tempo gasto por todos os modelos de IA.
- O buffer no telefone.

É por isso que essa abordagem fornece a medição mais próxima daquilo que o usuário realmente vivencia.

Na prática, as equipes obtêm essa gravação de duas formas. Elas gravam a chamada no dispositivo do usuário. Ou fazem uma chamada de teste a partir de um computador que reproduz uma voz gravada do usuário na chamada e grava o que volta. Em seguida, abrem a gravação em um editor de áudio e leem o intervalo visualmente nas ondas sonoras.

Analisar visualmente funciona para algumas chamadas. Porém, não podemos fazer isso para milhares de turnos. Agora, vamos automatizar esse processo.

## Automatizando a medição em muitas chamadas

Para automatizar, precisamos de um programa capaz de identificar onde há fala e onde há silêncio. Esse tipo de programa é chamado de **Voice Activity Detector (VAD)**. Ele analisa pequenos pedaços de áudio, por exemplo de 20 milissegundos cada, e classifica cada trecho como "fala" ou "sem fala". Os detectores de silêncio que vimos anteriormente também são VADs.

Executamos o VAD em cada canal separadamente. Depois, para cada turno, encontramos o fim da fala do usuário e o início da próxima fala do agente.

Podemos escrever o código da seguinte forma:

```python
def measure_latencies(user_speech, agent_speech):
    latencies = []
    for user_start, user_end in user_speech:
        for agent_start, agent_end in agent_speech:
            if agent_start > user_end:
                latencies.append(round(agent_start - user_end, 2))
                break
    return latencies
```

Aqui, temos:

- `user_speech`: a lista de segmentos de fala `(início, fim)` em segundos que o VAD encontrou no canal esquerdo.
- `agent_speech`: a lista de segmentos de fala `(início, fim)` em segundos que o VAD encontrou no canal direito.
- Para cada segmento do usuário, buscamos o primeiro segmento do agente que começa após o fim da fala do usuário.
- A diferença entre os dois é a latência voice-to-voice daquele turno.

Digamos que o VAD nos entregue os seguintes dados:

```python
user_speech = [(0.5, 2.1), (6.0, 8.3)]
agent_speech = [(3.0, 5.2), (9.1, 11.0)]

print(measure_latencies(user_speech, agent_speech))
```

Isso imprimirá o seguinte resultado:

```text
[0.9, 0.8]
```

Assim, o primeiro turno levou 900 ms e o segundo turno levou 800 ms.

Esse código foi mantido simples. Uma versão real precisa lidar com alguns casos adicionais. O usuário pode fazer uma pausa no meio de uma frase, de modo que dois segmentos do usuário separados por um intervalo curto precisam ser unidos em um único turno. O usuário também pode [interromper o agente](/blog/o-que-e-barge-in-agentes-de-voz), e esses turnos precisam ser ignorados, pois não existe um intervalo limpo para medir.

Agora, podemos executar isso em centenas de [chamadas de teste](/blog/avaliacao-de-agentes-de-voz) todos os dias e obter uma grande lista de medições de latência.

**Fique atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Por que olhamos para percentis e não para a média?

Agora temos muitos números. A próxima grande pergunta é: como resumimos todos eles em um único indicador?

A primeira ideia é a média. Porém, a média mistura os turnos rápidos e os turnos lentos em um só número que não descreve bem nenhum dos dois.

Digamos que medimos 10 turnos e obtivemos estes valores em milissegundos, ordenados do menor para o maior:

```text
700, 750, 800, 800, 850, 900, 950, 1000, 1100, 2400
```

A média é 10250 / 10 = 1025 ms.

Mas observe os números. A maioria dos turnos está igual ou abaixo de 1000 ms, então a média faz o turno normal parecer mais lento do que realmente é. Ao mesmo tempo, o último turno levou 2400 ms. Aquele usuário esperou quase dois segundos e meio em silêncio, e a média não nos informa absolutamente nada sobre esse usuário.

Por isso, usamos o **percentil**.

**Um percentil nos diz o valor abaixo do qual uma determinada porcentagem das nossas medições se encontra.**

- **p50** (também chamado de mediana): metade dos turnos é mais rápida que esse valor. Aqui, os dois valores centrais são 850 e 900, então p50 = (850 + 900) / 2 = 875 ms.
- **p90**: 90 por cento dos turnos são tão rápidos quanto esse valor ou mais rápidos. Aqui, 9 de 10 turnos estão em 1100 ms ou menos, logo p90 = 1100 ms.
- **p95** e **p99**: seguem a mesma ideia para 95 por cento e 99 por cento. Precisamos de muito mais turnos para calculá-los com confiabilidade.

O p50 mostra a experiência típica. O p90, o p95 e o p99 mostram o quão lentos são os turnos mais demorados. Em testes reais, medimos milhares de turnos, de forma que o p95 e o p99 revelam claramente casos como o turno de 2400 ms.

Um agente de voz com um bom p50, mas um p99 muito ruim, ainda faz alguns usuários sentirem que foram ignorados. Por isso, as equipes acompanham o p50 junto com um percentil alto como o p95, buscando reduzir ambos.

Se você quiser se aprofundar em Métricas de Desempenho de Inferência de LLMs, Monitoramento e Logging, e como Projetar um Agente de Voz em IA em Tempo Real, nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School cobre tudo de ponta a ponta.

## Onde funciona bem e onde falha

**Onde funciona bem:**

- A gravação em dois canais mede o que o usuário vivencia, do fim da voz do usuário ao primeiro som no ouvido do usuário.
- Usa um único relógio, eliminando erros causados por relógios fora de sincronia.
- Funciona da mesma forma para qualquer agente de voz, seja usando etapas separadas de STT, LLM e TTS ou um único modelo speech-to-speech.
- Quando combinamos essa abordagem com os timestamps da Abordagem 2, obtemos tanto o total real quanto o tempo gasto por cada etapa.

**Onde falha:**

- O próprio VAD não é perfeito. Uma última palavra falada baixo ou uma respiração no final pode deslocar o ponto final detectado em dezenas de milissegundos.
- Ruído de fundo no canal do usuário pode parecer fala, gerando medições incorretas.
- Se o agente começar com uma [expressão de preenchimento](/blog/filler-phrases-latencia-agentes-voz) curta como "Hmm" antes da resposta real, precisamos decidir qual som conta como o início da resposta.
- Chamadas de teste feitas a partir de um computador normalmente rodam em uma rede limpa. Muitos usuários reais ligam de redes móveis fracas, portanto os números reais costumam ser piores do que os números dos testes.

Agora já entendemos como a latência voice-to-voice de um agente de voz é medida, onde o tempo é gasto e por que analisamos percentis ao longo de muitos turnos.

## Perguntas Frequentes

### Onde o cronômetro começa e para na latência voice-to-voice?

O cronômetro começa no fim da voz do usuário, e não no momento em que o agente decide que o usuário terminou. Ele para no primeiro som da resposta que chega ao ouvido do usuário, e não no momento em que o agente cria a resposta. Se escolhermos o ponto inicial errado ou o ponto final errado, obtemos um número incorreto.

### Qual parte de um agente de voz adiciona mais latência?

A espera em silêncio costuma ser uma das maiores parcelas do total. O agente não pode saber se o usuário terminou no instante em que a voz para, pois o usuário pode estar apenas respirando, então ele aguarda um pouco de silêncio primeiro. Essa espera também é a parte que uma medição incorreta deixa passar com mais facilidade.

### Podemos usar um relógio no telefone e outro no servidor?

Não para resultados exatos. O telefone e o servidor possuem dois relógios diferentes que nunca estão perfeitamente sincronizados, podendo divergir em dezenas de milissegundos ou mais. Quando subtraímos um horário do telefone de um horário do servidor, o resultado carrega esse erro sem torná-lo visível. Uma gravação em dois canais evita esse problema usando apenas um relógio.

### Uma gravação em dois canais é útil para um modelo speech-to-speech?

Sim. A gravação em dois canais funciona exatamente da mesma maneira para qualquer agente de voz, seja usando etapas separadas de STT, LLM e TTS ou um único modelo speech-to-speech. Ela observa apenas o fim da voz do usuário e o início da voz do agente em uma única linha do tempo.

### Por que os números de chamadas de teste costumam ser melhores que os números de usuários reais?

Chamadas de teste feitas a partir de um computador geralmente rodam em uma rede limpa e estável. Muitos usuários reais ligam de redes móveis fracas ou instáveis, o que faz com que os números em produção costumem ser piores do que os números obtidos em teste.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/voice-to-voice-latency).
