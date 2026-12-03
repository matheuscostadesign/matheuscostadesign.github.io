---
title: "Human-in-the-Loop em Agentes de IA: como incluir supervisão humana em fluxos críticos"
description: "Agentes Human-in-the-Loop pausam em momentos críticos para pedir aprovação, edição ou resposta humana, mantendo pessoas no controle das decisões."
slug: human-in-the-loop-agentes-ia
author: Matheus Costa
categories: "Agentes de IA"
image: /assets/images/posts/2026/12/fde/human-in-the-loop-agents.webp
imageCaption: "Fluxo de um agente Human-in-the-Loop pausando antes de ações críticas para aprovação, edição ou rejeição humana."
comments: true
---

Agentes Human-in-the-Loop são agentes de IA que pausam em momentos importantes e pedem a um humano para verificar, aprovar, editar ou responder antes de continuar. O agente realiza a maior parte do trabalho sozinho, mas uma pessoa permanece no controle das decisões que realmente importam.

Neste artigo, vamos aprender como funcionam os agentes Human-in-the-Loop. Também veremos por que um agente totalmente automático é arriscado, em quais pontos um humano pode intervir, como um agente pausa e retoma após a resposta humana, como decidir quais ações exigem supervisão humana e onde essa abordagem funciona bem ou pode desacelerar o processo.

Vamos cobrir os seguintes tópicos:

- O problema dos agentes totalmente automáticos
- O que é um agente Human-in-the-Loop?
- Onde um humano pode intervir?
- Como um agente Human-in-the-Loop funciona?
- Como o agente pausa e continua?
- Um exemplo simples de código
- Quais ações precisam de um humano?
- Erros comuns
- Vantagens e desvantagens

## O problema dos agentes totalmente automáticos

**Um [agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) é um sistema construído em torno de um LLM que [trabalha em loop](/blog/loop-de-agente-de-ia): ele pensa sobre o objetivo, escolhe uma ferramenta, analisa o resultado e repete até concluir a tarefa.** O LLM [solicita uma ferramenta](/blog/function-calling-em-llms-como-funciona), como `send_email` ou `book_flight`, e nosso código a executa.

Digamos que peçamos a um agente: "Reserve um voo para Mumbai na próxima sexta-feira." O agente pesquisa voos, compara preços, escolhe um e faz a reserva. Em um agente totalmente automático, ninguém verifica essas etapas.

Mas um agente pode cometer erros — e ele os comete muito rápido.

Suponha que o agente interprete mal "próxima sexta-feira" e reserve a data errada. Ou escolha um voo que custe 5 vezes mais do que queríamos. Ou envie um e-mail para o cliente errado. Ou apague um arquivo importante.

Alguns erros são pequenos e fáceis de desfazer. Outros custam dinheiro, prejudicam a confiança ou simplesmente não podem ser desfeitos.

Assim, surgem os seguintes problemas com um agente totalmente automático:

- Ele pode executar ações erradas e irreversíveis.
- Ele pode adivinhar quando deveria perguntar.
- Ele pode fazer algo que viole regras da empresa.
- Ninguém fica responsável pela decisão final.

Precisamos de uma solução em que o agente ainda faça a maior parte do trabalho, mas um humano valide as partes críticas. É aí que entra o agente Human-in-the-Loop.

## O que é um agente Human-in-the-Loop?

**Um agente Human-in-the-Loop é um agente de IA que pausa em pontos escolhidos e aguarda um humano aprovar, editar, rejeitar ou responder antes de prosseguir.**

Aqui, o humano é inserido dentro do loop do agente como uma das etapas. Costuma-se abreviar o termo como **HITL**.

Pense em um funcionário júnior e um gerente. O júnior faz a pesquisa, preenche os formulários e prepara tudo. Mas, antes de assinar um grande contrato ou gastar um valor alto, o júnior vai até o gerente e diz: "Aqui está o que planejo fazer. Você pode aprovar?". O gerente diz sim, diz não ou faz um pequeno ajuste.

O agente é o júnior. Nós somos o gerente.

O agente não pergunta sobre tudo. Isso desperdiçaria o tempo do gerente. Ele pergunta apenas nos momentos importantes.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para estes cargos:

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

## Onde um humano pode intervir?

Agora vamos ver os pontos mais comuns em que um humano entra no loop.

