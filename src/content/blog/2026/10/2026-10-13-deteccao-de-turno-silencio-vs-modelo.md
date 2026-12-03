---
title: "Detecção de Turno por Silêncio vs Baseada em Modelo em Agentes de Voz"
description: "Entenda a diferença entre detecção de turno por silêncio e baseada em modelo em agentes de voz, como combiná-las no pipeline e quando usar cada abordagem."
slug: deteccao-de-turno-silencio-vs-modelo
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/silence-vs-model-based-turn-detection.webp
imageCaption: "Comparação entre detecção de turno baseada em silêncio e baseada em modelo em pipelines de agentes de voz em IA"
comments: true
---

A detecção de turno baseada em silêncio decide que uma pessoa terminou de falar quando ouve uma pausa longa o suficiente. Já a detecção de turno baseada em modelo utiliza um modelo treinado que analisa o que foi dito e como foi dito para decidir se a pessoa realmente concluiu sua fala.

Neste artigo, vamos aprender como a detecção de turno baseada em silêncio e a baseada em modelo se diferenciam. Também veremos o que é detecção de turno, como funciona a detecção por silêncio e por que uma pausa fixa falha, como um modelo prevê o fim de um turno a partir das palavras e do som, como ambas as abordagens são combinadas em um pipeline de voz e quando usar cada uma delas.

Vamos abordar os seguintes tópicos:

- O que é Detecção de Turno?
- Como Funciona a Detecção de Turno Baseada em Silêncio
- Os Problemas da Detecção de Turno Baseada em Silêncio
- Como Funciona a Detecção de Turno Baseada em Modelo
- Modelos de Detecção de Turno Baseados em Texto e em Áudio
- Como Ambos Trabalham Juntos em um Pipeline de Voz
- Detecção de Turno por Silêncio vs Baseada em Modelo
- Quando Usar Cada Uma

## O que é Detecção de Turno?

Quando duas pessoas conversam, elas se revezam. Uma pessoa fala, depois para, e então a outra responde. Fazemos isso sem pensar. Simplesmente sabemos quando a outra pessoa terminou.

Um assistente de voz precisa fazer a mesma coisa. Ele deve decidir quando o usuário terminou de falar para que possa começar a responder.

**A detecção de turno (turn detection) é a tarefa de decidir quando o usuário terminou sua vez em uma conversa, para que o assistente de voz saiba quando começar a falar.**

O ponto em que o usuário termina é chamado de **fim de turno** (*end of turn*). Por isso, a detecção de turno também é chamada de **detecção de fim de turno** ou **[endpointing](/blog/endpointing-em-agentes-de-voz)**.

A detecção de turno faz parte de uma tarefa maior chamada *turn-taking*. Temos um artigo detalhado sobre [turn-taking em agentes de voz em IA](/blog/turn-taking-em-agentes-de-voz) que explica como o agente decide de quem é a vez de falar.

Digamos que estamos conversando com um assistente de voz para reservar uma mesa em um restaurante. Nós dizemos:

"Quero reservar uma mesa para quatro pessoas."

O assistente precisa decidir: o usuário terminou ou vai dizer mais alguma coisa? Se decidir cedo demais, ele nos corta. Se decidir tarde demais, ficamos em silêncio nos perguntando se ele nos ouviu.

Portanto, a detecção de turno tem duas formas de falhar:

- **Cedo demais:** O assistente [interrompe o usuário no meio de uma frase](/blog/por-que-agentes-de-voz-cortam-usuarios).
- **Tarde demais:** O assistente espera tempo demais e a conversa parece lenta.

Existem duas maneiras principais de resolver esse problema:

- **Detecção de turno baseada em silêncio:** Esperar por uma pausa de duração fixa.
- **Detecção de turno baseada em modelo:** Usar um modelo treinado para prever se o usuário terminou.

Vamos entender cada uma delas passo a passo.

## Como Funciona a Detecção de Turno Baseada em Silêncio

A ideia da detecção de turno baseada em silêncio é simples. Se o usuário parar de emitir sons de fala por tempo suficiente, assumimos que ele terminou.

Para saber se o usuário está falando ou em silêncio, usamos um **Detector de Atividade de Voz** (*Voice Activity Detector*), também chamado de **VAD**.

**Um Detector de Atividade de Voz é uma ferramenta leve, geralmente um modelo bem pequeno, que escuta trechos curtos de áudio e informa se cada trecho contém fala humana ou não.**

