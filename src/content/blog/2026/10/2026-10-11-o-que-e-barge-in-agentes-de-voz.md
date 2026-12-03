---
title: "Barge-in em Agentes de Voz: o que é e como permitir interrupções naturais"
description: "Barge-in em agentes de voz é a capacidade de o usuário interromper a IA enquanto ela fala e de o agente parar na hora para ouvir com naturalidade."
slug: o-que-e-barge-in-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/what-is-barge-in-in-a-voice-ai-agent.webp
imageCaption: "Fluxo de barge-in em agentes de voz de IA com detecção de interrupção natural e cancelamento rápido de resposta."
comments: true
---

Barge-in em um agente de voz em IA é a capacidade de o usuário interromper o agente enquanto ele está falando e a capacidade de o agente parar de falar imediatamente para ouvir.

Neste artigo, vamos aprender o que é barge-in em um agente de voz em IA. Também veremos de onde vem esse termo, por que é difícil para uma máquina ouvir o usuário enquanto ela mesma está falando, como o agente diferencia uma interrupção real de ruídos e de um simples "uh-huh", o que o agente precisa fazer no instante em que o usuário o interrompe, como ele lembra o que o usuário realmente ouviu e por que tudo isso precisa acontecer muito rápido.

Vamos abordar os seguintes tópicos:

- O que é barge-in?
- De onde vem a expressão barge-in
- Como um agente de voz em IA fala e ouve
- Problema 1: o agente ouve a si mesmo
- Problema 2: nem todo som é uma interrupção
- Como o agente detecta o barge-in
- O que o agente faz após o barge-in
- Lembrando o que o usuário realmente ouviu
- Por que o barge-in precisa ser rápido
- Um passo a passo completo

## O que é barge-in?

**Barge-in é quando o usuário começa a falar enquanto o agente de voz em IA ainda está falando, e o agente interrompe a própria fala para poder ouvir o usuário.**

Um **agente de voz em IA** é um sistema que conversa conosco por voz. Nós falamos, ele ouve, pensa e responde falando. Bots telefônicos de atendimento ao cliente e assistentes de voz são exemplos de agentes de voz em IA.

A melhor maneira de entender isso é com um exemplo.

Digamos que ligamos para a central de atendimento de um aplicativo de entrega de comida e o agente começa a falar:

```text
Agente:  Obrigado por ligar. Posso ajudar com novos pedidos,
         rastreamento de pedidos, reembolsos, alteração de endereço e...
Usuário: Reembolso.
Agente:  Claro. Vamos iniciar o seu reembolso. Qual é o número do seu pedido?
```

Aqui, o usuário já sabia o que queria e disse "Reembolso" no meio da lista. O agente parou, ouviu e seguiu direto para o reembolso.

Isso é barge-in.

Nós, humanos, fazemos isso o tempo todo. Quando um amigo está nos dando instruções de como chegar a um lugar e já conhecemos o endereço, dizemos "Sim, eu sei onde fica", e o amigo para de explicar. Um bom agente de voz em IA precisa se comportar da mesma forma.

O barge-in faz parte de uma tarefa maior chamada alternância de turnos (*turn-taking*). Temos um artigo detalhado sobre [turn-taking em agentes de voz em IA](/blog/turn-taking-em-agentes-de-voz) que explica como o agente decide de quem é a vez de falar.

## De onde vem a expressão barge-in

Em inglês, *to barge in* significa entrar de repente e interromper. O usuário "invade" (*barges in*) o turno de fala do agente.

O termo vem dos antigos sistemas telefônicos. Você certamente já enfrentou aqueles menus telefônicos que dizem: "Digite 1 para financeiro, digite 2 para suporte". Esses sistemas são chamados de **IVR** (ou URA, no Brasil). IVR significa *Interactive Voice Response* (Resposta Interativa de Voz). Nos primeiros sistemas IVR, precisávamos esperar a gravação inteira do menu terminar antes de apertar uma tecla. Mais tarde, os sistemas IVR passaram a permitir que quem ligava pudesse [apertar uma tecla](/blog/dtmf-teclado-em-agentes-de-voz) ou falar no meio da mensagem, fazendo o sistema parar a reprodução imediatamente. Esse recurso recebeu o nome de barge-in.

