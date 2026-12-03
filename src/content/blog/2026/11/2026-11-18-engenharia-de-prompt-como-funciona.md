---
title: "Engenharia de Prompt: como funciona na prática para extrair melhores respostas"
description: "Engenharia de Prompt é a habilidade de escrever instruções claras e bem estruturadas para modelos de IA entregarem exatamente a resposta que você precisa."
slug: engenharia-de-prompt-como-funciona
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/prompt-engineering.webp
imageCaption: "Ilustração conceitual sobre Engenharia de Prompt e como instruções bem estruturadas guiam modelos de IA para respostas precisas."
comments: true
---

A **Engenharia de Prompt** (Prompt Engineering) é a habilidade de escrever prompts claros e bem estruturados — ou seja, as instruções que fornecemos a um modelo de IA — para que o modelo nos entregue exatamente o resultado que desejamos.

Neste artigo, vamos aprender como a Engenharia de Prompt funciona. Também veremos por que precisamos dela, como um prompt molda a resposta do modelo, os blocos fundamentais de um bom prompt, como funcionam as técnicas de zero-shot, few-shot e chain-of-thought prompting, como o system prompt e o user prompt trabalham juntos e as melhores práticas a seguir.

Vamos abordar os seguintes tópicos:

- O que é Engenharia de Prompt?
- Por que precisamos da Engenharia de Prompt?
- Como funciona a Engenharia de Prompt?
- Os blocos fundamentais de um bom prompt
- Zero-shot prompting
- Few-shot prompting
- Chain-of-Thought prompting
- System prompt e user prompt
- Um exemplo passo a passo
- Melhores práticas para Engenharia de Prompt

## O que é Engenharia de Prompt?

**Engenharia de Prompt** é a habilidade de escrever prompts claros e bem estruturados para que o modelo de IA nos entregue exatamente a saída que queremos.

Imagine duas pessoas pedindo ajuda ao mesmo amigo. Uma diz: "Me ajuda". A outra diz: "Me ajuda a consertar o pneu furado da minha bicicleta, tenho uma bomba mas não tenho kit de remendo". A segunda pessoa recebe uma ajuda muito melhor porque o pedido é claro e completo. A Engenharia de Prompt é exatamente essa habilidade, mas aplicada para conversar com um modelo de IA.

## Por que precisamos da Engenharia de Prompt?

O modelo de IA não lê a nossa mente. Ele lê apenas as nossas palavras.

O modelo é [treinado em uma quantidade gigantesca de texto](/blog/pre-treinamento-llm-como-funciona) e [prevê a próxima palavra](/blog/como-funciona-llm-large-language-model) com base no que fornecemos a ele. Se a nossa entrada for vaga, o modelo precisa adivinhar, e esse palpite frequentemente sai errado.

Digamos que você digite "Me fale sobre a Apple". O modelo não sabe se você está falando da fruta (maçã, em inglês), da empresa de tecnologia ou de outra coisa. Por isso, ele pode acabar escolhendo o sentido errado.

Agora, suponha que você digite "Me fale sobre a fruta maçã e seus benefícios para a saúde". Agora o modelo sabe exatamente o que queremos. A resposta se torna precisa e útil.

É por isso que precisamos da Engenharia de Prompt. Ela elimina a adivinhação. Ela ajuda o modelo a nos dar a resposta certa muito mais rápido, em vez de ficarmos trocando várias mensagens até acertar.

## Como funciona a Engenharia de Prompt?

Quando enviamos um prompt, o modelo de IA não "pensa" como um ser humano. Ele analisa as nossas palavras e prevê as próximas palavras mais prováveis, uma após a outra, para formar uma resposta completa.

O modelo leu uma quantidade massiva de texto durante o seu treinamento. A partir desse texto, ele aprendeu padrões. Quando lhe damos um prompt, ele tenta continuar o nosso texto da maneira mais provável e mais relevante possível.

**O modelo continua o padrão que iniciamos.**

Portanto, se começarmos com um padrão claro e detalhado, o modelo o continua de forma clara e detalhada. Se começarmos com um padrão confuso, o modelo o continua de forma confusa.

A Engenharia de Prompt funciona moldando esse padrão inicial de propósito. Nós damos ao modelo contexto suficiente, instruções claras e, às vezes, alguns exemplos. O modelo passa então a ter um padrão forte para seguir, de modo que a resposta corresponda ao que desejamos.

Podemos visualizar o fluxo da seguinte maneira:

```text
      Prompt Claro                 Prompt Vago
+----------------------+     +----------------------+
| Palavras claras      |     | Poucas palavras,     |
| e contexto           |     | sem contexto         |
+----------------------+     +----------------------+
           ↓                            ↓
+----------------------+     +----------------------+
| Modelo de IA prevê   |     | Modelo de IA precisa |
| as próximas palavras |     | adivinhar a intenção |
+----------------------+     +----------------------+
           ↓                            ↓
+----------------------+     +----------------------+
| Resposta clara e     |     | Resposta aleatória,  |
| útil                 |     | muitas vezes errada  |
+----------------------+     +----------------------+
```

Aqui, podemos ver que o mesmo modelo entrega uma resposta muito diferente dependendo do prompt. Um prompt claro dá ao modelo um padrão forte para continuar, resultando em uma resposta útil. Um prompt vago obriga o modelo a adivinhar, fazendo com que a resposta saia errada com frequência.

Vamos entender isso melhor conhecendo os blocos fundamentais de um bom prompt.

## Os blocos fundamentais de um bom prompt

Um prompt forte geralmente é composto por algumas partes bem definidas. Nem sempre precisamos de todas elas, mas conhecê-las nos ajuda muito.

As partes principais são:

- **Instrução (Instruction):** o que queremos que o modelo faça. Por exemplo: "Resuma este parágrafo".
- **Contexto (Context):** as informações de fundo de que o modelo precisa. Por exemplo: "O leitor é uma criança de 10 anos".
- **Dados de entrada (Input data):** o conteúdo real sobre o qual o modelo deve trabalhar. Por exemplo, o parágrafo que queremos resumir.
- **Formato de saída (Output format):** como queremos que a resposta apareça. Por exemplo: "Entregue a resposta em três tópicos".

A estrutura fica assim:

```text
+----------------------------------------------------+
|                    Um Bom Prompt                   |
+----------------------------------------------------+
|  Instrução        ->  o que fazer                  |
|  Contexto         ->  informações de fundo         |
|  Dados de entrada ->  conteúdo a ser trabalhado    |
|  Formato de saída ->  como a resposta deve ficar   |
+----------------------------------------------------+
                          |
                          ↓
                   +--------------+
                   | Modelo de IA |
                   +--------------+
                          |
                          ↓
                   +--------------+
                   |   Resposta   |
                   +--------------+
```

Aqui, podemos ver que as quatro partes se empilham para formar um único prompt completo. Quando todas as quatro partes estão presentes, o modelo sabe o que fazer, em que conteúdo trabalhar e qual aparência a resposta deve ter, não restando espaço para adivinhação.

Veja abaixo um exemplo simples de prompt que utiliza essas partes:

```text
Instrução: Resuma o texto abaixo.
Contexto: O leitor é um iniciante sem formação técnica.
Dados de entrada: "Um banco de dados é um lugar onde aplicações armazenam e organizam seus dados para que possam ser encontrados rapidamente depois."
Formato de saída: Responda em uma frase curta.
```

Aqui, podemos ver que o prompt informa claramente ao modelo o que fazer, quem é o leitor, qual é o conteúdo e como a resposta deve ser formatada. Agora o modelo tem tudo de que precisa.

**Planejando sua migração para a área de IA?**

Não importa em qual domínio de tecnologia você trabalhe hoje, com dedicação você pode migrar para funções como:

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

## Zero-shot prompting

Agora, vamos aprender sobre as diferentes formas de escrever prompts. A primeira delas é o **Zero-shot prompting**.

**Zero-shot prompting** significa pedir ao modelo que realize uma tarefa sem fornecer nenhum exemplo prévio.

Veja um exemplo abaixo:

```text
Classifique esta avaliação como Positiva ou Negativa.

Avaliação: "A comida estava fria e o atendimento foi muito lento."
```

Aqui, não fornecemos nenhum exemplo de como uma avaliação Positiva ou Negativa se parece. Apenas pedimos ao modelo para classificar. O modelo usa o conhecimento adquirido no treinamento para responder "Negativa".

O zero-shot prompting funciona muito bem para tarefas simples e comuns. Para tarefas mais complexas ou incomuns, o modelo pode não saber exatamente o que esperamos. Vamos ver como a próxima abordagem resolve esse problema.

## Few-shot prompting

Agora é hora de aprender sobre **Few-shot prompting**.

**Few-shot prompting** significa fornecer ao modelo alguns exemplos dentro do próprio prompt e, em seguida, pedir que ele siga o mesmo padrão.

Mostramos ao modelo como a tarefa é feita e, depois, ele segue esse estilo para a nossa nova entrada.

