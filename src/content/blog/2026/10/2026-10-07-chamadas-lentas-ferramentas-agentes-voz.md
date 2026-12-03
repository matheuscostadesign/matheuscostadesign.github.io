---
title: "Chamadas Lentas de Ferramentas em Agentes de Voz: como manter a conversa fluida durante esperas"
description: "Veja como agentes de voz ocultam a demora de ferramentas lentas com frases curtas, avisos de progresso, tarefas em segundo plano e execução antecipada."
slug: chamadas-lentas-ferramentas-agentes-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/slow-tool-calls-in-voice-agents.webp
imageCaption: "Ilustração conceitual de um agente de voz em IA mantendo a conversa fluida durante chamadas lentas de ferramentas"
comments: true
---

Um agente de voz oculta a demora de uma chamada lenta de ferramenta nunca deixando a linha ficar em silêncio. Ele fala uma frase curta enquanto a ferramenta é executada, oferece atualizações de progresso durante uma espera longa, mantém a conversa acontecendo enquanto a ferramenta trabalha em segundo plano e inicia a ferramenta antecipadamente para que haja menos atraso a esconder.

Neste artigo, vamos aprender como um agente de voz esconde o atraso de uma chamada lenta de ferramenta. Também veremos por que uma chamada lenta prejudica tanto uma ligação de voz, como o agente diz uma frase curta imediatamente, como fornece atualizações de progresso durante uma espera longa, como continua conversando enquanto a ferramenta roda em segundo plano, como inicia a ferramenta mais cedo para reduzir o próprio atraso e o que diz quando a ferramenta demora demais.

Vamos cobrir os seguintes tópicos:

- O problema: uma chamada lenta de ferramenta em uma ligação de voz
- O que é uma chamada de ferramenta em um agente de voz?
- Técnica 1: Falar uma frase curta imediatamente
- Técnica 2: Atualizações de progresso durante uma espera longa
- Técnica 3: Continuar conversando enquanto a ferramenta roda em segundo plano
- Técnica 4: Iniciar a ferramenta antecipadamente
- Técnica 5: Tornar a própria ferramenta mais rápida
- E se a ferramenta demorar tempo demais?
- Juntando tudo no código

## O problema: uma chamada lenta de ferramenta em uma ligação de voz

Um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) é um agente de IA com o qual conversamos usando a nossa voz, e ele responde também por voz. Muitos agentes de voz funcionam como um [pipeline de três etapas](/blog/arquitetura-cascata-vs-speech-to-speech):

- **Speech-to-Text (STT):** transforma o que o usuário disse em texto.
- **LLM (Large Language Model):** lê esse texto e decide qual será a resposta.
- **Text-to-Speech (TTS):** transforma o texto da resposta novamente em voz.

Um bom agente de voz costuma ter como meta [responder em cerca de um segundo](/blog/orcamento-de-latencia-agentes-de-voz). As pessoas estão acostumadas a respostas rápidas em uma conversa, então cada segundo extra de espera é fácil de notar.

Agora, imagine que o usuário pergunta:

"Você pode verificar se o meu voo AI 101 para Délhi está no horário?"

O agente não consegue responder isso de memória. Ele precisa consultar o sistema da companhia aérea. Essa busca pode levar dois, três ou até dez segundos.

Em uma tela de chat, alguns segundos de espera não são um problema, porque conseguimos ver um indicador de carregamento. Em uma chamada de voz, não existe indicador visual. Existe apenas silêncio.

E o silêncio em uma ligação telefônica tem um significado claro para nós. Depois de dois ou três segundos de silêncio, o usuário começa a pensar:

- "A ligação caiu?"
- "Ele me ouviu?"

Então, o usuário diz "Alô?" ou repete a pergunta. Agora, o agente ouve essa nova fala, fica confuso e toda a conversa se desorganiza.

Portanto, o verdadeiro problema não é o atraso em si. O verdadeiro problema é o silêncio que esse atraso cria.

## O que é uma chamada de ferramenta em um agente de voz?

Antes de mergulharmos nas técnicas, precisamos entender o que é uma chamada de ferramenta (tool call).

**Uma chamada de ferramenta acontece quando o agente executa algum código fora do LLM — como consultar um banco de dados ou chamar outro serviço — para obter informações ou realizar uma ação.**

