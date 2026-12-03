---
title: "QLoRA: como fazer fine-tuning de grandes modelos em uma única GPU"
description: "O QLoRA faz fine-tuning de grandes LLMs em uma única GPU ao compactar o modelo congelado em 4 bits e treinar apenas pequenos adaptadores sobre ele."
slug: qlora-fine-tuning-uma-gpu
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/quantized-low-rank-adaptation-qlora.webp
imageCaption: "Diagrama conceitual do QLoRA combinando quantização em 4 bits e adaptadores LoRA para fine-tuning de LLMs em uma única GPU"
comments: true
---

O QLoRA realiza o fine-tuning de um grande modelo de linguagem em uma única GPU ao reduzir o modelo congelado para números de 4 bits e treinar apenas algumas pequenas peças extras sobre ele. Isso diminui tanto a necessidade de memória que um modelo que antes exigia várias GPUs agora cabe em apenas uma.

Neste artigo, vamos aprender como o QLoRA faz fine-tuning de um grande modelo de linguagem em uma única GPU. Também veremos por que o full fine-tuning exige tanta memória, como o LoRA treina apenas pequenos adaptadores, como a quantização reduz o modelo para 4 bits, os três truques que o QLoRA adiciona por cima disso, um exemplo curto em código e onde o QLoRA funciona bem e onde ele encontra limites.

Abordaremos os seguintes tópicos:

- O que é fine-tuning?
- Por que o full fine-tuning precisa de tanta memória?
- O que é LoRA?
- O que é quantização?
- O que é QLoRA?
- Truque 1: 4-bit NormalFloat (NF4)
- Truque 2: Quantização Dupla (Double Quantization)
- Truque 3: Otimizadores Paginados (Paged Optimizers)
- Como funciona um passo de treinamento no QLoRA
- A conta de memória: por que cabe em uma única GPU
- Um exemplo simples de QLoRA em código
- Full fine-tuning vs LoRA vs QLoRA
- Onde o QLoRA funciona bem e onde ele falha

## O que é fine-tuning?

Antes de partir para o QLoRA, precisamos saber o que é [fine-tuning](/blog/como-funciona-fine-tuning-llms), porque o QLoRA é uma forma de fazer fine-tuning.

Dentro de um [LLM (Large Language Model)](/blog/como-funciona-llm-large-language-model), existem bilhões de números. Esses números são chamados de **pesos** (weights) ou **parâmetros**. Os pesos decidem como o modelo se comporta. Treinar um modelo significa atualizar esses parâmetros até que ele dê boas respostas.

Uma grande empresa treina primeiro o modelo em uma quantidade enorme de texto geral da internet. Esse modelo sabe muito sobre o mundo, mas não conhece a nossa tarefa específica.

**Fine-tuning é o processo de pegar um modelo já treinado e treiná-lo um pouco mais nos nossos próprios dados, para que ele fique bom na nossa tarefa específica.**

Digamos que temos um estudante que terminou a escola. Esse estudante conhece matemática, ciências e idiomas. Agora, queremos que ele se torne médico. Não mandamos o estudante de volta para a primeira série. Apenas ensinamos medicina por cima do que ele já sabe. Isso é fine-tuning.

Por exemplo, podemos fazer fine-tuning de um modelo geral nas conversas de suporte ao cliente da nossa empresa, para que ele responda exatamente como a nossa equipe de suporte.

## Por que o full fine-tuning precisa de tanta memória?

A maneira mais direta de fazer fine-tuning é atualizar cada um dos pesos do modelo. Isso é chamado de **full fine-tuning** (ajuste fino completo).

O problema é a memória. Uma [GPU](/blog/como-gpu-funciona-deep-learning) tem sua própria memória, e tudo o que é necessário para o treinamento precisa caber dentro dela.

Temos um artigo detalhado sobre [como um LLM usa memória de GPU](/blog/memoria-de-gpu-em-llms-vram) que explica passo a passo como um modelo preenche a memória da GPU.

