# Análise didática das 40 aulas (03/12/2026)

**Pedido do Renner:** analisar a didática de todas as matérias (Técnicos, Matemática e Português) do ponto de vista de quem lê, e usar recursos visuais (destaques, gráficos, imagens) para facilitar a compreensão.

**Gatilho:** na aula do Decreto 6.040, os três termos definidos tinham a mesma fonte, cor e tamanho do texto. O leitor começava a ler o segundo termo achando que ainda estava no primeiro.

## 1. Diagnóstico (medido nos 212 blocos de texto)

| Matéria | Blocos | Palavras por bloco (média / máximo) | Frase média | Blocos com mais de 120 palavras | Listas escritas dentro do texto | Blocos com contas | Comparações "x" |
|---|---:|---|---:|---:|---:|---:|---:|
| Conhecimentos Técnicos | 97 | 66 / 173 | 12 palavras | 6 | 17 | 3 | 2 |
| Matemática | 54 | 43 / 107 | 13 palavras | 0 | 11 | 21 | 0 |
| Língua Portuguesa | 61 | 50 / 127 | 16 palavras | 1 | 13 | 0 | 4 |

**O que atrapalhava a leitura:**
1. **Termos definidos sem destaque.** Havia 262 ocorrências de "Termo: explicação" no meio do texto corrido. É o problema relatado.
2. **Listas escondidas no parágrafo.** Itens como "1) … 2) … 3) …" e "a) … b) …" vinham dentro do texto (41 blocos). Exemplos: as 4 condições das áreas não contínuas (t02), os tipos especiais de setor (t06) e o passo a passo da equação (m07).
3. **Contas misturadas com palavras.** Em 21 blocos de Matemática e na escala (t07), as contas vinham na mesma fonte das frases.
4. **Avisos sem destaque.** "Atenção", "Dica para decorar", "Atalho" e "Teste" se perdiam no meio do bloco.
5. **Comparações em texto corrido.** "Data x período", "Mal x mau", "Os porquês", "Explicativa x restritiva", "Há x a" e "Compreender x interpretar" pedem uma tabela lado a lado.
6. **Assuntos espaciais só em palavras.** A hierarquia Brasil › UF › município › distrito › subdistrito › setor, a escala do mapa, as coordenadas (Norte/Sul, Leste/Oeste e os sinais) e a escada das medidas são mais fáceis de ver do que de ler.
7. **Páginas da apostila "(p. 55)" no meio da frase.** Elas quebravam o ritmo da leitura.

## 2. O que foi feito

### Leitor didático, aplicado às 40 aulas sem reescrever o conteúdo (`fmtBloco` em `index.html`)

| Recurso | Regra | Resultado medido |
|---|---|---|
| Termo em destaque | "Termo: explicação" vira uma linha própria, com o termo em laranja e negrito. O termo tem até 6 palavras, sem vírgula, sem "=" e sem verbo; "Por que" é aceito | 199 termos |
| Lista de verdade | "1) … 2) …", "(1) … (2) …" ou "a) … b) …" em sequência viram uma lista numerada, que pode começar em outra letra (por exemplo, a lista "e) a i)" da t06). O texto depois do último item volta a ser parágrafo | listas nas aulas t02, t05, t06, m07, p07, entre outras |
| Caixa de aviso | Frases que começam com Atenção, Cuidado, Dica, Atalho, Teste, Jeito fácil de lembrar, Regra de ouro ou "Complemento, fora da apostila" ficam numa caixa com borda amarela | 12 caixas |
| Conta | Uma frase com "=" e números, quase sem palavras, aparece em fonte de cálculo, com fundo | 41 contas |
| Página | "(p. 55)" vira uma etiqueta discreta | 117 etiquetas |
| Citação | Texto entre aspas simples, como 'texto da apostila', fica em itálico | 155 citações |

### Tabelas (9) e desenhos (5), no conteúdo de cada aula

**Tabelas:**
- lavoura x florestal (t01);
- data x período de referência (t04);
- fórmulas de área e de volume (m09);
- explicativa x restritiva (p06);
- mal x mau, os porquês e há x a (p08);
- compreender x interpretar (p11).

**Desenhos:**

| Desenho | Aula | O que mostra |
|---|---|---|
| Escada da divisão do Brasil | t13 | Números da p. 33 da apostila |
| Régua da escala 1:50.000 | t07 | 0 a 3 cm no mapa, 0 a 1,5 km no terreno |
| Cruz das coordenadas | t09 | Quadrantes, sinais e o exemplo da p. 49 |
| Roteiro de 3 perguntas | t01 | Lazer? Água? O que se tira da planta? |
| Escada das medidas | m08 | km a mm, com o metro em destaque |

Todos os desenhos usam as cores do tema e têm descrição em texto para leitor de tela.

**Regra de fidelidade:** as tabelas e os desenhos só reorganizam o que a aula e a apostila já dizem. O roteiro de 3 perguntas está marcado como "roteiro de estudo", porque na coleta quem classifica é o questionário.

## 3. Revisão de interface e correções

O revisor aprovou com ajustes. Todos os pontos graves foram corrigidos:
1. **Citações invertidas** quando havia palavras curtas entre aspas (p01 a p06, t10). Agora a aspa de abertura precisa vir depois de um espaço ou de "(".
2. **Lista que começa em "e)"** (t06). Agora é reconhecida, com `start`.
3. **Frases inteiras destacadas como termo**, como "Quando o recenseador chegou, ela desconfiou:". Agora termos com vírgula, "=" ou verbo são recusados.

Também foram feitos estes ajustes:
- a rolagem lateral de 2 a 6 px nas contas foi eliminada;
- as contas também aparecem depois de "Passo 1:";
- as etiquetas de página ganharam `aria-label`;
- as listas desenhadas ganharam `role=list`;
- a fonte do texto dos desenhos subiu para 13 a 14 px.

## 4. Verificação

- **Em 375 e 390 px:** sem rolagem lateral (a tabela larga rola dentro dela mesma), sem erro de JavaScript e sem marcação HTML aparecendo no texto.
- **Teste automático:** o cenário "Leitor didático" confere as listas, os avisos, as contas, as páginas, as tabelas e os desenhos.

## 5. Próximos passos sugeridos

1. Dividir os 7 blocos com mais de 120 palavras (por exemplo, t14 "Detalhes que caem", t05 "Decreto" e t12 "Atribuições") em blocos menores, ou dar um parágrafo a cada ideia.
2. Na Matemática, colocar mais 2 desenhos: o gráfico de setores da porcentagem (m06) e a tabela da regra de três (m05).
3. Validar com o Renner no celular quais desenhos ajudam de verdade e quais podem sair.
