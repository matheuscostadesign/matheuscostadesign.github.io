---
title: "Prompt Caching: como reduzir latência e custos reaproveitando contexto em LLMs"
description: "O Prompt Caching salva o processamento que um LLM já realizou em partes repetidas do prompt, reutilizando esse trabalho para respostas mais rápidas e baratas."
slug: prompt-caching-como-funciona
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/how-does-prompt-caching-work.webp
imageCaption: "Ilustração conceitual sobre o funcionamento do Prompt Caching e reaproveitamento de KV Cache em LLMs."
comments: true
---

Prompt Caching é uma técnica na qual o modelo salva o trabalho que já realizou para uma parte repetida de um prompt, de modo que, na próxima vez, ele possa reutilizar esse processamento salvo em vez de refazer tudo do zero.

Neste artigo, vamos aprender como o Prompt Caching funciona. Também veremos por que precisamos dele, como ele realmente opera por dentro de um grande modelo de linguagem (LLM) e onde é utilizado em sistemas reais, como assistentes e agentes de IA.

Vamos abordar os seguintes tópicos:

- O que é um prompt?
- Uma rápida revisão de como um LLM lê um prompt
- O que é Prompt Caching?
- Por que precisamos de Prompt Caching
- A ideia central por trás do Prompt Caching
- A regra do prefixo exato
- Escrita em cache (cache write) vs leitura em cache (cache read) e TTL
- O que devemos colocar no cache
- Os benefícios do Prompt Caching
- Prompt Caching no mundo real

## O que é um prompt?

Antes de falarmos sobre Prompt Caching, precisamos primeiro entender o que é um prompt.

**Um prompt é simplesmente o texto que enviamos para um grande modelo de linguagem.**

Um grande modelo de linguagem, ou LLM, é a tecnologia por trás de ferramentas como ChatGPT e Claude. Nós entregamos um texto para ele, e ele nos devolve outro texto.

Em palavras simples, o prompt é tudo aquilo que enviamos na entrada. O modelo lê o nosso prompt e, em seguida, escreve uma resposta.

Digamos que estejamos construindo um assistente de atendimento ao cliente. O texto que enviamos ao modelo geralmente tem algumas partes:

- Um conjunto de [instruções dizendo ao modelo como se comportar](/blog/system-prompt-como-funciona), por exemplo: "Você é um atendente de suporte educado de uma loja de calçados."
- Talvez um documento longo com todas as nossas políticas de devolução de calçados.
- A pergunta real do usuário, por exemplo: "Posso devolver sapatos após 40 dias?"

Todo esse texto reunido forma o prompt.

Agora, há algo importante a notar aqui. As instruções e o documento de políticas permanecem iguais para todos os usuários. Apenas a pergunta do usuário muda. Voltaremos a esse ponto em breve, porque ele é o coração do Prompt Caching.

## Uma rápida revisão de como um LLM lê um prompt

Para entender o Prompt Caching, precisamos compreender um detalhe sobre como um LLM lê um prompt.

Quando enviamos um prompt, o modelo não o lê como palavras inteiras. Primeiro, ele quebra o texto em pequenos pedaços chamados [**tokens**](/blog/tokenizacao-em-llms). Um token é um pequeno fragmento de texto, aproximadamente uma palavra ou parte de uma palavra. Por exemplo, uma palavra curta como `support` geralmente vira um único token, enquanto uma palavra mais longa como `returning` costuma ser dividida em dois tokens.

Portanto, o prompt se transforma em uma lista de tokens.

Temos um artigo detalhado sobre [Byte Pair Encoding (BPE)](/blog/byte-pair-encoding-bpe-llms) que explica como funciona essa tokenização.

Em seguida, o modelo percorre esses tokens um por um e constrói uma compreensão interna de cada token. Essa primeira etapa, na qual o modelo lê o prompt inteiro e processa cada token antes mesmo de escrever uma única palavra da resposta, é chamada de etapa de [**prefill**](/blog/prefill-vs-decode-inferencia-llms).

Em palavras simples, o prefill é o momento em que o modelo lê e digere todo o nosso prompt.

