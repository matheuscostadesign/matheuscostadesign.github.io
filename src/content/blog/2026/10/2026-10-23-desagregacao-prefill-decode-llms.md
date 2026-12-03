---
title: "Desagregação Prefill-Decode: arquitetura moderna para inferência de LLMs em escala"
description: "A Desagregação Prefill-Decode executa leitura do prompt (prefill) e geração da resposta (decode) em máquinas separadas, cada uma otimizada para sua tarefa."
slug: desagregacao-prefill-decode-llms
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/prefill-decode-disaggregation.webp
imageCaption: "Arquitetura de Desagregação Prefill-Decode separando o processamento de prompts e a geração de tokens em GPUs dedicadas."
comments: true
---

A Desagregação Prefill-Decode (Prefill-Decode Disaggregation) é uma forma de executar um modelo de linguagem grande (LLM) na qual a leitura do prompt (prefill) e a escrita da resposta (decode) acontecem em máquinas separadas, para que cada uma possa ser ajustada especificamente para o seu próprio trabalho.

Neste artigo, vamos aprender sobre a Desagregação Prefill-Decode, uma maneira de rodar um LLM em que a leitura do prompt e a geração da resposta ocorrem em máquinas distintas. Também veremos como um LLM responde a uma requisição em duas fases, o que é o KV Cache, por que as duas fases exigem recursos diferentes do hardware, o que dá errado quando ambas rodam na mesma máquina, como a desagregação resolve isso passo a passo, suas vantagens e desvantagens, além de onde ela funciona bem e onde é exagero.

Vamos abordar os seguintes tópicos:

- Como um LLM responde a uma requisição
- O que é o KV Cache?
- Prefill é intensivo em computação, Decode é intensivo em memória
- O problema quando ambos rodam na mesma GPU
- TTFT vs TPOT
- As abordagens ingênuas e seus problemas
- O que é Desagregação Prefill-Decode?
- Como a Desagregação Prefill-Decode funciona
- Passo a passo de uma requisição
- Vantagens da Desagregação Prefill-Decode
- Desvantagens da Desagregação Prefill-Decode
- Onde funciona bem e onde é exagero
- Serving co-localizado vs desagregado

## Como um LLM responde a uma requisição

Vamos começar do básico.

Um **LLM** (Large Language Model) é um modelo de IA que lê texto e escreve texto. Quando digitamos uma pergunta em um aplicativo de chat, o LLM lê nossa pergunta e escreve uma resposta, um pequeno pedaço por vez.

Esses pequenos pedaços são chamados de [**tokens**](/blog/tokenizacao-em-llms). Um token é uma palavra ou parte de uma palavra. Para facilitar o entendimento, podemos pensar em um token como uma palavra.

Agora, aqui está a parte importante. O LLM não responde a uma requisição de uma só vez. Ele responde em duas fases.

**Fase 1: Prefill**

Na fase de prefill, o LLM lê o prompt completo de uma vez só. O prompt é tudo o que enviamos para o modelo: nossa pergunta, as mensagens anteriores do chat e quaisquer instruções. O modelo processa todos esses tokens juntos de uma única vez e produz o primeiro token da resposta.

Essa fase se chama prefill ("pré-preenchimento") porque o modelo preenche sua memória com o prompt antes de começar a escrever. Veremos essa memória na próxima seção.

**Fase 2: Decode**

Na fase de decode, o LLM escreve a resposta um token por vez. Ele pega tudo o que viu até agora, produz o próximo token, adiciona-o à resposta e repete o processo. Isso continua até que a resposta esteja completa.

É por isso que vemos a resposta aparecendo palavra por palavra em um aplicativo de chat. Cada token é exibido para nós assim que fica pronto. Isso se chama [**streaming**](/blog/token-streaming-em-llms).

Portanto, **Prefill = ler o prompt inteiro de uma vez**, e **Decode = escrever a resposta um token por vez**.

