---
title: "Self-Consistency Prompting: como aumentar a precisão de raciocínio em LLMs"
description: "Entenda como o Self-Consistency Prompting melhora a precisão de LLMs ao gerar múltiplos caminhos de raciocínio e definir a resposta final por votação."
slug: self-consistency-prompting-llms
author: Matheus Costa
categories: "Engenharia de Prompt"
image: /assets/images/posts/2026/12/fde/self-consistency-prompting.webp
imageCaption: "Ilustração do método Self-Consistency Prompting com múltiplos caminhos de raciocínio e votação majoritária em LLMs"
comments: true
---

O Self-Consistency Prompting é uma técnica em que pedimos a um LLM para resolver o mesmo problema várias vezes, pensando passo a passo de maneiras ligeiramente diferentes a cada tentativa, e então escolhemos a resposta final que aparece com mais frequência. Ela funciona como uma votação entre diversas tentativas, tornando a resposta muito mais confiável.

Neste artigo, vamos aprender como o Self-Consistency Prompting funciona. Também veremos por que uma única resposta de um LLM pode estar errada, o que é Chain-of-Thought prompting, como a autoconsistência cria diversos caminhos de raciocínio diferentes, como a votação majoritária escolhe a resposta final, como implementá-la em código e onde essa abordagem funciona bem ou apresenta limitações.

Vamos abordar os seguintes tópicos:

- O problema de uma única resposta
- O que é Chain-of-Thought prompting?
- O que é temperatura?
- O que é Self-Consistency Prompting?
- Como o Self-Consistency Prompting funciona?
- Um exemplo passo a passo
- Por que a votação funciona?
- Self-Consistency Prompting em código
- Quantas respostas devemos amostrar?
- Onde funciona bem e onde falha
- Greedy Chain-of-Thought vs Self-Consistency

## O problema de uma única resposta

LLMs são excelentes com palavras. No entanto, quando uma pergunta exige várias etapas de raciocínio, como um problema matemático contextualizado, um LLM pode cometer erros.

Suponha que façamos a seguinte pergunta a um LLM:

```text
Uma loja tem 15 maçãs. Ela vende 6 maçãs. Depois, compra 4 caixas
com 3 maçãs em cada caixa. Quantas maçãs a loja tem agora?
```

A resposta correta é: 15 - 6 = 9, depois 4 x 3 = 12, e então 9 + 12 = 21.

Porém, o LLM pode errar em uma das etapas. Por exemplo, ele pode somar 4 em vez de 12 e responder 13. Se perguntarmos apenas uma vez, recebemos somente uma resposta e não temos como saber se essa única resposta está certa ou errada.

Portanto, a questão é: como podemos tornar o LLM mais confiável sem precisar treiná-lo novamente?

Antes de vermos a solução, precisamos entender duas ideias fundamentais: [Chain-of-Thought prompting](/blog/chain-of-thought-prompting-cot) e [temperatura](/blog/temperatura-em-llms-como-funciona).

## O que é Chain-of-Thought prompting?

**Chain-of-Thought prompting significa pedir ao LLM que escreva seu raciocínio passo a passo antes de fornecer a resposta final.**

Em vez de pular diretamente para o resultado, o LLM escreve algo como:

```text
A loja começa com 15 maçãs.
Ela vende 6, então restam 15 - 6 = 9 maçãs.
Ela compra 4 caixas de 3 maçãs, logo 4 x 3 = 12 novas maçãs.
Total = 9 + 12 = 21.
A resposta é 21.
```

Quando um LLM escreve as etapas, ele tem um desempenho muito melhor em problemas de múltiplos passos. É exatamente como um estudante que resolve uma questão no papel em vez de fazer todas as contas de cabeça.

Aqui, cada solução escrita é chamada de **caminho de raciocínio** (*reasoning path*). Um caminho de raciocínio é uma linha completa de pensamento que vai da pergunta até a resposta.

A autoconsistência é construída sobre o Chain-of-Thought. Agora, vamos entender o que é temperatura.

## O que é temperatura?

Um LLM escreve sua resposta um pequeno pedaço por vez. Esses pedaços são chamados de [**tokens**](/blog/tokenizacao-em-llms). Quando um LLM escolhe o próximo token, ele não tem apenas uma opção. Ele avalia vários tokens possíveis, e cada um tem uma chance associada, chamada de **probabilidade**.

Suponha que, após a frase "O céu está", o LLM atribua as seguintes probabilidades:

```text
azul    70%
limpo   20%
escuro  10%
```

Agora, o LLM pode fazer a escolha de duas maneiras:

- **Escolher sempre a opção de maior probabilidade.** Isso se chama [**greedy decoding**](/blog/greedy-decoding-vs-beam-search). Ele escolherá "azul" todas as vezes. Mesma pergunta, mesma resposta, sempre.
- **Escolher aleatoriamente, de acordo com as probabilidades.** Isso se chama [**sampling**](/blog/top-k-e-top-p-sampling-llms) (amostragem). Na maioria das vezes ele escolherá "azul", mas ocasionalmente escolherá "limpo" ou "escuro".

A **temperatura** é um parâmetro que controla o quão aleatória é essa amostragem.

- **Temperatura baixa** (próxima de 0): o LLM quase sempre escolhe o token mais provável. As respostas são muito parecidas a cada execução.
- **Temperatura mais alta** (como 0.7 ou 1.0): o LLM escolhe tokens menos prováveis com mais frequência. As respostas ficam mais variadas.

Assim, com uma temperatura mais alta, se fizermos a mesma pergunta várias vezes, o LLM poderá raciocinar de formas diferentes a cada vez. É exatamente disso que a autoconsistência precisa.

## O que é Self-Consistency Prompting?

**Self-Consistency Prompting significa deixar o LLM resolver o mesmo problema várias vezes com Chain-of-Thought, usando amostragem, e depois escolher a resposta final que aparece o maior número de vezes.**

Dessa forma, confiamos na resposta à qual o LLM chega com mais frequência ao longo de vários caminhos diferentes.

Essa técnica foi introduzida em 2022 por pesquisadores do Google Research no artigo *"Self-Consistency Improves Chain of Thought Reasoning in Language Models"*. Eles demonstraram que ela aumenta a precisão de LLMs em tarefas de matemática e raciocínio em comparação a obter apenas uma única resposta de Chain-of-Thought. Por exemplo, no GSM8K, um conjunto de testes muito conhecido de problemas matemáticos de nível escolar, o artigo relata uma melhoria de 17,9 pontos percentuais na precisão.

Vamos entender isso com uma analogia.

Suponha que não tenhamos certeza da resposta de uma questão de matemática difícil. Então, pedimos a 10 amigos para resolvê-la por conta própria. Cada amigo resolve do seu jeito.

- 7 amigos dizem 21.
- 2 amigos dizem 13.
- 1 amigo diz 25.

Em qual resposta vamos confiar? Em 21. Pessoas diferentes, usando métodos diferentes, chegaram todas ao 21. É muito improvável que tantas delas tenham cometido erros distintos e, ainda assim, chegado exatamente ao mesmo número errado.

A autoconsistência faz exatamente a mesma coisa, mas todos os "amigos" são o mesmo LLM, pensando de maneira um pouco diferente a cada tentativa.

**Planejando sua transição para a área de IA?**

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School leva você até lá.

## Como o Self-Consistency Prompting funciona?

A autoconsistência funciona em três etapas.

**Etapa 1:** Criamos o prompt com Chain-of-Thought. Escrevemos um prompt pedindo ao LLM para pensar passo a passo. Também podemos incluir alguns exemplos resolvidos com as etapas dentro do prompt. Isso é conhecido como Chain-of-Thought [**few-shot**](/blog/in-context-learning-llms).

**Etapa 2:** Amostramos vários caminhos de raciocínio. Enviamos o mesmo prompt várias vezes, digamos 10 vezes, com uma temperatura acima de 0. Por causa da aleatoriedade, cada resposta segue um caminho de raciocínio ligeiramente diferente. Alguns caminhos acertam, outros cometem pequenos erros.

**Etapa 3:** Fazemos uma votação majoritária sobre as respostas finais. Ignoramos o texto intermediário do raciocínio e olhamos apenas para a resposta final de cada caminho. Em seguida, contamos quantas vezes cada resposta aparece e escolhemos a que recebeu mais votos.

Vamos visualizar esse fluxo abaixo:

```text
       Pergunta + "pense passo a passo"
              (temperatura > 0)
                       ↓
  +------+------+------+------+------+------+
  ↓      ↓      ↓      ↓      ↓      ↓      ↓
Rota 1 Rota 2 Rota 3 Rota 4 Rota 5 Rota 6 Rota 7
  ↓      ↓      ↓      ↓      ↓      ↓      ↓
  21     21     13     21     25     21     21
  ↓      ↓      ↓      ↓      ↓      ↓      ↓
  +------+------+------+------+------+------+
                       ↓
             Votos: 21 = 5 votos
                    13 = 1 voto
                    25 = 1 voto
                       ↓
              Resposta final: 21
```

Aqui, podemos ver que a mesma pergunta é enviada diversas vezes, cada rota chega à sua própria resposta e a votação escolhe 21.

**Observação:** A votação considera apenas a resposta final, e não as etapas de raciocínio. Dois caminhos podem usar etapas diferentes e ainda assim chegar à mesma resposta. Ambos contam como votos para essa resposta.

