---
title: "Endpointing em Agentes de Voz: como detectar quando o usuário terminou de falar"
description: "Saiba como o endpointing em agentes de voz detecta o fim da fala combinando silêncio (VAD), contexto das palavras e prosódia sem cortar o usuário."
slug: endpointing-em-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/endpointing-in-voice-agents.webp
imageCaption: "Arquitetura de endpointing em agentes de voz combinando VAD, análise semântica do texto e prosódia para detectar o fim da fala."
comments: true
---

Endpointing é a parte de um assistente de voz que decide quando o usuário terminou de falar, para que o assistente saiba quando parar de ouvir e começar a responder. Ele faz isso observando o silêncio, ouvindo como o usuário fala e lendo o que o usuário disse até o momento.

Neste artigo, vamos aprender como o endpointing decide quando o usuário terminou de falar. Também veremos por que essa decisão é tão difícil, como funciona um temporizador simples de silêncio, como o Voice Activity Detection encontra fala e silêncio, como as palavras e o tom de voz ajudam, como todos esses sinais se combinam e como um assistente de voz real equilibra velocidade com não cortar o usuário.

Vamos cobrir os seguintes tópicos:

- O que é Endpointing?
- Por que o Endpointing é difícil?
- Abordagem 1: Temporizador de silêncio fixo
- Como funciona o Voice Activity Detection
- Abordagem 2: Lendo as palavras
- Abordagem 3: Ouvindo a voz
- Abordagem 4: Combinando todos os sinais
- Esperar demais vs cortar cedo demais
- Etapas extras ao redor do endpoint

## O que é Endpointing?

**Endpointing é o processo de detectar o ponto no tempo em que o usuário terminou seu turno de fala.**

Um assistente de voz nos escuta pelo microfone. Em algum momento, ele precisa dizer para si mesmo: "O usuário terminou. Agora é a minha vez de falar."

Esse momento é o endpoint. O endpointing também é chamado de **detecção de fim de turno (end-of-turn detection)** ou **detecção de turno (turn detection)**.

O endpointing é uma parte de um trabalho maior chamado turn-taking. Temos um artigo detalhado sobre [turn-taking em um agente de voz em IA](/blog/turn-taking-em-agentes-de-voz) que explica como o agente decide de quem é a vez de falar.

Digamos que perguntemos a um assistente de voz: "Como está o tempo em Déli hoje?"

O fluxo fica assim:

```text
Usuário fala: "Como está o tempo em Déli hoje?"
                        ↓
Endpointing decide: o usuário terminou
                        ↓
Reconhecimento de fala entrega o texto final
                        ↓
O modelo de IA escreve a resposta
                        ↓
Text-to-speech fala a resposta
```

Aqui, podemos ver que o assistente normalmente não começa sua resposta até que o endpoint seja decidido. Se o endpointing for lento, toda a resposta será lenta. Se o endpointing estiver errado, o assistente responde a metade de uma frase.

## Por que o Endpointing é difícil?

Quando conversamos com outra pessoa, geralmente sabemos quando ela terminou, muitas vezes antes mesmo de ela parar. Estudos sobre conversação humana mostram que o intervalo entre dois interlocutores costuma ser de apenas cerca de 200 milissegundos. Para uma máquina, igualar isso não é fácil.

O principal problema é que **silêncio nem sempre significa o fim**.

Humanos fazem pausas no meio de uma frase o tempo todo. Digamos que um usuário diga:

"Quero reservar um voo para... humm... Mumbai."

Aqui, há uma [pausa longa](/blog/pausas-longas-em-agentes-de-voz) depois de "para". Se o assistente tratar essa pausa como o fim, ele vai responder a "Quero reservar um voo para", que é um pedido incompleto. O usuário acaba sendo cortado.

Agora, considere o caso oposto. O usuário diz:

"Sim."

E então para. Aqui, o usuário claramente terminou. Se o assistente continuar esperando por mais, o usuário sente que o assistente está lento.

Portanto, o endpointing precisa resolver dois problemas ao mesmo tempo:

- Não [cortar o usuário no meio de um pensamento](/blog/por-que-agentes-de-voz-cortam-usuarios).
- Não fazer o usuário esperar depois que ele já terminou.

Esses dois objetivos puxam em direções opostas. A melhor maneira de aprender como o endpointing lida com isso é observar as abordagens uma por uma, da mais simples até a mais avançada.