Durante o prefill, para cada token individual, o modelo calcula alguns valores internos e os armazena. Esses valores armazenados ficam guardados em uma estrutura chamada [**KV Cache**](/blog/kv-cache-em-llms).

Vamos entender o KV Cache de forma direta. À medida que o modelo lê cada token, ele cria um pequeno resumo daquele token — uma espécie de anotação sobre o que aquele token significa no contexto de tudo o que veio antes dele. O KV Cache é a coleção de todas essas anotações, com um conjunto de notas por token. O modelo precisa dessas anotações para escrever a resposta e também as reutiliza enquanto gera cada nova palavra.

Aqui está o ponto principal para guardar:

**Construir o KV Cache para um prompt longo exige trabalho pesado de verdade. O modelo precisa realizar computação intensiva para cada token, um por um.**

Portanto, se o nosso prompt tiver 5.000 tokens, o modelo executa esse processamento para todos os 5.000 tokens antes de escrever qualquer coisa. Quanto maior o prompt, mais tempo e dinheiro essa etapa de prefill custa.

Essa era a base de que precisávamos. Agora estamos prontos para entender o problema.

## O que é Prompt Caching?

Agora que sabemos como o modelo lê um prompt, vamos entender o Prompt Caching.

**Prompt Caching é uma técnica na qual o modelo salva o trabalho que já realizou para uma parte repetida de um prompt, de modo que, na próxima vez, ele possa reutilizar esse trabalho salvo em vez de fazer tudo de novo.**

Em termos simples, Prompt Caching significa: faça o trabalho pesado uma única vez e depois reutilize-o.

A palavra "cache" significa simplesmente um local onde guardamos algo para podermos buscá-lo rapidamente depois, em vez de produzi-lo novamente do zero.

Vamos conectar isso ao que acabamos de aprender. O "trabalho pesado" que o modelo realiza é construir o KV Cache durante a etapa de prefill. O Prompt Caching salva esse KV Cache referente a uma parte repetida do prompt. Na próxima vez que enviarmos um prompt que comece com essa mesma parte repetida, o modelo carrega o KV Cache salvo e pula todo aquele reprocessamento.

Assim, o Prompt Caching consiste em reaproveitar a computação interna correspondente ao início repetido de um prompt.

Isso é diferente do [cache semântico (semantic caching)](/blog/cache-semantico-semantic-caching), que reutiliza a resposta final sempre que uma nova pergunta tem o mesmo significado, mesmo que as palavras sejam diferentes.

Agora, a pergunta é: por que realmente precisamos disso? Vamos ver.

## Por que precisamos de Prompt Caching

Vamos voltar ao nosso assistente de suporte da loja de calçados.

Cada usuário envia uma pergunta. Mas lembre-se: junto com cada pergunta individual, também enviamos as mesmas instruções e o mesmo longo documento de política de devolução. A pergunta do usuário é curta, porém as instruções e o documento são longos.

Com isso, o modelo lê as mesmas instruções extensas e o mesmo documento longo repetidas vezes, para cada usuário e a cada mensagem.

Vamos colocar alguns números para facilitar o entendimento. Suponha que:

- As instruções e o documento de política tenham 5.000 tokens.
- A pergunta do usuário tenha 50 tokens.

Toda vez que um usuário pergunta algo, o modelo executa o prefill em 5.050 tokens. Desses, 5.000 tokens são exatamente idênticos aos da última vez. Apenas 50 tokens são novos.

Isso é um desperdício. O modelo está realizando trabalho pesado em 5.000 tokens que não mudaram absolutamente nada.

Isso gera dois problemas reais:

- **É lento.** Processar 5.000 tokens repetidas vezes adiciona atraso antes que o usuário veja uma resposta.
- **É caro.** Pagamos com base na quantidade de tokens que o modelo processa. Reprocessar os mesmos 5.000 tokens todas as vezes significa pagar pelo mesmo trabalho indefinidamente.

Esse problema se torna muito maior em aplicações reais. Pense em instruções de sistema extensas, documentos grandes e diversos exemplos que enviamos em cada requisição. Enviamos o mesmo grande bloco de texto repetidamente, e o modelo continua refazendo o mesmo trabalho.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você atue hoje, com dedicação você pode migrar para estas funções:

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

É exatamente aqui que o Prompt Caching entra em ação para resolver o problema.

