# IAD 1
## Auditoria de maturidade, análise de lacunas e plano mestre de evolução

**Documento de direção de produto e execução técnica para Claude / Claude Code**  
**Versão:** 1.0 · **Data:** 02 de dezembro de 2026  
**Base visual:** composição enviada pelo responsável do projeto, intitulada “Yaad1 · todas as telas (dados de exemplo, 390 px)”, com 16 telas numeradas.

> **Diretriz central:** evoluir o IAD 1 de uma experiência visual centrada em um curso de preparação para concurso para uma infraestrutura de inteligência de trajetórias humanas, preservando e integrando o que já funciona.

---

## Como usar este documento

Este material deve ser colocado no repositório do projeto e fornecido ao Claude Code como especificação de produto, referência visual e comando de execução. Ele contém: (1) o que foi observado na imagem; (2) o que é recomendação estratégica; (3) o que precisa ser confirmado no código; e (4) instruções para auditar, planejar, implementar, testar e documentar.

**Não trate a imagem como prova de que as funções estão implementadas.** A imagem demonstra uma visão de interface, não confirma banco de dados, APIs, lógica, persistência, segurança ou comportamento real.

### Índice

1. Resumo executivo e decisão estratégica  
2. Escopo, evidências e limites da análise  
3. Pontos fortes a preservar  
4. Inventário e diagnóstico das 16 telas  
5. Doze frentes estratégicas de evolução  
6. Diretrizes de experiência e identidade visual  
7. Arquitetura-alvo e modelo conceitual  
8. Dados, inteligência, segurança e transparência  
9. Roadmap técnico e prioridades  
10. Critérios de aceitação e métricas de sucesso  
11. Protocolo de auditoria e execução segura  
12. Comando mestre para Claude Code  
13. Apêndice visual e checklist de entrega


# 1. Resumo executivo e decisão estratégica

O projeto já apresenta uma base visual com 16 telas relacionadas à preparação para o concurso de Recenseador do IBGE: Hoje, Sala Viva, quatro visões de Evolução, Diário, curso, aulas, tutor, jogos, frases da apostila, simulado, prova anterior, Forja de Erros e Chat.

A aplicação demonstra uma primeira trajetória educacional concreta. A oportunidade estratégica é fazer dessa trajetória uma aplicação do IAD 1, e não a definição inteira do produto.

### Decisão de produto

**O IAD 1 deve funcionar como um sistema de inteligência que ajuda uma pessoa a compreender sua realidade, identificar possibilidades, escolher trajetórias viáveis, desenvolver competências, agir e recalcular o caminho quando a vida mudar.**

O concurso do IBGE permanece como uma trajetória importante e deve continuar funcionando. Não se deve removê-lo, escondê-lo ou reescrevê-lo por causa da expansão da visão do produto.

### O que não fazer

- Não reconstruir o aplicativo do zero sem evidência técnica de que isso é necessário.
- Não trocar a identidade visual atual por um template genérico.
- Não criar telas novas que apenas repitam as atuais.
- Não apresentar recomendações fictícias como oportunidades reais.
- Não confundir cartão visual com funcionalidade implementada.
- Não criar um chatbot isolado que desconhece os módulos e o histórico autorizado do usuário.
- Não alterar banco de dados ou remover dados sem migração segura, backup e justificativa.

### O que fazer

1. Auditar o repositório e estabelecer a situação real de cada funcionalidade.
2. Preservar e testar a experiência educacional existente.
3. Definir um contexto de usuário compartilhado e o motor ROTA.
4. Implementar progressivamente Minha Vida, Duas Faixas, Modo Vida Real, Radar, Ponte e Recalculadora de Rota.
5. Conectar os módulos atuais à inteligência compartilhada.
6. Medir se o IAD 1 ajuda as pessoas a realizar ações significativas fora do aplicativo.


# 2. Escopo, evidências e limites da análise

## 2.1 Evidência visual examinada

Foi examinada a imagem de referência enviada em 02/12/2026, com 16 telas em layout de apresentação, largura de referência indicada de 390 px e menção explícita a “dados de exemplo”. A imagem original está incluída neste pacote em `assets/referencia_telas_completas_2026-12-02.jpg`.

## 2.2 O que a imagem permite afirmar

- Há uma direção visual escura, com acentos em laranja e cartões.
- A interface está organizada em módulos e experiências diferentes.
- A trajetória educacional do IBGE ocupa o centro da experiência representada.
- Existem conceitos promissores, como Sala Viva, Tutor, Evolução, Árvore e Forja de Erros.

## 2.3 O que a imagem não permite confirmar

Não é possível concluir pela imagem se existem ou funcionam: autenticação, persistência, banco de dados, sincronização, integração entre módulos, tutor com contexto, motor de recomendação, fontes de oportunidades, métricas reais, controles de privacidade, acessibilidade, modo offline, notificações, testes ou monitoramento.

Esses pontos devem ser classificados pelo Claude Code após inspeção do repositório e execução do produto.

## 2.4 Linguagem obrigatória de diagnóstico

Ao auditar, classifique cada item como:

- **Implementado e testado:** comportamento comprovado por código e teste/execução.
- **Implementado parcialmente:** há estrutura, mas falta parte relevante do fluxo.
- **Somente interface/protótipo:** há representação visual, sem lógica completa comprovada.
- **Não encontrado:** não foi localizado no repositório examinado.
- **Não verificável:** dependência, credencial, ambiente ou acesso impede a confirmação.

