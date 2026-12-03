---
title: "Arquitetura em Cascata vs Speech-to-Speech: como escolher para agentes de voz"
description: "Compare arquitetura em cascata (STT, LLM e TTS) e Speech-to-Speech em agentes de voz e saiba escolher entre controle, precisão, velocidade e naturalidade."
slug: arquitetura-cascata-vs-speech-to-speech
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/cascaded-vs-speech-to-speech.webp
imageCaption: "Comparativo visual entre a arquitetura em cascata (STT, LLM e TTS) e a arquitetura Speech-to-Speech unificada para agentes de voz em IA"
comments: true
---

Arquitetura em Cascata vs Speech-to-Speech é a escolha entre construir um agente de voz como uma cadeia de três modelos (Speech-to-Text, depois um LLM e, em seguida, Text-to-Speech) ou como um único modelo que ouve áudio e fala áudio diretamente. Escolhemos com base no que mais importa para o nosso caso de uso: controle e precisão, ou velocidade e som natural.

Neste artigo, vamos aprender sobre Arquitetura em Cascata vs Speech-to-Speech e como escolher a arquitetura certa para agentes de voz. Também veremos como funciona um agente de voz em cascata, como funciona um agente de voz Speech-to-Speech, como os dois diferem em atraso, tom, controle e custo, como funciona a abordagem intermediária de meia-cascata (Half-Cascade) e quando usar cada uma.

Vamos abordar os seguintes tópicos:

- O que é uma arquitetura de agente de voz?
- O que é um agente de voz em cascata?
- Pontos fortes e fracos de um agente de voz em cascata
- O que é um agente de voz Speech-to-Speech?
- Pontos fortes e fracos de um agente de voz Speech-to-Speech
- O caminho intermediário: Half-Cascade
- Diferenças entre Cascata, Half-Cascade e Speech-to-Speech
- Como escolher a arquitetura certa para o agente de voz

## O que é uma arquitetura de agente de voz?

Um **agente de voz** é um sistema de IA com o qual podemos conversar usando nossa voz, e ele nos responde também por voz. Por exemplo, um agente de suporte pode [atender uma chamada telefônica](/blog/chamadas-telefonicas-agentes-de-voz) e nos ajudar a agendar uma consulta médica.

Todo agente de voz precisa executar três tarefas a cada turno:

- **Ouvir:** entender o que o usuário disse.
- **Pensar:** decidir o que responder e executar uma ação se necessário, como consultar uma agenda.
- **Falar:** dizer a resposta em voz alta.

A **arquitetura de agente de voz** é a forma como organizamos os modelos que executam essas três tarefas.

Existem duas formas principais de organizá-los:

- **Em cascata (Cascaded):** três modelos separados, um para cada tarefa, conectados em cadeia.
- **Speech-to-Speech:** um único modelo que realiza as três tarefas juntas.

Ambas funcionam e ambas são usadas em produtos reais. Mas elas se comportam de maneiras muito diferentes, e escolher a opção errada para o nosso caso de uso resulta em um agente lento, robótico ou que não conseguimos controlar.

Portanto, vamos entender cada uma primeiro e, em seguida, aprender como escolher.

## O que é um agente de voz em cascata?

**Um agente de voz em cascata é uma cadeia de três modelos em que a saída de um modelo se torna a entrada do próximo modelo.**

A palavra **cascata** significa uma série de etapas em que cada etapa flui para a seguinte, como água descendo de um degrau para o outro.

Os três modelos são:

- **STT (Speech-to-Text):** converte a voz do usuário em texto. Também é chamado de ASR (Automatic Speech Recognition).
- **LLM (Large Language Model):** lê esse texto e escreve uma resposta em texto.
- **TTS (Text-to-Speech):** converte o texto da resposta em voz.

Vamos ver o fluxo no diagrama abaixo:

```text
Usuário fala: "Posso agendar uma consulta para segunda-feira?"
        ↓
+------------------------+
|  STT (Speech-to-Text)  |
+------------------------+
        ↓
Texto: "Posso agendar uma consulta para segunda-feira?"
        ↓
+------------------------+
|          LLM           |
+------------------------+
        ↓
Texto: "Claro. Segunda às 10h está livre. Posso agendar?"
        ↓
+------------------------+
|  TTS (Text-to-Speech)  |
+------------------------+
        ↓
Agente fala a resposta
```

