---
title: "Contextual Retrieval: como recuperar trechos sem perder o contexto original"
description: "Contextual Retrieval melhora o RAG ao adicionar uma nota curta de contexto a cada chunk antes de armazená-lo, garantindo buscas mais precisas."
slug: contextual-retrieval-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-contextual-retrieval-work.webp
imageCaption: "Ilustração conceitual sobre Contextual Retrieval e preservação de contexto em chunks de documentos para sistemas de RAG."
comments: true
---

Contextual Retrieval é uma forma de melhorar o RAG adicionando uma nota curta a cada chunk de um documento antes de armazená-lo. Essa nota explica de onde o chunk veio, permitindo que o sistema encontre o trecho certo mesmo quando o chunk isolado não diz o suficiente.

Neste artigo, vamos aprender como o Contextual Retrieval funciona. Também veremos por que dividir documentos em chunks faz perder informações importantes, como um LLM escreve uma nota curta de contexto para cada chunk, como Contextual Embeddings e Contextual BM25 utilizam essa nota, como o reranking melhora os resultados, como o prompt caching mantém o custo baixo e onde essa técnica funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O que é um chunk?
- Como a recuperação tradicional encontra chunks?
- O problema: chunks perdem seu contexto
- O que é Contextual Retrieval?
- Como o Contextual Retrieval funciona passo a passo?
- Contextual Embeddings
- Contextual BM25
- Combinando ambos e adicionando reranking
- Quanto isso realmente ajuda?
- Como o custo é mantido baixo?
- Um exemplo simples de código
- Quando usar e quando não usar

## O que é um chunk?

Antes de mergulhar no Contextual Retrieval, precisamos saber onde ele é utilizado. No **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)** (Retrieval-Augmented Generation), encontramos os trechos certos de texto nos nossos próprios documentos e os entregamos a um LLM junto com a pergunta. Se a recuperação falhar, o LLM recebe o texto errado e a resposta geralmente sai errada. O Contextual Retrieval melhora exatamente essa etapa.

Nossos documentos costumam ser longos. Um único relatório pode ter 100 páginas. Não podemos enviar todas as 100 páginas para o LLM a cada pergunta. Isso seria lento e caro.

Por isso, cortamos cada documento em pequenos pedaços. Cada pedaço é chamado de **[chunk](/blog/estrategias-de-chunking-para-rag)**. Um chunk costuma ter algumas centenas de palavras.

```text
       Um documento longo
 +-----------------------------+
 | Página 1 ... Página 100     |
 +-----------------------------+
               ↓
       cortado em pedaços
               ↓
 [chunk 1] [chunk 2] [chunk 3] ... [chunk 500]
```

Aqui, podemos ver que um documento grande se transforma em muitos chunks pequenos. Quando surge uma pergunta, pesquisamos entre esses chunks e escolhemos os poucos mais relevantes. Apenas esses chunks são enviados ao LLM.

## Como a recuperação tradicional encontra chunks?

Existem duas formas populares de pesquisar os chunks. Vamos entender ambas, pois o Contextual Retrieval melhora as duas.

**Forma 1: Embeddings (busca por significado)**

**Um embedding é uma lista de números que representa o significado de um trecho de texto.**

Um [modelo de embedding](/blog/o-que-sao-embeddings) lê um chunk e o transforma em uma lista de números. Textos com significado semelhante recebem números semelhantes. Assim, "Como redefinir minha senha?" e "Passos para alterar uma senha esquecida" acabam próximos um do outro, mesmo usando palavras diferentes.

Quando uma pergunta chega, também transformamos a pergunta em um embedding e escolhemos os chunks cujos números estão mais próximos dela. Isso é chamado de **[busca semântica](/blog/busca-semantica-como-funciona)**, que significa busca por significado.

**Forma 2: BM25 (busca por palavras exatas)**

**[BM25](/blog/algoritmo-bm25-como-funciona) é um método clássico de busca por palavras-chave. Ele atribui uma pontuação mais alta a um chunk quando ele contém as palavras exatas da pergunta, especialmente palavras raras.**

Embeddings são excelentes para significado, mas fracos para correspondências exatas. Suponha que estamos procurando um código de erro como `TS-999`. O embedding entende aquilo como "algum código de erro" e traz chunks sobre qualquer código de erro. Já o BM25 procura a palavra exata `TS-999` e encontra o chunk certo. Temos um artigo detalhado sobre [como embeddings esparsos e densos diferem](/blog/embeddings-esparsos-vs-densos) que explica por que cada um vence onde o outro falha.

