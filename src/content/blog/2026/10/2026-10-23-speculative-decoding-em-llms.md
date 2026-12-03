---
title: "Speculative Decoding: como acelerar LLMs sem perder qualidade de resposta"
description: "O Speculative Decoding deixa LLMs de 2x a 3x mais rápidos: um modelo rascunho pequeno prevê tokens e o modelo grande verifica tudo em paralelo sem perder qualidade."
slug: speculative-decoding-em-llms
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/speculative-decoding.webp
imageCaption: "Fluxo do Speculative Decoding mostrando um modelo pequeno gerando rascunhos de tokens e o modelo grande verificando tudo em paralelo"
comments: true
---

Speculative Decoding é uma técnica que faz um LLM gerar texto mais rápido sem perder qualidade. Um pequeno modelo de rascunho (draft model) chuta rapidamente os próximos tokens, e o modelo grande verifica todos esses palpites em uma única execução.

Neste artigo, vamos aprender sobre Speculative Decoding — o que é, por que a geração de LLMs é lenta sem ele, como um draft model pequeno e um target model grande trabalham juntos para produzir tokens mais depressa, a matemática do rejection sampling que garante zero perda de qualidade, números reais que mostram o ganho de velocidade de 2x a 3x, onde ele é usado em produção e quais trade-offs devemos observar.

Vamos cobrir os seguintes tópicos:

- Qual problema o Speculative Decoding resolve?
- A Visão Geral
- Por que a geração de LLMs é lenta?
- A ideia central por trás do Speculative Decoding
- Passo a passo na prática
- A etapa de verificação
- Números reais e ganho de velocidade
- Onde ele é usado
- Trade-offs
- Resumo Rápido

## Qual problema o Speculative Decoding resolve?

Quando usamos ChatGPT, Claude ou Gemini, que usam LLMs internamente, percebemos que o modelo escreve uma palavra por vez. Ele não escreve um parágrafo inteiro de uma só vez. Ele escreve um token, depois o próximo token, depois o próximo.

Isso é lento.

Quanto maior o modelo, mais lento ele fica. Cada único token obriga o modelo inteiro a fazer um forward pass completo. Bilhões de parâmetros são carregados da memória da GPU apenas para produzir um único token. Depois, a mesma coisa acontece novamente para o token seguinte. E de novo. E de novo.

Speculative Decoding é uma técnica que deixa esse processo mais rápido, sem alterar o modelo e sem perder absolutamente nada em qualidade.

## A Visão Geral

Antes de entrarmos nos detalhes, vamos entender a visão geral.

O Speculative Decoding usa dois modelos. Um [modelo pequeno](/blog/small-language-models-slms) que é rápido, mas não muito inteligente. E um modelo grande que é lento, mas muito inteligente. O modelo pequeno escreve um rascunho rápido dos próximos tokens. O modelo grande então verifica todos esses tokens de uma só vez.

Em palavras simples:

**Speculative Decoding = Um modelo pequeno faz o rascunho dos tokens + O modelo grande verifica todos em paralelo.**

Se o rascunho for bom, ganhamos vários tokens pelo preço de um único passo do modelo grande. Se o rascunho for ruim, descartamos os tokens errados e continuamos a partir de onde o rascunho estava certo.

A saída é **exatamente a mesma** como se tivéssemos usado apenas o modelo grande. Não há perda de qualidade.

## Por que a geração de LLMs é lenta?

Para entender o Speculative Decoding, precisamos primeiro entender por que a geração normal de LLMs é lenta.

LLMs geram texto de maneira [autorregressiva](/blog/modelos-autorregressivos-ia). Isso significa que o modelo produz um token, depois recebe esse token como entrada e produz o próximo.

Digamos que queremos que o modelo escreva "I love teaching AI and Machine Learning." O modelo faz isso como abaixo:

```text
Passo 1: Entrada "I"               -> Saída "love"
Passo 2: Entrada "I love"          -> Saída "teaching"
Passo 3: Entrada "I love teaching" -> Saída "AI"
... e assim por diante
```

