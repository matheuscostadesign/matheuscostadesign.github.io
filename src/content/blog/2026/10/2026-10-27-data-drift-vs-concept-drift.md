---
title: "Data Drift vs Concept Drift: diferenças e impacto em modelos em produção"
description: "Data Drift ocorre quando os dados de entrada mudam mantendo a mesma regra, enquanto Concept Drift acontece quando a relação entre entrada e saída muda."
slug: data-drift-vs-concept-drift
author: Matheus Costa
categories: "Avaliação & Observabilidade"
image: /assets/images/posts/2026/12/fde/data-drift-vs-concept-drift.webp
imageCaption: "Comparação entre Data Drift e Concept Drift no monitoramento de modelos de Machine Learning em produção"
comments: true
---

Data Drift significa que os dados de entrada mudaram enquanto a regra permanece a mesma, ao passo que Concept Drift significa que a regra que conecta a entrada à saída mudou.

Neste artigo, vamos aprender como Data Drift e Concept Drift se diferenciam. Também veremos o que é drift, o que cada tipo significa, quais são suas diferenças, como detectá-los e como corrigi-los.

Vamos abordar os seguintes tópicos:

- O que é Drift?
- O que é Data Drift?
- O que é Concept Drift?
- Como Data Drift e Concept Drift se diferenciam
- Como detectamos esses drifts
- Como corrigimos esses drifts

## O que é Drift?

A palavra **drift** (deriva) significa afastar-se lentamente do ponto onde algo começou.

Pense em um pequeno barco em um rio. Nós o deixamos perto da margem e não tocamos nele. Mas, depois de uma hora, a correnteza o empurrou lentamente para longe. O barco sofreu deriva.

Em [Machine Learning](/blog/o-que-e-machine-learning), drift significa que o mundo real se afasta lentamente do mundo a partir do qual o modelo aprendeu, ou seja, seus **dados de treinamento**. O modelo continua o mesmo, mas o mundo muda ao redor dele.

Quando o mundo muda, o modelo começa a cometer erros. Suas previsões ficam menos precisas ao longo do tempo. O modelo não está quebrado; ele está desatualizado.

Existem dois tipos principais de drift. Um é o **Data Drift**. O outro é o **Concept Drift**. Eles parecem semelhantes, mas são diferentes. Vamos entender cada um deles em detalhes.

## O que é Data Drift?

Vamos começar pelo **Data Drift**.

**Data Drift significa que os dados de entrada mudaram, mas a regra que conecta entrada e saída continua a mesma.**

A **entrada** é a informação que fornecemos ao modelo para fazer uma previsão. Em um modelo de preços de imóveis, a entrada inclui dados como o tamanho da casa, o número de quartos e a localização.

Agora, suponha que construímos nosso modelo usando casas de uma cidade pequena. A maioria das casas lá era pequena, em torno de 1.000 pés quadrados. O modelo aprendeu com casas pequenas.

Depois de dois anos, a cidade cresce. Agora as pessoas estão construindo casas grandes, em torno de 3.000 pés quadrados. Continuamos usando o mesmo modelo.

Aqui, vemos que a entrada mudou. Antes, o modelo via casas pequenas. Agora, vê casas grandes. O tipo de dado que chega é diferente do tipo de dado com o qual ele aprendeu.

Isso é Data Drift. Os valores de entrada se deslocaram para uma nova faixa.

Note uma coisa: a regra básica não mudou. Uma casa maior continua custando mais. Uma casa em um bairro melhor continua custando mais. A relação entre tamanho e preço continua a mesma. Apenas os valores de entrada se moveram para uma região que o modelo raramente viu antes.

Assim, o modelo se confunde não porque a regra mudou, mas porque agora está vendo entradas desconhecidas.

Vejamos um exemplo simples do mundo real. Uma loja de roupas tem um modelo que prevê quantas jaquetas vai vender. Ele foi treinado com dados dos meses de inverno. Agora chega o verão. Os dados de temperatura que chegam são completamente diferentes. As entradas de clima frio que o modelo esperava desapareceram. Isso é Data Drift.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você atua hoje, com dedicação, você pode migrar para funções como:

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

## O que é Concept Drift?

Agora, vamos aprender sobre **Concept Drift**.

**Concept Drift significa que a regra que conecta a entrada à saída mudou, mesmo que a entrada pareça igual.**

O **conceito** é a regra oculta que o modelo aprendeu. É a relação entre a entrada e a resposta correta.

Vejamos um exemplo. Suponha que construímos um modelo anos atrás para prever se um e-mail é spam. Naquela época, e-mails de spam frequentemente continham expressões como "dinheiro grátis" e "ganhe um prêmio". Então o modelo aprendeu uma regra: se o e-mail diz "dinheiro grátis", marque como spam.

