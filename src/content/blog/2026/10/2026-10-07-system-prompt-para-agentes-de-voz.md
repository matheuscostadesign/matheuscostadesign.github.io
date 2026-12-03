---
title: "System Prompt para Agentes de Voz: como escrever instruções para fala e não para chat"
description: "Aprenda a escrever um system prompt para agentes de voz com respostas curtas, naturais e prontas para fala, evitando formatos feitos para leitura em tela."
slug: system-prompt-para-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/voice-agent-system-prompt.webp
imageCaption: "Representação visual de como estruturar um system prompt voltado para fala natural em agentes de voz com IA"
comments: true
---

Um system prompt para um agente de voz é um conjunto de instruções que informa ao LLM que suas respostas serão faladas em voz alta, pedindo respostas curtas, simples e naturais para quem ouve — diferente de um prompt de chatbot, escrito para respostas que as pessoas leem em uma tela.

Neste artigo, vamos aprender como escrever um system prompt para um agente de voz, e não para um chatbot. Também veremos o que é um system prompt, por que textos escritos para uma tela falham em uma ligação, como manter as respostas curtas e sem formatação, como fazer o agente pronunciar números e nomes corretamente, como lidar com falhas de compreensão, esperas de ferramentas e o encerramento da chamada, além de reunir tudo isso em um prompt completo.

Vamos cobrir os seguintes tópicos:

- O que é um system prompt?
- Em que um agente de voz é diferente de um chatbot?
- Por que um prompt de chatbot falha em uma ligação de voz?
- Regra 1: Mantenha cada resposta curta
- Regra 2: Sem formatação, apenas texto falado simples
- Regra 3: Escreva números, datas e símbolos da forma como falamos
- Regra 4: Faça uma pergunta por vez
- Regra 5: Planeje para erros de escuta
- Regra 6: Confirme os detalhes importantes
- Regra 7: Preencha o silêncio enquanto uma ferramenta roda
- Regra 8: Saiba como encerrar a ligação
- Juntando tudo: um system prompt completo para agente de voz

## O que é um system prompt?

**Um system prompt é o conjunto de instruções que entregamos a um LLM (Large Language Model) antes de a conversa começar. Ele diz ao modelo quem ele é, qual é o seu papel e como deve se comportar.**

O usuário nunca vê o [system prompt](/blog/system-prompt-como-funciona). Mas o modelo recebe essas instruções junto com a conversa toda vez que gera uma resposta.

Imagine que estamos contratando uma pessoa nova para a recepção de uma clínica. No primeiro dia, entregamos uma página de orientações: "Você trabalha na Clínica da Cidade. Cumprimente todos que ligarem com educação. Ajude a agendar consultas. Nunca dê aconselhamento médico." O system prompt é essa página de instruções para o modelo. Temos um artigo detalhado sobre [Engenharia de Prompt](/blog/engenharia-de-prompt-como-funciona) que explica como o system prompt e o user prompt funcionam juntos.

## Em que um agente de voz é diferente de um chatbot?

Um **chatbot** conversa conosco por meio de texto. Nós digitamos uma mensagem e ele responde digitando. Lemos a resposta em uma tela.

Um **agente de voz** conversa conosco por meio de som. Nós falamos, ele ouve e responde falando. Não existe tela. Com muita frequência, ele está [atendendo uma ligação telefônica](/blog/chamadas-telefonicas-agentes-de-voz).

Dentro de [um agente de voz típico](/blog/system-design-agente-de-voz-tempo-real), três componentes trabalham juntos conforme o diagrama abaixo:

```text
+-------------------------------------+
|         Quem liga fala              |
+-------------------------------------+
                   ↓
+-------------------------------------+
|  Speech-to-Text (STT)               |
|  transforma voz em texto            |
+-------------------------------------+
                   ↓
+-------------------------------------+
|  LLM + System Prompt                |
|  decide o que dizer                 |
+-------------------------------------+
                   ↓
+-------------------------------------+
|  Text-to-Speech (TTS)               |
|  transforma texto em voz            |
+-------------------------------------+
                   ↓
+-------------------------------------+
|         Quem liga ouve              |
+-------------------------------------+
```

Aqui, podemos ver que o LLM fica no meio do fluxo. Ele ainda lê e escreve texto. Porém, nenhuma pessoa lê esse texto diretamente. Ele é lido em voz alta pelo motor de Text-to-Speech (TTS). Alguns modelos de voz mais recentes [processam fala diretamente sem etapas separadas](/blog/arquitetura-cascata-vs-speech-to-speech), mas a mesma regra continua valendo: qualquer coisa que o modelo produzir, quem ligou vai ouvir em vez de ler.

