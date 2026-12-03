---
title: "Embeddings Esparsos vs Densos: diferenças e quando combinar em buscas"
description: "Compare embeddings esparsos e densos, entenda onde cada um vence ou falha e veja como combiná-los em busca híbrida com RRF e reranker em Python."
slug: embeddings-esparsos-vs-densos
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/sparse-vs-dense-embeddings.webp
imageCaption: "Comparação visual entre embeddings esparsos de alta dimensionalidade e embeddings densos em espaço vetorial semântico"
comments: true
---

Um embedding esparso tem uma posição para cada palavra do vocabulário com quase todos os valores zerados, enquanto um embedding denso tem um número pequeno e fixo de posições diferentes de zero.

Neste artigo, vamos aprender sobre Embeddings Esparsos vs Embeddings Densos. Também veremos como eles diferem entre si e quando usar cada um.

Vamos abordar os seguintes tópicos:

- O que é um embedding?
- O que é um Embedding Esparso?
- O que é um Embedding Denso?
- A mesma frase, das duas formas
- Como cada um decide que duas coisas combinam
- Onde os embeddings esparsos vencem
- Onde os embeddings esparsos falham
- Onde os embeddings densos vencem
- Onde os embeddings densos falham
- Como cada um é armazenado e pesquisado
- Embeddings esparsos aprendidos (Learned sparse embeddings)
- Embeddings Esparsos vs Densos
- Busca híbrida
- Como combinar as duas pontuações
- Quando usar cada um
- Um exemplo completo em código

## O que é um embedding?

**Um embedding é uma lista de números que representa um trecho de texto.**

Transformamos texto em números porque um computador consegue comparar números muito rapidamente, mas não consegue comparar significados diretamente.

```text
   "a política de reembolso"  --->  [ 0.2, -0.5, 0.8, ... ]
```

Uma vez que tanto a pergunta quanto o documento são listas de números, encontrar o documento mais próximo se torna aritmética.

Embeddings esparsos e densos fazem isso de maneiras diferentes. A diferença começa pelo tamanho da lista e por quantos desses números são zero.

Temos um artigo detalhado sobre [O que são Embeddings?](/blog/o-que-sao-embeddings) que explica esse conceito em profundidade.

## O que é um Embedding Esparso?

**Um embedding esparso possui uma posição para cada palavra do vocabulário, e quase todas essas posições são zero.**

```text
   O VOCABULÁRIO

   posição 0        "a"
   posição 1        "about"
   posição 2        "account"
   ...
   posição 8.412    "refund"
   ...
   posição 24.109   "policy"
   ...
   posição 49.999   "zebra"

   50.000 posições no total
```

Agora pegamos uma frase e preenchemos as posições correspondentes.

```text
   "the refund policy"

   posição     8.412  ("refund")   ->  2.8
   posição    24.109  ("policy")   ->  2.1
   posição    41.203  ("the")      ->  0.1

   todas as outras posições        ->  0

   São 3 valores diferentes de zero em 50.000.
   99,994% do vetor é composto por zeros.
```

É por isso que ele é chamado de esparso, o que significa majoritariamente vazio.

Os números não são simples contagens. Eles são pesos, e o método clássico para produzi-los é o **[BM25](/blog/algoritmo-bm25-como-funciona)**, que segue duas intuições.

```text
   +-----------------------------------------------------+
   |  1. Uma palavra que aparece mais vezes neste        |
   |     documento importa mais.                         |
   +-----------------------------------------------------+
   |  2. Uma palavra que aparece em MENOS documentos     |
   |     no geral importa muito mais.                    |
   +-----------------------------------------------------+

   "the"     aparece em todos os documentos -> peso ~0
   "refund"  aparece em 2% dos documentos   -> peso alto
   "XJ-7741" aparece em 1 documento         -> peso enorme
```

Uma palavra rara carrega mais informação do que uma palavra comum. E cada posição tem um nome. A posição 8.412 sempre significa `"refund"`.

Isso foi tudo sobre Embeddings Esparsos. Agora é hora de aprender sobre Embeddings Densos.

## O que é um Embedding Denso?

