---
title: "DPO (Direct Preference Optimization): alinhamento de LLMs sem modelo de recompensa"
description: "Direct Preference Optimization (DPO) treina um LLM diretamente com dados de preferência humana, dispensando modelo de recompensa separado e aprendizado por reforço."
slug: direct-preference-optimization-dpo
author: Matheus Costa
categories: "Fine-Tuning"
image: /assets/images/posts/2026/12/fde/direct-preference-optimization-dpo.webp
imageCaption: "Arquitetura de alinhamento com Direct Preference Optimization (DPO) usando dados de preferência humana diretamente."
comments: true
---

Direct Preference Optimization (DPO) é um método para treinar um Large Language Model diretamente com dados de preferência humana, sem usar um modelo de recompensa separado e sem usar aprendizado por reforço.

Neste artigo, vamos aprender sobre Direct Preference Optimization (DPO). Também veremos como o DPO funciona passo a passo e como ele se diferencia do RLHF (PPO).

Vamos abordar os seguintes tópicos:

- O que é RLHF e por que precisamos dele?
- O problema com o RLHF.
- O que é Direct Preference Optimization (DPO)?
- O que são dados de preferência?
- A ideia central por trás do DPO.
- A função de perda do DPO em palavras simples.
- Como o DPO funciona passo a passo.
- DPO vs RLHF (PPO).
- Vantagens do DPO.
- Desvantagens do DPO.

Antes de mergulhar no DPO, precisamos conhecer alguns conceitos básicos. Não se preocupe, vamos aprender cada um deles em detalhes.

## O que é RLHF e por que precisamos dele?

**RLHF** significa **[Reinforcement Learning from Human Feedback](/blog/rlhf-aprendizado-reforco-feedback-humano)** (Aprendizado por Reforço com Feedback Humano). É uma forma de treinar um Large Language Model para que suas respostas correspondam ao que os humanos realmente preferem.

Digamos que temos um Large Language Model que já foi treinado em uma quantidade gigantesca de texto. O modelo consegue gerar respostas para qualquer pergunta. Mas há um porém. As respostas nem sempre são úteis, seguras ou no tom que os humanos gostam.

Vamos ver um exemplo. Suponha que perguntemos ao modelo: "Como aprendo a programar?" O modelo pode dar uma resposta muito longa, seca e acadêmica. Porém, os humanos preferem uma resposta curta, amigável e passo a passo.

Portanto, precisamos de uma maneira de ensinar ao modelo o que os humanos preferem. É aqui que o RLHF entra em cena.

