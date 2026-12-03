---
title: "In-Context Learning: como LLMs aprendem com exemplos dentro do prompt"
description: "In-Context Learning é a capacidade de um LLM aprender novas tarefas apenas com exemplos e instruções no prompt, sem alterar os pesos do modelo."
slug: in-context-learning-llms
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/in-context-learning.webp
imageCaption: "Ilustração conceitual de In-Context Learning mostrando como um LLM identifica padrões a partir de exemplos fornecidos no prompt"
comments: true
---

In-Context Learning é a capacidade de um grande modelo de linguagem (LLM) de aprender uma nova tarefa apenas a partir dos exemplos e das instruções presentes em nosso prompt, sem modificar o modelo em si.

Neste artigo, vamos aprender como funciona o In-Context Learning. Também veremos por que precisamos dele, seu funcionamento passo a passo, como os aprendizados zero-shot, one-shot e few-shot se diferenciam, como a janela de contexto o limita, como ele se compara ao fine-tuning e como obter os melhores resultados com essa abordagem.

Vamos abordar os seguintes tópicos:

- O que é In-Context Learning?
- Por que precisamos de In-Context Learning?
- Como funciona o In-Context Learning?
- Aprendizado Zero-shot, One-shot e Few-shot
- Um exemplo prático, passo a passo
- O papel da janela de contexto
- In-Context Learning vs Fine-tuning
- Boas práticas para In-Context Learning

## O que é In-Context Learning?

**In-Context Learning é a capacidade de um grande modelo de linguagem de aprender uma nova tarefa apenas a partir dos exemplos e das instruções que colocamos dentro do nosso prompt, sem alterar o próprio modelo.**

Aqui, **contexto** significa o texto que fornecemos no prompt. Ou seja, o modelo capta o padrão a partir do que mostramos a ele no prompt e, em seguida, responde seguindo esse mesmo padrão.

O modelo não muda absolutamente nada. Seu conhecimento interno permanece exatamente o mesmo antes e depois. Ele apenas usa os exemplos diante dele para decidir como responder.

## Por que precisamos de In-Context Learning?

Vamos entender o problema primeiro.

Suponha que queiramos que um modelo realize uma nova tarefa, como classificar avaliações de clientes em "Feliz" e "Insatisfeito".

Tradicionalmente, coletaríamos milhares de avaliações, rotularíamos cada uma manualmente e, então, faríamos o **treinamento** do modelo com elas. Treinar significa alimentar o modelo repetidamente com exemplos para que ele ajuste suas configurações internas. Esse processo é lento, caro e exige máquinas potentes.

O problema dessa abordagem é que ela é cara e demorada para cada pequena tarefa.

É aí que o In-Context Learning entra em cena para resolver isso.

Com o In-Context Learning, não treinamos nada. Apenas escrevemos alguns exemplos dentro do prompt e pedimos ao modelo que siga o mesmo padrão. O modelo executa a nova tarefa imediatamente, sem nenhum treinamento.

## Como funciona o In-Context Learning?

Agora, vamos entender a parte prática do funcionamento.

Para compreender isso, precisamos primeiro saber um fato simples sobre um [grande modelo de linguagem (LLM)](/blog/como-funciona-llm-large-language-model). A única coisa que o modelo faz é prever a próxima palavra, repetidas vezes, com base em todo o texto que ele viu até aquele momento.

Digamos que digitamos "O céu é". O modelo analisa essas três palavras e prevê a próxima palavra mais provável, que é "azul". Depois, ele analisa "O céu é azul" e prevê a próxima palavra, e assim por diante.

Quando colocamos exemplos no prompt, esses exemplos passam a fazer parte do texto que o modelo está lendo. O modelo trata nossos exemplos como uma pista forte sobre qual tipo de palavra deve vir a seguir.

A melhor maneira de aprender isso é por meio de um exemplo.

Suponha que enviemos este prompt ao modelo:

```text
Traduza do inglês para o francês.

Inglês: cat
Francês: chat

Inglês: dog
Francês: chien

Inglês: house
Francês:
```

