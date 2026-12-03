---
title: "Prefill vs Decode: entendendo as duas fases críticas da inferência em LLMs"
description: "Prefill lê todo o prompt em uma única passagem e gera o primeiro token, enquanto Decode gera os demais tokens um por vez reutilizando o KV cache."
slug: prefill-vs-decode-inferencia-llms
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/prefill-vs-decode-llm-inference-optimization.webp
imageCaption: "Comparação visual entre as fases de Prefill e Decode na inferência de LLMs e o fluxo do KV cache"
comments: true
---

Prefill e Decode são as duas fases da inferência em LLMs. O Prefill lê o prompt inteiro em uma única passagem e produz o primeiro token, enquanto o Decode gera o restante dos tokens um de cada vez, reutilizando o KV cache que o prefill preparou.

Neste artigo, vamos aprender sobre Prefill vs Decode, as duas fases da inferência em LLMs, e como compreendê-las nos ajuda a otimizar a velocidade de um LLM. Também veremos como funcionam as fases de prefill e decode, como o KV cache as conecta, como elas diferem e quando priorizar cada uma de acordo com o nosso caso de uso, além de como otimizamos cada fase para tornar um LLM mais rápido.

Vamos abordar os seguintes tópicos:

- O que é inferência em LLMs?
- As duas fases: Prefill e Decode
- Prefill explicado em palavras simples
- Decode explicado em palavras simples
- Um diagrama das duas fases e do fluxo do KV cache
- O KV cache como a ponte entre as duas fases
- Um passo a passo de algumas etapas de decode
- Tabela comparativa: Prefill vs Decode
- Por que essa divisão importa: compute-bound vs memory-bound
- As métricas principais: TTFT, TPOT, throughput e latência ponta a ponta
- Técnicas de otimização mapeadas para cada fase
- Conclusão

## O que é inferência em LLMs?

Antes de aprender sobre prefill e decode, precisamos entender o que significa inferência em LLMs.

Um **LLM** é um Large Language Model (Modelo de Linguagem Grande). É o modelo que alimenta assistentes de chat como os que usamos todos os dias.

**Inferência** é o ato de usar um modelo treinado para produzir uma resposta. Em palavras simples, inferência é o modelo realmente fazendo o seu trabalho, o que significa ler a sua pergunta e escrever uma resposta de volta.

Aqui está a coisa mais importante a entender. Um LLM não escreve a resposta inteira de uma vez. Ele escreve a resposta um pequeno pedaço por vez. Cada pequeno pedaço é chamado de **token**. Um token é um pequeno trecho de texto, como uma palavra ou parte de uma palavra.

Portanto, o modelo gera um token, depois o próximo token, depois o próximo, até que a resposta completa esteja pronta. É por isso que, quando você usa um assistente de chat, vê as palavras aparecerem uma após a outra como se alguém estivesse digitando. Essa exibição ao vivo, token por token, é chamada de [**streaming**](/blog/token-streaming-em-llms).

Para ter uma noção de escala, uma frase curta tem aproximadamente de 15 a 20 tokens. Assim, um prompt de 1.000 tokens equivale a cerca de uma página de texto, e uma resposta de 200 tokens equivale a algumas frases.

Uma **requisição** (request) é simplesmente a pergunta de um usuário enviada ao modelo. Quando dizemos que o servidor lida com muitas requisições, queremos dizer que ele responde às perguntas de muitos usuários.

Agora entendemos o que é inferência em LLMs: é o modelo gerando texto token por token.

## As duas fases: Prefill e Decode

Toda vez que um LLM responde a uma requisição, ele passa por duas fases distintas.

- **Prefill** é a primeira fase. Ela lê e processa todo o prompt de entrada que você enviou.
- **Decode** é a segunda fase. Ela gera os tokens de saída um de cada vez.

Em palavras simples, prefill é o modelo lendo a sua pergunta, e decode é o modelo escrevendo a resposta.

Ambas as fases usam exatamente o mesmo modelo. Elas não usam modelos diferentes nem pesos diferentes. Os **pesos** (weights) são os milhões de números que o modelo aprendeu durante o treinamento. Eles representam o que o modelo "sabe", e existem tantos deles que ocupam uma grande parte da memória da GPU. Usaremos esse fato em breve. Apenas a forma como as duas fases operam é diferente, e essa pequena diferença muda tudo, como veremos.

Vamos entender cada fase em profundidade.

## Prefill explicado em palavras simples

**Prefill é a fase em que o modelo lê e processa todo o seu prompt de entrada em uma única passagem e produz o primeiríssimo token de saída.**

A melhor maneira de aprender isso é usando um exemplo.

Suponha que você cole uma pergunta com 1.000 tokens de comprimento. Na fase de prefill, o modelo não lê esses 1.000 tokens um por um. Ele lê todos os 1.000 tokens juntos, ao mesmo tempo.

Imagine um estudante entrando em uma sala de prova. Antes de escrever qualquer coisa, o estudante lê silenciosamente toda a folha de questões. Ele examina todas as perguntas de uma vez e faz anotações rápidas sobre o que importa. Essa parte de ler toda a prova é o prefill.

Como o prompt inteiro já é conhecido de antemão, não há necessidade de esperar. O modelo pode processar todos os tokens de entrada ao mesmo tempo. Isso é chamado de **processamento paralelo**. Significa que muitas coisas acontecem juntas em vez de uma após a outra.

Enquanto lê o prompt, o modelo também prepara algumas anotações para depois. Para cada token de entrada, ele calcula e armazena dois dados especiais, chamados de **Key (K)** e **Value (V)**. Todas essas Keys e Values armazenadas juntas formam o [**KV cache**](/blog/kv-cache-em-llms). Não se preocupe agora com o significado exato de Key e Value. Por enquanto, apenas entenda que o KV cache é a memória do modelo sobre o seu prompt. Vamos estudá-lo em detalhes em breve.

