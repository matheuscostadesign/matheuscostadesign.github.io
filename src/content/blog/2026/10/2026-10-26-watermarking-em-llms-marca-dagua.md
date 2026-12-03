---
title: "Watermarking em LLMs: como funciona a marca d'água estatística em textos gerados"
description: "O watermarking em LLMs oculta um sinal no texto gerado pelo modelo. Uma chave secreta ajusta sutilmente a escolha de palavras e um detector identifica o padrão."
slug: watermarking-em-llms-marca-dagua
author: Matheus Costa
categories: "Segurança em IA"
image: /assets/images/posts/2026/12/fde/how-does-llm-watermarking-work.webp
imageCaption: "Fluxo de watermarking estatístico em LLMs usando chave secreta para ajustar probabilidades de tokens e detectar textos gerados por IA"
comments: true
---

O watermarking em LLMs é um sinal oculto que um modelo deixa discretamente dentro do texto que escreve. Uma chave secreta direciona levemente quais palavras o modelo escolhe, sem alterar o significado, e um detector com a mesma chave consegue encontrar esse padrão mais tarde.

Neste artigo, vamos aprender como funciona o watermarking em LLMs, o sinal oculto que um modelo deixa silenciosamente dentro do texto que gera. Também veremos por que precisamos dele, como um LLM escolhe um token por vez, como uma chave secreta altera discretamente essas escolhas sem afetar o sentido, como um detector encontra esse padrão oculto depois, por que a qualidade do texto não se perde, qual é a diferença entre isso e um detector de texto por IA, e onde essa técnica funciona bem e onde falha.

Vamos abordar os seguintes tópicos:

- O que é uma marca d'água (watermark)?
- Por que precisamos de uma marca d'água em textos gerados por LLMs?
- Como um LLM escreve texto?
- Como um LLM escolhe a próxima palavra?
- A liberdade oculta que torna o watermarking possível
- É aqui que a chave secreta entra em cena
- Tokens preferidos e outros tokens
- Alterando levemente as probabilidades
- Por que o conjunto preferido muda o tempo todo
- Um token vs milhares de tokens
- Como funciona a detecção?
- Qual é a diferença em relação a um detector de texto por IA?
- Por que a qualidade do texto não se perde
- O que acontece quando alguém edita o texto?
- Onde o watermarking em LLMs é usado no mundo real?
- Vantagens e desvantagens do watermarking em LLMs

## O que é uma marca d'água (watermark)?

Vamos começar com algo que todos nós já vimos.

Pegue uma cédula de dinheiro na mão e coloque-a contra a luz. Veremos um desenho oculto dentro do papel. Esse desenho escondido é chamado de **marca d'água** (watermark).

Aqui, podemos notar duas coisas.

Primeiro, a marca d'água não é impressa por cima da cédula como tinta comum. Ela é criada dentro do próprio papel.

Segundo, não a vemos enquanto usamos a cédula no dia a dia. Ela só aparece quando colocamos a nota contra a luz e procuramos por ela.

Portanto, uma marca d'água é uma marca oculta que permanece silenciosa até que alguém a procure. Ela responde a uma pergunta simples: quem criou isto?

O watermarking em LLMs faz exatamente o mesmo trabalho para textos.

**LLM Watermarking = LLM + Watermarking**

Em palavras simples, significa inserir uma marca oculta dentro do texto que um LLM escreve.

Mas há um detalhe importante. O texto não tem papel nem luz. Não podemos esconder um desenho dentro de uma frase. Por isso, a marca d'água precisa ser escondida em outro lugar.

**No watermarking em LLMs, a marca é escondida dentro da escolha das palavras.**

Não se preocupe, vamos entender exatamente como isso acontece, passo a passo.

## Por que precisamos de uma marca d'água em textos gerados por LLMs?

Hoje, um LLM pode escrever uma redação, um e-mail, uma resposta, uma notícia ou uma avaliação de produto. E o texto se parece exatamente com a escrita humana.

Assim, surge a seguinte pergunta.

Se alguém nos mostrar um trecho de texto, como sabemos se foi um humano ou uma máquina que escreveu?

Vamos ver algumas situações reais.

Um estudante entrega uma tarefa de casa. O professor quer saber se foi o próprio aluno quem escreveu.