**Um embedding denso possui um número pequeno e fixo de posições, e praticamente todas elas são diferentes de zero.**

```text
   "the refund policy"

   ->  [ 0.21, -0.53,  0.08,  0.77, -0.12,  0.44, ... ]

   768 posições. Todas preenchidas com um número real.
```

O tamanho é fixo, geralmente entre 256 e 4.096, e não tem relação alguma com o tamanho do vocabulário.

**Nenhuma posição tem um nome.**

```text
   posição 0   =  ???
   posição 1   =  ???
   posição 2   =  ???
```

Ninguém atribuiu significados a essas posições. Elas surgiram do treinamento de uma rede neural, e o significado está distribuído por todas elas em conjunto, em vez de residir em uma única posição.

```text
   COMO UM EMBEDDING DENSO É PRODUZIDO

   texto ---> rede neural treinada ---> 768 números

   A rede foi treinada com milhões de exemplos de
   "estes dois textos significam a mesma coisa" e "estes
   dois não", aprendendo a posicionar significados
   semelhantes em coordenadas próximas.
```

**Portanto, um embedding denso é uma posição em um espaço aprendido de significado**, enquanto um embedding esparso é um registro de quais palavras apareceram.

Temos um artigo detalhado sobre [como funciona um modelo de embedding](/blog/modelo-de-embedding-como-funciona) que explica passo a passo como essa rede é treinada.

## A mesma frase, das duas formas

Vamos colocá-los lado a lado.

```text
   FRASE:  "How do I get my money back?"

   ESPARSO
   +--------------------------------------------------+
   |  50.000 posições                                 |
   |  0 0 0 ... 0  1.9 ("money")  0 0 ... 0           |
   |  0 0 ... 0  2.4 ("back")  0 0 0 ... 0            |
   |  0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ...     |
   |                                                  |
   |  5 valores não nulos, 49.995 zeros               |
   |  cada valor não nulo tem um NOME                 |
   +--------------------------------------------------+

   DENSO
   +--------------------------------------------------+
   |  768 posições                                    |
   |  0.21 -0.53 0.08 0.77 -0.12 0.44 0.31 -0.66 ...  |
   |                                                  |
   |  768 valores não nulos, 0 zeros                  |
   |  nenhuma posição tem nome                        |
   +--------------------------------------------------+
```

## Como cada um decide que duas coisas combinam

É daqui que surge a diferença prática.

```text
   CORRESPONDÊNCIA ESPARSA

   consulta:  "refund policy"
   documento: "our refund policy allows 30 days"

   Eles compartilham posições diferentes de zero?

   posição  8.412 ("refund")  consulta 2.8 x doc 2.4 = 6.72
   posição 24.109 ("policy")  consulta 2.1 x doc 1.9 = 3.99
                                              total   10.71

   PONTUAÇÃO ALTA, porque compartilham termos exatos.

   Agora um documento diferente:

   documento: "how to get your money returned"

   Posições compartilhadas: nenhuma.
   Pontuação: 0.

   O método esparso não vê NENHUMA relação.
```

```text
   CORRESPONDÊNCIA DENSA

   consulta:  "refund policy"          -> um ponto no espaço
   documento: "how to get your money
               returned"               -> outro ponto

   Quão próximos estão esses dois pontos?

   Normalmente muito próximos, pois a rede aprendeu durante
   o treinamento que ambos significam a mesma coisa.

   PONTUAÇÃO ALTA, com zero palavras em comum.
```

Aqui podemos ver que o método esparso casa palavras, enquanto o método denso casa significado.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School ajuda você a chegar lá.

## Onde os embeddings esparsos vencem

**Termos exatos, especialmente os raros.**

```text
   consulta: "error ERR_4471"

   Esparso: ERR_4471 é um termo raro, então tem um peso
            enorme, e apenas documentos contendo essa string
            exata recebem pontuação alta.
            -> exatamente certo

   Denso:   ERR_4471 nunca esteve nos dados de treino. Ele é
            quebrado em fragmentos sem sentido e cai em algum
            lugar vago, perto de ERR_4472 e ERR_4481.
            -> pode retornar o código de erro errado
```

