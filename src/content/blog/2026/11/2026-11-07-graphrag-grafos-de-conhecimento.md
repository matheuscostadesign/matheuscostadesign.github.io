---
title: "GraphRAG: como grafos de conhecimento elevam a precisão do RAG"
description: "GraphRAG é um tipo de RAG que combina grafos de conhecimento e busca vetorial para encontrar informações mais conectadas antes de o LLM responder à pergunta."
slug: graphrag-grafos-de-conhecimento
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/graphrag.webp
imageCaption: "Ilustração do funcionamento do GraphRAG conectando entidades e relações em um grafo de conhecimento para aprimorar a recuperação"
comments: true
---

GraphRAG é um tipo de RAG que utiliza um grafo de conhecimento para encontrar informações melhores e mais conectadas antes de responder. Em palavras simples, ele conhece não apenas os fatos presentes nos nossos dados, mas também como esses fatos se relacionam entre si.

Neste artigo, vamos aprender sobre o GraphRAG e como ele melhora a recuperação combinando um grafo de conhecimento com a [busca vetorial](/blog/banco-de-dados-vetorial-vector-database).

Vamos cobrir os seguintes tópicos:

- O que é GraphRAG?
- Por que o RAG normal não é suficiente
- A visão geral do GraphRAG
- Como o GraphRAG constrói o grafo de conhecimento
- Como o GraphRAG responde a uma pergunta
- Busca local vs Busca global
- Quando usar GraphRAG
- Trade-offs do GraphRAG
- Resumo Rápido

## O que é GraphRAG?

Imagine perguntar à base de conhecimento da sua empresa: "Como nosso CEO está conectado ao nosso maior cliente por meio de projetos passados?" e receber uma resposta clara e conectada, em vez de uma pilha de chunks desconexos. É exatamente isso que o GraphRAG torna possível.

Vamos começar pelo próprio nome.

**GraphRAG = Graph + RAG.**

A parte "Graph" refere-se a um **grafo de conhecimento** (knowledge graph), no qual cada elemento importante dos nossos documentos se torna um nó, e cada relação entre esses elementos se torna uma conexão.

A parte "RAG" refere-se a **[Retrieval-Augmented Generation](/blog/como-funciona-rag-retrieval-augmented-generation)**, onde buscamos informações relevantes em nossos dados e as enviamos ao LLM junto com a pergunta, para que ele possa responder corretamente.

Em palavras simples:

**GraphRAG = RAG que usa um grafo de conhecimento para encontrar informações melhores e mais conectadas antes de responder.**

Para facilitar o entendimento, podemos pensar em um grafo de conhecimento como uma pequena Wikipédia dos nossos próprios dados, em que cada coisa importante é uma página e cada link entre duas páginas explica como elas se relacionam.

O GraphRAG é uma das várias vertentes avançadas de RAG. Outra delas é o [Agentic RAG](/blog/agentic-rag-como-funciona), no qual o agente decide o que recuperar e quando. Uma técnica relacionada é o [HyDE](/blog/hyde-em-rag-como-funciona), em que buscamos com uma resposta hipotética em vez da pergunta crua para recuperar chunks melhores.

## Por que o RAG normal não é suficiente

Antes de aprofundar no GraphRAG, precisamos entender primeiro onde o RAG normal encontra dificuldades.

O RAG normal funciona assim:

- Dividimos nossos documentos em pequenos [chunks](/blog/estrategias-de-chunking-para-rag).
- Convertemos cada chunk em um [embedding](/blog/o-que-sao-embeddings) (um vetor de números).
- Quando o usuário faz uma pergunta, convertemos a pergunta em um embedding também.
- Encontramos os chunks cujos embeddings estão mais próximos da pergunta.
- Passamos esses chunks para o LLM como contexto.

Isso funciona muito bem para perguntas simples em que a resposta está dentro de um ou dois chunks.

Mas existe um porém.

Suponha que nossos documentos falem sobre muitas pessoas, empresas, produtos e eventos. O usuário pergunta:

> "Como a Pessoa A está conectada à Empresa X por meio do seu histórico profissional?"

Para responder isso, precisamos:

- Encontrar a Pessoa A.
- Encontrar suas empresas anteriores.
- Descobrir quais dessas empresas têm ligação com a Empresa X.
- Combinar tudo isso em uma única resposta.

O RAG normal não consegue fazer isso bem. Ele seleciona chunks que parecem similares à pergunta, mas não consegue de fato **seguir as conexões** entre pessoas, empresas e eventos. A informação está espalhada por muitos chunks, e a [busca por similaridade](/blog/busca-ann-approximate-nearest-neighbor) sozinha não consegue costurá-los.

Esse tipo de pergunta é chamado de **pergunta multi-hop** (múltiplos saltos), porque respondê-la exige mais de um salto entre diferentes pedaços de informação.

Percebe o problema? A informação está conectada como uma teia, mas o RAG normal trata cada chunk como uma ilha isolada.

É aqui que o GraphRAG entra em cena.

## A visão geral do GraphRAG

Antes de entrarmos nos detalhes, vamos entender a visão geral.

O GraphRAG funciona em duas fases:

- **Fase de indexação:** Lemos todos os nossos documentos uma vez e construímos um grafo de conhecimento a partir deles. Esse grafo armazena cada elemento importante (entidade) e como ele se conecta a outros elementos (relação).
- **Fase de consulta (query):** Quando o usuário faz uma pergunta, localizamos a parte relevante do grafo, percorremos as conexões, coletamos as informações certas e passamos tudo para o LLM como contexto.

Assim, o trabalho pesado é feito uma única vez durante a indexação, e cada pergunta do usuário passa pela fase de consulta, que é mais leve.

Podemos visualizar o fluxo completo abaixo:

```text
   FASE DE INDEXAÇÃO (executada uma vez)
   ---------------------------------------------------------
   Documentos
       |
       v
   Dividir em Chunks
       |
       v
   Extrair Entidades + Relações (usando LLM)
       |
       v
   Construir Grafo de Conhecimento
       |
       v
   Agrupar nós em Comunidades
       |
       v
   Escrever Resumos das Comunidades (usando LLM)
       |
       v
   Armazenado: Grafo + Embeddings + Resumos

   ---------------------------------------------------------

   FASE DE CONSULTA (executada a cada pergunta)
   ---------------------------------------------------------
   Pergunta do Usuário
       |
       v
   Encontrar entidades iniciais (similaridade + extração)
       |
       v
   Percorrer conexões + coletar chunks + resumos
       |
       v
   Passar tudo para o LLM como contexto
       |
       v
   Resposta Final
```

**Planejando sua migração para a área de IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para papéis como:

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

Agora, vamos decodificar cada fase.

## Como o GraphRAG constrói o grafo de conhecimento

Esta é a **fase de indexação**. Ela acontece uma única vez, antes de qualquer usuário fazer uma pergunta.

Digamos que nossos documentos contenham um parágrafo como este:

> "Alice trabalhou na Acme como engenheira. A Acme foi adquirida pela Globex em 2020. Bob era o CEO da Globex naquela época."

Um pipeline de RAG normal apenas dividiria isso em chunks e armazenaria os embeddings.

O GraphRAG faz mais. Ele usa um LLM para ler o texto e extrair duas coisas:

- **Entidades:** os elementos importantes mencionados, como pessoas, empresas, datas e produtos. Aqui, as entidades são `Alice`, `Acme`, `Globex` e `Bob`.
- **Relações:** como essas entidades estão conectadas, como "trabalhou na", "adquiriu", "CEO da". Aqui, as relações são `Alice -> trabalhou na -> Acme`, `Globex -> adquiriu -> Acme` e `Bob -> CEO da -> Globex`.

Podemos visualizar o grafo abaixo:

```text
   Alice ----(trabalhou na)----> Acme
                                  ^
                                  |
                              (adquiriu)
                                  |
   Bob --------(CEO da)-------> Globex
```

