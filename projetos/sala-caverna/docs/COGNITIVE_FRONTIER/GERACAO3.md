# Cognitive Frontier — geração 3: condições para o Omega conduzir as próprias investigações

Data: 24/12/2026. Os resultados abaixo vêm de testes automáticos com IA simulada e dados sintéticos. Nenhuma investigação com a IA real foi feita ainda: ela roda na conta do estudante, dentro do app.

## 1. Diagnóstico da arquitetura (Missão 1: autoconhecimento)

O app calcula o mapa de capacidades a partir dos dados, e ele aparece na aba **Evolução**. A regra é: uma tela pronta não conta como capacidade comprovada.

| Capacidade | Estado hoje | Evidência | Limite |
|---|---|---|---|
| Medir respostas no gabarito | comprovada | autoteste e auditoria automática | — |
| Comunicação autenticada | comprovada | assinaturas válidas; alteração detectada | não protege contra quem acessa o aparelho |
| Persistência entre sessões | comprovada | os dados continuam depois de recarregar | só neste aparelho |
| Grupo melhor que o melhor agente | sem evidência suficiente | nenhum experimento com IA real | os agentes usam o mesmo modelo |
| Memória melhora o desempenho | sem evidência suficiente | idem | precisa de muitas questões |
| Iniciativa de pesquisa | implementada, nunca usada | testada com IA simulada | depende de haver dados |
| Autoaperfeiçoamento (Singularity Lab) | implementada, nunca usada | comprovou e refutou corretamente em dados sintéticos | só melhora a forma de decidir; não muda o modelo nem o código |
| Autonomia operacional | parcial | fila, retomada, teto e pedidos testados | só com o app aberto |
| Continuidade sem o app | planejada | seção 9 | precisa de servidor e de autorização de custo |
| Pesquisa em fontes externas | parcial | busca ao vivo só nas Oportunidades | o motor de pesquisa não lê a internet |
| Argus, física, nano, interface cérebro-máquina | planejada | sem código | — |

- **Dependências externas:**
  - a IA da conta, chamada pelo app (`window.claude`);
  - o armazenamento do navegador;
  - o app aberto.
- **Limitações cognitivas:**
  - o mesmo modelo de base em todos os agentes, o que reduz a diversidade e faz os erros coincidirem;
  - nenhuma fonte externa durante a pesquisa;
  - testes limitados ao cardápio executável.
- **Gargalos:**
  - o limite diário de chamadas;
  - as chamadas em sequência;
  - o banco de questões finito.
- **Recursos que ainda faltam:**
  - servidor com chave de API e teto de gasto;
  - mais questões com gabarito;
  - um segundo modelo de IA, para haver diversidade de verdade.

## 2. Plano seguido

| Ordem | O quê | Por quê |
|---|---|---|
| 1 | Registro por questão (alternativa e confiança de cada agente) | Sem isso nada mais pode ser medido |
| 2 | Singularity Lab com linguagem fechada e julgamento prospectivo | É a única forma de autoaperfeiçoamento que dá para comprovar sem mudar código |
| 3 | Memória evolutiva com idade | Investigações futuras usam o passado sem confundi-lo com evidência atual |
| 4 | Motor de iniciativa determinístico | As perguntas nascem dos dados e custam zero chamadas |
| 5 | Protocolo coletivo com retomada | 4 papéis divergentes; cada passo fica salvo |
| 6 | Atlas e cardápio executável | A saída da IA nunca vira código nem permissão |
| 7 | Autonomia, universo e painel | Por último, porque dependem dos anteriores |

## 3. Componentes construídos

- **Registro por questão:** cada experimento guarda, para cada questão, a alternativa e a confiança de Prometheus, Nova, Mirror e Omega.
- **Research Initiative Engine** (aba Pesquisa → "Procurar lacunas agora", sem IA). Ele detecta:
  - erros compartilhados por matéria e relação entre áreas;
  - contradições entre Prometheus e Nova;
  - confiança mal calibrada do Omega;
  - evidência insuficiente e efeito da memória não comprovado;
  - aulas frágeis do estudante;
  - tópicos do TJAM a conferir;
  - questões deixadas em aberto.
  
  Cada pergunta recebe relevância e viabilidade (pelo custo em chamadas), e a prioridade é relevância × viabilidade.
