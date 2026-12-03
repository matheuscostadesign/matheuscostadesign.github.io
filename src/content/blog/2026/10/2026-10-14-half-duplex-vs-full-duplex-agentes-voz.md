---
title: "Half-Duplex vs Full-Duplex em Agentes de Voz: diferenças na conversação natural"
description: "Entenda a diferença entre agentes de voz half-duplex, que alternam turnos, e full-duplex, que ouvem e falam ao mesmo tempo como em uma ligação telefônica."
slug: half-duplex-vs-full-duplex-agentes-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/half-duplex-vs-full-duplex-voice-agents.webp
imageCaption: "Ilustração comparativa entre comunicação half-duplex em turnos alternados e full-duplex simultânea em agentes de voz com IA"
comments: true
---

Um agente de voz half-duplex funciona em turnos, o que significa que ele ou ouve ou fala, mas nunca faz os dois ao mesmo tempo. Um agente de voz full-duplex ouve e fala ao mesmo tempo, exatamente como duas pessoas em uma ligação telefônica.

Neste artigo, vamos aprender como os agentes de voz half-duplex e full-duplex se diferenciam. Também veremos o que significa a palavra duplex, como um agente de voz half-duplex funciona passo a passo, por que ele parece lento e pouco natural, como o barge-in tenta corrigir isso, como um agente de voz full-duplex ouve e fala simultaneamente e quando usar cada abordagem.

Vamos abordar os seguintes tópicos:

- O que significa duplex?
- O que é um agente de voz half-duplex?
- Como um agente de voz half-duplex funciona passo a passo
- Os problemas do half-duplex
- Barge-in sobre half-duplex
- O que é um agente de voz full-duplex?
- Como um agente de voz full-duplex funciona
- A mesma conversa nos dois agentes
- Half-duplex vs full-duplex
- Quando usar cada um

## O que significa duplex?

Em sistemas de comunicação, a palavra **duplex** indica como os dois lados de uma conversa podem enviar informações um ao outro.

Existem dois tipos que importam para nós:

- **Half-duplex:** ambos os lados podem falar, mas apenas um lado por vez.
- **Full-duplex:** ambos os lados podem falar ao mesmo tempo.

A melhor maneira de entender isso é com um exemplo.

Pense em um walkie-talkie. Nós apertamos o botão e falamos. Enquanto estamos segurando o botão, não conseguimos ouvir a outra pessoa. Quando soltamos o botão, a outra pessoa pode falar. Isso é half-duplex.

Agora, pense em uma ligação telefônica normal. Podemos falar e ouvir no mesmo instante. Se a outra pessoa disser "uhum" enquanto falamos, nós ouvimos. Se ambos começarem a falar juntos, ambos ouvem e um dos dois para. Isso é full-duplex.

Vamos ver a diferença abaixo:

```text
Half-duplex (walkie-talkie)

Pessoa A:  fala ----------->
Pessoa B:                    fala ----------->

Full-duplex (ligação telefônica)

Pessoa A:  fala ----------------------------->
Pessoa B:         uhum     sim      fala ---->
```

Aqui, podemos ver que no half-duplex as duas linhas nunca se sobrepõem. No full-duplex, elas podem se sobrepor a qualquer momento.

A mesma ideia se aplica a agentes de voz. Um **agente de voz** é um sistema de IA com o qual conversamos usando nossa voz, e ele nos responde em voz. A pergunta é: ele se comporta como um walkie-talkie ou como uma ligação telefônica?

## O que é um agente de voz half-duplex?

**Um agente de voz half-duplex é um agente de voz que ou ouve ou fala em um determinado momento, mas nunca faz as duas coisas juntas.**

Ele espera terminarmos de falar. Depois pensa. Depois fala. Enquanto está falando, não está realmente ouvindo o que dizemos. Ele trabalha em [turnos](/blog/turn-taking-em-agentes-de-voz).

Muitos agentes de voz em produção são half-duplex em sua essência. Eles são construídos como uma cadeia de partes separadas que trabalham uma após a outra.

## Como um agente de voz half-duplex funciona passo a passo

Um agente de voz half-duplex costuma ser [construído como um pipeline](/blog/system-design-agente-de-voz-tempo-real), no qual a saída de uma etapa se torna a entrada da etapa seguinte.

Vamos ver o pipeline abaixo:

```text
       Usuário fala
            ↓
+-----------------------+
|  VAD (detecta fala    |
|  e silêncio)          |
+-----------------------+
            ↓
+-----------------------+
|  ASR (fala p/ texto)  |
+-----------------------+
            ↓
+-----------------------+
|  LLM (escreve resp.)  |
+-----------------------+
            ↓
+-----------------------+
|  TTS (texto p/ fala)  |
+-----------------------+
            ↓
       Agente fala
```

Vamos entender cada parte.

**Etapa 1:** o **VAD (Voice Activity Detection)** escuta o microfone e decide se alguém está falando ou não. Quando o sistema observa silêncio por um tempo fixo, por exemplo 700 milissegundos, ele [decide que o usuário terminou o turno](/blog/endpointing-em-agentes-de-voz).

**Etapa 2:** o **ASR (Automatic Speech Recognition)** converte a fala do usuário em texto. Por exemplo, o som de "reservar uma mesa para dois" se torna o texto "reservar uma mesa para dois".

**Etapa 3:** o **LLM (Large Language Model)** lê esse texto e escreve uma resposta em texto. Por exemplo: "Claro, para qual horário?"

**Etapa 4:** o **TTS (Text to Speech)** converte o texto da resposta em voz.

**Etapa 5:** o agente reproduz essa voz pelo alto-falante.

Em seguida, o agente volta a ouvir, e todo o ciclo recomeça.

Em sistemas reais, essas partes frequentemente passam resultados parciais entre si para economizar tempo. Ainda assim, o agente continua esperando o turno do usuário terminar antes de responder.

Aqui, podemos notar que, a qualquer momento, apenas uma direção está ativa. Ou o usuário está falando e o agente ouvindo, ou o agente está falando e espera-se que o usuário ouça. Esse é exatamente o comportamento de um walkie-talkie.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para estas funções:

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Os problemas do half-duplex

O design half-duplex é simples e funciona. Porém, surgem os seguintes problemas quando tentamos fazê-lo parecer uma conversa humana real.

**Problema 1: O intervalo de espera.** O agente precisa primeiro esperar o temporizador de silêncio terminar. Depois, o ASR, o LLM e o TTS levam cada um algum tempo. [Todos esses atrasos se somam](/blog/orcamento-de-latencia-agentes-de-voz). Assim, existe uma [pausa perceptível entre o momento em que paramos de falar e o momento em que o agente começa a falar](/blog/latencia-voice-to-voice-como-medir). Em uma conversa humana, esse intervalo costuma ser muito curto, geralmente em torno de 200 milissegundos.

**Problema 2: Ele corta as pessoas no meio da fala.** Em sua forma mais simples, o agente decide que nosso turno acabou olhando apenas para o silêncio. Digamos que falamos "Meu número é 98765..." e fazemos uma pausa para lembrar o resto. O agente percebe o silêncio, acha que terminamos e [começa a responder no meio da nossa frase](/blog/por-que-agentes-de-voz-cortam-usuarios). [Modelos de detecção de turno que também analisam as palavras e o tom](/blog/deteccao-de-turno-silencio-vs-modelo) reduzem esse problema, mas o agente ainda precisa decidir que o turno terminou antes de poder responder.

**Problema 3: Ele não nos ouve enquanto fala.** Suponha que o agente esteja lendo uma longa lista de opções de voos e já tenhamos ouvido a que queremos. Dizemos "a segunda". Um agente puramente half-duplex não nos ouve, pois não está escutando enquanto fala. Ele continua lendo a lista inteira.

**Problema 4: Sem pequenos sons de escuta.** Em uma conversa real, dizemos "uhum", "certo", "entendi" enquanto a outra pessoa fala. Esses sinais são chamados de [**backchannels**](/blog/backchannels-em-agentes-de-voz). Eles dizem ao interlocutor: "estou acompanhando você, continue". Um agente half-duplex não consegue produzi-los enquanto falamos, porque não pode falar durante o nosso turno. E se dizemos "uhum" enquanto ele fala, ele ignora ou trata isso como um novo turno.

Todos esses problemas têm a mesma causa raiz: o agente só consegue fazer uma coisa de cada vez.

## Barge-in sobre half-duplex

Para resolver o Problema 3, muitos agentes de voz half-duplex adicionam um recurso chamado **barge-in**.

**Barge-in é a capacidade de o usuário interromper o agente enquanto o agente está falando.**

