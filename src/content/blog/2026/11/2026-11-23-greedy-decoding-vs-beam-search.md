---
title: "Greedy Decoding vs Beam Search: diferenças na geração de texto em LLMs"
description: "Entenda como Greedy Decoding e Beam Search diferem na geração de texto em LLMs, com exemplos passo a passo, código em Python e quando usar cada técnica."
slug: greedy-decoding-vs-beam-search
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/greedy-decoding-vs-beam-search.webp
imageCaption: "Comparação visual entre Greedy Decoding e Beam Search na escolha de tokens durante a geração de texto em LLMs"
comments: true
---

Greedy Decoding e Beam Search diferem em quantos caminhos eles mantêm vivos enquanto um LLM escreve texto. O Greedy Decoding sempre escolhe a única melhor próxima palavra e nunca olha para trás, enquanto o Beam Search mantém algumas das melhores opções de frase vivas a cada passo e escolhe a melhor frase completa no final.

Neste artigo, vamos aprender como Greedy Decoding e Beam Search diferem. Também veremos o que significa decoding, como o Greedy Decoding funciona passo a passo, onde ele falha, como o Beam Search corrige essa falha mantendo múltiplas opções, o custo e os problemas do Beam Search e quando usar cada um.

Vamos abordar os seguintes tópicos:

- Como um LLM escreve texto?
- O que é decoding?
- O que é Greedy Decoding?
- O problema do Greedy Decoding
- O que é Beam Search?
- Como o Beam Search funciona passo a passo?
- Greedy Decoding vs Beam Search no mesmo exemplo
- Greedy Decoding e Beam Search em código
- Dois detalhes práticos do Beam Search
- Os problemas do Beam Search
- Greedy Decoding vs Beam Search
- Quando usar cada um

## Como um LLM escreve texto?

Antes de mergulhar em Greedy Decoding e Beam Search, precisamos saber [como um LLM escreve texto](/blog/como-funciona-llm-large-language-model).

Um LLM (Large Language Model) escreve texto uma pequena parte por vez. Essas pequenas partes são chamadas de **[tokens](/blog/tokenizacao-em-llms)**. Para facilitar o entendimento, podemos pensar em um token como uma palavra.

A cada passo, o LLM observa todas as palavras escritas até o momento e atribui uma **probabilidade** a cada palavra que conhece. Um número maior significa mais provável.

Digamos que o texto até agora seja "The". O LLM atribui probabilidades como abaixo:

```text
Texto até agora: "The"

Próxima palavra    Probabilidade
nice               0.5
dog                0.4
car                0.1
```

Aqui, o LLM considera que "nice" é a próxima palavra mais provável, "dog" também é bastante provável e "car" é menos provável.

Então, uma palavra é escolhida e adicionada ao texto. Agora o texto se torna, por exemplo, "The nice". O LLM novamente calcula as probabilidades para a próxima palavra. Isso se repete até que o texto esteja completo.

Portanto, um LLM não escreve a frase inteira de uma vez. Ele escreve palavra por palavra. Temos um artigo detalhado sobre [Modelos Autorregressivos](/blog/modelos-autorregressivos-ia) que explica isso em profundidade.

## O que é decoding?

Agora, a pergunta é: a cada passo, qual palavra nós escolhemos?

O LLM apenas nos fornece probabilidades. Ele não escolhe a palavra. Precisamos de uma regra que selecione uma palavra a partir dessas probabilidades.

**Decoding é a regra que decide qual próxima palavra escolher a partir das probabilidades fornecidas pelo LLM, passo após passo, até que o texto esteja completo.**

Existem muitas regras de decoding. Neste artigo, vamos focar nas duas regras clássicas: Greedy Decoding e Beam Search.

Antes de começar, mais uma ideia importante. A **pontuação (score) de uma frase completa** é encontrada multiplicando-se as probabilidades de todas as suas palavras:

**Pontuação de "The nice woman" = P(nice) * P(woman após "The nice")**

