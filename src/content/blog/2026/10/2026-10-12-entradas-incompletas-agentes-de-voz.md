---
title: "Entradas Incompletas em Agentes de Voz: detectando telefones e e-mails ainda não finalizados"
description: "Entenda como agentes de voz detectam telefones e e-mails incompletos combinando silêncio, contexto da pergunta, validação e modelos de turno."
slug: entradas-incompletas-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/unfinished-input-in-voice-agents.webp
imageCaption: "Ilustração sobre endpointing sensível ao contexto e detecção de telefones e e-mails incompletos em agentes de voz em tempo real."
comments: true
---

Um agente de voz sabe que um número de telefone ou um endereço de e-mail ainda não foi finalizado combinando alguns sinais: há quanto tempo a pessoa está em silêncio, qual pergunta o agente acabou de fazer e se as palavras ouvidas até agora parecem um telefone ou e-mail completo. Se o valor ainda parecer incompleto, o agente continua ouvindo em vez de responder.

Neste artigo, vamos aprender como um agente de voz identifica que um número de telefone ou e-mail ainda não terminou. Também veremos por que as pessoas fazem pausas no meio de números e e-mails, por que esperar apenas pelo silêncio falha, como o agente usa a pergunta que acabou de fazer, como ele verifica se o valor parece completo, como um modelo de detecção de turno lê as palavras, e onde essa abordagem funciona bem e onde ela falha.

Vamos abordar os seguintes tópicos:

- O problema: as pessoas fazem pausas no meio
- O que é endpointing?
- Abordagem 1: Esperar por um silêncio fixo
- Abordagem 2: Esperar mais tempo para todo mundo
- Abordagem 3: Usar a pergunta que o agente acabou de fazer
- Abordagem 4: Verificar se o valor parece completo
- Abordagem 5: Um modelo de detecção de turno que lê as palavras
- Como todos os sinais trabalham juntos
- O que o agente faz quando ainda tem dúvidas
- Onde funciona bem e onde falha

## O problema: as pessoas fazem pausas no meio

A melhor maneira de aprender isso é com um exemplo. Digamos que ligamos para uma pizzaria e um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) atende ao telefone. O agente pergunta:

"Pode me informar o seu número de telefone, por favor?"

A maioria de nós não fala todos os dez dígitos de uma só vez, sem respirar. Nós falamos em pequenos grupos, como abaixo:

```text
"cinco cinco cinco"   (pausa)   "um dois três"   (pausa)   "quatro cinco seis sete"
```

Cada pausa pode durar perto de um segundo. Fazemos pausas porque estamos lendo o número em um cartão, lembrando dele ou simplesmente respirando.

A mesma coisa acontece com um endereço de e-mail:

```text
"john"   (pausa)   "ponto smith"   (pausa)   "arroba gmail"   (pausa)   "ponto com"
```

Agora a questão é: como o agente sabe que "cinco cinco cinco" é apenas o começo e não a resposta completa?

Se o agente errar nisso, ele entra na conversa logo após a primeira pausa e diz algo como "Desculpe, isso não parece um número de telefone válido." A pessoa é interrompida, fica irritada e precisa começar tudo de novo. Esse é um problema muito comum em agentes de voz.

Para resolvê-lo, primeiro precisamos entender como um agente de voz decide que uma pessoa parou de falar.

## O que é endpointing?

**Endpointing é a tarefa de decidir o momento exato em que uma pessoa terminou o seu turno de fala, para que o agente possa começar a responder.**

O agente está sempre fazendo a si mesmo uma pergunta: "A pessoa terminou ou devo continuar ouvindo?" Essa tarefa também é chamada de [**detecção de turno** (turn detection)](/blog/turn-taking-em-agentes-de-voz).

Um agente de voz típico funciona em um fluxo como o seguinte:

```text
Pessoa fala
      ↓
Speech-to-Text (áudio para texto)
      ↓
Endpointing (a pessoa terminou?)
      ↓
LLM (decide o que responder)
      ↓
Text-to-Speech (texto para áudio)
      ↓
Agente fala
```

Aqui, o [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) escreve a resposta, e a etapa de endpointing fica entre ouvir e responder. Se ela disser "terminou" cedo demais, [o agente interrompe](/blog/por-que-agentes-de-voz-cortam-usuarios). Se disser "terminou" tarde demais, o agente parece lento e a pessoa pode achar que a ligação caiu.

