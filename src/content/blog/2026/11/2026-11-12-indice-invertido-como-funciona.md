---
title: "Índice Invertido (Inverted Index): como funciona a base dos motores de busca"
description: "O índice invertido mapeia cada palavra para a lista de documentos que a contêm, como o índice remissivo de um livro, tornando as buscas quase instantâneas."
slug: indice-invertido-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/inverted-index.webp
imageCaption: "Estrutura de um índice invertido mapeando termos normalizados para suas listas de documentos em motores de busca."
comments: true
---

Um índice invertido (inverted index) é uma estrutura de dados que mapeia cada palavra para a lista de documentos que a contêm, exatamente como o índice remissivo no final de um livro, tornando a busca quase instantânea.

Neste artigo, vamos aprender como um índice invertido funciona. Também veremos por que os motores de busca precisam dele, como ele é construído passo a passo, como uma consulta de busca o utiliza, como ele lida com múltiplas palavras e frases exatas e onde é usado no mundo real.

Vamos cobrir os seguintes tópicos:

- O que é um índice invertido?
- O problema: buscar sem um índice
- O índice direto (forward index)
- Por que nós o invertemos: o índice invertido
- Como um índice invertido é construído passo a passo
- Como uma consulta de busca usa o índice invertido
- Lidando com múltiplas palavras em uma busca
- Armazenando posições para busca de frases exatas
- Por que o índice invertido é tão rápido
- Uso do índice invertido no mundo real

## O que é um índice invertido?

**Um índice invertido é uma estrutura de dados que mapeia cada palavra para a lista de documentos que contêm essa palavra.**

Em termos simples, ele funciona como o índice remissivo no final de um livro.

Digamos que abrimos um livro grosso de culinária. Bem no final do livro, existe um índice remissivo. Ele é uma lista de palavras em ordem alfabética. Ao lado de cada palavra, existem os números das páginas.

Assim, se quisermos encontrar a palavra `tomate`, olhamos no índice. Ele diz que `tomate` está nas páginas 12, 45 e 78. Vamos direto para essas páginas. Não lemos o livro inteiro.

É exatamente isso que um índice invertido faz para um computador.

Um **documento** é apenas um trecho de texto. Pode ser uma página da web, a descrição de um produto, um e-mail ou uma única frase.

Portanto, um índice invertido recebe uma palavra e nos devolve a lista de documentos que contêm essa palavra. Isso está no coração da forma como os motores de busca encontram resultados tão rapidamente.

Agora, vamos entender o nome. A maneira usual de armazenar texto vai de um documento para as suas palavras. Nós o invertemos — ou seja, viramos a direção — para que ele vá de uma palavra para os seus documentos. É por isso que ele é chamado de índice invertido.

## O problema: buscar sem um índice

A melhor maneira de aprender isso é usando um exemplo.

Suponha que temos três documentos. Vamos mantê-los bem curtos para que sejam fáceis de acompanhar.

- Documento 1: `o gato sentou no tapete`
- Documento 2: `o cachorro sentou no tronco`
- Documento 3: `o gato e o cachorro brincaram`

Agora, um usuário chega e pesquisa pela palavra `gato`.

Como encontramos quais documentos contêm `gato`?

A maneira ingênua é simples. Abrimos o Documento 1 e lemos cada palavra. Verificamos se alguma palavra é `gato`. Depois abrimos o Documento 2 e lemos cada palavra. Depois abrimos o Documento 3 e lemos cada palavra.

Isso funciona, mas não escala.

Temos apenas 3 documentos aqui. Um motor de busca real possui milhões, às vezes bilhões, de documentos. Ler cada palavra de cada documento para cada busca individual é lento demais.

Digamos que existam um milhão de documentos e que cada documento tenha mil palavras. Para responder a uma única busca, teríamos que ler um bilhão de palavras. E faríamos isso de novo na próxima busca, e na seguinte.

Precisamos de uma forma melhor.

É aqui que o índice invertido entra em cena para resolver o problema.

## O índice direto (forward index)

Antes de construirmos o índice invertido, precisamos primeiro entender o **índice direto** (forward index), porque o índice invertido é construído ao invertê-lo.

**Um índice direto mapeia cada documento para a lista de palavras que ele contém.**

