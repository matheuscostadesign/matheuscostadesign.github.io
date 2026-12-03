---
title: "Busca Híbrida (Hybrid Search): como combinar busca vetorial e palavras-chave"
description: "A Busca Híbrida combina busca por palavras-chave e busca semântica, unindo seus resultados em uma lista ranqueada final para oferecer o melhor dos dois mundos."
slug: busca-hibrida-hybrid-search-rag
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-hybrid-search-work.webp
imageCaption: "Fluxo da Busca Híbrida combinando busca lexical com BM25 e busca semântica vetorial com fusão de resultados"
comments: true
---

A Busca Híbrida (Hybrid Search) é uma técnica que combina busca por palavras-chave e busca semântica, unindo seus resultados em uma única lista ranqueada final. Dessa forma, obtemos correspondências exatas de palavras e correspondências baseadas em significado juntas.

Neste artigo, vamos aprender como a Busca Híbrida funciona. Também veremos por que precisamos dela, os dois tipos de busca que ela combina, como seus resultados são mesclados e onde ela é usada em sistemas reais como RAG.

Vamos abordar os seguintes tópicos:

- O que é busca por palavras-chave?
- Por que a busca por palavras-chave sozinha não é suficiente
- O que é busca semântica?
- Por que a busca semântica sozinha não é suficiente
- O que é Busca Híbrida (Hybrid Search)?
- Como a Busca Híbrida executa ambas as buscas
- Como as duas listas de resultados são combinadas
- Reciprocal Rank Fusion (RRF)
- Combinação ponderada de pontuações e normalização
- Busca Híbrida no mundo real

## O que é busca por palavras-chave?

Antes de falarmos sobre Busca Híbrida, precisamos primeiro entender o que é a busca por palavras-chave.

A primeira abordagem é a busca por palavras-chave.

**A busca por palavras-chave encontra documentos que contêm as mesmas palavras da consulta.**

Em termos simples, ela procura uma correspondência exata de palavras. Se o usuário digitar a palavra "reembolso", a busca por palavras-chave procura documentos que contenham literalmente a palavra "reembolso".

Digamos que a nossa consulta seja "política de reembolso". A busca por palavras-chave varre cada documento e faz uma pergunta simples: este documento contém as palavras "política" e "reembolso"? Os documentos que contêm essas palavras, especialmente várias vezes, sobem para o topo.

O método mais popular para busca por palavras-chave chama-se **[BM25](/blog/algoritmo-bm25-como-funciona)**. Aqui, precisamos apenas entender o que ele faz em palavras simples.

O BM25 atribui a cada documento uma **pontuação (score)**, que é um número que nos diz o quão bem o documento corresponde às palavras da consulta. Uma pontuação mais alta significa uma correspondência melhor. O BM25 observa dois fatores simples:

- Com que frequência as palavras da consulta aparecem no documento. Mais ocorrências geralmente significam uma correspondência melhor.
- Quão rara é a palavra da consulta em todos os documentos. Uma palavra rara como "reembolso" importa mais do que uma palavra comum como "o" ou "de".

Assim, o BM25 lê as palavras da consulta, conta como elas aparecem em cada documento e atribui uma pontuação a cada documento. Em seguida, ele ordena os documentos da pontuação mais alta para a mais baixa. Essa lista ordenada é chamada de **lista ranqueada (ranked list)**.

A busca por palavras-chave também é chamada de **busca lexical (lexical search)**. A palavra "lexical" significa simplesmente "relativo a palavras". Portanto, busca lexical é busca baseada em palavras. Guarde esse termo em mente, pois vamos usá-lo mais adiante.

É assim que a busca por palavras-chave funciona. Ela é rápida, simples e excelente para encontrar palavras exatas. Temos um artigo detalhado sobre [como funciona um Índice Invertido (Inverted Index)](/blog/indice-invertido-como-funciona) que explica o que torna esse tipo de consulta de palavras tão rápido.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para funções como:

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School prepara você para chegar lá.