O problema do número de telefone e do e-mail é um caso especial de [endpointing](/blog/endpointing-em-agentes-de-voz). Agora, vamos analisar as diferentes abordagens uma a uma, da mais simples até a melhor.

## Abordagem 1: Esperar por um silêncio fixo

A maneira mais simples é usar um **Voice Activity Detector**, conhecido pela sigla **VAD** (Detector de Atividade de Voz). Um VAD escuta o áudio e informa apenas uma coisa: há alguém falando agora ou é silêncio?

Assim, a regra passa a ser:

"Se a pessoa ficou em silêncio por mais de um tempo fixo, ela terminou."

Esse tempo fixo costuma girar em torno de meio segundo a um segundo. Podemos escrever essa lógica como abaixo:

```python
SILENCE_LIMIT = 0.6

def is_turn_finished(silence_duration):
    return silence_duration > SILENCE_LIMIT
```

Aqui estamos verificando apenas há quanto tempo a pessoa ficou quieta (em segundos). Não estamos olhando para o que ela disse.

Isso funciona bem para respostas normais como "Sim", "Não" ou "Quero uma pizza grande." Mas, no caso de um número de telefone, a pessoa diz "cinco cinco cinco" e pausa por 0,8 segundo. A regra diz que a pessoa terminou. O agente responde cedo demais.

O problema dessa abordagem é que uma pausa no meio de um número se parece exatamente com uma pausa no final de uma frase. O silêncio sozinho não consegue distinguir os dois casos. Vamos ver como a próxima abordagem tenta resolver esse problema.

## Abordagem 2: Esperar mais tempo para todo mundo

A primeira correção que vem à mente é aumentar o limite de silêncio, por exemplo, para 2 segundos.

```python
SILENCE_LIMIT = 2.0
```

Agora a pessoa pode fazer uma pausa entre "cinco cinco cinco" e "um dois três", e o agente continua ouvindo.

Porém, agora toda resposta tem uma espera de 2 segundos no final. Quando a pessoa diz "Sim", o agente espera 2 segundos inteiros antes de responder. A conversa inteira fica lenta e as pessoas começam a dizer "Alô? Você está aí?"

O problema dessa abordagem é que deixamos todos os turnos lentos apenas para corrigir alguns turnos especiais. Vamos ver como a próxima abordagem resolve isso.

## Abordagem 3: Usar a pergunta que o agente acabou de fazer

O agente sabe o que ele acabou de perguntar.

Se o agente acabou de perguntar "Pode me informar o seu número de telefone?", ele já sabe que a próxima resposta será um número de telefone. Nós também sabemos que as pessoas fazem pausas enquanto dizem números de telefone. Portanto, o agente pode esperar mais tempo apenas para essa resposta específica.

Isso é chamado de **endpointing sensível ao contexto** (*context-aware endpointing*). O [limite de silêncio muda](/blog/endpointing-dinamico-agentes-de-voz) de acordo com o que o agente está esperando.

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

Podemos escrever essa lógica como abaixo:

```python
SILENCE_LIMITS = {
    "normal": 0.6,
    "phone_number": 1.5,
    "email": 2.0,
}

def is_turn_finished(silence_duration, expected_answer):
    limit = SILENCE_LIMITS.get(expected_answer, SILENCE_LIMITS["normal"])
    return silence_duration > limit
```

Aqui temos:

- `expected_answer`: o tipo de resposta que o agente está aguardando. Nosso código define isso no momento em que o agente faz a pergunta.
- `SILENCE_LIMITS`: um tempo de espera diferente para cada tipo de resposta.
- Para uma resposta normal, ou qualquer tipo de resposta que não esteja na lista, o agente espera 0,6 segundo.
- Para um número de telefone, ele espera mais tempo e, para um e-mail, espera ainda mais, porque as pessoas costumam soletrar partes de um e-mail letra por letra.

Os valores aqui são apenas para fins de entendimento. Cada equipe ajusta esses tempos para seus próprios usuários.

Agora, "Sim" recebe uma resposta rápida, e o número de telefone recebe mais paciência.

O problema dessa abordagem é que ela ainda olha apenas para o silêncio. Se a pessoa disser todos os dez dígitos rapidamente e parar, o agente ainda espera os 1,5 segundo completos à toa. E se a pessoa [fizer uma pausa de 2 segundos enquanto procura o cartão](/blog/pausas-longas-em-agentes-de-voz), o agente ainda a interrompe. Vamos ver como a próxima abordagem resolve isso.

## Abordagem 4: Verificar se o valor parece completo