Aqui, `P` significa probabilidade. Uma pontuação mais alta significa que o LLM acredita que a frase inteira é mais provável. Nosso objetivo é encontrar uma frase com uma pontuação total alta.

Agora, vamos aprender nossa primeira regra.

## O que é Greedy Decoding?

**Greedy Decoding é uma regra de decoding que sempre escolhe a palavra com a maior probabilidade em cada passo.**

O nome vem da palavra **greedy** (ganancioso/guloso). Uma pessoa gananciosa pega o que parece melhor agora, sem pensar no que vem depois. O Greedy Decoding faz exatamente isso.

Suponha que estamos dirigindo até uma cidade e, em cada cruzamento, simplesmente pegamos a estrada que parece mais larga. Nunca consultamos um mapa. Nunca pensamos: "Esta estrada é larga agora, mas para onde ela vai me levar depois?". Muitas vezes, isso funciona bem. Mas, às vezes, uma estrada larga leva a um congestionamento, enquanto uma estrada menor nos teria levado à cidade muito mais rápido.

O Greedy Decoding funciona da mesma maneira. Em cada passo, ele pega a estrada mais larga, ou seja, a palavra com a maior probabilidade.

Vamos ver isso no nosso exemplo. Vamos adicionar 2 palavras após "The".

**Passo 1:** O texto é "The". As probabilidades são:

```text
nice  0.5   <- maior, escolhe esta
dog   0.4
car   0.1
```

O Greedy Decoding escolhe "nice". O texto se torna "The nice".

**Passo 2:** O texto é "The nice". As probabilidades são:

```text
woman  0.4   <- maior, escolhe esta
house  0.3
guy    0.3
```

O Greedy Decoding escolhe "woman". O texto se torna "The nice woman".

A pontuação desta frase é:

```text
0.5 * 0.4 = 0.20
```

É assim que o Greedy Decoding funciona. Ele é muito simples e muito rápido, porque a cada passo faz apenas uma coisa: escolher a palavra do topo.

Para aprender Fundamentos de LLMs e Funcionamento Interno de LLMs, incluindo como um LLM escolhe cada próximo token, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O problema do Greedy Decoding

Vamos ver o que teria acontecido se tivéssemos escolhido "dog" no Passo 1, mesmo sendo apenas a segunda melhor opção.

```text
Texto até agora: "The dog"

Próxima palavra    Probabilidade
has                0.9
runs               0.05
and                0.05
```

Depois de "The dog", o LLM está muito confiante de que a próxima palavra é "has". Portanto, a frase "The dog has" tem a pontuação:

```text
0.4 * 0.9 = 0.36
```

Vamos comparar:

```text
"The nice woman"  -> 0.5 * 0.4 = 0.20   (escolhida pelo Greedy Decoding)
"The dog has"     -> 0.4 * 0.9 = 0.36   (perdida pelo Greedy Decoding)
```

Aqui, podemos ver que "The dog has" é uma frase melhor segundo o próprio LLM. Sua pontuação é 0.36, que é quase o dobro de 0.20. Mas o Greedy Decoding deixou essa opção passar, porque "dog" não era a palavra número um no Passo 1.

O principal problema do Greedy Decoding é este: **uma palavra que parece melhor agora pode levar a uma frase pior depois, e uma palavra que parece ser a segunda melhor agora pode levar a uma frase melhor depois.** O Greedy Decoding nunca volta atrás para corrigir uma escolha inicial.

Então, como podemos resolver isso? Uma ideia seria verificar todas as frases possíveis. Mas isso é impossível. Se o LLM conhece 50.000 tokens e queremos uma frase de 10 tokens, o número de frases possíveis é 50.000 multiplicado por si mesmo 10 vezes. Nenhum computador consegue verificar todas elas.

Precisamos de um meio-termo. Não apenas um caminho como o Greedy Decoding, e nem todos os caminhos. É aqui que o Beam Search entra em cena.

