---
title: "Reranker em RAG: como funciona o reordenamento para elevar a precisão da busca"
description: "Entenda como um Reranker reordena documentos candidatos colocando os mais relevantes no topo para uma pergunta e elevando a precisão de sistemas RAG."
slug: reranker-em-rag-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-a-reranker-work.webp
imageCaption: "Arquitetura de recuperação em duas etapas com Reranker cross-encoder elevando a precisão em pipelines de RAG"
comments: true
---

Um Reranker é um modelo que recebe uma lista de documentos e os reordena, colocando os mais relevantes no topo para uma determinada pergunta. Em palavras simples, ele é um ordenador inteligente que atua logo após a primeira busca rápida.

Neste artigo, vamos aprender como um Reranker funciona. Também veremos onde ele se encaixa em um pipeline de busca e RAG, por que precisamos dele e como ele torna nossas respostas mais precisas.

Vamos abordar os seguintes tópicos:

- O que é um Reranker?
- Onde um Reranker se encaixa em um pipeline de busca / RAG
- A ideia de recuperação em duas etapas (two-stage retrieval)
- Por que a recuperação da primeira etapa é rápida, mas não precisa
- Bi-encoder vs Cross-encoder
- Como um Reranker pontua documentos passo a passo
- O trade-off entre precisão, latência e custo
- Modelos de interação tardia (late-interaction) como o ColBERT
- Exemplos reais de Rerankers
- Por que Rerankers importam para RAG

## O que é um Reranker?

**Um Reranker é um modelo que recebe uma lista de documentos e os reordena, colocando os mais relevantes no topo para uma determinada pergunta.**

Em palavras simples, um Reranker é um ordenador inteligente. Entregamos a ele uma pergunta e uma pequena pilha de documentos. Ele lê cada documento cuidadosamente em relação à pergunta e decide qual deles responde melhor à pergunta. Em seguida, ele os organiza do mais relevante para o menos relevante.

Imagine que vamos a uma biblioteca e pedimos à bibliotecária livros sobre "culinária saudável". Um ajudante júnior corre rapidamente e nos traz 50 livros que têm as palavras "saudável" ou "culinária" em algum lugar da capa. Essa é uma primeira triagem rápida, porém grosseira.

Agora, uma bibliotecária sênior se senta, abre cada um desses 50 livros e realmente lê algumas páginas. Ela percebe que um livro é sobre culinária para atletas, outro é um plano de dieta e outro apenas menciona culinária de passagem uma única vez. Ela reordena a pilha para que as melhores correspondências fiquem no topo.

Essa bibliotecária sênior é o Reranker.

Portanto, o Reranker não pesquisa o mundo inteiro. Ele apenas reorganiza uma lista curta (shortlist) que outra etapa já reuniu. Ele não inventa novos documentos e não sai em busca de mais resultados. Ele simplesmente reordena o que recebe. Essa ideia única é o coração de tudo o que vamos aprender hoje.

## Onde um Reranker se encaixa em um pipeline de busca / RAG

Antes de irmos mais fundo, precisamos entender onde o Reranker vive em um sistema real.

A maioria dos sistemas modernos de busca e sistemas de perguntas e respostas com IA segue um pipeline. Um pipeline é apenas uma sequência de etapas na qual a saída de uma etapa se torna a entrada da etapa seguinte.

Vamos falar sobre **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)** por um momento, porque Rerankers são muito populares nesse contexto. RAG significa **Retrieval-Augmented Generation** (Geração Aumentada por Recuperação). Em palavras simples, é uma técnica em que, antes de um modelo de IA responder à nossa pergunta, primeiro buscamos alguns documentos relevantes e os entregamos ao modelo para que ele responda usando fatos reais em vez de adivinhar.

Assim, no RAG, o fluxo se parece com o diagrama abaixo:

```text
Pergunta
   |
   v
[ Retriever ]   --> busca muitos documentos candidatos (rápido, grosseiro)
   |
   v
[ Reranker ]    --> reordena os candidatos por relevância real (lento, preciso)
   |
   v
[ LLM ]         --> lê os melhores documentos e escreve a resposta final
   |
   v
Resposta
```

Aqui, o **LLM** é o modelo de IA que escreve a resposta final em linguagem natural. LLM significa Large Language Model. Podemos ver que o Reranker fica exatamente no meio. Ele entra depois da primeira busca e antes de a IA escrever a resposta. Seu único trabalho é limpar e reordenar o que a primeira etapa encontrou, para que a IA leia o melhor material.