Um site recebe milhares de avaliações de produtos. A empresa quer saber se foram clientes reais que as escreveram.

Uma notícia se espalha nas redes sociais. As pessoas querem saber se um repórter humano a escreveu.

Em todos esses casos, precisamos de uma forma de verificar a origem do texto.

Não conseguimos resolver isso apenas lendo o texto, porque uma boa escrita de LLM parece completamente normal. Precisávamos de uma solução para isso, e é aí que o watermarking em LLMs entra em ação.

A ideia é simples. Enquanto o LLM escreve o texto, ele deixa discretamente um sinal oculto dentro dele. Depois, qualquer pessoa que possua a chave secreta pode verificar esse sinal.

Agora, para entender como esse sinal é ocultado, precisamos primeiro entender como um LLM escreve texto.

## Como um LLM escreve texto?

Antes de mergulhar no watermarking, precisamos saber de uma coisa muito importante.

**Um LLM gera um token por vez.**

Agora, a pergunta é: o que é um token?

Um token é um pequeno pedaço de texto. Na maioria das vezes, um token é uma palavra ou parte de uma palavra. Para facilitar o entendimento, podemos pensar em um token como uma palavra.

O LLM não escreve a resposta completa de uma só vez. Ele escreve um token, olha para tudo o que já escreveu até ali, escreve o próximo token e continua repetindo esse processo até a resposta ficar pronta.

Essa forma de escrever é chamada de geração autorregressiva. Temos um artigo detalhado sobre [Modelos Autorregressivos](/blog/modelos-autorregressivos-ia) que explica isso em profundidade.

Portanto, escrever um parágrafo de algumas centenas de palavras significa que o LLM tomou algumas centenas de decisões separadas.

Isso é muito importante para nós. Cada uma dessas decisões é uma oportunidade de esconder um sinal.

## Como um LLM escolhe a próxima palavra?

A melhor forma de aprender isso é usando um exemplo.

Suponha que o texto escrito até agora seja:

```text
Eu estou indo para o ___
```

Agora, o LLM precisa escolher o próximo token.

Aqui, precisamos entender que o LLM não nos entrega diretamente uma única palavra. Primeiro, o LLM atribui uma probabilidade a cada próximo token possível.

Para o nosso exemplo, isso pode ficar assim:

```text
escritório → 0.31
parque     → 0.29
mercado    → 0.22
clube      → 0.18
```

Aqui, podemos ver que o LLM está nos dizendo o quão provável é cada token.

O número `0.31` para `escritório` significa que o modelo acha que há 31% de chance de `escritório` ser o próximo token certo. O número `0.29` para `parque` significa 29% de chance, e assim por diante.

Depois disso, o modelo [escolhe um token desta lista](/blog/top-k-e-top-p-sampling-llms).

Sem nenhuma marca d'água, o modelo escolhe a opção mais forte aqui.

```text
Sem marca d'água → escritório
```

Assim, a frase se torna "Eu estou indo para o escritório".

**Nota:** O modelo nem sempre escolhe o token com o maior número. Às vezes, ele escolhe um número menor de propósito, para que a escrita não pareça repetitiva. Mas quanto maior o número, maior a chance de ser escolhido. Essa parte continua sempre verdadeira, e é a única parte de que precisamos para este artigo.

Para aprender Tokenization, internos de LLMs e arquitetura Transformer, além de construir um Large Language Model (LLM) do zero, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## A liberdade oculta que torna o watermarking possível

Agora, vamos olhar para aqueles números mais uma vez.

```text
escritório → 0.31
parque     → 0.29
mercado    → 0.22
clube      → 0.18
```

Aqui, podemos notar algo muito interessante.

A diferença entre `escritório` com `0.31` e `parque` com `0.29` é muito pequena.

E, mais importante ainda, todas as quatro frases estão perfeitamente corretas.

```text
Eu estou indo para o escritório
Eu estou indo para o parque
Eu estou indo para o mercado
Eu estou indo para o clube
```

Se lermos qualquer uma delas, nada parece errado. Nenhum erro gramatical. Nenhum sentido estranho. Ninguém notaria nada.

**Essa pequena liberdade é exatamente onde a marca d'água vive.**