O LLM nunca executa a ferramenta por conta própria. O LLM apenas [recomenda qual ferramenta usar e com quais parâmetros de entrada](/blog/function-calling-em-llms-como-funciona). O nosso código — que chamamos de agente — executa a ferramenta e [devolve o resultado para o LLM](/blog/loop-de-agente-de-ia). Em seguida, o LLM usa esse resultado para escrever a resposta final. Temos um artigo detalhado sobre [como funciona o function calling em um agente de voz em IA](/blog/function-calling-em-agentes-de-voz) que explica isso passo a passo.

Para o nosso exemplo do voo, o fluxo fica assim:

```text
Usuário: "Meu voo AI 101 para Délhi está no horário?"
        ↓
LLM recomenda: check_flight_status(flight="AI 101")
        ↓
Agente executa a ferramenta (isso leva 3 segundos)
        ↓
Resultado da ferramenta: { "status": "delayed", "new_time": "6:40 PM" }
        ↓
LLM escreve: "Seu voo está atrasado. Agora ele parte às 18h40."
        ↓
TTS fala a resposta
```

Aqui, podemos ver que os 3 segundos da ferramenta são somados ao atraso normal de STT, LLM e TTS. É esse atraso que precisamos ocultar.

Agora, vamos aprender as técnicas uma por uma.

## Técnica 1: Falar uma frase curta imediatamente

A primeira técnica — e a mais simples — é dizer algo assim que o agente percebe que precisa usar uma ferramenta.

Vamos pensar no exemplo de um atendente em um balcão de ajuda. Quando perguntamos sobre o nosso voo, a pessoa não fica nos encarando em silêncio enquanto digita. Ela diz: "Claro, deixe-me verificar isso para você", e então começa a digitar. Essas poucas palavras nos dizem que ela nos ouviu e que já está trabalhando na solicitação.

Um agente de voz pode fazer exatamente o mesmo. Existem duas formas comuns de implementar isso.

**Forma 1: O LLM escreve uma frase curta junto com a chamada da ferramenta.**

Nós dizemos ao LLM em [suas instruções](/blog/system-prompt-para-agentes-de-voz): "Antes de chamar qualquer ferramenta, primeiro diga uma frase curta para o usuário." Assim, na mesma resposta, o LLM produz uma frase curta como "Claro, deixe-me verificar o seu voo." junto com a chamada de ferramenta. O agente envia a frase imediatamente para o TTS e executa a ferramenta ao mesmo tempo.

**Vantagem:** a frase combina com o pedido. Para um voo, ele diz "deixe-me verificar o seu voo". Para um reembolso, ele diz "deixe-me consultar o seu reembolso".

**Desvantagem:** ouvimos essa frase somente depois que o LLM começa a gerar o texto e o TTS o transforma em voz, então ela chega um pouco mais tarde do que uma frase pronta.

**Forma 2: O agente reproduz uma frase pronta.**

O agente mantém uma pequena lista de frases prontas, como "Um momento, por favor." ou "Deixe-me consultar isso." O áudio dessas frases já está previamente gerado, então o agente consegue reproduzir uma delas instantaneamente assim que o LLM recomenda uma ferramenta.

**Vantagem:** é a opção mais rápida, pois nenhum trabalho extra de LLM ou TTS é necessário naquele instante.

**Desvantagem:** as mesmas poucas frases se repetem e podem soar robóticas depois de algum tempo. Por isso, precisamos alternar entre várias opções diferentes.

De qualquer uma das formas, o usuário [ouve uma voz rapidamente](/blog/time-to-first-audio-agentes-voz) e o silêncio desaparece.

**Observação:** se uma ferramenta normalmente responde em uma fração de segundo, o agente pode pular a frase curta. Caso contrário, o usuário ouve "Um momento, por favor." seguido imediatamente pela resposta, o que soa estranho.

Temos um artigo detalhado sobre [como filler phrases ocultam a latência em um agente de voz](/blog/filler-phrases-latencia-agentes-voz) que explica esse tema em profundidade.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estes cargos:

- Engenheiro de IA (AI Engineer)
- Forward Deployed Engineer
- Engenheiro de Agentes de IA (AI Agent Engineer)
- Harness Engineer
- Engenheiro de IA de Voz (Voice AI Engineer)
- Arquiteto de IA (AI Architect)
- Engenheiro de LLM (LLM Engineer)
- Engenheiro de Inferência de LLM (LLM Inference Engineer)
- Engenheiro de IA Generativa (Gen AI Engineer)
- Engenheiro de MLOps (MLOps Engineer)
- Engenheiro de ML (ML Engineer)
- Engenheiro de Deep Learning (Deep Learning Engineer)

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Técnica 2: Atualizações de progresso durante uma espera longa

