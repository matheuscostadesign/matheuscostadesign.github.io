---
title: "Lost in the Middle em LLMs: por que modelos esquecem o meio do contexto e como corrigir"
description: "Entenda o problema Lost in the Middle em LLMs, por que modelos aproveitam bem o início e o fim de contextos longos mas ignoram o meio, e como corrigir."
slug: lost-in-the-middle-em-llms
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/lost-in-the-middle-problem-in-llms.webp
imageCaption: "Ilustração do problema Lost in the Middle em LLMs e a curva em formato de U da atenção em contextos longos"
comments: true
---

O problema **Lost in the Middle** é o comportamento em que um LLM presta forte atenção às informações no início e no fim de uma entrada longa, mas presta muito pouca atenção às informações que estão no meio.

Neste artigo, vamos aprender sobre o problema Lost in the Middle em LLMs — esse comportamento curioso em que um modelo lê um texto muito longo, utiliza muito bem o início e o final e ignora silenciosamente o que está no meio. Também vamos ver o que uma janela de contexto realmente significa, como a precisão forma uma curva em formato de U, por que o meio acaba sendo esquecido, como isso quebra silenciosamente sistemas de RAG e conversas longas, como podemos testar nosso próprio modelo para detectar o problema e o que podemos fazer para corrigi-lo.

Vamos cobrir os seguintes tópicos:

- O que é uma janela de contexto?
- O que é o problema Lost in the Middle?
- Vamos entender com um exemplo
- A curva em formato de U
- Por que isso acontece
- Onde isso nos prejudica na prática
- Como testar o problema Lost in the Middle
- Como resolver o problema Lost in the Middle
- Pontos-chave para lembrar

## O que é uma janela de contexto?

Antes de mergulhar no problema Lost in the Middle, precisamos saber [o que é uma janela de contexto](/blog/janela-de-contexto-context-window-llms).

Um **LLM**, que significa **Large Language Model** (Modelo de Linguagem Grande), é um modelo que lê texto e prevê o que vem a seguir. Mas ele não consegue ler uma quantidade ilimitada de texto de uma só vez. Existe um limite.

**Uma janela de contexto é a quantidade máxima de texto que um modelo consegue analisar de uma só vez.**

Vamos decompor o próprio termo.

**Janela de Contexto (Context Window) = Contexto + Janela**

Contexto significa todo o texto que entregamos ao modelo, e janela significa a abertura fixa pela qual ele tem permissão para olhar. Portanto, a janela de contexto é a abertura fixa pela qual o modelo enxerga tudo o que fornecemos.

Em palavras simples, a janela de contexto é a mesa de trabalho do modelo. Tudo o que colocamos nessa mesa, o modelo consegue ver. Tudo o que mantemos fora da mesa, o modelo não consegue ver de forma alguma.

Tudo o que colocamos nessa mesa é chamado de **prompt**. O prompt é simplesmente tudo o que enviamos ao modelo em uma única requisição, o que inclui nossa instrução, os documentos que estamos fornecendo e a nossa pergunta real.

Digamos que um modelo tenha uma janela de contexto de 100.000 tokens. Um **[token](/blog/tokenizacao-em-llms)** é um pequeno pedaço de texto, aproximadamente três quartos de uma palavra. Assim, esse modelo consegue analisar cerca de 75.000 palavras de uma só vez.

Agora, é aqui que a confusão começa. A maioria de nós presume que, se o texto couber dentro da janela de contexto, o modelo lerá tudo igualmente bem.

Essa suposição está errada. E é exatamente isso que caracteriza o problema Lost in the Middle.

## O que é o problema Lost in the Middle?

**O problema Lost in the Middle é o comportamento em que um LLM presta forte atenção às informações colocadas no início e no fim de uma entrada longa, e presta muito pouca atenção às informações colocadas no meio.**

Em palavras simples, o modelo lê o começo, o modelo lê o final e o meio simplesmente escapa.

