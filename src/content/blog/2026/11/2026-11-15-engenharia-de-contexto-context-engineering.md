---
title: "Engenharia de Contexto (Context Engineering): o que é e por que supera prompts isolados"
description: "Engenharia de Contexto é a prática de decidir quais informações entram na janela de contexto de um LLM e como organizá-las para respostas confiáveis."
slug: engenharia-de-contexto-context-engineering
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/context-engineering.webp
imageCaption: "Diagrama conceitual sobre Engenharia de Contexto e os componentes que formam a janela de contexto em LLMs"
comments: true
---

A Engenharia de Contexto (Context Engineering) é a prática de projetar, organizar e gerenciar tudo o que entra na janela de contexto de um LLM, para que o modelo consiga executar sua tarefa de forma confiável.

Neste artigo, vamos aprender sobre Engenharia de Contexto: o que ela é, por que se tornou a habilidade mais importante para construir aplicações de IA confiáveis, como ela difere da Engenharia de Prompt, quais são os componentes que formam o contexto, os padrões comuns como RAG, exemplos few-shot, ferramentas e memória, além das boas práticas e erros comuns para manter em mente.

Vamos abordar o seguinte:

- O que é Engenharia de Contexto?
- A visão geral (The Big Picture)
- Por que a Engenharia de Contexto importa
- Engenharia de Prompt vs Engenharia de Contexto
- Os componentes do contexto
- Padrões comuns em Engenharia de Contexto
- Erros comuns a evitar
- Boas práticas
- Resumo rápido

## O que é Engenharia de Contexto?

**Engenharia de Contexto é a prática de projetar, organizar e gerenciar tudo o que entra na janela de contexto de um LLM para que o modelo consiga executar sua tarefa de forma confiável.**

Em palavras simples, a Engenharia de Contexto é o trabalho de decidir **quais informações** entregar ao modelo, **como organizá-las** e **quando incluí-las**, para que o modelo produza a saída correta.

O LLM em si é apenas uma função. Ele recebe tudo o que está na [janela de contexto](/blog/janela-de-contexto-context-window-llms) e prevê os próximos tokens. Tudo o que o modelo diz ou faz é decidido inteiramente pelo que colocamos dentro do contexto.

Se o contexto for bom, a saída será boa. Se o contexto for ruim, a saída será ruim. Essa é toda a história.

## A visão geral

Antes de entrarmos nos detalhes, vamos entender a visão geral.

Imagine que estamos prestes a passar um briefing para um colega novo e brilhante que acabou de entrar na nossa equipe. Esse colega é extremamente inteligente e trabalha rápido. Mas há um detalhe: ele não tem memória alguma de nada do que já conversamos antes. Toda vez que pedimos para ele realizar uma tarefa, precisamos passar o briefing do zero.

Para obter um bom trabalho dele, precisamos fornecer, em um único briefing curto:

- Quem ele é e qual papel está desempenhando.
- Qual é a tarefa.
- Quaisquer documentos de apoio que ele precise ler.
- Exemplos de trabalhos anteriores parecidos com o que queremos.
- As ferramentas que ele pode usar.
- O formato em que queremos a resposta.

Se deixarmos algo faltar, ele não tem como adivinhar. Ele fará o seu melhor com o que quer que entreguemos a ele.

É exatamente isso que fazemos com um LLM. O LLM é o colega brilhante. A janela de contexto é o briefing. A Engenharia de Contexto é a disciplina de escrever esse briefing muito bem.

Em palavras simples: **Engenharia de Contexto = Passar um briefing ao LLM com a informação certa, no formato certo, no momento certo.**

## Por que a Engenharia de Contexto importa

Os LLMs são **stateless** (sem estado). Eles não lembram de nada entre chamadas. Toda vez que enviamos uma requisição, o modelo começa do zero. A única coisa que o modelo sabe sobre a nossa tarefa é o que incluímos na janela de contexto.

Isso significa três coisas:

- A saída do LLM é decidida inteiramente pelo contexto de entrada.
- Um modelo mais fraco com um ótimo contexto pode superar um modelo forte com um contexto ruim.
- À medida que avançamos de chats simples para [RAG](/blog/como-funciona-rag-retrieval-augmented-generation), agentes e fluxos de trabalho de múltiplas etapas, o contexto se torna cada vez mais crucial. A complexidade da aplicação hoje gira principalmente em torno do contexto, e não do modelo.