Essa é a forma natural de armazenar texto. Cada documento aponta para as suas próprias palavras.

Para os nossos três documentos, o índice direto fica assim:

```text
Documento 1  ->  o, gato, sentou, no, tapete
Documento 2  ->  o, cachorro, sentou, no, tronco
Documento 3  ->  o, gato, e, o, cachorro, brincaram
```

Aqui, podemos ver que a seta vai de um documento para as suas palavras. Começamos com o número de um documento e obtemos as palavras dentro dele.

Isso é ótimo se já conhecemos o documento e queremos lê-lo. Mas é péssimo para busca.

Por que é péssimo para busca?

Porque, quando um usuário pesquisa por `gato`, ainda precisamos olhar dentro de cada documento para verificar se `gato` está presente. O índice direto não nos diz diretamente quais documentos têm `gato`. Voltamos ao problema da lentidão.

Portanto, o índice direto responde à pergunta "quais palavras estão neste documento". Porém, a busca faz a pergunta oposta: "quais documentos contêm esta palavra".

O índice direto aponta na direção errada para a busca. Vamos invertê-lo.

## Por que nós o invertemos: o índice invertido

Agora, pegamos o índice direto e viramos as setas ao contrário.

Em vez de ir de um documento para as suas palavras, vamos de uma palavra para os seus documentos.

Vamos ver essa inversão abaixo:

```text
   Índice direto                          Índice invertido
   (documento -> palavras)                (palavra -> documentos)

   Documento 1 -> gato, tapete            gato     -> Doc 1, Doc 3
   Documento 2 -> cachorro, tronco   inverte  cachorro -> Doc 2, Doc 3
   Documento 3 -> gato, cachorro   -------->  tapete   -> Doc 1
                                              tronco   -> Doc 2
```

Aqui, podemos ver que à esquerda a seta vai de um documento para as suas palavras, e à direita a seta é invertida, indo de uma palavra para os documentos que a contêm.

O índice invertido para os nossos três documentos fica conforme abaixo:

```text
o          ->  Documento 1, Documento 2, Documento 3
gato       ->  Documento 1, Documento 3
sentou     ->  Documento 1, Documento 2
no         ->  Documento 1, Documento 2
tapete     ->  Documento 1
cachorro   ->  Documento 2, Documento 3
tronco     ->  Documento 2
e          ->  Documento 3
brincaram  ->  Documento 3
```

Aqui, podemos ver que agora a seta vai de uma palavra para os documentos que a contêm.

Então, quando um usuário busca por `gato`, consultamos a palavra `gato` nessa lista. Ela nos diz imediatamente: Documento 1 e Documento 3.

Não lemos nenhum documento palavra por palavra. Apenas consultamos uma palavra e obtivemos a resposta.

A lista de documentos ao lado de cada palavra tem um nome especial. Ela é chamada de **posting list** (lista de ocorrências).

Logo, a posting list de `gato` é Documento 1 e Documento 3.

O problema da busca lenta está resolvido.

**Planejando sua transição para a área de IA?**

Não importa em qual área da tecnologia você trabalhe hoje, com dedicação, você pode fazer a transição para estas funções:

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

## Como um índice invertido é construído passo a passo

Agora, vamos entender como um computador constrói esse índice invertido a partir de texto bruto. Vamos passo a passo, e cada etapa tem um papel simples.

**Passo 1:** Coletamos os documentos.

Primeiro, reunimos todos os documentos nos quais queremos pesquisar. No nosso exemplo, são o Documento 1, o Documento 2 e o Documento 3.

**Passo 2:** Fazemos a tokenização do texto.

**Tokenização** significa quebrar um trecho de texto em palavras individuais. Cada palavra isolada é chamada de **token**.

Por exemplo, o texto `o gato sentou no tapete` se transforma nos tokens: `o`, `gato`, `sentou`, `no`, `tapete`.

Podemos ver o pipeline completo de construção abaixo:

```text
   "O Gato Sentou"
         |
         | tokenizar
         ↓
   [O] [Gato] [Sentou]
         |
         | normalizar
         ↓
   [o] [gato] [sentou]
         |
         | construir posting lists
         ↓
   o      -> Doc 1
   gato   -> Doc 1
   sentou -> Doc 1
```

