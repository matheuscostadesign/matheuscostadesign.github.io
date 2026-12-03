---
title: "Continuous Batching em LLMs: como multiplicar o throughput em produção"
description: "O Continuous Batching permite que servidores de LLM atendam muito mais usuários ao substituir cada requisição concluída na hora, evitando que a GPU fique ociosa."
slug: continuous-batching-em-llms
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/continuous-batching-in-llms.webp
imageCaption: "Diagrama ilustrando como o Continuous Batching substitui requisições finalizadas imediatamente para manter a GPU sempre ocupada"
comments: true
---

Continuous Batching é uma técnica em que um servidor de LLM não espera que o batch inteiro termine. No momento em que qualquer requisição é concluída, ele coloca imediatamente uma nova requisição que estava na fila em seu lugar, de modo que a GPU nunca fique ociosa.

Neste artigo, vamos aprender sobre Continuous Batching, uma técnica que permite que servidores de LLM atendam muito mais usuários ao mesmo tempo, mantendo a GPU ocupada em absolutamente cada passo da geração.

Vamos cobrir os seguintes tópicos:

- A Visão Geral
- Recaptulação Rápida: Como um LLM Gera Tokens
- Por que o Batching é Importante para LLMs
- A Forma Antiga: Static Batching
- O Problema do Static Batching
- O que é Continuous Batching?
- A Analogia do Táxi Compartilhado
- Como o Continuous Batching Funciona Passo a Passo
- Um Exemplo Numérico
- Números Reais e Ganho de Velocidade
- Benefícios do Continuous Batching
- Algumas Observações Importantes
- Resumo Rápido

## A Visão Geral

Antes de entrarmos nos detalhes, vamos entender a visão geral.

Quando muitos usuários enviam requisições para um LLM ao mesmo tempo, o servidor precisa processar todas elas. O servidor roda em uma [GPU](/blog/como-gpu-funciona-deep-learning), que é excelente em executar muitas tarefas pequenas em paralelo. Para aproveitar bem a GPU, o servidor agrupa requisições em um **batch** e as processa ao mesmo tempo.

A forma antiga de fazer batching, chamada **Static Batching**, faz a GPU esperar. A forma nova, chamada **Continuous Batching**, mantém a GPU ocupada a cada passo.

Em palavras simples:

**Continuous Batching = Adicionar novas requisições ao batch no instante em que qualquer requisição anterior termina, em vez de esperar o batch inteiro acabar.**

Essa única ideia faz com que servidores de LLM atendam muito mais usuários com o mesmo hardware.

## Recaptulação Rápida: Como um LLM Gera Tokens

Para entender o Continuous Batching, precisamos primeiro entender como um LLM gera uma resposta.

Um token é um pequeno pedaço de texto. Pode ser uma palavra, parte de uma palavra ou um único caractere.

Um LLM gera texto **um token de cada vez**. Para gerar o próximo token, ele observa todos os tokens gerados até o momento e prevê qual é o próximo mais provável. Depois, adiciona esse token ao texto e prevê o seguinte. Isso continua até o modelo decidir parar.

A inferência possui [duas fases](/blog/prefill-vs-decode-inferencia-llms):

- **Fase de prefill:** o modelo lê o prompt inteiro de uma vez e processa todos os tokens de entrada juntos em um único forward pass. Durante essa passagem, ele calcula a Key e o Value de cada token do prompt e os armazena no [KV Cache](/blog/kv-cache-em-llms). Ao final do prefill, o modelo produz o primeiro token de saída. Isso acontece uma vez por requisição, no início.
- **Fase de decode:** o modelo gera um token de cada vez. Cada novo token representa um passo. Uma resposta de 200 tokens significa 200 passos de decode.

O ponto-chave para nós é este: gerar uma resposta não é uma única tarefa grande. São centenas de pequenos passos, um token por passo.

Como a resposta é produzida um token por passo, o servidor pode enviar cada token ao usuário no instante em que ele fica pronto, em vez de esperar a resposta completa. Temos um artigo sobre [como funciona o Token Streaming](/blog/token-streaming-em-llms) que explica esse mecanismo.

