---
title: "Continual Learning em LLMs: como evitar o esquecimento catastrófico"
description: "Continual Learning é a capacidade de um LLM continuar aprendendo novas informações ao longo do tempo sem esquecer o que já aprendeu. Veja como funciona."
slug: continual-learning-esquecimento-catastrofico
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/continual-learning-in-llms.webp
imageCaption: "Ilustração conceitual sobre Continual Learning em LLMs e técnicas para prevenir o esquecimento catastrófico durante novos treinamentos."
comments: true
---

Continual Learning (aprendizado contínuo) é a capacidade de um modelo, como um LLM, continuar aprendendo novas informações ao longo do tempo, sem esquecer o que já aprendeu.

Neste artigo, vamos aprender sobre Continual Learning em LLMs. Vamos entender o que é, por que precisamos dele, o grande problema do esquecimento catastrófico (*catastrophic forgetting*), as abordagens usadas para resolvê-lo e onde ele é aplicado no mundo real.

Vamos abordar os seguintes tópicos:

- O que é Continual Learning?
- Por que precisamos de Continual Learning em LLMs?
- O grande problema: Esquecimento Catastrófico (Catastrophic Forgetting)
- Abordagens para Continual Learning em LLMs
- Desafios do Continual Learning
- Casos de uso no mundo real

## O que é Continual Learning?

**Continual Learning é a capacidade de um modelo continuar aprendendo novas informações ao longo do tempo, sem esquecer o que já aprendeu.**

Em palavras simples, Continual Learning = Contínuo + Aprendizado. O modelo continua aprendendo, repetidas vezes, à medida que novos dados chegam.

A melhor maneira de entender isso é com um exemplo. Digamos que temos uma criança. A criança aprende a andar. Depois, aprende a falar. Em seguida, aprende a ler. A criança não esquece como andar só porque aprendeu a ler. Ela continua adicionando novas habilidades sobre as habilidades antigas.

É exatamente isso que queremos dos nossos LLMs. Queremos que eles continuem aprendendo coisas novas, sem perder o conhecimento que já possuem.

## Por que precisamos de Continual Learning em LLMs?

O mundo continua mudando todos os dias. Novos acontecimentos surgem. Novos fatos aparecem. Novas tecnologias entram em cena. Novas palavras são adicionadas ao nosso idioma. Nossos LLMs precisam acompanhar esse mundo em constante mudança.

Digamos que treinamos um LLM no ano de 2023. O LLM sabe tudo até 2023. Mas e quanto aos acontecimentos de 2024, 2025 e 2026? O LLM não sabe sobre eles. O conhecimento do LLM fica desatualizado.

Portanto, temos duas opções para manter o LLM atualizado:

- **Opção 1:** Treinar o LLM novamente do zero com todos os dados antigos e os dados novos. Isso é muito caro. Consome muito tempo, dinheiro e poder computacional.
- **Opção 2:** Pegar o LLM existente e ensinar a ele apenas as novas informações. Isso é barato e rápido.

A Opção 2 é o que chamamos de Continual Learning. Continuamos atualizando o LLM com novos conhecimentos, sem precisar treiná-lo do zero.

A etapa de treinamento dentro da Opção 2 é o Fine-tuning. Temos um artigo detalhado sobre [Como funciona o fine-tuning?](/blog/como-funciona-fine-tuning-llms) que explica esse processo passo a passo.

Porém, há um detalhe importante. A Opção 2 tem um grande problema. Esse problema se chama Esquecimento Catastrófico (*Catastrophic Forgetting*).

## O grande problema: Esquecimento Catastrófico (Catastrophic Forgetting)

**Esquecimento Catastrófico é quando um modelo esquece o conhecimento antigo enquanto aprende um conhecimento novo.**

A melhor maneira de entender isso é usando um exemplo. Digamos que temos um LLM que sabe sobre Matemática, História e Ciências. Agora, queremos ensiná-lo sobre Esportes. Pegamos o LLM e o treinamos apenas com dados de Esportes.

O que acontece? O LLM agora sabe muito bem sobre Esportes. Mas ele esqueceu Matemática, História e Ciências.

Isso é o Esquecimento Catastrófico. O modelo esquece o conhecimento antigo de maneira catastrófica quando aprende coisas novas.

Por que isso acontece? Dentro de um LLM, existem bilhões de parâmetros. Esses parâmetros armazenam todo o conhecimento. Quando treinamos o LLM em novos dados, esses parâmetros são atualizados. A atualização desses parâmetros sobrescreve o conhecimento antigo.

É como escrever em um quadro branco. Se escrevermos coisas novas por cima das coisas antigas, as antigas são apagadas.

Veja um diagrama simples mostrando o que acontece:

```text
  Antes de treinar em Esportes:
  +------------+----------+----------+
  | Matemática | História | Ciências |
  +------------+----------+----------+

  Treinar APENAS em Esportes:
  +----------------------------------+
  | Esportes   Esportes   Esportes   |
  +----------------------------------+
   ^ conhecimento antigo sobrescrito
```

Aqui, podemos ver que o conhecimento antigo de Matemática, História e Ciências é sobrescrito pelo novo conhecimento de Esportes. O modelo passa a saber apenas a novidade.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você atua hoje, com dedicação você pode migrar para estas funções:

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

Então, a pergunta é: como podemos ensinar coisas novas ao LLM sem apagar as antigas? A resposta está nas diferentes abordagens de Continual Learning. Vamos conhecê-las.

## Abordagens para Continual Learning em LLMs

Existem principalmente três abordagens para resolver esse problema. Não se preocupe, vamos aprender cada uma delas em detalhes:

- Métodos baseados em Replay (*Replay-based methods*)
- Métodos baseados em Regularização (*Regularization-based methods*)
- Métodos de Isolamento de Parâmetros (*Parameter isolation methods*)

Vamos entender cada uma.

### Abordagem 1: Métodos baseados em Replay

**Nos métodos baseados em Replay, misturamos os dados novos com parte dos dados antigos e, em seguida, treinamos o modelo.**

Vamos usar o mesmo exemplo. Temos um LLM que sabe sobre Matemática, História e Ciências. Agora, queremos ensiná-lo sobre Esportes.

Em vez de treinar o LLM apenas com dados de Esportes, misturamos alguns exemplos de Matemática, História e Ciências junto com os dados de Esportes. Depois, treinamos o LLM nessa base mista.

Dessa forma, o LLM aprende Esportes, mas também continua praticando Matemática, História e Ciências. O LLM não esquece o conhecimento antigo.

É como um estudante se preparando para uma prova. O estudante não estuda apenas o capítulo novo. Ele também revisa os capítulos antigos. Assim, consegue se lembrar de tudo.

**Vantagem:** É simples e funciona bem na prática.

**Desvantagem:** Traz de volta o alto custo de treinamento. Para evitar o esquecimento, misturamos dados antigos com os novos, o que nos faz treinar em uma grande quantidade de dados extras toda vez. Isso custa mais poder computacional, mais tempo e mais dinheiro. Se misturarmos dados antigos demais, fica quase tão caro quanto treinar o modelo do zero — justamente o que estávamos tentando evitar.

O problema dessa abordagem é o alto custo de treinamento. Vamos ver como a próxima abordagem resolve essa questão.

### Abordagem 2: Métodos baseados em Regularização

**Nos métodos baseados em Regularização, protegemos os parâmetros importantes do modelo para que não sejam alterados em excesso.**

Vamos entender isso com um exemplo.

Dentro de um LLM, há bilhões de parâmetros. Alguns parâmetros são muito importantes para o conhecimento antigo. Outros parâmetros não são tão importantes assim.

Quando treinamos o LLM com novos dados, dizemos ao modelo: "Ei, você pode alterar livremente os parâmetros pouco importantes. Mas, por favor, não altere demais os parâmetros importantes."

Dessa forma, os parâmetros importantes permanecem quase inalterados. O conhecimento antigo é preservado. O modelo usa os parâmetros menos importantes para aprender o novo conhecimento.

Um método popular nessa categoria é o **Elastic Weight Consolidation (EWC)**. O EWC identifica quais parâmetros são importantes para o conhecimento antigo e os protege durante o novo treinamento.

É como uma pessoa que se muda para uma nova cidade. Ela aprende as novas ruas, as novas lojas e conhece novas pessoas. Porém, não esquece sua família e seus velhos amigos, porque essas memórias são muito importantes. O cérebro protege as memórias importantes.

**Vantagem:** Não precisamos armazenar os dados antigos.

**Desvantagem:** É difícil determinar exatamente quais parâmetros são importantes. Além disso, se protegermos parâmetros demais, o modelo não consegue aprender bem as coisas novas.

O problema dessa abordagem é o equilíbrio entre proteger o conhecimento antigo e aprender o novo. Vamos ver como a próxima abordagem resolve isso.

### Abordagem 3: Métodos de Isolamento de Parâmetros

**Nos métodos de Isolamento de Parâmetros, mantemos os parâmetros antigos congelados e adicionamos um pequeno conjunto de novos parâmetros para aprender o novo conhecimento.**

Digamos que temos um LLM com bilhões de parâmetros. Não tocamos nesses parâmetros de forma alguma. Nós os congelamos.

