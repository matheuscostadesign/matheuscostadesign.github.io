---
title: "Busca ANN (Approximate Nearest Neighbor): como encontrar vetores próximos em escala"
description: "A busca ANN encontra itens muito próximos ao mais similar com extrema rapidez, aceitando uma chance mínima de não ser exata para escalar buscas vetoriais."
slug: busca-ann-approximate-nearest-neighbor
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-approximate-nearest-neighbor-ann-search-work.webp
imageCaption: "Representação visual da busca ANN (Approximate Nearest Neighbor) para localizar vetores próximos em larga escala"
comments: true
---

A busca **ANN (Approximate Nearest Neighbor)**, ou Busca Aproximada pelo Vizinho Mais Próximo, encontra um item muito próximo do verdadeiro item mais similar, porém de forma muito mais rápida, utilizando atalhos inteligentes e aceitando uma chance mínima de não ser perfeitamente exata.

Neste artigo, vamos aprender o que é a busca Approximate Nearest Neighbor (ANN), a ideia que permite a aplicativos encontrar itens "similares" em coleções gigantescas em um piscar de olhos. Ela alimenta mecanismos de busca, [sistemas de recomendação](https://outcomeschool.com/blog/recommendation-system), reconhecimento facial e a memória por trás dos chatbots de IA modernos. Também veremos por que a abordagem ingênua falha, como árvores, hashing, clusterização e grafos tornam a busca rápida e onde a busca ANN é utilizada no mundo real.

Abordaremos os seguintes tópicos:

- O que é Busca pelo Vizinho Mais Próximo (Nearest Neighbor Search)?
- Como transformamos itens em números (vetores)?
- Como medimos a "proximidade"?
- A abordagem ingênua e por que ela falha
- O que é a Busca Approximate Nearest Neighbor (ANN)?
- O trade-off: velocidade vs. precisão
- Abordagem 1: Árvores (KD-Tree)
- Abordagem 2: Hashing (LSH)
- Abordagem 3: Clusterização (IVF)
- Abordagem 4: Grafos (HNSW)
- Um exemplo simples em código
- Onde a Busca ANN é usada
- Escolhendo o método certo

## O que é Busca pelo Vizinho Mais Próximo (Nearest Neighbor Search)?

**Busca pelo Vizinho Mais Próximo (Nearest Neighbor Search) significa encontrar o item em uma coleção que é o mais similar a um determinado item de consulta.**

Um **vizinho** é algo que vive perto de nós. O vizinho **mais próximo** é aquele que vive mais perto de todos.

Imagine que abrimos um aplicativo de música e tocamos uma canção. Em seguida, o aplicativo diz: "Aqui estão músicas semelhantes a esta". Para fazer isso, o aplicativo analisou toda a sua biblioteca e encontrou as músicas mais próximas em estilo daquela que reproduzimos. Isso é busca pelo vizinho mais próximo.

Veja alguns exemplos cotidianos da mesma ideia:

- Enviamos uma foto e o aplicativo encontra fotos visualmente parecidas.
- Digitamos uma pergunta e um mecanismo de busca encontra as respostas mais relevantes.
- Assistimos a um vídeo e o aplicativo sugere o próximo vídeo semelhante.

Portanto, a busca pelo vizinho mais próximo significa simplesmente "encontre a coisa mais parecida com esta". Agora, a pergunta é: como um computador mede o quão parecidas duas coisas são? Para isso, primeiro precisamos de números.

## Como transformamos itens em números (vetores)?

Um computador não entende diretamente uma música, uma foto ou uma frase. Ele só entende números. Por isso, o primeiro passo é transformar cada item em uma lista de números.

Essa lista de números é chamada de **vetor**.

> Vetor = uma lista de números que descreve um item

Em palavras simples, um vetor é como uma impressão digital feita de números. Cada item recebe a sua própria impressão digital.

Suponha que descrevamos uma pessoa usando apenas dois números: sua idade e sua altura. Então, uma pessoa se torna um vetor de dois números, como abaixo:

```text
   Pessoa A  ->  [ 25, 170 ]
   Pessoa B  ->  [ 27, 172 ]
   Pessoa C  ->  [ 60, 165 ]
```

Aqui podemos ver que cada pessoa agora é uma lista de dois números. A Pessoa A e a Pessoa B têm números parecidos, logo são similares. A Pessoa C tem uma idade muito diferente, então a Pessoa C está distante das outras duas.

Itens reais, como fotos e frases, não são descritos por apenas dois números. Eles são descritos por centenas ou até milhares de números. Um tipo especial de modelo, chamado **[modelo de embedding](/blog/o-que-sao-embeddings)**, lê um item e produz esse vetor para nós. Não precisamos saber exatamente como ele funciona internamente agora. Precisamos apenas saber que ele transforma qualquer item em um vetor e que itens semelhantes recebem vetores semelhantes. Temos um artigo detalhado sobre [Contrastive Learning](https://outcomeschool.com/blog/contrastive-learning) que explica como os modelos aprendem a atribuir vetores parecidos a itens semelhantes.

Assim, cada música, foto e frase se torna um ponto no espaço descrito por números. Agora, vamos aprender como medir a distância entre dois desses pontos.

## Como medimos a "proximidade"?

Uma vez que tudo vira um vetor, "similar" passa a significar "próximo" e "diferente" passa a significar "distante". Portanto, precisamos de uma forma de medir a distância entre dois vetores.

A forma mais comum é a **distância euclidiana**. Trata-se simplesmente da distância em linha reta entre dois pontos, a mesma distância que medimos com uma régua.

Vamos pegar dois vetores simples com dois números cada:

```text
   A = [ 1, 2 ]
   B = [ 4, 6 ]
```

Encontramos a diferença em cada número, elevamos ao quadrado, somamos os resultados e tiramos a raiz quadrada:

- diferença no primeiro número: 4 - 1 = 3
- diferença no segundo número: 6 - 2 = 4
- distância = raiz quadrada de (3 ao quadrado + 4 ao quadrado) = raiz quadrada de (9 + 16) = raiz quadrada de 25 = 5

Logo, a distância entre A e B é 5. Uma distância menor significa que os dois itens são mais similares.

Podemos visualizar esses dois pontos em uma grade simples como abaixo:

```text
   6 -|                 B (4,6)
   5 -|                /
   4 -|               /
   3 -|              /  distância = 5
   2 -|   A (1,2)---/
   1 -|
   0 -+----------------------
       0  1  2  3  4  5  6
```

Aqui podemos ver os dois pontos A e B na grade. A linha reta que os conecta é a distância euclidiana, e seu comprimento é 5. Quanto mais próximos dois pontos estiverem, mais curta será essa linha e mais similares serão os itens.

**Nota:** Existe outra medida muito popular chamada **[similaridade de cosseno](/blog/similaridade-de-cosseno-embeddings)**, que observa o ângulo entre dois vetores em vez da distância linear entre eles. Ela é amplamente utilizada para texto. Por enquanto, precisamos apenas da ideia central: existe um número que nos diz o quão próximos dois vetores estão.

Sendo assim, encontrar o vizinho mais próximo significa encontrar o vetor com a menor distância até a nossa consulta. Vamos ver a maneira mais simples de fazer isso.

## A abordagem ingênua e por que ela falha

A maneira mais óbvia de encontrar o vizinho mais próximo é verificar cada item individualmente.

Pegamos o vetor da nossa consulta, medimos sua distância até todos os vetores da coleção e guardamos aquele com a menor distância. Essa é a abordagem de **força bruta** (*brute-force*), também chamada de busca **exata**, pois sempre retorna a resposta perfeita.

Veja como essa abordagem funciona:

```text
   consulta  ----comparar---->  item 1   (distância = 12)
   consulta  ----comparar---->  item 2   (distância = 3)   <- mais próximo até agora
   consulta  ----comparar---->  item 3   (distância = 9)
   consulta  ----comparar---->  item 4   (distância = 7)
   ...
   consulta  ----comparar---->  item N   (distância = 5)
```

Aqui vemos que comparamos a consulta com cada item, um por um, e escolhemos a menor distância. Para uma coleção pequena, isso funciona perfeitamente.

Porém, há um grande problema: coleções reais são gigantescas.

Imagine que temos um bilhão de vetores e que cada vetor tem 1.000 números. Para responder a uma única consulta, precisaríamos fazer um bilhão de cálculos de distância, e cada cálculo percorre 1.000 números. Isso equivale a um trilhão de operações para uma única busca. E aplicativos de grande porte lidam com milhares de buscas por segundo.

Portanto, a abordagem de força bruta é lenta demais. Ela não escala. Precisamos de algo muito mais rápido.

**Planejando sua transição para IA?**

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

É aqui que entra a Busca Approximate Nearest Neighbor para salvar o dia.

## O que é a Busca Approximate Nearest Neighbor (ANN)?

**Busca Approximate Nearest Neighbor significa encontrar um vizinho que está muito próximo do verdadeiro vizinho mais próximo, mas de forma muito mais rápida, aceitando uma chance mínima de não ser perfeitamente exata.**

Em palavras simples, em vez de verificar todos os itens, usamos atalhos inteligentes que examinam apenas uma pequena parte da coleção e ainda assim encontram uma resposta que quase sempre está correta.

Vamos decompor o termo:

> Approximate Nearest Neighbor = Aproximado + Vizinho Mais Próximo

**Aproximado** significa "muito próximo do correto, mas sem garantia de perfeição absoluta". **Vizinho Mais Próximo** é o item mais similar, conceito que já aprendemos.

A melhor forma de entender isso é com um exemplo. Suponha que estamos em uma biblioteca gigante e queremos um livro de culinária. O método de força bruta seria ler o título de todos os livros do prédio inteiro. Isso garante perfeição, mas é extremamente lento.

O método inteligente é caminhar direto até a seção de "Gastronomia e Culinária" e procurar apenas ali. Talvez não encontremos o único melhor livro de receitas de todo o edifício, mas quase certamente encontraremos um excelente — e faremos isso em segundos.

É exatamente isso que o ANN faz. Ele organiza os dados com antecedência para que, no momento da busca, possa saltar direto para a vizinhança certa e ignorar todo o restante.

Assim, o ANN troca uma pequena fração de precisão por um ganho massivo de velocidade. Para praticamente qualquer aplicativo real, essa troca vale muito a pena.

## O trade-off: velocidade vs. precisão

Antes de conhecer os métodos, precisamos entender a ideia central que conecta todos eles: o trade-off entre velocidade e precisão.

Em ANN, medimos a qualidade usando uma métrica chamada **[recall](/blog/precisao-vs-recall-machine-learning)**.

**Recall é a porcentagem de vezes em que a resposta aproximada coincide com o verdadeiro vizinho mais próximo.**

Um recall de 100% significa que a resposta aproximada é sempre perfeita. Um recall de 95% significa que ela acerta 95 vezes em 100 e fica ligeiramente diferente nas outras 5 vezes. Na prática, ficar ligeiramente diferente geralmente significa retornar o segundo ou o terceiro item mais próximo em vez do primeiríssimo, o que é perfeitamente aceitável para a maioria das aplicações.

Podemos visualizar esse trade-off abaixo:

```text
   força bruta        ANN (ajustado para       ANN (ajustado para
   (exata)            alta precisão)           alta velocidade)

   recall: 100%       recall: ~99%             recall: ~90%
   veloc.: lenta      veloc.: rápida           veloc.: muito rápida
```

Aqui vemos o panorama completo. À medida que exigimos mais velocidade, o recall cai um pouco. À medida que exigimos mais precisão, a velocidade cai um pouco. Todo método ANN oferece um ajuste para equilibrar esses dois fatores, e nós o configuramos de acordo com o nosso caso de uso.

Vamos conhecer as principais abordagens que tornam o ANN rápido, construindo cada uma passo a passo.

## Abordagem 1: Árvores (KD-Tree)

A primeira ideia é dividir o espaço em regiões cada vez menores, de modo que só precisemos buscar na região em que a nossa consulta cai.

Um método popular aqui é a **KD-Tree**. O "KD" significa *K-Dimensional*, o que simplesmente indica que ela funciona com vetores que possuem muitos números.

Em palavras simples, uma KD-Tree corta o espaço ao meio repetidamente. Cada corte nos direciona por um ramo e nos permite ignorar o outro ramo.

Imagine que todos os nossos pontos estejam espalhados em um quadro plano. Primeiro, traçamos uma linha vertical que divide os pontos em esquerda e direita. Depois, dentro de cada lado, traçamos uma linha horizontal que os divide em cima e embaixo. Continuamos fazendo isso, construindo uma árvore de cortes.

Podemos representar a árvore como abaixo:

```text
                    [ todos os pontos ]
               dividido por linha vertical
                 /                     \
        região esquerda           região direita
        /            \            /            \
   sub-região    sub-região  sub-região    sub-região
```

Aqui vemos que todo o espaço é recortado em uma árvore de regiões. Quando uma consulta chega, seguimos os cortes até a pequena região à qual ela pertence e comparamos apenas com os poucos pontos presentes ali. Pulamos o restante da árvore.

**O problema dessa abordagem é que ela funciona bem apenas quando cada vetor tem poucos números.** Quando os vetores possuem centenas de números, os cortes deixam de ajudar e acabamos verificando quase tudo de qualquer maneira. Esse problema de dados de alta dimensionalidade é conhecido como a **maldição da dimensionalidade** (*curse of dimensionality*).

Portanto, árvores são ótimas para dados de baixa dimensão, mas fracas para os grandes vetores de alta dimensão usados na IA moderna. Vamos ver como a próxima abordagem resolve esse problema.

## Abordagem 2: Hashing (LSH)

A próxima ideia é usar um atalho inteligente chamado **hashing**.

Normalmente, o hashing transforma um item em um código curto, e itens muito diferentes recebem códigos muito diferentes. Mas, para ANN, usamos uma variação especial chamada **Locality Sensitive Hashing**, ou **LSH**.

**Locality Sensitive Hashing é um método que atribui propositalmente o mesmo código a itens similares, fazendo com que eles caiam no mesmo balde (*bucket*).**

Em palavras simples, o LSH agrupa vetores semelhantes no mesmo "balde". No momento da busca, olhamos apenas dentro do balde da consulta em vez de percorrer toda a coleção.

Suponha que separamos milhares de bolinhas de gude em algumas caixas, garantindo que bolinhas de cores parecidas sempre vão para a mesma caixa. Mais tarde, para encontrar bolinhas parecidas com uma vermelha, abrimos apenas a caixa vermelha e ignoramos todas as outras caixas.

Podemos visualizar o LSH como abaixo:

```text
   todos os vetores  ---LSH--->   Balde 1: [ v3, v9, v14 ]
                                  Balde 2: [ v1, v7 ]
                                  Balde 3: [ v2, v5, v8, v11 ]   <- a consulta cai aqui

   consulta  ---LSH--->  Balde 3, logo compare apenas com v2, v5, v8, v11
```

Aqui vemos que o LSH primeiro distribui cada vetor em um balde. Quando uma consulta chega, aplicamos o mesmo hashing a ela, descobrimos seu balde e comparamos apenas com os poucos vetores dentro dele. Pulamos todos os outros baldes.

**A vantagem** é que esse método é muito rápido e usa regras simples e fixas. **A desvantagem** é que a precisão pode ser irregular. Às vezes, um vizinho verdadeiro cai em um balde diferente e nós o perdemos. Para corrigir isso, usamos várias tabelas hash ao mesmo tempo, o que consome mais memória.

Assim, o LSH é rápido e simples, mas para atingir alta precisão ele precisa de memória extra. Vamos ver como a próxima abordagem lida com isso.

## Abordagem 3: Clusterização (IVF)

A próxima ideia é agrupar vetores próximos em clusters com antecedência e, depois, pesquisar apenas nos clusters mais próximos da nossa consulta.

Esse método é chamado de **IVF**, sigla para **Inverted File Index** (Índice de Arquivo Invertido). O nome parece complexo, mas a ideia é simples.

Em palavras simples, dividimos todos os vetores em grupos, onde cada grupo tem um ponto central representativo, e no momento da busca abrimos apenas os poucos grupos cujos centros estão mais próximos da consulta.

A melhor forma de aprender isso é com um exemplo. Suponha que organizamos todas as pessoas de um país de acordo com a cidade em que moram. Cada cidade tem um centro. Para encontrar pessoas próximas a uma determinada localização, primeiro encontramos a cidade (ou duas cidades) mais próxima e então olhamos apenas para as pessoas dessas cidades. Não varremos o país inteiro.

Isso acontece em duas fases.

**Passo 1: Construir os clusters (feito uma vez, com antecedência).** Agrupamos todos os vetores em clusters. Cada cluster recebe um ponto central que o representa. Essa etapa de agrupamento geralmente é feita usando um método chamado **[k-means](https://outcomeschool.com/blog/k-means-clustering)**, que simplesmente encontra grupos naturais nos dados.

**Passo 2: Buscar (feito a cada consulta).** Quando uma consulta chega, primeiro a comparamos apenas com os centros dos clusters, que são muito poucos. Escolhemos os poucos clusters mais próximos. Em seguida, comparamos a consulta apenas com os vetores dentro desses clusters escolhidos.

Podemos visualizar o IVF como abaixo:

```text
   Cluster A (centro cA): [ v1, v4, v8 ]
   Cluster B (centro cB): [ v2, v6 ]
   Cluster C (centro cC): [ v3, v5, v7, v9 ]

   Passo 1: consulta vs centros ->  cA, cB, cC   (escolhe o mais próximo: cC)
   Passo 2: consulta vs membros de C apenas -> v3, v5, v7, v9
```

Aqui vemos que primeiro comparamos a consulta com um punhado de centros de clusters, e não com toda a coleção. Depois, abrimos apenas o cluster mais próximo e comparamos com os vetores dentro dele. Todo o restante é ignorado.

Existe um ajuste aqui chamado `nprobe`, que decide quantos clusters abrimos. Se abrirmos mais clusters, obtemos maior precisão, mas menor velocidade. Se abrirmos menos clusters, obtemos mais velocidade, mas menor precisão. Ajustamos `nprobe` com base no nosso caso de uso.

Portanto, o IVF nos oferece um equilíbrio limpo e escala para bilhões de vetores. Mas existe uma abordagem ainda mais inteligente do que essa.

## Abordagem 4: Grafos (HNSW)

O método ANN mais popular atualmente é baseado em grafos. Ele se chama **[HNSW](/blog/algoritmo-hnsw-busca-vetorial)**, sigla para **Hierarchical Navigable Small World**.

O nome é longo, então vamos decompô-lo.

Um **grafo** é apenas um conjunto de pontos conectados por ligações. Aqui, cada vetor é um ponto e conectamos cada vetor aos seus vetores próximos por meio de ligações. Para encontrar um vizinho, saltamos de ponto em ponto seguindo essas ligações, sempre nos aproximando da consulta. Essa é a parte "Navigable" (Navegável).

A parte **Hierarchical** (Hierárquico) significa que construímos várias camadas desse grafo, empilhadas umas sobre as outras. A camada superior é esparsa e possui apenas alguns pontos com ligações longas. Cada camada inferior é mais densa. Começamos a busca no topo, damos grandes saltos para chegar perto rapidamente e depois descemos para as camadas inferiores e mais densas para refinar a resposta.

A melhor maneira de entender isso é com um exemplo. Pense em como viajamos entre duas cidades. Primeiro, pegamos uma rodovia para cobrir a maior parte da distância rapidamente — essa é a camada superior. Depois, pegamos avenidas principais — essa é a camada intermediária. Por fim, entramos em pequenas ruas locais até chegar à casa exata — essa é a camada inferior.

Podemos visualizar as camadas como abaixo:

```text
   Camada superior (poucos pontos, saltos longos)
      A -------------------- F
       \                    /
        \                  /
   Camada intermediária (mais pontos)
      A ---- C ---- D ---- F
       \    /  \   /  \   /
   Camada inferior (todos os pontos, saltos curtos)
      A - B - C - D - E - F - G   <- resposta final encontrada aqui
```

Aqui vemos toda a jornada. Entramos pela camada superior e damos saltos longos para chegar rapidamente à região correta. Depois descemos camada por camada, dando saltos cada vez menores, até alcançar o ponto mais próximo na camada inferior densa. Nunca tocamos nos pontos que estão distantes.

Esse salto guloso é extremamente rápido e entrega precisão muito alta. É por isso que o HNSW é a escolha padrão na maioria dos [bancos de dados vetoriais](/blog/banco-de-dados-vetorial-vector-database) modernos.

**A vantagem** é unir excelente velocidade e alta precisão ao mesmo tempo. **A desvantagem** é que o grafo consome mais memória e leva mais tempo para ser construído do que os outros métodos. Porém, para a maioria das aplicações, a velocidade de busca é o que mais importa, então o HNSW vence.

Com isso, conhecemos as quatro principais famílias de ANN: árvores, hashing, clusterização e grafos.

Essas quatro famílias são os motores internos dos bancos de dados vetoriais modernos. Se quiser se aprofundar em bancos de dados vetoriais, embeddings e Design de Sistemas de IA e ML, todos esses temas são cobertos no [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um exemplo simples em código

Agora, vamos ver o ANN em ação usando uma biblioteca open-source muito popular chamada FAISS, criada para busca vetorial rápida. Vamos usar o método IVF que acabamos de aprender. Veja o código abaixo:

```python
import faiss
import numpy as np

dimension = 128
data = np.random.random((100000, dimension)).astype("float32")

quantizer = faiss.IndexFlatL2(dimension)
index = faiss.IndexIVFFlat(quantizer, dimension, 100)

index.train(data)

index.add(data)

index.nprobe = 10

query = np.random.random((1, dimension)).astype("float32")
distances, neighbors = index.search(query, 5)

print(neighbors)
```

Aqui construímos um sistema de busca ANN, e vamos explicar cada parte:

- `data` é a nossa coleção de 100.000 vetores, cada um com 128 números.
- `IndexIVFFlat(quantizer, dimension, 100)` cria um índice IVF que divide os dados em 100 clusters.
- `index.train(data)` é o Passo 1. Ele aprende os centros dos clusters a partir dos dados.
- `index.add(data)` é o Passo 2. Ele coloca cada vetor no seu cluster mais próximo.
- `index.nprobe = 10` é o controle de ajuste. Ele instrui a busca a abrir os 10 clusters mais próximos por consulta. Um valor maior entrega mais precisão, porém menos velocidade.
- `index.search(query, 5)` encontra os 5 vizinhos mais próximos da consulta, retornando suas distâncias e posições.

Assim, em apenas algumas linhas, construímos uma busca rápida sobre 100.000 vetores sem precisar comparar contra todos eles. E funciona perfeitamente.

O tipo de índice de busca que acabamos de construir é exatamente o que alimenta sistemas RAG e a memória de longo prazo de assistentes de IA. Para aprender RAG e construir um Tutor de IA do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Onde a Busca ANN é usada

Agora, vamos discutir onde a Busca ANN é usada no mundo real. Nós a utilizamos com muito mais frequência do que percebemos.

- **[Busca semântica](/blog/busca-semantica-como-funciona):** Quando uma barra de busca entende o significado das nossas palavras, e não apenas correspondências exatas de palavras-chave, o ANN encontra os documentos mais próximos em significado.
- **Sistemas de recomendação:** Quando um aplicativo sugere a próxima música, vídeo ou produto, o ANN encontra itens similares ao que já curtimos.
- **Busca por imagem:** Quando pesquisamos usando uma imagem e recebemos imagens visualmente parecidas, o ANN está comparando os [vetores de imagem](/blog/image-embeddings-como-funcionam).
- **[Reconhecimento facial](https://outcomeschool.com/blog/face-recognition):** Quando um celular ou aplicativo de fotos agrupa a mesma pessoa, o ANN compara vetores faciais.
- **RAG para chatbots de IA:** Assistentes de IA modernos usam uma técnica chamada **[Retrieval Augmented Generation](/blog/como-funciona-rag-retrieval-augmented-generation)**, na qual o modelo primeiro busca fatos relevantes em uma grande base de conhecimento antes de responder. O ANN é o motor que recupera esses fatos rapidamente. É por isso que o ANN está no coração de bancos de dados vetoriais como FAISS e Qdrant.
- **Cache semântico:** Quando um aplicativo de IA reutiliza uma resposta anterior para uma nova pergunta que significa a mesma coisa, o ANN encontra a pergunta salva mais próxima para que o aplicativo evite chamar o modelo novamente. É assim que funciona o [Cache Semântico (Semantic Caching)](/blog/cache-semantico-semantic-caching).
- **Detecção de duplicatas:** Quando uma plataforma identifica artigos, fotos ou produtos quase duplicados, o ANN detecta as correspondências muito próximas.

Agora já sabemos onde podemos aplicar a Busca ANN.

Em um pipeline de busca ou RAG, o ANN normalmente recupera uma lista curta preliminar de candidatos e, em seguida, um reranker reordena essa lista para que os itens mais relevantes subam ao topo. Temos um artigo detalhado sobre [como funciona um Reranker](/blog/reranker-em-rag-como-funciona) que explica isso passo a passo.

No universo de RAG, também existe uma abordagem que dispensa completamente essa busca numérica. Temos um artigo detalhado sobre [Vectorless RAG](/blog/vectorless-rag-sem-banco-vetorial) que explica como um modelo alcança a seção certa lendo a estrutura de um documento em vez de medir distâncias.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Escolhendo o método certo

Veja na tabela abaixo as diferenças entre os principais métodos ANN para facilitar sua decisão de acordo com o seu caso de uso:

| Método | Ideia central | Ponto forte | Ponto fraco |
| --- | --- | --- | --- |
| KD-Tree | Divide o espaço em regiões | Simples e exato para poucos números | Falha quando há muitos números |
| LSH | Agrupa itens similares em baldes | Rápido e simples | Exige memória extra para precisão |
| IVF | Clusteriza e busca nos clusters mais próximos | Escala para bilhões, equilibrado | Exige ajuste do número de clusters |
| HNSW | Salta por um grafo em camadas | Melhor combinação de velocidade e precisão | Consome mais memória para construir |

Para volumes muito grandes de dados onde queremos a melhor combinação de velocidade e precisão e temos memória suficiente, o HNSW costuma ser a primeira escolha. Para dados massivos onde precisamos economizar memória, o IVF é excelente. Para dados simples e de baixa dimensionalidade, uma árvore pode ser suficiente.

Isso resume tudo sobre a Busca Approximate Nearest Neighbor.

O ANN transforma a tarefa lenta de comparar contra toda a coleção na tarefa rápida de olhar apenas para a vizinhança certa. Primeiro transformamos itens em vetores, depois medimos a proximidade como distância e, por fim, usamos uma estrutura inteligente — como uma árvore, baldes de hash, clusters ou um grafo — para pular quase todo o trabalho. Abrimos mão de uma fração mínima de precisão perfeita para ganhar uma velocidade descomunal, e é exatamente essa troca que faz mecanismos de busca modernos, recomendações e assistentes de IA parecerem instantâneos.

## Perguntas Frequentes

### A busca ANN sempre retorna o vizinho mais próximo exato?

Não. A busca ANN não garante o vizinho mais próximo exato. Ela aceita uma chance mínima de não ser perfeitamente exata. Quando há uma pequena diferença, ela costuma retornar o segundo ou o terceiro item mais próximo em vez do primeiríssimo, o que é perfeitamente aceitável para a maioria das aplicações.

### Por que não usar simplesmente busca por força bruta em vez de ANN?

A busca por força bruta é exata, mas é lenta demais para grandes coleções. Com um bilhão de vetores de 1.000 números cada, uma única consulta exige um trilhão de operações. Aplicativos de grande escala atendem milhares de buscas por segundo, portanto a força bruta não escala — enquanto o ANN examina apenas uma pequena fração da coleção.

### Qual método ANN devemos usar, HNSW ou IVF?

O HNSW costuma ser a melhor escolha quando queremos a melhor combinação de velocidade e precisão e dispomos de memória suficiente. O IVF é excelente para volumes gigantescos de dados onde precisamos economizar memória. O HNSW usa mais memória e leva mais tempo para ser construído, enquanto o IVF escala para bilhões de vetores, mas requer ajuste dos clusters.

### Por que uma KD-Tree não funciona bem para embeddings de IA?

Uma KD-Tree funciona bem apenas quando cada vetor tem poucos números. Embeddings de IA modernos possuem centenas de números e, nessa escala, os cortes espaciais deixam de ser úteis, fazendo com que acabemos verificando quase tudo mesmo assim. Esse problema é conhecido como a maldição da dimensionalidade.

### O que a configuração nprobe controla no IVF?

A configuração `nprobe` define quantos clusters abrimos para cada consulta. Abrir mais clusters entrega maior precisão, mas com menor velocidade. Abrir menos clusters entrega mais velocidade, porém com menor precisão. Ajustamos esse valor de acordo com o nosso caso de uso.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-approximate-nearest-neighbor-ann-search-work).
