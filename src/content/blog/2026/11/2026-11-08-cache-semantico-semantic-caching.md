---
title: "Cache Semântico (Semantic Caching): como reutilizar respostas similares em LLMs"
description: "O Cache Semântico combina perguntas pelo significado e não pelas palavras exatas, permitindo que apps de IA reutilizem respostas anteriores."
slug: cache-semantico-semantic-caching
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-does-semantic-caching-work.webp
imageCaption: "Arquitetura de Cache Semântico comparando embeddings de perguntas para reutilizar respostas de LLMs por similaridade de significado."
comments: true
---

O Cache Semântico (Semantic Caching) é um tipo de cache que combina perguntas pelo seu significado em vez das palavras exatas. Assim, se uma nova pergunta significa a mesma coisa que uma pergunta anterior, a aplicação de IA pode reutilizar a resposta salva.

Neste artigo, vamos aprender como funciona o Cache Semântico. Também veremos por que o cache tradicional não é suficiente para aplicações de IA, como o Cache Semântico usa embeddings e similaridade para reutilizar respostas anteriores e como definir o limiar (*threshold*) correto faz tudo funcionar no mundo real.

Vamos abordar os seguintes tópicos:

- O que é um cache?
- O problema do cache tradicional para aplicações de IA
- O que é Cache Semântico?
- O que são embeddings?
- O que é similaridade entre embeddings?
- Como o Cache Semântico funciona passo a passo?
- Um passo a passo numérico
- Definindo o limiar de similaridade (similarity threshold)
- Vantagens do Cache Semântico
- Pontos de atenção

## O que é um cache?

Um **cache** é um local onde armazenamos a resposta para uma pergunta, de modo que na próxima vez que a mesma pergunta chegar, possamos retornar a resposta salva instantaneamente.

Em palavras simples, um cache é uma memória de respostas anteriores.

Digamos que um amigo nos pergunte: "Qual é a capital da França?" Nós respondemos: "Paris." Se o mesmo amigo fizer a mesma pergunta novamente, não precisamos pensar de novo. Simplesmente dizemos "Paris" porque lembramos da resposta.

Essa memória de respostas anteriores é o cache. Ele economiza tempo e economiza esforço.

É exatamente assim que um cache funciona em software também. Na primeira vez, fazemos o trabalho pesado e calculamos a resposta. Depois disso, nós a armazenamos. Na próxima vez, retornamos a resposta armazenada diretamente.

## O problema do cache tradicional para aplicações de IA

Agora, vamos entender por que o cache comum não é suficiente para aplicações de IA.

Suponha que estamos construindo um aplicativo que usa um **Large Language Model**, como os que alimentam ferramentas como o ChatGPT. Toda vez que um usuário faz uma pergunta, nossa aplicação envia essa pergunta ao modelo, o modelo processa e então retorna uma resposta.

Mas existe um porém. Enviar uma pergunta ao modelo custa dinheiro e também leva tempo. Se mil usuários perguntarem a mesma coisa, pagamos mil vezes e cada usuário precisa esperar.

Então, pensamos em usar cache. Armazenamos cada pergunta e sua resposta. Na próxima vez em que exatamente a mesma pergunta chegar, retornamos a resposta armazenada.

Isso é chamado de **cache de correspondência exata (exact-match caching)**. Ele compara a pergunta palavra por palavra, letra por letra.

Vamos ver o problema com um exemplo. Suponha que dois usuários façam estas perguntas:

- Usuário 1: "Qual é a capital da França?"
- Usuário 2: "Me diga qual é a cidade capital da França."

Para nós, humanos, ambas as perguntas significam a mesma coisa. A resposta é "Paris" nos dois casos.

Mas, para o cache de correspondência exata, essas duas perguntas são completamente diferentes. As palavras são diferentes, a ordem é diferente, então o cache acha que são duas perguntas distintas. Ele enviará a segunda pergunta para o modelo novamente, e pagaremos de novo.

