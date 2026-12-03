---
title: "CUDA Kernels: como funcionam funções paralelas na GPU para acelerar IA"
description: "Um CUDA Kernel é uma função executada na GPU por milhares de threads em paralelo, onde cada thread encontra e processa sua própria pequena parte do trabalho."
slug: como-funcionam-cuda-kernels
author: Matheus Costa
categories: "System Design de IA"
image: /assets/images/posts/2026/12/fde/how-do-cuda-kernels-work.webp
imageCaption: "Arquitetura de execução paralela de CUDA Kernels em GPUs para aceleração de workloads de Inteligência Artificial"
comments: true
---

Um CUDA Kernel é uma função que roda na GPU e é executada por muitas threads ao mesmo tempo, onde cada thread encontra e realiza a sua própria pequena parte do trabalho.

Neste artigo, vamos aprender como funcionam os CUDA Kernels — os pequenos programas que rodam em uma GPU e fazem o trabalho pesado por trás de quase todo modelo moderno de IA. Também veremos por que precisamos de uma GPU, o que é CUDA, o que é um kernel, como milhares de threads executam o mesmo kernel ao mesmo tempo, como cada thread encontra sua própria parcela de trabalho, o que acontece dentro da GPU quando um kernel é executado e onde os CUDA Kernels funcionam bem e onde falham.

Abordaremos os seguintes tópicos:

- Por que precisamos de uma GPU?
- O que é CUDA?
- O que é um CUDA Kernel?
- Threads, Blocks e Grids
- Host e Device
- Escrevendo nosso primeiro CUDA Kernel
- Como uma thread encontra seu próprio trabalho
- O que acontece dentro da GPU quando um kernel é executado
- Memória no CUDA
- Por que CUDA Kernels importam para IA
- Onde CUDA Kernels funcionam bem e onde falham
- Resumo

## Por que precisamos de uma GPU?

Antes de mergulhar em CUDA Kernels, precisamos entender por que precisamos de uma [GPU](/blog/como-gpu-funciona-deep-learning).

Uma **CPU** (Central Processing Unit) é o cérebro principal do nosso computador. Ela é muito inteligente e muito rápida em executar uma tarefa após a outra. A maioria das CPUs hoje possui poucos núcleos (cores), digamos 4, 8 ou 16. Um núcleo é uma unidade capaz de fazer uma coisa de cada vez.

Uma **GPU** (Graphics Processing Unit) é um tipo diferente de chip. Ela foi construída originalmente para desenhar imagens na tela. Desenhar uma imagem significa calcular a cor de milhões de pontinhos minúsculos chamados pixels, e o lado bom é que cada ponto pode ser calculado separadamente, sem precisar esperar pelos outros. Por isso, uma GPU foi projetada para ter milhares de pequenos núcleos que trabalham todos ao mesmo tempo. Trabalhar em muitas coisas simultaneamente é chamado de trabalhar em **paralelo**.

Vamos imaginar que temos uma cozinha grande e precisamos descascar 10.000 batatas.

- Uma CPU é como um chef mestre. O chef mestre é muito habilidoso e muito rápido, mas só consegue descascar uma batata por vez.
- Uma GPU é como 5.000 ajudantes. Cada ajudante é mais lento que o chef mestre, mas todos os 5.000 descascam batatas ao mesmo tempo.

Para descascar 10.000 batatas, os 5.000 ajudantes vencerão com facilidade.

Agora, pense em IA. Treinar ou executar um modelo de IA significa fazer milhões de pequenas multiplicações e adições. E a maioria desses cálculos não depende um do outro. Esse é exatamente o tipo de trabalho de "descascar batatas". É aqui que a GPU entra em cena para salvar o dia.

**Porém, existe um detalhe.** Uma GPU não consegue decidir sozinha o que fazer. Alguém precisa escrever um programa que diga a todos aqueles milhares de pequenos núcleos qual trabalho realizar. É aí que o CUDA entra na história.

## O que é CUDA?

**CUDA (Compute Unified Device Architecture)** é uma plataforma criada pela NVIDIA — a empresa que fabrica a maior parte das GPUs usadas em IA — que nos permite escrever programas para rodar na GPU.