Aqui, cada entidade é um **nó** (node) e cada relação é uma **aresta** (edge) que conecta dois nós.

O GraphRAG repete esse processo para cada chunk dos nossos documentos. Aos poucos, um grande grafo de conhecimento é construído. A mesma entidade encontrada em chunks diferentes é unificada em um único nó, de modo que todas as informações sobre a `Globex` acabam concentradas no mesmo lugar.

Há ainda mais uma etapa. Depois que o grafo é construído, o GraphRAG agrupa nós fortemente conectados em **comunidades** (communities). Uma comunidade é um pequeno agrupamento de nós que falam sobre um tema semelhante, como "história da aquisição da Acme" ou "carreira do Bob". Para cada comunidade, um LLM escreve um breve **resumo de comunidade** em linguagem natural.

Portanto, após a indexação, temos:

- Um grafo de entidades e relações.
- Embeddings para cada entidade, relação, chunk e resumo de comunidade.
- Resumos de comunidade para grupos de entidades relacionadas.

Recalcular todos esses embeddings a cada reindexação fica caro, por isso temos um artigo detalhado sobre [como funciona um Cache de Embeddings](/blog/cache-de-embeddings-como-funciona) que explica como pular os itens que não mudaram.

**Nota:** O GraphRAG não descarta os embeddings. Ele os mantém e os utiliza em conjunto com o grafo. Assim, na hora da consulta, podemos encontrar o ponto de partida certo no grafo usando embeddings e, a partir dali, percorrer as conexões.

Nossa camada de conhecimento está pronta agora.

Para aprender RAG, Bancos de Dados Vetoriais, embeddings e fundamentos de LLMs em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como o GraphRAG responde a uma pergunta

Esta é a **fase de consulta**. Ela acontece toda vez que um usuário pergunta algo.

Digamos que o usuário pergunte:

> "Como Alice está conectada a Bob?"

O GraphRAG resolve isso em poucos passos simples:

- **Passo 1:** Converte a pergunta em um embedding e encontra as entidades mais relevantes no grafo por similaridade de embeddings. Também identifica quaisquer entidades mencionadas diretamente na pergunta. Aqui, as entidades iniciais são `Alice` e `Bob`.
- **Passo 2:** Percorre as conexões a partir desses nós. De `Alice`, chegamos a `Acme`. De `Acme`, chegamos a `Globex`. De `Globex`, chegamos a `Bob`. Agora temos um caminho.
- **Passo 3:** Coleta os nós relevantes, as arestas, os chunks de texto originais e os resumos de comunidade ao longo desse caminho, passando tudo isso para o LLM como contexto junto com a pergunta original.
- **Passo 4:** O LLM gera uma resposta limpa e conectada.

A resposta ficaria assim:

> "Alice trabalhou na Acme. A Acme foi posteriormente adquirida pela Globex, onde Bob era o CEO. Portanto, Alice está conectada a Bob por meio da aquisição da Acme pela Globex."

Aqui podemos ver que a resposta puxa informações de três frases diferentes do documento original e as conecta usando o grafo. O RAG normal teria dificuldades nesse cenário porque nenhum chunk isolado contém a cadeia completa.

Esse é o poder do GraphRAG. Ele não apenas encontra chunks similares. Ele percorre as relações e traz de volta uma história conectada. Funciona perfeitamente.

O problema está resolvido.

## Busca local vs Busca global

O GraphRAG suporta duas maneiras diferentes de pesquisar no grafo, dependendo do tipo de pergunta.

A **busca local** (local search) é usada quando a pergunta trata de uma entidade específica ou de uma pequena região do grafo.

Por exemplo: "Qual é o papel de Alice na Acme?"

Aqui, precisamos olhar apenas para a área do grafo ao redor de `Alice` e `Acme`. Coletamos um pequeno subgrafo, os chunks de texto conectados e passamos tudo para o LLM.