Não declare “não existe” apenas porque não aparece na imagem. Não declare “está pronto” apenas porque existe uma tela.


# 3. Pontos fortes a preservar

## 3.1 Identidade visual

Preservar a linguagem visual escura, os acentos laranja, os cartões, os contrastes e a atmosfera tecnológica. O objetivo é refinamento, não reinvenção estética.

**Ajustar:** legibilidade de textos secundários, hierarquia tipográfica, consistência de espaçamento, estados de interação, contraste, áreas de toque e estados vazios.

## 3.2 Organização modular

A separação entre Hoje, Sala Viva, Evolução, Diário, Curso, Aula, Tutor, Simulados, Provas e Forja de Erros é uma base útil. Os módulos devem compartilhar contexto e dados quando houver justificativa, sem perder responsabilidades claras.

## 3.3 Sala Viva e trilha educacional

A Sala Viva apresenta potencial como ambiente de aprendizagem personalizado. Preservar o percurso do curso do IBGE, aulas, conteúdos, atividades e progresso.

## 3.4 Tutor integrado à aula

O tutor pode se tornar um diferencial se conhecer, com autorização, o conteúdo da aula, o nível do estudante, os erros recentes e as metas atuais. Deve explicar, orientar e encaminhar para ações verificáveis, em vez de responder de maneira genérica.

## 3.5 Forja de Erros

É um dos conceitos mais promissores. Deve evoluir de uma lista de erros para um ciclo: registrar erro → classificar causa provável → explicar → recomendar recuperação → agendar revisão → verificar retenção. A causa não deve ser afirmada com certeza sem evidência.

## 3.6 Simulados e provas anteriores

Preservar a capacidade de praticar e avaliar. Diferenciar questões oficiais, questões adaptadas e questões autorais. Guardar origem, ano, banca, cargo, assunto e gabarito quando essas informações forem verificadas.


# 4. Inventário e diagnóstico das 16 telas

As observações abaixo se limitam à composição visual enviada. São recomendações de produto e UX; o estado técnico real precisa ser confirmado.

| Nº | Tela observada | Valor atual | Melhoria recomendada |
|---:|---|---|---|
| 01 | Hoje | Porta de entrada com objetivo, contagem, chamada para ação e cartões. | Transformar em painel contextual: “qual é o próximo passo mais útil hoje e por quê?”. Exibir prioridade, motivo, tempo estimado e alternativa curta. |
| 02 | Sala Viva | Centraliza curso, módulos e áreas de aprendizagem. | Personalizar por domínio, ritmo, disponibilidade, dificuldade e objetivo. Não virar apenas catálogo de cartões. |
| 03 | Evolução — Panorama | Apresenta visão geral de indicadores e progresso. | Mostrar tendências reais, evolução por competência, retenção e explicação de cada métrica. Evitar gráficos vazios sem orientação. |
| 04 | Evolução — Provas | Separa desempenho em provas. | Exibir acerto por assunto, tempo por questão, evolução entre provas e lacunas prioritárias. |
| 05 | Evolução — Metas | Separa metas do restante da evolução. | Tornar metas adaptáveis a mudanças de contexto; explicar metas recalculadas e permitir aceitar/editar. |
| 06 | Evolução — Árvore | Representa visualmente desenvolvimento. | Mostrar competências, pré-requisitos, evidências, níveis de domínio e próximos nós possíveis. Evitar gamificação sem significado. |
| 07 | Diário | Calendário para organizar estudo. | Integrar disponibilidade, compromissos, sessões realizadas, pausas, retomadas e replanejamento. |
| 08 | Curso da prova (40 aulas) | Estrutura um curso objetivo. | Informar objetivos, pré-requisitos, duração, fonte, dificuldade e critério de domínio de cada aula. |
| 09 | Aula 101 | Conteúdo textual organizado. | Incluir objetivos, fonte/referência, exemplos, resumo, checagem de compreensão e conexão com questões. |
| 10 | Aula + tutor | Combina conteúdo e assistência. | Fazer o tutor usar contexto da aula e histórico educacional autorizado, citar a base do conteúdo e admitir incerteza. |
| 11 | Aula — jogo bate e volta | Exercício ativo e rápido. | Dar feedback explicativo, variar dificuldade e programar recuperação de erros. |
| 12 | Frases da apostila | Exercício de completar frases. | Complementar memorização com compreensão, explicação com palavras próprias e aplicação. |
| 13 | Simulado completo | Avaliação prática. | Reproduzir condições configuráveis, tempo, análise por assunto, revisão e plano de recuperação. |
| 14 | Prova real 2010 | Acesso a prova anterior. | Validar origem e integridade; catalogar metadados, gabarito e justificativas. Sinalizar conteúdo antigo quando relevante. |
| 15 | Forja de Erros | Conceito de recuperação de aprendizagem. | Criar memória estruturada de erros, causas prováveis, plano de correção e reavaliação espaçada. |
| 16 | Chat (botão C) | Ponto de acesso a conversa/assistente. | Integrar contexto da tela, trajetória, dados autorizados e recomendações do ROTA; permitir correção e controle de memória. |

### Separação necessária nas telas de Evolução

Cada painel deve responder a uma pergunta distinta:

- **Panorama:** como estou evoluindo no conjunto?
- **Provas:** estou demonstrando domínio em avaliação?
- **Metas:** meu plano continua realista e estou avançando?
- **Árvore:** quais competências foram desenvolvidas e quais são os próximos pré-requisitos?

Se não houver dados, mostrar estado vazio útil: explicar o dado necessário e oferecer a ação para começar a coletá-lo. Não preencher com números demonstrativos sem identificação clara.


