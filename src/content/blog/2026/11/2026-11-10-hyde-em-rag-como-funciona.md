---
title: "HyDE em RAG: como embeddings de documentos hipotéticos melhoram a busca"
description: "HyDE (Hypothetical Document Embeddings) é uma técnica de RAG em que a IA gera uma resposta hipotética e a utiliza para melhorar a busca vetorial."
slug: hyde-em-rag-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-hyde-work.webp
imageCaption: "Ilustração conceitual sobre o funcionamento do HyDE (Hypothetical Document Embeddings) na etapa de busca em arquiteturas RAG."
comments: true
---

HyDE (Hypothetical Document Embeddings) é uma técnica de RAG em que primeiro pedimos ao modelo de IA para escrever uma resposta fictícia para a pergunta e, em seguida, fazemos a busca usando essa resposta fictícia em vez da pergunta original.

Neste artigo, vamos aprender como o HyDE funciona no RAG — esse truque inteligente de pesquisar usando uma resposta fictícia. Também veremos por que pesquisar apenas com a pergunta pura é fraco, por que uma resposta fictícia busca melhor, como o HyDE funciona passo a passo com um exemplo prático e quando usá-lo no mundo real.

Vamos abordar os seguintes tópicos:

- O que é RAG em palavras simples?
- Qual é o problema de busca no RAG?
- Por que pesquisar com a pergunta é fraco
- O que é HyDE?
- Por que pesquisar com uma resposta fictícia funciona melhor
- Como o HyDE funciona passo a passo
- Um exemplo prático de HyDE
- Um exemplo simples de código do HyDE
- Vantagens do HyDE
- Desvantagens do HyDE
- Quando usar o HyDE
- Resumo

## O que é RAG em palavras simples?

Antes de mergulhar no HyDE, precisamos entender o que é RAG.

**RAG significa Retrieval-Augmented Generation (Geração Aumentada por Recuperação). É uma forma de fazer um modelo de IA responder usando os nossos próprios documentos em vez de depender apenas do que ele já sabe.**

RAG = Retrieval (Recuperação) + Augmented (Aumentada) + Generation (Geração).

Vamos dividir isso em partes:

- **Retrieval (Recuperação)** significa pesquisar e buscar os trechos certos de texto nos nossos documentos.
- **Augmented (Aumentada)** significa adicionar a informação recuperada ao prompt (contexto) antes de enviá-lo ao modelo de IA.
- **Generation (Geração)** significa o modelo de IA escrever uma resposta usando esses trechos de texto.

Suponha que temos um grande manual da empresa com milhares de páginas. Um novo funcionário pergunta: "Quantos dias de férias eu tenho por ano?". O modelo de IA nunca leu o nosso manual privado. Portanto, ele não consegue responder corretamente por conta própria.

É aí que o RAG entra em ação. Primeiro, o RAG pesquisa no manual e encontra as poucas linhas que falam sobre férias. Depois, entrega essas linhas ao modelo de IA. Por fim, o modelo lê essas linhas e escreve uma resposta clara.

É assim que o RAG permite que o modelo responda a partir dos nossos próprios dados. Se você quiser uma visão mais aprofundada do fluxo completo do RAG, pode ler o artigo sobre [como funciona o RAG](/blog/como-funciona-rag-retrieval-augmented-generation).

## Qual é o problema de busca no RAG?

Todo o poder do RAG depende de uma coisa: a etapa de busca precisa encontrar o texto certo.

Se a busca trouxer as páginas erradas, o modelo recebe informações erradas. E, consequentemente, a resposta também sairá errada.

Portanto, a etapa de busca é o coração do RAG. Agora, vamos entender como essa busca realmente acontece.

A busca no RAG não funciona procurando palavras exatas. Ela funciona combinando **significado**.

Para combinar significado, convertemos o texto em números. Esses números são chamados de **[embedding](/blog/o-que-sao-embeddings)**.

**Um embedding é uma lista de números que representa o significado de um trecho de texto.**

Em palavras simples, um embedding é o significado do texto escrito na linguagem dos números.

A regra principal é simples: dois textos com significado semelhante recebem números semelhantes. Dois textos com significados diferentes recebem números diferentes.

