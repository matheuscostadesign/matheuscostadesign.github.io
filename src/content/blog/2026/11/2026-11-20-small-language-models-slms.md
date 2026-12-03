---
title: "Small Language Models (SLMs): o que são modelos pequenos e quando utilizá-los"
description: "Small Language Models (SLMs) são modelos de linguagem com menos de 10 bilhões de parâmetros: mais rápidos, baratos e capazes de rodar localmente."
slug: small-language-models-slms
author: Matheus Costa
categories: "Modelos de IA"
image: /assets/images/posts/2026/12/fde/small-language-models-slms.webp
imageCaption: "Comparativo e arquitetura de Small Language Models (SLMs) para inferência rápida, econômica e execução local em dispositivos."
comments: true
---

Um Small Language Model (SLM) é um modelo de linguagem que normalmente possui menos de 10 bilhões de parâmetros. Ele é mais barato e mais rápido do que um Large Language Model, podendo inclusive rodar nos nossos próprios dispositivos.

Neste artigo, vamos aprender sobre Small Language Models (SLMs), o que é considerado pequeno, por que eles importam, onde se destacam e os trade-offs que devemos ter em mente.

Abordaremos os seguintes tópicos:

- SLM = Small + Language Model
- O que é um Modelo de Linguagem?
- O que é considerado "Pequeno"?
- SLMs populares que devemos conhecer
- Como os SLMs continuam capazes mesmo sendo pequenos
- Por que os SLMs importam
- SLM vs LLM
- O espectro de tamanho
- Onde os SLMs brilham - Casos de uso
- Trade-offs dos SLMs
- Quando escolher um SLM
- Resumo rápido

## SLM = Small + Language Model

Um **Small Language Model (SLM)** é um modelo de linguagem pequeno o suficiente para rodar de forma barata, rápida e até mesmo no nosso próprio notebook ou celular, mantendo qualidade suficiente para muitas tarefas reais.

Vamos decompor o nome:

**SLM = Small + Language Model.**

- **Small (Pequeno)** - o modelo possui pouquíssimos parâmetros em comparação a um modelo grande. Normalmente menos de `10` bilhões de parâmetros, e frequentemente tão pequeno quanto `0.5` bilhão ou `1` bilhão.
- **Language Model (Modelo de Linguagem)** - uma rede neural que aprende a prever a próxima palavra em uma sequência.

Portanto, quando dizemos "Small Language Model", estamos simplesmente dizendo "um modelo de linguagem com um número pequeno de parâmetros". Um SLM é uma escolha deliberada de design. Trocamos parte do conhecimento geral e do poder pesado de raciocínio por velocidade, baixo custo e a capacidade de rodar em um notebook ou smartphone.

Agora, a pergunta é: o que é um parâmetro? E o que é exatamente um modelo de linguagem? Vamos entender ambos antes de avançar.

## O que é um Modelo de Linguagem?

Um **Modelo de Linguagem** é uma rede neural treinada para prever o próximo token (isto é, o próximo pequeno pedaço de texto) com base nos tokens anteriores.

Um token é aproximadamente um pequeno trecho de texto - às vezes uma palavra inteira, às vezes parte de uma palavra. Por exemplo, a frase "I love AI" pode ser dividida em `3` tokens: `I`, `love`, `AI`. O modelo trabalha sobre tokens, e não diretamente sobre caracteres ou palavras.

Digamos que forneçamos ao modelo o texto:

```text
O céu é
```

O modelo prevê o próximo token. Ele pode prever `azul`. Em seguida, realimentamos a nova sequência no modelo e ele prevê o próximo token, e assim por diante. É assim que o modelo escreve frases inteiras, parágrafos e até mesmo código.

O "conhecimento" do modelo fica armazenado dentro de seus **parâmetros**. Um parâmetro é apenas um número que o modelo aprendeu durante o treinamento. Mais parâmetros significam maior capacidade para memorizar padrões, fatos e atalhos de raciocínio.

