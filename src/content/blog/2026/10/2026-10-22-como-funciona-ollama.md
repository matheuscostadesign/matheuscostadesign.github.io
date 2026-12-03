---
title: "Ollama: como funciona por baixo do capô para gerenciar e executar LLMs locais"
description: "O Ollama permite baixar e executar LLMs localmente com um comando, gerenciando modelos compactados em memória e gerando texto via servidor em segundo plano."
slug: como-funciona-ollama
author: Matheus Costa
categories: "Inferência & Performance"
image: /assets/images/posts/2026/12/fde/how-does-ollama-work.webp
imageCaption: "Arquitetura interna do Ollama mostrando a comunicação entre cliente e servidor local para gerenciar e executar LLMs."
comments: true
---

O Ollama é uma ferramenta gratuita que nos permite baixar e executar LLMs no nosso próprio computador com um único comando simples. Ele funciona rodando um pequeno servidor em segundo plano que baixa arquivos de modelos compactados, carrega esses modelos na memória e utiliza um motor rápido para gerar texto quando enviamos um prompt.

Neste artigo, vamos aprender como o Ollama funciona. Também veremos por que os arquivos de modelo precisam ser reduzidos antes de caberem em um notebook, como o cliente e o servidor do Ollama conversam entre si, o que acontece passo a passo quando digitamos um comando, como os modelos são baixados, armazenados e carregados na CPU e na GPU, o que é um Modelfile, como outros aplicativos usam o Ollama por meio de sua API e onde ele funciona bem e onde apresenta limitações.

Vamos abordar os seguintes tópicos:

- O que significa executar um LLM localmente?
- O que é o Ollama?
- O grande problema: os modelos são enormes
- Quantização e o formato de arquivo GGUF
- A arquitetura: cliente e servidor
- O que acontece quando executamos um modelo?
- Como os modelos são baixados e armazenados
- Como o modelo é executado na CPU e na GPU
- O que é um Modelfile?
- Usando o Ollama via código por meio da sua API
- Onde funciona bem e onde falha

## O que significa executar um LLM localmente?

Antes de mergulharmos no Ollama, precisamos saber o que significa executar um LLM localmente.

Um LLM (Large Language Model) lê um prompt e escreve uma resposta, um pequeno pedaço de texto por vez. Esses pequenos pedaços de texto são chamados de **[tokens](/blog/tokenizacao-em-llms)**. Um token geralmente é uma palavra ou parte de uma palavra.

Quando usamos um LLM em um site, o modelo não está rodando no nosso computador. Nossa mensagem viaja pela internet até um grande servidor pertencente a uma empresa, o modelo é executado lá e a resposta viaja de volta para nós.

**Executar um LLM localmente significa que o modelo roda no nosso próprio computador e nossas mensagens nunca saem da nossa máquina.**

Vamos comparar isso com comida. Usar um LLM online é como pedir comida em um restaurante. Executar localmente é como cozinhar em casa. Cozinhar em casa exige nossa própria cozinha e ingredientes, mas nós controlamos tudo, ninguém mais vê o que estamos comendo e funciona mesmo quando os restaurantes estão fechados.

Portanto, executar localmente nos oferece:

- **Privacidade:** Nossos dados permanecem na nossa máquina.
- **Funciona offline:** Não é necessária conexão com a internet depois que o modelo é baixado.
- **Sem custo por mensagem:** Não pagamos por cada requisição.
- **Controle total:** Escolhemos qual modelo executar e de que maneira.

Temos um artigo detalhado sobre [Deploy de Modelos na Nuvem vs. On-device](/blog/deploy-nuvem-vs-on-device-ia) que explica quando um modelo deve rodar em um servidor remoto e quando deve rodar no nosso próprio dispositivo.

No entanto, executar um LLM localmente costumava ser difícil. Precisávamos encontrar o arquivo de modelo certo, instalar várias bibliotecas, configurar a GPU e escrever código. É aqui que o Ollama entra em cena.

## O que é o Ollama?

