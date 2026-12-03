---
title: "Similaridade de Cosseno: como funciona o cálculo entre vetores"
description: "A Similaridade de Cosseno mede quão similares duas coisas são observando o ângulo entre seus vetores, retornando um número entre -1 e 1."
slug: similaridade-de-cosseno-embeddings
author: Matheus Costa
categories: "LLMs & IA"
image: /assets/images/posts/2026/12/fde/cosine-similarity.webp
imageCaption: "Representação visual da Similaridade de Cosseno medindo o ângulo entre vetores em espaço multidimensional"
comments: true
---

A Similaridade de Cosseno (*Cosine Similarity*) é uma forma de medir o quão semelhantes duas coisas são observando o ângulo entre seus vetores, retornando um número entre -1 e 1.

Neste artigo, vamos aprender como a Similaridade de Cosseno funciona. Também veremos o que é um vetor, como o ângulo entre dois vetores mede sua similaridade, a fórmula com um passo a passo numérico detalhado, por que usamos o ângulo e não a distância, onde ela é aplicada no mundo real e como ela difere da Distância Euclidiana.

Vamos abordar os seguintes tópicos:

- O que é Similaridade de Cosseno?
- O que é um vetor?
- A ideia de direção e ângulo
- De onde vem a palavra "Cosseno"?
- A fórmula da Similaridade de Cosseno
- Passo a passo numérico detalhado
- Similaridade de Cosseno em código
- Por que usamos o ângulo e não a distância
- Onde a Similaridade de Cosseno é usada
- Similaridade de Cosseno vs. Distância Euclidiana

## O que é Similaridade de Cosseno?

**A Similaridade de Cosseno é uma forma de medir o quão semelhantes duas coisas são observando o ângulo entre elas.**

Em palavras simples, ela nos fornece um único número que indica se dois elementos apontam para a mesma direção ou para direções diferentes.

Esse número está sempre entre `-1` e `1`.

- Quando o número está próximo de `1`, os dois elementos são muito semelhantes.
- Quando o número está próximo de `0`, os dois elementos não têm relação entre si.
- Quando o número está próximo de `-1`, os dois elementos são opostos.

## O que é um vetor?

Para comparar coisas usando números, primeiro transformamos cada item em um **vetor**.

Um vetor nada mais é do que uma lista de números.

Digamos que queremos descrever uma fruta usando duas características (*features*): doçura e formato arredondado. Podemos representar uma fruta como uma lista de dois números.

- Uma maçã poderia ser `[8, 9]`, o que significa que a doçura é 8 e o formato arredondado é 9.
- Um limão poderia ser `[3, 8]`, o que significa que a doçura é 3 e o formato arredondado é 8.

Aqui, cada número na lista é chamado de característica (*feature*). A maçã agora é um vetor `[8, 9]`. O limão agora é um vetor `[3, 8]`.

No mundo real, um vetor pode ter centenas ou milhares de números. Para facilitar o entendimento, usaremos vetores pequenos com apenas dois ou três números.

## A ideia de direção e ângulo

Agora, vamos entender o conceito de direção e ângulo.

Imagine que desenhamos um gráfico com duas linhas: uma indo para a direita e outra subindo. A linha que vai para a direita representa a doçura. A linha que sobe representa o formato arredondado.

Em seguida, posicionamos nossa maçã `[8, 9]` nesse gráfico. Começamos no canto inferior esquerdo e andamos 8 passos para a direita e 9 passos para cima. Depois, desenhamos uma seta partindo da origem até esse ponto.

Essa seta é a direção da maçã.

Fazemos o mesmo para o limão `[3, 8]`. Andamos 3 passos para a direita e 8 passos para cima, e então desenhamos outra seta.

Agora temos duas setas. O **ângulo** é a abertura entre essas duas setas.

Vamos visualizar isso abaixo:

```text
arredondamento
   ^
 9 |                * maçã [8, 9]
 8 |      * limão [3, 8]
   |
   |
   |
   +-------------------------> doçura
   0      3         8
```

Aqui podemos ver os dois pontos. A seta do limão vai da origem `0` até o ponto `[3, 8]`, e a seta da maçã vai da origem `0` até o ponto `[8, 9]`. A pequena abertura entre essas duas setas é o ângulo que a Similaridade de Cosseno mede.

