---
title: "vLLM: como funciona o motor de inferência de alto desempenho para LLMs"
description: "O vLLM é um motor de inferência de alto desempenho para LLMs que usa PagedAttention e continuous batching para gerenciar o KV cache e servir mais usuários."
slug: como-funciona-vllm
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/how-does-vllm-work.webp
imageCaption: "Funcionamento do motor de inferência vLLM com PagedAttention e continuous batching para maximizar o throughput em GPUs."
comments: true
---

O vLLM é um motor de alto *throughput* para servir grandes modelos de linguagem (LLMs). Ele gerencia a memória do KV cache de forma extremamente eficiente utilizando PagedAttention, permitindo atender muito mais usuários simultaneamente na mesma GPU.

Neste artigo, vamos aprender como o vLLM funciona. Também veremos por que precisamos dele, como ele gerencia a memória de maneira tão inteligente e onde ele é usado no mundo real para servir grandes modelos de linguagem para muitos usuários ao mesmo tempo.

Vamos abordar os seguintes tópicos:

- O que significa servir um LLM?
- Uma revisão rápida de prefill, decode e KV cache
- O problema: o KV cache devora a memória da GPU
- Por que a abordagem ingênua de serving desperdiça memória
- O que é o vLLM?
- PagedAttention, a ideia central
- Como o PagedAttention compartilha memória
- Continuous batching
- O servidor de API compatível com a OpenAI
- Os benefícios do vLLM
- O vLLM no mundo real

## O que significa servir um LLM?

Antes de falarmos sobre o vLLM, precisamos primeiro entender o que significa [servir um LLM](/blog/model-serving-ia-em-producao).

Um grande modelo de linguagem, ou **LLM**, é a tecnologia por trás de ferramentas como ChatGPT e Claude. Nós fornecemos um texto de entrada e ele nos devolve um texto de saída.

**Servir um LLM significa executar o modelo em um computador de modo que muitos usuários possam enviar perguntas e receber respostas ao mesmo tempo.**

Em palavras simples, *serving* é a camada que recebe as requisições dos usuários, executa-as no modelo e devolve as respostas.

Imagine que construímos um assistente de chat. Milhares de pessoas abrem o aplicativo ao mesmo tempo. Cada pessoa digita uma pergunta. Todas essas perguntas chegam ao nosso modelo, e cada usuário espera uma resposta rápida. O software que recebe todas essas requisições, executa o modelo para cada uma e retorna cada resposta é chamado de **motor de serving** (*serving engine*).

Podemos visualizar esse fluxo abaixo:

```text
SERVINDO UM LLM

Usuário 1 --pergunta--> +--------------------+      +-------------------+
Usuário 2 --pergunta--> |  motor de serving  |----->|   modelo na GPU   |
Usuário 3 --pergunta--> | (recebe requisições|      | (faz o cálculo    |
   ...                  |  e envia respostas)|<-----|  pesado e responde)|
Usuário N --pergunta--> +--------------------+      +-------------------+
                                  |
                                  +--resposta--> de volta para cada usuário
```

Aqui, podemos ver que muitos usuários enviam suas perguntas simultaneamente. O motor de serving fica no meio. Ele coleta todas as requisições, executa-as por meio do modelo na GPU e envia cada resposta de volta para o usuário certo.

Agora, eis a parte mais importante. LLMs rodam em um chip especial chamado **[GPU](/blog/como-gpu-funciona-deep-learning)**. Uma GPU é um processador poderoso, excelente para a matemática pesada de que um LLM precisa. GPUs são caras e possuem uma quantidade limitada de memória. Portanto, se desperdiçarmos memória da GPU, conseguimos atender menos usuários e o nosso custo sobe.

Assim, todo o jogo do serving de LLMs resume-se a isto: queremos atender o maior número possível de usuários, o mais rápido possível, em uma única GPU. Mantenha esse objetivo em mente, pois o vLLM foi construído exatamente para vencer esse jogo.

## Uma revisão rápida de prefill, decode e KV cache

Para entender o vLLM, precisamos compreender um pouco sobre como um LLM produz uma resposta. Não se preocupe, vamos manter a explicação simples.