Durante o full fine-tuning, a GPU precisa armazenar quatro coisas para cada peso:

- **O próprio peso.** Geralmente armazenado no formato de 16 bits, o que equivale a 2 bytes por peso.
- **O gradiente.** O [gradiente](/blog/gradiente-descendente-como-funciona) nos diz em qual direção e o quanto cada peso precisa mudar. É mais um número por peso.
- **Os estados do otimizador.** O [otimizador](https://outcomeschool.com/blog/optimizers-in-deep-learning) é a parte que de fato atualiza os pesos. O popular otimizador chamado **Adam** mantém dois números extras para cada peso a fim de lembrar as atualizações passadas. Eles geralmente são mantidos em formato de 32 bits.
- **As ativações.** São os resultados intermediários que o modelo calcula enquanto lê o nosso texto de treinamento. Elas são necessárias depois para calcular os gradientes.

Juntando tudo, o full fine-tuning com Adam precisa de 2 bytes para o peso, 2 bytes para o gradiente e 8 bytes para os dois números do otimizador. Isso dá 12 bytes ou mais para cada peso, antes mesmo de contar as ativações. Muitas configurações de treinamento também mantêm uma [cópia mestre de 32 bits dos pesos](https://outcomeschool.com/blog/mixed-precision-training), o que adiciona mais 4 bytes e eleva o total para 16 bytes por peso.

Agora, vamos fazer a conta para um modelo de 65 bilhões de parâmetros:

```text
65.000.000.000 pesos x 12 bytes = cerca de 780 GB
```

Mesmo com a contagem menor de 12 bytes, isso bate com o artigo original do QLoRA, que afirma que o fine-tuning comum em 16 bits de um modelo de 65B precisa de mais de 780 GB de memória de GPU. Uma única GPU grande costuma ter entre 48 GB e 80 GB de memória. Portanto, precisamos de [várias GPUs](https://outcomeschool.com/blog/distributed-training). Isso custa muito caro, e a maioria das pessoas não consegue fazer.

Precisávamos de uma solução para isso, e o [LoRA](/blog/lora-low-rank-adaptation-llms) foi introduzido para resolver grande parte desse problema.

## O que é LoRA?

**LoRA significa Low-Rank Adaptation (Adaptação de Baixo Posto). Ele congela todos os pesos originais e treina apenas algumas pequenas matrizes extras que ficam ao lado deles.**

Um modelo é feito de muitas camadas. Cada camada tem uma grande tabela de números chamada **matriz de pesos**. Digamos que uma matriz de pesos `W` tenha tamanho 4096 x 4096. Isso dá cerca de 16,7 milhões de números.

No full fine-tuning, aprendemos uma mudança para `W`. Vamos chamar essa mudança de `delta_W` (delta significa variação). Ela tem o mesmo tamanho: 16,7 milhões de números. O LoRA parte do princípio de que essa mudança não precisa ser tão grande. Ela pode ser escrita como duas matrizes finas multiplicadas entre si:

```text
delta_W  =  B  x  A

W  : 4096 x 4096   (congelada, não treinada)
B  : 4096 x 16     (treinada)
A  : 16   x 4096   (treinada)
```

Aqui, o número 16 é chamado de **rank** (posto). Ele é pequeno por escolha.

Vamos contar os números que realmente treinamos:

```text
B : 4096 x 16 = 65.536
A : 16 x 4096 = 65.536
Total         = 131.072
```

Assim, em vez de treinar 16,7 milhões de números, treinamos apenas cerca de 131 mil. Isso representa menos de 1 por cento.

Essas pequenas matrizes `A` e `B` são chamadas de **adaptadores** (adapters). A saída da camada passa a ser:

**output = W x input + B x A x input**

A grande parte congelada faz seu trabalho original, e o pequeno adaptador soma o novo aprendizado por cima.

Vamos voltar ao nosso estudante. O cérebro do estudante é o modelo congelado. O adaptador é um pequeno caderno de anotações de medicina que o estudante carrega consigo. Nós só escrevemos no caderno. O cérebro permanece igual.

Agora, os gradientes e os estados do otimizador são necessários apenas para os adaptadores, que são minúsculos. Isso economiza uma quantidade enorme de memória.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

Porém, o modelo congelado ainda precisa ficar na memória da GPU. Um modelo de 65B em 16 bits ocupa:

```text
65.000.000.000 x 2 bytes = 130 GB
```

130 GB ainda não cabem em uma única GPU. Portanto, o LoRA sozinho não basta. Precisamos tornar o próprio modelo congelado menor. É aqui que a [quantização](/blog/quantizacao-de-modelos-llms) entra em cena.

## O que é quantização?

**Quantização significa armazenar cada número usando menos bits, para que ele ocupe menos memória.**

Com mais bits, conseguimos guardar um número com maior precisão. Com menos bits, economizamos memória, mas perdemos um pouco de precisão.

Suponha que temos uma régua com marcações a cada milímetro. Ela é muito precisa. Agora, suponha que usamos uma régua com marcações apenas a cada centímetro. Ela é menos precisa, mas muito mais simples. A quantização é como trocar para a régua com menos marcações.

Com 4 bits, temos apenas 16 valores possíveis (porque 2 x 2 x 2 x 2 = 16). Logo, cada peso precisa ser arredondado para um desses 16 valores.

Vamos ver a memória necessária para o nosso modelo de 65B em diferentes tamanhos:

```text
16-bit : 65B x 2 bytes   = 130 GB
8-bit  : 65B x 1 byte    = 65 GB
4-bit  : 65B x 0,5 bytes = cerca de 33 GB
```

Em 4 bits, o modelo cabe dentro de uma GPU de 48 GB, ainda sobrando espaço para o treinamento.

Mas surge uma pergunta importante: se arredondarmos cada peso para apenas um de 16 valores, o modelo não vai ficar muito pior? E será que conseguimos sequer treinar através de um modelo tão aproximado? O QLoRA responde às duas perguntas.

## O que é QLoRA?

**QLoRA = Quantized + LoRA.**

**O QLoRA mantém o modelo base congelado em formato de 4 bits e treina adaptadores LoRA em precisão mais alta sobre ele.**

O QLoRA foi apresentado em 2023 por Tim Dettmers e seus coautores no artigo "QLoRA: Efficient Finetuning of Quantized LLMs". Nesse estudo, eles fizeram fine-tuning de um modelo de 65B em uma única GPU de 48 GB, e o resultado manteve a qualidade do full fine-tuning de 16 bits nos testes realizados. O melhor modelo deles, chamado Guanaco, atingiu 99,3 por cento do desempenho do ChatGPT em um benchmark chamado Vicuna, após apenas 24 horas de fine-tuning em uma única GPU.

A ideia central é:

- O grande modelo congelado é armazenado em 4 bits. Ele nunca é treinado, então só precisa ser lido.
- Os pequenos adaptadores são armazenados em 16 bits (um formato chamado BFloat16). Eles são treinados normalmente.
- Quando uma camada precisa fazer cálculos, seus pesos de 4 bits são convertidos de volta para 16 bits naquele instante, o cálculo é feito e a cópia de 16 bits é descartada.

Os gradientes ainda fluem através do modelo congelado de 4 bits para chegar aos adaptadores, mas os pesos congelados em si nunca são alterados.

Além dessa ideia principal, o QLoRA adiciona três truques que fazem tudo funcionar muito bem. Vamos aprender cada um deles.

## Truque 1: 4-bit NormalFloat (NF4)

A primeira pergunta é: quais 16 valores devemos escolher para nossos números de 4 bits?

O jeito simples seria distribuir os 16 valores de maneira uniforme, como as marcas de uma régua. Mas os pesos de um modelo treinado não são distribuídos de forma uniforme. A maioria deles fica próxima de zero, e muito poucos são grandes. Se fizermos um gráfico deles, eles formam uma curva em formato de sino. Esse formato é chamado de **distribuição normal**.

```text
       Quantidade de pesos

              ***
            *******
          ***********
       *****************
  ---------------------------
  grande   perto de    grande
  negativo   zero     positivo
```

Se espalharmos nossos 16 valores uniformemente, muitos deles serão desperdiçados nos raros valores grandes, e poucos restarão para a área lotada perto de zero.

**O NF4 (4-bit NormalFloat) posiciona os 16 valores de acordo com a curva em sino, de modo que cada valor receba aproximadamente a mesma quantidade de pesos.** Mais valores ficam concentrados perto de zero, onde vive a maioria dos pesos, e menos valores ficam nas extremidades.

Digamos que vamos abrir lojas de sapatos em uma cidade. A maioria das pessoas mora no centro da cidade, e muito poucas moram nas bordas. Faz sentido abrir mais lojas no centro. O NF4 faz exatamente o mesmo com seus 16 valores.

Existe mais uma etapa. Antes de arredondar, os pesos são divididos em pequenos blocos de 64 pesos. Para cada bloco, encontramos o maior valor absoluto e dividimos todos os pesos daquele bloco por ele, de forma que todos os pesos fiquem entre -1 e 1. Esse número divisor é chamado de **constante de quantização**, e nós o salvamos para podermos reconstruir os pesos depois.

```text
             Bloco de 64 pesos
                     ↓
Dividir pelo maior valor absoluto do bloco
                     ↓
Arredondar para o mais próximo dos 16 valores NF4
                     ↓
 Guardar códigos de 4 bits + 1 constante por bloco
```

Vamos ver um exemplo minúsculo. Apenas para facilitar o entendimento, suponha que um bloco tenha apenas 4 pesos, e que nossa grade tenha apenas 5 valores em vez de 16:

```text
Grade de valores permitidos : -1.0, -0.3, 0.0, 0.3, 1.0

Pesos do bloco              : 0.02, -0.05, 0.08, -0.16
Maior valor absoluto        : 0.16   (esta é a constante)
Após a divisão              : 0.125, -0.3125, 0.5, -1.0
Valor mais próximo da grade : 0.0,   -0.3,    0.3, -1.0
Armazenado                  : 4 pequenos códigos + a constante 0.16
```

Aqui, podemos notar que a grade tem mais valores perto de zero do que nas bordas, exatamente como o NF4. Depois, para recuperar os pesos, multiplicamos cada valor da grade pela constante 0.16, o que resulta em 0.0, -0.048, 0.048 e -0.16. Eles são próximos dos pesos originais, mas não exatamente iguais. Essa pequena perda é o preço que pagamos para economizar memória.

Dessa forma, o NF4 preserva o máximo de detalhe possível usando apenas 4 bits.

Temos um artigo detalhado sobre [como o llama.cpp roda LLMs em hardware comum](/blog/como-llama-cpp-roda-llms-localmente) que aborda um formato semelhante de 4 bits por blocos usado na execução de modelos.

## Truque 2: Quantização Dupla (Double Quantization)

Agora, a próxima grande questão diz respeito a essas constantes de quantização.

Cada bloco de 64 pesos tem uma constante. Essa constante é armazenada em formato de 32 bits. Assim, para cada peso, gastamos memória extra com as constantes:

```text
32 bits / 64 pesos = 0,5 bit extra por peso
```

0,5 bit parece pouco, mas para 65 bilhões de pesos isso soma cerca de 4 GB.

**Quantização Dupla significa quantizar também as constantes de quantização.** O QLoRA pega essas constantes de 32 bits, agrupa-as em blocos de 256 e armazena-as em 8 bits.

Segundo o artigo original, isso reduz o custo extra de 0,5 bit para cerca de 0,127 bit por peso. Isso economiza cerca de 0,37 bit por peso, o que dá aproximadamente 3 GB em um modelo de 65B.

Para aprender Quantização e Otimizações, Low-Rank Adaptation (LoRA) e QLoRA em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Truque 3: Otimizadores Paginados (Paged Optimizers)

Mesmo com toda essa economia, o uso de memória durante o treinamento não é constante. Às vezes entra um exemplo de treinamento muito longo, e as ativações de repente precisam de muita memória por um instante. Esse pico curto pode causar um **erro de falta de memória (out-of-memory)**, o que significa que a GPU ficou sem espaço e o treinamento trava.

**Otimizadores Paginados movem os estados do otimizador para a memória comum do computador (CPU RAM) quando a GPU está prestes a ficar sem espaço e os trazem de volta quando são necessários.**

Isso usa um recurso da NVIDIA chamado **memória unificada** (unified memory), que permite que os dados se movam automaticamente entre a memória da GPU e a memória da CPU, página por página.

Pense em uma mesa de estudos pequena. Quando a mesa fica cheia, movemos alguns livros para a estante ao lado. Quando precisamos deles novamente, trazemos de volta. O trabalho não para. O treinamento fica um pouco mais lento durante o pico, mas não trava.

Agora já entendemos os três truques. Vamos ver como eles funcionam juntos em um passo de treinamento.

## Como funciona um passo de treinamento no QLoRA

Vamos percorrer um único passo de treinamento para uma camada.

**Passo 1:** Os pesos NF4 de 4 bits da camada são lidos da memória da GPU, junto com suas constantes de quantização.

**Passo 2:** Os pesos são convertidos de volta para BFloat16 de 16 bits para aquele instante. Isso é chamado de **desquantização** (dequantization).

**Passo 3:** A camada calcula sua saída usando os pesos de 16 bits e soma a saída do adaptador LoRA por cima.

```text
                     entrada
                        ↓
           +------------+------------+
           ↓                         ↓
[ W: 4-bit -> 16-bit ]      [ adaptador: B x A ]
      (congelado)           (16-bit, treinável)
           ↓                         ↓
           +---------->(+)<----------+
                        ↓
                      saída
```

**Passo 4:** A cópia temporária em 16 bits de `W` é descartada. Apenas a versão em 4 bits permanece na memória.

**Passo 5:** Depois que todas as camadas terminam, comparamos a resposta do modelo com a resposta correta e calculamos o erro, que é chamado de **loss** (perda).

**Passo 6:** Os gradientes [fluem para trás](https://outcomeschool.com/blog/math-behind-backpropagation) por todas as camadas. Eles passam pelos pesos congelados (que são novamente desquantizados por um momento), mas são armazenados apenas para as matrizes de adaptador `A` e `B`.

**Passo 7:** O otimizador atualiza somente `A` e `B`. Se a memória ficar apertada, o otimizador paginado move seus estados para a memória da CPU.

Em seguida, entra o próximo lote de dados de treinamento e os mesmos passos se repetem.

É assim que o QLoRA treina sobre um modelo que ele nunca altera, e ainda usando apenas uma GPU.

Agora, vamos voltar ao tema.

## A conta de memória: por que cabe em uma única GPU

Vamos reunir os números para um modelo de 65B, de forma aproximada, apenas para facilitar o entendimento:

```text
Full fine-tuning em 16 bits:
  pesos + gradientes + estados do Adam   ->  mais de 780 GB   (várias GPUs)

LoRA com modelo congelado em 16 bits:
  pesos congelados                       ->  130 GB           (ainda várias GPUs)

QLoRA:
  pesos congelados em NF4                ->  cerca de 33 GB
  constantes após Quantização Dupla      ->  cerca de 1 GB
  adaptadores + gradientes + Adam        ->  pequeno
  ativações                              ->  restante do espaço
  Total                                  ->  cabe em uma GPU de 48 GB
```

O artigo original relata que o QLoRA reduziu a necessidade de memória para fazer fine-tuning de um modelo de 65B de mais de 780 GB para menos de 48 GB.

Para modelos menores, a economia é ainda mais prática. Um modelo de 7B ou 8B pode passar por fine-tuning com QLoRA em uma única GPU de consumidor, do tipo que as pessoas usam para jogos, e é por isso que o QLoRA se tornou tão popular.

Se você quiser se aprofundar em Fine-tuning e Parameter-Efficient Fine-Tuning (PEFT), além de construir um Large Language Model (LLM) do zero, temos um programa completo sobre o assunto — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Um exemplo simples de QLoRA em código

Agora, vamos ver o código para configurar o QLoRA. Usaremos três bibliotecas Python da Hugging Face que trabalham juntas: `transformers` carrega o modelo, `peft` adiciona os adaptadores LoRA e `bitsandbytes` realiza a quantização em 4 bits.

Primeiro, carregamos o modelo em 4 bits como abaixo:

```python
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_use_double_quant=True,
    bnb_4bit_compute_dtype=torch.bfloat16,
)

model = AutoModelForCausalLM.from_pretrained(
    "your-base-model-name",
    quantization_config=bnb_config,
    device_map="auto",
)
```

Aqui, podemos ver que cada configuração corresponde diretamente a uma ideia que aprendemos:

- `load_in_4bit=True` armazena o modelo congelado em 4 bits.
- `bnb_4bit_quant_type="nf4"` escolhe o formato NF4 do Truque 1.
- `bnb_4bit_use_double_quant=True` ativa a Quantização Dupla do Truque 2.
- `bnb_4bit_compute_dtype=torch.bfloat16` instrui o modelo a desquantizar para 16 bits durante os cálculos, como no Passo 2.

Depois, adicionamos os adaptadores LoRA como abaixo:

```python
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

model = prepare_model_for_kbit_training(model)

lora_config = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
    lora_dropout=0.05,
    task_type="CAUSAL_LM",
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
```

Aqui, temos:

- `prepare_model_for_kbit_training` prepara o modelo de 4 bits para o treinamento, por exemplo, mantendo algumas pequenas partes em precisão mais alta.
- `r=16` é o rank, o mesmo 16 que usamos na matemática do LoRA.
- `target_modules` indica quais matrizes de pesos recebem adaptadores. Aqui, estamos adicionando-os às [camadas de atenção](/blog/self-attention-em-transformers).
- `print_trainable_parameters()` imprime quantos pesos são treináveis. Veremos que se trata de uma porcentagem muito pequena do modelo completo.

Por fim, para o Truque 3, escolhemos um otimizador paginado nas configurações de treinamento:

```python
from transformers import TrainingArguments

args = TrainingArguments(
    output_dir="qlora-output",
    optim="paged_adamw_8bit",
    per_device_train_batch_size=4,
    learning_rate=2e-4,
)
```

Aqui, `optim="paged_adamw_8bit"` usa uma versão paginada do otimizador AdamW, de modo que picos de memória não travem o treinamento. Depois disso, passamos o modelo, os dados e esses argumentos para um trainer, e o treinamento roda em uma única GPU.

Ao final, salvamos apenas os adaptadores. Eles costumam ocupar algumas centenas de megabytes ou menos, enquanto o modelo base permanece intacto.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Full fine-tuning vs LoRA vs QLoRA

Vamos tabular as diferenças entre full fine-tuning, LoRA e QLoRA para facilitar o entendimento.

| Critério | Full fine-tuning | LoRA | QLoRA |
| --- | --- | --- | --- |
| Quais pesos são treinados | Todos os pesos | Apenas pequenos adaptadores | Apenas pequenos adaptadores |
| Formato do modelo base | 16 bits | 16 bits, congelado | 4 bits NF4, congelado |
| Necessidade de memória de GPU | Muito alta | Média | Baixa |
| GPUs necessárias para um modelo de 65B | Muitas | Várias | Uma GPU de 48 GB |
| Velocidade de treinamento | Normal | Rápida | Um pouco mais lenta, devido à desquantização |
| Saída salva | Modelo completo novo | Pequeno arquivo de adaptador | Pequeno arquivo de adaptador |
| Qualidade | Melhor possível | Próxima do full fine-tuning | Próxima do full fine-tuning, segundo o artigo |

## Onde o QLoRA funciona bem e onde ele falha

**Onde o QLoRA funciona bem:**

- Quando temos apenas uma GPU ou um orçamento reduzido.
- Quando queremos ensinar a um modelo um novo estilo, formato ou domínio, como nossas conversas de suporte ou nosso estilo de código.
- Quando queremos vários adaptadores diferentes para várias tarefas no mesmo modelo base. Mantemos um único modelo base e trocamos pequenos arquivos de adaptador.

**Onde o QLoRA tem limites:**

- Ele é mais lento por passo do que o LoRA em um modelo de 16 bits, porque os pesos precisam ser desquantizados repetidamente.
- Arredondar para 4 bits perde um pouco de detalhe. O artigo mostrou que o NF4 mantém a qualidade muito próxima, mas não é exatamente igual a 16 bits.
- Adaptadores com rank pequeno não conseguem adicionar uma quantidade gigantesca de conhecimento novo. Se quisermos transformar o modelo profundamente, o full fine-tuning continua mais forte.

Agora já entendemos como o QLoRA faz fine-tuning em uma única GPU.

## Perguntas Frequentes

### O QLoRA reduz a qualidade do modelo?

Apenas um pouco. Arredondar os pesos congelados para 4 bits perde um pequeno nível de detalhe, então o resultado não é exatamente igual a 16 bits. Mas o artigo do QLoRA mostrou que o NF4 mantém a qualidade muito próxima, e o modelo de 65B ajustado por eles manteve a qualidade do full fine-tuning em 16 bits nos testes realizados.

### Podemos fazer fine-tuning de um modelo de 7B com QLoRA em uma GPU gamer?

Sim. Um modelo de 7B ou 8B pode passar por fine-tuning com QLoRA em uma única GPU de consumidor, do tipo usado para jogos. O modelo congelado é armazenado em 4 bits e apenas os pequenos adaptadores são treinados, de modo que a necessidade de memória fica pequena o suficiente para caber em uma dessas GPUs.

### O QLoRA é mais lento que o LoRA?

Sim, um pouco. O QLoRA é mais lento por passo do que o LoRA em um modelo de 16 bits, porque os pesos de 4 bits precisam ser desquantizados para 16 bits repetidamente para os cálculos em cada camada. Em compensação, o modelo congelado ocupa muito menos memória de GPU, que é justamente o que permite que um modelo grande caiba em uma única GPU.

### O que salvamos ao final do fine-tuning com QLoRA?

Salvamos apenas os pequenos adaptadores. Eles costumam ocupar algumas centenas de megabytes ou menos, enquanto o modelo base permanece como está. Isso também significa que podemos manter um único modelo base e trocar pequenos arquivos de adaptadores para diversas tarefas diferentes.

### Quais bibliotecas usamos para o QLoRA?

Usamos três bibliotecas Python da Hugging Face que funcionam em conjunto. A biblioteca `transformers` carrega o modelo, a `peft` adiciona os adaptadores LoRA e a `bitsandbytes` realiza a quantização em 4 bits. Um otimizador paginado como `paged_adamw_8bit` é selecionado nas configurações de treinamento para lidar com picos de memória.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/quantized-low-rank-adaptation-qlora).
