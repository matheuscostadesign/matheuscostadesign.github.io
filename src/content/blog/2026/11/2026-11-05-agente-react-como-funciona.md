---
title: "Agente ReAct: como funciona o padrão de raciocínio e ação em IA"
description: "Um Agente ReAct é um Agente de IA construído com o padrão ReAct (Raciocínio + Ação), executando um loop onde o LLM pensa, age e observa o resultado."
slug: agente-react-como-funciona
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/react-agent.webp
imageCaption: "Ilustração conceitual do padrão Agente ReAct mostrando o ciclo contínuo de raciocínio, ação e observação em agentes de IA"
comments: true
---

Um Agente ReAct é um Agente de IA construído com o padrão ReAct (Reasoning + Acting, ou Raciocínio + Ação), o padrão mais comum para construir Agentes de IA. Ele funciona em um loop no qual o LLM pensa, executa uma ação, observa o resultado e repete o processo até concluir a tarefa.

Neste artigo, vamos aprender tudo sobre o Agente ReAct — o que ele é, como é construído, sua anatomia, como pensa e age, e como lidar com seus modos de falha mais comuns.

Quando ouvimos o termo **Agente ReAct**, ele pode parecer complexo. Mas não se preocupe. Se o dividirmos em suas partes individuais, cada peça é simples.

Vamos abordar os seguintes tópicos:

- O que é um Agente ReAct?
- Agente ReAct vs Agente de IA
- Anatomia de um Agente ReAct
- O Template de Prompt ReAct
- Como um Agente ReAct Pensa e Age
- Um Exemplo Completo de Execução (Trace)
- Implementando um Agente ReAct
- Modos de Falha Comuns e Como Corrigi-los
- Resumo Rápido

## O que é um Agente ReAct?

Um **Agente ReAct** é um [**Agente de IA**](/blog/o-que-e-agente-de-ia-como-funciona) construído usando o padrão **ReAct (Reasoning + Acting)** — o padrão mais comum para construir Agentes de IA. Ele não é uma única chamada de LLM. É [um loop em torno de um LLM](/blog/loop-de-agente-de-ia), no qual o LLM recebe uma lista de ferramentas que pode recomendar. A cada passo, o LLM raciocina sobre o que fazer e recomenda uma ferramenta. O loop executa a ferramenta, adiciona o resultado de volta à memória e o LLM raciocina sobre esse resultado no turno seguinte.

Vamos decompor o termo:

**Agente ReAct = Reasoning (Raciocínio) + Acting (Ação) + Agente**

**Reasoning (Raciocínio)** é a parte de pensar — o LLM descobre o que fazer em seguida. **Acting (Ação)** é a parte de executar — o LLM escolhe uma ferramenta e o loop a chama. **Agente** é a camada em volta do LLM que executa esse loop, aciona as ferramentas e devolve os resultados ao modelo.

Em palavras simples:

**Agente ReAct = LLM + Ferramentas + Um loop que permite ao LLM pensar, agir e observar até que a tarefa seja concluída.**

Pense em um Agente ReAct como um novo estagiário em seu primeiro dia. Ele não resolve todos os problemas apenas de cabeça. Ele pensa sobre o que precisa, abre uma ferramenta, lê o resultado, pensa novamente e repete o processo. Um Agente ReAct funciona exatamente da mesma maneira — só que na velocidade de uma máquina.

Uma chamada simples de LLM nos devolve uma resposta e para. Um Agente ReAct nos dá uma resposta, executa ferramentas, lê os resultados e continua trabalhando — até chegar a uma resposta final. Assim, o Agente ReAct entra em cena sempre que uma tarefa é grande demais para ser resolvida em uma única chamada de LLM.

## Agente ReAct vs Agente de IA

Agora surge uma pergunta natural: se um Agente ReAct é um LLM em um loop com ferramentas, isso não é simplesmente um Agente de IA? Vamos esclarecer esse ponto.

**ReAct é um padrão para construir Agentes de IA. Ele não é uma categoria diferente.**

[**Agente de IA**](/blog/o-que-e-agente-de-ia-como-funciona) é a categoria — qualquer sistema em que um LLM está envolvido em um loop com ferramentas e memória. Esse termo não especifica *como* o loop é estruturado, *como* o LLM escolhe a próxima ação ou *se* o raciocínio é visível.