Por isso, a maioria dos bons sistemas de RAG usa ambos os métodos e mescla os resultados. Isso é chamado de **[busca híbrida](/blog/busca-hibrida-hybrid-search-rag)**.

Agora, vamos ver o problema.

## O problema: chunks perdem seu contexto

Quando cortamos um documento em chunks, cada chunk é arrancado do restante do documento. Ele perde o seu **contexto**, ou seja, a informação ao redor que nos diz sobre o que trata aquele trecho.

A melhor maneira de entender isso é com um exemplo.

Suponha que temos um relatório financeiro de uma empresa chamada ACME Corp referente ao segundo trimestre de 2023, escrito como Q2 2023. Em algum lugar no meio dele, existe um chunk como o abaixo:

```text
A receita da empresa cresceu 3% em relação ao trimestre anterior.
```

Agora, um usuário pergunta: "Qual foi o crescimento da receita da ACME Corp no Q2 2023?"

Vamos olhar para esse chunk com um olhar crítico. Qual empresa? O texto diz apenas "a empresa". Qual trimestre? Diz apenas "o trimestre anterior". As palavras "ACME" e "Q2 2023" não aparecem em nenhum lugar do chunk. Elas estavam escritas na página 1 do relatório, e essa página foi parar em outro chunk.

Assim, surgem os seguintes problemas:

- O embedding desse chunk não carrega o significado "ACME" nem "Q2 2023", portanto a busca semântica não o classifica no topo.
- O BM25 não encontra correspondência para as palavras "ACME" e "Q2", portanto a busca por palavras-chave também o deixa passar.
- Se tivermos relatórios de dez empresas, todos terão chunks como "a receita da empresa cresceu...", e o sistema não conseguirá diferenciá-los.

É como arrancar uma página de um livro e entregá-la a alguém. A página diz "Ele abriu a porta", mas a pessoa não faz ideia de quem é "ele".

## O que é Contextual Retrieval?

É aí que entra o Contextual Retrieval para resolver o problema.

**Contextual Retrieval é uma técnica em que, antes de armazenar cada chunk, pedimos a um LLM que escreva uma nota curta explicando onde aquele chunk se encaixa no documento inteiro, e anexamos essa nota ao início do chunk.**

Essa técnica foi apresentada pela Anthropic em 2024.

Vamos pegar o nosso chunk novamente. Após o Contextual Retrieval, ele fica assim:

```text
Este chunk é de um relatório oficial da SEC sobre o desempenho da ACME Corp no Q2 2023;
a receita do trimestre anterior foi de US$ 314 milhões.
A receita da empresa cresceu 3% em relação ao trimestre anterior.
```

Aqui, as duas primeiras linhas são a nova nota de contexto escrita pelo LLM. A última linha é o chunk original. Um relatório da SEC (SEC filing) é um documento financeiro oficial que uma empresa americana envia ao governo.

Agora, o chunk menciona claramente "ACME Corp" e "Q2 2023". Tanto a busca por embeddings quanto a busca por palavras-chave conseguem encontrá-lo.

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

## Como o Contextual Retrieval funciona passo a passo?

Vamos ver o fluxo completo.

**Passo 1:** Dividimos o documento em chunks. Isso é igual ao RAG tradicional.

**Passo 2:** Para cada chunk, pedimos a um LLM que escreva uma nota de contexto. Entregamos duas coisas ao LLM: o documento completo e o chunk específico. Pedimos que ele escreva uma nota curta situando o chunk dentro do documento.

A Anthropic utilizou um prompt como o abaixo:

```text
<document>
{{WHOLE_DOCUMENT}}
</document>
Here is the chunk we want to situate within the whole document
<chunk>
{{CHUNK_CONTENT}}
</chunk>
Please give a short succinct context to situate this chunk within the
overall document for the purposes of improving search retrieval of the
chunk. Answer only with the succinct context and nothing else.
```

Aqui, `{{WHOLE_DOCUMENT}}` é substituído pelo texto completo do documento, e `{{CHUNK_CONTENT}}` é substituído pelo chunk. O LLM lê o documento inteiro, então sabe o nome da empresa, a data, a seção e assim por diante. Em seguida, ele escreve uma nota curta, geralmente de 50 a 100 tokens, o que equivale a cerca de 2 a 4 frases.

