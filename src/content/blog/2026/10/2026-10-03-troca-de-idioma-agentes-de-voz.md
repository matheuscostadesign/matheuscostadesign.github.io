---
title: "Troca de Idioma em Tempo Real: como detectar e alternar línguas no meio da chamada"
description: "Um agente de voz detecta o idioma ouvindo cada frase e alterna configurando STT, LLM e TTS para usar a nova língua a partir da resposta seguinte."
slug: troca-de-idioma-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/language-switching-in-voice-agents.webp
imageCaption: "Fluxo de detecção e troca de idioma em tempo real em agentes de voz com IA"
comments: true
---

Um agente de voz detecta o idioma do usuário ouvindo o som de cada frase e identificando a qual língua ela pertence; em seguida, realiza a troca instruindo suas partes de escuta, raciocínio e fala a usarem esse novo idioma a partir da próxima resposta.

Neste artigo, vamos aprender como um agente de voz detecta e alterna o idioma do usuário no meio da chamada. Também vamos ver por que um idioma fixo quebra a ligação, as diferentes formas de descobrir a língua falada, como uma pontuação de confiança nos protege de trocas equivocadas, o que muda dentro do agente durante uma alternância, como a fala com idiomas misturados é tratada e onde essa técnica funciona bem ou falha.

Vamos abordar os seguintes tópicos:

- O problema de um idioma fixo
- Como um agente de voz funciona
- O que é detecção de idioma?
- Abordagem 1: Perguntar ao usuário
- Abordagem 2: Detectar o idioma a partir do áudio
- Abordagem 3: Detectar o idioma a partir do texto
- Confiança: quando o agente faz a troca?
- O que muda quando o agente alterna o idioma
- Um exemplo completo de chamada
- Fala com idiomas misturados
- Onde funciona bem e onde falha

## O problema de um idioma fixo

Suponha que construímos um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) para um banco. Ele atende ligações telefônicas e ajuda clientes a consultarem seu saldo. Nós o configuramos para operar em inglês.

Agora, uma cliente liga. Ela começa em inglês: "Hi, I want to check my balance." Depois de alguns segundos, ela se sente mais confortável falando em hindi e diz: "Mera account number bataiye, main confirm karna chahti hoon." Isso significa "Me diga o número da minha conta, eu quero confirmar."

Se o nosso agente estiver travado em inglês, ele tentará interpretar esses sons em hindi como se fossem palavras em inglês. Ele transcreve algo como "Mera count number but a ye, main con firm karna chatty hoon." Esse texto não faz o menor sentido. O agente fica confuso, dá uma resposta errada e a cliente desliga.

**Nota:** Neste artigo, escrevemos o hindi usando letras do alfabeto latino apenas para facilitar o entendimento. Um modelo real de Speech-to-Text em hindi costuma escrever no alfabeto devanágari (a escrita oficial do hindi).

Isso é muito comum na vida real. Muitas pessoas falam dois ou mais idiomas e alternam conforme o conforto, a emoção ou o assunto. Alguém pode começar em inglês e passar para o espanhol quando a questão se torna mais pessoal ou complexa.

Portanto, o agente precisa perceber que o idioma mudou e acompanhar a troca junto com o usuário. É isso que chamamos de **detectar e alternar o idioma no meio da chamada**.

## Como um agente de voz funciona

Antes de mergulhar na detecção de idioma, precisamos conhecer as [três partes principais de um agente de voz](/blog/arquitetura-cascata-vs-speech-to-speech).

- **Speech-to-Text (STT):** Ouve a voz do usuário e a transcreve em texto.
- **LLM (Large Language Model):** Lê esse texto e decide o que responder.
- **Text-to-Speech (TTS):** Transforma o texto da resposta novamente em voz.

O fluxo funciona da seguinte forma:

```text
+--------------------+
|   Usuário fala     |
+--------------------+
          ↓
+--------------------+
|   Speech-to-Text   |
+--------------------+
          ↓
+--------------------+
|        LLM         |
+--------------------+
          ↓
+--------------------+
|   Text-to-Speech   |
+--------------------+
          ↓
+--------------------+
|   Usuário ouve     |
+--------------------+
```