Digamos que nossa pergunta seja "Qual é a capital da Índia?" e a enviemos ao modelo. Na fase de prefill, o modelo lê todas as palavras da pergunta juntas. Na fase de decode, ele escreve "A", depois "capital", depois "da", depois "Índia", depois "é", depois "Nova", depois "Délhi". Um token por passo.

É assim que um LLM responde a uma requisição.

Temos um artigo detalhado sobre [Prefill vs Decode](/blog/prefill-vs-decode-inferencia-llms) que explica essas duas fases em profundidade.

## O que é o KV Cache?

Antes de entrarmos no problema, precisamos conhecer o [KV Cache](/blog/kv-cache-em-llms), porque toda a ideia da desagregação depende dele.

Quando o modelo lê o prompt na fase de prefill, ele realiza muitos cálculos para cada token. Ele descobre como cada token se relaciona com todos os outros tokens. Agora, na fase de decode, para cada novo token, o modelo precisa dessas mesmas informações novamente. Se ele repetir todo o cálculo para cada novo token, ficará muito lento.

É aqui que o KV Cache entra em cena.

**KV Cache é a memória onde o modelo guarda as anotações que fez enquanto lia o prompt, para que não precise ler o prompt novamente a cada novo token.**

Em palavras simples, KV Cache = Anotações.

Digamos que estamos lendo um livro longo para responder a perguntas sobre ele. Se fizermos anotações durante a leitura, poderemos responder a cada pergunta apenas consultando as anotações. Não precisamos reler o livro inteiro para cada pergunta. O KV Cache são exatamente essas anotações.

As letras K e V significam Key (Chave) e Value (Valor). Essas são as duas informações que o modelo armazena para cada token. Não se preocupe, não precisamos ir mais fundo nisso neste artigo. Apenas lembre-se: KV Cache são as anotações que o modelo faz durante o prefill, e ele lê essas anotações durante o decode.

**Nota:** O KV Cache é grande. Para um prompt longo, ele pode ocupar muitos gigabytes de memória. Guarde isso na mente, pois será importante mais adiante.

## Prefill é intensivo em computação, Decode é intensivo em memória

Agora, vamos entender por que essas duas fases são tão diferentes uma da outra.

A melhor maneira de aprender isso é usando um exemplo.

Imagine um chef em uma cozinha. Um cliente entrega uma receita longa de dez páginas.

Primeiro, o chef lê a receita inteira de uma só vez e faz anotações curtas. Isso exige muito raciocínio e concentração, mas pouquíssima movimentação pela cozinha. O chef fica sentado em um só lugar processando muita informação. Essa é a fase de prefill, e as anotações são o KV Cache. Ela exige muito poder cerebral.

Em seguida, o chef começa a cozinhar, passo a passo. Adiciona sal, mexe, espera, adiciona óleo, mexe, espera. Cada passo é pequeno e simples. Mas, para cada passo, o chef anda até a prateleira, olha as anotações, volta e faz uma pequena ação. A maior parte do tempo é gasta indo e voltando da prateleira, e não cozinhando de fato. Essa é a fase de decode. Ela exige pouquíssimo poder cerebral por passo, mas muita movimentação de um lado para o outro.

Agora, vamos mapear isso para a GPU.

Uma [**GPU**](/blog/como-gpu-funciona-deep-learning) é o chip especial que executa o LLM. Ela tem duas partes importantes: as unidades de computação, que fazem a matemática, e a memória, que armazena os dados.

**Prefill é intensivo em computação (compute-heavy).** O modelo processa milhares de tokens do prompt ao mesmo tempo. As unidades de computação ficam totalmente ocupadas fazendo cálculos matemáticos. A GPU trabalha em sua capacidade máxima.

**Decode é intensivo em memória (memory-heavy).** O modelo produz apenas um token por passo. A matemática para um único token é muito pequena. Porém, a cada passo, a GPU precisa ler o modelo inteiro (bilhões de números que o modelo aprendeu, chamados de pesos) e todo o KV Cache da memória. Assim, as unidades de computação ficam ociosas na maior parte do tempo, esperando os dados chegarem da memória.

