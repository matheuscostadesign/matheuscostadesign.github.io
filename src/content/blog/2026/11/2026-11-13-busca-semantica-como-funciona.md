---
title: "Busca Semântica: como funciona a pesquisa por significado com IA"
description: "A Busca Semântica encontra resultados pelo significado, não por palavras exatas. Ela converte textos em embeddings e retorna os itens mais próximos da consulta."
slug: busca-semantica-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-semantic-search-work.webp
imageCaption: "Fluxo de funcionamento da Busca Semântica utilizando embeddings, similaridade de cosseno e banco de dados vetorial."
comments: true
---

A Busca Semântica é a pesquisa baseada em significado, e não em palavras exatas. Ela transforma o texto em embeddings, que são listas de números, e retorna os itens cujo significado está mais próximo da nossa consulta.

Neste artigo, vamos aprender como a Busca Semântica funciona. Também veremos por que precisamos dela, como ela opera na prática passo a passo e onde é utilizada em sistemas reais como motores de busca, assistentes de IA e [sistemas de recomendação](https://outcomeschool.com/blog/recommendation-system).

Vamos cobrir os seguintes tópicos:

- O que é busca por palavras-chave?
- Onde a busca por palavras-chave falha
- O que é Busca Semântica?
- O que é um embedding?
- Como significados semelhantes ficam próximos entre si
- Como medimos proximidade com a similaridade de cosseno
- O que é um banco de dados vetorial?
- O fluxo completo da Busca Semântica
- Approximate Nearest Neighbor (ANN) para velocidade em escala
- A Busca Semântica no mundo real

## O que é busca por palavras-chave?

A forma mais antiga e simples de pesquisar é a busca por palavras-chave (keyword search). Antes de entendê-la, vamos ver rapidamente o que significa "buscar", pois a busca por palavras-chave é apenas uma das maneiras de fazer pesquisa.

Buscar significa que temos uma grande coleção de itens, fazemos uma pergunta e o sistema nos devolve os itens que correspondem à nossa pergunta.

Digamos que temos um site com milhares de artigos de ajuda. Um usuário digita "como faço para receber meu dinheiro de volta". O trabalho da busca é analisar todos esses artigos e retornar os poucos que realmente ajudam a receber o dinheiro de volta.

Portanto, em qualquer sistema de busca, existem dois lados. De um lado, temos a grande coleção de documentos. Do outro lado, temos a pergunta do usuário, que chamamos de **query** (consulta). A query é simplesmente o texto que o usuário digita para encontrar algo.

Vamos visualizar esses dois lados conforme abaixo:

```text
     a coleção                           o usuário
  +----------------+
  |  Documento 1   |
  |  Documento 2   |         query: "como faço para receber meu dinheiro de volta"
  |  Documento 3   |                         |
  |  Documento 4   |                         v
  |  ...           |  <---- correspond. --- busca
  +----------------+                         |
                                             v
                              resultados: os poucos documentos
                              que ajudam com a query
```

Aqui, podemos ver que à esquerda temos a grande pilha de documentos e à direita temos o usuário com uma query. O papel da busca é ficar no meio, olhar cada documento e retornar apenas os poucos que correspondem à query.

Agora, a grande pergunta é: como o sistema decide quais documentos correspondem à query? A resposta mais antiga e simples é a busca por palavras-chave.

**A busca por palavras-chave encontra documentos comparando as palavras exatas da query com as palavras exatas nos documentos.**

Em termos simples, uma palavra-chave (keyword) é apenas uma palavra. A busca por palavras-chave procura pelas mesmas palavras. Se o usuário digitar a palavra "reembolso", a busca por palavras-chave procura por documentos que contenham a palavra "reembolso". Se um documento tiver essa palavra, é uma correspondência. Se não tiver essa palavra, não é uma correspondência.

Digamos que temos três documentos curtos como abaixo:

```text
Documento 1:  "Como solicitar o reembolso do seu pedido"
Documento 2:  "Acompanhe o status de envio e entrega"
Documento 3:  "Redefina a senha da sua conta"
```

Agora o usuário pesquisa pela palavra "reembolso".

Aqui, podemos ver que apenas o Documento 1 contém a palavra "reembolso". Então, a busca por palavras-chave retorna o Documento 1 e ignora os outros dois. Isso funciona perfeitamente neste caso, porque o usuário usou a mesma palavra que o documento utilizou.

Durante muito tempo, era assim que a maior parte das buscas funcionava. É rápido, simples e fácil de entender. Mas tem uma grande fraqueza. Vamos vê-la.

## Onde a busca por palavras-chave falha

A busca por palavras-chave só combina palavras que são escritas exatamente da mesma forma. Ela não entende o significado de forma alguma.

Vamos ver o problema com um exemplo claro. Suponha que temos um documento como abaixo:

```text
Documento:  "Como consertar seu carro em casa"
```

Aqui, podemos ver que o documento trata sobre consertar um carro em casa. Agora, um usuário pesquisa com a seguinte query:

```text
Query:  "arrumar meu automóvel"
```

Aqui, podemos ver que a query pergunta sobre "arrumar meu automóvel". Como humanos, sabemos instantaneamente que ambos tratam da mesma coisa. "Consertar" e "arrumar" significam a mesma coisa. "Carro" e "automóvel" significam a mesma coisa. O documento é exatamente o que o usuário quer.

Mas a busca por palavras-chave olha para as palavras literais, e as palavras são diferentes. A query tem "arrumar" e "automóvel". O documento tem "consertar" e "carro". Nenhuma única palavra importante coincide.

Portanto, a busca por palavras-chave não retorna nada útil. O usuário não encontra o artigo, mesmo que o artigo perfeito exista.

Vamos comparar as palavras importantes da query e do documento, par por par, como abaixo:

```text
Palavra da query   Palavra do doc   Significado   Palavra exata igual?
arrumar            consertar        mesmo         NÃO
automóvel          carro            mesmo         NÃO

Palavras correspondentes encontradas: 0
Resultado: a busca por palavras-chave NÃO vê correspondência
```

Aqui, podemos notar que o significado se alinha perfeitamente, mas as palavras exatas não. A busca por palavras-chave só enxerga as palavras, então ela falha.

Essa é a fraqueza central. A palavra "carro" e a palavra "automóvel" significam a mesma coisa, mas a busca por palavras-chave as trata como duas palavras completamente sem relação. Humanos buscam por significado, mas a busca por palavras-chave combina pela grafia.

Então, é aqui que a Busca Semântica entra em cena para resolver o problema.

## O que é Busca Semântica?

Vamos decompor o termo primeiro.

> Busca Semântica = Semântica + Busca

A palavra "semântica" significa simplesmente "relacionado ao significado". Portanto, Busca Semântica é a busca baseada em significado.

**A Busca Semântica encontra documentos pelo seu significado, e não pelas suas palavras exatas.**

Em termos simples, a Busca Semântica entende o que o usuário está perguntando e retorna documentos que significam a mesma coisa, mesmo que usem palavras completamente diferentes.

Vamos voltar ao nosso último exemplo. O usuário pesquisa "arrumar meu automóvel". A Busca Semântica entende que isso significa o mesmo que "consertar seu carro". Então, ela retorna o documento sobre consertar um carro, mesmo que as palavras sejam diferentes.

O problema está resolvido. O usuário encontra o artigo certo, porque a Busca Semântica combina significado em vez de grafia.

Mas agora surge uma pergunta muito natural. Um computador não "entende" de verdade o significado da maneira como nós entendemos. Ele só trabalha com números. Então, como um computador pode comparar o significado de dois trechos de texto?

A resposta é uma ideia brilhante chamada [embeddings](/blog/o-que-sao-embeddings). Vamos aprendê-la.

## O que é um embedding?

Este é o conceito mais importante de todo o artigo, então vamos devagar.

**Um embedding é uma lista de números que representa o significado de um trecho de texto.**

Em termos simples, um embedding é uma forma de transformar palavras em números, para que um computador consiga trabalhar com o significado das palavras.

Uma lista de números como essa é chamada de **vetor**. Um vetor é apenas uma lista ordenada de números. Isso é tudo o que precisamos saber sobre a palavra "vetor" por enquanto. Logo, um embedding é um vetor que representa o significado de algum texto.

Vamos ver como um embedding se parece para uma palavra, conforme abaixo:

```text
"carro"  ->  [ 0.91, 0.12, 0.88, 0.05, ... ]
```

Aqui, podemos ver que a palavra "carro" foi transformada em uma lista de números. Um embedding real geralmente possui centenas ou até milhares de números, mas a ideia é a mesma. Cada trecho de texto se torna uma lista de números.

Agora, como obtemos esses números? Usamos um modelo especial chamado **[modelo de embedding](/blog/modelo-de-embedding-como-funciona)** (embedding model). Um modelo de embedding é um programa que leu uma quantidade imensa de textos e aprendeu o significado de palavras e frases. Nós entregamos a ele algum texto e ele nos devolve o embedding, que é a lista de números para aquele texto.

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

A mágica está na forma como esses números são escolhidos. Vamos entender isso a seguir, pois é isso que faz a Busca Semântica funcionar de verdade.

## Como significados semelhantes ficam próximos entre si

Aqui está a propriedade fundamental dos embeddings e o coração da Busca Semântica.

**O modelo de embedding é construído de forma que textos com significados semelhantes recebam números semelhantes, e textos com significados diferentes recebam números muito diferentes.**

Em termos simples, se dois trechos de texto significam a mesma coisa, suas listas de números ficarão próximas uma da outra. Se dois trechos de texto significam coisas muito diferentes, suas listas de números ficarão distantes entre si.

A melhor maneira de entender isso é imaginar os números como pontos no espaço.

Digamos, apenas para facilitar o entendimento, que cada embedding tenha somente dois números. Com dois números, podemos desenhar cada texto como um ponto em uma grade simples, como um ponto em um mapa. O primeiro número é a posição da esquerda para a direita, e o segundo número é a posição de baixo para cima.

Agora vamos colocar algumas palavras nesse mapa conforme abaixo:

```text
      espaço de significado (simplificado para 2 números)

   ^
   |                                  cachorro .
   |                             gato .
   |
   |        automóvel .
   |        carro .
   |     veículo .
   |
   +----------------------------------------->
```

Aqui, podemos ver algo muito importante. As palavras "carro", "automóvel" e "veículo" estão todas muito próximas umas das outras, porque significam quase a mesma coisa. As palavras "gato" e "cachorro" também estão próximas entre si, porque ambos são animais. Mas o grupo do carro e o grupo dos animais estão bem distantes, porque um carro e um gato não têm nada a ver um com o outro.

Portanto, o modelo de embedding posicionou significados semelhantes perto uns dos outros e significados diferentes longe uns dos outros. Esse é todo o segredo.

Agora podemos finalmente responder à nossa pergunta anterior. Para comparar o significado de dois textos, o computador não precisa entender a linguagem como um humano. Ele só precisa verificar o quão próximos os dois pontos estão. Pontos próximos indicam significado semelhante. Pontos distantes indicam significado diferente.

Então, a próxima pergunta é: como o computador mede o quão próximos dois pontos estão? Vamos ver.

## Como medimos proximidade com a similaridade de cosseno

Para medir o quão próximos dois embeddings estão, usamos um método chamado **[similaridade de cosseno](/blog/similaridade-de-cosseno-embeddings)** (cosine similarity).

**A similaridade de cosseno é um número que nos diz o quão semelhantes dois embeddings são em significado.**

Em termos simples, entregamos à similaridade de cosseno duas listas de números e ela nos devolve uma pontuação (score) que indica o quanto elas são parecidas.

Não precisamos de matemática pesada para entender isso. Só precisamos entender o que a pontuação significa:

- Se a pontuação for próxima de **1**, os dois textos apontam quase na mesma direção, o que significa que têm significados muito semelhantes.
- Se a pontuação for próxima de **0**, os dois textos não têm relação em termos de significado.
- Se a pontuação for próxima de **-1**, os dois textos apontam em direções opostas, o que significa que são muito diferentes.

Portanto, uma similaridade de cosseno mais alta significa um significado mais próximo. Isso é tudo o que precisamos lembrar.

Podemos imaginar cada embedding como uma seta apontando em alguma direção, e a similaridade de cosseno simplesmente nos diz o quanto duas setas apontam para o mesmo lado, como abaixo:

```text
  score próximo de 1          score próximo de 0          score próximo de -1
  (mesmo significado)         (sem relação)               (opostos)

      A   B                       A                            A
       \ /                        |                            |
        *  mesma direção          *----- B                     *
                                  (ângulo reto)                |
                                                               B
       quase uma sobre            apontando em direções        apontando em
       a outra                    totalmente diferentes        direções opostas
```

Aqui, podemos notar que, quando duas setas apontam quase para o mesmo lado, a pontuação fica próxima de 1, o que indica significado semelhante. Quando formam um ângulo reto, a pontuação fica próxima de 0, o que indica falta de relação. Quando apontam em direções opostas, a pontuação fica próxima de -1, indicando que são muito diferentes.

Vamos ver isso com o nosso exemplo abaixo:

```text
similaridade( "carro", "automóvel" )  =  0.95   -> muito similar, quase o mesmo significado
similaridade( "carro", "veículo"   )  =  0.88   -> similar, significado relacionado
similaridade( "carro", "banana"    )  =  0.04   -> sem nenhuma relação
```

Aqui, podemos ver que "carro" e "automóvel" obtêm uma pontuação muito alta, então o sistema sabe que significam quase a mesma coisa. A palavra "banana" recebe uma pontuação minúscula, então o sistema sabe que não tem relação.

Esse é exatamente o poder que a busca por palavras-chave não tinha. A similaridade de cosseno permite que o computador compare significados usando números. Agora, a palavra "carro" e a palavra "automóvel" não são mais sequências de caracteres sem conexão. Elas são dois pontos muito próximos um do outro, com uma alta pontuação de similaridade.

Já temos todas as peças. Vamos juntá-las para construir um sistema de busca real.

## O que é um banco de dados vetorial?

Quando temos muitos documentos, não podemos transformar cada um em um embedding toda vez que um usuário faz uma busca. Isso seria lento e desperdiçaria recursos. Por isso, fazemos esse processo antecipadamente e armazenamos os resultados.

**Um [banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database) (vector database) é um sistema de armazenamento especial que guarda embeddings e consegue encontrar rapidamente os embeddings mais próximos de um embedding fornecido.**

Em termos simples, um banco de dados vetorial é um lugar onde guardamos todas as nossas listas de números, e ele é excelente em uma tarefa: descobrir quais listas armazenadas estão mais próximas de uma nova lista que entregamos a ele.

Aqui está o fluxo de trabalho importante para entender:

**Passo 1:** Pegamos cada documento da nossa coleção e o passamos pelo modelo de embedding. Cada documento se torna um embedding, que é a sua lista de números.

**Passo 2:** Armazenamos todos esses embeddings no banco de dados vetorial. Fazemos isso apenas uma vez, de forma antecipada. Também podemos armazenar o texto original ao lado de cada embedding, para que possamos mostrá-lo ao usuário depois.

Portanto, cada documento gera seu embedding uma única vez e é salvo. Não refazemos esse trabalho a cada pesquisa. Essa é a mesma ideia de preparar tudo com antecedência para que a busca real seja rápida.

Em um sistema real, raramente geramos o embedding de um documento inteiro como uma única peça. Primeiro, dividimos o documento em pedaços menores (chunks), de modo que cada pedaço carregue um significado claro. Temos um artigo detalhado sobre [Estratégias de Chunking para RAG](/blog/estrategias-de-chunking-para-rag) que explica isso em profundidade.

O fluxo se parece com o diagrama abaixo:

```text
PREPARAR UMA VEZ (feito antecipadamente):

  Documento 1  -->  modelo de embedding  -->  [números]  -->  +---------------------+
  Documento 2  -->  modelo de embedding  -->  [números]  -->  | banco de dados      |
  Documento 3  -->  modelo de embedding  -->  [números]  -->  | vetorial (todos os  |
  ...                                                         | embeddings)         |
                                                              +---------------------+
```

Aqui, podemos ver que cada documento é transformado em um embedding apenas uma vez e depois armazenado no banco de dados vetorial. Após essa etapa única, nossa coleção está pronta para ser pesquisada. Agora, vamos ver o que acontece quando um usuário realmente faz uma busca.

Para aprender Embeddings e Bancos de Dados Vetoriais em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O fluxo completo da Busca Semântica

Agora temos tudo o que precisamos para ver o panorama completo. Vamos percorrer uma única busca do começo ao fim.

**Passo 1:** O usuário digita uma query, por exemplo "arrumar meu automóvel".

**Passo 2:** Passamos essa query pelo mesmo modelo de embedding que usamos para os documentos. Isso transforma a query em seu próprio embedding, que é a sua lista de números. É muito importante usar o mesmo modelo de embedding tanto para os documentos quanto para a query, para que ambos vivam no mesmo espaço de significado e possam ser comparados de forma justa.

**Passo 3:** Entregamos esse embedding da query ao banco de dados vetorial e fazemos uma pergunta simples: quais embeddings armazenados estão mais próximos deste aqui? O banco de dados vetorial usa a similaridade de cosseno para comparar o embedding da query com os embeddings dos documentos armazenados.

**Passo 4:** O banco de dados vetorial retorna os documentos cujos embeddings obtiveram as maiores pontuações de similaridade. Esses são os mais próximos em significado. Nós os chamamos de **vizinhos mais próximos** (nearest neighbors), pois são os pontos situados mais perto do ponto da query no espaço de significado.

**Passo 5:** Exibimos esses documentos principais para o usuário como os resultados da busca.

Vamos ver todo o fluxo em um único diagrama como abaixo:

```text
BUSCA (feita em cada query):

  query do usuário
  "arrumar meu automóvel"
        |
        v
  modelo de embedding  -->  embedding da query [números]
                                  |
                                  v
                       +---------------------+
                       | banco de dados      |  encontra os mais próximos
                       | vetorial            |  via similaridade de cosseno
                       +---------------------+
                                  |
                                  v
              principais resultados (maior similaridade):
              1. "Como consertar seu carro em casa"    (0.93)
              2. "Noções básicas de manutenção de carro" (0.81)
              3. "Trocando um pneu furado"             (0.67)
```

Aqui, podemos ver a jornada completa. A query é transformada em um embedding, o banco de dados vetorial encontra os embeddings de documentos mais próximos a ela e os documentos mais semelhantes são retornados. Observe que o primeiro resultado é o artigo sobre conserto de carros, mesmo sem compartilhar uma única palavra importante com a query. Os significados combinaram, então a busca foi bem-sucedida.

Isso é exatamente o que a busca por palavras-chave não conseguia fazer. O problema foi resolvido.

**Nota:** Devemos usar o mesmo modelo de embedding tanto para os documentos quanto para a query. Se gerarmos os embeddings dos documentos com um modelo e o da query com um modelo diferente, seus números viverão em espaços de significado diferentes, e as pontuações de proximidade não farão sentido algum.

Em sistemas reais, muitas vezes há mais uma etapa depois dessa. Um segundo modelo pega os principais resultados e os reordena para que os melhores documentos fiquem no topo absoluto. Temos um artigo detalhado sobre [Reranker](/blog/reranker-em-rag-como-funciona) que cobre isso de ponta a ponta.

**Mantenha-se atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Approximate Nearest Neighbor (ANN) para velocidade em escala

Até aqui, tudo ótimo. Mas existe um problema prático que precisamos resolver.

Para encontrar os vizinhos mais próximos com perfeição, o banco de dados vetorial teria que comparar o embedding da query com cada único embedding de documento armazenado. Se tivermos algumas centenas de documentos, tudo bem. Mas sistemas reais frequentemente possuem milhões ou até bilhões de documentos. Comparar com cada um deles em toda busca seria lento demais.

É aqui que entra o **[Approximate Nearest Neighbor](/blog/busca-ann-approximate-nearest-neighbor)** para resolver o problema. Ele é frequentemente abreviado como **ANN**.

> ANN = Approximate Nearest Neighbor (Vizinho Mais Próximo Aproximado)

**Approximate Nearest Neighbor é uma técnica que encontra os embeddings mais próximos muito rapidamente, sem precisar verificar cada um deles.**

Em termos simples, em vez de comparar a query contra todos os bilhões de documentos um por um, o banco de dados vetorial usa uma estrutura inteligente que permite saltar para perto da região correta e verificar apenas um pequeno número de candidatos.

A palavra "aproximado" (approximate) é a chave. Ela significa que o resultado quase sempre traz os verdadeiros vizinhos mais próximos, mas não há garantia de perfeição absoluta todas as vezes. Abrimos mão de uma fração minúscula de precisão e, em troca, ganhamos um aumento massivo de velocidade.

Vamos comparar as duas abordagens abaixo:

```text
Busca exata:        compara a query com TODOS os embeddings      -> perfeita, mas lenta em escala
Aproximada (ANN):   compara a query com um PEQUENO subconjunto   -> quase perfeita e muito rápida
```

Aqui, podemos ver claramente o trade-off. A busca exata verifica tudo e está sempre correta, mas fica lenta demais quando há milhões de documentos. O ANN verifica apenas uma seleção pequena e inteligente e acerta quase sempre, mas permanece rápido não importa o quanto a coleção cresça.

Para sistemas reais, essa troca vale muito a pena. Um resultado com 99 por cento de precisão retornado em poucos milissegundos é muito melhor do que um resultado perfeito que leva vários segundos. É por isso que praticamente todo grande banco de dados vetorial usa Approximate Nearest Neighbor por baixo dos panos.

Agora já sabemos como a Busca Semântica continua rápida mesmo com um número imenso de documentos.

Se você quiser se aprofundar no design de um sistema RAG (Converse com Seus Documentos) e na construção de um Tutor de IA do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## A Busca Semântica no mundo real

Agora, vamos ver onde a Busca Semântica é utilizada em sistemas reais.

O primeiro e mais óbvio lugar é na **própria busca**. Quando pesquisamos dentro de um aplicativo, de uma central de ajuda ou de um site, a Busca Semântica nos permite encontrar o resultado certo mesmo quando não usamos as palavras exatas presentes nos documentos. Podemos perguntar em nossa própria linguagem natural, e o sistema ainda entende o que queremos dizer.

Em produtos reais, a Busca Semântica frequentemente trabalha em conjunto com a busca por palavras-chave, e seus resultados são combinados em uma única lista final. Temos um artigo detalhado sobre [Busca Híbrida](/blog/busca-hibrida-hybrid-search-rag) que explica como isso funciona.

O segundo lugar é o **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)**. RAG significa Retrieval-Augmented Generation (Geração Aumentada por Recuperação). Em termos simples, é um sistema no qual primeiro buscamos alguns documentos relevantes e depois os enviamos para um grande modelo de linguagem (LLM) junto com a pergunta do usuário, para que o modelo responda usando informações reais. Um LLM (Large Language Model) é a tecnologia por trás de ferramentas como ChatGPT e Claude. A etapa de "buscar os documentos relevantes" do RAG é feita com Busca Semântica. Geramos o embedding da pergunta do usuário, encontramos os embeddings de documentos mais próximos e fornecemos esses documentos ao modelo. É assim que assistentes de IA respondem com precisão a perguntas sobre nossos próprios documentos privados.

