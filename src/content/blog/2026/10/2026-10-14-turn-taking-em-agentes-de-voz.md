---
title: "Turn-Taking em Agentes de Voz: como funciona a troca natural de turnos na fala"
description: "Entenda como funciona o turn-taking em agentes de voz: quando começar a falar, detectar o fim do turno e lidar com interrupções naturais."
slug: turn-taking-em-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/what-is-turn-taking-in-a-voice-ai-agent.webp
imageCaption: "Fluxo de turn-taking em agentes de voz em IA ilustrando detecção de silêncio, compreensão semântica e gerenciamento de interrupções."
comments: true
---

Turn-taking em um agente de voz em IA é a habilidade de saber quando o usuário terminou de falar, quando o agente deve começar a falar e quando o agente deve parar porque o usuário quer falar novamente.

Neste artigo, vamos aprender sobre turn-taking em um agente de voz em IA. Também veremos como os seres humanos alternam turnos em uma conversa, por que isso é difícil para uma máquina, como um agente de voz em IA detecta o fim de um turno usando silêncio e significado, como ele lida com interrupções e sons curtos como "aham", e como modelos full-duplex seguem um caminho diferente.

Vamos cobrir os seguintes tópicos:

- O que é turn-taking?
- Como os humanos alternam turnos
- Como um agente de voz em IA funciona
- Por que o turn-taking é difícil para uma máquina
- As duas funções do turn-taking
- Abordagem 1: Esperar pelo silêncio
- Abordagem 2: Entender o significado
- Lidando com interrupções
- Nem todo som é um novo turno
- Agentes half-duplex vs full-duplex
- Um passo a passo completo

## O que é turn-taking?

**Turn-taking é a forma como dois interlocutores decidem quem fala e quando, para que não falem um por cima do outro e não deixem silêncios longos e constrangedores.**

Um **turno** é um bloco de fala de um interlocutor. Quando dizemos "Como está o tempo hoje?", essa frase completa é um turno. Quando a outra pessoa responde "Está ensolarado", esse é o próximo turno.

Portanto, uma conversa é uma cadeia de turnos:

```text
Usuário: Como está o tempo hoje?          (turno 1)
Agente:  Está ensolarado e faz 28 graus.  (turno 2)
Usuário: Devo levar um guarda-chuva?      (turno 3)
Agente:  Não, você não vai precisar.      (turno 4)
```

Um **[agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) de voz** é um sistema que conversa conosco usando voz. Nós falamos, ele escuta, pensa e responde falando. Robôs telefônicos de suporte ao cliente, assistentes de voz e recepcionistas de IA são todos agentes de voz em IA.

Para um agente de voz em IA, o turn-taking significa responder repetidamente a três perguntas:

- O usuário terminou de falar?
- É a minha vez de falar agora?
- O usuário começou a falar novamente enquanto eu estou falando?

Se o agente acertar essas respostas, a conversa parece natural.

## Como os humanos alternam turnos

Antes de irmos para o lado da máquina, precisamos entender como nós, humanos, fazemos isso.

Nós, humanos, somos muito bons em turn-taking. Um estudo com conversas em dez idiomas descobriu que o intervalo mais comum entre uma pessoa terminar de falar e a outra começar fica entre 0 e 200 milissegundos.

Esse intervalo é curto demais para ouvir a frase completa, pensar em uma resposta e só então começar a falar. Isso significa que começamos a preparar nossa resposta enquanto a outra pessoa ainda está falando. Nós prevemos quando ela está prestes a terminar.

Usamos vários sinais para isso:

- **As palavras:** "Quero reservar uma mesa para..." claramente não terminou.
- **O tom:** nossa voz geralmente cai no final de uma afirmação e costuma subir no final de uma pergunta de sim ou não.
- **A pausa:** uma pausa curta no meio de um pensamento é diferente de uma pausa no final.

Também fazemos mais duas coisas naturalmente:

- Paramos de falar quando a outra pessoa nos interrompe com algo importante.
- Dizemos pequenas coisas como "aham", "certo" e "ok" enquanto a outra pessoa está falando, apenas para mostrar que estamos ouvindo. Isso não toma o turno.

Um agente de voz em IA precisa aprender a fazer tudo isso, e ainda por cima em uma linha telefônica onde ele não consegue ver o usuário.

## Como um agente de voz em IA funciona

Agora, vamos ver o que existe dentro de um agente de voz em IA típico, porque o turn-taking fica bem no meio dele.

Muitos agentes de voz em IA usam um [pipeline com três partes principais](/blog/arquitetura-cascata-vs-speech-to-speech):