Antigamente, costumávamos passar a maior parte do tempo escolhendo o modelo certo e ajustando a redação do prompt. Isso é **[Engenharia de Prompt](/blog/engenharia-de-prompt-como-funciona)**. A Engenharia de Prompt continua útil, mas hoje é apenas uma pequena parte de uma disciplina muito maior.

Hoje, o verdadeiro gargalo para construir aplicações de IA confiáveis é a Engenharia de Contexto. Já temos modelos poderosos. O que precisamos é da capacidade de alimentá-los com a informação certa no momento certo.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje: com dedicação, você pode migrar para estas funções:

- Engenheiro de IA (AI Engineer)
- Forward Deployed Engineer
- Engenheiro de Agentes de IA (AI Agent Engineer)
- Harness Engineer
- Engenheiro de IA de Voz (Voice AI Engineer)
- Arquiteto de IA (AI Architect)
- Engenheiro de LLM (LLM Engineer)
- Engenheiro de Inferência de LLM (LLM Inference Engineer)
- Engenheiro de IA Generativa (Gen AI Engineer)
- Engenheiro de MLOps (MLOps Engineer)
- Engenheiro de Machine Learning (ML Engineer)
- Engenheiro de Deep Learning (Deep Learning Engineer)

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

Isso resume por que a Engenharia de Contexto importa. Agora, vamos compará-la com a Engenharia de Prompt.

## Engenharia de Prompt vs Engenharia de Contexto

Esses dois termos são muito confundidos. Vamos traçar uma linha clara entre eles.

A **Engenharia de Prompt** é a arte de escrever bem a **redação** de uma única instrução. Por exemplo, a diferença entre "resuma este artigo" e "resuma este artigo em três tópicos, escrito para um leitor não técnico". A tarefa é a mesma, mas a formulação produz resultados diferentes.

A **Engenharia de Contexto** é a disciplina mais ampla de projetar **todo o ambiente de informação** que o modelo enxerga. Ela inclui o prompt, mas também as instruções de sistema, os documentos recuperados, os exemplos, as saídas de ferramentas, a memória, o histórico da conversa e o formato de saída.

Veja na tabela abaixo as diferenças entre Engenharia de Prompt e Engenharia de Contexto para facilitar o entendimento.

| Aspecto | Engenharia de Prompt | Engenharia de Contexto |
| --- | --- | --- |
| **Escopo** | Uma instrução por vez | A janela de contexto completa |
| **Foco** | Redação, fraseado e estrutura de um único prompt | Tudo o que o modelo vê: system prompt, RAG, ferramentas, exemplos, memória, histórico |
| **Quando mais importa** | Tarefas simples de uma única chamada (one-shot) | RAG, agentes, fluxos de múltiplas etapas, sistemas em produção |
| **Modo de falha** | Redação ruim leva a uma resposta ruim | Contexto ausente ou incorreto leva a respostas erradas, alucinações ou uso incorreto de ferramentas |
| **Exemplo de correção** | Reescrever uma frase no prompt | Adicionar um documento recuperado, ajustar a memória, reordenar o system prompt |

Em resumo: a Engenharia de Prompt é um subconjunto da Engenharia de Contexto. Todo prompt que escrevemos faz parte do contexto, mas o contexto é muito mais do que apenas o prompt.

Vamos visualizar isso como um diagrama:

```text
   +-------------------------------------------------------+
   |  JANELA DE CONTEXTO (Escopo da Engenharia de Contexto)|
   |                                                       |
   |   System prompt                                       |
   |   Exemplos (few-shot)                                 |
   |   Documentos recuperados (RAG)                        |
   |   Ferramentas e descrições de ferramentas             |
   |   Memória                                             |
   |   Histórico da conversa                               |
   |   Resultados de ferramentas                           |
   |                                                       |
   |   +-----------------------------------------------+   |
   |   |  PROMPT (Escopo da Engenharia de Prompt)      |   |
   |   |                                               |   |
   |   |  "Resuma este artigo em três tópicos          |   |
   |   |   para um leitor não técnico."                |   |
   |   |                                               |   |
   |   +-----------------------------------------------+   |
   |                                                       |
   +-------------------------------------------------------+
```

