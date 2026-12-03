---
title: "Fine-Tuning em LLMs: como funciona o ajuste fino de modelos e quando aplicar"
description: "Fine-tuning é o processo de pegar um modelo já treinado e ajustá-lo um pouco mais com nossos próprios dados para torná-lo especialista na nossa tarefa."
slug: como-funciona-fine-tuning-llms
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/how-does-fine-tuning-work.webp
imageCaption: "Ilustração conceitual do processo de fine-tuning em Large Language Models, adaptando um modelo base a tarefas específicas."
comments: true
---

Fine-tuning é o processo de pegar um modelo que já foi treinado e treiná-lo um pouco mais com os nossos próprios dados específicos, para que ele se torne bom na nossa tarefa específica.

Neste artigo, vamos aprender como o Fine-tuning funciona. Também vamos ver por que precisamos dele, como ele funciona passo a passo com um exemplo simples, qual é a diferença entre full fine-tuning e LoRA, e quando usar cada um de acordo com o nosso caso de uso.

Vamos abordar os seguintes tópicos:

- O que é Fine-tuning?
- Por que precisamos de Fine-tuning?
- Como o Fine-tuning funciona passo a passo?
- Um exemplo prático simples com números
- Full Fine-tuning vs LoRA
- Quando usar Fine-tuning
- Dicas antes de fazer Fine-tuning
- Resumo

## O que é Fine-tuning?

**Fine-tuning é o processo de pegar um modelo que já foi treinado e treiná-lo um pouco mais com os nossos próprios dados específicos para que ele se torne bom na nossa tarefa específica.**

Fine-tuning significa fazer ajustes pequenos e cuidadosos em um modelo que já existe.

Considere uma pessoa que já sabe cozinhar muitos pratos. Ela tem anos de experiência geral na cozinha. Agora, queremos que ela se torne especialista apenas em culinária italiana. Não vamos ensiná-la a cozinhar do zero. Apenas a treinamos com receitas italianas por algum tempo. Muito em breve, ela se torna excelente em comida italiana, mantendo a maior parte de suas habilidades culinárias anteriores.

**Observação:** Algumas dessas habilidades antigas acabam ficando um pouco enferrujadas, porque toda a prática recente foi voltada à culinária italiana. A mesma coisa acontece com os modelos, então devemos manter isso em mente.

É exatamente isso que o Fine-tuning faz. Pegamos um modelo que já sabe muita coisa e ensinamos a ele a nossa habilidade especial em cima disso.

Vamos visualizar esse processo abaixo:

```text
   +------------------------+        +--------------------+
   |     Modelo base        |        |  Nossos próprios   |
   |  (já treinado em uma   |   +    |     exemplos       |
   |   enorme base geral)   |        | (dados da tarefa)  |
   +------------------------+        +--------------------+
               |                               |
               +---------------+---------------+
                               |
                               v
                      +------------------+
                      |   Fine-tuning    |
                      +------------------+
                               |
                               v
                      +------------------+
                      |  Modelo com      |
                      |   Fine-tuning    |
                      | (especialista na |
                      |  nossa tarefa)   |
                      +------------------+
```

Aqui, podemos ver que começamos com um modelo base que já sabe muita coisa, adicionamos os nossos próprios exemplos por cima e, após o Fine-tuning, obtemos um novo modelo que é especialista na nossa tarefa específica.

O modelo com o qual começamos é chamado de **modelo base** ou **[modelo pré-treinado](/blog/pre-treinamento-llm-como-funciona)**. Ele é o cozinheiro que já domina a culinária geral.

Agora, existe mais uma palavra que usaremos repetidamente neste artigo, então vamos entendê-la logo aqui. Dentro de um modelo, existem milhões ou até bilhões de pequenos números. Esses números são chamados de **pesos** (weights).

Um **peso** é simplesmente um número dentro do modelo que decide quanta importância dar a algo.

Em palavras simples, os pesos são o "conhecimento" do modelo. Quando um modelo aprende, ele está simplesmente ajustando esses números repetidamente até acertar.

