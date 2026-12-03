---
title: "Loop de Agente de IA: como funciona o ciclo de execução autônoma"
description: "O Loop de Agente de IA é o código que executa o agente: consulta o LLM, roda a ação escolhida, devolve o resultado e repete o ciclo até concluir a tarefa."
slug: loop-de-agente-de-ia
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/ai-agent-loop.webp
imageCaption: "Diagrama do Loop de Agente de IA ilustrando o ciclo Pensar, Agir e Observar até atingir o objetivo."
comments: true
---

O Loop de Agente de IA (*AI Agent Loop*) é o trecho de código que executa um Agente de IA. Ele envia a situação atual para o LLM, executa a ação que o LLM escolhe, devolve o resultado e repete o processo até que a tarefa esteja concluída.

Neste artigo, vamos aprender tudo sobre o Loop de Agente de IA — o que ele é, por que um Agente de IA precisa dele, o ciclo pensar-agir-observar que o impulsiona, como o loop sabe quando parar e as formas mais comuns pelas quais esse loop falha.

Vamos abordar os seguintes tópicos:

- A Visão Geral
- O que é o Loop de Agente de IA?
- Por que um Agente de IA precisa de um Loop
- O Ciclo Pensar-Agir-Observar
- O Loop Passo a Passo
- O Loop em Código Real
- Chamadas Paralelas de Ferramentas em um Único Turno
- Como o Loop Sabe Quando Parar
- Falhas Comuns do Loop
- Resumo Rápido

## A Visão Geral

Antes de entrarmos nos detalhes, vamos entender a visão geral.

Um [Agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) é um sistema construído em torno de um LLM que não responde apenas uma vez e para. Ele continua trabalhando em um objetivo — pensando, executando ações, verificando resultados e pensando novamente — até que o objetivo seja alcançado. A parte que o mantém em movimento é o **Loop de Agente de IA**.

O Loop de Agente de IA é o motor de todo Agente de IA. É o código que envia o objetivo para o LLM, executa a ferramenta que o LLM escolhe, devolve o resultado e repete — de novo e de novo — até que a tarefa esteja completa.

Em palavras simples:

**Loop de Agente de IA = Pensar -> Agir -> Observar -> repetir até alcançar o objetivo.**

Pense no loop como o dia de trabalho de um novo estagiário. O estagiário não termina o trabalho inteiro de uma só vez. Ele lê a tarefa, decide o que fazer primeiro, executa, confere o resultado e decide o próximo passo. Ele repete isso o dia todo até terminar o trabalho. O Loop de Agente de IA é exatamente esse mesmo dia de trabalho — só que rodando em código, mais rápido e sem pausas.

Remova o loop, e o LLM só consegue responder a uma pergunta e parar. Adicione o loop, e o mesmo LLM se torna um agente capaz de concluir tarefas reais de múltiplas etapas.

## O que é o Loop de Agente de IA?

Agora que temos a visão geral, vamos defini-lo com clareza.

**O Loop de Agente de IA é o runtime — o trecho de código que realmente executa o agente.** Ele também é chamado de **loop agêntico** (*agentic loop*) ou simplesmente **loop de agente** (*agent loop*). Ele envia repetidamente a situação atual para o LLM, lê a ação que o LLM decidiu tomar, executa essa ação e devolve o resultado ao LLM para a próxima decisão.

Ele se chama loop porque literalmente executa em ciclo. Uma passagem pelo ciclo é chamada de **etapa** (*step*) ou **turno** (*turn*). Veja onde o loop fica posicionado no agente:

```text
+--------------------------------------------------+
|                       Loop                       |
|                                                  |
|   Instruções  --->  +-------+                    |
|                     |       |                    |
|   Memória     --->  |  LLM  | <--------+         |
|                     +-------+          |         |
|                         |              |         |
|                         | escolhe      | result. |
|                         v              |         |
|                     +------------+     |         |
|                     | Ferramentas| ----+         |
|                     +------------+               |
+--------------------------------------------------+
```

Aqui, podemos ver que o loop é a caixa externa. Ele envolve tudo — o LLM, as Instruções, a Memória e as Ferramentas. As Instruções e a Memória entram no LLM, o LLM escolhe uma ferramenta, a ferramenta retorna um resultado e esse resultado volta para o LLM. O loop é o que mantém esse ciclo girando continuamente.

