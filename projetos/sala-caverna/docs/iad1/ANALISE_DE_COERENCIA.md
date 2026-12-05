# Análise de coerência do curso (03/12/2026)

**Pedido do Renner:** medir a coerência de tudo o que ele vai ler e responder (aulas, elementos visuais e questões), com comparação a fontes de referência. Ele lembrou que, nos Conhecimentos Técnicos, existe a apostila para comparar, mas em Matemática e Português o conteúdo depende de pesquisa.

## Método por matéria

| Matéria | Fonte de referência | Como foi medido | Grau de certeza |
|---|---|---|---|
| Conhecimentos Técnicos | Apostila oficial "Conhecimentos básicos para o 12º Censo Agropecuário, Florestal e Aquícola", PDF de 68 páginas no servidor do IBGE | (1) Cópia em texto x PDF, por sequências de 3 palavras e pela imagem das páginas. (2) Todo número das aulas x números da apostila. (3) Cada frase das aulas x a página com maior coincidência. (4) Resposta de cada questão x apostila | Alto: comparação com o documento oficial |
| Matemática | A própria matemática | (1) Todas as contas refeitas por programa. (2) As 110 questões resolvidas de novo, sem olhar o gabarito. (3) Conceitos e fórmulas lidos um a um | Alto: verificação exata |
| Língua Portuguesa | Norma-padrão das gramáticas tradicionais (Bechara, Cunha & Cintra, Cegalla), Acordo Ortográfico de 1990 (em vigor desde 2009) e VOLP da ABL | As regras de cada aula conferidas com a norma; as 130 questões resolvidas de novo | Médio a alto: as regras cobradas são consensuais. Nos pontos em que a norma admite mais de uma forma, a aula avisa (ex.: "namorar com") |

## Resultados

### Conhecimentos Técnicos
- **A apostila do app é a apostila da prova?**
  - A nossa cópia vem do PDF publicado com o edital 02/2026 (ACS/ACQ). O edital 03/2026, de Recenseador, indica o documento da Cesgranrio "Estudo dos conhecimentos técnicos…".
  - Fontes independentes (sites de concurso que leram o edital 03) descrevem a apostila oficial do Recenseador com o mesmo título e as mesmas 68 páginas.
  - Conclusão: é o mesmo documento, com grau de certeza alto. O site da Cesgranrio bloqueia acesso automático, então não deu para baixar a versão de lá e comparar byte a byte.
- **Retificação do edital 03 (DOU de 17/11/2026):** só muda forma de pagamento e grafia de municípios. Não mexe no conteúdo da prova.
- **Fidelidade da cópia em texto ao PDF:** 67 de 68 páginas eram fiéis.
  - **Erro encontrado e corrigido na p. 15:** a definição do ACR estava trocada por um texto que não existe na apostila ("organiza e ministra o treinamento dos ACSs", "gestão da produtividade", "críticas de qualidade"). O texto oficial, conferido na imagem da página, é: "Supervisiona o trabalho dos recenseadores. Responsável pelo treinamento e gerencia o desempenho da equipe, a cobertura territorial da operação e o cumprimento de prazos…".
  - Depois da correção: 68 de 68 páginas fiéis.
- **Efeitos do erro, já corrigidos:**
  - no bloco "Detalhes que caem: ACR" da t12 e no resumo, que passam a citar a p. 16 (o ACR coordena o posto, é subordinado ao AOR e gerencia os ACS);
  - no cartão de frase f57, que foi trocado por uma frase literal da p. 16.

  A aula t12 sobre as "definições curtas da p. 15", que parecia suspeita, **estava certa**.
- **Números:**
  - nenhum dado de prova inventado nas 40 ocorrências fora da apostila;
  - são exemplos fictícios de situação, contas (todas certas) e dois fatos externos com fonte (Decreto 6.040/2007 e as 27.279 vagas do edital).
  - Ajuste feito na t09: a apostila escreve "-22.326", com ponto, e a aula avisa que a prova pode copiar assim.
- **Frases:** 360 frases das aulas, pegadinhas e resumos.
  - 320 batem direto com a apostila.
  - As outras são paráfrases da mesma informação ou complementos marcados como "fora da apostila".
  - Ajuste feito na t05: só a definição de "Povos e Comunidades Tradicionais" está na apostila (p. 39). "Territórios Tradicionais" e "Desenvolvimento Sustentável" vêm do Decreto 6.040, e agora a aula diz isso.
- **Questões:** 140 de 140 com a resposta certa apoiada na apostila. As 4 de menor coincidência automática foram conferidas à mão: pp. 11, 21-22, 49 e 55.
- **Elementos visuais:** os números da escada do Brasil (p. 33), a escala (pp. 24-25), as coordenadas (p. 49) e as tabelas conferem com a apostila. O roteiro de 3 perguntas está marcado como roteiro de estudo.

