---
title: "Vectorless RAG: como fazer RAG sem embeddings ou banco de dados vetorial"
description: "Vectorless RAG responde perguntas sobre seus documentos sem embeddings ou banco vetorial: o LLM lê a estrutura do texto e decide qual seção abrir."
slug: vectorless-rag-sem-banco-vetorial
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/vectorless-rag.webp
imageCaption: "Diagrama de Vectorless RAG demonstrando a navegação em árvore orientada por raciocínio do LLM sem uso de vetores"
comments: true
---

Vectorless RAG é uma maneira de responder perguntas a partir dos nossos próprios documentos sem convertê-los em vetores e sem nenhum banco de dados vetorial. Em vez disso, o LLM observa a estrutura do documento, como um ser humano lendo um livro, e decide qual parte abrir.

Neste artigo, vamos aprender sobre Vectorless RAG, uma forma de responder perguntas a partir dos nossos próprios documentos sem transformar esses documentos em números e sem usar nenhum banco de dados vetorial. Também vamos ver como o RAG normal funciona, por que a parte vetorial cria problemas, como um sistema de Vectorless RAG lê um documento do mesmo jeito que uma pessoa lê um livro, como a estrutura em árvore e a busca acontecem passo a passo, quais são as vantagens e desvantagens e quando usar cada abordagem.

Vamos cobrir os seguintes tópicos:

- O que é um LLM?
- O que é RAG?
- Como funciona o Vector RAG normal
- Problemas do Vector RAG
- O que é Vectorless RAG?
- Como o Vectorless RAG funciona
- Um exemplo de Vectorless RAG
- Outras abordagens Vectorless
- Vantagens do Vectorless RAG
- Desvantagens do Vectorless RAG
- Vector RAG vs Vectorless RAG
- Quando usar cada abordagem

## O que é um LLM?

Antes de pular direto para o Vectorless RAG, precisamos saber o que é um LLM.

**LLM = Large Language Model (Grande Modelo de Linguagem).**

Em palavras simples, um LLM é um modelo de IA que leu uma quantidade gigantesca de texto e aprendeu como a linguagem funciona. Quando perguntamos algo a ele, ele escreve uma resposta uma palavra de cada vez.

ChatGPT, Claude e Gemini são todos baseados em LLMs.

Mas existe um porém. Um LLM só sabe aquilo que leu durante seu treinamento. Ele nunca viu os documentos do nosso escritório, nossa apólice de seguro, o manual da nossa empresa ou o relatório que escrevemos na semana passada.

Portanto, se fizermos uma pergunta a um LLM sobre um documento nosso, ele não conseguirá responder. Ele nunca foi treinado com aquilo.

Precisávamos de uma solução para isso, e o RAG foi introduzido para resolver esse problema.

## O que é RAG?

**RAG = Retrieval + Augmented + Generation (Recuperação + Aumento + Geração).**

Vamos quebrar isso em palavras simples:

- **Retrieval (Recuperação):** encontrar a parte útil do nosso documento.
- **Augmented (Aumento):** adicionar essa parte à pergunta.
- **Generation (Geração):** deixar o LLM escrever a resposta usando esse conteúdo.

Assim, [RAG](/blog/como-funciona-rag-retrieval-augmented-generation) é uma ideia muito simples. Nós não ensinamos nada novo ao modelo. Apenas entregamos a página certa na hora certa.

Vamos pegar um exemplo.

Suponha que temos uma apólice de seguro de 300 páginas. Perguntamos: "O tratamento odontológico está coberto?"

Em vez de enviar todas as 300 páginas para o LLM, encontramos as duas páginas que falam sobre tratamento odontológico e enviamos apenas essas duas páginas junto com a nossa pergunta.

O LLM lê essas duas páginas e responde.

Pense nisso como uma prova com consulta. O LLM é o estudante. Nosso documento é o livro. A recuperação é o ato de encontrar a página correta.

Agora surge a seguinte pergunta: por que não simplesmente entregar todas as 300 páginas todas as vezes?

Existem três motivos. Primeiro, um LLM consegue ler apenas uma quantidade limitada de texto por vez, e uma pilha grande de documentos nunca vai caber. Segundo, pagamos por cada palavra enviada, então mandar o livro inteiro para cada pergunta pequena se torna muito caro. Terceiro, e mais importante, quando enterramos as duas páginas úteis dentro de 300 páginas, o modelo se distrai e a resposta piora.