Os agentes de voz em IA modernos usam o mesmo termo para a mesma ideia. A diferença é que agora o agente fala frases geradas por um modelo de IA, e não um menu gravado fixo.

## Como um agente de voz em IA fala e ouve

Antes de mergulhar em como o barge-in funciona, precisamos entender [como um agente de voz em IA é construído](/blog/system-design-agente-de-voz-tempo-real).

A maioria dos agentes de voz em IA segue um [pipeline](/blog/arquitetura-cascata-vs-speech-to-speech) como o ilustrado abaixo:

```text
+--------------------+
|  Usuário fala      |
+--------------------+
          ↓
+--------------------+
|  STT               |
|  (voz para texto)  |
+--------------------+
          ↓
+--------------------+
|  LLM               |
|  (gera a resposta) |
+--------------------+
          ↓
+--------------------+
|  TTS               |
|  (texto para voz)  |
+--------------------+
          ↓
+--------------------+
|  Alto-falante      |
|  reproduz resposta |
+--------------------+
```

Aqui, temos:

- **STT (*Speech to Text*):** transforma a voz do usuário em texto.
- **LLM (*Large Language Model*):** lê o texto e escreve a resposta.
- **TTS (*Text to Speech*):** transforma o texto da resposta em voz.

Existe mais uma peça fundamental para o barge-in. Ela se chama **VAD**, sigla para ***Voice Activity Detection*** (Detecção de Atividade de Voz). O VAD escuta o áudio do microfone em pequenos trechos, por exemplo a cada 20 ou 30 milissegundos, e responde apenas uma coisa: "Há um humano falando agora, sim ou não?"

Em um agente simples, o microfone é desligado, ou ignorado, enquanto o agente está falando. O agente fala, depois ouve, depois volta a falar. Isso funciona como um walkie-talkie. [Apenas um lado pode falar de cada vez](/blog/half-duplex-vs-full-duplex-agentes-voz).

Com um agente assim, o barge-in não é possível. Portanto, para oferecer suporte a barge-in, o agente precisa continuar ouvindo mesmo enquanto fala. Isso significa que o microfone, o VAD e o STT continuam rodando durante a fala do agente.

Porém, isso faz surgir os problemas a seguir.

## Problema 1: o agente ouve a si mesmo

Suponha que estamos usando um agente de voz no celular com o viva-voz ligado. O microfone fica a poucos centímetros do alto-falante. Por isso, o microfone capta a própria voz do agente.

Agora, o VAD escuta uma voz humana. É a própria voz do agente, mas o VAD não sabe disso. Ele conclui: "Sim, tem um humano falando". O agente acha que o usuário fez um barge-in e interrompe a si mesmo.

Assim, o agente fica se interrompendo sem parar. Isso é chamado de **autointerrupção** (*self-interruption*).

A solução para esse problema é o **Cancelamento de Eco Acústico** (*Acoustic Echo Cancellation*), geralmente chamado de **AEC**.

O agente sabe exatamente qual áudio está enviando ao alto-falante, porque foi ele mesmo quem gerou esse áudio. Então, o AEC pega esse áudio conhecido, prevê como ele vai soar quando retornar ao microfone e o subtrai do sinal captado pelo microfone.

```text
+---------------------------+
|  Áudio do microfone       |
|  (usuário + eco do agente)|
+---------------------------+
              ↓
+---------------------------+
|  AEC subtrai o próprio    |
|  áudio do agente          |
+---------------------------+
              ↓
+---------------------------+
|  Áudio limpo              |
|  (majoritariamente        |
|   o usuário)              |
+---------------------------+
              ↓
+---------------------------+
|  VAD                      |
+---------------------------+
```

