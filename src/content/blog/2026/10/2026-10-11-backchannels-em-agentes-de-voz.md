---
title: "Backchannels em Agentes de Voz: por que expressões como 'uhum' não devem parar a IA"
description: "Backchannels como 'uhum' e 'ok' indicam que o ouvinte acompanha a fala. Entenda por que um agente de voz não deve parar ao ouvi-los e como detectá-los."
slug: backchannels-em-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/backchannels-in-voice-agents.webp
imageCaption: "Ilustração conceitual sobre o tratamento de backchannels em agentes de voz com IA em tempo real"
comments: true
---

Backchannels são os sons curtos, como "uhum", "sim" e "ok", que um ouvinte faz para dizer ao falante: "Estou acompanhando você, pode continuar". Um agente de voz não deve parar por causa deles, porque a pessoa está pedindo para o agente seguir falando, e não pedindo a vez para falar.

Neste artigo, vamos aprender o que são backchannels e por que um "uhum" não deve interromper o agente. Também veremos como os backchannels funcionam em uma conversa humana normal, o que dá errado quando um agente de voz os trata como interrupções, como um agente diferencia um backchannel de uma interrupção real, o que o agente faz enquanto ainda está em dúvida, e onde essa abordagem funciona bem ou falha.

Vamos abordar os seguintes tópicos:

- O que é um backchannel?
- Backchannels em uma conversa normal
- O que dá errado quando "uhum" para o agente
- Backchannel vs. interrupção real
- Como um agente de voz diferencia os dois
- O que o agente faz enquanto ainda está em dúvida
- Um exemplo completo
- Onde funciona bem e onde falha

## O que é um backchannel?

**Um backchannel é um som curto ou uma palavra que o ouvinte emite enquanto outra pessoa está falando, para mostrar que está prestando atenção e que quem fala pode continuar.**

Exemplos comuns são:

- "uhum"
- "aham"
- "sim"
- "ok"
- "certo"
- "entendi"
- "nossa"

O termo foi introduzido pelo linguista Victor Yngve em 1970. Ele percebeu que, em uma conversa, existem dois canais simultâneos. O **canal principal (main channel)** pertence à pessoa que está com a vez e está falando. O **canal de retorno (back channel)** pertence ao ouvinte, que continua enviando pequenos sinais de volta para quem fala sem tomar a palavra. Portanto, um backchannel é uma pequena mensagem que viaja do ouvinte para o falante enquanto a mensagem principal ainda está em andamento.

**Um backchannel não é uma tentativa de tomar a vez.** O ouvinte não está pedindo para falar. O ouvinte está dizendo: "Continue, estou com você".

Temos um artigo detalhado sobre [turn-taking em um agente de voz com IA](/blog/turn-taking-em-agentes-de-voz) que explica como o falante e o ouvinte compartilham a conversa.

## Backchannels em uma conversa normal

Vamos supor que um amigo esteja nos contando sobre uma viagem.

```text
Amigo: Então chegamos à estação às 6 da manhã,
Nós:   uhum
Amigo: e o trem já estava lotado,
Nós:   nossa, que pena
Amigo: aí tivemos que esperar o próximo.
```

Aqui, falamos duas vezes enquanto nosso amigo estava conversando. Mas nosso amigo nunca parou. Ele não disse: "Sim? Você quer falar alguma coisa?". Ele simplesmente continuou a história.

É assim que os seres humanos conversam. Enviamos backchannels o tempo todo, muitas vezes sem nem pensar nisso. Se ficarmos em silêncio absoluto em uma ligação telefônica, a outra pessoa frequentemente pergunta: "Alô? Você está aí?". Isso significa que os backchannels fazem parte do que torna uma conversa natural.

Temos um artigo detalhado sobre [como um agente de voz adiciona seus próprios backchannels como "ok" e "entendi"](https://outcomeschool.com/blog/agent-side-backchannels) que explica como o agente envia esses sons enquanto falamos.

Os backchannels também não são iguais em todos os idiomas e culturas. Em japonês, eles têm até um nome cotidiano, **aizuchi**, e os ouvintes os utilizam com muito mais frequência do que em inglês. Portanto, um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) que conversa com pessoas ao redor do mundo vai ouvir muitos deles.