Em palavras simples, CUDA é uma forma de escrever código com aparência normal, em linguagens como C, C++, Python e outras, e fazê-lo rodar em milhares de núcleos da GPU ao mesmo tempo.

Antes do CUDA, se quiséssemos usar uma GPU para qualquer coisa além de gráficos, precisávamos enganar a GPU fingindo que nossos dados eram uma imagem. Isso era extremamente trabalhoso. Precisávamos de uma solução para isso, e o CUDA foi introduzido para resolver esse problema. Com o CUDA, podemos dizer diretamente à GPU: "Aqui estão meus dados, aqui está o trabalho, faça isso em paralelo."

Agora, a pergunta é: como dizemos à GPU qual trabalho ela deve fazer? A resposta é: escrevendo um **kernel**.

## O que é um CUDA Kernel?

**Um CUDA Kernel é uma função que roda na GPU e é executada por muitas threads ao mesmo tempo.**

Vamos destrinchar isso.

Uma **função** é simplesmente um trecho de código que realiza uma tarefa. Já conhecemos esse conceito de qualquer linguagem de programação.

Uma **thread** é um trabalhador que executa o código. Em termos simples, uma thread é um ajudante do nosso exemplo da cozinha.

Portanto, CUDA Kernel = Função + Roda na GPU + Executada por milhares de threads juntas.

Aqui está a ideia mais importante, e quero que você guarde bem isso:

**Nós escrevemos o kernel uma única vez, como se fosse para uma única thread. Depois, a GPU executa esse mesmo kernel milhares de vezes em paralelo, uma vez para cada thread.**

Vamos voltar à cozinha. Não escrevemos 5.000 instruções diferentes para 5.000 ajudantes. Escrevemos uma única instrução: "Pegue uma batata e descasque." Então todos os 5.000 ajudantes seguem a mesma instrução ao mesmo tempo. A única diferença é que cada ajudante pega uma batata diferente.

É exatamente assim que um CUDA Kernel funciona. Uma instrução, milhares de trabalhadores, e cada trabalhador lida com um pedaço diferente dos dados.

Agora já entendemos o que é um CUDA Kernel.

## Threads, Blocks e Grids

Agora, se temos milhares de threads, precisamos de alguma maneira de organizá-las. Caso contrário, tudo viraria uma bagunça. O CUDA organiza as threads em três níveis.

- **Thread:** Um único trabalhador. Ele executa o código do kernel uma vez.
- **Block (Bloco):** Um grupo de threads. Digamos, 256 threads em um bloco. Threads dentro do mesmo bloco podem se comunicar entre si e compartilhar uma pequena quantidade de memória.
- **Grid (Grade):** Um grupo de blocos. Todos os blocos juntos compõem um lançamento de kernel (kernel launch).

Portanto, Grid = Muitos Blocks, e Block = Muitas Threads.

Vamos entender isso com a nossa cozinha.

- Uma thread é um ajudante.
- Um bloco é uma equipe de ajudantes em volta de uma mesma mesa. Eles conseguem passar coisas uns para os outros facilmente porque estão na mesma mesa.
- Um grid é a cozinha inteira com todas as mesas.

Quando lançamos um kernel, informamos duas coisas ao CUDA: quantos blocos queremos e quantas threads queremos em cada bloco. O CUDA então cria todas essas threads e executa o kernel em cada uma delas.

**Nota:** Existe um limite para quantas threads podem existir em um único bloco, geralmente 1024. É por isso que usamos vários blocos. Não há um limite prático para o número de blocos, então podemos ter milhões de threads no total.

Agora que aprendemos como as threads são organizadas, é hora de aprender como a CPU e a GPU conversam entre si.

## Host e Device

Antes de escrever o código, precisamos entender duas palavras que aparecem o tempo todo em CUDA.

- **Host:** A CPU e sua memória (RAM, a memória principal do computador).
- **Device:** A GPU e sua própria memória (VRAM, a memória que fica na própria placa de vídeo).