**Identificadores, códigos de produto, números de peça, nomes próprios e números de versão se comportam todos dessa forma**, e são muito comuns em consultas reais.

**Conteúdo fora de domínio.** Um método esparso não precisa de treinamento, então funciona da mesma maneira em textos médicos, jurídicos ou em uma base de código interna. **Um modelo denso geralmente funciona melhor em textos semelhantes àqueles com os quais foi treinado.**

**Interpretabilidade.** Conseguimos ver exatamente por que um documento deu match, porque cada dimensão tem um nome. Depurar uma busca esparsa é fácil. **Depurar uma busca densa é difícil, porque seus 768 números não significam nada individualmente.**

**Sem treinamento e sem custo de construção.** Os pesos vêm de contagens. Não há modelo para executar, nem placa de vídeo, nem chamada de embedding por documento.

**Documentos longos.** O método esparso lida com eles naturalmente, pois mais texto significa simplesmente mais posições diferentes de zero. **Um embedding denso precisa comprimir um documento longo nos mesmos 768 números de um documento curto, fazendo com que detalhes sejam diluídos pela média.**

## Onde os embeddings esparsos falham

**O problema da incompatibilidade de vocabulário (vocabulary mismatch), que é a falha clássica.**

```text
   consulta:  "how do I get my money back"
   documento: "refund procedure"

   Nenhuma palavra em comum. Pontuação: zero.
```

```text
   +----------------------------------------------------+
   |  A recuperação esparsa não consegue enxergar:      |
   |                                                    |
   |    sinônimos          carro / automóvel            |
   |    paráfrases         "dinheiro de volta"/"reembolso"
   |    conceitos ligados  "laptop" / "notebook"        |
   |    outros idiomas     por completo                 |
   |    erros de digitação "reemboolso" / "reembolso"   |
   +----------------------------------------------------+
```

**Consultas curtas também são fracas.** Uma consulta de duas palavras tem apenas duas posições diferentes de zero, deixando muito pouco material para correspondência.

## Onde os embeddings densos vencem

**Significado sem palavras compartilhadas.**

```text
   consulta:  "meu notebook não liga"
   documento: "solução de problemas de energia em
               computadores portáteis"

   Palavras compartilhadas: praticamente nenhuma.
   Pontuação densa: alta.
```

**Consultas curtas e vagas.** Duas palavras bastam para posicionar um ponto no espaço, e esse ponto pode estar próximo de um documento bem escrito.

**Entre idiomas diferentes.** Um modelo denso multilíngue coloca o mesmo significado no mesmo lugar independentemente do idioma, permitindo que uma pergunta em hindi encontre um documento em inglês. **O método esparso não consegue fazer isso de jeito nenhum, pois as palavras não se sobrepõem.**

**Robustez à forma de escrever.** Reformular a pergunta mal move o ponto no espaço, mantendo os resultados estáveis.

## Onde os embeddings densos falham

**Termos raros e nunca vistos**, que é exatamente onde o método esparso vence.

```text
   O modelo só consegue posicionar um termo com sentido se
   tiver visto esse termo de forma relevante durante seu
   próprio treinamento.

   Nossos nomes de produtos, codinomes internos, códigos de
   erro e números de peça nunca estiveram nesse treinamento.
```

**Correspondência exata.** A recuperação densa generaliza por design, portanto não é precisa quanto a uma string específica. `SKU-88213` e `SKU-88219` viram pontos quase idênticos.

**Conteúdo fora de domínio.** Um modelo treinado em textos gerais da web tem desempenho visivelmente pior em textos jurídicos, médicos ou científicos — e pior ainda em uma base de código interna.

**Documentos longos.** Tudo acaba condensado em um único vetor de tamanho fixo, de modo que uma frase precisa dentro de um trecho longo acaba diluída.

**Custo e manutenção.** Cada documento exige uma chamada de modelo para gerar o embedding. **E trocar o modelo de embedding significa reprocessar os embeddings de todo o corpus**, porque vetores de dois modelos diferentes não podem ser comparados.

