---
title: "Temperatura em LLMs: como esse parâmetro controla as respostas do modelo"
description: "Entenda o que é Temperatura em LLMs, como esse parâmetro ajusta logits e softmax para gerar respostas previsíveis ou criativas e qual valor escolher."
slug: temperatura-em-llms-como-funciona
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/how-does-temperature-control-llm-output.webp
imageCaption: "Ilustração de como o parâmetro Temperatura controla a distribuição de probabilidades na geração de tokens em LLMs"
comments: true
---

Temperatura é um único número que controla como um LLM escolhe o próximo token. Uma Temperatura baixa gera respostas seguras e previsíveis, enquanto uma Temperatura alta gera respostas criativas e surpreendentes.

Neste artigo, vamos aprender como a Temperatura controla a saída de um LLM — o único número que decide se um modelo de IA entrega uma resposta segura e previsível ou uma resposta criativa e surpreendente. Também veremos como um LLM escolhe um token de cada vez, como ele atribui uma pontuação a cada próximo token possível, como essas pontuações se transformam em probabilidades, como a Temperatura altera silenciosamente essas probabilidades antes da escolha acontecer, o que ocorre com Temperatura baixa, alta e zero, por que ela se chama Temperatura e quando usar cada valor de acordo com o caso de uso.

Vamos abordar os seguintes tópicos:

- O que é Temperatura em LLMs?
- Como um LLM escolhe o próximo token?
- De pontuações para probabilidades
- Onde a Temperatura entra em cena?
- Exemplo passo a passo com números
- Temperatura baixa
- Temperatura alta
- Temperatura = 1 e Temperatura = 0
- Por que ela se chama Temperatura?
- Quando usar qual Temperatura?
- Erros comuns ao usar Temperatura

## O que é Temperatura em LLMs?

Antes de falar sobre Temperatura, precisamos saber o que é um LLM.

**LLM** significa [Large Language Model](/blog/como-funciona-llm-large-language-model). É o modelo de IA por trás de ferramentas como o ChatGPT. Nós fornecemos um texto e ele escreve a continuação desse texto para nós. Isso é tudo o que um LLM faz: ele escreve texto, uma pequena parte de cada vez.

Agora, vamos entender a Temperatura.

**Temperatura é um número que controla o quão aleatória ou previsível é a saída de um LLM.**

Em termos simples, a Temperatura é como um botão giratório (knob). Quando giramos o botão para baixo, o modelo joga seguro e escolhe as palavras mais esperadas. Quando giramos o botão para cima, o modelo assume riscos e escolhe palavras surpreendentes.

- Temperatura baixa gera respostas focadas e previsíveis.
- Temperatura alta gera respostas criativas e variadas.

Normalmente, o valor fica entre 0 e 2. Muitas ferramentas mantêm 1 como padrão.

Mas, para realmente entender como esse botão funciona, precisamos primeiro compreender como um LLM escolhe a próxima palavra. Essa é a parte mais importante, então vamos devagar. Não se preocupe: vamos ver tudo isso com números reais.

## Como um LLM escolhe o próximo token?

Um LLM não escreve uma frase inteira de uma vez. Ele escreve uma pequena parte por vez, depois a próxima parte, e assim por diante.

Essa pequena parte é chamada de **[token](/blog/tokenizacao-em-llms)**. Um token é uma palavra ou parte de uma palavra. Para facilitar o entendimento, vamos assumir que um token corresponde a uma palavra.

Digamos que fornecemos ao modelo este texto:

"O céu está"

Agora, o modelo precisa escolher o próximo token. Ele não "pensa" na próxima palavra como nós fazemos. Em vez disso, ele analisa todos os tokens que conhece e dá uma pontuação para cada um. Uma pontuação maior significa que aquele token se encaixa melhor como próximo token.

Digamos, para fins de exemplo, que o modelo conheça apenas quatro tokens: "azul", "limpo", "caindo" e "banana". Na realidade, um modelo conhece mais de 100.000 tokens, mas quatro já bastam para entendermos.

O modelo atribui uma pontuação a cada um deles, como abaixo:

| Token | Pontuação |
| --- | --- |
| azul | 4.0 |
| limpo | 3.0 |
| caindo | 1.0 |
| banana | 0.0 |

Aqui, "azul" tem a maior pontuação porque "O céu está azul" é a frase mais comum. "banana" tem a menor pontuação porque "O céu está banana" não faz sentido.

Essas pontuações brutas são chamadas de [**logits**](/blog/logits-em-machine-learning). Não se preocupe com o nome. Apenas lembre-se: logits são as pontuações brutas que o modelo atribui a cada possível próximo token.