Por exemplo, um modelo `1B` tem `1` bilhão (`1.000.000.000`) desses números. Um modelo `70B` tem `70` bilhões deles. Isso representa um salto de `70x` em capacidade.

Portanto, um Modelo de Linguagem = uma rede neural + um número enorme de parâmetros aprendidos + o objetivo de prever o próximo token.

Agora que sabemos o que é um modelo de linguagem, vamos entender o que torna um modelo "pequeno".

## O que é considerado "Pequeno"?

Não existe uma regra estrita, mas na prática:

- **Small Language Model (SLM)** - tipicamente **menos de 10 bilhões de parâmetros**. Com frequência `0.5B`, `1B`, `2B`, `3B`, `4B`, ou até cerca de `9B`.
- **[Large Language Model (LLM)](/blog/como-funciona-llm-large-language-model)** - tipicamente `30B` ou mais. LLMs de fronteira costumam ter `70B`, `400B` ou tamanhos ainda maiores.

Assim, a linha divisória é traçada aproximadamente em `10B` parâmetros. Qualquer modelo bem abaixo disso é confortavelmente um SLM. Qualquer modelo bem acima disso é confortavelmente um LLM. A zona intermediária (em torno de `10B` a `30B`) é nebulosa e depende de para quem perguntamos.

**Nota:** "Pequeno" é um alvo móvel. Um modelo `7B` era considerado muito pequeno há alguns anos. Daqui a alguns anos, o modelo `1B` de hoje pode parecer o novo tamanho médio. A ideia central é o tamanho relativo, e não um número fixo.

**Planejando sua transição para IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com dedicação você pode migrar para estas funções:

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

Para tornar isso concreto, vamos ver exemplos reais.

## SLMs populares que devemos conhecer

Aqui estão alguns SLMs bem conhecidos que vale a pena conhecer:

| Modelo | Tamanho | Desenvolvedor | Observações |
| --- | --- | --- | --- |
| Phi-4-mini | 3.8B | Microsoft | Raciocínio forte, contexto de `128K` |
| Gemma 4 E2B | 2B (efetivos) | Google | Feito para celulares; contexto de `128K`, entrada de texto, imagem e áudio |
| Gemma 4 E4B | 4B (efetivos) | Google | Feito para dispositivos de borda (edge); contexto de `128K`, entrada de áudio |
| Llama 3.2 1B | 1B | Meta | Projetado para mobile e edge, contexto de `128K` |
| Llama 3.2 3B | 3B | Meta | Opção on-device mais robusta, contexto de `128K` |
| Qwen 3.5 0.8B | 0.8B | Alibaba | Entre os menores modelos utilizáveis, contexto de `256K` |
| Qwen 3.5 2B | 2B | Alibaba | Multimodal, alternância de modo de pensamento (thinking-mode), contexto de `256K` |
| Qwen 3.5 4B | 4B | Alibaba | Multimodal, contexto de `256K` |
| Qwen 3.5 9B | 9B | Alibaba | Ponto ideal da série pequena, rivaliza com modelos `30B` mais antigos, contexto de `256K` |
| SmolLM3 3B | 3B | Hugging Face | Instruct e raciocínio abertos, contexto de `128K` |

**Nota:** O "E" em Gemma 4 E2B e E4B significa parâmetros "Efetivos" (Effective). O Gemma 4 utiliza Per-Layer Embeddings, de modo que a contagem de parâmetros que importa no momento da inferência é menor do que a contagem total de parâmetros.

Aqui, podemos observar que a quantidade de parâmetros varia de `0.8B` a `9B`. Os menores conseguem rodar em um celular, enquanto os maiores rodam em um notebook com uma GPU decente. Compare isso com um LLM `70B`, que precisa de um servidor pesado com GPUs só para conseguir executar.

Agora, surge uma dúvida natural - como um modelo `3B` pode ser útil quando um modelo `70B` tem muito mais capacidade? Vamos entender.