A **busca global** (global search) é usada quando a pergunta trata de todo o conjunto de dados e exige um entendimento de alto nível.

Por exemplo: "Quais são os principais temas em todos os documentos da nossa empresa?"

Aqui, nenhum subgrafo isolado é suficiente. Precisamos de uma visão mais ampla. Por isso, o GraphRAG utiliza os **resumos de comunidade** criados durante a indexação, fazendo isso em duas etapas:

- **Etapa Map:** Para cada resumo de comunidade, o LLM produz uma pequena resposta parcial em paralelo, junto com uma pontuação de relevância.
- **Etapa Reduce:** O LLM pega as respostas parciais com maior pontuação e as combina em uma única resposta final.

Esse estilo map-reduce permite que a busca global escale para milhares de comunidades sem estourar a janela de contexto.

Em palavras simples:

- **Busca local** = dar zoom em uma parte específica do grafo.
- **Busca global** = afastar o zoom, fazer uma pequena pergunta para cada comunidade (map) e depois unir as respostas (reduce).

É assim que o GraphRAG lida tanto com perguntas específicas quanto com perguntas abrangentes usando o mesmo grafo subjacente.

Se você quiser se aprofundar em RAG, [Engenharia de Contexto](/blog/engenharia-de-contexto-context-engineering), embeddings e Bancos de Dados Vetoriais, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Quando usar GraphRAG

O GraphRAG nem sempre é a escolha certa. Ele é mais útil quando:

- Nossos documentos têm muitas entidades conectadas, como pessoas, produtos, empresas e eventos.
- Os usuários fazem perguntas que exigem informações combinadas de múltiplos chunks.
- Os usuários fazem perguntas de alto nível sobre todo o conjunto de dados, e não apenas sobre um único fato.
- O conjunto de dados é rico em relacionamentos, como artigos científicos, documentos jurídicos, bases de conhecimento corporativas ou arquivos de notícias.

Por exemplo, um escritório de advocacia possui milhares de processos, decisões judiciais e contratos. Um advogado pergunta: "Quais juízes decidiram a nosso favor em casos de propriedade intelectual envolvendo nossos três maiores clientes?" Para responder a isso, o sistema precisa conectar juízes, processos, decisões e clientes em diversos documentos. O RAG normal não consegue fazer isso. O GraphRAG facilita muito a nossa vida aqui.

Se o nosso caso de uso for simples, em que um único chunk normalmente basta para responder à pergunta, então o RAG normal é mais rápido, mais barato e suficiente.

Além disso, nem todo grafo de conhecimento precisa ser extraído por um LLM. Equipes também constroem grafos manualmente, como arquivos markdown simples que apontam uns para os outros, e o OKF é o padrão aberto criado exatamente para isso. Temos um artigo detalhado sobre [O que é OKF (Open Knowledge Format)?](/blog/o-que-e-okf-open-knowledge-format) que explica como esses links transformam uma pasta de arquivos em um grafo que um agente pode percorrer.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Trade-offs do GraphRAG

O GraphRAG é poderoso, mas vem acompanhado de trade-offs:

- **A indexação é cara.** Construir o grafo exige muitas chamadas de LLM para extrair entidades, relações e resumos de comunidade. Isso consome tempo e dinheiro.
- **O armazenamento é mais pesado.** Armazenamos o grafo, os embeddings e os resumos juntos, e não apenas chunks.
- **Atualizações não são gratuitas.** Quando chegam novos documentos, o grafo e os resumos precisam ser atualizados, não apenas o banco vetorial.
- **A engenharia é mais complexa.** Precisamos manter um banco de dados de grafos ou uma estrutura de grafo junto com o armazenamento vetorial.

Vamos colocar em tabela as diferenças entre o RAG normal e o GraphRAG para facilitar o entendimento e ajudar você a decidir qual escolher conforme seu caso de uso.