# 5. Doze frentes estratégicas de evolução

Estas frentes convertem a visão original em capacidades do produto. A ordem abaixo não significa que tudo deva ser construído simultaneamente.

## 5.1 Núcleo de Inteligência e motor ROTA

ROTA significa **Realidade → Oportunidades → Trajetórias → Ação**. É o ciclo decisório que deve conectar os módulos.

- Realidade: compreender contexto atual e restrições declaradas.
- Oportunidades: identificar possibilidades verificáveis e compatíveis.
- Trajetórias: comparar caminhos, requisitos, riscos, custos e etapas.
- Ação: recomendar o próximo passo executável e acompanhar resultado.

O ciclo deve se repetir quando houver novos dados, feedback ou mudança de contexto. Recomendações devem ser explicáveis: mostrar fatores usados, origem dos dados, data e incertezas.

![Diagrama do motor ROTA](assets/motor_rota.png)

## 5.2 Minha Vida — diagnóstico contínuo

Criar uma área de perfil contextual, preenchida voluntariamente e atualizável. Campos possíveis, conforme necessidade e consentimento: escolaridade, experiência, interesses, objetivos, situação profissional, disponibilidade de tempo, recursos, localidade, competências autodeclaradas e barreiras práticas.

Regras:
- Coletar apenas o necessário para uma finalidade clara.
- Explicar por que cada dado é solicitado.
- Permitir revisar, corrigir, exportar ou excluir dados conforme direitos aplicáveis.
- Evitar inferir atributos sensíveis ou tomar decisões de alto impacto apenas por inferência automatizada.
- Não transformar o diagnóstico em formulário longo obrigatório para acessar o aplicativo.

## 5.3 Duas Faixas — vida real e construção de futuro

O sistema deve apoiar simultaneamente:

**Faixa 1 — Vida real / agora:** renda, emprego, necessidades imediatas, família, tempo, recursos, estabilidade e apoio próximo.  
**Faixa 2 — Construção / futuro:** educação, qualificação, carreira, projetos, competências e objetivos de médio/longo prazo.

As faixas se comunicam. O IAD 1 não deve forçar a pessoa a abandonar o futuro para resolver o presente, nem ignorar necessidades imediatas em nome de um plano distante.

![Diagrama Duas Faixas](assets/duas_faixas.png)

## 5.4 Radar de Oportunidades

Identificar oportunidades externas compatíveis com localização e critérios escolhidos pelo usuário: vagas, concursos, processos seletivos, cursos, bolsas, programas públicos, empreendedorismo e trabalho remoto, conforme disponibilidade de fontes confiáveis.

Cada oportunidade deve conter, quando aplicável:
- título, organização e tipo;
- localidade e modalidade;
- requisitos e prazo;
- fonte/link verificável;
- data de consulta e última atualização;
- custo, remuneração ou condições, somente se publicados e verificados;
- compatibilidade explicada e lacunas do usuário;
- aviso de que regras e prazos podem mudar.

Não inventar vagas, salários, editais, disponibilidade ou datas. Se não houver fonte atual, declarar que não foi possível verificar.

## 5.5 Ponte — competências para oportunidades

Traduzir uma oportunidade em requisitos e comparar com competências/evidências do usuário. Produzir uma análise de lacunas e um plano de desenvolvimento.

O sistema deve distinguir: competência declarada, competência praticada e competência comprovada por evidência. Não afirmar que alguém domina algo apenas porque concluiu uma aula.

## 5.6 Modo Vida Real e Recalculadora de Rota

Permitir que o usuário sinalize mudanças: novo emprego, menos tempo, mudança de cidade, interrupção, dificuldade, perda de acesso à internet ou alteração de objetivo.

O sistema deve:
1. registrar a mudança com consentimento;
2. explicar quais partes do plano serão afetadas;
3. apresentar uma proposta revisada;
4. preservar o que continua válido;
5. oferecer alternativas leves e completas;
6. permitir aceitar, editar ou rejeitar a revisão;
7. guardar histórico de versões do plano.

Não penalizar automaticamente a pessoa por interrupções. Não pressupor que toda mudança deve alterar a meta final.

## 5.7 Currículo Vivo e mapa de competências

Criar um registro evolutivo de conhecimentos, habilidades, experiências, projetos e evidências. Cada competência deve ter origem, data, nível de confiança, evidência e possibilidade de revisão.

Conectar esse mapa à Árvore da Evolução e à Ponte de Oportunidades. Não criar “certificações” fictícias ou equivalências não reconhecidas.

## 5.8 Hoje — painel de próxima ação

A tela Hoje deve responder: “Qual é a ação mais útil que posso realizar agora?”. Mostrar:
- ação sugerida;
- motivo da recomendação;
- duração estimada e esforço;
- vínculo com objetivo/trajetória;
- alternativa para pouco tempo;
- botão para adiar, editar ou descartar;
- atualização após conclusão.

A recomendação deve considerar dados reais disponíveis e não pode simular personalização se usa apenas regra estática.

## 5.9 Ecossistema de aprendizagem e IBGE como primeira trajetória

Manter curso, aulas, tutor, exercícios, simulados, provas e Forja de Erros. Conectar os dados em um ciclo pedagógico coerente: aprender → praticar → avaliar → identificar lacunas → revisar → verificar retenção.

O curso do IBGE deve funcionar como primeira implementação completa de uma trajetória de desenvolvimento. Não retirar seu destaque atual sem uma estratégia de navegação que mantenha o acesso simples.

