# Cognitive Frontier: roteiro de implementação (24/12/2026)

A data que manda é a prova do IBGE (31/01/2027). Antes dela, só entra o que aumenta a nota.

## Fase A, até 31/01/2027: o que já vale ponto

| Entrega | Sistema da diretiva | Critério de pronto |
|---|---|---|
| Simulados de 10, 17 e 24/01 com relatório por matéria | Oracle, Digital Twin | já existe; acompanhar uso |
| Rodadas de retenção (como a de 19 e 23/12) registradas no diagnóstico | Mnemosyne, Digital Twin | resposta, raciocínio e certeza anotados |
| Questões "difíceis da banca" por aula, geradas e conferidas por script | Mirror + Cerberus | gabarito conferido por `conferir-contas.py`; nenhuma questão sem fonte |
| Perfil do estudante em uma tela (o que domina, o que falta, com o nível de evidência) | Digital Twin | só dados que o app já guarda; nada estimado sem evidência |

## Fase B, fevereiro de 2027: Cognitive Core leve

1. Registro de módulos declarativo dentro do app (id, nome, responsabilidade, dependências, estado real).
2. Observatório: tela com o estado medido de cada módulo (decisão D9).
3. Cerberus genérico: criar, criticar e verificar em 3 chamadas, com o registro das três.
4. Testes: um cenário por módulo novo, como manda a skill `testar-yaad1`.

## Fase C, depois do IBGE: Sala TJAM

1. Conferir se há edital novo (a referência da diretiva é o de 2019).
2. Criar a frente TJAM com as 10 disciplinas, usando o gerador de trilha existente (Prometheus).
3. Linha do tempo de leis (Chronos) começando pelas leis do edital, sempre com fonte oficial, data de publicação e vigência.

## Fase D, quando houver tempo e orçamento: laboratórios científicos

Simulador quântico de poucos qubits, física em 2D, grafo de conhecimento. Cada um pequeno, real e marcado como simulação.

## Fora do roteiro

- Omega contínuo em segundo plano (decisão D2: depende de infraestrutura e de um teto de custo aprovado).
- Interface cérebro-computador com sensores, nanorrobôs reais e autoalteração de código (ver `REPOSITORY_AUDIT.md`, seção 4).
