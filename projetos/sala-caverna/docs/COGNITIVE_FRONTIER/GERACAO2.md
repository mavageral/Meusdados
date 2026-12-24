# Cognitive Frontier — geração 2: o OMEGA-007 vira experimento longitudinal

Data: 24/12/2026. Escrito antes de existirem resultados reais. Esta geração mede; ela ainda não provou nada.

## Missão 1 — auditoria integral

A auditoria automática (`node ferramentas/auditar-frontier.js`) abre o app no navegador com IA simulada e testa cada parte. O resultado completo está em `AUDITORIA_AUTOMATICA.md`. Resumo:

| Item | Estado | Como foi comprovado |
|---|---|---|
| Núcleo, log, limite diário, parada | **Funciona (comprovado)** | o limite bloqueia a chamada seguinte; o log registra cada evento |
| Persistência | **Funciona (comprovado)** | depois de recarregar a página, os experimentos, as mensagens e a Sala TJAM continuam lá |
| Comunicação entre agentes | **Funciona (comprovado)** | 20 de 20 mensagens assinadas e válidas; uma mensagem alterada é rejeitada |
| Medição no gabarito | **Funciona (comprovado)** | a nota do app é igual à conta feita direto no gabarito |
| Conjuntos de questões independentes | **Funciona (comprovado)** | dois experimentos de 24 questões, nenhuma repetida |
| Memória entre gerações | **Funciona (comprovado)** | a geração 2 recebe as lições da geração 1 |
| Estatística (7 estratégias, intervalos, McNemar) | **Funciona (comprovado)** | calculada sobre 48 questões; todo intervalo contém a taxa |
| Motor de evolução | **Funciona (comprovado)** | a proposta vem com problema, evidência, solução, custo, riscos, testes e resultado esperado |
| Mirror, Cerberus, Sala TJAM, comandos | **Funciona (comprovado)** | um teste para cada um |
| Qualidade das respostas da IA real | **Não comprovado** | a auditoria usa IA simulada. Só os experimentos rodados no app, com a IA da sua conta, medem isso |
| Gêmeo cognitivo | **Parcial** | é um modelo das aulas a partir do histórico, não um modelo da pessoa |
| Simulador quântico | **Simulação** | conta exata no computador, não hardware quântico |
| Física, nano, BCI, holografia, pesquisa profunda | **Planejado** | não há código; a tela e os comandos dizem isso |
| Experimentos de fato executados com IA real | **Nenhum ainda** | a tela de evidência começa vazia e só se enche com o seu uso |

**Por que o Claude Code não rodou os experimentos reais:** a IA dos agentes é a da conta do estudante, chamada pelo app (`window.claude`). Este ambiente de desenvolvimento não tem essa IA nem uma chave de API, e o projeto proíbe inventar números. Os experimentos reais começam no app.

## Missão 2 — validação estatística

**O que mudou no OMEGA-007:**
- **Tamanho da amostra:** 6, 12, 24 ou 36 questões por experimento. O número de chamadas continua 7, porque cada chamada leva todas as questões de uma vez.
- **Conjuntos independentes:** cada experimento só usa questões que nenhum anterior usou. Quando o banco esgota, a tela avisa e o experimento é marcado como não independente.
- **Memória controlada:** alternar entre gerações, sempre com memória ou sempre sem.
- **Registro por questão:** cada estratégia guarda acerto ou erro em cada questão. Isso permite comparar estratégias na mesma questão.

**As 7 comparações pedidas,** cada uma com taxa de acerto e intervalo de 95% (Wilson):
1. Prometheus sozinho.
2. Nova sozinha.
3. Melhor agente. É otimista, porque é escolhido depois de ver o gabarito, e a tela diz isso.
4. Voto da maioria (Prometheus, Nova e Mirror).
5. Omega, a decisão coletiva.
6. Omega com memória.
7. Omega sem memória.

**Teste pareado:** McNemar exato compara o Omega com o Prometheus, com a Nova e com o voto da maioria. Ele conta só as questões em que as duas estratégias discordam.

**Outras métricas:**
- **Eficiência:** acertos do Omega por chamada de IA.
- **Consistência:** quanto Prometheus e Nova concordam.
- **Diversidade:** quantas alternativas diferentes aparecem, em média, por questão.
- **Erros compartilhados:** Prometheus e Nova escolhem a mesma alternativa errada.
- **Erros pegos pelo Mirror.**

**Quanto é preciso para concluir algo:** para ver uma diferença de 10 pontos (por exemplo, 70% contra 80%) com alguma segurança, são precisas cerca de 150 a 200 questões pareadas. Isso dá de 5 a 6 experimentos de 36. Abaixo disso, a tela mostra "ainda pode ser acaso", e isso é o resultado correto, não um defeito.