## 5.10 Assistente contextual (Chat / botão C)

O assistente deve ser uma interface transversal do IAD 1. Precisa saber em qual tela/atividade o usuário está e acessar apenas o contexto autorizado e necessário.

Requisitos:
- explicar recomendações e fontes;
- distinguir fatos, inferências e sugestões;
- reconhecer incerteza;
- não inventar informações externas;
- permitir ao usuário corrigir dados;
- permitir revisar e controlar memória/contexto;
- não executar ações externas, compras, inscrições ou envios sem confirmação apropriada.

## 5.11 Rede de apoio e pontos de apoio

Preparar arquitetura para conectar pessoas a serviços, instituições, grupos, orientação e apoio local, quando houver fontes verificadas e consentimento. Não publicar dados pessoais nem expor localização precisa sem autorização. Não prometer disponibilidade de serviço sem confirmação.

Essa frente pode ser posterior ao núcleo ROTA, mas o modelo de oportunidades deve permitir evoluir sem reconstrução.

## 5.12 Governança, segurança e medição de impacto

Implementar privacidade desde a concepção, controle de acesso, minimização de dados, trilhas de auditoria, proteção de segredos, backups e testes. Documentar limites da IA e regras para recomendações.

A métrica central sugerida é **percentual de usuários que realizam uma próxima ação significativa em até 14 dias após uma orientação do sistema**, com definição operacional, consentimento e medição que respeite privacidade.

Outras métricas: qualidade das recomendações, oportunidades verificadas/aproveitadas, retomada após interrupções, competências demonstradas, progresso de objetivos, retenção pedagógica, conclusão de tarefas e satisfação. Não otimizar apenas tempo de tela ou quantidade de mensagens.


# 6. Diretrizes de experiência e identidade visual

## 6.1 Preservar e amadurecer

- Preservar fundo escuro e acentos laranja como linguagem de marca atual.
- Preservar cartões e identidade tecnológica.
- Padronizar escalas tipográficas e aumentar legibilidade em textos secundários.
- Garantir contraste adequado e estados de foco/seleção/erro/sucesso.
- Evitar excesso de cartões com o mesmo peso visual.
- Diferenciar visualmente informação, recomendação, alerta e ação.
- Manter componentes responsivos; validar especialmente a referência de 390 px e telas menores.

## 6.2 Navegação proposta para validação

A navegação principal pode evoluir para seis destinos conceituais, sujeitos à arquitetura atual e aos testes de usabilidade:

1. **Hoje:** próxima ação e visão resumida.
2. **Minha Vida:** contexto, perfil e Duas Faixas.
3. **Radar:** oportunidades e filtros.
4. **Trajetórias:** cursos, trabalho, projetos e competências.
5. **Evolução:** metas, evidências, resultados e diário.
6. **Assistente:** conversa contextual transversal.

Não implantar essa navegação por preferência estética. Verificar rotas existentes, custo de migração e clareza para os usuários. O curso IBGE e seus submódulos devem continuar acessíveis em poucos toques.

## 6.3 Estados obrigatórios para cada componente

- carregando;
- sucesso com dados;
- vazio sem dados;
- erro recuperável;
- sem conexão;
- sem permissão/consentimento;
- dado desatualizado;
- ação concluída;
- ação pendente de confirmação.

## 6.4 Acessibilidade e responsividade

Testar contraste, tamanho de fonte, ampliação, navegação por teclado quando aplicável, rótulos acessíveis, leitores de tela, áreas de toque, orientação e largura de tela. Não depender exclusivamente de cor para comunicar status.


# 7. Arquitetura-alvo e modelo conceitual

![Arquitetura-alvo do IAD 1](assets/arquitetura_alvo.png)

## 7.1 Camadas conceituais

**Camada 1 — Inteligência central:** contexto, motor ROTA, políticas, recomendações, proveniência dos dados e memória autorizada.  
**Camada 2A — Vida:** Minha Vida, Duas Faixas, Modo Vida Real, Radar e pontos de apoio.  
**Camada 2B — Desenvolvimento:** educação, trabalho, projetos, competências, metas e evidências.  
**Camada 3 — Experiência:** Hoje, Minha Vida, Radar, Trajetórias, Evolução e Assistente.

## 7.2 Princípio arquitetural

A arquitetura-alvo é conceitual, não uma ordem para adotar uma tecnologia específica. Claude Code deve primeiro descobrir stack, padrões, banco de dados, rotas e convenções existentes. Adaptar a arquitetura ao projeto; não introduzir microserviços, filas, bancos ou frameworks sem necessidade justificada.

## 7.3 Entidades conceituais a mapear

Verificar se já existem equivalentes antes de criar novas tabelas/coleções:

- UserProfile / ProfileSnapshot;
- Goal / GoalVersion;
- LifeContext / Constraint;
- Trajectory / TrajectoryStep;
- Opportunity / OpportunitySource;
- Competency / CompetencyEvidence;
- LearningPath / Lesson / Assessment;
- LearningAttempt / ErrorRecord / ReviewSchedule;
- Recommendation / RecommendationReason;
- PlanRevision / ActionLog;
- Consent / PrivacyPreference;
- SourceRecord / DataFreshness.

Esses nomes são rótulos de referência, não exigência de nomenclatura ou schema. Reutilizar modelos existentes e evitar duplicidade.


# 8. Dados, inteligência, segurança e transparência

## 8.1 Contexto compartilhado