Temos um artigo detalhado sobre [O Problema Lost in the Middle em LLMs](/blog/lost-in-the-middle-em-llms) que explica esse terceiro motivo em profundidade.

Portanto, precisamos enviar menos texto, e esse texto menor precisa ser o texto correto.

Agora a questão é: como encontramos a página correta? É exatamente aqui que as duas abordagens se diferenciam.

## Como funciona o Vector RAG normal

A maioria dos sistemas RAG hoje utiliza vetores. Vamos entender isso primeiro, porque o Vectorless RAG só faz sentido depois que sabemos o que ele está substituindo.

Antes disso, precisamos saber o que é um vetor.

Um **vetor** é apenas uma longa lista de números, algo como `[0.12, -0.88, 0.45, ...]`. Pode haver centenas ou milhares de números nessa lista.

Existe um modelo especial chamado **[modelo de embedding](/blog/o-que-sao-embeddings)**. Entregamos a ele um trecho de texto, e ele devolve um vetor. A parte importante é esta: textos com significado semelhante recebem listas de números semelhantes.

Assim, a frase "Eu amo cachorros" e a frase "Eu gosto de filhotes" receberão duas listas de números muito próximas uma da outra. Já a frase "A bolsa de valores despencou" receberá uma lista de números bem distante de ambas.

Isso significa que o significado de uma frase foi transformado em uma posição. Números próximos significam significados próximos.

Essa forma de buscar por significado em vez de palavras exatas é chamada de busca semântica. Temos um artigo detalhado sobre [Como funciona a Busca Semântica](/blog/busca-semantica-como-funciona) que cobre esse tema de ponta a ponta.

Agora vamos ver como um sistema de Vector RAG é construído. Ele acontece em duas fases. Não se preocupe, vamos aprender cada uma em detalhes.

**Fase 1: Preparando o documento.**

Primeiro, pegamos nosso documento de 300 páginas e o cortamos em pequenos pedaços. Cada pedaço normalmente tem algumas centenas de palavras. Esses pedaços são chamados de **[chunks](/blog/estrategias-de-chunking-para-rag)**.

Depois, passamos cada chunk pelo modelo de embedding e obtemos um vetor para cada chunk.

Em seguida, armazenamos todos esses vetores em um **[banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database)**. Um banco de dados vetorial é um armazenamento especial muito rápido em uma única tarefa: encontrar os vetores mais próximos de um vetor fornecido.

Agora nosso documento está pronto para buscas.

**Fase 2: Respondendo à pergunta.**

Primeiro, o usuário faz uma pergunta.

Depois, passamos a pergunta pelo mesmo modelo de embedding e obtemos um vetor para a pergunta.

Em seguida, pedimos ao banco de dados vetorial que encontre os chunks cujos vetores estão [mais próximos do vetor da pergunta](/blog/busca-ann-approximate-nearest-neighbor). Normalmente pedimos os 5 ou 10 chunks mais próximos. Esse número é chamado de **top-k**.

Por fim, juntamos esses chunks e a pergunta, enviamos tudo ao LLM e o LLM escreve a resposta.

É assim que o Vector RAG funciona. É uma boa abordagem e alimenta uma enorme quantidade de produtos hoje em dia.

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

Porém, surgem os problemas a seguir.

## Problemas do Vector RAG

**Problema 1: O chunking quebra o significado.**

Cortamos o documento em pedaços usando um tamanho fixo. O documento não se importa com o nosso tamanho fixo. Uma frase pode ser cortada ao meio. Uma tabela pode ser separada do seu título. Uma regra pode ser separada da sua exceção.

Digamos que a apólice diga em uma página: "O tratamento odontológico está coberto." E duas páginas depois diga: "Todos os tratamentos mencionados no Capítulo 3 se aplicam somente após um período de carência de um ano."

Essas duas linhas vivem em dois chunks diferentes. O sistema pode escolher o primeiro chunk e deixar o segundo de fora. A resposta ficará errada com total confiança.

**Problema 2: Semelhante não é o mesmo que correto.**

O banco de dados vetorial encontra textos que soam parecidos com a pergunta. Soar parecido não é a mesma coisa que ser a resposta certa.

Se perguntarmos "Qual apólice não cobre tratamento odontológico?", a palavra "não" é uma palavra minúscula. Ela mal altera os números do vetor. Então o sistema retorna tranquilamente os chunks sobre apólices que cobrem tratamento odontológico.

**Problema 3: Não há raciocínio durante a busca.**