O áudio do microfone chega em pequenos fragmentos, por exemplo, um fragmento a cada 30 milissegundos. Para cada fragmento, o VAD responde "fala" ou "sem fala".

Em seguida, adicionamos uma regra por cima disso:

**Se o VAD responder "sem fala" continuamente por um período fixo de tempo, o usuário terminou o seu turno.**

Esse período fixo de tempo é chamado de **tempo limite de silêncio** (*silence timeout*). Para fins de exemplo, digamos que o tempo limite de silêncio seja de 700 milissegundos.

Vamos ver isso passo a passo.

**Passo 1:** O usuário diz "Quero reservar uma mesa". O VAD responde "fala" para cada trecho.

**Passo 2:** O usuário para. O VAD começa a responder "sem fala". Um temporizador começa a contar.

**Passo 3:** O temporizador chega a 200 milissegundos. O usuário ainda está em silêncio, então o sistema continua esperando.

**Passo 4:** O temporizador chega a 700 milissegundos. O usuário ainda está em silêncio, então o tempo limite de silêncio foi atingido.

**Passo 5:** O sistema declara o fim do turno e envia a fala para a próxima etapa do assistente gerar uma resposta.

Se o usuário voltar a falar antes de o temporizador atingir 700 milissegundos, o temporizador é zerado e o turno continua.

Podemos escrever essa lógica em código como abaixo:

```text
SILENCE_TIMEOUT_MS = 700
CHUNK_MS = 30

silence_ms = 0
user_spoke = False

for chunk in microphone_chunks():
    if vad.is_speech(chunk):
        user_spoke = True
        silence_ms = 0
    elif user_spoke:
        silence_ms += CHUNK_MS
        if silence_ms >= SILENCE_TIMEOUT_MS:
            end_of_turn()
            user_spoke = False
            silence_ms = 0
```

Aqui, temos um contador `silence_ms` que acompanha há quanto tempo o usuário está em silêncio. Toda vez que o VAD detecta fala, zeramos o contador. Toda vez que o VAD não detecta fala após o usuário ter falado, somamos 30 milissegundos ao contador. Quando o contador atinge o tempo limite de silêncio, chamamos `end_of_turn()`.

A flag `user_spoke` garante que só contaremos silêncio depois que o usuário tiver dito alguma coisa. Sem ela, uma sala silenciosa ficaria encerrando turnos vazios repetidamente.

É assim que funciona a detecção de turno baseada em silêncio.

**Vantagens:**

- É simples de construir.
- É rápida e barata, pois o VAD é um modelo minúsculo.
- Funciona para quase qualquer idioma, pois não se importa com as palavras.
- É fácil de ajustar, pois há apenas um número principal para alterar.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para funções como:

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Os Problemas da Detecção de Turno Baseada em Silêncio

A detecção de turno baseada em silêncio olha apenas para uma coisa: a duração da pausa. Mas seres humanos não fazem pausas apenas no final de um turno. Fazemos pausas no meio das frases o tempo todo.

Digamos que o usuário diga:

"Quero reservar uma mesa para... hum... quatro pessoas."

O usuário fez uma pausa depois de "para" para pensar. Se essa pausa for maior que 700 milissegundos, o assistente decide que o usuário terminou. Ele responde a "Quero reservar uma mesa para", que é uma frase incompleta. O usuário acaba sendo interrompido.

Esse é o primeiro problema: **a duração da pausa não nos diz se a frase está completa.**

Agora, digamos que aumentemos o tempo limite de silêncio para 2 segundos para evitar interrupções. Nesse caso, toda vez que o usuário terminar uma frase completa, o assistente esperará 2 segundos inteiros antes de responder. A conversa passa a parecer lenta.

Assim, ficamos presos em um dilema (*trade-off*):

- **Tempo limite curto:** Respostas rápidas, mas o assistente interrompe usuários que [fazem pausas para pensar](/blog/pausas-longas-em-agentes-de-voz).
- **Tempo limite longo:** Menos interrupções, mas toda resposta parece lenta.

Nenhum valor único funciona bem para todos os usuários e para todas as frases.

Temos um artigo detalhado sobre [como o endpointing dinâmico se adapta à velocidade de fala do usuário](/blog/endpointing-dinamico-agentes-de-voz), que explica como a espera pode acompanhar as pausas naturais de cada pessoa.

Vejamos mais alguns casos em que uma pausa fixa falha:

- **Leitura de números:** "Meu telefone é 98765... 43210." As pessoas [fazem pausas entre blocos de dígitos](/blog/entradas-incompletas-agentes-de-voz).
- **Pensando em voz alta:** "Reserve para, hum, deixa eu conferir, sexta-feira."
- **Respostas curtas e completas:** O assistente pergunta "Posso confirmar?" e o usuário responde "Sim." Isso está claramente completo, mas o sistema ainda espera todo o tempo limite.
- **Ruído de fundo:** Um [ambiente barulhento](/blog/sotaques-e-ruido-agentes-de-voz) pode fazer o VAD achar que o usuário ainda está falando, atrasando a detecção do fim de turno.

O problema dessa abordagem é que ela escuta apenas o silêncio, e não o significado. Vamos ver como a próxima abordagem resolve essa questão.

## Como Funciona a Detecção de Turno Baseada em Modelo

Os seres humanos não decidem o fim de um turno contando milissegundos. Nós usamos pistas. Escutamos as palavras. Percebemos se a frase soa completa. Ouvimos se a entonação da voz cai no final, como um ponto final, ou se permanece suspensa, indicando que a pessoa tem mais a dizer.

Essa é a ideia por trás da detecção de turno baseada em modelo.

**A detecção de turno baseada em modelo usa um modelo treinado que observa a conversa e prevê qual a probabilidade de o usuário ter terminado o seu turno.**

Em vez de uma resposta simples de "fala ou sem fala", o modelo retorna uma probabilidade, que é um número entre 0 e 1. Por exemplo:

- "Quero reservar uma mesa para" gera uma probabilidade de 0,05 de o turno ter acabado. É muito provável que esteja incompleto.
- "Quero reservar uma mesa para quatro pessoas." gera uma probabilidade de 0,92 de o turno ter acabado. É muito provável que esteja completo.

O modelo aprende isso sendo treinado em um grande volume de exemplos de conversas, onde cada exemplo é rotulado como "turno completo" ou "turno incompleto". Durante o treinamento, ele aprende os padrões que os humanos usam para sinalizar o fim de um turno.

Agora, com essa probabilidade, o sistema pode tomar uma decisão muito melhor:

- Se a probabilidade for alta, é provável que o usuário tenha terminado. O assistente pode responder após uma pausa curta.
- Se a probabilidade for baixa, é provável que o usuário ainda esteja pensando. O assistente espera mais tempo, mesmo havendo silêncio.

Vamos voltar ao nosso exemplo:

"Quero reservar uma mesa para... hum... quatro pessoas."

Na pausa após "para", o modelo vê uma frase incompleta. A probabilidade de fim de turno é baixa. Então o assistente continua esperando. Quando o usuário diz "quatro pessoas." e para, a probabilidade fica alta e o assistente responde rapidamente.

O assistente não interrompe o usuário e também não parece lento.

**Vantagens:**

- Interrompe muito menos os usuários quando eles param para pensar.
- Responde mais rápido quando a frase está claramente completa.
- Utiliza o significado das palavras e o tom da voz, não apenas o silêncio.

**Desvantagens:**

- Exige um modelo adicional, o que consome mais poder computacional.
- Funciona bem apenas nos idiomas em que foi treinado.
- Pode errar, motivo pelo qual ainda mantemos um tempo limite de silêncio como segurança.

## Modelos de Detecção de Turno Baseados em Texto e em Áudio

A próxima grande pergunta é: para o que exatamente o modelo olha? Existem dois tipos principais de modelos de detecção de turno.

### Detecção de Turno Baseada em Texto

Um modelo baseado em texto olha para as palavras. Primeiro, um modelo de reconhecimento de fala (ASR) transforma a fala do usuário em texto. Esse texto é chamado de **transcrição** (*transcript*). Em seguida, o modelo de detecção de turno, que geralmente é um [modelo de linguagem pequeno (SLM)](/blog/small-language-models-slms), lê a transcrição — e normalmente também as últimas mensagens da conversa — e prevê se a frase do usuário está completa.

Digamos que o assistente perguntou "Qual é o seu número de telefone?" e o usuário disse "98765". Um modelo baseado em texto consegue usar a pergunta anterior para entender que um número de telefone normalmente tem mais dígitos, indicando que o usuário provavelmente não terminou.

**Vantagem:** Entende muito bem o significado e o contexto da conversa.

**Desvantagem:** Não consegue ouvir o tom da voz. Além disso, precisa esperar o modelo de reconhecimento de fala gerar o texto, o que adiciona um pequeno atraso. Erros na transcrição também se tornam erros na decisão do turno.

### Detecção de Turno Baseada em Áudio

Um modelo baseado em áudio escuta diretamente o som da voz do usuário. Ele não precisa do texto.