Temos um artigo detalhado sobre [Agentic RAG](/blog/agentic-rag-como-funciona) que mostra como sistemas modernos de RAG recuperam e raciocinam sobre múltiplas fontes.

Agora, a pergunta é: por que precisamos de duas etapas separadas? Por que não deixar um único modelo fazer tudo? Para responder a isso, precisamos entender a ideia de recuperação em duas etapas.

## A ideia de recuperação em duas etapas

Imagine que temos uma coleção gigantesca de documentos. Podem ser milhões de páginas da web, milhares de documentos corporativos ou capítulos de muitos livros. Chamamos essa grande coleção de **corpus**.

Quando um usuário faz uma pergunta, em teoria a abordagem perfeita seria ler cuidadosamente cada documento do corpus e escolher os melhores. Mas ler milhões de documentos com cuidado para cada pergunta levaria uma eternidade. Seria lento demais e caro demais.

É aqui que a abordagem em duas etapas entra para resolver o problema.

**Etapa 1 - Recuperação (Retrieval):** Um recuperador rápido varre todo o corpus velozmente e extrai uma lista de talvez 100 ou 200 documentos candidatos que parecem aproximadamente relacionados à pergunta. Essa etapa é construída para velocidade. Ela tem permissão para ser um pouco imprecisa.

**Etapa 2 - Reordenamento (Reranking):** O Reranker pega apenas essa lista curta de 100 ou 200 candidatos e lê cada um cuidadosamente em relação à pergunta. Em seguida, ele os reordena e mantemos apenas os primeiros resultados, por exemplo o top 5 ou o top 10.

Vamos ver isso em um diagrama simples:

```text
Corpus (1.000.000 de documentos)
        |
        |  Etapa 1: recuperador rápido
        v
   100 candidatos  (lista curta aproximada)
        |
        |  Etapa 2: reranker
        v
   Top 5 documentos  (reordenados com cuidado, mais relevantes)
```

Aqui, podemos notar o truque. Nunca rodamos o modelo lento e cuidadoso sobre todos os um milhão de documentos. Nós o executamos apenas nos 100 que sobreviveram à primeira etapa. Dessa forma, obtemos tanto velocidade quanto precisão.

Essa é a ideia central. A primeira etapa troca precisão por velocidade. A segunda etapa troca velocidade por precisão. Juntas, elas nos entregam o melhor dos dois mundos.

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

## Por que a recuperação da primeira etapa é rápida, mas não precisa

Agora, vamos entender melhor a primeira etapa, porque compreender a sua fraqueza é exatamente o motivo pelo qual o Reranker existe.

Existem duas formas comuns de fazer a recuperação da primeira etapa, e muitos sistemas reais combinam ambas no que é chamado de [Busca Híbrida (Hybrid Search)](/blog/busca-hibrida-hybrid-search-rag). Vamos entender as duas em palavras simples.

**[BM25](/blog/algoritmo-bm25-como-funciona) (busca por palavras-chave):** Esta é a abordagem clássica. Ela compara as palavras da pergunta com as palavras dos documentos. Se a pergunta disser "culinária saudável", ela procura documentos que contenham essas palavras exatas e recompensa documentos nos quais as palavras mais raras e significativas aparecem mais vezes. É rápida e funciona bem, mas entende apenas palavras exatas. Ela não entende significado. Se um documento disser "receitas nutritivas" em vez de "culinária saudável", o BM25 terá dificuldade, porque as palavras são diferentes mesmo que o significado seja o mesmo.

**Busca vetorial ([busca semântica](/blog/busca-semantica-como-funciona)):** Esta é a abordagem moderna. Aqui, cada documento é convertido em uma lista de números chamada **[embedding](/blog/o-que-sao-embeddings)**. Um embedding é uma maneira de representar o significado de um trecho de texto como um ponto no espaço. Textos com significados semelhantes ficam próximos uns dos outros, e textos com significados diferentes ficam distantes. Quando chega uma pergunta, transformamos a pergunta em um embedding também e procuramos os documentos cujos embeddings estão mais próximos do embedding da pergunta.

Temos um artigo detalhado sobre [como funciona um Banco de Dados Vetorial (Vector Database)](/blog/banco-de-dados-vetorial-vector-database) que explica embeddings e busca vetorial em profundidade.