Aqui, podemos ver que o texto é a linguagem que conecta os três modelos. O modelo de STT entrega texto ao LLM, e o LLM entrega texto ao modelo de TTS.

Essa é uma forma muito comum de construir um agente de voz, porque cada uma das três partes é um modelo maduro e bem testado por conta própria.

Se quisermos nos aprofundar em Agentes de IA, Arquitetura de Agentes e como Projetar um Agente de Voz em IA em Tempo Real, o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School cobre esses temas em profundidade.

## Pontos fortes e fracos de um agente de voz em cascata

Vamos começar pelo que um agente de voz em cascata faz bem.

**Pontos fortes:**

- **Podemos enxergar tudo.** Como o meio da cadeia é texto simples, podemos ler exatamente o que o agente ouviu e exatamente o que ele decidiu dizer. Quando algo dá errado, abrimos os logs e encontramos o problema.
- **Podemos escolher o melhor modelo para cada tarefa.** Podemos usar o STT de uma empresa, o LLM de outra e o TTS de uma terceira. Se surgir um TTS melhor amanhã, substituímos apenas essa parte.
- **Raciocínio forte e uso de ferramentas.** O LLM no meio pode ser qualquer LLM de texto, incluindo os mais capazes. LLMs de texto são muito bons em seguir instruções longas e em [decidir qual ferramenta usar](/blog/function-calling-em-llms-como-funciona), como "consultar a agenda" ou "encontrar o pedido". Nosso código então executa essa ferramenta e devolve o resultado ao LLM.
- **Verificações de segurança fáceis.** Antes de o texto da resposta ir para o TTS, podemos [verificá-lo com nossas próprias regras](/blog/guardrails-em-llms-como-funcionam). Por exemplo, podemos impedir que o agente prometa um reembolso que ele não tem permissão para conceder.
- **Controle total da voz.** Podemos escolher entre várias vozes ou usar uma voz personalizada, [ajustar como o nome de uma marca é pronunciado](/blog/dicionarios-de-pronuncia-para-tts) e controlar a velocidade da fala na etapa de TTS.

Agora, vamos ver os pontos fracos.

**Pontos fracos:**

- **O atraso se acumula.** O usuário precisa esperar pelo STT, depois pelo LLM e depois pelo TTS. Cada etapa adiciona seu próprio atraso, e [o atraso total é a soma de todos eles](/blog/orcamento-de-latencia-agentes-de-voz). Em uma conversa, até mesmo uma pausa de um segundo parece lenta.
- **O tom se perde.** O STT converte voz em texto, e texto não tem entonação. Se o usuário diz "Ótimo..." em um tom irritado, o LLM só vê a palavra "Ótimo". Ele não consegue perceber que o usuário está chateado.
- **Erros se propagam pela cadeia.** Se o STT ouvir "duas e quinze" como "duas e cinquenta", o LLM recebe o número errado e o agente agenda o horário errado. O LLM não tem como ouvir o áudio original.
- **A troca de turnos exige componentes extras.** O agente precisa [decidir quando o usuário terminou de falar](/blog/endpointing-em-agentes-de-voz) antes de começar. Em um agente em cascata, adicionamos detecção de silêncio e [modelos de detecção de turno](/blog/turn-taking-em-agentes-de-voz) separados para isso.

Digamos, apenas para fins de entendimento, que o STT leve 300 milissegundos para concluir, o LLM leve 500 milissegundos para iniciar sua resposta e o TTS leve 200 milissegundos para começar a falar. O usuário espera 300 + 500 + 200 = 1000 milissegundos, ou seja, um segundo inteiro, antes de ouvir qualquer coisa.

**Nota:** Bons sistemas em cascata reduzem o atraso por meio de [streaming](/blog/token-streaming-em-llms). O STT envia palavras assim que as ouve, o LLM começa a escrever assim que o texto chega e [o TTS começa a falar a primeira frase enquanto o LLM ainda está escrevendo o restante](/blog/time-to-first-audio-agentes-voz). Isso reduz bastante o atraso, mas parte do atraso das transições entre modelos ainda permanece.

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

Agora, é hora de aprender sobre o agente de voz Speech-to-Speech.

## O que é um agente de voz Speech-to-Speech?

Os dois maiores problemas do agente de voz em cascata são o atraso acumulado e a perda de tom. Para resolver esses dois problemas, entra em cena o agente de voz Speech-to-Speech.

