---
title: "RAG (Retrieval-Augmented Generation): o que é e como funciona na prática"
description: "O RAG (Retrieval-Augmented Generation) busca primeiro as informações certas para uma pergunta e as entrega ao LLM para que ele gere uma resposta precisa."
slug: como-funciona-rag-retrieval-augmented-generation
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/retrieval-augmented-generation-rag.webp
imageCaption: "Diagrama conceitual do fluxo de RAG conectando busca vetorial em documentos privados à geração de respostas em LLMs."
comments: true
---

O RAG, sigla para Retrieval-Augmented Generation (Geração Aumentada por Recuperação), primeiro encontra as informações certas para a nossa pergunta e depois as entrega ao LLM, para que o modelo consiga escrever uma resposta precisa.

Neste artigo, vamos aprender como o RAG funciona. Também veremos por que um LLM puro não é suficiente, como indexação, embeddings, recuperação e geração trabalham em conjunto, um passo a passo completo de ponta a ponta e por que o RAG funciona tão bem.

Vamos abordar os seguintes tópicos:

- O problema com um LLM puro
- O que é RAG?
- Como o RAG funciona
- Indexação: preparando o conhecimento
- Embeddings e o banco de dados vetorial
- Recuperação (Retrieval): encontrando a informação certa
- Geração (Generation): escrevendo a resposta final
- Um passo a passo completo
- Por que o RAG funciona tão bem

## O problema com um LLM puro

Um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model) é poderoso, mas possui uma grande limitação.

Um LLM sabe apenas aquilo que leu durante o seu treinamento. Assim que o treinamento termina, seu conhecimento fica congelado no tempo.

Digamos que o LLM tenha sido treinado com dados até o ano passado. Agora, perguntamos a ele sobre algo que aconteceu hoje. O LLM não faz a menor ideia a respeito.

Então, o LLM nos entrega uma resposta errada ou simplesmente inventa algo que parece correto.

Quando um LLM inventa uma resposta que soa confiante, mas na verdade está incorreta, chamamos isso de **[alucinação](/blog/por-que-llms-alucinam-explicacao-tokens)**.

Há mais um problema: um LLM não conhece nossos dados privados.

Suponha que administremos uma empresa. Temos nossos próprios documentos internos, manuais de produtos e registros de clientes. O LLM nunca leu nada disso. Portanto, ele não consegue responder perguntas sobre a nossa empresa.

Assim, enfrentamos dois grandes problemas:

- O LLM não conhece informações recentes.
- O LLM não conhece nossas informações privadas ou específicas da empresa.

Agora, surge a pergunta: como podemos entregar ao LLM a informação certa para que ele responda corretamente? A resposta é o RAG.

## O que é RAG?

**RAG significa Retrieval-Augmented Generation (Geração Aumentada por Recuperação). Trata-se de uma técnica na qual primeiro encontramos a informação certa e, em seguida, entregamos essa informação ao LLM para que ele possa escrever uma resposta precisa.**

Vamos decompor o termo para entendê-lo melhor:

**RAG = Retrieval + Augmented + Generation**

- **Retrieval (Recuperação)** significa localizar e buscar a informação correta.
- **Augmented (Aumentada)** significa adicionar essa informação para ajudar o LLM.
- **Generation (Geração)** significa o LLM gerando a resposta final com base nessa informação.

Vamos entender isso por meio de uma analogia.

Suponha que um estudante esteja fazendo uma prova com consulta. O estudante é inteligente, mas não decorou cada fato específico. Então, antes de responder, ele abre o livro certo, encontra a página certa, lê o conteúdo e, em seguida, redige a resposta.

Aqui, o estudante é o LLM. O ato de abrir o livro e encontrar a página certa é a recuperação (*retrieval*). Escrever a resposta usando aquela página é a geração (*generation*).

É exatamente isso que o RAG faz. Ele transforma uma prova sem consulta em uma prova com consulta para o LLM.

Agora que entendemos o que é RAG, chegou a hora de aprender como ele realmente funciona.

## Como o RAG funciona

O RAG opera em duas fases principais.

A primeira fase é a **Indexação** (*Indexing*). Essa é a fase de preparação, na qual organizamos nosso conhecimento para que ele possa ser pesquisado rapidamente.

A segunda fase é a fase de **Consulta** (*Query*). Essa fase possui duas etapas internas: **Recuperação** (*Retrieval*) e **Geração** (*Generation*).