Também cortamos os nossos documentos grandes em pedaços menores. Cada pedaço pequeno é chamado de **[chunk](/blog/estrategias-de-chunking-para-rag)**, ou seja, um bloco curto de texto, como um único parágrafo.

Assim, no RAG, fazemos o seguinte: primeiro, convertemos cada chunk do nosso documento em um embedding e o armazenamos. Depois, quando o usuário faz uma pergunta, também convertemos a pergunta em um embedding. Em seguida, comparamos o embedding da pergunta com todos os embeddings armazenados. Por fim, selecionamos os chunks cujos embeddings estão mais próximos do embedding da pergunta.

É assim que o RAG encontra o texto certo ao [comparar significados](/blog/busca-semantica-como-funciona).

O repositório que guarda todos esses embeddings e encontra os mais próximos é chamado de banco de dados vetorial (vector database). Temos um artigo detalhado sobre [como funciona um banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database) que explica isso em profundidade.

## Por que pesquisar com a pergunta é fraco

Agora, aqui está o ponto crítico.

Uma pergunta e uma resposta muitas vezes não se parecem. Elas vivem em mundos diferentes.

Suponha que o usuário pergunte: "Por que a bateria do meu notebook está acabando tão rápido?"

A resposta real dentro dos nossos documentos pode dizer algo assim:

> Aplicativos em segundo plano, brilho de tela elevado e desgaste antigo da bateria reduzem a autonomia. Fechar aplicativos sem uso e diminuir o brilho melhora a duração da bateria.

Repare no problema. A pergunta é curta e usa palavras como "acabando" e "rápido". A resposta é detalhada e usa termos como "aplicativos em segundo plano", "brilho" e "desgaste da bateria".

Uma pergunta e sua resposta são escritas em dois estilos diferentes. Por isso, seus embeddings nem sempre ficam próximos um do outro.

Ou seja, quando pesquisamos usando apenas a pergunta, a distância de significado é grande. A busca pode deixar passar a resposta perfeita que está ali nos nossos documentos.

Essa é a fraqueza de pesquisar com a pergunta: estamos comparando uma pergunta com respostas, mas perguntas e respostas têm formatos diferentes.

## O que é HyDE?

É aqui que entra o HyDE.

**HyDE significa Hypothetical Document Embeddings (Embeddings de Documentos Hipotéticos). É uma técnica em que primeiro pedimos ao modelo de IA para escrever uma resposta fictícia para a pergunta e, depois, fazemos a busca usando essa resposta fictícia em vez da pergunta.**

Em palavras simples, HyDE = Hypothetical (Hipotético) + Document (Documento) + Embeddings.

Vamos quebrar o conceito:

- **Hypothetical (Hipotético)** significa imaginário ou inventado. É uma resposta de palpite.
- **Document (Documento)** significa um trecho de texto que se parece com uma resposta real.
- **Embeddings** significa o significado desse texto escrito em forma de números.

A ideia central é um truque genial: uma resposta se parece com uma resposta. Portanto, se queremos encontrar uma resposta real, devemos pesquisar usando algo que tenha formato de resposta.

A pergunta não se parece com uma resposta. Mas uma resposta fictícia se parece com uma resposta.

Então, dizemos ao modelo de IA: "Finja que você sabe a resposta e escreva-a". Essa resposta inventada é chamada de **documento hipotético** (hypothetical document).

Nós não mostramos essa resposta fictícia para o usuário. Nem sequer confiamos que ela esteja correta. Nós a usamos apenas como uma chave de busca melhor — ou seja, o texto com o qual vamos pesquisar.

Esse é o coração do HyDE: pesquisamos com uma resposta fictícia para encontrar a resposta real.

**Planejando sua transição para a área de IA?**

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Por que pesquisar com uma resposta fictícia funciona melhor

Agora, a pergunta que surge é: por que uma resposta fictícia ajuda se ela pode até conter fatos errados?

A resposta está no formato, não nos fatos.

Quando o modelo escreve uma resposta fictícia sobre descarga de bateria, ele naturalmente usa expressões como "aplicativos em segundo plano", "brilho da tela" e "saúde da bateria". Esse é o mesmo tipo de vocabulário que a resposta real nos nossos documentos utiliza.

