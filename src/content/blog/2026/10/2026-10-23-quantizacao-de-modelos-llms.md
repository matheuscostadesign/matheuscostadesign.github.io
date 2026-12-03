---
title: "Quantização de Modelos: como reduzir precisão numérica para rodar LLMs com menos memória"
description: "A Quantização de Modelos armazena e calcula pesos em menor precisão, reduzindo memória e acelerando LLMs para rodar até em notebooks ou celulares."
slug: quantizacao-de-modelos-llms
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/how-does-model-quantization-work.webp
imageCaption: "Representação visual da Quantização de Modelos reduzindo a precisão numérica de FP32 para INT8 e INT4 para economizar memória."
comments: true
---

A Quantização de Modelos (Model Quantization) é o processo de armazenar e calcular os números de um modelo em menor precisão, para que o modelo ocupe menos memória e rode mais rápido. Em palavras simples, usamos números menores e mais simples no lugar de números grandes e detalhados.

Neste artigo, vamos aprender como funciona a Quantização de Modelos. Também veremos por que precisamos dela, como ela encolhe grandes modelos de IA e como permite rodá-los em um notebook, em um celular ou em uma única GPU.

Vamos abordar os seguintes tópicos:

- O que é Quantização de Modelos?
- Como os números usam bits (FP32, INT8, INT4)
- Por que menos bits significa menos memória e maior velocidade
- O mecanismo central: scale e zero-point
- Quantização Simétrica vs Assimétrica
- Quantização Per-tensor vs Per-channel
- Post-Training Quantization (PTQ) vs Quantization-Aware Training (QAT)
- Quantização Weight-only vs Weight-and-activation
- O problema dos outliers em LLMs
- Métodos populares: GPTQ, AWQ, bitsandbytes, GGUF / llama.cpp
- O trade-off de precisão e rodando LLMs localmente
- Resumindo a Quantização de Modelos

## O que é Quantização de Modelos?

**A Quantização de Modelos é o processo de armazenar e calcular os números de um modelo em menor precisão, fazendo com que ele ocupe menos memória e rode mais rápido.**

Em palavras simples, quantização significa usar números menores e mais simples no lugar de números grandes e detalhados.

Antes de irmos mais fundo, vamos entender algo básico. Um modelo de IA é, em sua essência, apenas uma coleção gigantesca de números. Esses números são chamados de **pesos (weights)**. Um modelo aprende ajustando esses pesos durante o treinamento. Um modelo de linguagem grande pode ter bilhões desses números.

Normalmente, cada um desses números é armazenado em uma forma muito detalhada e de alta precisão. A quantização pega esses números detalhados e os arredonda para uma forma muito mais simples. Por exemplo, passamos de um número decimal detalhado como `0.7319284` para um número inteiro simples como `94`. O número inteiro pode parecer maior visualmente, mas precisa de muito menos bits para ser armazenado, e é isso que torna o modelo menor.

Digamos que temos uma foto em alta resolução que ocupa muito espaço no nosso celular. Nós a comprimimos em um arquivo menor. A foto continua parecendo quase igual, mas agora ocupa muito menos espaço. A quantização faz a mesma coisa com um modelo. Nós o deixamos menor enquanto tentamos mantê-lo quase tão bom quanto o original.

Essa é a ideia básica. Agora, para entender verdadeiramente como ela funciona, precisamos primeiro entender como os números são armazenados usando bits.

## Como os números usam bits (FP32, INT8, INT4)

Um computador armazena tudo usando **bits**. Um bit é a menor unidade de informação possível. Ele pode ser apenas `0` ou `1`.

Para armazenar um número, o computador usa um grupo de bits. Mais bits significa que podemos armazenar um número mais detalhado e preciso. Menos bits significa um número mais simples, com menos detalhes.

Vamos ver os formatos comuns usados em modelos de IA.

**FP32** significa um número de ponto flutuante (floating-point) que usa 32 bits. "Ponto flutuante" é apenas a forma como o computador armazena números com parte decimal, como `0.7319284` ou `-12.55`. O FP32 é muito preciso. Ele consegue armazenar valores muito grandes, muito pequenos e altamente detalhados. Esse é o formato que a maioria dos modelos usa durante o treinamento.