A partir do som, ele consegue captar pistas como:

- **Entonação (pitch):** A voz cai no final, como em uma afirmação concluída, ou se mantém elevada, como em um pensamento inacabado?
- **Velocidade:** O usuário desacelera no final da frase?
- **Sons de preenchimento:** Sons como "hum" e "ãh" geralmente indicam que o usuário ainda está pensando.

**Vantagem:** Ouve *como* algo é dito, não apenas *o que* é dito, e não depende da transcrição.

**Desvantagem:** Tem menor compreensão do significado e do histórico anterior da conversa do que um modelo baseado em texto.

Alguns sistemas combinam tanto as palavras quanto o som em um único modelo, obtendo assim o significado a partir das palavras e a entonação a partir do áudio.

Se quiser se aprofundar em SLMs e destilação de modelos, IA Multimodal e como projetar um agente de voz em IA em tempo real, vale conferir o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como Ambos Trabalham Juntos em um Pipeline de Voz

A detecção de turno baseada em modelo normalmente não substitui o VAD. Ela trabalha em cima dele.

O VAD é barato, então roda o tempo todo. O modelo de detecção de turno é maior, por isso não queremos executá-lo a cada trecho de 30 milissegundos de áudio. Assim, rodamos o modelo apenas quando o VAD detecta uma pausa curta — por exemplo, 200 milissegundos (ms) de silêncio.

O fluxo fica parecido com o diagrama abaixo:

```text
         Usuário fala
              ↓
+---------------------------+
|  VAD: há fala ou não?     |
+---------------------------+
              ↓
     200 ms de silêncio
              ↓
+---------------------------+
| Modelo de detecção turno: |
| o usuário terminou?       |
+---------------------------+
              ↓
   Probabilidade acima 0.8
              ↓
+---------------------------+
| Encerra turno e responde  |
+---------------------------+
```

Quando o modelo indica que o usuário provavelmente não terminou, o sistema espera por um silêncio mais longo antes de responder, apenas por precaução caso o modelo tenha errado.

Podemos escrever essa lógica em código como abaixo:

```text
SHORT_PAUSE_MS = 200
MAX_WAIT_MS = 3000
THRESHOLD = 0.8

def on_pause(silence_ms, conversation, audio):
    if silence_ms < SHORT_PAUSE_MS:
        return

    prob_done = turn_model.predict(conversation, audio)

    if prob_done >= THRESHOLD:
        end_of_turn()
    elif silence_ms >= MAX_WAIT_MS:
        end_of_turn()
```

Aqui podemos observar que:

- A função `on_pause` é chamada para cada trecho de áudio enquanto o usuário está em silêncio, e `silence_ms` indica há quanto tempo ele está calado.
- Após uma pausa curta de 200 milissegundos, consultamos o modelo de detecção de turno para obter a probabilidade de o usuário ter terminado.
- Se a probabilidade for maior ou igual ao limiar de 0,8, encerramos o turno rapidamente.
- Se a probabilidade for baixa, continuamos esperando. Mas, se o silêncio chegar a 3 segundos, encerramos o turno de qualquer forma para que o assistente nunca fique travado.

**Nota:** Este código chama o modelo a cada verificação apenas para manter o exemplo curto. Em um sistema real, rodamos o modelo uma vez por pausa e reutilizamos o resultado até que o usuário volte a falar.

Agora, vamos passar nosso exemplo do restaurante por esse pipeline.

**Passo 1:** O usuário diz "Quero reservar uma mesa para" e faz uma pausa para pensar.

**Passo 2:** Após 200 milissegundos de silêncio, o modelo retorna uma probabilidade de 0,05. Esse valor está abaixo de 0,8, então o assistente continua esperando.

**Passo 3:** O usuário diz "hum... quatro pessoas." O VAD detecta fala e o contador de silêncio é zerado.

**Passo 4:** O usuário para. Após 200 milissegundos de silêncio, o modelo retorna uma probabilidade de 0,92. Esse valor está acima de 0,8, então o assistente encerra o turno e começa a responder.

Com um tempo limite fixo de 700 milissegundos, o assistente teria interrompido no Passo 2 se a pausa para pensar passasse de 700 milissegundos, e ainda esperaria 700 milissegundos no Passo 4. Aqui, ele aguarda durante a pausa de raciocínio e responde após 200 milissegundos de silêncio, somados ao tempo de execução do modelo.

Temos um artigo detalhado sobre [como a geração especulativa de LLM começa a responder antes de o usuário terminar](/blog/geracao-especulativa-agentes-de-voz), que explica como esconder até mesmo essa espera.

