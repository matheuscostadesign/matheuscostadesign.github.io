---
title: "Formato GGUF: como funciona o padrão para distribuir e rodar LLMs locais"
description: "GGUF é um formato de arquivo único que reúne pesos, tokenizer e configurações para rodar LLMs localmente com eficiência em qualquer computador."
slug: formato-gguf-como-funciona
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/how-does-gguf-work.webp
imageCaption: "Arquitetura do formato GGUF reunindo cabeçalho, metadados, tokenizer e tensores quantizados em um único arquivo para inferência local de LLMs."
comments: true
---

GGUF é um formato de arquivo único que armazena tudo o que é necessário para rodar um grande modelo de linguagem no nosso próprio computador — como os pesos do modelo, o tokenizer e todas as configurações — empacotados juntos em um só arquivo.

Neste artigo, vamos aprender como o GGUF funciona. Também vamos ver qual problema ele resolve, o que é armazenado dentro de um arquivo GGUF, como a quantização faz modelos grandes caberem em um notebook comum e onde esse formato é usado em ferramentas reais.

Vamos abordar os seguintes tópicos:

- O que é um modelo e o que são pesos?
- O que é inferência local?
- O problema antes do GGUF
- O que é GGUF?
- O que é armazenado dentro de um arquivo GGUF?
- O que é quantização?
- Entendendo nomes de quantização como Q4_K_M
- Como o GGUF carrega rápido com memory mapping
- Por que o GGUF é multiplataforma e extensível
- GGUF no mundo real

## O que é um modelo e o que são pesos?

Antes de falar sobre o GGUF, precisamos primeiro entender algumas ideias simples.

Um **grande modelo de linguagem**, ou **LLM** (Large Language Model), é a tecnologia por trás de ferramentas como ChatGPT e Claude. Nós fornecemos algum texto, e ele nos devolve um texto em resposta.

Agora, a pergunta natural é: do que esse modelo é realmente feito?

**Um modelo é feito de uma coleção gigantesca de números chamados pesos (weights).**

Em palavras simples, os pesos são os números que o modelo aprendeu durante o treinamento. Quando o modelo foi treinado, ele leu uma quantidade enorme de texto e ajustou lentamente esses números até ficar bom em prever a próxima palavra. Esses números aprendidos são o cérebro do modelo.

Vamos supor que um modelo tenha 7 bilhões de pesos. Isso significa que ele é uma lista de 7 bilhões de números. Quando fazemos uma pergunta ao modelo, ele realiza uma grande quantidade de cálculos matemáticos usando esses números para produzir uma resposta.

Esses pesos geralmente são armazenados como **tensores**. Tensor é apenas um nome mais técnico para uma grade de números. Para facilitar o entendimento, podemos simplesmente pensar nos tensores como grandes tabelas cheias dos números aprendidos pelo modelo. Não se preocupe, não precisamos de nenhuma matemática avançada aqui — basta lembrar que um tensor é um bloco de números.

Portanto, um modelo é basicamente uma pilha gigante de números — os pesos — organizados na forma de tensores.

Essa é a base de que precisávamos. Agora vamos entender onde queremos rodar esse modelo.

## O que é inferência local?

Quando usamos o modelo para obter uma resposta, esse ato de executar o modelo é chamado de **inferência**.

Em palavras simples, treinamento é quando o modelo aprende, e inferência é quando o modelo é utilizado. A inferência é o modelo fazendo o seu trabalho: recebendo o nosso texto e gerando uma resposta.

Atualmente, existem [dois lugares onde podemos rodar a inferência](/blog/deploy-nuvem-vs-on-device-ia).

O primeiro é em um grande servidor na nuvem, distante, pertencente a uma empresa. Nós enviamos o nosso texto pela internet, o servidor executa o modelo e envia a resposta de volta.

O segundo é a **inferência local**. Local significa na nossa própria máquina. Portanto, inferência local é rodar o modelo diretamente no nosso próprio notebook ou computador, sem enviar nada para um servidor distante.

Vamos visualizar ambos os cenários abaixo:

```text
INFERÊNCIA NA NUVEM:

  nosso notebook  ---- nosso texto pela internet ---->  servidor na nuvem (roda o modelo)
  nosso notebook  <--- resposta pela internet --------  servidor na nuvem

INFERÊNCIA LOCAL:

  nosso notebook (roda o modelo)
     nosso texto  --->  modelo  --->  resposta
     nada sai da máquina
```

Aqui, podemos ver que na inferência em nuvem nosso texto viaja pela internet até um servidor distante e a resposta faz o caminho de volta. Na inferência local, tudo acontece no nosso próprio notebook e nada sai da máquina.

As pessoas buscam a inferência local por ótimos motivos. Ela mantém nossos dados privados, porque nada deixa o nosso computador. Funciona sem internet. E não gera custo por uso cobrado por um provedor de nuvem.

Nosso objetivo, portanto, está claro: queremos pegar essa pilha gigante de pesos e rodá-la em um notebook comum. Agora vamos ver por que isso era difícil antes do GGUF.

## O problema antes do GGUF

Para rodar um modelo no nosso notebook, o programa precisa de mais do que apenas os pesos. Ele precisa de alguns elementos juntos:

- Os **pesos**, que são os números aprendidos pelo modelo, armazenados como tensores.
- O [**tokenizer**](/blog/tokenizacao-em-llms), que é a ferramenta responsável por quebrar o nosso texto em pequenos pedaços que o modelo consegue ler e juntar esses pedaços novamente em texto. Vamos entender isso melhor em breve.
- A **configuração e os metadados**, que são as informações que descrevem o modelo — por exemplo, que tipo de modelo ele é, como foi construído e quanto texto consegue processar de uma só vez.

Nos primeiros tempos, essas peças costumavam ficar espalhadas por muitos arquivos separados em formatos diferentes. Um arquivo para os pesos, outros arquivos para o tokenizer, outro arquivo para as configurações. Para carregar o modelo, o programa precisava encontrar todos eles, ler cada um corretamente e costurá-los juntos.

Isso causava problemas reais:

- **Era frágil.** Se um único arquivo estivesse faltando ou em um formato ligeiramente diferente, o carregamento falhava.
- **Não era portável.** Compartilhar um modelo significava compartilhar uma pasta cheia de arquivos, e a ferramenta de outra pessoa podia lê-los de maneira diferente.
- **Era lento para carregar.** Ler e combinar vários arquivos leva tempo antes mesmo de o modelo ficar pronto para uso.

Havia um formato anterior chamado **GGML** que tentou empacotar tudo junto para rodar modelos em computadores comuns. O GGML foi um bom começo e tornou a inferência local possível. Porém, conforme os modelos cresceram e evoluíram, o GGML mostrou suas limitações. Ele não era flexível o suficiente, e adicionar novas informações ao arquivo era trabalhoso. Toda vez que a arquitetura dos modelos mudava, o formato tinha dificuldade para acompanhar.

Vamos comparar a forma antiga (arquivos espalhados) com o objetivo de um arquivo único abaixo:

```text
FORMA ANTIGA (arquivos espalhados):

  +-------------------+   +----------------------+   +------------------------+
  | arquivo de pesos  |   | arquivo de tokenizer |   | arquivo de config.     |
  +-------------------+   +----------------------+   +------------------------+
            |                        |                           |
            +------------------------+---------------------------+
                                     |
                         o programa precisa achar,
                         ler e juntar todos eles

  frágil, pouco portável, lento para carregar

O OBJETIVO (um arquivo organizado):

  +--------------------------------------------+
  |  pesos + tokenizer + configurações         |
  |  tudo empacotado junto em um único arquivo |
  +--------------------------------------------+

  basta abrir e rodar, nada para montar
```

Aqui, podemos ver que o método antigo mantinha os pesos, o tokenizer e as configurações em arquivos separados, obrigando o programa a localizar cada um, lê-lo corretamente e unir tudo. O objetivo é um único arquivo organizado que contenha tudo, permitindo ao programa abrir e rodar imediatamente.

