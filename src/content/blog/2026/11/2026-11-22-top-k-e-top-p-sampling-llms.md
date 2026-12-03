---
title: "Top-k e Top-p Sampling: como funciona a amostragem em LLMs"
description: "O Top-k Sampling mantém um número fixo dos tokens mais prováveis, enquanto o Top-p mantém os principais tokens até somar a probabilidade p para o LLM escolher."
slug: top-k-e-top-p-sampling-llms
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/how-do-top-k-and-top-p-sampling-work.webp
imageCaption: "Ilustração comparando Top-k Sampling e Top-p Sampling (Nucleus Sampling) na seleção do próximo token em LLMs"
comments: true
---

O Top-k Sampling mantém apenas os `k` tokens mais prováveis e escolhe aleatoriamente entre eles, enquanto o Top-p Sampling mantém o menor grupo de tokens principais cujas probabilidades somam pelo menos `p` e escolhe aleatoriamente dentro desse grupo.

Neste artigo, vamos aprender como funcionam o Top-k e o Top-p Sampling, as duas formas mais comuns pelas quais um LLM decide qual palavra escrever a seguir quando nos responde. Também veremos como um LLM escolhe um token por vez, por que escolher sempre o melhor token gera textos entediantes, por que escolher entre todos os tokens gera textos sem sentido, como o Top-k mantém um número fixo de tokens, como o Top-p mantém tokens com base em sua probabilidade total, como ambos funcionam em conjunto com a temperatura e quando usar cada um.

Vamos abordar os seguintes tópicos:

- Como um LLM escolhe o próximo token
- O problema de escolher sempre o melhor token
- O problema de escolher entre qualquer token
- O que é Top-k Sampling?
- Exemplo passo a passo de Top-k Sampling
- O problema do Top-k Sampling
- O que é Top-p Sampling?
- Exemplo passo a passo de Top-p Sampling
- Top-k vs Top-p Sampling
- Como Top-k e Top-p funcionam com a Temperatura
- Quando usar cada um

## Como um LLM escolhe o próximo token

Antes de mergulhar no Top-k e no Top-p Sampling, precisamos entender [como um LLM escreve texto](/blog/como-funciona-llm-large-language-model).

Um LLM não escreve uma frase inteira de uma só vez. Ele escreve um token por vez.

Um **[token](/blog/tokenizacao-em-llms)** é um pequeno pedaço de texto. Ele pode ser uma palavra inteira como "gato", parte de uma palavra como "ando" ou até uma vírgula. Para facilitar o entendimento, podemos pensar em um token como uma palavra.

Digamos que fornecemos ao LLM o texto "O gato sentou no". Agora, o LLM precisa decidir qual será o próximo token.

Dentro do LLM, existe uma lista com todos os tokens que ele conhece. Essa lista é chamada de **vocabulário** (*vocabulary*). Ela é enorme e contém dezenas de milhares de tokens.

Para cada token no vocabulário, o LLM atribui uma pontuação. Uma pontuação mais alta significa que o LLM considera aquele token um encaixe melhor como próximo token. Essas pontuações brutas são chamadas de [**logits**](/blog/logits-em-machine-learning).

Em seguida, o LLM converte essas pontuações em probabilidades usando uma função chamada [**softmax**](/blog/funcoes-de-ativacao-redes-neurais). Não se preocupe, não precisamos nos aprofundar na matemática da softmax aqui. Em termos simples, a softmax pega todas as pontuações e as transforma em porcentagens que somam 100%. Uma probabilidade é apenas a chance de aquele token ser o próximo. 40% significa 40 chances em 100.

Temos um artigo detalhado sobre [Cross-Entropy Loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss) que explica logits e softmax passo a passo.

Assim, para "O gato sentou no", o LLM gera probabilidades como as abaixo:

| Token | Probabilidade |
| --- | --- |
| tapete | 40% |
| chão | 25% |
| sofá | 15% |
| colchão | 10% |
| telhado | 5% |
| todos os outros tokens | 5% no total |

Aqui podemos ver que "tapete" tem a maior probabilidade, e milhares de outros tokens compartilham juntos os 5% restantes.

**Nota:** Estamos mostrando apenas alguns tokens na tabela para facilitar a compreensão. Em um LLM real, essa tabela possui uma linha para cada token do vocabulário.