- Quando duas setas apontam quase para a mesma direção, o ângulo entre elas é pequeno.
- Quando duas setas apontam para direções muito diferentes, o ângulo entre elas é grande.

A Similaridade de Cosseno analisa esse ângulo para decidir o quão semelhantes os dois itens são.

Um ângulo pequeno significa que os itens são semelhantes. Um ângulo grande significa que os itens são diferentes.

## De onde vem a palavra "Cosseno"?

Surge então a pergunta: por que chamamos de Similaridade de Cosseno e não de Similaridade de Ângulo?

O motivo é que não usamos o ângulo diretamente. Usamos o cosseno desse ângulo.

O **cosseno** é uma função matemática simples que recebe um ângulo e devolve um número entre `-1` e `1`.

O cosseno nos entrega exatamente os valores de que precisamos:

- Quando o ângulo é de `0` grau, o que significa que as setas apontam exatamente para a mesma direção, o cosseno é `1`.
- Quando o ângulo é de `90` graus, o que significa que as setas formam um ângulo reto e não têm relação entre si, o cosseno é `0`.
- Quando o ângulo é de `180` graus, o que significa que as setas apontam em direções exatamente opostas, o cosseno é `-1`.

Portanto, o cosseno transforma o ângulo em uma pontuação limpa de similaridade. Uma pontuação de `1` significa máxima similaridade, e uma pontuação de `-1` significa máxima oposição.

Podemos ilustrar esses três casos da seguinte maneira:

```text
ângulo de 0 grau        ângulo de 90 graus      ângulo de 180 graus

  A B                     A
  | |                     |                     B <--- ---> A
  ↓ ↓                     |
                          +----> B

cosseno = 1             cosseno = 0             cosseno = -1
mais similares          sem relação             mais opostos
```

Aqui podemos observar que, conforme o ângulo aumenta de `0` grau para `90` graus e depois para `180` graus, o valor do cosseno cai suavemente de `1` para `0` e, por fim, para `-1`.

É por isso que damos o nome de Similaridade de Cosseno.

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## A fórmula da Similaridade de Cosseno

Agora, vamos conhecer a fórmula.

A Similaridade de Cosseno entre dois vetores `A` e `B` é calculada da seguinte forma:

**Similaridade de Cosseno = (A · B) / (|A| * |B|)**

Essa fórmula tem duas partes: o numerador (parte de cima) e o denominador (parte de baixo). Vamos entender cada uma delas.

**A parte de cima: A · B**

Isso é chamado de **produto escalar** (*dot product*) dos dois vetores.

O produto escalar significa multiplicar os números correspondentes de ambos os vetores e, em seguida, somar os resultados.

Digamos que `A` seja `[a1, a2]` e `B` seja `[b1, b2]`. Então, o produto escalar é calculado assim:

**A · B = (a1 * b1) + (a2 * b2)**

Aqui, multiplicamos o primeiro número de `A` pelo primeiro número de `B`, depois multiplicamos o segundo número de `A` pelo segundo número de `B` e, finalmente, somamos ambos os resultados.

**A parte de baixo: |A| * |B|**

O símbolo `|A|` é chamado de **magnitude** (ou norma) do vetor `A`.

A magnitude é o comprimento da seta que desenhamos anteriormente.

Calculamos a magnitude elevando cada número ao quadrado, somando-os e extraindo a raiz quadrada. Para `A = [a1, a2]`, a magnitude é calculada assim:

**|A| = raiz_quadrada(a1^2 + a2^2)**

Logo, a parte de baixo é apenas o comprimento da seta `A` multiplicado pelo comprimento da seta `B`.

A fórmula completa divide o produto escalar pelo produto dos dois comprimentos. Essa divisão remove o efeito do comprimento e mantém apenas a direção. Veremos em breve por que isso é tão importante.

Agora, vamos voltar ao nosso tema.

## Passo a passo numérico detalhado

A melhor maneira de aprender isso é por meio de um exemplo prático.

Digamos que temos dois vetores:

- `A = [8, 9]`
- `B = [3, 8]`

Vamos calcular a Similaridade de Cosseno passo a passo.

**Passo 1:** Calcular o produto escalar `A · B`.

```text
A · B = (8 x 3) + (9 x 8)
      = 24 + 72
      = 96
```

Aqui, multiplicamos 8 por 3 para obter 24, depois multiplicamos 9 por 8 para obter 72 e somamos ambos para chegar a 96.