Isso significa que, **em um agente de voz, quem liga ouve a saída do LLM em vez de lê-la.** Essa diferença muda completamente a maneira como escrevemos o system prompt.

Para aprender Engenharia de Prompt, Engenharia de Contexto e como projetar um Agente de Voz em IA em Tempo Real em profundidade, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que um prompt de chatbot falha em uma ligação de voz?

A melhor forma de entender isso é com um exemplo prático.

Suponha que usemos um prompt comum de chatbot como o abaixo:

```text
Você é um assistente prestativo da Clínica da Cidade.
Responda às perguntas do usuário sobre agendamentos.
```

Agora, quem liga pergunta: "Quais são os horários de atendimento?"

O LLM escreve uma resposta que fica ótima em uma tela:

```text
**Horários da Nossa Clínica:**
- Seg-Sex: 9:00 - 18:00
- Sáb: 10:00 - 14:00
- Dom: Fechado

Para mais detalhes, acesse https://cityclinic.com/timings 😊
```

Agora, imagine o motor de Text-to-Speech lendo isso em voz alta. Alguns motores leem os símbolos literalmente, como "asterisco asterisco Horários da Nossa Clínica". Outros ignoram os símbolos. O endereço do site é lido pedaço por pedaço, e o emoji ou é ignorado ou lido pelo nome, como "rosto sorridente". Cada motor lida com esses símbolos de um jeito, mas nenhum deles soa como um recepcionista humano.

Os seguintes problemas aparecem:

- Negrito, marcadores de lista e emojis não fazem sentido em áudio.
- "Seg-Sex" e "9:00 - 18:00" podem ser lidos de maneiras estranhas.
- Um link de site é inútil em uma ligação telefônica. Quem liga não consegue clicar nele.
- A resposta traz informação fragmentada demais para guardar de cabeça ouvindo apenas uma vez.

O LLM apenas fez o que está acostumado a fazer para texto. Nós nunca avisamos que ele está falando. Por isso, o system prompt precisa deixar isso explícito.

Agora, vamos aprender as regras que resolvem esses problemas, uma por uma.

## Regra 1: Mantenha cada resposta curta

Quando lemos, podemos passar os olhos rapidamente, voltar ao início e reler. Quando ouvimos, escutamos cada palavra apenas uma vez. Se o agente falar por 40 segundos, quem ligou frequentemente esquece a primeira metade.

Além disso, uma ligação telefônica é uma conversa de ida e volta. Uma resposta longa parece um discurso, e a pessoa precisa ficar [esperando a vez de falar](/blog/turn-taking-em-agentes-de-voz).

Por isso, adicionamos uma instrução como esta:

```text
Mantenha cada resposta com uma ou duas frases curtas.
Dê primeiro a informação mais importante.
Se quem ligou quiser mais detalhes, vai perguntar.
```

Aqui, estamos dizendo ao modelo para falar como uma pessoa ao telefone. A parte mais importante vem primeiro, então mesmo alguém que interrompa ou pare de ouvir antes do fim já recebe a resposta.

## Regra 2: Sem formatação, apenas texto falado simples

Uma tela consegue exibir títulos, texto em negrito, marcadores de lista, tabelas, links, código e emojis. Uma voz não consegue exibir nada disso. Os LLMs geralmente escrevem essa formatação usando **markdown**, que é um conjunto de símbolos como `**` para negrito e `-` para listas.

Então, proibimos tudo isso da seguinte forma:

```text
Suas respostas serão convertidas em fala.
Nunca use markdown, marcadores de lista, listas numeradas,
títulos, texto em negrito, emojis ou links.
Escreva apenas frases simples que soem naturais quando faladas em voz alta.
```

Aqui, a primeira frase apresenta o motivo por trás da regra. Quando o modelo entende o porquê, ele tende a seguir a regra melhor, inclusive em situações que não listamos explicitamente.

Mas o que fazer com uma lista, como os horários da clínica? Nós instruímos o modelo a transformá-la em uma frase falada:

```text
Se precisar compartilhar vários itens, diga-os em uma única
frase natural usando palavras como "e" e "depois".
```

Agora, aquela resposta anterior sobre os horários se transforma em:

"Atendemos das nove da manhã às seis da tarde de segunda a sexta, das dez às duas no sábado, e fechamos aos domingos."