Agora, o LLM precisa escolher um token dessa lista. Essa etapa de escolha é chamada de **amostragem** (*sampling*). A regra que seguimos durante essa escolha é chamada de **estratégia de decodificação** (*decoding strategy*).

Depois que um token é escolhido, ele é adicionado ao texto e todo o processo se repete para o próximo token. Isso continua até que a resposta esteja completa. Essa forma de escrever, um token por vez, chama-se geração autorregressiva, e temos um artigo detalhado sobre [Modelos Autorregressivos](/blog/modelos-autorregressivos-ia) que explica o conceito em profundidade.

Portanto, Top-k e Top-p Sampling giram em torno de uma única pergunta: a partir dessa lista de probabilidades, qual token escolhemos?

Vamos ver primeiro as abordagens mais simples e, em seguida, entender por que precisamos do Top-k e do Top-p.

## O problema de escolher sempre o melhor token

A abordagem mais simples é sempre escolher o token com a maior probabilidade. Isso é chamado de **[Greedy Decoding](/blog/greedy-decoding-vs-beam-search)**.

No nosso exemplo, ele sempre escolheria "tapete".

**Vantagem:** É simples e rápido.

**Desvantagem:** O texto fica monótono e repetitivo. Faça a mesma pergunta duas vezes e você receberá exatamente a mesma resposta. Muitas vezes, o LLM fica preso em um loop como "Eu acho que eu acho que eu acho que".

Além disso, o token mais provável em cada passo nem sempre produz a frase mais natural no geral. Nós, humanos, nem sempre usamos a palavra mais comum. Um pouco de variedade faz o texto soar natural.

O problema dessa abordagem é que não há variedade alguma. Vamos ver como a próxima abordagem tenta resolver essa questão.

## O problema de escolher entre qualquer token

A abordagem oposta é escolher aleatoriamente entre todos os tokens do vocabulário com base em sua probabilidade. Isso é chamado de **Amostragem Pura** (*Pure Sampling*).

Escolher aleatoriamente com base na probabilidade é como um sorteio. Suponha que temos uma caixa com 100 bilhetes. "tapete" recebe 40 bilhetes, "chão" recebe 25 bilhetes, "sofá" recebe 15 bilhetes, "colchão" recebe 10 bilhetes, "telhado" recebe 5 bilhetes, e os 5 bilhetes restantes são divididos entre todos os outros tokens. Fechamos os olhos e tiramos um bilhete. O token escrito nesse bilhete é o nosso próximo token.

Isso significa que "tapete" é escolhido 40% das vezes, "chão" é escolhido 25% das vezes, e assim por diante.

**Vantagem:** O texto tem variedade. Cada resposta é diferente.

**Desvantagem:** Lembre-se de que milhares de outros tokens compartilham juntos 5%. Cada um deles tem uma probabilidade minúscula. Mas existem tantos deles que, somados, um deles acaba sendo sorteado 5% das vezes.

Assim, o LLM escreve "O gato sentou no banana" ou "O gato sentou no democracia". Isso parece absurdo.

E esse não é um problema isolado. O LLM escreve centenas de tokens em uma resposta. Se apenas um único token sem sentido for escolhido, o LLM constrói o restante da frase em cima daquele token absurdo, e toda a resposta sai dos trilhos.

O problema dessa abordagem é que permitimos que o LLM escolha entre tokens ruins na parte inferior da lista. Precisamos de uma maneira de manter a variedade, mas cortar fora os tokens ruins.

É aí que entra o Top-k Sampling para resolver o problema.

## O que é Top-k Sampling?

**Top-k Sampling é uma estratégia de decodificação na qual mantemos apenas os `k` tokens com a maior probabilidade, descartamos todos os outros e então escolhemos aleatoriamente entre esses `k` tokens.**

Top-k = Top + k

- Top: os tokens com maior probabilidade
- k: quantos deles nós mantemos

Em palavras simples, cortamos a lista para um tamanho fixo `k` e fazemos o nosso sorteio apenas nessa lista curta.

Imagine que vamos a um restaurante e pedimos ao garçom para escolher um prato para nós. Um garçom *greedy* sempre escolhe o prato número um, todas as vezes. Um garçom de amostragem pura escolhe do cardápio inteiro, até mesmo pratos que ninguém pede. O Top-k é como um garçom que olha apenas para os 3 pratos mais populares e escolhe um deles. Os pratos que ninguém pede nunca são escolhidos.