Agora vamos usar as próprias palavras. O Speech-to-Text nos entrega o texto enquanto a pessoa ainda está falando. Esses trechos iniciais de texto são chamados de **transcrições parciais** (*partial transcripts*). Assim, a cada pausa, podemos olhar para o texto ouvido até o momento e perguntar: "Isso já parece um número de telefone completo?"

**Para um número de telefone**, a verificação é simples: contamos os dígitos.

Digamos que esperamos um número de telefone de 10 dígitos. Podemos escrever o código como abaixo:

```python
def phone_looks_complete(text):
    digits = [ch for ch in text if ch.isdigit()]
    return len(digits) >= 10
```

Aqui estamos pegando apenas os dígitos do texto e contando-os. O Speech-to-Text frequentemente transforma o falado "cinco cinco cinco" nos dígitos "555", então a contagem funciona. Se ele retornar as palavras por extenso, primeiro convertemos as palavras em dígitos. Para um país onde números de telefone tenham outro comprimento, alteramos o número 10 no código.

Vamos acompanhar passo a passo o número de telefone do nosso exemplo:

**Passo 1:** A pessoa diz "cinco cinco cinco" e pausa. Texto até agora: "555". Dígitos: 3. Não está completo, então o agente continua ouvindo.

**Passo 2:** A pessoa diz "um dois três" e pausa. Texto até agora: "555 123". Dígitos: 6. Não está completo, então o agente continua ouvindo.

**Passo 3:** A pessoa diz "quatro cinco seis sete" e pausa. Texto até agora: "555 123 4567". Dígitos: 10. Completo, então o agente pode responder após um silêncio curto.

**Para um e-mail**, procuramos o formato de um e-mail. Um e-mail completo tem uma parte de nome, depois "arroba" ("at"), depois um domínio, depois "ponto" ("dot") e uma terminação como "com" ou "org".

Podemos escrever o código como abaixo:

```python
import re

EMAIL_PATTERN = re.compile(r"^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}$")

def email_looks_complete(text):
    email = (
        text.lower()
        .replace(" arroba ", "@")
        .replace(" ponto ", ".")
        .replace(" at ", "@")
        .replace(" dot ", ".")
        .replace(" ", "")
    )
    return bool(EMAIL_PATTERN.match(email))
```

Aqui fazemos o seguinte:

- Primeiro, transformamos as palavras faladas "arroba" e "ponto" (ou "at" e "dot", em inglês) nos símbolos `@` e `.`.
- Depois, removemos os espaços.
- Por fim, verificamos o resultado contra um padrão que descreve o formato de um e-mail. O padrão exige: algumas letras ou números, seguidos de `@`, seguidos de um nome de domínio, um ponto e uma terminação de pelo menos duas letras.

Vamos ver o passo a passo para "john ponto smith arroba gmail ponto com":

**Passo 1:** Texto até agora: "john ponto smith". Após a conversão: "john.smith". Não há `@`. Incompleto.

**Passo 2:** Texto até agora: "john ponto smith arroba gmail". Após a conversão: "john.smith@gmail". Não há terminação como ".com". Incompleto.

**Passo 3:** Texto até agora: "john ponto smith arroba gmail ponto com". Após a conversão: "[john.smith@gmail.com](mailto:john.smith@gmail.com)". Corresponde ao padrão. Completo.

Agora combinamos essa verificação com a Abordagem 3. A regra final passa a ser:

- Se o valor parecer incompleto, esperar mais tempo, até mesmo além do limite normal para esse tipo de resposta.
- Se o valor parecer completo, responder após um silêncio curto.

Podemos escrever a lógica combinada como abaixo:

```python
def is_turn_finished(silence_duration, expected_answer, text):
    if expected_answer == "phone_number":
        if phone_looks_complete(text):
            return silence_duration > 0.5
        return silence_duration > 3.0
    if expected_answer == "email":
        if email_looks_complete(text):
            return silence_duration > 0.7
        return silence_duration > 4.0
    return silence_duration > 0.6
```

Aqui podemos notar que o agente agora é ao mesmo tempo mais rápido e mais paciente. Ele é mais rápido quando o valor está completo e mais paciente quando o valor claramente ainda não terminou. Agora, se a pessoa disse 6 dígitos e faz uma pausa de 2 segundos para olhar no cartão, o agente não interrompe, porque espera até 3 segundos para um número incompleto.

