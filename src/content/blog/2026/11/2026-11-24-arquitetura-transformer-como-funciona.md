---
title: "Arquitetura Transformer: como funciona a base dos LLMs modernos"
description: "Um Transformer recebe tokens e gera tokens usando atenção para entender como cada palavra se relaciona com as demais, sendo a base de todo LLM moderno."
slug: arquitetura-transformer-como-funciona
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/decoding-transformer-architecture.webp
imageCaption: "Diagrama conceitual da arquitetura Transformer detalhando embeddings, atenção, camadas do encoder e do decoder."
comments: true
---

O Transformer é a arquitetura por trás de todo Large Language Model (LLM) moderno. Ele recebe uma sequência de tokens como entrada e produz uma sequência de tokens como saída, utilizando o mecanismo de atenção para compreender como as palavras se relacionam entre si.

Neste artigo, vamos aprender sobre a arquitetura Transformer decodificando-a peça por peça — entendendo o que cada componente faz, como eles trabalham juntos e por que essa arquitetura impulsiona todos os [Large Language Models (LLMs)](/blog/como-funciona-llm-large-language-model) atuais.

Quando ouvimos falar em "Transformer", o termo pode parecer complexo. Mas não se preocupe. Se o dividirmos em suas partes individuais, cada peça isolada é simples. A complexidade vem de como essas peças são empilhadas em conjunto — e não do fato de alguma delas ser difícil por si só.

Nosso objetivo é decodificar essa arquitetura com tanta clareza que, ao final da leitura, você conseguirá explicar como um Transformer funciona para qualquer pessoa.

Vamos abordar os seguintes tópicos:

- Por que o Transformer foi necessário
- As duas metades da arquitetura
- Tokenização, Embedding e Positional Encoding
- O mecanismo de atenção e a Multi-Head Attention
- Feed-Forward Networks, Residual Connections e Layer Normalization
- Como o Encoder e o Decoder funcionam
- Como os dados fluem por toda a arquitetura
- As três variantes do Transformer
- Por que o Transformer é tão poderoso

## A visão geral

Antes de entrarmos nos detalhes, vamos entender o panorama geral.

Um **Transformer** recebe uma sequência de tokens como entrada e produz uma sequência de tokens como saída. É isso. Em um nível bem alto, trata-se de uma máquina de "tokens na entrada, tokens na saída". E, como tokens vêm de texto e voltam a se transformar em texto, também podemos pensá-lo como uma máquina de texto na entrada e texto na saída.

Por exemplo, se fornecermos `"Translate: I love learning"` como entrada, ele produz `"J'adore apprendre"` como saída. Se fornecermos `"What is the capital of France?"` como entrada, ele gera `"The capital of France is Paris."` como saída.

Mas como ele faz isso? Vamos entender passo a passo.

## Por que o Transformer foi necessário?

