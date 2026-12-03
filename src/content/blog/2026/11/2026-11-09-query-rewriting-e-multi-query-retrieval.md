---
title: "Query Rewriting e Multi-Query Retrieval: como reescrever consultas no RAG"
description: "Entenda como Query Rewriting e Multi-Query Retrieval usam LLMs para reescrever e expandir consultas de usuários, elevando a precisão da busca no RAG."
slug: query-rewriting-e-multi-query-retrieval
author: Matheus Costa
categories: "RAG & Busca Vetorial"
image: /assets/images/posts/2026/12/fde/how-do-query-rewriting-and-multi-query-retrieval-work.webp
imageCaption: "Ilustração conceitual sobre Query Rewriting, Multi-Query Retrieval e Reciprocal Rank Fusion para melhorar buscas em sistemas de RAG."
comments: true
---

Query Rewriting e Multi-Query Retrieval são duas formas de melhorar a etapa de busca de um sistema de IA. O Query Rewriting usa um LLM para transformar a pergunta confusa do usuário em uma única consulta de busca clara, enquanto o Multi-Query Retrieval usa um LLM para transformar a pergunta em várias consultas de busca diferentes, pesquisa com todas elas e mescla os resultados.

Neste artigo, vamos aprender como funcionam o Query Rewriting e o Multi-Query Retrieval. Também veremos por que a pergunta bruta do usuário costuma ser uma consulta de busca ruim, como o Query Rewriting corrige perguntas vagas, perguntas de acompanhamento e perguntas mal formuladas, como o Multi-Query Retrieval busca sob vários ângulos, como os resultados de múltiplas buscas são combinados usando Reciprocal Rank Fusion, como essas duas técnicas diferem entre si e quando usar cada uma delas.

Vamos abordar os seguintes tópicos:

- O problema: a pergunta do usuário não é uma boa consulta de busca
- O que é Query Rewriting?
- Como o Query Rewriting funciona?
- Tipos de Query Rewriting
- Query Rewriting em código
- O problema que o Query Rewriting não resolve
- O que é Multi-Query Retrieval?
- Como o Multi-Query Retrieval funciona?
- Como mesclamos os resultados? Reciprocal Rank Fusion
- Multi-Query Retrieval em código
- Query Rewriting vs Multi-Query Retrieval
- Onde funcionam bem e onde falham

## O problema: a pergunta do usuário não é uma boa consulta de busca

Query Rewriting e Multi-Query Retrieval são usados na etapa de recuperação do **[RAG](/blog/como-funciona-rag-retrieval-augmented-generation)** (Retrieval-Augmented Generation), na qual pesquisamos nos nossos documentos, escolhemos os trechos de texto chamados **[chunks](/blog/estrategias-de-chunking-para-rag)** que têm maior relação com a pergunta e os entregamos a um LLM antes de ele responder.

O fluxo se parece com o abaixo:

```text
Pergunta do usuário -> Retriever -> Melhores chunks -> LLM -> Resposta
```

**Se a recuperação trouxer os chunks errados, o LLM frequentemente dará uma resposta errada.**

E a recuperação depende totalmente do texto com o qual fazemos a busca. Esse texto é chamado de **consulta de busca** (search query).

Em um sistema de RAG simples, pesquisamos usando a pergunta do usuário exatamente como ele a digitou. Mas usuários reais não digitam consultas de busca perfeitas.

Vamos ver algumas situações reais:

- **Perguntas de acompanhamento (follow-up):** O usuário primeiro pergunta: "Qual é a política de reembolso do plano Pro?". Em seguida, pergunta: "E quanto ao Básico?". Se pesquisarmos por "E quanto ao Básico?", o retriever não faz ideia de que estamos falando sobre reembolso.
- **Perguntas vagas:** "Meu negócio parou de funcionar depois da atualização." Qual negócio? Qual atualização?
- **Palavras diferentes:** O usuário pergunta: "Como recebo meu dinheiro de volta?", mas nossos documentos falam em "processo de reembolso". Uma busca por palavras-chave não encontra correspondência entre eles.
- **Ruído extra:** "Oi, espero que esteja bem, dúvida rápida, meu gerente me perguntou, quantos dias de licença temos por ano?". A maior parte dessas palavras não ajuda na busca.
- **Várias perguntas em uma:** "Compare a duração da bateria e o preço do celular A e do celular B." Isso exige informações de vários lugares diferentes.