Isso significa que, na maioria dos passos, o LLM tem várias boas opções e nenhuma única opção é a única correta. Assim, podemos empurrar suavemente o modelo na direção de algumas dessas boas opções sem prejudicar o texto.

Agora, a próxima grande pergunta é: quais opções devemos favorecer?

Se sempre favorecermos as mesmas palavras, as pessoas notarão um estilo estranho e repetitivo. Portanto, a escolha precisa parecer aleatória. Mas, ao mesmo tempo, precisamos ser capazes de reproduzir exatamente a mesma escolha depois, durante a verificação — caso contrário, nunca conseguiríamos detectar a marca d'água.

Então, como conseguir algo que pareça aleatório, mas possa ser reproduzido? A resposta é a chave secreta.

## É aqui que a chave secreta entra em cena

**A chave secreta é usada como uma semente (seed) para criar uma seleção de tokens que parece aleatória, mas é reproduzível.**

Vamos entender a palavra **seed** com um exemplo simples.

Suponha que temos um baralho de cartas e uma máquina de embaralhar. Nós fornecemos um número à máquina, e ela embaralha o baralho com base nesse número.

Se dermos o número `7`, a máquina produz uma ordem específica de cartas. A ordem parece completamente embaralhada para nós.

Agora, se dermos o número `7` novamente a uma segunda máquina com um baralho novo, obteremos exatamente a mesma ordem mais uma vez.

Portanto, o número `7` é a seed. Aqui, conseguimos duas coisas ao mesmo tempo:

- O resultado parece aleatório para qualquer pessoa que não conheça a seed.
- O resultado pode ser reproduzido novamente por qualquer pessoa que conheça a seed.

É exatamente isso que a chave secreta faz no watermarking em LLMs. A empresa proprietária do modelo mantém essa chave privada.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para estes papéis:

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

## Tokens preferidos e outros tokens

Antes de entrar nesta parte, precisamos conhecer mais uma palavra: **vocabulário** (vocabulary).

O vocabulário é a lista completa de todos os tokens que o modelo tem permissão para escrever. Pense nele como o dicionário do modelo. Um modelo real possui entre cinquenta mil e algumas centenas de milhares de tokens em seu vocabulário.

Temos um artigo detalhado sobre [Byte Pair Encoding em LLMs](/blog/byte-pair-encoding-bpe-llms) que explica como esse vocabulário é construído desde o início.

Agora, voltemos ao nosso exemplo.

O modelo está prestes a escolher o próximo token após "Eu estou indo para o". Nesse passo exato, o algoritmo usa a chave secreta e divide todo o vocabulário em dois grupos.

Para esse passo específico, o algoritmo divide o vocabulário em dois grupos como abaixo:

```text
Tokens preferidos: parque, mercado, colégio...
Outros tokens:     escritório, clube, hospital...
```

**Nota:** Essa divisão não tem nada a ver com significado ou qualidade. Não é que `parque` seja uma palavra melhor do que `escritório`. É mais parecido com jogar uma moeda para cada palavra do vocabulário, e a chave secreta decide o resultado de cada lançamento. As palavras simplesmente caíram em lados diferentes.

Nos artigos científicos, esses dois grupos são chamados de lista verde (*green list*) e lista vermelha (*red list*). O nome não importa. A ideia é a mesma: um grupo recebe um pequeno impulso e o outro grupo não.

## Alterando levemente as probabilidades

Agora, temos as probabilidades originais do LLM e temos os dois grupos.

As probabilidades originais do LLM são então levemente modificadas. Os tokens preferidos recebem um pequeno aumento, e os outros tokens caem um pouco.

Por exemplo:

```text
escritório → 0.31 → 0.25
parque     → 0.29 → 0.36
mercado    → 0.22 → 0.25
clube      → 0.18 → 0.14
```

Aqui, podemos ver o que aconteceu.

`parque` e `mercado` são tokens preferidos, então seus números subiram.

`escritório` e `clube` são outros tokens, então seus números caíram.

E a ordem mudou. Antes, `escritório` estava no topo com `0.31`. Agora, `parque` está no topo com `0.36`.

Mais um detalhe a notar: em ambas as listas, os quatro números somam 1. O impulso não criou nada extra. Ele apenas transferiu um pouco de probabilidade dos outros tokens para os tokens preferidos.