Antes do Transformer, os modelos processavam palavras **[uma por uma, em ordem](https://outcomeschool.com/blog/how-do-rnns-and-transformers-differ)** — como ler uma frase da esquerda para a direita, uma palavra de cada vez.

Essa abordagem trazia dois grandes problemas:

**Problema 1: Esquecimento.** À medida que as frases ficavam mais longas, o modelo começava a esquecer as palavras anteriores. Quando chegava à 50ª palavra, sua memória da 1ª palavra já estava muito fraca.

**Problema 2: Lentidão.** Como as palavras eram processadas uma após a outra, a 2ª palavra precisava esperar a 1ª terminar, a 3ª precisava esperar a 2ª, e assim por diante. Esse processo era muito lento.

É aí que entra o **Transformer** para resolver o problema. Ele processa todos os tokens de entrada **ao mesmo tempo** e permite que cada token observe todos os outros tokens diretamente. Conexões de longo alcance deixam de ser um grande obstáculo. Além disso, como tudo acontece em paralelo, o treinamento se tornou muito mais rápido. Veremos exatamente como isso funciona nas próximas seções.

O Transformer foi introduzido em 2017 no famoso artigo científico *"Attention Is All You Need"*, publicado por pesquisadores do Google. Ele mudou tudo.

## A arquitetura tem duas metades

O Transformer original possui duas metades principais:

- **O Encoder** — esta metade lê e compreende a entrada
- **O Decoder** — esta metade gera a saída

Pense nisso como uma conversa entre um leitor e um escritor. O leitor (encoder) lê um documento com atenção e cria anotações detalhadas. O escritor (decoder) usa essas anotações para redigir um novo documento. O leitor foca em compreender. O escritor foca em produzir.

Agora, vamos entender o que acontece dentro de cada metade. Mas, antes de mergulharmos no [encoder e no decoder](https://outcomeschool.com/blog/encoder-vs-decoder-in-transformers), precisamos compreender o que acontece antes mesmo de a entrada chegar até eles.

## Decodificando o Passo 1: Transformando palavras em números

O modelo não entende palavras. Ele entende apenas números. Portanto, o primeiro passo é converter palavras em números.

Isso acontece em duas etapas:

**[Tokenização](/blog/tokenizacao-em-llms):** O texto de entrada é dividido em pequenos pedaços chamados **tokens**. Um token pode ser uma palavra inteira, parte de uma palavra ou até um único caractere. Para facilitar o entendimento, vamos tratar cada palavra como um token.

`"I love learning"` se transforma em três tokens: `"I"`, `"love"`, `"learning"`.

Temos um artigo detalhado sobre [Tokenização em LLMs](/blog/tokenizacao-em-llms) que explica esse processo passo a passo.

**[Embedding](/blog/o-que-sao-embeddings):** Cada token é então convertido em um vetor de números chamado **embedding**. Um embedding funciona como uma impressão digital numérica de uma palavra. Palavras com significados semelhantes recebem impressões digitais semelhantes.

Por exemplo, `"happy"` (feliz) e `"joyful"` (alegre) teriam embeddings muito parecidos porque significam quase a mesma coisa. Já `"happy"` e `"car"` (carro) teriam embeddings muito diferentes porque não possuem relação entre si.

## Decodificando o Passo 2: Adicionando a ordem das palavras

Aqui existe um detalhe importante. O encoder processa todos os tokens de entrada ao mesmo tempo — e não um por um. Isso é ótimo para a velocidade, mas significa que o modelo não tem ideia de qual palavra vem primeiro, em segundo ou em terceiro lugar.

`"I love AI"` e `"AI love I"` pareceriam idênticas para o modelo. No entanto, essas frases significam coisas bem diferentes.

O **Positional Encoding** (codificação posicional) resolve esse problema. Ele adiciona um vetor de números a cada embedding representando a posição da palavra. A 1ª palavra recebe um sinal de posição diferente da 2ª palavra, e assim por diante.

Pense nisso como os números dos assentos em um teatro. Mesmo que toda a plateia chegue ao mesmo tempo, o número do assento indica exatamente onde cada pessoa deve se sentar. O Positional Encoding é o número do assento de cada palavra.

Após essa etapa, os números da codificação posicional são combinados ao próprio embedding por meio de soma. Assim, cada token passa a carregar um único vetor de números que codifica tanto o significado da palavra quanto o lugar que ela ocupa na frase.

## Decodificando o Passo 3: O mecanismo de atenção

Este é o coração do Transformer. O **mecanismo de atenção** (attention mechanism) é a ideia mais importante que faz toda a arquitetura funcionar.

A **atenção** permite que cada palavra observe todas as outras palavras da frase e decida quanto foco dedicar a cada uma delas.

Vamos observar a frase: `"The cat sat on the mat because it was tired."` ("O gato sentou no tapete porque ele estava cansado.")

Quando o modelo processa a palavra `"it"` ("ele"), precisa descobrir a que `"it"` se refere. Ao gato (`cat`)? Ao tapete (`mat`)? O mecanismo de atenção ajuda o modelo a focar mais em `"cat"` e menos em `"mat"`, pois `"cat"` é mais relevante para `"it"` nesse contexto.

### Como a atenção funciona

Cada palavra é convertida em três elementos:

- **Query (Q)** — o que esta palavra está procurando
- **Key (K)** — o que esta palavra tem a oferecer
- **Value (V)** — a informação real que esta palavra carrega

Temos um artigo detalhado sobre a [matemática por trás da Atenção — Q, K e V](https://outcomeschool.com/blog/math-behind-attention-qkv) que explica exatamente como esses vetores são calculados.

O processo funciona da seguinte maneira:

Primeiro, cada palavra usa sua Query para se comparar com as Keys de todas as outras palavras usando um produto escalar (dot product). Isso gera **pontuações de atenção** (attention scores) — números que indicam ao modelo o quão relevante cada par de palavras é. Em seguida, essas pontuações são escaladas para baixo (divididas por √dₖ) para mantê-las em uma faixa gerenciável. Temos um artigo completo sobre [Scaling Dot Product Attention](https://outcomeschool.com/blog/scaling-dot-product-attention) explicando por que essa etapa é necessária. Após o escalonamento, as pontuações são normalizadas usando [**softmax**](/blog/funcao-softmax-machine-learning) para se tornarem probabilidades que somam 1. Por fim, o modelo coleta uma combinação ponderada dos Values com base nessas probabilidades.

O resultado é que cada palavra passa a carregar informações não apenas sobre si mesma, mas também sobre as palavras mais relevantes para ela. A palavra `"it"` agora carrega um sinal forte vindo de `"cat"`, porque o mecanismo de atenção identificou essa conexão.

Em palavras simples, a atenção permite que cada token pegue emprestada informação útil de outros tokens relevantes antes de seguir para a próxima camada.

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

### Multi-Head Attention

O Transformer não executa a atenção apenas uma vez. Ele a executa **várias vezes em paralelo** — cada vez sob uma perspectiva diferente. Isso é chamado de **[Multi-Head Attention](https://outcomeschool.com/blog/multi-head-attention-in-transformers)** (atenção multicabeça).

Pense nisso como uma equipe de editores revisando um artigo. Um editor verifica a gramática, outro verifica a precisão factual e outro avalia a fluidez do texto. Cada editor olha para o mesmo conteúdo, mas foca em algo diferente. Juntos, eles entregam uma revisão completa.

Cada **head** (cabeça) na Multi-Head Attention foca em um tipo diferente de relação entre palavras. Uma cabeça foca nas conexões entre sujeito e verbo. Outra foca em qual adjetivo descreve qual substantivo. As saídas de todas as cabeças são combinadas para dar ao modelo uma compreensão rica do texto.

Aqui está uma visualização simples da Multi-Head Attention. Todas as cabeças rodam **em paralelo** sobre a mesma entrada, e suas saídas são combinadas ao final:

```text
               Entrada
                  |
   -------------------------------
   |       |       |       |     |
 Head 1  Head 2  Head 3  ...  Head N    (todas rodando em paralelo)
   |       |       |       |     |
   -------------------------------
                  |
             Combinado
                  |
                Saída
```

Para aprender Attention, Self-Attention, Multi-Head Attention e matrizes Q/K/V em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Decodificando o Passo 4: A Feed-Forward Network

Depois que o mecanismo de atenção processa as palavras, a saída passa por uma **[Feed-Forward Network](https://outcomeschool.com/blog/feed-forward-networks-in-llms)** (rede neural feed-forward).

Pense nisso como uma etapa de refinamento. Se a atenção serve para entender relações entre palavras, a Feed-Forward Network serve para aprofundar o entendimento de cada palavra individualmente.

Ela recebe a representação enriquecida pela atenção e a processa ainda mais — refinando o sinal e removendo ruídos. Cada palavra passa pela mesma Feed-Forward Network de forma independente.

## Decodificando o Passo 5: Residual Connections e Layer Normalization

Dentro de cada camada, existem mais duas peças fundamentais que ajudam o Transformer a aprender de maneira eficaz. Vamos entender cada uma delas.

**Residual Connection (Conexão Residual / Skip Connection):** Após cada subcamada (atenção ou Feed-Forward Network), a entrada original dessa subcamada é somada de volta à saída. Pense nisso como fazer anotações em uma aula. Mesmo depois de o professor acrescentar informações novas, mantemos nossas anotações originais e combinamos o novo conteúdo com elas. Isso evita que o modelo perca informações importantes à medida que os dados atravessam muitas camadas.

Em termos simples, a saída de cada subcamada é: **saída = subcamada(entrada) + entrada**.

**[Layer Normalization](https://outcomeschool.com/blog/batch-normalization-vs-layer-normalization):** Após cada conexão residual, os números são normalizados — ajustados para permanecerem em uma faixa estável. Isso impede que os valores fiquem grandes demais ou pequenos demais ao passar por dezenas de camadas, mantendo o processo de treinamento estável e suave.

Essas duas peças estão presentes em todas as camadas tanto do encoder quanto do decoder.

## Decodificando o Passo 6: Empilhando múltiplas camadas

Agora chegamos à parte mais interessante. Até aqui, falamos de uma subcamada de Multi-Head Attention e uma subcamada Feed-Forward. Juntas, essas duas subcamadas (acompanhadas de suas conexões residuais e Layer Normalization) formam **uma camada** do Transformer. Pense em uma camada como um pacote completo: uma subcamada de Multi-Head Attention mais uma subcamada Feed-Forward.

O Transformer não usa apenas uma camada dessas. Ele **empilha múltiplas camadas** uma sobre a outra, em sequência. É daí que vem o verdadeiro poder da arquitetura.

Cada uma dessas camadas também é chamada de **bloco Transformer** (Transformer block). Portanto, quando dizemos que "o modelo tem 96 camadas", isso significa que o modelo possui 96 blocos Transformer empilhados um após o outro. Cada bloco tem sua própria subcamada de Multi-Head Attention e sua própria subcamada Feed-Forward.

**Nota:** Esse empilhamento é diferente da Multi-Head Attention. A Multi-Head Attention executa várias cabeças de atenção **em paralelo** dentro de uma única subcamada de atenção. Já o empilhamento de camadas coloca blocos Transformer completos **um após o outro em sequência**, de modo que a saída de uma camada se torna a entrada da camada seguinte.

Veja uma visualização simples de camadas Transformer empilhadas. Cada camada é um bloco completo, conectado **um após o outro em sequência**:

```text
       Entrada
          |
  -----------------
  |   Camada 1    |    (multi-head attention + feed-forward)
  -----------------
          |
  -----------------
  |   Camada 2    |    (multi-head attention + feed-forward)
  -----------------
          |
         ...
          |
  -----------------
  |   Camada N    |    (multi-head attention + feed-forward)
  -----------------
          |
        Saída
```

O Transformer original usa 6 camadas no encoder e 6 camadas no decoder. Os LLMs modernos usam muito mais — o GPT-3 (175B) utiliza 96 camadas.

Cada camada constrói sobre o entendimento obtido na camada anterior. Pense nisso como ler um livro várias vezes. A primeira leitura oferece uma compreensão básica. A segunda revela conexões que passaram despercebidas. A terceira traz insights mais profundos. Cada camada é como uma nova leitura — a compreensão fica cada vez mais rica.

Para dominar a arquitetura Transformer, Feed-Forward Networks e Layer Normalization, e construir um Large Language Model (LLM) do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Decodificando o Passo 7: O Encoder em detalhes

Agora que conhecemos os blocos fundamentais, vamos ver como eles se unem dentro do encoder.

O papel do encoder é **ler e compreender** a entrada.

Cada camada do encoder tem dois componentes:

- **[Self-Attention](/blog/self-attention-em-transformers)** — cada palavra observa todas as outras palavras da entrada para entender as relações entre elas
- **Feed-Forward Network** — a representação de cada palavra é refinada individualmente

Ambos os componentes são seguidos por uma conexão residual e Layer Normalization.

Vamos observar o que acontece quando a frase `"I love learning"` passa pelo encoder.

Na **primeira camada**, o mecanismo de Self-Attention permite que cada palavra observe todas as outras. A palavra `"love"` começa a perceber que `"I"` é o seu sujeito e `"learning"` é o seu objeto. A Feed-Forward Network então refina esse entendimento.

Na **segunda camada**, as conexões ficam mais ricas. Agora `"love"` não sabe apenas sobre `"I"` e `"learning"` separadamente — ela começa a captar o significado combinado de `"I love learning"` como um pensamento completo.

Ao chegar à **sexta camada**, cada palavra carrega uma representação profunda e sensível ao contexto. A palavra `"learning"` deixa de ser apenas uma definição de dicionário — ela agora codifica o fato de ser algo que `"I"` ama fazer, dentro desta frase específica.

Depois de todas as camadas do encoder, temos uma compreensão rica da entrada. Essa representação é então repassada para o decoder.

## Decodificando o Passo 8: O Decoder em detalhes

O papel do decoder é **gerar** a saída, um token de cada vez.

Cada camada do decoder possui três componentes:

- **Masked Self-Attention** — cada palavra da saída observa todas as palavras **anteriores** da saída, mas nunca as futuras. Isso ocorre porque, ao gerar texto, as palavras futuras ainda não existem. A palavra `"love"` pode olhar para `"I"`, mas não para `"learning"`, pois `"learning"` ainda não foi gerada. Essa restrição é chamada de **causal masking** (mascaramento causal). Temos um artigo detalhado sobre [Causal Masking em Attention](https://outcomeschool.com/blog/causal-masking-in-attention) que explica como isso funciona.
- **[Cross-Attention](https://outcomeschool.com/blog/cross-attention-in-transformers)** — é assim que o decoder se conecta ao encoder. Cada palavra da saída observa a saída do encoder para buscar informações relevantes da entrada. Aqui, a **Query** vem do decoder, enquanto a **Key** e o **Value** vêm da saída do encoder. É isso que diferencia a Cross-Attention da Self-Attention — e é essa a ponte entre compreender a entrada e gerar a saída.
- **Feed-Forward Network** — a mesma etapa de refinamento presente no encoder.

Todos os três componentes são seguidos por uma conexão residual e Layer Normalization, exatamente como no encoder.

### Como o Decoder escolhe a próxima palavra

Agora vem a pergunta: depois que a saída passa por todas as camadas do decoder, como ele escolhe de fato a próxima palavra? Nesse ponto, a saída ainda é um vetor de números — não uma palavra.

Para resolver isso, o decoder passa esses números por uma **camada linear** (linear layer) que os converte em uma pontuação para cada palavra do vocabulário. Se o vocabulário tiver 50.000 palavras, obtemos 50.000 pontuações.

Em seguida, a função **softmax** converte essas pontuações em probabilidades — números entre 0 e 1 que somam 1. O modelo então escolhe a próxima palavra com base nessas probabilidades. Na prática, modelos utilizam diferentes estratégias de seleção — como **[temperature](/blog/temperatura-em-llms-como-funciona)**, **[top-k](/blog/top-k-e-top-p-sampling-llms)** e **[top-p sampling](/blog/top-k-e-top-p-sampling-llms)** — que controlam o quão criativa ou focada será a resposta. Mas, para facilitar o entendimento, vamos considerar que ele escolhe a palavra com a maior probabilidade.

Por exemplo, se o modelo estiver traduzindo `"I love learning"` para o francês e já tiver gerado `"J'"`, as probabilidades após a camada linear e o softmax se parecem com isto:

- `"adore"`: 0,72
- `"aime"`: 0,15
- `"mange"`: 0,01
- ... (50.000 palavras, a maioria com probabilidades muito pequenas)

O modelo escolhe `"adore"` porque ela tem a maior probabilidade. É assim que o decoder decide qual palavra produzir em seguida.

Temos um programa completo cobrindo Causal Masked Attention, Cross-Attention e Arquitetura Transformer — conheça o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Decodificando o Passo 9: O fluxo completo

Agora que conhecemos todos os blocos de construção, vamos percorrer o fluxo completo com um exemplo concreto. A melhor maneira de fixar esse conceito é acompanhando um caso real.

Suponha que queremos traduzir `"I love learning"` para o francês.

### A fase do Encoder

A frase em inglês `"I love learning"` passa pelas seguintes etapas:

**Tokenizar:** `"I love learning"` vira três tokens: `"I"`, `"love"`, `"learning"`.

**Criar embeddings:** Cada token é convertido em um vetor de números (um embedding).

**Adicionar posição:** O Positional Encoding é somado para que o modelo saiba que `"I"` é o 1º, `"love"` é o 2º e `"learning"` é o 3º.

**Passar por 6 camadas do encoder:** Em cada camada, a Self-Attention permite que cada palavra olhe para todas as outras, e a Feed-Forward Network refina a compreensão. Conexões residuais e Layer Normalization mantêm tudo estável.

Após as 6 camadas, o encoder produz uma representação rica da entrada. Cada palavra agora carrega profunda informação contextual. Essa representação é enviada ao decoder.

### A fase do Decoder

O decoder gera a tradução em francês uma palavra de cada vez.

**Gerando `"J'"` (a 1ª palavra):**

O decoder começa com um token especial de início (`"start"`). A Masked Self-Attention não tem nada anterior para olhar, já que este é o primeiro token. A Cross-Attention analisa a saída do encoder para entender a entrada em inglês. O resultado passa pela camada linear e pelo softmax. O modelo escolhe `"J'"` como a primeira palavra mais provável.

**Gerando `"adore"` (a 2ª palavra):**

Agora o decoder tem `["start", "J'"]`. A Masked Self-Attention olha para `"start"` e `"J'"` para entender o que já foi gerado até aqui. A Cross-Attention consulta novamente a saída do encoder para trazer informações relevantes da frase em inglês. A camada linear e o softmax produzem as probabilidades. O modelo escolhe `"adore"`.

**Gerando `"apprendre"` (a 3ª palavra):**

Agora o decoder tem `["start", "J'", "adore"]`. A Masked Self-Attention olha para todos os três tokens anteriores. A Cross-Attention se conecta à saída do encoder. O modelo escolhe `"apprendre"`.

**Gerando o token de fim (`"end"`):**

O decoder gera um token especial de encerramento (`"end"`), sinalizando que a tradução está concluída.

A saída final é: **`"J'adore apprendre"`** (que significa "Eu amo aprender" em francês).

É assim que o Transformer funciona do início ao fim.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## As três variantes

O Transformer original utiliza tanto um encoder quanto um decoder. Porém, nem sempre precisamos de ambos. Isso dá origem a três variantes:

**Encoder-Only (Exemplo: BERT)**

Usa apenas o encoder. O modelo lê e compreende a entrada, mas não gera texto novo. É utilizado em tarefas como classificar e-mails como spam ou não, identificar o sentimento de uma avaliação ou localizar respostas dentro de um texto fornecido.

**Decoder-Only (Exemplo: GPT)**

Usa apenas o decoder. O modelo gera texto um token de cada vez. Cada token pode olhar para todos os tokens anteriores, mas não para os futuros. Essa é a variante por trás da maioria dos LLMs modernos. É usada para gerar texto, responder perguntas, escrever código e manter conversas.

**Encoder-Decoder (Exemplo: T5, o Transformer original)**

Usa as duas partes. O encoder compreende a entrada e o decoder gera a saída com base nessa compreensão. É utilizada em tradução, sumarização e outras tarefas nas quais um texto é transformado em outro.

Podemos escolher a variante adequada de acordo com o nosso caso de uso.

## Por que o Transformer é tão poderoso

Agora que decodificamos toda a arquitetura, vamos entender por que ela revolucionou a área:

**Processamento paralelo:** O encoder processa todos os tokens de entrada ao mesmo tempo, em vez de um por um. Até mesmo o decoder executa em paralelo durante o treinamento. Isso torna o treinamento muito mais rápido e permite que os modelos aprendam com volumes massivos de dados.

**Fim do esquecimento de longo alcance:** Por meio da atenção, cada palavra consegue olhar diretamente para qualquer outra palavra. A 1ª palavra é tão acessível quanto a 1000ª, resolvendo em grande parte o problema de memória de longo prazo dos modelos antigos.

**Escalabilidade:** Ao adicionar mais camadas, mais cabeças de atenção e mais dados, o modelo continua melhorando. É por isso que hoje temos [modelos com bilhões de parâmetros](/blog/evolucao-arquitetura-llm). Parâmetros são os números internos que o modelo aprende durante o treinamento.

**Versatilidade:** A mesma arquitetura lida com tradução, resposta a perguntas, geração de texto, escrita de código, resumo e muito mais. Um único design, inúmeras aplicações.

O Transformer é a arquitetura central por trás de toda a revolução moderna da IA. Ele nos permite realizar tarefas complexas de maneira surpreendentemente direta.

## Resumo rápido

Vamos recapitular tudo o que decodificamos:

- **Tokenização e Embedding** transformam palavras em números com os quais o modelo consegue trabalhar.
- **Positional Encoding** adiciona a informação de ordem das palavras, já que todas são processadas ao mesmo tempo.
- **Attention** permite que cada palavra observe todas as outras e decida em quais focar. A **Multi-Head Attention** faz isso sob múltiplas perspectivas.
- **Feed-Forward Networks** refinam o entendimento de cada palavra individualmente.
- **Residual Connections e Layer Normalization** mantêm os números estáveis enquanto os dados atravessam dezenas de camadas.
- **O Encoder** empilha esses blocos para ler e compreender a entrada.
- **O Decoder** adiciona a Cross-Attention para se conectar ao encoder e usa uma camada linear + softmax para escolher a próxima palavra.
- **Existem três variantes:** encoder-only para compreensão, decoder-only para geração e encoder-decoder para transformar um texto em outro.

Agora decodificamos a arquitetura Transformer peça por peça e entendemos exatamente como ela funciona.

## Perguntas Frequentes

### O GPT usa a arquitetura Transformer completa?

Não. O GPT utiliza apenas a metade do decoder do Transformer. Ele gera texto um token de cada vez, e cada token pode observar todos os tokens anteriores, mas não os futuros. Essa variante decoder-only é a que está por trás da maioria dos LLMs modernos.

### Multi-Head Attention é a mesma coisa que empilhar camadas?

Não. A Multi-Head Attention executa várias cabeças de atenção em paralelo dentro de uma única subcamada de atenção. Já o empilhamento de camadas coloca blocos Transformer completos um após o outro em sequência, de modo que a saída de uma camada se torna a entrada da camada seguinte. Cada bloco possui sua própria subcamada de Multi-Head Attention e sua própria subcamada Feed-Forward.

### Quantas camadas um Transformer possui?

O Transformer original utiliza 6 camadas tanto no encoder quanto no decoder. LLMs modernos usam muito mais camadas. Por exemplo, o GPT-3 com 175B de parâmetros utiliza 96 camadas — ou seja, 96 blocos Transformer empilhados em sequência.

### O decoder sempre escolhe a palavra com a maior probabilidade?

Não. Na prática, os modelos utilizam diferentes estratégias para escolher a próxima palavra, como temperature, top-k e top-p sampling. Essas estratégias controlam o quão criativa ou focada será a saída. Escolher a palavra de maior probabilidade é apenas a maneira mais simples de entender como o decoder funciona.

### Por que um decoder não pode olhar para palavras futuras?

Um decoder não pode olhar para palavras futuras porque, durante a geração de texto, as palavras futuras ainda não existem. Por isso, cada palavra de saída observa apenas as palavras anteriores já geradas. Essa restrição é chamada de causal masking e é aplicada na Masked Self-Attention de todas as camadas do decoder.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/decoding-transformer-architecture).