A etapa de busca do RAG nem sempre precisa funcionar dessa forma. Temos um artigo detalhado sobre [Vectorless RAG](/blog/vectorless-rag-sem-banco-vetorial) que explica como um modelo pode chegar à seção correta lendo a estrutura de um documento passo a passo.

O terceiro lugar são as **recomendações**. Quando um aplicativo sugere "itens semelhantes a este", ele pode gerar o embedding de cada item e depois encontrar os itens cujos embeddings estão mais próximos daquele que estamos visualizando. Como embeddings próximos significam itens semelhantes, o aplicativo recomenda coisas genuinamente relacionadas. Essa é a mesma ideia de vizinhos mais próximos, apenas aplicada a produtos, músicas ou vídeos em vez de consultas de busca.

Portanto, em qualquer lugar onde precisemos combinar itens por significado em vez de palavras exatas, a Busca Semântica nos ajuda enormemente.

É assim que a Busca Semântica funciona. Transformamos cada documento em um embedding e o armazenamos uma vez em um banco de dados vetorial, transformamos a query do usuário em um embedding usando o mesmo modelo, usamos a similaridade de cosseno com Approximate Nearest Neighbor para encontrar rapidamente os embeddings mais próximos e retornamos esses documentos como resultados — assim, o usuário encontra a resposta certa pelo significado mesmo quando nenhuma única palavra coincide.