Assim, o prefill preenche esse KV cache com as anotações do modelo sobre cada token de entrada. E, ao final do prefill, o modelo produz o primeiro token de saída.

Aqui há um ponto muito importante. **O prefill produz apenas o primeiro token de saída, não a resposta inteira.** Todos os tokens restantes vêm depois, na fase de decode.

**O prefill é compute-bound (limitado por computação).** Ser compute-bound significa que a velocidade é limitada pelos cálculos matemáticos, e por nada mais. Uma [**GPU**](/blog/como-gpu-funciona-deep-learning) é o chip poderoso que executa o modelo. Dentro da GPU existem **unidades matemáticas**, que são as partes que efetivamente fazem as multiplicações. Durante o prefill, essas unidades matemáticas ficam muito ocupadas fazendo cálculos pesados. Em uma GPU de ponta, as unidades matemáticas podem permanecer altamente utilizadas durante o prefill, frequentemente chegando a 90 por cento ou mais em prompts grandes. A GPU é muito bem aproveitada.

Por que o prefill é tão pesado em matemática? Porque, quando muitos tokens são processados juntos, o trabalho se torna uma multiplicação muito grande de grandes tabelas de números. Uma grande tabela de números como essa é chamada de matriz, e multiplicar duas grandes tabelas juntas é exatamente aquilo para o qual as GPUs foram construídas. Por isso, a GPU trabalha perto de sua potência máxima.

Há mais uma coisa importante a saber. Prompts mais longos significam prefill mais longo. Uma pergunta curta parece quase instantânea. Mas, se colarmos um documento enorme para o modelo, o prefill leva mais tempo e esperamos mais antes que a primeira palavra apareça.

Na verdade, parte do trabalho do prefill cresce ainda mais rápido do que o comprimento do prompt. Dentro do modelo existe uma etapa chamada [**attention**](/blog/self-attention-em-transformers), na qual cada token precisa olhar para todos os outros tokens para entender o contexto. Assim, dobrar o tamanho do prompt aproximadamente quadruplica essa parte do trabalho. Para um número concreto, dobrar o prompt de 100 para 200 tokens torna essa parte do trabalho cerca de 4 vezes maior, e não 2 vezes. Isso significa que prompts muito longos podem parecer lentos antes que a primeira palavra apareça. Pense em uma imagem simples: em uma sala com 10 pessoas, todos apertarem as mãos de todos é administrável. Mas, em uma sala com 100 pessoas, o número de apertos de mão explode. Quanto maior a sala — ou seja, quanto mais longo o prompt —, muito mais rápido o trabalho se acumula.

Essa espera antes da primeira palavra é tão importante que tem seu próprio nome, que aprenderemos na seção de métricas. Por enquanto, guarde esta frase simples:

> Prefill mais rápido significa ver o primeiro token mais cedo.

Agora que entendemos o prefill, vamos passar para o decode.

## Decode explicado em palavras simples

**Decode é a fase em que o modelo gera os tokens de saída um de cada vez, reutilizando o KV cache que o prefill preparou.**

Vamos continuar nosso exemplo da prova. Ler a folha de questões foi o prefill. Agora o estudante começa a escrever a resposta, palavra por palavra. Ele escreve uma palavra, pensa sobre ela, depois escreve a próxima palavra, e assim por diante. Essa escrita lenta, palavra por palavra, é o decode.

No decode, o modelo gera apenas um novo token por etapa. Depois, ele alimenta esse token de volta para si mesmo para ajudar a produzir o próximo token. Como cada novo token depende do token recém-produzido, os tokens precisam vir estritamente um após o outro. Isso é chamado de geração [**autorregressiva**](/blog/modelos-autorregressivos-ia). Em palavras simples, o modelo continua alimentando sua própria saída de volta como nova entrada.

Portanto, o decode é sequencial. Ele não pode processar todos os tokens de saída de uma vez da mesma forma que o prefill processa todos os tokens de entrada de uma vez. Cada token precisa esperar pelo anterior.

Agora vem a parte inteligente. Em cada etapa de decode, o modelo não relê nem reprocessa todo o seu prompt novamente. Isso seria muito lento e um grande desperdício. Em vez disso, ele lê o KV cache, que é a memória que o prefill já preparou. Ele calcula a Key e o Value apenas para o único token novo, lê todas as Keys e Values antigas do cache, produz o próximo token e, em seguida, anexa a Key e o Value do novo token ao cache.

Assim, a cada etapa de decode, o cache cresce exatamente em uma entrada.

**O decode é memory-bandwidth-bound (limitado por largura de banda de memória).** Isso é o oposto do prefill. A velocidade do decode é limitada pela rapidez com que os dados conseguem ser movidos da memória da GPU para as suas unidades matemáticas, e não pela matemática em si.

Vamos entender o porquê, um pequeno passo de cada vez.

No decode, apenas um token é processado por etapa. Assim, em vez de multiplicar duas grandes tabelas juntas como o prefill faz, o decode multiplica a grande tabela por uma única linha fina de números, que representa o único token novo. Uma linha fina como essa é chamada de vetor. Portanto, a matemática para um único token é minúscula.

Porém, para produzir até mesmo esse único token, a GPU ainda precisa ler todos os pesos do modelo inteiro e todo o KV cache crescente a partir de sua memória. Lembre-se de que os pesos são enormes, então há uma grande quantidade de dados para mover. **Largura de banda de memória** (memory bandwidth) é a velocidade com que os dados podem ser transferidos da memória da GPU. Aqui está o fato essencial para guardar: dentro de uma GPU, fazer a matemática é muito rápido, mas buscar uma grande quantidade de dados da sua memória é comparativamente lento.

Logo, a GPU passa a maior parte do tempo esperando os dados chegarem, e suas unidades matemáticas ficam praticamente ociosas. Durante o decode, as unidades matemáticas de uma GPU de ponta podem ficar apenas cerca de 20 a 40 por cento ocupadas para uma única requisição.

