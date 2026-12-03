---
title: "Avaliação de LLMs (Evals): métricas, benchmarks e métodos práticos"
description: "Avaliação de LLMs é o processo de medir o desempenho de modelos de linguagem nas tarefas esperadas usando métricas automáticas, benchmarks e juízes."
slug: avaliacao-de-llms-metricas-benchmarks
author: Matheus Costa
categories: "Avaliação & Observabilidade"
image: /assets/images/posts/2026/12/fde/llm-evaluation.webp
imageCaption: "Visão geral dos métodos de avaliação de LLMs combinando métricas automáticas, benchmarks, avaliação humana e LLM como juiz."
comments: true
---

A Avaliação de LLMs (LLM Evaluation ou Evals) é o processo de medir o quão bem um Large Language Model (Modelo de Linguagem Grande) se sai nas tarefas que esperamos que ele execute. Verificamos se suas saídas são corretas, úteis, seguras e adequadas para o nosso caso de uso.

Neste artigo, vamos aprender sobre Avaliação de LLMs. Vamos entender o que é, por que precisamos dela, os principais tipos de avaliação, as métricas automáticas e os benchmarks que podemos usar, a avaliação humana, o método LLM as a Judge (LLM como juiz), a avaliação específica de tarefa e de segurança, os desafios comuns e as boas práticas a seguir.

Vamos abordar os seguintes tópicos:

- O que é Avaliação de LLMs?
- Por que precisamos de Avaliação de LLMs?
- Tipos de Avaliação de LLMs
- Métricas Automáticas
- Benchmarks
- Avaliação Humana
- LLM as a Judge (LLM como Juiz)
- Avaliação Específica de Tarefa
- Avaliação de Segurança e Red-Teaming
- Desafios na Avaliação de LLMs
- Boas Práticas
- Quando usar cada método

## O que é Avaliação de LLMs?

**A Avaliação de LLMs é o processo de medir o quão bem um Large Language Model se sai nas tarefas que esperamos que ele execute.**

Em palavras simples, fornecemos algumas entradas ao modelo, analisamos as saídas e verificamos se elas são corretas, úteis, seguras e proveitosas. É assim que decidimos se um modelo é bom o suficiente para o nosso caso de uso.

Digamos que construímos um chatbot usando um LLM. Agora surge a pergunta: como sabemos se o nosso chatbot é realmente bom? Ele está dando respostas corretas? É educado? É seguro? Está melhor do que a versão anterior que tínhamos na semana passada? Para responder a todas essas perguntas, precisamos da Avaliação de LLMs.

## Por que precisamos de Avaliação de LLMs?

Os LLMs são muito poderosos, mas não são perfeitos. Eles podem cometer erros. Podem fornecer informações erradas. Podem soar muito confiantes mesmo quando estão errados. Isso é chamado de **[alucinação](/blog/por-que-llms-alucinam-explicacao-tokens)**, quando o modelo inventa fatos que não são verdadeiros. Eles também podem produzir conteúdo prejudicial ou enviesado.

Portanto, antes de entregar um LLM aos nossos usuários, precisamos saber como ele se comporta. E, depois de colocá-lo em produção, precisamos continuar verificando para garantir que ele não piore ao longo do tempo.

Estes são os principais motivos pelos quais precisamos de Avaliação de LLMs:

- Comparar modelos diferentes e escolher o melhor para o nosso caso de uso.
- Comparar versões diferentes do mesmo modelo após [fine-tuning](/blog/como-funciona-fine-tuning-llms) ou alterações de prompt.
- Encontrar pontos fracos onde o modelo falha para que possamos corrigi-los.
- Garantir que o modelo seja seguro e não produza conteúdo prejudicial.
- Acompanhar a qualidade ao longo do tempo, para sabermos se o modelo está melhorando ou piorando.
- Construir confiança com nossos usuários, nossa equipe e nossos stakeholders.

Sem avaliação, estamos apenas chutando. E chutar não é uma boa ideia quando usuários reais dependem do nosso produto.

## Tipos de Avaliação de LLMs

Existem quatro tipos principais de Avaliação de LLMs. Vamos aprender sobre cada um deles em detalhes.

