---
title: "Muletas Conversacionais (Filler Phrases): como mascarar latência em agentes de voz"
description: "Descubra como muletas conversacionais preenchem o silêncio em agentes de voz com falas curtas e naturais enquanto a resposta real é preparada."
slug: filler-phrases-latencia-agentes-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/filler-phrases-in-voice-agents.webp
imageCaption: "Uso de muletas conversacionais para reduzir a latência percebida em agentes de voz durante chamadas de ferramentas"
comments: true
---

Muletas conversacionais (*filler phrases*) escondem a latência em um agente de voz preenchendo o silêncio com uma fala curta e natural, como "Deixe-me verificar isso para você", enquanto o agente ainda está trabalhando na resposta real — assim, o usuário ouve um retorno imediato em vez de esperar em silêncio.

Neste artigo, vamos aprender como as muletas conversacionais escondem a latência em um agente de voz. Também veremos por que o silêncio incomoda tanto em uma ligação de voz, o que é uma muleta conversacional, quando o agente decide dizer uma, as diferentes maneiras de produzi-la, como ela se encaixa na memória da conversa, o que fazer quando o usuário interrompe essa fala e onde ela ajuda e onde atrapalha.

Vamos abordar os seguintes tópicos:

- O problema: o silêncio em uma ligação de voz
- O que é uma muleta conversacional (filler phrase)?
- Como uma muleta conversacional esconde a latência
- Quando o agente deve dizer uma muleta conversacional?
- Formas de produzir uma muleta conversacional
- Adicionando a muleta conversacional à memória da conversa
- Lidando com uma interrupção durante uma muleta conversacional
- Onde as muletas conversacionais ajudam e onde atrapalham

## O problema: o silêncio em uma ligação de voz

Antes de mergulhar nas muletas conversacionais, precisamos entender o problema que elas resolvem.

Um [agente de voz](/blog/system-design-agente-de-voz-tempo-real) é um agente de IA com o qual conversamos por voz e que responde também por voz. A maioria dos agentes de voz funciona como um [pipeline de três etapas](/blog/arquitetura-cascata-vs-speech-to-speech):

- **Speech-to-Text (STT):** Transforma o que o usuário disse em texto.
- **LLM (Large Language Model):** Lê esse texto e decide a resposta.
- **Text-to-Speech (TTS):** Transforma o texto da resposta de volta em voz.

Cada etapa consome um tempo. O tempo de espera entre o momento em que o usuário para de falar e o momento em que o agente começa a falar é chamado de **[latência](/blog/latencia-voice-to-voice-como-medir)**.

Em uma conversa humana normal, o intervalo entre uma pessoa terminar de falar e a outra começar é muito curto. Pesquisas sobre conversas em diversos idiomas identificaram que esse intervalo costuma ficar em torno de 200 milissegundos, ou seja, um quinto de segundo.

Agora, suponha que o usuário pergunte:

"Qual é o status do meu pedido número 4521?"

Para responder a isso, o agente não pode responder de cabeça. Ele precisa [chamar uma ferramenta](/blog/function-calling-em-llms-como-funciona) (*tool*), o que significa que o nosso código precisa consultar o pedido em um banco de dados ou acionar outro serviço. O LLM recomenda a ferramenta e seus parâmetros de entrada, e o nosso código a executa. Essa consulta pode levar um segundo, dois segundos ou até mais.

Assim, a linha do tempo fica da seguinte forma:

```text
Usuário para de falar
        ↓
STT finaliza o texto
        ↓
LLM decide consultar o pedido
        ↓
Chamada de ferramenta executa (cerca de 2 segundos)
        ↓
LLM escreve a resposta
        ↓
TTS fala a resposta
```

Durante todo esse tempo, o usuário não ouve nada. Em uma chamada telefônica, dois ou três segundos de silêncio parecem uma eternidade. O usuário começa a pensar:

- "Será que me ouviu?"
- "A ligação caiu?"
- "Devo repetir o que disse?"

Então o usuário diz "Alô?" justamente no instante em que o agente começa a falar. Agora ambos estão falando um por cima do outro e a conversa se quebra.

