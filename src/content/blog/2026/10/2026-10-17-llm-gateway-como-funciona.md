---
title: "LLM Gateway: como centralizar roteamento, fallback, custos e segurança de IA"
description: "Um LLM Gateway é uma camada intermediária única entre aplicações e provedores de LLM para rotear, proteger, fazer cache, limitar, registrar e controlar custos."
slug: llm-gateway-como-funciona
author: Matheus Costa
categories: "System Design de IA"
image: /assets/images/posts/2026/12/fde/llm-gateway.webp
imageCaption: "Fluxo de um LLM Gateway centralizando roteamento, chaves virtuais, fallback, cache, guardrails e controle de custos entre aplicações e provedores."
comments: true
---

Um LLM Gateway é uma camada intermediária única que fica entre nossas aplicações e todos os provedores de LLM que utilizamos. Cada requisição passa por ele, permitindo rotear, proteger, fazer cache, limitar, registrar e acompanhar o custo de cada chamada de LLM em um só lugar.

Neste artigo, vamos aprender como funciona um LLM Gateway. Também veremos o problema que enfrentamos quando muitas aplicações falam diretamente com vários provedores de LLM, o que acontece passo a passo com uma requisição dentro do gateway, como funcionam roteamento, fallback, caching, rate limiting e controle de custos, um exemplo prático com código e quando realmente precisamos (ou não) de um gateway.

Vamos abordar os seguintes tópicos:

- O problema sem um LLM Gateway
- O que é um LLM Gateway?
- A jornada de uma requisição pelo gateway
- Uma única API para todos os provedores
- Autenticação e chaves virtuais
- Roteamento e balanceamento de carga
- Retries e fallback
- Caching
- Rate limiting e orçamentos
- Guardrails
- Logging, monitoramento e controle de custos
- Um exemplo simples com código
- Gateway vs. chamar o provedor diretamente
- Quando precisamos de um LLM Gateway?

## O problema sem um LLM Gateway

Na maioria das vezes, não executamos LLMs em nossos próprios computadores. Eles são operados por empresas como OpenAI, Anthropic e Google. Essas empresas são chamadas de **provedores de LLM** (*LLM providers*). Nós nos comunicamos com elas por meio de suas APIs, e cada requisição exige uma **chave de API** (*API key*) que identifica quem somos, permitindo que o provedor autorize a chamada e envie a cobrança.

Imagine que trabalhamos em uma empresa que possui três aplicações:

- Um chatbot de suporte ao cliente.
- Uma ferramenta que resume documentos.
- Um assistente de código para desenvolvedores.

Cada aplicação conversa diretamente com os provedores de LLM, como abaixo:

```text
Bot de Suporte ---> OpenAI
Bot de Suporte ---> Anthropic
Resumidor      ---> OpenAI
Resumidor      ---> Google
Assist. Código ---> Anthropic
Assist. Código ---> OpenAI
```

Aqui, vemos que cada aplicação mantém sua própria conexão direta com cada provedor que utiliza. Isso parece funcionar bem no início, mas logo surgem os seguintes problemas:

- **APIs diferentes:** Cada provedor tem uma forma ligeiramente diferente de receber uma requisição. Assim, cada aplicação precisa escrever código separado para cada provedor.
- **Chaves espalhadas por toda parte:** As chaves secretas de API são copiadas para dentro de todas as aplicações. Se uma aplicação vazar uma chave, precisamos trocá-la em todas elas.
- **Sem plano de contingência:** Se a OpenAI ficar fora do ar por 10 minutos, todas as aplicações que dependem dela quebram.
- **Sem controle de custos:** Uma aplicação com bug pode enviar milhares de requisições em loop, e só descobrimos quando a fatura chega.
- **Sem visão unificada:** Ninguém sabe quantas requisições cada aplicação envia, quão lentas elas estão ou quanto cada equipe está gastando.
- **Trabalho repetido:** Cada equipe escreve seu próprio código para retries, logging e verificações de segurança. Na maior parte das vezes, acabamos cometendo erros ao reescrever a mesma coisa repetidamente.