**Passo 3:** Colamos a nota na frente do chunk. Agora temos um "chunk contextualizado".

**Passo 4:** Indexamos o chunk contextualizado. Criamos o embedding a partir dele e também o adicionamos ao [índice de palavras-chave](/blog/indice-invertido-como-funciona) do BM25.

**Passo 5:** Respondemos às perguntas normalmente. Quando uma pergunta chega, fazemos a busca, selecionamos os melhores chunks e os enviamos ao LLM para redigir a resposta.

```text
                Documento
                    ↓
            Dividir em chunks
                    ↓
    LLM escreve uma nota para cada chunk
                    ↓
   Nota + chunk (chunk contextualizado)
           ↓                 ↓
    Índice de embeddings  Índice BM25
           ↓                 ↓
      Buscar em ambos com a pergunta
                    ↓
             Melhores chunks
                    ↓
                   LLM
                    ↓
                 Resposta
```

Aqui, podemos ver que a única parte nova é a etapa em que o LLM escreve uma nota para cada chunk. Todo o restante é um pipeline normal de RAG.

**Observação:** A nota é adicionada apenas uma vez, durante a preparação dos dados. No momento da pergunta, não há nenhuma chamada extra ao LLM para gerar notas. Portanto, responder às perguntas não fica mais lento.

## Contextual Embeddings

Quando criamos embeddings a partir dos chunks contextualizados, a Anthropic chama isso de **Contextual Embeddings**.

Antes, o embedding de "A receita da empresa cresceu 3%..." significava apenas "a receita de alguma empresa cresceu". Agora, o embedding significa "a receita da ACME Corp cresceu 3% no Q2 2023". Assim, quando o usuário pergunta sobre o crescimento da ACME no Q2, os significados ficam próximos e o chunk aparece perto do topo.

## Contextual BM25

Da mesma forma, quando construímos o índice de palavras-chave BM25 a partir dos chunks contextualizados, isso é chamado de **Contextual BM25**.

Antes, a palavra "ACME" não estava no chunk, então o BM25 nunca conseguia encontrá-la. Agora, "ACME", "Q2" e "2023" estão dentro do texto do chunk, então o BM25 atribui uma pontuação alta a ele.

Isso é importante porque a busca por palavras-chave é muito forte para nomes, códigos de produtos, IDs e datas, e esses são exatamente os elementos que os chunks costumam perder.

## Combinando ambos e adicionando reranking

Agora, vamos juntar todas as peças.

Primeiro, executamos ambas as buscas. Pegamos os melhores chunks dos Contextual Embeddings e os melhores chunks do Contextual BM25. Em seguida, mesclamos as duas listas em uma única lista, removendo duplicatas. Um chunk que aparece bem classificado em ambas as listas ganha uma posição final melhor. Isso é busca híbrida.

Depois disso, podemos adicionar mais uma etapa chamada **[reranking](/blog/reranker-em-rag-como-funciona)**.

**Um reranker é um modelo que lê a pergunta e cada chunk candidato juntos e atribui uma pontuação precisa de quão relevante aquele chunk é.**

Suponha que a primeira busca retorne 150 chunks candidatos. O reranker lê cuidadosamente cada um deles junto com a pergunta e os reordena. Então, mantemos apenas os 20 melhores e os enviamos para o LLM.

Por que não usar o reranker em todos os chunks desde o início? Porque ele é lento. Ele lê cada chunk com a pergunta um par por vez. Rodá-lo sobre milhões de chunks levaria tempo demais. Por isso, usamos a busca rápida para criar uma pré-seleção e o reranker cuidadoso para escolher os chunks finais.

É como um processo seletivo de emprego. Primeiro, uma triagem rápida de currículos gera uma pré-seleção de 150 candidatos. Depois, uma entrevista detalhada escolhe os 20 melhores.

Para aprender RAG, Vector Databases e Embeddings em profundidade, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Quanto isso realmente ajuda?

A Anthropic testou essa abordagem em vários tipos de dados, como bases de código, ficção, artigos de pesquisa e artigos científicos. Eles mediram a **taxa de falha na recuperação** (retrieval failure rate), que indica com que frequência o chunk correto ficou de fora dos 20 primeiros resultados. Quanto menor, melhor.