## O que é Beam Search?

Isso foi tudo sobre Greedy Decoding. Agora é hora de aprender sobre Beam Search.

**Beam Search é uma regra de decoding que mantém as melhores frases parciais a cada passo, em vez de apenas uma. No final, ele escolhe a frase completa com a maior pontuação total.**

O número de frases que ele mantém a cada passo é chamado de **beam width** (largura do feixe). Digamos que a beam width seja 2. Então, o Beam Search sempre mantém vivas as 2 melhores frases parciais.

O nome vem de um **feixe (beam)** de luz, como o de uma lanterna. Uma lanterna não ilumina todo o quarto escuro. Ela ilumina apenas uma faixa estreita à nossa frente. O Beam Search faz o mesmo. Ele não explora todas as frases possíveis. Ele explora apenas um conjunto estreito das opções mais promissoras.

**Nota:** O Beam Search com uma beam width igual a 1 é exatamente igual ao Greedy Decoding. Ele mantém apenas uma frase, o que significa que sempre escolhe a palavra com maior probabilidade.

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

## Como o Beam Search funciona passo a passo?

Vamos usar o mesmo exemplo com uma beam width igual a 2.

**Passo 1:** Comece com "The". Observe todas as próximas palavras possíveis e mantenha as 2 melhores.

```text
Candidatos:
"The nice"   0.5      <- mantém
"The dog"    0.4      <- mantém
"The car"    0.1      <- descarta
```

Agora, temos 2 frases parciais vivas: "The nice" e "The dog".

**Passo 2:** Expanda cada frase viva com cada próxima palavra possível e calcule a pontuação de cada nova frase.

```text
A partir de "The nice" (0.5):
"The nice woman"   0.5 * 0.4  = 0.20
"The nice house"   0.5 * 0.3  = 0.15
"The nice guy"     0.5 * 0.3  = 0.15

A partir de "The dog" (0.4):
"The dog has"      0.4 * 0.9  = 0.36
"The dog runs"     0.4 * 0.05 = 0.02
"The dog and"      0.4 * 0.05 = 0.02
```

Agora, juntamos todos os 6 candidatos e mantemos apenas os 2 melhores:

```text
"The dog has"      0.36   <- mantém
"The nice woman"   0.20   <- mantém
outros                    <- descarta
```

**Passo 3:** Chegamos ao final do nosso exemplo. A melhor frase completa é "The dog has" com uma pontuação de 0.36.

Aqui, podemos ver que o Beam Search encontrou a frase melhor que o Greedy Decoding deixou passar. No Passo 1, o Beam Search não descartou "dog" só porque ficou em segundo lugar. Ele a manteve viva e, no Passo 2, "dog" provou ser o melhor caminho.

Podemos desenhar isso como abaixo:

```text
                        The
            /            |            \
   nice (0.5)        dog (0.4)      car (0.1)
  /     |    \     /     |     \    (descartado)
woman house guy   has   runs  and
0.20  0.15  0.15  0.36  0.02  0.02

Greedy escolhe:    The -> nice -> woman  = 0.20
Beam (2) escolhe:  The -> dog -> has     = 0.36
```

É assim que o Beam Search funciona. A cada passo, ele expande todas as frases vivas, calcula suas pontuações e mantém apenas as poucas melhores.

Em um LLM real, o número de candidatos em cada passo é muito maior. Se a beam width for 5 e o LLM conhecer 50.000 tokens, existem 5 * 50.000 = 250.000 candidatos em cada passo. Mesmo assim, o Beam Search mantém apenas os 5 melhores. É isso que o torna prático, enquanto verificar todas as frases possíveis é inviável.

## Greedy Decoding vs Beam Search no mesmo exemplo

Vamos colocar ambos os resultados lado a lado:

```text
Regra                      Frase             Pontuação
Greedy Decoding            The nice woman    0.20
Beam Search (largura 2)    The dog has       0.36
```