Podemos visualizar as duas fases da seguinte maneira:

```text
   FASE DE INDEXAÇÃO (feita uma vez)
   ---------------------------------
   Documentos --> Chunks --> Embeddings --> Banco de Dados Vetorial

   FASE DE CONSULTA (feita a cada pergunta)
   ----------------------------------------
   Pergunta --> Recuperação --> Geração --> Resposta
                     |
                     +--> lê do Banco de Dados Vetorial
```

Aqui, podemos ver que a fase de `Indexação` prepara nosso conhecimento uma única vez e o armazena no `Banco de Dados Vetorial`. A fase de `Consulta` utiliza então esse conhecimento armazenado toda vez que um usuário faz uma pergunta, executando primeiro a `Recuperação` e depois a `Geração`.

Vamos aprender sobre cada uma delas em detalhes.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você atue hoje, com dedicação você pode migrar para estas funções:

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

Vamos começar pela fase de indexação, pois tudo depende dela.

## Indexação: preparando o conhecimento

Antes de podermos pesquisar uma informação, precisamos primeiro organizá-la.

Digamos que tenhamos um grande manual corporativo de 500 páginas. Não podemos enviar todas as 500 páginas ao LLM a cada pergunta. É conteúdo demais: fica lento e sai caro.

Por isso, dividimos o documento grande em pequenos pedaços. Cada pequeno pedaço é chamado de **[chunk](/blog/estrategias-de-chunking-para-rag)**.

**Um chunk é um pequeno trecho de texto, geralmente um parágrafo ou algumas frases, extraído de um documento maior.**

Por que dividimos em chunks? Porque, quando alguém faz uma pergunta, queremos encontrar apenas o pequeno trecho que a responde, e não o livro inteiro.

Portanto, seguimos estas etapas na indexação:

- Primeiro, coletamos todos os nossos documentos.
- Depois, dividimos cada documento em pequenos chunks.
- Em seguida, convertemos cada chunk em um formato numérico especial para que o computador consiga pesquisá-lo.

Esse formato numérico especial é chamado de **[embedding](/blog/o-que-sao-embeddings)**. Vamos entendê-lo agora.

## Embeddings e o banco de dados vetorial

**Um embedding é uma lista de números que representa o significado de um trecho de texto.**

Um computador não compreende palavras como nós. Por isso, [convertemos cada chunk de texto em uma lista de números](/blog/modelo-de-embedding-como-funciona). Esses números capturam o significado do texto.

Dois trechos de texto que possuem significado semelhante terão números semelhantes. Podemos imaginar esses números como pontos em um mapa. Pontos com significado parecido ficam próximos uns dos outros, e pontos com significados diferentes ficam distantes.

Vamos usar um exemplo prático para facilitar a compreensão. Considere estas três frases:

- "Como faço para redefinir minha senha?"
- "Esqueci meus dados de login e quero alterá-los."
- "Qual é o preço do plano premium?"

As duas primeiras frases significam praticamente a mesma coisa. Portanto, seus embeddings ficarão próximos um do outro. A terceira frase trata de um assunto completamente diferente. Logo, seu embedding ficará distante dos outros dois.

Vamos visualizar isso abaixo:

```text
   mapa de significados
   --------------------

      [redefinir minha senha]
            *
            * <- próximos (significado semelhante)
      [esqueci meus dados de login]

                                  [preço do plano premium]
                                             *
                                  (distante, significado diferente)
```

Aqui, podemos notar que as duas frases sobre problemas de acesso ficam próximas porque seu significado é semelhante, enquanto a frase sobre preços fica longe porque seu significado é diferente. Essa proximidade no `mapa de significados` é exatamente o que permite ao computador comparar sentido em vez de palavras exatas.

Agora, onde armazenamos todos esses embeddings? Nós os guardamos em um **[banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database)**.

**Um banco de dados vetorial é um banco de dados especial que armazena embeddings e consegue encontrar rapidamente aqueles mais semelhantes a um determinado embedding pesquisado.**

Uma lista de números também é chamada de **vetor**. É por isso que ele recebe o nome de banco de dados vetorial.

Assim, ao final da indexação, nosso manual está dividido em chunks, cada chunk foi convertido em um embedding e todos os embeddings estão salvos no banco de dados vetorial.

A fase de indexação está pronta. Fazemos isso apenas uma vez — ou sempre que nossos documentos forem atualizados.

