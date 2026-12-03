---
title: "Estratégias de Chunking para RAG: como dividir documentos com eficiência"
description: "Chunking para RAG significa dividir um documento grande em partes menores para que a IA encontre o trecho certo na hora certa. Aprenda as melhores estratégias."
slug: estrategias-de-chunking-para-rag
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/chunking-strategies-for-rag.webp
imageCaption: "Diagrama conceitual sobre estratégias de chunking para sistemas de RAG e busca vetorial"
comments: true
---

Chunking para RAG significa cortar um documento grande em partes menores, chamadas de chunks, para que um sistema de IA consiga encontrar o trecho certo na hora certa e responder à nossa pergunta corretamente.

Neste artigo, vamos aprender sobre Estratégias de Chunking para RAG — a arte de dividir um documento grande em pedaços menores para que um sistema de IA encontre a parte exata no momento exato. Também vamos ver o que é RAG, por que o chunking é necessário, o que acontece quando fazemos o chunking de forma inadequada, as estratégias de chunking mais úteis uma por uma, como escolher o tamanho do chunk e a sobreposição (overlap), e onde cada estratégia funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O que é RAG?
- O que é um chunk?
- Por que precisamos de chunking?
- Como a recuperação (retrieval) realmente funciona
- O que acontece quando fazemos o chunking malfeito
- Chunking de tamanho fixo (Fixed-size chunking)
- Chunking por frase
- Chunking recursivo (Recursive chunking)
- Chunking baseado na estrutura do documento
- Chunking semântico (Semantic chunking)
- Chunking contextual (Contextual chunking)
- Chunking do pequeno para o grande (Small-to-big chunking)
- Chunking agêntico (Agentic chunking)
- Sobreposição de chunks (Chunk overlap)
- Como escolher o tamanho do chunk
- Comparação de todas as estratégias
- Erros comuns
- Conclusão

## O que é RAG?

Antes de mergulhar no chunking, precisamos saber o que é RAG.

**RAG = Retrieval + Augmented + Generation (Recuperação + Aumentada + Geração).**

Vamos quebrar o nome em três ideias simples:

- **Retrieval (Recuperação)** significa encontrar.
- **Augmented (Aumentada)** significa adicionar algo extra.
- **Generation (Geração)** significa escrever a resposta.

Portanto, RAG é um sistema que primeiro encontra a informação útil, depois adiciona essa informação à nossa pergunta e, em seguida, deixa o modelo de IA escrever a resposta usando esse material.

Vamos supor que temos um manual da empresa de 500 páginas. Perguntamos à IA: "Quantos dias de folga eu tenho no meu primeiro ano?"

O modelo de IA nunca leu o nosso manual. Ele foi treinado na internet pública, e o nosso manual é um documento privado guardado no nosso notebook. Assim, o modelo não tem como saber a resposta.

É aqui que o RAG entra em cena. O RAG faz três coisas simples:

- Ele pesquisa no nosso manual e encontra o pequeno trecho que fala sobre dias de folga.
- Ele cola esse pequeno trecho junto com a nossa pergunta.
- Ele envia ambos para o modelo de IA e pede que responda usando aquele trecho.

Agora o modelo tem a página certa bem na frente dele, então ele responde corretamente — e isso sem nenhum retreinamento.

É assim [como o RAG funciona](/blog/como-funciona-rag-retrieval-augmented-generation). É como aplicar uma prova com consulta aberta ao modelo em vez de exigir que ele decore tudo.

Agora a pergunta é: como o RAG pesquisa em um manual de 500 páginas? Ele não pode enviar todas as 500 páginas para o modelo toda vez. Seria grande demais, lento demais e caro demais. Por isso, primeiro cortamos o manual em pedaços pequenos.

Esses pedaços pequenos são chamados de chunks.

## O que é um chunk?

**Um chunk é um pequeno trecho de texto que recortamos de um documento maior.**

Em palavras simples, se o documento é uma barra de chocolate grande, um chunk é um quadradinho dela.

Vamos supor que o nosso manual tenha o seguinte parágrafo:

```text
Todo funcionário recebe 24 dias de férias remuneradas no primeiro ano.
Os dias de férias não acumulam para o ano seguinte.
A licença médica é contada separadamente e é limitada a 12 dias.
```

Se cortarmos esse texto em três partes, uma por frase, obtemos três chunks. Cada chunk é uma nota pequena e autossuficiente.

Mais tarde, quando alguém perguntar sobre licença médica, não precisaremos do manual inteiro. Precisaremos apenas do terceiro chunk.

Esse processo de corte é chamado de **chunking**.

Agora que entendemos o que é um chunk, vamos aprender por que precisamos de chunking.

## Por que precisamos de chunking?

Existem quatro motivos sólidos.

**Motivo 1: O modelo tem uma janela de contexto limitada.**

Um modelo só consegue ler uma quantidade limitada de texto por vez. Esse limite é chamado de [janela de contexto](/blog/engenharia-de-contexto-context-engineering).