**FP16** e **BF16** usam 16 bits. Eles também armazenam números decimais, mas com menos detalhes do que o FP32. Eles ocupam metade do tamanho do FP32.

**INT8** significa um número inteiro (integer) que usa 8 bits. "Inteiro" significa um número sem parte decimal, como `94` ou `-12`. Com 8 bits, podemos armazenar apenas 256 valores diferentes, de `-128` até `127`.

**INT4** significa um número inteiro que usa apenas 4 bits. Com 4 bits, podemos armazenar somente 16 valores diferentes.

Vamos colocar os tamanhos lado a lado para facilitar o entendimento.

| Formato | Bits | O que armazena | Nível de detalhe |
| --- | --- | --- | --- |
| FP32 | 32 | decimais, muito preciso | muito alto |
| FP16 | 16 | decimais, menos preciso | alto |
| BF16 | 16 | decimais, faixa ampla | alto |
| INT8 | 8 | números inteiros, 256 valores | baixo |
| INT4 | 4 | números inteiros, 16 valores | muito baixo |

Aqui podemos ver que, conforme descemos na tabela, a quantidade de bits cai. Menos bits significa que cada número é mais simples e ocupa menos espaço. Essa é a ideia-chave por trás do motivo pelo qual a quantização economiza tanto.

## Por que menos bits significa menos memória e maior velocidade

Agora que entendemos os bits, vamos ver por que menos bits nos ajudam tanto.

**Menos memória.** Cada peso em FP32 ocupa 32 bits, o que equivale a 4 bytes. O mesmo peso em INT8 ocupa 8 bits, o que equivale a 1 byte. Portanto, INT8 é 4 vezes menor. Já o INT4 é 8 vezes menor que o FP32.

Digamos que um modelo tenha 7 bilhões de pesos. Em FP32, isso precisa de [cerca de 28 GB de memória](/blog/memoria-de-gpu-em-llms-vram). O mesmo modelo em INT8 precisa de cerca de 7 GB. Em INT4, precisa de apenas cerca de 3,5 GB. Assim, um modelo que não cabia na nossa máquina agora cabe em uma única [GPU](/blog/como-gpu-funciona-deep-learning), ou até roda em um bom notebook.

Podemos visualizar essa redução para um modelo de 7 bilhões de pesos da seguinte forma:

```text
FP32  (4 bytes cada)  +--------------------------------+  cerca de 28 GB
INT8  (1 byte cada)   +--------+                          cerca de  7 GB
INT4  (0,5 byte cada) +----+                              cerca de 3,5 GB
```

Aqui podemos ver que o mesmo modelo fica drasticamente menor conforme usamos menos bits por peso. A estrutura do modelo não muda, apenas o tamanho de cada número muda. É isso que transforma um modelo que precisava de um data center em um que cabe na nossa própria máquina.

**Maior velocidade.** Números menores se movem mais rápido. Quando um modelo é executado, o computador lê constantemente pesos da memória e faz cálculos com eles. Mover 1 byte é muito mais rápido do que mover 4 bytes. Além disso, a matemática com inteiros costuma ser mais rápida do que a matemática com decimais em muitos chips. Assim, o modelo não só cabe melhor na memória, como também roda mais rápido e consome menos energia.

É por isso que a quantização entra em cena. Obtemos um modelo menor, respostas mais rápidas e custo menor. O preço que pagamos é uma pequena perda de precisão, e discutiremos esse trade-off mais adiante.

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

Agora, a grande pergunta é: como realmente transformamos um número FP32 detalhado em um pequeno número INT8 sem perder tudo? Vamos entender o mecanismo central.

## O mecanismo central: scale e zero-point

Este é o coração da quantização, então vamos com calma.

Nossos pesos são números decimais distribuídos ao longo de alguma faixa, por exemplo, de `-1.0` até `1.0`. Queremos mapear cada número dessa faixa para um pequeno conjunto de inteiros, por exemplo, os 256 valores que o INT8 consegue guardar.

Para fazer isso, usamos dois valores auxiliares. Eles são o **scale (escala)** e o **zero-point (ponto zero)**.

O **scale** nos diz quanto de valor real cada passo inteiro representa. É o tamanho de um único degrau.

O **zero-point** é o número inteiro que representa o valor real zero.

