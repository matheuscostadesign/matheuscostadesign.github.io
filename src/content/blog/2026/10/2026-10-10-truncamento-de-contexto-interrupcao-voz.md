---
title: "Truncamento de Memória em Agentes de Voz: sincronizando o contexto apenas com o que foi ouvido"
description: "Um agente de voz trunca sua memória medindo o áudio reproduzido antes da interrupção e cortando a resposta salva para refletir apenas o que o usuário ouviu."
slug: truncamento-de-contexto-interrupcao-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/truncating-context-on-interruption.webp
imageCaption: "Ilustração do truncamento de contexto em agentes de voz sincronizando a memória da IA com o áudio efetivamente ouvido pelo usuário."
comments: true
---

Um agente de voz trunca sua memória descobrindo quanto da sua resposta foi realmente reproduzido no alto-falante antes de o usuário interromper e, em seguida, cortando a resposta salva para manter apenas essas palavras, de modo que sua memória corresponda ao que o usuário realmente ouviu.

Neste artigo, vamos aprender como um agente de voz trunca sua memória para conter apenas o que o usuário realmente ouviu. Também veremos o que é a memória de um agente de voz, por que o agente prepara sua resposta mais rápido do que consegue falá-la, o que dá errado quando a memória não é cortada, como o agente mede o que foi reproduzido e transforma esse tempo em palavras, como uma API speech-to-speech faz a mesma coisa e quais casos extremos o agente precisa tratar.

Abordaremos os seguintes tópicos:

- O que é a memória de um agente de voz?
- O problema: o agente lembra mais do que o usuário ouviu
- Por que a resposta fica pronta antes de ser falada
- O que dá errado se não truncarmos a memória
- Como o agente sabe o que o usuário realmente ouviu
- Transformando o tempo reproduzido em palavras
- Truncando a memória passo a passo
- Um passo a passo completo
- Como uma API speech-to-speech faz isso
- Casos extremos

## O que é a memória de um agente de voz?

Um **agente de voz** é um sistema que conversa conosco usando voz. Nós falamos, ele ouve, pensa e responde falando.

Muitos agentes de voz funcionam como um pipeline composto por três partes:

- **Speech-to-Text (STT):** transforma a voz do usuário em texto.
- **LLM (Large Language Model):** lê o texto e escreve uma resposta.
- **Text-to-Speech (TTS):** transforma o texto da resposta em voz.

Temos um artigo detalhado sobre [como projetar um agente de voz em IA em tempo real](/blog/system-design-agente-de-voz-tempo-real) que explica esse pipeline de ponta a ponta.

Porém, o LLM não se lembra de nada por conta própria. Toda vez que ele escreve uma resposta, precisamos enviar a conversa completa até aquele momento. Essa conversa salva é a **memória** do agente de voz. Muitas pessoas também a chamam de [**histórico da conversa**](/blog/memoria-em-agentes-de-ia) ou **contexto**.

A memória é uma lista de turnos, como abaixo:

```text
Usuário: Oi, quero reservar uma mesa para hoje à noite.
Agente:  Claro. Para quantas pessoas?
Usuário: Quatro pessoas.
```

Cada vez que o usuário fala, o agente adiciona as palavras do usuário a essa lista. Cada vez que o agente responde, ele adiciona sua própria resposta a essa lista. Então, para a próxima resposta, o LLM lê a lista inteira.

Portanto, a memória é o registro do agente sobre o que foi dito até agora. E o LLM escreve a próxima resposta com base nesse registro. Se o registro estiver errado, a próxima resposta também sairá errada.

## O problema: o agente lembra mais do que o usuário ouviu

A melhor maneira de aprender isso é por meio de um exemplo.

Digamos que o agente responda a "Quatro pessoas." com uma resposta longa:

"Temos três mesas livres hoje à noite. Uma às 19h, uma às 20h e uma às 21h. Qual delas você prefere?"

O agente começa a falar. O usuário ouve "Temos três mesas livres hoje à noite. Uma às 19h," e então interrompe dizendo:

"19h está perfeito."

Isso se chama [**barge-in**](/blog/o-que-e-barge-in-agentes-de-voz). O usuário interrompe e o agente [para de falar imediatamente](/blog/parar-fala-instantaneamente-agentes-voz).