Esse limite é medido em **[tokens](/blog/tokenizacao-em-llms)**. Um token é um pequeno pedaço de texto, equivalente a cerca de três quartos de uma palavra. Logo, 100 tokens equivalem a aproximadamente 75 palavras. Vamos usar essa palavra várias vezes neste artigo, então vale a pena guardá-la desde já.

Nosso manual de 500 páginas tem milhões de tokens e não cabe dentro da janela. Portanto, precisamos enviar apenas a parte relevante.

**Motivo 2: Custo e velocidade.**

Mesmo que um documento enorme coubesse, enviá-lo todas as vezes seria lento e caro. Nós pagamos por cada token enviado. Enviar um parágrafo é muito mais barato do que enviar 500 páginas.

**Motivo 3: Precisão.**

Este é o motivo mais importante. Quando entregamos ao modelo uma montanha de texto, a linha útil fica enterrada ali no meio. O modelo se distrai e começa a misturar fatos de duas páginas diferentes. Quando entregamos três chunks curtos e relevantes, ele responde de forma limpa.

Menos texto, porém correto, sempre vence mais texto cheio de ruído.

Temos um artigo detalhado sobre [O Problema do Lost in the Middle em LLMs](/blog/lost-in-the-middle-em-llms) que explica isso em profundidade.

**Motivo 4: A própria busca precisa de partes pequenas.**

A etapa de busca funciona comparando significados. Um chunk pequeno tem um significado claro. Um chunk gigante tem cinquenta significados misturados, de modo que seu sentido fica borrado e a busca deixa de funcionar bem.

Vamos entender esse quarto motivo em detalhes na próxima seção.

## Como a recuperação (retrieval) realmente funciona

Antes de partir para as estratégias, precisamos ver como a busca acontece. Assim que entendermos isso, cada estratégia de chunking fará sentido por conta própria.

A busca dentro do RAG não é uma busca por palavras-chave. Ela é uma **[busca por significado](/blog/busca-semantica-como-funciona)**.

Veja como ela acontece.

**Passo 1: Cada chunk é transformado em uma lista de números.**

Passamos cada chunk por um modelo pequeno chamado [modelo de embedding](/blog/o-que-sao-embeddings). Ele lê o chunk e devolve uma longa lista de números, algo como `[0.12, -0.98, 0.45, ...]`.

Essa lista de números é chamada de **embedding**. Podemos pensar nela como o endereço do significado daquele chunk. Dois chunks que falam sobre a mesma coisa recebem dois endereços que ficam próximos um do outro.

**Passo 2: Todas essas listas de números são armazenadas em um banco de dados vetorial.**

Um [banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database) é simplesmente um sistema de armazenamento muito bom em uma única tarefa: encontrar os endereços que ficam mais próximos de um endereço fornecido.

Todo esse trabalho inicial de cortar o documento, criar os embeddings e armazená-los é chamado de **indexação (indexing)**. Nós o fazemos uma única vez, antes de qualquer usuário fazer alguma pergunta.

**Passo 3: A pergunta do usuário também é transformada em números.**

Quando o usuário pergunta "Quantos dias de licença médica eu tenho?", passamos essa pergunta pelo mesmo modelo de embedding e obtemos o endereço dela.

**Passo 4: Escolhemos os chunks mais próximos.**

O banco de dados vetorial compara o endereço da pergunta com todos os endereços dos chunks e retorna os mais próximos, geralmente os 3 ou 5 primeiros. Em um sistema real, muitas vezes existe mais uma etapa bem aqui. Um reranker pega esses primeiros resultados mais próximos e os reordena por relevância real antes de enviá-los ao modelo. Temos um artigo detalhado sobre [como um Reranker funciona](/blog/reranker-em-rag-como-funciona) que explica essa etapa passo a passo.

**Passo 5: Esses chunks vão para o modelo.**

Colamos esses chunks junto com a pergunta e pedimos ao modelo que responda.

Aqui podemos notar algo muito importante. Todo o sistema se apoia em uma única premissa: **cada chunk carrega um significado claro**. No momento em que um chunk carrega uma mistura de dez ideias sem relação entre si, seu endereço se torna uma média de dez coisas e deixa de ficar próximo de qualquer uma delas.

É exatamente por isso que a estratégia de chunking importa tanto.

Para aprender RAG, Bancos de Dados Vetoriais e Embeddings em profundidade, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que acontece quando fazemos o chunking malfeito

A melhor forma de entender isso é com um exemplo.

Suponha que temos este texto no nosso manual:

```text
Todo funcionário recebe 24 dias de férias remuneradas no primeiro ano. Para solicitar,
abra o portal de RH e envie o pedido com pelo menos 7 dias de antecedência.
```

Agora, digamos que cortamos cegamente após um número fixo de letras e o corte cai bem no meio:

**Chunk 1:**

```text
Todo funcionário recebe 24 dias de férias remuneradas no primeiro ano. Para solicitar,
abra o portal de RH e envie o pedido com pelo menos
```

**Chunk 2:**

```text
7 dias de antecedência.
```

Agora o usuário pergunta: "Com quanta antecedência preciso solicitar as férias?"