Aqui, podemos ver que o texto bruto primeiro vira tokens separados, depois os tokens são limpos para uma forma padrão e, por fim, cada palavra é adicionada à sua posting list. Agora vamos analisar a etapa de normalização em detalhes.

**Passo 3:** Normalizamos os tokens.

**Normalização** significa limpar os tokens para que diferentes variações da mesma palavra sejam tratadas como uma única palavra.

Por exemplo, `Gato`, `GATO` e `gato` significam a mesma coisa. Então, convertemos todas as palavras para letras minúsculas. Agora todas se tornam `gato`.

Se um usuário pesquisar por `gato` em minúsculas, mas o documento armazenou `Gato` com G maiúsculo, sem a normalização nós não encontraríamos a correspondência. A normalização garante que a busca continue funcionando.

Vale a pena conhecer mais duas etapas comuns de normalização.

**Remoção de stop words:** Algumas palavras aparecem em quase todos os documentos, por exemplo `o`, `a`, `de`, `no` e `e`. Elas são chamadas de **stop words**. Elas carregam muito pouco significado para a busca. Muitos sistemas as removem para economizar espaço. Isso é opcional, e sistemas modernos frequentemente as mantêm.

**Stemming:** **Stemming** significa reduzir uma palavra à sua forma raiz (radical). Por exemplo, `correndo` e `correram` podem ambas ser reduzidas à raiz `corr` (ou, no inglês, `running` e `runs` para `run`). Assim, uma busca por `correr` também pode encontrar `correndo`. Isso também é opcional e depende do nosso caso de uso.

**Passo 4:** Construímos as posting lists.

Agora, percorremos cada documento. Para cada token no documento, adicionamos esse documento à posting list da palavra.

Vamos percorrer esse processo na prática.

Começamos com o Documento 1. Suas palavras são `o`, `gato`, `sentou`, `no`, `tapete`. (No caso de uma palavra se repetir no mesmo documento, como o artigo `o` aparecendo duas vezes no Documento 3 — `o`, `gato`, `e`, `o`, `cachorro`, `brincaram` — o comportamento segue a mesma regra abaixo.)

- Vemos `o`. Adicionamos o Documento 1 à posting list de `o`.
- Vemos `gato`. Adicionamos o Documento 1 à posting list de `gato`.
- Vemos `sentou`. Adicionamos o Documento 1 à posting list de `sentou`.
- Vemos `no`. Adicionamos o Documento 1 à posting list de `no`.
- Se virmos uma palavra novamente no mesmo documento (como `o` aparecendo pela segunda vez), ela já está lá para aquele documento, então não a adicionamos duas vezes.
- Vemos `tapete`. Adicionamos o Documento 1 à posting list de `tapete`.

Depois fazemos o mesmo para o Documento 2 e o Documento 3.

Após terminarmos todos os documentos, temos o índice invertido completo que vimos anteriormente. É assim que o índice invertido é construído.

## Como uma consulta de busca usa o índice invertido

Agora que construímos o índice, vamos ver como uma busca realmente o utiliza.

Um usuário digita uma palavra de busca. Chamamos isso de **query** (consulta).

Suponha que a query seja `cachorro`.

**Passo 1:** Pegamos a palavra da query `cachorro` e a normalizamos exatamente da mesma maneira que normalizamos os documentos. Então, convertemos para minúsculas. Ela continua `cachorro`.

É muito importante normalizar a query exatamente da mesma forma que normalizamos os documentos. Se os documentos estiverem em minúsculas, mas a query não, eles não vão corresponder.

**Passo 2:** Consultamos `cachorro` no índice invertido.

**Passo 3:** A posting list de `cachorro` é Documento 2 e Documento 3. Retornamos esses documentos como os resultados da busca.

Uma única consulta (lookup) nos dá a resposta.

Aqui, podemos notar que a velocidade não depende de ler todos os documentos. Ela depende apenas de consultar uma palavra e ler sua posting list.

## Lidando com múltiplas palavras em uma busca

Na vida real, as pessoas pesquisam por mais de uma palavra ao mesmo tempo. Digamos que o usuário pesquise por `gato cachorro`.

Agora, a pergunta é: o que devemos retornar?

A maioria dos motores de busca trata isso como "encontre documentos que contenham ambas as palavras". Portanto, queremos documentos que tenham `gato` e `cachorro`.