A busca é matemática pura. Ela mede distância. Ela não raciocina. Ela não consegue dizer: "Esta pergunta é sobre uma regra e sua exceção, então preciso olhar em dois capítulos diferentes."

**Problema 4: Não conseguimos explicar o resultado.**

Quando um chunk errado é escolhido, não podemos perguntar ao banco de dados vetorial o porquê. Ele retorna números. A depuração fica muito difícil.

**Problema 5: Existe um sistema inteiro para manter.**

Precisamos de um modelo de embedding, um banco de dados vetorial, uma estratégia de chunking e um job de re-embedding que roda sempre que um documento muda. Se um dia quisermos trocar para um modelo de embedding melhor, precisamos reconstruir tudo do zero.

**Problema 6: Palavras especiais e números sofrem.**

Códigos de produto, números de fatura, termos médicos, números de cláusulas jurídicas e tabelas não carregam muito significado para um modelo de embedding. `Cláusula 14.2.b` e `Cláusula 14.3.b` parecem quase idênticas para ele.

**Problema 7: O número de chunks é fixo.**

Definimos o valor de top-k uma vez, e ele permanece igual para todas as perguntas. Mas uma pergunta pode precisar de uma única linha, enquanto outra pode precisar de seis seções completas. Um número fixo traz informação de menos ou ruído demais.

É aqui que o Vectorless RAG entra ao resgate.

## O que é Vectorless RAG?

**Vectorless RAG = RAG sem vetores.**

**Vectorless RAG é uma forma de realizar recuperação sem converter nossos documentos em vetores e sem usar nenhum banco de dados vetorial. Em vez de buscar por similaridade numérica, deixamos o próprio LLM observar a estrutura do documento e decidir qual parte abrir, exatamente da maneira como um ser humano encontra uma resposta em um livro.**

Em palavras simples, substituímos matemática por leitura, e ainda por cima sem cortar nosso documento em pedaços.

Vamos entender isso com algo que todos nós já fizemos em algum momento.

Suponha que compramos uma máquina de lavar e queremos saber sobre a garantia. Recebemos um manual de 200 páginas.

O que fazemos? Não medimos a similaridade de nada. Abrimos o sumário na frente do manual. Passamos os olhos pelos nomes dos capítulos. Vemos "Capítulo 9: Garantia e Assistência Técnica". Pulamos para a página 154. Lemos. Respondemos.

É só isso. Essa é toda a ideia por trás do Vectorless RAG.

Entregamos o sumário ao LLM e deixamos que ele escolha a página.

**Nota:** A palavra "Vectorless" significa apenas que não estamos usando vetores de embedding para a busca. Continuamos usando um LLM para ler e escrever a resposta final.

Para aprender RAG, Bancos de Dados Vetoriais e Embeddings, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School, onde também construímos um Tutor de IA do zero.

## Como o Vectorless RAG funciona

Vamos ver como isso acontece passo a passo. Essa abordagem também possui duas fases.

**Fase 1: Preparando o documento.**

É aqui que entra a **árvore** (tree) em cena. Em vez de cortar o documento em pedaços iguais, construímos uma árvore a partir dele.

Uma árvore aqui significa a mesma coisa que um sumário. O livro está no topo. Os capítulos ficam abaixo do livro. As seções ficam abaixo dos capítulos. As subseções ficam abaixo das seções.

Para cada nó dessa árvore, armazenamos três informações:

- O título daquela seção, por exemplo, "3.4 Tratamento Odontológico".
- Um breve resumo do que aquela seção diz, escrito em uma ou duas linhas.
- A localização do texto real, por exemplo, páginas 41 a 43.

Não armazenamos nenhum número vetorial. Não cortamos nada. O documento original permanece intacto e inteiro.

Construir essa árvore é um trabalho feito uma única vez. Se o documento já tiver um sumário, podemos usá-lo diretamente. Se não tiver, deixamos o LLM ler seção por seção e escrever os títulos e resumos para nós.

**Fase 2: Respondendo à pergunta.**

**Passo 1:** O usuário faz uma pergunta.

**Passo 2:** Mostramos ao LLM apenas o nível superior da árvore, que contém apenas os nomes dos capítulos e seus resumos de uma linha. Isso é bem pequeno, talvez uma página de texto, mesmo para um documento de 300 páginas. Assim, essa etapa continua barata e rápida.

**Passo 3:** Fazemos uma pergunta simples ao LLM: "Com base nesses nomes de capítulos e resumos, quais capítulos podem conter a resposta?" O LLM escolhe um ou mais capítulos e também explica por que os escolheu.