**Observação:** Ainda mantemos um tempo máximo de espera, que é de 3 segundos para um telefone incompleto no nosso código. O agente não pode esperar para sempre. Se a pessoa ficar em silêncio por tanto tempo tendo dito apenas 6 dígitos, o agente responde e pede o restante do número.

O problema dessa abordagem é que regras são rígidas. Números de telefone têm comprimentos diferentes em diferentes países. As pessoas acrescentam ramais. As pessoas dizem "duplo cinco" em vez de "cinco cinco". As pessoas se corrigem, como em "cinco cinco... não, espera, cinco seis". Escrever uma regra para cada caso possível é difícil. Vamos ver como a próxima abordagem resolve isso.

## Abordagem 5: Um modelo de detecção de turno que lê as palavras

**Um modelo de detecção de turno é um pequeno modelo de IA que lê a conversa até o momento e prevê qual é a probabilidade de a pessoa ter finalizado o seu turno.**

Em vez de escrever regras manualmente, treinamos o modelo com muitas conversas reais. Ele aprende padrões como:

- "Meu número é cinco cinco cinco" geralmente significa que a pessoa não terminou.
- "Meu e-mail é john arroba" geralmente significa que a pessoa não terminou.
- "Meu número é cinco cinco cinco, um dois três, quatro cinco seis sete" geralmente significa que a pessoa terminou.

O modelo lê a conversa, incluindo a pergunta que o agente fez, e devolve um número entre 0 e 1. Um número próximo de 1 significa "a pessoa terminou". Um número próximo de 0 significa "a pessoa ainda está falando".

Alguns modelos de detecção de turno leem apenas o texto vindo do Speech-to-Text. Outros também escutam o áudio, porque a voz carrega pistas extras. Por exemplo, quando pausamos no meio de um número, nossa voz frequentemente permanece plana ou sobe, como se indicasse "vem mais por aí". Quando terminamos, nossa voz geralmente cai. Essa subida e descida da voz é chamada de **entonação**.

Temos um artigo detalhado sobre [como a detecção de turno baseada em silêncio e a baseada em modelo diferem](/blog/deteccao-de-turno-silencio-vs-modelo) que explica isso em profundidade.

Podemos usar o modelo como abaixo:

```python
def is_turn_finished(silence_duration, conversation):
    done_probability = turn_model.predict(conversation)

    if done_probability > 0.8:
        return silence_duration > 0.3
    if done_probability > 0.4:
        return silence_duration > 1.0
    return silence_duration > 3.0
```

Aqui temos:

- `turn_model`: o modelo treinado de detecção de turno.
- `turn_model.predict(conversation)`: o modelo lê a conversa e retorna a probabilidade de a pessoa ter terminado.
- Se o modelo estiver muito certo de que a pessoa terminou, o agente responde após um silêncio muito curto.
- Se o modelo não tiver certeza, o agente espera um tempo intermediário.
- Se o modelo tiver certeza de que a pessoa ainda está falando, o agente espera um tempo longo.

A melhor parte é que o modelo consegue lidar com casos bagunçados que regras deixam passar, como "duplo cinco", ramais e autocorreções, desde que tenha visto exemplos suficientes desse tipo durante o treinamento.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Como todos os sinais trabalham juntos

Em um agente de voz real, essas abordagens costumam ser empilhadas juntas. O fluxo segue o diagrama abaixo:

```text
Pessoa faz uma pausa enquanto fala
      ↓
VAD detecta silêncio e inicia um temporizador
      ↓
Verifica o que o agente perguntou por último
(número de telefone, e-mail ou resposta normal)
      ↓
Verifica se o valor parece completo
(contagem de dígitos, padrão de e-mail)
      ↓
Modelo de detecção de turno gera uma pontuação
      ↓
Decide quanto tempo esperar
      ↓
Silêncio maior que o tempo de espera?
      ↓
Sim: agente responde
Não: agente continua ouvindo
```

Aqui, cada sinal cobre uma fraqueza dos outros:

- O VAD sabe quando há silêncio, mas não sabe o porquê.
- A pergunta feita pelo agente informa que tipo de resposta está vindo.
- A verificação de completude informa se o valor já tem todas as suas partes.
- O modelo de detecção de turno consegue lidar com os casos irregulares que as regras não cobrem.

Para aprender como projetar um Agente de Voz em IA em Tempo Real, incluindo SLMs e destilação de modelos (Model Distillation) para modelos de detecção de turno pequenos e rápidos, podemos conferir o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que o agente faz quando ainda tem dúvidas

