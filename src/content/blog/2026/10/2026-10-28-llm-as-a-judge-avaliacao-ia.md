---
title: "LLM-as-a-Judge: como usar modelos de linguagem para avaliar respostas em escala"
description: "LLM-as-a-Judge é a técnica em que usamos um modelo de linguagem para avaliar respostas de outro LLM segundo critérios claros, gerando nota e justificativa."
slug: llm-as-a-judge-avaliacao-ia
author: Matheus Costa
categories: "Avaliação & Observabilidade"
image: /assets/images/posts/2026/12/fde/llm-as-a-judge.webp
imageCaption: "Ilustração conceitual da técnica LLM-as-a-Judge avaliando respostas geradas por modelos de linguagem em escala."
comments: true
---

LLM-as-a-Judge é uma técnica em que utilizamos um grande modelo de linguagem (LLM) para avaliar a saída de outro grande modelo de linguagem. O LLM juiz lê a resposta, compara-a com os nossos critérios e atribui uma nota ou um veredito acompanhado de uma justificativa.

Neste artigo, vamos aprender o que é LLM-as-a-Judge. Também vamos ver como funciona, por que precisamos dessa abordagem e como podemos usá-la para avaliar as respostas de outros LLMs.

Vamos abordar os seguintes tópicos:

- O que é LLM-as-a-Judge?
- Por que precisamos de LLM-as-a-Judge?
- Como funciona o LLM-as-a-Judge?
- Tipos de LLM-as-a-Judge.
- Passos para construir um LLM Juiz.
- Um template de prompt para LLM-as-a-Judge.
- Avaliação com Chain-of-Thought (G-Eval).
- Vieses no LLM-as-a-Judge.
- Boas práticas para LLM-as-a-Judge.
- Casos de uso reais de LLM-as-a-Judge.

## O que é LLM-as-a-Judge?

**LLM-as-a-Judge** é uma técnica em que usamos um grande modelo de linguagem para avaliar a saída de outro grande modelo de linguagem. O LLM juiz lê a resposta, compara-a com os nossos critérios e fornece uma pontuação ou um veredito com uma justificativa.

Em palavras simples, **LLM-as-a-Judge = LLM + Juiz**. Estamos usando um LLM para julgar o trabalho de outro LLM.

Digamos que construímos um chatbot usando um LLM. O chatbot responde às perguntas dos usuários. Agora, queremos saber quão boas são essas respostas. Podemos pedir a um humano que leia cada resposta e dê uma nota. Mas isso é lento e caro. Em vez disso, podemos pedir a outro LLM que leia as respostas e as avalie para nós.

Essa é a ideia central do LLM-as-a-Judge.

O LLM juiz atua como um professor corrigindo a lição de casa de um aluno. O aluno é outro LLM. O professor lê a lição, compara com a resposta esperada e dá uma nota com feedback.

## Por que precisamos de LLM-as-a-Judge?

Antes de mergulhar em como funciona, precisamos entender o problema que essa técnica resolve.

Quando construímos uma aplicação usando LLMs, precisamos avaliar a qualidade das respostas. A saída de um LLM é texto aberto. Não existe uma única resposta correta. Duas respostas diferentes podem estar ambas corretas.

Vamos observar as formas tradicionais de [avaliar saídas de LLMs](/blog/avaliacao-de-llms-metricas-benchmarks) e os problemas de cada abordagem.

**Abordagem 1: Avaliação humana.**

Podemos pedir a humanos que leiam cada saída e a pontuem. Isso gera resultados de alta qualidade porque humanos entendem muito bem a linguagem. Porém, humanos são lentos, caros e se cansam. Eles não conseguem avaliar milhões de respostas todos os dias.

O problema dessa abordagem é que ela não escala. Vamos ver como a próxima abordagem tenta resolver isso.

**Abordagem 2: Métricas baseadas em regras como BLEU e ROUGE.**

