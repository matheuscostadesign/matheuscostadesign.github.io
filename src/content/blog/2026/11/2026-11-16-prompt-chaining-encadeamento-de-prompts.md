---
title: "Prompt Chaining: como funciona o encadeamento de prompts em fluxos de IA"
description: "Prompt Chaining divide uma tarefa grande em prompts menores, onde a saída de um vira a entrada do próximo, resolvendo tarefas complexas com confiabilidade."
slug: prompt-chaining-encadeamento-de-prompts
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/how-does-prompt-chaining-work.webp
imageCaption: "Diagrama conceitual ilustrando o funcionamento do Prompt Chaining, conectando múltiplos prompts em sequência onde a saída de cada etapa alimenta a próxima."
comments: true
---

**Prompt Chaining** (encadeamento de prompts) é uma forma de dividir uma tarefa grande em prompts menores, em que a saída de um prompt se torna a entrada do próximo prompt.

Neste artigo, vamos aprender como funciona o Prompt Chaining. Também veremos por que precisamos dele, como ele opera passo a passo passando a saída de um prompt para o seguinte e onde é utilizado no mundo real para resolver tarefas maiores com confiabilidade.

Vamos abordar os seguintes tópicos:

- O que é um prompt?
- O que é Prompt Chaining?
- Por que precisamos de Prompt Chaining?
- Como o Prompt Chaining funciona passo a passo?
- Um exemplo real de Prompt Chaining
- Exemplo de código de Prompt Chaining
- Padrões comuns em Prompt Chaining
- Vantagens do Prompt Chaining
- Cuidados ao usar Prompt Chaining
- Quando usar Prompt Chaining

## O que é um prompt?

Antes de mergulhar no Prompt Chaining, precisamos saber o que é um prompt.

Um **prompt** é a instrução ou pergunta que fornecemos a um modelo de IA.

Em palavras simples, um prompt é o que digitamos para dizer à IA o que queremos.

Digamos que abrimos uma ferramenta de chat de IA e digitamos: "Escreva um poema curto sobre a chuva." Essa frase é o prompt. A IA lê o nosso prompt e nos devolve uma resposta. Essa resposta é chamada de **response** (resposta).

Portanto, um prompt entra e uma resposta sai. Essa é a maneira mais simples de conversar com um modelo de IA.

Agora que entendemos o que é um prompt, é hora de aprender sobre Prompt Chaining.

## O que é Prompt Chaining?

**Prompt Chaining** é uma forma de dividir uma tarefa grande em prompts menores, onde a saída de um prompt se torna a entrada do próximo prompt.

Vamos decompor o termo para entendê-lo melhor.

> Prompt Chaining = Prompt + Chaining (Encadeamento)

Aqui, "Prompt" é a instrução que damos à IA. E "Chaining" significa unir coisas uma após a outra, como os elos de uma corrente.

Em palavras simples, em vez de pedir à IA para fazer tudo em um único prompt grande, pedimos em pequenas etapas. Pegamos a resposta da primeira etapa e a inserimos na segunda etapa. Depois, pegamos a resposta da segunda etapa e a inserimos na terceira etapa, e assim por diante.

Dessa forma, cada etapa depende da resposta da etapa anterior. As etapas ficam conectadas como uma corrente. É por isso que chamamos isso de Prompt Chaining.

Não confunda isso com [Chain-of-Thought (CoT) Prompting](/blog/chain-of-thought-prompting-cot) — lá, um único modelo raciocina passo a passo dentro de um só prompt, enquanto aqui conectamos múltiplos prompts separados em uma cadeia.

**Planejando sua transição para a área de IA?**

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Por que precisamos de Prompt Chaining?

A melhor forma de entender isso é por meio de um exemplo.

Suponha que queremos que a IA execute esta tarefa grande para nós:

"Leia esta avaliação longa de cliente, descubra se o cliente está satisfeito ou irritado e, em seguida, escreva uma resposta educada para o cliente."

Podemos tentar fazer isso em um único prompt. Vamos chamar isso de Abordagem 1.