Em seguida, adicionamos um pequeno conjunto de novos parâmetros sobre o LLM. Treinamos apenas esses novos parâmetros com os dados novos.

Dessa maneira, o conhecimento antigo fica seguro dentro dos parâmetros congelados. O novo conhecimento é armazenado nos novos parâmetros.

É aqui que entra o **[LoRA (Low-Rank Adaptation)](/blog/lora-low-rank-adaptation-llms)** em ação. No LoRA, adicionamos matrizes pequenas ao LLM. Treinamos apenas essas matrizes pequenas nos novos dados. O LLM original não é tocado.

É como adicionar um novo capítulo a um livro. Os capítulos antigos permanecem iguais. O novo capítulo é adicionado ao final.

O [Prefix Tuning](/blog/prefix-tuning-como-funciona) pertence a essa mesma família. Nele, os novos parâmetros formam um pequeno prefixo que fornece chaves (*keys*) e valores (*values*) extras dentro de cada camada de atenção, enquanto o LLM original permanece congelado.

Aqui, podemos ver que o conhecimento antigo está totalmente seguro, porque nunca mexemos nos parâmetros originais do LLM.

**Vantagem:** O conhecimento antigo é totalmente preservado. Também é barato, porque treinamos apenas poucos parâmetros.

**Desvantagem:** Com o tempo, se continuarmos adicionando novos parâmetros para cada nova tarefa, o modelo vai ficando cada vez maior.

Agora que conhecemos todas as três abordagens, vamos vê-las lado a lado. Aqui está um diagrama simples comparando-as:

```text
  Baseado em Replay:
    Dados Novos + Dados Antigos
        |
        v
    Treina o modelo inteiro

  Baseado em Regularização (EWC):
    Parâmetros importantes ....... [PROTEGIDOS]
    Parâmetros pouco importantes . [livres para mudar]
        |
        v
    Treina nos Dados Novos

  Isolamento de Parâmetros (LoRA):
    Parâmetros originais ......... [CONGELADOS]
    Pequenos parâmetros novos .... [treináveis]
        |
        v
    Treina apenas os novos parâmetros
```

Aqui, podemos notar a diferença fundamental. Métodos baseados em Replay retreinam o modelo inteiro misturando dados antigos. Métodos baseados em Regularização protegem os parâmetros importantes durante o treinamento. Métodos de Isolamento de Parâmetros congelam completamente os parâmetros originais e treinam apenas um pequeno conjunto de novos parâmetros.

Para aprender Fine-tuning, Parameter-Efficient Fine-Tuning (PEFT) e LoRA em profundidade, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Uma alternativa: Retrieval-Augmented Generation (RAG)

Agora, a pergunta é: precisamos sempre atualizar o LLM para dar a ele novos conhecimentos? A resposta é não. É aqui que o RAG entra em cena.

Existe outro caminho. Podemos manter o LLM exatamente como está e fornecer o novo conhecimento a partir de fora.

Essa abordagem é chamada de **[Retrieval-Augmented Generation (RAG)](/blog/como-funciona-rag-retrieval-augmented-generation)**.

No RAG, armazenamos o novo conhecimento em um banco de dados externo. Quando o usuário faz uma pergunta, primeiro buscamos as informações relevantes nesse banco de dados. Em seguida, entregamos essas informações ao LLM junto com a pergunta. O LLM usa essas informações para responder.

Esse armazenamento externo geralmente é um banco de dados vetorial. Temos um artigo detalhado sobre [Como funciona um Banco de Dados Vetorial (Vector Database)?](/blog/banco-de-dados-vetorial-vector-database) que explica como ele armazena e pesquisa por significado.

Aqui está um diagrama simples mostrando como o RAG funciona:

```text
      Pergunta do Usuário
               |
               v
  +-----------------------+      +-----------------------+
  |   Recupera            |<-----|  Banco de Dados       |
  |   informações         |      |  Externo de           |
  |   relevantes          |      |  Conhecimento         |
  +-----------------------+      +-----------------------+
               |
               v
  +-----------------------------------+
  |   LLM                             |
  | (Pergunta + Informações)          |
  +-----------------------------------+
               |
               v
           Resposta
```

Aqui, podemos ver que o LLM em si nunca é alterado. O novo conhecimento vive no banco de dados externo. O LLM simplesmente lê as informações relevantes no momento de responder.

É como um estudante fazendo uma prova com consulta. O estudante não precisa decorar tudo. Ele pode consultar o livro sempre que precisar.

**Vantagem:** O LLM não precisa ser retreinado. Novas informações podem ser adicionadas instantaneamente apenas atualizando o banco de dados.

**Desvantagem:** O LLM não aprende verdadeiramente a nova informação. Ele apenas a lê quando precisa.