**ReAct** é um padrão para construir esse loop, no qual o LLM segue um ciclo de **Thought - Action - Observation (Pensamento - Ação - Observação)**. A cada etapa, o LLM primeiro escreve seu raciocínio (o Thought), depois escolhe uma ferramenta (a Action), lê o resultado (a Observation) e pensa novamente. O raciocínio é explícito, passo a passo, e visível a cada turno. Esse raciocínio explícito passo a passo é o [Chain-of-Thought (CoT) Prompting](/blog/chain-of-thought-prompting-cot) trazido para dentro do loop do agente.

Portanto, quando dizemos "Agente ReAct", estamos nos referindo a um Agente de IA construído com o padrão ReAct. Outros padrões como [Plan-and-Execute](/blog/agente-plan-and-execute-como-funciona), [Reflection](/blog/reflection-agent-agente-de-reflexao) e [Agentic RAG](/blog/agentic-rag-como-funciona) também constroem Agentes de IA — eles apenas moldam o loop de maneira diferente.

Em palavras simples:

**ReAct é uma forma de construir um Agente de IA. Nem todos os Agentes de IA são construídos dessa forma, mas a maioria é.**

Veja na tabela abaixo as diferenças entre um Agente de IA e um Agente ReAct para facilitar o entendimento.

| Propriedade | Agente de IA (a categoria) | Agente ReAct (construído com o padrão ReAct) |
| --- | --- | --- |
| Definição | Qualquer LLM em um loop com ferramentas | LLM que itera por Thought, Action e Observation |
| Raciocínio | Pode ou não ser visível | Exposto como um passo explícito de Thought (na forma clássica) |
| Padrão do loop | Não especificado | Thought -> Action -> Observation -> repetir |
| Exemplos | ReAct, Plan-and-Execute, Reflection, Agentic RAG | Apenas o padrão ReAct |
| Quando usar o termo | Ao falar de forma geral sobre agentes | Ao se referir especificamente ao loop Thought - Action - Observation |

Um agente de uso de computador (computer-use agent) é outro tipo de Agente de IA que executa esse mesmo loop de pensar e agir, mas opera um computador da mesma maneira que um humano — olhando para a tela e clicando. Temos um artigo detalhado sobre [como funcionam os Computer-Use Agents](/blog/computer-use-agents-como-funcionam) que explica isso em profundidade.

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Anatomia de um Agente ReAct

Um Agente ReAct possui cinco partes. Vamos decodificar cada uma delas.

```text
+----------------------------------------------------+
|               Controlador do Loop                  |
|                                                    |
|   System Prompt --->  +-------+                    |
|                       |       |                    |
|   Memória       --->  |  LLM  | <--------+         |
|                       +-------+          |         |
|                           |              |         |
|                           | escolhe      | obs     |
|                           v              |         |
|                      +-------------+     |         |
|                      | Ferramentas | ----+         |
|                      +-------------+               |
+----------------------------------------------------+
```

**1. O LLM.** Este é o cérebro. Ele faz o raciocínio. Lê o histórico da conversa e decide o próximo passo — escolher uma ferramenta para o loop chamar ou produzir a resposta final.

**2. O System Prompt.** Ele diz ao LLM como se comportar. Explica o padrão ReAct, lista as ferramentas disponíveis e define as regras. Sem um bom [system prompt](/blog/system-prompt-como-funciona), o LLM pode não pensar, agir ou parar de forma confiável.

**3. As Ferramentas (Tools).** São as ações que o agente pode executar — pesquisar na web, consultar um banco de dados, rodar uma calculadora, enviar um e-mail, ler um arquivo e assim por diante. Cada ferramenta tem um nome, uma descrição e um esquema de entrada (input schema).

**4. A [Memória](/blog/memoria-em-agentes-de-ia).** É o histórico contínuo da conversa — a pergunta do usuário, cada pensamento, cada ação e cada observação. O LLM lê essa memória a cada passo para decidir o que fazer em seguida.