Para tornar o decode rápido, o servidor armazena algo chamado **[KV Cache](/blog/kv-cache-em-llms)** para cada requisição. O KV Cache guarda as Keys e os Values de todos os tokens vistos até então, evitando que o modelo precise recalculá-los a cada passo. Cada requisição no batch tem seu próprio KV Cache. Se quisermos ir mais fundo, podemos ler nosso artigo detalhado sobre [KV Cache](/blog/kv-cache-em-llms).

Para aprender funcionamento interno de LLMs, KV Cache e Tokenização em profundidade, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que o Batching é Importante para LLMs

LLMs rodam em GPUs. Uma GPU é muito boa em fazer o mesmo tipo de trabalho em muitos pedaços de dados ao mesmo tempo. Se entregarmos à GPU apenas uma requisição para processar, a maior parte de sua capacidade fica parada.

Para manter a GPU ocupada, o servidor processa várias requisições juntas. Esse grupo é chamado de **batch**.

Digamos que 8 usuários enviem requisições ao mesmo tempo. Em vez de executá-las uma por uma, o servidor executa todas as 8 juntas como um batch. A GPU realiza o trabalho para todas as 8 em praticamente o mesmo tempo que levaria para apenas 1.

É por isso que o batching importa: ele permite que uma única GPU atenda muitos usuários simultaneamente, sem fazer cada usuário esperar muito mais do que se estivesse sozinho.

Mas existe um porém. Como formamos o batch? Quando ele começa? Quando ele termina? É aqui que Static Batching e Continuous Batching se diferenciam.

## A Forma Antiga: Static Batching

No Static Batching, o servidor reúne um grupo fixo de requisições, executa todas juntas e espera que todas terminem antes de iniciar um novo batch.

Vamos ver como funciona:

- O servidor reúne, digamos, 4 requisições em um batch.
- Ele executa a fase de prefill para todas as 4 requisições juntas.
- Em seguida, executa a fase de decode. Cada passo de decode produz um novo token para cada uma das 4 requisições.
- Ele continua fazendo decode até que **todas** as requisições do batch terminem.
- Somente depois que todas as 4 requisições forem concluídas é que o servidor inicia um novo batch.

Isso é simples e fácil de implementar. Mas tem um problema grave.

## O Problema do Static Batching

O problema é que requisições diferentes terminam em momentos muito diferentes.

Um usuário pode perguntar "Quanto é 2 + 2?" e a resposta ter apenas alguns tokens. Outro usuário pode pedir "Escreva uma redação detalhada sobre mudanças climáticas." e a resposta ter 1.000 tokens.

Se ambas estiverem no mesmo batch, a requisição curta termina após 5 passos de decode. Mas o batch continua rodando por centenas de passos porque a requisição longa ainda está em andamento.

O que acontece com o slot que a requisição curta estava usando? **Ele simplesmente fica vazio.** A GPU ainda executa trabalho para aquele slot vazio, mas esse trabalho não produz nada útil. É desperdiçado.

Consegue ver o problema?

Durante a maior parte do tempo de vida do batch, apenas alguns slots estão fazendo trabalho útil. Os demais ficam vazios, esperando a requisição mais lenta terminar. A GPU está ocupada, mas a maior parte do seu esforço está sendo jogada fora.

Além disso, novos usuários que chegam no meio do caminho precisam esperar o batch atual inteiro acabar antes mesmo de poderem começar.

É aí que entra o Continuous Batching para resolver o problema.

## O que é Continuous Batching?

**Continuous Batching** é uma forma de executar batches em que o servidor não espera o batch inteiro terminar. No instante em que qualquer requisição do batch é concluída, o servidor imediatamente a substitui por uma nova requisição que está aguardando na fila.

O batch nunca fica ocioso. Cada slot está sempre fazendo trabalho útil para alguma requisição.

Em vez de pensar em um batch como "um grupo de requisições que começam e terminam juntas", passamos a pensar nele como "um grupo de slots que sempre têm alguém dentro".

A ideia principal é simples:

**Static Batching trabalha no nível da requisição. Continuous Batching trabalha no nível do token.**

No Static Batching, a unidade de trabalho é "uma requisição completa". O batch começa quando todas as requisições começam e termina quando todas as requisições terminam.

No Continuous Batching, a unidade de trabalho é "um passo de decode para quem estiver no batch neste momento". Após absolutamente cada passo de decode, o servidor verifica: alguém terminou? Se sim, retira do slot. Chegou alguma requisição nova? Se sim, coloca no slot.