**Abordagem 1: Um único prompt grande**

Escrevemos tudo em um só prompt, como abaixo:

```text
Aqui está uma avaliação de cliente: "..."
Descubra se o cliente está satisfeito ou irritado
e, em seguida, escreva uma resposta educada para o cliente.
```

Aqui, estamos pedindo à IA para fazer muitas coisas ao mesmo tempo. Ela precisa ler a avaliação, decidir o sentimento e escrever uma resposta, tudo de uma vez.

O problema dessa abordagem é que a IA tenta fazer tarefas demais em uma única etapa. A detecção de sentimento pode sair errada e a resposta pode ficar confusa. Quando um único prompt grande executa vários trabalhos, os erros ficam difíceis de localizar e difíceis de corrigir.

Vamos ver como a próxima abordagem resolve esse problema.

**Abordagem 2: Prompt Chaining**

Agora, dividimos a tarefa grande em pequenas etapas. Cada etapa tem seu próprio prompt pequeno.

É aqui que entra o Prompt Chaining para resolver o problema.

Dividimos o trabalho da seguinte forma:

- Etapa 1: Pedimos à IA para ler a avaliação e nos informar apenas o sentimento (satisfeito ou irritado).
- Etapa 2: Pegamos esse sentimento e pedimos à IA para escrever uma resposta adequada a ele.

Aqui, cada prompt realiza apenas um pequeno trabalho. O primeiro prompt identifica o sentimento. O segundo prompt usa esse sentimento para redigir a resposta.

Dessa maneira, o trabalho se torna limpo e claro. Se algo der errado, sabemos exatamente qual etapa corrigir. O problema está resolvido.

Podemos visualizar a diferença entre as duas abordagens abaixo:

```text
Abordagem 1: Um único prompt grande

  +-----------------------------------+        +-------------------+
  | Ler avaliação + detectar humor +  |        |                   |
  | escrever resposta (tudo de uma vez)| --->  | Resposta (confusa)|
  +-----------------------------------+        +-------------------+

Abordagem 2: Prompt Chaining

  +--------------------+  humor    +----------------------+
  | Detectar o humor   | --------> | Escrever resposta    | ---> Resposta
  | (satisfeito/bravo) |           | para esse humor      |      (limpa)
  +--------------------+           +----------------------+
```

Aqui podemos ver que, na Abordagem 1, um único prompt é forçado a fazer todo o trabalho de uma só vez, fazendo com que a resposta possa sair bagunçada. Na Abordagem 2, o primeiro prompt apenas descobre o sentimento, e esse sentimento é passado ao segundo prompt, que escreve a resposta. Cada caixa executa uma pequena tarefa.

É por isso que precisamos do Prompt Chaining. Ele torna uma tarefa difícil em algo simples ao dividi-la em etapas pequenas e objetivas.

Para aprender Prompt Chaining, Engenharia de Prompt e como Agentes de IA dividem uma grande tarefa em etapas, conheça o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como o Prompt Chaining funciona passo a passo?

Agora, vamos entender como o Prompt Chaining funciona na prática, uma etapa de cada vez.

A ideia é simples: passamos a saída de um prompt como entrada para o próximo prompt.

Digamos que temos três etapas. Veja como o fluxo funciona:

- **Etapa 1:** Enviamos o primeiro prompt à IA. A IA nos devolve uma saída. Vamos chamá-la de Saída 1.
- **Etapa 2:** Pegamos a Saída 1 e a inserimos dentro do segundo prompt. A IA nos devolve a Saída 2.
- **Etapa 3:** Pegamos a Saída 2 e a inserimos dentro do terceiro prompt. A IA nos devolve a resposta final.

Vamos visualizar esse fluxo abaixo:

```text
  +---------+   Saída 1    +---------+   Saída 2    +---------+
  | Prompt  | -----------> | Prompt  | -----------> | Prompt  |
  | Etapa 1 |              | Etapa 2 |              | Etapa 3 |
  +---------+              +---------+              +---------+
       ^                                                 |
       |                                                 v
 entrada inicial                                   Resposta final
```

