# IAD 1 / Yaad1 · Relatório de execução (02/12/2026)

## Estado inicial
- O app funcionava, com 386 verificações passando.
- A tela Hoje bloqueava o estudo depois de uma sessão no dia ("Próximo passo: amanhã").
- O caminho Aprender, Treinar e Testar não era clicável.
- Os indicadores eram confusos: os dias contavam até o marco, e não até a prova, e o termômetro estimava a nota sem dados.
- O jogo bate e volta não registrava nada no histórico.
- Metas mostrava só a carreira em dados.
- O botão C ocupava o centro da barra.

## O que foi implementado

| Bloco | Status | Onde |
|---|---|---|
| Auditoria técnica (P0) | Concluído | `AUDITORIA_TECNICA.md` |
| Motor de próxima ação (`rotaCandidatos`, `proximaAcao`): regras transparentes sobre o histórico compartilhado | Concluído | `index.html` |
| Hoje: "Continuar estudando", tempo de 2, 10 ou 30+ min, "Por que esta atividade?", "Outra sugestão", meta mínima sem bloqueio | Concluído | `continuarHTML` |
| Caminho clicável: Aprender abre o curso, Treinar abre jogo, frases ou revisão, Testar abre provas e simulado | Concluído | `caminhoIBGEHTML` |
| Indicadores: dias para a prova e próximo marco com nome; termômetro só com 5 respostas por matéria; agenda com rótulo e link | Concluído | `vInicio`, `termometroHTML`, `hojeProgHTML` |
| Jogo no histórico: as respostas entram em `M.prep`, os erros vão para a Forja e um acerto recupera o erro | Concluído | `jogoRegistrar`, `respLicoes`, `chaveQ` |
| Sala viva: "Estudar agora" em primeiro; "Bate e volta do IBGE" no Laboratório; as matérias da faixa futuro continuam | Concluído | `estudarAgoraHTML`, `vEstudar` |
| Duas Faixas em Metas, sem pausar nem apagar nada | Concluído | `duasFaixasHTML` |
| Assistente C flutuante e menor, que conhece a tela e a próxima ação recomendada | Concluído | `#cbtn`, `openChat` |
| Log mínimo de recomendações (`yaad1:rotaLog`, só no aparelho, até 100 itens) para a futura métrica de 14 dias | Parcial: só registra, nenhum painel ou métrica usa o log ainda | `rotaLog` |

## O que foi preservado
- Todas as telas, rotas e dados.
- O caminho urgente de inscrição e taxa.
- A aula ao vivo com a turma, que agora aparece como opção.
- As matérias de graduação e dados.
- A carreira em dados, que agora é a Faixa 2.

Nenhum campo de `M` foi removido. O campo novo `tempoDisp` é opcional, e o log de recomendações fica só no aparelho.

## Testes
- `ferramentas/testes/yaad1.test.js` em 375 e 390 px: todas as verificações passam. O resultado final está na seção 52 da ROTA.
- **Cenários novos:**
  - Hoje sem bloqueio, com tempo de 2, 10 e 30 min, "Outra sugestão" e caminho clicável;
  - jogo escrevendo no histórico e na Forja e recuperando o erro;
  - Sala viva, Duas Faixas e assistente C contextual;
  - termômetro sem dados.
- **Teste antigo ajustado à regra nova:** o termômetro já não estima a nota sem dados de Matemática e Português.
- **Revisor de interface:** aprovado com ajustes, todos os graves corrigidos. O seletor de tempo virou botões com `aria-pressed`, e com 10 minutos sempre há um jogo.

## Limitações e próximos passos
- **Não iniciado:** Minha Vida, Radar com fontes novas, Ponte, Currículo Vivo, Rede de apoio e o painel da métrica de 14 dias.
- **Regras, não IA:** o motor usa regras. Os pesos podem ser ajustados com o uso real.
- **Pede validação com o Renner no celular:**
  - a ordem das sugestões;
  - se o botão C flutuante atrapalha;
  - se os textos das Duas Faixas estão claros.

## Como validar manualmente
1. **Tela Hoje:**
   1. No site, toque em "Atualizar" quando aparecer o aviso de versão nova.
   2. Faça a aula sugerida.
   3. Volte para a tela Hoje. Deve aparecer "Continuar estudando" com uma nova atividade e "✓ Meta mínima cumprida".
2. **Tempo:** troque entre 2, 10 e 30+ min. A sugestão deve mudar e caber no tempo.
3. **Jogo:**
   1. Jogue um bate e volta e erre de propósito. O erro deve aparecer na Forja, na Sala viva.
   2. Acerte a mesma pergunta depois. O erro deve sair da Forja.
4. **Metas:** em Evolução › Metas, devem aparecer a Faixa 1 (IBGE) e a Faixa 2 (carreira em dados).