Portanto, Fine-tuning significa ajustar ligeiramente esses números mostrando os nossos próprios exemplos ao modelo.

## Por que precisamos de Fine-tuning?

Vamos entender o problema primeiro, e então o Fine-tuning fará completo sentido.

Treinar um modelo grande do zero é muito caro. Exige uma quantidade gigantesca de dados. Exige computadores muito poderosos e caros. Pode levar semanas ou até meses. A maioria das pessoas e das empresas não consegue arcar com isso.

É aí que o Fine-tuning entra em cena para resolver o problema.

Em vez de construir um modelo do zero, pegamos um modelo que grandes empresas já treinaram em volumes massivos de dados. Esse modelo base já entende idioma, gramática, fatos e raciocínio geral.

Mas existe um porém. Esse modelo geral não conhece as nossas necessidades específicas.

Suponha que administramos uma empresa da área médica. O modelo geral consegue conversar sobre muitos assuntos, mas não responde no estilo médico exato e com a precisão que desejamos. Não queremos gastar milhões para construir um novo modelo. Queremos apenas ajustar o modelo existente.

Dessa forma, podemos usar o Fine-tuning para resolver o interessante problema de fazer um modelo geral se comportar do jeito que queremos, sem custos enormes.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação, você pode migrar para estas funções:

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

## Como o Fine-tuning funciona passo a passo?

Agora, vamos entender como o Fine-tuning realmente funciona, passo a passo.

**Passo 1: Escolher um modelo base.**

Primeiro, escolhemos um modelo pré-treinado. Esse é o modelo que já aprendeu com uma enorme quantidade de dados gerais. Ele já possui bons valores para seus pesos.

**Passo 2: Preparar o nosso próprio dataset.**

Em seguida, coletamos exemplos que correspondam à nossa tarefa. Cada exemplo geralmente tem uma entrada (input) e a saída correta (output).

Suponha que queremos que nosso modelo responda como um agente educado de suporte ao cliente. Nosso dataset terá perguntas de clientes como entrada e respostas ideais e educadas como saída.

A qualidade desses dados é muito importante. Bons exemplos levam a um bom modelo. Exemplos ruins levam a um modelo ruim.

**Passo 3: Mostrar os exemplos ao modelo.**

Depois disso, fornecemos nossos exemplos ao modelo um por um. Para cada entrada, o modelo faz uma previsão.

**Passo 4: Medir o erro.**

