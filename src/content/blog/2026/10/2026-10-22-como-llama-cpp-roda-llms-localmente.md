---
title: "llama.cpp: como rodar LLMs de alta performance em hardware comum"
description: "Entenda como o llama.cpp roda LLMs em hardware comum usando quantização, memory mapping e divisão de camadas entre CPU e GPU com alta performance."
slug: como-llama-cpp-roda-llms-localmente
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/how-does-llama-cpp-run-llms-on-everyday-hardware.webp
imageCaption: "Fluxo de execução do llama.cpp combinando quantização, formato GGUF, memory mapping, SIMD na CPU e camadas na GPU para rodar LLMs localmente."
comments: true
---

llama.cpp é um programa escrito em C++ que executa grandes modelos de linguagem em hardware comum, como um notebook tradicional. Ele reduz o tamanho do modelo com quantização, carrega os dados rapidamente e divide o trabalho entre a CPU e a GPU.

Neste artigo, vamos aprender como o llama.cpp consegue rodar grandes modelos de linguagem em hardware do dia a dia. Também vamos ver o que é o llama.cpp, por que ele foi criado, como ele encolhe modelos gigantescos com quantização, como os carrega rapidamente e como compartilha o processamento entre a CPU e a GPU.

Vamos abordar os seguintes tópicos:

- O que é o llama.cpp?
- Por que precisávamos do llama.cpp
- Uma rápida revisão sobre o que é um LLM
- O verdadeiro problema: modelos são grandes demais para caber
- A primeira grande ideia: quantização
- Entendendo nomes como Q4_K_M
- O arquivo GGUF: tudo empacotado em uma só caixa
- Memory mapping: carregando o modelo de forma inteligente
- Extraindo o máximo de velocidade da CPU
- Compartilhando o trabalho com a GPU
- A jornada completa de executar um prompt
- Onde o llama.cpp é utilizado

## O que é o llama.cpp?

Vamos começar pelo próprio nome.

**llama.cpp = llama + .cpp.**

A palavra **llama** vem de LLaMA, a família de grandes modelos de linguagem lançada originalmente pela Meta. A parte **.cpp** é a extensão de arquivo usada para programas escritos na linguagem de programação C++.

Portanto, o **llama.cpp** é um programa, escrito principalmente em C e C++, que executa grandes modelos de linguagem no nosso próprio computador.

Em palavras simples, o llama.cpp é um motor pequeno e rápido que nos permite rodar um grande modelo de linguagem em um notebook comum, sem precisar de um servidor gigante em um data center.

Ele foi criado por **Georgi Gerganov** em março de 2023. Seu objetivo inicial era simples: rodar o modelo LLaMA da Meta em um Apple Mac usando apenas o processador comum, sem nenhum hardware especial.

Hoje, o llama.cpp é um dos projetos open-source mais populares do mundo, com mais de 120.000 estrelas no GitHub. Ele alimenta silenciosamente muitas ferramentas famosas de IA local, como o [Ollama](/blog/como-funciona-ollama) e o LM Studio.

## Por que precisávamos do llama.cpp

Vamos entender o problema primeiro. Assim, a solução fará total sentido.

Quando os grandes modelos de linguagem ficaram populares, havia um obstáculo: rodá-los exigia computadores caríssimos, com placas de vídeo muito poderosas e uma quantidade enorme de memória.

Por isso, a maioria das pessoas só conseguia usar esses modelos pela internet, enviando suas palavras para o servidor distante de uma empresa.

Isso criava três problemas:

- **Custo.** Alugar servidores potentes é caro.
- **Privacidade.** Nossos dados e textos privados precisavam sair do nosso próprio dispositivo.
- **Dependência.** Sem conexão com a internet, nada funcionava.

É aí que o llama.cpp entra em cena.

A ideia era ousada: e se pudéssemos rodar esses modelos diretamente no nosso próprio notebook, no nosso smartphone ou em um minicomputador barato, usando o hardware que já temos?

Esse hardware é o que chamamos de **hardware comum** (everyday hardware), ou seja, dispositivos normais como notebooks, desktops e celulares, e não máquinas especiais de data center.

Temos um artigo detalhado sobre [Deploy de Modelos em Nuvem vs. On-device](/blog/deploy-nuvem-vs-on-device-ia) que explica passo a passo essa escolha entre um servidor distante e o nosso próprio dispositivo.

