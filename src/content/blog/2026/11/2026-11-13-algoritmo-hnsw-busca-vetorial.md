---
title: "HNSW: como funciona o algoritmo de indexação vetorial em grafos"
description: "Entenda como o algoritmo HNSW acelera buscas vetoriais usando grafos em múltiplas camadas, conectando itens similares para saltar do macro ao detalhe."
slug: algoritmo-hnsw-busca-vetorial
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/hierarchical-navigable-small-world-hnsw.webp
imageCaption: "Diagrama conceitual do algoritmo HNSW com camadas hierárquicas de grafos navegáveis para busca vetorial rápida"
comments: true
---

O **HNSW** é uma forma de encontrar os itens mais similares em uma coleção gigantesca de maneira muito rápida. Ele conecta itens semelhantes entre si como uma rede de estradas, empilha algumas camadas dessas redes umas sobre as outras e então salta de longe para perto — exatamente como pegamos um voo, depois uma rodovia e por fim uma rua local para chegar a uma casa.

Neste artigo, vamos aprender como o HNSW funciona. Também veremos por que verificar todos os vetores é lento demais, como um grafo de vizinhos e camadas inspiradas na *skip list* tornam a busca rápida, como o HNSW pesquisa e adiciona vetores passo a passo, o que controlam os parâmetros `M`, `efConstruction` e `efSearch`, e onde ele funciona bem e onde falha.

Abordaremos os seguintes tópicos:

- O que é busca por similaridade?
- O problema: verificar cada vetor é lento demais
- O que é busca Approximate Nearest Neighbor?
- Ideia 1: Um grafo de vizinhos
- O problema de um único grafo
- Ideia 2: Camadas, inspiradas na skip list
- O que é HNSW?
- Como funciona a busca no HNSW?
- Como o HNSW adiciona um novo vetor?
- Os parâmetros importantes: M, efConstruction e efSearch
- HNSW em código
- Força bruta vs. HNSW
- Onde o HNSW funciona bem e onde ele falha

## O que é busca por similaridade?

Antes de mergulhar no HNSW, precisamos saber o que é busca por similaridade, pois o HNSW foi construído justamente para executá-la com rapidez.

Em IA, usamos **[modelos de embedding](/blog/modelo-de-embedding-como-funciona)** que transformam textos, imagens ou músicas em **vetores**, que são listas de números. Esses vetores são chamados de **[embeddings](/blog/o-que-sao-embeddings)**. Coisas com significado parecido recebem vetores próximos entre si. "Eu amo cachorros" e "Filhotes são meus favoritos" recebem vetores próximos, enquanto "A bolsa de valores caiu" recebe um vetor bem distante.

**Busca por similaridade significa encontrar os vetores na nossa coleção que estão mais próximos de um determinado vetor.**

O vetor fornecido é chamado de **consulta** (*query*). Os vetores mais próximos são chamados de seus **vizinhos mais próximos** (*nearest neighbors*).

Suponha que descrevamos frutas com dois números: o quão doces elas são e o quão grandes elas são, cada um de 0 a 10.

```text
Maçã       -> [7, 4]
Manga      -> [9, 5]
Melancia   -> [6, 10]
Limão      -> [1, 3]
```

Aqui, cada fruta é um vetor de 2 números e podemos desenhá-las como pontos em uma folha de papel. Agora, imagine que temos uma nova fruta com o vetor `[8, 5]`. Seu vizinho mais próximo é a Manga `[9, 5]`, porque é o ponto mais próximo no papel.

Embeddings reais possuem centenas ou milhares de números, não apenas 2. Mas, para facilitar o entendimento, vamos imaginá-los como pontos em um papel.

A proximidade é medida com uma **distância**, como a distância em linha reta entre dois pontos. Uma distância menor significa maior similaridade. Temos um artigo detalhado sobre [Similaridade de Cosseno](/blog/similaridade-de-cosseno-embeddings) que explica outra forma popular de medir o quão próximos dois vetores estão.

A busca por similaridade está em toda parte:

- Encontrar documentos para responder a uma pergunta em um [sistema RAG](/blog/como-funciona-rag-retrieval-augmented-generation), fornecendo o texto certo para um LLM.
- [Recomendar produtos](https://outcomeschool.com/blog/recommendation-system), músicas ou filmes semelhantes.
- Encontrar [imagens semelhantes](/blog/image-embeddings-como-funcionam).

Temos um artigo detalhado sobre [como funciona a Busca Semântica](/blog/busca-semantica-como-funciona) que cobre esse processo de ponta a ponta para texto.

## O problema: verificar cada vetor é lento demais

A forma mais simples é medir a distância da consulta até todos os vetores da nossa coleção e escolher o menor valor. Isso é chamado de busca por **força bruta** (*brute force*).

Com 100 vetores, isso funciona bem. Mas sistemas reais podem ter 100 milhões de vetores, cada um com 1.000 números. Para cada única busca, faríamos 100 milhões de cálculos de distância. Isso é lento demais quando os usuários esperam uma resposta em poucos milissegundos.

Portanto, a pergunta é: conseguimos encontrar os vetores mais próximos sem verificar todos eles?

## O que é busca Approximate Nearest Neighbor?

A resposta é sim, se aceitarmos um pequeno trade-off.

**A busca Approximate Nearest Neighbor, ou ANN, encontra vetores muito próximos da consulta — quase sempre os verdadeiros mais próximos —, mas muito mais rápido do que verificar toda a coleção.**

Isso significa que aceitamos que, de vez em quando, deixaremos escapar um dos verdadeiros vetores mais próximos e, em troca, ganhamos uma busca que costuma ser centenas ou milhares de vezes mais rápida.

A frequência com que encontramos os verdadeiros vetores mais próximos é chamada de **recall**. Um recall de 0,95 significa que, a cada 100 verdadeiros vizinhos mais próximos, encontramos 95.

O HNSW é um dos [métodos ANN](/blog/busca-ann-approximate-nearest-neighbor) mais populares. Ele é utilizado dentro de muitos [bancos de dados vetoriais](/blog/banco-de-dados-vetorial-vector-database) e bibliotecas como FAISS e Qdrant.

Agora, vamos construir o HNSW passo a passo, uma ideia por vez.

## Ideia 1: Um grafo de vizinhos

Primeiro, vamos entender o que é um grafo.

**Um grafo é um conjunto de pontos conectados por linhas.** Os pontos são chamados de **nós** (*nodes*) e as linhas são chamadas de **arestas** (*edges*).

Transformamos cada vetor em um nó e conectamos cada nó a alguns de seus nós mais próximos usando arestas. Agora, cada vetor "conhece" seus vizinhos.

```text
   A ------ B ------ C
   |        |        |
   D ------ E ------ F ------ G
            |        |        |
            H ------ I ------ J
```

Para pesquisar, fazemos uma **busca gulosa** (*greedy search*):

**Passo 1:** Comece a partir de algum nó, chamado de **ponto de entrada** (*entry point*).

**Passo 2:** Observe todos os seus vizinhos e meça a distância deles até a consulta.

**Passo 3:** Mova-se para o vizinho que estiver mais próximo da consulta.

**Passo 4:** Repita o processo. Quando nenhum vizinho estiver mais próximo do que o nó atual, pare. Essa é a nossa resposta.

É como pedir informações em uma cidade nova. Perguntamos a alguém: "Qual é o caminho para a estação de trem?". A pessoa aponta para uma rua mais próxima. Perguntamos novamente lá. Cada passo nos aproxima do destino. Nunca precisamos visitar todas as ruas da cidade.

Isso é muito mais rápido do que a força bruta. Só verificamos os vizinhos dos nós que estão no nosso caminho.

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

## O problema de um único grafo

Com um único grafo, surgem dois problemas:

- **Muitos passos pequenos:** Se cada nó se conecta apenas aos seus vizinhos próximos, ir de um lado ao outro da coleção exige um caminho muito longo, um pequeno passo de cada vez.
- **Ficar preso:** A busca gulosa pode parar em um nó onde nenhum vizinho imediato é mais próximo, mesmo que o verdadeiro nó mais próximo esteja em outro lugar. Isso é chamado de ficar preso em um **mínimo local** (*local minimum*).

Precisamos de uma forma de dar grandes saltos primeiro e pequenos passos cuidadosos no final.

## Ideia 2: Camadas, inspiradas na skip list

Antes de irmos para a solução, precisamos conhecer uma estrutura simples chamada **skip list**.

**Uma skip list é uma lista ordenada com faixas "expressas" extras por cima que saltam vários itens de uma vez.**

Imagine que temos números ordenados de 1 a 100. Para encontrar o 73 em uma lista normal, caminhamos um por um. Em uma skip list, temos camadas:

```text
Camada 2:  1 ---------------------- 50 ---------------------------- 100
Camada 1:  1 ----------- 25 ------- 50 ----------------- 75 ------- 100
Camada 0:  1 - 2 - ... - 25 - ... - 50 - ... - 73 - 74 - 75 - ... - 100
```

Começamos na camada superior e damos grandes saltos: 1, depois 50. O próximo salto na camada 2 vai para 100, o que passa do ponto. Então, descemos para a camada 1 e continuamos a partir de 50: a próxima parada, 75, também passa do ponto, então descemos para a camada 0 e caminhamos 50, 51, ..., 73. As camadas superiores pulam uma grande parte do trabalho.

É exatamente como um sistema de metrô com trens expressos e trens locais. O trem expresso para apenas em algumas grandes estações. O trem local para em todas as estações. Pegamos o expresso para chegar perto e depois o local para chegar ao destino exato.

Agora, e se construirmos uma skip list, mas onde cada camada é um grafo de vizinhos em vez de uma lista?

## O que é HNSW?

**HNSW significa Hierarchical Navigable Small World (Pequeno Mundo Navegável Hierárquico). É um grafo multicamadas em que as camadas superiores têm poucos nós com saltos longos, e a camada inferior tem todos os nós com conexões curtas e locais.**

Vamos quebrar o nome:

**HNSW = Hierarchical + Navigable + Small World**

- **Small World (Pequeno Mundo):** Uma rede onde quaisquer dois pontos são conectados por apenas alguns saltos, assim como quaisquer duas pessoas no mundo são conectadas por poucos graus de amizade.
- **Navigable (Navegável):** Conseguimos encontrar nosso caminho através dela com passos gulosos simples, sem precisar de um mapa da rede inteira.
- **Hierarchical (Hierárquico):** Possui camadas, indo de uma camada superior pequena até uma camada inferior completa.

O HNSW foi introduzido por Yury Malkov e Dmitry Yashunin em um artigo científico de 2016.

Ele se parece com o diagrama abaixo:

```text
Camada 2:   A --------------------------------- J     (muito poucos nós)
            |                                   |
Camada 1:   A ------------- E ----- G --------- J     (alguns nós)
            |               |       |           |
Camada 0:   A - B - C - D - E - F - G - H - I - J     (todos os nós)
```

Aqui podemos ver que:

- A **Camada 0** (a base) contém todos os vetores.
- Cada camada superior contém menos vetores.
- Um vetor que aparece em uma camada mais alta também aparece em todas as camadas abaixo dela.
- As linhas verticais mostram o mesmo nó em diferentes camadas.

Como o HNSW decide quais vetores vão para as camadas superiores? De forma aleatória, como um cara ou coroa com cada vez menos vencedores. Todo vetor entra na camada 0. Uma parcela menor deles também entra na camada 1. Uma parcela ainda menor entra na camada 2, e assim por diante. Desse modo, as camadas superiores permanecem enxutas, exatamente como as vias expressas de uma skip list.

Como as camadas superiores têm poucos nós espalhados por toda a coleção, suas arestas conectam naturalmente pontos distantes. Esses são os nossos saltos longos. A camada inferior possui todos os nós, então suas arestas conectam pontos próximos. Esses são os nossos passos curtos e cuidadosos.

## Como funciona a busca no HNSW?

Agora, vamos ver como o HNSW encontra os vizinhos mais próximos de uma consulta.

**Passo 1:** Comece em um ponto de entrada fixo na camada superior.

**Passo 2:** Faça uma busca gulosa nessa camada. Continue se movendo para o vizinho mais próximo da consulta até que nenhum vizinho esteja mais próximo.

**Passo 3:** Desça uma camada, começando pelo nó onde você parou.

**Passo 4:** Repita a busca gulosa nessa camada e desça novamente.

**Passo 5:** Na camada 0, faça uma busca mais cuidadosa. Em vez de seguir apenas um único melhor nó, mantenha uma lista com os melhores candidatos encontrados até o momento e explore os vizinhos deles também. O tamanho dessa lista é chamado de **efSearch**.

**Passo 6:** Retorne os `k` vetores mais próximos dessa lista.

Veja como isso acontece visualmente:

```text
Consulta: Q (em algum lugar perto do nó H)

Camada 2:   A ---> J                 (salto grande em direção a Q)
                  ↓
Camada 1:         J ---> G          (salto médio)
                         ↓
Camada 0:                G ---> H   (passos pequenos e cuidadosos, H é o mais próximo)
```

Aqui podemos notar que chegamos à região correta da coleção em apenas alguns saltos nas camadas superiores. Somente na base fizemos o trabalho minucioso. E a busca cuidadosa com uma lista de candidatos, em vez de apenas um, reduz drasticamente a chance de ficar preso em um mínimo local.

## Como o HNSW adiciona um novo vetor?

Agora, vamos entender como o grafo é construído. O HNSW constrói o grafo adicionando vetores um de cada vez.

**Passo 1:** Sorteie uma camada máxima para o novo vetor, usando a ideia do cara ou coroa. A maioria dos vetores fica apenas na camada 0.

**Passo 2:** Começando pelo ponto de entrada no topo absoluto, faça busca gulosa descendo até a camada máxima do novo vetor, exatamente como em uma pesquisa, para descobrir onde ele se encaixa.

**Passo 3:** Da sua camada máxima até a camada 0, busque os nós mais próximos em cada camada. O tamanho da lista de candidatos durante essa busca é chamado de **efConstruction**.

**Passo 4:** Conecte o novo vetor a até `M` bons vizinhos em cada camada.

**Passo 5:** Se algum vizinho passar a ter conexões demais, remova suas conexões mais fracas para manter o grafo organizado.

Se o novo vetor receber uma camada mais alta do que todos os vetores inseridos anteriormente, ele se torna o novo ponto de entrada no topo.

**Nota:** Ao escolher vizinhos, o HNSW nem sempre escolhe simplesmente os mais próximos em linha reta. Ele prefere vizinhos em direções diferentes, para que o nó tenha "estradas" levando a múltiplas direções em vez de várias estradas indo para o mesmo lado. Isso mantém o grafo fácil de navegar.

Para dominar Bancos de Dados Vetoriais, Embeddings e Design de Sistemas de IA e ML, você pode participar do [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Os parâmetros importantes: M, efConstruction e efSearch

O HNSW tem três configurações principais que ajustamos conforme o nosso caso de uso:

- **M:** O número de vizinhos aos quais cada nó se conecta em cada camada. A camada 0 geralmente permite o dobro, ou seja, `2 * M`. Um `M` maior significa melhor recall, mas consome mais memória e torna a construção mais lenta. Valores comuns ficam entre 8 e 64, sendo 16 um padrão popular.
- **efConstruction:** Quantos candidatos analisamos ao adicionar um vetor. Um valor maior produz um grafo de melhor qualidade, mas torna a construção mais lenta. Ele não afeta diretamente a velocidade de busca. Valores entre 100 e 400 são comuns.
- **efSearch:** Quantos candidatos mantemos durante a busca na camada 0. Um valor maior traz melhor recall, mas deixa a busca mais lenta. Ele deve ser no mínimo igual a `k`, a quantidade de resultados que desejamos. A melhor parte é que podemos alterá-lo em tempo de consulta sem precisar reconstruir o índice.

Suponha que nossa busca entregue um recall de 0,90 e queremos 0,97. Podemos aumentar `efSearch`. Se isso não for suficiente, reconstruímos o índice com um `M` ou `efConstruction` maior.

## HNSW em código

Agora, vamos ver o código usando a `hnswlib`, uma biblioteca Python popular para HNSW.

```python
import hnswlib
import numpy as np

dim = 128
data = np.random.random((10000, dim)).astype('float32')

index = hnswlib.Index(space='l2', dim=dim)
index.init_index(max_elements=10000, ef_construction=200, M=16)
index.add_items(data, np.arange(10000))

index.set_ef(50)
labels, distances = index.knn_query(data[:1], k=5)
print(labels)
```

Aqui temos:

- `data` contém 10.000 vetores aleatórios, cada um com 128 números. Em um sistema real, esses vetores seriam embeddings.
- `hnswlib.Index(space='l2', dim=dim)` cria um índice HNSW vazio. `l2` representa a distância em linha reta ao quadrado, que gera o mesmo ranqueamento da distância euclidiana simples.
- `init_index(...)` define o número máximo de vetores, `ef_construction` e `M`.
- `add_items(...)` insere todos os vetores e constrói o grafo em camadas.
- `set_ef(50)` define `efSearch` como 50.
- `knn_query(data[:1], k=5)` encontra os 5 vizinhos mais próximos do primeiro vetor.

O resultado será um array com 5 IDs. Como pesquisamos usando um vetor que já está no índice, seu próprio ID quase sempre aparece em primeiro lugar, com distância 0.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Força bruta vs. HNSW

Veja na tabela abaixo as diferenças entre a busca por força bruta e o HNSW para facilitar a comparação:

| Critério | Força bruta | HNSW |
| --- | --- | --- |
| Como pesquisa | Verifica todos os vetores | Salta através de um grafo em camadas |
| Velocidade em grandes volumes | Muito lenta | Muito rápida |
| Resultado | Sempre exato | Aproximado, com alto recall |
| Memória extra | Nenhuma | Armazena as arestas do grafo |
| Tempo de construção | Nenhum | Precisa de tempo para construir o grafo |
| Ajustável | Não | Sim, com `M`, `efConstruction` e `efSearch` |
| Melhor para | Coleções pequenas | Coleções médias a muito grandes |

## Onde o HNSW funciona bem e onde ele falha

**Vantagens:**

- É muito rápido, e o tempo de busca cresce devagar mesmo quando a coleção fica gigantesca.
- Entrega alto recall, frequentemente acima de 0,95, com configurações equilibradas.
- Permite adicionar novos vetores a qualquer momento sem reconstruir tudo.
- Permite equilibrar velocidade e precisão em tempo de consulta apenas ajustando `efSearch`.

**Desvantagens:**

- Consome muita memória, pois armazena os vetores e todas as arestas, geralmente em RAM.
- Construir o grafo para uma coleção enorme leva tempo.
- Excluir vetores é complicado. A maioria das bibliotecas apenas os marca como excluídos, e o grafo vai ficando menos organizado com o tempo.
- Filtragem, como "apenas produtos abaixo de 500 reais", não é algo natural para ele e exige estratégias extras para funcionar bem.

Agora entendemos como o HNSW funciona, como ele pesquisa e adiciona vetores, e onde ele se destaca ou encontra limitações.

## Perguntas Frequentes

### A busca HNSW é exata?

Não. O HNSW é um método de Approximate Nearest Neighbor, portanto, de vez em quando, pode deixar escapar um dos verdadeiros vetores mais próximos. Em troca, costuma ser centenas ou milhares de vezes mais rápido do que a força bruta. Com configurações bem ajustadas, seu recall frequentemente supera 0,95, o que significa que ele encontra quase todos os verdadeiros vizinhos mais próximos.

### Por que o HNSW usa tanta memória?

O HNSW armazena os vetores e todas as arestas do grafo, geralmente em memória RAM. Cada nó se conecta a até `M` vizinhos em cada camada, e a camada 0 normalmente permite o dobro disso. Assim, um `M` maior melhora o recall, mas consome mais memória. A força bruta não exige memória extra porque não tem nenhum grafo para armazenar.

### Podemos adicionar novos vetores a um índice HNSW sem reconstruí-lo?

Sim. O HNSW constrói seu grafo adicionando vetores um de cada vez, então podemos inserir novos vetores a qualquer momento sem precisar reconstruir tudo. Já a exclusão é mais difícil: a maioria das bibliotecas apenas marca o vetor como excluído, e o grafo vai perdendo organização gradualmente.

### Como melhoramos o recall no HNSW?

A forma mais fácil é aumentar `efSearch`, parâmetro que podemos alterar em tempo de consulta sem reconstruir o índice. Um `efSearch` maior mantém mais candidatos na camada 0, elevando o recall ao custo de uma busca mais lenta. Se isso não bastar, reconstruímos o índice com um valor maior de `M` ou `efConstruction`.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/hierarchical-navigable-small-world-hnsw).