Vamos fazer uma comparação com o mundo real. Pense em uma reunião que durou três horas. No dia seguinte, lembramos claramente como a reunião começou e lembramos claramente a decisão tomada no final. Já a discussão que aconteceu no nonagésimo minuto praticamente desapareceu da nossa memória. Estivemos presentes o tempo todo. Ouvimos cada palavra. Ainda assim, o meio se apagou.

Um LLM faz exatamente a mesma coisa com um prompt longo.

Esse comportamento foi estudado por pesquisadores que pegaram a mesma resposta e foram movendo-a para diferentes posições dentro de uma entrada longa. Eles encontraram a mesma fraqueza repetidas vezes, em diversos modelos, e o nome Lost in the Middle pegou porque descreve exatamente o que acontece.

O ponto importante a notar aqui é que a informação está presente. Nós a entregamos ao modelo. Ela está lá, bem acomodada dentro da janela de contexto. O modelo simplesmente falha em usá-la.

**Muito importante:** isso não é o mesmo que o nosso texto ser cortado (truncado). Quando o texto é grande demais para a janela de contexto, parte dele é removida antes mesmo de chegar ao modelo, e esse é um problema completamente diferente. Aqui, nada é removido. Tudo chega ao modelo. Ainda assim, o modelo se comporta como se o meio nunca tivesse existido.

É isso que torna o problema perigoso. Não há erro. Não há aviso. O modelo responde com confiança, entregando uma resposta errada ou incompleta, e não fazemos ideia de que a resposta correta já estava bem diante dele.

## Vamos entender com um exemplo

A melhor maneira de aprender isso é por meio de um exemplo.

Digamos que estamos construindo um aplicativo que responde perguntas sobre a nossa empresa. Temos 20 documentos sobre a empresa. Colocamos todos os 20 documentos no prompt e fazemos uma pergunta como abaixo:

```text
Aqui estão 20 documentos sobre a nossa empresa.

Documento 1: ...
Documento 2: ...
...
Documento 20: ...

Pergunta: Qual é a nossa política de reembolso?
```

Digamos que a política de reembolso esteja escrita dentro do Documento 2. O modelo lê o Documento 2 logo no início, porque ele está próximo ao topo, e responde corretamente.

Agora, vamos mover o mesmo documento para outro lugar. Digamos que a política de reembolso agora esteja escrita dentro do Documento 10, bem no meio da pilha. Todo o resto é exatamente igual. Os mesmos 20 documentos, a mesma pergunta, o mesmo modelo.

Desta vez, o modelo responde algo como: "Não consegui encontrar a política de reembolso nos documentos fornecidos."

Nada mudou, exceto a posição. O conteúdo era idêntico. Apenas o número do assento mudou.

Vamos movê-lo mais uma vez, agora para o Documento 19, perto do final. O modelo volta a responder corretamente.

A mesma informação. O mesmo modelo. A mesma pergunta. Três posições diferentes, resultando em duas respostas corretas e uma falha silenciosa no meio.

Esse é o problema Lost in the Middle.

## A curva em formato de U

Agora, vamos entender esse comportamento de uma forma um pouco mais mensurável.

Se pegarmos um pequeno fato, formos movendo-o da primeira posição até a última posição e anotarmos a precisão em cada posição, obtemos um formato muito claro:

- Quando o fato está no **início**, a precisão é alta
- Quando o fato se move em direção ao **meio**, a precisão continua caindo
- Quando o fato chega ao **fim**, a precisão volta a subir

Se desenharmos isso em um gráfico com a posição em um eixo e a precisão no outro, a linha desce e depois sobe novamente. Ela parece a letra **U**.

Vamos visualizar isso abaixo:

```text
Precisão
  alta  |  *                                   *
        |     *                             *
        |         *                     *
        |             *     *     *
  baixa |________________________________________
          início           meio              fim

                   Posição da resposta
```

**Isso é chamado de curva de desempenho em formato de U.**

Dois comportamentos humanos muito conhecidos explicam isso muito bem:

- **Viés de primazia (Primacy bias)**: lembramos muito bem da primeira coisa
- **Viés de recência (Recency bias)**: lembramos muito bem da última coisa

O modelo se comporta da mesma maneira. Ele é forte no começo, forte no final e fraco no meio.