Aqui vai uma analogia simples. Pense em um chef que precisa ir até uma despensa gigante, pegar um único ingrediente, voltar, picá-lo e repetir o processo — um ingrediente por viagem. O trajeto de ida e volta (mover dados da memória) leva muito mais tempo do que picar (a matemática minúscula). As facas (as unidades matemáticas da GPU) ficam sem uso na maior parte do tempo.

Portanto, o prefill mantém a GPU ocupada com matemática, enquanto o decode mantém a GPU esperando pela memória.

Há mais um ponto interessante. Para uma requisição típica, o prefill costuma terminar em uma fração de segundo, mas o decode pode rodar por vários segundos, porque produz muitos tokens um após o outro. Assim, o decode normalmente consome a maior parte do tempo total, mesmo usando apenas uma pequena fração do poder matemático da GPU. É exatamente por isso que tantas otimizações concentram-se na fase de decode.

Guarde esta frase simples:

> Decode mais rápido significa ver o restante da resposta mais rapidamente.

Agora entendemos tanto o prefill quanto o decode. Vamos visualizá-los juntos.

## Um diagrama das duas fases e do fluxo do KV cache

Vamos ver um diagrama limpo de como uma requisição flui pelo prefill e depois pelo decode.

```text
PROMPT DE ENTRADA (por exemplo, 1.000 tokens)
        |
        v
+---------------------------------+
|   PREFILL  (uma grande etapa)   |
|  - lê TODOS os tokens de        |
|    entrada em paralelo          |
|  - escreve o KV cache           |
|  - computação da GPU muito      |
|    ocupada                      |
+---------------------------------+
        |
        | produz o PRIMEIRO token de saída
        v
+---------------------------------+        +---------------------+
|   DECODE  (várias etapas curtas)| <----> |      KV CACHE       |
|  - um token por etapa           |   lê   |  (a memória de      |
|  - lê o KV cache                |   e    |   todos os tokens   |
|  - anexa uma nova entrada       | cresce |   até o momento)    |
|  - GPU quase sempre esperando   |        +---------------------+
|    pela memória                 |
+---------------------------------+
        |
        | token 2, token 3, token 4, ... token N
        v
   RESPOSTA COMPLETA
```

Aqui podemos ver a linha do tempo claramente. Existe exatamente uma passagem de prefill e, depois, várias etapas de decode. Se a sua resposta tiver 200 tokens, isso significa 1 passagem de prefill mais 200 etapas sequenciais de decode. O KV cache é escrito uma vez pelo prefill e, depois, é lido e estendido por cada etapa de decode.

É assim que as duas fases trabalham juntas.

**Planejando sua transição para a área de IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com dedicação você pode migrar para funções como:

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

## O KV cache como a ponte entre as duas fases

O KV cache é a ponte que conecta o prefill e o decode. Portanto, precisamos entendê-lo bem.

Vamos entender primeiro o problema que ele resolve.