Primeiro, consultamos `gato`. Sua posting list é Documento 1 e Documento 3.

Depois, consultamos `cachorro`. Sua posting list é Documento 2 e Documento 3.

Agora, precisamos dos documentos que aparecem em ambas as posting lists. Encontramos os documentos em comum entre as duas listas.

- O Documento 1 está apenas na lista de `gato`.
- O Documento 2 está apenas na lista de `cachorro`.
- O Documento 3 está em ambas as listas.

Portanto, o resultado é o Documento 3. Ele é o único documento que contém tanto `gato` quanto `cachorro`.

Vamos ver essa interseção abaixo:

```text
   gato     -> Doc 1, Doc 3
   cachorro -> Doc 2, Doc 3
   comum    -> Doc 3
```

Aqui, podemos ver que alinhamos ambas as posting lists e mantemos apenas o documento que aparece nas duas. O Documento 3 está presente na lista de `gato` e na lista de `cachorro`, então ele é a única correspondência.

Essa etapa de encontrar documentos em comum entre duas posting lists é chamada de **interseção** (intersection).

Existe um truque aqui. Se mantivermos cada posting list ordenada pelo número do documento, encontrar os documentos em comum se torna muito rápido. Podemos percorrer ambas as listas ordenadas simultaneamente e extrair as correspondências com agilidade.

Logo, ordenar as posting lists torna a busca ainda mais rápida.

**Mantenha-se atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Armazenando posições para busca de frases exatas

Agora, vamos dar um passo mais fundo.

Às vezes, um usuário não quer apenas documentos que contenham duas palavras. Ele quer que as duas palavras apareçam uma ao lado da outra, em ordem. Isso é chamado de **busca de frase exata** (phrase search).

Por exemplo, o usuário pesquisa pela frase exata `gato sentou`. Ele quer `gato` seguido imediatamente por `sentou`, e não apenas as duas palavras espalhadas em qualquer lugar do documento.

Nosso índice invertido atual apenas nos diz quais documentos contêm uma palavra. Ele não nos diz onde no documento a palavra aparece. Portanto, ainda não consegue responder a uma busca de frase exata.

É aí que entra uma pequena melhoria para resolver o problema.

Armazenamos a **posição** de cada palavra dentro do documento. A posição é simplesmente o lugar da palavra: por exemplo, a primeira palavra, a segunda palavra, e assim por diante.

Vamos ver as posting lists atualizadas para o Documento 1, onde as palavras são `o` na posição 1, `gato` na posição 2, `sentou` na posição 3, `no` na posição 4 e `tapete` na posição 5.

```text
gato    ->  Documento 1 (posição 2)
sentou  ->  Documento 1 (posição 3)
```

Aqui, podemos ver que a posting list agora armazena não apenas o documento, mas também a posição da palavra dentro daquele documento.

Agora, para a frase `gato sentou`, fazemos o seguinte. Encontramos `gato` na posição 2 no Documento 1. Encontramos `sentou` na posição 3 no Documento 1. A posição de `sentou` é exatamente um número a mais do que a posição de `gato`. Logo, as duas palavras estão lado a lado, na ordem correta.

Portanto, o Documento 1 corresponde à frase `gato sentou`. Funciona perfeitamente.

É assim que os motores de busca oferecem suporte à correspondência de frases exatas. As posições nos dão o detalhe extra de que precisamos.

## Por que o índice invertido é tão rápido

Vamos fazer uma pausa e entender claramente por que essa abordagem é tão rápida.

Sem um índice invertido, para encontrar uma palavra precisamos ler todos os documentos. O trabalho cresce proporcionalmente à quantidade total de texto. Mais documentos significam mais leitura. Isso se torna muito lento em grande escala.

Com um índice invertido, fazemos uma única consulta da palavra e obtemos imediatamente a lista de documentos. O trabalho não depende da quantidade total de texto. Ele depende de consultar uma palavra e ler sua posting list.

Assim, fazemos o trabalho pesado uma única vez, enquanto construímos o índice. Depois disso, cada busca é apenas uma consulta rápida. Pagamos o custo antecipadamente para que todas as buscas futuras sejam baratas.

