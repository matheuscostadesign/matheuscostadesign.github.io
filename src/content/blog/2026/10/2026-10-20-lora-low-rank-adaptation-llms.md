---
title: "LoRA (Low-Rank Adaptation): como fazer fine-tuning eficiente de LLMs"
description: "LoRA (Low-Rank Adaptation) faz fine-tuning de grandes modelos sem atualizar todos os pesos, mantendo o modelo congelado e treinando pequenas matrizes extras."
slug: lora-low-rank-adaptation-llms
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/lora-low-rank-adaptation-of-llms.webp
imageCaption: "Diagrama conceitual da arquitetura LoRA (Low-Rank Adaptation) para fine-tuning eficiente de Large Language Models."
comments: true
---

LoRA (Low-Rank Adaptation) é uma forma de fazer fine-tuning em um modelo grande sem atualizar todos os seus pesos. Ele mantém os pesos originais congelados e aprende um pequeno par de matrizes extras ao lado.

Neste artigo, vamos aprender sobre LoRA — Low-Rank Adaptation de Large Language Models.

Hoje, vamos abordar os seguintes tópicos:

- A visão geral
- Por que o Full Fine-Tuning é caro
- A ideia central por trás do LoRA
- Como o LoRA funciona passo a passo
- Um pequeno exemplo numérico
- Onde o LoRA é aplicado em um Transformer
- Fundindo o LoRA de volta ao modelo
- Casos de uso no mundo real
- Resumo rápido

## A visão geral

Antes de entrar nos detalhes, vamos entender o panorama geral.

O LoRA é uma maneira de fazer [fine-tuning](/blog/como-funciona-fine-tuning-llms) em um modelo grande **sem atualizar todos os seus pesos**. Em vez de modificar a matriz de pesos original, nós a mantemos congelada e aprendemos um pequeno par de matrizes extras ao lado. Essas pequenas matrizes capturam o "ajuste" que desejamos.

Em palavras simples:

**LoRA = Pesos originais congelados + Uma pequena atualização de baixo posto (low-rank) aprendida ao lado.**

Isso torna o fine-tuning muito mais barato, rápido e leve em armazenamento. E ainda assim obtemos um desempenho forte em tarefas específicas.

## Por que o Full Fine-Tuning é caro

Antes de ir direto para o LoRA, precisamos primeiro entender por que o full fine-tuning é difícil.

Um Large Language Model moderno pode ter bilhões de parâmetros. Por exemplo, um modelo de 7 bilhões de parâmetros possui 7 bilhões de números dentro dele. Quando fazemos full fine-tuning, atualizamos **cada um** desses números.

Isso causa os seguintes problemas:

- **A memória da GPU explode.** Precisamos manter na memória os pesos, os gradientes e os estados do otimizador. Para o [Adam](https://outcomeschool.com/blog/optimizers-in-deep-learning), isso pode representar de 3 a 4 vezes o tamanho do próprio modelo.
- **O treinamento é lento.** Atualizar bilhões de parâmetros exige muito poder computacional.
- **O armazenamento é pesado.** Cada cópia ajustada do modelo tem o mesmo tamanho do original. Se tivermos 10 tarefas diferentes, precisaremos de 10 cópias completas de um modelo de vários gigabytes.
- **O compartilhamento é difícil.** Um checkpoint de vários gigabytes por tarefa não é fácil de distribuir para os usuários.

Precisamos de uma forma mais inteligente. Precisamos de uma maneira de adaptar o modelo a uma nova tarefa **sem tocar na maior parte de seus pesos**.

É aí que o **LoRA** entra em cena para resolver o problema.

## A ideia central por trás do LoRA

O nome completo do LoRA é **Low-Rank Adaptation** (Adaptação de Baixo Posto).

Vamos decompor o nome:

**LoRA = Low-Rank + Adaptation.**

- **Adaptation** (Adaptação) significa que estamos adaptando o modelo para uma nova tarefa ou um novo estilo.
- **Low-Rank** (Baixo Posto) significa que a mudança que aplicamos aos pesos é representada de forma muito compacta usando duas matrizes pequenas.

A ideia se baseia em uma observação poderosa do paper original do LoRA, publicado pela Microsoft:

> Quando fazemos fine-tuning em um modelo grande, a atualização real que aplicamos aos pesos tem posto muito baixo (low-rank). Não precisamos de uma matriz de atualização gigantesca e completa — uma muito menor já é suficiente.

Em palavras simples, o "ajuste" necessário para ensinar uma nova tarefa ao modelo é muito menor do que o próprio modelo. Portanto, não precisamos de uma matriz gigante para representá-lo.

Por que isso funciona? O [modelo pré-treinado](/blog/pre-treinamento-llm-como-funciona) já sabe muita coisa. Ele já aprendeu gramática, fatos, raciocínio e padrões gerais. Fazer fine-tuning para uma nova tarefa não é uma reescrita completa. É apenas um pequeno empurrão em algumas direções importantes. É exatamente isso que "low-rank" significa.

Vamos usar uma analogia do mundo real. Pense no modelo pré-treinado como um livro didático gigante. O full fine-tuning é como reescrever cada página do livro para um novo tópico. O LoRA é como manter o livro intacto e adicionar um pequeno conjunto de post-its por cima carregando o novo conhecimento. O livro continua o mesmo, e as pequenas notas fazem o ajuste de fato.

Agora, vamos ver como isso funciona na matemática.

Uma matriz de pesos `W` dentro do modelo tem formato `d x d`. No full fine-tuning, aprendemos uma nova matriz `W_new` do mesmo formato:

```text
W_new = W + ΔW
```

Aqui, `ΔW` é a mudança que queremos aplicar. Tanto `W` quanto `ΔW` são enormes.

O LoRA substitui essa enorme matriz `ΔW` pelo produto de **duas matrizes pequenas**:

```text
ΔW = BA
```

Onde:

- `A` tem formato `r x d`
- `B` tem formato `d x r`
- `r` é o **rank** (posto), um número pequeno como 4, 8, 16, 32 ou 64
- `d` é a dimensão original, frequentemente 4096 ou maior

Agora, `BA` ainda tem formato `d x d`, mas nunca armazenamos a atualização completa `d x d`. Armazenamos apenas `A` e `B`, que são minúsculas em comparação com `W`.

**Observação:** Para simplificar, estamos assumindo que `W` é uma matriz quadrada `d x d`. Em Large Language Models reais, as matrizes de projeção de atenção são quadradas, mas as camadas feed-forward não são. Elas costumam ter formato `d x 4d` ou `4d x d`. O LoRA funciona para qualquer matriz retangular — se `W` tem formato `d x k`, então `B` passa a ser `d x r` e `A` passa a ser `r x k`. A ideia permanece exatamente a mesma.

Aqui está um diagrama ASCII simples comparando os tamanhos.

```text
    ΔW (atualização completa)           B            x            A
         (matriz d x d)              (d x r)                   (r x d)

     +-------------------+             +--+              +-------------------+
     |                   |             |  |              +-------------------+
     |                   |             |  |
     |                   |             |  |
     |                   |     =       |  |      x
     |                   |             |  |
     |                   |             |  |
     |                   |             |  |
     |                   |             |  |
     +-------------------+             +--+
```

Aqui, o quadrado grande é a atualização completa que teríamos de armazenar. A coluna fina `B` e a linha curta `A`, juntas, carregam toda a informação que realmente treinamos. A diferença visual de tamanho explica exatamente por que o LoRA é tão eficiente em memória.

O forward pass para um vetor de entrada `x` passa a ser:

```text
h = Wx + (BA)x
```

Aqui, `W` está **congelado**. Apenas `A` e `B` são treinados.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Como o LoRA funciona passo a passo

Vamos percorrer o LoRA passo a passo.

**Passo 1:** Pegue o modelo pré-treinado e congele todos os seus pesos originais. Nada dentro do modelo original será atualizado durante o treinamento.

**Passo 2:** Para cada matriz de pesos que queremos adaptar, adicione duas matrizes pequenas `A` e `B` ao lado dela.

- `A` é inicializada com pequenos valores aleatórios (distribuição Gaussiana).
- `B` é inicializada com **todos os valores iguais a zero**.

Essa inicialização com zeros é importante. No início do treinamento, `BA = 0`, então o modelo se comporta exatamente como o modelo pré-treinado original. O treinamento, então, empurra gradualmente `BA` para longe de zero.

**Passo 3:** Durante o treinamento, apenas `A` e `B` recebem atualizações de gradiente. A matriz original `W` permanece intocada.

**Passo 4:** Durante o forward pass, calcule a saída como:

```text
h = Wx + (alpha / r) * (BA)x
```

Aqui, `alpha` é um fator de escala. A razão `alpha / r` controla o quão fortemente a atualização do LoRA influencia a saída. Uma escolha comum é `alpha = 2 * r`.

**Passo 5:** Após o treinamento, temos um pequeno conjunto de novos pesos `A` e `B` que capturam o conhecimento específico da tarefa. O modelo original continua intocado.

Essa é toda a ideia.

Voltando à nossa analogia do livro didático, o livro original é a matriz congelada `W`. Os post-its são `A` e `B`. As notas começam em branco porque `B` é zero. À medida que o treinamento avança, as notas vão sendo preenchidas com correções que direcionam o comportamento do livro para a nova tarefa.

**Observação:** A escolha do rank `r` é o [hiperparâmetro](https://outcomeschool.com/blog/hyperparameter-tuning) mais importante do LoRA. Um `r` menor significa menos parâmetros treináveis e treinamento mais rápido, mas o adaptador tem menor capacidade para aprender mudanças complexas. Um `r` maior oferece mais capacidade, mas perde parte dos benefícios de eficiência. Na prática, ranks entre 8 e 64 funcionam bem para a maioria das tarefas.

Para aprender fine-tuning, PEFT e LoRA em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Um pequeno exemplo numérico

Vamos colocar isso em perspectiva com números reais.

Suponha que tenhamos uma matriz de pesos `W` de formato `4096 x 4096`. O número de parâmetros em `W` é:

```text
4096 x 4096 = 16.777.216
```

Isso dá cerca de 16,8 milhões de parâmetros em **apenas uma matriz**. Um full fine-tune atualizaria todos eles.

Agora, vamos aplicar o LoRA com rank `r = 8`.

- `A` tem formato `8 x 4096` = 32.768 parâmetros
- `B` tem formato `4096 x 8` = 32.768 parâmetros
- Total de parâmetros do LoRA = 65.536

Vamos comparar:

- Full fine-tune: 16.777.216 parâmetros por matriz
- LoRA com r = 8: 65.536 parâmetros por matriz

Isso representa aproximadamente **256 vezes menos parâmetros** para a mesma matriz. E isso é apenas para uma matriz — a economia se multiplica por todas as camadas do modelo.

Para um modelo completo de 7 bilhões de parâmetros, o full fine-tuning atualiza 7 bilhões de parâmetros. O LoRA com rank 8 normalmente atualiza apenas alguns milhões. A contagem de parâmetros treináveis cai por **um fator de cerca de 1000x ou mais**, dependendo do rank e de onde o LoRA é aplicado.

## Onde o LoRA é aplicado em um Transformer

O LoRA pode ser aplicado a qualquer camada linear do modelo. Porém, na prática, o LoRA é mais comumente aplicado às **matrizes de projeção de atenção** (attention projection matrices).

Temos um artigo detalhado sobre [Arquitetura Transformer](/blog/arquitetura-transformer-como-funciona) que explica como as camadas de atenção funcionam dentro de um transformer.

Dentro de cada bloco de atenção, temos quatro matrizes de projeção:

- `W_Q` — a projeção de Query
- `W_K` — a projeção de Key
- `W_V` — a projeção de Value
- `W_O` — a projeção de Output

Se quisermos nos aprofundar em como Q, K e V são calculados e usados, podemos ler [Math Behind Attention: Q, K, V](https://outcomeschool.com/blog/math-behind-attention-qkv).

O paper original do LoRA descobriu que adaptar apenas `W_Q` e `W_V` muitas vezes já é suficiente para obter ótimo desempenho na tarefa com o mínimo de parâmetros extras. Na prática, também podemos aplicar o LoRA a todas as quatro projeções, ou até mesmo às camadas feed-forward, para obter melhor qualidade ao custo de mais parâmetros treináveis.

Aqui está um diagrama ASCII simples mostrando a estrutura para uma única matriz de pesos.

```text
             Entrada x
                 |
         +-------+-------+
         |               |
         v               v
   +-----------+     +-------+
   |     W     |     |   A   |   (treinável, r x d)
   |(congelado)|     +-------+
   +-----------+         |
         |               v
         |           +-------+
         |           |   B   |   (treinável, d x r)
         |           +-------+
         |               |
         v               v
         +-------+-------+
                 |
                 v
         h = Wx + (BA)x
```

Aqui, `W` permanece congelado e apenas `A` e `B` são treinados. Os dois caminhos são somados para formar a saída final.

Se você quiser se aprofundar na arquitetura Transformer, atenção e projeções Q/K/V, temos um programa completo — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Fundindo o LoRA de volta ao modelo

Aqui está uma das propriedades mais elegantes do LoRA.

Quando o treinamento termina, podemos **fundir** (merge) `BA` diretamente em `W`:

```text
W_merged = W + (alpha / r) * (BA)
```

Agora, o modelo usa uma única matriz de pesos `W_merged`, exatamente como o original. Não há matrizes extras nem computação adicional no tempo de inferência.

Isso significa que o LoRA adiciona **zero latência na inferência** quando fundido. Obtemos os benefícios do fine-tuning sem qualquer overhead em tempo de execução.

Na nossa analogia do livro didático, fazer o merge é como transcrever permanentemente os post-its para dentro do próprio livro. As notas desaparecem, mas o livro agora carrega o novo conhecimento.

Também podemos manter `A` e `B` separados de `W` se quisermos alternar entre diferentes tarefas em tempo de execução. Essa é a base do **adapter swapping** (troca dinâmica de adaptadores).

**Observação:** O merge é uma operação de mão única. Depois que fundimos `A` e `B` em `W`, não conseguimos facilmente remover esse adaptador para trocar por outro. Portanto, se queremos atender muitas tarefas a partir do mesmo modelo base, devemos manter os adaptadores sem merge e carregá-los sob demanda.

Essa capacidade de fazer merge é também o que diferencia o LoRA de outros métodos de Parameter-Efficient Fine-Tuning. Temos um artigo detalhado sobre [como o Prefix Tuning funciona](/blog/prefix-tuning-como-funciona), que explica um método em que nada é fundido e, em vez disso, um pequeno prefixo aprendido direciona cada camada de atenção do modelo congelado.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Casos de uso no mundo real

O LoRA está em toda parte nos fluxos de trabalho modernos com LLMs. Vamos ver onde o LoRA é usado na prática.

- **Fine-tuning de LLMs open-source em uma única GPU.** Modelos como LLaMA, Mistral e Qwen são comumente ajustados usando LoRA em uma única GPU doméstica ou de estação de trabalho. Sem o LoRA, isso exigiria um cluster de GPUs caras.
- **Adaptadores específicos por tarefa.** Equipes treinam pequenos adaptadores LoRA para cada tarefa — um para resumo, um para geração de código, um para suporte ao cliente — e carregam apenas o adaptador de que precisam. O modelo base permanece o mesmo.
- **Adaptação de estilo e domínio.** O LoRA é usado para ensinar a um modelo base um estilo de escrita específico, um domínio como médico ou jurídico, ou uma persona específica.
- **Modelos de geração de imagens.** O LoRA é amplamente usado em modelos de imagem como o [Stable Diffusion](https://outcomeschool.com/blog/diffusion-models) para adicionar novos personagens, estilos ou conceitos sem retreinar o modelo inteiro. A comunidade compartilha milhares de pequenos arquivos LoRA.
- **Base para o QLoRA.** O LoRA é o bloco fundamental do [QLoRA](/blog/qlora-fine-tuning-uma-gpu), que combina LoRA com [quantização em 4-bit](/blog/quantizacao-de-modelos-llms) para fazer fine-tuning de modelos muito grandes em uma única GPU de consumidor.

Como o LoRA congela o modelo base e treina apenas um pequeno adaptador, ele também é uma forma popular de fazer [Continual Learning em LLMs](/blog/continual-learning-esquecimento-catastrofico) — podemos ensinar novas tarefas ao modelo sem sobrescrever o conhecimento que ele já possui.

**Observação:** Quando distribuímos adaptadores LoRA para os usuários, enviamos apenas as pequenas matrizes `A` e `B`. Elas costumam ter apenas alguns megabytes. Compare isso com um modelo com full fine-tuning de vários gigabytes. É por isso que adaptadores LoRA são tão fáceis de compartilhar, trocar e versionar.

## Resumo rápido

Vamos recapitular o que decodificamos:

- **LoRA = Low-Rank Adaptation.** Congelamos os pesos originais e aprendemos uma pequena atualização de baixo posto ao lado.
- **A atualização é `ΔW = BA`**, em que `A` e `B` são matrizes minúsculas controladas por um rank `r` pequeno.
- **`A` é aleatória e `B` é zero no início.** Isso faz o modelo começar exatamente igual ao modelo pré-treinado original.
- **Apenas `A` e `B` são treinadas.** A matriz original `W` fica congelada, o que economiza enormes quantidades de memória e computação.
- **Os parâmetros treináveis caem de 100x a 1000x ou mais**, dependendo do rank e de onde o LoRA é aplicado.
- **O LoRA pode ser fundido aos pesos originais** após o treinamento, resultando em zero latência extra na inferência.
- **Adapter swapping** permite atender várias tarefas a partir de um único modelo base carregando diferentes matrizes `A` e `B`.
- **O LoRA é usado em toda parte** — LLMs, modelos de imagem, adaptação de domínio e como base para o QLoRA.

É assim que o LoRA torna o fine-tuning de Large Language Models barato, rápido e acessível.

## Perguntas Frequentes

### O LoRA deixa a inferência mais lenta?

Não. Quando o treinamento termina, podemos fundir `BA` diretamente na matriz de pesos original. O modelo passa então a usar uma única matriz de pesos exatamente como o original, sem matrizes extras e sem computação adicional. Portanto, o LoRA adiciona zero latência na inferência quando fundido.

### Qual rank devemos escolher para o LoRA?

Na prática, ranks de 8 a 64 funcionam bem para a maioria das tarefas. Um rank menor significa menos parâmetros treináveis e treinamento mais rápido, mas menor capacidade para aprender mudanças complexas. Um rank maior oferece mais capacidade, mas perde parte dos benefícios de eficiência. O rank é o hiperparâmetro mais importante do LoRA.

### Por que a matriz B é inicializada com zeros?

Porque, no início do treinamento, `BA` se torna zero. Isso faz com que o modelo se comporte exatamente como o modelo pré-treinado original. O treinamento, então, empurra gradualmente `BA` para longe de zero, enquanto `A` começa com pequenos valores aleatórios.

### Um único modelo base pode atender a muitas tarefas com LoRA?

Sim. As equipes treinam pequenos adaptadores LoRA para cada tarefa e carregam apenas o adaptador de que precisam, enquanto o modelo base permanece o mesmo. Para fazer isso, devemos manter os adaptadores sem merge, pois o merge é uma operação de mão única e um adaptador fundido não pode ser facilmente trocado por outro.

### Qual é a relação entre LoRA e QLoRA?

O LoRA é o bloco fundamental do QLoRA. O QLoRA combina o LoRA com quantização em 4-bit para fazer fine-tuning de modelos muito grandes em uma única GPU de consumidor.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/lora-low-rank-adaptation-of-llms).