Quando enviamos um prompt, o modelo não o lê como palavras inteiras. Primeiro, ele divide o texto em pequenos pedaços chamados **tokens**. Um token é um pequeno trecho de texto, aproximadamente uma palavra ou parte de uma palavra. Assim, o prompt se transforma em uma lista de tokens.

Em seguida, o modelo trabalha em duas fases.

**A primeira fase é o [prefill](/blog/prefill-vs-decode-inferencia-llms).** É quando o modelo lê todo o nosso prompt e processa cada token antes de escrever sequer uma única palavra da resposta. Em palavras simples, o prefill é o modelo lendo e digerindo todo o nosso prompt.

**A segunda fase é o decode.** É quando o modelo escreve a resposta, um token por vez. Ele escreve um token, olha para tudo o que foi produzido até ali, escreve o próximo token e continua assim até concluir a resposta.

Durante ambas as fases, para cada token, o modelo calcula alguns valores internos e os armazena. Esses valores armazenados ficam guardados em uma estrutura chamada [**KV cache**](/blog/kv-cache-em-llms).

Vamos entender o KV cache em termos simples. À medida que o modelo lê ou escreve cada token, ele cria um pequeno resumo daquele token — uma espécie de anotação sobre o que aquele token significa no contexto de tudo o que veio antes. O KV cache é a coleção de todas essas anotações, sendo um conjunto de anotações por token.

Eis por que o KV cache importa tanto. Para escrever cada novo token durante o decode, o modelo precisa das anotações de todos os tokens que vieram antes dele. Sem o KV cache, o modelo teria que recalcular todas essas anotações novamente para cada nova palavra. Isso seria dolorosamente lento. Por isso, o modelo guarda as anotações uma vez e as reutiliza. O KV cache é o que torna rápida a geração de respostas longas.

Aqui está o ponto-chave para lembrar:

**O KV cache cresce conforme a resposta cresce. Cada novo token adiciona mais um conjunto de anotações ao KV cache, e todas essas anotações ficam armazenadas na memória da GPU.**

Podemos visualizar as duas fases e o crescimento do KV cache abaixo:

```text
PREFILL e depois DECODE: o KV cache cresce um conjunto de anotações por token

tokens do prompt: [ Conte ][ me ][ uma ][ piada ]
                      |      |      |       |
PREFILL escreve:     [n]    [n]    [n]     [n]    (uma anotação por token do prompt)

então KV cache =     [n][n][n][n]                 (4 anotações após o prefill)

DECODE passo 1:   escreve "Por"    KV cache: [n][n][n][n][n]
DECODE passo 2:   escreve "que"    KV cache: [n][n][n][n][n][n]
DECODE passo 3:   escreve "o"      KV cache: [n][n][n][n][n][n][n]
                      ...                         (cresce um a cada passo)
```

Aqui, podemos notar que o prefill cria um conjunto de anotações para cada token do prompt de uma só vez. Depois, o decode escreve a resposta um token por vez, e cada novo token adiciona mais um conjunto de anotações ao KV cache. Logo, quanto mais longa a resposta, maior fica o KV cache na memória da GPU.

Essa é a base de que precisávamos. Agora estamos prontos para ver o verdadeiro problema.

## O problema: o KV cache devora a memória da GPU

Agora que sabemos o que é o KV cache, vamos ver o problema que ele causa.

O próprio modelo já [ocupa uma grande fatia da memória da GPU](/blog/memoria-de-gpu-em-llms-vram). Toda a memória que sobra é usada para guardar o KV cache de todas as requisições que estamos atendendo naquele momento.

Portanto, o KV cache é o fator que decide quantos usuários conseguimos atender ao mesmo tempo. Quanto mais memória livre de KV cache tivermos, mais requisições conseguimos executar juntas.

Colocando de forma simples: cada requisição em atendimento tem o seu próprio KV cache, e esse KV cache continua crescendo conforme a resposta avança. Se estamos servindo muitos usuários, todos os seus KV caches convivem juntos na memória da GPU, disputando o mesmo espaço limitado.