Podemos usar métricas baseadas em regras que comparam a saída com uma resposta de referência palavra por palavra. Essas métricas são rápidas e baratas. No entanto, elas verificam apenas a sobreposição de palavras e ignoram o significado. Uma resposta pode estar correta usando palavras diferentes, e essas métricas atribuirão uma nota baixa a ela.

O problema dessa abordagem é que ela não compreende significado. Vamos ver como a próxima abordagem resolve essa questão.

**Abordagem 3: LLM-as-a-Judge.**

Usamos outro LLM para ler a saída e julgar sua qualidade. O LLM entende linguagem e compreende significado. Ele consegue comparar duas respostas mesmo que usem palavras diferentes. É rápido, barato em comparação com humanos e pode avaliar milhões de saídas todos os dias.

É aqui que o LLM-as-a-Judge entra em cena para resolver o problema.

Ele combina a qualidade da avaliação humana com a velocidade e a escala das métricas automatizadas. Essa é a beleza do LLM-as-a-Judge.

Mais um ponto importante a notar: estudos mostram que LLMs juízes fortes concordam com avaliadores humanos mais de 80% das vezes. Essa é aproximadamente a mesma taxa de concordância entre dois humanos avaliando a mesma tarefa. Portanto, um LLM Juiz bem construído é quase tão confiável quanto um avaliador humano, só que muito mais rápido e muito mais barato. Por esse motivo, o LLM-as-a-Judge se tornou o método padrão para avaliar aplicações com LLMs.