## Por que a busca por palavras-chave sozinha não é suficiente

Agora, existe um problema importante com a busca por palavras-chave.

A busca por palavras-chave entende apenas palavras, não significado. Ela não consegue perceber que duas palavras diferentes significam a mesma coisa.

Vamos ver o problema com um exemplo. Suponha que o nosso documento diga "como devolver seus sapatos", mas o usuário digite "como enviar sapatos de volta". Um ser humano sabe que ambas as frases significam a mesma coisa. Mas a busca por palavras-chave enxerga palavras diferentes. A palavra "devolver" não é igual a "enviar de volta". Por isso, a busca por palavras-chave pode ranquear o documento correto muito abaixo ou até mesmo deixá-lo de fora completamente.

Esse problema é chamado de **problema dos sinônimos (synonym problem)**. Um sinônimo é uma palavra diferente com o mesmo significado, como "carro" e "automóvel", ou "médico" e "doutor". A busca por palavras-chave trata esses termos como totalmente desconexos, porque as letras são diferentes.

Portanto, a limitação da busca por palavras-chave é que ela é cega ao significado. Vamos ver como a próxima abordagem resolve essa questão.

## O que é busca semântica?

A segunda abordagem é a [busca semântica](/blog/busca-semantica-como-funciona).

**A busca semântica encontra documentos que têm o mesmo significado da consulta, mesmo que usem palavras diferentes.**

A palavra "semântica" significa simplesmente "relativo ao significado". Logo, busca semântica é busca baseada em significado.

Em palavras simples, a busca semântica entende que "enviar sapatos de volta" e "devolver seus sapatos" significam a mesma coisa e traz o documento certo mesmo quando as palavras são diferentes.

Agora, a pergunta é: como um computador entende significado? A resposta é algo chamado **[embedding](/blog/o-que-sao-embeddings)**.

**Um embedding é uma lista de números que representa o significado de um trecho de texto.**

Vamos entender isso com calma, porque esse é o coração da busca semântica. Um modelo especial chamado [modelo de embedding](/blog/modelo-de-embedding-como-funciona) lê um trecho de texto e o transforma em uma longa lista de números. Essa lista de números é chamada de **vetor (vector)**. A parte fascinante é a seguinte: textos que significam coisas semelhantes geram listas de números semelhantes, e textos que significam coisas diferentes geram listas de números muito diferentes.

Assim, a frase "devolver seus sapatos" e a frase "enviar sapatos de volta" produzirão duas listas de números muito próximas uma da outra, porque significam quase a mesma coisa.

Podemos visualizar isso da seguinte forma:

```text
TEXTO  ->  MODELO DE EMBEDDING  ->  VETOR (uma lista de números)

"devolver seus sapatos"   ->   [ 0.91, 0.12, 0.77, ... ]
"enviar sapatos de volta" ->   [ 0.89, 0.15, 0.74, ... ]   <- muito próximo do anterior
"pedir uma pizza"         ->   [ 0.04, 0.88, 0.21, ... ]   <- distante, significado diferente
```

Aqui, podemos ver que os dois primeiros textos significam quase a mesma coisa, então suas listas de números são muito próximas. O terceiro texto significa algo completamente diferente, então sua lista de números fica bem distante.

Portanto, para fazer busca semântica, primeiro transformamos cada documento em um vetor antecipadamente. Quando o usuário digita uma consulta, também transformamos a consulta em um vetor. Em seguida, procuramos os vetores de documentos que estão mais próximos do vetor da consulta. Os vetores mais próximos indicam o significado mais semelhante. Isso é chamado de **[busca vetorial (vector search)](/blog/banco-de-dados-vetorial-vector-database)**, pois estamos buscando usando vetores. Encontrar esses vetores mais próximos rapidamente em meio a um volume imenso de documentos é toda uma técnica por si só — temos um artigo detalhado sobre [busca Approximate Nearest Neighbor (ANN)](/blog/busca-ann-approximate-nearest-neighbor) que explica como isso funciona.

