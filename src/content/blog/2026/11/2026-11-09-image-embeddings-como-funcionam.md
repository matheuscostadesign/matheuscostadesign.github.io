---
title: "Image Embeddings: como funcionam vetores visuais e busca multimodal"
description: "Um image embedding é uma lista de números que representa o significado de uma imagem, permitindo comparar e buscar imagens semelhantes com facilidade."
slug: image-embeddings-como-funcionam
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-do-image-embeddings-work.webp
imageCaption: "Ilustração do processo de transformação de imagens em embeddings vetoriais para comparação e busca multimodal."
comments: true
---

Um *image embedding* (embedding de imagem) é uma lista de números que representa o significado de uma imagem. Um modelo converte a imagem nesses números, e imagens semelhantes recebem números semelhantes, para que o computador possa compará-las facilmente.

Neste artigo, vamos aprender como funcionam os image embeddings. Também veremos por que precisamos deles, como um computador transforma uma foto em números, como medimos a similaridade entre dois embeddings e onde eles são usados no mundo real.

Vamos abordar os seguintes tópicos:

- O que é um embedding?
- O que é um image embedding?
- Por que precisamos de image embeddings?
- Como um computador enxerga uma imagem?
- Como os image embeddings são criados?
- Um exemplo numérico passo a passo
- Como medimos a similaridade entre dois embeddings?
- Um exemplo de código
- Onde os image embeddings são usados?
- Resumo

## O que é um embedding?

Um **[embedding](/blog/o-que-sao-embeddings)** é uma lista de números que representa o significado de alguma coisa.

Em palavras simples, um embedding transforma algo do mundo real em um conjunto de números. Esses números capturam o que aquilo realmente significa.

Digamos que temos uma palavra, uma frase ou uma imagem. Um computador não consegue entender nenhum desses itens diretamente — um computador só entende números. Por isso, convertemos o item em uma lista de números. Essa lista de números é chamada de embedding.

Essa lista de números também é chamada de **vetor**. Um vetor é apenas uma lista de tamanho fixo de números, como `[0.21, 0.87, 0.05, 0.64]`.

Portanto, eis a ideia simples:

> Um embedding é uma lista de números que captura o significado de algo.

Agora que entendemos o que é um embedding, é hora de aprender o que é um image embedding.

## O que é um image embedding?

Um **image embedding** é uma lista de números que representa o significado de uma imagem.

Em palavras simples, pegamos uma imagem e a convertemos em uma lista de números. Essa lista de números captura o que existe dentro da imagem.

Digamos que temos a foto de um gato. Passamos essa foto por um modelo especial. Esse modelo nos devolve uma lista de números, algo como `[0.91, 0.12, 0.77, 0.03, ...]`. Essa lista de números é o image embedding da foto do gato.

O ponto mais importante é este:

> Duas imagens com significados semelhantes terão embeddings próximos um do outro.

Assim, o embedding de uma foto de gato ficará próximo do embedding de outra foto de gato. Por outro lado, o embedding de uma foto de gato ficará distante do embedding de uma foto de carro.

Essa é toda a mágica dos image embeddings. Imagens semelhantes geram números semelhantes. Imagens diferentes geram números diferentes.

Isso resume o que é um image embedding. Agora a pergunta é: por que precisamos dele?

## Por que precisamos de image embeddings?

Imagine que estamos construindo um aplicativo como o Google Fotos. Temos um milhão de fotos armazenadas. Agora, um usuário digita "praia" na caixa de busca. Precisamos mostrar todas as fotos de praia.

Mas há um detalhe: as fotos não têm rótulos. Ninguém escreveu "praia" embaixo de cada imagem. Então, como encontramos as fotos de praia?

Não podemos comparar as fotos brutas pixel por pixel. Isso é lento e não entende significado. Duas fotos de praia tiradas de ângulos diferentes parecem completamente distintas no nível dos pixels, mas significam a mesma coisa.

É aqui que o image embedding entra em cena.

Convertemos cada foto em um embedding. Convertemos a palavra "praia" em um embedding também. Depois, simplesmente [encontramos os embeddings de fotos mais próximos](/blog/busca-ann-approximate-nearest-neighbor) do embedding de "praia". Essas são as nossas fotos de praia.