O Chunk 2 contém a resposta real, mas é apenas um fragmento solto. Ele não contém as palavras férias, solicitar ou pedido. O endereço do significado dele não chega nem perto da pergunta. Portanto, ele nunca é recuperado.

Em vez disso, o Chunk 1 é recuperado — e ele termina exatamente antes da resposta. O modelo lê esse trecho e ou diz que não sabe, ou pior, inventa um número.

Esse é o problema central. **Um chunk ruim não é um problema pequeno: ele destrói silenciosamente a resposta.**

Portanto, nosso objetivo com o chunking é simples: precisamos cortar nos pontos onde uma ideia completa termina, e não em lugares aleatórios.

Cada estratégia que vamos aprender agora é apenas uma maneira mais inteligente de encontrar esses pontos.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação você pode migrar para estas funções:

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

Agora que entendemos o problema, é hora de aprender as estratégias uma por uma. Vamos começar pela mais simples e ir evoluindo. Não se preocupe, vamos estudar cada uma delas em detalhes.

## Chunking de tamanho fixo (Fixed-size chunking)

**Chunking de tamanho fixo significa cortar o documento a cada número fixo de caracteres ou tokens, sem se importar com o que o texto diz.**

Essa é a estratégia mais simples. Definimos um número — digamos, 500 caracteres — e cortamos a cada 500 caracteres.

Veja o código abaixo:

```python
def fixed_size_chunks(text, size=500):
    chunks = []
    for i in range(0, len(text), size):
        chunks.append(text[i:i + size])
    return chunks
```

Aqui, percorremos o texto de 500 em 500 caracteres e coletamos cada fatia como um chunk.

**Vantagens:**

- É muito simples e muito rápido.
- Todo chunk tem um tamanho previsível, então nada nunca estoura o limite do modelo.
- Funciona em qualquer tipo de texto, mesmo textos bagunçados e sem estrutura.

Mas há um porém.

**Desvantagens:**

- Corta no meio de uma palavra, de uma frase ou de uma ideia, exatamente como no exemplo de solicitação de férias que acabamos de ver.
- O chunk recuperado frequentemente parece um fragmento quebrado.

O problema dessa abordagem é que a posição do corte é decidida por contagem, e não por significado. Vamos ver como a próxima abordagem resolve essa questão.

## Chunking por frase

**Chunking baseado em frases significa dividir o texto em frases primeiro e depois agrupar algumas frases juntas para formar um chunk.**

Assim, em vez de cortar após 500 caracteres, cortamos apenas no ponto final. Essa pequena mudança elimina completamente palavras quebradas e frases cortadas ao meio.

Veja o código abaixo:

```python
import re

def sentence_chunks(text, sentences_per_chunk=5):
    sentences = re.split(r'(?<=[.!?])\s+', text)
    chunks = []
    for i in range(0, len(sentences), sentences_per_chunk):
        group = sentences[i:i + sentences_per_chunk]
        chunks.append(" ".join(group))
    return chunks
```

Aqui, primeiro dividimos o texto sempre que um ponto final, ponto de interrogação ou ponto de exclamação é seguido por um espaço. Em seguida, agrupamos a cada 5 frases em um único chunk.

**Vantagens:**

- Nenhuma frase é cortada ao meio, então cada chunk soa como linguagem natural bem formada.
- Continua simples e rápido.

**Desvantagens:**

- Os tamanhos dos chunks ficam irregulares, porque algumas frases são muito longas e outras são muito curtas.
- Ainda agrupa às cegas. A frase número 5 pode ser a última linha de um tópico e a frase número 6 pode ser a primeira linha de um tópico completamente novo, e essa estratégia coloca ambas no mesmo chunk sem hesitar.

O problema dessa abordagem é que ela respeita frases, mas não respeita parágrafos nem seções. Vamos ver como a próxima abordagem resolve isso.

## Chunking recursivo (Recursive chunking)

**Chunking recursivo significa tentar cortar primeiro no maior limite natural possível e, somente se o pedaço ainda estiver grande demais, descer para um limite menor.**

Essa é a estratégia mais usada em projetos reais, e a ideia por trás dela é excelente.

Todo documento já possui fronteiras naturais, e elas seguem uma ordem natural de importância:

- Uma linha em branco entre parágrafos é uma fronteira forte.
- Uma única quebra de linha é uma fronteira mais fraca.
- Um ponto final é ainda mais fraco.
- Um espaço é a fronteira mais fraca de todas.

Assim, a estratégia funciona da seguinte forma: primeiro tentamos dividir o documento nas linhas em branco. Se um pedaço resultante ainda for maior do que o nosso tamanho de chunk, pegamos apenas aquele pedaço e o dividimos nas quebras de linha. Se ainda estiver grande demais, dividimos nos pontos finais. Se ainda estiver grande demais, dividimos nos espaços.

Só descemos nessa lista quando somos forçados a isso. É por isso que o método se chama recursivo.

Veja o código abaixo:

```python
def recursive_chunks(text, size=500, separators=["\n\n", "\n", ". ", " "]):
    if len(text) <= size or not separators:
        return [text]

    separator = separators[0]
    parts = text.split(separator)

    chunks = []
    for part in parts:
        if len(part) <= size:
            chunks.append(part)
        else:
            chunks.extend(recursive_chunks(part, size, separators[1:]))
    return chunks
```