Portanto, o RAG não é exatamente Continual Learning. Porém, é uma maneira muito popular de manter LLMs atualizados com novas informações, sem o problema do Esquecimento Catastrófico.

Se você quiser se aprofundar em RAG e Bancos de Dados Vetoriais, confira o programa completo no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Desafios do Continual Learning

Continual Learning é um problema difícil. Vamos ver os principais desafios:

- **Esquecimento Catastrófico (Catastrophic Forgetting):** Como discutimos, esse é o maior problema.
- **Custo do replay:** Se usarmos métodos baseados em replay, treinamos nos dados antigos repetidamente, o que adiciona muito custo extra de treinamento.
- **Custo computacional:** Treinar um LLM, mesmo parcialmente, é caro.
- **Avaliação:** Como saber se o LLM realmente aprendeu o novo conhecimento sem esquecer o antigo? Precisamos de bons métodos de avaliação.
- **Estabilidade vs Plasticidade:** O modelo precisa ser estável o suficiente para lembrar coisas antigas e plástico o suficiente para aprender coisas novas. Acertar esse equilíbrio é difícil.
- **Qualidade dos dados:** Se os novos dados tiverem erros ou vieses, o LLM também aprenderá esses erros. Precisamos ter muito cuidado com a qualidade dos novos dados.

## Casos de uso no mundo real

Onde usamos Continual Learning em LLMs? Vamos ver alguns casos de uso importantes:

- **Manter o LLM atualizado com eventos atuais:** Notícias, placares esportivos, preços de ações, entre outros.
- **Adaptação de domínio:** Ensinar um LLM generalista a se tornar especialista em uma área específica, como medicina ou direito.
- **Personalização:** Ensinar ao LLM as preferências e o estilo de um usuário específico.
- **Correção de erros:** Se o LLM dá uma resposta incorreta, podemos ensinar a resposta correta sem retreinar do zero.
- **Adição de novos idiomas:** Ensinar um novo idioma ao LLM sem perder os idiomas antigos.

Agora sabemos onde podemos aplicar Continual Learning em LLMs.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Resumo

Isso foi tudo sobre Continual Learning em LLMs. Vamos recapitular rapidamente o que aprendemos:

- Continual Learning é a capacidade de um modelo continuar aprendendo novas informações sem esquecer as antigas.
- O principal problema é o Esquecimento Catastrófico (*Catastrophic Forgetting*), no qual o modelo esquece o conhecimento antigo enquanto aprende o novo.
- Existem três abordagens principais: baseada em Replay, baseada em Regularização e Isolamento de Parâmetros.
- O RAG é uma alternativa popular que fornece novos conhecimentos ao LLM a partir de fora, em vez de atualizar o próprio LLM.
- O Continual Learning é difícil por causa do custo de armazenamento, do custo computacional e do equilíbrio entre estabilidade e plasticidade.

Agora você compreende como funciona o Continual Learning em LLMs. O mundo da IA está mudando muito rápido. O Continual Learning é uma das áreas de pesquisa mais importantes hoje, porque ajuda nossos LLMs a permanecerem relevantes em um mundo que nunca para de mudar. É uma ideia fascinante, pois aproxima os nossos LLMs da maneira como nós, humanos, aprendemos.

## Perguntas Frequentes

### RAG é a mesma coisa que Continual Learning?

Não. O RAG não é exatamente Continual Learning. No RAG, o LLM nunca é alterado e apenas lê o novo conhecimento em um banco de dados externo quando necessário. O LLM não aprende verdadeiramente a nova informação, mas o RAG evita o Esquecimento Catastrófico e permite adicionar novas informações instantaneamente.

### Por que não simplesmente retreinar o LLM do zero com os novos dados?

Treinar o LLM novamente do zero com todos os dados antigos e novos é muito caro. Consome muito tempo, dinheiro e poder computacional. Ensinar ao LLM existente apenas as novas informações é barato e rápido — e é exatamente isso que o Continual Learning faz.

### O LoRA é uma boa escolha para Continual Learning?

Sim. O LoRA é um método de isolamento de parâmetros em que o LLM original permanece congelado e apenas pequenas matrizes novas são treinadas. O conhecimento antigo é totalmente preservado e o processo é barato, pois treinamos poucos parâmetros. A desvantagem é que o modelo continua crescendo se adicionarmos novos parâmetros para cada nova tarefa.

### O que é Elastic Weight Consolidation (EWC)?

Elastic Weight Consolidation (EWC) é um método popular baseado em regularização para Continual Learning. Ele identifica quais parâmetros são importantes para o conhecimento antigo e os protege durante o novo treinamento. O modelo então usa os parâmetros menos importantes para aprender o novo conhecimento.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/continual-learning-in-llms).