**Passo 2:** Calcular a magnitude de `A`.

```text
|A| = raiz quadrada de (8^2 + 9^2)
    = raiz quadrada de (64 + 81)
    = raiz quadrada de 145
    = 12,04
```

Elevamos 8 ao quadrado para obter 64, elevamos 9 ao quadrado para obter 81, somamos para chegar a 145 e extraímos a raiz quadrada, obtendo 12,04.

**Passo 3:** Calcular a magnitude de `B`.

```text
|B| = raiz quadrada de (3^2 + 8^2)
    = raiz quadrada de (9 + 64)
    = raiz quadrada de 73
    = 8,54
```

Repetimos os mesmos passos para `B` e obtivemos 8,54.

**Passo 4:** Substituir tudo na fórmula.

```text
Similaridade de Cosseno = 96 / (12,04 x 8,54)
                        = 96 / 102,82
                        = 0,93
```

O resultado é `0,93`. Esse número está bem próximo de `1`.

Portanto, a maçã e o limão são bastante semelhantes em nosso exemplo, já que ambos são frutas arredondadas com algum grau de doçura.

É assim que calculamos a Similaridade de Cosseno manualmente.

## Similaridade de Cosseno em código

Agora, vamos ver o mesmo cálculo em código. Vamos escrevê-lo em Python por ser simples de ler.

Podemos escrever o código da seguinte maneira:

```python
import math

def cosine_similarity(a, b):
    dot_product = 0
    for i in range(len(a)):
        dot_product += a[i] * b[i]

    magnitude_a = math.sqrt(sum(x * x for x in a))
    magnitude_b = math.sqrt(sum(y * y for y in b))

    return dot_product / (magnitude_a * magnitude_b)

vector_a = [8, 9]
vector_b = [3, 8]

result = cosine_similarity(vector_a, vector_b)
print(result)
```

Veja o que o código faz:

- Primeiro, calculamos `dot_product` multiplicando os números correspondentes e somando-os.
- Em seguida, calculamos `magnitude_a` e `magnitude_b` elevando cada número ao quadrado, somando-os e extraindo a raiz quadrada.
- Por fim, dividimos o produto escalar pelo produto das duas magnitudes.

Isso imprimirá o seguinte resultado:

```text
0.9330948702273482
```

Funciona perfeitamente. O código nos entrega o mesmo `0,93` que calculamos à mão.

**Mantenha-se atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Por que usamos o ângulo e não a distância

A próxima grande pergunta é: por que nos importamos com o ângulo e não com a distância direta entre os dois pontos?

Vamos entender isso com um exemplo simples.

Suponha que temos dois documentos sobre carros.

- O Documento A é uma nota curta que menciona "carro" 1 vez e "motor" 1 vez, portanto seu vetor é `[1, 1]`.
- O Documento B é um artigo longo que menciona "carro" 10 vezes e "motor" 10 vezes, portanto seu vetor é `[10, 10]`.

Ambos os documentos falam exatamente sobre o mesmo assunto e na mesma proporção. Apenas o tamanho do texto é diferente.

Se medirmos a distância direta entre `[1, 1]` e `[10, 10]`, a distância será grande, fazendo parecer que eles são muito diferentes. Mas isso está errado, pois ambos tratam da mesma coisa.

No entanto, ambos os vetores apontam exatamente para a mesma direção. O ângulo entre eles é `0`. Assim, a Similaridade de Cosseno é `1`, o que significa que eles são perfeitamente similares.

Podemos visualizar isso abaixo:

```text
motor
   ^
10 |                   * B [10, 10]
   |                 .
   |               .
   |             .
   |           .
   |         .
   |       .
   |     .
   |   .
 1 | * A [1, 1]
   +----------------------> carro
   0 1                 10
```

Aqui vemos que a seta `A` é curta e a seta `B` é longa, mas ambas estão exatamente sobre a mesma linha, de modo que o ângulo entre elas é `0`. A distância direta entre as pontas das duas setas é grande, mas a direção é idêntica — e é por isso que a Similaridade de Cosseno atribui a elas uma pontuação de `1`.