## Abordagem 1: Temporizador de silêncio fixo

A forma mais simples de fazer endpointing é esperar pelo silêncio.

A regra é a seguinte:

```text
Se o usuário ficar em silêncio por 700 milissegundos,
então o usuário terminou de falar.
```

Aqui, 700 milissegundos é apenas um valor de exemplo para facilitar o entendimento. Sistemas reais escolhem seu próprio valor, que costuma ficar entre algumas centenas de milissegundos e cerca de um segundo.

Vamos ver como isso funciona passo a passo para "Como está o tempo em Déli hoje?":

**Passo 1:** O usuário começa a falar. O temporizador não está rodando.

**Passo 2:** O usuário diz "hoje" e para. O temporizador de silêncio começa em 0 milissegundos.

**Passo 3:** O silêncio continua e o temporizador chega a 700 milissegundos. O assistente decide que o usuário terminou.

Se o usuário começar a falar novamente antes de o temporizador atingir 700 milissegundos, o temporizador é reiniciado para 0.

**Vantagem:**

- É simples de construir e rápido de executar.

**Desvantagem:**

- Um único número fixo não serve para todas as situações. Um valor curto corta usuários que fazem pausas para pensar. Um valor longo faz toda resposta parecer lenta, mesmo para um simples "Sim."
- Toda resposta atrasa pelo menos o tempo total de espera, porque o assistente precisa esperar 700 milissegundos mesmo quando o usuário claramente terminou.

O problema dessa abordagem é que ela só escuta o silêncio, e o silêncio por si só não nos diz se o usuário terminou. Vamos ver como a próxima abordagem resolve esse problema.

Mas antes de avançar para a próxima abordagem, precisamos saber como a máquina sequer sabe se existe silêncio ou fala. É aqui que entra o Voice Activity Detection.

## Como funciona o Voice Activity Detection

**Voice Activity Detection (VAD) é um pequeno detector, hoje geralmente uma pequena [rede neural](/blog/redes-neurais-o-que-sao-como-funcionam), que escuta o áudio e nos diz se um humano está falando ou não a cada momento.**