Aqui, `k` é um número que nós escolhemos. É uma configuração, não algo que o LLM aprende. Valores comuns ficam entre 10 e 50.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para funções como:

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

## Exemplo passo a passo de Top-k Sampling

A melhor forma de aprender isso é por meio de um exemplo.

Vamos usar nosso exemplo "O gato sentou no" com `k = 3`.

**Passo 1: Ordene os tokens por probabilidade, da maior para a menor.**

| Token | Probabilidade |
| --- | --- |
| tapete | 40% |
| chão | 25% |
| sofá | 15% |
| colchão | 10% |
| telhado | 5% |
| todos os outros tokens | 5% no total |

**Passo 2: Mantenha apenas os `k` tokens principais.**

Com `k = 3`, mantemos "tapete", "chão" e "sofá". Todo o restante é descartado.

| Token | Probabilidade |
| --- | --- |
| tapete | 40% |
| chão | 25% |
| sofá | 15% |

**Passo 3: Reescale as probabilidades para que voltem a somar 100%.**

Agora, os três tokens somam apenas 80%. Então, calculamos cada um como uma fração desses 80%. Isso é chamado de **renormalização**.

| Token | Nova Probabilidade |
| --- | --- |
| tapete | 40 / 80 = 50% |
| chão | 25 / 80 = 31,25% |
| sofá | 15 / 80 = 18,75% |

**Passo 4: Escolha um token aleatoriamente com base nas novas probabilidades.**

Assim, "tapete" é escolhido metade das vezes, "chão" é escolhido cerca de um terço das vezes e "sofá" é escolhido cerca de um quinto das vezes.

"banana" e "democracia" nunca poderão ser escolhidos. Problema resolvido!

Vamos ver o código do Top-k Sampling abaixo:

```python
import torch

def top_k_sampling(logits, k):
    top_values, top_indices = torch.topk(logits, k)
    probs = torch.softmax(top_values, dim=-1)
    chosen = torch.multinomial(probs, num_samples=1)
    return top_indices[chosen]
```

Aqui temos:

- `torch.topk` nos devolve as `k` maiores pontuações e suas posições no vocabulário.
- `torch.softmax` converte essas `k` pontuações em probabilidades que somam 100%. Isso faz a renormalização automaticamente para nós.
- `torch.multinomial` executa o sorteio e escolhe um token com base nas probabilidades.
- Por fim, retornamos a posição do token escolhido no vocabulário.

**Nota:** Aqui, aplicamos a softmax apenas nas `k` pontuações mantidas em vez de em todas as pontuações. Isso produz exatamente o mesmo resultado que aplicar a softmax em todas as pontuações e depois reescalar os `k` principais. Assim, ganhamos a renormalização de graça.

É assim que o Top-k Sampling funciona.

Para aprender o funcionamento interno de LLMs e PyTorch, e construir um Large Language Model (LLM) do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O problema do Top-k Sampling

O Top-k Sampling funciona muito bem no nosso exemplo. Porém, existe um detalhe importante.

O valor de `k` é fixo. Ele não muda conforme a situação. E a situação muda a cada token gerado.

Vamos analisar duas situações bem diferentes.

**Situação 1: O próximo token é óbvio.**

Digamos que o texto seja "A capital da França é". O LLM tem muita certeza aqui.

| Token | Probabilidade |
| --- | --- |
| Paris | 95% |
| a | 2% |
| uma | 1% |
| localizada | 1% |
| todos os outros tokens | 1% no total |

Com `k = 3`, mantemos "Paris", "a" e "uma". Porém, "a" e "uma" são escolhas fracas aqui. Estamos forçando tokens fracos a entrarem na lista apenas porque `k` exige que tenhamos três opções. Assim, de vez em quando, o LLM escreve "A capital da França é uma", o que é um começo ruim.

**Situação 2: O próximo token tem muitas opções boas.**

Digamos que o texto seja "Minha cor favorita é". Muitas respostas são igualmente boas.

| Token | Probabilidade |
| --- | --- |
| azul | 12% |
| vermelho | 11% |
| verde | 11% |
| preto | 10% |
| roxo | 10% |
| amarelo | 9% |
| branco | 9% |
| rosa | 8% |
| todos os outros tokens | 20% no total |