Precisávamos de um arquivo único, bem organizado, que guardasse tudo, carregasse rápido e fosse fácil de estender.

É aí que o GGUF entra em cena.

## O que é GGUF?

**GGUF é um formato de arquivo único que armazena tudo o que é necessário para executar um grande modelo de linguagem em inferência local, tudo dentro de um único arquivo autocontido.**

GGUF significa **GPT-Generated Unified Format** (Formato Unificado Gerado por GPT). A ideia central para nós está nas palavras **Unified Format** (Formato Unificado), em que "Unificado" significa que tudo o que o modelo precisa é reunido em um só arquivo organizado, em vez de ficar espalhado por vários arquivos separados.

Em palavras simples, o GGUF é um único arquivo que contém os pesos do modelo, o tokenizer e todas as configurações, empacotados de forma limpa para que um programa consiga abri-lo e começar a rodar o modelo imediatamente.

Ele é o sucessor do antigo formato GGML. O GGUF foi criado para corrigir as limitações do GGML e, hoje, é o formato padrão para rodar modelos localmente.

Vamos usar uma analogia simples. Suponha que estamos nos mudando para uma casa nova e precisamos de uma cama, uma mesa e uma cadeira. O jeito antigo era receber tudo em peças soltas dentro de três caixas diferentes, com manuais em três idiomas diferentes, e ter que montar tudo por conta própria. O GGUF é como receber uma única caixa perfeitamente organizada que já contém tudo lá dentro, claramente etiquetado e pronto para usar no momento em que abrimos.

Portanto, o GGUF é essa caixa única que guarda o modelo inteiro, pronto para rodar no nosso notebook.

**Planejando sua transição para IA?**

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

Nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

Agora, vamos abrir a caixa e ver o que existe lá dentro.

## O que é armazenado dentro de um arquivo GGUF?

Um arquivo GGUF é estruturado para guardar três tipos de elementos juntos. Vamos examinar cada um deles.

**Primeiro, os tensores.** São os pesos do modelo, os números aprendidos sobre os quais falamos antes. Esta é a maior parte do arquivo, pois um modelo pode ter bilhões de números.

**Segundo, os metadados em formato chave-valor.** Metadados são dados que descrevem outros dados. Eles são armazenados como pares simples de chave e valor, como um rótulo e sua resposta. Por exemplo, uma chave pode ser a arquitetura — que indica o tipo de modelo e como ele é construído — e o seu valor informa ao programa qual modelo é aquele. Outra chave pode ser o tamanho do contexto (context length), que indica quantos tokens o modelo consegue ler de uma vez, e o seu valor é um número como 4096. Existem muitos pares como esses que descrevem o modelo por completo.

**Terceiro, o tokenizer.** Um modelo não consegue ler texto puro diretamente. Primeiro, ele divide o texto em pequenos pedaços chamados **tokens**. Um token é um pequeno trecho de texto, aproximadamente uma palavra ou parte de uma palavra. O tokenizer é a ferramenta que faz essa divisão e também junta os tokens de volta em texto. O GGUF armazena o vocabulário e as regras do tokenizer diretamente dentro do arquivo, de modo que o programa não precisa de nenhum arquivo extra para entender o nosso texto.

Temos um artigo detalhado sobre [Byte Pair Encoding em LLMs](/blog/byte-pair-encoding-bpe-llms) que explica como funciona essa etapa de tokenização.

Vamos visualizar a estrutura interna de um arquivo GGUF abaixo:

```text
UM ÚNICO ARQUIVO GGUF

+------------------------------------------------------+
|  CABEÇALHO (HEADER)                                  |
|    marcador "GGUF" + versão + contagens              |
+------------------------------------------------------+
|  METADADOS CHAVE-VALOR (KEY-VALUE METADATA)          |
|    arquitetura         = "llama"                     |
|    tamanho de contexto = 4096                        |
|    vocabulário token.  = [ ...tokens... ]            |
|    info quantização    = ...                         |
+------------------------------------------------------+
|  INFORMAÇÕES DOS TENSORES (um pequeno índice)        |
|    nomes, formatos e posição de cada tensor          |
+------------------------------------------------------+
|  DADOS DOS TENSORES (os pesos, a parte gigante)      |
|    [ bilhões de números, o cérebro do modelo ]       |
+------------------------------------------------------+
```