A busca vetorial é maravilhosa porque entende significado, não apenas palavras. Mas ela ainda não é perfeita.

Aqui está a pegadinha. Na busca vetorial, a pergunta e os documentos são transformados em embeddings de forma totalmente separada, antecipadamente. O modelo nunca chega a olhar para a pergunta e para um documento juntos. Ele comprime um documento inteiro em uma única lista fixa de números antes mesmo de ver a nossa pergunta. Muitos detalhes finos se perdem nessa compressão.

Digamos que perguntemos: "Qual medicamento devo evitar se tenho pressão alta?" Um documento que fale bastante sobre pressão arterial e medicamentos em geral parecerá muito próximo no espaço vetorial, mesmo que nunca diga realmente qual medicamento evitar. O embedding captura o tema amplo, mas pode deixar passar a resposta exata.

Portanto, a recuperação da primeira etapa é rápida e nos dá uma boa lista curta aproximada. Mas muitas vezes ela coloca um documento "meio relacionado" acima do documento "exatamente certo". Ela nos leva ao bairro certo, mas não à casa certa.

Uma maneira de melhorar a própria primeira etapa é o [HyDE](/blog/hyde-em-rag-como-funciona), no qual buscamos usando uma resposta hipotética em vez da pergunta bruta, fazendo com que a consulta tenha um formato mais parecido com o dos documentos que desejamos. Outra forma é o [Multi-Query Retrieval](/blog/query-rewriting-e-multi-query-retrieval), onde um LLM escreve várias versões da pergunta, buscamos com cada uma delas e unimos os resultados.

Essa é exatamente a lacuna que o Reranker preenche. Para entender como ele faz um trabalho melhor, precisamos aprender sobre dois tipos de modelos.

## Bi-encoder vs Cross-encoder

Esta é a parte mais importante do artigo, então vamos com calma.

Um recuperador de primeira etapa que usa busca vetorial é construído sobre um **bi-encoder**. O Reranker é construído sobre um **cross-encoder**. Os nomes parecem semelhantes, mas a diferença entre eles é todo o segredo.

**Bi-encoder:** A palavra "bi" significa dois. Um bi-encoder usa duas passagens separadas. Ele codifica a pergunta por conta própria e codifica cada documento por conta própria, gerando embeddings separados. A pergunta nunca encontra o documento dentro do modelo. Somente no finalzinho comparamos os dois embeddings para ver o quão próximos eles estão.

Vamos visualizar isso como abaixo:

```text
BI-ENCODER (usado para recuperação rápida)

  Pergunta   -->  [encoder]  -->  [ vetor A ]
                                        \
                                         compara distância --> pontuação
                                        /
  Documento  -->  [encoder]  -->  [ vetor B ]
```

Aqui, a grande vantagem é a velocidade. Como cada documento é codificado isoladamente, podemos codificar todos os nossos documentos uma única vez, com antecedência, e armazenar seus embeddings. Quando chega uma pergunta, codificamos apenas a pergunta e fazemos a comparação. É por isso que a busca vetorial em milhões de documentos pode ser muito rápida. A estrutura que torna isso veloz sobre tantos vetores é a [busca Approximate Nearest Neighbor (ANN)](/blog/busca-ann-approximate-nearest-neighbor), que pula a maioria das comparações.

Mas a desvantagem é a precisão. O modelo decidiu o que cada documento "significa" sem nunca saber o que perguntaríamos. Ele teve que adivinhar antecipadamente quais detalhes importam.

**Cross-encoder:** A palavra "cross" significa cruzar ou combinar. Um cross-encoder pega a pergunta e um documento e os alimenta juntos, unidos como uma única entrada. O modelo lê ambos lado a lado e consegue relacionar diretamente cada palavra da pergunta a cada palavra do documento. No final, ele gera um único número, uma **pontuação de relevância (relevance score)**, que diz o quão bem aquele documento responde àquela pergunta.

Vamos visualizar isso como abaixo:

```text
CROSS-ENCODER (usado para reordenamento)

  Pergunta + Documento  -->  [ modelo lê ambos juntos ]  -->  pontuação de relevância (por exemplo, 0.92)
```

Aqui, a vantagem é a precisão. Como o modelo vê a pergunta e o documento ao mesmo tempo, ele consegue captar detalhes sutis. Ele percebe que o documento realmente cita o medicamento exato a evitar, e não apenas fala sobre medicamentos de forma genérica.