O Hoje, Sala Viva, Tutor, Evolução, Forja de Erros e Assistente devem consultar uma fonte coerente de contexto, respeitando limites de acesso. Evitar que cada módulo mantenha uma versão contraditória de objetivo, progresso ou disponibilidade.

## 8.2 Recomendações justificáveis

Toda recomendação relevante deve registrar, quando tecnicamente apropriado:
- o que foi recomendado;
- objetivo a que se relaciona;
- dados considerados;
- razão resumida;
- fonte e data, se houver informação externa;
- nível de confiança/limitação;
- opção de aceitar, editar, adiar ou rejeitar;
- resultado observado.

Não mostrar falsa precisão numérica. Não chamar sugestão heurística de “IA preditiva” sem modelo e validação.

## 8.3 Fontes de oportunidade

Priorizar fontes oficiais e originais: órgãos públicos, instituições responsáveis, organizadores de concursos, empregadores e provedores dos cursos. Registrar URL, data de consulta e prazo. Construir mecanismo de expiração/atualização. Não copiar informação sem respeitar termos e direitos.

## 8.4 Privacidade e LGPD

Aplicar minimização, finalidade, transparência, controle de acesso, retenção definida, segurança, gestão de consentimento quando aplicável e meios para exercício dos direitos do titular. Dados sensíveis não devem ser coletados por padrão. Não usar inferências sensíveis para ranquear oportunidades. Recomendações não devem excluir automaticamente o usuário de possibilidades.

O Claude Code deve identificar riscos e lacunas; qualquer interpretação jurídica específica deve ser encaminhada para validação adequada, sem apresentar o software como garantia de conformidade.

## 8.5 Confiabilidade

- Validar dados externos e tratar falhas de fonte.
- Mostrar “não verificado” quando necessário.
- Não simular dados reais com conteúdo de demonstração sem rótulo.
- Manter logs sem registrar segredos ou conteúdo pessoal além do necessário.
- Testar autorização no servidor, não apenas esconder elementos na interface.


# 9. Roadmap técnico e prioridades

![Roadmap de evolução](assets/roadmap.png)

## P0 — Segurança da continuidade e auditoria

1. Identificar stack, estrutura de pastas, rotas, serviços, banco, autenticação, testes, deploy e documentação.
2. Executar testes/lint/build disponíveis e registrar resultados.
3. Mapear as 16 telas para componentes e rotas reais.
4. Identificar dados reais, seed, mock e conteúdo demonstrativo.
5. Mapear integrações entre Hoje, Sala Viva, tutor, evolução, provas, diário, Forja de Erros e Chat.
6. Criar relatório de maturidade: implementado/testado, parcial, protótipo, não encontrado ou não verificável.
7. Estabelecer baseline e proteger funcionalidades existentes.

**Saída P0:** `docs/iad1/AUDITORIA_TECNICA.md`, mapa de telas/rotas, riscos, testes e plano de implementação compatível com o stack real.

## P1 — Primeiro vertical slice do ROTA

Implementar um fluxo completo, simples e testável:

1. usuário informa/atualiza uma realidade e objetivo;
2. sistema identifica restrições e disponibilidade declaradas;
3. sistema apresenta possibilidades já conhecidas ou sinaliza que precisa buscar/validar fontes;
4. usuário escolhe uma trajetória;
5. sistema propõe uma próxima ação clara;
6. conclusão/feedback atualiza o contexto;
7. Hoje e Assistente refletem o estado atualizado.

Começar com regras transparentes e dados verificáveis. Não é obrigatório introduzir um modelo de IA complexo para provar o fluxo.

## P1 — Duas Faixas e Modo Vida Real

Construir o diagnóstico progressivo e o mecanismo para mudança de contexto. Garantir que o usuário possa começar com poucos dados e completar aos poucos.

## P1/P2 — Radar e Ponte

Começar com uma fonte confiável e um tipo de oportunidade, com filtros claros, atualização e proveniência. Expandir somente após demonstrar confiabilidade.

## P2 — Currículo Vivo e integração pedagógica

Conectar competências a evidências reais, aulas, resultados e projetos. Evoluir Forja de Erros com revisão e reavaliação.

## P2 — Rede de apoio

Preparar integração progressiva com serviços e instituições verificáveis, respeitando privacidade e disponibilidade regional.

## P2 — Medição e melhoria contínua

Adicionar eventos e métricas minimizadas, dashboard operacional e ciclos de melhoria com feedback de usuários.


# 10. Critérios de aceitação e métricas de sucesso

## 10.1 Critérios funcionais mínimos

- Um usuário consegue revisar e atualizar seu contexto sem recomeçar o cadastro.
- O sistema consegue apresentar pelo menos uma trajetória com etapas e próximo passo.
- A recomendação explica por que foi apresentada.
- Uma mudança de disponibilidade permite recalcular um plano e manter histórico.
- A Faixa 1 e a Faixa 2 aparecem conectadas, sem obrigar a escolher uma única dimensão.
- Uma oportunidade externa exibe fonte e data de verificação; quando isso não existe, não é apresentada como confirmada.
- O Tutor/Assistente usa apenas o contexto permitido e consegue informar quando não sabe.
- O curso IBGE, aulas, simulados e Forja de Erros continuam acessíveis e passam nos testes de regressão.
- Estados vazios e erros oferecem orientação, não números de demonstração apresentados como reais.
- O usuário consegue controlar os dados e permissões definidos pelo produto.

## 10.2 Métrica principal proposta

**Ação significativa em 14 dias:** percentual de usuários que realizam uma ação previamente definida como significativa dentro de 14 dias após receber uma orientação do IAD 1.