Para dominar Engenharia de Prompt e Chain-of-Thought (CoT) Prompting desde os fundamentos, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Um exemplo passo a passo

A melhor maneira de aprender isso é analisando um exemplo prático.

Vamos fazer a nossa pergunta das maçãs 5 vezes com temperatura 0.7. Veja os 5 caminhos de raciocínio gerados:

**Caminho 1:**

```text
15 - 6 = 9. Depois 4 x 3 = 12. 9 + 12 = 21. A resposta é 21.
```

**Caminho 2:**

```text
Primeiro, as novas maçãs: 4 caixas x 3 = 12. Total antes de vender: 15 + 12 = 27.
Depois de vender 6: 27 - 6 = 21. A resposta é 21.
```

**Caminho 3:**

```text
15 - 6 = 9. Ela compra mais 4, então 9 + 4 = 13. A resposta é 13.
```

**Caminho 4:**

```text
Depois de vender, restam 9 maçãs. 4 caixas de 3 maçãs equivalem a 12 maçãs.
9 + 12 = 21. A resposta é 21.
```

**Caminho 5:**

```text
15 + 4 x 3 = 15 + 12 = 27. Menos 6 dá 21. A resposta é 21.
```

Agora, vamos contar as respostas finais:

- 21: Caminho 1, Caminho 2, Caminho 4, Caminho 5 = 4 votos
- 13: Caminho 3 = 1 voto

A resposta final é 21.

Aqui, podemos notar duas coisas importantes:

- O Caminho 3 cometeu um erro. Ele somou 4 caixas em vez de 12 maçãs. Se tivéssemos perguntado apenas uma vez e obtido o Caminho 3, teríamos ficado com a resposta errada.
- O Caminho 2 e o Caminho 5 usaram uma ordem de etapas diferente do Caminho 1, mas chegaram à mesma resposta correta.

## Por que a votação funciona?

A grande pergunta agora é: por que a resposta correta normalmente vence a votação?

**Existem muitas maneiras corretas de chegar à resposta certa, mas as respostas erradas costumam ficar dispersas.**

Quando o LLM comete um erro, esse erro pode acontecer em vários pontos diferentes. Um caminho soma errado, outro multiplica errado, outro interpreta mal o enunciado. Cada erro leva a um resultado incorreto diferente, como 13, 25 ou 30. Assim, as respostas erradas dividem seus votos entre si.

Já os caminhos corretos, mesmo seguindo rotas diferentes, convergem todos para o mesmo resultado: 21. Dessa forma, a resposta correta concentra os votos.

**Observação:** A votação só ajuda quando o LLM acerta com mais frequência do que repete qualquer erro específico. Se o LLM cometer consistentemente o mesmo erro na maioria dos caminhos, a votação também acabará escolhendo essa resposta errada.

## Self-Consistency Prompting em código

Vamos ver o código do Self-Consistency em Python. Mantivemos apenas as linhas essenciais da implementação e omitimos o restante para manter a clareza.

```python
from collections import Counter

def ask_llm(prompt, temperature):
    ...

def extract_answer(reply):
    return reply.split("A resposta é")[-1].strip(" .")

def self_consistency(question, num_paths=10):
    prompt = question + "\nVamos pensar passo a passo. Termine com 'A resposta é X.'"

    answers = []
    for _ in range(num_paths):
        reply = ask_llm(prompt, temperature=0.7)
        answers.append(extract_answer(reply))

    votes = Counter(answers)
    best_answer, count = votes.most_common(1)[0]
    return best_answer
```

Neste código, temos:

- `ask_llm`: envia o prompt para a API do LLM com a temperatura informada e retorna o texto da resposta.
- `extract_answer`: extrai apenas a resposta final do texto longo de raciocínio. É por isso que pedimos ao LLM para sempre encerrar com "A resposta é X."
- `self_consistency`: adiciona a instrução "Vamos pensar passo a passo", consulta o LLM `num_paths` vezes com temperatura 0.7 e coleta todas as respostas finais.
- `Counter`: conta quantas vezes cada resposta aparece.
- `most_common(1)`: retorna a resposta com o maior número de votos.

Se as respostas coletadas forem `["21", "21", "13", "21", "21"]`, a função retornará `"21"`.

**Observação:** Precisamos instruir o LLM a entregar a resposta final em um formato fixo. Se uma resposta vier como `"21"` e outra como `"21 maçãs"`, o contador vai tratá-las como respostas diferentes. Por isso, é importante padronizar e limpar as respostas antes da contagem.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Quantas respostas devemos amostrar?

Mais caminhos geram uma votação mais confiável, mas cada caminho representa uma chamada completa ao LLM.

- 1 caminho: é o Chain-of-Thought tradicional, sem votação.
- 5 caminhos: uma boa melhoria de precisão por um custo reduzido.
- 10 a 40 caminhos: resultados ainda melhores, mas o custo cresce proporcionalmente.