A questão mais profunda por trás de tudo isso é se uma tarefa possui ou não um verificador exato. Temos um artigo detalhado em [AI Is Only as Good as Our Definition of Done](https://outcomeschool.com/blog/ai-is-only-as-good-as-our-definition-of-done) que explica esse ponto em profundidade.

## Como funciona o LLM-as-a-Judge?

A melhor maneira de aprender é por meio de um exemplo.

Imagine que construímos um chatbot de suporte ao cliente. Um usuário faz uma pergunta e o chatbot entrega uma resposta. Queremos saber se a resposta é útil.

Veja passo a passo como o LLM-as-a-Judge funciona:

- **Passo 1:** Pegamos a pergunta do usuário e a resposta do chatbot.
- **Passo 2:** Escrevemos um prompt para o LLM juiz. O prompt diz ao juiz o que fazer, incluindo a pergunta, a resposta e as regras de avaliação.
- **Passo 3:** Enviamos esse prompt para o LLM juiz.
- **Passo 4:** O LLM juiz lê tudo e retorna uma nota com uma justificativa.
- **Passo 5:** Usamos essa nota para decidir se o nosso chatbot está fazendo um bom trabalho.

Um prompt simples para o juiz pode ser estruturado assim:

```text
Você é um avaliador especialista. Leia a pergunta do usuário e a resposta do assistente abaixo. Avalie a resposta em uma escala de 1 a 5 com base na utilidade.

Pergunta do usuário: Como redefino minha senha?

Resposta do assistente: Para redefinir sua senha, clique no link Esqueci minha senha na página de login. Digite seu endereço de e-mail. Você receberá um link de redefinição no seu e-mail.

Forneça sua nota como um número de 1 a 5. Dê também uma justificativa curta para a sua nota.
```

Aqui, entregamos ao juiz uma tarefa clara, juntamente com a pergunta, a resposta e a regra de pontuação.

O LLM juiz responderá de forma semelhante a esta:

```text
Nota: 5
Justificativa: A resposta é clara, passo a passo e aborda diretamente a pergunta do usuário. Ela informa exatamente o que o usuário deve fazer.
```

É assim que o LLM-as-a-Judge funciona.

Em um sistema real, esse juiz geralmente atua como uma etapa dentro de um fluxo maior, onde uma nota baixa devolve o trabalho para outra tentativa. Temos um artigo detalhado sobre [Graph Engineering](/blog/graph-engineering-em-ia) que explica como essas etapas são conectadas.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você atua hoje, com dedicação você pode migrar para funções como:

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Tipos de LLM-as-a-Judge

Existem quatro formas comuns de usar LLM-as-a-Judge. Vamos conhecer cada uma delas.

**Tipo 1: Pontuação de resposta única (Single answer scoring).**

Entregamos ao juiz uma única resposta e pedimos que ele a avalie em uma escala, por exemplo de 1 a 5 ou de 1 a 10. O juiz atribui uma nota com base nos nossos critérios.

Isso é útil quando queremos acompanhar a qualidade do nosso LLM ao longo do tempo, verificando se a nota média está subindo ou caindo.

**Tipo 2: Comparação pareada (Pairwise comparison).**

Entregamos ao juiz duas respostas para a mesma pergunta e pedimos que escolha a melhor. O juiz seleciona a Resposta A ou a Resposta B e apresenta uma justificativa.

Isso é útil quando estamos comparando dois modelos ou duas versões de um prompt e queremos saber qual apresenta melhor desempenho.

**Tipo 3: Avaliação baseada em referência (Reference-based evaluation).**

Entregamos ao juiz uma resposta gerada e uma resposta de referência. A resposta de referência é a resposta correta ou esperada. O juiz compara as duas e atribui uma nota conforme a proximidade de significado entre elas.

Isso é útil quando temos uma resposta gabarito (ground truth) e queremos verificar o quanto a saída do nosso LLM se aproxima desse gabarito.

**Tipo 4: Avaliação baseada em rubrica (Rubric-based evaluation).**

Entregamos ao juiz uma rubrica com múltiplos critérios. Para cada critério, o juiz atribui uma nota separada. Por exemplo, a rubrica pode conter precisão, utilidade, clareza e tom como critérios individuais. O juiz dá uma nota para cada um e uma nota geral ao final.

Isso é útil quando a qualidade não pode ser resumida a um único número. Uma boa resposta precisa ser correta, clara e educada ao mesmo tempo. A avaliação baseada em rubrica mostra exatamente onde a resposta é forte e onde é fraca. Esse é o tipo mais comum utilizado em produção hoje.

Agora que entendemos os tipos de LLM-as-a-Judge, vamos ver como construir um.

## Passos para construir um LLM Juiz

Agora vamos aprender a construir nosso próprio LLM Juiz passo a passo.

**Passo 1: Defina os critérios de avaliação.**

Primeiro, precisamos ter total clareza sobre o que queremos avaliar. Estamos avaliando utilidade? Precisão? Tom? Segurança? Devemos escrever esses critérios em linguagem simples.

Por exemplo, para um chatbot de suporte ao cliente, os critérios podem ser:

- A resposta está correta?
- A resposta está clara?
- A resposta é educada?

**Passo 2: Escolha o modelo juiz.**

Precisamos definir qual LLM atuará como nosso juiz. Em geral, usamos um modelo forte como GPT-5, Claude Opus 4.7 ou Gemini 3.1 Pro como juiz. O juiz deve ser pelo menos tão capaz quanto o modelo que estamos avaliando. Caso contrário, ele deixará passar erros.

Também podemos explorar modelos juízes open-source quando não queremos enviar nossos dados para uma API fechada como OpenAI ou Anthropic.

**Passo 3: Escreva o prompt do juiz.**

Escrevemos um prompt que informa ao juiz o que ele deve fazer. O prompt precisa incluir:

- A descrição da tarefa.
- A entrada do usuário.
- A saída do modelo a ser julgada.
- A escala de pontuação e as regras.
- O formato de saída desejado.

**Passo 4: Execute o juiz em uma amostra.**

Rodamos o juiz em uma pequena amostra de saídas. Lemos as notas e as justificativas fornecidas pelo juiz para verificar se ele está fazendo um bom trabalho.

**Passo 5: Compare com avaliações humanas.**

Pedimos a humanos que avaliem a mesma amostra. Comparamos as notas humanas com as notas do juiz. Se elas baterem de perto, nosso juiz está bom. Se não baterem, precisamos aprimorar o prompt do juiz.

**Passo 6: Itere e melhore.**

Com base nessa comparação, atualizamos o prompt do juiz. Adicionamos mais regras, fornecemos exemplos melhores e testamos novamente. Repetimos esse ciclo até que as notas do juiz correspondam às avaliações humanas.

**Passo 7: Use o juiz em escala.**

Assim que confiamos no juiz, podemos usá-lo para avaliar milhares ou milhões de respostas. Também podemos utilizá-lo para comparar diferentes modelos, diferentes prompts e diferentes versões da nossa aplicação.

Agora nosso LLM Juiz está pronto.

Para dominar Avaliação de LLMs e Agentes, LLM-as-a-Judge e Prompt Engineering, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Um template de prompt para LLM-as-a-Judge

Veja um template completo de prompt que podemos usar para LLM-as-a-Judge:

```text
Você é um avaliador especialista. Sua tarefa é avaliar a resposta fornecida por um assistente de IA para uma pergunta de um usuário.

Avalie a resposta com base nos seguintes critérios:

1. Precisão: A resposta está factualmente correta?
2. Utilidade: A resposta resolve o problema do usuário?
3. Clareza: A resposta é fácil de entender?

Pergunta do usuário:
{user_question}

Resposta do assistente:
{assistant_response}

Forneça sua avaliação no seguinte formato:

Nota de Precisão (1-5): <nota>
Nota de Utilidade (1-5): <nota>
Nota de Clareza (1-5): <nota>
Nota Geral (1-5): <nota>
Justificativa: <explicação curta para suas notas>

Seja justo e consistente. Baseie suas notas apenas na resposta fornecida acima.
```

Aqui construímos um prompt claro e estruturado. O LLM juiz conhece a tarefa, os critérios, a entrada e o formato de saída. Isso torna o juiz confiável e consistente.

## Avaliação com Chain-of-Thought (G-Eval)

O prompt básico que construímos até agora funciona bem, mas podemos torná-lo muito melhor. O truque é pedir ao juiz que pense primeiro e só depois atribua a nota. Essa técnica é chamada de **chain-of-thought judging** e também é conhecida como **G-Eval**.

Em palavras simples, **G-Eval = Gerar etapas de avaliação + Pontuar**. O juiz primeiro escreve as etapas que usará para avaliar, depois aplica essas etapas à resposta e só então entrega uma nota.

Vamos entender por que isso funciona.

Quando pedimos ao juiz para dar uma nota diretamente, ele escolhe um número rapidamente sem refletir muito. A pontuação costuma ser superficial. Porém, quando pedimos ao juiz que primeiro escreva as etapas de avaliação, ele desacelera, lê a resposta com mais atenção e aplica cada etapa uma por uma. A nota final se torna muito mais confiável.

Um prompt no estilo G-Eval pode ser estruturado assim:

```text
Você é um avaliador especialista. Sua tarefa é avaliar a resposta abaixo.

Critério: Utilidade

Passo 1: Escreva as etapas de avaliação que você usará para verificar se a resposta é útil. Pense com cuidado.
Passo 2: Aplique cada etapa à resposta uma por uma. Escreva seu raciocínio para cada etapa.
Passo 3: Com base no seu raciocínio, atribua uma nota final de 1 a 5.

Pergunta do usuário:
{user_question}

Resposta do assistente:
{assistant_response}

Agora, siga o Passo 1, o Passo 2 e o Passo 3 em ordem.
```

Aqui pedimos ao juiz que pense antes de pontuar. O juiz primeiro monta seu próprio checklist, depois o aplica e, por fim, atribui a nota. Essa é a mesma ideia de [chain-of-thought prompting](/blog/chain-of-thought-prompting-cot), aplicada à avaliação.

**Observação:** O G-Eval proporciona uma concordância muito maior com avaliações humanas do que o prompt básico de pontuação. Se queremos um juiz confiável, devemos usar avaliação com chain-of-thought.

Se você quiser se aprofundar em Chain of Thought (CoT) Prompting, Prompt Engineering e LLM-as-a-Judge, temos um programa completo sobre o tema — confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Vieses no LLM-as-a-Judge

LLM-as-a-Judge é poderoso, mas não é perfeito. O LLM juiz pode apresentar vieses. Precisamos compreender esses vieses para conseguir lidar com eles da maneira correta.

**Viés de estilo (Style bias).**

Este é o viés mais dominante nos LLMs juízes atualmente. O juiz frequentemente prefere um determinado estilo de escrita — por exemplo, listas com marcadores em vez de parágrafos, ou tom formal em vez de tom casual. Essa preferência de estilo pode ser muito forte e sobrepor a qualidade real da resposta. O juiz recompensa a aparência da resposta, não apenas o conteúdo. Por isso, devemos dizer explicitamente no prompt qual estilo é esperado para o nosso caso de uso.

**Viés de posição (Position bias).**

Quando pedimos ao juiz para escolher entre a Resposta A e a Resposta B, ele frequentemente prefere a resposta que aparece primeiro. Isso se chama viés de posição. Para corrigir isso, podemos inverter a ordem e executar o juiz duas vezes, tirando a média dos dois resultados.

**Viés de verbosidade (Verbosity bias).**

O juiz costuma preferir respostas mais longas, mesmo quando a resposta mais curta é melhor. Ele vê mais palavras e assume que a resposta é mais detalhada. Para corrigir isso, devemos instruir o juiz no prompt a não favorecer respostas mais longas.

**Viés de autopreferência (Self-preference bias).**

Esse viés aparece no momento da avaliação. Quando o juiz é solicitado a comparar duas respostas, ele dá uma nota maior à resposta gerada por ele mesmo ou por um modelo da sua própria família. Por exemplo, se pedimos ao GPT-5 para escolher entre uma resposta do GPT-5 e uma resposta do Claude, o GPT-5 tende a se escolher com mais frequência do que deveria. O juiz acredita estar fazendo uma comparação justa, mas possui uma preferência oculta pelo próprio estilo. Para mitigar isso, podemos usar um modelo diferente como juiz ou adotar um Painel de Juízes (Panel of Judges) de famílias distintas.

**Vazamento de preferência (Preference leakage).**

Esse é um problema maior e atua no nível do pipeline, não no nível de uma resposta isolada. O viés de autopreferência é o mecanismo; o vazamento de preferência é o que acontece quando esse mecanismo contamina toda a nossa estrutura de avaliação.

Veja um exemplo. Suponha que usamos o GPT-5 para gerar dados sintéticos de treinamento para o nosso modelo. Depois, usamos o próprio GPT-5 como juiz para avaliar o modelo treinado. O juiz silenciosamente recompensa respostas que se parecem com o estilo do GPT-5, porque os dados de treinamento já empurraram nosso modelo nessa direção. Nossas pontuações ficam incríveis no papel. Mas, no mundo real, com usuários reais, o modelo não entrega o desempenho que as notas sugeriam.

O gerador de dados e o juiz deixaram de ser independentes. A avaliação está contaminada. Para evitar isso, a família do modelo juiz deve ser diferente da família usada para gerar dados de treinamento, prompts ou qualquer outra entrada que faça parte do pipeline.

**Viés de autoridade e efeito manada (Authority and bandwagon bias).**

O juiz frequentemente cede a respostas que soam confiantes e a respostas que citam especialistas ou fontes. Mesmo quando o conteúdo está errado, o juiz dá uma nota alta porque a resposta parece autoritativa. De forma semelhante, o juiz pode seguir a maioria: se várias respostas anteriores concordam entre si, o juiz tende a concordar também, mesmo quando não deveria. Para corrigir isso, devemos lembrar ao juiz no prompt que ele deve focar exclusivamente na correção factual, não no tom ou na confiança.

Agora já conhecemos os principais vieses. Mesmo modelos juízes de fronteira ainda falham em tarefas com forte carga de viés, portanto devemos sempre testar nosso juiz contra esses vieses antes de confiar nele em produção.

## Boas práticas para LLM-as-a-Judge

Alguns pontos importantes para manter em mente:

- **Use um modelo juiz forte.** O juiz precisa ser pelo menos tão capaz quanto o modelo que está sendo avaliado.
- **Escreva um prompt claro.** O prompt deve incluir a tarefa, os critérios, a entrada, a saída e o formato desejado.
- **Inclua exemplos no prompt.** [Exemplos few-shot](/blog/in-context-learning-llms) ajudam o juiz a entender como é uma boa avaliação.
- **Use uma escala de pontuação simples.** Uma escala de 1 a 5 é mais fácil do que uma escala de 1 a 100. O juiz produz notas mais consistentes em escalas curtas.
- **Peça uma justificativa junto com a nota.** Isso faz o juiz raciocinar com mais cuidado e ainda facilita depurar o comportamento do juiz.
- **Valide contra avaliações humanas.** Sempre compare as notas do juiz com notas humanas em uma amostra. Isso indica se podemos confiar no juiz.
- **Trate o viés de posição.** Ao realizar comparação pareada, inverta a ordem das respostas e faça a média dos resultados.
- **Use um Painel de LLMs Juízes (Panel of LLM Judges).** Essa técnica também é chamada de abordagem de Júri (Jury approach). Usamos mais de um modelo juiz de famílias diferentes e calculamos a média das notas. Um painel reduz o viés de autopreferência e oferece resultados mais confiáveis do que qualquer juiz isolado.
- **Mantenha os critérios simples.** Não peça ao juiz para avaliar coisas demais de uma só vez. Divida em avaliações separadas se necessário.

Seguindo essas práticas, nosso LLM Juiz será confiável e útil.

**Fique atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Casos de uso reais de LLM-as-a-Judge

LLM-as-a-Judge é utilizado em muitos cenários reais na indústria. Vamos ver alguns dos principais.

**Avaliação de modelos.**

Quando treinamos ou fazemos [fine-tuning](/blog/como-funciona-fine-tuning-llms) em um LLM, precisamos saber se a nova versão é melhor que a anterior. Usamos LLM-as-a-Judge para comparar as saídas lado a lado. Isso é muito mais rápido do que a avaliação humana.

**Monitoramento de qualidade de chatbots.**

Em um chatbot em produção, não conseguimos ler cada conversa. Usamos LLM-as-a-Judge para pontuar as conversas automaticamente e receber um relatório diário sobre o desempenho do chatbot.

**Moderação de conteúdo.**

Podemos usar LLM-as-a-Judge para verificar se uma saída é segura. O juiz lê a resposta e decide se ela contém conteúdo prejudicial, permitindo bloqueá-la antes que chegue ao usuário. É exatamente assim que funciona um guardrail de saída, e temos um artigo detalhado sobre [Como funcionam os guardrails em LLMs](/blog/guardrails-em-llms-como-funcionam) que explica isso passo a passo.

**Avaliação de sistemas RAG.**

Em um sistema de [Retrieval-Augmented Generation (RAG)](/blog/como-funciona-rag-retrieval-augmented-generation), precisamos checar se a resposta está fundamentada nos documentos recuperados. O LLM-as-a-Judge pode verificar se a resposta corresponde aos documentos, ajudando a detectar [alucinações](/blog/por-que-llms-alucinam-explicacao-tokens) nas quais o LLM inventa informações ausentes nas fontes.

**Prompt engineering.**

Quando testamos diferentes prompts para a mesma tarefa, precisamos saber qual deles gera os melhores resultados. O LLM-as-a-Judge permite comparar prompts em escala.

**Avaliação de trajetória de agentes.**

Em [sistemas agênticos](/blog/o-que-e-agente-de-ia-como-funciona), o agente executa múltiplas etapas para resolver uma tarefa: chama ferramentas, lê resultados, planeja as próximas ações e assim por diante. Essa sequência completa de passos é chamada de trajetória. O LLM-as-a-Judge consegue ler a trajetória inteira e decidir se o agente escolheu as ferramentas certas, se as usou corretamente e se chegou à resposta adequada. Essa é uma das aplicações que mais cresce para LLM-as-a-Judge, pois sistemas agênticos são difíceis de avaliar com qualquer outro método. Temos um artigo detalhado sobre [Avaliação de Agentes de IA](/blog/avaliacao-de-agentes-de-ia) que aprofunda esse tema.

Dessa forma, podemos usar LLM-as-a-Judge para resolver praticamente qualquer problema de avaliação de maneira direta.

Agora já compreendemos bem o que é LLM-as-a-Judge. Trata-se de uma técnica poderosa que combina a qualidade da avaliação humana com a velocidade e a escala da automação. À medida que aplicações com LLMs crescem, o LLM-as-a-Judge se torna cada vez mais indispensável, porque não conseguimos escalar avaliação humana com facilidade, mas conseguimos escalar avaliação via LLM sem grandes barreiras.

A recomendação fundamental é sempre validar nosso LLM Juiz contra avaliações humanas antes de confiar nele.

Assim, podemos usar LLM-as-a-Judge para avaliar a qualidade dos nossos sistemas de IA e construir produtos melhores para os nossos usuários.

## Perguntas Frequentes

### O LLM-as-a-Judge é tão confiável quanto a avaliação humana?

Quase. Estudos mostram que LLMs juízes fortes concordam com avaliadores humanos mais de 80% das vezes, o que é aproximadamente a mesma taxa de concordância entre dois humanos. Portanto, um juiz bem construído é quase tão confiável quanto um humano, porém muito mais rápido e muito mais barato.

### Por que não usar apenas BLEU ou ROUGE para avaliar saídas de LLMs?

BLEU e ROUGE verificam apenas a sobreposição de palavras e ignoram o significado. Uma resposta pode estar correta usando palavras diferentes, e essas métricas atribuirão uma nota baixa a ela. Um LLM juiz entende significado, conseguindo comparar duas respostas mesmo quando usam vocabulários distintos.

### O mesmo modelo pode ser usado tanto como gerador quanto como juiz?

É melhor evitar. Um juiz atribui notas mais altas às respostas geradas por ele mesmo ou por modelos da sua própria família, o que caracteriza o viés de autopreferência. Se a mesma família também gerar os dados de treinamento, a avaliação fica contaminada. A família do modelo juiz deve ser diferente da família utilizada em qualquer outra parte do pipeline.

### Como saber se podemos confiar no nosso LLM Juiz?

Validando-o contra avaliações humanas. Pedimos a humanos que avaliem uma pequena amostra, rodamos o juiz na mesma amostra e comparamos os dois conjuntos de notas. Se baterem de perto, o juiz está bom. Caso contrário, aprimoramos o prompt do juiz e testamos novamente até que as notas se alinhem.

### O modelo juiz deve ser menor do que o modelo que está sendo avaliado?

Não. O juiz deve ser pelo menos tão capaz quanto o modelo que estamos avaliando. Caso contrário, ele deixará passar erros. Em geral, usamos um modelo forte como juiz, e podemos explorar modelos juízes open-source quando não queremos enviar nossos dados para uma API fechada.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/llm-as-a-judge).