Aqui, podemos notar que todas as três partes se importam com o idioma.

- O STT precisa saber qual idioma deve escutar, caso contrário transcreverá as palavras erradas.
- O [LLM](/blog/como-funciona-llm-large-language-model) precisa saber em qual idioma deve responder.
- O TTS precisa usar uma voz capaz de pronunciar corretamente esse idioma.

Por isso, quando o idioma muda, todas as três partes precisam mudar juntas.

Para aprender Large Language Models (LLMs) e como projetar um Agente de Voz em IA em Tempo Real de ponta a ponta, você pode conferir o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que é detecção de idioma?

**Detecção de idioma é a tarefa de descobrir em qual língua um trecho de fala ou texto está.**

O modelo responsável por essa tarefa é chamado de **detector de idioma**. Ele não retorna apenas o nome de um único idioma; ele retorna uma pontuação para cada idioma possível. Por exemplo, para a frase "Mera account number bataiye", um detector pode retornar:

| Idioma | Pontuação |
| --- | --- |
| Hindi | 0,86 |
| Inglês | 0,10 |
| Urdu | 0,04 |

Aqui, as pontuações somam 1. A pontuação mais alta é hindi, com 0,86. Chamamos esse número de **confiança** (*confidence*). Ele nos diz o quão certo o detector está.

Agora, vamos ver as diferentes maneiras pelas quais um agente de voz pode identificar o idioma. Vamos começar pela mais simples.

## Abordagem 1: Perguntar ao usuário

A forma mais simples é perguntar. Todos nós já ouvimos isso em centrais telefônicas: "Para inglês, digite 1. Para hindi, digite 2."

O agente também pode perguntar por voz: "Em qual idioma você gostaria de falar?"

**Vantagem:** Funciona corretamente logo no início, porque o próprio usuário informa diretamente sua preferência.

**Desvantagem:** Acontece apenas uma vez, no começo. Se o usuário mudar de idioma no meio da ligação, o agente não percebe. Além disso, adiciona uma etapa extra antes mesmo de o usuário conseguir fazer sua pergunta.

O problema dessa abordagem é que ela não consegue acompanhar uma troca no meio da chamada. Vamos ver como a próxima abordagem resolve essa questão.

## Abordagem 2: Detectar o idioma a partir do áudio

Aqui, o agente ouve o próprio som da fala e identifica o idioma. Isso é chamado de **Identificação de Idioma Falado** (*Spoken Language Identification*).

Cada idioma tem seu próprio padrão sonoro. Alguns sons aparecem com muita frequência em uma língua e raramente em outra. O ritmo e a forma como as palavras se conectam também variam. Um modelo treinado com muitas horas de fala em diversos idiomas aprende esses padrões.

Um exemplo bem conhecido é o Whisper, modelo de fala da OpenAI. Antes de transcrever as palavras, ele pode prever primeiro qual idioma está sendo falado. Ele atribui uma pontuação para cada um dos 99 idiomas que suporta, exatamente como na tabela acima, e então gera o texto no idioma vencedor.

Muitos serviços modernos de Speech-to-Text funcionam de maneira parecida. Podemos fornecer uma lista de idiomas possíveis e, para cada frase, eles retornam duas coisas:

- O texto do que o usuário disse.
- O idioma identificado, geralmente acompanhado de uma pontuação de confiança.

Assim, a cada [turno do usuário](/blog/turn-taking-em-agentes-de-voz), o agente recebe algo como:

```text
{ "text": "Mera account number bataiye", "language": "hi", "confidence": 0.86 }
```

Aqui, `hi` é o código curto para hindi. Da mesma forma, `en` é o código curto para inglês. O campo `confidence` é a pontuação do idioma vencedor.

**Vantagem:** Funciona em todos os turnos, permitindo que o agente perceba uma troca a qualquer momento da ligação.