Vamos organizar os resultados em uma tabela para facilitar o entendimento.

| Configuração | Taxa de falha no top 20 | Redução |
| --- | --- | --- |
| Embeddings normais | 5,7% | linha de base |
| Contextual Embeddings | 3,7% | 35% menos falhas |
| Contextual Embeddings + Contextual BM25 | 2,9% | 49% menos falhas |
| Contextual Embeddings + Contextual BM25 + Reranking | 1,9% | 67% menos falhas |

Aqui, podemos ver que cada camada ajuda. Apenas adicionar a nota de contexto elimina cerca de um terço das falhas. Somar a busca por palavras-chave e o reranking elimina cerca de dois terços das falhas.

## Como o custo é mantido baixo?

Agora surge a pergunta: se temos 500 chunks em um documento, precisamos enviar o documento completo para o LLM 500 vezes. Isso não sai muito caro?

É aí que entra o **[prompt caching](/blog/prompt-caching-como-funciona)**.

**Prompt caching significa que o provedor de LLM memoriza a versão processada de uma parte longa e repetida do prompt, de modo que a próxima requisição com essa mesma parte fica mais barata e mais rápida.**

No nosso prompt, o documento completo é idêntico para todos os 500 chunks daquele documento. Apenas o pequeno trecho do chunk muda. Então, carregamos o documento no cache uma vez e o reutilizamos para cada chunk. Pagamos o preço cheio pelo documento apenas uma vez, e o restante das chamadas custa muito menos.

A Anthropic estimou o custo único em cerca de 1,02 dólar por milhão de tokens de documento ao usar o Claude 3 Haiku — um LLM pequeno e rápido da Anthropic — com prompt caching. Um modelo pequeno e barato é suficiente aqui porque escrever uma nota de duas linhas é uma tarefa simples.

**Observação:** Esse custo é pago apenas uma vez quando preparamos os dados. Se os documentos mudarem, refazemos as notas somente para os documentos alterados.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Um exemplo simples de código

Vamos ver o código para criar chunks contextualizados. Para facilitar o entendimento, vamos mantê-lo curto e usar uma função fictícia `call_llm` que envia um prompt para qualquer LLM e retorna a resposta.

```python
PROMPT = """<document>
{doc}
</document>
Here is the chunk we want to situate within the whole document
<chunk>
{chunk}
</chunk>
Please give a short succinct context to situate this chunk within the
overall document for the purposes of improving search retrieval of the
chunk. Answer only with the succinct context and nothing else."""

def contextualize(document, chunks):
    result = []
    for chunk in chunks:
        note = call_llm(PROMPT.format(doc=document, chunk=chunk))
        result.append(note + "\n" + chunk)
    return result
```

Aqui, temos:

- `PROMPT`: o mesmo prompt que vimos anteriormente, com dois espaços reservados para o documento e para o chunk.
- `contextualize`: recebe um documento e seus chunks.
- Para cada chunk, preenchemos o prompt e chamamos o LLM para obter a `note`.
- Colamos a nota na frente do chunk e salvamos o resultado.

Depois disso, indexamos esses chunks contextualizados conforme abaixo:

```python
contextual_chunks = contextualize(document, chunks)

vectors = embed_model.embed(contextual_chunks)
vector_db.add(vectors, contextual_chunks)

bm25_index.add(contextual_chunks)
```

Aqui, podemos ver que o restante do pipeline permanece inalterado. Apenas passamos os chunks contextualizados em vez dos chunks brutos. `embed_model`, `vector_db` e `bm25_index` representam o modelo de embedding, o [banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database) e o índice de palavras-chave que você já utiliza.

**Observação:** Em código real de produção, ativamos o prompt caching para a parte do documento, garantindo que o documento repetido não seja cobrado pelo preço cheio a cada chamada.

Se você quiser se aprofundar em Prompt Caching e RAG e construir um AI Tutor do zero, cobrimos tudo isso no nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Quando usar e quando não usar

O Contextual Retrieval funciona bem quando:

- Os chunks usam frequentemente expressões como "a empresa", "ele", "este método" ou "a tabela acima" que fazem referência a algo fora do próprio chunk.
- Temos muitos documentos parecidos, como relatórios de várias empresas ou diversas versões de um manual.
- Nossos usuários pesquisam usando nomes, códigos e datas que geralmente aparecem apenas no topo do documento.

Ele também tem alguns limites:

- Adiciona uma chamada de LLM por chunk durante a preparação dos dados. Para uma coleção gigante, isso consome tempo e dinheiro, mesmo com caching.
- A nota é escrita por um LLM, e um LLM pode cometer erros. Uma nota incorreta pode confundir a busca.
- Se os nossos chunks já forem autocontidos, como em uma página de FAQ em que cada resposta repete a pergunta, o ganho será pequeno.
- Se toda a nossa base de conhecimento for pequena, muitas vezes nem precisamos de RAG. A Anthropic sugere que, se a base de conhecimento tiver menos de cerca de 200.000 tokens (aproximadamente 500 páginas), podemos colocar tudo diretamente no prompt.

Também podemos personalizar o prompt para o nosso domínio. Por exemplo, em uma base de conhecimento jurídica, podemos pedir ao LLM que sempre mencione o nome do processo e o número do artigo ou seção na nota.

O Contextual Retrieval melhora o lado do chunk na busca. Existe também um truque que melhora o lado da pergunta, no qual o modelo primeiro escreve uma resposta hipotética e pesquisamos com ela. Outra abordagem é [Query Rewriting e Multi-Query Retrieval](/blog/query-rewriting-e-multi-query-retrieval), em que um LLM transforma a pergunta em uma consulta mais clara ou em várias consultas diferentes. Temos um artigo detalhado sobre [como o HyDE funciona em RAG](/blog/hyde-em-rag-como-funciona) que explica isso passo a passo.

Vamos resumir em uma tabela as diferenças entre a recuperação tradicional e o Contextual Retrieval para ajudar você a decidir qual usar no seu caso.

| Critério | Recuperação tradicional | Contextual Retrieval |
| --- | --- | --- |
| O que armazenamos | Chunk bruto | Nota de contexto + chunk |
| Conhece empresa, data e seção | Apenas se estiver escrito no chunk | Sim, a nota adiciona essa informação |
| Trabalho extra na preparação dos dados | Nenhum | Uma chamada de LLM por chunk |
| Trabalho extra na hora da pergunta | Nenhum | Nenhum |
| Custo | Menor | Ligeiramente maior, pago uma única vez |
| Qualidade da recuperação | Boa | Melhor, menos chunks perdidos |

Agora você já compreende como o Contextual Retrieval funciona, como ele devolve o contexto perdido a cada chunk e quando vale a pena aplicá-lo.

## Perguntas Frequentes

### O Contextual Retrieval deixa as respostas às perguntas mais lentas?

Não. O Contextual Retrieval não desacelera o tempo de resposta das perguntas. A nota de contexto é escrita apenas uma vez, enquanto preparamos os dados. Quando uma pergunta chega, não há nenhuma chamada extra ao LLM para gerar notas. Pesquisamos nos chunks contextualizados, escolhemos os melhores e os enviamos ao LLM, exatamente como no RAG tradicional.

### Precisamos de um LLM grande para escrever as notas de contexto?

Não. Um modelo pequeno e barato é suficiente, porque escrever uma nota curta de duas linhas é uma tarefa simples. A Anthropic utilizou o Claude 3 Haiku, um LLM pequeno e rápido, com prompt caching, e estimou o custo único em cerca de 1,02 dólar por milhão de tokens de documento.

### Podemos usar Contextual Embeddings sem BM25 e sem reranking?

Sim. Apenas os Contextual Embeddings já reduzem a taxa de falha na recuperação entre os 20 primeiros resultados de 5,7% para 3,7%, o que representa 35% menos falhas. Adicionar Contextual BM25 reduz para 2,9%, e incluir reranking por cima reduz para 1,9%, totalizando 67% menos falhas.

### O que acontece quando nossos documentos mudam?

Refazemos as notas de contexto apenas para os documentos que foram alterados. O custo de gerar as notas é pago uma única vez na preparação dos dados, de modo que os documentos inalterados mantêm seus chunks contextualizados existentes e não precisam de novas chamadas ao LLM.

### Sempre precisamos de RAG e Contextual Retrieval?

Não. Se toda a nossa base de conhecimento for pequena, muitas vezes nem precisamos de RAG. A Anthropic sugere que, se a base de conhecimento for menor que cerca de 200.000 tokens — o equivalente a aproximadamente 500 páginas —, podemos simplesmente enviar todo o conteúdo diretamente no prompt.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-contextual-retrieval-work).