Aqui podemos ver que sempre começamos pelo separador mais forte `"\n\n"` e chamamos a mesma função novamente com os separadores mais fracos restantes apenas para as partes que continuam grandes demais.

**Observação:** Este código foi mantido curto apenas para facilitar o entendimento. Uma implementação real também mescla pedaços vizinhos minúsculos de volta até atingir o tamanho do chunk, evitando que fiquemos com um monte de chunks de uma única linha.

**Vantagens:**

- A maioria dos chunks acaba correspondendo a parágrafos reais, carregando uma ideia completa.
- Nunca ultrapassa o limite de tamanho, pois, no pior caso, recorre à divisão por espaços.
- Funciona bem em quase todo tipo de documento, motivo pelo qual é a escolha padrão na maioria dos sistemas de RAG.

**Desvantagens:**

- Segue o formato visual do texto, não o significado do texto. Se o autor colocou duas ideias sem relação no mesmo parágrafo, essa estratégia as mantém juntas.

O problema dessa abordagem é que ela trata todo documento como texto puro e ignora os títulos e cabeçalhos que o próprio documento já nos oferece. Vamos ver como a próxima abordagem resolve esse ponto.

## Chunking baseado na estrutura do documento

**Chunking baseado na estrutura do documento significa usar os títulos, seções e tabelas que já existem no documento e cortar seguindo essas divisões.**

Muitos dos nossos documentos não são texto puro. Um arquivo Markdown tem cabeçalhos `#` e `##`. Uma página HTML tem tags `<h1>` e `<h2>`. Um PDF tem capítulos. Um arquivo de código tem funções e classes.

Quem escreveu o documento já nos disse onde um tópico termina e o próximo começa. Seria um desperdício ignorar isso.

Vamos supor que temos este documento Markdown:

```text
# Política de Férias e Licenças

## Férias Remuneradas

Todo funcionário recebe 24 dias de férias remuneradas no primeiro ano.

## Licença Médica

A licença médica é limitada a 12 dias e exige atestado médico após 3 dias.
```

Se cortarmos em cada cabeçalho `##`, obtemos dois chunks limpos. Um chunk trata inteiramente de férias remuneradas e o outro trata inteiramente de licença médica. Nada fica misturado.

Há mais um truque aqui que faz uma grande diferença. **Devemos levar os cabeçalhos pais para dentro de cada chunk.** Assim, o segundo chunk deve ser armazenado desta maneira:

```text
Política de Férias e Licenças > Licença Médica
A licença médica é limitada a 12 dias e exige atestado médico após 3 dias.
```

Aqui adicionamos o caminho dos cabeçalhos no topo. Agora o chunk sabe exatamente a qual documento e a qual seção pertence, mesmo quando é recuperado isoladamente.

**Vantagens:**

- As fronteiras foram definidas pela pessoa que escreveu o documento, então geralmente são perfeitas.
- Adicionar o caminho dos cabeçalhos dá a cada chunk uma identidade clara.

**Desvantagens:**

- Só funciona quando o documento realmente tem estrutura. Uma transcrição simples de reunião ou uma página escaneada não tem nenhum cabeçalho.
- As seções podem ser muito desiguais. Uma seção pode ter duas linhas e outra pode ter vinte páginas, então ainda precisamos de uma divisão por tamanho dentro das seções grandes.

Na prática, combinamos isso com o chunking recursivo. Primeiro dividimos pelos cabeçalhos e depois dividimos recursivamente as seções grandes demais. Essa combinação lida bem com quase todos os documentos reais.

O problema dessa abordagem é que ela ainda depende de alguém ter escrito bons cabeçalhos. Vamos ver como a próxima abordagem resolve isso.

## Chunking semântico (Semantic chunking)

A palavra semântico significa simplesmente relacionado ao significado.

**Chunking semântico significa cortar o documento nos pontos exatos em que o tópico muda, encontrando esses pontos por meio da medição de significado.**

Até aqui, todas as estratégias cortavam com base na forma — ou seja, caracteres, frases, parágrafos ou cabeçalhos. O chunking semântico é a primeira estratégia que corta com base no significado.

Veja como funciona.

**Passo 1:** Dividimos o documento em frases.

**Passo 2:** Transformamos cada frase em seu embedding, aquela lista de números sobre a qual aprendemos antes.

**Passo 3:** Percorremos de uma frase para a próxima e medimos o quão semelhantes os dois significados são. Medir a similaridade significa simplesmente verificar o quão próximos os dois endereços estão. Endereços próximos significam o mesmo tópico.

**Passo 4:** Quando duas frases vizinhas continuam falando sobre a mesma coisa, a similaridade é alta, então as mantemos juntas. Quando a similaridade cai subitamente, significa que o tópico acabou de mudar, então cortamos ali.

Vamos ver um exemplo:

```text
1. Todo funcionário recebe 24 dias de férias remuneradas no primeiro ano.
2. Esses dias não acumulam para o ano seguinte.
3. O refeitório do escritório funciona das 8h às 18h.
4. Ele serve café da manhã, almoço e lanches da tarde.
```