**Opacidade.** Quando um resultado errado aparece, é difícil explicar o motivo.

## Como cada um é armazenado e pesquisado

As estruturas de armazenamento são tão diferentes quanto os próprios vetores, e isso impacta sistemas reais.

```text
   ESPARSO: UM ÍNDICE INVERTIDO

   +----------------------------------------------------+
   |  "refund"   ->  doc 4, doc 19, doc 88, doc 204     |
   |  "policy"   ->  doc 4, doc 55, doc 88              |
   |  "ERR_4471" ->  doc 991                            |
   +----------------------------------------------------+

   Para buscar: consulte cada termo da query, pegue os
   documentos que aparecem e calcule suas pontuações.

   Nunca tocamos em documentos que não compartilham termos,
   então o custo da busca depende de quão raros são os
   termos da consulta. Um termo raro torna a busca mais
   rápida.
```

```text
   DENSO: UM ÍNDICE DE VIZINHOS MAIS PRÓXIMOS APROXIMADOS

   +----------------------------------------------------+
   |  Um grafo ou conjunto de clusters sobre todos os   |
   |  vetores, construído para caminharmos em direção   |
   |  aos pontos mais próximos sem comparar com todos.  |
   +----------------------------------------------------+

   Para buscar: converta a consulta em um vetor e percorra
   a estrutura.

   Toda busca percorre a estrutura independentemente da
   consulta, logo o custo é praticamente o mesmo para
   qualquer query.
```

Temos um artigo detalhado sobre [Busca Approximate Nearest Neighbor (ANN)](/blog/busca-ann-approximate-nearest-neighbor) que explica como essa estrutura é construída e percorrida.

As consequências práticas:

```text
   +----------------------------------------------------+
   |  MEMÓRIA                                           |
   |  Esparso: proporcional aos valores não nulos, o    |
   |  que é pequeno. Comprime muito bem.                |
   |  Denso: 768 números por documento, sempre. Para    |
   |  10 milhões de documentos, são dezenas de GB.      |
   +----------------------------------------------------+
   |  ATUALIZAÇÕES                                      |
   |  Esparso: adicionar um documento atualiza poucas   |
   |  listas. Barato e imediato.                        |
   |  Denso: adicionar um vetor modifica um grafo, e    |
   |  remover é trabalhoso, exigindo compactação        |
   |  periódica.                                        |
   +----------------------------------------------------+
   |  MATURIDADE                                        |
   |  Esparso: décadas de motores de busca em produção. |
   |  Denso: mais recente e evoluindo rapidamente.      |
   +----------------------------------------------------+
```

Para aprender sobre Embeddings e Bancos de Dados Vetoriais, e como eles são armazenados e pesquisados em escala, cobrimos tudo em profundidade no nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Embeddings esparsos aprendidos (Learned sparse embeddings)

Existe uma terceira opção, que reduz o problema de incompatibilidade de vocabulário mantendo o formato esparso.

**Um embedding esparso aprendido usa uma rede neural para decidir os pesos e pode adicionar termos que não estavam no texto.**

```text
   O TEXTO

   "how do I get my money back"

   ESPARSO CLÁSSICO (BM25)

   "money" 1.9   "back" 2.4   "get" 0.7

   ESPARSO APRENDIDO

   "money"   1.9
   "back"    2.4
   "get"     0.7
   "refund"  2.1    <- ADICIONADO pelo modelo, ausente no texto
   "return"  1.6    <- ADICIONADO
   "payment" 1.1    <- ADICIONADO
   "policy"  0.8    <- ADICIONADO
```

Aqui podemos ver que o texto agora corresponde a consultas contendo `"refund"` mesmo que essa palavra nunca tenha aparecido nele, e o vetor continua sendo esparso, continua tendo dimensões nomeadas e continua armazenado em um [índice invertido](/blog/indice-invertido-como-funciona).

