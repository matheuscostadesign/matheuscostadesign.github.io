---
title: "Memória de GPU em LLMs: como calcular e otimizar o consumo de VRAM"
description: "Um LLM usa memória de GPU (VRAM) para três partes: pesos do modelo, KV Cache e overhead. Veja como calcular e otimizar esse consumo na prática."
slug: memoria-de-gpu-em-llms-vram
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/llm-gpu-memory.webp
imageCaption: "Ilustração do uso de memória de GPU (VRAM) em LLMs dividida entre pesos do modelo, KV Cache e overhead de execução."
comments: true
---

Um LLM usa memória de GPU para três coisas: os pesos do modelo, o KV Cache e uma parcela de overhead. Por isso, a fórmula simples é `VRAM = pesos + KV Cache + overhead`.

Neste artigo, vamos aprender como um LLM utiliza a memória de GPU. Também vamos ver o que é a memória de GPU, a fórmula `VRAM = pesos + KV Cache + overhead`, quanto espaço os pesos, o KV Cache e o overhead ocupam individualmente, um exemplo completo resolvido passo a passo e como podemos reduzir o consumo de memória de GPU.

Vamos abordar os seguintes tópicos:

- O que é memória de GPU (VRAM)?
- A fórmula simples para o uso de memória de GPU
- O que são os pesos e quanta memória eles ocupam
- O que é o KV Cache e quanta memória ele ocupa?
- O que é o overhead?
- Um exemplo completo passo a passo
- Como reduzir o uso de memória de GPU

## O que é memória de GPU (VRAM)?

**A memória de GPU é o armazenamento de alta velocidade que fica posicionado diretamente ao lado da GPU. Ela é chamada de VRAM, sigla para Video RAM.**

A VRAM é a memória de trabalho que pertence à GPU. Tudo o que a GPU precisa consultar enquanto trabalha precisa ser colocado dentro desse espaço de trabalho.

Vamos imaginar um cozinheiro preparando uma refeição. O cozinheiro é a GPU. A bancada da cozinha é a VRAM. O cozinheiro só consegue trabalhar com os itens que já estão colocados sobre a bancada.

Se a bancada for pequena, o cozinheiro não consegue manter muitos itens sobre ela. Da mesma forma, se a VRAM for pequena, a GPU não consegue manter um modelo grande e uma conversa longa ao mesmo tempo.

A VRAM é limitada. Uma única GPU pode ter 16 GB, 24 GB, 40 GB ou 80 GB de VRAM. Portanto, precisamos entender exatamente para onde vai essa memória limitada.

Temos um artigo detalhado sobre [como uma GPU funciona para Deep Learning](/blog/como-gpu-funciona-deep-learning) que explica passo a passo como a GPU realiza esse trabalho.

Agora, a próxima grande pergunta é: onde toda essa memória de GPU é utilizada? A resposta está na fórmula simples.

## A fórmula simples para o uso de memória de GPU

Quando executamos um LLM em uma GPU, a VRAM é utilizada por três componentes.

**VRAM = pesos + KV Cache + overhead**

Assim, o total de memória de GPU utilizada é a soma de três partes:

- **Pesos (Weights)** são os números aprendidos pelo modelo que carregamos uma única vez.
- **[KV Cache](/blog/kv-cache-em-llms)** é a memória de curto prazo da conversa atual.
- **Overhead** é o espaço extra de trabalho de que a GPU precisa durante a execução.

Podemos visualizar isso no diagrama abaixo:

```text
+----------------------------------------------------+
|               Memória de GPU (VRAM)                |
+----------------------------------------------------+
|                                                    |
|  +------------+   +------------+   +------------+  |
|  |   Pesos    | + |  KV Cache  | + |  Overhead  |  |
|  | (carregado |   | (cresce    |   | (espaço de |  |
|  |  uma vez,  |   |  com os    |   |  rascunho  |  |
|  |  fixo)     |   |  tokens)   |   |  e sistema)|  |
|  +------------+   +------------+   +------------+  |
|                                                    |
+----------------------------------------------------+
```

Aqui podemos ver que toda a VRAM é compartilhada por três partes que ficam lado a lado. Os pesos são carregados uma única vez e permanecem fixos. O KV Cache cresce à medida que a conversa fica mais longa. O overhead é o espaço de rascunho de trabalho. A soma dessas três partes precisa caber dentro da VRAM limitada.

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School prepara você para essa jornada.