Aqui, demos dois exemplos primeiro. Mostramos que "cat" vira "chat" e "dog" vira "chien". Em seguida, pedimos "house" e deixamos a parte em francês em branco.

O modelo lê tudo isso como um único texto longo. Ele percebe o padrão claro: toda palavra em inglês é seguida de sua tradução em francês. Assim, quando chega ao espaço em branco após "house", ele prevê a palavra francesa "maison".

O resultado será:

```text
maison
```

Vamos visualizar esse fluxo abaixo:

```text
       Prompt que enviamos (o contexto)
+--------------------------------------+
|  Inglês: cat   ->  Francês: chat     |
|  Inglês: dog   ->  Francês: chien    |
|  Inglês: house ->  Francês: ______   |
+--------------------------------------+
                   ↓
    O modelo lê tudo como um texto só
                   ↓
        +----------------------+
        |  Identifica padrão:  |
        |  Inglês -> Francês   |
        +----------------------+
                   ↓
         Prevê a próxima palavra
                   ↓
             +----------+
             |  maison  |
             +----------+
```

Aqui, podemos ver que os dois exemplos estabelecem um padrão claro de mapeamento do inglês para o francês. O modelo lê tudo como um único texto longo, identifica esse padrão e prevê a próxima palavra `maison` para dar continuidade a ele.

Funciona perfeitamente. Nunca treinamos o modelo. Simplesmente mostramos o padrão, e o modelo o continuou.

É assim que o In-Context Learning funciona. Os exemplos no contexto estabelecem um padrão, e o modelo completa esse padrão prevendo as próximas palavras.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com seu esforço, você pode migrar para estas funções:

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

## Aprendizado Zero-shot, One-shot e Few-shot

Agora, vamos conhecer os três estilos comuns de In-Context Learning. A palavra **shot** aqui significa simplesmente um exemplo. Portanto, o número de shots representa a quantidade de exemplos que fornecemos.

**Zero-shot** significa que fornecemos zero exemplos. Damos apenas a instrução.

Veja abaixo o prompt para zero-shot:

```text
Traduza a palavra "house" do inglês para o francês.
```

Aqui, não demos nenhum exemplo. Apenas fornecemos uma instrução clara. O modelo usa o que já sabe e responde "maison". Isso funciona bem quando a tarefa é comum e fácil.

**One-shot** significa que fornecemos exatamente um exemplo.

Veja abaixo o prompt para one-shot:

```text
Inglês: cat
Francês: chat

Inglês: house
Francês:
```

Aqui, demos um exemplo: "cat" vira "chat". Esse único exemplo ajuda o modelo a entender o formato exato que desejamos. Em seguida, ele responde "maison".

**Few-shot** significa que fornecemos alguns exemplos, geralmente dois ou mais.

Veja abaixo o prompt para few-shot:

```text
Inglês: cat
Francês: chat

Inglês: dog
Francês: chien

Inglês: bird
Francês: oiseau

Inglês: house
Francês:
```

Aqui, demos três exemplos. Mais exemplos tornam o padrão ainda mais claro, fazendo com que o modelo se torne mais confiável. Isso é semelhante ao exemplo que vimos anteriormente.

Vamos visualizar os três estilos lado a lado abaixo:

```text
    Zero-shot             One-shot              Few-shot

+---------------+     +--------------+     +----------------+
| (sem exemplo) |     | cat -> chat  |     | cat -> chat    |
+---------------+     +--------------+     | dog -> chien   |
| house -> ?    |     | house -> ?   |     | bird -> oiseau |
+---------------+     +--------------+     +----------------+
                                           | house -> ?     |
                                           +----------------+

menos exemplos, padrão mais fraco ---> mais exemplos, padrão mais forte
```

Aqui, podemos observar que, à medida que avançamos do zero-shot para o few-shot, adicionamos mais exemplos ao prompt. Mais exemplos fortalecem o padrão, tornando o modelo mais confiável.

Se a tarefa for simples, o zero-shot é suficiente. Se a tarefa for complexa ou exigir um formato especial, o few-shot é melhor.