Mas a desvantagem é a velocidade. O cross-encoder precisa rodar do zero para cada par pergunta-documento. Nada pode ser preparado com antecedência, porque a pergunta é nova a cada vez. Se tivéssemos um milhão de documentos, precisaríamos executar o cross-encoder um milhão de vezes para uma única pergunta. Isso é lento demais.

Vamos tabular as diferenças entre um bi-encoder e um cross-encoder para facilitar seu entendimento e ajudar a decidir qual usar em cada cenário.

| Ponto | Bi-encoder | Cross-encoder |
| --- | --- | --- |
| Como faz a leitura | Pergunta e documento separadamente | Pergunta e documento juntos |
| Saída | Um embedding por texto | Uma pontuação de relevância por par |
| Velocidade | Muito rápido | Lento |
| Precisão | Boa, mas perde detalhes finos | Alta, captura detalhes finos |
| Pode pré-computar? | Sim, gera embeddings dos documentos antes | Não, precisa rodar a cada pergunta |
| Melhor uso | Recuperação de primeira etapa no corpus inteiro | Reordenamento de uma lista curta |

Agora conseguimos enxergar o plano com clareza. Usamos o bi-encoder rápido para selecionar muitos candidatos e depois usamos o cross-encoder preciso para reordenar apenas essa lista curta. O Reranker é o cross-encoder.

Para se aprofundar em Embeddings e Bancos de Dados Vetoriais, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como um Reranker pontua documentos passo a passo

Agora, vamos acompanhar exatamente o que um Reranker faz quando uma pergunta chega. Vamos usar números pequenos para facilitar o entendimento.

Suponha que o usuário pergunte: "Qual é a capital da França?"

O recuperador de primeira etapa retorna 4 documentos candidatos:

- Documento 1: "A França é um país da Europa conhecido por sua culinária e cultura."
- Documento 2: "Paris é a capital e a maior cidade da França."
- Documento 3: "A Torre Eiffel fica localizada em Paris e é muito famosa."
- Documento 4: "Berlim é a capital da Alemanha."

**Passo 1:** O Reranker emparelha a pergunta com cada documento, um de cada vez. Assim, formamos 4 pares.

**Passo 2:** Ele envia cada par ao cross-encoder, que lê a pergunta e aquele documento juntos e produz uma pontuação de relevância. Uma pontuação mais alta significa maior relevância.

Digamos que as pontuações saiam como abaixo:

```text
Pergunta: "Qual é a capital da França?"

(Pergunta + Documento 1)  -->  cross-encoder  -->  0.34
(Pergunta + Documento 2)  -->  cross-encoder  -->  0.97
(Pergunta + Documento 3)  -->  cross-encoder  -->  0.55
(Pergunta + Documento 4)  -->  cross-encoder  -->  0.21
```

Aqui, podemos ver que o Documento 2 obteve a maior pontuação, porque diz diretamente que Paris é a capital da França. O Documento 3 ficou no meio porque menciona Paris, mas não responde de fato à pergunta. O Documento 4 recebeu pontuação baixa porque trata da Alemanha, mesmo compartilhando a palavra "capital". Os números exatos não importam por si só. O que importa é a ordem que eles nos fornecem.

**Passo 3:** O Reranker ordena os documentos pela pontuação, da maior para a menor.

Após a ordenação, a ordem passa a ser: Documento 2, Documento 3, Documento 1, Documento 4.

Podemos visualizar esse reordenamento como abaixo:

```text
   ANTES (ordem da primeira etapa)         DEPOIS (ordem reordenada)

   +------------------------+              +------------------------+
   | 1. Documento 1  (0.34) |              | 1. Documento 2  (0.97) |
   | 2. Documento 4  (0.21) |   rerank     | 2. Documento 3  (0.55) |
   | 3. Documento 2  (0.97) |  -------->   | 3. Documento 1  (0.34) |
   | 4. Documento 3  (0.55) |              | 4. Documento 4  (0.21) |
   +------------------------+              +------------------------+
```

Aqui, podemos notar que a ordem da primeira etapa à esquerda é bagunçada, porque o Documento 4 sobre a Alemanha foi colocado no topo apenas por compartilhar a palavra "capital", enquanto o Documento 2, verdadeiramente correto, ficou enterrado mais abaixo. Após o reordenamento à direita, os documentos ficam ordenados puramente pela pontuação de relevância, de modo que o Documento 2 sobe para o primeiro lugar e o Documento 4 desce para o final.

