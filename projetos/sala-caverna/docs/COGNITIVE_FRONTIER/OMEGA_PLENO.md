# OMEGA PLENO · protocolo Ω-007, primeiro ciclo (24/12/2026)

As regras foram escritas antes dos resultados: [`OMEGA_PLENO_PROTOCOLO.md`](OMEGA_PLENO_PROTOCOLO.md). A auditoria anterior do repositório está em [`REPOSITORY_AUDIT.md`](REPOSITORY_AUDIT.md) e [`ARCHITECTURE_MAP.md`](ARCHITECTURE_MAP.md). Este documento só acrescenta o que mudou.

## 1. Resultado em uma tabela
| Problema | Versão original | Melhor candidato | Confirmação | Decisão |
|---|---|---|---|---|
| Achar a **aula** de uma questão que veio de fora | 226 de 315 (71,7%) | BM25 com raiz: 264 (83,8%) | 47 a 9 nas que mudaram, p < 0,0001 | **adotado** |
| Apontar o **bloco** da aula | 241 de 321 (75,1%) | BM25: 250 (77,9%) | 20 a 11, p = 0,15; ganho de 2,8 pontos | recusado |
| Achar a **página** da apostila (3 primeiras) | 105 de 114 (92,1%) | BM25 com raiz: 112 (98,2%) | 8 a 1, p = 0,039 (limite 0,0167) | recusado |

Onde o adotado mais ajudou: Matemática, de 51 para 78 de 113. O caso "página" parece bom, mas não passou no limite fixado antes. O critério não foi afrouxado.

Melhorias diretas, sem algoritmo:
- 402 questões de Técnicos e Português ganharam o bloco exato da aula que explica a resposta. Antes, só Matemática tinha. O texto "Está na aula: bloco X" deixa de ser palpite em todas as questões das aulas regulares.
- A marcação achou uma lacuna: a aula 12 cobrava o Analista Censitário Estadual sem ensinar. O bloco foi completado.

## 2. Mapa da auditoria
| Camada | O que há | Limite | Oportunidade |
|---|---|---|---|
| App | um `index.html` com aulas, apostila e lógica | arquivo de 2,5 MB; tudo no mesmo escopo | separar só quando atrapalhar |
| Dados | `user_docs` no Supabase com RLS por usuário, 2 etapas quando ativada; `db` no Artifact | sem histórico de versões no servidor | nenhuma urgente |
| IA | Claude no Artifact; `api/claude.js` no site, com login, limite por dia e por tamanho | todos os agentes usam o mesmo modelo | segundo modelo, com autorização |
| Contínuo | cron diário só para manter o banco acordado | agentes só rodam com o app aberto | servidor com teto de gasto, com autorização |
| Testes | cenários em 375 e 390 px, agora divisíveis em processos paralelos | sem CI no GitHub | rodar os testes a cada PR |
| Busca de conteúdo | três buscas por palavras em comum, nunca medidas | acertavam 72% a 92% | **este ciclo** |

### Módulos A a L
| Módulo | Estado honesto |
|---|---|
| Gêmeo cognitivo | parcial: usa aulas, testes e revisões reais; não separa reconhecer de aplicar |
| Universo do conhecimento | parcial: mapa 2D |
| Motor de pesquisa | parcial: hipóteses e testes medidos; busca ao vivo só em Oportunidades |
| Quantum | simulado: até 3 qubits, sem hardware |
| Argus | parcial: lê foto e texto |
| Mirror, Cerberus, Nova, Omega | reais com IA; mesmo modelo por baixo, então concordar prova pouco |
| Chronos | parcial: marcos e versões |
| Holográfico, Nanomatrix, Física, Interface neural | planejados; nada foi simulado como se existisse |
| Núcleo de decisão | **novo, real** |

## 3. Núcleo de decisão
Código com prefixo `nd` no fim do `index.html`. Sem IA, sem rede, sem custo.

1. **Divide** as questões por hash do enunciado: metade escolhe o candidato, metade confirma, uma vez por rodada.
2. **Julga** por 5 critérios congelados (`ND_CRIT`): 100 questões, 3 pontos de ganho, McNemar exato p < 0,0167, nenhuma matéria perde mais de 2 pontos, 20 ms por busca.
3. **Registra** versão anterior, nova, hipótese, placar por matéria, tempo, assinatura do conteúdo e dos critérios, decisão e reversão.
4. **Adota** sozinho quando a palavra final é do OMEGA. Se for do estudante, espera o toque.
5. **Vigia**: quando aulas ou apostila mudam, mede de novo. Abaixo da original, volta. Erro em uso, responde com a original e volta na hora.
6. **Respeita** quem reverteu: método que o estudante tirou só volta com a aprovação dele.

O método em uso é lido do próprio registro, e a aprovação é recalculada dos números a cada leitura. Registro reprovado, incompleto ou feito com outros critérios não liga nada. "Parar tudo agora" interrompe a medição, impede qualquer adoção depois do toque e desliga a automática.

### Revisão independente antes de publicar
Achados corrigidos, cada um com teste:
- **Grave (segurança):** um backup adulterado podia executar código ao abrir o Centro. O registro agora é validado campo a campo.
- **Grave (texto):** depois de recusar, a tela dizia "sem prova suficiente", o que era falso.
- **Médios:** registro malformado deixava a tela em branco; registro forjado ligava método; o OMEGA podia passar por cima de uma recusa do estudante; a gravação automática podia ocorrer antes de ler a nuvem; "Parar" deixava passar a adoção em andamento; foco, botão principal e detalhes abertos.

Custo medido com o processador 6 vezes mais lento: 15 s em segundo plano, uma vez por mudança de conteúdo, com trava máxima de 0,13 s.

A aba **Visão** virou **Centro**. O núcleo fica no topo, com o que espera autorização e as próximas medições. Não foi criado um segundo painel.

## 4. Limites
- Os blocos de Técnicos e Português foram marcados por IA lendo questão e aula, não por professor.
- Questões e aulas têm o mesmo autor. Em provas de outras bancas, o acerto deve ser menor que 83,8%.
- Na primeira rodada, a versão original de "aula" marcou 0 de 620 por erro do medidor (formato da resposta). O erro foi corrigido e o problema medido de novo. O acerto do candidato na confirmação (264) já tinha sido visto e não mudou.
- A mesma metade de confirmação é usada de novo a cada rodada. Muitas rodadas aumentam a chance de um falso positivo; por isso a rodada automática só acontece quando o conteúdo muda.
- Quem tem acesso à conta e forja números coerentes ainda consegue trocar a busca por outro dos 5 métodos fixos. Não executa código.
- O ganho é na indicação de onde estudar. Ainda não há prova de que isso aumente a nota.
- Qual jeito de ensinar funciona melhor para o estudante segue sem resposta: faltam respostas dele em quantidade.

## 5. Só com autorização (nada contratado)
- Servidor, fila e chave de IA com teto de gasto, para trabalhar com o app fechado.
- Segundo modelo de IA, para diversidade real entre agentes.
- Sensores, impressora 3D ou acesso a computador quântico.

## 6. Próximo ciclo
1. Página da apostila: juntar mais questões com página citada e testar em conjunto **novo**. Repetir o mesmo não vale como prova.
2. Bloco: testar candidatos novos que usem os exemplos e as pegadinhas da aula.
3. Testes automáticos a cada PR no GitHub.
4. Validar o backup importado no app inteiro, e não só no núcleo: outras telas também leem dados da conta.
5. Depois da prova: comparar jeitos de ensinar com as respostas do estudante, com regra escrita antes.