Antes de instrumentar, definir com precisão o que conta como ação significativa, denominador, janela de observação, exclusões, consentimento e tratamento de dados. Não manipular a métrica para elevar o resultado.

## 10.3 Métricas complementares

- proporção de recomendações aceitas, editadas, rejeitadas e concluídas;
- tempo entre recomendação e ação;
- percentual de planos recalculados após mudança e retomados;
- oportunidades com fonte válida e atualizada;
- oportunidades às quais o usuário efetivamente se candidatou/inscreveu, quando informado;
- competências com evidências demonstradas;
- retenção de aprendizagem e recuperação de erros;
- conclusão de objetivos por trajetória;
- satisfação e percepção de utilidade.


# 11. Protocolo de auditoria e execução segura

O Claude Code deve seguir esta sequência:

### Etapa A — Reconhecimento sem alterações destrutivas

- Confirmar diretório raiz e arquivos principais.
- Ler README, documentação, package manifests, configurações e variáveis de ambiente sem revelar valores secretos.
- Identificar framework, runtime, banco, ORM, autenticação, armazenamento, APIs, testes, lint e scripts.
- Identificar branch, mudanças locais e arquivos não commitados. Não sobrescrever trabalho do usuário.
- Executar apenas comandos seguros de inspeção e testes disponíveis.

### Etapa B — Mapa de realidade

Para cada uma das 16 telas: localizar rota, componente, serviços, dados, estados, testes e integrações. Registrar o que funciona e o que é apenas visual.

### Etapa C — Plano técnico baseado no repositório

Apresentar dependências, riscos, sequência e arquivos que provavelmente precisarão ser alterados. Adaptar as sugestões a convenções existentes. Não inventar stack nem criar arquitetura paralela.

### Etapa D — Implementação incremental

Trabalhar em blocos pequenos, com testes e build após cada bloco. Preservar comportamento existente. Adicionar migrações reversíveis e compatíveis, quando necessárias. Não remover dados nem fazer deploy em produção sem autorização explícita.

### Etapa E — Verificação e documentação

Entregar resumo de mudanças, arquivos alterados, testes executados, limitações, decisões, migrações, riscos remanescentes e como validar manualmente. Marcar cada requisito como concluído, parcial, bloqueado ou fora do escopo.

### Condições de parada obrigatória

Parar antes de qualquer ação que: apague dados; reescreva histórico; exija segredo não fornecido; gere custo externo; altere produção; envie mensagens/candidaturas; faça inscrição; publique dados; mude permissões sensíveis; ou exija decisão de produto irreversível. Explicar o bloqueio e oferecer alternativa segura.


# 12. Comando mestre para Claude Code

> **Instrução de uso:** abra o Claude Code na raiz do repositório do IAD 1. Copie o bloco integral abaixo. Coloque este documento e a pasta `assets/` no repositório, preferencialmente em `docs/iad1/`, para que as referências visuais estejam acessíveis. Se o pacote for extraído em outro local, ajuste apenas os caminhos dos arquivos de referência.