**Um agente de voz Speech-to-Speech usa um único modelo que recebe o áudio do usuário como entrada e entrega a resposta diretamente em áudio, sem convertê-la em texto no meio do caminho.**

Ouvir, pensar e falar acontecem todos dentro do mesmo modelo.

Vamos ver o fluxo no diagrama abaixo:

```text
Usuário fala: "Posso agendar uma consulta para segunda-feira?"
        ↓
+-----------------------------+
|   Modelo Speech-to-Speech   |
|    (ouve, pensa e fala)     |
+-----------------------------+
        ↓
Agente fala a resposta
```

Aqui, podemos ver que não há passagens entre modelos separados. O áudio entra e o áudio sai.

Como um único modelo faz isso? O modelo é treinado em uma grande quantidade de fala. Normalmente, ele converte o áudio recebido em pequenos pedaços chamados **tokens de áudio (audio tokens)**, que são como as palavras do som. Ele entende esses tokens diretamente e produz novos tokens de áudio para a resposta, que são então transformados novamente em som.

Há um artigo detalhado sobre [Spoken Language Models](https://outcomeschool.com/blog/spoken-language-model) que explica como um modelo aprende linguagem diretamente a partir da fala.

**Nota:** Muitos modelos Speech-to-Speech também produzem texto internamente, junto com o áudio, para ajudá-los a raciocinar melhor e para nos fornecer uma transcrição. Mas a voz que ouvimos vem do próprio modelo, e não de um modelo de TTS separado.

## Pontos fortes e fracos de um agente de voz Speech-to-Speech

Vamos começar pelo que um agente de voz Speech-to-Speech faz bem.

**Pontos fortes:**

- **Menor atraso.** Não há transições entre três modelos, então a resposta pode começar mais rápido. A conversa parece mais próxima de falar com uma pessoa real.
- **O tom é preservado.** O modelo ouve a voz real, não apenas as palavras. Ele consegue perceber se o usuário soa irritado, confuso ou feliz, e pode responder em um tom correspondente.
- **Fala mais natural.** Muitos desses modelos conseguem rir, fazer pausas, mudar o ritmo e soar acolhedores, porque geram a voz como parte da própria resposta em vez de ler um texto pronto.
- **Melhor tratamento de interrupções.** Alguns modelos Speech-to-Speech conseguem [ouvir enquanto falam](/blog/half-duplex-vs-full-duplex-agentes-voz). Se o usuário [interromper](/blog/o-que-e-barge-in-agentes-de-voz), o modelo percebe rapidamente e para, sem precisar de um sistema separado monitorando isso.
- **Mais simples de configurar.** Conectamos apenas a um modelo em vez de integrar três modelos juntos.

Agora, vamos ver os pontos fracos.

**Pontos fracos:**

- **Mais difícil de enxergar por dentro.** Mesmo quando o modelo fornece uma transcrição, esse texto é uma saída paralela, não exatamente o que o modelo usou para decidir sua resposta. Assim, quando o agente diz algo errado, é mais difícil descobrir se ele ouviu mal ou entendeu mal.
- **Menos flexibilidade de escolha.** Não podemos substituir apenas a voz ou apenas a parte de raciocínio. Ficamos com a voz e o raciocínio que vêm naquele único modelo.
- **Frequentemente mais fraco em tarefas complexas.** Os LLMs de texto mais fortes costumam ser melhores do que modelos Speech-to-Speech em seguir instruções longas, fazer raciocínio cuidadoso e escolher com confiabilidade a ferramenta certa.
- **Menos controle sobre a voz.** Normalmente temos um conjunto fixo de vozes, e é mais difícil [forçar a pronúncia exata](https://outcomeschool.com/blog/speech-synthesis-markup-language-ssml) do nome de uma marca ou de um medicamento.
- **Verificações de segurança mais difíceis.** O áudio é gerado diretamente e começa a tocar rapidamente, então não conseguimos facilmente revisar a resposta completa antes de o usuário ouvi-la.
- **Custo.** Tokens de áudio geralmente têm preço mais alto do que tokens de texto, portanto chamadas longas podem custar mais. Precisamos comparar o [custo total por minuto](/blog/custo-por-minuto-agentes-de-voz) de ambas as arquiteturas para a duração esperada das nossas chamadas.

Agora que conhecemos ambas as abordagens, entra em cena o caminho intermediário.

## O caminho intermediário: Half-Cascade

Entre as duas opções, existe uma terceira alternativa frequentemente chamada de **Half-Cascade** (meia-cascata).

Em uma arquitetura Half-Cascade, o modelo ouve o áudio do usuário diretamente, preservando o tom da voz do usuário. Porém, ele escreve sua resposta como texto, e um modelo de TTS transforma esse texto em voz.

Vamos ver o fluxo no diagrama abaixo:

```text
Usuário fala
        ↓
+-----------------------------------+
| Modelo Audio-in (ouve + pensa)    |
+-----------------------------------+
        ↓
Resposta em texto
        ↓
+-----------------------------------+
|        TTS (Text-to-Speech)       |
+-----------------------------------+
        ↓
Agente fala a resposta
```

Aqui, o modelo Audio-in é um modelo que [recebe áudio diretamente como entrada](/blog/ia-multimodal-como-funciona), o compreende e escreve a resposta em texto. Em seguida, o TTS fala essa resposta. Há um artigo detalhado sobre [como um LLM aprende a compreender fala com um audio encoder e adapter](https://outcomeschool.com/blog/audio-encoder-and-adapter) que explica como um modelo assim ouve áudio.

Dessa forma, obtemos alguns benefícios de ambos os lados:

- O modelo ouve a voz real, então o tom do usuário não se perde.
- A resposta é texto, então podemos verificá-la, registrá-la em logs e controlar como ela será falada.
- O [uso de ferramentas (tool calling)](/blog/function-calling-em-agentes-de-voz) costuma ser mais confiável do que em um modelo Speech-to-Speech completo, porque a resposta passa por uma etapa de texto.

A contrapartida é que a voz da resposta geralmente é menos expressiva do que a voz de um modelo Speech-to-Speech completo, e a etapa de TTS volta a adicionar algum atraso.

Para aprender IA Multimodal e uso de ferramentas em Agentes, e construir um AI Coding Agent do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Diferenças entre Cascata, Half-Cascade e Speech-to-Speech

Vamos tabular as diferenças entre Cascata, Half-Cascade e Speech-to-Speech para facilitar o entendimento e ajudar você a decidir qual usar de acordo com o seu caso de uso.

| Aspecto | Em Cascata (Cascaded) | Half-Cascade | Speech-to-Speech |
| --- | --- | --- | --- |
| Número de modelos | Três (STT, LLM, TTS) | Dois (modelo audio-in, TTS) | Um |
| Atraso (latência) | Maior, acumula entre etapas | Médio | Menor |
| Tom do usuário | Perdido quando áudio vira texto | Preservado | Preservado |
| Naturalidade da voz | Boa, depende do TTS | Boa, depende do TTS | Muito natural e expressiva |
| Visibilidade do que aconteceu | Fácil, texto em todas as etapas | Fácil para a resposta | Mais difícil |
| Troca de componentes | Fácil, troca qualquer modelo | Pode trocar o TTS | Não é possível |
| Raciocínio complexo e ferramentas | Forte | Bom | Frequentemente mais fraco |
| Controle de voz e pronúncia | Total | Total | Limitado |
| Checagens de segurança antes de falar | Fáceis | Fáceis | Mais difíceis |

**Mantenha-se atualizado:** inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

## Como escolher a arquitetura certa para o agente de voz

Agora, a próxima grande pergunta é: qual delas devemos escolher?

Antes de escolher, precisamos fazer uma pergunta: para este agente, o que é pior — uma resposta errada ou uma resposta lenta e sem emoção? Se uma resposta errada for pior, tendemos à arquitetura em cascata. Se uma resposta lenta e sem emoção for pior, tendemos ao Speech-to-Speech.

A melhor maneira de aprender isso é por meio de exemplos. Vamos analisar três agentes de voz diferentes.

**Exemplo 1: Um agente de suporte bancário.**

Esse agente precisa verificar detalhes da conta, seguir regras rígidas e nunca dizer algo errado sobre dinheiro. Um erro aqui custa caro. Nesse caso, controle e precisão importam mais do que uma voz muito natural. Portanto, escolhemos **em cascata**. Podemos ler cada transcrição, validar cada resposta antes que seja falada e usar o LLM mais forte para decidir qual ferramenta acionar.

**Exemplo 2: Um parceiro de prática de idiomas.**

Esse agente conversa informalmente com um estudante. Ele precisa soar natural, reagir à forma como o aluno fala e responder rapidamente para que o diálogo flua. Há pouquíssimas ferramentas e nenhuma regra rígida. Aqui, velocidade e tom natural são o que mais importa. Portanto, escolhemos **Speech-to-Speech**.

**Exemplo 3: Um agente de reservas de restaurante que precisa notar o humor de quem liga.**

Esse agente precisa chamar uma ferramenta de reservas com confiabilidade, mas também precisa perceber quando quem liga parece confuso ou irritado. Aqui, um **Half-Cascade** é uma boa escolha. Ele ouve o tom de quem liga, e o texto da resposta ainda pode ser verificado e falado com uma voz sob nosso controle.

A partir desses exemplos, podemos estabelecer regras simples.

Devemos escolher **em cascata** quando:

- O agente chama muitas ferramentas ou segue instruções longas e rígidas.
- Precisamos verificar ou bloquear respostas antes que o usuário as ouça.
- Precisamos de uma voz específica ou da pronúncia exata de nomes e marcas.
- Queremos substituir peças no futuro, como migrar para um TTS melhor ou mais barato.

Devemos escolher **Speech-to-Speech** quando:

- Baixo atraso e uma conversa natural e humana são o que mais importa.
- O agente precisa [reagir ao tom e à emoção do usuário](https://outcomeschool.com/blog/emotion-matching-in-voice-agents).
- As tarefas são simples, com poucas ferramentas e poucas regras rígidas.

Devemos escolher **Half-Cascade** quando:

- Queremos que o agente ouça o tom do usuário.
- Mas também queremos respostas em texto que possamos verificar e uma voz que possamos controlar.
- O agente chama ferramentas, mas o humor do usuário também importa.

Mais um ponto importante a notar: essa escolha não é definitiva. Modelos Speech-to-Speech estão evoluindo rapidamente em raciocínio e uso de ferramentas. Uma boa prática é manter nossas ferramentas, instruções e chamadas de teste desacopladas do modelo, para que possamos testar a outra arquitetura mais tarde e comparar ambas em chamadas reais.

Temos um artigo detalhado sobre [System Design de um Agente de Voz em IA em Tempo Real](/blog/system-design-agente-de-voz-tempo-real) que cobre o sistema completo de ponta a ponta.

Agora já compreendemos Arquitetura em Cascata vs Speech-to-Speech, como cada uma funciona e como escolher a arquitetura certa para o nosso caso de uso.

## Perguntas Frequentes

### Por que um agente de voz em cascata perde o tom do usuário?

Um agente de voz em cascata perde o tom do usuário porque o STT converte a voz em texto, e o texto não carrega entonação. Se o usuário disser "Ótimo..." em um tom irritado, o LLM só enxerga a palavra "Ótimo". Ele não consegue perceber que o usuário está aborrecido porque não tem como ouvir o áudio original.

### O streaming consegue reduzir o atraso de um agente de voz em cascata?

Sim. O streaming reduz bastante o atraso. O STT envia palavras assim que as ouve, o LLM começa a escrever assim que o texto chega e o TTS começa a falar a primeira frase enquanto o LLM ainda escreve o restante. Ainda assim, parte do atraso causado pelas transições entre os três modelos permanece.

### O que são audio tokens em um modelo Speech-to-Speech?

Audio tokens (tokens de áudio) são pequenos pedaços de áudio que funcionam como as palavras do som. Um modelo Speech-to-Speech normalmente converte o áudio recebido nesses tokens, entende-os diretamente e produz novos tokens de áudio para a resposta. Esses tokens de resposta são então convertidos de volta em som, dispensando um modelo de TTS separado.

### Um agente de voz Speech-to-Speech é mais caro do que um em cascata?

Pode ser. Tokens de áudio geralmente têm custo mais alto do que tokens de texto, então chamadas longas com um modelo Speech-to-Speech podem custar mais. Antes de escolher, precisamos comparar o custo total por minuto de ambas as arquiteturas para a duração esperada das nossas chamadas.

### Podemos migrar de um agente em cascata para Speech-to-Speech depois?

Sim. A escolha não é definitiva, e os modelos Speech-to-Speech estão melhorando rapidamente em raciocínio e chamadas de ferramentas. Uma boa prática é manter nossas ferramentas, instruções e chamadas de teste separados do modelo, permitindo experimentar a outra arquitetura no futuro e comparar ambas em chamadas reais.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/cascaded-vs-speech-to-speech).