Aqui, vemos que o arquivo começa com um pequeno **cabeçalho (header)**. Esse cabeçalho inicia com as quatro letras `GGUF`, um marcador que avisa a qualquer programa: "este é um arquivo GGUF". Logo depois vêm os metadados chave-valor, que descrevem o modelo em pares rotulados simples. Em seguida vem uma pequena tabela de informações dos tensores, funcionando como um sumário que lista o nome de cada tensor, seu formato (shape) e exatamente onde ele está localizado no arquivo. Por fim, vêm os dados reais dos tensores, o enorme bloco de pesos.

Assim, com um único arquivo, o programa já tem os pesos, a descrição e o tokenizer, tudo no mesmo lugar. O problema dos arquivos espalhados está resolvido.

Ainda assim, existe um grande desafio: esses modelos são enormes. Vamos ver como o GGUF ajuda a fazê-los caber em um notebook comum.

## O que é quantização?

Um modelo com bilhões de pesos é muito grande. Se cada peso for armazenado como um número extremamente detalhado e exato, o arquivo fica grande demais para caber na memória de um notebook.

Vamos entender o problema de tamanho com uma ideia simples. Cada número pode ser armazenado usando uma certa quantidade de **bits**. Um bit é a menor unidade de memória do computador, um único 0 ou 1. Quanto mais bits usamos por número, mais preciso ele é — porém, mais espaço ele ocupa.

Suponha que cada peso seja armazenado usando 16 bits. Um modelo com 7 bilhões de pesos precisaria de cerca de 14 gigabytes apenas para guardar os pesos. Isso é grande demais para que muitos notebooks consigam lidar com folga.

É aqui que entra a **[quantização](/blog/quantizacao-de-modelos-llms)** para salvar o dia.

**Quantização é a técnica de armazenar cada peso usando menos bits, fazendo o modelo ficar muito menor.**

Em palavras simples, quantização significa arredondar os números do modelo para uma forma mais simples e curta, que ocupa menos espaço.

Vamos usar uma analogia simples. Imagine que um preço seja 19,997 reais. Se arredondarmos para 20 reais, fica mais curto e fácil de guardar, e para a maioria dos usos é próximo o suficiente. Perdemos um pouquinho de exatidão, mas economizamos espaço. A quantização faz a mesma coisa com os pesos do modelo: ela os armazena com menos bits, tornando cada número um pouco menos exato, porém ocupando muito menos espaço.

Vamos ver o efeito em números. Se reduzirmos de 16 bits por peso para cerca de 4 bits por peso, nosso modelo de 7 bilhões de pesos encolhe de aproximadamente 14 gigabytes para cerca de 4 gigabytes. Agora ele cabe em um notebook comum e pode rodar na CPU ou na [GPU](/blog/como-gpu-funciona-deep-learning).

Mas existe um ponto de atenção: há uma troca (trade-off).

- **Menos bits significa tamanho menor e execução mais rápida, porém qualidade ligeiramente menor.** As respostas podem ficar um pouco menos precisas, porque tornamos os números menos exatos.
- **Mais bits significa tamanho maior e execução mais lenta, porém qualidade mais alta.** As respostas permanecem mais próximas do modelo original.

Portanto, escolhemos o nível de quantização conforme o nosso caso de uso. Se temos um notebook modesto e queremos velocidade, escolhemos uma versão menor. Se temos mais memória e queremos a melhor qualidade possível, escolhemos uma versão maior.

O GGUF suporta diversos níveis de quantização e armazena os pesos quantizados diretamente dentro do arquivo. Esse é um dos maiores motivos pelos quais o GGUF é tão útil para inferência local.