**Passo 4:** Mantemos apenas os top-k documentos. Se escolhermos top-2, ficamos com o Documento 2 e o Documento 3.

Observe algo importante. O recuperador de primeira etapa muitas vezes coloca um documento como o Documento 4 em posição alta porque ele compartilha a palavra forte "capital" com a pergunta. O Reranker corrigiu esse erro ao realmente compreender o significado. Ele empurrou o documento verdadeiramente correto, o Documento 2, para o topo absoluto.

É assim que um Reranker funciona na prática. Ele pontua, ordena e nós pegamos os primeiros resultados. Problema resolvido.

Em um sistema RAG, esses top-2 documentos são então entregues ao modelo de IA, que os lê e escreve uma resposta limpa como "A capital da França é Paris." Quanto melhores os documentos que entregamos, melhor a resposta final. O Reranker garante que entreguemos os melhores documentos.

## O trade-off entre precisão, latência e custo

Agora precisamos falar sobre o custo, porque é exatamente por isso que não reordenamos tudo. Dois fatores importam aqui. Um é a **latência (latency)**, que significa simplesmente quanto tempo o usuário espera por uma resposta. O outro é o custo financeiro de executar o modelo.

Um cross-encoder é poderoso, mas lento e caro de executar. Cada par pergunta-documento exige uma passagem completa pelo modelo. Assim, quanto mais documentos reordenarmos, mais tempo e dinheiro isso consome.

Suponha que executar o cross-encoder em um único par leve uma fração minúscula de tempo. Executá-lo em 100 pares é tranquilo, pois continua rápido o suficiente para o usuário aguardar. Porém, executá-lo em um milhão de pares para cada pergunta seria dolorosamente lento e custaria uma fortuna.

Essa é toda a razão do design em duas etapas. Deixamos o bi-encoder barato e rápido lidar com os milhões de documentos, e reservamos o cross-encoder caro e preciso para a pequena lista curta.

```text
Rodar cross-encoder em TODOS 1.000.000 de docs  -->  extremamente lento e caro  (evitamos isso)

Rodar cross-encoder apenas no TOP 100           -->  rápido o bastante e muito preciso  (fazemos isso)
```

Portanto, o Reranker nos dá um reordenamento cuidadoso e de alta qualidade, mas o aplicamos apenas onde compensa. Equilibramos precisão contra latência e custo escolhendo quantos candidatos reordenar. Uma escolha comum é recuperar de 100 a 200 candidatos e reordená-los até chegar ao top 5 ou top 10, o que também mantém o prompt final curto, evitando que um documento genuinamente relevante fique [perdido no meio (lost in the middle)](/blog/lost-in-the-middle-em-llms) de um prompt longo.

**Observação:** O número de candidatos que reordenamos é um controle que podemos calibrar. Mais candidatos significam maior precisão, mas também maior custo e resposta mais lenta. Menos candidatos significam resposta mais rápida e barata, mas corremos o risco de perder um bom documento que a primeira etapa ranqueou mal. Escolhemos o equilíbrio de acordo com o nosso caso de uso.

## Modelos de interação tardia como o ColBERT

Vimos dois extremos. O bi-encoder é rápido, porém grosseiro. O cross-encoder é preciso, porém lento. Agora, a próxima pergunta é: podemos ter algo no meio do caminho? A resposta é sim.

Existe uma família de modelos chamada **modelos de interação tardia (late-interaction models)**, e o mais conhecido deles é o **[ColBERT](/blog/colbert-late-interaction-retrieval)**, sigla para **Contextualized Late Interaction over BERT**.

Em palavras simples, um modelo de interação tardia é um meio-termo inteligente entre um bi-encoder e um cross-encoder.

Vamos entender a ideia com calma. Um bi-encoder comum espreme um documento inteiro em um único embedding. O ColBERT não faz isso. Em vez disso, ele mantém um pequeno embedding separado para cada palavra do documento, e consegue calcular esses embeddings dos documentos antecipadamente, exatamente como um bi-encoder. Isso o mantém rápido.

Depois, na hora da pergunta, ele compara as palavras da pergunta com as palavras do documento de maneira refinada e soma as melhores correspondências. Essa comparação palavra por palavra acontece tarde, no momento da consulta, e é por isso que se chama "interação tardia" (late interaction). Ela recupera grande parte dos detalhes finos que um bi-encoder comum perde.