**Aprovar antes de uma ação:** o agente prepara uma ação, como "enviar este e-mail" ou "pagar 20.000 rúpias", e aguarda. O humano pode aprovar, rejeitar ou editar primeiro. Esse é o padrão mais comum.

**Responder a uma pergunta:** quando o agente não tem certeza, ele pergunta em vez de adivinhar. Por exemplo: "Você disse próxima sexta-feira. Quer dizer dia 9 de outubro ou 16 de outubro?"

**Revisar a saída:** o agente escreve um rascunho, como um relatório ou uma resposta para um cliente, e um humano revisa antes de enviar.

**Assumir quando travar:** se o agente falha repetidamente ou o caso é incomum, ele transfere a tarefa para um humano. Isso se chama **escalação (*escalation*)**, que significa passar o problema para alguém com mais autoridade.

**Dar feedback:** o humano informa o que ficou bom ou ruim, e esse feedback é usado para melhorar o agente posteriormente.

Vamos organizar esses pontos em uma tabela para facilitar o entendimento.

| Ponto | Quando acontece | Exemplo |
| --- | --- | --- |
| Aprovar | Antes de uma ação arriscada | "Aprovar o envio deste e-mail?" |
| Responder | Quando o agente está inseguro | "De qual sexta-feira você está falando?" |
| Revisar | Depois que um rascunho fica pronto | Humano edita uma resposta ao cliente |
| Assumir | Quando o agente fica preso | Passar um reembolso complexo para a equipe de suporte |
| Feedback | Após a tarefa | "Este resumo deixou o preço de fora." |

## Como um agente Human-in-the-Loop funciona?

Vamos retomar o exemplo do voo e acompanhar passo a passo.

**Passo 1:** O agente trabalha sozinho. Ele pesquisa voos e compara preços. São ações seguras porque apenas leem dados e não alteram nada. Nenhum humano é necessário aqui.

**Passo 2:** O agente chega a uma ação arriscada. Ele quer chamar a ferramenta `book_flight`, que envolve gasto financeiro. Nosso código marcou essa ferramenta como "precisa de aprovação".

**Passo 3:** O agente pausa. Em vez de executar a ferramenta, nosso sistema interrompe o loop e cria uma solicitação de aprovação. Ele mostra exatamente ao humano o que o agente quer fazer: "Reservar voo AB-203, sexta-feira 9 de outubro, 7h00, preço 5.400 rúpias."

**Passo 4:** O humano decide. Ele pode aprovar, rejeitar com um motivo ou editar os detalhes, como mudar o horário para o voo da noite.

**Passo 5:** O agente continua. Se aprovado, a ferramenta é executada. Se editado, a ferramenta roda com os novos detalhes. Se rejeitado, o agente recebe o motivo e tenta outro caminho ou encerra.

Podemos visualizar esse fluxo abaixo:

```text
          +----------------------+
          |    Pesquisar voos    |
          |  (seguro, automático)|
          +----------------------+
                     ↓
          +----------------------+
          |   Comparar preços    |
          |  (seguro, automático)|
          +----------------------+
                     ↓
          +----------------------+
          |    Quer reservar     |
          |     (arriscado)      |
          +----------------------+
                     ↓
          +----------------------+
          | PAUSA: chamar humano |
          +----------------------+
                     ↓
      +--------------+--------------+
      ↓              ↓              ↓
   Aprovar        Editar        Rejeitar
      ↓              ↓              ↓
  Reservar      Reservar com    Informar motivo
  planejado      alterações        ao agente
```

Aqui podemos ver que as etapas seguras rodam automaticamente e apenas a etapa arriscada vai para o humano.

## Como o agente pausa e continua?

Agora vem a grande pergunta: como um programa "espera" por um humano? Uma pessoa pode levar 2 segundos ou 2 dias para responder.

Não podemos manter o programa rodando e travado esperando por 2 dias. O servidor pode reiniciar e perderíamos tudo.

Portanto, a resposta é **salvar o estado**. O **estado (*state*)** é tudo o que o agente sabe naquele instante: o objetivo, os passos executados até aqui, os resultados das ferramentas e a ação que ele pretende tomar em seguida.

Funciona assim:

- Quando o agente pausa, o sistema salva o estado completo em um banco de dados. Essa cópia salva é chamada de **checkpoint**.
- O sistema envia a solicitação de aprovação ao humano — por exemplo, como um botão em um aplicativo de chat, um e-mail ou uma tarefa em um painel.
- O programa agora pode ser encerrado completamente. Nada se perde, pois o checkpoint está seguro no banco de dados.
- Quando o humano responde, o sistema carrega o checkpoint, adiciona a resposta do humano e retoma o loop exatamente do ponto onde parou.

Pense nisso como um marcador de página em um livro. Paramos de ler, colocamos o marcador e fechamos o livro. Dias depois, abrimos o livro no marcador e continuamos exatamente da mesma linha.

Temos um artigo detalhado sobre [Graph Engineering](/blog/graph-engineering-em-ia) que explica como checkpoints permitem que um sistema de IA pause e retome passo a passo.

Frameworks populares de agentes suportam isso nativamente. Por exemplo, o [LangGraph](/blog/como-funciona-langgraph) possui uma função `interrupt` que pausa o agente e salva um checkpoint, e o agente é retomado posteriormente com a resposta do humano.

A ideia fica assim:

```python
from langgraph.types import interrupt, Command

def booking_step(state):
    decision = interrupt({"action": "book_flight",
                          "details": state["chosen_flight"]})
    if decision == "approve":
        book_flight(state["chosen_flight"])
    return state

graph.invoke(Command(resume="approve"), config)
```

Aqui podemos ver que:

- `interrupt(...)` para o agente nessa linha, salva um checkpoint e envia os detalhes para nossa aplicação para que possamos exibi-los ao humano.
- O agente não faz nada até que chegue uma resposta.
- Quando o humano responde (por exemplo, clicando em aprovar), chamamos `graph.invoke` com `Command(resume="approve")`. Aqui, `graph` é o nosso agente e `config` informa qual conversa salva deve continuar.
- O agente carrega o checkpoint e executa essa etapa novamente. Desta vez, `interrupt` não pausa; ele simplesmente retorna a resposta do humano, de modo que `decision` agora contém `"approve"` e a reserva é realizada.

**Nota:**

- Como a etapa volta a rodar do início ao ser retomada, devemos manter qualquer código que execute trabalho real — como efetuar a reserva — depois da linha `interrupt`, nunca antes dela.
- Para que isso funcione, o agente precisa ser configurado com um **checkpointer**, que é o componente responsável por salvar checkpoints em memória ou em um banco de dados.

Para aprender uso de ferramentas em agentes, memória em agentes, arquitetura de agentes e LangGraph, além de construir um agente de programação com IA do zero, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Um exemplo simples de código

Vamos ver a ideia em um exemplo bem pequeno em Python. Ele foi escrito apenas para fins didáticos, mantendo tudo em um único programa simples.

```python
RISKY_TOOLS = {"book_flight", "send_email", "delete_file"}

def run_tool_with_approval(tool_name, args):
    if tool_name not in RISKY_TOOLS:
        return run_tool(tool_name, args)

    print(f"Agent wants to call {tool_name} with {args}")
    choice = input("approve / edit / reject: ")

    if choice == "approve":
        return run_tool(tool_name, args)
    if choice == "edit":
        new_args = ask_human_for_new_args(args)
        return run_tool(tool_name, new_args)
    reason = input("Why reject? ")
    return f"Human rejected this action. Reason: {reason}"
```

Aqui temos:

- `RISKY_TOOLS` é a lista de ferramentas que exigem aprovação humana.
- Se a ferramenta não for arriscada, executamos diretamente com `run_tool`, que é nossa função responsável por rodar qualquer ferramenta.
- Se a ferramenta for arriscada, mostramos ao humano o que o agente quer fazer e pedimos uma escolha.
- Em `"approve"`, executamos a ferramenta conforme planejado.
- Em `"edit"`, chamamos `ask_human_for_new_args`, que permite ao humano alterar os parâmetros, e então executamos a ferramenta com os novos argumentos.
- Em `"reject"`, não executamos a ferramenta. Devolvemos o motivo como resultado da ferramenta, para que o agente leia e possa tentar outro caminho.

**Nota:** Em um sistema real, não usamos `input()`, pois ele bloqueia o programa. Salvamos um checkpoint, enviamos a solicitação ao humano e retomamos mais tarde, como aprendemos na seção anterior.

## Quais ações precisam de um humano?

Se o agente pedir aprovação para cada pequeno passo, o humano cansa e começa a clicar em "aprovar" sem ler. Isso se chama **fadiga de aprovação (*approval fatigue*)** e torna a revisão humana inútil.