Agora o modelo escolhe `parque`.

Assim, a frase se torna "Eu estou indo para o parque".

E essa frase é completamente normal. Um leitor não tem como perceber que algo especial aconteceu aqui. O texto soa exatamente como uma escrita comum.

Aqui, também precisamos saber que o tamanho desse impulso é uma configuração que podemos controlar.

Um impulso maior torna a marca d'água mais fácil de detectar, mas afasta o modelo de suas melhores palavras com mais frequência, fazendo a qualidade cair. Um impulso menor mantém a escrita melhor, mas exige um texto mais longo até que o padrão fique claro.

Portanto, existe um trade-off aqui, e escolhemos o valor com base no nosso caso de uso.

## Por que o conjunto preferido muda o tempo todo

A parte importante é:

**A chave secreta NÃO marca `parque` permanentemente como preferido.**

No próximo token, a chave combinada com o contexto atual pode produzir um conjunto preferido diferente. Nesse novo conjunto, `parque` pode facilmente cair no outro grupo e `escritório` pode cair no grupo preferido.

Portanto, o processo continua mudando a cada passo.

```text
Chave secreta + contexto → conjunto de tokens preferidos → pequeno impulso de probabilidade → próximo token
```

Vamos ler esse fluxo mais uma vez, porque ele é o coração do watermarking em LLMs.

**Chave secreta + contexto:** A cada passo, o algoritmo mistura a chave secreta com o texto escrito até aquele momento.

**Conjunto de tokens preferidos:** Essa mistura decide quais palavras são preferidas exatamente nesse passo.

**Pequeno impulso de probabilidade:** As palavras preferidas recebem um empurrão suave em sua probabilidade.

**Próximo token:** O modelo escolhe um token a partir dessas probabilidades modificadas, e esse novo token passa a fazer parte do contexto para o passo seguinte.

Em seguida, todo o ciclo roda novamente para o próximo token, com um novo conjunto preferido.

É por isso que o texto com marca d'água não desenvolve nenhum hábito visível. Não existe uma palavra fixa que fique se repetindo o tempo todo. O grupo preferido é diferente a cada passo, de modo que nada se repete de uma maneira que um leitor possa perceber.

E existe mais um motivo, que é muito importante.

Suponha que o grupo preferido fosse fixo para sempre. Então qualquer pessoa poderia gerar muito texto a partir do modelo, contar quais palavras aparecem com uma frequência um pouco alta demais e descobrir lentamente todo o grupo preferido. Depois disso, poderia remover a marca d'água ou, pior ainda, adicionar uma marca d'água falsa ao seu próprio texto e culpar o modelo por ele.

Como o grupo muda a cada passo, esse ataque não funciona. Sem a chave secreta, uma pessoa de fora vê apenas palavras comuns em uma ordem comum.

## Um token vs milhares de tokens

Agora, vamos fazer a pergunta mais natural.

Se a mudança em cada passo é tão pequena, como ela pode ser detectada?

A resposta está nos números.

Um token → mudança minúscula → parece completamente normal.

Mas ao longo de milhares de tokens, os tokens preferidos aparecem com mais frequência do que apareceriam por acaso.

Vamos entender isso com uma moeda.

Suponha que joguemos uma moeda honesta 10 vezes e tiremos 6 caras. Ninguém achará isso estranho. Isso acontece o tempo todo.

Agora, suponha que joguemos a mesma moeda 10.000 vezes e tiremos 8.000 caras. Agora sabemos que há algo acontecendo. Uma moeda honesta não pode se comportar assim. O número está longe demais do que a sorte consegue produzir.

A mesma coisa acontece em textos com marca d'água.

Para qualquer texto normal escrito por um humano ou por um modelo sem marca d'água, aproximadamente metade dos tokens cairá no grupo preferido e aproximadamente metade cairá no outro grupo. É isso que o puro acaso nos dá, porque a própria divisão funcionou como o lançamento de uma moeda.

Mas em textos com marca d'água, o grupo preferido recebe um pequeno impulso a cada passo. Por isso, muito mais do que a metade dos tokens acaba no grupo preferido.

Vamos colocar alguns números nisso. Suponha que temos um texto de 1.000 tokens.