A frase 1 e a frase 2 tratam ambas de férias, então a similaridade entre elas é alta. A frase 2 e a frase 3 tratam de duas coisas totalmente diferentes, então a similaridade despenca. Essa queda é o nosso ponto de corte.

Assim, obtemos dois chunks: um sobre férias e outro sobre o refeitório. Isso é exatamente o que queríamos — e repare que nenhum cabeçalho foi necessário.

**Vantagens:**

- As fronteiras acompanham os tópicos reais, então cada chunk trata genuinamente de um único assunto.
- Funciona mesmo em documentos sem cabeçalho algum, como transcrições e registros de chat.

**Desvantagens:**

- É lento e caro, porque precisamos gerar um embedding para cada frase antes mesmo de começar a dividir em chunks.
- Precisamos ajustar o limiar de queda (threshold). O limiar é o valor que definimos para decidir o quão grande uma queda precisa ser para contar como mudança de tópico. Se o limiar for sensível demais, geramos centenas de chunks minúsculos. Se for pouco sensível, geramos pouquíssimos chunks gigantes.
- Em um documento que tem um único tópico longo e contínuo, não fornece pontos de corte claros.

O problema dessa abordagem é que mesmo um chunk cortado com perfeição ainda pode ser inútil sozinho. Vamos ver por quê e como a próxima abordagem resolve essa questão.

## Chunking contextual (Contextual chunking)

Vamos entender o problema primeiro, porque esse problema é muito fácil de passar despercebido.

Suponha que o nosso chunking funcionou perfeitamente e gerou este chunk limpo:

```text
O limite foi aumentado para 18 dias a partir de abril, e a exigência
de atestado médico foi removida.
```

Agora o usuário pergunta: "Qual é o limite atual de licença médica?"

Esse chunk tem a resposta exata, mas releia-o com atenção. Ele nunca menciona as palavras licença médica. Ele diz "o limite". Um humano lendo o documento inteiro sabe de qual limite se trata, porque o cabeçalho duas páginas acima dizia Licença Médica. Mas esse chunk está armazenado sozinho no banco de dados, sem nenhuma memória de onde veio.

Assim, o endereço de significado dele fica vago e ele nunca é recuperado. **Um chunk que perde o contexto perde a utilidade.**

É aqui que o chunking contextual entra em cena para salvar o dia.

**Chunking contextual significa adicionar uma linha curta de contexto no topo de cada chunk antes de armazená-lo, para que o chunk consiga se sustentar sozinho.**

O chunk corrigido fica assim:

```text
Do Manual do Funcionário, seção Política de Férias e Licenças, sobre licença médica:
O limite foi aumentado para 18 dias a partir de abril, e a exigência
de atestado médico foi removida.
```

Agora o chunk carrega a própria identidade. As palavras licença médica estão presentes, a seção está presente e a fonte está presente. A pergunta agora casa com ele facilmente.

Existem duas maneiras comuns de escrever essa linha de contexto.

**O jeito barato:** Construímos a linha a partir dos metadados que já temos. Metadados são as informações extras que conhecemos sobre o chunk, como o nome do arquivo e o caminho dos cabeçalhos. Isso não custa nada e ajuda muito.

**O jeito caro:** Enviamos o chunk junto com o documento completo para um modelo de linguagem e pedimos que ele escreva uma linha curta explicando sobre o que é aquele chunk no contexto do documento. Isso gera um resultado melhor, mas pagamos por uma chamada ao modelo por chunk. Essa abordagem mais cara é a ideia por trás do [Contextual Retrieval](/blog/contextual-retrieval-como-funciona).

**Vantagens:**

- A precisão da recuperação melhora muito, especialmente para chunks cheios de pronomes como "ele", "isso" e "o acima".
- Funciona por cima de qualquer outra estratégia, então nunca precisamos escolher entre uma e outra.

**Desvantagens:**

- O jeito caro exige uma chamada ao modelo por chunk durante a indexação.
- A linha de contexto ocupa algum espaço dentro de cada chunk.

**Observação:** Essa é uma das melhorias de maior valor que podemos aplicar, e o jeito barato não custa praticamente nada. Não devemos pulá-la.

Se quiser se aprofundar em Context Engineering e RAG, cobrimos tudo desde a base no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

O problema dessa abordagem é que ainda ficamos presos entre duas necessidades opostas. Um chunk pequeno busca bem, mas responde mal; um chunk grande responde bem, mas busca mal. Vamos ver como a próxima abordagem resolve isso.

## Chunking do pequeno para o grande (Small-to-big chunking)

Vamos entender primeiro esse cabo de guerra.

- Um chunk pequeno tem um significado nítido, então a busca o encontra com facilidade. Porém, quando chega ao modelo, é raso demais. O modelo não tem informação ao redor suficiente para responder bem.
- Um chunk grande entrega ao modelo bastante informação para formular a resposta. Porém, seu significado é a média de muitas coisas, então a busca tem dificuldade para encontrá-lo.