Agora a pergunta é: o modelo simplesmente escolhe o token com a maior pontuação?

A resposta é: nem sempre. Vamos ver o porquê.

## De pontuações para probabilidades

O modelo não escolhe diretamente a maior pontuação. Primeiro, ele converte essas pontuações em probabilidades.

Uma **probabilidade** é simplesmente uma chance. Se um token tem probabilidade de 0.70, isso significa que há 70% de chance de esse token ser escolhido.

O modelo usa uma pequena fórmula chamada [**softmax**](/blog/funcoes-de-ativacao-redes-neurais) para converter pontuações em probabilidades. A softmax faz duas coisas:

- Transforma cada pontuação em um número positivo.
- Faz com que todas as probabilidades somem 1, o que significa 100%.

Não vamos entrar na matemática da softmax aqui. Apenas lembre-se: uma pontuação maior gera uma probabilidade maior, e uma pontuação menor gera uma probabilidade menor.

Há um artigo detalhado sobre [Cross-Entropy Loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss) que explica logits e softmax em profundidade.

Depois da softmax, nossos quatro tokens ficam assim:

| Token | Pontuação | Probabilidade |
| --- | --- | --- |
| azul | 4.0 | 0.70 |
| limpo | 3.0 | 0.26 |
| caindo | 1.0 | 0.03 |
| banana | 0.0 | 0.01 |

Aqui, podemos ver que "azul" tem 70% de chance, "limpo" tem 26% de chance, "caindo" tem 3% de chance e "banana" tem 1% de chance. Os quatro somam 100%.

Agora, o modelo escolhe um token com base nessas chances. Isso funciona como um sorteio. Pense em uma caixa com 100 papéis dobrados: 70 papéis dizem "azul", 26 papéis dizem "limpo", 3 papéis dizem "caindo" e 1 papel diz "banana". O modelo coloca a mão na caixa e puxa um papel sem olhar.

Na maioria das vezes, ele vai tirar "azul". Às vezes, vai tirar "limpo". E, muito raramente, vai tirar "banana".

Esse processo de sorteio é chamado de **[sampling](/blog/top-k-e-top-p-sampling-llms)**.

Portanto, é assim que um LLM escolhe o próximo token: pontuação, depois probabilidade, depois sorteio.

Após escolher um token, o modelo o adiciona ao texto e repete todo o processo para o próximo token. Isso continua até a resposta estar completa. Essa forma de escrever, um token de cada vez olhando para tudo o que já foi escrito, é chamada de geração autorregressiva, e temos um artigo detalhado sobre [Modelos Autorregressivos](/blog/modelos-autorregressivos-ia) que explica isso passo a passo.

Agora, é aqui que a Temperatura entra em cena.

## Onde a Temperatura entra em cena?

A Temperatura atua sobre as pontuações logo antes de a softmax convertê-las em probabilidades.

A ideia é muito simples. **O modelo divide cada pontuação pela Temperatura antes de convertê-las em probabilidades.**

Nova Pontuação = Pontuação / Temperatura

É só isso. Essa pequena divisão é todo o truque.

Vamos ver o que essa divisão faz:

- Quando a Temperatura é 1, cada pontuação é dividida por 1. Nada muda.
- Quando a Temperatura é menor que 1, como 0.5, cada pontuação é dividida por 0.5, o que significa que cada pontuação dobra de valor. A diferença entre as pontuações altas e baixas fica maior.
- Quando a Temperatura é maior que 1, como 2, cada pontuação é dividida por 2, o que significa que cada pontuação cai pela metade. A diferença entre as pontuações altas e baixas fica menor.

Agora, a próxima grande pergunta é: por que essa diferença importa?

A resposta é que a softmax se importa com a diferença. A softmax observa o quão distantes as pontuações estão umas das outras. Se uma pontuação estiver muito à frente das demais, ela recebe quase toda a probabilidade. Se todas as pontuações estiverem próximas, a probabilidade é dividida entre elas. Temos um artigo detalhado sobre a [Função Softmax](/blog/funcao-softmax-machine-learning) que explica passo a passo como ela amplifica as diferenças entre pontuações.

Isso significa que a Temperatura altera a quantidade de papéis na nossa caixa de sorteio. Temperatura baixa entrega quase todos os papéis ao token líder. Temperatura alta distribui os papéis de maneira mais uniforme entre todos os tokens.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estas funções:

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

A melhor maneira de aprender isso é com um exemplo.

## Exemplo passo a passo com números

Vamos pegar os mesmos quatro tokens com as mesmas pontuações e ver o que acontece com diferentes Temperaturas.