Em palavras simples, o scale estica ou comprime os inteiros para cobrir nossa faixa, e o zero-point os desloca para que fiquem alinhados corretamente.

A fórmula para ir de um número real para um inteiro é a seguinte:

```text
quantized_int = round(real_value / scale) + zero_point
```

E para obter de volta um número real aproximado a partir do inteiro, usamos a fórmula abaixo:

```text
real_value ≈ (quantized_int - zero_point) * scale
```

Aqui podemos ver que quantizar e depois desquantizar não nos devolve o número original exato. Obtemos algo próximo. Essa pequena diferença é o erro de arredondamento, e é a fonte da perda de precisão.

Vamos usar um exemplo concreto para tornar isso bem claro.

Suponha que nossos pesos variem de `-1.0` a `1.0`, e queremos mapeá-los para valores INT8 de `0` a `255`. Lembre-se de que o INT8 nos dá 256 espaços, e aqui estamos simplesmente rotulando-os de `0` a `255`.

**Passo 1:** A faixa completa é `1.0 - (-1.0) = 2.0`. Temos 255 passos disponíveis. Portanto, o scale é `2.0 / 255 ≈ 0.00784`.

**Passo 2:** O valor real zero deve ser mapeado para o meio, então o zero-point fica em torno de `128`.

**Passo 3:** Agora pegue um peso real `0.5`. Calculamos `round(0.5 / 0.00784) + 128 = round(63.7) + 128 = 64 + 128 = 192`.

**Passo 4:** Para lê-lo de volta, calculamos `(192 - 128) * 0.00784 ≈ 0.502`.

Armazenamos `0.5` e recuperamos `0.502`. Muito próximo. A minúscula diferença é o erro de arredondamento de que falamos.

Podemos visualizar esse mapeamento como uma reta numérica sendo comprimida em espaços inteiros, conforme abaixo:

```text
real (FP32):  -1.0 ........... 0.0 ........ 0.5 ......... 1.0
                |               |            |             |
                v               v            v             v
int  (INT8):    0 ............ 128 ......... 192 ........ 255
              (mín)       (zero-point)                   (máx)

              <-- cada passo = scale (cerca de 0.00784) -->
```

Aqui podemos ver que a ampla faixa de valores decimais reais é mapeada para o pequeno conjunto de espaços inteiros. O zero-point `128` marca onde o valor real `0.0` cai, e o scale é o tamanho de um passo entre os espaços. O valor real `0.5` cai no espaço inteiro `192`, exatamente como calculamos.

Esse é o motor que alimenta toda a quantização. Todo o resto resume-se a escolhas inteligentes sobre como definimos a faixa, o scale e o zero-point.

Para aprender Quantização e Compressão de Modelos desde o zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Quantização Simétrica vs Assimétrica

Agora que conhecemos o scale e o zero-point, vamos olhar duas maneiras de configurá-los.

A **Quantização Simétrica (Symmetric Quantization)** usa uma faixa centralizada em torno do zero, como `-1.0` até `1.0`, mapeada para inteiros com sinal como `-127` até `127`. Como a faixa é equilibrada em torno do zero, o zero-point torna-se o próprio zero, e o valor real zero é mapeado perfeitamente. Isso mantém a matemática simples e rápida.

A **Quantização Assimétrica (Asymmetric Quantization)** usa uma faixa que não está centralizada em torno do zero, como `0.0` até `6.0`. Aqui, o zero-point é deslocado para um dos lados para que os inteiros possam cobrir completamente essa faixa desequilibrada.

Vamos entender quando cada uma se encaixa melhor.

Suponha que nossos números estejam distribuídos de maneira equilibrada tanto no lado negativo quanto no positivo, como nos pesos de um modelo. Nesse caso, a quantização simétrica é uma excelente escolha. A faixa é naturalmente balanceada, então não desperdiçamos nenhum valor inteiro.

Mas suponha que nossos números sejam sempre positivos, como a saída de uma função que nunca pode ser negativa. Se usássemos uma faixa simétrica aqui, metade dos nossos inteiros ficaria parada no lado negativo sem fazer nada. Isso seria desperdício de precisão. É aí que entra a quantização assimétrica para salvar o dia. Ela abraça a faixa real de perto e aproveita cada valor inteiro disponível.