**5. O Controlador do Loop (Loop Controller).** É o código que executa o loop. Ele envia a memória para o LLM, executa quaisquer [chamadas de ferramentas (tool calls)](/blog/function-calling-em-llms-como-funciona), adiciona os resultados de volta à memória e verifica se o agente terminou. Também gerencia as condições de parada — como o número máximo de passos. Projetar bem esse controlador — o orçamento de passos, as observações e as condições de saída — é o que chamamos de [Loop Engineering](/blog/loop-engineering-em-ia).

Todas as cinco partes trabalham juntas. Remova qualquer uma delas e o sistema deixa de ser um Agente ReAct.

Para dominar em profundidade o padrão ReAct, o uso de ferramentas, a memória de agentes e a arquitetura de agentes, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O Template de Prompt ReAct

Um bom system prompt é o que faz um LLM comum se comportar de maneira confiável como um Agente ReAct. Sem ele, o LLM pode responder cedo demais, pular o raciocínio ou usar mal as ferramentas. Com ele, o LLM sabe exatamente como pensar, agir, observar e continuar no loop.

Aqui está um template simples de prompt ReAct:

```text
Você é um assistente prestativo que resolve problemas pensando passo a passo e recomendando ferramentas quando necessário.

Você tem acesso às seguintes ferramentas:
- search(query): Pesquisa informações na web.
- calculator(expression): Avalia uma expressão matemática.

A cada passo, responda em um destes dois formatos:

Formato 1 - Quando precisar recomendar uma ferramenta:
Thought: <seu raciocínio sobre o que fazer em seguida>
Action: <nome_da_ferramenta>(<entrada_da_ferramenta>)

Formato 2 - Quando tiver a resposta final:
Thought: <seu raciocínio final>
Final Answer: <a resposta para a pergunta do usuário>

Regras:
- Sempre comece com um Thought.
- Recomende uma ferramenta por turno, a menos que múltiplas ferramentas independentes ajudem claramente em paralelo.
- Aguarde a Observation antes de continuar.
- Pare assim que tiver a resposta final.
```

Aqui, podemos ver que o prompt faz três coisas:

- Explica o padrão ReAct (Thought, Action, Observation, Final Answer).
- Lista as ferramentas disponíveis com suas respectivas entradas.
- Define regras para impedir que o agente saia dos trilhos.

**Nota:** O formato literal de string `Action: tool(input)` acima é o formato clássico do ReAct — o artigo original usava colchetes como `Action: search[Apple Remote]`, enquanto versões e tutoriais posteriores adotaram parênteses. De qualquer forma, se estivermos usando Claude, GPT ou Gemini, não devemos copiar esse formato em texto puro — devemos definir nossas ferramentas usando o esquema nativo de tool/function-calling da API. A API cuida do formato da ação para nós, valida as entradas e faz o parse da chamada da ferramenta. A ideia central é a mesma — o prompt orienta o LLM sobre quando pensar, quando agir e quando parar —, mas a integração fica muito mais limpa.

Se você quiser se aprofundar de ponta a ponta em engenharia de prompts, padrão ReAct e uso de ferramentas, a Outcome School oferece o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning).

## Como um Agente ReAct Pensa e Age

Agora, vamos juntar todas as partes para ver como um Agente ReAct funciona de ponta a ponta.

Aqui está o formato do loop:

```text
        +----------------------+
        |  Pergunta do Usuário |
        +----------------------+
                   |
                   v
        +----------------------+
        |       Thought        |  <-- LLM raciocina sobre o próximo passo
        +----------------------+
                   |
        +----------+----------+
        |                     |
        v                     v
  +------------+      +---------------+
  |   Action   |      | Final Answer  | ---> retorna ao usuário
  +------------+      +---------------+
        |
        v
  +------------+
  | Ferramenta |
  +------------+
        |
        v
  +-------------+
  | Observation | --+
  +-------------+   |
                    |
                    +---> volta para Thought (o loop continua)
```

A pergunta do usuário entra no topo. O LLM produz um Thought (Pensamento) e, a partir dele, escolhe um de dois caminhos — ou uma Action (Ação), que o loop transforma em uma chamada de ferramenta, ou uma Final Answer (Resposta Final), que encerra o loop. Quando o LLM escolhe uma Action, o loop executa a ferramenta, o resultado volta como uma Observation (Observação) e essa Observation alimenta o próximo Thought. Esse ciclo Thought - Action - Observation continua até o LLM produzir a Final Answer.