## A Analogia do Táxi Compartilhado

Vamos entender isso com uma analogia do mundo real.

Imagine um táxi compartilhado com 4 lugares. O táxi percorre uma rota longa e vai deixando passageiros um a um conforme chegam aos seus destinos.

**Static Batching funciona assim:** 4 passageiros entram no início. O táxi espera ao longo de toda a rota até que todos os 4 passageiros cheguem aos seus destinos. Mesmo que um passageiro desça em 5 minutos, o assento dele permanece vazio pelo resto da viagem. Novos passageiros esperando na rua não podem entrar até que a viagem inteira acabe e o táxi volte para pegar o próximo grupo de 4.

**Continuous Batching funciona assim:** 4 passageiros entram no início. Assim que qualquer passageiro chega ao seu ponto e desce, um novo passageiro que estava esperando na rua ocupa imediatamente aquele assento vazio. O táxi tem sempre 4 passageiros dentro. Nenhum assento fica vazio por muito tempo.

Qual táxi atende mais passageiros em um dia? Claramente o segundo. O assento é o recurso caro, e mantemos todos os assentos ocupados o tempo todo.

O assento é o slot da GPU. O passageiro é a requisição. O tempo que um passageiro passa no táxi é o número de tokens que aquela requisição gera. O Continuous Batching mantém todos os slots da GPU cheios a cada passo.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para estas funções:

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Como o Continuous Batching Funciona Passo a Passo

Vamos percorrer como um servidor com Continuous Batching lida com requisições.

**Passo 1:** O servidor tem um número fixo de slots no batch. Digamos, 4 slots.

**Passo 2:** As requisições chegam em uma fila. Enquanto houver um slot livre no batch, o servidor pega a próxima requisição da fila e a coloca nesse slot. O servidor executa a fase de prefill para a nova requisição a fim de preparar seu estado.

**Passo 3:** O servidor executa um passo de decode para todas as requisições atualmente no batch. Cada requisição recebe um novo token.

**Passo 4:** Após o passo de decode, o servidor verifica cada requisição. Uma requisição é concluída quando o modelo produz um [stop token](/blog/stop-tokens-em-llms) ou atinge o comprimento máximo. Se uma requisição terminou, o servidor a remove do slot e envia o resultado de volta ao usuário.

**Passo 5:** O servidor olha para a fila. Se houver uma requisição esperando, ela entra no slot agora vazio. O servidor executa o prefill para ela.

**Passo 6:** O servidor executa o próximo passo de decode. Repete a partir do Passo 4.

O fluxo completo se parece com isto:

```text
                +-----------+
                |   Fila    |  <- novas requisições chegam aqui
                +-----------+
                      |
                      | puxa quando um slot fica livre
                      v
        +-------------------------------+
        |   Batch (4 slots)             |
        |   [Slot 1] [Slot 2]           |
        |   [Slot 3] [Slot 4]           |
        +-------------------------------+
                      |
                      v
        +-------------------------------+
        |   Passo de decode             |
        |   (um novo token por slot)    |
        +-------------------------------+
                      |
                      v
        +-------------------------------+
        |   Verifica cada slot:         |
        |   - terminou? remove e envia  |
        |   - livre?    puxa da fila    |
        +-------------------------------+
                      |
                      +---> volta para o Passo de decode
```

Esse loop continua rodando sem parar. A cada passo de decode, o servidor verifica quem terminou e quem chegou. O batch está sempre cheio. A GPU está sempre fazendo trabalho útil.

## Um Exemplo Numérico

Vamos colocar isso em perspectiva com números concretos.

Suponha que o servidor tenha 4 slots. Quatro requisições chegam:

- Requisição A: precisa de 100 passos de decode
- Requisição B: precisa de 20 passos de decode
- Requisição C: precisa de 50 passos de decode
- Requisição D: precisa de 200 passos de decode

Uma nova requisição E chega logo após o início do batch. E precisa de 30 passos de decode.

**Com Static Batching:**

O batch começa com A, B, C, D. E fica esperando na fila. Veja como os slots ficam em cada passo (`[.]` significa um slot vazio desperdiçando trabalho):