Agora, aqui está a coisa mais importante para entender:

**O LLM não chama ferramentas por conta própria. O loop é quem faz isso.** O LLM apenas decide qual ferramenta usar e quais entradas passar. O loop é quem de fato executa a ferramenta e devolve o resultado. O LLM é o cérebro. O loop é o runtime que transforma as decisões do cérebro em ações reais.

Portanto, o loop entra em cena no momento em que uma tarefa é grande demais para ser resolvida em uma única chamada ao LLM.

Projetar esse loop de forma intencional — quantos turnos ele recebe, o que é carregado adiante e quando ele deve parar — chama-se [Loop Engineering](/blog/loop-engineering-em-ia), e temos um artigo detalhado explicando esse conceito em profundidade.

## Por que um Agente de IA precisa de um Loop

Agora surge uma pergunta natural: por que precisamos de um loop? Por que não simplesmente perguntar ao LLM uma única vez e pronto?

Existem dois motivos sólidos.

**Motivo 1: Uma única chamada ao LLM não consegue concluir uma tarefa de múltiplas etapas.** Suponha que a tarefa seja "Encontre para mim o voo mais barato para Nova Délhi amanhã." O LLM não consegue responder isso apenas com o próprio conhecimento — ele precisa pesquisar dados de voos em tempo real, ler os resultados, comparar os preços e então escolher o mais barato. São várias etapas, e cada etapa depende do resultado da etapa anterior. Uma única chamada não dá conta disso. O loop é o que permite ao LLM dar um passo, ver o resultado e então dar o próximo passo.

**Motivo 2: O LLM é stateless (sem estado).** Isso surpreende muita gente. O LLM não lembra de nada entre uma chamada e outra. Toda vez que o chamamos, ele começa do zero, sem memória da chamada anterior. Então, como o agente acompanha o progresso ao longo de várias etapas?

A resposta é o loop. A cada turno, o loop envia o **histórico completo até o momento** de volta para o LLM — o objetivo original, cada ferramenta que o LLM escolheu e cada resultado que voltou. Esse histórico crescente é a memória de curto prazo do agente, e o loop é o responsável por carregá-lo de um turno para o seguinte. Sem o loop mantendo esse histórico e reenviando-o, o LLM esqueceria tudo após cada chamada.

Em palavras simples:

**O LLM é o cérebro, mas não tem memória própria e só consegue pensar uma vez por chamada. O loop dá a ele memória entre chamadas e permite que ele pense repetidamente até o trabalho estar concluído.**

É por isso que o loop não é opcional. Ele é a peça que transforma um LLM de resposta única em um agente capaz de cumprir objetivos. Para se aprofundar em como o agente armazena e reutiliza esse histórico, temos um artigo detalhado sobre [Memória em Agentes de IA](/blog/memoria-em-agentes-de-ia).

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estes cargos:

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

## O Ciclo Pensar-Agir-Observar

Agora, vamos dar um zoom em um único turno do loop. Todo turno, não importa o quão complexo seja o agente, segue o mesmo ciclo de três tempos. Vamos decodificar cada tempo.

**1. Pensar (*Think*).** O loop envia o objetivo, as instruções, a lista de ferramentas e o histórico completo para o LLM. O LLM lê tudo isso e decide a próxima ação — seja "use esta ferramenta com estas entradas" ou "terminei, aqui está a resposta final". Essa decisão é o tempo de pensar. Todo o raciocínio acontece aqui, dentro do LLM.

**2. Agir (*Act*).** Se o LLM escolheu uma ferramenta, o loop executa essa ferramenta com as entradas fornecidas pelo LLM — ele pesquisa na web, executa a consulta, chama a API, seja o que for que a ferramenta faça. Esse é o tempo de agir. Lembre-se: quem age é o loop, não o LLM.

**3. Observar (*Observe*).** A ferramenta retorna um resultado. O loop pega esse resultado e o adiciona ao histórico como uma **observação** (*observation*), enviando em seguida todo o histórico de volta ao LLM no próximo turno. Esse é o tempo de observar. A observação é como o LLM descobre o que aconteceu quando a ação escolhida foi executada.