Precisávamos de uma solução para isso, e o LLM Gateway foi criado justamente para resolver esse problema.

## O que é um LLM Gateway?

**Um LLM Gateway é uma camada intermediária única entre nossas aplicações e os provedores de LLM. Todas as requisições de LLM de todas as aplicações passam por ele.**

Um **gateway** é um portão pelo qual tudo precisa passar. Pense na entrada principal de um grande prédio comercial. Todo visitante precisa passar pela recepção. A recepcionista confere o documento, registra a entrada, entrega um crachá de visitante e direciona a pessoa para o andar correto.

Um LLM Gateway é exatamente essa recepção para todas as nossas chamadas de LLM.

Agora, o nosso cenário fica assim:

```text
 Bot de Suporte    Resumidor    Assist. Código
       ↓               ↓               ↓
+---------------------------------------------+
|                 LLM Gateway                 |
+---------------------------------------------+
       ↓               ↓               ↓
    OpenAI         Anthropic        Google
```

Aqui, podemos ver que as aplicações não conversam mais diretamente com os provedores. Elas falam apenas com o gateway. O gateway conversa com os provedores em nome delas.

Assim, todo o trabalho compartilhado — como chaves, retries, logging, limites e controle de custos — passa a viver em um único lugar. Escrevemos uma vez e todas as aplicações ganham isso automaticamente.

Entre os LLM Gateways mais populares estão o LiteLLM e o Portkey.

Agora, a pergunta é: o que exatamente acontece dentro do gateway? Vamos entender passo a passo.

## A jornada de uma requisição pelo gateway

A melhor forma de aprender isso é usando um exemplo.

Suponha que o Bot de Suporte envie a seguinte requisição: "Resuma esta reclamação de cliente." Dentro do gateway, a requisição atravessa uma sequência de etapas, como abaixo:

```text
+----------------------------------------------------+
| Requisição da aplicação                            |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| [1] Verificar identidade (quem está chamando?)     |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| [2] Verificar limites e orçamento (tem permissão?) |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| [3] Guardrails de entrada (o prompt é seguro?)     |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| [4] Verificar cache (já respondemos isso antes?)   |
| Se encontrado, retorna a resposta salva            |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| [5] Escolher provedor e modelo (roteamento)        |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| [6] Traduzir e enviar ao provedor                  |
| Se falhar, tentar novamente ou fazer fallback      |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| [7] Verificar guardrails de saída                  |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| [8] Registrar log, contar tokens e somar o custo   |
+----------------------------------------------------+
                          ↓
+----------------------------------------------------+
| Resposta para a aplicação                          |
+----------------------------------------------------+
```

Aqui, podemos ver que a requisição passa por um pipeline de verificações antes e depois da chamada ao provedor. Cada etapa executa uma tarefa pequena e bem definida.

Vamos estudar cada uma delas em detalhes.

## Uma única API para todos os provedores

Primeiro, o gateway oferece às nossas aplicações **uma única API comum**.

Cada provedor espera a requisição em um formato próprio. Os nomes dos campos mudam um pouco, e a resposta também retorna em uma estrutura diferente.

O gateway oculta essas diferenças. Nossa aplicação sempre envia a requisição em um único formato padronizado. Muitos gateways adotam o formato da OpenAI porque diversas ferramentas já oferecem suporte nativo a ele.

Em seguida, o gateway traduz a requisição para o formato que o provedor escolhido espera. Quando a resposta chega, ele a traduz de volta para o formato padrão.

Vamos usar uma analogia. Pense em um intérprete em uma reunião internacional. Nós falamos apenas português. O intérprete conversa com cada convidado no idioma dele e traz a resposta de volta para nós em português. Não precisamos aprender nenhum outro idioma.

**Vantagem:** Se quisermos trocar de um provedor para outro, alteramos apenas uma configuração no gateway. O código da aplicação não muda nada.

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

## Autenticação e chaves virtuais