No RLHF, humanos analisam diferentes respostas do modelo e as classificam. Em seguida, um modelo separado chamado **[modelo de recompensa](https://outcomeschool.com/blog/reward-model)** (*reward model*) é treinado com essas classificações. Depois disso, um algoritmo como o **[PPO (Proximal Policy Optimization)](https://outcomeschool.com/blog/proximal-policy-optimization-ppo)** é usado para atualizar o Modelo de Linguagem para que ele gere respostas com pontuações mais altas. Durante essa atualização, também mantemos uma cópia congelada do Modelo de Linguagem original. Essa cópia congelada é chamada de **modelo de referência** (*reference model*) e atua como uma âncora de segurança para que o novo modelo não se afaste demais do que já sabia.

Essa receita completa vem do artigo InstructGPT da OpenAI, que por sua vez se baseou no artigo de 2017 [Deep RL from Human Preferences](https://outcomeschool.com/blog/decoding-deep-rl-from-human-preferences). Temos um artigo detalhado em [Decoding InstructGPT](https://outcomeschool.com/blog/decoding-instructgpt) que cobre esse pipeline de ponta a ponta.

Isso foi sobre o RLHF. Agora, vamos ver o problema dessa abordagem.

## O problema com o RLHF

O RLHF funciona, mas é complexo. Vamos ver por quê.

Primeiro, precisamos treinar um modelo de recompensa separado. Esse modelo de recompensa é outra rede neural que precisamos treinar, salvar e executar durante o treinamento.

Depois, precisamos rodar um algoritmo de [aprendizado por reforço](/blog/aprendizado-por-reforco-reinforcement-learning) como o PPO. O PPO não é fácil de usar. Ele exige ajustes cuidadosos. O treinamento pode se tornar instável. O modelo também pode começar a gerar textos estranhos se o modelo de recompensa não for perfeito.

Além disso, o PPO também precisa de um **modelo de valor** (*value model*), também chamado de **crítico** (*critic*). O modelo de valor prevê a recompensa esperada em cada etapa e ajuda o PPO a calcular a vantagem (*advantage*). O modelo de valor tem quase o mesmo tamanho do Modelo de Linguagem, o que significa que estamos treinando dois modelos muito grandes ao mesmo tempo. Isso torna todo o pipeline ainda mais caro.

Assim, o pipeline completo de RLHF tem muitas peças móveis: o modelo base, o modelo de recompensa, o modelo de referência, o modelo de valor e o algoritmo PPO. Cada parte pode falhar. Cada parte exige ajuste cuidadoso. E, além de tudo, todo o processo é lento e custoso.

Para exemplificar, suponha que estamos tentando assar um bolo. O RLHF é como assar um bolo usando dez máquinas diferentes, cada uma com sua própria configuração de temperatura. Se qualquer uma dessas máquinas falhar, o bolo inteiro estraga. Precisamos de um caminho mais simples.

Qual é a solução para esse problema? Resposta: **Direct Preference Optimization (DPO)**.

É aqui que o DPO entra em cena.

Para aprender RLHF e Aprendizado por Reforço, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## O que é Direct Preference Optimization (DPO)?

**Direct Preference Optimization** é um método para treinar um Large Language Model diretamente com dados de preferência humana, sem usar um modelo de recompensa separado e sem usar aprendizado por reforço.

Vamos decompor o nome:

**DPO = Direct + Preference + Optimization**

- **Direct (Direta)** significa que vamos direto para o treinamento do modelo nas preferências. Sem modelo de recompensa no meio.
- **Preference (Preferência)** é a escolha humana entre duas respostas, indicando qual delas é melhor.
- **Optimization (Otimização)** significa tornar o modelo melhor.

Portanto, o DPO é um método que melhora o Modelo de Linguagem usando diretamente preferências humanas, sem nenhuma etapa extra.

Em palavras simples, o DPO substitui todo o complexo pipeline de RLHF por uma única e simples etapa de treinamento. É como assar o bolo usando apenas um forno. Isso facilita muito a nossa vida.

**Planejando sua transição para IA?**

Independentemente da área de tecnologia em que você trabalha hoje, com esforço, você pode migrar para estas funções:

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

## O que são dados de preferência?

Antes de nos aprofundarmos, precisamos entender o que são dados de preferência.

**Dados de preferência** (*preference data*) são uma coleção de exemplos, em que cada exemplo tem três partes:

- Um **prompt**, ou seja, a pergunta ou instrução.
- Uma **resposta escolhida** (*chosen response*), ou seja, a resposta que os humanos preferiram.
- Uma **resposta rejeitada** (*rejected response*), ou seja, a resposta que os humanos não preferiram.

Vamos ver um exemplo.

```text
Prompt: Como aprendo a programar?

Resposta escolhida: Comece com uma linguagem como Python. Construa pequenos projetos todos os dias. Aos poucos, encare desafios maiores. Mantenha a consistência.

Resposta rejeitada: Programação é um campo vasto com muitas linguagens, frameworks, paradigmas e ferramentas que alguém precisa aprender ao longo de anos de estudo dedicado.
```

Aqui, podemos ver que os humanos preferiram a resposta escolhida porque ela é curta, amigável e apresenta passos claros. A resposta rejeitada é acadêmica demais e não muito útil.

Esse é o tipo de dado que o DPO utiliza. Fornecemos ao DPO muitos pares como esse, e o DPO ensina o modelo a gerar respostas que se parecem com as escolhidas e não com as rejeitadas.

Agora que entendemos os dados de preferência, é hora de aprender a ideia central por trás do DPO.

## A ideia central por trás do DPO

A ideia central por trás do DPO é muito inteligente.

No RLHF, primeiro treinamos um modelo de recompensa. O modelo de recompensa dá uma pontuação para qualquer resposta. Em seguida, usamos essa pontuação para treinar o Modelo de Linguagem.

Os autores do DPO perceberam algo importante. Eles notaram que o próprio Modelo de Linguagem pode atuar como seu próprio modelo de recompensa. Não precisamos de um modelo de recompensa separado de jeito nenhum.

Em palavras simples, as probabilidades que o Modelo de Linguagem atribui a diferentes respostas já nos dizem o quanto o modelo prefere cada resposta. Se usarmos essas probabilidades de forma inteligente, podemos treinar o modelo diretamente nos dados de preferência.

Assim, o DPO remove o modelo de recompensa da equação. O modelo é o seu próprio modelo de recompensa. O treinamento passa a ser uma única etapa.

Vamos ver um exemplo. Imagine pedir a um chef para preparar pratos melhores. Com o RLHF, primeiro contratamos um crítico gastronômico, treinamos o crítico para dar notas aos pratos e depois pedimos ao chef que cozinhe com base nas notas do crítico. Com o DPO, dizemos diretamente ao chef: este prato é melhor, este é pior, aprenda com estes exemplos. Não há crítico gastronômico no meio. O chef aprende diretamente com a comparação.

Agora, vamos ver como isso funciona para o nosso Modelo de Linguagem. Suponha que temos um Modelo de Linguagem. Para um determinado prompt, ele atribui uma probabilidade maior à resposta rejeitada do que à resposta escolhida. Isso significa que o modelo prefere a resposta rejeitada, o que está errado. O DPO atualizará o modelo para que a probabilidade da resposta escolhida aumente e a probabilidade da resposta rejeitada diminua. Após o treinamento, o modelo atribui uma probabilidade maior à resposta escolhida. Ou seja, o modelo agora concorda com as preferências humanas.

Dessa maneira, o DPO transforma o complexo problema de aprendizado por reforço em um problema simples de [aprendizado supervisionado](/blog/aprendizado-supervisionado-vs-nao-supervisionado). Problema resolvido.

## A função de perda do DPO em palavras simples

A função de perda do DPO parece assustadora na matemática, mas a ideia é simples. Vamos entendê-la em palavras claras.

A perda do DPO é a seguinte:

```text
Loss = -log( sigmoid( beta * ( log_ratio_chosen - log_ratio_rejected ) ) )
```

Aqui, utilizamos o seguinte:

- `log_ratio_chosen` é o logaritmo da razão entre a probabilidade do novo modelo e a probabilidade do modelo de referência para a resposta escolhida.
- `log_ratio_rejected` é o logaritmo da razão entre a probabilidade do novo modelo e a probabilidade do modelo de referência para a resposta rejeitada.
- `beta` é um número pequeno que controla o quanto temos permissão para nos afastar do modelo de referência. Um valor comum é 0,1.
- `sigmoid` é uma função que comprime qualquer número para um valor entre 0 e 1.
- O modelo de referência é o modelo original antes do treinamento. Mantemos uma cópia congelada dele.

Em palavras simples, o DPO diz o seguinte.

Queremos que o novo modelo atribua uma probabilidade maior à resposta escolhida do que à resposta rejeitada. Ao mesmo tempo, não queremos que o novo modelo se afaste demais do modelo de referência. O `beta` controla esse equilíbrio.

Se `beta` for pequeno, o novo modelo tem permissão para mudar bastante. Se `beta` for grande, o novo modelo é forçado a permanecer próximo do modelo de referência.

**Nota:** O modelo de referência é a âncora de segurança. Ele desempenha um papel semelhante ao do modelo de referência usado no RLHF com PPO. O novo modelo não pode se desviar demais dele nem esquecer o que já sabe.

Para facilitar o entendimento, vamos ver o que essa função de perda faz na prática. Se o novo modelo já prefere fortemente a resposta escolhida em relação à rejeitada, o valor dentro da `sigmoid` fica grande, a `sigmoid` fica próxima de 1 e a perda fica próxima de 0. Isso significa que o modelo está fazendo a coisa certa, então não há nada a aprender. Porém, se o novo modelo prefere a resposta rejeitada à escolhida, o valor dentro da `sigmoid` fica negativo, a `sigmoid` fica pequena e a perda fica grande. O modelo então se atualiza para corrigir isso.

É assim que o DPO treina o modelo. Trata-se de apenas uma função de perda, e nós a minimizamos como em qualquer tarefa normal de aprendizado supervisionado.

## Como o DPO funciona passo a passo

Agora, vamos ver como o DPO funciona passo a passo.

**Passo 1:** Comece com um [Modelo de Linguagem pré-treinado](/blog/pre-treinamento-llm-como-funciona). Esse modelo geralmente também já passou por [fine-tuning](/blog/como-funciona-fine-tuning-llms) em instruções. Também mantemos uma cópia congelada desse modelo. Essa cópia congelada é chamada de **modelo de referência**.

**Passo 2:** Colete dados de preferência. Cada exemplo tem um prompt, uma resposta escolhida e uma resposta rejeitada.

**Passo 3:** Para cada exemplo, calcule as probabilidades da resposta escolhida e da resposta rejeitada. Calcule essas probabilidades usando tanto o novo modelo quanto o modelo de referência.

**Passo 4:** Use a função de perda do DPO para calcular a perda. A perda é alta quando o novo modelo não prefere suficientemente a resposta escolhida em relação à resposta rejeitada, em comparação com o modelo de referência.

**Passo 5:** Atualize o novo modelo minimizando a perda. Isso é exatamente igual a qualquer passo normal de treinamento usando [gradiente descendente](/blog/gradiente-descendente-como-funciona), assim como treinamos qualquer outra rede neural.

**Passo 6:** Repita os Passos 3 a 5 para muitos exemplos e muitas [épocas (epochs)](/blog/epoch-batch-size-iteracao-machine-learning).

Feito isso, o modelo está treinado para seguir preferências humanas. Sem modelo de recompensa. Sem aprendizado por reforço. Apenas um único loop de treinamento simples.

Essa é a beleza do DPO. Ele pega um problema que costumava exigir toda uma infraestrutura de aprendizado por reforço e o resolve com uma única função de perda.

É assim que o DPO melhora o modelo de uma forma muito simples.

Se você quiser se aprofundar em Fine-tuning, Funções de Perda e Gradiente Descendente, confira nosso [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) na Outcome School.

## DPO vs RLHF (PPO)

Agora que aprendemos sobre o DPO, é hora de compará-lo com a abordagem RLHF.

Vamos tabular as diferenças entre DPO e RLHF (PPO) para facilitar o entendimento.

| Aspecto | DPO | RLHF (PPO) |
| --- | --- | --- |
| Modelo de recompensa | Não necessário | Necessário |
| Modelo de valor (crítico) | Não necessário | Necessário |
| Algoritmo | Aprendizado supervisionado | Aprendizado por reforço |
| Estabilidade do treinamento | Estável | Pode ser instável |
| Implementação | Simples | Complexa |
| Custo computacional | Menor | Maior |
| Ajuste de hiperparâmetros | Fácil | Difícil |
| Uso de memória | Menor | Maior |
| Desempenho | Competitivo em muitos casos | Forte, mas mais difícil de alcançar |

Em palavras simples, o DPO é mais simples, mais rápido e mais estável. O RLHF pode às vezes oferecer resultados melhores, mas exige muito mais esforço.

Dependendo do nosso caso de uso, se quisermos uma maneira simples e confiável de treinar com preferências, o DPO é a melhor escolha. Se tivermos recursos e precisarmos do melhor desempenho absoluto em tarefas complexas, o RLHF ainda é útil em certos cenários.

Ambos os métodos têm o seu lugar. Mas o DPO se tornou muito popular por causa da sua simplicidade.

**Fique atualizado:** Assine nossa [newsletter](https://outcomeschool.substack.com/subscribe) para receber nossos artigos mais recentes sobre IA e Machine Learning direto na sua caixa de entrada.

## Vantagens do DPO

- **Sem modelo de recompensa.** Não precisamos treinar um modelo de recompensa separado. Isso economiza tempo, poder computacional e memória.
- **Sem aprendizado por reforço.** O DPO usa aprendizado supervisionado simples. Não precisamos lidar com a complexidade do PPO.
- **Treinamento estável.** Como não há aprendizado por reforço, o treinamento é muito mais estável.
- **Simples de implementar.** A função de perda do DPO pode ser implementada em poucas linhas de código.
- **Menor custo computacional.** O DPO exige menos memória e menos computação do que o RLHF.
- **Desempenho competitivo.** Em muitos casos, o DPO iguala ou supera o RLHF em termos de qualidade final do modelo.

## Desvantagens do DPO

- **Exige dados em pares.** O DPO precisa de pares de preferência (escolhida e rejeitada). Coletar esses dados ainda exige esforço humano.
- **Limitado pela qualidade dos dados.** Se os dados de preferência forem ruidosos, o modelo pode aprender as preferências erradas.
- **Sensível a hiperparâmetros.** O valor de `beta` afeta o desempenho e precisa ser ajustado com cuidado.
- **Pode sofrer overfitting.** Como o DPO é aprendizado supervisionado, ele pode sofrer overfitting nos dados de preferência, especialmente em datasets pequenos.
- **Menos exploração.** O DPO não [explora novas respostas](https://outcomeschool.com/blog/exploration-vs-exploitation) como o aprendizado por reforço faz. Ele só aprende com os dados que fornecemos.
- **Precisa de um bom modelo inicial.** O DPO funciona melhor quando o modelo já passou por [fine-tuning em instruções](/blog/instruction-tuning-em-llms). Se o modelo inicial for fraco, o DPO não consegue corrigi-lo completamente.

## Conclusão

Agora entendemos o que é Direct Preference Optimization.

O DPO é um método simples e poderoso para treinar Large Language Models com preferências humanas. Ele elimina a necessidade de um modelo de recompensa separado e de aprendizado por reforço. O próprio Modelo de Linguagem atua como seu próprio modelo de recompensa. O treinamento se torna uma única etapa de aprendizado supervisionado.

O DPO tornou muito mais fácil alinhar Modelos de Linguagem às preferências humanas. Por isso, é um dos avanços mais importantes no treinamento moderno de IA. Muitos Modelos de Linguagem open-source de ponta hoje utilizam o DPO como parte do seu treinamento.

## Perguntas Frequentes

### O DPO elimina a necessidade de dados de preferência humana?

Não. O DPO elimina o modelo de recompensa e o aprendizado por reforço, mas ainda precisa de pares de preferência. Cada exemplo tem um prompt, uma resposta escolhida e uma resposta rejeitada. Coletar esses dados ainda exige esforço humano, e se os dados forem ruidosos, o modelo pode aprender preferências erradas.

### Por que o DPO precisa de um modelo de referência?

O modelo de referência é a âncora de segurança. Ele é uma cópia congelada do modelo original e impede que o novo modelo se desvie demais e esqueça o que já sabe. O DPO compara as probabilidades do novo modelo com as probabilidades do modelo de referência tanto para a resposta escolhida quanto para a rejeitada.

### Qual valor de beta devemos usar no DPO?

Um valor comum para `beta` é 0,1. Se `beta` for pequeno, o novo modelo tem permissão para mudar bastante. Se `beta` for grande, o novo modelo é forçado a permanecer próximo do modelo de referência. Como `beta` afeta o desempenho, ele precisa ser ajustado com cuidado.

### Podemos aplicar o DPO em um modelo base que não passou por instruction tuning?

Podemos, mas o DPO funciona melhor quando o modelo já passou por fine-tuning em instruções. Se o modelo inicial for fraco, o DPO não consegue corrigi-lo completamente. O DPO aprende apenas com os dados de preferência que fornecemos e não explora novas respostas como o aprendizado por reforço faz.

### O DPO é usado para treinar modelos de linguagem reais?

Sim. Muitos Modelos de Linguagem open-source de ponta hoje utilizam o DPO como parte do seu treinamento. Ele se tornou muito popular por causa da sua simplicidade. Ele substitui o complexo pipeline de RLHF por uma única função de perda que minimizamos como em qualquer tarefa normal de aprendizado supervisionado.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/direct-preference-optimization-dpo).