**O Ollama é uma ferramenta open-source que facilita baixar, executar e gerenciar LLMs no nosso próprio computador.**

Em palavras simples, o Ollama faz pelos LLMs o que uma loja de aplicativos faz pelos apps. Nós apenas dizemos qual modelo queremos, e o Ollama cuida de baixá-lo, configurá-lo e executá-lo.

Depois de instalar o Ollama, podemos começar a conversar com um modelo usando apenas um comando:

```text
ollama run llama3.2
```

Aqui, `ollama run` diz ao Ollama para executar um modelo, e `llama3.2` é o nome do modelo. Se o modelo ainda não estiver no nosso computador, o Ollama faz o download primeiro. Em seguida, ele abre um chat diretamente no terminal.

Ele funciona em macOS, Windows e Linux. Agora, vamos entender o que acontece por trás desse comando simples.

## O grande problema: os modelos são enormes

Um LLM é composto por bilhões de números chamados **pesos** (*weights*). Esses pesos são o que o modelo aprendeu durante o treinamento.

Normalmente, cada peso é armazenado usando 16 bits, o que equivale a 2 bytes.

Vamos calcular o tamanho de um modelo com 8 bilhões de pesos:

```text
8 bilhões de pesos x 2 bytes = 16 GB
```

Aqui, podemos ver que mesmo um modelo de porte médio precisa de 16 GB apenas para armazenar seus pesos. Muitos notebooks têm apenas 8 GB ou 16 GB de memória no total, e essa memória também é necessária para o sistema operacional e outros aplicativos.

Além disso, para gerar cada token individual, o computador precisa ler todos esses pesos. Portanto, um arquivo maior significa respostas mais lentas.

**Planejando sua transição para a área de IA?**

Não importa em qual domínio de tecnologia você trabalha hoje, com dedicação você pode migrar para papéis como:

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

A pergunta é: como fazemos isso caber em um notebook comum? A resposta é: nós reduzimos os números.

## Quantização e o formato de arquivo GGUF

**[Quantização](/blog/quantizacao-de-modelos-llms) significa armazenar cada peso com menos bits — por exemplo, 4 bits em vez de 16 bits.**

Em palavras simples, é como arredondar preços. Em vez de escrever 49,97, escrevemos 50. Perdemos um pouco de detalhe, mas o número fica menor.

Vamos refazer a conta para o mesmo modelo de 8 bilhões de pesos:

```text
16 bits: 8 bilhões x 2 bytes   = 16 GB
4 bits:  8 bilhões x 0,5 bytes =  4 GB  (um pouco mais na prática)
```

Aqui, podemos ver que a versão de 4 bits é cerca de quatro vezes menor. Agora ela cabe facilmente em um notebook e também roda mais rápido, pois há menos dados para ler a cada token. A qualidade da resposta cai muito pouco.

A maioria dos modelos que o Ollama baixa por padrão já vem quantizada em torno de 4 bits.

Esses modelos reduzidos são salvos em um formato de arquivo chamado **[GGUF](/blog/formato-gguf-como-funciona)**. O GGUF é o formato usado para armazenar modelos executados na **GGML**, uma biblioteca para rodar LLMs com eficiência. Um arquivo GGUF empacota tudo o que um modelo precisa em um único arquivo:

- Os pesos quantizados.
- Os detalhes da arquitetura do modelo, como quantas camadas ele possui.
- O **tokenizador**, que é a parte responsável por dividir o texto em tokens e converter tokens de volta em texto.

O GGUF vem do projeto **[llama.cpp](/blog/como-llama-cpp-roda-llms-localmente)**. O llama.cpp é um programa open-source muito popular, escrito em C e C++, que executa LLMs com altíssima eficiência em computadores comuns, incluindo máquinas sem uma GPU potente. O Ollama foi construído sobre o llama.cpp e sua biblioteca base GGML. Versões mais recentes do Ollama também contam com um motor próprio para alguns modelos, construído sobre a mesma biblioteca GGML.