Aqui, o Beam Search entrega uma frase que o próprio LLM considera quase duas vezes mais provável.

Mas isso não significa que o Beam Search sempre vence. Às vezes, o caminho guloso já é o melhor caminho. Nesse caso, ambos dão a mesma resposta, e o Beam Search faz trabalho extra. O Beam Search também não garante encontrar a melhor frase absoluta. Ele analisa apenas alguns caminhos, então também pode perder uma ótima frase que estava escondida fora do feixe. Ele é apenas melhor em evitar os erros de visão curta do Greedy Decoding.

## Greedy Decoding e Beam Search em código

Agora, vamos ver o código para ambas as regras em Python. Usaremos um pequeno LLM fictício no formato de um dicionário, apenas para fins de entendimento.

```python
next_word_probs = {
    ("The",): {"nice": 0.5, "dog": 0.4, "car": 0.1},
    ("The", "nice"): {"woman": 0.4, "house": 0.3, "guy": 0.3},
    ("The", "dog"): {"has": 0.9, "runs": 0.05, "and": 0.05},
    ("The", "car"): {"is": 0.3, "drives": 0.5, "turns": 0.2},
}
```

Aqui, cada chave é o texto até o momento, e cada valor armazena as probabilidades da próxima palavra. Um LLM real calcula essas probabilidades. Nosso dicionário apenas as armazena.

Agora, vamos escrever o Greedy Decoding como abaixo:

```python
def greedy(start, steps):
    seq, score = start, 1.0
    for _ in range(steps):
        probs = next_word_probs[seq]
        word = max(probs, key=probs.get)
        seq, score = seq + (word,), score * probs[word]
    return seq, score
```

Aqui, temos:

- `seq` armazena as palavras até agora, e `score` armazena a pontuação total, que começa em 1.0.
- Em cada passo, `max(probs, key=probs.get)` encontra a palavra com a maior probabilidade.
- Adicionamos essa palavra à frase e multiplicamos sua probabilidade na pontuação.

Agora, vamos escrever o Beam Search como abaixo:

```python
def beam_search(start, steps, beam_width):
    beams = [(start, 1.0)]
    for _ in range(steps):
        candidates = []
        for seq, score in beams:
            for word, p in next_word_probs[seq].items():
                candidates.append((seq + (word,), score * p))
        candidates.sort(key=lambda c: c[1], reverse=True)
        beams = candidates[:beam_width]
    return beams[0]
```

Aqui, temos:

- `beams` armazena todas as frases vivas com suas pontuações. No início, há apenas uma: "The" com pontuação 1.0.
- Em cada passo, expandimos cada frase viva com cada próxima palavra possível e coletamos todas em `candidates`.
- Depois, ordenamos os candidatos por pontuação, da maior para a menor, e mantemos apenas os `beam_width` melhores.
- No final, `beams[0]` é a frase com a maior pontuação.

Agora, vamos executar ambos:

```python
seq, score = greedy(("The",), steps=2)
print("Greedy:", " ".join(seq), round(score, 2))

seq, score = beam_search(("The",), steps=2, beam_width=2)
print("Beam:  ", " ".join(seq), round(score, 2))
```

Isso imprimirá o seguinte:

```text
Greedy: The nice woman 0.2
Beam:   The dog has 0.36
```

Aqui, podemos ver o mesmo resultado que encontramos à mão. Funciona perfeitamente.

Em projetos reais, não escrevemos isso do zero. Por exemplo, na biblioteca Hugging Face Transformers, podemos escolher a regra usando a função `generate` como abaixo:

```python
output = model.generate(**inputs, max_new_tokens=20, do_sample=False, num_beams=1)

output = model.generate(**inputs, max_new_tokens=20, do_sample=False, num_beams=5)
```

Aqui, `do_sample=False` significa que o modelo não escolhe palavras aleatoriamente. `num_beams=1` ativa o Greedy Decoding, e `num_beams=5` ativa o Beam Search com largura de feixe 5. `max_new_tokens=20` significa que o modelo escreve no máximo 20 novos tokens.