A previsão do modelo é comparada com a resposta correta. O quão distantes as duas estão é chamado de **[loss](https://outcomeschool.com/blog/l1-and-l2-loss-functions)** (função de perda).

Em palavras simples, loss é um número que nos diz o quão errado o modelo está. Ele é sempre zero ou maior que zero, porque mede o tamanho do erro e não a sua direção. Uma loss grande significa um erro grande. Uma loss pequena significa que o modelo está perto de acertar. Uma loss igual a zero significa que a resposta está exatamente certa.

**Passo 5: Ajustar os pesos.**

Agora vem o coração do Fine-tuning. O modelo altera ligeiramente seus pesos para reduzir a loss. Esse ajuste é feito usando um método chamado **[backpropagation](https://outcomeschool.com/blog/math-behind-backpropagation)** combinado com **[gradient descent](/blog/gradiente-descendente-como-funciona)** (descida do gradiente).

Não precisamos aprofundar na matemática aqui. Para fins de compreensão, basta lembrar disto: o modelo descobre em qual direção empurrar cada peso para que a próxima previsão seja um pouco melhor.

**Passo 6: Repetir muitas vezes.**

Por fim, os Passos 3 a 5 são repetidos várias e várias vezes sobre todos os nossos exemplos. Cada passagem completa pelos dados é chamada de **[epoch](/blog/epoch-batch-size-iteracao-machine-learning)** (época). Após epochs suficientes, a loss se torna pequena. O modelo agora responde da forma que queremos.

Podemos visualizar o fluxo abaixo:

```text
+----------+   +------------+   +-----------+   +---------------+
| Entrada  |   |   Modelo   |   | Comparar  |   |   Ajustar     |
| (nosso   |-->| prevê uma  |-->|   com a   |-->|   os pesos    |
| exemplo) |   |   saída    |   | resposta  |   | (menor loss)  |
+----------+   +------------+   +-----------+   +---------------+
                      ^                                  |
                      |   os pesos atualizados voltam    |
                      +----------------------------------+
```

Aqui, podemos ver que cada exemplo flui da entrada para uma previsão; em seguida, comparamos essa previsão com a resposta correta para obter a loss; depois, ajustamos os pesos para reduzir essa loss. A seta na parte inferior significa que os pesos atualizados voltam para o modelo e, então, o próximo exemplo percorre o mesmo caminho. Repetimos isso repetidamente, até que a loss se torne pequena.

É assim que o Fine-tuning funciona do início ao fim.

Para aprender Fine-tuning, Backpropagation, Gradient Descent e Loss Functions em profundidade, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Um exemplo prático simples com números

A melhor maneira de aprender isso é usando um exemplo.

Digamos que nosso modelo tenha apenas um peso, que chamaremos de `w`. Neste momento, `w = 2.0`. Para uma determinada entrada, a resposta correta deveria ser `10`, mas o modelo faz a previsão usando uma regra simples de `input * w`.

Suponha que a entrada seja `4`.

```text
weight = 2.0
input_value = 4
correct_answer = 10

prediction = input_value * weight
error = correct_answer - prediction
```

Aqui, podemos ver que a previsão é `8.0` (`4 * 2.0`), mas a resposta correta é `10`. Portanto, falta `2.0` (`10 - 8.0`) para o nosso modelo chegar lá. Chamamos essa diferença de **erro**.

Agora, o modelo ajusta o peso um pouco para reduzir o erro.

```text
learning_rate = 0.05
adjustment = learning_rate * error * input_value
weight = weight + adjustment
```

Aqui, o ajuste calculado é `0.4` (`0.05 * 2.0 * 4`), o que empurra o peso de `2.0` para `2.4` (`2.0 + 0.4`). O `learning_rate` (taxa de aprendizado) é um número pequeno que controla o tamanho de cada ajuste. Nós o mantemos pequeno para que o modelo não corrija demais e acabe passando do ponto ideal da resposta.

Vamos verificar a previsão novamente com o novo peso.

```text
prediction = input_value * weight
```

Com o novo peso, `4 * 2.4` resulta em `9.6`. Aqui, podemos notar que a previsão subiu de `8.0` para `9.6`. Ela está muito mais próxima de `10` do que antes. O modelo continuará repetindo esse pequeno ajuste, e a previsão ficará cada vez mais próxima, conforme abaixo:

```text
   8.00  ->  9.60  ->  9.92  ->  9.98  ->  10.00
```

Aqui, podemos ver que cada rodada aproxima a previsão da resposta correta e, após algumas rodadas, ela se estabiliza em `10`. É exatamente assim que o aprendizado se parece.

Esse exemplo minúsculo usa apenas um peso. Um modelo real faz exatamente a mesma coisa, mas para bilhões de pesos ao mesmo tempo. Essa é a única diferença.

É assim que o modelo aprende gradualmente durante o Fine-tuning.

## Full Fine-tuning vs LoRA

Agora que aprendemos o processo básico, é hora de conhecer as duas maneiras comuns de fazer Fine-tuning.

A primeira maneira é o **Full Fine-tuning** (ajuste fino completo). Aqui, ajustamos absolutamente todos os pesos do modelo.

**Vantagem:** O modelo pode aprender profundamente e mudar bastante.

**Desvantagem:** Exige muita memória e máquinas poderosas, porque bilhões de pesos estão sendo atualizados e armazenados.

Portanto, esse é o obstáculo do Full Fine-tuning. Ele é pesado e caro para modelos grandes.

Mas, novamente, podemos ter uma solução melhor do que essa.

A segunda maneira é o **[LoRA](/blog/lora-low-rank-adaptation-llms)**, sigla para **Low-Rank Adaptation** (Adaptação de Baixo Posto).

Em palavras simples, o LoRA mantém os pesos originais congelados e treina apenas um pequeno conjunto de pesos novos e extras ao lado. O modelo grande permanece intocado, e essas pequenas peças extras carregam o nosso novo aprendizado.

Pense em um livro grosso que já está impresso. Não queremos reimprimir o livro inteiro para adicionar nossas anotações. Em vez disso, colamos alguns pequenos post-its nas páginas. O livro continua igual, e nossas anotações guardam as novas informações.

O LoRA funciona como esses post-its. Isso torna o Fine-tuning muito mais barato e rápido.

A estrutura se parece com a ilustração abaixo:

```text
   Full Fine-tuning                    LoRA
   ----------------                    ----

  +-------------------+         +--------------------+
  | Todos os pesos    |         | Pesos originais    |
  | são atualizados   |         | CONGELADOS         |
  | (bilhões de       |         | (não são tocados)  |
  |  números)         |         +--------------------+
  +-------------------+                   +
                                +--------------------+
                                | Pequenos pesos     |
                                | extras treinados   |
                                | (os post-its)      |
                                +--------------------+
```

Aqui, podemos ver que o Full Fine-tuning atualiza cada peso do modelo, enquanto o LoRA congela os grandes pesos originais e treina apenas um pequeno conjunto de pesos extras ao lado. É por isso que o LoRA precisa de muito menos memória e executa muito mais rápido.

O LoRA não é a única opção econômica aqui. O [Prefix Tuning](/blog/prefix-tuning-como-funciona) também mantém o modelo congelado, mas em vez de pesos extras ao lado, ele treina um pequeno prefixo que direciona cada camada de atenção.

E quando nem mesmo o LoRA cabe na memória da nossa GPU, temos um artigo detalhado sobre [como o QLoRA faz fine-tuning em uma única GPU](/blog/qlora-fine-tuning-uma-gpu), que explica como ele armazena o modelo congelado em 4-bit.

Vamos organizar as diferenças entre Full Fine-tuning e LoRA em uma tabela para facilitar o entendimento e ajudar você a decidir qual usar de acordo com o seu caso de uso.

| Critério | Full Fine-tuning | LoRA |
| --- | --- | --- |
| O que altera | Todos os pesos do modelo | Adiciona apenas pequenos pesos extras |
| Memória necessária | Muito alta | Baixa |
| Velocidade | Lento | Rápido |
| Custo | Alto | Baixo |

Devemos escolher com base no nosso caso de uso. Se temos máquinas limitadas, o LoRA é a escolha prática. Se temos recursos pesados e precisamos de mudanças profundas, o Full Fine-tuning funciona bem.

Se você quiser dominar Parameter-Efficient Fine-Tuning (PEFT), LoRA, QLoRA e construir um Large Language Model (LLM) do zero, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## Quando usar Fine-tuning

Agora, a próxima grande pergunta é: quando devemos usar Fine-tuning?

Devemos usar Fine-tuning quando queremos que o modelo aprenda um estilo, tom ou habilidade específica que instruções simples não conseguem entregar.

Digamos que queremos que cada resposta tenha exatamente a voz da nossa marca. Ou queremos que o modelo siga um formato médico ou jurídico rigoroso. Ou queremos que ele compreenda termos especializados usados dentro da nossa empresa. Em todos esses casos, o Fine-tuning é uma escolha forte.

Mas há uma observação importante.

**Observação:** O Fine-tuning nem sempre é a primeira resposta. Se só precisamos fornecer alguns fatos para o modelo ler, um método mais simples — como passar as informações diretamente no prompt — muitas vezes já é suficiente. Devemos fazer Fine-tuning quando queremos mudar o comportamento do modelo, e não apenas alimentá-lo com alguns fatos.

Assim, agora sabemos onde podemos usar o Fine-tuning.

O exemplo mais famoso disso é o InstructGPT, no qual o [Fine-tuning em respostas escritas por humanos](/blog/instruction-tuning-em-llms) foi o primeiro passo que transformou o GPT-3 em um assistente. Temos um artigo detalhado sobre [Decoding InstructGPT](https://outcomeschool.com/blog/decoding-instructgpt) que conta essa história do começo ao fim.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Dicas antes de fazer Fine-tuning

Antes de encerrarmos, vamos passar por algumas dicas importantes.

Primeiro, foque na qualidade dos dados. Um pequeno conjunto de exemplos limpos e corretos supera um grande conjunto de exemplos bagunçados.

Depois, mantenha seus exemplos consistentes. Se queremos um tom educado, cada exemplo precisa ser educado. Sinais misturados confundem o modelo.

Em seguida, comece com LoRA se você tiver máquinas limitadas. Ele entrega bons resultados com baixo custo.

Por fim, sempre teste o modelo após o Fine-tuning. Precisamos avaliá-lo em exemplos novos que ele nunca viu durante o treinamento. Isso nos diz se ele realmente aprendeu ou se apenas memorizou. Temos um artigo detalhado sobre [Avaliação de LLMs](/blog/avaliacao-de-llms-metricas-benchmarks) que cobre esse tema de ponta a ponta.

Se seguirmos essas dicas, nosso Fine-tuning entregará resultados sólidos e confiáveis.

## Resumo

Agora entendemos como o Fine-tuning funciona.

Começamos com um modelo que já aprendeu com uma enorme quantidade de dados gerais. Em seguida, mostramos a ele os nossos próprios exemplos. Para cada exemplo, o modelo fez uma previsão, mediu a loss e ajustou ligeiramente seus pesos para reduzir essa loss. Repetimos isso muitas vezes até que o modelo passasse a responder da forma que queríamos.

Também aprendemos as duas maneiras de fazer isso. O Full Fine-tuning altera todos os pesos, enquanto o LoRA treina apenas pequenos pesos extras para economizar custo e tempo.

Dessa forma, podemos usar o Fine-tuning para transformar um modelo geral em um especialista para a nossa própria tarefa de uma maneira muito simples.

## Perguntas Frequentes

### Fine-tuning é o mesmo que treinar um modelo do zero?

Não. Treinar um modelo do zero exige uma quantidade enorme de dados, computadores muito poderosos e semanas ou até meses. O Fine-tuning parte de um modelo base pré-treinado que já entende idioma, gramática, fatos e raciocínio geral, e apenas o treina um pouco mais com os nossos próprios exemplos. Isso o torna muito mais barato.

### Devemos fazer fine-tuning em um modelo apenas para dar a ele alguns fatos novos?

Não. Se só precisamos fornecer alguns fatos para o modelo ler, um método mais simples, como colocar a informação diretamente no prompt, muitas vezes já é suficiente. Devemos fazer fine-tuning quando queremos mudar o comportamento do modelo — como seu estilo, tom ou formato — e não apenas alimentá-lo com fatos.

### O fine-tuning faz o modelo esquecer o que ele já sabia?

Parcialmente. O modelo mantém a maior parte de suas habilidades gerais, mas algumas habilidades antigas podem ficar um pouco enferrujadas, porque todo o treinamento recente foi voltado para a nossa tarefa específica. É como um cozinheiro que treina apenas receitas italianas por um tempo. Precisamos manter isso em mente ao fazer fine-tuning.

### Precisamos de muitos dados para fazer fine-tuning em um modelo?

Não. A qualidade dos dados importa mais do que o volume. Um pequeno conjunto de exemplos limpos e corretos supera um grande conjunto de exemplos bagunçados. Os exemplos também devem ser consistentes, pois sinais contraditórios confundem o modelo.

### Como saber se um modelo com fine-tuning realmente aprendeu a tarefa?

Nós o testamos em novos exemplos que ele nunca viu durante o treinamento. Isso nos mostra se o modelo realmente aprendeu a tarefa ou se apenas memorizou os dados de treino. Devemos sempre realizar essa verificação após o fine-tuning.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-fine-tuning-work).