Assim, a matemática pesada de executar o modelo é feita por esse motor. Um programa que executa um modelo treinado para produzir respostas é chamado de **motor de inferência** (*inference engine*). O Ollama é a camada superior que cuida de todo o resto.

Para aprender Quantização, Otimizações e Engenharia de Inferência de LLMs em profundidade, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## A arquitetura: cliente e servidor

Agora, vamos entender como o Ollama é organizado.

O Ollama possui duas partes:

- **O servidor:** Um programa que roda em segundo plano. Ele gerencia os modelos, carrega-os na memória e os executa. Ele é iniciado com `ollama serve`, e o aplicativo de desktop o inicia automaticamente para nós.
- **O cliente:** O componente que envia requisições ao servidor. O comando `ollama` que digitamos no terminal é um cliente. Porém, qualquer outro aplicativo também pode atuar como cliente.

Eles conversam entre si usando **HTTP**. O servidor escuta no endereço `http://localhost:11434`. Aqui, `localhost` significa "este mesmo computador", e `11434` é a **porta**, que funciona como o número de uma porta onde o servidor aguarda requisições.

```text
+---------------+   +---------------+   +---------------+
|  CLI ollama   |   |  App Python   |   |  App de chat  |
|   (cliente)   |   |   (cliente)   |   |   (cliente)   |
+---------------+   +---------------+   +---------------+
        ↓                   ↓                   ↓
        +-------------------+-------------------+
                            ↓
                    Requisições HTTP
                            ↓
          +---------------------------------+
          |  Servidor Ollama (porta 11434)  |
          |  - gerencia modelos             |
          |  - carrega na memória           |
          |  - executa o motor de inferência|
          +---------------------------------+
                            ↓
                    +---------------+
                    |   CPU / GPU   |
                    +---------------+
```

Aqui, podemos ver que muitos clientes diferentes podem usar o mesmo servidor Ollama. Existe um único servidor e um único local onde os modelos ficam armazenados, e todos os aplicativos no nosso computador podem utilizá-lo.

## O que acontece quando executamos um modelo?

Agora, vamos acompanhar o que acontece quando digitamos `ollama run llama3.2` e fazemos uma pergunta.

**Passo 1:** O cliente entra em contato com o servidor. O comando `ollama` envia uma requisição para o servidor em `localhost:11434`.

**Passo 2:** O servidor verifica se o modelo está no disco. Se não estiver, o servidor faz o download na biblioteca de modelos do Ollama pela internet. Veremos como isso funciona na próxima seção.

**Passo 3:** O servidor carrega o modelo na memória. Ele lê o arquivo GGUF e coloca os pesos na memória da [GPU](/blog/como-gpu-funciona-deep-learning), na memória RAM comum do computador ou em uma combinação de ambas. Isso pode levar alguns segundos.

**Passo 4:** O prompt é preparado. Cada modelo espera a conversa em um formato específico, com marcadores que indicam onde começam as instruções de sistema, a mensagem do usuário e a resposta do assistente. Esse formato é chamado de **chat template**. O Ollama envolve nossa mensagem automaticamente no template correto para aquele modelo.

**Passo 5:** O prompt é convertido em tokens. O tokenizador divide o texto em tokens, e cada token vira um número.

**Passo 6:** O modelo gera a resposta. O motor executa o modelo para prever o próximo token, adiciona esse token ao texto e repete o processo. Isso acontece repetidamente até que a resposta esteja completa.

**Passo 7:** A resposta é enviada por [streaming](/blog/token-streaming-em-llms). Cada novo token é enviado de volta ao cliente assim que fica pronto. É por isso que vemos as palavras aparecerem uma a uma na tela, em vez de esperar pela resposta inteira.

**Passo 8:** O modelo permanece na memória por um tempo. Após a resposta, o modelo não é removido imediatamente. Por padrão, o Ollama mantém o modelo carregado por 5 minutos. Se fizermos outra pergunta dentro desse intervalo, a resposta começa instantaneamente porque o Passo 3 é pulado. Se nada acontecer por 5 minutos, o modelo é descarregado para liberar memória. Podemos alterar esse tempo com uma configuração chamada `keep_alive`.