Portanto, o prefill mantém a computação da GPU ocupada. O decode mantém a memória da GPU ocupada. Eles pressionam duas partes completamente diferentes do mesmo chip.

Em termos simples, o prefill é limitado pela velocidade com que a GPU consegue pensar, e o decode é limitado pela velocidade com que a GPU consegue buscar dados na sua memória.

Essa é a ideia central de todo este artigo. Mantenha-a em mente.

Para aprender Análise de Gargalos de Inferência em LLMs e KV Cache desde o zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O problema quando ambos rodam na mesma GPU

Agora, vamos ver o que acontece na configuração tradicional.

Na configuração tradicional, uma única GPU faz tanto o prefill quanto o decode para cada requisição. Isso é chamado de **serving co-localizado (co-located serving)** porque ambas as fases estão localizadas na mesma GPU.

Digamos que nosso servidor esteja atendendo muitos usuários ao mesmo tempo. Para fazer isso de forma eficiente, a GPU lida com várias requisições juntas de uma vez, em vez de uma por uma. Isso se chama [**batching**](/blog/continuous-batching-em-llms).

Suponha que dez usuários estejam no meio da fase de decode. Suas respostas estão sendo escritas um token por vez. Tudo está fluindo perfeitamente.

Agora, um décimo primeiro usuário envia um prompt muito longo, digamos, um documento de dez mil tokens.

A GPU precisa fazer um grande prefill para esse novo usuário. Esse prefill é pesado em computação e leva bastante tempo, digamos, um segundo inteiro.

Mas aqui está o problema.

Enquanto a GPU está ocupada com esse grande prefill, os outros dez usuários ficam esperando. O próximo token deles não chega. A resposta deles congela por um segundo no meio de uma frase. Depois continua. Então chega outro prompt longo e tudo congela de novo.

Isso se chama **generation stall (travamento de geração)** ou **interferência**. O prefill de um usuário trava o decode de todos os outros.

O tempo de espera que um usuário percebe é chamado de **latência**. Toda vez que um prompt longo chega, a latência de todos os outros dispara.

O inverso também é verdadeiro. Se a GPU estiver ocupada fazendo decode para muitos usuários, o prefill de um novo usuário precisa esperar, e o primeiro token da resposta dele chega atrasado.

Assim, as duas fases ficam disputando a mesma GPU, e ambas saem perdendo.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com esforço você pode migrar para estes cargos:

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School ajuda você a chegar lá.

## TTFT vs TPOT

Para medir esse problema adequadamente, precisamos de dois termos simples.

**TTFT (Time To First Token)** é o tempo desde o momento em que o usuário pressiona Enter até o primeiro token da resposta aparecer na tela. Isso é determinado principalmente pela fase de prefill.

**TPOT (Time Per Output Token)** é o tempo entre um token e o próximo enquanto a resposta está sendo escrita. Isso é determinado pela fase de decode.

Em palavras simples, TTFT é quanto tempo esperamos antes da resposta começar, e TPOT é a fluidez com que a resposta aparece depois que começa.

Por exemplo, digamos que o TTFT seja de 500 milissegundos e o TPOT seja de 30 milissegundos. Isso significa que a resposta começa em meio segundo e, depois disso, cerca de 30 tokens aparecem por segundo.

Para uma boa experiência do usuário, queremos que ambos sejam baixos. Queremos que a resposta comece rápido e flua suavemente.

Porém, no serving co-localizado, se otimizamos um, o outro piora. Se damos prioridade ao prefill, o TTFT melhora, mas o TPOT piora porque o decode fica travando. Se damos prioridade ao decode, o TPOT melhora, mas o TTFT piora porque novos usuários esperam mais tempo.

Precisávamos de uma solução para isso.

## As abordagens ingênuas e seus problemas

**Abordagem 1: Adicionar mais GPUs e deixar cada GPU fazer ambas as fases**

A ideia mais simples é comprar mais GPUs. Cada GPU faz prefill e decode, exatamente como antes, mas agora temos mais delas, então a carga por GPU diminui.