Temos um artigo detalhado sobre [barge-in em um agente de voz com IA](/blog/o-que-e-barge-in-agentes-de-voz) que explica como ele funciona passo a passo.

Enquanto o agente fala, o sistema mantém um ouvinte — geralmente o mesmo VAD — ativo no microfone. Se ele detectar que o usuário começou a falar, [interrompe a voz do agente imediatamente](/blog/parar-fala-instantaneamente-agentes-voz) e volta a ouvir.

Vamos ver isso abaixo:

```text
Agente:  "O primeiro voo é às 9h, o segundo é às--" (para)
Usuário:                                 "o primeiro"
```

Aqui, o agente para de falar assim que o usuário começa e volta a ouvir.

O barge-in ajuda, mas não torna o agente full-duplex. O ouvinte ativo durante a fala tem apenas uma função: detectar a interrupção e parar o agente. O que dissemos é processado depois como um novo turno, após o agente já ter parado. O agente ainda não consegue continuar falando enquanto entende o que dizemos. Ele apenas alterna de falar para ouvir mais rápido.

O barge-in também traz seus próprios problemas:

- Uma tosse, uma porta batendo ou alguém conversando ao fundo [podem interromper o agente por engano](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz).
- Um simples "uhum" do usuário, que significa "continue", também pode fazer o agente parar.
- A própria voz do agente voltando para o microfone pode disparar uma [falsa interrupção](/blog/recuperacao-falsa-interrupcao-agentes-voz). Para evitar isso, o sistema precisa de **cancelamento de eco (echo cancellation)**, que remove a própria voz do agente do sinal do microfone.

Portanto, o barge-in melhora o half-duplex, mas a regra básica continua a mesma: uma direção por vez.

## O que é um agente de voz full-duplex?

**Um agente de voz full-duplex é um agente de voz que ouve e fala ao mesmo tempo, continuamente, exatamente como uma pessoa em uma ligação telefônica.**

Ele não espera nosso turno terminar para começar a pensar. Ele não deixa de nos ouvir enquanto fala. As duas direções permanecem abertas o tempo todo.

Por causa disso, um agente de voz full-duplex consegue fazer coisas que um agente half-duplex não consegue:

- Ele pode [dizer "uhum" ou "certo" enquanto estamos falando](https://outcomeschool.com/blog/agent-side-backchannels).
- Ele consegue nos ouvir enquanto está falando e entender o que dissemos, e não apenas detectar que emitimos algum som.
- Ele pode decidir por conta própria se deve parar, continuar ou ajustar sua resposta quando falamos por cima dele.
- Ele pode começar a responder muito rapidamente, pois esteve ouvindo e pensando durante todo o tempo.

Um exemplo bem conhecido é o **Moshi**, um [modelo de fala](https://outcomeschool.com/blog/spoken-language-model) full-duplex lançado pelo laboratório de pesquisa em IA Kyutai em 2024.

## Como um agente de voz full-duplex funciona

Muitos agentes de voz full-duplex não são construídos como uma cadeia de partes separadas. Em vez disso, [um único modelo trabalha diretamente com áudio](/blog/arquitetura-cascata-vs-speech-to-speech). Vamos entender a ideia central tomando o Moshi como exemplo.

Primeiro, o áudio é cortado em pequenas fatias de tempo. No Moshi, cada fatia tem 80 milissegundos de duração, o que significa que há 12,5 fatias por segundo. Cada fatia de som é convertida em um pequeno grupo de números chamados **tokens de áudio (audio tokens)**. Um **token** é uma pequena unidade que o modelo consegue ler e escrever, da mesma forma que um LLM lê e escreve [tokens de texto](/blog/tokenizacao-em-llms).

Em seguida, o modelo mantém dois fluxos (streams) de tokens de áudio rodando lado a lado:

- **Stream do usuário:** o que o usuário está dizendo neste exato momento.
- **Stream do agente:** o que o agente está dizendo neste exato momento.

A cada fatia de tempo, o modelo lê o pedaço mais recente do stream do usuário e escreve o próximo pedaço do stream do agente. Isso acontece repetidamente, 12,5 vezes por segundo, sem parar. Como o modelo enxerga ambos os fluxos juntos, ele sabe exatamente quando as duas vozes se sobrepõem.

Apenas para fins de entendimento, vamos mostrar uma palavra por fatia de tempo, como abaixo:

```text
Fatia de tempo:   1        2      3      4      5      6
Stream usuário:   reservar uma    mesa   -      -      -
Stream agente:    -        -      uhum   -      claro  para
```

Aqui, `-` significa silêncio. Podemos observar que:

- Nas fatias 1 e 2, o usuário está falando e o agente está em silêncio.
- Na fatia 3, o usuário ainda está falando e o agente diz "uhum" ao mesmo tempo. Isso é um backchannel.
- Na fatia 4, ambos ficam em silêncio por um momento, e o modelo decide que o usuário terminou.
- A partir da fatia 5, o agente inicia sua resposta.

**Muito importante:** o silêncio também é uma saída. Quando o agente não deve falar, o modelo escreve tokens de áudio que soam como silêncio no stream do agente. Assim, o modelo está sempre decidindo, a cada fatia de tempo, entre ficar quieto ou falar. Não existe um temporizador de silêncio separado decidindo quando nosso turno termina. O modelo aprende esse comportamento ao ser treinado em conversas, incluindo conversas reais gravadas entre pessoas.

O Moshi também prevê o texto de suas próprias palavras ligeiramente à frente dos tokens de áudio correspondentes. A Kyutai chama isso de **Inner Monologue** (Monólogo Interior). Isso ajuda o modelo a manter o sentido das palavras enquanto produz som.

De acordo com o artigo científico do Moshi, esse design resulta em um atraso teórico de 160 milissegundos e cerca de 200 milissegundos na prática em uma única GPU. Isso é próximo ao intervalo que observamos em conversas humanas.

É assim que um agente de voz full-duplex ouve e fala ao mesmo tempo.

Para aprender IA Multimodal e como Projetar um Agente de Voz em IA em Tempo Real do zero, podemos conferir o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## A mesma conversa nos dois agentes

Digamos que o usuário queira reservar uma mesa em um restaurante.

**Em um agente de voz half-duplex:**

```text
Usuário: "Quero reservar uma mesa para... humm..."
         (faz pausa para pensar)
Agente:  "Claro, para quantas pessoas?"          (corta na pausa)
Usuário: "...quatro pessoas, às 20h."
         (temporizador de silêncio roda)
Agente:  (intervalo enquanto ASR, LLM e TTS executam)
Agente:  "Ótimo, mesa para quatro às 20h. Gostaria também..."
Usuário: "não, é só isso"
Agente:  (barge-in para a voz e aguarda um novo turno)
```

**Em um agente de voz full-duplex:**

```text
Usuário: "Quero reservar uma mesa para... humm..."
Agente:                                    "uhum"   (backchannel, aguarda)
Usuário: "...quatro pessoas, às 20h."
Agente:  "Ótimo, mesa para quatro às 20h. Gostaria--"
Usuário:                                             "não, é só isso"
Agente:  "Certo, tenha um ótimo jantar."            (entendeu e ajustou)
```

Aqui, podemos perceber as diferenças:

- O agente half-duplex cortou na pausa, pois olhou apenas para o silêncio. O agente full-duplex disse "uhum" e esperou, porque entendeu que a frase não havia terminado.
- O agente half-duplex teve uma pausa perceptível antes de responder. O agente full-duplex respondeu rapidamente.
- Quando o usuário interrompeu, o agente half-duplex apenas parou e precisou iniciar um novo turno. O agente full-duplex entendeu o que o usuário disse e respondeu a isso.

**Mantenha-se atualizado:** inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

## Half-duplex vs full-duplex

Vamos tabular as diferenças entre agentes de voz half-duplex e full-duplex para facilitar o entendimento e ajudar você a decidir qual usar conforme o seu caso de uso.

| Aspecto | Agente de voz half-duplex | Agente de voz full-duplex |
| --- | --- | --- |
| Ouvir e falar | Um de cada vez | Ambos ao mesmo tempo |
| Arquitetura | Pipeline de VAD, ASR, LLM, TTS | Geralmente um único modelo de fala |
| Fim de turno | Decidido por silêncio ou detector de turno | Decidido pelo modelo a cada fatia de tempo |
| Intervalo de resposta | Maior, atrasos de cada parte se somam | Menor, cerca de 200 ms no Moshi |
| Interrupções | Barge-in interrompe o agente | Agente ouve, entende e ajusta |
| Backchannels como "uhum" | Impossível enquanto o usuário fala | Possível |
| Controle sobre cada parte | Alto, cada parte pode ser trocada | Baixo, tudo fica dentro de um único modelo |
| Chamadas de ferramentas e regras de negócio | Fácil, o LLM trabalha com texto | Mais difícil, o modelo trabalha principalmente com áudio |
| Depuração (debugging) | Fácil, podemos ler o texto em cada etapa | Mais difícil, a maior parte do trabalho ocorre em áudio |

## Quando usar cada um

Agora, a pergunta é: qual devemos usar?

**Agente de voz half-duplex:**

**Vantagens:**

- Cada parte pode ser escolhida e substituída separadamente. Podemos usar o melhor ASR, o melhor LLM e o melhor TTS para o nosso caso de uso.
- O LLM trabalha com texto, então é fácil adicionar [chamadas de ferramentas (tool calls)](/blog/function-calling-em-llms-como-funciona), conectar a bancos de dados e seguir regras de negócio.
- É fácil depurar, pois podemos ler o texto que entrou e saiu de cada etapa.
- É maduro e confiável para tarefas estruturadas.

**Desvantagens:**

- Há um intervalo de espera antes de cada resposta.
- Pode cortar os usuários durante pausas.
- Não consegue produzir backchannels.
- Interrupções são tratadas com barge-in, que pode parar o agente por engano.

**Agente de voz full-duplex:**

**Vantagens:**

- A conversa parece natural, próxima de conversar com uma pessoa.
- O intervalo de resposta é muito curto.
- Quando bem treinado, lida com pausas, interrupções e [fala sobreposta](https://outcomeschool.com/blog/overlapping-speech-in-voice-agents) de forma natural.
- Consegue produzir backchannels.

**Desvantagens:**

- Tudo fica dentro de um único modelo, tornando mais difícil controlar o que ele diz.
- Adicionar ferramentas e regras de negócio é mais difícil, pois o modelo trabalha principalmente com áudio e não com texto.
- Exige dados de treinamento com fala sobreposta entre duas pessoas, o que é difícil de coletar.
- Pode falar por cima do usuário ou ficar em silêncio na hora errada se não tiver aprendido bem o ritmo da conversa.

Portanto, se estivermos construindo um agente de atendimento ao cliente que precisa consultar pedidos, chamar APIs e seguir regras rígidas, um agente de voz half-duplex com boa detecção de turno e barge-in costuma ser a escolha prática. Se estivermos construindo um companheiro conversacional, um parceiro de prática de idiomas ou qualquer experiência em que a fluidez natural seja o mais importante, um agente de voz full-duplex costuma ser a melhor escolha.

Agora já entendemos como os agentes de voz half-duplex e full-duplex se diferenciam, como cada um funciona e quando usar cada abordagem.

## Perguntas Frequentes

### Barge-in é a mesma coisa que full-duplex?

Não. Barge-in não é a mesma coisa que full-duplex. O barge-in apenas permite que o usuário interrompa um agente half-duplex: o ouvinte detecta que o usuário começou a falar e interrompe a voz do agente. O que o usuário disse é processado depois como um novo turno. Já um agente full-duplex ouve e entende o usuário enquanto continua falando.

### O que é um backchannel em uma conversa por voz?

Um backchannel é um pequeno som de escuta como "uhum", "certo" ou "entendi" que dizemos enquanto a outra pessoa está falando. Ele comunica ao interlocutor "estou acompanhando você, continue". Um agente half-duplex não consegue produzir backchannels enquanto o usuário fala, mas um agente full-duplex consegue.

### O que é o Moshi?

Moshi é um modelo de fala full-duplex lançado pelo laboratório de pesquisa em IA Kyutai em 2024. Ele trabalha diretamente com áudio em fatias de 80 milissegundos e mantém um stream do usuário e um stream do agente rodando lado a lado. Segundo o artigo do Moshi, seu atraso fica em torno de 200 milissegundos na prática em uma única GPU.

### Como um agente de voz full-duplex decide quando ficar em silêncio?

Um agente de voz full-duplex trata o silêncio como uma saída. A cada fatia de tempo, o modelo decide se deve ficar quieto ou falar e, quando não deve falar, escreve tokens de áudio que soam como silêncio. Não há um temporizador de silêncio separado. O modelo aprende esse comportamento por meio do treinamento em conversas.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/half-duplex-vs-full-duplex-voice-agents).