Aqui podemos ver que a saída de cada etapa se torna a entrada da etapa seguinte. A Saída 1 da Etapa 1 flui para a Etapa 2, e a Saída 2 da Etapa 2 flui para a Etapa 3, que nos entrega a resposta final.

Assim, a Saída 1 alimenta a Etapa 2 e a Saída 2 alimenta a Etapa 3. Cada saída se transforma na entrada do próximo passo. Essa é a essência do Prompt Chaining.

Para facilitar o entendimento, vamos comparar isso a uma equipe no mundo real.

| Papel no Prompt Chaining | Comparação no mundo real |
| --- | --- |
| A tarefa completa | Um projeto entregue a uma equipe |
| Cada prompt pequeno | Um membro da equipe fazendo uma única função |
| Saída passada adiante | Um membro entregando seu trabalho ao próximo membro |
| Resposta final | O projeto concluído |

Aqui podemos perceber que o Prompt Chaining funciona exatamente como uma linha de montagem em uma fábrica. Cada trabalhador faz uma pequena tarefa e passa o resultado ao próximo trabalhador. O último trabalhador entrega o produto finalizado.

É assim que o Prompt Chaining funciona em alto nível.

## Um exemplo real de Prompt Chaining

Vamos analisar um exemplo real para que tudo fique bem claro.

Suponha que administramos um site de blog. Queremos pegar um artigo longo e transformá-lo em uma publicação curta para redes sociais.

Essa é uma tarefa grande. Por isso, vamos dividi-la em uma cadeia de prompts pequenos.

**Etapa 1: Resumir o artigo.**

Enviamos este prompt para a IA:

```text
Resuma o artigo a seguir em 3 frases curtas:
"<o artigo longo completo entra aqui>"
```

Aqui, a IA lê o artigo longo e nos devolve um resumo curto de três frases. Esse resumo é a nossa Saída 1.

**Etapa 2: Transformar o resumo em um post para redes sociais.**

Agora, pegamos a Saída 1 (o resumo) e a colocamos no próximo prompt, conforme abaixo:

```text
Transforme o resumo a seguir em um post curto e chamativo para redes sociais:
"<o resumo da Etapa 1 entra aqui>"
```

Aqui, a IA não vê o artigo longo novamente. Ela vê apenas o resumo curto da Etapa 1. A IA agora escreve um post envolvente com base nesse resumo. Essa é a nossa Saída 2.

**Etapa 3: Adicionar hashtags.**

Por fim, pegamos a Saída 2 (o post para redes sociais) e a colocamos no último prompt, conforme abaixo:

```text
Adicione 3 hashtags relevantes ao final deste post para redes sociais:
"<o post para redes sociais da Etapa 2 entra aqui>"
```

Aqui, a IA adiciona três hashtags ao post. Essa é a nossa resposta final, pronta para publicação.

Seguimos as seguintes etapas:

- Resumimos o artigo longo.
- Transformamos o resumo em um post.
- Adicionamos hashtags ao post.

Cada etapa utilizou a saída da etapa anterior. Dessa maneira, usamos o Prompt Chaining para resolver a tarefa de forma muito simples.

## Exemplo de código de Prompt Chaining

Agora, vamos ver o código de um Prompt Chaining simples. Usaremos Python para facilitar o entendimento.

Podemos escrever o código da seguinte forma:

```python
def ask_ai(prompt):
    return call_the_ai_model(prompt)

article = "<o artigo longo completo entra aqui>"

summary = ask_ai("Resuma este artigo em 3 frases curtas: " + article)

post = ask_ai("Transforme este resumo em um post chamativo para redes sociais: " + summary)

final_post = ask_ai("Adicione 3 hashtags relevantes a este post: " + post)

print(final_post)
```

Aqui, podemos ver toda a cadeia em ação:

- A função `ask_ai` recebe um prompt, envia-o para o modelo de IA e retorna a resposta.
- Na Etapa 1, passamos `article` e recebemos de volta `summary`.
- Na Etapa 2, passamos `summary` (não o artigo completo) e recebemos de volta `post`.
- Na Etapa 3, passamos `post` e recebemos de volta `final_post`.