Com `k = 3`, mantemos apenas "azul", "vermelho" e "verde". Mas "preto", "roxo" e "amarelo" são igualmente bons. Estamos cortando tokens bons apenas porque `k` diz que podemos manter somente três. Assim, o LLM nunca diz "preto", "roxo" ou "amarelo", e suas respostas parecem limitadas.

Portanto, o mesmo `k = 3` é grande demais na Situação 1 e pequeno demais na Situação 2.

O problema dessa abordagem é que um número fixo `k` não consegue se adaptar ao grau de confiança do LLM. Vamos ver como a próxima abordagem resolve esse problema.

É aqui que entra em cena o Top-p Sampling.

## O que é Top-p Sampling?

**Top-p Sampling é uma estratégia de decodificação na qual mantemos o menor grupo dos tokens mais prováveis cujas probabilidades somam pelo menos `p`, descartamos todos os outros e então escolhemos aleatoriamente dentro desse grupo.**

Top-p = Top + p

- Top: os tokens com maior probabilidade
- p: a probabilidade total que queremos cobrir

Em palavras simples, em vez de dizer "mantenha 3 tokens", dizemos "mantenha tokens suficientes para cobrir 90% da probabilidade".

O Top-p Sampling também é chamado de **Nucleus Sampling** (Amostragem de Núcleo). Núcleo significa o centro ou a essência de algo. O pequeno grupo de tokens que mantemos é o núcleo da lista, daí o nome. Ele foi introduzido em 2019 em um artigo científico intitulado *"The Curious Case of Neural Text Degeneration"*.

Vamos voltar ao nosso restaurante. O Top-p é como um garçom que observa os pratos que juntos representam 90% de todos os pedidos. Em um dia em que quase todo mundo pede um único prato, o grupo tem apenas um prato. Em um dia em que os pedidos estão bem distribuídos, o grupo inclui vários pratos. O garçom se adapta ao dia.

Aqui, `p` é um número entre 0 e 1 que nós escolhemos. Valores comuns ficam entre 0,9 e 0,95.

O tamanho do grupo não é mais fixo. Ele fica pequeno quando o LLM está seguro e grande quando o LLM está incerto. Essa é a principal diferença em relação ao Top-k.

## Exemplo passo a passo de Top-p Sampling

Vamos pegar nosso exemplo "O gato sentou no" com `p = 0,9`, o que equivale a 90%.

**Passo 1: Ordene os tokens por probabilidade, da maior para a menor.**

| Token | Probabilidade |
| --- | --- |
| tapete | 40% |
| chão | 25% |
| sofá | 15% |
| colchão | 10% |
| telhado | 5% |
| todos os outros tokens | 5% no total |

**Passo 2: Some as probabilidades a partir do topo, uma a uma, até que o total atinja `p`.**

| Token | Probabilidade | Total Acumulado |
| --- | --- | --- |
| tapete | 40% | 40% |
| chão | 25% | 65% |
| sofá | 15% | 80% |
| colchão | 10% | 90% |

O total atinge 90% em "colchão". Então, paramos aqui.

**Passo 3: Mantenha os tokens até esse ponto e descarte todos os outros.**

Mantemos "tapete", "chão", "sofá" e "colchão". "telhado" e todos os outros tokens são descartados.

**Passo 4: Reescale as probabilidades para que voltem a somar 100%.**

Os quatro tokens somam 90%. Então, calculamos cada um como uma fração desses 90%.

| Token | Nova Probabilidade |
| --- | --- |
| tapete | 40 / 90 = 44,4% |
| chão | 25 / 90 = 27,8% |
| sofá | 15 / 90 = 16,7% |
| colchão | 10 / 90 = 11,1% |

**Passo 5: Escolha um token aleatoriamente com base nas novas probabilidades.**

É assim que o Top-p Sampling funciona.

Agora, vamos ver como o mesmo `p = 0,9` lida com as duas situações em que o Top-k teve dificuldades.

**Situação 1: "A capital da França é"**

| Token | Probabilidade | Total Acumulado |
| --- | --- | --- |
| Paris | 95% | 95% |

"Paris" sozinho já ultrapassa 90%. Portanto, mantemos apenas "Paris". Os tokens fracos "a" e "uma" são descartados. O grupo tem apenas um token.