O microfone nos entrega um fluxo contínuo de áudio. O VAD corta esse fluxo em [pequenos pedaços chamados **frames**](https://outcomeschool.com/blog/audio-frames-and-chunk-sizes). Um frame geralmente tem algumas dezenas de milissegundos de duração, por exemplo 20 ou 30 milissegundos.

Para cada frame, o VAD gera uma pontuação entre 0 e 1:

- Uma pontuação próxima de 1 significa "alguém está falando".
- Uma pontuação próxima de 0 significa "ninguém está falando".

O sistema define um limiar (threshold), por exemplo 0,5. Uma pontuação acima dele conta como fala, e uma pontuação abaixo conta como silêncio.

A saída fica assim:

```text
Frame   Score   Rótulo
1       0.95    fala
2       0.97    fala
3       0.92    fala
4       0.10    silêncio
5       0.05    silêncio
6       0.04    silêncio
```

Aqui, podemos ver que o usuário estava falando nos frames 1 a 3, e então o silêncio começou no frame 4.

**Nota:** Silêncio aqui não significa ausência total de som. Um ambiente quase sempre tem algum ruído, como um ventilador ou trânsito. Um bom VAD é treinado para diferenciar fala humana de ruído de fundo. Métodos antigos e simples verificavam apenas o volume do áudio, o que fazia com que falhassem com frequência em ambientes barulhentos.

Agora, o temporizador de silêncio da Abordagem 1 conta há quanto tempo o VAD está indicando "silêncio". Com frames de 30 milissegundos, 700 milissegundos de silêncio correspondem a cerca de 23 frames silenciosos seguidos. É assim que o VAD e o temporizador de silêncio trabalham juntos.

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

Mas o silêncio sozinho ainda não é suficiente. Vamos ver como o significado das palavras ajuda.

## Abordagem 2: Lendo as palavras

Quando escutamos alguém, usamos o significado das palavras para saber se a pessoa terminou. Vamos pegar duas frases:

- "Como está o tempo em Déli hoje?"
- "Como está o tempo em"

Mesmo sem ouvir nenhuma pausa, conseguimos perceber que a primeira frase está completa e a segunda não. A segunda claramente está esperando o nome de um lugar.

Um assistente de voz pode fazer a mesma coisa. Enquanto o usuário está falando, o modelo de reconhecimento de fala já está transformando o áudio em texto, pedaço por pedaço. Isso é chamado de **reconhecimento de fala em streaming (streaming speech recognition)**. Assim, a qualquer momento, o assistente tem o texto do que o usuário disse até ali.

Agora, podemos passar esse texto para um modelo pequeno que responde a uma pergunta:

**"Esta frase está completa ou o usuário vai dizer mais alguma coisa?"**

Esse modelo costuma ser chamado de **detector de turno (turn detector)** ou **modelo de fim de turno (end-of-turn model)**. Ele é treinado em muitas conversas reais, nas quais cada trecho de texto é rotulado como "finalizado" ou "não finalizado". Ele devolve uma probabilidade. Os números abaixo servem apenas para fins de entendimento:

| Texto até o momento | Probabilidade de o usuário ter terminado |
| --- | --- |
| "Como está o tempo em" | 0,05 |
| "Quero reservar um voo para" | 0,08 |
| "Como está o tempo em Déli hoje" | 0,94 |
| "Sim" | 0,90 |

Aqui, podemos ver que o modelo atribui uma probabilidade baixa às frases incompletas e uma probabilidade alta às completas.

Muitos detectores de turno também leem as últimas mensagens da conversa, não apenas a frase atual. Digamos que o assistente perguntou: "Qual é o seu número de telefone?" O usuário diz "98765" e faz uma pausa. Com a pergunta diante dele, o modelo percebe que [um número de telefone normalmente tem mais dígitos](/blog/entradas-incompletas-agentes-de-voz), então o usuário ainda não terminou.

Agora, o assistente pode ajustar quanto tempo espera com base nessa probabilidade:

- Se a probabilidade for alta, esperar um tempo curto, por exemplo 200 milissegundos.
- Se a probabilidade for baixa, esperar muito mais tempo, por exemplo 2 segundos.

Vamos voltar a "Quero reservar um voo para... humm... Mumbai." Quando o usuário faz uma pausa depois de "para", o detector de turno indica que a frase está incompleta. Então o assistente espera mais tempo. O usuário ganha tempo para pensar e diz "Mumbai". Agora a frase está completa, e o assistente responde rapidamente.

**Vantagem:**

- Entende quando uma frase está claramente inacabada, cortando os usuários com muito menos frequência.

**Desvantagem:**

- Depende do texto vindo do reconhecimento de fala. Se o texto estiver errado ou chegar atrasado, a decisão também fica errada ou atrasada.
- O texto perde a forma como algo foi dito. "Você vem." e "Você vem?" parecem iguais quando o reconhecimento de fala entrega o texto sem pontuação, mas soam de maneiras muito diferentes.

O problema dessa abordagem é que ela ignora a própria voz. Vamos ver como a próxima abordagem resolve esse problema.

## Abordagem 3: Ouvindo a voz

Quando humanos terminam uma frase, a própria voz dá pistas. Essas pistas são chamadas de **prosódia**. A prosódia é a melodia e o ritmo da fala. Ela abrange como a voz sobe e desce, quão rápido falamos e como alongamos os sons.

Algumas pistas comuns são:

- **Entonação descendente (falling pitch):** no final de uma afirmação, a voz geralmente desce. "Eu estou indo para casa." termina mais grave.
- **Entonação ascendente (rising pitch):** no final de uma pergunta, a voz costuma subir. "Você está indo para casa?" termina mais aguda.
- **Desaceleração:** as pessoas frequentemente alongam um pouco a última palavra quando terminam.
- **Sons de preenchimento (fillers):** sons como "humm" e "ééé" geralmente indicam que o usuário ainda está pensando e não terminou. Muitos modelos de reconhecimento de fala removem esses sons do texto, então apenas o áudio os preserva.
- **Inspiração:** uma respiração rápida muitas vezes significa que o usuário está prestes a continuar.

Um detector de turno baseado em áudio escuta diretamente o áudio, não o texto. Ele aprende essas pistas a partir de muitas conversas gravadas, onde cada instante é rotulado como "o turno terminou aqui" ou "o turno não terminou aqui".

Digamos que o usuário diga "Preciso de um táxi" e depois faça uma pausa, porque também quer acrescentar "e de um quarto de hotel". O texto "Preciso de um táxi" parece um pedido completo. Mas a voz manteve o tom nivelado no final em vez de cair, e isso indica ao modelo de áudio que o usuário provavelmente vai continuar.

**Vantagem:**

- Captura pistas que o texto não consegue registrar, como o tom de uma pergunta ou uma pausa de raciocínio.
- Não precisa esperar o reconhecimento de fala terminar.

**Desvantagem:**

- A prosódia varia de pessoa para pessoa, de idioma para idioma e de sotaque para sotaque. Um modelo treinado em um grupo de falantes pode ter desempenho pior com outros.

É hora de aprender como um sistema real usa todos os três sinais juntos.

## Abordagem 4: Combinando todos os sinais

Cada sinal é bom em algo e fraco em outra coisa:

| Sinal | No que é bom | Onde é fraco |
| --- | --- | --- |
| Silêncio (VAD) | Rápido, simples, funciona em qualquer idioma | Não consegue diferenciar uma pausa de um fim |
| Palavras (modelo de texto) | Sabe quando uma frase está inacabada | Depende do texto do reconhecimento de fala |
| Voz (modelo de áudio) | Ouve tom, fillers e pausas de pensamento | Varia entre falantes e sotaques |

Por isso, muitos assistentes de voz modernos [combinam esses sinais](/blog/deteccao-de-turno-silencio-vs-modelo). Uma forma comum de fazer isso é a seguinte:

```text
Áudio do microfone
        ↓
VAD: o usuário está falando ou em silêncio?
        ↓
Silêncio detectado, temporizador inicia
        ↓
Detector de turno analisa palavras, voz ou ambos
        ↓
Probabilidade de o usuário ter terminado
        ↓
Probabilidade alta: espera curta
Probabilidade baixa: espera longa
        ↓
Temporizador atinge o tempo de espera
        ↓
Endpoint decidido, assistente responde
```

Aqui, podemos notar alguns pontos importantes:

- O VAD está sempre rodando porque é barato. Ele decide quando consultar o detector de turno.
- Em muitos sistemas, o detector de turno roda apenas quando o silêncio começa, para que o modelo mais pesado não fique executando o tempo todo.
- O temporizador de silêncio ainda existe, mas sua duração não é mais fixa. Ela muda conforme o nível de confiança do detector de turno.
- Se o usuário voltar a falar durante a espera, o VAD detecta fala e o temporizador é reiniciado.
- Geralmente existe um tempo máximo de espera. Mesmo que o detector de turno diga "não terminou", o assistente não espera para sempre. Se o usuário ficar em silêncio por muito tempo, o assistente assume o turno.

Vamos percorrer um exemplo do início ao fim. O usuário diz: "Você pode definir um alarme para... humm... sete da manhã?"

**Passo 1:** O usuário diz "Você pode definir um alarme para... humm..." e faz uma pausa. O VAD detecta silêncio. O temporizador começa.

**Passo 2:** O detector de turno lê "Você pode definir um alarme para" e ouve o "humm". Ele atribui uma probabilidade baixa. Assim, o tempo de espera fica longo.

**Passo 3:** Antes que a espera longa termine, o usuário volta a falar. O VAD detecta fala e o temporizador reinicia. O usuário diz "sete da manhã".

**Passo 4:** O usuário para. O VAD detecta silêncio. O temporizador começa novamente.

**Passo 5:** O detector de turno lê a pergunta completa e ouve a entonação ascendente no final da pergunta. Ele atribui uma probabilidade alta. Assim, o tempo de espera fica curto.

**Passo 6:** A espera curta termina. O endpoint é decidido. O assistente responde: "Claro, defini um alarme para as 7h."

O usuário não foi cortado na pausa, e a resposta veio rapidamente no final real.

Para aprender como VAD, detecção de turno e o restante do pipeline se encaixam quando projetamos um Agente de Voz em IA em Tempo Real, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Esperar demais vs cortar cedo demais

Todo sistema de endpointing precisa equilibrar dois tipos de erro:

- **Endpoint antecipado (cortar o usuário):** o assistente acha que o usuário terminou, mas ele estava apenas fazendo uma pausa. O assistente responde a metade de um pedido. Isso irrita o usuário e frequentemente gera respostas erradas.
- **Endpoint tardio (esperar demais):** o usuário terminou, mas o assistente continua esperando. Isso parece lento e pouco natural.

Se diminuirmos a espera, temos menos endpoints tardios, mas mais endpoints antecipados. Se aumentarmos a espera, temos o oposto. Esse é um trade-off.

Temos um artigo detalhado sobre [como construir um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica como essa espera se encaixa em cada outra etapa da resposta.

Por isso, as equipes medem ambos os indicadores:

- **Latência:** quanto tempo passa entre o usuário realmente terminar e o assistente decidir que ele terminou.
- **Taxa de corte (cut-off rate):** com que frequência o assistente decide cedo demais e interrompe o usuário.

Em seguida, ajustam os tempos de espera e os limiares de probabilidade com base no caso de uso. Por exemplo, um assistente de voz para comandos rápidos como "Apague as luzes" pode usar esperas mais curtas. Já um assistente de voz para suporte ao cliente, onde usuários explicam problemas longos, precisa de esperas mais longas.

Temos um artigo detalhado sobre [como o endpointing dinâmico se adapta à velocidade com que o usuário fala](/blog/endpointing-dinamico-agentes-de-voz) que explica como a espera pode mudar para cada usuário.

**Mantenha-se atualizado:** inscreva-se em nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Etapas extras ao redor do endpoint

Mesmo com o melhor endpointing, erros vão acontecer. Por isso, assistentes de voz adicionam algumas etapas extras ao redor do endpoint.

**O usuário começa a falar novamente.** Digamos que o assistente decidiu o endpoint cedo demais e o usuário continuou falando. Um bom assistente percebe que o VAD detectou fala novamente, interrompe sua resposta e continua ouvindo o restante do pedido. Isso é chamado de **[barge-in](/blog/o-que-e-barge-in-agentes-de-voz)**, o que significa que o usuário pode interromper o assistente a qualquer momento.

**Começando o trabalho mais cedo.** Alguns sistemas [começam a preparar a resposta ao primeiro sinal de endpoint](/blog/geracao-especulativa-agentes-de-voz), antes de terem certeza absoluta. Se o usuário continuar falando, o sistema descarta esse trabalho, o que custa computação extra. Se o usuário realmente tiver terminado, a resposta já estará parcialmente pronta, escondendo parte do tempo de espera do usuário.

Agora já entendemos como o endpointing decide quando o usuário terminou de falar, por que isso é difícil e como um assistente de voz real equilibra velocidade com não cortar o usuário.

## Perguntas Frequentes

### Endpointing é a mesma coisa que Voice Activity Detection?

Não. O Voice Activity Detection apenas informa se um humano está falando em cada pequeno frame de áudio. O endpointing usa esse sinal de silêncio — e muitas vezes as palavras e a voz também — para decidir que o usuário terminou seu turno. Uma pausa que o VAD marca como silêncio nem sempre é o fim do turno.

### Quanto tempo um assistente de voz deve esperar em silêncio antes de responder?

Não existe um único valor certo. Um temporizador de silêncio fixo costuma ser configurado entre algumas centenas de milissegundos e cerca de um segundo. Com um detector de turno, a espera muda: uma espera curta, por exemplo 200 milissegundos, quando é provável que o usuário tenha terminado, e uma espera muito mais longa, por exemplo 2 segundos, quando a frase parece inacabada.

### O que acontece se o assistente decidir o endpoint cedo demais?

O assistente responde a metade de um pedido, o que irrita o usuário e muitas vezes gera respostas erradas. Um bom assistente lida com isso usando barge-in. Quando o VAD detecta que o usuário começou a falar novamente, o assistente interrompe sua resposta e continua ouvindo o restante do pedido.

### Por que sons de preenchimento como "humm" importam para o endpointing?

Sons de preenchimento como "humm" e "ééé" geralmente significam que o usuário ainda está pensando e não terminou. Muitos modelos de reconhecimento de fala removem esses sons do texto, portanto um detector de turno baseado apenas em texto não consegue vê-los. Um detector de turno baseado em áudio escuta a voz diretamente, então ainda consegue ouvi-los.

### O detector de turno roda o tempo todo?

Em muitos sistemas, não. O VAD está sempre rodando porque é barato, e o detector de turno costuma rodar apenas quando o silêncio começa, para que o modelo mais pesado não execute o tempo todo. Também existe geralmente um tempo máximo de espera, garantindo que o assistente assuma o turno se o usuário permanecer em silêncio por muito tempo.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/endpointing-in-voice-agents).
