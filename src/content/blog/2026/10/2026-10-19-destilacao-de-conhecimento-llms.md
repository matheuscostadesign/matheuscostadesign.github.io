---
title: "Destilação de Conhecimento (Knowledge Distillation): transferindo inteligência para modelos menores"
description: "Knowledge Distillation é uma técnica em que treinamos um modelo pequeno para copiar o comportamento de um modelo grande e rodar IA poderosa com baixo custo."
slug: destilacao-de-conhecimento-llms
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/how-does-knowledge-distillation-work.webp
imageCaption: "Diagrama ilustrando a transferência de conhecimento de um modelo professor grande para um modelo aluno compacto por meio de Knowledge Distillation."
comments: true
---

Destilação de Conhecimento (Knowledge Distillation) é uma técnica em que treinamos um modelo pequeno para copiar o comportamento de um modelo grande. O modelo grande é o professor (*teacher*), e o modelo pequeno é o aluno (*student*).

Neste artigo, vamos aprender como funciona a Knowledge Distillation. Também veremos por que precisamos dela, como um modelo pequeno aprende com um modelo grande e como isso nos permite executar IA poderosa em um celular, em um dispositivo de borda (*edge device*) e com baixo custo.

Vamos abordar os seguintes tópicos:

- O que é Knowledge Distillation?
- Por que precisamos de Knowledge Distillation
- Hard labels vs soft labels
- Dark knowledge (conhecimento oculto)
- Temperatura na função softmax
- A perda de destilação (distillation loss)
- Passo a passo do treinamento
- Tipos de Knowledge Distillation
- Exemplos reais de Knowledge Distillation
- Resumo sobre Knowledge Distillation

## O que é Knowledge Distillation?

**Knowledge Distillation é uma técnica em que treinamos um modelo pequeno para copiar o comportamento de um modelo grande.**

Em palavras simples, pegamos um modelo grande e inteligente e ensinamos um modelo pequeno a pensar como ele.

O modelo grande é chamado de **professor** (*teacher*). O modelo pequeno é chamado de **aluno** (*student*). O professor já sabe muito. O aluno é novo e pequeno. Nosso objetivo é transferir o conhecimento do professor para o aluno.

Digamos que temos um professor sênior muito experiente em uma escola. Esse professor leu milhares de livros e tem anos de experiência. Porém, esse professor é caro, lento e existe apenas um dele. Agora, queremos várias cópias de um professor "bom o suficiente" que consiga trabalhar de forma rápida e barata. Então, o professor sênior treina um jovem aluno até que o aluno consiga responder quase tão bem quanto ele. O aluno não é tão profundo quanto o sênior, mas é rápido, barato e bom o suficiente para o trabalho diário.

É exatamente isso que a Knowledge Distillation faz, só que com modelos de IA.

Antes de nos aprofundarmos, vamos entender uma coisa básica. Um modelo de IA é, em sua essência, uma coleção gigantesca de números que foram ajustados durante o treinamento para que o modelo consiga fazer boas previsões. Um modelo grande tem muitos desses números, por isso é poderoso, mas pesado. Um modelo pequeno tem menos números, por isso é leve, mas, sozinho, menos inteligente.

A Knowledge Distillation é a ponte. Usamos o modelo pesado e inteligente para tornar o modelo leve mais inteligente do que ele conseguiria se tornar por conta própria.

Podemos visualizar isso da seguinte forma:

```text
        +----------------------------------+
        | PROFESSOR (grande, capaz, lento) |
        +----------------------------------+
                         |
                         |  transfere seu conhecimento
                         v
        +----------------------------------+
        | ALUNO (pequeno, rápido, barato)  |
        +----------------------------------+
```

Aqui, podemos ver que o modelo professor grande transfere seu conhecimento para o modelo aluno pequeno. O professor continua grande, inteligente e lento. O aluno termina pequeno, rápido e barato, mas aprendeu a se comportar quase como o professor.

Essa é a ideia básica. Agora, vamos entender por que sequer precisamos disso.

## Por que precisamos de Knowledge Distillation

Modelos grandes são muito precisos. Mas modelos grandes também são lentos e caros.

Um modelo grande precisa de muita memória. Ele exige [hardware](/blog/como-funciona-google-tpu) poderoso e custoso. Ele leva mais tempo para gerar uma resposta. Esse atraso entre fazer a pergunta e receber a resposta é chamado de **latência**. Alta latência significa que o usuário espera mais.