Assim, o verdadeiro gargalo ao servir um LLM não é a velocidade de cálculo matemático. É a memória do KV cache. Técnicas de [Compressão de KV Cache](https://outcomeschool.com/blog/kv-cache-compression) tornam cada cache menor, mas, independentemente do quão pequeno ele fique, o motor ainda precisa gerenciá-lo bem.

Isso significa que todo o desafio de servir um LLM se resume a gerenciar memória. Se gerenciarmos bem a memória do KV cache, atendemos mais usuários. Se a gerenciarmos mal, desperdiçamos a GPU e atendemos menos usuários.

Agora, a próxima pergunta é: como a abordagem ingênua gerencia essa memória e por que ela é ruim? Vamos ver.

## Por que a abordagem ingênua de serving desperdiça memória

Vamos entender como um motor de serving simples e ingênuo lida com o KV cache e onde ele falha.

A abordagem ingênua faz algo que parece seguro, mas que na prática gera enorme desperdício. Quando uma requisição chega, o motor não sabe quão longa será a resposta. Então, por segurança, ele reserva um único bloco contínuo e gigante de memória, grande o suficiente para comportar a resposta mais longa possível.

Suponha que o modelo possa produzir até 2.000 tokens. Para cada requisição individual, o motor ingênuo reserva imediatamente espaço para 2.000 tokens de KV cache, mesmo antes de o modelo ter escrito qualquer palavra.

Aqui está a armadilha. A maioria das respostas é curta. Se a resposta de um usuário tiver apenas 50 tokens, o espaço destinado aos outros 1.950 tokens fica parado ali, reservado mas sem uso, sem fazer nada. Bloqueamos uma quantidade imensa de memória para uma resposta que nunca precisou dela.

Esse desperdício tem dois nomes, e precisamos entender ambos.

**O primeiro é super-reserva (*over-reservation*).** Isso significa que reservamos muito mais memória do que a requisição realmente utilizou. O espaço reservado e não utilizado não pode ser entregue a ninguém, então é desperdiçado.

**O segundo é fragmentação (*fragmentation*).** Fragmentação significa que a memória livre acaba quebrada em pequenos pedaços espalhados que não conseguimos utilizar. Vamos entender isso visualmente.

Podemos ilustrar a abordagem ingênua abaixo:

```text
SERVING INGÊNUO: um grande bloco contínuo reservado por requisição

Requisição A: [==== usado (50)  ............ desperdiçado, reservado para 2000 ............]
Requisição B: [====== usado (120) .......... desperdiçado, reservado para 2000 ............]
Requisição C: [== usado (20) ............... desperdiçado, reservado para 2000 ............]

memória livre restante: pequenas lacunas espalhadas  ->  não cabe uma nova requisição
```

Aqui, podemos ver que cada requisição agarrou um bloco contínuo gigantesco, mas utilizou apenas uma pequena parte no início. O restante foi desperdiçado. E as pequenas lacunas que sobram entre os blocos são pequenas e espalhadas demais para abrigar uma nova requisição. Assim, embora muita memória esteja tecnicamente livre, não conseguimos usá-la. Isso é fragmentação.

O resultado é ruim. A GPU tem bastante memória no papel, mas, como ela está desperdiçada e fragmentada, conseguimos atender apenas poucos usuários ao mesmo tempo. Estamos pagando por uma GPU poderosa e usando apenas uma pequena fração dela.

**Planejando sua transição para a área de IA?**

Não importa em qual domínio de tecnologia você trabalha hoje, com dedicação você pode migrar para papéis como:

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

É aqui que o vLLM entra em cena para resolver o problema.

## O que é o vLLM?

Agora que entendemos o problema, vamos entender a solução.

**O vLLM é um motor de alto throughput para servir LLMs. Ele foi construído para atender o maior número possível de requisições em uma GPU gerenciando a memória do KV cache com altíssima eficiência.**

Em palavras simples, o vLLM é um motor de serving inteligente que elimina o desperdício de memória da GPU, permitindo atender muito mais usuários simultaneamente.

Vamos entender a palavra **throughput**, já que ela está bem no centro da definição de "alto throughput". Throughput significa quanto trabalho concluímos em um determinado intervalo de tempo. Alto throughput significa que entregamos um grande número de tokens e requisições a cada segundo. É exatamente isso que o vLLM foi projetado para maximizar.

O vLLM resolve o problema de memória combinando duas ideias principais trabalhando em conjunto:

- **PagedAttention**, que gerencia o KV cache em pequenos blocos de tamanho fixo em vez de um bloco gigante, evitando desperdício de memória.
- **Continuous batching**, que mantém a GPU sempre ocupada substituindo requisições concluídas por novas requisições a cada passo.

Não se preocupe, vamos estudar cada uma delas em detalhes. Vamos começar pelo [PagedAttention](/blog/paged-attention-em-llms), porque ele é o coração do vLLM.

## PagedAttention, a ideia central

Vamos entender passo a passo a ideia central por trás do vLLM.

**O PagedAttention gerencia o KV cache em pequenos blocos de tamanho fixo, alocando memória sob demanda em vez de reservar um grande bloco antecipadamente.**

Em palavras simples, em vez de pegar um bloco enorme de memória para cada requisição, o vLLM entrega memória em pequenas peças de tamanho igual, somente quando a requisição realmente precisa de mais espaço.

Essa ideia foi emprestada da forma como um sistema operacional gerencia memória. O sistema operacional gerencia memória usando pequenos pedaços de tamanho fixo chamados **páginas** (*pages*). Quando um programa precisa de mais memória, o sistema operacional entrega a ele mais uma página. As páginas não precisam ficar lado a lado na memória. O sistema operacional mantém uma pequena tabela que registra onde cada página está.

O vLLM faz exatamente a mesma coisa para o KV cache. Ele divide a memória do KV cache em pequenos **blocos** de tamanho fixo, em que cada bloco armazena as anotações de um número fixo de tokens — por exemplo, 16 tokens. Quando uma requisição precisa armazenar mais tokens, o vLLM entrega a ela mais um bloco. Os blocos não precisam ficar adjacentes na memória. O vLLM mantém uma pequena tabela, chamada **block table** (tabela de blocos), que lembra quais blocos pertencem a qual requisição e em qual ordem.

Vamos acompanhar isso com um exemplo.

**Passo 1:** Uma requisição chega e começa a gerar uma resposta. O vLLM entrega a ela um bloco, suficiente para 16 tokens. A requisição começa a preencher esse bloco.

**Passo 2:** A resposta ultrapassa 16 tokens. O primeiro bloco está cheio. O vLLM simplesmente entrega à requisição mais um bloco, em qualquer posição onde houver um bloco livre na memória. Ele não precisa estar ao lado do primeiro bloco.

**Depois disso:** A resposta continua crescendo, e o vLLM continua entregando um bloco por vez, somente conforme a necessidade. Quando a resposta termina, o vLLM libera todos os blocos daquela requisição de uma vez, e esses blocos ficam imediatamente disponíveis para outras requisições.

Podemos visualizar isso com um diagrama simples abaixo:

```text
PAGED ATTENTION: KV cache dividido em pequenos blocos de tamanho fixo

Memória da GPU: [B1][B2][B3][B4][B5][B6][B7][B8][B9] ... (um pool de blocos iguais)

Block table da Req A  ->  B1, B4, B7      (3 blocos, entregues sob demanda)
Block table da Req B  ->  B2, B3          (2 blocos, entregues sob demanda)
Block table da Req C  ->  B5              (1 bloco, recém-iniciada)

blocos livres prontos para uso: B6, B8, B9
```

Aqui, podemos ver que a memória é um pool compartilhado de blocos de tamanho igual. Cada requisição recebe apenas os blocos de que realmente precisa, e eles podem estar espalhados em qualquer lugar do pool. A block table é o pequeno mapa que conecta uma requisição aos seus blocos na ordem correta. Quando uma requisição termina, seus blocos retornam direto para o pool livre para serem usados pela próxima requisição.

O problema está resolvido. Não há super-reserva, pois só alocamos um bloco quando ele é realmente necessário. E quase não há fragmentação, pois todos os blocos têm o mesmo tamanho, de modo que qualquer bloco livre serve para qualquer requisição. A memória desperdiçada cai para quase zero.

Para aprender PagedAttention, KV Cache e vLLM em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como o PagedAttention compartilha memória

Existe mais um recurso fantástico que o PagedAttention nos oferece, e ele vem de graça assim que passamos a usar blocos. Trata-se do **compartilhamento**.

Como o KV cache agora é formado por pequenos blocos, duas requisições diferentes podem apontar suas *block tables* para o mesmíssimo bloco na memória, em vez de cada uma manter sua própria cópia. Isso significa que elas compartilham a memória correspondente à parte idêntica.

Vamos entender isso com dois cenários reais em que o compartilhamento ajuda muito.

**O primeiro caso são prefixos idênticos.** Um prefixo é a parte inicial de algo. Suponha que muitos usuários enviem requisições que começam com o mesmo conjunto longo de instruções de sistema — por exemplo, "Você é um agente educado de atendimento ao cliente para uma concessionária de veículos." Esse começo longo é idêntico para todos. Com blocos, o vLLM consegue armazenar o KV cache desse início compartilhado apenas uma vez e deixar todas as requisições apontarem para esses mesmos blocos. Não armazenamos as mesmas anotações várias vezes; armazenamos uma vez e compartilhamos. Temos um artigo detalhado sobre [prompt caching](/blog/prompt-caching-como-funciona) que explica como funciona o reaproveitamento do KV cache para um prefixo idêntico.

**O segundo caso é o beam search.** O [beam search](/blog/greedy-decoding-vs-beam-search) é uma forma de gerar texto em que o modelo explora várias respostas possíveis ao mesmo tempo e depois mantém a melhor. Essas várias respostas, chamadas de **beams**, compartilham todas o mesmo início e só se diferenciam mais adiante. Com blocos, todos os beams podem compartilhar os blocos referentes ao início em comum e utilizar blocos separados apenas onde realmente divergem.

Podemos visualizar esse compartilhamento abaixo:

```text
COMPARTILHAMENTO COM BLOCOS

início compartilhado: [B1][B2]   <- uma única cópia na memória, usada por todos
                         |
         +---------------+---------------+
         |               |               |
    Requisição A    Requisição B      Beam C
    adiciona [B5]   adiciona [B6]   adiciona [B7]
```

Aqui, podemos ver que os blocos `B1` e `B2` armazenam o início idêntico e são guardados apenas uma vez. Três caminhos diferentes apontam para esses mesmos dois blocos na parte compartilhada, e cada um adiciona seus próprios blocos separados apenas para a parte que é exclusiva dele. Economizamos a memória de armazenar esse início três vezes.

É assim que o PagedAttention não apenas elimina o desperdício, mas também permite que requisições compartilhem memória, acomodando ainda mais usuários na mesma GPU.

## Continuous batching

Agora, vamos conhecer a segunda grande ideia do vLLM, que trabalha em conjunto com o PagedAttention.

Para entendê-la, primeiro precisamos compreender o conceito de **batching**. Batching significa executar várias requisições juntas de uma só vez, em vez de uma por vez. Uma GPU é muito mais eficiente quando processa várias requisições simultaneamente, portanto o batching é o meio pelo qual mantemos a GPU ocupada e alcançamos alto throughput.

Porém, a forma ingênua de fazer batching tem um problema. Vamos analisá-lo.

A forma ingênua é chamada de **static batching** (batching estático). No static batching, reunimos um lote (*batch*) de requisições, executamos todas juntas e precisamos esperar que todas as requisições do lote terminem antes de iniciar o próximo lote.

Aqui está a armadilha. Requisições diferentes produzem respostas de comprimentos muito diferentes. A resposta de um usuário tem 20 tokens, enquanto a de outro tem 800 tokens. No static batching, a requisição curta termina cedo e fica ali parada, ociosa, esperando a requisição longa terminar, porque o lote inteiro anda junto. Durante essa espera, o espaço (*slot*) da GPU reservado para a requisição concluída não está fazendo nada. Isso é tempo de GPU desperdiçado.

É aqui que entra o [continuous batching](/blog/continuous-batching-em-llms) para resolver o problema.

**O continuous batching remove requisições concluídas e traz novas requisições da fila de espera a cada passo individual, em vez de esperar o lote inteiro terminar.**

Em palavras simples, no instante em que uma requisição termina, o vLLM a remove e puxa imediatamente uma nova requisição da fila de espera para assumir o seu lugar. A GPU nunca fica ociosa esperando.

Lembre-se de que a fase de decode produz a resposta um token por vez, então existem muitos pequenos passos. A cada passo, o vLLM verifica: alguma requisição acabou de terminar? Se sim, ele descarta essa requisição e adiciona uma nova. O lote permanece sempre cheio de trabalho ativo.

Vamos comparar as duas abordagens no diagrama abaixo:

```text
STATIC BATCHING (ingênuo): o lote inteiro espera pela requisição mais lenta

passo:  1    2    3    4    5    6    7    8
Req A:  X    X    X    fim  -    -    -    -     <- ocioso, desperdiçando o slot
Req B:  X    X    X    X    X    X    X    fim

CONTINUOUS BATCHING (vLLM): slots concluídos são preenchidos imediatamente

passo:  1    2    3    4    5    6    7    8
slot1:  A    A    A    C    C    C    D    D     <- A terminou, C entrou, depois D
slot2:  B    B    B    B    B    B    B    fim
```

Aqui, podemos ver que, no static batching, a requisição A terminou cedo, mas seu slot ficou vazio e ocioso até que a requisição lenta B terminasse. No continuous batching, no momento em que A terminou, a requisição C assumiu aquele slot, e quando C terminou, a requisição D assumiu. A GPU se mantém ocupada o tempo todo. Nenhum slot é desperdiçado.

Continuous batching e PagedAttention se encaixam perfeitamente. O PagedAttention libera instantaneamente os blocos de uma requisição concluída, e o continuous batching utiliza imediatamente essa memória liberada e esse slot livre para uma nova requisição que estava aguardando. Juntos, eles mantêm tanto a memória da GPU quanto o poder de computação da GPU totalmente aproveitados.

É assim que o vLLM mantém a GPU trabalhando em velocidade máxima.

Para dominar Continuous Batching, Engenharia de Inferência de LLMs e como projetar uma Plataforma de Inferência de LLMs (vLLM-as-a-Service) de ponta a ponta, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O servidor de API compatível com a OpenAI

Agora, vamos ver como realmente usamos o vLLM na prática.

O vLLM expõe um **servidor de API compatível com a OpenAI**.

Ele pode rodar como um servidor que recebe requisições de chat e retorna as respostas do modelo.

Isso importa muito porque um número gigantesco de ferramentas e aplicações já foi escrito para conversar com a API da OpenAI. Se o vLLM fala a mesma língua, podemos apontar essas ferramentas existentes para o nosso próprio servidor vLLM apenas trocando o endereço, sem reescrever o código. Podemos rodar nosso próprio modelo na nossa própria GPU e a nossa aplicação conversa com ele exatamente da mesma forma que conversava com a OpenAI.

Assim, o vLLM nos entrega o motor de alto throughput por dentro e uma API familiar e fácil de usar por fora. Esse é um detalhe que merece ser valorizado, pois torna o vLLM muito simples de adotar em projetos reais.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Os benefícios do vLLM

Vamos reunir rapidamente os benefícios, pois eles explicam por que escolhemos o vLLM.

- **Throughput muito maior.** Como o PagedAttention elimina o desperdício de memória e o continuous batching elimina o desperdício de tempo de GPU, o vLLM consegue servir muito mais tokens e muito mais usuários por segundo do que um motor ingênuo.
- **Melhor utilização da GPU.** Utilização significa quanto da GPU estamos realmente aproveitando. O vLLM mantém tanto a memória quanto a computação da GPU próximas da capacidade total, extraindo muito mais valor de um hardware caro.
- **Menor custo por requisição.** Como uma única GPU passa a atender muito mais usuários, o custo diluído por cada usuário cai drasticamente.
- **Fácil de adotar.** A API compatível com a OpenAI permite plugar o vLLM em aplicações existentes com pouquíssimas alterações.

Em palavras simples, o vLLM nos permite atender mais usuários, mais rápido e mais barato, na mesma GPU, sem alterar a qualidade das respostas. O modelo continua produzindo exatamente as mesmas respostas; o vLLM apenas para de desperdiçar memória e tempo. Temos um artigo detalhado sobre [otimização de inferência em LLMs](/blog/otimizacao-de-inferencia-em-llms) que aborda o conjunto mais amplo de técnicas por trás do serving rápido.

Essa é a beleza do vLLM.

## O vLLM no mundo real

Agora, vamos ver onde o vLLM é utilizado em sistemas reais.

O vLLM é um dos motores de serving open-source mais populares e é amplamente adotado por empresas que desejam executar grandes modelos de linguagem abertos em suas próprias GPUs. Em qualquer cenário onde precisamos servir um modelo para muitos usuários ao mesmo tempo, o vLLM é uma escolha sólida.

O vLLM não é o único motor de serving. Temos um artigo detalhado sobre [como funciona o SGLang](/blog/como-funciona-sglang), que adota uma abordagem diferente para compartilhamento de prefixos, combinando texto compartilhado de forma precisa com uma *radix tree* em vez de blocos de tamanho fixo. Em hardware NVIDIA também existe o [TensorRT-LLM](/blog/como-funciona-tensorrt-llm), o motor próprio da NVIDIA, que desce até kernels otimizados para cada geração de GPU.

O vLLM é especialmente poderoso em dois tipos de sistemas.

O primeiro são **aplicações de chat de alto tráfego**. Quando muitos usuários estão conversando ao mesmo tempo, o continuous batching mantém cada slot da GPU preenchido e o PagedAttention acomoda os KV caches de muitos usuários na mesma memória. Assim, atendemos uma multidão usando menos GPUs.

O segundo são **sistemas de agentes**. Um [agente](/blog/o-que-e-agente-de-ia-como-funciona) é um programa de IA que executa uma tarefa passo a passo, frequentemente chamando ferramentas e realizando vários turnos até concluir um trabalho. Agentes enviam o mesmo grande bloco de instruções a cada passo, de modo que o compartilhamento de prefixos idênticos no PagedAttention economiza muita memória, enquanto o continuous batching mantém os diversos passos curtos fluindo sem tempo ocioso.

Portanto, sempre que precisamos servir um LLM para muitos usuários com eficiência e baixo custo, o vLLM ajuda enormemente.

É assim que o vLLM funciona. Ele trata o KV cache como um sistema operacional trata a memória, entregando pequenos blocos de tamanho fixo sob demanda e compartilhando-os entre requisições por meio do PagedAttention; mantém a GPU sempre ocupada trocando requisições a cada passo com o continuous batching; e envolve tudo isso em uma API familiar compatível com a OpenAI, entregando throughput muito maior e aproveitamento muito melhor da GPU no mesmo hardware.

## Perguntas Frequentes

### O vLLM altera a qualidade das respostas do modelo?

Não. O vLLM não altera a qualidade das respostas. O modelo continua produzindo exatamente as mesmas respostas. O vLLM apenas elimina o desperdício de memória e de tempo da GPU, permitindo atender mais usuários, mais rápido e de forma mais econômica no mesmo hardware.

### A velocidade dos cálculos matemáticos é o principal gargalo ao servir um LLM?

Não. O verdadeiro gargalo ao servir um LLM é a memória do KV cache, e não a velocidade matemática. Cada requisição possui seu próprio KV cache que cresce junto com a resposta, e todas elas dividem a memória limitada da GPU. Portanto, a forma como gerenciamos essa memória define quantos usuários conseguimos atender.

### Precisamos reescrever nossa aplicação para usar o vLLM no lugar da API da OpenAI?

Não. O vLLM expõe um servidor de API compatível com a OpenAI. Assim, podemos apontar nossas ferramentas existentes para o nosso próprio servidor vLLM apenas alterando o endereço, sem reescrever o código. Nossa aplicação conversa com nosso modelo da mesma forma que conversava com a OpenAI.

### O vLLM é o único motor de serving para LLMs?

Não. O vLLM é um dos motores de serving open-source mais populares, mas existem outros. O SGLang adota uma abordagem diferente para compartilhamento de prefixos, combinando trechos compartilhados com precisão por meio de uma radix tree em vez de blocos de tamanho fixo. Em hardware NVIDIA, existe também o TensorRT-LLM, o motor próprio da NVIDIA.

### Por que o vLLM é uma boa escolha para sistemas de agentes?

Agentes enviam o mesmo grande bloco de instruções a cada passo. O compartilhamento de prefixos idênticos no PagedAttention armazena esse início compartilhado apenas uma vez, economizando muita memória. Ao mesmo tempo, o continuous batching mantém os muitos passos curtos dos agentes fluindo sem deixar a GPU ociosa.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-vllm-work).