```text
Você está atuando como arquiteto de software, engenheiro full-stack sênior, líder de produto técnico e responsável por qualidade do projeto IAD 1.

MISSÃO
Evoluir o IAD 1 de uma experiência cuja interface atualmente destaca a preparação para o concurso de Recenseador do IBGE para uma infraestrutura de inteligência de trajetórias humanas. Preserve o que já funciona. O curso IBGE é uma trajetória/aplicação inicial importante, não deve ser removido nem confundido com a identidade completa do produto.

DOCUMENTOS E REFERÊNCIAS OBRIGATÓRIAS
1. Leia integralmente `docs/iad1/IAD1_Auditoria_e_Plano_Mestre.md` (ou o caminho equivalente deste documento no repositório).
2. Examine `docs/iad1/assets/referencia_telas_completas_2026-12-02.jpg`, a composição visual das 16 telas atuais.
3. Examine os diagramas em `docs/iad1/assets/`: motor_rota.png, duas_faixas.png, arquitetura_alvo.png e roadmap.png.
4. Trate as imagens como referências de produto e não como prova de implementação técnica.

PRINCÍPIO INEGOCIÁVEL
Não reconstrua o projeto do zero. Não substitua a identidade visual por um template genérico. Não remova telas, dados, rotas, conteúdo, integrações ou funcionalidades existentes sem prova de necessidade, plano de migração e autorização. Primeiro descubra o que existe; depois proponha e execute a evolução incremental adequada ao stack real.

VISÃO DO PRODUTO
O IAD 1 deve ajudar cada pessoa a:
- compreender sua realidade;
- identificar oportunidades verificáveis;
- comparar trajetórias possíveis;
- desenvolver competências;
- escolher uma próxima ação concreta;
- acompanhar resultados;
- recalcular o caminho quando a vida mudar.

Use o motor ROTA: Realidade, Oportunidades, Trajetórias e Ação. Trabalhe com Duas Faixas conectadas: (1) Vida Real/Agora: renda, trabalho, necessidades, família, tempo, recursos e estabilidade; (2) Construção/Futuro: educação, qualificação, carreira, projetos e competências.

FASE 1 — AUDITORIA TÉCNICA OBRIGATÓRIA, SEM MUDANÇAS DESTRUTIVAS
- Confirme que está na raiz correta do repositório.
- Verifique git status, branch e alterações locais. Não sobrescreva nem descarte trabalho existente.
- Leia README, documentação, manifests, configurações, estrutura de pastas, rotas, componentes, serviços, banco, migrations, autenticação, integrações e testes.
- Nunca imprima valores de secrets, tokens ou credenciais.
- Descubra framework, linguagem, runtime, banco, ORM, padrões de UI, estratégia de dados, deploy e ferramentas de teste.
- Execute lint, typecheck, testes e build que já existirem, registrando resultados e falhas preexistentes.
- Mapeie as 16 telas da referência (Hoje; Sala Viva; Evolução Panorama; Evolução Provas; Evolução Metas; Evolução Árvore; Diário; Curso da prova; Aula 101; Aula+tutor; jogo bate e volta; frases da apostila; simulado completo; prova real 2010; Forja de Erros; Chat/botão C) para rotas, componentes, dados, serviços e testes reais.
- Classifique cada capacidade como: implementada e testada; parcial; somente interface/protótipo; não encontrada; ou não verificável. Não infira estado técnico apenas pela aparência.
- Identifique dados demonstrativos, seeds, mocks e informações reais.
- Produza `docs/iad1/AUDITORIA_TECNICA.md` com evidências, riscos, mapa de arquivos, dependências, dívida técnica, testes e proposta de sequência.

FASE 2 — PLANO DE IMPLEMENTAÇÃO ADAPTADO AO CÓDIGO
- Antes de alterar arquivos, proponha um plano curto e específico ao stack encontrado.
- Reutilize modelos, componentes, rotas e serviços já existentes quando apropriado.
- Não introduza microserviços, novo banco, framework ou dependência pesada sem necessidade comprovada.
- Identifique quais partes podem ser feitas sem migração e quais exigem migração.
- Se a arquitetura existente divergir dos diagramas conceituais, adapte a implementação e documente a decisão sem perder os objetivos de produto.
- Após registrar o plano, prossiga com as etapas seguras e reversíveis; não peça confirmação para cada alteração pequena.

FASE 3 — IMPLEMENTAÇÃO INCREMENTAL DO NÚCLEO ROTA
Implemente um primeiro fluxo vertical funcional, integrado e testável:
1. o usuário revisa ou informa contexto mínimo e objetivo;
2. o sistema registra realidade e restrições que o usuário escolheu compartilhar;
3. o sistema identifica oportunidades conhecidas ou informa claramente quando precisa validar fontes;
4. o usuário compara/seleciona uma trajetória;
5. o sistema propõe uma próxima ação concreta, com motivo, esforço/tempo estimado e vínculo com o objetivo;
6. o usuário conclui, adia, edita ou rejeita a ação;
7. o contexto do usuário e a tela Hoje refletem o resultado;
8. o assistente contextual consegue explicar o estado e a recomendação.
Comece por regras transparentes e confiáveis; não invente um modelo preditivo complexo sem dados, avaliação e justificativa.

FASE 4 — DUAS FAIXAS E MODO VIDA REAL
- Criar ou integrar o diagnóstico progressivo Minha Vida sem formulário obrigatório excessivo.
- Exibir a Faixa Vida Real/Agora e a Faixa Construção/Futuro em relação umas às outras.
- Permitir registrar mudança de disponibilidade, trabalho, localidade, prioridade ou objetivo.
- Propor recálculo do plano; mostrar o que muda e por quê; preservar histórico; permitir aceitar, editar ou rejeitar.
- Oferecer versão de plano compatível com pouco tempo e recursos quando aplicável.
- Não penalizar automaticamente interrupções nem assumir que toda mudança exige abandonar a meta.

FASE 5 — RADAR E PONTE DE OPORTUNIDADES
- Projetar modelo de oportunidade com organização, tipo, localidade/modalidade, requisitos, prazo, fonte, URL, data de consulta, última verificação e status de atualização.
- Começar por uma fonte confiável e um tipo de oportunidade que o projeto consiga sustentar.
- Priorizar fontes oficiais/originais.
- Nunca inventar vaga, edital, prazo, salário, bolsa ou disponibilidade.
- Comparar requisitos com competências e evidências do usuário, explicando compatibilidade e lacunas.
- Separar competência autodeclarada, praticada e comprovada.
- Se a fonte estiver indisponível/desatualizada, sinalizar explicitamente; não afirmar que a oportunidade está aberta.

FASE 6 — INTEGRAÇÃO DO ECOSSISTEMA ATUAL
- Conectar Hoje, Sala Viva, curso IBGE, aulas, tutor, evolução, metas, árvore, diário, simulados, provas, Forja de Erros e Chat ao contexto compartilhado apropriado.
- O tutor deve conhecer a aula/atividade atual e o histórico educacional permitido; deve explicar e não apenas responder.
- A Forja de Erros deve guardar erro, questão/fonte, assunto, tentativa, explicação, ação de recuperação e resultado da revisão.
- Evolução Panorama, Provas, Metas e Árvore devem ter propósitos e indicadores distintos.
- Gráficos devem usar dados reais; estados sem dados devem orientar o usuário e não exibir números fictícios como reais.
- Manter provas oficiais identificadas por origem e distinguir questões autorais/adaptadas.
- Garantir testes de regressão para o fluxo existente do IBGE.

FASE 7 — EXPERIÊNCIA E VISUAL
- Preserve a identidade escura com acentos laranja, cartões e linguagem tecnológica.
- Refine tipografia, contraste, hierarquia, espaçamento, estados, acessibilidade e responsividade.
- Use a imagem de referência para preservar a linguagem existente; não copie cegamente proporções que prejudiquem leitura.
- Validar layout em 390 px e em telas menores; testar fontes ampliadas e estados de erro/vazio/carregamento/offline.
- Não criar telas redundantes. Toda nova tela precisa responder a uma necessidade/decisão do usuário.
- Avaliar a navegação conceitual Hoje, Minha Vida, Radar, Trajetórias, Evolução e Assistente sem quebrar rotas atuais.

FASE 8 — SEGURANÇA, PRIVACIDADE E GOVERNANÇA
- Aplicar minimização de dados, finalidade explícita, controle de acesso no servidor, validação de entrada, gestão de consentimento/preferências e mecanismos adequados de revisão/exclusão.
- Não coletar dados sensíveis por padrão nem usar inferências sensíveis para ranquear usuários/oportunidades.
- Registrar proveniência e atualização de informações externas.
- Recomendações relevantes devem indicar razão, dados usados, fonte/data quando aplicável e limitações.
- Não executar inscrição, candidatura, envio externo, compra, alteração de permissão sensível ou ação irreversível sem confirmação apropriada.
- Não fazer deploy em produção nem realizar gastos externos.

FASE 9 — TESTES E CRITÉRIOS DE CONCLUSÃO
Para cada bloco implementado:
- rode lint, typecheck, testes e build disponíveis;
- adicione testes unitários/integrados/e2e proporcionais ao stack;
- teste autorização e isolamento entre usuários;
- teste estados vazios, erros, dados desatualizados e falhas de rede;
- teste responsividade e acessibilidade básica;
- teste regressão do fluxo IBGE e Forja de Erros;
- documente limitações e passos de validação manual.

MÉTRICA DE PRODUTO
Prepare instrumentação minimizada para medir a proporção de usuários que realizam uma ação significativa em até 14 dias após uma orientação do IAD 1. Defina precisamente evento, denominador, janela, consentimento e privacidade antes de ativar coleta. Não otimizar apenas tempo de tela.

REGRAS DE SEGURANÇA DE EXECUÇÃO
- Não apagar dados, históricos, arquivos ou rotas para simplificar implementação.
- Não reescrever migrations aplicadas; criar migrations novas e compatíveis.
- Não alterar produção, publicar, enviar mensagens, inscrever pessoas ou assumir custos externos.
- Não expor segredos em logs, relatórios ou commits.
- Não descartar alterações locais do usuário.
- Se uma etapa exigir segredo, decisão irreversível, ação externa, custo, acesso de produção ou confirmação legal/de negócio, pare apenas essa etapa, documente o bloqueio e continue as etapas independentes e seguras.

ENTREGÁVEIS OBRIGATÓRIOS
1. `docs/iad1/AUDITORIA_TECNICA.md` — diagnóstico real do repositório.
2. `docs/iad1/PLANO_DE_IMPLEMENTACAO.md` — plano adaptado e status por fase.
3. `docs/iad1/DECISOES_ARQUITETURAIS.md` — decisões, alternativas e justificativas.
4. Código implementado em incrementos pequenos, sem remover funcionalidades existentes.
5. Testes adicionados/atualizados e resultados de lint/typecheck/test/build.
6. `docs/iad1/RELATORIO_DE_EXECUCAO.md` — o que foi feito, arquivos alterados, evidências, limitações, bloqueios e próximos passos.

FORMATO DA RESPOSTA FINAL
Entregue um resumo executivo com: estado inicial; o que foi implementado; o que foi preservado; testes executados e resultados; migrações; riscos; itens bloqueados; e comandos exatos para executar localmente. Diferencie claramente concluído, parcial e não iniciado.

Comece agora pela FASE 1. Seja rigoroso, preserve o produto existente e transforme a visão do documento em entregas verificáveis, sem simular capacidades que ainda não existem.
```