Nós queremos os dois. Queremos buscar com algo pequeno e responder com algo grande.

**Small-to-big chunking significa fazer a busca usando chunks pequenos, mas enviar o trecho maior ao redor dele para o modelo.**

Veja como funciona. Cortamos o documento duas vezes. Primeiro, cortamos em chunks pais grandes — digamos, seções inteiras. Depois, cortamos cada pai em chunks filhos pequenos — digamos, frases individuais ou parágrafos curtos. Armazenamos apenas os embeddings dos filhos no banco de dados vetorial e mantemos uma referência em cada filho indicando de qual pai ele veio.

No momento da consulta, fazemos a busca nos filhos. Quando um filho corresponde à pergunta, descartamos o filho e enviamos o pai dele para o modelo.

Vamos ver um exemplo:

```text
Chunk pai: A seção inteira "Licença Médica", com 12 frases.

Chunks filhos armazenados para busca:
  - "A licença médica é limitada a 12 dias."          -> pai: Licença Médica
  - "Um atestado médico é exigido após 3 dias."       -> pai: Licença Médica
  - "O limite foi aumentado para 18 dias."            -> pai: Licença Médica
```

O usuário pergunta: "Preciso de atestado médico para licença médica?"

O segundo filho corresponde com precisão, porque ele fala exclusivamente sobre isso. Mas, em vez de enviar aquela única linha rasa, enviamos a seção inteira de Licença Médica. Agora o modelo consegue ver o número de dias, a regra do atestado médico e a atualização de abril — tudo junto — e escreve uma resposta completa.

É assim que conseguimos busca precisa e respostas ricas ao mesmo tempo.

**Vantagens:**

- Entrega o melhor dos dois mundos: recuperação precisa e contexto completo.
- Elimina a busca incômoda por um único tamanho perfeito de chunk, pois não precisamos mais que um único tamanho cumpra duas funções.

**Desvantagens:**

- Precisamos armazenar e gerenciar dois níveis de chunks, deixando o pipeline de indexação mais complexo.
- O prompt final fica maior, aumentando o custo por pergunta.
- Se vários filhos correspondentes pertencerem ao mesmo pai, precisamos remover as duplicatas antes de enviar; caso contrário, enviaremos o mesmo pai duas vezes.

Até aqui, todas as estratégias seguiam alguma regra que escrevemos manualmente. Agora vamos ver a estratégia em que deixamos de escrever a regra nós mesmos.

## Chunking agêntico (Agentic chunking)

**Chunking agêntico significa entregar o documento a um modelo de linguagem e deixar que o próprio modelo decida onde os cortes devem ser feitos.**

Em todas as estratégias anteriores, éramos nós que definíamos a regra. Nesta, deixamos o modelo ler o documento como um editor humano faria e marcar as fronteiras.

Passamos uma instrução como esta:

```text
Leia o documento abaixo. Divida-o em partes em que cada parte
cubra exatamente uma ideia completa. Não quebre uma tabela ou uma lista
ao meio. Dê a cada parte um título de uma linha.
```

O modelo retorna as partes acompanhadas dos títulos, e armazenamos tudo isso como nossos chunks.

**Vantagens:**

- Lida com os casos difíceis que regras fixas não conseguem tratar, como uma tabela dividida entre duas páginas, uma lista numerada ou uma cláusula jurídica que nunca deve ser quebrada.
- O título de uma linha fornecido pelo modelo funciona como contexto gratuito para cada chunk.

**Desvantagens:**

- É a opção mais lenta e mais cara por uma margem enorme.
- Não é reprodutível. Executá-la duas vezes no mesmo documento pode gerar dois conjuntos diferentes de chunks.
- Não escala para milhões de documentos.

Por isso, devemos usar essa estratégia apenas para um conjunto pequeno de documentos de alto valor e estrutura complexa, como contratos, prontuários médicos ou relatórios financeiros. Para todo o restante, as estratégias anteriores são muito mais práticas.

A mesma ideia também aparece no lado da recuperação, em que um agente decide o que buscar e quando buscar. Temos um artigo detalhado sobre [Agentic RAG](/blog/agentic-rag-como-funciona) que cobre isso de ponta a ponta.

Agora que entendemos todas as estratégias, vamos avançar para as duas configurações que precisamos acertar independentemente da estratégia escolhida.

## Sobreposição de chunks (Chunk overlap)

**Sobreposição de chunks (chunk overlap) significa repetir as últimas linhas de um chunk no início do chunk seguinte.**

Vamos entender por que precisamos disso.

Mesmo com uma boa estratégia, o corte precisa acontecer em algum lugar. E, às vezes, a resposta está bem em cima desse corte: metade dela fica no final do chunk 1 e metade fica no início do chunk 2, de modo que nenhum dos dois consegue responder à pergunta por completo.

A sobreposição é a rede de segurança feita exatamente para esse caso.

Vamos ver um exemplo. Sem sobreposição:

```text
Chunk 1: ... As férias devem ser solicitadas com 7 dias de antecedência.
Chunk 2: A licença de emergência é uma exceção a essa regra. ...
```