Esse silêncio é o verdadeiro problema. Nem sempre conseguimos eliminar o tempo de espera, porque a chamada de ferramenta precisa do seu próprio tempo para concluir. Porém, podemos mudar o que o usuário ouve durante esse intervalo.

É aqui que a muleta conversacional entra em cena.

## O que é uma muleta conversacional (filler phrase)?

**Uma muleta conversacional (*filler phrase*) é uma fala curta e natural que um agente de voz pronuncia enquanto ainda está preparando a resposta real, evitando deixar o usuário no silêncio.**

Alguns exemplos comuns:

- "Deixe-me verificar isso para você."
- "Um momento, por favor."
- "Claro, deixe-me abrir o seu pedido."
- "Só um instante enquanto consulto essa informação."

Imagine que ligamos para uma central de atendimento ao cliente e perguntamos a um atendente humano sobre o nosso pedido. O atendente não fica mudo enquanto digita no computador. Ele diz "Claro, deixe-me verificar isso para você" e só então digita. Nós aguardamos tranquilamente porque sabemos que alguém está cuidando da nossa solicitação.

Um agente de voz faz exatamente a mesma coisa com uma muleta conversacional.

## Como uma muleta conversacional esconde a latência

A melhor maneira de entender isso é analisando um exemplo.

Suponha que a resposta completa para a pergunta sobre o pedido leve 3.000 milissegundos para começar sem nenhuma muleta conversacional.

**Sem muleta conversacional:**

```text
0 ms       Usuário para de falar
           (silêncio)
3.000 ms   Agente: "Seu pedido 4521 saiu para entrega."
```

O usuário fica em silêncio por 3 segundos.

**Com muleta conversacional:**

```text
0 ms       Usuário para de falar
800 ms     Agente: "Claro, deixe-me verificar isso para você."
           (chamada de ferramenta continua rodando em segundo plano)
3.000 ms   Agente: "Seu pedido 4521 saiu para entrega."
```

Aqui podemos notar que a resposta real continua chegando aos 3.000 milissegundos. O trabalho total não ficou nada mais rápido. No entanto, o usuário ouve o agente começar a responder já aos 800 milissegundos. Para fins deste exemplo, esses 800 milissegundos cobrem três etapas: o agente [confirma que o usuário terminou de falar](/blog/turn-taking-em-agentes-de-voz), o STT converte a fala em texto e o LLM decide consultar o pedido.

Aqui, precisamos compreender que existem dois tipos de latência:

- **Latência real (*actual latency*):** o tempo até a resposta verdadeira ficar pronta. A muleta conversacional não altera esse valor.
- **Latência percebida (*perceived latency*):** o [tempo até o usuário ouvir algo](/blog/time-to-first-audio-agentes-voz) que demonstre que o agente está trabalhando. A muleta conversacional reduz drasticamente esse número.

A muleta conversacional também leva tempo para ser falada. "Claro, deixe-me verificar isso para você" leva cerca de 2 segundos para ser dita em voz alta em uma velocidade normal de fala. Assim, enquanto o agente pronuncia essa frase, a chamada de ferramenta roda simultaneamente.

No nosso exemplo, a muleta conversacional toca aproximadamente dos 800 milissegundos aos 2.800 milissegundos, e a resposta real começa aos 3.000 milissegundos.

Ou seja, o tempo gasto falando a muleta conversacional se sobrepõe ao tempo gasto na chamada de ferramenta, e a lacuna de silêncio após a muleta encolhe para apenas cerca de 200 milissegundos.

É assim que uma muleta conversacional esconde a latência. Ela não elimina a espera; ela preenche a espera com fala.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para funções como:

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School foi desenhado para levar você até lá.

## Quando o agente deve dizer uma muleta conversacional?

Agora, a próxima grande pergunta é: o agente deve dizer uma muleta conversacional antes de toda resposta?

A resposta é não.

Se o usuário disser "Oi" e o agente responder "Um momento, por favor" antes de dizer "Olá", vai soar estranho. Para uma pergunta simples, a resposta já é rápida por natureza, e uma muleta conversacional só acrescenta conversa desnecessária.

Portanto, precisamos de uma regra para decidir quando usá-la. Existem dois gatilhos comuns.