## Uma rápida revisão sobre o que é um LLM

Antes de irmos mais fundo, precisamos entender o que um grande modelo de linguagem realmente é. Não se preocupe, vamos manter tudo bem simples.

Um **LLM**, sigla para **Large Language Model** (Grande Modelo de Linguagem), é um modelo que leu uma quantidade gigantesca de texto e aprendeu os padrões da linguagem.

Seu principal trabalho é prever a próxima palavra. Nós fornecemos algumas palavras e ele prevê qual palavra deve vir em seguida. Depois, ele adiciona essa palavra e prevê a próxima, repetidamente.

Dentro do modelo existem bilhões de números chamados **pesos (weights)**. Um **peso** é simplesmente um número que o modelo aprendeu durante o treinamento. Esses pesos constituem todo o conhecimento do modelo.

Para produzir cada nova palavra, o modelo executa uma quantidade massiva de multiplicações e somas usando esses pesos. Esse é o trabalho pesado que o llama.cpp precisa realizar.

## O verdadeiro problema: modelos são grandes demais para caber

Agora chegamos ao cerne da dificuldade.

O tamanho de um modelo é medido em **parâmetros**, que é apenas outro nome para esses pesos aprendidos. Por exemplo, um modelo com **7 bilhões** de parâmetros costuma ser escrito como 7B.

Aqui está o problema: normalmente, cada peso é armazenado como um número que ocupa 2 ou 4 bytes de memória.

Vamos fazer uma conta simples. Um modelo de 7 bilhões de parâmetros, com cada peso ocupando 2 bytes, precisa de cerca de 14 gigabytes de memória apenas para guardar os pesos. Muitos notebooks comuns têm apenas 8 GB ou 16 GB de memória total.

Assim, o modelo sozinho já não cabe com folga, e ainda precisamos de espaço para todo o resto do sistema. Essa era a barreira que impedia pessoas comuns de rodarem esses modelos.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

Precisávamos de uma maneira de tornar o modelo muito menor sem torná-lo muito pior. E é aí que surge a primeira grande ideia.

## A primeira grande ideia: quantização

O truque mais importante do llama.cpp se chama **[quantização](/blog/quantizacao-de-modelos-llms)**.

**Quantização** significa armazenar cada peso usando menos bits, fazendo com que o modelo inteiro ocupe muito menos memória.

Um **bit** é a menor unidade de informação de um computador — um único 0 ou 1. Quanto mais bits usamos para representar um número, mais preciso ele é, mas também mais pesado.

Suponha que um peso seja armazenado normalmente usando 16 bits. A quantização permite armazená-lo usando apenas 4 bits. Isso é quatro vezes menor.

E aqui está a parte inteligente: não simplesmente cortamos os números de qualquer jeito. O llama.cpp trabalha com os pesos em pequenos **blocos**, onde cada bloco reúne um grupo de pesos.

Para cada bloco, ele encontra o maior peso e o usa para criar um **fator de escala (scale factor)** compartilhado. Um **fator de escala** é um único número que registra quão grandes são os valores naquele bloco. Depois, cada peso do bloco é comprimido para um pequeno valor de 4 bits, e o fator de escala nos permite trazê-lo de volta para perto do seu valor original quando necessário.

Vamos visualizar essa ideia abaixo:

```text
   Bloco original (cada peso grande, 16 bits):
   [ 0.92,  -0.31,  0.78,  -0.55,  0.12,  ... 32 valores ... ]
            |
            |  encontra o maior (0.92), cria um fator de escala compartilhado
            |  escala = 0.92 / 7 = 0.13
            v
   Bloco quantizado (cada peso agora minúsculo, 4 bits, de -8 a 7):
   escala = 0.13
   [   7 ,   -2  ,   6 ,   -4  ,   1 ,  ... 32 valores ... ]
            |
            |  para usar um peso:  valor pequeno  x  escala
            |  7 x 0.13 = 0.91,  6 x 0.13 = 0.78,  -4 x 0.13 = -0.52
            v
   Valor restaurado (próximo do original, bom o suficiente)
```

Aqui, vemos que um bloco de pesos é comprimido em valores minúsculos de 4 bits somados a um único fator de escala compartilhado. Com 4 bits, temos apenas 16 valores diferentes possíveis, por isso usamos a faixa de -8 a 7. Para usar um peso, multiplicamos seu valor pequeno pela escala e voltamos para perto do original.

