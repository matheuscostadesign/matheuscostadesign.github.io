---
title: "Orçamento de Latência (Latency Budget): como projetar respostas rápidas em agentes de voz"
description: "Um orçamento de latência divide o tempo máximo de resposta de um agente de voz entre cada etapa do pipeline para garantir interações rápidas e naturais."
slug: orcamento-de-latencia-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/voice-agent-latency-budget.webp
imageCaption: "Representação do orçamento de latência dividido entre as etapas do pipeline de um agente de voz em tempo real."
comments: true
---

Um orçamento de latência para um agente de voz em IA é um plano que divide o tempo total de espera permitido para uma resposta em fatias menores — uma para cada etapa do agente — para que ele sempre comece a responder rápido o suficiente para soar natural.

Neste artigo, vamos aprender como construir um orçamento de latência para um agente de voz em IA. Também veremos por que um agente de voz precisa de um orçamento assim, como definir a meta total e dividi-la entre cada estágio, como medir os números reais e cortar primeiro os maiores atrasos, como o streaming e as chamadas de ferramentas alteram o orçamento e qual trade-off precisamos aceitar.

Abordaremos os seguintes tópicos:

- O que é um orçamento de latência?
- Por que um agente de voz em IA precisa de um orçamento de latência?
- Passo 1: Defina a meta total
- Passo 2: Liste todas as etapas do pipeline
- Passo 3: Dê a cada etapa sua parcela de tempo
- Passo 4: Meça os números reais
- Passo 5: Corte o maior atraso primeiro
- Como o streaming muda o orçamento
- Como as chamadas de ferramentas entram no orçamento
- O trade-off que precisamos aceitar

## O que é um orçamento de latência?

Antes de entrar no orçamento em si, precisamos saber o que significa latência.

**Latência** é o tempo de espera entre solicitar algo e receber o retorno.

Para um agente de voz em IA, a latência que mais importa é o tempo decorrido entre o momento em que paramos de falar e o momento em que ouvimos o agente começar a responder. Isso costuma ser chamado de **[latência voice-to-voice](/blog/latencia-voice-to-voice-como-medir)**.

Agora, vamos entender a parte do orçamento.

**Um orçamento de latência é uma quantidade total fixa de tempo que permitimos para uma resposta, dividida em quantidades menores de tempo para cada etapa que produz essa resposta.**

Digamos que temos 30.000 rúpias para gastar em um mês. Não gastamos de forma aleatória. Definimos 12.000 para aluguel, 8.000 para alimentação, 3.000 para transporte e 7.000 para poupança, somando 30.000. Se um item ultrapassa sua cota, sabemos exatamente onde está o problema e sabemos que outra categoria precisa encolher para manter o total igual.

Um orçamento de latência funciona da mesma maneira. Só que aqui gastamos milissegundos em vez de rúpias.

Um milissegundo é um milésimo de segundo, e o escrevemos de forma abreviada como `ms`.

## Por que um agente de voz em IA precisa de um orçamento de latência?

Quando duas pessoas conversam, [cada pessoa fala em turnos](/blog/turn-taking-em-agentes-de-voz). Um **turno** é a vez de uma pessoa falar. A lacuna entre uma pessoa terminar o seu turno e a outra começar é muito pequena. Um estudo bastante conhecido sobre conversas em dez idiomas descobriu que esse intervalo gira em torno de 200 ms em média.

Portanto, nosso cérebro é treinado para esperar uma resposta quase instantânea. Quando um agente de voz em IA fica em silêncio por 2 ou 3 segundos, ele parece quebrado. As pessoas começam a dizer "Alô? Você está aí?" e passam a [falar por cima do agente](/blog/o-que-e-barge-in-agentes-de-voz).

Um agente de voz em IA não é um único programa isolado. Ele é uma cadeia de etapas. Ele ouve, decide que terminamos de falar, converte nossa fala em texto, pensa em uma resposta e transforma essa resposta de volta em fala. Cada etapa consome algum tempo.

Se não planejarmos o tempo de cada etapa, cada peça acaba sendo construída para ser "rápida o suficiente" isoladamente. Depois, todas essas peças "rápidas o suficiente" se somam e resultam em uma resposta lenta demais.

É aí que o orçamento de latência entra em cena. Ele dá a cada etapa um limite claro para respeitar, garantindo que o total permaneça abaixo da nossa meta.