**Passo 4:** Abrimos apenas os capítulos escolhidos e mostramos ao LLM as seções dentro deles. O LLM escolhe novamente.

**Passo 5:** Continuamos descendo, nível por nível, até chegarmos às seções reais. Essa descida pela árvore é chamada de **busca em árvore** (tree search).

**Passo 6:** Agora puxamos o texto real e completo dessas seções escolhidas. Nada é cortado ao meio, porque estamos pegando seções inteiras.

**Passo 7:** Enviamos a pergunta e esse texto completo ao LLM, e ele escreve a resposta final junto com o número da seção utilizada.

Aqui podemos notar uma coisa fantástica. Em cada etapa, um modelo capaz de raciocinar tomou a decisão e, em cada etapa, nos contou o motivo. Assim, se a resposta estiver errada, podemos abrir o rastro e ver exatamente onde ele pegou o caminho errado.

**Nota:** Isso também é chamado de recuperação baseada em raciocínio (reasoning-based retrieval), porque o sistema raciocina até chegar à resposta em vez de medir a distância entre números.

## Um exemplo de Vectorless RAG

A melhor maneira de aprender isso é usando um exemplo.

Vamos voltar à nossa apólice de seguro de 300 páginas. Nossa pergunta é: "O tratamento odontológico está coberto no primeiro ano?"

Suponha que já construímos a árvore dessa apólice, mantida curta aqui apenas para facilitar o entendimento, como abaixo:

```text
Apólice de Seguro
|
|-- Capítulo 1: Definições
|-- Capítulo 2: Como Contratar a Apólice
|-- Capítulo 3: O que Está Coberto
|     |-- 3.1 Internação Hospitalar
|     |-- 3.2 Cirurgia
|     |-- 3.3 Cuidados Oftalmológicos
|     |-- 3.4 Tratamento Odontológico
|-- Capítulo 4: O que Não Está Coberto
|-- Capítulo 5: Períodos de Carência
|-- Capítulo 6: Como Acionar o Seguro
```

Vamos ver primeiro o que um sistema de Vector RAG faz.

Ele procura por chunks que soem parecidos com "tratamento odontológico coberto primeiro ano". A palavra "odontológico" aparece várias vezes no Capítulo 3, então ele retorna cinco chunks de `3.4 Tratamento Odontológico`. Todos os cinco chunks falam que o tratamento odontológico é coberto.

O Capítulo 5 diz: "O tratamento odontológico possui período de carência de 12 meses." Mas essa única linha estava dentro de um chunk longo sobre vários períodos de carência diferentes, e não soou próxima o suficiente da nossa pergunta.

Assim, o LLM vê apenas os chunks que dizem sim e responde: "Sim, o tratamento odontológico está coberto."

A resposta está errada.

Agora vamos ver o que um sistema de Vectorless RAG faz.

O LLM vê os nomes dos seis capítulos. Ele raciocina assim: "O usuário está perguntando duas coisas. Primeiro, se o tratamento odontológico está coberto. Segundo, se está coberto no primeiro ano. A primeira parte está no Capítulo 3. A segunda parte trata de prazo, portanto está no Capítulo 5."

Ele escolhe o Capítulo 3 e o Capítulo 5.

Em seguida, ele desce um nível dentro do Capítulo 3 e escolhe `3.4 Tratamento Odontológico`.

Depois puxamos o texto completo de `3.4` e o texto completo do Capítulo 5, enviando ambos para o LLM.

Agora o LLM tem as duas metades da verdade diante de si e responde: "O tratamento odontológico está coberto, mas não no primeiro ano. Existe um período de carência de 12 meses, conforme o Capítulo 5."

A resposta está correta. Problema resolvido!

Aqui podemos ver a diferença real. O sistema vetorial buscou palavras que soam parecidas. O sistema vectorless entendeu a pergunta e foi procurar a regra e sua exceção, exatamente como faria um ser humano cuidadoso.

> No Vector RAG, buscamos com matemática. No Vectorless RAG, buscamos com leitura.

Dessa forma, podemos usar o Vectorless RAG para resolver o problema interessante de encontrar uma resposta que está escondida em dois lugares diferentes ao mesmo tempo.

Se você quiser se aprofundar em como projetar um sistema RAG (Chat com Seus Documentos), junto com Agentes de IA e IA Agêntica, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Outras abordagens Vectorless