## Detecção de Turno por Silêncio vs Baseada em Modelo

Veja na tabela abaixo as principais diferenças entre a detecção de turno baseada em silêncio e a baseada em modelo para facilitar a comparação.

| Característica | Baseada em Silêncio | Baseada em Modelo |
| --- | --- | --- |
| O que analisa | Apenas a duração da pausa | Palavras, som da voz e contexto |
| Ferramenta principal | VAD e tempo limite de silêncio fixo | VAD somado a um modelo treinado de detecção de turno |
| Decisão | Regra fixa: silêncio maior que o limite | Probabilidade de o usuário ter terminado |
| Pausas no meio da frase | Frequentemente interrompe o usuário | Geralmente aguarda, pois a frase está incompleta |
| Respostas curtas completas | Ainda aguarda o tempo limite completo | Consegue responder rapidamente |
| Custo | Muito baixo | Mais alto, exige um modelo extra |
| Suporte a idiomas | Funciona em quase qualquer idioma | Depende dos idiomas usados no treinamento |
| Facilidade de implementação | Muito fácil | Mais trabalhosa para configurar e calibrar |

**Mantenha-se atualizado:** Assine a [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning direto no seu e-mail.

## Quando Usar Cada Uma

Devemos escolher com base no nosso caso de uso.

**Use detecção de turno baseada em silêncio quando:**

- Você estiver construindo um protótipo e quiser algo funcionando rapidamente.
- Os usuários derem comandos curtos e simples, como "acenda as luzes".
- O dispositivo tiver poder computacional limitado.
- Você precisar oferecer suporte a muitos idiomas e não tiver um modelo de detecção de turno para eles.

**Use detecção de turno baseada em modelo quando:**

- Você estiver construindo um assistente de voz natural, semelhante a uma conversa humana.
- Os usuários falarem em frases longas, fizerem pausas para pensar ou ditarem números e endereços.
- Tanto interrupções quanto respostas lentas prejudicarem a experiência, como em chamadas de suporte ao cliente.

Muitos assistentes de voz reais mantêm o VAD para detectar fala e silêncio, adicionam um modelo de detecção de turno por cima para decidir se a pausa representa o fim real do turno e mantêm um tempo limite longo de silêncio como segurança.

Agora você já compreende como a detecção de turno por silêncio e a baseada em modelo diferem, como cada uma decide o fim de um turno e quando escolher cada abordagem.

## Perguntas Frequentes

### Detecção de turno é o mesmo que endpointing?

Sim. A detecção de turno também é chamada de detecção de fim de turno (*end-of-turn detection*) ou *endpointing*. Os três nomes designam a mesma tarefa: decidir quando o usuário terminou sua vez em uma conversa para que o assistente de voz saiba quando começar a falar.

### O que um Detector de Atividade de Voz (VAD) faz na detecção de turno?

Um VAD informa se cada pequeno trecho de áudio contém fala humana ou não. Ele é uma ferramenta leve, geralmente um modelo bem pequeno, barato o suficiente para rodar continuamente. A detecção de turno por silêncio conta o tempo de silêncio que o VAD relata, enquanto a detecção baseada em modelo o utiliza para decidir quando acionar o modelo maior.

### Existe um único tempo limite de silêncio que funcione para todo mundo?

Não. Um tempo limite curto gera respostas rápidas, mas interrompe usuários que param para pensar. Um tempo limite longo reduz as interrupções, mas faz toda resposta parecer lenta. Nenhum número único funciona bem para todos os usuários e frases, motivo pelo qual a detecção baseada em modelo ajusta o tempo de espera conforme a completude da frase.

### A detecção de turno baseada em modelo funciona para todos os idiomas?

Não. Um modelo de detecção de turno funciona bem apenas para os idiomas nos quais foi treinado. Já a detecção baseada em silêncio funciona para quase qualquer idioma, pois não depende das palavras. Portanto, quando precisamos suportar muitos idiomas sem ter um modelo treinado para eles, a detecção por silêncio é a escolha mais segura.

### Por que ainda mantemos um tempo limite de silêncio junto com a detecção baseada em modelo?

Mantemos esse limite porque o modelo pode errar. Se o modelo continuar indicando que o usuário não terminou, um tempo limite longo de silêncio — por exemplo, 3 segundos — encerra o turno de qualquer forma. Isso garante que o assistente nunca fique travado esperando indefinidamente.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/silence-vs-model-based-turn-detection).