A quantização é uma forma de tornar um modelo menor. Outra técnica é a destilação de conhecimento (knowledge distillation), na qual um modelo menor aprende a imitar um modelo maior. Temos um artigo detalhado sobre [como funciona a Destilação de Conhecimento](/blog/destilacao-de-conhecimento-llms) que explica isso em profundidade.

Agora, voltemos ao nosso assunto.

Esses níveis de quantização têm nomes que parecem estranhos à primeira vista, como `Q4_K_M`. Vamos decifrá-los.

## Entendendo nomes de quantização como Q4_K_M

Quando baixamos um modelo GGUF, encontramos nomes como `Q4_K_M`, `Q5_K_M` e `Q8_0`. Eles parecem confusos, mas seguem um padrão simples. Vamos destrinchar um deles.

Veja o `Q4_K_M` abaixo:

```text
Q4_K_M
 | | |
 | | +---  M  =  variante de tamanho (S = pequeno, M = médio, L = grande)
 | +-----  K  =  método moderno e mais inteligente de quantização
 +-------  4  =  cerca de 4 bits usados por peso
```

Aqui, podemos ver que o nome tem três partes. O `Q` significa simplesmente quantizado. O número logo depois, o `4`, indica aproximadamente quantos bits são usados por peso. Assim, `Q4` significa cerca de 4 bits por peso, e `Q8` significa cerca de 8 bits por peso. O `K` indica o uso de um método moderno e mais inteligente, que distribui os bits com mais critério para manter a qualidade alta. A última letra, `M`, é uma variante de tamanho, onde `S` é pequeno (small), `M` é médio (medium) e `L` é grande (large).

Portanto, a regra simples para lembrar é esta:

**O número representa os bits por peso. Um número maior significa mais bits, o que gera um arquivo maior e melhor qualidade. Um número menor significa menos bits, resultando em um arquivo menor e qualidade ligeiramente inferior.**

Veja na tabela abaixo os níveis comuns de quantização para facilitar sua decisão conforme o seu caso de uso:

| Nome | Bits por peso | Tamanho do arquivo | Qualidade | Ideal para |
| --- | --- | --- | --- | --- |
| `Q4_K_M` | cerca de 4 | menor entre estes | boa | notebooks com memória limitada, ótimo equilíbrio |
| `Q5_K_M` | cerca de 5 | médio | melhor | um pouco mais de memória, respostas levemente melhores |
| `Q8_0` | cerca de 8 | maior entre estes | excelente | memória de sobra, quando qualidade é prioridade máxima |

Aqui, notamos que o `Q4_K_M` entrega o menor tamanho com boa qualidade, motivo pelo qual é uma das escolhas mais populares. Conforme avançamos para `Q5_K_M` e depois para `Q8_0`, o arquivo fica maior e a qualidade melhora, mas precisamos de mais memória para rodá-lo.

**Nota:** Se você não tiver certeza de qual escolher, o `Q4_K_M` é um ponto de partida seguro para a maioria dos notebooks, pois equilibra muito bem tamanho e qualidade. Se as respostas parecerem um pouco abaixo do esperado e houver memória sobrando, você pode subir para `Q5_K_M` ou `Q8_0`.

Agora já sabemos ler esses nomes e escolher o nível certo para cada necessidade.

Para dominar Quantização e Compressão de Modelos, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como o GGUF carrega rápido com memory mapping

Aprendemos que um modelo GGUF ainda pode ter alguns gigabytes. A pergunta agora é: como ele inicia tão rápido sem entupir nossa memória?

A resposta é uma técnica chamada **memory mapping**, frequentemente escrita como **mmap**.

Primeiro, vamos entender o jeito lento. A forma comum de carregar um arquivo é ler o conteúdo inteiro do disco para a memória antes de começar a usá-lo. Para um modelo de 4 gigabytes, isso significa esperar até que todos os 4 gigabytes sejam copiados para a memória. Isso é lento e consome muita memória imediatamente.

É aí que o memory mapping entra em cena.

**O memory mapping permite que o programa trate o arquivo no disco como se ele já estivesse na memória, sem precisar copiar tudo antes.**