Então o ciclo se repete. Pensar, agir, observar. Pensar, agir, observar. A cada turno, o LLM sabe um pouco mais do que no turno anterior, porque a observação do turno anterior agora faz parte do histórico. O agente vai se aproximando do objetivo, um turno de cada vez.

> Pensar -> Agir -> Observar é o batimento cardíaco de todo Agente de IA.

Essa é a ideia central por trás do padrão de agente mais comum, o [Agente ReAct](/blog/agente-react-como-funciona), em que "ReAct" significa *Reason and Act* (Raciocinar e Agir). Mas o ciclo é maior do que qualquer padrão específico — todo loop de agente é alguma versão de pensar, agir e observar.

Para dominar o loop de agente, uso de ferramentas e arquitetura de agentes em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O Loop Passo a Passo

Agora, vamos encaixar o ciclo no quadro completo. Veja o formato do Loop de Agente de IA abaixo:

```text
   +--------------------+
   | Objetivo do Usuário|
   +--------------------+
             |
             v
   +--------------------+        +-------------+
   |        LLM         |------->| Ferramenta  |
   | (decide:           |        +-------------+
   |  escolher uma      |               |
   |  ferramenta ou     |               v
   |  retornar a        |        +-------------+
   |  resposta final)   |<-------| Observação  |
   +--------------------+        +-------------+
             |
             | quando o objetivo é alcançado
             v
   +--------------------+
   |   Resposta Final   |
   +--------------------+
```

O objetivo entra pelo topo. O LLM o analisa e decide uma de duas coisas — qual ferramenta o loop deve chamar em seguida ou a resposta final diretamente. Quando o LLM escolhe uma ferramenta, o loop a executa e produz uma observação, que é devolvida ao LLM. O LLM então decide novamente. Esse pequeno laço entre o LLM, a Ferramenta e a Observação continua rodando até que o LLM decida que o objetivo foi alcançado e retorne a resposta final.

A melhor maneira de aprender isso é com um exemplo. Suponha que o usuário dê ao agente este objetivo: "Encontre para mim os 3 voos diretos mais baratos para Nova Délhi amanhã por menos de 8000 rúpias."

Veja o que acontece em cada turno do loop:

**Passo 1:** O usuário fornece o objetivo ao agente — "Encontre para mim os 3 voos diretos mais baratos para Nova Délhi amanhã por menos de 8000 rúpias."

**Passo 2:** O loop envia o objetivo, as instruções e o histórico até o momento para o LLM.

**Passo 3:** O LLM pensa e decide a próxima ação. Por exemplo: "Primeiro preciso pesquisar voos." (Pensar)

**Passo 4:** O loop executa a ferramenta que o LLM solicitou — a ferramenta de busca de voos. (Agir)

**Passo 5:** A ferramenta retorna um resultado. O loop devolve esse resultado ao LLM como uma observação. (Observar)

**Passo 6:** O LLM lê a observação e decide a próxima ação. Talvez filtrar por preço. Talvez selecionar os 3 mais baratos. (Pensar novamente)

**Passo 7:** O loop executa a próxima ferramenta, e o ciclo se repete — pensar, agir, observar.

**Passo 8:** Quando o LLM decide que o objetivo foi alcançado, ele retorna uma resposta final ao usuário — "Pronto. Aqui estão os 3 voos diretos mais baratos — AI-123 por 6500 rúpias, IX-201 por 7200 rúpias e SG-312 por 7800 rúpias."

Aqui, podemos perceber que o fluxo não é fixo no código (*hardcoded*). O loop não sabe de antemão quantos turnos vai levar nem quais ferramentas vai usar. O LLM decide isso conforme avança, um turno por vez, com base no que observa. O loop apenas mantém o ciclo rodando.

Essa é a beleza do Loop de Agente de IA. Cada decisão vem do LLM. Cada ação é executada pelo loop. O histórico guarda o progresso. O loop mantém tudo funcionando junto até que o trabalho esteja pronto.

## O Loop em Código Real

Agora, chegamos a uma percepção importante:

**Se escrevermos um código que recebe a entrada, envia para um LLM, executa as ações e repete esse loop até a tarefa ser concluída — esse nosso trecho de código é um Agente de IA.**

O loop é só isso. Sem mágica. Sem caixa-preta. Apenas um ciclo, um LLM, algumas ferramentas e um histórico crescente — tudo conectado em código.

Vamos ver como o loop aparece em código Python real abaixo. Aqui, `call_llm` é qualquer função que envia as mensagens e a lista de ferramentas para o LLM da nossa escolha — Claude, GPT, Gemini ou qualquer outro — e retorna sua resposta. E `call_tool` é qualquer função que executa uma ferramenta pelo nome com os argumentos fornecidos e retorna o resultado. O código abaixo é independente de qualquer provedor específico.

```python
async def run_agent(user_goal, tools, max_steps=10):
    messages = [{"role": "user", "content": user_goal}]
    step = 0

    while True:
        if step >= max_steps:
            return "Reached step limit without completing the task."
        step += 1

        response = await call_llm(messages, tools)

        if response.is_done:
            return response.final_answer

        for tool_call in response.tool_calls:
            result = await call_tool(tool_call.name, tool_call.arguments)
            messages.append({
                "role": "tool",
                "name": tool_call.name,
                "content": str(result),
            })
```

Aqui, temos todo o Loop de Agente de IA em cerca de 20 linhas de Python. Vamos analisar as partes mais importantes:

- **O laço `while True`.** Esse é o próprio loop — o runtime do agente. Ele continua rodando até que o LLM diga que terminou ou até atingirmos o limite de etapas.
- **O limite de etapas.** Interrompemos a execução após `max_steps` turnos. Isso nos protege contra loops infinitos — uma das falhas mais comuns de loop, que vamos abordar em breve.
- **A chamada ao LLM (Pensar).** Enviamos o histórico completo da conversa junto com a lista de ferramentas. O `await` torna isso assíncrono — enquanto o LLM está pensando, nosso programa pode fazer outro trabalho.
- **A verificação de parada.** Se `response.is_done` for `True`, o LLM está nos dizendo "Terminei, aqui está a resposta final." Retornamos essa resposta e saímos do loop.
- **O ramo de chamada de ferramentas (Agir e Observar).** Se o LLM escolheu uma ou mais ferramentas, executamos cada uma com `call_tool` usando os argumentos informados pelo LLM e adicionamos o resultado em `messages` para que seja devolvido ao LLM no próximo turno.

Esse é o esqueleto completo de um Loop de Agente de IA — um laço `while`, uma chamada ao LLM dentro dele, uma verificação do sinal de parada e um ramo de chamada de ferramentas que devolve os resultados. Todo o resto que adicionamos por cima — memória de longo prazo, chamadas paralelas de ferramentas, retentativas, logs — é acabamento em torno desse loop central.

Note que `messages` é o histórico. Ele começa com o objetivo do usuário e, a cada turno, anexamos os resultados das ferramentas a ele. Essa é exatamente a memória de curto prazo de que falamos antes. O loop a mantém, a expande e a reenvia a cada turno, porque o LLM em si não lembra de nada.

Se você quiser construir um Agente de IA de Programação (*AI Coding Agent*) do zero, temos um programa completo sobre isso — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Chamadas Paralelas de Ferramentas em um Único Turno

Até agora, mostramos o loop executando uma ferramenta por turno. Mas o loop pode fazer mais.

LLMs modernos como Claude e GPT conseguem emitir múltiplas [chamadas de ferramentas](/blog/function-calling-em-llms-como-funciona) em um único turno. Por exemplo, se o agente precisar verificar o clima em três cidades, o LLM pode pedir todas as três buscas de uma vez, em vez de uma por vez. O loop pode então executar todas as três ferramentas em paralelo e devolver os três resultados juntos.

É por isso que, no código acima, percorremos `response.tool_calls` — pode haver mais de uma chamada. Um runtime real executa essas chamadas em paralelo para economizar tempo.

O formato do loop continua exatamente o mesmo — o LLM decide, as ferramentas executam, as observações voltam. A única diferença é que um único turno pode carregar mais de uma ação quando o LLM assim escolher. Executar ferramentas independentes em paralelo torna o agente mais rápido sem mudar a forma como o loop funciona.