| Aspecto | RAG Normal | GraphRAG |
| --- | --- | --- |
| Estilo de recuperação | Busca por similaridade em chunks | Percorrer grafo de conhecimento + busca por similaridade |
| Melhor para | Perguntas de fato único | Perguntas multi-hop e de alto nível |
| Custo de indexação | Baixo | Alto (muitas chamadas de LLM) |
| Armazenamento | Banco vetorial de chunks | Grafo + vetores + resumos de comunidade |
| Esforço de engenharia | Simples | Mais complexo |
| Qualidade das respostas em dados conectados | Limitada | Muito melhor |

Portanto, o GraphRAG torna a recuperação muito mais inteligente, mas custa mais para configurar e manter. Na prática, o GraphRAG só compensa o investimento quando nossos dados são ricos em relacionamentos e nossos usuários realmente fazem perguntas multi-hop. Para todo o restante, o RAG normal é o melhor ponto de partida.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **GraphRAG = Graph + RAG.** É um RAG que utiliza um grafo de conhecimento em conjunto com a busca vetorial.
- **Limitação do RAG normal.** O RAG normal não consegue seguir conexões entre múltiplos chunks, o que torna perguntas multi-hop difíceis.
- **Fase de indexação.** O GraphRAG usa um LLM para extrair entidades e relações dos documentos e construir um grafo de conhecimento. Ele também cria resumos de comunidade.
- **Fase de consulta.** O GraphRAG encontra as entidades iniciais por similaridade de embeddings, percorre o grafo, coleta nós conectados, arestas, chunks e resumos e envia tudo ao LLM.
- **Busca local.** Usada para perguntas específicas sobre uma pequena área do grafo.
- **Busca global.** Usada para perguntas abrangentes, alimentada por resumos de comunidade com uma etapa de map-reduce.
- **Quando usar.** Quando os dados são ricos em conexões e as perguntas atravessam múltiplas entidades.
- **Trade-off.** Respostas melhores, mas com maior custo de indexação, armazenamento e complexidade.

## Perguntas Frequentes

### O GraphRAG substitui embeddings e busca vetorial?

Não. O GraphRAG não descarta embeddings. Ele mantém embeddings para cada entidade, relação, chunk e resumo de comunidade, e os utiliza junto com o grafo. Na hora da consulta, os embeddings ajudam a encontrar o ponto de partida certo no grafo, e a partir dali o GraphRAG percorre as conexões.

### O GraphRAG é sempre melhor do que o RAG normal?

Não. O GraphRAG entrega respostas muito melhores em dados conectados, mas a indexação é cara, o armazenamento é mais pesado e a engenharia é mais complexa. Se um único chunk normalmente basta para responder a uma pergunta, o RAG normal é mais rápido, mais barato e suficiente. O GraphRAG vale o custo apenas quando os dados são ricos em relacionamentos e os usuários fazem perguntas multi-hop.

### O que é uma pergunta multi-hop em RAG?

Uma pergunta multi-hop é uma pergunta que exige mais de um salto entre diferentes pedaços de informação para ser respondida. Por exemplo, "Como a Pessoa A está conectada à Empresa X por meio do seu histórico profissional?" exige encontrar a Pessoa A, suas empresas anteriores e a ligação com a Empresa X. O RAG normal sofre nesse caso porque a busca por similaridade sozinha não consegue unir chunks espalhados.

### O que acontece no GraphRAG quando novos documentos são adicionados?

Quando novos documentos chegam, o grafo e os resumos de comunidade precisam ser atualizados, não apenas o armazenamento de embeddings. Esse é um dos trade-offs do GraphRAG. Construir e atualizar o grafo exige muitas chamadas de LLM para extrair entidades, relações e resumos, o que custa tempo e dinheiro.

### Um grafo de conhecimento sempre precisa ser construído por um LLM?

Não. Nem todo grafo de conhecimento precisa ser extraído por um LLM. Equipes também escrevem grafos manualmente como arquivos markdown simples ligados entre si, e o OKF é o padrão aberto criado exatamente para isso. O GraphRAG em si usa um LLM para extrair entidades e relações durante a fase de indexação.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/graphrag).
