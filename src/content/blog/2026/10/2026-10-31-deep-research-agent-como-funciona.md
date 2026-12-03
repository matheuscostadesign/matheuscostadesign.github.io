---
title: "Deep Research Agent: como funciona a arquitetura de um agente de pesquisa profunda"
description: "Entenda como um Deep Research Agent planeja, pesquisa múltiplas fontes em loop, identifica lacunas e gera relatórios detalhados com citações em minutos."
slug: deep-research-agent-como-funciona
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/deep-research-agent.webp
imageCaption: "Arquitetura de um Deep Research Agent com planejamento, ciclo de busca e leitura, reflexão e geração de relatório com citações."
comments: true
---

Um Deep Research Agent (agente de pesquisa profunda) é um sistema de IA que recebe uma pergunta ampla, elabora um plano, pesquisa na web diversas vezes, lê muitas fontes, verifica o que ainda está faltando e, em seguida, escreve um relatório detalhado com fontes. Ele faz em minutos o que um pesquisador humano levaria horas para realizar.

Neste artigo, vamos aprender como funciona um Deep Research Agent. Também veremos por que uma resposta normal de LLM não é suficiente para perguntas complexas, como o agente planeja, pesquisa, lê, faz anotações e encontra lacunas em loop, como vários agentes auxiliares podem pesquisar em paralelo, como o relatório final com fontes é escrito e onde a pesquisa profunda funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O problema de uma resposta normal de LLM
- O que é um Deep Research Agent?
- Como funciona um Deep Research Agent?
- Passo 1: Entender a pergunta
- Passo 2: Criar um plano de pesquisa
- Passo 3: Pesquisar e ler
- Passo 4: Fazer anotações
- Passo 5: Refletir e encontrar as lacunas
- Passo 6: Escrever o relatório com fontes
- Vários agentes trabalhando juntos
- Um exemplo simples de código
- Chat normal vs. pesquisa profunda
- Onde funciona bem e onde falha

## O problema de uma resposta normal de LLM

Suponha que perguntemos a um LLM: "Nossa pequena empresa deveria migrar dos nossos próprios servidores para a nuvem? Compare o custo, a segurança e o esforço para uma equipe de 20 pessoas."

Essa é uma pergunta grande. Uma boa resposta precisa de muitos fatos: preços atuais, relatórios de segurança, relatos reais de outras empresas e opiniões de especialistas.

Um chat normal com LLM faz uma de duas coisas:

- Responde a partir da memória, que pode estar desatualizada ou incorreta.
- Faz uma busca rápida, lê duas ou três páginas e escreve uma resposta curta.

Nenhuma das duas opções é suficiente. Um pesquisador humano gastaria horas: criando um plano, pesquisando repetidas vezes, lendo de 30 a 50 páginas, anotando o que cada fonte diz, percebendo o que ainda falta e, por fim, escrevendo um relatório.

É aí que o Deep Research Agent entra em cena. Ele faz exatamente o mesmo que um pesquisador cuidadoso faria, mas de forma automática.

## O que é um Deep Research Agent?

**Um Deep Research Agent é um agente de IA que pesquisa uma pergunta em várias rodadas de busca e leitura e, em seguida, escreve um relatório longo e organizado com links para suas fontes.**

Um [agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) é um sistema construído em torno de um LLM (Large Language Model) que [trabalha em loop](/blog/loop-de-agente-de-ia): ele pensa, usa uma ferramenta, analisa o resultado e repete até que o trabalho esteja concluído. Uma **ferramenta** (tool) é [uma função que o LLM pode pedir para o nosso código executar](/blog/function-calling-em-llms-como-funciona). Um agente de pesquisa profunda usa principalmente duas ferramentas: `web_search`, que pesquisa na internet e retorna uma lista de resultados, e `read_page`, que abre uma página da web e retorna o seu texto.

Pense em um estudante que recebe um trabalho escolar: "Escreva um relatório sobre como as abelhas produzem mel." Um estudante preguiçoso copia o primeiro resultado. Um bom estudante faz o seguinte:

- Cria uma lista de subtópicos: o que as abelhas comem, como o néctar vira mel, como a colmeia o armazena.
- Vai à biblioteca e lê vários livros.
- Escreve anotações em fichas, colocando o nome do livro em cada ficha.
- Olha para as anotações e diz: "Ainda não sei por que o mel não estraga. Deixe-me pesquisar isso."
- Por fim, escreve o relatório e lista os livros utilizados.