O mesmo loop também alimenta agentes cujas ações não são chamadas de API, mas cliques e digitação em uma tela. Temos um artigo detalhado sobre [Como funcionam os Computer-Use Agents?](/blog/computer-use-agents-como-funcionam) que explica isso de ponta a ponta.

**Fique atualizado:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Como o Loop Sabe Quando Parar

Um loop que nunca para é um problema sério. Portanto, a próxima grande pergunta é: como o loop sabe quando parar?

Existem duas condições de parada, e um bom loop possui ambas.

**1. A parada natural — o LLM diz que terminou.** Essa é a forma normal de um loop encerrar. Em algum turno, o LLM olha para o histórico, decide que o objetivo foi alcançado e retorna uma resposta final em vez de escolher outra ferramenta. O loop percebe isso e encerra. No nosso código, essa é a verificação `if response.is_done`. Essa é a parada que queremos — o agente concluiu o trabalho.

**2. A parada de segurança — o limite de etapas.** E se o LLM nunca disser que terminou? Então ele continua escolhendo ferramentas para sempre. Para proteger contra isso, o loop conta seus turnos e encerra após um número máximo de etapas — a verificação `max_steps` no nosso código. Essa é uma rede de segurança, não o objetivo. Se o loop atinge esse limite com frequência, normalmente significa que as instruções ou as ferramentas precisam de ajustes.

Na prática, loops em produção adicionam mais algumas proteções além dessas duas:

- **Um orçamento de tempo** — parar se o agente estiver rodando por tempo demais.
- **Um orçamento de custo** — parar se o agente tiver gasto tokens demais ou dinheiro demais.
- **Uma interrupção humana** — permitir que uma pessoa pare o loop a qualquer momento.

**Nota:** a parada natural vem da decisão do LLM. A parada de segurança vem do nosso código. Devemos sempre ter ambas. Confiar que o LLM sempre vai parar por conta própria é arriscado — o limite de etapas é o que impede que um agente descontrolado rode para sempre.

O Claude Code é um agente real de programação que executa exatamente esse loop — reunir contexto, agir, verificar e repetir até a tarefa terminar. Temos um artigo detalhado sobre [como funciona o Claude Code](/blog/como-funciona-claude-code) que mostra esse processo de ponta a ponta.

## Falhas Comuns do Loop

O loop é simples, mas falha de maneiras específicas. Conhecer essas falhas nos ajuda a construir agentes mais confiáveis. Vamos decodificar cada uma delas.

**1. Loops infinitos.** O agente continua escolhendo ferramentas e nunca retorna uma resposta final. Sem uma proteção, o loop roda para sempre, queimando tempo e dinheiro.

**Como corrigir:** defina um limite rígido de etapas, como o `max_steps` no nosso código. Essa é a trava de segurança mais importante em qualquer loop.

**2. Ficar preso repetindo a mesma ação.** O agente chama a mesma ferramenta com as mesmas entradas repetidamente, obtém o mesmo resultado todas as vezes e nunca avança.

**Como corrigir:** detecte chamadas repetidas de ferramentas e envie uma nota clara de volta ao LLM, como "Você já tentou isso e obteve este resultado — tente uma abordagem diferente." Muitas vezes, instruções melhores também resolvem isso.

**3. Estouro de contexto (*context overflow*).** Como o loop reenvia o histórico completo a cada turno, esse histórico continua crescendo. Após muitos turnos, ele pode ficar grande demais para caber na [janela de contexto](/blog/engenharia-de-contexto-context-engineering) do modelo — a quantidade máxima de texto que o modelo consegue ler de uma só vez.

**Como corrigir:** [resuma turnos mais antigos](/blog/compactacao-de-contexto-llms) ou descarte observações obsoletas quando o histórico ficar longo, mantendo as informações mais úteis dentro da janela.

**4. Parada prematura.** É o oposto de um loop infinito. O agente retorna uma resposta final cedo demais, antes de a tarefa estar realmente concluída.