Em palavras simples, em vez de carregar tudo de uma vez na largada, o programa lê apenas as partes do arquivo de que realmente precisa, exatamente no momento em que precisa delas.

Vamos usar uma analogia simples. Imagine que temos um livro bem grosso. O jeito lento seria tirar fotocópia do livro inteiro antes de ler uma única página. O memory mapping é como deixar o livro em cima da mesa e simplesmente abrir na página exata de que precisamos, só quando precisamos dela. Não copiamos o livro inteiro antes — apenas lemos as páginas sob demanda.

Veja a diferença abaixo:

```text
SEM memory mapping:

  arquivo no disco (4 GB)  ===> copia todos os 4 GB para a memória ===> só então inicia
       início lento, consome muita memória imediatamente

COM memory mapping (GGUF):

  arquivo no disco (4 GB)  --- inicia imediatamente --->
       o programa lê apenas as partes necessárias, quando precisa
       início rápido, uso eficiente de memória
```

Aqui, podemos ver que sem memory mapping o programa precisa copiar todos os 4 gigabytes antes mesmo de começar, o que é lento e pesado para a memória. Com memory mapping, o programa inicia na hora e puxa apenas as partes do modelo de que precisa, quando precisa. É por isso que um modelo GGUF inicia tão rapidamente.

O GGUF foi projetado para trabalhar em perfeita harmonia com memory mapping. Como os tensores ficam organizados de forma limpa e ordenada dentro do arquivo, o programa consegue saltar direto para qualquer tensor necessário e lê-lo diretamente. O modelo inicia rápido e utiliza a memória de forma eficiente.

É assim que o GGUF proporciona um carregamento ágil em uma máquina comum.

Se você quiser se aprofundar em Engenharia de Inferência de LLMs e Deploy em Nuvem vs. On-device, temos um programa completo sobre o tema — confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Por que o GGUF é multiplataforma e extensível

Existem mais duas qualidades do GGUF que explicam por que ele é tão amplamente adotado. Vamos entender ambas.

**Primeiro, o GGUF é multiplataforma (cross-platform).** Multiplataforma significa que ele funciona da mesma maneira em diferentes sistemas operacionais e dispositivos. O mesmo arquivo GGUF roda no Windows, macOS e Linux, e em diferentes tipos de processadores. Não precisamos de um arquivo diferente para cada sistema: baixamos um único arquivo GGUF e ele simplesmente funciona onde quer que rodemos.

**Segundo, o GGUF é extensível.** Extensível significa que é fácil adicionar novas informações ao formato sem quebrar arquivos antigos. Lembre-se de que os metadados dentro do GGUF são armazenados como simples pares chave-valor. Portanto, quando um novo tipo de modelo exige uma nova configuração, o formato simplesmente adiciona um novo par chave-valor. Programas antigos ainda conseguem ler o arquivo, e programas novos conseguem ler a nova chave. Essa era exatamente a fraqueza do antigo formato GGML, que o GGUF corrigiu.

Assim, o GGUF é portável entre máquinas e flexível o bastante para evoluir junto com novos modelos. Foi por isso que se tornou o padrão.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

Agora, vamos ver onde o GGUF é usado na prática.

## GGUF no mundo real

O GGUF é o formato utilizado pelo **[llama.cpp](/blog/como-llama-cpp-roda-llms-localmente)** e pelas ferramentas populares construídas sobre ele.

Vamos entender primeiro o `llama.cpp`. Ele é um programa open-source criado para rodar grandes modelos de linguagem de forma eficiente em computadores comuns, incluindo notebooks, usando a CPU ou a GPU. É rápido, leve e lê modelos no formato GGUF. O GGUF nasceu dentro desse ecossistema do `llama.cpp` justamente para ser o formato limpo de arquivo único utilizado por esses modelos.

Muitas ferramentas amigáveis são construídas em cima do `llama.cpp`, e todas usam GGUF:

- **[Ollama](/blog/como-funciona-ollama).** Uma ferramenta que permite baixar e rodar modelos localmente com um comando simples. Por baixo dos panos, ela usa arquivos GGUF e `llama.cpp`.
- **LM Studio.** Um aplicativo desktop com interface visual agradável onde podemos buscar modelos, baixar arquivos GGUF e conversar com eles, tudo na nossa própria máquina.