Um Deep Research Agent é esse bom estudante. Muitos produtos de IA hoje oferecem esse recurso, frequentemente com o nome "Deep Research".

Para aprender sobre Agentes de IA, IA Agêntica e uso de ferramentas em agentes, e construir um AI Coding Agent do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como funciona um Deep Research Agent?

Agora é hora de aprender como ele realmente funciona. Todo o processo se parece com o diagrama abaixo:

```text
                Pergunta do usuário
                         ↓
            [1] Entender a pergunta
       (perguntar ao usuário se algo não está claro)
                         ↓
           [2] Criar um plano de pesquisa
          (dividir em perguntas menores)
                         ↓
  +-----------------------------------------------+
  |            [3] Pesquisar e ler                | <---+
  |                      ↓                        |     |
  |   [4] Fazer anotações (com links das fontes)  |     |
  |                      ↓                        |     |
  |   [5] Refletir: o que ainda está faltando?    | ----+
  |   (se algo estiver faltando, pesquisar de novo)|
  +-----------------------------------------------+
                         ↓
               informação suficiente
                         ↓
        [6] Escrever o relatório com fontes
```

Aqui podemos ver que o Passo 3, o Passo 4 e o Passo 5 formam um loop. O agente continua pesquisando até acreditar que tem informação suficiente. Esse loop é o que torna a pesquisa "profunda".

Vamos entender cada passo um por um.

## Passo 1: Entender a pergunta

Primeiro, o agente lê a nossa pergunta com atenção. Muitas ferramentas de pesquisa profunda nos fazem algumas perguntas curtas antes de começar, caso algo não esteja claro.

Para a nossa pergunta sobre nuvem, ele pode perguntar: "Em qual país você está? Você tem um limite de orçamento? Precisa seguir alguma regulamentação de dados?"

Assim que respondemos, o agente passa a ter um objetivo claro. Esse passo é importante porque a pesquisa consome tempo e dinheiro. Se o agente entender errado a pergunta, toda essa pesquisa será desperdiçada.

## Passo 2: Criar um plano de pesquisa

Em seguida, o agente divide a pergunta grande em perguntas menores que são mais fáceis de pesquisar. Isso é chamado de **planejamento** (planning). Temos um artigo detalhado sobre [Agente Plan-and-Execute](/blog/agente-plan-and-execute-como-funciona) que explica esse padrão de planejamento em profundidade.

Para o nosso exemplo, o plano pode ficar assim:

```text
Plano:
  Q1: Quanto custa manter os sistemas de 20 pessoas em servidores próprios?
  Q2: Quanto custa a mesma estrutura nos principais provedores de nuvem?
  Q3: Quais são os riscos de segurança de cada opção?
  Q4: Quanto tempo geralmente leva uma migração para a nuvem?
  Q5: Quais problemas pequenas empresas semelhantes enfrentaram?
```

Aqui, cada pergunta pequena pode ser pesquisada separadamente. Uma pergunta grande e vaga é difícil de buscar. Cinco perguntas claras são fáceis de pesquisar.

## Passo 3: Pesquisar e ler

Depois disso, para cada pergunta menor, o agente escreve consultas de busca e chama a ferramenta `web_search`.

A busca retorna uma lista de links com trechos curtos (snippets). O agente escolhe os links mais úteis e chama `read_page` para abri-los e obter o texto completo.

Aqui, o agente se comporta como um humano. Ele não confia apenas no primeiro resultado. Ele pesquisa com palavras diferentes, abre várias páginas e dá preferência a boas fontes, como páginas oficiais de preços, artigos científicos e sites de notícias confiáveis.

**Planejando sua transição para IA?**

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Passo 4: Fazer anotações

Páginas da web são longas. O LLM só consegue manter uma quantidade limitada de texto diante de si ao mesmo tempo. Esse limite é chamado de **[janela de contexto (context window)](/blog/janela-de-contexto-context-window-llms)**. Ela funciona como uma mesa com espaço limitado.

Se o agente mantivesse todas as páginas completas em cima da mesa, a mesa transbordaria após poucas páginas.

Por isso, o agente faz anotações. Depois de ler uma página, ele registra apenas os fatos úteis e, para cada fato, guarda o link onde o encontrou.

```text
Nota: Servidor em nuvem para equipe pequena custa cerca de X por mês.
Fonte: https://example.com/pricing
```

Aqui, a anotação é curta e o link da fonte viaja junto com ela. Esse link será usado mais tarde para mostrar de onde veio cada afirmação.

## Passo 5: Refletir e encontrar as lacunas

