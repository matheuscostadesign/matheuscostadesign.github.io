---
title: "Prefix Tuning: como funciona o ajuste de prefixos contínuos em LLMs"
description: "O Prefix Tuning mantém um LLM congelado e treina só um pequeno conjunto de números extras, o prefixo, para adaptar o modelo a novas tarefas com baixo custo."
slug: prefix-tuning-como-funciona
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/how-does-prefix-tuning-work.webp
imageCaption: "Diagrama conceitual ilustrando o funcionamento do Prefix Tuning em camadas de atenção de grandes modelos de linguagem"
comments: true
---

Prefix Tuning é um método em que mantemos todo o grande modelo de linguagem (LLM) congelado e treinamos apenas um pequeno conjunto de números extras, chamado de prefixo, que cada camada do modelo consulta enquanto trabalha.

Neste artigo, vamos aprender sobre o Prefix Tuning, uma forma barata de adaptar um grande modelo de linguagem para uma nova tarefa sem alterar o modelo em si. Ele economiza memória, reduz custos e permite que um único modelo grande atenda a várias tarefas diferentes ao mesmo tempo. Também vamos ver por que o full fine-tuning é tão caro, como o prefixo é adicionado e treinado sem modificar o modelo, como o Prefix Tuning se diferencia do full fine-tuning e do prompt tuning e quando usar cada abordagem de acordo com o caso de uso, onde ele apresenta limitações, como se compara ao LoRA e onde é aplicado no mundo real.

Vamos cobrir os seguintes tópicos:

- O que é um grande modelo de linguagem?
- O problema: por que o full fine-tuning é caro
- O que é Prefix Tuning?
- Prefix Tuning = Prefixo + Tuning
- Como o Prefix Tuning funciona?
- O prefixo não é feito de palavras reais
- Onde o prefixo é adicionado
- Como o prefixo é treinado
- Quão pequeno o prefixo realmente é?
- Um exemplo simples de código
- Prefix Tuning vs Full Fine-Tuning
- Prefix Tuning vs Prompt Tuning
- Vantagens do Prefix Tuning
- Limitações do Prefix Tuning
- Onde o Prefix Tuning é usado

## O que é um grande modelo de linguagem?

Antes de mergulhar no Prefix Tuning, precisamos entender o que é um grande modelo de linguagem.

Um **grande modelo de linguagem**, também chamado de **LLM** (*Large Language Model*), é um modelo de IA que leu uma quantidade gigantesca de texto e aprendeu a prever a próxima palavra.

Em termos simples, é um sistema que compreende e escreve linguagem humana. Ferramentas como ChatGPT, Claude e Gemini são todas construídas sobre grandes modelos de linguagem.

O modelo aprendeu suas habilidades ajustando bilhões de números internos. Chamamos esses números de **parâmetros**, ou **pesos**. Esses números formam o cérebro do modelo. Eles guardam tudo o que o modelo sabe.

Portanto, guarde esta ideia central: um grande modelo de linguagem é apenas uma coleção gigantesca de números que, juntos, sabem lidar com linguagem. Mantenha essa imagem de "coleção gigantesca de números" em mente, pois ela vai nos ajudar na próxima seção.

## O problema: por que o full fine-tuning é caro

Agora, vamos entender o problema que o Prefix Tuning resolve.

Suponha que temos um modelo grande e queremos que ele fique muito bom em uma tarefa específica. Por exemplo, queremos que ele escreva respostas educadas de atendimento ao cliente. O modelo já domina linguagem geral, mas queremos especializá-lo.

Uma das formas de fazer isso é chamada de **[fine-tuning](/blog/como-funciona-fine-tuning-llms)**.

**Fine-tuning significa pegar o modelo já treinado e continuar treinando-o na nossa própria tarefa, para que seus parâmetros sejam atualizados para essa tarefa.**

Em palavras simples, continuamos ensinando o modelo com os nossos próprios exemplos até que ele fique bom no que precisamos.

Mas há um porém. Quando fazemos **full fine-tuning** (ajuste fino completo), alteramos cada um dos parâmetros do modelo. Um modelo moderno pode ter bilhões de parâmetros. Alterar todos eles exige máquinas poderosas, muito tempo e muito dinheiro.