Agora, vamos ver como construir um orçamento de latência, passo a passo.

## Passo 1: Defina a meta total

Primeiro, precisamos do tempo total que podemos gastar. Alcançar 200 ms é muito difícil para um agente de voz em IA, pois o áudio precisa passar por vários modelos e trafegar pela rede. Assim, na prática, muitas equipes que constroem agentes de voz em IA miram em uma latência voice-to-voice de cerca de 800 ms ou menos. Respostas que passam bastante de um segundo começam a parecer lentas.

Para fins de exemplo, neste artigo usaremos uma meta total de **800 ms**.

Mais um ponto importante aqui. Precisamos definir **onde o relógio começa e onde ele para**:

- O relógio começa quando o usuário para de falar.
- O relógio para quando o primeiro som da resposta do agente chega ao ouvido do usuário.

O relógio não para quando a resposta completa está pronta. Ele para quando o usuário ouve o primeiro som. Veremos por que isso importa na seção sobre streaming.

## Passo 2: Liste todas as etapas do pipeline

Agora, precisamos listar cada etapa que fica entre o início e a parada do relógio.

Um [pipeline típico de agente de voz em IA](/blog/system-design-agente-de-voz-tempo-real) se parece com o diagrama abaixo:

```text
+--------------------------------------------+
| Usuário para de falar                      |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Rede: áudio do usuário até nosso servidor  |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Endpointing: o usuário terminou?           |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| STT: texto final do que foi dito           |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| LLM: primeiro token da resposta            |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| TTS: primeiro chunk de áudio               |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Rede: áudio de volta para o usuário        |
+--------------------------------------------+
                      ↓
+--------------------------------------------+
| Usuário ouve o primeiro som                |
+--------------------------------------------+
```

Vamos entender cada etapa.

- **Rede (ida):** a voz do usuário viaja do telefone ou navegador dele até o nosso servidor.
- **Endpointing:** o agente [decide que o usuário terminou o seu turno](/blog/endpointing-em-agentes-de-voz). Normalmente ele faz isso aguardando um breve silêncio ou usando um modelo que prevê o fim do turno.
- **STT (Speech-to-Text):** um modelo de reconhecimento de fala converte o áudio em texto.
- **LLM (Large Language Model):** o modelo lê o texto e começa a gerar a resposta, [um token por vez](/blog/token-streaming-em-llms). O tempo até o primeiro token sair é chamado de **time to first token** (TTFT).
- **TTS (Text-to-Speech):** um modelo de fala converte o texto da resposta em áudio. O tempo até o primeiro chunk de áudio ficar pronto é chamado de **time to first byte** (TTFB) ou **time to first audio** (TTFA).
- **Rede (volta):** o áudio viaja de volta do nosso servidor até o usuário, e o dispositivo começa a reproduzi-lo.

É fácil esquecer algumas etapas na hora de listar, especialmente a rede e a espera de endpointing. Precisamos listar todas, porque o usuário sente todas elas.

Essa cadeia de modelos separados de STT, LLM e TTS é chamada de pipeline em cascata (*cascaded pipeline*). Temos um artigo detalhado sobre [Arquitetura em Cascata vs Speech-to-Speech](/blog/arquitetura-cascata-vs-speech-to-speech) que explica como escolher entre esse pipeline e um único modelo speech-to-speech.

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

## Passo 3: Dê a cada etapa sua parcela de tempo

Agora que temos a lista, é hora de dividir nossos 800 ms entre as etapas.

Esses números servem apenas para facilitar o entendimento. Os valores reais dependem dos modelos, do hardware e da localização dos nossos servidores. Veja um exemplo de orçamento abaixo:

| Etapa | Orçamento |
| --- | --- |
| Rede (ida) | 50 ms |
| Endpointing | 200 ms |
| Texto final do STT | 100 ms |
| Time to first token do LLM | 300 ms |
| Time to first audio do TTS | 100 ms |
| Rede (volta) | 50 ms |
| **Total** | **800 ms** |

Aqui podemos observar alguns pontos importantes.

Primeiro, o LLM recebe a maior fatia, 300 ms, porque elaborar uma resposta é o trabalho mais pesado de todo o pipeline. Mas esse não é o tempo para escrever a resposta inteira — é apenas o tempo para produzir o primeiro token. O restante da resposta continua sendo gerado enquanto o usuário já está ouvindo o começo.

