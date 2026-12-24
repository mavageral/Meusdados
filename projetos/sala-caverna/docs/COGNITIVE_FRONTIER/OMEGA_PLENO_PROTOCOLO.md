# OMEGA PLENO · protocolo do primeiro ciclo (escrito ANTES dos resultados)

**Problema medido na auditoria:** sem marcação manual, o método atual que aponta "onde está na aula" acerta 152 de 230 questões de Matemática (66,1%). Técnicos (220) e Português (170) não têm marcação.

## Problemas comparados
| Id | Pergunta | Gabarito | Versão atual (baseline) |
|---|---|---|---|
| bloco | Em que bloco da aula está a resposta desta questão? | campo `b` da questão | `dgOnde` (palavras em comum) |
| aula | De que aula é esta questão, sem saber a origem? | a aula em que a questão mora | busca de reserva do `rfAula` |
| pagina | Em que páginas da apostila procurar? (acerto nos 3 primeiros) | página citada na explicação da questão ou, sem citação, no bloco marcado | `tutorTrechos` |

## Regras fixas
1. As questões são divididas por hash do enunciado: **metade escolhe, metade confirma**. O candidato é escolhido só na metade de escolha.
2. O escolhido enfrenta a baseline **uma vez** na metade de confirmação.
3. Adota-se só se: pelo menos 100 questões na confirmação; ganho de pelo menos 3 pontos; McNemar exato p < 0,05 dividido pelo número de problemas (3); nenhuma disciplina com 30 ou mais questões perde mais de 2 pontos; tempo por busca de no máximo 20 ms.
4. Depois de adotado, reverte se ficar abaixo da baseline no conjunto inteiro ou se der erro.
5. Os critérios ficam congelados no código. Nenhum agente tem caminho para alterá-los.
6. A marcação de Técnicos e Português foi feita por IA lendo questão e aula, **antes** de rodar qualquer candidato. Não é marcação de um professor.

## Ajustes feitos depois da marcação e antes de qualquer resultado
- **Marcação:** 402 das 410 questões de Técnicos e Português têm bloco. As outras 8 se respondem no próprio texto da aula de interpretação e ficaram sem marca.
- **Páginas:** o gabarito previsto era a faixa de páginas da aula, larga demais. Passou a ser a página citada na explicação ou no bloco marcado. A busca recebe só o enunciado, sem a explicação, para a resposta não vazar.
- **Candidatos fixados:** `bm25`, `bm25 com raiz da palavra`, `cosseno TF-IDF com raiz`, `trigramas de letras` e `fusão` (bm25 com raiz + trigramas). Nenhum candidato lê as questões do curso, só aulas e apostila.