Em todos esses casos, o retriever traz chunks fracos e o LLM entrega uma resposta ruim.

É aí que entra o Query Rewriting para resolver o problema.

## O que é Query Rewriting?

**Query Rewriting é uma etapa em que um LLM reescreve a pergunta do usuário em uma consulta clara, completa e amigável para busca antes de pesquisarmos.**

É como ir a uma grande biblioteca e perguntar ao bibliotecário: "Quero aquele livro sobre o menino bruxo". O bibliotecário não pesquisa por "menino bruxo". Ele pesquisa por "Harry Potter". O bibliotecário reescreveu a nossa consulta.

O fluxo agora fica assim:

```text
Pergunta do usuário -> LLM reescreve -> Consulta clara -> Retriever -> Melhores chunks -> LLM -> Resposta
```

A resposta ainda é redigida usando a pergunta original do usuário. Apenas a busca utiliza a consulta reescrita.

## Como o Query Rewriting funciona?

A melhor maneira de entender isso é com um exemplo.

**Passo 1:** O usuário está conversando com um bot de suporte.

```text
Usuário: Qual é a política de reembolso do plano Pro?
Bot:     Você pode obter reembolso integral em até 30 dias.
Usuário: E quanto ao Básico?
```

**Passo 2:** Antes de pesquisar, enviamos o histórico da conversa e a última pergunta a um LLM com uma instrução como a abaixo:

```text
Given the conversation and the latest question, rewrite the latest
question as a standalone search query that contains all the needed
details. Return only the query.
```

**Passo 3:** O LLM retorna:

```text
Política de reembolso do plano Básico
```

**Passo 4:** Pesquisamos por "Política de reembolso do plano Básico". Agora, o retriever encontra o chunk exato sobre reembolsos do plano Básico.

**Passo 5:** Entregamos esse chunk e a pergunta do usuário ao LLM, e ele responde corretamente.

**Planejando sua transição para a área de IA?**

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

Nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School leva você até lá.

## Tipos de Query Rewriting

Query Rewriting é uma única ideia, mas ela é aplicada de algumas maneiras diferentes conforme o nosso caso de uso:

- **Reescrita autônoma (standalone rewriting):** Transforma uma pergunta de acompanhamento em uma pergunta completa usando o histórico da conversa. É o caso do exemplo de reembolso acima e o tipo mais comum em aplicações de chat.
- **Clarificação e limpeza:** Remove ruídos, corrige erros de ortografia e mantém apenas as palavras importantes. "Oi, dúvida rápida, quantos dias de licença temos por ano?" vira "Política de licença anual número de dias".
- **Expansão:** Adiciona termos que provavelmente aparecem nos documentos. "Como recebo meu dinheiro de volta?" vira "processo de reembolso, devolução de dinheiro, solicitar reembolso".
- **Reescrita step-back (recuo para o contexto geral):** Transforma uma pergunta muito específica em uma mais geral para encontrarmos as informações de base. "Por que meu pedido #4521 atrasou em Mumbai?" vira "Motivos para atrasos na entrega de pedidos".

Todas seguem o mesmo padrão: um LLM altera a consulta e, em seguida, fazemos a busca. Um parente próximo dessas técnicas é o [HyDE](/blog/hyde-em-rag-como-funciona), no qual o LLM escreve uma resposta hipotética em vez de uma consulta, e pesquisamos usando essa resposta.

## Query Rewriting em código

Agora, vamos ver o código para uma etapa simples de Query Rewriting. Aqui, `call_llm` envia um prompt para um LLM e retorna o texto gerado, e `retriever.search` pesquisa nos nossos chunks. Estamos omitindo os detalhes internos dessas funções para facilitar a compreensão.

```python
def rewrite_query(chat_history, question):
    prompt = f"""Given the conversation and the latest question, rewrite the
latest question as a standalone search query. Return only the query.

Conversation:
{chat_history}

Latest question: {question}"""
    return call_llm(prompt).strip()

def answer(chat_history, question):
    search_query = rewrite_query(chat_history, question)
    chunks = retriever.search(search_query, top_k=5)
    return call_llm(f"Context:\n{chunks}\n\nQuestion: {question}\nAnswer:")
```