Agora, pense em onde queremos usar IA.

Queremos IA nos nossos celulares. Queremos IA em dispositivos pequenos como um smartwatch, uma câmera ou um carro. Esses dispositivos pequenos são chamados de **edge devices** (dispositivos de borda), porque ficam na "borda", perto do usuário, longe dos grandes data centers. Dispositivos de borda têm pouca memória e pouca bateria. Um modelo gigantesco simplesmente não cabe ali.

Também queremos que a IA responda instantaneamente. Uma resposta de chat que leva dez segundos parece quebrada. Queremos baixa latência.

Além disso, queremos que a IA seja barata de operar. Rodar um modelo gigante para milhões de usuários custa muito dinheiro.

**Portanto, o cenário é este:**

- O modelo grande é preciso, mas lento e caro.
- O modelo pequeno é rápido e barato, mas menos preciso por conta própria.

Queremos o melhor dos dois mundos. Queremos um modelo pequeno, rápido e barato que ainda mantenha a maior parte da precisão do modelo grande.

É aqui que a Knowledge Distillation entra em cena. Ela nos permite encolher o cérebro para um corpo menor, mantendo a maior parte da inteligência.

Para se aprofundar em Compressão de Modelos, Quantização e Otimizações, e Deploy na Nuvem vs On-device, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

Agora, para entender como o professor transmite seu conhecimento, precisamos primeiro compreender a diferença entre *hard labels* e *soft labels*.

## Hard labels vs soft labels

Vamos usar um exemplo simples. Suponha que estamos construindo um modelo que olha para uma foto e decide o que há nela. As respostas possíveis são `gato`, `cachorro`, `carro` e `cavalo`. Cada resposta possível é chamada de **classe**.

Agora, suponha que mostramos ao modelo a foto de um gato.

Um **hard label** (rótulo rígido) é a única resposta correta, e nada mais. Para essa foto, o hard label diz: isto é um `gato`. Podemos escrever assim:

```text
gato     = 1
cachorro = 0
carro    = 0
cavalo   = 0
```

Aqui, podemos ver que o hard label dá nota máxima para `gato` e zero para todo o resto. É apenas a verdade seca, sem nenhuma informação extra.

Agora, vamos observar o que o modelo professor realmente produz. Quando o professor vê a foto do gato, ele não retorna apenas uma palavra. Ele retorna uma **probabilidade** para cada classe. Uma probabilidade é um número entre 0 e 1 que nos diz o quão confiante o modelo está. Todas as probabilidades somam 1.

Esse conjunto completo de probabilidades é chamado de **soft label** (rótulo suave) ou distribuição de probabilidade. Ele pode ficar assim:

```text
gato     = 0.90
cachorro = 0.08
carro    = 0.01
cavalo   = 0.01
```

Aqui, podemos ver que o professor tem 90% de certeza de que é um `gato`. Mas ele também dá 8% para `cachorro`, e quase nada para `carro` e `cavalo`.

Portanto, a diferença é simples:

- Um **hard label** diz apenas "é um gato".
- Um **soft label** diz "é principalmente um gato, um pouco parecido com um cachorro, e nada parecido com um carro".

Essa pequena informação extra se mostra extremamente poderosa. Vamos entender o porquê.

## Dark knowledge (conhecimento oculto)

O soft label carrega informações ocultas que o hard label descarta. Essa informação oculta é chamada de **dark knowledge** (conhecimento oculto).

Em palavras simples, dark knowledge é o que o professor sabe sobre como as classes se relacionam entre si.

Vamos voltar à nossa foto do gato. O professor deu 8% de chance para `cachorro` e quase 0% para `carro`. Pense no que isso está nos dizendo. O professor está dizendo: um gato se parece um pouco com um cachorro, mas um gato não se parece em nada com um carro.

Isso é conhecimento real sobre o mundo. Gatos e cachorros são animais peludos de quatro patas, então podem ser confundidos. Um gato e um carro não têm nada em comum, então nunca são confundidos.

Um hard label nunca consegue ensinar isso. Um hard label apenas diz "gato" e trata "cachorro" e "carro" como igualmente errados. Mas eles não são igualmente errados. Parecer um pouco com um "cachorro" é um erro razoável. Parecer um "carro" é um erro absurdo.

