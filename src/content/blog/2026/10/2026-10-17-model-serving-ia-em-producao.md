---
title: "Model Serving: como servir modelos de IA em produção com escalabilidade"
description: "Model Serving consiste em disponibilizar um modelo treinado por trás de uma API para que aplicações enviem entradas e recebam previsões em tempo real."
slug: model-serving-ia-em-producao
author: Matheus Costa
categories: "System Design de IA"
image: /assets/images/posts/2026/12/fde/model-serving.webp
imageCaption: "Arquitetura de Model Serving em produção com endpoint de API, batching em GPU, balanceador de carga e réplicas escaláveis."
comments: true
---

Model Serving significa pegar um modelo treinado e disponibilizá-lo por trás de uma API, para que aplicações possam enviar entradas e receber previsões em tempo real.

Neste artigo, vamos aprender como o Model Serving funciona. Também veremos por que precisamos dele, o que acontece passo a passo quando uma requisição chega, como batching e réplicas tornam o sistema rápido e escalável, as diferenças entre online serving e batch serving, e como monitoramento e versionamento mantêm tudo confiável.

Vamos abordar os seguintes tópicos:

- O que é Model Serving?
- Por que precisamos de Model Serving
- As etapas dentro do Model Serving
- Carregando os pesos do modelo na memória
- Agrupando requisições com batching para a GPU
- Latência vs. throughput
- Escalando com réplicas e um balanceador de carga
- Online serving vs. batch serving
- Frameworks de serving
- Monitoramento e versionamento

## O que é Model Serving?

**Model Serving significa pegar um modelo treinado e disponibilizá-lo por trás de uma API, para que aplicações possam enviar entradas e receber previsões em tempo real.**

Em palavras simples, o Model Serving conecta um modelo treinado armazenado em disco aos usuários reais que querem respostas dele.

Assim, o Model Serving coloca o nosso modelo por trás de uma API. Qualquer aplicação — um site, um aplicativo móvel ou outro servidor — pode enviar alguma entrada para essa API e receber uma previsão. Executar o modelo sobre uma nova entrada para obter uma previsão é chamado de **inferência** (*inference*). Model Serving é a forma como executamos inferência para usuários reais, em tempo real.

Digamos que treinamos um modelo que olha para uma foto e nos diz se ela é de um gato ou de um cachorro. Por si só, o modelo é apenas um arquivo salvo em um computador. Ele não consegue fazer nada útil para um usuário. O Model Serving envolve esse arquivo dentro de um programa em execução, abre uma API para ele e, agora, um aplicativo de fotos pode enviar uma imagem e receber instantaneamente "gato" ou "cachorro".

Temos um artigo detalhado sobre [Deploy na Nuvem vs. On-device para Modelos de IA](/blog/deploy-nuvem-vs-on-device-ia) que explica quando um modelo deve rodar em um servidor remoto e quando deve rodar no próprio dispositivo.

Agora, a pergunta é: por que precisamos de um sistema separado para isso? Vamos ver.

## Por que precisamos de Model Serving

Um arquivo de modelo treinado, sozinho, não consegue atender usuários. Muitas coisas precisam acontecer ao redor dele antes que ele se torne útil.

Vamos listar os problemas que enfrentamos se tivermos apenas o arquivo do modelo e nada mais:

- **O arquivo do modelo não consegue aceitar requisições.** Ele é apenas um conjunto de dados. Não tem nenhuma forma de escutar ou receber chamadas de usuários.
- **O modelo demora para iniciar.** Um modelo grande leva tempo e consome muita memória para ser carregado. Não podemos carregá-lo do zero a cada nova requisição.
- **Muitos usuários chegam ao mesmo tempo.** Uma aplicação real pode receber milhares de requisições por segundo. Uma única cópia do modelo não consegue lidar com todas elas sozinha.
- **A entrada não está pronta para uso.** Um usuário envia uma foto bruta ou um texto bruto. O modelo espera a entrada em um formato numérico específico. Alguém precisa fazer essa conversão.
- **Precisamos mantê-lo funcionando e saudável.** Se o modelo travar, os usuários recebem erros. Precisamos de algo monitorando sua saúde continuamente.

É aí que o Model Serving entra em cena. Model Serving é o sistema que resolve todos esses problemas ao redor do modelo, para que o modelo possa focar em uma única tarefa: fazer previsões.

Para aprender sobre Deploy e Serving de Modelos, além de Monitoramento e Logging, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## As etapas dentro do Model Serving