Aqui, temos:

- `rewrite_query` monta um prompt com o histórico da conversa e a última pergunta, pedindo ao LLM uma consulta de busca limpa.
- Em `answer`, primeiro reescrevemos a pergunta e depois pesquisamos com a consulta reescrita.
- Por fim, entregamos os chunks encontrados e a pergunta original ao LLM para escrever a resposta.

Note que o usuário nunca vê a consulta reescrita. Ela é usada apenas para fazer a busca.

## O problema que o Query Rewriting não resolve

O Query Rewriting nos dá uma consulta melhor. Mas uma única consulta, por melhor que seja, olha para a pergunta apenas por um ângulo.

Suponha que o usuário pergunte: "O novo celular é bom para jogos?". As informações úteis podem estar espalhadas em vários lugares:

- Um chunk sobre o processador.
- Um chunk sobre a taxa de atualização da tela.
- Um chunk sobre aquecimento e bateria durante uso prolongado.

Uma única consulta como "desempenho em jogos do novo celular" pode encontrar o primeiro chunk, mas deixar passar os outros, porque eles usam palavras muito diferentes.

Além disso, se o LLM reescrever a consulta de um jeito ligeiramente errado, não temos nenhum plano B. Uma reescrita ruim resulta em uma recuperação ruim.

Portanto, a pergunta é: e se pesquisarmos sob vários ângulos ao mesmo tempo?

É aqui que entra o Multi-Query Retrieval.

## O que é Multi-Query Retrieval?

**Multi-Query Retrieval é um método em que um LLM cria várias versões diferentes da pergunta do usuário, pesquisamos com cada versão separadamente e, depois, mesclamos todos os resultados em uma única lista.**

É como procurar uma chave perdida em casa. Se procurarmos apenas no quarto, podemos não encontrá-la. Se três pessoas da família procurarem no quarto, na cozinha e no carro ao mesmo tempo, a chance de encontrar a chave é muito maior.

## Como o Multi-Query Retrieval funciona?

Vamos usar o mesmo exemplo de jogos no celular.

**Passo 1:** O usuário pergunta: "O novo celular é bom para jogos?".

**Passo 2:** Pedimos ao LLM para criar, digamos, 3 consultas de busca diferentes para a mesma pergunta:

```text
Consulta 1: desempenho de processador e gráficos do novo celular
Consulta 2: taxa de atualização de tela e resposta ao toque do novo celular
Consulta 3: aquecimento e duração da bateria do novo celular em uso pesado
```

**Passo 3:** Pesquisamos com cada consulta separadamente. Cada busca retorna seus próprios melhores chunks.

```text
Consulta 1 -> [chunk do processador, chunk de benchmark, ...]
Consulta 2 -> [chunk da tela, chunk de toque, ...]
Consulta 3 -> [chunk da bateria, chunk de aquecimento, ...]
```

**Passo 4:** Mesclamos todos os resultados em uma única lista e removemos duplicatas, pois o mesmo chunk pode aparecer em mais de uma consulta.

**Passo 5:** Entregamos os chunks mesclados e a pergunta original ao LLM, e ele escreve uma resposta completa cobrindo desempenho, tela e bateria.

O fluxo fica assim:

```text
                       /--> Consulta 1 -> Retriever -> resultados 1 \
Pergunta -> LLM ----------> Consulta 2 -> Retriever -> resultados 2 --> Mesclar -> LLM -> Resposta
                       \--> Consulta 3 -> Retriever -> resultados 3 /
```

**Observação:** Muitos sistemas também mantêm a pergunta original do usuário como uma das consultas, garantindo que nunca perderemos o que uma busca simples teria encontrado.

Da mesma forma, o Multi-Query Retrieval resolve o problema de "várias perguntas em uma" que vimos antes. Para "Compare a duração da bateria e o preço do celular A e do celular B", o LLM pode dividir a pergunta em consultas menores como "duração da bateria celular A", "preço celular A", "duração da bateria celular B" e "preço celular B". Dividir uma pergunta grande em perguntas menores desse modo é chamado de **decomposição de consulta** (query decomposition).

## Como mesclamos os resultados? Reciprocal Rank Fusion

Agora vem a grande questão seguinte: como mesclamos as listas?