Segundo, a etapa de endpointing recebe a segunda maior fatia. O agente gasta uma parte considerável do orçamento apenas esperando, para ter certeza de que o usuário realmente terminou de falar.

Terceiro, o STT recebe apenas 100 ms. Isso é possível porque um modelo de STT em streaming já vem convertendo a fala em texto enquanto o usuário ainda estava falando. Quando o usuário para, o modelo precisa apenas finalizar as últimas palavras.

Uma boa forma de dividir o orçamento é começar pelas etapas que não conseguimos alterar muito, como a rede, e depois distribuir o restante entre as etapas que controlamos.

## Passo 4: Meça os números reais

Um orçamento no papel não serve de nada se não medirmos o que realmente acontece.

Portanto, precisamos registrar um timestamp na fronteira de cada etapa, em cada turno de cada conversa. Depois, podemos comparar o tempo real de cada etapa com o seu orçamento.

Temos um artigo detalhado sobre [Observabilidade em Agentes de IA](/blog/observabilidade-em-agentes-de-ia) que explica como traces, spans e métricas registram esse tipo de dado passo a passo.

Vamos ver o código de uma versão simples disso abaixo:

```python
import time

BUDGET_MS = {
    "endpointing": 200,
    "stt": 100,
    "llm_first_token": 300,
    "tts_first_audio": 100,
}

marks = {}

def mark(name):
    marks[name] = time.monotonic() * 1000

def report():
    stages = ["user_stopped", "endpointing", "stt", "llm_first_token", "tts_first_audio"]
    for prev, curr in zip(stages, stages[1:]):
        spent = marks[curr] - marks[prev]
        status = "OK" if spent <= BUDGET_MS[curr] else "OVER BUDGET"
        print(f"{curr}: {spent:.0f} ms (budget {BUDGET_MS[curr]} ms) {status}")
```

Aqui, fizemos o seguinte:

- `BUDGET_MS` guarda o orçamento de cada etapa que roda no nosso servidor.
- `mark()` salva o instante atual em milissegundos quando uma etapa termina. Chamamos `mark("user_stopped")` no momento em que a fala do usuário cessa no áudio, `mark("endpointing")` quando o agente decide que o turno acabou, `mark("stt")` quando o texto final está pronto, e assim por diante.
- `report()` calcula o tempo gasto entre cada par de marcações e compara o valor com o orçamento.

O resultado impresso será algo parecido com isto:

```text
endpointing: 210 ms (budget 200 ms) OVER BUDGET
stt: 85 ms (budget 100 ms) OK
llm_first_token: 520 ms (budget 300 ms) OVER BUDGET
tts_first_audio: 95 ms (budget 100 ms) OK
```

Agora conseguimos enxergar exatamente qual etapa está consumindo mais do que sua parcela. Neste exemplo, o LLM é o maior problema, passando 220 ms do orçamento.

**Nota:** As etapas de rede são difíceis de medir apenas pelo lado do servidor. Para capturá-las, também precisamos registrar o tempo no dispositivo do usuário ou medir a latência voice-to-voice completa em uma chamada de teste que grava os dois lados.

### Olhe para as respostas lentas, não apenas para as normais

Uma única medição não basta. Cada turno leva uma quantidade diferente de tempo.

Por isso, analisamos **percentis**:

- **p50** é o tempo abaixo do qual metade das respostas permanece. Ele nos mostra o caso normal.
- **p95** é o tempo abaixo do qual 95 em cada 100 respostas permanecem. Ele nos mostra os casos lentos.

Digamos que nosso p50 seja 750 ms, mas nosso p95 seja 2000 ms. Isso significa que 5 em cada 100 respostas levam 2 segundos ou mais. Em uma ligação longa com muitos turnos, é muito provável que o usuário esbarre em várias dessas respostas lentas, e cada uma delas parece um silêncio longo e desconfortável.

Portanto, precisamos definir o orçamento também para o p95, e não apenas para o p50.

Outro ponto importante: somar o p95 de cada etapa não resulta no p95 exato do total, porque os momentos lentos de etapas diferentes nem sempre acontecem no mesmo turno. Por isso, também precisamos medir diretamente o tempo total voice-to-voice e acompanhar seu p95 separadamente.