Mesmo com todos esses sinais, o agente ainda vai errar às vezes. Por isso, bons agentes de voz adicionam uma etapa de segurança depois que a pessoa termina: eles **repetem o valor em voz alta para confirmação** (*read-back*).

Por exemplo:

"Obrigado. Anotei seu número como cinco cinco cinco, um dois três, quatro cinco seis sete. Está correto?"

Isso dá à pessoa a oportunidade de corrigir qualquer erro. Para e-mails, o agente também pode soletrar a parte mais difícil letra por letra, porque letras como "m" e "n", ou "b" e "d", [soam muito parecidas em uma linha telefônica](https://outcomeschool.com/blog/sample-rates-for-voice-agents).

Outro recurso muito útil é permitir que a pessoa interrompa. Se o agente começar a responder cedo demais e a pessoa continuar falando, o agente deve parar de falar imediatamente e voltar a ouvir. Isso é chamado de [**barge-in**](/blog/o-que-e-barge-in-agentes-de-voz). Com o barge-in, mesmo uma resposta precoce não estraga a ligação, porque a pessoa consegue continuar.

## Onde funciona bem e onde falha

**Onde funciona bem:**

- Números de telefone com comprimento conhecido e fixo, porque contar dígitos é simples e confiável.
- E-mails com terminações comuns como ".com" ou ".org", porque o padrão mostra claramente quando o e-mail está completo.
- Ligações em que o agente faz uma pergunta clara por vez, pois assim o agente sabe exatamente que tipo de resposta esperar.

**Onde falha:**

- Quando a pessoa acrescenta algo depois de um valor que já parece completo, como "cinco cinco cinco, um dois três, quatro cinco seis sete, ramal dois". O valor parece completo logo após o "sete", fazendo o agente responder cedo demais.
- Quando a pessoa informa um número com comprimento inesperado, como um número internacional com código de país.
- Quando o Speech-to-Text comete um erro, como transcrever "for" em vez de "four" (em inglês) ou confundir um dígito com outra palavra, deixando a contagem de dígitos incorreta.
- Quando uma terminação de e-mail parece completa mas não está, como "john arroba empresa ponto co" quando a pessoa estava prestes a adicionar "ponto uk" (ou "ponto com" antes de "ponto br").
- Quando há muito ruído de fundo, porque o VAD pode confundir o ruído com fala, impedindo que o temporizador de silêncio comece no momento certo.

A etapa de confirmação em voz alta e o barge-in capturam os casos em que o endpointing erra.

Agora já entendemos como um agente de voz sabe que um número de telefone ou um e-mail ainda não foi finalizado.

## Perguntas Frequentes

### O que é endpointing sensível ao contexto em um agente de voz?

Endpointing sensível ao contexto (*context-aware endpointing*) significa que o limite de silêncio muda de acordo com o tipo de resposta que o agente está esperando. Se o agente acabou de pedir um número de telefone ou um e-mail, ele espera mais tempo antes de responder. Para uma resposta normal como "Sim", ele continua respondendo rapidamente.

### O que são transcrições parciais em um agente de voz?

Transcrições parciais (*partial transcripts*) são os trechos iniciais de texto que o Speech-to-Text fornece enquanto a pessoa ainda está falando. A cada pausa, o agente de voz pode examinar o texto ouvido até o momento e verificar se ele já parece um número de telefone ou e-mail completo.

### Um agente de voz pode usar o tom de voz para perceber que um número não terminou?

Sim. Alguns modelos de detecção de turno escutam o áudio além de ler o texto. Quando fazemos uma pausa no meio de um número, nossa voz frequentemente fica plana ou sobe, como se mais informação estivesse por vir. Quando terminamos, nossa voz geralmente cai. Essa subida e descida da voz é chamada de entonação.

### Um agente de voz deve esperar para sempre por um número de telefone incompleto?

Não. O agente ainda mantém um tempo máximo de espera, mesmo quando o valor parece incompleto. Se a pessoa ficar em silêncio por esse tempo todo tendo dito apenas parte do número, o agente responde e solicita o restante do número.

### Por que o barge-in é útil quando um agente de voz coleta um número de telefone?

Porque o agente às vezes começará a responder cedo demais. Com o barge-in, se a pessoa continuar falando, o agente para de falar imediatamente e segue ouvindo. Assim, uma resposta antecipada não estraga a ligação, pois a pessoa pode continuar ditando o restante do número.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/unfinished-input-in-voice-agents).
