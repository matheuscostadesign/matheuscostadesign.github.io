---
title: "Agentic RAG: o que é, como funciona e quando usar agentes na recuperação"
description: "Agentic RAG é um sistema RAG em que um Agente de IA decide quando buscar, o que buscar e quando parar, em vez de fazer uma única busca fixa antes de responder."
slug: agentic-rag-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/agentic-rag.webp
imageCaption: "Diagrama ilustrativo de Agentic RAG mostrando um agente de IA controlando buscas iterativas em múltiplas ferramentas"
comments: true
---

Agentic RAG é um tipo de RAG em que um Agente de IA decide como buscar informações, passo a passo, em vez de realizar apenas uma busca fixa antes de responder.

Neste artigo, vamos aprender sobre Agentic RAG — o que é, por que o RAG padrão não dá conta em cenários complexos, o loop do Agentic RAG, os três blocos fundamentais, os padrões mais comuns, quando utilizá-lo e as limitações que precisamos ter em mente.

Uma pergunta difícil frequentemente exige mais de uma busca. Algumas dessas buscas precisam consultar fontes diferentes. Outras dependem diretamente do que a busca anterior encontrou. O RAG padrão não consegue fazer nada disso. O Agentic RAG consegue.

**Agentic RAG = Agentic + RAG**

Neste artigo, vamos cobrir os seguintes tópicos:

- A Visão Geral
- Uma Revisão Rápida de RAG
- Uma Revisão Rápida de Agente de IA
- Por que o RAG Padrão Fica Curto
- O que é Agentic RAG?
- O Loop do Agentic RAG
- Os Três Blocos Fundamentais
- Passo a Passo com um Exemplo Real
- Padrões Comuns de Agentic RAG
- RAG Padrão vs Agentic RAG
- Quando Usar Agentic RAG
- Limitações do Agentic RAG
- Resumo Rápido

## A Visão Geral

Antes de entrar nos detalhes, vamos entender a visão geral.

A melhor maneira de pensar sobre isso é com uma analogia do mundo real. Suponha que queremos encontrar uma resposta em uma grande biblioteca.

**O RAG padrão é como um bibliotecário que traz apenas um livro.** Entregamos a pergunta. O bibliotecário escolhe o livro que melhor corresponde às palavras, entrega para nós e o LLM lê esse material para escrever a resposta. Uma única tentativa. Fim.

**O Agentic RAG é como um pesquisador.** O pesquisador lê a pergunta, pensa sobre onde procurar, escolhe uma seção, lê o conteúdo e decide se a resposta está ali. Se não estiver, o pesquisador volta, escolhe outra estante, executa uma busca complementar e continua até encontrar a resposta.

O fluxo do bibliotecário é rápido, mas não consegue se adaptar à pergunta. O fluxo do pesquisador é mais lento, mas consegue lidar com perguntas que exigem múltiplos passos.

Essa é exatamente a diferença entre RAG Padrão e Agentic RAG. O Agentic RAG transforma a recuperação em tentativa única em um loop conduzido por um [Agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) que continua trabalhando até conseguir responder bem.

Em palavras simples:

**Agentic RAG = RAG + um Agente de IA que controla as etapas de recuperação.**

## Uma Revisão Rápida de RAG

Antes de mergulhar no Agentic RAG, precisamos relembrar rapidamente o que é RAG.

**[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)** significa **Retrieval-Augmented Generation** (Geração Aumentada por Recuperação). O fluxo é simples:

- O usuário faz uma pergunta.
- Convertemos a pergunta em um [embedding](/blog/o-que-sao-embeddings).
- Buscamos em um [banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database) e puxamos os [chunks](/blog/estrategias-de-chunking-para-rag) mais relevantes.
- Passamos esses chunks junto com a pergunta para o LLM.
- O LLM gera a resposta final.

Uma variação inteligente na segunda etapa é o [HyDE](/blog/hyde-em-rag-como-funciona), no qual, em vez de gerar o embedding da pergunta crua, pedimos primeiro que o modelo escreva uma resposta hipotética e fazemos a busca com ela — um truque que frequentemente recupera chunks melhores.

Podemos visualizar esse fluxo abaixo:

```text
Pergunta do Usuário
     |
     v
+------------------+
|  Gerar Embedding |
|    da pergunta   |
+------------------+
     |
     v
+------------------+
|  Busca Vetorial  |
|  (chunks top-k)  |
+------------------+
     |
     v
+------------------+
|       LLM        |
|     (gerar)      |
+------------------+
     |
     v
  Resposta Final
```

Aqui podemos ver que o fluxo é uma linha reta. Não existem decisões no meio. Recupera uma vez. Gera uma vez. Retorna. Esse é o fluxo do bibliotecário.

Em um sistema RAG em produção, um Reranker costuma ficar entre a recuperação e o LLM para reordenar esses chunks principais pela relevância real. Temos um artigo detalhado sobre [como funciona um Reranker](/blog/reranker-em-rag-como-funciona) que cobre essa etapa de ponta a ponta.

## Uma Revisão Rápida de Agente de IA

Agora, vamos relembrar o que é um Agente de IA.

Um [Agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) é um sistema que usa um LLM como cérebro e opera em um loop. O LLM planeja o próximo passo, recomenda uma ferramenta, observa o resultado e decide o que fazer em seguida. Não é um prompt de disparo único. É um loop de raciocínio com acesso a ferramentas. Esse é o pesquisador da nossa analogia.

**Planejando sua migração para a área de IA?**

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Por que o RAG Padrão Fica Curto

O RAG padrão funciona para perguntas simples. Mas, no momento em que a pergunta fica mais difícil, ele falha. O motivo é simples: nosso bibliotecário só sabe combinar palavras. Ele não sabe raciocinar, não sabe fazer buscas complementares e não sabe decidir onde procurar.

Vamos ver os problemas que isso causa.

**Problema 1: Perguntas multi-hop (múltiplos saltos).**

Suponha que o usuário pergunte:

> "Qual foi a receita do Q4 da empresa que adquiriu a Acme em 2023?"

Para responder isso, primeiro precisamos descobrir qual empresa adquiriu a Acme em 2023. Só depois disso podemos recuperar a receita do Q4 daquela empresa. Uma única recuperação não consegue fazer isso. O bibliotecário vê a pergunta longa e tenta encontrar um único livro correspondente. Esse livro não existe.

**Problema 2: Consultas ambíguas.**

O usuário pergunta: "E sobre a nova política?"

O sistema de recuperação não faz ideia de qual política se trata. O RAG padrão puxará chunks aleatórios e a resposta ficará errada. O bibliotecário não para para perguntar "qual política?". Ele apenas combina palavras e entrega um livro.

**Problema 3: Múltiplas fontes de dados.**

Algumas perguntas precisam de um banco de dados SQL. Outras precisam de um banco vetorial. Outras exigem uma busca em tempo real na web. O RAG padrão consulta apenas uma fonte. Ele não consegue escolher a fonte certa. Nosso bibliotecário só conhece uma biblioteca. Se a resposta estiver em um banco de dados relacional, na web ou em um grafo de relacionamentos, o bibliotecário não consegue alcançá-la.

**Problema 4: Baixa qualidade na recuperação.**

Às vezes, os chunks recuperados no topo não são relevantes. O RAG padrão não sabe disso. Ele simplesmente passa o que encontrou para o LLM. O LLM então inventa a resposta. O bibliotecário entrega o que melhor combinou com as palavras, sem verificar se o livro realmente contém a resposta.

Percebe o problema? O RAG padrão é rígido. Ele não consegue se adaptar.

É aqui que entra o **Agentic RAG** ao resgate. Substituímos o bibliotecário por um pesquisador.

## O que é Agentic RAG?

**Agentic RAG é um sistema em que um Agente de IA conduz o processo de recuperação.** Em vez de uma etapa fixa de recuperar-e-gerar, o agente decide cada passo dentro de um loop.

O agente decide:

- Essa pergunta realmente precisa de recuperação?
- Qual ferramenta ou fonte de dados devemos usar?
- Como deve ser a consulta de busca?
- Os chunks recuperados são bons o suficiente para responder?
- Devemos buscar novamente com uma consulta melhor?
- Devemos combinar resultados de múltiplas fontes?
- Quando podemos parar e escrever a resposta final?

Essa é uma grande mudança. A recuperação deixa de ser um pipeline fixo e passa a ser uma decisão tomada pelo agente a cada etapa. O bibliotecário foi substituído pelo pesquisador.