**Nota:** A forma clássica do ReAct executa uma ferramenta por Thought, que é o que o diagrama ilustra. APIs modernas como Claude, GPT e Gemini podem retornar múltiplas chamadas de ferramentas independentes a partir de um único Thought, e o loop as executa em paralelo antes do próximo Thought. A estrutura do loop continua a mesma — apenas processamos uma lista de Actions em vez de uma única Action.

Estes são os passos seguidos pelo agente:

**Passo 1:** O usuário envia uma pergunta. O Controlador do Loop a adiciona à Memória.

**Passo 2:** O Controlador do Loop envia a Memória (system prompt + pergunta do usuário + histórico) para o LLM.

**Passo 3:** O LLM responde com Thought + Action ou com Final Answer.

**Passo 4:** Se a resposta for uma Final Answer, o Controlador do Loop a retorna ao usuário. O agente terminou.

**Passo 5:** Se a resposta for Thought + Action, o Controlador do Loop executa a ferramenta e obtém o resultado. Esse resultado é a Observation.

**Passo 6:** O Controlador do Loop adiciona o Thought, a Action e a Observation à Memória.

**Passo 7:** Volta ao Passo 2.

Esse loop continua até que o LLM produza uma Final Answer ou o limite máximo de passos seja atingido.

Agora, vamos voltar ao nosso tema.

## Um Exemplo Completo de Execução (Trace)

Vamos acompanhar um exemplo real para ver cada parte em ação.

**Usuário:** "Quanto é 15% da população de Tóquio?"

```text
Thought 1: Preciso descobrir primeiro a população de Tóquio. Não sei o número atual exato, então vou pesquisar.
Action 1: search("população atual de Tóquio")
Observation 1: A população de Tóquio é de aproximadamente 14 milhões.

Thought 2: Agora preciso calcular 15% de 14 milhões. Vou usar a calculadora para ter precisão.
Action 2: calculator("14000000 * 0.15")
Observation 2: 2100000

Thought 3: Agora tenho a resposta. 15% da população de Tóquio (14 milhões) é 2,1 milhões.
Final Answer: 15% da população de Tóquio corresponde a aproximadamente 2,1 milhões de pessoas.
```

Aqui, podemos observar como o agente:

- Reconheceu que não possuía o dado da população e recorreu a uma ferramenta.
- Encadeou a saída da pesquisa na entrada da calculadora.
- Parou assim que obteve a resposta final.

Essa é a beleza de um Agente ReAct. Cada etapa é pequena e simples, mas o loop permite resolver problemas que uma única chamada de LLM não consegue resolver.

Agora, vamos ver como construir isso em código.

## Implementando um Agente ReAct

Aqui está a percepção mais importante:

**Se escrevermos um código que recebe a pergunta do usuário, envia para um LLM, executa as ferramentas escolhidas pelo LLM, devolve as observações e repete esse loop até o LLM ter uma resposta final — esse nosso código é um Agente ReAct.**

É só isso que um Agente ReAct é. Sem mágica. Sem caixa-preta. Apenas um loop, um LLM, algumas ferramentas e memória — tudo conectado em código.

Veja como isso fica em código Python real abaixo. Aqui, `call_llm` é qualquer função que envia as mensagens e a lista de ferramentas para o LLM de nossa escolha — Claude, GPT, Gemini ou qualquer outro — e retorna sua resposta. E `call_tool` é qualquer função que executa uma ferramenta pelo nome com os argumentos fornecidos e retorna o resultado. O código abaixo independe de provedor específico, portanto os formatos de mensagem estão em forma conceitual — APIs reais usam campos ligeiramente diferentes (a OpenAI usa `tool_call_id`, a Anthropic envolve o resultado em um bloco `tool_result`) e adaptamos o formato conforme necessário.