Como já preparamos nosso conhecimento, chegou a hora de aprender como respondemos a uma pergunta real.

## Recuperação (Retrieval): encontrando a informação certa

Esta é a primeira etapa da fase de consulta.

Digamos que um usuário faça a seguinte pergunta ao nosso sistema:

> Como faço para redefinir minha senha?

Agora, o sistema precisa encontrar os chunks capazes de responder a essa pergunta.

Primeiro, pegamos a pergunta do usuário e também a convertemos em um embedding, usando o mesmo método que aplicamos aos chunks.

Em seguida, pegamos o embedding dessa pergunta e consultamos o banco de dados vetorial. O banco de dados vetorial compara o embedding da pergunta com todos os embeddings dos chunks armazenados.

Ele encontra os chunks cujos embeddings estão mais próximos em significado da pergunta. Esses chunks mais próximos são justamente os trechos de informação mais relevantes.

Essa busca por significado é chamada de **[busca semântica](/blog/busca-semantica-como-funciona)**.

**Uma busca semântica é uma pesquisa que encontra resultados com base no significado, e não apenas na correspondência exata de palavras.**

Portanto, mesmo que o usuário tenha digitado "Não consigo entrar na conta" em vez de "redefinir minha senha", a busca semântica ainda conseguirá localizar o chunk certo, pois o significado é semelhante.

Geralmente selecionamos os primeiros chunks mais relevantes — por exemplo, os três chunks mais próximos em significado. Escolhemos alguns em vez de apenas um porque a resposta completa pode estar distribuída em mais de um chunk.

Para selecionar os melhores chunks com precisão ainda maior, muitos sistemas adicionam mais uma etapa que reordena os resultados. Temos um artigo detalhado sobre [como funciona um Reranker](/blog/reranker-em-rag-como-funciona) explicando esse processo passo a passo.

A etapa de recuperação está concluída. Agora temos em mãos os trechos certos de informação. Vamos avançar para a etapa final.

## Geração (Generation): escrevendo a resposta final

Esta é a segunda etapa da fase de consulta.

Agora temos dois elementos em mãos:

- A pergunta original do usuário.
- Os principais chunks relevantes que recuperamos.

Combinamos ambos em uma única instrução para o LLM. Essa instrução combinada é chamada de **prompt**.

**Um prompt é o texto completo de entrada que entregamos ao LLM para dizer o que ele deve fazer.**

O prompt fica parecido com o exemplo abaixo:

```text
Você é um assistente prestativo. Responda à pergunta usando apenas as
informações fornecidas abaixo.

Informações:
"Para redefinir sua senha, acesse Configurações, clique em Segurança e depois
clique em Redefinir Senha. Você receberá um e-mail com um link de redefinição."

Pergunta:
Como faço para redefinir minha senha?
```

Aqui, podemos observar que não enviamos apenas a pergunta isolada. Também anexamos a informação recuperada logo acima da pergunta. Para fins didáticos, mostramos apenas um chunk de informação aqui, mas em uso real anexaríamos os principais chunks recuperados.

Essa é a parte "Augmented" (Aumentada) do RAG. A palavra aumentada significa que enriquecemos a pergunta com os fatos corretos.

Agora, o LLM lê esse prompt. Ele já sabe como redigir muito bem em linguagem humana natural. Então, utiliza as informações fornecidas para escrever uma resposta clara e correta como esta:

```text
Para redefinir sua senha, abra Configurações e clique em Segurança. Em seguida,
clique em Redefinir Senha. Você receberá um e-mail com um link para definir uma nova senha.
```

Aqui, podemos notar que a resposta é exata. O LLM não inventou nada. Ele utilizou os fatos reais que recuperamos e fornecemos.

Agora o LLM responde com base nos nossos próprios dados.

É assim que funciona a etapa de geração.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Um passo a passo completo

Agora, vamos conectar tudo em um fluxo único e limpo, passo a passo.

**Passo 1:** Pegamos nossos documentos e os dividimos em pequenos chunks.

**Passo 2:** Convertemos cada chunk em um embedding e armazenamos todos eles no banco de dados vetorial. Essa foi a fase de indexação.

**Passo 3:** O usuário faz uma pergunta.

**Passo 4:** Convertemos a pergunta em um embedding.

**Passo 5:** Pesquisamos no banco de dados vetorial e recuperamos os principais chunks mais próximos em significado da pergunta.

**Passo 6:** Combinamos a pergunta e os chunks recuperados em um único prompt.

