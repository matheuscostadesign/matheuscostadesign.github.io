---
title: "Streaming TTS: como sintetizadores começam a falar antes da frase inteira chegar"
description: "Entenda como um modelo TTS começa a falar antes da frase completa chegar, lendo pequenos trechos em streaming com lookahead reduzido."
slug: streaming-tts-sintese-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/streaming-tts.webp
imageCaption: "Arquitetura de Streaming TTS demonstrando síntese incremental de voz com janela reduzida de lookahead"
comments: true
---

Um modelo TTS começa a falar antes de a frase inteira chegar lendo o texto em pequenos trechos conforme ele entra, mantendo-se apenas algumas palavras atrás do texto e transformando cada trecho em som enquanto o restante da frase ainda está sendo escrito.

Neste artigo, vamos aprender como um modelo TTS começa a falar antes de a frase completa chegar. Também veremos por que esperar pela frase inteira faz um assistente de voz parecer lento, por que um modelo TTS precisa enxergar as palavras futuras, como se comparam a fala frase por frase e palavra por palavra, como um pequeno lookahead de algumas palavras resolve o problema, como modelos mais recentes leem texto e falam ao mesmo tempo e onde essa abordagem funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O problema: o texto chega devagar
- Por que um modelo TTS precisa da frase inteira?
- Abordagem 1: Esperar pela resposta completa
- Abordagem 2: Falar frase por frase
- Abordagem 3: Falar palavra por palavra
- Abordagem 4: Falar com um pequeno lookahead
- Abordagem 5: Modelos que leem e falam ao mesmo tempo
- Um passo a passo com números
- Onde funciona bem e onde falha

## O problema: o texto chega devagar

**TTS (Text-to-Speech)** é um modelo que recebe texto como entrada e nos entrega áudio falado como saída.

Suponha que estamos conversando com um [assistente de voz](/blog/system-design-agente-de-voz-tempo-real). Fazemos uma pergunta. O assistente funciona da seguinte forma:

```text
Nossa voz
    ↓
ASR (fala para texto)
    ↓
LLM (escreve a resposta)
    ↓
TTS (texto para fala)
    ↓
Alto-falante
```

Aqui, o LLM (Large Language Model) não escreve a resposta inteira de uma só vez. Ele escreve a resposta [um token por vez](/blog/token-streaming-em-llms). Um [token](/blog/tokenizacao-em-llms) é um pequeno pedaço de texto, geralmente uma palavra ou parte de uma palavra.

Portanto, o texto chega ao modelo TTS aos poucos, assim:

```text
"Claro,"
"Claro, o"
"Claro, o clima"
"Claro, o clima em"
"Claro, o clima em Déli"
"Claro, o clima em Déli está"
...
```

Agora, a pergunta é: quando o modelo TTS deve começar a falar?

Se ele esperar pela resposta inteira, ficamos em silêncio. Se começar cedo demais, a voz soa errada.

Antes de partir para as abordagens, precisamos entender por que um modelo TTS deseja a frase completa em primeiro lugar.

## Por que um modelo TTS precisa da frase inteira?

Um leitor humano olha adiante enquanto lê em voz alta. Nossos olhos estão sempre algumas palavras à frente da nossa boca. Um modelo TTS também precisa desse contexto futuro, por três motivos.

**Motivo 1: A pronúncia depende das próximas palavras.**

Considere a palavra em inglês "read".

- "I read books every day." (Eu leio livros todos os dias.) Aqui, "read" soa como "reed".
- "I read that book last year." (Eu li aquele livro no ano passado.) Aqui, "read" soa como "red".

Quando o modelo TTS vê apenas "I read", ele não tem como saber qual som está correto. A resposta está nas palavras que vêm depois.

**Motivo 2: A entonação da frase depende do final.**

A subida e a descida da nossa voz são chamadas de **prosódia** (*prosody*). Ela inclui altura tonal (*pitch*), velocidade, pausas e ênfase nas palavras.

Considere estas duas frases:

- "Você vem amanhã."
- "Você vem amanhã?"

As palavras são exatamente as mesmas. Apenas o último sinal é diferente. Porém, a segunda é uma pergunta, então nossa voz sobe no final. O modelo TTS só descobre isso quando vê o ponto de interrogação lá no fim.

**Motivo 3: Números e abreviações dependem do contexto.**

