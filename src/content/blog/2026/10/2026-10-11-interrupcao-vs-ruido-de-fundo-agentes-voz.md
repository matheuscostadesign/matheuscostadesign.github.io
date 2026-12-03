---
title: "Interrupção Real vs Ruído de Fundo: como agentes de voz diferenciam fala de tosse e barulho"
description: "Entenda como agentes de voz diferenciam interrupções reais de tosses e ruídos com cancelamento de eco, supressão de ruído, VAD, duração e STT."
slug: interrupcao-vs-ruido-de-fundo-agentes-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/interruption-vs-background-noise.webp
imageCaption: "Pipeline de verificação em camadas que permite a agentes de voz separar interrupções reais de tosses e ruídos de fundo."
comments: true
---

Um agente de voz diferencia uma interrupção real de uma tosse ou de ruído de fundo passando cada som por uma sequência de verificações, e só para de falar quando o som passa por todas elas. Ele remove a própria voz e o ruído, depois verifica se o som é fala humana, se durou tempo suficiente e se contém palavras reais.

Neste artigo, vamos aprender como um agente de voz distingue uma interrupção real de uma tosse ou barulho de fundo. Também veremos por que isso é difícil, como o agente limpa o som antes de julgá-lo, como ele verifica fala humana, duração e palavras reais, como ele pausa primeiro e retoma quando se engana, como um modelo treinado ajuda nesse processo e onde essa abordagem funciona bem e onde ainda falha.

Vamos abordar os seguintes tópicos:

- O que é uma interrupção em um agente de voz?
- Por que é difícil diferenciar uma interrupção real de ruído?
- Passo 1: remover a própria voz do agente
- Passo 2: remover o ruído de fundo
- Passo 3: isso é fala humana?
- Passo 4: durou tempo suficiente?
- Passo 5: o usuário disse palavras reais?
- Passo 6: pausar primeiro, decidir depois
- Usando um modelo treinado de interrupção
- Juntando todas as peças
- Onde funciona bem e onde falha

## O que é uma interrupção em um agente de voz?

Um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) é um sistema que conversa conosco por voz, como um atendente de suporte em uma ligação telefônica. Nós falamos, ele ouve e depois responde falando.

**Uma interrupção acontece quando o usuário começa a falar enquanto o agente ainda está falando, porque o usuário quer que o agente pare e escute.** Isso também é chamado de [**barge-in**](/blog/o-que-e-barge-in-agentes-de-voz).

Digamos que o agente esteja lendo uma longa lista de opções de voos. Logo após a primeira opção, dizemos: "Espera, eu quero o voo da manhã". O agente precisa [parar de falar imediatamente](/blog/parar-fala-instantaneamente-agentes-voz) e nos ouvir. Isso é uma interrupção real.

No entanto, uma ligação telefônica nunca é perfeitamente silenciosa. Enquanto o agente fala, muitos outros sons chegam ao microfone:

- O usuário tosse ou espirra.
- Uma porta bate ou um cachorro late.
- Uma TV está ligada no cômodo ao lado.
- Uma buzina de carro toca lá fora.
- O usuário diz "uh-huh" apenas para mostrar que está ouvindo.

Nenhum desses sons significa "pare de falar". Quando o agente para mesmo assim por causa de um deles, chamamos isso de **falsa interrupção**.

Portanto, o agente precisa responder à mesma pergunta repetidas vezes, muitas vezes por segundo: **esse som é uma interrupção real ou é apenas ruído?**

Decidir quando parar e ouvir faz parte de um desafio maior. Temos um artigo detalhado sobre [turn-taking em agentes de voz em IA](/blog/turn-taking-em-agentes-de-voz) que explica como o agente e o usuário compartilham o ritmo da conversa.

## Por que é difícil diferenciar uma interrupção real de ruído?

Para nós, humanos, isso é fácil. Quando um amigo tosse no meio da nossa frase, continuamos falando. Quando nosso amigo diz "Espera", nós paramos.

Porém, o agente não ouve sons da mesma maneira que nós. O microfone entrega a ele apenas um longo fluxo de números. Cada número indica com que força o ar pressionou o microfone naquele minúsculo instante. Uma tosse, um latido de cachorro e a palavra "Espera" são todos apenas números dentro desse fluxo.

