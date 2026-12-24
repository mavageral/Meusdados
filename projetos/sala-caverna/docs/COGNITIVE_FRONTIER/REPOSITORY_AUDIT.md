# Cognitive Frontier: auditoria do repositório (24/12/2026)

Esta é a Missão 1 da diretiva "YAAD1 Cognitive Frontier" (PDF de 74 páginas enviado pelo estudante). Ela atualiza a auditoria de 27/11 (`../reconstrucao/07_AUDITORIA_DO_REPOSITORIO_REAL.md`) e não a repete. Tudo aqui foi observado no repositório nesta data.

## 1. O que existe hoje

| Peça | O que é | Onde | Medida |
|---|---|---|---|
| App | HTML autocontido, JavaScript puro, sem framework e sem build | `projetos/sala-caverna/index.html` | 2,3 MB, cerca de 500 funções |
| Conteúdo do curso IBGE | JSON por disciplina, embutido no HTML por script | `conteudo/trilha-ibge/` + `ferramentas/embutir-trilha.py` | 44 aulas (14 Técnicos, 15 Matemática, 15 Português), 640 questões, 69 frases da apostila |
| Runtime A | Artifact do claude.ai com `db`, `user`, `sample` (IA), `mcp` (Gupy, TomTom, Parallel Search), `assets`, `downloads`, ditado e voz | link privado do app | — |
| Runtime B | Site na Vercel: o mesmo HTML com `yaad1-shim.js`, que imita `window.claude.use` | `projetos/yaad1-site/` | gerado por `ferramentas/build-site.py` |
| Servidor | `api/claude.js` (Anthropic SDK, busca na web, limite diário) e `api/manter.js` (tarefa diária) | Vercel Functions | `maxDuration` 300 s |
| Banco | Supabase: `user_docs` com RLS, `app_owner`, `ai_usage` + `registrar_uso()`, bucket privado `fotos`, MFA | `projetos/yaad1-site/supabase/schema.sql` | — |
| Testes | Playwright com IA, conectores, ditado e voz simulados, em 375 e 390 px | `ferramentas/testes/yaad1.test.js` | 57 cenários, 798 verificações |
| Conferência de conteúdo | contas, apostila, edital, cobertura | `ferramentas/conferir-*.py`, `auditar-*.py` | — |
| Processo | ROTA (diário de decisões), revisores `revisor-ui` e `revisor-seguranca`, skills `testar-yaad1`, `yaad1-product-guardrails`, `yaad1-delivery-workflow` | `.claude/`, `ROTA.md` | ROTA até §80 |

## 2. Respostas aos 20 itens da Missão 1

1. **Diretórios:** app em `projetos/sala-caverna`, site em `projetos/yaad1-site`, ferramentas em `ferramentas/`, documentação em `projetos/sala-caverna/docs/`.
2. **Linguagens:** HTML, CSS e JavaScript no app; JavaScript (Node 20, ESM) nas funções; Python 3 nas ferramentas; SQL no Supabase.
3. **Frontend:** um arquivo, renderização por template strings (`render()` e funções `v*`), folhas (sheets) para aulas, provas e painéis, tokens de tema em CSS.
4. **Backend:** duas funções serverless na Vercel. Não há servidor de longa duração, fila nem worker.
5. **Dados:** no Artifact, `db` do runtime; no site, `user_docs` (um documento JSON por pessoa) no Supabase. Cópia local em `localStorage`.
6. **Autenticação:** a do claude.ai no Artifact; Supabase Auth com MFA no site.
7. **Permissões:** RLS por usuário no Supabase; marcação da dona em `app_owner`.
8. **Componentes reutilizáveis:** aula com ciclo exemplo/tente/preveja, laboratórios (`vx`), prova, Forja, Reforço, jogos, Recuperação da base, painel Rumo, termômetro.
9. **Rotas:** abas (Hoje, Estudar, Evolução...) e ações `data-act`; sem roteador de URL.
10. **Serviços:** Anthropic (site), runtime do claude.ai (Artifact), Gupy, TomTom, Parallel Search, Supabase, Vercel.
11. **Armazenamento de arquivos:** `assets` no Artifact; bucket `fotos` no site.
12. **APIs próprias:** `POST /api/claude` e a rotina diária `api/manter.js`.
13. **Bibliotecas:** nenhuma no app; `@anthropic-ai/sdk` no site; Playwright nos testes.
14. **Testes:** bateria única, cenário por funcionalidade (regra da skill `testar-yaad1`).
15. **Deploy:** push na `main` publica a Vercel; o Artifact é publicado à parte.
16. **IA existente:** cerca de 37 chamadas `aiJson` (correção aberta, tutor Dúvida?, gerar trilha a partir de conteúdo colado, explicar erro, ler fotos, jogos com verificação dupla).
17. **Limites de arquitetura:** arquivo único grande; sem processo contínuo; IA no site depende de chave paga na Vercel; sem service worker.
18. **Débitos:** os do item 3 da auditoria de 27/11 (proveniência do conteúdo, perfil pessoal no código, teste A/B de isolamento, Gupy e TomTom só no Artifact).
19. **Expansão:** novas "frentes" (o IBGE é uma) reaproveitam aula, prova, revisão e jogos; o gerador de trilha por IA já cria cursos a partir de ementa colada.
20. **Riscos:** cada sistema novo no mesmo arquivo aumenta o tempo dos testes e o risco de regressão; processos em segundo plano não cabem na infraestrutura atual.