Podemos notar que a saída de uma etapa é passada para a próxima etapa como entrada. A variável `summary` flui para a Etapa 2, e `post` flui para a Etapa 3. É exatamente isso que Prompt Chaining significa em código.

Funciona perfeitamente.

Em projetos reais, frameworks como o LangChain nos permitem construir essas cadeias sem conectar cada etapa manualmente. Temos um artigo detalhado sobre [como funciona o LangChain](/blog/como-funciona-langchain) que cobre isso de ponta a ponta.

## Padrões comuns em Prompt Chaining

Agora, vamos entender alguns padrões comuns que utilizamos em Prompt Chaining.

**Padrão 1: A cadeia linear (straight chain).**

Este é o padrão mais simples. A Etapa 1 alimenta a Etapa 2, a Etapa 2 alimenta a Etapa 3 e assim por diante, em linha reta, sem ramificações e sem voltar atrás — no momento em que precisamos de desvios ou retornos, entramos no território de [Graph Engineering](/blog/graph-engineering-em-ia). Nosso exemplo de blog acima utilizou esse padrão.

**Padrão 2: Extrair e depois agir (extract, then act).**

Primeiro, pedimos à IA que extraia alguma informação importante de um texto. Depois, no próximo prompt, pedimos à IA que faça algo com essa informação.

Por exemplo, primeiro extrair o nome e o e-mail de uma mensagem. Depois, escrever uma resposta personalizada usando esse nome.

**Padrão 3: Gerar e depois revisar (generate, then check).**

Primeiro, pedimos à IA para escrever algo. Em seguida, no próximo prompt, pedimos à IA que revise o próprio trabalho e corrija eventuais erros.

Por exemplo, primeiro escrever um trecho de código. Depois, pedir à IA para revisar o código e corrigir qualquer bug.

Essa ideia de gerar e depois revisar é exatamente como funciona um [Reflection Agent](/blog/reflection-agent-agente-de-reflexao), em que o modelo avalia e aprimora a própria saída.

Agora já conhecemos os padrões comuns em que podemos aplicar o Prompt Chaining. Podemos escolher o padrão ideal de acordo com o nosso caso de uso.

## Vantagens do Prompt Chaining

Agora, vamos entender por que o Prompt Chaining é tão útil.

**Vantagens:**

- **Cada etapa é simples.** Cada prompt faz apenas um pequeno trabalho, então a IA entrega respostas melhores.
- **Fácil de corrigir erros.** Se a resposta final estiver errada, podemos inspecionar cada etapa e descobrir exatamente onde o problema começou.
- **Fácil de reutilizar.** Podemos usar o mesmo prompt pequeno em várias cadeias diferentes.
- **Maior controle.** Podemos observar a saída de cada etapa e até modificá-la antes de passá-la para a etapa seguinte.
- **Raciocínio mais claro.** Dividir uma tarefa grande em pequenas etapas ajuda a IA a pensar em uma ordem clara, assim como nós fazemos.

Prompts curtos ajudam de mais uma maneira: nada importante acaba enterrado no meio de um contexto longo. Temos um artigo detalhado sobre o [problema Lost in the Middle em LLMs](/blog/lost-in-the-middle-em-llms) que explica isso em profundidade.

É assim que o Prompt Chaining facilita nossa vida quando trabalhamos com tarefas complexas.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Cuidados ao usar Prompt Chaining

Agora, é hora de conhecer alguns cuidados que devemos tomar.

Aqui está o ponto de atenção: o Prompt Chaining é poderoso, mas precisa ser usado com critério.

**Nota:** Cada etapa faz uma chamada adicional ao modelo de IA. Portanto, uma cadeia com cinco etapas faz cinco chamadas. Mais etapas significam mais tempo e mais custo. Devemos manter nossa cadeia apenas tão longa quanto o necessário.