```text
   +----------------------------------------------------+
   |  O QUE GANHAMOS                                    |
   |  correspondência de sinônimos, como no denso       |
   |  correspondência de termos exatos, como no esparso |
   |  interpretabilidade, como no esparso               |
   |  um índice invertido normal, como no esparso       |
   +----------------------------------------------------+
   |  QUANTO CUSTA                                      |
   |  uma chamada de modelo por documento na indexação  |
   |  um índice maior, pois há mais termos não nulos    |
   |  a mesma fraqueza fora de domínio do denso, pois   |
   |  a expansão vem de um modelo treinado              |
   +----------------------------------------------------+
```

O SPLADE é um método bem conhecido dessa família.

## Embeddings Esparsos vs Densos

Vamos tabular as diferenças entre embeddings Esparsos e Densos para facilitar o entendimento:

| Propriedade | Esparso | Denso |
| --- | --- | --- |
| Comprimento do vetor | tamanho do vocabulário, 30 mil+ | fixo, de 256 a 4.096 |
| Valores diferentes de zero | apenas alguns | todos eles |
| Dimensões têm significado | sim, cada uma é uma palavra | não |
| Produzido por | contagem, ou um modelo | uma rede neural treinada |
| Faz correspondência por | termos exatos compartilhados | posição no espaço de significado |
| Sinônimos e paráfrases | não | sim |
| Termos raros e identificadores | excelente | fraco |
| Entre idiomas diferentes | não | sim |
| Texto fora de domínio | funciona sem alterações | perde desempenho |
| Consultas curtas | fraco | forte |
| Documentos longos | lida muito bem | dilui detalhes |
| Erros de digitação | falha | tolerante |
| Interpretável | totalmente | nem um pouco |
| Precisa de treinamento | não | sim |
| Custo de indexação | muito baixo | uma chamada de modelo por documento |
| Armazenamento | muito pequeno | grande e fixo |
| Atualizações e exclusões | baratas | mais complexas |
| Tipo de índice | índice invertido | grafo de vizinhos aproximados |
| Trocar de modelo | não se aplica | reprocessar todos os embeddings |

## Busca híbrida

Aqui podemos observar que **os dois métodos falham em pontos praticamente opostos.**

```text
   +----------------------------------------------------+
   |  ESPARSO FALHA EM              DENSO FALHA EM      |
   |  sinônimos                     termos raros        |
   |  paráfrases                    identificadores     |
   |  outros idiomas                fora de domínio     |
   |  consultas curtas e vagas      documentos longos   |
   |  erros de digitação            correspondência exata
   +----------------------------------------------------+
```

Portanto, podemos combiná-los. Isso é chamado de **[busca híbrida](/blog/busca-hibrida-hybrid-search-rag)**.

```text
   BUSCA HÍBRIDA

       pergunta
           |
           +-------------------------+
           |                         |
           ↓                         ↓
   +---------------+         +---------------+
   |    ESPARSO    |         |     DENSO     |
   | termos exatos |         |  significado  |
   +---------------+         +---------------+
           |                         |
         top 30                    top 30
           |                         |
           +------------+------------+
                        |
                        ↓
               +------------------+
               | MESCLAR os dois  |
               +------------------+
                        |
                        ↓
               +------------------+
               |     RERANK       |
               +------------------+
                        |
                        ↓
                      top 5
```

A busca híbrida costuma funcionar melhor do que qualquer um dos métodos isoladamente, porque usuários reais fazem ambos os tipos de pergunta.

Se você quiser se aprofundar em RAG e construir um AI Tutor do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como combinar as duas pontuações

Esse detalhe é importante, porque **as duas pontuações não são comparáveis.**

```text
   pontuação esparsa   um número sem limite superior, tipicamente de 0 a 40
   pontuação densa     uma similaridade, tipicamente de 0 a 1

   Somá-las diretamente faz a pontuação esparsa dominar por completo.
   Normalizá-las é instável, porque a faixa esparsa depende da consulta.
```

**A resposta confiável é combinar pela posição no ranking, e não pela pontuação.**

**Reciprocal Rank Fusion** (RRF) é um método comum para isso.