Veja um exemplo abaixo:

```text
Classifique a avaliação como Positiva ou Negativa.

Avaliação: "Adorei a pizza quentinha e saborosa." -> Positiva
Avaliação: "O quarto estava sujo e com cheiro ruim." -> Negativa
Avaliação: "A equipe foi simpática e prestativa." ->
```

Aqui, fornecemos dois exemplos completos primeiro. O modelo identifica o padrão, que significa "Avaliação seguida de uma seta seguida do rótulo". Para a terceira avaliação, o modelo continua o mesmo padrão e responde "Positiva".

Ao mostrar exemplos, ensinamos ao modelo exatamente como queremos a resposta, sem precisar de nenhum treinamento extra.

Portanto, quando a tarefa for incomum ou exigir um formato específico, utilizamos Few-shot prompting.

## Chain-of-Thought prompting

Agora vamos entender uma técnica muito útil chamada **[Chain-of-Thought prompting](/blog/chain-of-thought-prompting-cot)**.

**Chain-of-Thought prompting** significa pedir ao modelo que explique o seu raciocínio passo a passo antes de entregar a resposta final.

Suponha que temos um pequeno problema de matemática com mais de uma etapa. Quando um modelo pula direto para a resposta, ele pode cometer erros. Quando ele escreve cada passo primeiro, a probabilidade de acertar a resposta aumenta muito.

Veja um exemplo abaixo:

```text
Pergunta: Uma loja tem 12 maçãs. Ela vende 5 de manhã e 3 à tarde.
Quantas maçãs restam? Vamos pensar passo a passo.
```

Aqui, adicionamos a frase "Vamos pensar passo a passo". Essa pequena frase instrui o modelo a mostrar o seu desenvolvimento. O modelo passa então a responder da seguinte forma:

```text
Passo 1: A loja começa com 12 maçãs.
Passo 2: Ela vende 5 de manhã, então restam 12 - 5 = 7 maçãs.
Passo 3: Ela vende 3 à tarde, então restam 7 - 3 = 4 maçãs.
Resposta final: Restam 4 maçãs.
```

Aqui, podemos ver que o modelo divide o problema em pequenos passos. Cada passo é simples, o que torna muito mais provável que a resposta final esteja correta. É assim que o Chain-of-Thought prompting melhora a precisão em tarefas de raciocínio.

## System prompt e user prompt

Agora, vamos aprender sobre dois tipos de prompts que trabalham juntos.

O [**system prompt**](/blog/system-prompt-como-funciona) é a instrução, geralmente oculta para o usuário, que define o comportamento geral e o papel do modelo de IA.

O **user prompt** é a mensagem real que nós, os usuários, digitamos.

Ou seja, o system prompt define o papel e as regras, enquanto o user prompt faz a pergunta.

Podemos visualizar como eles trabalham juntos no diagrama abaixo:

```text
+-----------------------+       +-----------------------+
|     System Prompt     |       |      User Prompt      |
|  (papel e as regras)  |       |  (pergunta digitada)  |
+-----------------------+       +-----------------------+
                 ↓                    ↓
             +----------------------------+
             |        Modelo de IA        |
             +----------------------------+
                           ↓
             +----------------------------+
             |          Resposta          |
             +----------------------------+
```

Aqui, podemos ver que o system prompt é definido uma vez e molda o comportamento geral, enquanto o user prompt muda a cada mensagem. O modelo lê ambos em conjunto, de modo que cada resposta segue as regras fixas e, ao mesmo tempo, responde à nova pergunta.

Suponha que uma empresa construa um assistente de suporte. Ela define um system prompt como o abaixo:

```text
Você é um assistente de suporte ao cliente educado de uma loja de calçados.
Sempre responda em um tom amigável. Nunca discuta outros assuntos.
```

Aqui, podemos ver que o system prompt fixa o papel e as regras de uma vez. Depois disso, toda mensagem do usuário é respondida nesse estilo educado e focado no assunto. Assim, o system prompt molda o comportamento e o user prompt conduz cada conversa.

É assim que produtos reais de IA controlam o tom do modelo e o mantêm focado. Temos um artigo detalhado sobre [Prompt Injection](/blog/prompt-injection-em-llms-defesa) que explica como invasores tentam quebrar essas regras e como nos defendemos disso.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Um exemplo passo a passo

A melhor maneira de aprender isso é por meio de um exemplo prático. Vamos melhorar um prompt fraco passo a passo e observar a saída ficar cada vez melhor.

