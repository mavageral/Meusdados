---
name: auditar-cobertura
description: Confere se tudo que é importante na apostila oficial do IBGE (Recenseador, Censo Agro 2027) e no Anexo III do edital (Português e Matemática) está ensinado no Yaad1 (aulas, pegadinhas, resumos, questões, frases da apostila e provas reais) e preenche o que faltar. Use quando o Renner perguntar se falta algum conteúdo, quando entrar apostila ou edital novo, depois de mexer nas aulas técnicas, ou antes de uma revisão geral de estudo.
---

# Auditar a cobertura da apostila

Objetivo: nenhuma informação cobrável da apostila pode ficar fora do curso.

## Passos

1. **Medir.** Rode `python3 -I ferramentas/auditar-cobertura.py`.
   - O script separa as frases da apostila com sinal de prova: definição, regra, número ou lista.
   - Para cada frase, procura as palavras de conteúdo dela pelas raízes, numa mesma aula ou numa mesma prova real.
   - Frase coberta tem 70% ou mais das palavras.
   - Com `--tudo` mostra também as cobertas; com `--json arquivo` grava o resultado.
2. **Ler cada lacuna nova.** Não confie só na porcentagem. Para cada uma, abra a página em `conteudo/apostila-ibge/apostila.json` e decida:
   - **Lacuna real:** um fato, número, regra, definição ou exemplo que pode virar questão. Ensine no passo 3.
   - **Falso alarme:** introdução, transição, ou fato que a aula já ensina com outras palavras. Acrescente o par `{p, inicio}` (os 80 primeiros caracteres) em `ferramentas/cobertura-revisadas.json`.
3. **Ensinar o que falta**, sempre com a página entre parênteses e sem inventar nada além da apostila:
   - na aula certa (`conteudo/trilha-ibge/tecnicos-*.json`), um bloco curto "Detalhes que caem: …" e um item no `resumo`;
   - um cartão em `frases-apostila.json` quando o fato for decoreba: número, data, sigla ou termo. Use 4 distratores plausíveis e diferentes da resposta;
   - questão nova só em blocos de 5, para a aula ficar com 5, 10, 15 ou 20 (cada tentativa usa a rodada seguinte de 5).
4. **Embutir e conferir:**
   - `python3 -I ferramentas/embutir-trilha.py`, que valida o formato;
   - de novo o auditor, até chegar a "lacunas novas: 0";
   - depois a skill `testar-yaad1`.
5. **Entregar** pelo fluxo de sempre: ROTA, build do site, commit, PR, Artifact. Diga ao Renner quantas lacunas reais entraram e em quais aulas.

## Português e Matemática
- Essas matérias não estão na apostila; a fonte é o Anexo III do edital nº 03/2026.
- Rode `python3 -I ferramentas/auditar-edital.py`. Ele confere cada item do Anexo III e cada assunto que a Cesgranrio já cobrou (provas de 2006, 2009 e 2010) contra as palavras que provam que a aula ensina.
- Item novo no edital ou assunto novo numa prova real: acrescente uma linha em `LISTA` antes de escrever a aula, para que o script acuse a falta.
- Há duas versões do Anexo III. A cópia de 11/11 traz os itens X (reescrita) e XI (manuais e instruções); o PDF do IBGE de 05/11 não traz. O curso ensina os dois.

## Coerência (fidelidade e exatidão)
- `python3 -I ferramentas/conferir-apostila.py` compara a cópia em texto da apostila com o PDF oficial. Em 03/12 achou a p. 15 trocada; trecho na cópia e fora do PDF é erro da cópia.
- `python3 -I ferramentas/conferir-contas.py` refaz as contas da Matemática.
- Questões novas de Matemática ou Português: resolva de novo, sem olhar o gabarito, antes de publicar.
- Relatório de referência: `projetos/sala-caverna/docs/iad1/ANALISE_DE_COERENCIA.md`.

## Cuidados
- A apostila é a fonte. Prova antiga só confirma o estilo de cobrança.
- Não copie textos protegidos (crônicas, livros); cite e resuma.
- Sem dados pessoais do Renner no repositório.
