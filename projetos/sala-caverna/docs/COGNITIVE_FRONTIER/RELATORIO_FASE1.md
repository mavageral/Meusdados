# Relatório Cognitive Frontier — Fase 1 (núcleo funcional)

## 1. Estado inicial
O app é um arquivo único (`projetos/sala-caverna/index.html`) em JavaScript puro. Ele roda como Artifact (runtime `window.claude`) e no site Vercel (shim + `api/claude.js` + Supabase). Não há worker nem fila no servidor. A auditoria completa está em `REPOSITORY_AUDIT.md`.

## 2. Arquitetura
O núcleo (Cognitive Core) é um bloco `<script>` próprio no mesmo arquivo, depois do app. Ele lê o app por funções existentes e nunca altera o código dele:
- **Lê do app:** `bancoIBGE`, `trilha`, `M.trilha`, `M.revisoes`, `frentes`.
- **Chama a IA por:** `aiJson`.
- **Persiste em:** `M.core`, salvo com `saveMain`.

| Peça | Função |
|---|---|
| `CF_MODS` | Registro de 23 módulos, com identificador, papel, dependências, permissões e estado medido na hora: real, parcial, simulação, planejado ou indisponível. |
| `cfLog` / `cfEmit` / `cfOn` | Log auditável (até 300 eventos) e barramento de eventos. |
| `cfIA` | Única porta para a IA. Tem limite diário configurável (6, 12 ou 24 chamadas), registra tempo e falhas e usa `semPerfil:true`, ou seja, não envia dados pessoais. |
| `cfMsg` / `cfVerif` | Protocolo de mensagens entre agentes. Campos: emissor, destinatário, experimento, objetivo, contexto, hipótese, evidências, confiança, incertezas, pedido e hora. A assinatura é HMAC-SHA256 do WebCrypto, sem dependência nova. |
| `cfAutoteste` | 13 testes determinísticos: registro, dependências, estados, simulador quântico contra a teoria, sorteio reproduzível, normalização de respostas da IA e assinatura (incluindo detectar mensagem alterada). |

## 3. Implementações

**Arquivos alterados:**
- `index.html`: bloco Cognitive Frontier e item no menu ⋯.
- `ferramentas/testes/yaad1.test.js`: um cenário novo.

**Arquivos novos:** `RELATORIO_FASE1.md` e `FRONTEIRAS.md`.

**Funcionalidades (menu ⋯ → Cognitive Frontier):**
- **Observatório:** contagem por estado, uso de IA no dia, limite, standby, "Parar tudo agora", módulos por camada, propostas do Atlas e log.
- **Omega (Control Center):** experimento OMEGA-007 em 7 ciclos, um por dia, que podem ser liberados no mesmo dia. Tem pausar, retomar e encerrar, os 9 agentes, as mensagens com a conferência das assinaturas, indicadores medidos no gabarito, evidência acumulada por geração e as hipóteses propostas pelos agentes.
- **Laboratórios:**
  - Mirror: contesta uma conclusão do estudante e dá um teste para fazer no papel.
  - Cerberus: criação, crítica e verificação no gabarito, numa questão que o estudante errou.
  - Quantum Core: simulador exato de até 3 qubits com as portas H, X, Y, Z, S, T e CNOT, quatro circuitos prontos e medição de 100 disparos.
  - Mapa do conhecimento (2D): mostra o nível de cada aula, a partir do histórico real.
- **Sala TJAM:**
  - Tem as 10 disciplinas, com o edital de 2019 só como referência.
  - O texto colado vira árvore de estudo pelo Prometheus. O Chronos guarda a versão e a data da fonte, e o Cerberus confere cada tópico contra o texto colado (determinístico).
  - Fica fora da agenda e das frentes até a prova do IBGE.
- **Comandos:** os 17 comandos operacionais. Cada um faz uma ação real ou diz que ainda não existe.

## 4. Integrações
- **Conectado:**
  - IA do Claude (Artifact) ou `api/claude.js` (site).
  - Banco de questões, trilhas, revisões e frentes do app.
  - WebCrypto.
- **Depende de configuração externa:**
  - Pesquisa com fonte rastreável (conector de busca).
  - Hardware quântico real (conta num provedor).
  - Execução 24 horas (worker no servidor com teto de custo aprovado).

## 5. Testes
- Cenário novo na bateria. Ele confere:
  - observatório e estados honestos;
  - os 13 autotestes;
  - o OMEGA-007 completo nos 7 ciclos, com métrica igual à conta feita direto no gabarito;
  - todas as assinaturas válidas e a mensagem alterada detectada;
  - proposta, histórico e uso de IA registrados (7 chamadas);
  - o bloqueio do limite diário;
  - o Mirror e o Cerberus;
  - o circuito de Bell com 50/0/0/50;
  - a árvore TJAM, com o tópico inventado marcado "Conferir no edital";
  - que a TJAM não entra nas frentes;
  - um comando real e um comando não implementado que não finge resultado.
- O resultado da bateria completa está no ROTA (§81).

## 6. Capacidades
- **Funciona de fato:**
  - núcleo, registro, log, limites e assinatura;
  - OMEGA-007 com métricas no gabarito;
  - Cerberus e Mirror;
  - simulador quântico exato;
  - mapa 2D;
  - fluxo da Sala TJAM;
  - comandos.
- **Parcial:**
  - gêmeo cognitivo (ainda não separa reconhecer de aplicar por conceito);
  - Chronos (não compara versões de lei);
  - Argus;
  - motor de pesquisa.
- **Simulação:** Quantum Core. É cálculo clássico e está sempre rotulado assim.
- **Planejado:** física, Nanomatrix, BCI e 3D.

## 7. Limitações
- **Standby:** só roda com o app aberto. Não existe processo no servidor.
- **Mesmo modelo:** os agentes usam o mesmo modelo de IA, então concordância entre eles não é confirmação independente. Só o gabarito é.
- **Amostra:** 6 questões por experimento é pouco. Uma diferença só passa a ter peso depois de vários experimentos (a tela avisa).
- **Chave da assinatura:** fica no próprio armazenamento do estudante. Detecta alteração acidental ou feita fora do protocolo, mas não protege contra quem tem acesso total aos dados.
- **Custo:** o runtime não informa tokens nem custo em reais. O app mede só número de chamadas e tempo.

## 8. Próxima missão
- **Até 31/01:** só o que vale ponto no IBGE. O Cognitive Frontier fica disponível, mas não entra na agenda.
- **Fevereiro:**
  - gêmeo por conceito (reconhecer, compreender, aplicar);
  - pesquisa com citações;
  - comparação de versões (Chronos).
- **Depois:** Sala TJAM com aulas e questões geradas e verificadas, e laboratório de física.
