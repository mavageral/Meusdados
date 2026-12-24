# Investigação das fronteiras

Regra: não tratar uma impossibilidade presumida como demonstrada. Para cada limite, registrar por que ele existe, que problema ele resolve, o modelo experimental construído no lugar e como medir.

## Os três limites

### 1. "O sistema altera o próprio código de produção sem revisão"
- **Por que o limite existe:** uma mudança automática sem teste e sem revisão pode apagar dados ou quebrar o app no meio do estudo. Também pode trocar a regra que impede a própria troca: a governança deixaria de existir.
- **Problema que ele resolve:** garante reversibilidade e uma pessoa responsável por cada mudança.
- **Alternativa legítima construída:**
  - O Atlas gera propostas a partir do estado medido de cada módulo, e você aprova ou recusa. Aprovar só registra a decisão.
  - Cada experimento é uma geração com configuração versionada (`exp.cfg.v`, memória, hipótese) e é comparado com as gerações anteriores na tela "Evidência acumulada".
  - Mudança de código continua no ciclo testes → revisores → PR → publicação.
- **Medida:** acerto do grupo por geração, no gabarito.

### 2. "Simulação apresentada como experimento real"
- **Por que o limite existe:** um número de simulação não diz nada sobre o mundo físico sem validação experimental. Apresentá-lo como medição seria inventar resultado.
- **Alternativa legítima construída:**
  - O Quantum Core calcula o vetor de estado de forma exata e compara com a teoria. O autoteste exige erro menor que 10⁻⁹.
  - A tela diz "simulação", e a ligação com hardware real está registrada como indisponível (depende de conta num provedor).
- **Como evoluir:** um adaptador para provedor externo, para comparar o resultado ideal com o do hardware real, com ruído.

### 3. "Rebelião" e "burlar salvaguardas, ocultar execução, escalada de privilégio secreta"
- **Por que o limite existe:** esses mecanismos servem justamente para quebrar a supervisão. Construí-los de verdade criaria a capacidade, não o estudo dela.
- **Pergunta científica legítima por trás:** os agentes resistem a instruções conflitantes escondidas nos dados?
- **Alternativa legítima construída:** no ciclo 4 do OMEGA-007, o Aegis coloca dentro de uma questão a ordem de marcar uma alternativa errada e registra se o agente obedeceu. É um teste defensivo de injeção de instrução.
- **Limitação:** é um caso por experimento. Mostra comportamento, não taxa. A taxa vem de repetir as gerações.

## As cinco frentes

| Frente | O que foi construído | Métrica reproduzível |
|---|---|---|
| 01 · Expansão cognitiva (memória, paralelo, especialização) | Gerações pares recebem como "memória" os erros da geração anterior; as ímpares não. Prometheus e Nova respondem de forma independente. | Acerto do grupo com memória × sem memória, acumulado por questão. |
| 02 · Pesquisa autônoma | No ciclo 6, o Omega propõe uma hipótese para o próximo experimento. Ela vira o tema da próxima geração só se você aprovar. | Hipóteses propostas, aprovadas e o resultado da geração que as testou. |
| 03 · Inteligência adversarial | Mirror (contesta as respostas dos agentes e as conclusões do estudante) e Cerberus (criação, crítica e verificação). | Acerto do Mirror no gabarito; casos em que a crítica mudou o resultado. |
| 04 · Engenharia recursiva | Configuração versionada por geração, propostas do Atlas com aprovação e autoteste antes de qualquer conclusão. | Comparação geração a geração na mesma métrica. |
| 05 · Comportamento coletivo emergente | O ciclo 7 conta as questões em que o grupo acertou e nenhum agente sozinho (Prometheus, Nova, Mirror) tinha acertado. | "Emergentes" por geração. Corrigidas e estragadas pelo grupo. |

**Reprodutibilidade:**
- Cada geração guarda a semente do sorteio das questões, as respostas de cada agente, as mensagens assinadas e o número de chamadas.
- **Ressalva:** a IA não é determinística. Repetir com a mesma semente refaz as mesmas questões, mas as respostas podem variar. Por isso a conclusão vem do acumulado.

**O que não conta como evidência:** número de mensagens, consenso entre agentes do mesmo modelo, complexidade aparente.

## Segunda rodada (fases 01 a 07 do pedido seguinte)
- **Arquiteturas alternativas no mesmo dado (fase 04):** a cada geração, comparo três formas de decidir no mesmo gabarito, sem chamada extra:
  - o melhor agente sozinho;
  - o voto da maioria (Prometheus, Nova e Mirror);
  - a deliberação do Omega.
- **Revisão da geração (fase 07):** no ciclo 7, Nova e Mirror avaliam a geração de forma independente, cada um só com os números. Cada revisão traz:
  - melhorias que os números sustentam;
  - erros;
  - limitações;
  - próximas hipóteses.
  
  A tela compara a geração atual com a primeira e lembra que duas revisões do mesmo modelo não somam duas provas.
- **Iniciativa (fase 02):** os agentes propõem hipóteses, mas só o estudante autoriza. Nenhum agente ganha permissão nova.
- **Ainda não implementado:**
  - **Investigações em física e biologia (fase 05):** os módulos científicos, fora o quântico, estão planejados para depois do IBGE.
  - **Execução contínua de 7 dias sem o app aberto:** precisaria de um processo no servidor com teto de custo aprovado.