Agora, os spammers ficaram mais espertos. Eles pararam de usar essas palavras óbvias e passaram a escrever e-mails que parecem mensagens normais de um amigo. As palavras parecem normais. A entrada parece um e-mail comum.

Mas a verdade mudou. Um e-mail que parece normal agora pode ser spam. A regra antiga não funciona mais. A relação entre as palavras e a resposta mudou.

Isso é Concept Drift. O significado por trás dos dados se deslocou.

Vejamos outro exemplo. Suponha que um banco tenha um modelo que decide quem vai pagar um empréstimo. Ele aprendeu isso durante um período em que a economia estava saudável e a maioria das pessoas tinha emprego.

Agora chega uma recessão. Muitas pessoas perdem o emprego. Uma pessoa que antes parecia segura, com a mesma renda e a mesma idade no papel, pode não ser mais segura para receber crédito. Os números de entrada parecem iguais, mas o significado real mudou. Um cliente "seguro" não é mais seguro.

Isso é Concept Drift.

Portanto, aqui está a diferença central: no Data Drift, a entrada muda. No Concept Drift, a regra muda.

Agora, voltemos ao nosso assunto.

## Como Data Drift e Concept Drift se diferenciam

Agora que aprendemos sobre ambos, vamos colocá-los lado a lado.

Veja os dois casos lado a lado abaixo:

```text
                     DATA DRIFT
     A entrada muda, a regra permanece a mesma

   Entrada antiga ----> [ mesma regra ] ----> saída
   Entrada nova   ----> [ mesma regra ] ----> saída
   (entrada mudou)       (inalterada)

                    CONCEPT DRIFT
     A entrada parece igual, a regra muda

   Mesma entrada  ----> [ regra antiga ] ----> resposta certa
   Mesma entrada  ----> [ regra nova   ] ----> resposta diferente
   (inalterada)           (regra mudou)
```

Aqui, vemos que no Data Drift a entrada se desloca enquanto a regra dentro da caixa continua a mesma. No Concept Drift, a entrada parece igual, mas a regra dentro da caixa mudou, fazendo com que a mesma entrada agora tenha uma resposta correta diferente.

A tabela abaixo resume as diferenças entre Data Drift e Concept Drift para facilitar o entendimento.

| Ponto | Data Drift | Concept Drift |
| --- | --- | --- |
| O que muda | Os dados de entrada | A regra entre entrada e saída |
| Dados de entrada | Parecem novos e diferentes | Frequentemente parecem iguais aos anteriores |
| A regra oculta | Permanece a mesma | Muda |
| Exemplo de preços de imóveis | A cidade passa a construir casas maiores | Uma nova lei tributária muda como o preço é definido |
| Exemplo de spam | As pessoas escrevem e-mails mais longos | Os spammers mudam seus truques |
| Facilidade de percepção | Mais fácil, pois os valores de entrada mudam | Mais difícil, pois a entrada parece normal |

Aqui vale notar um ponto importante: o Concept Drift é mais difícil de detectar.

No Data Drift, os números de entrada se deslocam, então conseguimos notar que algo mudou apenas olhando para os dados. No Concept Drift, a entrada pode parecer perfeitamente normal. Tudo aparenta estar bem, mas as previsões silenciosamente começam a errar. Só descobrimos quando comparamos as previsões com os resultados reais.

Outro ponto a observar é que ambos os drifts podem acontecer ao mesmo tempo. As entradas e a regra podem mudar juntas. Por isso, precisamos sempre monitorar os dois.

## Como detectamos esses drifts

Agora a pergunta é: como sabemos que um drift está acontecendo?

Não esperamos os usuários reclamarem. Acompanhamos nosso modelo o tempo todo. Esse acompanhamento se chama **monitoramento**. Monitorar significa ficar de olho em como os dados e as previsões se comportam ao longo do tempo.

Para detectar Data Drift, comparamos os novos dados que chegam com os dados antigos de treinamento. Fazemos uma pergunta: os novos dados se parecem com os dados antigos?

Por exemplo, podemos acompanhar o valor médio de uma entrada. Suponha que o tamanho médio das casas no treinamento fosse 1.000 pés quadrados. Se a média nos novos dados subir lentamente para 2.500 pés quadrados, temos um sinal claro de Data Drift. A entrada se deslocou.

Existem ferramentas estatísticas que comparam a distribuição dos dados antigos com a distribuição dos dados novos. Medimos o quanto os dados novos se afastaram dos antigos. Se a diferença crescer demais, disparamos um alerta.

Para detectar Concept Drift, não podemos olhar apenas para a entrada, porque ela pode parecer normal. Em vez disso, precisamos olhar o quão certo o modelo está. Isso é chamado de **acurácia do modelo**. Acurácia indica com que frequência o modelo acerta a resposta.

Assim, comparamos continuamente as previsões do modelo com o que realmente aconteceu. Se o modelo costumava acertar 95 vezes em 100 e agora acerta apenas 70 vezes em 100, algo mudou. Quando os dados de entrada ainda parecem normais, isso costuma ser um sinal de Concept Drift.