Se quisermos aprofundar em Funcionamento Interno de LLMs e construir um Large Language Model (LLM) do zero, podemos conferir o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Dois detalhes práticos do Beam Search

No uso real, o Beam Search precisa de mais duas ideias para funcionar bem.

**Detalhe 1: Somar logaritmos em vez de multiplicar probabilidades.**

Quando multiplicamos muitas probabilidades, a pontuação fica minúscula muito rapidamente. Por exemplo, se multiplicarmos 0.1 por si mesmo 50 vezes, o primeiro dígito diferente de zero aparece apenas na 50ª casa após a vírgula decimal. Os computadores podem perder precisão com números tão pequenos.

Por isso, na prática, usamos o **logaritmo** de cada probabilidade, chamado de **[log probability](/blog/logprobs-em-llms)**, e os somamos em vez de multiplicá-los. Para fins de entendimento, podemos pensar no logaritmo como uma ferramenta que transforma multiplicação em adição. Somar log probabilities produz exatamente o mesmo ranking que multiplicar probabilidades, sem gerar números minúsculos.

**Detalhe 2: Normalização por comprimento (length normalization).**

Cada nova palavra multiplica a pontuação por um número menor que 1. Logo, frases mais longas sempre recebem pontuações menores. Por causa disso, o Beam Search tende a preferir frases curtas e pode parar cedo demais.

Para corrigir isso, pegamos a log probability total de uma frase e a dividimos pelo seu comprimento, ou pelo seu comprimento elevado a alguma potência. Isso significa que olhamos para a pontuação média por palavra em vez do total. Isso é chamado de **normalização por comprimento (length normalization)**. Ela torna justa a comparação entre frases curtas e longas. No Hugging Face, isso é controlado pelo parâmetro `length_penalty`.

Além disso, uma frase é marcada como concluída quando o LLM produz um token especial de **[fim de sequência (end-of-sequence)](/blog/stop-tokens-em-llms)**, que indica que a frase terminou. Frases concluídas são separadas, e o Beam Search continua com as demais.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Os problemas do Beam Search

O Beam Search é melhor para encontrar frases com pontuação alta. Mas ele traz seus próprios problemas:

- **Mais trabalho:** Com uma beam width de 5, o LLM precisa processar 5 frases a cada passo em vez de 1. Portanto, ele exige mais computação e mais memória, além de ser mais lento.
- **Texto entediante e repetitivo:** O Beam Search escolhe o que o LLM considera mais provável. Porém, o texto mais provável costuma ser seguro, genérico e repetitivo. Humanos nem sempre falam da forma mais previsível. Para escrita aberta, como histórias ou conversas em chat, o Beam Search frequentemente produz texto sem graça e, às vezes, repete a mesma frase diversas vezes.
- **Maior nem sempre é melhor:** Aumentar a beam width encontra frases com pontuações mais altas, mas larguras de feixe muito grandes podem deixar a saída mais curta e sem personalidade. Por isso, larguras pequenas são comuns na prática.

**Nota:** O Greedy Decoding também sofre com repetição, porque sempre escolhe a palavra mais segura. É por isso que assistentes de chat geralmente não usam nenhuma dessas duas técnicas para respostas criativas. Eles usam **[sampling](/blog/top-k-e-top-p-sampling-llms)**, que consiste em escolher a próxima palavra aleatoriamente com base nas probabilidades, para tornar o texto mais natural e variado. Temos um artigo detalhado sobre [como a Temperatura controla a saída de LLMs](/blog/temperatura-em-llms-como-funciona) que explica como o sampling pode ficar mais ou menos aleatório.

## Greedy Decoding vs Beam Search

Vamos tabular as diferenças entre Greedy Decoding e Beam Search para facilitar o entendimento e ajudar você a decidir qual usar de acordo com seu caso de uso.