O problema dessa abordagem é que a interferência não desaparece. Cada GPU continua tendo a mesma briga entre prefill e decode lá dentro. Nós apenas fizemos a briga acontecer com menos frequência, a um custo muito alto. Além disso, não podemos ajustar o hardware para uma fase específica, porque toda GPU precisa ser boa em ambas. Vamos ver como a próxima abordagem tenta resolver esse problema.

**Abordagem 2: Chunked prefill (Prefill em blocos)**

Outra ideia é quebrar um prefill longo em pedaços pequenos (chunks) e misturar um pequeno pedaço de prefill com os passos de decode em cada batch. Dessa forma, nenhum prefill isolado bloqueia o decode por muito tempo.

Isso ajuda. É usado em muitos sistemas reais. Mas o problema dessa abordagem é que prefill e decode ainda compartilham a mesma GPU. Cada passo de decode agora carrega um pouco de trabalho extra de prefill, então o TPOT aumenta um pouco para todos. E o prefill leva mais tempo para terminar porque é feito em pedaços, então o TTFT também aumenta. Nós espalhamos a dor em vez de removê-la.

Vamos ver como a próxima abordagem resolve esse problema.

## O que é Desagregação Prefill-Decode?

É aqui que a Desagregação Prefill-Decode entra em ação para resolver o problema.

Vamos quebrar o nome.

**Desagregação Prefill-Decode = Prefill + Decode + Desagregação**

- **Prefill**: a fase em que o modelo lê o prompt.
- **Decode**: a fase em que o modelo escreve a resposta.
- **Desagregação (Disaggregation)**: uma palavra grande que simplesmente significa separar coisas que estavam juntas. Agregação significa juntar. Desagregação significa separar.

Portanto, **Desagregação Prefill-Decode é a técnica de executar a fase de prefill e a fase de decode em GPUs separadas, para que elas nunca disputem o mesmo hardware.**

Em palavras simples, temos um grupo de GPUs cujo único trabalho é ler prompts, e outro grupo de GPUs cujo único trabalho é escrever respostas.

Vamos voltar à nossa cozinha. Em vez de um único chef que lê a receita e também cozinha, agora temos um leitor que lê a receita e faz as anotações, e um cozinheiro que pega as anotações e cozinha. O leitor nunca para de ler para cozinhar. O cozinheiro nunca para de cozinhar para ler. Ambos fazem uma única coisa e a fazem muito bem.

## Como a Desagregação Prefill-Decode funciona

Agora que aprendemos o que é Desagregação Prefill-Decode, é hora de entender como ela funciona.

Existem quatro partes principais nessa arquitetura.

**Roteador (Router)**: É um pequeno programa que recebe cada requisição e decide qual worker de prefill e qual worker de decode vão atendê-la.

**Workers de Prefill (Prefill workers)**: São GPUs que fazem apenas prefill. Elas recebem o prompt, processam todos os tokens de uma vez, produzem o primeiro token e constroem o KV Cache. São otimizadas para computação pesada.

**Workers de Decode (Decode workers)**: São GPUs que fazem apenas decode. Elas recebem o KV Cache e geram a resposta um token por vez. São otimizadas para acesso rápido à memória e conseguem atender muitos usuários ao mesmo tempo.

**Transferência do KV Cache (KV Cache transfer)**: Esta é a ponte entre os dois lados. Depois que o worker de prefill constrói o KV Cache, ele envia o KV Cache para o worker de decode pela rede. O worker de decode carrega esses dados em sua própria memória e continua a partir dali.

Podemos representar o fluxo da seguinte maneira:

```text
Requisição
   |
   v
[Roteador] --> escolhe um worker de Prefill e um worker de Decode
   |
   v
[Worker de Prefill] --> lê o prompt completo
                    --> constrói o KV Cache
                    --> produz o primeiro token
   |
   v  (KV Cache é enviado pela rede)
   |
[Worker de Decode]  --> carrega o KV Cache
                    --> escreve token 2, token 3, token 4 ...
   |
   v
Resposta enviada em streaming para o usuário
```