Assim, a resposta fictícia e a resposta real passam a se parecer. Seus embeddings ficam próximos. E embeddings próximos significam uma correspondência de busca forte.

Vamos visualizar esse espaço de significados abaixo:

```text
      Espaço de significados (significados semelhantes ficam próximos)

   [ Pergunta ]                                     ----- longe -----+
   "bateria acabando rápido"                                         |
                                                                     v
                                          +------------------------------+
   [ Resposta fictícia ]  --- perto --->  | [ Chunk da resposta real ]   |
   "apps em segundo plano, brilho,        | "apps em segundo plano, alto |
    saúde da bateria"                     |  brilho e saúde da bateria   |
                                          |  reduzem a autonomia"        |
                                          +------------------------------+
```

Aqui, podemos ver que a pergunta fica longe do chunk da resposta real porque tem outro formato. A resposta fictícia fica perto do chunk da resposta real porque ambos usam palavras típicas de resposta. Logo, pesquisar com a resposta fictícia aterrissa muito mais perto da resposta verdadeira.

> Não estamos pesquisando com a pergunta. Estamos pesquisando com algo que tem o formato da resposta.

Mesmo que a resposta fictícia erre algum fato, ela ainda aponta a busca na direção certa. Os fatos errados são descartados depois, porque usamos apenas os documentos reais para escrever a resposta final.

É assim que uma resposta fictícia se torna uma chave de busca poderosa.

Para aprender como embeddings, Vector Databases e RAG se conectam, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como o HyDE funciona passo a passo

A melhor maneira de aprender isso é acompanhando um exemplo. Vamos percorrer o HyDE passo a passo.

**Passo 1:** O usuário faz uma pergunta. Por exemplo: "Por que a bateria do meu notebook está acabando tão rápido?"

**Passo 2:** Enviamos essa pergunta ao modelo de IA com uma instrução simples. Dizemos: "Escreva uma resposta curta para esta pergunta, mesmo que você não tenha certeza." O modelo escreve uma resposta fictícia, que é o nosso documento hipotético.

**Passo 3:** Convertemos essa resposta fictícia em um embedding, ou seja, transformamos o texto em uma lista de números que guarda seu significado.

**Passo 4:** Comparamos esse embedding com todos os embeddings armazenados dos nossos chunks de documentos reais. Escolhemos os chunks mais próximos em significado.

**Passo 5:** Pegamos esses chunks reais e os enviamos ao modelo de IA junto com a pergunta original.

**Passo 6:** O modelo lê os chunks reais e escreve a resposta final. Essa resposta final é baseada nos nossos documentos reais, e não na resposta fictícia.

Assim, a resposta fictícia é usada apenas no meio do caminho, somente para melhorar a busca. A resposta final vem de dados reais.

Podemos visualizar o fluxo completo abaixo:

```text
   [ Pergunta do usuário ]
             |
             v
   +-------------------------+
   | Modelo de IA escreve    |   <- "mesmo sem certeza"
   | uma resposta fictícia   |
   +-------------------------+
             |
             v
   +-------------------------+
   | Transforma a resposta   |
   | fictícia em embedding   |
   +-------------------------+
             |
             v
   +-------------------------+        +--------------------------+
   | Pesquisa nos chunks de  | -----> | Escolhe os chunks reais  |
   | documentos armazenados  |        | mais próximos            |
   +-------------------------+        +--------------------------+
                                                   |
         [ Pergunta do usuário ] ----------------> |
                                                   v
                                      +--------------------------+
                                      | Modelo de IA escreve a   |
                                      | resposta final usando    |
                                      | apenas os chunks reais   |
                                      +--------------------------+
                                                   |
                                                   v
                                          [ Resposta final ]
```

Aqui, vemos que a resposta fictícia é usada apenas na etapa intermediária para aprimorar a busca. Os chunks reais e a pergunta original seguem para a última etapa, e a resposta final é gerada exclusivamente a partir dos documentos reais.

É assim que o HyDE funciona do começo ao fim.