## A ideia central por trás do Prompt Caching

Vamos entender a ideia central passo a passo.

Aprendemos que, durante o prefill, o modelo constrói o KV Cache, que é o conjunto de anotações internas de cada token. O Prompt Caching dá um passo simples, mas poderoso.

**A ideia é salvar o KV Cache de uma parte fixa e repetida do prompt. Na próxima requisição que começar com essa mesma parte, o modelo carrega o KV Cache salvo e continua dali em diante, pulando a recomputação.**

Vamos acompanhar isso com o nosso exemplo.

**Passo 1:** Um usuário envia a primeira pergunta. O prompt contém os 5.000 tokens de instruções e documento, seguidos pela pergunta de 50 tokens. O modelo faz o prefill em todos os 5.050 tokens e constrói o KV Cache. Enquanto faz isso, ele salva o KV Cache referente aos primeiros 5.000 tokens, porque marcamos esse trecho para ser armazenado em cache.

**Passo 2:** Um novo usuário envia uma pergunta diferente. O prompt contém os mesmos 5.000 tokens de instruções e documento, seguidos por uma nova pergunta de 50 tokens. Agora, em vez de refazer o processamento dos primeiros 5.000 tokens, o modelo carrega o KV Cache salvo para eles. Ele só executa processamento novo para a nova pergunta de 50 tokens.

Ou seja, o modelo saltou direto para onde a parte em cache terminava e continuou a partir daquele ponto. Ele não desperdiçou tempo nos 5.000 tokens que já havia compreendido.

Veja um diagrama simples para deixar isso claro:

```text
SEM prompt caching (em toda requisição):

[ 5.000 tokens: instruções + documento ]  +  [ 50 tokens: pergunta ]
        processa tudo isso de novo               processa isto
        (lento, caro, repetitivo)               (trabalho novo)

COM prompt caching (após a primeira requisição):

[ 5.000 tokens: instruções + documento ]  +  [ 50 tokens: pergunta ]
       carrega do cache (rápido, barato)         processa isto
       pula o trabalho pesado                   (trabalho novo)
```

O problema está resolvido. Agora o modelo realiza o trabalho pesado na parte repetida apenas uma vez.

Para se aprofundar no funcionamento interno de LLMs e no KV Cache, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## A regra do prefixo exato

Agora, há uma regra muito importante que precisamos compreender, pois a maioria dos erros acontece aqui.

**O Prompt Caching funciona sobre um prefixo correspondente. A parte em cache precisa estar no início do prompt e deve coincidir exatamente, caractere por caractere.**

Vamos entender a palavra **prefixo**. Um prefixo é a parte inicial de algo. No nosso caso, a parte em cache é o começo do prompt — o trecho que vem antes da pergunta do usuário.

O modelo só consegue reutilizar o cache enquanto o início do novo prompt for exatamente idêntico ao início do prompt armazenado em cache. No exato momento em que o texto diverge, o cache deixa de ser útil daquele ponto em diante.

Podemos visualizar isso da seguinte forma:

```text
Prompt em cache:  Você é um agente educado. O prazo de troca é de 30 dias.
Novo prompt:      Você é um agente educado. O prazo de troca é de 45 dias.
                  |------------- coincide exatamente -------------|
                                   lido do cache
                                                                  ^ diverge daqui, então este trecho é refeito
```

Aqui, podemos notar que os dois prompts são iguais até determinado ponto, de modo que essa parte frontal idêntica é lida do cache. A partir do primeiríssimo token diferente, o prefixo deixa de coincidir, então o modelo precisa refazer o trabalho para tudo o que vier depois daquele ponto.

Aqui está o detalhe com o qual devemos ter extremo cuidado:

**Se um único caractere mudar logo no início do prompt, o cache é invalidado para tudo o que vier após essa mudança.**

Vamos entender o motivo com um exemplo. Suponha que bem no topo das nossas instruções adicionemos uma linha como `"A data de hoje é 2026-06-07."`. Essa linha muda todos os dias. Como ela fica logo no começo do prompt, o prefixo passa a ser diferente a cada dia. Assim, o cache construído ontem não pode ser reaproveitado hoje. O modelo tem que refazer todo o trabalho.