Se o texto não tiver marca d'água, cerca de 500 tokens cairão no grupo preferido. Podem ser 480 ou 520, porque o acaso nunca é exato.

Se o texto tiver marca d'água, podemos ver algo como 750 tokens no grupo preferido.

Ora, 750 em 1.000 não é algo que a sorte possa produzir. Obter esse número por puro acaso é como jogar uma moeda honesta 1.000 vezes e tirar 750 caras. Isso simplesmente não acontece.

Para uma única frase, essa diferença não significa nada. Para um parágrafo longo, essa diferença se torna muito difícil de explicar pela sorte.

Isso cria um padrão estatístico.

Aqui, a palavra **estatístico** significa simplesmente um padrão que não pode ser visto em um único ponto. Só conseguimos encontrá-lo contando ao longo de uma grande quantidade de texto.

E esse padrão é a nossa marca d'água.

## Como funciona a detecção?

Agora que aprendemos como a marca d'água é adicionada, é hora de aprender como ela é detectada.

O fluxo é o seguinte:

```text
Texto gerado → detector de marca d'água → usa a chave secreta → verifica o padrão estatístico → Marca d'água detectada
```

Vamos percorrer isso passo a passo.

**Passo 1:** Entregamos o texto ao detector. O detector divide o texto em tokens, os mesmos pequenos pedaços com os quais o modelo trabalha.

**Passo 2:** O detector vai até o primeiro token e observa o contexto anterior a ele. Usando a chave secreta e esse contexto, o detector reconstrói exatamente o mesmo conjunto preferido que foi usado naquele passo. Isso é possível porque a chave secreta é uma seed, e a mesma seed com o mesmo contexto sempre produz o mesmo resultado.

**Passo 3:** O detector verifica se esse token pertence ao grupo preferido ou ao outro grupo e mantém uma contagem.

**Passo 4:** O detector avança para o próximo token, repete o mesmo procedimento e continua até o fim do texto.

**Passo 5:** Ao final, o detector compara a contagem com o que o puro acaso produziria. Se o número de tokens preferidos estiver próximo da metade, o texto não tem marca d'água. Se o número estiver muito acima da metade, a marca d'água está lá.

Agora entendemos a detecção.

Aqui, precisamos notar alguns pontos muito importantes:

- O detector não precisa do LLM. Ele precisa apenas do texto e da chave secreta.
- O detector não precisa do prompt original.
- O detector não precisa de uma cópia armazenada do texto gerado em lugar nenhum. Nada é salvo em banco de dados. A prova está dentro do próprio texto.
- O detector fornece um nível de confiança. Ele pode dizer o quão improvável é aquele padrão ocorrer por acaso, o que torna a resposta mensurável.

Mais um detalhe importante: o detector conta token por token, então ele também pode funcionar em apenas uma parte do texto. Suponha que um estudante escreveu metade de uma redação e o modelo escreveu a outra metade. O detector consegue mostrar que o padrão é forte em uma parte e ausente na outra.

Mas o detector precisa da chave secreta.

Essa é uma limitação muito importante. Não podemos verificar um trecho de texto por conta própria. Apenas a empresa proprietária do modelo, ou alguém em quem ela confie a chave, pode executar essa verificação. E no momento em que a chave vazar, qualquer pessoa poderá remover a marca d'água ou falsificá-la, então todo o sistema depende de manter essa chave segura.

É assim que um detector de marca d'água funciona.

## Qual é a diferença em relação a um detector de texto por IA?

Muitos de nós já devem ter usado uma ferramenta que afirma dizer se um texto foi escrito por IA. Vamos ver como isso difere do que aprendemos aqui.

Um detector de texto por IA apenas lê o texto final e tenta adivinhar. Ele analisa o estilo de escrita, o comprimento das frases, o quão previsíveis são as palavras e aspectos semelhantes. Ninguém forneceu a ele nenhum segredo. Ele está fazendo um palpite educado olhando de fora.

Um detector de marca d'água não adivinha. A marca foi inserida dentro do texto de propósito enquanto ele estava sendo escrito, e o detector a abre usando a chave secreta.

Vamos tabular as diferenças entre os dois para facilitar o entendimento.