Agora, vamos ver o que acontece, passo a passo, quando uma requisição chega.

Existem seis etapas principais.

**Etapa 1 (Carregar os pesos do modelo na memória):** Quando o programa de serving inicia, ele lê o modelo treinado do disco e o coloca na memória, frequentemente em uma [GPU](/blog/como-gpu-funciona-deep-learning). Isso acontece uma única vez na inicialização.

**Etapa 2 (Expor um endpoint):** O programa abre um endereço de API, chamado de **endpoint**, para onde as aplicações podem enviar suas requisições.

**Etapa 3 (Aceitar uma requisição):** A aplicação de um usuário envia uma entrada para o endpoint, por exemplo, uma foto ou uma frase.

**Etapa 4 (Pré-processar a entrada):** A entrada bruta é convertida para o formato numérico que o modelo espera. Isso é chamado de **pré-processamento** (*preprocessing*).

**Etapa 5 (Executar o forward pass):** O modelo recebe a entrada preparada e calcula a previsão. Esse cálculo é chamado de **forward pass**, que é o modelo executando sua matemática da entrada até a saída.

**Etapa 6 (Pós-processar e retornar o resultado):** A saída bruta do modelo é transformada em uma resposta limpa e compreensível para humanos. Isso é chamado de **pós-processamento** (*postprocessing*). Em seguida, a resposta é enviada de volta pelo endpoint para a aplicação.

Podemos visualizar todo esse fluxo no diagrama abaixo:

```text
Aplicação do usuário envia uma foto
                 ↓
         Endpoint recebe
                 ↓
Pré-processamento (foto em números)
                 ↓
Forward pass (modelo executa os cálculos)
                 ↓
Pós-processamento (números em "gato" ou "cachorro")
                 ↓
    Resposta volta para a aplicação
```

Aqui, podemos ver que a requisição percorre uma linha reta. Ela entra pelo endpoint, é preparada, passa pelo modelo, é tratada e sai como uma resposta limpa. O usuário vê apenas a entrada chegando e a resposta saindo. Todo o trabalho intermediário fica oculto dentro do sistema de serving.

É assim que uma única requisição é atendida. Agora, vamos entender em detalhes as etapas mais importantes, começando pelo carregamento do modelo.

## Carregando os pesos do modelo na memória

Acabamos de dizer que o modelo é carregado na memória durante a inicialização. Vamos entender isso corretamente.

**Os pesos do modelo são os números que o modelo aprendeu durante o treinamento. Eles são o conhecimento real do modelo.**

Quando um modelo é treinado, todo esse aprendizado é armazenado como uma lista gigantesca de números chamados pesos (*weights*). Um modelo pequeno pode ter alguns milhões de pesos. Um grande modelo de linguagem (LLM) pode ter bilhões de pesos.

Para fazer previsões, o modelo precisa de todos esses pesos prontos em memória rápida. Lê-los do disco a cada requisição seria lento demais. Por isso, nós os carregamos uma única vez quando o programa de serving inicia e os mantemos na memória, prontos para uso.

Para modelos grandes, esses pesos são carregados em uma **GPU**. Uma GPU consegue executar milhares de operações matemáticas ao mesmo tempo. Como um forward pass consiste majoritariamente em multiplicações e adições, uma GPU é uma excelente escolha para essa tarefa.

Podemos ver isso no diagrama abaixo:

```text
Na inicialização (uma vez):

Arquivo do modelo no disco
            ↓
Pesos carregados na GPU

Para cada requisição (muitas vezes):

          Entrada
             ↓
GPU executa os cálculos usando os pesos carregados
             ↓
          Previsão
```

Aqui, podemos perceber que o carregamento é um custo único que ocorre na inicialização. Depois disso, a GPU já mantém os pesos armazenados, permitindo que cada requisição seja respondida rapidamente sem precisar acessar o disco novamente. É por isso que um modelo servido parece rápido, mesmo quando o modelo em si é enorme.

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