Dentro do modelo, para produzir o próximo token, o modelo precisa olhar para trás para todos os tokens anteriores. Para cada token, o modelo calcula três coisas: uma [**Query (Q)**, uma **Key (K)** e um **Value (V)**](https://outcomeschool.com/blog/math-behind-attention-qkv). O novo token compara sua Query com as Keys de todos os tokens anteriores e, então, mistura seus Values para decidir o que dizer a seguir.

Aqui está a observação fundamental. A Key e o Value de um token passado nunca mudam depois de calculados. Eles não dependem dos tokens que vêm depois. Assim, em vez de calculá-los repetidamente em cada etapa, podemos calculá-los uma única vez e armazená-los. Esse armazenamento de Keys e Values é o KV cache.

**O KV cache armazena apenas as Keys e os Values dos tokens passados. Ele não armazena as Queries.** A Query é calculada na hora para o token atual em cada etapa, portanto não há necessidade de armazená-la.

Agora, vamos ver por que isso importa tanto com um pequeno passo a passo numérico. Para facilitar o entendimento, pense em uma entrada no cache como a Key e o Value armazenados de um token.

Suponha que o prefill já tenha processado um prompt de 3 tokens. Assim, o KV cache já tem 3 entradas. Agora o decode começa.

**Etapa 1:** O modelo pega a entrada do primeiro token de saída, calcula sua Key e seu Value e lê as 3 entradas em cache para olhar para trás. Ele produz o token 4. Depois, anexa a Key e o Value do token 4 ao cache. O cache agora tem 4 entradas.

**Etapa 2:** O modelo pega o token 4, calcula sua Key e seu Value e lê as 4 entradas em cache para olhar para trás. Ele produz o token 5. Depois, anexa a Key e o Value do token 5 ao cache. O cache agora tem 5 entradas.

**Etapa 3:** O modelo pega o token 5, calcula sua Key e seu Value e lê as 5 entradas em cache para olhar para trás. Ele produz o token 6. Depois, anexa a Key e o Value do token 6 ao cache. O cache agora tem 6 entradas.

Vamos visualizar como o cache cresce ao longo dessas etapas.

```text
Após o prefill  |P1|P2|P3|           ->  cache tem 3 entradas
Decode etapa 1  |P1|P2|P3|T4|        ->  anexa T4, agora 4 entradas
Decode etapa 2  |P1|P2|P3|T4|T5|     ->  anexa T5, agora 5 entradas
Decode etapa 3  |P1|P2|P3|T4|T5|T6|  ->  anexa T6, agora 6 entradas
```

Aqui, as caixas P1, P2 e P3 são os tokens do prompt escritos pelo prefill, e T4, T5 e T6 são anexados pelo decode, uma caixa por etapa.

Podemos notar o padrão. Em cada etapa, o modelo calcula a Key e o Value de apenas um token novo. Ele lê todas as Keys e Values antigas do cache em vez de calculá-las novamente. E o cache cresce exatamente em uma entrada por etapa.

**Nota:** Sem o KV cache, cada etapa de decode recalcularia do zero as Keys e os Values de todos os tokens anteriores. Como a etapa N refaz o trabalho de todos os N tokens anteriores, o trabalho total somado ao longo de toda a resposta cresce aproximadamente com o quadrado do comprimento, o que é muito lento. O KV cache reduz isso de modo que a Key e o Value de cada token sejam calculados exatamente uma vez. É por isso que o KV cache não é apenas uma pequena otimização: sem ele, o decode seria muito mais lento.

Mas há um porém. O KV cache continua crescendo. Ele começa com o tamanho do prompt após o prefill e cresce em uma entrada para cada token gerado. Ele também cresce com o número de usuários atendidos simultaneamente, pois cada usuário precisa do seu próprio cache. Em casos extremos, como contextos muito longos combinados com muitos usuários concorrentes, o KV cache total pode até ultrapassar o tamanho dos pesos do modelo e lotar a memória da GPU. Esse cache em crescimento constante é o motivo pelo qual existem muitas das otimizações que veremos adiante. É também por isso que existe toda uma família de técnicas de [Compressão de KV Cache](https://outcomeschool.com/blog/kv-cache-compression) para encolher o próprio cache.

É assim que o KV cache funciona como a ponte entre prefill e decode.

Para dominar o KV Cache, as matrizes Q, K e V e construir um Large Language Model (LLM) do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Tabela comparativa: Prefill vs Decode

Vamos tabular as diferenças entre Prefill e Decode para facilitar a compreensão.

| Aspecto | Prefill | Decode |
| --- | --- | --- |
| O que faz | Processa todo o prompt de entrada | Gera os tokens de saída um por um |
| Paralelismo | Paralelo (todos os tokens do prompt de uma vez) | Sequencial (um token por vez) |
| Etapas | Uma grande etapa | Muitas etapas pequenas (N etapas) |
| Formato da matemática | Grande tabela multiplicada por grande tabela | Grande tabela multiplicada por um vetor fino |
| Gargalo | Compute-bound (limitado pela velocidade matemática) | Memory-bandwidth-bound (limitado pela movimentação de dados) |
| Utilização da GPU | Alta (unidades matemáticas ocupadas, podendo chegar a 90% ou mais) | Baixa (unidades matemáticas quase sempre ociosas, cerca de 20% a 40%) |
| Ação no KV cache | Escreve o cache | Lê e estende o cache |
| Métrica de latência | Time To First Token (TTFT) | Time Per Output Token (TPOT) |
| Fator de custo | Cresce com o comprimento do prompt | Transfere todos os pesos mais o KV cache a cada etapa |

Essa tabela resume toda a história. Prefill e decode são imagens espelhadas um do outro.

## Por que essa divisão importa: compute-bound vs memory-bound

Agora a pergunta é: por que nos importamos tanto com essa divisão em duas fases?

A resposta é que as duas fases têm gargalos opostos, e quase toda otimização nasce desse único fato. Um **gargalo** (bottleneck) é a parte lenta que segura todo o processo, como o gargalo estreito de uma garrafa que limita a velocidade com que a água sai.

**O prefill é compute-bound.** Ele faz matemática pesada em muitos tokens ao mesmo tempo, mantendo as unidades matemáticas da GPU muito ocupadas. O trabalho vira multiplicação de tabela grande por tabela grande, algo que as GPUs adoram.

**O decode é memory-bandwidth-bound.** Ele faz matemática minúscula em um único token, mas precisa transferir o modelo inteiro mais o KV cache crescente da memória a cada etapa. Por isso, a GPU passa a maior parte do tempo esperando pela memória, e as unidades matemáticas ficam ociosas.

Aqui vai uma maneira simples de lembrar a diferença. O prefill é como um chef picando uma pilha inteira de legumes de uma vez, com as mãos totalmente ocupadas. O decode é como empratar um prato pronto de cada vez tendo que caminhar até a geladeira para cada prato — as idas à geladeira são a parte lenta, não o empratamento.

Vamos colocar as duas fases lado a lado.

```text
PREFILL (compute-bound)             DECODE (memory-bound)
muitos tokens processados juntos    um token processado por vez

Unidades da GPU: [#########-]       Unidades da GPU: [##--------]
  cerca de 90% ocupadas               cerca de 20% a 40% ocupadas

limitado por: fazer a MATEMÁTICA    limitado por: MOVER DADOS
                                    (pesos do modelo + KV cache)
```

Aqui podemos ver o espelhamento com clareza. O prefill mantém as unidades matemáticas quase cheias, enquanto o decode as deixa em grande parte ociosas, esperando pela memória.

Essa única diferença explica duas coisas enormes.

Primeiro, explica por que prompts longos nos fazem esperar mais antes de a resposta começar. Prompts longos significam mais matemática no prefill.

Segundo, explica por que conseguimos atender muitos usuários ao mesmo tempo durante o decode sem muito custo extra. Como uma única etapa de decode mal usa a matemática da GPU, podemos executar as etapas de decode de vários usuários juntas. Veremos essa ideia, chamada de batching, na seção de otimizações.

Como as duas fases querem coisas diferentes do hardware, alguns sistemas de serving chegam a executar prefill e decode em GPUs separadas. Também vamos cobrir isso.

## As métricas principais: TTFT, TPOT, throughput e latência ponta a ponta

Para otimizar qualquer coisa, primeiro precisamos medi-la. Existem algumas métricas principais, e cada uma delas mapeia de forma limpa para uma fase. Assim, esta seção amarra tudo o que vimos.

**TTFT (Time To First Token)** é o tempo desde o envio da sua requisição até o aparecimento do primeiríssimo token de saída. Ele é determinado principalmente pelo prefill, porque o prefill precisa terminar antes que o primeiro token possa ser produzido. De forma aproximada, o TTFT é o tempo de prefill mais uma etapa de decode. Portanto, prompts mais longos significam TTFT maior. Em palavras simples, TTFT é a rapidez com que a resposta começa a aparecer.

**TPOT (Time Per Output Token)** é o tempo médio para produzir cada token depois do primeiro. Ele também é chamado de **ITL (Inter-Token Latency)**, que significa o intervalo de tempo entre dois tokens. O TPOT é determinado pelo decode, porque o decode produz esses tokens um de cada vez. Em palavras simples, TPOT é a velocidade de digitação da resposta depois que ela começou. Para ter intuição, um TPOT de 50 milissegundos significa 20 tokens por segundo, e um TPOT de 25 milissegundos significa 40 tokens por segundo. Assim, reduzir o TPOT pela metade dobra a velocidade de streaming que cada usuário percebe.

**Nota:** Para uma única requisição, você pode tratar TPOT e ITL como a mesma ideia, isto é, o intervalo por token. Entre muitas requisições, eles são medidos de maneira ligeiramente diferente, mas para fins de entendimento significam a mesma coisa.

**Throughput** é o número total de tokens gerados por segundo considerando todos os usuários atendidos ao mesmo tempo. Essa é uma métrica do sistema como um todo, não de um único usuário. Em palavras simples, throughput é quantos usuários o servidor consegue atender simultaneamente. O batching, que significa executar muitas requisições juntas na GPU, aumenta o throughput. O grupo de requisições executado em conjunto é chamado de **batch**, e o número de requisições dentro dele é o **batch size**.

**Latência ponta a ponta (End-to-end latency)** é o tempo total desde o envio da requisição até o recebimento do token final. Podemos construir uma intuição para ela com uma fórmula simples:

```text
Latência ponta a ponta = TTFT + (número de tokens de saída - 1) x TPOT
```

Aqui, o primeiro token já está contabilizado dentro do TTFT, motivo pelo qual usamos o número de tokens de saída menos um. Primeiro o prompt é processado (TTFT) e, depois, cada token de saída restante adiciona um TPOT.

Vamos fazer um exemplo rápido com números. Suponha que o TTFT seja 400 milissegundos, a resposta tenha 200 tokens e o TPOT seja de 25 milissegundos por token. A resposta tem 200 tokens, mas o primeiro token já entrou no TTFT, então restam 199 tokens, cada um levando 25 milissegundos. Assim, a latência ponta a ponta é aproximadamente 400 milissegundos mais 199 multiplicado por 25 milissegundos, o que dá cerca de 5,4 segundos.

Vamos visualizar essa linha do tempo.

```text
requisição
  enviada
    |
    v
    |<------ TTFT ----->|  TPOT  |  TPOT  |  TPOT  |  ...  |  TPOT  |
    | prefill + token 1 | token 2| token 3| token 4|  ...  | token N|

Latência ponta a ponta  =  TTFT  +  (N - 1) x TPOT
```

Aqui podemos ver que o TTFT cobre tudo até o primeiro token e, depois, cada token seguinte chega separado por um TPOT. Assim, a resposta começa após o TTFT e então flui em streaming na velocidade do TPOT.

Além disso, precisamos entender um trade-off central. TTFT e TPOT são latências por usuário, nas quais menor é melhor. Throughput é uma métrica de sistema, na qual maior é melhor. Elas puxam em direções opostas. Batches maiores empurram mais tokens por segundo pela GPU (maior throughput), mas fazem cada usuário esperar mais (TTFT e TPOT piores). Batches menores parecem mais ágeis, mas desperdiçam capacidade da GPU. Ajustamos o batch size de acordo com o nosso caso de uso. Um chatbot quer TTFT baixo e TPOT baixo, enquanto um job em lote de sumarização de documentos quer alto throughput.

Agora sabemos qual métrica pertence a cada fase. O prefill comanda o TTFT. O decode comanda o TPOT e o throughput. Por isso, ao otimizar, sempre perguntamos qual métrica estamos tentando melhorar.

Se quiser se aprofundar em Métricas de Performance de Inferência em LLMs, Análise de Gargalos de Inferência em LLMs e Deploy e Serving de Modelos, cobrimos isso de ponta a ponta no nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Técnicas de otimização mapeadas para cada fase

Agora é hora de aprender as principais técnicas de otimização. O mais interessante é que cada uma delas mira uma fase específica. Vamos explicar em palavras simples o que cada técnica faz e qual fase ou métrica ela melhora.

### KV cache (a base, mira o decode)

Já aprendemos esta. O KV cache armazena as Keys e os Values de todos os tokens passados para que cada etapa de decode trabalhe apenas no único token novo. É isso que torna o decode rápido em primeiro lugar. Porém, o cache cresce a cada token e enche a memória da GPU, que é exatamente o motivo pelo qual todas as outras técnicas abaixo existem para gerenciá-lo.

### Continuous batching (mira o throughput)

Vamos primeiro ver a abordagem antiga e o seu problema.

Na abordagem antiga, chamada de static batching (batching estático), o servidor agrupa várias requisições juntas e depois espera a mais lenta do grupo terminar antes de iniciar o próximo grupo. O problema dessa abordagem é que requisições curtas terminam cedo e seus espaços ficam vazios, desperdiçando a GPU. Vamos ver como a próxima abordagem resolve isso.

O [**Continuous batching**](/blog/continuous-batching-em-llms) toma a decisão de agrupamento a cada única etapa de decode, em vez de uma vez por grupo. No instante em que uma requisição termina, seu espaço é liberado e uma requisição que estava na fila entra no batch já na etapa seguinte. Assim, o batch permanece cheio e a GPU permanece ocupada.

Vamos visualizar a diferença.

```text
STATIC BATCHING  (espaços finalizados ficam vazios -> GPU desperdiçada)
  slot 1: R1=====                  (ocioso, desperdiçado) .........
  slot 2: R2==========================
  slot 3: R3==========       (ocioso, desperdiçado) ...............
          |------- todo o batch espera pela mais lenta ------------|

CONTINUOUS BATCHING  (espaço finalizado é preenchido na hora -> GPU ocupada)
  slot 1: R1=====R4====================
  slot 2: R2==========================
  slot 3: R3==========R5================
          (R4 entra no instante em que R1 termina, R5 entra quando R3 termina)
```

Aqui podemos ver que o static batching deixa espaços vazios quando requisições curtas terminam cedo, enquanto o continuous batching preenche esses espaços imediatamente.

Aqui vai uma analogia simples. É como um táxi compartilhado que, no momento em que um passageiro desce, pega imediatamente a próxima pessoa esperando na calçada, em vez de ficar rodando vazio até a viagem de todos acabar. O táxi nunca circula com assentos vazios.

O continuous batching normalmente proporciona um grande salto de throughput em comparação à antiga abordagem estática.

### Chunked prefill (mira a fluidez do streaming para outros usuários)

Vamos ver o problema primeiro. O prefill de um prompt muito longo roda como uma única etapa gigante. Enquanto essa etapa gigante está em execução, ela monopoliza a GPU e congela o streaming de tokens de outros usuários que já estão na fase de decode. Como resultado, as respostas deles engasgam.

O **Chunked prefill** divide o prefill de um prompt longo em vários pedaços menores (chunks) em vez de uma única etapa gigante. O modelo então encaixa pequenas etapas de decode entre esses chunks. Dessa forma, nenhum prefill longo trava todo mundo. Isso protege o streaming de tokens dos demais usuários para que suas respostas não engasguem. Como bônus, misturar prefill pesado em computação com decode pesado em memória no mesmo batch aproveita melhor o hardware.

Vamos visualizar isso.

```text
SEM chunked prefill:
  prompt longo:   [============== UM GRANDE PREFILL ==============]
  outros usuários: tok ...... (congelado, engasgando) ...... tok

COM chunked prefill:
  prompt longo:   [chunk 1][chunk 2][chunk 3][chunk 4][chunk 5]
  outros usuários: tok   tok   tok   tok   tok   tok
                      ^ uma etapa de decode entra entre os chunks
```

Aqui podemos ver que um prefill gigante congela os outros usuários, enquanto o chunked prefill permite que seus tokens continuem fluindo entre os chunks.

Aqui vai uma analogia simples. É como um chef com um único fogão. Se um cliente pede um banquete enorme, cozinhar tudo de uma vez paralisa a comida de todas as outras mesas. Em vez disso, o chef cozinha o banquete em pequenas porções, encaixando os pratos individuais rápidos nos intervalos, para que o prato de ninguém esfrie.

**Nota:** O chunked prefill protege principalmente as respostas em andamento contra travamentos. Ele não altera o total de matemática necessária, portanto por si só não torna o prefill mais rápido.

### Prefix caching, também chamado de prompt caching (mira o prefill e o TTFT)

Muitas requisições começam com o mesmo trecho inicial longo. Por exemplo, as mesmas instruções fixas de sistema (System Prompt), o mesmo documento usado como base para uma pergunta ou os mesmos turnos anteriores de uma conversa. Esse começo compartilhado é chamado de **prefixo** (prefix).

O [**Prefix caching**](/blog/prompt-caching-como-funciona) reutiliza o KV cache desse prefixo compartilhado entre requisições. O prefill dessa parte compartilhada é calculado uma única vez e depois reutilizado, em vez de ser recalculado para cada requisição. Assim, ele pula trabalho redundante e encurta o TTFT.

Aqui vai uma analogia simples. É como um professor que escreve as mesmas instruções longas no quadro no início de toda aula. Em vez de reescrevê-las toda vez, o professor guarda uma foto do quadro e a reutiliza, gastando o tempo economizado apenas na nova pergunta de cada aluno.

Em produção, isso pode gerar taxas altíssimas de acerto de cache (cache hit rate) e grandes economias de custo em prompts repetidos. Uma alta taxa de acerto de cache significa que a maioria das requisições encontrou seu início compartilhado já armazenado e pronto, evitando esse trabalho. **Nota:** O prefix caching só ajuda quando as requisições realmente compartilham um começo em comum. Se não houver prefixo compartilhado, o sistema recorre ao prefill completo.

### Disaggregated serving, também chamado de separação prefill-decode (mira tanto TTFT quanto TPOT)

Aprendemos que o prefill é compute-bound e o decode é memory-bandwidth-bound. Quando uma única GPU faz ambos, uma rajada pesada de prefill trava os decodes em andamento de outros usuários, e não conseguimos ajustar cada fase separadamente.

O [**Disaggregated serving**](/blog/desagregacao-prefill-decode-llms) executa o prefill em um pool de GPUs e o decode em outro pool de GPUs. Um pool significa simplesmente um grupo de GPUs trabalhando juntas. O KV cache produzido pela GPU de prefill é transferido por um link rápido para a GPU de decode. Agora cada pool é configurado para o seu próprio gargalo, e cada um pode atingir sua meta de latência de forma independente.

Vamos visualizar os dois pools.

```text
            POOL DE PREFILL                            POOL DE DECODE
   +-------------------------------+          +-------------------------------+
   | GPUs ajustadas para matemática|          | GPUs ajustadas para memória   |
   | pesada (compute-bound)        | KV cache | rápida (memory-bound)         |
   |                               | =======> |                               |
   | lê o prompt, escreve o        |link ráp. | lê o cache, faz streaming da  |
   | KV cache e gera o             |          | resposta token por token      |
   | primeiro token                |          |                               |
   +-------------------------------+          +-------------------------------+
```

Aqui podemos ver que o pool de prefill constrói o KV cache e o passa por um link rápido para o pool de decode, e cada pool é ajustado para o seu próprio gargalo.

Aqui vai uma analogia simples. É como um restaurante que coloca a cozinha pesada de pré-preparo em uma sala e a linha contínua de empratamento e serviço em outra. Cada sala tem equipe e equipamentos para o seu tipo de trabalho, e a comida pré-preparada (o KV cache) passa de uma para a outra, de modo que nenhuma atrapalha o ritmo da outra.

**Nota:** A desagregação não é gratuita. Ela adiciona o custo de mover o KV cache pela rede e duplica o modelo entre os pools. Ela compensa principalmente em grande escala, quando precisamos atingir metas rígidas de TTFT e TPOT ao mesmo tempo. Para configurações menores, continuous batching somado a chunked prefill em uma única GPU costuma ser suficiente.

O sistema de serving SGLang oferece suporte a essa desagregação de prefill-decode, além de chunked prefill e prefix caching. Temos um artigo detalhado sobre [como funciona o SGLang](/blog/como-funciona-sglang) que cobre esses recursos em profundidade. O [TensorRT-LLM](/blog/como-funciona-tensorrt-llm) também suporta chunked prefill, fatiando um prompt longo para que ele nunca bloqueie as etapas de decode dos outros usuários.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

### Speculative decoding (mira o decode e o TPOT)

Esta técnica é engenhosa e funciona justamente porque o decode é limitado pela memória.

O [**Speculative decoding**](/blog/speculative-decoding-em-llms) usa um modelo pequeno e rápido, chamado de modelo rascunho (draft model), para chutar os próximos vários tokens a um custo baixo. Em seguida, o modelo grande, chamado de modelo alvo (target model), verifica todos esses palpites em uma única passagem paralela. Os palpites corretos são mantidos. O primeiro palpite errado e tudo o que vem depois dele são descartados e corrigidos pelo modelo grande.

Por que isso ajuda? Porque, como o decode é memory-bound, os pesos do modelo grande precisam ser lidos da memória de qualquer jeito. Verificar 5 tokens sugeridos de uma vez move quase a mesma quantidade de dados da memória que produzir 1 token. Assim, cada palpite correto sai praticamente de graça. Isso transforma um processo lento, um por vez, em um processo paralelo mais rápido.

Vamos visualizar uma rodada de speculative decoding.

```text
Modelo rascunho (pequeno, rápido) propõe 5 tokens em uma passagem barata:
        g1   g2   g3   g4   g5

Modelo alvo (grande) verifica TODOS eles em UMA passagem paralela:
        ok   ok   ok   X    -
                       ^
                       primeiro palpite errado: corrigido pelo modelo grande,
                       g5 é descartado

Resultado: 3 palpites aceitos + 1 correção, por cerca do custo de 1 etapa normal
```

Aqui podemos ver que o modelo grande aceita os palpites corretos e corrige o primeiro erro em uma única passagem, gerando vários tokens pelo custo aproximado de um.

Aqui vai uma analogia simples. Um assistente júnior rápido tenta adivinhar as próximas palavras da frase do chefe, e o chefe lê o palpite inteiro em um único olhar, concordando com a parte certa ou corrigindo o primeiro erro. Conferir um palpite é muito mais rápido do que compor do zero.

**Muito importante:** O speculative decoding é projetado para preservar a qualidade de saída do modelo, alterando apenas a velocidade. Quando o modelo escolhe sempre o token mais provável, os tokens são exatamente os mesmos que o modelo grande produziria sozinho. Quando o modelo [escolhe tokens com alguma aleatoriedade](/blog/temperatura-em-llms-como-funciona), a saída é sorteada exatamente da mesma distribuição de probabilidades que o modelo grande usa, então a qualidade é preservada mesmo que a redação exata varie de uma execução para outra. Os ganhos típicos de velocidade ficam em torno de 2 a 3 vezes no decode, dependendo da frequência com que os palpites do modelo pequeno são aceitos.

O modelo rascunho não é a única forma de fazer esses palpites. Temos um artigo detalhado sobre o [Medusa](https://outcomeschool.com/blog/decoding-medusa), que explica como cabeças extras no próprio modelo grande adivinham os próximos tokens; um sobre o [EAGLE](https://outcomeschool.com/blog/decoding-eagle), que faz o rascunho no nível interno de features do modelo para aumentar a taxa de aceitação; e um sobre [N-gram Speculation](https://outcomeschool.com/blog/n-gram-speculation-in-llms), que dispensa totalmente um modelo de rascunho e simplesmente copia os palpites diretamente do prompt.

### PagedAttention (mira a eficiência de memória do KV cache)

Vamos ver o problema primeiro. Em um sistema ingênuo, o KV cache de cada requisição é armazenado como um único grande bloco contínuo de memória, dimensionado para a resposta mais longa possível. O problema dessa abordagem é que a maior parte desse espaço reservado permanece vazia e desperdiçada. Esse desperdício pode ser enorme.

O [**PagedAttention**](/blog/paged-attention-em-llms) armazena o KV cache em pequenos blocos de tamanho fixo, normalmente de 16 tokens cada, que podem ficar espalhados em qualquer lugar da memória da GPU, em vez de um único bloco contínuo por requisição. Uma pequena tabela, chamada de tabela de blocos (block table), registra quais blocos espalhados pertencem a qual requisição. Um novo bloco só é adicionado quando a sequência realmente cresce.

Vamos visualizar a diferença.

```text
SEM paginação (um grande bloco contíguo reservado antecipadamente):
  Requisição A: [usado][usado][usado][------ reservado mas vazio ------]
  Requisição B: [usado][usado][--------- reservado mas vazio ---------]
                espaço vazio desperdiçado fica sem uso em cada bloco

COM paginação (pequenos blocos de tamanho fixo, alocados só quando necessários):
  Requisição A -> bloco 7, bloco 2, bloco 9     (espalhados em qualquer lugar)
  Requisição B -> bloco 4, bloco 1
  uma tabela de blocos lembra quais blocos pertencem a cada requisição
  prefixo compartilhado? duas requisições podem apontar para o MESMO bloco
```

Aqui podemos ver que a abordagem contígua reserva um bloco grande e desperdiça a parte vazia, enquanto a paginação entrega blocos pequenos apenas conforme a sequência cresce.

Isso pega emprestado um truque antigo e comprovado da computação, chamado paginação (paging), no qual a memória é entregue em pequenos pedaços iguais apenas quando realmente são necessários.

Aqui vai uma analogia simples. Em vez de exigir um grande estacionamento vazio para a bagagem de cada carro, o manobrista usa vários pequenos armários numerados espalhados pelo prédio e guarda um bilhete indicando quais armários pertencem a quem. Nenhum espaço é desperdiçado em vagas vazias reservadas. E, se duas pessoas tiverem bagagens idênticas (um prefixo compartilhado), elas podem simplesmente compartilhar o mesmo armário.

O PagedAttention praticamente elimina a memória desperdiçada, permite encaixar batches maiores e aumenta o throughput. Ele também é a base que torna o prefix caching possível, pois blocos de prefixo compartilhado podem simplesmente apontar para o mesmo bloco físico.

**Nota:** O PagedAttention é o layout de memória que evita desperdício, enquanto o prefix caching é a reutilização de KV já calculado entre requisições. São ideias distintas, mas o PagedAttention é o que torna possível o compartilhamento de blocos do prefix caching.

O PagedAttention foi introduzido pelo sistema de serving vLLM. Temos um artigo detalhado sobre [como funciona o vLLM](/blog/como-funciona-vllm) que cobre isso de ponta a ponta.

### Um mapa rápido de qual técnica ajuda qual fase

Vamos tabular essas técnicas e a fase ou métrica que elas miram para facilitar o seu entendimento.

| Técnica | Alvo principal | O que melhora |
| --- | --- | --- |
| KV cache | Decode | Torna o decode rápido ao evitar recálculos |
| Continuous batching | Ambas as fases | Throughput (mais usuários atendidos juntos) |
| Chunked prefill | Fluidez de serving para outros usuários | Impede que prefills longos travem o streaming em andamento (protege o ITL dos outros) |
| Prefix caching | Prefill | TTFT (pula processamento redundante de prompt) |
| Disaggregated serving | Ambas as fases | TTFT e TPOT de forma independente, em escala |
| Speculative decoding | Decode | TPOT (geração mais rápida de tokens) |
| PagedAttention | Memória do KV cache | Throughput (batches maiores, menos desperdício) |

Essa tabela é um mapa mental prático. Quando queremos uma primeira palavra mais rápida, olhamos para o lado do prefill. Quando queremos streaming mais rápido ou mais usuários ao mesmo tempo, olhamos para o lado do decode.

## Conclusão

Agora vamos recapitular tudo em uma linha do tempo simples.

Um LLM responde em duas fases. O **Prefill** lê todo o seu prompt em uma única passagem paralela, preenche o KV cache e produz o primeiro token. Ele é compute-bound e define o TTFT, que é a rapidez com que a resposta começa. Em seguida, o **Decode** gera o restante da resposta um token por vez, lendo e estendendo o KV cache a cada etapa. Ele é memory-bandwidth-bound e define o TPOT, que é a rapidez com que a resposta flui em streaming.

O **KV cache** é a ponte entre as duas fases. O prefill o escreve e o decode o lê e o faz crescer. Ele nos poupa de recalcular o passado a cada etapa, mas cresce a cada token e ocupa memória da GPU.

Como as duas fases têm gargalos opostos, cada otimização mira um deles. Continuous batching e PagedAttention aumentam o throughput. Prefix caching e chunked prefill ajudam o prefill e mantêm o streaming suave. Speculative decoding acelera o decode. Disaggregated serving separa as duas fases para que cada uma possa atingir sua própria meta.

Cada uma dessas técnicas de otimização possui seu próprio mergulho profundo dedicado, reunido em nosso artigo de [Otimização de Inferência em LLMs](/blog/otimizacao-de-inferencia-em-llms).

Isso foi tudo sobre Prefill vs Decode.

## Perguntas Frequentes

### Prefill e decode usam modelos diferentes?

Não. Ambas as fases usam exatamente o mesmo modelo com os mesmos pesos. Apenas a maneira como as duas fases trabalham é diferente. O prefill lê o prompt inteiro em uma passagem paralela, enquanto o decode escreve a resposta um token por vez, e essa pequena diferença muda tudo em relação aos seus gargalos.

### Por que o decode consome a maior parte do tempo total de resposta?

O decode consome a maior parte do tempo porque produz muitos tokens um após o outro. Em uma requisição típica, o prefill frequentemente termina em uma fração de segundo, mas o decode pode levar vários segundos. É por isso que tantas otimizações concentram-se na fase de decode, mesmo que o decode utilize apenas uma pequena fração do poder matemático da GPU.

### O KV cache armazena as Queries também?

Não. O KV cache armazena apenas as Keys e os Values dos tokens passados. A Query é calculada na hora para o token atual em cada etapa, portanto não há necessidade de armazená-la. A Key e o Value de um token passado nunca mudam depois de calculados, razão pela qual podem ser armazenados e reutilizados.

### O speculative decoding reduz a qualidade da saída?

Não. O speculative decoding foi projetado para preservar a qualidade de saída do modelo, mudando apenas a velocidade. Quando o modelo escolhe o token mais provável todas as vezes, os tokens são exatamente os mesmos que o modelo grande produziria sozinho. Com alguma aleatoriedade, a saída é sorteada das mesmas probabilidades, então a qualidade é preservada mesmo que a escolha exata de palavras varie.

### O chunked prefill torna o prefill mais rápido?

Não. O chunked prefill não altera o total de cálculos matemáticos, logo não torna o prefill mais rápido por si só. Ele protege principalmente as respostas em andamento contra travamentos. Ele divide um prefill longo em pedaços menores e encaixa etapas de decode nos intervalos, para que o streaming de tokens de outros usuários não engasgue.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/prefill-vs-decode-llm-inference-optimization).