No artigo original, a precisão continuou subindo conforme o número de caminhos aumentava, com ganhos marginais menores a partir de certo ponto. Os autores relataram resultados com até 40 caminhos.

Portanto, se amostrarmos 10 caminhos, pagaremos cerca de 10 vezes o custo e esperaremos mais tempo, a menos que enviemos as requisições em paralelo. Devemos escolher a quantidade de acordo com o nosso caso de uso: o quão crítica é a precisão da resposta e quanto de custo e latência podemos assumir.

Gastar mais computação no momento da resposta para obter um resultado melhor também é uma ideia central por trás dos modelos de raciocínio. Temos um artigo detalhado sobre [Large Reasoning Models](/blog/large-reasoning-models-lrms) que explora esse conceito em profundidade.

## Onde funciona bem e onde falha

**Vantagens:**

- Aumenta a precisão em tarefas de raciocínio como matemática, quebra-cabeças lógicos e perguntas de senso comum.
- Não exige treinamento adicional. Funciona com qualquer LLM que suporte amostragem (*sampling*).
- É simples de adicionar sobre o Chain-of-Thought.
- A contagem de votos funciona como um sinal de confiança: 9 de 10 votos é muito mais confiável do que 4 de 10.

**Desvantagens:**

- Custa mais caro, porque chamamos o LLM várias vezes para responder a uma única pergunta.
- É mais lento, a menos que as requisições sejam disparadas em paralelo.
- Exige uma resposta final clara para votação, como um número, uma letra ou uma palavra curta. Em tarefas abertas, como redigir uma redação, não existe uma forma simples de contar qual texto "aparece mais vezes".
- Se o LLM tiver uma crença incorreta muito forte, a maioria dos caminhos cometerá o mesmo erro e a votação não resolverá o problema.

## Greedy Chain-of-Thought vs Self-Consistency

Veja na tabela abaixo as principais diferenças entre o Chain-of-Thought tradicional (greedy) e o Self-Consistency para facilitar a comparação:

| Critério | Greedy Chain-of-Thought | Self-Consistency |
| --- | --- | --- |
| Número de chamadas ao LLM | 1 | Várias, como de 5 a 40 |
| Temperatura | 0 ou muito baixa | Acima de 0, como 0.7 |
| Caminhos de raciocínio | Um | Vários caminhos diferentes |
| Como a resposta final é escolhida | A única resposta obtida | Votação majoritária |
| Precisão em tarefas de raciocínio | Boa | Melhor |
| Custo e tempo | Baixos | Mais altos |
| Sinal de confiança | Nenhum | Contagem de votos |
| Melhor indicado para | Respostas rápidas e baratas | Perguntas importantes com uma resposta final clara |

Como podemos ver, o Self-Consistency troca um custo maior por uma confiabilidade superior.

Se quisermos que o LLM avalie cada etapa intermediária e volte atrás quando um caminho falhar, em vez de apenas votar nas respostas finais, temos um artigo detalhado sobre [Tree of Thoughts](/blog/tree-of-thoughts-tot-llms) que explica essa técnica passo a passo.

Agora você já tem uma compreensão clara de como o Self-Consistency Prompting funciona.

## Perguntas Frequentes

### O Self-Consistency Prompting exige treinamento adicional?

Não. O Self-Consistency Prompting não precisa de nenhum treinamento extra. Ele funciona com qualquer LLM que ofereça suporte à amostragem e é aplicado diretamente sobre o Chain-of-Thought prompting. Mudamos apenas a forma como consultamos o LLM e como escolhemos a resposta final.

### Podemos usar Self-Consistency Prompting com temperatura 0?

Não. Com temperatura 0, o LLM utiliza *greedy decoding* e produz a mesma resposta em todas as execuções, fazendo com que todos os votos sejam idênticos. A autoconsistência exige uma temperatura acima de 0, como 0.7, para que cada resposta siga um caminho de raciocínio ligeiramente diferente.

### O Self-Consistency Prompting funciona para tarefas abertas, como escrever uma redação?

Não funciona bem. A autoconsistência precisa de uma resposta final clara para realizar a votação, como um número, uma letra ou uma palavra curta. Em tarefas abertas, como escrever uma redação, não há uma maneira simples de contar qual redação "aparece mais vezes".

### O Self-Consistency Prompting ainda pode dar uma resposta errada?

Sim. A votação só funciona quando o LLM chega à resposta correta com mais frequência do que a qualquer resposta incorreta isolada. Se o modelo tiver uma convicção errada muito forte e cometer o mesmo erro na maioria dos caminhos, a votação também escolherá essa resposta incorreta.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/self-consistency-prompting).