Outro ponto a observar é a propagação de erros. Se a Etapa 1 gerar uma saída errada, a Etapa 2 trabalhará sobre essa saída incorreta e o erro percorrerá toda a cadeia. Por isso, precisamos garantir que cada etapa inicial esteja correta antes de seguir adiante.

Mais um cuidado importante é passar apenas as informações necessárias para a etapa seguinte. No nosso exemplo do blog, a Etapa 2 recebeu apenas o resumo curto, não o artigo longo inteiro. Isso mantém cada prompt pequeno, rápido e focado.

Portanto, devemos manter a cadeia enxuta, validar as etapas iniciais e repassar somente o que é necessário.

Para se aprofundar em Engenharia de Contexto, Orquestração e Prompt Chaining, tudo isso é ensinado no [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Quando usar Prompt Chaining

Agora, a pergunta é: quando devemos usar Prompt Chaining?

Devemos usar Prompt Chaining quando uma tarefa é grande demais ou contém várias etapas bem definidas dentro dela.

Veja alguns exemplos de casos de uso:

- Ler um documento e depois responder perguntas sobre ele.
- Traduzir um texto e depois tornar a tradução mais educada.
- Extrair dados de um formulário e depois salvá-los em um formato limpo.
- Escrever um rascunho, depois aprimorar o rascunho e, por fim, revisá-lo em busca de erros.

Se uma tarefa parecer uma instrução gigante com muitas partes, isso é um forte sinal para dividi-la em uma cadeia.

Por outro lado, se a tarefa for simples e pequena, não precisamos de Prompt Chaining. Um único prompt já é suficiente. Devemos escolher com base no nosso caso de uso.

Agora entendemos como o Prompt Chaining funciona. Aprendemos que ele consiste em dividir uma tarefa grande em prompts pequenos, onde a saída de um prompt se torna a entrada do próximo. Vimos um exemplo real, um exemplo em código, os padrões comuns, as vantagens e os cuidados necessários.

Dessa forma, podemos usar o Prompt Chaining para resolver qualquer tarefa complexa de IA de maneira muito simples.

## Perguntas Frequentes

### Qual é a diferença entre Prompt Chaining e Chain-of-Thought Prompting?

No Chain-of-Thought Prompting, um único modelo raciocina passo a passo dentro de um só prompt. No Prompt Chaining, conectamos múltiplos prompts separados em uma cadeia, onde a saída de um prompt se torna a entrada do próximo. Ou seja, um atua dentro de um único prompt, enquanto o outro conecta vários prompts.

### O Prompt Chaining custa mais do que um único prompt?

Sim. Cada etapa realiza uma chamada a mais ao modelo de IA, portanto uma cadeia com cinco etapas faz cinco chamadas. Mais etapas significam mais tempo e mais custo. Devemos manter a cadeia apenas tão longa quanto o necessário e usar um único prompt quando a tarefa for simples e pequena.

### O que acontece se uma etapa da cadeia gerar uma saída errada?

O erro se propaga por toda a cadeia. Se a Etapa 1 produzir uma saída incorreta, a Etapa 2 trabalhará sobre essa saída errada, e assim por diante. Por isso, precisamos garantir que cada etapa inicial esteja correta antes de avançar. Como cada etapa é separada, podemos inspecionar cada uma e encontrar exatamente onde o problema começou.

### Devemos passar toda a entrada original para cada etapa da cadeia?

Não. Devemos passar apenas as informações de que a etapa seguinte precisa. Por exemplo, ao transformar um artigo em um post para redes sociais, a segunda etapa recebe apenas o resumo curto, não o artigo longo completo. Isso mantém cada prompt pequeno, rápido e focado.

### Precisamos de um framework como o LangChain para construir uma cadeia de prompts?

Não. Uma cadeia de prompts simples pode ser escrita em código puro, onde chamamos o modelo, armazenamos a resposta em uma variável e passamos essa variável para o próximo prompt. Em projetos reais, frameworks como o LangChain permitem construir essas cadeias sem precisar conectar cada etapa manualmente.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-prompt-chaining-work).