Agora, vamos entender como o gateway mantém as chaves reais protegidas.

As chaves de API reais dos provedores ficam armazenadas exclusivamente dentro do gateway. Nossas aplicações nunca têm acesso a elas.

Em vez disso, o gateway entrega para cada aplicação ou equipe sua própria chave, chamada de **chave virtual** (*virtual key*). Uma chave virtual funciona apenas com o gateway, e nunca diretamente com o provedor.

```text
+----------------------------------------------------------+
| Bot de Suporte (chave virtual: vk-support-123)           |
+----------------------------------------------------------+
                             ↓
+----------------------------------------------------------+
| Gateway: "vk-support-123 pertence à equipe de Suporte"   |
+----------------------------------------------------------+
                             ↓
+----------------------------------------------------------+
| Gateway usa a chave real da OpenAI armazenada lá dentro  |
+----------------------------------------------------------+
```

Aqui, vemos que a aplicação apresenta sua chave virtual, o gateway verifica a quem ela pertence e, então, utiliza a chave real em nome dela.

**Vantagens:**

- Se uma chave virtual vazar, revogamos apenas aquela chave. A chave real continua protegida.
- Sabemos exatamente qual equipe enviou cada requisição.
- Podemos atribuir permissões diferentes para chaves diferentes, como "esta chave só pode usar modelos mais baratos".

## Roteamento e balanceamento de carga

Agora, vamos entender como o gateway decide para onde enviar cada requisição.

**Roteamento** (*routing*) significa decidir qual provedor e qual modelo vão responder à requisição.

O gateway pode tomar essa decisão com base em regras, por exemplo:

- Enviar perguntas simples para um modelo pequeno e barato.
- Enviar perguntas complexas de programação para um modelo grande e poderoso.
- Enviar requisições de usuários europeus para um servidor localizado na Europa.

Temos um artigo detalhado sobre [LLM Routing](/blog/llm-routing-roteamento-de-modelos) que explica como direcionar cada consulta para o LLM mais adequado.

**Balanceamento de carga** (*load balancing*) significa distribuir requisições entre várias instâncias ou provedores para que nenhum deles fique sobrecarregado.

Digamos que temos o mesmo modelo disponível em dois lugares: diretamente na OpenAI e no Azure OpenAI. O gateway pode enviar 50% das requisições para cada um.

```text
                 Gateway
                    ↓
         +----------+----------+
         ↓                     ↓
        50%                   50%
  OpenAI (gpt-4o)        Azure (gpt-4o)
```

Dessa forma, se um dos destinos ficar lento ou atingir seu limite, o outro absorve uma parcela maior da carga.

## Retries e fallback

A próxima grande pergunta é: o que acontece quando um provedor falha?

Provedores falham de tempos em tempos. Eles retornam erros quando estão sobrecarregados, quando atingem seus limites de taxa ou quando ficam temporariamente fora do ar.

Sem um gateway, nossa aplicação quebra, a menos que cada equipe escreva sua própria lógica de retentativa e contingência. É aí que o gateway entra em ação.

Primeiro, o gateway executa **retries**, ou seja, tenta enviar a mesma requisição novamente após uma curta pausa. Muitos erros são temporários, então uma segunda tentativa costuma funcionar.

Se as retentativas também falharem, o gateway aciona o **fallback**. Fallback significa redirecionar a requisição para um modelo reserva de outro provedor.

```text
+-----------------------------------+
| Tentar OpenAI gpt-4o              |
| Resultado: erro (servidor ocupado)|
+-----------------------------------+
                  ↓
+-----------------------------------+
| Tentar novamente OpenAI gpt-4o    |
| Resultado: erro novamente         |
+-----------------------------------+
                  ↓
+-----------------------------------+
| Fazer fallback para Claude        |
| Resultado: sucesso                |
+-----------------------------------+
                  ↓
+-----------------------------------+
| Retornar resposta para a aplicação|
+-----------------------------------+
```

Aqui, podemos ver que a aplicação recebe uma resposta e nem precisa saber que a OpenAI falhou.

