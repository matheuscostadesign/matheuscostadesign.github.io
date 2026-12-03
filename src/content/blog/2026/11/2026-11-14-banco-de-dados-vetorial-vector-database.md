---
title: "Banco de Dados Vetorial (Vector Database): como funciona em sistemas de IA"
description: "Um Banco de Dados Vetorial armazena dados como listas de números para encontrar itens com significado semelhante, impulsionando a busca moderna com IA."
slug: banco-de-dados-vetorial-vector-database
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-a-vector-database-work.webp
imageCaption: "Ilustração conceitual de um banco de dados vetorial organizando embeddings e realizando busca por similaridade semântica em sistemas de IA"
comments: true
---

Um Banco de Dados Vetorial (Vector Database) é um tipo especial de banco de dados que armazena informações como listas de números e nos ajuda a encontrar itens semelhantes em significado, e não apenas itens que coincidem exatamente.

Neste artigo, vamos aprender como funciona um Banco de Dados Vetorial. Essa é uma das peças mais importantes por trás da busca moderna com IA, de [sistemas de recomendação](https://outcomeschool.com/blog/recommendation-system) e de ferramentas como o ChatGPT que respondem perguntas com base em nossos próprios documentos.

Vamos abordar os seguintes tópicos:

- O que é um Banco de Dados Vetorial?
- Uma revisão rápida sobre embeddings
- Por que bancos de dados comuns não são suficientes
- O que um Banco de Dados Vetorial realmente armazena
- Como medimos a similaridade?
- Similaridade de cosseno
- Produto escalar (Dot product)
- Distância euclidiana
- O problema do vizinho mais próximo
- Por que a força bruta é lenta demais
- Busca Aproximada de Vizinhos Mais Próximos (ANN) e indexação
- HNSW explicado de forma simples
- IVF explicado de forma simples
- PQ explicado de forma simples
- Um pequeno exemplo de código
- Aplicações reais de Bancos de Dados Vetoriais

## O que é um Banco de Dados Vetorial?

Um **Banco de Dados Vetorial** é um tipo especial de banco de dados que armazena dados como números e nos ajuda a encontrar itens semelhantes em significado, não apenas itens que apresentam correspondência exata.

Em palavras simples, um banco de dados comum é bom em encontrar correspondências exatas. Um banco de dados vetorial é bom em encontrar coisas que são próximas em significado.

Vamos decompor o termo:

**Banco de Dados Vetorial = Vetor + Banco de Dados**

Um **Banco de Dados** é apenas um lugar organizado para armazenar dados de modo que possamos encontrá-los mais tarde. Um **Vetor** é simplesmente uma lista de números, por exemplo `[0.21, 0.87, 0.13]`.

Portanto, um Banco de Dados Vetorial é um banco de dados construído para armazenar listas de números e encontrar rapidamente as listas mais semelhantes a uma lista fornecida.

Agora, a pergunta óbvia é: por que armazenaríamos dados como uma lista de números? Para responder a isso, precisamos primeiro relembrar o que são embeddings.

## Uma revisão rápida sobre embeddings

Antes de mergulhar nos bancos de dados vetoriais, precisamos conhecer os [embeddings](/blog/o-que-sao-embeddings), porque os vetores vêm dos embeddings.

Um **[embedding](/blog/o-que-sao-embeddings)** é uma lista de números que representa o significado de algo, por exemplo uma palavra, uma frase, uma imagem ou uma música.

Um modelo especial de IA lê nossos dados e os transforma nesses números. O modelo é treinado de tal forma que coisas com significado semelhante recebem números semelhantes. Como chamar modelos de embedding custa tempo e dinheiro, temos um artigo detalhado sobre [como funciona um Embedding Cache](/blog/cache-de-embeddings-como-funciona) que explica como evitar recomputá-los para o mesmo texto.

Digamos que transformemos três palavras em embeddings:

```text
"rei"    ->  [0.91, 0.12, 0.55]

"rainha" ->  [0.89, 0.15, 0.58]

"banana" ->  [0.10, 0.95, 0.03]
```

Aqui, podemos ver que `rei` e `rainha` têm números próximos entre si, porque são relacionados em significado. A palavra `banana` tem números muito diferentes, pois não tem relação com reis e rainhas.

Essa é a ideia central: **significado semelhante gera números semelhantes.** Cada embedding é um vetor, e é exatamente isso que armazenamos dentro de um banco de dados vetorial.

Se você tiver curiosidade em saber como um modelo aprende a aproximar significados semelhantes e afastar os diferentes, temos um artigo detalhado sobre [Contrastive Learning](https://outcomeschool.com/blog/contrastive-learning) que explica como isso funciona.

Agora que relembramos o que são embeddings, vamos entender por que um banco de dados comum não é suficiente.

## Por que bancos de dados comuns não são suficientes

Um banco de dados comum, como MySQL ou PostgreSQL, é excelente em correspondência exata.

Suponha que busquemos pela palavra `maçã`. Um banco de dados comum encontrará todas as linhas que contêm exatamente a palavra `maçã`. Isso funciona perfeitamente quando sabemos o valor exato que estamos procurando.

Mas existe um porém. E se o usuário pesquisar por `fruta que mantém o médico longe`? Um banco de dados comum procurará exatamente por essas palavras. Ele não entende que a resposta é `maçã`. Ele não tem noção de significado.

Digamos que tenhamos os seguintes documentos:

- "Uma maçã por dia mantém o médico longe."
- "Bananas são ricas em potássio."
- "O médico recomendou comer mais frutas."

Se pesquisarmos `conselho de fruta saudável de um médico`, um banco de dados comum terá dificuldade, porque nenhum dos documentos contém essa frase exata. Ele faz correspondência de palavras, não de significado.

Podemos visualizar essa diferença abaixo:

```text
Consulta: "conselho de fruta saudável de um médico"

        |                                 |
        v                                 v

  Banco de Dados Comum              Banco de Dados Vetorial
  (busca palavras EXATAS)           (busca SIGNIFICADO)

        |                                 |
        v                                 v

  Nenhuma linha contém              Encontra o artigo da maçã
  essas palavras exatas             e o artigo do médico

        |                                 |
        v                                 v

  Resultado: perde o significado    Resultado: mais próximo em significado
```

Aqui, podemos ver que a mesma consulta vai para ambos, mas o banco de dados comum falha porque nenhuma linha contém aquelas palavras exatas, enquanto o banco de dados vetorial tem sucesso porque analisa o significado e retorna as correspondências mais próximas.

**Observação:** Por padrão, um banco de dados comum busca palavras exatas e fica limitado nesse cenário. Alguns bancos de dados agora conseguem adicionar busca vetorial por meio de uma extensão, como o PostgreSQL com `pgvector`. Contudo, eles fazem isso usando exatamente as mesmas ideias de busca vetorial que estamos prestes a aprender. Portanto, a verdadeira questão não é banco de dados comum versus banco de dados vetorial, mas sim se o banco de dados consegue ou não pesquisar por significado.

Assim, precisamos de um sistema que compreenda significado e encontre as correspondências mais próximas mesmo quando as palavras exatas são diferentes. É aí que o banco de dados vetorial entra em cena.

## O que um Banco de Dados Vetorial realmente armazena

Um banco de dados vetorial armazena três coisas juntas para cada item:

- **O vetor** - a lista de números (o embedding) que representa o significado.
- **O dado original** - o texto real, link de imagem ou produto, para que possamos exibi-lo de volta ao usuário.
- **Os metadados** - informações extras como categoria, data, autor ou preço, usadas para filtragem.

Digamos que armazenemos um artigo sobre maçãs. Dentro do banco de dados vetorial, ele se parece com o seguinte:

```text
ID:        101

Vector:    [0.91, 0.12, 0.55, ... ]

Data:      "Uma maçã por dia mantém o médico longe."

Metadata:  { "category": "health", "year": 2024 }
```

Aqui, podemos ver que o vetor carrega o significado, o dado é o que mostramos ao usuário e os metadados nos ajudam a filtrar resultados, por exemplo exibindo apenas artigos do ano de 2024.

Existem duas formas de usar esses metadados durante a busca. Podemos filtrar primeiro e depois executar a busca por similaridade apenas nos itens que passaram pelo filtro, o que é chamado de **pré-filtragem (pre-filtering).** Ou podemos executar a busca por similaridade primeiro e depois descartar os resultados que não atendem ao filtro, o que é chamado de **pós-filtragem (post-filtering).** A pré-filtragem costuma ser a melhor escolha, porque não desperdiça a busca em itens que acabarão sendo descartados de qualquer forma.

É assim que um banco de dados vetorial mantém tanto o significado quanto o conteúdo original lado a lado.

Para aprender sobre Embeddings, Bancos de Dados Vetoriais e como eles impulsionam a busca por significado em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como medimos a similaridade?

Agora temos vários vetores armazenados. Quando um usuário faz uma pesquisa, convertemos a busca dele em um vetor também. Em seguida, precisamos encontrar os vetores armazenados que são mais semelhantes a ele.

Mas como medimos o quão semelhantes dois vetores são? Usamos uma métrica de similaridade. Uma **métrica de similaridade** é apenas uma fórmula que recebe dois vetores e devolve um número que indica o quão próximos eles estão.

Existem três métricas comuns: [similaridade de cosseno](/blog/similaridade-de-cosseno-embeddings), produto escalar e distância euclidiana. Não se preocupe, vamos aprender cada uma delas em detalhes, com fórmula, exemplo e diagrama.

### Similaridade de cosseno

A **similaridade de cosseno (cosine similarity)** mede o ângulo entre dois vetores. Ela não se importa com o comprimento dos vetores, apenas com a direção para a qual eles apontam.

Em palavras simples, se dois vetores apontam na mesma direção, eles são semelhantes, mesmo que um seja mais longo que o outro.

O resultado está sempre entre -1 e 1:

- Um valor próximo de **1** significa que os vetores apontam quase na mesma direção, portanto são muito semelhantes.
- Um valor próximo de **0** significa que os vetores formam um ângulo reto, portanto não têm relação.
- Um valor próximo de **-1** significa que os vetores apontam em direções opostas, portanto são muito diferentes.

Podemos visualizar isso abaixo:

```text
ângulo pequeno  ->  cosseno próximo de 1  (muito semelhante)

       B
      /
     /
    /
   +---------- A

ângulo reto     ->  cosseno próximo de 0  (sem relação)

   B
   |
   |
   |
   +---------- A
```

Aqui, podemos ver que um ângulo pequeno significa que as setas apontam quase para o mesmo lado, o que gera um valor próximo de 1. Um ângulo reto significa que eles não têm relação, gerando um valor próximo de 0.

A fórmula é a seguinte:

```text
similaridade de cosseno = (A · B) / (|A| × |B|)
```

Aqui, `A · B` é o **produto escalar (dot product)**, que obtemos multiplicando os números correspondentes dos dois vetores e somando tudo. `|A|` e `|B|` são os comprimentos, ou magnitudes, dos dois vetores. Veremos o produto escalar mais de perto na próxima seção, mas essa única linha já é tudo o que precisamos por enquanto.

Vamos ver isso na prática com um exemplo. Suponha que tenhamos dois vetores:

```text
A = [2, 3]
B = [4, 6]
```

Perceba que B é apenas A com cada número dobrado, então ambos apontam exatamente na mesma direção.

**Passo 1:** Multiplique os números correspondentes e some os resultados. Isso nos dá o produto escalar.

```text
A · B = (2 × 4) + (3 × 6) = 8 + 18 = 26
```

**Passo 2:** Encontre o comprimento de A. O comprimento é obtido elevando cada número ao quadrado, somando-os e tirando a raiz quadrada.

```text
|A| = √(2² + 3²) = √(4 + 9) = √13 ≈ 3.61
```

**Passo 3:** Encontre o comprimento de B da mesma maneira.

```text
|B| = √(4² + 6²) = √(16 + 36) = √52 ≈ 7.21
```

**Passo 4:** Divida o produto escalar pela multiplicação dos dois comprimentos.

```text
similaridade de cosseno = 26 / (3.61 × 7.21) ≈ 26 / 26.0 ≈ 1.0
```

O resultado é 1.0, o que significa que os dois vetores são o mais semelhantes possível. Isso confirma o que esperávamos, já que eles apontam na mesma direção.

**Observação:** O intervalo completo da similaridade de cosseno vai de -1 a 1. Porém, muitos [modelos de embedding](/blog/modelo-de-embedding-como-funciona) modernos nos fornecem vetores normalizados e, com eles, o valor costuma ficar entre 0 e 1 na prática. Assim, na busca real de texto, raramente vemos valores negativos.

É por isso que a similaridade de cosseno é a escolha mais popular para texto e [busca semântica](/blog/busca-semantica-como-funciona). Duas frases com o mesmo significado apontam na mesma direção, mesmo que uma seja muito mais longa que a outra.

### Produto escalar (Dot product)

O **produto escalar (dot product)** é o mais simples dos três. Multiplicamos os números correspondentes dos dois vetores e somamos todos os resultados em um único número.

A fórmula é a seguinte:

```text
A · B = (a₁ × b₁) + (a₂ × b₂) + (a₃ × b₃) + ...
```

Em palavras simples, alinhamos as duas listas de números, multiplicamos posição por posição e somamos tudo.

Vamos ver com um exemplo. Suponha que tenhamos:

```text
A = [1, 2, 3]
B = [4, 5, 6]
```

Então o produto escalar fica assim:

```text
A · B = (1 × 4) + (2 × 5) + (3 × 6)
      =    4    +   10    +   18
      =            32
```

Podemos visualizar a mesma ideia abaixo:

```text
A:    1      2      3
      ×      ×      ×        (multiplica cada par correspondente)
B:    4      5      6
      =      =      =
      4   +  10  +  18   =   32     (depois soma os resultados)
```

Aqui, podemos ver que cada número em A é multiplicado pelo número logo abaixo dele em B e, em seguida, todos são somados para gerar um único número: 32.

Um produto escalar maior significa maior similaridade. Vamos verificar isso com mais um vetor:

```text
C = [0, 0, 1]

A · C = (1 × 0) + (2 × 0) + (3 × 1) = 0 + 0 + 3 = 3
```

Aqui, vemos que A e B resultam em 32, enquanto A e C resultam em apenas 3. Portanto, A é muito mais semelhante a B do que a C.

Mas há um detalhe. O produto escalar é afetado pelo tamanho dos vetores, e não apenas por sua direção. Um vetor mais longo pode produzir um produto escalar maior mesmo quando a direção não é uma ótima correspondência. É por isso que o produto escalar funciona melhor quando todos os vetores são **normalizados**, ou seja, escalados para o mesmo comprimento. Quando os vetores têm o mesmo comprimento, o produto escalar e a similaridade de cosseno concordam entre si.

Por isso, o produto escalar é uma escolha rápida e popular quando nossos vetores já estão normalizados.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para funções como:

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

### Distância euclidiana

A **distância euclidiana (Euclidean distance)** mede a distância em linha reta entre dois pontos. É a mesma distância que mediríamos com uma régua entre dois pontos desenhados no papel.

Para essa métrica, tratamos cada vetor como um ponto no espaço. Quanto mais próximos os dois pontos estiverem, mais semelhantes eles são. Assim, ao contrário das duas métricas anteriores, aqui um valor **menor** significa **mais** semelhante.

A fórmula é a seguinte:

```text
distância = √( (a₁ - b₁)² + (a₂ - b₂)² + ... )
```

Em palavras simples, subtraímos os números correspondentes, elevamos cada resultado ao quadrado, somamos tudo e tiramos a raiz quadrada.

Vamos ver isso com um exemplo. Suponha que tenhamos dois pontos:

```text
A = [1, 2]
B = [4, 6]
```

**Passo 1:** Subtraia os números correspondentes.

```text
(1 - 4) = -3      e      (2 - 6) = -4
```

**Passo 2:** Eleve cada resultado ao quadrado.

```text
(-3)² = 9      e      (-4)² = 16
```

**Passo 3:** Some os valores e tire a raiz quadrada.

```text
distância = √(9 + 16) = √25 = 5
```

Portanto, a distância entre A e B é 5.

Podemos visualizar isso em uma grade simples abaixo:

```text
 y
 6 |                  B (4, 6)
 5 |                / :
 4 |              /   :  diferença vertical = 4
 3 |            /     :
 2 | A (1, 2) ........:
 1 |          diferença horizontal = 3
 0 +----------------------- x
   0   1   2   3   4   5
```

Aqui, podemos ver que a diferença horizontal é 3 e a diferença vertical é 4, e a distância euclidiana é justamente o comprimento da linha reta que liga os dois pontos, resultando em 5.

Vamos conferir com mais um ponto:

```text
C = [1, 3]

distância a partir de A = √( (1 - 1)² + (2 - 3)² ) = √(0 + 1) = 1
```

Aqui, podemos ver que C está a uma distância de 1 de A, enquanto B está a uma distância de 5. Portanto, C está muito mais próximo de A, o que significa que C é mais semelhante a A do que B.

É por isso que a distância euclidiana é uma escolha natural para imagens e dados espaciais, nos quais a posição real e a separação entre os pontos carregam significado.

Agora que aprendemos todas as três métricas, vamos resumir as diferenças entre elas em uma tabela para facilitar a decisão de qual usar conforme o seu caso de uso.

| Métrica | O que mede | Semelhante significa | Uso comum |
| --- | --- | --- | --- |
| Similaridade de cosseno | Ângulo entre vetores | Valor próximo de 1 | Texto e busca semântica |
| Produto escalar (Dot product) | Direção e tamanho combinados | Valor maior | Quando os vetores estão normalizados |
| Distância euclidiana | Distância em linha reta | Distância menor | Imagens e dados espaciais |

Aqui, podemos notar que a similaridade de cosseno e o produto escalar geram um número maior para itens semelhantes, enquanto a distância euclidiana gera um número menor para itens semelhantes. Basta escolher a métrica que melhor se adapta aos nossos dados.

É assim que medimos a similaridade. Agora, vamos entender o problema real de encontrar os vetores mais próximos.

## O problema do vizinho mais próximo

Quando um usuário faz uma busca, convertemos sua consulta em um vetor. Em seguida, queremos encontrar os vetores armazenados que estão mais próximos dele.

Isso é chamado de **problema do vizinho mais próximo (nearest neighbour problem).** Em palavras simples: dado um vetor, encontrar os vetores mais próximos entre milhões de vetores armazenados.

Digamos que o usuário pesquise por `fruta saudável`. Transformamos essa frase em um vetor. Depois, comparamos esse vetor com cada vetor armazenado e selecionamos os poucos resultados mais semelhantes.

Os primeiros resultados serão o artigo sobre maçã e o artigo sobre banana, porque ambos falam sobre frutas saudáveis, mesmo que o usuário nunca tenha digitado exatamente essas palavras. Essa é a mágica da busca por significado.

Vamos ver a jornada completa de uma busca do início ao fim abaixo:

```text
Consulta do usuário (texto)
"fruta saudável"

      |
      v

Modelo de Embedding
(transforma texto em números)

      |
      v

Vetor de Consulta
[0.90, 0.13, 0.56, ...]

      |
      v

Banco de Dados Vetorial
(busca por similaridade)

      |
      v

Melhores resultados encontrados
(artigo da maçã, artigo da banana)
```

Aqui, podemos ver que o usuário digita texto comum, o modelo de embedding o transforma em um vetor de consulta, o banco de dados vetorial compara esse vetor com os vetores armazenados e, por fim, retorna os principais resultados mais próximos em significado.

Portanto, o objetivo é simples: encontrar os vizinhos mais próximos do vetor de consulta. Agora, a próxima grande pergunta é como fazer isso rapidamente.

## Por que a força bruta é lenta demais

A forma mais simples de encontrar os vizinhos mais próximos é por força bruta (brute force).

Na força bruta, comparamos o vetor de consulta com absolutamente todos os vetores armazenados, um por um, e guardamos os mais próximos.

Digamos que tenhamos 10 vetores. Comparar com todos os 10 é fácil e rápido. Porém, aplicações reais não têm 10 vetores. Elas têm milhões ou até bilhões.

Suponha que tenhamos 100 milhões de vetores e que cada vetor tenha 1.000 números. Para uma única busca, faríamos 100 milhões de comparações, e cada comparação processaria 1.000 números. Isso equivale a 100 bilhões de cálculos para uma única pesquisa.

E os usuários esperam resultados em poucos milissegundos. A força bruta simplesmente não consegue acompanhar essa escala.

O problema dessa abordagem é que ela é lenta demais para grandes volumes de dados. Vamos ver como a próxima abordagem resolve essa questão.

## Busca Aproximada de Vizinhos Mais Próximos (ANN) e indexação

É aqui que entra a ideia de [**Busca Aproximada de Vizinhos Mais Próximos (Approximate Nearest Neighbour)**](/blog/busca-ann-approximate-nearest-neighbor), frequentemente abreviada como **ANN**, para resolver o problema.

A grande sacada é a seguinte: nem sempre precisamos da correspondência perfeitamente mais próxima. Precisamos de uma correspondência muito próxima, retornada muito rapidamente.

Em palavras simples, o ANN troca uma pequena fração de precisão por um ganho enorme de velocidade. Em vez de verificar todos os vetores, ele pula a maior parte deles de forma inteligente e verifica apenas aqueles com maior probabilidade de estarem próximos.

Vamos comparar as duas abordagens abaixo:

```text
Força bruta (exata):
consulta  ->  compara com TODOS os 100.000.000 vetores  ->  resultado perfeito, mas muito lento

ANN (aproximada):
consulta  ->  salta para a região promissora  ->  verifica apenas alguns milhares  ->  muito próximo, super rápido
```

Aqui, podemos ver que a força bruta verifica tudo para ser perfeitamente exata, enquanto o ANN salta para perto da resposta e verifica apenas uma pequena fração dos dados.

Agora, a pergunta é: quão próximo é bom o suficiente? Medimos isso com o **[recall](/blog/precisao-vs-recall-machine-learning).** O recall nos diz quantos dos vetores verdadeiramente mais próximos nossa busca conseguiu encontrar.

Digamos que os 10 vetores realmente mais próximos sejam a resposta perfeita. Se o ANN retornar 9 desses 10, o recall é de 90 por cento. Na maioria das aplicações reais, retornar 9 de 10 em poucos milissegundos é muito melhor do que retornar todos os 10 levando vários segundos.

Para tornar esse salto possível, o banco de dados vetorial constrói um **índice (index).** Um índice é uma estrutura inteligente que organiza os vetores antecipadamente para que, durante uma busca, possamos ir direto à área promissora em vez de varrer tudo.

Vamos entender isso com um exemplo simples. Suponha que queiramos encontrar um amigo que mora em uma cidade. A força bruta seria bater em todas as portas do país inteiro. Um índice é como ir primeiro à cidade certa, depois à rua certa e só então verificar algumas casas. Chegamos à resposta muito mais rápido.

Três das técnicas mais populares aqui são [HNSW](/blog/algoritmo-hnsw-busca-vetorial), IVF e Product Quantization, frequentemente abreviada como PQ. HNSW e IVF nos ajudam a decidir quais vetores verificar, enquanto o PQ nos ajuda a encolher cada vetor para economizar memória. Vamos entender cada uma delas separadamente.

### HNSW explicado de forma simples

**HNSW** significa **Hierarchical Navigable Small World** (Mundo Pequeno Navegável Hierárquico). O nome parece complexo, mas a ideia é simples. Vamos decompô-lo:

- **Hierarchical (Hierárquico)** significa que é construído em camadas empilhadas umas sobre as outras.
- **Navigable Small World (Mundo Pequeno Navegável)** significa que os pontos estão conectados entre si como amigos em uma rede social, onde conseguimos alcançar qualquer pessoa em apenas alguns saltos.

Assim, podemos pensar no HNSW como um mapa de conexões em camadas, no qual vetores semelhantes são ligados entre si como amigos em uma rede.

Vamos entendê-lo camada por camada.

**A camada superior** tem pouquíssimos pontos, bem distantes uns dos outros. É como um mapa que mostra apenas grandes cidades. Podemos percorrer grandes distâncias rapidamente.

**As camadas intermediárias** têm mais pontos, mais próximos entre si. É como um mapa que mostra as cidades menores dentro de uma região.

**A camada inferior** tem todos os pontos, muito próximos uns dos outros. É como um mapa em nível de rua mostrando cada casa.

Quando pesquisamos, começamos na camada superior e damos grandes saltos em direção à área próxima da nossa consulta. Em seguida, descemos para a camada abaixo e damos passos menores e mais cuidadosos. Continuamos descendo até chegar à camada inferior, onde encontramos os vizinhos mais próximos finais.

Veja uma representação simples dessa busca. Suponha que estejamos procurando o ponto mais próximo da nossa consulta e a resposta seja `E`:

```text
Camada 2 (topo):     A --------------- F        poucos pontos, grandes saltos
                                       |
                                       v
Camada 1 (meio):     A --- C --- D --- F        mais pontos, passos médios
                             |
                             v
Camada 0 (base):     A-B-C-D-E-F-G-H            todos os pontos, passos finos -> chega em E
```

Aqui, podemos ver que começamos com grandes saltos no topo, depois damos passos médios no meio e, por fim, damos passos finos na base até chegar ao ponto mais próximo `E`. Nunca precisamos verificar todos os pontos.

Vamos revisar o processo em palavras simples:

- **Passo 1:** Entre na camada superior, onde existem apenas alguns pontos. Mova-se para o ponto mais próximo da sua consulta. Isso cobre uma grande distância em um único salto.
- **Passo 2:** Desça para a camada intermediária. A partir do ponto alcançado, mova-se para um vizinho ainda mais próximo.
- **Passo 3:** Desça para a camada inferior. Dê passos pequenos e cuidadosos entre os pontos bem agrupados até chegar ao mais próximo.

É assim que o HNSW nos entrega buscas muito rápidas e muito precisas. Ele é o índice mais utilizado nos bancos de dados vetoriais modernos.

### IVF explicado de forma simples

**IVF** significa **Inverted File Index** (Índice de Arquivo Invertido). Essa é outra forma inteligente de acelerar a busca.

A ideia é agrupar vetores semelhantes em clusters antes de qualquer busca acontecer. Esse agrupamento é feito uma única vez, antecipadamente.

Digamos que agrupemos todos os nossos vetores em alguns clusters. Cada cluster possui um **ponto central (centroide)**, que representa a média daquele grupo. Podemos visualizar os clusters abaixo:

```text
   Cluster 1          Cluster 2          Cluster 3
  +----------+       +----------+       +----------+
  |  x    x  |       |  x   x   |       |  x  x  x |
  |    C1    |       |    C2    |       |    C3    |
  |  x    x  |       |   x   x  |       |   x   x  |
  +----------+       +----------+       +----------+

  C1, C2, C3 são os pontos centrais (a média de cada grupo)
  cada x representa um vetor armazenado dentro do cluster
```

Aqui, podemos ver que os vetores são divididos em grupos, e cada grupo tem um ponto central posicionado no meio dele.

Agora, quando um usuário faz uma busca, fazemos o seguinte.

Primeiro, comparamos o vetor de consulta apenas com os centros dos clusters, e não com milhões de vetores. Depois, escolhemos os poucos clusters cujos centros estão mais próximos da consulta. Em seguida, pesquisamos apenas dentro desses poucos clusters e ignoramos o restante.

Veja a jornada da busca abaixo:

```text
Consulta
  |
  v
Compara apenas com os centros dos clusters    (barato, poucas comparações)
  |
  v
Escolhe os clusters mais próximos             (por exemplo, os 3 mais próximos)
  |
  v
Pesquisa apenas dentro desses clusters        (ignora todos os outros clusters)
```

Aqui, podemos ver que o IVF primeiro restringe a busca a poucos clusters e depois pesquisa somente dentro deles.

Vamos colocar números reais para enxergar a economia. Suponha que tenhamos 100 milhões de vetores divididos em 100 clusters, de modo que cada cluster armazene 1 milhão de vetores. Se pesquisarmos apenas nos 3 clusters mais próximos, verificamos 3 milhões de vetores em vez de 100 milhões. Isso representa uma economia gigantesca, tornando a busca muito mais rápida do que a força bruta.

**Observação:** Existe um pequeno trade-off. Se o vetor verdadeiramente mais próximo estiver em um cluster que ignoramos, nós o perderemos. Para reduzir esse risco, podemos pesquisar em alguns clusters extras, o que aumenta a precisão, mas consome um pouco mais de tempo. Ajustamos esse parâmetro conforme o nosso caso de uso.

### PQ explicado de forma simples

**PQ** significa **Product Quantization** (Quantização por Produto). Como acabamos de ver, HNSW e IVF nos ajudam a escolher quais vetores verificar. O PQ é diferente. Ele não seleciona vetores; ele reduz o tamanho de cada vetor para que ocupe muito menos memória.

Vamos entender primeiro o problema da memória. Suponha que cada vetor tenha 128 números e que cada número ocupe 4 bytes. Isso dá 512 bytes para um único vetor. Para 1 bilhão de vetores, são cerca de 512 gigabytes apenas para armazenar os vetores. Manter isso em memória RAM é muito caro.

Então surge a pergunta: podemos armazenar cada vetor em um formato menor, sem perder muito do seu significado? É exatamente isso que o PQ faz. A ideia do PQ é comprimir cada vetor em um código minúsculo. Vamos entender passo a passo.

**Passo 1:** Divida cada vetor em pedaços menores. Por exemplo, cortamos um vetor de 128 números em 8 pedaços, onde cada pedaço tem 16 números.

**Passo 2:** Para cada pedaço, preparamos antecipadamente um pequeno conjunto de pedaços de amostra comuns, chamado de **codebook.** Podemos pensar nele como uma caixa contendo, por exemplo, 256 pedaços de amostra prontos.

**Passo 3:** Para cada pedaço do nosso vetor, encontramos a amostra mais próxima no codebook e armazenamos apenas o número dessa amostra, de 0 a 255, em vez dos 16 números completos.

Assim, em vez de armazenar 128 números reais, armazenamos apenas 8 pequenos códigos. Cada código ocupa apenas 1 byte, fazendo com que o vetor inteiro passe a ter 8 bytes em vez de 512 bytes. Isso significa uma economia de 64 vezes em memória.

Podemos visualizar isso abaixo:

```text
Vetor original (128 números, 512 bytes)

[ pedaço 1 ][ pedaço 2 ][ pedaço 3 ] ... [ pedaço 8 ]
      |           |           |                |
      v           v           v                v
  código 37   código 12   código 200  ...   código 5    (cada código ocupa 1 byte)

Vetor comprimido (8 códigos, 8 bytes)
```

Aqui, podemos ver que cada pedaço é substituído pela amostra pronta mais próxima do seu codebook, e armazenamos apenas o índice dessa amostra. O vetor completo encolhe de 512 bytes para apenas 8 bytes.

Durante uma busca, fazemos comparações usando esses pequenos códigos, o que consome muito menos memória e executa mais rápido.

**Observação:** O PQ troca um pouco de precisão por uma economia massiva de memória, porque o vetor comprimido é apenas uma aproximação do original. Na prática, o PQ é frequentemente combinado com o IVF, no qual o IVF primeiro filtra para poucos clusters e o PQ mantém cada vetor pequeno. Essa combinação, chamada **IVF-PQ**, é o que torna economicamente viável pesquisar em bilhões de vetores.

Também existem formas mais simples de compressão chamadas **quantização escalar (scalar quantization)** e **quantização binária (binary quantization).** Elas reduzem cada número para um tamanho menor e são mais fáceis de usar do que o PQ. Isso as torna muito populares em produção quando queremos economizar memória com menos esforço.

Isso cobriu toda a parte de indexação e compressão. Agora, vamos ver um pequeno exemplo de código para tornar tudo concreto.

Se você quiser se aprofundar em Bancos de Dados Vetoriais e aprender como projetar um sistema de RAG (Conversar com Seus Documentos), confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um pequeno exemplo de código

Veja o código abaixo. Vamos usar o FAISS, uma biblioteca open-source popular criada pela Meta para busca vetorial. No exemplo, criamos um índice de 4 dimensões com três vetores armazenados — representando o artigo sobre maçã (índice 0), o artigo sobre banana (índice 1) e o artigo sobre médico e frutas (índice 2) — e buscamos os 2 vizinhos mais próximos de um vetor de consulta.

```python
import faiss
import numpy as np

dimension = 4

index = faiss.IndexFlatL2(dimension)

vectors = np.array([
    [0.91, 0.12, 0.55, 0.10],
    [0.10, 0.95, 0.03, 0.40],
    [0.88, 0.15, 0.58, 0.12],
], dtype="float32")

index.add(vectors)

query = np.array([[0.90, 0.13, 0.56, 0.11]], dtype="float32")

distances, ids = index.search(query, 2)

print(ids)
print(distances)
```

Aqui, realizamos os seguintes passos:

- Criamos um índice com `IndexFlatL2`, que utiliza distância euclidiana.
- Adicionamos três vetores armazenados ao índice.
- Criamos um vetor de consulta para a busca do usuário.
- Solicitamos os 2 vizinhos mais próximos usando `index.search`.

Esse código imprimirá o seguinte resultado:

```text
[[0 2]]

[[0.0004 0.0013]]
```

Aqui, podemos ver que as correspondências mais próximas são o item `0` (o artigo sobre maçã) e o item `2` (o artigo sobre médico e frutas), porque seus vetores estão mais próximos da consulta. Os valores baixos de distância confirmam que eles são muito próximos em significado.

Um detalhe importante a notar aqui é que o `IndexFlatL2` retorna a distância euclidiana **ao quadrado**. Ele pula a etapa final da raiz quadrada para ganhar velocidade. Portanto, os valores `0.0004` e `0.0013` são as distâncias ao quadrado, e não as distâncias simples da nossa fórmula anterior. A ordem dos resultados permanece exatamente a mesma de qualquer forma, logo o item mais próximo continua sendo corretamente o mais próximo.

**Observação:** O `IndexFlatL2` usa força bruta e funciona bem para conjuntos pequenos de dados. Para milhões de vetores, usaríamos um índice ANN como HNSW ou IVF, que o FAISS também suporta. O código de busca permanece quase idêntico, mas executa muito mais rápido.

É assim que, em apenas algumas linhas, armazenamos vetores e encontramos os mais semelhantes.

**Mantenha-se atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Aplicações reais de Bancos de Dados Vetoriais

Agora, vamos discutir onde os bancos de dados vetoriais são realmente utilizados. Eles alimentam muitos produtos que usamos todos os dias.

**Busca semântica:** É a busca por significado. Quando digitamos `voos baratos para a praia`, o sistema compreende a intenção e retorna resultados relevantes mesmo que essas palavras exatas não apareçam no texto.

**RAG para LLMs:** **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)** significa **Retrieval Augmented Generation** (Geração Aumentada por Recuperação). É assim que ferramentas como o ChatGPT respondem perguntas a partir dos nossos próprios documentos. Primeiro, nossos documentos são divididos em [chunks](/blog/estrategias-de-chunking-para-rag) menores, convertidos em vetores e armazenados em um banco de dados vetorial. Depois, quando fazemos uma pergunta, o banco encontra os trechos mais relevantes. Em seguida, esses trechos são enviados ao LLM, que escreve uma resposta baseada neles. Desse modo, a IA responde usando nossos dados privados em vez de adivinhar. Temos um artigo detalhado sobre [Agentic RAG](/blog/agentic-rag-como-funciona) que explica como sistemas modernos de RAG recuperam e raciocinam sobre múltiplas fontes.

**Sistemas de recomendação:** Quando um site de compras exibe `produtos que você pode gostar`, ele converte produtos e nossas preferências em vetores e encontra produtos com vetores semelhantes. É assim que recebemos sugestões que realmente combinam com nosso interesse.

**Busca por imagem:** Quando pesquisamos enviando uma foto, [a imagem é transformada em um vetor](/blog/image-embeddings-como-funcionam). O banco de dados vetorial então encontra imagens com vetores semelhantes, retornando fotos visualmente parecidas.

**Detecção de duplicatas e fraudes:** Transações semelhantes ou documentos semelhantes acabam gerando vetores semelhantes. O banco de dados vetorial encontra rapidamente essas correspondências próximas, ajudando a identificar duplicatas e atividades suspeitas.

**Cache semântico (Semantic caching):** Uma aplicação de IA pode armazenar respostas anteriores e reutilizar uma delas sempre que uma nova pergunta tiver o mesmo significado. Ela encontra a pergunta salva mais próxima por similaridade vetorial e evita chamar o modelo novamente, que é exatamente [como funciona o Semantic Caching](/blog/cache-semantico-semantic-caching).

Como próximo passo, existem mais algumas ideias que vale a pena explorar depois de dominar os fundamentos aqui apresentados. A **[busca híbrida (Hybrid search)](/blog/busca-hibrida-hybrid-search-rag)** combina busca vetorial com busca tradicional por palavras-chave, oferecendo tanto significado quanto correspondência exata de termos em um único sistema. Além de HNSW e IVF, você também encontrará outros índices como **DiskANN** e **ScaNN**, projetados para pesquisar grandes volumes de dados com alta eficiência. Essas são ótimas direções para explorar ao se aprofundar no tema. Do lado da consulta, o **HyDE** melhora aquilo com o qual fazemos a busca — em vez da pergunta bruta, ele pesquisa usando uma resposta hipotética que se parece mais com os documentos desejados, e temos um artigo detalhado sobre [como funciona o HyDE](/blog/hyde-em-rag-como-funciona) cobrindo esse processo de ponta a ponta. Depois de obtermos uma lista curta de candidatos, um **Reranker** pode reordená-los por relevância real antes que cheguem ao LLM — temos um artigo detalhado sobre [como funciona um Reranker](/blog/reranker-em-rag-como-funciona) explicando isso passo a passo.

Também vale saber quando não precisamos de um banco de dados vetorial. Temos um artigo detalhado sobre [Vectorless RAG](/blog/vectorless-rag-sem-banco-vetorial) que mostra como a recuperação pode funcionar lendo a estrutura de um documento em vez de comparar vetores.

É assim que um banco de dados vetorial armazena significado como números e encontra os itens mais semelhantes em grande escala, tornando possíveis a busca moderna com IA, os sistemas de recomendação e os assistentes inteligentes.

## Perguntas Frequentes

### Podemos usar o PostgreSQL em vez de um banco de dados vetorial dedicado?

Sim, com uma extensão. Por padrão, um banco de dados comum busca palavras exatas e não atende bem à busca por significado. Porém, o PostgreSQL pode adicionar busca vetorial por meio do `pgvector`, que usa exatamente as mesmas ideias de busca vetorial. Portanto, a verdadeira questão não é banco de dados comum versus banco de dados vetorial, mas se o banco consegue pesquisar por significado.

### Pré-filtragem ou pós-filtragem é melhor em um banco de dados vetorial?

A pré-filtragem costuma ser a melhor escolha. Na pré-filtragem, filtramos pelos metadados primeiro e executamos a busca por similaridade apenas nos itens que passaram pelo filtro. Na pós-filtragem, fazemos a busca primeiro e depois descartamos os resultados que não atendem ao filtro. A pré-filtragem evita desperdiçar a busca em itens que seriam descartados de qualquer forma.

### Um banco de dados vetorial sempre retorna as correspondências exatamente mais próximas?

Não, não quando utiliza busca por Vizinhos Mais Próximos Aproximados (ANN). O ANN troca uma pequena fração de precisão por um ganho enorme de velocidade, e medimos o quão próximo ele chega usando o recall. Por exemplo, retornar 9 dos 10 verdadeiros mais próximos em poucos milissegundos é muito melhor para a maioria das aplicações do que retornar todos os 10 levando vários segundos.

### Qual métrica de similaridade devemos usar para busca de texto?

A similaridade de cosseno é a escolha mais popular para texto e busca semântica. Ela mede o ângulo entre dois vetores e ignora seu comprimento, de modo que duas frases com o mesmo significado recebem alta pontuação mesmo que uma seja muito mais longa. O produto escalar também funciona muito bem quando os vetores estão normalizados, enquanto a distância euclidiana é mais indicada para imagens e dados espaciais.

### Sempre precisamos de um banco de dados vetorial para RAG?

Não. O Vectorless RAG é uma abordagem na qual a recuperação funciona lendo a estrutura de um documento em vez de comparar vetores. Em uma configuração típica de RAG, no entanto, nossos documentos são divididos em chunks, convertidos em vetores e armazenados em um banco de dados vetorial, que então encontra os trechos mais relevantes para o LLM.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-a-vector-database-work).