A cada passo, o modelo grande inteiro roda uma vez. Se o modelo tem 70 bilhões de parâmetros, então, para cada único token, esses 70 bilhões de parâmetros são lidos da memória da GPU.

Agora vem a parte interessante. A GPU não é lenta para fazer contas. A GPU é lenta para mover dados da memória. A maior parte do tempo durante a geração de um único token é gasta carregando os pesos do modelo para dentro das unidades de computação, e não executando a matemática propriamente dita.

Isso significa que a GPU tem muito poder de computação livre ficando ocioso enquanto espera pela memória.

Consegue enxergar o problema? Estamos pagando o custo total de memória para cada único token, mas mal estamos utilizando a capacidade de computação da GPU.

É exatamente essa lacuna que o Speculative Decoding preenche.

Para aprender funcionamento interno de LLMs, KV Cache e Speculative Decoding, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## A ideia central por trás do Speculative Decoding

O Speculative Decoding tem uma ideia muito simples por trás.

Digamos que temos dois modelos:

- Um modelo pequeno chamado **draft model** (modelo de rascunho). Ele é rápido. Digamos, 1 bilhão de parâmetros.
- Um modelo grande chamado **target model** (modelo-alvo). Ele é o inteligente. Digamos, 70 bilhões de parâmetros.

O plano é o seguinte:

- O draft model escreve os próximos 4 ou 5 tokens rapidamente, um após o outro.
- O target model recebe todos esses tokens de rascunho juntos e os verifica em um único forward pass.
- Para cada token de rascunho, o target model decide: "Sim, eu também teria escrito isso" ou "Não, isso está errado."
- Mantemos todos os tokens que o target model aceita. Descartamos o restante. E continuamos a partir dali.

Veja o fluxo em alto nível abaixo:

```text
                 [ draft model ]
                       |
          escreve 4 tokens sequencialmente
                       v
           +--------------------------+
           |  rascunho: t1 t2 t3 t4   |
           +--------------------------+
                       |
                       v
                [ target model ]
                       |
          um único forward pass nos 4
                       |
                       v
       +----------------------------------+
       | aceita t1, aceita t2, rejeita t3,|
       |     corrige t3, descarta t4      |
       +----------------------------------+
                       |
                       v
           continua a partir do prefixo aceito
```

Aqui, a mágica está na segunda etapa. O target model está verificando 4 ou 5 tokens de uma vez em uma única passagem. Ele está usando o poder de computação da GPU que antes ficava parado. O custo de memória para carregar os pesos do modelo é pago apenas uma vez, mas recebemos múltiplos tokens de volta.

Vamos usar uma analogia do mundo real.

Suponha que exista um engenheiro sênior muito cuidadoso e bem lento. Existe também um engenheiro júnior que é rápido, mas comete alguns erros. Sem Speculative Decoding, o engenheiro sênior escreve cada linha de código sozinho. Com Speculative Decoding, o engenheiro júnior escreve um rascunho rápido de 5 linhas. O engenheiro sênior lê todas as 5 linhas juntas, aprova as corretas, corrige a primeira errada e continua a partir dali. Na maioria das vezes, o júnior acerta pelo menos as primeiras linhas. Assim, o sênior revisa um lote em vez de escrever linha por linha do zero.

Essa é a ideia inteira.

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

## Passo a passo na prática

Agora, vamos percorrer uma rodada de Speculative Decoding para ver como isso funciona na prática. Suponha que o prompt até aqui seja "I love teaching AI" e o tamanho do rascunho (draft length) seja 4.

**Passo 1:** O draft model recebe "I love teaching AI" e gera 4 tokens um por um, como abaixo:

```text
Tokens de rascunho: "and", "Machine", "Learning", "today"
```

Como o draft model é pequeno, isso é muito rápido.

**Passo 2:** O target model recebe o prompt mais os 4 tokens de rascunho juntos. Em um único forward pass, o target model produz a distribuição de probabilidade para cada posição, como abaixo:

```text
Posição 1 (após "AI"):                          target prevê "and"      -> bate com o rascunho
Posição 2 (após "AI and"):                      target prevê "Machine"  -> bate com o rascunho
Posição 3 (após "AI and Machine"):              target prevê "Learning" -> bate com o rascunho
Posição 4 (após "AI and Machine Learning"):     target prevê "everyday" -> NÃO bate com "today"
```

**Passo 3:** Aceitamos os tokens até a primeira rejeição.

- "and" é aceito
- "Machine" é aceito
- "Learning" é aceito
- "today" é rejeitado. O target model preferiu "everyday" no lugar.

**Passo 4:** Substituímos o token rejeitado pela escolha do target model. Assim, aceitamos "and Machine Learning everyday".

**Passo 5:** Iniciamos a próxima rodada com o prompt "I love teaching AI and Machine Learning everyday".

Antes de vermos a verificação visualmente, vamos observar todas as entradas que entram no target model ao mesmo tempo em um único forward pass paralelo, como abaixo:

```text
Todas as 8 entradas entram no target model em paralelo (um único forward pass):

  Posição:      1       2        3            4       5       6          7           8
  Entrada:     "I"    "love"  "teaching"    "AI"    "and"  "Machine"  "Learning"  "today"
              \____________ prompt ____________/    \________ 4 tokens de rascunho ________/
                |       |        |           |       |        |          |           |
                v       v        v           v       v        v          v           v
              +---------------------------------------------------------------------+
              |             Target model (UM forward pass paralelo)                 |
              +---------------------------------------------------------------------+
                |       |        |           |       |        |          |           |
                v       v        v           v       v        v          v           v
  Prevê o     próx.   próx.    próx.       próx.   próx.    próx.      próx.       próx.
  próx token: token   token    token       token   token    token      token       token
```

Todas as 8 posições são processadas ao mesmo tempo. Em cada posição, o target model prevê qual deve ser o PRÓXIMO token. Portanto, obtemos 8 previsões de próximo token de uma só vez, em um único forward pass paralelo. Comparamos essas previsões com os 4 tokens de rascunho para decidir quais aceitar — todos os 4 verificados ao mesmo tempo, e não um por um.

Aqui está a mesma rodada representada visualmente abaixo:

```text
+----------+--------+----------+------------+------------+
| Posição  |   1    |    2     |     3      |     4      |
+----------+--------+----------+------------+------------+
| Rascunho | "and"  |"Machine" | "Learning" |  "today"   |
| Target   | "and"  |"Machine" | "Learning" | "everyday" |
| Decisão  |  [OK]  |  [OK]    |    [OK]    |   [FIX]    |
+----------+--------+----------+------------+------------+

O que acontece:
  - Posições 1, 2, 3: aceitas (rascunho bate com o target)
  - Posição 4: rejeitada, substituída por "everyday" do target

Tokens adicionados nesta rodada: "and" + "Machine" + "Learning" + "everyday"  =  4 tokens
Forward passes do target model usados: 1
```

Em uma única rodada, conseguimos 4 tokens em vez de apenas 1. O target model rodou somente uma vez. Esse é o ganho de velocidade.

Se todos os 4 tokens de rascunho tivessem sido aceitos, teríamos obtido 5 tokens em uma rodada. São 4 tokens de rascunho mais 1 token bônus. O bônus sai de graça porque o único forward pass do target model produz uma distribuição de probabilidade em cada posição, incluindo a posição logo após o último token de rascunho. Assim, ganhamos um token extra sem custo adicional.

Funciona perfeitamente.

## A etapa de verificação

Agora surge uma pergunta natural — como o target model decide se aceita ou rejeita um token de rascunho?

A versão simples é: se o token de rascunho for igual ao que o target model teria escolhido, aceite-o.

Mas essa não é a história completa. LLMs são probabilísticos. Eles nem sempre escolhem o único token mais provável. Eles [fazem amostragem a partir de uma distribuição de probabilidade](/blog/temperatura-em-llms-como-funciona). Portanto, não podemos simplesmente checar "o token de rascunho bateu com a principal escolha do target?". Precisamos de uma regra mais inteligente.

