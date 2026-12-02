# IAD 1 / Yaad1 · Auditoria técnica (P0)

**Data:** 02/12/2026.
**Base:** branch `ccr-2f4cfd2d-14utea`, commit `d433ec5`, sem alterações locais pendentes.
**Escopo:** `projetos/sala-caverna/index.html` (app) e `projetos/yaad1-site/` (site na Vercel).

**Método:**
- leitura do código;
- bateria de testes;
- execução em navegador em 390 px, com dados de exemplo (`semearIBGE()`);
- teste real do tutor com o Gemini.

**Referência visual:** `assets/referencia_telas_completas_2026-12-02.jpg`. É só referência de produto, não prova de implementação.

## 1. Stack real

| Item | O que existe |
|---|---|
| App | Um arquivo só: `projetos/sala-caverna/index.html`, com cerca de 4.800 linhas. HTML, CSS e JavaScript sem framework. O conteúdo do curso vem embutido em JSON (`#trilha-ibge`), gerado por `ferramentas/embutir-trilha.py`. |
| Estado | Um objeto `M`. Fica no `localStorage` (`cav:main`, `cav:d:<dia>`) e é sincronizado com a nuvem por `dbPut`. |
| Nuvem (site) | `yaad1-shim.js`, com o Supabase "yaad1": tabela `user_docs`, protegida por RLS, e login por e-mail. |
| IA | No claude.ai: `window.claude`. No site: Gemini grátis com chave do próprio aluno, guardada no aparelho, ou a função `/api/claude`. Sem IA, o app continua funcionando. |
| Site | Vercel. O `ferramentas/build-site.py` junta o app e o shim. O `/versao.txt` avisa quando sai versão nova. |
| Testes | `ferramentas/testes/yaad1.test.js` com Playwright em 375 e 390 px: 386 verificações em 33 cenários, com IA e conectores simulados. `ferramentas/testes/shim-gemini.test.js`: 7 verificações. `ferramentas/checar-sintaxe.py`. |
| Auditores de conteúdo | `ferramentas/auditar-cobertura.py` (apostila) e `ferramentas/auditar-edital.py` (Anexo III e provas). |

**Linha de base antes desta etapa:**
- `checar-sintaxe`: ok;
- `yaad1.test.js`: 386/386;
- `shim-gemini.test.js`: 7/7;
- auditor da apostila: 0 lacunas novas (91% de cobertura medida);
- auditor do edital: 0 faltando.

## 2. Mapa das telas (referência → código → dados → maturidade)

**Legenda de maturidade:**
- **IT:** implementado e testado;
- **P:** parcial;
- **UI:** só interface;
- **NE:** não encontrado;
- **NV:** não verificável.

| Nº | Tela | Função (index.html) | Dados lidos | Maturidade | Achados |
|---:|---|---|---|---|---|
| 01 | Hoje | `vInicio`, `passoGeral`, `passoIBGE`, `passoHoje`, `caminhoIBGEHTML`, `prepHTML`, `hojeProgHTML` | `M.frentes`, `M.trilha`, `M.prep`, agenda (`DAYS`) | IT, com falhas de UX | (a) `passoHoje` encerra o dia depois de uma sessão: "Passo de hoje feito · Próximo passo: amanhã". **É o bloqueio diário.** (b) Os cartões Aprender, Treinar e Testar são `<li>` sem ação. (c) "0 de 11 atividades" vem de `dayStats` da agenda do Projeto Caverna, sem rótulo nem link. (d) A linha do hero mostra os dias até o **próximo marco** (simulado 1, em 10/01), e não até a prova. |
| 02 | Sala viva | `vEstudar`, `hallHTML`, `aulaHoje` | `SUBJ`, `M.erros`, `dueReviews()` | IT | A "aula ao vivo" é gerada pela IA e compete com o Curso da prova, que é conteúdo conferido. "Suas matérias" mistura IBGE e Faixa futuro (Economia, SQL) sem hierarquia. Os jogos do Laboratório não usam o curso do IBGE. |
| 03 | Evolução · Panorama | `evoPanorama` | sessões e tempo | IT | Os números vêm da agenda. |
| 04 | Evolução · Provas | `evoProvas` | `M.provaReal`, `M.simulado`, ANBIMA | IT | Mistura IBGE e ANBIMA. |
| 05 | Evolução · Metas | `evoMetas` | `SERASA`, `M.vagas`, `certsHTML` | IT | Só trata da Faixa futuro ("Carreira em dados e crédito"). O IBGE aparece como item da linha do tempo. Não há Duas Faixas. |
| 06 | Evolução · Árvore | `evoArvore` | `SUBJ`, níveis | P | As competências não têm evidência ligada ao curso do IBGE. |
| 07 | Diário | `vPainel` e calendário | `DAYS` | IT | É a agenda do Projeto Caverna. |
| 08 | Curso da prova | `openTrilha` | `trilha()`, `M.trilha` | IT | Fica a 2 toques ("Ver as 40 aulas" é um link pequeno). |
| 09 | Aula | `openLicao` | trilha embutida, apostila | IT | — |
| 10 | Tutor | `tutorLigar`, `tutorPerguntar` | aula + apostila + conversa | IT (testado com o Gemini de verdade em 30/11 e 01/12) | Conhece a aula, mas não conhece os erros do aluno. |
| 11 | Jogo bate e volta | `jogoIniciar`, `jogoResponder` | `L.qs` e frases da aula | IT | **As respostas não entram no histórico.** Não alimentam o termômetro, a Forja nem as revisões. É um módulo isolado. |
| 12 | Frases da apostila | `openFrases`, `frasesHoje` | `M.frases` (Leitner) | IT | Registra em `M.prep` (`fr-`) e na Forja (`efr-`). |
| 13 | Simulado completo | `openSimulado` | `M.simulado` | IT | Registra em `M.prep` (`sim-`) e na Forja (`esim-`). |
| 14 | Prova real 2010 | `openProvaReal` | `PROVAS_REAIS`, `M.provaReal` | IT | Origem e banca identificadas. As questões autorais ficam separadas. |
| 15 | Forja de erros | `forjaGrupos`, `forjaHTML`, `openForja` | `M.erros` | P | O ciclo erro → explicação → 4 questões novas depende de IA. Sem IA, só lista os erros. |
| 16 | Chat (botão C) | `openChat` | `M.chats`, `perfil()` | P | Não sabe em que tela o aluno está nem qual é a próxima ação recomendada. Ocupa o centro da barra, com destaque maior que o de estudar. |