Assim, quando o aluno aprende a partir dos soft labels, ele aprende essas relações. Ele aprende que gatos e cachorros são próximos. Ele aprende que gatos e carros são distantes. Isso é muito mais rico do que apenas decorar a única resposta certa.

**Esse é o coração da Knowledge Distillation. Os soft labels do professor ensinam muito mais ao aluno do que um simples hard label jamais conseguiria.**

Vamos tornar isso concreto com uma comparação:

```text
   HARD LABEL                   SOFT LABEL (do professor)
   -----------                  ----------------------------------
   gato     = 1                 gato     = 0.90   <- a resposta
   cachorro = 0                 cachorro = 0.08   <- "um pouco parecido com cachorro"
   carro    = 0                 carro    = 0.01   <- "nada parecido com carro"
   cavalo   = 0                 cavalo   = 0.01   <- "nada parecido com cavalo"

   Diz: apenas a resposta       Diz: a resposta + como as classes se relacionam
```

Aqui, podemos ver que o soft label à direita está fazendo um ensino extra que o hard label à esquerda simplesmente não consegue fazer.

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

Agora, existe mais um problema. Às vezes, o professor é confiante demais. Ele pode dizer `gato = 0.99` e dar quase zero para todas as outras classes. Quando isso acontece, o dark knowledge útil se torna minúsculo e difícil de enxergar. Precisamos de uma forma de destacar esses números pequenos. É aqui que entra a temperatura.

## Temperatura na função softmax

Antes de explicar a temperatura, precisamos entender um pequeno passo que acontece dentro do modelo.

Quando um modelo faz uma previsão, ele primeiro produz pontuações brutas para cada classe. Essas pontuações brutas e não processadas são chamadas de [**logits**](/blog/logits-em-machine-learning). Um logit pode ser qualquer número, como `8.2` ou `-1.4`. Essas pontuações brutas são difíceis de interpretar diretamente.

Para transformar essas pontuações brutas em probabilidades limpas que somam 1, o modelo usa uma função chamada [**softmax**](/blog/funcao-softmax-machine-learning). A função softmax pega os logits e os comprime em probabilidades organizadas entre 0 e 1.

Temos um artigo detalhado sobre [Cross-Entropy Loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss) que explica logits e softmax em profundidade.

Agora vem a parte inteligente. A função softmax tem um controle que podemos ajustar, chamado de **[temperatura](/blog/temperatura-em-llms-como-funciona)**, frequentemente representado por `T`.

Em palavras simples, a temperatura controla o quão suaves ou o quão concentradas as probabilidades saem.

- Uma **temperatura baixa** (como `T = 1`) gera probabilidades concentradas (rígidas). Uma classe recebe um valor muito alto, e o restante recebe valores minúsculos.
- Uma **temperatura alta** (como `T = 4`) gera probabilidades mais suaves e distribuídas. Os valores menores crescem e ficam mais fáceis de enxergar.

Vamos ver isso com o nosso exemplo do gato. Em uma temperatura normal, o professor está muito confiante:

```text
T = 1 (concentrada):  gato = 0.95  cachorro = 0.04  carro = 0.005  cavalo = 0.005
```

Agora, se aumentarmos a temperatura, a mesma previsão se espalha:

```text
T = 4 (suave):        gato = 0.70  cachorro = 0.22  carro = 0.05   cavalo = 0.03
```

Aqui, podemos ver que na temperatura mais alta, o valor de `cachorro` saltou de 0.04 para 0.22. O dark knowledge — ou seja, a relação entre gato e cachorro — agora está claro e evidente. O aluno consegue aprender com ele com muito mais facilidade.

Portanto, durante a destilação, aumentamos a temperatura para que os soft labels do professor revelem essas relações sutis. O aluno recebe uma lição mais clara e mais rica.

**Nota:** Usamos a temperatura mais alta apenas durante o treinamento. Quando o aluno finalizado é efetivamente usado no mundo real, voltamos para a temperatura normal.

Já temos soft labels, dark knowledge e temperatura. A próxima pergunta é: como exatamente treinamos o aluno usando tudo isso? A resposta está na perda de destilação (*distillation loss*).

## A perda de destilação (distillation loss)

Para treinar qualquer modelo, precisamos de uma forma de medir o quão errado ele está. Essa medida de erro é chamada de **loss** (perda). Treinar significa ajustar lentamente os números do modelo para tornar essa perda a menor possível. Uma perda menor significa que o modelo está fazendo previsões melhores.