- **Métricas Automáticas** - Usamos fórmulas para pontuar a saída do modelo em comparação com uma resposta de referência.
- **Benchmarks** - Testamos o modelo em conjuntos de dados padrão que toda a comunidade utiliza.
- **Avaliação Humana** - Pedimos a pessoas reais que leiam as saídas e as avaliem.
- **LLM as a Judge (LLM como Juiz)** - Usamos outro LLM para pontuar as saídas.

Cada um desses métodos tem seus próprios pontos fortes e fracos. Em projetos reais, geralmente combinamos mais de um deles.

Além desses quatro métodos centrais, há duas áreas transversais que também abordaremos mais adiante neste artigo: **Avaliação Específica de Tarefa** e **Avaliação de Segurança**. Elas não são métodos separados; na prática, reutilizam os quatro métodos acima.

Agora, vamos discutir cada um deles.

## Métricas Automáticas

**Métricas Automáticas são fórmulas simples que comparam a saída do modelo com uma resposta de referência e nos dão uma pontuação.**

A melhor maneira de aprender isso é com um exemplo. Suponha que pedimos ao modelo para traduzir uma frase do inglês para o francês. Já temos a tradução correta em francês escrita por um humano. O modelo gera sua própria tradução em francês. Agora, queremos saber o quão próxima a tradução do modelo está da tradução humana. É aqui que entram as métricas automáticas.

Estas são as mais comuns:

**BLEU**

O BLEU é usado principalmente em tarefas de tradução. É uma métrica baseada em precisão. Ela pergunta: que fração de pequenos grupos de palavras (chamados n-gramas) na saída do modelo também aparece na resposta de referência? Uma pontuação BLEU mais alta significa que a saída do modelo está mais próxima da referência. Por exemplo, se a referência for "The cat sat on the mat" e o modelo disser "The cat sat on the mat", o BLEU é muito alto. Se o modelo disser "A feline rested on the rug", o BLEU é baixo, mesmo que o significado seja o mesmo.

**ROUGE**

O ROUGE é usado principalmente em tarefas de sumarização. Ele pergunta: que fração dos n-gramas do resumo de referência está coberta pelo resumo gerado pelo modelo? Assim como no BLEU, quanto maior a pontuação, melhor.

**BERTScore**

O BERTScore usa embeddings contextuais para comparar o significado da saída do modelo com a referência. Assim, mesmo que as palavras sejam diferentes, se o significado for próximo, a pontuação é alta. Voltando ao nosso exemplo anterior, "A feline rested on the rug" teria uma pontuação alta em comparação com "The cat sat on the mat", porque o significado é quase o mesmo. Isso torna o BERTScore muito melhor que o BLEU para tarefas em que a formulação pode variar bastante.

**METEOR**

O METEOR é outra métrica que aprimora o BLEU ao lidar com sinônimos, radicalização (stemming) e ordem das palavras. Ele fica no meio do caminho entre a correspondência puramente superficial e a correspondência semântica completa.

**Perplexity (Perplexidade)**

