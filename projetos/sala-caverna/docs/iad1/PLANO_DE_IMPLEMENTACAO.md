# IAD 1 / Yaad1 · Plano de implementação

**Princípio:** o Yaad1 nunca deixa o aluno sem saber o próximo passo, nem o impede de avançar quando ele está pronto.

| Bloco | O que entrega | Critério de aceitação | Status |
|---|---|---|---|
| P0 | Auditoria técnica (`AUDITORIA_TECNICA.md`) e linha de base dos testes | Mapa das 16 telas, fontes dos indicadores, riscos | Concluído |
| F1.1 | Motor `proximaAcao({min})` (ADR-02) | Devolve candidatos com motivo, minutos e fatores. Funciona sem IA. Testado em estados vazios e com dados. | Ver relatório |
| F1.2 | Hoje: "Continuar estudando" e seletor de 2, 10 e 30+ minutos | Depois de cumprir a meta do dia, o botão continua oferecendo a próxima atividade. "Outra sugestão" passa para o próximo candidato. "Por quê?" mostra o motivo. | Ver relatório |
| F1.3 | Caminho clicável (Aprender, Treinar, Testar) | Cada etapa abre o lugar certo: curso, frases e jogo, provas e simulado. | Ver relatório |
| F1.4 | Indicadores confiáveis (ADR-05) | O hero mostra os dias até a prova. O termômetro não estima sem 5 respostas por matéria. A agenda ganha rótulo e link. | Ver relatório |
| F1.5 | Jogo no histórico (ADR-04) | As respostas do jogo entram em `M.prep` e `M.erros`, e o termômetro e a Forja enxergam isso. | Ver relatório |
| F2.1 | Sala viva com estudo em primeiro | O primeiro cartão é "Continuar estudando" (curso, jogo e revisões). A aula ao vivo continua como opção. | Ver relatório |
| F2.2 | Duas Faixas (ADR-06) | Metas e matérias separadas em Agora (IBGE) e Futuro (dados), sem apagar nem pausar. | Ver relatório |
| F3 | Assistente C (ADR-07) | Botão menor e flutuante. A conversa conhece a tela e a próxima ação. | Ver relatório |
| QA | Regressão (375 e 390 px), cenários novos, revisor de interface | `yaad1.test.js` sem falhas. Revisor sem nenhum item grave em aberto. | Ver relatório |

**Fora do escopo desta etapa:**
- Minha Vida;
- Radar com fontes novas;
- Ponte;
- Currículo Vivo;
- Rede de apoio;
- métrica de 14 dias ativa.

Para a métrica, já fica registrado no aparelho um log mínimo de recomendações aceitas e adiadas (`M.rotaLog`, até 200 itens), sem nada enviado para fora.