O host e o device têm memórias separadas. Para fins de entendimento, assuma que a CPU não consegue ler diretamente a memória da GPU, e a GPU não consegue ler diretamente a memória da CPU. Portanto, sempre que queremos que a GPU trabalhe em alguns dados, precisamos copiar esses dados do host para o device. E, quando o trabalho termina, precisamos copiar o resultado de volta do device para o host.

Isso significa que um programa CUDA sempre segue estas etapas:

**Passo 1:** Preparar os dados no host (CPU).

**Passo 2:** Alocar memória no device (GPU). Alocar significa apenas reservar um espaço para nossos dados.

**Passo 3:** Copiar os dados do host para o device.

**Passo 4:** Lançar o kernel no device.

**Passo 5:** Copiar o resultado do device de volta para o host.

**Passo 6:** Liberar a memória do device, o que significa devolver o espaço reservado.

Pense nisso da seguinte maneira. O chef mestre (CPU) tem todas as batatas na despensa. Os ajudantes (GPU) trabalham em outra sala. Então o chef precisa carregar as batatas até a sala dos ajudantes, deixá-los descascar e depois carregar as batatas descascadas de volta. Esse transporte leva tempo, e veremos mais adiante por que isso importa.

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

## Escrevendo nosso primeiro CUDA Kernel

A melhor maneira de aprender isso é usando um exemplo.

Suponha que temos duas listas de números, `a` e `b`, cada uma com um milhão de números. Queremos somá-las e armazenar o resultado em uma terceira lista `c`. Ou seja, `c[i] = a[i] + b[i]` para cada posição `i`.

Primeiro, vamos ver como fazemos isso em uma CPU sem CUDA:

```text
void add(int n, float *a, float *b, float *c) {
    for (int i = 0; i < n; i++) {
        c[i] = a[i] + b[i];
    }
}
```

Aqui temos uma função chamada `add`. A palavra `void` significa que a função não retorna nada. `float` representa um número com ponto decimal, e `float *a` significa uma lista desses números. Dentro dela, temos um loop que vai de `0` até `n - 1`. Em cada passo, ele soma um par de números. Para um milhão de números, esse loop roda um milhão de vezes, uma após a outra. Um chef mestre, uma batata de cada vez.

Agora, vamos ver a mesma coisa como um CUDA Kernel:

```text
__global__ void add(int n, float *a, float *b, float *c) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) {
        c[i] = a[i] + b[i];
    }
}
```

Aqui podemos notar algumas coisas:

- `__global__` é uma palavra-chave especial. Ela informa ao CUDA que esta função é um kernel. Ela será chamada a partir do host (CPU) e executada no device (GPU).
- Outro ponto importante: **o loop desapareceu.** Não existe mais nenhum loop `for`. Cada thread cuida de apenas um `i`. A GPU executará essa função um milhão de vezes em paralelo, uma vez para cada thread, e cada thread ficará responsável por uma posição.
- `int i = blockIdx.x * blockDim.x + threadIdx.x;` é como cada thread descobre por qual `i` ela é responsável. Não se preocupe, vamos entender essa linha em detalhes na próxima seção.
- `if (i < n)` é uma verificação de segurança. Às vezes lançamos um pouco mais de threads do que a quantidade de itens. Essa checagem garante que as threads extras não façam nada.

Esse é o kernel inteiro. Apenas algumas linhas. E ele realiza o trabalho de um milhão de iterações de loop de uma só vez.

Agora, vamos ver como lançamos esse kernel a partir do host (CPU):

```text
int n = 1000000;
int threadsPerBlock = 256;
int blocks = (n + threadsPerBlock - 1) / threadsPerBlock;

add<<<blocks, threadsPerBlock>>>(n, d_a, d_b, d_c);
```

Aqui temos:

- `threadsPerBlock = 256` significa que cada bloco terá 256 threads.
- `blocks = (n + threadsPerBlock - 1) / threadsPerBlock` calcula quantos blocos precisamos para cobrir todos os um milhão de números. Essa fórmula é apenas um truque para arredondar para cima. Para um milhão de números e 256 threads por bloco, obtemos 3907 blocos. 3907 multiplicado por 256 resulta em 1.000.192 threads, o que é um pouco mais que um milhão. É por isso que precisamos da verificação `if (i < n)` dentro do kernel.
- `<<<blocks, threadsPerBlock>>>` é a sintaxe especial do CUDA para lançar um kernel. Os três colchetes angulares dizem ao CUDA: "Execute esta função com esta quantidade de blocos e esta quantidade de threads por bloco."
- `d_a`, `d_b`, `d_c` são os endereços dos nossos dados na memória do device. Em termos simples, eles informam ao kernel onde os dados vivem na GPU. O prefixo `d_` é apenas uma convenção de nomenclatura que significa "device". Nós copiamos nossos dados para lá antes de chamar o kernel.

Vamos ver o fluxo completo com as etapas de memória que discutimos anteriormente (considerando que `a`, `b` e `c` já foram preparados no host no Passo 1, passando em seguida para alocação no device, cópia do host para o device, lançamento do kernel, cópia do resultado de volta para o host e liberação da memória):

```text
float *d_a, *d_b, *d_c;
cudaMalloc(&d_a, n * sizeof(float));
cudaMalloc(&d_b, n * sizeof(float));
cudaMalloc(&d_c, n * sizeof(float));

cudaMemcpy(d_a, a, n * sizeof(float), cudaMemcpyHostToDevice);
cudaMemcpy(d_b, b, n * sizeof(float), cudaMemcpyHostToDevice);

add<<<blocks, threadsPerBlock>>>(n, d_a, d_b, d_c);

cudaMemcpy(c, d_c, n * sizeof(float), cudaMemcpyDeviceToHost);

cudaFree(d_a);
cudaFree(d_b);
cudaFree(d_c);
```

Aqui temos:

- `cudaMalloc` reserva espaço na memória da GPU. Em palavras simples, diz à GPU: "Deixe essa quantidade de espaço pronta para os meus dados."
- `cudaMemcpy` copia dados entre o host e o device. O último argumento indica a direção: `cudaMemcpyHostToDevice` ou `cudaMemcpyDeviceToHost`.
- A linha de lançamento do kernel é a mesma de antes.
- `cudaFree` libera a memória da GPU assim que terminamos.

Funciona perfeitamente. Todas as um milhão de adições são feitas em paralelo pela GPU.

**Nota:** O código CUDA é salvo em um arquivo com a extensão `.cu` e compilado usando uma ferramenta especial da NVIDIA chamada `nvcc`. Ela entende tanto o código C++ normal para o host quanto o código de kernel para o device.

## Como uma thread encontra seu próprio trabalho

Agora vamos entender a linha mais importante do nosso kernel:

```text
int i = blockIdx.x * blockDim.x + threadIdx.x;
```

Lembre-se: toda thread executa exatamente o mesmo código. Então, como cada thread sabe qual número deve somar? A resposta é: o CUDA fornece a cada thread algumas variáveis embutidas que dizem onde ela está. Essas variáveis são chamadas de índices (indexes), e índice significa apenas o número da posição, começando em 0.

- `threadIdx.x` é o índice da thread dentro do seu bloco. Se um bloco tem 256 threads, ele vai de `0` até `255`.
- `blockIdx.x` é o índice do bloco dentro do grid. Se temos 3907 blocos, ele vai de `0` até `3906`.
- `blockDim.x` é o número de threads em cada bloco. No nosso caso, é `256`.

Portanto, o índice global `i` é calculado da seguinte forma:

`i = (número do bloco) * (threads por bloco) + (número da thread dentro do bloco)`

Vamos ver um exemplo para facilitar o entendimento.

- Thread 0 no Bloco 0: `i = 0 * 256 + 0 = 0`
- Thread 5 no Bloco 0: `i = 0 * 256 + 5 = 5`
- Thread 0 no Bloco 1: `i = 1 * 256 + 0 = 256`
- Thread 10 no Bloco 2: `i = 2 * 256 + 10 = 522`

Cada thread recebe um `i` único, e duas threads nunca recebem o mesmo `i`. É assim que o mesmo código, rodando em milhares de threads, trabalha em dados diferentes.

