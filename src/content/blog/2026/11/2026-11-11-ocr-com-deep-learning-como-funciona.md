---
title: "OCR com Deep Learning: como funciona o reconhecimento óptico de caracteres"
description: "O OCR com Deep Learning lê texto em imagens detectando onde ele está e reconhecendo cada caractere por meio de modelos treinados em exemplos, sem regras manuais."
slug: ocr-com-deep-learning-como-funciona
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/optical-character-recognition-ocr.webp
imageCaption: "Ilustração do pipeline de OCR com Deep Learning, combinando detecção de texto e reconhecimento de caracteres em imagens."
comments: true
---

O OCR com Deep Learning lê o texto presente em uma imagem encontrando primeiro onde esse texto está localizado e, em seguida, reconhecendo o que está escrito, usando um modelo que aprende a partir de exemplos, e não de regras escritas manualmente.

Neste artigo, vamos aprender como funciona o OCR com Deep Learning. Também vamos ver por que precisamos dele, por que a abordagem antiga falhava, como o pipeline completo detecta e reconhece o texto um caractere de cada vez, como o modelo é treinado e onde o OCR é usado no mundo real.

Vamos abordar os seguintes tópicos:

- O que é OCR?
- Por que precisamos de OCR?
- A forma antiga de fazer OCR e por que ela falhava
- O pipeline completo de OCR com Deep Learning
- Etapa 1: Detectando o texto na imagem
- Etapa 2: Reconhecendo o texto
- Como o modelo lê os caracteres um por um
- Treinando o modelo
- Um exemplo simples de código
- Onde o OCR é usado no mundo real

## O que é OCR?

**OCR significa Optical Character Recognition (Reconhecimento Óptico de Caracteres).** É uma forma de um computador ler o texto dentro de uma imagem e transformá-lo em texto real que podemos copiar, pesquisar e editar.

Vamos decompor o termo para deixá-lo simples.

**OCR = Optical (Óptico) + Character (Caractere) + Recognition (Reconhecimento).**

"Óptico" significa algo relacionado a enxergar, "Caractere" significa uma única letra ou número, e "Reconhecimento" significa identificar o que algo é. Portanto, OCR significa um computador olhando para uma imagem e identificando as letras e os números dentro dela.

Digamos que tiramos uma foto da página de um livro. Para nós, essa foto mostra palavras. Mas, para um computador, essa foto é apenas uma grade de minúsculos pontos coloridos. O computador não sabe que esses pontos formam a palavra "olá". O OCR é a tecnologia que ajuda o computador a entender que aqueles pontos significam, de fato, "olá".

## Por que precisamos de OCR?

Considere a foto de uma conta impressa. Podemos lê-la com os nossos olhos, mas o computador não consegue pesquisar dentro dela, pois para o computador ela é apenas uma imagem.

Agora, suponha que temos dez mil contas como essa. Ler e digitar cada uma manualmente levaria dias. Isso é lento, entediante e cheio de erros.

É aí que o OCR entra em cena para ajudar. O OCR lê todas essas contas automaticamente e nos entrega texto limpo e editável em segundos.

Alguns cenários reais em que precisamos de OCR:

- Ler o valor e a data de uma fatura escaneada.
- Ler a placa de um carro em uma cancela de pedágio.
- Ler o texto da foto de um documento tirada no celular.
- Transformar livros impressos antigos em texto digital.

Agora, vamos entender como isso costumava funcionar antes do Deep Learning.

## A forma antiga de fazer OCR e por que ela falhava

Antes do Deep Learning, o OCR era feito usando regras fixas escritas manualmente.

A ideia era simples. Os engenheiros estudavam o formato exato de cada letra. Para a letra "A", eles escreviam regras como "há duas linhas inclinadas que se encontram no topo com uma pequena linha no meio". Em seguida, o computador comparava cada forma na imagem com essas regras.

Isso é chamado de **abordagem baseada em regras (rule-based approach)**, o que significa que humanos escrevem cada regra à mão e o computador apenas as segue.

Isso funcionava bem para texto impresso limpo em uma única fonte.

O mundo real é confuso. As pessoas escrevem com fontes diferentes. Fotos ficam borradas. A iluminação é ruim. Algumas letras estão inclinadas. Outras são manuscritas.

No instante em que o texto parecia minimamente diferente das regras, o OCR antigo falhava de forma severa.

O problema dessa abordagem é que não conseguimos escrever uma regra para cada formato possível de cada letra possível no mundo. Há variações demais. Vamos ver como a abordagem seguinte resolve esse problema.

