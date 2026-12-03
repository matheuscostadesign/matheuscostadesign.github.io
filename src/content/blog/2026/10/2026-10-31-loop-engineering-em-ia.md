---
title: "Loop Engineering: como projetar loops de execução robustos para agentes"
description: "Loop Engineering é a prática de projetar o ciclo de repetição de um agente de IA para garantir progresso real na tarefa e parada no momento certo."
slug: loop-engineering-em-ia
author: Matheus Costa
categories: "Engenharia Agêntica"
image: /assets/images/posts/2026/12/fde/what-is-loop-engineering.webp
imageCaption: "Ciclo de Loop Engineering para agentes de IA com orçamento de passos, verificação de conclusão e controle de contexto."
comments: true
---

Loop Engineering (engenharia de loop) é a prática de projetar o ciclo repetitivo que um agente de IA executa, de modo que ele continue fazendo progresso real em uma tarefa e pare no momento certo com o resultado correto.

Neste artigo, vamos aprender sobre Loop Engineering, a prática de projetar o ciclo repetitivo que um agente de IA executa repetidas vezes até que uma tarefa esteja realmente concluída. Também veremos por que precisamos dela, como funciona um turno do loop, quais partes do loop precisamos controlar, como ela difere de Prompt Engineering e Context Engineering, as formas mais comuns pelas quais um loop quebra, as técnicas que corrigem essas falhas e onde ela funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O que é Loop Engineering?
- Loop Engineering = Loop + Engineering
- Por que precisamos de Loop Engineering?
- O que é um loop em um agente de IA?
- O loop mais simples e seus problemas
- As partes do loop que precisamos projetar
- Prompt Engineering vs. Context Engineering vs. Loop Engineering
- Formas comuns pelas quais um loop quebra
- Técnicas de Loop Engineering
- Um exemplo completo
- Onde funciona bem e onde falha

## O que é Loop Engineering?

**Loop Engineering é a prática de projetar o ciclo repetitivo que um agente de IA executa, de modo que o agente continue fazendo progresso real em uma tarefa e pare no momento certo com o resultado correto.**

Em palavras simples, um [agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) moderno não responde em uma única tentativa. Ele pensa, faz alguma coisa, observa o que aconteceu e então pensa novamente. Esse círculo se repete muitas vezes. Loop Engineering é o trabalho de moldar esse círculo.

O modelo é apenas uma parte de um agente. O loop ao redor do modelo decide quantas vezes o modelo pode tentar, o que ele vê em cada tentativa, o que tem permissão para fazer e quando tudo precisa parar. Um modelo forte dentro de um loop mal projetado ainda vai falhar. Um modelo modesto dentro de um loop bem projetado frequentemente concluirá o trabalho.

## Loop Engineering = Loop + Engineering

Vamos dividir o termo em duas partes.

**Loop** significa algo que se repete. O agente executa um passo, depois outro passo e depois mais outro, até que alguma condição diga a ele para parar.

**Engineering** (engenharia) significa projetar essa repetição de propósito, com regras, limites e verificações, em vez de deixá-la rodar sem controle.

Portanto, Loop Engineering é o design deliberado da repetição.

A melhor forma de aprender isso é usando um exemplo.

Digamos que estamos cozinhando uma sopa. Nós provamos. Precisa de sal. Adicionamos uma pitada de sal. Provamos novamente. Ainda não é suficiente. Adicionamos outra pitada. Provamos de novo. Agora está boa, então paramos e servimos.

Aqui podemos ver um loop. Provar, decidir, agir, provar novamente.

Agora pense no que pode dar errado. Um cozinheiro que nunca prova nunca saberá quando parar. Um cozinheiro que esquece que já colocou sal continuará colocando sal para sempre. Um cozinheiro que prova cem vezes servirá a sopa fria. Um cozinheiro que nunca decide que a sopa está boa o suficiente nunca a servirá.

Loop Engineering é tudo o que fazemos para evitar esses problemas: quantas provas são permitidas, o que o cozinheiro precisa lembrar, o que significa "boa o suficiente" e o que fazer quando a sopa já estragou.

Um agente de IA tem exatamente os mesmos problemas. Veja na tabela abaixo o paralelo entre a cozinha e o agente para facilitar o entendimento.