## O Loop do Agentic RAG

Vamos ver o loop em ação.

```text
Pergunta do Usuário
     |
     v
+----------------------+
|     Agente de IA     |
|       (o LLM)        |
+----------------------+
     |
     | pensa: "Preciso recuperar dados?
     |         Qual ferramenta? Qual busca?"
     v
+----------------------+
| Ferramenta de Busca  |
| (vetor / SQL /       |
|  web / grafo)        |
+----------------------+
     |
     | retorna chunks
     v
+----------------------+
|     Agente de IA     |
|      avalia:         |
|  "Bom o suficiente?" |
+----------------------+
     |
     +--- Não --> buscar novamente com uma nova consulta
     |
     +--- Sim --> gerar a resposta final
```

Aqui podemos ver que o agente está no controle. Ele executa o loop até ter informações suficientes.

## Os Três Blocos Fundamentais

O Agentic RAG possui três blocos fundamentais. Vamos decodificar cada um deles.

**1. O Agente (O Cérebro)**

Essa é a mente do pesquisador. É um LLM que faz o raciocínio. Ele lê a pergunta, planeja o próximo passo, recomenda a ferramenta e avalia o resultado.

**2. As Ferramentas (As Mãos)**

Esses são os recursos que nosso pesquisador pode alcançar. Um pesquisador real usa fontes diferentes para perguntas diferentes. O agente tem as mesmas opções:

- **[Busca vetorial](/blog/busca-ann-approximate-nearest-neighbor):** para encontrar texto por significado em documentos
- **Busca por palavras-chave:** para correspondências exatas de termos
- **Consulta SQL:** para dados estruturados em um banco de dados
- **Busca na web:** para informações atualizadas na internet
- **Consulta em grafo de conhecimento:** para relacionamentos entre entidades

O agente recomenda a ferramenta certa com base na pergunta, exatamente como um pesquisador caminha até a estante correta.

**3. O Loop (O Fluxo de Trabalho)**

Esse é o vai e vem entre a mente do pesquisador e os recursos. É o runtime que conecta o agente e as ferramentas. Ele chama o agente, executa a ferramenta recomendada pelo agente, devolve o resultado ao agente e repete o processo.

Ao longo do loop, o runtime mantém o registro de todos os passos anteriores — as ações que o agente tomou e os resultados que observou. Esse registro contínuo é chamado de **scratchpad** ou [**memória de agente**](/blog/memoria-em-agentes-de-ia). O agente lê esse registro a cada passo para saber o que já tentou e o que já aprendeu.

**Nota:** O LLM dentro do agente não chama a ferramenta por conta própria. O LLM apenas gera texto — o nome da ferramenta a ser usada e os argumentos. O runtime em volta do LLM é quem realmente executa a ferramenta e devolve o resultado. Essa distinção é importante.

Para construir um Tutor de IA do zero — aprendendo RAG, uso de ferramentas em Agentes, Memória em Agentes e Bancos de Dados Vetoriais — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Passo a Passo com um Exemplo Real

A melhor maneira de aprender isso é com um exemplo prático.

Digamos que o usuário pergunte:

> "Qual foi a receita do Q4 da empresa que adquiriu a Acme em 2023?"

Veja como o Agentic RAG lida com isso. Observe o agente atuando como um pesquisador.

**Passo 1:** O agente lê a pergunta. Ele pensa: "Essa é uma pergunta multi-hop. Primeiro preciso descobrir quem adquiriu a Acme em 2023."

**Passo 2:** O agente recomenda a ferramenta de **busca na web** com a consulta: `empresa que adquiriu a Acme em 2023`.

**Passo 3:** A busca na web retorna: "A Globex adquiriu a Acme em 2023."

**Passo 4:** O agente atualiza seu plano. Agora ele precisa da receita do Q4 de 2023 da Globex.

**Passo 5:** O agente recomenda a ferramenta de **busca vetorial** sobre os relatórios financeiros internos com a consulta: `Globex receita Q4 2023`.

**Passo 6:** A busca vetorial retorna chunks do relatório financeiro do Q4 da Globex.

**Passo 7:** O agente avalia os chunks: "Sim, esses chunks contêm o valor da receita. Já tenho o suficiente."