E existe um problema ainda maior. Suponha que temos dez tarefas diferentes. Com full fine-tuning, acabamos com dez cópias completas do modelo, uma para cada tarefa. Cada cópia é enorme.

Vamos visualizar esse problema abaixo:

```text
            Full Fine-Tuning

   tarefa 1  --->  [ cópia completa do modelo 1 ]   (bilhões de números)
   tarefa 2  --->  [ cópia completa do modelo 2 ]   (bilhões de números)
   tarefa 3  --->  [ cópia completa do modelo 3 ]   (bilhões de números)

   dez tarefas = dez cópias gigantes = enorme armazenamento e custo
```

Aqui podemos ver que cada nova tarefa nos obriga a armazenar mais uma cópia gigante do modelo. Isso não escala. É lento, caro e gera desperdício.

É aí que entra o Prefix Tuning para resolver o problema.

## O que é Prefix Tuning?

**Prefix Tuning é um método em que mantemos todo o grande modelo de linguagem congelado e treinamos apenas um pequeno conjunto de números extras, chamado de prefixo, que cada camada do modelo consulta enquanto processa o texto.**

Em palavras simples, não tocamos no modelo grande de jeito nenhum. Apenas aprendemos um pequeno complemento para cada tarefa.

Vale deixar uma coisa muito clara logo de início, porque é aqui que a maioria das explicações erra. O prefixo não é um texto que colamos na frente da nossa frase. Ele sequer faz parte da nossa entrada textual. Ele é um bloco de números que entregamos para a engrenagem interna do modelo, em cada uma das camadas. Vamos ver exatamente onde ele entra e como funciona daqui a pouco.

A palavra **congelado** (*frozen*) é importante aqui. Congelado significa que não alteramos os números do modelo de forma alguma. Eles permanecem exatamente como estavam. Nós os travamos.

Assim, em vez de treinar bilhões de números, treinamos uma fração minúscula deles, muitas vezes bem abaixo de um por cento. O modelo grande permanece igual e é compartilhado entre todas as tarefas. Apenas o pequeno prefixo muda de uma tarefa para outra.

É por isso que o Prefix Tuning pertence a uma família de métodos chamada **Parameter-Efficient Fine-Tuning**, frequentemente abreviada como **PEFT** (Fine-Tuning Eficiente em Parâmetros). O nome significa simplesmente que obtemos o benefício do fine-tuning treinando apenas uma quantidade muito pequena de parâmetros.

## Prefix Tuning = Prefixo + Tuning

Vamos decompor o termo para entendê-lo melhor.

> Prefix Tuning = Prefixo + Tuning

**Prefixo** (*Prefix*) significa algo que colocamos no início, à frente de outra coisa. Por exemplo, na palavra "reescrever", a parte "re" é um prefixo adicionado à frente de "escrever".

**Tuning** significa ajustar algo aos poucos até que funcione bem, exatamente como afinar um violão até que o som fique certo.

Portanto, Prefix Tuning significa adicionar uma pequena peça à frente do material que cada camada do modelo consulta e ajustar apenas essa peça até que o modelo execute bem a nossa tarefa.

O modelo grande nunca é ajustado. Apenas o prefixo é ajustado. Essa é toda a ideia resumida em uma linha.

Agora que temos a imagem mental correta, vamos ver como isso realmente funciona dentro do modelo.

## Como o Prefix Tuning funciona?

Vamos entender o fluxo passo a passo.

**Passo 1:** Congelamos todo o grande modelo de linguagem. Nenhum de seus bilhões de números mudará durante o treinamento.

**Passo 2:** Criamos um pequeno conjunto de novos números. Esse pequeno conjunto é o **prefixo**. Não o colocamos no nosso texto. Nós o entregamos à engrenagem interna do modelo, e fazemos isso em todas as camadas.

**Passo 3:** Enquanto o modelo processa o nosso texto real, cada camada também consulta o prefixo que está posicionado ao lado dele. O prefixo direciona a saída do modelo para a nossa tarefa.

**Passo 4:** Treinamos apenas o prefixo com os exemplos da nossa tarefa, enquanto o modelo grande permanece congelado.

Vamos visualizar toda a ideia abaixo:

```text
            Prefix Tuning

                  [ modelo grande congelado ]   <- nunca muda, compartilhado por todas as tarefas
                          ^
                          |
   tarefa 1  --->  [ prefixo 1 ]  (alguns poucos números)
   tarefa 2  --->  [ prefixo 2 ]  (alguns poucos números)
   tarefa 3  --->  [ prefixo 3 ]  (alguns poucos números)

   um modelo gigante compartilhado + um pequeno prefixo por tarefa
```

Aqui podemos ver o grande ganho. Armazenamos o modelo gigante apenas uma vez. Para cada nova tarefa, adicionamos apenas um pequeno prefixo. Dez tarefas não significam mais dez cópias gigantes. Elas significam um modelo gigante mais dez pequenos prefixos.

É assim que o Prefix Tuning economiza tanto armazenamento e custo.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com dedicação você pode migrar para estas funções:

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

## O prefixo não é feito de palavras reais

Quando pensamos em um prefixo, imaginamos palavras como "Por favor, escreva uma resposta educada:". Mas o prefixo no Prefix Tuning **não** é feito de palavras reais. Ele é feito de números puros.

Para entender isso, precisamos saber um pequeno detalhe sobre como um modelo lê texto. Um modelo não entende letras diretamente. Primeiro, ele transforma cada palavra em uma lista de números. Essa lista de números que representa uma palavra é chamada de **[embedding](/blog/o-que-sao-embeddings)**.

Portanto, o texto real primeiro vira embeddings, e só depois o modelo o processa. Podemos visualizar isso assim:

```text
   palavras reais   ->   embeddings (números)   ->   modelo processa

   "resposta educada"  ->  [ 0.2  0.8  ... ]
                           [ 0.5  0.1  ... ]
```

Aqui podemos ver que até palavras normais se tornam números antes de o modelo usá-las.

Já o prefixo pula completamente a etapa das palavras. Ele é um bloco de números livres com os quais o modelo pode trabalhar diretamente, mas que não correspondem a nenhuma palavra real. Chamamos esses elementos de **tokens virtuais** (*virtual tokens*), porque eles atuam como posições extras que as palavras reais podem consultar, mas não são tokens reais e nunca vêm do nosso texto.

Como palavras são limitadas, mas números livres não são, o modelo consegue aprender um prefixo que captura a tarefa muito melhor do que qualquer frase que pudéssemos escrever manualmente. Deixamos o treinamento descobrir os números certos para a tarefa, sem precisarmos ficar adivinhando as palavras ideais.

Portanto, lembre-se disto: o prefixo é um pequeno bloco de números treináveis, não uma frase humana. Na próxima seção, vamos ver exatamente em quais números dentro do modelo ele se transforma.

## Onde o prefixo é adicionado

Agora vamos descer um nível mais fundo, porque é isso que torna o Prefix Tuning especial em comparação com métodos mais simples.

Um grande modelo de linguagem é construído a partir de muitas camadas empilhadas. Cada camada processa o texto e passa o resultado para a camada seguinte. Temos um artigo detalhado sobre [como funciona a arquitetura Transformer](/blog/arquitetura-transformer-como-funciona) que explica como essa pilha é montada. Dentro de cada camada, existe uma parte importante chamada **[atenção](/blog/self-attention-em-transformers)** (*attention*), que é como o modelo decide em quais palavras focar.

Para entender onde o prefixo entra, primeiro precisamos entender como a atenção funciona, em palavras simples. Dentro da atenção, cada posição produz três coisas:

- A **query** (consulta) é o que essa posição está procurando. Pense nela como a pergunta que essa palavra está fazendo.
- A **key** (chave) é um rótulo que diz sobre o que é essa posição. Pense nela como uma placa de sinalização.
- O **value** (valor) é a informação real que essa posição entrega para quem olhar para ela.

