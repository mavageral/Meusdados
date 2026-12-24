# Cognitive Frontier: decisões técnicas (24/12/2026)

| # | Decisão | Por quê |
|---|---|---|
| D1 | **Manter o arquivo único e o JavaScript puro.** Nada de React, Three.js ou TypeScript agora. | A diretiva manda preservar a stack. O app roda no Artifact e no site com o mesmo arquivo, e a bateria de testes cobre esse formato. |
| D2 | **Nenhum processo contínuo em segundo plano (Omega "standby").** | A Vercel só roda funções de até 300 s; não há fila, worker nem orçamento definido de API. Um agente rodando "sempre" gastaria crédito da chave da dona sem pedido do estudante. Requisito para o futuro: worker dedicado (por exemplo, fila no Supabase com cron), teto de custo mensal aprovado pela dona e botão de parar. |
| D3 | **Agentes como papéis dentro de um pedido, não como processos.** | O ciclo "criar, criticar, verificar" (Cerberus) cabe em 2 ou 3 chamadas `aiJson` em sequência, com registro do que cada uma disse. Isso já é feito nos jogos (verificação dupla). |
| D4 | **Verificação determinística antes da IA.** | Contas, gabaritos e citações da apostila são conferidos por script (`conferir-contas.py`, `conferir-apostila.py`). A IA não é a única fonte de validação matemática (regra da Missão 02). |
| D5 | **Laboratórios científicos (quântico, física, nano, BCI) só depois da prova de 31/01/2027, e só como simuladores didáticos pequenos.** | Não caem no IBGE nem no edital de assistente judiciário; competem pelo mesmo tempo de estudo. Quando vierem: simulador de 1 a 3 qubits em JavaScript puro (vetor de estados), sem dependência, marcado como simulação. |
| D6 | **Grafo de conhecimento em 2D primeiro.** | A diretiva pede alternativa 2D para celular e acessibilidade. O público usa celular; 3D fica opcional. |
| D7 | **Sala TJAM como nova "frente", reaproveitando a frente do IBGE.** | Aula, prova, revisão, jogos e gerador de trilha já existem. Duplicar seria contra a regra "não duplique funcionalidades". |
| D8 | **Nada de autoalteração de código.** | Toda mudança passa por teste, revisor e PR, como hoje. O "Atlas" pode propor; quem aprova é a pessoa. |
| D9 | **Observatório só com estado real.** | A diretiva proíbe mostrar agente "ativo" sem estar ligado. O painel só lista o que o app consegue medir: IA ligada ou não, conectores respondendo, gravação na nuvem, data do último teste. |