É aí que entra o **rejection sampling** (amostragem por rejeição). A regra funciona assim:

Para cada token de rascunho, temos duas probabilidades:

- `q(x)` = probabilidade de o draft model escolher esse token
- `p(x)` = probabilidade de o target model escolher esse token

A regra de aceitação é a seguinte:

```text
Se p(x) >= q(x):
    Sempre aceita
Senão:
    Aceita com probabilidade p(x) / q(x)
```

Vamos ver isso com números concretos.

**Exemplo 1: Token de rascunho "Machine" — o target concorda fortemente.**

- `q("Machine") = 0.6` (o draft model escolhe "Machine" com 60% de probabilidade)
- `p("Machine") = 0.8` (o target model escolhe "Machine" com 80% de probabilidade)

Como `p >= q` (0,8 >= 0,6), sempre aceitamos "Machine". O target model concorda, até mais fortemente do que o draft model. Portanto, não há motivo para rejeitar.

**Exemplo 2: Token de rascunho "today" — o target discorda.**

- `q("today") = 0.5` (o draft model escolhe "today" com 50% de probabilidade)
- `p("today") = 0.1` (o target model escolhe "today" com apenas 10% de probabilidade)

Como `p < q` (0,1 < 0,5), não aceitamos sempre. Aceitamos com probabilidade:

```text
p / q = 0.1 / 0.5 = 0.2
```

Então, 20% das vezes aceitamos "today" e 80% das vezes o rejeitamos. Jogamos uma moeda viciada para decidir.

A intuição é simples. Quando o target model concorda com o rascunho (`p >= q`), o rascunho está ótimo — aceite-o. Quando o target model discorda (`p < q`), o rascunho é arriscado — aceitamos apenas às vezes, de forma proporcional ao quanto o target model ainda acredita nele.

Se o token for rejeitado, não desistimos simplesmente. Fazemos a amostragem de um novo token a partir de uma distribuição corrigida que preenche a diferença entre os dois modelos. Essa diferença é calculada como `max(0, p(x) - q(x))` e depois normalizada.

Vamos ver isso com números. Suponha que, na posição rejeitada, três tokens sejam possíveis: "everyday", "today", "tomorrow". As probabilidades do rascunho e do target são as seguintes:

```text
              q(x)    p(x)
"everyday"    0.2     0.5
"today"       0.5     0.1
"tomorrow"    0.3     0.4
```

O rascunho escolheu "today", mas ele foi rejeitado pela regra de aceitação. Agora calculamos a distribuição corrigida `max(0, p - q)` para cada token e depois normalizamos, como abaixo:

```text
"everyday": max(0, 0.5 - 0.2) = 0.3
"today":    max(0, 0.1 - 0.5) = 0
"tomorrow": max(0, 0.4 - 0.3) = 0.1

Soma = 0.4

corrigida("everyday") = 0.3 / 0.4 = 0.75
corrigida("today")    = 0
corrigida("tomorrow") = 0.1 / 0.4 = 0.25
```

Assim, o substituto é amostrado dessa distribuição corrigida: "everyday" com 75% de probabilidade e "tomorrow" com 25% de probabilidade. A massa de probabilidade se desloca para os tokens que o target model queria mais do que o rascunho. "today" fica com zero porque o target não o queria — o rascunho o favoreceu demais.

A matemática aqui é cuidadosamente projetada para que a saída final do Speculative Decoding tenha **exatamente a mesma distribuição de probabilidade** que teríamos se rodássemos apenas o target model, token por token. Isso não é uma aproximação. É matematicamente o valor exato.

**Nota:** Pulamos intencionalmente a prova matemática completa aqui para manter este artigo curto e acessível. A prova mostra que a probabilidade de terminar com qualquer token `x` resulta exatamente em `p(x)`, independentemente do caminho que o algoritmo siga. Se tiver curiosidade pelos detalhes, você encontra a prova completa nos artigos originais de Speculative Decoding.

