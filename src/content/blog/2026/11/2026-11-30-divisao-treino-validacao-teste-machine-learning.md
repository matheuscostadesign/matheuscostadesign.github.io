---
title: "Treino, Validação e Teste: por que dividimos os dados em Machine Learning"
description: "Dividimos dados em treino, validação e teste para o modelo aprender em uma parte, ser ajustado na segunda e avaliado com justiça na terceira."
slug: divisao-treino-validacao-teste-machine-learning
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/train-validation-test-split.webp
imageCaption: "Ilustração conceitual da divisão de dados em conjuntos de treino, validação e teste em Machine Learning"
comments: true
---

Dividimos os dados em conjuntos de treino, validação e teste para que o modelo aprenda a partir de uma parte, seja ajustado em uma segunda parte e seja avaliado com justiça em uma terceira parte que ele nunca viu antes.

Neste artigo, vamos aprender por que dividimos os dados em conjuntos de treino, validação e teste. Também vamos ver o que cada um dos três conjuntos faz, o que dá errado quando testamos um modelo nos dados que ele já viu, por que apenas um conjunto de teste não é suficiente quando ajustamos um modelo, quantos dados vão para cada conjunto, os erros comuns que vazam informações entre os conjuntos e quando usar qual divisão para o nosso caso de uso.

Vamos abordar os seguintes tópicos:

- O problema de testar em dados já vistos
- O que é o conjunto de treino?
- O que é o conjunto de teste?
- Por que precisamos de um conjunto de validação?
- Como os três conjuntos trabalham juntos
- Quantos dados vão para cada conjunto?
- Erros comuns: vazamento de dados (data leakage)
- Quando a divisão simples não é suficiente

## O problema de testar em dados já vistos

Digamos que queremos construir um modelo que analisa uma casa e prevê o seu preço. Cada exemplo nos nossos dados é uma casa. As entradas são características como o tamanho da casa, o número de quartos e a localização. A resposta correta é o preço pelo qual aquela casa foi vendida.

| Tamanho (pés quadrados) | Quartos | Localização | Preço (resposta correta) |
| --- | --- | --- | --- |
| 1200 | 2 | Cidade | 50 lakh |
| 2000 | 3 | Subúrbio | 70 lakh |
| 900 | 1 | Cidade | 35 lakh |
| ... | ... | ... | ... |

Aqui, podemos ver que cada linha é uma casa. O modelo observa muitas linhas como essas e aprende o padrão entre as entradas e o preço.

Temos um artigo detalhado sobre [Aprendizado Supervisionado vs Não Supervisionado](/blog/aprendizado-supervisionado-vs-nao-supervisionado) que aborda em profundidade esse tipo de aprendizado a partir de respostas corretas.

Agora, a pergunta é: depois que o modelo aprendeu, como sabemos se ele aprendeu bem? A melhor forma de entender isso é usando um exemplo.

Suponha que um professor esteja preparando alunos para uma prova. O professor entrega aos alunos 100 questões de prática junto com as respostas. Os alunos estudam essas 100 questões repetidas vezes.

Então, no dia da prova, o professor aplica exatamente as mesmas 100 questões.

Todos os alunos tiram 100 de 100.

Os alunos realmente aprenderam a matéria ou apenas decoraram as respostas? Não temos como saber. Um aluno que memorizou as respostas e um aluno que realmente compreendeu o assunto tiram a mesma nota.

A mesma coisa acontece com um modelo de [Machine Learning](/blog/o-que-e-machine-learning). Se avaliarmos o modelo nos mesmos dados com os quais ele aprendeu, ele pode simplesmente memorizar as respostas. Ele parecerá perfeito, mas pode falhar feio em dados novos.