```python
REACT_SYSTEM_PROMPT = "..."

async def run_react_agent(user_question, tools, max_steps=10):
    messages = [
        {"role": "system", "content": REACT_SYSTEM_PROMPT},
        {"role": "user", "content": user_question},
    ]
    step = 0

    while True:
        if step >= max_steps:
            return "Reached step limit without a final answer."
        step += 1

        response = await call_llm(messages, tools)

        if response.is_done:
            return response.final_answer

        for tool_call in response.tool_calls:
            observation = await call_tool(tool_call.name, tool_call.arguments)
            messages.append({
                "role": "tool",
                "name": tool_call.name,
                "content": str(observation),
            })
```

Aqui temos o Agente ReAct inteiro em cerca de 20 linhas de Python. Vamos percorrer as partes mais importantes:

- **As mensagens iniciais.** Inicializamos a memória com o system prompt ReAct e a pergunta do usuário. O system prompt é o que faz o LLM seguir o padrão Thought - Action - Observation, portanto precisa ser a primeira mensagem na memória.
- **O loop `while True`.** Este é o Controlador do Loop. Ele continua rodando até que o LLM tenha a resposta final ou atinjamos o limite de passos.
- **O limite de passos.** Interrompemos a execução após `max_steps` iterações. Isso nos protege contra loops infinitos — um dos modos de falha mais comuns em Agentes ReAct.
- **A chamada ao LLM.** Enviamos a memória completa (o histórico da conversa) junto com a lista de ferramentas. O LLM executa o passo de Thought aqui — ele raciocina sobre o próximo movimento e escolhe uma Action ou retorna a Final Answer.
- **A verificação de parada.** Se `response.is_done` for `True`, o LLM está nos dizendo **"Terminei, aqui está a resposta final."** Retornamos essa resposta e saímos do loop.
- **O ramo de chamada de ferramentas.** Se o LLM escolheu uma ou mais ferramentas, executamos cada uma com `call_tool` usando os argumentos fornecidos pelo LLM, adicionamos a observação de volta à memória e o loop continua.

Esse é o esqueleto completo de um Agente ReAct — um loop `while`, uma chamada ao LLM dentro dele, uma verificação para a resposta final e um ramo de chamadas de ferramentas que devolve observações. Tudo o que adicionamos por cima — rastreamento estruturado de Thoughts, retentativas, reflexão, chamadas paralelas de ferramentas — é refinamento em torno desse loop central.

Agora, vamos ver o que pode dar errado.

Para construir um AI Coding Agent do zero usando o padrão ReAct, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Modos de Falha Comuns e Como Corrigi-los

Agentes ReAct são poderosos, mas podem falhar de formas específicas. Vamos analisar cada uma delas.

**1. Loops infinitos.** O agente continua chamando a mesma ferramenta com a mesma entrada e nunca produz uma resposta final.

**Como corrigir:** Defina um limite rígido de `max_steps`. Além disso, detecte ações idênticas repetidas e interrompa a execução ou injete uma mensagem instruindo o agente a tentar uma abordagem diferente.

**2. Seleção incorreta de ferramenta.** O agente chama a ferramenta errada para a tarefa — como usar pesquisa na web para resolver um problema matemático.

**Como corrigir:** Escreva descrições de ferramentas muito claras. A descrição é o que o LLM usa para escolher a ferramenta, então cada palavra importa. Diga exatamente o que a ferramenta faz e quando usá-la.

**3. Chamadas de ferramentas alucinadas.** O agente chama uma ferramenta que não existe ou passa argumentos inválidos.

**Como corrigir:** Use um LLM com suporte nativo a tool-use (como Claude, GPT ou Gemini) para que o schema seja imposto. Valide sempre as entradas da ferramenta antes de executá-la e retorne uma mensagem de erro clara como Observation caso sejam inválidas.

**4. Explosão de contexto.** Após muitos passos, o histórico da conversa fica longo demais para a [janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms) do LLM.

