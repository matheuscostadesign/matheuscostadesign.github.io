---
title: "Estado da Conversa em Agentes de Voz: gerenciando chamadas longas e complexas"
description: "Saiba como agentes de voz gerenciam o estado em chamadas longas combinando estado estruturado, turnos recentes e resumo do histórico para o LLM."
slug: estado-da-conversa-agentes-de-voz
author: Matheus Costa
categories: "Agentes de Voz em IA"
image: /assets/images/posts/2026/12/fde/conversation-state-in-voice-agents.webp
imageCaption: "Arquitetura de gerenciamento do estado da conversa em agentes de voz para chamadas longas e complexas."
comments: true
---

Um agente de voz gerencia o estado da conversa ao longo de uma chamada longa mantendo um pequeno conjunto de fatos importantes em um estado estruturado, preservando apenas os turnos recentes palavra por palavra e transformando os turnos mais antigos em um resumo curto, de modo que o LLM sempre receba o que precisa sem que o histórico cresça indefinidamente.

Neste artigo, vamos aprender como um agente de voz gerencia o estado da conversa em uma chamada longa. Também vamos ver o que é o estado da conversa, por que uma chamada longa quebra a abordagem simples, como o agente recorta e resume turnos antigos, como mantém fatos em um estado estruturado, como acompanha o estágio da chamada e como mantém o estado seguro quando a ligação cai.

Vamos abordar os seguintes tópicos:

- O que é o estado da conversa?
- Como funciona a abordagem simples?
- Por que uma chamada longa quebra a abordagem simples?
- Abordagem 1: Manter apenas os turnos recentes
- Abordagem 2: Resumir os turnos mais antigos
- Abordagem 3: Manter os fatos importantes em um estado estruturado
- Acompanhando o estágio da chamada
- Mantendo pequenos os resultados das ferramentas
- Salvando apenas o que o usuário realmente ouviu
- Mantendo o estado seguro quando a chamada cai
- Juntando tudo

## O que é o estado da conversa?

**Estado da conversa é tudo o que o agente de voz precisa lembrar sobre a chamada até o momento para que sua próxima resposta faça sentido.**

Ele inclui:

- O que o usuário disse.
- O que o agente disse.
- Os fatos coletados até agora, como nome, ID do paciente e data da consulta.
- Os resultados de quaisquer [chamadas de ferramentas (tool calls)](/blog/function-calling-em-agentes-de-voz), como os horários livres buscados na agenda da clínica.
- O estágio da chamada, como "verify" (verificar quem está ligando) ou "booking" (encontrar um novo horário).

Digamos que ligamos para uma clínica e conversamos com um [agente de voz](/blog/system-design-agente-de-voz-tempo-real). No primeiro minuto, informamos nosso nome. No quinto minuto, pedimos para remarcar nossa consulta. O agente ainda precisa saber nosso nome no quinto minuto. Essa memória é o estado da conversa.

Aqui, algo fundamental que precisamos entender é que o [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) dentro do agente não lembra de nada por conta própria entre duas requisições. Toda vez que o agente precisa de uma resposta, nosso código envia o panorama completo novamente para o LLM. Portanto, o estado da conversa vive no nosso código, não dentro do LLM.

## Como funciona a abordagem simples?

A maneira mais simples é manter uma lista de mensagens. Toda vez que o usuário fala, adicionamos as palavras do usuário à lista. Toda vez que o agente responde, adicionamos a resposta à lista. Então, a cada nova resposta, enviamos a lista inteira para o LLM.

A lista fica assim:

```python
messages = [
    { "role": "system", "content": "Você é um assistente prestativo de uma clínica." },
    { "role": "user", "content": "Oi, meu nome é Riya Sharma." },
    { "role": "assistant", "content": "Oi Riya, como posso ajudar você hoje?" },
    { "role": "user", "content": "Quero remarcar minha consulta." },
]
```

Aqui, temos:

- Uma mensagem `system` que diz ao LLM como se comportar.
- Mensagens `user` que guardam o que o usuário disse, depois que a etapa de speech-to-text (STT) converteu o áudio em texto.
- Mensagens `assistant` que guardam o que o agente disse.