Aqui, temos um roteador que decide qual worker de prefill e qual worker de decode vão atender a requisição. O worker de prefill faz a leitura pesada e entrega as anotações. O worker de decode faz a escrita leve, porém repetida. A transferência do KV Cache é a passagem das anotações do leitor para o cozinheiro.

Também podemos escrever o mesmo fluxo como um pseudocódigo simples:

```text
def handle_request(prompt):
    prefill_worker = pick_prefill_worker()
    decode_worker = pick_decode_worker()

    first_token, kv_cache = prefill_worker.prefill(prompt)
    send_to_user(first_token)

    decode_worker.load(kv_cache)

    while not finished:
        next_token = decode_worker.decode_step()
        send_to_user(next_token)
```

Aqui, temos uma função `handle_request` que recebe o prompt. Ela escolhe um worker de prefill e um worker de decode. O worker de prefill lê o prompt e retorna o primeiro token junto com o KV Cache. Enviamos o primeiro token para o usuário imediatamente. Em seguida, o KV Cache é carregado no worker de decode, o que significa que ele viaja pela rede. Depois disso, o worker de decode continua produzindo o próximo token em um loop até a resposta terminar, e cada token é enviado ao usuário assim que fica pronto.

**Nota:** A transferência do KV Cache precisa ser rápida. Se a transferência for lenta, perdemos todo o benefício. Por isso, sistemas reais usam conexões muito rápidas entre as GPUs, como NVLink, InfiniBand ou RDMA, que são simplesmente cabos e protocolos de altíssima velocidade que copiam memória de uma máquina para outra com atraso mínimo. Essa conexão rápida entre as máquinas é chamada de **interconnect**.

Sistemas de serving como o SGLang suportam essa configuração nativamente. Temos um artigo detalhado sobre [como o SGLang funciona](/blog/como-funciona-sglang) que aborda isso de ponta a ponta.

## Passo a passo de uma requisição

Vamos acompanhar uma requisição completa e ver o que acontece em cada etapa, usando números de exemplo apenas para facilitar o entendimento.

Suponha que um usuário envie um prompt de 4.000 tokens e a resposta tenha 200 tokens de comprimento.

**Passo 1: A requisição chega ao roteador.** O roteador olha para os workers de prefill e escolhe aquele com menor carga. Ele também reserva um espaço em um worker de decode.

**Passo 2: O worker de prefill lê o prompt.** Todos os 4.000 tokens são processados juntos. As unidades de computação trabalham em potência máxima. Isso leva, digamos, 400 milissegundos. Ao final, temos o primeiro token da resposta e um KV Cache de, digamos, 2 GB.

**Passo 3: O primeiro token é enviado ao usuário.** O usuário vê a resposta começar. Nosso TTFT fica em torno de 400 milissegundos.

**Passo 4: O KV Cache é transferido.** O KV Cache de 2 GB é copiado pela rede rápida até o worker de decode. Com um interconnect veloz, isso leva, digamos, de 20 a 50 milissegundos. Sistemas reais frequentemente iniciam essa transferência em partes enquanto o prefill ainda está rodando, para que essa espera fique oculta.

**Passo 5: O worker de decode assume o controle.** Ele carrega o KV Cache e começa a produzir o token 2, o token 3 e assim por diante. Cada token leva, digamos, 20 milissegundos. Assim, nosso TPOT é de 20 milissegundos, e os 200 tokens levam cerca de 4 segundos.

**Passo 6: O worker de prefill já está livre.** Assim que o worker de prefill entregou o KV Cache, ele partiu para o prompt do próximo usuário. Ele nunca precisou esperar pelo decode deste usuário.

**Passo 7: O worker de decode nunca é interrompido.** Enquanto ele escreve a resposta deste usuário, nenhum prefill grande chega para travá-lo, porque prefills simplesmente não acontecem nessa GPU.

Dessa forma, o usuário teve um início rápido (TTFT baixo) e um fluxo suave (TPOT baixo), ambos ao mesmo tempo. Essa é a beleza da Desagregação Prefill-Decode.