Essa é a propriedade mais importante do Speculative Decoding. Ganhamos velocidade e não perdemos nada em qualidade. Essa é a beleza do Speculative Decoding.

Nem toda técnica deixa essa distribuição intacta, porém. Algumas a deslocam de propósito por uma pequena fração. Temos um artigo detalhado sobre [Como Funciona o Watermarking em LLMs?](/blog/watermarking-em-llms-marca-dagua) que explica como um pequeno deslocamento como esse oculta um sinal dentro do texto gerado.

## Números reais e ganho de velocidade

Vamos colocar isso em perspectiva com números reais para enxergarmos claramente quanto tempo estamos economizando.

Suponha:

- O target model leva 50 milissegundos por token
- O draft model leva 5 milissegundos por token
- Usamos um tamanho de rascunho (draft length) de 4 tokens

**Sem Speculative Decoding (a linha de base):**

Cada token obriga um forward pass completo do target model.

```text
1 token = 1 passagem do target = 50 ms
```

Logo, gerar qualquer N tokens leva `N x 50 ms`.

**Com Speculative Decoding, uma rodada custa:**

```text
4 tokens de rascunho x 5 ms = 20 ms  (rascunho)
1 verificação do target     = 50 ms  (verificação dos 4 em paralelo)
Total por rodada            = 70 ms
```

O custo por rodada é fixo em 70 ms. O que muda é quantos tokens produzimos nessa rodada, o que depende de quantos tokens de rascunho são aceitos.

Vamos ver os três cenários.

**Melhor caso — todos os 4 tokens de rascunho são aceitos.** Recebemos 4 tokens aceitos mais 1 token bônus gratuito do target model, totalizando 5 tokens em 70 ms.

```text
Sem spec dec: 5 tokens x 50 ms = 250 ms
Com spec dec:                  = 70 ms
Ganho de velocidade: 250 / 70 = 3,57x
```

**Caso médio — 3 dos 4 tokens de rascunho são aceitos.** Os 3 primeiros tokens de rascunho são aceitos, e o 4º é rejeitado e substituído pela escolha do target model. Assim, avançamos 3 aceitos + 1 corrigido = 4 tokens (este é exatamente o caso mostrado no nosso passo a passo acima).

```text
Sem spec dec: 4 tokens x 50 ms = 200 ms
Com spec dec:                  = 70 ms
Ganho de velocidade: 200 / 70 = 2,86x
```

**Pior caso — 0 tokens de rascunho aceitos.** Mesmo aqui, ainda avançamos 1 token. Quando o primeiro token de rascunho é rejeitado, fazemos a amostragem de um substituto a partir da distribuição corrigida `max(0, p - q)` nessa posição, então o progresso é garantido e nunca é zero. Porém, desperdiçamos o tempo do rascunho.

```text
Sem spec dec: 1 token x 50 ms = 50 ms
Com spec dec:                 = 70 ms
Ganho de velocidade: 50 / 70 = 0,71x  (mais lento!)
```

Portanto, o Speculative Decoding é uma aposta. Quando o draft model concorda com o target model, ganhamos muito. Quando discorda, pagamos uma pequena penalidade. A aposta compensa desde que a taxa média de aceitação seja alta o suficiente, o que normalmente acontece para famílias de modelos semelhantes.

**Agora, vamos ver o impacto visível para o usuário** em uma resposta completa.

Suponha que o usuário faça uma pergunta e o target model precise gerar uma resposta de 200 tokens. Como exemplo, considere o caso médio acima, em que avançamos 4 tokens por rodada (3 tokens de rascunho aceitos mais 1 token corrigido na posição rejeitada). Em cargas de trabalho reais, esse número pode variar entre 1 e 5 — estamos usando 4 apenas como exemplo ilustrativo. A conta fica assim:

```text
Sem Speculative Decoding:
  200 tokens x 50 ms = 10.000 ms = 10,0 segundos

Com Speculative Decoding:
  Custo por rodada: 4 tokens de rascunho x 5 ms + 1 passagem do target x 50 ms = 70 ms
  Tokens por rodada (média): 4
  Rodadas necessárias: 200 tokens / 4 tokens por rodada = 50 rodadas
  Tempo total: 50 rodadas x 70 ms = 3.500 ms = 3,5 segundos

Tempo economizado: 6,5 segundos (ganho de velocidade de 2,86x)
```

Aqui está a mesma comparação exibida em uma linha do tempo:

```text
Tempo (segundos):  0    1    2    3    4    5    6    7    8    9    10

Sem:               |==================================================|  10,0s
                   (200 passagens do target, uma por token)

Com:               |==================|                                   3,5s
                   (50 rodadas, 4 tokens cada)

                                       <------- 6,5s economizados ------->
```

O usuário espera 3,5 segundos em vez de 10 segundos pela mesma resposta. Esse é o ganho visível para o usuário.

Na prática, o ganho de velocidade varia de 2x a 3x na maioria das cargas de trabalho. O número exato depende de:

- Quão bem o draft model pequeno acompanha o target model grande
- Qual é o tamanho do rascunho
- Quão semelhante o estilo de entrada é ao que o draft model já viu

Quanto mais o draft model se comporta de forma parecida com o target model, maior é a taxa de aceitação e maior é o ganho de velocidade.

**Mantenha-se atualizado:** assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

## Onde ele é usado

O Speculative Decoding é usado em muitos sistemas de LLM em produção hoje em dia.

Alguns exemplos reais:

- [**vLLM**](/blog/como-funciona-vllm), [**SGLang**](/blog/como-funciona-sglang) e [**TensorRT-LLM**](/blog/como-funciona-tensorrt-llm) oferecem suporte nativo a Speculative Decoding para servir modelos grandes.
- Modelos **Llama** frequentemente combinam um Llama pequeno com um Llama grande para acelerar a inferência.
- O **DeepSeek-V3** treina o modelo com um objetivo auxiliar chamado [Multi-Token Prediction (MTP)](https://outcomeschool.com/blog/decoding-deepseek-v4), que adiciona um módulo extra leve (uma camada transformer mais uma cabeça de saída) que aprende a prever o próximo token em uma posição futura. Na inferência, esse módulo atua como um gerador de rascunho embutido para speculative decoding, dispensando um draft model separado. A DeepSeek relata cerca de 1,8x de aceleração na geração com isso.

A ideia possui tantas variantes porque é uma das maneiras mais baratas de obter um ganho de velocidade de 2x a 3x no serving de LLMs sem treinar novamente o modelo grande.

Se quisermos nos aprofundar em vLLM, Engenharia de Inferência de LLMs e Deploy e Serving de Modelos de ponta a ponta, há um programa completo sobre isso — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Trade-offs

O Speculative Decoding torna a geração mais rápida, mas traz alguns trade-offs:

- Precisamos de um segundo modelo. O draft model consome memória extra na GPU. Para implantações muito grandes, isso faz diferença.
- Os dois modelos precisam compartilhar o mesmo [tokenizador](/blog/tokenizacao-em-llms). Se os vocabulários de tokens forem diferentes, os tokens de rascunho não vão se alinhar com a entrada esperada pelo target model.
- A taxa de aceitação depende do quanto o draft model e o target model concordam. Se o draft model for muito diferente do target, a maioria dos tokens de rascunho é rejeitada e desperdiçamos tempo.
- Para saídas muito curtas, o overhead de rodar dois modelos pode anular o ganho de velocidade.
- O tamanho do rascunho precisa ser calibrado. Curto demais e não obtemos grande ganho de velocidade. Longo demais e desperdiçamos tokens que acabam sendo rejeitados.
- O ganho de velocidade aparece melhor em tamanhos de batch baixos, onde o decode é limitado pela largura de banda de memória (memory-bandwidth bound) e a computação da GPU fica ociosa. Em tamanhos de batch muito altos, a GPU já está sendo mantida ocupada pelo [Continuous Batching](/blog/continuous-batching-em-llms), de modo que a computação ociosa que alimenta o Speculative Decoding não existe mais. O ganho encolhe e, em alguns casos, pode até se inverter.

Para a maioria das cargas de trabalho de serving de modelos grandes, o trade-off vale a pena. O usuário recebe uma resposta mais rápida e a GPU é usada com mais eficiência.

Métodos mais recentes eliminam totalmente o segundo modelo, permitindo que o próprio modelo grande faça o rascunho para si mesmo. Temos um artigo detalhado sobre [Medusa](https://outcomeschool.com/blog/decoding-medusa) que explica como cabeças extras de decodificação fazem o rascunho.

O EAGLE dá um passo além ao gerar o rascunho a partir das features internas suaves do modelo em vez de seus tokens de saída ruidosos. Temos um artigo detalhado sobre [EAGLE](https://outcomeschool.com/blog/decoding-eagle) que cobre isso de ponta a ponta.

A [N-gram Speculation](https://outcomeschool.com/blog/n-gram-speculation-in-llms) vai na direção oposta e não precisa de nenhum modelo para fazer o rascunho. Ela procura os últimos tokens no próprio prompt, copia o que veio depois deles como rascunho e deixa o modelo grande verificar — algo que funciona muito bem quando a resposta repete trechos da entrada.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **O problema:** LLMs geram um token de cada vez. Cada token força o modelo grande inteiro a rodar uma vez. O poder de computação da GPU fica ocioso enquanto a memória é carregada. Isso é lento.
- **A ideia central:** usar um draft model pequeno e rápido para escrever alguns tokens. Usar o target model grande e lento para verificar todos eles em um único forward pass paralelo.
- **A regra de aceitação:** cada token de rascunho é aceito ou rejeitado com base em uma regra matemática chamada rejection sampling. A matemática garante que a saída final corresponda exatamente ao que o modelo grande produziria sozinho.
- **O benefício:** aceleração de 2x a 3x sem perda de qualidade.
- **O custo:** memória extra de GPU para o draft model, e o ganho de velocidade depende do quanto os dois modelos concordam.
- **Em palavras simples:** Speculative Decoding = Um modelo pequeno faz o rascunho dos tokens + O modelo grande verifica todos em paralelo.

O Speculative Decoding é uma daquelas técnicas raras que entregam velocidade sem abrir mão da qualidade. Ele não muda o modelo. Não muda a saída. Apenas usa a GPU de forma mais inteligente.

É por isso que praticamente todo sistema moderno de serving de LLMs oferece suporte a ele hoje.

## Perguntas Frequentes

### O Speculative Decoding reduz a qualidade da resposta?

Não. A regra de rejection sampling é projetada para que a saída final tenha exatamente a mesma distribuição de probabilidade que rodar o target model sozinho, token por token. Isso não é uma aproximação. Ganhamos velocidade e não perdemos nada em qualidade.

### O Speculative Decoding pode deixar a geração mais lenta?

Sim, em alguns casos. Se nenhum token de rascunho for aceito, uma rodada custa mais do que uma única passagem do target, por exemplo 70 ms em vez de 50 ms. O ganho também pode diminuir ou até se inverter em tamanhos de batch muito altos, e saídas muito curtas podem não se beneficiar por causa do overhead de dois modelos.

### O draft model e o target model precisam ter o mesmo tokenizador?

Sim. Os dois modelos precisam compartilhar o mesmo tokenizador. Se os vocabulários de tokens forem diferentes, os tokens de rascunho não vão corresponder à entrada esperada pelo target model.

### Sempre precisamos de um draft model separado?

Não. O DeepSeek-V3 usa Multi-Token Prediction, onde um módulo extra leve atua como um gerador de rascunho embutido. O Medusa permite que o próprio modelo grande gere rascunhos usando cabeças extras de decodificação. Já a N-gram Speculation não precisa de nenhum modelo para gerar rascunhos, pois copia o rascunho diretamente do prompt.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/speculative-decoding).