É assim que um único comando simples se transforma em um chat completo com um LLM local.

## Como os modelos são baixados e armazenados

Agora, vamos ver como o Passo 2 funciona.

O Ollama tem uma biblioteca online de modelos em ollama.com. Cada modelo tem um nome e uma **tag**, como `llama3.2:3b` ou `qwen2.5:7b`. A tag geralmente indica o tamanho ou a versão. Se não informarmos uma tag, o Ollama usa a padrão, chamada `latest`.

Podemos baixar um modelo sem executá-lo, da seguinte forma:

```text
ollama pull llama3.2
```

Aqui, `pull` baixa o modelo e o armazena no nosso computador para que fique pronto para uso posterior.

Um modelo no Ollama não é armazenado como um único arquivo com nome. Ele é armazenado como um conjunto de peças chamadas **camadas** (*layers*). Uma camada é o grande arquivo GGUF com os pesos. Outras camadas menores guardam itens como o chat template, as configurações padrão e a licença.

Há também um pequeno arquivo chamado **manifest**. Ele é uma lista que informa quais camadas compõem aquele modelo.

Cada camada é salva com um nome gerado a partir do seu **hash**. Um hash é uma impressão digital curta calculada a partir do conteúdo de um arquivo. O mesmo conteúdo sempre gera a mesma impressão digital.

Por que isso é útil? Suponha que criemos duas versões personalizadas do mesmo modelo, cada uma com uma instrução de sistema diferente. Ambas as versões usam exatamente o mesmo arquivo de pesos. Como a camada de pesos tem o mesmo hash, o Ollama a armazena apenas uma vez. Apenas as pequenas camadas diferentes são armazenadas separadamente. Isso economiza muito espaço em disco.

Por exemplo, em um Mac, esses arquivos ficam em uma pasta chamada `.ollama/models` dentro da nossa pasta pessoal (*home*).

Podemos gerenciar nossos modelos com alguns comandos simples:

```text
ollama list
ollama ps
ollama rm llama3.2
```

Aqui, `list` mostra todos os modelos baixados no disco, `ps` mostra os modelos carregados na memória naquele momento e `rm` remove do disco um modelo de que não precisamos mais.

## Como o modelo é executado na CPU e na GPU

Agora, a próxima grande pergunta é: onde a matemática pesada realmente acontece?

O modelo pode rodar na **CPU** ou na **GPU**. Uma GPU consegue realizar milhares de cálculos ao mesmo tempo. LLMs precisam exatamente desse tipo de processamento, então uma GPU os torna muito mais rápidos.

Quando o Ollama inicia, ele verifica qual GPU o computador possui. Ele oferece suporte a GPUs NVIDIA, diversas GPUs AMD e chips Apple Silicon nos Macs. No Apple Silicon, a CPU e a GPU compartilham a mesma memória, o que funciona muito bem para LLMs.

Um LLM é construído por muitas **camadas** empilhadas umas sobre as outras. Aqui, camada significa uma etapa de computação do modelo, e não a camada de armazenamento que vimos anteriormente. A entrada passa pela primeira camada, depois pela segunda, e assim por diante, até a última.

O Ollama decide quantas dessas camadas do modelo cabem na memória da GPU:

- Se o modelo inteiro couber, todas as camadas vão para a GPU. Esse é o cenário mais rápido.
- Se apenas parte dele couber, algumas camadas vão para a GPU e o restante permanece na memória normal e roda na CPU. Isso é chamado de **partial offloading** (descarregamento parcial).
- Se não houver uma GPU utilizável, tudo roda na CPU.

```text
Modelo com 32 camadas, GPU comporta 20:

  [Camada 1 ... Camada 20]  -> GPU  (rápido)
  [Camada 21 ... Camada 32] -> CPU  (mais lento)
```