```text
             Slot 1   Slot 2   Slot 3   Slot 4    Fila
Passo   0:    [A]      [B]      [C]      [D]      [E]
Passo  20:    [A]      [.]      [C]      [D]      [E]    <- B termina, slot fica vazio
Passo  50:    [A]      [.]      [.]      [D]      [E]    <- C termina, dois slots vazios
Passo 100:    [.]      [.]      [.]      [D]      [E]    <- A termina, três slots desperdiçados
Passo 200:    [.]      [.]      [.]      [.]      [E]    <- D termina, batch encerra
```

Do passo 20 em diante, a GPU passa a maior parte do tempo desperdiçando trabalho em slots vazios. E ficou esperando na fila esse tempo inteiro. Somente após o passo 200 é que E finalmente consegue um slot para começar.

**Com Continuous Batching:**

O batch começa com A, B, C, D. E fica esperando na fila.

```text
             Slot 1   Slot 2   Slot 3   Slot 4    Fila
Passo   0:    [A]      [B]      [C]      [D]      [E]
Passo  20:    [A]      [E]      [C]      [D]      [ ]    <- B termina, E entra imediatamente
Passo  50:    [A]      [.]      [.]      [D]      [ ]    <- E e C terminam juntos
Passo 100:    [.]      [.]      [.]      [D]      [ ]    <- A termina
Passo 200:    [.]      [.]      [.]      [.]      [ ]    <- D termina
```

E termina no passo 50 em vez de esperar até o passo 200 só para começar. Aqui os slots só ficam vazios porque a fila acabou. Em um servidor real com tráfego constante, todos os slots permanecem cheios a cada passo, e a GPU continua executando trabalho útil.

## Números Reais e Ganho de Velocidade

Vamos colocar isso em perspectiva com números reais para enxergarmos claramente quanto tempo economizamos.

Suponha:

- Cada passo de decode leva 50 ms na GPU
- O tamanho do batch é de 4 slots
- Usamos as mesmas 5 requisições do exemplo acima (A=100, B=20, C=50, D=200, E=30 tokens)

**Sem Continuous Batching (Static):**

```text
Rodada 1: A, B, C, D no batch. O batch roda até todos terminarem = 200 passos.
Tempo: 200 x 50 ms = 10.000 ms = 10,0 s

Rodada 2: E (sozinha no próximo batch). Roda 30 passos.
Tempo: 30 x 50 ms = 1.500 ms = 1,5 s

Tempo total para concluir todas as 5 requisições: 11,5 s
Total de tokens gerados: 100 + 20 + 50 + 200 + 30 = 400 tokens
```

**Com Continuous Batching:**

```text
Todas as 5 requisições terminam em uma única execução contínua.
E entra no passo 20 e termina no passo 50.
D, a mais longa, termina no passo 200.

Tempo total para concluir todas as 5 requisições: 200 x 50 ms = 10.000 ms = 10,0 s
Total de tokens gerados: 400 tokens
```

Agora vamos comparar o que o usuário realmente sente — o tempo de resposta por requisição.

```text
                    Static Batching   Continuous Batching
Requisição A (100):      5,0 s               5,0 s
Requisição B  (20):      1,0 s               1,0 s
Requisição C  (50):      2,5 s               2,5 s
Requisição D (200):     10,0 s              10,0 s
Requisição E  (30):     11,5 s               2,5 s     <- 4,6x mais rápida
Média:                   6,0 s               4,2 s
```

O usuário E esperou 10 segundos para o batch anterior acabar antes mesmo de começar. Com Continuous Batching, E entra imediatamente e termina 4,6 vezes mais rápido.

**Agora, vamos ver o impacto em uma carga de trabalho realista.**

Suponha que 100 requisições cheguem ao servidor:

- 50 requisições curtas (20 tokens cada)
- 50 requisições longas (200 tokens cada)
- Total de tokens a gerar: 50 x 20 + 50 x 200 = 11.000 tokens

A métrica-chave aqui é o **throughput** — o número de tokens que o servidor produz por segundo. Maior throughput significa mais usuários atendidos no mesmo hardware. A conta fica assim:

```text
Sem Continuous Batching:
  Cada batch de 4 tem em média 2 requisições curtas + 2 longas.
  O batch roda até a mais longa terminar = 200 passos.
  Número de batches: 100 / 4 = 25 batches
  Tempo por batch: 200 x 50 ms = 10 s
  Tempo total: 25 x 10 = 250 s
  Throughput: 11.000 tokens / 250 s = 44 tokens/seg

Com Continuous Batching:
  Os slots permanecem cheios porque a fila segue alimentando novas requisições.
  Cada passo produz 1 token por slot = 4 tokens por passo.
  Passos necessários: 11.000 / 4 = 2.750 passos
  Tempo total: 2.750 x 50 ms = 137.500 ms = 137,5 s
  Throughput: 11.000 tokens / 137,5 s = 80 tokens/seg

Ganho de velocidade: 80 / 44 = 1,8x
Tempo economizado: 250 - 137,5 = 112,5 s (45% menos tempo para o mesmo trabalho)
```

Aqui está a mesma comparação exibida em uma linha do tempo:

```text
Tempo (segundos):  0     50    100   150   200   250

Sem:               |==========================================|  250 s
                   (25 batches de 4, cada um rodando 200 passos)

Com:               |=======================|                     137,5 s
                   (contínuo, 4 slots sempre cheios)

                                           <--- 112,5 s economizados --->
```

O servidor termina o mesmo trabalho em 137,5 segundos em vez de 250 segundos. O mesmo hardware, quase o dobro de trabalho realizado. Essa é a beleza do Continuous Batching.

Na prática, o ganho de velocidade varia de **2x a 4x** para a maioria das cargas de trabalho reais. O número exato depende de:

- Quanto os tamanhos das requisições variam (maior variância = ganho maior)
- Quão constante é o tráfego de entrada (tráfego constante = ganho maior)
- O modelo e o hardware

Benchmarks publicados por sistemas como o `vLLM` mostram que o Continuous Batching combinado com Paged Attention pode entregar um throughput mais de 20 vezes maior do que servir requisições de forma ingênua, e de 2 a 4 vezes maior do que o static batching na mesma GPU.

Se quisermos nos aprofundar em vLLM, Paged Attention e Continuous Batching de ponta a ponta, há um programa completo sobre isso — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Benefícios do Continuous Batching

O Continuous Batching nos traz três grandes benefícios:

- **Maior throughput:** throughput é o número de tokens que o servidor produz por segundo. Como a GPU está sempre fazendo trabalho útil, ela produz mais tokens por segundo. Em sistemas reais, o throughput costuma aumentar várias vezes em comparação ao Static Batching.
- **Menor tempo de espera:** novas requisições não precisam esperar o batch inteiro terminar. Elas entram assim que qualquer lugar vaga. Isso faz com que o usuário sinta que o servidor é rápido.
- **Melhor uso de hardware:** a GPU é o componente mais caro de um servidor de LLM. O Continuous Batching a mantém ocupada com trabalho útil, extraindo muito mais valor da mesma GPU.

É por isso que praticamente todos os sistemas modernos de serving de LLMs, como [`vLLM`](/blog/como-funciona-vllm), [`SGLang`](/blog/como-funciona-sglang), [`TensorRT-LLM`](/blog/como-funciona-tensorrt-llm) e outros, utilizam Continuous Batching.

## Algumas Observações Importantes