O LLM já havia escrito a resposta completa. E um agente simples salva a resposta completa em sua memória. Assim, a memória agora fica da seguinte forma:

```text
Agente:  Temos três mesas livres hoje à noite. Uma às 19h, uma às 20h
         e uma às 21h. Qual delas você prefere?
Usuário: 19h está perfeito.
```

O usuário nunca ouviu "uma às 20h e uma às 21h. Qual delas você prefere?" Mas o agente acredita que o usuário ouviu tudo isso.

Agora, a memória do agente e a experiência do usuário não correspondem. Essa incompatibilidade é o problema que precisamos resolver.

## Por que a resposta fica pronta antes de ser falada

Antes de ir direto para a solução, precisamos entender por que o agente tem mais palavras do que efetivamente falou.

O motivo é a velocidade. O LLM escreve texto muito mais rápido do que um ser humano fala. Uma resposta completa de 30 palavras pode ser escrita em um ou dois segundos. Mas falar essas 30 palavras em voz alta leva cerca de 12 segundos.

O TTS também é rápido. Muitas vezes ele gera o áudio mais rápido do que o áudio é reproduzido. Assim, o áudio é enviado adiantado e fica aguardando em uma fila, chamada de [**buffer**](https://outcomeschool.com/blog/tts-audio-buffering), no dispositivo do usuário ou na conexão telefônica. O alto-falante reproduz esse buffer em velocidade humana normal.

Vamos visualizar isso em um diagrama:

```text
+-----------------------------------+
|  LLM escreve a resposta completa  |
|  em cerca de 1 segundo            |
+-----------------------------------+
                  ↓
+-----------------------------------+
|  TTS cria todo o áudio            |
|  em cerca de 2 segundos           |
+-----------------------------------+
                  ↓
+-----------------------------------+
|  O áudio aguarda no buffer        |
+-----------------------------------+
                  ↓
+-----------------------------------+
|  O alto-falante reproduz o áudio  |
|  em cerca de 12 segundos          |
+-----------------------------------+
```

Aqui podemos ver que o texto e o áudio ficam prontos muito antes de o alto-falante terminar a reprodução. Em sistemas reais, essas etapas se sobrepõem, porque o texto e o áudio são [transmitidos por streaming pedaço por pedaço](/blog/streaming-tts-sintese-de-voz). Mesmo assim, gerar continua sendo muito mais rápido do que reproduzir. Portanto, no momento do barge-in, sempre existe uma diferença entre o que foi **gerado** e o que foi **reproduzido**.

Apenas a parte reproduzida chegou ao usuário.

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## O que dá errado se não truncarmos a memória

Se o agente mantiver a resposta completa na memória, a próxima resposta falhará de várias maneiras.

**Problema 1: O agente presume que o usuário sabe de algo.** No nosso exemplo, o agente acha que já ofereceu 20h e 21h. Mais tarde, se o usuário mudar de planos e perguntar: "Vocês têm algo mais tarde?", o agente responde: "Como eu disse, temos às 20h e às 21h." Mas o usuário nunca ouviu isso. O agente parece confuso.

**Problema 2: O agente interpreta mal a resposta do usuário.** Suponha que o agente estivesse dizendo: "Seu total é de 500 rúpias. Posso confirmar o pedido?" O usuário interrompe logo após "Seu total é de 500 rúpias" e diz "Sim." O usuário quis dizer apenas "Sim, entendi o valor total." Mas a memória do agente contém a pergunta "Posso confirmar o pedido?" Então o agente trata "Sim" como uma confirmação e finaliza o pedido. Esse é um erro caro.

**Problema 3: O agente omite informações.** Suponha que o agente planejasse dizer: "Por favor, traga um documento de identidade com você." O usuário interrompeu antes dessa frase. O agente acha que já disse isso, então não repete. O usuário nunca recebe essa informação.

Portanto, a memória deve guardar apenas o que o usuário realmente ouviu. É aqui que entra o **truncamento**.

## Como o agente sabe o que o usuário realmente ouviu

**Truncamento significa cortar a última resposta do agente na memória para que ela termine exatamente no ponto em que o usuário parou de ouvi-la.**

Para fazer isso, o agente precisa responder a uma pergunta: quanto do áudio foi reproduzido antes do barge-in?

A resposta vem do lado da reprodução. A parte do sistema que toca o áudio acompanha o tempo. Quando a resposta começa a tocar, ela registra o horário de início. Quando o usuário faz o barge-in, o agente para o áudio e registra o horário de parada.

A diferença entre os dois fornece a **duração reproduzida** (`played duration`):

**duração reproduzida = horário de parada - horário de início**

Por exemplo, se a resposta começou a tocar aos 12,0 segundos da chamada e parou aos 15,2 segundos, então a duração reproduzida é de 3,2 segundos, o que equivale a 3200 milissegundos.

**Nota:** A duração reproduzida precisa ser medida no ponto de reprodução, e não no momento em que o áudio foi enviado. O áudio que foi enviado, mas ainda estava aguardando no buffer, nunca foi ouvido.

Agora sabemos quantos milissegundos o usuário ouviu. Mas a memória está em texto, não em milissegundos. Portanto, a próxima pergunta é: quais palavras foram faladas nesses 3200 milissegundos?

## Transformando o tempo reproduzido em palavras

É aqui que entram os **timestamps de palavras** (`word timestamps`).

Muitos sistemas de TTS conseguem retornar um timestamp para cada palavra que falam. Um timestamp nos diz em que instante uma palavra começa no áudio. Alguns sistemas de TTS fornecem timestamps por caractere em vez de por palavra, e podemos construir os timestamps de palavras a partir deles.

Para a nossa resposta, o TTS retorna timestamps como os da tabela abaixo. Aqui, apenas as primeiras 14 palavras são exibidas para facilitar o entendimento.

| Palavra | Início (ms) |
| --- | --- |
| We | 0 |
| have | 200 |
| three | 400 |
| tables | 700 |
| free | 1100 |
| tonight. | 1400 |
| One | 2100 |
| at | 2400 |
| 7 | 2600 |
| PM, | 2900 |
| one | 3400 |
| at | 3600 |
| 8 | 3800 |
| PM, | 4100 |

Agora, a duração reproduzida é de 3200 milissegundos. Portanto, mantemos todas as palavras que começaram antes de 3200 milissegundos. As palavras "We have three tables free tonight. One at 7 PM," começaram antes de 3200 milissegundos. A palavra "one" começa em 3400 milissegundos, que é depois da parada. Logo, o usuário não a ouviu.

Isso nos dá a resposta truncada:

"We have three tables free tonight. One at 7 PM," (em português: "Temos três mesas livres hoje à noite. Uma às 19h,")

Quando um sistema de TTS não fornece timestamps, o agente pode fazer uma estimativa. Ele presume que a voz fala em uma velocidade constante. Por exemplo, se o áudio completo tiver 10 segundos de duração e 3 segundos tiverem sido reproduzidos, o agente mantém aproximadamente os primeiros 30% dos caracteres da resposta. Essa estimativa é menos precisa, mas ainda é muito melhor do que manter a resposta inteira.

## Truncando a memória passo a passo

Agora que aprendemos como transformar o tempo reproduzido em palavras, vamos juntar todas as peças. O agente segue estas etapas quando o usuário faz o barge-in.

**Passo 1:** O agente para o áudio imediatamente e limpa o buffer, para que nenhuma outra palavra seja reproduzida. Ele também interrompe o LLM e o TTS para que parem de gerar o restante da resposta.

**Passo 2:** O lado da reprodução informa a duração reproduzida, por exemplo, 3200 milissegundos.

**Passo 3:** O agente consulta os timestamps das palavras e mantém apenas as palavras que começaram antes da duração reproduzida.

**Passo 4:** O agente substitui sua última resposta na memória pela resposta truncada.

**Passo 5:** O agente adiciona as novas palavras do usuário à memória, e o LLM escreve a próxima resposta a partir dessa memória corrigida.

Vamos ver o código do truncamento abaixo:

```python
def truncate_reply(words, played_ms):
    heard = []
    for word, start_ms in words:
        if start_ms < played_ms:
            heard.append(word)
        else:
            break
    return " ".join(heard)

def on_barge_in(memory, words, played_ms):
    heard_text = truncate_reply(words, played_ms)
    memory[-1] = {"role": "assistant", "content": heard_text}
    return memory
```

Aqui, `memory` é uma lista de mensagens, em que cada mensagem possui `role` e `content`, e `words` é uma lista de tuplas `(word, start_ms)` retornadas pelo TTS. Temos duas funções:

- `truncate_reply` percorre as palavras em ordem. Ela mantém uma palavra apenas se essa palavra tiver começado antes da duração reproduzida. Assim que encontra uma palavra que começou após a parada, ela interrompe o laço, porque todas as palavras seguintes também começaram depois da parada.
- `on_barge_in` chama `truncate_reply` para obter o texto ouvido e, em seguida, substitui a última resposta do agente na memória apenas por esse texto ouvido.

Se chamarmos `truncate_reply` com os timestamps da nossa tabela e `played_ms` igual a 3200, ela retornará o seguinte:

```text
We have three tables free tonight. One at 7 PM,
```

É assim que o agente faz sua memória corresponder ao que o usuário realmente ouviu.

Alguns agentes também adicionam um marcador ao final da resposta truncada, como `"[interrompido pelo usuário]"`. Isso informa ao LLM que sua última resposta não chegou ao fim. Assim, o LLM sabe que não deve presumir que o restante foi dito.

Alguns agentes resolvem o mesmo problema pelo caminho inverso. Eles não salvam a resposta completa primeiro para cortá-la depois. Em vez disso, adicionam palavras à memória somente à medida que essas palavras são reproduzidas. No momento do barge-in, a memória já contém apenas as palavras reproduzidas.

Para dominar Memória em Agentes, Engenharia de Contexto e como projetar um Agente de Voz em IA em Tempo Real, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um passo a passo completo

Primeiro, o usuário diz: "Quatro pessoas." O STT transforma isso em texto e o agente adiciona à memória.

Depois, o LLM escreve a resposta completa: "Temos três mesas livres hoje à noite. Uma às 19h, uma às 20h e uma às 21h. Qual delas você prefere?" O TTS transforma isso em áudio junto com os timestamps das palavras.

Em seguida, o alto-falante começa a reproduzir o áudio. Aos 3200 milissegundos, o usuário diz: "19h está perfeito."

O agente detecta o barge-in. Ele para o áudio e limpa o buffer. O lado da reprodução informa que 3200 milissegundos de áudio foram reproduzidos.

O agente consulta os timestamps das palavras e mantém apenas "Temos três mesas livres hoje à noite. Uma às 19h," na memória.

Por fim, o agente adiciona "19h está perfeito." à memória. A memória agora fica assim:

```text
Usuário: Quatro pessoas.
Agente:  Temos três mesas livres hoje à noite. Uma às 19h,
Usuário: 19h está perfeito.
```

O LLM lê isso e responde: "Ótimo. Vou reservar uma mesa para quatro pessoas hoje à noite às 19h."

Funciona perfeitamente. O agente não acredita que já ofereceu 20h e 21h, portanto pode oferecê-los mais tarde como informações novas.

## Como uma API speech-to-speech faz isso

Agora é hora de entender os [modelos speech-to-speech](/blog/arquitetura-cascata-vs-speech-to-speech).

Um **modelo speech-to-speech** recebe o áudio do usuário diretamente como entrada e devolve o áudio do agente diretamente como saída, sem etapas separadas de STT e TTS. O mesmo problema também existe aqui. O modelo cria áudio mais rápido do que ele é reproduzido; portanto, no momento do barge-in, o modelo gerou mais do que o usuário ouviu.

Por exemplo, a OpenAI Realtime API fornece o evento `conversation.item.truncate` para isso. O agente envia três informações:

- `item_id`: qual resposta deve ser cortada.
- `content_index`: qual parte de áudio dessa resposta deve ser cortada.
- `audio_end_ms`: quantos milissegundos do áudio foram reproduzidos.

A API então corta o áudio dessa resposta após `audio_end_ms`. Conforme a documentação oficial, ela também remove a transcrição de texto no lado do servidor correspondente a essa resposta, para que não fique nenhum texto no contexto que o usuário não tenha ouvido. Se `audio_end_ms` for maior do que o áudio real, a API retorna um erro.

Aqui, podemos notar que, quando nosso código recebe o áudio e o reproduz, a API não sabe sozinha quanto de áudio foi reproduzido. Apenas o lado da reprodução sabe disso. É por isso que o agente precisa medir a duração reproduzida e enviá-la.

A ideia é a mesma. O agente mede o que foi reproduzido e, então, a memória é cortada para corresponder a isso, seja pelo nosso código ou pela API.

**Mantenha-se atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Casos extremos

O agente precisa lidar com alguns casos com cuidado.

**Uma palavra foi cortada ao meio.** Suponha que o usuário faça barge-in enquanto o agente está dizendo "noite". O usuário ouviu apenas "noi". Uma escolha comum é manter uma palavra se ela começou antes da parada, porque o usuário ouviu pelo menos uma parte dela. Alguns agentes mantêm uma palavra somente se ela terminou antes da parada. A primeira escolha preserva mais palavras. A segunda escolha nunca salva uma palavra que o usuário não ouviu completamente.

**A interrupção não era real.** Às vezes o agente pausa por causa de [uma tosse, um ruído de fundo](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz) ou um curto ["uh-huh"](/blog/backchannels-em-agentes-de-voz). Se o agente decidir que não foi uma interrupção real e [continuar a mesma resposta](/blog/recuperacao-falsa-interrupcao-agentes-voz), ele não deve truncar a memória. Ele trunca apenas quando a resposta realmente foi encerrada em definitivo.

**O tempo de reprodução não é exato.** Em uma chamada telefônica, o áudio passa pela rede e pela linha telefônica antes de chegar ao usuário. Assim, o momento em que o agente acredita que o áudio foi reproduzido e o momento em que o usuário o ouviu podem ser um pouco diferentes. O agente deve medir o mais próximo possível do usuário.

**A resposta incluía uma ação de ferramenta.** Às vezes o LLM [recomenda uma ação](/blog/function-calling-em-llms-como-funciona), como reservar a mesa, dentro da mesma resposta. Se o usuário interromper antes de ouvir a confirmação, o agente precisa verificar se essa ação já foi executada. A memória deve manter o resultado da ação, mesmo que o usuário não tenha ouvido a frase sobre ela. Assim, na próxima resposta, o agente pode informar o usuário sobre o que já foi feito.

Agora ficou claro como um agente de voz trunca sua memória para conter apenas o que o usuário realmente ouviu, por que ele precisa fazer isso e como transforma o tempo reproduzido em palavras.

## Perguntas Frequentes

### Um agente de voz consegue truncar sua memória sem timestamps de palavras?

Sim. Quando o sistema de TTS não fornece timestamps de palavras, o agente pode fazer uma estimativa. Ele presume que a voz fala em uma velocidade constante e mantém a mesma proporção de caracteres equivalente à proporção de áudio que foi reproduzida. Por exemplo, se 3 de 10 segundos foram reproduzidos, ele mantém aproximadamente os primeiros 30% da resposta. Isso é menos preciso, mas muito melhor do que manter a resposta inteira.

### O agente deve manter uma palavra que foi cortada ao meio?

Depende da escolha que o agente faz. Uma escolha comum é manter a palavra se ela começou antes da parada, pois o usuário ouviu pelo menos parte dela. Alguns agentes mantêm a palavra somente se ela terminou antes da parada. A primeira opção preserva mais palavras, e a segunda nunca salva uma palavra que o usuário não ouviu por completo.

### Por que a duração reproduzida deve ser medida na reprodução e não quando o áudio foi enviado?

Porque o áudio que foi enviado, mas ainda estava esperando no buffer, nunca foi ouvido. O TTS gera áudio mais rápido do que o alto-falante consegue reproduzir, então uma grande quantidade de áudio pode ser enviada adiantada e ficar esperando no buffer. Apenas a parte que foi efetivamente reproduzida chegou ao usuário, portanto o agente deve medir no ponto de reprodução, o mais próximo possível do usuário.

### O agente deve truncar sua memória quando o usuário apenas tosse ou diz "uh-huh"?

Não. Se o agente decidir que uma tosse, um ruído de fundo ou um curto "uh-huh" não foi uma interrupção real e continuar a mesma resposta, ele não deve truncar a memória. Ele trunca apenas quando a resposta realmente parou em definitivo.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/truncating-context-on-interruption).