## Um exemplo prático de HyDE

Vamos organizar em uma tabela a diferença entre a busca normal de RAG e a busca com HyDE para facilitar a compreensão.

| Etapa | RAG normal | HyDE |
| --- | --- | --- |
| Com o que pesquisamos | A pergunta do usuário | Uma resposta fictícia escrita pelo modelo |
| Formato do texto de busca | Curto e em forma de pergunta | Detalhado e em forma de resposta |
| Proximidade com respostas reais | Frequentemente distante em significado | Frequentemente próximo em significado |
| Fonte da resposta final | Documentos reais | Documentos reais |

Aqui, podemos ver a diferença central. O RAG normal pesquisa com a pergunta. O HyDE pesquisa com uma resposta fictícia. Ambos escrevem a resposta final a partir de documentos reais, mas o HyDE geralmente encontra chunks melhores logo de início.

Agora, vamos observar a diferença de significado usando números simples, apenas para fins didáticos.

Suponha que a proximidade seja medida de 0 a 1, onde 1 significa significado idêntico e 0 significa significado completamente diferente.

- Embedding da pergunta comparado ao chunk da resposta real: proximidade de 0,55.
- Embedding da resposta fictícia comparado ao chunk da resposta real: proximidade de 0,88.

Aqui, percebemos que a resposta fictícia fica muito mais próxima da resposta real. Assim, a busca encontra o chunk correto com muito mais facilidade usando HyDE.

**Observação:** Esses números são apenas ilustrativos para facilitar o entendimento. Os valores reais dependem do modelo e dos dados utilizados.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Um exemplo simples de código do HyDE

Agora, vamos ver o código do HyDE de forma simplificada. Vamos escrevê-lo em `python` conforme abaixo:

```python
def hyde_search(question, model, vector_store):
    prompt = "Write a short answer to this question: " + question
    fake_answer = model.generate(prompt)

    fake_answer_embedding = model.embed(fake_answer)

    top_chunks = vector_store.search(fake_answer_embedding, top_k=5)

    return top_chunks
```

Aqui, fizemos três coisas simples:

- Primeiro, pedimos ao modelo para escrever uma `fake_answer` para a pergunta.
- Em seguida, convertemos essa `fake_answer` em um `fake_answer_embedding`, que representa seu significado em números.
- Depois disso, chamamos `vector_store.search` com esse embedding para obter os cinco chunks mais próximos.

Repare que nunca pesquisamos com a `question` original. Pesquisamos com a `fake_answer`. Esse é todo o truque do HyDE.

Agora, vamos ver como usamos esses chunks para escrever a resposta final:

```python
def answer_with_hyde(question, model, vector_store):
    chunks = hyde_search(question, model, vector_store)

    context = "\n".join(chunks)

    final_prompt = (
        "Use the context below to answer the question.\n"
        "Context: " + context + "\n"
        "Question: " + question
    )
    return model.generate(final_prompt)
```

Aqui, podemos ver o fluxo completo. Primeiro, obtemos os `chunks` reais usando `hyde_search`. Depois, unimos tudo em um único `context`, que é um bloco de texto útil. Em seguida, enviamos o `context` real e a `question` original ao modelo. Por fim, o modelo escreve a resposta usando apenas os documentos reais.

Assim, a resposta fictícia nos ajudou a encontrar os chunks, mas nunca tocou a resposta final. Problema resolvido.

Se você quiser se aprofundar em RAG e construir um AI Tutor do zero, cobrimos tudo isso no nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Vantagens do HyDE

Agora, vamos entender por que o HyDE é útil.

**Vantagens:**

- Reduz a distância entre perguntas e respostas, pois pesquisamos com um texto em formato de resposta.
- Frequentemente encontra chunks melhores, o que leva a respostas finais de maior qualidade.
- Funciona bem mesmo quando a pergunta do usuário é curta ou vaga.
- Não exige nenhum treinamento extra do modelo. Mudamos apenas a forma como realizamos a busca.

## Desvantagens do HyDE

Por outro lado, nenhuma técnica é perfeita. O HyDE também tem alguns custos.

**Desvantagens:**