Vamos voltar à cozinha uma última vez. Cada ajudante tem um número de mesa (`blockIdx`) e um número de assento nessa mesa (`threadIdx`). Cada mesa tem 256 assentos (`blockDim`). Assim, um ajudante na mesa 2, assento 10, sabe que a batata que precisa pegar é a de número 522. O ajudante não precisa perguntar a ninguém. Ele apenas calcula e pega a batata número 522.

**Nota:** Usamos `.x` em todos os lugares porque o CUDA permite que threads e blocos sejam organizados em uma dimensão (como uma linha), duas dimensões (como uma grade no papel) ou três dimensões (como um cubo). Para uma lista simples, uma dimensão basta. Para uma imagem ou uma matriz, duas dimensões são mais naturais, e também usaríamos `.y`. A ideia continua a mesma.

Agora entendemos como uma thread encontra o seu próprio trabalho.

## O que acontece dentro da GPU quando um kernel é executado

Até agora, aprendemos como escrever e lançar um kernel. Agora, vamos ver o que a GPU realmente faz com ele.

Uma GPU é composta por muitos **Streaming Multiprocessors (SMs)**. Em palavras simples, um SM é uma grande unidade de trabalho dentro da GPU que contém muitos núcleos pequenos. Uma GPU moderna pode ter mais de 100 SMs.

Quando lançamos um kernel com 3907 blocos, o CUDA não executa todos eles ao mesmo tempo. Ele distribui os blocos para os SMs. Cada SM pega alguns blocos, finaliza-os e então pega os próximos. Isso continua até que todos os blocos sejam concluídos.

Dentro de um SM, as threads também não rodam uma por uma. O SM agrupa as threads em conjuntos de 32, e esse conjunto é chamado de **warp**. Todas as 32 threads em um warp executam a mesma instrução no exato mesmo instante. É por isso que o CUDA é tão rápido. Uma instrução é buscada uma vez e aplicada a 32 threads juntas.

Vamos conectar isso à nossa cozinha. A cozinha (GPU) é dividida em várias seções (SMs). Cada seção cuida de algumas mesas (blocos) de cada vez. Em cada mesa, os ajudantes (threads) são organizados em fileiras de 32 (warps). O líder da mesa dá uma única instrução, "descascar", e todos os 32 ajudantes da fileira fazem isso juntos.

**Mas aqui está o detalhe.** Como todas as 32 threads em um warp precisam executar a mesma instrução, se o nosso kernel tiver uma condição `if` e algumas threads seguirem por um caminho enquanto outras seguem por outro, o warp terá que executar os dois caminhos um após o outro. Isso é chamado de **warp divergence** (divergência de warp) e deixa a execução mais lenta. É por isso que bons CUDA Kernels tentam manter as threads fazendo a mesma coisa o máximo possível.

**Nota:** Nossa verificação `if (i < n)` causa divergência apenas no último bloco, portanto não é um problema na prática.

Para aprender LLM Inference Engineering e análise de gargalos de inferência de LLMs, que se baseiam diretamente em como a GPU executa nosso trabalho, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Memória no CUDA

Já vimos que o host e o device possuem memórias separadas. Agora vamos olhar para dentro da memória do device, porque é daqui que vem a maior parte do desempenho.

Existem três tipos principais de memória em uma GPU que precisamos conhecer:

- **Global Memory (Memória Global):** É a grande memória da GPU (a VRAM, digamos 24 GB ou 80 GB). Todas as threads podem lê-la e escrever nela. É onde `d_a`, `d_b` e `d_c` vivem. Ela é grande, mas lenta, porque fica distante dos núcleos.
- **Shared Memory (Memória Compartilhada):** É uma memória pequena e muito rápida dentro de cada SM. Apenas as threads do mesmo bloco podem usá-la. É como um quadro branco em cada mesa que todos os ajudantes daquela mesa podem ver e escrever.
- **Registers (Registradores):** São a memória mais rápida de todas, e cada thread recebe os seus próprios. Nossa variável `i` vive em um registrador. É como o bloquinho de notas na mão de cada ajudante.