Vamos visualizar como essas peças se empilham abaixo:

```text
  +-----------------+        +-----------------+
  |     Ollama      |        |    LM Studio    |   ferramentas amigáveis que usamos
  +-----------------+        +-----------------+
            |                         |
            +------------+------------+
                         |
                +------------------+
                |    llama.cpp     |   executa o modelo com eficiência
                +------------------+
                         |
                +------------------+
                |  arquivo .gguf   |   pesos + tokenizer + metadados
                +------------------+
```

Aqui, vemos que o arquivo GGUF fica na base guardando tudo o que o modelo precisa. O `llama.cpp` lê esse arquivo e executa o modelo. As ferramentas amigáveis como Ollama e LM Studio ficam acima do `llama.cpp`, oferecendo uma forma simples de utilizá-lo. Todas elas dependem do mesmo arquivo GGUF único na base.

Em todas essas ferramentas, o fluxo é o mesmo: baixamos um único arquivo com extensão `.gguf` para o modelo e o nível de quantização desejados, a ferramenta o abre usando memory mapping, lê os pesos, o tokenizer e os metadados a partir desse único arquivo, e já começamos a conversar. Não há nada para montar nem arquivos espalhados para gerenciar.

Portanto, sempre que quisermos rodar um grande modelo de linguagem na nossa própria máquina, é muito provável que o GGUF seja o formato utilizado.

Os modelos que rodamos localmente assim costumam ser Small Language Models, compactos o bastante para caber em um notebook ou smartphone. Temos um artigo detalhado sobre [Small Language Models (SLMs)](/blog/small-language-models-slms) que explica por que modelos menores são tão importantes.

É assim que o GGUF funciona: ele empacota os pesos do modelo, o tokenizer e os metadados em um único arquivo autocontido, usa quantização para encolher os pesos e fazer modelos grandes caberem em um notebook comum, e carrega rapidamente com memory mapping — razões pelas quais se tornou o formato padrão para rodar grandes modelos de linguagem localmente.

## Perguntas Frequentes

### Qual é a diferença entre GGUF e GGML?

GGUF é o sucessor do antigo formato GGML. O GGML tornou a inferência local possível, mas não era flexível o suficiente, e adicionar novas informações ao arquivo era difícil. O GGUF resolveu isso armazenando metadados como simples pares chave-valor, permitindo adicionar novas configurações sem quebrar arquivos antigos.

### Qual nível de quantização GGUF devemos escolher?

`Q4_K_M` é um ponto de partida seguro para a maioria dos notebooks, pois equilibra muito bem tamanho e qualidade. Se as respostas parecerem um pouco abaixo do ideal e houver memória sobrando, podemos subir para `Q5_K_M` ou `Q8_0`. Um número maior significa um arquivo maior e melhor qualidade.

### Um modelo GGUF quantizado gera respostas piores?

Ligeiramente. Menos bits por peso deixam os números um pouco menos exatos, então as respostas podem ficar levemente menos precisas. Em troca, o modelo fica muito menor e mais rápido. Com mais bits, o arquivo é maior, mas as respostas ficam mais próximas do modelo original.

### Precisamos de arquivos separados de tokenizer para rodar um modelo GGUF?

Não. O GGUF armazena o vocabulário e as regras do tokenizer diretamente dentro do arquivo, junto com os pesos e os metadados. Assim, o programa não precisa de nenhum arquivo extra para entender o nosso texto. Basta baixar um único arquivo `.gguf` e começar a rodar o modelo.

### Ollama e LM Studio usam GGUF?

Sim. Tanto o Ollama quanto o LM Studio são construídos sobre o `llama.cpp` e utilizam arquivos GGUF. O arquivo GGUF guarda tudo o que o modelo precisa, o `llama.cpp` lê e executa o modelo, e essas ferramentas oferecem uma maneira simples de usá-lo.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-gguf-work).