- **Protocolo coletivo** (4 chamadas, só com a sua autorização):
  1. Prometheus investiga.
  2. Nova propõe hipóteses concorrentes e questiona a do Prometheus.
  3. Mirror aponta o que contradiz cada hipótese e qual teste a refutaria.
  4. Omega escolhe uma hipótese e um teste executável, define subobjetivos, registra perguntas novas e pede recursos.
  5. Atlas valida a escolha e Daedalus executa.
  
  Cada passo fica salvo: se a investigação cair no meio, ela retoma de onde parou sem repetir chamadas.
- **Cardápio executável:**
  - uma estratégia nova, que vai para o Singularity Lab;
  - um experimento focado numa matéria, programado para o próximo OMEGA-007;
  - uma ação de estudo;
  - nenhum teste, e a pergunta fica em aberto.
- **Memória evolutiva:** 8 tipos (validado, rejeitado, erro recorrente, método, experimento, decisão, desempenho, questão em aberto). Ela se preenche sozinha e não duplica registros. O que tem mais de 14 dias ou 3 gerações entra nas investigações marcado como "antigo".
- **Singularity Lab:**
  - **Estratégias:** cada uma é uma regra de decisão escrita numa linguagem fechada (agente, maioria, mais confiante, voto com pesos, limiar). É sempre dado, nunca código.
  - **Julgamento prospectivo:** um protótipo só é julgado em questões medidas depois que ele existe.
  - **Comprovada:** pelo menos 50 questões novas, vitória sobre a produção com McNemar p < 0,05 e ganho repetido nas duas metades dos experimentos.
  - **Refutada:** pelo menos 50 questões novas sem ganho.
  - **Produção:** só muda com resultado comprovado e o seu clique.
- **Evolution Engine:** cada ciclo mostra os 8 passos com ✓ ou ○. Uma melhoria só é declarada com os 8 cumpridos.
- **Autonomia:** quando ligada, com o modo automático do app ligado, a pesquisa automática:
  - procura lacunas e investiga uma pesquisa **autorizada** por vez;
  - retoma as interrompidas;
  - respeita o teto próprio (4, 8 ou 16 por dia) e o limite global;
  - registra tudo no log;
  - pede recursos em vez de se dar recursos.
- **Universo do conhecimento:** grafo navegável que liga disciplinas, aulas, matérias do banco, experimentos, agentes, pesquisas, hipóteses, estratégias, descobertas e fontes. Ele lista as relações ainda não investigadas, como aulas frágeis e matérias com erro sem nenhuma pesquisa ligada.
- **Painel de evolução:** mostra:
  - módulos funcionando, pesquisas iniciadas, hipóteses formuladas e refutadas;
  - descobertas reproduzidas e aprendizado acumulado;
  - custo por experimento e melhorias propostas e aprovadas;
  - linha do tempo de desempenho (Chronos), o mapa de capacidades e as limitações.

## 4. Testes e evidências

- **Cenário novo na bateria** ("Cognitive Frontier G3"), em 375 e 390 px:
  - registro por questão;
  - lacunas detectadas;
  - interrupção no Mirror seguida de retomada sem repetir o Prometheus;
  - 3 hipóteses concorrentes com status;
  - protótipo julgado só em dados novos (24 questões, "em teste");
  - memória com decisão e questão em aberto;
  - abas sem rolagem lateral e universo navegável;
  - pesquisa automática dentro do teto, e pedido de recurso quando o teto é atingido;
  - Atlas recusando estratégia inválida ou repetida;
  - produção recusando estratégia não comprovada.
- **Auditoria automática** (`node ferramentas/auditar-frontier.js`), com dados sintéticos de efeito conhecido:
  - o Singularity Lab declarou **comprovada** a estratégia melhor e **refutada** a pior;
  - ele recusou uma estratégia com tipo arbitrário;
  - repetir a sincronização da memória não duplicou registros.
- **Teste exploratório:** a produção só aceitou trocar para a estratégia comprovada.

### Revisões independentes
- **Segurança:** nenhum ponto grave. Os 5 médios foram corrigidos:
  - "Parar tudo" interrompe a investigação entre um passo e outro;
  - a pesquisa automática usa a trava entre abas;
  - uma pesquisa só **propõe** o tamanho do experimento, que vale com o toque do estudante e depois volta ao valor anterior;
  - nenhum texto consegue fechar o bloco `<dados>`;
  - a mesma investigação não roda duas vezes ao mesmo tempo.
  
  Menores corrigidos:
  - 2 falhas seguidas devolvem a pesquisa para autorização;
  - uma pesquisa presa "em andamento" vira "interrompida" ao abrir o app;
  - valores dos botões validados e chamadas contadas por pesquisa;
  - "comprovada" ficou mais rigorosa: usa a data de início do experimento e divide p < 0,05 pelo número de protótipos.