Aqui, podemos ver que a própria voz do agente é removida antes de o áudio chegar ao VAD. Dessa forma, o VAD passa a ouvir basicamente apenas o usuário.

Celulares, navegadores e sistemas operacionais costumam fornecer AEC nativo. Mas ele nunca é perfeito. Um alto-falante muito alto, uma sala grande e vazia ou um aparelho de baixa qualidade podem deixar vazar um pouco de eco. Por isso, um bom agente não confia em um único som curto como sinal de barge-in. Isso nos leva ao próximo problema.

## Problema 2: nem todo som é uma interrupção

Mesmo com áudio limpo, nem todo som que chega ao microfone significa "pare de falar".

Vejamos alguns casos:

- **Backchannels:** enquanto ouvem, as pessoas emitem pequenos sons como "uh-huh", "ok", "certo" ou "hmm". Eles significam "estou ouvindo, pode continuar". Não significam "pare".
- **Ruído de fundo:** uma porta batendo, um cachorro latindo, uma TV ligada na sala ou uma buzina de carro.
- **Tosses e respirações:** o usuário tosse ou limpa a garganta.
- **Outras pessoas:** alguém no mesmo ambiente conversa com o usuário.

Se o agente parar para cada um desses sons, ele vai ficar cortando as próprias frases o tempo inteiro. Quando o agente para por causa de um som que não era uma interrupção real, chamamos isso de **falso barge-in** (*false barge-in*).

Temos um artigo detalhado sobre [como um agente de voz diferencia uma interrupção real de uma tosse ou ruído de fundo](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz) que explica cada verificação passo a passo.

Assim, o agente tem dois erros opostos para evitar:

| Erro | O que acontece | Como o usuário percebe |
| --- | --- | --- |
| Falso barge-in | O agente para por causa de ruído, tosse ou "uh-huh" | O agente fica se cortando o tempo todo |
| Barge-in perdido | O agente continua falando quando o usuário quer falar | O agente não escuta |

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

## Como o agente detecta o barge-in

Vamos analisar as abordagens uma a uma, da mais simples até a mais completa.

### Abordagem 1: parar com qualquer voz

O agente para no exato instante em que o VAD diz "há um humano falando", mesmo que o som dure apenas uma fração de segundo.

**Vantagem:** é muito rápido. O usuário é ouvido imediatamente.

**Desvantagem:** para por causa de tosses, "uh-huh" e vazamentos de eco. O falso barge-in se torna muito frequente.

O problema dessa abordagem é que ela reage a qualquer som mínimo. Vamos ver como a próxima abordagem resolve essa questão.

### Abordagem 2: esperar fala suficiente

O agente só para quando o usuário estiver falando por um tempo mínimo, por exemplo meio segundo, ou quando tiver dito uma quantidade mínima de palavras, como duas ou três palavras. A contagem de palavras vem do STT, que continua transcrevendo a fala do usuário em texto mesmo enquanto o agente fala.

Assim, uma tosse curta ou um rápido "hmm" não ultrapassa o limite. Já uma frase real como "Espera, quero mudar meu endereço" ultrapassa rapidamente.

**Vantagem:** muito menos falsos barge-ins.

**Desvantagem:** adiciona um pequeno atraso antes de o agente parar. Além disso, um backchannel longo como "tá bom, tá bom, entendi" ainda pode ultrapassar o limite.

O problema dessa abordagem é que ela mede apenas o quanto o usuário falou, e não o que o usuário quis dizer. Vamos ver como a próxima abordagem resolve isso.

### Abordagem 3: entender o significado

O agente analisa as palavras que o usuário disse e decide se elas representam uma interrupção ou um [backchannel](/blog/backchannels-em-agentes-de-voz).