A busca em árvore é a maneira mais popular, mas não é a única abordagem sem vetores. Vamos conhecer mais algumas.

**Busca por palavras-chave (Keyword search).** Essa é a forma clássica e confiável de combinar as palavras exatas, do mesmo jeito que pesquisamos dentro de um arquivo. Se o usuário perguntar pela `Fatura INV-2024-8891`, a busca por palavras-chave encontrará essa string exata todas as vezes, enquanto um modelo de embedding pode trazer de volta cem números de fatura parecidos.

**Filtragem em dados estruturados.** Se nossos dados vivem em um banco de dados normal com colunas como data, cidade e valor, não precisamos de busca vetorial alguma. Deixamos o LLM escrever uma consulta, executamos essa consulta e devolvemos as linhas ao LLM. Números e datas são tratados perfeitamente dessa forma.

**Entregar o documento completo.** LLMs modernos conseguem ler uma quantidade muito grande de texto de uma só vez. Se o nosso documento for pequeno o suficiente para caber, podemos simplesmente fornecer o documento inteiro junto com a pergunta. Não há etapa de recuperação nenhuma. É a abordagem mais simples e, para um único contrato ou relatório, funciona perfeitamente.

**Deixar o modelo navegar pelos arquivos.** Também podemos dar ao LLM um conjunto de ferramentas, como listar pastas, abrir um arquivo e pesquisar dentro de um arquivo. Então o LLM explora nossos arquivos por conta própria, um passo de cada vez, da mesma maneira que um desenvolvedor explora uma nova base de código. Isso costuma ser chamado de [busca agêntica](/blog/agentic-rag-como-funciona).

Todas essas abordagens são vectorless. Nenhum único vetor é criado em nenhuma delas.

Um agente de programação funciona exatamente assim dentro da nossa base de código. Temos um artigo detalhado sobre [como funciona o Claude Code](/blog/como-funciona-claude-code) que explica como ele encontra o arquivo certo sem criar um único embedding.

Isso cobriu as diferentes abordagens vectorless. Agora vamos discutir as vantagens e desvantagens do Vectorless RAG.

## Vantagens do Vectorless RAG

- **Sem chunking.** Sempre lemos seções completas, de modo que uma regra nunca é separada da sua exceção.
- **Sem banco de dados vetorial e sem modelo de embedding.** É um sistema inteiro a menos para construir, pagar e manter.
- **Atualizações fáceis.** Quando um documento muda, atualizamos o resumo daquela seção específica. Não há re-embedding de nada.
- **Podemos ver o raciocínio.** Em cada etapa, o LLM nos diz por que abriu determinado capítulo. Depurar fica simples.
- **Palavras especiais funcionam bem.** Números de cláusulas, códigos de produto e termos médicos são lidos como palavras reais, e não transformados em um borrão de números.
- **Respostas melhores em documentos longos e estruturados.** Relatórios, apólices, manuais e documentos jurídicos já possuem uma estrutura limpa, e essa abordagem aproveita essa estrutura em vez de jogá-la fora.
- **Raciocínio real durante a busca.** O sistema consegue decidir procurar em dois capítulos distantes porque a pergunta precisa de ambos.

Em resumo, ele facilita muito a nossa vida quando os documentos são longos e as respostas precisam ser precisas.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Desvantagens do Vectorless RAG

- **É mais lento.** Percorrer a árvore exige algumas chamadas de LLM, uma para cada nível. Uma busca vetorial termina em milissegundos.
- **Custa mais por pergunta.** Cada chamada de LLM custa dinheiro. Uma busca vetorial é praticamente gratuita depois que os vetores estão armazenados.
- **Precisa de estrutura.** Se nossos dados forem dez milhões de mensagens aleatórias de chat de suporte, sem títulos nem seções, não há uma árvore significativa para construir.
- **A qualidade depende dos resumos.** Se o resumo de uma seção for mal escrito, o LLM pode pular essa seção. O resumo está fazendo o papel que o vetor costumava fazer.
- **Não escala sozinho para milhões de documentos.** Pesquisar dentro de um documento longo é fácil. Escolher entre cinco milhões de documentos exige algum filtro inicial barato antes que a busca em árvore possa começar.

## Vector RAG vs Vectorless RAG

Agora que aprendemos sobre ambos, é hora de colocá-los lado a lado.

Vamos colocar em tabela as diferenças entre Vector RAG e Vectorless RAG para facilitar o entendimento e ajudar você a decidir qual usar no seu caso de uso.