A maneira mais simples é pegar todos os chunks de todas as listas, remover duplicatas e mantê-los. Isso é chamado de fazer a **união** (union). Funciona, mas não nos diz quais chunks são os mais importantes.

Uma forma melhor é o **Reciprocal Rank Fusion**, ou **RRF**. Quando o Multi-Query Retrieval é combinado com RRF, costuma ser chamado de **RAG-Fusion**.

**O RRF atribui a cada chunk uma pontuação baseada na sua posição em cada lista e soma essas pontuações em todas as listas.**

A fórmula é a seguinte:

**Pontuação RRF de um chunk = soma em todas as listas de 1 / (k + rank)**

Aqui, `rank` é a posição do chunk naquela lista (1 para o primeiro colocado), e `k` é uma constante, normalmente definida como 60.

A palavra "reciprocal" (recíproco) significa simplesmente "1 dividido por". Um chunk no topo de uma lista recebe uma pontuação maior do que um chunk no final. Um chunk que aparece em várias listas acumula pontuação de cada uma delas.

Vamos ver um exemplo com 3 consultas e seus 3 primeiros chunks:

```text
Consulta 1 -> [D2, D5, D1]
Consulta 2 -> [D5, D3, D2]
Consulta 3 -> [D5, D2, D4]
```

Agora, calculamos usando `k = 60`:

```text
D5: 1/(60+2) + 1/(60+1) + 1/(60+1) = 0.0161 + 0.0164 + 0.0164 = 0.0489
D2: 1/(60+1) + 1/(60+3) + 1/(60+2) = 0.0164 + 0.0159 + 0.0161 = 0.0484
D3: 1/(60+2)                        = 0.0161
D1: 1/(60+3)                        = 0.0159
D4: 1/(60+3)                        = 0.0159
```

A ordem final é D5, D2, D3 e, em seguida, D1 e D4 empatados com a mesma pontuação.

Aqui, vemos que D5 vence porque ficou perto do topo em todas as três listas. D2 fica em um segundo lugar bem próximo. Já D3, D1 e D4 apareceram em apenas uma lista cada, então vêm depois.

O RRF precisa apenas das posições, e não das pontuações brutas. Por isso, funciona mesmo quando as listas vêm de tipos diferentes de busca. Essa também é a razão pela qual o RRF é o método mais comum para mesclar resultados de busca por palavras-chave e busca semântica em [Busca Híbrida (Hybrid Search)](/blog/busca-hibrida-hybrid-search-rag).