Para uma chamada curta de dois ou três minutos, isso funciona perfeitamente.

## Por que uma chamada longa quebra a abordagem simples?

Agora, digamos que a chamada dure 30 minutos. A lista continua crescendo a cada turno.

Mas surgem os seguintes problemas:

- **A janela de contexto enche.** Todo LLM consegue ler apenas um número limitado de tokens em uma única requisição. Esse limite se chama **[janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms)**. Uma chamada muito longa pode chegar perto desse limite, especialmente quando os resultados de ferramentas são grandes.
- **Cada resposta fica mais lenta.** O LLM precisa ler toda a lista antes de começar a responder. Uma lista maior geralmente significa mais tempo até a primeira palavra sair.
- **Cada resposta custa mais caro.** Pagamos pelos tokens que enviamos. Enviar o histórico completo em cada turno significa [pagar pelos mesmos turnos antigos repetidamente](/blog/custo-por-minuto-agentes-de-voz).
- **O LLM perde o foco.** Quando fatos importantes ficam [enterrados no fundo de um histórico longo](/blog/lost-in-the-middle-em-llms), o LLM pode deixá-los passar. Ele pode ignorar o nome que o usuário informou 25 minutos atrás ou confundir duas datas de consulta.

Em um aplicativo de chat, um pequeno atraso é aceitável. Em uma chamada de voz, até [um segundo extra de silêncio](/blog/orcamento-de-latencia-agentes-de-voz) passa a sensação de que algo quebrou. Por isso, um histórico que cresce sem parar prejudica muito mais um agente de voz do que um aplicativo de chat.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para funções como:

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

## Abordagem 1: Manter apenas os turnos recentes

A primeira ideia é manter apenas os últimos turnos e descartar os mais antigos. Isso é chamado de **janela deslizante (sliding window)**.

Digamos que mantemos apenas as últimas 10 mensagens. Quando a 11ª mensagem chega, removemos a mais antiga. Podemos escrever o código assim:

```python
MAX_MESSAGES = 10

def add_message(messages, new_message):
    messages.append(new_message)
    system = messages[0]
    recent = messages[1:][-MAX_MESSAGES:]
    return [system] + recent
```

Aqui, mantemos sempre a mensagem `system` no topo, porque ela diz ao LLM como se comportar. Depois, mantemos apenas as últimas 10 mensagens da conversa.

**Vantagem:** a lista nunca ultrapassa um tamanho fixo, então a velocidade e o custo permanecem estáveis durante toda a chamada.

**Desvantagem:** o agente esquece tudo o que saiu da janela. Se o usuário informou seu nome no primeiro minuto, o agente não sabe mais qual é no vigésimo minuto.

O problema dessa abordagem é que fatos importantes são descartados junto com a conversa fiada. Vamos ver como a próxima abordagem resolve esse problema.

## Abordagem 2: Resumir os turnos mais antigos

A próxima ideia é que, em vez de jogar fora os turnos antigos, nós os transformamos em um resumo curto.

Funciona assim:

- Mantemos os turnos recentes palavra por palavra.
- Quando a parte mais antiga do histórico ultrapassa um limite, pedimos a um LLM para escrever um resumo curto dela.
- Substituímos esses turnos mais antigos pelo resumo.

Depois de alguns resumos, a lista fica assim:

```python
messages = [
    { "role": "system", "content": "Você é um assistente prestativo de uma clínica." },
    { "role": "system", "content": "Resumo até o momento: A paciente é Riya Sharma. "
        "Ela quer remarcar sua consulta com o Dr. Mehta de segunda-feira para um dia posterior. "
        "Ela prefere o período da manhã." },
    { "role": "user", "content": "Quinta-feira é possível?" },
]
```

Aqui, podemos ver que o resumo carrega os pontos importantes dos primeiros 20 minutos em poucas linhas. Os turnos recentes continuam preservados palavra por palavra, para que o agente saiba exatamente o que acabou de ser dito. Temos um artigo detalhado sobre [como funciona a compactação de contexto](/blog/compactacao-de-contexto-llms) que explica isso em profundidade.