**Desvantagem:** Sons curtos são difíceis de classificar. Um usuário que diz apenas "Okay" ou "Hmm" não fornece áudio suficiente para identificar a língua. O detector também pode se confundir entre idiomas muito próximos, como hindi e urdu, que soam bastante parecidos quando falados.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para papéis como:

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

## Abordagem 3: Detectar o idioma a partir do texto

Assim que temos o texto transcrito, também podemos verificar o idioma dele. Isso funciona como uma segunda opinião.

Existem duas formas comuns de fazer isso:

- Um detector rápido de idioma em texto que analisa letras e palavras frequentes.
- O próprio LLM. Como o LLM já lê o texto, podemos instruí-lo: "Sempre responda no mesmo idioma que o usuário usou na mensagem mais recente."

A segunda opção é simples e funciona muito bem, porque LLMs são treinados em textos de diversos idiomas e reconhecem com facilidade as línguas mais comuns.

**Nota:** A detecção por texto depende do STT. Se o STT estava travado no idioma errado e transcreveu algo sem sentido, o detector de texto também receberá texto sem sentido. Por isso, a detecção por texto funciona melhor como reforço da detecção por áudio, e não como substituta.

Uma arquitetura comum combina a Abordagem 2 e a Abordagem 3. O áudio sinaliza o idioma cedo, e o texto confirma essa decisão.

O fluxo para cada turno do usuário fica assim:

```text
+-----------------------------------+
|      Usuário fala um turno        |
+-----------------------------------+
                  ↓
+-----------------------------------+
| STT retorna texto + idioma +      |
|      pontuação de confiança       |
+-----------------------------------+
                  ↓
+-----------------------------------+
| Agente verifica regras de troca   |
+-----------------------------------+
                  ↓
+-----------------------------------+
|   LLM responde no idioma do       |
|          último turno             |
+-----------------------------------+
                  ↓
+-----------------------------------+
|   TTS reproduz a resposta em voz  |
+-----------------------------------+
```

Vamos entender em detalhes como funcionam essas regras de troca.

## Confiança: quando o agente faz a troca?

A grande pergunta seguinte é: o agente deve trocar de idioma no exato instante em que o detector disser "Hindi"?

A resposta é não. Se ele trocar rápido demais, trocará por engano. Se demorar demais para trocar, o usuário sentirá que está sendo ignorado.

Imagine que o usuário está falando em inglês e diz: "Please send it to Rajesh Kumar." O nome "Rajesh Kumar" pode fazer o detector achar que a frase está em hindi. Se o agente mudar para hindi nesse momento, o usuário ficará confuso.

Por isso, o agente segue algumas regras de confiança. Um conjunto típico de regras se parece com isto:

- Trocar apenas quando a confiança estiver acima de um limite fixo, por exemplo 0,8.
- Ignorar frases muito curtas, como "Sim", "Okay" ou "Hmm".
- Trocar quando o novo idioma vencer em dois turnos seguidos, ou quando uma frase longa vencer com confiança muito alta.
- Se o usuário pedir diretamente "Podemos falar em hindi?", trocar imediatamente.
- Se o agente ainda estiver incerto, ele pode perguntar uma vez: "Você gostaria de continuar em hindi?"

Podemos escrever essa lógica em código da seguinte forma:

```python
CONFIDENCE_LIMIT = 0.8
MIN_WORDS = 3

def should_switch(current_language, result, history):
    if len(result.text.split()) < MIN_WORDS:
        return False

    if result.confidence < CONFIDENCE_LIMIT:
        return False

    if result.language == current_language:
        return False

    if result.confidence > 0.95:
        return True

    return len(history) > 0 and history[-1] == result.language
```

Nesse trecho, temos:

- `result` é o retorno do STT para este turno: o texto, o idioma e a pontuação de confiança.
- `CONFIDENCE_LIMIT` é a confiança mínima aceita antes mesmo de cogitar a troca.
- `MIN_WORDS` faz o agente ignorar frases minúsculas, porque elas não carregam som suficiente para uma avaliação confiável.
- `0.95` é o nível muito alto de confiança no qual apenas uma frase longa já basta para efetuar a troca.
- `history` é a lista de idiomas detectados nos turnos anteriores que tiveram tamanho suficiente para avaliação, e `history[-1]` é o último deles. Se ele coincidir com o novo idioma, significa que o usuário falou nesse idioma duas vezes seguidas, então fazemos a troca.