- "uh-huh", "ok", "certo", "sim, pode continuar" -> backchannel, continuar falando
- "espera", "para", "não, está errado", "na verdade quero um reembolso" -> interrupção, parar e ouvir

Isso pode ser feito com uma lista simples de palavras de backchannel ou com um modelo pequeno treinado para classificar a fala do usuário como "interromper" ou "continuar". Alguns sistemas mais recentes usam um modelo que analisa o áudio e as palavras juntos.

**Vantagem:** lida corretamente com backchannels.

**Desvantagem:** precisa das palavras primeiro, então é um pouco mais lento do que o VAD sozinho.

Na prática, os agentes combinam essas abordagens. O VAD fornece um primeiro sinal rápido, e o agente se prepara para parar. Em seguida, a verificação de fala mínima e a verificação de significado confirmam se é um barge-in real. A verificação de significado também deixa passar uma única palavra como "para", mesmo que ela seja mais curta do que o tempo mínimo.

## O que o agente faz após o barge-in

Agora, vamos supor que o agente confirmou que o usuário fez um barge-in. O agente precisa parar tudo o que está produzindo a resposta antiga.

O problema é que a resposta antiga não está em um só lugar. Ela está espalhada por todo o pipeline:

- O LLM ainda pode estar gerando o restante da resposta.
- O TTS ainda pode estar convertendo texto em áudio.
- Áudio já gerado pode estar aguardando em um [**buffer**](https://outcomeschool.com/blog/tts-audio-buffering), que é uma pequena área de espera para áudios prontos para tocar.
- O alto-falante pode estar no meio da reprodução de um trecho de áudio.

Se o agente cancelar apenas o LLM, o áudio que já está no buffer continuará tocando. O usuário ouvirá o agente continuar falando depois de ter dito "para". Portanto, o agente precisa interromper todas essas etapas, começando pelo alto-falante, depois o buffer, depois o TTS e, por fim, o LLM. Depois disso, ele ouve a frase completa do usuário e inicia uma nova resposta.

Temos um artigo detalhado sobre [como o sentence chunking envia a saída do LLM para o TTS mais rápido](/blog/sentence-chunking-para-tts), explicando passo a passo como o texto da resposta vai do LLM para o TTS.

Podemos representar essa lógica da seguinte forma:

```python
def on_user_started_speaking(agent):
    if not agent.is_speaking:
        return

    if not is_real_interruption(agent.user_audio, agent.user_text):
        return

    agent.speaker.stop()
    agent.audio_buffer.clear()
    agent.tts.cancel()
    agent.llm.cancel()
    agent.mark_heard_part()
    agent.is_speaking = False
    agent.start_listening()
```

Aqui, temos:

- `agent.is_speaking` indica se o agente está falando neste momento. Se não estiver, trata-se de um turno normal do usuário e não há nada a interromper.
- `is_real_interruption` é a verificação da seção anterior. Ela retorna `False` para ruído, tosse ou backchannels como "uh-huh", fazendo o agente continuar falando.
- Paramos o alto-falante primeiro (`agent.speaker.stop()`), limpamos o buffer de áudio (`agent.audio_buffer.clear()`), cancelamos a geração de novo áudio no TTS (`agent.tts.cancel()`) e cancelamos a geração de texto no LLM (`agent.llm.cancel()`), para que o usuário pare de ouvir o agente o mais rápido possível.
- `agent.mark_heard_part()` salva quanto da resposta o usuário realmente ouviu. Veremos isso em detalhes na próxima seção.
- Por fim, `agent.start_listening()` permite que o agente escute a frase completa do usuário.

**Nota:** este código é apenas para fins didáticos. Um agente real executa essas partes simultaneamente em tarefas separadas e utiliza as funções de cancelamento nativas do seu framework.

**Fique por dentro:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Lembrando o que o usuário realmente ouviu

Agora vem a próxima grande pergunta: depois de um barge-in, o que o agente lembra sobre a própria resposta?

Imagine que o LLM escreveu esta resposta completa:

```text
Seu pedido vai chegar às 19h. O entregador é o Ravi.
Você pode acompanhar o pedido no aplicativo. O total é 450 rúpias.
```

O LLM normalmente gera texto muito mais rápido do que o alto-falante consegue reproduzi-lo como áudio. Por isso, o texto completo costuma ficar pronto muito antes de o áudio terminar de tocar. Mas o usuário interrompeu depois de ouvir apenas isto:

```text
Seu pedido vai chegar às 19h. O entregador é...
```

Agora, se o agente salvar a resposta completa no [histórico da conversa](/blog/memoria-em-agentes-de-ia), o LLM vai acreditar que o usuário já sabe o nome do entregador e o valor total. Mais tarde, o usuário pergunta "Quanto deu?" e o agente responde "Como eu disse antes, são 450 rúpias". Mas o usuário nunca ouviu essa parte.

Por isso, o agente precisa [cortar a resposta salva mantendo apenas o trecho que foi realmente reproduzido](/blog/truncamento-de-contexto-interrupcao-voz).

```text
+---------------------------------------+
|  Resposta completa gerada pelo LLM    |
|  (4 frases)                           |
+---------------------------------------+
                    ↓
+---------------------------------------+
|  Trecho reproduzido antes do barge-in |
|  (1,5 frase)                          |
+---------------------------------------+
                    ↓
+---------------------------------------+
|  Salvo no histórico da conversa       |
|  "Seu pedido vai chegar às 19h.       |
|   O entregador é..."                  |
+---------------------------------------+
```

Como o agente sabe qual parte foi reproduzida? A resposta é marcação de tempo (*timing*). O agente sabe exatamente quando o áudio começou a tocar e quando parou. Alguns sistemas de TTS também retornam timestamps por palavra, indicando o momento exato em que cada palavra é falada. Assim, o agente consegue cruzar o instante da parada com a última palavra efetivamente pronunciada.

Por exemplo, a OpenAI Realtime API oferece o evento `conversation.item.truncate`. O agente informa quantos milissegundos do seu áudio foram reproduzidos, e a API corta o restante daquela resposta, incluindo o texto da parte que não foi tocada.

Alguns agentes também adicionam uma pequena observação no histórico, como "o usuário interrompeu aqui", para que o LLM entenda por que a frase ficou incompleta.

Para aprender Memória em Agentes, Arquitetura de Agentes e como projetar um Agente de Voz em IA em Tempo Real, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Por que o barge-in precisa ser rápido

Quando uma pessoa continua falando por mais dois segundos depois de dizermos "espera", sentimos que fomos ignorados. O mesmo vale para um agente de voz em IA. O intervalo entre o momento em que o usuário começa a falar e o momento em que o agente fica em silêncio precisa ser curto. Mas vários pequenos atrasos se somam nessa cadeia:

- O VAD precisa de alguns pequenos trechos de áudio para ter certeza de que há fala.
- A verificação de confirmação leva algum tempo, especialmente quando espera palavras do STT.
- O áudio que já foi enviado para a rede telefônica ou para o alto-falante ainda pode tocar por um breve instante.

Por isso, um bom agente mantém cada elo dessa cadeia bem curto. Ele utiliza [buffers de áudio pequenos](/blog/parar-fala-instantaneamente-agentes-voz), de modo que haja muito pouco áudio esperando para ser reproduzido. Ele também pode abaixar o volume assim que o VAD dispara, parar completamente quando o barge-in for confirmado e voltar ao volume normal caso tenha sido um [alarme falso](/blog/recuperacao-falsa-interrupcao-agentes-voz).

Aqui vemos um compromisso (*trade-off*) claro. Parar mais rápido significa mais falsos barge-ins. Esperar mais tempo antes de parar reduz os falsos barge-ins, mas deixa a resposta mais lenta. Precisamos ajustar isso conforme o caso de uso. Uma linha telefônica com muito ruído de fundo precisa esperar um pouco mais. Já um assistente silencioso dentro de um aplicativo pode parar mais rápido.

## Um passo a passo completo

Agora, vamos juntar tudo em um exemplo completo.

O usuário liga para um agente de entrega de comida e pergunta: "Onde está o meu pedido?"

**Passo 1:** O LLM do agente escreve a resposta, e o TTS começa a falar: "Seu pedido vai chegar às 19h. O entregador é o Ravi. Você pode acompanhar o pedido no aplicativo..."

**Passo 2:** O microfone, o VAD e o STT continuam ativos. O AEC remove a própria voz do agente do áudio do microfone.

**Passo 3:** O usuário diz "uh-huh" após a primeira frase. O VAD dispara, mas a verificação identifica que se trata de um backchannel curto. O agente continua falando.

**Passo 4:** Em seguida, o usuário diz: "Espera, posso mudar o endereço?". O VAD dispara, a fala dura tempo suficiente e as palavras "espera" e "mudar o endereço" indicam uma interrupção. O barge-in é confirmado.

**Passo 5:** O agente para o alto-falante, limpa o buffer de áudio, cancela o TTS e cancela o LLM.

**Passo 6:** O agente salva apenas o trecho que o usuário ouviu: "Seu pedido vai chegar às 19h. O entregador é o Ravi. Você pode acompanhar..."

**Passo 7:** O STT converte a frase completa do usuário em texto. O LLM recebe o histórico atualizado e responde: "Claro. Qual é o novo endereço?"

Com isso, entendemos o que é barge-in em um agente de voz em IA, como o agente o detecta e tudo o que ele executa quando o usuário interrompe a fala.

## Perguntas Frequentes

### Por que um agente de voz em IA simples não suporta barge-in?

Um agente de voz em IA simples desliga ou ignora o microfone enquanto está falando, funcionando como um walkie-talkie onde apenas um lado pode falar por vez. Por isso, ele não consegue ouvir o usuário durante a própria fala. Para suportar barge-in, o microfone, o VAD e o STT precisam continuar ativos mesmo enquanto o agente estiver falando.

### O que é um falso barge-in?

Um falso barge-in acontece quando o agente para de falar por causa de um som que não era uma interrupção real. Pode ser um backchannel como "uh-huh", uma tosse, ruído de fundo, outra pessoa no ambiente ou o próprio eco do agente. Falsos barge-ins em excesso fazem o agente cortar as próprias frases repetidamente.

### Um agente de voz em IA deve parar de falar quando o usuário diz "uh-huh"?

Não. Expressões como "uh-huh", "ok" e "certo" são backchannels. Elas significam "estou ouvindo, pode continuar". O agente verifica as palavras ditas pelo usuário, usando uma lista de termos de backchannel ou um modelo pequeno, e continua falando diante de backchannels, parando apenas para interrupções reais como "espera" ou "para".

### Por que o agente para o alto-falante antes de cancelar o LLM?

O agente para o alto-falante primeiro para que o usuário pare de ouvi-lo o mais rápido possível. Se o agente cancelasse apenas o LLM, o áudio já acumulado no buffer continuaria tocando, e o usuário ouviria o agente seguir falando mesmo depois de dizer "para". Por isso, o agente para o alto-falante, depois limpa o buffer, cancela o TTS e, então, cancela o LLM.

### O que o evento conversation.item.truncate faz na OpenAI Realtime API?

O evento `conversation.item.truncate` permite que o agente informe à API quantos milissegundos do seu áudio foram efetivamente reproduzidos. A API então corta o restante daquela resposta, incluindo o texto correspondente à parte não reproduzida. Isso mantém o histórico da conversa fiel ao que o usuário realmente ouviu.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/what-is-barge-in-in-a-voice-ai-agent).