## 3. Histórico de aprendizagem compartilhado (o que já existe)

- **`M.prep[frente].resp`** é o registro único de respostas, com `{id, mat, ok, d}`. Os prefixos dizem de onde veio a resposta:
  - `tr-`: teste da aula;
  - `sim-`: simulado;
  - `fr-`: frases;
  - `ibge2010-` e outros: provas reais.
- **`respLicoes()`** agrupa as respostas por aula. É a base da `aptidao()` (termômetro), de `discPrioritaria()` e de `passoHoje()`.
- **`M.erros`** é a Forja: tem id por origem e `ok` quando o erro foi recuperado.
- **`M.trilha[id]`** guarda o estado de cada aula (nao, aprendendo, reforco, revisao, dominado) e as revisões espaçadas (`prox`, `step`).

**Conclusão:** a base de dados para um motor de próxima ação **já existe**. O que falta é um consumidor único, e o jogo precisa passar a escrever nela.

## 4. Indicadores: fonte e critério

| Indicador | Fonte | Problema | Correção proposta |
|---|---|---|---|
| "39 dias" no hero | `proxMarco(f)` | Parece prazo da prova, mas é o próximo marco. | Mostrar "N dias para a prova" (data do edital) e o marco em separado, com nome. |
| "60 dias" na Missão | data da prova | Está certo. | Manter. |
| Termômetro "18 de 60" | `aptidao()` | Aula não vista entra como 20% (chute). Gera previsão sem dados de Matemática e Português. | Só mostrar a nota com pelo menos 5 respostas em **cada** matéria. Antes disso, dizer o que falta e oferecer a ação. |
| "0 de 11 atividades" | `dayStats` (agenda) | Não tem rótulo de origem e não leva a lugar nenhum. | Rótulo "Agenda do dia" e link para o painel do dia. |
| "5 de 40 feitas" | `aulasAprovadas()` | Está certo. | Manter. |

## 5. Riscos

1. **Arquivo único grande:** qualquer mudança mexe no mesmo arquivo. A bateria de 386 testes é a rede de proteção.
2. **Estado sincronizado:** campos novos em `M` precisam ser opcionais, para não quebrar cópias antigas na nuvem. Nenhum campo é removido.
3. **Dados pessoais:** o repositório é público. Nada pessoal entra em código, documentos ou testes.
4. **IA indisponível:** o motor de próxima ação não depende de IA, só de regras transparentes.

## 6. Fora desta etapa (não iniciado)

Do plano mestre ficam para depois, sem prejuízo do fluxo do IBGE:
- Minha Vida;
- Radar com fontes;
- Ponte;
- Currículo Vivo;
- Rede de apoio;
- métrica de 14 dias ativa.

**Já existem parcialmente:**
- **Assistente de rota:** o "Sua rotina mudou?" (`marchaAtual`, `rota()`) recalcula o ritmo;
- **Radar:** cartões de oportunidade com fonte (`M.oport`).