- O Continuous Batching funciona muito bem em conjunto com o [Paged Attention](/blog/paged-attention-em-llms). O Paged Attention resolve o problema de desperdício de memória do KV Cache, enquanto o Continuous Batching resolve o problema de desperdício de computação dos batches estáticos. Juntos, eles são o motivo pelo qual uma única GPU consegue atender muitos usuários ao mesmo tempo. Temos um artigo detalhado sobre [como o vLLM funciona](/blog/como-funciona-vllm) que explica como um sistema de serving combina ambos.
- O Continuous Batching não altera o modelo em si. Ele não muda como a atenção funciona, como os tokens são gerados ou o que o modelo responde. Ele muda apenas a forma como o servidor escalona requisições na GPU. A saída para cada usuário é idêntica à que seria obtida se sua requisição rodasse sozinha.
- O tamanho do batch não é ilimitado. A GPU tem memória finita, e cada requisição no batch consome memória para o seu KV Cache. O servidor escolhe um tamanho de batch que caiba na memória. Se o batch estiver cheio, novas requisições aguardam na fila até que um slot seja liberado. Reduzir o cache de cada requisição com [KV Cache Compression](https://outcomeschool.com/blog/kv-cache-compression) é uma maneira de acomodar mais requisições na mesma memória.
- No Continuous Batching, o prefill de uma nova requisição roda na mesma GPU que os passos de decode de todos os outros usuários. Quando chega um prompt muito longo, o seu prefill pode pausar por um instante o decode de todos os demais usuários. Em escala muito grande, a [Desagregação Prefill-Decode](/blog/desagregacao-prefill-decode-llms) elimina esse problema rodando prefill e decode em GPUs separadas.
- Os números nos nossos exemplos usam algumas simplificações para facilitar o entendimento. Quando uma nova requisição entra em um batch contínuo, existe um pequeno custo de prefill que tratamos como zero, e a mistura de static batch usada (2 curtas + 2 longas) é uma média em torno da qual batches reais vão variar. O padrão qualitativo — de que o Continuous Batching vence por várias vezes quando os tamanhos das requisições variam — se mantém em todas as cargas de trabalho reais.

**Mantenha-se atualizado:** assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **LLMs geram um token por vez.** Uma resposta é composta por centenas de pequenos passos de decode, não por uma única grande tarefa.
- **Batching importa** porque GPUs são melhores em executar o mesmo trabalho em vários dados ao mesmo tempo.
- **Static Batching** executa um grupo fixo de requisições juntas e espera a mais lenta terminar. Slots que terminam antes ficam vazios e desperdiçam trabalho da GPU.
- **Continuous Batching** coloca uma nova requisição no instante em que qualquer requisição anterior termina. O batch está sempre cheio.
- **Analogia do táxi compartilhado:** Static Batching é um táxi que espera todos os passageiros chegarem aos seus destinos. Continuous Batching é um táxi que pega um novo passageiro no momento em que um assento fica livre.
- **Escalonamento no nível do token:** Continuous Batching opera no nível do token, não no nível da requisição. A cada passo de decode, o servidor verifica conclusões e novas chegadas.
- **Benefícios:** maior throughput, menor tempo de espera e melhor aproveitamento da GPU.
- **Combina muito bem com [Paged Attention](/blog/paged-attention-em-llms):** juntos, eles resolvem tanto o desperdício de memória quanto o desperdício de computação no serving de LLMs.

É assim que o Continuous Batching mantém a GPU ocupada e permite que um único servidor atenda muito mais usuários ao mesmo tempo.

## Perguntas Frequentes

### O Continuous Batching altera a saída do modelo?

Não. O Continuous Batching não altera o modelo, a forma como a atenção funciona nem como os tokens são gerados. Ele altera apenas a forma como o servidor escalona as requisições na GPU. A saída para cada usuário é exatamente a mesma que seria se a requisição rodasse sozinha.

### Quanto mais rápido o Continuous Batching é em relação ao Static Batching?

Na prática, o ganho de velocidade varia de 2x a 4x na maioria das cargas de trabalho reais. O número exato depende do quanto variam os tamanhos das requisições, de quão constante é o tráfego de entrada e do modelo e hardware utilizados. Maior variância nos tamanhos das requisições e tráfego mais constante geram ganhos maiores.

### Qual é a diferença entre Continuous Batching e Paged Attention?

O Paged Attention resolve o problema de desperdício de memória do KV Cache. O Continuous Batching resolve o problema de desperdício de computação dos batches estáticos. Eles funcionam muito bem juntos e, combinados, são o motivo pelo qual uma única GPU consegue atender muitos usuários simultaneamente.

### Podemos continuar adicionando requisições a um batch contínuo sem limite?

Não. A GPU tem memória limitada, e cada requisição no batch usa memória para o seu KV Cache. O servidor escolhe um tamanho de batch que caiba na memória, e novas requisições aguardam na fila até que um slot seja liberado. A compressão de KV Cache (KV Cache Compression) é uma forma de fazer caber mais requisições na mesma memória.

### Um prompt muito longo pode deixar outros usuários mais lentos no Continuous Batching?

Sim. O prefill de uma nova requisição roda na mesma GPU que os passos de decode de todos os outros usuários. Quando chega um prompt muito longo, o seu prefill pode pausar por um momento o decode dos demais usuários. Em escala muito grande, a Desagregação Prefill-Decode resolve isso executando prefill e decode em GPUs separadas.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/continuous-batching-in-llms).