A [Perplexity](https://outcomeschool.com/blog/perplexity-in-language-models) mede o quão bem o modelo prevê o próximo token. Uma perplexidade menor significa que o modelo atribui uma [probabilidade mais alta ao próximo token real](/blog/logprobs-em-llms) nos dados de teste. Essa métrica é usada principalmente durante o treinamento do modelo para acompanhar se ele está aprendendo.

**Exact Match (Correspondência Exata)**

O Exact Match é a métrica mais simples. A pontuação é 1 se a saída do modelo for exatamente igual à resposta de referência, e 0 caso contrário. Isso é útil para tarefas como problemas matemáticos ou perguntas factuais curtas.

**Observação:** Na avaliação moderna de LLMs, métricas baseadas em referência como BLEU e ROUGE são usadas principalmente em artigos científicos e pipelines de tradução. Para aplicações de LLM em produção, geralmente confiamos em LLM as a Judge ou avaliação específica de tarefa, que veremos em breve.

**Vantagens:**

- Rápidas e baratas de executar.
- Podemos executá-las em escala sobre milhões de exemplos.
- As pontuações são reproduzíveis: a mesma entrada gera sempre a mesma pontuação.

**Desvantagens:**

- Verificam apenas similaridade superficial; não compreendem significado.
- Um modelo pode dar uma resposta perfeita usando palavras diferentes e ainda assim receber uma pontuação baixa.
- Não funcionam bem para tarefas abertas, como escrita criativa ou conversação.

**Planejando sua transição para a área de IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com esforço, você pode migrar para estes cargos:

- Engenheiro de IA (AI Engineer)
- Forward Deployed Engineer
- Engenheiro de Agentes de IA (AI Agent Engineer)
- Harness Engineer
- Engenheiro de IA de Voz (Voice AI Engineer)
- Arquiteto de IA (AI Architect)
- Engenheiro de LLM (LLM Engineer)
- Engenheiro de Inferência de LLM (LLM Inference Engineer)
- Engenheiro de IA Generativa (Gen AI Engineer)
- Engenheiro de MLOps (MLOps Engineer)
- Engenheiro de ML (ML Engineer)
- Engenheiro de Deep Learning (Deep Learning Engineer)

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

Isso foi tudo sobre Métricas Automáticas. Agora, vamos aprender sobre Benchmarks.

## Benchmarks

**Benchmarks são conjuntos de dados padrão que toda a comunidade de pesquisa usa para testar LLMs.**

Quando um novo LLM é lançado, a equipe responsável geralmente publica pontuações em benchmarks populares. Isso nos ajuda a compará-lo com outros modelos de forma justa.

Benchmarks diferentes testam habilidades diferentes. Vamos agrupá-los por categoria para sabermos para que serve cada um.

**Conhecimento Geral**

- **MMLU** - Testa conhecimento geral em 57 disciplinas, como história, direito, matemática e medicina, usando questões de múltipla escolha.
- **MMLU-Pro** - Uma versão mais difícil do MMLU com 10 alternativas de resposta e exigência de [raciocínio em cadeia (chain-of-thought)](/blog/chain-of-thought-prompting-cot).

**Raciocínio de Senso Comum**

- **HellaSwag** - O modelo precisa escolher o final mais provável para uma história curta.

**Programação**

- **HumanEval** - Testa capacidade de programação com problemas simples de escrita de funções.
- **SWE-bench Verified** - Issues reais do GitHub de projetos open-source. Testa se um modelo consegue resolver problemas reais de engenharia de software.
- **LiveCodeBench** - Um benchmark de programação que usa problemas publicados após a data de corte de treinamento do modelo, sendo resistente à contaminação.

**Matemática**

- **GSM8K** - Problemas matemáticos em formato de enunciado no nível do ensino fundamental.
- **MATH** - Problemas matemáticos mais difíceis em estilo de competição.
- **AIME** - Problemas de olimpíadas de matemática usados para avaliar raciocínio avançado.

**Raciocínio de Fronteira**

- **GPQA-Diamond** - Questões de ciências em nível de doutorado usadas para separar modelos com raciocínio forte dos modelos medianos.
- **Humanity's Last Exam (HLE)** - Mais de 3.000 questões de nível especialista em diversas áreas, usadas como um desafio difícil de fronteira.

**Seguimento de Instruções**

- **IFEval** - Testa o seguimento de instruções com restrições verificáveis, como "responda em exatamente 3 tópicos".

**Uso de Ferramentas**

- **BFCL (Berkeley Function-Calling Leaderboard)** - Testa o quão bem um modelo consegue usar ferramentas e chamar funções, sendo muito relevante para agentes.

**Contexto Longo**

- **RULER** - Testa a [janela de contexto efetiva](/blog/lost-in-the-middle-em-llms), o que é mais honesto do que o comprimento nominal de contexto anunciado pelo modelo.

**Veracidade**

- **TruthfulQA** - Testa se o modelo fornece respostas verdadeiras em vez de repetir crenças falsas comuns.

**Qualidade de Conversação**

- **Chatbot Arena (LMArena)** - Usuários reais conversam com dois modelos anônimos lado a lado e escolhem o melhor. Os modelos são então ranqueados usando uma pontuação Elo, assim como no xadrez.

Agora que vimos as categorias, precisamos entender três ideias importantes que determinam o quão útil um benchmark realmente é.

- **Saturação** - Com o tempo, os principais modelos passam a pontuar perto do teto em um benchmark. Quando todo modelo pontua muito alto, o benchmark deixa de separar o bom do excelente. Por isso, a comunidade de pesquisa continua criando benchmarks mais difíceis para substituí-los.
- **Contaminação de dados** - O modelo pode ter visto as questões de teste durante o treinamento, o que faz as pontuações parecerem mais altas do que realmente são. Benchmarks resistentes à contaminação tentam resolver isso usando problemas lançados após a data de corte do treinamento do modelo.
- **Barra de qualificação** - Benchmarks mais antigos ou mais fáceis não são inúteis. Eles se tornam uma verificação básica pela qual qualquer modelo sério precisa passar antes mesmo de olharmos para os mais difíceis.

**Vantagens:**

- Fácil de comparar modelos diferentes, pois todos usam o mesmo conjunto de dados.
- Cobre uma ampla variedade de habilidades.
- Apoiado pela comunidade de pesquisa.

**Desvantagens:**

- Uma pontuação alta em um benchmark nem sempre significa que o modelo funciona bem no nosso caso de uso específico.
- Um benchmark pode estar saturado, contaminado ou ambos, o que torna as pontuações enganosas.
- Benchmarks públicos raramente correspondem exatamente à tarefa que importa no nosso produto.

É assim que funcionam os Benchmarks. Agora, vamos passar para a Avaliação Humana.

Para se aprofundar em como avaliamos LLMs e Agentes, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Avaliação Humana

**Avaliação Humana é quando pessoas reais leem as saídas do modelo e as classificam.**

Este ainda é o padrão-ouro. Humanos conseguem julgar aspectos que fórmulas não conseguem, como tom, utilidade, criatividade e segurança.

Digamos que pedimos ao modelo para escrever um poema curto. Não existe uma única resposta correta aqui. Uma fórmula não consegue nos dizer se o poema é bom. Mas um leitor humano consegue.

Estas são as formas mais comuns de fazer avaliação humana:

- **Classificação em Escala Likert** - O avaliador humano dá uma nota de 1 a 5 para qualidade, utilidade ou segurança.
- **Comparação aos Pares (Pairwise Comparison)** - O avaliador vê duas saídas e escolhe a melhor. Isso é usado em ferramentas como o Chatbot Arena.
- **Anotação de Erros** - O avaliador marca os erros exatos na saída, para que saibamos onde o modelo falhou.

**Vantagens:**

- Humanos conseguem julgar significado, tom e qualidade.
- Funciona para tarefas abertas onde não há uma única resposta correta.
- Fornece insights profundos sobre onde o modelo falha.

**Desvantagens:**

- Muito lenta e cara.
- Pessoas diferentes podem dar notas diferentes para a mesma saída.
- Difícil de escalar para milhares ou milhões de exemplos.

Mais um ponto importante: essas mesmas comparações aos pares também são usadas para treinar modelos, não apenas para avaliá-los. Temos um artigo detalhado sobre [Decodificando o InstructGPT](https://outcomeschool.com/blog/decoding-instructgpt) que mostra como rankings humanos se transformam em um modelo de recompensa (reward model).

Isso foi tudo sobre Avaliação Humana. Agora, vamos aprender sobre LLM as a Judge.

## LLM as a Judge (LLM como Juiz)

**LLM as a Judge significa usar um LLM forte para pontuar as saídas de outro LLM.**

A avaliação humana é excelente, mas muito cara. Então, o método LLM as a Judge entra em cena para ajudar. Entregamos a um modelo poderoso — como um LLM de ponta — o prompt de entrada e a saída gerada, e pedimos que ele avalie essa saída.

Para facilitar o entendimento, vamos ver um exemplo. Suponha que queremos verificar se a resposta de um chatbot é útil e educada. Podemos escrever um prompt assim:

```text
Você é um avaliador especialista. Leia a pergunta do usuário e a resposta do assistente.
Avalie a resposta em uma escala de 1 a 5 quanto à utilidade e educação.
Forneça um breve motivo para a sua nota.

Pergunta do usuário: {question}
Resposta do assistente: {reply}
```

O LLM juiz lê o prompt e nos devolve uma pontuação e uma justificativa. Podemos então usar essa pontuação da mesma forma que usaríamos uma pontuação humana.

**Vantagens:**

- Muito mais barato e rápido do que a avaliação humana.
- Pode escalar para milhões de exemplos.
- Funciona bem para tarefas abertas onde fórmulas falham.

**Desvantagens:**

- O LLM juiz pode ter seus próprios vieses. Os mais conhecidos são:
  - **Viés de posição (Position bias)** - O juiz pode favorecer a primeira opção, ou às vezes a segunda, ao comparar duas respostas lado a lado.
  - **Viés de verbosidade (Verbosity bias)** - O juiz pode favorecer respostas mais longas, mesmo quando uma mais curta é melhor.
  - **Viés de autopreferência (Self-preference bias)** - O juiz pode favorecer saídas geradas pela sua própria família de modelos.
- O juiz não é perfeito e também pode cometer erros.
- Precisamos validar o juiz comparando suas notas com notas humanas em uma pequena amostra.

Se você quiser aprender mais sobre isso, temos um artigo dedicado sobre [LLM as a Judge](/blog/llm-as-a-judge-avaliacao-ia) que aprofunda esse tema.

É assim que funciona o LLM as a Judge. Agora, é hora de aprender sobre Avaliação Específica de Tarefa.

## Avaliação Específica de Tarefa

**A Avaliação Específica de Tarefa é uma camada construída sobre os quatro tipos que acabamos de aprender. Significa projetar nossa própria avaliação com base na tarefa exata que o nosso LLM está executando.**

Por baixo dos panos, a avaliação específica de tarefa geralmente usa métricas automáticas ou LLM as a Judge. Mas as perguntas que fazemos, as entradas que testamos e os critérios que pontuamos são todos escolhidos com base no nosso caso de uso específico.

Benchmarks gerais nos dizem como um modelo se sai na média. Porém, no nosso produto real, temos uma tarefa específica. A avaliação precisa corresponder a essa tarefa.

Vamos ver alguns casos comuns.

**RAG (Retrieval Augmented Generation)**

Em [RAG](/blog/como-funciona-rag-retrieval-augmented-generation), o modelo usa um documento recuperado para responder a uma pergunta. Portanto, precisamos verificar duas coisas: o sistema recuperou o documento certo e o modelo usou o documento corretamente para responder à pergunta?

O padrão aqui é o **modelo de quatro métricas do RAGAS**:

- **Context Precision (Precisão de Contexto)** - Dos [chunks](/blog/estrategias-de-chunking-para-rag) que recuperamos, quantos são realmente relevantes?
- **Context Recall (Revocação de Contexto)** - De todos os chunks relevantes no nosso corpus, quantos conseguimos recuperar?
- **Faithfulness / Groundedness (Fidelidade)** - A resposta final é sustentada pelo contexto recuperado ou o modelo inventou algo?
- **Answer Relevance (Relevância da Resposta)** - A resposta realmente endereça a pergunta do usuário?

Context Precision e Context Recall são as métricas clássicas de Precisão e Recall aplicadas à recuperação de informação. Temos um artigo detalhado sobre [Precisão vs Recall](/blog/precisao-vs-recall-machine-learning) que explica ambas em profundidade.

Existem frameworks populares que implementam essas métricas, como **RAGAS** e **DeepEval**. Não precisamos dominar todos eles agora, mas devemos saber que existem para sabermos o que buscar quando construirmos um sistema RAG real.

**Agentes**

Em sistemas de agentes, o modelo usa ferramentas e executa vários passos. Portanto, precisamos verificar:

- O agente escolheu a ferramenta certa?
- Ele passou os argumentos corretos?
- Ele concluiu a tarefa?
- Quantos passos ele levou?

Dois benchmarks populares de agentes que vale a pena conhecer:

- **τ-bench (tau-bench)** - Avalia agentes em ambientes realistas de atendimento ao cliente.
- **SWE-bench Verified** - Específico para agentes de programação, baseado em issues reais do GitHub.

Outros nomes que encontraremos são **GAIA** para tarefas de assistentes gerais, **WebArena** para agentes de navegador e **BFCL** para precisão de [function calling](/blog/function-calling-em-llms-como-funciona).

**Geração de Código**

Para geração de código, executamos o código gerado contra casos de teste. Se os testes passarem, o código está correto. Isso é muito melhor do que apenas comparar o texto do código.

**Chatbots de Suporte ao Cliente**

Para chatbots, verificamos aspectos como: o bot respondeu à pergunta, a resposta foi educada, ele seguiu as diretrizes da marca e escalou para um humano quando necessário?

Dessa forma, podemos usar a Avaliação Específica de Tarefa para resolver qualquer problema de maneira muito simples.

Se quisermos nos aprofundar em RAG, Bancos de Dados Vetoriais, uso de ferramentas em Agentes e Sistemas Multiagente, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Avaliação de Segurança e Red-Teaming

**A Avaliação de Segurança é uma categoria própria, na qual testamos o modelo contra entradas adversariais e prejudiciais.**

Até agora, focamos em saber se o modelo fornece respostas corretas e úteis. Mas há mais uma pergunta crucial: o modelo é seguro?

Na avaliação de segurança, fazemos red-teaming no modelo com prompts adversariais. Tentamos [jailbreaks](/blog/jailbreaking-em-llms-seguranca), [prompt injections](/blog/prompt-injection-em-llms-defesa) e solicitações prejudiciais. Verificamos se o modelo recusa corretamente, se vaza dados sensíveis e se apresenta viés em tópicos delicados. Temos um artigo detalhado sobre [Como funcionam os guardrails em LLMs?](/blog/guardrails-em-llms-como-funcionam) que explica como essas verificações são aplicadas na entrada e na saída.

Estes são alguns benchmarks conhecidos de segurança:

- **HarmBench** - Testa o comportamento do modelo diante de solicitações prejudiciais e adversariais.
- **AdvBench** - Um conjunto padrão de prompts adversariais usado para atacar modelos.
- **TrustLLM** - Uma suíte ampla de avaliação que cobre veracidade, segurança, justiça, robustez, privacidade e ética.

Em produção, também executamos monitoramento contínuo de segurança no tráfego real, pois novos padrões de ataque surgem o tempo todo.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Desafios na Avaliação de LLMs

A Avaliação de LLMs é difícil. Estes são os principais desafios:

- **Saídas abertas** - Não existe uma única resposta correta para muitas tarefas, então fórmulas não funcionam bem. Por exemplo, existem mil maneiras de escrever uma boa resposta de e-mail, e nenhuma fórmula consegue pontuar todas elas corretamente.
- **Contaminação de dados** - O modelo pode ter visto os dados de teste durante o treinamento, o que torna as pontuações enganosas.
- **Custo** - A avaliação humana é cara, e executar grandes conjuntos de avaliação em LLMs poderosos também tem um custo elevado.
- **Viés no juiz** - Quando usamos LLM as a Judge, o juiz pode ter preferências próprias que não correspondem às dos usuários reais.
- **Deriva ao longo do tempo (Drift)** - O comportamento do modelo pode mudar após fine-tuning, atualizações de prompt ou até mesmo porque o provedor atualizou o modelo no backend. Portanto, precisamos continuar avaliando em produção, e não apenas antes do lançamento.
- **Casos extremos (Edge cases)** - O modelo pode funcionar bem na média, mas falhar gravemente em casos raros, porém importantes. Precisamos verificar esses cenários e adicioná-los ao nosso conjunto de avaliação.

Agora, a próxima grande pergunta é: como lidar com todos esses desafios? A resposta é seguir algumas boas práticas.

## Boas Práticas

Estas são as boas práticas fundamentais para Avaliação de LLMs:

- **Construa um conjunto de avaliação personalizado** - Não confie apenas em benchmarks públicos. Crie um conjunto de dados pequeno, mas de alta qualidade, que corresponda ao seu caso de uso real.
- **Combine vários métodos** - Use métricas automáticas para velocidade, LLM as a Judge para escala e avaliação humana para a verificação final.
- **Valide o juiz** - Ao usar LLM as a Judge, compare suas notas com notas humanas em uma pequena amostra para garantir que o juiz seja confiável.
- **Acompanhe ao longo do tempo** - Execute avaliações sempre que alterar o prompt, o modelo ou o sistema. Salve os resultados para conseguir enxergar tendências.
- **Cubra casos extremos** - Adicione exemplos difíceis, exemplos adversariais e exemplos de segurança ao seu conjunto de avaliação.
- **Mantenha humanos no circuito (Human-in-the-loop)** - Mesmo com avaliação automatizada, revise manualmente uma pequena amostra toda semana para capturar problemas que as métricas deixam passar.
- **Meça custo e latência também** - Qualidade não é a única coisa que importa. Também precisamos acompanhar o quão rápido o modelo responde e quanto custa cada chamada. Uma resposta perfeita que leva 30 segundos não é útil em um produto real.

Dessa forma, podemos usar a Avaliação de LLMs para resolver o desafio de saber se o nosso LLM é realmente bom.

## Quando usar cada método

Vamos organizar em uma tabela as diferenças entre os quatro métodos de avaliação para que você possa decidir qual usar com base no seu caso de uso.

| Método | Velocidade | Custo | Qualidade do Julgamento | Melhor Para |
| --- | --- | --- | --- | --- |
| Métricas Automáticas | Muito Rápido | Muito Baixo | Baixa | Tradução, sumarização, tarefas de resposta exata |
| Benchmarks | Rápido | Baixo | Média | Comparar modelos em nível de pesquisa |
| Avaliação Humana | Muito Lento | Muito Alto | Muito Alta | Verificação final de qualidade, tarefas abertas |
| LLM as a Judge | Rápido | Médio | Alta | Escalar avaliação para chat, RAG e agentes |

A Avaliação Específica de Tarefa e a Avaliação de Segurança não estão nesta tabela porque atuam sobre esses quatro métodos. Elas definem o que testar e, em seguida, utilizam esses métodos para executar os testes.

Em um produto real, normalmente combinamos os quatro. Usamos métricas automáticas durante o treinamento, benchmarks para seleção de modelos, LLM as a Judge para monitoramento diário e avaliação humana para a validação final antes do lançamento.

Dessa forma, podemos usar a Avaliação de LLMs para construir aplicações de LLM confiáveis, seguras e úteis para nossos usuários.

## Perguntas Frequentes

### Qual é a diferença entre BLEU e BERTScore?

O BLEU verifica a sobreposição de palavras, enquanto o BERTScore compara o significado. O BLEU pergunta qual fração de n-gramas na saída do modelo também aparece na referência, então "A feline rested on the rug" recebe uma pontuação baixa contra "The cat sat on the mat". O BERTScore usa embeddings contextuais, então o mesmo par recebe uma pontuação alta porque o significado é quase o mesmo.

### Uma pontuação alta em um benchmark significa que o modelo funcionará bem no nosso produto?

Não. Uma pontuação alta em um benchmark nem sempre significa que o modelo funciona bem no nosso caso de uso específico. Benchmarks públicos raramente correspondem exatamente à tarefa que nos interessa, e um benchmark pode estar saturado, contaminado ou ambos. Por isso, devemos construir um conjunto de avaliação pequeno, mas de alta qualidade, alinhado ao nosso caso de uso real.

### O que é contaminação de dados na avaliação de LLMs?

Contaminação de dados significa que o modelo pode ter visto as questões de teste durante o treinamento. Isso faz com que as pontuações pareçam mais altas do que realmente são. Benchmarks resistentes à contaminação tentam resolver isso usando problemas publicados após a data de corte de treinamento do modelo.

### Basta avaliar um LLM uma vez antes do lançamento?

Não. O comportamento do modelo pode mudar após fine-tuning, atualizações de prompt ou mesmo quando o provedor atualiza o modelo no backend. Portanto, precisamos continuar avaliando em produção, não apenas antes do lançamento. Executamos avaliações sempre que alteramos o prompt, o modelo ou o sistema, e salvamos os resultados para acompanhar tendências.

### Devemos medir apenas a qualidade das respostas?

Não. Qualidade não é a única coisa que importa. Também precisamos acompanhar o quão rápido o modelo responde e quanto custa cada chamada. Uma resposta perfeita que leva 30 segundos não é útil em um produto real.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/llm-evaluation).