**Passo 1:** Começamos com um prompt fraco.

```text
Escreva sobre cachorros.
```

O problema desse prompt é que ele é aberto demais. O modelo não sabe o tamanho, o público-alvo nem o objetivo. A resposta será aleatória e pode não nos ajudar. Vamos ver como o próximo passo resolve essa questão.

**Passo 2:** Adicionamos uma instrução clara e um público-alvo.

```text
Escreva um parágrafo curto sobre cachorros para uma criança de 7 anos.
```

Isso já é bem melhor. Agora o modelo conhece o tamanho e o leitor. Mas ainda podemos criar um prompt melhor do que esse.

**Passo 3:** Adicionamos o formato de saída e o tom.

```text
Escreva um parágrafo curto e alegre sobre cachorros para uma criança de 7 anos.
Use palavras simples. Mantenha em no máximo quatro frases.
```

Aqui, podemos ver que o prompt agora controla o tema, o público-alvo, o tom, a simplicidade e o tamanho. O modelo tem um padrão forte para seguir, de modo que a saída fica muito mais próxima do que queremos.

É assim que a Engenharia de Prompt funciona na prática. Começamos simples e vamos adicionando clareza até que o prompt descreva completamente o que desejamos.

Para dominar Engenharia de Prompt, Chain of Thought (CoT) Prompting e Engenharia de Contexto do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Melhores práticas para Engenharia de Prompt

Agora que entendemos como tudo funciona, vamos conferir algumas melhores práticas que ajudam a escrever prompts fortes:

- **Seja específico:** declare claramente a tarefa, o público e o formato. Prompts vagos geram respostas vagas.
- **Forneça contexto:** informe ao modelo o pano de fundo de que ele precisa para responder bem.
- **Mostre exemplos:** quando a tarefa for complexa, use Few-shot prompting para demonstrar o padrão.
- **Peça passos:** para raciocínio e matemática, use Chain-of-Thought prompting com "Vamos pensar passo a passo".
- **Defina o formato:** diga ao modelo se deseja tópicos, uma tabela ou uma única frase.
- **Itere:** se a resposta não ficar perfeita, refine o prompt e tente novamente. A Engenharia de Prompt é um ciclo de pequenas melhorias.

**Nota:** Um erro comum que cometemos é escrever um prompt longo, mas pouco claro. Um prompt não precisa ser longo. Ele precisa ser claro.

Temos um artigo detalhado sobre [Engenharia de Contexto (Context Engineering)](/blog/engenharia-de-contexto-context-engineering) que aborda como projetar tudo o que o modelo enxerga, indo além da redação de um único prompt.

Agora entendemos como a Engenharia de Prompt funciona.

## Perguntas Frequentes

### Um prompt mais longo gera uma resposta melhor?

Não. Um prompt não precisa ser longo; ele precisa ser claro. Um erro comum é escrever um prompt extenso, mas confuso. Um prompt curto que declara claramente a tarefa, o público e o formato dá ao modelo um padrão forte para seguir, fazendo com que a resposta corresponda ao que queremos.

### Quando devemos usar few-shot prompting em vez de zero-shot prompting?

Usamos few-shot prompting quando a tarefa é complexa, incomum ou exige um formato específico. O zero-shot prompting funciona bem para tarefas simples e corriqueiras, nas quais o modelo consegue responder usando apenas o conhecimento do treinamento. Para tarefas mais difíceis, alguns exemplos dentro do prompt mostram ao modelo exatamente como a resposta deve ficar.

### O few-shot prompting treina o modelo?

Não. O few-shot prompting não altera o modelo. Nós apenas colocamos alguns exemplos dentro do prompt, e o modelo segue o mesmo padrão para a nossa nova entrada. Dessa forma, ensinamos ao modelo exatamente como queremos a resposta, sem nenhum treinamento adicional.

### O usuário consegue ver o system prompt?

Normalmente, não. O system prompt geralmente fica oculto para o usuário. Ele é definido uma vez e estabelece o papel geral e as regras do modelo de IA, enquanto o user prompt é a mensagem que o usuário digita. O modelo lê os dois em conjunto, de modo que toda resposta siga as regras fixas.

### O que devemos fazer se a resposta do modelo não for boa o suficiente?

Devemos refinar o prompt e tentar novamente. A Engenharia de Prompt é um ciclo de pequenas melhorias. Começamos com um prompt simples e vamos adicionando clareza — como o público, o tom e o formato de saída — até que o prompt descreva completamente o que desejamos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/prompt-engineering).
