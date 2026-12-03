---
title: "Bias-Variance Tradeoff: como funciona o equilíbrio entre viés e variância"
description: "Entenda o Bias-Variance Tradeoff em Machine Learning: o equilíbrio entre alto viés (underfitting) e alta variância (overfitting) para reduzir erros."
slug: bias-variance-tradeoff-vies-variancia
author: Matheus Costa
categories: "Machine Learning"
image: /assets/images/posts/2026/12/fde/bias-variance-tradeoff.webp
imageCaption: "Representação visual do equilíbrio entre viés (bias) e variância (variance) em modelos de Machine Learning"
comments: true
---

O Bias-Variance Tradeoff é o equilíbrio entre um modelo simples demais para aprender o padrão real (alto viés) e um modelo tão sensível que aprende os acasos aleatórios dos seus dados de treino (alta variância). Um bom modelo fica no meio-termo, onde o erro total em dados novos é o menor possível.

Neste artigo, vamos aprender como funciona o Bias-Variance Tradeoff. Também vamos ver o que significa erro em Machine Learning, o que são viés (bias) e variância (variance), como eles se conectam ao underfitting e ao overfitting, por que reduzir um geralmente aumenta o outro, como identificar cada problema comparando os erros de treino e de validação, e o que podemos fazer para corrigir cada um deles no nosso caso de uso.

Vamos abordar os seguintes tópicos:

- O que é erro?
- O que é viés (bias)?
- O que é variância (variance)?
- Viés e variância em um alvo de dardos
- Underfitting e overfitting
- Por que é um tradeoff?
- As três partes do erro total
- Vendo na prática em código
- Como detectar alto viés e alta variância
- Como corrigir alto viés e alta variância

## O que é erro?

Antes de mergulhar em viés e variância, precisamos saber o que é erro.

Digamos que queremos prever o preço de uma casa a partir do seu tamanho. Coletamos 100 casas. Para cada casa, sabemos o tamanho e o preço pelo qual ela foi vendida. O modelo analisa essas 100 casas e aprende como o preço varia conforme o tamanho. Depois, quando surge uma casa nova, o modelo estima o seu preço.

Os exemplos a partir dos quais o modelo aprende são chamados de **dados de treino (training data)**. Os exemplos novos que o modelo nunca viu são chamados de **dados novos (new data)** ou **dados não vistos (unseen data)**.

**Erro é a diferença entre a estimativa do modelo e a resposta correta.**

Se o preço real de uma casa é 50 lakh e o nosso modelo estima 45 lakh, o erro é de 5 lakh. Um erro menor significa um modelo melhor.

Não nos importamos muito com o erro nos dados de treino. Nós nos importamos com o erro em dados novos. Um modelo só é útil se fizer boas previsões para casas que ele nunca viu.

Viés e variância são os dois principais motivos pelos quais um modelo comete erros em dados novos. Vamos entender cada um deles.

## O que é viés (bias)?

**Viés (bias) é o erro que vem de suposições erradas ou simples demais no modelo. Um modelo com alto viés perde o padrão real, não importa quantos dados forneçamos a ele.**

Digamos que a relação real entre o tamanho de uma casa e o preço seja uma curva. Casas pequenas são baratas e o preço cresce cada vez mais rápido à medida que o tamanho aumenta. Mas o nosso modelo só consegue traçar uma linha reta. Ele assume que o padrão é uma linha reta.

```text
Preço
  |                              *
  |                          *
  |                      *  /
  |                  *   /
  |              *    /          <- linha reta (modelo)
  |         *      /
  |    *        /                * = casas reais
  | *        /
  |______/________________________ Tamanho
```

Aqui, podemos ver que a linha reta não consegue se curvar para acompanhar a curva real. Ela erra nas casas pequenas, erra no meio e erra nas casas grandes. Mesmo que forneçamos 1 milhão de casas, uma linha reta continuará sendo uma linha reta. Ela continuará perdendo a curva.

Isso é alto viés. O modelo é simples demais para o problema.

## O que é variância (variance)?

**Variância (variance) é o erro que vem do fato de o modelo ser sensível demais aos dados exatos de treino que ele viu. Um modelo com alta variância muda muito se o treinarmos em um conjunto de exemplos ligeiramente diferente.**

