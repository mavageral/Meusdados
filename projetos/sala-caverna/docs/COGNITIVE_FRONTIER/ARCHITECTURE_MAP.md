# Cognitive Frontier: mapa da arquitetura (24/12/2026)

## Como o Yaad1 funciona hoje

```
            Estudante (celular)
                  |
     +------------+-------------+
     |                          |
 Artifact (claude.ai)      Site (Vercel)
 window.claude.use         yaad1-shim.js imita window.claude.use
     |                          |
     |                    api/claude.js --> Anthropic (IA + busca)
     |                    api/manter.js (rotina diária)
     |                          |
  db/user/sample/mcp       Supabase: user_docs (RLS), fotos, ai_usage
     |
  Gupy, TomTom, Parallel Search
                  |
        index.html (um arquivo)
   +------+-------+--------+---------+---------+
   |      |       |        |         |         |
 Hoje  Estudar  Agenda  Evolução   Radar    Metas/Frentes
   |      |
   |   Trilha (aulas JSON) -> aula (ex/tente/preveja + laboratório)
   |      -> prova -> Forja/Reforço -> revisão FSRS -> jogos
   |
 Rumo à meta, termômetro, chance, Recuperação da base
```

## Onde cada peça da diretiva caberia

| Camada da diretiva | Camada real do Yaad1 | Comentário |
|---|---|---|
| Cognitive Core (registro de módulos, eventos, memória) | o estado `M` do app + `user_docs` | Um registro de módulos pode ser um objeto declarativo dentro do app, sem servidor novo |
| Memory | `db` / `user_docs`, FSRS, histórico de erros | já persistente e por usuário |
| Research | `/api/claude` com busca; Parallel Search no Artifact | depende da chave da IA no site |
| Reasoning / Agents | chamadas `aiJson` pontuais | não há agentes contínuos; cada chamada é um pedido e uma resposta |
| Agent Orchestrator, Omega, standby | não existe base para isso | exige worker, fila e orçamento de API; ver `TECHNOLOGY_DECISIONS.md` |
| Cognitive / Knowledge / Scientific systems | aulas, laboratórios, trilha, Rumo | os científicos não existem |
| User experience / labs / 3D | laboratórios 2D nas aulas | 3D não existe |
| Security and governance | RLS, MFA, limite diário, revisores, PR obrigatório | já é a regra do repositório |

## Contratos que já existem e devem ser reaproveitados

- **Aula:** `{id, titulo, porque, blocos:[{t, txt, visual?, tabela?, ex, tente, prever}], exemplos, pegadinhas, resumo, qs}`.
- **Questão:** `{nv, p, o, c, e, b?}`; o histórico usa a posição, então questão antiga não muda de lugar.
- **Frente (meta):** `{modelo, titulo, prova, guia, agenda:{v, desde, ate, blocos}}`.
- **IA:** `aiJson(prompt, {images?})` devolve JSON ou falha; falha nunca vira nota (regra de 27/11).
- **Evidência:** níveis da Recuperação (com ajuda, depois da explicação, sozinho, transferência, revisão posterior).