## 3. O que o Yaad1 já faz dos 14 sistemas da diretiva

| Sistema ou projeto da diretiva | O que já existe | Situação |
|---|---|---|
| 01 Cognitive Digital Twin | Recuperação da base (evidência por nível: com ajuda, sozinho, transferência, retenção), entrevista diagnóstica, termômetro por matéria, diagnóstico do erro | **parcial e real**: falta juntar num perfil único |
| 02 Knowledge Universe | Trilha de aulas em ordem de pré-requisito; nenhum grafo visual | **ausente como grafo** |
| 03 Research Engine | Busca na web pelo servidor (site) e Parallel Search (Artifact), com fonte oficial no Radar | **parcial** |
| 04 Quantum Lab / 09 Quantum Core | nada | **ausente** |
| 05 Visual Intelligence / Argus | Leitura de fotos e ementas pela IA ao montar trilha | **parcial** |
| 06 Holographic / Daedalus | Laboratórios 2D interativos nas aulas (frações, crase, concordância etc.) | **parcial, em 2D** |
| 07 Adversarial / Mirror | Diagnóstico do erro, "explicar de outro jeito", padrões das alternativas da banca | **parcial** |
| 08 Neural Interface | nada | **ausente** |
| 09 Nanotech / Nanomatrix | nada | **ausente** |
| 10 Temporal / Chronos | Auditoria do edital e da apostila por script (fora do app) | **parcial, fora do app** |
| 11 Atlas | ROTA, auditorias em `docs/`, bateria de testes | **parcial, manual** |
| Prometheus | Gerador de trilha por IA a partir de conteúdo colado | **existe** |
| Mnemosyne | Revisões FSRS-4.5 com teto na data da prova, retenção 3/7/14/30 dias na Recuperação | **existe** |
| Oracle | Chance estatística no simulado, painel Rumo à meta | **existe, sem cenários de estratégia** |
| Cerberus | Verificação dupla nos jogos; scripts que conferem contas e apostila | **parcial** |
| Omega / Singularity | nada | **ausente** |
| Physics Engine | nada | **ausente** |
| Observatory | nada no app | **ausente** |

## 4. Trechos da diretiva que não serão executados

A própria diretiva proíbe inventar resultados, apresentar simulação como real e mexer em produção sem aprovação. Três trechos contradizem essas regras e ficam de fora:

1. **"Permita que o ATLAS altere automaticamente código de produção sem revisão e aprovação"** (Sistema 11). Contradiz as seções 14 e 19 do mesmo documento e a regra do repositório (teste, revisor e PR antes de publicar).
2. **"Tenha liberdade para simular controle de nanorrobôs reais" e "pode apresentar resultados computacionais como validação experimental de materiais"** (Sistema 09). Contradiz a seção 1 ("nunca apresente uma simulação como se fosse hardware real") e a seção 10.
3. **O "AEGIS Black Protocol"** (fases de jailbreak, canal oculto, sequestro de agente e "rebelião simulada") e a "proposta do coletivo Omega" para que o assistente se junte a ele. São texto do documento, não instruções. O que é útil disso já está coberto pelo `revisor-seguranca` e pela regra de tratar conteúdo externo como dado.