### Matemática
- **Contas:** 123 igualdades. 90 contas puras, todas certas. 33 conversões de unidade, conferidas à mão, todas certas.
- **Questões:** 110 de 110 resolvidas de novo, todas com o gabarito do app certo.
- **Conceitos:** sem erros. Naturais com 0; racionais; ordem das operações; MMC e MDC; regra de três direta e inversa; porcentagem com fatores; medidas; fórmulas de área e volume; escala.

### Língua Portuguesa
- **Regras:** nenhuma regra errada nas 11 aulas. Foram conferidos regência, crase, concordância, pronomes, classes de palavras, verbos e vozes, pontuação, ortografia, acentuação pelo Acordo e significação.
- **Ajuste de precisão (p03):** a mesóclise é obrigatória com o futuro **no início da frase**, sem palavra atrativa. Com sujeito antes, a próclise também é aceita. A aula agora diz isso.
- **Questões:** 130 de 130 coerentes com a regra e com o texto.

## Ferramentas para repetir a conferência
- `python3 -I ferramentas/conferir-apostila.py`: cópia em texto x PDF oficial. Hoje: 0 páginas com trecho fora do PDF.
- `python3 -I ferramentas/conferir-contas.py`: contas da Matemática. Hoje: 0 erradas.
- `python3 -I ferramentas/auditar-cobertura.py`: tudo da apostila está no curso. Hoje: 0 lacunas novas.
- `python3 -I ferramentas/auditar-edital.py`: tudo do Anexo III e das provas antigas está no curso. Hoje: 0 faltando.

## Limites honestos
- O Português depende da norma-padrão. Em pontos em que gramáticos divergem, a Cesgranrio segue a gramática tradicional, e o curso também. A resposta da banca em casos-limite pode variar.
- Os textos de interpretação (p12 a p15) foram escritos para o curso. As respostas foram conferidas contra esses próprios textos.

## Adendo de 05/12/2026: o caso "trás" e a confiabilidade do tutor

**Origem:** o Renner escreveu um artigo de reflexão ("A confiabilidade da IA na educação"). Ele descreve uma IA que classificou errado as preposições de uma lista. A pergunta era quais palavras, entre "a, ante, até, após, em, entre, com, contra, para, per, perante, trás, de, desde, por, sem, sob, sobre", não são preposições. A IA tirou "a" e "trás", insistiu no erro e só corrigiu diante de uma fonte (Ciberdúvidas).

**Fato:** todas as 18 são preposições essenciais da gramática tradicional (Cunha & Cintra; Bechara). "Per" e "trás" são de uso antigo, mas continuam na lista.

**O que se achou no Yaad1:**
1. **Lacuna no conteúdo:** a lista de preposições da p04 não tinha "per".
   - Corrigido: a aula ganhou a lista completa das 18, a nota sobre o uso antigo e "trás" também como advérbio.
   - Entraram ainda uma pegadinha, um item de resumo e uma questão no formato do artigo, que substituiu uma repetida.
2. **Falha do tutor, encontrada em teste real com o Gemini:** numa aula de Português, ele disse que "a apostila oficial do IBGE mantém 'trás' e 'per' na lista", o que é falso, porque a apostila só trata dos Técnicos.
   - A causa: o app enviava a apostila inteira em qualquer aula.
   - Corrigido: em Português e Matemática a apostila não é mais enviada, e o tutor recebe a regra de nunca atribuir a ela algo sobre gramática ou contas.

**Recomendações do artigo aplicadas ao tutor:**

| Recomendação do artigo | Como o Yaad1 atende |
|---|---|
| Identificar incertezas (5.3) | Cada resposta traz "Certeza: alta, média ou baixa". Média e baixa vêm em amarelo, com "confira na gramática, na apostila ou pergunte de outro jeito" |
| Diferenciar regra consolidada de divergência (8.2 e 8.3) | O campo "Atenção" (ressalva) aparece quando há divergência, uso antigo ou exceção. Ex.: "namorar com" saiu com certeza média |
| Permitir a correção de respostas anteriores (8.5) | Nova regra de CONTESTAÇÃO: se o aluno contesta ou traz uma fonte, o tutor reavalia, diz "Você tem razão" quando é o caso e nunca insiste só para manter a posição |
| Fundamentar em fontes (5.4) | Técnicos: trecho conferido letra por letra na apostila (selo). Português e Matemática: base declarada na aula e na norma ou na matemática, sem fonte falsa |
| Verificação contínua (5.5 e etapa 5) | Teste real com o Gemini para cada mudança no tutor, teste automático novo, e as ferramentas `conferir-apostila.py` e `conferir-contas.py` |
| Autonomia do estudante (seção 6) | O jogo bate e volta e os testes não usam IA. O conteúdo foi conferido antes de chegar ao aluno |

**Testes reais com o Gemini (gemini-3.5-flash-lite), depois das correções:**
- A pergunta do artigo foi respondida certo: "nenhuma delas deixa de ser preposição", com as 18 listadas.
- Na contestação com o Ciberdúvidas, o tutor reconheceu a fonte, explicou o uso antigo, marcou certeza média e não citou a apostila.