A Engenharia de Prompt ajusta a caixa interna menor — a redação de uma instrução. A Engenharia de Contexto projeta toda a caixa externa — tudo o que o modelo vê naquele exato momento. Ambas importam, mas a Engenharia de Contexto é a disciplina maior.

Isso cobre a comparação entre Engenharia de Prompt e Engenharia de Contexto. Agora, vamos ver o que realmente entra no contexto.

Para aprender Engenharia de Prompt e Engenharia de Contexto em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Os Componentes do Contexto

Quando olhamos para a janela de contexto de uma aplicação real de LLM, ela não é apenas um único prompt. Ela é uma pilha estruturada de peças, em que cada uma desempenha um papel diferente.

Vamos ver isso como um diagrama:

```text
       +------------------------------------------------+
       |  JANELA DE CONTEXTO (o que o LLM enxerga)      |
       +------------------------------------------------+
       |                                                |
       |  1. System prompt                              |
       |     (papel, regras, persona, formato)          |
       |                                                |
       |  2. Exemplos (few-shot)                        |
       |     (amostras de entrada -> saída)             |
       |                                                |
       |  3. Documentos recuperados (RAG)               |
       |     (conhecimento externo relevante)           |
       |                                                |
       |  4. Ferramentas e descrições de ferramentas    |
       |     (o que o agente pode fazer)                |
       |                                                |
       |  5. Memória                                    |
       |     (fatos de longo prazo, preferências)       |
       |                                                |
       |  6. Histórico da conversa                      |
       |     (turnos anteriores)                        |
       |                                                |
       |  7. Resultados de ferramentas                  |
       |     (saídas de chamadas de ferramentas)        |
       |                                                |
       |  8. Mensagem atual do usuário                  |
       |     (a pergunta ou instrução mais recente)     |
       |                                                |
       +------------------------------------------------+
                              |
                              ↓
                     LLM produz a saída
```

Vamos decodificar cada um deles.

**1. System prompt.** O [system prompt](/blog/system-prompt-como-funciona) define o papel, as regras e o formato. É a peça do tipo "você é um X, você deve fazer Y, você não deve fazer Z, você deve responder no formato Z". Ele define a personalidade e os limites.

**2. Exemplos (few-shot).** Algumas amostras de entrada e saída que mostram ao modelo o padrão que desejamos. Mesmo um único bom exemplo pode melhorar drasticamente a saída. Isso às vezes é chamado de [in-context learning](/blog/in-context-learning-llms) (aprendizado em contexto).

**3. Documentos recuperados (RAG).** Quando a resposta depende de conhecimento externo (uma base de conhecimento, um site de documentação, um banco de dados), recuperamos os trechos (chunks) mais relevantes e os colocamos no contexto. Temos um artigo detalhado sobre [Agentic RAG](/blog/agentic-rag-como-funciona) que aprofunda esse tema.

**4. Ferramentas e descrições de ferramentas.** Quando o LLM atua como um agente, o contexto inclui uma lista de ferramentas disponíveis para ele (nomes de funções, descrições, schemas de parâmetros). É isso que diz ao LLM o que ele pode fazer.

**5. Memória.** Fatos de longo prazo sobre o usuário, conversas passadas e preferências aprendidas. Temos um artigo detalhado sobre [Memória em Agentes de IA](/blog/memoria-em-agentes-de-ia) que explica como a memória é estruturada para agentes.

**6. Histórico da conversa.** Os turnos anteriores na sessão atual. É isso que dá continuidade ao modelo em um chat.

**7. Resultados de ferramentas.** Quando o LLM recomenda uma ferramenta (busca, calculadora, consulta ao banco de dados) e o runtime a executa, o resultado dessa ferramenta volta para o contexto no próximo turno.

**8. Mensagem atual do usuário.** A nova pergunta ou instrução que o usuário acabou de enviar.

Todos esses oito itens disputam espaço na mesma janela de contexto finita. A Engenharia de Contexto é a disciplina de decidir o que entra, em que ordem e em que tamanho.