Na Knowledge Distillation, o aluno precisa fazer duas coisas ao mesmo tempo.

**Primeiro**, ele precisa corresponder aos soft labels do professor. O aluno olha para uma foto, produz suas próprias probabilidades suaves e nós as comparamos com as probabilidades suaves do professor. Queremos que elas sejam o mais próximas possível. A medida de quão diferentes duas distribuições de probabilidade são chama-se [**divergência KL (KL divergence)**](https://outcomeschool.com/blog/kl-divergence). Não precisamos da matemática aqui. Só precisamos saber que uma divergência KL menor significa que as duas distribuições são mais semelhantes. Essa parte é chamada de **perda de destilação** (*distillation loss*).

**Segundo**, o aluno também precisa acertar a resposta verdadeira. Comparamos a previsão do aluno com o hard label real, a verdade de fato. Essa parte é a **perda normal** (*normal loss*), a mesma perda que usaríamos para treinar qualquer modelo do zero.

Agora, por que mantemos ambas? Porque cada uma tem seu papel:

- A perda de destilação ensina o rico dark knowledge vindo do professor.
- A perda normal mantém o aluno ancorado nas respostas reais e corretas, para que ele não copie cegamente os erros do professor.

Assim, a perda total é uma combinação das duas:

```text
Perda total = parte 1 + parte 2

parte 1 = peso       x perda de destilação (aluno vs soft labels do professor)
parte 2 = (1 - peso) x perda normal        (aluno vs hard labels verdadeiros)
```

Aqui, podemos ver que a perda total é apenas uma mistura ponderada. O `peso` é um número que escolhemos para decidir o quanto o aluno deve ouvir o professor versus a resposta verdadeira. Por exemplo, frequentemente damos mais peso aos soft labels do professor, porque é lá que vive o conhecimento extra.

O fluxo funciona conforme abaixo:

```text
                    +------------------+        +------------------+
   mesma foto --->  |    PROFESSOR     |        |      ALUNO       |  <--- mesma foto
                    | (modelo grande)  |        | (modelo pequeno) |
                    +------------------+        +------------------+
                             |                           |
             soft labels     |                           |  soft labels
             do professor    v                           v  do aluno
                    +-----------------------------------------------+
                    |  perda de destilação  (aluno vs professor)    |
                    +-----------------------------------------------+
                                           |
                                           v
                                 +--------------------+
                                 |    PERDA TOTAL     |
                                 | (mistura ponderada)|
                                 +--------------------+
                                           ^
                                           |
                    +-----------------------------------------------+
                    |  perda normal  (aluno vs rótulo verdadeiro)   |
                    +-----------------------------------------------+
                             ^                           ^
                             |                           |
                     hard label real             previsão do aluno
```

Aqui, podemos ver que a mesma foto entra tanto no professor quanto no aluno. A perda de destilação mede o quão distantes os soft labels do aluno estão dos soft labels do professor. A perda normal mede o quão distante a previsão do aluno está do hard label verdadeiro. Ambas as perdas são então combinadas em uma única perda total, que é o número único que buscamos reduzir durante o treinamento.

Essa perda combinada é o motor da Knowledge Distillation. Ao reduzir essa perda total, o aluno aprende as respostas corretas e a sabedoria do professor ao mesmo tempo.

Agora, vamos juntar todas as peças em um passo a passo claro.

## Passo a passo do treinamento

Vamos percorrer exatamente o que acontece quando destilamos conhecimento do professor para o aluno. Usaremos nosso exemplo da foto de animais.

**Passo 1:** Começamos com um modelo professor já treinado. O professor é grande e já tem alta precisão. Não alteramos o professor de forma alguma durante a destilação. Ele apenas dá as aulas.

**Passo 2:** Pegamos um modelo aluno pequeno e novo. O aluno começa com números aleatórios e ainda não sabe nada.

**Passo 3:** Pegamos uma foto dos nossos dados de treinamento — por exemplo, nossa foto de gato.

**Passo 4:** Passamos a foto pelo professor. Usamos uma temperatura alta para que o professor produza soft labels cheios de dark knowledge, como `gato = 0.70, cachorro = 0.22, carro = 0.05, cavalo = 0.03`.

**Passo 5:** Passamos a mesma foto pelo aluno. O aluno produz seus próprios soft labels na mesma temperatura alta, por exemplo, `gato = 0.50, cachorro = 0.30, carro = 0.15, cavalo = 0.05`.

**Passo 6:** Calculamos a perda de destilação comparando os soft labels do aluno com os soft labels do professor usando a divergência KL. Nesse momento, eles são diferentes, então essa perda é alta.

**Passo 7:** Também calculamos a perda normal comparando a previsão normal do aluno com o hard label verdadeiro, `gato = 1`. Para essa parte, usamos a temperatura normal.

**Passo 8:** Combinamos as duas perdas na perda total usando o peso escolhido.

**Passo 9:** Ajustamos levemente os números do aluno para tornar essa perda total menor. Esse único ajuste é chamado de um passo de treinamento (*training step*).

**Passo 10:** Repetimos os Passos 3 a 9 para milhares de fotos, repetidas vezes.

Aos poucos, os soft labels do aluno começam a se igualar aos do professor. O aluno aprende não apenas as respostas, mas também as relações ricas entre as classes. Após treinamento suficiente, o aluno se torna um modelo pequeno e rápido que se comporta quase como o grande professor.

Temos um artigo detalhado sobre [Gradiente Descendente](/blog/gradiente-descendente-como-funciona) que explica passo a passo como esse ajuste nos números do modelo funciona.

É assim que a Knowledge Distillation realmente treina o aluno. Agora, vamos conhecer os diferentes tipos dela.

## Tipos de Knowledge Distillation

Tudo o que aprendemos até agora é a forma mais comum, mas existem três tipos principais. A diferença está simplesmente em qual parte do professor o aluno copia. Vamos manter simples.

**Destilação baseada em resposta (Response-based distillation).** É o que fizemos durante todo o artigo. O aluno copia a saída final do professor, ou seja, os soft labels no final. O aluno observa o que o professor responde e aprende a responder da mesma maneira. Esse é o tipo mais simples e mais popular.

**Destilação baseada em características (Feature-based distillation).** Um modelo não salta diretamente da entrada para a resposta. Ele processa a entrada passo a passo por meio de estágios internos chamados **camadas** (*layers*). A saída desses estágios internos é chamada de **feature** (característica), que representa o entendimento interno do modelo antes da resposta final. Na destilação baseada em características, o aluno copia essas features internas do professor, e não apenas a saída final. É como um estudante que copia não só a resposta final do professor sênior, mas também os rascunhos e anotações que o sênior escreveu no caminho.

**Destilação baseada em relações (Relation-based distillation).** Aqui, o aluno aprende as relações entre diferentes coisas que o professor viu. Por exemplo, o professor pode tratar duas fotos como muito semelhantes entre si. O aluno aprende a manter essas mesmas duas fotos semelhantes em seu próprio entendimento interno. Assim, o aluno copia as conexões que o professor traça entre exemplos, não apenas respostas isoladas.

Para resumir os três tipos de forma simples:

```text
Baseada em resposta        -> copia a RESPOSTA FINAL do professor (soft labels)
Baseada em características -> copia o ENTENDIMENTO INTERNO do professor (features das camadas)
Baseada em relações        -> copia as RELAÇÕES que o professor vê entre exemplos
```

Aqui, podemos ver que todos os três compartilham o mesmo objetivo: o aluno tenta se comportar como o professor. Eles diferem apenas em qual parte do comportamento do professor o aluno copia. Podemos escolher um deles de acordo com o nosso caso de uso.

Para dominar Knowledge Distillation, SLMs e Destilação de Modelos, e Compressão de Modelos em profundidade, confira o [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

Agora, vamos ver onde a Knowledge Distillation é usada no mundo real.

## Exemplos reais de Knowledge Distillation

**DistilBERT.** O BERT é um modelo de linguagem famoso usado para compreender texto. Ele é poderoso, mas grande. O DistilBERT é uma versão destilada do BERT. Ele é muito menor e mais rápido — cerca de 40% menor e aproximadamente 60% mais rápido — mantendo cerca de 97% da capacidade de compreensão de linguagem do BERT. Esse é um exemplo perfeito da troca que buscamos: um modelo muito mais leve que preserva quase toda a precisão.

**Modelos de chat menores.** Muitos modelos de chat pequenos são destilados a partir de modelos de chat muito maiores. O modelo grande atua como professor e gera respostas de alta qualidade. O modelo pequeno é treinado para copiar essas respostas. O resultado é um modelo de chat compacto que pode rodar com baixo custo e responder rápido, mantendo uma qualidade próxima à do modelo grande. Temos um artigo detalhado sobre [Small Language Models (SLMs)](/blog/small-language-models-slms) que cobre esses modelos compactos de ponta a ponta.

**[IA On-device](/blog/deploy-nuvem-vs-on-device-ia).** É aqui que a destilação realmente brilha. Quando queremos que a IA rode diretamente em um celular, um smartwatch ou uma câmera, o modelo precisa ser minúsculo e rápido. Destilamos um modelo grande e preciso em um aluno pequeno que cabe no dispositivo. Assim, recursos como tradução offline, digitação por voz e organização inteligente de fotos podem rodar diretamente no aparelho, sem enviar dados para um servidor. Isso significa resultados mais rápidos, menor custo e maior privacidade, pois os dados permanecem no dispositivo. Modelos on-device como esses geralmente são distribuídos no formato GGUF. Temos um artigo detalhado sobre [como funciona o GGUF](/blog/formato-gguf-como-funciona) que explica como esses modelos são empacotados em um único arquivo.

Agora sabemos onde podemos usar Knowledge Distillation e por que ela é tão importante para produtos reais.

A destilação é uma forma de obter um modelo menor. Outra é a quantização, em que mantemos o mesmo modelo, mas armazenamos seus números usando menos bits. Temos um artigo detalhado sobre [como funciona a Quantização de Modelos](/blog/quantizacao-de-modelos-llms) que explica isso desde os fundamentos.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Resumo sobre Knowledge Distillation

Vamos recapitular tudo rapidamente em palavras simples.

Um modelo grande, o professor, é preciso, mas lento e caro. Um modelo pequeno, o aluno, é rápido e barato, mas menos inteligente por conta própria. A Knowledge Distillation treina o aluno para copiar o professor, de modo que obtemos um modelo pequeno que mantém a maior parte da precisão do modelo grande.

A ideia central é que o professor não fornece apenas a resposta certa. Ele fornece soft labels, um conjunto completo de probabilidades sobre todas as classes. Esses soft labels carregam dark knowledge, o que significa que revelam como as classes se relacionam entre si — como um gato ser um pouco parecido com um "cachorro" e nada parecido com um "carro". Usamos uma temperatura mais alta na função softmax para tornar esse dark knowledge claro e fácil de aprender.

Treinamos o aluno com uma perda combinada. A perda de destilação aproxima o aluno dos soft labels do professor usando divergência KL, e a perda normal mantém o aluno correto nos hard labels verdadeiros. Repetimos esse processo em muitos exemplos até que o aluno se comporte como o professor.

É assim que funciona a Knowledge Distillation.

## Perguntas Frequentes

### O modelo professor muda durante a Knowledge Distillation?

Não. O professor é um modelo grande que já está treinado e preciso. Não alteramos o professor de forma alguma durante a destilação. Ele apenas fornece lições na forma de soft labels, e apenas os números do aluno são ajustados para reduzir a perda total.

### Por que não treinar o modelo pequeno apenas com os rótulos verdadeiros?

Porque hard labels descartam informações úteis. Um hard label diz apenas "é um gato" e trata todas as outras classes como igualmente erradas. Os soft labels do professor também mostram como as classes se relacionam, como um gato se parecer um pouco com um cachorro e nada com um carro. Esse dark knowledge ensina muito mais ao aluno.

### A temperatura alta também é usada quando o modelo aluno entra em produção?

Não. Usamos a temperatura mais alta apenas durante o treinamento, para que os soft labels do professor revelem as relações sutis entre as classes. Quando o aluno finalizado é efetivamente usado no mundo real, voltamos para a temperatura normal.

### O aluno simplesmente copia os erros do professor?

Não cegamente. A perda total combina duas partes. A perda de destilação aproxima o aluno dos soft labels do professor, e a perda normal compara o aluno com os hard labels verdadeiros. Essa perda normal mantém o aluno ancorado nas respostas reais e corretas, evitando que ele copie os erros do professor sem critério.

### Qual é a diferença entre Knowledge Distillation e quantização?

Ambas tornam o modelo menor, mas de formas diferentes. A Knowledge Distillation treina um modelo aluno pequeno e separado para copiar um modelo professor grande. A quantização mantém o mesmo modelo, mas armazena seus números usando menos bits.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-knowledge-distillation-work).