Esse problema de memorizar em vez de aprender é chamado de **[overfitting](https://outcomeschool.com/blog/regularization-in-machine-learning)**.

**Overfitting significa que o modelo aprendeu os exemplos de treino tão de perto que não funciona bem em novos exemplos.**

Por exemplo, suponha que uma casa nos nossos dados tenha sido vendida por um preço muito baixo porque o proprietário estava com pressa para se mudar. Esse preço baixo foi um acaso, não um padrão. Um modelo com overfitting memoriza até mesmo esse acaso e passa a prever preços erroneamente baixos para casas semelhantes no futuro.

Portanto, a pontuação em dados já vistos não nos diz nada útil. Precisamos de alguns dados que o modelo nunca tenha visto. É por isso que dividimos os nossos dados.

## O que é o conjunto de treino?

**O conjunto de treino (training set) é a parte dos dados a partir da qual o modelo aprende.**

O conjunto de treino é como a apostila de exercícios do modelo.

O modelo analisa os exemplos do conjunto de treino, faz previsões, vê o quanto errou e se ajusta repetidas vezes. Esse processo de ajuste é chamado de treinamento.

Temos um artigo detalhado sobre [Gradiente Descendente](/blog/gradiente-descendente-como-funciona) que explica passo a passo como esse ajuste funciona.

O conjunto de treino costuma ser a maior parte dos nossos dados, porque o modelo precisa de muitos exemplos para aprender bem o padrão.

**Planejando sua transição para IA?**

Não importa em qual área de tecnologia você trabalhe hoje, com esforço você pode migrar para estes cargos:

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

## O que é o conjunto de teste?

**O conjunto de teste (test set) é a parte dos dados que mantemos guardada e usamos apenas uma vez, bem no final, para medir o quão bom é o modelo final.**

O conjunto de teste é como a prova final com questões que os alunos nunca viram.

Voltando ao exemplo do nosso professor, agora ele entrega 100 questões de prática para estudo, mas guarda 20 questões completamente novas para a prova. Se um aluno vai bem nessas 20 questões novas, podemos confiar que ele realmente entendeu a matéria.

Da mesma forma, se o nosso modelo vai bem no conjunto de teste, podemos confiar que ele terá um bom desempenho em dados do mundo real que nunca viu.

**Muito importante:** O conjunto de teste deve permanecer intocado até o final. Se ficarmos olhando para o conjunto de teste enquanto construímos o modelo, ele lentamente deixa de ser uma prova justa.

Agora, nesse ponto, poderíamos pensar que dois conjuntos são suficientes: um para aprender e outro para testar. Vamos ver por que isso não é verdade.

## Por que precisamos de um conjunto de validação?

Enquanto construímos um modelo, precisamos fazer muitas escolhas. Por exemplo:

- Qual será o tamanho do modelo?
- Por quanto tempo vamos treiná-lo?
- Quão rápido ele aprende com cada erro?

Essas escolhas não são aprendidas pelo próprio modelo. Nós, que estamos construindo o modelo, definimos esses valores antes do treinamento. Essas escolhas são chamadas de **[hiperparâmetros (hyperparameters)](https://outcomeschool.com/blog/hyperparameter-tuning)**.

**Hiperparâmetros são as configurações que escolhemos para o modelo, em contraste com os valores que o modelo aprende por conta própria.**

Digamos que queremos escolher o melhor tamanho de modelo. Testamos um modelo pequeno, um modelo médio e um modelo grande. Precisamos de alguns dados para compará-los.

Suponha que usamos o conjunto de teste para essa comparação. Avaliamos os três modelos no conjunto de teste e escolhemos aquele com a melhor pontuação.

O problema dessa abordagem é que agora usamos o conjunto de teste para tomar uma decisão. Escolhemos o modelo que, por acaso, teve o melhor resultado exatamente naqueles exemplos de teste. Assim, a pontuação de teste já não é mais uma prova justa. Ela fica um pouco otimista demais, porque escolhemos o vencedor olhando para ela.

É aí que entra o **conjunto de validação (validation set)** para resolver o problema.

**O conjunto de validação é uma parte separada dos dados que usamos para comparar modelos e ajustar hiperparâmetros, de modo que o conjunto de teste permaneça limpo para a verificação final.**

O conjunto de validação é como um simulado. Os alunos fazem simulados várias vezes para ver em que nível estão e ajustar a forma como estudam. A prova final verdadeira acontece apenas uma vez.

## Como os três conjuntos trabalham juntos

Agora, vamos juntar todas as peças. Digamos que temos 10.000 casas em nossos dados. Podemos dividi-los da seguinte forma:

```text
   Todos os dados: 10.000 casas
   +--------------------------------------+-----------+-----------+
   |          Conjunto de treino          | Validação |   Teste   |
   |             7.000 casas              |   1.500   |   1.500   |
   +--------------------------------------+-----------+-----------+
     O modelo aprende aqui                  Ajuste      Prova final
                                                        (usada 1 vez)
```

Aqui, podemos ver que a maior parte vai para o treino e duas partes menores vão para validação e teste.

O fluxo de trabalho completo fica assim:

**Passo 1:** Treine um modelo no conjunto de treino.

**Passo 2:** Avalie o modelo no conjunto de validação e anote a pontuação.

**Passo 3:** Altere um hiperparâmetro, como o tamanho do modelo, treine novamente no conjunto de treino e avalie outra vez no conjunto de validação.

**Passo 4:** Repita o Passo 3 muitas vezes. Escolha as configurações que dão a melhor pontuação de validação.

**Passo 5:** Por fim, avalie o modelo escolhido no conjunto de teste exatamente uma vez. Esse número é a estimativa honesta de como o modelo vai se comportar no mundo real.

Vou resumir o papel de cada conjunto em uma tabela para facilitar o entendimento.

| Conjunto | Usado para | Com que frequência olhamos para ele |
| --- | --- | --- |
| Treino | Aprender o padrão | O tempo todo |
| Validação | Comparar modelos e ajustar configurações | Muitas vezes |
| Teste | Pontuação final honesta | Apenas uma vez, no final |

Vamos ver o código para essa divisão em Python abaixo:

```python
from sklearn.model_selection import train_test_split

X_temp, X_test, y_temp, y_test = train_test_split(
    X, y, test_size=0.15, random_state=42
)

X_train, X_val, y_train, y_val = train_test_split(
    X_temp, y_temp, test_size=0.176, random_state=42
)
```

Aqui, temos:

- `X` são as entradas, como tamanho, quartos e localização. `y` são as respostas corretas, como os preços.
- A primeira chamada separa 15% dos dados como conjunto de teste e deixa esse bloco guardado.
- A segunda chamada divide os 85% restantes em treino e validação. Pegar 17,6% de 85% nos dá cerca de 15% do total de dados para validação, terminando bem próximo de 70%, 15% e 15%.
- `random_state=42` torna o embaralhamento reproduzível, para que tenhamos sempre a mesma divisão toda vez que executarmos o código.

Para aprender Ajuste de Hiperparâmetros (Hyperparameter Tuning), Desenvolvimento e Treinamento de Modelos, e Avaliação e Testes em profundidade, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Quantos dados vão para cada conjunto?

A divisão ideal depende da quantidade de dados que temos.

**Quando temos uma quantidade pequena ou média de dados:** Uma escolha comum é 70% para treino, 15% para validação e 15% para teste. Outra escolha comum é 80%, 10% e 10%.

**Quando temos uma quantidade enorme de dados:** Digamos que temos 10 milhões de exemplos. Mesmo 1% disso equivale a 100.000 exemplos, o que é mais do que suficiente para obter uma pontuação confiável. Então, podemos usar algo como 98% para treino, 1% para validação e 1% para teste. Além disso, mais exemplos para treinamento geralmente nos dão um modelo melhor.

Os conjuntos de validação e teste precisam ser grandes o suficiente para fornecer uma pontuação confiável. Todo o restante pode ir para o treino.

Vou resumir isso em uma tabela para facilitar o entendimento.

| Quantidade de dados | Treino | Validação | Teste |
| --- | --- | --- | --- |
| Alguns milhares de exemplos | 70% | 15% | 15% |
| Dezenas de milhares de exemplos | 80% | 10% | 10% |
| Milhões de exemplos | 98% | 1% | 1% |

## Erros comuns: vazamento de dados (data leakage)

Na maioria das vezes, cometemos erros ao dividir os dados, e o erro mais perigoso é chamado de **vazamento de dados (data leakage)**.

**Data leakage significa que alguma informação do conjunto de validação ou de teste vaza para o processo de treinamento, fazendo com que as pontuações pareçam melhores do que realmente são.**

É como um aluno que viu secretamente algumas das questões da prova final.

Vamos ver as formas mais comuns pelas quais o vazamento acontece.

**Erro 1: Exemplos duplicados.** Se a mesma casa aparece duas vezes nos nossos dados, uma cópia pode cair no treino e a outra no teste. O modelo já viu exatamente aquela casa, então a pontuação de teste fica boa demais. Devemos remover duplicatas antes de fazer a divisão.

**Erro 2: Preparar os dados antes de dividir.** Antes do treinamento, costumamos colocar todos os números em uma escala semelhante, por exemplo subtraindo o tamanho médio do tamanho de cada casa. Suponha que calculamos essa média usando o conjunto completo de dados. Agora os dados de treino carregam uma pequena pista sobre os dados de teste, porque a média incluiu os exemplos de teste. Devemos dividir primeiro e, só então, calcular esses valores apenas a partir do conjunto de treino.

**Erro 3: Ignorar o tempo.** Digamos que estamos prevendo as vendas de amanhã. Se embaralharmos os dados aleatoriamente, o modelo pode treinar com os dados do mês seguinte e ser testado com os dados do mês passado. Isso é como enxergar o futuro. Na vida real, nunca temos dados do futuro. Portanto, para dados baseados em tempo, devemos treinar no passado e testar no período posterior.

```text
   Errado para dados temporais (embaralhamento aleatório):
   Treino: Jan, Mar, Mai, Jul ...   Teste: Fev, Abr, Jun ...

   Certo para dados temporais (divisão por tempo):
   Treino: Jan - Set           Validação: Out      Teste: Nov - Dez
```

Aqui, podemos ver que na abordagem correta o modelo sempre aprende com o passado e é verificado no futuro, exatamente como no mundo real.

**Erro 4: A mesma pessoa em dois conjuntos.** Suponha que temos muitas fotos de cada paciente. Se fotos do mesmo paciente forem tanto para o treino quanto para o teste, o modelo pode reconhecer o paciente em vez da doença. Devemos manter todas as fotos de uma mesma pessoa dentro do mesmo conjunto.

**Erro 5: Espiar o conjunto de teste repetidas vezes.** Se verificarmos a pontuação de teste após cada mudança, aos poucos ajustamos o modelo ao conjunto de teste. O conjunto de teste vira um segundo conjunto de validação. Devemos olhar para ele apenas uma vez.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Quando a divisão simples não é suficiente

Às vezes temos muito poucos dados, digamos apenas 500 exemplos. Separar 15% para validação nos dá apenas 75 exemplos para avaliar, e a pontuação pode variar bastante dependendo de quais exemplos caíram no conjunto de validação por sorte.

É aqui que entra a **[validação cruzada (cross-validation)](https://outcomeschool.com/blog/cross-validation)**. Na validação cruzada, dividimos os dados que não estão no conjunto de teste em, digamos, 5 partes iguais. Treinamos 5 vezes e, a cada vez, uma parte diferente atua como conjunto de validação. Depois tiramos a média das 5 pontuações. Isso fornece uma pontuação muito mais estável.

Mesmo usando validação cruzada, continuamos mantendo um conjunto de teste separado para a verificação final.

**Observação:** Quando algumas respostas são raras — por exemplo, apenas 2% dos e-mails são spam — uma divisão aleatória pode acabar colocando quase nenhum spam no conjunto de teste. Por isso, usamos uma **divisão estratificada (stratified split)**, o que significa que cada conjunto mantém a mesma proporção de respostas do conjunto completo de dados. No código, podemos passar `stratify=y` para `train_test_split` para fazer isso.

Agora já ficou claro por que dividimos os dados em conjuntos de treino, validação e teste.

## Perguntas Frequentes

### O que é overfitting em Machine Learning?

Overfitting significa que o modelo aprendeu os exemplos de treino tão de perto que não funciona bem em novos exemplos. Ele memoriza as respostas em vez de aprender o padrão. Se avaliarmos um modelo assim nos mesmos dados com os quais ele aprendeu, ele parece perfeito, mas pode falhar gravemente em dados novos.

### Qual é a diferença entre o conjunto de validação e o conjunto de teste?

O conjunto de validação é usado muitas vezes para comparar modelos e ajustar hiperparâmetros, como um simulado. O conjunto de teste é mantido guardado e usado apenas uma vez, bem no final, como a prova final real. Mantê-los separados garante que a pontuação final de teste continue sendo uma estimativa honesta.

### Podemos verificar o conjunto de teste mais de uma vez?

Não. Devemos olhar para o conjunto de teste apenas uma vez. Se verificarmos a pontuação de teste após cada alteração, aos poucos ajustamos o modelo ao conjunto de teste e ele se torna um segundo conjunto de validação. Assim, a pontuação de teste fica otimista demais e deixa de ser uma prova justa.

### Devemos embaralhar dados baseados em tempo antes de dividir?

Não. Para dados baseados em tempo, um embaralhamento aleatório permite que o modelo treine em dados posteriores e seja testado em dados anteriores, o que equivale a ver o futuro. Em vez disso, dividimos por tempo: treinamos no passado, validamos no período seguinte e testamos no período posterior, exatamente como no mundo real.

### O que é uma divisão estratificada (stratified split)?

Uma divisão estratificada significa que cada conjunto mantém a mesma proporção de respostas que existe nos dados completos. Usamos isso quando algumas respostas são raras — por exemplo, quando apenas 2% dos e-mails são spam — porque uma divisão aleatória pode deixar quase nenhum spam no conjunto de teste. No código, passamos `stratify=y` para `train_test_split`.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/train-validation-test-split).