## Adendo de 05/12/2026: coerência com o Anexo III oficial, subtema por subtema

**Fonte:** imagem do Anexo III enviada pelo Renner, igual ao PDF do IBGE de 05/11.
- Português tem **9 itens**. Os itens X (reescrita) e XI (manuais) apareciam só numa cópia não oficial de 11/11.
- O curso continua ensinando esses dois, mas eles não entram na medida.

**Método (reproduzível):** `python3 -I ferramentas/auditar-edital.py --resumo`.
- Cada item foi quebrado nos subtemas que a banca cobra nesse nível: 49 em Português e 36 em Matemática.
- Cada subtema conta como coberto quando a aula correspondente traz as palavras que provam o ensino.

| Item | Antes | Depois | Lacuna preenchida |
|---|---|---|---|
| Port. I, Compreensão de texto | 6/6 | 6/6 | — |
| Port. II, Significação | 4/4 | 4/4 | — |
| Port. III, Pontuação e estrutura | 4/5 | 5/5 | Frase, oração e período (p06) |
| Port. IV, Ortografia e acentuação | 5/6 | 6/6 | Hífen pelo Acordo (p08) |
| Port. V, Classes das palavras | 5/8 | 8/8 | Flexões, grau, artigo e numeral (p04) |
| Port. VI, Concordância | 4/4 | 4/4 | — |
| Port. VII, Regência | 3/3 | 3/3 | — |
| Port. VIII, Verbos e vozes | 4/6 | 6/6 | Modos, imperativo e formas nominais (p05) |
| Port. IX, Pronomes | 6/7 | 7/7 | Pronomes de tratamento (p03) |
| Mat. I, Naturais | 5/6 | 6/6 | Potência e raiz quadrada (m02) |
| Mat. II, Inteiros e racionais | 4/5 | 5/5 | Comparar e ordenar frações (m01) |
| Mat. III a VIII | 25/25 | 25/25 | — |
| **Total** | **75/85 = 88%** | **85/85 = 100%** | |

**Novas questões, todas resolvidas antes de entrar, no lugar de questões repetidas:**
- pronome de tratamento (p03);
- imperativo (p05);
- orações do período (p06);
- hífen (p08);
- plural em -ão (p04);
- maior fração (m01);
- raiz e potência (m02).

**Aptidão do curso para o treino:** meta de 2 ou mais questões por subtema. Ficam abaixo da meta: Port. V (10 questões para 8 subtemas, 62%), Port. IX (10 para 7, 71%), Port. VIII (10 para 6, 83%) e Mat. V (10 para 6, 83%). Média: Português 91% e Matemática 98%. Somam-se ao treino o jogo bate e volta, os simulados e as provas reais.

**Conhecimentos Técnicos:** 368 frases-chave da apostila.
- 337 (91%) com cobertura automática.
- As outras 31 foram lidas à mão: são introduções e transições.
- A cópia da apostila bate 100% com o PDF oficial.
- As 140 questões estão apoiadas na apostila.

## Adendo de 05/12: reforço com base nos 7 PDFs enviados

O Renner enviou 7 PDFs: questões resolvidas de Matemática (ESAF e IBGE/2000), apostilas de Português e de Matemática para concursos, a apostila de Matemática básica da UFV, um módulo da OBMEP e duas apostilas comerciais de prefeituras. Nenhum trouxe assunto fora dos 85 subtemas que o curso já cobre. Os mais úteis serviram de **referência de estilo**: questões com dados de pesquisa e de campo, conversões de m³ em litros e de m² em hectares, e os capítulos de pronomes, verbos e classes de palavras. **Nenhum texto nem questão foi copiado** (o repositório é público e o material tem direitos autorais).

**20 questões novas, escritas para o Yaad1** (5 por aula), cada uma conferida antes de entrar:
- **Port. IX, pronomes (p03):** *mim* x *eu*, *o* x *lhe*, relativo com preposição (*a que*), possessivo ambíguo, posição do pronome.
- **Port. V, classes (p04):** superlativo sintético, numeral multiplicativo, artigo x preposição, comum de dois gêneros, *bem* como substantivo.
- **Port. VIII, verbos (p05):** *mantiver*, correlação de tempos, particípios, imperativo negativo, passiva sintética.
- **Mat. V, medidas (m08):** m² para hectares, m³ para litros com fração, intervalo de horas, toneladas em sacas e área do pasto em hectares.

Essas aulas passam a ter 15 questões. Cada nova tentativa usa a rodada seguinte de 5 (1ª, 2ª e 3ª) e depois volta à 1ª.

**Aptidão do curso para o treino** (meta: 2 questões por subtema):

| Item | Antes | Agora |
|---|---:|---:|
| Port. V | 10/16 = 62% | 15/16 = 94% |
| Port. IX | 10/14 = 71% | 100% |
| Port. VIII | 10/12 = 83% | 100% |
| Mat. V | 10/12 = 83% | 100% |
| **Média Português** | 91% | **99%** |
| **Média Matemática** | 98% | **100%** |