**Passo 7:** Enviamos esse prompt ao LLM, e o LLM gera a resposta final usando os fatos que fornecemos.

Esse é o fluxo completo do RAG. Os dois primeiros passos compõem a preparação feita uma única vez. Os últimos cinco passos acontecem toda vez que um usuário faz uma pergunta.

Podemos visualizar o fluxo completo abaixo:

```text
   Documentos
       |
       ↓
    Chunks ---> Embeddings ---> +-------------------------+
                                | Banco de Dados Vetorial |
                                +-------------------------+
                                             ↑
                                             | busca por significado
                                             |
   Pergunta ---> Embedding ------------------+
       |                                     |
       |                                     ↓
       |                         Principais chunks relevantes
       |                                     |
       +------------------+------------------+
                          |
                          ↓
                       Prompt  (pergunta + chunks recuperados)
                          |
                          ↓
                         LLM
                          |
                          ↓
                    Resposta Final
```

Aqui, vemos que a pergunta e os chunks recuperados são combinados em um único `Prompt`, e o `LLM` usa esse prompt para redigir a `Resposta Final`. A parte superior do diagrama representa a indexação inicial, e a parte inferior mostra o que ocorre a cada pergunta.

Para dominar RAG, Bancos de Dados Vetoriais, projetar um Sistema RAG (Chat com Seus Documentos) e construir um Tutor de IA do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Por que o RAG funciona tão bem

Agora, vamos entender por que o RAG é tão útil na prática.

**Ele entrega respostas frescas e atualizadas.** Não precisamos retreinar o enorme LLM toda vez que nossos dados mudam. Basta atualizar os chunks no banco de dados vetorial e as respostas ficam imediatamente atualizadas.

**Ele funciona sobre nossos dados privados.** Podemos alimentar nossos próprios documentos corporativos no banco de dados vetorial. Assim, o LLM consegue responder perguntas sobre nossos produtos, políticas internas e clientes.

**Ele reduz alucinações.** Como entregamos os fatos reais diretamente ao LLM, a chance de o modelo tentar adivinhar cai drasticamente. Ele responde com base nas informações fornecidas.

**Ele pode mostrar a fonte.** Como sabemos exatamente quais chunks foram utilizados, podemos informar ao usuário de onde veio a resposta. Isso constrói confiança.

**Ele é mais barato e mais rápido.** Retreinar um grande LLM custa muito dinheiro e tempo. Com o RAG, atualizamos apenas o banco de dados vetorial.

Dessa forma, usamos o RAG para resolver o importante desafio de fornecer conhecimento novo e privado a um LLM.

Algumas perguntas exigem mais de uma busca ou precisam escolher entre várias fontes distintas. Temos um artigo detalhado sobre [Agentic RAG](/blog/agentic-rag-como-funciona) que aborda como um Agente de IA conduz a recuperação de forma iterativa em loop.

Com isso, compreendemos como o RAG funciona, por que um LLM isolado não basta e por que o RAG é tão eficiente.

## Perguntas Frequentes

### Precisamos retreinar o LLM para usar RAG?

Não. Não precisamos retreinar o LLM. Quando nossos dados mudam, apenas atualizamos os chunks no banco de dados vetorial, e as respostas passam a refletir os dados novos. É também por isso que o RAG é mais barato e mais rápido do que o retreinamento, que exige muito tempo e investimento.

### A fase de indexação é executada a cada pergunta?

Não. A indexação é feita apenas uma vez, ou sempre que nossos documentos sofrem alterações. Na indexação, dividimos os documentos em chunks, convertemos cada chunk em um embedding e armazenamos todos no banco de dados vetorial. Apenas a recuperação (*retrieval*) e a geração (*generation*) acontecem a cada pergunta do usuário.

### Por que o RAG recupera mais de um chunk?

O RAG costuma buscar os primeiros chunks mais relevantes — como os três primeiros — porque a resposta completa pode estar espalhada por mais de um trecho. Selecionar alguns chunks em vez de apenas um entrega ao LLM todas as peças necessárias para redigir uma resposta completa.

### O RAG consegue mostrar de onde veio a resposta?

Sim. Como sabemos exatamente quais chunks foram usados para montar o prompt, podemos indicar ao usuário a fonte exata da resposta. Exibir a origem gera confiança, pois o usuário pode conferir o texto original que fundamentou a resposta.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/retrieval-augmented-generation-rag).