A Técnica 1 funciona muito bem quando a ferramenta leva 2 ou 3 segundos. Porém, algumas ferramentas demoram bem mais. Por exemplo, reservar uma passagem ou consultar uma lista extensa de registros pode levar 10 segundos ou mais.

O problema de falar apenas uma frase curta é que, depois de "Deixe-me verificar isso para você", ainda podem restar 8 segundos de silêncio. O problema do silêncio volta a acontecer.

É aí que entra a atualização de progresso para salvar a experiência.

**Uma atualização de progresso é uma frase curta que o agente fala em intervalos definidos durante uma espera longa, para avisar o usuário de que o trabalho ainda está em andamento.**

O agente utiliza um temporizador simples. A ideia funciona como na tabela abaixo:

| Tempo desde o início da ferramenta | O que o agente diz |
| --- | --- |
| 0 segundos | "Claro, deixe-me verificar o seu voo." |
| 4 segundos | "Ainda estou verificando, está levando um instante." |
| 8 segundos | "Quase lá, obrigado por aguardar." |

Aqui, podemos notar que cada frase é diferente. Se o agente disser a mesma frase repetidamente, o resultado soa mecânico e cansativo.

Se a ferramenta terminar aos 5 segundos, o agente interrompe o temporizador e fala a resposta real. As frases posteriores nunca chegam a ser ditas.

Alguns agentes de voz também reproduzem um som ambiente suave durante a espera, como o som discreto de digitação no teclado. Isso funciona como uma música de espera. Avisa ao usuário que a linha continua ativa. No entanto, precisa ser baixo e simples, caso contrário se torna irritante.

**Observação:** se o agente já souber de antemão que uma ferramenta é sempre lenta, ele pode avisar isso logo no começo: "Isso costuma levar cerca de 10 segundos." Quando o usuário sabe quanto tempo vai esperar, a espera geralmente parece mais curta.

## Técnica 3: Continuar conversando enquanto a ferramenta roda em segundo plano

Nas duas primeiras técnicas, o agente fala enquanto aguarda, mas a conversa continua pausada. O usuário não pode perguntar mais nada até que a ferramenta termine.

Agora, vamos entender uma abordagem melhor. Nessa abordagem, o agente inicia a ferramenta em segundo plano e continua conversando com o usuário. Quando o resultado chega, o agente traz essa informação para a conversa.

Veja um exemplo:

```text
Usuário: "Reserve uma mesa para dois às 20h."
Agente:  "Claro, estou reservando sua mesa agora."
        ↓
(a ferramenta de reserva inicia em segundo plano e leva 10 segundos)
        ↓
Agente:  "Enquanto faço isso, posso enviar a confirmação por mensagem de texto?"
Usuário: "Sim, por favor."
Agente:  "Perfeito, vou enviar para você."
        ↓
(a ferramenta de reserva termina)
        ↓
Agente:  "Sua mesa para dois às 20h está reservada. A mensagem já está a caminho."
```

Aqui, podemos ver que o usuário nunca espera em silêncio. Os 10 segundos da reserva são preenchidos com uma pergunta e uma resposta úteis, e não com espera vazia.

Para que isso funcione, o agente precisa fazer duas coisas:

- Ele não pode bloquear a conversa enquanto a ferramenta está rodando. Nosso código inicia a ferramenta como uma tarefa separada e permite que o LLM continue respondendo ao usuário.
- Quando o resultado chega, ele precisa adicionar esse resultado ao contexto da conversa. Então, o LLM informa o usuário no momento certo, depois de terminar a frase que está falando.

Algumas APIs de modelos de voz em tempo real oferecem suporte direto a isso. O modelo consegue continuar conversando com o usuário enquanto uma chamada de ferramenta ainda aguarda o retorno.

**Vantagem:** é a experiência mais natural de todas, porque a conversa nunca para.

**Desvantagem:** é mais difícil de construir. O agente precisa lembrar quais ferramentas ainda estão em execução, e o LLM não pode inventar um resultado que ainda não chegou. Se o usuário perguntar antes da hora, o LLM precisa dizer que ainda está aguardando.

## Técnica 4: Iniciar a ferramenta antecipadamente

Até agora, todas as técnicas ocultam o atraso. Agora, vamos ver como podemos diminuir o próprio atraso.

Normalmente, o agente [espera o usuário terminar de falar](/blog/turn-taking-em-agentes-de-voz). Em seguida, o STT entrega o texto completo, o LLM lê esse texto e só então a ferramenta começa a rodar.