**Passo 8:** O agente gera a resposta final usando as informações reunidas.

**Nota:** Na prática, a busca na web retorna vários trechos ruidosos. O agente lê esses trechos e extrai a resposta. Mostramos uma resposta limpa acima apenas para facilitar o entendimento.

Às vezes, o agente combina resultados de duas fontes em um único passo. Por exemplo, ele puxa uma definição de um banco vetorial e notícias recentes de uma busca na web antes de responder.

O RAG padrão não conseguiria fazer isso. Ele faria uma única recuperação com a pergunta original e falharia. O Agentic RAG quebrou a pergunta em duas etapas, usou duas ferramentas diferentes e respondeu corretamente. O pesquisador fez o trabalho que o bibliotecário não conseguiu fazer.

Problema resolvido. Esse é o poder do Agentic RAG.

O mesmo tipo de raciocínio também pode substituir a própria busca vetorial. Temos um artigo detalhado sobre [Vectorless RAG](/blog/vectorless-rag-sem-banco-vetorial) que explica como um LLM navega pela estrutura de um documento em vez de comparar vetores.

## Padrões Comuns de Agentic RAG

Agentic RAG é uma ideia geral. Com o tempo, alguns padrões específicos se tornaram populares. Vamos olhar rapidamente três deles.

**RAG no estilo ReAct.** O agente segue um [loop de "pensar, agir, observar"](/blog/loop-de-agente-de-ia). Ele pensa sobre o que fazer, executa uma ação como uma recuperação, observa o resultado e repete. Nosso exemplo passo a passo acima é um fluxo no estilo ReAct. Temos um artigo detalhado sobre [Agente ReAct](/blog/agente-react-como-funciona) que explica esse padrão em profundidade.

**Self-RAG.** O agente avalia suas próprias recuperações em dois critérios — **relevância** (os chunks têm relação com a pergunta?) e **suporte** (os chunks realmente sustentam a resposta?). Caso contrário, o agente descarta ou confia menos nesses trechos antes de gerar. O Self-RAG foca no controle de qualidade daquilo que o agente busca.

**Corrective RAG (também chamado de CRAG).** O agente recomenda uma fonte alternativa (fallback) quando a recuperação principal é ruim. Por exemplo, se a busca vetorial não retornar nada útil, o agente recorre a uma busca em tempo real na web. O CRAG foca em robustez quando a fonte principal falha.

Todos os três compartilham a mesma ideia central: o agente decide o que acontece a cada etapa. Eles diferem no foco — estilo de raciocínio, controle de qualidade ou robustez.

Se você quiser se aprofundar no padrão ReAct e na avaliação ponta a ponta de agentes, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## RAG Padrão vs Agentic RAG

Vamos colocar em tabela as diferenças entre o RAG Padrão e o Agentic RAG para facilitar o entendimento e ajudar você a decidir qual usar no seu caso de uso.

| Aspecto | RAG Padrão | Agentic RAG |
| --- | --- | --- |
| Fluxo | Pipeline fixo | Loop dinâmico |
| Número de recuperações | Uma | Várias, conforme necessário |
| Ferramentas usadas | Uma (geralmente busca vetorial) | Várias (vetor, SQL, web, etc.) |
| Reescrita de consulta | Não | Sim |
| Verificação de qualidade nos chunks recuperados | Não | Sim |
| Perguntas multi-hop | Não consegue lidar | Consegue lidar |
| Latência | Baixa | Maior |
| Custo | Baixo | Maior |
| Complexidade de construção | Simples | Mais complexa |

## Quando Usar Agentic RAG

Use Agentic RAG quando:

- O usuário faz **perguntas multi-hop** que exigem informações de mais de uma busca.
- Os dados vivem em **múltiplas fontes** (banco vetorial, SQL, web, arquivos).
- As perguntas são **ambíguas** e precisam de [reescrita](/blog/query-rewriting-e-multi-query-retrieval) antes da recuperação.
- A **qualidade da recuperação importa mais do que a latência**, como em casos de uso de pesquisa, jurídico ou médico.
- O sistema precisa **decidir se a recuperação é sequer necessária**. Para saudações ou conversa informal, não é preciso fazer nenhuma busca.

Use RAG Padrão quando:

- As perguntas são simples e diretas.
- Os dados vivem em um único lugar.
- Latência e custo importam mais do que profundidade.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Limitações do Agentic RAG

Um pesquisador leva mais tempo e custa mais caro do que um bibliotecário. O mesmo vale para o Agentic RAG. Ele é poderoso, mas traz trade-offs.

- **Maior latência.** Cada etapa do loop equivale a uma ou mais chamadas de LLM. O usuário espera mais tempo.
- **Maior custo.** Cada etapa do loop é uma chamada de LLM, e os resultados das ferramentas são enviados de volta no próximo prompt. Mais passos significam mais tokens, o que resulta em uma conta de API mais alta.
- **Mais difícil de depurar.** As decisões do agente não são fixas. A mesma pergunta pode seguir caminhos diferentes em execuções distintas.
- **Pode ficar em loop por tempo demais.** Sem uma regra de parada, o agente pode continuar tentando indefinidamente e nunca encerrar. Regras comuns de parada incluem: o LLM sinalizar que terminou, a confiança do agente na resposta ser alta o suficiente ou atingir um número máximo de etapas.
- **Mais peças móveis.** Precisamos projetar ferramentas, prompts, [etapas de avaliação](/blog/avaliacao-de-agentes-de-ia) e regras de parada. Um sistema simples se torna um sistema complexo.

Precisamos manter esses trade-offs em mente ao projetar o sistema.

## Resumo Rápido

Vamos recapitular o que aprendemos:

- **RAG Padrão** é um pipeline fixo: recupera uma vez, gera uma vez.
- **Agentic RAG** é um loop em que um Agente de IA conduz cada etapa da recuperação.
- O agente decide quando recuperar, o que recuperar, de onde recuperar e se deve recuperar novamente.
- Ele tem três partes: o **agente**, as **ferramentas** e o **loop**, com um **scratchpad** que registra os passos anteriores.
- Padrões comuns incluem **RAG no estilo ReAct**, **Self-RAG** e **Corrective RAG (CRAG)**.
- Ele se destaca em **perguntas multi-hop, múltiplas fontes de dados e consultas ambíguas**.
- Os trade-offs são **maior latência, maior custo e maior complexidade**.

O RAG Padrão é o bibliotecário que traz um único livro. O Agentic RAG é o pesquisador que continua investigando até encontrar a resposta. Usamos Agentic RAG quando o RAG Padrão não é suficiente.

## Perguntas Frequentes

### Agentic RAG é sempre melhor que o RAG padrão?

Não. O Agentic RAG nem sempre é a melhor escolha. Ele apresenta maior latência, maior custo e maior complexidade de construção. Quando as perguntas são simples e diretas, os dados ficam em um único lugar e latência e custo importam mais do que profundidade, o RAG padrão é a melhor opção.

### O LLM no Agentic RAG chama as ferramentas de busca por conta própria?

Não. O LLM apenas gera texto, que corresponde ao nome da ferramenta a ser utilizada e aos seus argumentos. O runtime em volta do LLM é quem realmente executa a ferramenta e devolve o resultado para o agente. Essa distinção é importante quando projetamos o sistema.

### Como um agente de Agentic RAG sabe quando parar de buscar?

O agente para quando uma regra de parada é atendida. Regras de parada comuns incluem o LLM sinalizar que concluiu, a confiança do agente na resposta atingir um nível alto o suficiente ou um limite máximo de etapas ser alcançado. Sem uma regra de parada, o agente pode continuar tentando sem nunca parar.

### Toda pergunta precisa de recuperação no Agentic RAG?

Não. O agente primeiro decide se a pergunta realmente precisa de recuperação. Para saudações ou conversas informais, nenhuma busca é necessária, então o agente responde diretamente. Essa é uma das razões para usar Agentic RAG em vez de um pipeline fixo que sempre executa uma busca.

### Qual é a diferença entre Self-RAG e Corrective RAG?

O Self-RAG trata de controle de qualidade, enquanto o Corrective RAG trata de robustez. No Self-RAG, o agente avalia suas próprias recuperações quanto à relevância e ao suporte antes de gerar a resposta. No Corrective RAG, o agente recorre a outra fonte, como uma busca em tempo real na web, quando a recuperação principal é ruim.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/agentic-rag).