Agora, o agente olha para todas as suas anotações e se pergunta:

- Eu respondi a todas as perguntas do meu plano?
- Duas fontes discordam entre si? Se sim, qual delas é mais confiável?
- Eu encontrei algo novo que exige mais pesquisa?

Esse ato de pensar sobre o próprio progresso é chamado de **[reflexão (reflection)](/blog/reflection-agent-agente-de-reflexao)**.

Digamos que as anotações tenham informações sólidas sobre custos, mas quase nada sobre quanto tempo leva a migração. O agente percebe essa lacuna e volta ao Passo 3 com novas buscas focadas apenas nessa lacuna.

Ele também aprende enquanto lê. Suponha que descubra que muitas empresas enfrentaram cobranças surpresa ao transferir dados para fora da nuvem. Isso não estava no plano original. Um bom agente adiciona uma nova pergunta sobre esse ponto.

O loop termina quando o agente decide que já tem informações suficientes ou quando atinge um limite que definimos, como um número máximo de buscas ou um limite de tempo.

## Passo 6: Escrever o relatório com fontes

Por fim, o agente pega todas as suas anotações e escreve o relatório. Um bom relatório possui:

- Um resumo curto no topo.
- Seções para cada parte da pergunta.
- Uma tabela comparativa quando isso ajuda.
- Uma recomendação clara.
- **Citações**, ou seja, links que mostram a fonte de cada afirmação importante.

As citações são muito importantes. Elas nos permitem clicar e conferir os fatos por conta própria. É assim que identificamos erros.

## Vários agentes trabalhando juntos

Alguns sistemas de pesquisa profunda usam [uma equipe de agentes](/blog/sistemas-multiagentes-ia) em vez de apenas um agente.

Pense em um editor de jornal e seus repórteres. O editor recebe uma grande pauta, divide-a em partes e envia cada repórter para cobrir uma parte. Os repórteres trabalham ao mesmo tempo. Depois, o editor reúne todas as descobertas em uma única matéria.

Da mesma maneira:

- Um **agente líder (lead agent)** cria o plano e divide o trabalho em partes.
- Vários **agentes auxiliares**, também chamados de **[subagentes (sub-agents)](/blog/subagentes-de-ia-como-funcionam)**, pesquisam cada um uma parte ao mesmo tempo. Isso é chamado de trabalhar **em paralelo**.
- Cada auxiliar retorna um resumo curto do que encontrou.
- O agente líder combina esses resumos e escreve o relatório.

Podemos visualizar isso conforme o diagrama abaixo:

```text
               +-----------------+
               |  Agente líder   |
               +-----------------+
                        ↓
       +----------------+----------------+
       ↓                ↓                ↓
  +----------+    +-----------+    +----------+
  | Auxiliar |    | Auxiliar  |    | Auxiliar |
  |  Custo   |    | Segurança |    | Esforço  |
  +----------+    +-----------+    +----------+
       ↓                ↓                ↓
       +----------------+----------------+
                        ↓
             +---------------------+
             |    Agente líder     |
             | escreve o relatório |
             +---------------------+
```

Aqui podemos notar dois benefícios. Primeiro, o processo é mais rápido porque os auxiliares trabalham juntos. Segundo, cada auxiliar tem a sua própria mesa limpa, ou seja, a sua própria janela de contexto, de modo que a mesa do agente líder permanece organizada e recebe apenas resumos curtos.

A desvantagem é que vários agentes usam muito mais tokens, e nós pagamos por cada token que o LLM lê ou escreve. Portanto, uma equipe de agentes custa mais caro do que um único agente.

Se você quiser se aprofundar em Subagentes, Sistemas Multiagentes e em como projetar um Deep Research Agent, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School, onde cobrimos tudo isso em detalhes.

## Um exemplo simples de código

Vamos ver o loop principal em um pequeno exemplo em Python. Ele foi escrito apenas para fins de entendimento.

```python
def deep_research(question, max_rounds=5):
    plan = llm(f"Break this into smaller search questions: {question}")
    notes = []

    for _ in range(max_rounds):
        for sub_question in plan:
            for link in web_search(sub_question)[:3]:
                page = read_page(link)
                facts = llm(f"Extract facts for '{sub_question}': {page}")
                notes.append({"facts": facts, "source": link})

        plan = llm(f"Given these notes {notes}, what is still missing? "
                   f"Return new questions, or an empty list if done.")
        if not plan:
            break

    return llm(f"Write a report on '{question}' using {notes}. "
               f"Cite the source for every claim.")
```

Aqui temos:

- `llm(...)` é a nossa função que envia texto ao LLM e retorna a resposta. Apenas para facilitar o entendimento, assumimos que ela retorna uma lista quando pedimos uma lista de perguntas.
- `web_search` e `read_page` são as duas ferramentas que conhecemos anteriormente.
- Primeiro, o LLM cria um plano, que é uma lista de perguntas menores.
- Para cada pergunta, pesquisamos na web, abrimos os 3 primeiros links e guardamos apenas os fatos úteis junto com o link.
- Após cada rodada, o LLM analisa as anotações e decide o que ainda está faltando. Isso se torna o novo plano.
- Se não faltar nada, nós paramos. Caso contrário, paramos após `max_rounds` rodadas para que ele não rode indefinidamente.
- Por fim, o LLM escreve o relatório e cita as fontes.

Sistemas reais são maiores, mas seguem esse mesmo loop: planejar, pesquisar, ler, anotar, refletir e repetir.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos de IA e Machine Learning diretamente na sua caixa de entrada.

## Chat normal vs. pesquisa profunda

Veja na tabela abaixo as diferenças entre uma resposta normal de chat e a pesquisa profunda para facilitar o entendimento.

| Aspecto | Resposta normal de chat | Pesquisa profunda |
| --- | --- | --- |
| Tempo | Alguns segundos | Vários minutos ou mais |
| Buscas | Nenhuma ou uma busca rápida | Muitas buscas em rodadas |
| Fontes lidas | Poucas | Dezenas |
| Planejamento | Não | Sim, divide a pergunta em partes |
| Verifica lacunas | Não | Sim, reflete e pesquisa novamente |
| Saída | Resposta curta | Relatório longo com citações |
| Custo | Baixo | Muito mais alto |
| Melhor para | Fatos rápidos, perguntas simples | Perguntas amplas, comparações, pesquisa de mercado e temas complexos |

## Onde funciona bem e onde falha

**Funciona bem para:**

- Comparar produtos, ferramentas ou opções.
- Aprender rapidamente o estado atual de um tema.
- Pesquisa de mercado e levantamento de muitas fontes sobre um assunto.
- Coletar informações que estão espalhadas por vários sites.

**Falha ou tem dificuldades quando:**

- A informação está atrás de um login ou paywall, impedindo o agente de lê-la.
- A web tem muitas páginas de baixa qualidade ou incorretas sobre o assunto, e o agente confia nas erradas.
- O agente escreve uma citação que não comprova de fato a afirmação. Isso acontece, então precisamos clicar e verificar os pontos importantes.
- A pergunta exige dados privados, como números internos da nossa empresa, a menos que demos ao agente acesso a eles.
- Precisamos de uma resposta em poucos segundos, pois a pesquisa profunda leva tempo.

Portanto, o relatório nos economiza horas de trabalho, mas para decisões importantes ainda precisamos verificar os fatos principais.

Agora você já deve ter compreendido como um Deep Research Agent funciona.

## Perguntas Frequentes

### Quanto tempo um Deep Research Agent leva para responder?

Normalmente leva vários minutos ou mais. Uma resposta normal de chat leva alguns segundos, mas um Deep Research Agent executa várias buscas em rodadas e lê dezenas de fontes antes de escrever o relatório. Ele ainda faz em minutos o que um pesquisador humano levaria horas, mas não é a escolha certa quando precisamos de uma resposta em poucos segundos.

### Podemos confiar nas citações de um relatório de pesquisa profunda?

Não cegamente. As citações nos permitem clicar e conferir os fatos por conta própria, que é a forma como identificamos erros. Porém, o agente pode inserir uma citação que não sustenta de verdade a afirmação, portanto, para decisões importantes, ainda precisamos clicar e validar os fatos principais.

### Como um Deep Research Agent sabe quando parar de pesquisar?

Ele para quando decide que já possui informações suficientes ou quando atinge um limite que definimos, como um número máximo de buscas ou um limite de tempo. Após cada rodada, ele analisa suas anotações e verifica o que ainda está faltando. Se nada estiver faltando, o loop termina.

### Um sistema multiagente de pesquisa profunda custa mais caro?

Sim. Vários agentes consomem muito mais tokens, e pagamos por cada token que o LLM lê ou escreve, portanto uma equipe de agentes custa mais dinheiro do que um único agente. Em contrapartida, é mais rápido porque os agentes auxiliares trabalham em paralelo, e a janela de contexto do agente líder permanece limpa porque ele recebe apenas resumos curtos.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/deep-research-agent).