Aqui, precisamos entender a palavra **ruído (noise)**. Dados reais nunca são perfeitos. Uma casa foi vendida mais barata porque o dono tinha pressa. Outra foi vendida mais cara porque o comprador se apaixonou pelo jardim. Esses efeitos aleatórios são ruído. Eles não fazem parte do padrão real entre tamanho e preço.

Agora, suponha que o nosso modelo seja muito flexível. Ele consegue desenhar qualquer linha sinuosa que quiser. Então, ele traça uma linha que passa exatamente por cada uma das casas nos dados de treino.

```text
Preço
  |                          .-*-.      *
  |                *-.      /     \    /
  |               /   \    /       *--'
  |        .-*   /     *--'
  |       /   \ /                  <- linha sinuosa (modelo)
  |  *---'     *
  |                                 * = casas reais
  |________________________________ Tamanho
```

Aqui, podemos ver que a linha sinuosa acerta perfeitamente cada casa de treino. O erro de treino é zero. Mas a linha também aprendeu o ruído. Entre os pontos, ela sobe e desce sem nenhum motivo real. Quando aparece uma casa nova, a estimativa pode ficar bem distante do valor real.

Além disso, se coletarmos um conjunto diferente de 100 casas e treinarmos novamente, vamos obter uma linha sinuosa completamente diferente. É por isso que chamamos isso de variância: o modelo varia muito dependendo de quais dados recebeu.

Isso é alta variância. O modelo é sensível demais para o problema.

## Viés e variância em um alvo de dardos

Podemos visualizar viés e variância juntos em um alvo de dardos.

Assuma que o centro do alvo é a resposta correta. Cada vez que treinamos o modelo em um conjunto de dados diferente e fazemos uma previsão, lançamos um dardo.

```text
   Baixo Viés, Baixa Variância     Baixo Viés, Alta Variância
        _________                      _________
       /         \                    /  x      \
      |    xxx    |                  |       x   |
      |    xox    |                  | x   o     |
      |    xxx    |                  |   x     x |
       \_________/                    \___x_____/

   Alto Viés, Baixa Variância      Alto Viés, Alta Variância
        _________                      _________
       /     xxx \                    /   x  x  \
      |      xxx  |                  |  x        |
      |    o      |                  |     o   x |
      |           |                  |  x        |
       \_________/                    \_________/

   o = centro (resposta correta)   x = previsões do modelo
```

Vamos ler cada alvo:

- **Baixo Viés, Baixa Variância:** Todos os dardos estão próximos entre si e próximos do centro. Esse é o modelo ideal.
- **Baixo Viés, Alta Variância:** Os dardos estão espalhados por toda parte, mas na média ficam em torno do centro. O modelo acerta na média, mas cada previsão individual é instável.
- **Alto Viés, Baixa Variância:** Os dardos estão bem próximos entre si, mas longe do centro. O modelo é consistente, mas consistentemente errado.
- **Alto Viés, Alta Variância:** Os dardos estão espalhados e também longe do centro. Esse é o pior caso.

Portanto, viés diz respeito a quão longe a previsão média está do centro. Variância diz respeito a quão espalhadas estão as previsões.

## Underfitting e overfitting

Agora, vamos conectar viés e variância a duas palavras que ouvimos muito em Machine Learning.

**Underfitting** acontece quando o modelo é simples demais para aprender o padrão real. Ele vai mal nos dados de treino e também vai mal em dados novos. O underfitting vem do alto viés.

**Overfitting** acontece quando o modelo aprende os dados de treino de forma próxima demais, incluindo o ruído. Ele vai muito bem nos dados de treino, mas mal em dados novos. O overfitting vem da alta variância.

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

## Por que é um tradeoff?

Um **tradeoff** significa abrir mão de um pouco de uma coisa para ganhar mais de outra. Aqui, reduzir o viés geralmente nos custa uma variância maior, e reduzir a variância geralmente nos custa um viés maior.

Agora, a pergunta é: por que não podemos simplesmente zerar tanto o viés quanto a variância?

A resposta é: quando tornamos um modelo mais flexível para reduzir o viés, ele também se torna mais sensível ao ruído, o que aumenta a variância. E quando tornamos um modelo mais simples para reduzir a variância, ele fica menos capaz de aprender o padrão real, o que aumenta o viés.