| Característica | Greedy Decoding | Beam Search |
| --- | --- | --- |
| Caminhos mantidos por passo | 1 | Beam width, por exemplo de 2 a 10 |
| Como escolhe | Palavra do topo a cada passo | Algumas das melhores frases parciais a cada passo |
| Consegue corrigir uma má escolha inicial | Não | Sim, parcialmente |
| Qualidade da pontuação total | Menor | Geralmente maior |
| Velocidade | Mais rápido | Mais lento, mais trabalho por passo |
| Memória | Baixa | Mais alta |
| Saída | Sempre a mesma | Sempre a mesma |
| Uso típico | Respostas rápidas, saídas curtas, tarefas simples | Tradução, resumo, transcrição de fala para texto |
| Ponto fraco | Visão curta, perde frases melhores | Custoso, pode ser genérico e repetitivo |

Aqui, podemos notar que ambas as regras entregam sempre a mesma saída para a mesma entrada. Nenhuma das duas usa aleatoriedade. Regras assim são chamadas de **determinísticas**.

## Quando usar cada um

**Use Greedy Decoding quando:**

- Queremos a resposta mais rápida com o menor custo.
- A tarefa tem uma única resposta correta clara, como extrair uma data, responder uma pergunta factual simples ou fazer uma classificação curta.
- Estamos executando em um dispositivo pequeno com memória limitada.

**Use Beam Search quando:**

- A tarefa precisa de uma saída precisa que siga fielmente a entrada, como traduzir uma frase de inglês para hindi, resumir um artigo ou converter fala em texto.
- Um pequeno erro no início da saída pode estragar todo o resultado.
- Podemos arcar com mais tempo e mais computação.

**Não use nenhum dos dois, e prefira sampling, quando:**

- Queremos texto criativo, natural e variado, como histórias, poemas ou conversas amigáveis.

Agora já entendemos como Greedy Decoding e Beam Search diferem e quando usar cada um.

## Perguntas Frequentes

### Beam Search com beam width igual a 1 é o mesmo que Greedy Decoding?

Sim. O Beam Search com uma beam width de 1 é exatamente igual ao Greedy Decoding. Ele mantém apenas uma frase parcial em cada passo, o que significa que sempre escolhe a palavra com a maior probabilidade. Uma beam width maior mantém mais frases vivas, que é o que permite ao Beam Search corrigir uma má escolha inicial.

### O Beam Search sempre encontra a melhor frase?

Não. O Beam Search não garante encontrar a melhor frase absoluta. Ele analisa apenas alguns caminhos a cada passo, então pode perder uma ótima frase que estava escondida fora do feixe. Ele é melhor em evitar os erros de visão curta do Greedy Decoding, mas não verifica todas as frases possíveis.

### Greedy Decoding e Beam Search são determinísticos?

Sim. Tanto o Greedy Decoding quanto o Beam Search geram exatamente a mesma saída todas as vezes para a mesma entrada, porque nenhum dos dois usa aleatoriedade. Regras como essas são chamadas de determinísticas. O sampling é diferente, pois escolhe a próxima palavra aleatoriamente com base nas probabilidades.

### Por que assistentes de chat não usam Greedy Decoding ou Beam Search para respostas criativas?

Porque ambos tendem a produzir texto seguro, genérico e repetitivo. O Greedy Decoding sempre escolhe a palavra mais segura, e o Beam Search escolhe o que o LLM considera mais provável. Para respostas criativas, assistentes de chat geralmente usam sampling, que seleciona a próxima palavra aleatoriamente com base nas probabilidades, deixando o texto mais natural e variado.

### Como escolhemos Greedy Decoding ou Beam Search no Hugging Face Transformers?

Escolhemos a regra usando a função `generate`. Com `do_sample=False`, definir `num_beams=1` ativa o Greedy Decoding, e definir `num_beams=5` ativa o Beam Search com beam width igual a 5. O parâmetro `length_penalty` controla a normalização por comprimento no Beam Search.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/greedy-decoding-vs-beam-search).