Agora, vamos ver o que acontece quando um agente de voz escuta esses pequenos sons.

## O que dá errado quando "uhum" para o agente

Antes de entrar no problema, precisamos entender como um agente de voz escuta enquanto fala.

Um agente de voz possui três partes principais. O **Speech-to-Text (STT)** converte nossa voz em texto, um [**LLM (Large Language Model)**](/blog/como-funciona-llm-large-language-model) lê esse texto e escreve uma resposta, e o **Text-to-Speech (TTS)** converte a resposta em voz.

Um agente de voz mantém o microfone ligado mesmo enquanto está falando, para que possamos interrompê-lo. Quando começamos a falar no meio da resposta do agente, isso é chamado de [**barge-in**](/blog/o-que-e-barge-in-agentes-de-voz). O agente detecta isso e para de falar, para poder nos ouvir.

A forma mais simples de detectar barge-in é usar **Voice Activity Detection (VAD)**. O VAD é um componente, geralmente um modelo pequeno, que escuta o áudio e responde a uma única pergunta: "Há uma voz humana presente agora, sim ou não?". Antes de o VAD ser executado, o agente remove a própria voz do som do microfone usando **cancelamento de eco (echo cancellation)**, para não ouvir a si mesmo.

Assim, a regra mais simples é:

```text
Se o VAD ouvir uma voz humana enquanto o agente está falando
    ↓
Parar o agente imediatamente
```

Essa regra parece boa à primeira vista. Porém, o VAD sabe apenas que alguém emitiu um som de voz. Ele não sabe o que esse som significa. "Pare" e "uhum" parecem exatamente iguais para o VAD. Ambos são voz humana.

Vamos supor que ligamos para um agente de voz para saber o passo a passo de como reiniciar nosso roteador de internet.

```text
Agente: Primeiro, tire o roteador da tomada.
Nós:    uhum
Agente: (para de falar)
Agente: Desculpe, você queria dizer alguma coisa?
Nós:    Não, pode continuar.
Agente: Claro. Primeiro, tire o roteador da tomada...
```

Aqui, nós apenas dissemos "uhum" para mostrar que estávamos acompanhando. Mas o agente tratou isso como uma interrupção. Ele parou, fez uma pergunta e depois recomeçou tudo do zero.

Os seguintes problemas surgem:

- A conversa fica sendo interrompida, repetidas vezes.
- O agente repete o que já disse, desperdiçando tempo.
- Passamos a ficar em silêncio absoluto enquanto o agente fala, o que parece artificial.
- No pior caso, o agente descarta o resto da resposta e responde ao "uhum" como se fosse uma nova pergunta.

Esse erro é chamado de **falso barge-in (false barge-in)**, o que significa que o agente para por algo que não era uma interrupção real. Backchannels são uma causa comum de falsos barge-ins. Temos um artigo detalhado sobre [como um agente de voz diferencia uma interrupção real de uma tosse ou ruído de fundo](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz) que cobre as outras causas passo a passo.

Portanto, o agente precisa aprender uma coisa: **nem toda voz no meio da sua resposta é uma interrupção.**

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

## Backchannel vs. interrupção real

Agora, a pergunta é: qual é a diferença entre "uhum" e uma interrupção real?

Vamos observar algumas coisas que o usuário pode dizer enquanto o agente está falando:

| O que o usuário diz | O que o usuário quer dizer | O que o agente deve fazer |
| --- | --- | --- |
| "uhum" | Estou acompanhando você | Continuar falando |
| "sim, ok" | Pode seguir | Continuar falando |
| "certo" | Concordo, continue | Continuar falando |
| "espera" | Pare, quero falar | Parar e escutar |
| "não, não é esse" | Você entendeu errado | Parar e escutar |
| "pode repetir o endereço" | Tenho uma nova pergunta | Parar e escutar |