A flexibilidade de um modelo é chamada de **complexidade (complexity)**. Uma linha reta tem baixa complexidade. Uma curva muito sinuosa tem alta complexidade.

Vamos ver como o erro total muda conforme aumentamos a complexidade:

```text
Erro Total
  ^
  |  \                                 /
  |   \                               /
  |    \                             /
  |     '.                         .'
  |       '-.                   .-'
  |          '--..._______...--'
  |                   ^
  |  alto viés aqui                 alta variância aqui
  +-------------------------------------------> Complexidade do Modelo
     simples        ponto ideal        complexo
   (underfit)                         (overfit)
```

E vamos resumir em uma tabela o que acontece com cada parte do erro:

| Complexidade do Modelo | Viés | Variância | Erro Total |
| --- | --- | --- | --- |
| Muito simples | Alto | Baixa | Alto |
| Na medida certa | Médio | Média | Menor |
| Muito complexo | Baixo | Alta | Alto |

Aqui, podemos notar que, no lado esquerdo, o modelo sofre underfitting e, no lado direito, sofre overfitting. Em algum lugar no meio, o erro total é o mais baixo. Esse é o **ponto ideal (sweet spot)**.

Esse é o Bias-Variance Tradeoff. Não conseguimos empurrar um deles para baixo de graça. Trocamos um pouco de um para reduzir o outro e buscamos o ponto em que o erro total em dados novos é o menor possível.

## As três partes do erro total

Agora, é hora de ver como o viés e a variância se somam. Para fins de compreensão, podemos dividir o erro total de um modelo em dados novos em três partes, como abaixo:

**Erro Total = Viés² + Variância + Erro Irredutível**

Aqui, temos:

- **Viés² (viés ao quadrado):** O erro causado pelo modelo ser simples demais. Elevamos ao quadrado porque, na matemática, os erros são medidos como [diferenças ao quadrado](https://outcomeschool.com/blog/l1-and-l2-loss-functions), para que erros positivos e negativos não se anulem.
- **Variância:** O erro causado pelo modelo ser sensível demais aos dados de treino.
- **Erro Irredutível (Irreducible Error):** O erro que vem do próprio ruído presente nos dados. Nenhum modelo consegue removê-lo. Se o proprietário vendeu a casa barato porque estava com pressa, nenhum modelo consegue saber disso apenas pelo tamanho do imóvel.

**Observação:** Essa fórmula exata é verdadeira quando medimos o erro como a diferença ao quadrado entre a estimativa e a resposta correta, que é a forma mais comum para prever números. Para outros tipos de problemas, a ideia permanece a mesma, mesmo que a matemática tenha uma forma diferente.

O erro irredutível é um piso. Nunca conseguimos ficar abaixo dele. Portanto, nosso trabalho é reduzir Viés² + Variância juntos, e é exatamente aí que o tradeoff entra em cena.

## Vendo na prática em código

Agora, vamos ver o tradeoff com um pequeno exemplo em Python. Vamos criar alguns dados que seguem uma curva, adicionar um pouco de ruído e testar três modelos: um muito simples, um equilibrado e um muito complexo.

```python
import numpy as np
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.metrics import mean_squared_error
from sklearn.model_selection import train_test_split

rng = np.random.RandomState(1)
X = np.sort(rng.uniform(0, 1, 30)).reshape(-1, 1)
y = np.sin(2 * np.pi * X).ravel() + rng.normal(0, 0.2, 30)

X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=0.3, random_state=0)

for degree in [1, 4, 12]:
    model = make_pipeline(PolynomialFeatures(degree), LinearRegression())
    model.fit(X_train, y_train)
    train_err = mean_squared_error(y_train, model.predict(X_train))
    val_err = mean_squared_error(y_val, model.predict(X_val))
    print(f"degree={degree:2d}  train={train_err:.3f}  val={val_err:.3f}")
```

Aqui, fizemos o seguinte:

- Criamos 30 pontos que seguem o formato de uma onda (uma curva senoidal) e adicionamos ruído aleatório a cada ponto.
- Separamos 70% dos pontos para treino e 30% como um **[conjunto de validação](/blog/divisao-treino-validacao-teste-machine-learning)**, isto é, dados com os quais o modelo não aprende, para podermos verificá-lo em pontos não vistos.
- Treinamos três modelos. O parâmetro `degree` controla o quanto a linha pode se curvar. `degree=1` é uma linha reta. `degree=4` consegue se curvar algumas vezes. `degree=12` consegue se curvar bastante.
- `PolynomialFeatures` junto com `LinearRegression` permite que o modelo desenhe uma curva em vez de apenas uma linha reta, e `make_pipeline` une essas duas etapas em um único modelo.
- Para cada modelo, imprimimos o erro de treino e o erro de validação. Medimos ambos com `mean_squared_error`, que é a média das diferenças ao quadrado entre as previsões e as respostas corretas. Quanto menor, melhor.

Isso vai imprimir o seguinte resultado:

```text
degree= 1  train=0.217  val=0.181
degree= 4  train=0.019  val=0.036
degree=12  train=0.010  val=9.616
```

Aqui, podemos ver que:

- A linha reta (`degree=1`) tem um erro alto tanto nos dados de treino quanto nos de validação. Ela não consegue acompanhar a onda. Isso é alto viés.
- O modelo com `degree=12` tem o menor erro de treino entre os três, mas seu erro de validação explode para 9,616. Ele se dobrou todo para passar pelos pontos ruidosos de treino e fica descontrolado entre eles e ao redor deles. Isso é alta variância.
- O modelo com `degree=4` tem um erro baixo em ambos. Esse é o equilíbrio que queremos.

**Observação:** Os números exatos vão mudar se mudarmos os dados aleatórios, mas o padrão continua o mesmo.

Para aprender Fundamentos de Machine Learning como Regressão Linear, Funções de Perda (Loss Functions) e Avaliação e Testes em profundidade, conheça nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Como detectar alto viés e alta variância

A próxima grande pergunta é: como sabemos qual problema o nosso modelo tem?

Na maioria das vezes, cometemos erros ao olhar apenas para o erro de treino. Um erro de treino baixo por si só não nos diz nada sobre dados novos. A resposta é sempre comparar dois números:

- **Erro de treino:** o erro nos dados com os quais o modelo aprendeu.
- **Erro de validação:** o erro nos dados que o modelo nunca viu.

Vou resumir os casos em uma tabela para facilitar o entendimento.

| Erro de Treino | Erro de Validação | O que significa | Problema |
| --- | --- | --- | --- |
| Alto | Alto (próximo ao de treino) | O modelo não consegue nem aprender os dados de treino | Alto Viés (Underfitting) |
| Baixo | Alto (muito maior que o de treino) | O modelo memorizou os dados de treino e falha em dados novos | Alta Variância (Overfitting) |
| Baixo | Baixo (próximo ao de treino) | O modelo aprendeu o padrão real | Bom equilíbrio |
| Alto | Muito maior | O modelo é simples demais e também instável | Alto Viés e Alta Variância |

Portanto, a diferença (gap) entre os dois erros nos indica a variância. E o nível do erro de treino nos indica o viés. No nosso exemplo em código, `degree=1` teve um erro de treino alto (alto viés) e `degree=12` teve uma diferença enorme (alta variância).

**Uma grande diferença entre o erro de treino e o erro de validação significa alta variância. Um erro de treino alto significa alto viés.**

Temos um artigo detalhado sobre [Validação Cruzada (Cross-Validation)](https://outcomeschool.com/blog/cross-validation) que explica como obter uma pontuação de validação confiável tirando a média em várias divisões.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Como corrigir alto viés e alta variância

Agora que sabemos como detectar o problema, é hora de aprender como corrigi-lo.

**Se o modelo tem alto viés (underfitting):**

- Use um modelo mais complexo. Por exemplo, saia de uma linha reta para uma curva, ou de uma [rede neural](/blog/redes-neurais-o-que-sao-como-funcionam) pequena para uma maior.
- Adicione mais entradas úteis, chamadas de **[features](/blog/feature-engineering-machine-learning)**. Para uma casa, adicionar o número de quartos e a localização junto com o tamanho ajuda o modelo a enxergar melhor o cenário completo.
- Reduza a **[regularização (regularization)](https://outcomeschool.com/blog/regularization-in-machine-learning)**. Regularização é uma técnica que aplica uma penalidade ao modelo quando ele fica complexo demais. Se a penalidade for forte demais, o modelo se torna simples demais.
- Treine por mais tempo, caso o modelo ainda não tenha terminado de aprender.

**Observação:** Adicionar mais dados não corrige alto viés. Uma linha reta continua sendo uma linha reta mesmo com um milhão de casas.

Temos um artigo detalhado sobre [Gradient Boosting](https://outcomeschool.com/blog/gradient-boosting) que mostra como adicionar muitos modelos pequenos e simples, um após o outro, reduz o alto viés.

**Se o modelo tem alta variância (overfitting):**

- Consiga mais dados de treino. Com mais exemplos, o ruído de qualquer exemplo isolado importa menos e o modelo é forçado a aprender o padrão real.
- Use um modelo mais simples ou [reduza o número de features](https://outcomeschool.com/blog/principal-component-analysis-pca).
- Aumente a regularização, para que o modelo seja penalizado por ficar sinuoso demais.
- Use **ensembles**, o que significa treinar vários modelos e tirar a média de suas previsões. Fazer a média cancela grande parte da instabilidade aleatória. Essa é a ideia por trás das [Random Forests](https://outcomeschool.com/blog/decision-trees-and-random-forests).
- Em redes neurais, use técnicas como **[dropout](https://outcomeschool.com/blog/dropout-in-neural-networks)** (desligar aleatoriamente algumas partes durante o treinamento) e **[early stopping](https://outcomeschool.com/blog/early-stopping)** (interromper o treinamento quando o erro de validação começa a subir).

Temos um artigo detalhado sobre [Data Augmentation](https://outcomeschool.com/blog/data-augmentation) que explica como criar exemplos de treino mais variados a partir dos dados que já temos.

Vou resumir isso em uma tabela para facilitar o entendimento.

| Correção | Reduz o Viés? | Reduz a Variância? |
| --- | --- | --- |
| Modelo mais complexo | Sim | Não, aumenta |
| Modelo mais simples | Não, aumenta | Sim |
| Mais dados de treino | Não | Sim |
| Mais features úteis | Sim | Não, pode aumentar |
| Regularização mais forte | Não, aumenta | Sim |
| Média de vários modelos (como Random Forests) | Pouco | Sim |

Aqui, podemos ver o tradeoff mais uma vez. A maioria das correções reduz um lado e aumenta o outro. Apenas poucas ações, como adicionar mais dados de treino, ajudam um lado sem prejudicar o outro.

**Observação:** No deep learning moderno, redes neurais muito grandes treinadas em enormes volumes de dados às vezes continuam melhorando em dados novos mesmo depois de já serem grandes o suficiente para memorizar os dados de treino. Os pesquisadores chamam esse fenômeno de **double descent**. Ainda assim, a ideia central do tradeoff continua nos guiando: sempre observamos o erro de treino e o erro de validação juntos.

Agora já ficou claro como funciona o Bias-Variance Tradeoff.

## Perguntas Frequentes

### Adicionar mais dados de treino corrige underfitting?

Não. Adicionar mais dados não corrige alto viés. Um modelo simples demais, como uma linha reta, continua sendo uma linha reta mesmo com um milhão de exemplos, então ele segue perdendo o padrão real. Para corrigir underfitting, usamos um modelo mais complexo, adicionamos features mais úteis, reduzimos a regularização ou treinamos por mais tempo.

### Um modelo pode ter alto viés e alta variância ao mesmo tempo?

Sim. Um modelo pode ser simples demais e, ao mesmo tempo, instável. Em um alvo de dardos, suas previsões ficam espalhadas e também longe do centro, o que representa o pior caso. Podemos identificar isso quando o erro de treino é alto e o erro de validação é muito mais alto.

### Podemos algum dia chegar a erro zero em dados novos?

Não. Mesmo um equilíbrio perfeito entre viés e variância não consegue eliminar o erro irredutível, que vem do próprio ruído presente nos dados. Por exemplo, se uma casa foi vendida barato porque o dono tinha pressa, nenhum modelo pode saber disso apenas pelo tamanho. Esse erro é um piso abaixo do qual nunca podemos chegar.

### Por que um erro de treino igual a zero pode ser um mau sinal?

Um erro de treino igual a zero muitas vezes significa que o modelo memorizou os dados de treino, incluindo o ruído. Um modelo assim tem alta variância e pode fazer previsões muito distantes da realidade em dados novos. É por isso que sempre comparamos o erro de treino com o erro de validação, em vez de olhar apenas para o erro de treino.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/bias-variance-tradeoff).