## O pipeline completo de OCR com Deep Learning

**Deep Learning é um tipo de [machine learning](/blog/o-que-e-machine-learning) em que um computador aprende padrões diretamente a partir de exemplos, em vez de receber regras escritas à mão.** A ferramenta que realiza esse aprendizado é chamada de **[rede neural](/blog/redes-neurais-o-que-sao-como-funcionam)**. Mostramos à rede neural milhares de imagens de cada letra e ela aprende a reconhecê-las.

O OCR com Deep Learning não é uma etapa única. Ele é um pipeline composto por duas etapas principais.

**OCR = Detecção de Texto (Text Detection) + Reconhecimento de Texto (Text Recognition)**

Primeiro, o computador encontra onde o texto está na imagem e, depois, lê o que esse texto diz.

Podemos visualizar o fluxo em um diagrama como o abaixo:

```text
+-------------------------------+
|       Imagem de entrada       |
|  (grade de pontos coloridos)  |
+-------------------------------+
                ↓
+-------------------------------+
|  Etapa 1: Detecção de Texto   |
|  Encontrar ONDE está o texto  |
|   (desenhar bounding boxes)   |
+-------------------------------+
                ↓
+-------------------------------+
| Etapa 2: Reconhecimento       |
|   Ler O QUE o texto diz       |
|       (letra por letra)       |
+-------------------------------+
                ↓
+-------------------------------+
|        Texto editável         |
|             "CAT"             |
+-------------------------------+
```

Aqui, podemos ver que a imagem passa primeiro pela `Detecção de Texto`, que encontra onde o texto está, e depois pelo `Reconhecimento de Texto`, que lê o que está escrito, entregando finalmente um texto limpo e editável na saída.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com dedicação, você pode migrar para estas funções:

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

Agora, vamos avançar para a primeira etapa.

## Etapa 1: Detectando o texto na imagem

A primeira etapa é chamada de **Detecção de Texto (Text Detection)**. Essa é a parte em que o modelo descobre onde o texto está localizado dentro da imagem.

Digamos que temos a foto de uma rua com várias lojas, placas e pessoas. Há texto nas placas, mas também há muitas outras coisas, como o céu, ruas e carros.

O modelo de detecção analisa a imagem inteira e desenha caixas ao redor das regiões que contêm texto. Essas caixas são chamadas de **bounding boxes** (caixas delimitadoras). Uma bounding box é simplesmente um retângulo que envolve um trecho de texto.