Vamos escrever uma versão simplificada dessa lógica apenas para ilustrar o funcionamento:

```python
def call_with_fallback(prompt, models):
    for model in models:
        for attempt in range(2):
            try:
                return call_provider(model, prompt)
            except ProviderError:
                wait_a_little()
    raise Exception("All models failed")
```

Aqui, temos uma lista de modelos em ordem de preferência. Para cada modelo, fazemos duas tentativas. Se uma chamada funcionar, retornamos a resposta imediatamente. Se falhar, aguardamos um pouco e tentamos novamente. Se as duas tentativas falharem, passamos para o próximo modelo da lista. Somente quando todos os modelos falham é que lançamos uma exceção.

Um gateway real faz a mesma coisa com ainda mais cuidado, como aumentar o tempo de espera após cada falha e pausar temporariamente o envio para um provedor que continua falhando.

## Caching

Agora, vamos ver como o gateway economiza dinheiro usando caching.

**Caching significa salvar uma resposta para reutilizá-la mais tarde sem precisar repetir o trabalho.**

Suponha que 500 usuários perguntem ao bot de suporte: "Qual é o horário de atendimento de vocês?". Sem cache, pagamos ao provedor 500 vezes pela mesma resposta.

Com cache, o gateway salva a resposta após a primeira chamada. Nas próximas 499 requisições, ele devolve a resposta armazenada instantaneamente, sem chamar o provedor e sem nenhum custo.

Existem dois tipos de caching:

- **Cache exato (*exact cache*):** A resposta só é reutilizada se o novo prompt for exatamente igual a um prompt anterior, letra por letra.
- **Cache semântico (*semantic cache*):** A resposta é reutilizada quando o novo prompt tem o mesmo significado. "Qual é o horário de atendimento de vocês?" e "Quando o escritório está aberto?" têm o mesmo sentido. O gateway converte ambos os prompts em **[embeddings](/blog/o-que-sao-embeddings)** — listas de números que capturam significado — e verifica o quão próximos eles estão.

**Nota:** O caching funciona muito bem para perguntas comuns e repetitivas. Ele deve ser usado com cuidado em perguntas pessoais ou sensíveis ao tempo, pois uma resposta antiga pode ficar desatualizada ou incorreta.

Temos um artigo detalhado sobre [como funciona o Semantic Caching](/blog/cache-semantico-semantic-caching) que explica esse mecanismo passo a passo.

## Rate limiting e orçamentos

Agora, vamos entender como o gateway protege o nosso orçamento.

**Rate limiting significa impor um teto de quantas requisições ou quantos [tokens](/blog/tokenizacao-em-llms) uma chave pode consumir em um intervalo fixo de tempo.**

Um **token** é um pequeno pedaço de texto, como uma palavra ou parte de uma palavra. Os provedores cobram com base na quantidade de tokens processados.

Por exemplo, o gateway pode aplicar regras como:

- A equipe do Resumidor pode enviar no máximo 100 requisições por minuto.
- A equipe do Assistente de Código pode usar no máximo 1 milhão de tokens por dia.
- A equipe de Suporte tem um orçamento de 500 dólares por mês.

Quando uma chave ultrapassa seu limite, o gateway bloqueia a requisição e retorna um erro, em vez de encaminhá-la ao provedor.

Assim, uma aplicação com bug presa em um loop não consegue mais consumir todo o orçamento da empresa durante a madrugada.

## Guardrails

Agora, vamos falar de segurança.

**[Guardrails](/blog/guardrails-em-llms-como-funcionam) são verificações de segurança aplicadas sobre o que entra e o que sai do modelo.**

Na entrada, o gateway pode:

- Remover ou mascarar dados privados como telefones, e-mails e números de cartão antes que saiam da empresa.
- Bloquear prompts que tentam [enganar o modelo para fazê-lo executar ações prejudiciais](/blog/jailbreaking-em-llms-seguranca).

Na saída, o gateway pode:

- Bloquear conteúdo prejudicial ou inseguro na resposta.
- Verificar se a resposta segue o formato esperado.

Como essas verificações ficam centralizadas no gateway, todas as aplicações recebem as mesmas regras de segurança. Nenhuma equipe corre o risco de esquecer de implementá-las.

Para dominar Segurança de IA e Prompt Injection, confira o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning) da Outcome School.

## Logging, monitoramento e controle de custos

Por fim, depois que a resposta retorna, o gateway registra tudo sobre a requisição:

- Qual aplicação e qual equipe a enviaram.
- Qual modelo respondeu.
- Quantos tokens entraram e quantos saíram.
- Quanto tempo levou.
- Se teve sucesso ou falhou.
- Quanto custou.

O gateway conhece o preço de cada modelo, então consegue multiplicar a quantidade de tokens pelo valor unitário e calcular o custo exato de cada requisição.

Com todos esses dados, podemos criar dashboards e responder a perguntas como "Qual equipe gasta mais?", "Qual modelo está mais lento?" ou "Por que nosso custo dobrou ontem?".

É assim que o gateway nos entrega uma visão unificada de todo o nosso uso de LLMs.

**Fique atualizado:** Inscreva-se na [newsletter da Outcome School](https://outcomeschool.substack.com/subscribe) para receber os artigos mais recentes sobre IA e Machine Learning direto no seu e-mail.

## Um exemplo simples com código

Agora, vamos ver um exemplo real usando o **LiteLLM**, que é um LLM Gateway open-source.

Primeiro, criamos um arquivo de configuração para o gateway, como abaixo:

```yaml
model_list:
  - model_name: smart-model
    litellm_params:
      model: openai/gpt-4o
      api_key: os.environ/OPENAI_API_KEY

  - model_name: backup-model
    litellm_params:
      model: anthropic/claude-sonnet-4-5
      api_key: os.environ/ANTHROPIC_API_KEY

litellm_settings:
  num_retries: 2
  fallbacks: [{ 'smart-model': ['backup-model'] }]
```

Aqui, nós fizemos o seguinte:

- Criamos um apelido `smart-model` que aponta para `gpt-4o` da OpenAI.
- Criamos um apelido `backup-model` que aponta para um modelo Claude da Anthropic.
- Mantivemos as chaves de API reais em variáveis de ambiente, para que permaneçam apenas na máquina do gateway.
- Definimos `num_retries` como 2, para que uma chamada com falha seja tentada novamente.
- Configuramos `fallbacks`, de modo que, se `smart-model` continuar falhando, o gateway redirecione para `backup-model`.

Em seguida, iniciamos o gateway com o comando abaixo:

```bash
litellm --config config.yaml
```

Com isso, o gateway sobe como um servidor em nossa máquina, por padrão na porta 4000.

Depois disso, nossa aplicação passa a conversar com o gateway em vez de chamar o provedor diretamente. Podemos escrever o código assim:

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key="sk-my-virtual-key"
)

response = client.chat.completions.create(
    model="smart-model",
    messages=[{"role": "user", "content": "Summarize this complaint."}]
)