**Passo 1: Temperatura = 1**

Cada pontuação é dividida por 1. Portanto, as pontuações permanecem iguais.

| Token | Pontuação / 1 | Probabilidade |
| --- | --- | --- |
| azul | 4.0 | 0.70 |
| limpo | 3.0 | 0.26 |
| caindo | 1.0 | 0.03 |
| banana | 0.0 | 0.01 |

Este é o comportamento original do modelo. Nada foi alterado.

**Passo 2: Temperatura = 0.5**

Cada pontuação é dividida por 0.5, o que dobra seu valor.

| Token | Pontuação / 0.5 | Probabilidade |
| --- | --- | --- |
| azul | 8.0 | 0.88 |
| limpo | 6.0 | 0.12 |
| caindo | 2.0 | 0.00 |
| banana | 0.0 | 0.00 |

Aqui, podemos notar que "azul" subiu de 70% para 88%. Já "caindo" e "banana" têm chance quase zero agora. A distância aumentou. O modelo ficou mais seguro da sua escolha principal.

**Passo 3: Temperatura = 0.1**

Cada pontuação é dividida por 0.1, o que a multiplica por 10.

| Token | Pontuação / 0.1 | Probabilidade |
| --- | --- | --- |
| azul | 40.0 | 1.00 |
| limpo | 30.0 | 0.00 |
| caindo | 10.0 | 0.00 |
| banana | 0.0 | 0.00 |

Aqui, "azul" tem quase 100% de chance. O modelo vai escolher "azul" todas as vezes.

**Passo 4: Temperatura = 2**

Cada pontuação é dividida por 2, o que reduz seu valor pela metade.

| Token | Pontuação / 2 | Probabilidade |
| --- | --- | --- |
| azul | 2.0 | 0.51 |
| limpo | 1.5 | 0.31 |
| caindo | 0.5 | 0.11 |
| banana | 0.0 | 0.07 |

Aqui, "azul" caiu de 70% para 51%. E "banana" subiu de 1% para 7%. A distância diminuiu. Agora, os tokens fracos têm uma chance real de serem escolhidos.

Vamos colocar tudo isso em uma única tabela para facilitar a visualização:

| Temperatura | azul | limpo | caindo | banana |
| --- | --- | --- | --- | --- |
| 0.1 | 1.00 | 0.00 | 0.00 | 0.00 |
| 0.5 | 0.88 | 0.12 | 0.00 | 0.00 |
| 1 | 0.70 | 0.26 | 0.03 | 0.01 |
| 2 | 0.51 | 0.31 | 0.11 | 0.07 |

Encontramos o padrão aqui. Conforme a Temperatura diminui, o token do topo leva tudo. Conforme a Temperatura aumenta, as chances se espalham e cada token recebe uma parcela maior.

**Nota:** A Temperatura não muda a ordem dos tokens. "azul" é sempre a primeira escolha em qualquer Temperatura. A Temperatura apenas muda o quão à frente "azul" está do restante.

Vamos ver o código para isso, para que possamos testar por conta própria:

```python
import math

def softmax_with_temperature(scores, temperature):
    scaled = [score / temperature for score in scores]
    exps = [math.exp(score) for score in scaled]
    total = sum(exps)
    return [round(e / total, 2) for e in exps]

scores = [4.0, 3.0, 1.0, 0.0]

print(softmax_with_temperature(scores, 1.0))
print(softmax_with_temperature(scores, 0.5))
print(softmax_with_temperature(scores, 2.0))
```

Aqui, fizemos o seguinte:

- Primeiro, dividimos cada pontuação pela Temperatura. Essa é a etapa da Temperatura.
- Em seguida, aplicamos `math.exp` em cada pontuação escalada. Isso transforma cada pontuação em um número positivo. Essa é a primeira parte da softmax.
- Depois disso, dividimos cada número pelo total. Isso faz com que todos somem 1. Essa é a segunda parte da softmax.
- Por fim, arredondamos o resultado para duas casas decimais para facilitar a leitura.

O código imprimirá o seguinte:

```text
[0.7, 0.26, 0.03, 0.01]
[0.88, 0.12, 0.0, 0.0]
[0.51, 0.31, 0.11, 0.07]
```

Esses são exatamente os mesmos números que vimos em nossas tabelas. Funciona perfeitamente.

Isso foi tudo sobre como a Temperatura funciona dentro do modelo. Agora, vamos entender o que isso significa para o texto real que recebemos do modelo.

## Temperatura baixa

Uma Temperatura baixa é um valor próximo de 0, como 0.1 ou 0.2.