Considere abreviações como "Dr." e "St." em inglês. "Dr." pode significar "Doctor" (Doutor) ou "Drive" (Avenida/Alameda). Da mesma forma, um número como "2025" pode ser lido como "two thousand twenty-five" ou "twenty twenty-five" (no inglês, ou variar conforme seja um ano, código ou valor). O modelo TTS precisa das palavras vizinhas para decidir.

A maioria dos modelos TTS é treinada em frases completas, portanto eles sempre enxergam as palavras futuras. É por isso que soam naturais, e é também por isso que demoram para começar.

Agora, vamos ver as abordagens uma por uma.

## Abordagem 1: Esperar pela resposta completa

Esta é a abordagem mais simples. Esperamos até o LLM terminar toda a resposta e só então entregamos o texto completo ao modelo TTS.

```text
LLM escreve a resposta completa (3 segundos)
    ↓
TTS cria o áudio completo (1 segundo)
    ↓
Áudio começa a tocar
```

Aqui, o usuário não ouve nada por cerca de 4 segundos. Em uma conversa, isso parece muito lento. Uma [pausa normal entre duas pessoas conversando](/blog/turn-taking-em-agentes-de-voz) costuma ficar bem abaixo de um segundo.

**Vantagem:** A voz soa o mais natural possível, porque o modelo TTS vê tudo.

**Desvantagem:** O silêncio antes do primeiro som cresce conforme o tamanho da resposta. Uma resposta longa significa uma espera longa.