O [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School ajuda você a chegar lá.

## Agrupando requisições com batching para a GPU

Agora, vamos aprender uma técnica que torna o serving muito mais eficiente.

Acabamos de aprender que uma GPU consegue executar milhares de operações ao mesmo tempo. Mas, se enviarmos apenas uma requisição, a maior parte da GPU fica ociosa. É como colocar um ônibus vazio para rodar com apenas um passageiro.

**Batching significa agrupar várias requisições juntas e executá-las no modelo ao mesmo tempo, de uma só vez.**

Digamos que quatro usuários enviem fotos dentro do mesmo instante. Sem batching, a GPU processa a foto 1, depois a foto 2, depois a foto 3 e depois a foto 4, uma após a outra. Com batching, a GPU processa todas as quatro fotos juntas em um único forward pass.

Podemos ver isso no diagrama abaixo:

```text
Sem batching (uma por uma):

Execução GPU 1: Foto 1
Execução GPU 2: Foto 2
Execução GPU 3: Foto 3
Execução GPU 4: Foto 4

Com batching (todas juntas):

Foto 1    Foto 2    Foto 3    Foto 4
                 ↓
   GPU processa as quatro de uma vez
                 ↓
          Quatro previsões
```

Aqui, podemos ver que o batching preenche a capacidade da GPU e realiza mais trabalho com o mesmo esforço. A GPU já era capaz de lidar com várias tarefas simultaneamente, então nós a alimentamos com várias requisições ao mesmo tempo. É por isso que a maioria dos sistemas de serving aplica batching sempre que possível.

**Nota:** O batching aguarda algumas requisições chegarem antes de executá-las juntas. Essa espera adiciona um pequeno atraso para cada requisição, mas nos permite atender muito mais requisições no total. Por isso, ajustamos o tamanho do batch de acordo com o nosso caso de uso.

Temos um artigo detalhado sobre [Continuous Batching em LLMs](/blog/continuous-batching-em-llms) que mostra como servidores de LLM mantêm a GPU ocupada em cada passo.

## Latência vs. throughput

Essa última observação nos leva a dois conceitos muito importantes: latência (*latency*) e throughput. Um sistema de serving precisa equilibrar os dois.

**Latência é o tempo gasto para responder a uma requisição. Throughput é a quantidade de requisições que conseguimos responder em um determinado período.**

Em palavras simples, latência é "quanto tempo um usuário espera", e throughput é "quantos usuários conseguimos atender por segundo".

Imagine uma cafeteria com uma pessoa preparando café. Se essa pessoa prepara uma xícara rapidamente, a latência é baixa para aquele cliente. Porém, uma pessoa sozinha consegue fazer apenas algumas xícaras por minuto, então o throughput é baixo e, se cem clientes chegarem, a fila fica enorme.

Agora, o batching se conecta diretamente a isso. Quando agrupamos requisições em batch, fazemos cada requisição individual esperar um pouquinho mais, então a latência sobe ligeiramente. Em compensação, atendemos muito mais requisições juntas, fazendo o throughput subir bastante.

Portanto, existe um trade-off aqui:

- Se priorizamos que cada usuário receba uma resposta instantânea, mantemos batches pequenos e latência baixa.
- Se priorizamos atender um número enorme de usuários com menor custo, usamos batches maiores e aceitamos um pouco mais de latência.

Vamos tabular esse trade-off para facilitar o entendimento:

| Tamanho do batch | Latência | Throughput |
| --- | --- | --- |
| Batch pequeno | Baixa | Baixo (GPU subutilizada) |
| Batch grande | Maior (cada usuário espera um pouco) | Alto (GPU bem aproveitada) |

Aqui, notamos que, ao passar de um batch pequeno para um batch grande, a latência aumenta um pouco enquanto o throughput aumenta muito. Nós nos movemos ao longo desse trade-off para escolher o ponto ideal para o nosso caso de uso.

Escolhemos o equilíbrio conforme a necessidade do produto. Um chat ao vivo exige baixa latência. Um sistema em segundo plano que processa milhões de itens se importa muito mais com throughput.

## Escalando com réplicas e um balanceador de carga

Até aqui, temos apenas uma cópia do modelo em execução. Mas uma única cópia tem um limite. Quando milhões de usuários chegam, uma cópia não é suficiente. Vamos ver como lidar com isso.

**Escalar significa executar várias cópias do modelo servido para que, juntas, elas consigam atender muito mais requisições.**

Cada cópia em execução do modelo é chamada de **réplica** (*replica*). Se uma réplica consegue atender 100 requisições por segundo, então dez réplicas juntas conseguem atender cerca de 1.000 requisições por segundo.

Agora surge uma nova pergunta: se temos dez réplicas, como uma requisição sabe para qual réplica deve ir? Não queremos que todas as requisições se acumulem em uma única réplica enquanto as outras ficam vazias.

É aqui que entra o **balanceador de carga** (*load balancer*).

**Um balanceador de carga é um gerenciador de tráfego que fica à frente de todas as réplicas e distribui as requisições recebidas de maneira equilibrada entre elas.**

O balanceador de carga funciona como um atendente na entrada de um banco que direciona cada novo cliente para o guichê que estiver livre.

Podemos visualizar toda essa arquitetura no diagrama abaixo:

```text
           Requisições dos usuários
                      ↓
             Balanceador de carga
                      ↓
     +----------------+----------------+
     ↓                ↓                ↓
 Réplica 1        Réplica 2        Réplica 3
```

Aqui, podemos ver que todas as requisições chegam primeiro ao balanceador de carga. O balanceador então encaminha cada requisição para uma réplica disponível. Como todas as réplicas carregam o mesmo modelo, não importa qual delas responda. Dessa forma, o sistema pode crescer simplesmente adicionando mais réplicas atrás do balanceador de carga.

## Online serving vs. batch serving

Agora, vamos conhecer os dois principais estilos de serving. Escolhemos entre eles com base em uma pergunta simples: o usuário está esperando pela resposta agora ou não?

**Online serving significa responder a cada requisição em tempo real, enquanto o usuário aguarda.** Também é chamado de *real-time serving*.

Online serving é o que descrevemos até agora. Um usuário envia uma entrada e precisa da resposta imediatamente. Pense em um assistente de chat respondendo a uma mensagem ou em uma verificação de fraude executada no momento em que tocamos em "pagar".

**Batch serving significa coletar uma grande pilha de entradas e executar o modelo sobre todas elas mais tarde, quando ninguém está esperando.** Também é chamado de *offline serving*.

Batch serving serve para trabalhos que não precisam de uma resposta instantânea. Reunimos uma grande coleção de dados e processamos tudo de uma vez, geralmente à noite ou em um horário agendado.

Vamos entender com um exemplo. Suponha que uma empresa de e-commerce queira prever os produtos recomendados de amanhã para todos os seus dez milhões de usuários. Nenhum usuário está esperando por isso em tempo real. Então, a empresa executa o modelo durante a madrugada para todos os dez milhões de usuários em um grande job em lote, armazena os resultados e os exibe na manhã seguinte. Isso é batch serving.

Vamos tabular as diferenças entre online serving e batch serving para deixar ainda mais claro:

| Aspecto | Online serving | Batch serving |
| --- | --- | --- |
| Quando executa | Agora mesmo, sob demanda | Mais tarde, de forma agendada |
| O usuário está esperando? | Sim, imediatamente | Não |
| Necessidade de velocidade | Muito rápido, baixa latência | Pode ser mais lento |
| Exemplo | Resposta de chat, detecção de fraude | Recomendações noturnas |

Aqui, vemos que a escolha se resume a uma pergunta: há alguém esperando por essa resposta neste exato momento? Se sim, usamos online serving. Se não, o batch serving é mais barato e mais simples.

**Fique atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning direto no seu e-mail.

## Frameworks de serving

Agora já conhecemos todas as peças do serving: carregamento de pesos, endpoint, pré-processamento, forward pass, pós-processamento, batching e escalabilidade. Não queremos construir tudo isso do zero toda vez. Por isso, existem ferramentas prontas que fazem a maior parte desse trabalho para nós. Elas são chamadas de **frameworks de serving**.

**Um framework de serving é uma ferramenta pronta que cuida do trabalho comum de servir modelos, de modo que só precisamos conectar o nosso modelo a ela.**

Um framework de serving já entrega o endpoint, o batching e o gerenciamento de requisições prontos. Nós apenas fornecemos o modelo.

Aqui estão alguns frameworks de serving populares:

- **TensorFlow Serving:** Um framework para servir modelos construídos com [TensorFlow](https://outcomeschool.com/blog/how-does-the-machine-learning-library-tensorflow-work), uma biblioteca muito popular para construção de modelos.
- **NVIDIA Triton:** Um framework flexível que consegue servir modelos de várias bibliotecas diferentes e foi projetado para extrair o máximo desempenho de GPUs.
- **vLLM:** Um framework feito especialmente para servir grandes modelos de linguagem (LLMs). Ele foi construído para servi-los com alto throughput.

Assim, escolhemos o framework de acordo com o nosso caso de uso. Se temos um grande modelo de linguagem, o [vLLM](/blog/como-funciona-vllm) é uma excelente escolha. Se temos um modelo em [PyTorch](https://outcomeschool.com/blog/how-does-pytorch-work), o NVIDIA Triton é uma ótima opção, pois serve modelos PyTorch e aproveita GPUs com muita eficiência.

## Monitoramento e versionamento

Mais duas peças importantes tornam um sistema de serving confiável no mundo real. Vamos entender ambas.

A primeira é o **monitoramento** (*monitoring*).

**Monitoramento significa acompanhar continuamente o sistema de serving para garantir que ele esteja saudável e entregando boas respostas.**

O monitoramento funciona como um painel de controle que observa o modelo em produção. Acompanhamos métricas como quanto tempo cada requisição leva, quantas requisições falham, o quão ocupada a GPU está e se as previsões continuam fazendo sentido. Se algo der errado, o monitoramento nos alerta rapidamente, antes que muitos usuários sejam afetados.

A segunda é o **versionamento** (*versioning*).

**Versionamento significa manter controle sobre qual versão do modelo está sendo servida, para que possamos atualizar ou reverter com segurança.**

Com o tempo, treinamos versões melhores do modelo. O versionamento permite rotular cada uma delas, como versão 1, versão 2 e assim por diante. Quando temos um modelo novo e melhor, podemos apontar o endpoint para a nova versão. E, se a nova versão se mostrar pior, podemos voltar para a versão antiga instantaneamente. Essa volta à versão anterior é chamada de **rollback**.

Temos um artigo detalhado sobre [Model Registry](https://outcomeschool.com/blog/model-registry) que explica como manter o histórico de todas as versões de modelos em um único lugar.

Uma prática segura bastante comum é enviar primeiro uma pequena parcela do tráfego para a nova versão, observar o monitoramento e só então migrar todos os usuários. Dessa forma, se a nova versão apresentar problemas, apenas poucos usuários são afetados e podemos fazer rollback imediatamente.

Podemos ver essa transição no diagrama abaixo:

```text
             Requisições dos usuários
                        ↓
               Balanceador de carga
                        ↓
         +--------------+--------------+
         ↓                             ↓
Versão 1 (antiga)               Versão 2 (nova)
95% dos usuários                5% dos usuários
                                       ↓
                        Monitoramento observa a Versão 2
```

Aqui, podemos ver que o balanceador de carga envia a maioria dos usuários para a versão antiga e confiável, e apenas uma pequena parcela para a nova versão. O monitoramento acompanha de perto a nova versão. Se ela se comportar bem, movemos gradualmente mais tráfego para ela. Se apresentar problemas, fazemos rollback e enviamos todos de volta para a versão antiga. Assim, um modelo novo com defeito afeta apenas uma fração mínima de usuários.

Em resumo, o monitoramento nos diz se o sistema está saudável e o versionamento nos permite alterar o modelo com segurança. Juntos, eles mantêm o serving confiável ao longo do tempo.

Agora você já tem uma visão clara de como o Model Serving funciona e de como sistemas reais o tornam rápido, escalável e confiável.

## Perguntas Frequentes

### Inferência é a mesma coisa que Model Serving?

Não. Inferência significa executar o modelo sobre uma nova entrada para obter uma previsão. Model Serving é a forma como executamos inferência para usuários reais, em tempo real. Ele envolve o modelo treinado em um programa em execução, abre uma API para ele e cuida de todo o trabalho ao redor do modelo, como pré-processamento, batching e escalabilidade.

### O batching deixa cada requisição mais lenta?

Sim, um pouco. O batching espera algumas requisições chegarem antes de executá-las juntas, então cada requisição aguarda um instante a mais e a latência sobe ligeiramente. Em troca, a GPU é muito mais bem aproveitada e o throughput aumenta consideravelmente. É por isso que ajustamos o tamanho do batch de acordo com o caso de uso.

### Qual framework de serving devemos usar para um grande modelo de linguagem?

O vLLM é uma excelente escolha para grandes modelos de linguagem (LLMs). Ele é um framework criado especificamente para servir LLMs e foi projetado para entregar alto throughput. Para um modelo em PyTorch, o NVIDIA Triton é uma boa opção, pois consegue servir modelos PyTorch e foi construído para utilizar GPUs com alta eficiência.

### O que é rollback em Model Serving?

Rollback significa voltar o endpoint para a versão anterior do modelo quando a nova versão se mostra pior em produção. O versionamento torna isso possível ao identificar e rotular cada versão do modelo. Uma prática segura muito adotada é enviar primeiro uma pequena fração do tráfego para a nova versão, garantindo que um modelo problemático afete apenas poucos usuários.

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/model-serving).
