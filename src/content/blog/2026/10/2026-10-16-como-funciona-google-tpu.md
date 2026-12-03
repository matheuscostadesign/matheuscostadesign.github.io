---
title: "Google TPU: como funcionam as matrizes sistólicas para cargas de IA"
description: "A TPU (Tensor Processing Unit) é o chip do Google para machine learning que usa matrizes sistólicas para multiplicar matrizes com alta eficiência."
slug: como-funciona-google-tpu
author: Matheus Costa
categories: "System Design de IA"
image: /assets/images/posts/2026/12/fde/how-does-a-google-tpu-work.webp
imageCaption: "Arquitetura da Google TPU com matriz sistólica para multiplicação de matrizes em cargas de trabalho de IA"
comments: true
---

Uma TPU (Tensor Processing Unit) é um chip de computador especial desenvolvido pelo Google para machine learning. Ela usa uma arquitetura chamada matriz sistólica (*systolic array*) para realizar multiplicação de matrizes, a operação mais importante do machine learning, com altíssima velocidade.

Neste artigo, vamos entender como uma Google TPU funciona. Também veremos o que é uma TPU, por que o Google a construiu, como ela difere de uma CPU e de uma GPU, e como ela torna o machine learning tão rápido.

Vamos abordar os seguintes tópicos:

- O que é uma TPU?
- Por que o Google construiu a TPU
- Uma revisão rápida: CPU e GPU
- A única operação que mais importa
- A grande ideia: Matriz Sistólica (Systolic Array)
- Como os dados fluem por uma TPU
- A jornada completa de uma computação na TPU
- Por que uma TPU é tão rápida e eficiente em energia
- Onde as TPUs são usadas
- Limitações de uma TPU

## O que é uma TPU?

Vamos começar pelo próprio nome.

**TPU = Tensor + Processing + Unit.**

Uma **TPU** é um chip de computador especial desenvolvido pelo Google. Seu nome completo é **Tensor Processing Unit** (Unidade de Processamento de Tensores).

Em palavras simples, uma TPU é um chip construído para uma tarefa principal: fazer a matemática que o machine learning exige, e fazê-la muito rápido.

Agora, você pode estar se perguntando o que é um **tensor**.

Um **tensor** é apenas uma palavra sofisticada para uma grade de números. Um único número é um tensor. Uma lista de números é um tensor. Uma tabela de números, com linhas e colunas, também é um tensor.

Portanto, quando dizemos "Tensor Processing Unit", queremos dizer uma unidade que processa grades de números.

Essa é toda a ideia. Uma TPU é um chip que consome grades de números e devolve novas grades de números, com extrema rapidez.

## Por que o Google construiu a TPU

Vamos entender o problema primeiro. Depois, a solução fará todo sentido.

Por volta do ano de 2013, o Google percebeu algo preocupante. As pessoas estavam usando busca por voz, busca por fotos e tradução cada vez mais. Tudo isso utiliza **machine learning**.

**Machine learning** significa ensinar um computador a realizar uma tarefa mostrando a ele muitos exemplos, em vez de fornecer instruções exatas passo a passo.

Aqui, a preocupação era simples. O Google fez as contas e percebeu que, se cada pessoa usasse a busca por voz por apenas alguns minutos por dia, o Google precisaria dobrar o número de computadores em seus data centers. Isso custaria uma quantia enorme de dinheiro.

Logo, o Google precisava de um chip que conseguisse fazer a matemática de machine learning muito mais rápido e consumindo muito menos energia do que os chips comuns.

Chips comuns não foram feitos para esse trabalho. Eles foram construídos para fazer muitas coisas diferentes razoavelmente bem. Mas o machine learning precisa que um único tipo de operação matemática seja feito bilhões de vezes.

É aí que entra a TPU para resolver o problema.

O Google decidiu construir um chip totalmente novo do zero, projetado para um único propósito: matemática de machine learning. Esse chip é a TPU.

## Uma revisão rápida: CPU e GPU

Antes de nos aprofundarmos na TPU, precisamos entender outros dois chips. Não se preocupe, vamos manter tudo bem simples.