**Como corrigir:** Resuma passos antigos, descarte observações obsoletas ou utilize um armazenamento de memória separado. Para agentes de longa execução, precisamos gerenciar ativamente o contexto — essa é a disciplina da [Engenharia de Contexto (Context Engineering)](/blog/engenharia-de-contexto-context-engineering). Há também uma abordagem detalhada sobre [Recursive Language Models (RLMs)](https://outcomeschool.com/blog/recursive-language-models) que segue outro ângulo — manter o contexto principal enxuto delegando trabalho recursivamente para submodelos.

**5. Parada prematura.** O agente entrega uma resposta final antes de reunir informações suficientes.

**Como corrigir:** Adicione uma etapa crítica (critic step) que revisa a resposta final antes de devolvê-la, ou exija que o agente valide sua resposta contra um checklist (Cobri todas as partes da pergunta? Citei uma fonte? Verifiquei a matemática?) antes de emitir a Final Answer. O system prompt deve tornar essa etapa de verificação explícita, e não opcional.

**6. Ficar travado após um erro de ferramenta.** Uma ferramenta falha e o agente não sabe como se recuperar.

**Como corrigir:** Capture os erros de ferramentas, converta-os em Observations em linguagem natural (por exemplo: "Erro: a API de busca atingiu o tempo limite. Tente novamente ou use uma consulta diferente.") e deixe o LLM raciocinar para encontrar uma saída.

**Mantenha-se atualizado:** Assine a [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos sobre IA e Machine Learning diretamente na sua caixa de entrada.

Agora entendemos o que é um Agente ReAct e como lidar com seus modos de falha mais comuns. Vamos encerrar com uma recapitulação rápida.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **Um Agente ReAct** é um Agente de IA que itera por Thought, Action e Observation até que a tarefa seja concluída. É um LLM envolvido em um loop com ferramentas e memória.
- **A anatomia** possui cinco partes: o LLM, o System Prompt, as Ferramentas, a Memória e o Controlador do Loop. Remova qualquer uma delas e não será mais um Agente ReAct.
- **O system prompt** é o que faz um LLM comum se comportar de forma confiável como um Agente ReAct. Ele explica o padrão, lista as ferramentas e define as regras.
- **O loop** é simples: envia a memória para o LLM -> se houver chamada de ferramenta, executa e adiciona a observação -> se houver resposta final, retorna.
- **Modos de falha comuns** incluem loops infinitos, seleção incorreta de ferramenta, chamadas de ferramentas alucinadas, explosão de contexto, parada prematura e travamentos após falhas de ferramentas. Lidar com esses pontos é o verdadeiro trabalho de construir um agente em produção.
- O padrão ReAct ou um loop no estilo ReAct é o padrão mais comum por trás dos agentes de IA modernos — de assistentes de programação a bots de suporte ao cliente e assistentes de pesquisa.

## Perguntas Frequentes

### Um Agente ReAct pode chamar mais de uma ferramenta em um único passo?

Sim, com APIs modernas. A forma clássica do ReAct executa uma ferramenta por Thought. No entanto, APIs modernas como Claude, GPT e Gemini podem retornar múltiplas chamadas de ferramentas independentes a partir de um único Thought, e o loop as executa em paralelo antes do próximo Thought. A estrutura do loop continua a mesma.

### Devemos copiar o formato de string Action do prompt ReAct ao usar Claude, GPT ou Gemini?

Não. O formato literal de string Action é o formato clássico do ReAct. Com Claude, GPT ou Gemini, devemos definir nossas ferramentas usando o esquema de tool ou function-calling da própria API. A API cuida do formato da ação, valida as entradas e faz o parse da chamada de ferramenta para nós.

### Como o ReAct se relaciona com o Chain-of-Thought prompting?

Em um Agente ReAct, o LLM escreve seu raciocínio como um Thought a cada passo, antes de escolher uma Action. Esse raciocínio explícito passo a passo é o Chain-of-Thought (CoT) Prompting trazido para dentro do loop do agente. Além desse raciocínio, o ReAct também age usando ferramentas e lê os resultados entre um pensamento e outro.

### Como um Agente ReAct se recupera quando uma ferramenta falha?

Capturamos o erro da ferramenta e o convertemos em uma Observation em linguagem natural — como uma mensagem informando que a API de busca atingiu o tempo limite e sugerindo uma nova tentativa ou uma consulta diferente. Depois, deixamos o LLM raciocinar para encontrar uma saída no turno seguinte, em vez de deixar o agente travado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/react-agent).