Voltando à nossa analogia do briefing: o system prompt é a descrição do cargo que entregamos ao colega, os exemplos são os trabalhos passados que apontamos como referência, os documentos recuperados são o fichário de leitura complementar, as ferramentas são os equipamentos que ele pode usar, a memória é o que aprendemos sobre ele e sobre o usuário em reuniões anteriores, o histórico da conversa é a reunião em que estamos agora, os resultados de ferramentas são as respostas que ele obteve ao operar seus equipamentos, e a mensagem atual do usuário é a última coisa que o usuário acabou de dizer. Todo o briefing precisa caber em uma única página. Essa página única é a janela de contexto.

Isso cobre todos os componentes do contexto. Agora, vamos ver os padrões comuns que usamos para preenchê-los.

Se você quiser se aprofundar em RAG, Bancos de Dados Vetoriais, Memória em Agentes e Uso de Ferramentas em Agentes, temos um programa completo sobre isso — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Padrões Comuns em Engenharia de Contexto

Antes de percorrermos os padrões, vamos ver o que realmente acontece a cada turno.

O contexto não fica armazenado pronto em nenhum lugar. Ele é reconstruído do zero em absolutamente todo turno. Buscamos peças de diferentes fontes e as montamos em um contexto novo para aquela única chamada.

Vamos ver isso como um diagrama:

```text
   Para cada novo turno, buscamos destas fontes:

      +----------+   +----------+   +----------+   +----------+
      |  System  |   |  Banco   |   |  Busca   |   | Exemplos |
      |  prompt  |   | memória  |   |   RAG    |   | few-shot |
      +----------+   +----------+   +----------+   +----------+

      +----------+   +----------+   +----------+   +----------+
      | Lista de |   | Saídas   |   |Histórico |   | Última   |
      |  tools   |   | de tools |   |conversa  |   | mensagem |
      |          |   |(se houver|   |          |   | usuário  |
      +----------+   +----------+   +----------+   +----------+

             Tudo combinado em uma única entrada:
                              ↓
                 +-------------------------------+
                 |       Contexto montado        |
                 |       (enviado ao LLM)        |
                 +-------------------------------+
                                |
                                ↓
                       LLM produz a saída
                                |
                                ↓
                 O próximo turno reconstrói o contexto
                 do zero (incluindo quaisquer novos
                 resultados de tools deste turno)
```

Aqui podemos ver que a Engenharia de Contexto não é uma configuração feita apenas uma vez. Ela é uma decisão renovada a cada turno. Cada padrão abaixo é uma ferramenta que usamos para preencher bem uma dessas caixas.

Vamos percorrer os padrões mais importantes.

**1. RAG (Retrieval-Augmented Generation).**

Em vez de despejar toda a base de conhecimento dentro do contexto, recuperamos apenas os trechos mais relevantes e os injetamos. Isso mantém o contexto enxuto e focado.

Combinamos o RAG com [chunking](/blog/estrategias-de-chunking-para-rag), [busca baseada em embeddings](/blog/banco-de-dados-vetorial-vector-database) e [re-ranking](/blog/reranker-em-rag-como-funciona) para garantir que exatamente os trechos certos cheguem ao contexto.

**2. Exemplos few-shot.**

Incluímos alguns pares de exemplo contendo a entrada e a saída desejada (de 2 a 5 é uma boa faixa inicial, embora o número ideal varie conforme a tarefa). O modelo aprende o padrão a partir dos exemplos e o segue. Essa é uma das maneiras mais baratas de elevar a qualidade.

**3. Chamada de ferramentas (Tool calling).**

Em vez de pedir ao modelo que faça tudo sozinho, entregamos ferramentas a ele e deixamos que recomende qual ferramenta usar quando necessário. O runtime então executa a ferramenta recomendada. As definições das ferramentas vivem no contexto, assim como os resultados das ferramentas quando retornam.

Essa é a base da construção de um [Agente de IA](/blog/o-que-e-agente-de-ia-como-funciona), e se sobrepõe fortemente à [Harness Engineering](/blog/harness-engineering-em-ia), que é o design mais amplo do loop, das ferramentas e do contexto dentro dos quais um agente opera. Também se sobrepõe à [Loop Engineering](/blog/loop-engineering-em-ia), que é o design do próprio ciclo repetitivo — quantos turnos o agente recebe, o que é carregado adiante e quando ele deve parar.

**4. Injeção de memória.**