Podemos imaginar essa proximidade como pontos posicionados em um espaço, como abaixo:

```text
            longe (significado diferente)
                                          *  "pedir uma pizza"

       *  "enviar sapatos de volta"   (a consulta)
        \
         \  bem próximo
          \
           *  "devolver seus sapatos"

                 *  "rastrear meu pedido"
                    (um pouco mais longe)
```

Aqui, podemos ver que "devolver seus sapatos" fica muito próximo da nossa consulta "enviar sapatos de volta", porque significam quase a mesma coisa. "Rastrear meu pedido" fica um pouco mais longe, e "pedir uma pizza" fica bem distante, porque significa algo completamente diferente. A busca vetorial simplesmente escolhe os pontos que estão mais próximos da consulta.

Assim como a busca por palavras-chave, a busca vetorial também atribui uma pontuação a cada documento e retorna uma lista ranqueada. Nesse caso, a pontuação mede o quão próximo o vetor do documento está do vetor da consulta. Uma pontuação de proximidade mais alta indica uma correspondência de significado melhor.

É assim que a busca semântica funciona. Ela entende o significado, lidando com sinônimos e reformulações de forma excelente.

Para aprender como Embeddings e Bancos de Dados Vetoriais impulsionam a busca baseada em significado, esse conteúdo é abordado em profundidade no [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que a busca semântica sozinha não é suficiente

A busca semântica parece perfeita, mas ela também tem a sua própria limitação.

A busca semântica é ótima em significado, mas pode ser fraca em termos exatos e precisos.

Vamos ver o porquê com um exemplo. Suponha que um usuário procure um código de produto específico como "SKU-48217", um código de erro exato como "ERR_500", o nome de uma pessoa específica ou um termo técnico raro. Essas são strings exatas que precisam corresponder literalmente, não ideias aproximadas de significado.

Um código de produto não tem exatamente um "significado". Assim, a busca semântica pode trazer documentos que parecem relacionados, mas que não contêm o código exato que pedimos. Ela pode silenciosamente deixar passar o único documento que traz o termo exato.

Então, esta é a situação em que nos encontramos:

- A busca por palavras-chave é excelente para palavras exatas e códigos, mas cega ao significado.
- A busca semântica é excelente para significado, mas fraca para códigos exatos e termos raros.

Cada uma é forte exatamente onde a outra é fraca. É aqui que a Busca Híbrida entra em ação.

## O que é Busca Híbrida (Hybrid Search)?

**A Busca Híbrida é uma técnica que combina busca por palavras-chave e busca semântica, unindo seus resultados em uma única lista ranqueada final.**

Vamos decompor o termo para deixar tudo claro:

> Busca Híbrida = Busca por Palavras-chave + Busca Semântica

A palavra "híbrido" significa simplesmente uma mistura de duas coisas diferentes. Portanto, a Busca Híbrida é uma mistura de busca baseada em palavras e busca baseada em significado.

Em termos simples, a Busca Híbrida executa ambas as buscas ao mesmo tempo e depois combina o que elas encontraram. Assim, obtemos o poder de correspondência exata da busca por palavras-chave junto com o poder de significado da busca semântica em um único resultado.

Imagine que pedimos a dois assistentes para encontrarem um documento para nós. Um assistente é muito bom em localizar palavras exatas e códigos. O outro assistente é muito bom em entender o que realmente queremos dizer. Se ouvirmos apenas um deles, perdemos aquilo em que o outro é excelente. Então perguntamos aos dois e combinamos as respostas deles. Isso é exatamente o que a Busca Híbrida faz.

Vamos conectar isso com o que aprendemos. Se o usuário procurar um código exato, a busca por palavras-chave o encontra. Se o usuário procurar com palavras diferentes pela mesma ideia, a busca semântica o encontra. A Busca Híbrida garante que não percamos nenhum dos dois casos.

Portanto, a Busca Híbrida nos oferece o melhor dos dois mundos. Agora, vamos entender exatamente como ela funciona passo a passo.

## Como a Busca Híbrida executa ambas as buscas

A Busca Híbrida começa executando duas buscas separadas sobre a mesma consulta.

**Passo 1:** O usuário digita uma consulta, por exemplo "como enviar sapatos de volta".

**Passo 2:** Executamos uma busca lexical usando BM25. Essa é a busca por palavras-chave. Ela retorna uma lista ranqueada de documentos, cada um com uma pontuação BM25.

**Passo 3:** Ao mesmo tempo, executamos uma busca vetorial usando embeddings. Essa é a busca semântica. Ela transforma a consulta em um vetor, encontra os vetores de documentos mais próximos e retorna sua própria lista ranqueada de documentos, cada um com uma pontuação de proximidade.

Depois disso, temos duas listas ranqueadas. Uma lista vem da busca por palavras-chave e a outra vem da busca semântica.

Vamos visualizar isso abaixo:

```text
                       Consulta: "como enviar sapatos de volta"
                                         |
                     +-------------------+-------------------+
                     |                                       |
          BUSCA POR PALAVRAS-CHAVE                     BUSCA SEMÂNTICA
                 (BM25)                                  (embeddings)
                     |                                       |
            lista ranqueada A:                      lista ranqueada B:
            1. Doc-7   (score 9.1)                  1. Doc-3   (score 0.95)
            2. Doc-2   (score 6.4)                  2. Doc-7   (score 0.88)
            3. Doc-9   (score 4.2)                  3. Doc-5   (score 0.81)
```

Aqui, podemos ver que ambas as buscas analisaram a mesma consulta, mas retornaram listas diferentes. A busca por palavras-chave colocou o Doc-7 em primeiro lugar porque ele compartilha palavras exatas. A busca semântica colocou o Doc-3 em primeiro lugar porque ele é o mais próximo em significado. Repare que o Doc-7 aparece nas duas listas, o que é um forte indício de que ele é uma correspondência muito boa.

Neste ponto temos duas listas. A próxima grande pergunta é: como combiná-las em uma única lista final? Vamos ver.

## Como as duas listas de resultados são combinadas

A etapa em que mesclamos as duas listas ranqueadas em uma única lista final é chamada de **fusão (fusion)**.

A palavra "fusão" significa simplesmente unir duas coisas em uma só. Portanto, fusão significa unir a lista de palavras-chave e a lista semântica em um único ranqueamento final.

Mas existe um detalhe importante. Não podemos simplesmente somar as duas pontuações diretamente. Olhe novamente para o exemplo acima. A pontuação BM25 do Doc-7 foi 9.1, enquanto sua pontuação semântica foi 0.88. Esses números vivem em escalas completamente diferentes.

Vamos entender esse problema de escala. As pontuações do BM25 podem ser qualquer número, como 2, 6 ou até 40, sem um valor máximo fixo. Já as pontuações de proximidade semântica normalmente ficam entre 0 e 1. Assim, se simplesmente somarmos os dois valores, os números grandes do BM25 vão esmagar os números pequenos da busca semântica. A busca por palavras-chave venceria sempre, e a busca semântica quase não faria diferença. Isso é injusto e anula todo o propósito de combiná-las.

Por isso, precisamos de uma forma justa de combinar as duas listas. Existem dois métodos populares. O primeiro evita inteligentemente o problema das pontuações por completo, e o segundo corrige as escalas primeiro. Vamos aprender os dois.

## Reciprocal Rank Fusion (RRF)

O primeiro e mais popular método chama-se **Reciprocal Rank Fusion**, ou **RRF**.

**O RRF combina as duas listas usando a posição de cada documento em cada lista, e não a sua pontuação bruta.**

Esse é o truque inteligente. O RRF ignora completamente as pontuações brutas despadronizadas. Em vez disso, ele olha apenas para o **rank**, ou seja, a posição do documento na lista. O documento no topo está no rank 1, o próximo está no rank 2 e assim por diante.

Por que isso ajuda? Porque uma posição é apenas uma posição. O rank 1 significa a mesma coisa nas duas listas, independentemente de a pontuação bruta ter sido 9.1 ou 0.88. Assim, o problema de escala desaparece.

Vamos entender a palavra "recíproco" (reciprocal). O recíproco de um número é simplesmente 1 dividido por esse número. Portanto, o recíproco de 2 é 1 dividido por 2, que é 0,5. O recíproco de 4 é 1 dividido por 4, que é 0,25.

Aqui está a ideia em palavras simples. Para cada documento, o RRF atribui pontos com base em seu rank em cada lista. Um rank melhor, ou seja, um número de rank menor, dá mais pontos. Atribuímos pontos usando o recíproco do rank. Assim:

- Um documento no rank 1 recebe 1 dividido por 1, que é a maior pontuação.
- Um documento no rank 2 recebe 1 dividido por 2, que são menos pontos.
- Um documento no rank 3 recebe 1 dividido por 3, que são ainda menos pontos.

Em seguida, para cada documento, somamos os pontos que ele ganhou nas duas listas. O documento com o maior total de pontos vai para o topo da lista final.

Vamos acompanhar o nosso exemplo. Vamos mantê-lo simples apenas para facilitar o entendimento, como abaixo:

```text
Doc-7:  rank 1 na lista de palavras-chave ->  1/1 = 1.00
        rank 2 na lista semântica         ->  1/2 = 0.50
        total = 1.00 + 0.50 = 1.50

Doc-3:  ausente na lista de palavras-chave ->  0
        rank 1 na lista semântica          ->  1/1 = 1.00
        total = 0 + 1.00 = 1.00

Doc-2:  rank 2 na lista de palavras-chave ->  1/2 = 0.50
        ausente na lista semântica        ->  0
        total = 0.50 + 0 = 0.50
```

Aqui, podemos ver que o Doc-7 vence. Ele ganhou pontos nas duas listas porque estava perto do topo em ambas. O Doc-3 era forte apenas na lista semântica, e o Doc-2 era forte apenas na lista de palavras-chave. Assim, o Doc-7, que ambas as buscas concordaram ser bom, sobe para o topo da lista final.

Essa é a beleza do RRF. Um documento do qual ambas as buscas gostam naturalmente sobe para o topo, pois acumula pontos dos dois lados.

**Observação:** Na fórmula real do RRF, somamos um pequeno número fixo ao rank antes de dividir, para evitar que as primeiras posições fiquem muito à frente do restante. Não precisamos desse detalhe para entender a ideia. O ponto principal é que o RRF usa ranks, não pontuações brutas, evitando completamente o problema de escala.

Portanto, o RRF é simples, justo e funciona muito bem na prática. É por isso que ele é o método de fusão mais comum na Busca Híbrida. O mesmo RRF também é usado em [Multi-Query Retrieval](/blog/query-rewriting-e-multi-query-retrieval), onde buscamos com várias versões da pergunta do usuário e unimos todas as listas de resultados em uma só.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Combinação ponderada de pontuações e normalização

O segundo método é chamado de **combinação ponderada de pontuações (weighted score combination)**.

**Na combinação ponderada de pontuações, usamos as pontuações reais de ambas as buscas, mas primeiro corrigimos suas escalas e depois as mesclamos usando pesos.**

Aprendemos que as pontuações brutas vivem em escalas diferentes, então não podemos somá-las diretamente. Para resolver isso, primeiro fazemos algo chamado **normalização (normalization)**.

**Normalização significa reescalar todas as pontuações para que fiquem no mesmo intervalo, geralmente entre 0 e 1.**

Em termos simples, normalizar é como converter duas unidades diferentes em uma unidade comum, para que possamos compará-las de forma justa.

Após a normalização, aplicamos um **peso (weight)** a cada busca. Um peso é simplesmente o grau de importância que damos a cada busca. Os pesos nos permitem ajustar o equilíbrio de acordo com o nosso caso de uso.

Vamos ver a fórmula simples em palavras diretas, como abaixo:

```text
pontuação final = (peso_palavras_chave  x  pontuação normalizada de palavras-chave)
                + (peso_semântica       x  pontuação normalizada semântica)
```

Aqui, podemos ver que a pontuação final de um documento é uma mistura da sua pontuação normalizada de palavras-chave e da sua pontuação normalizada semântica, cada uma multiplicada pelo quanto confiamos naquela busca.

Digamos que definimos o peso de palavras-chave como 0,5 e o peso semântico como 0,5. Isso significa que confiamos igualmente nas duas buscas. Se os nossos documentos estiverem repletos de códigos exatos e nomes de produtos, podemos aumentar o peso de palavras-chave, por exemplo para 0,7, e reduzir o peso semântico para 0,3. Se o significado importar mais para o nosso caso de uso, fazemos o oposto.

Logo, os dois passos desse método são simples. Primeiro, normalize as pontuações para que fiquem na mesma escala. Depois, misture-as usando pesos que correspondam ao seu caso de uso.

Agora, vamos tabular as diferenças entre o RRF e a combinação ponderada de pontuações para facilitar seu entendimento e ajudar a decidir qual usar conforme o seu cenário.

| Ponto | Reciprocal Rank Fusion (RRF) | Combinação ponderada de pontuações |
| --- | --- | --- |
| O que utiliza | O rank (posição) de cada documento | As pontuações reais normalizadas |
| Precisa de normalização | Não, porque os ranks já compartilham a mesma escala | Sim, é obrigatório normalizar antes |
| Controle de ajuste | Menos controle sobre o equilíbrio | Mais controle por meio dos pesos |
| Facilidade de uso | Muito simples, funciona bem por padrão | Exige mais ajuste fino para acertar |

Aqui, podemos ver que o RRF é o padrão fácil e confiável, enquanto a combinação ponderada de pontuações nos oferece um controle mais fino quando estamos prontos para calibrar o sistema.

Se você quiser se aprofundar em RAG e construir um AI Tutor do zero, esse projeto é coberto no [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Busca Híbrida no mundo real

Agora, vamos ver onde a Busca Híbrida é utilizada em sistemas reais.

O maior espaço onde a Busca Híbrida brilha é o **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)**. RAG significa **Retrieval-Augmented Generation** (Geração Aumentada por Recuperação). Em palavras simples, é um sistema no qual primeiro buscamos alguns documentos relevantes e depois os enviamos a um Large Language Model junto com a pergunta do usuário, para que o modelo responda usando informações reais e atualizadas.

A qualidade de um sistema RAG depende fortemente da etapa de busca, chamada de recuperação (retrieval). Se buscarmos os documentos errados, o modelo dará uma resposta errada, não importa o quão inteligente o modelo seja.

Existem também técnicas que refinam ainda mais essa etapa de recuperação, como o HyDE, que busca usando uma resposta hipotética em vez da pergunta bruta, e o [Contextual Retrieval](/blog/contextual-retrieval-como-funciona), que adiciona uma breve nota sobre o documento de origem a cada chunk antes da indexação. Temos um artigo detalhado sobre [como o HyDE funciona em RAG](/blog/hyde-em-rag-como-funciona) que explica isso passo a passo.

Podemos visualizar onde a Busca Híbrida se encaixa dentro do RAG, como abaixo:

```text
   Pergunta do usuário
           |
           v
  +----------------+    documentos buscados     +-----+
  | BUSCA          | -------------------------> | LLM | --> Resposta
  | HÍBRIDA        |                            +-----+
  | (recuperação)  |                               ^
  +----------------+                               |
                                         Pergunta do usuário
```

Aqui, podemos ver que a pergunta do usuário entra primeiro na Busca Híbrida, que recupera os documentos mais relevantes. Esses documentos e a pergunta do usuário são então entregues juntos ao LLM. O LLM lê ambos e produz a resposta final. Portanto, se a Busca Híbrida recuperar os documentos certos, o LLM terá a informação correta para responder bem.

É exatamente por isso que a Busca Híbrida importa tanto para RAG. A etapa de recuperação precisa capturar tanto termos exatos quanto significados equivalentes. Se um usuário perguntar sobre um código de erro específico, a busca por palavras-chave o captura. Se um usuário perguntar a mesma coisa com palavras diferentes, a busca semântica o captura. A Busca Híbrida combina ambas, de modo que a etapa de recuperação raramente deixa passar o documento certo. Melhor recuperação significa melhores respostas.

Em muitos sistemas RAG em produção, mais uma etapa entra logo após a Busca Híbrida — um reranker que reordena os documentos recuperados por relevância real antes que cheguem ao LLM. Temos um artigo detalhado sobre [como funciona um Reranker](/blog/reranker-em-rag-como-funciona) que explora isso em profundidade.

A recuperação também nem sempre precisa envolver vetores. Uma configuração comum reduz uma coleção gigantesca a um punhado de documentos com uma busca barata como esta e depois deixa o modelo ler a estrutura desses poucos documentos. Temos um artigo detalhado sobre [Vectorless RAG](/blog/vectorless-rag-sem-banco-vetorial) que explica como essa segunda etapa funciona.

É assim que a Busca Híbrida funciona. Executamos uma busca por palavras-chave com BM25 e uma busca semântica com embeddings, obtemos duas listas ranqueadas com suas próprias pontuações e depois fazemos a fusão em uma única lista final — seja com Reciprocal Rank Fusion usando ranks, seja com uma combinação ponderada de pontuações normalizadas — para obtermos o poder de correspondência exata das palavras-chave e o poder de significado dos embeddings ao mesmo tempo.

## Perguntas Frequentes

### A Busca Híbrida é melhor do que a busca semântica sozinha?

Sim, porque ela nos entrega o melhor dos dois mundos. A busca semântica é ótima em significado, mas pode deixar passar termos exatos como um código de produto, um código de erro ou um termo técnico raro. A Busca Híbrida adiciona a busca por palavras-chave para capturar essas correspondências exatas, reunindo palavras exatas e significado equivalente em um único resultado.

### Podemos simplesmente somar a pontuação do BM25 com a pontuação semântica?

Não. As duas pontuações vivem em escalas completamente diferentes. As pontuações do BM25 podem assumir qualquer valor sem um teto fixo, enquanto as pontuações de proximidade semântica normalmente ficam entre 0 e 1. Se somarmos diretamente, os números grandes do BM25 esmagam os números pequenos da busca semântica, e a busca por palavras-chave vence sempre.

### Devemos usar RRF ou combinação ponderada de pontuações?

O RRF é o padrão fácil e confiável. Ele usa ranks em vez de pontuações brutas, então não precisa de normalização e funciona bem logo de início. A combinação ponderada de pontuações oferece um controle mais fino por meio de pesos, mas exige normalizar as pontuações primeiro e dedicar mais esforço ao ajuste fino.

### Como devemos definir os pesos na combinação ponderada de pontuações?

Definimos os pesos com base no nosso caso de uso. Pesos iguais, como 0,5 e 0,5, significam que confiamos igualmente em ambas as buscas. Se nossos documentos forem cheios de códigos exatos e nomes de produtos, aumentamos o peso de palavras-chave, por exemplo para 0,7. Se o significado importar mais, aumentamos o peso semântico em vez disso.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-hybrid-search-work).