**Gatilho 1: Dizer quando uma chamada de ferramenta começar.**

Sabemos que uma chamada de ferramenta costuma ser lenta. Então, no instante em que o LLM recomenda uma ferramenta, como `get_order_status`, nosso código reproduz uma muleta conversacional e executa a ferramenta ao mesmo tempo.

Podemos escrever a lógica da seguinte maneira:

```python
import asyncio

async def on_tool_call(tool_name, tool_args):
    filler_task = asyncio.create_task(speak("Deixe-me verificar isso para você."))
    result = await run_tool(tool_name, tool_args)
    await filler_task
    return result
```

Aqui, `speak` envia a frase para o TTS e a reproduz, enquanto `run_tool` executa a ferramenta. Iniciamos a reprodução da muleta conversacional como uma tarefa separada para que ela não bloqueie a chamada da ferramenta. Em seguida, executamos a ferramenta. Antes de retornar o resultado, aguardamos a conclusão da muleta conversacional, garantindo que a resposta real não a corte pela metade.

Em um agente real, reproduzimos a muleta conversacional apenas para ferramentas que sabemos serem lentas. Uma ferramenta que responde em 100 milissegundos não precisa disso.

**Gatilho 2: Dizer quando a espera ultrapassar um limite de tempo.**

Às vezes, não sabemos de antemão se a resposta será lenta. Nesse caso, iniciamos um temporizador (*timer*) quando o usuário para de falar. Se a primeira parte da resposta real não chegar dentro de um prazo definido — por exemplo, 1.000 milissegundos —, reproduzimos uma muleta conversacional.

Podemos escrever a lógica assim:

```python
async def reply(user_text):
    answer_task = asyncio.create_task(generate_answer(user_text))
    try:
        answer = await asyncio.wait_for(asyncio.shield(answer_task), timeout=1.0)
    except asyncio.TimeoutError:
        await speak("Um momento, por favor.")
        answer = await answer_task
    await speak(answer)
```

Aqui vemos que, se a resposta chegar em até 1 segundo, o usuário nunca ouve a muleta conversacional. Ela só toca quando a resposta atrasa. Usamos `asyncio.shield` para que o timeout não cancele a resposta real enquanto ela ainda está sendo preparada.

Alguns pontos importantes:

- Para facilitar o entendimento, esse código aguarda a resposta completa. Em um agente real, a resposta é enviada em [streaming](/blog/token-streaming-em-llms), e o temporizador espera apenas pela primeira parte dela.
- O limite de tempo precisa ser escolhido com cuidado. Se for curto demais, o agente dirá uma muleta conversacional até em respostas rápidas. Se for longo demais, o usuário já terá ficado em silêncio antes de a muleta começar.

Também podemos combinar os dois gatilhos: acionar a muleta conversacional sempre que começar uma chamada de ferramenta lenta e manter um temporizador como rede de segurança para todo o resto.

Agora, voltemos ao assunto principal.

## Formas de produzir uma muleta conversacional

Agora, vamos entender de onde vem o áudio da muleta conversacional. Existem três opções comuns.

**Opção 1: Áudio pré-gravado.**

Geramos o áudio de um pequeno conjunto de muletas conversacionais uma única vez, antes de qualquer chamada começar, e salvamos esses arquivos. Durante a ligação, reproduzimos o áudio salvo.

- **Vantagem:** Toca quase instantaneamente, pois não existe etapa de TTS naquele momento.
- **Desvantagem:** Soa sempre igual e não consegue mencionar nada específico sobre a pergunta do usuário.

**Observação:** O áudio pré-gravado precisa usar exatamente a mesma voz do agente. Se a muleta conversacional vier em uma voz e a resposta em outra, o usuário percebe na hora.

**Opção 2: Gerado por TTS a partir de uma lista fixa.**

Mantemos uma lista de muletas conversacionais em texto, escolhemos uma e enviamos ao TTS durante a chamada.

- **Vantagem:** Podemos alterar a lista facilmente e a voz sempre combina perfeitamente.
- **Desvantagem:** Adiciona um pequeno atraso do TTS antes que a muleta comece a tocar.