O tempo desde o fim da nossa pergunta até o primeiro som que ouvimos é chamado de **[time to first audio](/blog/time-to-first-audio-agentes-voz)** (tempo até o primeiro áudio). Esse é o número que queremos reduzir. Temos um artigo detalhado sobre [como construir um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica como cada etapa soma tempo à espera.

O problema dessa abordagem é que o usuário espera pela resposta inteira. Vamos ver como a próxima abordagem resolve isso.

## Abordagem 2: Falar frase por frase

Aqui, esperamos apenas pela primeira frase completa. Continuamos coletando o texto do LLM em um buffer até que uma frase termine. Assim que encontramos um sinal de final de frase como ".", "?" ou "!", enviamos essa frase ao modelo TTS.

Vamos ver a ideia em código abaixo:

```python
buffer = ""

for token in llm_stream():
    buffer += token
    if buffer.strip().endswith((".", "?", "!")):
        audio = tts.synthesize(buffer)
        play(audio)
        buffer = ""
```

Aqui, temos:

- `llm_stream()` nos entrega um token por vez vindo do LLM.
- `buffer` acumula os tokens.
- Quando o buffer termina com um sinal de final de frase, nós o enviamos para `tts.synthesize()`.
- Reproduzimos o áudio e esvaziamos o buffer para a próxima frase.

Para facilitar o entendimento, o código foi mantido simples. Em um sistema real, `play()` roda em segundo plano, de modo que o laço continua lendo novos tokens enquanto o áudio toca.

Assim, enquanto a primeira frase está tocando, o LLM continua escrevendo a segunda frase, e o próximo áudio normalmente já está pronto quando o primeiro termina.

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

**Vantagem:** Cada frase está completa, então o modelo recebe todas as pistas necessárias para a pronúncia e a entonação.

**Desvantagem:** Ainda esperamos pela primeira frase inteira. Se a primeira frase for longa, a espera será longa.

**Observação:** Sistemas reais também dividem o texto em vírgulas quando uma frase fica longa demais, mas a espera ainda depende do tamanho do primeiro trecho. Além disso, uma regra simples como a nossa quebra incorretamente em abreviações como "Dr.", então sistemas reais usam divisores de frases (*sentence splitters*) mais sofisticados.

Essa abordagem é muito comum em assistentes de voz porque é simples e funciona com qualquer modelo TTS. Temos um artigo detalhado sobre [como o sentence chunking alimenta a saída do LLM no TTS mais rapidamente](/blog/sentence-chunking-para-tts) que explica esse processo passo a passo.

O problema dessa abordagem é que o time to first audio ainda depende do tamanho da primeira frase. Vamos ver como a próxima abordagem lida com isso.

## Abordagem 3: Falar palavra por palavra

Agora, vamos ao outro extremo. Enviamos cada palavra ao modelo TTS no instante em que ela chega.

```text
Chega: "Claro,"    Fala: "Claro,"
Chega: "o"         Fala: "o"
Chega: "clima"     Fala: "clima"
```

**Vantagem:** O time to first audio é muito pequeno. Começamos a falar logo após a primeira palavra.

**Desvantagem:** A voz soa quebrada e robótica.

Por quê? Porque cada palavra é falada isoladamente, sem nenhuma noção do que vem a seguir. Todos os três motivos que vimos antes voltam a aparecer:

- "I read" é falado no chute, e o chute muitas vezes sai errado.
- A voz não sobe em uma pergunta, porque o ponto de interrogação ainda não chegou.
- "Dr." é lido sem saber se significa "Doctor" ou "Drive".

Além disso, cada palavra ganha seu próprio pequeno início e fim, eliminando a fluidez natural entre as palavras.

O problema dessa abordagem é que o modelo TTS não enxerga nada do futuro. Vamos ver como a próxima abordagem resolve essa questão.

## Abordagem 4: Falar com um pequeno lookahead

É aqui que o **lookahead** entra em cena.

**Lookahead significa que, antes de o modelo TTS falar uma palavra, ele espera até ter visto mais algumas palavras depois dela.**

Assim, não esperamos pela frase inteira e também não falamos cada palavra isolada. Ficamos apenas algumas palavras atrás do texto, exatamente como um leitor humano cujos olhos vão um pouco à frente da boca.

Agora, voltemos ao assunto principal.

Pesquisadores do Baidu descreveram essa ideia no artigo científico de 2020 *"Incremental Text-to-Speech Synthesis with Prefix-to-Prefix Framework"*. **TTS incremental** (*Incremental TTS*) significa criar fala pedaço por pedaço conforme o texto chega. Um **prefixo** (*prefix*) é a parte inicial de uma frase. Ou seja, o modelo gera o começo do áudio usando apenas o começo do texto e continua gerando conforme mais texto chega. Nos testes em inglês e chinês, um lookahead de apenas 1 ou 2 palavras produziu uma fala com naturalidade próxima à do TTS de frase completa.

Suponha que nosso lookahead seja de 2 palavras. O processo funciona assim:

```text
Texto visto até agora:  "I"
Falado até agora:       (nada ainda)

Texto visto até agora:  "I read"
Falado até agora:       (nada ainda)

Texto visto até agora:  "I read that"
Falado até agora:       "I"

Texto visto até agora:  "I read that book"
Falado até agora:       "I read"

Texto visto até agora:  "I read that book last"
Falado até agora:       "I read that"
```

Aqui, podemos ver que a palavra "read" só é falada depois que o modelo já viu "that book". Agora o modelo tem mais contexto para escolher o som correto. No entanto, a pista mais clara aqui é "last year", que está a 4 palavras de distância. Um lookahead de 2 palavras não alcança esse trecho, então o modelo ainda precisa adivinhar. Voltaremos a isso nos casos de falha.

Outro detalhe importante a notar: o modelo não descarta o áudio que já produziu. Ele preserva o áudio anterior e continua suavemente de onde parou. Dessa forma, as transições entre palavras soam naturais.

A melhor parte é que a espera não depende mais do comprimento da frase. Ela depende apenas do lookahead. Tenha a frase 5 ou 50 palavras, começamos a falar após as primeiras palavras.

Veja na tabela abaixo as diferenças entre as quatro primeiras abordagens para facilitar a comparação:

| Abordagem | Quando a fala começa? | Quão natural é a voz? |
| --- | --- | --- |
| Esperar pela resposta completa | Após toda a resposta | Mais natural |
| Frase por frase | Após a primeira frase | Natural |
| Palavra por palavra | Após a primeira palavra | Quebrada e robótica |
| Pequeno lookahead | Após as primeiras palavras | Próxima do natural |

O problema dessa abordagem é que o modelo TTS tradicional foi treinado em frases completas. Quando o alimentamos com meias frases, ele encontra algo que não viu durante o treinamento, o que pode prejudicar a qualidade. Vamos ver como a próxima abordagem resolve isso.

## Abordagem 5: Modelos que leem e falam ao mesmo tempo

A ideia mais recente é treinar o próprio modelo para receber texto e produzir áudio simultaneamente. Esses modelos costumam ser chamados de modelos TTS **dual-streaming** ou **bistreaming**. Eles lidam com dois fluxos ao mesmo tempo: texto entrando e áudio saindo.

Antes de mergulhar em como eles funcionam, precisamos conhecer os **speech tokens** (tokens de fala). Muitos modelos TTS modernos não geram ondas sonoras diretamente. Primeiro, eles produzem [speech tokens](https://outcomeschool.com/blog/spoken-language-model), que são pequenos códigos onde cada código representa uma minúscula fatia de som. Em seguida, uma segunda etapa converte esses códigos na onda sonora real, bloco por bloco (*chunk by chunk*), permitindo que o som comece a tocar cedo.

Agora, vejamos duas maneiras de fazer isso.

**Forma 1: Intercalação de tokens de texto e tokens de fala (*Interleaving*).**

O CosyVoice 2, modelo TTS da Alibaba, utiliza essa técnica. Durante o treinamento, ele mistura tokens de texto e tokens de fala em uma proporção fixa. No artigo original, a proporção é de 5 tokens de texto seguidos por 15 tokens de fala. O CosyVoice 2 gera 25 tokens de fala para cada segundo de áudio, então 15 tokens de fala equivalem a cerca de 0,6 segundo de fala.

```text
5 tokens de texto
    ↓
15 tokens de fala
    ↓
próximos 5 tokens de texto
    ↓
próximos 15 tokens de fala
    ↓
...
```

Aqui, o modelo aprende um hábito simples: ler um pouco de texto, falar um pouco de áudio, ler um pouco mais, falar um pouco mais. Portanto, no momento do uso, ele não precisa da frase inteira. Ele precisa apenas dos próximos 5 tokens de texto para produzir os próximos 15 tokens de fala. Quando o modelo está pronto para receber mais texto, ele emite um **filling token** (token de preenchimento) especial, avisando o sistema para trazer os próximos 5 tokens de texto.

**Forma 2: Um atraso fixo entre o texto e o áudio.**

O *Delayed Streams Modeling*, da Kyutai — um laboratório de pesquisa em IA em Paris —, segue essa estratégia. Ele coloca texto e áudio no mesmo relógio, e o fluxo de áudio é mantido um número fixo de passos atrás do fluxo de texto. Assim, quando o modelo fala um instante de áudio, ele já leu um pouco do texto que vem logo depois.

Trata-se da mesma ideia de lookahead da Abordagem 4. A diferença é que o modelo é treinado com esse atraso desde o início, portanto receber meia frase é completamente normal para ele, e não uma surpresa.

**Vantagem:** A voz soa natural e o primeiro áudio chega rapidamente.

**Desvantagem:** Precisamos de um modelo treinado especificamente dessa maneira. Não dá para pegar qualquer modelo TTS e obter esse comportamento.

Para aprender sobre Modelos Generativos Multimodais e como projetar um Agente de Voz em IA em Tempo Real de ponta a ponta, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

Agora, vamos fazer um passo a passo com números.

## Um passo a passo com números

Suponha que o LLM escreve 10 tokens por segundo e a resposta seja:

"Sure, the weather in Delhi is sunny today, with a high of thirty degrees." ("Claro, o clima em Déli está ensolarado hoje, com máxima de trinta graus.")

Para fins didáticos, vamos considerar cada palavra como um token. Essa resposta tem 14 tokens. Vamos assumir também que o modelo TTS leva 0,2 segundo para criar o primeiro trecho de áudio assim que recebe o texto de que precisa.

**Abordagem 1: Esperar pela resposta completa.**

- O LLM leva 14 / 10 = 1,4 segundo para escrever todos os 14 tokens.
- Em seguida, o modelo TTS leva 0,2 segundo para gerar o primeiro trecho de áudio.
- O primeiro som chega em cerca de 1,4 + 0,2 = 1,6 segundo.

**Abordagem 2: Frase por frase.**

- Essa resposta tem apenas uma frase, então o resultado é igual ao da Abordagem 1.
- O primeiro som chega em cerca de 1,6 segundo.

**Abordagem 4: Lookahead de 2 palavras.**

- Para falar a primeira palavra "Sure,", precisamos ver mais 2 palavras, "the weather". Isso dá 3 tokens.
- O LLM leva 3 / 10 = 0,3 segundo para escrevê-los.
- O primeiro som chega em cerca de 0,3 + 0,2 = 0,5 segundo.

**Abordagem 5: Intercalando 5 tokens de texto com 15 tokens de fala.**

- O modelo precisa dos primeiros 5 tokens de texto antes de começar a falar.
- O LLM leva 5 / 10 = 0,5 segundo para escrevê-los.
- O primeiro som chega em cerca de 0,5 + 0,2 = 0,7 segundo.

Aqui podemos perceber que ler apenas alguns tokens à frente reduz o primeiro som de 1,6 segundo para 0,5 ou 0,7 segundo. Além disso, se a resposta tivesse 3 frases, a Abordagem 1 ficaria muito mais lenta, enquanto as Abordagens 4 e 5 continuariam começando no mesmo tempo.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Onde funciona bem e onde falha

**Funciona bem quando:**

- A resposta vem de um LLM, token por token, em uma conversa ao vivo.
- As pistas de que uma palavra precisa estão próximas dela, dentro das palavras seguintes.
- O texto é simples e direto, sem muitos números ou abreviações.

**Falha ou encontra dificuldades quando:**

- O significado de uma palavra inicial depende de uma palavra muito à frente. Um lookahead de 2 ou 3 palavras não enxerga tão longe, obrigando o modelo a adivinhar.
- O ponto de interrogação chega apenas no finalzinho. Com um lookahead curto, o modelo só descobre que se trata de uma pergunta perto do fim, então o começo da frase já foi falado na entonação de uma afirmação comum.
- Em alguns idiomas, como hindi e japonês, o verbo costuma aparecer no final da frase. O modelo só vê a ação principal no fim, e a entonação da frase inteira depende dela.
- O texto contém elementos como "2025", "Dr." ou "US$ 5,50", que frequentemente precisam das palavras seguintes para serem lidos corretamente.

Portanto, existe sempre um equilíbrio entre velocidade e qualidade. Um lookahead maior gera uma fala melhor, mas traz uma espera maior. Um lookahead menor permite começar mais rápido, mas causa mais erros. Devemos escolher o tamanho do lookahead de acordo com o nosso caso de uso.

Agora entendemos como um modelo TTS começa a falar antes de a frase inteira chegar, por que ele deseja ver as palavras futuras e como um pequeno lookahead permite começar cedo mantendo a naturalidade da voz.

## Perguntas Frequentes

### O que é time to first audio em um assistente de voz?

Time to first audio (tempo até o primeiro áudio) é o tempo entre o final da nossa pergunta e o primeiro som que ouvimos. Esse é o número que queremos minimizar. Quando esperamos pela resposta completa, ele cresce conforme o tamanho da resposta. Com um pequeno lookahead, ele depende apenas do lookahead, e não do comprimento da frase.

### O que é prosódia em TTS?

Prosódia (*prosody*) é a subida e a descida da nossa voz. Ela envolve altura tonal, ritmo, pausas e ênfase nas palavras. Por exemplo, em "Você vem amanhã?", nossa voz sobe no final porque é uma pergunta. Um modelo TTS só descobre isso quando enxerga o ponto de interrogação no final da frase.

### O que são speech tokens em um modelo TTS?

Speech tokens (tokens de fala) são pequenos códigos em que cada código representa uma minúscula fatia de som. Muitos modelos TTS modernos não geram ondas sonoras diretamente. Primeiro, eles geram speech tokens. Depois, uma segunda etapa transforma esses códigos na onda sonora real, bloco por bloco, para que o áudio possa começar a tocar cedo.

### De quantas palavras de lookahead um modelo TTS precisa?

Apenas algumas. No artigo do Baidu sobre TTS incremental, um lookahead de apenas 1 ou 2 palavras produziu uma fala próxima à qualidade do TTS de frase completa nos testes em inglês e chinês. Um lookahead maior gera melhor qualidade com maior espera, enquanto um lookahead menor inicia mais rápido porém com mais erros.

### O que é um filling token no CosyVoice 2?

Um filling token (token de preenchimento) é um token especial emitido pelo CosyVoice 2 quando está pronto para receber mais texto. Ele instrui o sistema a fornecer os próximos 5 tokens de texto. Isso acompanha o hábito aprendido pelo modelo durante o treinamento: ler um pouco de texto, falar um pouco de áudio, ler um pouco mais e falar um pouco mais.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/streaming-tts).