Portanto, o ColBERT fica entre os dois mundos. Ele é mais preciso do que um bi-encoder comum porque compara no nível da palavra, e é mais rápido do que um cross-encoder porque pré-computa o lado dos documentos. Podemos pensar nele como uma maneira mais rápida e leve de obter parte da precisão de um Reranker.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

Agora, uma pergunta importante é: onde exatamente o ColBERT se encaixa no nosso pipeline? Isso importa, porque o ColBERT pode ocupar dois lugares diferentes. Podemos visualizar ambos os posicionamentos abaixo:

```text
Opção A - ColBERT como Reranker (apenas Etapa 2):

   Pergunta --> [ Retriever ] --> [ ColBERT ] --> [ LLM ] --> Resposta

Opção B - ColBERT como Retriever e Reranker juntos (Etapa 1 + Etapa 2):

   Pergunta --> [ ColBERT ] --> [ LLM ] --> Resposta
```

Aqui, podemos ver que na Opção A, o ColBERT substitui apenas a caixa do Reranker, enquanto um recuperador rápido comum ainda faz a busca grosseira de primeira etapa. Na Opção B, como o ColBERT pré-computa um pequeno embedding para cada palavra de cada documento, ele consegue fazer a própria recuperação de primeira etapa, fundindo o Retriever e o Reranker em um único passo. Isso é algo especial do ColBERT. Um cross-encoder comum nunca consegue fazer a Opção B, pois precisa ler a pergunta e o documento juntos, trabalhando apenas sobre uma pequena lista curta que outro recuperador já preparou.

Então, como escolher entre as duas opções? Cada uma tem sua própria vantagem sobre a outra.

**Vantagem da Opção A:** É fácil de adicionar a um sistema que já temos, porque mantemos nosso recuperador rápido existente e simplesmente deixamos o ColBERT reordenar a lista curta que ele produz. Se codificarmos essa lista curta em tempo real (on the fly), conseguimos inclusive manter o índice pequeno.

**Vantagem da Opção B:** Oferece melhor [recall](/blog/precisao-vs-recall-machine-learning), pois o ColBERT pesquisa todo o corpus diretamente no nível da palavra, impedindo que uma primeira etapa fraca descarte um bom documento antes que ele chegue ao reordenamento. O custo é um índice muito maior, já que o ColBERT precisa armazenar um embedding separado para cada palavra de cada documento do corpus inteiro, e não apenas de uma lista curta.

Há mais um detalhe importante sobre como o ColBERT lida com o lado dos documentos.

**Observação:** Existem duas formas de lidar com os documentos ao usar o ColBERT. A forma comum é pré-codificar cada documento uma vez, armazenar esses embeddings em nível de palavra e, na hora da pergunta, codificar apenas a pergunta e compará-la com os embeddings armazenados. Essa é a abordagem padrão do ColBERT. Ela oferece latência muito baixa, mas exige um índice maior. A outra forma é não armazená-los e codificar os documentos selecionados em tempo real na hora da pergunta, o que mantém o armazenamento baixo, mas torna cada consulta mais lenta. Podemos resumir esse trade-off abaixo:

| Abordagem | Armazenamento | Latência de consulta |
| --- | --- | --- |
| Pré-codificar e armazenar (padrão) | Alto | Baixa |
| Codificar em tempo real (on the fly) | Baixo | Alta |

Aqui, podemos ver que a pré-codificação é a escolha habitual para sistemas grandes, pois armazenar os embeddings uma única vez permite que toda pergunta futura rode rapidamente. Temos um artigo detalhado sobre [como funciona um Cache de Embeddings](/blog/cache-de-embeddings-como-funciona) que explica como armazenar e reutilizar embeddings dessa forma reduz tanto custo quanto latência.

Para a maioria dos iniciantes, o ponto principal é simplesmente este: bi-encoder é rápido e aproximado, cross-encoder é lento e preciso, e o ColBERT é uma opção intermediária muito útil.

Para dominar RAG, Bancos de Dados Vetoriais e Embeddings do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Exemplos reais de Rerankers

Agora que entendemos a ideia, vamos ver alguns Rerankers reais que as equipes usam em produção hoje.