Para agentes e sistemas de chat, mantemos uma memória de fatos importantes e injetamos apenas as fatias relevantes no contexto a cada novo turno. Não colocamos a memória inteira todas as vezes. Escolhemos o que é relevante para a tarefa atual.

**5. Gerenciamento do histórico da conversa.**

Em um chat longo, o histórico completo cresce além da janela de contexto. Usamos técnicas como [sumarização](/blog/compactacao-de-contexto-llms), janelas deslizantes (sliding windows) ou inclusão seletiva para manter o histórico da conversa dentro do orçamento.

**6. Formatação de saída.**

Informamos ao modelo o formato exato de saída que desejamos — JSON, um schema específico, uma tabela Markdown, um formulário estruturado. Colocar o requisito de formato no contexto torna o parsing nas etapas seguintes confiável.

Para um parsing verdadeiramente confiável, APIs de saídas estruturadas (structured outputs) e [restrições de JSON Schema](/blog/constrained-decoding-em-llms) (oferecidas pela maioria dos provedores de modelos modernos) são mais fortes do que apenas pedir formatação no prompt. O prompt pede o formato; o schema o impõe.

**7. Compressão de contexto.**

Quando o contexto bruto é longo demais, nós o comprimimos. Isso pode ser feito via sumarização, extração de fatos-chave ou reescrita estruturada. O objetivo é preservar o significado enquanto reduzimos a contagem de tokens.

**8. Reconstrução de contexto por etapa (para agentes).**

Em um agente de IA, cada etapa em [seu loop](/blog/loop-de-agente-de-ia) é uma nova chamada ao LLM com um contexto recém-construído. Entre as etapas, o estado do agente muda — chegam novos resultados de ferramentas, subtarefas são concluídas, planos são revisados. Reconstruímos o contexto para a próxima etapa usando apenas o que é relevante **naquele exato momento**: a subtarefa atual, o resultado de ferramenta mais recente e os fatos relevantes da memória. Não ficamos apenas concatenando tudo indefinidamente.

O agente que faz isso bem permanece focado. O agente que não faz acaba soterrado sob informações antigas e inúteis e falha na tarefa.

Isso cobre os padrões. Agora, vamos ver os erros comuns a evitar.

Para dominar Uso de Ferramentas em Agentes, Memória em Agentes e Arquitetura de Agentes de ponta a ponta, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Erros Comuns a Evitar

A maioria das falhas em aplicações de LLM são, na verdade, falhas de Engenharia de Contexto. Aqui estão os erros mais comuns.

**Erro 1: Entupir o contexto com tudo.**

Um contexto maior nem sempre é um contexto melhor. Quando há informação demais no contexto, o modelo se distrai, fica mais lento, custa mais caro e frequentemente produz respostas piores. O modelo precisa separar o sinal relevante em meio a muito ruído e, quanto mais ruído adicionamos, mais difícil isso fica. A comunidade hoje chama isso de **context rot** (apodrecimento de contexto) ou **degradação de contexto** — a queda gradual na qualidade das respostas conforme o contexto cresce além do que a tarefa realmente exige.

A solução é ser rigoroso sobre o que entra. Inclua apenas o necessário para este turno.

**Erro 2: Não incluir informação suficiente.**

O erro oposto. O modelo não consegue adivinhar o que não vê. Se esperamos que o modelo conheça a política de reembolsos da nossa empresa, essa política precisa estar no contexto.

A solução é perguntar: "Se eu estivesse fazendo esta tarefa, o que eu precisaria saber? Tudo isso está no contexto?"

A parte mais difícil é que esse conhecimento geralmente vive na cabeça das pessoas, em wikis e em anotações espalhadas pelo código, então não há nada pronto para colocar no contexto em primeiro lugar. O OKF é um padrão aberto para registrar exatamente esse conhecimento como arquivos Markdown simples que um agente consegue ler. Temos um artigo detalhado sobre [O que é OKF (Open Knowledge Format)?](/blog/o-que-e-okf-open-knowledge-format) que explica como ele funciona.

**Erro 3: Ordenação ruim.**