Com Temperatura baixa, o modelo quase sempre escolhe o token do topo. Assim, a saída é:

- Focada e previsível.
- Igual ou quase igual toda vez que perguntamos.
- Segura e direta ao ponto.

Digamos que pedimos ao modelo: "Escreva uma frase sobre o céu." Com Temperatura baixa, vamos receber "O céu está azul." quase todas as vezes.

**Vantagem:** As respostas são confiáveis. Podemos confiar que o modelo não vai sair do rumo.

**Desvantagem:** As respostas podem ficar entediantes e repetitivas. Se pedirmos dez ideias diferentes de histórias, podemos receber dez ideias muito parecidas.

## Temperatura alta

Uma Temperatura alta é um valor acima de 1, como 1.5 ou 2.

Com Temperatura alta, os tokens fracos passam a ter uma chance real. Assim, a saída é:

- Criativa e surpreendente.
- Diferente toda vez que perguntamos.
- Às vezes estranha ou incorreta.

Digamos que fazemos o mesmo pedido: "Escreva uma frase sobre o céu." Com Temperatura alta, podemos receber "O céu está limpo." ou "O céu está caindo." ou até mesmo "O céu está banana."

**Vantagem:** As respostas são variadas e criativas. Isso é excelente para brainstorming e escrita de histórias.

**Desvantagem:** O modelo pode escolher um token ruim, e um único token ruim pode arruinar toda a resposta.

Aqui, há algo muito importante para entender. Lembre-se de que o modelo escolhe um token por vez e usa os tokens já escolhidos para decidir o próximo. Então, se uma Temperatura alta fizer o modelo escolher "banana", agora o modelo precisa continuar a frase "O céu está banana". Ele passa a escolher cada próximo token com base nesse começo estranho, e tudo desanda a partir daí. Por isso, uma Temperatura muito alta frequentemente gera texto sem sentido.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Temperatura = 1 e Temperatura = 0

Dois valores são especiais.

**Temperatura = 1** significa nenhuma alteração. O modelo usa suas probabilidades originais. Esse é o comportamento natural do modelo, exatamente como foi treinado.

**Temperatura = 0** significa que o modelo sempre escolhe o token com a maior pontuação. Não há sorteio algum. Isso é chamado de **[greedy decoding](/blog/greedy-decoding-vs-beam-search)**, porque o modelo pega gananciosamente o melhor token todas as vezes.

A rigor, não podemos dividir por 0. Por isso, quando definimos a Temperatura como 0, o software por trás do modelo não faz a divisão de fato. Ele simplesmente pula o sorteio e escolhe diretamente o token do topo.

**Nota:** Mesmo com Temperatura 0, a saída às vezes pode variar um pouco entre duas execuções. Isso acontece por causa de minúsculas diferenças de arredondamento dentro dos chips de computador que executam o modelo, e não por causa da Temperatura. Portanto, Temperatura 0 nos dá "quase sempre igual", e não "garantidamente igual".

Se quisermos nos aprofundar em Funcionamento Interno de LLMs, Logits e Cross-Entropy, e construir um Large Language Model (LLM) do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Por que ela se chama Temperatura?

O nome vem da física.

Pense na água. Quando a água está fria, suas minúsculas partículas se movem muito pouco e ficam presas em seus lugares, como no gelo. Quando a água está quente, as partículas se movem muito e saltam livremente, como no vapor.

A mesma coisa acontece com nossos tokens. Em Temperatura baixa, o modelo fica fixo na sua escolha principal, como gelo. Em Temperatura alta, o modelo salta entre várias opções, como vapor.

Os pesquisadores pegaram essa ideia emprestada de uma fórmula da física, e o nome Temperatura pegou.

## Quando usar qual Temperatura?

Agora sabemos o que a Temperatura faz. Então, qual valor devemos usar? A resposta é: depende do nosso caso de uso.

Vamos organizar os casos de uso mais comuns em uma tabela para facilitar a decisão de qual valor usar em cada cenário.

| Caso de uso | Temperatura | Por quê |
| --- | --- | --- |
| Escrita de código | 0 a 0.2 | O código precisa estar correto, não ser criativo |
| Matemática e fatos | 0 a 0.2 | Existe apenas uma resposta certa |
| Resumo de documentos | 0.2 a 0.5 | Precisa permanecer fiel ao original |
| Chat de suporte ao cliente | 0.3 a 0.7 | Amigável, mas ainda preciso |
| Chat geral | 0.7 a 1 | Natural e próximo da linguagem humana |
| Escrita de histórias e poemas | 0.8 a 1.2 | Criativo e surpreendente |
| Brainstorming de ideias | 1 a 1.5 | Queremos muitas ideias diferentes |

