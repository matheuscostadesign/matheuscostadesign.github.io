---
title: "LLM (Large Language Model): o que é e como funciona por dentro"
description: "Um LLM funciona prevendo a próxima palavra: transforma texto em tokens e embeddings, processa via Transformer com attention e repete palavra por palavra."
slug: como-funciona-llm-large-language-model
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/large-language-model-llm.webp
imageCaption: "Diagrama conceitual do funcionamento interno de um Large Language Model (LLM), dos tokens à previsão da próxima palavra"
comments: true
---

Um LLM funciona prevendo a próxima palavra. Ele transforma texto em tokens e embeddings, passa esses dados por um Transformer usando o mecanismo de attention e repete o processo palavra por palavra.

Neste artigo, vamos aprender como um LLM funciona. Também veremos como o texto é transformado em tokens e embeddings, como o Transformer e o mecanismo de attention operam, como um LLM gera uma resposta palavra por palavra, como ele é treinado, o que são janela de contexto (context window) e alucinação (hallucination), além de onde essa tecnologia é utilizada no mundo real.

Vamos abordar os seguintes tópicos:

- O que é um LLM?
- O que ele realmente faz? (Prevendo a próxima palavra)
- Como um computador transforma palavras em números (Tokens)
- Como um token se transforma em significado (Embeddings)
- O Transformer
- Attention (Mecanismo de Atenção)
- Como um LLM gera uma resposta completa, palavra por palavra
- Como um LLM é treinado
- Pré-treinamento (Pretraining) e Fine-tuning
- A Janela de Contexto (Context Window)
- Por que um LLM às vezes inventa coisas (Alucinação)
- Aplicações no Mundo Real

## O que é um LLM?

Um **LLM** é um modelo que leu uma quantidade gigantesca de texto e aprendeu a compreender e produzir linguagem humana.

Vamos decompor o termo:

**LLM = Large Language Model (Modelo de Linguagem Grande)**

Vamos entender cada palavra.

**Large (Grande)** significa que ele aprendeu a partir de uma quantidade muito grande de texto, como páginas públicas da web, livros, artigos e código. Ele também é grande porque possui uma quantidade enorme de números internos que ajusta enquanto aprende. Esses números são chamados de **parâmetros**, e um LLM pode ter bilhões deles.

**Language (Linguagem)** significa que ele trabalha com linguagem humana, como inglês, português, hindi, espanhol, etc. Ele lê as nossas palavras e escreve palavras de volta para nós.

**Model (Modelo)** significa que ele aprende padrões a partir de exemplos, em vez de receber regras exatas.

Imagine uma criança que lê milhares de livros de histórias ao longo de muitos anos. Depois de um tempo, a criança consegue completar uma frase que começamos, escrever uma nova história e responder perguntas. Ninguém entregou à criança um livro de regras sobre a língua. Ela simplesmente aprendeu os padrões por meio de toda aquela leitura.

Um LLM aprende de uma maneira muito parecida. Mostramos a ele uma quantidade enorme de texto e, aos poucos, ele aprende como a linguagem funciona — e isso sem que precisemos escrever as regras exatas para ele.

## O que ele realmente faz? (Prevendo a próxima palavra)

**Em sua essência, um LLM faz apenas uma coisa simples: ele prevê a próxima palavra.**

Nós fornecemos algum texto a ele, e ele prevê qual é a próxima palavra mais provável que deve vir a seguir.

Vamos pegar um exemplo. Suponha que entreguemos a ele este texto:

```text
O céu está
```

O LLM analisa essas palavras e prevê qual palavra tem maior probabilidade de vir em seguida. Ele provavelmente vai prever:

```text
O céu está  ->  azul
```

O LLM leu tanto texto que sabe que "azul" é uma palavra muito comum para vir depois de "O céu está".

**Nota:** Um LLM não escolhe simplesmente uma única palavra de imediato. Ele calcula uma probabilidade para muitas próximas palavras possíveis e, então, escolhe uma delas. Para o nosso exemplo, ele pode calcular algo parecido com o seguinte:

```text
azul      -> 70%
limpo     -> 15%
cinza     -> 10%
caindo    -> 5%
```

Aqui, podemos ver que cada próxima palavra possível recebe uma porcentagem, que é a sua probabilidade. A palavra "azul" tem a maior chance, portanto será muito provavelmente a escolhida. Temos um artigo detalhado sobre [Top-k e Top-p Sampling](/blog/top-k-e-top-p-sampling-llms) que explica como um LLM escolhe a próxima palavra a partir dessas probabilidades.

Agora, a próxima grande pergunta é: se um LLM prevê apenas uma palavra, como ele escreve parágrafos inteiros e respostas longas?

A resposta é simples. Ele repete essa previsão várias e várias vezes. Vamos entender isso completamente na seção sobre como gerar uma resposta.

## Como um computador transforma palavras em números (Tokens)

Um LLM não consegue trabalhar diretamente com palavras. Ele só trabalha com números.

Portanto, o primeiro passo é transformar nosso texto em números. Para fazer isso, primeiro dividimos o texto em pequenos pedaços. Cada pequeno pedaço é chamado de **token**.

Um **token** é um pequeno fragmento de texto. Ele pode ser uma palavra inteira, parte de uma palavra ou até mesmo um único caractere.

Vamos pegar um exemplo. Suponha que temos a frase em inglês "I love learning" ("Eu amo aprender"). Um LLM pode dividi-la em tokens da seguinte forma:

```text
"I love learning"   ->   [ "I" ] [ " love" ] [ " learn" ] [ "ing" ]
```

Aqui, podemos ver que a frase foi dividida em quatro tokens. Note que a palavra "learning" foi dividida em dois tokens, "learn" e "ing". Isso acontece porque o LLM [divide o texto em fragmentos comuns](/blog/byte-pair-encoding-bpe-llms), nem sempre em palavras completas.

Depois de dividir o texto em tokens, cada token recebe um número, chamado de **token ID**. Assim, nossa frase se torna uma lista de números como abaixo:

```text
[ "I" ]      ->  40
[ " love" ]  ->  1842
[ " learn" ] ->  4673
[ "ing" ]    ->  278
```

Aqui, podemos ver que cada token agora é apenas um número. A frase inteira "I love learning" se torna a lista de números `[40, 1842, 4673, 278]`. Esse processo de dividir o texto em tokens é chamado de [**tokenização**](/blog/tokenizacao-em-llms). Esses token IDs são apenas para fins de exemplo, pois cada LLM possui sua própria lista de tokens.

Portanto, quando dizemos que um LLM prevê a próxima palavra, na verdade ele prevê o próximo token. Continuaremos dizendo "palavra" apenas para facilitar a compreensão.

## Como um token se transforma em significado (Embeddings)

Agora, um token ID como `1842` é apenas um rótulo. O número em si não carrega nenhum significado. O número para "amor" ("love") não é maior nem menor do que o número para "ódio" ("hate") de nenhuma forma significativa. Temos um artigo detalhado sobre [One-hot Encoding](/blog/one-hot-encoding-machine-learning) que mostra como um token ID se conecta ao seu embedding.

Agora, a pergunta é: como o LLM entende o que uma palavra significa? É aqui que entra o [**embedding**](/blog/o-que-sao-embeddings) para resolver o problema.

Um **embedding** é uma lista de números que representa o significado de um token.

Digamos que cada token seja transformado em uma lista de números como abaixo:

```text
"rei"    ->  [ 0.8,  0.6,  0.1,  ... ]
"rainha" ->  [ 0.8,  0.6,  0.9,  ... ]
"maçã"   ->  [ 0.1,  0.2,  0.7,  ... ]
```

Aqui, podemos ver que "rei" e "rainha" têm números muito parecidos, porque seus significados são próximos. A palavra "maçã" tem números muito diferentes, porque seu significado é completamente diferente. Palavras com significados semelhantes recebem números semelhantes.

O LLM aprende esses embeddings por conta própria durante o treinamento. Nós não definimos esses números manualmente. A rede descobre, ao ler enormes quantidades de texto, que "rei" e "rainha" estão relacionados e atribui a eles números parecidos.