Aqui, conseguimos enxergar um padrão claro. Um backchannel é curto, não traz nenhuma informação nova e não pede que o agente faça nada diferente. Uma interrupção real carrega um novo significado: uma correção, uma pergunta ou um pedido para parar.

Porém, a mesma palavra também pode significar duas coisas diferentes. Considere a palavra "ok":

- "ok" dito suavemente no meio da frase do agente é um backchannel. Significa "continue".
- "ok, ok, já entendi" dito em voz alta e rápida é um pedido para parar. Significa "chega, você já pode parar agora".
- "ok, mas e quanto ao preço?" começa como um backchannel e depois se transforma em uma pergunta real.

Portanto, o agente não pode decidir olhando apenas para uma palavra isolada. Ele precisa analisar vários sinais em conjunto.

## Como um agente de voz diferencia os dois

Um agente de voz usa alguns sinais para diferenciar um backchannel de uma interrupção real. Vamos ver cada um deles.

### Sinal 1: Qual é a duração do som

Um backchannel geralmente é muito curto, muitas vezes com menos de um segundo. Uma interrupção real costuma ser mais longa, porque a pessoa está dizendo uma frase completa.

Assim, o agente pode esperar uma quantidade mínima de fala antes de decidir parar. Vamos supor que o agente espere até que o usuário esteja falando por pelo menos meio segundo.

**Vantagem:** É simples e ignora sons curtos como uma tosse ou um rápido "hum".

**Desvantagem:** Um "pare" ou "espera" real também é muito curto e pode acabar sendo ignorado. Além disso, um backchannel como "sim, sim, ok" pode durar mais do que esse limite.

Logo, o tempo sozinho não é suficiente.

### Sinal 2: Quais são as palavras

Como vimos antes, o agente já usa Speech-to-Text para converter a voz do usuário em texto. Então, assim que o agente obtém as palavras, ele pode verificá-las.

- Se as palavras pertencerem apenas a uma lista como "uhum", "aham", "sim", "ok", "certo", muito provavelmente é um backchannel.
- Se as palavras contiverem "pare", "espera", "não", "calma aí" ou uma nova pergunta, muito provavelmente é uma interrupção real.

Uma versão simples dessa verificação fica assim:

```text
BACKCHANNELS = {"uhum", "aham", "mm-hmm", "mhm", "sim", "ok", "okay", "certo", "claro"}

def is_backchannel(text):
    for mark in ",.!?":
        text = text.replace(mark, " ")
    words = text.lower().split()
    if len(words) == 0 or len(words) > 3:
        return False
    return all(word in BACKCHANNELS for word in words)
```

Aqui, temos um pequeno conjunto de palavras comuns de backchannel. A função primeiro remove os sinais de pontuação, converte o texto para letras minúsculas e o divide em palavras. Se o usuário falou mais de três palavras, o trecho é tratado como uma interrupção real, pois um backchannel é curto. Em seguida, verifica-se se todas as palavras pertencem ao conjunto de backchannels. Assim, "sim ok" retorna `True`, mas "ok mas e quanto ao preço" retorna `False`.

**Observação:** Sistemas reais de STT podem transcrever o mesmo som de maneiras diferentes, como "u hum", "uhum" ou "mm hmm" e "mmhmm". Portanto, na prática, a lista também precisa cobrir essas variações de grafia.

**Vantagem:** O agente entende as palavras reais, então "espera" e "uhum" deixam de ser a mesma coisa.

**Desvantagem:** O STT precisa de um pouco de tempo para produzir as palavras. Além disso, uma lista fixa não compreende o significado completo. "Certo" pode ser um backchannel, mas "certo, mas não é essa a minha dúvida" não é.

### Sinal 3: Como é falado

Os seres humanos não escutam apenas as palavras. Nós também escutamos o tom. Um backchannel costuma ser suave e em volume mais baixo. Uma interrupção real geralmente é mais alta, mais rápida e tem mais energia, porque a pessoa quer que o agente pare.