Dessa forma, podemos usar image embeddings para resolver o interessante problema de [buscar imagens por significado](/blog/busca-semantica-como-funciona), e não por pixels exatos.

Encontrar rapidamente os embeddings mais próximos entre milhões de fotos é exatamente aquilo para o qual um banco de dados vetorial foi criado. Temos um artigo detalhado sobre [como funciona um Banco de Dados Vetorial](/blog/banco-de-dados-vetorial-vector-database) que explica isso de ponta a ponta.

Agora, a próxima grande pergunta é: como um computador sequer enxerga uma imagem, para começo de conversa?

## Como um computador enxerga uma imagem?

Antes de entrar nos embeddings, precisamos saber como um computador lê uma imagem.

Uma imagem é composta por pequenos pontos chamados **pixels**. Um pixel é o menor ponto de cor de uma imagem. Quando damos muito zoom em qualquer foto, começamos a ver esses pequenos quadradinhos. Cada ponto desses é um pixel.

Cada pixel é armazenado como números. Em uma imagem colorida, todo pixel tem três números: um para vermelho (*red*), um para verde (*green*) e um para azul (*blue*). Cada um desses números geralmente vai de 0 a 255.

Para facilitar o entendimento, uma imagem pequena de 100 por 100 pixels tem 100 multiplicado por 100, ou seja, 10.000 pixels. E cada pixel tem 3 números de cor. Logo, a imagem inteira tem 10.000 multiplicado por 3, o que dá 30.000 números.

Podemos visualizar um único pixel assim:

```text
        Um pixel
           |
           v
      +---------+
      |  pixel  |
      +---------+
       /   |   \
      v    v    v
  Vermelho Verde  Azul
    210     180    90
   (cada valor vai de 0 a 255)
```

Aqui vemos que um único pixel é armazenado como três números: um para vermelho, um para verde e um para azul. Cada pixel da imagem é guardado dessa mesma maneira, de modo que a imagem completa se torna uma lista enorme desses números de cor.

Essa é a imagem bruta. Ela é apenas uma grande lista de números de cor.

Mas eis o problema: esses números brutos apenas nos dizem a cor de cada ponto. Eles não nos dizem o significado. Não dizem "isto é um gato". Duas fotos de gato podem ter números brutos totalmente diferentes por causa de iluminação, ângulo e fundo.

Portanto, precisamos converter esses números brutos de cor em números cheios de significado. Esses números significativos são o image embedding.

**Nota:** Os pixels brutos nos dizem qual é a aparência da imagem. O embedding nos diz o que a imagem significa. Essa diferença é o coração de todo o assunto.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estes cargos:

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

Agora que entendemos os pixels brutos, é hora de aprender como o embedding é criado na prática.

## Como os image embeddings são criados?

Image embeddings são criados usando uma **rede neural** (*neural network*).

Em palavras simples, uma rede neural é um modelo que aprende padrões a partir de exemplos. Não escrevemos regras manualmente para ela. Em vez disso, mostramos muitos exemplos e ela aprende sozinha.