**Nota:** As duas últimas regras não estão nesse código. O LLM entende um pedido direto como "Podemos falar em hindi?" e recomenda a troca, e o código do nosso agente executa a alternância imediatamente. Da mesma forma, o LLM faz a pergunta de confirmação quando o agente sinaliza que o idioma está incerto.

## O que muda quando o agente alterna o idioma

Assim que o agente decide trocar, ele atualiza todas as três partes.

**Passo 1:** O agente informa ao STT que o hindi passou a ser o idioma esperado. Isso é chamado de **dica de idioma** (*language hint*), e alguns serviços de STT em streaming permitem alterar esse parâmetro no meio da chamada sem abrir uma nova conexão. O STT continua mantendo a lista de idiomas possíveis, mas, sabendo qual esperar, transcreve as palavras com muito mais precisão, especialmente em frases curtas.

**Passo 2:** O LLM recebe uma nova instrução. O agente adiciona uma linha como "O usuário agora está falando em hindi. Responda em hindi." ao seu [system prompt](/blog/system-prompt-para-agentes-de-voz), que é o conjunto de instruções lido pelo LLM antes de cada resposta. Isso atua em conjunto com a regra da Abordagem 3, que orienta o LLM a responder no idioma da mensagem mais recente.

**Passo 3:** O TTS ajusta a voz. Ele seleciona uma voz capaz de falar hindi. Muitos serviços de TTS oferecem uma única voz multilíngue capaz de falar vários idiomas. Usar esse tipo de voz é muito melhor, porque o usuário continua ouvindo a mesma pessoa, apenas em outra língua. Se a voz mudar subitamente de uma mulher para um homem, o usuário tem a impressão de que está conversando com outra pessoa.

Outro detalhe fundamental é observar o que **não** muda: o [histórico da conversa](/blog/estado-da-conversa-agentes-de-voz). O agente preserva tudo o que o usuário disse anteriormente. Se o usuário perguntou sobre o saldo em inglês, o agente continua sabendo disso após mudar para o hindi. O usuário não precisa repetir absolutamente nada.

Se quiser se aprofundar em Prompt Engineering, Context Engineering e Arquitetura de Agentes, há um programa completo sobre o tema: o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um exemplo completo de chamada

A melhor maneira de consolidar esse conceito é acompanhar um exemplo passo a passo.

**Turno 1:** O usuário diz "Hi, I want to check my balance." O detector retorna inglês com 0,97 de confiança. O agente já está em inglês, então nada muda e ele responde em inglês.

**Turno 2:** O usuário diz "Okay." A frase é curta demais, então o agente a ignora para fins de detecção de idioma e mantém o inglês.

**Turno 3:** O usuário diz "Mera account number bataiye, main confirm karna chahti hoon." O detector retorna hindi com 0,91. Isso está acima de 0,8, mas abaixo de 0,95. O último turno válido foi o Turno 1, que era inglês, então o agente aguarda.

**Turno 4:** O usuário diz "Aur last transaction bhi bata dijiye", que significa "E me informe também a última transação." O detector retorna hindi com 0,89. Agora o hindi venceu em dois turnos consecutivos. O agente efetua a troca:

- O STT passa a esperar hindi.
- O LLM recebe a instrução de responder em hindi.
- O TTS fala em hindi usando a mesma voz.

O agente responde em hindi informando o número da conta e a última transação. Ele ainda lembra da pergunta sobre o saldo feita no Turno 1.

**Nota:** No Turno 3, o agente ainda não havia feito a troca oficial de configuração, mas o LLM já enxergou o texto em hindi e respondeu em hindi naquele turno. Apenas o STT e as configurações de voz esperaram pelo segundo turno. Nesse cenário, o TTS ainda consegue ler a resposta em hindi porque o agente utiliza uma única voz multilíngue.