**Opção 3: Gerado pelo próprio LLM.**

Instruímos o LLM em [seu system prompt](/blog/system-prompt-para-agentes-de-voz) a dizer uma frase curta antes de chamar uma ferramenta. Por exemplo: "Antes de chamar uma ferramenta, diga ao usuário em uma frase curta o que você está prestes a fazer." Essa frase curta antes da chamada de ferramenta costuma ser chamada de **preâmbulo** (*preamble*).

Também devemos instruir o LLM a descrever a ação que está realizando, variar a escolha de palavras entre os turnos e pular o preâmbulo em respostas diretas e chamadas rápidas de ferramentas.

Assim, na pergunta sobre o pedido, o próprio LLM primeiro escreve "Claro, deixe-me consultar o pedido 4521 para você" e só então recomenda a ferramenta.

- **Vantagem:** A muleta conversacional se encaixa exatamente na pergunta, soando muito mais natural.
- **Desvantagem:** Demora mais para começar do que o áudio pré-gravado, pois espera tanto pelo LLM quanto pelo TTS. Além disso, o LLM nem sempre segue a instrução à risca.

Veja na tabela abaixo as diferenças entre essas três opções para decidir qual se encaixa melhor no seu caso de uso:

| Opção | Velocidade para começar | Soa específica | Controle |
| --- | --- | --- | --- |
| Áudio pré-gravado | Mais rápida | Não | Total |
| TTS a partir de lista fixa | Rápida | Não | Total |
| Gerada pelo LLM | Mais lenta | Sim | Parcial |

Mais um ponto a observar: nas Opções 1 e 2, precisamos manter várias muletas conversacionais diferentes e alterná-las. Se o agente disser "Deixe-me verificar isso para você" cinco vezes na mesma ligação, vai soar como uma máquina. Uma regra simples é nunca repetir a mesma muleta conversacional duas vezes seguidas.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Adicionando a muleta conversacional à memória da conversa

Agora, vamos entender por que o agente precisa se lembrar da própria muleta conversacional.

Nosso código mantém um [histórico da conversa](/blog/memoria-em-agentes-de-ia), isto é, uma lista de tudo o que o usuário disse e de tudo o que o agente disse. Enviamos esse histórico ao LLM toda vez que precisamos da próxima resposta.

Agora, suponha que o agente reproduziu "Deixe-me verificar isso para você." usando áudio pré-gravado, mas o nosso código nunca adicionou essa frase ao histórico. O LLM não sabe que já disse isso. Como resultado, sua próxima resposta pode começar novamente com "Deixe-me verificar isso para você." O usuário ouve a mesma frase duas vezes:

"Deixe-me verificar isso para você. ... Deixe-me verificar isso para você. Seu pedido saiu para entrega."

Para resolver isso, devemos adicionar a muleta conversacional ao histórico como uma mensagem do assistente, assim:

```python
history.append({ "role": "assistant", "content": "Deixe-me verificar isso para você." })
```

Aqui estamos informando ao LLM que o agente já pronunciou essa frase. Agora, o LLM continua a partir dali e entrega a resposta real sem repetir a muleta conversacional.

Quando o próprio LLM escreve o preâmbulo, como na Opção 3, a frase já faz parte da sua própria saída. Portanto, esse passo é essencial principalmente para a Opção 1 e a Opção 2.

Para aprender sobre Memória em Agentes, Uso de Ferramentas em Agentes e como projetar um Agente de Voz em IA em Tempo Real de ponta a ponta, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Lidando com uma interrupção durante uma muleta conversacional

Agora, suponha que o agente comece a dizer "Deixe-me verificar isso para você", e o usuário [interrompa](/blog/o-que-e-barge-in-agentes-de-voz) (*barge-in*) dizendo: "Na verdade, é o pedido 4522."

O agente precisa tratar a muleta conversacional exatamente como qualquer outra fala sua:

- Parar imediatamente de reproduzir a muleta conversacional.
- Cancelar a chamada de ferramenta que está rodando para o pedido errado, caso ainda não tenha terminado.
- Manter no histórico apenas a parte da muleta conversacional que o usuário realmente ouviu.
- Ouvir a nova solicitação e recomeçar.