**BGE reranker:** BGE é uma família de modelos open-source. O BGE reranker é um cross-encoder que podemos baixar e executar em nossas próprias máquinas. Por ser open-source e gratuito para uso, ele é muito popular entre times que desejam controle total e querem evitar enviar seus dados para um serviço externo.

**ColBERT:** Como acabamos de aprender, o ColBERT é o famoso modelo de interação tardia. Ele é usado tanto como recuperador quanto como reranker, sendo uma excelente opção quando queremos alta precisão com velocidade superior à de um cross-encoder completo.

Assim, quer escolhamos um serviço gerenciado de reordenamento ou uma opção auto-hospedada como o BGE reranker, o funcionamento central é o mesmo. O modelo lê a pergunta junto com cada documento candidato, gera uma pontuação de relevância e nós reordenamos com base nessa pontuação.

## Por que Rerankers importam para RAG

Vamos encerrar conectando tudo ao panorama geral.

Em um sistema RAG, o modelo de IA só consegue responder bem se fornecermos bons documentos. Se o recuperador de primeira etapa colocar documentos medíocres no topo, a IA lerá material medíocre e escreverá uma resposta fraca ou até incorreta. Esse é um dos motivos mais comuns pelos quais respostas de RAG decepcionam os usuários.

O Reranker corrige exatamente isso. Ele pega a lista curta aproximada e garante que os documentos genuinamente relevantes subam para o topo antes mesmo de chegarem à IA. Quando entregamos documentos melhores, recebemos uma resposta melhor.

Suponha que uma empresa tenha um sistema de suporte construído sobre RAG. Sem um Reranker, um usuário pergunta "Como consigo um reembolso?" e o sistema entrega à IA um documento sobre frete, apenas por compartilhar algumas palavras. A resposta sai confusa. Com um Reranker, o documento da política de reembolso é corretamente empurrado para o topo, e a IA entrega uma resposta clara e correta.

Esse é o poder silencioso de um Reranker. É uma etapa pequena e focada, mas eleva a qualidade de todo o sistema. Ele facilita muito a nossa vida.

Recapitulando toda a jornada: um recuperador rápido de primeira etapa usa um bi-encoder para extrair uma lista curta aproximada de um corpus gigantesco. Um Reranker, construído sobre um cross-encoder, lê a pergunta junto com cada documento selecionado, pontua a relevância e os reordena para que os melhores fiquem no topo. Executamos essa etapa lenta e cuidadosa apenas na lista curta para equilibrar precisão, latência e custo, e podemos recorrer a um modelo intermediário como o ColBERT quando precisamos unir velocidade e precisão.

É assim que um Reranker funciona.

## Perguntas Frequentes

### Um Reranker consegue encontrar documentos que o retriever deixou passar?

Não. Um Reranker não pesquisa o corpus inteiro e não sai em busca de mais documentos. Ele apenas reordena a lista curta que o recuperador de primeira etapa já reuniu. Se reordenarmos candidatos de menos, corremos o risco de perder um bom documento que a primeira etapa colocou em uma posição baixa.

### Podemos usar um cross-encoder diretamente como retriever?

Não. Um cross-encoder precisa ler a pergunta e cada documento juntos, então nada pode ser preparado antecipadamente. Executá-lo em um milhão de documentos para cada pergunta seria lento demais e caro demais. É por isso que o cross-encoder é usado apenas em uma lista curta que um bi-encoder rápido já preparou.

### Quantos documentos um Reranker deve reordenar?

Uma escolha comum é recuperar de 100 a 200 candidatos e reordená-los até manter o top 5 ou top 10. Mais candidatos trazem maior precisão, mas aumentam o custo e deixam a resposta mais lenta. Manter apenas poucos documentos no topo também mantém o prompt final curto, evitando que um documento relevante fique perdido no meio.

### Podemos rodar um Reranker em nossas próprias máquinas?

Sim. O BGE reranker é um cross-encoder open-source que podemos baixar e executar em nossa própria infraestrutura. Ele é popular entre equipes que desejam controle total e preferem evitar enviar dados para um serviço externo. Seja hospedado ou auto-hospedado, o funcionamento central permanece o mesmo.

### As pontuações de relevância de um Reranker significam algo isoladamente?

Na verdade, não. Os números exatos não importam por si só. O que importa é a ordem que eles produzem. O Reranker pontua cada par pergunta-documento, ordena os documentos da pontuação mais alta para a mais baixa e nós ficamos com os primeiros colocados.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-a-reranker-work).