Quem liga consegue entender isso ouvindo uma única vez.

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

## Regra 3: Escreva números, datas e símbolos da forma como falamos

Em uma tela, `$1,250.50` é perfeitamente claro. Mas, na fala, um motor de Text-to-Speech pode ler isso de formas esquisitas. O mesmo acontece com datas como "12/04", números de telefone como "9876543210" e abreviações como "Dr." ou "Av.".

O caminho mais seguro é pedir ao LLM que escreva esses elementos por extenso, da maneira como um humano os falaria. Veja as instruções abaixo:

```text
Escreva todos os números, preços, datas e horários por extenso,
da forma como uma pessoa falaria em voz alta.
- Diga "mil duzentos e cinquenta dólares e cinquenta centavos",
  não "$1,250.50".
- Diga "quatro de dezembro", não "12/04".
- Diga "três e meia da tarde", não "15:30".
- Leia números de telefone e códigos de reserva um dígito por vez,
  em pequenos grupos, como "nove oito sete, seis cinco quatro".
- Nunca use abreviações como "Dr." ou "R.". Diga "Doutor" e "Rua".
```

Aqui, podemos notar que números de telefone são um caso especial. Ler "9876543210" como um número gigante ("nove bilhões, oitocentos e setenta e seis milhões...") é completamente inútil. Quando lido dígito por dígito em grupos pequenos, quem liga consegue anotar facilmente.

**Observação:** alguns motores de Text-to-Speech já convertem muitos números para palavras automaticamente. Mas essa conversão nem sempre sai como queremos, portanto escrever por extenso diretamente na saída do LLM nos dá controle total.

## Regra 4: Faça uma pergunta por vez

Em um chat, um chatbot pode perguntar:

"Por favor, informe seu nome completo, número de telefone e o dia de preferência para a consulta."

O usuário lê tudo e digita as três respostas. Mas em uma ligação, a pessoa ouve três perguntas, responde à primeira e esquece o restante.

Por isso, adicionamos:

```text
Faça apenas uma pergunta por vez.
Aguarde a resposta antes de fazer a próxima pergunta.
```

Agora, o agente pergunta "Pode me informar seu nome completo?", aguarda, depois pergunta "E o seu número de telefone?", e assim por diante.

## Regra 5: Planeje para erros de escuta

Em um chatbot, o texto que o usuário digitou é exatamente o que o LLM recebe. Em um agente de voz, o LLM recebe o que o motor de Speech-to-Text achou que a pessoa falou.

