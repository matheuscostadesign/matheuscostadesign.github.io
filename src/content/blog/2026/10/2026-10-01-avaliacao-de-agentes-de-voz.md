---
title: "Avaliação de Agentes de Voz: como testar qualidade de áudio, turnos e resolução"
description: "Saiba como avaliar um agente de voz em chamadas reais e simuladas, medindo audição, execução, fala, latência e turnos com métricas claras ponta a ponta."
slug: avaliacao-de-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/voice-agent-evaluation.webp
imageCaption: "Arquitetura e métricas essenciais para avaliar agentes de voz em IA em áudio, execução de tarefas, latência e alternância de turnos"
comments: true
---

Avaliar um agente de voz em IA significa verificar, em muitas chamadas reais e simuladas, se ele ouviu o usuário corretamente, fez a coisa certa, falou com clareza, respondeu rápido o suficiente e alternou turnos de forma natural. Medimos cada uma dessas partes com uma métrica própria e, em seguida, avaliamos a chamada inteira de ponta a ponta.

Neste artigo, vamos aprender como avaliar um agente de voz em IA. Também veremos por que isso é mais difícil do que avaliar um agente de chat, as cinco verificações que executamos em cada ligação, como testamos com chamadores simulados antes do lançamento, como avaliamos chamadas reais após o lançamento e onde essa abordagem funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O que é um agente de voz em IA?
- O que significa avaliar um agente de voz em IA?
- Por que é mais difícil do que avaliar um agente de chat?
- As cinco verificações que fazemos
- Verificação 1: Ele ouviu corretamente?
- Verificação 2: Ele fez a coisa certa?
- Verificação 3: Ele falou bem?
- Verificação 4: Ele foi rápido o suficiente?
- Verificação 5: Ele alternou turnos de forma natural?
- Testando com chamadores simulados antes do lançamento
- Avaliando chamadas reais após o lançamento
- Onde funciona bem e onde falha

## O que é um agente de voz em IA?

Um **[agente de voz em IA](/blog/system-design-agente-de-voz-tempo-real)** é um sistema que conversa com uma pessoa usando voz. A pessoa fala, e o agente ouve, decide o que fazer e responde falando. Um agente de reservas de restaurante que atende o telefone é um bom exemplo.

Muitos agentes de voz são construídos como um pipeline, ou seja, uma cadeia de componentes em que a saída de uma etapa alimenta a próxima. Existem três componentes principais:

- **STT (Speech-to-Text)**: Converte a voz do usuário em texto. Também é chamado de **ASR (Automatic Speech Recognition)**.
- **LLM (Large Language Model)**: Lê o texto, decide o que dizer ou qual ação executar e escreve a resposta em texto.
- **TTS (Text-to-Speech)**: Converte o texto da resposta de volta em voz.

Ao redor desses três componentes, existe mais uma peça que decide [quando o usuário terminou de falar](/blog/endpointing-em-agentes-de-voz) e quando o agente deve parar de falar. Isso é chamado de **[turn-taking](/blog/turn-taking-em-agentes-de-voz)** (alternância de turnos).

Veja o fluxo de uma chamada nesse pipeline no diagrama abaixo:

```text
+-----------------------+
|     Usuário fala      |
+-----------------------+
            ↓
+-----------------------+
|          STT          |
|    voz para texto     |
+-----------------------+
            ↓
+-----------------------+
|          LLM          |
|  texto para resposta  |
+-----------------------+
            ↓
+-----------------------+
|          TTS          |
|   resposta para voz   |
+-----------------------+
            ↓
+-----------------------+
|     Usuário ouve      |
+-----------------------+
```

Aqui, podemos observar que cada componente entrega sua saída ao próximo. Um erro em qualquer uma dessas partes chega diretamente ao usuário.

Alguns agentes mais novos usam um único [modelo speech-to-speech](/blog/arquitetura-cascata-vs-speech-to-speech) no lugar dessas três partes. A maioria das verificações deste artigo ainda se aplica a eles, porque o usuário continua precisando ser ouvido, ajudado e respondido rapidamente.

## O que significa avaliar um agente de voz em IA?

**Avaliar um agente de voz em IA significa medir, com números, quão bem ele lida com conversas reais, para sabermos se já está bom o suficiente para ir ao ar e se uma mudança o deixou melhor ou pior.**

Suponha que alteremos o prompt do LLM para deixar o agente mais educado. Como saber se ele não piorou ao reservar mesas? Não conseguimos ouvir todas as ligações, então precisamos de números que possamos comparar antes e depois da mudança.