| Vector RAG | Vectorless RAG |
| --- | --- |
| Documentos são convertidos em vetores. | Documentos são mantidos como estão. |
| Precisa de um modelo de embedding. | Não precisa de modelo de embedding. |
| Precisa de um banco de dados vetorial. | Não precisa de banco de dados vetorial. |
| Documentos são cortados em chunks de tamanho fixo. | Documentos são mantidos inteiros e lidos seção por seção. |
| A busca acontece medindo distância entre números. | A busca acontece com o LLM lendo títulos e resumos e escolhendo. |
| Não há raciocínio durante a busca. | Há raciocínio em cada etapa da busca. |
| Muito rápido, em milissegundos. | Mais lento, pois exige algumas chamadas de LLM. |
| Muito barato por pergunta. | Mais caro por pergunta. |
| Difícil explicar por que um chunk foi escolhido. | Fácil de explicar, pois o LLM informa seu motivo. |
| Escala muito bem para milhões de documentos. | Funciona melhor em documentos longos e bem estruturados. |
| Atualizar um documento exige re-embedding. | Atualizar um documento exige apenas atualizar o resumo. |
| Tem dificuldade com códigos exatos, números e negações. | Lida bem com códigos exatos, números e negações. |

## Quando usar cada abordagem

Devemos usar **Vector RAG** quando temos um número muito grande de documentos, quando as perguntas são consultas simples, quando velocidade importa muito e quando o custo de cada pergunta precisa permanecer muito baixo. Uma central de ajuda com um milhão de artigos curtos é um bom exemplo.

Devemos usar **Vectorless RAG** quando temos documentos longos que já possuem uma estrutura limpa, quando uma resposta errada custa caro e quando as perguntas exigem raciocínio entre diferentes partes do mesmo documento. Apólices de seguro, contratos jurídicos, relatórios anuais, diretrizes médicas e manuais técnicos são bons exemplos.

Agora já sabemos exatamente onde aplicar o Vectorless RAG.

Muitos sistemas robustos usam ambos. Eles usam uma busca vetorial barata ou uma busca por palavras-chave para reduzir cinco milhões de documentos para vinte e, em seguida, usam a busca em árvore dentro desses vinte documentos para encontrar a seção exata. Isso é chamado de [abordagem híbrida](/blog/busca-hibrida-hybrid-search-rag), e assim obtemos a velocidade de um com a precisão do outro.

Agora temos uma compreensão clara do que é Vectorless RAG, por que ele existe, como funciona e onde se encaixa.

## Perguntas Frequentes

### O Vectorless RAG ainda usa um LLM?

Sim. A palavra "Vectorless" significa apenas que não usamos vetores de embedding para a busca. Continuamos usando um LLM para ler o sumário, escolher os capítulos e seções corretos e escrever a resposta final. Na verdade, é o próprio LLM que realiza o trabalho de encontrar a parte certa do documento.

### Podemos usar Vectorless RAG se nosso documento não tiver sumário?

Sim. Se o documento já tiver um sumário, podemos usá-lo diretamente para construir a árvore. Se não tiver, deixamos o LLM ler o documento seção por seção e escrever os títulos e resumos curtos para nós. Construir essa árvore é um trabalho feito uma única vez.

### Vectorless RAG é a mesma coisa que busca por palavras-chave?

Não. A busca por palavras-chave é apenas uma das abordagens vectorless. A abordagem vectorless mais popular é a busca em árvore, em que o LLM percorre o sumário nível por nível. Já a busca por palavras-chave faz correspondência direta das palavras exatas, o que a torna excelente para encontrar strings específicas como números de fatura.

### Sempre precisamos de uma etapa de recuperação no RAG?

Não. Se o nosso documento for pequeno o suficiente para caber no que o LLM consegue ler de uma só vez, podemos simplesmente entregar o documento inteiro junto com a pergunta. Não existe etapa de recuperação nenhuma. É a abordagem mais simples e funciona perfeitamente para um único contrato ou relatório.

### Por que o Vectorless RAG é chamado de recuperação baseada em raciocínio?

Ele é chamado de recuperação baseada em raciocínio (reasoning-based retrieval) porque o sistema raciocina até chegar à resposta em vez de medir a distância entre números. Em cada etapa, o LLM decide qual parte abrir e explica o porquê. Assim, se a resposta estiver errada, podemos inspecionar o rastro e ver exatamente onde ele tomou a decisão equivocada.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/vectorless-rag).