```text
          Usuário fala
               ↓
+------------------------------+
| Speech-to-Text (STT)         |
| som -> texto                 |
+------------------------------+
               ↓
+------------------------------+
| LLM                          |
| texto -> texto da resposta   |
+------------------------------+
               ↓
+------------------------------+
| Text-to-Speech (TTS)         |
| texto da resposta -> som     |
+------------------------------+
               ↓
          Agente fala
```

- **Speech-to-Text (STT):** converte a voz do usuário em texto. Também é chamado de ASR (Automatic Speech Recognition).
- **LLM (Large Language Model):** lê o texto e escreve uma resposta.
- **Text-to-Speech (TTS):** converte o texto da resposta de volta em voz.

Aqui, podemos ver que algo precisa decidir quando enviar as palavras do usuário para o LLM. Se enviarmos cedo demais, o LLM responde a metade de uma pergunta. Se enviarmos tarde demais, [o usuário espera em silêncio](/blog/time-to-first-audio-agentes-voz).

Essa decisão é o turn-taking.

Para aprender sobre Agentes de IA, Fundamentos de LLMs e como projetar um Agente de Voz em IA em Tempo Real, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Por que o turn-taking é difícil para uma máquina

Uma máquina não ouve uma conversa da mesma forma que nós. Ela apenas recebe um fluxo contínuo de som, fatiado em pequenos pedaços, por exemplo, um pedaço a cada 20 milissegundos.

O problema é que o mesmo som pode significar coisas diferentes.

Digamos que o usuário fique em silêncio por um segundo inteiro. Isso pode significar:

- O usuário terminou e está esperando a resposta.
- O usuário está pensando no que dizer em seguida.
- O usuário está lendo o número do cartão em um pedaço de papel.

O silêncio parece exatamente o mesmo nos três casos. Apenas o contexto consegue diferenciá-los.

Assim, o agente pode cometer dois tipos de erro:

- **Interromper cedo demais:** o usuário diz "Meu número de telefone é 98765..." e [faz uma pausa para conferir os próximos dígitos](/blog/entradas-incompletas-agentes-de-voz). O agente já entra dizendo "Obrigado" antes de o usuário terminar.
- **Esperar tempo demais:** o usuário faz uma pergunta simples e o agente espera dois segundos antes de responder. O usuário acha que a ligação caiu e diz "Alô?".

Um bom turn-taking mantém ambos os erros o mais baixos possível.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## As duas funções do turn-taking

Agora, podemos dividir o turn-taking em duas funções:

- **Detecção de fim de turno:** saber quando o usuário terminou, para que o agente possa começar a falar.
- **Gerenciamento de interrupções:** saber quando o usuário começa a falar enquanto o agente está falando, para que o agente possa parar.

A detecção de fim de turno também é chamada de **[endpointing](/blog/endpointing-em-agentes-de-voz)**, porque encontra o ponto final (end point) da fala do usuário.

Vamos começar pela detecção de fim de turno.

## Abordagem 1: Esperar pelo silêncio

A ideia mais simples é esta: se o usuário parar de fazer som por algum tempo, o turno dele acabou.

Para fazer isso, o agente precisa de uma forma de saber se o usuário está falando ou não. É aqui que entra o **Voice Activity Detection (VAD)**.

**Voice Activity Detection (VAD) é um componente pequeno e rápido, geralmente um modelo pequeno, que analisa cada pequeno pedaço de áudio e diz se ele contém fala humana ou não.**

Ele não entende palavras. Ele apenas responde "fala" ou "sem fala" para cada trecho de som, como abaixo:

```text
Trecho de áudio: 1      2      3      4       5          6          7
Som:             olá    como   vai    você    (silêncio) (silêncio) (silêncio)
VAD diz:         fala   fala   fala   fala    silêncio   silêncio   silêncio
```

Agora, adicionamos uma regra por cima do VAD:

**Se o VAD reportar silêncio por mais tempo que um valor fixo, por exemplo, 700 milissegundos, o turno terminou.**

Esse tempo fixo é chamado de **limiar de silêncio (silence threshold)** ou **timeout de silêncio (silence timeout)**.

Vamos ver isso em ação:

```text
+--------------------------------------------+
| Usuário diz "Como está o tempo hoje?"      |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| VAD: fala, fala, fala e depois silêncio    |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Silêncio dura 700 milissegundos            |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Fim de turno detectado                     |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Texto é enviado para o LLM                 |
+--------------------------------------------+
```