## Onde as muletas conversacionais ajudam e onde atrapalham

As muletas conversacionais ajudam muito, mas também têm um custo. Vamos ver os dois lados.

**Onde ajudam:**

- Chamadas de ferramentas, como consultar um pedido, agendar um horário ou verificar saldo de conta.
- Etapas longas de raciocínio, em que o LLM precisa de mais tempo antes de iniciar a resposta.
- Ligações telefônicas, onde o silêncio faz o usuário achar que a chamada caiu.

**Onde atrapalham:**

- Respostas rápidas. Uma muleta conversacional antes de uma resposta instantânea apenas atrasa a resposta real.
- Excesso de uso. Se toda resposta começar com "Um momento", o agente parecerá lento mesmo quando não for.
- Promessas erradas. Se a muleta disser "Vou reservar isso para você" e a reserva falhar em seguida, o usuário se sentirá enganado. Uma frase neutra como "Deixe-me verificar isso para você" é mais segura.
- Esperas muito longas. Uma muleta conversacional cobre bem uma espera de alguns segundos. Se a ferramenta demorar dez segundos, apenas uma frase não basta. O agente precisa emitir [outra atualização curta](/blog/chamadas-lentas-ferramentas-agentes-voz), como "Isso está levando um pouco mais de tempo do que o normal, obrigado por aguardar."

**Observação:** Uma muleta conversacional não substitui tornar o agente realmente rápido. Ainda precisamos [reduzir a latência real](/blog/orcamento-de-latencia-agentes-de-voz) sempre que possível, usando streaming, modelos mais velozes e ferramentas mais rápidas. A muleta conversacional cobre apenas a parcela da espera que não conseguimos eliminar.

Temos um artigo detalhado sobre [como a geração especulativa com LLM começa a responder antes de o usuário terminar](/blog/geracao-especulativa-agentes-de-voz) que apresenta outra forma de reduzir essa espera.

Agora compreendemos como as muletas conversacionais escondem a latência em um agente de voz, quando utilizá-las, como produzi-las, como lidar com interrupções e onde elas ajudam ou atrapalham.

## Perguntas Frequentes

### Uma muleta conversacional faz o agente de voz responder mais rápido?

Não. Uma muleta conversacional não faz a resposta real chegar mais cedo, pois a chamada de ferramenta ainda precisa do seu próprio tempo para concluir. Ela reduz apenas a latência percebida, que é o tempo até o usuário ouvir algo que mostre que o agente está trabalhando. A latência real — o tempo até a resposta verdadeira ficar pronta — permanece a mesma.

### O que é um preâmbulo (preamble) em um agente de voz?

Um preâmbulo (*preamble*) é uma frase curta que o próprio LLM diz antes de chamar uma ferramenta, como "Claro, deixe-me consultar o pedido 4521 para você." Obtemos esse comportamento instruindo o LLM no seu prompt a dizer uma frase curta sobre o que está prestes a fazer. Ele se encaixa perfeitamente na pergunta, mas demora mais para começar do que um áudio pré-gravado.

### Por que um agente de voz não deve repetir a mesma muleta conversacional?

Se o agente disser a mesma frase, como "Deixe-me verificar isso para você", várias vezes em uma mesma chamada, ele soa como uma máquina. Por isso, mantemos diversas muletas conversacionais diferentes e as alternamos. Uma regra simples é nunca repetir a mesma muleta conversacional duas vezes seguidas.

### O que um agente de voz deve dizer quando uma chamada de ferramenta demora muito?

Ele deve dar outra atualização curta. Uma única muleta conversacional cobre bem alguns segundos de espera, mas se a ferramenta levar dez segundos, ela não será suficiente. O agente pode dizer algo como "Isso está levando um pouco mais de tempo do que o normal, obrigado por aguardar" para que o usuário não fique no silêncio.

### Uma muleta conversacional deve prometer uma ação específica?

Não. É mais seguro usar uma frase neutra como "Deixe-me verificar isso para você." Se a muleta conversacional disser "Vou reservar isso para você" e a reserva acabar falhando, o usuário se sentirá enganado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/filler-phrases-in-voice-agents).