Depois que o índice invertido encontra os documentos correspondentes, um motor de busca ainda precisa decidir quais deles mostrar no topo. Temos um artigo detalhado sobre [como o BM25 funciona](/blog/algoritmo-bm25-como-funciona) que explica como ele faz esse ranqueamento.

## Uso do índice invertido no mundo real

Agora, vamos ver onde o índice invertido é utilizado no mundo real.

**Motores de busca:** Ferramentas como o Google usam índices invertidos para encontrar páginas da web que contenham nossas palavras de busca. Quando pesquisamos algo e recebemos resultados em uma fração de segundo, um índice invertido está fazendo a maior parte do trabalho.

**Bibliotecas e bancos de dados de busca:** Sistemas de busca como `Apache Lucene` e `Elasticsearch` são construídos sobre índices invertidos. Muitas aplicações os utilizam para adicionar buscas rápidas aos seus produtos.

A busca por palavras exatas como esta é chamada de busca por palavras-chave (keyword search), e temos um artigo detalhado sobre [Busca Híbrida](/blog/busca-hibrida-hybrid-search-rag) que explica como ela é combinada com a [Busca Semântica](/blog/busca-semantica-como-funciona), que encontra documentos pelo significado.

**Busca em e-commerce:** Quando pesquisamos por um produto em um site de compras, um índice invertido ajuda a encontrar todos os produtos cujos títulos ou descrições contêm nossas palavras. É assim que obtemos resultados instantâneos em um catálogo imenso de produtos.

**Busca em e-mails e documentos:** Quando pesquisamos dentro dos nossos e-mails ou arquivos, um índice invertido encontra rapidamente as mensagens e os documentos que contêm as nossas palavras.

**Busca de código:** Ferramentas que nos permitem pesquisar em grandes bases de código também usam índices invertidos para encontrar arquivos que contenham um determinado nome de função ou palavra-chave.

Agora já entendemos como um índice invertido funciona, como ele é construído e como torna a busca rápida.

Se você quiser se aprofundar em como a recuperação de informações funciona em RAG e Bancos de Dados Vetoriais, nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School cobre esses temas de ponta a ponta.

## Perguntas Frequentes

### O que é uma posting list em um índice invertido?

Uma posting list é a lista de documentos armazenada ao lado de uma palavra em um índice invertido. Por exemplo, se a palavra `gato` aparece no Documento 1 e no Documento 3, então sua posting list é Documento 1 e Documento 3. Para oferecer suporte à busca de frases exatas, a posting list também pode armazenar a posição da palavra dentro de cada documento.

### Precisamos normalizar a consulta de busca também?

Sim. Precisamos normalizar a consulta (query) exatamente da mesma maneira que normalizamos os documentos. Se os documentos estiverem em letras minúsculas, mas a consulta não estiver, as palavras não vão corresponder. Normalizar ambos os lados da mesma forma garante que `Gato`, `GATO` e `gato` sempre correspondam.

### Devemos remover stop words ao construir um índice invertido?

É opcional. Stop words como `o`, `a`, `no` e `e` (ou `the`, `is`, `on` e `and` em inglês) aparecem em quase todos os documentos e carregam muito pouco significado para a busca, por isso muitos sistemas as removem para economizar espaço. No entanto, sistemas modernos frequentemente as mantêm. O stemming, que reduz palavras como `correndo` e `correram` à sua raiz (ou `running` e `runs` para `run`), também é opcional e depende do nosso caso de uso.

### Por que as posting lists são mantidas ordenadas pelo número do documento?

Posting lists ordenadas tornam a busca com múltiplas palavras mais rápida. Para encontrar documentos que contenham todas as palavras da consulta, precisamos dos documentos em comum entre as posting lists, o que chamamos de interseção. Quando cada lista está ordenada pelo número do documento, podemos percorrer ambas as listas juntas e extrair as correspondências rapidamente.

### O Elasticsearch é construído sobre um índice invertido?

Sim. Sistemas de busca como o Apache Lucene e o Elasticsearch são construídos sobre índices invertidos. Muitas aplicações os utilizam para adicionar busca rápida aos seus produtos. Quando fazemos uma pesquisa e obtemos resultados em uma fração de segundo, um índice invertido está fazendo a maior parte do trabalho.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/inverted-index).