**Vantagem da simétrica:** matemática mais simples e rápida.

**Vantagem da assimétrica:** melhor ajuste para dados concentrados em um só lado, resultando em menos desperdício.

É assim que escolhemos entre simétrica e assimétrica com base no formato dos nossos dados.

## Quantização Per-tensor vs Per-channel

Em seguida, vamos entender em qual nível aplicamos esses valores de scale e zero-point.

Um **tensor** é simplesmente uma grande grade de números. Uma camada de pesos em um modelo é um tensor. Pense nele como uma tabela com muitas linhas e colunas de números.

A **Quantização Per-tensor (por tensor)** usa um único scale e um único zero-point para o tensor inteiro. É simples e rápida, mas tem um ponto fraco.

Digamos que uma linha do tensor tenha números minúsculos como `0.001`, e outra linha tenha números grandes como `0.9`. Se forçarmos um único scale a cobrir ambas, os números minúsculos serão esmagados em praticamente o mesmo inteiro. Perdemos o detalhe deles.

É aí que entra a **Quantização Per-channel (por canal)**. Em vez de um único scale para o tensor inteiro, usamos um scale separado para cada linha, ou cada "canal". Agora, a linha de números pequenos recebe seu próprio scale fino, e a linha de números grandes recebe o seu próprio scale. Cada parte mantém seus detalhes.

```text
Per-tensor:                      Per-channel:
um scale para tudo               um scale por linha

[ linha A: números pequenos ]    [ linha A -> scale A ]
[ linha B: números grandes  ]    [ linha B -> scale B ]
[ linha C: números mistos   ]    [ linha C -> scale C ]
    um scale compartilhado          cada linha tem seu scale
```

Aqui podemos ver que a quantização per-channel protege linhas com grandezas numéricas muito diferentes. Ela custa um pouco mais de memória para armazenar vários scales, mas a precisão é muito melhor. Por esse motivo, a quantização per-channel é muito comum para os pesos de um modelo.

## Post-Training Quantization (PTQ) vs Quantization-Aware Training (QAT)

Agora, a próxima pergunta é: quando aplicamos a quantização? Existem duas abordagens principais.

**Post-Training Quantization (PTQ)** significa pegar um modelo que já está treinado e quantizá-lo depois. Não o treinamos novamente. Apenas olhamos para os pesos, escolhemos bons valores de scale e zero-point e convertemos os números.

Em palavras simples, PTQ é "treine primeiro, encolha depois". É rápido, barato e não exige uma grande estrutura de treinamento. Na maioria das vezes, precisamos apenas de uma pequena amostra de dados para medir as faixas de valores. Essa é a abordagem mais popular justamente por ser muito fácil.

Mas aqui está o detalhe. Como o modelo nunca soube que seria quantizado, os erros de arredondamento às vezes podem prejudicar a precisão mais do que gostaríamos, especialmente em quantidades de bits muito baixas, como INT4.

É aí que o **Quantization-Aware Training (QAT)** entra em ação.

**Quantization-Aware Training (QAT)** significa ensinar o modelo sobre a quantização enquanto ele ainda está sendo treinado. Durante o treinamento, simulamos os erros de arredondamento para que o modelo aprenda a lidar com eles. O modelo ajusta seus pesos para continuar preciso mesmo após ser quantizado.

Em palavras simples, QAT é "treine o modelo para que ele já nasça pronto para ser encolhido".

Podemos comparar os dois fluxos abaixo:

```text
PTQ:   [ Treinar modelo ] --> [ Modelo treinado ] --> [ Quantizar ] --> [ Modelo menor ]
                                                       (encolhe depois)

QAT:   [ Treinar modelo simulando arredondamento ] --> [ Quantizar ] --> [ Modelo menor ]
              (modelo aprende a lidar com isso)         (já pronto)
```

Aqui podemos ver que o PTQ encolhe o modelo somente depois que o treinamento termina completamente, enquanto o QAT incorpora o arredondamento no próprio treinamento para que o modelo já esteja preparado. O PTQ é um passo extra rápido no final, ao passo que o QAT muda como todo o treinamento funciona.

Vamos tabular as diferenças entre PTQ e QAT para facilitar o entendimento.