O problema está resolvido.

Isso resume como ela funciona. Agora, vamos ver suas vantagens e desvantagens.

## Vantagens da Desagregação Prefill-Decode

**Escala independente**: Se nossos usuários enviam prompts muito longos mas querem respostas curtas, adicionamos mais workers de prefill. Se nossos usuários enviam prompts curtos mas querem respostas longas, adicionamos mais workers de decode. Escalamos cada fase com base no nosso caso de uso, não as duas juntas.

**Zero interferência**: Um prefill longo de um usuário nunca pode travar o decode de outro usuário. Tanto o TTFT quanto o TPOT podem ser ajustados separadamente.

**Hardware diferente por fase**: Os workers de prefill podem usar GPUs com a computação mais forte. Os workers de decode podem usar GPUs com memória mais rápida e maior, que muitas vezes são mais baratas. Não somos obrigados a comprar uma única GPU caríssima que seja boa em tudo.

**Melhor batching**: Os workers de decode conseguem agrupar muitos usuários em um único grande batch, porque todos estão executando o mesmo passo pequeno. Isso torna as leituras de memória mais eficientes e reduz o custo por token.

**Latência previsível**: Como as duas fases não disputam recursos, o tempo de resposta se torna estável. Os usuários não veem congelamentos aleatórios no meio de uma resposta.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Desvantagens da Desagregação Prefill-Decode

**Custo de transferência do KV Cache**: O KV Cache precisa ser movido pela rede a cada requisição. Para prompts longos, isso representa gigabytes de dados. Sem um interconnect rápido, essa transferência pode levar mais tempo do que o benefício que ganhamos.

**Exige interconnect rápido**: Essa técnica precisa de conexões de altíssima velocidade, como NVLink ou InfiniBand, entre as máquinas. Redes comuns são lentas demais. Isso aumenta o custo da infraestrutura.

**Mais complexidade**: Agora temos um roteador, dois tipos de workers, um sistema de transferência e tratamento de falhas para cada um deles. Se um worker de decode cair no meio de uma resposta, o KV Cache é perdido e a requisição precisa ser refeita. Construir e operar isso é muito mais difícil do que ter uma única GPU fazendo tudo.

**Capacidade ociosa**: Se em algum momento não houver prompts longos, os workers de prefill ficam ociosos enquanto os workers de decode ficam sobrecarregados, ou vice-versa. Precisamos monitorar o tráfego e balancear os workers.

**Exagero para pequena escala**: Se estamos atendendo um número pequeno de usuários, toda essa estrutura não vale o esforço.

Se você quiser se aprofundar em Engenharia de Inferência de LLMs, Deploy e Serving de Modelos e como projetar uma Plataforma de Inferência de LLMs (vLLM-as-a-Service), há um programa completo sobre isso — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Onde funciona bem e onde é exagero

**Funciona bem quando:**

- Estamos atendendo um grande número de usuários ao mesmo tempo, como em um produto público de chat.
- Os prompts são longos, como documentos, históricos de conversa ou arquivos de código, e a resposta é enviada em streaming para o usuário.
- Os usuários valorizam tanto um início rápido quanto um fluxo contínuo e suave.
- Temos um interconnect rápido entre as GPUs, como dentro de um data center (um prédio cheio de servidores).

**É exagero quando:**

- Estamos rodando um modelo em uma única GPU ou em um notebook.
- Temos muito poucos usuários.
- Os prompts são curtos e o KV Cache é minúsculo, então não há muito o que separar.
- Não temos rede de alta velocidade entre as máquinas.

Para uma operação pequena, chunked prefill em uma única GPU é uma escolha mais simples e boa o suficiente. Para uma operação em larga escala, a desagregação é o caminho a seguir.

A desagregação é uma entre várias técnicas que tornam o serving de LLMs rápido. Temos um artigo detalhado sobre [Otimização de Inferência em LLMs](/blog/otimizacao-de-inferencia-em-llms) que aborda todas elas passo a passo.

## Serving co-localizado vs desagregado