Aqui, o chunk 2 diz "essa regra", mas a regra em si está no chunk 1. Se apenas o chunk 2 for recuperado, o modelo não faz ideia de qual regra está sendo citada.

Agora, com sobreposição:

```text
Chunk 1: ... As férias devem ser solicitadas com 7 dias de antecedência.
Chunk 2: As férias devem ser solicitadas com 7 dias de antecedência. A licença de
         emergência é uma exceção a essa regra. ...
```

Aqui repetimos a última frase do chunk 1 no começo do chunk 2. Agora o chunk 2 é completo por conta própria. O problema está resolvido.

Uma configuração comum é uma sobreposição de cerca de 10% a 20% do tamanho do chunk. Portanto, para um chunk de 500 tokens, uma sobreposição de 50 a 100 tokens funciona bem.

**Observação:** A sobreposição não é gratuita. Cada linha repetida é armazenada novamente e gera embedding novamente, fazendo nosso banco de dados crescer. Sobreposição excessiva também faz com que o mesmo texto seja recuperado várias vezes, desperdiçando espaço no prompt. Por isso, devemos manter a sobreposição pequena.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Como escolher o tamanho do chunk

Essa é a pergunta que todo mundo faz, e não existe um único número correto. Mas existe uma forma muito confiável de decidir, e ela parte de uma ideia simples.

**O tamanho do chunk deve corresponder ao tamanho de uma resposta completa nos nossos dados.**

Vamos ver o que isso significa em três cenários.

**Caso 1: Respostas curtas e factuais.** Um catálogo de produtos, uma página de FAQ ou uma lista de definições. Cada resposta tem uma ou duas linhas. Aqui, chunks pequenos de cerca de 200 a 300 tokens funcionam melhor, porque cada chunk guarda exatamente um fato e nada além disso.

**Caso 2: Explicações e procedimentos.** Um documento técnico, um manual de políticas ou um tutorial. Cada resposta ocupa um ou dois parágrafos. Aqui, chunks médios de cerca de 500 a 800 tokens funcionam melhor. Esse é o padrão seguro para a maioria dos projetos.

**Caso 3: Raciocínios longos e narrativas.** Artigos científicos, contratos jurídicos ou transcrições de reuniões. A resposta precisa de bastante argumentação ao redor para fazer sentido. Aqui, chunks maiores de cerca de 1000 a 1500 tokens funcionam melhor, e o small-to-big chunking ajuda ainda mais.

Veja a forma prática de encontrar o nosso próprio número. Pegamos cerca de 20 perguntas reais que nossos usuários realmente fariam. Montamos o sistema com um tamanho de chunk de 500 e uma sobreposição de 50, e verificamos, para cada pergunta, se o chunk correto retornou nos primeiros resultados. Depois testamos 300 e 1000 e comparamos as mesmas 20 perguntas. O número que vencer é o nosso número.

> Meça com perguntas reais, não com palpites.

**Muito importante:** O [modelo de embedding](/blog/modelo-de-embedding-como-funciona) também tem um limite de quanto texto consegue ler. Se o nosso chunk for maior do que esse limite, o texto excedente é descartado silenciosamente e nunca entra no endereço de significado. Portanto, devemos sempre manter o tamanho do chunk dentro do limite do modelo de embedding que estamos usando.

## Comparação de todas as estratégias

Vamos reunir em uma tabela as diferenças entre todas as estratégias de chunking para facilitar o entendimento e ajudar você a decidir qual usar de acordo com o seu caso de uso.

| Estratégia | Como corta | Custo | Qualidade | Melhor para |
| --- | --- | --- | --- | --- |
| Tamanho fixo (Fixed-size) | A cada N caracteres | Muito baixo | Baixa | Protótipos rápidos, textos desestruturados |
| Por frase (Sentence) | Nos pontos finais | Muito baixo | Baixa a média | Textos curtos e limpos |
| Recursivo (Recursive) | Nos parágrafos, depois limites menores | Baixo | Boa | Padrão para a maioria dos projetos |
| Estrutura do documento | Nos cabeçalhos e seções | Baixo | Muito boa | Markdown, HTML e PDFs com cabeçalhos |
| Semântico (Semantic) | Onde o tópico muda | Alto | Muito boa | Transcrições e textos sem cabeçalhos |
| Contextual (Contextual) | Adiciona contexto a qualquer chunk | Médio a alto | Muito boa | Qualquer documento com pronomes e referências |
| Small-to-big | Busca pequeno, envia grande | Médio | Muito boa | Documentos longos que exigem contexto completo |
| Agêntico (Agentic) | O modelo decide | Muito alto | Excelente | Pequenos conjuntos de documentos críticos e complexos |

Aqui podemos ver que nem todas essas estratégias competem entre si. O chunking contextual e o small-to-big chunking operam por cima das outras, em vez de substituí-las.

Assim, uma configuração muito forte e prática funciona da seguinte maneira:

Primeiro, limpamos o documento e o dividimos pelos cabeçalhos. Depois, dividimos recursivamente as seções grandes demais com uma pequena sobreposição. Em seguida, adicionamos uma linha curta de contexto a cada chunk. Por fim, para as seções longas, fazemos a busca com os filhos pequenos e enviamos o pai para o modelo.