Uma **CPU** é a **Central Processing Unit** (Unidade Central de Processamento). É o cérebro principal dentro de todo notebook e celular. Uma CPU é como um único trabalhador muito inteligente. Ela consegue fazer quase qualquer tarefa, mas faz uma ou poucas coisas por vez. É flexível, mas não é ótima quando precisamos que a mesma tarefa simples seja executada bilhões de vezes.

Uma **[GPU](/blog/como-gpu-funciona-deep-learning)** é a **Graphics Processing Unit** (Unidade de Processamento Gráfico). Ela foi criada originalmente para desenhar imagens e rodar jogos. Uma GPU é como uma grande equipe de trabalhadores. Em vez de um trabalhador inteligente, ela tem milhares de trabalhadores menores fazendo muitas pequenas tarefas ao mesmo tempo. Isso é chamado de executar coisas em **paralelo**, o que significa muitas tarefas acontecendo juntas.

O machine learning adora trabalho em paralelo. Por isso, as GPUs se tornaram muito populares para machine learning.

No entanto, uma GPU ainda tenta ser flexível. Ela consegue fazer muitos tipos diferentes de tarefas. Essa flexibilidade tem um custo em velocidade e consumo de energia.

Então, a pergunta é: podemos construir um chip que abra mão de parte da flexibilidade e, em troca, fique ainda mais rápido e mais eficiente em energia para machine learning?

A resposta é sim. Esse chip é a TPU.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para funções como:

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

## A única operação que mais importa

Para entender uma TPU, precisamos primeiro entender a única operação matemática que o machine learning repete sem parar.