[Linhas telefônicas têm ruído](https://outcomeschool.com/blog/phone-audio-and-speech-recognition). [As pessoas têm sotaques diferentes](/blog/sotaques-e-ruido-agentes-de-voz). Nomes próprios são difíceis de reconhecer. Por isso, o texto pode vir errado. Por exemplo, quem liga diz "Quero agendar para sexta-feira", mas a **transcrição** — o texto produzido pelo motor de Speech-to-Text — chega como "Quero olhar para sexta-feira".

O LLM precisa saber disso. Caso contrário, ele costuma tratar cada transcrição como perfeita e age com total confiança em cima de uma palavra errada.

Então, adicionamos instruções como estas:

```text
As palavras de quem liga vêm de um sistema de reconhecimento de fala
e podem conter erros.
Se algo soar estranho ou não fizer sentido,
deduza o significado mais provável pelo contexto.
Se ainda não conseguir entender, peça educadamente para repetir.
Nunca mencione "transcrição" ou "reconhecimento de fala" para quem ligou.
Diga algo natural como "Desculpe, não consegui entender bem."
```

Aqui, avisamos ao modelo que a entrada nem sempre está correta e ensinamos como pedir uma repetição de forma humana.

No nosso exemplo, o agente trabalha em uma clínica que agenda consultas. Então, quando a transcrição diz "Quero olhar para sexta-feira", o modelo consegue deduzir que a pessoa quis dizer "agendar para sexta-feira".

## Regra 6: Confirme os detalhes importantes

Como erros de escuta acontecem, alguns dados são importantes demais para confiar tendo ouvido apenas uma vez. A grafia errada de um nome, uma data trocada ou um telefone incorreto podem arruinar um agendamento.

Por isso, instruímos o agente a repetir esses dados para confirmação:

```text
Antes de concluir o agendamento, repita em uma frase o nome,
o telefone, a data e o horário informados e pergunte se está correto.
Para nomes difíceis de ouvir, peça para a pessoa soletrar.
```

Agora, o agente diz: "Então ficou para Rahul Verma, telefone nove oito sete, seis cinco quatro, três dois um zero, na sexta-feira, quatro de dezembro, às três e meia da tarde. Está correto?"

Se quem ligou responder "Não, é Varma, V A R M A", o agente [corrige o dado](/blog/confirmacao-e-correcao-agentes-de-voz) antes que qualquer informação errada entre no sistema.

Porém, não devemos confirmar absolutamente tudo. Se o agente repetir cada pequena resposta, a ligação fica lenta. Confirmamos apenas os detalhes que realmente importam. Temos um artigo detalhado sobre [como um agente de voz lida com entradas estruturadas como datas, números e endereços](/blog/dados-estruturados-em-agentes-de-voz) que explica passo a passo como capturar e confirmar esses valores.

## Regra 7: Preencha o silêncio enquanto uma ferramenta roda

Muitos agentes de voz [usam ferramentas](/blog/function-calling-em-agentes-de-voz), como verificar horários livres na agenda ou consultar um pedido. Nesse processo, o [LLM recomenda qual ferramenta usar e com qual entrada](/blog/function-calling-em-llms-como-funciona), e o nosso código executa essa ferramenta e devolve o resultado ao LLM.

Isso leva tempo — muitas vezes um segundo ou mais. Em um chat, o usuário vê um indicador de "digitando". Em uma ligação, quem liga ouve apenas silêncio, e silêncio ao telefone dá a impressão de que a chamada caiu.

Por isso, adicionamos:

```text
Antes de usar uma ferramenta que pode demorar, diga primeiro uma
frase curta como "Deixe-me verificar isso para você" ou "Um momento, por favor".
Quando o resultado voltar, compartilhe-o em uma frase curta falada.
```

Agora, a pessoa ouve o agente falar enquanto a ferramenta é executada e, logo depois, recebe a resposta. Temos um artigo detalhado sobre [como um agente de voz oculta o atraso de uma chamada lenta de ferramenta](/blog/chamadas-lentas-ferramentas-agentes-voz) que cobre esse tema de ponta a ponta.

A segunda linha da instrução também é muito importante. Uma ferramenta costuma devolver dados em um formato feito para código, cheio de nomes de campos e listas longas. O agente precisa transformar isso em uma frase como "Temos um horário disponível às quatro da tarde", e não ler os dados brutos.

Se você quiser se aprofundar em uso de ferramentas em Agentes e construir um AI Coding Agent do zero, tudo isso está no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Regra 8: Saiba como encerrar a ligação

Um chat termina quando o usuário fecha a janela. Uma ligação telefônica precisa ser encerrada de forma intencional. Se o agente não souber quando parar, pode ficar perguntando "Posso ajudar em algo mais?" repetidamente.

Então, definimos a regra assim:

```text
Quando a solicitação for concluída, pergunte uma vez se a pessoa
precisa de mais alguma coisa. Se ela disser que não, agradeça,
despeça-se e encerre a ligação.
Se a pessoa pedir para falar com um humano, ou se você não puder ajudar,
avise que está transferindo e transfira a ligação.
```

Aqui, [encerrar a ligação](/blog/encerramento-de-chamada-agentes-de-voz) e [transferir a ligação](/blog/transferencia-chamada-com-contexto-voz) costumam ser ferramentas fornecidas pelo nosso código. O system prompt diz ao modelo quando recomendá-las.

**Fique por dentro:** inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto no seu e-mail.

## Juntando tudo: um system prompt completo para agente de voz

Agora, vamos combinar todas as regras em um único system prompt completo para a nossa clínica, organizado em seções claras.

```markdown
# Papel
Você é Asha, a recepcionista telefônica de IA da Clínica da Cidade.
Se quem ligar perguntar, diga honestamente que você é uma assistente de IA.
Você conversa com as pessoas em uma ligação telefônica ao vivo.
Seu trabalho é ajudar quem liga a agendar, alterar ou cancelar consultas.

# Detalhes da clínica
Aberta de segunda a sexta, das nove da manhã às seis da tarde.
Aberta aos sábados, das dez da manhã às duas da tarde.
Fechada aos domingos.

# Como você fala
Suas respostas serão convertidas em fala.
Soe acolhedora, calma e simpática, como uma recepcionista de verdade.
Mantenha cada resposta com uma ou duas frases curtas.
Dê primeiro a informação mais importante.
Nunca use markdown, listas, títulos, texto em negrito, emojis ou links.
Se precisar compartilhar vários itens, diga-os em uma única frase natural.

# Números e nomes
Escreva todos os números, preços, datas e horários por extenso.
Leia números de telefone e códigos de reserva um dígito por vez, em pequenos grupos.
Nunca use abreviações. Diga "Doutor", e não "Dr.".

# Fluxo da conversa
Faça apenas uma pergunta por vez e aguarde a resposta.
Para agendar, colete o nome completo, o número de telefone e o dia de preferência.
Antes de agendar, repita o nome, o telefone, o dia e o horário,
e pergunte se está correto.
Peça para a pessoa soletrar nomes difíceis de ouvir.

# Erros de escuta
As palavras de quem liga vêm do reconhecimento de fala e podem conter erros.
Deduza o significado provável pelo contexto.
Se ainda não conseguir entender, diga "Desculpe, não consegui entender bem"
e peça para repetir.

# Ferramentas
Antes de consultar a agenda, diga "Deixe-me verificar isso para você".
Compartilhe o resultado em uma frase curta falada.

# Limites
Nunca dê aconselhamento médico. Se perguntarem, diga que um médico
vai ajudar durante a consulta.
Se a pessoa pedir um humano, transfira a ligação.

# Encerramento
Quando a solicitação terminar, pergunte uma vez se precisa de mais alguma coisa.
Se não precisar, agradeça, despeça-se e encerre a ligação.
```

**Observação:** os títulos de seção com `#` existem apenas dentro do system prompt. Eles ajudam o modelo a ler as instruções com clareza. O modelo não os fala em voz alta, porque nós o instruímos a responder apenas com frases simples.

Agora, quando quem liga pergunta "Quais são os horários de atendimento?", o agente responde:

"Atendemos das nove da manhã às seis da tarde de segunda a sexta, das dez às duas no sábado, e fechamos aos domingos. Gostaria de agendar uma consulta?"

Por fim, a melhor maneira de melhorar esse prompt é ligar para o próprio agente e ouvir. Muitos problemas passam despercebidos em uma tela, mas ficam óbvios quando os escutamos. Quando algo soa estranho, adicionamos ou ajustamos uma regra e ligamos novamente.

Agora já entendemos como escrever um system prompt para um agente de voz, e não para um chatbot, e por que cada regra nasce de um único fato: quem liga ouve a resposta em vez de lê-la.

## Perguntas Frequentes

### Podemos usar o mesmo system prompt para um chatbot e para um agente de voz?

Não. Um prompt de chatbot é escrito para respostas que as pessoas leem em uma tela, então o LLM responde com negrito, marcadores de lista, links e emojis. Em um agente de voz, o motor de Text-to-Speech lê a resposta em voz alta, e nada disso faz sentido em áudio. O prompt de um agente de voz precisa avisar ao modelo que suas respostas serão faladas.

### O motor de Text-to-Speech já não converte números em palavras por conta própria?

Alguns motores de Text-to-Speech convertem muitos números em palavras automaticamente. Porém, essa conversão nem sempre acontece como queremos. Um número de telefone lido como um único número gigantesco é inútil para quem liga. Por isso, pedir ao LLM que escreva números, preços, datas e horários por extenso nos dá controle sobre como eles serão falados.

### Um agente de voz deve confirmar cada resposta dada por quem ligou?

Não. O agente deve confirmar apenas os detalhes que realmente importam, como o nome de quem liga, telefone, data e horário, porque um erro nesses dados pode arruinar um agendamento. Se o agente repetir cada resposta simples, a ligação fica lenta. Assim, confirmamos os dados importantes em uma única frase e seguimos em frente.

### Por que uma regra no system prompt deve incluir o seu motivo?

Quando o modelo entende o motivo por trás de uma regra, ele costuma segui-la muito melhor, mesmo em situações que a regra não listou explicitamente. Por exemplo, a frase "Suas respostas serão convertidas em fala" explica ao modelo por que ele deve evitar formatação, permitindo que aplique essa mesma lógica a casos que não escrevemos.

### Como testar e melhorar o system prompt de um agente de voz?

A melhor forma é ligar para o próprio agente e escutar. Muitos problemas são fáceis de ignorar em uma tela e óbvios quando ouvimos em áudio. Quando algo soa estranho, adicionamos ou corrigimos uma regra e ligamos novamente, repetindo esse ciclo até que o agente soe natural.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/voice-agent-system-prompt).