Essa combinação é simples de construir, barata de executar e cobre quase todos os casos reais. Sempre podemos adicionar chunking semântico ou chunking agêntico mais tarde para os poucos documentos que precisarem disso, dependendo do caso de uso.

No [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School, há uma formação completa sobre RAG e Bancos de Dados Vetoriais, incluindo a construção de um AI Tutor do zero.

## Erros comuns

Na maioria das vezes, cometemos alguns erros ao fazer chunking. Vamos ver os mais comuns para que possamos evitá-los.

**Erro 1: Fazer chunking diretamente no arquivo bruto.** Um PDF convertido sem cuidado traz números de página, cabeçalhos e rodapés repetidos em todas as páginas. Isso se mistura aos nossos chunks e polui o significado. Precisamos limpar o texto antes do chunking.

**Erro 2: Quebrar tabelas e blocos de código.** Metade de uma tabela é pior do que tabela nenhuma. Devemos manter tabelas, blocos de código e listas inteiros como uma única unidade, mesmo quando ultrapassam o limite de tamanho.

**Erro 3: Não armazenar metadados.** Devemos armazenar o arquivo de origem, a seção, o número da página e a data junto com cada chunk. Isso permite filtrar a busca e mostrar ao usuário exatamente de onde veio a resposta.

**Erro 4: Usar o mesmo tamanho de chunk para todo tipo de documento.** Uma página de FAQ e um contrato jurídico exigem tamanhos muito diferentes. Precisamos fazer o chunking de cada tipo de documento com as configurações adequadas a ele.

**Erro 5: Nunca medir.** Muitas equipes escolhem um tamanho de chunk uma vez e nunca mais conferem. Precisamos montar um pequeno conjunto de perguntas de teste e medir, porque essa é a única maneira honesta de saber se o nosso chunking está funcionando.

**Erro 6: Esquecer de reindexar após uma mudança.** No instante em que alteramos o tamanho do chunk, a sobreposição ou o modelo de embedding, todos os embeddings armazenados ficam desatualizados. Precisamos reconstruir o índice inteiro.

## Conclusão

O chunking parece apenas uma pequena etapa no meio de um pipeline de RAG, mas ele decide tudo o que vem depois. Se o trecho certo de texto nunca for recuperado, nenhum prompt engenhoso nem nenhum modelo maior conseguirá salvar a resposta.

A regra para guardar é simples: **um chunk precisa conter uma ideia completa e precisa fazer sentido quando lido totalmente sozinho.** Cada estratégia que aprendemos é apenas um caminho diferente para alcançar esse mesmo objetivo.

Portanto, devemos começar com chunking recursivo, respeitar os cabeçalhos do documento, adicionar uma linha de contexto a cada chunk, manter uma pequena sobreposição e medir com perguntas reais. Dessa forma, conseguimos resolver o problema de recuperação com chunking de um jeito muito simples.

Também existe uma linha de abordagem em que pulamos o corte por completo e deixamos o modelo navegar pela estrutura do documento inteiro. Temos um artigo detalhado sobre [Vectorless RAG](/blog/vectorless-rag-sem-banco-vetorial) que explica como a recuperação funciona sem chunks e sem um banco de dados vetorial.

Agora já temos uma compreensão clara das estratégias de chunking para RAG.

## Perguntas Frequentes

### Qual estratégia de chunking devemos usar por padrão em RAG?

O chunking recursivo é a escolha padrão para a maioria dos sistemas de RAG. Uma configuração prática e robusta divide o documento pelos cabeçalhos, divide recursivamente as seções grandes demais com uma pequena sobreposição, adiciona uma linha curta de contexto a cada chunk e usa small-to-big chunking para seções longas. O chunking semântico ou agêntico pode ser adicionado depois para os poucos documentos que precisarem.

### Ainda precisamos de chunking se o documento inteiro couber na janela de contexto?

Sim. Enviar um documento enorme todas as vezes é lento e caro, pois pagamos por cada token enviado. A precisão também cai, já que a linha útil fica enterrada e o modelo começa a misturar fatos. Três chunks curtos e relevantes entregam uma resposta mais limpa.

### Um chunk pode ser maior do que o limite do modelo de embedding?

Não deve ser. Se um chunk for maior do que o limite do modelo de embedding, o texto excedente é descartado silenciosamente e nunca entra no endereço de significado do chunk. Por isso, devemos sempre manter o tamanho do chunk dentro do limite do modelo de embedding utilizado.

### Precisamos reindexar depois de mudar o tamanho do chunk?

Sim. No momento em que alteramos o tamanho do chunk, a sobreposição ou o modelo de embedding, todos os embeddings armazenados ficam desatualizados. É necessário reconstruir o índice inteiro.

### Devemos dividir tabelas e blocos de código entre vários chunks?

Não. Metade de uma tabela é pior do que tabela nenhuma. Devemos manter tabelas, blocos de código e listas juntos como uma única unidade, mesmo quando ultrapassarem o limite de tamanho.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/chunking-strategies-for-rag).