Vamos entender cada uma dessas três partes individualmente.

## O que são os pesos e quanta memória eles ocupam

**Pesos são os números que o modelo aprendeu durante o treinamento. Eles representam o conhecimento do modelo.**

Os pesos são milhões ou bilhões de números que determinam como o modelo se comporta. Quando ouvimos dizer que um modelo tem "7 bilhões de parâmetros", esses parâmetros são os pesos. Eles não mudam enquanto conversamos com o modelo; eles só mudam durante o treinamento.

Para usar o modelo, precisamos carregar todos esses pesos na VRAM primeiro. Isso acontece uma única vez, quando o modelo é inicializado.

Agora a pergunta é: quanta memória os pesos ocupam? Isso depende de quantos pesos existem e de quantos bytes cada peso consome.

Cada número é armazenado usando uma determinada quantidade de bytes. Uma escolha comum é usar 2 bytes por peso. Esse formato de 2 bytes costuma ser chamado de `FP16` ou meia precisão (*half precision*).

Assim, o cálculo de memória para os pesos é simples, como mostrado abaixo:

```python
number_of_weights = 7_000_000_000
bytes_per_weight = 2

weights_memory_bytes = number_of_weights * bytes_per_weight
weights_memory_gb = weights_memory_bytes / (1024 ** 3)

print(weights_memory_gb)
```

Neste exemplo, pegamos um modelo com 7 bilhões de pesos. Cada peso ocupa 2 bytes em `FP16`. Multiplicamos 7 bilhões por 2 para obter 14 bilhões de bytes. Quando dividimos esse valor por 1024 três vezes para converter bytes em gigabytes, obtemos cerca de 13 GB.

Portanto, apenas para carregar um modelo de 7 bilhões de parâmetros, precisamos de aproximadamente 13 GB de VRAM.

É assim que os pesos utilizam a memória de GPU. Agora, vamos passar para o KV Cache.

## O que é o KV Cache e quanta memória ele ocupa?

Um LLM lê e escreve texto um token por vez. Um **[token](/blog/tokenizacao-em-llms)** é um pequeno pedaço de texto, como uma palavra ou parte de uma palavra. Para facilitar o entendimento, podemos pensar em um token como aproximadamente uma palavra.

Quando o modelo gera o próximo token, ele precisa olhar para trás e considerar todos os tokens anteriores. Se a conversa tem 1.000 tokens, o modelo analisa todos os 1.000 tokens para decidir qual será o próximo.

Se o modelo recalculasse tudo a cada novo token gerado, ele repetiria o mesmo trabalho várias vezes. Isso seria muito lento e ineficiente.

É aí que entra o **KV Cache** para resolver o problema.

**O KV Cache é a memória onde o modelo armazena os resultados que já calculou para os tokens anteriores, para que não precise calculá-los novamente.**