Portanto, a Similaridade de Cosseno ignora o tamanho e observa apenas a direção. É por esse motivo que ela funciona tão bem para textos, onde um documento longo e um documento curto ainda podem abordar exatamente o mesmo tema. Temos um artigo detalhado sobre [Busca Semântica](/blog/busca-semantica-como-funciona) que explica passo a passo como essa ideia viabiliza buscas por significado.

## Onde a Similaridade de Cosseno é usada

Agora, vamos ver onde aplicamos a Similaridade de Cosseno no mundo real.

- **Mecanismos de busca:** para encontrar documentos que correspondam ao que digitamos.
- **[Sistemas de recomendação](https://outcomeschool.com/blog/recommendation-system):** para sugerir filmes ou produtos semelhantes ao que já gostamos.
- **Chatbots e assistentes de IA:** para localizar a resposta mais relevante para a nossa pergunta.
- **Verificadores de plágio:** para identificar documentos muito parecidos entre si.
- **Busca por embeddings em aplicações de LLM:** o texto é convertido em vetores chamados [embeddings](/blog/o-que-sao-embeddings), e a Similaridade de Cosseno é usada para descobrir quais trechos de texto são mais próximos em significado.

Para aprender Embeddings, Vector Databases e RAG em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Similaridade de Cosseno vs. Distância Euclidiana

Existe outra maneira popular de comparar vetores chamada **Distância Euclidiana** (*Euclidean Distance*).

A Distância Euclidiana é a distância em linha reta entre dois pontos. Ela mede o quão distantes estão as pontas das duas setas, e não o ângulo entre elas.

Veja na tabela abaixo as diferenças entre Similaridade de Cosseno e Distância Euclidiana para facilitar o entendimento.

| Aspecto | Similaridade de Cosseno | Distância Euclidiana |
| --- | --- | --- |
| O que mede | O ângulo entre dois vetores | A distância em linha reta entre dois pontos |
| Considera o tamanho | Não, ignora o comprimento do vetor | Sim, o comprimento afeta o resultado |
| Intervalo de valores | Entre `-1` e `1` | De `0` até um número grande |
| Valor maior significa | Mais similares | Mais distantes, ou seja, menos similares |
| Melhor caso de uso | Textos e dados de alta dimensionalidade | Quando o tamanho real e a distância importam |

Como podemos notar, ambas medem similaridade de maneiras diferentes. Escolhemos uma ou outra com base no nosso caso de uso.

Quando o tamanho do vetor não importa e apenas a direção é relevante, usamos a Similaridade de Cosseno. Quando a distância real importa, usamos a Distância Euclidiana.

Temos um artigo detalhado sobre [como funciona um Banco de Dados Vetorial (Vector Database)](/blog/banco-de-dados-vetorial-vector-database) que compara Similaridade de Cosseno, produto escalar e Distância Euclidiana em profundidade.

Agora compreendemos completamente como a Similaridade de Cosseno funciona.

## Perguntas Frequentes

### A Similaridade de Cosseno pode ser negativa?

Sim. A Similaridade de Cosseno está sempre entre -1 e 1, portanto pode assumir valores negativos. Uma pontuação negativa significa que os dois vetores apontam em direções diferentes, e uma pontuação de -1 indica que eles apontam em direções exatamente opostas, o que significa que os dois itens são opostos.

### O que significa uma Similaridade de Cosseno igual a 0?

Uma Similaridade de Cosseno igual a 0 significa que os dois itens não têm relação entre si. Isso acontece quando o ângulo entre os dois vetores é de 90 graus, formando um ângulo reto entre as setas. Uma pontuação próxima de 1 indica similaridade, enquanto uma pontuação próxima de -1 indica oposição.

### Qual é a diferença entre produto escalar e Similaridade de Cosseno?

O produto escalar (*dot product*) é apenas a parte superior da fórmula da Similaridade de Cosseno: multiplicamos os números correspondentes de ambos os vetores e somamos os resultados. A Similaridade de Cosseno divide esse produto escalar pelo produto dos comprimentos dos dois vetores, o que elimina o efeito do comprimento e mantém apenas a direção.

### A Similaridade de Cosseno funciona para vetores com milhares de números?

Sim. No mundo real, um vetor pode conter centenas ou milhares de números, e a fórmula permanece exatamente a mesma. Multiplicamos os números correspondentes e os somamos para obter o produto escalar, e elevamos cada número ao quadrado, somamos tudo e extraímos a raiz quadrada para calcular cada magnitude.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/cosine-similarity).