Aqui, podemos ver o padrão. Quando existe uma única resposta correta, mantenha a Temperatura baixa. Quando existem muitas boas respostas possíveis, mantenha a Temperatura alta.

Essas faixas são apenas um ponto de partida. O valor ideal depende do nosso caso de uso, então devemos testar alguns valores e observar qual funciona melhor.

Quando desenvolvedores usam um LLM dentro da própria aplicação, eles enviam uma requisição ao modelo, e essa requisição tem um parâmetro para a Temperatura. Podemos defini-lo como abaixo:

```python
response = model.generate(
    prompt="Write one line about the sky.",
    temperature=0.2
)
```

Aqui, `prompt` é o texto que enviamos ao modelo, e `temperature` é o nosso botão de ajuste. Passamos `temperature=0.2`, então o modelo entregará uma resposta focada e previsível. Se alterarmos para `temperature=1.2`, o mesmo prompt entregará uma resposta criativa e variada. Nada mais muda, apenas esse único número.

Para dominar Engenharia de IA, Fundamentos de LLMs e Engenharia de Prompts de ponta a ponta, explore o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Erros comuns ao usar Temperatura

Na maioria das vezes, cometemos erros ao usar a Temperatura. Vamos ver os mais comuns.

**Erro 1: Achar que a Temperatura deixa o modelo mais inteligente.**

A Temperatura não adiciona nenhum conhecimento ao modelo. Ela não torna o modelo mais correto. Ela apenas muda a forma como o modelo escolhe a partir do que já sabe. Se o modelo não sabe a resposta, nenhuma Temperatura consegue resolver isso.

Temos um artigo detalhado sobre [por que LLMs alucinam](/blog/por-que-llms-alucinam-explicacao-tokens) que explica isso no nível dos tokens.

**Erro 2: Definir uma Temperatura muito alta para conseguir criatividade.**

Acima de 1.5 aproximadamente, a saída rapidamente vira texto sem sentido. A criatividade vem de uma Temperatura levemente alta, não de uma Temperatura extrema.

**Erro 3: Esperar que Temperatura 0 gere exatamente a mesma saída todas as vezes.**

Como aprendemos, pequenas diferenças de arredondamento ainda podem alterar levemente a saída. Se precisamos exatamente da mesma saída, devemos salvá-la e reutilizá-la, em vez de perguntar novamente ao modelo.

**Erro 4: Alterar Temperatura e Top-p ao mesmo tempo.**

**[Top-p](/blog/top-k-e-top-p-sampling-llms)** é outra configuração que controla a aleatoriedade. Ela funciona removendo os tokens fracos da caixa de sorteio, de modo que apenas os tokens fortes permaneçam. Tanto Temperatura quanto Top-p alteram a aleatoriedade da saída. Portanto, se mudarmos ambos ao mesmo tempo, não saberemos qual deles causou a mudança.

Agora já entendemos como a Temperatura controla a saída de um LLM. É apenas uma pequena divisão antes do sorteio, mas essa única divisão decide se o modelo nos entrega uma resposta segura ou uma resposta criativa.

## Perguntas Frequentes

### A Temperatura muda qual token o modelo classifica em primeiro lugar?

Não. A Temperatura não muda a ordem dos tokens. O token do topo continua sendo a primeira escolha em qualquer Temperatura. A Temperatura apenas altera o quão distante o token do topo está dos demais, o que muda a chance de tokens mais fracos serem escolhidos.

### Qual é a diferença entre Temperatura e Top-p?

Ambos controlam a aleatoriedade da saída, mas de formas diferentes. A Temperatura divide cada pontuação antes da softmax, deixando as chances mais concentradas ou mais distribuídas. O Top-p remove os tokens fracos da seleção, deixando apenas os tokens fortes. Não devemos alterar ambos juntos, ou não saberemos qual deles provocou a mudança.

### Uma Temperatura mais baixa pode tornar o modelo mais preciso?

Não. A Temperatura não adiciona conhecimento ao modelo nem o torna mais correto. Ela apenas altera como o modelo escolhe entre o que já sabe. Uma Temperatura baixa apenas deixa a resposta mais focada e previsível.

### Qual valor de Temperatura é o padrão?

Muitas ferramentas mantêm 1 como padrão. Com Temperatura 1, cada pontuação é dividida por 1, então nada muda e o modelo usa suas probabilidades originais, exatamente como foi treinado. Normalmente, o valor que podemos configurar varia entre 0 e 2.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-temperature-control-llm-output).