## Um exemplo prático, passo a passo

Agora, vamos pegar um caso de uso real para ver o In-Context Learning em ação com uma explicação clara passo a passo.

Suponha que queiramos classificar mensagens de clientes em "Feliz" ou "Insatisfeito". Essa tarefa é chamada de **classificação de sentimento**. Sentimento significa a emoção por trás do texto.

Usaremos um prompt few-shot como o mostrado abaixo:

```text
Classifique a mensagem como Feliz ou Insatisfeito.

Mensagem: A comida estava incrível e a equipe foi muito gentil.
Sentimento: Feliz

Mensagem: Esperei duas horas e meu pedido nunca chegou.
Sentimento: Insatisfeito

Mensagem: A melhor compra que fiz este ano.
Sentimento: Feliz

Mensagem: O produto quebrou logo no primeiro dia.
Sentimento:
```

Vamos acompanhar o que acontece internamente, passo a passo.

**Passo 1:** O modelo lê a instrução. Ele aprende que o objetivo é rotular cada mensagem como "Feliz" ou "Insatisfeito".

**Passo 2:** O modelo lê o primeiro exemplo. Uma mensagem positiva é mapeada para "Feliz". O modelo percebe essa conexão.

**Passo 3:** O modelo lê o segundo exemplo. Uma mensagem negativa é mapeada para "Insatisfeito". O padrão agora está mais claro.

**Passo 4:** O modelo lê o terceiro exemplo. Outra mensagem positiva é mapeada para "Feliz". O padrão agora está forte.

**Passo 5:** O modelo chega à mensagem final: "O produto quebrou logo no primeiro dia." Essa mensagem soa negativa. Portanto, o modelo prevê a próxima palavra como "Insatisfeito".

O resultado será:

```text
Insatisfeito
```

## O papel da janela de contexto

Agora, existe um limite importante que precisamos entender.

A **[janela de contexto](/blog/janela-de-contexto-context-window-llms)** é a quantidade máxima de texto que o modelo consegue ler de uma só vez. Ela inclui nossos exemplos, nossa instrução, nossa pergunta e a própria resposta do modelo.

Podemos visualizar a janela de contexto abaixo:

```text
+============= Janela de Contexto =============+
|                                              |
|   [ Instrução ]                              |
|   [ Exemplo 1 ]                              |
|   [ Exemplo 2 ]                              |
|   [ Exemplo 3 ]                              |
|   [ Nossa pergunta ]                         |
|   [ Resposta do modelo ]                     |
|                                              |
+==============================================+
   Tudo precisa caber dentro deste espaço fixo.
```

Aqui, podemos ver que a instrução, nossos exemplos, nossa pergunta e a resposta do modelo compartilham um único espaço fixo.

Se colocarmos exemplos demais no prompt, podemos ultrapassar o limite da janela de contexto. Quando isso acontece, ou a requisição falha ou parte do texto é cortada, e o modelo deixa de enxergá-la.

Portanto, devemos manter nossos exemplos curtos e relevantes. Precisamos incluir apenas os exemplos que realmente ajudam. Temos um artigo detalhado sobre [Engenharia de Contexto](/blog/engenharia-de-contexto-context-engineering) que aborda como decidir o que entra no contexto.

O In-Context Learning vive inteiramente dentro da janela de contexto. No momento em que a conversa termina, o modelo esquece tudo o que ensinamos a ele no prompt. Ele não se lembrará disso na próxima vez, porque o modelo em si nunca foi alterado.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## In-Context Learning vs Fine-tuning

Agora que aprendemos sobre In-Context Learning, é hora de compará-lo com outra abordagem chamada [fine-tuning](/blog/como-funciona-fine-tuning-llms), para sabermos quando usar cada uma.

O **fine-tuning** é o processo de treinar ainda mais um modelo com nossos próprios exemplos para que suas configurações internas mudem permanentemente. Após o fine-tuning, o modelo mantém o novo comportamento, mesmo sem exemplos no prompt.

Veja na tabela abaixo as diferenças entre In-Context Learning e Fine-tuning para facilitar o entendimento.