- É mais lento, porque fazemos uma chamada extra ao modelo para escrever a resposta fictícia.
- Custa mais caro, pois essa chamada adicional consome poder computacional extra.
- A resposta fictícia pode desviar do assunto, levando a busca na direção errada.
- Para perguntas muito simples, a própria pergunta já pode ser suficiente, então o HyDE adiciona custo sem trazer grande ganho.

Portanto, o HyDE torna a nossa busca mais inteligente, mas pagamos por isso com um pouco mais de tempo e custo.

## Quando usar o HyDE

Agora vem a pergunta: quando devemos usar o HyDE?

Devemos usar o HyDE quando nossas perguntas e respostas têm formatos muito diferentes entre si. Isso acontece bastante com perguntas curtas, tickets de suporte e buscas em documentos técnicos.

Porém, para consultas muito diretas e simples, a busca tradicional de RAG já pode bastar. Por isso, precisamos escolher o HyDE conforme o nosso caso de uso.

Uma boa prática é testar ambos. Podemos rodar a busca normal de RAG e a busca com HyDE sobre o mesmo conjunto de perguntas e manter a abordagem que encontrar melhores chunks para os nossos dados.

O HyDE melhora o lado da pergunta na busca. Outra forma de melhorar o lado da pergunta é deixar um LLM reescrever a pergunta em uma consulta mais clara ou em várias consultas diferentes. Temos um artigo detalhado sobre [como funcionam Query Rewriting e Multi-Query Retrieval](/blog/query-rewriting-e-multi-query-retrieval) que explica isso em profundidade.

Também podemos melhorar o lado do chunk adicionando uma nota curta a cada chunk explicando de onde ele veio no documento. Temos um artigo completo sobre [como funciona o Contextual Retrieval](/blog/contextual-retrieval-como-funciona) que aborda esse processo de ponta a ponta.

## Resumo

Vamos recapitular rapidamente o que aprendemos.

O RAG pesquisa nossos documentos combinando significados por meio de embeddings. Porém, uma pergunta e sua resposta possuem formatos diferentes, o que torna a busca feita apenas com a pergunta mais fraca.

É aí que entra o HyDE. Pedimos ao modelo para escrever primeiro uma resposta fictícia. Pesquisamos usando essa resposta fictícia, porque ela tem o formato de uma resposta real e aterrissa perto dos chunks verdadeiros. Em seguida, escrevemos a resposta final utilizando apenas os documentos reais.

Dessa forma, podemos usar o HyDE para resolver o problema de busca no RAG de uma maneira muito simples: pesquisamos com uma resposta fictícia para encontrar a resposta verdadeira.

## Perguntas Frequentes

### A resposta fictícia do HyDE é mostrada ao usuário?

Não. A resposta fictícia nunca é mostrada ao usuário e nem sequer confiamos que ela esteja correta. Nós a usamos apenas como uma chave de busca melhor no meio do fluxo. A resposta final é escrita a partir dos chunks de documentos reais e da pergunta original.

### E se a resposta fictícia do HyDE contiver fatos errados?

Ela ainda ajuda na busca. O HyDE funciona pelo formato, não pelos fatos. A resposta fictícia utiliza o mesmo tipo de vocabulário de resposta presente na resposta real, o que a aproxima dos chunks corretos. Os fatos errados são descartados, pois apenas os documentos reais são usados para redigir a resposta final.

### O HyDE exige treinamento ou fine-tuning do modelo?

Não. O HyDE não precisa de nenhum treinamento extra do modelo. Nós apenas mudamos a forma como fazemos a busca. Em vez de pesquisar com o embedding da pergunta, pedimos ao modelo para escrever uma resposta fictícia, transformamos essa resposta em um embedding e fazemos a busca com ele.

### O HyDE ajuda quando a pergunta do usuário é curta ou vaga?

Sim. O HyDE funciona muito bem mesmo quando a pergunta do usuário é curta ou vaga. Uma pergunta curta costuma ter um formato muito diferente da resposta detalhada presente nos nossos documentos. A resposta fictícia preenche o texto com palavras típicas de resposta, fechando essa lacuna e ajudando a busca a encontrar chunks melhores.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-hyde-work).
