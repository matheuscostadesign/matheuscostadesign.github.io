---
title: "Embeddings: o que são representações vetoriais e como funcionam"
description: "Um embedding é uma lista de números que representa o significado de algo, aproximando itens semelhantes. É a base da busca semântica e de sistemas de IA."
slug: o-que-sao-embeddings
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/what-are-embeddings.webp
imageCaption: "Diagrama conceitual mostrando como embeddings transformam textos e significados em vetores numéricos em um espaço vetorial."
comments: true
---

Um embedding é uma lista de números que representa o significado de algo, organizada de forma que coisas com significados parecidos recebam números parecidos. Em palavras simples, um embedding é significado traduzido em números.

Neste artigo, vamos aprender sobre Embeddings, uma das ideias mais importantes por trás da IA moderna, como mecanismos de busca, [sistemas de recomendação](https://outcomeschool.com/blog/recommendation-system) e chatbots. Também vamos ver por que um computador não consegue comparar significados por conta própria, como um embedding transforma significado em números para que coisas semelhantes fiquem próximas, como medimos essa proximidade e onde usamos embeddings no mundo real.

Vamos cobrir os seguintes tópicos:

- O problema: computadores não conseguem comparar significados
- O que são Embeddings?
- Um exemplo simples com dois números
- Por que precisamos de muito mais do que dois números
- Como medimos a proximidade?
- De onde vêm os embeddings?
- O famoso exemplo da matemática de palavras
- Embeddings não servem apenas para palavras
- Para que usamos embeddings
- Cuidados que precisamos ter
- Resumo

## O problema: computadores não conseguem comparar significados

Antes de mergulhar em embeddings, precisamos entender o problema que eles resolvem.

Um computador é brilhante em comparar números. Pergunte a ele se 5 é maior que 3 e ele responde instantaneamente. Mas um computador não faz ideia do que as palavras significam. Para um computador, uma palavra é apenas um conjunto de letras.

Vamos ver por que isso se torna um problema real.

Considere estas duas frases:

```text
   Frase A:  "Como eu redefino minha senha?"
   Frase B:  "Esqueci meus dados de login."
```

Nós as lemos e percebemos imediatamente que elas tratam da mesma coisa. Agora vamos olhá-las do jeito que um computador comum faz. Ele compara as letras. Nenhuma palavra importante é compartilhada. Nem "redefino", nem "senha", nem "esqueci", nem "login" aparecem nas duas. Assim, o computador conclui que elas não têm nada em comum.

Agora considere outro par:

```text
   Frase C:  "A margem do banco de areia estava cheia de lama."
   Frase D:  "Preciso ir ao banco hoje."
```

Aqui, ambas as frases compartilham a palavra "banco". Então o computador comum decide que as duas estão relacionadas. Mas nós sabemos que elas falam de coisas completamente diferentes — uma sobre a beira de um rio ou praia, e outra sobre dinheiro.

Aqui, conseguimos enxergar o problema com clareza. Comparar letras não é o mesmo que entender significado. O computador errou os dois casos ao contrário.

Portanto, precisamos de alguma forma de entregar significado ao computador em um formato no qual ele seja realmente bom — ou seja, números.

Precisávamos de uma solução para isso. Então, os embeddings chegam ao resgate.

## O que são Embeddings?

**Um embedding é uma lista de números que representa o significado de algo, organizada de forma que coisas com significados parecidos recebam números parecidos.**

Em palavras simples, um embedding é significado traduzido em números.

Essa é toda a ideia central, e todo o restante deste artigo são apenas detalhes construídos em cima dela.

A própria palavra nos diz o que está acontecendo. **Embed** (embutir/incorporar) significa colocar algo dentro de outra coisa. Estamos pegando uma palavra, uma frase ou uma imagem e colocando-a dentro de um espaço feito de números. Uma vez dentro desse espaço, ela passa a ter uma posição. E, quando as coisas têm posições, podemos perguntar quais estão perto umas das outras.

Essa lista de números tem um nome. Uma lista de números é chamada de **vetor** (vector). Portanto, quando alguém diz "o vetor desta frase", está dizendo exatamente a mesma coisa que "o embedding desta frase".

Vamos ver como isso realmente se parece:

```text
   "Como eu redefino minha senha?"   ->   [0.21, -0.48, 0.83, 0.02, ... ]
   "Esqueci meus dados de login."    ->   [0.19, -0.44, 0.79, 0.05, ... ]
   "A margem do rio estava lama."    ->   [-0.71, 0.33, -0.12, 0.66, ... ]
```

Aqui, podemos notar a parte mais importante. As duas primeiras listas guardam números muito próximos entre si, porque as duas frases significam quase a mesma coisa. A terceira lista parece completamente diferente, porque significa outra coisa. O computador nunca precisou entender português ou inglês. Ele só precisa perceber que duas listas de números são parecidas — e isso um computador faz com perfeição.

## Um exemplo simples com dois números

A melhor maneira de aprender isso é usando um exemplo. Embeddings reais usam centenas de números, o que não conseguimos visualizar, então vamos começar com apenas dois.

Suponha que queremos posicionar algumas frutas em um espaço. Escolhemos duas qualidades e damos uma nota de 0 a 10 para cada fruta:

- O primeiro número representa o quão doce ela é.
- O segundo número representa o quão grande ela é.

Vamos preencher as notas:

```text
   Fruta         Doçura      Tamanho     Embedding
   -----         ------      -------     ---------
   Maçã             7           5        [7, 5]
   Banana           8           5        [8, 5]
   Limão            1           3        [1, 3]
   Melancia         6          10        [6, 10]
```

Agora, cada fruta tem um embedding, que é simplesmente suas duas notas escritas em forma de lista. E, como há apenas dois números, podemos desenhá-los em uma folha de papel.

```text
   Tamanho
    10 |                 M
       |
     8 |
       |
     5 |                    A  B
       |
     3 |  L
       |
     0 +--------------------------------- Doçura
       0     2     4     6     8     10

   A = Maçã [7, 5]         B = Banana [8, 5]
   L = Limão [1, 3]        M = Melancia [6, 10]
```

Aqui, podemos ver algo maravilhoso acontecer. Nunca dissemos ao computador que maçãs e bananas são frutas parecidas. Apenas entregamos quatro pares de números. Ainda assim, Maçã e Banana ficaram bem ao lado uma da outra, enquanto Limão ficou bem longe, no seu próprio canto.

Então agora o computador consegue responder a uma pergunta real: "Qual fruta é mais parecida com uma maçã?" Ele não precisa saber nada sobre frutas. Ele apenas mede qual ponto está mais próximo de `[7, 5]`, encontra Banana em `[8, 5]` e dá a resposta correta.

É exatamente assim que os embeddings funcionam. O significado se tornou posição, e a posição pode ser medida.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço, você pode migrar para essas funções:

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Por que precisamos de muito mais do que dois números

Dois números foram suficientes para frutas. Mas vamos ver onde dois números deixam de funcionar.

Com apenas doçura e tamanho, um limão-siciliano e um limão-taiti receberiam notas quase idênticas. Eles ficariam exatamente um em cima do outro, e nosso computador diria que são a mesma coisa. Não teríamos como separá-los, porque nunca demos um número para a cor.

A linguagem é muito mais rica do que frutas. Uma palavra carrega uma quantidade enorme de nuances ao mesmo tempo. É uma coisa ou uma ação? É formal ou informal? É positiva ou negativa? Fala sobre pessoas, dinheiro, natureza ou tempo? Dois números não conseguem comportar tudo isso.

Por isso, embeddings reais usam muito mais números. Um embedding típico de frase hoje tem entre 384 e 3072 números. Cada um desses números é chamado de **dimensão**.

```text
   2 dimensões       ->  uma folha de papel plana
   3 dimensões       ->  uma sala
   768 dimensões     ->  não conseguimos imaginar, e tudo bem
```

**Nota:** Não devemos tentar imaginar 768 dimensões. Ninguém consegue. A parte reconfortante é que não precisamos disso. Tudo o que entendemos no desenho das frutas continua valendo. Coisas semelhantes ficam perto, coisas diferentes ficam longe. A matemática para medir distância funciona exatamente da mesma maneira, não importa quantos números existam.

Agora, mais um ponto honesto. No nosso exemplo das frutas, nós mesmos escolhemos o significado de cada número: doçura e tamanho. Em um embedding real, ninguém escolhe isso.

Os números saem de um **modelo** treinado, que é um programa de computador que aprendeu padrões estudando uma quantidade gigantesca de exemplos. E aqui está a parte surpreendente: nenhum desses números isolados representa algo a que possamos dar um nome. A dimensão 42 não significa "formalidade". O significado está espalhado por todas as dimensões juntas, e não conseguimos apontar para uma única delas e dizer o que ela guarda.

## Como medimos a proximidade?

Continuamos dizendo que dois embeddings estão "próximos". Vamos ver como realmente medimos isso.

A maneira mais direta é medir a distância comum entre dois pontos, exatamente como faríamos com uma régua no nosso desenho das frutas. Maçã está em `[7, 5]` e Banana está em `[8, 5]`, então elas estão a 1 unidade de distância. Maçã e Limão estão muito mais distantes.

Mas, na prática, o método mais comum chama-se **[similaridade de cosseno](/blog/similaridade-de-cosseno-embeddings)** (cosine similarity).

Vamos entendê-lo de forma simples. Em vez de pensar em cada embedding como um ponto, pensamos nele como uma seta apontando para fora a partir do centro. A similaridade de cosseno ignora o comprimento das setas e mede apenas o ângulo entre elas.

```text
   Ângulo pequeno entre as setas   ->  significado muito semelhante
   Ângulo reto entre as setas      ->  sem relação
   Direções opostas                ->  significado oposto
```

O resultado é um único número entre -1 e 1:

- Uma pontuação próxima de **1** significa que as duas coisas querem dizer quase a mesma coisa.
- Uma pontuação próxima de **0** significa que elas não têm relação.
- Uma pontuação próxima de **-1** significa que apontam em direções opostas.

Agora, por que preferimos o ângulo em vez da distância comum? Porque o comprimento da seta muitas vezes reflete algo com o qual não nos importamos, como o tamanho do texto. Uma resposta de duas linhas e uma resposta de duas páginas sobre o mesmo assunto devem contar como semelhantes. Ignorar o comprimento e manter apenas a direção nos dá exatamente isso.

**Nota:** No uso real, raramente veremos pontuações próximas de -1. Na maioria dos modelos de texto modernos, frases sem relação ainda pontuam por volta de 0,1 a 0,3, enquanto frases relacionadas pontuam por volta de 0,7 a 0,9. Portanto, não devemos esperar que 0 signifique "sem relação" na prática. O que importa é como as pontuações se comparam entre si, e não o número bruto isolado.

Assim, quando um sistema de busca encontra a melhor correspondência para a nossa pergunta, é só isso que ele está fazendo: transforma nossa pergunta em um embedding e encontra o embedding armazenado com a maior similaridade de cosseno.

Para aprender Embeddings e Bancos de Dados Vetoriais em profundidade, cobrimos ambos no nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## De onde vêm os embeddings?

Agora, a próxima grande pergunta é: quem decide esses números?

Nós não os escrevemos à mão. Eles são produzidos por um modelo treinado, chamado de **[modelo de embedding](/blog/modelo-de-embedding-como-funciona)** (embedding model). Entregamos a ele um trecho de texto, e ele devolve a lista de números. Existem muitos desses modelos disponíveis hoje, e simplesmente escolhemos um e o utilizamos.

Mas como esse modelo aprendeu a gerar bons números? A ideia por trás disso é maravilhosamente simples.

O modelo lê uma quantidade gigantesca de textos e aprende a partir de um único padrão: **palavras que aparecem em situações semelhantes tendem a ter significados semelhantes.**

Essa ideia é antiga e foi sintetizada perfeitamente muito antes de qualquer um desses modelos existir:

> Conhecerás uma palavra pela companhia que ela mantém.
>
> John Rupert Firth, linguista, 1957

Vamos ver isso com um exemplo:

```text
   "Eu tomei uma xícara de chá de manhã."
   "Eu tomei uma xícara de café de manhã."
   "Ela serviu o chá na xícara."
   "Ela serviu o café na xícara."
```

Aqui, podemos notar que "chá" e "café" aparecem repetidamente nos mesmos tipos de frases, cercados pelos mesmos tipos de palavras. Eles são tomados, são servidos, vêm em xícaras e aparecem pela manhã.

O modelo vê isso acontecer milhões de vezes em milhões de frases. Por isso, ele posiciona "chá" e "café" bem perto um do outro no espaço numérico. Ninguém nunca disse a ele que ambos são bebidas quentes. Ele descobriu isso puramente pela companhia que essas palavras mantêm.

E ele faz o oposto também. A palavra "bicicleta" quase nunca aparece nesse mesmo contexto, então acaba posicionada bem longe.

É assim que uma máquina constrói algo que se comporta como uma compreensão de significado, sem que ninguém precise explicar uma única palavra para ela.

Temos um artigo detalhado sobre [Contrastive Learning](https://outcomeschool.com/blog/contrastive-learning) que explica como um modelo é treinado para aproximar coisas semelhantes e afastar coisas diferentes.

## O famoso exemplo da matemática de palavras

Agora, vamos observar a demonstração mais famosa de embeddings, porque ela mostra quanta estrutura existe escondida dentro desses números.

Uma vez que palavras são posições em um espaço, podemos fazer operações aritméticas com elas. E algo extraordinário acontece:

```text
   rei  -  homem  +  mulher   ->  cai muito perto de  rainha
```

Vamos entender o que aconteceu. Pegue a posição de "rei". Subtraia a posição de "homem", o que remove a parte masculina do significado. Some a posição de "mulher", o que adiciona a parte feminina. O ponto onde aterrissamos é o mais próximo de "rainha".

Padrões parecidos aparecem por toda parte:

```text
   Paris  -  França  +  Itália   ->  cai perto de  Roma
```

Aqui, subtrair França remove o país, deixando algo como "a capital de". Somar Itália aplica essa relação à Itália, e aterrissamos perto de Roma.

Aqui, vemos por que isso é tão impressionante. Ninguém programou o conceito de gênero dentro do modelo. Ninguém programou o conceito de capital. Essas relações surgiram sozinhas, simplesmente porque existem na forma como as pessoas escrevem.

Temos um artigo detalhado sobre [como o Word2Vec funciona](https://outcomeschool.com/blog/word2vec) que cobre essa matemática de palavras de ponta a ponta.

## Embeddings não servem apenas para palavras

Até agora, falamos sobre texto o tempo todo. Mas nada nessa ideia é exclusivo de palavras.

A ideia é geral. Se conseguimos treinar um modelo para transformar algo em números de forma que itens semelhantes fiquem próximos, então esse algo pode virar um embedding:

- **Palavras e frases.** O caso que estamos discutindo.
- **Documentos inteiros.** Uma página inteira vira uma lista de números, permitindo encontrar páginas semelhantes.
- **[Imagens](/blog/image-embeddings-como-funcionam).** Uma foto se torna uma lista de números. Duas fotos de cachorros ficam próximas uma da outra, enquanto a foto de um carro fica bem distante.
- **Áudio.** Duas gravações da mesma música, ou duas vozes com o mesmo sotaque, ficam próximas uma da outra.
- **Produtos e usuários.** Uma loja pode gerar embeddings de seus produtos e de seus compradores, e então recomendar os produtos que estão mais próximos de cada comprador.

Há ainda mais uma coisa aqui que é genuinamente brilhante. Alguns modelos colocam tipos diferentes de dados no **mesmo** espaço. Assim, uma foto de um gato e as palavras "um gato sentado em uma cadeira" podem cair na mesma vizinhança, mesmo que um seja imagem e o outro seja texto.

Aqui, podemos ver o que isso nos proporciona. Podemos pesquisar em uma coleção de fotos digitando uma frase, sem que nenhuma foto precise de rótulos ou tags. Nós simplesmente geramos o embedding da nossa frase e encontramos as fotos cujos embeddings estão mais próximos dela.

Temos um artigo detalhado sobre [IA Multimodal](/blog/ia-multimodal-como-funciona) que explica como um único modelo trabalha com texto, imagens e áudio juntos.

**Mantenha-se atualizado:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes de IA e Machine Learning diretamente na sua caixa de entrada.

## Para que usamos embeddings

Agora entendemos o que são embeddings. Vamos ver onde eles realmente mostram seu valor.

**[Busca semântica](/blog/busca-semantica-como-funciona).** Esse é o maior caso de uso. Em vez de combinar palavras, combinamos significado. É isso que resolve o primeiro problema deste artigo, em que "redefinir minha senha" e "esqueci meus dados de login" precisavam ser reconhecidos como a mesma solicitação.

**RAG.** A sigla vem de [Retrieval-Augmented Generation](/blog/como-funciona-rag-retrieval-augmented-generation), e significa permitir que uma IA responda usando nossos próprios documentos. Geramos embeddings de todos os nossos documentos, geramos o embedding da pergunta do usuário, buscamos os trechos mais próximos e os entregamos à IA junto com a pergunta. Todo o sistema se apoia em embeddings.

**Recomendações.** O famoso "quem gostou disso também gostou de..." muitas vezes é apenas encontrar os [vizinhos mais próximos](/blog/busca-ann-approximate-nearest-neighbor) no espaço de embeddings.

**Agrupamento (Clustering).** Entregue a uma empresa dez mil feedbacks de clientes, gere o embedding de todos eles, e as reclamações naturalmente formam grupos. Ninguém precisa lê-los antes para inventar categorias.

**Detecção de duplicatas.** Dois chamados de suporte escritos de formas totalmente diferentes, mas relatando o mesmo bug, ficarão próximos entre si, permitindo identificá-los.

**Classificação.** Para organizar mensagens em categorias, podemos gerar seus embeddings e verificar de quais exemplos de categoria elas ficam mais próximas.

Agora surge uma pergunta natural: se temos milhões de embeddings, como encontramos os mais próximos rapidamente? Verificar um por um seria lento demais. É exatamente para isso que existe um **[banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database)** (vector database). Ele armazena embeddings e encontra os mais próximos com rapidez.

Se quisermos nos aprofundar em Embeddings, Vector Databases e RAG — e até construir um Tutor de IA do zero —, cobrimos tudo isso no nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Cuidados que precisamos ter

Embeddings são extremamente úteis, mas existem armadilhas. Vamos passar pelas mais importantes.

**Embeddings de dois modelos diferentes não podem ser comparados.** Esse é o erro que mais pega as pessoas de surpresa. Cada modelo constrói seu próprio espaço privado com sua própria organização. Um vetor do modelo A e um vetor do modelo B são dois idiomas diferentes. Compará-los produz números que parecem válidos, mas não significam nada. **Muito importante:** se trocarmos nosso modelo de embedding, precisamos regerar todos os embeddings armazenados.

**Semelhante não é o mesmo que correto.** Duas frases podem ficar muito próximas e ainda assim não responderem uma à outra. Embeddings capturam que as coisas tratam do mesmo assunto. Eles não verificam fatos e não captam negações. "O remédio é seguro" e "O remédio não é seguro" tratam exatamente do mesmo tópico e podem cair desconfortavelmente próximos.

**Eles carregam os vieses do texto de treinamento.** O modelo aprendeu a partir da escrita humana; portanto, quaisquer associações injustas presentes nesses textos ficam embutidas nas posições. Isso importa muito quando embeddings são usados em processos seletivos ou análise de crédito.

**Eles ficam congelados no tempo.** Um modelo de embedding conhece apenas a linguagem com a qual foi treinado. Uma palavra recém-criada, ou o jargão interno da nossa empresa, não terá uma boa posição no seu espaço.

**Textos longos perdem detalhes.** Espremer um documento de vinte páginas em uma única lista de números faz uma média de tudo e transforma o resultado em um borrão. É por isso que normalmente [cortamos documentos longos em pedaços menores](/blog/estrategias-de-chunking-para-rag) (chunking) e geramos o embedding de cada pedaço separadamente. Temos um artigo detalhado sobre [como funciona um Reranker](/blog/reranker-em-rag-como-funciona) que explica como os sistemas recuperam a precisão perdida nessa compressão.

Aqui vemos a regra simples: um único modelo para tudo, regere tudo quando trocá-lo e nunca presuma que estar próximo significa estar correto.

Quando essas armadilhas pesam demais, também podemos pesquisar nossos documentos sem usar embeddings. Temos um artigo detalhado sobre [Vectorless RAG](/blog/vectorless-rag-sem-banco-vetorial) que explica como um modelo escolhe a seção certa lendo a estrutura do documento.

## Resumo

Vamos recapitular rapidamente o que aprendemos:

- Um computador não consegue comparar significados, mas é excelente em comparar números.
- Um embedding é uma lista de números que representa significado, organizada de modo que coisas semelhantes recebam números semelhantes.
- Uma lista de números é chamada de vetor; portanto, embedding e vetor significam a mesma coisa neste contexto.
- Com dois números conseguimos desenhar em um papel, e itens semelhantes ficam visivelmente próximos uns dos outros.
- Embeddings reais usam centenas ou milhares de números, chamados dimensões, e nenhuma dimensão isolada tem um nome que possamos atribuir.
- Medimos a proximidade com a similaridade de cosseno, que compara o ângulo entre duas setas e retorna uma pontuação entre -1 e 1. Na prática, as pontuações ficam em uma faixa estreita, então devemos compará-las entre si em vez de interpretar um número isolado.
- Um modelo de embedding os produz, tendo aprendido que palavras que aparecem em situações semelhantes tendem a ter significados semelhantes.
- A aritmética de palavras, como `rei - homem + mulher` caindo perto de `rainha`, mostra a estrutura oculta dentro desses números.
- Qualquer coisa pode virar um embedding, incluindo imagens, áudio e produtos, e alguns modelos colocam imagens e texto em um único espaço compartilhado.
- Eles impulsionam busca semântica, RAG, recomendações, agrupamento, detecção de duplicatas e classificação, e um banco de dados vetorial é o que os pesquisa rapidamente.
- Nunca devemos misturar embeddings de dois modelos diferentes, e devemos lembrar sempre que estar próximo em significado não é o mesmo que estar correto.

Isso é o que são embeddings: significado transformado em números, para que uma máquina que só entende aritmética ainda consiga trabalhar com o que as coisas realmente significam.

## Perguntas Frequentes

### Um embedding é a mesma coisa que um vetor?

Sim. Uma lista de números é chamada de vetor, e um embedding é uma lista de números que representa significado. Portanto, quando alguém diz "o vetor desta frase", está dizendo exatamente a mesma coisa que "o embedding desta frase". A única particularidade é que significados semelhantes recebem números semelhantes.

### O que uma única dimensão de um embedding representa?

Nenhuma dimensão isolada representa algo a que possamos dar um nome. Os números vêm de um modelo treinado, e ninguém escolhe o que cada um significa. Por exemplo, a dimensão 42 não é "formalidade". O significado está distribuído por todas as dimensões em conjunto, então não conseguimos apontar para um único número e dizer o que ele guarda.

### Uma similaridade de cosseno de 0,3 significa que duas frases estão relacionadas?

Normalmente não. Na maioria dos modelos de texto modernos, frases sem relação ainda pontuam entre 0,1 e 0,3, enquanto frases relacionadas pontuam entre 0,7 e 0,9. Portanto, não devemos esperar que 0 signifique "sem relação" na prática. O que importa é como as pontuações se comparam entre si, e não o número bruto isolado.

### Precisamos regerar os embeddings dos nossos dados se trocarmos o modelo de embedding?

Sim. Cada modelo constrói seu próprio espaço privado com sua própria organização, portanto vetores de dois modelos diferentes não podem ser comparados. Compará-los produz números que parecem normais, mas não significam nada. Se trocarmos nosso modelo de embedding, precisamos reconstruir todos os embeddings armazenados.

### Embeddings entendem negação?

Não. Embeddings capturam que duas coisas tratam do mesmo assunto, mas não verificam fatos nem captam negações. Por exemplo, "O remédio é seguro" e "O remédio não é seguro" falam sobre o mesmo tópico e podem ficar desconfortavelmente próximos. Estar próximo em significado não é o mesmo que estar correto.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/what-are-embeddings).