- **Interface:** aprovada com ajustes. Os 2 graves foram corrigidos:
  - o foco não pula mais para o "Autorizar" da pergunta seguinte;
  - os cartões ganharam estilo.
  
  Médios corrigidos:
  - linguagem simples ("importância alta · custa 4 usos da IA", "ainda pode ser acaso");
  - resumo no topo da aba Evolução, com 4 números principais;
  - mapa e limitações recolhidos;
  - títulos de seção de verdade para leitor de tela;
  - aviso visível quando o modo automático está desligado;
  - ligações do mapa como botões marcados;
  - anúncio das mudanças de estado.
- **Testes de regressão** cobrem as três correções principais: parar sem gasto, plano só com toque e foco preservado. A bateria completa ficou em 878 de 878.

## 5. Limitações remanescentes

- Nenhuma investigação com IA real foi feita. Todas as capacidades marcadas "nunca usada" continuam sem prova de valor.
- O autoaperfeiçoamento comprovável é estreito: ele melhora a forma de combinar os agentes, não o raciocínio de cada um. Mudar o modelo ou o código continua sendo trabalho humano revisado.
- Com o mesmo modelo nos agentes, o ganho possível é pequeno. Se for zero, o resultado correto é dizer isso.
- Cada estratégia precisa de pelo menos 50 questões novas para ser julgada, cerca de 2 experimentos de 36. O banco tem tamanho finito.
- A autonomia depende do app aberto.

## 6. Recursos necessários

| Recurso | Para quê | Quem decide |
|---|---|---|
| Uso real: 6 experimentos de 36 questões e 3 a 5 investigações | Primeira evidência de verdade | Estudante |
| Servidor (Vercel Cron ou GitHub Actions) e banco (Supabase), com chave de API e teto de gasto | Continuidade sem o app | Estudante (custo e dados na nuvem) |
| Mais questões com gabarito | Amostras independentes maiores | — |
| Segundo modelo de IA | Diversidade real entre agentes | Estudante (custo) |

## 7. Arquitetura de continuidade (Missão 9 — só proposta, nada contratado)

- **Agendador:** Vercel Cron, uma vez por dia, chama `/api/cf-tick`. Alternativa: GitHub Actions com `schedule`.
- **Fila:** uma tabela no Supabase, `cf_tarefas(id, tipo, estado, passo, tentativas, proxima_em, custo)`. Cada execução pega uma tarefa autorizada com trava por linha (`for update skip locked`).
- **Execução:** função no servidor com a mesma lógica do app (protocolo, cardápio, Atlas). A chave da API fica só como segredo do servidor.
- **Persistência:** os mesmos objetos de hoje (`pesq`, `memv`, `estr`, `hist`) em tabelas com regras de acesso (RLS), sincronizados com o app quando ele abre.
- **Recuperação de falhas:**
  - cada passo é salvo antes do seguinte;
  - erro faz a tarefa voltar para a fila com espera crescente (1 h, 4 h, 24 h);
  - depois de 3 falhas, a tarefa fica "interrompida" e aparece para o estudante.
- **Custos:**
  - teto mensal na própria API, mais o limite diário replicado no servidor;
  - uma investigação custa 4 chamadas, e um experimento de 36 questões custa 7;
  - no volume de 1 experimento e 2 investigações por semana, a infraestrutura cabe nos planos gratuitos, e a IA custa poucos dólares por mês. Confira os preços antes.
- **Monitoramento:** log de cada execução e alerta quando uma tarefa falha 3 vezes.

## 8. Próxima missão recomendada

**Missão 4: primeira evidência real.** Não construir nada novo:
1. Rodar 6 experimentos de 36 questões com memória alternada.
2. Procurar lacunas e autorizar as 3 de maior prioridade.
3. Investigar as 3.
4. Esperar o Singularity Lab acumular 50 questões novas por protótipo.
5. Pedir a avaliação de Nova e Mirror.

Só então decidir o que a geração 4 deve mudar, com base no que falhou nos números.
