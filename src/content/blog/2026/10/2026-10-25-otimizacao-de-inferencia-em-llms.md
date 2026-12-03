---
title: "Otimização de Inferência em LLMs: técnicas para reduzir latência e custo"
description: "A otimização de inferência em LLMs reúne técnicas como KV Cache, Flash Attention e Continuous Batching para tornar modelos rápidos e escaláveis em produção."
slug: otimizacao-de-inferencia-em-llms
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/llm-inference-optimization.webp
imageCaption: "Visão geral das principais técnicas e motores de otimização de inferência em LLMs para reduzir latência e custo em produção"
comments: true
---

A otimização de inferência em LLMs é o conjunto de técnicas que fazem um Large Language Model gerar suas respostas mais rapidamente e atender mais usuários a um custo menor.

Técnicas como KV Cache, Paged Attention, Flash Attention, Speculative Decoding e Continuous Batching são o que tornam os LLMs rápidos e escaláveis em produção. Vamos aprender todas essas técnicas uma por uma.

## KV Cache em LLMs

Neste artigo, vamos aprender sobre **KV Cache** — onde **K** significa **Key** (Chave) e **V** significa **Value** (Valor) — e por que ele é usado em Large Language Models (LLMs) para acelerar a geração de texto.

Começaremos vendo como os LLMs geram texto um token por vez, entenderemos o papel de Key, Value e Query dentro do modelo, veremos o problema da computação repetida por meio de um exemplo e depois percorreremos como o KV Cache resolve esse problema armazenando e reutilizando resultados anteriores.

**Leia aqui:** [KV Cache em LLMs](/blog/kv-cache-em-llms)

---

## KV Cache Compression

Neste artigo, vamos aprender sobre **KV Cache Compression**, o conjunto de técnicas que reduzem a memória que um modelo de IA utiliza para lembrar a conversa enquanto escreve sua resposta.

Vamos abordar os seguintes tópicos:

- O que é um LLM e como ele escreve texto
- O que é Attention
- O que é o KV Cache
- Por que o KV Cache fica enorme
- O que é KV Cache Compression
- Abordagem 1: Quantização
- Abordagem 2: Token Eviction (descarte de tokens)
- Abordagem 3: Compartilhamento de Keys e Values entre Heads
- Abordagem 4: Compressão de Baixo Posto (Low-Rank Compression)
- Comparação das abordagens
- Quando usar cada uma