**Como corrigir:** deixe as instruções muito claras sobre [quando a tarefa está realmente concluída](https://outcomeschool.com/blog/ai-is-only-as-good-as-our-definition-of-done), para que o LLM não pare antes da hora.

**Muito importante:** Agentes de IA prontos para produção tratam, em grande parte, de lidar bem com essas falhas de loop. O caminho feliz — em que o loop roda alguns turnos e termina — é fácil. Os casos extremos são onde a engenharia de verdade acontece. Para aprender a medir sistematicamente resultado, trajetória e uso de ferramentas em Agentes de IA, temos um artigo detalhado sobre [Avaliação de Agentes de IA](/blog/avaliacao-de-agentes-de-ia).

Agora já entendemos o que é o Loop de Agente de IA, como ele funciona e como ele falha. Vamos encerrar com uma recapitulação rápida.

## Resumo Rápido

Vamos recapitular o que decodificamos:

- **Loop de Agente de IA = Pensar -> Agir -> Observar -> repetir até alcançar o objetivo.** É o runtime que mantém o agente em execução.
- **O loop é o motor.** Remova-o, e o LLM só consegue responder uma vez e parar. Adicione-o, e o LLM se torna um agente capaz de cumprir objetivos.
- **O LLM não chama ferramentas — o loop é quem chama.** O LLM apenas decide qual ferramenta usar. O loop a executa e devolve o resultado.
- **Dois motivos pelos quais o loop é necessário.** Uma única chamada ao LLM não conclui uma tarefa de múltiplas etapas, e o LLM é stateless — o loop carrega o histórico de um turno para o outro.
- **O ciclo de três tempos.** Pensar (o LLM decide), Agir (o loop executa a ferramenta), Observar (o resultado retorna). Repetir.
- **Duas condições de parada.** A parada natural (o LLM diz que terminou) e a parada de segurança (o limite de etapas). Tenha sempre ambas.
- **Falhas do loop.** Loops infinitos, ficar preso repetindo uma ação, estouro de contexto e parada prematura. Lidar com isso é o trabalho real.

O Loop de Agente de IA é um pequeno trecho de código — cerca de 20 linhas —, mas é a peça que transforma um LLM de resposta única em um sistema capaz de perseguir um objetivo por conta própria. Quando entendemos o loop, entendemos o coração de todo Agente de IA.

## Perguntas Frequentes

### O LLM lembra das etapas anteriores do loop de agente?

Não. O LLM é stateless e não lembra de nada entre chamadas. A cada turno, o loop envia o histórico inteiro de volta para o LLM, incluindo o objetivo, cada ferramenta que ele escolheu e cada resultado obtido. Esse histórico crescente é a memória de curto prazo do agente, e o loop é quem o carrega adiante.

### O Loop de Agente de IA é a mesma coisa que um Agente ReAct?

Não. ReAct é o padrão de agente mais comum construído sobre o ciclo pensar, agir e observar, em que ReAct significa *Reason and Act* (Raciocinar e Agir). Mas o ciclo é maior do que qualquer padrão isolado. Todo loop de agente é alguma versão de pensar, agir e observar.

### Quanto código é necessário para construir um Loop de Agente de IA?

O loop inteiro cabe em cerca de 20 linhas de Python. É basicamente um laço `while`, uma chamada ao LLM dentro dele, uma verificação do sinal de parada e um ramo que executa ferramentas e devolve os resultados. Memória de longo prazo, chamadas paralelas de ferramentas, retentativas e logs são incrementos ao redor desse núcleo.

### O que significa quando um agente vive atingindo o limite de etapas?

Normalmente significa que as instruções ou as ferramentas precisam de ajustes. O limite de etapas é uma rede de segurança, não o objetivo, e a forma normal de encerrar um loop é o LLM informar que terminou. Atingir o limite com frequência é um sinal de que o agente não está conseguindo alcançar o objetivo por conta própria.

### Por que um agente que roda por muito tempo fica sem contexto?

O loop reenvia o histórico completo a cada turno, então esse histórico continua crescendo. Após muitos turnos, ele pode ficar grande demais para caber na janela de contexto do modelo. Resolvemos isso resumindo turnos mais antigos ou descartando observações obsoletas, para que as informações mais úteis permaneçam na janela.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/ai-agent-loop).