**Fique atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Fala com idiomas misturados

Agora é hora de entender o caso mais difícil. Muitas pessoas misturam dois idiomas na mesma frase. Na Índia, muita gente fala hinglish, que é a mistura de hindi e inglês: "Mera balance check karo, and send me the statement." A primeira metade significa "Verifique meu saldo".

Esse fenômeno é chamado de **code-switching**. Na prática, até a frase do nosso Turno 3 continha palavras em inglês como "account number" e "confirm" dentro de uma frase em hindi. Portanto, para esse tipo de fala, a pergunta "qual é o idioma aqui?" não tem uma resposta única.

Se ficarmos trocando o idioma de um lado para o outro a cada frase, o agente parecerá quebrado. Para esses usuários, uma solução melhor é tratar a mistura como um idioma próprio. Alguns serviços de STT oferecem um modo multilíngue capaz de transcrever dois idiomas misturados dentro da mesma frase. E o LLM recebe a instrução: "Responda usando a mesma mistura de idiomas que o usuário estiver utilizando."

Dessa forma, o agente conversa no mesmo estilo natural do usuário.

## Onde funciona bem e onde falha

**Funciona bem quando:**

- O usuário fala frases completas.
- Os dois idiomas soam claramente diferentes entre si, como inglês e japonês.
- A lista de idiomas possíveis é pequena e conhecida de antemão. Por exemplo, um banco na Índia pode restringir a lista a inglês, hindi e tâmil. Uma lista menor geralmente significa menos erros.

**Falha quando:**

- O usuário dá respostas muito curtas, como "Sim" ou "Não".
- Os idiomas são muito próximos, como hindi e urdu, ou espanhol e português.
- A chamada tem muito [ruído de fundo](/blog/sotaques-e-ruido-agentes-de-voz), fazendo com que os padrões sonoros se percam.
- O usuário menciona muitos nomes próprios, lugares ou nomes de produtos vindos de outro idioma.
- O idioma é raro e os modelos foram treinados com muito menos horas de fala nessa língua.

Com isso, fica claro como um agente de voz detecta e alterna o idioma do usuário no meio de uma chamada.

## Perguntas Frequentes

### O Whisper consegue detectar o idioma falado por conta própria?

Sim. O Whisper, modelo de fala da OpenAI, consegue prever primeiro qual idioma está sendo falado antes de transcrever as palavras. Ele atribui uma pontuação para cada um dos 99 idiomas que suporta e, em seguida, gera o texto no idioma vencedor.

### Por que um agente de voz ignora respostas curtas como "Okay" ao detectar o idioma?

Uma resposta curta como "Okay", "Sim" ou "Hmm" não carrega som suficiente para identificar o idioma. Por isso, o detector pode errar facilmente. Assim, o agente pula essas frases minúsculas na detecção de idioma e mantém a língua atual até que o usuário diga uma frase mais longa.

### O que é uma dica de idioma (language hint) no Speech-to-Text?

Uma dica de idioma informa ao Speech-to-Text qual língua ele deve esperar a seguir. O STT continua mantendo a lista de idiomas possíveis, mas, quando sabe qual esperar, transcreve as palavras com mais exatidão, principalmente em frases curtas. Alguns serviços de STT em streaming permitem atualizar essa dica no meio da chamada sem abrir uma nova conexão.

### Por que hindi e urdu confundem um detector de idioma?

Hindi e urdu soam muito parecidos quando falados, fazendo com que o detector os misture. O mesmo ocorre com outros idiomas próximos, como espanhol e português. Manter a lista de idiomas possíveis pequena e definida previamente costuma reduzir bastante esses erros.

### O usuário precisa repetir alguma coisa depois que o agente troca de idioma?

Não. O histórico da conversa não muda quando o agente alterna o idioma. Se o usuário perguntou sobre o saldo em inglês, o agente continua sabendo disso após mudar para o hindi, então o usuário não precisa repetir nada.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/language-switching-in-voice-agents).