O funcionamento da atenção é simples. Cada palavra pega sua query, compara com todas as keys e decide quais lugares valem a pena consultar. Depois, ela coleta os values desses lugares. Ou seja, as queries fazem as perguntas, e as keys e os values fornecem as respostas. Temos um artigo detalhado sobre [a matemática por trás da Atenção — Q, K e V](https://outcomeschool.com/blog/math-behind-attention-qkv) que cobre isso com um exemplo numérico passo a passo.

Agora, aqui está o coração do Prefix Tuning.

**O prefixo não pergunta nada. Ele apenas responde. Em cada camada, o prefixo fornece keys extras e values extras, e nada mais. Todas as queries continuam vindo das nossas palavras reais.**

Assim, as palavras reais continuam fazendo suas próprias perguntas exatamente como antes. Nós simplesmente damos a elas alguns lugares extras para consultar, e esses lugares extras são justamente os que treinamos.

Vamos visualizar uma camada abaixo:

```text
              uma camada congelada

   palavras reais  ---->  queries        (as perguntas)
                   ---->  keys, values   (as respostas habituais)

   prefixo treinado -->   keys extras, values extras

                a atenção consulta
                   [ keys do prefixo + keys reais ]
                   [ values do prefixo + values reais ]
                            |
                            v
                    saída desta camada
```

Aqui podemos ver toda a ideia em um único diagrama. O prefixo nunca se torna uma palavra e nunca faz uma pergunta. Ele fica discretamente no lado das respostas da atenção, oferecendo lugares extras para as palavras reais consultarem.

E fazemos isso em todas as camadas, não apenas na entrada. Cada camada tem suas próprias keys e values de prefixo separados. Eles não são gerados passando um único prefixo da Camada 1 para a Camada 2. Cada camada recebe seu próprio bloco treinado.

Vamos visualizar a pilha completa abaixo:

```text
   Camada 1   [ keys/values do prefixo ]  +  palavras reais  ->  atenção
   Camada 2   [ keys/values do prefixo ]  +  palavras reais  ->  atenção
   Camada 3   [ keys/values do prefixo ]  +  palavras reais  ->  atenção
```

Como o prefixo está presente em todas as camadas, ele direciona o comportamento do modelo de forma constante do começo ao fim. Esse é um dos grandes motivos pelos quais o Prefix Tuning funciona tão bem mesmo treinando tão poucos números.

E como o prefixo vive no lado de keys e values da atenção, vale a pena saber como o modelo já manipula keys e values enquanto gera texto. Temos um artigo detalhado sobre [KV Cache em LLMs](/blog/kv-cache-em-llms) que explica isso passo a passo.

Agora, um pequeno detalhe que importa quando formos contar os números mais adiante. Como cada token virtual fornece uma key e um value, e nenhuma query, um token virtual não é uma lista de números por camada. Ele é exatamente duas listas de números por camada.

```text
   um token virtual, dentro de uma camada

        [ parte key   ]   <- ajuda as palavras reais a decidirem olhar aqui
        [ parte value ]   <- a informação que elas coletam
        ( sem parte query, pois o prefixo nunca pergunta )
```

Aqui podemos ver por que vamos multiplicar por 2 quando fizermos as contas. Guarde isso em mente, pois vamos usar já na próxima seção.

**Nota:** Mesmo com um prefixo em todas as camadas, o número total de parâmetros treinados ainda é minúsculo comparado ao modelo completo. Estamos adicionando pequenos blocos, não camadas inteiras.

Para aprender LLM Internals, Matrizes Q, K e V, Mecanismo de Atenção, Self-Attention e Multi-Head Attention, Arquitetura Transformer e KV Cache, e construir um Grande Modelo de Linguagem (LLM) do zero, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Como o prefixo é treinado

Agora, a pergunta é: como encontramos os números certos para o prefixo? A resposta é que nós os aprendemos, da mesma forma que um modelo aprende qualquer coisa.

Vamos entender o loop de treinamento passo a passo.

**Passo 1:** Começamos com um prefixo preenchido com números aleatórios. Nesse ponto, o prefixo é inútil e as respostas do modelo para a nossa tarefa são, em sua maioria, ruins.

**Passo 2:** Pegamos um exemplo de treinamento, passamos pelo modelo congelado com o prefixo fornecendo suas keys e values extras em cada camada, e o modelo produz uma resposta.

**Passo 3:** Comparamos a resposta do modelo com a resposta correta. A diferença entre elas é chamada de **[loss](https://outcomeschool.com/blog/math-behind-cross-entropy-loss)** (perda), que simplesmente mede o quão errada a resposta foi. Uma loss alta significa muito errado. Uma loss baixa significa quase correto.

**Passo 4:** Ajustamos apenas os números do prefixo um pouquinho para reduzir a loss. O modelo grande está congelado, então nunca é tocado. Apenas o prefixo aprende.

**Passo 5:** Repetimos isso muitas vezes com muitos exemplos. A cada rodada, a loss diminui um pouco mais e o prefixo fica um pouco melhor.

Vamos visualizar o loop de treinamento abaixo:

```text
   fornecer k/v do prefixo -> executar modelo congelado -> medir loss -> ajustar APENAS o prefixo -> repetir
                                        |
                               (modelo congelado)
```

Aqui podemos ver que todo o aprendizado acontece dentro do pequeno prefixo. O modelo gigante apenas fica congelado fazendo seu trabalho de sempre. Aos poucos, o prefixo aleatório se transforma em uma poderosa instrução de tarefa feita de números.

**Nota:** Na prática, ajustar os números do prefixo diretamente assim pode ser instável, o que significa que o treinamento não converge bem. Por isso, o artigo original usa um truque de **reparametrização** (*reparameterization*) para tornar o treinamento estável. Reparametrização significa simplesmente gerar os mesmos números de uma forma diferente em vez de aprendê-los diretamente. Nesse caso, treina-se um bloco menor de números, passa-se esse bloco por uma pequena rede para produzir as keys e values reais do prefixo e, quando o treinamento termina, descarta-se essa pequena rede e mantém-se apenas o prefixo final. Na biblioteca `peft`, esse truque é a opção `prefix_projection`, que vem desativada por padrão. Um ponto de atenção aqui: quando ativamos essa opção, a contagem de parâmetros treináveis exibida durante o treinamento é muito maior do que o prefixo que salvamos no final, porque essa rede temporária também entra na conta.

É assim que o prefixo é treinado.

Agora, vamos voltar ao tema.

## Quão pequeno o prefixo realmente é?

Agora vamos colocar alguns números nisso, apenas para fins de entendimento, para que possamos sentir o tamanho da economia.

Suponha que nosso modelo grande tenha cerca de 1,3 bilhão de parâmetros, com um *hidden size* de 2048 e 24 camadas.

Dois desses termos merecem uma explicação rápida antes de continuarmos.

O **hidden size** (tamanho oculto) é simplesmente quantos números o modelo usa para representar uma posição internamente. Aqui é 2048, então cada posição é uma lista de 2048 números. As **camadas** (*layers*) são os passos empilhados pelos quais o texto passa, e aqui existem 24 delas.

Com full fine-tuning, treinaríamos todos os 1,3 bilhão de parâmetros.

Agora vamos contar o prefixo. Suponha que usamos 20 tokens virtuais e adicionamos o prefixo em todas as camadas. E, como aprendemos logo acima, cada token virtual carrega duas listas em cada camada: uma para a key e outra para o value.

**Nota:** Para este cálculo, estamos assumindo que o prefixo armazena diretamente os números de key e value para cada camada. Essa é a forma mais simples de configurar e é o padrão. Algumas configurações geram esses mesmos números de key e value de forma diferente e, nesses casos, a contagem durante o treinamento sai diferente. A configuração `prefix_projection` que vimos acima é exatamente um desses casos.

Vamos calcular passo a passo.

**Passo 1:** Números em uma lista = 2048, que é o hidden size do modelo.

**Passo 2:** Números para um token virtual em uma camada = 2 * 2048 = 4.096, porque precisamos de uma parte key e uma parte value.

**Passo 3:** Números para 20 tokens em uma camada = 20 * 4.096 = 81.920.

**Passo 4:** Números ao longo de todas as 24 camadas = 81.920 * 24 = 1.966.080.

Ou seja, treinamos cerca de 1.966.080 números. Vamos comparar isso com o modelo completo:

```text
   Full fine-tuning  :  1.300.000.000 números treinados
   Prefix Tuning     :      1.966.080 números treinados

   isso representa cerca de 0,15% do modelo completo
```

Aqui podemos ver que o Prefix Tuning treina apenas uma fração minúscula do modelo. Os outros 99,85% permanecem congelados e compartilhados. É exatamente por isso que o Prefix Tuning é tão barato e tão fácil de armazenar.

## Um exemplo simples de código

Agora vamos ver como isso é simples em código. Vamos usar a popular biblioteca `peft` da Hugging Face junto com a biblioteca `transformers`. O código fica assim:

```python
from transformers import AutoModelForCausalLM
from peft import PrefixTuningConfig, get_peft_model

model = AutoModelForCausalLM.from_pretrained("gpt2")

config = PrefixTuningConfig(
    task_type="CAUSAL_LM",
    num_virtual_tokens=20
)

model = get_peft_model(model, config)

model.print_trainable_parameters()
```

Aqui fizemos algumas operações simples, e vou explicar cada parte:

- `AutoModelForCausalLM.from_pretrained("gpt2")` carrega um grande modelo de linguagem pré-treinado. Esse é o modelo grande que vamos manter congelado.
- `PrefixTuningConfig(...)` configura o Prefix Tuning, onde `num_virtual_tokens=20` significa que nosso prefixo é composto por 20 tokens virtuais treináveis.
- `get_peft_model(model, config)` envolve o modelo para que apenas o prefixo seja treinável e o modelo grande permaneça congelado.
- `model.print_trainable_parameters()` imprime quantos números estamos realmente treinando.

Quando executamos esse código, ele exibe o seguinte:

```text
trainable params: 368,640 || all params: 124,808,448 || trainable%: 0.2954
```

Aqui podemos ver os números reais para o `gpt2`. De cerca de 124 milhões de parâmetros, estamos treinando apenas 368.640 deles, o que dá aproximadamente 0,3%. O restante fica congelado.

E repare que esse número não é nenhum mistério. O modelo `gpt2` tem 12 camadas e um hidden size de 768, então a nossa fórmula da seção anterior nos dá `20 * 2 * 768 * 12 = 368.640`, que é exatamente o valor que a biblioteca exibiu. Bate perfeitamente.

Assim, em apenas algumas linhas, temos um modelo que aprende uma nova tarefa treinando somente um pequeno prefixo.

## Prefix Tuning vs Full Fine-Tuning

Agora que aprendemos sobre o Prefix Tuning, é hora de compará-lo com o full fine-tuning, para sabermos quando usar cada um.

No full fine-tuning, alteramos cada parâmetro do modelo e armazenamos uma cópia completa para cada tarefa. No Prefix Tuning, congelamos o modelo e treinamos apenas um pequeno prefixo por tarefa.

Vamos organizar as diferenças entre Full Fine-Tuning e Prefix Tuning em uma tabela para facilitar o entendimento e ajudar você a decidir qual usar de acordo com o seu caso de uso:

| Característica | Full Fine-Tuning | Prefix Tuning |
| --- | --- | --- |
| O que muda | Todos os parâmetros do modelo | Apenas o pequeno prefixo |
| Armazenamento por tarefa | Uma cópia gigante completa | Um pequeno prefixo |
| Custo de treinamento | Muito alto | Muito baixo |
| Melhor acurácia | Mais alta, é onde ele vence | Próxima, mas geralmente um pouco atrás |
| Troca de tarefas | Carregar um modelo inteiro novo | Apenas trocar o prefixo |
| Risco de esquecimento | Mais alto, o modelo pode perder habilidades antigas | Mais baixo, o modelo base permanece intacto |

Aqui podemos ver que o Prefix Tuning é muito mais barato e muito mais flexível para atender diversas tarefas. O full fine-tuning ainda consegue extrair a maior acurácia possível em uma única tarefa quando temos muitos dados e poder computacional, mas para a maioria dos casos de uso reais, o Prefix Tuning entrega quase todo o benefício por uma pequena fração do custo.

**Fique atualizado:** Inscreva-se na [newsletter](https://outcomeschool.substack.com/subscribe) da Outcome School para receber os artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Prefix Tuning vs Prompt Tuning

Existe outro método muito próximo chamado **Prompt Tuning**, de Lester et al., 2021, e as pessoas costumam confundir os dois. Vamos esclarecer essa diferença.

No **Prompt Tuning**, também adicionamos um bloco de números treináveis, mas nós o adicionamos à entrada do modelo, logo no início, antes da primeira camada. Esses números então fluem pelo modelo como qualquer outra entrada. As camadas internas não recebem nada extra próprio.

No **Prefix Tuning**, não tocamos na entrada. Injetamos keys e values treinados diretamente na atenção de cada camada, ao longo de todo o modelo.

Vamos visualizar a diferença abaixo:

```text
   Prompt Tuning                        Prefix Tuning

   [ prefixo ] + palavras reais         Camada 1   [ keys/values do prefixo ] + palavras reais
         |                              Camada 2   [ keys/values do prefixo ] + palavras reais
      Camada 1                          Camada 3   [ keys/values do prefixo ] + palavras reais
      Camada 2
      Camada 3

   (adicionado uma vez, na entrada)     (injetado na atenção em todas as camadas)
```

Aqui podemos ver que o Prefix Tuning direciona o modelo em todas as camadas, enquanto o Prompt Tuning o direciona apenas uma vez na entrada. Por conta disso, o Prefix Tuning costuma ter desempenho melhor, especialmente quando a tarefa é difícil.

Vamos colocar números nessa diferença usando o mesmo modelo de antes, com hidden size de 2048 e 24 camadas. O Prompt Tuning adiciona o bloco apenas uma vez, na entrada, então não há parte key e parte value por camada para pagar. Ele treina `20 * 2048 = 40.960` números. Já o Prefix Tuning treina `1.966.080` números. Ou seja, o Prompt Tuning treina cerca de 48 vezes menos parâmetros.

Aqui o trade-off fica bem claro. O Prompt Tuning é ainda mais simples e muito menor, o que pode torná-lo uma boa escolha para modelos muito grandes em tarefas mais fáceis. O Prefix Tuning custa mais, mas direciona o modelo com muito mais força. Escolhemos entre eles com base no nosso caso de uso.

Se você quiser se aprofundar em Fine-tuning, Parameter-Efficient Fine-Tuning (PEFT), Low-Rank Adaptation (LoRA) e QLoRA, há um programa completo sobre o tema no [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Vantagens do Prefix Tuning

Agora, vamos resumir rapidamente por que o Prefix Tuning é tão útil:

- **Muito barato para treinar:** Treinamos apenas um pequeno prefixo, então não precisamos manter [gradientes](/blog/gradiente-descendente-como-funciona) nem o estado do otimizador para bilhões de parâmetros congelados, o que economiza muita memória.
- **Armazenamento minúsculo por tarefa:** Cada tarefa precisa apenas de um pequeno prefixo, e não de uma cópia completa do modelo.
- **Um modelo, várias tarefas:** Mantemos um único modelo congelado compartilhado e simplesmente trocamos o prefixo para alternar entre tarefas instantaneamente.
- **Menor risco de [esquecimento](/blog/continual-learning-esquecimento-catastrofico):** Como o modelo base permanece congelado, seus parâmetros originais são preservados exatamente como eram. O prefixo ainda pode alterar a forma como o modelo se comporta, mas as habilidades gerais de linguagem gravadas nos pesos nunca são sobrescritas.
- **Fácil de colocar em produção:** Podemos servir várias tarefas a partir de um único modelo carregado uma só vez, economizando bastante memória em produção.

**Nota:** Vamos ser precisos sobre esse primeiro ponto, porque é fácil tirar conclusões exageradas a partir dele. O modelo ainda executa um *forward pass* e um *backward pass* completos em cada passo, porque o sinal de aprendizado precisa percorrer de volta todas as camadas até chegar ao prefixo. Portanto, a economia é principalmente em memória e armazenamento, e não em velocidade bruta.

## Limitações do Prefix Tuning

Agora vamos ser honestos sobre o outro lado, porque nenhum método é perfeito:

- **Adiciona trabalho a cada etapa de atenção:** O prefixo acrescenta keys e values extras em todas as camadas, fazendo com que a atenção precise olhar para uma lista mais longa em cada passo. Isso custa computação extra e memória extra, e quanto mais longo o prefixo, maior o custo. O quanto isso consome do tamanho máximo de texto que podemos enviar ao modelo depende da implementação e do modelo em questão, então é algo que devemos verificar no nosso próprio ambiente em vez de presumir.
- **Um prefixo mais longo nem sempre é melhor:** É fácil achar que adicionar mais tokens virtuais vai continuar melhorando o resultado indefinidamente. Não vai. A qualidade melhora até certo ponto e, depois disso, um prefixo maior começa a piorar o desempenho. Portanto, o comprimento do prefixo é mais um hiperparâmetro que precisamos ajustar testando diferentes valores. Para dar um ponto de partida, o artigo original encontrou o ponto ideal em torno de 10 tokens virtuais para transformar tabelas em frases, e em torno de 200 para sumarização. Logo, quanto mais difícil a tarefa, mais longo tende a ser o prefixo necessário.
- **É mais difícil de treinar do que o LoRA:** Como vimos antes, os números do prefixo não estabilizam com facilidade, motivo pelo qual o artigo original precisou daquele truque extra de reparametrização durante o treinamento. O **[LoRA](/blog/lora-low-rank-adaptation-llms)**, outro método de Parameter-Efficient Fine-Tuning, treina de forma mais suave, e seus pesos aprendidos podem ser mesclados (*merged*) de volta ao modelo, de modo que nenhum custo extra é carregado na hora da inferência. Esse é um dos motivos pelos quais o LoRA se tornou uma escolha prática muito mais comum para Parameter-Efficient Fine-Tuning do que o Prefix Tuning.

Então, quando ainda escolhemos o Prefix Tuning? Ele é uma boa opção quando queremos que o direcionamento aconteça em todas as camadas e quando o custo extra na atenção é aceitável para o comprimento do nosso prefixo e o tamanho da nossa entrada. Para tarefas rotineiras de adaptação, o LoRA geralmente é a primeira opção mais simples de testar.

## Onde o Prefix Tuning é usado

Agora vamos ver onde o Prefix Tuning é utilizado no mundo real:

- **Muitas tarefas, um modelo:** Uma empresa que precisa de sumarização, tradução e respostas de suporte pode atender todas essas demandas a partir de um único modelo congelado com três pequenos prefixos.
- **Hardware limitado:** Equipes sem máquinas caras ainda conseguem adaptar um modelo grande, pois a memória necessária para treinar um pequeno prefixo é muito menor.
- **Experimentos rápidos:** Pesquisadores podem testar uma nova tarefa sem precisar montar uma rodada completa de full fine-tuning, já que apenas um pequeno prefixo precisa ser treinado e salvo.
- **Personalização:** Um pequeno prefixo separado pode adaptar o mesmo modelo para um estilo de escrita ou domínio diferente para cada cliente.

Agora sabemos onde podemos aplicar o Prefix Tuning.

Isso resume tudo sobre o Prefix Tuning.

Com isso, entendemos o que é o Prefix Tuning, por que precisamos dele, como ele funciona passo a passo treinando apenas um pequeno prefixo sobre um modelo congelado, quais são suas limitações e onde ele é usado no mundo real.

## Perguntas Frequentes

### Devemos usar Prefix Tuning ou LoRA?

Para tarefas rotineiras de adaptação, o LoRA geralmente é a primeira opção mais fácil de testar. O LoRA treina de forma mais suave e seus pesos aprendidos podem ser mesclados de volta ao modelo, de modo que nada extra é carregado no momento de gerar respostas. O Prefix Tuning é uma boa opção quando queremos direcionamento em todas as camadas e o custo extra de atenção é aceitável.

### O Prefix Tuning deixa o treinamento mais rápido?

Não muito. O modelo ainda executa um *forward pass* e um *backward pass* completos em cada etapa, porque o sinal de aprendizado precisa viajar de volta por todas as camadas até alcançar o prefixo. Portanto, a economia ocorre principalmente em memória e armazenamento, e não em velocidade bruta.

### Quantos tokens virtuais o prefixo deve ter?

Não existe um único número correto, então precisamos ajustá-lo testando diferentes valores. A qualidade melhora até certo ponto e, depois disso, um prefixo mais longo começa a piorar o resultado. O artigo original encontrou o ponto ideal em torno de 10 tokens virtuais para converter tabelas em frases e em torno de 200 para sumarização.

### Por que a contagem de parâmetros treináveis parece maior quando `prefix_projection` está ativado?

Porque a rede temporária também entra na contagem. Com `prefix_projection`, um bloco menor de números passa por uma pequena rede para produzir as keys e values do prefixo. Essa rede é usada apenas durante o treinamento e descartada depois, portanto o prefixo que salvamos ao final é muito menor do que a contagem de parâmetros treináveis exibida durante o treino.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/how-does-prefix-tuning-work).
