---
title: "Teclado DTMF em Agentes de Voz: processando dígitos discados durante a ligação"
description: "Entenda como o teclado DTMF funciona em agentes de voz, convertendo teclas em dois tons para detectar dígitos exatos com segurança durante chamadas."
slug: dtmf-teclado-em-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/dtmf-in-voice-agents.webp
imageCaption: "Diagrama ilustrando o funcionamento do teclado DTMF em agentes de voz, dos tons de frequência dupla até a entrega segura dos dígitos."
comments: true
---

A entrada via teclado DTMF funciona transformando cada tecla que pressionamos em um telefone em um som curto formado por dois tons, que o sistema telefônico ou o agente de voz detecta e converte de volta no dígito exato, para que o agente possa usá-lo exatamente como uma resposta falada.

Neste artigo, vamos aprender como a entrada via teclado DTMF funciona em um agente de voz. Também veremos o que é DTMF, por que cada tecla é formada por dois tons, como esses tons viajam e são detectados, como o agente coleta os dígitos e os envia ao LLM, como ele mantém dígitos sensíveis privados e como o próprio agente pressiona teclas por conta própria.

Vamos abordar os seguintes tópicos:

- O que é DTMF?
- Por que um agente de voz precisa de entrada pelo teclado?
- A grade do teclado: dois tons para cada tecla
- Como o DTMF viaja durante uma ligação telefônica
- Como um agente de voz detecta os tons
- Coletando os dígitos: tecla terminadora e tempo limite (timeout)
- Como os dígitos chegam ao LLM
- Mantendo dígitos sensíveis longe do LLM
- Quando o agente de voz pressiona as teclas

## O que é DTMF?

Todos nós já ouvimos isso em uma ligação telefônica: "Digite 1 para financeiro. Digite 2 para suporte." Pressionamos uma tecla, ouvimos um bipe curto e o sistema entende nossa escolha.

Esse bipe é o DTMF.

**DTMF significa Dual-Tone Multi-Frequency (Multifrequência de Tom Duplo). É o sistema que um telefone usa para enviar uma tecla pressionada como um som composto por dois tons reproduzidos ao mesmo tempo.**

Vamos decompor o nome:

- **Dual-Tone (Tom Duplo)**: cada tecla produz dois tons juntos, não apenas um.
- **Multi-Frequency (Multifrequência)**: existe um conjunto fixo de diferentes alturas sonoras (frequências), e cada tecla usa seu próprio par desse conjunto.

Uma frequência é simplesmente o quão agudo ou grave é um som. Um zumbido grave tem uma frequência baixa. Um assobio tem uma frequência alta. A frequência é medida em Hertz (Hz), o que significa o número de vezes que a onda sonora sobe e desce em um segundo.

O DTMF foi desenvolvido pelo Bell System e lançado para o público em 1963 sob o nome "Touch-Tone". Ele continua sendo suportado pelas redes telefônicas até hoje.

## Por que um agente de voz precisa de entrada pelo teclado?

Um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) é um sistema construído em torno de um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) que conversa conosco durante uma ligação. Ele ouve nossa voz, converte-a em texto usando Speech-to-Text (STT), envia esse texto ao LLM para decidir o que dizer e fala a resposta usando Text-to-Speech (TTS).

Então surge a pergunta: se o agente consegue entender a fala, por que ele precisa do teclado?

A resposta é que a fala nem sempre é a melhor maneira de fornecer certos tipos de entrada. Vamos ver os casos:

- **Números longos**: Um número de conta como "4 8 1 5 1 6 2 3 4 2" é fácil de digitar, mas [fácil de ouvir errado](/blog/dados-estruturados-em-agentes-de-voz). O Speech-to-Text pode confundir números parecidos ou perder um dígito em um ambiente barulhento.
- **Informações privadas**: Uma senha (PIN) ou os últimos quatro dígitos de um cartão não devem ser falados em voz alta em um trem ou escritório onde outras pessoas podem ouvir.
- **Locais barulhentos**: Em uma rua movimentada, o microfone capta o ruído do trânsito e o [reconhecimento de fala enfrenta dificuldades](https://outcomeschool.com/blog/phone-audio-and-speech-recognition). O pressionamento de uma tecla é muito menos afetado pelo ruído ao nosso redor.
- **Sotaques e dificuldades na fala**: Alguns interlocutores acham mais fácil pressionar uma tecla do que [pronunciar uma palavra de forma suficientemente clara para o sistema](/blog/sotaques-e-ruido-agentes-de-voz).
- **Menus telefônicos antigos**: Muitas empresas já possuem menus estruturados em torno de "Digite 1, Digite 2", e os clientes estão acostumados com eles. Um agente de voz que substitui esse tipo de menu frequentemente mantém a entrada pelo teclado funcionando.

Um pressionamento de tecla fornece um dígito exato, sem adivinhação. É por isso que um agente de voz ainda precisa da entrada pelo teclado mesmo quando entende bem a fala.

## A grade do teclado: dois tons para cada tecla

Agora, vamos entender como uma tecla se transforma em som.

O teclado de um telefone é uma grade de 4 linhas e 3 colunas. O projeto original do DTMF possui mais uma coluna com as teclas A, B, C e D, que os telefones comuns não exibem, portanto a grade completa tem 4 linhas e 4 colunas.

Cada linha possui seu próprio tom grave, e cada coluna possui seu próprio tom agudo. Quando pressionamos uma tecla, o telefone reproduz o tom grave da sua linha e o tom agudo da sua coluna ao mesmo tempo.

| Linha / Coluna | 1209 Hz | 1336 Hz | 1477 Hz | 1633 Hz |
| --- | --- | --- | --- | --- |
| **697 Hz** | 1 | 2 | 3 | A |
| **770 Hz** | 4 | 5 | 6 | B |
| **852 Hz** | 7 | 8 | 9 | C |
| **941 Hz** | `*` | 0 | `#` | D |

Vamos ver um exemplo. Suponha que pressionamos a tecla 5.

- A tecla 5 fica na segunda linha, então o telefone reproduz o tom de 770 Hz.
- A tecla 5 fica na segunda coluna, então o telefone também reproduz o tom de 1336 Hz.
- Ambos os tons tocam juntos, e ouvimos um único bipe curto.

Da mesma forma, pressionar 9 reproduz 852 Hz e 1477 Hz juntos.

Agora, a pergunta é: por que dois tons? Por que não apenas um tom por tecla?

A resposta é segurança contra erros. Uma voz humana ou música pode facilmente produzir um único tom puro por acidente.

Contudo, é muito raro que a fala normal produza exatamente um tom do grupo grave e exatamente um tom do grupo agudo, ambos em um volume constante, ao mesmo tempo.

As frequências também são escolhidas de modo que nenhum tom DTMF seja um múltiplo simples de outro, o que torna ainda mais difícil para uma voz produzir um par correspondente por acidente. É assim que o sistema evita tratar uma palavra que dizemos como se fosse o pressionamento de uma tecla.

**Planejando sua transição para IA?**

Independentemente do domínio de tecnologia em que você trabalha hoje, com esforço, você pode migrar para essas funções:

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

## Como o DTMF viaja durante uma ligação telefônica

Agora que sabemos o que são os tons, é hora de aprender como eles chegam ao agente de voz.

Um agente de voz normalmente se conecta a ligações telefônicas reais por meio de um [provedor de telefonia](/blog/chamadas-telefonicas-agentes-de-voz), que é o serviço que liga a rede telefônica ao código do nosso agente. Um pressionamento de tecla pode chegar ao agente de duas maneiras principais.

**Forma 1: In-band (dentro do áudio)**

O bipe viaja dentro do áudio da ligação, misturado à nossa voz. O agente recebe o áudio e precisa escutar em busca dos dois tons.

O problema dessa abordagem é a compressão. Chamadas pela internet e chamadas móveis frequentemente comprimem o áudio usando um [codec](https://outcomeschool.com/blog/opus-codec), que é um método para tornar o áudio menor para que consuma menos dados na rede. Codecs são projetados para manter a fala humana clara, não para preservar tons puros com exatidão. Alguns codecs alteram tanto os tons que o detector perde a tecla ou lê a tecla errada. Vamos ver como a próxima abordagem resolve esse problema.

**Forma 2: Out-of-band (como um evento separado)**

Aqui, o sistema telefônico detecta o pressionamento da tecla perto de quem liga e o envia como uma pequena mensagem dizendo "a tecla 5 foi pressionada e mantida por tanto tempo". O áudio nem precisa carregar o bipe.

Em chamadas pela internet, o padrão mais comum para isso é o RFC 4733, que envia pressionamentos de tecla como pacotes especiais de `telephone-event` junto aos [pacotes de áudio](/blog/protocolos-sip-e-rtp-agentes-voz).

O fluxo fica assim:

```text
Usuário pressiona a tecla 5
            ↓
Sistema telefônico detecta a tecla
            ↓
Envia evento: digit = 5
            ↓
Provedor de telefonia
            ↓
Agente de voz recebe "5"
```

O método out-of-band é muito mais confiável porque o dígito não é mais um som que pode ser distorcido. É por isso que a maioria dos provedores de telefonia entrega pressionamentos de tecla ao agente como eventos.

Por exemplo, quando um provedor faz streaming do áudio da chamada para o nosso agente por meio de um [WebSocket](/blog/webrtc-vs-websocket-agentes-de-voz), que é uma conexão que permanece aberta nos dois sentidos, ele envia mensagens de áudio e, sempre que quem liga pressiona uma tecla, ele envia uma mensagem separada como a abaixo:

```text
{ "event": "dtmf", "dtmf": { "digit": "5" } }
```

Aqui, mantivemos apenas os campos importantes e removemos outros campos por brevidade. Podemos ver que o agente não precisa escutar nenhum bipe. O provedor informa ao agente o dígito exato.

## Como um agente de voz detecta os tons

Porém, às vezes os pressionamentos de tecla chegam apenas dentro do áudio, por exemplo quando uma chamada passa por uma rede antiga que não envia eventos, ou quando o agente recebe somente o áudio bruto da ligação. Nesse caso, o agente de voz precisa detectar os tons por conta própria.

A melhor maneira de aprender isso é usando um exemplo.

Suponha que o agente receba uma [pequena fatia de áudio](https://outcomeschool.com/blog/audio-frames-and-chunk-sizes), com duração de algumas dezenas de milissegundos. O agente quer responder a uma pergunta: "Existe uma tecla DTMF nesta fatia e qual é ela?"

O detector executa o seguinte processo:

**Passo 1:** Ele mede a intensidade de cada uma das 8 frequências DTMF (4 tons de linha e 4 tons de coluna) na fatia. Um método matemático chamado algoritmo de Goertzel é comumente usado para isso, pois verifica apenas algumas frequências escolhidas em vez de todas elas, o que o torna muito rápido.

**Passo 2:** Ele seleciona o tom mais forte do grupo grave e o tom mais forte do grupo agudo.

**Passo 3:** Ele verifica se esses dois tons são claramente mais fortes do que todo o restante na fatia e se o volume deles não é muito diferente um do outro. Isso garante que ruído ou fala não sejam confundidos com uma tecla.

**Passo 4:** Ele verifica se o mesmo par permanece presente por uma duração mínima. Um pressionamento real de tecla dura tempo suficiente, enquanto um som aleatório da fala normalmente não dura.

**Passo 5:** Ele consulta o par na grade do teclado. 770 Hz com 1336 Hz significa a tecla 5.

Vamos ver isso com valores de exemplo para facilitar o entendimento:

| Frequência | Intensidade |
| --- | --- |
| 697 Hz | fraca |
| 770 Hz | forte |
| 852 Hz | fraca |
| 941 Hz | fraca |
| 1209 Hz | fraca |
| 1336 Hz | forte |
| 1477 Hz | fraca |
| 1633 Hz | fraca |

Aqui, podemos ver que 770 Hz é o tom de linha mais forte e 1336 Hz é o tom de coluna mais forte. Ambos estão claramente acima do restante. Portanto, o detector reporta a tecla 5.

Mais um detalhe importante a notar: quando o usuário mantém a tecla pressionada por muito tempo, o tom permanece ativo por várias fatias de áudio. O detector precisa reportar a tecla apenas uma vez, quando o tom começa, e então aguardar o tom parar. Caso contrário, um único toque no 5 se tornaria "5 5 5 5".

## Coletando os dígitos: tecla terminadora e tempo limite (timeout)

Agora, o agente conhece cada tecla no momento em que ela é pressionada. Mas um único dígito muitas vezes não é a resposta completa. Um número de conta pode ter 10 dígitos. Um PIN geralmente tem 4.

Então, como o agente sabe quando o usuário terminou de digitar? A resposta é que ele usa algumas regras.

- **Tecla terminadora**: O agente diz: "Digite o número da sua conta seguido pela tecla jogo da velha." Quando o usuário pressiona `#`, o agente sabe que a entrada está completa.
- **Tamanho fixo**: Se o agente sabe que o PIN tem exatamente 4 dígitos, ele para de coletar após o 4º dígito.
- **Tempo limite (timeout)**: Se o usuário parar de pressionar teclas por alguns segundos, o agente trata a entrada como concluída e segue em frente.

A maioria dos agentes usa essas regras em conjunto. Digamos que o agente peça um número de conta de 10 dígitos:

- O usuário digita 4, 8, 1, 5 e depois faz uma longa pausa. O timeout encerra a entrada, e o agente pode dizer: "Recebi apenas 4 dígitos. Por favor, digite o número completo da conta."
- O usuário digita todos os 10 dígitos e depois `#`. A entrada está completa.
- O usuário digita todos os 10 dígitos e esquece o `#`. O agente para no 10º dígito porque conhece o tamanho esperado.

A tecla `*` também costuma receber uma função especial, como "pressione asterisco para começar novamente", o que limpa os dígitos coletados até o momento.

Existe mais um comportamento importante. Quando o usuário pressiona uma tecla enquanto o agente ainda está falando, o agente deve [parar de falar imediatamente](/blog/parar-fala-instantaneamente-agentes-voz), porque o pressionamento da tecla mostra que o usuário já sabe o que fazer. Essa é a mesma ideia do [barge-in](/blog/o-que-e-barge-in-agentes-de-voz), em que o usuário interrompe o agente falando.

## Como os dígitos chegam ao LLM

Agora temos os dígitos completos. A próxima grande pergunta é: como o LLM fica sabendo deles?

Nesse [tipo de agente de voz](/blog/arquitetura-cascata-vs-speech-to-speech), o LLM trabalha com texto. Portanto, o agente converte os dígitos coletados em uma pequena mensagem de texto e a adiciona à conversa, exatamente como faria com o texto transcrito de algo que o usuário disse.

Por exemplo, o agente adiciona uma linha como esta à conversa:

```text
User (keypad): 4815162342
```

Aqui, o rótulo `keypad` informa ao LLM que isso veio do teclado, não da fala. Isso importa porque o LLM pode confiar que uma entrada via teclado é exata, enquanto um número falado pode conter erros.

Vamos ver o fluxo completo:

```text
Usuário pressiona as teclas: 4 8 1 5 ... #
                    ↓
Agente coleta os dígitos até receber #
                    ↓
Agente monta o texto: "User (keypad): 4815162342"
                    ↓
LLM lê o texto e decide o próximo passo
                    ↓
LLM recomenda uma ferramenta: look_up_account("4815162342")
                    ↓
Agente executa a ferramenta e obtém o resultado
                    ↓
Agente fala a resposta para o usuário
```

Aqui podemos notar que o LLM não executa a ferramenta por conta própria. O LLM [recomenda a ferramenta e sua entrada](/blog/function-calling-em-llms-como-funciona), e o código do nosso agente a executa. Temos um artigo detalhado sobre [como um agente de voz oculta o atraso de uma chamada lenta de ferramenta](/blog/chamadas-lentas-ferramentas-agentes-voz) que explica o que o agente faz enquanto a ferramenta está rodando.

Um menu simples funciona da mesma forma. Se o agente diz "Digite 1 para financeiro, digite 2 para suporte", e o usuário pressiona 2, o agente pode enviar `User (keypad): 2` para o LLM, e o LLM entende que o usuário deseja suporte.

Para aprender sobre uso de ferramentas em Agentes, Arquitetura de Agentes e como Projetar um Agente de Voz em IA em Tempo Real, dos eventos do teclado até o LLM, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Mantendo dígitos sensíveis longe do LLM

Alguns dígitos são privados, como o número de um cartão, um PIN ou um código de segurança. Não queremos que esses dígitos sejam armazenados no histórico da conversa, gravados em logs ou sequer enviados para um LLM.

Portanto, para entradas sensíveis, o agente não repassa os dígitos ao LLM. Em vez disso, o código do agente coleta os dígitos e os envia diretamente ao sistema seguro que precisa deles, como o serviço de pagamentos. O LLM recebe apenas um resultado, por exemplo:

```text
System: the user entered the card number on the keypad, and it was verified
```

Aqui, o LLM sabe que a etapa foi concluída e pode continuar a conversa, mas nunca vê os dígitos reais. Isso mantém os dados privados fora do modelo, das transcrições e dos logs. Muitos sistemas de pagamento também exigem esse tipo de separação para cumprir normas de segurança de cartões.

Essa é a razão pela qual um agente de voz frequentemente pede números de cartão e PINs pelo teclado em vez da fala. Dígitos falados passam pelo Speech-to-Text e se tornam texto na transcrição. Já os pressionamentos de tecla podem ser roteados completamente por fora do LLM. Temos um artigo detalhado sobre [como guardrails mantêm um agente de voz seguro em ligações ao vivo](/blog/guardrails-seguranca-agentes-de-voz) que explica como o agente mascara os números falados por quem liga.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Quando o agente de voz pressiona as teclas

Agora é hora de conhecer a direção oposta, quando o próprio agente pressiona as teclas.

Às vezes, o próprio agente de voz liga para outro sistema telefônico. Por exemplo, um agente liga para uma empresa para verificar o status de um pedido, e o sistema telefônico da empresa diz: "Digite 3 para status do pedido."

Nesse caso, o agente precisa enviar DTMF. O LLM recomenda qual tecla pressionar, por exemplo por meio de uma ferramenta como `press_keys("3")`, e o código do agente solicita ao provedor de telefonia que envie essa tecla na ligação. O provedor então a envia como tons no áudio ou como um evento out-of-band, exatamente como um humano pressionando a tecla.

Agora já entendemos como a entrada via teclado DTMF funciona em um agente de voz, como os dígitos chegam ao LLM e como os dígitos sensíveis permanecem longe dele.

## Perguntas Frequentes

### O que acontece quando o usuário mantém uma tecla DTMF pressionada por muito tempo?

O agente de voz ainda conta como um único pressionamento de tecla. Quando uma tecla é mantida pressionada, o tom permanece ativo por muitas fatias de áudio, então o detector reporta a tecla apenas uma vez, quando o tom começa, e depois espera o tom parar. Caso contrário, um único toque em 5 se tornaria "5 5 5 5".

### A fala normal pode ser confundida com o pressionamento de uma tecla DTMF?

Raramente. Uma voz pode produzir um único tom puro por acidente, mas é muito raro que a fala produza exatamente um tom do grupo grave e um do grupo agudo, em volume constante, ao mesmo tempo. O detector também verifica se o par é claramente mais forte do que todo o resto e se dura por um tempo mínimo.

### O que são as teclas A, B, C e D no DTMF?

Elas são as teclas de uma quarta coluna no projeto original do DTMF. Essa coluna usa o tom agudo de 1633 Hz, de modo que a grade DTMF completa tem 4 linhas e 4 colunas. Telefones comuns não mostram essas teclas, portanto um teclado telefônico normal possui apenas 4 linhas e 3 colunas.

### Por que codecs de áudio quebram o DTMF in-band?

Codecs comprimem o áudio da ligação para que ela consuma menos dados de rede e são projetados para manter a fala humana clara, não para manter tons puros exatos. Alguns codecs alteram os tons de tal forma que o detector perde a tecla ou lê a tecla incorreta. É por isso que a maioria dos provedores de telefonia envia pressionamentos de tecla como eventos out-of-band separados.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/dtmf-in-voice-agents).