A ordem importa. O modelo presta mais atenção às informações no início (a área do system prompt) e no final (a mensagem mais recente). Colocar instruções críticas no meio de um contexto longo é a receita certa para o modelo ignorá-las. Esse é um fenômeno bem estudado chamado **["lost in the middle"](/blog/lost-in-the-middle-em-llms)** (perdido no meio) — os modelos genuinamente dedicam menos atenção a informações enterradas no meio de um contexto longo.

A solução é colocar regras e instruções no início, e a tarefa atual no final.

**Erro 4: Contexto obsoleto.**

Histórico antigo de conversa, resultados antigos de ferramentas, documentos recuperados antigos que não são mais relevantes — tudo isso polui o contexto e confunde o modelo.

A solução é podar ativamente o contexto. Se algo não for relevante para a etapa atual, remova-o.

**Erro 5: Falta de estrutura.**

Colar um paredão de texto no contexto sem cabeçalhos, sem separadores e sem rótulos dificulta a interpretação pelo modelo. Mesmo que os LLMs consigam ler texto não estruturado, a estrutura os ajuda a manter o foco.

A solução é usar marcadores claros de seção, cabeçalhos e formatação consistente.

**Erro 6: Instruções contraditórias.**

Quando o system prompt diz uma coisa e a mensagem do usuário diz outra, o modelo precisa adivinhar qual seguir. Quando dois documentos recuperados se contradizem, o modelo precisa escolher um.

A solução é projetar o contexto de modo que haja uma única resposta clara para "o que o modelo deve fazer agora".

Isso resume os erros comuns. Agora, vamos ver as boas práticas.

## Boas Práticas

Aqui estão as boas práticas que equipes experientes seguem.

**1. Trate o contexto como um orçamento.**

Cada token custa dinheiro e atenção. Decida desde o início quanto do contexto vai para o system prompt, quanto vai para a recuperação (retrieval), quanto vai para o histórico e quanto vai para a tarefa atual. Respeite esse orçamento.

**2. Mantenha o contexto focado na tarefa atual.**

Para cada chamada, pergunte: "Do que o modelo realmente precisa para executar esta única tarefa?" Inclua exatamente isso. Nada mais. As [Agent Skills](/blog/o-que-sao-agent-skills) aplicam essa regra às instruções — apenas uma descrição de uma linha de cada procedimento permanece carregada, e o passo a passo completo só é lido quando uma requisição corresponde a ele.

**3. Ordene do mais estável para o mais recente.**

System prompt no topo (estável, raramente muda), depois exemplos, depois conhecimento recuperado, depois memória, depois histórico da conversa e, por fim, a mensagem atual no final. Isso também funciona muito bem com [caching](/blog/prompt-caching-como-funciona) — as partes estáveis do contexto podem ser armazenadas em cache e reutilizadas.

**4. Use marcadores claros de seção.**

Cabeçalhos, divisores e rótulos tornam fácil para o modelo saber onde cada bloco começa e termina. Por exemplo:

```text
=== SISTEMA ===
Você é um assistente prestativo...

=== EXEMPLOS ===
Exemplo 1: ...
Exemplo 2: ...

=== DOCUMENTOS RECUPERADOS ===
[Doc 1]: ...
[Doc 2]: ...

=== CONVERSA ===
Usuário: ...
Assistente: ...

=== TAREFA ATUAL ===
Usuário: ...
```

Esse tipo de estrutura ajuda o modelo a encontrar exatamente o que precisa.

**Mantenha-se atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

**5. Teste o contexto, não apenas o modelo.**

Quando algo dá errado, a primeira pergunta deve ser: "o que estava no contexto quando isso falhou?" Registre em log o contexto completo das falhas. O bug geralmente está ali, e não no modelo.

**6. Itere sobre o contexto como qualquer outra peça de software.**

Versione-o. Faça diff dele. Faça testes A/B. Construa avaliações (evals) que meçam como o contexto se comporta em tarefas reais. Trate-o como um artefato de engenharia de primeira classe, e não como um texto solto improvisado de última hora.

**7. Comprima quando necessário, mas com cuidado.**

Sumarização e compressão economizam tokens, mas também perdem informações. Comprima apenas aquilo de que temos certeza de que não precisaremos em detalhes mais tarde.

**8. Construa pensando no pior caso.**