O problema dessa abordagem é que ela entende apenas letras, não significado. As pessoas perguntam a mesma coisa de muitas maneiras diferentes, de modo que o cache quase nunca encontra correspondência.

Precisávamos de uma solução para isso, e o Cache Semântico foi criado para resolver esse problema.

## O que é Cache Semântico?

O **Cache Semântico** é um cache que combina perguntas pelo seu significado em vez de suas palavras exatas.

Vamos decompor o termo para entendê-lo melhor.

> Cache Semântico = Semântico + Cache

A palavra "semântico" significa simplesmente "relacionado ao significado". Portanto, Cache Semântico é cache baseado em significado.

Em palavras simples, se uma nova pergunta significa a mesma coisa que uma pergunta antiga, retornamos a resposta antiga, mesmo que as palavras sejam diferentes.

Voltando ao nosso exemplo, "Qual é a capital da França?" e "Me diga qual é a cidade capital da França." significam a mesma coisa. Portanto, o Cache Semântico trata as duas como uma correspondência e retorna "Paris" sem consultar o modelo novamente.

Essa é a beleza do Cache Semântico. Ele entende intenção, e não apenas texto.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para funções como:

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

O [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School foi estruturado para levar você até lá.

Agora, a próxima grande pergunta é: como um computador entende o significado de uma frase? Um computador só entende números. É aqui que entram os [embeddings](/blog/o-que-sao-embeddings).

## O que são embeddings?

Um **embedding** é uma lista de números que representa o significado de um trecho de texto.

Em palavras simples, um embedding transforma uma frase em números, de tal maneira que frases com significado semelhante recebem números semelhantes.

Vamos entender isso com uma imagem simples na mente. Imagine um grande mapa. Nesse mapa, cada frase se torna um único ponto. Frases que significam a mesma coisa caem próximas umas das outras. Frases que significam coisas muito diferentes caem distantes entre si.

Para facilitar o entendimento, considere este mapa:

- "Qual é a capital da França?" cai em um ponto.
- "Me diga qual é a cidade capital da França." cai muito perto dele, porque o significado é quase o mesmo.
- "Como faço um bolo de chocolate?" cai muito longe, porque o significado é totalmente diferente.

Assim, o embedding é apenas o endereço desse ponto no mapa, escrito como uma lista de números.

Vamos visualizar esse mapa de significado abaixo:

```text
   significado
      ^
      |
      |   [pergunta sobre capital da França]
      |   [pergunta sobre cidade capital da França]   <- próximos, mesmo significado
      |
      |
      |
      |                          [como fazer bolo de chocolate]  <- longe, diferente
      |
      +-----------------------------------------------------------> significado
```

Aqui, podemos ver que as duas perguntas sobre a capital da França caem próximas uma da outra, porque significam quase a mesma coisa. A pergunta sobre fazer um bolo cai bem distante, porque seu significado é completamente diferente. Essa proximidade no mapa é exatamente o que mediremos mais adiante.

Um embedding real possui centenas de números. Mas, para fins de entendimento, vamos imaginar que cada embedding tenha apenas dois números. Podemos escrevê-los assim:

```text
"Qual é a capital da França?"                  -> [0.91, 0.10]
"Me diga qual é a cidade capital da França."   -> [0.89, 0.12]
"Como faço um bolo de chocolate?"              -> [0.05, 0.95]
```

Aqui, podemos notar que as duas primeiras listas de números estão muito próximas uma da outra. A terceira está bem distante. Isso corresponde ao nosso entendimento, porque as duas primeiras perguntas significam a mesma coisa e a terceira significa algo completamente diferente.

É assim que um modelo converte significado em números. Usamos um modelo especial chamado **[modelo de embedding](/blog/modelo-de-embedding-como-funciona)** para criar esses números para qualquer texto que fornecermos.

Para aprender embeddings, Bancos de Dados Vetoriais e RAG em profundidade, todos esses temas são abordados no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## O que é similaridade entre embeddings?

Agora que aprendemos sobre embeddings, é hora de aprender como comparamos dois embeddings.

**Similaridade** é um número que nos diz o quão próximos dois embeddings estão em significado.

Em palavras simples, pegamos duas listas de números e calculamos uma única pontuação (*score*). Uma pontuação alta significa que os significados estão próximos. Uma pontuação baixa significa que os significados estão distantes.

A pontuação mais comum usada aqui é chamada de **[similaridade de cosseno (cosine similarity)](/blog/similaridade-de-cosseno-embeddings)**. Não precisamos aprender a matemática por trás dela hoje. Só precisamos lembrar de uma coisa.

> Pontuação de similaridade mais alta significa significado mais próximo.

Para facilitar o entendimento, a pontuação geralmente varia de 0 a 1.

- Uma pontuação próxima de 1 significa que as duas frases significam quase a mesma coisa.
- Uma pontuação próxima de 0 significa que as duas frases significam coisas muito diferentes.

Assim, quando uma nova pergunta chega, encontramos o seu embedding e o comparamos com os embeddings de todas as nossas perguntas salvas. Se alguma pergunta salva tiver uma pontuação de similaridade alta o suficiente, nós a tratamos como uma correspondência.

## Como o Cache Semântico funciona passo a passo?

Antes de vermos o fluxo completo, vamos mapear cada componente para um papel simples do mundo real para facilitar a compreensão.

| Componente no Cache Semântico | Papel no mundo real |
| --- | --- |
| Modelo de embedding | Um tradutor que transforma uma frase em números |
| Embedding | O endereço de uma frase no mapa de significado |
| Pontuação de similaridade | Um juiz que informa o quão próximos dois significados estão |
| Limiar (Threshold) | Uma regra que decide se é "próximo o suficiente ou não" |
| Cache | Um caderno com perguntas anteriores e suas respostas |

Agora, vamos juntar tudo e ver o fluxo completo.

**Passo 1:** Um usuário envia uma pergunta para a nossa aplicação.

**Passo 2:** Convertemos a pergunta em um embedding usando o modelo de embedding. Agora a pergunta é uma lista de números.

**Passo 3:** Comparamos esse embedding com os embeddings de todas as perguntas já armazenadas no nosso cache. Calculamos uma pontuação de similaridade para cada uma.

**Passo 4:** Encontramos a pergunta salva com a maior pontuação de similaridade.

**Passo 5:** Agora, a decisão. Se a maior pontuação estiver acima de um limite escolhido, chamamos isso de **cache hit**. Retornamos a resposta salva diretamente, sem chamar o modelo. Isso é rápido e gratuito.

**Passo 6:** Se nenhuma pergunta salva ultrapassar esse limite, chamamos isso de **cache miss**. Enviamos a pergunta para o modelo, obtemos uma resposta nova e então armazenamos a nova pergunta, seu embedding e sua resposta no cache para o futuro.

É assim que o Cache Semântico entrega respostas com base no significado.

Podemos visualizar o fluxo completo abaixo:

```text
        Pergunta do usuário
                 |
                 v
   +---------------------------+
   |    Modelo de embedding    |   (transforma texto em números)
   +---------------------------+
                 |
                 v
   +---------------------------+
   |     Buscar no cache       |   (compara com embeddings salvos)
   |   pela melhor pontuação   |
   +---------------------------+
                 |
                 v
       pontuação >= limiar ?
          /            \
        sim            não
         |              |
         v              v
  +-------------+  +------------------------+
  |  Cache hit  |  |      Cache miss        |
  |  retorna    |  | consulta o modelo e    |
  |  resposta   |  | armazena a nova        |
  |  salva      |  | pergunta + resposta    |
  +-------------+  +------------------------+
```

Aqui, podemos ver que toda pergunta primeiro se transforma em números através do modelo de embedding. Em seguida, buscamos no cache a pergunta salva mais próxima e sua pontuação. Se a pontuação ultrapassar o limiar, seguimos o caminho da esquerda e retornamos a resposta salva, o que é um cache hit. Se não ultrapassar, seguimos o caminho da direita, consultamos o modelo para obter uma nova resposta e a armazenamos, o que é um cache miss.

Em um sistema real, esses embeddings salvos vivem em um [banco de dados vetorial](/blog/banco-de-dados-vetorial-vector-database) projetado para armazenar embeddings e encontrar os mais próximos rapidamente usando [busca Approximate Nearest Neighbor (ANN)](/blog/busca-ann-approximate-nearest-neighbor).

Vamos ver esse fluxo em código simples abaixo:

```python
def get_answer(question):
    new_embedding = embed(question)

    best_match, score = search_cache(new_embedding)

    if score >= 0.85:
        return best_match.answer

    answer = ask_model(question)
    store_in_cache(question, new_embedding, answer)
    return answer
```

Aqui, podemos ver toda a ideia em um só lugar. A função `embed` transforma a pergunta em números. A função `search_cache` encontra a pergunta salva mais próxima e sua pontuação de similaridade `score`. Se o `score` for alto o suficiente — que é `0.85` no nosso exemplo — retornamos a resposta salva. Caso contrário, consultamos o modelo e salvamos o novo resultado para que a próxima pergunta semelhante se torne um cache hit.

Aqui, o número `0.85` é o limite sobre o qual falamos. Ele é chamado de **limiar de similaridade (similarity threshold)**, e vamos entendê-lo em detalhes a seguir.

## Um passo a passo numérico

A melhor forma de aprender isso é usando um exemplo. Vamos percorrer passo a passo com números.

Suponha que nosso cache já tenha uma pergunta salva.

- Pergunta salva: "Qual é a capital da França?"
- Resposta salva: "Paris"

Agora, um novo usuário envia uma pergunta, e nós a comparamos com nossa pergunta salva.

**Passo 1:** A nova pergunta é "Me diga qual é a cidade capital da França." Calculamos seu embedding e comparamos com o salvo. A pontuação de similaridade resulta em `0.93`. Nosso limiar é `0.85`. Como `0.93` é maior que `0.85`, isso é um cache hit. Retornamos "Paris" instantaneamente e não chamamos o modelo.

**Passo 2:** A nova pergunta é "Qual é a população da França?" Calculamos seu embedding e comparamos. A pontuação de similaridade resulta em `0.40`. Isso está abaixo de `0.85`, portanto é um cache miss. Enviamos a pergunta ao modelo, obtemos a resposta nova e a armazenamos no cache.

**Passo 3:** A nova pergunta é "Como faço um bolo de chocolate?" Calculamos seu embedding e comparamos. A pontuação de similaridade resulta em `0.05`. Isso está muito abaixo de `0.85`, então é novamente um cache miss. Enviamos ao modelo e armazenamos a nova resposta.

Aqui, podemos perceber o padrão. Mesmo significado gera uma pontuação alta e se torna um cache hit. Significado diferente gera uma pontuação baixa e se torna um cache miss. É exatamente isso que queríamos.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Definindo o limiar de similaridade (similarity threshold)

O **limiar de similaridade (similarity threshold)** é o limite que escolhemos para decidir se uma nova pergunta é próxima o suficiente de uma pergunta salva.

Esse único número é muito importante, então vamos entendê-lo com cuidado.

Se definirmos o limiar alto demais, como `0.99`, quase nada corresponderá. Apenas uma cópia exata passaria. Perdemos a maior parte do benefício do Cache Semântico.

Se definirmos o limiar baixo demais, como `0.50`, perguntas muito diferentes começam a corresponder. Podemos acabar retornando uma resposta errada. Por exemplo, "capital da França" poderia corresponder erroneamente a "capital da Alemanha" e retornar a cidade errada.

Portanto, o limiar é um equilíbrio. Um valor em torno de `0.85` a `0.95` funciona bem para muitas aplicações, mas o valor ideal depende do nosso caso de uso. Precisamos testá-lo com perguntas reais dos nossos usuários e ajustá-lo.

> Um limiar alto significa menos correspondências, porém respostas mais seguras. Um limiar baixo significa mais correspondências, porém maior risco de uma resposta errada.

Para aprender embeddings, Bancos de Dados Vetoriais e RAG em profundidade, todos esses temas são abordados no [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Vantagens do Cache Semântico

Agora, vamos ver rapidamente por que o Cache Semântico é tão útil.

**Vantagens:**

- Economiza dinheiro, porque chamamos o modelo caro com muito menos frequência.
- É muito mais rápido, porque retornar uma resposta salva leva muito menos tempo em comparação a consultar o modelo.
- Reduz a carga sobre o modelo, permitindo que nossa aplicação atenda muito mais usuários.
- Combina perguntas pelo significado, funcionando mesmo quando os usuários formulam a mesma coisa de maneiras diferentes.

É assim que o Cache Semântico torna nossas aplicações de IA mais baratas e mais rápidas ao mesmo tempo.

O Cache Semântico é uma maneira de reduzir o custo de chamadas a LLMs. Outra é o *prompt caching*, que reutiliza o trabalho interno do modelo em um prefixo de prompt repetido. Há um artigo detalhado sobre [como funciona o Prompt Caching](/blog/prompt-caching-como-funciona) que explica isso passo a passo.

## Pontos de atenção

O Cache Semântico é poderoso, mas precisamos usá-lo com cuidado. Veja alguns pontos importantes a considerar.

Primeiro, ele funciona melhor para perguntas cujas respostas não mudam rapidamente. Uma pergunta como "Qual é a capital da França?" é perfeita, porque a resposta permanece a mesma. Mas uma pergunta como "Como está o clima agora?" não é uma boa escolha, pois a resposta correta muda a cada hora.

Segundo, precisamos escolher um bom limiar. Como aprendemos, um limiar mal escolhido pode tanto anular o benefício quanto retornar respostas erradas.

Terceiro, pode ser necessário limpar ou atualizar o cache de tempos em tempos, para que respostas antigas não permaneçam lá para sempre quando a resposta real já tiver mudado.

Há também um artigo detalhado sobre [como funciona um LLM Gateway](/blog/llm-gateway-como-funciona) que mostra como um cache semântico trabalha junto com roteamento, *rate limiting* e controle de custos em uma única camada compartilhada.

Agora entendemos como o Cache Semântico funciona. Começamos por um cache simples, vimos por que o cache de correspondência exata falha em aplicações de IA, aprendemos sobre embeddings e similaridade e, por fim, reunimos tudo em um fluxo claro passo a passo com um exemplo numérico.

## Perguntas Frequentes

### Qual é a diferença entre cache semântico e prompt caching?

O cache semântico reutiliza a resposta final salva quando uma nova pergunta significa a mesma coisa que uma antiga, de modo que o modelo nem chega a ser chamado. Já o prompt caching reutiliza o trabalho interno do modelo em um prefixo de prompt repetido. Ambos ajudam a reduzir o custo das chamadas a LLMs.

### O cache semântico pode retornar uma resposta errada?

Sim, se o limiar de similaridade estiver definido baixo demais. Com um limiar baixo como 0.50, perguntas muito diferentes começam a corresponder. Por exemplo, uma pergunta sobre a capital da França poderia corresponder erroneamente a uma pergunta sobre a capital da Alemanha e retornar a cidade errada. Precisamos testar o limiar com perguntas reais dos usuários.

### O cache semântico é adequado para perguntas como a previsão do tempo atual?

Não. O cache semântico é mais indicado para perguntas cujas respostas não mudam rapidamente, como a capital da França. Uma pergunta sobre o clima neste momento não é uma boa escolha, porque a resposta correta muda a cada hora. Também podemos atualizar o cache periodicamente para que respostas antigas não fiquem salvas para sempre.

### Onde os embeddings são armazenados em um cache semântico?

Em um sistema real, os embeddings salvos ficam em um banco de dados vetorial. Um banco de dados vetorial é projetado para armazenar embeddings e encontrar os mais próximos rapidamente usando busca Approximate Nearest Neighbor. Cada registro guarda a pergunta, seu embedding e sua resposta.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-semantic-caching-work).