```text
   Para cada resultado, some:   1 / (k + rank)   de cada lista

   com k geralmente definido como 60

   EXEMPLO

   documento      rank esparso   rank denso   pontuação
   ---------      ------------   ----------   ---------
   doc A               1             8        1/61 + 1/68   = 0.0311
   doc B               3          ausente     1/63          = 0.0159
   doc C            ausente          1        1/61          = 0.0164
   doc D               5             4        1/65 + 1/64   = 0.0310
```

Aqui vemos exatamente o comportamento desejado.

**O Documento A fica em primeiro lugar no geral**, porque ambos os métodos gostaram dele. **O Documento D praticamente empata com ele**, porque ambos os métodos o avaliaram razoavelmente bem. **Os Documentos B e C ficam com pontuações menores**, porque apenas um dos métodos os encontrou.

A fusão por ranking quase não exige ajuste fino, não precisa de normalização e não exige conhecer a escala das pontuações.

**Uma combinação ponderada vale a pena testar depois**, na qual normalizamos ambas as pontuações e atribuímos pesos, pois ela permite favorecer um método conforme o perfil das nossas consultas. **Ela exige ajuste nos nossos próprios dados e pode superar a fusão por ranking quando bem calibrada.**

**Fique por dentro:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Quando usar cada um

Vamos organizar isso de forma clara em uma tabela:

| Situação | Use |
| --- | --- |
| Um sistema de busca geral em produção | Híbrida |
| Consultas contêm identificadores, códigos ou números de peça | Híbrida, com maior peso no esparso |
| Um domínio técnico ou interno com jargão próprio | Híbrida, com maior peso no esparso |
| Usuários perguntam em linguagem natural conversacional | Híbrida, com maior peso no denso |
| Atendemos vários idiomas | Híbrida, denso é essencial |
| Não podemos rodar um modelo no momento da indexação | Apenas esparso |
| Precisamos explicar por que um resultado deu match | Esparso, ou esparso aprendido |
| O corpus é atualizado constantemente | Esparso lida melhor |
| Documentos são muito longos | Esparso, ou faça chunking para o denso |
| Não temos dados rotulados para ajustar pesos | Híbrida com fusão por ranking (RRF) |
| Queremos um único índice com correspondência de sinônimos | Esparso aprendido |
| Um protótipo rápido, domínio único, linguagem natural | Apenas denso resolve bem |

**Um bom ponto de partida padrão é começar com busca híbrida usando fusão por ranking e adicionar um [reranker](/blog/reranker-em-rag-como-funciona).** Ela exige pouquíssimo ajuste e lida bem com ambos os tipos de consulta.

## Um exemplo completo em código

Vamos ver o código das três abordagens e da fusão. Podemos escrevê-lo da seguinte forma:

```python
import math
from collections import Counter, defaultdict

class BM25:
    def __init__(self, docs, k1=1.5, b=0.75):
        self.docs = [d.lower().split() for d in docs]
        self.k1, self.b = k1, b
        self.avg_len = sum(len(d) for d in self.docs) / len(self.docs)

        self.index = defaultdict(list)
        for i, doc in enumerate(self.docs):
            for term, count in Counter(doc).items():
                self.index[term].append((i, count))

        n = len(self.docs)
        self.idf = {t: math.log(1 + (n - len(p) + 0.5) / (len(p) + 0.5))
                    for t, p in self.index.items()}

    def search(self, query, top_k=30):
        scores = defaultdict(float)
        for term in query.lower().split():
            for doc_id, count in self.index.get(term, []):
                length = len(self.docs[doc_id])
                norm = 1 - self.b + self.b * length / self.avg_len
                scores[doc_id] += (self.idf[term] * count * (self.k1 + 1)
                                   / (count + self.k1 * norm))
        return sorted(scores.items(), key=lambda x: -x[1])[:top_k]

def build_dense(docs, model):
    return model.encode(docs, normalize_embeddings=True)

def dense_search(query, vectors, model, top_k=30):
    q = model.encode([query], normalize_embeddings=True)[0]
    sims = vectors @ q
    top = sims.argsort()[::-1][:top_k]
    return [(int(i), float(sims[i])) for i in top]

def reciprocal_rank_fusion(rankings, k=60):
    fused = defaultdict(float)
    for ranking in rankings:
        for rank, (doc_id, _score) in enumerate(ranking, start=1):
            fused[doc_id] += 1.0 / (k + rank)
    return sorted(fused.items(), key=lambda x: -x[1])

def hybrid_search(query, docs, bm25, vectors, model, reranker, top_k=5):
    sparse_hits = bm25.search(query, top_k=30)
    dense_hits = dense_search(query, vectors, model, top_k=30)

    fused = reciprocal_rank_fusion([sparse_hits, dense_hits])[:20]

    candidates = [docs[i] for i, _ in fused]
    scored = reranker.rank(query, candidates)
    return scored[:top_k]

QUERIES = {
    "error ERR_4471":              "sparse finds it, dense cannot",
    "how do I get my money back":  "dense finds it, sparse cannot",
    "SKU-88213 warranty":          "sparse is essential here",
    "laptop will not start":       "dense is essential here",
}
```