Para estudar em profundidade Métricas de Performance de Inferência de LLMs, Monitoramento e Logging e os Números que Todo Engenheiro de IA Deve Conhecer, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Passo 5: Corte o maior atraso primeiro

Agora que sabemos qual etapa estourou o orçamento, vamos corrigi-la.

Sempre atacamos o maior número primeiro. Economizar 20 ms na rede não ajuda muito quando o LLM está 220 ms acima do limite.

Veja formas comuns de reduzir o tempo de cada etapa:

- **Endpointing:** use um [modelo de detecção de turno](/blog/deteccao-de-turno-silencio-vs-modelo) que entende quando uma frase está completa, em vez de esperar sempre por um silêncio longo. Isso permite que o agente responda antes quando o usuário claramente terminou.
- **STT:** use um modelo de STT em streaming, para que a maior parte do texto já esteja pronta antes de o usuário parar de falar.
- **LLM:** use um [modelo menor ou mais rápido](/blog/small-language-models-slms), mantenha o prompt enxuto, reutilize o processamento salvo da parte do prompt que se repete em todos os turnos ([prompt caching](/blog/prompt-caching-como-funciona)) e execute o modelo próximo ao usuário.
- **TTS:** use um [modelo de TTS em streaming](/blog/streaming-tts-sintese-de-voz) que comece a gerar áudio a partir da primeira frase curta, em vez de esperar pela resposta inteira.
- **Rede:** rode os servidores em uma região próxima aos usuários e mantenha a conexão aberta em vez de abrir uma nova a cada turno.

Depois de cada melhoria, medimos novamente. Em seguida, escolhemos o próximo maior gargalo e repetimos o processo. Esse ciclo continua até que o total permaneça abaixo da meta, inclusive no p95.

**Mantenha-se atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Como o streaming muda o orçamento

Vamos ver primeiro o jeito lento. Suponha que cada etapa espere a etapa anterior terminar completamente. Para fins de exemplo, os tempos ficariam assim:

- O agente espera um silêncio longo para ter certeza de que o usuário terminou: 800 ms
- O STT transcreve a gravação completa: 500 ms
- O LLM escreve a resposta inteira: 2000 ms
- O TTS transforma a resposta inteira em áudio: 1000 ms

O total chega a 4300 ms antes de o usuário ouvir qualquer coisa, e isso sem nem somar a rede.

Agora, vamos ver o jeito com streaming:

- O STT converte a fala em texto enquanto o usuário ainda está falando.
- Assim que o LLM produz a primeira frase curta, [ela já segue para o TTS](/blog/sentence-chunking-para-tts).
- Assim que o TTS produz o primeiro chunk de áudio, ele já segue para o usuário.
- Enquanto o usuário ouve a primeira frase, o LLM e o TTS continuam trabalhando nas frases seguintes.

Dessa forma, as etapas se sobrepõem. Elas funcionam como uma linha de montagem, e não como uma fila em que todos esperam a pessoa da frente terminar completamente.

É por isso que nosso orçamento contabiliza apenas o **primeiro** token do LLM e o **primeiro** chunk do TTS. Na prática, o TTS precisa de uma pequena frase para começar, então os primeiros tokens também precisam sair rapidamente. O restante do trabalho acontece enquanto o usuário já está ouvindo, de modo que não adiciona tempo de espera.

Temos um artigo detalhado sobre [por que o time-to-first-audio importa mais do que o tempo total de resposta](/blog/time-to-first-audio-agentes-voz) que explora isso de ponta a ponta.

## Como as chamadas de ferramentas entram no orçamento

Muitos agentes de voz em IA precisam consultar informações no meio de uma resposta. Por exemplo, um agente de suporte precisa verificar o status de um pedido.

Nesse cenário, o LLM [recomenda uma ferramenta e sua entrada](/blog/function-calling-em-llms-como-funciona), como "verificar status do pedido 1234". Em seguida, o agente (nosso código) executa essa ferramenta, obtém o resultado e devolve o retorno ao LLM. Somente então o LLM consegue escrever a resposta final.

Isso adiciona novas etapas ao pipeline:

- O tempo do LLM para gerar a solicitação da ferramenta
- O tempo para a ferramenta executar, como uma consulta ao banco de dados ou a um serviço externo
- Uma segunda chamada ao LLM para transformar o resultado em resposta falada