Portanto, precisamos escolher com cuidado. Uma maneira simples é fazer duas perguntas sobre cada ação:

- **Pode ser desfeita?** Ler um arquivo não altera nada, então não há o que desfazer. Enviar um e-mail não pode ser desfeito.
- **Qual é o tamanho do dano se der errado?** Renomear um rascunho tem impacto pequeno. Pagar dinheiro ou apagar dados de clientes tem impacto enorme.

Podemos agrupar as ações conforme a tabela abaixo:

| Nível de risco | Exemplos de ações | O que fazemos |
| --- | --- | --- |
| Baixo | Pesquisar, ler, resumir | Executar automaticamente |
| Médio | Criar um rascunho, atualizar uma configuração pequena | Executar, mas registrar em log para um humano conferir depois |
| Alto | Pagar dinheiro, enviar a clientes, apagar dados | Sempre perguntar a um humano antes |

Também podemos usar regras simples — por exemplo, "reembolsos de até 500 rúpias rodam automaticamente; reembolsos acima de 500 rúpias precisam de aprovação". Isso mantém o humano focado apenas nas decisões que realmente importam.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Erros comuns

Na maioria das vezes, cometemos alguns erros típicos ao construir esses agentes. Vamos ver os mais comuns:

- **Mostrar informação de menos.** Um pedido como "Aprovar ação?" é inútil. O humano precisa ver exatamente o que vai acontecer: qual ferramenta, quais parâmetros e por quê.
- **Ignorar rejeições.** Quando um humano rejeita, o agente precisa receber o motivo para não tentar a mesma ação errada de novo.
- **Não ter timeout.** Se ninguém responder, a solicitação não deve esperar para sempre. Definimos um padrão seguro, como cancelar após 24 horas ou enviar um lembrete para alguém.

## Vantagens e desvantagens

**Vantagens:**

- Ações arriscadas são verificadas por um humano antes de acontecerem.
- O agente pergunta em vez de adivinhar quando algo não está claro.
- Uma pessoa continua responsável pelas decisões importantes.
- As pessoas confiam mais no sistema e ficam mais dispostas a usá-lo.
- Edições e rejeições humanas se transformam em feedback para melhorar o agente.

**Desvantagens:**

- É mais lento, pois o agente precisa esperar por um humano.
- Depende da disponibilidade de um humano.
- Exige trabalho extra de engenharia: salvar estado, telas de aprovação e timeouts.
- Se mal projetado, causa fadiga de aprovação.

Portanto, trata-se de um trade-off entre velocidade e segurança. Quanto mais arriscada for a ação, mais vale a pena esperar pela validação humana.

Agora já entendemos como funcionam os agentes Human-in-the-Loop.

## Perguntas Frequentes

### Um agente Human-in-the-Loop pede aprovação em todas as etapas?

Não. Ele pergunta apenas nos momentos importantes. Ações seguras como pesquisar, ler e resumir rodam automaticamente, e somente ações arriscadas — como pagar dinheiro, enviar comunicações a clientes ou excluir dados — passam por um humano antes. Pedir aprovação em cada pequeno passo causa fadiga de aprovação, levando o humano a clicar em "aprovar" sem ler.

### O que acontece quando um humano rejeita uma ação?

A ferramenta não é executada. Em vez disso, o agente recebe o motivo da rejeição como resultado da ferramenta, podendo tentar outra abordagem ou encerrar. Repassar o motivo é fundamental porque impede o agente de tentar a mesma ação errada novamente.

### O que deve acontecer se ninguém responder a um pedido de aprovação?

A solicitação não deve ficar aguardando indefinidamente. Definimos um comportamento seguro com antecedência, como cancelar a ação após 24 horas ou enviar um lembrete para alguém. Como o estado do agente fica salvo em um checkpoint, o programa não precisa continuar rodando enquanto espera.

### Por que o trabalho real precisa ficar depois da linha `interrupt` no LangGraph?

Porque, quando o agente é retomado, ele executa a etapa pausada novamente desde o início. Dessa vez, `interrupt` não para e simplesmente devolve a resposta do humano. Assim, qualquer código que execute trabalho real — como reservar um voo — deve ficar depois da linha `interrupt`, e não antes dela.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/human-in-the-loop-agents).