**Nota:** a queda no meio fica mais profunda à medida que a entrada fica mais longa. Com um prompt curto, talvez nem percebamos nada. Com um prompt muito longo, o meio praticamente desaparece.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com o seu esforço você pode migrar para funções como:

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

## Por que isso acontece

Agora, a próxima grande pergunta é: por que um modelo que tecnicamente consegue ver todo o texto ainda ignora o meio?

Não existe uma única razão. Há quatro razões trabalhando juntas. Não se preocupe, vamos aprender cada uma delas em detalhes.

**Motivo 1: A atenção fica muito diluída**

Um LLM usa um mecanismo chamado **[atenção](/blog/self-attention-em-transformers)**. Em palavras simples, a atenção decide quanta importância cada palavra deve dar a todas as outras palavras enquanto produz a resposta.

A atenção funciona distribuindo um orçamento fixo de importância. Digamos que o modelo tenha uma unidade inteira de importância para distribuir. Se houver 10 outras palavras, cada uma recebe uma parcela saudável. Se houver 100.000 outras palavras, cada uma recebe uma parcela minúscula.

Vamos fazer uma comparação simples. Pense em uma lanterna em uma sala escura. Se a sala for pequena, a luz incide fortemente em todos os cantos. Se a sala for muito grande, a mesma lanterna precisa cobrir uma área muito maior, então tudo fica fraco e escuro. A atenção se comporta exatamente da mesma maneira.

Assim, conforme a entrada cresce, a importância dada a qualquer token individual se torna muito pequena. Os tokens mais "barulhentos" continuam vencendo, e aqueles que estão quietos no meio acabam esmagados.

**Motivo 2: A forma como a posição é tratada**