| Na cozinha | No agente |
| --- | --- |
| O cozinheiro | O modelo de IA que decide o que fazer em seguida |
| Adicionar uma pitada de sal | Uma ação, como executar um comando ou ler um arquivo |
| Provar a sopa | Analisar o resultado dessa ação |
| Lembrar do sal já adicionado | A memória que passa de um turno para o próximo |
| "A sopa está boa o suficiente" | A definição de pronto (definition of done) |
| "Servir antes que esfrie" | O limite de quantos turnos são permitidos |

## Por que precisamos de Loop Engineering?

Antigamente, usávamos um modelo de linguagem como uma máquina de vendas automática. Colocávamos uma pergunta, recebíamos uma resposta e a história acabava ali. Uma requisição, uma resposta.

Mas tarefas reais não são assim. Considere uma tarefa como "encontre o bug neste arquivo e corrija-o". O modelo não consegue fazer isso de primeira, porque ainda não sabe o que há dentro do arquivo. Ele precisa ler o arquivo primeiro. Depois de ler, precisa rodar o teste. Depois de rodar o teste, precisa ver o erro. Depois de ver o erro, precisa editar o código. Depois de editar, precisa rodar o teste novamente para confirmar.

Assim, o trabalho se torna naturalmente uma sequência de passos, e cada passo depende do resultado do anterior. Isso é um loop.

Assim que colocamos um modelo dentro de um loop, surge uma nova classe de problemas que nunca existiu no mundo de uma única pergunta. O agente pode se repetir. Ele pode esquecer o que já fez. Pode se desviar do objetivo original. Pode rodar para sempre e queimar muito dinheiro. Pode declarar sucesso quando nada realmente funcionou.

Nenhum desses é um problema do prompt. Eles são problemas do loop.

Agora vamos pegar casos reais de uso. Um agente de código que corrige um teste falhando, um agente de pesquisa que lê vinte páginas antes de escrever um resumo e um agente de suporte que verifica um pedido, checa a política de reembolso e abre um chamado. Cada um deles é um loop rodando nos bastidores. A empresa que constrói o melhor loop entrega o melhor agente, mesmo quando todo mundo está chamando exatamente o mesmo modelo.

É aí que a Loop Engineering entra em cena.

Para aprender sobre Agentes de IA, IA Agêntica e uso de ferramentas em agentes em profundidade, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que é um loop em um agente de IA?

Antes de mergulhar no loop, precisamos conhecer uma palavra que vamos usar repetidas vezes daqui em diante.

**O contexto é tudo o que o modelo consegue ver neste momento.** Ele é o bloco de notas de trabalho do agente. O objetivo fica nele, os passos anteriores ficam nele e cada resultado fica nele. O modelo não tem nenhuma outra memória. Se um fato não está no contexto, então para o modelo esse fato não existe.

Agora, um turno de um [loop de agente](/blog/loop-de-agente-de-ia) possui três partes.

**Pensar (Think):** o modelo lê o contexto e decide o que fazer em seguida.

**Agir (Act):** o sistema executa o que o modelo pediu. O modelo não consegue tocar o mundo externo sozinho, então ele solicita uma **[ferramenta (tool)](/blog/function-calling-em-llms-como-funciona)**. Uma ferramenta é simplesmente um pequeno programa que entregamos ao modelo, como algo que lê um arquivo, pesquisa na web, executa um comando ou busca dados em outro serviço.

**Observar (Observe):** o resultado dessa ação retorna e é adicionado ao contexto.

Então o turno termina, e o próximo turno começa com esse contexto atualizado. Pensar, agir, observar. Repetidas vezes.

Esse ciclo de pensar, agir e observar é exatamente o padrão por trás de um [Agente ReAct](/blog/agente-react-como-funciona), e temos um artigo detalhado sobre ele que explica isso em profundidade.

O ponto importante a notar é que o modelo em si não faz loop. O modelo apenas produz uma saída quando o chamamos. **O loop é código que nós escrevemos ao redor do modelo.** É por isso que podemos projetá-lo com engenharia.

> O modelo decide o que fazer em seguida. O loop decide o que realmente acontece.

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

## O loop mais simples e seus problemas

Veja abaixo a versão mais básica de um loop de agente:

```python
while True:
    decision = model(context)
    result = run_tool(decision.tool, decision.input)
    context = context + result
```