| Critério | PTQ | QAT |
| --- | --- | --- |
| Quando é aplicado | Depois do treinamento | Durante o treinamento |
| Custo | Baixo, rápido | Alto, exige treinamento completo |
| Dados necessários | Pequena amostra | Conjunto completo de treinamento |
| Precisão em poucos bits | Boa | A melhor |
| Facilidade de uso | Muito fácil | Mais difícil |

Aqui vemos que o PTQ é a escolha fácil, barata e popular. O QAT entrega a melhor precisão, mas exige muito mais esforço. Escolhemos PTQ quando queremos velocidade e simplicidade, e QAT quando precisamos da máxima precisão em níveis muito baixos de precisão numérica.

Modelos de fronteira usam QAT em produção, e o DeepSeek-V4 treina com Quantization-Aware Training em FP4 para tornar sua inferência mais rápida e barata. Há um artigo detalhado sobre [Decoding DeepSeek-V4](https://outcomeschool.com/blog/decoding-deepseek-v4) que aborda isso em profundidade.

## Quantização Weight-only vs Weight-and-activation

Até agora, falamos principalmente sobre quantizar os pesos. Mas um modelo em execução tem outro conjunto de números que precisamos entender.

Quando um modelo roda, cada camada produz números de saída que fluem para a camada seguinte. Esses números em movimento são chamados de **ativações (activations)**. Portanto, um modelo tem dois tipos de números: os pesos fixos e as ativações, que aparecem somente enquanto o modelo está executando.

Isso nos dá duas opções.

**Quantização Weight-only (somente pesos)** significa quantizar apenas os pesos e manter as ativações em uma precisão mais alta, como FP16. Essa é a escolha mais comum para modelos de linguagem grandes. Ela já traz uma economia enorme de memória, pois os pesos representam a maior parte do modelo. Além disso, é mais segura para a precisão.

**Quantização Weight-and-activation (pesos e ativações)** significa quantizar tanto os pesos quanto as ativações para baixa precisão, como INT8 para ambos. Isso traz ainda mais velocidade, porque a própria matemática roda em formato inteiro veloz. É comum para modelos menores em celulares e dispositivos compactos que rodam IA localmente, sem um grande servidor.

Mais um detalhe para observar: um LLM também possui um terceiro conjunto de números, o KV Cache que ele constrói durante uma conversa longa, e isso também pode ser quantizado. Essa é uma das técnicas de [Compressão de KV Cache (KV Cache Compression)](https://outcomeschool.com/blog/kv-cache-compression).

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

Agora, a próxima grande pergunta é: por que não quantizar sempre as ativações também? A resposta nos leva a um problema famoso em modelos de linguagem grandes. Vamos entendê-lo.

## O problema dos outliers em LLMs

Em modelos de linguagem grandes, as ativações não são bem-comportadas. A maioria dos valores de ativação é pequena, mas alguns poucos são gigantescos. Esses valores raros e extremos são chamados de **outliers**.

Digamos que quase todos os nossos números estejam entre `-1` e `1`, mas alguns poucos saltem para `60`. Para encaixar esse único valor `60` na nossa faixa, o scale precisa se esticar bastante. Uma vez que o scale é muito esticado, todos os números pequenos e normais acabam esmagados juntos em poucos inteiros. Perdemos o detalhe deles. O outlier arruína a precisão para todos os outros valores.

```text
Sem outlier:                Com um outlier (60):
faixa -1 .. 1               faixa -1 .. 60
scale fino, bom detalhe     scale enorme, valores pequenos esmagados

[ -1 ........... 1 ]        [ -1 ..... 60 ]
  bem distribuídos             todos os valores pequenos espremidos aqui
```

Aqui podemos ver por que quantizar ativações em modelos grandes é difícil. Um único outlier força uma faixa ampla que prejudica todo o resto. É exatamente esse o problema que os métodos modernos de quantização foram projetados para resolver. Vamos ver como os métodos populares lidam com isso.

## Métodos populares: GPTQ, AWQ, bitsandbytes, GGUF / llama.cpp

Não precisamos inventar a quantização do zero. Existem métodos e ferramentas amplamente testados que podemos simplesmente usar. Vamos conhecer os mais populares pelo nome.

**GPTQ** significa **Generative Pre-trained Transformer Quantization**. É um método pós-treinamento que quantiza os pesos de modelos de linguagem grandes até 4 bits, com muito cuidado e uma camada por vez. Depois de arredondar cada peso, ele ajusta levemente os pesos restantes para compensar o erro que acabou de introduzir. Ou seja, ele não arredonda às cegas; ele vai corrigindo pelo caminho. Isso mantém a precisão alta mesmo em 4 bits.

**AWQ** significa Activation-aware Weight Quantization (Quantização de Pesos Consciente de Ativações). Sua ideia principal é que nem todos os pesos têm a mesma importância. Alguns pesos são mais importantes porque se conectam àqueles grandes valores de ativação que acabamos de estudar. O AWQ encontra esses pesos importantes e dá a eles um tratamento especial, para que preservem seus detalhes em vez de serem esmagados pelo arredondamento. Ele mantém o modelo preciso mesmo reduzindo os pesos para 4 bits.

**bitsandbytes** é uma biblioteca popular e fácil de usar que nos permite carregar um modelo diretamente em formato de 8 bits ou 4 bits. Ela é amplamente utilizada com o Hugging Face, permitindo quantizar e rodar um modelo com apenas algumas linhas de código. É a escolha mais fácil e amigável para iniciantes rodarem modelos grandes em uma única GPU. Além disso, ela mantém de forma inteligente os valores outliers em precisão mais alta para proteger a acurácia.

**GGUF e llama.cpp** foram criados para rodar modelos em computadores comuns, incluindo aqueles sem nenhuma GPU. O **[llama.cpp](/blog/como-llama-cpp-roda-llms-localmente)** é um motor rápido que executa modelos de linguagem na CPU, e o **[GGUF](/blog/formato-gguf-como-funciona)** é o formato de arquivo que ele usa para armazenar modelos quantizados. As pessoas rodam modelos em diversos tamanhos, como 4 bits, 5 bits e assim por diante, tudo empacotado em um único arquivo GGUF. É assim que a maioria das pessoas roda grandes modelos de linguagem em seus próprios notebooks hoje em dia. No lado de servidores, o **[TensorRT-LLM](/blog/como-funciona-tensorrt-llm)** faz o mesmo trabalho em GPUs NVIDIA, aplicando esses formatos numéricos menores enquanto serve o modelo para muitos usuários ao mesmo tempo.

Vamos ver um pequeno exemplo de código carregando um modelo em 4 bits usando bitsandbytes:

```text
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

config = BitsAndBytesConfig(load_in_4bit=True)

model = AutoModelForCausalLM.from_pretrained(
    "some-large-model",
    quantization_config=config,
)
```

Aqui podemos ver que definimos `load_in_4bit=True` no `BitsAndBytesConfig` e passamos essa configuração como `quantization_config` ao carregar o modelo. A biblioteca cuida de toda a matemática de scale e zero-point para nós. O modelo que precisava de muitos GB agora carrega em uma fração da memória. Funciona perfeitamente.

É assim que podemos usar a quantização na prática sem precisar fazer nenhuma matemática de baixo nível manualmente.

Há um programa completo sobre isso — confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School, que cobre Quantização e Otimizações, Low-Rank Adaptation (LoRA), QLoRA e Deploy em Nuvem vs On-device de ponta a ponta.

## O trade-off de precisão e rodando LLMs localmente

Agora, vamos ser honestos sobre o custo, porque a quantização não é de graça.

Toda vez que usamos menos bits, perdemos um pouco de detalhe. Esse é o erro de arredondamento que vimos antes. Em INT8, a perda costuma ser tão pequena que mal conseguimos perceber. Em INT4, a perda é maior, mas métodos inteligentes como GPTQ e AWQ a mantêm surpreendentemente baixa. Em precisões muito baixas, como 2 bits, o modelo frequentemente começa a cometer erros claros.

Portanto, existe um trade-off que devemos sempre ter em mente:

> Menos bits significa menor e mais rápido, mas também menos preciso.

O objetivo é encontrar o ponto ideal (sweet spot) em que o modelo fica muito mais leve e rápido, mas continua quase tão preciso quanto o original. Para a maioria dos usos hoje, a quantização em 4 bits acerta esse ponto ideal com excelência para modelos de linguagem grandes.

Vamos ver por que isso importa no mundo real.

Suponha que queremos rodar um chatbot poderoso no nosso próprio notebook, sem nuvem e sem custo mensal. O modelo completo em FP32 é grande demais para caber. Mas o mesmo modelo quantizado em 4 bits cabe confortavelmente e roda em boa velocidade. É exatamente isso que ferramentas como `llama.cpp` com arquivos GGUF nos permitem fazer todos os dias. Ganhamos privacidade, custo zero e controle total, tudo graças à quantização.

Temos um artigo detalhado sobre [Deploy em Nuvem vs On-device em IA](/blog/deploy-nuvem-vs-on-device-ia) que explica quando um modelo deve rodar em um servidor distante e quando deve rodar diretamente no dispositivo do próprio usuário.

Esse é o verdadeiro poder da quantização. Ela pega modelos que antes exigiam hardware caríssimo de data center e os traz para o nosso notebook, nosso celular e nossa única GPU. Ela torna a IA poderosa acessível a todos.

A quantização não é a única maneira de encolher um modelo. A Destilação de Conhecimento (Knowledge Distillation) segue um caminho diferente, no qual um modelo aluno pequeno é treinado para imitar um modelo professor grande em vez de arredondar seus números. Temos um artigo detalhado sobre [como funciona a Destilação de Conhecimento](/blog/destilacao-de-conhecimento-llms) que explica isso passo a passo.

## Resumindo a Quantização de Modelos

Vamos recapitular rapidamente o que aprendemos, para que o panorama completo fique bem claro.

Um modelo é uma pilha gigantesca de números. A quantização armazena e calcula esses números em menor precisão, como passar de FP32 para INT8 ou INT4. Menos bits significa menos memória, maior velocidade e custo menor.

O mecanismo central consiste em mapear uma faixa de valores decimais para um pequeno conjunto de inteiros usando um scale e um zero-point. Podemos fazer isso de forma simétrica ou assimétrica, e no nível de um tensor inteiro ou por canal.

Podemos quantizar após o treinamento com PTQ, ou treinar o modelo já preparado para isso com QAT. Podemos quantizar apenas os pesos, ou pesos e ativações juntos, sempre atentos ao problema dos outliers em modelos de linguagem grandes. E podemos contar com métodos prontos como GPTQ, AWQ, bitsandbytes e GGUF com llama.cpp para fazer tudo isso com facilidade.

Em tudo isso, equilibramos um trade-off simples: menos bits gera um modelo menor e mais rápido, ao custo de um pouco de precisão. Quando escolhemos o nível certo, não perdemos quase nada e ganhamos muito.

É assim que a Quantização de Modelos funciona.

## Perguntas Frequentes

### Conseguimos recuperar o número original exato após a quantização?

Não. Quantizar e depois desquantizar nos devolve um número próximo, mas não exato. Por exemplo, um peso de `0.5` pode voltar como `0.502`. Essa pequena diferença é o erro de arredondamento, que é a origem da perda de precisão na quantização.

### Quantos bits devemos usar para quantizar um LLM?

Para a maioria dos usos hoje, a quantização em 4 bits atinge o ponto ideal para modelos de linguagem grandes. Em INT8, a perda de precisão geralmente é tão pequena que mal se nota. Em INT4, a perda é um pouco maior, mas métodos como GPTQ e AWQ a mantêm pequena. Em níveis muito baixos, como 2 bits, o modelo costuma começar a cometer erros evidentes.

### Qual é a forma mais fácil para um iniciante quantizar um modelo?

A biblioteca `bitsandbytes` é a escolha mais fácil e amigável para iniciantes. Ela permite carregar um modelo diretamente em 8 bits ou 4 bits com apenas algumas linhas de código e é amplamente utilizada com o Hugging Face. A própria biblioteca cuida de toda a matemática de scale e zero-point para nós.

### Qual é a diferença entre quantização e destilação de conhecimento?

Ambas tornam um modelo menor, mas de formas diferentes. A quantização mantém o mesmo modelo e armazena seus números em menor precisão, como passar de FP32 para INT4. Já a Destilação de Conhecimento treina um modelo aluno pequeno para copiar o comportamento de um modelo professor grande, em vez de arredondar os números dele.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-model-quantization-work).