Para imagens, usamos um tipo especial de rede neural chamado **CNN**, sigla para **[Convolutional Neural Network](https://outcomeschool.com/blog/convolutional-neural-network-cnn)** (Rede Neural Convolucional). Também podemos usar um tipo mais recente chamado **[Vision Transformer](https://outcomeschool.com/blog/decoding-vision-transformer-vit)**. Não se preocupe com os nomes exatos — a ideia por trás de ambos é a mesma.

Vamos entender a ideia com uma analogia simples.

Suponha que uma criança nunca tenha visto um gato. Mostramos à criança milhares de fotos de gatos. Aos poucos, ela aprende o padrão: gatos têm orelhas pontudas, bigodes, pelo e rabo. Agora a criança consegue reconhecer um gato mesmo em uma foto totalmente nova.

Uma rede neural aprende da mesma forma. Mostramos milhões de fotos a ela. Aos poucos, ela aprende os padrões, como bordas, formas, orelhas, olhos e texturas.

Veja como isso funciona passo a passo.

**Passo 1:** A imagem bruta, que é uma grande lista de números de cor, entra na rede neural.

**Passo 2:** As primeiras camadas da rede procuram padrões muito simples, como bordas e cantos.

**Passo 3:** As camadas seguintes combinam esses padrões simples em padrões maiores, como um olho, uma orelha ou uma roda.

**Passo 4:** As camadas mais profundas combinam essas partes em objetos completos, como o rosto inteiro de um gato ou um carro inteiro.

**Passo 5:** Perto do final, a rede produz uma lista curta de números que resume tudo o que encontrou na imagem. Essa lista curta de números é o image embedding.

Vamos visualizar esse fluxo abaixo:

```text
    Imagem bruta
  (números de cor)
         |
         v
+-------------------+
| Camadas iniciais  |  encontram bordas e cantos
+-------------------+
         |
         v
+-------------------+
| Camadas do meio   |  encontram partes (olho, orelha, roda)
+-------------------+
         |
         v
+-------------------+
| Camadas profundas |  encontram objetos completos (gato, carro)
+-------------------+
         |
         v
+-------------------+
|   Camada final    |  resume tudo o que foi encontrado
+-------------------+
         |
         v
     Embedding
 [0.91, 0.12, 0.77, ...]
```

Aqui podemos ver que a imagem bruta entra no topo, e cada camada da rede compreende um pouco mais do que a camada anterior. As camadas iniciais enxergam apenas bordas simples, as intermediárias identificam partes e as camadas profundas reconhecem objetos inteiros. No final, a rede transforma toda essa compreensão em uma lista curta de números, que é o image embedding.

Portanto, o embedding é o resumo que a rede faz do significado da imagem.

Veja como esse fluxo se relaciona com a nossa analogia da criança para facilitar ainda mais o entendimento:

| Na rede neural | Na analogia da criança |
| --- | --- |
| Imagem bruta (números de cor) | Olhar para a foto com os olhos |
| Camadas iniciais encontrando bordas | Perceber linhas simples e cantos |
| Camadas intermediárias encontrando partes | Perceber orelhas, olhos e bigodes |
| Camadas profundas encontrando objetos | Reconhecer o gato inteiro |
| Embedding final | A compreensão de que "isto é um gato" |

A melhor parte é esta: depois que a rede é treinada com milhões de imagens, ela aprende a posicionar imagens semelhantes próximas umas das outras no espaço numérico. Isso acontece automaticamente durante o treinamento, sem que precisemos escrever nenhuma regra manual para isso.

Para aprender como os Embeddings são criados e como o Aprendizado Contrastivo aproxima itens semelhantes, construímos uma Rede Neural do zero em nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

Agora que entendemos como os embeddings são criados, a melhor forma de aprofundar esse conceito é com um exemplo numérico simples.

## Um exemplo numérico passo a passo

Digamos, apenas para fins de entendimento, que nosso embedding tenha somente 3 números. Na prática, um embedding tem centenas ou até milhares de números, mas 3 números já bastam para compreender a ideia.

Suponha que temos três fotos. Passamos cada foto pela rede neural e obtemos os seguintes embeddings:

- Foto de gato A: `[0.90, 0.10, 0.05]`
- Foto de gato B: `[0.88, 0.12, 0.07]`
- Foto de carro C: `[0.10, 0.95, 0.85]`

Aqui podemos notar algo muito importante. As duas fotos de gato, A e B, têm números muito parecidos. A foto de carro C tem números bem diferentes.

Podemos visualizar onde esses embeddings ficam posicionados assim:

```text
   Espaço numérico

   Gato A  Gato B
    (.)     (.)          <-- bem próximos

                          (.) Carro C    <-- bem distante
```

Aqui vemos que o embedding do Gato A e o embedding do Gato B caem muito próximos um do outro porque significam a mesma coisa. Já o embedding do Carro C cai longe porque significa algo diferente. É exatamente assim que um computador mantém imagens semelhantes próximas e imagens diferentes afastadas, usando apenas números.

Era exatamente isso que queríamos. Significados parecidos geram números parecidos. Significados diferentes geram números diferentes.

Portanto, se perguntarmos ao computador "qual foto é mais parecida com a Foto de gato A?", o computador comparará os números e responderá "Foto de gato B". Ele não escolherá a foto do carro, porque seus números estão longe.

É assim que um computador entende o significado das imagens usando apenas números.

A próxima pergunta é: como exatamente o computador mede se duas listas de números estão próximas ou distantes? Vamos entender isso agora.

## Como medimos a similaridade entre dois embeddings?

Para descobrir o quão semelhantes dois embeddings são, medimos a distância entre eles.

Em palavras simples, se duas listas de números estão próximas uma da outra, as imagens são semelhantes. Se estão distantes, as imagens são diferentes.

O método mais comum para medir isso se chama **[similaridade de cosseno](/blog/similaridade-de-cosseno-embeddings)**.

De modo simples, a similaridade de cosseno verifica se duas listas de números apontam na mesma direção. Se apontam na mesma direção, a similaridade é alta. Se apontam em direções diferentes, a similaridade é baixa.

O valor da similaridade de cosseno varia de -1 a 1.

- Um valor próximo de 1 significa que as duas imagens são muito semelhantes.
- Um valor próximo de 0 significa que elas não têm relação.
- Um valor próximo de -1 significa que são opostas.

Vamos retomar nosso exemplo anterior. A foto de gato A é `[0.90, 0.10, 0.05]` e a foto de gato B é `[0.88, 0.12, 0.07]`. Esses dois vetores apontam quase exatamente na mesma direção, então a similaridade de cosseno será muito próxima de 1. Isso nos informa que elas são muito semelhantes.

É assim que encontramos imagens semelhantes usando seus embeddings.

Para dominar Embeddings, Bancos de Dados Vetoriais e IA Multimodal, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

Agora que aprendemos a teoria, é hora de ver um pequeno exemplo de código.

## Um exemplo de código

Vamos ver o código para criar um image embedding e comparar duas imagens. Usaremos Python, que é a linguagem mais comum para machine learning.

Primeiro, carregamos um modelo pronto e geramos embeddings para duas imagens:

```python
from sentence_transformers import SentenceTransformer
from PIL import Image

model = SentenceTransformer("clip-ViT-B-32")

cat_image = Image.open("cat.jpg")
dog_image = Image.open("dog.jpg")

cat_embedding = model.encode(cat_image)
dog_embedding = model.encode(dog_image)

print(cat_embedding.shape)
```

Aqui fizemos algumas coisas bem simples:

- Carregamos um modelo pronto chamado `clip-ViT-B-32`. Esse modelo já sabe transformar imagens em embeddings, então não precisamos treinar nada por conta própria.
- Abrimos dois arquivos de imagem, um gato e um cachorro.
- Chamamos `model.encode()` em cada imagem. Isso nos devolve o embedding, que é a lista de números.

Isso imprimirá o seguinte resultado:

```text
(512,)
```

Aqui podemos ver que cada embedding é uma lista de 512 números. Portanto, esse modelo resume a imagem inteira em 512 números significativos.

Agora, vamos comparar esses dois embeddings para ver o quão parecidas as imagens são:

```python
from sentence_transformers import util

similarity = util.cos_sim(cat_embedding, dog_embedding)

print(similarity)
```

Aqui usamos `cos_sim`, que calcula a similaridade de cosseno entre os dois embeddings. Ela nos informa o quão próximas as duas imagens estão em termos de significado.

Um gato e um cachorro são ambos animais, então o valor será relativamente alto. Se comparássemos um gato com um carro, o valor seria muito menor, pois um gato e um carro são bem diferentes em significado.

É assim que, com apenas algumas linhas de código, podemos converter imagens em números e comparar seu significado. Funciona perfeitamente.

**Nota:** O mesmo modelo `clip-ViT-B-32` também pode transformar uma palavra como "praia" em um embedding. Assim, podemos comparar um embedding de palavra com embeddings de imagens — e é exatamente assim que funciona a busca de fotos digitando palavras.

Modelos que conectam texto e imagens no mesmo espaço de embeddings dessa forma são chamados de modelos multimodais. Temos um artigo detalhado sobre [IA Multimodal](/blog/ia-multimodal-como-funciona) que explica como isso funciona.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

Agora que entendemos o fluxo completo, vamos ver onde os image embeddings são usados no dia a dia.

## Onde os image embeddings são usados?

Image embeddings são usados em muitos produtos que utilizamos todos os dias. Veja alguns casos de uso reais:

- **Busca de imagens:** procuramos fotos digitando palavras como "praia" ou "aniversário", e o aplicativo encontra fotos correspondentes comparando embeddings.
- **Busca de produtos semelhantes:** em aplicativos de compras, enviamos a foto de um tênis e o app mostra tênis parecidos comparando embeddings.
- **Detecção de fotos duplicadas:** a galeria do celular agrupa fotos parecidas ou duplicadas comparando seus embeddings.
- **[Agrupamento facial](https://outcomeschool.com/blog/face-recognition):** aplicativos de fotos agrupam todas as imagens da mesma pessoa usando embeddings.
- **[Sistemas de recomendação](https://outcomeschool.com/blog/recommendation-system):** aplicativos recomendam imagens ou vídeos parecidos com aqueles que você curtiu usando embeddings.

Agora sabemos exatamente onde podemos aplicar image embeddings.

## Resumo

Vamos recapitular rapidamente tudo em palavras simples.

Um computador não consegue entender uma imagem diretamente — ele só entende números. A imagem bruta é apenas uma grande lista de números de cor, e esses números brutos não capturam significado.

Por isso, passamos a imagem por uma rede neural. A rede resume a imagem em uma lista curta de números significativos. Essa lista de números é o image embedding.

Imagens semelhantes recebem embeddings semelhantes, e imagens diferentes recebem embeddings diferentes. Medimos o quão parecidos dois embeddings são usando a similaridade de cosseno. Isso nos permite buscar, agrupar e comparar imagens pelo significado, e não pelos pixels exatos.

É assim que os image embeddings funcionam: eles transformam imagens em números que carregam significado, de uma maneira que o computador consegue comparar com extrema facilidade.

## Perguntas Frequentes

### Por que não podemos simplesmente comparar pixels brutos para encontrar imagens semelhantes?

Pixels brutos informam apenas a cor de cada ponto, e não o significado da imagem. Duas fotos de gato podem ter números brutos totalmente diferentes por causa de iluminação, ângulo e fundo. Comparar pixel por pixel também é lento. Já um embedding captura o que a imagem significa, fazendo com que imagens semelhantes fiquem próximas umas das outras.

### Podemos buscar imagens usando uma consulta em texto?

Sim. Um modelo como o `clip-ViT-B-32` consegue transformar tanto imagens quanto uma palavra como "praia" em embeddings dentro do mesmo espaço. Depois, comparamos o embedding da palavra com os embeddings das imagens e escolhemos os mais próximos. Modelos que conectam texto e imagens no mesmo espaço de embeddings são chamados de modelos multimodais.

### Precisamos treinar nosso próprio modelo para criar image embeddings?

Não. Podemos carregar um modelo pronto como o `clip-ViT-B-32`, que já sabe transformar imagens em embeddings. Com apenas algumas linhas de Python, conseguimos codificar imagens com `model.encode()` e compará-las usando similaridade de cosseno, sem treinar nada por conta própria.

### Quantos números existem em um image embedding?

Na prática, um image embedding tem centenas ou até milhares de números. Por exemplo, o modelo `clip-ViT-B-32` resume uma imagem inteira em uma lista de 512 números. Exemplos pequenos com apenas 3 números são usados somente para facilitar a compreensão da ideia.

### As fotos precisam de rótulos para serem pesquisáveis com image embeddings?

Não. As fotos não precisam que ninguém escreva rótulos como "praia" nelas. Convertemos cada foto em um embedding e a palavra pesquisada em um embedding também. Em seguida, encontramos os embeddings de fotos mais próximos do embedding da busca, o que permite pesquisar imagens pelo significado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-do-image-embeddings-work).