Aqui vemos que o modelo olha o contexto, escolhe uma ferramenta, nós executamos essa ferramenta e colamos o resultado de volta no contexto. Depois, o ciclo recomeça.

Isso funciona para uma pequena demonstração, mas falha feio no mundo real.

**Problema 1:** Não existe parada. `while True` significa que o agente pode girar mil vezes se o modelo nunca disser que terminou.

**Problema 2:** O contexto só cresce. Todo resultado bruto de ferramenta é colado lá dentro. Após vinte passos, o contexto está enorme, caro e cheio de ruído.

**Problema 3:** Não há tratamento de erros. Se a ferramenta quebrar, o loop inteiro quebra junto.

**Problema 4:** Não existe [definição de pronto (definition of done)](https://outcomeschool.com/blog/ai-is-only-as-good-as-our-definition-of-done). Nada nesse código sabe qual é a aparência do sucesso.

O problema dessa abordagem é que ela confia no modelo para gerenciar a si mesmo. Vamos ver como a abordagem seguinte resolve isso.

## As partes do loop que precisamos projetar

Existem sete partes em um loop, e cada uma delas é uma decisão que nós, engenheiros, precisamos tomar.

**O objetivo (The goal).** O loop precisa carregar uma declaração clara do que significa estar pronto. "Corrija o bug" é fraco. "O teste chamado `test_login` passa" é forte, porque uma máquina consegue verificar isso.

**O orçamento de passos (The step budget).** O loop precisa ter um número máximo de turnos. Quando o orçamento acaba, o agente para e relata honestamente que não terminou.

**As ferramentas (The tools).** A lista de ações que o agente tem permissão para executar. Uma lista curta e precisa de ferramentas produz um loop muito melhor do que uma lista longa com ferramentas sobrepostas, porque o modelo tem menos caminhos errados disponíveis.

**A observação (The observation).** O que colamos de volta depois que uma ferramenta é executada. Uma ferramenta que retorna dez mil linhas de saída vai afogar o loop. Precisamos cortar (trim), resumir ou retornar em pequenas páginas antes que isso entre no contexto.

**A [memória](/blog/memoria-em-agentes-de-ia) (The memory).** O que é carregado de um turno para o próximo. Histórico completo é fiel, porém caro. Um resumo contínuo é barato, mas pode perder detalhes. Essa escolha molda todo o sistema.

**O feedback em caso de falha (The feedback on failure).** Quando uma ferramenta retorna um erro, a mensagem que colamos de volta é um sinal de aprendizado. "Erro" não ensina nada. "Arquivo não encontrado no caminho `src/mian.py`, você quis dizer `src/main.py`?" permite que o agente se recupere logo no turno seguinte.

**A saída (The exit).** O conjunto de condições sob as quais o loop para: sucesso, orçamento esgotado, falha repetida ou solicitação de ajuda humana. Cada uma dessas condições precisa ser tratada.

Agora que entendemos as partes, vamos vê-las dentro de código real.

Nosso loop atualizado:

```python
MAX_STEPS = 12

def run_agent(goal, context):
    for step in range(MAX_STEPS):
        decision = model(goal, context)

        if decision.is_done:
            if verify(goal):
                return decision.answer
            context = add(context, "Verification failed. Keep working.")
            continue

        try:
            result = run_tool(decision.tool, decision.input)
        except ToolError as e:
            result = f"Tool failed: {e}. Try a different approach."

        context = add(context, trim(result))

    return "Could not finish within the step budget."
```

Aqui fizemos seis mudanças:

- `MAX_STEPS` dá ao loop um teto rígido, garantindo que ele nunca rode para sempre.
- O `goal` é passado em cada turno, para que o agente sempre saiba para onde está indo e não se desvie.
- `decision.is_done` oferece ao modelo uma maneira adequada de dizer que terminou.
- `verify(goal)` verifica essa afirmação com código real em vez de acreditar cegamente nela. Se a verificação falhar, avisamos o agente e deixamos que continue.
- O bloco `try` transforma uma falha em uma mensagem, fazendo com que uma ferramenta quebrada se torne uma lição em vez do fim da execução.
- `trim(result)` mantém a observação pequena, mantendo o contexto limpo.

**Nota:** o passo `verify` é a linha mais valiosa aqui. Sem ele, um agente dirá alegremente que o bug foi corrigido enquanto o teste continua falhando.

É assim que um loop deixa de ser uma demonstração e passa a ser um sistema.

## Prompt Engineering vs. Context Engineering vs. Loop Engineering

Esses três nomes parecem parecidos, então vamos separá-los com clareza.

**[Prompt Engineering](/blog/engenharia-de-prompt-como-funciona)** trata da redação de uma única instrução: o que dizemos ao modelo e como dizemos.

**[Context Engineering](/blog/engenharia-de-contexto-context-engineering)** trata do conteúdo daquele bloco de notas: qual informação está diante do modelo neste momento, de onde ela veio e o que deixamos de fora.

**Loop Engineering** trata do formato da repetição: quantos turnos ocorrem, o que muda entre os turnos, o que é carregado adiante e quando o ciclo termina.

Veja na tabela abaixo as diferenças entre os três para facilitar o entendimento.

| Aspecto | Prompt Engineering | Context Engineering | Loop Engineering |
| --- | --- | --- | --- |
| Unidade de trabalho | Uma instrução | Um contexto | Uma execução completa |
| Pergunta principal | O que dizemos? | O que o modelo vê? | O que acontece em seguida e quando paramos? |
| Correção típica | Reescrever a redação | Adicionar, cortar ou reordenar informações | Adicionar orçamento, verificação ou uma saída melhor |
| Falha que evita | Uma resposta vaga ou mal interpretada | Um modelo confuso ou sobrecarregado | Uma execução infinita, desviada ou falsamente bem-sucedida |
| Quem controla | A pessoa que escreve o prompt | O código que reúne as informações | O código que executa o modelo repetidamente |

Prompt Engineering corrige o que o modelo ouve, Context Engineering corrige o que o modelo sabe, e Loop Engineering corrige o que o modelo tem permissão para fazer ao longo do tempo.

Isso cobre a comparação. Agora, vamos aprender sobre as maneiras como um loop quebra na prática.

## Formas comuns pelas quais um loop quebra

Na maioria das vezes, cometemos erros ao projetar o loop, e as mesmas falhas aparecem repetidas vezes.

**O loop infinito (The endless loop).** O agente continua executando turnos e nunca decide que o trabalho terminou. Isso costuma acontecer quando o objetivo não tem uma definição de pronto que uma máquina consiga verificar.

**O loop repetitivo (The repeating loop).** O agente executa o mesmo comando com falha quatro vezes seguidas esperando um resultado diferente. Isso acontece quando a mensagem de erro não traz nenhuma informação nova, deixando o modelo sem motivo para mudar seu plano.

**O loop esquecido (The forgetting loop).** O agente resolve um subproblema no turno três e, no turno quinze, essa solução já foi empurrada para fora do contexto. O agente então resolve o mesmo subproblema novamente. Isso é uma falha no design de memória.

**O loop desviado (The drifting loop).** O agente começa corrigindo um bug de login e termina reescrevendo toda a camada de banco de dados. Cada passo isolado pareceu razoável, mas o destino está completamente errado. Isso acontece quando o objetivo original não é repetido no contexto em cada turno.

**O loop mentiroso (The lying loop).** O agente anuncia que a tarefa foi concluída e nada foi realmente verificado. Essa é a falha mais perigosa, porque a execução parece bem-sucedida nos logs.

**O loop caro (The expensive loop).** O agente conclui corretamente, mas levou noventa turnos e gerou uma fatura altíssima, porque toda saída bruta de ferramenta foi colada e reenviada em cada turno.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos de IA e Machine Learning diretamente na sua caixa de entrada.

Agora que vimos as falhas, é hora de aprender as técnicas que as previnem.

## Técnicas de Loop Engineering

**Defina um orçamento de passos.** Estabeleça um número máximo de turnos e pare de forma limpa quando ele for atingido. Uma execução que informa "Não consegui terminar em doze passos, veja até onde cheguei" é muito mais útil do que uma execução que nunca retorna.

**Torne o "pronto" verificável por máquina.** Não peça ao loop para decidir se o código "parece correto". Peça para rodar o teste e ler o resultado de aprovação ou falha que o próprio computador relata. Se uma máquina não consegue verificar o objetivo, o loop não consegue terminar de forma confiável.

**Verifique antes de confiar.** Quando o modelo disser que terminou, execute a verificação por conta própria. Se a checagem falhar, coloque esse fato no contexto e continue o loop.

**Repita o objetivo em todo turno.** Mantenha a tarefa original no topo do contexto em absolutamente todos os turnos. Isso custa apenas algumas palavras extras por turno e é a cura mais barata contra o desvio (drift).

**Torne as falhas informativas.** Transforme um erro em uma pista. Em vez de colar o relatório completo de crash, cole a única linha que importa junto com uma nota curta sobre o que tentar em seguida.

**Quebre a repetição.** Detecte quando a mesma ação está sendo tentada novamente com a mesma entrada. Quando isso acontecer, bloqueie-a e adicione uma mensagem como "Este comando exato já falhou duas vezes. Tente uma abordagem diferente."

**Corte (trim) toda observação.** Antes que o resultado de uma ferramenta entre no contexto, reduza-o: as primeiras e últimas linhas de uma saída longa, os primeiros vinte resultados de busca em vez de todos, a função relevante em vez do arquivo inteiro.

**Compacte o histórico.** Quando o contexto ultrapassar um limite, substitua os turnos antigos por um resumo curto que preserve as decisões e os fatos aprendidos, descartando o ruído bruto. O agente então continua com um contexto leve e limpo. Temos um artigo detalhado sobre [compactação de contexto](/blog/compactacao-de-contexto-llms) que explica isso passo a passo.

**Planeje primeiro, depois entre no loop.** Peça um plano curto no primeiro turno e mantenha esse plano visível no contexto. Cada turno seguinte trabalha sobre uma lista escrita em vez de uma memória vaga, reduzindo drasticamente o problema de desvio. Essa é a ideia por trás do [Agente Plan-and-Execute](/blog/agente-plan-and-execute-como-funciona), e temos um artigo detalhado que cobre esse padrão de ponta a ponta.

**Use sub-loops.** Quando um passo é grande, delegue-o a um agente separado com seu próprio loop pequeno, seu próprio orçamento e suas próprias ferramentas. O [subagente](/blog/subagentes-de-ia-como-funcionam) retorna apenas o resultado final. O loop pai permanece curto e limpo, porque todos os passos intermediários ruidosos ficaram dentro do filho.

**Mantenha um [humano no loop (human-in-the-loop)](/blog/human-in-the-loop-agentes-ia) para ações irreversíveis.** Excluir dados, enviar um e-mail, movimentar dinheiro ou fazer deploy em produção. O loop precisa pausar e pedir aprovação antes de cruzar essas linhas.

Veja na tabela abaixo as falhas mapeadas contra suas respectivas soluções para saber exatamente qual técnica utilizar.

| A falha | A solução |
| --- | --- |
| O loop infinito | Um orçamento de passos e uma linha de chegada verificável por máquina |
| O loop repetitivo | Mensagens de erro melhores e bloqueio de ações repetidas |
| O loop esquecido | Compactar o histórico em vez de descartar os turnos antigos |
| O loop desviado | Repetir o objetivo em cada turno e planejar primeiro |
| O loop mentiroso | Verificar a afirmação com código antes de encerrar |
| O loop caro | Cortar (trim) cada observação e usar sub-loops |

Se você quiser se aprofundar em Loop Engineering, Memória em Agentes, Context Engineering e Subagentes, cobrimos tudo isso do zero no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um exemplo completo

Vamos pegar uma tarefa real. O objetivo é: "O teste `test_login` precisa passar."

**Turno 1.** O agente lê o objetivo. Ele chama a ferramenta que executa o teste. O resultado volta como falha e aponta para a linha 42. Cortamos a saída deixando apenas o objetivo, o nome do teste que falhou e aquela única linha de erro.

**Turno 2.** O agente lê a linha 42 e a função ao redor dela. Ele vê que um token está sendo comparado antes de ser criado.

**Turno 3.** O agente edita o arquivo para mover a criação do token para antes da comparação.

**Turno 4.** O agente roda o teste novamente. Ele falha com um erro diferente agora, o que nos indica que o loop está fazendo progresso e não patinando.

**Turno 5.** O agente lê o novo erro, percebe que falta um import e o adiciona.

**Turno 6.** O agente roda o teste. Ele passa. O agente diz que terminou.

**O passo de verificação.** O loop não simplesmente acredita nisso. Ele próprio executa a suíte de testes inteira uma última vez. Todos os testes passam, então o loop encerra e retorna a resposta.

Aqui podemos notar alguns pontos importantes. O loop tinha um orçamento de doze turnos e usou seis. O objetivo era verificável por máquina, então o término nunca esteve em dúvida. Cada mensagem de erro apontava exatamente para uma linha, fazendo cada turno ajustar o plano. E a afirmação final foi verificada por código, não aceita na base da confiança.

Isso é um loop bem projetado.

Para dominar Arquitetura de Agentes e Avaliação de LLMs e Agentes, construímos um AI Coding Agent do zero no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Onde funciona bem e onde falha

**Onde funciona bem:**

- Tarefas que possuem uma linha de chegada clara e verificável por máquina, como testes passando, um build concluindo com sucesso ou um arquivo seguindo um formato obrigatório.
- Tarefas em que o ambiente fornece feedback honesto após cada ação, como um compilador, um executor de testes ou um serviço que retorna uma mensagem de erro real.
- Tarefas que podem ser divididas em passos pequenos, onde um passo errado é barato de desfazer.
- Tarefas longas em que o agente precisa coletar informações antes mesmo de conseguir planejar.

**Onde falha:**

- Tarefas sem uma linha de chegada objetiva, como "deixe esta redação melhor". O loop não tem nada para verificar, então ou para cedo demais ou nunca para.
- Ambientes que oferecem feedback lento ou silencioso. Se um erro só aparece trinta minutos depois, o loop não consegue aprender com ele a tempo.
- Ações que não podem ser desfeitas. Um loop que experimenta livremente é uma péssima escolha para sistemas em produção e dinheiro real.
- Tarefas muito longas em que o contexto precisa guardar centenas de fatos. Os resumos começam a perder detalhes e o loop esquecido aparece.

Agora você já deve ter entendido o que é Loop Engineering. Prompt Engineering molda uma frase, Context Engineering molda o que o modelo vê, [Graph Engineering](/blog/graph-engineering-em-ia) molda o caminho de um passo para o próximo e Loop Engineering molda a execução inteira do primeiro turno até o último. À medida que agentes assumem trabalhos cada vez mais longos, a qualidade do loop — e não a esperteza do prompt — é o que decide se o trabalho será realmente concluído.

## Perguntas Frequentes

### Um modelo mais forte consegue compensar um loop mal projetado?

Não. Um modelo forte dentro de um loop mal projetado ainda vai falhar, enquanto um modelo modesto dentro de um loop bem projetado frequentemente concluirá o trabalho. O loop decide quantas vezes o modelo tenta, o que ele vê em cada tentativa, o que tem permissão para fazer e quando precisa parar.

### Devemos confiar em um agente quando ele diz que a tarefa está pronta?

Não. Precisamos verificar a afirmação com código real antes de o loop encerrar, como executar os testes por conta própria. Se a verificação falhar, colocamos esse fato no contexto e deixamos o agente continuar. Sem esse passo, um agente pode relatar que um bug foi corrigido enquanto o teste continua falhando.

### O que um agente deve fazer quando esgota seu orçamento de passos?

Ele deve parar de forma limpa e relatar honestamente que não terminou. Uma execução que informa não ter conseguido concluir dentro do orçamento e mostra até onde chegou é muito mais útil do que uma execução que nunca retorna. O orçamento de passos é o que impede o loop de rodar para sempre.

### É bom colar toda a saída da ferramenta de volta no contexto?

Não. Se todo resultado bruto de ferramenta for colado lá dentro, o contexto continua crescendo e se torna enorme, caro e cheio de ruído. Precisamos cortar (trim) cada observação antes, como manter apenas as linhas relevantes, os primeiros resultados de busca ou apenas a função necessária em vez do arquivo inteiro.

### Qual é a diferença entre Loop Engineering e Graph Engineering?

Graph Engineering molda o caminho de um passo para o próximo, enquanto Loop Engineering molda toda a execução do primeiro turno até o último. Loop Engineering foca no ciclo repetitivo de pensar, agir e observar de um agente, incluindo seu orçamento de passos, memória, feedback em caso de falha e condições de saída.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/what-is-loop-engineering).