Aqui vemos que os dois drifts exigem duas formas diferentes de monitoramento:

- Para Data Drift, acompanhamos os dados de entrada para ver se eles se deslocaram.
- Para Concept Drift, acompanhamos a acurácia para ver se ela caiu.

É assim que detectamos drifts na prática.

Para aprender Monitoramento e Logging, além de Avaliação e Testes, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como corrigimos esses drifts

Encontramos o drift. Agora a próxima pergunta é: como corrigimos isso?

A resposta principal é a mesma para ambos: nós **retreinamos** o modelo. Retreinar significa ensinar o modelo novamente usando dados novos e recentes, para que ele aprenda o mundo atual.

Para Data Drift, coletamos dados recentes que incluam a nova faixa de entradas. Por exemplo, adicionamos as casas maiores ao conjunto de treinamento. O modelo então aprende a lidar também com casas grandes.

Para Concept Drift, coletamos dados recentes com as respostas corretas e atualizadas. O modelo então aprende a nova regra. O modelo de spam aprende os novos truques. O modelo de empréstimos aprende a nova realidade econômica.

Temos um artigo detalhado sobre [Continual Learning em LLMs](/blog/continual-learning-esquecimento-catastrofico) que explica como um modelo continua aprendendo com novos dados sem esquecer o que já aprendeu.

Não retreinamos aleatoriamente. Retreinamos quando nosso monitoramento indica que o drift ultrapassou um limite seguro. É nesse ponto que o monitoramento e a correção trabalham juntos.

Algumas equipes retreinam em um cronograma fixo, como uma vez por mês. Outras retreinam apenas quando um alerta é disparado. A escolha certa depende da velocidade com que o mundo muda no nosso caso de uso. Um modelo para o mercado financeiro pode exigir retreinamento muito frequente, enquanto um modelo que lê caligrafia pode precisar disso raramente.

Assim, o ciclo funciona desta forma: monitoramos, detectamos o drift, retreinamos com dados novos, fazemos o [deploy do modelo atualizado](/blog/model-serving-ia-em-producao) e voltamos a monitorar.

Veja o ciclo abaixo:

```text
        +-----------------------+
        |       Monitorar       |
        | (observar dados e     |
        |       acurácia)       |
        +-----------------------+
                    |
                    ↓
        +-----------------------+
        |    Detectar drift     |
        | (drift ultrapassou o  |
        |    limite seguro)     |
        +-----------------------+
                    |
                    ↓
        +-----------------------+
        |  Retreinar com dados  |
        |        novos          |
        +-----------------------+
                    |
                    ↓
        +-----------------------+
        |   Fazer deploy do     |
        |   modelo atualizado   |
        +-----------------------+
                    |
                    +-----> voltar para Monitorar (repetir o ciclo)
```

Aqui podemos ver que se trata de um ciclo contínuo. Passamos do monitoramento para a detecção, depois para o retreinamento, em seguida para o deploy e voltamos ao monitoramento novamente.

**Fique por dentro:** Inscreva-se na nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning diretamente na sua caixa de entrada.

## Perguntas Frequentes

### Drift significa que o modelo está quebrado?

Não. Quando ocorre drift, o modelo não está quebrado, ele está desatualizado. O modelo continua o mesmo, mas o mundo real se afasta lentamente dos dados de treinamento com os quais ele aprendeu. Por causa disso, suas previsões ficam menos precisas ao longo do tempo, e corrigimos o problema retreinando o modelo com dados novos e recentes.

### Por que o Concept Drift é mais difícil de detectar do que o Data Drift?

O Concept Drift é mais difícil de detectar porque os dados de entrada podem parecer perfeitamente normais. No Data Drift, os valores de entrada se deslocam, então conseguimos notar a mudança apenas observando os dados. No Concept Drift, as previsões falham silenciosamente, e só descobrimos quando comparamos as previsões aos resultados reais e vemos a acurácia cair.

### Data Drift e Concept Drift podem acontecer ao mesmo tempo?

Sim. Ambos os drifts podem ocorrer simultaneamente, porque tanto os dados de entrada quanto a regra que conecta entrada e saída podem mudar juntos. É por isso que precisamos sempre monitorar os dois: acompanhamos os dados de entrada para detectar Data Drift e acompanhamos a acurácia para detectar Concept Drift.

### Com que frequência devemos retreinar um modelo para lidar com drift?

Depende da velocidade com que o cenário muda no seu caso de uso. Algumas equipes retreinam em uma agenda fixa, como uma vez por mês, enquanto outras retreinam apenas quando um alerta de monitoramento dispara. Um modelo para o mercado de ações pode precisar de retreinamento muito frequente, enquanto um modelo que lê escrita à mão pode precisar disso raramente.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/data-drift-vs-concept-drift).