Além disso, o agente precisa decidir muito rápido. Se demorar demais, o usuário acaba [falando por cima do agente](https://outcomeschool.com/blog/overlapping-speech-in-voice-agents) e sente que não está sendo ouvido. Se parar ao menor som, vai parar para cada tosse.

Ou seja, o agente fica preso entre dois erros:

- **Parar fácil demais:** o agente para por causa de uma tosse ou de uma porta. O usuário fica confuso e precisa dizer "Pode continuar".
- **Parar tarde demais:** o agente continua falando enquanto o usuário tenta dizer algo importante. O usuário se sente ignorado.

Nenhuma verificação isolada resolve isso. Por isso, o agente usa uma sequência de verificações, uma após a outra. Cada etapa filtra parte dos sons indesejados, e apenas os sons que passam por todas elas conseguem interromper o agente. Vamos entender cada verificação passo a passo.

## Passo 1: remover a própria voz do agente

Antes de julgar qualquer som, o agente precisa resolver um problema básico: ele consegue ouvir a si mesmo.

Quando a voz do agente sai pelo alto-falante do telefone do usuário, ela pode voltar direto para o microfone do mesmo telefone. Se o agente não tratar isso, ele ouve a própria voz, acha que o usuário está falando e interrompe a si mesmo.

É aqui que entra o **Cancelamento de Eco** (*Echo Cancellation*).

O sistema sabe exatamente qual som está reproduzindo pelo alto-falante, pois foi o próprio agente quem o gerou. Assim, ele consegue prever como esse som chega de volta ao microfone e subtraí-lo do que o microfone captou. O que sobra é basicamente o som do ambiente e do usuário.

Para facilitar o entendimento, considere o seguinte:

```text
O microfone ouve:   Voz do agente + Voz do usuário + Ruído
Subtrair:           Voz do agente
O que resta:        Voz do usuário + Ruído
```

Agora o agente não se confunde mais com a própria voz. Vamos lidar com o ruído.

## Passo 2: remover o ruído de fundo

A próxima etapa é a **Supressão de Ruído** (*Noise Suppression*). Hoje, isso geralmente é feito por um modelo que aprendeu como soa a fala humana e como soam ruídos comuns, como ventiladores, trânsito, digitação e vento. Ele preserva a fala e atenua todo o resto.

Imagine que o usuário esteja ligando de uma rua movimentada. Antes da supressão de ruído, o microfone capta a voz do usuário misturada ao som de motores de carros. Depois da supressão de ruído, os motores ficam bem baixos e a voz do usuário continua clara.

Isso elimina grande parte do problema. Um ventilador constante ou o barulho de trânsito nem chegam às verificações seguintes.

Alguns sistemas vão um passo além com o **cancelamento de vozes de fundo** (*background voice cancellation*). Ele tenta manter apenas a voz do falante principal — a pessoa mais próxima do microfone — e reduz as vozes de outras pessoas, como uma TV ou alguém conversando no cômodo ao lado. Isso importa porque uma voz na TV é fala humana real, mas não é o nosso usuário.

Ainda assim, a supressão de ruído não consegue remover tudo. Uma tosse é produzida por uma boca humana, então compartilha características acústicas com a fala. Um estrondo súbito também pode escapar. Por isso, precisamos de mais verificações.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para estas funções:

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

## Passo 3: isso é fala humana?

Agora o agente faz uma pergunta direta: esse som limpo é realmente fala humana?

É aqui que a **Detecção de Atividade de Voz (VAD — *Voice Activity Detection*)** entra em ação. O VAD é um modelo pequeno que escuta pedaços minúsculos de áudio, geralmente em torno de 30 milissegundos, e atribui uma pontuação entre 0 e 1 para cada trecho. Essa pontuação indica a probabilidade de o trecho conter fala humana.

- Uma pontuação próxima de 1 significa "muito provavelmente isso é fala".
- Uma pontuação próxima de 0 significa "isso não é fala".

O agente escolhe um limite de corte (*threshold*), por exemplo 0,5. Trechos acima desse corte são tratados como fala.

O modelo de VAD é treinado em muitas horas de áudio onde pessoas marcaram quais trechos são fala e quais não são. Assim, ele aprende os padrões da voz humana. Um latido de cachorro, uma porta batendo ou música instrumental costumam receber uma pontuação baixa.

Porém, uma tosse, uma risada ou um "hmm" mais alto ainda podem receber uma pontuação alta, porque esses sons vêm da garganta humana. O VAD diferencia bem voz humana de outros barulhos, mas não consegue distinguir com segurança uma tosse de uma palavra.

## Passo 4: durou tempo suficiente?

Agora o agente olha para a duração.

Vamos comparar uma tosse com uma interrupção real:

- Uma tosse é muito curta, geralmente uma fração de segundo.
- Uma interrupção real, como "Espera, eu quero o voo da manhã", continua por mais tempo.

Portanto, o agente aplica uma regra: **a fala precisa continuar por um tempo mínimo antes de contar como interrupção.** Alguns frameworks de agentes de voz usam um padrão de cerca de meio segundo (0,5 segundo), e podemos ajustar esse valor conforme o caso de uso.

Vamos ver como isso funciona em uma linha do tempo:

```text
Tempo (segundos):          0.0   0.1   0.2   0.3   0.4   0.5   0.6
Tosse:                     ###########
Usuário diz "Espera":      #####################################
                                                         ↑
                                                 marca de 0,5 s
```

Aqui, `#` marca o intervalo em que o VAD detecta fala. Podemos ver que a tosse termina antes da marca de 0,5 segundo, então nunca atinge o mínimo e o agente continua falando. Já a interrupção real segue além da marca e passa por essa verificação.

Essa checagem elimina um grande número de falsas interrupções, porque a maioria das tosses, espirros, palmas e batidas são curtos.

Contudo, existe um compromisso (*trade-off*):

- **Um tempo mínimo maior** elimina mais tosses, mas faz o agente demorar mais para parar diante de uma interrupção real.
- **Um tempo mínimo menor** faz o agente parar mais rápido, mas deixa mais tosses passarem.

Precisamos escolher esse valor de acordo com o nosso cenário. Um call center barulhento exige um mínimo maior. Um aplicativo silencioso onde os usuários esperam respostas ágeis pode usar um valor menor.

## Passo 5: o usuário disse palavras reais?

Tempo sozinho ainda não basta. Uma crise de tosse prolongada ou uma gargalhada podem facilmente durar mais de meio segundo.

Então o agente recorre à sua prova mais forte: palavras.

A maioria dos agentes de voz já possui um modelo de **Speech-to-Text** (STT). Ele escuta o áudio e transcreve as palavras ditas pelo usuário. O agente pode usar esse texto para validar a interrupção:

- Uma tosse não gera palavras. O modelo de Speech-to-Text não escreve nada.
- Ruído de fundo também não gera palavras, ou gera fragmentos aleatórios sem sentido.
- Uma interrupção real produz palavras concretas como "Espera", "Para" ou "Não, esse não".

Assim, o agente pode adicionar uma regra: **só parar quando o modelo de Speech-to-Text tiver produzido pelo menos um determinado número de palavras.** Alguns sistemas esperam uma palavra; outros esperam duas ou mais.

Vejamos um exemplo. O agente está falando e o usuário tosse durante 0,7 segundo:

```text
VAD:             fala detectada
Duração:         0,7 segundo (passa no mínimo de 0,5 segundo)
Speech-to-Text:  "" (nenhuma palavra)
Decisão:         não é interrupção, continuar falando
```

Agora, o usuário diz "Espera":

```text
VAD:             fala detectada
Duração:         0,6 segundo
Speech-to-Text:  "espera"
Decisão:         interrupção real, parar de falar
```

Aqui percebemos que a tosse passou na verificação de tempo, mas falhou na verificação de palavras. A interrupção real passou em ambas.

As palavras também ajudam em mais um caso: [**backchannels**](/blog/backchannels-em-agentes-de-voz). Um backchannel é um som curto que fazemos para mostrar que estamos ouvindo, como "uh-huh", "ok", "certo" ou "mm-hmm". É fala real, e o modelo de Speech-to-Text transcreve isso como palavras, mas não significa "pare de falar". Significa "pode continuar, estou ouvindo".

Por isso, alguns agentes mantêm uma pequena lista dessas expressões. Se o usuário disser apenas "uh-huh" ou "ok" enquanto o agente fala, o agente trata aquilo como backchannel e continua falando. Se o usuário disser "ok, mas espera", o agente para.

Porém, a verificação de palavras tem um problema: latência. O modelo de Speech-to-Text precisa de um instante para gerar a primeira palavra. Se o agente esperar pelas palavras antes de fazer qualquer coisa, o usuário ouve o agente falando por cima dele por mais tempo. Vamos ver como o próximo passo resolve esse problema.

## Passo 6: pausar primeiro, decidir depois

Em vez de escolher imediatamente entre "parar" e "continuar falando", o agente pode fazer algo intermediário: pausar.

A ideia funciona assim:

- Assim que o VAD detecta fala, o agente **pausa** a própria voz ou abaixa o volume. Ele não descarta o que ia dizer.
- Depois, espera um curto período para ver o que acontece em seguida.
- Se a fala durar tempo suficiente e chegarem palavras reais, trata-se de uma interrupção real. O agente para completamente e ouve o usuário.
- Se nenhuma palavra chegar e o usuário ficar em silêncio, foi uma **falsa interrupção**. O agente [**retoma** a fala de onde parou](/blog/recuperacao-falsa-interrupcao-agentes-voz).

Veja o caso da tosse com essa abordagem:

```text
Agente:  "Seu voo sai às nove da manhã e..."
Usuário: *tosse*
Agente:  (pausa)
         (espera, ouve silêncio, nenhuma palavra)
Agente:  "...e chega ao meio-dia."
```

Aqui, a tosse causou apenas uma breve pausa, e o agente continuou a frase. Para o usuário, parece simplesmente um interlocutor que fez uma pausa momentânea ao ouvir uma tosse.

Em alguns frameworks, esse tempo de espera padrão é de cerca de 2 segundos de silêncio. Uma espera menor torna a pausa menos perceptível, mas aumenta o risco de o agente retomar a fala exatamente quando o usuário ainda está prestes a falar.

Dessa forma, o agente reage rápido, pois pausa ao primeiro sinal de fala. Ao mesmo tempo, não perde a frase quando o som acaba sendo apenas uma tosse.

## Usando um modelo treinado de interrupção

Todas as verificações acima são regras criadas por pessoas: tempo mínimo, quantidade mínima de palavras e lista de palavras de backchannel. Regras são fáceis de configurar, mas têm limites. Tanto uma tosse quanto a palavra "Espera" podem ser curtas. Alguns usuários dizem "sim" para concordar, enquanto outros dizem "sim" para iniciar uma nova pergunta.

Por isso, alguns agentes de voz mais recentes usam um **modelo de interrupção** (*interruption model*). Trata-se de um modelo treinado em diversas conversas reais, nas quais cada som produzido pelo usuário enquanto o agente falava foi rotulado como um destes casos:

- Uma interrupção real, em que o usuário queria que o agente parasse.
- Um backchannel, em que o usuário apenas sinalizava que estava ouvindo.
- Ruído, como uma tosse, uma risada ou um barulho de fundo.

Esse modelo escuta o áudio diretamente, não apenas o texto. Assim, consegue aproveitar o tom, a entonação (*pitch*) e o ritmo do som. Um "Espera" firme e ascendente soa diferente de um "mm-hmm" suave e plano, mesmo que ambos sejam curtos. Ao longo de muitos exemplos, o modelo aprende esses padrões melhor do que uma regra fixa conseguiria.

Para aprender IA Multimodal e como projetar um Agente de Voz em IA em Tempo Real de ponta a ponta, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Juntando todas as peças

Agora, vamos acompanhar a jornada completa de um som enquanto o agente está falando. Cada linha "Se não" mostra onde um som sai do fluxo:

```text
Som chega ao microfone
          ↓
Cancelamento de Eco: remove a própria voz do agente
          ↓
Supressão de Ruído: remove ventiladores, trânsito, outras vozes
          ↓
VAD: é fala humana?
Se não: ignorar e continuar falando
          ↓
Agente pausa a própria voz
          ↓
Checagem de tempo: durou cerca de 0,5 segundo?
Se não: retomar a fala
          ↓
Checagem de palavras: palavras reais, não apenas "uh-huh"?
Se não: retomar a fala
          ↓
Interrupção real: parar e ouvir
```

Agora, vamos passar três sons diferentes por esse fluxo:

- **Um latido de cachorro:** a supressão de ruído reduz o som, e o VAD atribui uma pontuação baixa. O agente nem chega a pausar.
- **Uma tosse:** o VAD pode classificar como "fala", então o agente pausa. Mas o som é curto demais ou não gera palavras. O agente retoma a fala.
- **"Espera, eu quero o voo da manhã":** passa pelo VAD, dura tempo suficiente e contém palavras reais. O agente para e ouve.

**Fique por dentro:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Onde funciona bem e onde falha

**Funciona bem quando:**

- O ruído é constante, como um ventilador, trânsito ou ar-condicionado. A supressão de ruído remove isso com facilidade.
- O ruído é curto, como uma tosse, palma ou porta batendo. As verificações de tempo e de palavras filtram esses sons.
- O usuário interrompe com uma frase clara, como "Espera um segundo" ou "Não, esse não".

**Encontra dificuldades quando:**

- **Outra pessoa está falando perto do usuário.** A voz dela é fala real com palavras reais. O cancelamento de vozes de fundo ajuda, mas não é perfeito.
- **O usuário interrompe com uma única palavra muito curta**, como "Não". Ela fica perto do tempo mínimo e se parece com um backchannel, então o agente pode levar um instante a mais para parar.
- **O usuário diz "sim" ou "ok" para começar um novo assunto.** Isso parece um backchannel, então o agente pode continuar falando quando deveria parar.
- **A linha está muito ruidosa**, como em uma ligação telefônica ruim. O Speech-to-Text pode gerar palavras erradas a partir do ruído, o que pode disparar uma falsa interrupção.

Portanto, cada configuração é um compromisso. Precisamos [testar o agente em gravações reais de chamadas](/blog/avaliacao-de-agentes-de-voz), com tosses reais, TVs reais e usuários reais, e ajustar o tempo mínimo, a quantidade mínima de palavras e o tempo de pausa de acordo com o nosso caso de uso.

Temos um artigo detalhado sobre [como um agente de voz lida com sotaques e ambientes barulhentos](/blog/sotaques-e-ruido-agentes-de-voz) que explica como o sistema inteiro enfrenta o ruído, não apenas nas interrupções.

Com isso, compreendemos como um agente de voz diferencia uma interrupção real de uma tosse ou ruído de fundo, por que ele usa uma sequência de verificações, como cada camada atua e onde essa arquitetura funciona bem ou enfrenta limitações.

## Perguntas Frequentes

### O que é uma falsa interrupção em um agente de voz?

Uma falsa interrupção acontece quando o agente de voz para de falar por causa de um som que não significa "pare de falar". Pode ser uma tosse, um espirro, uma porta, um latido de cachorro, uma TV no cômodo ao lado ou um "uh-huh" curto. O usuário então fica confuso e precisa dizer "Pode continuar".

### Um agente de voz deve parar de falar quando o usuário diz "uh-huh"?

Não. Expressões como "uh-huh", "ok", "certo" e "mm-hmm" são backchannels. Elas significam "pode continuar, estou ouvindo", e não "pare de falar". Alguns agentes mantêm uma pequena lista dessas palavras e continuam falando quando o usuário diz apenas uma delas, mas param se o usuário disser algo como "ok, mas espera".

### A supressão de ruído sozinha consegue impedir falsas interrupções?

Não. A supressão de ruído remove barulhos constantes como ventiladores e trânsito, mas não consegue eliminar tudo. Uma tosse vem de uma boca humana, compartilhando características acústicas com a fala, e um barulho súbito e alto também pode passar. É por isso que o agente adiciona verificações extras de fala humana, duração e palavras reais.

### Por quanto tempo o usuário deve falar antes de o agente tratar como interrupção?

Alguns frameworks de agentes de voz usam um padrão de cerca de meio segundo, que pode ser ajustado conforme o caso de uso. Um mínimo maior elimina mais tosses, mas torna o agente mais lento para parar. Um call center barulhento precisa de um mínimo maior, enquanto um aplicativo silencioso onde os usuários esperam resposta rápida pode usar um valor menor.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/interruption-vs-background-noise).