Então, como o modelo sabe onde o texto está? A resposta é uma rede neural especial chamada **[Convolutional Neural Network](https://outcomeschool.com/blog/convolutional-neural-network-cnn)** (Rede Neural Convolucional), também conhecida como **CNN**.

Uma CNN é um tipo de rede neural muito eficiente para entender imagens. Ela varre a imagem em pequenos pedaços e aprende padrões visuais como bordas, curvas e formas. O texto possui padrões bem específicos, como bordas nítidas agrupadas bem próximas umas das outras, então a CNN aprende a identificar esses padrões.

Após essa etapa, o modelo nos entrega um conjunto de bounding boxes. Cada caixa informa: "há texto aqui". Temos um artigo detalhado sobre [Como funciona a Detecção de Objetos?](https://outcomeschool.com/blog/object-detection) que explica passo a passo como um modelo encontra objetos e desenha caixas ao redor deles.

Podemos ver isso no diagrama abaixo:

```text
+-------------------------------------------+
|  céu         +---------+                  |
|              | OUTCOME |       nuvem      |
|              +---------+                  |
|    +--------+                             |
|    | SCHOOL |          carro              |
|    +--------+                             |
|       rua                pessoas          |
+-------------------------------------------+

+---------+ = bounding box ao redor do texto
```

Aqui, podemos ver que o modelo de detecção desenhou uma `bounding box` ao redor de cada trecho de texto, como "OUTCOME" e "SCHOOL", e deixou o restante da imagem — como o céu, a rua, o carro e as pessoas — intacto.

Agora, nossa etapa de detecção está pronta. Sabemos onde o texto está. Mas ainda não sabemos o que o texto diz. Vamos avançar para a próxima etapa.

## Etapa 2: Reconhecendo o texto

A segunda etapa é chamada de **Reconhecimento de Texto (Text Recognition)**. Essa é a parte em que o modelo lê o texto dentro de cada bounding box.

A melhor maneira de aprender isso é com um exemplo. Suponha que a etapa de detecção encontrou uma caixa ao redor da palavra "CAT". O modelo de reconhecimento agora pega apenas essa pequena caixa e tenta ler as letras dentro dela.

Primeiro, o modelo de reconhecimento passa essa pequena imagem novamente por uma CNN para compreender as características visuais das letras.

Então, surge um problema. Uma palavra é uma sequência de letras em uma ordem específica. "CAT" e "ACT" usam as mesmas letras, mas a ordem muda o significado. Portanto, o modelo precisa ler as letras na ordem correta, da esquerda para a direita.

É aí que entra em ação uma ferramenta especial chamada **[Recurrent Neural Network](https://outcomeschool.com/blog/recurrent-neural-network)** (Rede Neural Recorrente), também conhecida como **RNN**.

Uma RNN é um tipo de rede neural muito boa em lidar com sequências, ou seja, dados que chegam em uma ordem específica. Ela lê a imagem da esquerda para a direita, uma pequena fatia por vez, e lembra o que viu até aquele momento. Essa memória a ajuda a entender a ordem das letras.

É assim que o modelo lê as letras na ordem correta para formar uma palavra completa.

Temos um artigo detalhado sobre [Como funcionam LSTM e GRU?](https://outcomeschool.com/blog/lstm-and-gru) que explica como essas RNNs aprimoradas lembram o que viram ao longo de sequências longas.

## Como o modelo lê os caracteres um por um

Agora, vamos entender a parte da leitura com um passo a passo simples, apenas para facilitar a compreensão.

Suponha que o modelo está lendo a palavra "CAT" da esquerda para a direita. Ele observa finas fatias verticais da imagem, uma fatia por vez.

**Etapa 1:** Ele observa as primeiras fatias e prevê a letra `C`.

**Etapa 2:** Ele avança um pouco para a direita e prevê a letra `A`.

**Etapa 3:** Ele avança mais para a direita e prevê a letra `T`.

Assim, as previsões brutas, fatia por fatia, podem sair como abaixo:

```text
C C C A A T T
```

Aqui, podemos notar um problema. A mesma letra foi repetida porque o modelo analisou várias fatias que pertenciam todas à mesma letra. Não queremos "CCCAATT". Queremos "CAT".

Então, entra em cena uma técnica chamada **CTC**, que significa **Connectionist Temporal Classification** (Classificação Temporal Conexionista).

CTC é um método que limpa essas previsões repetidas e as mescla na palavra final correta. Ele remove as repetições extras e une as fatias em letras reais. O CTC também usa um símbolo especial de espaço em branco (blank) entre fatias para que letras duplas reais, como o "LL" em "HELLO", não sejam mescladas por engano.

Vamos visualizar isso no diagrama abaixo:

```text
fatias da imagem:  C  C  C  A  A  T  T
                      ↓     ↓     ↓
mesclar repetições:   C     A     T
                      ↓     ↓     ↓
palavra final:           C A T
```

Aqui, podemos ver que o modelo primeiro prevê uma letra para cada fatia fina, o que nos dá várias letras repetidas, e então o `CTC` mescla as repetições para que "C C C A A T T" se transforme na palavra final "CAT".

É assim que o modelo lê uma palavra corretamente mesmo sem saber antecipadamente qual é a largura de cada letra.

## Treinando o modelo

Agora, a próxima grande pergunta é: como o modelo aprende tudo isso em primeiro lugar?

A resposta é o **treinamento**. Treinamento é o processo de mostrar milhares de exemplos ao modelo para que ele possa aprender os padrões.

Digamos que temos dez mil pequenas imagens. Cada imagem contém uma palavra e também sabemos a resposta correta para cada uma delas. Por exemplo, uma imagem mostra "CAT" e nós dizemos ao modelo que a resposta é "CAT".

Veja como o treinamento funciona.

Primeiro, mostramos uma imagem ao modelo. O modelo faz um palpite. No início, o palpite é quase sempre errado, porque o modelo ainda não aprendeu nada.

Em seguida, comparamos o palpite do modelo com a resposta correta. A diferença entre o palpite e a resposta correta é chamada de **loss** (perda). A loss é simplesmente um número que nos diz o quão errado o modelo está. Uma loss grande significa um palpite muito errado. Uma loss pequena significa um bom palpite.

Depois disso, os parâmetros do modelo [são atualizados um pouquinho](/blog/gradiente-descendente-como-funciona), para que na próxima vez o palpite fique mais próximo da resposta correta. Essa pequena atualização é o aprendizado de fato.

Por fim, repetimos esse processo milhões de vezes com milhões de exemplos. Aos poucos, a loss fica cada vez menor, e o modelo se torna muito bom em ler texto.

É assim que o modelo aprende a ler texto a partir de imagens bagunçadas do mundo real sem que precisemos escrever uma única regra manualmente.

Para aprender Deep Learning, Redes Neurais, Funções de Perda (Loss Functions), Backpropagation e Gradiente Descendente, além de construir uma Rede Neural do zero, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Um exemplo simples de código

Vamos ver como usar OCR com uma biblioteca pronta. Usaremos uma ferramenta popular em Python chamada `easyocr`. Não precisamos construir a rede neural nós mesmos, porque a biblioteca já traz um modelo treinado embutido.

Podemos escrever o código da seguinte maneira:

```python
import easyocr

reader = easyocr.Reader(['en'])

result = reader.readtext('my_image.png')

for box, text, confidence in result:
    print(text)
```

Aqui, fizemos algumas coisas. Primeiro, importamos a biblioteca `easyocr`, que já contém um modelo de Deep Learning treinado. Em seguida, criamos um `reader` e informamos que queremos ler inglês passando `['en']`. Depois disso, chamamos `readtext` passando nosso arquivo de imagem chamado `my_image.png`. Por fim, percorremos `result` em um laço e imprimimos cada trecho de `text` que o modelo encontrou na imagem.

Aqui, `box` é a localização da bounding box sobre a qual aprendemos, `text` é a palavra real que o modelo leu, e `confidence` indica o nível de certeza do modelo em relação à sua resposta.

Suponha que nossa imagem contenha as palavras "Outcome School". O código imprimirá o seguinte:

```text
Outcome
School
```

Funciona perfeitamente. Com apenas algumas linhas, usamos tanto a detecção quanto o reconhecimento sem escrever nenhuma regra por conta própria.

**Nota:** Nos bastidores, esse pequeno trecho de código está fazendo tudo o que aprendemos, ou seja, detectando as caixas de texto com uma CNN e depois lendo-as com uma RNN e CTC.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Onde o OCR é usado no mundo real

Agora que entendemos como funciona o OCR com Deep Learning, vamos ver onde ele é usado no mundo real.

- **Bancos:** Leitura automática de valores, números de conta e datas em cheques e faturas.
- **Pedágios e estacionamentos:** Leitura da placa de um veículo conforme ele passa.
- **Aplicativos de celular:** Permitem apontar a câmera para um documento e copiar o texto dele.
- **Aplicativos de tradução:** Leitura de texto em um idioma a partir de uma imagem e sua tradução imediata.
- **Digitalização de livros:** Transformação de páginas escaneadas de livros e jornais antigos em texto pesquisável.
- **Verificação de identidade:** Leitura de dados em documentos como passaportes e carteiras de identidade.

Agora já ficou claro como o OCR com Deep Learning funciona e onde ele é utilizado.

## Perguntas Frequentes

### Por que o OCR usa tanto uma CNN quanto uma RNN?

O OCR usa ambas porque cada uma resolve uma parte diferente do problema. A CNN é boa em entender imagens, então ela aprende as características visuais das letras, como bordas, curvas e formas. A RNN é boa em lidar com sequências, então ela lê a imagem da esquerda para a direita e mantém as letras na ordem correta.

### O que o CTC faz no OCR?

O CTC, que significa Connectionist Temporal Classification, limpa as previsões brutas do modelo de reconhecimento. O modelo prevê uma letra para cada fatia fina da imagem, de modo que a mesma letra acaba repetida, como em "CCCAATT". O CTC mescla essas repetições na palavra final "CAT" e usa um símbolo especial de espaço em branco (blank) para que letras duplas reais, como o "LL" em "HELLO", não sejam mescladas por engano.

### O que é uma bounding box no OCR?

Uma bounding box é simplesmente um retângulo que envolve um trecho de texto na imagem. O modelo de detecção de texto desenha essas caixas ao redor das regiões que contêm texto, e cada caixa indica "há texto aqui". O modelo de reconhecimento então pega apenas a pequena imagem dentro de cada caixa e lê as letras presentes nela.

### Precisamos treinar nosso próprio modelo de OCR?

Não. Para muitas tarefas, podemos usar uma biblioteca pronta como o easyocr, que já possui um modelo de Deep Learning treinado embutido. Com apenas algumas linhas de código, ele detecta as caixas de texto e lê o texto de uma imagem, além de fornecer uma pontuação de confiança que mostra o quão seguro o modelo está em relação a cada resposta.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/optical-character-recognition-ocr).