Assim, um embedding é a forma como um token simples ganha um significado com o qual o computador consegue trabalhar.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode fazer a transição para funções como:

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

## O Transformer

Agora, vamos conhecer o motor que impulsiona todos os LLMs modernos. Esse motor é chamado de [**Transformer**](/blog/arquitetura-transformer-como-funciona).

O **Transformer** é a arquitetura que um LLM utiliza para processar linguagem e prever a próxima palavra.

O Transformer foi apresentado em 2017 em um famoso artigo científico intitulado *"Attention Is All You Need"*. Antes do Transformer, os modelos de linguagem [liam o texto uma palavra por vez, em ordem](https://outcomeschool.com/blog/how-do-rnns-and-transformers-differ), o que era lento e frequentemente fazia o modelo perder o fio de palavras anteriores. O Transformer consegue olhar para todas as palavras de uma só vez e descobrir como elas se relacionam entre si.

Um LLM é construído empilhando muitas camadas Transformer uma sobre a outra, como abaixo:

```text
   tokens de entrada (como embeddings)
                  ↓
   +-----------------------------+
   |   Camada Transformer 1      |
   +-----------------------------+
                  ↓
   +-----------------------------+
   |   Camada Transformer 2      |
   +-----------------------------+
                  ↓
                 ...
                  ↓
   +-----------------------------+
   |   Camada Transformer N      |
   +-----------------------------+
                  ↓
   previsão para o próximo token
```

Aqui, podemos ver que nossos tokens entram no topo como embeddings. Eles passam por muitas camadas Transformer, uma após a outra. Cada camada melhora um pouco mais a compreensão do texto. Bem no final, a rede produz a previsão para o próximo token.

Portanto, o Transformer é o motor, e a parte mais importante dentro desse motor é chamada de [**attention**](/blog/self-attention-em-transformers). Vamos aprender sobre attention a seguir.

## Attention (Mecanismo de Atenção)

Agora, vamos entender a ideia mais importante dentro de um Transformer. Ela se chama **attention**.

**Attention é o mecanismo que permite que cada palavra olhe para as outras palavras da frase e decida quais delas são importantes para o seu significado.**

A melhor maneira de aprender isso é com um exemplo. Considere esta frase:

```text
O animal não atravessou a rua porque ele estava cansado demais.
```

Agora, a que se refere a palavra "ele"? "Ele" significa o animal ou a rua? Nós, humanos, sabemos instantaneamente que "ele" se refere ao animal, porque uma rua não pode ficar cansada.

Para que o LLM entenda essa frase corretamente, a palavra "ele" precisa prestar atenção na palavra "animal". É exatamente isso que o mecanismo de attention faz: ele conecta "ele" a "animal".

Vamos visualizar essa conexão como abaixo:

```text
O  animal  não  atravessou  a  rua  porque  ele  estava  cansado  demais
     ^                                       |
     |_______________________________________|
         "ele" presta forte atenção em "animal"
```

Aqui, podemos ver que a palavra "ele" olha para trás, para todas as palavras anteriores, e presta a atenção mais forte em "animal". É assim que o LLM compreende que "ele" significa o animal e não a rua.

Todas as palavras da frase fazem isso. Em um LLM, cada palavra [olha para si mesma e para todas as palavras anteriores](https://outcomeschool.com/blog/causal-masking-in-attention), e decide quanta atenção dedicar a cada uma. Dessa forma, o LLM constrói uma compreensão de como todas as palavras se relacionam entre si.

Para aprender os fundamentos internos de LLMs, Tokenização, Embeddings, o Mecanismo de Attention e a Arquitetura Transformer — e até construir um Large Language Model (LLM) do zero — confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como um LLM gera uma resposta completa, palavra por palavra

Agora, vamos conectar tudo e ver como um LLM escreve uma resposta completa. Lembre-se: um LLM prevê apenas a próxima palavra. Então, como ele escreve uma resposta longa?

A resposta é que ele prevê uma palavra, adiciona essa palavra ao texto e então prevê a próxima palavra novamente. Ele repete esse ciclo até que a resposta esteja completa. Esse processo é chamado de [**autorregressão (autoregression)**](/blog/modelos-autorregressivos-ia), que significa simplesmente alimentar o modelo de volta com a sua própria saída.

Vamos pegar um exemplo. Suponha que peçamos a ele para completar "A capital da França é".

**Passo 1:** O LLM lê "A capital da França é" e prevê a próxima palavra.

```text
A capital da França é  ->  Paris
```

**Passo 2:** Agora ele adiciona "Paris" ao texto e prevê a próxima palavra novamente.

```text
A capital da França é Paris  ->  .
```

**Passo 3:** Ele continua até decidir que a resposta está completa e produzir um [token especial de parada ("stop")](/blog/stop-tokens-em-llms).

Podemos visualizar todo esse loop da seguinte forma:

```text
"A capital da França é"         -> prevê ->  "Paris"
"A capital da França é Paris"   -> prevê ->  "."
"A capital da França é Paris."  -> prevê ->  [stop]
```

Aqui, podemos ver que cada palavra prevista é adicionada de volta ao texto, e o LLM usa o texto mais longo para prever a próxima palavra. Isso se repete várias e várias vezes. É exatamente por isso que um LLM parece "digitar" a resposta para nós uma palavra de cada vez.

Portanto, uma resposta longa é apenas a previsão da próxima palavra repetida muitas vezes, muito rápido.

## Como um LLM é treinado

Quando um LLM é recém-criado, todos os seus números internos — os parâmetros — são apenas aleatórios. Por isso, suas primeiras previsões são puro absurdo. A pergunta é: como ele aprende?

Ele aprende jogando um jogo simples em uma quantidade gigantesca de texto. Esse jogo se chama previsão da próxima palavra. Vamos entendê-lo passo a passo.

**Passo 1:** Pegamos uma frase real do texto de treinamento, por exemplo: "O sol nasce no leste". Escondemos a última palavra e mostramos o restante ao LLM.

```text
Mostrar isto:   "O sol nasce no"
Esconder isto:  "leste"
```

**Passo 2:** O LLM prevê a próxima palavra. No início, ele prevê algo aleatório e errado, por exemplo "banana".

**Passo 3:** Comparamos a previsão dele com a palavra correta, que é "leste". A diferença entre a previsão e a resposta correta é chamada de [**loss** (perda)](https://outcomeschool.com/blog/math-behind-cross-entropy-loss), também chamada de erro. Uma loss alta significa que o LLM errou feio.

**Passo 4:** O LLM ajusta levemente seus números internos para que, da próxima vez, tenha um pouco mais de probabilidade de prever "leste". Esse ajuste é feito por métodos chamados de [**backpropagation**](https://outcomeschool.com/blog/math-behind-backpropagation) e [**gradiente descendente (gradient descent)**](/blog/gradiente-descendente-como-funciona). Ou seja, a rede rastreia o erro de volta e empurra cada número um pouquinho na direção que reduz o erro.

Podemos visualizar todo o ciclo de treinamento da seguinte forma:

```text
esconder uma palavra
         ↓
      prever
         ↓
comparar com a palavra correta
         ↓
    medir a loss
         ↓
  ajustar os números
         ↓
      repetir
```

Aqui, podemos ver que o LLM joga esse jogo de adivinhação em trilhões de tokens, repetidas vezes. A cada rodada, seus números ficam um pouco melhores e suas previsões ficam um pouco mais precisas. Aos poucos, a rede aleatória se transforma em um modelo que prevê linguagem muito bem.

É assim que um LLM aprende — e a melhor parte é que ninguém rotula esses dados manualmente. O próprio texto fornece as perguntas e as respostas, porque a próxima palavra correta já está ali no texto.

## Pré-treinamento (Pretraining) e Fine-tuning

O treinamento de um LLM acontece em duas etapas principais. Vamos entender ambas.

O **[pré-treinamento (pretraining)](/blog/pre-treinamento-llm-como-funciona)** é a primeira etapa. Esse é o grande jogo de previsão da próxima palavra que acabamos de ver, executado sobre uma quantidade massiva de textos da internet, livros e código. Após o pré-treinamento, o LLM sabe muito sobre linguagem e sobre o mundo, mas ainda é apenas uma máquina bruta de completar texto. Ele ainda não sabe como ser um assistente útil.

O [**fine-tuning**](/blog/como-funciona-fine-tuning-llms) é a segunda etapa. Aqui, treinamos o LLM ainda mais com exemplos cuidadosamente selecionados que mostram a ele como [seguir instruções](/blog/instruction-tuning-em-llms) e ser útil, honesto e seguro.

O pré-treinamento dá ao LLM seu conhecimento bruto, e o fine-tuning o ensina a ser útil.

Vamos visualizar as duas etapas como abaixo:

```text
   Texto massivo da internet (trilhões de tokens)
                        ↓
               +-----------------+
               |  Pretraining    |
               +-----------------+
                        ↓
   LLM bruto que conhece linguagem e fatos
                        ↓
               +-----------------+
               |   Fine-tuning   |
               +-----------------+
                        ↓
   Assistente útil que segue instruções
```

Aqui, podemos ver que o pré-treinamento vem primeiro e constrói o conhecimento bruto, enquanto o fine-tuning vem depois e molda o LLM em um assistente útil. Um método popular de fine-tuning usa feedback humano, em que pessoas avaliam as respostas e o LLM aprende a preferir as melhores. Esse método é chamado de [**RLHF**](/blog/rlhf-aprendizado-reforco-feedback-humano), sigla para *Reinforcement Learning from Human Feedback* (Aprendizado por Reforço com Feedback Humano).

Assim, os assistentes de IA que usamos todos os dias são baseados em LLMs que passaram tanto por pré-treinamento quanto por fine-tuning.

**Mantenha-se atualizado:** Inscreva-se em nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## A Janela de Contexto (Context Window)

Agora, vamos conhecer uma limitação importante de todo LLM. Ela é chamada de **[janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms)**.

A **janela de contexto** é a quantidade máxima de texto, medida em tokens, que um LLM consegue analisar de uma só vez.

Podemos pensar nela como a memória de curto prazo do LLM. Ele só consegue prestar atenção ao texto que cabe dentro dessa janela.

Digamos que um LLM tenha uma janela de contexto de 100.000 tokens. Isso significa que ele consegue ler e considerar aproximadamente essa quantidade de tokens de texto de uma só vez, o que inclui tanto a nossa pergunta quanto a resposta dele. Se uma conversa ficar mais longa do que a janela, a aplicação precisa descartar ou [encurtar o texto mais antigo](/blog/compactacao-de-contexto-llms), e o LLM não consegue mais enxergá-lo.

Podemos visualizar a janela de contexto como abaixo:

```text
   [=================== janela de contexto ===================]
    nossa pergunta + conversa anterior + resposta sendo escrita
    |<-- tudo aqui está visível para o LLM ao mesmo tempo -->|

    textos mais antigos do que isso saem da janela e são esquecidos
```

Aqui, podemos ver que tudo dentro da janela está visível para o LLM, e qualquer coisa que fique fora é esquecida. É por isso que uma conversa muito longa às vezes pode fazer o LLM esquecer o que dissemos bem no começo.

Muitos LLMs modernos têm janelas de contexto muito grandes, o que significa que conseguem ler livros inteiros ou grandes bases de código de uma só vez. Mas o limite sempre existe.

## Por que um LLM às vezes inventa coisas (Alucinação)

Agora, vamos entender uma fraqueza importante dos LLMs. Às vezes, um LLM dá uma resposta que parece confiante e correta, mas na verdade é falsa. Isso é chamado de [**alucinação (hallucination)**](/blog/por-que-llms-alucinam-explicacao-tokens).

Uma **alucinação** ocorre quando um LLM produz informações erradas ou inventadas, mas soando completamente confiante.

Por que isso acontece? Vamos lembrar da nossa ideia central: um LLM prevê a próxima palavra mais provável. Ele não consulta fatos em um banco de dados e não "sabe" realmente as coisas da forma como um ser humano sabe. Ele produz texto que soa correto com base nos padrões que aprendeu.

Portanto, se perguntarmos sobre algo que ele não aprendeu bem, ele ainda pode produzir uma resposta confiante e fluida, porque o trabalho dele é prever palavras que soem prováveis, e não verificar a verdade.

Suponha que perguntemos por um livro escrito por determinado autor. Se o LLM não tiver certeza, ele pode inventar um título de livro que soa realista, mas que na verdade não existe, simplesmente porque aquele título se encaixa no padrão de uma resposta provável.

É por isso que sempre devemos verificar fatos importantes que um LLM nos fornece, especialmente nomes, números, datas e citações.

**Nota:** Para reduzir alucinações, sistemas modernos frequentemente conectam o LLM a fontes confiáveis de informação. Um método popular é chamado de **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)**, sigla para *Retrieval-Augmented Generation* (Geração Aumentada por Recuperação). O sistema primeiro busca fatos em uma fonte confiável e depois os entrega ao LLM para usar enquanto responde. Dessa forma, o LLM responde com base em informações reais, em vez de tentar adivinhar.

## Aplicações no Mundo Real

Agora, vamos discutir onde os LLMs são usados no nosso dia a dia. Nós os utilizamos com muito mais frequência do que percebemos.

- **Assistentes de IA:** Quando fazemos uma pergunta e recebemos uma resposta escrita, é um LLM que a está gerando.
- **Apoio à escrita:** Redigir e-mails, textos e resumos.
- **Apoio à programação:** Escrever código, encontrar bugs e explicar como um código funciona.
- **Tradução:** Converter texto de um idioma para outro.
- **Sumarização:** Transformar um documento longo em um resumo curto.
- **Atendimento ao cliente:** Responder perguntas frequentes automaticamente para empresas.
- **Busca:** Entregar respostas diretas em vez de apenas uma lista de links.

Agora já devemos ter entendido como um LLM funciona, desde tokens e embeddings até attention, previsão da próxima palavra e treinamento.

## Perguntas Frequentes

### Um LLM consulta fatos em um banco de dados?

Não. Um LLM não consulta fatos em um banco de dados. Ele prevê a próxima palavra mais provável com base nos padrões que aprendeu a partir de uma quantidade gigantesca de texto. É por isso que às vezes ele pode produzir uma resposta confiante que está errada, e por isso devemos verificar fatos importantes como nomes, números, datas e citações.

### Um LLM prevê palavras ou tokens?

Um LLM, na verdade, prevê tokens, e não palavras inteiras. Um token é um pequeno fragmento de texto, que pode ser uma palavra completa, parte de uma palavra ou um único caractere. Por exemplo, "learning" pode ser dividido em "learn" e "ing". Frequentemente dizemos "palavra" apenas para manter a explicação mais simples.

### Por que um LLM mostra sua resposta uma palavra por vez?

Um LLM mostra sua resposta uma palavra por vez porque ele realmente a gera dessa maneira. Ele prevê uma palavra, adiciona-a ao texto e usa o texto mais longo para prever a próxima palavra. Ele repete esse loop até produzir um token especial de parada (stop token), de modo que uma resposta longa é apenas a previsão da próxima palavra repetida muitas vezes, muito rápido.

### Quem rotula os dados usados para treinar um LLM?

Ninguém rotula os dados de pré-treinamento manualmente. O próprio texto fornece tanto as perguntas quanto as respostas, porque a próxima palavra correta já está ali no texto. Durante o treinamento, uma palavra é escondida, o LLM faz a previsão, a loss é medida e seus parâmetros são ajustados, repetidas vezes em trilhões de tokens.

### Por que um LLM esquece o início de uma conversa longa?

Um LLM esquece o início de uma conversa longa por causa da sua janela de contexto (context window). A janela de contexto é o número máximo de tokens que ele consegue analisar de uma só vez. Quando uma conversa cresce além dessa janela, o texto mais antigo é descartado ou encurtado, e o LLM não consegue mais enxergá-lo.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/large-language-model-llm).