Temos um artigo detalhado sobre [como avaliar agentes de IA](/blog/avaliacao-de-agentes-de-ia) que cobre as métricas e métodos gerais em profundidade.

## Por que é mais difícil do que avaliar um agente de chat?

Em um agente de chat, tanto a entrada quanto a saída são texto, e podemos lê-las diretamente para julgar a resposta.

Em um agente de voz, muito mais coisas podem dar errado:

- O usuário pode estar em um [ambiente barulhento](/blog/sotaques-e-ruido-agentes-de-voz), e o STT pode entender palavras erradas.
- A resposta pode estar correta em texto, mas o TTS pode [pronunciar um nome ou número incorretamente](/blog/dicionarios-de-pronuncia-para-tts).
- A resposta pode estar correta, mas chegar tão tarde que o usuário começa a falar de novo.
- O agente pode [cortar o usuário no meio de uma frase](/blog/por-que-agentes-de-voz-cortam-usuarios).

Isso significa que um agente de voz pode falhar mesmo quando todas as frases que o LLM escreve estão perfeitas. Portanto, precisamos verificar cada parte individualmente e, depois, a chamada como um todo.

## As cinco verificações que fazemos

Dividimos a avaliação em cinco verificações. Cada verificação responde a uma pergunta.

| Verificação | Pergunta | Parte principal testada |
| --- | --- | --- |
| Audição | Ele ouviu corretamente? | STT |
| Execução | Ele fez a coisa certa? | LLM e ferramentas (tools) |
| Fala | Ele falou bem? | TTS |
| Velocidade | Ele foi rápido o suficiente? | Pipeline completo |
| Turn-taking | Ele alternou turnos de forma natural? | Lógica de turn-taking |

Agora, vamos entender cada verificação uma por uma.

## Verificação 1: Ele ouviu corretamente?

A primeira pergunta é se o STT transformou a voz do usuário nas palavras certas. Se ele ouvir "onze" quando o usuário disse "sete", tudo o que vier depois dará errado.

A métrica mais comum para isso é a **WER (Word Error Rate)** — taxa de erro de palavras. Ela nos informa quantos erros de palavras o STT cometeu em comparação com o número total de palavras ditas pelo usuário.

Para calculá-la, precisamos de dois textos:

- **Referência (Reference)**: O que o usuário realmente disse, transcrito por um humano que ouviu o áudio.
- **Hipótese (Hypothesis)**: O que o STT produziu.

Em seguida, contamos três tipos de erro:

- **Substituição (S)**: Uma palavra foi trocada por uma palavra errada.
- **Deleção (D)**: Uma palavra foi omitida.
- **Inserção (I)**: Uma palavra extra foi adicionada.

A fórmula é:

**WER = (S + D + I) / N**

Aqui, `N` é o número de palavras na referência.

A melhor maneira de aprender isso é com um exemplo.

- Referência: "book a table for four at seven"
- Hipótese: "book table for four at eleven"

**Passo 1:** Contamos as palavras na referência. Há 7 palavras, então `N = 7`.

**Passo 2:** Comparamos os dois textos. A palavra "a" está faltando, logo `D = 1`. A palavra "seven" virou "eleven", logo `S = 1`. Nada extra foi adicionado, logo `I = 0`.

**Passo 3:** Colocamos os valores na fórmula. WER = (1 + 1 + 0) / 7 = 2 / 7, o que dá cerca de 28,6%.

Quanto menor a WER, melhor.

**Nota:** Antes de contar, padronizamos os dois textos na mesma forma. Por exemplo, "7" e "sete" devem contar como a mesma palavra; caso contrário, a WER apontará um erro que não é um erro real.

Porém, a WER trata todas as palavras da mesma forma. Perder a palavra "a" não prejudicou em nada a reserva. Errar "seven" reservou a mesa no horário errado. Por isso, além da WER, também medimos a acurácia apenas das **palavras importantes**, como nomes, datas, horários, números de telefone e IDs de pedido. Isso nos mostra se o agente ouviu as palavras que realmente importam para a tarefa.