Vamos tabular as diferenças entre o serving co-localizado e o serving desagregado para facilitar o entendimento e ajudar você a decidir qual usar de acordo com o seu caso de uso.

| Critério | Serving Co-localizado | Serving Desagregado |
| --- | --- | --- |
| Onde o prefill roda | Mesma GPU que o decode | Workers de prefill separados |
| Onde o decode roda | Mesma GPU que o prefill | Workers de decode separados |
| Interferência entre fases | Sim, prefill trava o decode | Não |
| TTFT e TPOT | Trade-off: melhorar um prejudica o outro | Ambos podem ser ajustados separadamente |
| Escalabilidade | Escala ambas as fases juntas | Escala cada fase independentemente |
| Escolha de hardware | Um tipo de GPU precisa fazer ambos os trabalhos | Tipo de GPU diferente para cada fase |
| Transferência de KV Cache | Não necessária | Necessária a cada requisição |
| Requisito de rede | Nenhum | Interconnect rápido é obrigatório |
| Complexidade | Baixa | Alta |
| Ideal para | Pequena escala, GPU única, prompts curtos | Grande escala, muitos usuários, prompts longos |

Agora você já tem uma visão clara de serving co-localizado versus serving desagregado.

## Resumo

Um LLM responde em duas fases. O prefill lê o prompt inteiro de uma vez e é intensivo em computação. O decode escreve a resposta um token por vez e é intensivo em memória. Quando ambos rodam na mesma GPU, eles competem pelo hardware, e o prefill longo de um usuário trava o decode de todos os outros.

A Desagregação Prefill-Decode separa as duas fases em GPUs diferentes. Workers de prefill leem os prompts e constroem o KV Cache. Workers de decode recebem o KV Cache por uma rede rápida e escrevem as respostas. Cada fase recebe o hardware de que precisa, escala por conta própria e nunca interrompe a outra.

É assim que a Desagregação Prefill-Decode torna o serving de LLMs em larga escala rápido para o usuário e eficiente para a empresa que o opera.

## Perguntas Frequentes

### Adicionar mais GPUs resolve a interferência entre prefill e decode?

Não. Se cada GPU continuar fazendo tanto prefill quanto decode, a interferência não desaparece. Cada GPU continua tendo a mesma disputa lá dentro; nós apenas fizemos a disputa acontecer com menos frequência a um custo muito alto. Além disso, não podemos ajustar o hardware para uma fase específica, porque toda GPU precisa ser boa em ambas.

### O chunked prefill é uma boa alternativa à desagregação?

Para uma estrutura pequena, sim. O chunked prefill em uma única GPU é uma escolha mais simples e boa o suficiente. No entanto, ele espalha a dor em vez de eliminá-la, já que cada passo de decode carrega um pouco de trabalho extra de prefill, fazendo o TPOT aumentar um pouco e o TTFT também aumentar. Para uma operação em larga escala, a desagregação é o melhor caminho.

### Por que a desagregação precisa de um interconnect rápido?

O KV Cache precisa ser movido do worker de prefill para o worker de decode a cada requisição, e para prompts longos isso equivale a gigabytes de dados. Se a transferência for lenta, perdemos todo o benefício. Por isso, sistemas reais usam conexões muito rápidas como NVLink, InfiniBand ou RDMA entre as máquinas.

### Workers de prefill e workers de decode podem usar GPUs diferentes?

Sim. Workers de prefill podem usar GPUs com a computação mais forte, já que o prefill é intensivo em computação. Workers de decode podem usar GPUs com memória mais rápida e maior, que costumam ser mais baratas, já que o decode é intensivo em memória. Não somos forçados a comprar uma única GPU cara que faça bem os dois papéis.

### O que acontece se um worker de decode cair no meio de uma resposta?

O KV Cache naquele worker é perdido e a requisição precisa ser refeita. Isso faz parte da complexidade extra da desagregação, pois precisamos de tratamento de falhas para o roteador, para ambos os tipos de workers e para o sistema de transferência.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/prefill-decode-disaggregation).