Aqui podemos destacar os seguintes pontos:

- Construímos um índice invertido para o método esparso, de modo que a busca só toca em documentos que compartilham algum termo com a consulta.
- Atribuímos um peso muito maior a termos raros do que a termos comuns, que é o que faz um identificador dar match com tanta precisão.
- Normalizamos os vetores densos para que a similaridade seja um simples produto escalar.
- Recuperamos um conjunto amplo de candidatos em ambos os métodos em vez de um conjunto restrito, porque a fusão precisa de material para trabalhar.
- Combinamos pelo ranking e não pela pontuação, pois uma pontuação BM25 e uma [similaridade de cosseno](/blog/similaridade-de-cosseno-embeddings) operam em escalas completamente diferentes e não podem ser somadas.
- Aplicamos um reranker na lista fundida, porque um modelo lendo a consulta e o documento juntos costuma ser mais preciso do que qualquer comparação vetorial isolada.
- Mantivemos ambos os métodos porque o tráfego real de consultas contém os dois tipos de pergunta.

Agora você já deve ter compreendido bem as diferenças entre Embeddings Esparsos e Embeddings Densos e quando utilizar cada um deles.

## Perguntas Frequentes

### O BM25 é um embedding esparso?

Sim. O BM25 é o método clássico para produzir os pesos de um embedding esparso. Ele dá mais peso a uma palavra quando ela aparece mais vezes no documento e muito mais peso quando ela aparece em menos documentos no total. Cada posição diferente de zero continua representando uma palavra específica do vocabulário.

### O que é o problema de incompatibilidade de vocabulário (vocabulary mismatch)?

O problema de incompatibilidade de vocabulário acontece quando uma consulta e um documento significam a mesma coisa, mas não compartilham nenhuma palavra, como `"how do I get my money back"` e `"refund procedure"`. Um método esparso atribui pontuação zero a esse par. Ele também não consegue enxergar sinônimos, paráfrases, erros de digitação ou outros idiomas. Embeddings densos e embeddings esparsos aprendidos reduzem esse problema.

### O SPLADE é um embedding esparso ou denso?

O SPLADE é um embedding esparso aprendido (learned sparse embedding). Ele usa uma rede neural para definir os pesos e pode adicionar termos que não estavam no texto, como `"refund"` para `"money back"`. O vetor continua sendo esparso, cada posição continua representando uma palavra e ele continua sendo armazenado em um índice invertido comum.

### Podemos comparar embeddings densos de dois modelos diferentes?

Não. Vetores gerados por dois modelos de embedding diferentes não podem ser comparados. É por isso que trocar o modelo de embedding exige reprocessar os embeddings de todo o corpus, com uma chamada de modelo para cada documento. Um método esparso como o BM25 não usa modelo neural, portanto não tem esse custo.

### Ainda precisamos de um reranker com busca híbrida?

Sim, é um ótimo padrão. Comece com busca híbrida usando fusão por ranking e adicione um reranker sobre a lista fundida. O reranker lê a consulta e o documento juntos, o que costuma ser mais preciso do que qualquer comparação vetorial isolada, melhorando os principais resultados finais.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/sparse-vs-dense-embeddings).