**Situação 2: "Minha cor favorita é"**

| Token | Probabilidade | Total Acumulado |
| --- | --- | --- |
| azul | 12% | 12% |
| vermelho | 11% | 23% |
| verde | 11% | 34% |
| preto | 10% | 44% |
| roxo | 10% | 54% |
| amarelo | 9% | 63% |
| branco | 9% | 72% |
| rosa | 8% | 80% |

Esses oito tokens chegam apenas a 80%. Assim, continuamos avançando pelos tokens abaixo de "rosa" até que o total alcance 90%. O grupo tem muitos tokens. Todas as cores boas permanecem na lista.

Portanto, o mesmo `p = 0,9` resultou em um único token na Situação 1 e em muitos tokens na Situação 2. O tamanho do grupo se adaptou automaticamente ao nível de confiança do LLM. Todos os problemas foram resolvidos.

Vamos ver o código do Top-p Sampling abaixo:

```python
import torch

def top_p_sampling(logits, p):
    probs = torch.softmax(logits, dim=-1)
    sorted_probs, sorted_indices = torch.sort(probs, descending=True)
    cumulative = torch.cumsum(sorted_probs, dim=-1)
    before = cumulative - sorted_probs
    sorted_probs[before >= p] = 0.0
    sorted_probs = sorted_probs / sorted_probs.sum()
    chosen = torch.multinomial(sorted_probs, num_samples=1)
    return sorted_indices[chosen]
```

Aqui temos:

- `torch.softmax` converte todas as pontuações em probabilidades.
- `torch.sort` coloca as probabilidades em ordem da maior para a menor.
- `torch.cumsum` calcula o total acumulado, exatamente como a coluna "Total Acumulado" na nossa tabela.
- `before` é o total acumulado sem o token atual. Se esse total já tiver atingido `p`, o token atual não é necessário, então definimos sua probabilidade como zero. Isso mantém o token que faz o total alcançar `p` e remove tudo o que vem depois dele.
- Dividimos pela soma para reescalar as probabilidades mantidas. Essa é a renormalização.
- `torch.multinomial` executa o sorteio e escolhe um token.
- Por fim, retornamos a posição do token escolhido no vocabulário.

Isso foi tudo sobre o Top-p Sampling. Agora, vamos comparar os dois métodos.

## Top-k vs Top-p Sampling

Vamos tabular as diferenças entre Top-k e Top-p Sampling para facilitar o entendimento e ajudar você a decidir qual usar de acordo com o seu caso de uso.

| | Top-k Sampling | Top-p Sampling |
| --- | --- | --- |
| O que fixamos | O número de tokens a manter | A probabilidade total a cobrir |
| Tamanho do grupo mantido | Sempre exatamente `k` | Muda a cada token |
| Quando o LLM tem muita certeza | Ainda mantém `k` tokens, alguns deles fracos | Mantém pouquíssimos tokens, às vezes apenas um |
| Quando o LLM está incerto | Ainda mantém apenas `k` tokens, cortando boas opções | Mantém muitos tokens |
| Outro nome | Não possui outro nome | Nucleus Sampling |
| Valores comuns | 10 a 50 | 0,9 a 0,95 |
| Trabalho necessário | Menor, apenas encontra os `k` principais | Maior, ordena tudo e calcula a soma acumulada |

Se você deseja dominar Fundamentos de LLMs, Engenharia de Inferência de LLMs e Prompt Engineering em profundidade, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como Top-k e Top-p funcionam com a Temperatura

Muitos de vocês já devem conhecer a **[Temperatura](/blog/temperatura-em-llms-como-funciona)**. A temperatura é outra configuração que controla quão aleatória é a saída de um LLM.

A temperatura divide todas as pontuações pelo valor da temperatura antes que elas sejam convertidas em probabilidades. Uma temperatura baixa, como `0.2`, torna o token principal ainda mais provável, deixando as probabilidades mais concentradas (afiadas). Isso significa que um token se destaca claramente. Uma temperatura alta, como `1.5`, aproxima todos os tokens uns dos outros, deixando as probabilidades mais achatadas. Isso significa que muitos tokens parecem quase igualmente prováveis.

Top-k e Top-p não mudam o formato das probabilidades. Eles apenas cortam a lista.