Note também que não recuperamos o número exato. O peso 0,92 volta como 0,91, e -0,55 volta como -0,52. Essa pequena diferença é a precisão de que abrimos mão, e é exatamente o custo da quantização. O modelo fica muito menor, e as respostas continuam quase tão boas quanto antes.

Um modelo 7B que precisava de cerca de 14 GB passa a caber em aproximadamente 4 GB após a quantização de 4 bits. Isso representa uma redução de cerca de 70 por cento. Agora ele cabe em um notebook comum.

Para aprender Quantização, Compressão de Modelos e Destilação de Conhecimento, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Entendendo nomes como Q4_K_M

Quando baixamos um modelo para o llama.cpp, frequentemente vemos nomes como **Q4_K_M**. Isso parece confuso, mas fica simples assim que dividimos em partes.

**Q4_K_M = Q4 + K + M.**

- **Q4** significa que cada peso é armazenado usando cerca de 4 bits. Um número menor aqui significa um arquivo menor. Também podemos ver Q8, que usa cerca de 8 bits e é mais preciso, porém maior.
- **K** significa que utiliza o método **K-quant**, introduzido com o llama.cpp. Acabamos de ver que cada pequeno bloco guarda seu próprio fator de escala. Mas o fator de escala também é um número, então também ocupa espaço. Por isso, o K-quant agrupa vários blocos pequenos em um **superbloco (super-block)** maior de 256 pesos. O superbloco mantém um fator de escala principal para o grupo inteiro, e cada bloco pequeno lá dentro guarda apenas um pequeno ajuste sobre ele. É como uma empresa definir um salário-base, onde cada pessoa só precisa de um pequeno acréscimo ou desconto sobre essa base. Dessa forma, os números auxiliares custam muito pouco espaço e a precisão continua boa.
- **M** significa **médio (medium)**. Essa letra não altera o 4 de Q4. Ela apenas indica quanto do modelo recebe bits extras além dessa base de 4 bits. Dentro do modelo, os pesos ficam em grandes tabelas de números chamadas **tensores**. Alguns tensores são mais sensíveis à quantização, o que significa que comprimi-los demais prejudica a qualidade mais do que nos outros. Por isso, no Q4_K_M, esses tensores sensíveis são armazenados em 6 bits, enquanto o restante do modelo permanece em 4 bits. Isso nos dá melhor qualidade com apenas um pequeno aumento no tamanho do arquivo. A outra opção aqui é **S** de pequeno (small), que mantém tudo em 4 bits, gerando um arquivo um pouco menor, mas geralmente um pouco menos preciso.

Portanto, Q4_K_M significa um modelo de 4 bits, com superblocos e uma mistura média. É a escolha mais popular porque permanece pequeno enquanto mantém a qualidade muito próxima da original.

Para a maioria das tarefas do dia a dia, a queda de qualidade é tão pequena que mal percebemos.

## O arquivo GGUF: tudo empacotado em uma só caixa

Agora precisamos de uma maneira de guardar esse modelo quantizado em um pacote limpo e organizado. Esse pacote é o arquivo **[GGUF](/blog/formato-gguf-como-funciona)**.

**GGUF** é o formato de arquivo usado para armazenar modelos que rodam no **GGML**. O nome **GGML** vem da pequena biblioteca matemática, escrita pelo mesmo autor, que o llama.cpp usa para fazer seus cálculos numéricos. O GGUF substituiu alguns formatos anteriores que eram mais difíceis de estender.

Um arquivo **GGUF** é um único arquivo que reúne tudo o que é necessário para rodar o modelo. Não precisamos de arquivos extras espalhados por pastas.

Um arquivo GGUF empacota o seguinte:

- Os **pesos quantizados**, que são o conhecimento do modelo em formato compacto.
- Os **detalhes da arquitetura**, que descrevem como o modelo é construído.
- O **[tokenizer](/blog/tokenizacao-em-llms)**, que é a parte responsável por quebrar o texto em pequenos pedaços que o modelo entende.
- As **configurações de quantização**, para que o programa saiba como ler esses pesos compactados.

Vamos visualizar essa caixa abaixo:

```text
   +======================================================+
   |                    Arquivo GGUF                      |
   |                 (um único arquivo)                   |
   |                                                      |
   |   +----------------------------------------------+   |
   |   |  Pesos quantizados        (o conhecimento)   |   |
   |   +----------------------------------------------+   |
   |   |  Arquitetura              (como é montado)   |   |
   |   +----------------------------------------------+   |
   |   |  Tokenizer                (texto -> tokens)  |   |
   |   +----------------------------------------------+   |
   |   |  Config. de quantização   (como ler os dados)|   |
   |   +----------------------------------------------+   |
   |                                                      |
   +======================================================+
```

Aqui, vemos que um único arquivo GGUF guarda tudo em uma só caixa. Os pesos quantizados, os detalhes da arquitetura, o tokenizer e as configurações de quantização vivem juntos, de modo que o llama.cpp não precisa caçar arquivos espalhados.

Como tudo fica em um único arquivo bem organizado, o llama.cpp consegue abri-lo e começar a trabalhar quase instantaneamente. Esse empacotamento limpo é um dos motivos pelos quais o GGUF se tornou o formato padrão para rodar modelos localmente.

Agora, voltemos ao nosso assunto.

## Memory mapping: carregando o modelo de forma inteligente

Mesmo com um arquivo menor, carregar alguns gigabytes do disco para a memória ainda poderia ser demorado. Por isso, o llama.cpp usa um truque inteligente chamado **memory mapping**, frequentemente abreviado como **mmap**.

Normalmente, para usar um arquivo, um programa copia o arquivo inteiro do disco lento para a memória rápida primeiro. Para um modelo grande, essa cópia leva tempo e consome bastante memória.

O **memory mapping** funciona de maneira diferente. Em vez de copiar tudo na largada, o programa pede ao sistema operacional para tratar o arquivo no disco como se ele já estivesse na memória. O sistema então carrega apenas as partes que são realmente necessárias, e somente no momento em que são necessárias.

Veja a diferença abaixo:

```text
   Carregamento normal (início lento):
   Disco [ modelo inteiro ] ===> copia tudo ===> Memória [ modelo inteiro ]
                            (espera a cópia completa antes de começar)

   Memory mapping (início instantâneo):
   Disco [ modelo inteiro ] ---- mapeado ----> parece estar na Memória
                            |
                            v
   Apenas os pedaços necessários são carregados, exatamente quando são usados
   (começa a trabalhar imediatamente)
```

Aqui, podemos ver que o carregamento normal copia o modelo inteiro do disco para a memória antes de qualquer coisa começar, enquanto o memory mapping permite que o llama.cpp inicie na hora e busque apenas as peças de que realmente precisa, quando precisa.

Suponha que comecemos a usar o modelo. O llama.cpp não espera o arquivo inteiro carregar: ele começa a trabalhar imediatamente, e as partes necessárias vão sendo puxadas sob demanda.

Isso nos traz dois grandes ganhos. O modelo fica pronto para uso quase instantaneamente. Além disso, se o mesmo modelo for aberto por mais de um programa, eles podem compartilhar os mesmos dados na memória em vez de cada um manter sua própria cópia.

## Extraindo o máximo de velocidade da CPU

Agora o modelo cabe na memória e carrega rápido. Porém, ele ainda precisa fazer bilhões de multiplicações para cada palavra gerada. Precisamos tornar isso rápido em um processador comum.

Para extrair o máximo da CPU, o llama.cpp utiliza um recurso chamado **SIMD**.

**SIMD** significa **Single Instruction, Multiple Data** (Uma Instrução, Múltiplos Dados). Em palavras simples, significa executar a mesma operação em vários números ao mesmo tempo, em vez de fazer um por um.

Suponha que precisemos multiplicar oito pares de números. Um programa comum faria um após o outro, em oito passos. Com SIMD, a CPU faz todos os oito em um único passo.

CPUs modernas oferecem SIMD por meio de conjuntos de instruções com nomes como **AVX**, **AVX2** e **AVX512** em chips Intel e AMD, e **NEON** em chips Apple e ARM. O llama.cpp é escrito em C e C++ rápidos e é cuidadosamente otimizado para usar qualquer um desses conjuntos que a nossa CPU suportar.

Essa otimização minuciosa é um dos grandes motivos pelos quais o llama.cpp consegue rodar modelos em CPUs comuns a uma velocidade utilizável, mesmo sem nenhuma placa de vídeo.

No outro extremo do espectro, existem chips projetados do zero exclusivamente para essa tarefa, e temos um artigo detalhado sobre [como funciona uma LPU](/blog/como-funciona-lpu-inferencia) que explica essa abordagem de ponta a ponta.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Compartilhando o trabalho com a GPU