| Detector de texto por IA | Detector de marca d'água |
| --- | --- |
| Lê o texto final e tenta adivinhar pelo estilo | Lê o sinal oculto que foi inserido de propósito |
| Não precisa de chave nem de ajuda do dono do modelo | Precisa da chave secreta do dono do modelo |
| Funciona em textos de qualquer modelo | Funciona apenas em textos de modelos que adicionaram a marca d'água |
| Frequentemente marca textos humanos como IA por engano | Fornece uma probabilidade mensurável de erro |

Portanto, ambos têm seu espaço. O detector de marca d'água é muito mais confiável, mas funciona apenas quando o dono do modelo já fez o trabalho de adicionar a marca d'água.

Se quiser se aprofundar em avaliação de LLMs e agentes, além de LLM as a Judge, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School, onde esses temas são abordados de ponta a ponta.

## Por que a qualidade do texto não se perde

Agora, uma dúvida deve estar surgindo na nossa mente.

Se estamos empurrando o modelo para longe de sua melhor resposta, não estamos piorando o texto?

Vamos entender isso com cuidado.

O empurrão é muito pequeno. Olhe novamente para o nosso exemplo: `escritório` foi de `0.31` para `0.25`, e `parque` foi de `0.29` para `0.36`. O modelo ainda escolheu uma palavra que já considerava uma boa opção. Ele apenas escolheu a segunda boa opção em vez da primeira.

E há mais uma coisa. Em muitos trechos, o modelo quase não tem liberdade alguma.

Por exemplo, considere o texto "A capital da França é ___". Aqui, o modelo atribui algo como:

```text
Paris → 0.99
Lyon  → 0.004
Nice  → 0.003
```

Aqui, `Paris` está em `0.99`. Um pequeno impulso em algum outro token não consegue superar `0.99`. Portanto, o modelo continua escrevendo `Paris`.

Isso é muito bom para nós. Onde a resposta precisa ser um fato, a marca d'água sai do caminho. Onde o modelo genuinamente tem várias opções igualmente boas, a marca d'água faz o seu trabalho.

**Portanto, a marca d'água ocupa espaço apenas na liberdade que o modelo já possuía.**

Isso também nos diz algo sobre textos curtos. Se o texto tiver apenas algumas palavras, houve pouquíssimas escolhas livres, então há muito pouco padrão para medir. Um detector de marca d'água precisa de tokens suficientes para ter confiança. Textos curtos são difíceis de verificar, e textos longos são fáceis de verificar.

**Fique atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## O que acontece quando alguém edita o texto?

Essa é uma pergunta muito prática. Vamos ver alguns casos.

**Caso 1: Alterar algumas palavras.** Suponha que alguém troque dez palavras em um artigo longo. As centenas de tokens restantes ainda carregam o padrão. O detector ainda encontrará a marca d'água, com uma confiança ligeiramente menor.

**Caso 2: Reescrever cada frase com palavras diferentes.** Agora, a maioria dos tokens consiste em novas escolhas feitas por um humano ou por outro modelo. Esses novos tokens não sabem nada sobre a nossa chave secreta, então caem no grupo preferido apenas por acaso. O padrão fica muito mais fraco, e o detector pode deixar de identificar a marca d'água.

**Caso 3: Traduzir o texto para outro idioma.** Praticamente todos os tokens mudam. A marca d'água desaparece quase por completo.

Portanto, o resumo honesto é:

- O watermarking em LLMs resiste bem a pequenas edições.
- O watermarking em LLMs é fraco contra reescritas pesadas e traduções.
- O watermarking em LLMs só funciona quando o proprietário do modelo o adiciona, então textos de modelos sem marca d'água nunca serão pegos dessa forma.

É por isso que devemos tratar o watermarking como um sinal útil, e não como uma prova definitiva.

## Onde o watermarking em LLMs é usado no mundo real?

Agora, vamos analisar um caso de uso real.

O Google DeepMind construiu um sistema chamado **SynthID**, e uma parte dele, o SynthID-Text, faz exatamente o que aprendemos neste artigo. Ele altera levemente a seleção de tokens enquanto o modelo escreve, e um detector com a chave consegue verificar o texto depois.

A mesma ideia também é usada além de texto. Em imagens, áudio e vídeo, um sinal oculto é inserido nos pixels ou no som de uma forma que nossos olhos e ouvidos não conseguem captar, mas um detector consegue. Temos um artigo detalhado sobre [IA Multimodal](/blog/ia-multimodal-como-funciona) que aborda como os modelos trabalham com todos esses formatos juntos.