Essa abordagem é simples, rápida e barata.

O problema é que o agente agora precisa escolher um único número para o timeout, e nenhum número único funciona para todo mundo.

- Se o timeout for curto, por exemplo, 300 milissegundos, o agente responde rápido, mas interrompe sempre que o usuário [faz uma pausa para pensar](/blog/pausas-longas-em-agentes-de-voz).
- Se o timeout for longo, por exemplo, 1500 milissegundos, o agente raramente interrompe, mas toda resposta parece lenta.

Temos um artigo detalhado sobre [como construir um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica como esse tempo de espera se encaixa em cada outra etapa da resposta.

O silêncio por si só não sabe se a frase está completa. "Meu número é 98765" seguido de uma pausa parece idêntico a "Obrigado" seguido de uma pausa.

O problema dessa abordagem é que ela só escuta o som, não o significado. Vamos ver como a próxima abordagem resolve esse problema.

## Abordagem 2: Entender o significado

Nós, humanos, não esperamos por um silêncio fixo. Nós prestamos atenção no que está sendo dito. Portanto, a melhor ideia é dar ao agente a mesma capacidade.

Isso é chamado de **detecção semântica de turno (semantic turn detection)**. Semântico significa "relacionado ao significado".

**A detecção semântica de turno usa um modelo que lê as palavras (e às vezes escuta o tom) e prevê a chance de o usuário ter terminado seu turno.**

O modelo fornece um número entre 0 e 1. Um número próximo de 1 significa que o usuário muito provavelmente terminou. Vamos pegar um exemplo. O usuário para de falar após cada uma destas frases:

| O que o usuário disse | Chance de o turno ter terminado | O que o agente faz |
| --- | --- | --- |
| "Que horas vocês abrem?" | Alta, por exemplo 0,95 | Responde rapidamente |
| "Quero reservar uma mesa para" | Baixa, por exemplo 0,05 | Espera mais tempo |
| "O número do meu cartão é 4512 8890" | Baixa, por exemplo 0,20 | Espera mais tempo |
| "Ok, é só isso, obrigado." | Alta, por exemplo 0,97 | Responde rapidamente |

Aqui, podemos ver que as palavras nos dizem muito. Uma frase terminando em "para" claramente não está concluída. Uma pergunta completa como "Que horas vocês abrem?" está concluída.

Na prática, as duas abordagens são combinadas. O VAD continua detectando quando o usuário fica em silêncio. Em seguida, o [modelo de detecção de turno](/blog/deteccao-de-turno-silencio-vs-modelo) decide quanto tempo esperar, como abaixo:

```text
+-------------------------------------------------------------------+
| VAD detecta silêncio                                              |
+-------------------------------------------------------------------+
                                  ↓
+-------------------------------------------------------------------+
| Modelo de detecção de turno lê as palavras até o momento          |
+-------------------------------------------------------------------+
                  ↓                                  ↓
+-----------------------------------+ +-----------------------------+
| Frase parece completa             | | Frase parece incompleta     |
| esperar pouco tempo               | | esperar mais tempo          |
+-----------------------------------+ +-----------------------------+
                  ↓                                  ↓
+-------------------------------------------------------------------+
| Fim de turno detectado                                            |
+-------------------------------------------------------------------+
```

Assim, o timeout de silêncio deixa de ser um único número fixo. Ele fica curto quando o usuário parece ter terminado e longo quando o usuário parece estar no meio de um pensamento.

Temos um artigo detalhado sobre [como a geração especulativa de LLM começa a responder antes de o usuário terminar](/blog/geracao-especulativa-agentes-de-voz) que explica como o agente pode preparar sua resposta durante essa espera.

Alguns modelos de detecção de turno leem apenas o texto vindo do STT. Outros escutam o áudio diretamente, podendo usar também o tom da voz, como a queda de entonação no final de uma afirmação.

## Lidando com interrupções

Agora, vamos passar para a segunda função do turn-taking: lidar com interrupções.

Suponha que o agente esteja lendo uma longa lista de voos disponíveis. No meio, o usuário diz: "Espera, eu só quero voos de manhã." O agente precisa parar de falar e escutar.

Quando o usuário fala enquanto o agente está falando, isso é chamado de **[barge-in](/blog/o-que-e-barge-in-agentes-de-voz)**. O usuário "entra" (barges in) no turno do agente.

Para lidar com barge-in, o agente mantém seu VAD em execução mesmo enquanto está falando. O fluxo fica assim:

```text
+---------------------------------------------+
| Agente está falando                         |
+---------------------------------------------+
                       ↓
+---------------------------------------------+
| VAD detecta fala do usuário                 |
+---------------------------------------------+
                       ↓
+---------------------------------------------+
| Agente interrompe seu áudio imediatamente   |
+---------------------------------------------+
                       ↓
+---------------------------------------------+
| Agente escuta o novo turno do usuário       |
+---------------------------------------------+
                       ↓
+---------------------------------------------+
| LLM responde usando o novo pedido           |
+---------------------------------------------+
```

Existem alguns detalhes importantes aqui.

**Primeiro,** o agente precisa [parar rápido](/blog/parar-fala-instantaneamente-agentes-voz). Se o agente continuar falando por mais dois segundos depois que o usuário começa, o usuário se sente ignorado.

**Segundo,** o agente não pode ouvir a si mesmo. O microfone pode captar a própria voz do agente saindo do alto-falante. Se o agente tratar sua própria voz como se fosse o usuário, ele ficará se interrompendo o tempo todo. Para resolver isso, sistemas de voz usam **cancelamento de eco (echo cancellation)**, que remove a própria voz do agente da entrada do microfone.

**Terceiro,** o agente precisa [lembrar o que o usuário realmente ouviu](/blog/truncamento-de-contexto-interrupcao-voz). Se o agente planejou dizer cinco frases, mas foi interrompido após duas, o [histórico da conversa](/blog/memoria-em-agentes-de-ia) deve registrar apenas essas duas. Caso contrário, o LLM vai assumir que o usuário ouviu informações que nunca foram ditas.

## Nem todo som é um novo turno

Agora, a próxima grande pergunta é: o agente deve parar toda vez que o usuário fizer um som?

A resposta é não.

Enquanto o agente está falando, o usuário pode dizer "aham", "ok", "certo" ou "hum-hum". Isso é chamado de [**backchannels**](/blog/backchannels-em-agentes-de-voz). Eles significam "Estou ouvindo, pode continuar." Não são uma tentativa de tomar o turno.

Também existem sons que nem são fala do usuário: uma tosse, uma porta batendo, uma TV ao fundo ou outra pessoa conversando na sala.

Se o agente parar para cada som desse tipo, ele ficará se cortando no meio das próprias frases. Portanto, o agente precisa [saber a diferença](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz):

| Som enquanto o agente está falando | O que significa | O que o agente faz |
| --- | --- | --- |
| "Aham", "ok", "certo" | Estou ouvindo | Continua falando |
| Tosse, ruído de fundo | Não é um turno | Continua falando |
| "Espera, para", "Não, eu quis dizer segunda" | Quero o turno | Para e escuta |

Uma forma comum de fazer isso é esperar um pouco antes de parar. Por exemplo, o agente só para se o usuário continuar falando por um tempo mínimo, como meio segundo, ou somente se as palavras do usuário forem mais do que um simples "ok". Alguns sistemas também usam um modelo treinado para reconhecer backchannels.

**Mantenha-se atualizado:** inscreva-se em nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Agentes half-duplex vs full-duplex

Agora, é hora de conhecer um design diferente.

O agente em pipeline que vimos funciona de forma [**half-duplex**](/blog/half-duplex-vs-full-duplex-agentes-voz). Isso significa que ele trata a conversa como turnos estritos. Ou é a vez do usuário, ou é a vez do agente. O sistema de turn-taking decide quando alternar entre os dois. Um walkie-talkie funciona assim: uma pessoa fala, depois a outra. Mesmo com barge-in, o agente escuta enquanto fala apenas para saber quando parar.

Um agente **full-duplex** funciona mais como uma ligação telefônica entre duas pessoas. Ele escuta e fala ao mesmo tempo, o tempo todo.

Modelos de fala full-duplex, como o Moshi da Kyutai, recebem o áudio do usuário e produzem o áudio do agente juntos, em fluxos paralelos. Não existe um componente separado que diz "agora o turno acabou". O próprio modelo aprende quando falar, quando ficar em silêncio, quando dizer "aham" e quando parar, sendo treinado em grandes volumes de áudio de conversas.

Vamos tabular as diferenças entre agentes half-duplex e full-duplex para facilitar seu entendimento.

| Ponto | Half-duplex (pipeline) | Full-duplex |
| --- | --- | --- |
| Escuta e fala | Turnos estritos, um lado de cada vez | Ambos ao mesmo tempo |
| Decisão de turno | VAD e modelo de detecção de turno separados | Aprendida dentro do modelo |
| Backchannels | Precisam ser tratados com lógica extra | Aprendidos pelo modelo a partir de conversas |
| Controle e depuração | Mais fácil, cada parte pode ser verificada | Mais difícil, tudo está dentro de um único modelo |
| Uso típico | Muitos agentes de voz em produção | Pesquisa e produtos iniciais |

Aqui, podemos ver que a abordagem full-duplex é mais próxima de como os humanos conversam. Porém, a abordagem em pipeline é mais fácil de construir, controlar e [conectar com ferramentas](/blog/function-calling-em-llms-como-funciona) e lógica de negócio. Por isso, muitos agentes de voz em IA em produção usam o pipeline com um turn-taking cuidadoso.

Temos um artigo detalhado sobre [System Design de um Agente de Voz em IA em Tempo Real](/blog/system-design-agente-de-voz-tempo-real) que cobre o sistema completo de ponta a ponta.

## Um passo a passo completo

Agora, vamos juntar tudo em um exemplo completo. Suponha que um usuário ligue para o agente de voz em IA de um restaurante.

**Passo 1:** O usuário diz "Quero reservar uma mesa para..." e faz uma pausa para pensar. O VAD detecta silêncio. O modelo de detecção de turno vê uma frase inacabada e dá uma pontuação baixa, então o agente continua esperando em vez de interromper.

**Passo 2:** O usuário continua: "...quatro pessoas amanhã às 20h." O VAD detecta silêncio novamente. Desta vez, o modelo de detecção de turno vê uma frase completa e dá uma pontuação alta, então o agente espera apenas um tempo curto. O fim do turno é detectado.

**Passo 3:** O texto vai para o LLM, que escreve uma resposta. O TTS começa a falar: "Claro. Temos mesas disponíveis às 20h no salão principal e no terraço. O terraço tem vista para..."

**Passo 4:** Enquanto o agente está falando, o usuário diz "aham". O agente reconhece isso como um backchannel e continua falando.

**Passo 5:** Então o usuário diz: "Espera, terraço por favor." Essa é uma interrupção real. O VAD detecta fala contínua e o agente interrompe seu áudio imediatamente. O histórico da conversa registra apenas a parte da resposta que o usuário realmente ouviu.

**Passo 6:** O agente processa o novo turno e responde: "Ótimo, reservei uma mesa no terraço para quatro pessoas amanhã às 20h."

Agora já entendemos o que é turn-taking em um agente de voz em IA, como o agente decide quando falar e quando parar, e como modelos full-duplex lidam com isso de forma diferente.

## Perguntas Frequentes

### O que é endpointing em um agente de voz em IA?

Endpointing é outro nome para detecção de fim de turno. Ele encontra o ponto final da fala do usuário, para que o agente saiba que o usuário terminou e que pode começar a falar. Uma versão simples espera por um silêncio fixo, e uma versão melhor também lê as palavras para julgar se a frase está completa.

### Qual é um bom timeout de silêncio para um agente de voz em IA?

Não existe um único número que funcione para todos. Um timeout curto, como 300 milissegundos, faz o agente responder rápido, mas interromper quando o usuário faz uma pausa para pensar. Um timeout longo, como 1500 milissegundos, evita interrupções, mas faz toda resposta parecer lenta. A detecção semântica de turno resolve isso tornando o timeout curto quando a frase parece completa e longo quando não parece.

### Por que um agente de voz em IA precisa de cancelamento de eco?

O microfone pode captar a própria voz do agente saindo do alto-falante. Se o agente tratar sua própria voz como a do usuário, ele ficará se interrompendo constantemente. O cancelamento de eco remove a própria voz do agente da entrada do microfone, de modo que apenas a fala do usuário dispare uma interrupção.

### O que acontece com a resposta do agente quando o usuário o interrompe?

O agente interrompe seu áudio imediatamente e o histórico da conversa registra apenas a parte da resposta que o usuário realmente ouviu. Se o agente planejou cinco frases, mas foi interrompido após duas, apenas essas duas são mantidas. Caso contrário, o LLM assumiria que o usuário ouviu informações que nunca foram faladas.

### Quão rápido os humanos alternam turnos em uma conversa?

Muito rápido. Um estudo de conversas em dez idiomas descobriu que o intervalo mais comum entre uma pessoa terminar e a outra começar fica entre 0 e 200 milissegundos. Isso é curto demais para ouvir a frase inteira e depois pensar em uma resposta, portanto preparamos nossa resposta enquanto a outra pessoa ainda está falando.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/what-is-turn-taking-in-a-voice-ai-agent).