Aqui, podemos ver que o Ollama aproveita ao máximo qualquer hardware que tenhamos, sem precisarmos configurar nada manualmente. Podemos executar `ollama ps` para ver quanto de um modelo carregado está na GPU e quanto está na CPU.

**Nota:** A memória é necessária não apenas para os pesos, mas também para a própria conversa. À medida que o modelo lê mais texto, ele salva o trabalho feito nos tokens anteriores na memória, o que é chamado de **[KV cache](/blog/kv-cache-em-llms)**. Uma conversa mais longa exige mais memória. A quantidade máxima de texto que o modelo consegue enxergar de uma só vez é chamada de **context length** (comprimento de contexto), e um comprimento de contexto maior consome mais memória.

Se você quiser se aprofundar em Engenharia de Inferência de LLMs e Deploy em Nuvem vs. On-device, temos um programa completo sobre o tema — confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que é um Modelfile?

Agora, suponha que queiramos criar nossa própria versão de um modelo — por exemplo, uma que sempre responda como um professor amigável e com menos aleatoriedade.

O Ollama permite fazer isso com um **Modelfile**. **Um Modelfile é um pequeno arquivo de texto que descreve como construir um modelo personalizado a partir de um modelo existente.**

Em palavras simples, ele é uma receita. Ele indica de qual modelo partir e o que alterar.

Veja um exemplo de código de um Modelfile abaixo:

```text
FROM llama3.2

PARAMETER temperature 0.3
PARAMETER num_ctx 4096

SYSTEM """
Você é um professor amigável. Explique tudo com palavras simples.
"""
```

Aqui, temos:

- `FROM llama3.2` define o modelo base de onde partimos.
- `PARAMETER temperature 0.3` define a **[temperatura](/blog/temperatura-em-llms-como-funciona)**, que controla a aleatoriedade. Um valor mais baixo gera respostas mais focadas e previsíveis.
- `PARAMETER num_ctx 4096` define o comprimento de contexto para 4096 tokens.
- `SYSTEM` define a [mensagem de sistema](/blog/system-prompt-como-funciona) (*system prompt*), que é a instrução que o modelo vê antes de cada conversa.

Agora, podemos criar e executar nosso modelo personalizado da seguinte forma:

```text
ollama create teacher -f Modelfile
ollama run teacher
```

Aqui, `create` constrói um novo modelo chamado `teacher` usando a receita, e `run` inicia o chat com ele.

A melhor parte é que nenhuma nova cópia dos pesos é criada. Nosso modelo `teacher` aponta para a mesma camada de pesos que o `llama3.2`. Apenas as pequenas camadas de configuração são novas. Trata-se do mesmo compartilhamento de camadas que aprendemos anteriormente.