Portanto, a ideia central permanece a mesma em todo lugar: esconder um sinal nas pequenas escolhas que ninguém percebe e lê-lo de volta depois usando a chave.

## Vantagens e desvantagens do watermarking em LLMs

Vamos ver as vantagens e desvantagens do watermarking em LLMs.

**Vantagens:**

- A qualidade do texto permanece praticamente a mesma.
- Nada precisa ser armazenado em banco de dados.
- A detecção fornece uma confiança mensurável, não um palpite.
- O leitor vê um texto completamente normal.

**Desvantagens:**

- Reescritas pesadas ou traduções removem o padrão.
- Textos curtos não podem ser verificados com confiança.
- A chave secreta precisa ser protegida, pois seu vazamento compromete tudo.
- Funciona apenas para modelos que optaram por adicionar uma marca d'água.

Assim, agora sabemos onde podemos usar o watermarking em LLMs e onde precisamos ter cautela.

## Resumo

Vamos recapitular tudo de forma breve.

Um LLM escreve um token por vez. A cada passo, ele atribui uma probabilidade a cada próximo token possível e então escolhe um deles.

Na maioria desses passos, vários tokens diferentes produziriam textos perfeitamente bons. Essa liberdade é onde a marca d'água vive.

A chave secreta atua como uma seed. A cada passo, a chave combinada com o contexto atual divide o vocabulário em tokens preferidos e outros tokens. Os tokens preferidos recebem um pequeno aumento em sua probabilidade.

O conjunto preferido não é fixo. Ele muda a cada único passo, de modo que o texto nunca desenvolve um hábito visível.

Um token sofre uma mudança minúscula, então nada parece incomum. Milhares de tokens juntos produzem muito mais tokens preferidos do que o acaso permite, e isso se torna um padrão estatístico.

O detector recebe o texto e a chave secreta, reconstrói o conjunto preferido a cada passo, conta os tokens preferidos e compara a contagem com o acaso.

Portanto, a marca d'água não é uma marca visível.

Ela é um padrão estatístico criado alterando levemente a probabilidade de quais tokens são selecionados.

Agora já entendemos como funciona o watermarking em LLMs.

## Perguntas Frequentes

### Qualquer pessoa pode verificar se um texto possui uma marca d'água de LLM?

Não. O detector precisa da chave secreta do proprietário do modelo. Apenas a empresa dona do modelo, ou alguém em quem ela confie a chave, pode executar essa verificação. Se a chave vazar, qualquer pessoa pode remover ou falsificar a marca d'água, então todo o sistema depende de manter essa chave segura.

### O detector de marca d'água precisa do prompt original ou de uma cópia salva do texto?

Não. O detector não precisa do LLM, do prompt original nem de nenhuma cópia armazenada do texto gerado. Ele precisa apenas do texto e da chave secreta. A prova está dentro do próprio texto, portanto nada precisa ser salvo em um banco de dados.

### O watermarking em LLMs consegue identificar textos de qualquer modelo de IA?

Não. O watermarking em LLMs funciona apenas quando o dono do modelo o adiciona enquanto o texto está sendo escrito. Textos gerados por modelos sem marca d'água nunca serão detectados dessa forma. Um detector de texto por IA funciona em textos de qualquer modelo, mas ele apenas tenta adivinhar com base no estilo de escrita.

### Um detector de marca d'água consegue encontrar trechos escritos por IA dentro de um texto misto?

Sim. O detector faz a contagem token por token, então também pode trabalhar em apenas uma parte do texto. Suponha que um estudante escreveu metade de uma redação e o modelo escreveu a outra metade. O detector consegue mostrar que o padrão é forte em uma parte e ausente na outra.

### Uma marca d'água de LLM é prova definitiva de que uma IA escreveu o texto?

Não. Devemos tratar o watermarking como um sinal útil, e não como uma prova definitiva. Ele resiste bem a pequenas edições, mas reescritas pesadas e traduções podem remover o padrão, e textos curtos não podem ser verificados com confiança. O detector entrega um nível de confiança mensurável, em vez de uma resposta absoluta.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-llm-watermarking-work).