**Leia aqui:** [KV Cache Compression](https://outcomeschool.com/blog/kv-cache-compression)

---

## Paged Attention em LLMs

Neste artigo, vamos aprender sobre **Paged Attention**, uma técnica que resolve o problema de desperdício de memória do KV Cache, permitindo que os LLMs atendam muito mais usuários ao mesmo tempo.

Começaremos com uma rápida revisão do KV Cache, entenderemos o problema de memória que ele cria, veremos como a alocação tradicional de memória desperdiça espaço por meio de um exemplo e, em seguida, veremos como o Paged Attention resolve esse problema pegando emprestada uma ideia de como os computadores gerenciam memória.

**Leia aqui:** [Paged Attention em LLMs](/blog/paged-attention-em-llms)

---

## Decodificando o Flash Attention em LLMs

Neste artigo, vamos aprender sobre **Flash Attention** decodificando-o parte por parte — entendendo por que a atenção padrão é lenta, o que torna o Flash Attention rápido, como ele usa a memória da GPU de forma inteligente e por que ele é utilizado em praticamente todo Large Language Model (LLM) moderno.

Vamos abordar os seguintes tópicos:

- Uma rápida revisão da atenção padrão
- Por que a atenção padrão é lenta
- Como a memória da GPU realmente funciona (HBM vs SRAM)
- A ideia central por trás do Flash Attention
- Tiling: dividindo o trabalho em pequenos blocos
- Softmax online: calculando o softmax sem a matriz completa
- Recomputação no backward pass
- Flash Attention 2
- Flash Attention 3
- Vantagens e impacto do Flash Attention

**Leia aqui:** [Decodificando o Flash Attention em LLMs](https://outcomeschool.com/blog/decoding-flash-attention)

---

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para estes papéis:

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

## Grouped Query Attention

Neste artigo, vamos aprender sobre **Grouped-Query Attention (GQA)** e como ela difere da **Multi-Head Attention (MHA)**.

Hoje, vamos abordar os seguintes tópicos:

- Revisão rápida: Multi-Head Attention (MHA)
- O problema com a Multi-Head Attention
- O que é Multi-Query Attention (MQA)?
- O que é Grouped-Query Attention (GQA)?
- Como funciona a Grouped-Query Attention
- GQA é uma generalização de MHA e MQA
- GQA vs MHA vs MQA
- Casos de uso no mundo real
- Uma nota sobre terminologia
- Uptraining: convertendo MHA em GQA
- Resumo rápido

**Leia aqui:** [Grouped Query Attention](https://outcomeschool.com/blog/grouped-query-attention)

---

## Speculative Decoding

Neste artigo, vamos aprender sobre **Speculative Decoding** — o que é, por que a geração de LLMs é lenta sem ele, como um modelo rascunho pequeno (*draft model*) e um modelo alvo grande (*target model*) trabalham juntos para produzir tokens mais rapidamente, a matemática de amostragem por rejeição (*rejection sampling*) que garante zero perda de qualidade, números reais mostrando o ganho de velocidade de 2× a 3×, onde ele é usado em produção e os trade-offs aos quais devemos ficar atentos.

Vamos abordar os seguintes tópicos:

- Qual problema o Speculative Decoding resolve?
- A visão geral
- Por que a geração em LLMs é lenta?
- A ideia central por trás do Speculative Decoding
- Passo a passo detalhado
- A etapa de verificação
- Números reais e ganho de velocidade
- Onde é usado
- Trade-offs
- Resumo rápido

**Leia aqui:** [Speculative Decoding](/blog/speculative-decoding-em-llms)

---

## Decodificando o Medusa

Neste artigo, vamos aprender sobre **Medusa**, uma forma simples de fazer um modelo de linguagem gerar texto de 2 a 3 vezes mais rápido, dando a ele várias cabeças extras que adivinham múltiplos tokens futuros de uma só vez.

Vamos abordar os seguintes tópicos:

- O que é Medusa
- Por que a geração de texto é lenta
- Uma rápida revisão de Speculative Decoding
- O problema de precisar de um modelo rascunho (*draft model*)
- A grande ideia: várias cabeças em um único modelo
- Como a atenção em árvore (*tree attention*) verifica vários palpites de uma vez
- A matemática por trás do ganho de velocidade com números pequenos
- Os resultados
- Como o Medusa continua vivo hoje
- Resumo rápido

**Leia aqui:** [Decodificando o Medusa](https://outcomeschool.com/blog/decoding-medusa)

---

## Decodificando o EAGLE

Neste artigo, vamos aprender sobre **EAGLE**, uma abordagem de ponta para acelerar a geração de modelos de linguagem fazendo o rascunho (*drafting*) no nível de features em vez do nível de tokens.

Vamos abordar os seguintes tópicos:

- O que é EAGLE
- Uma rápida revisão de Speculative Decoding
- O problema do drafting no nível de tokens
- A grande ideia: fazer o draft no nível de features
- Resolvendo a incerteza ao realimentar o token
- A matemática por trás do ganho de velocidade com números pequenos
- EAGLE-2 e árvores de rascunho dinâmicas (*dynamic draft trees*)
- Como o EAGLE continua vivo hoje
- Resumo rápido

**Leia aqui:** [Decodificando o EAGLE](https://outcomeschool.com/blog/decoding-eagle)

---

## N-gram Speculation em LLMs

Neste artigo, vamos aprender sobre **N-gram Speculation em LLMs**, um truque simples que faz um modelo de linguagem escrever sua resposta mais rápido adivinhando as próximas palavras a partir do texto que já viu.

Vamos abordar os seguintes tópicos:

- Como um LLM gera texto
- Por que gerar texto é lento
- O que é Speculative Decoding
- O custo de um modelo rascunho (*draft model*)
- O que é um N-gram
- O que é N-gram Speculation
- N-gram Speculation passo a passo
- Por que a saída permanece exatamente a mesma
- Onde funciona bem e onde falha
- N-gram Speculation vs Speculative Decoding com Draft Model

**Leia aqui:** [N-gram Speculation em LLMs](https://outcomeschool.com/blog/n-gram-speculation-in-llms)

---

## Continuous Batching em LLMs

Neste artigo, vamos aprender sobre **Continuous Batching**, uma técnica que permite que servidores de LLM atendam muito mais usuários ao mesmo tempo mantendo a GPU ocupada em cada único passo da geração.

Vamos abordar os seguintes tópicos:

- Revisão rápida: como um LLM gera tokens
- Por que o batching importa para LLMs
- O jeito antigo: Static Batching
- O problema do Static Batching
- O que é Continuous Batching?
- A analogia da carona compartilhada
- Como o Continuous Batching funciona passo a passo
- Um exemplo numérico
- Números reais e ganho de velocidade
- Benefícios do Continuous Batching
- Algumas observações importantes
- Resumo rápido

**Leia aqui:** [Continuous Batching em LLMs](/blog/continuous-batching-em-llms)

---

## Prompt Caching

Neste artigo, vamos aprender como funciona o Prompt Caching. Também veremos por que precisamos dele, como ele realmente funciona dentro de um Large Language Model e onde é usado em sistemas reais como assistentes de IA e agentes.

Vamos abordar os seguintes tópicos:

- O que é um prompt
- Uma rápida revisão de como um LLM lê um prompt
- O que é Prompt Caching
- Por que precisamos de Prompt Caching
- A ideia central por trás do Prompt Caching
- A regra do prefixo exato
- Escrita de cache vs leitura de cache e TTL
- O que devemos colocar no cache
- Os benefícios do Prompt Caching
- Prompt Caching no mundo real

**Leia aqui:** [Como funciona o Prompt Caching?](/blog/prompt-caching-como-funciona)

---

## Prefill vs Decode: Otimização de Inferência em LLMs

Neste artigo, vamos aprender sobre Prefill vs Decode, as duas fases da inferência em LLMs, e como compreendê-las nos ajuda a otimizar a velocidade de um LLM. Também veremos como as fases de prefill e decode funcionam, como o KV Cache conecta as duas, como elas diferem e quando otimizar cada uma conforme o caso de uso, além de como aceleramos cada fase para tornar um LLM mais rápido.

Vamos abordar os seguintes tópicos:

- As duas fases: Prefill e Decode
- Prefill explicado em palavras simples
- Decode explicado em palavras simples
- Um diagrama das duas fases e do fluxo do KV Cache
- O KV Cache como a ponte entre as duas fases
- Passo a passo de alguns passos de decode
- Tabela comparativa: Prefill vs Decode
- Por que essa divisão importa: compute-bound vs memory-bound
- As métricas principais: TTFT, TPOT, throughput e latência ponta a ponta
- Técnicas de otimização mapeadas para cada fase

**Leia aqui:** [Prefill vs Decode: Otimização de Inferência em LLMs](/blog/prefill-vs-decode-inferencia-llms)

---

## Desagregação Prefill-Decode (Prefill-Decode Disaggregation)

Neste artigo, vamos aprender sobre **Prefill-Decode Disaggregation**, uma forma de executar um Large Language Model onde a leitura do prompt e a escrita da resposta acontecem em máquinas separadas.

Vamos abordar os seguintes tópicos:

- Como um LLM responde a uma requisição
- O que é o KV Cache?
- Prefill é intensivo em computação, Decode é intensivo em memória
- O problema quando ambos rodam na mesma GPU
- TTFT vs TPOT
- As abordagens ingênuas e seus problemas
- O que é Prefill-Decode Disaggregation?
- Como funciona a Prefill-Decode Disaggregation
- Passo a passo de uma requisição
- Vantagens da Prefill-Decode Disaggregation
- Desvantagens da Prefill-Decode Disaggregation
- Onde funciona bem e onde é exagero
- Serving co-locado vs desagregado

**Leia aqui:** [Desagregação Prefill-Decode em LLMs](/blog/desagregacao-prefill-decode-llms)

---

## Como funciona o vLLM?

Neste artigo, vamos aprender como funciona o vLLM. Também veremos por que precisamos dele, como ele gerencia memória de maneira tão inteligente e onde é usado no mundo real para servir Large Language Models para muitos usuários ao mesmo tempo.

Vamos abordar os seguintes tópicos:

- O que significa servir um LLM
- Uma rápida revisão de prefill, decode e KV Cache
- O problema: o KV Cache devora a memória da GPU
- Por que o serving ingênuo desperdiça memória
- O que é vLLM
- PagedAttention, a ideia central
- Como o PagedAttention compartilha memória
- Continuous batching
- O servidor de API compatível com OpenAI
- Os benefícios do vLLM
- vLLM no mundo real

**Leia aqui:** [Como funciona o vLLM?](/blog/como-funciona-vllm)

---

## Como funciona o SGLang?

Neste artigo, vamos aprender como funciona o SGLang. Também veremos qual problema ele resolve, como torna o serving de Large Language Models mais rápido e as ideias inteligentes que o tornam especial.

Vamos abordar os seguintes tópicos:

- O que é SGLang
- RadixAttention: o coração do SGLang
- Como o RadixAttention reutiliza trabalho anterior
- A linguagem frontend do SGLang
- Continuous batching no SGLang
- Saída estruturada (*structured output*) e decodificação mais rápida
- Recursos mais poderosos do SGLang
- Como o SGLang se compara ao vLLM

**Leia aqui:** [Como funciona o SGLang?](/blog/como-funciona-sglang)

---

## Como funciona o TensorRT-LLM?

Neste artigo, vamos aprender como funciona o TensorRT-LLM, o motor próprio da NVIDIA que extrai a maior velocidade possível de uma GPU NVIDIA ao executar um Large Language Model.

Vamos abordar os seguintes tópicos:

- O que é inferência
- O que é uma GPU e o que é um kernel
- O problema: a GPU gasta seu tempo nas coisas erradas
- O que é TensorRT-LLM
- A grande ideia: preparar o modelo com antecedência
- A etapa de build: de um modelo para uma engine
- Fusão de kernels (*kernel fusion*)
- Quantização
- Kernels de atenção customizados
- O paged KV Cache
- In-flight batching
- CUDA graphs
- Speculative decoding
- Executando um modelo em várias GPUs
- Como realmente servimos o modelo
- O backend PyTorch, o caminho mais novo e fácil
- A jornada completa de uma requisição
- TensorRT-LLM vs vLLM
- Onde funciona bem e onde falha

**Leia aqui:** [Como funciona o TensorRT-LLM?](/blog/como-funciona-tensorrt-llm)

---

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Como funciona o Ollama?

Neste artigo, vamos aprender como funciona o Ollama, a ferramenta gratuita que nos permite baixar e rodar LLMs em nosso próprio computador com um único comando simples. Também veremos por que os arquivos dos modelos precisam ser reduzidos antes de caber em um notebook, como o cliente e o servidor do Ollama conversam entre si e como os modelos são carregados na CPU e na GPU.

Vamos abordar os seguintes tópicos:

- O que significa rodar um LLM localmente?
- O que é o Ollama?
- O grande problema: modelos são enormes
- Quantização e o formato de arquivo GGUF
- A arquitetura: cliente e servidor
- O que acontece quando rodamos um modelo?
- Como os modelos são baixados e armazenados
- Como o modelo roda na CPU e na GPU
- O que é um Modelfile?
- Usando o Ollama via código através de sua API
- Onde funciona bem e onde falha

**Leia aqui:** [Como funciona o Ollama?](/blog/como-funciona-ollama)

---

## Como funcionam os CUDA Kernels?

Neste artigo, vamos aprender como funcionam os CUDA Kernels, os pequenos programas que rodam em uma GPU e fazem o trabalho pesado por trás de quase todo modelo moderno de IA.

Vamos abordar os seguintes tópicos:

- Por que precisamos de uma GPU?
- O que é CUDA?
- O que é um CUDA Kernel?
- Threads, Blocks e Grids
- Host e Device
- Escrevendo nosso primeiro CUDA Kernel
- Como uma thread encontra seu próprio trabalho
- O que acontece dentro da GPU quando um kernel roda
- Memória em CUDA
- Por que CUDA Kernels importam para a IA
- Onde CUDA Kernels funcionam bem e onde falham

**Leia aqui:** [Como funcionam os CUDA Kernels?](/blog/como-funcionam-cuda-kernels)

---

## Como funciona uma LPU?

Neste artigo, vamos aprender como funciona uma **LPU**, o chip construído para uma única tarefa: executar um Large Language Model que já foi treinado e produzir texto o mais rápido possível.

Vamos abordar os seguintes tópicos:

- O que é uma LPU
- Como um LLM escreve texto, um token por vez
- O verdadeiro gargalo é a memória, não a matemática
- Por que uma GPU enfrenta dificuldades aqui
- Mantendo o modelo dentro do chip
- Removendo toda a adivinhação com um compilador
- Uma rede que nunca espera
- O que acontece quando enviamos um prompt
- Onde uma LPU funciona bem e onde não funciona
- LPU vs GPU

**Leia aqui:** [Como funciona uma LPU?](/blog/como-funciona-lpu-inferencia)

---

## Perguntas Frequentes

### O Speculative Decoding reduz a qualidade da resposta?

Não. No Speculative Decoding, um modelo rascunho pequeno (*draft model*) e um modelo alvo grande (*target model*) trabalham juntos para produzir tokens mais rapidamente. A matemática de amostragem por rejeição (*rejection sampling*) garante nenhuma perda de qualidade. Isso proporciona um ganho de velocidade de cerca de 2 a 3 vezes.

### Podemos acelerar a geração sem um modelo rascunho separado?

Sim. O Medusa dá ao modelo várias cabeças extras que adivinham múltiplos tokens futuros de uma vez, dispensando a necessidade de um draft model. Já a N-gram Speculation adivinha as próximas palavras a partir do texto que o modelo já viu.

### Qual é a diferença entre as fases de prefill e decode?

Prefill e decode são as duas fases da inferência em LLMs. O prefill lê o prompt e é intensivo em computação (*compute-heavy*), enquanto o decode escreve a resposta e é intensivo em memória (*memory-heavy*). O KV Cache atua como a ponte entre as duas fases. A Prefill-Decode Disaggregation vai um passo além e executa essas duas fases em máquinas separadas.

### Quais técnicas ajudam um servidor de LLM a atender mais usuários ao mesmo tempo?

Tanto o Paged Attention quanto o Continuous Batching ajudam nisso. O Paged Attention resolve o problema de desperdício de memória do KV Cache, permitindo que os LLMs atendam muito mais usuários simultaneamente. O Continuous Batching mantém a GPU ocupada em cada passo da geração, permitindo que o servidor lide com muito mais usuários.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/llm-inference-optimization).