Essas etapas podem acrescentar desde algumas centenas de milissegundos até vários segundos, empurrando a resposta muito além da nossa meta de 800 ms.

Portanto, precisamos tratar chamadas de ferramentas com um orçamento próprio. As abordagens mais comuns são:

- Manter as ferramentas rápidas e definir um timeout para que uma [ferramenta lenta](/blog/chamadas-lentas-ferramentas-agentes-voz) não congele a conversa.
- Permitir que o agente diga uma [frase curta antes](/blog/filler-phrases-latencia-agentes-voz), como "Deixa eu verificar isso para você.", enquanto a ferramenta roda em segundo plano. O usuário ouve algo dentro do orçamento e a conversa não cai no silêncio.
- Carregar os dados frequentemente necessários logo no início da ligação, evitando que uma chamada de ferramenta seja necessária durante o turno.

Para dominar o Uso de Ferramentas em Agentes, Arquitetura de Agentes e Design de um Agente de Voz em IA em Tempo Real, além de construir um AI Coding Agent do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O trade-off que precisamos aceitar

A etapa de endpointing carrega um trade-off difícil.

Se o agente espera bastante antes de responder, ele raramente corta o usuário. Mas toda resposta parece lenta.

Se o agente espera apenas um tempo bem curto, toda resposta parece rápida. Mas ele começa a [cortar as pessoas](/blog/por-que-agentes-de-voz-cortam-usuarios) quando elas [fazem uma pausa para pensar](/blog/pausas-longas-em-agentes-de-voz) no meio de uma frase.

Portanto, não podemos reduzir a parcela de endpointing o quanto quisermos. Precisamos encontrar a menor espera que ainda não interrompa as pessoas com frequência demais, medindo a latência e a taxa de interrupções em conjunto.

A mesma lógica vale para a etapa do LLM. Um modelo maior geralmente entrega respostas melhores, mas demora mais para produzir o primeiro token. Um modelo menor é mais rápido, mas costuma cometer mais erros. O orçamento de latência torna essa decisão transparente, pois agora sabemos exatamente quantos milissegundos podemos nos dar ao luxo de gastar em qualidade.

Agora ficou claro como construir um orçamento de latência para um agente de voz em IA, como dividi-lo entre todas as etapas e como manter a resposta inteira abaixo da meta.

## Perguntas Frequentes

### O que é latência voice-to-voice?

Latência voice-to-voice é o tempo decorrido entre o momento em que paramos de falar e o momento em que ouvimos o agente de voz em IA começar a responder. O relógio inicia quando o usuário para de falar e para quando o primeiro som da resposta chega ao ouvido do usuário. Ele não para quando a resposta completa está pronta.

### Qual etapa consome a maior fatia do orçamento de latência de um agente de voz em IA?

O LLM normalmente consome a maior fatia, porque pensar na resposta é o trabalho mais pesado de todo o pipeline. No nosso orçamento de exemplo de 800 ms, o LLM recebe 300 ms — mas apenas para produzir o primeiro token, não a resposta completa. A espera de endpointing ocupa a segunda maior fatia.

### Por que devemos acompanhar a latência p95 e não apenas a p50?

Devemos acompanhar o p95 porque o p50 mostra apenas o caso normal, enquanto o p95 revela as respostas lentas. Se o p50 é de 750 ms mas o p95 é de 2000 ms, então 5 em cada 100 respostas demoram 2 segundos ou mais. Em uma chamada longa, é muito provável que o usuário enfrente vários desses silêncios desconfortáveis.

### Podemos somar o p95 de cada etapa para obter o p95 do total?

Não. Somar o p95 de cada etapa não fornece o p95 exato do total, porque os picos de lentidão de etapas diferentes nem sempre ocorrem no mesmo turno. Portanto, também precisamos medir o tempo total voice-to-voice diretamente e acompanhar seu p95 de forma independente.

### Como medimos a parte de rede da latência?

As etapas de rede são difíceis de medir apenas pelo servidor. Para capturá-las, também precisamos registrar o tempo no dispositivo do usuário ou medir o tempo completo voice-to-voice por meio de uma chamada de teste que grave ambos os lados.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/voice-agent-latency-budget).