**Mantenha-se atualizado:** Assine a [newsletter](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Usando o Ollama via código por meio da sua API

Até agora, usamos o Ollama pelo terminal. Mas, como o servidor conversa via HTTP, qualquer programa pode utilizá-lo por meio da sua **API**.

Veja o código para enviar uma requisição de chat com Python abaixo:

```python
import requests

response = requests.post(
    "http://localhost:11434/api/chat",
    json={
        "model": "llama3.2",
        "messages": [
            { "role": "user", "content": "Why is the sky blue?" }
        ],
        "stream": False,
    },
)

print(response.json()["message"]["content"])
```

Aqui, temos:

- Enviamos uma requisição para o endereço `/api/chat` do servidor local do Ollama.
- `model` informa qual modelo usar.
- `messages` representa a conversa. Cada mensagem tem um `role`, como `user` ou `assistant`, e seu `content`.
- `stream` definido como `False` significa que queremos a resposta completa de uma vez. Por padrão, o Ollama envia a resposta em streaming, pedaço por pedaço, como vimos no terminal.
- Por fim, imprimimos o texto da resposta.

O código imprimirá a resposta do modelo explicando por que o céu é azul.

O Ollama também oferece um endereço que segue o mesmo formato de requisição da API da OpenAI, em `http://localhost:11434/v1`. Isso significa que muitos aplicativos e bibliotecas criados para a OpenAI podem usar um modelo local do Ollama apenas alterando o endereço da API.

## Onde funciona bem e onde falha

Veja a tabela abaixo comparando o uso de um serviço de LLM na nuvem com a execução de um modelo via Ollama para facilitar o entendimento.

| Ponto | Serviço de LLM na nuvem | Ollama (local) |
| --- | --- | --- |
| Onde o modelo roda | Servidores da empresa | Nosso próprio computador |
| Privacidade | Os dados são enviados pela internet | Os dados permanecem na nossa máquina |
| Internet necessária | Sim | Apenas para baixar os modelos |
| Custo | Pagamento por uso ou assinatura | Gratuito, mas exige hardware próprio |
| Tamanho do modelo | Modelos muito grandes | Limitado pela memória do nosso computador |
| Velocidade | Servidores rápidos e potentes | Depende da nossa CPU e GPU |
| Configuração | Apenas uma conta e uma chave de API | Instalar o Ollama e baixar um modelo |

**Funciona bem quando:**

- Queremos privacidade — por exemplo, ao trabalhar com anotações pessoais ou documentos confidenciais da empresa.
- Queremos desenvolver e testar aplicativos sem pagar por cada requisição.
- Precisamos trabalhar offline.
- Queremos experimentar vários modelos abertos rapidamente.

**Enfrenta limitações quando:**

- Precisamos dos maiores e mais inteligentes modelos. Eles são grandes demais para a maioria dos computadores pessoais.
- Nosso computador tem pouca memória ou não possui uma boa GPU. Nesse caso, as respostas saem lentamente.
- Precisamos atender muitos usuários ao mesmo tempo. O Ollama foi projetado principalmente para uma pessoa ou uma equipe pequena em uma única máquina. Para atender um grande volume de usuários simultâneos, ferramentas feitas para alto tráfego, como o [vLLM](/blog/como-funciona-vllm), são uma escolha mais adequada.

Para a maioria dos computadores pessoais, modelos menores são o ponto ideal. Temos um artigo detalhado sobre [Small Language Models (SLMs)](/blog/small-language-models-slms) que explica quando escolhê-los.

Agora já entendemos como o Ollama funciona por baixo do capô.

## Perguntas Frequentes

### O Ollama é gratuito para usar?

Sim. O Ollama é uma ferramenta gratuita e open-source. Não pagamos por cada requisição enviada a um modelo local. O único custo é o nosso próprio hardware, já que o modelo roda no nosso computador em vez de rodar nos servidores de uma empresa.

### O Ollama precisa de conexão com a internet?

Apenas para baixar os modelos. Depois que um modelo é baixado da biblioteca do Ollama, ele roda totalmente no nosso próprio computador, permitindo continuar usando offline. Nossos prompts e respostas nunca saem da nossa máquina.

### O Ollama consegue rodar sem uma GPU?

Sim. Se não houver uma GPU utilizável, o Ollama executa o modelo inteiro na CPU. Ele funciona, mas as respostas saem mais devagar. Quando há uma GPU disponível, o Ollama coloca nela o máximo de camadas do modelo que couberem e executa o restante na CPU.

### Aplicativos feitos para a API da OpenAI conseguem usar o Ollama?

Sim. O Ollama disponibiliza um endereço compatível com o mesmo formato de requisição da API da OpenAI, em `http://localhost:11434/v1`. Assim, muitos aplicativos e bibliotecas feitos para a OpenAI podem usar um modelo local do Ollama apenas trocando o endereço para onde enviam as requisições.

### Por que a primeira resposta do Ollama é mais lenta que as seguintes?

A primeira requisição precisa carregar o modelo do disco para a memória, o que pode levar alguns segundos. Depois disso, o Ollama mantém o modelo carregado por 5 minutos por padrão, então as perguntas seguintes pulam a etapa de carregamento e a resposta começa instantaneamente. Podemos alterar esse tempo por meio da configuração `keep_alive`.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-ollama-work).