KV Cache = Key Cache + Value Cache. Para cada token, o modelo calcula dois elementos chamados [Key e Value](https://outcomeschool.com/blog/math-behind-attention-qkv). Em vez de descartá-los, o modelo os salva na VRAM. Assim, o próximo token pode reutilizá-los diretamente.

Imagine que estamos resolvendo um problema longo de matemática no papel. Em vez de refazer as etapas anteriores toda vez, mantemos nossos resultados intermediários anotados e os reutilizamos. O KV Cache é exatamente esse bloco de anotações.

Isso torna o modelo muito mais rápido. O KV Cache cresce a cada novo token. Quanto mais longa for a conversa, maior o KV Cache se torna.

Podemos visualizar o crescimento do KV Cache da seguinte maneira:

```text
Token 1   |  KV Cache: [K1,V1]
Token 2   |  KV Cache: [K1,V1][K2,V2]
Token 3   |  KV Cache: [K1,V1][K2,V2][K3,V3]
Token 4   |  KV Cache: [K1,V1][K2,V2][K3,V3][K4,V4]
   .      |
   .      |  (continua crescendo a cada novo token)
   .      |
Token N   |  KV Cache: [K1,V1][K2,V2] ... [KN,VN]

          |--- cada vez maior --->
```

Aqui podemos ver que cada novo token adiciona seu próprio par de Key e Value ao KV Cache e nada é descartado. Assim, o cache que começou minúsculo no token 1 continua crescendo a cada token, e uma conversa longa acaba gerando um KV Cache grande.

A pergunta então é: quanta memória o KV Cache ocupa? Isso depende do comprimento do texto, do tamanho do modelo e do número de camadas dentro do modelo.

Uma **camada (layer)** é um estágio de processamento dentro do modelo. Um modelo possui muitas camadas empilhadas uma após a outra, e cada camada mantém sua própria Key e seu próprio Value para cada token. Portanto, mais camadas e mais tokens significam um KV Cache maior.

Vamos ver um cálculo simples abaixo:

```python
num_tokens = 4000
num_layers = 32
hidden_size = 4096
bytes_per_number = 2

kv_cache_bytes = 2 * num_tokens * num_layers * hidden_size * bytes_per_number
kv_cache_gb = kv_cache_bytes / (1024 ** 3)

print(kv_cache_gb)
```

Aqui podemos entender cada parte do cálculo. Multiplicamos por 2 porque armazenamos tanto a Key quanto o Value. Multiplicamos pelo número de tokens (`4000`), porque cada token precisa de sua própria entrada. Multiplicamos pelo número de camadas (`32`), porque cada camada mantém sua própria cópia. Por fim, multiplicamos pelo `hidden_size` (`4096`, o tamanho do vetor interno do modelo) e pelos bytes por número (`2` em FP16) para obter o tamanho total. Para 4.000 tokens, o resultado fica em torno de 2 GB.

**Nota:** Este cálculo vale para um modelo em que cada cabeça de atenção (*attention head*) mantém sua própria Key e seu próprio Value, como o Llama 2 7B. Muitos modelos mais recentes [compartilham Keys e Values entre cabeças de atenção](https://outcomeschool.com/blog/grouped-query-attention), fazendo com que seu KV Cache seja menor.

Agora, repare em um detalhe importante. Se um usuário tem uma conversa de 4.000 tokens, o KV Cache consome cerca de 2 GB. Se 10 usuários estiverem conversando ao mesmo tempo, precisaremos de cerca de 20 GB apenas para o KV Cache. É por isso que conversas longas e muitos usuários simultâneos podem lotar a memória de GPU muito rapidamente.

É assim que o KV Cache consome memória de GPU. Agora, vamos entender o overhead.

Para aprender KV Cache, PagedAttention e vLLM em profundidade, conheça o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que é o overhead?

**Overhead é a memória extra de GPU utilizada por tudo aquilo que não são os pesos nem o KV Cache.**

Em palavras simples, o overhead é o espaço de rascunho de que a GPU precisa enquanto executa seu trabalho.

Voltando à analogia do cozinheiro: os ingredientes são os pesos. As anotações sobre o prato atual são o KV Cache. Mas o cozinheiro também precisa de espaço livre na bancada para cortar, misturar e mexer os alimentos. Esse espaço livre de trabalho é o overhead.

O overhead inclui resultados temporários criados durante os cálculos, a memória consumida pelo software que gerencia a GPU e pequenos blocos reservados. Não é possível zerar esse valor — ele sempre existe.

Como estimativa aproximada, costumamos reservar cerca de 1 GB a 2 GB para o overhead, ou algo entre 10% e 20% do total. O número exato depende do modelo e do software utilizado, então sempre mantemos uma margem de segurança para ele.

É assim que o overhead utiliza a memória de GPU. Agora, vamos juntar as três partes em um único exemplo.

## Um exemplo completo passo a passo

A melhor maneira de fixar esse conceito é através de um exemplo prático.

Suponha que temos um modelo de 7 bilhões de parâmetros. Estamos usando `FP16`, logo cada número ocupa 2 bytes. Queremos atender um usuário com uma conversa de 4.000 tokens. Vamos somar a memória passo a passo.

**Passo 1:** Calcular a memória dos pesos. Temos 7 bilhões de pesos, cada um ocupando 2 bytes. Isso dá cerca de 13 GB.

**Passo 2:** Calcular a memória do KV Cache. Para uma conversa de 4.000 tokens nesse modelo, isso dá cerca de 2 GB.

**Passo 3:** Adicionar o overhead. Reservamos cerca de 1 GB para o espaço de rascunho e o software.

**Passo 4:** Somar as três partes. 13 GB mais 2 GB mais 1 GB resulta em cerca de 16 GB.

Veja o resumo organizado na tabela abaixo para facilitar a visualização:

| Parte | O que é | Memória |
| --- | --- | --- |
| Pesos | O conhecimento aprendido pelo modelo | Cerca de 13 GB |
| KV Cache | A memória de curto prazo da conversa | Cerca de 2 GB |
| Overhead | O espaço de rascunho de trabalho | Cerca de 1 GB |
| Total | Memória total de GPU necessária | Cerca de 16 GB |

Portanto, um modelo de 7 bilhões de parâmetros precisa de cerca de 16 GB de VRAM para atender um usuário com folga. É por isso que uma GPU de 24 GB é uma escolha tão comum para executar esse tipo de modelo em `FP16`.

**Mantenha-se atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

Agora, vamos ver como podemos reduzir esse consumo.

## Como reduzir o uso de memória de GPU

Aprendemos que `VRAM = pesos + KV Cache + overhead`. Portanto, para usar menos memória, precisamos reduzir uma ou mais dessas três partes.

O primeiro grande recurso é a **[quantização](/blog/quantizacao-de-modelos-llms)**. Quantização significa armazenar cada peso usando menos bytes. Em vez de 2 bytes por peso, podemos usar 1 byte ou até menos. Isso corta diretamente a memória ocupada pelos pesos.

Com 1 byte por peso, um modelo de 7 bilhões de parâmetros passa a ocupar cerca de 6,5 GB em vez de 13 GB. O modelo perde um pouco de precisão, mas passa a caber em uma GPU menor.

O segundo recurso é **limitar o comprimento da conversa**. O KV Cache cresce a cada token. Se mantivermos as conversas mais curtas, o KV Cache permanece menor. Por isso, definimos um limite para a quantidade de tokens permitidos. Temos um artigo detalhado sobre [KV Cache Compression](https://outcomeschool.com/blog/kv-cache-compression) que apresenta outras técnicas aprofundadas para encolher o KV Cache.

O terceiro recurso é usar um **modelo menor**. Um modelo de 7 bilhões de parâmetros exige mais memória do que um modelo de 3 bilhões de parâmetros. Se um modelo menor for suficiente para o nosso caso de uso, economizamos bastante memória de pesos.

O quarto recurso é adotar um **gerenciamento mais eficiente do KV Cache**. Motores modernos de inferência [armazenam o KV Cache em pequenos blocos](/blog/paged-attention-em-llms), desperdiçando pouquíssima memória. Isso nos permite atender muito mais usuários com a mesma GPU.

Assim, dependendo do nosso caso de uso, podemos combinar essas estratégias para encaixar o modelo na memória de GPU que temos disponível.

Com isso, agora você entende como um LLM utiliza a memória de GPU e como os pesos, o KV Cache e o overhead se somam para compor o consumo total de VRAM.

## Perguntas Frequentes

### Os pesos consomem mais memória de GPU conforme a conversa fica mais longa?

Não. Os pesos são carregados na VRAM uma única vez, quando o modelo é inicializado, e permanecem fixos enquanto conversamos com o modelo. Apenas o KV Cache cresce a cada novo token, portanto uma conversa mais longa aumenta a memória do KV Cache, não a memória dos pesos.

### Por que atender vários usuários ao mesmo tempo exige tanta memória de GPU a mais?

Cada conversa de usuário precisa do seu próprio KV Cache. Para um modelo de 7 bilhões de parâmetros em FP16, uma conversa de 4.000 tokens consome cerca de 2 GB de KV Cache. Se 10 usuários estiverem conversando simultaneamente, precisaremos de aproximadamente 20 GB apenas para o KV Cache, o que lota a memória da GPU muito rapidamente.

### Um modelo de 7 bilhões de parâmetros cabe em uma GPU menor?

Sim, com quantização. Em FP16, com 2 bytes por peso, apenas os pesos consomem cerca de 13 GB, e o total para um usuário fica em torno de 16 GB. Com 1 byte por peso, os pesos passam a ocupar cerca de 6,5 GB. O modelo perde um pouco de precisão, mas passa a caber em uma GPU menor.

### Podemos reduzir o overhead a zero?

Não. O overhead é o espaço de rascunho que a GPU precisa enquanto trabalha, incluindo resultados temporários, a memória usada pelo software que opera a GPU e pequenos blocos reservados. Ele sempre está presente. Como estimativa aproximada, reservamos cerca de 1 GB a 2 GB, ou entre 10% e 20% do total, como margem de segurança.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/llm-gpu-memory).