print(response.choices[0].message.content)
```

Aqui, podemos observar alguns detalhes importantes:

- Estamos usando a biblioteca cliente padrão da OpenAI, mas com o `base_url` apontando para o nosso gateway.
- Estamos passando uma chave virtual, e não a chave real da OpenAI.
- Pedimos por `smart-model`, um nome que definimos no gateway. A aplicação não precisa saber qual provedor está por trás dele.

Se a OpenAI falhar, o gateway tenta novamente e depois faz fallback para o Claude. O código da nossa aplicação permanece exatamente igual.

**Nota:** Os nomes exatos dos modelos e as configurações mudam ao longo do tempo. Devemos sempre consultar a documentação do gateway que estivermos utilizando.

## Gateway vs. chamar o provedor diretamente

Vamos tabular as diferenças entre chamar os provedores diretamente e usar um LLM Gateway para que você possa decidir qual abordagem faz mais sentido para o seu caso de uso:

| Aspecto | Chamar provedores diretamente | Usar um LLM Gateway |
| --- | --- | --- |
| API | Código diferente para cada provedor | Uma única API comum |
| Chaves de API | Copiadas em todas as aplicações | Armazenadas apenas no gateway |
| Falha do provedor | A aplicação quebra | Retry e fallback automáticos |
| Perguntas repetidas | Pagas todas as vezes | Servidas a partir do cache |
| Controle de custos | Visível apenas na fatura mensal | Limites e orçamentos por equipe |
| Verificações de segurança | Cada equipe escreve as suas | Mesmos guardrails para todos |
| Visibilidade | Espalhada | Um único dashboard para tudo |
| Camada extra | Nenhuma | Adiciona um pequeno atraso e mais um sistema para manter |

**Nota:** Um gateway é mais um sistema que precisamos executar e manter saudável. Se o gateway cair, todas as chamadas de LLM param. Por isso, em produção, executamos mais de uma cópia do gateway.

Se quiser se aprofundar em Deploy e Serving de Modelos, Monitoramento e Logging, e Infraestrutura e Plataforma, a Outcome School oferece o [Programa de IA e Machine Learning](https://outcomeschool.com/program/ai-and-machine-learning), cobrindo esses temas de ponta a ponta.

## Quando precisamos de um LLM Gateway?

Precisamos de um LLM Gateway quando:

- Muitas aplicações ou equipes usam LLMs dentro da mesma empresa.
- Utilizamos mais de um provedor ou queremos liberdade para trocar entre eles.
- Precisamos de contingência caso um provedor fique fora do ar.
- Precisamos controlar e acompanhar os custos por equipe.
- Precisamos aplicar as mesmas regras de segurança e privacidade em todos os lugares.

Não precisamos dele quando temos apenas uma aplicação pequena, um único provedor e muito pouco tráfego. Nesse cenário, chamar o provedor diretamente é mais simples e suficiente.

Agora você já tem uma visão completa de como um LLM Gateway funciona.

## Perguntas Frequentes

### O que acontece se o próprio LLM Gateway cair?

Se o LLM Gateway cair, todas as chamadas de LLM param, pois cada requisição de cada aplicação passa por ele. Um gateway é um sistema adicional que precisamos executar e manter saudável. Por isso, em produção, executamos múltiplas cópias do gateway para garantir que as chamadas de LLM continuem funcionando sem interrupção.

### Um LLM Gateway adiciona latência?

Sim, um LLM Gateway adiciona um pequeno atraso, já que cada requisição passa por uma etapa extra. No entanto, ele também pode economizar tempo: quando uma requisição é atendida pelo cache, o gateway devolve a resposta salva instantaneamente, sem precisar chamar o provedor e sem nenhum custo.

### Precisamos alterar o código da nossa aplicação para usar um LLM Gateway?

Apenas um pouco. Muitos gateways utilizam o formato da OpenAI, permitindo que a aplicação continue usando a biblioteca cliente padrão da OpenAI. Basta apontar o `base_url` para o gateway e passar uma chave virtual em vez da chave real do provedor. Depois disso, trocar de provedor passa a ser apenas uma mudança de configuração no gateway, sem alterar o código da aplicação.

### Qual é a diferença entre cache exato e cache semântico?

Um cache exato reutiliza uma resposta somente quando o novo prompt é idêntico a um prompt anterior, caractere por caractere. Já um cache semântico reutiliza uma resposta quando o novo prompt tem o mesmo significado. Ele converte os prompts em embeddings e verifica o quão próximos eles estão, permitindo que "Quando o escritório está aberto?" reutilize a resposta de "Qual é o horário de atendimento de vocês?".

---

> Este artigo faz parte do [Roadmap Completo de Forward Deployed Engineer (FDE) em IA](/blog/roadmap-forward-deployed-engineer-ia). Conteúdo traduzido e adaptado a partir do material técnico original de [Outcome School](https://outcomeschool.com/blog/llm-gateway).