Mais um ponto importante: resumir leva tempo, porque é mais uma requisição ao LLM. Por isso, um bom agente de voz não faz o resumo enquanto o usuário está esperando por uma resposta. Ele gera o resumo em segundo plano, e as respostas seguintes passam a usá-lo assim que ficar pronto.

**Vantagem:** o histórico permanece pequeno e o agente ainda lembra os pontos principais de toda a chamada.

**Desvantagem:** um resumo pode perder detalhes exatos. Um ID de paciente como `48213` pode virar "o ID de paciente dela", ou uma data pode ser levemente alterada. Muitas vezes, cada novo resumo é construído a partir do resumo anterior mais os novos turnos, então pequenos erros podem se acumular ao longo de uma chamada longa.

O problema dessa abordagem é que fatos exatos não ficam seguros dentro de texto livre. Vamos ver como a próxima abordagem resolve isso.

## Abordagem 3: Manter os fatos importantes em um estado estruturado

É aqui que entra o estado estruturado para salvar o dia.

Em vez de torcer para que os fatos sobrevivam dentro do histórico ou do resumo, nós os extraímos e guardamos em um lugar separado e fixo. Esse lugar é o **estado estruturado**. Cada fato nomeado dentro dele é chamado de **[slot](/blog/dados-estruturados-em-agentes-de-voz)**.

Por exemplo:

```python
state = {
    "caller_name": "Riya Sharma",
    "patient_id": "48213",
    "verified": True,
    "doctor": "Dr. Mehta",
    "current_appointment": "Monday 10:00 AM",
    "requested_day": "Thursday",
    "preferred_time": "morning",
}
```

Aqui, temos cada fato importante armazenado com seu próprio nome. O nome, o ID do paciente, o médico e as datas permanecem exatamente como são.

Agora, a pergunta é: como esses slots são preenchidos? Uma forma comum é por meio de chamadas de ferramentas (tool calls). Fornecemos ao LLM uma ferramenta como `update_state`. Quando o usuário diz algo importante, o LLM recomenda chamar essa ferramenta com o novo valor, e nosso código executa a chamada e salva o valor no estado.

```python
def update_state(state, field, value):
    state[field] = value
    return state
```

Aqui, o LLM não altera o estado sozinho. Ele apenas recomenda a chamada da ferramenta e seus argumentos. Nosso código do agente executa a função e atualiza o estado, mantendo o controle com o nosso código.

Em seguida, a cada turno, nosso código coloca o estado atual no topo da requisição, como abaixo:

```python
def build_request(system_prompt, state, summary, recent_turns):
    state_text = "Fatos conhecidos sobre esta chamada: " + str(state)
    return (
        [{ "role": "system", "content": system_prompt }]
        + [{ "role": "system", "content": state_text }]
        + [{ "role": "system", "content": "Resumo até o momento: " + summary }]
        + recent_turns
    )
```

Aqui, podemos notar que toda requisição agora tem quatro partes: as instruções, os fatos conhecidos, o resumo dos turnos antigos e os turnos recentes palavra por palavra. Os fatos estão sempre no mesmo lugar, perto do topo, para que o LLM os encontre facilmente.

**Vantagem:** fatos exatos não se perdem nem são reescritos por um resumo, não importa quanto tempo a chamada dure.

**Desvantagem:** precisamos definir os slots com antecedência e adicionar uma maneira de preenchê-los, como uma ferramenta. Tudo o que não for um slot ainda depende do resumo e dos turnos recentes.

Agora, vamos voltar ao tema.

## Acompanhando o estágio da chamada

Agora, vamos discutir mais uma parte do estado: o estágio da chamada.

A maioria das ligações comerciais segue um conjunto fixo de etapas. Por exemplo, uma ligação para uma clínica funciona assim: cumprimentar quem ligou, verificar quem é, entender a solicitação, agendar o novo horário e confirmar. Cada etapa é um **estágio (stage)**.

Guardamos o estágio atual no estado assim:

```python
state["stage"] = "booking"
```

Então, nosso código fornece ao LLM apenas as instruções e as ferramentas adequadas ao estágio atual. No estágio `"verify"`, o LLM recebe a ferramenta para conferir a data de nascimento do usuário. No estágio `"booking"`, recebe as ferramentas para buscar horários livres e agendar um deles. Quando um estágio termina, nosso código avança a chamada para o próximo estágio.

Isso ajuda uma chamada longa das seguintes maneiras:

- As instruções de cada estágio são curtas, mantendo a requisição pequena.
- O LLM tem menos ferramentas para escolher, acertando a escolha com mais frequência.
- O agente não pula etapas. Por exemplo, ele não consegue agendar um horário antes de verificar quem ligou, porque a ferramenta de agendamento ainda não está disponível.

Quando um estágio termina, os turnos detalhados daquele estágio geralmente não são mais necessários. Apenas o resultado importa, como `"verified": True`. Assim, avançar para um novo estágio também é um momento natural para resumir os turnos antigos e manter apenas o resultado no estado.

## Mantendo pequenos os resultados das ferramentas

Os resultados das ferramentas costumam ser um dos maiores motivos para o histórico crescer rápido.

Digamos que o agente chame uma ferramenta para buscar as consultas anteriores do usuário. O sistema da clínica retorna uma resposta longa com 40 campos para cada consulta. Se colocarmos a resposta inteira no histórico, ela ocupa uma grande parcela da janela de contexto e fica ali pelo restante da chamada.

Por isso, um bom agente de voz faz o seguinte:

- Mantém apenas os campos de que a conversa precisa, como data, horário e médico.
- Salva os valores úteis no estado estruturado.
- Remove ou encurta o resultado completo da ferramenta no histórico assim que o agente o utiliza.

Temos um programa completo que cobre Engenharia de Contexto, Memória em Agentes, Uso de Ferramentas em Agentes e Design de um Agente de Voz em IA em Tempo Real — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Salvando apenas o que o usuário realmente ouviu

Uma chamada de voz tem um problema que um chat não tem: o usuário pode [interromper o agente no meio de uma frase](/blog/o-que-e-barge-in-agentes-de-voz).

Digamos que a resposta planejada pelo agente fosse: "Sua consulta é na segunda-feira às 10h, e você também pode trazer seus exames antigos." O usuário interrompeu logo depois de "segunda-feira às 10h". Ou seja, o usuário nunca ouviu a parte sobre os exames.

Se salvarmos a resposta planejada inteira no histórico, o agente vai acreditar que já avisou o usuário sobre os exames. Mais tarde, não vai repetir essa informação, e o usuário nunca ficará sabendo.

Portanto, quando ocorre uma interrupção, o agente salva apenas a parte da resposta que realmente foi reproduzida para o usuário. Ele corta a mensagem `assistant` exatamente no ponto em que o áudio parou.

```python
def on_interrupted(messages, spoken_text):
    messages[-1]["content"] = spoken_text
```

Aqui, `spoken_text` é a parte da resposta que o usuário ouviu antes de interromper. O agente consegue identificar esse trecho usando os tempos de cada palavra (word timings) que muitos serviços de text-to-speech enviam junto com o áudio. Agora, o histórico reflete o que realmente aconteceu na chamada.

Temos um artigo detalhado sobre [como um agente de voz trunca sua memória apenas para o que o usuário realmente ouviu](/blog/truncamento-de-contexto-interrupcao-voz) que explica isso passo a passo.

Sem esse cuidado, uma chamada longa com várias interrupções vai enchendo lentamente o histórico com coisas que o usuário nunca ouviu.

**Fique por dentro:** assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Mantendo o estado seguro quando a chamada cai

Ligações telefônicas podem cair. A rede pode falhar ou o servidor que executa o agente pode reiniciar. Se o estado viver apenas na memória de um único processo em execução, uma queda de chamada faz tudo se perder.

Por isso, um bom agente de voz salva o estado fora do programa em execução, em um armazenamento rápido como um banco de dados ou um armazenamento chave-valor (key-value store), após cada turno ou após cada mudança importante.