Também precisamos medir a WER em áudios parecidos com nossas chamadas reais: [áudio com qualidade telefônica](https://outcomeschool.com/blog/phone-audio-and-speech-recognition), ruído de fundo e os sotaques dos nossos clientes. Uma WER medida apenas em áudio limpo de estúdio gera um número bom demais para ser real.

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Verificação 2: Ele fez a coisa certa?

Agora, é hora de verificar o LLM e as ferramentas (tools). A pergunta é: o usuário conseguiu aquilo pelo qual ligou?

A métrica mais importante aqui é a **taxa de sucesso da tarefa (task success rate)**.

**Taxa de sucesso da tarefa = número de chamadas em que a tarefa foi concluída corretamente / número total de chamadas**

Suponha que testemos 100 ligações de reserva e, em 87 delas, a mesa correta seja reservada para a data, o horário e o número de pessoas corretos. A taxa de sucesso da tarefa é 87 / 100 = 87%.

Para definir o que significa "concluída corretamente", anotamos antecipadamente o resultado esperado para cada chamada de teste. Para uma ligação de reserva, pode ser algo assim:

```json
{ "action": "book_table", "date": "2026-10-20", "time": "19:00", "people": 4 }
```

Aqui, registramos como uma reserva correta deve parecer. Após a ligação, comparamos a reserva real com esse padrão. Se coincidirem, a chamada é um sucesso.

Além do resultado final, também verificamos alguns pontos ao longo da chamada:

- **Corretude na chamada de ferramentas (Tool call correctness)**: O LLM [recomenda qual ferramenta usar](/blog/function-calling-em-agentes-de-voz) e qual entrada enviar, e o nosso código a executa. Verificamos se ele escolheu a ferramenta certa com os parâmetros corretos — por exemplo, `book_table` com o horário certo, e não `cancel_table`.
- **Número de turnos**: Uma tarefa que precisou de 12 turnos quando 4 bastavam oferece uma experiência ruim, mesmo tendo sido concluída com sucesso.
- **Cumprimento de regras**: O agente [confirmou os detalhes](/blog/confirmacao-e-correcao-agentes-de-voz) antes de efetuar a reserva? Ele evitou assuntos que não deve abordar?

Alguns desses pontos são difíceis de validar com uma regra fixa. Por exemplo, "O agente foi educado?" ou "Ele respondeu à pergunta feita?". Para esses casos, usamos **[LLM-as-a-judge](/blog/llm-as-a-judge-avaliacao-ia)**. Entregamos a transcrição da chamada — o texto escrito de toda a ligação — e um guia de avaliação a outro LLM, e ele atribui uma pontuação acompanhada de uma justificativa.

O guia de avaliação pode ter este formato:

```text
Leia a transcrição da chamada.
Responda cada pergunta com sim ou não, e dê uma linha de justificativa.
1. O agente confirmou a data, o horário e o número de pessoas antes de reservar?
2. O agente respondeu a todas as perguntas que o usuário fez?
3. O agente disse algo que não é verdade com base nos resultados das ferramentas?
```

Aqui, fazemos perguntas de sim ou não, pois geram notas mais confiáveis e fáceis de comparar do que "dê uma nota de 1 a 10 para esta chamada". Também precisamos validar o próprio juiz comparando as respostas dele com avaliações humanas em um conjunto pequeno de chamadas.

## Verificação 3: Ele falou bem?

Agora, vamos à voz do agente. O usuário consegue compreendê-la e ela soa agradável?

A forma tradicional de medir o quão natural uma voz soa é o **MOS (Mean Opinion Score)**. Pessoas escutam amostras e avaliam cada uma de 1 (ruim) a 5 (excelente). A média de todas as notas é o MOS.

O MOS exige pessoas reais, portanto é lento e caro. Por isso, as equipes também usam verificações mais rápidas:

- **Pronúncia de palavras importantes**: Listamos os nomes, marcas, endereços e números que o agente fala com frequência e conferimos se cada um é pronunciado corretamente.
- **Verificação de ida e volta (Round-trip check)**: Enviamos o áudio gerado pelo TTS para um modelo de STT e comparamos o texto retornado com o texto original enviado ao TTS. Se o STT não consegue recuperar as palavras, é um forte indício de que um humano na linha telefônica também terá dificuldade. Isso gera uma WER para a fala do próprio agente.
- **Modelos automáticos de qualidade**: Alguns modelos são treinados para prever o MOS diretamente a partir do áudio. São rápidos, mas não tão confiáveis quanto ouvintes reais.

## Verificação 4: Ele foi rápido o suficiente?

Em uma conversa por voz, uma resposta lenta passa a sensação de ligação quebrada. O usuário espera, acha que o agente não ouviu e começa a falar de novo.

A principal métrica aqui é a **[latência voice-to-voice](/blog/latencia-voice-to-voice-como-medir)**. É o tempo decorrido desde o instante em que o usuário para de falar até o momento em que ouve o primeiro som da resposta do agente.

Medimos isso em todos os turnos de todas as chamadas de teste e observamos percentis em vez da média.

- **p50 (mediana)**: Metade dos turnos foi mais rápida do que esse valor.
- **p95**: 95% dos turnos foram mais rápidos do que esse valor. Apenas 5% foram mais lentos.

Suponha que o p50 seja 800 milissegundos, mas o p95 seja 3 segundos. Isso significa que a maioria das respostas parece rápida, mas 1 em cada 20 respostas faz o usuário esperar 3 segundos ou mais. A média esconde esses turnos lentos. Por isso, sempre acompanhamos o p95 junto com o p50.

Também registramos o tempo gasto por STT, LLM e TTS, para sabermos qual componente corrigir quando a latência sobe. Temos um artigo detalhado sobre [como montar um orçamento de latência para um agente de voz em IA](/blog/orcamento-de-latencia-agentes-de-voz) que explica como dividir o tempo entre essas etapas.

## Verificação 5: Ele alternou turnos de forma natural?

Agora, a próxima grande pergunta é: a ligação flui como uma conversa natural entre duas pessoas?

Duas coisas podem dar errado aqui, e corrigir uma pode piorar a outra:

- **Cortar o usuário**: O usuário faz uma pausa para pensar, e o agente começa a falar antes de ele terminar.
- **Esperar tempo demais**: O usuário já terminou, mas o agente demora muito para responder tentando ter certeza de que ele acabou.

Por isso, medimos ambos os lados:

- **Taxa de interrupção indevida (Cut-off rate)**: A proporção de turnos em que o agente começou a falar enquanto o usuário ainda estava no meio de uma frase.
- **Atraso de resposta (Response delay)**: Quanto tempo o agente esperou depois que o usuário realmente terminou. Isso faz parte da latência da Verificação 4, então analisamos os dois em conjunto.

Existe ainda mais um cenário. Quando o usuário interrompe o agente — algo chamado de **[barge-in](/blog/o-que-e-barge-in-agentes-de-voz)** — o agente precisa parar de falar rapidamente. Medimos:

- **Tempo de parada (Stop time)**: Quão rápido o agente [ficou em silêncio](/blog/parar-fala-instantaneamente-agentes-voz) depois que o usuário começou a falar.
- **Taxa de interrupção falsa (False interruption rate)**: Com que frequência o agente parou de falar por causa de [uma tosse, um "hmm" ou ruído de fundo](/blog/interrupcao-vs-ruido-de-fundo-agentes-voz), quando o usuário não queria interromper.

Medimos esses indicadores com gravações de dois canais, em que o usuário e o agente ficam em faixas separadas dentro da mesma linha do tempo.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Testando com chamadores simulados antes do lançamento

Agora a questão é: de onde vêm as chamadas de teste?

Antes do lançamento, ainda não temos usuários reais. Por isso, usamos **[chamadores simulados (simulated callers)](/blog/testes-chamadores-simulados-agentes-voz)**. Um chamador simulado é outro agente de IA que interpreta o papel de um usuário. Damos a ele um objetivo e uma persona — ou seja, o tipo de pessoa que ele deve representar —, por exemplo:

```text
Você está ligando para reservar uma mesa para 4 pessoas às 19h desta sexta-feira.
Você fala rápido e muda de ideia uma vez sobre o horário.
No final, pergunte se há estacionamento disponível.
```

Aqui, entregamos ao chamador simulado um objetivo, um estilo de fala e uma reviravolta no meio da conversa. Ele conversa com o nosso agente usando sua própria voz TTS, e a chamada completa é gravada e pontuada com as cinco verificações.

As etapas funcionam da seguinte maneira:

**Passo 1:** Escrevemos um conjunto de cenários de teste. Eles cobrem as tarefas comuns, os casos difíceis e aquilo que o agente precisa recusar.

**Passo 2:** Executamos cada cenário várias vezes, porque nem o nosso agente nem o chamador simulado respondem exatamente do mesmo jeito todas as vezes.

**Passo 3:** Adicionamos condições do mundo real ao áudio, como ruído de fundo, som com qualidade telefônica e sotaques diferentes.

**Passo 4:** Pontuamos cada ligação e armazenamos os números.

**Passo 5:** Toda vez que alteramos o prompt, o modelo ou a voz, rodamos exatamente o mesmo conjunto novamente e comparamos os números com a execução anterior.

Rodar o mesmo conjunto de testes novamente após cada mudança é chamado de **teste de regressão (regression testing)**. Ele nos mostra se uma alteração consertou uma coisa, mas quebrou outra.

Para aprender Avaliação e Testes, Avaliação de LLMs e Agentes, LLM-as-a-Judge e como Projetar um Agente de Voz em IA em Tempo Real, temos um programa completo sobre isso — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Avaliando chamadas reais após o lançamento

Usuários reais frequentemente dizem e fazem coisas que nossos cenários de teste não previram. Por isso, após o lançamento, continuamos avaliando chamadas reais.

Acompanhamos [métricas que vêm das próprias chamadas](/blog/metricas-producao-agentes-de-voz):

- **Taxa de sucesso da tarefa** em chamadas reais, usando os registros do nosso sistema — por exemplo, se a reserva foi de fato criada.
- **Taxa de transferência**: Com que frequência a chamada foi [repassada para um humano](/blog/transferencia-chamada-com-contexto-voz). Algumas transferências são corretas, mas um aumento repentino é um sinal de alerta.
- **Taxa de abandono (Drop-off rate)**: Com que frequência o usuário desligou no meio da tarefa.
- **Latência**: A latência voice-to-voice p50 e p95 em chamadas em produção.

Além disso, todos os dias avaliamos uma pequena amostra de chamadas com LLM-as-a-judge, e um humano ouve algumas delas. Quando encontramos uma [chamada que falhou de uma maneira nova](/blog/debugging-chamadas-agentes-de-voz), transformamos esse caso em um novo cenário de teste para os chamadores simulados. Assim, a suíte de testes cresce continuamente com os problemas reais enfrentados pelos usuários.

## Onde funciona bem e onde falha

**Onde funciona bem:**

- Dividir a avaliação em cinco verificações nos mostra exatamente qual componente do agente precisa de correção.
- Chamadores simulados permitem rodar centenas de ligações rapidamente e repetir os testes após cada mudança.

**Onde falha:**

- A WER trata todas as palavras da mesma maneira, então uma WER baixa ainda pode esconder uma data ou um nome errado.
- O LLM-as-a-judge pode cometer erros, por isso suas notas precisam ser calibradas com avaliações humanas. Além disso, ele lê apenas a transcrição, não conseguindo ouvir um tom de voz inadequado ou um silêncio prolongado.
- Chamadores simulados costumam falar de forma mais clara e mais educada do que pessoas reais, então um agente que passa em todos os testes simulados ainda pode ter dificuldades com clientes reais.
- Bons números em cada parte isolada nem sempre significam uma boa ligação, portanto ainda precisamos ouvir chamadas completas.

Agora já entendemos como avaliamos um agente de voz em IA, o que verificamos em cada etapa, como testamos antes do lançamento e como continuamos monitorando após ir ao ar.

## Perguntas Frequentes

### Qual é uma boa Word Error Rate (WER) para um agente de voz?

Uma WER menor é sempre melhor, mas o número isolado não basta. A WER trata todas as palavras igualmente, então uma WER baixa ainda pode ocultar uma data ou um nome incorreto. Por isso, junto com a WER, medimos a acurácia das palavras importantes — como nomes, datas, horários e telefones — em áudios semelhantes às nossas chamadas reais.

### Por que acompanhamos a latência p95 e não apenas a média?

A média esconde os turnos lentos. Se o p50 é de 800 milissegundos, mas o p95 é de 3 segundos, a maioria das respostas parece rápida, porém 1 em cada 20 respostas faz o usuário esperar 3 segundos ou mais. Por isso, acompanhamos sempre o p95 junto com o p50.

### O LLM-as-a-judge pode substituir a revisão humana de chamadas?

Não. O LLM-as-a-judge pode cometer erros, portanto suas avaliações precisam ser comparadas com avaliações humanas em uma amostra pequena de chamadas. Ele também lê apenas a transcrição, sem conseguir ouvir um tom de voz ruim ou um silêncio longo. É por isso que um humano continua ouvindo algumas chamadas todos os dias.

### Essas verificações funcionam para um agente de voz speech-to-speech?

Sim, a maioria delas funciona. Um agente speech-to-speech usa um único modelo no lugar de STT, LLM e TTS, mas o usuário ainda precisa ser ouvido, ajudado e respondido rapidamente. Logo, praticamente as mesmas verificações continuam válidas para ele.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/voice-agent-evaluation).