## Como os SLMs continuam capazes mesmo sendo pequenos

Há alguns anos, um modelo `3B` era muito fraco. Hoje, um SLM `3B` pode ser surpreendentemente capaz. Então, o que mudou? Tenho certeza de que muitos de nós já conhecemos a resposta principal - dados melhores, treinamento melhor, arquitetura melhor. Vamos analisar os três pontos:

**1. Dados de treinamento melhores.**

Os SLMs modernos são treinados com dados cuidadosamente filtrados e de altíssima qualidade. Em vez de despejar a internet inteira no pipeline de treinamento, as equipes agora filtram, limpam e selecionam os melhores `1` a `15` trilhões de tokens. Qualidade supera quantidade.

**2. Técnicas de treinamento melhores.**

Técnicas como [**destilação de conhecimento (knowledge distillation)**](/blog/destilacao-de-conhecimento-llms) (em que um modelo "aluno" pequeno aprende a partir de um modelo "professor" grande), melhores [otimizadores](https://outcomeschool.com/blog/optimizers-in-deep-learning) e [execuções de treinamento mais longas](https://outcomeschool.com/blog/chinchilla-scaling-laws) extraem mais capacidade de cada parâmetro.

**3. Escolhas de arquitetura mais inteligentes.**

Escolhas como Grouped-Query Attention, [RoPE (Rotary Position Embedding)](https://outcomeschool.com/blog/math-behind-rope-rotary-position-embedding) e outras ideias recentes tornam modelos pequenos mais rápidos e mais fortes sem precisar de mais parâmetros. Se quisermos nos aprofundar, temos um artigo detalhado sobre [Grouped Query Attention](https://outcomeschool.com/blog/grouped-query-attention) que explica uma dessas técnicas.

Assim, um SLM moderno de `3B` hoje é muito mais forte do que um modelo `3B` de alguns anos atrás, graças a dados melhores e treinamentos melhores.

Para aprender Destilação de Conhecimento, SLMs e Destilação de Modelos, além do funcionamento interno de LLMs que torna os modelos pequenos modernos tão capazes, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

Agora, vamos entender por que nos importamos tanto com SLMs.

## Por que os SLMs importam

A questão agora é: por que precisamos de SLMs quando os LLMs são tão poderosos? A resposta é: os SLMs vencem em custo, velocidade, privacidade e [deploy on-device](/blog/deploy-nuvem-vs-on-device-ia).

Vamos passar por cada motivo.

**1. Menor custo.**

LLMs são caros para executar. Cada token gerado custa dinheiro, seja em cobranças de API (Application Programming Interface, isto é, o serviço em nuvem que chamamos para usar o modelo) ou em tempo de GPU (Graphics Processing Unit). Os SLMs custam uma fração minúscula disso.

Vamos colocar isso em perspectiva com números reais. Para uma carga de trabalho típica de `1` milhão de tokens de saída:

- Um LLM de fronteira pode custar cerca de `25 dólares` por milhão de tokens de saída via API.
- Um SLM `3B` rodando na nossa própria GPU pode custar cerca de `0,10 a 0,20 dólar` por milhão de tokens de saída em eletricidade e tempo de hardware.

Isso representa uma redução de custo de aproximadamente `100x` a `200x`. Para um produto que processa `100` milhões de tokens por dia, essa é a diferença entre `2.500 dólares` por dia e cerca de `15 dólares` por dia.

**2. Menor latência.**

Modelos menores respondem mais rápido. Menos computação por token significa menos tempo por token.

Para o mesmo prompt, o **[time to first token](/blog/token-streaming-em-llms)** (isto é, quanto tempo leva até a primeira palavra aparecer) se comporta assim:

- Um modelo `70B` em uma única GPU pode levar cerca de `2` segundos.
- Um SLM `3B` no mesmo hardware pode levar cerca de `100` milissegundos (`0,1` segundo).

Isso é um ganho de velocidade de `20x`. Para um chat ou [assistente de voz](/blog/system-design-agente-de-voz-tempo-real), essa diferença é o abismo entre "parece lento" e "parece instantâneo".

**3. Privacidade.**

Os SLMs são pequenos o bastante para rodar na nossa própria máquina. Nenhum dado sai do nosso notebook ou do nosso servidor. Isso é crucial para prontuários médicos, dados financeiros, documentos internos de empresas e qualquer cenário em que o envio de dados para uma API em nuvem não é permitido.

Temos um artigo detalhado sobre [como o Ollama funciona](/blog/como-funciona-ollama) que explica passo a passo como executamos um modelo no nosso próprio computador.

**4. Deploy on-device e em borda (edge).**

Um modelo `3B` consegue rodar em um smartphone moderno. Um modelo `1B` consegue rodar em uma CPU modesta de notebook. Um modelo `0.5B` consegue rodar em pequenos dispositivos de borda (edge). Isso abre caminho para a IA offline - aplicativos que funcionam sem internet, direto no dispositivo do usuário. Por exemplo, um teclado inteligente que sugere a próxima frase, um aplicativo de notas que resume nossas anotações localmente ou um tradutor que funciona durante um voo longo sem Wi-Fi. Esses modelos on-device geralmente são empacotados no formato GGUF e executados por meio de uma engine como o [llama.cpp](/blog/como-llama-cpp-roda-llms-localmente). Temos um artigo detalhado sobre [como o formato GGUF funciona](/blog/formato-gguf-como-funciona) explicando o formato de arquivo único a partir do qual esses modelos rodam.

**5. Fine-tuning mais fácil.**

[Fine-tuning](/blog/como-funciona-fine-tuning-llms) significa pegar um [modelo pré-treinado](/blog/pre-treinamento-llm-como-funciona) e treiná-lo um pouco mais nos nossos próprios dados para que ele fique melhor na nossa tarefa específica. Fazer fine-tuning de um modelo `70B` exige um pequeno data center. Fazer fine-tuning de um modelo `3B` pode ser concluído em uma única GPU doméstica em poucas horas. Assim, equipes conseguem criar seus próprios modelos personalizados para seu domínio específico com muita facilidade.

**6. Confiabilidade e controle.**

Não há limite de requisições (rate limit) de API quando rodamos um SLM por conta própria. Sem quedas de serviço de terceiros. Sem mudanças surpresa de preços. Nós somos donos do modelo e somos donos do deploy.

Portanto, os SLMs viabilizam casos de uso que os LLMs simplesmente não conseguem alcançar - on-device, totalmente offline, totalmente privados e totalmente sob nosso controle.

Agora, vamos comparar SLMs e LLMs lado a lado.

## SLM vs LLM

Vou organizar as diferenças entre SLMs e LLMs em uma tabela para facilitar o seu entendimento e ajudar a decidir qual usar com base no seu caso de uso.

| Aspecto | SLM | LLM |
| --- | --- | --- |
| Parâmetros | `0.5B` a `~10B` | `30B` a `400B+` |
| Memória necessária | `1` a `18 GB` | `60` a `800+ GB` |
| Hardware | Celular, notebook, GPU única | Servidor multi-GPU |
| Latência (primeiro token) | `~50-200 ms` | `~500 ms - 3 s` |
| Custo por `1M` tokens de saída | `~0,10 a 1 dólar` | `~5 a 30 dólares` |
| Conhecimento geral | Bom, mas limitado | Muito amplo |
| Raciocínio complexo | Fraco a médio | Forte |
| Qualidade em contexto longo | Boa em `128K` | Forte em `1M+` |
| Privacidade | Fácil (roda localmente) | Difícil (APIs em nuvem) |
| Esforço de fine-tuning | Fácil e barato | Difícil e caro |

Aqui, podemos ver que cada lado tem seus próprios pontos fortes. Os SLMs vencem em facilidade de deploy, custo, latência e privacidade. Os LLMs vencem em conhecimento geral, profundidade de raciocínio e capacidade de lidar com contextos muito longos.

Não há um vencedor absoluto aqui. Tudo depende do nosso caso de uso.

Vamos colocar isso em perspectiva com um pequeno exemplo. Suponha que queiramos resumir um parágrafo de texto em uma única linha:

- Com um SLM `1B`: leva cerca de `100 ms`, usa cerca de `2 GB` de memória e não custa quase nada.
- Com um LLM `70B`: leva cerca de `2` segundos, usa cerca de `140 GB` de memória e custa cerca de `0,0002 dólar` por chamada via API.

Para um único usuário, ambos funcionam bem. Para `1` milhão de chamadas por dia, o SLM economiza milhares de dólares e entrega uma experiência de usuário muito melhor. Usei números arredondados aqui para facilitar a compreensão; os números reais dependem do hardware exato e do preço exato da API.

Vamos visualizar onde os SLMs se posicionam no espectro de tamanho.

## O espectro de tamanho

Aqui está um diagrama simples mostrando onde os SLMs se encaixam:

```text
   Minúsculo    Pequeno (SLM)       Médio         Grande (LLM)        Fronteira
   ---------    -------------       -----         ------------        ---------
   < 0.5B        0.5B - 10B       10B - 30B        30B - 70B         100B - 1T+
   |                 |                |                |                  |
   |                 |                |                |                  |
   v                 v                v                v                  v
   pequenos     celular /        GPU única        servidor           cluster
   dispositivos notebook /       de servidor      único              multi-GPU
   embarcados   GPU única                         (multi-GPU)        (data center)
```

Aqui, podemos identificar cinco faixas aproximadas ao longo do eixo de tamanho:

- **Minúsculo (Tiny)** (`<0.5B`) - modelos muito pequenos para uso embarcado.
- **Pequeno / SLM** (`0.5B` a `~10B`) - a zona dos SLMs. Os menores rodam em um celular; os maiores em um notebook ou GPU única.
- **Médio (Mid)** (`10B` a `30B`) - o meio-termo nebuloso entre SLM e LLM. Pode pender para qualquer um dos lados.
- **Grande / LLM** (`30B` a `70B`) - exige servidores robustos com GPUs.
- **Fronteira (Frontier)** (`100B` em diante) - exige grandes clusters.

A faixa de SLM é o ponto ideal (sweet spot) para a maioria dos casos de uso em produção que não exigem raciocínio profundo. É pequeno o suficiente para implantar facilmente e grande o suficiente para realizar trabalho útil.

Agora, vamos ver onde os SLMs realmente brilham na prática.

## Onde os SLMs brilham - Casos de uso

Os SLMs são a ferramenta certa para diversas tarefas reais. Vamos passar pelas mais comuns.

**1. Assistentes on-device.**

Um SLM de `1B` a `3B` consegue rodar em um celular ou notebook. Com isso, podemos construir um assistente de escrita, um auxiliar de código ou um assistente de chat que funciona offline. Sem internet, sem nuvem, sem chave de API. O modelo vive dentro do aplicativo.

Por exemplo, um modelo `1B` usa cerca de `2 GB` de memória e consegue produzir cerca de `30` tokens por segundo em um celular moderno. Isso é rápido o bastante para chat em tempo real.

**2. Classificação.**

Muitas tarefas reais consistem simplesmente em: "dada esta entrada, escolha um rótulo dentre N categorias". Por exemplo, classificar um chamado de suporte como `cobranca`, `tecnico` ou `conta`. Um SLM, especialmente após um pequeno fine-tuning, lida muito bem com isso.

Um modelo `0.5B` ajustado com fine-tuning pode classificar milhares de entradas por segundo em uma única CPU. Para classificação em alto volume, é difícil superar isso.

Uma opção mais recente para exatamente esse trabalho é um [System One Model](https://outcomeschool.com/blog/jev-and-system-one-models-explained) como o Jev, que nem sequer gera texto e retorna o rótulo com uma probabilidade calibrada em uma única passada.

**3. Extração estruturada.**

Extrair dados estruturados a partir de textos não estruturados. Por exemplo, dado um e-mail, extrair o remetente, a data, o item de ação e o prazo. Os SLMs fazem isso muito bem, especialmente quando usamos [constrained decoding](/blog/constrained-decoding-em-llms) (isto é, forçar o modelo a produzir JSON válido).

**4. Tarefas auxiliares em agentes (Agent task heads).**

Em um sistema maior de agentes, várias pequenas etapas não precisam de um [modelo de raciocínio](/blog/large-reasoning-models-lrms) pesado. Rotear uma requisição, selecionar uma ferramenta de uma lista, formatar uma saída - tudo isso pode ser feito por um SLM. O grande LLM só é acionado quando o raciocínio complexo é realmente necessário.

Se quisermos nos aprofundar em como agentes funcionam de ponta a ponta, podemos ler [Agente de IA](/blog/o-que-e-agente-de-ia-como-funciona).

**5. Modelos de domínio com fine-tuning.**

Suponha que trabalhemos em um nicho específico - por exemplo, um estilo particular de contratos jurídicos no nosso país. Fazer o fine-tuning de um SLM `3B` com `10.000` exemplos do nosso domínio frequentemente supera um LLM genérico de `70B` nessa tarefa específica. Obtemos um modelo pequeno, rápido, barato e muito preciso dentro do nosso domínio.

**6. Pipelines de alto volume.**

Imagine processar `10` milhões de avaliações de clientes por dia para extrair sentimento. Uma API de LLM custaria cerca de `10.000 dólares` por dia. Um SLM auto-hospedado (self-hosted) pode custar cerca de `100 dólares` por dia para o mesmo trabalho. A matemática fala por si só.

Portanto, os SLMs brilham sempre que a tarefa for específica, sensível à latência ou sensível à privacidade.

Temos um programa completo sobre Agentes de IA, Uso de ferramentas em Agentes, Fine-tuning e Orquestração e Roteamento - confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

Agora, sejamos honestos sobre onde os SLMs não brilham.

## Trade-offs dos SLMs

Os SLMs são excelentes, mas não fazem mágica. Vamos entender suas limitações e trade-offs.

**1. Menos conhecimento geral.**

Um modelo `1B` possui `70x` menos parâmetros do que um modelo `70B`. Logo, ele memorizou muito menos fatos sobre o mundo. Pergunte a ele sobre um evento histórico de nicho ou um conceito científico raro, e ele pode simplesmente não saber.

**2. Raciocínio complexo mais fraco.**

Para raciocínio em múltiplas etapas - longas cadeias matemáticas ou planejamento complexo - os SLMs frequentemente têm dificuldade. Eles podem fornecer respostas erradas com alta confiança.

**3. Qualidade inferior em contexto longo.**

A maioria dos SLMs modernos já suporta `128K` tokens ou mais, de modo que o tamanho da [janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms) não é mais a principal limitação. A verdadeira diferença está em **quão bem** o modelo realmente utiliza essa janela. Para tarefas como busca de agulha no palheiro (needle-in-haystack) ao longo de `100K` tokens, ou raciocínio longo sobre múltiplos documentos, um SLM `3B` é significativamente mais fraco do que um LLM de fronteira de `200B+`, mesmo quando ambos suportam tecnicamente o mesmo tamanho de janela. Temos um artigo detalhado sobre [Recursive Language Models (RLMs)](https://outcomeschool.com/blog/recursive-language-models) que contorna isso por completo ao dividir uma entrada longa em pedaços pequenos e deixar um modelo do porte de um SLM trabalhar em um pedaço por vez.

**4. Maior fragilidade.**

Os SLMs podem ser mais sensíveis à redação do prompt. Uma pequena mudança na formulação da frase pode levar a uma resposta completamente diferente. Por isso, muitas vezes precisamos de prompts cuidadosos ou fine-tuning para obter um comportamento confiável.

**5. Escrita menos refinada.**

Para escrita criativa longa, textos de marketing ou raciocínio cuidadoso em várias etapas, a diferença entre um SLM e um LLM de ponta é real. O SLM pode soar menos natural e menos coerente.

Esse trade-off - **menos poder de raciocínio e conhecimento geral em troca de mais velocidade e menor custo** - é o acordo central que fazemos ao escolher um SLM.

**Nota:** A distância entre SLMs e LLMs continua diminuindo a cada nova geração. Um SLM `3B` hoje frequentemente iguala ou supera um modelo `13B` de dois anos atrás. Portanto, a lista de trade-offs acima está correta hoje, mas essa diferença continuará ficando menor.

Agora, a pergunta natural é: quando devemos escolher um SLM?

## Quando escolher um SLM

Com base no nosso caso de uso, aqui está um guia simples de decisão:

**Escolha um SLM quando:**

- A tarefa for específica e bem definida (classificação, extração, roteamento).
- Esperarmos um volume muito alto (milhões de chamadas por dia).
- Precisarmos de latência muito baixa (abaixo de `200 ms`).
- Os dados forem sensíveis e precisarem permanecer no nosso próprio servidor ou dispositivo.
- Precisarmos de deploy offline / on-device.
- Tivermos dados de treinamento e pudermos fazer fine-tuning para o nosso domínio.

**Escolha um LLM quando:**

- A tarefa exigir raciocínio profundo ao longo de múltiplas etapas.
- A tarefa exigir amplo conhecimento de mundo.
- A tarefa exigir contexto muito longo (isto é, documentos grandes ou históricos extensos).
- O volume for baixo o suficiente para que o custo de API não seja uma preocupação.
- Precisarmos da mais alta qualidade possível e estivermos dispostos a pagar por ela.

**Escolha uma abordagem híbrida (SLM + LLM) quando:**

- A maioria das etapas do nosso fluxo de trabalho for simples, mas algumas exigirem raciocínio pesado.

É aqui que a arquitetura híbrida entra em cena. O SLM cuida do roteamento, classificação, extração e seleção de ferramentas, enquanto o LLM é chamado apenas para as etapas difíceis de raciocínio. Isso nos garante a velocidade e o custo de um SLM combinados com a profundidade de um LLM onde realmente importa.

Aqui está um diagrama simples do padrão híbrido:

```text
            +---------------------+
 Entrada -> |  SLM (roteador)     |
            |  pequeno + rápido   |
            +----------+----------+
                       |
            simples?   |   complexo?
            +----------+----------+
            |                     |
            v                     v
       +---------+          +-----------+
       |  SLM    |          |    LLM    |
       | resolve |          |  resolve  |
       | tarefa  |          |  tarefa   |
       +---------+          +-----------+
            |                     |
            +----------+----------+
                       |
                       v
                     Saída
```

Aqui, podemos ver que o SLM atua como o roteador de linha de frente. Para tarefas simples (digamos `90%` do tráfego), o SLM resolve o trabalho de ponta a ponta. Para tarefas complexas (os `10%` restantes), o LLM é acionado. Assim, pagamos o custo de LLM em apenas `10%` do tráfego, enquanto continuamos obtendo respostas com qualidade de LLM quando precisamos delas. Esse padrão é uma forma de [LLM Routing](/blog/llm-routing-roteamento-de-modelos), onde cada consulta é enviada ao modelo certo com base em custo, latência e qualidade.

Recomendo fortemente começar com um SLM sempre que a tarefa permitir. Ganhamos iteração mais rápida, menor custo e controle total. Sempre podemos fazer upgrade para um LLM depois se a tarefa realmente exigir.

**Mantenha-se atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Resumo rápido

Vamos recapitular o que aprendemos:

- **SLM = Small + Language Model.** Um modelo de linguagem com um pequeno número de parâmetros, tipicamente menos de `10` bilhões.
- **Modelo de Linguagem.** Uma rede neural que prevê o próximo token dados os tokens anteriores. O "conhecimento" fica armazenado em seus parâmetros.
- **SLMs populares que devemos conhecer.** Phi-4-mini (`3.8B`), Gemma 4 (`E2B` / `E4B`), Llama 3.2 (`1B` / `3B`), Qwen 3.5 (`0.8B` / `2B` / `4B` / `9B`), SmolLM3 (`3B`).
- **Por que os SLMs modernos são fortes.** Dados de treinamento melhores, destilação de conhecimento a partir de modelos professores maiores e escolhas de arquitetura mais inteligentes.
- **Por que os SLMs importam.** Menor custo, menor latência, privacidade, deploy on-device, fine-tuning mais fácil e controle total.
- **Exemplo de custo.** Um SLM `3B` pode ser cerca de `100x` a `200x` mais barato por milhão de tokens do que um LLM de fronteira.
- **Exemplo de latência.** Um SLM `3B` responde em cerca de `100 ms`, enquanto um LLM `70B` pode levar cerca de `2` segundos.
- **Exemplo de memória.** Um SLM `1B` precisa de cerca de `2 GB`, enquanto um LLM `70B` precisa de cerca de `140 GB`.
- **Onde os SLMs brilham.** Assistentes on-device, classificação, extração estruturada, tarefas auxiliares em agentes, modelos de domínio com fine-tuning e pipelines de alto volume.
- **Trade-offs.** Menos conhecimento geral, raciocínio complexo mais fraco, menor qualidade em contexto longo e maior sensibilidade à redação do prompt.
- **Quando escolher um SLM.** Tarefas específicas, alto volume, baixa latência, necessidades de privacidade, execução on-device ou quando temos dados para fine-tuning.
- **Arquitetura híbrida.** SLM para etapas rotineiras, LLM para as poucas etapas difíceis de raciocínio. O melhor dos dois mundos, de acordo com o nosso caso de uso.

Agora compreendemos o que são os Small Language Models (SLMs).

## Perguntas Frequentes

### Um Small Language Model pode superar um Large Language Model?

Sim, em uma tarefa específica. Fazer o fine-tuning de um SLM `3B` com `10.000` exemplos do nosso domínio frequentemente supera um LLM genérico de `70B` nessa tarefa específica. Obtemos um modelo pequeno, rápido, barato e muito preciso dentro do nosso domínio, embora ele ainda possua menos conhecimento geral.

### Um SLM consegue rodar em um celular?

Sim. Um modelo `3B` consegue rodar em um celular moderno, e um modelo `1B` consegue rodar em uma CPU pequena de notebook. Por exemplo, um modelo `1B` usa cerca de `2 GB` de memória e pode produzir cerca de `30` tokens por segundo em um smartphone moderno, o que é rápido o suficiente para chat em tempo real.

### Os SLMs suportam contexto longo?

Sim. A maioria dos SLMs modernos já suporta `128K` tokens ou mais. A verdadeira diferença está em quão bem o modelo utiliza essa janela. Para tarefas como busca de agulha no palheiro ao longo de `100K` tokens, um SLM `3B` é significativamente mais fraco do que um LLM de fronteira de `200B+`.

### A diferença entre SLMs e LLMs continuará diminuindo?

Sim. A diferença continua diminuindo a cada nova geração. Um SLM `3B` hoje frequentemente iguala ou supera um modelo `13B` de dois anos atrás.

### Os SLMs são sensíveis à forma como escrevemos o prompt?

Sim. Os SLMs podem ser mais sensíveis à formulação do prompt, e uma pequena alteração no jeito de escrever pode levar a uma resposta bastante diferente. Por isso, frequentemente precisamos de prompts cuidadosos ou fine-tuning para obter um comportamento confiável de um SLM.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/small-language-models-slms).