Em produção, o contexto às vezes crescerá de forma inesperada — conversas longas, documentos recuperados enormes, repetidas [chamadas de ferramentas](/blog/function-calling-em-llms-como-funciona). Projete o contexto para lidar graciosamente com o pior caso, e não apenas com o caso médio.

Isso conclui as boas práticas. Agora, vamos recapitular tudo.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **Engenharia de Contexto** é a prática de projetar, organizar e gerenciar tudo o que entra na janela de contexto do LLM para que o modelo consiga executar sua tarefa de forma confiável.
- **A grande ideia:** O LLM é um colega brilhante sem memória. A Engenharia de Contexto é o briefing que entregamos a ele todas as vezes.
- **Por que importa:** Os LLMs são stateless. A saída é decidida inteiramente pelo que está no contexto. Conforme as aplicações ficam mais complexas (RAG, agentes, múltiplas etapas), o contexto passa a ser o principal lugar onde o trabalho acontece.
- **Engenharia de Prompt vs Engenharia de Contexto:** A Engenharia de Prompt é a redação de uma única instrução. A Engenharia de Contexto é o design de todo o ambiente de informação. A Engenharia de Prompt é um subconjunto da Engenharia de Contexto.
- **Os componentes:** System prompt, exemplos (few-shot), documentos recuperados (RAG), ferramentas e descrições de ferramentas, memória, histórico da conversa, resultados de ferramentas e a mensagem atual do usuário.
- **Padrões comuns:** RAG, exemplos few-shot, chamada de ferramentas, injeção de memória, gerenciamento do histórico da conversa, formatação de saída, compressão de contexto e reconstrução de contexto por etapa para agentes.
- **Erros comuns:** Entupir o contexto demais, não incluir informação suficiente, ordenação ruim, contexto obsoleto, falta de estrutura e instruções contraditórias.
- **Boas práticas:** Tratar o contexto como um orçamento, mantê-lo focado na tarefa atual, ordenar do mais estável para o mais recente, usar marcadores claros de seção, registrar em log e testar o contexto, iterar sobre ele como software, comprimir com cuidado e construir para o pior caso.
- **Em palavras simples:** Engenharia de Contexto = Passar um briefing ao LLM com a informação certa, no formato certo, no momento certo.

A Engenharia de Contexto é a nova habilidade mais importante para construir aplicações de IA confiáveis. O modelo é o motor, mas o contexto é o combustível. Um ótimo contexto com um modelo mediano frequentemente vence um contexto mediano com um ótimo modelo.

Portanto, da próxima vez que estivermos depurando uma aplicação de IA que não está se comportando bem, a primeira pergunta não deve ser "o modelo está errado?" — deve ser "o contexto está certo?".

## Perguntas Frequentes

### Um contexto maior é sempre melhor para um LLM?

Não. Quando há informação demais no contexto, o modelo se distrai, fica mais lento, custa mais caro e frequentemente produz respostas piores. Essa queda gradual na qualidade da resposta conforme o contexto cresce além do que a tarefa exige é chamada de context rot ou degradação de contexto. Devemos incluir apenas o que é necessário para o turno atual.

### Um modelo mais fraco pode vencer um modelo mais forte se tiver um contexto melhor?

Sim. Um modelo fraco com um ótimo contexto pode superar um modelo forte com um contexto ruim. A saída do LLM é decidida inteiramente pelo contexto de entrada. O modelo é o motor, mas o contexto é o combustível.

### Um LLM se lembra de chamadas anteriores?

Não. Os LLMs são stateless, portanto não se lembram de nada entre chamadas. Cada requisição começa do zero, e a única coisa que o modelo sabe é o que incluímos na janela de contexto. É por isso que o contexto é reconstruído do zero em cada turno.

### Onde devemos posicionar instruções importantes em um contexto longo?

Devemos posicionar regras e instruções no início e a tarefa atual no final. O modelo presta mais atenção ao início e ao fim, e dedica menos atenção às informações enterradas no meio. Isso é conhecido como o problema "lost in the middle".

### Pedir JSON no prompt é suficiente para um parsing confiável?

Não para um parsing verdadeiramente confiável. Colocar o requisito de formato no contexto ajuda, mas APIs de saídas estruturadas (structured outputs) e restrições de JSON Schema são mais fortes do que apenas formatação baseada em prompt. O prompt pede o formato, e o schema o impõe.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/context-engineering).