Mas, muitas vezes, já fica claro qual ferramenta será necessária bem antes de o usuário concluir a frase.

Suponha que o usuário diga:

"Você pode verificar o meu voo AI 101... acho que ele sai por volta das seis..."

O STT entrega o texto ao agente aos poucos enquanto o usuário ainda está falando. O agente pode [mostrar esse texto parcial ao LLM](/blog/geracao-especulativa-agentes-de-voz). No momento em que o usuário já disse "verificar o meu voo AI 101", o LLM já sabe que precisa da ferramenta de status de voo com a entrada "AI 101". O restante da frase não muda qual ferramenta será usada.

Assim, o agente pode iniciar a ferramenta antes, enquanto o usuário ainda fala. Isso se chama **execução especulativa (speculative execution)**, que significa fazer o trabalho antes de termos certeza absoluta de que vamos precisar dele, porque é muito provável que precisemos.

O fluxo fica assim:

```text
Usuário ainda falando: "verificar o meu voo AI 101..."
        ↓
Agente inicia check_flight_status(flight="AI 101") antecipadamente
        ↓
Usuário termina de falar
        ↓
Resultado da ferramenta já está pronto ou quase pronto
        ↓
Agente responde quase sem nenhuma espera
```

Aqui, a ferramenta roda durante o tempo em que o usuário ainda está falando. Assim, grande parte do atraso desaparece. E, se a frase completa acabar exigindo uma ferramenta diferente, o agente simplesmente descarta o resultado antecipado.

**Muito importante:** só devemos iniciar uma ferramenta antecipadamente quando executá-la à toa não causa nenhum dano. Ler dados é seguro. Verificar o status de um voo é seguro, pois, se não precisarmos do resultado, basta descartá-lo. Porém, reservar uma passagem, enviar dinheiro ou cancelar um pedido não é seguro. Se o usuário disser "reserve uma passagem... ah, não, espera, não reserve", nunca podemos ter feito a reserva antes da hora. Portanto, usamos execução especulativa apenas para ferramentas que leem dados e não alteram nada.