Para dominar RAG, Vector Databases e o design de sistemas de RAG (Chat com Seus Documentos), além de construir um AI Tutor do zero, confira nosso [AI and Machine Learning Program](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Multi-Query Retrieval em código

Agora, vamos ver o código para Multi-Query Retrieval com RRF. Podemos escrevê-lo da seguinte maneira:

```python
def generate_queries(question, n=3):
    prompt = f"""Write {n} different search queries for the question below.
Each query must look at the question from a different angle.
Return one query per line.

Question: {question}"""
    lines = call_llm(prompt).strip().split("\n")
    return [question] + [line.strip() for line in lines if line.strip()]

def rrf_merge(result_lists, k=60):
    scores = {}
    for results in result_lists:
        for rank, chunk_id in enumerate(results, start=1):
            scores[chunk_id] = scores.get(chunk_id, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

def multi_query_search(question, top_k=5):
    queries = generate_queries(question)
    result_lists = [retriever.search(q, top_k=top_k) for q in queries]
    return rrf_merge(result_lists)[:top_k]
```

Aqui, temos:

- `generate_queries` pede ao LLM `n` consultas diferentes, uma por linha, e também mantém a pergunta original na lista.
- `retriever.search` retorna uma lista de IDs de chunks para cada consulta, ordenados do melhor para o pior.
- `rrf_merge` percorre cada lista, atribui `1 / (k + rank)` a cada chunk e soma as pontuações. Depois, ordena os chunks pela pontuação total. Duplicatas são tratadas automaticamente, pois o mesmo ID de chunk simplesmente acumula mais pontos.
- `multi_query_search` conecta tudo e retorna os `top_k` melhores chunks.

## Query Rewriting vs Multi-Query Retrieval

Vamos organizar em uma tabela as diferenças entre Query Rewriting e Multi-Query Retrieval para facilitar a compreensão.

| Critério | Query Rewriting | Multi-Query Retrieval |
| --- | --- | --- |
| Saída da etapa do LLM | Uma consulta melhor | Várias consultas diferentes |
| Número de buscas | Uma | Uma por consulta |
| Principal ponto forte | Corrige perguntas de acompanhamento, vagas e com ruído | Encontra informações espalhadas em diferentes lugares |
| Proteção contra uma reescrita ruim | Sem backup | Outras consultas atuam como backup |
| Etapa de mesclagem necessária | Não | Sim, união ou RRF |
| Velocidade e custo | Rápido, uma chamada extra de LLM | Mais lento, uma chamada extra de LLM mais várias buscas |
| Ideal para | Aplicações de chat com perguntas de acompanhamento | Perguntas amplas ou com múltiplas partes |

**Observação:** Podemos usar ambos juntos. Primeiro, reescrevemos a pergunta de acompanhamento em uma pergunta autônoma. Depois, geramos múltiplas consultas a partir dessa pergunta limpa.

No [Agentic RAG](/blog/agentic-rag-como-funciona), um agente vai um passo além e decide sozinho quando reescrever a consulta e quando pesquisar novamente.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Onde funcionam bem e onde falham

**Vantagens:**

- Ambos melhoram a recuperação sem alterar nossos documentos nem nosso retriever.
- O Query Rewriting faz perguntas de acompanhamento em um chat funcionarem corretamente.
- O Multi-Query Retrieval encontra mais chunks úteis, o que se traduz em um melhor **[recall](/blog/precisao-vs-recall-machine-learning)**.
- Ambos funcionam com qualquer retriever: busca por palavras-chave, [busca vetorial](/blog/banco-de-dados-vetorial-vector-database) ou ambos.

**Desvantagens:**

- Ambos adicionam uma chamada extra ao LLM antes da busca, o que aumenta o tempo de resposta e o custo.
- O LLM pode alterar o significado ao reescrever. Por exemplo, ele pode omitir um detalhe importante como o número de uma versão. Precisamos testar cuidadosamente o nosso prompt de reescrita.
- O Multi-Query Retrieval pode trazer chunks que têm apenas relação superficial com o tema, adicionando ruído ao prompt. Um [reranker](/blog/reranker-em-rag-como-funciona) após a etapa de mesclagem pode reordenar os chunks por relevância real, garantindo que apenas os melhores cheguem ao LLM.
- Para perguntas simples e claras, ambas as técnicas adicionam custo sem grande benefício.

Query Rewriting e Multi-Query Retrieval melhoram o lado da pergunta na busca. Também podemos melhorar o lado do chunk adicionando uma nota curta a cada chunk indicando de onde ele veio no documento. Temos um artigo detalhado sobre [como funciona o Contextual Retrieval](/blog/contextual-retrieval-como-funciona) que explica isso de ponta a ponta.

Agora você já compreende como funcionam o Query Rewriting e o Multi-Query Retrieval, quais são suas diferenças e quando escolher cada um deles.

## Perguntas Frequentes

### O usuário vê a consulta reescrita?

Não. O usuário nunca vê a consulta reescrita. Ela é utilizada apenas para realizar a busca. A resposta final continua sendo escrita com base na pergunta original do usuário, junto com os chunks encontrados pela consulta reescrita.

### Podemos usar Query Rewriting e Multi-Query Retrieval juntos?

Sim. Podemos usar ambos em conjunto. Primeiro, reescrevemos a pergunta de acompanhamento em uma pergunta autônoma usando o histórico da conversa. Em seguida, criamos múltiplas consultas a partir dessa pergunta limpa, pesquisamos com cada uma delas e mesclamos os resultados.

### Por que manter a pergunta original como uma das consultas no Multi-Query Retrieval?

Muitos sistemas mantêm a pergunta original do usuário como uma das consultas para que nunca percamos o que uma busca direta teria encontrado. As outras consultas também funcionam como uma rede de segurança contra uma eventual reescrita ruim.

### Qual valor de k é usado no Reciprocal Rank Fusion?

A constante `k` é normalmente definida como 60. Cada chunk recebe `1 / (k + rank)` de cada lista em que aparece, e essas pontuações são somadas. Um chunk próximo ao topo de várias listas acumula a maior pontuação total.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-do-query-rewriting-and-multi-query-retrieval-work).