Muitos computadores comuns também possuem uma **[GPU](/blog/como-gpu-funciona-deep-learning)**, sigla para **Graphics Processing Unit** (Unidade de Processamento Gráfico). Uma GPU é como uma grande equipe de pequenos trabalhadores que realizam muitos cálculos ao mesmo tempo, o que é perfeito para a matemática de que um LLM precisa.

O desafio é que uma GPU pequena pode não ter memória suficiente para comportar o modelo inteiro. Por isso, o llama.cpp faz algo muito flexível: ele divide o modelo em **camadas (layers)** e nos permite escolher quantas camadas colocar na GPU.

Uma **camada** é um estágio do processamento do modelo. Um modelo é uma pilha de várias camadas, uma após a outra.

Controlamos isso por meio de uma configuração chamada **gpu-layers**. Quanto mais camadas movemos para a GPU, mais rápido o modelo roda, desde que haja espaço na GPU. O que não couber permanece na CPU.

Vamos visualizar essa divisão abaixo:

```text
                Um grande modelo de linguagem
                 dividido em várias camadas
   +----------------------------------------------------+
   |  Camada 1   Camada 2   Camada 3  ...  Camada N     |
   +----------------------------------------------------+
        | (estas cabem na GPU)         | (o restante)
        v                              v
   +----------------+           +----------------+
   |      GPU       |           |      CPU       |
   |  rápida, muitos|           |  flexível,     |
   |  trabalhadores |           |  sempre ali    |
   +----------------+           +----------------+
        \                              /
         \                            /
          v                          v
          As camadas trabalham juntas, em ordem,
               para produzir a próxima palavra
```

Aqui, podemos ver que o modelo é fatiado em camadas, e escolhemos quantas vão para a GPU e quantas ficam na CPU. A GPU processa sua parte rapidamente, a CPU cuida do restante e, juntas, elas produzem cada palavra. É por isso que o llama.cpp roda em tantos tipos de máquinas: ele funciona com Metal da Apple, CUDA da NVIDIA, Vulkan multiplataforma, ROCm da AMD e outros, recorrendo à CPU quando não há GPU alguma.

Se você quiser se aprofundar em Engenharia de Inferência de LLMs e Deploy em Nuvem vs. On-device, abordamos esses temas em profundidade no nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## A jornada completa de executar um prompt

Vamos agora acompanhar toda a jornada, desde a nossa pergunta até a resposta do modelo, passo a passo.

**Passo 1:** Iniciamos o llama.cpp e apontamos para um arquivo GGUF. O programa lê o arquivo usando memory mapping, ficando pronto quase instantaneamente.

**Passo 2:** Digitamos um prompt, que é a nossa pergunta ou instrução em texto simples.

**Passo 3:** O **tokenizer** quebra o nosso texto em pequenos pedaços chamados **tokens**. Um **token** é um trecho de texto, geralmente uma palavra ou parte de uma palavra, convertido em um número com o qual o modelo consegue trabalhar.

**Passo 4:** Esses tokens percorrem as camadas do modelo. Cada camada executa sua matemática de multiplicação e soma usando os pesos quantizados, divididos entre CPU e GPU conforme escolhemos.

**Passo 5:** O modelo gera uma pontuação para cada próximo token possível. Uma etapa chamada **[sampling](/blog/temperatura-em-llms-como-funciona)** escolhe então um token a partir dessas pontuações, com base em configurações que controlamos, como [Top-k e Top-p](/blog/top-k-e-top-p-sampling-llms).

**Passo 6:** O token escolhido é convertido de volta em texto e exibido imediatamente para nós. Essa exibição instantânea é chamada de **[streaming](/blog/token-streaming-em-llms)**, motivo pelo qual vemos a resposta surgir palavra por palavra.

**Passo 7:** Para manter tudo rápido, o llama.cpp salva seu progresso em um **[KV cache](/blog/kv-cache-em-llms)**. O **KV cache** é uma memória do trabalho já realizado para os tokens anteriores, evitando que o modelo refaça tudo a cada nova palavra.

**Passo 8:** O novo token é realimentado no modelo e o ciclo se repete, produzindo um token por vez, até que a resposta esteja completa.

Veja o fluxo completo abaixo:

```text
   Arquivo GGUF no disco
          |  memory mapping (carrega instantaneamente)
          v
   Nosso prompt (texto simples)
          |  tokenizer divide em tokens
          v
   Tokens percorrem as camadas
   (cálculos divididos entre CPU + GPU, usando pesos quantizados)
          |
          v
   Pontuações para cada próximo token possível
          |  sampling escolhe um
          v
   Token convertido em texto  --->  exibido via streaming
          |
          |  salvo no KV cache, realimentado no modelo
          +------------- repete, um token por vez ---------+
          |
          v
   Resposta completa
```

Aqui, vemos que os dados circulam em um laço contínuo. Nosso texto vira tokens, os tokens atravessam as camadas, um novo token é gerado, exibido para nós, e o ciclo se repete até a resposta inteira ficar pronta. É assim que uma única pergunta percorre o llama.cpp na nossa própria máquina.

Para dominar Tokenização, KV Cache e Arquitetura Transformer, além de construir um Grande Modelo de Linguagem (LLM) do zero, explore nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Onde o llama.cpp é utilizado

Agora que entendemos como o llama.cpp funciona, vamos ver onde ele é usado na prática.

O llama.cpp se tornou o motor silencioso por trás de muitas ferramentas populares de IA local. Ferramentas como **Ollama** e **LM Studio**, que permitem rodar chatbots no próprio computador, são construídas sobre ele.

Ele suporta uma ampla variedade de modelos modernos, como Llama, Mistral, Qwen e Gemma. Roda em computadores Windows, Mac e Linux, e até mesmo em smartphones e pequenos computadores de placa única (single-board computers).

Há também uma troca clara que precisamos compreender: um modelo fortemente quantizado é menor e mais rápido, mas suas respostas podem ser ligeiramente menos precisas do que as do modelo completo. Escolhemos um ponto de equilíbrio, como Q4_K_M, de acordo com o nosso caso de uso.

É assim que o llama.cpp consegue rodar grandes modelos de linguagem em hardware comum: ele encolhe um modelo gigantesco com quantização, empacota tudo em um único arquivo GGUF, carrega instantaneamente com memory mapping, executa os cálculos com rapidez usando o poder SIMD da CPU, divide o trabalho com a GPU camada por camada e gera a resposta um token por vez — tudo no dispositivo que já temos.

## Perguntas Frequentes

### Precisamos de uma GPU para rodar o llama.cpp?

Não. O llama.cpp consegue rodar modelos em CPUs comuns a uma velocidade utilizável, mesmo sem nenhuma placa de vídeo. Ele usa instruções SIMD como AVX e NEON para realizar muitos cálculos ao mesmo tempo. Se houver uma GPU disponível, podemos mover algumas camadas para ela para ganhar velocidade extra, e o programa recorre automaticamente à CPU quando não há GPU.

### Qual é a relação entre llama.cpp e Ollama?

O Ollama é construído em cima do llama.cpp. O llama.cpp é o motor silencioso dentro de muitas ferramentas populares de IA local, incluindo Ollama e LM Studio. Essas ferramentas permitem que as pessoas rodem chatbots nos próprios computadores, enquanto o llama.cpp faz o trabalho pesado de executar o modelo.

### A quantização deixa os modelos no llama.cpp menos precisos?

Ligeiramente. Um modelo fortemente quantizado é menor e mais rápido, mas suas respostas podem ser um pouco menos precisas do que as do modelo completo, pois os pesos restaurados ficam próximos dos originais, mas não são idênticos. Para a maioria das tarefas cotidianas, a perda de qualidade em uma opção como Q4_K_M é tão pequena que mal percebemos.

### Quantas camadas devemos colocar na GPU?

Devemos mover para a GPU o máximo de camadas que a memória dela comportar. Quanto mais camadas colocarmos na GPU por meio da configuração `gpu-layers`, mais rápido o modelo roda. Tudo o que não couber permanece na CPU, e ambas trabalham juntas para produzir cada palavra.

### O llama.cpp roda apenas modelos LLaMA da Meta?

Não. O llama.cpp começou com o objetivo de rodar o modelo LLaMA da Meta em um Mac, mas hoje suporta uma ampla variedade de modelos modernos, como Llama, Mistral, Qwen e Gemma. Ele roda em computadores Windows, Mac e Linux, e até em smartphones e pequenos computadores de placa única.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-llama-cpp-run-llms-on-everyday-hardware).