## Perguntas Frequentes

### A busca semântica é melhor do que a busca por palavras-chave?

A busca semântica é melhor quando os usuários descrevem a mesma coisa usando palavras diferentes. Ela consegue relacionar "arrumar meu automóvel" com "consertar seu carro", algo que a busca por palavras-chave deixa passar. Em produtos reais, a busca semântica costuma rodar em conjunto com a busca por palavras-chave, e seus resultados são combinados em uma única lista final.

### Podemos usar modelos de embedding diferentes para os documentos e para a query?

Não. Devemos usar o mesmo modelo de embedding tanto para os documentos quanto para a query. Se usarmos modelos diferentes, seus números viverão em espaços de significado diferentes, e as pontuações de proximidade perderão totalmente o sentido. O mesmo modelo mantém ambos em um único espaço de significado para que possam ser comparados de forma justa.

### Calculamos os embeddings dos documentos em cada busca?

Não. Geramos o embedding de cada documento apenas uma vez, de forma antecipada, e armazenamos esses embeddings em um banco de dados vetorial. Em cada busca, geramos apenas o embedding da query do usuário e o comparamos com os embeddings armazenados. É isso que mantém a busca real rápida.

### A busca semântica sempre retorna os documentos exatos mais próximos?

Nem sempre, em grande escala. A maioria dos grandes bancos de dados vetoriais usa busca por Approximate Nearest Neighbor (ANN), que verifica apenas um subconjunto pequeno e inteligente de embeddings. Os resultados quase sempre são os verdadeiros vizinhos mais próximos, mas não há garantia em 100% das vezes. Abrimos mão de uma minúscula fração de precisão em troca de um ganho enorme de velocidade.

### Como a busca semântica é usada no RAG?

A busca semântica executa a etapa de recuperação (retrieval) do RAG. Geramos o embedding da pergunta do usuário, encontramos os embeddings de documentos mais próximos e enviamos esses documentos para o LLM junto com a pergunta. É assim que assistentes de IA conseguem responder com precisão a perguntas sobre os nossos próprios documentos privados.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-semantic-search-work).