O registro salvo geralmente contém:

- O estado estruturado com os slots e o estágio atual.
- O resumo dos turnos mais antigos.
- Os turnos recentes palavra por palavra.
- Um ID de chamada e o número de telefone do usuário, para que o registro possa ser encontrado novamente.

Assim, se o usuário ligar de volta dois minutos depois, o agente consegue buscar o registro salvo pelo número de telefone e continuar exatamente de onde parou. Ele pode dizer: "Bem-vinda de volta, Riya. Estávamos procurando um horário na quinta-feira de manhã com o Dr. Mehta." O mesmo registro salvo também é muito útil quando o agente [transfere a chamada para um humano](/blog/transferencia-chamada-com-contexto-voz), porque o atendente humano recebe o panorama completo sem precisar pedir que o cliente repita tudo.

## Juntando tudo

Agora, vamos ver como todas essas peças trabalham juntas em cada turno de uma chamada longa.

```text
Usuário fala
     ↓
Speech-to-text converte o áudio em texto
     ↓
Nosso código adiciona o texto do usuário aos turnos recentes
     ↓
Nosso código monta a requisição:
instruções do estágio atual
+ estado estruturado
+ resumo dos turnos antigos
+ turnos recentes
     ↓
LLM recomenda uma chamada de ferramenta ou escreve uma resposta
     ↓
Se for uma chamada de ferramenta, nosso código executa, atualiza o
estado estruturado e pede ao LLM a resposta final
     ↓
Text-to-speech reproduz a resposta
     ↓
Nosso código mantém apenas a parte da resposta que o usuário ouviu
     ↓
Nosso código salva o estado no armazenamento
     ↓
Em segundo plano: se os turnos antigos ficarem longos demais, faz o resumo
```

Aqui, podemos ver que a requisição enviada ao LLM permanece pequena e não continua crescendo a cada turno, quer a chamada tenha 10 minutos ou 40 minutos de duração.

Na prática, um agente de voz construído para chamadas longas costuma usar os três recursos juntos: uma janela deslizante para os turnos recentes, um resumo para os turnos mais antigos e um estado estruturado para os fatos que precisam permanecer exatos.

Agora já entendemos como um agente de voz gerencia o estado da conversa em uma chamada longa, como mantém os fatos importantes exatos e como mantém cada resposta rápida mesmo quando a ligação se estende por bastante tempo.

## Perguntas Frequentes

### O LLM em um agente de voz lembra sozinho da parte anterior da chamada?

Não. O LLM não lembra de nada por conta própria entre duas requisições. Toda vez que o agente precisa de uma resposta, nosso código envia o panorama completo novamente para o LLM. Portanto, o estado da conversa vive no nosso código, não dentro do LLM, e é o nosso código que decide o que entra em cada requisição.

### Por que não enviar simplesmente o histórico completo para o LLM em cada turno?

Porque uma chamada longa faz o histórico completo crescer a cada turno. Ele pode chegar perto da janela de contexto, cada resposta fica mais lenta e mais cara, e o LLM pode deixar passar fatos importantes enterrados no fundo do histórico. Em uma chamada de voz, até um segundo extra de silêncio passa a sensação de que algo quebrou.

### Resumir os turnos antigos deixa o agente de voz mais lento?

Não se isso for feito em segundo plano. Resumir é mais uma requisição ao LLM, então leva tempo. Um bom agente de voz não faz o resumo enquanto o usuário está esperando por uma resposta. Ele escreve o resumo em segundo plano, e as respostas seguintes passam a usá-lo assim que ficar pronto.

### Por que valores exatos, como um ID de paciente, não devem ficar apenas no resumo?

Porque um resumo pode perder detalhes exatos. Um ID de paciente como 48213 pode virar "o ID de paciente dela", ou uma data pode ser levemente alterada, e pequenos erros podem se acumular ao longo de uma chamada longa. Manter esses valores como slots em um estado estruturado garante que permaneçam exatos, não importa quanto tempo a chamada dure.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/conversation-state-in-voice-agents).