| In-Context Learning | Fine-tuning |
| --- | --- |
| Fornecemos exemplos dentro do prompt. | Treinamos o modelo com exemplos. |
| O modelo não muda. | O modelo muda permanentemente. |
| Sem custo de treinamento, funciona na hora. | Exige tempo, dados e poder computacional. |
| O modelo esquece após o fim do chat. | O modelo mantém o novo comportamento. |
| Limitado pelo tamanho da janela de contexto. | Não é limitado pela janela de contexto. |
| Ótimo para tarefas rápidas e experimentos. | Ótimo para tarefas grandes, repetidas e especializadas. |

Então, quando usamos cada abordagem?

Usamos In-Context Learning quando queremos um resultado rápido, quando temos apenas alguns exemplos e quando não queremos gastar dinheiro com treinamento. Funciona muito bem para testar ideias com agilidade.

Usamos fine-tuning quando temos uma grande quantidade de exemplos, quando a tarefa é muito específica para o nosso negócio e quando vamos repetir essa mesma tarefa milhões de vezes.

Escolhemos com base no nosso caso de uso.

Para dominar Fine-tuning, Parameter-Efficient Fine-Tuning (PEFT) e Engenharia de Prompt, você pode conferir nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School, onde estudamos esses temas em profundidade.

## Boas práticas para In-Context Learning

Agora, vamos conhecer algumas dicas simples para obter os melhores resultados com In-Context Learning.

**Dê instruções claras.** Comece sempre com uma instrução direta que diga ao modelo exatamente o que fazer. Uma instrução clara elimina confusões.

**Use um formato consistente.** Mantenha todos os exemplos na mesma estrutura. Se o primeiro exemplo usa "Mensagem:" e "Sentimento:", todos os exemplos devem usar os mesmos rótulos. O modelo segue o formato que definimos.

**Escolha bons exemplos.** Selecione exemplos que cubram os diferentes casos que o modelo enfrentará. Se esperamos tanto mensagens felizes quanto insatisfeitas, devemos mostrar ambos os tipos.

**Mantenha o prompt enxuto.** Lembre-se da janela de contexto. Inclua apenas os exemplos que realmente ajudam. Não encha o prompt com exemplos em excesso.

**A ordem importa.** Às vezes, o último exemplo influencia mais a resposta do que o primeiro. Por isso, posicione um exemplo forte e claro próximo ao final quando necessário.

Temos um artigo detalhado sobre [Engenharia de Prompt](/blog/engenharia-de-prompt-como-funciona) que explica passo a passo como escrever bons prompts.

Agora entendemos como o In-Context Learning funciona.

## Perguntas Frequentes

### O In-Context Learning altera os pesos do modelo?

Não. O In-Context Learning não altera o modelo de forma alguma. Seu conhecimento interno permanece exatamente o mesmo antes e depois. O modelo usa apenas os exemplos presentes no prompt para decidir como responder; por isso, assim que a conversa termina, ele esquece tudo o que ensinamos no prompt.

### Quantos exemplos devemos fornecer em um prompt few-shot?

Few-shot geralmente significa dois ou mais exemplos. Mais exemplos tornam o padrão mais claro, deixando o modelo mais confiável. Porém, cada exemplo ocupa espaço na janela de contexto, então devemos mantê-los curtos e relevantes, incluindo apenas aqueles que realmente ajudam.

### Quando um prompt zero-shot é suficiente?

Um prompt zero-shot é suficiente quando a tarefa é simples e comum, como traduzir uma única palavra. O modelo usa o que já sabe e segue a instrução clara. Quando a tarefa é mais complexa ou exige um formato específico, um prompt few-shot com exemplos funciona melhor.

### A ordem dos exemplos no prompt importa?

Sim. Às vezes, o último exemplo influencia a resposta mais do que o primeiro. Portanto, ajuda colocar um exemplo forte e claro perto do final do prompt. Também devemos manter todos os exemplos no mesmo formato, pois o modelo segue o padrão que estabelecemos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/in-context-learning).
