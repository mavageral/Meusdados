# IAD 1 / Yaad1 · Decisões arquiteturais

## ADR-01. Continuar no arquivo único, sem framework nem banco novo

**Contexto:**
- O app é um HTML único, com estado `M` sincronizado no Supabase (`user_docs`).
- O plano mestre pede para adaptar a arquitetura ao stack real.

**Decisão:**
- As funções novas entram no próprio `index.html`.
- Nenhuma tabela nova. Os campos novos em `M` são opcionais.

**Alternativa descartada:** migrar para React ou Next. É caro, arriscado e não resolve o problema do aluno.

## ADR-02. Motor de próxima ação = "Ação" do ROTA, com regras transparentes

**Decisão:**
- `proximaAcao({min})` é uma função pura sobre o histórico que já existe:
  - `M.trilha`: estado e revisões das aulas;
  - `M.prep`: respostas;
  - `M.erros`: Forja;
  - `M.frases`: Leitner;
  - etapa e data da prova.
- Ela devolve uma lista ordenada de candidatos. Cada candidato tem:
  - `{titulo, motivo, fatores[], min, faixa, meta, abrir}`;
  - `motivo`, um texto curto que aparece na tela ("Por quê?");
  - `fatores[]`, os dados usados.

**Regras:**
1. Revisão vencida primeiro. Esquecer custa mais que aprender.
2. Depois, recuperar erros da Forja, quando o tempo for de 10 minutos.
3. Depois, a aula seguinte da matéria com mais pontos a ganhar (`discPrioritaria`). Matéria sem dados conta como prioridade.
4. Em 2 minutos, frases da apostila (Leitner) ou uma questão solta.
5. Em 10 minutos, o jogo bate e volta da aula mais fraca. Se não houver dados, da última aula estudada.
6. Em 30 minutos ou mais, a próxima aula do curso. Na etapa 3, também o simulado.

**Por que regras:**
- não há dados para treinar um modelo;
- regras dão para explicar e testar;
- o rótulo na tela é "recomendado por regra", e nunca "IA".

**Evolução futura:** a mesma interface (lista de candidatos com fatores) pode receber pesos aprendidos sem mudar as telas.

## ADR-03. Meta diária é compromisso mínimo, nunca bloqueio

**Decisão:**
- `passoHoje` continua marcando "meta do dia cumprida", que serve para a sequência de dias e a presença.
- A tela Hoje sempre oferece "Continuar estudando".
- A mensagem "Próximo passo: amanhã" deixa de existir.

## ADR-04. O jogo escreve no histórico compartilhado

**Decisão:**
- **Respostas:** cada resposta do bate e volta entra em `M.prep[frente].resp`.
  - Questão da aula: `jg-<aula>-<i>`.
  - Frase: `fr-<aula>-<fid>`, o mesmo formato das Frases.
- **Erros:** vão para `M.erros`.
  - Questão da aula: `ejg-<aula>-<i>`.
  - Frase: `efr-<fid>`.
  - Um acerto depois marca o erro como recuperado.
- **`respLicoes()`** passa a contar `jg-`. O termômetro, a prioridade, a Forja e o motor enxergam o jogo.

## ADR-05. Indicadores só com dados suficientes

**Decisão:**
- O termômetro sempre mostra a nota, a pedido do Renner (02/12). Com menos de 5 respostas em alguma matéria, ela vem marcada como "estimativa provisória", diz o que falta e oferece a ação.
- O hero mostra os dias até a prova (data do edital). O próximo marco aparece com o nome, em separado.
- O progresso da agenda ganha rótulo de origem e link.

## ADR-06. Duas Faixas sem pausar nem apagar

**Decisão:**
- Em Evolução › Metas, as metas existentes passam a ser mostradas em duas faixas:
  - **Faixa 1, Agora:** Recenseador IBGE, com renda em 2027;
  - **Faixa 2, Futuro:** carreira em dados e crédito (SQL, Python, Power BI, Economia, ANBIMA).
- Nada é pausado nem apagado: é só ordem e rótulo.
- Na Sala viva, as matérias da Faixa 2 ficam numa seção própria, abaixo do estudo do IBGE.

## ADR-07. Assistente C acessível e contextual

**Decisão:**
- O botão C vira um botão flutuante menor, no canto inferior direito, e deixa de ocupar o centro da barra.
- A conversa recebe um contexto curto: a tela atual e a próxima ação recomendada, com o motivo. Assim ele explica a recomendação sem inventar.
- Sem dados novos de perfil.