Um modelo não sabe naturalmente a ordem das palavras. Precisamos informar isso a ele. Fazemos isso usando **[codificação posicional (positional encoding)](https://outcomeschool.com/blog/math-behind-rope-rotary-position-embedding)**, que é uma forma de marcar cada token com informações sobre onde ele está localizado.

Muitos modelos modernos utilizam um esquema em que tokens distantes entre si recebem uma conexão mais fraca do que tokens próximos. Isso é muito útil no geral, porque palavras próximas costumam estar mais relacionadas entre si.

Mas isso cria um efeito colateral. A última parte da entrada fica muito próxima do local onde o modelo está escrevendo a resposta, então ela permanece forte. A primeira parte geralmente contém a instrução, e o modelo é treinado repetidamente para respeitá-la, então ela também permanece forte. O meio fica longe da resposta e não está ancorado em nada, tornando-se a região mais fraca. Além disso, os primeiros tokens recebem um reforço extra, porque o modelo os usa como [attention sinks](https://outcomeschool.com/blog/how-do-attention-sinks-work) — um ponto de descarte para a atenção que ele não precisa alocar em nenhum outro lugar.

**Motivo 3: A escrita humana ensina esse hábito**

Os modelos aprendem a partir de textos humanos. E o texto humano possui uma estrutura muito forte.

Pense em um artigo, um paper científico, um e-mail ou um relatório. O ponto mais importante geralmente é declarado no início, como introdução, e repetido no final, como conclusão. O meio carrega os detalhes de apoio.

O modelo aprende esse padrão a partir de milhões de documentos. Assim, ele desenvolve lentamente o hábito de confiar mais no início e no fim do que no meio. Ele está fazendo exatamente o que nós o ensinamos a fazer.

**Motivo 4: O treinamento raramente usa o comprimento total**

Um modelo pode suportar uma janela de contexto de 128.000 tokens, mas a maioria dos exemplos com os quais ele aprendeu era muito mais curta do que isso. A janela longa geralmente é adicionada em uma etapa posterior do treinamento, na qual o modelo é ensinado a lidar com entradas muito maiores do que as que viu originalmente.

Portanto, o modelo tem muita prática com entradas curtas e muito menos prática com entradas genuinamente longas em que a resposta está enterrada lá no fundo. Ele suporta a janela longa, mas não tem a mesma habilidade em toda a extensão da janela.

É como um estudante que estudou capítulos de cinco páginas durante anos e agora recebe um livro de quinhentas páginas. O estudante consegue virar todas as páginas, mas a atenção não se distribui uniformemente ao longo do livro.

Esses quatro motivos juntos criam a queda no meio.

Para aprender Mecanismo de Atenção, Codificações Posicionais e os fundamentos internos de LLMs, além de construir um Large Language Model (LLM) do zero, conheça o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Onde isso nos prejudica na prática

Até agora, aprendemos o que é o problema e por que ele acontece. Agora, é hora de ver onde ele realmente nos atinge no dia a dia. Vamos analisar alguns casos de uso reais.

**Sistemas de RAG**

**[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)**, que significa **Retrieval-Augmented Generation** (Geração Aumentada por Recuperação), é uma arquitetura muito comum. Pegamos todos os nossos documentos, dividimos em pequenos pedaços chamados **[chunks](/blog/estrategias-de-chunking-para-rag)** e os armazenamos. Quando surge uma pergunta, um **[retriever](/blog/busca-semantica-como-funciona)** busca entre esses chunks, seleciona os que parecem mais relacionados à pergunta, coloca-os no prompt e pede ao modelo para responder usando esses trechos.

Mas aqui está a pegadinha. A maioria de nós enfia 20 ou 50 chunks no prompt, achando que mais contexto significa uma resposta melhor. Os chunks que ficam no meio acabam sendo ignorados. Assim, recuperamos a resposta certa, colocamos no prompt e o modelo ainda assim falha.

A recuperação foi perfeita. A geração falhou. E, quando vamos depurar isso, geralmente culpamos o retriever — que nunca foi o problema desde o começo.

**Nota:** se o nosso retriever coloca o chunk correto na posição 12 de 30, tecnicamente nós o recuperamos. Mas a posição 12 fica bem no meio do prompt, então o modelo se comporta como se nunca o tivéssemos recuperado.

**Histórico longo de chat**

Em uma conversa longa, as mensagens iniciais e as mensagens mais recentes continuam fortes. A instrução que demos em algum ponto no meio da conversa perde silenciosamente a sua força.

É por isso que um chatbot muitas vezes segue uma regra por algum tempo e depois começa a quebrá-la. A regra não foi deletada. Ela simplesmente se moveu para a região fraca do meio.

Essa também é a razão pela qual um chat longo precisa ser reduzido conforme cresce. Temos um artigo detalhado sobre [Como funciona a compactação de contexto?](/blog/compactacao-de-contexto-llms) que explica como a parte mais antiga de uma conversa é resumida sem perder os pontos importantes.

**Análise de documentos longos**

Quando entregamos um contrato de 200 páginas ou um arquivo de log gigantesco e pedimos ao modelo para encontrar todos os problemas, ele identifica de forma confiável os problemas perto do início e perto do fim. Os problemas que estão nas seções do meio acabam passando despercebidos.

Isso é muito perigoso, porque a saída parece completa. O modelo nunca diz "eu pulei o meio". Ele apenas entrega uma resposta parcial com total confiança.

**Comparação de múltiplos documentos**

Quando pedimos ao modelo para comparar 10 relatórios, os relatórios colocados no meio recebem um tratamento muito superficial. O resumo parece equilibrado, mas está silenciosamente enviesado para os primeiros e os últimos relatórios.

**Agentes de IA**

Um [agente de IA](/blog/o-que-e-agente-de-ia-como-funciona) trabalha passo a passo. Ele pensa, usa uma ferramenta, lê o resultado e então repete o ciclo. Cada passo adiciona sua própria saída ao contexto.

Depois de 30 passos, o objetivo que demos bem no início ainda está seguro, e o passo mais recente também está seguro. Mas tudo o que o agente descobriu no meio do caminho começa a desaparecer. É por isso que um agente de longa execução se desvia lentamente daquilo que pedimos originalmente.

Agora, vamos voltar ao tema.

## Como testar o problema Lost in the Middle

Vimos os cenários em que o problema nos prejudica. Agora, vamos aprender como detectá-lo dentro do nosso próprio sistema.

Antes de corrigir algo, precisamos ser capazes de medi-lo. Existe um teste muito simples e popular para isso, chamado teste **Needle in a Haystack** (Agulha no Palheiro).

Veja como ele funciona:

**Passo 1:** pegue um texto muito longo que não tenha nenhuma relação com a nossa pergunta. Esse é o palheiro (*haystack*). Pode ser qualquer conteúdo longo de preenchimento.

**Passo 2:** escreva um pequeno fato único. Essa é a agulha (*needle*). Para fins de entendimento, vamos usar: "O código secreto do escritório de Mumbai é BLUE-4471."

**Passo 3:** insira a agulha em uma profundidade escolhida dentro do palheiro — por exemplo, a 10 por cento de profundidade.

**Passo 4:** faça ao modelo uma pergunta cuja resposta esteja presente apenas na agulha — por exemplo: "Qual é o código secreto do escritório de Mumbai?"

**Passo 5:** anote se o modelo encontrou a resposta ou não.

Depois disso, repetimos todo o processo colocando a agulha em 0 por cento, 10 por cento, 20 por cento e assim por diante, até 100 por cento. Também repetimos o teste com diferentes comprimentos de entrada.

Quando colocamos todos esses resultados em uma grade, obtemos uma visão muito clara. Conseguimos ver exatamente onde o nosso modelo fica fraco e quão longa a entrada pode ficar antes que o meio comece a colapsar.

**Nota:** devemos executar esse teste com o nosso próprio modelo, o nosso próprio formato de prompt e o nosso próprio tipo de conteúdo. Cada modelo tem uma zona fraca diferente, e isso muda a cada nova versão de modelo.

Se você quiser se aprofundar em Avaliação de LLMs e Agentes e em LLM as a Judge, conheça o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School, onde cobrimos esses temas do zero.

## Como resolver o problema Lost in the Middle

Agora que já aprendemos sobre o problema e sabemos como medi-lo, é hora de aprender como resolvê-lo.

Vamos percorrer as abordagens uma a uma, começando pela mais ingênua.

**Abordagem 1: Colocar tudo no contexto**

Isso é o que a maioria de nós faz primeiro. O modelo suporta uma janela de contexto enorme, então simplesmente empurramos tudo para dentro dela e torcemos para que o modelo se vire.

O problema dessa abordagem é que uma janela de contexto grande é um número de capacidade, não uma garantia de qualidade. O meio continua se perdendo e, além disso, pagamos por cada token e esperamos mais tempo pela resposta. Vamos ver como a próxima abordagem resolve essa questão.

**Abordagem 2: Enviar menos, mas enviar a coisa certa**

Aqui entra em cena a correção mais simples e eficaz. Em vez de enviar 50 chunks, enviamos 5 bons chunks.

Um contexto curto e preciso tem um meio muito pequeno, então quase não há nada para se perder. O modelo lê tudo adequadamente.

Para fazer isso bem, melhoramos a etapa de recuperação usando um **[reranker](/blog/reranker-em-rag-como-funciona)**. Um reranker é um modelo menor que pega os chunks recuperados e pontua o quão bem cada chunk realmente responde à nossa pergunta. Mantemos apenas os poucos melhores e descartamos o restante.

O problema dessa abordagem é que, às vezes, realmente precisamos de muitos chunks, porque a resposta está espalhada por vários documentos. Vamos ver como a próxima abordagem lida com isso.

**Abordagem 3: Ordenar os chunks de forma inteligente**

Se precisamos enviar muitos chunks, então devemos decidir a disposição deles com muito cuidado. Essa é a correção mais barata de todas, porque não estamos removendo nada — estamos apenas mudando a ordem.

Já conhecemos o formato da curva. O início é forte, o fim é forte e o meio é fraco. Portanto, colocamos o chunk mais relevante bem no início, o segundo mais relevante bem no fim, o terceiro logo após o primeiro, o quarto logo antes do último, e continuamos dobrando para dentro dessa maneira.

Os chunks mais fracos caem no meio, que é exatamente onde podemos nos dar ao luxo de perdê-los.

Vamos visualizar isso abaixo:

```text
Chunks ranqueados:   1   2   3   4   5   6   7

Ordem final:         1   3   5   7   6   4   2
                     ^                       ^
                  posição                 posição
                mais forte              mais forte
```

Essa reordenação simples não nos custa nada e gera uma melhoria real.

**Nota:** também devemos manter a pergunta real bem no final do prompt, logo antes de a resposta começar. Essa é a posição mais forte de todo o prompt.

Mais um detalhe importante aqui. Se tivermos uma instrução crítica, como "responda apenas com base nos documentos fornecidos", devemos escrevê-la duas vezes: uma bem no início e outra bem no final. Repeti-la custa apenas alguns tokens e garante que a instrução nunca caia no meio fraco.

Decidir o que entra no prompt e em qual ordem é uma habilidade própria. Temos um artigo detalhado sobre [Engenharia de Contexto](/blog/engenharia-de-contexto-context-engineering) que cobre isso de ponta a ponta.

O problema dessa abordagem é que ela apenas reduz o dano, não o elimina. Se a resposta precisar de um chunk que caiu no meio, ainda assim falharemos. Vamos ver como a próxima abordagem resolve isso.

**Abordagem 4: Quebrar o trabalho grande em trabalhos pequenos**

Em vez de fazer uma única pergunta sobre um prompt gigante, dividimos a entrada em pedaços pequenos e processamos cada pedaço separadamente.

Pegamos cada chunk, fazemos ao modelo a mesma pergunta apenas sobre aquele chunk e coletamos uma resposta curta de cada um. Depois disso, pegamos todas essas respostas curtas — que agora somam um texto bem reduzido — e pedimos ao modelo para combiná-las na resposta final.

Aqui, cada chunk tem a sua própria vez de ficar no início e no fim de um prompt curto. Não existe meio fraco, porque não existe entrada longa.

Isso costuma ser chamado de processamento no estilo **map and reduce**. *Map* significa executar a mesma pequena tarefa em cada pedaço, e *reduce* significa juntar todos esses pequenos resultados em um único resultado final.

Para fins de entendimento, digamos que temos 30 documentos. Em vez de uma chamada com 30 documentos, fazemos 30 pequenas chamadas com um documento cada e, depois, uma chamada final com as 30 respostas curtas. A chamada final é minúscula, então nada fica enterrado nela.

Existe uma versão ainda mais inteligente dessa ideia, em que o próprio modelo decide como dividir a entrada e o que perguntar para cada pedaço. Temos um artigo detalhado sobre [Recursive Language Models (RLMs)](https://outcomeschool.com/blog/recursive-language-models) que explica como isso funciona.

**Vantagem:** nada é ignorado, porque cada pedaço é lido dentro de um contexto curto.

**Desvantagem:** fazemos muitas chamadas ao modelo, o que custa mais e leva mais tempo.

**Abordagem 5: Forçar o modelo a olhar antes de responder**

Às vezes, podemos corrigir muita coisa simplesmente mudando a instrução.

Em vez de pedir ao modelo para responder diretamente, primeiro pedimos que ele percorra os documentos e copie as frases relevantes, junto com o número do documento. Depois disso, pedimos que ele responda usando apenas essas frases copiadas.

Isso funciona porque copiar é uma tarefa muito mais fácil do que raciocinar. O modelo escaneia e extrai, e as frases extraídas passam a formar um contexto curto e limpo onde nada está enterrado.

Podemos escrever a instrução conforme abaixo:

```text
Primeiro, liste o número do documento e as frases exatas que são relevantes
para a pergunta. Ainda não responda à pergunta.

Depois, usando apenas as frases que você listou acima, escreva a
resposta final.
```

Aqui, dividimos uma tarefa difícil em duas tarefas fáceis, o que é uma forma simples de [prompt chaining](/blog/prompt-chaining-encadeamento-de-prompts). A primeira tarefa traz a informação enterrada à superfície, e a segunda tarefa trabalha sobre uma entrada limpa e curta.

**Abordagem 6: Escolher o modelo com cuidado**

Cada modelo tem uma zona fraca diferente. Alguns modelos sustentam muito bem o meio até 30.000 tokens e depois colapsam. Outros modelos sustentam por muito mais tempo.

Portanto, nunca devemos escolher um modelo olhando apenas para o tamanho de janela de contexto anunciado. Devemos escolhê-lo executando o teste Needle in a Haystack no comprimento que realmente usamos, com o tipo de conteúdo que realmente temos.

**Um modelo que anuncia uma janela de um milhão de tokens não está prometendo que compreende um milhão de tokens igualmente bem. Ele está apenas prometendo que vai aceitá-los.**

Dessa forma, podemos usar essas abordagens simples para resolver esse problema interessante, tornando nossa vida mais fácil — porque paramos de lutar contra o modelo e passamos a trabalhar em harmonia com a forma como ele realmente lê.

**Fique atualizado:** assine a nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber os últimos artigos sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Pontos-chave para lembrar

Vamos resumir os pontos mais importantes para consolidar o entendimento:

- A janela de contexto nos diz quanto texto o modelo aceita, não o quão bem ele entende cada parte dele
- A precisão é alta no início, cai no meio e sobe novamente no fim, formando a curva em formato de U
- O problema piora à medida que a entrada fica mais longa
- Ele acontece porque a atenção fica diluída, o tratamento de posição favorece tokens próximos e iniciais, e a escrita humana treina o modelo a confiar no início e no fim
- Ele falha silenciosamente, entregando uma resposta errada com confiança em vez de uma mensagem de erro
- A melhor correção é enviar menos contexto e um contexto melhor
- Se precisarmos enviar muito conteúdo, devemos colocar as informações mais importantes no início e no fim
- Quebrar o trabalho em pedaços pequenos elimina completamente o meio fraco
- Não é um problema exclusivo de RAG: ele afeta chats longos e agentes de IA de longa execução exatamente da mesma forma
- Devemos testar nosso próprio modelo com o teste Needle in a Haystack em vez de confiar apenas nos números anunciados

Agora entendemos o problema Lost in the Middle em LLMs.

Na próxima vez que o nosso sistema der uma resposta errada mesmo com a informação correta presente no prompt, não devemos presumir imediatamente que o modelo falhou em entendê-la. Devemos primeiro verificar onde essa informação estava posicionada.

Na maioria das vezes, a resposta já estava lá. Ela só estava sentada no meio.

## Perguntas Frequentes

### O problema Lost in the Middle é o mesmo que o texto ser cortado?

Não. Quando o texto é grande demais para a janela de contexto, parte dele é removida antes mesmo de chegar ao modelo. No problema Lost in the Middle, nada é removido e tudo chega ao modelo. Ainda assim, o modelo se comporta como se o meio nunca tivesse existido.

### Uma janela de contexto maior resolve o problema Lost in the Middle?

Não. Uma janela de contexto grande é um número de capacidade, não uma garantia de qualidade. Ela diz quanto texto o modelo aceita, não o quão bem ele entende cada parte. O meio continua se perdendo, e ainda pagamos por cada token e esperamos mais tempo pela resposta.

### Onde devemos colocar a pergunta em um prompt longo?

Devemos manter a pergunta bem no final do prompt, logo antes de a resposta começar. Essa é a posição mais forte de todo o prompt. Se tivermos uma instrução crítica, devemos escrevê-la duas vezes: uma bem no início e outra bem no final.

### Por que um chatbot segue uma regra por algum tempo e depois começa a quebrá-la?

Porque a regra se moveu para a região fraca do meio da conversa. Em um chat longo, as mensagens iniciais e as mensagens mais recentes permanecem fortes, enquanto uma instrução dada em algum ponto no meio perde silenciosamente a sua força. A regra não foi apagada.

### O problema Lost in the Middle é apenas um problema de RAG?

Não. Ele também atinge chats longos, análise de documentos extensos, comparação de múltiplos documentos e agentes de IA de longa execução. Após muitos passos, um agente ainda lembra do seu objetivo original e do seu passo mais recente, mas o que descobriu no meio do caminho começa a desaparecer.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/lost-in-the-middle-problem-in-llms).