A memória global é cerca de 100 vezes mais lenta do que a memória compartilhada. Por isso, um truque comum na programação CUDA é: carregar um bloco de dados da memória global para a memória compartilhada uma única vez, deixar todas as threads do bloco trabalharem nele muitas vezes a partir da memória compartilhada e depois gravar o resultado de volta na memória global.

No nosso exemplo simples de adição, cada número é usado apenas uma vez, então a memória compartilhada não ajuda. Mas para a [multiplicação de matrizes](https://outcomeschool.com/blog/matrix-multiplication-in-neural-networks) (multiplicar grandes tabelas de números, que veremos na próxima seção), onde os mesmos números são usados repetidas vezes, esse truque faz uma diferença gigantesca. Temos um artigo detalhado sobre [Flash Attention](https://outcomeschool.com/blog/decoding-flash-attention) que explica como exatamente esse truque torna a atenção em LLMs muito mais rápida.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning direto na sua caixa de entrada.

Isso foi tudo sobre memória no CUDA. Agora, vamos conectar tudo isso com IA.

## Por que CUDA Kernels importam para IA

Um modelo de IA, como um LLM (Large Language Model, o tipo de modelo por trás do ChatGPT), é basicamente uma coleção gigantesca de números chamados pesos (weights). Quando fornecemos uma entrada, o modelo multiplica essa entrada por esses pesos, soma os resultados, aplica algumas funções matemáticas simples e repete isso muitas vezes ao longo de várias camadas. Quase tudo dentro de um modelo de IA é **multiplicação de matrizes**, o que significa multiplicar e somar grandes tabelas de números.

Uma multiplicação de matrizes com milhões de números é o problema perfeito de "descascar batatas". Cada número de saída pode ser calculado de forma independente. Assim, escrevemos um CUDA Kernel para multiplicação de matrizes e o lançamos com milhões de threads.

Quando usamos uma biblioteca como o [PyTorch](https://outcomeschool.com/blog/how-does-pytorch-work) (uma ferramenta popular para construir modelos de IA) e escrevemos `torch.matmul(a, b)`, não estamos escrevendo código CUDA nós mesmos. Mas, por baixo dos panos, o PyTorch chama um CUDA Kernel altamente otimizado escrito pela NVIDIA. Esses kernels vêm de bibliotecas da NVIDIA como o cuBLAS, que é uma coleção de kernels prontos para operações matemáticas. Eles fazem exatamente o que aprendemos hoje, mas com muitos outros truques de velocidade. Temos um artigo detalhado sobre [como o TensorRT-LLM funciona](/blog/como-funciona-tensorrt-llm) que aborda como a NVIDIA funde e ajusta esses kernels para rodar um LLM o mais rápido possível.

Portanto, toda vez que um LLM gera uma palavra, milhares de CUDA Kernels são lançados na GPU, um após o outro. Cada passo dentro do modelo, seja uma grande multiplicação de matrizes ou uma pequena função matemática, é um CUDA Kernel. É por isso que não conseguimos imaginar a IA moderna sem GPUs e CUDA.

Se você quiser se aprofundar no PyTorch e na matemática por trás de um LLM, além de construir um Large Language Model (LLM) do zero, nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School cobre isso de ponta a ponta.

## Onde CUDA Kernels funcionam bem e onde falham

CUDA Kernels funcionam bem quando:

- A mesma operação precisa ser realizada sobre uma grande quantidade de dados, como multiplicação de matrizes, processamento de imagens e simulações científicas.
- Os cálculos para diferentes partes dos dados não dependem uns dos outros.
- A quantidade de trabalho é grande o suficiente para que o tempo economizado seja maior do que o tempo gasto copiando dados entre o host e o device.

CUDA Kernels falham ou não ajudam quando:

- A tarefa é pequena. Copiar 10 números para a GPU e trazer de volta leva mais tempo do que somá-los na CPU. Carregar batatas para a outra sala não vale a pena para apenas 10 batatas.
- O trabalho é sequencial. Se o passo 2 precisa do resultado do passo 1, e o passo 3 precisa do resultado do passo 2, milhares de threads não conseguem ajudar. Apenas uma thread pode trabalhar por vez.
- As threads seguem caminhos diferentes o tempo todo. Ramificações pesadas (branching) causam divergência de warp, e a GPU acaba executando as coisas uma de cada vez.
- Os dados são grandes demais para a memória da GPU. Nesse caso, precisamos ficar movendo dados para dentro e para fora constantemente, e a cópia se torna o gargalo.

Vamos colocar as diferenças entre CPU e GPU em uma tabela para facilitar o entendimento.

| CPU | GPU |
| --- | --- |
| Poucos núcleos poderosos, digamos de 4 a 64 | Milhares de núcleos pequenos |
| Excelente para fazer uma tarefa após a outra | Excelente para fazer a mesma tarefa em muitos dados de uma vez |
| Boa para lógica, decisões e rodar o sistema operacional | Boa para matemática em grandes listas e tabelas de números, gráficos e IA |
| Não precisa de cópia, os dados já estão na RAM | Os dados precisam ser copiados para a GPU e de volta |

Portanto, devemos escolher entre CPU e GPU com base no nosso caso de uso.

## Resumo

Vamos resumir o que aprendemos.

- Uma GPU possui milhares de pequenos núcleos que trabalham ao mesmo tempo. Ela é construída para realizar a mesma operação sobre uma grande quantidade de dados.
- CUDA é a plataforma da NVIDIA que nos permite escrever programas para a GPU.
- Um CUDA Kernel é uma função que roda na GPU e é executada por milhares de threads em paralelo.
- Escrevemos o kernel uma vez, para uma única thread. A GPU o executa milhares de vezes, e cada thread encontra seu próprio pedaço de dados usando `blockIdx`, `blockDim` e `threadIdx`.
- As threads são organizadas em blocos (blocks), e os blocos são organizados em uma grade (grid).
- O host (CPU) e o device (GPU) têm memórias separadas, então nós alocamos, copiamos, lançamos, copiamos de volta e liberamos.
- Dentro da GPU, os blocos rodam em SMs, e as threads rodam em warps de 32.
- A memória global é grande mas lenta, a memória compartilhada é pequena mas rápida, e os registradores são os mais rápidos.
- Quase toda operação em um modelo de IA é um CUDA Kernel rodando por baixo dos panos.

É assim que os CUDA Kernels funcionam.

## Perguntas Frequentes

### Precisamos escrever código CUDA para usar uma GPU com o PyTorch?

Não. Quando escrevemos `torch.matmul(a, b)` no PyTorch, não escrevemos nenhum código CUDA nós mesmos. Por baixo dos panos, o PyTorch chama um CUDA Kernel altamente otimizado escrito pela NVIDIA, vindo de bibliotecas como o cuBLAS, que é uma coleção de kernels prontos para operações matemáticas.

### Por que um CUDA Kernel precisa da verificação `if (i < n)`?

Porque frequentemente lançamos um pouco mais de threads do que a quantidade de itens. O número de blocos é arredondado para cima, de modo que, para um milhão de números e 256 threads por bloco, obtemos 3907 blocos e 1.000.192 threads. A verificação `if (i < n)` garante que as threads extras não façam nada.

### Quantas threads um bloco CUDA pode ter?

Geralmente até 1024 threads. É por isso que usamos vários blocos em um único lançamento de kernel. Não há um limite prático para o número de blocos, permitindo que um único kernel execute milhões de threads no total.

### O que é warp divergence no CUDA?

A divergência de warp (warp divergence) acontece quando threads do mesmo warp seguem caminhos diferentes em uma condição `if`. Todas as 32 threads em um warp precisam executar a mesma instrução, então o warp precisa executar ambos os caminhos um após o outro, o que deixa a execução mais lenta. Bons CUDA Kernels mantêm as threads fazendo a mesma coisa o máximo possível.

### Como o código CUDA é compilado?

O código CUDA é salvo em um arquivo com a extensão `.cu` e compilado usando o `nvcc`, uma ferramenta especial da NVIDIA. Ele entende tanto o código C++ normal para o host (CPU) quanto o código de kernel para o device (GPU).

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-do-cuda-kernels-work).