Portanto, eles exercem papéis diferentes:

- A temperatura decide quão concentradas ou achatadas são as probabilidades.
- Top-k e Top-p decidem quantos tokens permanecem na lista.

Agora vem a pergunta: podemos usar os três juntos? Sim, podemos. Dentro do LLM, eles costumam ser aplicados na seguinte ordem:

Pontuações -> Temperatura -> Top-k -> Top-p -> Converter em probabilidades -> Escolher um token

Primeiro, a temperatura remodela as pontuações. Depois, o Top-k corta a lista para `k` tokens. Em seguida, o Top-p corta ainda mais, se necessário. Por fim, fazemos o sorteio com o que restou. Muitas ferramentas definem `k = 50` e `p = 0.95` por padrão.

Quando chamamos uma API de LLM, passamos esses valores como parâmetros chamados `top_k`, `top_p` e `temperature` junto com nosso prompt. Não precisamos escrever o código de amostragem por conta própria. O código que vimos acima é o que roda por trás dessas configurações.

**Nota:** Se definirmos `k` com um número muito grande ou `p` igual a `1.0`, esse filtro não faz nada e voltamos a ter a Amostragem Pura (*Pure Sampling*). Se definirmos `k = 1` ou `p` muito próximo de `0`, apenas o token principal sobrevive e voltamos ao *Greedy Decoding*. Portanto, *Greedy Decoding* e *Pure Sampling* são apenas os dois extremos da mesma ideia. Top-k e Top-p nos permitem escolher qualquer ponto intermediário.

## Quando usar cada um

- Para tarefas em que a resposta precisa ser correta — como responder a uma pergunta factual, escrever código ou resumir um documento — queremos menos aleatoriedade. Use um `k` pequeno, como 10, ou um `p` como 0,9, junto com uma temperatura baixa. O LLM não deve arriscar nesses casos.
- Para tarefas criativas — como escrever uma história ou um poema — queremos mais variedade. Use um `k` maior, como 50, ou um `p` como 0,95, junto com uma temperatura um pouco mais alta.
- Quando não tivermos certeza, o Top-p é o padrão mais seguro porque se adapta automaticamente a cada token. É por isso que quase toda API de LLM expõe o Top-p como configuração, enquanto o Top-k nem sempre está disponível.

Agora você já deve ter compreendido bem como funcionam o Top-k e o Top-p Sampling.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Perguntas Frequentes

### Podemos usar Top-k e Top-p juntos?

Sim. Dentro do LLM, eles geralmente são aplicados em ordem: a temperatura remodela as pontuações, o Top-k corta a lista para `k` tokens e, em seguida, o Top-p corta ainda mais, se necessário. Por fim, um token é escolhido entre os que restaram. Muitas ferramentas definem `k = 50` e `p = 0.95` por padrão.

### O que acontece se definirmos `top_p` como `1.0`?

O filtro Top-p não faz nada e voltamos à Amostragem Pura (*Pure Sampling*). O mesmo acontece quando definimos `k` com um número muito grande. No outro extremo, se definirmos `k = 1` ou `p` muito próximo de `0`, apenas o token principal sobrevive e voltamos ao *Greedy Decoding*.

### O Top-p é melhor que o Top-k?

O Top-p é o padrão mais seguro quando não temos certeza, porque se adapta a cada token. Ele mantém pouquíssimos tokens quando o LLM está seguro e muitos tokens quando o LLM está incerto. É por isso que quase toda API de LLM expõe o Top-p como configuração, enquanto o Top-k nem sempre está disponível. O Top-k exige menos trabalho computacional, pois apenas encontra os `k` maiores valores.

### O Top-p é a mesma coisa que temperatura?

Não. A temperatura decide quão concentradas ou achatadas são as probabilidades ao dividir as pontuações antes de convertê-las em probabilidades. Top-k e Top-p não alteram o formato das probabilidades; eles apenas decidem quantos tokens permanecem na lista.

### Precisamos escrever código de Top-k ou Top-p ao usar uma API de LLM?

Não. Quando chamamos uma API de LLM, passamos configurações chamadas `top_k`, `top_p` e `temperature` junto com o nosso prompt. O código de amostragem roda internamente por trás dessas configurações, então não precisamos implementá-lo por conta própria.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-do-top-k-and-top-p-sampling-work).