Esse é um erro muito comum. Acabamos colocando acidentalmente algo variável — como a data atual, um ID aleatório ou o nome do usuário — perto do topo do prompt. E esse pequeno detalhe dinâmico quebra silenciosamente o cache inteiro.

Portanto, a regra para memorizar é simples:

**Coloque a parte estável primeiro e deixe a parte variável por último.**

Se o começo do prompt permanecer igual, o cache continuará funcionando. Se o começo mudar constantemente, o cache será inútil. Não se preocupe: veremos exatamente quais partes manter estáveis e onde posicioná-las daqui a pouco.

## Escrita em cache (cache write) vs leitura em cache (cache read) e TTL

Agora, vamos entender dois termos simples: escrita em cache (*cache write*) e leitura em cache (*cache read*).

**Uma escrita em cache acontece na primeira vez.** É quando o modelo processa a parte repetida e salva seu KV Cache. Estamos gravando o resultado no cache pela primeira vez.

**Uma leitura em cache acontece depois disso.** É quando uma requisição posterior reutiliza o KV Cache salvo em vez de recalculá-lo. Estamos lendo diretamente do cache.

Vamos conectar isso aos custos, porque é aqui que o tema fica ainda mais interessante.

Uma escrita em cache custa um pouco mais do que o processamento normal, pois o modelo precisa realizar o trabalho e também armazenar o resultado. Como ordem de grandeza, a escrita em cache custa cerca de 1,25 vez o preço normal daquela parte.

Por outro lado, a leitura em cache é muito barata. Ler do cache custa apenas cerca de um décimo do preço normal. Isso representa aproximadamente 90% de economia sobre a parte repetida.

Portanto, a primeira requisição paga um pequeno custo adicional para gravar o cache. Todas as requisições seguintes pagam muito menos porque apenas leem do cache. Quanto mais reutilizamos o cache, mais economizamos.

O fluxo se parece com o seguinte:

```text
Requisição 1  -->  processa a parte estável  -->  salva    (ESCRITA no cache, custo ~1,25x)
                                                    |
                                                    v
                                             +-------------+
                                             |    cache    |
                                             +-------------+
                                                 ^  ^  ^
Requisição 2 ------------------------------------+  |  |   (LEITURA do cache, custo ~0,1x)
Requisição 3 ---------------------------------------+  |   (LEITURA do cache, custo ~0,1x)
Requisição 4 ------------------------------------------+   (LEITURA do cache, custo ~0,1x)
```

Aqui, podemos observar que somente a primeira requisição faz o trabalho pesado e grava o resultado no cache. Todas as requisições posteriores que começam com a mesma parte estável simplesmente leem do cache, motivo pelo qual cada uma custa muito menos do que refazer tudo do zero.

Agora, a próxima pergunta é: o cache permanece ativo para sempre? A resposta é não.

O cache possui um **TTL**, sigla para **time to live** (tempo de vida). Em palavras simples, o TTL é por quanto tempo o cache permanece vivo antes de expirar e ser removido.

Um TTL padrão bastante comum é de 5 minutos. Também existe a opção de um TTL mais longo, como 1 hora. Veja o que o TTL significa na prática:

- Se uma nova requisição com o mesmo prefixo chegar dentro da janela de TTL, ela poderá ler do cache.
- Se nenhuma requisição chegar dentro da janela de TTL, o cache expira. A próxima requisição precisará fazer uma nova escrita em cache do zero.

Por isso, o Prompt Caching ajuda muito mais quando várias requisições compartilham o mesmo início e chegam próximas umas das outras no tempo.

**Nota:** Um TTL mais longo mantém o cache ativo por mais tempo, o que é útil quando as requisições são mais espaçadas, mas a escrita em cache para um TTL maior custa um pouco mais caro. Assim, escolhemos o TTL de acordo com o nosso caso de uso.

## O que devemos colocar no cache

Já sabemos que o cache funciona sobre o início estável do prompt. Então, a pergunta natural é: o que exatamente devemos colocar ali?

A resposta é simples. Colocamos primeiro as partes que permanecem iguais ao longo de várias requisições e deixamos por último as partes que mudam.

Veja as partes ideais para colocar no cache, já que geralmente não mudam:

- **Instruções do sistema (System instructions).** Descrevem como o modelo deve se comportar, por exemplo: "Você é um atendente de suporte educado." Elas permanecem idênticas para todos os usuários.
- **Documentos grandes.** Por exemplo, nossa política completa de devolução, um manual de produto ou um artigo de base de conhecimento. São textos longos e repetidos, então colocá-los em cache gera grande economia.
- **Definições de ferramentas (Tool definitions).** Quando permitimos que o modelo utilize ferramentas, descrevemos cada uma delas para ele. Essas descrições normalmente são fixas.
- **Exemplos few-shot.** São perguntas e respostas de exemplo que fornecemos ao modelo para que ele aprenda o estilo que desejamos. O termo "few-shot" significa simplesmente dar alguns exemplos ao modelo para guiá-lo. Esses exemplos são sempre os mesmos.

E aqui está a parte que muda e precisa vir por último:

- **A pergunta ou mensagem real do usuário.** Ela é diferente a cada requisição, por isso deve ficar bem no final, depois de todas as partes em cache.

Vamos visualizar essa ordem com um diagrama simples:

```text
ORDEM DE UM PROMPT BEM PROJETADO

  PRIMEIRO ->  Definições de ferramentas  |
               Instruções do sistema      |  parte estável: coloque em cache
               Documentos grandes         |
               Exemplos few-shot          |

  ÚLTIMO   ->  Pergunta do usuário           parte variável: não coloque em cache
```

Essa ordem é todo o segredo. O bloco estável fica na frente e vai para o cache. A pergunta variável fica no final e não invalida o cache.

Pronto: agora sabemos exatamente o que colocar no cache e onde posicionar cada elemento.

Decidir o que entra no prompt e em qual ordem é uma disciplina própria. Temos um artigo detalhado sobre [Engenharia de Contexto (Context Engineering)](/blog/engenharia-de-contexto-context-engineering) que aborda esse tema em profundidade.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Os benefícios do Prompt Caching

Vamos reunir rapidamente os benefícios, pois são eles o motivo pelo qual utilizamos essa técnica:

- **Menor latência.** Latência significa o tempo de espera antes que o usuário receba uma resposta. Como o modelo pula o reprocessamento da parte repetida, ele começa a responder mais rápido.
- **Menor custo.** Tokens em cache são lidos a uma tarifa muito mais barata, cerca de um décimo do preço normal. Quando enviamos o mesmo grande bloco de texto repetidas vezes, essa economia acumulada faz uma enorme diferença.

Em palavras simples, o Prompt Caching torna nossa aplicação mais rápida e mais barata ao mesmo tempo, sem alterar a qualidade das respostas. O modelo continua enxergando o prompt completo. Ele apenas evita refazer um trabalho que já realizou.

Essa é a beleza do Prompt Caching.

## Prompt Caching no mundo real

Agora, vamos ver onde o Prompt Caching é utilizado em sistemas reais.

Os principais provedores de IA oferecem Prompt Caching como um recurso nativo. Por exemplo, a Anthropic, empresa por trás do Claude, e a OpenAI, empresa por trás dos modelos GPT, suportam Prompt Caching. Nós simplesmente marcamos a parte estável do nosso prompt para ser armazenada em cache, ou seguimos o roteamento automático de prefixo do provedor, e ele cuida do salvamento e do reaproveitamento para nós. Também podemos inspecionar a resposta da API para verificar quantos tokens foram gravados no cache e quantos foram lidos dele, tendo certeza absoluta de que o cache está realmente funcionando.

O Prompt Caching é especialmente poderoso em dois tipos de sistemas.

O primeiro é o **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)**. RAG é a sigla para Retrieval-Augmented Generation (Geração Aumentada por Recuperação). Em palavras simples, trata-se de um sistema no qual primeiro buscamos alguns documentos relevantes e depois os enviamos ao modelo junto com a pergunta do usuário. Esses documentos recuperados e as instruções fixas costumam ser extensos e se repetir entre requisições. Armazenar em cache as instruções estáveis e qualquer texto reenviado reduz drasticamente tanto o custo quanto o atraso. Esse mesmo truque torna viável financeiramente o [Contextual Retrieval](/blog/contextual-retrieval-como-funciona), técnica em que enviamos o mesmo documento completo ao modelo uma vez para cada chunk a fim de redigir uma nota curta de contexto para aquele trecho. Mais cedo nesse mesmo pipeline, os próprios embeddings dos documentos também podem ser cacheados — e temos um artigo detalhado sobre [como funciona um Cache de Embeddings](/blog/cache-de-embeddings-como-funciona) explicando como isso evita recalculá-los a cada consulta.