Alguns agentes de voz usam um modelo de áudio que analisa essas características da voz, como volume, entonação (pitch) e velocidade. Isso ajuda nos casos em que as palavras são iguais, mas a intenção é diferente, como o "ok" suave e o "ok, ok, já entendi" falado alto que vimos anteriormente.

### Sinal 4: Quando é falado

Os humanos não emitem backchannels em momentos aleatórios. Normalmente os enviamos em pequenas pausas naturais, por exemplo no final de uma frase, quando quem está falando dá uma breve respirada.

No nosso exemplo da viagem, dissemos "uhum" logo depois de "às 6 da manhã". Esse é um ponto natural para um backchannel.

Portanto, se um som curto chega exatamente em uma pequena pausa da fala do agente, há uma probabilidade maior de ser um backchannel. O agente sabe onde essas pausas estão, porque ele mesmo gerou essa fala. Se o usuário começa a falar no meio da frase do agente e continua falando, é mais provável que seja uma interrupção real.

### Sinal 5: Um modelo que analisa tudo junto

Em vez de escrever regras separadas para cada sinal, podemos treinar um modelo pequeno com conversas reais. Esse modelo observa o áudio, as palavras e o momento (timing) em conjunto e devolve uma única resposta: backchannel ou interrupção real.

Para facilitar o entendimento, podemos visualizar assim:

```text
Áudio do usuário + palavras + timing
    ↓
Modelo de interrupção
    ↓
"backchannel" ou "interrupção"
```

O modelo aprende a partir de muitos exemplos de conversas reais, nos quais pessoas marcaram quais sons eram backchannels e quais eram interrupções reais. Isso geralmente lida melhor com casos ambíguos do que uma lista fixa.

Modelos mais recentes de fala [**full-duplex**](/blog/half-duplex-vs-full-duplex-agentes-voz) vão um passo além. Full-duplex significa que o modelo consegue escutar e falar ao mesmo tempo, exatamente como duas pessoas em uma ligação telefônica. Um modelo assim pode aprender diretamente a partir de dados de conversa quando continuar falando, quando parar e quando um som é apenas um backchannel, sem depender de um conjunto separado de regras.

Para aprender IA Multimodal e como projetar um Agente de Voz em IA em Tempo Real de ponta a ponta, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O que o agente faz enquanto ainda está em dúvida

Ainda resta um problema. Todos os sinais acima precisam de um pouco de tempo. O VAD detecta a voz quase instantaneamente, mas as palavras do Speech-to-Text chegam um pouco depois.

Então, o que o agente deve fazer nesse pequeno intervalo?

Se parar imediatamente, ele pode parar por um backchannel. Se esperar demais, continua falando por cima de uma pessoa que realmente quer falar.

É aqui que entra em cena a **pausa suave (soft pause)**.

Quando o VAD detecta a voz do usuário pela primeira vez, o agente não para completamente. Em vez disso, ele abaixa o volume ou faz uma breve pausa e guarda exatamente o ponto em que estava na frase. Em seguida:

- Se os sinais indicarem que foi um backchannel, o agente [continua do mesmo ponto](/blog/recuperacao-falsa-interrupcao-agentes-voz).
- Se os sinais indicarem que foi uma interrupção real, o agente para completamente e passa a escutar.

```text
Usuário emite um som enquanto o agente fala
    ↓
Agente abaixa o volume e mantém o ponto onde parou
    ↓
Verifica duração, palavras, tom e timing
    ↓
É um backchannel?
    ↓
Sim: continua do mesmo ponto
Não: para completamente e escuta
```

Dessa forma, o agente reage rápido e, ao mesmo tempo, não descarta sua resposta por engano.

Outro detalhe importante a notar: um backchannel não deve ser enviado ao LLM como uma nova mensagem. Se o agente enviar "uhum" para o LLM como se o usuário tivesse perguntado algo, o LLM frequentemente tenta responder a isso com algo como "Ótimo, há mais alguma coisa em que eu possa ajudar?". Portanto, quando um backchannel é detectado, o agente não o trata como um novo turno e continua falando.

## Um exemplo completo

Vamos retomar o exemplo do roteador, agora com tratamento de backchannels.