# 13. Apêndice visual e checklist de entrega

## 13.1 Referência das telas atuais

A imagem a seguir é a referência visual original enviada para esta análise. Ela deve orientar a preservação da identidade e o mapeamento das 16 telas; não deve ser usada para inferir funcionalidades internas.

![Todas as telas do aplicativo enviadas em 02/12/2026](assets/referencia_telas_completas_2026-12-02.jpg)

**Leitura da referência:** a composição reúne as 16 áreas descritas na seção 4. A própria imagem indica “dados de exemplo”; portanto, qualquer métrica, conteúdo ou progresso deve ser validado no produto real.

## 13.2 Checklist para o responsável do projeto

- [ ] Colocar este documento e a pasta `assets/` em `docs/iad1/` no repositório.
- [ ] Abrir Claude Code na raiz do projeto.
- [ ] Fornecer o Comando Mestre da seção 12.
- [ ] Conferir primeiro o relatório de auditoria técnica.
- [ ] Verificar se a análise preserva as funcionalidades existentes.
- [ ] Validar o plano de implementação e os riscos antes de mudanças sensíveis.
- [ ] Acompanhar os testes e a regressão do curso IBGE.
- [ ] Testar a experiência com usuários reais antes de considerar a UX concluída.

## 13.3 Definição de sucesso desta etapa

Esta etapa será bem-sucedida quando o repositório tiver sido auditado com evidências, as funcionalidades existentes estiverem mapeadas, houver um plano de implementação adaptado ao código real e o primeiro fluxo integrado do ROTA puder ser testado sem quebrar a trajetória IBGE.

---

**Documento de trabalho estratégico e técnico.** As decisões de arquitetura devem ser confirmadas pelo código existente; recomendações de produto devem ser validadas com usuários; informações externas devem ter fonte e data de verificação.