O segundo caso são os **sistemas de agentes**. Um [agente](/blog/o-que-e-agente-de-ia-como-funciona) é um programa de IA que executa uma tarefa passo a passo, frequentemente chamando ferramentas e realizando múltiplos turnos até concluir um trabalho. Em um sistema de agentes, o mesmo grande bloco de instruções, definições de ferramentas e histórico anterior é enviado a cada novo passo. Como podem existir dezenas de passos, o mesmo início é reutilizado uma quantidade imensa de vezes. Esse é exatamente o cenário onde o Prompt Caching mais brilha, pois o prefixo em cache é lido repetidamente.

Servir esses prefixos repetidos em larga escala é papel do motor de inferência, e temos um artigo detalhado sobre [vLLM](/blog/como-funciona-vllm) que explica passo a passo como ele compartilha prefixos idênticos entre requisições. Outro motor de inferência, o [SGLang](/blog/como-funciona-sglang), faz o mesmo utilizando uma árvore radix (*radix tree*) que encontra prefixos compartilhados com precisão ainda maior. O [TensorRT-LLM](/blog/como-funciona-tensorrt-llm), da NVIDIA, também implementa essa estratégia sob o nome de *prefix reuse* (reuso de prefixo).

Portanto, em qualquer lugar onde continuamos enviando o mesmo início volumoso de prompt, o Prompt Caching nos ajuda enormemente.

Se quisermos mergulhar fundo em RAG, Bancos de Dados Vetoriais e Agentes de IA, temos um programa completo sobre isso — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

É assim que o Prompt Caching funciona. Salvamos o trabalho interno do modelo para um início fixo e repetido do prompt, mantemos esse início exatamente igual posicionando-o primeiro e, em seguida, o reutilizamos repetidas vezes para obter respostas mais rápidas e econômicas.

## Perguntas Frequentes

### Qual é a diferença entre prompt caching e cache semântico (semantic caching)?

O Prompt Caching reutiliza o trabalho interno do modelo — o KV Cache — referente ao início repetido de um prompt. O modelo ainda lê a parte nova e escreve uma resposta inédita. Já o cache semântico reutiliza a resposta final pronta sempre que uma nova pergunta significa a mesma coisa, mesmo que as palavras sejam diferentes.

### O prompt caching altera a qualidade das respostas?

Não. O Prompt Caching torna nossa aplicação mais rápida e barata sem mudar em nada a qualidade das respostas. O modelo continua vendo o prompt inteiro; ele apenas evita refazer o processamento da parte repetida que já calculou antes.

### Por que nosso cache de prompt não está tendo nenhum acerto (cache hit)?

Um motivo muito comum é a presença de algo variável perto do topo do prompt, como a data atual, um ID aleatório ou o nome do usuário. A parte em cache precisa coincidir exatamente, caractere por caractere, de modo que uma única alteração logo no início quebra o cache para tudo o que vem depois dela. Devemos colocar a parte estável primeiro e a parte que muda por último.

### O prompt caching é sempre mais barato?

Não na primeira requisição. Uma escrita em cache (*cache write*) custa um pouco mais do que o processamento normal, cerca de 1,25 vez o preço padrão. A economia vem nas leituras subsequentes (*cache reads*), que custam cerca de um décimo do valor normal. Portanto, o cache compensa quando várias requisições compartilham o mesmo início e chegam dentro da janela de TTL.

### Como sabemos se o prompt caching está realmente funcionando?

Podemos verificar a resposta retornada pelo provedor da API. Ela informa quantos tokens foram gravados no cache e quantos foram lidos dele. Se as requisições seguintes mostrarem tokens lidos do cache, o cache está funcionando perfeitamente.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-prompt-caching-work).