```text
Agente: Primeiro, tire o roteador da tomada.
        Depois, aguarde trinta segundos.
Nós:    uhum
Agente: Em seguida, ligue na tomada novamente e espere as luzes ficarem verdes.
Nós:    ok
Agente: Assim que as luzes ficarem verdes, tente abrir um site.
Nós:    espera, qual luz precisa ficar verde?
Agente: (para) A luz com o símbolo de internet.
```

Vamos ver o que aconteceu em cada etapa:

- **Etapa 1:** Dissemos "uhum". O VAD ouviu uma voz, então o agente abaixou o volume. O STT retornou o texto "uhum". É curto, está na lista de backchannels e veio em uma pausa natural. Logo, o agente continuou do mesmo ponto.
- **Etapa 2:** Dissemos "ok". As mesmas verificações passaram. Foi suave e curto. O agente continuou.
- **Etapa 3:** Dissemos "espera, qual luz precisa ficar verde?". O STT retornou um texto mais longo com a palavra "espera" e uma pergunta. Isso é uma interrupção real. O agente parou completamente, e o LLM recebeu nossa pergunta como uma nova mensagem.

O agente nunca quebrou o fluxo por causa dos backchannels e, ainda assim, parou rapidamente quando precisamos. É assim que um agente de voz lida com backchannels.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Onde funciona bem e onde falha

Funciona bem:

- Para backchannels comuns como "uhum", "sim", "ok" e "certo", que são curtos e fáceis de reconhecer.
- Quando o usuário fala com clareza e o áudio está limpo.
- Quando o agente utiliza uma pausa suave (soft pause), para não perder o ponto da fala.
- Quando combina mais de um sinal em vez de depender apenas do VAD.

Falha ou tem dificuldade:

- Quando a mesma palavra pode significar duas coisas, como "ok" ou "certo", e o tom não está claro.
- Quando um backchannel se transforma em uma frase real, como "sim, sim, mas...", porque o agente precisa mudar de decisão no meio do caminho.
- Com áudio ruidoso, onde fica difícil identificar a duração e o tom.
- Com diferentes idiomas e culturas, nos quais os backchannels soam diferentes e aparecem com mais frequência.
- Quando o Speech-to-Text é lento, pois o agente permanece em dúvida por mais tempo.

Agora você já deve ter entendido o que são backchannels, por que um "uhum" não deve parar o agente e como um agente de voz diferencia um backchannel de uma interrupção real.

## Perguntas Frequentes

### Quem introduziu o termo backchannel?

O linguista Victor Yngve introduziu o termo em 1970. Ele observou que uma conversa possui dois canais ao mesmo tempo. O canal principal pertence à pessoa que detém a vez e está falando, e o canal de retorno (back channel) pertence ao ouvinte, que continua enviando pequenos sinais de volta sem tomar a vez.

### "Ok" é sempre um backchannel?

Não. A mesma palavra pode ter significados diferentes. Um "ok" suave no meio da frase do agente significa "continue". Um "ok, ok, já entendi" alto e rápido significa "você já pode parar agora". E "ok, mas e quanto ao preço?" começa como um backchannel e se transforma em uma pergunta real. Por isso, o agente precisa avaliar vários sinais em conjunto.

### Um agente de voz deve enviar "uhum" para o LLM como uma nova mensagem?

Não. Se o agente envia "uhum" para o LLM como se o usuário tivesse perguntado algo, o LLM frequentemente tenta responder, dizendo algo como "Ótimo, posso ajudar com mais alguma coisa?". Assim, quando um backchannel é detectado, o agente não o trata como um novo turno e continua falando.

### Os backchannels são iguais em todos os idiomas?

Não. Os backchannels variam bastante entre idiomas e culturas. Em japonês, eles têm um nome cotidiano, aizuchi, e os ouvintes os usam com muito mais frequência do que em inglês. Portanto, um agente de voz que conversa com pessoas do mundo inteiro ouvirá muitos backchannels, que podem soar de formas diferentes e surgir com maior frequência.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/backchannels-in-voice-agents).