Se você quiser se aprofundar em uso de ferramentas em Agentes, em como projetar um Agente de Voz em IA em Tempo Real e em construir um AI Coding Agent do zero, tudo isso faz parte do [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Técnica 5: Tornar a própria ferramenta mais rápida

Também devemos tornar a própria ferramenta mais rápida sempre que possível. Algumas formas comuns incluem:

- **Fazer cache dos resultados:** se muitos usuários perguntam a mesma coisa, como o horário de funcionamento da loja hoje, o agente guarda a resposta por algum tempo e a reutiliza em vez de chamar a ferramenta novamente.
- **Carregar dados no início da ligação:** se o usuário está ligando sobre a conta dele, o agente pode carregar os detalhes da conta assim que a chamada começa, antes mesmo de o usuário perguntar.
- **Executar ferramentas em paralelo:** se o agente precisa de duas ferramentas, como o status do voo e a previsão do tempo no destino, ele executa ambas ao mesmo tempo em vez de uma depois da outra.

Cada uma dessas medidas remove alguns segundos da espera, deixando menos atraso para ocultar.

## E se a ferramenta demorar tempo demais?

Às vezes, a ferramenta está tão lenta que atualizações de progresso não bastam.

Por isso, o agente precisa ter um **timeout**, que é um limite de tempo após o qual ele para de esperar.

Quando o timeout é atingido, o agente não pode simplesmente ficar em silêncio ou dizer "Erro". Ele precisa avisar o usuário com honestidade e oferecer um caminho adiante. Por exemplo:

- "O sistema da companhia aérea não está respondendo no momento. Posso enviar o status por mensagem de texto assim que eu conseguir a informação?"
- "Isso está demorando mais do que o normal. Você gostaria que eu continuasse tentando ou posso ajudar com outra coisa?"

Aqui, podemos ver que o agente transforma uma falha em um próximo passo claro, para que o usuário saiba exatamente o que está acontecendo.

**Fique por dentro:** inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto no seu e-mail.

## Juntando tudo no código

Agora, vamos ver uma versão simples da Técnica 1, da Técnica 2 e do timeout trabalhando juntos em Python. Para facilitar o entendimento, vamos manter o exemplo enxuto.

```python
import asyncio
import random

QUICK_LINES = ["Claro, deixe-me verificar isso.", "Um momento, por favor.", "Vou consultar isso agora."]
PROGRESS_LINES = ["Ainda estou verificando.", "Quase lá, obrigado por aguardar."]

async def run_tool_with_cover(tool, args, speak):
    task = asyncio.create_task(tool(**args))

    await speak(random.choice(QUICK_LINES))

    for line in PROGRESS_LINES:
        done, _ = await asyncio.wait({task}, timeout=4)
        if done:
            return task.result()
        await speak(line)

    done, _ = await asyncio.wait({task}, timeout=4)
    if done:
        return task.result()
    task.cancel()
    return None
```

Aqui, temos:

- `QUICK_LINES` e `PROGRESS_LINES`, que são as frases prontas que o agente pode falar.
- `speak`, que é uma função responsável por enviar uma frase para o TTS e reproduzi-la para o usuário.
- `asyncio.create_task(...)`, que inicia a ferramenta como uma tarefa separada. Nós a iniciamos primeiro para que a ferramenta já esteja rodando enquanto o agente fala a frase curta.
- `asyncio.wait({task}, timeout=4)`, que aguarda a ferramenta por no máximo 4 segundos. Se a ferramenta terminar, devolvemos o resultado imediatamente. Se não terminar, falamos a próxima frase de progresso.
- Ao final, se a ferramenta ainda não tiver terminado após cerca de 12 segundos de espera, nós a cancelamos e retornamos `None`.

Agora, vamos ver como o agente utiliza essa função:

```python
result = await run_tool_with_cover(check_flight_status, {"flight": "AI 101"}, speak)

if result is None:
    await speak("O sistema da companhia aérea não está respondendo no momento. "
                "Gostaria que eu tentasse novamente?")
else:
    reply = await llm_reply_with_tool_result(result)
    await speak(reply)
```

Aqui, vemos que o agente sempre diz alguma coisa. Se a ferramenta for rápida, o usuário ouve uma frase curta e logo depois a resposta. Se a ferramenta for lenta, o usuário ouve atualizações de progresso. Se a ferramenta demorar demais, o usuário recebe uma mensagem honesta com um próximo passo claro.

Agora já ficou claro como um agente de voz oculta a demora de uma chamada lenta de ferramenta e qual técnica se encaixa melhor em cada tipo de ferramenta.

## Perguntas Frequentes

### Um agente de voz deve falar uma frase curta antes de toda chamada de ferramenta?

Não. Se uma ferramenta normalmente retorna em uma fração de segundo, o agente pode pular a frase curta. Caso contrário, o usuário ouve "Um momento, por favor." seguido imediatamente pela resposta, o que soa estranho. A frase curta é útil quando a ferramenta leva alguns segundos e a linha ficaria em silêncio sem ela.

### Falar enquanto a ferramenta roda torna a chamada de ferramenta mais rápida?

Não. Uma frase curta, atualizações de progresso e continuar conversando enquanto a ferramenta roda em segundo plano apenas ocultam o atraso. Eles não diminuem o tempo real de execução. Para reduzir o atraso em si, o agente pode iniciar a ferramenta antecipadamente, fazer cache dos resultados, carregar dados no início da ligação e executar ferramentas em paralelo.

### Quais ferramentas são seguras para iniciar antecipadamente em um agente de voz?

Apenas ferramentas que leem dados e não alteram nada, como consultar o status de um voo. Se o resultado antecipado não for necessário, o agente simplesmente o descarta. Ferramentas que reservam uma passagem, enviam dinheiro ou cancelam um pedido nunca devem ser iniciadas antes da hora, porque o usuário ainda pode mudar de ideia antes de terminar a frase.

### O que um agente de voz deve dizer se o usuário perguntar sobre um resultado que ainda não chegou?

Ele deve dizer que ainda está aguardando. Quando a ferramenta roda em segundo plano, o LLM não pode inventar um resultado que ainda não chegou. O agente acompanha quais ferramentas ainda estão em execução e informa o resultado ao usuário apenas depois que ele é adicionado à conversa.

### Por que as atualizações de progresso de um agente de voz devem usar frases diferentes?

Se o agente repetir a mesma frase várias vezes durante uma espera longa, isso soa repetitivo e artificial. Por isso, cada atualização de progresso usa uma frase diferente, como "Ainda estou verificando" e depois "Quase lá, obrigado por aguardar." Se uma ferramenta for sempre lenta, o agente também pode avisar logo no início quanto tempo ela costuma levar.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/slow-tool-calls-in-voice-agents).