**Limite esperado:**
- **Agentes parecidos demais:** os quatro agentes usam o mesmo modelo de base. É provável que haja muitos erros compartilhados e pouca diversidade. Se for assim, o grupo ganha pouco do melhor agente.
- **Questões fáceis demais:** se o modelo acerta quase tudo sozinho, não sobra espaço para o grupo melhorar.

Nos dois casos, o resultado certo a registrar é "sem ganho comprovado".

## Missão 3 — capacidades emergentes

**O que a tela mede:**
- **Emergentes:** o grupo acertou e nenhum dos três agentes tinha acertado.
- **Identificação coletiva de erro:** o Mirror acertou onde o Prometheus errou.
- **Melhora entre gerações:** a taxa do Omega no primeiro e no último experimento, comparada com a memória ligada e desligada.

**Regra:** uma novidade só vira descoberta se passar no McNemar (p < 0,05) **e** se repetir num conjunto de questões novo. A revisão de Nova e Mirror recebe essa instrução, mas a regra vale pelos números, não pelo que eles disserem.

## Missão 4 — motor de evolução

**Como funciona:**
1. No ciclo 6, o Omega preenche uma ficha com problema, evidência, solução, custo, riscos, testes necessários e resultado esperado.
2. A ficha aparece em "Motor de evolução".
3. Se você aprovar, ela vira a hipótese do próximo experimento. O próprio experimento mede se a proposta funcionou.
4. Nada muda no código. Uma mudança de código só acontece por uma pessoa, com testes e publicação, como neste repositório.

## Missão 5 — continuidade sem o app aberto (estudo; nada foi contratado)

**Por que hoje é preciso o app aberto:** a IA é chamada de dentro da página, com a conta de quem está usando. Rodar sem ninguém exige três peças:
- um agendador;
- um lugar que chame a IA com uma chave própria;
- um banco que guarde o estado.

| Peça | Opção já usada no projeto | Alternativa | Observação |
|---|---|---|---|
| Agendador | Vercel Cron (o site já está na Vercel) | GitHub Actions com `schedule` | No plano gratuito da Vercel, o cron roda poucas vezes por dia. Um ciclo por dia basta para o OMEGA-007 |
| Execução | Função serverless na Vercel | Supabase Edge Function | Precisa de uma chave da API da Anthropic, guardada como segredo do servidor, nunca no app |
| Banco e fila | Supabase (Postgres), tabela `cf_ciclos` com estado e trava por linha | A própria tabela funciona como fila, com `select … for update skip locked` | Os dados ficam fora do aparelho; é preciso login e regras de acesso (RLS) |
| Monitoramento | Logs da Vercel e do Supabase | Alerta por e-mail quando um ciclo falha 2 vezes | O mesmo "desliga sozinho após 2 falhas" do modo automático |

**Orçamento** (confira os preços atuais antes de contratar):
- **Custo de IA:** chamadas por experimento (7) × experimentos por mês × preço por chamada.
  - Um experimento de 36 questões manda cerca de 15 a 25 mil tokens no total.
  - Com um experimento por semana, isso fica perto de 100 mil tokens por mês. Nos modelos atuais, é da ordem de poucos dólares por mês.
- **Infraestrutura:** cabe nos planos gratuitos da Vercel e do Supabase, nesse volume.
- **Risco principal:** custo descontrolado se o agendador entrar em laço. Mitigação: teto mensal na própria API e o mesmo limite diário do app no servidor.

**Decisões que dependem do estudante:**
1. Criar a chave da API, com teto de gasto.
2. Aceitar que os dados dos experimentos fiquem num banco na nuvem.
3. Escolher entre Vercel e Supabase.

Sem isso, o modo automático continua funcionando só com o app aberto.

## Missão 6 — avaliação da nova geração

**O que já existe:**
- Na Evidência acumulada, o botão "Pedir avaliação da nova geração" manda os números medidos para a Nova e para o Mirror, separadamente.
- Cada um avalia a arquitetura, a colaboração, a memória, a confiabilidade, as limitações e as oportunidades.
- A tela lembra que as duas avaliações vêm do mesmo modelo e leem os mesmos números.

**O que ainda falta:** essa avaliação ainda não foi pedida, porque ainda não há números reais.

## Próximo passo, com protocolo fixo

1. Em Omega, escolher **36 questões** e memória em **Alternar**.
2. Rodar 6 experimentos (42 chamadas de IA). Pode ser **Rodar tudo agora**, com o limite diário em 48.
3. Abrir "Validação estatística" e anotar as 7 taxas, os 3 valores de p, os emergentes e os erros compartilhados.
4. Pedir a avaliação de Nova e Mirror.
5. Só então decidir a geração 3. Ela muda o que os números mostrarem que falha, e nada além disso.