Essa operação se chama [**multiplicação de matrizes**](https://outcomeschool.com/blog/matrix-multiplication-in-neural-networks) (*matrix multiplication*).

Uma **matriz** é simplesmente uma tabela de números, com linhas e colunas. Portanto, multiplicação de matrizes significa combinar duas tabelas de números para produzir uma nova tabela de números.

Vamos ver a ideia com um exemplo bem pequeno.

Suponha que temos uma pequena lista de números de entrada e uma pequena tabela de **pesos** (*weights*).

Um **peso** é apenas um número que o modelo aprendeu durante o treinamento. Ele decide o quão importante cada entrada é.

Agora, o passo básico dentro da multiplicação de matrizes é este: pegamos cada entrada, multiplicamos pelo seu peso correspondente e somamos todos esses resultados.

Por exemplo, digamos que as entradas sejam `2, 3, 4` e os pesos sejam `5, 6, 7`.

O resultado é calculado assim:

```text
(2 × 5) + (3 × 6) + (4 × 7)
= 10 + 18 + 28
= 56
```

Aqui, podemos ver que todo o trabalho é apenas "multiplicar e depois somar", feito muitas vezes com os resultados sendo acumulados. Esse padrão é chamado de **multiply-and-accumulate** (multiplicar e acumular), porque multiplicamos dois números e acumulamos — isto é, continuamos somando — o resultado em um total parcial.

Uma rede neural executa esse passo de multiplicar e acumular bilhões de vezes. Então, se conseguirmos construir um chip que faça *multiply-and-accumulate* de forma extremamente rápida, nós vencemos.

É exatamente isso que a TPU foi construída para fazer.

A matemática de redes neurais que acabamos de percorrer — multiplicação de matrizes e *multiply-and-accumulate* — é exatamente o que aprofundamos no nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School, onde cobrimos Redes Neurais, Redes Feed-Forward e Backpropagation, construindo uma Rede Neural do zero.

## A grande ideia: Matriz Sistólica (Systolic Array)

Agora chegamos ao coração da TPU. Essa é a ideia mais elegante de todo o projeto.

A parte principal de uma TPU se chama **Matrix Multiply Unit** (Unidade de Multiplicação de Matrizes), frequentemente abreviada como **MXU**. Dentro dessa unidade existe uma estrutura especial chamada **Matriz Sistólica** (*Systolic Array*).

A palavra "sistólica" vem de "sístole", que é a contração do coração que bombeia o sangue pelo corpo. O nome foi escolhido porque os dados se movem pelo chip em pulsos constantes e rítmicos, exatamente como o sangue bombeado por um batimento cardíaco.

Então, o que é uma Matriz Sistólica?

Uma **Matriz Sistólica** é uma grande grade de minúsculas calculadoras organizadas em linhas e colunas. Cada minúscula calculadora consegue fazer apenas uma coisa: multiplicar dois números e somar o resultado a um total parcial. Esse é o passo de *multiply-and-accumulate* que acabamos de aprender.

Digamos que a grade tenha 128 calculadoras de largura por 128 calculadoras de altura. Isso nos dá 128 × 128, ou seja, 16.384 minúsculas calculadoras trabalhando juntas em um único chip.

Aqui está a parte genial. Em um chip comum, após cada cálculo, o resultado é enviado de volta para a memória, e o próximo número é buscado na memória. Ir à memória repetidamente é lento e desperdiça muita energia.

Em uma Matriz Sistólica, as calculadoras passam seus resultados diretamente para as vizinhas. Os números fluem de uma calculadora para a próxima, como água descendo por uma sequência de degraus. Os dados não ficam indo e voltando da memória. Eles simplesmente continuam avançando pela grade.

Esse é o segredo. A TPU mantém os dados em movimento e as calculadoras ocupadas, em vez de desperdiçar tempo conversando com a memória.

## Como os dados fluem por uma TPU

Vamos tornar esse fluxo bem concreto com uma imagem simples em palavras.

Imagine a grade de calculadoras. Os pesos são carregados primeiro na grade e permanecem parados no lugar, com um peso dentro de cada calculadora.

Agora, os números de entrada chegam pelo lado esquerdo. Eles fluem para a direita, movendo-se um passo de cada vez, de uma calculadora para a próxima.

Ao mesmo tempo, os totais parciais fluem de cima para baixo.

Assim, em cada calculadora, três coisas se encontram no momento exato:

- Um número de entrada vindo da esquerda
- Um peso já posicionado dentro da calculadora
- Um total parcial vindo de cima

A calculadora multiplica a entrada pelo seu peso, soma isso ao total parcial e passa o novo total para baixo, para a próxima calculadora.

Vamos visualizar isso abaixo:

```text
              totais parciais fluem para baixo
                       |   |   |
                       v   v   v
                  +---+---+---+---+
   entradas --->  | C | C | C | C |  --->
   da esq.  --->  +---+---+---+---+  ---> (entradas saem
   --->           | C | C | C | C |  --->  pela direita)
   --->           +---+---+---+---+  --->
                  | C | C | C | C |
                  +---+---+---+---+
                       |   |   |
                       v   v   v
                  totais prontos saem embaixo

   Cada C é uma minúscula calculadora guardando um peso.
   C = multiplicar (entrada x peso) + total parcial
```

Aqui, podemos ver que as entradas entram pela esquerda e seguem para a direita, os totais parciais descem e cada caixa `C` é uma minúscula calculadora que guarda um peso. Em cada caixa, a entrada e o total se encontram, são combinados e seguem adiante. Quando os totais chegam à base da grade, a multiplicação de matrizes completa está concluída. As respostas simplesmente saem pela parte inferior.

Aqui podemos ver a beleza dessa arquitetura. Milhares de etapas de *multiply-and-accumulate* acontecem ao mesmo tempo, em um ritmo constante, quase sem nenhuma ida à memória.

É assim que uma TPU realiza em uma única onda contínua o que um chip comum faria em muitas etapas lentas e separadas.

## A jornada completa de uma computação na TPU

Vamos agora acompanhar a jornada completa do início ao fim, passo a passo.

**Passo 1:** O modelo e seus dados são preparados em um computador host. O host é apenas um computador comum que controla a TPU e envia trabalho para ela.

**Passo 2:** Os pesos e as entradas são copiados para a memória rápida da própria TPU. Uma TPU tem memória construída muito próxima das calculadoras, de modo que os dados não precisam viajar longe. Essa proximidade economiza muito tempo e energia.

**Passo 3:** Os pesos são carregados na Matriz Sistólica. Cada minúscula calculadora segura seu próprio peso, pronta e aguardando.

**Passo 4:** Os números de entrada começam a fluir para a grade pela esquerda, pulso a pulso, como um batimento cardíaco.

**Passo 5:** Dentro da grade, cada calculadora executa seu passo de *multiply-and-accumulate* e repassa os resultados às vizinhas. Milhares dessas operações acontecem juntas.

**Passo 6:** Os totais finalizados saem pela parte inferior da grade.

**Passo 7:** Esses totais geralmente passam por uma etapa de **ativação** (*activation*). Uma ativação é uma regra simples que decide o quão forte cada resultado deve ser, por exemplo, transformando números negativos em zero. Isso ajuda a rede neural a aprender padrões complexos.

**Passo 8:** Os resultados são armazenados de volta e se tornam a entrada para a próxima camada da rede neural. O ciclo se repete para cada camada até que o modelo produza sua resposta final.

Aqui está o fluxo completo:

```text
   Computador host (prepara o modelo e os dados)
                  |
                  v
   Memória rápida da TPU (pesos + entradas copiados)
                  |
                  v
   Pesos carregados na grade da Matriz Sistólica
                  |
                  v
   Entradas fluem pela esquerda, pulso a pulso
                  |
                  v
   Grade executa multiply-and-accumulate em conjunto
                  |
                  v
   Totais prontos saem pela parte inferior
                  |
                  v
   Etapa de ativação (ex.: negativos -> zero)
                  |
                  v
   Armazenado de volta, vira entrada da próxima camada
                  |
                  +--- repete para cada camada --->
                  |
                  v
   Resposta final (por exemplo, "isto é um gato")
```

Aqui, podemos ver que os dados viajam em uma única direção: do computador host, passando pela grade e saindo como resultado, camada após camada, até que o modelo entregue sua resposta final. É assim que uma única predição — como reconhecer um gato em uma foto — percorre uma TPU.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Por que uma TPU é tão rápida e eficiente em energia

Agora que entendemos a arquitetura, os motivos da sua velocidade ficam claros.

**Motivo 1: Ela faz uma única tarefa extremamente bem.** Uma TPU não tenta ser flexível como uma CPU. Ela é construída para multiplicação de matrizes. Ao abrir mão da flexibilidade, ela ganha velocidade.

**Motivo 2: Milhares de calculadoras trabalham juntas.** Com dezenas de milhares de minúsculas calculadoras na grade, uma quantidade gigantesca de cálculos acontece no mesmo instante.

**Motivo 3: Menos conversas com a memória.** Esse é o grande diferencial. Em chips comuns, mover dados de e para a memória consome a maior parte do tempo e da energia. A Matriz Sistólica mantém os dados circulando entre vizinhas, evitando quase todas essas idas lentas à memória.

**Motivo 4: Matemática com números mais simples.** Para muitas tarefas de machine learning, não precisamos de números com precisão altíssima. Uma TPU pode usar números menores e mais simples, o que significa que cada cálculo usa menos energia e termina mais rápido. Números mais simples também permitem colocar mais calculadoras no mesmo chip.

Junte tudo isso e a TPU executa muito mais matemática de machine learning por segundo, usando muito menos eletricidade do que um chip comum.

É por isso que o Google consegue rodar modelos gigantescos para bilhões de pessoas sem precisar construir uma montanha de novos data centers.

## Onde as TPUs são usadas

Agora que sabemos como uma TPU funciona, vamos ver onde ela é usada na prática.

As TPUs alimentam muitos produtos do Google que usamos todos os dias. Aqui estão alguns exemplos:

- **Busca (Search)** usa TPUs para entender o que realmente estamos perguntando.
- **Google Tradutor** usa TPUs para converter texto de um idioma para outro.
- **Google Fotos** usa TPUs para reconhecer rostos, lugares e objetos nas nossas imagens.
- **Assistentes de voz** usam TPUs para compreender nossas palavras faladas.

As TPUs também são usadas para treinar modelos muito grandes, incluindo *large language models* (LLMs), que são os modelos por trás dos chatbots modernos.

Além disso, por meio do **Google Cloud**, outras empresas podem alugar TPUs para treinar e executar seus próprios modelos de machine learning sem precisar comprar nenhum hardware.

Existe ainda um primo menor chamado **Edge TPU**. Trata-se de uma TPU minúscula feita para [rodar dentro de dispositivos pequenos](/blog/deploy-nuvem-vs-on-device-ia), como câmeras e sensores, permitindo que eles executem machine learning localmente, sem enviar dados para um data center.

Para aprender como grandes modelos são treinados, servidos e implantados na nuvem e em dispositivos locais — Engenharia de Inferência de LLMs, Deploy e Serving de Modelos e Deploy em Nuvem vs On-Device — conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Limitações de uma TPU

Uma TPU é poderosa, mas não é a ferramenta certa para todo tipo de trabalho. Precisamos ter isso muito claro.

Uma TPU foi construída para matemática de machine learning, principalmente multiplicação de matrizes. Ela não é um chip de propósito geral.

Portanto, não podemos usar uma TPU para rodar um programa comum, navegar na web ou jogar um jogo tradicional. Para essas tarefas do dia a dia, ainda precisamos de uma CPU.

A TPU também funciona melhor com grandes volumes de cálculos semelhantes feitos juntos. Para tarefas pequenas ou irregulares, uma CPU ou GPU costuma se sair melhor.

Aqui podemos enxergar o *trade-off* de forma clara. Uma TPU abre mão de flexibilidade e, em troca, entrega velocidade e eficiência energética impressionantes para um tipo específico de trabalho.

Outro chip leva essa especialização ainda mais longe ao abandonar completamente o treinamento, e temos um artigo detalhado sobre [como funciona uma LPU](/blog/como-funciona-lpu-inferencia) que explica como ela executa apenas modelos de linguagem já treinados.

E esse único tipo de trabalho — a matemática de machine learning — é justamente o que a inteligência artificial moderna mais precisa.

É assim que funciona uma Google TPU: um chip repleto de milhares de minúsculas calculadoras organizadas em grade que passam números umas para as outras em um ritmo constante de batimento cardíaco, executando a matemática de *multiply-and-accumulate* do machine learning mais rápido e com menos energia do que qualquer chip comum.

## Perguntas Frequentes

### Uma TPU é melhor que uma GPU para machine learning?

Para grandes volumes de cálculos semelhantes de machine learning, uma TPU pode ser mais rápida e mais eficiente em energia. Uma GPU ainda tenta ser flexível, e essa flexibilidade custa velocidade e energia. A TPU abre mão da flexibilidade para executar multiplicação de matrizes extremamente bem. Já para tarefas pequenas ou irregulares, uma CPU ou GPU costuma ter melhor desempenho.

### Podemos usar Google TPUs sem comprar nenhum hardware?

Sim. Por meio do Google Cloud, outras empresas podem alugar TPUs para treinar e executar seus próprios modelos de machine learning sem precisar comprar nenhum equipamento. As TPUs também sustentam diversos produtos do Google, como a Busca, o Google Tradutor e o Google Fotos.

### As TPUs são usadas para treinar modelos de linguagem grandes (LLMs)?

Sim. As TPUs são usadas para treinar modelos muito grandes, incluindo *large language models* (LLMs), que são a base dos chatbots modernos. Uma rede neural executa o passo de *multiply-and-accumulate* bilhões de vezes, e a TPU foi construída exatamente para executar esse passo com extrema velocidade.

### Uma TPU funciona sozinha, sem um computador comum?

Não. Um computador host, que é um computador comum, controla a TPU e envia o trabalho para ela. O modelo e seus dados são preparados no host e depois copiados para a memória rápida da própria TPU. Além disso, uma TPU não consegue rodar programas comuns nem navegar na web, então ainda precisamos de uma CPU para tarefas cotidianas.

### O que é uma Edge TPU?

Uma Edge TPU é uma TPU minúscula feita para rodar dentro de dispositivos pequenos, como câmeras e sensores. Ela permite que esses aparelhos executem machine learning diretamente no local, sem precisar enviar dados a um data center. É o primo menor das TPUs usadas nos data centers do Google.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-a-google-tpu-work).
